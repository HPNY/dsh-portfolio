// 全市场快照 dsh-portfolio —— 沪深京 A 股全量行情（含 ST、含北交所）。
//
// 为什么需要它
// ------------
// 情绪卡的涨跌家数原来走东财 push2ex 的 getTopicZDFenBu（涨跌分布）。那个口径
// **不含 ST**：2026-11-30 午盘实测 fenbu 合计 5385 家，而全市场有 5580 家
// （新浪 node=hs_a 的只数），差的正好是 ST（196 只）那一批。同花顺「A股市场页」
// 用的是全市场含 ST 口径，所以两边永远差一两百家 —— 这不是算错，是统计范围不同。
//
// 涨停家数同理：东财的 getTopicZTPool 也不收 ST，而且北交所个股的 m 字段跟深市
// 一样是 0，没法靠 m 区分市场。想跟同花顺对上，只能自己拿全量行情按板块涨跌
// 幅限制重算。
//
// 数据源
// ------
//   1. Market_Center.getHQNodeData?node=hs_a —— 分页拿 symbol 名单（num 上限 100）
//   2. hq.sinajs.cn/list= —— 批量拿行情（单批上限 500 只，GBK 编码）
// 实测 8 并发翻 56 页 + 12 批行情 ≈ 1.3 秒拿全 5580 只，三次重复无失败页。
// 代价是比逐笔行情滞后几秒（同一时刻抽样 12 只有 5 只差 1 分钱），对"涨跌家数"
// 这种计数指标没有影响。
//
// 板块涨跌幅限制（2026-11-30 用东财 stock/get 的官方涨停价 f51 / 跌停价 f52
// 逐只核对过 24 只 ST 样本 + 全部涨停股，结论如下）：
//   主板（60/601/603/605/000/001/002/003）  10%   四舍五入到分
//   创业板（30x）/ 科创板（68x）            20%   四舍五入到分
//   北交所（43/83/87/88/92）                30%   涨停向下取整、跌停向上取整
// 注意：主板 ST 的官方涨跌停价也是 10%（600730 *ST高科 昨收 6.38 → 涨停 7.02，
// 000010 *ST美丽 昨收 0.91 → 涨停 1.00），所以 ST 不需要单独分档 —— 只要按
// 代码前缀判板块就够了。这一点跟"ST 是 5%"的旧印象不同，别按印象改。

import { fetchJson, fetchText, decodeGbk, feedError } from "./fetch-utils.js";

const SINA_API = "https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/";
const SINA_QUOTE = "https://hq.sinajs.cn/list=";
const SINA_HEADERS = { referer: "https://finance.sina.com.cn/" };
const SINA_NODE = "hs_a";

/** 新浪 getHQNodeData 的 num 硬上限：传 500/1000/6000 都只回 100 条。 */
const PAGE_SIZE = 100;
/** 并发翻页数。8 路是实测吞吐与稳定性的折中（56 页 ≈ 0.9s）。 */
const PAGE_WORKERS = 8;
/** 5580 只 ≈ 56 页，留一倍余量防上游异常时死循环。 */
const MAX_PAGES = 140;
/** hq.sinajs.cn 单次上限：500 只正常，800 只只回 600，1000 只报 HTTP 431。 */
const QUOTE_BATCH = 500;
const QUOTE_WORKERS = 4;

/** 涨停价比较容差：价格都是两位小数，半个分钱足够。 */
const PRICE_EPS = 0.005;

//#region 板块涨跌幅限制

/** 代码去掉市场前缀（sh/sz/bj）。 */
function bareCode(code) {
	return String(code ?? "").replace(/^(sh|sz|bj)/i, "");
}

/**
 * 按代码判所属板块的涨跌幅限制。
 * @returns {{ pct: number, round: "half-up" | "floor" }}
 *   pct 为百分比档位；round 是涨停价的计算方式（北交所向下取整，其余四舍五入）。
 */
export function priceBand(code) {
	const c = bareCode(code);
	if (/^(43|83|87|88|92)/.test(c)) return { pct: 30, round: "floor" };
	if (/^(30|68)/.test(c)) return { pct: 20, round: "half-up" };
	return { pct: 10, round: "half-up" };
}

