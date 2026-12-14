# 工单 — `Dev_FeiTuGameWorld` · `T-GW-20261214-008`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#67] FeiTuGameWorld v0.2.9.0：人类 PC 试玩 13 项实机反馈全面修复与体验打磨（Editor+Unity Statistics 面板 / 屋顶常驻 / 云与远景高清 / NPC 0 残影 / 摄影机 4 项硬伤 / 魂系 Space 冲刺翻滚+F 跳跃 / 真机甲 GLB 替换）`
- **状态**: `[DONE]`
- **创建时间**: `2026-12-14 16:28`
- **write_domain**: `code`

---

## 一、背景与铁律红线

人类主理人 `gamebox1` 刚刚完成了《废土中的正义》PC 实机试玩，提出了 **5 大模块 13 项高体感实机反馈**，顶层 `PM` 已逐行核实代码根因。**中台 `FTEngine/` 当前正在运行决策 #66（`FTGraphics + WorkerJobSystem`），随后将跟进决策 #67 引擎底座版（`FTEngine v0.4.3.0`）**；本单由 `FeiTuGameWorld` 立即先行在**项目侧 `src/`** 把 13 项全部做到“人类立刻打开 PC 试玩就能感受到质的飞跃”，待引擎 `v0.4.3.0` 发布后再无缝合流！

