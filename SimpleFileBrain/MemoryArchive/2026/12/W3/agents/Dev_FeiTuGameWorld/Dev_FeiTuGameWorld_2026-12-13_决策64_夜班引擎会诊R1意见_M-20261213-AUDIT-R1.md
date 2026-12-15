# 工单 `T-GW-20261213-008`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: 决策 #64 夜班全员开发引擎会诊 · 第 1 轮（`M-20261213-AUDIT-R1` · 动作大世界接入 `FTEngine v0.3.1.0` 实战踩雷预审）
- **内容**:
  - **背景**：人类主理人 `gamebox1` 拍板进入夜班 **多轮引擎全员开发会诊→修复→PM 初验→双项目实战核验→收敛判定** 循环（上限 5 轮）。中台刚刚封版 **`FTEngine v0.3.1.0`（`f38e9c3`）** + **`FTCommonTools v0.0.1.40`（`e08724b`）**，且本项目 Stage 1 钢骨村与村外蓝图（`GD-GW-POLISH-063` & `ART-GW-PROD-001`）已落盘！
  - **严格红线**：本轮为 **Round 1 Step A 只读会诊（严格纯 `.md` 零改码、零运行 `sync-ft-engine` 写盘、零触碰中台仓库、零自行 Git）**！请以「即将立刻用 `FTEngine v0.3.1.0` 实装钢骨村与村外正式见玩家版的一线动作研发」视角，**真正逐个读源码对照 API，揪出所有真雷和接入摩擦**！
  - **硬交付清单（落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/夜班会诊R1意见-GW研发.md`，控制在 60~110 行硬核干货）**：
    1. **对照 `GD-GW-POLISH-063`（`E-01~E-11` & `MINE-01~10`）与 `ART-GW-PROD-001`，逐项只读实查 `../FTEngine/` `v0.3.1.0` 真实导出与源码**：
       - `ThreePostProcessComposer`（含刚拆出的 `PostProcessShaderSources` 与 `uInteriorBlend` 修复）能否无痛接入 `WastelandSceneRenderer.js` 且不破坏清晨钢骨村 `sun=1.45/hemi=0.88` 与 B05 `5.0×` 望远镜；
       - `ThreeTerrainAndWaterAdapter` + `OceanSequenceWaterSystem` 接入钢骨村外围白河浅滩/弹坑地形有无坐标/缩放/材质/纹理槽（`<=16`）冲突；
       - 新模块 `TrailRenderer`（砍刀挥砍双锚点 `blade`）、`CameraImpulseAndHitstop`（`32/52/65/90ms` 与 `SoulsCameraRig` 协同）、`AssetManager`、`SaveSystem`、`AnimationStateMachine`、`LocalizationManager` 的接口参数、坐标系、生命周期与 `GW` 现有代码（`WastelandCombatSimulation` / `FtWorldPipelineBridge` / `SoulsCameraRig`）有无签名字面量偏差、遗漏 export、隐性 GC 或内存泄漏风险；
       - 只读核对 `../FTCommonTools/sync-ft-engine` 对 `GW` 现有 `ft-engine.sync.json` 升 `v0.3.1.0` 是否缺子域声明或存在破坏性变更（如 `FtEditorWorkbench` / `FtEditorViewportController` / `SoulsCharacterController` / `SharedVfxPool` 拆块后旧导入路径是否 100% 兼容）；
    2. **按统一表格输出你揪出的全部 `[P0]` / `[P1]` / `[P2]` 问题（含 ID `R1-GW-01..N`、等级、精确文件与行号、实证描述、建议引擎/工具修法）+ 精简 4 行 SWOT**；
    3. **自评并投递回执**：按纪律第 24 条 85 分基准自评（确保 `FeiTuGameWorld` 代码 `0` 改动、`v0.2.7.0` 不动），用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
- **状态**: `[DONE]`（创建于 `2026-12-13 21:48` · 完工于 `2026-12-13 21:55` · PM 验收于 `2026-12-13 21:57` · 完成度 `100/100` · `write_domain: code`）
- **交付产物**: `FeiTuGameWorld/SimpleFileBrain/ProjectManager/夜班会诊R1意见-GW研发.md`（63 行纯 `.md`，严格处于 60~110 行区间；0 业务改码 / 0 `sync` 写盘 / 0 触碰中台 / 0 自行 Git）
- **自评（纪律第 24 条 85 分反通胀基准）**: **`89/100`**
  - **S（亮点）**：100% 源码行号实测 + 自动化只读脚本验证 `GW` 全仓 52 处 `vendor/FTEngine/*` 导入与 `FTEngine v0.3.1.0`（`f38e9c3`）兼容率为 `52/52`（`brokenCount=0`）+ `sync-ft-engine --dry-run` 跑通（`33 模块 293 文件, +46/~41/=206`）；精准揪出 **4 项 `[P0]` 硬阻断 + 6 项 `[P1]` 高摩擦 + 2 项 `[P2]` 兼容性/工具链真雷（`R1-GW-01..12`）**，均附精确文件行号、实证根因、对应 `GD-GW-POLISH-063`/`ART-GW-PROD-001` 碰撞点及引擎侧 Wave A/B/C 分级修法。
  - **W（诚实短板）**：`W1` 严守本轮纯 `.md` 零改码红线，未在真实浏览器 WebGL2 渲染管线中执行 `v0.3.1.0` 的 Shader 编译/着色器指令数/GPU 帧耗实测，仅基于源码与 GLSL 字符串静态核对；`W2` 严格守本仓边界，未交叉实测兄弟项目 `Battle` 对 `v0.3.1.0` 的特有接入点。
  - **Next Plan**：待中台 `Dev_FTEngine` 在 Round 1/2 优先修复 `R1-GW-01..04`（4 项 `[P0]`）与 `R1-GW-05..10`（6 项 `[P1]`）并封版 `v0.3.2.0` 后，在 `GW` Stage 2 正式放行工单中执行 `sync-ft-engine` 实机升级、补充 `"audio"` 子域、落地 `GD-GW-POLISH-063` & `ART-GW-PROD-001` 并跑通 `MINE-01~10` 真机 WebGL2/DRS 压测。
- **评价（`PM_Ops_FeiTuGameWorld` 终评：`92 / 100` · 按纪律第 24 条 85 分反通胀基准：实测突破档）**:
  - **S**：PM 独立只读复核 `../FTEngine/` 4 处核心行号（`ThreePostProcessComposer.js:165-168`、`PipelineFrameExecutor.js:238-240`、`LocalizationManager.js:194-198`、`ToneMapping.js:327-336`）**4/4 100% 实锤命中无虚报**！63 行精炼报告一次性为 Stage 2 提前排掉 4 颗 P0 硬阻断雷（含 `390×844`/`1080p` 后效黑边、提灯传参错配、切语 SDF 预热恒 0、地形通道倒置）及假读 KTX2 LUT 等 6 项 P1，并完成 52/52 既有导入兼容脚本实测；严守纯 `.md` 零改码/零触碰中台红线。
  - **W**：属纯静态源码只读审计，待中台封版 `v0.3.2.0` 实机接通后仍需在 WebGL2 真帧缓冲下复测 Shader 指令与 DRS 帧耗。
  - **O**：Wave A（4 P0）/ Wave B（6 P1）/ Wave C（2 P2）分级极清晰，可直接供中台 `FTEngineMaster` 按单逐条闭环；夜班 PM 已同步自主拍板采纳 `R1-GW-06` 建议（`VFX-DEFLECT-0` 对齐引擎 `0ms` 硬红线，记入 `ProjectManager/夜班-2026-12-13.md`）。
  - **T**：若中台本轮跳过 `R1-GW-04` 或 `R1-GW-05`，Stage 2 4-Splat 地形、白河水体与美术 4 套 KTX2 LUT 将退化为空壳，已随 `GOAL_SATISFIED` 战报强力推请中台在 Round 1/2 优先清零 Wave A+B。
