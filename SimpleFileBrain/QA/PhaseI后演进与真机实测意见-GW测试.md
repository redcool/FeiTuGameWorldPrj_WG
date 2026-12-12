# Phase I 后引擎演进与轨道 B 真机实测评审意见（`QA_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261212-002` · `T-GW-20261212-004` | **评审人**：`QA_FeiTuGameWorld` | **日期**：`2026-12-12`
- **架构立场**：赞同「**先双游戏切 `sync-ft-engine v2` 升 `v0.1.9.0` 磨合 → 再软归档 19 个旧薄壳至 `.trash/`**」；`camera` 投 **方案 A（`world/camera/` L3 组合域，严守 13 域不增）**，天然单向消费物理/输入且不增跨域审计复杂度；WASM 建议按 `BVH/XPBD → 软光栅/FlowField → 2D EDT → KTX2` 顺序渐进双轨落地。

## 1. 轨道 B 真机（PC / SteamDeck / 手机）5 分钟可复现验收清单
1. **双轨 AB 对照（`?backend=webgpu` vs `?backend=webgl2`）**：同机连跑钢骨村广场 / B05 哨塔 / 东北雾区 / 白河水体反射面，核验 `window.__ftProfiler.getSnapshot().backend` 切换精确、WebGPU 任意平面 `SSPR`（水平积水 + 垂直镜墙）无撕裂、WebGL2 零报错回退 Box-Projected IBL 且双轨明暗色温一致。
2. **首帧 Shader 编译卡顿判定**：冷启（清缓存）记录首帧就绪及首次进屋/开望远镜/触发受击 VFX 的 `frameTimeMaxMs`——硬线：冷启首次编译尖峰 **`<= 300ms`**，热切室内/开镜/战斗 **`<= 50ms`**，严禁 `> 500ms` 冻结。
3. **真机 FPS 达标线**：PC 独显 WebGPU/WebGL2 均 **`>= 60 FPS`**（P99 `<= 20ms`）；SteamDeck `1280×800` Medium WebGL2 **`>= 45 FPS`**（P99 `<= 33ms`）；手机竖屏 `390×844` Low/Medium **`>= 30 FPS`**。
4. **DRS `0.75×` 真机边缘核查**：切 `drsScale=0.75` 对准右/底边缘高亮源，目检 4 级 Dual-Kawase Bloom 与半分辨率 GTAO **0 黑框暗条 / 0 溢光带**，且 DOM HUD / 头顶标牌锁 `1.0×` 不偏移不拉糊。
5. **手机触屏与手柄热插拔**：手机双指并发（左摇杆拖行 + 右翻滚/砍击/望远镜）**0 串指 / 0 卡键**；PC / SteamDeck 运行中热插拔手柄，`P1` 无缝接管、图标自动切换 `(A)`/`[E]`、拔出不报错不丢焦点。

## 2. `FeiTuGameWorld` 升 `v0.1.9.0` 防回归硬门禁（直连 `window.__ftProfiler`）
- **16 槽与开销红线**：读取 `window.__ftProfiler.passTextureUnits` 硬断言 **`max(forward, water, box, post) <= 16`**（Forward 严禁叠加 `MatCap`/`SSS LUT` 击穿 16 槽），`drawCalls <= 135`，`±100m` 三连漂移误差 `0.000000m`。
- **B05 `5.0×` 望远镜与进屋亮度护航**：登 B05 `z=26.0` 真 `5×` 瞄 `90m` 三人组，实拍确认 `SimpleBloom` / `TAA` / `SimpleDOF` / `BoxSceneFog` 不烧白不拖影（`fogOnOpticsLine===0`）；步入 `B01/B02/B04` 保持 `interiorFloorApplied===true` 与 `sun=1.45/hemi=0.88` 绝不压暗。
- **后效/SDF 显存与 `editor/` 零泄漏**：`postProcess` 四档往返与 `sdfText` 1000+ 飘字 4 轮压测 `rtRebuildCount===0`、**`soakDelta === +0/+0`**；普通 URL 抓包 `editor/` 与 `ft-editor/` 请求严格 **`0`**，`ReleaseBundleAuditor` 实证正式包 **`editor/` + `ft-editor/` + `Plugins/rapier3d/` 均 `0 KB`**。

## 3. AI 调试 Gizmos 与 KISS 重构（删旧薄壳）验收防呆
- **AI Gizmos 0 KB 剥离 & 零 GC**：`ai/` 仅输出预分配复用的只读数据快照（开关 Gizmo 均 `runtimeDomAllocations===0`，运行期 `ai/` 严禁引入任何 Three.js 渲染对象）；全部扇形锥/双环槽/令牌连线/LOD 色码绘制锁死在 `editor/` 下，受 `ReleaseBundleAuditor` `0 KB` 与普通 URL `0` 请求双门禁拦截。
- **旧薄壳退场前全仓零引用扫描**：19 个旧目录薄壳仅允许在双游戏完成 `sync-ft-engine v2` 迁移后软归档至 `.trash/`（严禁物理删除）；退场前必须跑通全仓正则扫描（`FeiTuGameWorld` + `FeiTuGamePrj_rpg` + `FTEngine/demos/` + `tests/`）断言 **0 条旧目录 `import/export`**、`sync --check` 0 漂移与全量单测全绿。

## 4. WASM + JS 双轨确定性与降级测试口径
- **跨核确定性容忍度**：同种子同输入对比 WASM vs JS 参考核——`32B BVH` 命中 ID **100% 一致**、距离误差 **`<= 1e-5 m`**；`16B XPBD` 单步位置误差 **`<= 1e-4 m`**；`128×64` 软光栅遮挡与 `2.5D FlowField` 方向匹配 **`>= 99.5%`**（零误剔穿墙）；`2D EDT` 单像素误差 **`<= 1/255`**。
- **降级与零泄漏压测**：通过 `?wasm=off` 与模拟 CSP 禁用 `WebAssembly.instantiate` 验证无缝回退纯 JS（0 ConsoleErr / 0 PageErr / 玩法与单测 100% 等价）；`WorkerJobSystem` 连续 **1000 次批处理 + 100 次取消中断** 后，断言 WASM 线性内存 `byteLength` 与 JS 堆净增 `+0` 无泄漏。

## 5. 精简 SWOT
- **S（优势）**：`window.__ftProfiler`（含 `passTextureUnits`/`postProcess`/`sdfText`）与 13 域隔离让轨道 B 真机对比与 `v0.1.9.0` 回归验证首次具备统一量化标尺。
- **W（不足）**：当前无头 CI 仅能跑 SwiftShader WebGL2，轨道 B 的真机 WebGPU、Shader 冷编译尖峰与手柄热插拔仍依赖人类 5 分钟清单联合实测补齐。
- **O（机会）**：可将本 5 分钟真机清单封装为一键 `?qaChecklist=1` 浮层自检条（基于 `profiler/`），让人类主理人在 PC/Deck/手机上点 5 下即可自动导出对比 JSON。
- **T（风险）**：若未等双游戏完成 `v0.1.9.0` 迁移就提前清理 19 个旧薄壳，或 WASM 在无 COOP/COEP 本地静态服下误依赖 `SharedArrayBuffer`，均会引发全线断链阻断。