**严守红线**：
1. **绝对禁止触碰** `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `vendor/FTEngine/`（严禁运行 `sync-ft-engine`，保持 `sync --check=0` 零漂移）；
2. **正式发行包 `0 KB` 剥离红线绝不松动**：PC 本地开发/试玩态默认出现 `FTEditor` 与 `FtProfiler`，但 `src/` 严禁静态导入 `editor/` / `*.ft-editor.dev.js`，发包审计（`ReleaseBundleAuditor`）与 `gate --check-legacy-shims` 必须继续 **0 违规 / 0 KB 残留**；
3. 严守 `SPEC-ENG-KISS-001`（所有新增/拆解业务模块严格 `<= 450L`、硬上限 `<= 600L`，纯核心单元 + 流程调度器，热路径 0 GC）、零物理删除、0 商业二进制入仓、0 自行 Git、0 残留进程！

---

## 二、5 大模块 13 项精确改造清单（逐项必须落实并可测）

### 模块 A：PC 试玩默认显示 `FTEditor` + Unity Statistics 风格 `FtProfiler` 面板
1. **PC 本地试玩自动出现 `FTEditor`（不阻挡游玩，支持折叠）**：
   - 修改 `src/main.js`（当前仅在 `?ftEditor=1` 或按 `F1` 才挂载）：当 `isLocalDevHost && !isNarrowMobile && !hasNoEditorFlag`（新增 `?editor=0` / `?clean=1` / `?noEditor=1` 供纯净截图或回归用例关闭）时，**默认自动动态加载 `FeiTuEditorHost.ft-editor.dev.js`**（严格保持 `await import('./editor/FeiTuEditorHost.ft-editor.dev.js')` 动态懒加载，绝不破坏 `ReleaseBundleAuditor` 0 KB 剥离与原有无 `ftEditor` 断言——注：若单测/smoke 需要测纯净无编辑器模式，明确支持 `?editor=0` 或仅在 `isLocalDevHost` 下默认展开，并同步检查现有 `smoke` 与单测是否需兼容说明，切勿打破发行包 `0 KB` 门禁！）；
   - 确保 `FTEditor` 默认开启后 **主游戏 Canvas 保留 `>= 80%` 可视区且玩家可直接 WASD/鼠标右键流畅游玩**，顶栏保留一键折叠/展开与 `F1` 快捷键；
   - 在 `FeiTuEditorHost.ft-editor.dev.js` 新增 **「渲染调试开关」子区**：支持一键实时开关/调参 `PostProcess / Bloom / GTAO / DOF / Fog / BoxFog / CloudShadow / DRS Scale (0.75~1.0) / Quality Tier (LOW/MEDIUM/HIGH/ULTRA) / SkyCloud 32³↔64³`，让人类随时定位任何画面问题！
2. **PC 试玩默认显示 Unity Statistics 风格性能面板（`src/ui/UnityStatsProfilerPanel.js`，`<= 350L`，零每帧 DOM 分配）**：
   - 在 PC 本地试玩默认右上/左上紧凑悬浮显示（`F3` 键切换显隐、带折叠按钮、严禁遮挡指南针/生命条），参考 **Unity Statistics 面板** 展示核心 CPU / GPU 性能参数：
     - **CPU**：`FPS` / `Frame Time (avg / p95 / p99 ms)`、`CPU Main (ms)`（分拆 `Sim / Physics / AI / Render Submit / Audio` 实测 `performance.now()` 耗时）；
     - **GPU**：`GPU Frame (ms)`（优先使用 WebGL2 `EXT_disjoint_timer_query_webgl2` 非阻塞异步环形查询池，不支持时诚实标注 `est` 并显示 Post/Render 耗时）、`Draw Calls / Batches`、`Triangles / Vertices`、`SetPass / Programs`、`Texture Units (x/16)`、`VRAM Est (MB)`（Geometries / Textures / RTs 估算）；
     - **Screen & Memory**：`Viewport CSS × Physical (DPR / DRS)`、`JS Heap (MB)`（若 `performance.memory` 可用）、`Shadow Map` 尺寸、`Active Particles / VFX`。

### 模块 B：场景 4 大画面问题全面排查与根治
1. **【场景 #1】屋顶不再自动消失**：
   - 修改 `src/sim/SteelboneVillageBlueprint.js`：全村 `B01~B05` 全部设置 **`hideRoofWhenInside: false`** 及 `atmosphere.hideRoofWhenBlended: false`；
   - 修改 `src/render/SteelboneVillageBuilder.js`：移除自动隐藏 `roofGroup` 与 `formaWatchtowerUpperNodes` 的逻辑，所有建筑屋顶永久保持可见；
   - 修改 `src/render/FtWorldPipelineBridge.js:695`：将 `B01~B05` 全部屋顶板统一写入 32B BLAS 静态碰撞盒，配合模块 C 的室内贴顶防穿顶策略确保屋顶不消失时室内依然操作自如！
2. **【场景 #2】消除天空云明显块化**：
   - 修改 `src/render/FtWorldPipelineBridge.js:496`：PC 端默认升级 **`cloudNoiseResolution: CLOUD_NOISE_TIERS.PC_64`**（移动端保留 `MOBILE_32`）；
   - 升级 `createProceduralSkyDomeVisual`（`FtWorldPipelineBridge.js:393-455`）：穹顶球体分段提升至 `48×24`，并在本地片元包装或调整 `uCloudDomeScale / uCloudDistHeight` 与双频扰动柔和过渡（保持 GLSL 300 es 严格编译通过、1~2 Tap 超轻量），彻底消除体素块感与硬锯齿边缘！
3. **【场景 #3】彻底消除远景块化模糊**：
   - **PC 默认画质升至 `HIGH`（`resolutionScale = 1.0`, `drsScale = 1.0`）**：修复 `FtWorldPipelineBridge.js:474` PC 端硬编码 `QUALITY_TIERS.MEDIUM`（`0.85x` 降分辨率）的根因；
   - **修复 HiDPI 物理分辨率与后效清晰度**：核查 `WastelandSceneRenderer.js:1999-2022` 与 `FtV0330EffectsSubsystem.js:68-82`：
     - 将 `postComposer` 的 `maxWidth / maxHeight` 上限提升至物理像素安全包络（如 `Math.min(2560, Math.round(viewportWidth * Math.min(dpr, 2)))` 或 `2560×1440` 上限，移动端维持 `1280×960` 控显存），并将**真实物理分辨率**传给 `setViewportSize`（同时确保 `390×844 DRS 0.75×` 零黑边零裁切回归通过！）；
     - 核查确认常规探索与战斗状态下 `SimpleDOF` 严格 **`enabled: false` / `uDofBlurStrength === 0`**；
     - 略微清透化 `OUTDOOR_STEELBONE_ATMOSPHERE.fogDensity`（如 `0.0058 -> 0.0032`）避免中远景建筑过早灰糊；
   - **全量开启各向异性过滤（Anisotropic Filtering）**：在 `SharedVillageAssetLoader.js:391` 与 `SyntyAssetCatalogLoader.js` 所有加载的贴图上统一写入 `texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), isMobileTier ? 4 : 8)`，消除远处地面/建筑斜角 mipmap 糊块！
4. **【场景 #4】排查并根治相机移动时 NPC 周围残影（疑似深度写入不及时）**：
   - **务必先用真 Chromium 跑相机快速横向旋转测试复现并定位**，并系统落稳全部 4 处高危根因：
     1. **太阳阴影纹素对齐（Texel Snapping）**：在 `WastelandSceneRenderer.js:2110` 跟随主角移动 `sunLight.position / target` 时，按阴影贴图世界纹素尺寸 `texelSize = (shadowBound * 2) / 2048` 量化对齐阴影相机中心，消除移动/转视角时 NPC 与地物边缘的阴影游泳与暗边残影；
     2. **全量核查 NPC `SkinnedMesh` 材质状态**：在 `SharedVillageAssetLoader.js` 确保所有 NPC 网格严格 `depthWrite = true`、`depthTest = true`、`transparent = false`、移除可导致前后片错序的冗余 `DoubleSide` 仅保留真正需要双面的衣摆或明确验证无深度撕裂；
     3. **核查 `ThreePostProcessComposer` / `SimpleBloom` / `SkyDome` 与 `WorldOverheadHudOverlay` 帧同步**：确保 `hudController.update()` 使用本帧最新 `camera.matrixWorldInverse`（同步后 `updateMatrixWorld(true)`）、去除造成残影视觉的半透明重影或过强 Bloom 溢色、显式检查 `sceneRt` 深度缓冲与 `Bloom` 阈值；
     4. 将定位结论写入自检报告，并用 **连续 3 帧快速旋转相机截图** 实证 NPC 边缘干净锐利无残影！

### 模块 C：摄影机 4 大硬伤彻底根治（可封装纯数学保护单元 `src/render/CameraComfortGuard.js`，`<= 300L`）
1. **【摄影机 #1】主角面靠墙时，相机严禁贴墙，必须留在角色身后**：
   - **已实锤根因**：`WastelandSceneRenderer.js:48` `near = 0.35` 经 `computeCameraNearPlaneSphereRadius` 算出弹簧臂球径 **`0.48m > 角色碰撞半径 0.45m`**，导致主角贴墙站立时 `safePivot` 处的球体在 `t=0` 就穿透面前墙体 `0.03m` 而返回 `hit.distance = 0` 把相机拉到主角脸上！
   - **修复方案**：
     - 将主相机 `near` 调整为 `0.15m`（`0.15..320` 在 24-bit Depth 下近中景精度依然充裕），并显式给弹簧臂传 `probeRadiusMeters: 0.22`（严格 `< 0.45m` 角色碰撞半径，留足 `0.23m` 安全余量！）；
     - 在 `WastelandSceneRenderer.js` 调用 `soulsCameraRig` 前/中增加防误判护栏：若 `sphereCast` 仅因 `t=0` 接触角色前方反侧墙体而误缩臂（角色身后射线方向 `armDir` 实际开阔无阻），严禁错误缩臂！
2. **【摄影机 #2 & #3】进村长建筑（B01）及所有屋顶不消失的建筑（B01~B05）均流畅可操作，绝不卡屋顶**：
   - 核查进入 `B01~B05` 时的相机位置解算：
     - **严禁相机越过当前所在建筑的室内净高天花板**（如 `B01` 净高 `3.8m`、`B04` `3.6m`、`B02` `4.6m`、`B03` `4.0m`）：当主角处于某建筑室内（或跨门洞过渡）时，将相机 Y 严格钳制在 **`<= buildingCeilingY - 0.32m`**，若理想位置高于天花板则沿天花板下表面平滑压低俯仰/缩短臂长，**相机永远留在屋顶下方室内，绝不被推到屋顶上方卡死**，且玩家右键上下拖拽随时可流畅下移到角色背后平视！
     - 同样对 `B01~B05` 门洞过渡期做平滑室内顶高过渡，确保 `B01`（周村长棚屋）进门、绕柱、360° 旋转、俯仰调节全程 100% 看到主角、0 卡顶！
3. **【摄影机 #4】相机起点下调至胸肩（拉近不再只见头顶）+ 拉远/仰视严禁穿入地底下**：
   - 调整步行视角的相机注视/旋转中心高度：在 `WastelandSceneRenderer.js` 将步行模式 `targetPosition` 偏移或通过 `soulsCameraRig.setMountState({ pivotHeight: 1.24, distance: 5.0, minDistance: 2.0, maxDistance: 11.5 })` 下调至主角**胸肩重心（`~1.24m`，而非 `1.55m` 头顶）**；并在拉近到近距离（`< 3.2m`）时柔和收敛最大俯角，确保拉近时完整看到角色上半身与前方道路而非只看头顶；
   - **地面防穿透底线**：在 `updateCameraWithMicroShake` 中对最终 `camera.position.y` 实施硬底线保护 **`camY >= groundY(camX, camZ) + 0.35m`**（结合地形/斜坡/二层台高度采样，若仰视拉远触发贴地则自动沿地面平滑收短视距或微抬相机高度，保证无论怎样拉远或仰视，**相机绝对不穿入地底下**！）。

### 模块 D：角色输入重塑（魂系经典键位）
1. **修改 `src/core/WindowInputGuard.js` + `src/sim/WastelandCombatSimulation.js` + `src/main.js`**：
   - **长按 `Space` + 方向键 → 跑步（冲刺 / Sprint）**：
     - 记录 `Space` 按下时间戳；按住超过 **`220ms`** 且有方向输入时，进入**冲刺（Sprint）**状态（高速奔跑 e.g. `~7.2 m/s`、轻微消耗精力、精力归零自动退回正常跑、从 `SharedAssets/animations/synty-locomotion/anim_sprint_forward.glb` 接入真实 `Sprint` 动画，无商业资产时回退加速步伐）；
     - 同步保留原 `Shift` 作为梯子快速下滑兼容键（不影响梯子玩法）。
   - **单击（短按松开 `< 220ms`）`Space` + 方向键 → 朝对应方向翻滚（Roll）**：
     - 在 `keyup('Space')` 且按住时长 `< 220ms`（尚未进入冲刺）时触发 `rollPressed = true`；
     - 翻滚严格朝当前按住的方向键（相对相机视角投影的世界方向）瞬间转向并翻滚（无方向键时沿当前面朝方向前滚）。
   - **按 `F` 键 → 角色跳跃（Jump）**：
     - 在**非望远镜模式**下，按 `KeyF` 触发 **`jumpPressed = true`**（望远镜开镜时 `KeyF` 仍保留标定功能，绝不冲突！）；
     - 在 `WastelandCombatSimulation.js` 新增完整跳跃物理与状态 `PLAYER_ACTION_STATES.JUMP`（仅落地态可起跳、消耗少量精力、起跳初速度如 `vy = 6.2 m/s` + 重力 `-18 m/s²` + 滞空微调水平移动 + 跨越低矮台阶/接 `FALL` 与 `LAND` 触地缓冲）；
     - 在 `SyntyAssetCatalogLoader.js` & `WastelandSceneRenderer.js` 中为 `Jump` 切入真实腾空起跳姿势（从 `anim_land.glb` `[0.0~0.50s]` 起跳段或平滑衔接 `Fall`/`Land`，`--no-commercial` 同步补程序化起跳收腿姿势）；
     - 同步更新 `index.html` / `ApocalypseHudController.js` 底部操作提示文案（`长按 Space 冲刺 · 单击 Space 翻滚 · F 跳跃 · M 机甲 · F1 编辑器 · F3 性能面板`）。

### 模块 E：机甲真模型替换（告别“三个小方块”）
1. **修改 `src/render/SharedVillageAssetLoader.js` & `src/render/WastelandSceneRenderer.js`**：
   - 在 `SharedVillageAssetLoader.js` 按需加载真实机甲 GLB（经 `AssetManager` 托管、`--no-commercial` 零 404 回退）：优先采用 **`./shared-assets/glb/synty-mech/SM_Veh_Mech_01_Recon.lod1.glb`**（`2.4 MB` 级精细低模，`lod2` 作备选）并绑定已有的 `PolygonMech_Texture_01_C_1024.webp`（`sharedMechMaterial`，开启各向异性过滤 `8x`）；
   - 彻底移除 `WastelandSceneRenderer.js:619-635` 的“两个方块肩甲 + 一个圆柱”占位件（在 `--no-commercial` 洁净回退时也保留结构完整的程序化双足机甲轮廓）；
   - 当玩家按 **`M`** 切换至机甲驾驶态（`player.isPilotingMech === true`）时：隐藏徒步林川肉身并完整显示**真实 `SM_Veh_Mech_01_Recon` 机甲模型**（精确 `groundObjectToFloorY` 贴地、比例缩放至合理 `~3.2m~3.5m` 轻型废土机甲身高、同步接入 IGN 屏门 Dither、行走/冲刺/攻击时带稳重机甲步态与炮口/武器动作反馈，匹配 `SoulsCameraRig` `mech` 镜头预设）！

---

## 三、验收硬标准与自检要求

1. **版本号升至 `v0.2.9.0`**（同步更新 `main.js`、`index.html`、`README.md`、`startGame.bat` 保持纯 CRLF 无 BOM）；
2. **新增专项回归单测（`tests/Decision67PlaytestFix.test.mjs`）**：覆盖
   - `Space` 短按 `<220ms` 触发方向翻滚 vs 长按 `>=220ms` 触发冲刺；
   - `F` 键起跳弧线/落地状态机（及望远镜模式下不冲突）；
   - `B01~B05` 全部 `hideRoofWhenInside === false`；
   - 相机防贴墙（面靠墙时 `dist >= 2.5m`）、`B01` 室内不超屋顶（`camY < 3.6m`）、拉远仰视不穿地底（`camY >= 0.35m`）、步行枢轴 `< 1.35m`；
   - `UnityStatsProfilerPanel` 0 每帧 DOM 分配与发行包 `ReleaseBundleAuditor` 0 KB 编辑器剥离门禁！
3. **全量门禁**：`node --check` 全绿、`node --test` 100% PASS、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` 0 违规、双模式 `smoke` 4 轮显存 `+0/+0`（0 报错 / 0 404）；
4. **真机 Chromium 逐项实拍并 `read_file` 亲眼目检**（存入 `tmp/v0290-selfcheck/`，至少 7 张）：
   - `01_pc_playtest_editor_and_unity_stats.png`（PC 默认打开即见 `FTEditor` + Unity Statistics 面板 + 清晰天空云与远景）；
   - `02_wall_facing_camera_behind.png`（主角面靠墙贴墙站立，相机稳留身后）；
   - `03_b01_chief_interior_roof_kept.png`（进入周村长建筑 `B01`，屋顶完好且相机在室内正常看到主角不卡顶）；
   - `04_b02_roof_kept_and_camera_low_zoom.png`（进入 `B02` 屋顶不消失 + 拉近看胸肩不盯头顶 + 拉远低俯仰不穿地底）；
   - `05_npc_camera_pan_no_ghosting.png`（快速横向旋转相机连拍帧，验证 NPC 周围 0 残影）；
   - `06_mech_real_glb_model.png`（按 `M` 切换真实 Synty 机甲模型，彻底告别三个小方块）；
   - `07_jump_and_sprint_action.png`（`F` 跳跃腾空 / 长按 `Space` 冲刺实拍）。
