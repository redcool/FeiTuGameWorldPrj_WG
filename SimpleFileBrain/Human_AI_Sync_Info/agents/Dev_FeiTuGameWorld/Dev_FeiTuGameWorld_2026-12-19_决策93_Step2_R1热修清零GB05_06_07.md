# 工单：`T-GW-20261219-006`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#93 Step 2·R1极速定向热修] 5分钟一次清零 QA 实锤 GB-05(F1单栋点选工作台参数) + GB-06(E01+12°室内镜头不卡墙) + GB-07(U1→U2-A拱门直通)`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-19 01:26`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、QA R1 终验已确认 6 张 L3 底图与 `v0.5.2.0` 100% PASS，仅需 5 分钟清零 3 项交互 P1！
`QA_FeiTuGameWorld T-GW-20261219-005`（`96/100`）已确认仓外 `layer2_greybox_views/` 全部 6 张无 HUD 白模图 + 3×2 总览板、默认 `v0.5.2.0` 及 `dist-web/` `0 B` 剥离全部 100% PASS，同时实锤以下 **3 项精确到行号的交互 P1（预计 5 分钟根治，严禁破坏已过审的 6 张仓外 L3 底图与 `<= 420L` 约束！）**：

1. **`GB-05`（P1 · `[F1]` 懒加载编辑器无法单栋点选 + 左上压盖沙盒 HUD）**：
   - **根因**：`src/editor/GreyboxV3EditorBridge.ft-editor.dev.js:4-14` 调用 `mountFtDevToolsDefault({ THREE, scene, camera, renderer, timeManager })` 误传了 `scene / camera`，而 `FTEngine/editor/mountFtDevToolsDefault.js` 校验的是 **`threeScene` / `threeCamera` / `canvas: renderer.domElement` / `enableUnityWorkspace: true`**！
   - **修法**：改为正确透传 `threeScene: scene, threeCamera: camera, canvas: renderer.domElement, enableUnityWorkspace: true, getSnapshot: ...`（让 `FT Statistics` 显示真实实时 `DC / FPS / Geo / Tex` 而非全 `0`），并在编辑器打开时自动把沙盒左上角小 HUD 下移或暂隐，实现与 `FTEditor` 顶部工具栏/左上胶囊 **`0 px²` 重叠**，且暂停点击任意 12 栋建筑均可高亮单栋橙框并在右侧 Inspector 实时改位！
2. **`GB-06`（P1 · `E01(+12°)` 等偏角小室第三人称相机贴死灰墙糊屏）**：
   - **根因**：`SteelboneV3GreyboxSandboxApp.js:76-88` 对带旋转偏角的小建筑墙体直接注册了轴对齐 `createAabbShape`，`E01(+12°)` 净宽仅 `6.5×5.9m`，膨胀 AABB 侵入室内有效空间，叠加默认 `4.8m` 臂长将相机压死在灰墙面上。
   - **修法**：① 精确收紧/细化旋转建筑墙体注册给 `PhysicsWorld` 的相机碰撞盒（避免轴对齐外包盒侵入室内），或仅对每面分段短墙（每段 `<= 1.8m`）建紧凑 AABB；② 检测玩家位于任一建筑室内（`isInsideAnyBuilding`）时，平滑将 `SoulsCameraRig` 目标臂长收敛至 `<= 2.6m`（出屋平滑恢复 `4.8m`），确保 **`E01(+12°)`、`E02(-10°)`、`E05(-14°)`、`B02(+4°)`、`B01(-3°)` 全部 12 栋室内 360° 转动第三人称镜头主角全程清晰、零贴墙糊屏**！
