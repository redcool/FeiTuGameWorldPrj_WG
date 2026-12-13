# 《废土中的正义》（FeiTuGameWorld · OpenGame + Three.js + WebGPU）

基于小说《废土中的正义》打造的第三人称轻魂类废土动作游戏（OpenGame + Three.js r170 + `FTCommonTools` + `FTEngine` 大世界渲染与物理全栈管线）。

- **当前版本**：`v0.2.7.0`
- **开源通用底座**：`FTCommonTools v0.0.1.33` + `FTEngine v0.2.0.1`（通过官方 `sync-ft-engine v2` 纯净 13+1 Domain 两段式路径同步并写入 `vendor/FTEngine/.ft-engine-sync-lock.json`）
- **Unity 标杆归档仓库**：`https://github.com/redcool/FeiTuGameWorldPrj.git`（标签 `v0.0.6.0-unity`）

## 核心特性（v0.2.7.0）

0. **决策 #60 Wave 2 全量清零与中台深度接线**：
   - **原生 360° 右肩前滚 GLB v2（`anim_roll_forward.glb`）**：全面退役 `v0.2.6.1` 的 `Land+Run` 合成前滚代偿，直驱 50/50 满骨无漂移原生前肩滚，保留暗红披风翻滚收抬防插地与末段零滑步。
   - **L3 `world/camera/SoulsCameraRig` 唯一单段式弹簧臂收口**：接入 `FTEngine v0.2.0.1` 单段权威 32B BLAS 球扫弹簧臂（含动态门扇同步）+ IGN 屏门 Dither（永保 `depthWrite=true`）+ 零 GC 只读 `CameraPoseSnapshot`，彻底终结两段式弹簧臂。
   - **L1 `AiDebugSnapshotContract` + L4 `AiDebugGizmosOverlay`（正式包 0 KB 剥离）**：常规游玩态默认 `debugEnabled=false`（严格 0 B 内存 / 0 开销、普通 URL 0 请求 `editor/`）；仅在 `?ftEditor=1` 挂载 4 层色盲友好 AI 调试区域 Gizmos（默认 `L1+L2 <= 2` 层，零黄问号撞形）。
   - **武器与室内细节打磨**：右手废土砍刀待机外展角内收 `4°`（`[214, -28, 0]`）兼顾正背视紧凑持握；B02 修械棚西侧后墙灯光与漫反射微亮升级（严守 `sun=1.45/hemi=0.88` 室内不压暗）。

1. **FTEngine v0.1.9.1 13-Domain 全面接入 + Phase I-1~I-4 渲染与 1 DC 3D 动态 SDF 文本**：
   - **官方 `sync-ft-engine v2` 同步与 31 处旧路径清零**：`ft-engine.sync.json` 全面切换至 13-Domain 两段式模块路径（`rendering/pipeline`、`rendering/sky`、`rendering/box-render`、`rendering/pbr`、`rendering/post-process`、`ai`、`input`、`quality`、`profiler`、`ui`、`editor` 等），`src/` 与 `tests/` 零旧顶层壳路径残留，`--check` 零漂移。
   - **Phase I 后处理与画质降级链（`FtWorldRenderPipeline` + `QualityController` + `DynamicResolutionScaler`）**：接入 4 档 AF、`GTTone`、`256×16` Strip LUT、`SimpleBloom`（`STEELBONE_MORNING` `threshold=1.20/intensity=0.24`，零硬件 `AdditiveBlending`，严格保护 B05 `5×` 90m 剪影不发白）、`BoxCloudShadow`（含 `isInterior` 室内屋顶防穿透遮罩）、`BoxDecal(_BoxUpClip)`、官方 `StandardMaterialDitherInjector` 屏门 Dither 及零重建预分配 `DRS`（`390×844 DRS 0.75×` 右底零黑边）。
   - **1 DC 3D 动态 SDF 文本（`ui/SdfTextRenderer.js`）**：单 Instanced Draw Call + `UNPACK_ALIGNMENT=1` 渲染钢骨村建筑门牌标语与战斗受击浮字（`emissiveBoost <= 1.0`），与 2D DOM `world-overhead-ui` 村民名牌/`?`/`!` 分层协作。
   - **`window.__ftProfiler` v2 零 GC 诊断探针**：全量输出 6 组运行指标 + `passTextureUnits`（严格 `max<=16`）、`postProcess`、`sdfText` 与 Stage R3B AI 诊断。
2. **Stage R3B AI 核心三件套与多端 `input/InputManager`**：
   - 接入 `AiPerceptionSystem`（纯枚举状态机 + `safeZoneGuard` 保护钢骨村安全广场/B01）、`CombatTokenCoordinator`（近战/远程双池令牌 + `postHitCooldownSeconds` 防 1 帧补刀）与 `LocalAvoidanceRvoLite`（窄门优先级礼让 + `clipDisplacementByWalls` 防推穿墙）。
   - 接入 `input/InputManager.js` 实现 `blur`/`visibilitychange`/`pointercancel` 全键归零与 `last-input-wins`（键鼠/手柄/触屏）提示图标广播。
3. **开发态原生 `FTEditor v2.0`（`vendor/FTEngine/editor/`，正式包 0 KB）**：
   - 普通游玩 URL 严格 `0` 条 `editor/` 与 `ft-editor/` 请求；`?ftEditor=1&layout=agent` 原生采用 `FtEditorWorkbench` 双布局（`#ftEdCanvas >= 85%` 且 1:1 像素对齐）、UE 零 Transform 虚拟目录大纲、3D 实心圆锥箭头直拖 Gizmo 与 9 类 JSON 写回。

## 快速运行

Windows 玩家可直接双击根目录 **`startGame.bat`** 一键启动并自动打开浏览器（默认端口 `5171`，遇占用自动 +1 顺延）。

```bash
# 1. 官方 FTEngine 递归同步与锁校验
node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .
node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check

# 2. （可选）从 CSV 重新生成数据表
node tools/build-data.mjs

# 3. 运行全部 Node 单元测试
node --test tests/*.test.mjs

# 4. 启动本地静态开发服务器（默认 http://127.0.0.1:5171，支持 --port <N> / --open / --no-commercial / --enable-editor-save）
node tools/dev-server.mjs --port 5171 --open --enable-editor-save
```

启动后在浏览器访问：
- 主游戏试玩：`http://127.0.0.1:5171/`
- 开发态 `FTEditor v2.0`：`http://127.0.0.1:5171/?ftEditor=1`（支持 `&layout=agent` 一键切 `>=80%` Agent 视口）
- GPU 动作混合与纹理检查器：`http://127.0.0.1:5171/tools/anim-blend-editor.html`

## 本地商业资产导出（仅本地已购授权用户）

```bash
# 仅校验清单契约
node tools/export-synty-assets.mjs --validate-only

# 从本地商业包解包并调用 Blender 批量导出 GLB 至 .gitignore 隔离目录
node tools/export-synty-assets.mjs
```
