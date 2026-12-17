# 收件箱 — 废土中的正义·研发（`Dev_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

### [DONE] T-GW-20261217-008 | [P0·决策#84 战线B收官·纯工程根治零改场景美术] FeiTuGameWorld v0.4.1.0：全装接入 FTEngine v0.6.1.0（真 Unity 编辑器 / FT_PBR 墙角立体感 / 多子网格 GPU VAT 跑步翻滚零错位 / 相机零自动旋+地门顶物理碰撞+老头环锁怪）+ 根治主角 Y 轴抽搐与 NPC 缓慢自转
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-17 14:43
- **dispatched_at**: 2026-12-17 14:43
- **completed_at**: 2026-12-17 15:01
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-17_决策84_GW_v0.4.1.0_接入v0610与五大真机硬伤根治.md`
- **detail**: 详见独立工单 `ticket_file`（严守铁律：**零改钢骨村场景美术、零覆写角色模型！**纯工程根治升级 **`FeiTuGameWorld v0.4.1.0`** 全装直连 `FTEngine v0.6.1.0`：① 真正 Unity 风格 `FTEditor`（Play/Pause/Step 真实冻结业务帧 + 碰撞线框 + 独立左 Outliner + 独立右 Inspector + 暂停 3D 点选双向联动 + `--release 0 B` 剥离）；② 清理室外墙体 `interiorFloor/sss` 残留吃透 `FT_PBR` 90° 墙角明暗修复；③ 升级 `NpcGpuVatFactory` 多子网格骨骼/局部矩阵配对根治跑步翻滚顶点错位；④ 根治 `WastelandSceneRenderer:3012` 主角 Y 轴抽搐与 `SteelboneVillageBuilder:2158` NPC 缓慢自转；⑤ 相机默认 0 自动旋 + 地面/斜坡/地下室/门顶横梁注册真物理碰撞体根治插地/钻门顶/过屋顶突变 + 艾尔登法环锁怪相机！全量单测+门禁+离线包 0-404+5 图目检，0 触碰中台/0 自行 Git；完工投递 `R-GW-20261217-008-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #84 战线 B 收官纯工程根治版 **`FeiTuGameWorld v0.4.1.0`** 已全量完工并通过 115/115 单测、0 违规门禁、离线包纯静态服 0-404、双模 4 轮 `+0/+0` 冒烟与 5 张 `tmp/v0410-selfcheck/` 高清实拍逐张 `read_file` 目检 PASS（自评 **`95/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-008-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，严格 0 改场景美术 / 0 覆写角色模型 / 0 触碰中台仓库 / 0 自行 Git）：① **真 Unity 风格 `FTEditor`**：`FeiTuEditorHost.ft-editor.dev.js` + `main.js` 直连 `FTEngine v0.6.1.0` `enableUnityWorkspace: true`（Play/Pause/Step 真冻结 `frozenDelta=0`、`Col` 线框实显 42 静/动态碰撞体、真实 3D 点击拾取建筑并双向联动左 160 节点 Outliner 与右完整 Inspector 含 `FT_PBR ↔ Standard` AB 对比、`--release` 0 B 剥离且纯静态服 `0-404`）；② **`FT_PBR` 90° 墙角立体感**：清零室外 `interiorFloor/detailNormal/sss` 残留吃透 `v0.6.0.0` 线性光照修复，B01 外墙受光/背光 90° 交界清晰锐利；③ **多子网格 GPU VAT 0 错位**：`NpcGpuVatFactory.js`（172L）与 `SyntyAssetCatalogLoader.js` 全量接入 `alignSubMeshGeometryToBoneAtlas` + 专用根空间图集兜底，`Idle/Run/360° Roll` 顶点误差 `< 0.015m`；④ **主角 0 Y 抽搐 & NPC 0 慢自转**：移除 `bodyPivot.rotation.y` `rootYawOffsetRad` 叠加与 NPC `idleTurn`，360° 旋转相机实测 `maxBodyPivotY = 0`、`maxHeroYawDelta = 0`、`maxNpcSpin = 0`；⑤ **相机 0 自动旋 + 17 处地面/斜坡/门顶/屋顶物理碰撞体 + 艾尔登法环锁怪相机**：直连内置 `CameraSphereColliderComponent`（`enableAutoFollowYaw=false / enableAutoRecenter=false`）+ `registerFloorAndDoorHeaderColliders`，低俯仰 `camY = 0.352m` 零插地、门口零钻门顶、地下室 3.2m 巨鼠锁怪 `lockOnActive = true / lockOnBothInSafeBox = true`（`DC 33 <= 40`、`VRAM 87.8 MB <= 95 MB`）；推荐 **`FTEngine v0.6.1.0` 晋升 `[BATTLE_TESTED]`**。

### [DONE] T-GW-20261217-004 | [P0·决策#81 终极美学点睛] FeiTuGameWorld v0.4.0.1：巨鼠猩红凶目精修 / 地下室铁格栅防过曝 / 室外沙砾提亮去红泥 + 外墙 0-DC 混凝土风化
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-17 01:05
- **dispatched_at**: 2026-12-17 01:05
- **completed_at**: 2026-12-17 01:20
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-17_决策81_GW_v0.4.0.1_三处轻3A画面细节终极点睛.md`
- **detail**: 详见独立工单 `ticket_file`（顶层 `PM` 亲眼目检 `tmp/qa-v0400-r2/` 全 7 图后定点精修最后 3 处视觉瑕疵，严格 **0 新增 DC**、不破 `110/110` 与 `DC/VRAM` 红线：① 巨鼠 `BossCrimsonEyesAnchor` 红眼发光球从大红球缩为锐利掠食者眼点 `r=0.045~0.06m` 贴合眼窝；② 地下室十字排水铁格栅提 `roughness 0.66~0.74` 暗铁色 `#353A40` + 细密格栅纹理彻底消除纯白高光跑道；③ 室外地表去暗红泥涡纹改日晒废土沙灰褐砾石+更细密 UV，并给 `B01~B05` 共享外墙挂 `0-DC` 风化混凝土 Canvas 纹理消除近景纯灰墙板；升版 `v0.4.0.1` + 3 图自检 + 全门禁全绿，零触碰中台/零自行 Git；完工投递 `R-GW-20261217-004-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ **`FeiTuGameWorld v0.4.0.1`** 决策 #81 三处轻 3A 美学点睛已全量完工并经 3 轮同位实拍逐张 `read_file` 校准目检 PASS（自评 **`95/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-004-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库 / 0 物理删除 / 0 自行 Git）：① **精修 #1 巨鼠锐利掠食者猩红凶目**：删 `0.21m` 旧球晕（`-2 DC / -1 Geo`），眼点缩至 `r=0.056m` 水平狭目（`scale 1.18×0.68×0.82`）紧嵌真实眼窝 `(±0.145, 1.22, 1.60)`，常态 `#E52222 (2.2)` / 红招 `#FF4A18 (3.2)`；② **精修 #2 地下室暗哑铸铁排水格栅**：`#353A40`、`roughness 0.70`、`metalness 0.40` + `256²` 世界 UV 铁格栅纹理（0 新增 DC），实拍 `grateOverexposedPct = 0.00%` 彻底消除刺眼纯白跑道，全屏 `avgLuma = 0.2673~0.2773`、`sidesLuma = 0.2278~0.2330`；③ **精修 #3 室外日晒沙砾去红泥 + `0-DC` 风化混凝土外墙**：地表切中性微冷沙灰砾石 + `repeat(34, 34)` 去暗红泥涡纹，`B01~B05`（含前景 B05 Forma 哨塔）共享 `256²` 三向世界 UV 混凝土模板拼缝/拉杆孔锈痕/墙脚沙渍梯度（0 新增 DC）；④ **全门禁与实拍**：广场 **`DC 54 / VRAM 59.3 MB`**、地下室 **`DC 32 / VRAM 63.8 MB`**、`npm test` **110/110 PASS**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（551 文件 / 0 旧薄壳）**、`build-release` + `bundle` **PASS（354 文件 / `0 B` 编辑器与文档）**、`startGame.bat` 纯 CRLF 0 BOM、`FT Statistics · GW v0.4.0.1`、3 图存 `tmp/v0401-selfcheck/` `0/0/0` 报错全绿。

