# 《废土中的正义》（FeiTuGameWorld · OpenGame + Three.js + WebGPU）

基于小说《废土中的正义》打造的第三人称轻魂类废土动作游戏（OpenGame + Three.js r170 + `FTCommonTools` + `FTEngine` 大世界渲染与物理全栈管线）。

- **当前版本**：`v0.5.3.1`（同步 `FTEngine v0.6.7.0`）
- **开源通用底座（三层零拷贝直引）**：`FTCommonTools v0.1.6.0`（`@ft/common/*`）+ `FTEngine v0.6.5.0`（`@ft/engine/*`）——三层零拷贝直引（0 拷贝、0 `node_modules` 副本、`SourceCopyGuard --forbid-vendor-copy` 0 违规、`ReleaseDevAndDocsAuditor` `editor/ === 0 B` & `startEditor.bat === 0 B` & `docs/ === 0 B` & `*.md === 0 B`）
- **Unity 标杆归档仓库**：`https://github.com/redcool/FeiTuGameWorldPrj.git`（标签 `v0.0.6.0-unity`）

## 核心特性（v0.5.2.0 · 决策 #91 Wave 2：FTEngine v0.6.5.0 全建筑单实例点选写回 / NPC 零残影 / 2048 清晰阴影 / 地面 13m 自然平铺 / B05 实模碰撞零瞬移 / 老头环十字 4 图标 HUD）

- **240×200m 马蹄山坳四端同源 0-GC 立体地形 + 22 栋 InstancedMesh 60+ FPS 合批**：`SteelboneTerrainHeightfield.js` + `SteelboneTerrainMeshFactory.js` + `SteelboneOuterVillageInstancer.js` 落地内圈 5 栋主力（`B01 +1.6m / B02 +1.0m / B05 +0.6m` + 升级版 `B05` 废车牌哨塔，西铁梯与斜坡 100% 无路障）+ 外圈 17 栋阶梯民居 `H01~H17` + 14 段马蹄断崖 + 26 段挡土墙 + 7 处石阶 + 北坡 17 座低矮乱石坟 + 彻底撤除高架水塔改老石井/中央大灶炊烟/双木板桥；
- **7 人商业级 V2.1 金标准全明星阵容**：林川 + 周村长/季墨/苏禾/冯老伯/陈姐/罗拓全部升级 `*_v2_1_final.glb`（80.9% 大 UV 精头、无缝脖子、50 骨 GPU `FTAT v2` + `FT_PBR`）；

### 历史里程碑（v0.4.3.0 · 决策 #87 Wave 2 全套真机痛点根治）

- **相机 3 项硬修（`FTEngine v0.6.3.0`）**：纯线性滚轮缩放（`0.65m/格` 0 指数缓动）、高敏默认鼠标旋速（`0.0068 rad/px`）与室内顶板/墙面碰撞锁原方位角（`B01~B05` 室内大幅上下移鼠严格 `Δyaw = 0.000°` 0 突变旋转）。
- **单窗口 Unity 默认模式 `FTEditor` 7 项升级**：全按钮中文 Tooltips、默认 Unity 导航（支持一键切 UE）、天空盒/雾盒/大地面 `ftEditorIgnorePick` 过滤直选真实建筑与 `Col` 物理碰撞体、Inspector 滑块 `input` 实时生效、与 `FT Statistics` `0 px²` 零遮挡、点击自动置顶与标题栏自由拖拽（`--release` 物理 `0 B` 剥离）。
- **换装主角林川 V2.1 终极定版**：`assetSlotManifest.js` 与 `SyntyAssetCatalogLoader.js` 热换装 `hero_linchuan_v2_1_final.glb`（`80.9%` 正向头部大 UV、0 头身分离、单 Skin 50 骨全配权跑/滚 0 飞边）。
- **昼夜默认白天（11:00）同步 + 东门归位 + B05 梯子清障 + 避风谷正名**：接入 `DAYLIGHT_DEFAULT` 同步协调天空亮度、太阳主光、半球补光、雾效与曝光根治「天空亮、地面黑」；移除村子中间浮空东向铁门归位至正东围墙并强化 `VILLAGE_EAST_GATE` 钢门柱/顶梁；清除王大爷 `B05` 梯子与西斜坡周边无碰撞路障并外移警戒锣；村区顶牌正名「钢骨村 · 避风谷聚落」。

## 核心特性（v0.4.2.0 · 决策 #86 纯工程升级，零改场景美术）

