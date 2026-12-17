# 工单：`T-GW-20261218-001`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#88 v0.5.0.0 R1极速定向热修] 一次清零 SP-50(全动线VRAM<=90MB) + SP-51(Socket_Cape贴墙0红幕) + SP-52(地下室Y高差防串门+清B01门牌03号掩体旧文案)`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-18 00:40`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_3c7d5156`

---

## 内容

> **⚠️ 绝对安全铁律（严禁触发！）**：**绝不允许关闭、杀掉或干扰人类电脑上打开的任何 Chrome 窗口！严禁执行 `taskkill /IM chrome.exe` 或 `Stop-Process -Name chrome`！** 全部自动化验证与截图必须使用独立隔离 Playwright 临时 Chromium 实例，结束后仅 `await browser.close()` 关闭自身子进程！
> **⚠️ 跨仓边界铁律**：严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`；严禁物理删除文件；严禁自行 `git commit / push`。

### 一、背景
`QA_FeiTuGameWorld` 在 `T-GW-20261217-017` 隔离双 MP4 独立终验（`SimpleFileBrain/QA/自玩终验报告-v0500-r1.md`）中全面肯定了 `v0.5.0.0` 的 22 栋马蹄山坳大聚落、6 核心 NPC V2.1、地下室隐藏地上层（`29 DC <= 38`）、常规室外 `DC 49~68 <= 75`、Unity 默认编辑器与 `130/130 PASS`，同时精准实锤 **3 项可 5~8 分钟内根治的本仓 P1（`SP-50 / SP-51 / SP-52`）**，PM 复图亦同步捕获 B01 门牌/招牌残留可见禁词「03 号掩体」。请一次性定向热修清零，版本维持 **`0.5.0.0`**！

### 二、4 项必达热修清单（精准定位、严格 KISS、严防回归）
1. **`[P1] SP-50` — 全动线叠加态峰值 `VRAM <= 90 MB`（严格 `<= 95 MB` 硬红线，同时 100% 保护 7 位核心角色 V2.1 精头 `512px` 大 UV！）**：
   - **现状铁证**：QA 全动线跑图（出生 `67.3 MB / 26 tex` → 广场 `73.0 MB / 29 tex` → B01 门廊 `93.5 MB / 40 tex` → 地下室 **`98.0 MB / 42 tex`** → 爬梯返广场 **`98.3 MB / 42 tex`**）稳定超 `95 MB` 硬线 `+3.3 MB`。
   - **修法要求**：审计 42 张常驻纹理的大户构成，将**周边区块（如 `0,-1` / `-1,0`）/ 远景次要道具 / 重复程序化贴图**做尺寸降采（如 `512px → 256px`）、材质贴图实例共享复用或区块卸载/退出时及时 `dispose()` 释放未复用纹理，使「出生 → 广场 → B05 → B02 → B01 门廊 → 进地下室 → 返广场」完整全链路峰值稳压在 **`VRAM <= 90 MB`（绝对 `<= 95 MB`）**！
   - **严禁降质红线**：**绝不得降采林川 + 周村长/季墨/苏禾/冯老伯/陈姐/罗拓 7 位核心角色 `*_v2_1_final.glb` 的 `512px` 精头大 UV 贴图**，也不得增加 DrawCall（保持室外 `DC <= 75`、地下室 `DC <= 38`、双模 4 轮 `smoke` 显存 `+0/+0`）！
2. **`[P1] SP-51` — `B01` 门廊贴墙旋镜 `Socket_Cape` 红披风 0 红幕糊屏**：
   - **根因定位**：`src/render/FtWorldPipelineBridge.js:728`（`playerMinOpacity: 0.18`）与 `:1201`（`Math.max(0.14, ...)`）将 `DoubleSide` 红披风 `Socket_Cape` 的 `uFtDitherOpacity` 硬锁底在 `0.18`，近墙拉近相机时形成半透红色噪点幕布。
   - **修法要求**：在 `src/render/FtWorldPipelineBridge.js` 与/或 `src/render/WastelandSceneRenderer.js` 的近景 Dither 逻辑中，当角色进入近景 Dither 消隐区间（如 `ditherOpacity < 0.55` 或 `camDist < 1.15m`）时，直接对 `Socket_Cape` 置 `visible = false`（或允许 `Socket_Cape` 的 `uFtDitherOpacity` 平滑归 `0.0`），拉远相机后无缝恢复 `visible = true`；彻底消灭近墙半透红幕，同时严守角色本体与正常拉远视角披风飘动零回归！
3. **`[P1] SP-52` — `B01` 地下室 `y = -6.0m` 根治跨层串出地上防爆门交互提示**：
   - **根因定位**：`src/sim/BuildingCollisionAndZoneSystem.js:790-805` 的 `findNearestInteractableDoor(playerPosition)` 仅按 2D `(dx, dz)` 判距，未检查垂直高差 `y`。
   - **修法要求**：补加垂直高度过滤（如 `if ((playerPosition.y || 0) <= -2.2 || Math.abs((playerPosition.y || 0) - (door.interactPoint.y ?? 0)) > 2.4) continue;`），确保在地下室 `y = -6.0m` 任何位置激战巨鼠 Boss 均**绝对不会**弹出地上 `+1.6m` 门交互提示，且地上 `+1.6m` 正常站在 B01 门廊开/关门 100% 灵敏无回归！
4. **顺手清理 B01 可见「03 号掩体」正典禁词文案**：
   - 将玩家抬头/交互立即可见的 B01 门牌/招牌/区名旧文案正名：
     - `src/sim/SteelboneVillageBlueprint.js:162`：`displayName: '03 号掩体防爆重门'` → **`'B01 村长室重门'`**；
     - `src/render/SteelboneVillageBuilder.js:1200`：`title: '03号掩体 · 周村长棚屋'` → **`'B01 · 周村长棚屋'`**；
     - `src/core/WastelandSystemsBridge.js:73`：`b01: '03号掩体 · 安全区'` → **`'B01 · 周村长棚屋安全区'`**；
   - **兼容提醒**：内部逻辑 ID `shelter_03` 及若已有历史单测明确断言的 `activeShelterName` 等内部字面量保持兼容不破坏既有 130 单测，保证 `npm test` 全绿！

### 三、必跑回归验证与留证要求
1. **新增回归单测**：补充覆盖 `SP-51`（近距 `Socket_Cape` 隐去 / 远距恢复）、`SP-52`（地下室 `y=-6.0m` `findNearestInteractableDoor` 返 `null`，地上 `y=1.6m` 正常命中 `B01 村长室重门`）的单元测试，全跑 `npm test` 100% PASS；
2. **全量静态与发包门禁**：
   - `node "../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs" gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规 / 0 旧薄壳**；
   - 重新运行 `build-release` + `ReleaseBundleAuditor` 刷新 `dist-web/`，确认 `editor/` & `startEditor.bat === 0 B` 且无 404；
   - 确认改动模块严守 KISS（`<= 450L`）、`ADDITIVE_HITS=0`、`ENG_DIRTY=0 / CT_DIRTY=0`。
