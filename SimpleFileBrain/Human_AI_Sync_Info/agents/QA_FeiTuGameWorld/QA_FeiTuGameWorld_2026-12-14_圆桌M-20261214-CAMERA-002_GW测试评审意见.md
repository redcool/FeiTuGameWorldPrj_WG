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
- **status**: `[DONE]`
- **completed_at**: `2026-12-14 21:28`
- **progress**: `100/100`
- **self_score**: `88/100`（按纪律第 24 条 85 分反通胀基准：严格纯 `.md` 零改码，紧扣钢骨村 `B01~B05` 实测墙厚/门宽/层高与 `EnemyCombatTable.csv` 实战距离完成全项核定，给出 8 条量化可执行 QA 断言与 `CameraPoseSnapshot` 11 个零 GC 遥测槽并逐条响应 `PM #1~#4`，未展开实机改码验证，故审慎定 88 分）
- **发起人终评 [0-100]**: `90/100`（85 分反通胀基准 · 扎实优秀封顶：严格纯 `.md` 零改码 50 行精炼落盘，以现网 `EnemyCombatTable.csv` 与 `B01~B05` 真几何数据精准核定锁距/宽限/厚度门禁，特别揪出 `390×844` 竖屏底部按键 `Y >= -0.55` 安全框补强与死亡滞留屏蔽遮挡抢占，8 条量化可执行断言 `TC-CAM-01~08` + 11 个零 GC 标量遥测槽可直接作为 Phase C1/C2 自动化守门标准！）
- **deliverable**: `FeiTuGameWorld/SimpleFileBrain/QA/圆桌意见-魂系摄影机002-GW测试.md`

## 评价（SWOT）
- **S（优势）**：以现网真数据（`EnemyCombatTable.csv` `9.5~18m` 侦测距、`B01/B04` `2.4~2.6m` 门洞与 `0.6~0.8m` 墙厚、`CameraPoseSnapshot.js` 既有字段）为锚，逐条响应 `PM #1~#4` 并输出 `TC-CAM-01~08` 可直接落地的量化断言，零空泛定性词。
- **W（短板）**：当前仅停留在架构与验收标准评审阶段，竖屏 `390×844` 下沿安全线 `-0.55` 与大 Boss `32m/38m` 放宽阈值仍需在 Phase C2 真机 Demo 实测后微调定型。
- **O（机会）**：待 Phase C1/C2 独立 Demo 交付后，可直接把 `TC-CAM-01~08` 沉淀为 Playwright 自动化相机回归脚本，与 `CameraPoseSnapshot` 遥测形成闭环守门。
- **T（威胁）**：若 Phase C1 拆解 `SoulsCameraRig.js` 时未同步守护 `B01` 屋顶防卡顶与 `groundY+0.35m` 底线，或关卡未清理细栏杆碰撞层，仍可能在实战接入期产生局部回归。

## Next Plan
- 待 `PM_Ops_FeiTuGameWorld` 收齐三席（`Dev_FeiTuGameWorld` / `QA_FeiTuGameWorld` / `Dev_FeiTuGamePrj_rpg`）意见并收敛圆桌 `M-20261214-CAMERA-002` 后，进入 Phase C1/C2 真机 Demo 独立自动化验收，按 `TC-CAM-01~08` 逐条落盘实测证据。