/** 涨停价。北交所的 30% 档用 floor，沪深用四舍五入 —— 两种都逐只核对过官方价。 */
export function limitUpPrice(prevClose, band) {
	const raw = prevClose * (1 + band.pct / 100) * 100;
	return band.round === "floor" ? Math.floor(raw + 1e-6) / 100 : Math.round(raw) / 100;
}

/** 跌停价。北交所对称地用 ceil。 */
export function limitDownPrice(prevClose, band) {
	const raw = prevClose * (1 - band.pct / 100) * 100;
	return band.round === "floor" ? Math.ceil(raw - 1e-6) / 100 : Math.round(raw) / 100;
}

//#endregion

//#region 取数

function num(v) {
	const x = Number(v);
	return Number.isFinite(x) ? x : null;
}

/** 一页 symbol 名单；失败重试一次，仍失败返回 null。 */
async function fetchSymbolPage(page) {
	for (let attempt = 0; attempt < 2; attempt++) {
		const payload = await fetchJson(
			`${SINA_API}Market_Center.getHQNodeData?page=${page}&num=${PAGE_SIZE}&sort=symbol&asc=1&node=${SINA_NODE}&symbol=&_s_r_a=page`,
			{ headers: SINA_HEADERS, timeoutMs: 8000 }
		);
		if (Array.isArray(payload) && payload.length > 0) return payload;
	}
	return null;
}

/**
 * 全市场 symbol 名单。先问总数再算页数 —— 页数不够就整份作废，
 * 绝不能拿"少了一页"的名单去统计涨跌家数（那样数字会静悄悄地错）。
 */
async function fetchMarketSymbols() {
	const count = await fetchJson(`${SINA_API}Market_Center.getHQNodeStockCount?node=${SINA_NODE}`, {
		headers: SINA_HEADERS,
		timeoutMs: 8000,
	});
	const total = num(count);
	if (total === null || total < 1000) {
		throw feedError("全市场名单暂时取不到（新浪节点无响应）", `market snapshot: stock count = ${count}`);
	}
	const expectedPages = Math.ceil(total / PAGE_SIZE);
	if (expectedPages > MAX_PAGES) {
		throw feedError("全市场名单暂时取不到（页数异常）", `market snapshot: expected ${expectedPages} pages > ${MAX_PAGES}`);
	}
	const pages = new Map();
	let next = 1;
	let aborted = false;
	const worker = async () => {
		while (!aborted) {
			const page = next++;
			if (page > expectedPages) return;
			const rows = await fetchSymbolPage(page);
			if (rows === null) {
				aborted = true;
				return;
			}
			pages.set(page, rows);
		}
	};
	await Promise.all(Array.from({ length: PAGE_WORKERS }, worker));
	if (aborted || pages.size < expectedPages) {
		throw feedError(
			"全市场名单暂时取不到（分页不完整）",
			`market snapshot: ${pages.size}/${expectedPages} pages`
		);
	}
	const seen = new Set();
	const symbols = [];
	for (let page = 1; page <= expectedPages; page++) {
		for (const row of pages.get(page) ?? []) {
			const symbol = String(row?.symbol ?? "");
			if (symbol === "" || seen.has(symbol)) continue;
			seen.add(symbol);
			symbols.push(symbol);
		}
	}
	if (symbols.length < total * 0.9) {
		throw feedError("全市场名单暂时取不到（只数对不上）", `market snapshot: ${symbols.length} symbols vs count ${total}`);
	}
	return symbols;
}

/**
 * 解析 hq.sinajs.cn 的批量返回。每行形如：
 *   var hq_str_sh600000="浦发银行,今开,昨收,现价,最高,最低,买一,卖一,成交量,成交额,...,日期,时间,状态";
 * 停牌股整行数字都是 0。
 */
