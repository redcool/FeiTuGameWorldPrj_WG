<!-- ft-ticket-id: T-GW-20261213-011 -->
# 独立工单 · T-GW-20261213-011

## 基本信息
- **工单号**：`T-GW-20261213-011`
- **执行 agent（to）**：`Dev_FeiTuGameWorld`（废土中的正义·研发）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**极速定向热修（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**
- **创建时间**：`2026-12-13 23:18`
- **关联驱动 ID**：`ad_fe67b69b`
- **关联参考**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`

## 标题
[P0·决策#64 极速热修] `FeiTuGameWorld v0.2.8.0` 一次性清零 QA 实锤 `SP-29`（白河浅滩水体浮出可见+油桶弹坑实装）与 `SP-30/31`（返村 DC 修剪 + 竖屏扫描键与桌面键位提示）

## 内容
`QA_FeiTuGameWorld`（`T-GW-20261213-010`，PM 终评 `92/100`）已确认 `v0.2.8.0` 全部自动化门禁（`77/77 PASS`、`sync --check` 0 漂移、`gate` 0 违规、双模式 4 轮显存 `+0/+0`）与 `9/10` 探雷全绿，仅在 `MINE-02` 实锤 **1 项高体感 P1 `SP-29`** 及 **2 项非阻塞 P2 `SP-30/31`**。

请你严格在 `FeiTuGameWorld/` 业务源码内完成 **5 分钟极速定向热修**（严守红线：**零触碰 `../FTEngine/`、`../FTCommonTools/` 与 `vendor/FTEngine/`、严守 `<=600L`、零物理删除、零自行 Git**）：

1. **`[P1 · 阻断] SP-29`：白河浅滩 `(2,1)` 动态水体浮出 `y=+0.06m` 肉眼清晰可见 + 油桶引爆实时凹陷弹坑生效**：
   - 修复 `src/render/FtV0330EffectsSubsystem.js:151-176`：`waterOptions` 严格按 `TerrainWaterSplatConfig.js` 真实字段传参：`width: 86, depth: 28, waterLevelMeters: 0.06, bounds: { width: 86, depth: 28, centerX: 0, centerZ: -4, y: 0.06 }`（注意避免传 `0` 踩到上游 `|| -0.15` 隐雷），同时按 `ART-GW-PROD-001 §2.2` 配废土浑浊酸绿水色（浅 `#4A5E56` / 深 `#1E2D2C`），确保钢骨村 `0,0` 保持 `waterEnabled=false`（0 VRAM 休眠），进入 `(2,1)` 后酸绿动态水面 + 主角/Boss `wadingActors[]` 同心波纹在屏幕肉眼清晰可见且与地面无严重 Z-fighting；
   - 按需挂载 `(2,1)` 白河浅滩局部可变形地形网格（仅在 `(2,1)` 激活显示，严禁抬升或影响钢骨村 `0,0` 平坪 `y=0`）并校准 `stampExplosionCrater` 的逻辑坐标↔网格局部坐标映射，确保在 `(2,1)` 引爆 `barrel_2_1_a` 时返回 **`applied === true, updatedVertices > 0`** 且实拍图肉眼可见焦黑凹陷弹坑/焦痕（双模式 `SharedAssets` & `--no-commercial` 均 0 报错、`dispose()` 4 轮显存仍严格 `+0/+0`）！
2. **`[P2] SP-30`：返村 / 瞬移 / 读档后强制修剪远端滞回区块**：
   - 在 `teleportPlayerToLogicalPosition` 与 `loadGameSlot` 路径调用一次按 `loadRadiusChunks`（即当前 `3×3 = 9` 块）同步修剪超距区块，使从村外跨区返村或读档回 `(50,50)` 后 `DC` 立刻稳态回落 `~79~90`（严控 `<= 125`），不再残留 `14` 块致面西瞬态飙至 `156~157`。
