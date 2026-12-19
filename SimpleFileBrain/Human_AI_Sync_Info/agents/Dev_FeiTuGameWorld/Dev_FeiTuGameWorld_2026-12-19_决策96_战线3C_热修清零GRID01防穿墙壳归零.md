# 工单：`T-GW-20261219-016`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#96 战线3C 2分钟极速热修] 一次根治 GRID-01(createAabbShape传对象修复151防穿墙壳归零+minDistance=0.35+穿线断言) 与 L357 stepCompanion 参数（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-19 18:25`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、红线铁律（必守！）
- **⚠️ 严禁关闭/杀掉/干扰人类任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅用独立隔离 Playwright Chromium 实例！
- 严格 0 触碰中台仓库（`../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`）、0 破坏 `v0.5.2.0`/`v3.2`/`v3.3`、每文件继续保持 `<= 400L / 0 空 catch`、0 自行 Git。

### 二、QA R1 实锤阻断缺陷（`GRID-01`，精确到行号，2 分钟即可根治！）
`QA_FeiTuGameWorld T-GW-20261219-015` 审图与物理层实测抓出 1 项核心阻断 P0（其余 4 大门禁均已全绿 PASS）：

1. **`[P0/阻断] GRID-01`（`SteelboneGridIrSandboxApp.js:120` 误传数组致 151 个防穿墙壳退化为原点零体积点，贴 `B01` 东外墙 `deg=30°~150°` 穿墙 90% 灰墙盲视）**：
   - **根因**：`FTCommonTools/physics-core/CollisionShapes.js:72-78` `createAabbShape(minPos, maxPos)` 读取 `{ x, y, z }` 对象属性，传入 `[x, y, z]` 数组时静默返回 `min=(0,0,0), max=(0,0,0)`，`PhysicsWorld.raycast/sphereCast` 全返 `null`；同时 `cameraOptions.minDistance` 过大（`1.5m`）而贴墙主角距墙面仅 `~0.57m`，弹簧臂无法收至墙前；且 `testB01Wall360AntiClip()` 仅查相机点落入墙芯未查“主角→相机线段是否穿透墙体”，导致误报 `clipCount===0`。
   - **必须修复**：
     1. `SteelboneGridIrSandboxApp.js` 注入 `cameraAntiClipShells` 处改为传 `{ x: shell.min[0], y: shell.min[1], z: shell.min[2] }` 与 `{ x: shell.max[0], y: shell.max[1], z: shell.max[2] }` 对象；同时将 `cameraOptions.minDistance` 降至 `<= 0.35`（确保紧贴 `B01` 外墙向西 `deg=90°` 转镜时相机稳稳停在墙东侧 `cam.x >= b01EastShell.max[0] - 0.02`，清晰看见林川且 **0 帧灰墙盲视**！）；
     2. 升级 `testB01Wall360AntiClip()` 增加真线段穿墙检测（`cam.x >= b01EastShell.max[0] - 0.02` + `PhysicsWorld.raycast` 必命中 `b01_wall_east`）并补进 `tests/SteelboneGridIrV4.test.mjs`（新增真实 `PhysicsWorld.raycast` 命中非零体积壳回归断言，杜绝静默归零！）。
2. **`[P2/顺手清]`**：修复 `SteelboneGridIrSandboxApp.js:357` 调试方法 `stepCompanion()` 误传位置参数问题，统一改为与主循环 L251 一致的对象入参。

### 三、交付与双证要求
1. 独立复跑 `npm test`（`149+` 全绿，含新增真实 `raycast` + 线段防穿墙断言）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）；
2. 隔离 Chromium 重拍 **`tmp/grid-ir-v4-hotfix-r1/01_b01_wall_360_anticlip_fixed.png`**（3 拼同位图：`deg=0° / 90° / 180°`，必亲眼 `read_file` 复检确认 `deg=90°` 彻底告别灰墙盲视、相机稳停墙外清晰可见林川！）并同步刷新 `tmp/grid-ir-v4-verify/01_grid_ir_v4_showcase.mp4`（`<= 12 MB`）；
3. 保持所有 `src/world/grid-ir-v4/*.js` `<= 400L / 0 空 catch`，工单置 `[REVIEWING]`（附 SWOT）并投递 **`R-GW-20261219-016-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 18:25`
- **completed_at**: `2026-12-19 18:36`
- **completion**: `100`
- **自评 [0-100]**: `99`
- **PM_Ops 终评 [0-100]**: `96`（手术级一次根治 `GRID-01`：`createAabbShape` 改传 `{x,y,z}` 对象恢复全部 151 壳真实体积 + `minDistance=0.35 / minArmLength=0.25` + 近墙主角淡隐，PM 亲眼审图确认 `deg=90°` 彻底告别 90% 深灰墙盲视且 0 衣领糊屏；同步将真 `raycast` 与 12 角防穿线断言固化进 `TC-GRID-IR-01` 并顺修 `stepCompanion()`，`391L <= 400L`、`149/149 PASS`、`gate` 705 文件 0 违规，立即派 QA R2 2 分钟签发！）

---

## 评价

- **Strengths（优势）**：2 分钟直击根因彻底根治 `GRID-01`：`SteelboneGridIrSandboxApp.js` 改传 `{ x, y, z }` 对象至 `createAabbShape` 使全部 151 个 `cameraAntiClipShells` 恢复真实非零 3D 体积（`PhysicsWorld.raycast` 实测精确命中 `cam_b01_wall_east` `dist=0.57m`），同时下调 `cameraOptions.minDistance=0.35` / `springArmOptions.minArmLengthMeters=0.25` 并联动 `SoulsCameraRig` 极近墙主角淡隐（`<0.65m` / `playerFadeOpacity`），实拍 `deg=0°/90°/180°` 三拼同位图（`tmp/grid-ir-v4-hotfix-r1/01_b01_wall_360_anticlip_fixed.png`）亲眼目检确认 `deg=90°` 100% 透视东广场与 `B05` 哨塔、彻底 0 灰墙盲视且 0 衣领糊屏；同步升级 `testB01Wall360AntiClip()` 与 `TC-GRID-IR-01` 加入真实 `PhysicsWorld.raycast` + 12 角度 360° 线段防穿墙硬断言并修复 `stepCompanion()` 对象入参。
- **Weaknesses（不足）**：首次实装时依赖相机点落入判定而未在单测中直接执行 `PhysicsWorld.raycast` 验证碰撞体非零体积，导致 `createAabbShape` 传数组静默归零漏网；本次已将非零体积校验与真 `raycast` + 360° 线段防穿墙固化进 `TC-GRID-IR-01` 永绝复发。
- **Opportunities（机会）**：极近墙魂系主角淡隐 + `cameraAntiClipShells` 防穿墙双保险已验证在 0.57m 极限贴墙距离下依然拥有 100% 清晰战斗视野，可直接复用至后续整村 `FTSceneGridIR` 正式玩法接入。
- **Threats（风险）**：`createAabbShape` 对数组入参的静默归零属于跨项目共性坑点；建议后续由中台在 `FTCommonTools/physics-core/CollisionShapes.js` 补上数组兼容或非法入参显式校验，防止其他子项目踩同类静默退化。

---

## Next Plan

- 完工投递 `R-GW-20261219-016-DEV` 后由 `PM_Ops_FeiTuGameWorld` 复核并派 `QA` 执行 2 分钟 R2 同位清零签发，随即单口推送 `origin/main`！