- **全局 `FtTime` 多源暂停栈 + `ESC` 暂停 `PauseBoxBlurPass`（Editor 暂停 0 模糊豁免）**：接入 `FTEngine v0.6.2.0` `TimeManager` 统一驱动业务仿真与编辑器视觉时钟；按下 `ESC` / 手柄 `Start` / 退出 PointerLock 自动弹出废土风暂停菜单并平滑淡入 GPU `BoxBlur + Vignette`（0 `backdrop-filter`），而 `FTEditor` 暂停态严格维持 `blurSize === 0` 清晰画质。
- **PC 默认 `PointerLock` 鼠标直控 + 全局禁浏览器右键 + Editor 自定义右键菜单**：游戏内左键锁鼠即可零按住直接丝滑转向（松鼠标移位即转、首帧尖峰滤波），`window` 捕获层全局屏蔽浏览器右键菜单（输入框白名单放行）；Editor 暂停态支持 `<5px` 短右键呼出 `EditorContextMenu`。
- **单画布 `EditorSceneCamera` + 双屏 `startEditor.bat` + `GameObject.components` Inspector**：单画布暂停即切入 Unity 自由飞翔相机（`WASD` + 右键环绕）；双击 `startEditor.bat` 一键双开主屏纯游戏窗（`/?dualRole=game`）与副屏独立编辑器（`/?editorWindow=1`），经 `BroadcastChannel + SSE /api/editor/sync` 实时双向联动并走 4 闸 `/api/editor/save-json` 安全写盘（`--release` 物理 `0 B` 剥离）；Inspector 完整折叠展开 `GameObject.components` 并修复 `r.PbrMode standard` 顶条避让 `EditorTransportBar`。
- **软视野走廊（`±15°` 内区 0 旋转）老头环锁怪**：锁怪目标位于屏幕中心 `±15°` 走廊内时相机水平偏航严格保持 `0.000°` 零旋转、越界平滑温和修正，保留自由态 `0°` 零自动旋与全场景 17 块地面/门顶/屋顶物理碰撞体。

## 核心特性（v0.4.1.0 / v0.4.0.0）

- **决策 #81 轻 3A 拂晓冲刺（林川 + Batch 2 换装 / UE5 相机运动动画四件套 / 残阳去灰盒与地下室电影级重塑 / 打击感六件套 / 全端 60+ FPS）**：
  - **支柱一（林川 + Batch 2 换装 & `assets.deps.json` 零拷贝依赖清单）**：主角热切换为 `hero_linchuan.glb`（主体 + 1024 面精细脸部 + 50 骨蒙皮哑光暗红披风 `Socket_Cape` 彻底淘汰红纸条）与 `weapon_linchuan_machete.glb` 半熔砍刀；陈姐/罗拓/冯老伯（移至东村口晴日守望位 `(60.5,0,38.5)` 微含胸、停长巡逻）全量接入 Batch 2 精细模型，保留 `--no-commercial` 零 404 程序化回退。
  - **支柱二（`FTEngine v0.5.9.0` UE5 相机+运动+主角动画四件套）**：新增 `src/core/Ue5FeelOrchestrator.js`，默认 **`souls_weighty`**（沉稳厚重）且支持 `0ms` 实时热切 **`tactical_lyra`**（跟手战术）并持久化至 `SaveSystem`；接入 5 态 `CameraMode`（`exploration / sprint / lock_on / basement_boss / interior_tight`）、25cm 台阶抗抖、倾身/转身与**主角专属 Two-Bone Foot IK**（群怪严格 `0` CPU IK 全走 GPU `FTAT v2`）；开发态 `FTEditor` 挂载 `FeelTuningInspectorPanel`（`--release` 物理 `0 B` 剥离）。
  - **支柱三（残阳废土去灰盒 + 20m 地下室电影级重塑）**：暖琥珀 22° 残阳主光 + 冷灰蓝半球/轮廓光 + `42~175m` 暖尘线性雾（望远镜放宽至 `95~320m`）+ `wasteland_dusk_battle` LUT + 克制 `SimpleBloom(threshold=0.96)`；移除广场灰饼与土路灰盒露出 4-Splat 地表，新增 1-DC 风动枯草簇与 1-DC 暖笼灯；地下室彻底删粉色方块与死白锥，换装 1-DC 实例化铁梯（`CAMERA_DITHER`）、工业承重柱钢箍/工字梁/排水格栅、柔边非加色天窗体积光 + 72 颗粒浮尘、巨鼠发光红目与 1-DC 战术危险环（全局零 `THREE.AdditiveBlending`）。
  - **支柱四（打击感六件套 + 8 类 WebAudio 音效 + B05 提前拿刀）**：B05 提前拎起未淬火半熔砍刀（`14/24` 冷钢白刀光），B02 旧车床 `[E]` 淬刃升级（`18/34` + 削韧 `+40%` + 熔铁橙重劈刀光）；落地 `0/45/75/180ms` 顿帧梯度、`CameraImpulse`、单 `AudioContext <= 1` 下 8 类程序化音效与熏黑半透 HUD（零 `backdrop-filter`、零重叠）。
  - **支柱五（全端 60+ FPS 与 DC 硬达标）**：地上/地下互斥剔除、`SyntySceneKitMount` 静态分块合批（`1 DC/块`）、车辆 `.lod1.glb`、`1024/512` 阴影图、池化 `PointLight <= 4/3/2` 与滞回 DRS（`15f < 56 FPS` 降 / `60f >= 60 FPS` 升）。

