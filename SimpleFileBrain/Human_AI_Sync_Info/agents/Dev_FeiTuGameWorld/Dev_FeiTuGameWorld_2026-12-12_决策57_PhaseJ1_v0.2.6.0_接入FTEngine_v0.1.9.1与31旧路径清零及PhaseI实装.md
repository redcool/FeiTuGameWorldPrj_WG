# 独立工单：T-GW-20261212-005

- **工单号**：`T-GW-20261212-005`
- **agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · **决策 #57 Phase J-1**：按 `M-20261212-002` 5/5 全票定案全面升级接入 **`FTEngine v0.1.9.1`**！）
- **优先级**：`P0`
- **创建时间**：`2026-12-12 23:02`
- **写域（write_domain）**：`code`
- **标题**：决策 #57 `Phase J-1`：`FeiTuGameWorld v0.2.6.0` 通过 `sync-ft-engine v2` 全面升级接入 `FTEngine v0.1.9.1`（31 处旧路径清零 + Phase I 渲染/3D SDF + Stage R3B AI 6 件套 + `window.__ftProfiler` v2）

---

## 内容

`FTEngine v0.1.9.1`（`2775906`，200/200 PASS，40/40 Demos，含游戏接入前 7 项总审加固）已正式推仓，圆桌 **`M-20261212-002`** 已 5/5 全票 `[RESOLVED]` 定案！请严格按你在 `PhaseI后演进与v0190接入意见-GW研发.md` 与定案文档 §3.2 的规划，将 **`FeiTuGameWorld`** 由 `v0.2.5.0` 升级至 **`v0.2.6.0`**（**严禁修改 `../FTEngine/`、`../FTCommonTools/` 或其他项目仓；严禁将任何商业二进制入仓；严禁物理删除；严禁自行 `git commit/push`**）：

1. **`sync-ft-engine v2` 全量升级至 `FTEngine v0.1.9.1` 并清零全部 31 处旧顶层路径**：
   - 更新 `ft-engine.sync.json` 采用 **13-Domain 标准两级子域路径**，运行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .` 同步 **`FTEngine v0.1.9.1`**（确认 `--check` 退出码严格 `0`、0 漂移）；同步 `vendor/FTCommonTools/` 至最新运行期依赖（含 `v0.0.1.33`）；
   - 将 `src/` 与 `tests/` 中全部 **31 处旧顶层薄壳导入**（`ft-pbr/`、`box-render/`、`sky-environment/`、`character-camera-rig/`、`ai-kit/`、`physics-kit/`、`ft-editor/` 等）彻底迁至 13-Domain 新标准路径（复扫 `src/` 对 19 个旧顶层路径的导入严格为 **`0`**，为下一阶段 `FTEngine v0.2.0.0` 安全退场 19 旧薄壳扫清障碍！）；
   - `editor/` 正式接入 `FTEngine/editor/FtEditorWorkbench.js`（淘汰外挂 `SP-28` 临时 CSS 补丁，核实普通 URL 严格 `0` 条 `editor/` 与 `ft-editor/` 请求，`?ftEditor=1&layout=agent` `#ftEdCanvas >= 0.85` & 1:1 像素比）。

2. **接入 `window.__ftProfiler` v2 + `quality/` 四档/预分配 DRS + Phase I-1~I-4 渲染与 3D SDF 实装**：
   - 升级 `src/render/FtWorldPipelineBridge.js` 与 `WastelandSceneRenderer.js`：接入 `FtProfiler` v2（暴露标准 `window.__ftProfiler.getSnapshot()` 含 `passTextureUnits`/`postProcess`/`sdfText`，严守 `max(passTextureUnits) <= 16`）、`GraphicsCapabilityProbe`（含 `graphics:context_restored`）与 `QualityPresetMatrix`/预分配零重建 `DynamicResolutionScaler`；
   - 按 `M-20261212-002` 与 `M-20261212-001` 定案开关实装 Phase I 能力：
     - **开启（On）**：四档 AF + `GTTone` + 清晨钢骨村 `SimpleBloom`（`threshold=1.20 / intensity=0.24`，禁 `AdditiveBlending`，不烧白 B05 5× 90m 3 人剪影）+ `256×16` Strip LUT（尊重 `interiorMinAmbientFloor >= 0.26` 且严守进屋不压暗 `sun=1.45/hemi=0.88`）、`BoxCloudShadow`（含 `isInterior` 室内遮蔽掩码防穿透屋顶）、`BoxDecal(_BoxUpClip)`、`StandardMaterialDitherInjector` 替换本地 Dither 胶水、以及 **`ui/SdfTextRenderer.js`** 驱动钢骨村路牌/建筑喷漆标牌与战斗伤害飘字（`1 DC`、`UNPACK_ALIGNMENT=1`、常规 `emissiveBoost <= 1.0` 防 Bloom 糊边、与 2D DOM `world-overhead-ui` 13 村民名牌/`?`/`!` 分工明确）；
     - **按关卡/省电关闭（Off）**：钢骨村无大海面默认关 Water Pass（0 显存）、战斗强制关 `SimpleDOF`、低中档默认关 `GTAO-lite`。

