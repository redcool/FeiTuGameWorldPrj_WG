# 工单：`T-GW-20261215-008` — `FeiTuGameWorld v0.3.1.0` 极速定向热修：一次性清零 `SP-35`（B04 旧蟑螂）、`SP-36`（开东门机甲误导文案）与 `SP-37`（下梯铁梯挡屏）

## 1. 基本信息
- **工单编号**：`T-GW-20261215-008`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/src/` 与 `tests/`（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `SimpleFileBrain/GameDesign/`；严禁物理删除；严禁自行 `git commit / push`**）
- **依据报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r1.md`（`T-GW-20261215-007` QA 独立终验实锤）
- **当前状态**：`[ACCEPTED]`（初验通过，已派发 `QA_FeiTuGameWorld` 执行极速 R2 同位清零签发 `T-GW-20261215-009`）
- **派发时间**：`2026-12-15 19:05`

---

## 2. 极速定向热修清单（5 分钟精准根治，零回归）

1. **`[P1 · 必清]` `SP-35`（`souls_10min` 模式下 B04 废弃诊所清退 4 只旧辐射蟑螂，让伏击变异鼠 #1 独享 1v1 舞台）**：
   - 在 `souls_10min` 模式下，跳过/清退 `B04` 废弃诊所原有 4 只旧辐射蟑螂（及村内非 MVP 遗留杂怪，不破坏既有单测兼容前提下确保 `souls_10min` 模式进 B04 仅余 `ambush_rat_b04` 伏击变异鼠 #1）；
   - **验收标准**：`souls_10min` 进 B04 诊所时，`activeEnemies` 中 B04 室内仅有 `ambush_rat_b04` 1 只怪，0 辐射蟑螂混战。

2. **`[P1 · 必清]` `SP-36`（开东门进入 719 结局后，右下角状态文案与锁定机甲红线 100% 一致）**：
   - **根因**：`src/ui/ApocalypseHudController.js:390-391` 在 `FLAG_VILLAGE_EXIT_UNLOCKED=true` 时显示 `形态：废土徒步（按 M 切换东风-07）`，但 `souls_10min` 全程锁机甲（`isMechPilotAllowed() === false`）；
   - **修法**：当 `mvpSnap?.isSoulsMvpMode && !this.simulation.isMechPilotAllowed()` 时，无论东门是否已开，固定显示 `形态：纯人类单兵（机甲赴 719 基地获取）`，严禁出现 `按 M 切换东风-07`！

3. **`[P1 · 必清]` `SP-37`（下梯进入 B01 20m 宽阔地下室第 1 帧零遮挡直面巨鼠 Boss）**：
   - **根因**：下梯落点 `(50.0, -6.0, 63.5)` 后方紧贴北侧检修铁梯，相机弹簧臂落在铁梯背后，两条粗黑梯柱横挡屏幕中央 60% 视野；
   - **修法**：将地下室北侧铁梯靠墙偏置（如贴北墙西侧 `x = 46.2, z = 62.15`，避免落在中轴线 `x = 50` 相机后方）并纳入 `CAMERA_DITHER` 透明层；同时将下梯初始落点前移至 `(50.0, -6.0, 65.8)`、初始面朝与相机朝向正对地下室中央的 3.77m 巨鼠 Boss `(50.0, -6.0, 75.0)`，确保下梯第 1 帧视野 100% 通透震撼！

4. **`[P2 · 顺手提质]` `SP-38`（徒手态隐藏手部双械）**：
   - 当 `souls_10min` 玩家处于初始徒手态（`equippedWeaponId === 'unarmed'` 或尚未拾取撬棍/砍刀）时，隐藏主角手部管钳/砍刀模型；拾取撬棍或砍刀后再显式挂出对应武器，消除「文案写徒手、手里却握着双械」的观感割裂！

5. **回归单测与同位 3 图自检**：
   - 在 `tests/Decision73V0310SoulsMvp.test.mjs` 补齐 `SP-35 / SP-36 / SP-37`（及 `SP-38`）自动化回归断言；
   - 全量 **`npm test` 100% PASS** + **`gate --target . --check-legacy-shims --forbid-vendor-copy` 0 违规**；
   - 拍 3 张同位验证图存 `tmp/v0310-hotfix/`（① B04 仅余伏击变异鼠 #1 零蟑螂；② 下梯第 1 帧零铁梯挡屏直面巨鼠 Boss；③ 开东门远眺 719 右下角显示 `形态：纯人类单兵（机甲赴 719 基地获取）`），逐张 `read_file` 目检后更新本工单 §3 并投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 19:11`
