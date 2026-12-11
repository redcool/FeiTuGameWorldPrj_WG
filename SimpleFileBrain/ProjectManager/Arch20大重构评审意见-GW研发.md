# `DESIGN-ENG-ARCH-2.0 v1.1` 圆桌评审意见 — 动作版大世界研发视角（`Dev_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261211-001` / `T-GW-20261211-005` | **日期**：`2026-12-11` | **基线体感**：`FeiTuGameWorld v0.2.5.0`（`FTEngine v0.0.1.32`，62/62 PASS）

## 1. 明确表态
- **完全同意**按 `DESIGN-ENG-ARCH-2.0 v1.1` 13 顶级 Domain + `Plugins/` + L0→L4 单向 DAG 推进大重构；将 `profiler/` 与 `quality/` 升格顶级域可直接收敛 `GW` 散落在 `main.js`/`WastelandSceneRenderer.getRenderMetrics()` 的自建遥测。
- **强烈赞同 PM #4 将 Stage R3 拆分为 `R3A`（渲染与后处理）/ `R3B`（AI 6 件套）/ `R3C`（`audio/network/input/ui`）**：按单域逐批真 WebGL2 目检与 85 分基准收口，避免单期体量过大引入回归；同步全盘赞同 PM #1~#3/#5 全部前置红线。

## 2. 13 域拆分与薄壳零中断迁移评估（结合 `GW v0.2.5.0` 实战）
1. **`sync-ft-engine` 膨胀痛点（呼应 PM #1）**：`GW` 当前 `ft-engine.sync.json` 同步 21 模块（168 文件）。若 Stage R1 旧顶层目录直接 `export * from '../rendering/...'`，按现有顶层模块粒度闭包，小游戏只引 `box-render/` 就可能把整个 `rendering/`（含 `terrain-rvt`/`meshlet`）一并拉入。**建议**：`ToolsDev` 同步升级 `sync-ft-engine` 支持**子域粒度声明**（如 `rendering/sky`、`rendering/box-render`）并对 `editor/` + 旧壳 `ft-editor/` 双重 0 KB 剥离；`GW` 愿在 Stage R1 完成后率先切直连新 Domain 路径，缩短薄壳双轨期。
2. **`animation/` vs `physics/` L2 解耦验证（呼应 PM #2）**：`GW v0.2.5.0` 的 `FtWorldPipelineBridge.js` 已实证该边界可行——`ThirdPersonFollowCamera` 仅经构造期注入 `wallCollisionResolver` 回调对接 32B BLAS 弹簧臂，零静态依赖 `physics/`。**建议**：在 `core/` 沉淀零依赖最小接口契约 `IPhysicsQueryContract`（`raycast / sphereCast / overlapSphere`），供 `animation/` 与 `ai/` 统一 DI 消费，彻底杜绝 L2 兄弟域互引。
3. **`rendering/pipeline/` L3 白名单与 `WorkerJobSystem` 零 COOP/COEP（呼应 PM #2/#3）**：赞同将 `rendering/pipeline/*` 明确为唯一 L3 组合白名单，且 `WorkerJobSystem` 严禁强依赖 `SharedArrayBuffer`，保底双击 `startGame.bat` 静态离线运行。

## 3. §5.8 AI 深化与 `input/` 动作版核心诉求（3 条接口校准）
1. **窄门防卡死与护送防穿墙（`LocalAvoidanceRvoLite` + 2.5D FlowField）**：`GW` 钢骨村 `B04/B05` 门洞与 `SP-24` 护送实测表明，纯速度偏转在 1.8m 门框内易互相顶死或把 NPC 推穿薄墙。建议 `LocalAvoidanceRvoLite` 原生提供 **`passagePriority`（通行优先级：领路护送 > 近战 > 远程）** 与可选 **`clipDisplacementByWalls` 墙体裁切回调**；同时 2.5D 层次 FlowField 必须实现 `applyOriginShift(dx, dy, dz)` 保证整格漂移 `0.000000m`。
2. **魂系站圈节奏防“零间隔补刀”（`CombatTokenCoordinator`）**：除 `maxConcurrentAttackers` 与双环站位槽外，建议增设 **近战/远程分池令牌** 及 **`postHitCooldownSeconds`（玩家受击/翻滚结束后的令牌冷却窗）**，避免外圈怪在翻滚刚结束 1 帧瞬间接棒秒杀。
3. **`input/` 跨端热插拔与防卡键内置**：针对 SteamDeck 内置/外接多手柄与 `390×844` 触屏，建议 `InputManager` 内置 **last-input-wins 活跃设备图标广播（`[E]`/`(A)`/触屏）**、望远镜/右摇杆独立死区曲线，以及与 `WindowInputGuard` 同源的 **`blur / visibilitychange / pointercancel` 全键归零守卫**，消灭各项目重复封装。

## 4. `v0.2.5.0` 实锤遗漏痛点（补充 PM #5）与精简 SWOT
- **3 项未列入 PM #5 的上游真痛点（建议 Stage R1/R3A 顺手收口）**：
  1. **`ThreeSkyAndProbeAdapter` WebGL2/Three.js r170 脱节**：`GLSL300_PROCEDURAL_SKY_VERT` 带 `#version 300 es`（未设 `glslVersion: THREE.GLSL3` 会触发 `RawShaderMaterial` 编译报错）且用 `aPosition`/`uViewProjNoTranslate` 等 13 uniform 但适配器仅绑 5 个；且 L132 误调不存在的 `probeSystem.evaluateAtPosition()`（实际为 `evaluateEnvironmentAt()`），迫使 `GW` 传 `THREE: null` 自写壳层。建议合入 `rendering/sky/` 时一次修齐并补真 GLSL3 编译测试。
  2. **`BoxSceneFog` 生命周期命名不统一 + `ScreenDoorDither` 缺标准材质注入器**：同属管线的模块均为 `update(dt)` 唯独 `BoxSceneFog` 为 `step(dt)`，建议统一 `update(dt)`（保留 `step` 别名）；另 `applyDitherOpacityToMaterial` 对无 `.uniforms` 的 `MeshStandardMaterial` 无效，建议将 `onBeforeCompile` IGN 注入器沉淀至 `rendering/pbr/`。
  3. **`editor/` 顶栏扩展槽与版本硬编码**：`SP-28` 暴露 `renderTopbar()` 重写 `innerHTML` 会抹除宿主按钮且顶栏仍硬编码 `FTEditor v0.0.1.14`；Stage R1 除内置 `layout=agent` 单列/resize 外，建议暴露 `customToolbarActions` 插槽并动态读锁版本。
- **精简 SWOT**：
  - **S**：13 域边界清晰、DAG 单向防腐与 Strangler-Fig 渐进策略高度契合《8 号文档》，大幅削减业务胶水。
  - **W**：Stage R1 兼容薄壳若不配 `sync-ft-engine` 子域同步，短期会放大 `vendor/FTEngine/` 体积；上游 Three.js 适配层仍有零散契约未真机打通。
  - **O**：`profiler/`、`quality/`、`ai/` 6 件套与 `input/` 落地后，`GW v0.2.6.0` 可低成本升级白河断桥多阶段 Boss、动态昼夜与 SteamDeck 原生手柄体验。
  - **T**：若 `FTCommonTools` 0 KB 剥离与 Stage R1 `editor/` 改名不同步推进，存在发包漏入 `editor/` 或双游戏 `sync --check` 短暂失配风险。
