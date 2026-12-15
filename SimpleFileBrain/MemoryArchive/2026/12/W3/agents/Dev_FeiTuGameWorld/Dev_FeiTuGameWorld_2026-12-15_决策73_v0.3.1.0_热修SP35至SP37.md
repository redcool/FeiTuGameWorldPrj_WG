# 工单：`T-GW-20261215-008` — `FeiTuGameWorld v0.3.1.0` 极速定向热修：一次性清零 `SP-35`（B04 旧蟑螂）、`SP-36`（开东门机甲误导文案）与 `SP-37`（下梯铁梯挡屏）

## 1. 基本信息
- **工单编号**：`T-GW-20261215-008`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/src/` 与 `tests/`（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `SimpleFileBrain/GameDesign/`；严禁物理删除；严禁自行 `git commit / push`**）
- **依据报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r1.md`（`T-GW-20261215-007` QA 独立终验实锤）
- **当前状态**：`[DISPATCHED]`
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
- **完成时间**：（待填写）
- **交付回执与客观自测证据**：（待填写）
- **目标者自评 [0-100] & 4 行 SWOT**：（待填写）
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：（待填写）