- **交付回执与客观自测证据**：
  1. **`SP-35`（`souls_10min` 模式下清退 B04 废弃诊所 4 只旧辐射蟑螂）**：在 `src/sim/WastelandCombatSimulation.js:744-756` 对 `souls_10min` 模式 `chunkInfo.key === STEELBONE_CHUNK_KEY` 下落在 B04 范围内的 `enemyTableId === 1003` 旧辐射蟑螂直接跳过生成（`sandbox` 模式零改动，既有 95 项单测零回归）；实机 `FT Statistics` 观测 `RigidProc` 由 `11` 降至 `7`，B04 室内 `roachCount === 0`，仅余 `ambush_rat_b04` 伏击变异鼠 #1 独享 1v1 舞台。
  2. **`SP-36`（开东门远眺 719 后状态文案严守纯人类单兵红线）**：`src/sim/WastelandCombatSimulation.js:957-962` `isMechPilotAllowed()` 接入 `soulsMvpDirector.checkMechPilotGate().allowed` 门禁（`souls_10min` 模式开东门后仍返回 `false`）；`src/ui/ApocalypseHudController.js:391-393` 优先判定 `mvpSnapForMech?.isSoulsMvpMode && !this.simulation.isMechPilotAllowed()` 固定显示 **`形态：纯人类单兵（机甲赴 719 基地获取）`**，彻底杜绝「按 M 切换东风-07」误导文案。
  3. **`SP-37`（下梯进入 B01 20m 地下室第 1 帧 100% 零铁梯挡屏直面巨鼠 Boss）**：`src/sim/BasementRatBossSystem.js:18-24` 将北侧下井铁梯偏西安置至 `(46.2, -6.0, 62.15)`（距中轴 `x=50` 相机 `3.8m`）、下梯落点前移至 `(50.0, -6.0, 65.8)` 且面朝 `facingYawRadians = 0` 正对巨鼠 Boss `(50.0, -6.0, 75.0)`；`src/render/BasementArenaAndCustomAssetsRenderer.js:139-157` 将地下室铁梯纳入 `CAMERA_DITHER` 层；`src/render/WastelandSceneRenderer.js:2108-2113` 监听 `'basementEntered'` 在第 1 帧立即对准 `cameraOrbitYawRadians = 0 / pitch = 0.16`，实拍确认下梯第 1 帧零遮挡震撼直面巨鼠 Boss！
  4. **`SP-38`（徒手态隐藏手部双械、拾取武器后显式挂出）**：`src/render/WastelandSceneRenderer.js:2555-2578` 在 `souls_10min` 初始 `wep_bare_hands` 隐藏左右手挂点与程序化双械（`handRVis=false, handLVis=false`），拾取 `wep_scrap_crowbar` 挂出左手工具、拾取 `wep_spring_steel_machete` 挂出右手砍刀，实拍图 1/2/3 均 100% 匹配 HUD 装备状态。
  5. **客观门禁与 3 图目检**：新增 `TC-V0310-05` 回归单测，`npm test` **`100/100 PASS`（4.44s）**、`gate --target . --forbid-vendor-copy --check-legacy-shims` **`0 违规`（475 文件，0 旧薄壳）**；3 张同位验证图存 `FeiTuGameWorld/tmp/v0310-hotfix/`（`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`）并逐张 `read_file` 目检 PASS；0 触碰中台仓库/0 物理删除/0 自行 Git。
- **目标者自评 [0-100] & 4 行 SWOT**：**`93/100`**（4 项问题精准 1 次清零且全部有单测与实机同位图证据）
  - **S（优势）**：`SP-35~38` 四项全部根治且 0 回归（100/100 单测 + 0 违规门禁 + 3 张实拍图全绿），下梯第 1 帧直面巨鼠 Boss 与徒手→持刀视觉反馈极具魂系质感。
  - **W（短板）**：`SP-38` 拾取废铁撬棍时复用左手管钳静态模型，尚未单独制作专用弯头撬棍 GLB；地下室 4 柱仍靠边界夹紧防相机穿墙尚未入 32B BLAS。
  - **O（机会）**：可直接移交 `QA_FeiTuGameWorld` R2 极速复验并封版推送 `v0.3.1.0`。
  - **T（威胁）**：若未来开放二周目/719 基地后需确保 `soulsMvpDirector.setMechDebugUnlocked(true)` 同步切换右下角文案回「按 M 切换东风-07」（当前逻辑已天然支持）。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`92 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，进入 QA R2 极速销号放行）**
  - **S（核验优势）**：7 分钟内一次性精准清零 `SP-35 / SP-36 / SP-37` 三项 P1 及顺手提质项 `SP-38`；PM 独立复跑 `npm test` **`100/100 PASS (4850ms)`**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（475 文件）/ 0 旧薄壳（41 文件）**、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`，亲眼 `read_file` 目检 `tmp/v0310-hotfix/` 全部 3 张同位图惊艳全绿（B04 零蟑螂+空手徒手、下梯第 1 帧 `(50,66)` 零遮挡电影级直面巨鼠 Boss、开东门远眺 719 剪影右下角固定显示 `形态：纯人类单兵（机甲赴 719 基地获取）`）。
  - **W（核验短板）**：`SP-38` 撬棍阶段暂复用左手管钳外观、地下室 4 柱待下轮注册 32B BLAS（均已诚实记录，不阻断 `v0.3.1.0` 发版）。
  - **O（机会）**：经 QA R2 2 分钟极速销号后，即可正式发布首个可交人类主理人 `gamebox1` 亲测的「钢骨村 10 分钟真 MVP」`v0.3.1.0`！
  - **T（风险）**：需由 QA 在 R2 同位实拍确证 B04 仅余伏击鼠 #1、下梯第 1 帧零梯柱挡屏、开东门右下角文案与徒手/持刀视觉一致性，确保 0 回归放行。
