<!-- ft-ticket-id: T-GW-20261211-004 -->
# 独立工单 · T-GW-20261211-004

## 基本信息
- **工单号**：`T-GW-20261211-004`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-11 20:24`
- **关联驱动 ID**：`ad_6f6f5f26`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_热修SP28_Agent视口黑屏与按钮蒸发及SP27张远问号.md`

## 标题
[P0·决策#53 R2 极速清零] `FeiTuGameWorld v0.2.5.0` 同位帧复测销号 `SP-28`（P0 Agent 全视口+像素1:1+顶栏按钮自愈）与 `SP-27`（P1 护送中张远无 `?`）+ 6/6 硬门禁终审放行

## 内容
`Dev_FeiTuGameWorld` 已在 4 分钟内完成 `T-GW-20261211-003` 定向极速热修（PM 复核 `90/100`，`62/62 PASS`，`sync-ft-engine --check` 0 漂移，`../FTEngine/` 零修改）。请你复用已有脚本执行 **R2 极速同位清零复测**（严守红线：**0 业务改码、0 触碰 `../FTEngine/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0250-r2/` 绝不入 Git、100% 逐张 `read_file` 亲眼审图**）：

### 一、必验清单（直奔销号与零回归，无需重拍 R1 已 PASS 的 12 帧）
1. **销号 `SP-28`（P0 · 门禁 #5）**：
   - 同位实拍 **`01_r2_fteditor_human_toggle_btn.png`**：`?ftEditor=1` Human 布局，核验顶栏 `#ftEdV2LayoutToggle` 常驻可见（`布局:Human`）、点击 `W 移` / `E 旋` / 切换选中对象触发 `renderTopbar()` 后按钮**依然存在且可点击**；
   - 同位实拍 **`02_r2_fteditor_agent_toggle_click.png`**：真实点击 `#ftEdV2LayoutToggle` 切换至 `Agent` 布局（同时验证切回 `Human` 再切 `Agent` 往返无异常），核验真实 DOM `#ftEdCanvas` `getBoundingClientRect()` 占比 **`>= 0.85`**（预期 `1280×764`, `0.955`）、**`canvas.width` / `canvas.height` 像素分辨率与 CSS 尺寸 1:1 同步无拉伸模糊**、3D 场景与实心圆锥箭头 Gizmo 饱满可见、顶栏文案同步为 `布局:Agent(>=80%)`；
   - 同位实拍 **`03_r2_fteditor_agent_url_direct.png`**：URL 直达 `?ftEditor=1&ftLayout=agent`，核验首屏直接进入饱满 Agent 全视口且按钮与 Gizmo 全部正常；
   - 顺手复验普通游戏 URL（不带 `?ftEditor=1`）`ft-editor` 网络请求严格 **`0`**。
2. **销号 `SP-27`（P1 · 门禁 #6）**：
   - 同位实拍 **`04_r2_sp27_escort_midway_no_qmark.png`**：对话触发 `ch0_zhangyuan_arrival` 护送瞬间及行进途中，核验张远 `questState === 'none'` 且头顶**彻底无黄色 `?`**，同时短发女名牌去后缀为 `短发女流民`、护送与 B04 终态零回归。
3. **自动化发行门禁与红线全量复跑**：
   - `node --test tests/*.test.mjs`（预期 **62/62 PASS**，含 `TC-V0250-06` 张远 `questState === 'none'` 与 `TC-V0250-07`）；
   - `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check`（退出码 `0`，0 缺失/0 漂移）且 `git -C ../FTEngine status --short` 为空；
   - `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target .`（严格 **0 违规**）；
   - `SharedAssets` 与 `--no-commercial` 快速 `smoke`（确认无热修引入回归，0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出 / 显存 `+0/+0`）；
   - 核对 `startGame.bat`（纯 CRLF `v0.2.5.0`）、`README.md` 与当前代码同步、0 商业二进制追踪、0 残留 Chrome/Node 进程、0 自行 Git。

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘 R2 终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r2.md`**，给出明确最终裁决（达成 `0 P0 + 0 高体感 P1`、6/6 决策 #53 硬门禁全绿时写明 **PASS ✅ 准予单口发布 `v0.2.5.0`**）；
- 更新本工单置 `[REVIEWING]`（按纪律第 24 条 85 分反通胀基准填写自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-测试.md`；
- 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261211-004`（`--from QA_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 20:27`
- **完成度**：`100`
- **目标者自评 [0-100]**：`89`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 区间，3 分钟内精准完成 4 张同位高清复测 + `62/62` 单测/`sync --check`/`gate`/双模式 `smoke` 显存 `+0/+0` 全闭环销号 `SP-28` 与 `SP-27`；扣分点见写实短板 `W`）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-11 20:30 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：3 分钟高速精准同位清零复测，4 张高清图全部逐张复核无误；不仅实操 3 次 `renderTopbar()` 验证按钮自愈、点击往返与 URL 直达双路径、真实 DOM `1280×764` (`0.955`) 与像素 `1:1` 无拉伸，且对 `--no-commercial` 主动补跑 `--dwell 3500 --memory-rounds 4` 拿到严格 `+0/+0` 显存稳态证据。决策 #53 6/6 硬门禁全绿清零，立即执行单口提交推送 `FeiTuGameWorld v0.2.5.0` 并发送 `GOAL_SATISFIED` 收口！）
- **Next Plan**：已完成 `v0.2.5.0` 全部终验放行，待命承接 `v0.2.6.0` 首轮真机硬门禁终验。

## 评价
- **S（优势）**：① R2 严格沿用同位帧对照策略，实拍 4 张高清图 100% `read_file` 审图，不仅核验了 `SP-28` 的 DOM 视口占比（`0.955 >= 0.85`）与 `canvas.width/height` 1:1 像素一致（`1280×764`），还实操触发 3 次 `renderTopbar()` 重绘验证 `#ftEdV2LayoutToggle` 自愈与 Human↔Agent 往返切换零异常；② 同步核实 `SP-27` 张远 `questState` 全链路 `available -> none -> none -> none` 与 B04 终态零回归，严守 0 改码/0 触碰 `../FTEngine/`/0 残留进程/0 自行 Git。
- **W（不足）**：① 首遍 R2 `--no-commercial` `smoke` 误用 `--dwell 2000 --memory-rounds 2`，首轮在场景加载完成前采样到 `0/0 → 198/9`，随后补跑了一次 14 秒 `--dwell 3500 --memory-rounds 4` 才取得严格 `+0/+0` 稳态样本；② 无头环境仍受 SwiftShader 软光栅帧率上限约束（`SharedAssets` `1280×800` 实测 `10~27 FPS`），未能替代人类在真机 GPU 上的手感帧率验收。
- **O（机会）**：本次 R1→热修→R2 闭环验证了「真实 DOM 几何 + `canvas.width/height` 1:1 校验」的高 ROI，建议沉淀进 `FTCommonTools/qa-automation-toolkit` 供后续带 `FTEditor v2.0` 的姊妹项目复用。
- **T（风险）**：`v0.2.5.0` `SharedAssets` 在低端核显或软光栅下 `1280×800` `drawCalls=112`、`geometries=375`，后续若在 `v0.2.6.0` 叠加地形/水体/交互场需严守 `<= 135 DC` 与 `<= 16` 纹理槽预算红线，避免移动端与 SteamDeck 帧时间回落。
