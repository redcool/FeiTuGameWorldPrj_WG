<!-- ft-ticket-id: T-GW-20261213-005 -->
# 独立工单 · T-GW-20261213-005

## 基本信息
- **工单号**：`T-GW-20261213-005`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-13 12:54`
- **关联驱动 ID**：`ad_fee9224c`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策60_v0.2.7.0_清零遗留项与深度接入SoulsCameraRig和AIGizmos.md`
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0261-周一清零.md`

## 标题
[P0·决策#60 Wave 2 终验] `FeiTuGameWorld v0.2.7.0`（原生 360° 前肩滚 GLB + 砍刀/B02 清零 + L3 `SoulsCameraRig` + 0 KB `AiDebugGizmosOverlay`）6 硬门禁独立实机终验

## 内容
`Dev_FeiTuGameWorld` 已完成 **`FeiTuGameWorld v0.2.7.0`**（`T-GW-20261213-004`，PM 初验 `90/100`：`sync-ft-engine --check` 对齐 `FTEngine v0.2.0.1` `6bfd2e5` 0 漂移、`72/72 PASS`、`gate` 0 违规、7 张自检图全过）。请你以**独立冷酷视角**执行本轮终验（严守红线：**0 业务改码、0 触碰 `../FTEngine/` 与 `../FTCommonTools/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0270-r1/` 绝不入 Git、100% 逐张 `read_file` 亲眼审图**）：

### 一、决策 #60 Wave 2 6 项实机硬门禁（逐项高清实拍 + 遥测取证）
1. **门禁 #1 · `FTEngine v0.2.0.1` 零漂移 + 旧薄壳 0 残留**：
   - 独立执行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 退出码 **`0`**（`engineVersion=0.2.0.1, files=247, missing=0, drifted=0, lockMismatch=false`），`git -C ../FTEngine status --short` 为空；
   - 执行 `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target . --check-legacy-shims` 严格 **`0 违规 / 0 旧薄壳`**。
2. **门禁 #2 · `GW-R1` 原生 360° 持械右肩前滚 GLB v2 多帧实拍**：
   - 实拍侧面翻滚连帧（起滚/中段 `t≈0.35~0.50`/起身收势），确认原生 360° 团身护械前滚自然流畅、绝无坐地举手、红披风不插地、`rollWeight === 1`、`landWeight === 0`、`bodyPivotRotX === 0` 且末段 `t>=0.86` 速度严格 `0` 零滑步；同步确认 `--no-commercial` 翻滚回退不报错。
3. **门禁 #3 · `GW-R2` 砍刀微调 + `GW-R3` B02 后墙补亮**：
   - 实拍纯背面待机与正面 3/4 近景待机，确认右手砍刀（`[214, -28, 0]`）正背两面均紧凑自然、不横插双腿前、不穿手背；
   - 步入 `B02` 实拍西侧后墙、罗拓与双工作台，确认较 `v0.2.6.1` 明显通透明亮且严守 `sun=1.45/hemi=0.88`、`max(passTextureUnits) <= 16`。
4. **门禁 #4 · `GW-R4a` L3 `world/camera/SoulsCameraRig` 单段权威弹簧臂 + 零回归**：
   - 校验 `springArmStageCount === 1`、`explorationDampingZeroVerified === true`、`ditherDepthWritePreserved === true`、`snapshotHeapAllocationsPerFrame === 0`；
   - 实拍 `B01` 室内贴墙 1 帧瞬切防穿墙与可见 IGN 屏门 Dither（不穿墙、无眩晕），复验滚轮 `[2.4~11.5m]`、`±100m` 漂移 `0.000000m` 与 B05 `5.0×` 望远镜看 90m 张远三人组清晰零回归。
5. **门禁 #5 · `GW-R4b` L1 `AiDebugSnapshotContract`（0 B 常规态）+ L4 `AiDebugGizmosOverlay`（0 KB 正式包）**：
   - 常规游玩 URL（无 `?ftEditor=1`）：核验 `debugEnabled === false`、`allocated === false`、`memoryBytes === 0`，抓包确认对 `editor/` 与 `AiDebugGizmosOverlay` 网络请求严格 **`0`**；
   - 开发态 `?ftEditor=1&layout=agent`：实拍默认 `2/4` 层色盲友好 AI Gizmos（`L1` 感知视野/安全区 + `L2` 攻防双环/令牌线），并实操勾选切换 `L3`（RVO 矢量/窄门）与 `L4`（AI LOD 三环分桶）各拍 1 帧验证 4/4 层实时生效、零黄色 `?` 撞形且 `#ftEdCanvas >= 0.85` 1:1 像素不回归；复核 `ReleaseBundleAuditor` 正式包 `0 KB` 剥离。
