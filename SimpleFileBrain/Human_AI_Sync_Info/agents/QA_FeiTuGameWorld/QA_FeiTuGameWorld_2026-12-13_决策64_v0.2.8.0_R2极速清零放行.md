<!-- ft-ticket-id: T-GW-20261213-012 -->
# 独立工单 · T-GW-20261213-012

## 基本信息
- **工单号**：`T-GW-20261213-012`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**R2 极速同位清零放行（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**
- **创建时间**：`2026-12-13 23:34`
- **关联驱动 ID**：`ad_fe67b69b`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_极速热修SP29白河浅滩水体弹坑与SP30_31.md`

## 标题
[P0·决策#64 R2 极速清零] `FeiTuGameWorld v0.2.8.0` 同位帧复测销号 `SP-29`（白河水体+油桶弹坑）与 `SP-30/31`（返村 DC<=125 + 竖屏扫键）+ 10/10 探雷全绿放行

## 内容
`Dev_FeiTuGameWorld` 已完成 `T-GW-20261213-011` 极速定向热修（PM 初验 **`91/100`**：`78/78 PASS`、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` 0 违规、3 张热修自检图逐张目检 PASS，并顺带捕获第 8 条上游引擎缺陷 `[P1] R2-GW-08`）。

请你执行 **R2 极速同位复测清零**（严守红线：**0 业务改码、0 触碰中台仓库、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0280-r2/` 100% 逐张 `read_file` 审图**）：

1. **同位实拍销号 `SP-29`（`MINE-02` + `PX-06`）**：
   - `01` `(2,1)` 白河浅滩动态水面 + 涉水波纹（确认 `waterY=+0.06m` 酸绿水面与同心波纹肉眼清晰可见，且回到钢骨村 `0,0` 保持 `waterEnabled=false` / `hasBaiheCraterPatch=false` 0 VRAM 休眠）；
   - `02` `(2,1)` 引爆 `barrel_2_1_a` 实时凹陷焦黑弹坑 + 刀光/SDF（确认 `applied===true, updatedVertices>0` 且画面肉眼可见凹陷焦坑）。
2. **同位核验销号 `SP-30` & `SP-31`**：
   - 核实 `(50,50) → (250,136) → (50,50)` 返村后立即修剪至 `loadedChunks <= 9`、稳态 `DC <= 125`（不再飙至 `156~157`）；
   - `03` `390×844 DRS 0.75×` 实拍验证新增 `扫` 键（`>=44×44px`、0 重叠、0 溢出、点按即触发 `BoxScan` 脉冲环）、桌面键位提示含 `X 扫描 · F5/F9 存读档`、以及 `webglcontextrestored` 后 `postComposer.contextRestoreCount >= 1`。
3. **全量发行门禁与 `R2-GW-08` 复核**：
   - 复跑 `node --test tests/*.test.mjs`（**78/78 PASS**）、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` 0 违规（603 文件）/ 0 旧薄壳、双模式×双视口 4 轮 `smoke` 显存严格 **`+0/+0`** + `--editor-check` PASS、`startGame.bat` 纯 CRLF；
   - 确认并汇入第 8 条 Round 2 引擎缺陷 **`[P1] R2-GW-08`**（`ThreeTerrainAndWaterAdapter.js:372` 懒挂载 `waterMesh` 未叠 `originShiftTotal` & `:428` `applyDeformStamp` 传旧键名 `worldX/worldZ/radiusMeters/depthMeters`）。
4. **交付物**：
   - 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r2.md`**（给出 **10/10 探雷 + 8/8 像素红线全绿 PASS ✅ 准予单口发布 `v0.2.8.0`** 与完整 **8 条 Round 2 引擎反馈总表 `R2-GW-01~08`**）；
   - 更新本工单置 `[REVIEWING]`、更新 `Agent同步状态-测试.md`，投递 `R-GW-20261213-012` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-13 23:38`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（85 分反通胀基准：4 张 R2 同位高清截图 100% `read_file` 审图铁证销号 `SP-29/30/31`、全量 78/78 单测 + 双模式 4 轮 `+0/+0` + `--editor-check` 全绿、独立源码复核汇齐全部 8 条 `R2-GW-01~08` 引擎反馈，且及时修正脚本以真实 `pointerdown` 点按 `扫` 键拍出竖屏实时 `BoxScan` 脉冲环）
- **发起人终评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：达标优等顶格。PM 已逐张亲眼复核 `tmp/qa-v0280-r2/` 全部 4 张高清图并审阅 `自玩终验报告-v0280-r2.md`，确认 `SP-29` 白河酸绿浅滩/同心涉水波纹/岸边焦黑凹陷弹坑浸水与回村 0 VRAM 休眠、`SP-30` 返村 9 块三向 `DC 74~112 <= 125`、`SP-31` `390×844` 蓝 `扫` 键真 `pointerdown` 触发 `BoxScan` 脉冲环与 `postContextRestoreCount=1` 全部 3/3 铁证销号；10/10 探雷 + 8/8 像素红线 + 78/78 单测 + 双模式 4 轮 `+0/+0` + 8 条 `R2-GW-01~08` 引擎反馈总表全绿完备，立即单口发布 **`FeiTuGameWorld v0.2.8.0`**！）
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 单口提交推送并发布 `FeiTuGameWorld v0.2.8.0` 及汇总回传中台 8 条 `R2-GW-01~08` 后，随时准备承接中台 Round 2（`FTEngine v0.3.4.0`）升级验收与周一人类亲测回归。

## 评价
- **S（优势）**：极速同位清零闭环高效严谨——4/4 R2 同位高清截图全部逐张 `read_file` 目检（`01` 白河酸绿水面与同心涉水波纹、`02` 引爆 `barrel_2_1_a` 实凹焦黑弹坑+浸水+弯月刀光 `applied=true, updatedVertices=45`、`03` 返村 `9` 块 `DC 78` 零水体/弹坑残留 + 真实 `WEBGL_lose_context` 后 `postContextRestoreCount=1` 完好自愈、`04` `390×844 DRS 0.75×` 实拍真实 `pointerdown` 点按新增蓝色 `44×44px` `扫` 键当场拉出青蓝 `BoxScan` 脉冲环）；同步复跑 78/78 单测、`sync --check` 0 漂移、`gate` 0 违规/0 旧薄壳、双模式 4 轮 `smoke` 显存 `+0/+0` 与 `--editor-check` PASS，并源码独立复核汇齐 8 条 `R2-GW-01~08`。
- **W（不足）**：首遍 R2 脚本用 `.click()` 触发 `#btn-touch-scan` 未命中 `bindTouchEdgeButton` 的 `pointerdown` 事件监听，复跑一轮（21s）改发真实 `PointerEvent('pointerdown')` 后才拿到 `04` 实拍脉冲环；另 R2 仅做同位清零复测未重复拍摄 R1 已绿的其余 9 个探雷点。
- **O（机会）**：R1 揪雷（`SP-29` + `R2-GW-06/07`）→ Dev 5 分钟极速热修并再挖 `R2-GW-08` → QA R2 同位清零这一闭环，为中台 Round 2 引擎打磨交付了高质量、行号精准的 8 条实战缺陷总表。
- **T（风险）**：`v0.2.8.0` 在业务侧通过 `postRendererProxy` 与 `BaiheShallowWaterAndCraterPatch` 绕过了上游 `R2-GW-01/02/06/08`，后续同步 `FTEngine v0.3.4.0` 拆除这些临时守卫时需重点复验 DRS 视口、白河水体坐标与 `stampCrater` 直调回归。
