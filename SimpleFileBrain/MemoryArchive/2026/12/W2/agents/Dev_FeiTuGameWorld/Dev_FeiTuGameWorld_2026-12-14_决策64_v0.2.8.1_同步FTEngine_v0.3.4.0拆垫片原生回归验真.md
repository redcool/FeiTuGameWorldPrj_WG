# 工单 `T-GW-20261214-001`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: 决策 #64 夜班 Round 2 Step C（`FeiTuGameWorld v0.2.8.1`）：同步 `FTEngine v0.3.4.0` + `FTCommonTools v0.0.1.42`、拆除本地 r170 视口/后效/水体垫片并原生验真
- **内容**:
  - **背景**：中台 Round 2 Step B 已 100% 清零你们在 `v0.2.8.0` 实战反哺的全部 8 条引擎/工具缺陷并封版 **`FTEngine v0.3.4.0`（`15acca8`）** + **`FTCommonTools v0.0.1.42`（`f5164a2`）**（顶层 `PM` 已初验 2 图全绿 PASS！）。现在进入 **Round 2 Step C（去垫片原生实战核验）**！
  - **硬交付清单（独占 `FeiTuGameWorld/`，严禁触碰中台仓库、零物理删除、零自行 Git）**：
    1. **同步最新双底座（0 漂移）**：运行 `sync-ft-engine` 同步 **`FTEngine v0.3.4.0`**（确认 `--check` 退出码 `0`）并同步 `FTCommonTools v0.0.1.42`；
    2. **拆除全部 Round 1 临时本地绕过垫片，改直调原生引擎修复**：
       - **彻底移除 `ThreePostProcessComposer` 本地 r170 视口/shadowMap 垫片与 `renderer.info` 补丁**，直接使用原生 `v0.3.4.0` `bindOffscreenSubrect` 与 `sceneDrawCalls` 统计；
       - 移除本地 `loadLutForPreset` `fetcher` 绕过与 `webglcontextrestored` 手动重复转发（确认原生自动监听且 0 双重重建）；
       - 移除本地 `waterLevelMeters`/`originShiftTotal`/`applyDeformStamp` 键名绕过与 `FtEditorWorkbenchQaProbe` `commandBridge` 补丁；
       - 复核 `ReleaseBundleAuditor` 无需任何绕过即 0 违规放行 `FeiTuEditorHost.ft-editor.dev.js` 同时严保 `0 KB` 剥离；
    3. **升版 **`v0.2.8.1`** + 原生回归实测与诚实回报**：
       - 补齐断言「原生无垫片下 `1280×800` & `390×844 DRS 0.75×` 零裁切、`sceneDrawCalls > 1`、`ReleaseBundleAuditor` 0 违规、`sync-ft-engine --check` 0 漂移」的回归单测；
       - 全量 `node --check` 0 错、`node --test` 100% PASS、`gate --check-legacy-shims` 0 违规、双模式×双视口 4 轮显存 `+0/+0` + 实拍 4 张同位原生对比图至 `tmp/v0281-selfcheck/`（含 `1280×800` 钢骨村 / `390×844 DRS 0.75×` / 白河弹坑水体 / `?ftEditor=1`）逐张 `read_file` 目检；
       - **在回执中明确写出「Round 2 原生验真后是否仍发现任何引擎/工具新缺陷（如无请明确写 `0 P0 / 0 P1 / 0 P2`）」**，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
- **状态**: `[DONE]`（创建于 `2026-12-14 00:09` · 完成于 `2026-12-14 00:15` · PM 初验于 `2026-12-14 00:18` · 完成度 `100` · `write_domain: code`）
- **目标者自评 [0-100]**: `91`（85 分反通胀基准：0 漂移同步 `FTEngine v0.3.4.0` + `FTCommonTools v0.0.1.42`、100% 彻底拆除 7 类 Round 1 本地垫片直调原生、用真实 Three.js r170 写死无垫片回归单测 `TC-V0281-01`、79/79 全绿 + 双模式 4 轮 `+0/+0` + `--editor-check` PASS + 4 张同位原生实拍逐张 `read_file` 目检 PASS；诚实短板 `W1~W2` 见下）
- **发起人终评 [0-100]**: `90`（按纪律第 24 条 85 分反通胀基准：达标优等顶格，待 `QA 002` 原生复测签发后单口发布 `v0.2.8.1`！PM 独立复核全绿：`FTENGINE_DIRTY=0(15acca8)`、`FTCOMMON_DIRTY=0(f5164a2)`、`sync-ft-engine --check` 退出码 `0`（`0.3.4.0` 34 模块 313 文件 0 漂移）、`49/49` 语法零错、`79/79 PASS`、`gate --check-legacy-shims` 0 违规（680 文件）/ 0 旧薄壳（30 文件）、`postRendererProxy` 全仓 0 残留、`startGame.bat` 848B 纯 CRLF（`v0.2.8.1`）、`README.md` 同步；4 张 `tmp/v0281-selfcheck/` 原生实拍图逐张 `read_file` 目检全部 PASS，确认 Round 1/2 全部 8 条反馈项 100% 原生清零、`0 P0 / 0 P1 / 0 P2`！）
- **Round 2 原生验真新缺陷结论**: **`0 P0 / 0 P1 / 0 P2`（未发现任何新引擎/工具缺陷，Round 1/2 全部 8 条反哺项均已原生清零！）**
- **Next Plan**: 待 `PM_Ops_FeiTuGameWorld` 初验并派 `QA_FeiTuGameWorld` 极速复测签发 `v0.2.8.1`；后续推进 `v0.3.0.0` 业务内容（`WeaponEquipmentTable.csv`、B02 车床强化、白河断桥多阶段 Boss 与四主角切换）及按需评估接入 `FTEngine v0.3.4.0` 新增的 `ShellFur` / `SSPR` 挂载器。

