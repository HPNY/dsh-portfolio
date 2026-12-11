// 「五日」分时图（雪球样式）回归测试（无网络、无真 DOM）。
//
// 缺陷：五日档此前用 K 线聚合（period=m5day 拉 m1 再按日过滤）画蜡烛图，与雪球/
// 同花顺的「五日分时」完全不是一回事：后者是 5 天逐分钟首尾相接的连续折线，
// 纵轴是以窗口前一日收盘为 0% 的对称百分比。
//
// 这里钉死四件事：
//   ① /fiveday 路由把腾讯 day/query 的 5 天按时间正序返回，带 prec 作纵轴基准
//   ② fiveDaySeries 把每天 241 槽拼成一条连续序列（x = 日序号×241 + 槽位）
//   ③ fiveDayAxis 以 ref 为 0%、上下等幅（雪球口径），并向上取到 0.5% 的整倍
//   ④ 客户端「五日」走专用路由，不再拿 m5day 去请求 kline
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EventEmitter } from "node:events";
import { makeRoutes, ROUTES } from "./lib/index.js";

const bundle = readFileSync("lib/client.js", "utf8");
const detailSrc = readFileSync("src/client/detail.js", "utf8");
const coreSrc = readFileSync("src/client/core.js", "utf8");

function extractFunction(src, name) {
	const start = src.indexOf(`function ${name}(`);
	assert.ok(start > 0, `产物里应存在 ${name}`);
	let i = src.indexOf("{", start);
	let depth = 0;
	let end = -1;
	for (; i < src.length; i++) {
		if (src[i] === "{") depth++;
		else if (src[i] === "}") {
			depth--;
			if (depth === 0) {
				end = i + 1;
				break;
			}
		}
	}
	return new Function(`${src.slice(start, end)}\nreturn ${name};`)();
}

// 这几个纯函数都依赖 MINUTE_SLOTS / minutePlotPoints / minuteVolumeBars，一起求值。
const helpers = new Function(
	`const MINUTE_SLOTS = 241;\n${bundle.slice(bundle.indexOf("function minuteSlotIndex("), bundle.indexOf("var MINUTE_TICKS"))}\n${bundle.slice(bundle.indexOf("function minutePlotPoints("), bundle.indexOf("function MinuteChart("))}\n${bundle.slice(bundle.indexOf("function fiveDaySeries("), bundle.indexOf("function MinuteChart("))}\nreturn { fiveDaySeries, fiveDayAxis, fiveDayDateLabel, fiveDaySpansYear, minutePlotPoints };`
)();
const { fiveDaySeries, fiveDayAxis, fiveDayDateLabel, fiveDaySpansYear } = helpers;

console.log("== ① 客户端走专用路由，不再用 m5day 拉 K 线 ==");
{
	assert.match(coreSrc, /fiveDay: "\/api\/leekbox\/fiveday"/, "API 常量要加 fiveDay");
	assert.match(detailSrc, /period === "m5day"[\s\S]{0,200}API\.fiveDay/, "五日档要请求 fiveday 路由");
	assert.match(detailSrc, /h\(FiveDayChart, \{ data: fiveDay, code \}\)/, "五日档要渲染 FiveDayChart");
	assert.match(detailSrc, /period === "m5day" \? "五日分时"/, "图标题要写「五日分时」");
	assert.ok(!/period === "m5day" \? 1300/.test(detailSrc), "不应再按 m5day 拉 1300 根 K 线");
}

console.log("== ② fiveDaySeries 把多天拼成一条连续序列 ==");
{
	const days = [
		{ date: "20261126", points: [{ time: "0930", price: 10, volume: 100 }, { time: "0931", price: 10.1, volume: 130 }] },
		{ date: "20261127", points: [{ time: "0930", price: 10.2, volume: 50 }, { time: "0931", price: 10.05, volume: 90 }] },
	];
	const pts = fiveDaySeries(days);
	assert.equal(pts.length, 4, "两天各两笔 → 4 个点");
	assert.equal(pts[0].x, 0, "第一天 09:30 落在 0 号列");
	assert.equal(pts[1].x, 1, "第一天 09:31 落在 1 号列");
	assert.equal(pts[2].x, 241, "第二天从 241 号列开始（每天固定 241 槽）");
	assert.equal(pts[3].x, 242, "第二天 09:31 是 242 号列");
	assert.equal(pts[2].day, 1, "day 字段标出属于第几天");
	assert.equal(pts[2].date, "20261127", "date 透传，供悬停提示用");
	assert.equal(pts[0].volume, 100, "首根就是开盘第一分钟的累计量");
	assert.equal(pts[1].volume, 30, "累计量差分回逐分钟量（130-100）");
	assert.equal(pts[3].volume, 40, "跨日后重新从 0 起算（90-50）");
	assert.deepEqual(fiveDaySeries([]), [], "空输入返回空数组");
	assert.deepEqual(fiveDaySeries(null), [], "null 也安全");
}