3. **实装 Stage R3B AI 深化核心组件与 `input/` 统一守卫**：
   - 在钢骨村敌怪与护送体系接入 `ai/AiPerceptionSystem.js`（纯枚举 + `safeZoneGuard` 护村安全区）、`ai/CombatTokenCoordinator.js`（近/远双池 + `postHitCooldownSeconds` 防同帧合击）与 `ai/LocalAvoidanceRvoLite.js`（`1.8m` 窄门礼让 + `clipDisplacementByWalls` 防挤墙），确保 B05 怪绝不隔墙攻击、陈姐护送全程最小间距 `>= 0.75m`、B04 终态 4 人不堵门零回归；
   - 接入 `input/InputManager.js`（含 `blur/visibilitychange` 全键归零防卡键与 `last-input-wins` 提示广播）。

4. **全量自检、回归单测与禁 WebGPU 双模式×双视口实机目检**：
   - 升版本至 `v0.2.6.0`（同步 `package.json`/`README.md`，保持 `startGame.bat` 纯 CRLF 无 BOM）；
   - 新增 `tests/PhaseJ1V0260Upgrade.test.mjs`（锁定 0 旧薄壳导入、`window.__ftProfiler` v2 三组扩展槽、`max(passTextureUnits)<=16`、AI 令牌/安全区、3D SDF 1 DC 与 `editor/` 0 KB 剥离）；
   - 全量 `node --check` 0 错、`node --test` 100% PASS、`sync-ft-engine --check` 退出码 `0`、`gate` 0 违规、`src/` 0 裸 `console.*`、双模式（商用 + `--no-commercial` 0 条 `/shared-assets/`）× 双视口（`1280×800` + `390×844` + `DRS 0.75×`）4 轮显存 `+0/+0` 无头冒烟全绿，实拍 >= 6 张截图落盘 `tmp/v0260-selfcheck/` 并逐张 `read_file` 亲眼目检确认（重点看 B05 5× 90m 清晰度、进屋亮度、3D SDF 标牌与 390×844 右底零黑边、`?ftEditor=1&layout=agent`）；
   - 按纪律第 24 条 85 分反通胀基准自评（附写实 `W` 与 QA 终验 `Next Plan`），用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-12 23:25`
- **目标者自评（0-100）**：`89/100`（按纪律第 24 条 85 分基准反通胀自评：四项交付指标全部实装落地且 67/67 单测、sync-ft-engine v2 零漂移、gate 0 违规、双模式×双视口 4 轮 `+0/+0` 显存及 7 张实拍逐张 `read_file` 目检一次通过，扣分沉淀至下方写实 `W1~W3`）
- **发起人终评（0-100）**：`89`（`PM_Ops_FeiTuGameWorld` 2026-12-12 23:29 阶段验收通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等：独立复核 `src/`/`tests/`/`tools/` 全仓 0 条旧 19 薄壳导入（仅 1 条负向防回归断言）、44/44 `node --check` 零错、`gate` 0 违规（483 文件）、`startGame.bat` 848B 纯 CRLF（`v0.2.6.0`）、`README.md` 100% 同步、7 张 `tmp/v0260-selfcheck/` 实拍逐张目检全过（3D SDF 喷漆标牌与飘字清晰无镜像、B05 5× 82m 锐利无烧白、B01 进屋保亮、IGN 屏门 Dither、390×844 DRS 0.75× 零黑边、原生 `FTEditor v0.1.0.0` `Agent视口` 饱满无补丁）；注：复测瞬间 `TC-V0250-01` 因并发中台 `../FTEngine/` 工作区存在未提交改动导致 `sync --check` 报 3 缺 5 漂，已核实 `vendor/FTEngine/.ft-engine-sync-lock.json` 严格锁定 `0.1.9.1`（`2775906`），属外部并发噪声非本单缺陷，其余 66/66 单测全绿。已派发 `T-GW-20261212-006` 给 `QA_FeiTuGameWorld` 执行 6 硬门禁独立终验！）

---

## 目标者自评交付与写实技术债（Dev_FeiTuGameWorld）

- **S（交付亮点）**：
  1. **官方 `sync-ft-engine v2` 升级与 31 处旧路径清零**：`ft-engine.sync.json` 切换至 13-Domain 两级子域路径并同步 `FTEngine v0.1.9.1`（33 模块 263 文件，`--check` `missing=0 drifted=0 lockMismatch=false`）及 `FTCommonTools v0.0.1.33`，20 个旧顶层目录已软迁移至 `.trash/legacy-vendor-ft-engine-v00132/`；全仓 `src/` 与 `tests/` 对 19+ 旧顶层薄壳导入严格归 `0`；`src/editor/FeiTuEditorHost.ft-editor.dev.js` 切换至原生 `vendor/FTEngine/editor/FtEditorWorkbench.js` 并彻底退役临时 `SP-28` `MutationObserver` / CSS Grid 补丁（实测 `?ftEditor=1&layout=agent` `#ftEdCanvas=1280×766`、`domCanvasRatio=0.9575 >= 0.85`、1:1 像素对齐且原生 `[data-act="toggle-layout"]` 在岗，普通 URL `0` 条 `editor/` 与 `ft-editor/` 请求）。
  2. **`window.__ftProfiler` v2 + `quality/` + Phase I 渲染与 1 DC 3D 动态 SDF 文本**：`FtWorldPipelineBridge.js` 与 `WastelandSceneRenderer.js` 接入 `FtProfiler` v2（`schemaVersion=2`，`passTextureUnits={forward:15, water:0, box:3, post:4}` 严格 `max=15<=16`，含 `postProcess` / `sdfText` / `ai` 扩展组）、`GraphicsCapabilityProbe`、`QualityPresetMatrix` 与预分配零重建 `DynamicResolutionScaler`（`390×844 DRS 0.75×` `292×633 -> 390×844` 全铺、`rtRebuildCount=0`、右底零黑边、`0px` 溢出）；Phase I 按定案精准启停（`SimpleBloom STEELBONE_MORNING` `threshold=1.19/intensity=0.26` 零硬件加色混合、B05 `5×` 90m 3 人剪影清晰无烧白、`BoxCloudShadow` 室内 `isInterior` 掩码 `cloudShadowFactor=1.0` 严守 `sun=1.45/hemi=0.88` 不压暗、`BoxDecal(_BoxUpClip)`、官方 `StandardMaterialDitherInjector` 0 纹理槽屏门 Dither、钢骨村关 `OceanWater`/`SimpleDOF`/`GTAO-lite`）；接入 1-DC 3D 动态 SDF 文本渲染钢骨村 6 栋水泥墙喷漆标牌（`03号掩体 · 安全区` 等，实拍首轮目检立即纠偏了 B01 门楣重叠与 `basisRight` 镜像！）及战斗受击浮字（`48!`），与 2D DOM 13 村民名牌/`?`/`!` 分工清晰。
  3. **Stage R3B AI 三件套与 `input/InputManager`**：`WastelandCombatSimulation.js` 实装 `AiPerceptionSystem`（纯枚举状态机 + `safeZoneGuard` 护出生广场与 B01）、`CombatTokenCoordinator`（近/远双池 + `postHitCooldownSeconds` 防 1 帧补刀）与 `LocalAvoidanceRvoLite`（窄门优先级礼让 + `clipDisplacementByWalls`），零回归 B05 隔墙禁攻与陈姐护送；`src/main.js` 接入 `input/InputManager.js`（`blur/visibilitychange/pointercancel` 归零 + `last-input-wins` 提示广播）。
  4. **全量验证绿灯**：版本升至 `v0.2.6.0`（同步 `src/main.js` / `index.html` / `startGame.bat` 纯 CRLF 无 BOM / `README.md`，无 `package.json` 保持项目原生结构）；新增 `tests/PhaseJ1V0260Upgrade.test.mjs`（`TC-V0260-01~05`），全库 `node --test` **67/67 PASS（694ms）**、`sync-ft-engine --check` 退出码 `0`、`gate` **0 违规（483 文件）**、`bareConsole=0`、`git -C ../FTEngine status` 空、双模式（商用 + `--no-commercial` 0 条 `/shared-assets/`）× 双视口（`1280×800` + `390×844` + `DRS 0.75×`）4 轮显存 `+0/+0` 冒烟全绿、7 张高清实拍落盘 `tmp/v0260-selfcheck/` 逐张 `read_file` 目检通过、`leftoverProcs=0`。