## 核心特性（v0.3.2.0）

- **决策 #77 Wave 3（`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 废土科幻极简单主钮触屏 UI + `v1.2` 终极键位 + 自动防御/跳跃/草丛潜行全装落地）**：
  - **退役旧 6 钮触屏壳与 `setTimeout` 垫片**：彻底移除 `FloatingJoystickListener`、`#mobile-joystick-zone`、`#mobile-action-cluster`、`bindTouchEdgeButton` 与 `setTimeout(..., 32)` 补丁，全面切换至 `FTEngine v0.5.7.0` `TouchSingleButtonOverlay`（PC `1280×800` 默认严格隐藏 0 误弹、`UI_MODAL`/`OPTICS_SCOPE` 自动隐让并清零锁存、`390×844` 竖屏单主钮 + 斜切 `STIM` 药钮 0px 溢出、`768×1024` Pad 强制 `tablet_dual_hand` 左摇杆 + 右单主钮 0px 溢出）。
  - **情境仲裁 + 巨鼠 Boss 5 招自动防御公平白名单（`TouchContextIntentResolver`）**：新增 `src/core/TouchAssistOrchestrator.js` 零 GC 喂入钢骨村与地下室只读快照，落地 4 级 `smartContextAction`（处决 > 战斗防误触门梯 > 非战斗交互穿透 > 普攻）与主钮动态 SVG 图标联动；地下室巨鼠 Boss `DOUBLE_CLAW_SWIPE` / 正面 `TAIL_SWEEP_270` 及伏击鼠允许静止 `autoGuardOnIdle` 自动格挡（扣精力、0 精力破防硬直、`0ms` 玩家主动覆写、保留手动 `GuardCounter`），而 `RED_EYE_LUNGE` / `LEAP_GROUND_SLAM` / `P2_ROAR_TRIPLE_CHARGE` 严格标定 `unblockable: true` 必须翻滚/跳跃/引撞水泥柱。
  - **全平台自动跳跃/下落重击/草丛潜行（`EnvironmentMobilityAssist`）+ `v1.2` 终极键位**：接入 `autoJumpOnLedge`（低矮跳台自动起跳与滞空下落重击，绝不赠送无敌帧/摔伤免疫）与 `autoCrouchStealth`（钢骨村与村外废土草丛自动俯身降敌人侦测半径至 `0.30×`，攻击/翻滚/冲刺/发现 `0ms` 退出）；落实 `Z/C` & `←/→` 切武器、`R` / `STIM` 药钮 `<0.35s` 弹起喝药 / `>=0.35s` 长按切药、`AIM_ZOOM` 望远镜滚轮变焦与 UE 指令台 `input.TouchOverlay` / `input.AutoGuard` / `input.AutoJump` 直连。

## 核心特性（v0.3.1.0）

