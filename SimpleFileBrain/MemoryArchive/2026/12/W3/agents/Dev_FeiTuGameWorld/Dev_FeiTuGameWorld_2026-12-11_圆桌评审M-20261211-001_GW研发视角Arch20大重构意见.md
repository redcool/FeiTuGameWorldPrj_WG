# 独立工单：T-GW-20261211-005

- **工单号**：`T-GW-20261211-005`
- **agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 圆桌评审 `M-20261211-001`）
- **优先级**：`P0`
- **创建时间**：`2026-12-11 23:56`
- **写域（write_domain）**：`code`
- **标题**：圆桌评审 `M-20261211-001`：从动作版大世界研发视角评审 `DESIGN-ENG-ARCH-2.0` 大重构总纲（1 页纸纯 `.md`）

---

## 内容

请精读 `../../../SimpleFileBrain/EngineDev/FTEngine整体架构设计与Domain大重构总纲.md`（`DESIGN-ENG-ARCH-2.0 v1.1`）与会议文件 `../../../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-11_PM_FTEngine整体架构设计与Domain大重构总纲圆桌评审.md`（含 PM 5 条前置意见），结合你刚落地 `FeiTuGameWorld v0.2.5.0` 的真实接入体感，产出 **1 页纸精炼评审意见**（建议 35~55 行，纯 `.md`），落盘至：
`FeiTuGameWorld/SimpleFileBrain/ProjectManager/Arch20大重构评审意见-GW研发.md`

### 必答 4 项查漏补缺要点
1. **明确表态**：是否同意按总纲推进（以及是否赞同 PM #4 将 Stage R3 拆为 `R3A / R3B / R3C`）；
2. **13 域拆分与薄壳零中断迁移评估**：结合 `GW v0.2.5.0` 的 `FtWorldPipelineBridge.js`、`FeiTuEditorHost.ft-editor.dev.js` 与 `ft-engine.sync.json`（21 模块），核查 Stage R1 薄壳是否会带来导入路径或 `sync-ft-engine` 膨胀痛点，并确认 `animation/` vs `physics/` L2 解耦对魂系角色控制器/弹簧臂的影响；
3. **§5.8 AI 深化与 `input/` 动作版核心诉求**：结合钢骨村 1.8m 门洞/B04 护送/群怪围攻与 SteamDeck 手柄热插拔，对「队长 A* + 共享 2.5D FlowField」、「站圈 Attack Token」、「RVO-lite 防卡门」与 `input/` 提出最务实的 2~3 条接口校准建议；
4. **遗漏项与精简 4 行 SWOT**（核查是否还有刚在 `v0.2.5.0` 踩过但未列入 PM #5 的引擎痛点）。

### 铁律红线
- **严格纯文档评审**：严禁修改任何业务源码、严禁触碰 `../FTEngine/`、`vendor/` 或任何二进制资产，严禁自行执行 `git commit/push`；
- 完工后在独立工单填按纪律第 24 条 **85 分反通胀基准** 的自评与写实 `W`，置 `[REVIEWING]` 并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 23:58`
- **目标者自评 [0-100]（85 分反通胀基准，必含写实 `W`）**：`88 / 100`
  - **自评依据**：严格纯文档零改码，按 1 页纸体量（34 行纯 `.md`）落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/Arch20大重构评审意见-GW研发.md`，完整回应全部 4 项必答要点，并基于 `v0.2.5.0` 实机踩坑补充了 3 条未列入 PM #5 的上游真痛点（`ThreeSkyAndProbeAdapter` GLSL3/`aPosition`/`evaluateAtPosition` 脱节、`BoxSceneFog.step` 命名不一致 + `ScreenDoorDither` 标准材质注入器缺失、`editor/` 顶栏 `customToolbarActions` 插槽与版本硬编码）。按 85 分基准稳健自评 88 分，留 12 分写实短板余量。
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-11 23:59 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：严格纯 `.md` 0 改码 0 触碰中台，28 行 1 页纸干货密度极高——精准指出 `sync-ft-engine` 子域粒度同步与 `core/IPhysicsQueryContract` L2 解耦契约，提出 `LocalAvoidanceRvoLite` `passagePriority`/`clipDisplacementByWalls` + `CombatTokenCoordinator` `postHitCooldownSeconds` + `input/` `blur` 归零三项动作版硬核校准，更直接从 `v0.2.5.0` 实战揪出 3 条未入 PM #5 的上游真痛点供 Stage R1/R3A 根治；`W1/W2` 写实客观。立即单口归档推送并回传中台！）
- **Next Plan**：待中台 `PM_Ops` 收齐 6 席圆桌意见并经顶层 `PM` 拍板立项 Stage R1→R4 后，配合 Stage R1 完成后率先迁移 `FeiTuGameWorld` 的 `ft-engine.sync.json` 至新 Domain 路径，并在 Stage R3A/R3B/R3C 分批接入 `profiler/`、`quality/`、`ai/` 6 件套与 `input/` 跨端热插拔。

---

## 评价（SWOT）

- **S（优势）**：全部评审意见均锚定 `GW v0.2.5.0` 真实代码与实机踩坑证据（`FtWorldPipelineBridge.js`、`FeiTuEditorHost.ft-editor.dev.js`、`SP-24/SP-28`），无空泛概念，直击上游 Stage R1/R3A 落地暗坑。
- **W（不足 / 写实技术债，必填）**：
  1. `W1`：本次评审聚焦动作版单人/本地视角，对 `network/` 联机权威状态同步与 AOI 视野裁切未做实机数据级量化验证；
  2. `W2`：针对 `sync-ft-engine` 子域粒度同步方案仅给出了业务侧需求边界，具体锁定格式仍需以 `ToolsDev` 同轮圆桌结论为准。
- **O（机会）**：前置将 3 项上游实机脱节痛点反馈给 `FTEngineMaster`，可在 Stage R1 一次性根治，大幅降低双游戏后续升级成本。
- **T（风险）**：若 `FTCommonTools` 对 `editor/` 的 0 KB 剥离与 `sync-ft-engine` 子域同步未与 Stage R1 严格同步发版，可能造成短期同步体积膨胀。
