<!-- ft-ticket-id: T-GW-20261211-003 -->
# 独立工单 · T-GW-20261211-003

## 基本信息
- **工单号**：`T-GW-20261211-003`
- **执行 agent（to）**：`Dev_FeiTuGameWorld`（废土中的正义·研发）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-11 20:18`
- **关联驱动 ID**：`ad_6f6f5f26`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_v0.2.5.0_FTEngine32渲染管线与弹簧臂Dither及FTEditor2终验.md`

## 标题
[P0·定向极速热修] `FeiTuGameWorld v0.2.5.0` 一次清零 QA R1 实锤 `SP-28`（P0 `FTEditor v2.0` Agent 视口 `0px` 全黑 + 顶栏布局按钮蒸发）与 `SP-27`（P1 护送中张远头顶仍挂 `?`）

## 内容
`QA_FeiTuGameWorld` 已完成 `v0.2.5.0` R1 独立终验（`T-GW-20261211-002`，4/6 硬门禁硬核 PASS，门禁 #1/#2/#3/#4 全部一次过关），但在真实 DOM 与 15 帧逐张审图中精准实锤 **2 项精确到代码行号的真缺陷**。请你按以下精确根治方案在 **`FeiTuGameWorld/src/` 与 `tests/` 内极速完成定向热修**（**严守红线：绝不修改 `../FTEngine/`、`../FTCommonTools/` 或 `vendor/FTEngine/`，确保 `sync-ft-engine --check` 继续严格 0 漂移；0 物理删除、0 残留进程、0 自行 Git**）：

### 一、必改项（2 项，一次根治）

1. **`[P0 · 门禁 #5 阻断] SP-28`：`FTEditor v2.0` Agent 布局 3D 视口塌缩为 `0px` 全黑 + 顶栏 `布局:Human/Agent` 切换按钮被 `renderTopbar()` 清空**
   - **文件**：`src/editor/FeiTuEditorHost.ft-editor.dev.js`
   - **修复要求 A（Agent 布局 CSS Grid 塌缩 + WebGL 画布像素同步）**：
     - 在 `applyLayoutPresetToWorkbenchDom(workbench, presetName)`（约 L257-L273）中：
       - 当 `isAgent === true` 时：设置 `rootEl.style.gridTemplateColumns = '1fr'`、`rootEl.style.gridTemplateRows = '36px 1fr'`；并显式设置 `.ft-ed-center-col` 的 `gridColumn = '1 / -1'`、`gridRow = '2'`（切回 `Human` 时恢复 `rootEl.style.gridTemplateColumns = '236px 1fr 308px'`、`rootEl.style.gridTemplateRows = '42px 1fr 28px'`、`.ft-ed-center-col` 清除内联 `gridColumn`/`gridRow`）；
       - 切布局后**同步触发布局重排与 Three.js 视口尺寸重算**（如调用 `workbench?.viewport?.resize?.()` 及 `window.dispatchEvent(new Event('resize'))`，并在 `requestAnimationFrame` 中补一次 `resize` + `workbench?.viewport?.stepAndRender?.(1 / 60)`），**确保 `#ftEdCanvas` 的实际 `getBoundingClientRect()` 宽/高占满屏幕 `>= 80%`（预期 `1280×764`，`domCanvasRatio >= 0.90`）且 `canvas.width / canvas.height` 像素分辨率与 CSS 尺寸严格同步，零黑屏、零拉伸模糊**！
     - 同时更新 `window.__ftEditor.getLayoutMetrics()`，在原有理论指标之外附带真实 DOM `#ftEdCanvas` 测得的 `domCanvasRect` 与 `domCanvasRatio`（节点不可用时安全回退），避免理论值与真实 DOM 脱节。
   - **修复要求 B（顶栏 `#ftEdV2LayoutToggle` 常驻防 `renderTopbar()` 清空）**：
     - `FtEditorWorkbench.js` 在 `selectById` / `setGizmoMode` / 点击任意顶栏按钮时都会调用 `renderTopbar()` 重写 `#ftEdTopbar.innerHTML`，导致只插一次的 `#ftEdV2LayoutToggle` 立刻蒸发；
     - 在 `FeiTuEditorHost.ft-editor.dev.js` 中对 `#ftEdTopbar` 挂载轻量、幂等且可在 `dispose` 释放的 `MutationObserver`（或等效防护钩子）：每当 `topbar` 重绘导致 `#ftEdV2LayoutToggle` 丢失时立即重新插入并同步当前文案（`布局:Human` / `布局:Agent(>=80%)`），同时 `setLayout()` / URL `?ftEditor=1&ftLayout=agent` 切换时也实时同步按钮文字。
     - 验证：在 `Human`、`Agent` 以及点击 `W 移`/`E 旋`/切换选中对象之后，`#ftEdV2LayoutToggle` 均稳定常驻可见且点击可来回流畅切换 `Human <-> Agent`！

