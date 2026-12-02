// 分时图「全天轴」回归测试（无网络、无真 DOM）。
//
// 缺陷：分时图按 `W / points.length` 铺满宽度，于是盘中 10:20 打开时折线已经
// 顶到右边缘，看起来像「今天走完了」；横轴刻度也跟着数据长度漂移。正常证券
// 软件（雪球/同花顺）的分时图横轴固定为全天交易时段，未走到的部分留白。
//
// 这里钉死四件事：
//   ① minuteSlotIndex 把 'HHMM' 映射到全天 241 槽（09:30–11:30 / 13:00–15:00）
//   ② x 坐标按全天槽位算，与数据条数无关（盘中只占左侧一小段）
//   ③ 成交量柱是**逐分钟量**而不是累计量（否则柱子单调长高）
//   ④ 横轴刻度是固定时刻，不随数据长度漂移
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const bundle = readFileSync("lib/client.js", "utf8");
const detailSrc = readFileSync("src/client/detail.js", "utf8");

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

// 常量在产物里是 `var MINUTE_SLOTS = 241;`，extractFunction 只取函数体会丢上下文，
// 所以连同两个常量一起取出来再求值。
const slotIndex = new Function(`const MINUTE_SLOTS = 241;\n${bundle.slice(bundle.indexOf("function minuteSlotIndex("), bundle.indexOf("var MINUTE_TICKS"))}\nreturn minuteSlotIndex;`)();
const volBars = extractFunction(bundle, "minuteVolumeBars");
const dateLabel = extractFunction(bundle, "minuteDateLabel");
const plotPoints = new Function(`const MINUTE_SLOTS = 241;\n${bundle.slice(bundle.indexOf("function minuteSlotIndex("), bundle.indexOf("var MINUTE_TICKS"))}\n${bundle.slice(bundle.indexOf("function minutePlotPoints("), bundle.indexOf("function minuteDateLabel("))}\nreturn minutePlotPoints;`)();

console.log("== ① 时隙映射：全天 241 槽 ==");
{
	assert.equal(slotIndex("0930"), 0, "09:30 是第 0 槽");
	assert.equal(slotIndex("0931"), 1, "逐分钟递增");
	assert.equal(slotIndex("1000"), 30, "10:00 = 30");
	assert.equal(slotIndex("1130"), 120, "11:30 是上午最后一槽（第 121 根）");
	assert.equal(slotIndex("1300"), 120, "13:00 是午休结束的重复报价，归到同一槽");
	assert.equal(slotIndex("1301"), 121, "13:01 紧接着 11:30");
	assert.equal(slotIndex("1500"), 240, "15:00 是第 240 槽（全天 241 根）");
	assert.equal(slotIndex("093000"), 0, "带秒的格式也能认");
	assert.equal(slotIndex("0900"), 0, "集合竞价夹到 0");
	assert.equal(slotIndex("1530"), 240, "盘后固定价格交易夹到末槽");
	assert.equal(slotIndex("1115"), 105, "上午中段");
	assert.equal(slotIndex("1400"), 180, "下午中段");
	// 单调：全天不回头
	const all = [];
	// 按真实 HH:MM 生成（不能直接对 0930 数字自增，那会造出 0960 这种非法时刻）
	for (let m = 570; m <= 690; m++) all.push(String(Math.floor(m / 60)) + String(m % 60).padStart(2, "0"));
	for (let m = 781; m <= 900; m++) all.push(String(Math.floor(m / 60)) + String(m % 60).padStart(2, "0"));
	let prev = -1;
	for (const t of all) {
		const s = slotIndex(t);
		assert.ok(s > prev, `时隙必须严格递增：${t} → ${s}（上一槽 ${prev}）`);
		prev = s;
	}
	assert.equal(prev, 240, "下午最后一根落在第 240 槽");
}

