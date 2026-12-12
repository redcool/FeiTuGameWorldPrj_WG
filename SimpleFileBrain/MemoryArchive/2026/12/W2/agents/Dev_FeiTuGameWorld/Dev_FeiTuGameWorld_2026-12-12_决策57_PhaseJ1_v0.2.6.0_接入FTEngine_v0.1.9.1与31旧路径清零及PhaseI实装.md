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

- **当前状态**：`[DISPATCHED]`
- **完成时间**：（待完工填写）
- **目标者自评（0-100）**：（待完工填写）
- **发起人终评（0-100）**：（待验收填写）

---

## 评价（SWOT）

（待 `PM_Ops_FeiTuGameWorld` 验收填写）
