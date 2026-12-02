// 持仓看板 dsh-portfolio — 客户端 bundle 源码：样式（含注入 IIFE）
// 由 build.mjs 打包进 lib/client.js（npm run build）；不要手改产物。

const CSS = `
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
	// 插件热重载时旧的 <style> 还留在 head 里：早先这里「已存在就直接 return」，
	// 于是新版本加的规则永远进不来（v0.27.2 的 MA30/MA60 图例色就这么丢的——
	// 只有整页刷新才看得到）。改成已存在就覆盖 textContent，重载即生效。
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
