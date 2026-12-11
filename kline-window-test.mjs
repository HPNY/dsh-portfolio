// K 线可视窗口回归测试（无网络、无真 DOM）。
//
// 用户诉求（m01617）：K 线图要像雪球那样「默认一个区间范围的显示，可以根据按钮来
// 调整 K 线展示范围的大小，以及支持前移后移 K 线的区间，还有还原回默认展示的按钮，
// 支持空心 K 线和实心 K 线的切换」。
//
// 这里钉死四件事：
//   ① 窗口切片口径：默认 60 根（分钟档 120 根），end=null 跟随最新，越界夹回
//   ② 缩放阶梯：＋ 收窄到相邻更小档、－ 放宽到相邻更大档，最宽一档 = 全部数据
//   ③ 平移步长：半个窗口，至少 1 根；平移不得越过两端
//   ④ 渲染接线：KlineChart 只画窗口内那一截，且支持空心/实心与复位按钮
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const bundle = readFileSync("lib/client.js", "utf8");
const detailSrc = readFileSync("src/client/detail.js", "utf8");
const stylesSrc = readFileSync("src/client/styles.js", "utf8");

const helpers = new Function(
	`const KLINE_ZOOMS = [20, 30, 60, 120, 250, 500];\n${bundle.slice(bundle.indexOf("function klineDefaultSpan("), bundle.indexOf("function KlineChart("))}\nreturn { klineDefaultSpan, klineWindow, klineZoomSpan, klinePanStep, KLINE_ZOOMS };`
)();
const { klineDefaultSpan, klineWindow, klineZoomSpan, klinePanStep, KLINE_ZOOMS } = helpers;

// klineDateLabel 定义在 shortDate 旁边（klineDefaultSpan 之前），单独切一段出来。
const dateStart = bundle.indexOf("function klineDateLabel(");
const dateEnd = bundle.indexOf("function KlineChart(", dateStart);
assert.ok(dateStart > 0 && dateEnd > dateStart, "产物里必须能找到 klineDateLabel");
const dateHelpers = new Function(`${bundle.slice(bundle.indexOf("function shortDate("), dateEnd)}\nreturn { klineDateLabel };`)();
const { klineDateLabel } = dateHelpers;

console.log("== ① 默认窗口根数 ==");
{
	assert.equal(klineDefaultSpan("day"), 60, "日K 默认 60 根");
	assert.equal(klineDefaultSpan("week"), 60, "周K 默认 60 根");
	assert.equal(klineDefaultSpan("month"), 60, "月K 默认 60 根");
	assert.equal(klineDefaultSpan("m30"), 120, "分钟档默认 120 根");
	assert.equal(klineDefaultSpan("m5"), 120, "分钟档默认 120 根");
}

console.log("== ② 窗口切片口径 ==");
{
	// end=null 跟随最新：300 根里取最近 60 根
	const a = klineWindow(60, null, 300);
	assert.deepEqual(a, { start: 240, end: 299, count: 60 }, "默认窗口贴在最新一根");
	// 数据比窗口还少：全部显示
	const b = klineWindow(60, null, 20);
	assert.deepEqual(b, { start: 0, end: 19, count: 20 }, "数据不足时全显示");
	// 平移后的窗口
	const c = klineWindow(60, 179, 300);
	assert.deepEqual(c, { start: 120, end: 179, count: 60 }, "右端索引定窗口");
	// 右端越界夹回最后一根
	const d = klineWindow(60, 999, 300);
	assert.equal(d.end, 299, "右端越界夹到最新");
	// 左端越界：窗口整体右移，不能出现负下标
	const e = klineWindow(60, 10, 300);
	assert.deepEqual(e, { start: 0, end: 59, count: 60 }, "右端太靠左时窗口贴最左");
	// 空数据
	assert.deepEqual(klineWindow(60, null, 0), { start: 0, end: -1, count: 0 }, "空数据不崩");
	// 窗口比数据长
	assert.deepEqual(klineWindow(500, null, 300), { start: 0, end: 299, count: 300 }, "窗口超长时全显示");
}

