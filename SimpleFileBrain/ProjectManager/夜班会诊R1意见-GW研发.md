# 夜班全员会诊 Round 1 意见 — 动作大世界研发（`Dev_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261213-AUDIT-R1` / `T-GW-20261213-008`（决策 #64 Round 1 Step A · 严格纯文档只读实测）
- **实查基线**：`FeiTuGameWorld v0.2.7.0` × `../FTEngine v0.3.1.0` (`f38e9c3`) × `../FTCommonTools v0.0.1.40` (`e08724b`)
- **对照蓝图**：`GD-GW-POLISH-063`（`E-01~E-11` / `MINE-01~10`）& `ART-GW-PROD-001`（`PX-01~08`）

---

## 一、全仓向后兼容性与 `sync-ft-engine` 只读实测结论

1. **拆块零破坏验证（52/52 既有导入 `100% PASS`）**：只读脚本实测 `GW` 全部 `src/` 与 `tests/` 共 **52 条** `vendor/FTEngine/*` 导入（含已拆块的 `FtEditorWorkbench`、`FtEditorViewportController`、`SoulsCharacterController`、`SharedVfxPool`），针对 `../FTEngine v0.3.1.0` 实盘导出 **`brokenCount = 0`**；同时确认此前 `v0.2.7.0` 上报的 `SoulsCameraRig.js:229` 双参问题已在 `v0.2.1.0+` 彻底根治（L227-234）。
2. **`sync-ft-engine --dry-run` 拓扑核验**：针对当前 `GW/ft-engine.sync.json` 试跑结果 `ok=true`、`engineVersion=0.3.1.0`、`modules=33`、`files=293`（`+46 / ~41 / =206`），拓扑已自动补齐 `rendering/{terrain,foliage,water,interactive-field,common}`，**但 `audio/` 不在 `rendering/pipeline` 依赖树中，未被自动同步**，升版时必须在 `ft-engine.sync.json` 显式追加 `"audio"`。
3. **专项四项红线快查**：
   - `ThreePostProcessComposer`：已改全屏均匀 `uInteriorBlend`（`PostProcessShaderSources.js:179-183`）且禁用硬件 `AdditiveBlending`，但存在 **`390×844` 竖屏被 `allocMaxH=800` 硬截断出黑边（`R1-GW-01`）** 与 **KTX2 LUT 假加载（`R1-GW-05`）**；
   - `ThreeTerrainAndWaterAdapter` + `OceanSequenceWaterSystem`：存在 **4-Splat 语义通道错位/多区块原点缺失/亮蓝水色/单角色涉水限制（`R1-GW-04`）**，且尚未与 `OceanSequenceWaterSystem` 的 64 帧 `Texture2DArray` 实线打通；
   - 新模块 6 件套：`TrailRenderer`、`CameraImpulseAndHitstop`、`AssetManager`、`SaveSystem`、`AnimationStateMachine`、`LocalizationManager` 整体结构清晰，但逐行核出 **1 个同源 `PipelineFrameExecutor` 签名真雷（`R1-GW-02`）**、**1 个 `LocalizationManager`↔`SdfTextRenderer` 静默失效真雷（`R1-GW-03`）** 及 6 项高体感接入摩擦。

---

## 二、实战踩雷与兼容性隐患汇总表（`R1-GW-01 ~ R1-GW-12`）

