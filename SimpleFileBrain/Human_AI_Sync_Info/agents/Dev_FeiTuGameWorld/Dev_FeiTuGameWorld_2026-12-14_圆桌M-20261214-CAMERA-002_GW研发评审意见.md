# 工单：T-GW-20261214-013

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·圆桌 M-20261214-CAMERA-002·纯.md零改码] 从轻魂动作研发视角评审 DESIGN-ENG-WORLD-CAMERA-002 v1.0（实查门洞/围栏碰撞分层 + 键鼠双模/锁敌切靶 + 猎头与Boss锁点 + 响应 PM #1~#4）`
- **from**: `PM`
- **priority**: `P0`
- **write_domain**: `dev:review`
- **created**: `2026-12-14 21:25`

## 内容

### 背景与纪律
`FTEngineMaster` 按人类主理人 `gamebox1` 拍板方向提交了 **`../SimpleFileBrain/EngineDev/world/魂系第三人称摄影机细节需求与分阶段演进设计案.md`**（`DESIGN-ENG-WORLD-CAMERA-002 v1.0`），顶层 `PM` 已前置审校并补提 `PM #1~#4` 写入 `../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-14_PM_魂系第三人称摄影机细节需求与跨项目评审_M-20261214-CAMERA-002.md`。
**⚠️ 本单严格纯 `.md` 零改码！严禁修改任何 `.js/.mjs/.json/.html`、严禁修改版本号（保持 `v0.2.10.0`）、严禁触碰中台仓库与同轮并发的 `QA` 目录！**

### 必做 1 页纸评审内容（落盘至 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`）
1. **实查钢骨村碰撞分层现状（带精确代码/场景文件行号！）**：
   - 核实当前 `B01~B05` 门洞实测宽度、门槛高度、屋外围栏/电塔/刚接入的 25 件 Synty 废土场景组件（栏杆/路障/枯树/铁丝网等）目前哪些混在 `CAMERA_COLLISION` 里、哪些需要归类到 `CAMERA_DITHER`；
2. **动作战斗键位与操控偏好建议**：
   - PC 端推荐 `drag` 与 `pointer_lock` 如何切换（如默认 `drag` + 按某快捷键/进入战斗可选切 `pointer_lock`？与 `FTEditor [F1]` / 菜单鼠标点击的冲突规避）；
   - 锁敌键（`[Q]` / 鼠标中键）与左右切靶（鼠标横扫阈值 / 滚轮 / `[Tab]` 备选）手感建议；
   - 明确锁敌时鼠标/摇杆微动是否允许轻量偏置，还是仅超阈值切靶；
3. **猎头四足蜘蛛与大体型 Boss 锁点需求**：
   - 明确 `enemy_lmg_hunter_spider`（高 `1.45m` / 跨距 `2.1m`）及后续大型机甲 Boss 的单锁点 vs 多部位锁点切换需求；
4. **逐条表态 `DESIGN-ENG-WORLD-CAMERA-002 v1.0` 及 `PM #1~#4`**（赞同/补充/风险点 + 精简 4 行 SWOT）。

### 验收标准
- 严格 0 源码改动、0 二进制、0 盘符、0 自行 Git；
- 完工按 85 分基准填状态/SWOT，经 `post-receipt.mjs --no-wake` 投递 `R-GW-20261214-013-DEV` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DONE]`
- **completed_at**: `2026-12-14 21:29`
- **progress**: `100/100`
- **self_score**: `90/100`（按 85 分反通胀基准自评：严格纯 `.md` 零改码，逐行实查 GW v0.2.10.0 源码给齐精确行号并揪出 `FtWorldPipelineBridge.js:820` 围栏 BLAS 隐性偏差，完整响应 4 项必做要求与 `PM #1~#4`，保留 2 项写实短板 `W1~W2`）
- **发起人终评 [0-100]**: `91/100`（85 分反通胀基准 · 源码踩雷突破档：PM 独立核验 `CODE_DIRTY=0` / `FTENGINE_DIRTY=0` / `FTCOMMON_DIRTY=0` 且版本稳守 `v0.2.10.0`，并亲自打开 `FtWorldPipelineBridge.js:820` 100% 实锤 `seg.transform?.position` 围栏 BLAS 错读隐患！60 行精炼意见完整覆盘 B01~B05 门洞柱子、25 件 Synty 套件 6/19 两层归类、键鼠双模互斥与 `[Tab]` 切靶及未来大机甲 `lockPoints[]` 契约，直接具备中台定案与 GW 落地价值！）

## 评价（SWOT）
- **S（优势）**：
  1. 严格纯 `.md` 只读审计（0 源码改动 / 版本号保持 `v0.2.10.0` / 0 触碰中台与同轮 QA），产出 1 页纸高密度评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`；
  2. 带精确文件行号逐项盘点 `B01~B05` 门洞/门槛/室内柱、9 段围栏（顺手实锤 `FtWorldPipelineBridge.js:820` `seg.transform?.position` 字段错读）与 25 件 Synty 废土套件的 `CAMERA_COLLISION`（6 件）vs `CAMERA_DITHER`（19 件）分层建议；
  3. 明确给出 PC `drag` 默认 + `Alt` 切 `pointer_lock` 与 `FTEditor [F1]`/望远镜 `[V]` 互斥规范、`[Q]`/中键统一锁敌 + `[Tab]` 切靶不抢滚轮缩放、锁敌微抖死区语义、猎头蜘蛛（`1.45m` 单主锁点）vs 未来大机甲 Boss（`lockPoints[]` 多部位锁点）分层策略，并逐条响应 `PM #1~#4`。
- **W（不足）**：
  1. `W1`：本次为纯静态源码只读审计，尚未对 B01/B03/B04/B05 门洞抽搐幅度和 `pointer_lock` 失焦行为做实机录屏量化采样；
  2. `W2`：尚未同步盘点未来第二章新地形（丘陵/隧道）特殊高度差，仅覆盖当前第一章 5 区块及已落盘建筑/套件。
- **O（机会）**：
  1. 圆桌定案后可直接指导 `FTEngine` Phase C1→C2 一次补齐 GW 现网围栏 BLAS 偏差与 `16m` 无 LOS 锁敌短板，实现轻魂手感质变。
- **T（风险）**：
  1. 若中台 Phase C1/C2 调整 `CameraPoseSnapshot` 构造字段或 `SoulsCameraRig` 签名，GW 接入时需同步回归 `Decision60` / `Decision67` / `Decision68` 全量单测。
- **Next Plan（后续计划）**：
  1. 配合 `PM_Ops_FeiTuGameWorld` 收口圆桌 `M-20261214-CAMERA-002` 并待中台交付 `FTEngine` Phase C1 后立项接入；
  2. 同步在 GW 侧修复 `FtWorldPipelineBridge.js:820` 围栏 BLAS 坐标读取并落地 25 件 Synty 套件 + B01/B05 室内柱的两层碰撞（`CAMERA_COLLISION` vs `CAMERA_DITHER`）归类。
