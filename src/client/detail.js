// 持仓看板 dsh-portfolio — 客户端 bundle 源码：个股详情内容（K线/分时/资金流/F10 + 右栏持仓卡）
// 由 build.mjs 打包进 lib/client.js（npm run build）；不要手改产物。
import { h, useEffect, useRef, useState } from "./react.js";
import { API, api, cnMarket, describeError, fmt, fmtAmount, fmtPct, fmtPrice, fmtPriceSign, fmtSign, fmtTime, fmtVol, fmtYi, notifyFailure, trend, useTradingInterval } from "./core.js";
import { AlertForm, alertLabel, PositionCell } from "./watchlist-tab.js";

const UP_COLOR = "#e03131";
const DOWN_COLOR = "#0f9d6e";
const MA_DEFS = [
	{ n: 5, color: "#e8590c" },
	{ n: 10, color: "#4263eb" },
	{ n: 20, color: "#9c36b5" },
	{ n: 30, color: "#2f9e44" },
	{ n: 60, color: "#0c8599" },
];

function maSeries(closes, n) {
	const out = new Array(closes.length).fill(null);
	let sum = 0;
	for (let i = 0; i < closes.length; i++) {
		sum += closes[i];
		if (i >= n) sum -= closes[i - n];
		if (i >= n - 1) out[i] = sum / n;
	}
	return out;
}

// 压力位/支撑位(逐日滚动):每日只用截至当日的最近 60 根K线,检测摆动高低点(左右各2根确认),不使用未来数据。
// 压力位 = 收盘价上方最近的摆动高点,支撑位 = 下方最近的摆动低点(均为真实价格水平);
// 无摆动点时回退经典枢轴点,区间极值兜底,恒保证 压力位 >= 收盘 >= 支撑位。仅用于悬停浮窗展示。
function srLevels(klines, idx) {
	const L = 2;
	const win = klines.slice(Math.max(0, idx - 59), idx + 1);
	const m = win.length;
	const cur = klines[idx];
	let res = null;
	let sup = null;
	for (let i = L; i < m - L; i++) {
		let isH = true;
		let isL = true;
		for (let j = i - L; j <= i + L; j++) {
			if (j === i) continue;
			if (win[j].high >= win[i].high) isH = false;
			if (win[j].low <= win[i].low) isL = false;
		}
		if (isH && win[i].high > cur.close && (res === null || win[i].high < res)) res = win[i].high;
		if (isL && win[i].low < cur.close && (sup === null || win[i].low > sup)) sup = win[i].low;
	}
	if (m >= 2) {
		// 回退:经典枢轴点(前一根K线 P=(H+L+C)/3, R1=2P-L, S1=2P-H)
		const p = win[m - 2];
		const pp = (p.high + p.low + p.close) / 3;
		if (res === null) res = 2 * pp - p.low;
		if (sup === null) sup = 2 * pp - p.high;
	}
	// 最终兜底:区间极值
	if (res === null || res <= cur.close) res = Math.max(...win.map((b) => b.high));
	if (sup === null || sup >= cur.close) sup = Math.min(...win.map((b) => b.low));
	return { res, sup };
}

/** 把上游日期/时间压成界面上的短格式：2025-01-06 → 01-06；202501060930 → 01-06 09:30。 */
function shortDate(d) {
	const s = String(d ?? "");
	if (s.includes("-")) return s.slice(5); // 2025-01-06 -> 01-06
	if (/^\d{12}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}`;
	return s;
}

/**
 * K 线提示卡上的日期文案（纯函数）。
 *
 * 分钟档给「月-日 时:分」（沿用 shortDate 口径，一天内的图不写年份）；
 * 其余周期一律带年份：日/周/月 → 2026-11-25、季 → 2026-Q3、年 → 2026。
 * 周/月/季一根 K 线就是好几天甚至好几个月，只写「11-25」跨年区间里认不出年份，
 * 所以悬浮详细信息必须给全（用户 m02680：「日，周，月，季的具体K线悬浮详细信息
 * 里面要体现年份信息，现在展示都没有年的信息」）。
 */
export function klineDateLabel(d, period) {
	const s = String(d ?? "");
	if (/^m\d+$/.test(String(period ?? ""))) return shortDate(d);
	if (/^\d{4}$/.test(s)) return s; // 年K: 2026
	if (/^\d{4}-Q\d$/.test(s)) return s; // 季K: 2026-Q3
	if (s.includes("-")) return s; // 日/周/月K: 2026-11-25
	if (/^\d{12}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}`;
	return s;
}

// K线绘图用的比例尺（纯函数，便于数值对照测试）。
// y 轴不做等比缩放：svg 的 style.height 恒等于 viewBox 高度，所以 y 方向
// scale 恒为 1（K 线实体不会被压扁/拉长）；x 方向按容器宽度拉伸，这正是
// "填满可用宽度"想要的效果。刻度只需把 [min,max] 线性映射到绘图带。
/** 价格轴刻度：等分 [min,max] 得到 count 个价位的值与纵向位置。 */
export function priceAxisTicks(min, max, top, height, count = 4) {
	const out = [];
	const steps = Math.max(1, Math.floor(count) - 1);
	for (let k = 0; k < count; k++) {
		const frac = k / steps; // 0 = 顶部（最高价）
		out.push({ value: max - frac * (max - min), y: top + frac * height });
	}
	return out;
}

// ── K 线的可视窗口 ──
// 雪球式 K 线不是「把全部 K 线铺满宽度」，而是一个能缩放、能左右平移的窗口：
// 默认只显示最近 60 根（分钟档 120 根），－/＋ 调整窗口大小，‹ › 前后平移，
// ⟲ 复位，另可切换空心 / 实心。窗口 = 「根数 span + 右端索引 end」，
// 抽成纯函数便于数值对照测试（kline-window-test.mjs）。
const KLINE_ZOOMS = [20, 30, 60, 120, 250, 500];
/** 默认窗口根数：日/周/月及以上 60 根，分钟档 120 根。 */
export function klineDefaultSpan(period) {
	return /^m\d+$/.test(String(period ?? "")) ? 120 : 60;
}
/** 把「窗口根数 + 右端索引」夹回合法范围，返回窗口切片下标。
 *  end 为 null 表示跟随最新一根（默认）：来了新 K 线窗口自动右移。 */
export function klineWindow(span, end, total) {
	const n = Math.max(0, Math.round(Number(total)) || 0);
	if (n === 0) return { start: 0, end: -1, count: 0 };
	const count = Math.max(1, Math.min(Math.round(Number(span)) || 1, n));
	const last = n - 1;
	const raw = end === null || end === void 0 ? NaN : Math.round(Number(end));
	const endIdx = Number.isFinite(raw) ? Math.min(Math.max(raw, count - 1), last) : last;
	return { start: endIdx - count + 1, end: endIdx, count };
}
/** 缩放一档：dir > 0 放大（少看几根），dir < 0 缩小（多看几根）。
 *  在 KLINE_ZOOMS 阶梯上取相邻档，最宽一档是「全部数据」。 */
export function klineZoomSpan(span, dir, total) {
	const n = Math.max(1, Math.round(Number(total)) || 1);
	const ladder = KLINE_ZOOMS.filter((z) => z < n).concat([n]);
	const cur = Math.max(1, Math.min(Math.round(Number(span)) || 1, n));
	if (dir > 0) {
		let pick = ladder[0];
		for (const z of ladder) if (z < cur) pick = z;
		return pick;
	}
	for (const z of ladder) if (z > cur) return z;
	return n;
}
/** 平移一步的根数：一次一根（与雪球/同花顺一致，一格一格挪）。
 *  长按按钮会连发，鼠标按住图面横拖也能连续平移，所以单步只走一根不嫌慢。 */
export function klinePanStep() {
	return 1;
}

/** 空心 / 实心按钮上的 K 线小图标：一根影线 + 一个实体（空心时只描边）。 */
export function klineStyleIcon(hollow) {
	return h(
		"svg",
		{ width: 13, height: 13, viewBox: "0 0 14 14", "aria-hidden": "true", focusable: "false", style: { display: "block" } },
		h("line", { x1: 7, x2: 7, y1: 1, y2: 13, stroke: "currentColor", strokeWidth: 1.2 }),
		h("rect", { x: 4, y: 3.5, width: 6, height: 7, rx: 0.8, fill: hollow ? "none" : "currentColor", stroke: "currentColor", strokeWidth: hollow ? 1.2 : 0 })
	);
}

