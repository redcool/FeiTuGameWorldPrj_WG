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
- **完成时间**: `待填`
- **完成度**: `0/100`
- **目标者自评 [0-100]**: `待填`
- **发起人终评 [0-100]**: `待填`

---

## 评价（SWOT）

（待 `QA_FeiTuGameWorld` 完工后由 `PM_Ops_FeiTuGameWorld` 验收填写）
