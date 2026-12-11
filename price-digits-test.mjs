// 价格小数位（priceDigits / fmtPrice）回归测试（无网络、无真 DOM）。
//
// 缺陷：ETF/LOF/REIT/可转债/国债/逆回购/货币 ETF 的报价是**三位小数**
// （sh510300=4.100、sz159915=2.361、sh113050=144.967），而插件里 fmt() 默认两位，
// 于是 4.100 被显示成 4.10、2.361 显示成 2.36，盘中价格一直在被四舍五入。
//
// 这里钉死三件事：
//   ① priceDigits 按代码前缀分出两位/三位，且与服务端 marketFromCode 的市场判断不冲突
//   ② fmtPrice/fmtPriceSign 走对应小数位，null/NaN 仍是「—」
//   ③ 各页面（详情页三张图 + hero、自选、市场、选股、分析、指数）价格都改走 fmtPrice，
//      而涨跌幅/换手/PE/PB 这些**指标**仍用两位，别被顺手改错
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { marketFromCode } from "./lib/search-index.js";

const bundle = readFileSync("lib/client.js", "utf8");
const coreSrc = readFileSync("src/client/core.js", "utf8");
const srcOf = (f) => readFileSync(`src/client/${f}`, "utf8");

// priceDigits 依赖 normCode，fmt/fmtSign 是它的底层；从产物里切出来一起求值。
const helpers = new Function(
	`${bundle.slice(bundle.indexOf("function fmt("), bundle.indexOf("function fmtAmount("))}\n` +
		`${bundle.slice(bundle.indexOf("function normCode("), bundle.indexOf("function isWatched("))}\n` +
		"return { priceDigits, fmtPrice, fmtPriceSign };"
)();
const { priceDigits, fmtPrice, fmtPriceSign } = helpers;

console.log("== ① 三位小数：ETF / LOF / 债 / 逆回购 / 货币 ETF / 沪 B 股 ==");
{
	const three = [
		"sh510300",
		"sz159915",
		"sh588000",
		"sh510050",
		"sz159919",
		"sh501050",
		"sz161725",
		"sh501000",
		"sh508000",
		"sz180101",
		"sh113050",
		"sz127045",
		"sh110059",
		"sh019547",
		"sh019742",
		"sh204001",
		"sz131810",
		"sh511990",
		"sz159001",
		"sh511880",
		"sh900901",
		"sh900905",
	];
	for (const code of three) assert.equal(priceDigits(code), 3, `${code} 该是三位小数`);
	// 号码不带市场前缀也要认得出（自选库里存的就是裸号码）
	for (const code of ["510300", "159915", "113050", "204001", "131810", "019547"]) {
		assert.equal(priceDigits(code), 3, `裸号码 ${code} 该是三位小数`);
	}
}

console.log("== ② 两位小数：A 股 / 指数 / 北交所 / 深 B 股 ==");
{
	const two = [
		"sh600519", "sz000001", "sz300750", "sh688981", "sh600000",
		"bj920002", "bj430047", "bj830799", "bj871981", "bj920092",
		"sh000001", "sz399001", "sh000905", "sz399808",
		"sz200002", "sz200725",
	];
	for (const code of two) assert.equal(priceDigits(code), 2, `${code} 该是两位小数`);
	assert.equal(priceDigits(""), 2, "空值兜底两位");
	assert.equal(priceDigits(null), 2, "null 兜底两位");
	assert.equal(priceDigits("乱码"), 2, "非代码兜底两位");
}

console.log("== ③ 三位数的标的在市场判断上仍是 SH/SZ（不能落到北交所）==");
{
	for (const code of ["510300", "159915", "113050", "019547", "204001", "900901"]) {
		const m = marketFromCode(code);
		assert.ok(m === "SH" || m === "SZ", `${code} 的市场该是 SH/SZ，实际 ${m}`);
	}
	assert.equal(priceDigits("sh204001"), priceDigits("sz204001"), "逆回购不管被 normCode 判成哪个市场，都是三位");
}

console.log("== ④ fmtPrice / fmtPriceSign ==");
{
	assert.equal(fmtPrice(4.1, "sh510300"), "4.100", "ETF 补满三位");
	assert.equal(fmtPrice(2.361, "sz159915"), "2.361", "ETF 保留三位");
	assert.equal(fmtPrice(1526.1, "sh600519"), "1526.10", "A 股仍是两位");
	assert.equal(fmtPrice(1.275, "sh204001"), "1.275", "逆回购三位");
	assert.equal(fmtPriceSign(0.042, "sh510300"), "+0.042", "涨跌额带符号且三位");
	assert.equal(fmtPriceSign(-0.006, "sz159915"), "-0.006", "负涨跌额三位");
	assert.equal(fmtPriceSign(0.42, "sh600519"), "+0.42", "A 股涨跌额两位");
	assert.equal(fmtPrice(null, "sh510300"), "—", "空值还是破折号");
	assert.equal(fmtPrice(undefined, "sh510300"), "—", "undefined 破折号");
	assert.equal(fmtPrice(Number.NaN, "sh510300"), "—", "NaN 破折号");
	// fmt 本身不接受字符串（上游一律发 number），保持与两位版一致的行为
	assert.equal(fmtPrice("4.1", "sh510300"), "—", "字符串与 fmt 行为一致（不硬转）");
}

