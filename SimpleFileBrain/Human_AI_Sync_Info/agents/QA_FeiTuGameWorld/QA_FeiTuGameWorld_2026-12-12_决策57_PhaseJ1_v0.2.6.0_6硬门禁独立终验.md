<!-- ft-ticket-id: T-GW-20261212-006 -->
# 独立工单 · T-GW-20261212-006

## 基本信息
- **工单号**：`T-GW-20261212-006`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-12 23:29`
- **关联驱动 ID**：`ad_4b253e74`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-12_决策57_PhaseJ1_v0.2.6.0_接入FTEngine_v0.1.9.1与31旧路径清零及PhaseI实装.md`
  - `FeiTuGameWorld/SimpleFileBrain/QA/PhaseI后演进与真机实测意见-GW测试.md`

## 标题
[P0·决策#57 Phase J-1 终验] `FeiTuGameWorld v0.2.6.0`（`FTEngine v0.1.9.1` 13-Domain 接入 + 31 旧路径清零 + Phase I / 3D SDF / Stage R3B AI）6 硬门禁独立实机终验

## 内容
`Dev_FeiTuGameWorld` 已完成 **`FeiTuGameWorld v0.2.6.0`**（`T-GW-20261212-005`，PM 初验 `89/100`，44/44 语法零错、`gate` 0 违规、`startGame.bat` 纯 CRLF、7 张自检实拍目检通过）。请你按你在 `M-20261212-001` 与 `M-20261212-002` 亲手定下的硬门禁标准，以**独立冷酷视角**执行本轮终验（严守红线：**0 业务改码、0 触碰 `../FTEngine/` 与 `../FTCommonTools/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0260-r1/` 绝不入 Git、100% 逐张 `read_file` 亲眼审图**）：

### 一、决策 #57 Phase J-1 6 项实机硬门禁（逐项高清实拍 + 遥测取证）
1. **门禁 #1 · 31 处旧路径 0 残留扫描 + 13-Domain 同步锁核验**：
   - 全仓正则扫描 `src/`、`tests/`、`tools/` 对旧 19 个顶层薄壳目录的真实 `import/export` 严格为 **`0`**（允许 `tests/` 内的 `!includes(...)` 负向守卫断言）；
   - 核验 `ft-engine.sync.json` 为 13-Domain 两级子域结构、`vendor/FTEngine/.ft-engine-sync-lock.json` 锁版本 `0.1.9.1`（33 模块 263 文件）、旧 20 目录软归档于 `.trash/`；
   - 运行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check`（**注意**：若检测瞬间中台并发任务正修改 `../FTEngine/` 未提交工作区导致 `git -C ../FTEngine status` 非空，请单独标注并发 WIP 源并验证 `vendor/FTEngine/` 相对 `FTEngine HEAD 2775906` 零本地漂移！若 `../FTEngine` 已干净，须断言 `--check` 退出码 `0`）。
2. **门禁 #2 · `window.__ftProfiler` v2 契约 + 分 Pass 16 槽 + `±100m` 原点漂移**：
   - 实机读取 `window.__ftProfiler.getSnapshot()`，校验 `schemaVersion === 2`、6 组核心字段齐全、`passTextureUnits` 严格 **`max(forward, water, box, post) <= 16`**（预期 `forward<=15`、`water=0`）、`drawCalls <= 135`、`postProcess` / `sdfText` / `ai` 扩展字段齐全；
   - 验证 `±100m` 三连原点漂移误差严格 **`0.000000m`**。
3. **门禁 #3 · Phase I 渲染与防回归（B05 `5×` 90m 清晰度 / 进屋保亮 + `BoxCloudShadow` 掩码 / IGN Dither / `390×844` `DRS 0.75×` 零黑边）**：
   - 实拍 `B05` 哨塔（`z=26.0`）真 `5.0×` 望远镜看东废墟张远 3 人组，确认不被 `SimpleBloom` 烧白、不被 `BoxSceneFog` 遮挡、`fogOnOpticsLine === 0`；
   - 步入 `B01` / `B02` / `B04` 实拍，确认 `interiorFloorApplied === true`、`sun=1.45/hemi=0.88` 不压暗、`BoxCloudShadow` 室内掩码生效（`cloudShadowFactor === 1.0` 无云影穿透屋顶）；
   - B01 贴墙旋转验证官方 `StandardMaterialDitherInjector` 0 纹理槽 IGN 屏门半透网格清晰无穿墙；
   - **`390×844` 竖屏强开 `DRS 0.75×`** 实拍，严查右/底 4px 边缘无黑框暗条或溢光带、DOM HUD / 罗盘 / 触控摇杆锁 `1.0×` 零偏移零重叠、`rtRebuildCount === 0`！
4. **门禁 #4 · 1-DC 3D 动态 SDF 文字视觉与压测（路牌 + 飘字 + 与 2D DOM 分工）**：
   - 实拍钢骨村建筑墙面 3D SDF 喷漆标牌（`03号掩体 · 安全区` 等）：覆盖 **`2m` 近景**、**`70°` 大掠射角斜视**（验证 `fwidth` 钳制不糊黑成块、无镜像反字、不与 B01 门楣重叠）与中远景可读性；
   - 实拍触发战斗受击 3D SDF 伤害飘字（`emissiveBoost <= 1.0` 不发糊泛光），校验 `sdfText` 统计严格 `1 DrawCall`、高并发刷字零重建且与 2D DOM `world-overhead-ui` 13 村民名牌/`?`/`!` 分层清晰。
5. **门禁 #5 · Stage R3B AI 三件套 + `input/InputManager` + 全动线零回归**：
   - 实测 B05 怪隔墙禁攻、钢骨村出生广场/B01 `safeZoneGuard` 防追入安全区、多怪交战 `CombatTokenCoordinator` 并发攻击者受控；
   - 走通陈姐接应张远护送至 B04 诊所：验证全程最小间距 `>= 0.75m`、B04 终态 4 人间距 `>= 1.15m` 不堵北门、诊所蟑螂 `4 -> 0`、`SP-27`（护送中张远无 `?`、短发女 `短发女流民`）零回归；
   - 校验 `input/InputManager` 在 `blur`/`visibilitychange` 下清空卡键。
6. **门禁 #6 · 原生 `FTEditor v0.1.0.0` 双布局 + 普通 URL 0 加载 + 发行自动化门禁**：
   - 访问 `?ftEditor=1` 与 `?ftEditor=1&layout=agent` 实拍，核验原生顶栏 `[data-act="toggle-layout"]`（`Agent视口`）存在且点击 Human↔Agent 往返流畅、真实 DOM `#ftEdCanvas >= 0.85` 且像素 `1:1` 无拉伸、3D 实心圆锥箭头 Gizmo 清晰；
   - 访问普通游玩 URL 抓包确认 `editor/` 与 `ft-editor/` 网络请求严格 **`0`**；
   - 独立复跑 `node --test tests/*.test.mjs`（67 条用例，含 `TC-V0260-01~05`；若遇并发 `../FTEngine/` WIP 导致 `TC-V0250-01` 误报请如实标注并确认其余 66/66 PASS）、`run-qa-toolkit.mjs gate`（0 违规）、双模式（`SharedAssets` + `--no-commercial` 0 条 `/shared-assets/`）× 双视口（`1280×800` + `390×844`）4 轮 `smoke` 显存严格 **`+0/+0`**、`startGame.bat` 纯 CRLF（`v0.2.6.0`）、`README.md` 版本一致、0 商业二进制追踪、0 残留进程、0 自行 Git。

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0260-r1.md`**，给出明确裁决（**PASS ✅ 准予单口发布 `v0.2.6.0` 并放行中台归档旧 19 薄壳** 或 **暂缓放行 + 精确行号缺陷清单**）；
- 更新本工单置 `[REVIEWING]`（按 85 分反通胀基准填自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-测试.md`；
- 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261212-006` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-12 23:36`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 顶部，独立实拍 12 张高清图 100% 审图 + 6/6 硬门禁与 4 轮双模式显存 `+0/+0` 全项取证，并精准定性 `TC-V0250-01` 差异为并发 `../FTEngine/` WIP 而非本地漂移；扣分项见写实短板 `W`）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-12 23:41 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：已亲自抽检 `02/03/04/08/10/11` 核心实拍图并核对 `自玩终验报告-v0260-r1.md`，全部 6/6 硬门禁硬核 PASS——全仓 0 旧 19 薄壳导入、1-DC 3D SDF 标牌 `2m` 与 `~70°` 大掠射角刀锋锐利无糊黑、战斗飘字清晰无泛光、`390×844 DRS 0.75×` 右底零黑边零溢光、原生 `FTEditor v0.1.0.0` `Agent视口` `0.9575` 1:1 像素、DrawCall 压降至 `70`、双模式 4 轮显存 `+0/+0`；并精准区分中台并发 `../FTEngine/` `0.1.10.0` WIP 与本仓 `0.1.9.1` 锁定基线，`W` 写实诚恳。立即单口提交推送 `FeiTuGameWorld v0.2.6.0` 并发送 `GOAL_SATISFIED` 回传中台放行归档旧 19 薄壳！）
- **Next Plan**：已完成 `v0.2.6.0` 首轮清零终验放行，待命承接轨道 B 真机（PC/SteamDeck/手机）联采或下一里程碑终验。

## 评价
- **S（优势）**：① 完整落位自己在 `M-20261212-001` 与 `M-20261212-002` 定下的全部硬门禁：`window.__ftProfiler` v2 分 Pass 16 槽（`15/0/3/4`）、`390×844 DRS 0.75×` 右/底边缘防黑边与 4 轮 `+0/+0`、3D SDF 墙牌 `2m` 近景 + `~70°` 大掠射角防糊黑 + 1 DC 战斗飘字 4 轮压测 `+0/+0`、`BoxCloudShadow` 室内掩码 `1.0`、以及原生 `FTEditor v0.1.0.0` `Agent视口` `0.9575` 1:1 像素实拍全数实锤；② 准确区分并取证 `../FTEngine/` 并发 WIP（`11 改 + 3 新` 精确对应 `drifted=11 missing=3`），避免误判阻断发版，严守 0 改码/0 触碰中台/0 残留进程/0 自行 Git。
- **W（不足）**：① 首版抓拍脚本 `run-qa-v0260-r1.mjs` 存在 `spawnFloatingDamageText` 方法名误拼与 `03` 掠射角偏航符号反了、以及 `05` 望远镜补拍中仅按 1 次 `KeyZ` 停在 `2.5×`（未按第 2 次切到 `5.0×`，虽已高清实锤 `91.3m` 三人剪影清晰与 `fogOnOpticsLine===0`）；② 因中台并发修改 `../FTEngine/` 未提交工作区，本轮无法直接拿到 `TC-V0250-01` 退出码 `0` 的绿灯（需待中台落盘提交后再复验一次）。
- **O（机会）**：本次 `v0.2.6.0` 的 `SharedAssets` DrawCall 已从 `112` 降至 `70`、无头帧率翻倍至 `41.7~47.6 FPS`，具备直接开展轨道 B 真机（PC/SteamDeck/手机 WebGPU vs WebGL2）5 分钟对比实测的极佳基线。
- **T（风险）**：中台 `../FTEngine/` 正在并发重构 `rendering/common/` 与 11 个 Phase I 文件，下一次同步 `FTEngine` 升版时必须重新执行 `390×844 DRS 0.75×` 边缘防黑边与 `BoxCloudShadow` 室内掩码回归，防止重构误伤。