| ID | 等级 | 精确文件与行号 | 实证描述（源码核实） | 建议引擎 / 工具修法 |
| :---: | :---: | :--- | :--- | :--- |
| **R1-GW-01** | **[P0]** | `FTEngine/rendering/post-process/ThreePostProcessComposer.js:57-58, 165-168, 209, 358-363` | `setViewportSize` 将高钳制在 `allocMaxH(默认800)`，导致 `390×844` 竖屏与 `1920×1080` PC 输出被截断出 **`44px+` 黑边**（连 `passEnabled=false` L209 也受污染）；且 `lutIntensity` 写死构造闭包每帧覆写，无法按 `ART-GW-PROD-001` 跨区平滑插值 `0.82→0.88`。 | 拆分 `rtAllocMaxW/H`（默认抬至 `1920×1080` 或支持纵横双包络）与真实输出 `outputW/H`，Pass 4 恒用全屏 `outputW/H`；新增 `setLutIntensity(v)`。 |
| **R1-GW-02** | **[P0]** | `FTEngine/rendering/pipeline/PipelineFrameExecutor.js:55-59, 238-240` vs `animation/character-camera-rig/ExplorerLanternLightRig.js:135` | `PipelineFrameExecutor` 传单对象 `lanternRig.update({ deltaSeconds, playerPosition, zoneType })`，而 `ExplorerLanternLightRig.update(dt, heroPos, yaw)` 为三位置参且靠 `setZoneContext` 切室内；调用 `pipeline.updateFrame` 时提灯钉死 `(0,0,0)` 且室内不亮。 | L238 改为先调 `lanternRig.setZoneContext?.({ isIndoor: isInterior })`，再按三参调用 `update(deltaSeconds, scratchPlayerPosObj, 0)`；同时 `ExplorerLanternLightRig` 兼容对象重载。 |
| **R1-GW-03** | **[P0]** | `FTEngine/ui/LocalizationManager.js:189-206` vs `ui/SdfTextRenderer.js:750-764` | `prewarmSdfTextTarget` 只检测 `sdfTarget.prewarm` 或 `sdfTarget.atlas.prewarm`，而 `SdfTextRenderer` 暴露的是 `atlasManager` 且无顶层 `prewarm()`；直传 `pipeline.sdfTextRenderer` 静默返回 `warmedCount=0`，切语首帧缺字卡顿且未置 `threeAtlasTexture.needsUpdate=true`。 | 在 `SdfTextRenderer` 暴露顶层 `prewarm(chars)`（调用 `atlasManager.prewarm` 并置 `needsUpdate=true`），并在 `LocalizationManager:196` 兼容 `sdfTarget.atlasManager?.prewarm`。 |
| **R1-GW-04** | **[P0]** | `FTEngine/rendering/terrain/ThreeTerrainAndWaterAdapter.js:31-36, 272-274, 318-402, 470-536` | ① 仅纯顶点色无 4-Splat ORM 贴图采样且通道语义（`R草/G焦/B路/A岸`）与 `SharedAssets` `terrain-splat-manifest.json`（`R路/G沙砾/B草/A焦岩`）错位；② 顶点数封顶 `64×64` 且绕 `(0,0)` 采样不兼容多区块原点；③ 水体写死南北向亮蓝带、缺按需休眠 `0 VRAM` 与 64 帧 JONSWAP 接线；④ `update()` 仅支持单角色 `'player'` 涉水，无法驱动白河多怪同屏波纹。 | 增加 `worldOrigin`、`splatPalette`/4-Splat KTX2 材质选项、水体 `bounds/orientation/colors` + `setWaterEnabled(bool)` 惰性启停 + `OceanSequenceWaterSystem` 桥接，以及 `wadingActors[]` 批量脉冲接口。 |
| **R1-GW-05** | **[P1]** | `FTEngine/rendering/post-process/ToneMapping.js:325-336` | `resolveColorGradingLutResource` `fetch` 真实 `.ktx2` LUT 后直接丢弃 `arrayBuffer`，返回 CPU 程序化 `generateProceduralStripLut256x16` 像素却标注 `source: 'shared_assets_ktx2'`，美术 4 套 KTX2 LUT 实际从未生效。 | 复用 `Ktx2RuntimeTranscoder` 解析 0-Mip `RGBA8_SRGB` 真实像素上传 `lutTex`，仅解析失败时诚实回退 `source: 'procedural_fallback'`。 |
| **R1-GW-06** | **[P1]** | `FTEngine/world/camera/SoulsCameraRig.js:300-377`, `world/camera/CameraImpulseAndHitstop.js:92-95, 314-316` | `SoulsCameraRig` 未内聚 `CameraImpulseRig`，若在 `update()` 后另调 `applyToPose` 会绕过 BLAS 弹簧臂导致贴墙屏震穿墙，且 `syncToThreeCamera` 硬编码 `up=(0,1,0)` 吞掉 `rollRad`；另 `ZERO_DAMAGE_DEFLECT=0ms` 硬红线与 `ART-GW-PROD-001 §3.2` 表格 `18ms` 口径冲突。 | `createSoulsCameraRig` 支持注入可选 `impulseRig`（受 BLAS 安全距离夹紧并透传 `rollRad` 至 `up`）；建议 PM/Art 统一 `VFX-DEFLECT-0` 严守 `0ms`（对齐引擎反眩晕红线）。 |
| **R1-GW-07** | **[P1]** | `FTEngine/rendering/vfx/TrailRenderer.js:71-84, 225-230`, `TrailRibbonGeometry.js:197-247` | ① `hexToRgbTuple` 不支持 `#RRGGBB` 字符串（传 `'#E6EDF2'` 静默退回暖金）；② 缺少断带分段 `breakStrip()`，连斩/翻滚取消时 `clear()` 会瞬间掐灭旧残影，不清则会拉出跨屏鬼丝；③ 低帧无 Catmull-Rom 2 子步平滑。 | `hexToRgbTuple` 兼容 `#RRGGBB`；在环形缓冲增加 `breakMask` 跳过断带索引三角形实现零拉丝自然淡出；可选 2 子步插值。 |
| **R1-GW-08** | **[P1]** | `FTEngine/animation/AnimationStateMachine.js:203-269, 297-307, 362-377` | ① `out.blendClipA/B` 仅服务 `blend1D`，状态间 `crossFadeSeconds` 无渐变权重输出，且桥接器仅适配 `HumanoidAnimationClipPlayer` 未适配 `GW` 主角 GPU `MultiClipBlendTree`；② 转换评估在时间推进前，单次动作（如 `ROLL`）播完多滞留 1 帧才切出。 | `out` 增补 `fadeWeight` 与 `previousClipName`，提供 `applyStateMachineOutputToMultiClipBlendTree()` 薄适配，并支持 `autoExitOnFinish` 当帧无滞留切出。 |
| **R1-GW-09** | **[P1]** | `FTEngine/core/AssetManager.js:205-209, 337-344` | ① `isNoCommercial && isCommercialAsset` 下若未传 `fallbackFactory` 会穿透至 L209 调用真实 `loaderFn`，在 `--no-commercial` 触发 404；② `preloadBatch` 裸 `Promise.all` 缺 `onProgress` 进度回调（`E-11` 刚需）。 | 无商业模式无论有无工厂均硬阻断真实网络请求并返回安全占位对象；`preloadBatch(items, { onProgress })` 增加逐项进度回调。 |
| **R1-GW-10** | **[P1]** | `FTEngine/world/SaveSystem.js:33, 43, 112-143` | ① 默认 `createMemoryStorageAdapter()` 刷新即失；② `maxManualSlots` 仅进诊断未实际约束；③ 损坏隔离键 `corrupt_backup:<slot>:<ts>` 无数量上限，且写前先备援 `last_good` 使 `localStorage` 峰值占用翻倍。 | 增设 `storageMode: 'auto'`（浏览器默认 `LocalStorageAdapter`、Node 内存）；隔离备份每槽上限 `2` 份自动淘汰旧键；落盘前配额预检。 |
| **R1-GW-11** | **[P2]** | `FeiTuGameWorld/ft-engine.sync.json:5-23`, `FTEngine/ui/SdfTextRenderer.js:500-560`, `audio/DopplerAndReverbBus.js:105-160` | ① `GW` 升 `v0.3.1.0` 需手动补 `"audio"` 域；② `DopplerAndReverbBus` 仅算纯数值参数无 WebAudio `Convolver/BiquadFilter` 节点封装；③ `SdfTextRenderer` 缺 `minVisibleDistanceMeters` / 分组显隐，难满足 `ART-GW-PROD-001 §4.1` 望远镜近距 `<18m` 隐路牌。 | `SdfTextRenderer` 补 `minVisibleDistanceMeters` 与 `setGroupVisible(tag, flag)`；`audio/` 补轻量 `WebAudioReverbNodeAdapter`；`GW` 同步单补 `"audio"`。 |
| **R1-GW-12** | **[P2]** | `FTEngine/rendering/post-process/ThreePostProcessComposer.js:249-257, 370-387`, `rendering/box-render/BoxCloudShadowPass.js`, `rendering/foliage/FoliageWindAndGrassSystem.js` | ① `ThreePostProcessComposer.render()` 每帧 `new` 覆写 `lastRenderMetrics`/`baseViewport` 有微 GC；② `BoxCloudShadowPass`、`BoxScanVolume`、`FoliageWindAndGrassSystem` 仅含算法与 GLSL 片段，缺一键 `mount*ToThree()` 门面导致两游重复写胶水。 | `ThreePostProcessComposer` 原地复用预分配 metrics 槽位；按 8 号文档工具类哲学为 BoxScan/Foliage/Ocean 补薄 `mount*ToThree()` 复用入口。 |