console.log("== ② x 坐标按全天槽位，与数据条数无关 ==");
{
	// 盘中 10:20（第 50 槽）只有 51 笔数据：它必须只占宽度的 51/241，
	// 而不是铺满整幅（这正是用户看到的「看起来走完了全天」）。
	const SLOTS = 241;
	const W = 900;
	const step = W / SLOTS;
	const xc = (t) => (slotIndex(t) + 0.5) * step;
	const lastSlot = slotIndex("1020");
	assert.equal(lastSlot, 50);
	const frac = xc("1020") / W;
	assert.ok(frac > 0.2 && frac < 0.22, `10:20 的折线终点应停在约 21% 处，实测 ${(frac * 100).toFixed(1)}%`);
	// 收盘那一笔必须落在最右端
	assert.ok(Math.abs(xc("1500") / W - (240.5 / 241)) < 1e-9, "15:00 落在最右端");
	// 只查 MinuteChart 自己的函数体：FflowChart 也用 `W / n`（它是离散柱状图，
	// 按根数铺满是正确的），整文件范围的正则会把两者混在一起。切片终点取紧随
	// MinuteChart 之后的那个顶层函数（现在是 FiveDayChart，也是分时口径，同样
	// 按 241 槽铺满，不参与这条断言）。
	const start = detailSrc.indexOf("function MinuteChart(");
	const body = detailSrc.slice(start, detailSrc.indexOf("function FiveDayChart("));
	assert.ok(start > 0 && body.length > 1000, "应能切出 MinuteChart 函数体");
	assert.doesNotMatch(body, /const step = W \/ n;/, "分时图不得再按数据长度算步长");
	assert.match(body, /const step = W \/ MINUTE_SLOTS;/, "分时图步长按全天槽位数算");
	assert.match(detailSrc, /const MINUTE_SLOTS = 241;/, "全天 241 槽");
}

