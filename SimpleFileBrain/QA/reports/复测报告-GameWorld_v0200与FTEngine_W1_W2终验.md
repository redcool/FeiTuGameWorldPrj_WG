# 独立双视口实机终验报告 — `FeiTuGameWorld v0.2.0.0` & `FTEngine W1/W2`

- **关联工单**：`T-20261207-024`（独立工单：`SimpleFileBrain/Human_AI_Sync_Info/agents/QA/QA_2026-12-07_FeiTuGameWorld_v0.2.0.0与FTEngine_W1_W2双视口实机终验.md`）
- **复测日期**：2026-12-07
- **复测执行**：`QA`（测试与发行高手 · 独立第三方，全程零改业务源码、零物理删除、零 Git 提交、0 残留后台进程）
- **验收接收方**：`PM_Ops`（执行 PM）
- **总判定**：
  - **`FTEngine v0.0.1.3 / v0.0.1.4`（W1/W2 双 Demo）**：**PASS ✅**
  - **`FeiTuGameWorld v0.2.0.0`**：**FAIL ❌（检出 1 项 P0 阻断缺陷：触发浮动原点漂移/传送至村外区块即导致 `camera.position.z = NaN` 全屏永久灰屏！严禁推送，须 1 行修复并补回归测试后复测放行）**

---

## 一、双项独立复测总览

| 编号 | 复测标的 | 核心独立实测数据 | 判定 |
| --- | --- | --- | --- |
| 1 | `FTEngine v0.0.1.3 / v0.0.1.4`（W1 `traversal-optics-demo.html` + W2 `procedural-assets-demo.html`） | 全库单测 `13/13 PASS (166.1ms)`；0 外链 CDN；W1（5/5 HTTP 200，爬梯/翻滚/2.5× 望远镜/MIL-05 标定/100m 原点漂移）与 W2（5/5 HTTP 200，PBR 纹理/50~56% 合批降 DC/`dispose()` 回收/100m 漂移）实机与目检均全绿 | **PASS ✅** |
| 2 | `FeiTuGameWorld v0.2.0.0`（钢骨村 7 动作 / 望远镜 / 村外 4 区块 POI） | 静态与村内冒烟通过（27/27 单测、`gate` 0 违规/90 文件、0 旧称、`startGame.bat` 5171 纯 CRLF、双模式双视口村内显存 `+0/+0`、`390×844` 顶栏 0 碰撞），**但实机点击 `废墟公路` 或 `白河Boss`（任何触发浮动原点漂移的村外移动/传送）立即出现 `camera.position.z = NaN` 导致 3D 视口永久灰屏** | **FAIL ❌（P0 退修）** |

---

## 二、P0 阻断缺陷详情（`FeiTuGameWorld v0.2.0.0`）

### 【P0 阻断】`WastelandSceneRenderer.js:1304` 漏传 `offsetY` 导致浮动原点漂移后相机 `Z = NaN` 永久灰屏

- **缺陷位置**：`FeiTuGameWorld/src/render/WastelandSceneRenderer.js:1304`
- **对照接口**：`FeiTuGameWorld/vendor/FTEngine/character-camera-rig/ThirdPersonFollowCamera.js:361`
  ```js
  function applyOriginShift(offsetX, offsetY, offsetZ) { ... }
  ```
- **错误调用**：
  ```js
  // WastelandSceneRenderer.js:1304（仅传了 2 个参数，导致 offsetY = offset.z、offsetZ = undefined！）
  this.followCamera?.applyOriginShift(renderTranslationOffset.x, renderTranslationOffset.z);
  ```
- **稳定复现步骤**：
  1. 启动 `node tools/dev-server.mjs --port 4201`，在浏览器打开 `http://127.0.0.1:4201/`（钢骨村出生态画面正常，`DC 51`）；
  2. 点击右上角快捷按钮 `废墟公路` 或 `白河Boss`（或解锁东门后向东走出钢骨村超过 `75m` 触发任意一次浮动原点漂移 `onOriginShifted`）；
  3. 3D 画布瞬间变为**整屏纯灰雾色**，仅 HUD 浮层可见，无法通过移动或传回钢骨村自行恢复。
- **实机探针证据**：
  - 传送 `废墟公路`（`漂移 1`）后实测：`playerRenderPos = {x: 48, y: 0, z: 50}`，**`camera.position = {x: 47.5, y: 3.3, z: NaN}`**（JSON 序列化为 `null`），`gw0200-diag-highway.png` 全屏纯灰；
  - 传送 `白河Boss`（`漂移 2`）后实测：`playerRenderPos = {x: 50, y: 0, z: 40}`，**`camera.position = {x: 49.5, y: 3.3, z: NaN}`**，`gw0200-diag-boss.png` 全屏纯灰，四足 Boss 与村外 4 区块 POI 均无法目视呈现。