- **决策 #73（钢骨村 10 分钟真 MVP 魂系箱庭 + `FTEngine v0.5.5.0` / `FTCommonTools v0.1.3.0` 全装实测 + 1024 面 v3 3 NPC & 真 3D 巨鼠 Boss）**：
  - **钢骨村 10 分钟真 MVP 魂系箱庭闭环（`GD-GW-SOULS-MVP-072`）**：东村口 `(84,0,26)` 苏醒直面锁死东门 `(92.5,26)` → 10 秒立住唯一目标「找村口大门钥匙（在周村长处）」→ 暖光笼灯单线绕行 `B05`（废铁撬棍 `12/22` + 盐水止血瓶 `[R]`）→ `B04`（旧皮护腕 `+2 DEF` + 碎纸 #1 + 伏击变异鼠 #1）→ `B02`（改造弹簧钢砍刀 `18/34` + `SHORTCUT_EAST_GATE` 单向捷径门）→ `B03`（伏击变异鼠 #2 + 磨刀石 `+10%` Boss 伤害 + 碎纸 #2）→ `B01`（1024 面 v3 周村长 27 字极简交代）→ 下 **`20m × 20m × 5.8m` 宽阔地下室**（4 根 `1.1m` 承重柱 + 天窗冷光束 + 3 盏暖灯）搏杀真 3D 28 骨 **地下室变异巨鼠 Boss（`HP 420 / P2 210 / 5 招 / 撞柱昏迷 / Tab 切胸头锁点`）** → 取 `prop_east_gate_key` 经单向捷径 20 秒返东门开启大门，远眺废土与东北 **719 基地/机甲地平线剪影**；前期严格锁死纯人类单兵装备（`M` 键提示「机甲须前往 719 基地获取」）。
  - **拆除 Phase M5 临时垫片 + 拆分 `src/main.js`（`228L`）**：彻底移除 `FtPbrAndAnimIntegration.js` 的 `ftAnimPrevCacheKey` 补丁（直用 `FTEngine v0.5.5.0` `FtPbrMaterialAdapter.js` 原生保键）与 `FeiTuEditorHost.ft-editor.dev.js` 的 `metricsAwareRenderer` 代理（直连 `FtStatisticsOverlay` 原生 `postProcessComposer` / `getPostProcessDiagnostics`）；提取 `src/core/PlayerInputBootstrap.js` 并将旧 `UnityStatsProfilerPanel.js` 归档至开发态 `*.ft-editor.dev.js` 严格通过 `ReleaseDevAndDocsAuditor`（`editor/ === 0 B`、`docs/ === 0 B`、`*.md === 0 B`）。
  - **全量实装 `PlayerInputComponent` 6 层无冲突栈 + `LayeredActionCombatComponent`（`0ms` 轻攻转蓄力）+ 1024 面 v3 3 NPC & 真 3D 变异鼠**：接入 `UI_MODAL > RPG_TACTICAL_BATTLE > OPTICS_SCOPE > MECH_PILOT > CAMERA_DRAG_OVERLAY > ON_FOOT_COMBAT`（右键拖视角与格挡/C 键零冲突、触屏零 GC `injectVirtualAxis/Button`）；周村长/苏禾/季墨热切 1024 面零破面 v3 GLB（完整保留原生 1024px 面部与服饰贴图并运行于多原语 GPU VAT + `FT_PBR`）；伏击鼠 #1/#2 与巨鼠 Boss 接入 28 骨 5 动作 GPU `AnimTexture`（`--no-commercial` 零 404 程序化回退）。

## 核心特性（v0.3.0.0）

- **决策 #70 Phase M5（软归档退役 `vendor/` 切三层零拷贝 + 零妥协实战磨练 `FTEngine v0.5.3.0` 全家桶）**：
  - **三层零拷贝落地（`R1` 零拷贝铁律）**：`vendor/FTEngine` 与 `vendor/FTCommonTools` 及旧 `sync-*` 脚本软归档至 `.trash/`（保留离线本地 `vendor/three/` 与 `vendor/jsm/`）；全仓 `src/`、`tests/`、`tools/` 全面切换 `@ft/engine/*` 与 `@ft/common/*`；`tools/dev-server.mjs` 直调 `FTCommonTools/static-dev-server/VirtualMountAndImportMap.js` 挂载 `/@ft-engine` & `/@ft-common` 并无损注入 importmap（同步覆盖 `index.html` 与 `tools/anim-blend-editor.html`）；`package.json` 直调 `FtWorkspaceLoader.mjs` 零拷贝跑单测；`tools/build-release.mjs` 直调 `WebBundlePackager.js` 闭环打包且通过 `ReleaseBundleAuditor`（`editor/ === 0 B`，0 未解析 bare specifier）。
  - **`FT_PBR` 零妥协真上屏（`FtPbrMaterialAdapter.convertSceneToFtPbr`）**：钢骨村、`25` 件 Synty 废土场景套件、角色与 71 骨侦察机甲全量切换 `FT_PBR`（单入口 `onBeforeCompile` 保活 `DoubleSide`/`SkinnedMesh`/`InstancedMesh`/`vertexColors`/GPU VAT、`max(passTextureUnits) <= 16`、室内 `interiorFloor=0.26` 保持亮度不压暗、支持 `r.PbrMode ft_pbr | standard` 热切）。
  - **Unity 组件化物理球体摄影机 v2.1（`SoulsCameraRig`）**：修复钢骨村 9 段围墙 `seg.position` BLAS 注册并严格分流 `4.1 CAMERA_COLLISION`（实墙/集装箱/重型套件）与 `4.2 CAMERA_DITHER`（铁丝网/路牌/细小件），直传 `debugThree`/`debugScene` 实时驱动 `cam.DebugSphere 1` / `cam.LockOnDebug 1` / `cam.DitherDebug 1`。
  - **GPU `AnimTexture` 默认化（`CharacterAnimationComponent` + `SharedBoneTexturePool`）**：主角（50 骨）、全村 50 骨 Synty 村民（共享 `SharedBoneTexturePool` + `NpcGpuVatFactory` 告别 CPU `AnimationMixer`）与 71 骨侦察机甲（`precision:'auto'` 自动升格 `float32` 防抖）全部切入 GPU `AnimTexture`；非骨骼 Forma 刚体敌兵显式标注 `CPU_FALLBACK_REASONS.RIGID_PROCEDURAL` 杜绝 `stat anim` 误报黄警。
  - **`FT Statistics` + UE 20 指令台 + `FTEditor` 非发布态默认常驻**：直连 `mountFtDevToolsDefault` + `statisticsOverlay.bindRenderer` + 逐帧 `sampleAndUpdate()`（全字段真采真报、0 `'--'` 空壳、桌面 HUD 智能避让零叠压、`--release` 物理剥离 `0 B`）。

