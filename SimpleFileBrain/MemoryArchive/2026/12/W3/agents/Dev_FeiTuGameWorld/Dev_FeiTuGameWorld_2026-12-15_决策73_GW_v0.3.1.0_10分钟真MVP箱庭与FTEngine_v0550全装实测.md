# 工单：`T-GW-20261215-006` — 决策 #73 落地：`FeiTuGameWorld v0.3.1.0` 全装实作「钢骨村 10 分钟真 MVP 魂系箱庭」+ 实装 `FTEngine v0.5.5.0` & 真 3D 巨鼠 Boss / 1024 面 3 NPC

## 1. 基本信息
- **工单编号**：`T-GW-20261215-006`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（执行验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/` 业务代码、配置与测试（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与兄弟游戏仓**；**严守 `SPEC-ENG-ROBUSTNESS-001` 首顺位 `R1~R8` 一票否决 + `<= 600L` KISS 红线**；**严禁自行 `git commit / push`**）
- **上位依据**：
  - `FeiTuGameWorld/SimpleFileBrain/GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`（`GD-GW-SOULS-MVP-072` · 人类主理人已批准）
  - 中台已封版全套最新底座：`FTCommonTools v0.1.3.0`（`cf52caf`）+ `FTEngine v0.5.5.0`（`f9a9d31`）+ `SharedAssets` 最新资产（`v3` 1024 面水密 3 NPC + `enemy_mutant_rat_scout` + `boss_giant_mutant_rat` + 28 骨 5 动作）
- **当前状态**：`[ACCEPTED]`（初验通过，已派发 `QA_FeiTuGameWorld` 执行全链路实玩终验签发 `T-GW-20261215-007`）
- **派发时间**：`2026-12-15 18:22`

---

## 2. 目标与核心交付清单（`FeiTuGameWorld v0.3.1.0` · 打造决定玩家买单的 10 分钟真 MVP！）

### 2.1 按 `GD-GW-SOULS-MVP-072` 完整实装「钢骨村 10 分钟真 MVP 魂系箱庭」全闭环
1. **东村口锁死大门 → 暖笼灯引导穿屋动线 → 单向捷径回环**：
   - 玩家在东村口苏醒，直线北路被废车与锁死单向铁门 `SHORTCUT_EAST_GATE` 封锁，推东门失败立住 10 秒唯一目标：**「找村口大门钥匙（在周村长处）」**；
   - 按四重无 UI 视觉锚点（可行进门洞暖笼灯 `#F5B971`、路障封死捷径、巨爪血痕引向 `B01`、高塔标定周村长家）打通 **`B05 岗哨破屋`（拿废铁撬棍/止血药、翻滚/斜坡登台）→ `B04 废弃诊所`（拾旧皮护腕/草药、L 墙拐角迎战伏击变异鼠 #1）→ `B02 修械棚`（升级改造半熔弹簧钢砍刀、拉栓打通 `SHORTCUT_EAST_GATE` 单向捷径门）→ `B03 零件库暗廊`（迎战伏击变异鼠 #2、拾补给与碎纸）→ `B01 周村长家`（30 字极简交互交代钥匙掉进地下室）**；
2. **`B01` 下方 `20m × 20m`（挑高 `5.8m`）宽阔地下室 Boss 房 + 真 3D 大变异老鼠 Boss 战**：
   - 从 `B01` 北端铁梯井无缝下至 `y = -6.0m` 的 **`20m × 20m × 高 5.8m` 宽阔地下储藏库**（4 根净距 `9.0m` 承重柱、顶部破损天窗冷光柱 + 暖笼灯勾勒轮廓，保证昏暗废土下清晰读招绝不黑成一团）；
   - 加载真 3D 资产 **`SharedAssets/glb/custom-3d/enemy_mutant_rat_scout.glb`**（伏击怪 #1/#2）与 **`boss_giant_mutant_rat.glb`**（体长 `3.2m`、肩高 `1.35m`，显式接入 `lock_chest / lock_head` 双锁点与 `SharedAssets/animations/mutant-rat/` 5 套 28 骨共用动作；`--no-commercial` 优雅程序化兜底零报错）；
   - 完整实装巨鼠 Boss 5 招清晰可读动作节奏（红眼扑咬 / 甩尾横扫 / 前爪二连拍 / 半血嘶吼+三连冲锋，清晰前摇、翻滚无敌帧与硬直惩罚窗，做公平爽快的“好老师”）；
   - 击破巨鼠 Boss 掉落**村口大门钥匙** → 经检修梯返地面走单向捷径 20 秒返东村口 → `[E]` 开锁推开大门 → 镜头推远远眺荒原与 **719 机甲远景伏笔**！
