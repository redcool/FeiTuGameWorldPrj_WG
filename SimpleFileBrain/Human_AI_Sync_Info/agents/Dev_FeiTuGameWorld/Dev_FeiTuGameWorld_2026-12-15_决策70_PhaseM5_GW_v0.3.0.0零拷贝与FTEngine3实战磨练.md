# 工单：`T-GW-20261215-003` — 决策 #70 Phase M5：`FeiTuGameWorld v0.3.0.0` 彻底退役 `vendor/` 切三层零拷贝 + 实战磨练 `FTEngine v0.5.3.0` 全家桶

## 1. 基本信息
- **工单编号**：`T-GW-20261215-003`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（执行验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/` 业务代码、工具脚本、测试与 `package.json`（**严禁修改 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `FeiTuGameWorld/SimpleFileBrain/GameDesign/`（正由 `Designer` 并发写作）**；**严禁物理删除文件，退役 `vendor/` 一律软归档至 `FeiTuGameWorld/.trash/`**；**严禁自行 `git commit / push`**）
- **上位依据**：
  - `SimpleFileBrain/docsRules/大工程健壮度专项审计规范.md`（`SPEC-ENG-ROBUSTNESS-001` · **首顺位 `R1~R8` 一票否决红线**）
  - `SimpleFileBrain/EngineDev/architecture/FTEngine三层零拷贝架构与Unity组件化及去妥协演进总案.md`（`DESIGN-ENG-ARCH-3.0 v1.0` Phase M5）
  - 圆桌 `M-20261215-ARCH3` 定案条款 + 本项目前期自查 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`
  - 中台已封版底座：`FTCommonTools v0.1.2.0`（`350c5e3`）+ `FTEngine v0.5.3.0`（`c1d752e`）
- **当前状态**：`[ACCEPTED]`（初验通过，已派发 `QA_FeiTuGameWorld` 执行 `T-GW-20261215-004` 独立实机终验签发）
- **派发时间**：`2026-12-15 15:10`

---

## 2. 目标与核心交付清单（`FeiTuGameWorld v0.3.0.0` · 严守 `R1~R8` 健壮度红线）

### 2.1 彻底消灭拷贝债：退役 `vendor/FTEngine` & `vendor/FTCommonTools`，全面切换三层零拷贝（`R1`）
1. **零物理删除软归档**：将 `FeiTuGameWorld/vendor/FTEngine/` 与 `FeiTuGameWorld/vendor/FTCommonTools/` 完整移动至 `FeiTuGameWorld/.trash/2026-12-15_v0300_retired_vendor_copies/`（确保 `.gitignore` 忽略 `.trash/`；保留 `vendor/three` 离线底座不动）；
2. **双端真零拷贝直引（0 `node_modules` 拷贝）**：
   - 将全仓（含前期盘点的 `123` 处 `vendor/` 引用与第二入口 **`tools/anim-blend-editor.html`**）全部改为标准裸包名 **`@ft/engine/*`** 与 **`@ft/common/*`**；
   - 浏览器开发态：`dev-server.mjs` 升级复用 `FTCommonTools/static-dev-server` 的 `virtualMounts`（挂载 `/@ft-engine` → `../FTEngine`、/@ft-common → `../FTCommonTools`）与 `injectImportMap`（保留本地 `three` 映射，若兄弟仓缺失给出清晰中文报错）；`startGame.bat` 严守 UTF-8 无 BOM + 纯 **`CRLF`**；
   - Node 单测态：根目录新增/完善 `package.json`（`"type": "module"` + `"test"` 使用 `node --import ../FTCommonTools/static-dev-server/FtWorkspaceLoader.mjs --test ...`），严禁隐式拷贝进 `node_modules`；
   - 发布打包态：接入 `FTCommonTools` `WebBundlePackager` 单点闭包打包至 `dist-web/`，经 `ReleaseBundleAuditor` 实证 **0 未解析裸说明符 + `editor/ === 0 B` 物理剥离**；
   - 过跨仓防拷贝红灯门禁：`ComplianceGateScanner --forbid-vendor-copy`（`SourceCopyGuard`）严格 **`0 ERROR / 0 WARNING`**！

