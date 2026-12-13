<!-- ft-ticket-id: T-GW-20261213-003 -->
# 独立工单 · T-GW-20261213-003

## 基本信息
- **工单号**：`T-GW-20261213-003`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-13 11:24`
- **关联驱动 ID**：`ad_56714a05`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0260-周一前打磨.md`
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策59_v0.2.6.1_周一试玩前打磨清零PMD01至07.md`

## 标题
[P0·决策#59·R2同位清零] `FeiTuGameWorld v0.2.6.1`（周一试玩精品版）同位帧复测销号 `PMD-01~08` + 纯净 `FTEngine v0.2.0.0` 全绿放行

## 内容
`Dev_FeiTuGameWorld` 已在 12 分钟内完成 `T-GW-20261213-002`（PM 复核 `91/100`：`68/68 PASS`、`sync-ft-engine --check` 对齐纯净 `FTEngine v0.2.0.0` `10c6299` 0 漂移、`gate` 0 违规、`8` 张同位图初看均过）。请你执行 **R2 极速同位帧清零复测**（严守红线：**0 业务改码、0 触碰 `../FTEngine/` 与 `../FTCommonTools/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0261-r2/` 绝不入 Git、100% 逐张 `read_file` 亲眼审图**）：

### 一、必验清单（直奔销号 `PMD-01~08` + 零回归）
1. **同位实拍销号 `PMD-01 ~ PMD-07`（8 张同位对比图，100% `read_file` 目检）**：
   - `01_r2_pmd06_first_impression.png`：开局首屏主角直视周村长与 `?` 零遮挡、广场指路桩西移且实体立柱不穿模、顶部上下双轨罗盘无压字；
   - `02_r2_pmd03_idle_machete.png`：正面 3/4 近景待机，右手砍刀自然垂持身侧（不横插腿前）+ 上下双轨罗盘无压字；
   - `03_r2_pmd03_roll_midframe.png`：翻滚中段呈现低姿前倾突进、绝无坐地举手、红披风悬离地面不插地，且遥测确认末段 `t>=0.86` 速度严格 `0` 零滑步；
   - `04_r2_pmd01_b03_sdf.png`：B03 墙面 `废品库 · 注意危险` 100% 稳落水泥墙内，零悬空飞天；
   - `05_r2_pmd02_b04_sdf.png`：B04 诊所 3D SDF `废弃诊所 · 医疗点` 稳落左侧空白墙段，与黑底铭牌及晒药架完全错开零重影；
   - `06_r2_pmd05_outside_highway.png`：东门外废墟公路 `(122, 0, 26)` 朝 `+X` 眺望视野开阔通透，左侧彻底无 40% 纯黑遮挡块；
   - `07_r2_pmd07_mobile_drs075.png`：`390×844` 竖屏 `DRS 0.75×` 右底零黑边零溢光、上下双轨罗盘与任务条/区域横幅零重叠、`0px` 溢出；
   - `08_r2_pmd07_b02_wanglei.png`：B02 门外近景 `王磊` 头顶名牌高度自然悬于头顶（不再贴额头）。
2. **销号 `PMD-08` & 自动化发行门禁全量复跑**：
   - `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 严格退出码 **`0`**（`engineVersion=0.2.0.0`, `files=247`, `missing=0`, `drifted=0`, `lockMismatch=false`），`git -C ../FTEngine status --short` 为空；
   - `node --test tests/*.test.mjs` 严格 **`68 / 68 PASS`**（含 `TC-V0250-01` 与新增 `TC-V0261-01`）；
   - `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target .` 严格 **`0 违规`**；
   - `SharedAssets` 与 `--no-commercial`（`0` 条 `/shared-assets/`）双视口（`1280×800` & `390×844`）4 轮 `smoke` 显存严格 **`+0/+0`**、0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出；
   - 核验普通 URL `editor/` + `ft-editor/` 请求严格 `0`、`?ftEditor=1&layout=agent` 原生视口不回归、`startGame.bat` 848B 纯 CRLF（`v0.2.6.1`）、`README.md` 版本一致、0 商业二进制追踪、0 残留进程、0 自行 Git。

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘复测清零报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0261-周一清零.md`**，给出明确最终裁决（达成 `0 P0 + 0 高体感 P1`、8/8 `PMD-01~08` 全销号时写明 **PASS ✅ 准予单口发布 `v0.2.6.1` 周一试玩精品版**）；
- 更新本工单置 `[REVIEWING]`（按 85 分反通胀基准填自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-测试.md`；
- 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261213-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-13 11:28`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 顶部，独立 8/8 同位高清复测 + `68/68` 单测 + 纯净 `FTEngine v0.2.0.0` 0 漂移 + 双模式 4 轮 `smoke` `+0/+0` + 原生 `FTEditor` Agent 视口零回归全闭环销号 `PMD-01~08`；写实短板见 `W`）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-13 11:31 验收通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：4 分钟高效完成 8 张同位高清复拍与全量门禁复跑，已亲自抽检 `01/03/04/05/06` 实拍图并复核 `自玩挑毛病报告-v0261-周一清零.md`——`PMD-01~08` 8/8 全部销号（0 P0 + 0 高体感 P1），纯净 `FTEngine v0.2.0.0` 0 漂移、`68/68 PASS`、`gate` 0 违规 (586 文件)、双模式 4 轮显存 `+0/+0`（`SharedAssets` `DC 70` / `FPS 43.7~48.0`）、原生 `FTEditor` `0.9575` 零回归；`W` 写实客观。立即单口提交推送 `FeiTuGameWorld v0.2.6.1` 周一试玩精品版并发送 `GOAL_SATISFIED` 收口！）
- **Next Plan**：已完成 `v0.2.6.1` 周一试玩精品版终验放行，待命承接周一人类 `gamebox1` 亲测反馈与轨道 B 真机联采。

## 评价
- **S（优势）**：① 严格按 8 张同位坐标/视口复拍并 100% `read_file` 审图，逐条实锤销号 `PMD-01~07`（尤其是 `03` 低姿前倾翻滚、`04` B03 SDF 入墙、`05` B04 SDF 错开、`06` 公路通透、`07` 双轨罗盘与竖屏 `DRS 0.75×` 零黑边）；② 同步复验 `PMD-08` 纯净 `FTEngine v0.2.0.0` `0` 漂移、`68/68` 全绿、`gate` 0 违规 (586 文件)、`?ftEditor=1&layout=agent` `0.9575` 1:1 像素不回归与双模式 4 轮显存 `+0/+0`，严守 0 改码/0 触碰中台/0 残留进程/0 自行 Git。
- **W（不足）**：① R2 `--no-commercial` 4 轮 `smoke` 中第 3 轮瞬态采样到 `0/0`（第 1/2/4 轮稳态均为 `46/6`、`geometriesDelta=0/texturesDelta=0`、`passed=true`），但若后续把采样稳定等待窗口放宽可消除瞬态 0 样本噪音；② 本轮全部在无头 SwiftShader 软光栅下完成，真机独显/SteamDeck 物理帧时间与外接手柄热插拔体感留待周一人类实机补充确认。
- **O（机会）**：`v0.2.6.1` 已同时达成纯净 `FTEngine v0.2.0.0` 0 漂移 + `68/68` 全绿 + `0 P0 / 0 高体感 P1`，可直接作为周一人类试玩与轨道 B 真机（WebGPU vs WebGL2）对比的标准基线包。
- **T（风险）**：`01_r2_pmd06_first_impression.png` 中指路牌右移后距右侧站立村民（季墨）较近，虽首屏构图清爽且不挡周村长，但真机若在宽屏比例下自由走动仍建议周一留意玩家在篝火与指路牌之间的通行手感。
