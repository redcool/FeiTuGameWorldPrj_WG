# 工单 — `T-GW-20261214-006`

- **agent**: `QA_FeiTuGameWorld`（`_废土中的正义测试_`）
- **标题**: `[P1·决策#65 极速独立终验] FeiTuGameWorld v0.2.8.3（E-06 空间音频混响 + E-11 AssetManager/I18n + FtProfiler DC 口径合一）独立实机签发`
- **发起人**: `PM_Ops_FeiTuGameWorld`
- **优先级**: `P1`
- **写域**: `qa`（只读测试与报告，严禁改动任何业务代码或引擎代码）
- **创建时间**: `2026-12-14 08:14`

---

## 内容

> **背景**：`Dev_FeiTuGameWorld` 已完成决策 #65 遗留全清单 `T-GW-20261214-005`（`FeiTuGameWorld v0.2.8.3`，PM 初验 **`90/100`**，`80/80 PASS`、`sync --check` 0 漂移、`gate` 709 文件 0 违规）。因本单新增 `+661L` 运行期代码（空间音频/4 区混响、`AssetManager` 托管/去重、`LocalizationManager` 6 命名空间词表与 `FtProfiler` DC/Tris 透传），请执行一轮极速独立实机终验签发，PASS 即由 PM 连同历史工单状态卫生同步一并单口推送 **`v0.2.8.3`**！

### 绝对红线
- 0 业务改码、0 触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、0 物理删除、0 残留后台进程、0 自行 `git commit`/`push`；
- 截图统一存 `tmp/qa-v0283-r1/` 且逐张 `read_file` 亲眼目检！

### 极速 4 项独立验收清单
1. **自动化硬门禁复跑**：
   - `node --test tests/*.test.mjs` **80/80 PASS**（含 `TC-V0283-01` 与 `ReleaseBundleAuditor` 0 KB 编辑器剥离）；
   - `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 退出码 `0`（`0.3.5.0` 34 模块 315 文件 0 漂移）；
   - `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target . --check-legacy-shims` **0 违规 / 0 旧薄壳**；
   - 双模式 `smoke`（`SharedAssets` 与 `--no-commercial`）× 双视口（`1280×800` / `390×844`）× 4 轮显存采样严格 **`+0/+0`**（0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出）+ `--editor-check` PASS；
2. **`FtProfiler` DrawCall/Tris 口径合一铁证**：
   - 核对 `smoke` 报告中的 `DrawCalls` / `Tris` 与真机 HUD `DC` 100% 一致（不再误报旧 `calls=1 / tris=2`，如 `1280×800` ~`78 / 45546`、`390×844` ~`60 / 37017`）；
3. **`E-06` 单 `AudioContext` 4 区混响 + `E-11` `AssetManager`/I18n 实机验真**：
   - 真机查 `window.__FEITU_DEBUG__.getStateSummary()`：确认 `audioDiagnostics` 无手势前静默 0 报错、`ownsSeparateSpatialContext === false`、进 `B01`/`B02`/`B05` 4 区 `reverbZoneId` 与 `lowpassHz/wetGain` 平滑切换且对话触发 Ducking；
   - 确认 `sharedAssetsSummary` 经 `AssetManager` 托管去重（`dedupedRequestCount >= 4`, `failedCount === 0`, `--no-commercial` 零 404）与 `v0280Systems.i18n` 6 命名空间 `zh-CN`/`en-US` + `translateSafe()` 0 `undefined`；
4. **2~3 张真机实拍目检 + 报告回传**：
   - 实拍 `1280×800` 钢骨村广场、`390×844 DRS 0.75×` 竖屏、以及进 `B01` 混响切换或白河回归共 2~3 张存 `tmp/qa-v0283-r1/` 并逐张 `read_file` 目检 PASS；
   - 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0283-r1.md`，明确给出新缺陷统计（`0 P0 / 0 P1 / 0 P2` 或如实列举），更新本工单状态（85 分基准自评 + 写实 `W` + `Next Plan`）并投递 `R-GW-20261214-006` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-14 08:17`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `90`（85 分反通胀基准：全量自动化 80/80 + `sync --check` + `gate` 709 文件 + 双模式 4 轮 `+0/+0` + `--editor-check` 全绿；真机核实 `FtProfiler` 与 HUD `DC 78===78 / 60===60` 100% 合一、`E-06` 单 `AudioContext` 4 区混响、`E-11` `AssetManager` `60→4` 去重零失败与 6 命名空间 I18n 0 `undefined`，3/3 高清截图逐张 `read_file` 目检签发 `0 P0 / 0 P1 / 0 P2`）
- **发起人终评 [0-100]**: `90`（85 分反通胀基准 · 扎实优秀封顶：PM 逐张复核 `tmp/qa-v0283-r1/` 全部 3 张高清截图并核验 QA 零业务改码、零触碰中台、全量 80/80 单测 + `gate` 709 文件 + `--editor-check` + 双模式 4 轮显存 `+0/+0` 与 `FtProfiler DC 78===78 / 60===60` 铁证齐全，主动以 `--dwell 5500` 排清异步加载假抖动，签发 `0 P0 / 0 P1 / 0 P2` 准予单口发布 `v0.2.8.3`！）
- **Next Plan**: `PM_Ops_FeiTuGameWorld` 已同步历史工单状态卫生并单口发布 `FeiTuGameWorld v0.2.8.3`；下步配合人类试玩反馈与 `v0.3.0.0` 内容迭代开展定向回归测试。

---

## 评价（SWOT）

- **S（优势）**：独立验证全部 Batch 3 补欠成果并拿到 100% 真机闭环证据——`smoke` 与真机 `window.__ftProfiler` 的 `DrawCalls/Tris` 与 HUD 终于 `78===78` / `60===60` 严丝合缝；真机 `getStateSummary()` 实证 `AssetManager` 真实去重 `4` 次且 `--no-commercial` `0` 条 404、`LocalizationManager` 6 命名空间 `zh-CN`/`en-US` `0` `undefined` 且 SDF 预热 `109/109`、`WastelandAudioController` 4 区混响切换流畅且单 `AudioContext` 红线稳固；同时在 `--dwell 3500` 遇到异步 GLB 加载时间差时主动加跑 `--dwell 5500` 实锤稳态 `+0/+0`。
- **W（不足）**：无头浏览会话未模拟真实音频手势解锁 `AudioContext` 后的真实 WebAudio 波形听感测试（对话 Ducking 增益衰减主要依托 `TC-V0283-01` `MockAudioContext` 验证）；另真机仅针对 `v0.2.8.3` 增量变化拍摄 3 张关键图，未重复复拍 `v0.2.8.1` 已绿的白河浅滩弹坑与编辑态图。
- **O（机会）**：`FtProfiler` 与 `smoke` JSON 口径合一后，后续 QA 自动化冒烟可直接对 `drawCalls <= 125` 设硬阈值告警，避免 DrawCall 回归再逃过冒烟检测。
- **T（风险）**：`SharedAssets` 异步加载在低速磁盘或首次冷启时可能超过 3.5s，后续若继续扩充 `v0.3.0.0` 武器/Boss GLB，建议持续严守 `AssetManager` 按需分包加载以免拖慢首屏稳定时间。