### 2.2 零妥协真上屏实战磨练 `FTEngine v0.5.3.0` 全家桶（`R2 / R4 / R6 / R8`）
1. **物理球体摄影机 v2.1 实战接管**：全面切至 `FTEngine v0.5.3.0` 的 Unity 组件化球体摄影机（`4.1` 实墙 vs `4.2` 细栏杆/Synty 小件屏门透明、门口 `Chatter Lock` 零抽搐、锁怪敌我双人同屏与 `<0.85m/>1.15m` 死区、机甲 `pivotHeight = 2.25m` 可配），彻底清除旧绕行垫片；
2. **`FT_PBR` 零妥协真上屏**：对钢骨村场景（含 25 件 Synty 套件、角色与机甲）统一经 `FtPbrMaterialAdapter.convertSceneToFtPbr` 接管（保活 `DoubleSide`+`gl_FrontFacing` / `SkinnedMesh` / `InstancedMesh` / `vertexColors`，严格守住 `forward <= 16` 纹理槽账本，严禁遇坑妥协退回裸 `MeshStandardMaterial`）；
3. **GPU `AnimTexture` 默认化**：主角、钢骨村 NPC（50 骨共享 `SharedBoneTexturePool`）与 71 骨机甲（`auto → float32` 防微颤）切换 `CharacterAnimationComponent` GPU `AnimTexture` 主轨；非蒙皮程序化刚体明确标注 `rigid_procedural` 免误报黄警；
4. **`FT Statistics` + UE 20 指令台 + `FTEditor` 非发布态默认常驻**：调用 `mountFtDevToolsDefault` 在本地试玩态默认以极简顶角胶囊常驻（全指标真采真报 0 `--` 空壳，直连 `cam.DebugSphere` / `r.PbrMode` / `stat rhi` / `stat anim` / `stat phys`），发布构建严格 `0 KB` 剥离；
5. **如实记录引擎实战问题（严禁隐藏或私改引擎！）**：若在真实钢骨村实战中暴露任何必须由中台 `FTEngine` 修复的根因缺陷，严禁妥协绕过，必须详实写入回执的「待上报中台引擎实战问题清单」供 `PM_Ops_FeiTuGameWorld` 转报中台！