console.log("== ⑤ 各页面价格改走 fmtPrice，指标仍是两位 ==");
{
	const detail = srcOf("detail.js");
	const watchlist = srcOf("watchlist-tab.js");
	const market = srcOf("market-tab.js");
	const screener = srcOf("screener-tab.js");
	const analysis = srcOf("analysis-tab.js");
	const indices = srcOf("indices-tab.js");

	assert.match(coreSrc, /export function priceDigits\(code\)/, "core.js 要导出 priceDigits");
	assert.match(coreSrc, /export function fmtPrice\(n, code\)/, "core.js 要导出 fmtPrice");
	assert.match(coreSrc, /export function fmtPriceSign\(n, code\)/, "core.js 要导出 fmtPriceSign");

	assert.match(detail, /function KlineChart\(\{ klines, period, code \}\)/, "KlineChart 拿到 code");
	assert.match(detail, /function MinuteChart\(\{ points, prevClose, date, code \}\)/, "MinuteChart 拿到 code");
	assert.match(detail, /function FiveDayChart\(\{ data, code \}\)/, "FiveDayChart 拿到 code");
	assert.match(detail, /h\(KlineChart, \{ klines, period, code, key: period \}\)/, "KlineChart 接线传 code");
	assert.match(detail, /h\(MinuteChart, \{ points: minute\?\.points, prevClose: q\?\.prevClose, date: minute\?\.date, code \}\)/, "MinuteChart 接线传 code");
	assert.match(detail, /h\(FiveDayChart, \{ data: fiveDay, code \}\)/, "FiveDayChart 接线传 code");
	assert.match(detail, /fmtPrice\(q\?\.price, code\)/, "hero 现价按标的");
	assert.match(detail, /fmtPriceSign\(q\?\.change, code\)/, "涨跌额按标的");
	assert.match(detail, /fmtPrice\(q\?\.limitUp, code\)[\s\S]{0,60}fmtPrice\(q\?\.limitDown, code\)/, "涨跌停价按标的");
	for (const f of ["open", "prevClose", "high", "low"]) {
		assert.ok(detail.includes(`fmtPrice(q?.${f}, code)`), `详情页 ${f} 要走 fmtPrice`);
	}
	assert.match(detail, /item\("市盈率", fmt\(q\?\.pe\)\)/, "市盈率仍是两位");
	assert.match(detail, /item\("市净率", fmt\(q\?\.pb\)\)/, "市净率仍是两位");
	assert.match(detail, /fmt\(q\?\.turnoverRate\) \+ "%"/, "换手率仍是两位");
	assert.ok(!/fmtPrice\(q\?\.pe/.test(detail), "市盈率不该按价格格式化");

	assert.match(watchlist, /fmtPrice\(q\?\.price, it\.code\)/, "自选现价按标的");
	assert.match(watchlist, /fmtPrice\(q\?\.prevClose, it\.code\)/, "自选昨收按标的");
	assert.match(watchlist, /fmtPrice\(a\.price, a\.code\)/, "预警价格按标的");
	assert.match(watchlist, /fmtPrice\(quote\.price, alert\.code\)/, "预警通知价格按标的");

	assert.match(market, /fmtPrice\(s\.price, s\.code\)/, "搜索卡价格按标的");
	assert.match(market, /fmtPrice\(r\.price, r\.code\)/, "排行现价按标的");
	assert.match(market, /fmtPriceSign\(r\.change, r\.code\)/, "排行涨跌额按标的");
	assert.match(market, /fmtPrice\(r\.close, r\.code\)/, "龙虎榜收盘按标的");

	assert.match(screener, /fmtPrice\(s\.price, s\.code\)/, "事件股价格按标的");
	assert.match(screener, /fmtPrice\(r\.price, r\.code\)/, "选股表价格按标的");

	assert.match(analysis, /fmtPrice\(picked\.price, picked\.code\)/, "分析页现价按标的");
	assert.match(analysis, /fmtPrice\(s\.price, s\.code\)/, "分析页搜索命中按标的");

	assert.match(indices, /fmtPrice\(q\.price, q\.code\)/, "指数现值按标的");
	assert.match(indices, /fmtPriceSign\(q\.change, q\.code\)/, "指数涨跌额按标的");

	const fundTab = srcOf("otc-fund-tab.js");
	const fundDetail = srcOf("fund-detail.js");
	assert.match(fundTab, /fmt\(nav, 4\)/, "基金净值四位");
	assert.match(fundDetail, /fmt\(latestNav, 4\)/, "基金详情净值四位");
}

console.log("price-digits-test 全部通过");