3. **`GB-07`（P1 · 地下 `U1 → U2-A` 主水道管廊东南拱门错位 5m 撞死实墙）**：
   - **根因**：`SteelboneV3GreyboxSpec.js:93-94` 中 `U1` 覆盖 `z ∈ [74.0, 85.0]`（东南拱门 `z=76.0`），而 `U2_A` 覆盖 `z ∈ [68.0, 74.0]`（西拱门 `z=71.0`），在 `x=65` 处两拱门错位 `5m` 且无公共通道，玩家无法从 `U1` 直走进入 `U2-A`！
   - **修法**：在 `U1` 南侧与 `U2_A` 西侧之间打通宽 `>= 3.2m` 的真实联通通道（例如将 `U1` 南边界自然衔接至 `z=70.5` 或补一段短 `L` 形/直连过渡廊在 `x∈[62,67], z∈[70,76]` 同步贯通几何与碰撞），使玩家既可从 `U1` 东缺口直入 `U2-B` 潜行支线，亦可从 `U1` 南/东南口 **`blockedCount === 0`** 丝滑直入 `U2-A` 主水道管廊！

### 二、验证与门禁（绝禁关闭人类 Chrome / 0 触碰中台仓 / 0 自行 Git！）
1. 补回归单测 **`TC-GBV3-05`**（断言 `U1 → U2-A` 连续步进 `0` 阻挡、`GreyboxV3EditorBridge` 必传 `threeScene / threeCamera / enableUnityWorkspace`、`E01(+12°)` 室内点不落入任何墙体 AABB），`npm test` 达 **`145/145 PASS`**；
2. 严守 `src/world/greybox-v3/` 每文件 **`<= 420L / 0 空 catch`**、静态白模 **`DC <= 40`**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规**、重建 `dist-web/` 验证 `startGreyboxV3.bat & editor/ === 0 B`、**保持仓外 `layer2_greybox_views/` 6 张 L3 底图与总览板完好无损**；
3. 隔离 Chromium 自拍 3 张同位修复图存 `tmp/greybox-v3-hotfix-r1/`（`01_f1_unity_pick.png` `[F1]` 顶部工具栏+单栋橙框点选+真实 `DC`、`02_e01_indoor_clear.png` `E01(+12°)` 室内通透见主角、`03_u1_to_u2a_walkthrough.png` `U1` 直通 `U2-A`）并全部亲眼 `read_file` 复检 PASS；完工置 `[REVIEWING]` 并投递 **`R-GW-20261219-006-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 01:26`
- **completed_at**: `2026-12-19 01:33`
- **reviewed_at**: `2026-12-19 01:35`
- **completion**: `100`
- **自评 [0-100]**: `98`
- **PM_Ops 终评 [0-100]**: `96 / 100`（6 分钟手术级清零 `GB-05/06/07` 3/3 标杆 ✅：PM 独立复跑 `npm test 145/145 PASS`（含 `TC-GBV3-05`）、`gate` 657 文件 0 违规 / 61 文件 0 旧薄壳、4 模块 `309/416/417/419L <= 420L / 0 空 catch`，并亲眼 `read_file` 复检 3 张同位修复图：`GB-05` `[F1]` 完整 Unity 工具栏 + 左 Outliner 33 节点 + 右 Inspector 实时改位 + `B05` 紧贴橙框 + 真实 `16 DC` 且 0 重叠；`GB-06` `E01(+12°)` 室内通透见主角零糊墙（`DC 9`）；`GB-07` `U1` 南侧新建阶梯转角过渡廊直通 `U2-A` `blockedCount===0`！立即派 `QA_FeiTuGameWorld T-GW-20261219-007` 2 分钟 R2 同位销号签发！）

---

## 完工核销摘要（`T-GW-20261219-006` · 决策 #93 Step 2 R1 极速定向热修）