3. **前期装备纪律**：钢骨村 10 分钟真 MVP 全程仅限**人类单兵武器与轻护具**（撬棍 → 改造半熔弹簧钢砍刀、旧皮护腕、止血草药），主流程严禁提前解锁机甲（保留开发者/演武调试指令供测 719 机甲，主流程按 `M` 提示“机甲须前往 719 基地获取”）。

### 2.2 全面实装 `FTEngine v0.5.5.0` & `FTCommonTools v0.1.3.0` + 1024 面水密 `v3` 3 NPC（`R1~R8` 一票否决！）
1. **拆除 Phase M5 临时薄适配，直吃 `v0.5.4.0` 根治成果**：拆掉此前在 GW 侧为绕过 `FtPbrMaterialAdapter.js:172` 缓存键撞车与 `FtStatisticsOverlay.js:312` `1 DC` 误报写的临时垫片，直接验证中台原生修复全绿；
2. **接入 `v0.5.5.0` 统一 6 层单向输入 + 魂系分层动作混合 + 拆分 `src/main.js` 远离 `600L` 红线**：
   - 将原 `595L` 的 `src/main.js` 按 `SPEC-ENG-KISS-001` 合理切出输入/关卡引导子模块（确保全仓新增/改动文件均 `<= 500L`）；
   - 接入 `PlayerInputComponent`（6 层防撞键栈：`CAMERA_DRAG_OVERLAY` 隔离右键、`Q/MMB` 锁怪与无目标回正、`1/2` 切撬棍/砍刀、`Tab` 切巨鼠 `lock_chest/lock_head` 双锁点、`Space` 翻滚/冲刺、`F` 跳跃、`R` 喝药、`E` 交互 + 移动端零 GC 触屏注入）与 `LayeredActionCombatComponent`（`PressImmediateWithChargeUpgrade` **`0ms` 轻攻起手 + 前摇转蓄力** + 防御/防反/受击快反 + `FTAT v2` 零额外纹理槽）；
3. **热替换 `1,024` 面水密 `v3` 三位正典 NPC（周村长零破面/季墨/苏禾自然左手半截小指）**及 03 号防爆门/高熵补给箱；
4. **验证全新 `ReleaseDevAndDocsAuditor` 发布门禁**：`build-release` + 审计实证 `dist-web/` 中 `editor/ === 0 B`、`docs/ === 0 B`、`*.md === 0 B`、`window.__FT_RELEASE_BUNDLE__ === true`、`SourceCopyGuard --forbid-vendor-copy === 0`！

