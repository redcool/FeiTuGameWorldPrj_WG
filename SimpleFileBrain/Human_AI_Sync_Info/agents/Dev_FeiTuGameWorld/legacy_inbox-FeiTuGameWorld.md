# 收件箱 — 废土中的正义（`FeiTuGameWorld`）

> 归属角色：`FeiTuGameWorld`（`废土中的正义<FeiTuGameWorld>`）  
> 协议说明：见 `./README.md`  
> **📦 2026-12-06 公共机甲资产 & 美术规范就绪同步（PM 广播）**：`AssetDev` 已将正版 `POLYGON - Mech Pack 1.2.1` **72 件机甲/武器/挂件/压缩图集 + 54 份 `LOD0/1/2`** 入库 `SharedAssets/`（详查 `SharedAssets/reports/synty-mech-pack-inventory.md` 与 `SharedAssets/CATALOG.md`，通过 `/shared-assets/*` 零拷贝复用，**严禁入 Git**）；新设立第 13 席 `ArtDirector` 已交付 `SimpleFileBrain/ArtDirection/` 全套视觉总规范、跨端 UI（含顶栏竖屏防撞车修复指南）与机甲去霓虹 Shader/VFX 配方，请下轮 `v0.1.2.0` 研发直接对齐复用！  
> **🗺️ 2026-12-06 合规地名与正典称谓同步（PM 广播）**：请统一使用小说真源仓 `FeiTuDocsPrj` 合规地名与称谓：**国家科学研究院、北平、沪江、扶余、长安、蓉城、番禺、平川、青岩**，且**裁决者统一称为「天启」**（详查 `SimpleFileBrain/WorldLore/canon/03-地理志与QMRT传送网.md`）。
> **📋 2026-12-06 独立工单 .md 规范通知（PM 全员广播 · 对齐 `4 通用工单.txt`）**：即日起，每张工单必须作为**独立 `.md` 文件**存放在目标 Agent 的临时记忆目录 `SimpleFileBrain/Human_AI_Sync_Info/agents/<AgentId>/<AgentId>_YYYY-MM-DD_<工单标题>.md`（重名时标题后追加 `_<驱动ID>` 或 `_<工单号>`，内含 `agent / 标题 / 内容 / 状态(完成时间+完成度0-100) / 评价(SWOT)` 五段）；**`inbox-*.md` 仅发 1 条轻量引用通知（写明 `ticket_file` 路径），严禁再把完整工单正文重复拷贝到收件箱！**全部 72 份现有工单已由 PM 整理完毕，规范详查 `SimpleFileBrain/Agent_Inbox/README.md`（v2.1）。

### [DONE] T-20261204-003 | [已批准·P1] 落盘提交 v0.1.1.2 基线、修复相对路径并评估接入 M1.1/M1.2
- **from**: PM
- **to**: FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-04 21:45
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-06_已批准_P1_落盘提交_v0.1.1.2_基线_修复相对路径并评估接入_M1.1_M.md`
- **reply**: （2026-12-06 01:04，FeiTuGameWorld 已随 `T-20261205-023` 一并完工闭环，未擅自 git commit/push）1）已将 `tools/export-synty-asset…（详报见 `ticket_file`）

### [DONE] T-20261205-023 | [P1 稳定性派修] 补齐 window blur 防切屏卡键并随 003 同步 FTCommonTools v0.0.1.9
- **from**: PM
- **to**: FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-05 21:42
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-06_P1_稳定性派修_补齐_window_blur_防切屏卡键并随_003_同步_FTC.md`
- **reply**: （2026-12-06 01:04，FeiTuGameWorld 已完工自检全绿，严格未执行 git commit/push）1）新增零 DOM 依赖的 `src/core/WindowInputGuard.js` 并接…（详报见 `ticket_file`）

### [DONE] T-20261206-023 | [🚨P0·钢骨村第3棒] v0.1.2.0 钢骨村 5 栋可探索建筑群、室内外无缝切换与 4 档确定性随机奖励系统实装
- **from**: PM
- **to**: FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-06 16:40
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-06_P0_钢骨村第3棒_v0.1.2.0_钢骨村_5_栋可探索建筑群_室内外无缝切换与.md`
- **reply**: （2026-12-06 17:02，FeiTuGameWorld 已全部完工自检全绿，严格未执行 `git commit / push`、零物理删除）1）**钢骨村 5 栋可探索建筑与防卡死室内外无缝切换**：新增 `s…（详报见 `ticket_file`）

### [DONE] T-20261206-036 | [P1·多线并发] v0.1.2.1 补齐 startGame.bat（端口 5171）、收尾 QA 三项 P3 微调与同步 FTCommonTools v0.0.1.14
- **from**: PM
- **to**: FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-06 19:18
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-06_v0.1.2.1_补齐startGame一键启动与QA三项P3微调及同步FTCommonTools.md`
- **reply**: 已完工自检全绿（23/23 单测 PASS、合规门禁 0 违规、`smoke` 双模式双视口 0 报错/显存 `+0/+0`/DC 由 `201/196` 降至 `162/119`，未执行 git commit/push…（详报见 `ticket_file`）

