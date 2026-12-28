// 持仓看板 dsh-portfolio — browser half. v0.27.10
// forked from SuCriss/dsh-leekbox; adds the OTC fund tab.
//
// GENERATED FILE — 由 build.mjs 从 src/client/* 打包生成，请勿手改。
// 改代码去 src/client/，然后 npm run build。
window.__ModuleLoader__.load({
	id: "dsh-portfolio",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.js
var entry_exports = {};
__export(entry_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);

// src/client/styles.js
var CSS = `
/* ---- 页面骨架（「弹窗 → 页面」迁移后）：页头 / 页签 / 主从分栏 / 详情 / 页脚 ----
   注意：这段是模板字符串，注释里**不能出现反引号**，否则会提前截断字符串。
   弹窗时代的 .lkb_overlay / .lkb_card / .lkb-win 与侧边栏 DOM 入口（.lkb_entry*）
   已随迁移退役：面板由宿主经 main slot 挂载成页面，点行直接进**整页详情**
   （.lkb-sub）。过渡期的右侧详情栏联动也已移除——右栏只能看半个详情，还得
   再点一次才看全，不如一次点击直进详情页。表格样式作用域从 .lkb_card 平移到 .lkb-page。 */
/* 面板宽度取决于侧栏是否折叠、窗口大小，用**容器查询**比媒体查询准确：
   容器就是页面根节点自己（container-type:inline-size），断点按"面板实际可用宽度"
   而不是"窗口宽度"触发——侧栏展开/折叠时面板宽度会变，媒体查询感知不到。 */
.lkb-page{height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-overlay,#fdfdfd);color:var(--dsw-alias-label-primary,#1c1e26);font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;container-type:inline-size;container-name:lkbpage}
.lkb-sub{flex:1;min-height:0;display:flex;flex-direction:column}
.lkb-crumb{flex:none;display:flex;align-items:center;gap:10px;padding:12px 18px;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed);background:var(--dsw-alias-bg-base,#fff)}
.lkb-subTitle{font-size:16px;font-weight:700}
/* 面包屑里的「钉为浮窗」按钮：紧跟市场标签，不推到最右——
   宿主在主区域右上角有常驻控件（实测会盖住贴右的按钮，点不到）。 */
.lkb-crumb .lkb-pinBtn{margin-left:2px}
.lkb-backBtn{cursor:pointer;background:0 0;border:none;color:#3b5bdb;font-size:13px;font-weight:600;padding:5px 10px;border-radius:8px}
.lkb-backBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5)}
/* 详情内容容器（右栏紧凑版 / 钻取子页完整版共用）：自身是 flex 列，
   内容超长由 .lkb_body / .lkb-fundBody 的 overflow 滚动（min-height:0 是关键）。 */
.lkb-detail{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.lkb-detailActions{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0 0}
.lkb-posCard{margin-top:12px;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:10px 14px}
.lkb-posGrid{display:flex;flex-direction:column;gap:6px}
.lkb-posItem{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;color:var(--dsw-alias-label-secondary,#5f6672)}
.lkb-posLabel{color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-posEmpty{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px}
/* ---- 排序（按列排序表头 + 自定义拖拽排序） --------------------------------- */
/* 可排序表头：悬停给出可点暗示，当前排序列高亮；箭头未排序时是浅色 ⇅ 占位，
   这样列宽不会因为"出现/消失箭头"而跳动。 */
.lkb-thSort{cursor:pointer;user-select:none;white-space:nowrap}
.lkb-thSort:hover{color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-thSort .lkb-thLabel{vertical-align:middle}
.lkb-sortArrow{display:inline-block;margin-left:3px;font-size:9px;opacity:.35;vertical-align:middle;transition:opacity .12s}
.lkb-thSort:hover .lkb-sortArrow{opacity:.7}
.lkb-thSortActive{color:#3b5bdb}
.lkb-thSortActive .lkb-sortArrow{opacity:1}
body[data-ds-dark-theme] .lkb-thSortActive{color:#a5b4fc}
.lkb-sortHint{font-size:11px;color:var(--dsw-alias-label-tertiary,#a2a7b3);padding:2px 2px 8px;line-height:1.5}
/* 拖拽态：被拖的行半透明，落点行给出明确的插入提示（顶部主线 + 淡底）。
   cursor:grab 让用户知道行可以拖。 */
.lkb-page tbody tr[draggable="true"]{cursor:grab}
.lkb-page tbody tr[draggable="true"]:active{cursor:grabbing}
.lkb-page tbody tr[data-dragging="true"]{opacity:.4}
.lkb-page tbody tr[data-dragover="true"]{box-shadow:inset 0 2px 0 #4c6ef5;background:#eef2ff}
body[data-ds-dark-theme] .lkb-page tbody tr[data-dragover="true"]{background:#2a3352}
.lkb_fundPage tbody tr[draggable="true"]{cursor:grab}
.lkb_fundPage tbody tr[draggable="true"]:active{cursor:grabbing}
.lkb_fundPage tbody tr[data-dragging="true"]{opacity:.4}
.lkb_fundPage tbody tr[data-dragover="true"]{box-shadow:inset 0 2px 0 #4c6ef5;background:#eef2ff}
/* ---- 悬停预览浮窗（hover 显示、移开取消） ----------------------------------
   定位由 hover-preview.js 的 previewPosition 计算后写成行内 left/top；
   这里只管外观。z 高于页面内容、低于钉住浮窗与确认/ toast 层。 */
.lkb-hoverCard{position:fixed;z-index:2147483500;width:min(400px,92vw);max-height:min(70vh,560px);display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-overlay,#fdfdfd);color:var(--dsw-alias-label-primary,#1c1e26);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;box-shadow:0 16px 44px #00000033;pointer-events:auto;animation:lkb-previewIn .12s ease-out}
@keyframes lkb-previewIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lkb-hoverCard{animation:none}}
.lkb-hoverHead{flex:none;display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed);background:var(--dsw-alias-bg-base,#fff)}
.lkb-hoverTitle{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.lkb-hoverHead .lkb_close{margin-left:auto;font-size:16px;padding:2px 6px}
/* 预览档的紧凑排版：信息密度最高、无操作行/持仓卡 */
.lkb-detailPreview{overflow:hidden}
.lkb-hoverCard .lkb_body,.lkb-hoverCard .lkb-fundBody{padding:10px 12px;gap:10px}
.lkb-hoverCard .lkb-hero{padding:10px 12px}
.lkb-hoverCard .lkb-heroPrice{font-size:22px}
.lkb-hoverCard .lkb-heroGrid{grid-template-columns:repeat(2,1fr)}
body[data-ds-dark-theme] .lkb-hoverCard{background:#2c2c2e;border-color:#ffffff1f;box-shadow:0 16px 44px #000000cc}
body[data-ds-dark-theme] .lkb-hoverHead{background:#2c2c2e;border-color:#ffffff14}
/* ---- 响应式断点（容器查询，按面板实际宽度）---------------------------------
   三档：
     >=1080px  宽屏：现状（浮窗/预览大尺寸）
     860-1080  中屏：页面留白收紧、报价网格降到 2 列
     <860      窄屏：页签只留图标、表格允许横向滚动（否则 nowrap 的单元格
               会被 overflow:hidden 裁掉）
   DSH 自己的侧栏也用容器查询处理折叠态，这里沿用同一机制。 */
@container lkbpage (max-width:1080px){
  .lkb_body{padding:12px 14px 8px}
  .lkb_head{padding:10px 14px}
  .lkb_tabBar{padding:8px 12px;gap:6px}
  .lkb-crumb{padding:10px 14px}
  .lkb-foot{padding:8px 14px}
}
/* 表格在窄容器里横向滚动：包一层滚动壳，避免 nowrap 单元格被裁。
   .lkb-page 的表格规则本身不动，只改滚动行为。 */
@container lkbpage (max-width:860px){
  .lkb_body{padding:10px 12px 6px}
  .lkb_tabLabel{display:none}
  .lkb_tab{padding:0 10px}
  .lkb-heroGrid{grid-template-columns:repeat(2,1fr);min-width:0}
  /* 宽表在窄屏可左右拖，而不是被裁掉：让内容区自身横向滚动 + 给表格最小宽度。
     零侵入（不给 8 处 table 各包一层滚动壳），代价是工具栏跟着横向滚——窄屏下可接受。 */
  .lkb_body{overflow-x:auto}
  .lkb_body table{min-width:560px}
  .lkb_fundBody{overflow-x:auto}
  .lkb_fundBody table{min-width:560px}
  .lkb-foot span:first-child{display:none}
}
@container lkbpage (max-width:640px){
  .lkb_headTitle{font-size:14px}
  .lkb_tab{padding:0 8px}
  .lkb-heroGrid{grid-template-columns:repeat(2,1fr)}
}
/* 浮窗与悬停预览在小视口下收窄（这两个是 fixed 定位，按视口而非面板宽度，用媒体查询） */
@media (max-width:900px){
  .lkb-floatWin{width:min(360px,94vw)}
  .lkb-hoverCard{width:min(340px,94vw)}
}
@media (max-width:600px){
  .lkb-floatWin{width:min(300px,96vw);max-height:60vh}
  .lkb-hoverCard{width:min(300px,96vw);max-height:56vh}
}
/* ---- 浮窗层（方向 A 叠加）：右栏联动之外，钉住的标的可并排对比 ---- */
.lkb-floatLayer{position:fixed;inset:0;z-index:2147483600;pointer-events:none}
.lkb-floatWin{position:fixed;pointer-events:auto;width:min(420px,92vw);max-height:min(72vh,620px);display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-overlay,#fdfdfd);color:var(--dsw-alias-label-primary,#1c1e26);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:14px;box-shadow:0 20px 60px #00000040;animation:lkb-pop .14s ease-out}
.lkb-floatHead{flex:none;display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed);background:var(--dsw-alias-bg-base,#fff);cursor:grab;touch-action:none;user-select:none}
.lkb-floatHead:active{cursor:grabbing}
.lkb-floatTitle{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.lkb-floatHead .lkb_close{margin-left:auto;font-size:17px;padding:2px 6px}
/* 浮窗里的紧凑版：内容自身滚动，卡片内边距收窄（与右栏同一套内容组件） */
.lkb-floatWin .lkb-detail{overflow:hidden}
.lkb-floatWin .lkb_body,.lkb-floatWin .lkb-fundBody{padding:10px 12px;gap:10px}
.lkb-floatWin .lkb-hero{padding:10px 12px}
.lkb-floatWin .lkb-heroPrice{font-size:22px}
.lkb-floatWin .lkb-heroGrid{grid-template-columns:repeat(2,1fr)}
/* 右栏/浮窗共用的"钉住"按钮 */
.lkb-pinBtn{cursor:pointer;background:0 0;border:none;color:var(--dsw-alias-label-secondary,#8a8f9c);font-size:15px;line-height:1;padding:4px 7px;border-radius:6px}
.lkb-pinBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5);color:var(--dsw-alias-label-primary)}
.lkb-pinBtn[data-active="true"]{color:#3b5bdb;background:#3b5bdb14}
body[data-ds-dark-theme] .lkb-floatWin{background:#2c2c2e;border-color:#ffffff1f;box-shadow:0 20px 60px #000000cc}
body[data-ds-dark-theme] .lkb-floatHead{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-pinBtn[data-active="true"]{color:#a5b4fc;background:#6378dc38}
/* 侧栏面板行图标（sidebar.panellist 注册组件）：尺寸由宿主的 size 参数定（16/18）。 */
.lkb_panelIcon{display:inline-flex;align-items:center;justify-content:center;flex:none}
.lkb_panelIcon svg{width:100%;height:100%;display:block}
.lkb_head{background:var(--dsw-alias-bg-base,#fff);align-items:center;gap:12px;padding:12px 18px;display:flex;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed)}
.lkb_headTitle{margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px}
.lkb_headTitle .lkb-logo{font-size:18px;display:inline-flex;align-items:center}
.lkb_headTitle .lkb-logo svg{display:block;width:18px;height:18px}
.lkb_headRight{margin-left:auto;display:flex;align-items:center;gap:10px}
.lkb_mktStatus{font-size:11px;padding:3px 10px;border-radius:99px;background:var(--dsw-alias-bg-layer-1,#f2f3f5);color:var(--dsw-alias-label-secondary,#6b7280)}
.lkb_mktStatus[data-open="true"]{background:#ecfdf5;color:#0f7a50}
.lkb_mktStatus[data-open="false"]{background:#f2f3f5;color:#8a8f9c}
.lkb_close{cursor:pointer;background:0 0;border:none;color:var(--dsw-alias-label-secondary,#8a8f9c);font-size:20px;line-height:1;padding:4px 8px;border-radius:6px}
.lkb_close:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5);color:var(--dsw-alias-label-primary)}
.lkb_settingsBtn{cursor:pointer;background:0 0;border:none;color:var(--dsw-alias-label-secondary,#8a8f9c);font-size:15px;line-height:1;padding:5px 7px;border-radius:6px}
.lkb_settingsBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5);color:var(--dsw-alias-label-primary)}
/* ---- 标签栏：大盘 / 行情 / 自选 / 选股 / 快讯 ----------------------------------
 * 分段控件(segmented control)：灰底浅槽 + 选中项浮起的白药丸，和选股页的 .lkb-seg
 * 保持同一套语言。外层 .lkb_tabBar 负责留白与横向滚动(375px 窄屏放得下 5 个)。 */
.lkb_tabBar{display:flex;align-items:center;gap:10px;padding:10px 16px;background:var(--dsw-alias-bg-base,#fff);border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed);overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.lkb_tabBar::-webkit-scrollbar{display:none}
.lkb_tabTrack{display:inline-flex;align-items:center;gap:3px;flex:none;padding:3px;border-radius:13px;background:var(--dsw-alias-bg-layer-1,#f1f3f6);border:1px solid var(--dsw-alias-border-l1,#e6e8ee);box-shadow:inset 0 1px 2px #1018280a}
.lkb_tab{flex:none;height:32px;padding:0 13px;border:none;border-radius:10px;background:0 0;color:var(--dsw-alias-label-secondary,#7c8290);font-size:13px;font-weight:500;line-height:1;font-family:inherit;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;position:relative;transition:background .18s ease,color .18s ease,box-shadow .18s ease}
.lkb_tab:hover{background:#ffffffb3;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb_tab:active{background:#ffffff99}
.lkb_tab:focus-visible{outline:2px solid #4c6ef5;outline-offset:1px}
.lkb_tab[data-active="true"]{background:var(--dsw-alias-bg-base,#fff);color:#3b5bdb;font-weight:600;box-shadow:0 1px 2px #1018280f,0 2px 6px #3b5bdb26,0 0 0 1px #3b5bdb1f}
.lkb_tabIcon{flex:none;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;color:currentColor;opacity:.82;transition:opacity .18s ease,color .18s ease}
.lkb_tabIcon svg{display:block;width:15px;height:15px}
.lkb_tab:hover .lkb_tabIcon{opacity:1}
.lkb_tab[data-active="true"] .lkb_tabIcon{color:#4c6ef5;opacity:1}
.lkb_tabBadge{flex:none;font-size:10px;font-weight:700;line-height:1;padding:2px 5px;border-radius:99px;background:#e2e5ec;color:var(--dsw-alias-label-secondary,#6b7280);font-variant-numeric:tabular-nums;transition:background .18s ease,color .18s ease}
.lkb_tab[data-active="true"] .lkb_tabBadge{background:#4c6ef5;color:#fff;box-shadow:0 1px 3px #4c6ef580}
@media (prefers-reduced-motion:reduce){.lkb_tab,.lkb_tabBadge,.lkb_tabIcon{transition:none}}
.lkb_body{padding:14px 18px 10px;overflow-y:auto;overflow-x:hidden;background:var(--dsw-alias-bg-layer-1,#f7f8fa);flex:1;min-height:0;scrollbar-gutter:stable}
.lkb_tabPanelIn{animation:lkb-tabPanelIn .16s ease-out}
@keyframes lkb-tabPanelIn{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.lkb_tabPanelIn{animation:none}}
.lkb-stickyTop{position:sticky;top:-14px;z-index:8;background:var(--dsw-alias-bg-layer-1,#f7f8fa);margin:-14px -18px 10px;padding:10px 18px 6px;display:flex;flex-direction:column;gap:7px;box-shadow:0 10px 16px -14px #00000047;border-bottom:1px solid var(--dsw-alias-border-l1,#eceef1)}
.lkb-headRow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.lkb-pill{display:inline-flex;align-items:baseline;gap:5px;font-size:12px;padding:4px 11px;border-radius:99px;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);color:var(--dsw-alias-label-secondary,#8a8f9c);white-space:nowrap}
.lkb-pill b{font-weight:700;font-variant-numeric:tabular-nums}
.lkb-pill .lkb-up{color:#e03131}
.lkb-pill .lkb-down{color:#0f9d6e}
.lkb-banner{display:flex;align-items:center;gap:6px;font-size:12px;padding:7px 12px;border-radius:10px;background:linear-gradient(90deg,#eef2ff,#f8faff);border:1px solid #d6defa;color:#4353a3;font-weight:600}
.lkb-banner .lkb-code{font-weight:500}
body[data-ds-dark-theme] .lkb-banner{background:#6378dc26;border-color:#6378dc55;color:#a5b4fc}
.lkb_foot{background:var(--dsw-alias-bg-base,#fff);border-top:1px solid var(--dsw-alias-border-l1,#e8e9ed);padding:8px 18px;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px;display:flex;justify-content:space-between;gap:8px}
.lkb-page table{width:100%;border-collapse:collapse;font-size:12.5px;background:var(--dsw-alias-bg-base,#fff);border-radius:10px;overflow:hidden}
.lkb-page th{color:var(--dsw-alias-label-tertiary,#a2a7b3);text-align:right;font-weight:600;font-size:11px;letter-spacing:.05em;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed);white-space:nowrap;position:sticky;top:0;background:var(--dsw-alias-bg-base,#fff)}
.lkb-page th:first-child,.lkb-page td:first-child{text-align:left}
.lkb-page td{padding:8px 10px;text-align:right;border-bottom:1px solid var(--dsw-alias-border-l1,#f2f3f5);white-space:nowrap;font-variant-numeric:tabular-nums}
.lkb-page tbody tr{cursor:pointer;transition:background .12s,box-shadow .12s;animation:lkb-rowIn .22s ease-out backwards}
.lkb-page tbody tr:hover{background:#f8f9fd;box-shadow:inset 2px 0 0 #4c6ef5}
@keyframes lkb-rowIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.lkb-name{font-weight:600;color:var(--dsw-alias-label-primary)}
.lkb-code{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px;margin-left:6px}
.lkb-up{color:#e03131}
.lkb-down{color:#0f9d6e}
/* ---- 报价板单元格(行情页) ---- */
.lkb-pct{display:inline-block;min-width:56px;text-align:center;font-weight:600;font-size:12px;padding:2px 7px;border-radius:6px;font-variant-numeric:tabular-nums;letter-spacing:.01em}
.lkb-pct.lkb-up{background:#e0313112;color:#d92d20}
.lkb-pct.lkb-down{background:#0f9d6e12;color:#0b8059}
.lkb-chipLabel{flex:none;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);letter-spacing:.06em;font-weight:600;align-self:center;margin-right:3px}
body[data-ds-dark-theme] .lkb-pct.lkb-up{background:#e0313130;color:#ff8787}
body[data-ds-dark-theme] .lkb-pct.lkb-down{background:#0f9d6e30;color:#63e6be}
	/* ---- 大盘页市场情绪温度计(分段弧形仪表 + 无框数据行) ---- */
.lkb-thermo{display:flex;gap:4px;align-items:center;flex-wrap:wrap;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:12px 16px;margin-bottom:12px}
.lkb-gauge{flex:none;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:196px}
.lkb-gaugeScore{display:flex;align-items:baseline;gap:8px}
.lkb-gaugeVal{font-size:32px;font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:var(--lkb-tier-fg,#1c1e26)}
.lkb-gaugeTier{font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px;background:var(--lkb-tier-bg,#f1f3f5);color:var(--lkb-tier-fg,#495057);white-space:nowrap;cursor:default}
.lkb-thermoStats{flex:1;min-width:320px;display:flex;align-items:stretch;flex-wrap:wrap;row-gap:8px}
.lkb-tStat{flex:1;min-width:104px;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:6px 14px;border-left:1px solid var(--dsw-alias-border-l1,#eceef1)}
.lkb-tStat:first-child{border-left:0;padding-left:4px}
.lkb-tLabel{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);letter-spacing:.05em;white-space:nowrap}
.lkb-tValue{font-size:21px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary,#1c1e26);white-space:nowrap}
.lkb-tValue b{font-weight:700}
.lkb-tValue i{font-style:normal;font-weight:400;font-size:14px;color:var(--dsw-alias-label-tertiary,#c0c4cc);margin:0 3px}
.lkb-tBar{height:4px;border-radius:99px;background:#0f9d6e33;overflow:hidden;margin-top:1px}
.lkb-tBarUp{height:100%;border-radius:99px;background:#e03131;transition:width .6s ease}
body[data-ds-dark-theme] .lkb-thermo{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-tStat{border-color:#ffffff0f}
body[data-ds-dark-theme] .lkb-tBar{background:#0f9d6e45}
.lkb-star{cursor:pointer;background:0 0;border:none;font-size:14px;padding:2px 4px;opacity:.55}
.lkb-star:hover{opacity:1}
.lkb-star[data-on="true"]{opacity:1}
.lkb-searchWrap{position:relative;margin-bottom:12px}
.lkb-searchRow{display:flex;gap:8px;align-items:center;position:relative;z-index:31}
/* Opaque underlay: some DSH skins remap --dsw-alias-bg-base to a translucent
 * glass color (alpha can be 0), which would make the dropdown see-through.
 * Paint the alias over a solid base and flip the base in dark mode. */
.lkb-searchInput{background:linear-gradient(var(--dsw-alias-bg-base,#fff),var(--dsw-alias-bg-base,#fff)),#fff}
body[data-ds-dark-theme] .lkb-searchInput{background:linear-gradient(var(--dsw-alias-bg-base,#151517),var(--dsw-alias-bg-base,#151517)),#151517}
.lkb-input.lkb-searchInput{border-radius:10px;padding:8px 34px 8px 32px;font-size:13px}
.lkb-searchGlass{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:13px;pointer-events:none}
.lkb-searchClear{position:absolute;right:8px;top:50%;transform:translateY(-50%);cursor:pointer;background:var(--dsw-alias-bg-layer-1,#eef0f3);border:none;color:var(--dsw-alias-label-secondary,#8a8f9c);width:20px;height:20px;border-radius:50%;font-size:11px;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0}
.lkb-searchClear:hover{background:var(--dsw-alias-interactive-bg-hover,#e2e5ea);color:var(--dsw-alias-label-primary)}
.lkb-srCard{position:absolute;top:calc(100% + 4px);left:0;right:0;z-index:30;background:linear-gradient(var(--dsw-alias-bg-base,#fff),var(--dsw-alias-bg-base,#fff)),#fff;border:1px solid var(--dsw-alias-border-l1,#e5e7ec);border-radius:12px;box-shadow:0 14px 40px #00000026;overflow:hidden}
body[data-ds-dark-theme] .lkb-srCard{background:linear-gradient(var(--dsw-alias-bg-base,#151517),var(--dsw-alias-bg-base,#151517)),#151517}
/* In-panel confirm dialog (lkbConfirm) — modal mask + card */
.lkb_confirmMask{position:fixed;inset:0;z-index:2147483646;background:var(--dsw-alias-bg-mask-1,#0000003d);display:flex;align-items:center;justify-content:center}
.lkb_confirmBox{min-width:260px;max-width:340px;background:linear-gradient(var(--dsw-alias-bg-base,#fff),var(--dsw-alias-bg-base,#fff)),#fff;border:1px solid var(--dsw-alias-border-l1,#e5e7ec);border-radius:12px;box-shadow:0 18px 50px #00000040;padding:16px}
body[data-ds-dark-theme] .lkb_confirmBox{background:linear-gradient(var(--dsw-alias-bg-base,#151517),var(--dsw-alias-bg-base,#151517)),#151517}
.lkb_confirmText{font-size:13px;line-height:1.6;color:var(--dsw-alias-label-primary,#17264a);white-space:pre-wrap;word-break:break-all}
.lkb_confirmBtns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.lkb-srMeta{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l1,#eef0f3);font-size:11.5px;color:var(--dsw-alias-label-secondary,#8a8f9c)}
.lkb-srQuery{font-weight:600;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-srNote{display:inline-flex;align-items:center;gap:6px}
.lkb-srClear{cursor:pointer;background:0 0;border:1px solid var(--dsw-alias-border-l1,#e3e5e9);color:var(--dsw-alias-label-secondary,#8a8f9c);border-radius:99px;padding:1px 10px;font-size:11px}
.lkb-srClear:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-tertiary,#b7bcc7)}
.lkb-srList{max-height:min(430px,52vh);overflow:auto;padding:4px 6px 6px}
.lkb-srItem{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:9px;cursor:pointer}
.lkb-srItem:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5)}
.lkb-srItem + .lkb-srItem{margin-top:1px}
.lkb-srBadge{flex:none;width:40px;text-align:center;font-size:10px;font-weight:600;border-radius:6px;padding:2px 0;letter-spacing:.02em}
.lkb-srBadge.t-stock{background:#e8f6ee;color:#0f7a50}
.lkb-srBadge.t-etf{background:#eef2ff;color:#4353a3}
.lkb-srBadge.t-cb{background:#fff4e5;color:#b25e09}
.lkb-srBadge.t-lof{background:#f1f0fb;color:#6b5fa8}
body[data-ds-dark-theme] .lkb-srBadge.t-stock{background:#0f7a5030;color:#4ade80}
body[data-ds-dark-theme] .lkb-srBadge.t-etf{background:#4353a340;color:#a5b4fc}
body[data-ds-dark-theme] .lkb-srBadge.t-cb{background:#b25e0930;color:#fbbf24}
body[data-ds-dark-theme] .lkb-srBadge.t-lof{background:#6b5fa840;color:#c4b5fd}
.lkb-srId{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lkb-srQuote{flex:none;display:inline-flex;align-items:baseline;gap:7px;font-variant-numeric:tabular-nums;text-align:right}
.lkb-srPrice{font-weight:600;font-size:12.5px}
.lkb-srPct{font-size:11.5px;min-width:52px}
.lkb-srQuote:not(.lkb-up):not(.lkb-down) .lkb-srPrice,.lkb-srQuote:not(.lkb-up):not(.lkb-down) .lkb-srPct{color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-srStar{flex:none}
.lkb-srEmpty{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:12px;padding:18px 14px;text-align:center;line-height:1.6}
.lkb-srSkeletons{padding:6px}
.lkb-srSkeleton{height:30px;border-radius:8px;background:linear-gradient(90deg,var(--dsw-alias-bg-layer-1,#f1f2f4) 25%,var(--dsw-alias-interactive-bg-hover,#e9ebef) 45%,var(--dsw-alias-bg-layer-1,#f1f2f4) 65%);background-size:280% 100%;animation:lkb-shimmer 1.2s infinite linear;margin:4px 2px}
@keyframes lkb-shimmer{0%{background-position:120% 0}100%{background-position:-120% 0}}
.lkb-input{box-sizing:border-box;background:var(--dsw-alias-bg-base,#fff);width:100%;color:var(--dsw-alias-label-primary,#1c1e26);border:1px solid var(--dsw-alias-border-l1,#d7dae0);border-radius:8px;padding:7px 12px;font-size:13px;outline:none}
.lkb-input:focus{border-color:#4c6ef5;box-shadow:0 0 0 3px #4c6ef520}
.lkb-chip{cursor:pointer;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#dcdfe5);color:var(--dsw-alias-label-secondary,#5f6672);border-radius:99px;padding:3px 11px;font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums;transition:border-color .12s, background .12s, color .12s}
.lkb-chip:hover{border-color:#bac8ff;color:#364fc7}
.lkb-chip[data-active="true"]{background:#eef2ff;border-color:#91a4f5;color:#364fc7;font-weight:600}
.lkb-chipRow{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;align-items:center}
.lkb-empty{color:var(--dsw-alias-label-tertiary,#a2a7b3);text-align:center;padding:36px 0;font-size:13px}
.lkb-error{color:#d92d20;text-align:center;padding:16px;font-size:12.5px}
.lkb-status{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11.5px;padding:6px 2px;display:flex;gap:12px;align-items:center}
.lkb-btn{cursor:pointer;background:#111;color:#fff;border:1px solid transparent;border-radius:8px;padding:7px 16px;font-size:12.5px;white-space:nowrap}
.lkb-btn:hover{background:#2a2a2c}
.lkb-btnGhost{cursor:pointer;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1,#d7dae0);border-radius:8px;padding:7px 14px;font-size:12.5px;white-space:nowrap}
.lkb-btnGhost:hover{background:var(--dsw-alias-interactive-bg-hover,#f2f3f5)}
.lkb-btn:disabled,.lkb-btnGhost:disabled{opacity:.5;cursor:default}
.lkb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:10px}
.lkb-indexCard{position:relative;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:14px 16px;cursor:pointer;overflow:hidden;transition:border-color .15s, box-shadow .15s, transform .15s}
.lkb-indexCard::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:var(--lkb-dir,#ced4da)}
.lkb-indexCard:hover{border-color:#bac8ff;box-shadow:0 4px 18px #4c6ef517;transform:translateY(-1px)}
.lkb-indexCardSkel{cursor:default;min-height:118px;pointer-events:none;background:linear-gradient(90deg,var(--dsw-alias-bg-layer-1,#f1f2f4) 25%,var(--dsw-alias-interactive-bg-hover,#e9ebef) 45%,var(--dsw-alias-bg-layer-1,#f1f2f4) 65%);background-size:280% 100%;animation:lkb-shimmer 1.2s infinite linear;border-color:transparent}
.lkb-indexCardSkel::before{display:none}
.lkb-indexCardSkel:hover{border-color:transparent;box-shadow:none;transform:none}
.lkb-indexName{font-size:13px;font-weight:600;display:flex;justify-content:space-between;align-items:center}
.lkb-indexName .lkb-tag{font-size:10px;color:var(--dsw-alias-label-tertiary,#a2a7b3);background:var(--dsw-alias-bg-layer-1,#f2f3f5);padding:2px 8px;border-radius:99px;font-weight:400}
.lkb-indexValue{font-size:24px;font-weight:700;margin:6px 0 2px;font-variant-numeric:tabular-nums}
.lkb-indexChange{font-size:13px;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:6px}
.lkb-indexArrow{font-size:11px;font-weight:700}
.lkb-indexMeta{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px;margin-top:8px;display:flex;gap:10px}
.lkb-detailQuote{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:12px 14px;margin-bottom:12px}
.lkb-qItem .lkb-qLabel{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px;margin-bottom:2px}
.lkb-qItem .lkb-qValue{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
.lkb-chartBox{background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:12px 14px;margin-bottom:12px}
/* 周期行有 13 个档位，占宽不少；标题如果再带括号说明就会把按钮压到换行、
   甚至从词中间断开。现在标题只留短词，这里的换行/省略号/nowrap 是第二道保险。 */
.lkb-chartTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-secondary,#5f6672);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.lkb-chartTitle>span{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lkb-periodRow{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;flex:0 1 auto;min-width:0}
.lkb-period{font-size:11px;cursor:pointer;padding:2px 8px;border-radius:6px;color:var(--dsw-alias-label-secondary,#8a8f9c);background:0 0;border:1px solid transparent;white-space:nowrap}
.lkb-period[data-active="true"]{background:#eef2ff;color:#4353a3;font-weight:600}
.lkb-newsItem{background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:10px 14px;margin-bottom:8px}
.lkb-newsMeta{display:flex;gap:8px;align-items:center;margin-bottom:5px;font-size:11px;color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-newsTag{background:#eef2ff;color:#4353a3;border-radius:99px;padding:1px 8px;font-size:10px}
.lkb-newsText{font-size:12.8px;line-height:1.65;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-newsStocks{margin-top:7px;display:flex;gap:6px;flex-wrap:wrap}
/* 快讯关联股票标签：白底细边药丸，名称主文案 + 等宽代码 + 箭头，悬停转主色 */
.lkb-newsStock{display:inline-flex;align-items:center;gap:5px;cursor:pointer;font:inherit;font-size:11.5px;line-height:1;padding:4px 9px 4px 11px;color:var(--dsw-alias-label-primary,#1c1e26);background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#d5d9e0);border-radius:99px;transition:border-color .15s, background .15s, box-shadow .15s}
.lkb-newsStockName{font-weight:600;white-space:nowrap}
.lkb-newsStockCode{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-variant-numeric:tabular-nums;letter-spacing:.02em;background:var(--dsw-alias-bg-layer-1,#f2f3f5);border-radius:99px;padding:2px 6px}
.lkb-newsStockArrow{flex:none;width:11px;height:11px;margin-left:2px;color:var(--dsw-alias-label-tertiary,#b6bcc6);transition:transform .15s, color .15s}
.lkb-newsStock:hover{border-color:#91a4f5;box-shadow:0 1px 4px #4c6ef52e;color:#364fc7}
.lkb-newsStock:hover .lkb-newsStockCode{background:#eef2ff;color:#5c7cfa}
.lkb-newsStock:hover .lkb-newsStockArrow{color:#4c6ef5;transform:translate(1px,-1px)}
.lkb-newsStock:active{transform:translateY(1px)}
.lkb-newsStock:focus-visible{outline:2px solid #4c6ef5;outline-offset:1px}
.lkb-pager{display:flex;justify-content:center;gap:8px;padding:10px 0}
.lkb-secTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-secondary,#5f6672);margin-bottom:8px}
.lkb-progressWrap{margin-bottom:10px}
.lkb-progress{height:5px;background:var(--dsw-alias-bg-layer-1,#eef0f3);border-radius:99px;overflow:hidden;margin-top:6px}
.lkb-progressBar{height:100%;background:#4c6ef5;transition:width .3s}
.lkb-score{display:inline-block;min-width:36px;text-align:center;font-weight:700;font-size:13px;padding:2px 6px;border-radius:6px;background:#eef2ff;color:#4353a3;font-variant-numeric:tabular-nums}
body[data-ds-dark-theme] .lkb-page,body[data-ds-dark-theme] .lkb_head,body[data-ds-dark-theme] .lkb_tabBar,body[data-ds-dark-theme] .lkb_foot{background:#2c2c2e}
body[data-ds-dark-theme] .lkb_body{background:#1e1e1e}
body[data-ds-dark-theme] .lkb-page table{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-page th{background:#3a3a3c;border-color:#ffffff0f}
body[data-ds-dark-theme] .lkb-page td{border-color:#ffffff0d}
body[data-ds-dark-theme] .lkb-page tbody tr:hover,body[data-ds-dark-theme] .lkb_close:hover,body[data-ds-dark-theme] .lkb-btnGhost:hover{background:#ffffff12}
body[data-ds-dark-theme] .lkb-page tbody tr:hover{box-shadow:inset 2px 0 0 #6378dc}
body[data-ds-dark-theme] .lkb-chip{background:#2c2c2e;border-color:#ffffff14;color:#c0c4cc}
body[data-ds-dark-theme] .lkb-chip:hover{border-color:#6378dc66;color:#dbe4ff}
body[data-ds-dark-theme] .lkb_tabTrack{background:#1b1b1d;border-color:#ffffff14;box-shadow:inset 0 1px 2px #00000080}
body[data-ds-dark-theme] .lkb_tab{color:#9a9aa2}
body[data-ds-dark-theme] .lkb_tab:hover{background:#ffffff14;color:#f1f1f2}
body[data-ds-dark-theme] .lkb_tab:active{background:#ffffff0a}
body[data-ds-dark-theme] .lkb_tab[data-active="true"]{background:#48484c;color:#dbe4ff;box-shadow:0 1px 3px #00000059,0 0 0 1px #a5b4fc2e}
body[data-ds-dark-theme] .lkb_tab[data-active="true"] .lkb_tabIcon{color:#a5b4fc}
body[data-ds-dark-theme] .lkb_tabBadge{background:#ffffff1f;color:#c0c4cc}
body[data-ds-dark-theme] .lkb_tab[data-active="true"] .lkb_tabBadge{background:#5c7cfa;color:#fff;box-shadow:0 1px 3px #5c7cfa80}
body[data-ds-dark-theme] .lkb-btn{color:#111827;background:#e5e5ea}
body[data-ds-dark-theme] .lkb-btn:hover{background:#d1d5db}
body[data-ds-dark-theme] .lkb-chip[data-active="true"],body[data-ds-dark-theme] .lkb-period[data-active="true"]{background:#6378dc38;color:#a5b4fc;border-color:#6378dc66}
body[data-ds-dark-theme] .lkb-newsTag{color:#a5b4fc;background:#6378dc38}
body[data-ds-dark-theme] .lkb-newsStock{color:#e6e6ea;background:#3a3a3c;border-color:#ffffff1f}
body[data-ds-dark-theme] .lkb-newsStock:hover{border-color:#6378dc66;color:#dbe4ff}
body[data-ds-dark-theme] .lkb-newsStockCode{background:#2c2c2e;color:#9a9aa2}
body[data-ds-dark-theme] .lkb-newsStock:hover .lkb-newsStockCode{background:#6378dc38;color:#a5b4fc}
body[data-ds-dark-theme] .lkb-newsStock:hover .lkb-newsStockArrow{color:#a5b4fc}
body[data-ds-dark-theme] .lkb-score{background:#6378dc38;color:#a5b4fc;border-color:#6378dc66}
body[data-ds-dark-theme] .lkb-progressBar{background:#6378dc}
@keyframes lkb-pop{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
.lkb-mktTag{flex:none;font-size:10px;color:var(--dsw-alias-label-secondary,#8a8f9c);background:var(--dsw-alias-bg-layer-1,#f2f3f5);padding:2px 8px;border-radius:99px;font-weight:500}
.lkb-hero{display:flex;gap:18px;align-items:stretch;flex-wrap:wrap;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:12px 16px;margin-bottom:12px}
.lkb-heroMain{display:flex;flex-direction:column;justify-content:center;gap:2px;min-width:150px}
.lkb-heroPrice{font-size:32px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.lkb-heroSub{font-size:13.5px;font-weight:600;display:flex;gap:10px;font-variant-numeric:tabular-nums}
.lkb-heroMeta{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11px}
.lkb-heroGrid{flex:1;min-width:300px;display:grid;grid-template-columns:repeat(auto-fill,minmax(102px,1fr));gap:6px 16px;align-content:center}
.lkb-kTip{position:absolute;z-index:6;pointer-events:none;background:var(--dsw-alias-bg-overlay,#fdfdfd);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:7px 12px;box-shadow:0 8px 28px #00000033;display:grid;grid-template-columns:auto auto;gap:3px 12px;font-size:11.5px;line-height:1.25;color:var(--dsw-alias-label-secondary,#5f6672);font-variant-numeric:tabular-nums;white-space:nowrap}
.lkb-kTip .tipDate{grid-column:1/-1;font-weight:700;color:var(--dsw-alias-label-primary,#1c1e26);margin-bottom:2px}
.lkb-kTip b{font-weight:600;text-align:right;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-kTip b.lkb-up{color:#e03131}
.lkb-kTip b.lkb-down{color:#0f9d6e}
.lkb-kTip .srRes{color:#e03131;font-weight:600}
.lkb-kTip .srSup{color:#0f9d6e;font-weight:600}
.lkb-kTip .ma5{color:#e8590c}
.lkb-kTip .ma10{color:#4263eb}
.lkb-kTip .ma20{color:#9c36b5}
.lkb-kTip .ma30{color:#2f9e44}
.lkb-kTip .ma60{color:#0c8599}
body[data-ds-dark-theme] .lkb-kTip{background:#3a3a3c;border-color:#ffffff1f;box-shadow:0 8px 28px #00000066}
body[data-ds-dark-theme] .lkb-kTip b,body[data-ds-dark-theme] .lkb-kTip .tipDate{color:#f1f1f2}
/* 图面可以按住横拖平移，光标提示可抓取 */
.lkb-kwrap{position:relative;cursor:crosshair;touch-action:pan-y}
.lkb-kwrap:active{cursor:grabbing}
/* ---- K 线工具条：左侧均线图例，右侧缩放/平移/复位/空心切换 ----
   语言统一：图例是 .lkb-chip 同族的浅底药丸（色只落在名字上），工具条是
   .lkb_tabTrack 那套「一条浅底轨 + 无边框文字按钮 + 激活白底浮起」的分段控件。
   原来那排白底描边小方块像临时贴上去的，和页签/周期档完全不是一个体系。 */
.lkb-kbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px}
.lkb-klegend{display:flex;align-items:center;gap:5px;font-size:10.5px;font-variant-numeric:tabular-nums;min-width:0;overflow:hidden;white-space:nowrap}
.lkb-klegCap{flex:none;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);letter-spacing:.06em;font-weight:600;margin-right:2px}
/* 均线药丸既是读数也是开关：<button> 渲染，去掉默认边框与字体，默认全部选中。 */
.lkb-kleg{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:99px;background:#f2f3f5;border:none;font-family:inherit;font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary,#5f6672);cursor:pointer;transition:background .14s ease,opacity .14s ease}
.lkb-kleg:hover{background:#e8eaee}
.lkb-kleg:focus-visible{outline:2px solid #3b5bdb66;outline-offset:1px}
.lkb-kleg b{font-weight:600;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-klegName{font-weight:600}
.lkb-kleg.ma5 .lkb-klegName{color:#e8590c}
.lkb-kleg.ma10 .lkb-klegName{color:#4263eb}
.lkb-kleg.ma20 .lkb-klegName{color:#9c36b5}
.lkb-kleg.ma30 .lkb-klegName{color:#2f9e44}
.lkb-kleg.ma60 .lkb-klegName{color:#0c8599}
/* 取消选中的均线整颗转灰（名字与数值都不再占用颜色），一眼能看出哪条被关掉了。 */
.lkb-kleg[data-on="false"]{opacity:.55}
.lkb-kleg[data-on="false"] .lkb-klegName{color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-kleg[data-on="false"] b{color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-ktools{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;padding:3px;border-radius:13px;background:#f2f3f5;border:1px solid #0000000a}
.lkb-kseg{display:inline-flex;align-items:center;gap:2px}
.lkb-ksep{width:1px;height:14px;background:#0000001f;flex:none}
.lkb-kbtn{font-size:11px;line-height:1;font-family:inherit;cursor:pointer;padding:4px 8px;border-radius:9px;border:none;background:0 0;color:var(--dsw-alias-label-secondary,#7c8290);white-space:nowrap;transition:background .16s ease,color .16s ease,box-shadow .16s ease}
.lkb-kbtn:hover:not(:disabled){background:#ffffffb3;color:#3b5bdb}
.lkb-kbtn:disabled{opacity:.34;cursor:default}
.lkb-kbtn[data-active="true"]{background:#fff;color:#3b5bdb;font-weight:600;box-shadow:0 1px 2px #10182814,0 0 0 1px #3b5bdb1f}
/* 空心/实心改成一根 K 线小图标后，按钮要方一点、留白紧一点，图标才不飘 */
.lkb-kbtnIcon{display:inline-flex;align-items:center;justify-content:center;padding:4px 7px;line-height:0}
body[data-ds-dark-theme] .lkb-klegend .lkb-kleg{background:#ffffff12}
body[data-ds-dark-theme] .lkb-kleg b{color:#f1f1f2}
body[data-ds-dark-theme] .lkb-ktools{background:#1b1b1d;border-color:#ffffff14;box-shadow:inset 0 1px 2px #00000080}
body[data-ds-dark-theme] .lkb-ksep{background:#ffffff1f}
body[data-ds-dark-theme] .lkb-kbtn{color:#9a9aa2}
body[data-ds-dark-theme] .lkb-kbtn:hover:not(:disabled){background:#ffffff14;color:#dbe4ff}
body[data-ds-dark-theme] .lkb-kbtn[data-active="true"]{background:#48484c;color:#dbe4ff;box-shadow:0 1px 3px #00000059,0 0 0 1px #a5b4fc2e}
.lkb-kaxis{position:relative;height:16px;margin-top:3px;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-variant-numeric:tabular-nums}
.lkb-kaxis span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}
/* ---- 当日分时图(价格线+均价线+成交量,左右纵轴标签) ---- */
.lkb-maxis{position:absolute;inset:0;pointer-events:none;font-size:10px;line-height:1;font-variant-numeric:tabular-nums}
.lkb-maxL{position:absolute;left:2px;transform:translateY(-100%);color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-maxR{position:absolute;right:2px;transform:translateY(-100%);color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-maxR.lkb-up{color:#e03131}
.lkb-maxR.lkb-down{color:#0f9d6e}
/* ---- 资金流向柱状图 ---- */
.lkb-ffwrap{position:relative}
.lkb-ffaxis{position:relative;height:14px;margin-top:3px;font-size:10px;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-variant-numeric:tabular-nums}
.lkb-ffaxis span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}
.lkb-ffval{font-size:11.5px;color:var(--dsw-alias-label-secondary,#5f6672);font-variant-numeric:tabular-nums;min-height:16px;margin-top:2px}
.lkb-ffval b{font-weight:700}
/* ---- 自选股持仓单元格与汇总 ---- */
.lkb-posCell{cursor:pointer;border-bottom:1px dashed var(--dsw-alias-border-l1,#c9cdd4);padding:1px 2px}
.lkb-posCell:hover{color:var(--dsw-alias-label-primary);border-bottom-color:#4c6ef5}
.lkb-posEmpty{color:var(--dsw-alias-label-tertiary,#b7bcc7);font-size:11px}
.lkb-posSummary{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--dsw-alias-label-secondary,#5f6672);background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:8px 12px;margin-bottom:10px;font-variant-numeric:tabular-nums}
.lkb-posSummary b{font-weight:700;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-posSummary b.lkb-up{color:#e03131}
.lkb-posSummary b.lkb-down{color:#0f9d6e}
.lkb-posTag{font-weight:700;font-size:11px;padding:2px 9px;border-radius:99px;background:#eef2ff;color:#4353a3;white-space:nowrap}
body[data-ds-dark-theme] .lkb-posTag{background:#4353a340;color:#a5b4fc}
/* ---- 价格预警卡片与表单 ---- */
.lkb-alertCard{background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:8px 12px;margin-bottom:10px}
.lkb-alertHead{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}
.lkb-alertTitle{font-size:12.5px;font-weight:700;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-alertForm{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--dsw-alias-border-l1,#f2f3f5)}
.lkb-alertList{display:flex;flex-direction:column}
.lkb-alertItem{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--dsw-alias-border-l1,#f2f3f5);font-size:12px}
.lkb-alertItem:last-child{border-bottom:none}
.lkb-alertCond{color:#4353a3;font-weight:600;font-variant-numeric:tabular-nums;margin-left:auto}
body[data-ds-dark-theme] .lkb-alertCond{color:#a5b4fc}
.lkb-alertEmpty{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11.5px;padding:2px 0}
/* ---- 预警 toast(右下角,可叠 4 条) ---- */
.lkb-toasts{position:fixed;right:16px;bottom:16px;z-index:2147483647;display:flex;flex-direction:column;gap:8px;max-width:min(420px,86vw)}
.lkb-toast{cursor:pointer;background:linear-gradient(var(--dsw-alias-bg-base,#fff),var(--dsw-alias-bg-base,#fff)),#fff;border:1px solid #f0b37e;border-left:4px solid #f08c00;border-radius:10px;box-shadow:0 12px 40px #00000040;padding:10px 14px;font-size:12.5px;line-height:1.5;color:var(--dsw-alias-label-primary,#1c1e26);font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums;animation:lkb-rowIn .18s ease-out}
body[data-ds-dark-theme] .lkb-toast{background:linear-gradient(#3a3a3c,#3a3a3c),#3a3a3c;border-color:#f08c0066}
body[data-ds-dark-theme] .lkb-crumb{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-posCard{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-hero{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-mktTag{background:#3a3a3c;color:#a2a7b3}
.lkb-srcBadge{flex:none;font-size:10px;padding:1px 8px;border-radius:99px;background:#eef2ff;color:#4353a3}
.lkb-newsFlag{flex:none;background:#e03131;color:#fff;border-radius:99px;padding:1px 8px;font-size:10px;font-weight:700}
.lkb-newsItem.lkb-newsImportant{border-color:#f3b0b0;background:#fff6f6;box-shadow:inset 3px 0 0 #e03131}
.lkb-newsImportant .lkb-newsText{font-weight:600}
body[data-ds-dark-theme] .lkb-newsImportant{background:#3a2626;border-color:#e0313166}
body[data-ds-dark-theme] .lkb-srcBadge{background:#6378dc38;color:#a5b4fc}
/* ---- screener ---- */
.lkb-sc{display:flex;flex-direction:column;gap:12px}
.lkb-scHead{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:2px 2px 0}
.lkb-scTitle{font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px}
.lkb-scSub{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11.5px;margin-top:3px;font-weight:400}
.lkb-scCard{background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:13px}
.lkb-scDivider{height:1px;background:var(--dsw-alias-border-l1,#eceef1)}
.lkb-scRow{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}
.lkb-condBlock{display:flex;flex-direction:column;gap:7px}
.lkb-scFieldLabel{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);letter-spacing:.05em;font-weight:600}
.lkb-seg{display:inline-flex;background:var(--dsw-alias-bg-layer-1,#f2f3f5);border-radius:9px;padding:3px;gap:2px;width:max-content}
.lkb-segBtn{border:none;background:transparent;color:var(--dsw-alias-label-secondary,#6b7280);font-size:12px;padding:5px 12px;border-radius:7px;cursor:pointer;white-space:nowrap;transition:color .12s, background .12s}
.lkb-segBtn:hover{color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-segBtn[data-active="true"]{background:var(--dsw-alias-bg-base,#fff);color:#364fc7;font-weight:600;box-shadow:0 1px 3px #0000001f}
.lkb-scSelect{width:auto !important;min-width:132px;padding:6px 10px;font-size:12.5px}
.lkb-rangeGroup{display:flex;align-items:center;gap:6px}
.lkb-rangeGroup .lkb-input{width:78px;padding:6px 8px;font-size:12.5px;text-align:center}
.lkb-rangeTilde{color:#adb5bd;font-size:12px}
.lkb-unit{font-size:11.5px;color:var(--dsw-alias-label-secondary,#5f6672);white-space:nowrap}
.lkb-switch{cursor:pointer;display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dsw-alias-label-secondary,#495057);user-select:none;height:26px}
.lkb-switchTrack{flex:none;width:32px;height:18px;border-radius:99px;background:#ced4da;position:relative;transition:background .18s}
.lkb-switchTrack::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .18s;box-shadow:0 1px 2px #00000040}
.lkb-switch[data-on="true"] .lkb-switchTrack{background:#4c6ef5}
.lkb-switch[data-on="true"] .lkb-switchTrack::after{left:16px}
.lkb-sigGroups{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px}
/* ---- 事件驱动（时事热点）模式 ---- */
.lkb-eventBar{display:flex;align-items:center;gap:10px}
.lkb-eventBar .lkb-btnGhost{margin-left:auto}
.lkb-eventList{display:flex;flex-direction:column;gap:8px}
.lkb-eventItem{border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:11px;background:var(--dsw-alias-bg-base,#fff);overflow:hidden;transition:border-color .15s}
.lkb-eventItem:hover{border-color:#c7d2fe}
.lkb-eventHead{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:pointer;user-select:none}
.lkb-eventDot{flex:none;width:7px;height:7px;border-radius:50%;background:#cbd5e1}
.lkb-eventDot[data-hot="true"]{background:#e03131;box-shadow:0 0 0 3px #e0313122}
.lkb-eventText{flex:1;font-size:12.8px;line-height:1.55;color:var(--dsw-alias-label-primary,#1c1e26);min-width:0;overflow-wrap:break-word}
.lkb-eventMeta{flex:none;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);white-space:nowrap}
.lkb-eventBoard{flex:none;font-size:10px;color:#4353a3;background:#eef2ff;border-radius:99px;padding:1px 8px;white-space:nowrap}
body[data-ds-dark-theme] .lkb-eventBoard{color:#a5b4fc;background:#6378dc38}
.lkb-eventArrow{flex:none;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:12px;transition:transform .15s}
.lkb-eventArrow[data-open="true"]{transform:rotate(180deg)}
.lkb-eventStocks{display:flex;flex-direction:column;gap:0;border-top:1px solid var(--dsw-alias-border-l1,#f0f1f4);padding:4px 0;animation:lkb-tabPanelIn .15s ease-out}
.lkb-eventStock{display:flex;align-items:center;gap:12px;padding:7px 14px;cursor:pointer;transition:background .12s}
.lkb-eventStock:hover{background:var(--dsw-alias-interactive-bg-hover,#f7f8fa)}
.lkb-eventStock .lkb-name{font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary,#1c1e26);min-width:74px}
.lkb-eventStock .lkb-code{font-size:11px;color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-eventPrice{min-width:64px;text-align:right;font-size:12.5px;font-variant-numeric:tabular-nums;margin-left:auto}
.lkb-eventPct{min-width:60px;text-align:right;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums}
body[data-ds-dark-theme] .lkb-eventItem{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-eventStock:hover{background:#ffffff0f}
body[data-ds-dark-theme] .lkb-eventStocks{border-top-color:#ffffff14}
.lkb-sigGroup{border:1px solid var(--dsw-alias-border-l1,#eceef1);border-radius:11px;padding:10px 12px;background:var(--dsw-alias-bg-layer-1,#fafbfc)}
.lkb-sigGroupTitle{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:700;color:var(--dsw-alias-label-secondary,#5f6672);margin-bottom:8px}
.lkb-sigCount{font-size:10px;border-radius:99px;padding:1px 7px;background:var(--dsw-alias-bg-layer-1,#f1f3f5);color:var(--dsw-alias-label-tertiary,#868e96);font-variant-numeric:tabular-nums;font-weight:600}
.lkb-sigCount[data-n="true"]{background:#eef2ff;color:#4353a3}
.lkb-chip2{cursor:pointer;border:1px solid var(--dsw-alias-border-l1,#e3e5e9);background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-secondary,#495057);border-radius:8px;padding:5px 10px;font-size:12px;transition:border-color .12s, background .12s, color .12s;display:inline-flex;align-items:center;gap:6px}
.lkb-chip2:hover{border-color:#bac8ff;color:#364fc7}
.lkb-chip2[data-on="true"]{background:#eef2ff;border-color:#91a4f5;color:#364fc7;font-weight:600}
.lkb-chip2Dot{width:5px;height:5px;border-radius:50%;background:#ced4da;flex:none;transition:background .12s}
.lkb-chip2[data-on="true"] .lkb-chip2Dot{background:#4c6ef5}
.lkb-scActions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.lkb-scoreInput{width:56px !important;text-align:center;padding:6px 8px !important}
.lkb-runBtn{cursor:pointer;border:none;border-radius:9px;padding:9px 24px;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(135deg,#4c6ef5,#6741d9);box-shadow:0 2px 10px #4c6ef55c;transition:transform .1s, box-shadow .15s, filter .15s;letter-spacing:.02em}
.lkb-runBtn:hover{box-shadow:0 4px 16px #4c6ef573;filter:brightness(1.06)}
.lkb-runBtn:active{transform:translateY(1px)}
.lkb-runBtn:disabled{opacity:.55;cursor:default;transform:none}
.lkb-resCard{animation:lkb-pop .18s ease-out}
.lkb-resSummary{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary,#343a40);padding:2px 2px 8px}
.lkb-rankNum{display:inline-block;width:22px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-tertiary,#adb5bd)}
.lkb-rankNum[data-medal="1"]{color:#f08c00}
.lkb-rankNum[data-medal="2"]{color:#74a3d3}
.lkb-rankNum[data-medal="3"]{color:#c98a4b}
.lkb-scorePill{display:inline-block;min-width:36px;text-align:center;font-weight:700;font-size:12.5px;padding:3px 9px;border-radius:8px;font-variant-numeric:tabular-nums}
.lkb-scorePill[data-tier="0"]{background:#f1f3f5;color:#868e96}
.lkb-scorePill[data-tier="1"]{background:#edf2ff;color:#4263eb}
.lkb-scorePill[data-tier="2"]{background:#dbe4ff;color:#3b5bdb}
.lkb-scorePill[data-tier="3"]{background:#4c6ef5;color:#fff}
.lkb-signalTags{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:300px;margin-left:auto}
.lkb-signalTag{font-size:10.5px;color:#4353a3;background:#eef2ff;border-radius:6px;padding:2px 7px;white-space:nowrap}
.lkb-signalMore{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#868e96);align-self:center}
.lkb-emptyState{text-align:center;padding:44px 0;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:13px}
.lkb-emptyIcon{font-size:30px;margin-bottom:8px;opacity:.7}
body[data-ds-dark-theme] .lkb-scCard,body[data-ds-dark-theme] .lkb-sigGroup{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-seg{background:#242426}
body[data-ds-dark-theme] .lkb-segBtn[data-active="true"]{background:#ffffff1f;color:#dbe4ff;box-shadow:none}
body[data-ds-dark-theme] .lkb-chip2,body[data-ds-dark-theme] .lkb-switchTrack{background:#2c2c2e}
body[data-ds-dark-theme] .lkb-chip2{border-color:#ffffff14;color:#c0c4cc}
body[data-ds-dark-theme] .lkb-chip2:hover{border-color:#6378dc66;color:#dbe4ff}
body[data-ds-dark-theme] .lkb-chip2[data-on="true"]{background:#6378dc38;border-color:#6378dc66;color:#dbe4ff}
body[data-ds-dark-theme] .lkb-runBtn{background:linear-gradient(135deg,#5c7cfa,#7950f2)}
body[data-ds-dark-theme] .lkb-scorePill[data-tier="1"]{background:#6378dc38;color:#bac8ff}
body[data-ds-dark-theme] .lkb-scorePill[data-tier="2"]{background:#6378dc52;color:#dbe4ff}
body[data-ds-dark-theme] .lkb-scorePill[data-tier="3"]{background:#4c6ef5;color:#fff}
body[data-ds-dark-theme] .lkb-signalTag{background:#6378dc38;color:#dbe4ff}
/* ---- loading affordance ---- */
.lkb-spinner{flex:none;width:12px;height:12px;border:2px solid #dbe4ff;border-top-color:#4c6ef5;border-radius:50%;display:inline-block;animation:lkb-spin .7s linear infinite}
@keyframes lkb-spin{to{transform:rotate(360deg)}}
.lkb-loadbar{height:3px;border-radius:99px;background:#eef0f3;overflow:hidden;margin:6px 0 10px}
.lkb-loadbar::after{content:"";display:block;height:100%;width:38%;background:linear-gradient(90deg,#4c6ef5,#91a7ff);border-radius:99px;animation:lkb-slide 1.1s ease-in-out infinite}
@keyframes lkb-slide{0%{transform:translateX(-110%)}100%{transform:translateX(280%)}}
body[data-ds-dark-theme] .lkb-loadbar{background:#3a3a3c}
/* ---- AI 分析页 ---- */
.lkb-anCard{background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:12px;padding:14px 16px;margin-bottom:10px}
.lkb-anTitle{font-size:13px;font-weight:600;margin-bottom:10px}
.lkb-anField{display:flex;flex-direction:column;gap:5px;min-width:0}
.lkb-anModelRow{display:flex;gap:8px;align-items:center}
.lkb-anModelRow .lkb-input{flex:1}
.lkb-anLabel{font-size:11.5px;color:var(--dsw-alias-label-secondary,#5f6672)}
.lkb-anResults{display:flex;flex-direction:column;gap:4px;margin-top:8px;max-height:230px;overflow:auto}
.lkb-anHit{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:8px;cursor:pointer;font-size:12.5px}
.lkb-anHit:hover{border-color:#bac8ff}
.lkb-anPicked{display:flex;align-items:center;gap:10px;font-size:12.5px}
.lkb-anResultBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lkb-anPct{font-variant-numeric:tabular-nums;min-width:52px;text-align:right}
.lkb-anResult{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.75;color:var(--dsw-alias-label-primary,#1c1e26);background:var(--dsw-alias-bg-layer-1,#f6f7f9);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:12px 14px;margin-top:6px}
.lkb-anAgo{flex:none;font-size:11px;color:var(--dsw-alias-label-tertiary,#a2a7b3);white-space:nowrap;font-variant-numeric:tabular-nums}
.lkb-anStage{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary,#5f6672);background:var(--dsw-alias-bg-layer-1,#f6f7f9);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:10px 14px;margin-top:10px}
.lkb-anData{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:7px}
.lkb-anDataItem{font-size:10.5px;padding:2px 8px;border-radius:99px;background:#e8f6ee;color:#0f7a50;white-space:nowrap;cursor:default}
.lkb-anDataItem[data-on="false"]{background:var(--dsw-alias-bg-layer-1,#f1f3f5);color:var(--dsw-alias-label-tertiary,#a2a7b3)}
.lkb-anDataNote{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);margin-left:2px}
body[data-ds-dark-theme] .lkb-anStage{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-anDataItem{background:#0f7a5033;color:#4ade80}
body[data-ds-dark-theme] .lkb-anDataItem[data-on="false"]{background:#ffffff12;color:#8a8f9c}
/* ---- AI 分析：多轮对话（首轮分析 + 追问）---- */
.lkb-anThread{display:flex;flex-direction:column;gap:10px;margin-top:10px}
.lkb-anReply{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.75;color:var(--dsw-alias-label-primary,#1c1e26);background:var(--dsw-alias-bg-layer-1,#f6f7f9);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:10px;padding:12px 14px}
.lkb-anReply:empty{display:none}
.lkb-anAsk{align-self:flex-end;max-width:82%;white-space:pre-wrap;word-break:break-word;font-size:12.5px;line-height:1.6;color:#fff;background:#4c6ef5;border-radius:12px 12px 3px 12px;padding:8px 13px}
.lkb-anAskRow{display:flex;gap:8px;align-items:center;margin-top:12px}
.lkb-anAskRow .lkb-input{flex:1}
.lkb-anWindowRow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px}
.lkb-anWindowHint{font-size:11px;color:#b25e09}
body[data-ds-dark-theme] .lkb-anReply{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-anAsk{background:#5c7cfa;color:#fff}
body[data-ds-dark-theme] .lkb-anWindowHint{color:#fbbf24}
body[data-ds-dark-theme] .lkb-anCard{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-anResult{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-anHit{background:#2c2c2e;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb-anHit:hover{border-color:#6378dc66}
/* ---- 全局设置弹窗 ---- */
.lkb_settingsMask{position:fixed;inset:0;z-index:30000000;background:rgba(15,17,21,.35);display:flex;align-items:center;justify-content:center;padding:16px}
.lkb_settingsBox{width:440px;max-width:100%;max-height:90vh;overflow:auto;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l1,#e8e9ed);border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.25)}
.lkb-settingsHead{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1,#e8e9ed)}
.lkb-settingsTitle{font-size:14px;font-weight:600}
.lkb-settingsBody{padding:16px}
.lkb-settingsSection{margin-bottom:12px}
.lkb-settingsSectionTitle{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary,#1c1e26);margin-bottom:8px}
.lkb-settingsDivider{height:1px;background:var(--dsw-alias-border-l1,#e8e9ed);margin:4px 0 12px}
.lkb-settingsActions{display:flex;align-items:center;gap:10px;margin-top:4px}
body[data-ds-dark-theme] .lkb_settingsMask{background:rgba(0,0,0,.5)}
body[data-ds-dark-theme] .lkb_settingsBox{background:#3a3a3c;border-color:#ffffff14}
/* ---- 场外基金页（盈亏百分比 / 浮盈 / 净值曲线） ----------------------------
 * 列表直接用 <table>，表格骨架复用 .lkb-page table/th/td；这里只写基金特有的徽标、净值字号、
 * 编辑区与净值曲线。盈亏颜色统一走 .lkb-up(红) / .lkb-down(绿)，即 A 股口径"涨红跌绿"。 */
/* 基金页的基准字号。这一页是列表页，字号必须和自选页的表格对齐
   （.lkb-page table 是 12.5px）。此前这里不给基准，未显式设字号的文字
   （基金名等）就继承到浏览器默认 16px，整页看着比别的页大一圈。 */
.lkb_fundPage{font-size:12.5px}
.lkb_fundDim{color:var(--dsw-alias-label-tertiary,#a2a7b3);font-size:11.5px;font-variant-numeric:tabular-nums}
/* ---- 基金详情内容（右栏紧凑版 / 钻取子页完整版，与股票详情同一套骨架） ---- */
/* 显式给白色底：页面底是 --dsw-alias-bg-overlay（当前主题下是浅灰），
   卡片之间有缝隙会露灰底，看着和股票详情不一致。这里按股票那一侧统一成 bg-base 白。 */
.lkb-fundBody{padding:14px 16px;display:flex;flex-direction:column;gap:14px;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;background:var(--dsw-alias-bg-base,#fff)}
/* 区间切换 chips：挂在 .lkb-chartTitle 的右侧（与股票详情 K 线标题右侧的周期按钮同位） */
.lkb-fundRanges{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.lkb-fundChartWrap{position:relative}
.lkb-fundDetailChart{display:block;width:100%;border-radius:10px;background:var(--dsw-alias-bg-layer-1,#f7f8fa)}
.lkb-fundTick{position:absolute;right:6px;font-size:10px;line-height:1;color:var(--dsw-alias-label-tertiary,#a2a7b3);transform:translateY(-50%);pointer-events:none;font-variant-numeric:tabular-nums}
/* 基金持仓（前十大重仓股）：名称 / 代码 / 占比条 / 占净值% / 实时涨跌 / 较上期 */
.lkb-fundPos{display:flex;flex-direction:column}
.lkb-fundPosRow{display:flex;align-items:center;gap:10px;padding:5px 2px;border-bottom:1px solid var(--dsw-alias-border-l1,#f2f3f5)}
.lkb-fundPosRow:last-child{border-bottom:0}
.lkb-fundPosName{max-width:132px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb-fundPosBar{flex:1;min-width:36px;height:5px;border-radius:99px;background:var(--dsw-alias-bg-layer-1,#eceef1);overflow:hidden}
.lkb-fundPosFill{height:100%;border-radius:99px;background:#4c6ef5}
.lkb-fundPosWeight{min-width:56px;text-align:right;font-size:11.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary,#5f6672)}
.lkb-fundPosChange{min-width:58px;text-align:right;font-size:11.5px;font-variant-numeric:tabular-nums}
body[data-ds-dark-theme] .lkb-fundPosFill{background:#6378dc}
.lkb_fundFlag{font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;background:#fff6f6;color:#d92d20;border:1px solid #f3b0b0;white-space:nowrap}
.lkb_fundNavVal{font-size:13px;font-weight:700;color:var(--dsw-alias-label-primary,#1c1e26)}
.lkb_fundBadge{font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;white-space:nowrap;background:var(--dsw-alias-bg-layer-1,#f2f3f5);color:var(--dsw-alias-label-secondary,#6b7280)}
.lkb_fundBadge[data-est="true"]{background:#fff4e6;color:#b25e09}
.lkb_fundChart{display:flex;flex-direction:column;gap:2px}
.lkb_fundChartAxis{display:flex;gap:12px;flex-wrap:wrap;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a2a7b3);font-variant-numeric:tabular-nums}
.lkb_fundCostTag{color:#4263eb;font-weight:600}
.lkb_fundChartEmpty{height:120px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--dsw-alias-label-tertiary,#a2a7b3);background:var(--dsw-alias-bg-layer-1,#f7f8fa);border-radius:8px}
body[data-ds-dark-theme] .lkb-fundDetailChart,body[data-ds-dark-theme] .lkb_fundChartEmpty{background:#3a3a3c;border-color:#ffffff14}
body[data-ds-dark-theme] .lkb_fundBadge{background:#ffffff1f;color:#c0c4cc}
body[data-ds-dark-theme] .lkb_fundBadge[data-est="true"]{background:#b25e0930;color:#fbbf24}
body[data-ds-dark-theme] .lkb_fundFlag{background:#3a2626;color:#ff8787;border-color:#e0313166}
body[data-ds-dark-theme] .lkb_fundCostTag{color:#a5b4fc}
`;
(function injectStyle() {
  if (typeof document === "undefined") return;
  const existing = document.getElementById("dsh-leekbox-style");
  if (existing !== null) {
    existing.textContent = CSS;
    return;
  }
  const style = document.createElement("style");
  style.id = "dsh-leekbox-style";
  style.textContent = CSS;
  document.head.appendChild(style);
})();

// src/client/react.js
var React = __toESM(require("react"), 1);
var import_client = require("react-dom/client");
var h = React.createElement;
var useState2 = React.useState;
var useEffect2 = React.useEffect;
var useRef2 = React.useRef;
var useCallback2 = React.useCallback;

// src/client/core.js
var API = {
  indices: "/api/leekbox/indices",
  quote: "/api/leekbox/quote",
  kline: "/api/leekbox/kline",
  search: "/api/leekbox/search",
  calendar: "/api/leekbox/calendar",
  rank: "/api/leekbox/rank",
  sector: "/api/leekbox/sector",
  sentiment: "/api/leekbox/sentiment",
  fflow: "/api/leekbox/fflow",
  f10: "/api/leekbox/f10",
  longhu: "/api/leekbox/longhu",
  news: "/api/leekbox/news",
  watchlist: "/api/leekbox/watchlist",
  watchlistReorder: "/api/leekbox/watchlist/reorder",
  minute: "/api/leekbox/minute",
  fiveDay: "/api/leekbox/fiveday",
  alerts: "/api/leekbox/alerts",
  screener: "/api/leekbox/screener",
  screenerMeta: "/api/leekbox/screener/meta",
  screenerEvents: "/api/leekbox/screener/events",
  analysisConfig: "/api/leekbox/analysis/config",
  analysis: "/api/leekbox/analysis/analyze",
  analysisStream: "/api/leekbox/analysis/analyze/stream",
  analysisModels: "/api/leekbox/analysis/models",
  otcFundSnapshot: "/api/leekbox/otc-fund/snapshot",
  otcFundHistory: "/api/leekbox/otc-fund/history",
  otcFundSearch: "/api/leekbox/otc-fund/search",
  otcFundPositions: "/api/leekbox/otc-fund/positions",
  otcFundMutate: "/api/leekbox/otc-fund/mutate"
};
var ERR_FALLBACK = "数据获取失败，请稍后重试";
function describeError(e, fallback = ERR_FALLBACK) {
  const raw = e instanceof Error ? e.message : typeof e === "string" ? e : "";
  if (raw === "") return fallback;
  if (/[\u4e00-\u9fa5]/.test(raw)) return raw;
  if (/failed to fetch|networkerror|load failed|network request failed|fetch failed|err_/i.test(raw)) {
    return "网络连接失败，请检查网络后重试";
  }
  if (/abort|timeout|timed out/i.test(raw)) return "请求超时，请稍后重试";
  const http = /^HTTP (\d{3})$/.exec(raw);
  if (http !== null) return `服务返回异常（HTTP ${http[1]}）`;
  console.warn("[portfolio] 未翻译的错误文案:", raw);
  return fallback;
}
async function api(path, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 12e4;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(path, {
      method: opts.method ?? "GET",
      headers: opts.body === void 0 ? void 0 : { "content-type": "application/json" },
      body: opts.body === void 0 ? void 0 : JSON.stringify(opts.body),
      signal: controller.signal
    });
  } catch (e) {
    if (e?.name === "AbortError") throw new Error("请求超时，请稍后重试");
    throw new Error(describeError(e, "网络连接失败，请检查网络后重试"));
  } finally {
    clearTimeout(timer);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    data = void 0;
  }
  if (!response.ok) {
    const fromServer = typeof data === "object" && data !== null && typeof data.error === "string" ? data.error : "";
    const fallback = `服务返回异常（HTTP ${response.status}）`;
    throw new Error(fromServer === "" ? fallback : describeError(fromServer, fallback));
  }
  return data;
}
function fmt(n, digits = 2) {
  return n === null || n === void 0 || !Number.isFinite(n) ? "—" : Number(n).toFixed(digits);
}
function priceDigits(code) {
  const c = normCode(code);
  const d = c.replace(/\D/g, "");
  if (!/^\d{6}$/.test(d)) return 2;
  if (c.startsWith("bj")) return 2;
  if (/^01\d{4}$/.test(d)) return 3;
  if (d.startsWith("5")) return 3;
  if (d.startsWith("9")) return 3;
  if (d.startsWith("1")) return 3;
  if (/^204\d{3}$/.test(d)) return 3;
  return 2;
}
function fmtPrice(n, code) {
  return fmt(n, priceDigits(code));
}
function fmtPriceSign(n, code) {
  return fmtSign(n, priceDigits(code));
}
function fmtPct(n) {
  if (n === null || n === void 0 || !Number.isFinite(n)) return "—";
  return (n > 0 ? "+" : "") + Number(n).toFixed(2) + "%";
}
function fmtSign(n, digits = 2) {
  if (n === null || n === void 0 || !Number.isFinite(n)) return "—";
  return (n > 0 ? "+" : "") + Number(n).toFixed(digits);
}
function fmtAmount(n) {
  if (n === null || n === void 0 || !Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e8) return (n / 1e8).toFixed(2) + "亿";
  if (abs >= 1e4) return (n / 1e4).toFixed(2) + "万";
  return String(Math.round(n));
}
var fmtYi = (v) => {
  if (v === null || v === void 0 || !Number.isFinite(v)) return "—";
  const yi = v / 1e8;
  const sign = yi > 0 ? "+" : "";
  return sign + yi.toFixed(yi >= 100 ? 0 : yi >= 10 ? 1 : 2) + "亿";
};
function trend(n) {
  return n > 0 ? "lkb-up" : n < 0 ? "lkb-down" : "";
}
function cnMarket(market) {
  if (market === "SH") return "沪";
  if (market === "SZ") return "深";
  if (market === "BJ") return "北";
  return market ?? "";
}
function normCode(raw) {
  let c = String(raw ?? "").trim().toLowerCase();
  if (/^(sh|sz|bj)\d{5,6}$/.test(c)) return c;
  const d = c.replace(/\D/g, "");
  if (!/^\d{5,6}$/.test(d)) return c;
  if (d.startsWith("11")) return "sh" + d;
  if (/^92/.test(d)) return "bj" + d;
  if (/^[569]/.test(d)) return "sh" + d;
  if (/^[48]/.test(d)) return "bj" + d;
  return "sz" + d;
}
function isWatched(watchSet, code) {
  return watchSet.has(normCode(code));
}
var confirmState = null;
var confirmListeners = /* @__PURE__ */ new Set();
function lkbConfirm(text) {
  if (confirmState !== null) return Promise.resolve(false);
  return new Promise((resolve) => {
    confirmState = { text, resolve };
    confirmListeners.forEach((fn) => fn(confirmState));
  });
}
function closeConfirm(ok) {
  if (confirmState === null) return;
  const current = confirmState;
  confirmState = null;
  confirmListeners.forEach((fn) => fn(null));
  current.resolve(ok);
}
function ConfirmDialog({ text }) {
  useEffect2(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        closeConfirm(false);
      } else if (e.key === "Enter") {
        e.stopPropagation();
        e.preventDefault();
        closeConfirm(true);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  return h(
    "div",
    {
      className: "lkb_confirmMask",
      onMouseDown: (e) => e.stopPropagation(),
      onClick: (e) => {
        if (e.target !== e.currentTarget) return;
        closeConfirm(false);
      }
    },
    h(
      "div",
      { className: "lkb_confirmBox" },
      h("div", { className: "lkb_confirmText" }, text),
      h(
        "div",
        { className: "lkb_confirmBtns" },
        h("button", { className: "lkb-btnGhost", onClick: () => closeConfirm(false) }, "取消"),
        h("button", { className: "lkb-btn", onClick: () => closeConfirm(true) }, "确定")
      )
    )
  );
}
function openOnRow(e, onOpen, code, name) {
  if (e?.target?.closest?.("select,button,input,a")) return;
  onOpen(code, name);
}
function fmtVol(lots) {
  if (lots === null || lots === void 0 || !Number.isFinite(lots)) return "—";
  const abs = Math.abs(lots);
  if (abs >= 1e8) return (lots / 1e8).toFixed(2) + "亿手";
  if (abs >= 1e4) return Number((lots / 1e4).toFixed(2)) + "万手";
  return String(Math.round(lots)) + "手";
}
function fmtTime(s) {
  const t = String(s ?? "");
  return /^\d{14}$/.test(t) ? `${t.slice(4, 6)}-${t.slice(6, 8)} ${t.slice(8, 10)}:${t.slice(10, 12)}:${t.slice(12, 14)}` : t;
}
function useInterval(fn, ms, deps = []) {
  const ref = useRef2(fn);
  ref.current = fn;
  useEffect2(() => {
    if (ms === null) return;
    const run = () => {
      if (hidden()) return;
      try {
        ref.current();
      } catch {
      }
    };
    const timer = setInterval(run, ms);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [ms, ...deps]);
}
var tradingCalendar = {
  tradingDays: null,
  from: "",
  // 日线覆盖窗口左边界
  to: "",
  // 日线覆盖窗口右边界（= 已发布的最新一根日线）
  today: "",
  // 服务端算这份快照时的"今天"（东八区）
  todayTrading: null,
  // 服务端对"今天是不是交易日"的结论；null = 还没定
  provisional: false,
  ready: false
};
var lastCalendarAt = 0;
var sessionListeners = /* @__PURE__ */ new Set();
var CALENDAR_TTL_MS = 30 * 60 * 1e3;
var CALENDAR_RETRY_MS = 20 * 1e3;
var CALENDAR_PROVISIONAL_MS = 60 * 1e3;
function cnParts(now = /* @__PURE__ */ new Date()) {
  const shifted = new Date(now.getTime() + 8 * 60 * 60 * 1e3);
  return {
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  };
}
function cnToday(now = /* @__PURE__ */ new Date()) {
  const shifted = new Date(now.getTime() + 8 * 60 * 60 * 1e3);
  const p = (n) => String(n).padStart(2, "0");
  return `${shifted.getUTCFullYear()}-${p(shifted.getUTCMonth() + 1)}-${p(shifted.getUTCDate())}`;
}
var hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
function resolveDayTrading(input) {
  const days = input?.tradingDays;
  if (!Array.isArray(days) || days.length === 0) return null;
  const today = input.today;
  if (days.includes(today)) return true;
  const from = input.from;
  const to = input.to;
  if (typeof from === "string" && typeof to === "string" && from !== "" && to !== "" && today >= from && today <= to) return false;
  if (input.snapshotToday === today && typeof input.todayTrading === "boolean") return input.todayTrading;
  return null;
}
function marketSession(now = /* @__PURE__ */ new Date()) {
  const { weekday, minutes } = cnParts(now);
  const today = cnToday(now);
  const calendarSaysTrading = tradingCalendar.ready ? resolveDayTrading({
    tradingDays: tradingCalendar.tradingDays,
    from: tradingCalendar.from,
    to: tradingCalendar.to,
    today,
    snapshotToday: tradingCalendar.today,
    todayTrading: tradingCalendar.todayTrading
  }) : null;
  return classifySession(weekday, minutes, calendarSaysTrading);
}
function classifySession(weekday, minutes, tradingDay = null) {
  const isTradingDay = tradingDay === null ? weekday >= 1 && weekday <= 5 : tradingDay;
  let session;
  if (!isTradingDay) {
    session = tradingDay === null && (weekday === 0 || weekday === 6) ? "weekend" : "holiday";
  } else if (minutes >= 9 * 60 + 15 && minutes < 9 * 60 + 25) session = "auction";
  else if (minutes < 9 * 60 + 30) session = "preOpen";
  else if (minutes < 11 * 60 + 30) session = "open";
  else if (minutes < 13 * 60) session = "lunch";
  else if (minutes < 15 * 60) session = "open";
  else session = "closed";
  const label = { preOpen: "盘前", auction: "集合竞价", open: "交易中", lunch: "午间休市", closed: "已收盘", holiday: "休市" }[session];
  return { session, label, open: isTradingDay && session === "open", tradingDay: isTradingDay, calendarReady: tradingDay !== null };
}
function marketOpenLabel(now = /* @__PURE__ */ new Date()) {
  const s = marketSession(now);
  return { open: s.open, label: s.label, session: s.session, calendarReady: s.calendarReady };
}
function shouldPoll() {
  if (hidden()) return false;
  if (!marketSession().open) return false;
  return true;
}
function notifySession() {
  sessionListeners.forEach((fn) => {
    try {
      fn(false);
    } catch {
    }
  });
}
function markVisible() {
  if (hidden()) return;
  sessionListeners.forEach((fn) => {
    try {
      fn(true);
    } catch {
    }
  });
}
function refreshCalendar(force = false) {
  const now = Date.now();
  const wait = tradingCalendar.ready ? tradingCalendar.provisional ? CALENDAR_PROVISIONAL_MS : CALENDAR_TTL_MS : CALENDAR_RETRY_MS;
  if (!force && now - lastCalendarAt < wait) return Promise.resolve();
  lastCalendarAt = now;
  return api(API.calendar).then((d) => {
    const days = Array.isArray(d?.tradingDays) ? d.tradingDays : null;
    const ready = days !== null && days.length > 0;
    tradingCalendar = {
      tradingDays: ready ? days : null,
      from: ready && typeof d?.from === "string" ? d.from : "",
      to: ready && typeof d?.to === "string" ? d.to : "",
      today: ready && typeof d?.today === "string" ? d.today : "",
      todayTrading: typeof d?.todayTrading === "boolean" ? d.todayTrading : null,
      provisional: d?.provisional === true || d?.session?.provisional === true,
      ready
    };
    notifySession();
  }).catch(() => {
  });
}
function calendarHint() {
  if (tradingCalendar.ready !== true) return "交易日历尚未就绪：暂按周一~周五判断";
  const today = tradingCalendar.today === "" ? "今天" : tradingCalendar.today;
  if (tradingCalendar.provisional === true) return `${today}：今天的日线还没出，暂按工作日判断`;
  if (tradingCalendar.todayTrading === false) return `${today}：休市（交易日历 / 分时探测确认）`;
  return `${today}：交易日（交易日历 / 分时探测确认）`;
}
function startSessionClock() {
  if (typeof document === "undefined") return () => {
  };
  const onVisible = () => {
    if (!hidden()) markVisible();
  };
  document.addEventListener("visibilitychange", onVisible);
  document.addEventListener("focus", onVisible);
  refreshCalendar(true);
  const poll = setInterval(() => refreshCalendar(false), 60 * 1e3);
  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    document.removeEventListener("focus", onVisible);
    clearInterval(poll);
    sessionListeners.clear();
  };
}
function useSessionClock(fn) {
  const ref = useRef2(fn);
  ref.current = fn;
  useEffect2(() => {
    const wrapped = (visible) => ref.current(visible === true);
    sessionListeners.add(wrapped);
    return () => sessionListeners.delete(wrapped);
  }, []);
}
function useTradingInterval(fn, ms, deps = []) {
  const ref = useRef2(fn);
  ref.current = fn;
  const refresh = useCallback2(() => {
    try {
      ref.current();
    } catch {
    }
  }, []);
  const onVisible = useCallback2(
    (visible) => {
      if (visible && marketSession().open) refresh();
    },
    [refresh]
  );
  useSessionClock(onVisible);
  useEffect2(() => {
    if (ms === null) return;
    const run = () => {
      if (!shouldPoll()) return;
      refresh();
    };
    const timer = setInterval(run, ms);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [ms, refresh, ...deps]);
}
function nowTime() {
  const d = /* @__PURE__ */ new Date();
  const p = (x) => String(x).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
var toastListeners = /* @__PURE__ */ new Set();
var toastSeq = 0;
function pushToast(message) {
  toastSeq += 1;
  const toast = { id: `t${toastSeq}`, msg: message };
  for (const fn of toastListeners) {
    try {
      fn(toast);
    } catch {
    }
  }
  return toast.id;
}
function onToast(fn) {
  toastListeners.add(fn);
  return () => toastListeners.delete(fn);
}
function notifyFailure(what, sink = pushToast) {
  return (error) => {
    const reason = describeError(error);
    try {
      sink(`${what}失败：${reason}`);
    } catch {
    }
    return void 0;
  };
}
function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;
  return h(
    "div",
    { className: "lkb-toasts", role: "status", "aria-live": "polite" },
    toasts.map(
      (t) => h("div", { key: t.id, className: "lkb-toast", title: "点击关闭", onClick: () => onDismiss(t.id) }, t.msg)
    )
  );
}
var analysisCfg = { configured: false, baseUrl: "", model: "", maskedKey: "", api: "openai" };
var analysisCfgListeners = /* @__PURE__ */ new Set();
function publishAnalysisConfig(next) {
  analysisCfg = next;
  for (const fn of analysisCfgListeners) {
    try {
      fn(analysisCfg);
    } catch {
    }
  }
}
function getAnalysisConfig() {
  return analysisCfg;
}
function onAnalysisConfig(fn) {
  analysisCfgListeners.add(fn);
  return () => analysisCfgListeners.delete(fn);
}
function loadAnalysisConfig() {
  return api(API.analysisConfig).then(
    (d) => publishAnalysisConfig({
      configured: d?.configured === true,
      baseUrl: d?.baseUrl ?? "",
      model: d?.model ?? "",
      maskedKey: d?.apiKey ?? "",
      api: d?.api === "anthropic" ? "anthropic" : d?.api === "responses" ? "responses" : "openai"
    })
  ).catch(() => {
  });
}
function saveAnalysisConfig(body) {
  return api(API.analysisConfig, { method: "POST", body }).then((d) => {
    publishAnalysisConfig({
      configured: d?.configured === true,
      baseUrl: d?.baseUrl ?? "",
      model: d?.model ?? "",
      maskedKey: d?.apiKey ?? "",
      api: d?.api === "anthropic" ? "anthropic" : d?.api === "responses" ? "responses" : "openai"
    });
    return d;
  });
}
function useAnalysisConfig() {
  const [cfg, setCfg] = useState2(analysisCfg);
  useEffect2(() => onAnalysisConfig(setCfg), []);
  return cfg;
}
var THEME_KEY = "leekbox-theme";
var currentTheme = "system";
function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const dark = theme === "dark" || theme === "system" && typeof window !== "undefined" && window.matchMedia !== void 0 && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (dark) document.body.setAttribute("data-ds-dark-theme", "");
  else document.body.removeAttribute("data-ds-dark-theme");
}
function getTheme() {
  return currentTheme;
}
function setTheme(theme) {
  currentTheme = theme === "light" || theme === "dark" ? theme : "system";
  try {
    localStorage.setItem(THEME_KEY, currentTheme);
  } catch {
  }
  applyTheme(currentTheme);
}
function startThemeClock() {
  if (typeof window === "undefined") return () => {
  };
  try {
    const stored = localStorage.getItem(THEME_KEY);
    currentTheme = stored === "light" || stored === "dark" ? stored : "system";
  } catch {
  }
  applyTheme(currentTheme);
  const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const onChange = () => {
    if (currentTheme === "system") applyTheme("system");
  };
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}

// src/client/detail.js
var UP_COLOR = "#e03131";
var DOWN_COLOR = "#0f9d6e";
var MA_DEFS = [
  { n: 5, color: "#e8590c" },
  { n: 10, color: "#4263eb" },
  { n: 20, color: "#9c36b5" },
  { n: 30, color: "#2f9e44" },
  { n: 60, color: "#0c8599" }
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
    const p = win[m - 2];
    const pp = (p.high + p.low + p.close) / 3;
    if (res === null) res = 2 * pp - p.low;
    if (sup === null) sup = 2 * pp - p.high;
  }
  if (res === null || res <= cur.close) res = Math.max(...win.map((b) => b.high));
  if (sup === null || sup >= cur.close) sup = Math.min(...win.map((b) => b.low));
  return { res, sup };
}
function shortDate(d) {
  const s = String(d ?? "");
  if (s.includes("-")) return s.slice(5);
  if (/^\d{12}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}`;
  return s;
}
function klineDateLabel(d, period) {
  const s = String(d ?? "");
  if (/^m\d+$/.test(String(period ?? ""))) return shortDate(d);
  if (/^\d{4}$/.test(s)) return s;
  if (/^\d{4}-Q\d$/.test(s)) return s;
  if (s.includes("-")) return s;
  if (/^\d{12}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}`;
  return s;
}
function priceAxisTicks(min, max, top, height, count = 4) {
  const out = [];
  const steps = Math.max(1, Math.floor(count) - 1);
  for (let k = 0; k < count; k++) {
    const frac = k / steps;
    out.push({ value: max - frac * (max - min), y: top + frac * height });
  }
  return out;
}
var KLINE_ZOOMS = [20, 30, 60, 120, 250, 500];
function klineDefaultSpan(period) {
  return /^m\d+$/.test(String(period ?? "")) ? 120 : 60;
}
function klineWindow(span, end, total) {
  const n = Math.max(0, Math.round(Number(total)) || 0);
  if (n === 0) return { start: 0, end: -1, count: 0 };
  const count = Math.max(1, Math.min(Math.round(Number(span)) || 1, n));
  const last = n - 1;
  const raw = end === null || end === void 0 ? NaN : Math.round(Number(end));
  const endIdx = Number.isFinite(raw) ? Math.min(Math.max(raw, count - 1), last) : last;
  return { start: endIdx - count + 1, end: endIdx, count };
}
function klineZoomSpan(span, dir, total) {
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
function klinePanStep() {
  return 1;
}
function klineStyleIcon(hollow) {
  return h(
    "svg",
    { width: 13, height: 13, viewBox: "0 0 14 14", "aria-hidden": "true", focusable: "false", style: { display: "block" } },
    h("line", { x1: 7, x2: 7, y1: 1, y2: 13, stroke: "currentColor", strokeWidth: 1.2 }),
    h("rect", { x: 4, y: 3.5, width: 6, height: 7, rx: 0.8, fill: hollow ? "none" : "currentColor", stroke: "currentColor", strokeWidth: hollow ? 1.2 : 0 })
  );
}
function KlineChart({ klines, period, code }) {
  const [hover, setHover] = useState2(null);
  const kwrapRef = useRef2(null);
  const dragRef = useRef2(null);
  const [span, setSpan] = useState2(() => klineDefaultSpan(period));
  const [end, setEnd] = useState2(null);
  const [hollow, setHollow] = useState2(false);
  const [maOn, setMaOn] = useState2(() => MA_DEFS.map(() => true));
  const W = 900;
  const PRICE_H = 188;
  const GAP = 10;
  const VOL_H = 52;
  const H = PRICE_H + GAP + VOL_H;
  const AXIS_W = 46;
  const n = Array.isArray(klines) ? klines.length : 0;
  const stepPan = (delta) => {
    const step2 = klinePanStep() * delta;
    setEnd((cur) => {
      const w = klineWindow(span, cur, n);
      const next = Math.min(n - 1, Math.max(w.count - 1, w.end + step2));
      return next >= n - 1 ? null : next;
    });
  };
  const holdRef = useRef2(null);
  const suppressRef = useRef2(false);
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
    rec.timer = setTimeout(() => {
      rec.iv = setInterval(() => stepPan(delta), 70);
    }, 360);
    holdRef.current = rec;
  };
  useEffect2(() => () => stopHold(), []);
  if (!Array.isArray(klines) || klines.length < 2) return h("div", { className: "lkb-empty" }, "暂无K线数据");
  const win = klineWindow(span, end, n);
  const view = klines.slice(win.start, win.end + 1);
  const count = view.length;
  const plotW = W - AXIS_W;
  const step = plotW / count;
  const xc = (i) => i * step + step / 2;
  const closes = klines.map((k) => k.close);
  const mas = MA_DEFS.map((d) => maSeries(closes, d.n));
  let min = Math.min(...view.map((k) => k.low));
  let max = Math.max(...view.map((k) => k.high));
  for (let mi = 0; mi < mas.length; mi++) {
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
      if (!drag.moved && Math.abs(dx) < 3) return;
      drag.moved = true;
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
  const tipH = 228;
  const wrapW = kwrapRef.current !== null && kwrapRef.current.clientWidth > 0 ? kwrapRef.current.clientWidth : W;
  const tipLeft = hover === null ? 0 : hover.x + 14 + tipW > wrapW ? Math.max(0, hover.x - 14 - tipW) : hover.x + 14;
  const tipTop = hover === null ? 0 : hover.y + 14 + tipH > H ? Math.max(0, hover.y - 14 - tipH) : hover.y + 14;
  const atStart = win.start <= 0;
  const atEnd = win.end >= n - 1;
  const panBtn = (delta, glyph, title) => h("button", {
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
  const toggleMa = (mi) => setMaOn((cur) => {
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
          h("button", { className: "lkb-kbtn", title: "复位到默认区间", onClick: () => {
            setSpan(klineDefaultSpan(period));
            setEnd(null);
          } }, "⟲"),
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
var MINUTE_SLOTS = 241;
var AM_SLOTS = 121;
function minuteSlotIndex(time) {
  const s = String(time ?? "").replace(/\D/g, "").padStart(4, "0").slice(0, 4);
  const h2 = Number(s.slice(0, 2));
  const m = Number(s.slice(2, 4));
  if (!Number.isFinite(h2) || !Number.isFinite(m)) return 0;
  const t = h2 * 60 + m;
  if (t < 570) return 0;
  if (t <= 690) return t - 570;
  if (t < 780) return 120;
  if (t <= 900) return Math.min(MINUTE_SLOTS - 1, t - 660);
  return MINUTE_SLOTS - 1;
}
var MINUTE_TICKS = [
  { label: "09:30", frac: 0 },
  { label: "10:30", frac: (60 + 0.5) / MINUTE_SLOTS },
  { label: "11:30/13:00", frac: AM_SLOTS / MINUTE_SLOTS },
  { label: "14:00", frac: (AM_SLOTS + 59.5) / MINUTE_SLOTS },
  { label: "15:00", frac: 1 }
];
function minutePlotPoints(points) {
  const out = [];
  let lastSlot = -1;
  for (const p of Array.isArray(points) ? points : []) {
    const digits = String(p?.time ?? "").replace(/\D/g, "");
    if (digits.length >= 4) {
      const mins = Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2, 4));
      if (Number.isFinite(mins) && mins > 900) continue;
    }
    const slot = minuteSlotIndex(p?.time);
    if (slot <= lastSlot) continue;
    lastSlot = slot;
    out.push({ time: p?.time, price: p?.price, volume: p?.volume, slot });
  }
  return out;
}
function minuteDateLabel(date) {
  const s = String(date ?? "");
  if (/^\d{8}$/.test(s)) return `${s.slice(4, 6)}-${s.slice(6, 8)}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(5);
  return s;
}
function minuteVolumeBars(points) {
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
function fiveDaySeries(days) {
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
function fiveDayAxis(prices, ref) {
  const list = (Array.isArray(prices) ? prices : []).map(Number).filter((v) => Number.isFinite(v) && v > 0);
  const base = Number(ref) > 0 ? Number(ref) : list[0] ?? 0;
  if (!(base > 0) || list.length === 0) return { base: 0, range: 0, min: 0, max: 0 };
  let raw = 0;
  for (const p of list) raw = Math.max(raw, Math.abs(p - base) / base);
  const range = Math.max(5e-3, Math.ceil(raw * 1.04 * 200) / 200);
  return { base, range, min: base * (1 - range), max: base * (1 + range) };
}
function fiveDayDateLabel(date, withYear) {
  const s = String(date ?? "");
  let ymd = "";
  if (/^\d{8}$/.test(s)) ymd = s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
  else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) ymd = s;
  else return s;
  return withYear ? ymd : ymd.slice(5);
}
function fiveDaySpansYear(days) {
  const list = Array.isArray(days) ? days : [];
  const years = /* @__PURE__ */ new Set();
  for (const d of list) {
    const m = /^(\d{4})/.exec(String(d?.date ?? ""));
    if (m) years.add(m[1]);
    if (years.size > 1) return true;
  }
  return false;
}
function MinuteChart({ points, prevClose, date, code }) {
  const [hover, setHover] = useState2(null);
  const kwrapRef = useRef2(null);
  const W = 900;
  const PRICE_H = 188;
  const GAP = 10;
  const VOL_H = 52;
  const H = PRICE_H + GAP + VOL_H;
  const pts = minutePlotPoints(points);
  if (pts.length < 2) return h("div", { className: "lkb-empty" }, "暂无分时数据");
  const n = pts.length;
  const step = W / MINUTE_SLOTS;
  const xc = (i) => (pts[i].slot + 0.5) * step;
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
          (t, ti) => h("span", { key: "l" + ti, className: "lkb-maxL", style: { top: Math.max(10, Math.min(PRICE_H - 2, py(t))) } }, fmtPrice(t, code))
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
function FiveDayChart({ data, code }) {
  const [hover, setHover] = useState2(null);
  const kwrapRef = useRef2(null);
  const W = 900;
  const PRICE_H = 188;
  const GAP = 10;
  const VOL_H = 52;
  const H = PRICE_H + GAP + VOL_H;
  const days = Array.isArray(data?.days) ? data.days : [];
  const pts = fiveDaySeries(days);
  if (pts.length < 2) return h("div", { className: "lkb-empty" }, "暂无五日分时数据");
  const n = pts.length;
  const total = Math.max(1, days.length * MINUTE_SLOTS);
  const step = W / total;
  const xc = (i) => (pts[i].x + 0.5) * step;
  const axis = fiveDayAxis(pts.map((p) => p.price), data?.base);
  const axisYear = fiveDaySpansYear(days);
  const base = axis.base;
  const span = axis.max - axis.min;
  const py = (v) => 4 + (1 - (v - axis.min) / (span > 0 ? span : 1)) * (PRICE_H - 8);
  const pctAt = (v) => base > 0 ? (v - base) / base * 100 : null;
  const maxVol = Math.max(...pts.map((p) => p.volume)) || 1;
  const volBase = PRICE_H + GAP + VOL_H - 2;
  const vh = (v) => Math.max(1, (Number(v) || 0) / maxVol * (VOL_H - 6));
  const barW = Math.max(1, step * 0.7);
  const barColor = (i) => {
    const prev = i > 0 && pts[i - 1].day === pts[i].day ? pts[i - 1].price : base;
    return pts[i].price >= prev ? UP_COLOR : DOWN_COLOR;
  };
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const col = Math.round((e.clientX - rect.left) / rect.width * total - 0.5);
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
          { key: "a" + di, style: { left: `${(di * MINUTE_SLOTS + MINUTE_SLOTS / 2) / total * 100}%` } },
          fiveDayDateLabel(d.date, axisYear)
        ))
      )
    )
  );
}
function FflowChart({ rows }) {
  const [hover, setHover] = useState2(null);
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
var PERIODS_ALL = ["today", "m5day", "day", "week", "month", "quarter", "year", "m120", "m60", "m30", "m15", "m5", "m1"];
var PERIODS_RAIL = ["today", "day", "week", "month", "m30", "m5"];
var PERIODS_PREVIEW = ["today", "day"];
var PERIOD_LABELS = { today: "分时", m5day: "五日", day: "日K", week: "周K", month: "月K", quarter: "季K", year: "年K", m120: "120分", m60: "60分", m30: "30分", m15: "15分", m5: "5分", m1: "1分" };
function StockDetailContent({ code, name, isIndex, onWatched, variant = "page" }) {
  const [q, setQ] = useState2(null);
  const [klines, setKlines] = useState2([]);
  const [minute, setMinute] = useState2(null);
  const [fiveDay, setFiveDay] = useState2(null);
  const [period, setPeriod] = useState2("today");
  const [watching, setWatching] = useState2(false);
  const [fflow, setFflow] = useState2(null);
  const [f10, setF10] = useState2(null);
  const [fflowErr, setFflowErr] = useState2("");
  const [f10Err, setF10Err] = useState2("");
  const [extraTick, setExtraTick] = useState2(0);
  const [error, setError] = useState2("");
  const [kError, setKError] = useState2("");
  const [alertOpen, setAlertOpen] = useState2(false);
  const [wlEntry, setWlEntry] = useState2(null);
  const [alerts, setAlerts] = useState2([]);
  useEffect2(() => {
    let alive = true;
    setError("");
    api(API.quote + `?codes=${code}`).then((d) => alive && setQ((d.quotes ?? [])[0] ?? null)).catch((e) => alive && setError(describeError(e)));
    api(API.watchlist).then((d) => {
      if (!alive) return;
      const entry = (d.watchlist ?? []).find((e) => e.code === code) ?? null;
      setWatching(entry !== null);
      setWlEntry(entry);
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, [code]);
  useEffect2(() => {
    if (variant !== "rail") return;
    let alive = true;
    const load = () => api(API.alerts).then((d) => alive && setAlerts((d.alerts ?? []).filter((a) => a.code === code))).catch(() => {
    });
    load();
    window.addEventListener("leekbox:alerts-changed", load);
    return () => {
      alive = false;
      window.removeEventListener("leekbox:alerts-changed", load);
    };
  }, [code, variant]);
  useEffect2(() => {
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
  useEffect2(() => {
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
  useEffect2(() => {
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
  useTradingInterval(
    () => {
      if (period !== "today") return;
      api(API.minute + `?code=${code}`).then((d) => setMinute(d ?? null)).catch(() => {
      });
    },
    2e4,
    [code, period]
  );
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
  const savePosition = (patch) => {
    api(API.watchlist + "/add", { method: "POST", body: { code, name: name ?? code, ...patch } }).then((d) => {
      const entry = (d.watchlist ?? []).find((e) => e.code === code) ?? null;
      setWlEntry(entry);
      setWatching(entry !== null);
      window.dispatchEvent(new Event("leekbox:watchlist-changed"));
    }).catch(notifyFailure("保存持仓"));
  };
  const posCard = () => {
    const qty = Number(wlEntry?.qty);
    const cost = Number(wlEntry?.cost);
    const px = Number(q?.price);
    const hasPos = Number.isFinite(qty) && qty > 0 && Number.isFinite(cost) && cost > 0 && Number.isFinite(px);
    const pl = hasPos ? (px - cost) * qty : null;
    const plPct = hasPos ? (px - cost) / cost * 100 : null;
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
  const actionsRow = h(
    "div",
    { className: "lkb-detailActions" },
    isIndex ? h("span", { className: "lkb-mktTag", title: "指数不可交易" }, "指数 · 不可交易") : h("button", { className: "lkb-chip", "data-active": watching ? "true" : "false", onClick: toggleWatch }, watching ? "★ 已自选" : "☆ 加自选"),
    isIndex ? null : h("button", { className: "lkb-chip", "data-active": alertOpen ? "true" : "false", onClick: () => setAlertOpen((v) => !v) }, "🔔 价格预警")
  );
  const mkt = cnMarket(String(code ?? "").slice(0, 2).toUpperCase());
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

// src/client/fund-detail.js
function shortDate2(v) {
  const s = String(v ?? "");
  if (/^\d{10,13}$/.test(s)) {
    const d = new Date(s.length === 10 ? Number(s) * 1e3 : Number(s));
    return Number.isNaN(d.getTime()) ? s : `${d.getMonth() + 1}-${d.getDate()}`;
  }
  const m = /(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m === null ? s : `${Number(m[2])}-${Number(m[3])}`;
}
function navPoints(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw) {
    if (Array.isArray(p)) {
      const nav2 = Number(p[1]);
      if (Number.isFinite(nav2)) out.push({ date: p[0], nav: nav2 });
      continue;
    }
    if (p === null || typeof p !== "object") continue;
    const nav = Number(p.nav ?? p.value ?? p.y);
    if (Number.isFinite(nav)) out.push({ date: p.date ?? p.time ?? p.x ?? "", nav });
  }
  return out;
}
function sliceRecent(points, days) {
  if (!Array.isArray(points) || points.length === 0 || days === null) return points ?? [];
  const last = points[points.length - 1];
  const end = (/* @__PURE__ */ new Date(`${String(last.date).slice(0, 10)}T00:00:00+08:00`)).getTime();
  const cutoff = end - days * 864e5;
  const out = [];
  for (const p of points) {
    const t = (/* @__PURE__ */ new Date(`${String(p.date).slice(0, 10)}T00:00:00+08:00`)).getTime();
    if (Number.isFinite(t) && t >= cutoff) out.push(p);
  }
  return out.length > 0 ? out : points;
}
function NavChart({ points, costNav, height = 220 }) {
  const W = 720;
  const H = 200;
  if (!Array.isArray(points) || points.length < 2) {
    return h("div", { className: "lkb_fundChartEmpty" }, "暂无历史净值");
  }
  const navs = points.map((p) => p.nav);
  const cost = typeof costNav === "number" && costNav > 0 ? costNav : null;
  let min = Math.min(...navs);
  let max = Math.max(...navs);
  if (cost !== null) {
    if (cost < min) min = cost;
    if (cost > max) max = cost;
  }
  const pad = (max - min) * 0.08 || 0.01;
  min -= pad;
  max += pad;
  const px = (i) => i / (points.length - 1) * W;
  const py = (v) => H - (v - min) / (max - min) * H;
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(1)} ${py(p.nav).toFixed(1)}`).join(" ");
  const area = `${d} L${W} ${H} L0 ${H} Z`;
  const ticks = [min, (min + max) / 2, max];
  return h(
    "div",
    { className: "lkb_fundChart" },
    h(
      "div",
      { className: "lkb-fundChartWrap" },
      h(
        "svg",
        {
          className: "lkb-fundDetailChart",
          viewBox: `0 0 ${W} ${H}`,
          preserveAspectRatio: "none",
          style: { height },
          role: "img",
          "aria-label": "历史净值走势"
        },
        ticks.map((t, i) => h("line", { key: i, x1: 0, y1: py(t), x2: W, y2: py(t), stroke: "#e8e9ed", strokeWidth: 1, vectorEffect: "non-scaling-stroke" })),
        h("path", { d: area, fill: "#4c6ef520" }),
        h("path", { d, fill: "none", stroke: "#4c6ef5", strokeWidth: 1.6, vectorEffect: "non-scaling-stroke", strokeLinejoin: "round" }),
        cost === null ? null : h("line", { x1: 0, y1: py(cost), x2: W, y2: py(cost), stroke: "#e03131", strokeDasharray: "5 4", strokeWidth: 1, vectorEffect: "non-scaling-stroke" })
      ),
      // 刻度标签是普通文本，必须挂在 svg 外层（svg 里不允许放 <span>）
      ticks.map((t, i) => h("span", { key: `t${i}`, className: "lkb-fundTick", style: { top: `${py(t) / H * 100}%` } }, fmt(t, 4)))
    ),
    h(
      "div",
      { className: "lkb_fundChartAxis" },
      h("span", null, shortDate2(points[0]?.date)),
      cost === null ? null : h("span", { className: "lkb_fundCostTag" }, `成本线 ${fmt(cost, 4)}`),
      h("span", null, shortDate2(points[points.length - 1]?.date))
    )
  );
}
function FundDetailContent({ fund, onChanged, variant = "page" }) {
  const code = String(fund?.code ?? "");
  const [data, setData] = useState2(null);
  const [positions, setPositions] = useState2([]);
  const [posError, setPosError] = useState2("");
  const [error, setError] = useState2("");
  const [range, setRange] = useState2("m6");
  const [tracked, setTracked] = useState2(null);
  useEffect2(() => {
    let alive = true;
    setError("");
    setData(null);
    api(API.otcFundHistory + `?code=${encodeURIComponent(code)}`).then((d) => alive && setData(d)).catch((e) => alive && setError(describeError(e)));
    setPositions([]);
    setPosError("");
    api(API.otcFundPositions + `?code=${encodeURIComponent(code)}`).then((d) => alive && setPositions(d?.positions ?? [])).catch((e) => alive && setPosError(describeError(e)));
    return () => {
      alive = false;
    };
  }, [code]);
  useEffect2(() => {
    if (data?.tracked !== void 0) setTracked(data.tracked === true);
  }, [data]);
  const item = (label, value, cls) => h("div", { className: "lkb-qItem" }, h("div", { className: "lkb-qLabel" }, label), h("div", { className: "lkb-qValue " + (cls ?? "") }, value));
  const history = data?.navHistory ?? [];
  const points = sliceRecent(navPoints(history), RANGES.find((r) => r.key === range)?.days ?? null);
  const ret = data?.stageReturns ?? {};
  const latestNav = Number.isFinite(Number(data?.latestNav)) ? Number(data.latestNav) : null;
  const dayPct = ret.d1 === null || ret.d1 === void 0 ? null : Number(ret.d1);
  const f = data?.fund ?? fund;
  const dist = Number.isFinite(Number(f?.distanceToCostPct)) ? Number(f.distanceToCostPct) : null;
  const rowPnl = Number.isFinite(Number(f?.pnl)) ? Number(f.pnl) : null;
  const mktValue = Number.isFinite(Number(f?.marketValue)) ? Number(f.marketValue) : null;
  const returnPct = dist;
  const estimate = f?.estimateAvailable === true;
  const toggleTrack = () => {
    if (tracked === null) return;
    if (tracked) {
      lkbConfirm(`确定删除 ${data?.name || fund?.name || ""}（${code}）的持仓记录吗？`).then((ok) => {
        if (!ok) return;
        api(API.otcFundMutate, { method: "POST", body: { action: "delete", code } }).then(() => {
          setTracked(false);
          onChanged?.();
        }).catch(notifyFailure("移出基金"));
      });
      return;
    }
    api(API.otcFundMutate, { method: "POST", body: { action: "upsert", code, name: data?.name || fund?.name || "" } }).then(() => {
      setTracked(true);
      onChanged?.();
    }).catch(notifyFailure("加入基金"));
  };
  const actionsRow = h(
    "div",
    { className: "lkb-detailActions" },
    h(
      "button",
      {
        className: "lkb-chip",
        "data-active": tracked === true ? "true" : "false",
        disabled: tracked === null,
        title: tracked === true ? "从基金持仓中移出" : "加入基金持仓（份额与成本可随后补）",
        onClick: toggleTrack
      },
      tracked === true ? "移出基金" : "加入基金"
    )
  );
  const isPreview = variant === "preview";
  const isRail = variant === "rail";
  return h(
    "div",
    { className: isRail ? "lkb-detail lkb-detailRail" : isPreview ? "lkb-detail lkb-detailPreview" : "lkb-detail" },
    h(
      "div",
      { className: "lkb-fundBody" },
      error === "" ? null : h("div", { className: "lkb-error" }, error),
      isRail || isPreview ? null : actionsRow,
      // 净值区：与股票详情顶部同一套 .lkb-detailQuote 网格（边框圆角卡片 + 小标签/大数值）
      h(
        "div",
        { className: "lkb-detailQuote" },
        item("单位净值", fmt(latestNav, 4)),
        item("日涨幅", dayPct === null ? "—" : fmtPct(dayPct), dayPct === null ? "" : trend(dayPct)),
        item("披露状态", estimate ? "估值" : "已披露"),
        item("净值日期", estimate ? data?.estimateTime || "估值中" : data?.latestDate || "—")
      ),
      // 阶段涨幅（完整版专属：浮窗紧凑版只留净值与持仓）
      variant !== "page" ? null : h(
        "div",
        null,
        h("div", { className: "lkb-secTitle" }, "阶段涨幅"),
        h(
          "div",
          { className: "lkb-detailQuote" },
          item("近 1 月", fmtPct(ret.m1), trend(ret.m1)),
          item("近 3 月", fmtPct(ret.m3), trend(ret.m3)),
          item("近 6 月", fmtPct(ret.m6), trend(ret.m6)),
          item("近 1 年", fmtPct(ret.y1), trend(ret.y1)),
          item("近 3 年", fmtPct(ret.y3), trend(ret.y3)),
          item("区间以来", fmtPct(ret.since), trend(ret.since))
        )
      ),
      // 净值走势：与股票详情的 K 线区块同款 .lkb-chartBox + .lkb-chartTitle，
      // 区间切换放在标题右侧（对应 K 线标题右侧的 周K/月K/分时…）。
      h(
        "div",
        { className: "lkb-chartBox" },
        h(
          "div",
          { className: "lkb-chartTitle" },
          h("span", null, "净值走势"),
          h(
            "div",
            { className: "lkb-fundRanges" },
            RANGES.map(
              (r) => h(
                "button",
                { key: r.key, className: "lkb-chip", "data-active": range === r.key ? "true" : "false", onClick: () => setRange(r.key) },
                r.label
              )
            )
          )
        ),
        h(NavChart, { points, costNav: f?.costNav, height: 220 })
      ),
      // 我的持仓
      h(
        "div",
        null,
        h("div", { className: "lkb-secTitle" }, "我的持仓"),
        h(
          "div",
          { className: "lkb-detailQuote" },
          item("持有份额", f?.shares === null || f?.shares === void 0 ? "—" : String(f.shares)),
          item("成本净值", fmt(f?.costNav, 4)),
          item("持仓市值", fmtAmount(mktValue)),
          item("浮盈", fmtSign(rowPnl), trend(rowPnl)),
          item("盈亏比例", fmtPct(returnPct), trend(returnPct))
        )
      ),
      // 最新披露的前十大重仓股（完整版专属）：占净值比例 + 实时涨跌（港股无行情则显示"—"）
      variant !== "page" ? null : positions.length === 0 && posError === "" ? null : h(
        "div",
        { className: "lkb-chartBox" },
        h("div", { className: "lkb-chartTitle" }, "最新披露 · 前十大重仓股"),
        posError !== "" ? h("div", { className: "lkb_fundChartEmpty" }, posError) : h(
          "div",
          { className: "lkb-fundPos" },
          positions.map((p) => {
            const w = Number(p.weight);
            const scale = Math.max(...positions.map((q) => Number(q.weight) || 0), 1);
            const pct = Number(p.changePct);
            return h(
              "div",
              { key: p.exchange + p.code, className: "lkb-fundPosRow" },
              h("span", { className: "lkb-fundPosName" }, p.name),
              h("span", { className: "lkb-code" }, p.code),
              h(
                "span",
                { className: "lkb-fundPosBar" },
                h("span", { className: "lkb-fundPosFill", style: { width: `${Number.isFinite(w) ? Math.min(100, w / scale * 100) : 0}%` } })
              ),
              h("span", { className: "lkb-fundPosWeight" }, Number.isFinite(w) ? `${w.toFixed(2)}%` : "—"),
              h("span", { className: "lkb-fundPosChange " + (Number.isFinite(pct) ? trend(pct) : "") }, fmtPct(p.changePct)),
              h(
                "span",
                { className: "lkb_fundDim" },
                p.changeType === "" ? "" : `${p.changeType}${Number.isFinite(Number(p.changeVsPrev)) ? " " + Number(p.changeVsPrev).toFixed(2) : ""}`
              )
            );
          })
        )
      ),
      isRail ? actionsRow : null
    )
  );
}
var RANGES = [
  { key: "m1", label: "近 1 月", days: 30 },
  { key: "m3", label: "近 3 月", days: 91 },
  { key: "m6", label: "近 6 月", days: 182 },
  { key: "y1", label: "近 1 年", days: 365 },
  { key: "y3", label: "近 3 年", days: 1095 },
  { key: "all", label: "全部", days: null }
];

// src/client/hover-preview.js
var SHOW_DELAY = 380;
var HIDE_GRACE = 160;
var previewState = null;
var previewListeners = /* @__PURE__ */ new Set();
var showTimer = null;
var hideTimer = null;
var lastPointer = null;
var tracking = false;
function trackPointer() {
  if (tracking) return;
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  tracking = true;
  const track = (e) => {
    if (typeof e.clientX === "number" && typeof e.clientY === "number") lastPointer = { x: e.clientX, y: e.clientY };
  };
  window.addEventListener("pointermove", track, { passive: true });
  window.addEventListener("mousemove", track, { passive: true });
}
function emit(next) {
  previewState = next;
  previewListeners.forEach((fn) => fn(next));
}
function showPreviewSoon(payload, delay = SHOW_DELAY) {
  clearTimeout(hideTimer);
  hideTimer = null;
  trackPointer();
  const at = "at" in payload ? payload.at : lastPointer;
  if (previewState !== null && previewState.code === payload.code) return;
  clearTimeout(showTimer);
  showTimer = setTimeout(() => {
    showTimer = null;
    const now = at === null ? null : lastPointer ?? at;
    emit({ ...payload, anchor: payload.anchor ?? null, at: now });
  }, delay);
}
function cancelPreviewSoon() {
  clearTimeout(showTimer);
  showTimer = null;
}
function hidePreview(immediate = false) {
  cancelPreviewSoon();
  if (immediate) {
    clearTimeout(hideTimer);
    hideTimer = null;
    emit(null);
    return;
  }
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    hideTimer = null;
    emit(null);
  }, HIDE_GRACE);
}
function keepPreview() {
  clearTimeout(hideTimer);
  hideTimer = null;
}
function onPreview(fn) {
  previewListeners.add(fn);
  return () => previewListeners.delete(fn);
}
function rowHover(row) {
  const payload = row.kind === "fund" ? { kind: "fund", code: row.code, name: row.name, fund: row.fund ?? row } : { kind: "stock", code: row.code, name: row.name, isIndex: row.isIndex === true };
  return {
    onMouseEnter: (e) => showPreviewSoon({ ...payload, anchor: e.currentTarget, at: { x: e.clientX, y: e.clientY } }),
    onMouseLeave: () => hidePreview(false)
  };
}
function previewPosition(rect, size, viewport) {
  const gap = 12;
  const margin = 8;
  let left = rect.right + gap;
  if (left + size.width > viewport.width - margin) {
    const flipped = rect.left - gap - size.width;
    left = flipped >= margin ? flipped : Math.max(margin, viewport.width - margin - size.width);
  }
  let top = rect.top;
  if (top + size.height > viewport.height - margin) top = Math.max(margin, viewport.height - margin - size.height);
  if (top < margin) top = margin;
  return { left, top };
}
function pointerPosition(at, size, viewport) {
  const gap = 14;
  const margin = 8;
  let left = at.x + gap;
  if (left + size.width > viewport.width - margin) left = at.x - gap - size.width;
  if (left < margin) left = margin;
  if (left + size.width > viewport.width - margin) left = Math.max(margin, viewport.width - margin - size.width);
  let top = at.y + gap;
  if (top + size.height > viewport.height - margin) top = at.y - gap - size.height;
  if (top < margin) top = margin;
  if (top + size.height > viewport.height - margin) top = Math.max(margin, viewport.height - margin - size.height);
  return { left, top };
}
function PreviewHost() {
  const [state, setState] = useState2(previewState);
  const boxRef = useRef2(null);
  const [pos, setPos] = useState2(null);
  useEffect2(() => onPreview((next) => setState(next)), []);
  useEffect2(() => {
    if (state === null) {
      setPos(null);
      return;
    }
    if (state.at === null && state.anchor === null) {
      setPos(null);
      return;
    }
    const el = boxRef.current;
    if (el === null) return;
    const size = el.getBoundingClientRect();
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const box = { width: size.width, height: size.height };
    if (state.at !== null && state.at !== void 0) setPos(pointerPosition(state.at, box, viewport));
    else setPos(previewPosition(state.anchor.getBoundingClientRect(), box, viewport));
  }, [state]);
  if (state === null) return null;
  const sel = state;
  return h(
    "div",
    {
      className: "lkb-hoverCard",
      ref: boxRef,
      style: pos === null ? { visibility: "hidden", left: 0, top: 0 } : { left: pos.left, top: pos.top },
      onMouseEnter: keepPreview,
      onMouseLeave: () => hidePreview(false),
      role: "tooltip"
    },
    h(
      "div",
      { className: "lkb-hoverHead" },
      h("span", { className: "lkb-hoverTitle" }, sel.kind === "fund" ? sel.fund?.name || sel.name || sel.code : sel.name ?? sel.code),
      h("span", { className: "lkb-code" }, sel.code),
      h("button", { className: "lkb_close", title: "关闭预览", onClick: () => hidePreview(true) }, "✕")
    ),
    sel.kind === "fund" ? h(FundDetailContent, { fund: sel.fund, variant: "preview" }) : h(StockDetailContent, { code: sel.code, name: sel.name, isIndex: sel.isIndex, variant: "preview" })
  );
}

// src/client/table-sort-core.js
function nextSortDir(dir) {
  if (dir === null || dir === void 0) return "asc";
  if (dir === "asc") return "desc";
  return null;
}
function compareValues(a, b, numeric) {
  if (numeric) {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  }
  return String(a).localeCompare(String(b), "zh-Hans-CN", { numeric: true, sensitivity: "base" });
}
function isMissing(v) {
  return v === null || v === void 0 || typeof v === "number" && !Number.isFinite(v);
}
function sortRows(rows, key, dir, getters) {
  if (key === null || key === void 0 || dir === null || dir === void 0) return rows;
  const get = getters?.[key];
  if (typeof get !== "function") return rows;
  const sign = dir === "desc" ? -1 : 1;
  return rows.map((row, index) => ({ row, index })).sort((a, b) => {
    const va = get(a.row);
    const vb = get(b.row);
    const ma = isMissing(va);
    const mb = isMissing(vb);
    if (ma || mb) {
      if (ma && mb) return a.index - b.index;
      return ma ? 1 : -1;
    }
    const numeric = typeof va === "number" || typeof vb === "number";
    const c = compareValues(va, vb, numeric);
    return c !== 0 ? c * sign : a.index - b.index;
  }).map((x) => x.row);
}
function moveItem(list, from, to) {
  if (from === to) return list;
  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
function settleOrderCommit(outcome, onRollback) {
  if (outcome === null || outcome === void 0 || typeof outcome.then !== "function") return null;
  return Promise.resolve(outcome).then(
    () => false,
    () => {
      onRollback();
      return true;
    }
  );
}
function mergeSubsetOrder(fullItems, subsetOrder, idOf = (x) => x.code) {
  const subset = new Set(subsetOrder);
  let cursor = 0;
  return fullItems.map((item) => subset.has(idOf(item)) ? subsetOrder[cursor++] : idOf(item));
}

// src/client/table-sort.js
function useTableSort(rows, getters, onReorder, idOf = (row) => row.code) {
  const [sortKey, setSortKey] = useState2(null);
  const [sortDir, setSortDir] = useState2(null);
  const [dragIndex, setDragIndex] = useState2(null);
  const [overIndex, setOverIndex] = useState2(null);
  const [localOrder, setLocalOrder] = useState2(null);
  const idList = rows.map(idOf).join(",");
  const lastIdList = useRef2(idList);
  useEffect2(() => {
    if (lastIdList.current !== idList) {
      lastIdList.current = idList;
      setLocalOrder(null);
    }
  }, [idList]);
  const toggleSort = useCallback2(
    (key) => {
      if (sortKey !== key) {
        setSortKey(key);
        setSortDir("asc");
      } else {
        const nextDir = nextSortDir(sortDir);
        setSortDir(nextDir);
        if (nextDir === null) setSortKey(null);
      }
      setLocalOrder(null);
    },
    [sortKey, sortDir]
  );
  const baseRows = (() => {
    if (localOrder === null) return rows;
    const rank = new Map(localOrder.map((id, i) => [id, i]));
    return [...rows].sort((a, b) => {
      const ra = rank.has(idOf(a)) ? rank.get(idOf(a)) : Number.MAX_SAFE_INTEGER;
      const rb = rank.has(idOf(b)) ? rank.get(idOf(b)) : Number.MAX_SAFE_INTEGER;
      return ra - rb;
    });
  })();
  const sorted = sortRows(baseRows, sortKey, sortDir, getters);
  const canDrag = onReorder !== null && onReorder !== void 0 && sortKey === null;
  const dragProps = (index) => {
    if (!canDrag) return {};
    return {
      draggable: true,
      onDragStart: (e) => {
        setDragIndex(index);
        try {
          e.dataTransfer.setData("text/plain", String(index));
          e.dataTransfer.effectAllowed = "move";
        } catch {
        }
      },
      onDragOver: (e) => {
        if (dragIndex === null) return;
        e.preventDefault();
        try {
          e.dataTransfer.dropEffect = "move";
        } catch {
        }
        if (overIndex !== index) setOverIndex(index);
      },
      onDragLeave: () => {
        if (overIndex === index) setOverIndex(null);
      },
      onDrop: (e) => {
        e.preventDefault();
        const from = dragIndex;
        setDragIndex(null);
        setOverIndex(null);
        if (from === null || from === index) return;
        const moved = moveItem(sorted, from, index);
        const ids = moved.map(idOf);
        setLocalOrder(ids);
        const outcome = onReorder(ids);
        settleOrderCommit(outcome, () => setLocalOrder(null));
      },
      onDragEnd: () => {
        setDragIndex(null);
        setOverIndex(null);
      }
    };
  };
  return { sorted, sortKey, sortDir, toggleSort, dragProps, canDrag, dragging: dragIndex, overIndex };
}
function SortableTh({ label, colKey, sortKey, sortDir, onToggle, title }) {
  const active = sortKey === colKey;
  return h(
    "th",
    {
      className: "lkb-thSort" + (active ? " lkb-thSortActive" : ""),
      title: title ?? `点击按「${label}」排序`,
      "aria-sort": active ? sortDir === "asc" ? "ascending" : "descending" : "none",
      onClick: () => onToggle(colKey),
      tabIndex: 0,
      onKeyDown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle(colKey);
        }
      }
    },
    h("span", { className: "lkb-thLabel" }, label),
    h("span", { className: "lkb-sortArrow", "aria-hidden": "true" }, active ? sortDir === "asc" ? "▲" : "▼" : "⇅")
  );
}

// src/client/star.js
function StarButton({ code, name, on, confirmText }) {
  return h(
    "button",
    {
      className: "lkb-star",
      "data-on": on ? "true" : "false",
      title: on ? "移出自选" : "加入自选",
      onClick: (e) => {
        e.stopPropagation();
        const proceed = on && confirmText ? lkbConfirm(confirmText) : Promise.resolve(true);
        proceed.then((ok) => {
          if (!ok) return;
          return api(API.watchlist + (on ? "/remove" : "/add"), { method: "POST", body: { code, name } }).then(() => {
            window.dispatchEvent(new Event("leekbox:watchlist-changed"));
          });
        }).catch(notifyFailure(on ? "移出自选" : "加入自选"));
      }
    },
    on ? "★" : "☆"
  );
}

// src/client/watchlist-tab.js
function numOrNull(v) {
  if (v === null || v === void 0) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function positionSummaryNums(rows, quoteOf) {
  let mv = 0;
  let costSum = 0;
  let dayPnl = 0;
  let dayBase = 0;
  let dayRows = 0;
  let pricedRows = 0;
  for (const it of rows) {
    const quote = quoteOf(it.code);
    const px = numOrNull(quote?.price);
    const qty = numOrNull(it.qty);
    if (px === null || qty === null) continue;
    pricedRows += 1;
    mv += px * qty;
    costSum += (numOrNull(it.cost) ?? 0) * qty;
    const prevClose = numOrNull(quote?.prevClose);
    if (prevClose === null || prevClose <= 0) continue;
    dayPnl += (px - prevClose) * qty;
    dayBase += prevClose * qty;
    dayRows += 1;
  }
  const plSum = mv - costSum;
  return {
    pricedRows,
    mv,
    costSum,
    plSum,
    pctSum: costSum > 0 ? plSum / costSum * 100 : null,
    dayPnl,
    dayRows,
    dayPct: dayRows > 0 && dayBase > 0 ? dayPnl / dayBase * 100 : null
  };
}
var SORT_LABELS = {
  name: "名称",
  price: "现价",
  changePct: "涨跌幅",
  qty: "持仓",
  cost: "成本",
  pl: "盈亏",
  prevClose: "昨收",
  open: "今开",
  amount: "成交额",
  turnoverRate: "换手"
};
function downloadBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4e3);
}
function PositionCell({ value, placeholder, onSave }) {
  const [editing, setEditing] = useState2(false);
  const [draft, setDraft] = useState2("");
  const start = (e) => {
    e.stopPropagation();
    setDraft(value === null || value === void 0 ? "" : String(value));
    setEditing(true);
  };
  const commit = () => {
    const raw = draft.trim();
    if (raw === "") {
      setEditing(false);
      onSave(null);
      return;
    }
    const num2 = Number(raw);
    if (!Number.isFinite(num2)) {
      setEditing(false);
      return;
    }
    setEditing(false);
    onSave(num2);
  };
  if (!editing) {
    const empty = value === null || value === void 0 || value === "";
    return h(
      "span",
      { className: "lkb-posCell" + (empty ? " lkb-posEmpty" : ""), title: "点击设置", onClick: start },
      empty ? placeholder : String(value)
    );
  }
  return h("input", {
    className: "lkb-input",
    style: { width: 78, padding: "3px 6px", fontSize: 11 },
    value: draft,
    autoFocus: true,
    placeholder,
    onClick: (e) => e.stopPropagation(),
    onChange: (e) => setDraft(e.target.value),
    onKeyDown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") commit();
      else if (e.key === "Escape") setEditing(false);
    },
    onBlur: commit
  });
}
var ALERT_KIND_LABELS = { above: "价格涨到", below: "价格跌破", pctUp: "涨幅达到", pctDown: "跌幅达到" };
function alertLabel(a) {
  if (a.kind === "above") return `价格涨到 ${fmtPrice(a.price, a.code)}`;
  if (a.kind === "below") return `价格跌破 ${fmtPrice(a.price, a.code)}`;
  if (a.kind === "pctUp") return `涨幅达到 ${fmt(a.pct)}%`;
  return `跌幅达到 ${fmt(a.pct)}%`;
}
function notifyDesktop(title, body) {
  try {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    new Notification(title, { body, tag: "leekbox-alert" });
  } catch {
  }
}
function requestNotifyPermission() {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Promise.resolve(Notification.requestPermission()).catch(() => {
      });
    }
  } catch {
  }
}
function beep() {
  try {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (Ctx === void 0) return;
    const ctx = new Ctx();
    const play = (at) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(1e-3, at);
      gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, at + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.2);
    };
    const t0 = ctx.currentTime;
    play(t0);
    play(t0 + 0.25);
    setTimeout(() => ctx.close().catch(() => {
    }), 900);
  } catch {
  }
}
function AlertForm({ code, name, onDone }) {
  const [kind, setKind] = useState2("above");
  const [val, setVal] = useState2("");
  const [err, setErr] = useState2("");
  const isPrice = kind === "above" || kind === "below";
  const submit = () => {
    const num2 = Number(val.trim());
    if (val.trim() === "" || !Number.isFinite(num2) || num2 <= 0) {
      setErr(isPrice ? "请输入大于 0 的目标价" : "请输入大于 0 的涨跌幅（%）");
      return;
    }
    const body = { code, name, kind };
    if (isPrice) body.price = num2;
    else body.pct = num2;
    api(API.alerts + "/add", { method: "POST", body }).then(() => {
      window.dispatchEvent(new Event("leekbox:alerts-changed"));
      onDone();
    }).catch((e) => setErr(describeError(e)));
  };
  return h(
    "div",
    { className: "lkb-alertForm" },
    h("span", { className: "lkb-name" }, name ?? code),
    h("span", { className: "lkb-code" }, code),
    h(
      "select",
      {
        className: "lkb-input",
        style: { width: 96, padding: "3px 6px", fontSize: 11 },
        value: kind,
        onClick: (e) => e.stopPropagation(),
        onChange: (e) => {
          setKind(e.target.value);
          setErr("");
        }
      },
      Object.entries(ALERT_KIND_LABELS).map(([k, label]) => h("option", { key: k, value: k }, label))
    ),
    h("input", {
      className: "lkb-input",
      style: { width: 90, padding: "3px 6px", fontSize: 11 },
      value: val,
      autoFocus: true,
      placeholder: isPrice ? "目标价" : "涨跌幅%",
      onClick: (e) => e.stopPropagation(),
      onChange: (e) => {
        setVal(e.target.value);
        setErr("");
      },
      onKeyDown: (e) => {
        e.stopPropagation();
        if (e.key === "Enter") submit();
      }
    }),
    h("button", { className: "lkb-btnGhost", onClick: submit }, "确定"),
    h("button", { className: "lkb-btnGhost", onClick: onDone }, "取消"),
    err === "" ? null : h("span", { className: "lkb-status" }, err)
  );
}
function AlertWatcher({ push }) {
  const alertsRef = useRef2([]);
  const notify = push ?? pushToast;
  const load = useCallback2(() => {
    api(API.alerts).then((d) => {
      alertsRef.current = d.alerts ?? [];
    }).catch(() => {
    });
  }, []);
  useEffect2(() => {
    load();
    window.addEventListener("leekbox:alerts-changed", load);
    return () => window.removeEventListener("leekbox:alerts-changed", load);
  }, [load]);
  useTradingInterval(
    () => {
      const list = alertsRef.current;
      if (list.length === 0) return;
      const codes = Array.from(new Set(list.map((a) => a.code)));
      const chunks = [];
      for (let i = 0; i < codes.length; i += 50) chunks.push(codes.slice(i, i + 50).join(","));
      Promise.all(chunks.map((c) => api(API.quote + `?codes=${c}`))).then((parts) => {
        const byCode = new Map(parts.flatMap((p) => p.quotes ?? []).map((q) => [q.code, q]));
        const fired = [];
        for (const a of list) {
          const qt = byCode.get(a.code);
          if (qt === void 0) continue;
          const px = qt.price;
          const pct = qt.changePct;
          const hit = a.kind === "above" ? px !== null && px !== void 0 && px >= a.price : a.kind === "below" ? px !== null && px !== void 0 && px <= a.price : a.kind === "pctUp" ? pct !== null && pct !== void 0 && pct >= a.pct : pct !== null && pct !== void 0 && pct <= -a.pct;
          if (hit) fired.push({ alert: a, quote: qt });
        }
        if (fired.length === 0) return;
        for (const { alert, quote } of fired) {
          api(API.alerts + "/remove", { method: "POST", body: { id: alert.id } }).catch(() => {
          });
          notify(`🔔 ${alertLabel(alert)} —— ${alert.name}(${alert.code}) 现价 ${fmtPrice(quote.price, alert.code)} / ${fmtPct(quote.changePct)}`);
          notifyDesktop(`价格预警：${alert.name}`, `${alertLabel(alert)} · 现价 ${fmtPrice(quote.price, alert.code)}`);
        }
        beep();
        alertsRef.current = alertsRef.current.filter((a) => !fired.some((f) => f.alert.id === a.id));
        window.dispatchEvent(new Event("leekbox:alerts-changed"));
      }).catch(() => {
      });
    },
    15e3,
    []
  );
  return null;
}
function mountAlertWatcher() {
  let root;
  let container;
  let unsubscribe = null;
  let toasts = [];
  const render = () => root?.render(h(ToastStack, { toasts, onDismiss: (id) => {
    toasts = toasts.filter((t) => t.id !== id);
    render();
  } }));
  container = document.createElement("div");
  container.dataset.dshLeekboxAlerts = "";
  container.dataset.dshPlugin = "leekbox";
  document.body.appendChild(container);
  root = (0, import_client.createRoot)(container);
  unsubscribe = onToast((toast) => {
    toasts = [...toasts.slice(-3), toast];
    render();
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== toast.id);
      render();
    }, 1e4);
  });
  root.render(h(AlertWatcher, { push: pushToast }));
  return {
    dispose() {
      unsubscribe?.();
      unsubscribe = null;
      root?.unmount();
      root = void 0;
      container?.remove();
      container = void 0;
    }
  };
}
function WatchlistTab({ onOpen, bump }) {
  const [items, setItems] = useState2([]);
  const [quotes, setQuotes] = useState2([]);
  const [group, setGroup] = useState2("全部");
  const [error, setError] = useState2("");
  const [ioMsg, setIoMsg] = useState2("");
  const [alerts, setAlerts] = useState2([]);
  const [alertForm, setAlertForm] = useState2(null);
  const fileRef = useRef2(null);
  const importMode = useRef2("merge");
  const load = useCallback2(() => {
    api(API.watchlist).then(async (data) => {
      const list = data.watchlist ?? [];
      setItems(list);
      if (list.length === 0) return;
      const codes = list.map((e) => e.code);
      const chunks = [];
      for (let i = 0; i < codes.length; i += 50) chunks.push(codes.slice(i, i + 50).join(","));
      const parts = await Promise.all(chunks.map((c) => api(API.quote + `?codes=${c}`)));
      setQuotes(parts.flatMap((q) => q.quotes ?? []));
      setError("");
    }).catch((e) => setError(describeError(e)));
  }, []);
  useEffect2(() => {
    load();
  }, [load, bump]);
  useTradingInterval(load, 15e3);
  useEffect2(() => {
    if (ioMsg === "") return;
    const timer = setTimeout(() => setIoMsg(""), 8e3);
    return () => clearTimeout(timer);
  }, [ioMsg]);
  const loadAlerts = useCallback2(() => {
    api(API.alerts).then((d) => setAlerts(d.alerts ?? [])).catch(() => {
    });
  }, []);
  useEffect2(() => {
    loadAlerts();
    window.addEventListener("leekbox:alerts-changed", loadAlerts);
    return () => window.removeEventListener("leekbox:alerts-changed", loadAlerts);
  }, [loadAlerts]);
  const removeAlert = (id) => {
    api(API.alerts + "/remove", { method: "POST", body: { id } }).then(() => window.dispatchEvent(new Event("leekbox:alerts-changed"))).catch(notifyFailure("删除预警"));
  };
  const dateStamp = () => {
    const d = /* @__PURE__ */ new Date();
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  };
  const doExport = (format) => {
    fetch(`${API.watchlist}/export?format=${format}`).then((r) => r.ok ? r.blob() : Promise.reject(new Error(`HTTP ${r.status}`))).then((blob) => {
      downloadBlob(`portfolio-watchlist-${dateStamp()}.${format}`, blob);
      setIoMsg(`已导出 ${items.length} 只（${format.toUpperCase()}）`);
    }).catch((e) => setIoMsg(`导出失败：${describeError(e)}`));
  };
  const pickFile = (mode) => {
    const proceed = mode === "replace" && items.length > 0 ? lkbConfirm(`覆盖导入将清空现有 ${items.length} 只自选股，改用文件中的列表。确定继续吗？`) : Promise.resolve(true);
    proceed.then((ok) => {
      if (!ok) return;
      importMode.current = mode;
      fileRef.current?.click();
    });
  };
  const onImportFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      api(`${API.watchlist}/import`, {
        method: "POST",
        body: { content: String(reader.result ?? ""), mode: importMode.current }
      }).then((d) => {
        const bad = (d.invalid ?? []).length;
        const base = d.mode === "replace" ? `覆盖导入完成：${d.replaced ?? 0} 只` : `导入完成：新增 ${d.added ?? 0}，跳过重复 ${d.skipped ?? 0}`;
        setIoMsg(bad > 0 ? `${base}，无效 ${bad}` : base);
        load();
      }).catch((err) => setIoMsg(`导入失败：${err.message}`));
    };
    reader.onerror = () => setIoMsg("导入失败：文件读取失败");
    reader.readAsText(file, "utf8");
  };
  const groups = ["全部", ...Array.from(new Set(items.map((e) => e.group || "默认")))];
  const filtered = group === "全部" ? items : items.filter((e) => (e.group || "默认") === group);
  const byCode = new Map(quotes.map((q) => [q.code, q]));
  const sortGetters = {
    name: (it) => byCode.get(it.code)?.name || it.name || it.code,
    price: (it) => numOrNull(byCode.get(it.code)?.price),
    changePct: (it) => numOrNull(byCode.get(it.code)?.changePct),
    qty: (it) => numOrNull(it.qty),
    cost: (it) => numOrNull(it.cost),
    // 盈亏 = (现价 - 成本) × 股数；缺任一项即 null
    pl: (it) => {
      const px = numOrNull(byCode.get(it.code)?.price);
      const cost = numOrNull(it.cost);
      const qty = numOrNull(it.qty);
      return px === null || cost === null || qty === null ? null : (px - cost) * qty;
    },
    prevClose: (it) => numOrNull(byCode.get(it.code)?.prevClose),
    open: (it) => numOrNull(byCode.get(it.code)?.open),
    amount: (it) => numOrNull(byCode.get(it.code)?.amount),
    turnoverRate: (it) => numOrNull(byCode.get(it.code)?.turnoverRate)
  };
  const commitOrder = useCallback2(
    (subsetCodes) => {
      const merged = mergeSubsetOrder(items, subsetCodes);
      return api(API.watchlistReorder, { method: "POST", body: { codes: merged } }).then((d) => {
        if (Array.isArray(d?.watchlist)) setItems(d.watchlist);
      }).catch((e) => {
        setIoMsg(`保存排序失败：${describeError(e)}`);
        throw e;
      });
    },
    [items]
  );
  const table = useTableSort(filtered, sortGetters, commitOrder);
  const shown = table.sorted;
  const savePosition = (it, patch) => {
    api(API.watchlist + "/add", { method: "POST", body: { code: it.code, ...patch } }).then((d) => {
      const entry = (d.watchlist ?? []).find((e) => e.code === it.code);
      setItems((prev) => prev.map((x) => x.code === it.code ? { ...x, qty: entry?.qty, cost: entry?.cost } : x));
    }).catch((e) => setIoMsg(describeError(e)));
  };
  const posRows = shown.filter((it) => Number(it.qty) > 0 && Number(it.cost) > 0);
  let posSummary = null;
  if (posRows.length > 0) {
    const { mv, costSum, plSum, pctSum, dayPnl, dayPct, dayRows } = positionSummaryNums(posRows, (code) => byCode.get(code));
    const dayTip = dayRows === 0 ? "还没有昨收价，算不出今日参考盈亏" : dayRows < posRows.length ? `按已拿到昨收价的 ${dayRows}/${posRows.length} 只计算（其余暂缺昨收）` : "按现价与昨收价计算：Σ(现价−昨收)×股数，未扣手续费";
    posSummary = h(
      "div",
      { className: "lkb-posSummary" },
      h("span", { className: "lkb-posTag" }, `持仓 ${posRows.length} 只`),
      h("span", null, "市值 ", h("b", null, fmtAmount(mv))),
      h("span", null, "成本 ", h("b", null, fmtAmount(costSum))),
      h("span", null, "浮动盈亏 ", h("b", { className: trend(plSum) }, fmtSign(plSum))),
      pctSum !== null ? h("span", null, "收益率 ", h("b", { className: trend(pctSum) }, fmtPct(pctSum))) : null,
      h(
        "span",
        { title: dayTip },
        "今日参考盈亏 ",
        dayRows === 0 ? h("b", { className: "lkb-posEmpty" }, "—") : h("b", { className: trend(dayPnl) }, fmtSign(dayPnl)),
        dayRows === 0 || dayPct === null ? null : h("b", { className: trend(dayPct) }, `　${fmtPct(dayPct)}`)
      )
    );
  }
  const alertsCard = alerts.length === 0 && alertForm === null ? null : h(
    "div",
    { className: "lkb-alertCard" },
    h(
      "div",
      { className: "lkb-alertHead" },
      h("span", { className: "lkb-alertTitle" }, "🔔 价格预警"),
      h("span", { className: "lkb-code" }, `交易时段自动盯盘 · 触发后弹窗提醒并移除 · ${alerts.length} 条`)
    ),
    alertForm === null ? null : h(AlertForm, { code: alertForm.code, name: alertForm.name, onDone: () => setAlertForm(null) }),
    alerts.length === 0 ? h("div", { className: "lkb-alertEmpty" }, "暂无预警。点击表格行内 🔔 为自选股设置目标价或涨跌幅提醒。") : h(
      "div",
      { className: "lkb-alertList" },
      alerts.map(
        (a) => h(
          "div",
          { key: a.id, className: "lkb-alertItem" },
          h("span", { className: "lkb-name" }, a.name),
          h("span", { className: "lkb-code" }, a.code),
          h("span", { className: "lkb-alertCond" }, alertLabel(a)),
          h("button", { className: "lkb-star", title: "删除该预警", onClick: () => removeAlert(a.id) }, "✕")
        )
      )
    )
  );
  const ioRow = h(
    "div",
    { className: "lkb-chipRow", style: { justifyContent: "space-between", alignItems: "center" } },
    h(
      "div",
      { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" } },
      h("button", { className: "lkb-chip", title: "从 JSON / CSV / TXT 导入，与现有自选合并（跳过重复）", onClick: () => pickFile("merge") }, "📥 导入"),
      h("button", { className: "lkb-chip", title: "用文件中的列表替换现有自选（会先确认）", onClick: () => pickFile("replace") }, "覆盖导入"),
      h("button", { className: "lkb-chip", title: "导出为 JSON 备份（含分组，可再次导入）", onClick: () => doExport("json") }, "导出 JSON"),
      h("button", { className: "lkb-chip", title: "导出为 CSV（Excel / WPS 可直接打开）", onClick: () => doExport("csv") }, "导出 CSV")
    ),
    ioMsg === "" ? null : h("span", { className: "lkb-status" }, ioMsg)
  );
  const fileInput = h("input", {
    ref: fileRef,
    type: "file",
    accept: ".json,.csv,.txt,application/json,text/csv,text/plain",
    style: { display: "none" },
    onChange: onImportFile
  });
  if (error !== "") return h("div", { className: "lkb-error" }, error);
  if (items.length === 0)
    return h(
      "div",
      null,
      ioRow,
      fileInput,
      // 预警独立于自选存储:自选清空后残留的预警仍会触发,这里也要可见可删。
      alertsCard,
      h("div", { className: "lkb-empty" }, "自选股为空。去「行情」搜索或从榜单点击 ☆ 添加，也可以直接点击「导入」从文件恢复。")
    );
  return h(
    "div",
    null,
    ioRow,
    fileInput,
    h(
      "div",
      { className: "lkb-chipRow" },
      groups.map((g) => h("button", { key: g, className: "lkb-chip", "data-active": group === g ? "true" : "false", onClick: () => setGroup(g) }, g, h("span", { className: "lkb-code", style: { marginLeft: 4 } }, g === "全部" ? items.length : items.filter((e) => (e.group || "默认") === g).length)))
    ),
    posSummary,
    alertsCard,
    // 排序提示：按列排序时说明拖拽已禁用（否则用户拖了没反应会以为坏了）。
    h(
      "div",
      { className: "lkb-sortHint" },
      table.sortKey === null ? "点表头可按列排序；按住行拖动可自定义顺序" : `当前按「${SORT_LABELS[table.sortKey] ?? table.sortKey}」${table.sortDir === "asc" ? "升序" : "降序"}排列，拖拽自定义顺序已暂停；再点表头可取消排序`
    ),
    h(
      "table",
      null,
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h(SortableTh, { label: "名称", colKey: "name", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h(SortableTh, { label: "现价", colKey: "price", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h(SortableTh, { label: "涨跌幅", colKey: "changePct", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h(SortableTh, { label: "持仓", colKey: "qty", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按持仓数量排序；点单元格可设置持仓（股）" }),
          h(SortableTh, { label: "成本", colKey: "cost", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按成本价排序；点单元格可设置成本" }),
          h(SortableTh, { label: "盈亏", colKey: "pl", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按浮动盈亏排序（按现价与成本实时计算）" }),
          h(SortableTh, { label: "昨收", colKey: "prevClose", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按昨收价排序（涨跌幅的计算基准）" }),
          h(SortableTh, { label: "今开", colKey: "open", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h("th", null, "最高/最低"),
          h(SortableTh, { label: "成交额", colKey: "amount", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h(SortableTh, { label: "换手", colKey: "turnoverRate", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
          h("th", null, "")
        )
      ),
      h(
        "tbody",
        null,
        shown.map((it, rowIndex) => {
          const q = byCode.get(it.code);
          const hasPos = Number(it.qty) > 0 && Number(it.cost) > 0;
          const px = q?.price;
          const pl = hasPos && px !== null && px !== void 0 && Number.isFinite(px) ? (px - Number(it.cost)) * Number(it.qty) : null;
          const plPct = hasPos && pl !== null ? pl / (Number(it.cost) * Number(it.qty)) * 100 : null;
          return h(
            "tr",
            {
              key: it.code,
              onClick: (e) => openOnRow(e, onOpen, it.code, it.name),
              ...rowHover({ code: it.code, name: q?.name || it.name }),
              // 拖拽排序（按列排序时 table.dragProps 返回 {}，即自动禁用）
              ...table.dragProps(rowIndex),
              "data-dragging": table.dragging === rowIndex ? "true" : void 0,
              "data-dragover": table.overIndex === rowIndex ? "true" : void 0
            },
            h("td", null, h("span", { className: "lkb-name" }, q?.name || it.name), h("span", { className: "lkb-code" }, it.code)),
            h("td", { className: trend(q?.change) }, fmtPrice(q?.price, it.code)),
            h("td", { className: trend(q?.change) }, fmtPct(q?.changePct)),
            h(
              "td",
              { onClick: (e) => e.stopPropagation() },
              h(PositionCell, { value: it.qty, placeholder: "+股数", onSave: (v) => savePosition(it, { qty: v }) })
            ),
            h(
              "td",
              { onClick: (e) => e.stopPropagation() },
              h(PositionCell, { value: it.cost, placeholder: "+成本", onSave: (v) => savePosition(it, { cost: v }) })
            ),
            h(
              "td",
              { className: trend(pl) },
              pl === null ? "—" : h("span", null, fmtSign(pl), " ", h("span", { className: "lkb-code" }, fmtPct(plPct)))
            ),
            h("td", null, fmtPrice(q?.prevClose, it.code)),
            h("td", null, fmtPrice(q?.open, it.code)),
            h("td", null, fmtPrice(q?.high, it.code), " / ", fmtPrice(q?.low, it.code)),
            h("td", null, q?.amount === null || q?.amount === void 0 ? "—" : fmtAmount((q.amount ?? 0) * 1e4)),
            h("td", null, q?.turnoverRate === null || q?.turnoverRate === void 0 ? "—" : fmt(q?.turnoverRate) + "%"),
            h(
              "td",
              null,
              h(
                "select",
                {
                  className: "lkb-input",
                  style: { width: 76, padding: "3px 6px", fontSize: 11 },
                  value: it.group || "默认",
                  // Stop the click here so the row's open-detail handler never sees it.
                  onClick: (e) => e.stopPropagation(),
                  onChange: (e) => {
                    const g = e.target.value;
                    api(API.watchlist + "/add", { method: "POST", body: { code: it.code, group: g } }).then(() => {
                      setItems((prev) => prev.map((x) => x.code === it.code ? { ...x, group: g } : x));
                    }).catch(notifyFailure("修改分组"));
                  }
                },
                ["默认", "短线", "长线", "观察"].map((g) => h("option", { key: g, value: g }, g))
              ),
              h("button", {
                className: "lkb-star",
                title: "设置价格预警",
                onClick: (e) => {
                  e.stopPropagation();
                  requestNotifyPermission();
                  setAlertForm({ code: it.code, name: q?.name || it.name });
                }
              }, "🔔"),
              h(StarButton, { code: it.code, name: it.name, on: true, confirmText: `确定将 ${it.name}（${it.code}）移出自选吗？` })
            )
          );
        })
      )
    )
  );
}

// src/client/sentiment.js
var SENTI_TIERS = [
  { min: 80, label: "沸腾", icon: "🌋", fg: "#e03131", desc: "赚钱效应极致,情绪高潮后警惕退潮" },
  { min: 60, label: "偏热", icon: "🔥", fg: "#e8681a", desc: "做多氛围偏强,短线情绪活跃" },
  { min: 40, label: "中性", icon: "😐", fg: "#d9a406", desc: "多空均衡,资金观望" },
  { min: 20, label: "低迷", icon: "🌧️", fg: "#7cb342", desc: "亏钱效应显现,谨慎追高" },
  { min: 0, label: "冰点", icon: "❄️", fg: "#0f9d6e", desc: "情绪冰点,往往孕育反转" }
];
function sentiTier(score) {
  return SENTI_TIERS.find((t) => score >= t.min) ?? SENTI_TIERS[SENTI_TIERS.length - 1];
}
var thermoMap = (v, lo, hi) => Math.min(100, Math.max(0, (v - lo) / (hi - lo) * 100));
function sentiScore(s) {
  if (s === null || s === void 0 || typeof s !== "object") return null;
  const num2 = (v) => {
    const n = Number(v);
    return v === null || v === void 0 || v === "" || !Number.isFinite(n) ? null : n;
  };
  const up = num2(s.up);
  const down = num2(s.down);
  const limitUp = num2(s.limitUp);
  const broken = num2(s.broken);
  const maxBoard = num2(s.maxBoard);
  const parts = [];
  if (up !== null && down !== null && up + down > 0) parts.push([thermoMap(up / (up + down), 0.3, 0.7), 0.4]);
  if (limitUp !== null) parts.push([thermoMap(limitUp, 10, 110), 0.25]);
  if (limitUp !== null && broken !== null && limitUp + broken > 0) parts.push([thermoMap(limitUp / (limitUp + broken), 0.35, 0.9), 0.2]);
  if (maxBoard !== null && maxBoard > 0) parts.push([thermoMap(maxBoard, 1, 8), 0.15]);
  if (parts.length === 0) return null;
  const w = parts.reduce((acc, p) => acc + p[1], 0);
  return Math.round(parts.reduce((acc, p) => acc + p[0] * p[1], 0) / w);
}
function SentimentCard() {
  const [senti, setSenti] = useState2(null);
  const load = useCallback2(() => {
    api(API.sentiment).then((d) => {
      setSenti(d);
      try {
        localStorage.setItem("leekbox.sentiment", JSON.stringify(d));
      } catch {
      }
    }).catch(() => {
    });
  }, []);
  useEffect2(() => {
    try {
      const raw = localStorage.getItem("leekbox.sentiment");
      if (raw !== null) {
        const cached = JSON.parse(raw);
        if (cached && typeof cached === "object") setSenti(cached);
      }
    } catch {
    }
    load();
  }, [load]);
  useTradingInterval(load, 6e4);
  const num2 = (v) => v === null || v === void 0 || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
  const up = num2(senti?.up);
  const down = num2(senti?.down);
  const limitUp = num2(senti?.limitUp);
  const limitDown = num2(senti?.limitDown);
  const broken = num2(senti?.broken);
  const maxBoard = num2(senti?.maxBoard);
  const sealRate = limitUp !== null && broken !== null && limitUp + broken > 0 ? Math.round(limitUp / (limitUp + broken) * 100) : null;
  const score = sentiScore(senti);
  const tier = score === null ? null : sentiTier(score);
  const tierVars = tier === null ? null : { "--lkb-tier-fg": tier.fg, "--lkb-tier-bg": tier.fg + "14" };
  const dash = "—";
  const GX = 100;
  const GY = 94;
  const GR = 74;
  const segPath = (i) => {
    const a0 = (180 - i * 36 + 1.6) * Math.PI / 180;
    const a1 = (180 - (i + 1) * 36 - 1.6) * Math.PI / 180;
    const x0 = (GX + GR * Math.cos(a0)).toFixed(2);
    const y0 = (GY - GR * Math.sin(a0)).toFixed(2);
    const x1 = (GX + GR * Math.cos(a1)).toFixed(2);
    const y1 = (GY - GR * Math.sin(a1)).toFixed(2);
    return `M ${x0} ${y0} A ${GR} ${GR} 0 0 1 ${x1} ${y1}`;
  };
  const activeSeg = score === null ? -1 : score >= 80 ? 4 : score >= 60 ? 3 : score >= 40 ? 2 : score >= 20 ? 1 : 0;
  const fmtInt = (v) => v === null ? dash : Number(v).toLocaleString("en-US");
  const pairValue = (a, b, clsA, clsB) => h(
    "span",
    { className: "lkb-tValue" },
    h("b", { className: a !== null ? clsA : "" }, fmtInt(a)),
    h("i", null, "/"),
    h("b", { className: b !== null ? clsB : "" }, fmtInt(b))
  );
  const breadthBar = up !== null && down !== null && up + down > 0 ? Math.round(up / (up + down) * 1e3) / 10 : void 0;
  const degraded = senti !== null && typeof senti.source === "string" && senti.source !== "snapshot";
  const cell = (label, valueNode, opts = {}) => h(
    "div",
    { className: "lkb-tStat", title: opts.title ?? label },
    h("span", { className: "lkb-tLabel" }, label),
    valueNode,
    opts.bar === void 0 ? null : h("div", { className: "lkb-tBar" }, h("div", { className: "lkb-tBarUp", style: { width: opts.bar + "%" } }))
  );
  return h(
    "div",
    null,
    h(
      "div",
      { className: "lkb-thermo", style: tierVars },
      h(
        "div",
        { className: "lkb-gauge" },
        h(
          "svg",
          { viewBox: "0 0 200 112", style: { width: 196, display: "block" } },
          [0, 1, 2, 3, 4].map(
            (i) => h("path", {
              key: "seg" + i,
              d: segPath(i),
              fill: "none",
              stroke: SENTI_TIERS[4 - i].fg,
              strokeWidth: activeSeg === i ? 11 : 8,
              opacity: score === null ? 0.28 : activeSeg === i ? 1 : 0.26,
              strokeLinecap: "butt",
              style: { transition: "opacity .3s, stroke-width .3s" }
            })
          ),
          h(
            "g",
            {
              style: {
                transform: `rotate(${(score ?? 0) * 1.8}deg)`,
                transformOrigin: `${GX}px ${GY}px`,
                transition: "transform .8s cubic-bezier(.22,1,.36,1), opacity .3s",
                opacity: score === null ? 0 : 1
              }
            },
            h("circle", { cx: GX - GR, cy: GY, r: 5.5, fill: tier !== null ? tier.fg : "#adb5bd", stroke: "var(--dsw-alias-bg-base,#fff)", strokeWidth: 2 })
          ),
          h("text", { x: GX - GR, y: GY + 13, textAnchor: "middle", fontSize: 8.5, fill: "var(--dsw-alias-label-tertiary,#a2a7b3)" }, "0"),
          h("text", { x: GX + GR, y: GY + 13, textAnchor: "middle", fontSize: 8.5, fill: "var(--dsw-alias-label-tertiary,#a2a7b3)" }, "100")
        ),
        h(
          "div",
          { className: "lkb-gaugeScore" },
          h("span", { className: "lkb-gaugeVal" }, score === null ? dash : score + "°"),
          tier === null ? h("span", { className: "lkb-gaugeTier" }, "数据获取中…") : h("span", { className: "lkb-gaugeTier", title: tier.desc }, tier.icon + " " + tier.label)
        )
      ),
      h(
        "div",
        { className: "lkb-thermoStats" },
        cell(
          "上涨 / 下跌",
          pairValue(up, down, "lkb-up", "lkb-down"),
          {
            bar: breadthBar,
            title: `上涨 ${up ?? dash} 家 / 下跌 ${down ?? dash} 家（沪深京全部 A 股，含 ST，不含停牌）`
          }
        ),
        cell("涨停 / 跌停", pairValue(limitUp, limitDown, "lkb-up", "lkb-down"), {
          title: `涨停 ${limitUp ?? dash} 家 / 跌停 ${limitDown ?? dash} 家（含 ST、含北交所，口径同同花顺 A股市场页）`
        }),
        cell("炸板", h("span", { className: "lkb-tValue" }, fmtInt(broken)), { title: "炸板:曾触及涨停后回落的家数" }),
        cell(
          "封板率",
          h("span", { className: "lkb-tValue" }, h("b", { className: sealRate === null ? "" : sealRate >= 70 ? "lkb-up" : sealRate < 50 ? "lkb-down" : "" }, sealRate === null ? dash : sealRate + "%")),
          { title: "封板率 = 涨停 / (涨停 + 炸板)" }
        ),
        cell("最高板", h("span", { className: "lkb-tValue" }, maxBoard !== null && maxBoard > 0 ? maxBoard + "板" : dash), { title: "当日最高连板数" })
      ),
      degraded ? h(
        "div",
        { className: "lkb-status", style: { padding: "2px 8px 0", fontSize: 10 } },
        "数据源降级：当前口径不含 ST / 北交所，家数可能偏少"
      ) : null
    )
  );
}

// src/client/indices-tab.js
function IndicesTab({ onOpen }) {
  const [indices, setIndices] = useState2([]);
  const [error, setError] = useState2("");
  const [ts, setTs] = useState2("");
  const [loading, setLoading] = useState2(true);
  const load = useCallback2(() => {
    api(API.indices).then((data) => {
      setIndices(data.indices ?? []);
      setTs(nowTime());
      setError("");
    }).catch((e) => setError(describeError(e))).finally(() => setLoading(false));
  }, []);
  useEffect2(() => {
    load();
  }, [load]);
  useTradingInterval(load, 3e4);
  const mkt = marketOpenLabel();
  return h(
    "div",
    null,
    h("div", { className: "lkb-status" }, h("span", null, `更新于 ${ts}`), h("span", null, mkt.label)),
    error === "" ? null : h("div", { className: "lkb-error" }, error),
    h(
      "div",
      { className: "lkb-grid" },
      loading && indices.length === 0 ? Array.from(
        { length: 4 },
        (_, i) => h("div", { className: "lkb-indexCard lkb-indexCardSkel", key: `skel-${i}` })
      ) : indices.map((q) => {
        const dir = q.change > 0 ? "up" : q.change < 0 ? "down" : "flat";
        const dirColor = dir === "up" ? "#e03131" : dir === "down" ? "#0f9d6e" : "#ced4da";
        const arrow = dir === "up" ? "▲" : dir === "down" ? "▼" : "—";
        return h(
          "div",
          { className: "lkb-indexCard", key: q.code, style: { "--lkb-dir": dirColor }, onClick: (e) => openOnRow(e, onOpen, q.code, q.name), ...rowHover({ code: q.code, name: q.name, isIndex: true }) },
          h(
            "div",
            { className: "lkb-indexName" },
            q.name,
            h("span", { className: "lkb-tag" }, cnMarket(q.market) + q.code.slice(2))
          ),
          h("div", { className: "lkb-indexValue " + trend(q.change) }, fmtPrice(q.price, q.code)),
          h(
            "div",
            { className: "lkb-indexChange " + trend(q.change) },
            h("span", { className: "lkb-indexArrow" }, arrow),
            fmtPct(q.changePct),
            h("span", { className: "lkb-code", style: { marginLeft: 2 } }, fmtPriceSign(q.change, q.code))
          ),
          h(
            "div",
            { className: "lkb-indexMeta" },
            h("span", null, `高 ${fmtPrice(q.high, q.code)}`),
            h("span", null, `低 ${fmtPrice(q.low, q.code)}`),
            h("span", null, `振幅 ${fmt(q.amplitude)}%`)
          )
        );
      })
    ),
    h("div", { className: "lkb-status", style: { marginTop: 10 } }, "点击指数卡片查看详情（K线 · 前复权）"),
    h(SentimentCard, null)
  );
}

// src/client/market-tab.js
function todayDateStr(now = /* @__PURE__ */ new Date()) {
  const p = (v) => String(v).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
var RANK_CHOICES = [
  { key: "changepercent", label: "涨幅榜", order: "desc" },
  { key: "changepercent", label: "跌幅榜", order: "asc" },
  { key: "amount", label: "成交额榜", order: "desc" },
  { key: "turnoverratio", label: "换手率榜", order: "desc" },
  { key: "netflow", label: "主力净流入", order: "desc" }
];
var BOARD_MODES = [
  { key: "stocks", label: "📈 股票榜" },
  { key: "sector", label: "🗂 板块榜" },
  { key: "longhu", label: "🐉 龙虎榜" }
];
var POOL_CHOICES = [
  { key: "hs_a", label: "沪深A股" },
  { key: "main", label: "主板" },
  { key: "non_main", label: "非主板" },
  { key: "etf", label: "ETF/场内基金" },
  { key: "cb", label: "可转债" },
  { key: "lof", label: "LOF" }
];
var SEARCH_TYPE_META = {
  stock: { label: "股票", cls: "t-stock" },
  etf: { label: "ETF", cls: "t-etf" },
  cb: { label: "转债", cls: "t-cb" },
  lof: { label: "LOF", cls: "t-lof" },
  fund: { label: "基金", cls: "t-lof" }
};
function SearchResultsCard({ hits, loading, error, source, kw, watchSet, onOpen, onOpenFund, onClear }) {
  return h(
    "div",
    {
      className: "lkb-srCard",
      // Keep focus in the input on mousedown: if focus left now, the
      // onBlur-close would unmount the card before the click lands.
      onMouseDown: (e) => e.preventDefault()
    },
    h(
      "div",
      { className: "lkb-srMeta" },
      h("span", { className: "lkb-srQuery" }, "“", kw, "”"),
      loading ? h("span", { className: "lkb-srNote" }, h("span", { className: "lkb-spinner" }), " 搜索中…") : hits.length > 0 ? h("span", { className: "lkb-srNote" }, `${hits.length} 个结果`, source === "smartbox" ? " · 拼音匹配" : "") : h("span", { className: "lkb-srNote" }, error ? "搜索失败，请重试" : "无匹配结果"),
      hits.length > 0 && !loading ? h("span", { style: { marginLeft: "auto" } }, h("button", { className: "lkb-srClear", onClick: onClear }, "清空")) : null
    ),
    loading && hits.length === 0 ? h("div", { className: "lkb-srSkeletons" }, Array.from({ length: 5 }, (_, i) => h("div", { key: i, className: "lkb-srSkeleton" }))) : null,
    !loading && error ? h("div", { className: "lkb-srEmpty" }, "⚠ 搜索服务暂时不可用，稍后再试") : null,
    !loading && !error && hits.length === 0 ? h("div", { className: "lkb-srEmpty" }, "没有找到匹配的股票 / ETF / 可转债 / 基金。试试代码、名称关键字或拼音首字母（如 600519、gzmt、005827）") : null,
    hits.length > 0 ? h(
      "div",
      { className: "lkb-srList" },
      hits.map((s) => {
        const tm = SEARCH_TYPE_META[s.type] ?? SEARCH_TYPE_META.fund;
        const up = s.changePct !== null && s.changePct !== void 0 && Number.isFinite(Number(s.changePct)) ? trend(Number(s.changePct)) : "";
        return h(
          "div",
          {
            key: s.quoteId || s.code,
            className: "lkb-srItem",
            onClick: (e) => openOnRow(e, s.fund === true ? onOpenFund : onOpen, s.code, s.name)
          },
          h("span", { className: "lkb-srBadge " + tm.cls }, tm.label),
          h(
            "span",
            { className: "lkb-srId" },
            h("span", { className: "lkb-name" }, s.name),
            h("span", { className: "lkb-code" }, cnMarket(s.market) + " " + s.code)
          ),
          h(
            "span",
            { className: "lkb-srQuote " + up },
            // No quote data (server cold-start / feed miss): show
            // nothing rather than "— —" placeholder dashes.
            s.price === null || s.price === void 0 ? null : h("span", { className: "lkb-srPrice" }, fmtPrice(s.price, s.code)),
            s.changePct === null || s.changePct === void 0 || !Number.isFinite(Number(s.changePct)) ? null : h("span", { className: "lkb-srPct" }, fmtPct(s.changePct))
          ),
          h("span", { className: "lkb-srStar" }, h(StarButton, { code: s.code, name: s.name, on: isWatched(watchSet, s.code), confirmText: `确定将 ${s.name}（${s.code}）移出自选吗？` }))
        );
      })
    ) : null
  );
}
function MarketTab({ onOpen, onOpenFund, watchCodes }) {
  const [kw, setKw] = useState2("");
  const [hits, setHits] = useState2([]);
  const [searchOpen, setSearchOpen] = useState2(false);
  const [searchLoading, setSearchLoading] = useState2(false);
  const [searchSource, setSearchSource] = useState2("");
  const [searchError, setSearchError] = useState2(false);
  const [rankKey, setRankKey] = useState2(0);
  const [page, setPage] = useState2(1);
  const [pageSize, setPageSize] = useState2(30);
  const [total, setTotal] = useState2(0);
  const [rows, setRows] = useState2([]);
  const [loading, setLoading] = useState2(false);
  const [error, setError] = useState2("");
  const [mode, setMode] = useState2("stocks");
  const [pool, setPool] = useState2("hs_a");
  const [showZt, setShowZt] = useState2(false);
  const [ztBoard, setZtBoard] = useState2(null);
  const [sectorType, setSectorType] = useState2("industry");
  const [sectorSort, setSectorSort] = useState2("f3");
  const [sectorPage, setSectorPage] = useState2(1);
  const [sectorPageSize, setSectorPageSize] = useState2(30);
  const [sectorRows, setSectorRows] = useState2([]);
  const [sectorTotal, setSectorTotal] = useState2(0);
  const [sectorLoading, setSectorLoading] = useState2(false);
  const [lhRows, setLhRows] = useState2([]);
  const [lhTotal, setLhTotal] = useState2(0);
  const [lhDate, setLhDate] = useState2("");
  const [lhQuery, setLhQuery] = useState2("");
  const [lhLoading, setLhLoading] = useState2(false);
  const [sentiment, setSentiment] = useState2(null);
  const debounceRef = useRef2(null);
  const searchSeq = useRef2(0);
  const rankSeq = useRef2(0);
  const sectorSeq = useRef2(0);
  const longhuSeq = useRef2(0);
  const watchSet = new Set(watchCodes ?? []);
  useEffect2(() => {
    clearTimeout(debounceRef.current);
    const k = kw.trim();
    if (k === "") {
      setHits([]);
      setSearchLoading(false);
      setSearchError(false);
      return;
    }
    const seq = ++searchSeq.current;
    setSearchLoading(true);
    setSearchError(false);
    debounceRef.current = setTimeout(() => {
      Promise.allSettled([
        api(API.search + `?kw=${encodeURIComponent(k)}&count=20`),
        api(API.otcFundSearch + `?q=${encodeURIComponent(k)}`)
      ]).then(([stock, fund]) => {
        if (seq !== searchSeq.current) return;
        const stockHits = stock.status === "fulfilled" ? stock.value?.hits ?? [] : [];
        const fundHits = fund.status === "fulfilled" ? fund.value?.results ?? [] : [];
        const seen = new Set(stockHits.map((s) => s.code));
        const merged = stockHits.concat(fundHits.filter((f) => !seen.has(f.code)).map((f) => ({ ...f, type: "fund", fund: true })));
        setHits(merged);
        setSearchSource(stock.status === "fulfilled" ? stock.value.source ?? "" : "");
        setSearchError(stock.status === "rejected" && fund.status === "rejected");
      }).finally(() => {
        if (seq !== searchSeq.current) return;
        setSearchLoading(false);
      });
    }, 120);
    return () => clearTimeout(debounceRef.current);
  }, [kw]);
  const loadRank = useCallback2(() => {
    const seq = ++rankSeq.current;
    const choice = RANK_CHOICES[rankKey];
    setLoading(true);
    api(API.rank + `?sort=${choice.key}&order=${choice.order}&page=${page}&size=${pageSize}&node=${pool}`).then((data) => {
      if (seq !== rankSeq.current) return;
      setRows(data.rows ?? []);
      setTotal(data.total ?? 0);
      setError("");
    }).catch((e) => {
      if (seq !== rankSeq.current) return;
      setError(describeError(e));
    }).finally(() => {
      if (seq !== rankSeq.current) return;
      setLoading(false);
    });
  }, [rankKey, page, pageSize, pool]);
  useEffect2(() => {
    loadRank();
  }, [loadRank]);
  const loadSector = useCallback2(() => {
    const seq = ++sectorSeq.current;
    setSectorLoading(true);
    api(API.sector + `?type=${sectorType}&sort=${sectorSort}&order=desc&page=${sectorPage}&size=${sectorPageSize}`).then((data) => {
      if (seq !== sectorSeq.current) return;
      setSectorRows(data.rows ?? []);
      setSectorTotal(data.total ?? 0);
    }).catch((e) => {
      if (seq !== sectorSeq.current) return;
      setError(describeError(e));
    }).finally(() => {
      if (seq !== sectorSeq.current) return;
      setSectorLoading(false);
    });
  }, [sectorType, sectorSort, sectorPage, sectorPageSize]);
  useEffect2(() => {
    if (mode === "sector") loadSector();
  }, [mode, loadSector]);
  const loadLonghu = useCallback2(() => {
    const seq = ++longhuSeq.current;
    setLhLoading(true);
    api(API.longhu + `?date=${encodeURIComponent(lhQuery)}&page=1&size=30`).then((data) => {
      if (seq !== longhuSeq.current) return;
      setLhRows(data.rows ?? []);
      setLhTotal(data.total ?? 0);
      setLhDate(data.date ?? "");
    }).catch((e) => {
      if (seq !== longhuSeq.current) return;
      setError(describeError(e));
      setLhRows([]);
      setLhTotal(0);
      setLhDate("");
    }).finally(() => {
      if (seq !== longhuSeq.current) return;
      setLhLoading(false);
    });
  }, [lhQuery]);
  useEffect2(() => {
    if (mode === "longhu") loadLonghu();
  }, [mode, loadLonghu]);
  const loadSentiment = useCallback2(() => {
    api(API.sentiment).then((d) => {
      setSentiment(d);
      try {
        localStorage.setItem("leekbox.sentiment", JSON.stringify(d));
      } catch {
      }
    }).catch(() => {
    });
  }, []);
  useEffect2(() => {
    try {
      const raw = localStorage.getItem("leekbox.sentiment");
      if (raw !== null) {
        const cached = JSON.parse(raw);
        if (cached && typeof cached === "object") setSentiment(cached);
      }
    } catch {
    }
    loadSentiment();
  }, [loadSentiment]);
  useTradingInterval(() => {
    if (mode === "sector") loadSector();
    else if (mode === "longhu") loadLonghu();
    else loadRank();
    loadSentiment();
  }, 6e4);
  return h(
    "div",
    null,
    h(
      "div",
      { className: "lkb-stickyTop" },
      h(
        "div",
        { className: "lkb-searchWrap" },
        h(
          "div",
          { className: "lkb-searchRow" },
          h("span", { className: "lkb-searchGlass" }, "🔍"),
          h("input", { className: "lkb-input lkb-searchInput", placeholder: "搜索股票/ETF/转债：代码、名称或拼音首字母，如 600519、茅台、gzmt、510300", value: kw, onChange: (e) => {
            setKw(e.target.value);
            setSearchOpen(true);
          }, onFocus: () => {
            if (kw.trim() !== "") setSearchOpen(true);
          }, onKeyDown: (e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              if (kw !== "") {
                setKw("");
              } else {
                setSearchOpen(false);
                e.target.blur();
              }
            } else if (e.key === "Enter" && !e.nativeEvent.isComposing && hits.length > 0) {
              setSearchOpen(false);
              onOpen(hits[0].code, hits[0].name);
            }
          }, onBlur: (e) => {
            const wrap = e.currentTarget.closest(".lkb-searchWrap");
            if (wrap === null || !wrap.contains(e.relatedTarget)) setSearchOpen(false);
          } }),
          kw !== "" ? h("button", { className: "lkb-searchClear", title: "清空", onClick: () => setKw("") }, "✕") : null
        ),
        searchOpen && kw.trim() !== "" ? h(SearchResultsCard, {
          hits,
          loading: searchLoading,
          error: searchError,
          source: searchSource,
          kw: kw.trim(),
          watchSet,
          onOpen: (code, name) => {
            setSearchOpen(false);
            onOpen(code, name);
          },
          onOpenFund: (code, name) => {
            setSearchOpen(false);
            onOpenFund(code, name);
          },
          onClear: () => setKw("")
        }) : null
      ),
      h(
        "div",
        { className: "lkb-headRow" },
        h(
          "div",
          { className: "lkb-seg" },
          BOARD_MODES.map((m) => h("button", { key: m.key, className: "lkb-segBtn", "data-active": mode === m.key ? "true" : "false", onClick: () => setMode(m.key) }, m.label))
        )
      ),
      sentiment !== null && sentiment.maxBoard > 0 ? h(
        "div",
        { className: "lkb-chipRow", style: { marginTop: 6 } },
        h("span", { className: "lkb-chipLabel" }, "连板梯队"),
        (sentiment.ladder ?? []).map(
          (l) => h(
            "button",
            {
              key: l.board,
              className: "lkb-chip",
              "data-active": showZt && ztBoard === l.board ? "true" : "false",
              title: `点击查看 ${l.board} 连板的 ${l.count} 只个股`,
              onClick: () => {
                if (showZt && ztBoard === l.board) {
                  setShowZt(false);
                  setZtBoard(null);
                } else {
                  setZtBoard(l.board);
                  setShowZt(true);
                }
              }
            },
            l.board + "板",
            h("b", { className: "lkb-up", style: { marginLeft: 3 } }, l.count)
          )
        ),
        h("button", { className: "lkb-chip", "data-active": showZt && ztBoard === null ? "true" : "false", onClick: () => {
          setZtBoard(null);
          setShowZt(!showZt);
        } }, showZt ? "收起涨停池 ▲" : "全部涨停池 ▼")
      ) : null,
      showZt && (sentiment?.ztList ?? []).length > 0 ? h(
        "div",
        { className: "lkb-chartBox", style: { padding: 6, marginTop: 6, maxHeight: 240, overflowY: "auto" } },
        h(
          "div",
          { className: "lkb-status", style: { padding: "2px 8px 6px" } },
          ztBoard === null ? `全部涨停（${sentiment.ztList.length} 只）` : `${ztBoard} 连板（${(sentiment.ztList ?? []).filter((s) => s.board === ztBoard).length} 只）`
        ),
        (sentiment.ztList ?? []).filter((s) => ztBoard === null || s.board === ztBoard).map(
          (s) => h(
            "div",
            {
              key: s.code,
              style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 8px", borderRadius: 8, cursor: "pointer" },
              onClick: (e) => openOnRow(e, onOpen, s.code, s.name),
              ...rowHover({ code: s.code, name: s.name })
            },
            h("span", { className: "lkb-name" }, s.name),
            h("span", { className: "lkb-code" }, s.code),
            // 个股标签用「N天M板」（累计板数，同同花顺涨停池 high_days）；
            // 梯队 chip 用的 s.board 是连续板数，两者不是一回事。
            h("span", { className: "lkb-pill", style: { padding: "1px 8px", fontSize: 10 } }, s.boardLabel ?? s.board + "板"),
            h("span", { className: "lkb-code", style: { marginLeft: "auto" } }, s.industry ?? "")
          )
        )
      ) : null,
      mode === "stocks" ? h(
        "div",
        null,
        h(
          "div",
          { className: "lkb-chipRow" },
          h("span", { className: "lkb-chipLabel" }, "市场"),
          POOL_CHOICES.map((p) => h("button", { key: p.key, className: "lkb-chip", "data-active": pool === p.key ? "true" : "false", onClick: () => {
            setPool(p.key);
            setPage(1);
          } }, p.label))
        ),
        h("div", { className: "lkb-chipRow" }, h("span", { className: "lkb-chipLabel" }, "榜单"), RANK_CHOICES.map((c, i) => h("button", { key: c.label, className: "lkb-chip", "data-active": rankKey === i ? "true" : "false", onClick: () => {
          setRankKey(i);
          setPage(1);
        } }, c.label)))
      ) : mode === "sector" ? h(
        "div",
        { className: "lkb-chipRow" },
        h("span", { className: "lkb-chipLabel" }, "板块"),
        h("button", { className: "lkb-chip", "data-active": sectorType === "industry" ? "true" : "false", onClick: () => {
          setSectorType("industry");
          setSectorPage(1);
        } }, "行业"),
        h("button", { className: "lkb-chip", "data-active": sectorType === "concept" ? "true" : "false", onClick: () => {
          setSectorType("concept");
          setSectorPage(1);
        } }, "概念"),
        h("span", { className: "lkb-chipLabel", style: { marginLeft: 8 } }, "排序"),
        h("button", { className: "lkb-chip", "data-active": sectorSort === "f3" ? "true" : "false", onClick: () => {
          setSectorSort("f3");
          setSectorPage(1);
        } }, "涨幅"),
        h("button", { className: "lkb-chip", "data-active": sectorSort === "f62" ? "true" : "false", onClick: () => {
          setSectorSort("f62");
          setSectorPage(1);
        } }, "主力净流入")
      ) : null,
      mode === "longhu" ? h(
        "div",
        { className: "lkb-chipRow" },
        h("span", { className: "lkb-chipLabel" }, "查日期"),
        h("input", {
          type: "date",
          className: "lkb-input",
          style: { width: 138, padding: "3px 6px", fontSize: 11 },
          value: lhQuery,
          max: todayDateStr(),
          title: "选择要查看的龙虎榜日期（留空 = 最近已发布）",
          onChange: (e) => setLhQuery(e.target.value)
        }),
        lhQuery === "" ? null : h("button", { className: "lkb-chip", onClick: () => setLhQuery("") }, "回到最近"),
        lhDate === "" ? null : h("span", { className: "lkb-chipLabel", style: { marginLeft: 4 } }, `显示 ${lhDate}`)
      ) : null,
      mode === "longhu" && lhDate !== "" ? h(
        "div",
        { className: "lkb-banner" },
        "📅 龙虎榜数据日期 ",
        h("b", null, lhDate),
        // 请求的那天可能还没出榜（要盘后晚间才发布），服务端会往前找最近的
        // 已发布交易日 —— 这时必须说明"你要的那天没有，下面是 X 日"，否则
        // 用户会以为这就是他要的那天。
        lhQuery !== "" && lhQuery !== lhDate ? `（${lhQuery} 尚未发布，已回溯到最近交易日）` : "",
        " · 上榜 ",
        h("b", null, lhTotal),
        " 只（收盘后晚间更新）"
      ) : null,
      loading ? h(
        "div",
        { className: "lkb-status" },
        h("span", { className: "lkb-spinner" }),
        h("span", null, RANK_CHOICES[rankKey].label + " 请求中，请稍候…")
      ) : null,
      loading ? h("div", { className: "lkb-loadbar" }) : null,
      error === "" ? null : h("div", { className: "lkb-error" }, error)
    ),
    mode === "stocks" ? h(
      "table",
      null,
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", { style: { width: 34, textAlign: "left" } }, "#"),
          h("th", null, "名称"),
          h("th", null, "现价"),
          h("th", null, "涨跌幅"),
          h("th", null, "涨跌额"),
          h("th", null, "成交额"),
          h("th", null, "主力净流入"),
          h("th", null, "换手"),
          h("th", null, "市盈率"),
          h("th", null, "")
        )
      ),
      h(
        "tbody",
        null,
        rows.map(
          (r, i) => h(
            "tr",
            { key: r.symbol, style: { animationDelay: Math.min(i * 12, 240) + "ms" }, onClick: (e) => openOnRow(e, onOpen, r.code, r.name), ...rowHover({ code: r.code, name: r.name }) },
            h("td", null, h("span", { className: "lkb-rankNum", "data-medal": i < 3 ? String(i + 1) : void 0 }, String((page - 1) * pageSize + i + 1))),
            h("td", null, h("span", { className: "lkb-name" }, r.name), h("span", { className: "lkb-code" }, r.code)),
            h("td", null, fmtPrice(r.price, r.code)),
            h("td", null, h("span", { className: "lkb-pct " + trend(r.changePct) }, fmtPct(r.changePct))),
            h("td", { className: trend(r.change) }, fmtPriceSign(r.change, r.code)),
            h("td", null, fmtAmount(r.amount === null || r.amount === void 0 ? null : r.amount * 1e4)),
            h("td", { className: trend(r.netflow) }, fmtYi(r.netflow)),
            h("td", null, r.turnoverRate === null ? "—" : fmt(r.turnoverRate) + "%"),
            h("td", null, r.pe === null ? "—" : fmt(r.pe)),
            h("td", null, h(StarButton, { code: r.code, name: r.name, on: isWatched(watchSet, r.code), confirmText: `确定将 ${r.name}（${r.code}）移出自选吗？` }))
          )
        )
      )
    ) : mode === "sector" ? h(
      "table",
      null,
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", null, "板块"),
          h("th", null, "涨跌幅"),
          h("th", null, "主力净流入"),
          h("th", null, "上涨/下跌"),
          h("th", null, "领涨股")
        )
      ),
      h(
        "tbody",
        null,
        sectorLoading ? h("tr", null, h("td", { colSpan: 5 }, "板块数据加载中…")) : sectorRows.map(
          (r, i) => h(
            "tr",
            { key: r.code, style: { animationDelay: Math.min(i * 12, 240) + "ms" } },
            h("td", null, h("span", { className: "lkb-name" }, r.name), h("span", { className: "lkb-code" }, r.code)),
            h("td", null, h("span", { className: "lkb-pct " + trend(r.changePct) }, fmtPct(r.changePct))),
            h("td", { className: trend(r.netInflow) }, fmtYi(r.netInflow)),
            h("td", null, h("span", { className: "lkb-up" }, r.upCount ?? "—"), " / ", h("span", { className: "lkb-down" }, r.downCount ?? "—")),
            h("td", null, r.leader === "" ? "—" : h("span", { className: "lkb-name" }, r.leader), r.leaderChangePct === null || r.leader === "" ? null : h("span", { className: "lkb-code" }, fmtPct(r.leaderChangePct)))
          )
        )
      )
    ) : mode === "longhu" ? h(
      "table",
      null,
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", null, "名称"),
          h("th", null, "现价"),
          h("th", null, "涨跌幅"),
          h("th", null, "龙虎榜净买额"),
          h("th", null, "上榜原因")
        )
      ),
      h(
        "tbody",
        null,
        lhLoading ? h("tr", null, h("td", { colSpan: 5 }, "龙虎榜加载中…")) : lhRows.map(
          (r, i) => h(
            "tr",
            { key: r.code + r.reason, style: { animationDelay: Math.min(i * 12, 240) + "ms" }, onClick: (e) => openOnRow(e, onOpen, r.code, r.name) },
            h("td", null, h("span", { className: "lkb-name" }, r.name), h("span", { className: "lkb-code" }, r.code)),
            h("td", null, fmtPrice(r.close, r.code)),
            h("td", null, h("span", { className: "lkb-pct " + trend(r.changePct) }, fmtPct(r.changePct))),
            h("td", { className: trend(r.netAmt) }, fmtYi(r.netAmt)),
            h("td", { className: "lkb-code" }, r.reason)
          )
        )
      )
    ) : null,
    mode === "stocks" && total > 0 ? h(
      "div",
      { className: "lkb-pager", style: { flexWrap: "wrap" } },
      h("button", { className: "lkb-btnGhost", disabled: page <= 1 || loading, onClick: () => setPage(1) }, "« 首页"),
      h("button", { className: "lkb-btnGhost", disabled: page <= 1 || loading, onClick: () => setPage(page - 1) }, "‹ 上一页"),
      h("span", { className: "lkb-status", style: { alignSelf: "center" } }, `第 ${page} / ${Math.max(1, Math.ceil(total / pageSize))} 页 · 共 ${total} 只`),
      h("button", { className: "lkb-btnGhost", disabled: loading || page >= Math.ceil(total / pageSize), onClick: () => setPage(page + 1) }, "下一页 ›"),
      h("button", { className: "lkb-btnGhost", disabled: loading || page >= Math.ceil(total / pageSize), onClick: () => setPage(Math.max(1, Math.ceil(total / pageSize))) }, "末页 »"),
      h(
        "select",
        { className: "lkb-input", style: { width: 92, padding: "5px 8px", fontSize: 12 }, value: String(pageSize), onChange: (e) => {
          setPageSize(Number(e.target.value));
          setPage(1);
        } },
        h("option", { value: "30" }, "30 条/页"),
        h("option", { value: "50" }, "50 条/页"),
        h("option", { value: "100" }, "100 条/页")
      )
    ) : mode === "sector" && sectorTotal > 0 ? h(
      "div",
      { className: "lkb-pager", style: { flexWrap: "wrap" } },
      h("button", { className: "lkb-btnGhost", disabled: sectorPage <= 1 || sectorLoading, onClick: () => setSectorPage(1) }, "« 首页"),
      h("button", { className: "lkb-btnGhost", disabled: sectorPage <= 1 || sectorLoading, onClick: () => setSectorPage(sectorPage - 1) }, "‹ 上一页"),
      h("span", { className: "lkb-status", style: { alignSelf: "center" } }, `第 ${sectorPage} / ${Math.max(1, Math.ceil(sectorTotal / sectorPageSize))} 页 · 共 ${sectorTotal} 个（按 ${sectorSort === "f62" ? "主力净流入" : "涨跌幅"} 排序）`),
      h("button", { className: "lkb-btnGhost", disabled: sectorLoading || sectorPage >= Math.ceil(sectorTotal / sectorPageSize), onClick: () => setSectorPage(sectorPage + 1) }, "下一页 ›"),
      h("button", { className: "lkb-btnGhost", disabled: sectorLoading || sectorPage >= Math.ceil(sectorTotal / sectorPageSize), onClick: () => setSectorPage(Math.max(1, Math.ceil(sectorTotal / sectorPageSize))) }, "末页 »"),
      h(
        "select",
        { className: "lkb-input", style: { width: 92, padding: "5px 8px", fontSize: 12 }, value: String(sectorPageSize), onChange: (e) => {
          setSectorPageSize(Number(e.target.value));
          setSectorPage(1);
        } },
        h("option", { value: "30" }, "30 条/页"),
        h("option", { value: "50" }, "50 条/页"),
        h("option", { value: "100" }, "100 条/页")
      )
    ) : null
  );
}

// src/client/screener-tab.js
var SIGNAL_HINT = {
  macdGold: "MACD金叉(近3日)",
  jOversold: "J值超卖(<20)",
  rsiOversold: "RSI超卖(<20)",
  volumeSurge: "放量(>1.5倍5日均量)",
  upStreak: "连涨≥3日"
};
var SCREEN_SIGNALS_FALLBACK = [
  { key: "macdGold", label: "MACD金叉(近3日)" },
  { key: "macdZero", label: "MACD零轴上" },
  { key: "kdjGold", label: "KDJ金叉" },
  { key: "jOversold", label: "J值超卖(<20)" },
  { key: "rsiGold", label: "RSI金叉" },
  { key: "rsiOversold", label: "RSI超卖(<20)" },
  { key: "maBullish", label: "均线多头排列" },
  { key: "aboveMa20", label: "站上MA20" },
  { key: "aboveMa60", label: "站上MA60" },
  { key: "bollBreak", label: "突破布林上轨" },
  { key: "volumeSurge", label: "放量(>1.5倍5日均量)" },
  { key: "upStreak", label: "连涨≥3日" },
  { key: "newHigh60", label: "创60日新高" }
];
var SCREEN_GROUPS_FALLBACK = [
  { key: "trend", label: "趋势动能", items: ["macdGold", "macdZero", "upStreak", "newHigh60"] },
  { key: "osc", label: "超买超卖", items: ["kdjGold", "jOversold", "rsiGold", "rsiOversold"] },
  { key: "ma", label: "均线 · 布林", items: ["maBullish", "aboveMa20", "aboveMa60", "bollBreak"] },
  { key: "vol", label: "量能异动", items: ["volumeSurge"] }
];
var SCREEN_STRATEGIES_FALLBACK = [
  { key: "macdGold", label: "MACD金叉", desc: "MACD金叉买入信号" },
  { key: "maBullish", label: "均线多头", desc: "5日>10日>20日均线多头排列" },
  { key: "volBreak", label: "放量突破", desc: "放量突破布林上轨" },
  { key: "oversold", label: "超卖反弹", desc: "J值或RSI超卖" },
  { key: "trendUp", label: "趋势转强", desc: "MACD零轴上+站上MA20" },
  { key: "newHigh", label: "创60日新高", desc: "创60日新高+站上MA60" },
  { key: "strongRise", label: "强势连涨", desc: "连涨且均线多头" }
];
var SCREEN_FACTOR_GROUPS_FALLBACK = [
  { key: "price", label: "价格位置", items: ["aboveMa5", "aboveMa10", "aboveMa20", "aboveMa60", "aboveMa120", "nearMa20"] },
  { key: "momentum", label: "动量指标", items: ["rsiOversold30", "rsiOverbought70", "macdGoldenCross", "macdDeathCross", "kdjGoldenCross"] },
  { key: "volatility", label: "波动率", items: ["atrHigh", "atrLow", "bollSqueeze"] },
  { key: "volume", label: "成交量", items: ["volumeSpike", "volumeShrink", "volumeMaCross"] },
  { key: "pattern", label: "形态识别", items: ["bullishEngulfing", "morningStar", "longUpperShadow", "longLowerShadow", "doji"] },
  { key: "td", label: "TD序列", items: ["tdSetup9", "tdCountdown13"] },
  { key: "vwap", label: "VWAP", items: ["aboveVwap", "belowVwap"] }
];
var SCREEN_FACTOR_PRESETS_FALLBACK = [
  { key: "trend_following", label: "趋势跟踪", factors: ["aboveMa20", "aboveMa60", "macdGoldenCross", "volumeSpike"] },
  { key: "oversold_rebound", label: "超卖反弹", factors: ["rsiOversold30", "longLowerShadow", "morningStar"] },
  { key: "breakout", label: "突破形态", factors: ["bollSqueeze", "volumeSpike", "aboveMa20"] },
  { key: "mean_reversion", label: "均值回归", factors: ["nearMa20", "atrLow", "volumeShrink"] },
  { key: "momentum_strong", label: "强势动量", factors: ["rsiOverbought70", "volumeSpike", "aboveMa5", "aboveMa10", "aboveMa20"] }
];
function buildScreenMeta(meta) {
  const rawSignals = Array.isArray(meta?.signals) && meta.signals.length > 0 ? meta.signals : SCREEN_SIGNALS_FALLBACK;
  const signals = rawSignals.map((s) => ({ key: s.key, label: SIGNAL_HINT[s.key] ?? s.label }));
  const labelOf = Object.fromEntries(signals.map((s) => [s.key, s.label]));
  const rawGroups = Array.isArray(meta?.signalGroups) && meta.signalGroups.length > 0 ? meta.signalGroups : SCREEN_GROUPS_FALLBACK;
  const groups = rawGroups.map((g) => ({ key: g.key, label: g.label, items: (g.items ?? []).filter((k) => labelOf[k] !== void 0) })).filter((g) => g.items.length > 0);
  const strategies = Array.isArray(meta?.strategies) && meta.strategies.length > 0 ? meta.strategies.map((s) => ({ key: s.key, label: s.label, desc: s.desc })) : SCREEN_STRATEGIES_FALLBACK;
  const rawFactors = Array.isArray(meta?.factors) ? meta.factors : [];
  const factorLabelOf = Object.fromEntries(rawFactors.map((f) => [f.key, f.label]));
  const rawFactorGroups = Array.isArray(meta?.factorGroups) && meta.factorGroups.length > 0 ? meta.factorGroups : SCREEN_FACTOR_GROUPS_FALLBACK;
  const factorGroups = rawFactorGroups.map((g) => ({ ...g }));
  if (Object.keys(factorLabelOf).length === 0) {
    const FALLBACK_FACTOR_LABELS = {
      aboveMa5: "站上MA5",
      aboveMa10: "站上MA10",
      aboveMa20: "站上MA20",
      aboveMa60: "站上MA60",
      aboveMa120: "站上MA120",
      nearMa20: "贴近MA20",
      rsiOversold30: "RSI超卖(<30)",
      rsiOverbought70: "RSI超买(>70)",
      macdGoldenCross: "MACD金叉",
      macdDeathCross: "MACD死叉",
      kdjGoldenCross: "KDJ金叉",
      atrHigh: "ATR偏高",
      atrLow: "ATR偏低",
      bollSqueeze: "布林收口",
      volumeSpike: "放量(>2倍)",
      volumeShrink: "缩量(<0.5倍)",
      volumeMaCross: "量能金叉",
      bullishEngulfing: "看涨吞没",
      morningStar: "早晨之星",
      longUpperShadow: "长上影线",
      longLowerShadow: "长下影线",
      doji: "十字星",
      tdSetup9: "TD计数9",
      tdCountdown13: "TD计数13",
      aboveVwap: "站上VWAP",
      belowVwap: "跌破VWAP",
      rsiValue: "RSI值",
      macdHistValue: "MACD柱",
      volumeRatioValue: "量比值",
      atrValue: "ATR值",
      atrPercent: "ATR%",
      changePctValue: "涨跌幅%",
      turnoverRateValue: "换手率%",
      priceAboveMa20Pct: "偏离MA20%",
      bollWidth: "布林带宽%"
    };
    for (const [k, v] of Object.entries(FALLBACK_FACTOR_LABELS)) factorLabelOf[k] = v;
  }
  const rawFactorPresets = Array.isArray(meta?.factorPresets) && meta.factorPresets.length > 0 ? meta.factorPresets : SCREEN_FACTOR_PRESETS_FALLBACK;
  const factorPresets = rawFactorPresets.map((p) => ({ ...p }));
  return { signals, labelOf, groups, strategies, factorGroups, factorPresets, factorLabelOf };
}
var NODE_CHIPS = [
  { v: "hs_a", label: "沪深A股" },
  { v: "sh_a", label: "沪A" },
  { v: "sz_a", label: "深A" },
  { v: "cyb", label: "创业板" },
  { v: "kcb", label: "科创板" }
];
var UNIVERSE_OPTS = [
  ["300", "成交额前300"],
  ["800", "成交额前800"],
  ["1500", "成交额前1500"],
  ["0", "全市场"]
];
function ScreenerTab({ onOpen, watchCodes }) {
  const [mode, setMode] = useState2("standard");
  const [node, setNode] = useState2("hs_a");
  const [universe, setUniverse] = useState2(800);
  const [f, setF] = useState2({ minPrice: "", maxPrice: "", minTurnover: "", maxTurnover: "", minChange: "", maxChange: "" });
  const [excludeST, setExcludeST] = useState2(true);
  const [require2, setRequire] = useState2({});
  const [strategies, setStrategies] = useState2({});
  const [factorRequire, setFactorRequire] = useState2({});
  const [factorPresets, setFactorPresets] = useState2({});
  const [minFactorPresets, setMinFactorPresets] = useState2(1);
  const [minFactorScore, setMinFactorScore] = useState2("0");
  const [minHits, setMinHits] = useState2(2);
  const [minScore, setMinScore] = useState2("0");
  const [rows, setRows] = useState2([]);
  const [running, setRunning] = useState2(false);
  const [progress, setProgress] = useState2(null);
  const [error, setError] = useState2("");
  const [ran, setRan] = useState2(false);
  const [meta, setMeta] = useState2(() => buildScreenMeta(null));
  const [hotEvents, setHotEvents] = useState2([]);
  const [eventsLoading, setEventsLoading] = useState2(false);
  const [eventsError, setEventsError] = useState2("");
  const [expandedEvent, setExpandedEvent] = useState2(null);
  const timerRef = useRef2(null);
  const metaLoadedRef = useRef2(false);
  useEffect2(() => {
    if (metaLoadedRef.current) return;
    metaLoadedRef.current = true;
    let alive = true;
    api(API.screenerMeta).then((data) => {
      if (alive) setMeta(buildScreenMeta(data));
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect2(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);
  const watchSet = new Set(watchCodes ?? []);
  const set = (k) => (e) => setF((prev) => ({ ...prev, [k]: e.target.value }));
  const toggleReq = (key) => () => setRequire((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleStrat = (key) => () => setStrategies((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleFactorReq = (key) => () => setFactorRequire((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleFactorPreset = (key) => () => setFactorPresets((prev) => ({ ...prev, [key]: !prev[key] }));
  const loadEvents = () => {
    if (eventsLoading) return;
    setEventsLoading(true);
    setEventsError("");
    api(API.screenerEvents).then((data) => {
      setHotEvents(data.events ?? []);
    }).catch((e) => setEventsError(describeError(e))).finally(() => setEventsLoading(false));
  };
  useEffect2(() => {
    if (mode === "event" && hotEvents.length === 0 && eventsError === "") loadEvents();
  }, [mode]);
  const run = () => {
    if (running) return;
    setRunning(true);
    setRan(true);
    setError("");
    setRows([]);
    setProgress({ stage: "universe" });
    const params = {
      node,
      universe: Number(universe) || 0,
      excludeST,
      mode
    };
    if (mode === "multi") {
      params.strategies = meta.strategies.filter((s) => strategies[s.key]).map((s) => s.key);
      params.minStrategyHits = Math.max(1, Number(minHits) || 2);
    } else if (mode === "factor") {
      params.factorPresets = meta.factorPresets.filter((p) => factorPresets[p.key]).map((p) => p.key);
      params.factorRequire = meta.factorGroups.flatMap((g) => g.items.filter((k) => factorRequire[k]));
      params.minFactorPresets = Math.max(1, Number(minFactorPresets) || 1);
      params.minFactorScore = Number(minFactorScore) || 0;
    } else {
      params.minScore = Number(minScore) || 0;
      params.require = meta.signals.filter((s) => require2[s.key]).map((s) => s.key);
    }
    for (const [k, v] of Object.entries(f)) {
      if (v !== "") params[k] = Number(v);
    }
    const timer = setInterval(() => {
      api(API.screener + "/progress").then((p) => setProgress(p)).catch(() => {
      });
    }, 600);
    timerRef.current = timer;
    api(API.screener, { method: "POST", body: params }).then((data) => {
      setRows(data.rows ?? []);
      setProgress({ stage: "done" });
    }).catch((e) => setError(describeError(e))).finally(() => {
      clearInterval(timer);
      timerRef.current = null;
      setRunning(false);
    });
  };
  const stageText = (p) => {
    if (!p) return "";
    switch (p.stage) {
      case "universe":
        return `扫描股票池快照…（已获取 ${p.scanned ?? 0} 只）`;
      case "filter":
        return `基础条件过滤…（候选 ${p.candidates ?? 0} 只）`;
      case "kline":
        return `拉取K线计算指标 ${p.done ?? 0}/${p.total ?? 0}…`;
      case "indicators":
        return "计算技术指标评分…";
      case "done":
        return "完成";
      default:
        return "";
    }
  };
  const pct = progress && progress.total > 0 ? Math.min(100, Math.round((progress.done ?? 0) / progress.total * 100)) : null;
  const selCount = mode === "multi" ? Object.values(strategies).filter(Boolean).length : mode === "factor" ? Object.values(factorRequire).filter(Boolean).length + Object.values(factorPresets).filter(Boolean).length : Object.values(require2).filter(Boolean).length;
  const resetAll = () => {
    setMode("standard");
    setNode("hs_a");
    setUniverse(800);
    setF({ minPrice: "", maxPrice: "", minTurnover: "", maxTurnover: "", minChange: "", maxChange: "" });
    setExcludeST(true);
    setRequire({});
    setStrategies({});
    setFactorRequire({});
    setFactorPresets({});
    setMinFactorPresets(1);
    setMinFactorScore("0");
    setMinHits(2);
    setMinScore("0");
  };
  const rangeField = (label, lo, hi) => h(
    "div",
    { className: "lkb-condBlock" },
    h("div", { className: "lkb-scFieldLabel" }, label),
    h(
      "div",
      { className: "lkb-rangeGroup" },
      h("input", { className: "lkb-input", value: f[lo], onChange: set(lo), placeholder: "最低" }),
      h("span", { className: "lkb-rangeTilde" }, "—"),
      h("input", { className: "lkb-input", value: f[hi], onChange: set(hi), placeholder: "最高" })
    )
  );
  const scoreTier = (s) => s >= 85 ? "3" : s >= 70 ? "2" : s >= 50 ? "1" : "0";
  return h(
    "div",
    { className: "lkb-sc" },
    h(
      "div",
      { className: "lkb-scHead" },
      h(
        "div",
        null,
        h("div", { className: "lkb-scTitle" }, "🔍 智能选股"),
        h(
          "div",
          { className: "lkb-scSub" },
          mode === "multi" ? "多策略交叉选股 —— 同时满足多个预设策略（交集）才入选，策略数越高越强势" : mode === "event" ? "事件驱动选股 —— 从 7×24 财经快讯中提取时事热点，按热点关联受益股，点热点展开关联股票" : mode === "factor" ? "量化因子选股 —— 基于多维度技术指标因子，灵活组合筛选条件" : "股票池 · 基础条件 · 技术信号 —— 实时日K计算指标，综合评分排序"
        )
      ),
      h(
        "div",
        { className: "lkb-seg", style: { marginLeft: 0 } },
        h("button", { type: "button", className: "lkb-segBtn", "data-active": mode === "standard" ? "true" : "false", onClick: () => setMode("standard") }, "评分选股"),
        h("button", { type: "button", className: "lkb-segBtn", "data-active": mode === "multi" ? "true" : "false", onClick: () => setMode("multi") }, "多策略交叉"),
        h("button", { type: "button", className: "lkb-segBtn", "data-active": mode === "factor" ? "true" : "false", onClick: () => setMode("factor") }, "量化因子"),
        h("button", { type: "button", className: "lkb-segBtn", "data-active": mode === "event" ? "true" : "false", onClick: () => setMode("event") }, "事件驱动")
      ),
      selCount > 0 && mode !== "event" ? h("span", { className: "lkb-sigCount", style: { fontSize: 11.5, padding: "3px 12px" }, "data-n": "true" }, mode === "multi" ? `已选 ${selCount} 个策略` : `已选 ${selCount} 个信号`) : null
    ),
    mode === "event" ? h(
      "div",
      { className: "lkb-scCard" },
      h(
        "div",
        { className: "lkb-eventBar" },
        h("span", { className: "lkb-status" }, eventsLoading ? h("span", { className: "lkb-spinner" }) : `共 ${hotEvents.length} 条热点`),
        h("button", { className: "lkb-btnGhost", onClick: loadEvents, disabled: eventsLoading }, eventsLoading ? "抓取中…" : "刷新热点")
      ),
      eventsError !== "" ? h("div", { className: "lkb-error" }, eventsError) : hotEvents.length === 0 && !eventsLoading ? h("div", { className: "lkb-emptyState" }, h("div", { className: "lkb-emptyIcon" }, "📰"), "当前快讯里暂未抓到带关联股票的热点", h("div", { style: { marginTop: 4, fontSize: 11.5 } }, "稍后刷新试试，或快讯源暂时未标注关联个股")) : h(
        "div",
        { className: "lkb-eventList" },
        hotEvents.map((ev) => {
          const open = expandedEvent === ev.id;
          return h(
            "div",
            { className: "lkb-eventItem", key: ev.id },
            h(
              "div",
              { className: "lkb-eventHead", onClick: () => setExpandedEvent(open ? null : ev.id) },
              h("span", { className: "lkb-eventDot", "data-hot": ev.important ? "true" : "false" }),
              h("span", { className: "lkb-eventText" }, ev.text),
              ev.board !== null && ev.board !== void 0 ? h("span", { className: "lkb-eventBoard" }, ev.board) : null,
              h("span", { className: "lkb-eventMeta" }, ev.source === "sina" ? "新浪" : ev.source === "em" ? "东财" : ev.source === "jin10" ? "金十" : ev.source, " · ", ev.stocks.length, " 只"),
              h("span", { className: "lkb-eventArrow", "data-open": open ? "true" : "false" }, "▾")
            ),
            open ? h(
              "div",
              { className: "lkb-eventStocks" },
              ev.stocks.map(
                (s) => h(
                  "div",
                  { className: "lkb-eventStock", key: s.code, onClick: (e) => openOnRow(e, onOpen, s.code, s.name), ...rowHover({ code: s.code, name: s.name }) },
                  h("span", { className: "lkb-name" }, s.name),
                  h("span", { className: "lkb-code" }, s.code),
                  h("span", { className: "lkb-eventPrice " + trend(s.changePct) }, s.price === null || s.price === void 0 ? "—" : fmtPrice(s.price, s.code)),
                  h("span", { className: "lkb-eventPct " + trend(s.changePct) }, s.changePct === null || s.changePct === void 0 ? "—" : fmtPct(s.changePct)),
                  h(StarButton, { code: s.code, name: s.name, on: isWatched(watchSet, s.code), confirmText: `确定将 ${s.name}（${s.code}）移出自选吗？` })
                )
              )
            ) : null
          );
        })
      )
    ) : h(
      "div",
      { className: "lkb-scCard" },
      h(
        "div",
        { className: "lkb-scRow" },
        h(
          "div",
          { className: "lkb-condBlock" },
          h("div", { className: "lkb-scFieldLabel" }, "市场板块"),
          h("div", { className: "lkb-seg" }, NODE_CHIPS.map((c) => h("button", { key: c.v, type: "button", className: "lkb-segBtn", "data-active": node === c.v ? "true" : "false", onClick: () => setNode(c.v) }, c.label)))
        ),
        h(
          "div",
          { className: "lkb-condBlock" },
          h("div", { className: "lkb-scFieldLabel" }, "样本范围"),
          h(
            "select",
            { className: "lkb-input lkb-scSelect", value: String(universe), onChange: (e) => setUniverse(Number(e.target.value)) },
            UNIVERSE_OPTS.map(([v, l]) => h("option", { value: v, key: v }, l))
          )
        ),
        h(
          "div",
          { className: "lkb-condBlock", style: { marginLeft: "auto" } },
          h("div", { className: "lkb-scFieldLabel" }, "风险过滤"),
          h("label", { className: "lkb-switch", "data-on": excludeST ? "true" : "false", onClick: () => setExcludeST((v) => !v) }, h("span", { className: "lkb-switchTrack" }), "排除 ST")
        )
      ),
      h("div", { className: "lkb-scDivider" }),
      h(
        "div",
        { className: "lkb-scRow" },
        rangeField("价格 ¥", "minPrice", "maxPrice"),
        rangeField("换手率 %", "minTurnover", "maxTurnover"),
        rangeField("今日涨幅 %", "minChange", "maxChange")
      ),
      h("div", { className: "lkb-scDivider" }),
      mode === "multi" ? h(
        "div",
        { className: "lkb-condBlock" },
        h("div", { className: "lkb-scFieldLabel" }, "预设策略（勾选参与交叉，个股需同时命中其中多个）"),
        h(
          "div",
          { className: "lkb-sigGroups" },
          meta.strategies.map((s) => {
            const on = strategies[s.key] === true;
            return h(
              "button",
              { key: s.key, type: "button", className: "lkb-chip2", "data-on": on ? "true" : "false", onClick: toggleStrat(s.key), title: s.desc, style: { flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "7px 11px" } },
              h("span", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 } }, h("span", { className: "lkb-chip2Dot" }), s.label),
              h("span", { style: { fontSize: 10.5, color: "#868e96", fontWeight: 400 } }, s.desc)
            );
          })
        ),
        h(
          "div",
          { className: "lkb-scRow", style: { gap: 12, alignItems: "center" } },
          h(
            "div",
            { className: "lkb-condBlock" },
            h("div", { className: "lkb-scFieldLabel" }, "至少命中策略数"),
            h(
              "div",
              { className: "lkb-rangeGroup" },
              h(
                "select",
                { className: "lkb-input lkb-scSelect", value: String(minHits), onChange: (e) => setMinHits(Number(e.target.value)) },
                [1, 2, 3, 4, 5].map((n) => h("option", { value: String(n), key: n }, `${n} 个策略`))
              )
            )
          )
        )
      ) : mode === "factor" ? h(
        "div",
        null,
        h(
          "div",
          { className: "lkb-condBlock" },
          h("div", { className: "lkb-scFieldLabel" }, "预设组合（勾选参与交叉，个股需命中其中若干个组合的全部因子）"),
          h(
            "div",
            { className: "lkb-sigGroups" },
            meta.factorPresets.map((p) => {
              const on = factorPresets[p.key] === true;
              return h(
                "button",
                { key: p.key, type: "button", className: "lkb-chip2", "data-on": on ? "true" : "false", onClick: toggleFactorPreset(p.key), title: p.factors.map((f2) => meta.factorLabelOf[f2] ?? f2).join(" + "), style: { flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "7px 11px" } },
                h("span", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 } }, h("span", { className: "lkb-chip2Dot" }), p.label),
                h("span", { style: { fontSize: 10.5, color: "#868e96", fontWeight: 400 } }, p.factors.map((f2) => meta.factorLabelOf[f2] ?? f2).join(" + "))
              );
            })
          ),
          h(
            "div",
            { className: "lkb-scRow", style: { gap: 12, alignItems: "center" } },
            h(
              "div",
              { className: "lkb-condBlock" },
              h("div", { className: "lkb-scFieldLabel" }, "至少命中组合数"),
              h(
                "div",
                { className: "lkb-rangeGroup" },
                h(
                  "select",
                  { className: "lkb-input lkb-scSelect", value: String(minFactorPresets), onChange: (e) => setMinFactorPresets(Number(e.target.value)) },
                  [1, 2, 3, 4, 5].map((n) => h("option", { value: String(n), key: n }, `${n} 个组合`))
                )
              )
            )
          )
        ),
        h("div", { className: "lkb-scDivider" }),
        h(
          "div",
          { className: "lkb-condBlock" },
          h("div", { className: "lkb-scFieldLabel" }, "量化因子（勾选 = 必须满足，全部命中因子参与评分）"),
          h(
            "div",
            { className: "lkb-sigGroups" },
            meta.factorGroups.map((g) => {
              const n = g.items.filter((k) => factorRequire[k]).length;
              return h(
                "div",
                { className: "lkb-sigGroup", key: g.key },
                h("div", { className: "lkb-sigGroupTitle" }, g.label, h("span", { className: "lkb-sigCount", "data-n": n > 0 ? "true" : "false" }, `${n}/${g.items.length}`)),
                h("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, g.items.map((k) => h("button", { key: k, type: "button", className: "lkb-chip2", "data-on": factorRequire[k] ? "true" : "false", onClick: toggleFactorReq(k) }, h("span", { className: "lkb-chip2Dot" }), meta.factorLabelOf[k] ?? k)))
              );
            })
          )
        )
      ) : h(
        "div",
        { className: "lkb-condBlock" },
        h("div", { className: "lkb-scFieldLabel" }, "技术信号（勾选 = 必须满足，全部参与加权评分）"),
        h(
          "div",
          { className: "lkb-sigGroups" },
          meta.groups.map((g) => {
            const n = g.items.filter((k) => require2[k]).length;
            return h(
              "div",
              { className: "lkb-sigGroup", key: g.key },
              h("div", { className: "lkb-sigGroupTitle" }, g.label, h("span", { className: "lkb-sigCount", "data-n": n > 0 ? "true" : "false" }, `${n}/${g.items.length}`)),
              h("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, g.items.map((k) => h("button", { key: k, type: "button", className: "lkb-chip2", "data-on": require2[k] ? "true" : "false", onClick: toggleReq(k) }, h("span", { className: "lkb-chip2Dot" }), meta.labelOf[k])))
            );
          })
        )
      ),
      h("div", { className: "lkb-scDivider" }),
      h(
        "div",
        { className: "lkb-scActions" },
        h("button", { className: "lkb-btnGhost", onClick: resetAll }, "重置"),
        mode === "standard" ? h("div", { className: "lkb-rangeGroup" }, h("span", { className: "lkb-unit" }, "综合评分 ≥"), h("input", { className: "lkb-input lkb-scoreInput", value: minScore, onChange: (e) => setMinScore(e.target.value) })) : null,
        mode === "factor" ? h("div", { className: "lkb-rangeGroup" }, h("span", { className: "lkb-unit" }, "因子得分 ≥"), h("input", { className: "lkb-input lkb-scoreInput", value: minFactorScore, onChange: (e) => setMinFactorScore(e.target.value) })) : null,
        h("button", { className: "lkb-runBtn", disabled: running, onClick: run }, running ? "扫描中…" : "开始选股 ▸"),
        h("span", { className: "lkb-status", style: { marginLeft: "auto" } }, mode === "multi" ? "基于日K实时命中 MACD / 均线 / 布林 / 量能 / 超卖等多策略" : mode === "factor" ? "基于日K实时计算 RSI / MACD / KDJ / ATR / VWAP / TD / 形态等因子" : "基于日K实时计算 MACD / KDJ / RSI / 均线 / 布林")
      ),
      running && progress ? h(
        "div",
        { className: "lkb-progressWrap" },
        h("div", { className: "lkb-status" }, stageText(progress)),
        pct !== null ? h("div", { className: "lkb-progress" }, h("div", { className: "lkb-progressBar", style: { width: pct + "%" } })) : null
      ) : null
    ),
    error === "" ? null : h("div", { className: "lkb-error" }, error),
    ran && !running && error === "" && rows.length === 0 ? h(
      "div",
      { className: "lkb-emptyState" },
      h("div", { className: "lkb-emptyIcon" }, "🫥"),
      "没有符合条件的股票",
      h("div", { style: { marginTop: 4, fontSize: 11.5 } }, mode === "multi" ? "试试勾选更多策略，或降低「至少命中策略数」门槛" : "试试放宽价格 / 换手区间，或减少必选信号")
    ) : null,
    rows.length > 0 ? h(
      "div",
      { className: "lkb-resCard" },
      h(
        "div",
        { className: "lkb-resSummary" },
        h("span", null, mode === "multi" ? `共 ${rows.length} 只匹配 · 按命中策略数排序` : mode === "factor" ? `共 ${rows.length} 只匹配 · 按因子得分排序` : `共 ${rows.length} 只匹配 · 按综合评分排序`),
        h("span", { className: "lkb-status" }, "首批扫描较慢 · 结果有缓存")
      ),
      h(
        "table",
        null,
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h("th", null, "#"),
            h("th", null, "名称"),
            mode === "multi" ? h("th", null, "命中") : mode === "factor" ? h("th", null, "因子") : h("th", null, "评分"),
            h("th", null, "现价"),
            h("th", null, "涨跌幅"),
            h("th", null, "换手"),
            h("th", null, "量比"),
            h("th", null, mode === "multi" ? "命中的策略" : mode === "factor" ? "命中的因子" : "信号"),
            h("th", null, "")
          )
        ),
        h(
          "tbody",
          null,
          rows.map(
            (r, i) => h(
              "tr",
              { key: r.symbol, onClick: (e) => openOnRow(e, onOpen, r.code, r.name), ...rowHover({ code: r.code, name: r.name }) },
              h("td", null, h("span", { className: "lkb-rankNum", "data-medal": i < 3 ? String(i + 1) : void 0 }, i + 1)),
              h("td", null, h("span", { className: "lkb-name" }, r.name), h("span", { className: "lkb-code" }, r.code)),
              mode === "multi" ? h("td", null, h("span", { className: "lkb-scorePill", "data-tier": (r.strategyCount ?? 0) >= 4 ? "3" : (r.strategyCount ?? 0) >= 3 ? "2" : "1" }, r.strategyCount ?? 0)) : h("td", null, h("span", { className: "lkb-scorePill", "data-tier": scoreTier(r.score ?? 0) }, r.score)),
              h("td", { className: trend(r.change) }, fmtPrice(r.price, r.code)),
              h("td", { className: trend(r.change) }, fmtPct(r.changePct)),
              h("td", null, r.turnoverRate === null ? "—" : fmt(r.turnoverRate) + "%"),
              h("td", null, r.volumeRatio === null ? "—" : fmt(r.volumeRatio)),
              h(
                "td",
                null,
                h(
                  "span",
                  { className: "lkb-signalTags" },
                  (mode === "multi" ? r.strategies ?? [] : mode === "factor" ? r.factors ?? [] : r.signals ?? []).slice(0, 3).map((t) => h("span", { className: "lkb-signalTag", key: t }, meta.factorLabelOf[t] || t)),
                  (mode === "multi" ? r.strategies ?? [] : mode === "factor" ? r.factors ?? [] : r.signals ?? []).length > 3 ? h("span", { className: "lkb-signalMore", key: "__more" }, `+${(mode === "multi" ? r.strategies ?? [] : mode === "factor" ? r.factors ?? [] : r.signals ?? []).length - 3}`) : null
                )
              ),
              h("td", null, h(StarButton, { code: r.code, name: r.name, on: isWatched(watchSet, r.code), confirmText: `确定将 ${r.name}（${r.code}）移出自选吗？` }))
            )
          )
        )
      )
    ) : null
  );
}

// src/client/news-tab.js
var NEWS_SOURCES = [
  { key: "all", label: "全部" },
  { key: "sina", label: "新浪" },
  { key: "em", label: "东财" },
  { key: "jin10", label: "金十" }
];
var NEWS_SOURCE_LABEL = { sina: "新浪", em: "东财", jin10: "金十" };
var newsTextKey = (s) => String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function NewsTab({ onOpen }) {
  const [items, setItems] = useState2([]);
  const [page, setPage] = useState2(1);
  const [hasMore, setHasMore] = useState2(false);
  const [loading, setLoading] = useState2(false);
  const [src, setSrc] = useState2("all");
  const [error, setError] = useState2("");
  const newsLoadSeq = useRef2(0);
  const pageRef = useRef2(1);
  const loadThrough = useCallback2(async (lastPage, source) => {
    const seq = ++newsLoadSeq.current;
    setLoading(true);
    try {
      const collected = [];
      const seenId = /* @__PURE__ */ new Set();
      const seenText = /* @__PURE__ */ new Set();
      let totalPage = 1;
      for (let p = 1; p <= lastPage; p++) {
        const data = await api(API.news + `?source=${source}&page=${p}&size=30`);
        if (seq !== newsLoadSeq.current) return;
        for (const n of data.items ?? []) {
          const tk = newsTextKey(n.text);
          if (seenId.has(n.id) || seenText.has(tk)) continue;
          seenId.add(n.id);
          seenText.add(tk);
          collected.push(n);
        }
        totalPage = data.totalPage ?? 1;
      }
      if (seq !== newsLoadSeq.current) return;
      setItems(collected);
      setHasMore(lastPage < totalPage);
      setError("");
    } catch (e) {
      if (seq !== newsLoadSeq.current) return;
      setError(describeError(e));
    } finally {
      if (seq === newsLoadSeq.current) setLoading(false);
    }
  }, []);
  const load = useCallback2((p, append, source) => {
    const seq = ++newsLoadSeq.current;
    setLoading(true);
    api(API.news + `?source=${source}&page=${p}&size=30`).then((data) => {
      if (seq !== newsLoadSeq.current) return;
      const incoming = data.items ?? [];
      setItems((prev) => {
        if (!append) return incoming;
        const seenId = new Set(prev.map((n) => n.id));
        const seenText = new Set(prev.map((n) => newsTextKey(n.text)));
        return [
          ...prev,
          ...incoming.filter((n) => !seenId.has(n.id) && !seenText.has(newsTextKey(n.text)))
        ];
      });
      setHasMore(p < (data.totalPage ?? 1));
      setError("");
    }).catch((e) => {
      if (seq !== newsLoadSeq.current) return;
      setError(describeError(e));
    }).finally(() => {
      if (seq !== newsLoadSeq.current) return;
      setLoading(false);
    });
  }, []);
  useEffect2(() => {
    pageRef.current = 1;
    setPage(1);
    load(1, false, src);
  }, [load, src]);
  useInterval(() => loadThrough(pageRef.current, src), 6e4);
  const more = () => {
    if (loading) return;
    const next = page + 1;
    pageRef.current = next;
    setPage(next);
    load(next, true, src);
  };
  return h(
    "div",
    null,
    h(
      "div",
      { className: "lkb-chipRow" },
      NEWS_SOURCES.map(
        (c) => h(
          "button",
          { key: c.key, className: "lkb-chip", "data-active": src === c.key ? "true" : "false", onClick: () => setSrc(c.key) },
          c.label
        )
      )
    ),
    h("div", { className: "lkb-status" }, "7×24 财经快讯（新浪 · 东财 · 金十） · 每 60 秒自动刷新 · 红色为重要资讯"),
    error === "" ? null : h("div", { className: "lkb-error" }, error),
    items.map(
      (n) => h(
        "div",
        { className: "lkb-newsItem" + (n.important ? " lkb-newsImportant" : ""), key: n.id },
        h(
          "div",
          { className: "lkb-newsMeta" },
          h("span", null, n.time),
          h("span", { className: "lkb-srcBadge" }, NEWS_SOURCE_LABEL[n.source] ?? n.source ?? ""),
          n.important ? h("span", { className: "lkb-newsFlag" }, "重要") : null,
          (n.tags ?? []).map((t) => h("span", { className: "lkb-newsTag", key: t }, t))
        ),
        h("div", { className: "lkb-newsText" }, n.text),
        (n.stocks ?? []).length > 0 ? h(
          "div",
          { className: "lkb-newsStocks" },
          (n.stocks ?? []).map(
            (s) => h(
              "button",
              { key: s.code, className: "lkb-newsStock", type: "button", onClick: () => onOpen(s.code, s.name) },
              h("span", { className: "lkb-newsStockName" }, s.name),
              h("span", { className: "lkb-newsStockCode" }, s.code),
              h(
                "svg",
                {
                  className: "lkb-newsStockArrow",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: 2,
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  focusable: "false"
                },
                h("path", { d: "M7 17 17 7" }),
                h("path", { d: "M8 7h9v9" })
              )
            )
          )
        ) : null
      )
    ),
    loading && items.length === 0 ? h("div", { className: "lkb-empty" }, "加载中…") : null,
    hasMore ? h("div", { className: "lkb-pager" }, h("button", { className: "lkb-btnGhost", onClick: more, disabled: loading }, loading ? "加载中…" : "加载更多")) : null
  );
}

// src/client/analysis-tab.js
var SEARCH_DEBOUNCE_MS = 350;
var CACHE_PREFIX = "leekbox-analysis:";
var CACHE_MAX = 20;
var CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1e3;
function readCache(code) {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + code);
    if (raw === null) return null;
    const v = JSON.parse(raw);
    if (!v) return null;
    const turns = Array.isArray(v.turns) ? v.turns.filter((t) => t && typeof t.text === "string" && t.text !== "").map((t) => ({ role: t.role === "user" ? "user" : "assistant", text: t.text })) : [];
    if (turns.length === 0) return null;
    return {
      turns,
      name: typeof v.name === "string" ? v.name : code,
      model: typeof v.model === "string" ? v.model : "",
      at: Number.isFinite(v.at) ? v.at : 0,
      price: Number.isFinite(v.price) ? v.price : null,
      changePct: Number.isFinite(v.changePct) ? v.changePct : null,
      data: v.data !== null && typeof v.data === "object" ? v.data : null,
      klineWindow: Number.isFinite(v.klineWindow) ? v.klineWindow : null
    };
  } catch {
    return null;
  }
}
function writeCache(code, value) {
  try {
    window.localStorage.setItem(CACHE_PREFIX + code, JSON.stringify(value));
    pruneCache(code);
  } catch {
  }
}
function pruneCache(keepCode) {
  const entries = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k === null || !k.startsWith(CACHE_PREFIX)) continue;
    let at = 0;
    try {
      at = Number(JSON.parse(window.localStorage.getItem(k) ?? "{}")?.at) || 0;
    } catch {
      at = 0;
    }
    entries.push({ key: k, code: k.slice(CACHE_PREFIX.length), at });
  }
  const now = Date.now();
  for (const e of entries) {
    if (e.code !== keepCode && now - e.at > CACHE_TTL_MS) {
      try {
        window.localStorage.removeItem(e.key);
      } catch {
      }
    }
  }
  const live = entries.filter((e) => e.code === keepCode || now - e.at <= CACHE_TTL_MS);
  if (live.length <= CACHE_MAX) return;
  live.filter((e) => e.code !== keepCode).sort((a, b) => a.at - b.at).slice(0, live.length - CACHE_MAX).forEach((e) => {
    try {
      window.localStorage.removeItem(e.key);
    } catch {
    }
  });
}
function agoText(at) {
  if (!Number.isFinite(at) || at <= 0) return "";
  const d = Date.now() - at;
  if (d < 6e4) return "刚刚";
  if (d < 36e5) return `${Math.floor(d / 6e4)} 分钟前`;
  if (d < 864e5) return `${Math.floor(d / 36e5)} 小时前`;
  return `${Math.floor(d / 864e5)} 天前`;
}
function stampText(at) {
  const d = new Date(Number.isFinite(at) && at > 0 ? at : Date.now());
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
var KLINE_WINDOWS = [
  { key: 60, label: "3 月" },
  { key: 120, label: "半年" },
  { key: 250, label: "1 年" }
];
var QUESTION_MAX = 1e3;
function AnalysisTab({ onOpen, configured, onOpenSettings }) {
  const [kw, setKw] = useState2("");
  const [hits, setHits] = useState2([]);
  const [searching, setSearching] = useState2(false);
  const [searchOpen, setSearchOpen] = useState2(false);
  const [picked, setPicked] = useState2(null);
  const [analyzing, setAnalyzing] = useState2(false);
  const [turns, setTurns] = useState2([]);
  const [anMeta, setAnMeta] = useState2(null);
  const [stage, setStage] = useState2("");
  const [error, setError] = useState2("");
  const [copied, setCopied] = useState2(false);
  const [klineWindow2, setKlineWindow] = useState2(60);
  const [draft, setDraft] = useState2("");
  const searchSeq = useRef2(0);
  const boxRef = useRef2(null);
  const aborterRef = useRef2(null);
  const runningRef = useRef2(false);
  const runSeqRef = useRef2(0);
  const abortedRef = useRef2(false);
  const askRef = useRef2(null);
  const turnsRef = useRef2([]);
  turnsRef.current = turns;
  useEffect2(() => {
    const onDoc = (e) => {
      if (boxRef.current !== null && !boxRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, []);
  useEffect2(
    () => () => {
      abortedRef.current = true;
      runSeqRef.current++;
      if (aborterRef.current !== null) {
        try {
          aborterRef.current.abort();
        } catch {
        }
        aborterRef.current = null;
      }
    },
    []
  );
  useEffect2(() => {
    const q = kw.trim();
    if (q === "") {
      setHits([]);
      setSearching(false);
      setSearchOpen(false);
      return;
    }
    const seq = ++searchSeq.current;
    setSearching(true);
    const timer = setTimeout(() => {
      api(API.search + `?kw=${encodeURIComponent(q)}&count=8`).then((d) => {
        if (seq !== searchSeq.current) return;
        setHits((d?.hits ?? []).filter((s) => /^(sh|sz|bj)\d{6}$/.test(normCode(s.code))));
        setSearchOpen(true);
      }).catch(() => {
        if (seq !== searchSeq.current) return;
        setHits([]);
      }).finally(() => {
        if (seq === searchSeq.current) setSearching(false);
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [kw]);
  const pick = (s) => {
    const code = normCode(s.code);
    setPicked({ code, name: s.name, price: s.price, changePct: s.changePct });
    setKw(`${s.name} ${s.code}`);
    setSearchOpen(false);
    setError("");
    setDraft("");
    const cached = readCache(code);
    if (cached !== null) {
      setTurns(cached.turns);
      setAnMeta({
        name: cached.name,
        model: cached.model,
        at: cached.at,
        cached: true,
        data: cached.data,
        klineWindow: cached.klineWindow
      });
      if (KLINE_WINDOWS.some((w) => w.key === cached.klineWindow)) setKlineWindow(cached.klineWindow);
    } else {
      setTurns([]);
      setAnMeta(null);
    }
  };
  const streamInto = useCallback2(async (aborter, target, seq, question = "") => {
    const stale = () => seq !== void 0 && seq !== runSeqRef.current;
    const isFollowup = question !== "";
    setAnalyzing(true);
    setError("");
    setStage("");
    setTurns((prev) => isFollowup ? [...prev, { role: "user", text: question }, { role: "assistant", text: "" }] : [{ role: "assistant", text: "" }]);
    if (!isFollowup) setAnMeta(null);
    let acc = "";
    let meta = null;
    let sawDelta = false;
    const appendDelta = (text) => {
      setTurns((prev) => {
        if (prev.length === 0) return prev;
        const next = prev.slice();
        const lastIdx = next.length - 1;
        const last = next[lastIdx];
        if (last.role !== "assistant") return prev;
        next[lastIdx] = { role: "assistant", text: last.text + text };
        return next;
      });
    };
    try {
      const history = isFollowup ? turnsRef.current.filter((t) => t.text !== "").map((t) => ({ role: t.role, content: t.text })) : [];
      const payload = { code: target.code, name: target.name, klineWindow: klineWindow2 };
      if (isFollowup) {
        payload.question = question;
        payload.turns = history;
      }
      const response = await fetch(API.analysisStream, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: aborter.signal
      });
      if (!response.ok || response.body === null) {
        let msg = `服务返回异常（HTTP ${response.status}）`;
        try {
          const j = await response.json();
          if (typeof j?.error === "string") msg = j.error;
        } catch {
        }
        throw new Error(msg);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let eventName = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          const t = line.endsWith("\r") ? line.slice(0, -1) : line;
          if (t === "") {
            eventName = "";
            continue;
          }
          if (t.startsWith("event:")) {
            eventName = t.slice(6).trim();
            continue;
          }
          if (t.startsWith("data:")) {
            const payloadJson = t.slice(5).trim();
            let json = null;
            try {
              json = JSON.parse(payloadJson);
            } catch {
            }
            if (json === null) continue;
            if (eventName === "stage") {
              if (json.stage === "data" && !stale()) setStage("正在获取行情与资金数据…");
            } else if (eventName === "meta") {
              meta = { name: json.name, model: json.model };
              if (!stale()) {
                setStage("");
                setAnMeta((prev) => ({
                  name: json.name,
                  model: json.model,
                  at: Date.now(),
                  cached: false,
                  data: json.data !== null && typeof json.data === "object" ? json.data : null,
                  klineWindow: Number.isFinite(json.klineWindow) ? json.klineWindow : klineWindow2
                }));
              }
            } else if (eventName === "delta") {
              const text = typeof json.text === "string" ? json.text : "";
              if (text === "") continue;
              if (stale()) continue;
              if (!sawDelta) {
                sawDelta = true;
                setStage("");
              }
              acc += text;
              appendDelta(text);
            } else if (eventName === "error") throw new Error(typeof json.error === "string" ? json.error : "分析失败，请稍后重试");
          }
        }
      }
      if (acc !== "" && !stale()) {
        const at = Date.now();
        const finalTurns = isFollowup ? [...turnsRef.current.filter((t) => t.text !== ""), { role: "user", text: question }, { role: "assistant", text: acc }] : [{ role: "assistant", text: acc }];
        writeCache(target.code, {
          turns: finalTurns,
          name: meta?.name ?? target.name,
          model: meta?.model ?? "",
          at,
          price: Number.isFinite(target.price) ? target.price : null,
          changePct: Number.isFinite(target.changePct) ? target.changePct : null,
          data: meta?.data ?? null,
          klineWindow: klineWindow2
        });
        setStage("");
        setAnMeta((prev) => ({
          name: meta?.name ?? target.name,
          model: meta?.model ?? "",
          at,
          cached: false,
          data: prev?.data ?? null,
          klineWindow: prev?.klineWindow ?? klineWindow2
        }));
      }
    } catch (e) {
      if (abortedRef.current || stale() || e?.name === "AbortError") {
        if (isFollowup && !stale()) setTurns((prev) => prev.length > 0 && prev[prev.length - 1].role === "assistant" && prev[prev.length - 1].text === "" ? prev.slice(0, -1) : prev);
        return;
      }
      setError(describeError(e));
      if (isFollowup) setTurns((prev) => prev.length > 0 && prev[prev.length - 1].role === "assistant" && prev[prev.length - 1].text === "" ? prev.slice(0, -1) : prev);
    } finally {
      if (aborterRef.current === aborter) aborterRef.current = null;
      if (!abortedRef.current && !stale()) setAnalyzing(false);
    }
  }, []);
  const run = useCallback2(async () => {
    if (picked === null || analyzing || runningRef.current) return;
    runningRef.current = true;
    const seq = ++runSeqRef.current;
    try {
      if (turns.length > 0 && !await lkbConfirm("重新生成会清空当前分析与追问记录，确定继续？")) return;
      if (aborterRef.current !== null) {
        try {
          aborterRef.current.abort();
        } catch {
        }
      }
      abortedRef.current = false;
      const aborter = new AbortController();
      aborterRef.current = aborter;
      await streamInto(aborter, picked, seq, "");
    } catch (e) {
      if (seq === runSeqRef.current) setError(describeError(e));
    } finally {
      if (seq === runSeqRef.current) runningRef.current = false;
    }
  }, [picked, analyzing, turns, streamInto]);
  const ask = useCallback2(async () => {
    const q = draft.trim();
    if (q === "" || picked === null || analyzing || runningRef.current) return;
    runningRef.current = true;
    const seq = ++runSeqRef.current;
    try {
      if (aborterRef.current !== null) {
        try {
          aborterRef.current.abort();
        } catch {
        }
      }
      abortedRef.current = false;
      const aborter = new AbortController();
      aborterRef.current = aborter;
      setDraft("");
      await streamInto(aborter, picked, seq, q);
    } catch (e) {
      if (seq === runSeqRef.current) setError(describeError(e));
    } finally {
      if (seq === runSeqRef.current) runningRef.current = false;
      if (!abortedRef.current && askRef.current !== null) {
        try {
          askRef.current.focus();
        } catch {
        }
      }
    }
  }, [draft, picked, analyzing, streamInto]);
  const stop = useCallback2(() => {
    abortedRef.current = true;
    runSeqRef.current++;
    if (aborterRef.current !== null) {
      try {
        aborterRef.current.abort();
      } catch {
      }
      aborterRef.current = null;
    }
    runningRef.current = false;
    setAnalyzing(false);
  }, []);
  const copy = useCallback2(() => {
    const body = turns.filter((t) => t.text !== "");
    if (body.length === 0) return;
    const head = [`【${anMeta?.name ?? picked?.name ?? ""} ${picked?.code ?? ""}】`.trim()];
    const line = [];
    if (Number.isFinite(picked?.price)) line.push(`现价 ${fmtPrice(picked.price, picked.code)}`);
    if (Number.isFinite(picked?.changePct)) line.push(fmtPct(picked.changePct));
    if (line.length > 0) head.push(line.join(" "));
    const tail = [];
    if (anMeta?.model) tail.push(`模型 ${anMeta.model}`);
    if (anMeta?.at) tail.push(stampText(anMeta.at));
    if (tail.length > 0) head.push(tail.join(" · "));
    const rendered = body.length === 1 && body[0].role === "assistant" ? body[0].text : body.map((t) => t.role === "user" ? `【追问】${t.text}` : `【回答】
${t.text}`).join("\n\n");
    const payload = `${head.join("\n")}

${rendered}`;
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = payload;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch {
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(payload).then(done).catch(fallback);
    } else {
      fallback();
    }
  }, [turns, anMeta, picked]);
  return h(
    "div",
    null,
    h(
      "div",
      { className: "lkb-anCard" },
      h("div", { className: "lkb-anTitle" }, "🤖 个股分析"),
      h(
        "div",
        { className: "lkb-anField", ref: boxRef },
        h("div", { className: "lkb-anLabel" }, "输入代码 / 名称 / 拼音首字母搜索个股"),
        h("input", {
          className: "lkb-input",
          value: kw,
          onInput: (e) => setKw(e.target.value),
          onFocus: () => hits.length > 0 && setSearchOpen(true),
          placeholder: "如 600519 / 贵州茅台 / gzmt",
          spellcheck: "false"
        }),
        searching ? h("div", { className: "lkb-status", style: { marginTop: 6 } }, "搜索中…") : null,
        searchOpen && hits.length > 0 ? h(
          "div",
          { className: "lkb-anResults" },
          hits.map(
            (s) => h(
              "div",
              { key: s.code, className: "lkb-anHit", onClick: () => pick(s) },
              h("span", { className: "lkb-name", style: { flex: 1 } }, s.name),
              h("span", { className: "lkb-code" }, s.code),
              h("span", { className: "lkb-anPct " + trend(s.changePct) }, s.price === null || s.price === void 0 ? "—" : fmtPrice(s.price, s.code)),
              h("span", { className: "lkb-anPct " + trend(s.changePct) }, s.changePct === null || s.changePct === void 0 ? "—" : fmtPct(s.changePct))
            )
          )
        ) : null
      ),
      picked === null ? h("div", { className: "lkb-empty" }, "先在搜索框里选一只股票，再点「开始分析」") : h(
        "div",
        { className: "lkb-anPicked" },
        h("span", { className: "lkb-name" }, picked.name),
        h("span", { className: "lkb-code" }, picked.code),
        picked.price !== null && picked.price !== void 0 ? h("span", { className: "lkb-anPct " + trend(picked.changePct) }, fmtPrice(picked.price, picked.code)) : null,
        picked.changePct !== null && picked.changePct !== void 0 ? h("span", { className: "lkb-anPct " + trend(picked.changePct) }, fmtPct(picked.changePct)) : null,
        h("span", { style: { flex: 1 } }),
        h("button", { className: "lkb-btnGhost", onClick: () => onOpen(picked.code, picked.name) }, "打开详情"),
        configured ? h(
          "button",
          { className: "lkb-btn", onClick: analyzing ? stop : run, disabled: false },
          analyzing ? "停止生成" : turns.length === 0 ? "开始分析" : "重新生成"
        ) : h("button", { className: "lkb-btn", onClick: onOpenSettings }, "去配置模型")
      ),
      // K 线窗口：影响喂给模型的日线根数（进而影响 MA60/MA120 与区间分位
      // 能否算出）。放在分析按钮下方，改完下次生成生效。
      picked === null ? null : h(
        "div",
        { className: "lkb-anWindowRow" },
        h("span", { className: "lkb-anLabel" }, "分析所用 K 线窗口"),
        h(
          "div",
          { className: "lkb-seg", role: "radiogroup", "aria-label": "K 线窗口" },
          KLINE_WINDOWS.map(
            (w) => h(
              "button",
              {
                key: w.key,
                type: "button",
                className: "lkb-segBtn",
                "data-active": klineWindow2 === w.key ? "true" : "false",
                // 已有结果时切换不会立即重算，明确告知用户需要重新生成，
                // 避免"我改了但结论没变"的困惑。
                title: turns.length > 0 ? `切换后需点「重新生成」才会生效` : `使用近 ${w.key} 个交易日日线`,
                onClick: () => setKlineWindow(w.key)
              },
              w.label
            )
          )
        ),
        turns.length > 0 && anMeta?.klineWindow !== null && anMeta?.klineWindow !== void 0 && anMeta.klineWindow !== klineWindow2 ? h("span", { className: "lkb-anWindowHint" }, "当前结果基于 " + (KLINE_WINDOWS.find((w) => w.key === anMeta.klineWindow)?.label ?? anMeta.klineWindow) + "，需重新生成") : null
      ),
      error === "" ? null : h("div", { className: "lkb-error", style: { marginTop: 10 } }, error),
      // 取数阶段反馈：服务端要打多个上游，这段时间没有任何输出，
      // 不给提示的话界面看起来像卡住了。
      analyzing && stage !== "" && turns.length === 0 ? h("div", { className: "lkb-anStage" }, h("span", { className: "lkb-spinner" }), h("span", null, stage)) : null,
      turns.length === 0 ? null : h(
        "div",
        null,
        // 对话区：首轮是分析正文，之后 user/assistant 交替。
        h(
          "div",
          { className: "lkb-anThread" },
          turns.map(
            (t, i) => t.role === "user" ? h("div", { key: i, className: "lkb-anAsk" }, t.text) : h("div", { key: i, className: "lkb-anReply" }, t.text)
          )
        ),
        h(
          "div",
          { className: "lkb-anResultBar" },
          h(
            "span",
            { className: "lkb-status", style: { flex: 1 } },
            `个股分析 · ${anMeta?.name ?? picked.name}${anMeta?.model ? " · " + anMeta.model : ""}`
          ),
          anMeta?.at ? h(
            "span",
            { className: "lkb-anAgo", title: stampText(anMeta.at) },
            `${anMeta.cached ? "缓存" : "生成于"} ${agoText(anMeta.at)}`
          ) : null,
          h("button", { className: "lkb-btnGhost", onClick: copy }, copied ? "已复制" : "复制"),
          analyzing ? h("button", { className: "lkb-btnGhost", onClick: stop }, "停止") : h("button", { className: "lkb-btnGhost", onClick: run, disabled: !configured }, "重新生成")
        ),
        // 数据齐备情况：让用户知道这次分析"看到了什么"，
        // 缺哪一项就知道哪部分结论不可靠。
        dataBadges(anMeta?.data)
      ),
      // 追问输入：只有已有分析、且已配置模型时才显示。
      turns.length === 0 || !configured ? null : h(
        "div",
        { className: "lkb-anAskRow" },
        h("input", {
          ref: askRef,
          className: "lkb-input",
          value: draft,
          maxLength: QUESTION_MAX,
          onInput: (e) => setDraft(e.target.value),
          // Enter 直接发送（中文输入法组合中的 Enter 不触发，
          // 否则拼音选词会被误当成提交）。
          onKeyDown: (e) => {
            if (e.key !== "Enter") return;
            if (e.nativeEvent?.isComposing === true || e.isComposing === true) return;
            e.preventDefault();
            ask();
          },
          placeholder: analyzing ? "生成中，可先点「停止」再追问…" : "追问，例如：它的负债率在行业里算高吗？",
          spellcheck: "false",
          disabled: analyzing
        }),
        h(
          "button",
          { className: "lkb-btn", onClick: analyzing ? stop : ask, disabled: !analyzing && draft.trim() === "" },
          analyzing ? "停止" : "追问"
        )
      )
    )
  );
}
var DATA_LABELS = [
  ["quote", "行情"],
  ["kline", "K线"],
  ["f10", "财报"],
  ["fflow", "资金流"],
  ["news", "新闻"],
  ["sectors", "板块"]
];
function dataBadges(flags) {
  if (flags === null || flags === void 0) return null;
  const known = DATA_LABELS.filter(([k]) => typeof flags[k] === "boolean");
  if (known.length === 0) return null;
  const missing = known.filter(([k]) => flags[k] !== true).map(([, label]) => label);
  return h(
    "div",
    { className: "lkb-anData" },
    known.map(
      ([k, label]) => h(
        "span",
        {
          key: k,
          className: "lkb-anDataItem",
          "data-on": flags[k] === true ? "true" : "false",
          title: flags[k] === true ? `${label}：已用于本次分析` : `${label}：本次未取到，相关结论可能不完整`
        },
        label
      )
    ),
    missing.length > 0 ? h("span", { className: "lkb-anDataNote" }, `缺 ${missing.join(" / ")}`) : null
  );
}

// src/client/otc-fund-tab.js
var SORT_LABELS2 = {
  name: "基金",
  nav: "最新净值",
  dist: "盈亏",
  costNav: "成本",
  shares: "份额",
  pnl: "浮盈"
};
function num(v) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}
function clockOf(iso) {
  const t = String(iso ?? "");
  const m = /T(\d{2}:\d{2}:\d{2})/.exec(t);
  return m === null ? t : m[1];
}
function EditableCell({ value, display, placeholder, onSave }) {
  const [editing, setEditing] = useState2(false);
  const [draft, setDraft] = useState2("");
  const start = (e) => {
    e.stopPropagation();
    setDraft(value === null || value === void 0 ? "" : String(value));
    setEditing(true);
  };
  const commit = () => {
    const raw = draft.trim();
    setEditing(false);
    if (raw === "") {
      onSave(null);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onSave(parsed);
  };
  if (!editing) {
    const empty = value === null || value === void 0;
    return h(
      "span",
      { className: "lkb-posCell" + (empty ? " lkb-posEmpty" : ""), title: "点击修改", onClick: start },
      empty ? placeholder : display
    );
  }
  return h("input", {
    className: "lkb-input",
    style: { width: 88, padding: "3px 6px", fontSize: 11 },
    value: draft,
    autoFocus: true,
    placeholder,
    onClick: (e) => e.stopPropagation(),
    onChange: (e) => setDraft(e.target.value),
    onKeyDown: (e) => {
      e.stopPropagation();
      if (e.key === "Enter") commit();
      else if (e.key === "Escape") setEditing(false);
    },
    onBlur: commit
  });
}
function OtcFundTab({ active = true, onOpen, bump = 0 }) {
  const [data, setData] = useState2(null);
  const [loading, setLoading] = useState2(true);
  const [error, setError] = useState2("");
  const [saving, setSaving] = useState2(false);
  const [msg, setMsg] = useState2("");
  const seqRef = useRef2(0);
  const load = useCallback2(() => {
    const seq = ++seqRef.current;
    return api(API.otcFundSnapshot).then((d) => {
      if (seq !== seqRef.current) return;
      setData({
        funds: Array.isArray(d?.funds) ? d.funds : [],
        summary: d?.summary !== null && typeof d?.summary === "object" ? d.summary : {},
        updatedAt: typeof d?.updatedAt === "string" ? d.updatedAt : ""
      });
      setError("");
    }).catch((e) => {
      if (seq !== seqRef.current) return;
      setError(describeError(e));
    }).finally(() => {
      if (seq === seqRef.current) setLoading(false);
    });
  }, []);
  useEffect2(() => {
    load();
  }, [load]);
  useInterval(load, active ? 3e4 : null);
  useEffect2(() => {
    if (msg === "") return;
    const timer = setTimeout(() => setMsg(""), 8e3);
    return () => clearTimeout(timer);
  }, [msg]);
  const mutate = useCallback2((body2) => api(API.otcFundMutate, { method: "POST", body: body2 }), []);
  useEffect2(() => {
    if (bump > 0) load();
  }, [bump]);
  const saveField = (fund, patch) => {
    const shares = patch.shares !== void 0 ? patch.shares : num(fund.shares);
    const costNav = patch.costNav !== void 0 ? patch.costNav : num(fund.costNav);
    if (shares === null || !(shares > 0)) {
      setMsg("份额需为大于 0 的数字");
      return;
    }
    if (costNav === null || !(costNav > 0)) {
      setMsg("成本净值需为大于 0 的数字");
      return;
    }
    setSaving(true);
    mutate({ action: "upsert", code: fund.code, name: fund.name, shares, costNav }).then(() => {
      setMsg(`已保存 ${fund.code}`);
      load();
    }).catch(notifyFailure("保存基金持仓")).finally(() => setSaving(false));
  };
  const funds = data?.funds ?? [];
  const sortGetters = {
    name: (f) => f?.name || f?.code || "",
    nav: (f) => {
      const estimate = f?.estimateAvailable === true;
      return estimate ? num(f?.estimateNav) ?? num(f?.latestNav) : num(f?.latestNav);
    },
    dist: (f) => num(f?.distanceToCostPct),
    costNav: (f) => num(f?.costNav),
    shares: (f) => num(f?.shares),
    pnl: (f) => num(f?.pnl)
  };
  const commitFundOrder = useCallback2(
    (codes) => mutate({ action: "reorder", codes }).then(() => load()).catch((e) => {
      setMsg(`保存排序失败：${describeError(e)}`);
      throw e;
    }),
    [mutate, load]
  );
  const table = useTableSort(funds, sortGetters, commitFundOrder);
  const sortedFunds = table.sorted;
  const summary = data?.summary ?? {};
  const fundPnl = num(summary.fundTotalPnl);
  const marketValue = num(summary.fundMarketValue);
  const totalCost = num(summary.fundTotalCost);
  const returnPct = num(summary.fundTotalReturnPct);
  const yesterdayPnl = num(summary.fundYesterdayPnl);
  const yesterdayPct = num(summary.fundYesterdayPct);
  const yesterdayDate = typeof summary.fundYesterdayDate === "string" ? summary.fundYesterdayDate : "";
  const updated = data?.updatedAt === void 0 || data?.updatedAt === "" ? "" : clockOf(data.updatedAt);
  const summaryBar = h(
    "div",
    // 与自选页汇总条同构（.lkb-posSummary / .lkb-posTag）：市值 / 成本 / 浮动盈亏 / 收益率，
    // 指标全部由 Host 算好，这里只渲染。
    { className: "lkb-posSummary" },
    h("span", { className: "lkb-posTag" }, `基金 ${funds.length} 只`),
    h("span", null, "市值 ", h("b", null, fmtAmount(marketValue))),
    h("span", null, "成本 ", h("b", null, fmtAmount(totalCost))),
    // A 股口径：盈利红、亏损绿（trend() 与自选页持仓汇总同一套，别反过来）。
    h("span", null, "浮动盈亏 ", h("b", { className: trend(fundPnl) }, fmtSign(fundPnl))),
    returnPct === null ? null : h("span", null, "收益率 ", h("b", { className: trend(returnPct) }, fmtPct(returnPct))),
    h(
      "span",
      {
        title: yesterdayDate === "" ? "份额 × 最近两个已披露净值之差（基金净值每日披露一次，最新一期即昨日涨跌）" : `份额 × 最近两个已披露净值之差，本期净值日 ${yesterdayDate}`
      },
      "昨日参考盈亏 ",
      yesterdayPnl === null ? h("b", { className: "lkb-posEmpty" }, "—") : h("b", { className: trend(yesterdayPnl) }, fmtSign(yesterdayPnl)),
      yesterdayPct === null || yesterdayPnl === null ? null : h("b", { className: trend(yesterdayPct) }, `　${fmtPct(yesterdayPct)}`)
    ),
    updated === "" ? null : h("span", { className: "lkb_fundDim" }, `更新于 ${updated}`)
  );
  const body = !(data !== null) && loading ? h("div", { className: "lkb-empty" }, "加载中…") : funds.length === 0 ? h("div", { className: "lkb-empty" }, "暂无基金持仓。到「行情」页搜索基金，打开详情后点「加入基金」即可跟踪盈亏与浮盈。") : h(
    "table",
    null,
    // 真正的 <table>：th/td 全部走 .lkb_card 那套表格样式（白底圆角、11px 表头、
    // 行分隔线、悬停左侧主色条），与自选页/行情页的表格在结构上就是同一样东西。
    h(
      "thead",
      null,
      h(
        "tr",
        null,
        h(SortableTh, { label: "基金", colKey: "name", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
        h(SortableTh, { label: "最新净值", colKey: "nav", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort }),
        h(SortableTh, { label: "盈亏", colKey: "dist", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按盈亏百分比排序（相对成本净值的盈亏，分母是成本净值）" }),
        h(SortableTh, { label: "成本", colKey: "costNav", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按成本净值排序；点单元格可直接改" }),
        h(SortableTh, { label: "份额", colKey: "shares", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按持有份额排序；点单元格可直接改" }),
        h(SortableTh, { label: "浮盈", colKey: "pnl", sortKey: table.sortKey, sortDir: table.sortDir, onToggle: table.toggleSort, title: "点击按浮动盈亏排序（按份额与最新净值计算）" })
      )
    ),
    h(
      "tbody",
      null,
      sortedFunds.map((fund, rowIndex) => {
        const code = String(fund.code ?? "");
        const dist = num(fund.distanceToCostPct);
        const estimate = fund.estimateAvailable === true;
        const nav = estimate ? num(fund.estimateNav) ?? num(fund.latestNav) : num(fund.latestNav);
        const rowPnl = num(fund.pnl);
        return h(
          "tr",
          { key: code, onClick: () => onOpen(fund), ...rowHover({ kind: "fund", code, name: fund?.name, fund }), ...table.dragProps(rowIndex), "data-dragging": table.dragging === rowIndex ? "true" : void 0, "data-dragover": table.overIndex === rowIndex ? "true" : void 0 },
          h(
            "td",
            null,
            h("span", { className: "lkb-name" }, fund.name || code),
            h("span", { className: "lkb-code" }, code),
            fund.stale === true ? h("span", { className: "lkb_fundFlag", title: "宿主在披露窗口内未取到新净值" }, "数据未更新") : null
          ),
          h(
            "td",
            null,
            h("span", { className: "lkb_fundNavVal" }, fmt(nav, 4)),
            h("span", { className: "lkb_fundBadge", "data-est": estimate ? "true" : "false" }, estimate ? "估值" : "已披露"),
            h("span", { className: "lkb_fundDim" }, estimate ? fund.estimateTime || "估值中" : fund.latestDate || "—")
          ),
          h("td", { className: trend(dist) }, dist === null ? "—" : fmtPct(dist)),
          h(
            "td",
            { onClick: (e) => e.stopPropagation() },
            h(EditableCell, {
              value: num(fund.costNav),
              display: fmt(fund.costNav, 4),
              placeholder: "+成本",
              onSave: (v) => saveField(fund, { costNav: v })
            })
          ),
          h(
            "td",
            { onClick: (e) => e.stopPropagation() },
            h(EditableCell, {
              value: num(fund.shares),
              display: fund.shares === null || fund.shares === void 0 ? "—" : String(fund.shares),
              placeholder: "+份额",
              onSave: (v) => saveField(fund, { shares: v })
            })
          ),
          h("td", { className: trend(rowPnl) }, rowPnl === null ? "—" : fmtSign(rowPnl))
        );
      })
    )
  );
  return h(
    "div",
    // 必须挂一个类：没有它整页就没有基准字号，会继承浏览器默认 16px，
    // 而面板其它页（.lkb_card table）是 12.5px，看起来就"字体不一致"。
    { className: "lkb_fundPage" },
    data === null ? null : summaryBar,
    // 轮询失败时不再清空已有内容：错误条挂在上面，下方仍显示上一份快照（行情类
    // 页面最忌讳"抖一下就把表格换成一行红字"）。
    error === "" ? null : h("div", { className: "lkb-error" }, error),
    // 排序提示：与自选页同一句式的说明（拖拽在按列排序时暂停）。
    funds.length === 0 ? null : h(
      "div",
      { className: "lkb-sortHint" },
      table.sortKey === null ? "点表头可按列排序；按住行拖动可自定义顺序" : `当前按「${SORT_LABELS2[table.sortKey] ?? table.sortKey}」${table.sortDir === "asc" ? "升序" : "降序"}排列，拖拽自定义顺序已暂停；再点表头可取消排序`
    ),
    body
  );
}

// src/client/settings.js
var THEME_OPTIONS = [
  { key: "system", label: "跟随系统" },
  { key: "light", label: "浅色" },
  { key: "dark", label: "深色" }
];
var PROVIDERS = [
  { key: "deepseek", label: "DeepSeek", api: "openai", baseUrl: "https://api.deepseek.com/v1", models: ["deepseek-chat", "deepseek-reasoner"] },
  { key: "openai", label: "OpenAI", api: "openai", baseUrl: "https://api.openai.com/v1", models: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "o3-mini"] },
  { key: "anthropic", label: "Anthropic Claude", api: "anthropic", baseUrl: "https://api.anthropic.com", models: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest", "claude-3-7-sonnet-latest", "claude-sonnet-4-20250514"] },
  { key: "moonshot", label: "Moonshot Kimi", api: "openai", baseUrl: "https://api.moonshot.cn/v1", models: ["moonshot-v1-8k", "moonshot-v1-32k", "kimi-k2-0711-preview"] },
  { key: "zhipu", label: "智谱 GLM", api: "openai", baseUrl: "https://open.bigmodel.cn/api/paas/v4", models: ["glm-4-flash", "glm-4-air", "glm-4-plus", "glm-4.5"] },
  { key: "qwen", label: "通义千问", api: "openai", baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", models: ["qwen-turbo", "qwen-plus", "qwen-flash", "qwen-max"] },
  { key: "bai", label: "b.ai", api: "openai", baseUrl: "https://api.b.ai/v1", models: ["mimo-v2.5", "qwen3.8-flash"] },
  { key: "custom", label: "自定义", api: "openai", baseUrl: "", models: [] }
];
function providerByBaseUrl(baseUrl) {
  const b = String(baseUrl ?? "").trim().replace(/\/+$/, "");
  if (b === "") return null;
  return PROVIDERS.find((p) => p.baseUrl.replace(/\/+$/, "") === b) ?? null;
}
function SettingsDialog({ onClose }) {
  const [theme, setThemeState] = useState2(getTheme());
  const [provider, setProvider] = useState2("custom");
  const [protocol, setProtocol] = useState2("openai");
  const [baseUrl, setBaseUrl] = useState2("");
  const [model, setModel] = useState2("");
  const [modelOptions, setModelOptions] = useState2([]);
  const [apiKey, setApiKey] = useState2("");
  const [maskedKey, setMaskedKey] = useState2("");
  const [saving, setSaving] = useState2(false);
  const [fetching, setFetching] = useState2(false);
  const [msg, setMsg] = useState2("");
  useEffect2(() => {
    const c = getAnalysisConfig();
    const p = providerByBaseUrl(c.baseUrl);
    setBaseUrl(c.baseUrl);
    setModel(c.model);
    setMaskedKey(c.maskedKey);
    setProtocol(c.api === "anthropic" ? "anthropic" : c.api === "responses" ? "responses" : "openai");
    setApiKey("");
    setMsg("");
    if (p !== null) {
      setProvider(p.key);
      setModelOptions(p.models.includes(c.model) ? p.models : [...p.models, c.model]);
    } else {
      setProvider("custom");
      setModelOptions(c.model !== "" ? [c.model] : []);
    }
  }, []);
  useEffect2(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  const onProvider = (key) => {
    setProvider(key);
    const p = PROVIDERS.find((x) => x.key === key);
    setProtocol(p?.api ?? "openai");
    setBaseUrl(p?.baseUrl ?? "");
    setModelOptions(p?.models ?? []);
    setModel("");
  };
  const onBaseUrl = (v) => {
    setBaseUrl(v);
    const p = providerByBaseUrl(v);
    if (p !== null) {
      setProvider(p.key);
      setProtocol(p.api);
    } else {
      setProvider("custom");
    }
  };
  const fetchModels = () => {
    const b = baseUrl.trim();
    if (b === "" || !/^https?:\/\//i.test(b)) {
      setMsg("请先填写正确的 API 地址");
      return;
    }
    setFetching(true);
    setMsg("");
    api(API.analysisModels, { method: "POST", body: { baseUrl: b, apiKey: apiKey.trim(), api: protocol } }).then((d) => {
      const list = (d?.models ?? []).filter((x) => typeof x === "string" && x !== "");
      if (list.length > 0) {
        setModelOptions(list);
        setMsg(`已获取 ${list.length} 个模型`);
      } else {
        setMsg("未获取到模型列表");
      }
    }).catch((e) => setMsg(describeError(e))).finally(() => setFetching(false));
  };
  const save = () => {
    const b = baseUrl.trim();
    const m = model.trim();
    if (b === "" || m === "") {
      setMsg("API 地址与模型名不能为空");
      return;
    }
    setSaving(true);
    setMsg("");
    saveAnalysisConfig({ baseUrl: b, apiKey: apiKey.trim(), model: m, api: protocol }).then((d) => {
      setMaskedKey(d?.apiKey ?? "");
      setApiKey("");
      setMsg(d?.written === false ? "保存失败：配置未能写入，请重试" : "已保存");
    }).catch((e) => setMsg(describeError(e))).finally(() => setSaving(false));
  };
  return h(
    "div",
    {
      className: "lkb_settingsMask",
      onMouseDown: (e) => e.stopPropagation(),
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      }
    },
    h(
      "div",
      { className: "lkb_settingsBox", role: "dialog", "aria-label": "全局设置" },
      h(
        "div",
        { className: "lkb-settingsHead" },
        h("span", { className: "lkb-settingsTitle" }, "⚙️ 全局设置 · AI 模型"),
        h("button", { className: "lkb_close", title: "关闭", onClick: onClose }, "✕")
      ),
      h(
        "div",
        { className: "lkb-settingsBody" },
        h(
          "div",
          { className: "lkb-settingsSection" },
          h("div", { className: "lkb-settingsSectionTitle" }, "主题"),
          h(
            "div",
            { className: "lkb-seg", role: "radiogroup", "aria-label": "主题" },
            THEME_OPTIONS.map(
              (t) => h(
                "button",
                {
                  key: t.key,
                  type: "button",
                  className: "lkb-segBtn",
                  "data-active": theme === t.key ? "true" : "false",
                  onClick: () => {
                    setTheme(t.key);
                    setThemeState(t.key);
                  }
                },
                t.label
              )
            )
          )
        ),
        h("div", { className: "lkb-settingsDivider" }),
        h("div", { className: "lkb-settingsSectionTitle" }, "AI 模型"),
        h(
          "div",
          { className: "lkb-anField", style: { marginBottom: 10 } },
          h("div", { className: "lkb-anLabel" }, "模型服务商"),
          h(
            "select",
            { className: "lkb-input", value: provider, onChange: (e) => onProvider(e.target.value) },
            PROVIDERS.map((p) => h("option", { key: p.key, value: p.key }, p.label))
          )
        ),
        h(
          "div",
          { className: "lkb-anField", style: { marginBottom: 10 } },
          h("div", { className: "lkb-anLabel" }, "API 协议（切服务商自动填，也可手动改）"),
          h(
            "select",
            { className: "lkb-input", value: protocol, onChange: (e) => setProtocol(e.target.value) },
            h("option", { value: "openai" }, "OpenAI 兼容（/chat/completions）"),
            h("option", { value: "responses" }, "OpenAI Responses（/v1/responses）"),
            h("option", { value: "anthropic" }, "Anthropic 原生（/v1/messages）")
          )
        ),
        h(
          "div",
          { className: "lkb-anField", style: { marginBottom: 10 } },
          h("div", { className: "lkb-anLabel" }, "API 地址（可改）"),
          h("input", {
            className: "lkb-input",
            value: baseUrl,
            onInput: (e) => onBaseUrl(e.target.value),
            placeholder: "https://api.deepseek.com/v1",
            spellcheck: "false"
          })
        ),
        h(
          "div",
          { className: "lkb-anField", style: { marginBottom: 10 } },
          h("div", { className: "lkb-anLabel" }, "模型（下拉选择或直接输入）"),
          h(
            "div",
            { className: "lkb-anModelRow" },
            h("input", {
              className: "lkb-input",
              value: model,
              onInput: (e) => setModel(e.target.value),
              placeholder: "选择或输入模型名",
              list: "lkb-model-list",
              spellcheck: "false"
            }),
            h("datalist", { id: "lkb-model-list" }, modelOptions.map((m) => h("option", { key: m, value: m }))),
            h("button", { className: "lkb-btnGhost", onClick: fetchModels, disabled: fetching }, fetching ? "获取中…" : "获取模型")
          )
        ),
        h(
          "div",
          { className: "lkb-anField" },
          h("div", { className: "lkb-anLabel" }, "API 密钥（留空则不修改已存密钥）"),
          h("input", {
            className: "lkb-input",
            type: "password",
            value: apiKey,
            onInput: (e) => setApiKey(e.target.value),
            placeholder: maskedKey !== "" ? "已设置（留空保持不变）" : "sk-…",
            autocomplete: "off"
          })
        ),
        h(
          "div",
          { className: "lkb-settingsActions" },
          h("button", { className: "lkb-btn", onClick: save, disabled: saving }, saving ? "保存中…" : "保存"),
          h("button", { className: "lkb-btnGhost", onClick: onClose }, "关闭"),
          msg === "" ? null : h("span", { className: "lkb-status" }, msg)
        )
      )
    )
  );
}

// lib/identity.js
var DISPLAY_NAME = "持仓看板";
var PLUGIN_NAME = "dsh-portfolio";

// assets/icon.svg
var icon_default = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n  <path d="M3 3v18h18"/>\n  <path d="M18 17V9"/>\n  <path d="M13 17V5"/>\n  <path d="M8 17v-3"/>\n</svg>\n';

// src/client/icon.js
var BRAND_ICON_SVG = icon_default.trim();

// src/client/panel.js
var TABS = [
  { key: "indices", label: "大盘" },
  { key: "market", label: "行情" },
  { key: "watchlist", label: "自选" },
  { key: "screener", label: "选股" },
  { key: "news", label: "快讯" },
  { key: "analysis", label: "分析" },
  { key: "otcFund", label: "基金" }
];
var TAB_ICONS = {
  // 大盘：柱状图（指数概览）
  indices: [
    ["path", { d: "M3 3v16.5A1.5 1.5 0 0 0 4.5 21H21" }],
    ["path", { d: "M17.5 18V10" }],
    ["path", { d: "M12.5 18V6" }],
    ["path", { d: "M7.5 18v-5" }]
  ],
  // 行情：K 线（报价板）
  market: [
    ["path", { d: "M8 3v2.5" }],
    ["rect", { x: 5.75, y: 5.5, width: 4.5, height: 8, rx: 1 }],
    ["path", { d: "M8 13.5V17" }],
    ["path", { d: "M16 6v2" }],
    ["rect", { x: 13.75, y: 8, width: 4.5, height: 9, rx: 1 }],
    ["path", { d: "M16 17v3" }]
  ],
  // 自选：五角星（key 必须与 TABS 里的 key 一致，否则 tabIcon() 拿到空数组、
  // 这个标签就没有图标——之前写成 star 而 TABS 用的是 watchlist，正是这个 bug）
  watchlist: [["path", { d: "M12 3.6l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.87l-5.2 2.73.99-5.78-4.21-4.1 5.82-.85z" }]],
  // 选股：漏斗筛选
  screener: [
    ["path", { d: "M3.5 5.5h17" }],
    ["path", { d: "M6.5 12h11" }],
    ["path", { d: "M10 18.5h4" }]
  ],
  // 快讯：报纸
  news: [
    ["path", { d: "M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5V19H5.5A1.5 1.5 0 0 1 4 17.5z" }],
    ["path", { d: "M16 9h2.5A1.5 1.5 0 0 1 20 10.5v6a2.5 2.5 0 0 1-2.5 2.5" }],
    ["path", { d: "M7 8.5h6" }],
    ["path", { d: "M7 12.5h6" }]
  ],
  // 分析：双星（AI 火花）
  analysis: [
    ["path", { d: "M12 3.5l1.9 4.35 4.35 1.9-4.35 1.9L12 16l-1.9-4.35-4.35-1.9 4.35-1.9z" }],
    ["path", { d: "M18.5 15.5l.9 2.05 2.05.9-2.05.9-.9 2.05-.9-2.05-2.05-.9 2.05-.9z" }]
  ],
  // 场外基金：净值曲线（坐标轴 + 右上趋势线与箭头）。
  otcFund: [
    ["path", { d: "M3 3v16.5A1.5 1.5 0 0 0 4.5 21H21" }],
    ["path", { d: "M7 14.8l3.8-4.2 3 2.7 4.7-5.6" }],
    ["path", { d: "M15.6 7.7h2.9v2.9" }]
  ]
};
function tabIcon(key) {
  const paths = TAB_ICONS[key] ?? [];
  return h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      focusable: "false"
    },
    paths.map(([tag, attrs], i) => h(tag, { key: i, ...attrs }))
  );
}
function escTarget(view) {
  if (view.drill === true) return "drill";
  return null;
}
function PortfolioPage() {
  const [tab, setTab] = useState2("indices");
  const [drill, setDrill] = useState2(null);
  const [floats, setFloats] = useState2([]);
  const [watchCodes, setWatchCodes] = useState2([]);
  const [watchBump, setWatchBump] = useState2(0);
  const [settingsOpen, setSettingsOpen] = useState2(false);
  const analysisCfg2 = useAnalysisConfig();
  useEffect2(() => {
    loadAnalysisConfig();
  }, []);
  const openStock = useCallback2((rawCode, rawName) => {
    const code = normCode(rawCode ?? "");
    if (!/^(sh|sz|bj)\d{6}$/.test(code)) return;
    hidePreview(true);
    const name = rawName ?? rawCode;
    const isIndex = /^(sh000|sz399|sh899|bj899)/.test(code);
    setDrill({ kind: "stock", code, name, isIndex });
  }, []);
  const openFund = useCallback2((raw, maybeName) => {
    const fund = typeof raw === "object" && raw !== null ? raw : { code: raw, name: maybeName };
    const code = String(fund?.code ?? "");
    if (!/^\d{6}$/.test(code)) return;
    hidePreview(true);
    setDrill({ kind: "fund", code, name: fund?.name ?? code, fund });
  }, []);
  const bumpWatch = () => setWatchBump((v) => v + 1);
  const [fundBump, setFundBump] = useState2(0);
  const bumpFund = () => setFundBump((v) => v + 1);
  const pinFloat = useCallback2((sel, ev) => {
    if (sel === null || sel === void 0) return;
    const at = ev !== null && ev !== void 0 && typeof ev.clientX === "number" ? { x: ev.clientX, y: ev.clientY } : null;
    setFloats((prev) => {
      const exist = prev.find((f) => f.code === sel.code);
      const z = (prev.reduce((m, f) => Math.max(m, f.z), 100) ?? 100) + 1;
      if (exist) return prev.map((f) => f.code === sel.code ? { ...f, z, at: at ?? f.at } : f);
      const k = prev.length;
      return [...prev, { ...sel, id: `${sel.code}-${z}`, x: 24 + k * 28, y: 96 + k * 24, at, z }];
    });
  }, []);
  const closeFloat = (code) => setFloats((prev) => prev.filter((f) => f.code !== code));
  const focusFloat = (code) => setFloats((prev) => {
    const z = (prev.reduce((m, f) => Math.max(m, f.z), 100) ?? 100) + 1;
    return prev.map((f) => f.code === code ? { ...f, z } : f);
  });
  const [confirmReq, setConfirmReq] = useState2(null);
  const [toasts, setToasts] = useState2([]);
  const dismissToast = useCallback2((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  useEffect2(() => {
    return onToast((toast) => {
      setToasts((prev) => [...prev.slice(-3), toast]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== toast.id)), 1e4);
    });
  }, []);
  useEffect2(() => {
    const fn = (req) => setConfirmReq(req);
    confirmListeners.add(fn);
    return () => confirmListeners.delete(fn);
  }, []);
  useEffect2(() => {
    return () => {
      closeConfirm(false);
    };
  }, []);
  useEffect2(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      const t = e.target;
      if (t !== null && t !== void 0 && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (escTarget({ drill: drill !== null }) === "drill") setDrill(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drill]);
  useEffect2(() => {
    let alive = true;
    const refresh = () => api(API.watchlist).then((d) => {
      if (alive) setWatchCodes((d.watchlist ?? []).map((e) => normCode(e.code)));
    }).catch(() => {
    });
    refresh();
    const timer = setInterval(refresh, 2e4);
    window.addEventListener("leekbox:watchlist-changed", refresh);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("leekbox:watchlist-changed", refresh);
    };
  }, []);
  const [_clockTick, setClockTick] = useState2(0);
  useInterval(() => setClockTick((v) => (v + 1) % 1e6), 30 * 1e3);
  const onTabKeyDown = (e) => {
    const { key } = e;
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
    e.preventDefault();
    const from = TABS.findIndex((t) => t.key === tab);
    const to = key === "Home" ? 0 : key === "End" ? TABS.length - 1 : key === "ArrowLeft" ? (from - 1 + TABS.length) % TABS.length : (from + 1) % TABS.length;
    setTab(TABS[to].key);
    const nodes = e.currentTarget.querySelectorAll("button.lkb_tab");
    if (nodes[to] !== void 0) nodes[to].focus();
  };
  const tabBadge = (key) => key === "watchlist" && watchCodes.length > 0 ? watchCodes.length : null;
  const mkt = marketOpenLabel();
  const body = tab === "indices" ? h(IndicesTab, { onOpen: openStock }) : tab === "market" ? h(MarketTab, { onOpen: openStock, onOpenFund: openFund, watchCodes }) : tab === "watchlist" ? h(WatchlistTab, { onOpen: openStock, bump: watchBump }) : tab === "screener" ? h(ScreenerTab, { onOpen: openStock, watchCodes }) : tab === "analysis" ? h(AnalysisTab, { onOpen: openStock, configured: analysisCfg2.configured, onOpenSettings: () => setSettingsOpen(true) }) : tab === "otcFund" ? h(OtcFundTab, { onOpen: openFund, bump: fundBump }) : h(NewsTab, { onOpen: openStock });
  return h(
    "div",
    { className: "lkb-page" },
    h(
      "div",
      { className: "lkb_head" },
      h("span", { className: "lkb_headTitle" }, h("span", { className: "lkb-logo", dangerouslySetInnerHTML: { __html: BRAND_ICON_SVG } }), DISPLAY_NAME),
      h(
        "div",
        { className: "lkb_headRight" },
        h("span", { className: "lkb_mktStatus", "data-open": mkt.open ? "true" : "false", title: calendarHint() }, mkt.label),
        h("button", { className: "lkb_settingsBtn", title: "全局设置", onClick: () => setSettingsOpen(true) }, "⚙️")
      )
    ),
    // 钻取子页态隐藏页签栏（子页面包屑承担导航）。
    drill === null ? h(
      "div",
      { className: "lkb_tabBar", role: "tablist", "aria-label": `${DISPLAY_NAME}面板`, onKeyDown: onTabKeyDown },
      h(
        "div",
        { className: "lkb_tabTrack" },
        TABS.map((t) => {
          const active = tab === t.key;
          const badge = tabBadge(t.key);
          return h(
            "button",
            {
              key: t.key,
              type: "button",
              className: "lkb_tab",
              id: `lkb-tab-${t.key}`,
              role: "tab",
              title: t.label,
              "aria-selected": active ? "true" : "false",
              "aria-controls": "lkb-tabpanel",
              tabIndex: active ? 0 : -1,
              "data-active": active ? "true" : "false",
              onClick: () => setTab(t.key)
            },
            h("span", { className: "lkb_tabIcon", "aria-hidden": "true" }, tabIcon(t.key)),
            h("span", { className: "lkb_tabLabel" }, t.label),
            badge === null ? null : h("span", { className: "lkb_tabBadge" }, String(badge))
          );
        })
      )
    ) : null,
    // 详情是**整页**：有 drill 就整块换成详情页，列表连挂载都不保留（返回时
    // 列表按 tab 状态重挂，滚动位置回到顶部——与"进入一个页面"的预期一致）。
    drill !== null ? h(SubDetail, {
      sel: drill,
      onBack: () => setDrill(null),
      onPin: pinFloat,
      pinned: floats.some((f) => f.code === drill.code),
      onWatched: bumpWatch,
      onFundChanged: bumpFund
    }) : h(
      "div",
      { className: "lkb_body", id: "lkb-tabpanel", role: "tabpanel", "aria-labelledby": `lkb-tab-${tab}` },
      h("div", { key: tab, className: "lkb_tabPanelIn" }, body)
    ),
    // 浮窗层（方向 A 叠加）：钉住的标的并排对比，可拖拽/关闭/置顶。
    floats.length === 0 ? null : h(FloatLayer, { floats, onClose: closeFloat, onFocus: focusFloat }),
    // 悬停预览宿主：列表行 mouseenter 时弹出轻量浮窗，移开收起（见 hover-preview.js）。
    h(PreviewHost),
    h(
      "div",
      { className: "lkb_foot" },
      h("span", null, "数据来源：腾讯财经 / 新浪财经 / 东方财富 / 金十数据"),
      h("span", null, "仅供研究参考，不构成投资建议。股市有风险，入市需谨慎。")
    ),
    settingsOpen ? h(SettingsDialog, { onClose: () => setSettingsOpen(false) }) : null,
    confirmReq === null ? null : h(ConfirmDialog, { text: confirmReq.text }),
    h(ToastStack, { toasts, onDismiss: dismissToast })
  );
}
function SubDetail({ sel, onBack, onPin, pinned, onWatched, onFundChanged }) {
  const mkt = sel.kind === "stock" ? cnMarket(String(sel.code).slice(0, 2).toUpperCase()) : "";
  return h(
    "div",
    { className: "lkb-sub" },
    h(
      "div",
      { className: "lkb-crumb" },
      h("button", { className: "lkb-backBtn", type: "button", onClick: onBack }, "‹ 返回"),
      h("span", { className: "lkb-subTitle" }, sel.kind === "fund" ? sel.fund?.name || sel.name || sel.code : sel.name ?? sel.code),
      h("span", { className: "lkb-code" }, sel.code),
      mkt === "" ? null : h("span", { className: "lkb-mktTag" }, mkt),
      // 钉按钮紧跟市场标签，不推到最右：宿主在主区域右上角有常驻控件，
      // 贴右端会被它盖住（实测 elementFromPoint 命中的是宿主的 svg）。
      h(
        "button",
        {
          className: "lkb-pinBtn",
          type: "button",
          title: pinned ? "已钉为浮窗（可并排对比）" : "钉为浮窗并排对比",
          "data-active": pinned ? "true" : "false",
          "aria-pressed": pinned ? "true" : "false",
          // 必须把当前标的显式传回去：pinFloat 不再从闭包读 selected，
          // 直接写 onClick: onPin 会把 click 事件当成标的塞进浮窗。
          // 把点击事件一起传出去：浮窗要开在指针旁，而不是固定左上角。
          onClick: (e) => onPin(sel, e)
        },
        "⧉"
      )
    ),
    sel.kind === "fund" ? h(FundDetailContent, { fund: sel.fund, onChanged: onFundChanged, variant: "page" }) : h(StockDetailContent, { code: sel.code, name: sel.name, isIndex: sel.isIndex, onWatched, variant: "page" })
  );
}
function FloatLayer({ floats, onClose, onFocus }) {
  return h(
    "div",
    { className: "lkb-floatLayer" },
    floats.map((f) => h(FloatCard, { key: f.id, item: f, onClose: () => onClose(f.code), onFocus: () => onFocus(f.code) }))
  );
}
function FloatCard({ item, onClose, onFocus }) {
  const [pos, setPos] = useState2(item.at ? null : { x: item.x, y: item.y });
  const boxRef = useRef2(null);
  const dragRef = useRef2(null);
  useEffect2(() => {
    if (pos !== null) return;
    const el = boxRef.current;
    if (el === null || !item.at) {
      setPos({ x: item.x, y: item.y });
      return;
    }
    const r = el.getBoundingClientRect();
    const p = pointerPosition(item.at, { width: r.width, height: r.height }, { width: window.innerWidth, height: window.innerHeight });
    setPos({ x: p.left, y: p.top });
  }, []);
  const onPointerDown = (e) => {
    onFocus();
    if (e.button !== 0) return;
    if (e.target.closest("button") !== null) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    dragRef.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, w: rect.width, h: rect.height };
    el.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (d === null) return;
    const x = Math.max(8 - d.w + 80, Math.min(e.clientX - d.dx, window.innerWidth - 80));
    const y = Math.max(8, Math.min(e.clientY - d.dy, window.innerHeight - 40));
    setPos({ x, y });
  };
  const onPointerUp = (e) => {
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };
  return h(
    "div",
    {
      className: "lkb-floatWin",
      ref: boxRef,
      style: pos === null ? { left: item.x, top: item.y, zIndex: item.z, visibility: "hidden" } : { left: pos.x, top: pos.y, zIndex: item.z },
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp
    },
    h(
      "div",
      { className: "lkb-floatHead", title: "拖动移动 · 点击置顶" },
      h("span", { className: "lkb-floatTitle" }, item.name ?? item.code),
      h("span", { className: "lkb-code" }, item.code),
      h("button", { className: "lkb_close", title: "关闭浮窗", onClick: onClose }, "✕")
    ),
    item.kind === "fund" ? h(FundDetailContent, { fund: item.fund, variant: "rail" }) : h(StockDetailContent, { code: item.code, name: item.name, isIndex: item.isIndex, variant: "rail" })
  );
}
function PanelIcon({ size = 16 }) {
  return h("span", {
    className: "lkb_panelIcon",
    style: { width: size + "px", height: size + "px" },
    dangerouslySetInnerHTML: { __html: BRAND_ICON_SVG }
  });
}

// src/client/entry.js
var inject = ["slots"];
function apply(ctx) {
  const sessionClock = startSessionClock();
  const themeClock = startThemeClock();
  const alertWatcher = mountAlertWatcher();
  const disposers = [];
  if (ctx?.slots === void 0) {
    console.error("[portfolio] ctx.slots 不可用——面板无法注册。请确认 package.json 的 dsh.client 配置与 inject 声明（需要 'slots'）。");
    return;
  }
  try {
    ctx.slots.inject("main", () => {
      ctx.slots.register({ name: "main", key: PLUGIN_NAME, label: DISPLAY_NAME, inject: () => ({}) }, PortfolioPage);
    });
    ctx.slots.inject("sidebar.panellist", () => {
      ctx.slots.register({ name: "sidebar.panellist", id: PLUGIN_NAME, order: -1, label: DISPLAY_NAME }, PanelIcon);
    });
  } catch (error) {
    console.error("[portfolio] 面板注册失败：", error);
  }
  disposers.push(() => alertWatcher.dispose());
  disposers.push(() => sessionClock());
  disposers.push(() => themeClock());
  ctx.effect(
    () => () => {
      for (const dispose of disposers.splice(0)) dispose();
    },
    "portfolio: ui mounts"
  );
}
		return module.exports;
	},
});