console.log("== ③ 纵轴以 ref 为 0%、上下等幅（雪球口径）==");
{
	// 雪球参考图实测：5 日区间 1684.65–1861.89，前一日收盘 1713.54。
	// 雪球右轴读数 ±8.27%，对应 r≈0.0866，即上界 = ref*(1+r)、下界 = ref*(1-r)。
	const axis = fiveDayAxis([1684.65, 1861.89], 1713.54);
	assert.equal(axis.base, 1713.54, "base 就是窗口前一日收盘");
	assert.ok(Math.abs((axis.max - axis.base) / axis.base - axis.range) < 1e-9, "上界 = base*(1+r)");
	assert.ok(Math.abs((axis.base - axis.min) / axis.base - axis.range) < 1e-9, "下界 = base*(1-r)");
	assert.ok(axis.range >= 0.0866, `range 要覆盖实际波幅，实际 ${axis.range}`);
	assert.ok(axis.range <= 0.0866 + 0.01, `range 不能夸张放大，实际 ${axis.range}`);
	// 取整到 0.5%：右轴读出来是 9.0% 这类整齐数字
	assert.equal(Math.round(axis.range * 200) / 200, axis.range, "range 是 0.5% 的整倍");
	// 数据只有微幅波动时也要有个可见的最小刻度，否则折线贴在中线看不出形状
	const flat = fiveDayAxis([10, 10.001], 10);
	assert.ok(flat.range >= 0.005, "极窄区间也给 0.5% 的最小量程");
	// 基准缺失时退回首个价格，且不产生 NaN
	const noRef = fiveDayAxis([20, 22], null);
	assert.equal(noRef.base, 20, "没有 ref 就用首个价格");
	assert.ok(Number.isFinite(noRef.max) && Number.isFinite(noRef.min), "不能产出 NaN");
	assert.deepEqual(fiveDayAxis([], 10), { base: 0, range: 0, min: 0, max: 0 }, "空数据全 0");
}

console.log("== ④ /fiveday 路由：5 天正序 + prec 作基准 ==");
{
	const dayLines = (base, delta) => [
		`0930 ${(base + delta).toFixed(2)} 100 100000`,
		`0931 ${(base + delta * 2).toFixed(2)} 160 160600`,
		`1500 ${(base + delta * 3).toFixed(2)} 300 300900`,
	];
	// 上游按「今天 → 往前」给，路由要反过来排
	const upstream = {
		data: {
			sz399808: {
				data: [
					{ date: "20261202", prec: 1842.07, data: dayLines(1840, 1) },
					{ date: "20261201", prec: 1851.76, data: dayLines(1830, 2) },
					{ date: "20261130", prec: 1812.19, data: dayLines(1800, 3) },
				],
				qt: { time: "20261202104900" },
			},
		},
	};
	globalThis.fetch = async (url) => {
		const u = String(url);
		assert.match(u, /app\/day\/query\?code=sz399808/, `只该打 day/query，实际 ${u}`);
		return new Response(JSON.stringify(upstream), { status: 200, headers: { "content-type": "application/json" } });
	};
	const routes = makeRoutes({}, { dshHome: "/tmp", logger: { warn() {} } });
	const route = routes.find((r) => r.path === ROUTES.fiveDay);
	assert.ok(route, "fiveday 路由必须注册");
	assert.equal(ROUTES.fiveDay, "/api/leekbox/fiveday", "路径与客户端常量一致");
	const req = new EventEmitter();
	req.method = "GET";
	req.url = `${ROUTES.fiveDay}?code=sz399808`;
	req.socket = { remoteAddress: "127.0.0.1" };
	req.headers = { host: "localhost" };
	const res = new EventEmitter();
	res.headersSent = false;
	res.body = null;
	res.statusCode = 0;
	res.writeHead = (code) => { res.statusCode = code; };
	res.write = (s) => { res.body = (res.body ?? "") + s; return true; };
	res.end = (s) => { if (s) res.body = (res.body ?? "") + s; };
	await route.handler(req, res);
	assert.equal(res.statusCode, 200, `fiveday 必须 200，实际 ${res.statusCode}: ${res.body}`);
	const body = JSON.parse(res.body);
	assert.equal(body.code, "sz399808");
	assert.equal(body.days.length, 3, "三天都返回");
	assert.deepEqual(body.days.map((d) => d.date), ["20261130", "20261201", "20261202"], "按时间正序（上游是倒序）");
	assert.equal(body.base, 1812.19, "纵轴基准 = 窗口前一日收盘（最早那天的 prec）");
	assert.deepEqual(
		body.days[0].points[0],
		{ time: "0930", price: 1803, volume: 100, amount: 100000 },
		"每笔是 {time,price,volume,amount}"
	);
	// 缺 code → 400 中文提示
	const badReq = new EventEmitter();
	badReq.method = "GET";
	badReq.url = ROUTES.fiveDay;
	badReq.socket = { remoteAddress: "127.0.0.1" };
	badReq.headers = { host: "localhost" };
	const badRes = new EventEmitter();
	badRes.headersSent = false;
	badRes.body = null;
	badRes.statusCode = 0;
	badRes.writeHead = (code) => { badRes.statusCode = code; };
	badRes.write = (s) => { badRes.body = (badRes.body ?? "") + s; return true; };
	badRes.end = (s) => { if (s) badRes.body = (badRes.body ?? "") + s; };
	await route.handler(badReq, badRes);
	assert.equal(badRes.statusCode, 400);
	assert.match(JSON.parse(badRes.body).error, /缺少参数 code/);
}

