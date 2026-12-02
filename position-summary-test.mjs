// 持仓汇总口径回归测试（无网络、无真 DOM）。
//
// 用户诉求（m02366）：「在自选股票页面，上面的盈亏统计里面添加今日参考盈亏。
// 在基金页面，加上昨日参考盈亏」——两笔都是**参考**盈亏，不能与既有的浮动盈亏混成一笔。
//
// 这里钉死：
//   ① 今日参考盈亏 = Σ(现价−昨收)×股数，与浮动盈亏（相对成本）是两笔账
//   ② 今日收益率的分母是昨收市值，不是成本（分母分子必须同源）
//   ③ 昨收缺失/为 0 的行不参与今日盈亏，且如实告诉界面「算了几只」
//   ④ 基金昨日参考盈亏走 navHistory 末两点，口径在 Host，客户端只渲染
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const bundle = readFileSync("lib/client.js", "utf8");
const watchSrc = readFileSync("src/client/watchlist-tab.js", "utf8");
const fundTabSrc = readFileSync("src/client/otc-fund-tab.js", "utf8");
const detailSrc = readFileSync("src/client/detail.js", "utf8");

// 从产物里切出纯函数（与 kline-window-test 同一套做法）：
// 起点是函数声明，终点是紧邻的 SORT_LABELS（esbuild 会把它改名成 SORT_LABELS2 等，故按前缀切）。
const startAt = bundle.indexOf("function positionSummaryNums(");
const endAt = bundle.indexOf("var SORT_LABELS", startAt);
assert.ok(startAt > 0, "产物里必须能找到 positionSummaryNums（否则会因 tree-shake 丢失，客户端根本没用它）");
assert.ok(endAt > startAt, "切片终点要落在 SORT_LABELS 之前");
const src = bundle.slice(startAt, endAt);
const helpers = new Function(`function numOrNull(v){ if(v===null||v===void 0) return null; const n=Number(v); return Number.isFinite(n)?n:null; }\n${src}\nreturn { positionSummaryNums };`)();
const { positionSummaryNums } = helpers;

console.log("== ① 今日参考盈亏与浮动盈亏是两笔账 ==");
{
	const rows = [
		{ code: "sh600519", qty: 100, cost: 1400 },
		{ code: "sz000001", qty: 1000, cost: 10 },
	];
	const quotes = {
		sh600519: { price: 1500, prevClose: 1470 },
		sz000001: { price: 11.5, prevClose: 12 },
	};
	const s = positionSummaryNums(rows, (code) => quotes[code]);
	assert.equal(s.mv, 1500 * 100 + 11.5 * 1000, "市值 = Σ 现价×股数");
	assert.equal(s.costSum, 1400 * 100 + 10 * 1000, "成本 = Σ 成本×股数");
	assert.equal(s.plSum, 10000 + 1500, "浮动盈亏 = 市值-成本（相对买入价）");
	// 今日：(1500-1470)*100 + (11.5-12)*1000 = 3000 - 500 = 2500
	assert.equal(s.dayPnl, 2500, "今日参考盈亏 = Σ(现价−昨收)×股数");
	assert.notEqual(s.dayPnl, s.plSum, "两笔账数值不同，不能互相替代");
	assert.equal(s.dayRows, 2, "两只都拿到了昨收");
	assert.equal(s.pricedRows, 2);
}

console.log("== ② 今日收益率的分母是昨收市值 ==");
{
	const s = positionSummaryNums([{ code: "a", qty: 1000, cost: 10 }], () => ({ price: 11, prevClose: 10 }));
	// 昨收市值 10000，今天赚 1000 → 10%
	assert.equal(s.dayPct, 10, "1000/10000 = 10%");
	// 成本的收益率完全不同：(11000-10000)/10000 = 10% 这里巧合相等，换一组成本就能区分
	const s2 = positionSummaryNums([{ code: "a", qty: 1000, cost: 5 }], () => ({ price: 11, prevClose: 10 }));
	assert.equal(s2.dayPct, 10, "今日收益率不受成本影响");
	assert.equal(s2.pctSum, 120, "浮动收益率按成本算 = 6000/5000 = 120%");
	assert.notEqual(s2.dayPct, s2.pctSum, "两个百分比分母不同，绝不能相等");
}

console.log("== ③ 昨收缺失的行不参与今日盈亏 ==");
{
	const rows = [
		{ code: "a", qty: 100, cost: 10 },
		{ code: "b", qty: 100, cost: 10 },
	];
	// b 没有昨收（新股/停牌）：不能当成 0 收益，要直接不计入
	const s = positionSummaryNums(rows, (code) => (code === "a" ? { price: 11, prevClose: 10 } : { price: 12, prevClose: null }));
	assert.equal(s.dayRows, 1, "只有 a 参与了今日盈亏");
	assert.equal(s.pricedRows, 2, "两只都算进了市值");
	assert.equal(s.dayPnl, 100, "b 不参与：只有 (11-10)*100");
	assert.equal(s.mv, 1100 + 1200, "市值照常含 b");
	// 昨收为 0（脏数据）同样跳过，不能除零
	const z = positionSummaryNums([{ code: "a", qty: 100, cost: 10 }], () => ({ price: 11, prevClose: 0 }));
	assert.equal(z.dayRows, 0);
	assert.equal(z.dayPct, null, "没有昨收 → 不给百分比（不是 0%）");
}

console.log("== ④ 边界：空行/缺现价/缺股数 ==");
{
	const s = positionSummaryNums([], () => null);
	assert.equal(s.mv, 0);
	assert.equal(s.dayPnl, 0);
	assert.equal(s.dayPct, null);
	const s2 = positionSummaryNums([{ code: "a", qty: 100, cost: 10 }], () => null);
	assert.equal(s2.pricedRows, 0, "取不到行情不算进任何一列");
	assert.equal(s2.plSum, 0, "但也不产生 NaN");
}

console.log("== ⑤ 自选页接线：汇总条真的渲染了今日参考盈亏 ==");
{
	assert.match(watchSrc, /今日参考盈亏/, "汇总条要有这四个字");
	assert.match(watchSrc, /positionSummaryNums\(posRows/, "必须调用纯函数，不要就地再算一遍");
	assert.match(watchSrc, /prevClose/, "口径来自行情里的昨收");
	// 昨收缺失时给「—」而不是 0
	assert.match(watchSrc, /dayRows === 0\s*\? h\("b", \{ className: "lkb-posEmpty" \}, "—"\)/, "没有昨收时显示「—」");
}

console.log("== ⑥ 基金页接线：昨日参考盈亏来自 Host 汇总 ==");
{
	assert.match(fundTabSrc, /昨日参考盈亏/, "基金汇总条要有这四个字");
	assert.match(fundTabSrc, /summary\.fundYesterdayPnl/, "金额由 Host 算好，客户端只渲染");
	assert.match(fundTabSrc, /summary\.fundYesterdayPct/);
	assert.match(fundTabSrc, /summary\.fundYesterdayDate/, "标注是哪一期净值日");
	assert.ok(!/yesterdayPnl\s*=\s*[^;]*shares\s*\*/.test(fundTabSrc), "客户端不得自己拿份额乘一遍（口径只能有一处）");
}

console.log("✅ 持仓汇总口径测试通过");
