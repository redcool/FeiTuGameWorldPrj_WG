# 圆桌评审意见 — `FTGraphics` 与 `WorkerJobSystem` 零拷贝设计案（`Dev_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261214-GRAPHICS-JOBS` / `T-GW-20261214-007`（纯 `.md` 只读评审 · 零改码 · 维持 `v0.2.8.3`）
- **对照基线**：`FeiTuGameWorld v0.2.8.3` (`963ae79`) × `FTEngine v0.3.5.0` (`14c9503`) × `FTCommonTools v0.0.1.42` (`f5164a2`)

## 一、总评与 `PM #1~#6` 逐项表态
- **总评**：**全面赞同两份设计案与 `PM #1~#6`**。不重造 Three.js、仅收口 6 组跨 API 原语，以及严守 Transferable 归还池不依赖 SAB/COOP/COEP，完全契合 `GW` PC/SteamDeck/移动端跨端离线大世界架构。
- **PM #1（DAG 防循环）**：**赞同**将 KTX2 头解析与 `vkFormat` 守门下沉至 `rendering/common/`，`rendering/graphics/` 严格 0 导入任何上层渲染子域。
- **PM #2（双轨诚实拆口）**：**强赞同**拆 `renderBackend` 与 `computeBackend`；`GW` 在 `WastelandSceneRenderer.js:49` 外部传入 `WebGLRenderer`，`renderBackend` 必须诚实报 `'webgl2'` 绝不虚报 WebGPU。
- **PM #3（2 段子域防膨胀）**：**赞同**零 `../` 向上重导出 + `ZeroCopyJobChannel` 依赖注入 `workerJobSystem`，保持 2 段子域按需订阅零冗余。
- **PM #4（Module Worker 闭环）**：**强赞同**纯静态相对导入 + `WebBundlePackager`/`ReleaseBundleAuditor` 同步白名单保活 `*.worker.js`（防重演 `R2-DEF-08` 误拦）+ `file://`/Node 下逐字节一致降级。
- **PM #5（防丢缓冲/防 subarray 炸毁）**：**强赞同** Worker 内 `try/finally` 100% 归还 `ArrayBuffer`，以及强断言 `byteOffset===0 && byteLength===buffer.byteLength`（防误 detach `GW` 共享合批大缓冲）。
- **PM #6（Wave 1→3 正交并轨）**：**赞同**三波节奏；建议 `GW` 于 **Wave 3** 一次性平滑直连，Wave 1/2 严保向后兼容不打断 `v0.3.0.0` 内容研发。

## 二、动作大世界接入 `FTGraphics` 契约审查（对照 `GW v0.2.8.3` 实码）
1. **5 行直连 `createFTGraphics` 必须补齐的 5 项契约能力**：
   - **同步首帧/单测兼容**：`createFTGraphics` 为 `async`，须补 `createFTGraphicsSync` 或允许 `FtWorldRenderPipeline` 支持 `attachGraphics(gfx)` 懒绑定，否则会打断 `GW` 同步启动链与 80 条同步 Node 单测；
   - **DC 口径内生统一**：由 `FTGraphics` 在 `bindRenderTarget`/`render` 内自动采集 `sceneDrawCalls / totalDrawCalls / sceneTriangles` 直写 `FtProfiler`，彻底取代 `GW` 在 `FtV0330EffectsSubsystem.js:369` 与 `FtWorldPipelineBridge.js:1261` 的双点手工透传；
   - **失上下文单次幂等广播**：由 `FTGraphics` 唯一托管 `webglcontextlost`/`restored` 并广播给已登记子模块（收敛 `WastelandSceneRenderer.js:59-67` + `FtWorldPipelineBridge.js:1479`），保证 `contextRestoreCount` 严格 `0→1` 零双重重建；
   - **显式 0-VRAM 休眠原语**：`createRenderTarget / createTexture*` 需配对 `suspendResource / resumeResource`，承接 `GW` 钢骨村 `0,0` 水体/白河地形 `0 VRAM` 休眠与离区即释；
   - **纹理槽记账与漂移一致性**：自动累加并守门 `max(passTextureUnits) <= 16`，且与 `pipeline.applyOriginShift(dx,dy,dz)` 三参单口同步避免二次平移。
2. **Phase G-B 内部重构 4 条零回归红线**：① `390×844 × DRS 0.75×` 零黑边且 `rtRebuildCount===0`；② `uInteriorBlend=1.0` 室内不压暗（`sun=1.45/hemi=0.88`）；③ 全链 `0` 硬件 `AdditiveBlending`；④ 7 个内部渲染模块既有公开导出签名 100% 零破坏。

## 三、`WorkerJobSystem` 零拷贝优先级与大世界避坑
1. **`GW` 真实收益排序**：**`P0-1`（KTX2/64 帧海面后台解码，直消切区 `15~60ms` 尖刺，与 `AssetManager` 完美互补）> `P1-3`（9 区块 SAH BVH 构树 + `1MB 64³` 云噪，消除跨区入场与冷启阻塞）> `P0-2`（青岩 `v0.3.0.0+` 200+ 群怪 FlowField Ping-Pong）**；`<0.1ms` 热路径（`SoulsCameraRig`、`AnimationStateMachine`、单帧 `BoxScan`）坚决留主线程。
2. **`±100m` 漂移与过期帧 3 条必防暗坑**：
   - **纯逻辑坐标求解**：`GW` 每 `96m` 整格漂移（`WastelandCombatSimulation.js:857`），送入 Worker 的 FlowField/BVH 坐标必须为**未漂移逻辑坐标**，严禁传渲染坐标防返回网格整体错位 `100m`；
   - **`originShiftEpoch + generationId` 双令牌归还**：跨区漂移/瞬移/读档时递增 `epoch` 并触发 `AbortToken` 取消旧区块作业，过期结果到达主线程后**必须先将 `ArrayBuffer` 归还池再丢弃数据**（防泄漏 + 防倒灌）；
   - **连爆脏区合批**：白河多油桶同帧连爆改写局部代价图时，主线程先合并为单次 `dirtyRect` 再派发，避免并发写同一 `backBuffer`。

## 四、精简 4 行 SWOT（`GW` 动作大世界视角）
- **S（优势）**：一处封死 r170 视口/上下文/混合/KTX2 暗雷，配合零拷贝归还池直击大世界切区解码、构树与群战寻路三大真瓶颈，且零 SAB/COOP/COEP 门槛。
- **W（短板）**：`createFTGraphics` 异步化与异步 Worker 1 帧交付窗口会增加首帧初始化与 `±100m` 漂移期状态同步复杂度，需在契约层用同步懒绑与双令牌兜底。
- **O（机会）**：Wave 3 接通后，`GW` 可直接退役本地多层桥接胶水并无痛承接 `v0.3.0.0+` 青岩百怪群战、高密废土流式块与未来 WebGPU Compute 提速。
- **T（风险）**：若 Phase G-B 破坏既有导出或 Worker 漏归还 `ArrayBuffer` / 误移交 subarray，将直接导致 4 轮显存 `+0/+0` 破功或主线程渲染崩坏，必须以 `PM #1~#5` 自动单测红线硬门禁锁死。
