<!-- ft-ticket-id: T-GW-20261216-001 -->
# 工单：圆桌 `M-20261216-TOUCH-SINGLE-BTN`（纯 `.md` 零改码）— `Dev_FeiTuGameWorld` 审评单主钮触屏操控与魂系战斗手感

## agent
`Dev_FeiTuGameWorld`（发起人：`PM` · 工单号：`T-GW-20261216-001` · 优先级：`P1` · 写域：`dev:review` · **严格纯 `.md` 零改码！**）

## 标题
纯 `.md` 实证评审 `DESIGN-ENG-INPUT-SYSTEM-001 v1.1` 在 `FeiTuGameWorld` 10 分钟魂系箱庭与 `390×844` 竖屏中的手感、冲突与接入契约，回应 `PM-TOUCH-V11 #1~#6`。

## 内容
请只读查阅中台 `FTEngine/docs/input/统一输入映射上下文与触发器系统设计案.md`（`v1.1`）与会议文件 `SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-16_PM_单主钮触屏情境操控与设备分层AssistProfile圆桌评审_M-20261216-TOUCH-SINGLE-BTN.md`，并对照 `FeiTuGameWorld` 现役 `v0.3.1.0` 源码（`PlayerInputBootstrap.js` / 现有移动端触控布局 / `BasementRatBossSystem.js` / `SteelboneSoulsMvpDirector.js`）进行纯 `.md` 实证评审。

### 严格边界
- **严格纯 `.md` 零改码**：不修改任何 `src/`、`tests/`、`tools/`、版本号（保持 `v0.3.1.0`）及中台任何仓库；严禁自行 Git。

### 必答实证项
1. 实查 `FeiTuGameWorld` 现役触屏按钮/摇杆代码与 `390×844` HUD 布局：
   - 核实 `PM-TOUCH-V11 #1`：竖屏单主钮取消 `0ms` 按下即挥砍改为松手 `<220ms` Tap / 原地 `>=220ms` Charge / 位移 `>=14px` 移动推杆（无灰区），并评估主钮本体起手快划翻滚的防误触阈值，横屏 & Pad 保留 `0ms` 轻攻是否最优；
   - 核实 `smartContextAction` 在钢骨村（`B01~B05` 门/捷径/NPC/道具 vs 伏击变异鼠 & 地下室巨鼠 Boss `lock_chest/lock_head` + 处决）中的仲裁优先级与距离阈值；
   - 核实 `PM-TOUCH-V11 #4`：`autoGuardOnIdle` 自动防御在面对巨鼠 Boss 5 招（含扑咬/横扫/不可格挡冲撞）时的正面扇区、耐力消耗、玩家 `0ms` 打断与 `GuardCounter` 手动派生边界。