## 执行自检与诚实短板（W）
1. **双底座 0 漂移同步**：
   - 运行官方 `sync-ft-engine` 同步 **`FTEngine v0.3.4.0`（`15acca8`，34 模块 313 文件，`added=6 updated=19 unchanged=288`）**，`--check` 退出码 `0`（`missing=0 drifted=0 lockMismatch=false`）；
   - 运行 `sync-common-tools.mjs` 同步 **`FTCommonTools v0.0.1.42`（`f5164a2`，55 文件）**。
2. **全部 Round 1 本地垫片彻底拆除（源码守卫全锁死）**：
   - `src/render/FtV0330EffectsSubsystem.js`（净减 54 行至 481L `<= 600L`）：彻底移除 `postRendererProxy`（`new Proxy` r170 视口/shadowMap 垫片）、手动 `renderer.info` DC 补丁、`loadLutForPreset` 手动 `fetcher` 绕过、`render()` 内 `cachedLut` 覆盖补丁与重复调用 `postComposer.onContextRestored()`，改直传原生 `renderer`、直读原生 `postComposer.getDiagnostics().lastRender.sceneDrawCalls / totalDrawCalls / sceneTriangles`、直调 `postComposer.loadLutForPreset(stageId, { mode })` 与原生自动 `webglcontextrestored` 监听（实测单次派发 `contextRestoreCount: 0 → 1` 零双重重建）；
   - `src/render/BaiheShallowWaterAndCraterPatch.js`：彻底移除 `setBaiheActive()` 手动 `waterMesh.position.set(cfg.centerX + originShiftX, ...)` 漂移坐标垫片（实拍验证 `FTEngine v0.3.4.0` 原生挂载 `waterMeshPos=[50, 0.06, 36]` 精确匹配 `originShiftTotal=[-200, 0, -100]`），并改直调原生 `adapter.stampCrater({ x, z, radius, depth, rimHeight })`（真实引爆 `barrel_2_1_a` 返回 `applied=true, affectedCells=8, updatedVertices=57`）；
   - `src/editor/FeiTuEditorHost.ft-editor.dev.js`：彻底移除 `globalThis.__ftEditor.commandBridge = { ... }` 本地补丁（实测原生 `FtEditorWorkbenchQaProbe` 已内置 `commandBridge` 且 `--editor-check` `bridge=true` PASS）；
   - `src/main.js`：彻底移除 `['.', 'editor', 'FeiTuEditorHost.ft-editor.dev.js'].join('/')` 绕过，改直写原生 `import('./editor/FeiTuEditorHost.ft-editor.dev.js')`，实跑 `WebBundlePackager + ReleaseBundleAuditor` 0 违规通过且 `dist-web/` 严格 0 KB 剥离 `editor/` 与 `static-dev-server/`。
3. **升版 `v0.2.8.1` + 全量自动化门禁与 4 张同位实拍目检**：
   - 同步更新 `src/main.js`、`index.html`、`README.md` 与 `startGame.bat`（纯 CRLF 无 BOM）至 `v0.2.8.1`；
   - 新增 `TC-V0281-01`（真实 Three.js r170 验真无垫片 `1280×800` & `390×844 DRS 0.75×` 零裁切、`sceneDrawCalls > 1`、原生单次 `webglcontextrestored`、7 类垫片零残留源码守卫）；
   - `node --check` `35/35` 0 错、`node --test` **79/79 PASS（1.60s）**、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` **0 违规（680 文件）/ 0 旧薄壳**；
   - 双模式 `smoke`（`SharedAssets --editor-check` + `--no-commercial`）× 双视口 × 4 轮显存采样严格 **`+0/+0`**、`0` ConsoleErr / `0` PageErr / `0` HTTP>=400、`0px` 溢出；
   - 4 张同位原生实拍落盘 `tmp/v0281-selfcheck/`（`01_native_steelbone_1280x800.png`、`02_native_mobile_drs075_390x844.png`、`03_native_baihe_water_crater.png`、`04_native_fteditor_v2.png`），均已 `read_file` 逐张像素级目检 PASS。
4. **诚实短板（W）**：
   - **`W1`**：`BaiheShallowWaterAndCraterPatch.js` 仍保留白河 `(2,1)` 业务侧局部 `72×56m` 河岸补丁网格（因大世界区块地坪仍为 `y=0` 平面，需靠该补丁承接北岸凹陷弹坑视觉与 0 VRAM 休眠），待未来升级真地形区块后即可完全退场。
   - **`W2`**：`FTEngine v0.3.4.0` 新增的 `ShellFur` / `SSPR` 挂载器本轮定位为「去垫片回归验真」故按范围未额外接入业务场景，留待下轮内容迭代按美术预算评估启用。
- **评价**: （待完工后由 `PM_Ops_FeiTuGameWorld` 验收并派 `QA` 极速复测签发）