- **决策 #68 Wave 2 双轨大升级（同步 `FTEngine v0.4.3.0` 拆垫片 + `06` 正典全村 NPC 统一 + 25 件 Synty 废土试用场景套件接入）**：
  - **同步 `FTEngine v0.4.3.0`（`7d920a8`）并拆除 `v0.2.9.0` 游戏侧临时垫片**：`UnityStatsProfilerPanel` 直连原生 `profiler/GpuTimerQueryRing` 并双口同步 `FtProfiler v2`；`FeiTuPlaytestDock` 直连原生 `editor/RenderDebugInspectorPanel`（严格 `0 KB` 发包剥离）；`FtWorldPipelineBridge` & `WastelandSceneRenderer` 拆除反侧墙/室内顶板/地底后置覆写垫片，全权交由引擎原生 `CameraSpringArm` + `SoulsCameraRig` 单段求解；`ThreePostProcessComposer` 激活原生 PC `MSAA 4x` + `EdgeLuma FXAA`。
  - **《06-钢骨村核心NPC正典人物志》全村槽位统一与零串名**：统一 8 位核心正典 `slot_id`（`npc_zhou_village_chief` 周村长、`npc_jimo_archivist` 季墨、`npc_suhe_engraver` 苏禾、`npc_chenjie` 陈姐、`npc_feng_hunter` 冯老伯、`npc_liushen` 刘婶、`npc_luotuo` 罗拓、`npc_wanglei` 王磊），彻底杜绝串名合体与序章 719 剧透，新增常驻长辈药剂师刘婶于 B04 晒药坪西侧（零挡门/零挡护送道，全村常驻 11 位 / 张远抵达后 14 位）。
  - **逻辑 `slot_id` 解耦接入 25 件 Synty 废土场景套件**：新增 `src/config/assetSlotManifest.js` + `src/render/SyntySceneKitMount.js`（场景代码零硬编码商业路径，单一共享校色图集 `wasteland_scene_kit_atlas_2048/1024.webp`、`flipY=false`、`SRGBColorSpace`、`roughness=0.84`、`AF=8x/4x`），全量覆盖钢骨村水塔/棚屋/军帐/路障/发电机/储水罐/室内桌椅橱柜壁灯与 719 短波电台及村外废巴士/废厢车/烧毁屋/枯树/风化岩/危险警示牌；`--no-commercial` 零 404 自动回退为每区块单 `1 DC` 批处理程序化轮廓。