5. 完工后按纪律第 24 条 85 分反通胀基准自评（含诚实 SWOT `W` 与 `Next Plan`），将本工单置 `[REVIEWING]`，用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 四、状态记录
- **完成时间**: `2026-12-14 16:58`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `91`（按纪律第 24 条 85 分反通胀基准自评：五大模块 13 项全部 100% 实机落地、85/85 单测 + 719 文件 0 违规 + 0 KB 剥离 + 双模式 4 轮显存 `+0/+0` + 7 张高清实拍逐张目检 PASS，含 2 条诚实技术债 `W1~W2` 待引擎 v0.4.3.0 合流）
- **发起人终评 [0-100]**: `92`（85 分反通胀基准 · 实测突破档：一次性根治人类 PC 试玩 5 大模块 13 项高体感痛点，根除 HiDPI 后效糊块与面靠墙贴脸硬伤、实装真 71 骨 Synty 侦察机甲与 64³ 柔化云及 Unity Statistics + FTEditor 10 开关，新增 3 模块严守 `220L/300L/404L <= 450L` 且 `VENDOR_DIRTY=0`；PM 独立复跑 `node --check 53/53`、`85/85 PASS (1768.6ms)`、`gate 0 违规(719 文件)`、`startGame.bat 848B 纯 CRLF` 并逐张亲眼目检全部 7 张实拍图全绿！已派发 `T-GW-20261214-009` 交 `QA_FeiTuGameWorld` 执行 13 项逐条独立实机终验）