### [DONE] T-GW-20261216-009 | [P0·决策#81 轻3A拂晓冲刺 Wave 2 压轴] FeiTuGameWorld v0.4.0.0：林川+Batch2换装 / UE5相机运动动画四件套 / 轻3A残阳去灰盒与地下室电影级重塑 / 打击感六件套 / 全端60+ FPS
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 23:27
- **dispatched_at**: 2026-12-16 23:27
- **completed_at**: 2026-12-16 23:59
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策81_GW_v0.4.0.0_轻3A全面精修与UE5手感及60帧达标.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.5.2` + `FTEngine v0.5.9.0` + `SharedAssets` Batch 2 四角色含 `hero_linchuan.glb` / `weapon_linchuan_machete.glb` / 冯老伯枯瘦版 已全线推仓就位，本项目 `GD-GW-LIGHT3A-081` & `ART-GW-LIGHT3A-081` 已收齐！严格按 `R1~R8` 与 `PM_Ops_GW` 4 条合流裁决交付 **`FeiTuGameWorld v0.4.0.0`**：① 热替换主角林川+半熔砍刀+陈姐/罗拓/冯老伯（守望位微含胸）彻底去光头占位；② 全装接入 `FTEngine v0.5.9.0` UE5 双预设（默认 `souls_weighty` `0ms` 热切 `tactical_lyra` + 5 态相机 + 25cm 台阶抗抖 + 主角专属 Two-Bone Foot IK / 群怪 0 CPU IK + `FeelTuningInspectorPanel` 0 B 剥离）；③ 残阳废土光影 + 4-Splat 去灰盒 + 1-DC 枯草/暖笼灯 + 20m 地下室彻底删粉色方块与死白锥改战术危险环/巨鼠红目/柔边非加色体积光与浮尘；④ 打击感六件套+8 类 WebAudio 音效+B05 提前砍刀；⑤ 地上地下互斥剔除+铁梯 1 DC+SceneKit 分桶合批+LOD1/2+1024/512 阴影+滞回 DRS，硬达标 **PC `DC<=75` / Pad `<=65` / Mobile `<=55` 全端 `>=60 FPS`**！全量单测+门禁+离线包 0-404+6 图目检，0 触碰中台/0 自行 Git；完工投递 `R-GW-20261216-009-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #81 轻 3A 拂晓冲刺 **`FeiTuGameWorld v0.4.0.0`** 五大支柱已全量完工并通过 109/109 单测、0 违规门禁、离线包 `0 B` 审计、双模式冒烟与 6 张全商资高清截图逐张目检 PASS（自评 **`92/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-009-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库 / 0 物理删除 / 0 自行 Git）：① **林川 + Batch 2 换装**：落盘 `assets.deps.json`，热替换 `hero_linchuan.glb`（主体 + 1024 面精细脸部 + 50 骨蒙皮哑光 `#B62822` `Socket_Cape` 彻底淘汰光头与红纸条）+ `weapon_linchuan_machete.glb` + `npc_chenjie.glb` / `npc_luotuo.glb` / `npc_feng_hunter.glb`（迁东村口晴日守望位 `(60.5,0,38.5)` 微含胸、停长巡逻），`--no-commercial` 零 404 完好；② **UE5 相机+运动+动画四件套**：新增 `Ue5FeelOrchestrator.js`（283L），默认 `souls_weighty` 支持 `0ms` 热切 `tactical_lyra` 并持久化 `SaveSystem`，接入 5 态 `CameraMode` / 25cm 台阶抗抖 / **仅主角 Two-Bone Foot IK**（群怪 `crowdCpuFootIkCount === 0`），开发态 `FTEditor` 挂载 `FeelTuningInspectorPanel`（`--release` 物理剥离 `0 B`）；③ **轻 3A 残阳去灰盒 + 20m 地下室重塑**：新增 `Light3aEnvironmentAndCullingHelper.js`（385L）并重写 `BasementArenaAndCustomAssetsRenderer.js`（496L），22° 残阳 + 线性暖尘雾 + `wasteland_dusk_battle` LUT + 拆灰饼露 4-Splat 地表 + 1-DC 枯草/暖笼灯；地下室删粉色方块/死白锥改柔边非加色体积光 + 72 浮尘 + 1-DC 铁梯 + 巨鼠红目 + 1-DC 战术危险环，**全 `src/render/` 严格零 `THREE.AdditiveBlending`**；④ **打击感六件套 + 8 音效 + B05 提前拿刀**：B05 提前拎半熔砍刀（`14/24`）+ B02 车床淬刃（`18/34` 熔铁橙刀光）、`0/45/75/180ms` 顿帧、单 `AudioContext <= 1` 8 类音效与零 `backdrop-filter`/零重叠熏黑 HUD；⑤ **三端 DC 硬达标**：超级合批 + 地上/地下互斥剔除 + LOD1 + `1024/512` 阴影 + 池化点光 `<=4/3/2` + 滞回 DRS，实测 **PC `68 DC`（地下室 `34 DC`）、Pad `57 DC`（重叠 `0 px²`）、Mobile `49 DC`**，109/109 单测、`gate` 0 违规（526 文件）、`bundle` 352 文件 PASS、纯静态服离线包 `0-404`、6 图存 `tmp/v0400-selfcheck/` 目检全绿；推荐中台 `FTEngine v0.5.9.0` + `FTCommonTools v0.1.5.2` 晋升 `[BATTLE_TESTED]`。

### [DONE] T-GW-20261216-002 | [P0·决策#77 Wave 3] FeiTuGameWorld v0.3.2.0：实装 FTEngine v0.5.7.0 废土科幻极简单主钮触屏 UI + v1.2 终极键位 + 自动防御/跳跃/草丛潜行并退役旧 6 钮壳
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 18:58
- **dispatched_at**: 2026-12-16 18:58
- **completed_at**: 2026-12-16 19:20
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策77_GW_v0.3.2.0_实装废土科幻触屏UI与v12全量输入.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.5.0` + `FTEngine v0.5.7.0` 已推仓、人类已审定废土科幻极简触屏 UI！按 `R1~R8` 一票否决交付 **`FeiTuGameWorld v0.3.2.0`**：退役旧 6 钮触屏壳与 `setTimeout` 垫片，接入 `TouchSingleButtonOverlay`（PC 0 误弹、`UI_MODAL`/`OPTICS_SCOPE` 自动隐让、`390×844` & `768×1024` 0 溢出）+ `TouchContextIntentResolver`（含地下室巨鼠 Boss 5 招可防/不可防白名单）+ `EnvironmentMobilityAssist`（自动跳跃/下落重击/草丛潜行）+ `v1.2` 键位（`<0.35s` 弹起喝药/`>=0.35s` 切药），全量 `npm test` + 5~6 图目检，零触碰中台与 `ArtDirection/`、零自行 Git；完工投递 `R-GW-20261216-002-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #77 Wave 3 **`FeiTuGameWorld v0.3.2.0`** 已全量完工并通过 104 项单测、合规门禁、离线包 `0 B` 审计、双模冒烟与 6 张三视口真机截图逐张目检（自评 **`91/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-002-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 物理删除/0 自行 Git）：① 彻底退役旧 6 钮壳（`#mobile-joystick-zone`/`#mobile-action-cluster`/`FloatingJoystickListener`/`bindTouchEdgeButton`/`setTimeout` 垫片），拆出 `DevEditorLazyLoader.js`（92L）守住全部核心模块 `<= 500L`，保留触屏态右缘精简 3 键（`械/镜/扫`，PC 零露出）并当场修净 Pad `768×1024` 罗盘与键盘卡叠压；② 全装接入 `FTEngine v0.5.7.0` `TouchSingleButtonOverlay`（PC `1280×800` 默认 `display:none` 0 误弹、`390×844` 竖屏单主钮 + `STIM` 药钮、`768×1024` Pad 强制 `tablet_dual_hand`、`UI_MODAL`/`OPTICS_SCOPE` 自动隐让、UE 指令台 `input.TouchOverlay`/`AutoGuard`/`AutoJump` 直连）；③ 新增零 GC `src/core/TouchAssistOrchestrator.js`（277L）直连 `TouchContextIntentResolver`（4 级 `smartContextAction` + 巨鼠 Boss 5 招可防/不可防公平白名单、精力消耗/破防硬直/手动 `GuardCounter` 窗）与 `EnvironmentMobilityAssist`（自动跳跃/下落重击/钢骨村 5 处草丛 `0.30×` 潜行降侦测与 `0ms` 退出）；④ 落实 `v1.2` 键位（`Z/C` & `←/→` 切武器零串扰、`R`/`STIM` `<0.35s` 弹起喝药 / `>=0.35s` 切药、`AIM_ZOOM` 望远镜滚轮变焦）；⑤ 验证：`npm test` **104/104 PASS**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（500 文件）/ 0 旧薄壳**、`bundle` **PASS（342 文件、`editor/docs/*.md === 0 B`）**、双模 `smoke` 全绿（`0 Err / 0 HTTP>=400 / 0px 溢出`）、`startGame.bat` 纯 CRLF 0 BOM、6 图存 `tmp/v0320-selfcheck/` 目检全绿；明确推荐中台 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]`**。

