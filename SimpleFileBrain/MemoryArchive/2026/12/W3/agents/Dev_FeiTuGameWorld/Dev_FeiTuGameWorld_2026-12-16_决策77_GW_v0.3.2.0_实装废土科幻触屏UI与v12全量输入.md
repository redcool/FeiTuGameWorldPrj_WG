<!-- ft-ticket-id: T-GW-20261216-002 -->
# 工单：决策 #77 Wave 3 — `FeiTuGameWorld v0.3.2.0`：实装 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏 UI + `v1.2` 终极键位 + 自动防御/跳跃/草丛潜行并退役旧 6 钮触屏壳

## agent
`Dev_FeiTuGameWorld`（发起人：`PM` · 工单号：`T-GW-20261216-002` · 优先级：`P0` · 写域：`code`）

## 标题
零拷贝直连中台 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0`，完整实装废土科幻极简 `TouchSingleButtonOverlay`、`TouchContextIntentResolver`、`EnvironmentMobilityAssist` 与 `v1.2` 终极键位，退役旧 6 钮触屏壳与 `setTimeout` 垫片，交付 **`FeiTuGameWorld v0.3.2.0`**！

## 内容
中台 `FTCommonTools v0.1.5.0`（`c75101d`）+ `FTEngine v0.5.7.0`（`7f7c61f`）已双仓洁净推送，人类主理人已审定废土科幻极简触屏 UI 与 `v1.2` 终稿（`DESIGN-ENG-INPUT-SYSTEM-001`）。严守 `SPEC-ENG-ROBUSTNESS-001 (R1~R8)` 首顺位一票否决红线与零触碰中台仓库交付 **`FeiTuGameWorld v0.3.2.0`**：

### 必须交付清单
1. **彻底退役旧触屏 6 钮壳与 `setTimeout` 垫片（践行 `R2`）**：
   - 从 `PlayerInputBootstrap.js` 卸载旧 `FloatingJoystickListener`、`bindTouchEdgeButton` 6 钮、`setTimeout(..., 32)` 续命垫片与裸 `canvas.pointerdown` 触屏划镜分支；
   - `index.html` / `style.css` 软退场旧 `#mobile-joystick-zone` / `#mobile-action-cluster`，保留顶部/侧缘极简快捷槽（切武器 `←/→`、望远镜/扫描）并兼容新版 `TouchSingleButtonOverlay` 自带切角 `STIM` 盐水瓶钮（`<0.35s` 弹起喝药 / `>=0.35s` 切药）。
2. **全装接入 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏与 `v1.2` 三端键位**：
   - 挂载 `@ft/engine/ui/TouchSingleButtonOverlay.js`：严守桌面 PC `1280×800` 默认隐藏（仅真实 `touch` 或 `?touchSim=1` / `input.TouchOverlay on` 显形），`UI_MODAL (300)` / `OPTICS_SCOPE (220)` 自动隐让清锁存，`390×844` 竖屏单主钮 + `768×1024` Pad 锁定双手 0 溢出；
   - 接入 `@ft/engine/world/TouchContextIntentResolver.js`：按圆桌定案喂入钢骨村只读情境快照——4 级 `smartContextAction`（处决 `<=4.0m` > 战斗主攻且交战 `<=4.5m` 禁误开门/梯 > 非战斗互动含主钮穿透 > 默认主攻）+ **`autoGuardOnIdle` 面对地下室巨鼠 Boss 5 招公平白名单**（可防=`DOUBLE_CLAW_SWIPE` / 正面 `TAIL_SWEEP_270` / 伏击鼠扑咬；不可防=`RED_EYE_LUNGE` / `LEAP_GROUND_SLAM` / `P2_ROAR_TRIPLE_CHARGE`）+ 双持补刀/远怪直射；
   - 接入 `@ft/engine/world/EnvironmentMobilityAssist.js`：全平台可开关 `autoJumpOnLedge`（遇可跳矮障/边缘自动跳 + 下方有怪自动下落重击）与草丛自动潜行（未被发现走入荒草丛自动降低发现距离）；
   - 同步 `v1.2` 终极键位（`Z/C` & `←/→` 切武、`<0.35s` 弹起 `R` 喝盐水瓶 / `>=0.35s` 切药、`AIM_ZOOM` 瞄准变焦）。
3. **硬验证与 6 图目检**：
   - 升版 **`0.3.2.0`**，新增 `v0.3.2.0` 回归单测（含触屏 3 视口防误弹/隐让、巨鼠 Boss 自动防御白名单、药品 `<0.35s` 弹起喝药），全量 `npm test` **100% PASS**；
   - `gate --forbid-vendor-copy --check-legacy-shims` 0 违规、`build-release` + `ReleaseDevAndDocsAuditor` 实证 `editor/docs/*.md === 0 B`、`startGame.bat` 纯 CRLF、双模式 4 轮 `+0/+0`；
   - 禁 WebGPU 实拍 5~6 张高清图存 `tmp/v0320-selfcheck/`（含 PC `1280×800` 无触屏误弹、`390×844 ?touchSim=1` 竖屏废土科幻单主钮+`STIM`、`768×1024 ?touchSim=1` Pad 双手布局、地下室巨鼠 Boss 实战、周村长近景）并逐张 `read_file` 目检；
   - 严禁触碰中台仓库与 `ArtDirection/`、严禁自行 Git；如实上报中台引擎实战评估意见（决定 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 是否可晋升 `[BATTLE_TESTED]`），完工投递 **`R-GW-20261216-002-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DISPATCHED]`
- **创建时间**：`2026-12-16 18:58`
- **完成时间**：`（接收方完工后填写）`
- **完成度 [0-100]**：`（发起人验收后打分 0-100）`
- **交付回执**：`（待 Dev_FeiTuGameWorld 交付）`

## 评价（SWOT）
- **S（优势）**：
- **W（不足）**：
- **O（可复用机会）**：
- **T（风险与建议）**：