console.log("== ③ 缩放阶梯 ==");
{
	assert.equal(klineZoomSpan(60, 1, 300), 30, "放大一档到 30");
	assert.equal(klineZoomSpan(60, -1, 300), 120, "缩小一档到 120");
	assert.equal(klineZoomSpan(20, 1, 300), 20, "已是最小档就不再缩小");
	assert.equal(klineZoomSpan(500, -1, 300), 300, "最宽一档 = 全部数据");
	assert.equal(klineZoomSpan(120, 1, 100), 60, "数据不足 120 根时放大到下一档");
	// 阶梯单调递增，且不含超过数据量的档
	assert.deepEqual(KLINE_ZOOMS, [...KLINE_ZOOMS].sort((a, b) => a - b), "阶梯必须递增");
}

console.log("== ④ 平移步长 ==");
{
	// 用户 m01920：「左移右移改为 1 个 1 个 K 线移动」——单击一格只走一根。
	// 长按连发与图面横拖都是在这根的基础上重复，不需要更大的步长。
	assert.equal(klinePanStep(60), 1, "一次一根");
	assert.equal(klinePanStep(1), 1, "数据很少也是一根");
	assert.equal(klinePanStep(0), 1, "0 也不崩");
	assert.equal(klinePanStep(undefined), 1, "缺参不崩");
	assert.match(detailSrc, /const stepPan = \(delta\) => \{/, "平移走 stepPan");
	assert.match(detailSrc, /setInterval\(\(\) => stepPan\(delta\), 70\)/, "长按连发");
	assert.match(detailSrc, /dragRef\.current = \{ x: e\.clientX, end: win\.end, count: win\.count, moved: false \}/, "图面可横拖");
}

console.log("== ⑤ 渲染接线 ==");
{
	assert.match(detailSrc, /function KlineChart\(\{ klines, period, code \}\)/, "KlineChart 要拿到 period 与 code（价格小数位按标的定）");
	assert.match(detailSrc, /const win = klineWindow\(span, end, n\)/, "渲染前先算窗口");
	assert.match(detailSrc, /const view = klines\.slice\(win\.start, win\.end \+ 1\)/, "只画窗口内那一截");
	assert.match(detailSrc, /const step = plotW \/ count/, "步长按窗口根数算");
	assert.match(detailSrc, /view\.map\(\(_, i\) => \{/, "蜡烛按窗口切片渲染");
	assert.match(detailSrc, /fill: hollow \? "none" : color/, "空心模式只描边");
	assert.match(detailSrc, /setHollow\(\(v\) => !v\)/, "空心/实心可切换");
	// 用户 m01920：按钮不写「空心/实心」文字，改画一根 K 线小图标（与雪球一致）。
	assert.match(detailSrc, /function klineStyleIcon\(hollow\)/, "图标是个纯函数");
	assert.match(detailSrc, /klineStyleIcon\(hollow\)/, "按钮用图标渲染");
	assert.ok(!/hollow \? "空心" : "实心"/.test(detailSrc), "按钮上不再出现空心/实心文字");
	assert.match(detailSrc, /\{ n: 30, color: "#2f9e44" \}/, "加了 MA30");
	assert.match(detailSrc, /\{ n: 60, color: "#0c8599" \}/, "加了 MA60");
	assert.match(detailSrc, /setSpan\(klineDefaultSpan\(period\)\); setEnd\(null\);/, "复位按钮回到默认区间");
	assert.match(detailSrc, /setEnd\(next >= n - 1 \? null : next\)/, "平移回最新端要恢复跟随");
	assert.match(detailSrc, /const kCount = \/\^m\\d\+\$\/\.test\(period\) \? 320 : 300/, "多拉一些历史供平移");
	assert.match(detailSrc, /h\(KlineChart, \{ klines, period, code, key: period \}\)/, "换周期重挂以复位窗口");
	assert.ok(/fmtPrice\(t\.value, code\)/.test(detailSrc), "价格轴按标的保留小数位");
}

console.log("== ⑥ 均线图例开关 ==");
{
	// 用户 m02195：「均线按钮默认选中，当点击均线按钮取消选中时，K线图上对应均线取消显示」。
	// ① 默认全选；② 图例是 <button> 且带 data-on/aria-pressed；③ 关掉后不画线、不参与纵轴、提示卡不列。
	assert.match(detailSrc, /const \[maOn, setMaOn\] = useState\(\(\) => MA_DEFS\.map\(\(\) => true\)\)/, "默认五条全选中");
	assert.match(detailSrc, /const toggleMa = \(mi\) =>/, "图例可切换");
	assert.match(detailSrc, /next\[mi\] = !next\[mi\];/, "切换是逐条取反");
	// hook 必须在 early return 之前：否则首屏无 K 线会少调一个 hook（React #310）。
	const earlyReturnAt = detailSrc.indexOf('if (!Array.isArray(klines) || klines.length < 2) return h("div", { className: "lkb-empty" }');
	const maOnAt = detailSrc.indexOf("const [maOn, setMaOn] = useState");
	assert.ok(earlyReturnAt > 0 && maOnAt > 0 && maOnAt < earlyReturnAt, "maOn 必须早于 early return");
	// 图例渲染成按钮
	assert.match(detailSrc, /"data-on": on \? "true" : "false"/, "药丸暴露选中状态");
	assert.match(detailSrc, /"aria-pressed": on \? "true" : "false"/, "药丸是可切换按钮");
	assert.match(detailSrc, /onClick: \(\) => toggleMa\(mi\)/, "点药丸切换该条");
	// 图上不画被关掉的线
	assert.match(detailSrc, /if \(!maOn\[mi\]\) return null;/, "关掉的均线不画");
	// 纵轴不取被关掉的均线
	assert.match(detailSrc, /if \(!maOn\[mi\]\) continue;/, "关掉的均线不参与纵轴");
	// 提示卡不列被关掉的均线
	assert.match(detailSrc, /mas\.flatMap\(\(series, mi\) => maOn\[mi\] \? \[/, "提示卡只列选中的均线");
	// 样式：选中态与未选中态都要有
	assert.match(stylesSrc, /\.lkb-kleg\[data-on="false"\]\{opacity:\.55\}/, "未选中整颗转灰");
	assert.match(stylesSrc, /\.lkb-kleg\{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:99px;background:#f2f3f5;border:none;/, "药丸去掉了按钮默认边框");
}

console.log("== ⑦ 样式热重载 ==");
{
	// 用户 m02195 报的 MA30/MA60 变灰，根因是 injectStyle() 命中旧 <style> 就直接 return，
	// 重载后新规则永远进不来。必须改成覆盖 textContent。
	assert.match(stylesSrc, /const existing = document\.getElementById\("dsh-leekbox-style"\);/, "先查已有 style");
	assert.match(stylesSrc, /existing\.textContent = CSS;/, "命中时覆盖规则而不是跳过");
	assert.ok(!/if \(document\.getElementById\("dsh-leekbox-style"\) !== null\) return;/.test(stylesSrc), "不再「已存在就 return」");
}

console.log("== ⑧ 悬浮详细信息的年份 ==");
{
	// 用户 m02680：「日，周，月，季的具体K线悬浮详细信息里面要体现年份信息，现在展示都没有年的信息」。
	// 上游各周期的 date 形态实测：日/周/月 = 2026-11-25，季 = 2026-Q3，年 = 2026，分钟 = 202612021130。
	assert.equal(klineDateLabel("2026-11-25", "day"), "2026-11-25", "日K 带完整年份");
	assert.equal(klineDateLabel("2026-11-13", "week"), "2026-11-13", "周K 带完整年份");
	assert.equal(klineDateLabel("2026-09-30", "month"), "2026-09-30", "月K 带完整年份");
	assert.equal(klineDateLabel("2026-Q3", "quarter"), "2026-Q3", "季K 带年份");
	assert.equal(klineDateLabel("2026", "year"), "2026", "年K 本身就是年份");
	// 分钟档是「一天之内」的图，写年份只会挤占空间，保持原来的短格式
	assert.equal(klineDateLabel("202612021130", "m30"), "12-02 11:30", "分钟档不写年份");
	assert.equal(klineDateLabel("202612021435", "m5"), "12-02 14:35", "分钟档不写年份");
	// 缺周期时不要崩：默认按「非分钟」处理，能带年份就带
	assert.equal(klineDateLabel("2026-11-25", undefined), "2026-11-25", "缺周期不崩");
	assert.equal(klineDateLabel(null, "day"), "", "空日期不崩");
	// 提示卡必须真的用它，而不是继续 shortDate（否则改了函数也不生效）
	const tipAt = detailSrc.indexOf('className: "tipDate"');
	assert.ok(tipAt > 0, "找到提示卡日期行");
	const tipLine = detailSrc.slice(tipAt, detailSrc.indexOf("\n", tipAt));
	assert.match(tipLine, /klineDateLabel\(hb\.date, period\)/, "提示卡日期走 klineDateLabel(date, period)");
	assert.ok(!/shortDate\(hb\.date\)/.test(detailSrc), "提示卡不再直接用 shortDate");
}

console.log("✓ K 线窗口测试全部通过");