3. **`[P2] SP-31`：补齐移动端 `[X]` `BoxScan` 触控触发 & 桌面键位提示**：
   - 在移动端触控簇紧凑新增 `扫`（`BoxScan [X]`）触控按钮（`>=44×44px`、严守 `390×844` 零重叠零溢出），并在 `index.html:178` 桌面底部键位提示补充 `X 扫描 · F5/F9 存读档`；顺手在 `WastelandSceneRenderer.js` `webglcontextrestored` 回调转发调用 `postComposer.onContextRestored()` 令 `contextRestoreCount` 同步递增。
4. **回归单测 + 同位实拍目检**：
   - 新增 `TC-V0280-06` 回归单测覆盖 `SP-29`（`waterY > 0`、`width >= 80`、`stampExplosionCrater().applied === true`、`updatedVertices > 0`）与 `SP-30`（返村/读档后活跃区块数 `<= 9`）；
   - 复跑 `node --check` 0 错、`node --test` 全绿、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` 0 违规；
   - 实拍 `3` 张同位高清验证图落盘 `tmp/v0280-hotfix/`（① `(2,1)` 白河酸绿水面+涉水波纹、② `(2,1)` 引爆油桶焦黑凹陷弹坑+刀光/SDF、③ `390×844` 竖屏含新 `扫` 键零溢出），逐张 `read_file` 亲眼审图确认后，更新本工单置 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-011` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-13 23:31`
- **完成度**：`100`
- **目标者自评 [0-100]**：`90`（85 分反通胀基准：一次性清零 `SP-29/30/31` + 实拍复核两次纠偏消除弹坑与 `y=0`/`y=0.06` 穿插 + 78/78 单测 + 双模式 4 轮 `+0/+0` + 0 触碰中台/vendor；诚实扣分项 `W1~W2` 见下）
- **发起人终评 [0-100]**：`91`（按纪律第 24 条 85 分反通胀基准：实测突破档，待 QA R2 两帧复核后单口发布 `v0.2.8.0`！PM 独立复核全绿：`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`sync-ft-engine --check` 退出码 `0`、`49/49` 语法零错、`78/78 PASS`、`gate --check-legacy-shims` 0 违规 / 0 旧薄壳；3 张 `tmp/v0280-hotfix/` 高清同位图逐张 `read_file` 目检惊艳过关——白河酸绿浅滩与同心涉水波纹清晰可见、引爆油桶实时凹陷焦黑弹坑 + 弯月刀光同框、`390×844` 新增蓝色 `扫` 键零重叠且直触 `BoxScan` 脉冲环、返村瞬回 9 块 `DC 77`；更在实战中额外定位 1 条上游引擎真雷 `[P1] R2-GW-08` 扩充中台 Round 2 反馈清单至 8 条！）
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 初验并派 `QA_FeiTuGameWorld` R2 两帧复核通过后单口发布 `v0.2.8.0`；后续随中台 Round 2 引擎封版（清理 `ThreeTerrainAndWaterAdapter` `mountWaterMeshIfNeeded()` 未叠 `originShiftTotal` 及 `applyDeformStamp` 传参字段偏差）后可进一步精简 `BaiheShallowWaterAndCraterPatch.js` 中的漂移对齐与局部补丁代码。

## 执行自检与诚实短板（W）
1. **`[P1] SP-29` 清零**：
   - 新增 `src/render/BaiheShallowWaterAndCraterPatch.js`（258L `<= 600L`）并更新 `src/render/FtV0330EffectsSubsystem.js`（535L `<= 600L`）：按 `TerrainWaterSplatConfig.js` 真实字段传入 `width: 86, depth: 28, waterLevelMeters: 0.06, bounds: { width: 86, depth: 28, centerX: 0, centerZ: -4, y: 0.06 }` 与废土酸绿水色（浅 `#4A5E56` / 深 `#1E2D2C`），并在懒挂载水体时同步叠加 `originShiftTotal`（修复漂移后首次进入 `(2,1)` 水面位置偏移），同时修正 `WastelandSceneRenderer.js` `wadingActors[]` 改按逻辑坐标筛选使漂移后白河敌怪与主角同步注入水波；
   - 按需挂载 `(2,1)` `72m×56m`（`72×56` 细分、河槽 `0.004m` 平滑过渡至北岸碎石滩 `0.24m`）局部可变形弹坑地形（离开 `(2,1)` 立即 `dispose`，钢骨村 `0,0` 保持 `waterEnabled=false, hasBaiheCraterPatch=false` 0 VRAM 休眠与 `y=0` 平坪零干扰）；实测调用真实业务 `detonateExplosiveBarrel('barrel_2_1_a')` 返回 `true`，压印弹坑返回 **`applied: true, affectedCells: 8, updatedVertices: 57`**，实拍肉眼可见酸绿动态水面、同心涉水波纹与岸边焦黑凹陷弹坑/隆起焦边（零水面穿插、零地坪裁切）。