- **决策 #67 人类 PC 试玩 13 项实机反馈全面修复与体验打磨（五大模块）**：
  - **PC 试玩默认自动显示 `FTEditor` 渲染调试停靠栏 + Unity Statistics 性能面板**：本地开发态自动懒加载 `FeiTuPlaytestDock.ft-editor.dev.js`（保留 `>= 85%` 主游戏可玩视口 + 10 项渲染开关实时生效 + 一键展开完整 3D 工作台，`F1` 折叠/展开，`?editor=0`/`?clean=1` 关闭，发行包严格 `0 KB` 剥离）与零每帧 DOM 分配的 `UnityStatsProfilerPanel`（`F3` 显隐，CPU 分域/GPU 异步计时/DC/Tris/VRAM/Heap/DRS）；
  - **场景 4 大画质与稳定性根治**：`B01~B05` 屋顶永久常驻可见并统一纳入 32B BLAS；PC 天空云升至 `64³` 2-Tap 柔化去块（`48×24` 穹顶）；PC 默认画质升至 `HIGH 1.0x` + 物理像素 RT（`2560×1440` 上限）+ 全量贴图 `8x` 各向异性过滤 + 清透远景雾（`0.0032`）；太阳阴影正交纹素对齐（Texel Snapping）+ NPC 蒙皮写深/禁误剔除 + 帧末相机矩阵强同步彻底根治移动/旋转残影；
  - **摄影机 4 大硬伤彻底根治（`CameraComfortGuard.js`）**：`near=0.15m / probeRadius=0.22m < 0.45m` + 面靠墙反侧防误缩臂守卫、`B01~B05` 永久屋顶室内天花板夹紧（`<= ceilingY - 0.32m`）绝不卡顶、步行胸肩低枢轴（`1.24m`）+ 近距俯角柔和收敛、地面防穿透硬底线（`>= groundY + 0.35m`）；
  - **魂系经典键位重塑与真机甲 GLB 替换**：长按 `Space`（`>=220ms`）+ 方向冲刺（接入 `anim_sprint_forward.glb`）、单击 `Space`（`<220ms`）+ 方向翻滚、`F` 键跳跃（完整抛物线物理 + `Jump` 起跳动画，望远镜开镜仍保留标定零冲突）；机甲驾驶态彻底替换为真实 `SM_Veh_Mech_01_Recon.lod1.glb`（3.35m 贴地 + IGN Dither + 机甲步态反馈，告别三方块）；

- **决策 #65 遗留未决全清（`E-06` 空间音频 + `E-11` AssetManager/I18n + `FtProfiler` DC 口径合一）**：
  - **`E-06` 空间音频与 4 区室内外混响**：`WastelandAudioController` 将既有 `WebAudioMixer` 唯一 `AudioContext` 共享注入 `FTEngine/audio` `SpatialAudioEngine` + `DopplerAndReverbBus`（全局 `AudioContext <= 1`），联动室外荒原 / `B01` 掩体混凝土 / `B02` 铁皮棚 / `B05` 高台风声 `~0.35s` 平滑切换 + 对话/剧情 Ducking + 爆桶/敌吼 3D 距离衰减；
  - **`E-11` 统一资产托管与多语言全覆盖**：`SharedVillageAssetLoader` 接入 `FTEngine/core/AssetManager.js` 实现共享 GLB/纹理引用计数与并发防重（重复请求归 `0`，`--no-commercial` 零 404）；`WastelandSystemsBridge` 补全 `LocalizationManager` 对 HUD/罗盘地标/暂停菜单/多槽存档面板词表覆盖（`zh-CN` 全量 + `en-US` 核心，0 `undefined`）；
  - **`FtProfiler` DrawCall 口径合一**：`ThreePostProcessComposer` `lastRender.totalDrawCalls / sceneTriangles` 实时透传至 `FtProfiler.recordRenderStats`，使自动化 `smoke` 与游戏 HUD `DC` 100% 一致；
- **决策 #64 夜班 Round 3 Step C 终验封版（同步 `FTEngine v0.3.5.0` `0/0/0` 收官版零回归）**：
  - 轻量同步 `FTEngine v0.3.5.0`（`14c9503`，34 模块 315 文件，`--check` 0 漂移，72/72 导入 0 断链），零改码兼容 `R3-DEF-01..06`（两段式 `SaveSystem`/`AnimationStateMachine`、KTX2 源格式守卫、LUT 过渡保护、BoxScan 收环自动隐匿、懒挂载漂移与 `ShellFur`/`SSPR` GPU 释放），实机确认 **`0 P0 / 0 P1 / 0 P2`** 零回归；
- **决策 #64 夜班 Round 2 Step C（`FTEngine v0.3.4.0+` + `FTCommonTools v0.0.1.42` 原生无垫片回归验真）**：
  - 彻底拆除本地 Three.js r170 `postRendererProxy` 视口/shadowMap 垫片、`renderer.info` 手动统计、`loadLutForPreset` `fetcher` 绕过、`webglcontextrestored` 重复转发、白河水体漂移坐标垫片、`commandBridge` 补丁及 `FeiTuEditorHost.ft-editor.dev.js` 路径拼接绕过，全量直调 `FTEngine v0.3.4.0` 原生 `bindOffscreenSubrect` / `sceneDrawCalls` / 自动 `webglcontextrestored` / 原生 `stampCrater` / `FtEditorWorkbenchQaProbe` 与 `FTCommonTools v0.0.1.42` `ReleaseBundleAuditor` 0 违规放行；