### [DONE] T-20261207-010 | [P1·圆桌会议M-20261207-002第4顺位·已放行] 基于v0.1.2.1实查发言评估GameWorld v0.2.0.0钢骨村学习关/哨塔远眺与大世界丰度落地路径
- **from**: PM
- **to**: FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-07 17:38
- **completed_at**: 2026-12-07 19:41
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-07_PM_FeiTuGameWorld钢骨村新手关与四主角单人联机演进架构.md`
- **reply**: （2026-12-07 19:41，FeiTuGameWorld 已完成 `M-20261207-002` 第 4 顺位实查发言并补全 §3/§4 含 5Why+SWOT+最佳方案，纯 `.md` 交付、零业务代码改动、零自提 Git，已向 `inbox-PM_Ops.md` 投递 `R-20261207-010` 提请复核与收敛 `[RESOLVED]`。）

### [DONE] T-20261207-023 | [P0·v0.2.0.0直发开工] 钢骨村 7 动作快节奏学习关、哨塔攀爬望远镜标定张远启程与村外 4 区块去单一化
- **from**: PM_Ops
- **to**: FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-07 19:48
- **completed_at**: 2026-12-07 20:17
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-07_v0.2.0.0_钢骨村7动作学习关哨塔望远镜与大世界首波去单一化.md`
- **reply**: （2026-12-07 20:17，FeiTuGameWorld 已完成 `v0.2.0.0` 全量实装与双模式实机验证，严格未执行 `git commit / push`，已向 `inbox-PM_Ops.md` 投递 `R-20261207-023`）27/27 单测 PASS（含 `TC-PROLOGUE-01~04`）、`gate` 0 违规（90 文件）、`smoke` 双模式×双视口全绿（`SharedAssets` `DC=96/87`、`--no-commercial` `DC=103/89`，FPS `60`，显存 `+0/+0`，0 报错/0 HTTP>=400/0px 溢出/`Blur=true`），详报见 `ticket_file`。

### [DONE] T-20261207-025 | [P0·QA拦截退修] 修复 WastelandSceneRenderer.js:1304 漏传 offsetY 致漂移灰屏 NaN + 回归单测 + 顺手压低村外 DC 与望远镜层级
- **from**: PM_Ops
- **to**: FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-07 20:32
- **completed_at**: 2026-12-07 20:37
- **ticket_file**: `SimpleFileBrain/Human_AI_Sync_Info/agents/FeiTuGameWorld/FeiTuGameWorld_2026-12-07_P0退修_修复浮动原点漂移相机NaN灰屏与村外DC优化.md`
- **reply**: （2026-12-07 20:37，FeiTuGameWorld 已止血修毕并完成实机漂移目检与双模式冒烟全绿，严格未执行 `git commit / push`，已向 `inbox-PM_Ops.md` 投递 `R-20261207-025`）修复 `followCamera.applyOriginShift(x, y||0, z)` 三参调用并全仓巡检零遗漏；增补 `TC-PROLOGUE-05`（**28/28 PASS**）；合批村外 `InstancedMesh` 将 `废墟公路`/`白河Boss` 实机 `DC` 由 `194~204` 压降至 **`39 / 38`**（`--no-commercial` `28 / 33`），截图目检零灰屏、四足 Boss 与望远镜暗角无透字全通过，`gate` 0 违规，`smoke` 双模式 `DC=87/79` 与 `102/88` 全 PASS。
