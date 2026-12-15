# 独立工单：T-GW-20261212-003

- **工单号**：`T-GW-20261212-003`
- **agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 圆桌会议 **`M-20261212-002`**）
- **优先级**：`P0`
- **创建时间**：`2026-12-12 22:33`
- **写域（write_domain）**：`code`
- **标题**：圆桌会议 `M-20261212-002`：从动作版大世界研发视角评审 Phase I 后引擎演进与 `v0.1.9.0` 接入清单（1 页纸纯 `.md`）

---

## 内容

`FTEngine v0.1.9.0`（13-Domain + Phase I-1~I-4 渲染全案与 3D 动态 SDF 文字）已全部封版！请通读中台 `../../../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-12_PM_PhaseI后引擎KISS重构演进与双游戏接入v0190圆桌会议.md` 与 `../../../SimpleFileBrain/EngineDev/architecture/PhaseI后引擎重构与演进议题清单-2026-12-12.md`，从 **`FeiTuGameWorld`（现网 `v0.2.5.0`，仍锁在 `FTEngine v0.0.1.32`）研发实战视角**，在 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/PhaseI后演进与v0190接入意见-GW研发.md` 落盘 **1 页纸精炼评审意见（30~50 行纯 `.md`）**：

**严守红线：本单严格纯文档零改码、零二进制、零触碰 `../FTEngine/`、零自行 Git！** 必答 4 项 + 4 行精简 SWOT：
1. **切 `sync-ft-engine v2` 升 `FTEngine v0.1.9.0` 的真实迁移清单与痛点**：实查当前 `ft-engine.sync.json`、`src/render/FtWorldPipelineBridge.js`、`src/editor/FeiTuEditorHost.ft-editor.dev.js`，列出升 `v0.1.9.0` 需要适配的具体路径/API 变更，以及哪些 Phase I + R2~R4 能力（如 `AI 6 件套`、64 帧海面、SimpleBloom+LUT、3D SDF 路牌/飘字、`window.__ftProfiler`）应首批实装、哪些应关闭保性能；
2. **`camera` 独立子域投票（`world/camera/` L3 vs `camera/` L2）** 及对魂系相机 + 弹簧臂集成的诉求；
3. **AI 调试 Gizmos 与旧 19 薄壳退场节奏建议**：结合钢骨村 1.8m 门洞/B04 护送/B05 怪，列出最急需的 AI Gizmo 显示项与安全的旧薄壳退场时序；
4. **WASM/JS 双轨热点排序**（从 `GameWorld` 帧耗体感出发，哪个热点最先受益？）。

完工按 85 分反通胀基准自评，用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-12 22:38`
- **目标者自评（0-100）**：`88 / 100`（按纪律第 24 条 85 分反通胀基准：严格纯文档 0 改码，实查全仓 31 处旧引擎导入与 `sync-ft-engine v2` 2 段子域规范，在 36 行 1 页纸内精炼回应 4 项必答 + 4 行 SWOT，明确投 `world/camera/` L3 与 4 级 WASM 热点排序；留 12 分写实短板余量）
- **发起人终评（0-100）**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-12 22:39 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：严格纯 `.md` 33 行 0 改码/0 二进制/0 触碰中台，实查全仓 31 处旧路径导入（10 `src/` + 7 `tests/`）可直接作 `v0.2.6.0` 迁移施工单；明确钢骨村 On/Off 性能选配策略，投票方案 A `world/camera/`（L3 不增域）并提出 `SoulsCameraRig` 收敛两段式弹簧臂、4 项动作版刚需 AI Gizmo 与 `BVH/XPBD → 软光栅/FlowField → EDT → KTX2` WASM 排序，且坚持“先双游直切 v2、后软归档 19 薄壳”防断链底线；`W1/W2` 写实客观。已单口归档推送并回传中台！）
- **Next Plan**：待圆桌 `M-20261212-002` 5 席收敛定案并获顶层 `PM` 立项后，于 `FeiTuGameWorld v0.2.6.0` 通过 `sync-ft-engine v2` 一次性完成 31 处旧路径向 13-Domain 直切，首批实装 `window.__ftProfiler`、`quality/`、`ai/` 6 件套、`GTTone+EdgeLumaAA+SimpleBloom`、`ui/SdfTextRenderer` 与 `input/`，并释放中台归档旧 19 薄壳。

---

## 评价（SWOT）

- **S（优势）**：全部迁移路径与选配判断均基于 `FeiTuGameWorld v0.2.5.0` 现网代码静态实查（31 处导入、10 个 `src/` + 7 个 `tests/`）与实机帧耗/纹理槽体感，清单可直接作为 `v0.2.6.0` 施工蓝图。
- **W（不足 / 写实技术债，必填）**：
  1. `W1`：因严守纯文档零改码红线，本次未对 `v0.1.9.0` 新增的 `SimpleBloom` / `ui/SdfTextRenderer` 做真实 `FeiTuGameWorld` 场景实机帧耗跑分，开/关建议基于架构复杂度与既有 SwiftShader 帧耗推断；
  2. `W2`：轨道 B 真机（SteamDeck/手机）WebGPU 实测口径主要交由同轮 `QA_FeiTuGameWorld` 细化，本意见仅给出研发侧开关保底线。
- **O（机会）**：通过 `world/camera/` 收敛 `SoulsCameraRig` 与升级 `editor/` 原生 `layout=agent`，可在 `v0.2.6.0` 同步清偿 `v0.2.5.0` 遗留的两段式弹簧臂求解与 `SP-28` 宿主 `MutationObserver` 胶水。
- **T（风险）**：若中台在双游戏切 `sync-ft-engine v2` 前提前归档旧 19 薄壳，会导致现网 `v0.2.5.0` 同步校验中断，须严格按“先双游直切、后统一归档”节奏推进。