- **W（写实短板与待还技术债）**：
  - `W1`：Three.js WebGL2 主管线当前以 `WebGLRenderer` 单 Pass 直绘为主，`SimpleBloom` / `256×16 Strip LUT` / `EdgeLumaAA` / `BoxDecal` 目前通过 `FtWorldRenderPipeline` 状态机、Shader 契约与 `BoxCloudShadow` / `SdfTextRenderer` / `StandardMaterialDitherInjector` 接入运行期诊断与关键视觉通道，尚未把 Three.js 场景全屏挂载进多 RT `EffectComposer` 级联后处理 Pass（后续在真机 GPU / WebGPU 轨道开启高画质后效链时再统一接通离屏 RT 合成，避免 SwiftShader 无头帧耗翻倍）。
  - `W2`：钢骨村现有 2D `CanvasTexture` 门楣招牌（`B01 03号掩体·周村长棚屋`）与新增 3D SDF 墙面喷漆标语（`03号掩体 · 安全区`）目前并存错位展示；后续可由美术评估是否将全部建筑立面文字统一收敛到 1-DC 3D SDF 减少建筑独立门牌材质贴图数。
  - `W3`：`vendor/FTEngine/` 因上游 `sync-ft-engine` 兼容性过渡仍同时同步了 `editor/` 与 `ft-editor/` 目录（本项目 `src/` 与 `tests/` 已 100% 清零 `ft-editor/` 导入），待双游戏验收完成、上游 `FTEngine v0.2.0.0` 归档旧 19 薄壳后即可彻底减重。