function parseQuoteLines(text) {
	const rows = [];
	for (const line of text.split("\n")) {
		const m = /^var hq_str_([a-z]{2}\d+)=\"(.*)\";?\s*$/.exec(line.trim());
		if (m === null) continue;
		const f = m[2].split(",");
		if (f.length < 10) continue;
		const symbol = m[1];
		rows.push({
			symbol,
			code: bareCode(symbol),
			name: String(f[0] ?? ""),
			open: num(f[1]),
			prevClose: num(f[2]),
			trade: num(f[3]),
			high: num(f[4]),
			low: num(f[5]),
			volume: num(f[8]),
			amount: num(f[9]),
			// 买一量/卖一量：判断"封没封住"的关键。现价等于涨停价但卖一还有货，
			// 那是贴着涨停价成交、随时会回落，同花顺与东财都不算涨停。
			bid1Price: num(f[11]),
			bid1Volume: num(f[10]),
			ask1Price: num(f[21]),
			ask1Volume: num(f[20]),
			date: String(f[30] ?? ""),
			time: String(f[31] ?? ""),
		});
	}
	return rows;
}

/** 一批行情（最多 500 只）；失败重试两次，仍失败返回 null。 */
async function fetchQuoteBatch(symbols) {
	for (let attempt = 0; attempt < 3; attempt++) {
		const buffer = await fetchText(`${SINA_QUOTE}${symbols.join(",")}`, { headers: SINA_HEADERS, timeoutMs: 10000 });
		if (buffer !== null) {
			const rows = parseQuoteLines(decodeGbk(buffer));
			if (rows.length > 0) return rows;
		}
	}
	return null;
}

/** 全量行情：按 500 只一批并发取，任一批失败就整份作废。 */
async function fetchAllQuotes(symbols) {
	const batches = [];
	for (let i = 0; i < symbols.length; i += QUOTE_BATCH) batches.push(symbols.slice(i, i + QUOTE_BATCH));
	const results = new Array(batches.length);
	let cursor = 0;
	let failed = null;
	const worker = async () => {
		while (failed === null) {
			const index = cursor++;
			if (index >= batches.length) return;
			const rows = await fetchQuoteBatch(batches[index]);
			if (rows === null) {
				failed = index;
				return;
			}
			results[index] = rows;
		}
	};
	await Promise.all(Array.from({ length: QUOTE_WORKERS }, worker));
	if (failed !== null) {
		throw feedError("全市场行情暂时取不到（分批取数失败）", `market snapshot: quote batch #${failed} failed`);
	}
	return results.flat();
}

//#endregion

//#region 统计

/**
 * 把快照汇总成涨跌家数与涨跌停家数。
 *
 * 涨跌家数按"现价 vs 昨收"数，停牌（现价 0 或成交量为 0）不计入 —— 同花顺
 * A股市场页 4798 + 650 = 5448，比 5580 少了 132 只，缺的正是停牌与未交易的那批。
 *
 * 涨停 = 现价落在涨停价 **且卖一为空**（封住了）。只比价格会多算：
 * 深南电路(002916) 现价与最高都等于涨停价 247.41，但卖一还挂 8377 手 ——
 * 贴着涨停价成交、随时会回落，同花顺与东财的涨停池都不收它。
 *
 * 别再往上加条件：一度试过"买一也必须贴在涨停价"，结果把瑞芯微(603893)
 * 误杀了 —— 它买一退到 232.88（比涨停价低一分），但同花顺照算涨停，
 * 那是盘口队列的正常抖动，不是没封住。
 *
 * 炸板 = 最高价触过涨停价但没封住。
 */