3. **隔离 Chromium 同位 3 图实拍自检（落盘 `tmp/v0500-hotfix-selfcheck/` 并 100% `read_file` 亲眼目检）**：
   - `01_sp50_fullwalk_return_plaza_vram.png`：走完「出生 → 广场 → B05 → B02 → B01 门廊 → 地下室 → 爬梯返广场」后拍摄，HUD 清晰实证峰值与返广场 **`VRAM <= 90 MB`（绝对 `<= 95 MB`）** 且 **`DC <= 75`**；
   - `02_sp51_b01_porch_nearwall_0redcurtain.png`：在 `B01` `+1.6m` 门廊贴墙拉近相机（`camDist < 1.0m`），实证 `Socket_Cape` 自动隐去、画面中央 **`0` 红幕遮挡**，并同屏可见正名 `[E] 推开 B01 村长室重门`；
   - `03_sp52_basement_boss_0doorleak_vram.png`：在 `B01` 地下室 `(50, -6.0, 62.5)` 面对巨鼠 Boss，实证 **`DC <= 38`、`VRAM <= 90 MB`、底部 `0` 串出地上防爆门提示**！
4. **交付闭环**：工单置 `[REVIEWING]`，按 85 分基准填写自评与 4 行 SWOT，同步 `Agent同步状态-研发.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261218-001-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DISPATCHED]`
- **dispatched_at**: `2026-12-18 00:40`
- **completion**: `0`