- **修复建议（1 行精准修复 + 回归断言）**：
  1. 将 `WastelandSceneRenderer.js:1304` 改为：
     ```js
     this.followCamera?.applyOriginShift(
       renderTranslationOffset.x,
       renderTranslationOffset.y || 0,
       renderTranslationOffset.z
     );
     ```
  2. 在 `tests/PrologueAndEngineIntegration.test.mjs` 增补 `ThirdPersonFollowCamera` 经 `applyOriginShift(x, 0, z)` 后 `cameraPosition` / `lookAtPosition` 三轴 `Number.isFinite` 回归断言；
  3. 建议 `FTEngineMaster` 在后续小版本顺手为 `ThirdPersonFollowCamera.applyOriginShift(offsetX = 0, offsetY = 0, offsetZ = 0)` 增加 `sanitizeNumber` 防御，避免任何业务方误传少参污染 `NaN`（非本次阻断）。

---

## 三、其余必查项实测明细

### A. `FeiTuGameWorld v0.2.0.0` 静态、门禁与村内实机项（均达标）
1. **单测与门禁**：`node --test tests/*.test.mjs` **27 / 27 PASS（312.2ms）**；`run-qa-toolkit.mjs gate` **0 违规（90 文件）**。
2. **正典与编码校验**：`src/` 与 `content/` 中 `裁决者` / `刘远` / `06_B` / 非法地名均 **0 命中**；正典锚点就位（`张远=14`、`石头=11`、`天启=13`、`周村长=8`、`修械棚=10`）；`startGame.bat` 校验 `BOM=False, CRLF=24, LF_ONLY=0, Port5171=True`。目视 `gw0200-1280x800-shared-outdoor.png` 确认广场已撤去过早 719 红旗（改为褪色布条+落地底座）且序章锁纯徒步、无过早东风-07。
3. **`qa-automation-toolkit` 村内双模式 × 双视口冒烟与 2 轮显存采样**：
   - `--no-commercial`：`1280×800`（FPS `59.9`, DC `103 <= 120`, geo `306`, tex `5`, Blur=`true`, 0 报错/0 溢出）与 `390×844`（FPS `59.9`, DC `89 <= 120`, geo `280`, tex `5`, 0 报错/0 溢出），2 轮显存净增 **`+0 / +0`**。
   - 正常 `SharedAssets`：`1280×800`（FPS `59.9`, DC `95 <= 160`, geo `446`, tex `11`, Blur=`true`, 0 报错/0 溢出）与 `390×844`（FPS `60`, DC `87 <= 160`, geo `387`, tex `13`, 0 报错/0 溢出），2 轮显存净增 **`+0 / +0`**。
4. **实机 HUD、望远镜与序章状态机**：
   - `390×844` 竖屏顶栏 `.vitals-panel` / `#hud-region-banner` / `.economy-panel` / `.weapon-panel` **两两重叠 0 处**、横向溢出 `0px`；
   - `1280×800` 右上性能行 `坐标(50,50) · 9块 · 漂移0 · DC 51 · Shared(6F/18S)` **0 截断**；
   - 实机开启 SVG 双筒望远镜成功切换 `1× → 2.5× → 5×`（`gw0200-1280x800-optics-5x.png` 清晰显示 `MIL-05` 密位分划与操作提示）；依次标定 3 个远景目标触发 `FLAG_ZHANGYUAN_ARRIVED=true`，与张远/周村长/17 座石坟交互依次置位 `FLAG_SHITOU_RESCUED=true`、`FLAG_OILCLOTH_RECEIVED=true`、`FLAG_VILLAGE_EXIT_UNLOCKED=true`；`lmg_hunter_quadruped.glb` 等 35 项 `/shared-assets/*` 均 HTTP 200（0 404）。

### B. `FTEngine v0.0.1.3 / v0.0.1.4` 双 Demo 实机终验（PASS ✅）
1. **单测与零外链**：`FTEngine` 全套单测 **13 / 13 PASS（166.1ms）**；两份示例 HTML 扫描 `https?://` **0 命中**。
2. **W1 `examples/traversal-optics-demo.html`**：5/5 HTTP 200、0 `console.error`、0 `pageerror`、Canvas `1280×760` WebGL2 正常；实测触发攀爬（`climbing_ladder`）、翻滚、望远镜 `2.5x / 25.0°` SVG 密位分划层（`HDG 62.1°` + `MIL-05 落弹估算`）、标定 `zhang_yuan_party (118.73m · 88.1°)` 与 100m 原点漂移（`Chunk(1,0) | 漂移 1 次`）均正常。
3. **W2 `examples/procedural-assets-demo.html`**：5/5 HTTP 200、0 `console.error`、0 `pageerror`、Canvas `1280×760` WebGL2 正常；实测由 `wasteland_highway_checkpoint`（`9 部件 → 4 DC，降 56%`）切换至 `baihe_broken_overpass_pier`（`6 部件 → 3 DC，降 50%`）、触发 `dispose()` 重建（`Buf:12 Tex:9 (回收 2 次)`）与 100m 漂移（`minX=-105.8m`），审图断桥高架墩/混凝土裂缝 PBR 法线质感清晰。