---

## 三、对照 `GD-GW-POLISH-063` / `MINE-01~10` 的 Round 1 修补优先级建议

为便于中台 `FTEngineMaster` 在本轮收敛中一把打穿核心阻塞、避免两游 Stage 2 重复打业务临时补丁，建议按三档顺序落盘：

1. **Wave A（P0 阻断必修，直接对应 `MINE-01 / 02 / 05 / 06`）**：
   - **`R1-GW-01`（后效视口裁切）**：解除 `ThreePostProcessComposer.setViewportSize` 对竖屏 `390×844` 与 `1920×1080` 的 `allocMaxH=800` 硬截断，确保 Pass 4 永远输出全屏并补 `setLutIntensity(v)`；
   - **`R1-GW-02`（提灯签名）**：修正 `PipelineFrameExecutor.js:238-240` 调用 `ExplorerLanternLightRig.update` 三位置参 + `setZoneContext`；
   - **`R1-GW-03`（切语预热）**：给 `SdfTextRenderer` 补顶层 `prewarm(chars)`（含 `threeAtlasTexture.needsUpdate=true`）并对齐 `LocalizationManager:196`；
   - **`R1-GW-04`（地形与水体）**：对齐 `ThreeTerrainAndWaterAdapter` 4-Splat 语义通道与 `worldOrigin`、补 `setWaterEnabled(bool)` 零显存休眠、自定义废土酸绿水色与 `wadingActors[]` 多角色波纹。