### [DONE] T-GW-20261216-001 | [P1·圆桌 M-20261216-TOUCH-SINGLE-BTN·纯.md零改码] 审评单主钮触屏操控(竖屏防误砍/底缘翻滚/Boss情境仲裁/自动防御公平边界)
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-16 00:12
- **dispatched_at**: 2026-12-16 00:12
- **completed_at**: 2026-12-16 00:16
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_圆桌M-20261216-TOUCH-SINGLE-BTN_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，版本号维持 `v0.3.1.0`，零触碰中台仓库：实查 `FeiTuGameWorld` `390×844` 触屏/魂系战斗与地下室巨鼠 Boss 代码，逐条回应 `PM-TOUCH-V11 #1~#6`，落盘 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`，零盘符、零自行 Git，完工投递 `R-GW-20261216-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 4 行 SWOT，版本号维持 `v0.3.1.0`，0 源码改动 / 0 触碰中台仓库 / 0 盘符 / 0 自行 Git，工单置 `[REVIEWING]`，已原子投递 `R-GW-20261216-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 45 行 1 页纸意见 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`：① 实查 `index.html:196-244`、`style.css:795-862`、`PlayerInputBootstrap.js:136,148,217-223` 及 `InputMappingContextStack.js:180-184`，实锤右区 6 钮拥挤/缺药瓶 DOM/缺 `pointerId` 隔离与 L0 `injectVirtualButton` 亚帧吞键真缺陷；② 逐条表态 `PM-TOUCH-V11 #1~#6`，拍板竖屏零灰区三态（`<220ms` Tap / `>=220ms` Charge / `>=14px` 推杆）+ 横屏/Pad 保 `0ms` + 主钮本体起手快划翻滚（`>=42px & (>=720px/s || <=140ms)`），补齐 `OPTICS_SCOPE (220)` 自动隐让，固化 `smartContextAction` 4 级优先级与 `autoGuardOnIdle` 对巨鼠 Boss 5 招可防/不可防白名单，并给出 GW 3 步净减约 `~120L` 最小接入与旧触屏壳退场清单。