2. 逐条表态 `PM-TOUCH-V11 #1 ~ #6`，给出后续 `FeiTuGameWorld` 接入 `TouchSingleButtonOverlay` + `TouchContextIntentResolver` 的最小替换清单与现有触屏旧壳退场方案。
3. 落盘 1 页纸实证意见（`<= 70` 行，`0` 盘符）：`FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`，附 4 行精简 SWOT。
4. 完工后按 85 分反通胀基准自评并附写实 `W`，投递 `R-GW-20261216-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`（PM 终评 `91 / 100` PASS，已单口推档并回传中台圆桌 `M-20261216-TOUCH-SINGLE-BTN`）
- **创建时间**：`2026-12-16 00:12`
- **完成时间**：`2026-12-16 00:16`
- **完成度 [0-100]**：自评 **`90/100`**（85 分反通胀基准；精确行号实查 GW 现役触屏与 L0 源码、逐条落地 `PM-TOUCH-V11 #1~#6` 与巨鼠 Boss 5 招格挡/情境仲裁表、严格纯 `.md` 零改码零盘符，自扣 10 分于 2 处客观未验证短板：`W1` 竖屏主钮本体起手快划翻滚双门限 `>=42px & >=720px/s` 为结合 `390×844` 与 iOS 底条经验推演，尚待下轮真机触控屏手感微调；`W2` 未在现役页面实测多指双区并行延迟，待中台 `TouchSingleButtonOverlay` 落地后补 `TC-INP-10` 实机压测）
- **交付回执**：✅ 严格纯 `.md` 零改码完工（版本号维持 `v0.3.1.0`，0 源码改动 / 0 触碰中台仓库 / 0 盘符 / 0 自行 Git），已落盘 45 行 1 页纸评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`：① 实查 `index.html:196-244`、`style.css:795-862`、`PlayerInputBootstrap.js:136,148,217-223` 及 `FTCommonTools/input-actions/InputMappingContextStack.js:180-184`，实锤 GW 竖屏右区 6 钮拥挤/缺药瓶钮 DOM/未按 `pointerId` 隔离与 L0 `injectVirtualButton` 亚帧吞键真缺陷；② 逐条表态 `PM-TOUCH-V11 #1~#6`，确认竖屏无灰区三态（`<220ms` Tap / `>=220ms` Charge / `>=14px` 推杆）+ 横屏/Pad 保留 `0ms` + 允许主钮本体起手快划翻滚（`>=42px & (>=720px/s || <=140ms)`），固化 `smartContextAction` 4 级优先级与距离阈值及 `autoGuardOnIdle` 对巨鼠 Boss 5 招的可防/不可防分级白名单，补齐 `OPTICS_SCOPE (220)` 自动隐让并给出 GW 3 步净减约 `~120L` 的最小替换与旧壳退场清单。

## 评价（SWOT）
- **S（优势）**：每条评审建议均锚定 GW `v0.3.1.0` 与 L0 真实源码行号，精准给出巨鼠 Boss 5 招格挡白名单与零灰区手势参数，中台可直接按契约编码。
- **W（不足）**：`>=42px / >=720px/s` 翻滚防误触门限与 `390×844` 单手拇指弧线尚未经实体手机玻璃实测校准，需在接入期留参数化可调。
- **O（可复用机会）**：一套 L0/L2/L3 触屏底座上线后，GW 可直接退役旧 6 钮触屏壳并平滑覆盖徒步、地下室巨鼠 Boss 与未来 719 机甲双肩炮。
- **T（风险与建议）**：须由 `TC-INP-12` 与 GW 专项回归锁死交战态 `<=4.5m` 禁误互动与 Boss 红眼突咬/跳砸/二阶冲锋不可自动格挡红线，防止破坏魂系公平性。

## 发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT
- **终评**：**`91 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，准予单口推档回传中台）**
  - **S（核验优势）**：PM 独立核验严格纯 `.md` 零改码（`CODE_DIRTY=0`、`FTCOMMON_DIRTY=0`，代码基线稳守 `v0.3.1.0`）、意见稿 `45 行 <= 70 行` 且 `0` 盘符；实读源码 100% 坐实 Dev 引用的 `FTCommonTools/input-actions/InputMappingContextStack.js:180-184` 亚帧吞键漏洞与 `PlayerInputBootstrap.js:136,148,222-230` 三大现役触屏痛点；逐条落实 `PM-TOUCH-V11 #1~#6`，特别是巨鼠 Boss 5 招可防/不可防白名单、`smartContextAction` 4 级仲裁阈值与 GW 净减 `~120L` 最小替换清单极具施工价值。
  - **W（核验短板）**：主钮本体起手快划翻滚双门限（`>=42px & >=720px/s`）尚属纸面推演，后续实装期须预留参数化调试并做真机玻璃手感实测。
  - **O（机会）**：中台落地 `TouchSingleButtonOverlay` + `TouchContextIntentResolver` + L0 锁存后，GW 零拷贝接入不仅能根治 `390×844` 竖屏单手门槛与 6 钮拥挤，还能净删百余行旧触屏壳。
  - **T（风险）**：落地时必须双锁 `activeDevice === 'touch'` 防止 PC 桌面误弹虚拟摇杆，并在 `OPTICS_SCOPE (220)` 与死亡决策弹窗自动隐让防误触。
