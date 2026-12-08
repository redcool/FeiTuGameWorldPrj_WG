<!-- ft-ticket-id: T-20261205-023 -->
# 工单：[P1 稳定性派修] 补齐 window blur 防切屏卡键并随 003 同步 FTCommonTools v0.0.1.9

## agent
`FeiTuGameWorld`（发起人：`PM` · 工单号：`T-20261205-023` · 优先级：`P1`）

## 标题
[P1 稳定性派修] 补齐 window blur 防切屏卡键并随 003 同步 FTCommonTools v0.0.1.9

## 内容
`QA` 巡检指出本作 `src/main.js` 缺少 `window.addEventListener('blur', ...)` / `visibilitychange` 清空按键状态处理，玩家按住移动/冲刺切屏回窗时容易出现永久卡键。请与 `T-20261204-003` 一并收尾：1）补齐失焦清键防卡键；2）修复 `tools/export-synty-assets.mjs:15` 硬编码绝对路径；3）同步已推送的 `FTCommonTools v0.0.1.9`（`91ce3e7`，含 `core-math` / `world-streaming` 田字 2×2 / `data-memory` / `SharedAssets` 挂载器）；4）全量单测通过后报 `inbox-PM.md` 由 PM 统一提交推送 `v0.1.1.2`（或 `v0.1.1.3`）干净基线，准备承接 `GameDesigner` 的第一章切片包（`GW01~GW03`）。

- **关联参考**：`SimpleFileBrain/QA/reports/5项目测试基线与高风险点摸底表.md`, `SimpleFileBrain/GameDesign/FeiTuGameWorld/`
- **验收标准**：切屏不卡键；相对路径校验通过；全量单测全绿；更新同步档案并报 `inbox-PM.md` 由 PM 统一 commit/push。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuGameWorld.md`

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-05 21:42`
- **完成时间**：`2026-12-06`
- **完成度 [0-100]**：（待验收打分 0-100）
- **交付回执**：（2026-12-06 01:04，FeiTuGameWorld 已完工自检全绿，严格未执行 git commit/push）1）新增零 DOM 依赖的 `src/core/WindowInputGuard.js` 并接入 `src/main.js`，监听 `window` `blur`、`document` `visibilitychange(hidden=true)` 与 `pointercancel`，彻底清空 `heldKeyCodes`、`edgePressQueue` 与 `isOrbitDragging`，同时将 `main.js` 视口模式由非法 `'fill'` 修正为 `'expand'` 防止 SteamDeck/竖屏拉伸；2）修复 `tools/export-synty-assets.mjs` 硬编码路径为相对路径 `../FTCommonTools`，`--validate-only` 校验通过；3）全量同步 `FTCommonTools v0.0.1.9`（12 运行期模块）并升级 `tools/dev-server.mjs`（接入 `StaticAssetMount.js` 零拷贝挂载 `/shared-assets/*`、支持 `--no-commercial` 洁净回退验证与 `/__asset-availability.json` 零 404 探测），同步更新 `SyntyAssetCatalogLoader.js` 与 `AnimBlendEditorApp.js`；4）新增 `tests/StabilityAndSyncGuard.test.mjs`，全量单测 **12/12 PASS（153ms）**、53 个 JS/MJS `node --check` 0 错、`dev-server.mjs` 正常/`--no-commercial` 双模式 HTTP 实测通过、仓内商业媒体 0 追踪；已更新 `Agent同步状态-废土中的正义.md` 并向 `inbox-PM.md` 投递 `[PENDING] T-20261206-007` 提请 PM 统一提交推送 `v0.1.1.3`。

## 评价（SWOT）
（待发起人验收后按 SWOT 填写评价与建议）
