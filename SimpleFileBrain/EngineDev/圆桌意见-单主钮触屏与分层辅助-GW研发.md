# 圆桌评审意见（`M-20261216-TOUCH-SINGLE-BTN`）— `Dev_FeiTuGameWorld`

- **工单**：`T-GW-20261216-001` | **基线**：`FeiTuGameWorld v0.3.1.0`（纯 `.md` 零改码） | **结论**：**有条件全面赞同 `DESIGN-ENG-INPUT-SYSTEM-001 v1.1`，强推落地 `PM-TOUCH-V11 #1~#6` 补强条款**

---

## 一、现役 `v0.3.1.0` 触屏源码实查（精确行号）

1. **右区 6 钮拥挤与断绑**：`index.html:196-244` + `style.css:795-862` 在 `174×168px` 内挤塞 `扫/镜/锁/重/滚/斩` 6 钮；`PlayerInputBootstrap.js:136` 尝试绑定 `btn-touch-flask` 但 DOM 缺失，手机竖屏无法一键喝盐水瓶；画布单指划镜（`PlayerInputBootstrap.js:217-223`）未按 `pointerId` 隔离，双指同触易与摇杆串台。
2. **实锤 L0 亚帧吞键漏洞**：`FTCommonTools/input-actions/InputMappingContextStack.js:180-184` 的 `injectVirtualButton` 直接覆写 `virtualButtons[actionId]`，同帧 `true→false` 必丢键，迫使 `PlayerInputBootstrap.js:148` 用 `setTimeout(..., 32)` 临时续命；急需 L0 补零 GC `_latchedVirtualButtons`。

---

## 二、逐条实证表态（`PM-TOUCH-V11 #1 ~ #6`）

1. **`#1` 竖屏防误砍 / 无灰区三态 / 主钮起手快划翻滚（全票赞同 + 精确阈值）**：
   - **`portrait_single_btn`**：坚决取消按下 `0ms` 即挥砍，采用零灰区三态：① 松手 `<220ms` 且位移 `<14px` → `Tap`（轻攻/情境动作）；② 原地按住 `>=220ms` 且位移 `<14px` → `Charge`（蓄力重击，松手释放）；③ 位移 `>=14px` 且非猛甩 → 移动推杆（外圈 `>=85%` 持续 `0.3s` 冲刺）。**彻底消除 `180~220ms` 丢键灰区**。
   - **横屏 & Pad 保留 `0ms`**：`landscape_dual` 与 `tablet_dual_hand` 左摇杆已独立，右主钮保持 `0ms` `PressImmediateWithChargeUpgrade` 零延迟手感最优。
   - **强烈支持主钮本体起手快划翻滚**：`390×844` 叠加 iOS Home Bar（`34px`）后纯底缘带过窄易误触系统上滑，建议**允许从主钮本体直接猛甩翻滚**，并设双门限防误触：**位移 `>=42px` 且（速度 `>=720px/s` 或耗时 `<=140ms`）**；翻滚不抬指可直接衔接移动。
2. **`#2` L0 `injectVirtualButton` 锁存 + `InputSnapshot.assist` 零 GC 真源（完全赞同）**：
   - 确认在 `InputMappingContextStack.js` 增预分配 `latchedVirtualButtons`（`true` 置位、`step()` 合并后同帧清零、`resetAll()` 瞬清），彻底消灭 GW 侧 `setTimeout` 垫片；
   - `InputSnapshot.assist` 预分配只读挂载 5 项开关与 `layoutMode`；`inputForgivenessScale (1.20×)` 直接缩放 `InputTriggerProcessor` 缓冲窗（`0.18s→0.22s`）与 `LayeredActionCombatComponent` 防反窗（`0.40s→0.48s`）。
3. **`#3` PC 误判防护 / 上下文隐让 / `pointercancel` 安全区（完全赞同）**：
   - 必须锁死 `activeDevice === 'touch'` 或显式调试标记（`?touchSim=1` / `input.TouchOverlay on`）才渲染浮层，严禁在 `1280×800` PC 桌面弹出虚拟摇杆；
   - 补齐 `OPTICS_SCOPE (220)`（望远镜开镜）与 `UI_MODAL (300)`（死亡决策弹窗）自动隐藏并置 `pointer-events: none`（对齐现役 `style.css:919-923` 望远镜隐让红线）；全区域设 `touch-action: none` + `pointercancel` 等同抬起清零，底缘快划区叠加 `SafeAreaLayoutAdapter` 避开系统底条。