- **决策 #64 夜班 Round 1 Step C（钢骨村与村外正式见玩家级实装 + `FTEngine v0.3.3.0+` 全特性榨干）**：
  - **真 GPU 后效合成器（`ThreePostProcessComposer`）**：全链路 Dual-Kawase Bloom + 真 ZLIB 解压 `256×16` `.ktx2` Strip LUT（钢骨村清晨 ↔ 村外黄昏 ↔ 白河酸雾平滑过渡）、全屏均匀 `uInteriorBlend` 室内亮度保护、`390×844 DRS 0.75×` 零黑边、`rtRebuildCount === 0`。
  - **真 GPU 地形水体与三挂载器**：白河浅滩 `ThreeTerrainAndWaterAdapter`（`worldOrigin=[250,0,140]`，钢骨村 0 显存休眠，白河自动激活支持 `wadingActors[]` 多人涉水与爆桶弹坑）+ `mountBoxCloudShadowToThree`（`isInterior=true` 零穿透）+ `mountFoliageWindToThree`（荒原枯草浪+踩草）+ `mountBoxScanToThree`（`[X]` 32m 废土探测扫描）。
  - **刀光、顿帧与 6-DOF 内聚屏震**：`TrailRenderer` 双锚点砍刀刀光（`breakStrip()` 防跨屏鬼丝，移动端安全混合）、`CameraImpulseAndHitstop`（轻 `32ms`/重 `52ms`/破 `65ms`/终结 `90ms` + 严格锁死决策 `#N1` 0 伤冷铁 `0ms`）直挂 `SoulsCameraRig` 内聚防穿墙、`AnimationStateMachine` 翻滚→轻砍取消窗。
  - **多槽存档、多语言预热与活人感**：`SaveSystem`（`storageMode:'auto'`、`F5/F9` 与里程碑自动存档+坏档自愈）、`LocalizationManager` + `SdfTextRenderer.prewarm()` 首帧零缺字（望远镜开镜零巨字透出）、13 位正典村民三层递进对话 + `ambientBark`、B02 战备试刀靶桩、建筑 0.28m 防潮踢脚带、91m 张远三人低模人形剪影、`dist-web/` `0 KB` 剥离 `editor/` 与 `static-dev-server/`。

0. **决策 #60 Wave 2 全量清零与中台深度接线**：
   - **原生 360° 右肩前滚 GLB v2（`anim_roll_forward.glb`）**：全面退役 `v0.2.6.1` 的 `Land+Run` 合成前滚代偿，直驱 50/50 满骨无漂移原生前肩滚，保留暗红披风翻滚收抬防插地与末段零滑步。
   - **L3 `world/camera/SoulsCameraRig` 唯一单段式弹簧臂收口**：接入 `FTEngine v0.2.0.1` 单段权威 32B BLAS 球扫弹簧臂（含动态门扇同步）+ IGN 屏门 Dither（永保 `depthWrite=true`）+ 零 GC 只读 `CameraPoseSnapshot`，彻底终结两段式弹簧臂。
   - **L1 `AiDebugSnapshotContract` + L4 `AiDebugGizmosOverlay`（正式包 0 KB 剥离）**：常规游玩态默认 `debugEnabled=false`（严格 0 B 内存 / 0 开销、普通 URL 0 请求 `editor/`）；仅在 `?ftEditor=1` 挂载 4 层色盲友好 AI 调试区域 Gizmos（默认 `L1+L2 <= 2` 层，零黄问号撞形）。
   - **武器与室内细节打磨**：右手废土砍刀待机外展角内收 `4°`（`[214, -28, 0]`）兼顾正背视紧凑持握；B02 修械棚西侧后墙灯光与漫反射微亮升级（严守 `sun=1.45/hemi=0.88` 室内不压暗）。

