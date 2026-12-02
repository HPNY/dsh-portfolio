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

const helpers = new Function(
	`const KLINE_ZOOMS = [20, 30, 60, 120, 250, 500];\n${bundle.slice(bundle.indexOf("function klineDefaultSpan("), bundle.indexOf("function KlineChart("))}\nreturn { klineDefaultSpan, klineWindow, klineZoomSpan, klinePanStep, KLINE_ZOOMS };`
)();
const { klineDefaultSpan, klineWindow, klineZoomSpan, klinePanStep, KLINE_ZOOMS } = helpers;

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
	assert.match(detailSrc, /function KlineChart\(\{ klines, period \}\)/, "KlineChart 要拿到 period");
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
	assert.match(detailSrc, /h\(KlineChart, \{ klines, period, key: period \}\)/, "换周期重挂以复位窗口");
}

console.log("✓ K 线窗口测试全部通过");
