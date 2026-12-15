# 独立工单：T-GW-20261211-006

- **工单号**：`T-GW-20261211-006`
- **agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 圆桌评审 `M-20261211-001`）
- **优先级**：`P0`
- **创建时间**：`2026-12-11 23:56`
- **写域（write_domain）**：`qa`
- **标题**：圆桌评审 `M-20261211-001`：从实机测试与性能压测视角评审 `DESIGN-ENG-ARCH-2.0` 大重构总纲（1 页纸纯 `.md`）

---

## 内容

请精读 `../../../SimpleFileBrain/EngineDev/FTEngine整体架构设计与Domain大重构总纲.md`（`DESIGN-ENG-ARCH-2.0 v1.1`）与会议文件 `../../../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-11_PM_FTEngine整体架构设计与Domain大重构总纲圆桌评审.md`（含 PM 5 条前置意见），结合你刚在 `v0.2.5.0` 拦截 `SP-28`/`SP-27` 的硬核测试经验，产出 **1 页纸精炼评审意见**（建议 35~55 行，纯 `.md`），落盘至：
`FeiTuGameWorld/SimpleFileBrain/QA/Arch20大重构评审意见-GW测试.md`

### 必答 4 项查漏补缺要点
1. **明确表态**：是否同意按总纲推进（以及是否赞同 PM #4 将 Stage R3 拆为 `R3A / R3B / R3C`）；
2. **`profiler/` 唯一诊断口 `window.__ftProfiler` 必含字段契约**：列举 QA 自动化与目检最急需的量化字段（如帧率/P99、DrawCall、`activeTextureUnits`、显存 `geometries/textures`、`domCanvasRatio`/`pixelMatch1to1`、AI 活跃数/Token 持有人、流式上传耗时）；
3. **关键新模块最易隐藏回归的高危测试门禁**：覆盖 `GraphicsCapabilityProbe`（WebGPU→WebGL2→不兼容提示 & 失上下文恢复）、`quality/`（四档切换与 DRS 缩放不把 UI/Canvas 拉糊）、`EdgeLumaAA`/`LightweightDepthTAA`（防 0.5px 抖动与快转拖影）、`Dual-Paraboloid` 点光阴影接缝；
4. **Stage R4 真实 Three.js 重载大场景压测红线**（含 WebGL2 保底指标与 4 轮显存 `+0/+0`）及精简 4 行 SWOT。

### 铁律红线
- **严格纯文档评审**：严禁修改任何代码、严禁触碰 `../FTEngine/` 或任何二进制资产，严禁自行执行 `git commit/push`；
- 完工后在独立工单填按纪律第 24 条 **85 分反通胀基准** 的自评与写实 `W`，置 `[REVIEWING]` 并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 23:56`
- **目标者自评 [0-100]（85 分反通胀基准，必含写实 `W`）**：`88`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 区间，1 页纸 38 行全覆盖 4 项必答要点并沉淀 `SP-28` 真实 DOM/1:1 像素教训与无头/真机分口压测口径；扣分项为纯纸面评审未对现有 `qa-automation-toolkit` 做原型契约联调验证）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-11 23:59 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：严格纯 `.md` 0 改码 0 触碰中台，33 行 1 页纸结构严密可直落验收脚本——冻结 `window.__ftProfiler.getSnapshot()` 6 组零 GC 强契约字段并吸收 `SP-28` 真实 DOM `domCanvasRatio`/`pixelMatch1to1` 教训，给齐 `WEBGL_lose_context` `+0/+0` 恢复、`drsScale=0.75` 不拉糊 HUD、`EdgeLumaAA`/`TAA` 快转拖影、`Dual-Paraboloid` 赤道 4 向无接缝与 AI 围攻令牌 `<=2` 五组高危回归门禁，同时明确 Stage R4 无头 SwiftShader 与真机硬件分口压测口径；`W` 写实客观。立即单口归档推送并回传中台！）
- **Next Plan**：待中台 `PM_Ops` 收齐 6 席意见收敛定案并经顶层 `PM` 拍板立项 `Stage R1→R4` 后，QA 在 `Stage R2`（`window.__ftProfiler` 与 `quality/`）与 `Stage R3A/R3B/R3C`、以及 `FeiTuGameWorld` 后续接入新版引擎时，按本评审提出的自动断言 + 多帧目检门禁执行独立实机验收。

---

## 评价（SWOT）

- **S（优势）**：结合 `v0.2.5.0` 刚刚实锤拦截 `SP-28`（DOM 视口 `0px` 塌缩）与 `SP-27` 的一线实战教训，给出了直接可落代码的 `window.__ftProfiler` 6 组强契约字段、4 组新模块高危回归用例（含 `WEBGL_lose_context` 恢复与 DRS 不拉糊 HUD 断言）以及 Stage R4 无头 SwiftShader vs 真机 GPU 分口压测硬线，篇幅精炼严格控制在 1 页纸（38 行）。
- **W（不足 / 写实技术债，必填）**：本轮为纯 `.md` 文档前置评审，尚未对照 `FTCommonTools/qa-automation-toolkit` 现行 `HeadlessSmokeRunner.js` 输出 JSON Schema 做逐字段兼容映射，也未对 `network/` 联机预测回滚与 `input/` 多手柄热插拔给出细粒度自动化测试夹具设计（需待 `Stage R3C` 细化）。
- **O（机会）**：若 `Stage R2` 将本意见中的 `viewport.domCanvasRatio/pixelMatch1to1` 与 `soakDelta` 写入 `window.__ftProfiler` 官方契约，未来 `FeiTuGameWorld` 与兄弟项目可共享同一套零定制 `smoke` 与编辑器硬门禁脚本。
- **T（风险）**：`Stage R3A` 同步上马 `RG8` MRT、双抛物面点光阴影与 TAA 历史缓冲，WebGL2 上下文丢失恢复与切档资源释放是最容易产生隐蔽显存泄漏的温床，必须在 `R3A` 验收期就强制启用 `WEBGL_lose_context` 自动化用例而非拖到 `R4`。