---

## 四、非阻断观察项（退修时可一并顺手优化）
1. **【P2】村外区块加载后 DrawCalls 偏高**：传送 `废墟公路`/`白河Boss` 激活 11~12 区块后 `DC` 升至 `194~204`（超出 `≤160` 村内预算），建议修复相机 NaN 后顺手复核村外 POI 合批与视锥裁剪。
2. **【P3】望远镜覆盖层层级**：`gw0200-1280x800-optics-5x.png` 可见双筒暗角上方局部仍透出左上任务卡/右上按钮高光文字，建议提高望远镜全屏暗角 `z-index` 或开启望远镜时临时淡隐四角 HUD。
3. **残留进程**：PowerShell 进程巡检确认 `ResidualProcessCount = 0`。

---

## 五、P0 退修二次复测结论（`T-20261207-026` · 2026-12-07 20:42）

- **二轮总判定**：**`FeiTuGameWorld v0.2.0.0` PASS ✅（P0 漂移相机 `NaN` 灰屏已彻底根治，P2 村外 DrawCalls 与 P3 望远镜开镜层级均显著达标；结合首轮 `FTEngine W1/W2` PASS ✅，准予 `PM_Ops` 单口统一提交推送 `FeiTuGameWorld v0.2.0.0` 并收官本轮！）**
- **复测红线遵守**：全程零源码改动、零物理删除、零 Git 提交/推送、0 残留后台服务进程。

### 二次复测实测指标汇总

| 验证项 | 实测命令 / 场景 | 二轮实测数据 | 判定 |
| --- | --- | --- | --- |
| 全量单测与回归 | `node --test tests/*.test.mjs` | **28 / 28 PASS（319.5ms）**（含新增 `TC-PROLOGUE-05` 漂移三参回归断言） | **PASS ✅** |
| 合规门禁与三参审计 | `run-qa-toolkit.mjs gate` + 全仓 `applyOriginShift(` 扫描 | **0 违规（90 文件）**；`WastelandSceneRenderer.js:1356` 严格传入三参 `(x, y \|\| 0, z)` | **PASS ✅** |
| P0 漂移 1 · `废墟公路`（SharedAssets） | 点击 `#btn-warp-highway`（12 块，漂移 1） | `cameraPos = (47.51, 3.28, 45.1)`（`allFinite=true`）；**`DC = 40`**（由 `204` 降 **80.4%**）；截屏目检废土锈蚀大巴/检查站抬杆/远景钢桁架断桥清晰无灰屏 | **PASS ✅** |
| P0 漂移 2 · `白河Boss`（SharedAssets） | 点击 `#btn-warp-boss`（11 块，漂移 2） | `cameraPos = (49.52, 3.28, 35.1)`（`allFinite=true`）；**`DC = 38`**（由 `194` 降 **80.4%**）；`lmg_hunter_quadruped.glb` HTTP 200，截屏目检四足 Boss、混凝土断桥墩与钢桁架清晰锐利 | **PASS ✅** |
| P0 漂移 1/2（`--no-commercial`） | 无商业素材模式依次点 `废墟公路` / `白河Boss` | 相机坐标均有限（`z=45.1 / 35.1`）；**`DC = 29 / 33`**；0 报错 / 0 HTTP>=400 | **PASS ✅** |
| P3 望远镜 `5×` 开镜层级 | 传回钢骨村开启 `5×` 望远镜 | `#game-root.optics-active=true`，`z-index=35`，四角 HUD `opacity=0`；截屏目检全屏纯黑暗角、**零 HUD 透字**、`MIL-05` 分划清晰 | **PASS ✅** |
| 双模式 × 双视口显存回归 | `run-qa-toolkit.mjs all --memory-rounds 2`（双模式） | `--no-commercial` `DC=102/88`、显存 **`+0 / +0`**；`SharedAssets` `DC=86/79`、显存 **`-5 / +0`**（无正向泄漏）；FPS `59.9~60`、0 报错 / 0 HTTP>=400 / 0px 溢出 / `Blur=true` | **PASS ✅** |
| 后台进程清零 | `Get-CimInstance Win32_Process` 巡检 | 残留 `dev-server.mjs` / 无头 Chrome 进程数 = **`0`** | **PASS ✅** |
