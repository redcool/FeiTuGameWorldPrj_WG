# 圆桌评审意见（`M-20261215-ANIM-INPUT-DOCS`）— 废土中的正义·动作大世界研发视角（`Dev_FeiTuGameWorld`）

- **关联工单**：`T-GW-20261215-005`（纯 `.md` 零改码，项目基线维持 `FeiTuGameWorld v0.3.0.0`）
- **审计基准**：`SPEC-ENG-ROBUSTNESS-001`（`R1~R8`）× `GW v0.3.0.0` 现网源码（`src/main.js`、`src/core/WindowInputGuard.js`、`src/render/FtPbrAndAnimIntegration.js`）× `GD-GW-SOULS-MVP-072`（钢骨村 10 分钟真 MVP 箱庭）

---

## 一、重点拍板 `PM-ANIM-INPUT #1`：PC `drag` 右键 / `C` / `Z` / `K` 零冲突默认键位与上下文分流

实查现网 `src/main.js:279-289`（`button===2` 拖拽转镜）与 `src/core/WindowInputGuard.js:85-98`（`KeyK` 重击、`KeyZ` 望远镜变焦、`KeyF` 跳跃/标定、`KeyX` 扫描），原案默认把 `RMB` 绑 `SecondaryAction`、`Z/C` 绑切武器存在 **3 处真实撞键**（撞 `CAMERA-002` `drag` 右键、`C` 回正/蹲伏、以及 GW 望远镜 `Z` 变焦）。**拍板零冲突方案如下**：

1. **上下文优先级栈补齐两层薄槽**：`UI_MODAL (300)` > `RPG_TACTICAL_BATTLE (250)` > `OPTICS_SCOPE (220)`（望远镜开镜独享 `Z` 变焦 + `LMB/F` 标定，`Esc/V` 退出即弹出）> `MECH_PILOT (200)`（719 解锁后激活，消费 `Shift+LMB/RMB` & `Mouse4/5` & `LT/RT` 为双肩炮）> `CAMERA_DRAG_OVERLAY (150)`（仅 PC 非指针锁 `drag` 态激活，独占消费 `Mouse Right` 拖拽转镜，按 `Alt` 切 `pointer_lock` 自动弹出）> `ON_FOOT_COMBAT (100)`。
2. **PC 键鼠 & 手柄零冲突最终键位表（同一激活上下文下严格 0 物理键抢占）**：
   - **主攻 `PrimaryAttack`**：`Mouse Left` / `J` / `RB`（`0ms` 起手，详见 §二）
   - **独立重击 `HeavyAttack`**：`Shift + Mouse Left`（徒步）/ `K` / `RT`（徒步；机甲态由 `MECH_PILOT (200)` 优先消费为肩炮）
   - **防御 / 瞄准 `SecondaryAction`**：`Mouse Right`（`pointer_lock` 态生效，无撞键）/ `L`（`drag` 态键盘替代键）/ `LB`
   - **翻滚 / 冲刺**：`Space`（`<220ms` 翻滚 / `>=220ms` 冲刺）/ `South (A/×)`；**跳跃**：`F` / `North (Y/△)`；**蹲伏**：`LeftCtrl`（或 `C`）
   - **锁怪 & 回正 `LockOnToggle`**：`Q` / `Mouse Middle` / `R3`（复用 `SoulsCameraRig.js:196` 原生「无目标短按即回正」，彻底释放 `C` 键！）
   - **切锁点 / 切靶 `LockOnSwitch`**：`Tab` / `Shift+Tab`（直连 `GD-GW-SOULS-MVP-072` 巨鼠 Boss `lock_chest ↔ lock_head` 双锁点，绝不抢滚轮缩放）
   - **切武器 `WeaponSlot`**：`1` / `2`（或 `[` / `]`，撬棍 ↔ 弹簧钢砍刀直切，**绝不占用 `Z` 与 `C`**）；**切道具**：`↑` / `↓`；**喝药**：`R` / `East (B/○)`；**交互**：`E` / `West (X/□)`；**望远镜 / 扫描 / 机甲**：`V` / `X` / `M`（机甲前期锁定至 719 解锁）。

---

## 二、重点拍板 `PM-ANIM-INPUT #4`：轻攻 `0ms` 零延迟手感方案（坚决否决“松手才出轻攻”）

- **5Why 根因**：人类单击按松耗时 `90~180ms`（战斗紧张期达 `220ms`）；若等松手（`<280ms`）才派发 `PrimaryAttack.tap`，会在变异鼠 `0.50s` 扑咬与巨鼠 Boss `0.95s` 惩罚窗造成致命粘滞感。
- **拍板双轨最优解（零延迟起手 + 前摇平滑升级蓄力 + 独立重击键并行）**：
  1. **主攻触发器改用 `PressImmediateWithChargeUpgrade`**：按下 **`t = 0ms`** 立即触发 `PrimaryAttack.pressStart` 并播轻攻第 1 帧起手（零延迟！同时写入 `0.18s` 缓冲供连段 `Combo_1→2→3`）；若在轻攻前摇安全窗内（`t = 220ms < windup 0.25s`，尚未进入 `active` 命中帧）仍持续按住，状态机以 `0.08s` crossFade **无缝升级转入 `ChargeLoop` 蓄力态**，松手/满蓄释放重击 2。撬棍与弹簧钢砍刀轻攻第 1 段前摇均 `>= 0.24s` 天然契合；超快武器可在 JSON 设 `allowChargeUpgrade: false`。
  2. **并行保留独立重击键 `HeavyAttack`（`Shift+LMB` / `K` / `RT`）与 `enablePrimaryHoldCharge` 配置开关**：兼容法环 `R1/R2` 肌肉记忆，保证轻攻连点永不误蓄。