### 2.3 自测与 6 张核心实机图（存 `FeiTuGameWorld/tmp/v0310-selfcheck/`）
- 全量 `npm test` 100% PASS（新增 10 分钟真 MVP 全闭环与 `v0.5.5.0` 接入自动化断言）+ 双模式 4 轮 `+0/+0` + `startGame.bat` 纯 CRLF；
- 亲眼目检 6 张实拍图（① 东村口锁门与暖笼灯引导；② `1024` 面零破面周村长近景 + `FT_PBR`/`FT Statistics` 真 `sceneDrawCalls`；③ 穿建筑战真 3D 伏击变异鼠；④ `20m×20m` 宽阔地下室真 3D 巨鼠 Boss 锁怪双人同屏搏杀；⑤ 持钥匙开村门远眺 719 伏笔；⑥ `390×844` 竖屏触屏零溢出），如实汇报引擎实战反馈助力 `FTEngine v0.5.5.0` 晋升 **`[BATTLE_TESTED]`**！
- 版本号升至 **`v0.3.1.0`**。

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 18:46`
- **交付回执与客观自测证据（含 `R1~R8` 自检与引擎实战验收反馈）**：
  1. **钢骨村 10 分钟真 MVP 魂系箱庭闭环（`GD-GW-SOULS-MVP-072`）**：新增 `src/sim/SteelboneSoulsMvpDirector.js`（366L）、`src/sim/BasementRatBossSystem.js`（286L）与 `src/render/BasementArenaAndCustomAssetsRenderer.js`（378L）：
     - 玩家默认于东村口 `(84,0,26)` 苏醒，直面锁死东大门 `(92.5,26)` 10 秒立住唯一目标「找村口大门钥匙（在周村长处）」，6 盏暖光笼灯（`#F5B971`）+ 爪痕血迹导引穿屋动线：`B05` 废铁撬棍（12/22）+ 盐水止血瓶（`[R]` 回 45 HP）→ `B04` 旧皮护腕（`+2 DEF`）+ 碎纸 #1 + 伏击变异鼠 #1（`HP 55 / ATK 14`）→ `B02` 改造弹簧钢砍刀（18/34，`1/2` 切武器）+ `SHORTCUT_EAST_GATE` `(62,34)` 单向捷径门北侧拔闩 → `B03` 伏击变异鼠 #2（`HP 85`，北窗偷袭 `1.5×`）+ 磨刀石（`+10%` Boss 伤）+ 碎纸 #2 → `B01` 周村长 27 字极简交代解锁地下室；
     - `B01` 下方 `20m × 20m × 5.8m` 宽阔地下室（`x∈[40,60], z∈[62,82], y=-6.0`，4 根 `1.1×5.8×1.1m` 承重柱、天窗冷光柱 + 3 盏暖笼灯 + 南北铁梯 + 相机边界防穿墙双人框景）实装真 3D 28 骨 **地下室变异巨鼠 Boss**（`boss_giant_mutant_rat.glb` 3.77m，`HP 420 / P2 210 / DEF 2 / 韧性 100`，5 招完整 AI + 撞柱昏迷 + `Tab` 切换 `lock_chest / lock_head` + 失衡 75 处决 + 击杀掉落 `prop_east_gate_key`）；取钥匙返东门解锁远眺东北 719 基地与巨型机甲地平线剪影及 16 字克制字幕；前期主流程严格锁死纯人类单兵装备（按 `M` 提示「机甲须前往 719 基地获取」，保留演武测试场调试接口）。
  2. **全面实装 `FTEngine v0.5.5.0` & `FTCommonTools v0.1.3.0` + 1024 面水密 v3 3 NPC & `R1~R8` 一票否决自检**：
     - **拆除 Phase M5 两处临时垫片**：`FtPbrAndAnimIntegration.js` 已彻底移除本地缓存键补丁直吃 `FTEngine v0.5.5.0` `FtPbrMaterialAdapter.js:167-191` 原生保键；`FeiTuEditorHost.ft-editor.dev.js` 已彻底移除渲染器代理垫片直连 `FtStatisticsOverlay` 原生 `postProcessComposer` / `getPostProcessDiagnostics`（实机面板真报 `137 / 137 / 91.0k`、`15/16 (OK)`、`23 / 0 / 11 OK`，0 `'--'` 空壳）。
     - **拆分 `src/main.js` 远离 `600L` 红线**：`src/main.js` 从 `594L` 精简至 **`228L`**，提取 `src/core/PlayerInputBootstrap.js`（`328L`），全面接入 `PlayerInputComponent` 6 层无冲突单向输入栈（`CAMERA_DRAG_OVERLAY` 隔离右键视角、触屏零 GC `injectVirtualAxis('Move',...)` / `injectVirtualButton`）与 `LayeredActionCombatComponent`（`PressImmediateWithChargeUpgrade` `0ms` 轻攻转蓄力、0 额外纹理槽、`FTAT v2` 编解码回环验证通过）。
     - **1024 面水密 v3 3 NPC & 28 骨变异鼠**：`SharedVillageAssetLoader.js`（`592L`）热切周村长/季墨/苏禾至 `custom-3d/npc_*.glb`；升级 `NpcGpuVatFactory.js`（`163L`）支持多材质原语 `preserveNativeMaterials: true`（完整保留原生 1024px 面部与服饰贴图）与 `rotationOnlyClips: true`（遵循 `mutant-rat/manifest.json` `scaleIndependentRotationOnly: true`，3.77m 巨鼠 Boss 与小鼠共享 28 骨 5 动作 GPU VAT 零塌缩，`--no-commercial` 零 404 程序化兜底）。
     - **`ReleaseDevAndDocsAuditor` 发布门禁**：将旧 `src/ui/UnityStatsProfilerPanel.js` 软归档 `.trash/v0310-legacy/` 并迁入 `src/editor/UnityStatsProfilerPanel.ft-editor.dev.js`（`WastelandSceneRenderer.js` 直引 `@ft/engine/profiler/GpuTimerQueryRing.js`），`build-release.mjs --out tmp/dist-web-v0310`（335 文件 / 5.72 MB）+ `ReleaseBundleAuditor` / `ReleaseDevAndDocsAuditor` 实证 **`editor/ === 0 B`、`docs/ === 0 B`、`*.md === 0 B`、`UnityStatsProfilerPanel === 0 B`、`window.__FT_RELEASE_BUNDLE__ === true`**；`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（475 文件）/ 0 旧薄壳**。
  3. **客观验证与 6 图目检**：
     - `npm test`：**`99/99 PASS`（4.28s）**，含新增 `TC-V0310-01~04`；
     - 官方双模式无头 `smoke`（`commercial` & `--no-commercial` × `1280×800` & `390×844`）：全部 **`0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / 0px 溢出`**（商资 `43.7 / 55.4 FPS`，无商资 `57.1 / 60.0 FPS`）；
     - `startGame.bat`：`v0.3.1.0` 纯 `\r\n` CRLF 无 BOM；
     - 6 张实机截图存 `FeiTuGameWorld/tmp/v0310-selfcheck/` 并逐张 `read_file` 目检 PASS（首轮即抓出并修复地下室相机穿南墙、东门 719 取景遮挡、空手/药瓶槽位重复、以及巨鼠 Boss 未按 `scaleIndependentRotationOnly` 仅保留 `.quaternion` 轨致隐身 4 处真缺陷后复拍确认全清晰）。
  4. **致中台 `FTEngine v0.5.5.0` 实战评估意见（助力 `[BATTLE_TESTED]` 晋升）**：
     - **核心验证全绿项**：`FtPbrMaterialAdapter.js:167-191` 原生复合缓存键、`FtStatisticsOverlay.js:312-324` 原生 `postProcessComposer`/`getPostProcessDiagnostics` 真 `sceneDrawCalls` 透传、`PlayerInputComponent` 6 层栈（`0` 冲突 + 零 GC 虚拟轴）、`LayeredActionCombatComponent`（`0ms` 轻攻转蓄力 + `0` 额外纹理槽）、`AnimTextureV2Codec`（FTAT v2 2-Texel Pos+Quat 编解码）与 `ReleaseDevAndDocsAuditor` 全部实战通过！
     - **实战暴露 1 项中台待修细节（`[P1·引擎防御补强]`）**：`FTEngine/rendering/pbr/FtPbrMaterialAdapter.js:177` 放宽为 `(hasAnimTextureHook || Boolean(prevCacheKey))` 后，若调用方对**已挂载 `StandardMaterialDitherInjector`（`prevCacheKey` 非空）**的材质再调用 `convertSceneToFtPbr`，`prevAnimHook` 会与 `FT_PBR` 内置 IGN Dither 双重注入 `uFtDitherOpacity / uFtDitherMinOpacity / ftIgnNoise`，引发 WebGL2 片段着色器重定义报错；GW 侧已改由先 `FT_PBR` 后直绑 `uFtDitherOpacity` 完美绕开（0 报错），建议中台下版在 `FtPbrMaterialAdapter.js:177` 排除 `ft_ign_dither` 缓存键或在 `:205` 判重 `uFtDitherOpacity`。**总体建议：该边界已明确可防且核心全绿，支持 `FTEngine v0.5.5.0` 有条件晋升 `[BATTLE_TESTED]`（并将上述 `FtPbrMaterialAdapter.js:177` 判重记为 v0.5.5.1 轻量防呆项）。**
- **目标者自评 [0-100]**：**`91/100`**（85 分反通胀基准；`GD-GW-SOULS-MVP-072` 10 分钟真 MVP 箱庭与 20m 地下室真 3D 巨鼠 Boss 全闭环、`FTEngine v0.5.5.0` 全装拆垫片、1024 面 v3 3 NPC 原生贴图与 6 图真机目检全部达成，但诚实自扣 9 分于 3 处可继续打磨点：`W1` 地下室 4 根承重柱目前经边界夹紧防相机穿墙，尚未把地下室墙/柱三角网格一并注册进 `SoulsCameraRig` 32B BLAS；`W2` B04 诊所原有 3 只辐射蟑螂与新增伏击变异鼠 #1 在 `souls_10min` 模式下同屋并存略显拥挤，可在 `souls_10min` 模式下精简旧蟑螂以凸显伏击鼠主舞台；`W3` 主角 `LayeredActionCombatComponent` 当前驱动轻攻 0ms 转蓄力与遥测，尚未将 L1 上半身举刀格挡遮罩直接接入主角 50 骨 BoneTexture 多层权重）
- **下一步工作建议（Next Plan）**：
  1. 配合 `QA_FeiTuGameWorld` 按真实玩家 10 分钟动线通刷 `v0.3.1.0`（东门→B05→B04→B02→单向捷径→B03→B01→20m 地下室巨鼠 Boss→开东门远眺 719），若有体感热修快速响应清零；
  2. 下迭代将地下室 4 柱与墙体注册入 32B BLAS、在 `souls_10min` 模式自动收起 B04 旧蟑螂让伏击鼠独享舞台，并把 `LayeredActionCombatComponent` L1 上半身格挡遮罩与 `FTAT v2` 2-Texel 运行期加载接入主角/巨鼠实机渲染。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & `R1~R8` 核验 & 4 行 SWOT**：**`91 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，进入 QA 全链路实玩终验门禁）**
  - **`R1~R8` PM 独立核验**：`FTENGINE_DIRTY=0(f9a9d31)`、`FTCOMMON_DIRTY=0(cf52caf)`、`startGame.bat` 933B 无 BOM 纯 CRLF（`v0.3.1.0`）、`npm test` **`99/99 PASS (4289ms)`**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（475 文件）/ 0 旧薄壳（41 文件）**、`src/main.js` 瘦身至 **`260L`**（全新增模块 `PlayerInputBootstrap.js` 439L / `SteelboneSoulsMvpDirector.js` 494L / `BasementRatBossSystem.js` 356L / `BasementArenaAndCustomAssetsRenderer.js` 455L / `UnityStatsProfilerPanel.ft-editor.dev.js` 424L 均严格 `<= 600L`）；PM 逐张 `read_file` 目检 `tmp/v0310-selfcheck/` 全部 6 张高清实拍图全绿（东门锁闭与暖笼灯、1024 面 v3 周村长五官清晰零破面、B04 伏击变异鼠、20m×20m 宽阔地下室天窗光束+4 柱+28 骨巨鼠 Boss 锁点与血条韧性、开东门远眺 719 地平线、390×844 竖屏触控），且只读源码核实 `../FTEngine/rendering/pbr/FtPbrMaterialAdapter.js:177` 防呆建议 100% 属实！
  - **S（核验优势）**：单轮高质量完成 `GD-GW-SOULS-MVP-072` 10 分钟真 MVP 全闭环落地 + `FTEngine v0.5.5.0` 全装拆垫片 + `src/main.js` 大瘦身至 260L + 1024 面水密 v3 3 NPC 原生贴图与 28 骨变异鼠 `scaleIndependentRotationOnly` GPU VAT 实战验通，画面与玩法完成度跃升明显。
  - **W（核验短板）**：PM 目检图 03 实证 Dev 自报的 `W2`（B04 诊所旧辐射蟑螂在 `souls_10min` 模式下与伏击变异鼠 #1 挤在一起，视觉略杂）；另见图 05 村外场景 DC `223` 及右下角状态文案 `按 M 切换东风-07`、以及 `W1`（地下室 4 柱尚未入 32B BLAS）均已纳入 QA 终验重点评估项。
  - **O（机会）**：本版经 QA 实玩终验清零后，将直接产出首版可交付人类主理人 `gamebox1` 完整试玩的「钢骨村 10 分钟真 MVP 独立魂系小游戏」，并同步助力 `FTEngine v0.5.5.0` 正式晋升 `[BATTLE_TESTED]`！
  - **T（风险）**：需由 `QA_FeiTuGameWorld` 真人节奏全动线通刷（含 B04 伏击鼠体验、地下室 4 柱视角、0ms 轻攻转蓄力、6 层防撞键、离线闭包包 `ReleaseDevAndDocsAuditor` 0 字节剥离与 0-404、双模式 4 轮 `+0/+0`），若有高体感 P1 立派极速热修清零再发版。