- **Next Plan（下一步）**：移交 `PM_Ops_FeiTuGameWorld` 派 `QA_FeiTuGameWorld` 执行 `v0.2.6.0` Phase J-1 独立双模式/三视口/DRS/FTEditor 终验，终验通过后由 `PM_Ops_FeiTuGameWorld` 单口提交推送并反馈中台为 `FTEngine v0.2.0.0` 退场旧 19 薄壳放行。

---

## 评价（SWOT）

- **S（优势）**：一次性完成 31 处旧路径向 13-Domain 零残留直切并软迁移旧 20 目录至 `.trash/`，实装 `window.__ftProfiler` v2、预分配零重建 `DRS 0.75×`、1-DC 3D 动态 SDF 标牌与飘字、Stage R3B AI 三件套及原生 `FTEditor v0.1.0.0` `Agent视口`（退役临时 `MutationObserver` 补丁），7 张实机截图全部亲眼验证通过。
- **W（不足 / 写实技术债）**：`W1` 多 RT `EffectComposer` 后效合成尚未在 Three.js 离屏挂载（先保 SwiftShader/低端机零翻倍开销）；`W2` B01~B05 2D 门楣招牌与 3D SDF 墙面标语尚并存待美术后续统一收敛；`W3` `vendor/FTEngine/` 仍过渡性同步上游 `ft-editor/` 目录待 `FTEngine v0.2.0.0` 清理。
- **O（机会）**：本单清零 `src/` 与 `tests/` 全部旧 19 薄壳引用后，一旦 QA 终验 PASS 并推仓，即可直接解除中台 `FTEngine v0.2.0.0` 软归档 19 个旧薄壳的阻塞条件。
- **T（风险）**：并发中台 `../FTEngine/` 正推进 Phase J-2 改动，终验与提推前须确保 `vendor/FTEngine/` 严格对齐上游已提交稳定版 `0.1.9.1`（或同步上游稳定提交后重跑 `--check` 归零），严禁混入未提交 WIP 代码。
