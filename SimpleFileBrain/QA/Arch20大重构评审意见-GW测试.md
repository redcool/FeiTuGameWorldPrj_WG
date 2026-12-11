# `DESIGN-ENG-ARCH-2.0 v1.1` 大重构总纲评审意见（`QA_FeiTuGameWorld` · 实机测试与性能压测视角）

- **会议 / 工单**：`M-20261211-001` · `T-GW-20261211-006` | **评审人**：`QA_FeiTuGameWorld` | **日期**：`2026-12-11`

## 1. 明确表态：有条件赞同立项，强烈支持 `Stage R3` 拆为 `R3A / R3B / R3C`
- **总体同意**按 `13 Domain + Plugins/` 与 L0→L4 单向 DAG 推进 Strangler-Fig 渐进重构，高度赞同将 `profiler/` 与 `quality/` 提升为独立 L1 顶级域（根治测试脚本私读内部私有字段的顽疾）。
- **强烈赞同 PM #4 将偏胖的 Stage R3 拆为 `R3A（渲染增强/后处理）→ R3B（AI 深化 6 件套）→ R3C（audio/network/input/ui 四大交互域）`**：单阶段只压测一类变量，确保每期可独立完成真 WebGL2 截图目检与 85 分基准清零，避免多域并发叠加掩盖归因；同时完全附议 **PM #1**（`editor/` 与 `ft-editor/` 双轨 0 KB 物理剥离）与 **PM #5**（吸收刚在 `v0.2.5.0` 拦截的 `SP-28` 真实 DOM/像素 1:1 断言）。

## 2. `profiler/` 唯一诊断口 `window.__ftProfiler.getSnapshot()` 必含字段契约
为让 `qa-automation-toolkit` 与各席 QA 脚本彻底停写私密 hack，建议冻结以下 **6 组零 GC 强契约字段**（带 `schemaVersion`）：
1. **渲染与画质**：`fps`、`frameTimeP95Ms`、`frameTimeP99Ms`、`drawCalls`、`triangles`、`activeTextureUnits`（硬线 `<=16`）、`backend('webgl2'|'webgpu')`、`qualityPreset`、`drsScale`、`normalMrtMode`、`aaMode`、`terrainTextureMode`；
2. **显存与稳态**：`gpuMemory: { geometries, textures, programs }`、`soakDelta: { geometriesDelta, texturesDelta }`（直出 `+0/+0` 判定）；
3. **真实 DOM 与视口（吸收 `SP-28` 教训）**：`viewport: { cssW, cssH, canvasW, canvasH, dpr, domCanvasRatio, pixelMatch1to1 }`——**严禁用公式估算替代真实 `getBoundingClientRect()` 与 `canvas.width/height` 实测**；
4. **流式与异步**：`streaming: { mainThreadUploadMs, queuedJobs, canceledJobs, workerMode('worker'|'main_fallback'), activeChunks }`、`originShiftCount`；
5. **AI 围攻与寻路**：`ai: { activeCount, lodBuckets: [near, mid, far], activeTokenHolders, maxTokens, stuckRecoveries, flowFieldRebuildMs }`；
6. **稳定性与零 GC**：`contextLostCount`、`contextRestoredCount`、`runtimeDomAllocations`（头顶 UI 0 分配红线）、`warningCount`。

