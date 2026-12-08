<!-- ft-ticket-id: T-20261206-036 -->
# 工单：v0.1.2.1 补齐 startGame.bat 一键启动、收尾 QA 三项 P3 微调与同步 FTCommonTools v0.0.1.14

## agent
`FeiTuGameWorld`（发起人：`PM` · 验收执行：`PM_Ops` · 工单号：`T-20261206-036` · 优先级：`P1`）

## 标题
v0.1.2.1 补齐 startGame.bat 一键启动、收尾 QA 三项 P3 视觉/性能微调与同步 FTCommonTools v0.0.1.14

## 内容
基于刚验收推送的钢骨村 `v0.1.2.0`（`51296e0`），按《OpenGame + Three.js 统一工程目录与一键启动规范》与 `QA` 复测报告 `T-20261206-028` 的 3 项非阻断 P3 建议完成一轮轻量高质量收尾（目标 `v0.1.2.1`）：
1. **补齐根目录 `startGame.bat` 一键体验（端口 `5171`）**：
   - 按 `SimpleFileBrain/ProjectManager/OpenGame+ThreeJS统一工程目录与一键启动规范.md` 在根目录新增 `startGame.bat`（默认端口 `5171`），升级 `tools/dev-server.mjs` 支持 `--port <N>`（遇占用自动 +1 顺延）与 `--open`（监听就绪后自动拉起默认浏览器）。
2. **收尾 `QA` 复测报告 `T-20261206-028` 指出的 3 项 P3 优化**：
   - ① 修复正常 `SharedAssets` 模式下 `B01` 左侧 719 深红旗帜在掩体入口略显悬空的锚点/旗杆落地问题；
   - ② 优化右上角性能行 `SharedAssets(...)` 在 `1280×800` 下尾部略被省略号截断的排版宽度/缩写；
   - ③ 对钢骨村静态重复墙柱/箱体做轻量化 `InstancedMesh` 合批，明显压低俯瞰全村 DrawCalls（由当前 `166~201` 往下收敛，同时确保 `--no-commercial` 与正常模式 0 回归、显存净增保持 `+0/+0`）。
3. **同步 `FTCommonTools v0.0.1.14`**：
   - 运行 `node tools/sync-common-tools.mjs` 拉取最新 `anim-texture` M2.1（`SocketRegistry.js` + `BoneSpringPhysics.js`），为后续武器/红披风 GPU 挂点与弹簧物理升级做好基线准备。
4. **有界自治纪律**：
   - **不要自行执行 `git commit / push`，严禁物理删除任何文件！**
   - 完工后在本独立工单补写 `完成时间` 与 `交付回执`，同步将 `inbox-FeiTuGameWorld.md` 对应通知置 `[DONE]`、更新 `Agent同步状态-废土中的正义.md`，并在 `inbox-PM_Ops.md` 发 1 条轻量验收通知（写明本 `ticket_file` 路径，严禁抄写正文）。

- **关联参考**：`SimpleFileBrain/ProjectManager/OpenGame+ThreeJS统一工程目录与一键启动规范.md`, `SimpleFileBrain/QA/reports/复测报告-钢骨村v0120_M21引擎_跨端壳批量验收.md`, `FTCommonTools/anim-texture/Readme.md`
- **验收标准**：1）`node --test tests/*.test.mjs` 全量 20+ 组 100% PASS；2）`ComplianceGateScanner` 0 ERROR / 0 WARN；3）`smoke` 双模式 × 双视口 0 报错 / 0 横向溢出 / 显存 `+0/+0` 且俯瞰 DrawCalls 明显下降；4）根目录 `startGame.bat` 校验通过。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuGameWorld.md`

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-06 19:18`
- **完成时间**：`2026-12-06 19:31`
- **完成度 [0-100]**：`97`（`PM_Ops` 初验 PASS，已转 `QA` `T-20261206-038` 双模式复测后统提 `v0.1.2.1`）
- **交付回执**：（2026-12-06 19:31，`FeiTuGameWorld` 已全部完工自检全绿，严格未执行 `git commit / push`、零物理删除）1）**根目录 `startGame.bat` 一键启动（端口 `5171`）**：新增 `startGame.bat`（`chcp 65001`、`cd /d "%~dp0"`、`where node`、`FT_PORT=5171`、`node tools/dev-server.mjs --port %FT_PORT% --open`），并升级 `tools/dev-server.mjs` 支持 `--port <N>`、遇 `EADDRINUSE` 自动 `+1` 顺延（最多 32 次）与 `--open` 监听就绪自动拉起默认浏览器（已补实测端口占用自动顺延单测）；2）**收尾 QA 三项 P3 优化**：① 修复 `SteelboneVillageBuilder.js` 中 719 深红旗在 `SharedAssets` 模式悬空问题，统一落地重钢底座 + 4.4m 钢旗杆 + 顶横臂锚固红旗；② 调整 `.economy-panel`（`336px`）与 `ApocalypseHudController.js` 性能行格式（`Shared(3F/19S)`），实测 `1280×800` 下 `scrollWidth=304 === clientWidth=304` 零省略号截断；③ 将钢骨村全村静态墙段/过梁/窗台/地坪/村道/障碍/底座/废车/石坟统一按材质分桶合批为 `InstancedMesh`（12 批合批 75~102 实例），并同步合批外围区块岩石/废车/桥墩与共享 Chunk 几何体，**俯瞰/冒烟 DrawCalls 显著下降**：正常 `SharedAssets` 模式 `201/197 → 162/154`（`geometries 660 → 406`）、`--no-commercial` 模式 `196/192 → 119/113`（`geometries 658 → 230`），出生镜头 `DC 59 / 53`，双模式 2 轮显存净增严格 `+0 / +0`；3）**同步 `FTCommonTools v0.0.1.14`**：运行 `node tools/sync-common-tools.mjs` 完整拉取 `anim-texture` M2.1（`SocketRegistry.js` + `BoneSpringPhysics.js`）并补齐可调用与对齐单测；4）**全量验证**：`node --test tests/*.test.mjs` **23/23 PASS（307ms）**、全仓 26 份 JS/MJS `node --check` 0 错、`qa-automation-toolkit` `gate` **0 违规 / 87 文件**、`smoke` 双模式 × 双视口全 PASS（FPS `60`、0 报错、0 404、0 横向溢出、显存 `+0/+0`），版本升至 `v0.1.2.1`。

## 评价（SWOT）
- **S（优势）**：精准闭环 QA 全部 3 项 P3 建议（719 红旗底座旗杆落地、右上性能行零截断、`InstancedMesh` 静态合批大幅压低俯瞰 DrawCalls 与几何体数），补齐 `startGame.bat`（5171）含端口顺延单测并同步 `v0.0.1.14`；独立复跑 23/23 单测 PASS、`gate` 0 违规（87 文件）。
- **W（不足）**：12 批静态合批与共享 Chunk 几何体变更面较大，尚待独立 `QA` 在双模式/双视口及浮动原点漂移下复测确认零视觉错位。
- **O（可复用机会）**：按材质分桶 `InstancedMesh` 合批思路可直接复用于后续 `GW02~03` 公路与白河断桥切片，稳守 SteamDeck 60 FPS 预算。
- **T（风险与建议）**：后续新增可破坏障碍或可交互物件时须注意与静态合批清单隔离，避免交互对象被误合批导致状态失联。