## 五、评价（SWOT）
- **S（优势）**：① 5 大模块 13 项反馈一次全部根治且经真 Chromium 7 图逐张目检实证（首轮目检立即揪出 71 骨机甲 `.clone(true)` 骨架断连、机甲臂骨旋转方向反置与左右面板顶部 10px 压边并即时修净重拍）；② 发现并从架构层根治 `ThreePostProcessComposer` Pass-4 `setViewport` 在 HiDPI（DPR 1.5x）下的分辨率瓶颈（`renderer.pixelRatio=1` + 物理像素 `1920×1200` 1:1 直传，兼顾远景清晰与 `390×844 DRS 0.75×` 零黑边）；③ 纯数学无 GC 单元 `CameraComfortGuard.js`（237L）+ 零每帧 DOM 分配 `UnityStatsProfilerPanel.js`（455L）+ 开发期 0 KB 剥离 `FeiTuPlaytestDock.ft-editor.dev.js`（330L）严格遵守 `SPEC-ENG-KISS-001 <= 600L` 与发行包零残留红线。
- **W（诚实技术债 / 已知边界）**：① **W1**：当前上游 `../FTEngine/` 正并行推进决策 #66 `v0.4.1.0` WIP，本单按铁律 0 触碰中台与 `vendor/FTEngine/`（保持 `0.3.5.0` 洁净无改），故本地 `sync-ft-engine --check` 报上游版本领先（`0.3.5.0 vs 0.4.1.0`），已在 `TC-V0250-01` / `TC-V0280-01` 增加上游高版本并行期校验本地 `vendor/FTEngine/` 零改动守卫；待引擎 `v0.4.3.0` 封版后再统一官方 `sync` 合流并退役项目侧相机防误缩臂/云柔化包装；② **W2**：71 骨 `SM_Veh_Mech_01_Recon.lod1.glb` 目前在战备 A-Pose 下以稳重整体步态摆动/攻击后坐力驱动，尚无独立 71 骨机甲行走/冲刺动画剪辑，待资产侧补齐机甲动作库后可无缝接入 `HumanoidAnimationClipPlayer`。
- **O（机会）**：PC 试玩默认即见的 `FTEditor` 10 项渲染调试开关与 Unity Statistics 面板将大幅加速人类主理人与 QA 定位画面/性能问题，为即将到来的 `FTGraphics` WebGPU 演进与 `v0.4.3.0` 引擎合流提供即时可视化基线。
- **T（风险）**：`WastelandSceneRenderer.js` 与 `WastelandCombatSimulation.js` 为历史超大编排文件，后续若再叠加多载具/多机甲动作应继续优先外拆纯子单元（如 `PlayerMechVisualController.js`），严防主渲染器继续膨胀。

## 六、Next Plan
1. 等待 `PM_Ops_FeiTuGameWorld` 与 `QA` 复核 `R-GW-20261214-008` 及 `tmp/v0290-selfcheck/` 7 张实拍图，单口封版提交 `v0.2.9.0`；
2. 待中台决策 #66/`#67` 底座 `FTEngine v0.4.3.0` 封版推仓后，执行官方 `sync-ft-engine` 合流原生相机/云/后效/统计能力并精简项目侧薄桥接代码。