## 3. 关键新模块最易隐藏回归的高危测试门禁（自动断言 + 多帧目检）
- **`GraphicsCapabilityProbe`（降级与失上下文）**：① 实测 `?backend=webgpu` / `?backend=webgl2` / Mock 禁 WebGL2 三分支，禁 WebGL2 须弹清晰中文提示且 **0 未捕获异常、非白屏**；② 用 `WEBGL_lose_context` 主动触发 `loseContext()` → 1.5s 后 `restoreContext()`，断言 `contextLostCount===1 && contextRestoredCount===1`、天空云/探针/Shadow Atlas 全重建、显存净增 **`+0/+0`**（不漏旧资源）且截图非黑屏。
- **`quality/` 四档 + DRS 动态分辨率**：① `Low→Medium→High→Ultra→Low` 往返 2 轮切档，`programs/geometries/textures` 零泄漏、`activeTextureUnits <= 16`、B05 `5×` `90m` 望远镜四档清晰；② 强设 `drsScale=0.75` 时，仅允许 3D 渲染缓冲降分辨率，**DOM HUD、头顶标牌投影与 `FTEditor` 视口必须维持 `1.0×` 精准对齐不偏位不拉糊**，切回 `1.0` 恢复 `pixelMatch1to1===true`。
- **`EdgeLumaAA` & `LightweightDepthTAA`**：① `EdgeLumaAA` 静止帧开/关差分断言 **0 整体 `0.5px` 画面偏移** 且 DrawCall 增量 **`=== 0`**；② `LightweightDepthTAA` 必拍「`180°/s` 快转 + 角色翻滚 + B05 望远镜开镜瞬切」三连帧，目检确认无重影拖尾（ghosting）、无高光闪烁、无开镜首帧历史帧串影。
- **`Dual-Paraboloid` 点光阴影 & 半分辨率 `BoxLighting`**：① 围绕篝火 360° 赤道面（`0°/90°/180°/270°`）四向实拍，目检前后半球赤道拼接线 **无硬边裂缝/漏光/阴影跳变**；② 半分辨率 `BoxLighting` 贴柱与门框边缘实拍，核验双边上采样无光晕漏穿墙体。
- **§5.8 AI 围攻与窄门防线（R3B）**：8 怪围攻 10s 断言 `activeTokenHolders <= 2` 防瞬秒；1.8m 窄门 4 怪并发通行不永久卡死；零回归钢骨村陈姐护送间距（行进 `>=0.75m` / 终态 `>=1.15m`）。

## 4. Stage R4 真实 Three.js 重载大场景压测红线与 SWOT
- **双轨压测硬门禁**（真实 `three.module.js` + GLB/KTX2 与 `--no-commercial` 双模式 × `1280×800` & `390×844` 双视口）：
  - **自动化无头（WebGL2 保底，SwiftShader 口径）**：`drawCalls <= 135`、`activeTextureUnits <= 16`、`mainThreadUploadMs <= 2.0ms`、`0` ConsoleErr/PageErr/HTTP≥400、`0px` 溢出、**4 轮跨区块流式移动 + 切档稳态显存严格 `+0/+0`**（严禁拿软光栅低 FPS 误判真机性能）；
  - **真机硬件联合采样（独显 Chrome / SteamDeck / 移动）**：WebGL2 桌面/Deck `>= 45 FPS`（P99 `<= 33ms`）、省电档移动 `>= 30 FPS`、真机 WebGPU `>= 60 FPS`（P99 `<= 20ms`），由 `window.__ftProfiler` 统一导出报表。
- **精简 SWOT**：
  - **S（优势）**：`profiler/` 单口化与 `quality/` 全局协同直击以往多项目测试脚本碎片化与纯公式掩盖 DOM 塌缩的痛点，可测性大幅跃升。
  - **W（不足）**：总纲尚未明确无头 SwiftShader 与真机 GPU 压测结果的分离验收口径，且 `WorkerJobSystem` 取消过期任务后的内存归还压测指标待补齐。
  - **O（机会）**：可在 `FTCommonTools/qa-automation-toolkit` 中直接对接 `window.__ftProfiler`，一套脚本通测 `FTEngine` Stage R4 与双游戏全部版本。
  - **T（风险）**：`Stage R3A` 同时引入 `RG8` MRT、双抛物面阴影与 TAA 历史缓冲，若未对 WebGL2 帧缓冲与纹理释放做上下文丢失压测，极易在切档或移动端切后台时触发隐蔽显存泄漏。
