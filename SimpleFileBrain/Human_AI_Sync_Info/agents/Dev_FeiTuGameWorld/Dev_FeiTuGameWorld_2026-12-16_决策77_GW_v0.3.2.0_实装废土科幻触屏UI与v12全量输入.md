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
- **当前状态**：`[ACCEPTED]`（初验通过，已派发 `QA_FeiTuGameWorld` 执行三视口真机终验签发 `T-GW-20261216-004`）
- **创建时间**：`2026-12-16 18:58`
- **完成时间**：`2026-12-16 19:20`
- **完成度 [0-100]**：`91`（研发按 85 分反通胀基准自评，待 `PM_Ops_FeiTuGameWorld` 验收定分）
- **交付回执**：`R-GW-20261216-002-DEV`（已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递至 `inbox-PM_Ops_FeiTuGameWorld.md`）

### 交付摘要与实证核验
1. **彻底退役旧触屏 6 钮壳与 `setTimeout` 垫片（`R2`）**：
   - 从 `src/core/PlayerInputBootstrap.js` 卸载 `FloatingJoystickListener`、`bindTouchEdgeButton` 6 钮、`setTimeout(..., 32)` 垫片与裸 `canvas.pointerdown` 触屏划镜分支；拆分开发态编辑器按需加载器至 `src/core/DevEditorLazyLoader.js`（92L），确保 `PlayerInputBootstrap.js`（371L）、`TouchAssistOrchestrator.js`（277L）、`SteelboneSoulsMvpDirector.js`（467L）、`src/main.js`（265L）全量严守 `SPEC-ENG-KISS-001 <= 500L`；
   - `index.html` / `style.css` 彻底退场 `#mobile-joystick-zone` 与 `#mobile-action-cluster`，保留触屏态右缘 3 枚极简工具键（`械/镜/扫`，仅 `data-touch-overlay-visible="true"` 显现，PC 零露出），并补齐 Pad `768×1024` 罗盘展宽（`380px`）与触屏态隐藏左下键盘提示卡防摇杆叠压。
2. **全装接入 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏 + 情境仲裁 + 环境辅助 + `v1.2` 终极键位**：
   - 挂载 `@ft/engine/ui/TouchSingleButtonOverlay.js`（`showPotionSlot: true`）：PC `1280×800` 默认严格 `display: none`（0 误弹），`UI_MODAL (300)` / `OPTICS_SCOPE (220)` 自动隐让并清零锁存，`390×844` 竖屏呈现单主钮 + 斜切 `STIM` 药钮 + 底缘翻滚轨（0px 溢出），`768×1024` Pad 强制 `tablet_dual_hand`（左摇杆 + 右单主钮 + `STIM`，0px 溢出），UE 指令台实测 `input.TouchOverlay on|off` / `input.AutoGuard on|off` / `input.AutoJump on|off` 全部直连生效；
   - 新增零 GC `src/core/TouchAssistOrchestrator.js`（277L）直连 `TouchContextIntentResolver` 与 `EnvironmentMobilityAssist`：接入钢骨村 4 级 `smartContextAction` + **地下室巨鼠 Boss 5 招自动防御公平白名单**（可防 `DOUBLE_CLAW_SWIPE`/`TAIL_SWEEP_270` 扣精力/0 精力破防硬直/打开手动 `GuardCounter` 窗；不可防 `RED_EYE_LUNGE`/`LEAP_GROUND_SLAM`/`P2_ROAR_TRIPLE_CHARGE` 严格标定 `unblockable_attack` 绝不逃课），并落地钢骨村 4 处低矮跳台自动起跳、滞空下落重击及 5 处废土草丛潜行（隐匿降侦测半径至 `0.30×`，攻击/翻滚/冲刺/发现 `0ms` 退出）；
   - 同步 `v1.2` 键位：`Z/C` & `←/→` 切武器（方向键从 `WindowInputGuard` 移动轴解绑杜绝串扰，望远镜开镜态 `OPTICS_SCOPE` 消费 `Z` 零冲突）、`R` / `STIM` 药钮 `<0.35s` 弹起喝盐水瓶 / `>=0.35s` 长按切快捷消耗品、`AIM_ZOOM` 望远镜滚轮变焦。
3. **验证数据与 6 图真机目检（`tmp/v0320-selfcheck/`）**：
   - `npm test`：**`104/104 PASS`**（4.61s，含新增 `tests/Decision77V0320TouchAndV12Input.test.mjs` `TC-V0320-01~04`）；
   - `gate --target . --forbid-vendor-copy --check-legacy-shims`：**✅ PASS · 0 违规（500 文件）· 历史薄壳 0 引用 PASS（43 文件）**；
   - `build-release` + `bundle`（`tmp/dist-web-v0320-final`）：**✅ PASS**（342 文件 / 5.83 MB / 141 引用 / `editor/docs/*.md === 0 B`）；
   - 双模式无头 `smoke`（商资 + `--no-commercial`）：全部 **✅ PASS**（`0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / 0px 横向溢出`），`startGame.bat` 纯 CRLF 0 BOM；
   - 6 张禁 WebGPU 真机实拍存 `tmp/v0320-selfcheck/` 并逐张 `read_file` 目检（含首轮揪出并当场根治的 Pad `768×1024` 键盘卡叠压左摇杆与罗盘挤压至 68px 两处真实缺陷）。