### 2.3 自测与 5 张真机实拍图（存 `FeiTuGameWorld/tmp/v0300-selfcheck/`）
1. 全量 `npm test` 100% PASS + `ComplianceGateScanner --forbid-vendor-copy` 0 违规 + `ReleaseBundleAuditor`（`dist-web/` `editor/ === 0 B`）PASS + 双模式 4 轮切换 `+0/+0` 零泄漏 + `startGame.bat` 纯 CRLF；
2. 无头 Chromium 真机实拍 5 图（含 PC `1280×800` 村内 `FT_PBR`+`FT Statistics` `stat rhi`、`FTEditor` 展开调参、`stat anim` GPU VAT 读数、门口/栏杆 `cam.DebugSphere 1` 球体实测、竖屏 `390×844` 适配）并亲眼 `read_file` 目检无黑屏/无破面/无 `--` 空壳；
3. 版本号升至 **`v0.3.0.0`**。

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 15:35`
- **交付回执与客观自测证据（含 `R1~R8` 逐项自检与待上报中台引擎实战问题）**：
  - **版本升至 `v0.3.0.0`**（`package.json`、`src/main.js`、`index.html`、`README.md`、`startGame.bat` 933B 纯 CRLF 无 BOM），零触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `FeiTuGameWorld/SimpleFileBrain/GameDesign/`，零物理删除，零自行 `git commit / push`。
  - **`R1~R8` 健壮度红线逐项自检**：
    - **`R1`（零拷贝唯一真源）✅**：`vendor/FTEngine/`、`vendor/FTCommonTools/`、`ft-engine.sync.json`、`tools/sync-ft-engine.mjs`、`tools/sync-common-tools.mjs` 已软归档至 `.trash/2026-12-15_v0300_retired_vendor_copies/`（保留离线本地 `vendor/three/` 与 `vendor/jsm/`）；全仓 `src/`、`tests/`、`tools/` 共 37 文件 103 处导入全面切换为 `@ft/engine/*` 与 `@ft/common/*`（0 处 `vendor/(FTEngine|FTCommonTools)` 残留）；`index.html` 与 `tools/anim-blend-editor.html` 双 HTML 同步配置 importmap；`tools/dev-server.mjs` 直调 `FTCommonTools/static-dev-server/VirtualMountAndImportMap.js` 挂载 `/@ft-engine` & `/@ft-common`（缺兄弟仓打印中文指引）；根目录新增 `package.json`（`"type":"module"` + `FtWorkspaceLoader.mjs`，0 `node_modules` 副本）；`tools/build-release.mjs` 直调 `WebBundlePackager.js` 打包 `tmp/dist-web-v0300-final`（313 文件 / 5.52 MB，自动闭包打入 217 `_ft_engine` + 36 `_ft_common` 文件）；`ComplianceGateScanner --forbid-vendor-copy --check-legacy-shims` 严格 **0 违规（842 文件）/ 历史薄壳 0 引用（37 文件）**；`ReleaseBundleAuditor` **`bundle --dir tmp/dist-web-v0300-final` ✅ PASS（131 处引用全解析，`editor/ === 0 B`）**。
    - **`R2`（零妥协直连 `FT_PBR`）✅**：新增 `src/render/FtPbrAndAnimIntegration.js`（415L `<=600L`）全量经 `FtPbrMaterialAdapter.convertSceneToFtPbr` 升级钢骨村、25 件 Synty 废土套件、角色（含 GPU VAT 主体与 GPU Socket 挂件）及 71 骨机甲（实机 **`activeMode=ft_pbr`, `convertedCount=94`, `maxTextureSlotsUsed=4`, 管线总 `activeTextureUnits=15<=16`**），保活 `DoubleSide`/`SkinnedMesh`/`InstancedMesh`/`vertexColors` 与室内亮度底线 `interiorFloor=0.26`，支持 `r.PbrMode ft_pbr | standard` 热切，4 轮 `dispose()` 清零。
    - **`R3`（零删除/KISS `<=600L`）✅**：全部新增与修改模块均严格 `<=600L`（`src/main.js` 590L、`SharedVillageAssetLoader.js` 584L、`FtPbrAndAnimIntegration.js` 415L、`NpcGpuVatFactory.js` 142L、`tools/dev-server.mjs` 317L、`tools/build-release.mjs` 76L）。
    - **`R4`（SceneGraph SSOT + 球体摄影机 v2.1）✅**：修复 `FtWorldPipelineBridge.js:820` 围墙 `seg.transform?.position` 空读漏洞，按蓝图精确 AABB 分流注册 `4.1 CAMERA_COLLISION`（实墙/集装箱/重型套件 `blas_steelbone_perimeter` & `blas_steelbone_scenekit_collision`）与 `4.2 CAMERA_DITHER`（铁丝网/路牌/枯树 `blas_steelbone_perimeter_dither` & `blas_steelbone_slim_dither`），`createSoulsCameraRig` 直传 `debugThree`/`debugScene` 实拍验证 `cam.DebugSphere 1` 门口蓝青球体线框清晰可见；`SceneGraphWorld`（`SteelboneVillageWorld`）直连 `FTEditor Outliner`。
    - **`R5`（单测与门禁全绿）✅**：新增 `tests/Decision70V0300ZeroCopyAndEngine3.test.mjs`（`TC-V0300-01~05`），全库 `npm test` **94/94 PASS（2.50s）**。
    - **`R6`（GPU `AnimTexture` 默认化 + `rigid_procedural` 免黄警）✅**：新增 `src/render/NpcGpuVatFactory.js` 将钢骨村全部 50 骨 Synty 村民从 CPU `AnimationMixer` 迁至 `SharedBoneTexturePool` GPU VAT；主角（50 骨）、村民（50 骨）与 71 骨侦察机甲（`precision:'auto'` 自动升格 **`float32`** 防抖）全部接入 `CharacterAnimationComponent` GPU 主轨；非骨骼 Forma 刚体敌兵显式标注 `CPU_FALLBACK_REASONS.RIGID_PROCEDURAL`；实机 `stat anim` 显示 **`GPU VAT / CPU Skin / RigidProc = 20 / 0 / 11`，`Anim Mode / Guard = OK`**（零 CPU 蒙皮、零误报黄警）。
    - **`R7`（非发布态默认常驻 + 发布态 `0 B` 剥离）✅**：`src/editor/FeiTuEditorHost.ft-editor.dev.js` 在本地开发态默认挂载 `FTEngine v0.5.3.0` 原生 `mountFtDevToolsDefault`（顶角极简胶囊 + `SceneGraph Outliner` + `FT_PBR Live Material Inspector` + `FT Statistics` + UE 20 指令台），桌面 HUD 经 `body.ft-devtools-active` 自动错开零叠压，正式包 `editor/ === 0 B` 物理剥离。
    - **`R8`（零 `--` 空壳读数 + 双模无头冒烟 + 6 图真机目检）✅**：`FT Statistics` 经 `bindRenderer` + 逐帧 `sampleAndUpdate()` 真采真报（实机 `DC/Batches/Tris = 98 / 98 / 70.3k`、`Texture Slots = 15/16 (OK)`、`VRAM = 78.0MB · 114/33`、`GPU VAT 20/0/11 OK`，**0 处 `'--'` 空壳**）；官方双模 4 轮 `smoke` 全绿（商资 `1280×800` FPS `40.6` DC `98` / `390×844` FPS `60.0` DC `78`；`--no-commercial` `1280×800` FPS `60.0` DC `80` / `390×844` FPS `59.5` DC `63`，均 `ConsoleErr=0 / PageErr=0 / HTTP>=400=0 / 溢出=0px`）；`tools/anim-blend-editor.html` 零拷贝打开 0 报错；6 张真机实拍存 `tmp/v0300-selfcheck/`（`01_pc_ftpbr_stat_rhi.png`、`02_fteditor_drawer_open.png`、`03_stat_anim_gpu_vat.png`、`04_cam_debug_sphere_doorway.png`、`05_mobile_390x844_portrait.png`、`06_no_commercial_fallback.png`）已逐张 `read_file` 亲眼目检 PASS。
  - **🔴 待上报中台引擎实战问题清单（真实钢骨村实战揪出，严禁静默绕过，请 `PM_Ops_FeiTuGameWorld` 转报中台 `PM_Ops`）**：
    1. **`[P0] FTEngine/rendering/pbr/FtPbrMaterialAdapter.js:172` 着色器缓存键遗漏 `prevCacheKey` 致多槽 GPU VAT 与 GPU Socket 冲突崩溃**：当同一场景同时存在不同 `maxActiveClips` 的 GPU VAT 材质（如主角 `8` 槽 `ft_multi_clip_bone_tex_8_flash`、村民 `4` 槽 `ft_multi_clip_bone_tex_4_depth`）或 GPU Socket 材质（`ft_gpu_socket_8`）时，`upgradeMaterialToFtPbr` 将所有 `hasAnimTextureHook=true` 材质的 `customProgramCacheKey` 统一覆写为相同字符串 `ft_pbr_v0530_vat_...`，导致 WebGLPrograms 误复用 8 槽程序去渲染 4 槽 NPC 并在 `PureArrayUniform.setValueV4fArray` 抛出致命 `TypeError: Cannot read properties of undefined (reading 'toArray')`！建议中台在 `FtPbrMaterialAdapter.js:172` 将原始 `prevCacheKey` 纳入 `programKey`（GW 侧当前仅在升级后追加了原始 `ftAnimPrevCacheKey` 后缀保活，待中台根治后可移除该补充）。
    2. **`[P1] FTEngine/profiler/FtStatisticsOverlay.js:312-319` 与 `ThreePostProcessComposer` 联用时 `DC / Tris` 误报末段 Blit（`1 / 1 / 0.0k`）**：开启 `ThreePostProcessComposer` 后，末段全屏 Blit 会将 `renderer.info.render` 重置为 `1 DC / 2 Tris`，`FtStatisticsOverlay.sampleAndUpdate()` 直接读取 `r.info.render.calls/triangles` 而未提供 `providers.getRenderStats()` 回调，导致 `stat rhi` 显示 `1 / 1 / 0.0k` 而非真实全场景 `98 / 98 / 70.3k`！建议中台在 `FtStatisticsOverlay.bindRenderer` `providers` 中增加可选 `getRenderStats()` 或自动识别 `postComposer.getDiagnostics().lastRender`。
    3. **`[P2] FTEngine/editor/mountFtDevToolsDefault.js:121` 状态栏未随动态异步 Chunk 增量升级自动刷新**：`pbrStatusEl` 仅在 `applyPbrParam` 被拖动时刷新，若异步 `SharedAssets`/`Synty` 晚于首帧 `mount` 完成，抽屉顶行仍停留首帧的 `91 mats` 而未实时反映最新 `94 mats`；建议 `setDrawerOpen(true)` 展开抽屉时同步刷新 `pbrStatusEl`。
- **目标者自评 [0-100]**：**`91 / 100`**（85 分合格基准，+6 分来自：全仓 `vendor/` 彻底软归档零拷贝切换且 `gate`/`bundle`/`npm test` 94/94 一次性全绿、钢骨村 14 位 50 骨村民顺势从 CPU `AnimationMixer` 全量迁至共享池 GPU VAT 达成 `20/0/11 OK`、实机磨出并带堆栈定位 2 项真实中台引擎根因缺陷；扣分项见下方 `W1~W3`）。
  - **Strengths（优势）**：三层零拷贝开发/测试/打包全链路闭环，`FT_PBR` + 球体摄影机 v2.1 + GPU `AnimTexture` + `FT Statistics` 真上屏且 6 张真机图目检零叠压/零报错/零 `'--'`。
  - **Weaknesses（写实技术债）**：
    - `W1`：因中台 `FtPbrMaterialAdapter.js:172` 缓存键遗漏 `prevCacheKey` 与 `FtStatisticsOverlay.js:312` 后效 Blit 口径问题，GW 侧暂保留了极薄的缓存键后缀补全（`FtPbrAndAnimIntegration.js:179`）与只读 `metricsAwareRenderer` 代理（`FeiTuEditorHost.ft-editor.dev.js:209`），待中台修复发版后即可一键拆除；
    - `W2`：71 骨侦察机甲当前基于 1 帧绑定姿态 `float32` GPU `AnimTexture` 入池托管，尚未接入多段机甲步行/冲刺独立动画剪辑（需后续资产侧补齐 71 骨机甲动作包）；
    - `W3`：主战 3D 锁敌在 `SoulsCameraRig` v2.1 层面已完整透传与支持 `cam.LockOnDebug 1`，但键鼠 `[Tab]`/`Shift+[Tab]` 切靶快捷键尚待下轮结合策划新战区体验联调。
  - **Opportunities（机会）**：三层零拷贝架构生效后，中台修复 `FtPbrMaterialAdapter.js:172` 与 `FtStatisticsOverlay.js:312` 后 `GW` 零同步即时生效；全村 GPU VAT 共享池为后续开放更大规模废土聚落与尸潮同屏奠定性能底座。
  - **Threats（风险）**：独立克隆者若未在同一父目录并列克隆 `../FTEngine` 与 `../FTCommonTools` 将触发 `dev-server` 缺失拦截（已输出清晰中文克隆指引）；离线单机发行须统一通过 `npm run build:release` 走闭包打包而非直接裸拷源码目录。
- **下一步工作建议（Next Plan）**：
  1. 请 `PM_Ops_FeiTuGameWorld` 将「待上报中台引擎实战问题清单」3 项缺陷转报中台 `PM_Ops`，待 `FTEngine` 修复 `FtPbrMaterialAdapter.js:172` 与 `FtStatisticsOverlay.js:312` 后，`GW` 零拷贝直拆这 2 处 10 行薄适配；
  2. 配合 `QA_FeiTuGameWorld` 执行 `v0.3.0.0` 全链路自玩终验（重点抽测 `r.PbrMode standard` 黄条警示、`cam.DebugSphere 1` B01~B05 门洞实测、`?ftEditor=1` 完整工作台与 `dist-web-v0300-final` 离线包实机启动）。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & `R1~R8` 核验 & 4 行 SWOT**：**`91 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，进入 QA 独立终验签发门禁）**
  - **`R1~R8` PM 独立核验**：`FTENGINE_DIRTY=0(c1d752e)`、`FTCOMMON_DIRTY=0(350c5e3)`、`VENDOR_ENGINE_EXISTS=False`、`VENDOR_COMMON_EXISTS=False`（已软归档 `.trash/2026-12-15_v0300_retired_vendor_copies/`，0 物理删除）、`SYNTAX_CHECKED=58 SYNTAX_BAD=0`、`npm test` **`94/94 PASS (2647ms)`**、`gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（842 文件）/ 历史薄壳 0 引用（37 文件）**、全仓 `0` 处实际 `vendor/(FTEngine|FTCommonTools)` 导入、`startGame.bat` 933B 纯 CRLF 无 BOM（`v0.3.0.0`）；PM 逐张 `read_file` 目检 `tmp/v0300-selfcheck/` 全部 6 张实拍图全绿（`FT_PBR` 通透、`FT Statistics` `98/98/70.3k` `15/16 (OK)` `20/0/11 OK` 零 `'--'`、`cam.DebugSphere 1` 蓝青球体线框清晰、`390×844` 与 `--no-commercial` 整洁无黑屏），且只读源码核验确认 Dev 汇报的 3 项中台引擎缺陷（`FtPbrMaterialAdapter.js:172`、`FtStatisticsOverlay.js:312-319`、`mountFtDevToolsDefault.js:121-130`）**100% 源码实锤**！
  - **S（核验优势）**：彻底消灭历史 `vendor/` 拷贝债并打通开发/单测/发布三端真零拷贝，顺势将全村 50 骨村民全量迁入共享池 GPU VAT 达成 `20/0/11 OK` 零 CPU 蒙皮零黄警，并真刀真枪磨出 3 项极高价值中台引擎根因缺陷反哺中台。
  - **W（核验短板）**：① 受限于中台 P0/P1 两项引擎源码缺陷，GW 侧暂保留了 2 处 ~10 行薄适配待中台修复后一键拆除；② 71 骨机甲当前为 1 帧 bindpose GPU VAT，待后续补齐多段动作包；③ `src/editor/FeiTuEditorHost.ft-editor.dev.js:3` 头部注释仍残留旧 `vendor/FTEngine/editor/*` 字样（非代码导入，下轮随手更新即可）；④ 图 `05_mobile_390x844_portrait.png` 为无商资回退态实拍，已交由 `QA` 补拍商资版 `390×844` 同位帧核验。
  - **O（机会）**：零拷贝底座彻底跑通后，中台一旦修复 3 项引擎缺陷，GW 零同步瞬间受益；下一轮即可基于洁净的 `FTEngine 3.0` 底座全速施工决策 #72「钢骨村 10 分钟真 MVP 魂系箱庭」。
  - **T（风险）**：须由 `QA_FeiTuGameWorld` 独立实机复验离线闭包包 `build-release.mjs` 产物可真跑、`r.PbrMode standard` 黄条警示、`?ftEditor=1` 完整工作台与双模式 4 轮显存 `+0/+0`，确保 `v0.3.0.0` 发版万无一失。
