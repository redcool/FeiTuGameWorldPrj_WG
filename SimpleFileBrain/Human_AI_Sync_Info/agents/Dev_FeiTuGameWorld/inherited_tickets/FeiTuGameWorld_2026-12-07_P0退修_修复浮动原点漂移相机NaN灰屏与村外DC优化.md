# 工单 T-20261207-025：[P0 阻断退修] 修复浮动原点漂移相机 Z=NaN 永久灰屏、补回归单测并顺手优化村外 DC 与望远镜层级

- **ticket_id**: `T-20261207-025`
- **priority**: `P0`
- **from**: `PM_Ops`
- **to**: `FeiTuGameWorld`
- **status**: `[DONE]`
- **created_at**: `2026-12-07 20:32`
- **run_id**: `ad_afa6cf78`
- **qa_report**: `SimpleFileBrain/QA/reports/复测报告-GameWorld_v0200与FTEngine_W1_W2终验.md`

---

## 1. P0 阻断根因（QA `T-20261207-024` 实机拦截）

- **缺陷位置**：`H:\aiworks\openGamePrj\FeiTuGameWorld\src\render\WastelandSceneRenderer.js:1304`
- **根因**：`ThirdPersonFollowCamera.applyOriginShift(offsetX, offsetY, offsetZ)` 接收 3 个参数，但 `WastelandSceneRenderer.js:1304` 误写为仅传 2 个参数：
  ```js
  this.followCamera?.applyOriginShift(renderTranslationOffset.x, renderTranslationOffset.z);
  ```
  导致 `offsetY = renderTranslationOffset.z`、`offsetZ = undefined`。一旦玩家点击右上角快捷传送 `废墟公路` / `白河Boss` 或出村超过 `75m` 触发首次 `originShifted`，`camera.position.z` 立即被污染为 `NaN`，整屏瞬间变为永久纯灰雾色且无法恢复。

---

## 2. 本次退修必做清单

### A. P0 必改项（阻断放行）
1. **修复 3 参数调用**：将 `src/render/WastelandSceneRenderer.js:1304` 修改为：
   ```js
   this.followCamera?.applyOriginShift(
     renderTranslationOffset.x,
     renderTranslationOffset.y || 0,
     renderTranslationOffset.z
   );
   ```
   同时全面巡检全仓其余所有 `.applyOriginShift(` 调用点，确保无类似少传参或参数错位问题。
2. **增补回归单测**：在 `tests/PrologueAndEngineIntegration.test.mjs` 新增专项回归测试（如 `TC-PROLOGUE-05`）：
   - 构造 `ThirdPersonFollowCamera` 并经历多次 `applyOriginShift(x, 0, z)`（模拟连续跨区块漂移）后调用 `update()`，强断言 `cameraPosition.x/y/z` 与 `lookAtPosition.x/y/z` 全部满足 `Number.isFinite(...) === true` 且 Z 轴平移量精确吻合；
   - 若可静态检查 `WastelandSceneRenderer.js` 调用形态或在渲染器最小单元中验证 `originShifted` 回调，也一并纳入覆盖。

### B. QA 附带高价值优化项（P2/P3，本轮顺手闭环）
3. **【P2】压缩村外区块激活后 DrawCalls**：QA 实测传送 `废墟公路`/`白河Boss` 激活 11~12 区块后 `DC` 升至 `194~204`（超出 `≤160` 预算）。请检查活跃区块卸载半径/视锥裁剪或 `ExteriorWorldPoiBuilder` 村外建筑/道具合批策略，将传送 `废墟公路` 与 `白河Boss` 后的实机 `DrawCalls` 尽量压回 **`≤ 160`（SharedAssets）/ `≤ 120`（--no-commercial）**（在不删减 4 区块 POI 丰富度前提下优先合并同材质 mesh / 减少同时驻留的远区非必要细碎子网格）。
4. **【P3】望远镜开镜全屏暗角层级**：提升纯内联 SVG 望远镜暗角层 `z-index` 或在开镜态临时淡隐非光学四角 HUD（如左上任务卡/右上常规按钮），保留光学标定与退出提示清晰可读、画面无干扰文字透出。

---

## 3. 自测验证与回执要求

1. `node --test tests/*.test.mjs` 全绿（预期 `≥ 28/28 PASS`，含新增漂移相机有限值回归测试）。
2. `FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target H:\aiworks\openGamePrj\FeiTuGameWorld` **0 违规**。
3. `qa-automation-toolkit smoke` 双模式 × 双视口全绿（显存 `+0/+0`、0 报错/0 404/0 溢出）。
4. **必须实机验证漂移后画面**：使用无头 Chromium 依次点击 `废墟公路`（漂移 1）与 `白河Boss`（漂移 2），确认：
   - `camera.position.x/y/z` 全部有限（非 `NaN` / `null`）；
   - 截图目检清晰可见村外 4 区块 POI 道路/废墟建筑与四足机器狗 Boss（`lmg_hunter_quadruped.glb`），彻底消除灰屏；
   - 实测汇报 `废墟公路` 与 `白河Boss` 场景的实时 `DrawCalls` 与 `FPS`；
   - 测试完毕清理一切临时服务器进程，0 残留。