4. **`#4` `autoGuardOnIdle` 面对地下室巨鼠 Boss 5 招的公平边界（完全赞同 + 5 招分级）**：
   - 严守 4 条公平硬线：仅 `IDLE` 且正面 **`±75°` 扇区**生效、正常扣耐力与 `GuardBreak`、玩家任意输入 **`0ms` 优先打断**、格挡后仅开 `GuardCounter` 窗须手动点主钮触发（绝不自动反击）。
   - **巨鼠 Boss 5 招（`BasementRatBossSystem.js:189-243`）分级契约**：可自动格挡=`DOUBLE_CLAW_SWIPE`（14/16 伤，扣耐 18）、正面 `TAIL_SWEEP_270`（20 伤，扣耐 26，侧背绕过防）与伏击鼠扑咬；**不可自动格挡（强制翻滚/跳跃/引撞柱）**=`RED_EYE_LUNGE`（红眼突咬）、`LEAP_GROUND_SLAM`（跳砸/震荡波，保 `F`/翻滚教学）、`P2_ROAR_TRIPLE_CHARGE`（二阶三连冲锋），保住魂系“好老师”公平性。
5. **`#5` 三层单向边界与 `<=350L` KISS 切块 + 钢骨村 `smartContextAction` 仲裁表（完全赞同）**：
   - 严格确认 L0/L2/L3 零反向依赖与行数红线；GW 侧 `TouchContextIntentResolver` 仲裁优先级与距离阈值建议固化为：
     1. **处决/背刺**（`POISE_STAGGERED` 巨鼠 `<=4.0m` → 75 处决；`B03` 伏击鼠巡逻背刺 `<=3.1m`）>
     2. **战斗/锁敌主攻**（已锁敌或 `<=6.5m` 存在存活敌怪：`<=3.2m` 人形 / `<=4.0m` 巨鼠直接近战，`3.2~8.5m` 纯近战短步突进追击且 `0ms` 可翻滚取消；`<=4.5m` 交战态**禁止误开 B04 门或误爬 B01 铁梯**）>
     3. **非战斗互动**（`B01` 铁梯 `2.6m` > 东门/单向捷径 `3.0~4.0m` > 周村长等 NPC `2.6m` > `M-01~M-09b` 拾取物 `2.5~2.8m`）；
     4. **双锁点**：点选巨鼠头部（48px 磁吸）切 `lock_head`（`+25%` 弱点），点躯干切 `lock_chest`，点空白解锁。
6. **`#6` 100% 向后兼容 & GW 最小接入与旧壳退场清单（完全赞同）**：
   - PC/手柄默认关闭 5 项辅助，桌面零行为变化；GW 后续接入仅需 3 步（约 `~120L` 净减代码）：① `PlayerInputBootstrap.js` 卸载 `FloatingJoystickListener`、`bindTouchEdgeButton` 6 钮、`setTimeout` 与裸 `canvas.pointerdown` 触屏分支，改挂 `TouchSingleButtonOverlay`；② 在 `WastelandCombatSimulation.js` 单向喂入只读世界情境快照给 `TouchContextIntentResolver`，消费 `smartContextAction` 与 `autoGuardOnIdle`；③ `index.html` 退役 `#mobile-joystick-zone`/`#mobile-action-cluster`（软归档旧样式），保留顶部/侧缘 3 颗轻量快捷槽（`盐水瓶 [R]`、`切武器 [1/2]`、`望远镜/扫描`），严守 `390×844` `0px` 溢出与 `<=600L` 红线。

---

## 三、精简 4 行 SWOT

- **S（优势）**：直击 GW `390×844` 右区 6 钮拥挤、缺药瓶钮与 L0 亚帧吞键 3 大真痛点，单主钮 + 固定底板盲操大幅降低手机单手魂系门槛。
- **W（不足）**：竖屏松手 `<220ms` 轻攻相对横屏/PC 必然多出一次拇指抬起时延，须靠 `inputForgivenessScale=1.20×` 与精准起手特效补偿体感。
- **O（机会）**：一套引擎底座即可同时统一 GW 徒步/巨鼠 Boss、未来 719 机甲双肩炮及兄弟 RPG 触屏操控，GW 还能净删百余行旧触屏壳代码。
- **T（威胁）**：若 `smartContextAction` 交战门禁或 `autoGuardOnIdle` 不可格挡白名单缺失，易出现门口误互动或站桩硬抗 Boss 破坏魂系心流，须由 `TC-INP-12` 与 GW 专项单测双重锁死。