2. **Wave B（P1 高体感必顺手修，直接对应 `E-02 / 07 / 08 / 09 / 10 / 11` & `MINE-03 / 07 / 10`）**：
   - **`R1-GW-05`**：`ToneMapping.resolveColorGradingLutResource` 接入 `Ktx2RuntimeTranscoder` 真解 0-Mip RGBA8 `.ktx2` LUT，杜绝“标称 KTX2 实传程序化图”；
   - **`R1-GW-06`**：`SoulsCameraRig` 支持挂载可选 `impulseRig`（受 BLAS 防穿墙夹紧并保留 `rollRad`），同步请 PM/Art 冻结 `VFX-DEFLECT-0` 严守 `0ms`；
   - **`R1-GW-07` / `R1-GW-08`**：`TrailRenderer` 补 `#RRGGBB` 解析与 `breakStrip()` 断带防鬼丝；`AnimationStateMachine` 输出状态跨淡权重 `fadeWeight` 并补 `MultiClipBlendTree` GPU 薄适配与 `autoExitOnFinish`；
   - **`R1-GW-09` / `R1-GW-10`**：`AssetManager` `--no-commercial` 无工厂也硬阻断网络请求并给 `preloadBatch` 补 `onProgress`；`SaveSystem` 增加 `storageMode:'auto'`（浏览器默认 `LocalStorageAdapter`）与隔离备份上限 `<= 2`。
3. **Wave C（P2 工程降债，可选并入 Round 1 尾声或 Round 2）**：
   - **`R1-GW-11` / `R1-GW-12`**：`SdfTextRenderer` 补 `minVisibleDistanceMeters`（望远镜 `<18m` 隐藏路牌）与分组显隐；`ThreePostProcessComposer.render()` 消除每帧 `lastRenderMetrics` 堆分配；为 `BoxScanVolume` / `FoliageWindAndGrassSystem` / `OceanSequenceWaterSystem` 补统一 `mount*ToThree()` 薄入口；`GW` 同步单在 Stage 2 追加 `"audio"` 域。

---

## 四、精简 4 行 SWOT（`GW` 研发实战接入视角）

- **S（优势）**：`FTEngine v0.3.1.0` 拆块后对 `GW` 既有 **52 条导入 100% 零破坏兼容**，`SoulsCameraRig:229`、`uInteriorBlend` 室内均匀底光、共享 `AudioContext` 与 L1/L4 物理隔离均已实装，接入主干地基极稳。
- **W（短板）**：实查暴露 **4 个 P0 必堵真雷**（竖屏 `390×844` 后效 `44px` 黑边、`PipelineFrameExecutor` 提灯传参错配、`LocalizationManager` 预热 SDF 静默归零、地形/水体通道语义错位与单人涉水限制）及 6 个 P1 摩擦，若直接强接会在 `MINE-01/02/05/10` 瞬间踩爆。
- **O（机会）**：上述 4 个 P0 均定位到精确文件行号且修补面极集中（合计 < 150 行核心改动），在 Round 1 引擎侧一次性修完后，`GW` 与 `Battle` 两游 Stage 2 可直接“零临时胶水”平滑升 `v0.3.2.0` 落地正式见玩家版。
- **T（风险）**：若跳过 `R1-GW-01/04/05` 由业务侧各自打补丁兜底，不仅会重演两游分叉维护债，还会导致 `ART-GW-PROD-001` 的 KTX2 LUT、4-Splat 地形与白河 64 帧浅滩沦为“空壳回退”；强烈建议中台按 `P0 → P1` 顺序完成本轮修补后放行双游同步。
