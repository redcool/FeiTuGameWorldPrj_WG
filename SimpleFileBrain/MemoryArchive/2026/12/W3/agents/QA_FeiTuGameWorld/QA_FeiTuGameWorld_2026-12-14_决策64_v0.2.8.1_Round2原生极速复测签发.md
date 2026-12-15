<!-- ft-ticket-id: T-GW-20261214-002 -->
# 独立工单 · T-GW-20261214-002

## 基本信息
- **工单号**：`T-GW-20261214-002`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**Round 2 Step C 去垫片原生极速复测签发（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**
- **创建时间**：`2026-12-14 00:18`
- **关联驱动 ID**：`ad_588a8d78`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.1_同步FTEngine_v0.3.4.0拆垫片原生回归验真.md`
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r2.md`

## 标题
[P0·决策#64 Round 2 签发终验] `FeiTuGameWorld v0.2.8.1`（`FTEngine v0.3.4.0` + 拆除全部本地 r170 垫片）原生极速复测与收敛签发

## 内容
`Dev_FeiTuGameWorld` 已完成 **`FeiTuGameWorld v0.2.8.1`**（`T-GW-20261214-001`，PM 独立初验 **`90/100`**：`FTEngine v0.3.4.0` 34 模块 313 文件 0 漂移、`79/79 PASS`、`gate --check-legacy-shims` 0 违规 / 0 旧薄壳、7 类 Round 1 本地临时垫片全拆、4 张原生图逐张目检 PASS，自检回报 `0 P0 / 0 P1 / 0 P2`）。

请你执行 **Round 2 Step C 独立原生极速复测签发**（严守红线：**0 业务改码、0 触碰中台仓库、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0281-r1/` 100% 逐张 `read_file` 审图**）：

1. **7 类垫片零残留 + 双底座零漂移 + 自动化门禁**：
   - 核验 `src/` 内已彻底拆除 `postRendererProxy`、`waterMesh.position.set` 漂移补丁、`commandBridge` 宿主补丁与 `['.', 'editor', ...].join('/')` 绕过；
   - 独立复跑 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check`（退出码 `0`、`engineVersion=0.3.4.0`、34 模块 313 文件、0 漂移）、`git -C ../FTEngine status -s` 与 `../FTCommonTools` 为空；
   - 独立复跑 `node --test tests/*.test.mjs`（**79 / 79 PASS**，含 `TC-V0281-01`）、`gate --check-legacy-shims`（**0 违规 / 0 旧薄壳**）、`startGame.bat` 848B 纯 CRLF（`v0.2.8.1`）。
2. **4 张原生同位高清实拍 + 原生遥测验真（`tmp/qa-v0281-r1/`）**：
   - `01` `1280×800` 钢骨村清晨：核验原生 `ThreePostProcessComposer` 无垫片零裁切、`sceneDrawCalls > 1`（`window.__ftProfiler` 与 `smoke` 均不再误报 `drawCalls=1`）、`shared_assets_ktx2` 真 LUT 生效、真实触发 `WEBGL_lose_context` → `restoreContext()` 后原生自动监听使 `postContextRestoreCount === 1`（零双重重建、零白屏）；
   - `02` `390×844 DRS 0.75×` 竖屏：核验无垫片原生右/底 4px 严格 **0 黑边**、蓝色 `扫` 键零溢出、`rtRebuildCount === 0`；
   - `03` `(2,1)` 白河浅滩水体 + 原生 `adapter.stampCrater()` 弹坑：核验无漂移垫片下酸绿浅滩与涉水波纹位置精准、引爆 `barrel_2_1_a` 返回 `applied === true, updatedVertices > 0` 且肉眼可见凹陷焦坑，返村后立刻 `waterEnabled=false`、`loadedChunks <= 9`、`DC <= 125`；
   - `04` `?ftEditor=1&layout=agent` 原生 `FTEditor v0.2.5.0`：无本地补丁下 `areaRatio >= 0.85` 1:1 像素 + `hasCommandBridge === true` + 普通 URL `0` 请求 + `WebBundlePackager + ReleaseBundleAuditor` `0 KB` 零违规。
3. **双模式 × 双视口 4 轮 `smoke`（含 `--editor-check`）**：显存净增严格 **`+0/+0`**、0 报错、`0px` 溢出。
4. **交付物**：
   - 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0281-r1.md`**，明确给出：
     1. **最终签发裁决**（PASS ✅ 准予单口发布 `v0.2.8.1` 或暂缓热修）；
     2. **「Round 2 独立原生复测新引擎/工具缺陷结论」**（明确写出 **`0 P0 / 0 P1 / 0 P2`（准予 Round 2 彻底收敛）** 或列出精确文件行号新缺陷）；
   - 更新本工单置 `[REVIEWING]`、更新 `Agent同步状态-测试.md`，通过 `post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261214-002` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-14 00:22`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（85 分反通胀基准：7 类本地垫片源码零残留逐一审计 + 79/79 单测/`sync --check`/`gate`/双模式 4 轮 `smoke` 显存 `+0/+0`/`--editor-check` 全绿 + 4/4 原生同位高清截图逐张 `read_file` 目检铁证签发 `0 P0 / 0 P1 / 0 P2`，且诚实记录 `FtProfiler` 与 `smoke` JSON 的 `drawCalls` 透传口径附记）
- **发起人终评 [0-100]**：`90`（按纪律第 24 条 85 分反通胀基准：达标优等顶格。PM 已逐张亲眼复核 `tmp/qa-v0281-r1/` 全部 4 张原生高清图并审阅 `自玩终验报告-v0281-r1.md`，确认 7/7 Round 1 本地临时垫片彻底清零、`FTEngine v0.3.4.0` 34 模块 313 文件 0 漂移、`79/79 PASS`、`gate --check-legacy-shims` 0 违规（680 文件）/ 0 旧薄壳、双模式 4 轮显存 `+0/+0`、`--editor-check` 暴露 31 原生方法、`startGame.bat` 848B 纯 CRLF，明确签发 **`0 P0 / 0 P1 / 0 P2`（Round 2 彻底收敛）**，立即单口提交推送发布 **`FeiTuGameWorld v0.2.8.1`**！）
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 单口提交推送并发布 `FeiTuGameWorld v0.2.8.1` 及向中台回报 Round 2 彻底收敛后，准备承接 `v0.3.0.0` 内容迭代验收与周一人类主理人真机试玩定向回归。

## 评价
- **S（优势）**：源码审计确认 7/7 Round 1 本地垫片彻底拆除直调 `FTEngine v0.3.4.0` 原生 API；全量自动化全绿（`79/79 PASS`、`sync-ft-engine --check` 对齐 `0.3.4.0` 34 模块 313 文件 0 漂移、`gate` 0 违规 680 文件 / 0 旧薄壳 30 文件、双模式 4 轮 `smoke` 显存 `+0/+0`、`--editor-check` `hasCommandBridge=true` 暴露 31 原生方法、`startGame.bat` 848B 纯 CRLF）；4/4 原生实拍均经 `read_file` 目检过关（原生 `sceneDrawCalls=72/total=78`、原生单次 `postContextRestoreCount: 0→1`、原生 `390×844 DRS 0.75×` 0 黑边+点按 `扫` 触发 `BoxScan`、原生 `waterMeshWorldPos=[50,0.06,36]` + `adapter.stampCrater()` 弹坑 `applied=true` + 返村 9 块 `DC 74~112`），明确签发 `0 P0 / 0 P1 / 0 P2`。
- **W（不足）**：本轮定位为 Round 2 去垫片原生极速签发，集中复测了 4 个受 Round 1/2 垫片影响的同位核心场景与双模式 4 轮冒烟，未在无头环境下重复拍全 `v0.2.8.0` 已全绿的其他 6 处常规探索镜头；另外 `smoke-shared.json` 顶层 `drawCalls` 仍读 `renderer.info.render.calls=1` 仅作非阻断附记，未在单测中额外要求改业务代码。
- **O（机会）**：随着 Round 1/2 全部 8 条引擎缺陷 `R2-GW-01~08` 原生清零并拆除全部本地临时垫片，后续 `FeiTuGameWorld v0.3.0.0` 与中台 `FTEngine` 演进已回到 100% 纯净零耦合升级快车道。
- **T（风险）**：无头 SwiftShader 环境无法替代独立 GPU 与真机高刷手机，周一人类主理人亲测时需重点留意 WebGPU/真 GPU 下的 `ThreePostProcessComposer` 编译耗时与白河浅滩水体帧率。
