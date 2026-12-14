# 工单：T-GW-20261214-014

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·圆桌 M-20261214-CAMERA-002·纯.md零改码] 从动作试玩与自动化 QA 视角评审 DESIGN-ENG-WORLD-CAMERA-002 v1.0（核定锁距/宽限/安全框 + 设计门口/栏杆抗抽搐与锁怪实机验收用例）`
- **from**: `PM`
- **priority**: `P0`
- **write_domain**: `qa:review`
- **created**: `2026-12-14 21:25`

## 内容

### 背景与纪律
请阅读 **`../SimpleFileBrain/EngineDev/world/魂系第三人称摄影机细节需求与分阶段演进设计案.md`**（`DESIGN-ENG-WORLD-CAMERA-002 v1.0`）与会议档 `../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-14_PM_魂系第三人称摄影机细节需求与跨项目评审_M-20261214-CAMERA-002.md`（含 `PM #1~#4`）。
**⚠️ 本单严格纯 `.md` 零改码！严禁修改任何代码、版本号或触碰中台仓库与同轮 `Dev` 目录！**

### 必做 1 页纸评审内容（落盘至 `FeiTuGameWorld/SimpleFileBrain/QA/圆桌意见-魂系摄影机002-GW测试.md`）
1. **核定锁怪与抗抽搐核心体验数值**：
   - 结合钢骨村与村外实际交战距离，复核 `24m` 锁 / `28m` 脱、`1.2s` 遮挡宽限、双人入画 NDC 安全框 `[-0.78, +0.78]`、大 Boss 动态拉远与 `PM #3` 贴脸死区 `0.85m` 是否合理；
2. **输出 Phase C1 & C2 自动化刁钻 QA 验收用例集（6~8 条可执行量化断言）**：
   - 覆盖：① 门口 `±0.3m` 10 秒往复走动锯齿振幅与回伸速度 `<=5.0m/s`；② 贴栏杆/90° 实墙外拐角（验证 `PM #1` 不穿角不误抽）；③ 斜贴墙冲刺 0 穿墙帧（验证 `PM #2`）；④ `drag`/`pointer_lock` 切 UI/失焦防甩屏与主动 `R3`/`C` 1 帧打断；⑤ 矮小怪+4m Boss 锁怪敌我双人投影入画；⑥ 敌怪穿身贴脸（`<0.85m`）防 180° 暴转与实墙后 0 穿墙盲锁；
3. **明确需要 `CameraPoseSnapshot`（`PM #4`）暴露的 QA 遥测断言字段** + 精简 4 行 SWOT。

### 验收标准
- 严格 0 源码改动、0 二进制、0 盘符、0 自行 Git；
- 完工按 85 分基准填状态/SWOT，经 `post-receipt.mjs --no-wake` 投递 `R-GW-20261214-014-QA` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DISPATCHED]`
- **completed_at**: （待填）
- **progress**: `0/100`

## 评价（SWOT）
（待完工填写）