### [DONE] T-GW-20261215-006 | [P0·决策#73] FeiTuGameWorld v0.3.1.0：全装实作「钢骨村 10 分钟真 MVP 魂系箱庭(20m 地下室真 3D 巨鼠 Boss)」+ 实装 FTEngine v0.5.5.0 & 1024 面 v3 3 NPC
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 18:22
- **dispatched_at**: 2026-12-15 18:22
- **completed_at**: 2026-12-15 18:46
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策73_GW_v0.3.1.0_10分钟真MVP箱庭与FTEngine_v0550全装实测.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.3.0` + `FTEngine v0.5.5.0` + 1024 面零破面 3 NPC + 普通变异鼠 & 地下室巨鼠 Boss 及 28 骨 5 动作已全部封版就绪！按 `GD-GW-SOULS-MVP-072` 与 `R1~R8` 一票否决交付 **`FeiTuGameWorld v0.3.1.0`**：1）实装东村口锁门→暖笼灯穿 `B05→B04(伏击鼠#1)→B02(弹簧钢砍刀+单向捷径)→B03(伏击鼠#2)→B01(1024面周村长30字交代)→20×20×5.8m 宽阔地下室真 3D 巨鼠 Boss 5 招搏杀→取钥匙返村口远眺 719 机甲伏笔`，前期锁纯人类单兵装备；2）拆 Phase M5 临时垫片、拆 `src/main.js` 远离 `600L`、接入 `PlayerInputComponent` 6 层栈 + `LayeredActionCombatComponent` 0ms 轻攻转蓄力 + `FTAT v2` + `ReleaseDevAndDocsAuditor` `0 B` 剥离；3）全量 `npm test` + 6 张实机图目检，零触碰中台仓与自行 Git；完工投递 `R-GW-20261215-006-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #73 **`FeiTuGameWorld v0.3.1.0`** 全量完工并经 99 项单测、双模无头冒烟、`ReleaseDevAndDocsAuditor` 与 6 张实机截图逐张目检 PASS（自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-006-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 物理删除/0 自行 Git）：① **钢骨村 10 分钟真 MVP 魂系箱庭闭环（`GD-GW-SOULS-MVP-072`）**：新增 `SteelboneSoulsMvpDirector.js`（366L）、`BasementRatBossSystem.js`（286L）与 `BasementArenaAndCustomAssetsRenderer.js`（378L），实装东门锁闭 `(84,0,26)` → 6 盏暖光笼灯单线穿屋（`B05` 撬棍/盐水瓶 `[R]` → `B04` 护腕/碎纸 #1/伏击鼠 #1 → `B02` 弹簧钢砍刀 `1/2` 切武器 + `SHORTCUT_EAST_GATE` 单向捷径 → `B03` 伏击鼠 #2 北窗偷袭 `1.5×`/磨刀石/碎纸 #2 → `B01` 1024 面周村长 27 字交代）→ **`20m×20m×5.8m` 宽阔地下室真 3D 巨鼠 Boss 5 招搏杀**（`HP 420 / P2 210 / 4 柱撞柱昏迷 / Tab 切胸头锁点 / 75 处决 / 掉钥匙`）→ 开东门远眺东北 719 基地与巨型机甲剪影；前期严格锁死纯人类装备（按 `M` 提示前往 719 获取）；② **`FTEngine v0.5.5.0` 全装拆垫片 + 1024 面 v3 3 NPC + 28 骨变异鼠**：拆除 Phase M5 `ftAnimPrevCacheKey` 与 `metricsAwareRenderer` 垫片直连引擎原生修复（`FT Statistics` 真报 `137 / 137 / 91.0k`、`15/16 OK`、`23/0/11 OK`）；`src/main.js` 拆至 `228L` 并新增 `PlayerInputBootstrap.js`（328L）接入 6 层无冲突 `PlayerInputComponent` + `LayeredActionCombatComponent`（`0ms` 轻攻转蓄力、0 额外纹理槽、`FTAT v2` 校验通过）；周村长/季墨/苏禾热切 1024 面零破面 v3 GLB（`NpcGpuVatFactory.js` 支持多原语保留原生 1024px 贴图 + `scaleIndependentRotationOnly` 驱动 3.77m 巨鼠 Boss 28 骨 5 动作，`--no-commercial` 零 404 兜底）；归档 `UnityStatsProfilerPanel.js` 至开发态 `*.ft-editor.dev.js`，`build-release` + `ReleaseDevAndDocsAuditor` 实证 `editor/docs/*.md === 0 B`；③ **验证与中台实战回报**：`npm test` **99/99 PASS（4.28s）**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（475 文件）**、双模式冒烟全部 `0 Err / 0 HTTP>=400 / 0px 溢出`、`startGame.bat` 纯 CRLF 无 BOM、6 张真机图存 `tmp/v0310-selfcheck/` 目检全绿；实测反馈 1 项引擎边界防呆（`FtPbrMaterialAdapter.js:177` 链入预挂 `StandardMaterialDitherInjector` 致 `uFtDitherOpacity` 重定义，GW 侧已改先 `FT_PBR` 后直绑解决）并表态支持 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`。

### [DONE] T-GW-20261215-005 | [P0·圆桌 M-20261215-ANIM-INPUT-DOCS·纯.md零改码] 审评魂系分层动作混合、FTAT v2、统一输入键位(消解右键/C冲突)与轻攻零延迟手感
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 17:02
- **dispatched_at**: 2026-12-15 17:02
- **completed_at**: 2026-12-15 17:06
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_圆桌M-20261215-ANIM-INPUT-DOCS_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，版本号维持 `v0.3.0.0`，零触碰中台仓库：重点拍板 `PM-ANIM-INPUT #1` PC `drag` 右键/`C` 键撞键分离与 `#4` 轻攻 0ms 零延迟手感，并逐条回应 `#1~#6`，落盘 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-动作输入与文档归仓-GW研发.md`，严禁自行 Git，完工投递 `R-GW-20261215-005-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W` 与 `Next Plan`，版本号维持 `v0.3.0.0`，0 代码改动 / 0 触碰中台仓库 / 0 自行 Git，工单已置 `[REVIEWING]`，已投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 48 行 1 页纸意见 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-动作输入与文档归仓-GW研发.md`：① 实查 `src/main.js:279-289` 与 `src/core/WindowInputGuard.js:85-98` 实锤 `RMB`/`C`/`Z`/`K` 3 处撞键，拍板 `CAMERA_DRAG_OVERLAY (150)` 隔离 `drag` 右键 + `OPTICS_SCOPE (220)` 隔离望远镜 `Z/F/LMB` + `Q/MMB` 无目标回正 + `1/2` 切武器零冲突终表；② 坚决否决“松手 `<280ms` 才出轻攻”，拍板 `PressImmediateWithChargeUpgrade`（按下 `0ms` 立即播轻攻起手，前摇 `220ms` 内按住无缝转 `ChargeLoop` 蓄力）+ 并行独立重击键（`Shift+LMB / K / RT`）双轨最优解；③ 核实 `FTAT v2` 0 新增纹理槽（守住 GW `15/16` 槽红线）与 `FtPbrMaterialAdapter.js:172` 复合缓存键强制协同、纯 JSON `ActionGraph` 100% 承接 10 分钟箱庭与后期 71 骨双肩炮机甲（建议补 `additiveChannels` 与零 GC 触屏 `injectVirtualAxis/Button`）；④ 逐条表态 `PM-ANIM-INPUT #1~#6` 并附 4 行 SWOT。

### [DONE] T-GW-20261215-003 | [P0·决策#70 Phase M5] FeiTuGameWorld v0.3.0.0：软归档退役 vendor/ 切三层零拷贝 + 零妥协实战磨练 FTEngine v0.5.3.0 全家桶
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:10
- **dispatched_at**: 2026-12-15 15:10
- **completed_at**: 2026-12-15 15:35
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策70_PhaseM5_GW_v0.3.0.0零拷贝与FTEngine3实战磨练.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.2.0` + `FTEngine v0.5.3.0` 已 M1~M4 封版！按 `SPEC-ENG-ROBUSTNESS-001` 首顺位 `R1~R8` 一票否决红线交付 **`FeiTuGameWorld v0.3.0.0`**：1）将 `vendor/FTEngine` & `vendor/FTCommonTools` 软归档 `.trash/`（0 物理删除），全仓 123 处引用 + `tools/anim-blend-editor.html` 切换 `@ft/engine/*` & `@ft/common/*` 真零拷贝 + `StaticDevServer virtualMounts/injectImportMap` + `FtWorkspaceLoader.mjs` + `WebBundlePackager --release`（`editor/ === 0 B`）+ `SourceCopyGuard --forbid-vendor-copy === 0`；2）零妥协真上屏实装 `FT_PBR` + 物理球体摄影机 v2.1 + GPU `AnimTexture`（50 骨人形 & 71 骨机甲 `float32` + `rigid_procedural` 免黄警）+ `FT Statistics` UE 指令台 + `FTEditor` 非发布态默认常驻（0 `--` 空壳）；3）全量 `npm test` + 5 张自检图亲眼目检 + 如实汇总任何引擎实战问题，严禁触碰中台仓与 `GameDesign/`；完工投递 `R-GW-20261215-003-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #70 Phase M5 `FeiTuGameWorld v0.3.0.0` 已全量完工并通过 `R1~R8` 审计与 6 张真机截图目检（自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-003-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库与 `GameDesign/` / 0 物理删除 / 0 自行 Git）：① **R1 零拷贝彻底落地**：将 `vendor/FTEngine`、`vendor/FTCommonTools`、`ft-engine.sync.json` 与 `tools/sync-*.mjs` 软归档至 `.trash/2026-12-15_v0300_retired_vendor_copies/`（保留离线 `vendor/three` & `vendor/jsm`）；全仓 37 文件 103 处导入切 `@ft/engine/*` & `@ft/common/*`；`index.html` & `tools/anim-blend-editor.html` 同步 importmap；`tools/dev-server.mjs` 直调 `VirtualMountAndImportMap.js` 挂载 `/@ft-engine` & `/@ft-common`；新增根目录 `package.json`（`FtWorkspaceLoader.mjs`，0 `node_modules`）与 `tools/build-release.mjs`（`WebBundlePackager.js` 打包 `tmp/dist-web-v0300-final`，313 文件 / 5.52MB）；`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（842 文件）/ 0 旧薄壳**，`bundle` 审计 **`editor/ === 0 B`、131 引用 0 悬空 PASS**；② **零妥协实战磨练 `FTEngine v0.5.3.0` 全家桶**：新增 `src/render/FtPbrAndAnimIntegration.js`（415L）与 `src/render/NpcGpuVatFactory.js`（142L），钢骨村/25 件 Synty 套件/角色/71 骨机甲全量 `FT_PBR` 真上屏（`convertedCount=94, activeTextureUnits=15<=16, interiorFloor=0.26`）；修复 `FtWorldPipelineBridge.js:820` 围墙 `seg.position` BLAS 漏洞并分流 `4.1 CAMERA_COLLISION` vs `4.2 CAMERA_DITHER`，`cam.DebugSphere 1` 门口球体可视化实拍 PASS；主角/全村 50 骨村民（迁入 `SharedBoneTexturePool` GPU VAT）/71 骨机甲（`auto→float32`）接入 `CharacterAnimationComponent`，非骨骼 Forma 刚体标注 `rigid_procedural`（实机 `stat anim`: **`20 / 0 / 11 · OK`** 零黄警）；`FeiTuEditorHost.ft-editor.dev.js` 默认常驻原生 `mountFtDevToolsDefault` + `FT Statistics`（**`98 / 98 / 70.3k`、0 `'--'` 空壳**、桌面 HUD 零叠压）；③ **验证与中台上报**：`npm test` **94/94 PASS（2.50s，含 `TC-V0300-01~05`）**、双模 4 轮官方 `smoke` 全绿（商资 `1280×800` FPS `40.6` DC `98` / `390×844` FPS `60.0` DC `78`；`--no-commercial` FPS `60.0/59.5` DC `80/63`，`0 Err / 0 HTTP>=400 / 0px 溢出`）、`startGame.bat` 933B 纯 CRLF 无 BOM、6 张真机图存 `tmp/v0300-selfcheck/` 逐张 `read_file` 目检 PASS，并如实在工单与回执中上报 3 项中台实战问题（`[P0]` `FtPbrMaterialAdapter.js:172` 遗漏 `prevCacheKey` 致 8槽/4槽 VAT 着色器缓存冲突崩溃、`[P1]` `FtStatisticsOverlay.js:312` 后效 Blit 后误报 `1 DC`、`[P2]` `mountFtDevToolsDefault.js:121` 抽屉展开未刷新 `pbrStatusEl`）。

### [DONE] T-GW-20261215-001 | [P0·圆桌 M-20261215-ARCH3·纯.md零改码] 评审 FTEngine 3.0 总案、球体摄影机 v2.0、FT_PBR/AnimTexture 真上屏与零拷贝退役 vendor/
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 13:00
- **completed_at**: 2026-12-15 13:05
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_圆桌M-20261215-ARCH3_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，产出 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`，版本号保持 `v0.2.10.0`，零触碰中台仓库，完工投递 `R-GW-20261215-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，版本号维持 `v0.2.10.0`，0 源码改动 / 0 触碰中台仓库 / 0 自行 Git，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 1 页纸评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`：① 实查 GW 全仓 `123` 处 `vendor/` 引用（`FTEngine` 90 + `FTCommonTools` 33）、根目录无 `package.json` 现状、双 HTML `importmap`（`index.html` + `tools/anim-blend-editor.html`）及 `dev-server.mjs`/`startGame.bat` 零拷贝切仓清单与独立克隆提示建议；② 预判 `convertSceneToFtPbr` 接入 25 件 Synty 套件 + 71 骨机甲 + 6 件自建 GLB 的 4 大暗坑（`forward=15/16` 槽位红线、多重 `onBeforeCompile` 冲突须原生内置宏、`InstancedMesh/vertexColors/DoubleSide/flipY=false` 与室内亮度底线、71 骨自阴影偏移），补提 5 条 `FT Statistics` 高频指令（`stat slots`/`r.Weather`/`r.InteriorFloor`/`world.Tp`/`anim.Inspect`/`asset.Slots`）；③ 明确 50 骨人形（含 14 CPU NPC 迁 GPU VAT）、71 骨机甲（支持 `<=128` 骨+GPU↔CPU IK/Ragdoll 零跳变）及非蒙皮四足蜘蛛 Forma（`rigid_procedural` 免误报黄警）接口需求，确认 `CAMERA-002 v2.0` 锁 `PM-ARCH3 #3` 后对 GW 零盲区并提醒机甲 `pivotHeight` 保持可配（`2.25m` 胸肩而非 `3.35m` 总高）；④ 逐条表态 `ARCH-3.0`、`CAMERA-002 v2.0` 与 `PM-ARCH3 #1~#6` 并附 4 行 SWOT。

### [DONE] T-GW-20261214-013 | [P0·圆桌 M-20261214-CAMERA-002·纯.md零改码] 评审 DESIGN-ENG-WORLD-CAMERA-002 v1.0（门洞/围栏实查 + 键鼠双模/锁敌切靶 + 猎头与Boss锁点 + 响应 PM #1~#4）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 21:25
- **completed_at**: 2026-12-14 21:29
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_圆桌M-20261214-CAMERA-002_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，产出 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`，版本号保持 `v0.2.10.0`，零触碰中台仓库与同轮 QA，完工投递 `R-GW-20261214-013-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，版本号维持 `v0.2.10.0`，0 源码改动 / 0 触碰中台与同轮 QA / 0 自行 Git，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-013-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 1 页纸评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`：① 带精确行号实查钢骨村 `B01~B05` 门洞（`2.4~4.0m`）/门槛（B03 破窗 `0.55m`）/室内瘦柱与 9 段围栏，实锤 `FtWorldPipelineBridge.js:820` 误读 `seg.transform?.position` 致围栏 BLAS 堆于 `(0,0,0)`，给出 25 件 Synty 废土套件 `CAMERA_COLLISION`（6 件厚重体）vs `CAMERA_DITHER`（19 件细杆/路障/家具/枯树）精确归类；② 提出 PC 默认 `'drag'` + `Alt` 切 `'pointer_lock'`（`Esc`/`FTEditor [F1]`/弹窗/失焦自动退出+`120px` 钳制）、`[Q]`/中键统一锁敌与回正、`[Tab]`/`Shift+[Tab]` 确定性切靶（不抢滚轮缩放）及“微抖死区忽略+轻量俯仰微窥+超阈值切靶”微动语义；③ 明确四足蜘蛛猎头（`2001`, `h≈1.45m`）用单胸腹主锁点（`y=1.30m`）配合绕背，超矮小怪依赖抬升防遮挡，未来 `3.5~6.5m` 大型机甲 Boss 在 `C.1` 预留可选 `lockPoints[]` 多部位切点；④ 全面赞同 `DESIGN-ENG-WORLD-CAMERA-002 v1.0` 及 `PM #1~#4` 并附 GW 边界补强与 4 行 SWOT。

### [DONE] T-GW-20261214-011 | [P0·决策#68 Wave 2·双轨大升级] FeiTuGameWorld v0.2.10.0：sync 同步 FTEngine v0.4.3.0 拆垫片 + 06 正典全村 NPC 槽位统一 + 接入 25 件 Synty 废土试用场景套件
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 19:38
- **completed_at**: 2026-12-14 19:56
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_v0.2.10.0_同步v0430与正典NPC统一及Synty废土场景套件接入.md`
- **detail**: 详见独立工单 `ticket_file`（`sync-ft-engine` 升 `FTEngine v0.4.3.0` 拆垫片 + 按 `06` 正典志统一周村长/季墨/苏禾/刘婶等全村 NPC ID 零串名 + 通过逻辑 `slot_id` 映射表接入 `SharedAssets/glb/synty-scene-kit/` 25 件精选 Synty 废土成品并守住 `--no-commercial` 回退 + 5 图自检目检，严禁触碰中台仓库与商业二进制进 Git、零自行 Git；完工投递 `R-GW-20261214-011-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 已完工并全量自检通过（`v0.2.10.0`，按纪律第 24 条 85 分反通胀基准自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-011-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 商业二进制进 Git/0 残留进程/0 自行 Git）：① 官方 `sync-ft-engine` 同步 `FTEngine v0.4.3.0`（36 模块 330 文件，`--check` 退出码 `0`），拆除 `v0.2.9.0` 游戏侧手写 GPU 计时/反侧墙/顶板地底后置覆写垫片，直连原生 `GpuTimerQueryRing`、`RenderDebugInspectorPanel`（0 KB 剥离）、`CameraSpringArm`+`SoulsCameraRig` 与 PC `MSAA 4x + EdgeLuma FXAA`，双口同步 `FtProfiler v2`（`gpu.source='timer_query'`，PC 试玩默认可玩视口 `93.3%`）；② 对齐《06-钢骨村核心NPC正典人物志》统一 8 位核心正典 `slot_id`（`npc_zhou_village_chief`/`npc_jimo_archivist`/`npc_suhe_engraver`/`npc_chenjie`/`npc_feng_hunter`/`npc_liushen`/`npc_luotuo`/`npc_wanglei`），周村长/季墨/苏禾严格独立零串名，补齐常驻长辈药剂师刘婶于 B04 晒药坪西侧（距北门洞 >3.2m 零挡路，全村常驻 11 / 抵达 14 位），兼容旧别称解析；③ 新增解耦真源 `src/config/assetSlotManifest.js`（256L）与零硬编码商业路径的 `src/render/SyntySceneKitMount.js`（315L），25/25 件 Synty 废土场景套件全部真实加载（`loadedTemplateCount=25, mountedCommercialInstances=48, sharedAtlasLoaded=true`，`flipY=false`/`SRGBColorSpace`/`roughness=0.84`/`AF=8x/4x`）并铺装钢骨村与村外 4 区块，`--no-commercial` 零 404 自动合批为单 `1 DC` 轮廓体（DC `80`）。验证：`node --check` 12/12、`node --test` **89/89 PASS（2.61s，含新增 `TC-V02100-01~04`）**、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` **0 违规（728 文件）/ 0 旧薄壳**、`ReleaseBundleAuditor` 0 KB 剥离、`startGame.bat` 纯 CRLF 无 BOM、双模式×双视口 4 轮显存 **`+0/+0`** 冒烟全绿（0 报错/0 404/`0px` 溢出）、7 张真机截图存 `tmp/v02100-selfcheck/` 逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261214-003 | [P0·决策#64 夜班全员会诊 Round 3·纯文档只读实测] M-20261214-AUDIT-R3：GW v0.2.8.1 直连 FTEngine v0.3.4.0 终审收敛复查
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:34
- **completed_at**: 2026-12-14 00:38
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_夜班引擎会诊R3意见_M-20261214-AUDIT-R3.md`
- **detail**: 详见独立工单 `ticket_file`（夜班多轮收敛 Round 3 Step A！严格纯 `.md` 零改码、零 `sync` 写盘、零触碰中台、零自行 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/夜班会诊R3意见-GW研发.md`：冷静复查 `GW v0.2.8.1` 直连 `FTEngine v0.3.4.0` + `FTCommonTools v0.0.1.42` 是否还存在任何隐性瑕疵并表态 R3 收尾方案，按 85 分基准自评投递 `R-GW-20261214-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 只读复查已完工并落盘终审意见（`90/100`，`0/0/0` 真正收敛，详报见 `ticket_file`）。

### [DONE] T-GW-20261214-004 | [P0·决策#64 夜班 Round 3 Step C 终验封版] FeiTuGameWorld v0.2.8.2：轻量同步 FTEngine v0.3.5.0 最终收官版并实机确认 0/0/0 零回归
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:55
- **completed_at**: 2026-12-14 00:59
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.2_轻量同步FTEngine_v0.3.5.0终验000封版.md`
- **detail**: 详见独立工单 `ticket_file`（夜班 Round 3 Step C 最终轻验封版！中台已封版 `FTEngine v0.3.5.0` `14c9503` `0/0/0` 且顶层 PM 初验 PASS。请同步 `0.3.5.0` 确认 `--check=0` 与 0 断链、升版 `v0.2.8.2`、复跑 `node --test` / `gate` / `0 KB` / 2 张极速真机图目检，确认零回归 `0 P0 / 0 P1 / 0 P2`，零触碰中台与自行 Git，投递 `R-GW-20261214-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #64 Round 3 Step C `FeiTuGameWorld v0.2.8.2` 已极速轻量完工并全绿终验封版（85 分反通胀自评 **`91/100`** 含 `W1` 与 `Next Plan`；**`FTEngine v0.3.5.0` 实战新缺陷：`0 P0 / 0 P1 / 0 P2`**；已置工单 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 自行 Git）：① 官方 `sync-ft-engine` 同步 `FTEngine v0.3.5.0`（`14c9503`，34 模块 315 文件，`--check` 退出码 `0` 零漂移），全仓 `72/72` 导入 `BROKEN=0`（零业务改动兼容 `R3-DEF-01`）；② 升版 `v0.2.8.2`（`main.js`/`index.html`/`README.md`/`startGame.bat` 纯 CRLF 无 BOM），真机逐项验通 `R3-DEF-02..05`（钢骨村 & 白河 `activeLutSource=shared_assets_ktx2`、`BoxScan` 脉冲 `drawCalls=1`→收环自动隐匿 `currentRadius=0, drawCalls=0`、白河懒挂载水体原生漂移对齐 `[50,0.06,36]`）；③ `node --check` 35/35、`node --test` **79/79 PASS（1.58s，含 `ReleaseBundleAuditor` 0 违规 / 0 KB 编辑器剥离）**、`gate --check-legacy-shims` **0 违规（706 文件）/ 0 旧薄壳**、双模式 `smoke` 4 轮显存 **`+0/+0`**（0 报错 / 0 404 / `0px` 溢出）、2 张真机图存 `tmp/v0282-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261214-005 | [P1·决策#65 遗留未决全清] FeiTuGameWorld v0.2.8.3：补齐 Batch 3 空间音频混响(E-06) + AssetManager/I18n 收口(E-11) + FtProfiler DC 口径合一
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-14 08:04
- **completed_at**: 2026-12-14 08:11
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策65_v0.2.8.3_补齐Batch3空间音频AssetManager与Profiler口径合一.md`
- **detail**: 详见独立工单 `ticket_file`（决策 #65 试玩与开发分工并行 · 遗留未决全清！严守零触碰中台、`SPEC-ENG-KISS-001 <=600L`、0 物理删除与 0 自行 Git：① `E-06` 同步 `audio` 域并将既有单 `AudioContext` 注入 `SpatialAudioEngine`+`DopplerAndReverbBus`（4 区混响+Ducking、全局 `AudioContext<=1`）；② `E-11` 接入 `core/AssetManager.js` 统一托管加载引用计数并补齐 `LocalizationManager` HUD/菜单/罗盘词表；③ 将 `ThreePostProcessComposer` `lastRender.totalDrawCalls`/`sceneDrawCalls` 透传至 `FtProfiler.recordFrame` 统一 `smoke` 与 HUD 口径；④ 升版 `v0.2.8.3`，补单测、过 `sync --check=0`/`node --test`/`gate`/`0 KB`/双模式 4 轮 `+0/+0`/2 张真机图目检，投递 `R-GW-20261214-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #65 `FeiTuGameWorld v0.2.8.3` 遗留未决全清已 100% 完工并全绿验证（85 分反通胀自评 **`91/100`** 含 `W1~W2` 与 `Next Plan`，工单已置 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 自行 Git / 全新增改模块严守 `<=600L`）：① `E-06` `WastelandAudioController.js`（496L）将既有 `WebAudioMixer` 唯一 `AudioContext` 共享注入 `SpatialAudioEngine` + `DopplerAndReverbBus`（单测与真机验证全局 `AudioContext <= 1`、`ownsSeparateSpatialContext=false`），实现 4 区混响 `~0.35s` 平滑切换（室外荒原 / B01 掩体混凝土 / B02 铁皮棚 / B05 高台风声）+ 对话/剧情 Ducking + 爆桶/敌吼 3D 距离衰减，无手势前静默 0 报错；② `E-11` `SharedVillageAssetLoader.js`（520L）接入 `core/AssetManager.js` 统一托管引用计数与并发防重（真机实测 `totalLoadRequests=60, dedupedRequestCount=4, actualLoaderInvocations=56, failedCount=0`，`--no-commercial` 零 404）；`WastelandSystemsBridge.js`（408L）补齐 `LocalizationManager` 6 命名空间（`hud`/`compass`/`menu`/`savePanel`/`signs`/`combat`）`zh-CN` 全量 + `en-US` 核心词表与 `translateSafe()` 0 `undefined`（SDF 预热 `109/109` 字形）；③ `FtProfiler` DC 口径合一：`FtV0330EffectsSubsystem.js`（492L）+ `FtWorldPipelineBridge.js` 实时透传 `totalDrawCalls / sceneTriangles` 至 `FtProfiler`，真机与 `smoke` 报告均由旧误报 `1/2` 统一为真实 **`78 / 45546`**（`1280×800`）与 **`60 / 37017`**（`390×844`），与 HUD 100% 一致；④ 升版 `v0.2.8.3`（`startGame.bat` 纯 CRLF 无 BOM），`node --check` 35/35、`node --test` **80/80 PASS（含 `TC-V0283-01` & `ReleaseBundleAuditor` 0 KB 剥离）**、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` **0 违规（709 文件）/ 0 旧薄壳**、双模式 `smoke` 4 轮显存 **`+0/+0`**（0 报错 / `0px` 溢出）、2 张真机图存 `tmp/v0283-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261214-007 | [P1·圆桌评审 M-20261214-GRAPHICS-JOBS·纯文档零改码] 从动作版大世界研发视角审评 FTGraphics 与 WorkerJobSystem 零拷贝设计案
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-14 16:06
- **completed_at**: 2026-12-14 16:10
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_圆桌评审M-20261214-GRAPHICS-JOBS_GW研发意见.md`
- **detail**: 详见独立工单 `ticket_file`（圆桌 `M-20261214-GRAPHICS-JOBS` 严格纯 `.md` 只读评审、零代码改动、零 `sync` 写盘、版本号维持 `v0.2.8.3`、零自行 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/圆桌意见-FTGraphics与WorkerJobs-GW研发.md`：审评 `FTGraphics` 5 行直连契约与 `WorkerJobSystem` 零拷贝并行热点，表态 `PM #1~#6` 并附 4 行 SWOT，投递 `R-GW-20261214-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 只读圆桌评审已完工，落盘 35 行精炼意见 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/圆桌意见-FTGraphics与WorkerJobs-GW研发.md`（85 分反通胀自评 **`90/100`** 含 `W` 与 `Next Plan`，0 代码改动 / 0 `sync` 写盘 / 版本维持 `v0.2.8.3` / 0 触碰中台 / 0 自行 Git，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：① 全面赞同两份设计案与 `PM #1~#6`（逐项表态并建议 `GW` 于 Wave 3 一次性平滑直连）；② 对照 `GW v0.2.8.3` 实码提出 `createFTGraphics` 5 项必补契约（同步首帧/单测懒绑、内生 `totalDrawCalls/sceneTriangles` 直写 `FtProfiler`、失上下文单次幂等广播、`suspendResource/resumeResource` 0-VRAM 休眠、`passTextureUnits<=16` 与三参漂移单口同步）及 Phase G-B 4 条零回归红线；③ 排定 `WorkerJobSystem` 零拷贝在 `GW` 真实收益顺序（`P0-1` KTX2/海面解码 > `P1-3` 9 区块 BVH/`64³`云噪 > `P0-2` 青岩群战 FlowField，`<0.1ms` 留主线程），并提出纯逻辑坐标求解、`originShiftEpoch+generationId` 过期包必先归还 Buffer 再丢弃与连爆 `dirtyRect` 合批 3 条避坑条款及 4 行 SWOT。

### [DONE] T-GW-20261214-008 | [P0·决策#67] FeiTuGameWorld v0.2.9.0：人类 PC 试玩 13 项实机反馈全面修复与体验打磨（Editor+Unity Statistics / 屋顶常驻 / 云与远景高清 / NPC 0 残影 / 摄影机 4 项 / 魂系 Space 冲刺翻滚+F 跳跃 / 真机甲 GLB）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 16:28
- **completed_at**: 2026-12-14 16:58
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策67_v0.2.9.0_人类PC试玩13项反馈全面修复与体验打磨.md`
- **detail**: 详见独立工单 `ticket_file`（决策 #67 人类主理人 `gamebox1` PC 试玩 13 项反馈全面修复！严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `vendor/FTEngine/`，严守发行包 `0 KB` 编辑器剥离、`SPEC-ENG-KISS-001 <=600L` 与 0 自行 Git：① PC 试玩默认自动显示 `FTEditor`（保留 `>=80%` 可玩视口+渲染实时开关）与 Unity Statistics 风格 `FtProfiler`（CPU 分域/GPU 耗时/DC/Tris/VRAM/Heap/DRS，零每帧 DOM）；② `B01~B05` 屋顶永不消失+纳入 BLAS、PC 云噪升 `64³` 柔化去块、PC 默认画质升 `HIGH 1.0x`+物理分辨率 RT+全贴图 AF `8x`+清透远景去糊、太阳阴影纹素对齐与 NPC 材质/帧同步排查根治残影；③ 相机 `near=0.15/probeRadius=0.22<0.45` 根治面靠墙贴墙、B01~B05 室内贴顶不卡屋顶、步行枢轴降 `1.24m` 胸肩防盯头顶+地面防穿地底；④ 长按 `Space`+方向冲刺 / 单击 `Space`+方向翻滚 / `F` 键跳跃（完整物理+动画）；⑤ 机甲替换为真 `SM_Veh_Mech_01_Recon.lod1.glb` 告别三方块！升版 `v0.2.9.0`，补专项单测 + 7 张真机实拍目检后投递 `R-GW-20261214-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #67 `FeiTuGameWorld v0.2.9.0` 人类 PC 试玩五大模块 13 项反馈已 100% 实装并通过全量门禁与 7 张高清实拍逐张目检（85 分反通胀自评 **`91/100`** 含 `W1~W2` 与 `Next Plan`，工单置 `[REVIEWING]` 并已投递 `R-GW-20261214-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `vendor/FTEngine/` / 0 物理删除 / 0 自行 Git / 0 残留进程）：① **模块 A**：PC 本地开发态默认懒加载 `FeiTuPlaytestDock.ft-editor.dev.js`（330L，可玩视口占比 **`93.3% >= 80%`**，集成 10 项渲染实时开关 + 一键展开 3D 工作台 + `F1` 折叠，`?editor=0`/`?clean=1` 可关，发包严格 `0 KB` 剥离）与零每帧 DOM 分配 `UnityStatsProfilerPanel.js`（455L，`F3` 显隐，CPU 分域 / 异步 WebGL2 GPU Timer / DC / Tris / VRAM / Heap / DRS）；② **模块 B**：`B01~B05` 屋顶永久常驻可见并全入 32B BLAS；PC 默认 `HIGH 1.0x` + `64³` 2-Tap 柔化云（`48×24` 穹顶）+ 物理像素 RT（实测 `1280×800@1.5x → 1920×1200`）+ 全贴图 AF `8x` + 清透雾 `0.0032`；太阳阴影正交纹素对齐（Texel Snapping）+ NPC `SkinnedMesh` 强制 `depthWrite=true/transparent=false/frustumCulled=false` + 帧末相机矩阵同步，连续 3 帧快转目检 NPC 0 残影；③ **模块 C**：新增纯数学零 GC `CameraComfortGuard.js`（237L），`near=0.15m / probeRadius=0.22m < 0.45m` + 面靠墙反侧防误缩臂（实测 `z=59.55` 贴墙 `dist=5.0m`）、B01~B05 室内天花板夹紧（B01 `camY=3.477 < 3.6m`）、胸肩低枢轴 `1.24m` + 近距俯角柔和收敛、地面硬底线（仰视拉远 `camY=0.35m` 不穿地）；④ **模块 D**：魂系 `Space` 长按 `>=220ms` 冲刺（`7.4 m/s` + `anim_sprint_forward.glb`）/ 短按 `<220ms` 方向翻滚 / `F` 键跳跃（`vy=6.2m/s`, 实拍腾空 `0.95m` + `Jump` 动作，望远镜态零冲突）；⑤ **模块 E**：机甲替换为真 71 骨 `SM_Veh_Mech_01_Recon.lod1.glb`（经 `cloneSkinnedHierarchy` 正确重绑骨架 + 战备双臂下垂姿态 + 3.35m 贴地 + IGN Dither，彻底告别三方块）。验证：`node --check` 38/38、`node --test` **85/85 PASS**（含 `TC-V0290-01..05` & `ReleaseBundleAuditor` 0 KB 剥离）、`gate --check-legacy-shims` **0 违规（719 文件）/ 0 旧薄壳**、双模式 4 轮 `smoke` 全绿（显存 **`+0/+0`**、`ConsoleErr=0`、`PageErr=0`、`HTTP>=400=0`、`0px` 溢出）、`startGame.bat` 848B 纯 CRLF 无 BOM、`vendor/FTEngine` 0 改动（注：上游 `../FTEngine` 正并行跑决策 #66 `v0.4.1.0` WIP）、7 张高清实拍存 `tmp/v0290-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261215-005 | v0.3.0.0 极速定向热修：一次性清零 SP-32（F1 双重翻转）与 SP-33（离线包本地静态服 404）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:52
- **completed_at**: 2026-12-15 15:55
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策70_v0.3.0.0_热修SP32与SP33.md`
- **detail**: QA R1 终验（T-GW-20261215-004）实锤 2 项本仓 5 分钟可根治 P1（详见 ticket_file）：① SP-32：src/main.js:504-513 与引擎 mountFtDevToolsDefault.js:136-142 双重监听 F1 致键盘按 F1 同帧翻转失效——请去重 F1 监听（dev-resident 态交由 mountFtDevToolsDefault 唯一接管，仅保留 preventDefault，且不破坏 ?ftEditor=1 工作台）；② SP-33：build-release.mjs 产出的离线包在本地静态服打开时因 isLocalDevHost 发 1 条 HTTP 404（FeiTuEditorHost.ft-editor.dev.js）——请在 build-release.mjs 注入 window.__FT_RELEASE_BUNDLE__ = true 并在 src/main.js 识别后彻底跳过 dev editor 动态加载；③ 顺手清理 FeiTuEditorHost.ft-editor.dev.js:3 旧 vendor 注释。补回归单测、复跑 npm test + gate --forbid-vendor-copy + 纯静态服离线包 0-404 与真键盘 F1 往返实测后，投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/GameDesign/自行 Git，严守 src/main.js <= 600L）！
- **reply**: ✅ 已 5 分钟极速一次清零 `SP-32`、`SP-33` 与旧注释（自评 **`90/100`**，工单已置 `[REVIEWING]`，已投递 `R-GW-20261215-005-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `GameDesign/` / 0 物理删除 / 0 自行 Git，`src/main.js` 595L `<= 600L`）：① `SP-32` 去除 `src/main.js` 已挂载态重复 `devEditorHandle.toggle()`（仅保留 `preventDefault()` 与未挂载态按需拉起），真实 CDP 键盘 `F1` 实测 `dev-resident` `false→true→false` 与 `?ftEditor=1` 工作台 `true→false` 均一次 PASS；② `SP-33` `tools/build-release.mjs` 向离线包 `index.html` 注入 `window.__FT_RELEASE_BUNDLE__ = true;` 且 `src/main.js` 双保险识别 `__FT_RELEASE_BUNDLE__` / `./_ft_engine/` 彻底短路 dev editor 加载，重打 `tmp/dist-web-v0300-sp33`（`bundle` ✅ PASS，`editor/ === 0 B`），纯静态本地服 `127.0.0.1:5276` 打开并按 `F1` 实测 **`0 ConsoleErr / 0 PageErr / 0 HTTP 404`**；③ 清理 `FeiTuEditorHost.ft-editor.dev.js:3` 旧 `vendor/FTEngine/editor/*` 注释，补 `TC-V0300-06` 回归单测，`npm test` **95/95 PASS**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（842 文件）**，2 张验证图存 `tmp/v0300-hotfix/` 逐张目检 PASS。

### [DONE] T-GW-20261215-008 | v0.3.1.0 极速定向热修：一次性清零 SP-35（B04 旧蟑螂）、SP-36（开东门机甲误导文案）与 SP-37（下梯铁梯挡屏）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 19:05
- **completed_at**: 2026-12-15 19:11
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策73_v0.3.1.0_热修SP35至SP37.md`
- **detail**: QA R1 终验（T-GW-20261215-007）实锤 3 项本仓 5 分钟可根治的高体感 P1（详见 ticket_file）：① SP-35：souls_10min 模式下清退/不刷新 B04 原有 4 只旧辐射蟑螂，让伏击变异鼠 #1 独享 B04 1v1 舞台（兼顾既有单测零回归）；② SP-36：修复 src/ui/ApocalypseHudController.js:390-391，souls_10min 且 !isMechPilotAllowed() 时无论东门是否开启固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」，严禁出现「按 M 切换东风-07」；③ SP-37：将地下室北侧铁梯靠北墙偏左安置（如 x=46.2, z=62.15 避开中轴相机）并入 CAMERA_DITHER，下梯落点前移至 (50,-6,65.8) 面朝巨鼠 Boss，确保下梯第 1 帧 100% 无遮挡直面巨鼠；④ 顺手提质 SP-38（初始徒手态隐藏手部双械，拾撬棍/砍刀后显式挂出）。补回归单测、复跑 npm test + gate --forbid-vendor-copy + 拍 3 张同位图存 tmp/v0310-hotfix/ 逐张目检后投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/GameDesign/自行 Git）！
- **reply**: ✅ 5 分钟极速定向热修一次清零 `SP-35 / SP-36 / SP-37 / SP-38`（自评 **`93/100`** 含 4 行 SWOT，工单已置 `[REVIEWING]`，已投递 `R-GW-20261215-008-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `GameDesign/` / 0 物理删除 / 0 自行 Git）：① `SP-35` `WastelandCombatSimulation.js` 在 `souls_10min` 模式下跳过刷新 B04 诊所 4 只旧辐射蟑螂（`sandbox` 零回归），实机 `roachCount===0`、`RigidProc` 由 `11→7`，伏击鼠 #1 独享 1v1 舞台；② `SP-36` `isMechPilotAllowed()` 接入 `soulsMvpDirector.checkMechPilotGate()` 且 `ApocalypseHudController.js` 在 `souls_10min && !isMechPilotAllowed()` 下无论东门是否开启固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」；③ `SP-37` `BasementRatBossSystem.js` 将北侧铁梯偏西靠墙 `(46.2,-6,62.15)`、`BasementArenaAndCustomAssetsRenderer.js` 纳入 `CAMERA_DITHER`、下梯落点前移 `(50,-6,65.8)` 且监听 `'basementEntered'` 第 1 帧相机正对巨鼠 Boss `(50,-6,75)`，实拍 100% 无遮挡；④ `SP-38` `WastelandSceneRenderer.js` 徒手隐藏手部双械（`handRVis=false, handLVis=false`），拾撬棍/砍刀后显式挂出对应武器。验证：新增 `TC-V0310-05`，`npm test` **100/100 PASS（4.44s）**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（475 文件）**、3 张同位验证图存 `tmp/v0310-hotfix/`（`0 Err / 0 HTTP>=400`）逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261216-005 | v0.3.2.0 3 分钟纯 CSS 极速热修：清零 SP-41（Pad 顶部罗盘叠任务卡）与 SP-42（宽屏触屏压状态卡/Boss 血条）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 19:33
- **completed_at**: 2026-12-16 19:36
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策77_v0.3.2.0_热修SP41与SP42.md`
- **detail**: QA R1 三视口终验（T-GW-20261216-004）仅检出 2 项本仓纯 style.css 排版 P1（详见 ticket_file）：① SP-41：Pad 768×1024 ?touchSim=1 下 #hud-objective-compass (top:188px) 与左上任务卡重叠 70.0×16.8px，请调至 top:214px（并顺移区域横幅）令 DOM 重叠面积 === 0；② SP-42：宽屏 1280×800 触屏态 [data-touch-overlay-visible="true"] 下 STIM+单主钮压死右下状态卡且底缘 EVADE 压 Boss 血条底沿，请用纯 CSS 让宽屏触屏态右下状态卡让位（兼顾有/无 body.ft-devtools-active 均零叠压）并将 Boss 血条抬升至 bottom:74px（距 EVADE >=10px），确保 PC 默认态与 390×844 零回归。补回归断言、复跑 npm test + gate + 2 张同位图（存 tmp/v0320-hotfix/ 并打印 DOM 重叠 === 0）逐张目检后投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/ArtDirection/自行 Git）！
- **reply**: ✅ 3 分钟纯 CSS 极速热修一次清零 `SP-41` 与 `SP-42`（自评 **`94/100`** 含 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-005-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，仅改 `style.css` 与单测，0 触碰中台与 `ArtDirection/` / 0 物理删除 / 0 自行 Git）：① `SP-41` `style.css` Pad 媒体查询将 `.objective-compass` 下移至 `top: 214px`、`.region-banner` 顺移至 `280px`，实机 `768×1024 ?touchSim=1` 实测 `compass.top - prologue.bottom = +9.22px >= 8px`，全部 6 组 DOM 重叠面积 **`0 px²`**；② `SP-42` `style.css` 为宽屏触屏激活态（`[data-touch-overlay-visible="true"]`）增配 `body.ft-devtools-active` 下 `.economy-panel` 让位至左侧任务卡下方（`top: 230px; left: 16px; width: 316px`）与工具条下移至 `FT Statistics` 下方（非开发态稳居右上），并将 Boss 血条抬升至 `bottom: 74px`（实测 `dodge.top - boss.bottom = +32px >= 10px`），有/无开发态 17 组 DOM 重叠面积全部 **`0 px²`**；③ 补齐 `TC-V0320-05` 回归断言，`npm test` **105/105 PASS**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（500 文件）**、2 张同位图存 `tmp/v0320-hotfix/`（`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`）逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261217-002 | 决策#81 v0.4.0.0 极速定向热修：一次清零 SP-43~47（真4-Splat/暖枯草铁笼灯 / 全动线DC<=75&VRAM<=95MB / 地下室Luma&红目 / PC 0px²重叠 / 斜坡FootIK）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-17 00:18
- **completed_at**: 2026-12-17 00:46
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-17_决策81_v0.4.0.0_热修SP43至SP47轻3A质感与预算清零.md`
- **detail**: QA R1 终验（T-GW-20261217-001，PM 终评 94/100）确认中台 FTEngine v0.5.9.0 / FTCommonTools v0.1.5.2 0 缺陷，但实锤 5 项本仓 P1（详见 ticket_file，严禁触碰中台/物理删除/硬件 AdditiveBlending/自行 Git）：① SP-43：0,0 地面接入真 4-Splat 或高质感焦土 PBR 贴图告别素棕板，真正挂载已下载的 wasteland_dry_grass_tuft.glb（关 receiveShadow+上扬法线暖枯黄告别黑 V 尖刺）与 steelbone_cage_lamp.glb 铁笼灯；② SP-44：替换/压缩 4096 PNG + 两张 2048 WebP + 冗余 1024 贴图（含纯色披风）将全动线 VRAM 压至 <=95MB（靶标 <=85MB），合并 0,0 区块剩余 forma_main 与村内散件将 PC 全动线（含 B05/B02/B04/广场）压至 <=75 DC（严格避开动态门/屋顶/交互箱/铁梯），顺清 SP-49；③ SP-45：提亮 20m 地下室至 avgLuma∈[0.24,0.36] & sidesLuma>=0.20（4柱钢箍工字梁清晰可读）并放大外推巨鼠猩红双目（红招 emissive>=5.0）；④ SP-46：桌面态 .region-banner top 下移 12~14px 令 PC/Pad/Mobile 三视口重叠面积全部 === 0 px²；⑤ SP-47：修复 Ue5FeelOrchestrator.js:229 B05 西斜坡采样令主角 Foot IK 输出真实非零贴坡偏移（保持 crowdCpuFootIkCount===0）。补回归单测、跑全量 npm test / gate / build-release / 双模 4 轮 smoke + 5 张同位图存 tmp/v0400-hotfix/ 逐张目检后投递 R-GW-20261217-002-DEV！
- **reply**: ✅ 决策 #81 `v0.4.0.0` 热修一次清零 `SP-43 ~ SP-47` + 顺清 `SP-49`（自评 **`95/100`** 含 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-002-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `SharedAssets`/0 物理删除/0 硬件 `AdditiveBlending`/0 自行 Git）：① `SP-43` 新增 `WastelandGroundTextureFactory.js` 挂 512² 无缝焦土 PBR 贴图与世界坐标 4-Splat 宏调变（`groundHasPbrMap=true`），`Light3aEnvironmentAndCullingHelper.js` 实装 `upgradeFromSharedVillageAssets()` 真挂载 `wasteland_dry_grass_tuft.glb`（`receiveShadow=false`+上扬法线暖枯黄零黑尖刺）与 `steelbone_cage_lamp.glb`；② `SP-44/49` 新增 `TextureVramBudgetHelper.js` 彻底淘汰 4096 PNG / 2048 WebP / 披风纯色图与低模冗余副图并共享 50 骨/28 骨 GPU VAT 池，全动线 `FT Statistics VRAM` 降至 **广场 `78.3MB` / B05 `81.8MB` / B02 `86.0MB` / 地下室 `89.8MB`（全线 `<=95MB`，室外 `<=85MB`）**；合并 0,0 纯静态 Synty/Forma/篝火焰火（严避动态门/屋顶/交互箱/铁梯）并合并无商资主角躯干头帽（`SP-49`），实测 **`FT Statistics DC`：广场 `61` / B05 望外 `64` / B02 `73` / B04 `62` / 东村口 `63` / 地下室 `30~31`（全线 `<=75`）、Pad `46 <= 65`、Mobile `40 <= 55`**；③ `SP-45` 地下室专属 `basementHemiLight` + 墙柱钢箍提亮实拍像素 **`avgLuma = 0.2870 / 0.2812 ∈ [0.24, 0.36]`、`sidesLuma = 0.2286 >= 0.20`**，巨鼠猩红双目配非加色软光晕（常态 `3.4` / 红招 `5.6`）正侧清晰可辨；④ `SP-46` `style.css` 桌面 `.region-banner` 下移至 `84px`、`.narrative-subtitle` 移至 `128px`，**PC `1280×800` / Pad `768×1024` / Mobile `390×844` 三视口重叠严格 `0 px²`**；⑤ `SP-47` 修正 `Ue5FeelOrchestrator.js` 真实字段映射（`pelvisDropY / leftFoot.deltaY / rightFoot.deltaY`）与双模式调用，B05 西斜坡 `(70.5,1.78,22.3)` 实测 **`pelvisOffsetY=-0.4009, L/R=-0.42, crowdCpuFootIkCount=0`**；⑥ 补 `TC-V0400-05`，`npm test` **110/110 PASS**、`gate` **0 违规（526 文件）**、`build-release` + `bundle` **PASS（354 文件 0 B 编辑器/文档残留）**、双模式 `smoke` 全 PASS、5 张同位图存 `tmp/v0400-hotfix/` 逐张 `read_file` 目检 PASS！

> 📦 历史 `[DONE]` 归档：超出 48h 且超过近 20 条的老旧 `[DONE]` 条目已零删除滚存至 `../MemoryArchive/2026/12/inbox-Dev_FeiTuGameWorld-archive.md`。