2. **`[P1 · 门禁 #6 遗留销号] SP-27`：触发张远接应护送及行进中头顶仍高悬过时黄色 `?`**
   - **文件**：`src/sim/WastelandCombatSimulation.js`（约 L1502-L1505）
   - **修复要求**：
     - `StoryRunner.js:517` 返回的是 `activeStoryId`，而非 `storyId`；
     - 将 `storySnap.storyId === 'ch0_zhangyuan_arrival'` 修正为 `(storySnap.activeStoryId || storySnap.storyId) === 'ch0_zhangyuan_arrival'`；
     - 确认对话触发 `ch0_zhangyuan_arrival` 瞬间起（包含 `step_chenjie_arrive`、`step_handover_cue` 及整个护送行进中），张远 `questState === 'none'`（头顶 `?` 立即消失），且交接婴儿瞬间短发女名牌去后缀为 `短发女流民` 保持正常、B04 终态陈姐 `!` 与周村长 `!` 零回归。

3. **补齐自动化回归断言**：
   - 在 `tests/Decision53V0250Regression.test.mjs` 的 `TC-V0250-06` 中补齐：`sim.interactWithNpc('npc_zhang_yuan')` 启动 `ch0_zhangyuan_arrival` 护送瞬间及交接中，严格断言 `zhangYuan.questState === 'none'`；
   - 新增/补充 `TC-V0250-07`（或扩展现有用例），校验 `FeiTuEditorHost.ft-editor.dev.js` 的 Agent 布局不采用 `0px 1fr 0px` 塌缩陷阱、具备 `resize` 同步与 `#ftEdV2LayoutToggle` 重绘自愈保护。