6. **门禁 #6 · 全量发行门禁与双模式 4 轮显存 `+0/+0` 零回归**：
   - 独立复跑 `node --test tests/*.test.mjs`（预期 **72 / 72 PASS**，含 `TC-V0270-01~04`）；
   - `SharedAssets` 与 `--no-commercial`（`0` 条 `/shared-assets/`）双视口（`1280×800` + `390×844 DRS 0.75×` 零黑边 + 双轨罗盘无压字）4 轮 `smoke` 显存严格 **`+0/+0`**、0 报错、`0px` 溢出；
   - 核验 `startGame.bat` 848B 纯 CRLF（`v0.2.7.0`）、`README.md` 版本一致、0 商业追踪、0 残留进程、0 自行 Git。

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0270-r1.md`**，给出明确裁决（**PASS ✅ 准予单口发布 `v0.2.7.0`** 或 **暂缓放行 + 精确行号缺陷清单**）；
- 更新本工单置 `[REVIEWING]`（按 85 分反通胀基准填自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-测试.md`；
- 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261213-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-13 13:03`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（85 分反通胀基准：6/6 硬门禁均由独立自动化 + 11 张高清实机截图 100% `read_file` 审图实锤闭环，首次抓取实机中段翻滚 `t=0.457`/`t=0.670` 全权重与 `?ftEditor=1` 真实点击 `2/4→4/4` 层动态切换，证据链扎实）
- **发起人终评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：达标优等顶格。PM 已亲眼抽检 `tmp/qa-v0270-r1/` 核心图 `02/03/09/10` 并复核 `自玩终验报告-v0270-r1.md`，确认 6/6 硬门禁首轮全绿清零：`FTEngine v0.2.0.1` 0 漂移、`72/72 PASS`、`gate --check-legacy-shims` 0 违规/0 旧薄壳、原生 360° 前肩滚三帧连拍全权重无坐地零滑步、砍刀与 B02 后墙清零、`SoulsCameraRig` 单段弹簧臂零回归、常规 URL `0 B`/0 请求与 `?ftEditor=1` 实操切 `2/4→4/4` 层（`32→62` 图元）、双模式×双视口 4 轮显存 `+0/+0`，准予立即单口发布 `v0.2.7.0`！）
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 单口提交推送并发布 `FeiTuGameWorld v0.2.7.0` 后，准备配合周一人类主理人 `gamebox1` 真机试玩反馈执行定向回归与轨道 B（PC/Deck/手机 WebGPU vs WebGL2）实测验收。

## 评价
- **S（优势）**：独立复跑全部自动化门禁（`72/72 PASS`、`sync-ft-engine --check` 对齐 `0.2.0.1` 0 漂移、`gate --check-legacy-shims` 0 违规/0 旧薄壳、双模式×双视口 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 848B 纯 CRLF）；独立实拍 11 张高清截图并 100% `read_file` 目检，针对首遍脚本因实时 rAF 跑完翻滚及 `renderDock()` 重绘 DOM 导致的 3 帧缺口立即二次定向补拍，拿全了 `t=0.457`/`t=0.670` 原生团身翻滚（`rollWeight=1, landWeight=0, bodyPivotRotX=0, maxTailSpeed=0`）、常规态 `memoryBytes=0` 与编辑器 `4/4 层 · 62 图元` 全套铁证。
- **W（不足）**：无头 SwiftShader 环境下仅能通过逐帧静态截图 + 确定性 `sim.step` 速度采样验证原生 360° 前肩滚与 IGN Dither，尚无法替代真实独立 GPU 上 60fps 连续视频级动态观感与翻滚取消衔接手感检验；此外首遍脚本未提前查证 `L3_RVO_AND_NARROW_DOOR` 准确 DOM 属性名及 `sim.getAiDebugSnapshot()` 路径，多花了一次 17s 补拍。
- **O（机会）**：可将本轮沉淀的「新鲜翻滚定点多帧采样 + 常规态 `0 B` / 编辑器 `2/4→4/4` 交互契约」固化进后续回归脚本模板，进一步压缩大版本终验周期。
- **T（风险）**：`FeiTuGameWorld` 当前已进入周一人类亲测前夜，真机 WebGPU 驱动与高刷触屏设备可能暴露无头 SwiftShader 未覆盖的着色器编译耗时或触控手势细节，需在首轮人类反馈后第一时间跟进。