console.log("== ③ 成交量柱是逐分钟量（不是累计量） ==");
{
	// 上游给的是当日累计量：100 / 180 / 300 → 逐分钟应为 100 / 80 / 120。
	const bars = volBars([
		{ time: "0930", price: 10, volume: 100 },
		{ time: "0931", price: 10.1, volume: 180 },
		{ time: "0932", price: 10.05, volume: 300 }
	]);
	assert.deepEqual(bars, [100, 80, 120], "差分回逐分钟量");
	// 累计量回退（数据源重置/换日）时不得出现负柱
	const reset = volBars([
		{ time: "0930", price: 10, volume: 500 },
		{ time: "0931", price: 10, volume: 200 }
	]);
	assert.ok(reset.every((v) => v >= 0), `不得出现负柱：${JSON.stringify(reset)}`);
	// 空/异常输入不崩
	assert.deepEqual(volBars([]), []);
	assert.deepEqual(volBars(null), []);
	assert.doesNotThrow(() => volBars([{ time: "0930", price: 1 }, { time: "0931", price: 1, volume: "x" }]));
	// 接线：画柱与提示都必须用差分后的值，不能再用累计量
	const mc = detailSrc.slice(detailSrc.indexOf("function MinuteChart("), detailSrc.indexOf("function FiveDayChart("));
	assert.match(mc, /const bars = minuteVolumeBars\(pts\);/, "柱子数据来自差分函数（用过滤后的点）");
	assert.match(mc, /h\(\"b\", null, fmtVol\(bars\[hi\]\)\)/, "提示里的量也用逐分钟量");
	assert.doesNotMatch(mc, /fmtVol\(hb\.volume\)/, "分时图提示不得再用累计量（K 线的量是逐日量，不受影响）");
}

console.log("== ④ 横轴刻度固定为交易时刻 ==");
{
	const m = /(?:const|var) MINUTE_TICKS = \[([\s\S]*?)\];/.exec(bundle);
	assert.ok(m, "产物里应有 MINUTE_TICKS");
	const ticks = new Function(`const MINUTE_SLOTS = 241, AM_SLOTS = 121;\nreturn [${m[1]}];`)();
	const labels = ticks.map((t) => t.label);
	assert.deepEqual(labels, ["09:30", "10:30", "11:30/13:00", "14:00", "15:00"], "刻度是固定交易时刻");
	assert.equal(ticks[0].frac, 0, "首刻度贴左端");
	assert.equal(ticks[ticks.length - 1].frac, 1, "末刻度贴右端");
	for (let i = 1; i < ticks.length; i++) {
		assert.ok(ticks[i].frac > ticks[i - 1].frac, "刻度自左向右递增");
	}
	// 午休分隔线与刻度必须用同一个 AM_SLOTS，否则线会歪
	assert.match(detailSrc, /const AM_SLOTS = 121;/, "上午 121 根");
	assert.match(detailSrc, /x1: AM_SLOTS \* step/, "午休分隔线落在 11:30/13:00 处");
	// 首尾刻度的锚点：不居中贴 0%/100% 会被裁掉半个字
	assert.match(detailSrc, /transform: ti === 0 \? \"none\"/, "首刻度左对齐");
}

console.log("== ⑤ 过滤午休重复报价与盘后固定价格交易 ==");
{
	// 腾讯在 13:00 复制一份 11:30 的量价；15:00 之后还有盘后固定价格交易。
	// 两者都会与 11:30 / 15:00 挤在同一槽，叠成竖线。
	const raw = [
		{ time: "0930", price: 10, volume: 100 },
		{ time: "1129", price: 10.2, volume: 900 },
		{ time: "1130", price: 10.2, volume: 1000 },
		{ time: "1300", price: 10.2, volume: 1000 },
		{ time: "1301", price: 10.3, volume: 1100 },
		{ time: "1500", price: 10.5, volume: 5000 },
		{ time: "1506", price: 10.5, volume: 5100 },
		{ time: "1530", price: 10.5, volume: 5200 }
	];
	const kept = plotPoints(raw);
	assert.deepEqual(kept.map((p) => p.time), ["0930", "1129", "1130", "1301", "1500"], "丢掉 13:00 重复报价与 1506/1530 盘后成交");
	assert.deepEqual(kept.map((p) => p.slot), [0, 119, 120, 121, 240], "槽位连续：11:30=120、13:01=121、15:00=240");
	// 每一笔都必须严格落在更大的槽位上，否则图上会出现同一 x 的竖线
	for (let i = 1; i < kept.length; i++) assert.ok(kept[i].slot > kept[i - 1].slot, "槽位必须严格递增");
	// 异常输入不崩
	assert.deepEqual(plotPoints(null), []);
	assert.deepEqual(plotPoints([]), []);
	assert.doesNotThrow(() => plotPoints([{ time: null, price: 1 }, { time: "abc", price: 2 }]));
	// 接线：MinuteChart 必须画过滤后的点
	assert.match(detailSrc, /const pts = minutePlotPoints\(points\);/, "先过滤再画");
	assert.match(detailSrc, /const xc = \(i\) => \(pts\[i\]\.slot \+ 0\.5\) \* step;/, "x 坐标用已算好的槽位");
}

console.log("== ⑥ 提示里的日期压成 MM-DD ==");
{
	// 上游给的是 20261202，直接显示像一串编号（实测提示里出现「20261202 10:36」）。
	assert.equal(dateLabel("20261202"), "12-02", "紧凑日期压成 MM-DD");
	assert.equal(dateLabel("2026-12-02"), "12-02", "带分隔符的也压");
	assert.equal(dateLabel(""), "", "空值不崩");
	assert.equal(dateLabel(null), "", "null 不崩");
	assert.match(detailSrc, /minuteDateLabel\(date\)/, "提示接线要用这个函数");
}

console.log("== ⑦ 命中判定按全天轴反算（右侧留白不越界） ==");
{
	// 鼠标落在右侧空白区时必须夹回最后一笔，不能崩、不能选中未来时段
	assert.match(detailSrc, /const slot = Math\.round\(\(e\.clientX - rect\.left\) \/ rect\.width \* MINUTE_SLOTS - 0\.5\)/, "命中换算到全天槽位");
	assert.match(detailSrc, /while \(i < n - 1 && pts\[i \+ 1\]\.slot <= slot\) i\+\+;/, "按槽位找最近的已发生那一笔");
}

console.log("\n✅ 分时图全天轴测试通过");
process.exit(0);