---

## 三、动作混合 + `FTAT v2` + `FtPbrMaterialAdapter` P0 缓存键与箱庭实查

1. **P0 缓存键强制协同**：Phase M5 实机刚实锤 `FtPbrMaterialAdapter.js:172` 省略 `prevCacheKey` 致 `8槽主角 vs 4槽村民` 在 `PureArrayUniform.setValueV4fArray` 崩溃。`FTAT v2` 落地后钢骨村同屏将并存 `50骨主角 v2 (5槽)` + `50骨村民共享池 v2 (4槽)` + `28骨变异鼠/巨鼠Boss v2 (4槽)` + `71骨机甲 float32 v2 (8~10槽)` + `GPU Socket`，故 `customProgramCacheKey` **必须**编码 `prevCacheKey + ftatLayout(v1|v2) + blendSlotBudget + precision + socketKind`；同时把 Phase M5 实锤的 `FtStatisticsOverlay.js:312` 后效 Blit `1 DC` 口径合并在开工第 0 步根治，GW 即可拆除两处薄适配。
2. **纹理槽与显存实测核算**：GW 现网商业态 `activeTextureUnits = 15/16`（仅余 1 槽）。`FTAT v2` `2-Texel Pos+Quat` 与 4 层混合仍共用单张 `uBoneAnimationTexture`（**新增纹理槽 = `0`**），显存降 `33%`、顶点采样降 `33%`（`12→8` 次/顶），完美守住 `<=16` 槽红线。
3. **纯 JSON `ActionGraph` / `MoveSetProfile` 承接确认**：可 100% 承接 10 分钟真 MVP 箱庭（撬棍→砍刀热切配置、前期零机甲上下文、变异鼠与地下室巨鼠 Boss 5 招 5 段相位窗 + `velocityCurve` + 处决）与后期 719 机甲（建议 `ActionGraphSchema` 显式声明 `additiveChannels: [{ id, socketId, cooldownSec }]` 承接双肩炮独立冷却与 L2 后坐力）；移动端只需 `PlayerInputComponent` 提供零 GC `injectVirtualAxis / injectVirtualButton`，即可直接替代 `src/main.js:142,171` 的临时 `edgePressQueue`。

---

## 四、逐条表态 `PM-ANIM-INPUT #1 ~ #6` 与精简 4 行 SWOT

| 条款 | 表态 | GW 研发核心补充 |
| :--- | :---: | :--- |
| **#1 键位冲突** | ✅ 强烈赞成 | 落地 `CAMERA_DRAG_OVERLAY (150)` 隔离右键、`Q/MMB` 兼顾无目标回正、`1/2` 切武器释放 `Z/C` |
| **#2 P0 缓存键合流** | ✅ 强烈赞成 | 强制将 Phase M5 `FtPbrMaterialAdapter.js:172` + `FtStatisticsOverlay.js:312` 作为首波前置止血并编码 `v1|v2` + 槽数 |
| **#3 跨端 Deflate** | ✅ 赞成 | 强制无头 Chromium `node:zlib` → `DecompressionStream('deflate')` 逐字节校验 + 非均匀缩放自动回退 `layout=1` 告警 |
| **#4 轻攻 0ms 手感** | ✅ 强烈赞成 | 坚决否决松手出轻攻；拍板 `PressImmediateWithChargeUpgrade`（`0ms` 起手 + `220ms` 前摇内转蓄力）+ 独立重击键并行 |
| **#5 RPG & 触屏注入** | ✅ 赞成 | 建议并列预留 `OPTICS_SCOPE (220)` 上下文，并在 `PlayerInputComponent` 暴露零 GC `injectVirtualAxis/Button` |
| **#6 文档随码归仓** | ✅ 赞成 | 软迁 `.trash/` 防双份拷贝债 + `WebBundlePackager` 物理剥离 `docs/` & `*.md` 为 `0 B` + 校验 `SourceCopyGuard` 不误扫 `.md` |

- **S（优势）**：纯 JSON `ActionGraph` + 零新增纹理槽 `FTAT v2` + 单向 `InputSnapshot` 一步打通 10 分钟箱庭近战与后期 71 骨双肩炮机甲，零硬编码分支。
- **W（短板）**：`PressImmediateWithChargeUpgrade` 要求可蓄力轻攻前摇 `>= 0.24s`；GW 现网 `src/main.js` 已 `595L` 接近 `600L` 红线，接入统一输入组件时须先拆分输入引导子模块。
- **O（机会）**：借助三层零拷贝底座，中台修复 P0 缓存键并合入 `FTAT v2` 与统一输入后，GW 零同步即时享 `33%` 动画显存与采样降耗，直接支撑地下室巨鼠 Boss 与后续尸潮同屏。
- **T（风险）**：若 `FTAT v2` 在 28 骨变异鼠或 71 骨机甲存在非均匀缩放骨未触发回退、或 `drag`/`pointer_lock` 切态未清零右键态，将导致畸变或卡防御，必须靠 `TC-ACT-01`/`TC-INP-05` 实机拦截。