// 日K/周K/月K + 均线 + 成交量 + 右侧价格轴。
function KlineChart({ klines, period, code }) {
	const [hover, setHover] = useState(null);
	const kwrapRef = useRef(null);
	// 图面横拖平移：按下记录起点与当时的右端索引，拖动超过 3px 才认，避免和悬停打架。
	const dragRef = useRef(null);
	// 可视窗口：根数 span 与右端 end（null = 跟随最新），外加空心 / 实心。
	// 换周期时父组件用 key=period 重挂本组件，这三项自然回到默认。
	const [span, setSpan] = useState(() => klineDefaultSpan(period));
	const [end, setEnd] = useState(null);
	const [hollow, setHollow] = useState(false);
	// 每条均线是否显示：默认全开，点图例药丸可单独关掉（与雪球/同花顺一致）。
	// 这个 hook 必须与其它 useState 一起放在 early return 之前，否则首屏无 K 线时会少调一个 hook。
	const [maOn, setMaOn] = useState(() => MA_DEFS.map(() => true));
	const W = 900;
	const PRICE_H = 188;
	const GAP = 10;
	const VOL_H = 52;
	const H = PRICE_H + GAP + VOL_H;
	const AXIS_W = 46;
	// 根数在早退之前就算出来：下面长按连发那几个 hook 必须先于 early return 调用，
	// 否则首屏 klines 为空（走 early return，少调 3 个 hook）、数据到达后多调 3 个，
	// React 会抛 #310「Rendered more hooks than during the previous render」整块白屏。
	const n = Array.isArray(klines) ? klines.length : 0;
	// 一次一根平移：单击走一根，长按 ‹ › 连发，按住图面横拖也能连续平移。
	// 用 setEnd 的函数式更新，连发时每次都读到最新的 end，不会因为闭包旧值卡住。
	const stepPan = (delta) => {
		const step = klinePanStep() * delta;
		setEnd((cur) => {
			const w = klineWindow(span, cur, n);
			const next = Math.min(n - 1, Math.max(w.count - 1, w.end + step));
			return next >= n - 1 ? null : next;
		});
	};
	const holdRef = useRef(null);
	const suppressRef = useRef(false);
	const stopHold = () => {
		const rec = holdRef.current;
		holdRef.current = null;
		if (rec === null) return;
		if (rec.timer !== null) clearTimeout(rec.timer);
		if (rec.iv !== null) clearInterval(rec.iv);
	};
	const startHold = (delta) => {
		stopHold();
		stepPan(delta);
		const rec = { timer: null, iv: null };
		// 先等 360ms 确认是长按，再每 70ms 走一根；短按不会连发。
		rec.timer = setTimeout(() => {
			rec.iv = setInterval(() => stepPan(delta), 70);
		}, 360);
		holdRef.current = rec;
	};
	useEffect(() => () => stopHold(), []);
	if (!Array.isArray(klines) || klines.length < 2) return h("div", { className: "lkb-empty" }, "暂无K线数据");
	const win = klineWindow(span, end, n);
	const view = klines.slice(win.start, win.end + 1);
	const count = view.length;
	const plotW = W - AXIS_W;
	const step = plotW / count;
	const xc = (i) => i * step + step / 2;
	const closes = klines.map((k) => k.close);
	// 均线用**全部**收盘价算（窗口左沿的 MA 才不会失真），画的时候只取窗口内那一段。
	const mas = MA_DEFS.map((d) => maSeries(closes, d.n));
	// 纵轴只看窗口内的 K 线与均线：平移/缩放后价格带跟着变，细节才看得清。
	let min = Math.min(...view.map((k) => k.low));
	let max = Math.max(...view.map((k) => k.high));
	for (let mi = 0; mi < mas.length; mi++) {
		// 被关掉的均线不再参与纵轴取值，否则价格带会被一条看不见的线撑开。
		if (!maOn[mi]) continue;
		const series = mas[mi];
		for (let i = win.start; i <= win.end; i++) {
			const v = series[i];
			if (v === null || v === void 0) continue;
			if (v < min) min = v;
			if (v > max) max = v;
		}
	}
	if (!(max > min)) {
		min -= 1;
		max += 1;
	}
	const pad = (max - min) * 0.06;
	min -= pad;
	max += pad;
	const py = (v) => 4 + (1 - (v - min) / (max - min)) * (PRICE_H - 8);
	const maxVol = Math.max(...view.map((k) => k.volume)) || 1;
	const volBase = PRICE_H + GAP + VOL_H - 2;
	const vh = (v) => Math.max(1, v / maxVol * (VOL_H - 6));
	const bodyW = Math.max(1.5, Math.min(step * 0.64, 12));
	const barColor = (i) => view[i].close >= view[i].open ? UP_COLOR : DOWN_COLOR;
	const hi = hover === null ? count - 1 : Math.min(Math.max(hover.i, 0), count - 1);
	const hb = view[hi];
	const hIdx = win.start + hi;
	const hPrev = hIdx > 0 ? klines[hIdx - 1].close : hb.open;
	const hPct = hPrev ? (hb.close - hPrev) / hPrev * 100 : null;
	const sr = srLevels(klines, hIdx);
	const onMove = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		if (rect.width <= 0) return;
		const drag = dragRef.current;
		if (drag !== null) {
			const dx = e.clientX - drag.x;
			// 拖过 3px 才算拖动：否则轻微抖动会把十字光标吃掉。
			if (!drag.moved && Math.abs(dx) < 3) return;
			drag.moved = true;
			// 向右拖 = 往回看历史（窗口左移），与「抓着图往右拉」的直觉一致。
			const bars = Math.round(dx / Math.max(1, rect.width / Math.max(1, drag.count)));
			const next = Math.min(n - 1, Math.max(drag.count - 1, drag.end - bars));
			setEnd(next >= n - 1 ? null : next);
			setHover(null);
			return;
		}
		const vx = (e.clientX - rect.left) / rect.width * W;
		const i = Math.min(Math.max(Math.floor(vx / step), 0), count - 1);
		setHover({ i, x: e.clientX - rect.left, y: e.clientY - rect.top });
	};
	const gridYs = [0, 1 / 3, 2 / 3, 1].map((f) => 4 + f * (PRICE_H - 8));
	const axisTicks = priceAxisTicks(min, max, 4, PRICE_H - 8, 4);
	const ticks = [...new Set(Array.from({ length: 6 }, (_, k) => win.start + Math.round(k * (count - 1) / 5)))];
	const tipW = 168;
	const tipH = 228; // 均线从 3 条增到 5 条，提示卡多两行
	const wrapW = kwrapRef.current !== null && kwrapRef.current.clientWidth > 0 ? kwrapRef.current.clientWidth : W;
	const tipLeft = hover === null ? 0 : hover.x + 14 + tipW > wrapW ? Math.max(0, hover.x - 14 - tipW) : hover.x + 14;
	const tipTop = hover === null ? 0 : hover.y + 14 + tipH > H ? Math.max(0, hover.y - 14 - tipH) : hover.y + 14;
	const atStart = win.start <= 0;
	const atEnd = win.end >= n - 1;
	const panBtn = (delta, glyph, title) =>
		h("button", {
			className: "lkb-kbtn",
			title,
			"aria-label": title,
			disabled: delta < 0 ? atStart : atEnd,
			onMouseDown: (e) => {
				if (e.button !== 0) return;
				e.preventDefault();
				suppressRef.current = true;
				startHold(delta);
			},
			onClick: () => {
				// 鼠标按下时已经走过一根，click 不再重复；键盘回车走这里。
				if (suppressRef.current) {
					suppressRef.current = false;
					return;
				}
				stepPan(delta);
			},
			onKeyDown: (e) => {
				if (e.key !== "Enter" && e.key !== " ") return;
				e.preventDefault();
				suppressRef.current = false;
				stepPan(delta);
			},
			// 松手 / 指针移出按钮就停连发；指针移出时还要补一次 click 的抑制，
			// 否则松手落在按钮外会漏掉那个 click，下一按反而被吞掉。
			onMouseUp: stopHold,
			onMouseLeave: () => {
				stopHold();
				suppressRef.current = false;
			},
			onBlur: stopHold
		}, glyph);
	// 图例做成小药丸（与市场页 .lkb-chip 一族同语言），颜色只落在药丸上，
	// 不再是一排裸色小字——裸字在白色卡片里太散，和旁边的控件也连不成组。
	// 图例既是读数也是开关：默认五条全选中，点一下关掉那条均线（图上的线、纵轴取值、
	// 提示卡里的行一起消失），再点一下回来。选中的药丸保留均线本色，关掉的整颗转灰。
	const toggleMa = (mi) =>
		setMaOn((cur) => {
			const next = cur.slice();
			next[mi] = !next[mi];
			return next;
		});
	const legend = MA_DEFS.map((d, mi) => {
		const v = mas[mi][hIdx];
		const on = maOn[mi];
		return h(
			"button",
			{
				key: "lg" + d.n,
				type: "button",
				className: "lkb-kleg ma" + d.n,
				"data-on": on ? "true" : "false",
				"aria-pressed": on ? "true" : "false",
				title: on ? "点击隐藏 MA" + d.n : "点击显示 MA" + d.n,
				onClick: () => toggleMa(mi)
			},
			h("span", { className: "lkb-klegName" }, "MA" + d.n),
			h("b", null, v === null || v === void 0 ? "—" : fmtPrice(v, code))
		);
	});
	return h(
		"div",
		null,
		// 工具条：左边是雪球那行均线图例（跟着十字光标走），右边是缩放 / 平移 / 复位 / 空心切换。
		h(
			"div",
			{ className: "lkb-kbar" },
			h("span", { className: "lkb-klegend" }, h("span", { className: "lkb-klegCap" }, "均线"), legend),
			// 右侧工具条沿用页签轨（.lkb_tabTrack）那套分段控件语言：一条浅底轨、
			// 无边框文字按钮、激活态白底浮起；三组之间用细竖线分开。
			h(
				"span",
				{ className: "lkb-ktools" },
				h(
					"span",
					{ className: "lkb-kseg" },
					h("button", { className: "lkb-kbtn", title: "放大（少看几根）", onClick: () => setSpan(klineZoomSpan(win.count, 1, n)) }, "＋"),
					h("button", { className: "lkb-kbtn", title: "缩小（多看几根）", onClick: () => setSpan(klineZoomSpan(win.count, -1, n)) }, "－")
				),
				h("span", { className: "lkb-ksep" }),
				h(
					"span",
					{ className: "lkb-kseg" },
					panBtn(-1, "‹", "往前移一根（按住连发，也可在图上横拖）"),
					panBtn(1, "›", "往后移一根（按住连发，也可在图上横拖）")
				),
				h("span", { className: "lkb-ksep" }),
				h(
					"span",
					{ className: "lkb-kseg" },
					h("button", { className: "lkb-kbtn", title: "复位到默认区间", onClick: () => { setSpan(klineDefaultSpan(period)); setEnd(null); } }, "⟲"),
					// 空心 / 实心不再写文字，用一根 K 线小图标表达当前画法（与雪球一致）：
					// 实心 = 图标填充，空心 = 图标只描边。
					h("button", {
						className: "lkb-kbtn lkb-kbtnIcon",
						"data-active": hollow ? "true" : "false",
						title: hollow ? "当前：空心 K 线，点击切回实心" : "当前：实心 K 线，点击切成空心",
						"aria-label": hollow ? "切换为实心 K 线" : "切换为空心 K 线",
						"aria-pressed": hollow ? "true" : "false",
						onClick: () => setHollow((v) => !v)
					}, klineStyleIcon(hollow))
				)
			)
		),
		h(
			"div",
			{
				className: "lkb-kwrap",
				ref: kwrapRef,
				onMouseMove: onMove,
				onMouseLeave: () => {
					dragRef.current = null;
					setHover(null);
				},
				// 按住图面左右拖 = 连续平移：按像素折算成根数，拖过一格走一根。
				onMouseDown: (e) => {
					if (e.button !== 0) return;
					dragRef.current = { x: e.clientX, end: win.end, count: win.count, moved: false };
				},
				onMouseUp: () => {
					dragRef.current = null;
				}
			},
			h(
				"svg",
				{ viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { width: "100%", height: H, display: "block" } },
				gridYs.map(
					(y, gi) => h("line", { key: "g" + gi, x1: 0, x2: plotW, y1: y, y2: y, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" })
				),
				view.map((_, i) => {
					const b = view[i];
					const color = barColor(i);
					const x = xc(i);
					const yO = py(b.open);
					const yC = py(b.close);
					const top = Math.min(yO, yC);
					const bh = Math.max(1, Math.abs(yO - yC));
					return h(
						"g",
						{ key: i },
						h("line", { x1: x, x2: x, y1: py(b.high), y2: py(b.low), stroke: color, strokeWidth: 1, vectorEffect: "non-scaling-stroke" }),
						// 空心模式只描边不填充（雪球「空心K线」）；实心模式保持原样。
						h("rect", {
							x: x - bodyW / 2,
							y: top,
							width: bodyW,
							height: bh,
							fill: hollow ? "none" : color,
							stroke: hollow ? color : "none",
							strokeWidth: hollow ? 1 : 0,
							vectorEffect: "non-scaling-stroke"
						})
					);
				}),
				mas.map((series, mi) => {
					// 被关掉的均线不画（图例药丸上点了取消选中）。
					if (!maOn[mi]) return null;
					const pts = [];
					for (let i = 0; i < count; i++) {
						const v = series[win.start + i];
						if (v !== null && v !== void 0) pts.push(`${xc(i).toFixed(1)},${py(v).toFixed(1)}`);
					}
					return pts.length > 1 ? h("polyline", { key: "ma" + mi, points: pts.join(" "), fill: "none", stroke: MA_DEFS[mi].color, strokeWidth: 1.1, vectorEffect: "non-scaling-stroke", opacity: 0.95 }) : null;
				}),
				// 最新价虚线只在「看的就是最新一段」时画：平移到历史区间时它多半在价格带之外。
				atEnd ? h("line", {
					x1: 0,
					x2: plotW,
					y1: py(klines[n - 1].close),
					y2: py(klines[n - 1].close),
					stroke: barColor(count - 1),
					strokeDasharray: "5 4",
					strokeWidth: 0.8,
					vectorEffect: "non-scaling-stroke",
					opacity: 0.8
				}) : null,
				h("line", { x1: 0, x2: plotW, y1: PRICE_H + GAP / 2, y2: PRICE_H + GAP / 2, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" }),
				// 右侧价格轴：只画基准竖线与短刻度线。价位**文字**走下面的 HTML
				// 浮层（`.lkb-maxis`）——svg 是 preserveAspectRatio="none"，文字会被
				// 横向拉伸，MinuteChart 已经为同样的原因用了浮层，这里沿用同一套
				// 类与口径，两个图看起来才一致。
				h("line", { x1: plotW, x2: plotW, y1: 0, y2: PRICE_H, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" }),
				axisTicks.map(
					(t, ti) => h("line", { key: "ax" + ti, x1: plotW, x2: plotW + 4, y1: t.y, y2: t.y, stroke: "var(--dsw-alias-border-l1,#b7bcc7)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" })
				),
				view.map(
					(k, i) => h("rect", {
						key: "v" + i,
						x: xc(i) - bodyW / 2,
						y: volBase - vh(k.volume),
						width: bodyW,
						height: vh(k.volume),
						fill: barColor(i),
						opacity: 0.55
					})
				),
				hover !== null ? h("line", { x1: xc(hi), x2: xc(hi), y1: 2, y2: volBase, stroke: "#868e96", strokeDasharray: "4 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" }) : null
			),
			// 价格轴文字浮层（HTML，避免被 svg 横向拉伸）
			h(
				"div",
				{ className: "lkb-maxis" },
				axisTicks.map(
					(t, ti) => h("span", { key: "l" + ti, className: "lkb-maxL", style: { top: Math.max(10, Math.min(PRICE_H - 2, t.y)) } }, fmtPrice(t.value, code))
				)
			),
			hover === null ? null : h(
				"div",
				{ className: "lkb-kTip", style: { left: tipLeft, top: tipTop } },
				h("div", { className: "tipDate" }, klineDateLabel(hb.date, period)),
				h("span", null, "开"),
				h("b", null, fmtPrice(hb.open, code)),
				h("span", null, "高"),
				h("b", null, fmtPrice(hb.high, code)),
				h("span", null, "低"),
				h("b", null, fmtPrice(hb.low, code)),
				h("span", null, "收"),
				h("b", { className: trend(hPct) }, fmtPrice(hb.close, code), " ", fmtPct(hPct)),
				h("span", null, "量"),
				h("b", null, fmtVol(hb.volume)),
				mas.flatMap((series, mi) => maOn[mi] ? [
					h("span", { className: "ma" + MA_DEFS[mi].n, key: "m" + MA_DEFS[mi].n }, `MA${MA_DEFS[mi].n}`),
					h("b", { key: "v" + MA_DEFS[mi].n, className: "ma" + MA_DEFS[mi].n }, series[hIdx] === null || series[hIdx] === void 0 ? "—" : fmtPrice(series[hIdx], code))
				] : []),
				h("span", { className: "srRes" }, "压力位"),
				h("b", { className: "srRes" }, fmtPrice(sr.res, code)),
				h("span", { className: "srSup" }, "支撑位"),
				h("b", { className: "srSup" }, fmtPrice(sr.sup, code))
			),
			h(
				"div",
				{ className: "lkb-kaxis" },
				ticks.map(
					(ti) => h("span", { key: ti, style: { left: `${Math.min(96, Math.max(4, xc(ti - win.start) / plotW * 100))}%` } }, shortDate(klines[ti]?.date))
				)
			)
		)
	);
}
// ── 分时图的时间轴 ──
// 沪深两市一天有 **241 个交易分钟**：09:30–11:30（121 根，含 09:30 那一笔）与
// 13:01–15:00（120 根）。上游（腾讯 minute/query）给的是「从 09:30 起逐分钟」的
// 稀疏数组，盘中只到当前时刻。以前这里按 `W / points.length` 铺满宽度，于是
// 10:20 打开时分时图看起来像「已经走完了全天」——横轴被压缩，折线一路顶到右边缘。
// 现在固定按 241 个槽位算 x 坐标，折线只画到最新一笔，右边留白 = 今天还没走完。
const MINUTE_SLOTS = 241;
const AM_SLOTS = 121;
/** '0930' → 从 09:30 起算的分钟序号（0..240）；午休与收盘后夹回 [0,240]。
 *  13:00 那一笔是午休结束的重复报价（腾讯在 13:00 复制 11:30 的量价），
 *  归到 120 号槽，与 13:01 的 121 号槽区分开，不会把两根线重叠成一根。 */
export function minuteSlotIndex(time) {
	const s = String(time ?? "").replace(/\D/g, "").padStart(4, "0").slice(0, 4);
	const h = Number(s.slice(0, 2));
	const m = Number(s.slice(2, 4));
	if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
	const t = h * 60 + m;
	if (t < 570) return 0; // 09:30 之前（集合竞价）→ 0 号槽
	if (t <= 690) return t - 570; // 09:30–11:30 → 0..120
	if (t < 780) return 120; // 11:30–13:00 午休 → 停在 120
	if (t <= 900) return Math.min(MINUTE_SLOTS - 1, t - 660); // 13:00–15:00 → 120..240
	return MINUTE_SLOTS - 1; // 15:00 之后（盘后固定价格交易）→ 末槽
}

/** 横轴刻度：五个固定时刻，落在全天轴上而不是「数据的两端」。
 *  返回 [{ label, frac }]，frac 是 0..1 的横向占比。 */
export const MINUTE_TICKS = [
	{ label: "09:30", frac: 0 },
	{ label: "10:30", frac: (60 + 0.5) / MINUTE_SLOTS },
	{ label: "11:30/13:00", frac: AM_SLOTS / MINUTE_SLOTS },
	{ label: "14:00", frac: (AM_SLOTS + 59.5) / MINUTE_SLOTS },
	{ label: "15:00", frac: 1 }
];

/** 分时图真正要画的点：一槽一笔、且不含盘后。
 *  - 13:00 那一笔是腾讯复制 11:30 的收盘量价，与 11:30 同槽，只保留 11:30；
 *  - 15:00 之后的「盘后固定价格交易」（1506–1530）不属于连续竞价，全都会挤在
 *    最后一个槽位上叠成一根竖线，直接丢掉——收盘价就以 15:00 那一笔为准。
 *  返回的每一项带 slot（0..240），供 x 坐标直接用。 */
export function minutePlotPoints(points) {
	const out = [];
	let lastSlot = -1;
	for (const p of Array.isArray(points) ? points : []) {
		const digits = String(p?.time ?? "").replace(/\D/g, "");
		if (digits.length >= 4) {
			const mins = Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4));
			if (Number.isFinite(mins) && mins > 900) continue; // 15:00 之后：盘后固定价格交易
		}
		const slot = minuteSlotIndex(p?.time);
		if (slot <= lastSlot) continue;
		lastSlot = slot;
		out.push({ time: p?.time, price: p?.price, volume: p?.volume, slot });
	}
	return out;
}

/** 分时图的日期标签：上游给的是 20261202（无分隔符），直接显示像一串编号。
 *  压成 12-02；已经是 2026-12-02 的也照样压。 */
export function minuteDateLabel(date) {
	const s = String(date ?? "");
	if (/^\d{8}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)}`;
	if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(5);
	return s;
}

/** 分时图的逐分钟成交量：上游给的是**当日累计量**（手），直接画柱会随时间
 *  单调长高（看起来像「成交量越来越大」）。这里差分回逐分钟量；首根即开盘
 *  第一分钟的累计量，累计量回退（数据源重置）时退回 0 而不是负值。 */
export function minuteVolumeBars(points) {
	const out = [];
	let prev = 0;
	for (const p of Array.isArray(points) ? points : []) {
		const cum = Number(p?.volume);
		const cur = Number.isFinite(cum) ? cum : prev;
		out.push(Math.max(0, cur - prev));
		prev = cur;
	}
	return out;
}


/** 五日图的数据：把连续 N 个交易日的分时首尾相接，横轴按「日序号 × 241 + 当日槽位」
 *  铺开（与单日分时共用同一套槽位定义），返回项里的 x 就是合并后的列号。 */
export function fiveDaySeries(days) {
	const out = [];
	const list = Array.isArray(days) ? days : [];
	for (let d = 0; d < list.length; d++) {
		const pts = minutePlotPoints(list[d]?.points);
		const bars = minuteVolumeBars(pts);
		for (let i = 0; i < pts.length; i++) {
			out.push({
				day: d,
				date: String(list[d]?.date ?? ""),
				time: pts[i].time,
				price: pts[i].price,
				volume: bars[i],
				x: d * MINUTE_SLOTS + pts[i].slot
			});
		}
	}
	return out;
}

/** 五日图的纵轴：以「窗口前一天的收盘价」为 0%，上下等幅对称——雪球就是这么画的。
 *  实测雪球五日图的上下界正是 ref*(1±r)、中线 0% 落在 ref 上；用区间中值会与参考图
 *  对不上（两者只在数据恰好对称时重合）。r 留 4% 余量后向上取到 0.5% 的整倍，
 *  这样右轴读出来是 2.5% / 5.0% 这类整数，而不是 8.27%。 */
export function fiveDayAxis(prices, ref) {
	const list = (Array.isArray(prices) ? prices : []).map(Number).filter((v) => Number.isFinite(v) && v > 0);
	const base = Number(ref) > 0 ? Number(ref) : list[0] ?? 0;
	if (!(base > 0) || list.length === 0) return { base: 0, range: 0, min: 0, max: 0 };
	let raw = 0;
	for (const p of list) raw = Math.max(raw, Math.abs(p - base) / base);
	const range = Math.max(0.005, Math.ceil(raw * 1.04 * 200) / 200);
	return { base, range, min: base * (1 - range), max: base * (1 + range) };
}

/** 五日图的日期口径。提示卡一律带年份：5 天窗口很容易跨年（12-31 → 01-02），
 *  只写「12-31」认不出是哪一年。横轴则只在**窗口真的跨年**时才补年份——同一年里
 *  5 个「2026-11-26」既挤又啰嗦，横轴的齿距本来就只有 20%。 */
export function fiveDayDateLabel(date, withYear) {
	const s = String(date ?? "");
	let ymd = "";
	if (/^\d{8}$/.test(s)) ymd = s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
	else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) ymd = s;
	else return s;
	return withYear ? ymd : ymd.slice(5);
}

/** 这 5 个交易日里是否跨了年份（横轴要不要补年份由它决定）。 */
export function fiveDaySpansYear(days) {
	const list = Array.isArray(days) ? days : [];
	const years = new Set();
	for (const d of list) {
		const m = /^(\d{4})/.exec(String(d?.date ?? ""));
		if (m) years.add(m[1]);
		if (years.size > 1) return true;
	}
	return false;
}

function MinuteChart({ points, prevClose, date, code }) {
	const [hover, setHover] = useState(null);
	const kwrapRef = useRef(null);
	const W = 900;
	const PRICE_H = 188;
	const GAP = 10;
	const VOL_H = 52;
	const H = PRICE_H + GAP + VOL_H;
	// 先滤掉午休重复报价与盘后固定价格交易：它们会和 11:30 / 15:00 挤在同一槽。
	const pts = minutePlotPoints(points);
	if (pts.length < 2) return h("div", { className: "lkb-empty" }, "暂无分时数据");
	const n = pts.length;
	// x 坐标按**全天 241 槽**算，不按数据长度：这是「分时图看起来像全天」的关键。
	const step = W / MINUTE_SLOTS;
	const xc = (i) => (pts[i].slot + 0.5) * step;
	// 均价线只累加到**当前**这一笔（不是全天），否则盘中均价会被后半段的 0 稀释。
	const avg = new Array(n).fill(null);
	let sumPV = 0;
	let sumV = 0;
	for (let i = 0; i < n; i++) {
		const v = Number(pts[i].volume) || 0;
		sumPV += (Number(pts[i].price) || 0) * v;
		sumV += v;
		avg[i] = sumV > 0 ? sumPV / sumV : pts[i].price;
	}
	const prices = pts.map((p) => p.price);
	let min = Math.min(...prices, ...avg);
	let max = Math.max(...prices, ...avg);
	if (prevClose > 0) {
		if (prevClose < min) min = prevClose;
		if (prevClose > max) max = prevClose;
	}
	if (!(max > min)) {
		min -= 1;
		max += 1;
	}
	const pad = (max - min) * 0.08;
	min -= pad;
	max += pad;
	const py = (v) => 4 + (1 - (v - min) / (max - min)) * (PRICE_H - 8);
	const pctAt = (v) => prevClose > 0 ? (v - prevClose) / prevClose * 100 : null;
	const bars = minuteVolumeBars(pts);
	const maxVol = Math.max(...bars) || 1;
	const volBase = PRICE_H + GAP + VOL_H - 2;
	const vh = (v) => Math.max(1, (Number(v) || 0) / maxVol * (VOL_H - 6));
	const volColor = (i) => pts[i].price >= (i > 0 ? pts[i - 1].price : prevClose > 0 ? prevClose : pts[0].price) ? UP_COLOR : DOWN_COLOR;
	const hi = hover === null ? n - 1 : Math.min(Math.max(hover.i, 0), n - 1);
	const hb = pts[hi];
	const base = prevClose > 0 ? prevClose : pts[0].price;
	const hPct = base > 0 ? (hb.price - base) / base * 100 : null;
	const onMove = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		if (rect.width <= 0) return;
		// 命中按全天轴反算：鼠标落在右侧空白（今天还没走到的时段）时夹回最后一笔。
		const slot = Math.round((e.clientX - rect.left) / rect.width * MINUTE_SLOTS - 0.5);
		let i = 0;
		while (i < n - 1 && pts[i + 1].slot <= slot) i++;
		setHover({ i, x: e.clientX - rect.left, y: e.clientY - rect.top });
	};
	const fmtT = (t) => /^\d{4}$/.test(String(t ?? "")) ? `${String(t).slice(0, 2)}:${String(t).slice(2)}` : String(t ?? "");
	const gridYs = [0, 1 / 3, 2 / 3, 1].map((f) => 4 + f * (PRICE_H - 8));
	const yTicks = [max, (min + max) / 2, min];
	const tipW = 150;
	const tipH = 110;
	const wrapW = kwrapRef.current !== null && kwrapRef.current.clientWidth > 0 ? kwrapRef.current.clientWidth : W;
	const tipLeft = hover === null ? 0 : hover.x + 14 + tipW > wrapW ? Math.max(0, hover.x - 14 - tipW) : hover.x + 14;
	const tipTop = hover === null ? 0 : hover.y + 14 + tipH > H ? Math.max(0, hover.y - 14 - tipH) : hover.y + 14;
	const pricePts = pts.map((p, i) => `${xc(i).toFixed(1)},${py(p.price).toFixed(1)}`).join(" ");
	const avgPts = avg.map((v, i) => `${xc(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
	// 最新一笔的位置：画一个小圆点并延伸到右边界，让「当前时刻」一眼可见。
	const lastX = xc(n - 1);
	const lastY = py(pts[n - 1].price);
	const barW = Math.max(1.2, step * 0.62);
	return h(
		"div",
		null,
		h(
			"div",
			{ className: "lkb-kwrap", ref: kwrapRef, onMouseMove: onMove, onMouseLeave: () => setHover(null) },
			h(
				"svg",
				{ viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { width: "100%", height: H, display: "block" } },
				gridYs.map(
					(y, gi) => h("line", { key: "g" + gi, x1: 0, x2: W, y1: y, y2: y, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" })
				),
				// 午休分隔线：全天轴上 11:30 与 13:00 之间没有交易，画一条竖线把两段分开。
				h("line", { x1: AM_SLOTS * step, x2: AM_SLOTS * step, y1: 0, y2: volBase, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeDasharray: "3 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" }),
				prevClose > 0 ? h("line", { x1: 0, x2: W, y1: py(prevClose), y2: py(prevClose), stroke: "#868e96", strokeDasharray: "4 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke", opacity: 0.8 }) : null,
				bars.map(
					(v, i) => h("rect", {
						key: "v" + i,
						x: xc(i) - barW / 2,
						y: volBase - vh(v),
						width: barW,
						height: vh(v),
						fill: volColor(i),
						opacity: 0.55
					})
				),
				h("polyline", { points: pricePts, fill: "none", stroke: "#4263eb", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" }),
				h("polyline", { points: avgPts, fill: "none", stroke: "#f08c00", strokeWidth: 1.1, vectorEffect: "non-scaling-stroke", opacity: 0.95 }),
				// 最新价圆点 + 虚线延伸到右边界：视觉上区分「已走完的时段」与「还没到的时段」。
				h("line", { x1: lastX, x2: lastX, y1: 2, y2: volBase, stroke: "#4263eb", strokeDasharray: "2 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke", opacity: 0.45 }),
				h("circle", { cx: lastX, cy: lastY, r: 2.4, fill: "#4263eb" }),
				h("line", { x1: 0, x2: W, y1: PRICE_H + GAP / 2, y2: PRICE_H + GAP / 2, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" }),
				hover !== null && hover.i >= 0 && hover.i < n ? h("line", { x1: xc(hover.i), x2: xc(hover.i), y1: 2, y2: volBase, stroke: "#868e96", strokeDasharray: "4 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" }) : null
			),
			h(
				"div",
				{ className: "lkb-maxis" },
				yTicks.map(
					(t, ti) => h("span", { key: "l" + ti, className: "lkb-maxL", style: { top: Math.max(10, Math.min(PRICE_H - 2, py(t))) } }, fmtPrice(t, code)),
				),
				prevClose > 0 ? yTicks.map(
					(t, ti) => h("span", { key: "r" + ti, className: "lkb-maxR " + trend(pctAt(t)), style: { top: Math.max(10, Math.min(PRICE_H - 2, py(t))) } }, fmtPct(pctAt(t)))
				) : null
			),
			hover === null ? null : h(
				"div",
				{ className: "lkb-kTip", style: { left: tipLeft, top: tipTop } },
				h("div", { className: "tipDate" }, `${minuteDateLabel(date)} ${fmtT(hb.time)}`),
				h("span", null, "价"),
				h("b", { className: trend(hPct) }, fmtPrice(hb.price, code)),
				h("span", null, "均"),
				h("b", { style: { color: "#f08c00" } }, fmtPrice(avg[hi], code)),
				h("span", null, "幅"),
				h("b", { className: trend(hPct) }, fmtPct(hPct)),
				h("span", null, "量"),
				h("b", null, fmtVol(bars[hi]))
			),
			h(
				"div",
				{ className: "lkb-kaxis" },
				// 首尾刻度的锚点要贴在两端（.lkb-kaxis span 默认 translateX(-50%)，
				// 直接放在 0%/100% 会被裁掉半个字）。
				MINUTE_TICKS.map(
					(tk, ti) => h("span", {
						key: ti,
						style: {
							left: `${tk.frac * 100}%`,
							transform: ti === 0 ? "none" : ti === MINUTE_TICKS.length - 1 ? "translateX(-100%)" : "translateX(-50%)"
						}
					}, tk.label)
				)
			)
		)
	);
}

/** 五日分时图（对齐雪球的「五日」档）：5 个交易日的逐分钟走势首尾相接成一条连续
 *  折线，日与日之间用虚线分隔；右轴不是「相对昨收的涨跌幅」，而是以窗口前一交易日
 *  收盘价为 0%、上下等幅的对称百分比（雪球实测就是这样：ref*(1±r) 正好是上下界）。 */
function FiveDayChart({ data, code }) {
	const [hover, setHover] = useState(null);
	const kwrapRef = useRef(null);
	const W = 900;
	const PRICE_H = 188;
	const GAP = 10;
	const VOL_H = 52;
	const H = PRICE_H + GAP + VOL_H;
	const days = Array.isArray(data?.days) ? data.days : [];
	const pts = fiveDaySeries(days);
	if (pts.length < 2) return h("div", { className: "lkb-empty" }, "暂无五日分时数据");
	const n = pts.length;
	// 横轴按「天数 × 241 槽」铺开，每天占等宽的一段；盘中最后一天只画到当前时刻。
	const total = Math.max(1, days.length * MINUTE_SLOTS);
	const step = W / total;
	const xc = (i) => (pts[i].x + 0.5) * step;
	const axis = fiveDayAxis(pts.map((p) => p.price), data?.base);
	// 窗口跨年时横轴才补年份：同一年里 5 个完整日期挤不下（齿距只有 20%）。
	const axisYear = fiveDaySpansYear(days);
	const base = axis.base;
	const span = axis.max - axis.min;
	const py = (v) => 4 + (1 - (v - axis.min) / (span > 0 ? span : 1)) * (PRICE_H - 8);
	const pctAt = (v) => (base > 0 ? (v - base) / base * 100 : null);
	const maxVol = Math.max(...pts.map((p) => p.volume)) || 1;
	const volBase = PRICE_H + GAP + VOL_H - 2;
	const vh = (v) => Math.max(1, (Number(v) || 0) / maxVol * (VOL_H - 6));
	const barW = Math.max(1, step * 0.7);
	// 柱子按「这一分钟相对上一分钟」上色（与雪球一致）：跨日的第一根跟当天开盘价比。
	const barColor = (i) => {
		const prev = i > 0 && pts[i - 1].day === pts[i].day ? pts[i - 1].price : base;
		return pts[i].price >= prev ? UP_COLOR : DOWN_COLOR;
	};
	const onMove = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		if (rect.width <= 0) return;
		const col = Math.round((e.clientX - rect.left) / rect.width * total - 0.5);
		// 命中的是列号，折线是稀疏的（每天只有已走完的那些分钟）：找列号最接近的一笔。
		let best = 0;
		let bestGap = Infinity;
		for (let i = 0; i < n; i++) {
			const gap = Math.abs(pts[i].x - col);
			if (gap < bestGap) {
				bestGap = gap;
				best = i;
			}
		}
		setHover({ i: best, x: e.clientX - rect.left, y: e.clientY - rect.top });
	};
	const fmtT = (t) => /^\d{4}$/.test(String(t ?? "")) ? `${String(t).slice(0, 2)}:${String(t).slice(2)}` : String(t ?? "");
	const yTicks = [axis.max, base, axis.min];
	const gridYs = [0, 1 / 3, 2 / 3, 1].map((f) => 4 + f * (PRICE_H - 8));
	const hi = hover === null ? n - 1 : hover.i;
	const hb = pts[hi];
	const hPct = pctAt(hb.price);
	const tipW = 156;
	const tipH = 118;
	const wrapW = kwrapRef.current !== null && kwrapRef.current.clientWidth > 0 ? kwrapRef.current.clientWidth : W;
	const tipLeft = hover === null ? 0 : hover.x + 14 + tipW > wrapW ? Math.max(0, hover.x - 14 - tipW) : hover.x + 14;
	const tipTop = hover === null ? 0 : hover.y + 14 + tipH > H ? Math.max(0, hover.y - 14 - tipH) : hover.y + 14;
	const pricePts = pts.map((p, i) => `${xc(i).toFixed(1)},${py(p.price).toFixed(1)}`).join(" ");
	const lastX = xc(n - 1);
	const lastY = py(pts[n - 1].price);
	return h(
		"div",
		null,
		h(
			"div",
			{ className: "lkb-kwrap", ref: kwrapRef, onMouseMove: onMove, onMouseLeave: () => setHover(null) },
			h(
				"svg",
				{ viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { width: "100%", height: H, display: "block" } },
				gridYs.map(
					(y, gi) => h("line", { key: "g" + gi, x1: 0, x2: W, y1: y, y2: y, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" })
				),
				// 日分隔线：每两个交易日之间一条虚线，视觉上把 5 天切成 5 段。
				days.map((_, d) => d === 0 ? null : h("line", { key: "d" + d, x1: d * MINUTE_SLOTS * step, x2: d * MINUTE_SLOTS * step, y1: 0, y2: volBase, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeDasharray: "3 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" })),
				base > 0 ? h("line", { x1: 0, x2: W, y1: py(base), y2: py(base), stroke: "#868e96", strokeDasharray: "4 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke", opacity: 0.8 }) : null,
				pts.map((p, i) => h("rect", { key: "v" + i, x: xc(i) - barW / 2, y: volBase - vh(p.volume), width: barW, height: vh(p.volume), fill: barColor(i), opacity: 0.55 })),
				h("polyline", { points: pricePts, fill: "none", stroke: "#4263eb", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" }),
				h("line", { x1: lastX, x2: lastX, y1: 2, y2: volBase, stroke: "#4263eb", strokeDasharray: "2 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke", opacity: 0.45 }),
				h("circle", { cx: lastX, cy: lastY, r: 2.4, fill: "#4263eb" }),
				h("line", { x1: 0, x2: W, y1: PRICE_H + GAP / 2, y2: PRICE_H + GAP / 2, stroke: "var(--dsw-alias-border-l1,#eceef1)", strokeWidth: 0.6, vectorEffect: "non-scaling-stroke" }),
				hover === null ? null : h("line", { x1: xc(hi), x2: xc(hi), y1: 2, y2: volBase, stroke: "#868e96", strokeDasharray: "4 3", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" })
			),
			h(
				"div",
				{ className: "lkb-maxis" },
				yTicks.map((t, ti) => h("span", { key: "l" + ti, className: "lkb-maxL", style: { top: Math.max(10, Math.min(PRICE_H - 2, py(t))) } }, fmtPrice(t, code))),
				base > 0 ? yTicks.map((t, ti) => h("span", { key: "r" + ti, className: "lkb-maxR " + trend(pctAt(t)), style: { top: Math.max(10, Math.min(PRICE_H - 2, py(t))) } }, fmtPct(pctAt(t)))) : null
			),
			hover === null ? null : h(
				"div",
				{ className: "lkb-kTip", style: { left: tipLeft, top: tipTop } },
				// 五日窗口跨年很常见（12-31 → 01-02），提示卡一律带年份，避免「12-31」到底哪年。
				h("div", { className: "tipDate" }, `${fiveDayDateLabel(hb.date, true)} ${fmtT(hb.time)}`),
				h("span", null, "价"),
				h("b", { className: trend(hPct) }, fmtPrice(hb.price, code)),
				h("span", null, "幅"),
				h("b", { className: trend(hPct) }, fmtPct(hPct)),
				h("span", null, "量"),
				h("b", null, fmtVol(hb.volume))
			),
			h(
				"div",
				{ className: "lkb-kaxis" },
				// 每天一个日期刻度，居中放在那一段的中间（雪球五日轴就是这个样子）。
				days.map((d, di) => h(
					"span",
					{ key: "a" + di, style: { left: `${((di * MINUTE_SLOTS + MINUTE_SLOTS / 2) / total) * 100}%` } },
					fiveDayDateLabel(d.date, axisYear)
				))
			)
		)
	);
}
function FflowChart({ rows }) {
	const [hover, setHover] = useState(null);
	const W = 900;
	const H = 110;
	if (!Array.isArray(rows) || rows.length < 1) return null;
	const n = rows.length;
	const step = W / n;
	const xc = (i) => i * step + step / 2;
	const bw = Math.max(6, Math.min(step * 0.5, 42));
	const vals = rows.map((r) => Number(r.main) || 0);
	const maxAbs = Math.max(...vals.map(Math.abs)) || 1;
	const mid = H / 2;
	const bh = (v) => Math.max(2, Math.abs(v) / maxAbs * (mid - 8));
	const hi = hover === null ? -1 : Math.min(Math.max(hover.i, 0), n - 1);
	return h(
		"div",
		{ className: "lkb-ffwrap", onMouseLeave: () => setHover(null) },
		h(
			"svg",
			{ viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { width: "100%", height: H, display: "block" } },
			h("line", { x1: 0, x2: W, y1: mid, y2: mid, stroke: "var(--dsw-alias-border-l1,#b7bcc7)", strokeWidth: 0.8, vectorEffect: "non-scaling-stroke" }),
			rows.map((r, i) => {
				const v = vals[i];
				const hgt = bh(v);
				const up = v >= 0;
				return h("rect", {
					key: i,
					x: xc(i) - bw / 2,
					y: up ? mid - hgt : mid,
					width: bw,
					height: hgt,
					fill: up ? UP_COLOR : DOWN_COLOR,
					opacity: hi === -1 || hi === i ? 0.85 : 0.35,
					// 悬停判定放在柱子上：以前只有容器的 onMouseLeave，没有任何
					// setter 写过 hover，于是 hi 恒为 -1 —— 高亮永远是"全部亮"、
					// 下面的净流入读数永远不出现，整段是死代码。
					// 用 onMouseEnter 而不是移动事件：柱子是离散的，进入即选中，
					// 不需要按坐标反算下标（窄柱/宽间距下反算会选中相邻那天）。
					onMouseEnter: () => setHover({ i })
				});
			})
		),
		h("div", { className: "lkb-ffaxis" }, rows.map((r, i) => h("span", { key: i, style: { left: `${Math.min(96, Math.max(4, xc(i) / W * 100))}%` } }, String(r.date ?? "").slice(5)))),
		hover === null || hi < 0 ? h("div", { className: "lkb-ffval" }, "悬停柱子查看当日主力净流入") : h("div", { className: "lkb-ffval" }, `${String(rows[hi].date ?? "").slice(5)} 主力净流入 `, h("b", { className: trend(vals[hi]) }, fmtYi(vals[hi])))
	);
}
/** 周期档位：完整 13 档顺序与雪球一致；右栏收敛 6 档；悬停预览只留分时/日K 两档
 *  （预览是"扫一眼"的轻量视图，给一排按钮反而分散注意力，也不该在预览里切周期）。 */
const PERIODS_ALL = ["today", "m5day", "day", "week", "month", "quarter", "year", "m120", "m60", "m30", "m15", "m5", "m1"];
const PERIODS_RAIL = ["today", "day", "week", "month", "m30", "m5"];
const PERIODS_PREVIEW = ["today", "day"];
const PERIOD_LABELS = { today: "分时", m5day: "五日", day: "日K", week: "周K", month: "月K", quarter: "季K", year: "年K", m120: "120分", m60: "60分", m30: "30分", m15: "15分", m5: "5分", m1: "1分" };

/** 个股详情**内容**（浮窗紧凑版 / 整页详情共用）。
 *
 * 弹窗时代的 StockDetailWindow 已随「弹窗 → 页面」迁移退役：窗口壳（.lkb-win、
 * 拖拽、双击居中、✕ 关闭、z 序）全部删除，这里只保留数据与内容。
 *   - variant="page"：整页详情（点行直达）—— 13 档周期 + 资金流 + F10，什么都不删；
 *   - variant="rail"：浮窗紧凑版 —— 隐藏资金流/F10 大区（浮窗只做并排看价），
 *     周期行收敛为 6 档（与雪球右栏同款），附加持仓卡。
 * 操作行（加自选 / 价格预警）由本组件渲染：自选开关的 watching 是它的内部
 * 状态，窗口壳时代挂在窗头，页面化后就地安家。
 */
export function StockDetailContent({ code, name, isIndex, onWatched, variant = "page" }) {
	const [q, setQ] = useState(null);
	const [klines, setKlines] = useState([]);
	const [minute, setMinute] = useState(null);
	// 「五日」档的数据形状与单日分时完全不同（多天 + 纵轴基准），单独存一份。
	const [fiveDay, setFiveDay] = useState(null);
	// 默认「分时」，与雪球 / 同花顺一致：打开详情第一眼就是当日实时走势，
	// 而不是藏在周期行第 4 个按钮里（此前默认日K，用户以为没有分时图）。
	const [period, setPeriod] = useState("today");
	const [watching, setWatching] = useState(false);
	const [fflow, setFflow] = useState(null);
	const [f10, setF10] = useState(null);
	const [fflowErr, setFflowErr] = useState("");
	const [f10Err, setF10Err] = useState("");
	const [extraTick, setExtraTick] = useState(0);
	const [error, setError] = useState("");
	const [kError, setKError] = useState("");
	const [alertOpen, setAlertOpen] = useState(false);
	// 右栏持仓卡的两条数据：自选持仓行（股数/成本）与该股的价格预警。
	const [wlEntry, setWlEntry] = useState(null);
	const [alerts, setAlerts] = useState([]);
	useEffect(() => {
		let alive = true;
		setError("");
		api(API.quote + `?codes=${code}`).then((d) => alive && setQ((d.quotes ?? [])[0] ?? null)).catch((e) => alive && setError(describeError(e)));
		api(API.watchlist).then((d) => {
			if (!alive) return;
			const entry = (d.watchlist ?? []).find((e) => e.code === code) ?? null;
			setWatching(entry !== null);
			setWlEntry(entry);
		}).catch(() => {});
		return () => {
			alive = false;
		};
	}, [code]);
	// 右栏持仓卡显示该股的价格预警条件；预警增删经 leekbox:alerts-changed 广播即时刷新。
	// 预览档（hover）不显示持仓卡，也就不必拉预警。
	useEffect(() => {
		if (variant !== "rail") return;
		let alive = true;
		const load = () =>
			api(API.alerts)
				.then((d) => alive && setAlerts((d.alerts ?? []).filter((a) => a.code === code)))
				.catch(() => {});
		load();
		window.addEventListener("leekbox:alerts-changed", load);
		return () => {
			alive = false;
			window.removeEventListener("leekbox:alerts-changed", load);
		};
	}, [code, variant]);
	useEffect(() => {
		let alive = true;
		setKError("");
		if (period === "today") {
			api(API.minute + `?code=${code}`).then((d) => {
				if (alive) {
					setMinute(d ?? null);
					setKlines([]);
				}
			}).catch((e) => {
				if (alive) {
					setMinute(null);
					setKError(describeError(e));
				}
			});
			return () => {
				alive = false;
			};
		}
		setMinute(null);
		// 「五日」走专用路由：腾讯 day/query 一次给 5 天逐分钟，比 K 线聚合准得多
		// （聚合出来的 1 分钟线在盘中缺最后一根，且没有「前一日收盘」这个纵轴基准）。
		if (period === "m5day") {
			api(API.fiveDay + `?code=${code}`).then((d) => {
				if (alive) {
					setFiveDay(d ?? null);
					setKlines([]);
				}
			}).catch((e) => {
				if (alive) {
					setFiveDay(null);
					setKError(describeError(e));
				}
			});
			return () => {
				alive = false;
			};
		}
		setFiveDay(null);
		// K 线要多拉一些：默认窗口只看最近 60 根（分钟档 120 根），
		// 但 ‹ › 前后平移要有历史可看。腾讯 mkline 对分钟线有封顶（count>600 回落到 320），
		// 所以分钟档取 320，日/周/月及以上取 300。
		const kCount = /^m\d+$/.test(period) ? 320 : 300;
		api(API.kline + `?code=${code}&period=${period}&count=${kCount}&fq=qfq`).then((d) => {
			if (alive) setKlines(d.klines ?? []);
		}).catch((e) => {
			if (alive) {
				setKlines([]);
				setKError(describeError(e));
			}
		});
		return () => {
			alive = false;
		};
	}, [code, period]);
	useEffect(() => {
		// 浮窗紧凑版与悬停预览都不渲染资金流/F10（那是整页详情的内容），
		// 也就不该为它们发请求——预览尤其要轻，鼠标扫过不该打一串上游。
		if (variant !== "page") return;
		let alive = true;
		setFflowErr("");
		api(API.fflow + `?code=${code}&count=30`).then((d) => {
			if (alive) setFflow(d.rows ?? []);
		}).catch((e) => {
			if (alive) {
				setFflow(null);
				setFflowErr(describeError(e));
			}
		});
		return () => {
			alive = false;
		};
	}, [code, extraTick]);
	useEffect(() => {
		// 同上：F10 只在完整版拉。
		if (variant !== "page") return;
		let alive = true;
		setF10Err("");
		api(API.f10 + `?code=${code}`).then((d) => {
			if (alive) setF10(d.reports ?? []);
		}).catch((e) => {
			if (alive) {
				setF10(null);
				setF10Err(describeError(e));
			}
		});
		return () => {
			alive = false;
		};
	}, [code, extraTick]);
	useTradingInterval(
		() => {
			api(API.quote + `?codes=${code}`).then((d) => setQ((d.quotes ?? [])[0] ?? null)).catch(() => {
			});
		},
		1e4,
		[code]
	);
	// 分时图也要跟着走。此前 minute 只在切到「分时」时取一次（effect 依赖 [code, period]），
	// 于是盘中那条曲线是**点击那一刻的快照**：头部价格每 10s 在跳，曲线却冻住不动——
	// 看起来像"没有实时走势图"。这里在交易时段按 20s 重取，节奏与服务端 minute 路由的
	// 20s 缓存 TTL 对齐（见 lib/index.js 该路由注释），不会打穿上游；盘后 shouldPoll()
	// 直接跳过，不发请求。
	useTradingInterval(
		() => {
			if (period !== "today") return;
			api(API.minute + `?code=${code}`).then((d) => setMinute(d ?? null)).catch(() => {
			});
		},
		2e4,
		[code, period]
	);
	// 「五日」同样要在盘中推进：它的最后一笔就是今天当前那一分钟。
	useTradingInterval(
		() => {
			if (period !== "m5day") return;
			api(API.fiveDay + `?code=${code}`).then((d) => setFiveDay(d ?? null)).catch(() => {
			});
		},
		2e4,
		[code, period]
	);
	const toggleWatch = () => {
		api(API.watchlist + (watching ? "/remove" : "/add"), { method: "POST", body: { code, name } }).then(() => {
			setWatching(!watching);
			onWatched?.();
		}).catch(notifyFailure(watching ? "移出自选" : "加入自选"));
	};
	// 持仓卡内联编辑股数/成本：与自选页同一保存路径（POST /watchlist/add 的更新分支），
	// 保存后广播 watchlist-changed，自选页与标签徽标同步刷新。
	const savePosition = (patch) => {
		api(API.watchlist + "/add", { method: "POST", body: { code, name: name ?? code, ...patch } })
			.then((d) => {
				const entry = (d.watchlist ?? []).find((e) => e.code === code) ?? null;
				setWlEntry(entry);
				setWatching(entry !== null);
				window.dispatchEvent(new Event("leekbox:watchlist-changed"));
			})
			.catch(notifyFailure("保存持仓"));
	};
	// 持仓卡（仅右栏）：股数/成本可内联编辑，盈亏按现价即时算，预警显示条件摘要。
	const posCard = () => {
		const qty = Number(wlEntry?.qty);
		const cost = Number(wlEntry?.cost);
		const px = Number(q?.price);
		const hasPos = Number.isFinite(qty) && qty > 0 && Number.isFinite(cost) && cost > 0 && Number.isFinite(px);
		const pl = hasPos ? (px - cost) * qty : null;
		const plPct = hasPos ? ((px - cost) / cost) * 100 : null;
		return h(
			"div",
			{ className: "lkb-posCard" },
			h("div", { className: "lkb-secTitle" }, "我的持仓"),
			h(
				"div",
				{ className: "lkb-posGrid" },
				h("div", { className: "lkb-posItem" }, h("span", { className: "lkb-posLabel" }, "股数"), h(PositionCell, { value: wlEntry?.qty, placeholder: "+股数", onSave: (v) => savePosition({ qty: v }) })),
				h("div", { className: "lkb-posItem" }, h("span", { className: "lkb-posLabel" }, "成本"), h(PositionCell, { value: wlEntry?.cost, placeholder: "+成本", onSave: (v) => savePosition({ cost: v }) })),
				h("div", { className: "lkb-posItem" }, h("span", { className: "lkb-posLabel" }, "持仓盈亏"), hasPos ? h("b", { className: trend(pl) }, `${fmtSign(pl)}　${fmtPct(plPct)}`) : h("span", { className: "lkb-posEmpty" }, "设股数+成本后显示")),
				h("div", { className: "lkb-posItem" }, h("span", { className: "lkb-posLabel" }, "价格预警"), alerts.length === 0 ? h("span", { className: "lkb-posEmpty" }, "未设置") : h("span", null, alerts.map((a) => alertLabel(a)).join(" / ")))
			)
		);
	};
	const item = (label, value, cls) => h("div", { className: "lkb-qItem" }, h("div", { className: "lkb-qLabel" }, label), h("div", { className: "lkb-qValue " + (cls ?? "") }, value));
	// 操作行（原窗头按钮的去处）：自选开关 + 价格预警。详情页放内容顶部
	// （紧贴面包屑），浮窗紧凑版放内容底部（对应设计稿的操作条）。
	// 两个开关都是「轻量、可反复切换」的控件，用插件里到处在用的 .lkb-chip 药丸，
	// 而不是 .lkb-btnGhost 那种 7×14 的大按钮——后者是对话框里的主/次操作，放在
	// 详情页顶部比下面的报价卡还重，视觉上抢戏。
	const actionsRow = h(
		"div",
		{ className: "lkb-detailActions" },
		isIndex
			? h("span", { className: "lkb-mktTag", title: "指数不可交易" }, "指数 · 不可交易")
			: h("button", { className: "lkb-chip", "data-active": watching ? "true" : "false", onClick: toggleWatch }, watching ? "★ 已自选" : "☆ 加自选"),
		isIndex ? null : h("button", { className: "lkb-chip", "data-active": alertOpen ? "true" : "false", onClick: () => setAlertOpen((v) => !v) }, "🔔 价格预警")
	);
	const mkt = cnMarket(String(code ?? "").slice(0, 2).toUpperCase());
	// 三档变体：page=钻取子页（全量）/ rail=右栏（含持仓卡与操作行）/ preview=悬停预览（最轻）
	const isPreview = variant === "preview";
	const isRail = variant === "rail";
	return h(
		"div",
		{ className: isRail ? "lkb-detail lkb-detailRail" : isPreview ? "lkb-detail lkb-detailPreview" : "lkb-detail" },
		h(
			"div",
			{ className: "lkb_body" },
			error === "" ? null : h("div", { className: "lkb-error" }, error),
			isRail || isPreview ? null : actionsRow,
			isRail || isPreview ? null : alertOpen && !isIndex ? h(AlertForm, { code, name: name ?? code, onDone: () => setAlertOpen(false) }) : null,
			h(
				"div",
				{ className: "lkb-hero" },
				h(
					"div",
					{ className: "lkb-heroMain" },
					h("div", { className: "lkb-heroPrice " + trend(q?.change) }, fmtPrice(q?.price, code)),
					h(
						"div",
						{ className: "lkb-heroSub " + trend(q?.change) },
						h("span", null, fmtPriceSign(q?.change, code)),
						h("span", null, fmtPct(q?.changePct))
					),
					q?.time ? h("div", { className: "lkb-heroMeta" }, "更新 ", fmtTime(q.time)) : null,
					isIndex ? null : h("div", { className: "lkb-heroMeta" }, `涨停 ${fmtPrice(q?.limitUp, code)} · 跌停 ${fmtPrice(q?.limitDown, code)}`)
				),
				h(
					"div",
					{ className: "lkb-heroGrid" },
					item("今开", fmtPrice(q?.open, code)),
					item("昨收", fmtPrice(q?.prevClose, code)),
					item("最高", fmtPrice(q?.high, code), "lkb-up"),
					item("最低", fmtPrice(q?.low, code), "lkb-down"),
					item("成交量", q?.volume === null || q?.volume === void 0 ? "—" : fmtVol(q.volume)),
					item("成交额", q?.amount === null || q?.amount === void 0 ? "—" : fmtAmount((q?.amount ?? 0) * 1e4)),
					item("换手率", q?.turnoverRate === null || q?.turnoverRate === void 0 ? "—" : fmt(q?.turnoverRate) + "%"),
					item("量比", fmt(q?.volumeRatio)),
					item("振幅", q?.amplitude === null || q?.amplitude === void 0 ? "—" : fmt(q?.amplitude) + "%"),
					item("市盈率", fmt(q?.pe)),
					item("市净率", fmt(q?.pb)),
					item("总市值", q?.totalMv === null || q?.totalMv === void 0 ? "—" : fmt(q?.totalMv) + "亿"),
					item("流通市值", q?.floatMv === null || q?.floatMv === void 0 ? "—" : fmt(q?.floatMv) + "亿")
				)
			),
			h(
				"div",
				{ className: "lkb-chartBox" },
				h(
					"div",
					{ className: "lkb-chartTitle" },
					h("span", null, period === "today" ? "当日分时" : period === "m5day" ? "五日分时" : "K线"),
					h(
						"span",
						{ className: "lkb-periodRow" },
						(variant === "page" ? PERIODS_ALL : variant === "rail" ? PERIODS_RAIL : PERIODS_PREVIEW).map(
							(p) => h("button", { key: p, className: "lkb-period", "data-active": period === p ? "true" : "false", onClick: () => setPeriod(p) }, PERIOD_LABELS[p])
						)
					)
				),
				kError === "" ? null : h("div", { className: "lkb-error" }, kError),
				period === "today" ? h(MinuteChart, { points: minute?.points, prevClose: q?.prevClose, date: minute?.date, code }) : period === "m5day" ? h(FiveDayChart, { data: fiveDay, code }) : h(KlineChart, { klines, period, code, key: period })
			),
			// 右栏紧凑版的尾部：持仓卡 → 预警表单（按需）→ 操作行（对应设计稿底部操作条）。
			isRail ? posCard() : null,
			isRail && alertOpen && !isIndex ? h(AlertForm, { code, name: name ?? code, onDone: () => setAlertOpen(false) }) : null,
			isRail ? actionsRow : null,
			fflow !== null && fflow.length > 0 ? h(
				"div",
				{ className: "lkb-chartBox" },
				h("div", { className: "lkb-chartTitle" }, "资金流向（主力净流入柱状图，单位：亿）"),
				h(FflowChart, { rows: fflow.slice(-15) })
			) : fflowErr === "" ? null : h(
				"div",
				{ className: "lkb-chartBox" },
				h("div", { className: "lkb-chartTitle" }, "资金流向（主力净流入柱状图，单位：亿）"),
				h(
					"div",
					{ className: "lkb-error" },
					fflowErr,
					h("button", { className: "lkb-btnGhost", style: { marginLeft: 8 }, onClick: () => setExtraTick((v) => v + 1) }, "重试")
				)
			),
			fflow !== null && fflow.length > 0 ? h(
				"div",
				{ className: "lkb-chartBox" },
				h("div", { className: "lkb-chartTitle" }, "资金流分明细（最近 8 日，单位：亿）"),
				h(
					"table",
					{ style: { fontSize: 11 } },
					h(
						"thead",
						null,
						h("tr", null, h("th", null, "日期"), h("th", null, "主力净流入"), h("th", null, "超大单"), h("th", null, "大单"), h("th", null, "中单"), h("th", null, "小单"))
					),
					h(
						"tbody",
						null,
						fflow.slice(-8).map(
							(r) => h(
								"tr",
								{ key: r.date },
								h("td", { className: "lkb-code" }, r.date.slice(5)),
								h("td", { className: trend(r.main) }, fmtYi(r.main)),
								h("td", { className: trend(r.xl) }, fmtYi(r.xl)),
								h("td", { className: trend(r.big) }, fmtYi(r.big)),
								h("td", { className: trend(r.middle) }, fmtYi(r.middle)),
								h("td", { className: trend(r.small) }, fmtYi(r.small))
							)
						)
					)
				)
			) : null,
			f10 !== null && f10.length > 0 ? h(
				"div",
				{ className: "lkb-chartBox" },
				h("div", { className: "lkb-chartTitle" }, "财务摘要（F10 · 最新报告期在前）"),
				h(
					"table",
					{ style: { fontSize: 11 } },
					h(
						"thead",
						null,
						h("tr", null, h("th", null, "报告期"), h("th", null, "营收(亿)"), h("th", null, "同比"), h("th", null, "归母净利(亿)"), h("th", null, "同比"), h("th", null, "ROE"), h("th", null, "毛利率"), h("th", null, "负债率"), h("th", null, "EPS(元)"))
					),
					h(
						"tbody",
						null,
						f10.map(
							(r) => h(
								"tr",
								{ key: r.period },
								h("td", { className: "lkb-code" }, r.period),
								h("td", null, fmtYi(r.revenue)),
								h("td", { className: trend(r.revenueYoy) }, fmtPct(r.revenueYoy)),
								h("td", null, fmtYi(r.profit)),
								h("td", { className: trend(r.profitYoy) }, fmtPct(r.profitYoy)),
								h("td", null, fmt(r.roe) + "%"),
								h("td", null, fmt(r.grossMargin) + "%"),
								h("td", null, fmt(r.debtRatio) + "%"),
								h("td", null, fmt(r.eps))
							)
						)
					)
				)
			) : f10Err === "" ? null : h(
				"div",
				{ className: "lkb-chartBox" },
				h("div", { className: "lkb-chartTitle" }, "财务摘要（F10 · 最新报告期在前）"),
				h(
					"div",
					{ className: "lkb-error" },
					f10Err,
					h("button", { className: "lkb-btnGhost", style: { marginLeft: 8 }, onClick: () => setExtraTick((v) => v + 1) }, "重试")
				)
			)
		)
	);
}