1. **`GB-05`（P1 · `[F1]` 懒加载单栋点选工作台 + 真实统计 + 左上 `0 px²` 重叠）**：
   - `src/editor/GreyboxV3EditorBridge.ft-editor.dev.js` 严格透传 `threeScene: scene, threeCamera: camera, canvas: renderer.domElement, enableUnityWorkspace: true, physicsWorld, timeManager, cameraRig, sunLight, ambientLight, onPauseChange`；
   - `SteelboneV3GreyboxSandboxApp.js` 每帧推送真实渲染统计至 `devToolsHandle.statisticsOverlay.update(...)`（告别全 `0`），并在展开编辑器时将左上沙盒信息条自动下移至左下（暂停 Outliner 展开时暂隐），实测未暂停重叠 `=== 0 px²`、暂停点选 `B05_车牌哨塔值班屋` 命中橙框并实时改位（`110 -> 112`）、右上 `FT Statistics` 实显 `16 DC`。
2. **`GB-06`（P1 · `E01(+12°)` 等 12 栋旋转小室室内 360° 通透零糊墙）**：
   - `SteelboneV3GreyboxSpec.js` 新增 `isInsideAnyGreyboxBuilding` 与 `buildRotatedBuildingCameraColliders()`（将 12 栋旋转实墙细分为 `<= 1.4m` 紧凑外推微 AABB，彻底杜绝轴对齐角点侵入室内空间）；
   - `SteelboneV3GreyboxSandboxApp.js` 进入任意室内时自动将 `SoulsCameraRig` 臂长平滑收敛至 `2.35m <= 2.6m`（出屋恢复 `4.8m`），实测 `E01(+12°)` 360° 8 向环绕臂长 `2.36~2.37m`、同位实拍 `02_e01_indoor_clear.png` 全程通透清晰见主角。
3. **`GB-07`（P1 · 地下 `U1 → U2-A` 拱门 4m 宽直通 `blockedCount === 0`）**：
   - 同步打通 `U1` 南拱门（`x∈[60,64.2], z=74`）至 `U2-A` 西拱门（`x=65, z∈[69,73]`）的围合转角过渡廊与阶梯地坪（`SteelboneV3GreyboxSpec.js` + `SteelboneV3GreyboxBuilder.js`），`U1→U2-A` 连续步进 `blockedCount === 0`，同时完整保留 `U1` 东缺口通往 `U2-B`。
4. **全门禁与 3 图复检**：
   - 4 模块行数 `309L / 416L / 417L / 419L`（全部 `<= 420L / 0 空 catch`）、`npm test` **145/145 PASS**（新增 `TC-GBV3-05`）、`gate` **0 违规（657 文件 / 0 旧薄壳）**、`dist-web/` 重建与 `bundle` **PASS（440 文件，`startGreyboxV3.bat` & `editor/` 均为 `0 B`）**、仓外 `layer2_greybox_views/` 6 张 L3 底图与总览板完好无损、`ENG_DIRTY=0 / CT_DIRTY=0 / consoleErrors=0 / pageErrors=0`。
   - `tmp/greybox-v3-hotfix-r1/` 3 张同位修复图（`01_f1_unity_pick.png`、`02_e01_indoor_clear.png`、`03_u1_to_u2a_walkthrough.png`）全部 `read_file` 亲眼复检 PASS！

---

## 评价

- **S（优势）**: 3 项 QA R1 实锤 P1 均以最小根因修法一次清零，同时守住 4 文件全员 `<= 420L`、`DC <= 16`、`145/145 PASS` 与仓外 L3 底图零扰动。
- **W（不足）**: `W1` `SteelboneV3GreyboxBuilder.js`（419L）与 `SteelboneV3GreyboxSandboxApp.js`（417L）已贴近 `420L` 上限，后续若再扩充白模交互需及时拆出独立辅助文件。
- **O（机会）**: `buildRotatedBuildingCameraColliders()` 的 `<= 1.4m` 旋转墙微 AABB 细分 + 室内自动收臂策略可直接沿用到 v3 正式场景装配，根除一切旋转小室卡镜问题。
- **T（威胁）**: 后续若在 `U1~U5` 调整任一房间坐标或开洞偏移，必须同步跑 `TC-GBV3-05` 连续步进断言以防通道错位回归。