export function summarizeSnapshot(rows) {
	let up = 0;
	let down = 0;
	let flat = 0;
	let limitUp = 0;
	let limitDown = 0;
	let broken = 0;
	const limitUpRows = [];
	const brokenRows = [];
	for (const row of rows) {
		const prevClose = row?.prevClose;
		if (!(prevClose > 0)) continue;
		const trade = row.trade;
		const volume = row.volume;
		if (!(trade > 0) || !(volume > 0)) continue; // 停牌 / 未成交：不进涨跌家数
		if (trade > prevClose) up += 1;
		else if (trade < prevClose) down += 1;
		else flat += 1;
		const band = priceBand(row.code);
		const upPrice = limitUpPrice(prevClose, band);
		const atUp = Math.abs(trade - upPrice) < PRICE_EPS;
		// 封住 = 卖一没挂单，且买一就排在涨停价上。老接口偶尔不给买卖盘（全 0），
		// 这时退回只看价格，不能因为缺字段就把涨停全判成炸板。
		const hasBook = row.ask1Volume > 0 || row.bid1Volume > 0 || row.bid1Price > 0;
		const sealed = hasBook ? !(row.ask1Volume > 0) : true;
		if (atUp && sealed) {
			limitUp += 1;
			limitUpRows.push(row);
			continue;
		}
		if (Math.abs(trade - limitDownPrice(prevClose, band)) < PRICE_EPS) {
			limitDown += 1;
			continue;
		}
		if (row.high > 0 && Math.abs(row.high - upPrice) < PRICE_EPS) {
			broken += 1;
			brokenRows.push(row);
		}
	}
	return {
		up,
		down,
		flat,
		total: up + down + flat,
		listed: rows.length,
		limitUp,
		limitDown,
		broken,
		limitUpRows,
		brokenRows,
	};
}

//#endregion

//#region 缓存

/** 快照按 TTL 缓存：盘中 60s，盘后由调用方传更长的 TTL。 */
const snapshotCache = { at: 0, rows: null, summary: null, inflight: null, failedAt: 0 };
/** 取数失败后的快速失败窗口：期间直接抛错，不再重复撞 68 个请求。 */
const SNAPSHOT_FAIL_BACKOFF = 60 * 1000;

async function loadSnapshot() {
	const symbols = await fetchMarketSymbols();
	const rows = await fetchAllQuotes(symbols);
	if (rows.length < symbols.length * 0.9) {
		throw feedError("全市场行情暂时取不到（只数对不上）", `market snapshot: ${rows.length}/${symbols.length} quotes`);
	}
	return rows;
}

/**
 * 全市场快照（含 ST、含北交所），带 TTL 缓存与单飞。
 * @param {{ maxAgeMs?: number }} [opts]
 * @returns {Promise<Array<object>>}
 */
export async function fetchMarketSnapshot({ maxAgeMs = 60 * 1000 } = {}) {
	if (snapshotCache.rows !== null && Date.now() - snapshotCache.at < maxAgeMs) return snapshotCache.rows;
	if (snapshotCache.inflight !== null) return snapshotCache.inflight;
	if (snapshotCache.failedAt !== 0 && Date.now() - snapshotCache.failedAt < SNAPSHOT_FAIL_BACKOFF) {
		throw feedError("全市场快照暂时取不到（刚失败过，稍后自动重试）", "market snapshot: within failure backoff");
	}
	const task = (async () => {
		const rows = await loadSnapshot();
		const summary = summarizeSnapshot(rows);
		snapshotCache.at = Date.now();
		snapshotCache.rows = rows;
		snapshotCache.summary = summary;
		snapshotCache.failedAt = 0;
		return rows;
	})();
	snapshotCache.inflight = task;
	try {
		return await task;
	} catch (error) {
		snapshotCache.failedAt = Date.now();
		throw error;
	} finally {
		snapshotCache.inflight = null;
	}
}

/** 全市场汇总（涨跌家数 + 涨跌停 + 炸板），与快照共用缓存。 */
export async function fetchMarketSummary({ maxAgeMs = 60 * 1000 } = {}) {
	await fetchMarketSnapshot({ maxAgeMs });
	if (snapshotCache.summary === null) {
		throw feedError("全市场统计暂时取不到", "market snapshot: summary missing after load");
	}
	return snapshotCache.summary;
}

/** 测试用：清空快照缓存（不换实例）。 */
export function resetMarketSnapshotForTests() {
	snapshotCache.at = 0;
	snapshotCache.rows = null;
	snapshotCache.summary = null;
	snapshotCache.inflight = null;
	snapshotCache.failedAt = 0;
}

//#endregion