2. **`[P2] SP-30` 清零**：
   - `src/sim/WastelandCombatSimulation.js:856` 将 `unloadRadiusChunks` 校准为 `1`（对齐 `loadRadiusChunks=1`），确保 `teleportPlayerToLogicalPosition` 与 `loadGameSlot` 返村瞬间同步修剪超距块至 `<= 9` 块；实机验证 `(50,50) → (250,136) → (50,50)` 返村后 `loadedChunks=9`、`DC=77`（远低于 `<= 125` 门禁，消除此前 `14` 块致 `DC 156~157` 飙升）。
3. **`[P2] SP-31` 清零**：
   - `index.html` / `style.css` / `src/main.js` 新增移动端右下触控簇紧凑 `扫` 键（`#btn-touch-scan`，`44×44px`，实测 `390×844` `overlaps=[]`、`overflowX=0px`，点按实测立即触发 `ThreeBoxScanMounter` `enabled=true, drawCalls=1`）；桌面底部 `.controls-hint` 补齐 `X 扫描 · F5/F9 存读档`；`WastelandSceneRenderer.js` + `FtWorldPipelineBridge.js` 绑定 `webglcontextlost`/`webglcontextrestored` 转发 `postComposer.onContextRestored()` + `baihePatch.onContextRestored()`，实测派发事件 `contextRestoreCount: 0 → 1`。
4. **全量验证**：
   - `node --check` 35/35 全绿、`node --test tests/*.test.mjs` **78/78 PASS（1.68s，含新增 `TC-V0280-06`）**、`sync-ft-engine --check` 退出码 `0`（0 缺失 / 0 漂移）、`gate --check-legacy-shims` **0 违规（603 文件）/ 0 旧薄壳**；
   - 双模式 `smoke`（`SharedAssets` + `--no-commercial`）× 双视口 × 4 轮显存采样严格 **`+0/+0`**、`0` ConsoleErr / `0` PageErr / `0` HTTP>=400、`0px` 横向溢出；
   - `git -C ../FTEngine status` 与 `git -C ../FTCommonTools status` 严格空；0 物理删除、0 自行 Git；
   - 3 张同位实拍图落盘 `tmp/v0280-hotfix/`（`01_sp29_baihe_water_ripples.png`、`02_sp29_baihe_barrel_crater.png`、`03_sp31_mobile_390x844_scan_btn.png`），均已 `read_file` 逐张像素级复核 PASS。
5. **诚实短板（W）**：
   - **`W1`**：`ThreeTerrainAndWaterAdapter.js:372` 懒挂载 `waterMesh` 未自动叠 `originShiftTotal` 且 `:428` 调用 `DeformableHeightField.applyDeformStamp` 仍传旧键名 `worldX/worldZ/radiusMeters/depthMeters`（而底层读取 `x/z/radius/depth`），本热修遵循红线未改 `vendor/FTEngine/`，改为在 `BaiheShallowWaterAndCraterPatch.js` 业务侧显式对齐坐标与调用 `adapter.heightField.applyDeformStamp`；建议中台 Round 2 统一修复引擎上游。
   - **`W2`**：由于大世界区块底层仍为 `y=0` 平面，白河北岸局部可变形地形网格在 `Z>=147.2` 轻抬至 `y=0.24m` 以承载 `0.165m` 凹陷坑深不被 `y=0.06` 水面与 `y=0` 地坪裁切，远期切换真地形块取代平坪后即可归零岸坡抬高。

## 评价
（待完工后由 `PM_Ops_FeiTuGameWorld` 初验并立即派 `QA_FeiTuGameWorld` R2 两帧同位清零）
