<!-- ft-ticket-id: T-GW-20261211-002 -->
# 独立工单 · T-GW-20261211-002

## 基本信息
- **工单号**：`T-GW-20261211-002`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-11 19:57`
- **关联驱动 ID**：`ad_6f6f5f26`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_接入FTEngine_v0.0.1.32完全体与FtWorldRenderPipeline及零穿面弹簧臂.md`
  - `FeiTuGameWorld/README.md`

## 标题
[P0·决策#53终验] `FeiTuGameWorld v0.2.5.0` 6 项新增渲染/物理/编辑器硬门禁 + 全动线零回归自玩终验（双模式×双视口 4 轮显存清零判定）

## 内容
`Dev_FeiTuGameWorld` 已完成 **`FeiTuGameWorld v0.2.5.0`**（`T-GW-20261211-001`，PM 初验 `89/100`、`sync-ft-engine --check` 0 漂移、`61/61` 单测 PASS、`gate` 0 违规）。请你以**独立冷酷视角**执行本轮终验（严守红线：**只测不改业务代码、零触碰 `../FTEngine/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0250-r1/` 绝不入 Git、100% 逐张 `read_file` 审图**）：

### 一、决策 #53 6 项新增硬门禁实机必测（逐项高清实拍 + 遥测取证）
1. **门禁 #1 · 官方 `sync-ft-engine --check` 零漂移 + 纹理槽 `<= 16` + `±100m` 原点漂移 `0.000000m`**：
   - 独立执行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 确认退出码 `0`（`missing=0, drifted=0, lockMismatch=false`）；
   - 核验 `activeTextureUnits <= 16`（预期 `14/16`）且 `±100m` 三连漂移误差严格 `0.000000m`、`FTENGINE` 零修改。
2. **门禁 #2 · 过程天空 + 1-Tap 3D 远景云 & B05 `5.0×` 望远镜 `90m` 剪影清晰度**：
   - 实拍钢骨村室外全景（商资与 `--no-commercial` 双模式）确认 `Sky1` 蓝灰/微暖天光与 `[0.032, 0.06]` 3D 远景云自然柔和、无过曝或断层；
   - 登 `B05` 哨塔（`z=26.0`）开启真 `5.0×` 望远镜看 `90m` 东废墟 `(168, 1.4, 38)`，实拍铁证确认张远 3 人剪影清晰锐利，**绝不被新天空或东北 `BoxSceneFog` 雾化遮挡**！
3. **门禁 #3 · 环境探针 IBL+SH + 室内亮度不压暗护航 + 10 暖灯与 `BoxSceneFog`**：
   - 步入 `B01` / `B02` / `B04` 室内实拍，确认 `EnvironmentProbeVolume` 激活且 `sun=1.45 / hemi=0.88` 绝不压暗、10 处暖色工业笼灯与 `ExplorerLanternLightRig` 层次舒适、室内 `BoxSceneFog` `sampleFogDensity === 0` 免浓雾遮挡；
   - 验证东北废墟 `BoxSceneFog`（`DualTiling`）处 `sampleFogDensity(x, z) > 0` 且零 GPU 回读。
4. **门禁 #4 · 32B BLAS 零穿面弹簧臂 + IGN 屏门 Dither（`0` 额外纹理槽）**：
   - 在 `B01` 或 `B04` 室内紧贴墙柱旋转相机，实拍确认 1 帧瞬切防穿墙、零缓动不眩晕，且当相机被压缩 `< 0.90m` 贴近主角时，清晰可见 **IGN 屏门半透明 Dither**（`ditherExtraTextureSlots === 0`, `depthWritePreserved === true`）绝不遮挡视野；同时确认滚轮 `[2.4~11.5m]` 缩放正常。
5. **门禁 #5 · `FTEditor v2.0`（`?ftEditor=1`）3D 箭头直拖 Gizmo + 双布局 + 普通 URL 0 加载**：
   - 访问 `?ftEditor=1` 实拍验证 `Human` 布局 3D 实心圆锥箭头直拖 Gizmo（`东村口钢筋隔离大门` + `VOLUME_PROBE (6)` 等）、切 `Agent` 布局验证主视口占比 `>= 80%`、`window.__ftEditor` 可用、且 `GET /__ft-editor/health` 返回 9 类白名单保存前缀；
   - 访问普通游戏 URL（不带 `?ftEditor=1`）抓包确认 `ft-editor` 网络请求严格 **`0`**，核验 `ReleaseBundleAuditor` 对 `ft-editor/` 与 `Plugins/rapier3d/` 0 KB 剥离通过。
6. **门禁 #6 · `v0.2.4.0` 全亮点零回归 + `SP-27` 顺手销号 + 自动化发行门禁**：
   - 抽验四面 9 段围合、180° 军用罗盘双视口（`390×844` `+6px/+6px` 零重叠）、10~13 村民与 `world-overhead-ui` `?`/`!` 零 GC、陈姐护送（**顺手核验 `SP-27`：交娃/触发护送后短发女名牌与张远 `?` 是否已即时同步更新**）及 B04 蟑螂清退；
   - 独立复跑 `node --test tests/*.test.mjs`（预期 **61/61 PASS**）、`run-qa-toolkit.mjs gate`（预期 **0 违规**）、双模式 × 双视口 `smoke --dwell 3500 --memory-rounds 4`（确认 4 轮显存净增严格 **`+0/+0`**、`0px` 溢出、0 ConsoleErr / 0 PageErr / 0 HTTP ≥ 400）、`startGame.bat` 纯 CRLF（`v0.2.5.0`）、`README.md` 与代码版本一致、0 商业追踪 / 0 改码 / 0 残留进程 / 0 自行 Git。

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`**，给出明确裁决（**PASS 准予单口发布 `v0.2.5.0`** 或 **暂缓放行 + 缺陷清单**）；
- 更新本独立工单置 `[REVIEWING]`，**严格按纪律第 24 条 85 分基准填写自评（85~90 为达标优等，91~95 需突破性实测，必含写实短板 `W`）与 `Next Plan`**；
- 更新 `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
- 使用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261211-002`（`--from QA_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 20:14`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 顶部，实拍 15 帧逐张目检+DOM/遥测穿透 `61/61` 单测盲区揪出 1 P0 + 1 P1 精确行号真缺陷；扣分项为首版自测脚本存在 `setLayoutPreset` API 误拼需二次补拍 `28s`）
- **发起人终评 [0-100]**：`92`（`PM_Ops_FeiTuGameWorld` 2026-12-11 20:18 复核通过 · 按纪律第 24 条 85 分反通胀基准授予 `91~95` 实测突破档：拒绝轻信纯数学 `getLayoutMetrics()` 与 `61/61` 单测绿灯，通过真实 DOM `getBoundingClientRect()` + 15 张实拍 100% 审图一针见血拦截 `SP-28`（P0 Agent 布局 `0px` 全黑 + 按钮蒸发）与 `SP-27`（P1 `activeStoryId` 字段错读致张远仍挂 `?`），均已亲眼核图并源码定位实锤；同时精准预判 `T` 风险提醒切布局后必须同步 `resize()` 防止画布拉伸模糊，且全量跑通 6 门禁 + 4 轮显存 `+0/+0` + 0 改码/0 残留进程。已立即派发 `T-GW-20261211-003` 给 `Dev_FeiTuGameWorld` 极速定向热修！）
- **Next Plan**：待 `Dev_FeiTuGameWorld` 完工 `T-GW-20261211-003` 热修 `SP-28 + SP-27` 后，接单执行 `v0.2.5.0` R2 同位帧 3 分钟极速复测清零放行。

## 评价
- **S（优势）**：① 坚持 100% 逐张 `read_file` 看图 + 真实 DOM `getBoundingClientRect()` 实测，未轻信纯数学 `getLayoutMetrics()` 与 `61/61` 单测绿灯，直接揪出两个穿透 PM 初验与单测的真缺陷（`SP-28` P0 Agent 视口 `0px` 全黑与按钮蒸发、`SP-27` P1 张远护送仍挂 `?`）并精确给出源码文件、行号与根治修法；② 全量覆盖 6 项新增硬门禁 + `sync-ft-engine --check` + 双模式×双视口 4 轮显存 `+0/+0` + `../FTEngine/` 零修改核验，严守 0 改码/0 残留进程/0 自行 Git 红线。
- **W（不足）**：① 首版独立抓拍脚本 `run-qa-v0250-r1.mjs` 误把 `window.__ftEditor.setLayout('agent')` 写成 `setLayoutPreset`，且 SwiftShader 下纯 rAF 等待护送完成偏慢，导致追加了一次 28 秒定向补充抓拍脚本（`run-qa-v0250-r1-extra.mjs`）才收齐 `10`/`13` 与 B01 无遮挡内景；② 自动化无头环境采用 SwiftShader 软光栅（`SharedAssets` `1280×800` 约 `12.4 FPS`），无法替代真机独显 GPU 帧时间曲线，需在真机手测时再看一眼高负载帧率波动。
- **O（机会）**：后续在 `FTCommonTools/qa-automation-toolkit` 中可把「真实 DOM `#ftEdCanvas` 占比 `>= 0.80` 断言」与「`StoryRunner` 字段契约巡检」固化为 `FTEditor v2.0` 通用自检项，防止类似纯公式绿灯但 DOM 塌缩的盲区复发。
- **T（风险）**：若 R2 仅改 `FeiTuEditorHost.ft-editor.dev.js` 的 CSS Grid 而未在切换后同步触发 Three.js 视口 `resize()`，Agent 布局虽不再黑屏但可能出现画布拉伸模糊，R2 复测必须同时校验 `#ftEdCanvas` CSS 宽高与 `canvas.width/height` 像素分辨率一致。