1. **FTEngine v0.1.9.1 13-Domain 全面接入 + Phase I-1~I-4 渲染与 1 DC 3D 动态 SDF 文本**：
   - **官方 `sync-ft-engine v2` 同步与 31 处旧路径清零**：`ft-engine.sync.json` 全面切换至 13-Domain 两段式模块路径（`rendering/pipeline`、`rendering/sky`、`rendering/box-render`、`rendering/pbr`、`rendering/post-process`、`ai`、`input`、`quality`、`profiler`、`ui`、`editor` 等），`src/` 与 `tests/` 零旧顶层壳路径残留，`--check` 零漂移。
   - **Phase I 后处理与画质降级链（`FtWorldRenderPipeline` + `QualityController` + `DynamicResolutionScaler`）**：接入 4 档 AF、`GTTone`、`256×16` Strip LUT、`SimpleBloom`（`STEELBONE_MORNING` `threshold=1.20/intensity=0.24`，零硬件 `AdditiveBlending`，严格保护 B05 `5×` 90m 剪影不发白）、`BoxCloudShadow`（含 `isInterior` 室内屋顶防穿透遮罩）、`BoxDecal(_BoxUpClip)`、官方 `StandardMaterialDitherInjector` 屏门 Dither 及零重建预分配 `DRS`（`390×844 DRS 0.75×` 右底零黑边）。
   - **1 DC 3D 动态 SDF 文本（`ui/SdfTextRenderer.js`）**：单 Instanced Draw Call + `UNPACK_ALIGNMENT=1` 渲染钢骨村建筑门牌标语与战斗受击浮字（`emissiveBoost <= 1.0`），与 2D DOM `world-overhead-ui` 村民名牌/`?`/`!` 分层协作。
   - **`window.__ftProfiler` v2 零 GC 诊断探针**：全量输出 6 组运行指标 + `passTextureUnits`（严格 `max<=16`）、`postProcess`、`sdfText` 与 Stage R3B AI 诊断。
2. **Stage R3B AI 核心三件套与多端 `input/InputManager`**：
   - 接入 `AiPerceptionSystem`（纯枚举状态机 + `safeZoneGuard` 保护钢骨村安全广场/B01）、`CombatTokenCoordinator`（近战/远程双池令牌 + `postHitCooldownSeconds` 防 1 帧补刀）与 `LocalAvoidanceRvoLite`（窄门优先级礼让 + `clipDisplacementByWalls` 防推穿墙）。
   - 接入 `input/InputManager.js` 实现 `blur`/`visibilitychange`/`pointercancel` 全键归零与 `last-input-wins`（键鼠/手柄/触屏）提示图标广播。
3. **开发态原生 `FTEditor v2.0`（`vendor/FTEngine/editor/`，正式包 0 KB）**：
   - 普通游玩 URL 严格 `0` 条 `editor/` 与 `ft-editor/` 请求；`?ftEditor=1&layout=agent` 原生采用 `FtEditorWorkbench` 双布局（`#ftEdCanvas >= 85%` 且 1:1 像素对齐）、UE 零 Transform 虚拟目录大纲、3D 实心圆锥箭头直拖 Gizmo 与 9 类 JSON 写回。

## 快速运行

Windows 玩家可直接双击根目录 **`startGame.bat`** 一键启动并自动打开浏览器（默认端口 `5171`，遇占用自动 +1 顺延）。

```bash
# 1. 三层零拷贝运行期依赖（同级工作区并列存在 ../FTEngine 与 ../FTCommonTools，零 vendor 副本）
npm test

# 2. 启动本地三层零拷贝开发服务器（含 /@ft-engine、/@ft-common 与 /shared-assets 虚拟挂载）
npm run dev

# 3. 打包正式离线发行包（自动闭包打包 _ft_engine/_ft_common 并物理剥离 editor/ === 0 B）
npm run build:release

# 2. （可选）从 CSV 重新生成数据表
node tools/build-data.mjs

# 3. 运行全部 Node 单元测试
node --test tests/*.test.mjs

# 4. 启动本地静态开发服务器（默认 http://127.0.0.1:5171，支持 --port <N> / --open / --no-commercial / --enable-editor-save）
node tools/dev-server.mjs --port 5171 --open --enable-editor-save
```

启动后在浏览器访问：
- 主游戏试玩：`http://127.0.0.1:5171/`
- 开发态 `FTEditor v2.0`：`http://127.0.0.1:5171/?ftEditor=1`（支持 `&layout=agent` 一键切 `>=80%` Agent 视口）
- GPU 动作混合与纹理检查器：`http://127.0.0.1:5171/tools/anim-blend-editor.html`

## 本地商业资产导出（仅本地已购授权用户）

```bash
# 仅校验清单契约
node tools/export-synty-assets.mjs --validate-only

# 从本地商业包解包并调用 Blender 批量导出 GLB 至 .gitignore 隔离目录
node tools/export-synty-assets.mjs
```