### 二、强制自检与交付标准（缺一不可）
1. `node --check` 全部改动文件零报错；
2. `node --test tests/*.test.mjs` 全量 PASS（预期 >= 62/62）；
3. `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 退出码 `0`（0 漂移）且 `git -C ../FTEngine status --short` 为空；
4. `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target .` 严格 **0 违规**；
5. **实机同位补拍至少 3 张高清截图存 `FeiTuGameWorld/tmp/v0250-hotfix/`（不入 Git）并 100% 逐张 `read_file` 亲眼目检**：
   - `01_sp28_human_layout_toggle_btn.png`：`?ftEditor=1` Human 布局，顶栏清晰可见 `布局:Human` 按钮 + 3D 实心圆锥箭头 Gizmo；
   - `02_sp28_agent_layout_full_viewport.png`：切至 `Agent` 布局（及 `?ftEditor=1&ftLayout=agent`），3D 场景与 Gizmo 饱满清晰、零黑屏零拉伸、`domCanvasRatio >= 0.85`、顶栏清晰可见 `布局:Agent(>=80%)` 按钮；
   - `03_sp27_escort_zhangyuan_no_qmark.png`：护送行进中同位实拍，短发女名牌为 `短发女流民` 且张远头顶**彻底无黄色 `?`**；
6. 确认 0 残留 Chrome/Node 进程、0 自行 Git 提交；
7. 更新本工单置 `[REVIEWING]`（按纪律第 24 条 85 分反通胀基准填写自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-研发.md`，并通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261211-003`。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 20:22`
- **完成度**：`100`
- **目标者自评 [0-100]**：`88 / 100`（按纪律第 24 条 85 分反通胀基准：2 项精确热修一次根治并通过真实 DOM 像素分辨率核验、62/62 单测、0 漂移 `sync-ft-engine --check`、0 违规 `gate` 与 3 张同位高清截图逐张目检；留 12 分写实技术债与 R2 复测余量）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-11 20:24 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：4 分钟极速手术级根治 `SP-28` 与 `SP-27`，严守零触碰 `../FTEngine/` 与 `vendor/FTEngine/`，`sync-ft-engine --check` 0 漂移、`62/62 PASS`、`gate` 0 违规（305 文件）；亲眼审图确认 `01/02/03` 三张同位图全部过关——`布局:Human` / `布局:Agent(>=80%)` 按钮清晰常驻、Agent 全视口 `1280×764` 1:1 像素饱满无拉伸、护送行进中张远彻底无 `?` 且短发女已去后缀为 `短发女流民`。已立即派发 `T-GW-20261211-004` 给 `QA_FeiTuGameWorld` 执行 R2 极速同位清零复测！）
- **Next Plan**：等待 `QA_FeiTuGameWorld` 完成 `T-GW-20261211-004` R2 同位复测清零后，由 `PM_Ops_FeiTuGameWorld` 单口提交推送发布 `FeiTuGameWorld v0.2.5.0`；下阶段推进 `v0.2.6.0`（PMREM 环境贴图金属反射 + `weather-daytime` 动态昼夜 + B02 车床强化与白河断桥多阶段 Boss 战）。

## 评价
- **S（优势）**：零触碰 `../FTEngine/` 与 `vendor/FTEngine/`，纯宿主页与仿真层精准止血；`SP-28` 实测 `Agent` 模式真实 DOM `#ftEdCanvas` 为 `1280×764`（`domCanvasRatio = 0.955 >= 0.85`、`canvasWidth=1280, canvasHeight=764` 像素 1:1 同步，URL `?ftEditor=1&ftLayout=agent` 与点击 `#ftEdV2LayoutToggle` 双路径均一次通过），`MutationObserver` + 同步方法包装彻底杜绝 `renderTopbar()` 清空按钮；`SP-27` 补齐真实 `interactWithNpc('npc_zhang_yuan')` 触发校验，护送全阶段张远 `questState === 'none'` 且短发女名牌即时切回 `短发女流民`。
- **W（不足）**：
  1. `W1`：`#ftEdV2LayoutToggle` 当前仍依赖宿主 `MutationObserver` + 探针方法包装对抗上游 `FtEditorWorkbench.js` 内部 `renderTopbar()` 的 `innerHTML` 全量重写（受零修改 `../FTEngine/` 红线约束），待中台上游原生集成 v2.0 双布局按钮后可收敛卸载；
  2. `W2`：本地单测 `TC-V0250-07` 在无 DOM 的 Node 环境中采用源码契约断言配合 CDP 实机验证 `domCanvasRatio`，尚未引入轻量 jsdom 在纯 Node 内跑 DOM 布局仿真。
- **O（机会）**：`window.__ftEditor.getLayoutMetrics()` 现已附带真实 DOM `domCanvasRect` / `domCanvasRatio` / `toggleBtnPresent`，后续 QA 自动化脚本可直接断言真实像素而非理论估算值。
- **T（风险）**：若未来上游 `FtEditorWorkbench` 新增其他会重写 `#ftEdTopbar` 且改变 DOM 结构 ID 的入口，需同步确认 `#ftEdV2LayoutToggle` 锚点兼容。
