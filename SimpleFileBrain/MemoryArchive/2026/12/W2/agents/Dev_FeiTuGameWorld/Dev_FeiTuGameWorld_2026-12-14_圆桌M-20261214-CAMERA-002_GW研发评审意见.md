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
- **status**: `[DISPATCHED]`
- **completed_at**: （待填）
- **progress**: `0/100`

## 评价（SWOT）
（待完工填写）