console.log("== ⑤ 日期带年份：提示卡一律带，横轴只在跨年时带 ==");
{
	// 跨年是五日窗口的常态（12-31 → 01-02 就在 5 天里），提示卡不带年份会有歧义。
	assert.equal(fiveDayDateLabel("20261231", true), "2026-12-31", "8 位数字补出年份");
	assert.equal(fiveDayDateLabel("2026-12-31", true), "2026-12-31", "已带分隔符的原样");
	assert.equal(fiveDayDateLabel("20261231", false), "12-31", "不跨年时横轴仍是月-日");
	assert.equal(fiveDayDateLabel("2026-12-31", false), "12-31", "短格式对两种输入一致");
	assert.equal(fiveDayDateLabel("", true), "", "空日期不崩");
	assert.equal(fiveDayDateLabel(null, true), "", "null 不崩");
	assert.equal(fiveDayDateLabel("bad", true), "bad", "认不出就原样返回，不硬造年份");

	// 横轴要不要补年份，由这 5 天是否跨年决定
	assert.equal(fiveDaySpansYear([{ date: "20261226" }, { date: "20261229" }, { date: "20261230" }, { date: "20261231" }, { date: "20261231" }]), false, "同一年的 5 天不必补年份");
	assert.equal(fiveDaySpansYear([{ date: "20261230" }, { date: "20261231" }, { date: "20270102" }, { date: "20270105" }, { date: "20270106" }]), true, "跨到 2027 就要补");
	assert.equal(fiveDaySpansYear([{ date: "2026-12-31" }, { date: "2027-01-02" }]), true, "带分隔符的日期同样能判");
	assert.equal(fiveDaySpansYear([]), false, "空窗口不算跨年");
	assert.equal(fiveDaySpansYear(null), false, "null 也安全");

	// 接线：提示卡与横轴各自用对口径，且五日档不再借用分时图的 minuteDateLabel
	assert.match(detailSrc, /fiveDayDateLabel\(hb\.date, true\)/, "五日提示卡要带年份");
	assert.match(detailSrc, /fiveDayDateLabel\(d\.date, axisYear\)/, "五日横轴按跨年与否决定");
	assert.match(detailSrc, /const axisYear = fiveDaySpansYear\(days\)/, "横轴年份开关来自 fiveDaySpansYear");
	const tip = detailSrc.slice(detailSrc.indexOf("function FiveDayChart("), detailSrc.indexOf("function FflowChart("));
	assert.ok(!/minuteDateLabel\(hb\.date\)/.test(tip), "五日提示卡不该再用不带年份的 minuteDateLabel");
}

console.log("\n五日分时图测试全部通过");