4. **中台 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 实战评估意见**：
   - 零修改中台仓库、零垫片直连 `TouchSingleButtonOverlay` / `TouchContextIntentResolver` / `EnvironmentMobilityAssist` / `PlayerInputComponent` 7 层栈 / `InputTriggerProcessor.itemHold` / `FtConsoleCommandRouter` 3 条新 `input.*` 指令全链路跑通，**0 P0 / 0 P1 引擎缺陷**，**明确建议将 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升为 `[BATTLE_TESTED]`**（仅 1 条轻量演进建议：在 `TouchSingleButtonOverlay` 暴露可选 `onTouchWake` 回调或在未显形时监听首个 `pointerType==='touch'`，可省去业务层 6 行首次触摸唤醒监听）。

## 评价（SWOT）
- **S（优势）**：零垫片零拷贝全装落地 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏、`TouchContextIntentResolver` 巨鼠 Boss 5 招公平白名单、`EnvironmentMobilityAssist` 自动跳跃/草丛潜行与 `v1.2` 终极键位，104/104 单测、双模冒烟、`ReleaseDevAndDocsAuditor` 与 6 张 3 视口实拍全绿，且亲眼目检即时揪出并根治了 Pad 布局两处叠压瑕疵。
- **W（不足）**：`W1` 快捷消耗品栏在 `souls_10min` 阶段目前仅含盐水止血瓶与废土磨刀膏 2 槽，后续进入 719 章节需接通完整投掷物/医疗包物品栏驱动；`W2` 实机草丛潜行目前以钢骨村 5 处逻辑潜行区驱动敌人侦测半径收敛，尚缺配套的草丛轻晃与低姿态俯身动画过渡（留待下阶段视觉打磨）。
- **O（可复用机会）**：`src/core/TouchAssistOrchestrator.js` 的零 GC 只读快照槽池与 Boss 招式可防/不可防白名单表可直接作为后续多 Boss 关卡与兄弟项目接入 `TouchContextIntentResolver` + `EnvironmentMobilityAssist` 的标准样板。
- **T（风险与建议）**：`TouchSingleButtonOverlay` 首次在真机触屏唤醒当前由业务层被动监听 `pointerdown(pointerType==='touch')` 触发，建议后续引擎小版在 `TouchSingleButtonOverlay` 内置可选 `autoWakeOnTouchPointer` 开关统一收口，防止多业务线重复书写。

## 发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & `R1~R8` 核验 & 4 行 SWOT
- **终评**：**`91 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，进入 QA 三视口真机独立终验门禁）**
  - **`R1~R8` PM 独立核验**：`FTENGINE_DIRTY=0(7f7c61f)`、`FTCOMMON_DIRTY=0(c75101d)`、`FORBID_STATUS=0`、`startGame.bat` 933B 无 BOM 纯 CRLF（`v0.3.2.0`）、`npm test` **`104/104 PASS (4869ms)`**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（500 文件）/ 0 旧薄壳（43 文件）**、新增/拆分模块全部严格 `<= 500L`（`DevEditorLazyLoader.js` 98L、`src/main.js` 266L、`TouchAssistOrchestrator.js` 365L、`PlayerInputBootstrap.js` 482L）；PM 逐张 `read_file` 目检 `tmp/v0320-selfcheck/` 全部 6 张三视口实拍图（PC 1280×800 0 触屏误弹、390×844 废土科幻单主钮+STIM+EVADE 极简美观、768×1024 Pad 双手布局、390×844 望远镜开镜 100% 自动隐让、地下室巨鼠 Boss 与 1024 面 v3 周村长近景零回归）。
  - **S（核验优势）**：彻底退役旧 6 钮触屏壳与 `setTimeout` 垫片，零垫片直连 `FTEngine v0.5.7.0` 全套触屏与辅助模块（`TouchSingleButtonOverlay`、`TouchContextIntentResolver` 巨鼠 5 招白名单、`EnvironmentMobilityAssist` 自动跳跃/草丛潜行、`v1.2` 键位与 `<0.35s` 喝药），104/104 全绿且 0 引擎 P0/P1 缺陷。
  - **W（核验短板）**：PM 目检图 03（`768×1024` Pad）发现顶部 180° 罗盘左缘与左上任务卡底缘存在约 `10px` 轻微接壤，已交由 QA 在 `T-GW-20261216-004` 精准量测像素间距定级；另草丛潜行视觉反馈（草丛轻晃/俯身过渡）留待下阶段视觉打磨。
  - **O（机会）**：经 QA 三视口实机终验清零后，即可单口发布 **`FeiTuGameWorld v0.3.2.0`**（含 Art 林川/陈姐定妆规格书）并向中台正式推荐 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]`**！
  - **T（风险）**：须由 QA 独立实测 `390×844` 单主钮手势三态、`768×1024` Pad 顶部 HUD 像素间距、巨鼠 Boss 5 招可防/不可防白名单、草丛潜行/自动跳跃、离线闭包包 `0-404` 及双模式 4 轮 `+0/+0`，确保零瑕疵放行。
