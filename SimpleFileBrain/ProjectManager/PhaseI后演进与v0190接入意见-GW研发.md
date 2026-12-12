# Phase I 后引擎演进与 `FTEngine v0.1.9.0` 接入评审意见 — 动作版大世界研发（`Dev_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261212-002` / `T-GW-20261212-003` | **日期**：`2026-12-12` | **现网基线**：`FeiTuGameWorld v0.2.5.0`（锁 `FTEngine v0.0.1.32`，62/62 PASS）

## 1. 切 `sync-ft-engine v2` 升 `FTEngine v0.1.9.0` 真实迁移清单与选配策略
- **实查待迁 31 处旧路径（10 个 `src/` + 7 个 `tests/`）**：
  1. `ft-engine.sync.json`：由旧 20 模块扁平表切为 `sync-ft-engine v2` 13-Domain + 2 段子域（`core`、`profiler`、`quality`、`physics`、`animation`、`ai`、`world`、`input`、`ui`、`rendering/{pipeline,sky,box-render,pbr,vfx,meshlet,post-process}` + `includeDevEditor: true` 自动迁 `editor/`）；
  2. `src/render/FtWorldPipelineBridge.js`（5 处）：`world-scale-render`→`rendering/pipeline`、`sky-environment`→`rendering/sky`、`box-render`→`rendering/box-render`、`ft-pbr`→`rendering/pbr`（可同步删掉 `v0.2.5.0` 为绕开旧 `ThreeSkyAndProbeAdapter` 写的 `GLSL3` 补丁）；
  3. `src/editor/FeiTuEditorHost.ft-editor.dev.js`（3 处）：`ft-editor/*`→`editor/*`，改用原生 `layout=agent` 卸载 `SP-28` 的 `#ftEdTopbar` `MutationObserver` 胶水；`src/main.js` 普通 URL 0 加载审计与正则同步扩至 `editor/`；
  4. 其余 `src/` 与 7 份单测（23 处）：`character-camera-rig`/`character-controller`/`traversal-optics-kit`→`animation/*`、`physics-kit`→`physics/`、`ai-kit`→`ai/`、`story-runtime`→`world/story-runtime`、`world-overhead-ui`→`ui/world-overhead-ui`、`vfx-runtime`→`rendering/vfx`、`gpu-driven-render`→`rendering/meshlet`，同步更新 `Decision53V0250Regression` 等锁文件模块名断言。
- **首批实装（On）vs 按需关闭保性能（Off）**：
  - **首批实装**：`window.__ftProfiler` + `quality/` 四档（收敛自建 `getRenderMetrics()`）；`ai/` 6 件套（用 `LocalAvoidanceRvoLite` 替代手写软分离 + `CombatTokenCoordinator` 提升青岩镇/断桥群战节奏）；`rendering/post-process/`（`GTTone` 废土暖调 + 0 额外 Pass `EdgeLumaAA` + 轻量 `SimpleBloom` 点睛篝火/暖笼灯/火花）；`ui/SdfTextRenderer`（首批替换广场双面路牌、`B01~B05` 招牌与战斗飘字）；`input/`（SteamDeck/键鼠/触屏热切换）。
  - **钢骨村默认关闭（Off）**：64 帧海面/水体（干涸村落不开，仅 `2,1` 白河断桥区块按需启用）；`terrain-rvt`、`LightweightDepthTAA` 与实时 `BoxReflection`（中低配/SwiftShader 稳守 `splat4_orm` + `EdgeLumaAA`、DC `<=115`、纹理槽 `<=16`、4 轮显存 `+0/+0`）。

## 2. `camera` 独立子域投票与魂系相机集成诉求
- **投票：支持方案 A `world/camera/`（L3 组合域，严守 13 域不膨胀）**。相机天然横跨 `input/`（键鼠/滚轮/摇杆）、`animation/`（躯干与望远镜眼平挂点）、`physics/`（32B BLAS 弹簧臂 + Dither）与 `world/story-runtime`（剧情运镜），落 L3 零循环依赖且避免为凑 L2 硬造多层转接胶水。
- **集成诉求**：将 `ThirdPersonFollowCamera` + `CameraSpringArm` + `CameraOcclusionDitherController` 收敛为单一 `SoulsCameraRig`（内置 `followDamping=0`、`[2.4~11.5m]` 滚轮记忆、0 帧瞬切防穿墙、`<0.90m` 输出 `playerDitherOpacity` 与 `applyOriginShift`），根治 `GW` 当前两段式双轨求解的冗余。

## 3. AI 调试 Gizmos 规格与旧 19 薄壳退场节奏
- **最急需 4 项 AI Gizmo（`editor/` 0 KB 剥离，复用预分配 `Float32Array` 零 GC 快照）**：① B04/B05 1.8m 窄门洞 **RVO-lite 避障矢量 + `passagePriority` 礼让标注**；② 玩家周边 **双环站位槽 + Attack Token 持有者连线**；③ B05 怪 **视觉锥 + 墙体 LOS 截断点 + LKP 搜查点**；④ 出生点/B01 **安全区 `safeZoneGuard` 边界圈与三环 LOD 色码**。
- **旧 19 薄壳退场时序**：坚持 **“先双游戏切 `sync-ft-engine v2` 13-Domain 直连并通过独立终验 → 再统一将旧 19 薄壳软归档至 `.trash/`”**；`GW` 承诺在 `v0.2.6.0` 一次性迁完 31 处旧路径，切完即解锁归档。

## 4. WASM / JS 双轨热点排序（基于 `GameWorld` 实机帧耗体感）
1. **P1（最先收益）`physics-core` 32B Flat BVH 批量射线/球扫 + XPBD**：每帧高频用于相机弹簧臂、B05 隔墙 LOS 与角色/NPC 碰撞，天然 16B/32B `TypedArray` 对齐且 0 GC；
2. **P2 `128×64` 软光栅遮挡 + 2.5D FlowField 重算**：配合 `WorkerJobSystem` 消除青岩镇多建筑与白河断桥怪潮主线程尖峰；
3. **P3 3D SDF 2D EDT 生成**：仅首次建字形/高频飘字触发，当前 JS 缓存已够快，可排中后期；
4. **P4 KTX2/ASTC 软转码**：决策 #56 原生 `toktx`/`astcenc` 离线产硬件纹理后仅作老设备兜底，优先级最低。

## 5. 精简 SWOT
- **S**：`sync-ft-engine v2` 支持 2 段子域精确闭包，让 `GW` 升 `v0.1.9.0` 按需直切而不拉爆 `vendor/FTEngine/`。
- **W**：`GW` 仍有 31 处旧路径导入与 7 份单测锁旧目录名，一次迁移需同步调整 `FtWorldPipelineBridge` 与 `FeiTuEditorHost`。
- **O**：`SoulsCameraRig` + `AI 6 件套` + `SimpleBloom/GTTone` + `3D SDF` 落地后，`GW v0.2.6.0` 可显著跃升白河断桥实战观感与手感。
- **T**：若旧 19 薄壳早于双游戏切 `v2` 归档，或 Phase I 后处理在移动端默认全开，将引发断链或 SwiftShader/手机掉帧风险。