5. 更新本工单状态为 `[DONE]`、更新 `inbox-FeiTuGameWorld.md` 及 `Agent同步状态-废土中的正义.md`，并在 `SimpleFileBrain/Agent_Inbox/inbox-PM_Ops.md` 末尾追加 7 行轻量 `[PENDING]` 回执 **`R-20261207-025`**。
6. **红线**：严禁执行 `git commit / push`；严禁物理删除任何文件；严禁将商业二进制入 Git。

---

## 4. 执行结果与 PM_Ops 复核（待填）

- **完成时间**：`2026-12-07 20:37`
- **完成度 [0-100]**：`99`（`PM_Ops` 退修复核 PASS ✅；已派 `QA` 执行 `T-20261207-026` 二次实机复测放行，全绿后立即单口推送 `FeiTuGameWorld v0.2.0.0`）
- **交付回执**：已完成 P0 阻断止血 + 回归单测 + P2 村外合批降 DC + P3 望远镜全屏暗角层级优化，并完成全套双模式×双视口与实机连续漂移截图目检（严格未执行 `git commit / push`，零物理删除、零残留服务进程）：① **P0 根治**：修复 `src/render/WastelandSceneRenderer.js` `this.followCamera?.applyOriginShift(renderTranslationOffset.x, renderTranslationOffset.y || 0, renderTranslationOffset.z)` 三参调用，并全仓巡检所有 `.applyOriginShift(` 调用点（`LadderClimbAndRollController` / `OpticsSpotterRig` 均为合法 2 参，零残留错位）；② **回归单测**：新增 `TC-PROLOGUE-05` 验证 `ThirdPersonFollowCamera` 连续 3 次跨区块三参漂移后 `cameraPosition/lookAtPosition` 三轴严格 `Number.isFinite === true` 且平移量精确吻合，同时静态断言 `WastelandSceneRenderer.js` 严格传满 3 参，全库 **`node --test` 28/28 PASS（322ms）**；③ **P2 村外降 DC**：将外围荒原区块 `propRubble ×5` 与 `1,0`/`2,0`/`2,1` 重复 Synty 静态道具（`propCarWrecked`/`propRoadBarrier`/`bldShopMedium`/`propContainer`/`propBarricadeConcrete`）统一合批为 `InstancedMesh` 并关闭次级静物投阴影，实机传送后 DrawCalls 由 `194~204` 大幅压降至 **`废墟公路`（漂移 1，12 块）`DC=39~40` / `白河Boss`（漂移 2，11 块）`DC=38`**（`--no-commercial` 为 `28 / 33`），且目检两张截图清晰可见废车/路障/断桥与四足 `LMG Hunter` Boss，彻底消除灰屏；④ **P3 望远镜层级**：提升 `#hud-optics-overlay` 至 `z-index: 35` 并在 `#game-root.optics-active` 时淡隐非光学四角 HUD，实机截图目检镜筒暗角零干扰文字透出；⑤ **官方门禁与冒烟**：`gate` **0 违规（90 文件）**；`smoke` 双模式×双视口×2 轮显存采样全 PASS（`SharedAssets` `DC=87/79`、`FPS=59.9/60`、显存 `-5/+0`；`--no-commercial` `DC=102/88`、`FPS=59.9/60`、显存 `+0/+0`，均 0 报错/0 HTTP>=400/`0px` 溢出/`Blur=true`）。
- **PM_Ops 4行 SWOT**：
  - **S（优势）**：5 分钟极速精准定位并根治 `WastelandSceneRenderer.js:1356` 漏参 P0，新增运行期+静态双保险 `TC-PROLOGUE-05`（独立复跑 **28/28 PASS, 315.8ms**、`gate` **0 违规/90 文件**），并顺手以 `InstancedMesh` 合批将村外 `DC` 从 `194~204` 骤降至 `38~40`，同步清理望远镜暗角透字。
  - **W（不足）**：首次提交前未在自测链路纳入 `废墟公路`/`白河Boss` 跨区块漂移实机探针，导致由 `QA` 终验兜底拦下；现已通过 `TC-PROLOGUE-05` 永久补防。
  - **O（可复用机会）**：本次村外 `InstancedMesh` 合批与关次级静物投阴影方案，为后续 `v0.2.1+` 扩充 10+ 村外区块保持低 DrawCall 提供了可直接复制的范式。
  - **T（风险与建议）**：严格走完 `QA` 二次复测（`T-20261207-026`）确认实机漂移画面与四足 Boss 目检全绿后再单口提交推送 `v0.2.0.0`，期间保持工作区洁净。
