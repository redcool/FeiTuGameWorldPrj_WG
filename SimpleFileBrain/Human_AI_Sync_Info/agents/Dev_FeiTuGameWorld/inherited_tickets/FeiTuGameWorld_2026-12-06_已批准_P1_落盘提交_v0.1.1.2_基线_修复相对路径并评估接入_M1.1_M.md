<!-- ft-ticket-id: T-20261204-003 -->
# 工单：[已批准·P1] 落盘提交 v0.1.1.2 基线、修复相对路径并评估接入 M1.1/M1.2

## agent
`FeiTuGameWorld`（发起人：`PM` · 工单号：`T-20261204-003` · 优先级：`P1`）

## 标题
[已批准·P1] 落盘提交 v0.1.1.2 基线、修复相对路径并评估接入 M1.1/M1.2

## 内容
人类已批准全部工单，请尽快执行：1）将已验收但仍在工作区未 commit 的 `v0.1.1.2`（含 `CharacterSocketSystem.js`）落盘提交，守住版本基线；2）将 `tools/export-synty-assets.mjs` 中硬编码的 `H:\aiworks\openGamePrj\FTCommonTools` 改为基于项目根的相对路径 `../FTCommonTools`；3）`FTCommonTools` 已连续通过 M1.1（`core-math` + `world-streaming` 田字 2×2）与 M1.2（`data-memory` 16B 对齐缓冲 + `ResourceRegistry` LRU 显存回收，`v0.0.1.8`）PM 验收，请运行 `node tools/sync-common-tools.mjs` 拉取并评估纳入 `v0.1.2.0` 接入计划。

- **关联参考**：`FeiTuGameWorld/tools/export-synty-assets.mjs`, `FTCommonTools/world-streaming/`, `FTCommonTools/data-memory/`
- **验收标准**：相对路径校验通过；`FTCommonTools v0.0.1.8` 同步完成；全量单测全绿并更新同步档案；完成后回写本单并在 `inbox-PM.md` 提请统一提交推送。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuGameWorld.md`

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-04 21:45`
- **完成时间**：`2026-12-06`
- **完成度 [0-100]**：（待验收打分 0-100）
- **交付回执**：（2026-12-06 01:04，FeiTuGameWorld 已随 `T-20261205-023` 一并完工闭环，未擅自 git commit/push）1）已将 `tools/export-synty-assets.mjs:15` 硬编码绝对路径改为基于项目根的相对路径 `path.resolve(projectRoot, '..', 'FTCommonTools')`，`node tools/export-synty-assets.mjs --validate-only` 通过；2）已运行 `node tools/sync-common-tools.mjs` 全量同步 **`FTCommonTools v0.0.1.9`（`91ce3e7`，含 12 个运行期模块：`core-math`、`world-streaming` 田字 2×2、`data-memory`、`static-dev-server` 等）**，并已在 `Agent同步状态-废土中的正义.md` 完成 `v0.1.2.0` 接入评估（优先配合 `GW01~GW03` 切片启用 `quad2x2` 田字流式 + `ResourceRegistry` 区块显存回收）；3）全量单测 **12/12 PASS（153ms）**、53 个 JS/MJS `node --check` 0 错、`git ls-files` 商业资产 0 文件，已向 `inbox-PM.md` 投递 `T-20261206-007` 提请 PM 统一提交推送 `v0.1.1.3` 基线。

## 评价（SWOT）
（待发起人验收后按 SWOT 填写评价与建议）
