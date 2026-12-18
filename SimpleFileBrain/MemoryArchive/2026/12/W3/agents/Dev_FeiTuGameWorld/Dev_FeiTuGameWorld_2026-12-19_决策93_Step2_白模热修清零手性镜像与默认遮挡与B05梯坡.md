# 工单：`T-GW-20261219-004`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#93 Step 2·白模极速定向热修] 一次清零 GB-01(Three.js右手系手性镜像翻转) + GB-02(默认关闭FTEditor/Stats与缩小3D招牌) + GB-03(B05梯子让门洞/缓坡贴地/双桥正交) + GB-04(U4天窗光柱去圆盖)`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-19 01:04`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、PM 逐像素目检实锤 4 项硬伤（预计 5~8 分钟一次性根治！）
`T-GW-20261219-003` 模块化拆分（`<=420L / 0 空 catch`）、`23 DC <= 40 DC`、`143/143 PASS`、`gate` 0 违规与 `1m` 棋盘格质感均表现优异！但 PM 亲眼逐像素审验 `GB_00~GB_05`、`3×2` 总览板与 `02_walkthrough_contact_sheet.png` 时，实锤以下 **4 项必须立刻清零后才能送 QA 与 L3 覆绘**：

1. **`GB-01`（P0 · 空间手性左右镜像翻转！严禁直接喂 L3！）**：
   - **现状铁证**：`SteelboneV3GreyboxBuilder.js` 直接用 `worldZ = planZ`，在 Three.js 右手系（`+X` 右 / `+Y` 上 / `+Z` 朝南）里把 `L1 v2`（`+planZ` 朝北）整张地图左右镜像倒置：`GB_00` 北坡 17 坟在上、排洪沟在下时**红东门跑到了最左侧**；`GB_02` 望东门时蓝天窗在左、`B05` 在右；`GB_01` 西望时 `B01` 石阶跑左；`GB_04` 望 `VISTA-1` 时西高台跑右！
   - **唯一根治方案（严禁负 `scale.z` 防法线/裁剪翻转！）**：统一通过显式转换函数 **`planToWorldZ(planZ) = GREYBOX_V3_BOUNDS.depthZ - planZ`**（即 `worldX = planX, worldZ = 104 - planZ`，北 = `-worldZ`、南 = `+worldZ`、西 = `-worldX`、东 = `+worldX`），并将 `rotDeg` 映射为 Three.js 绕 `+Y` 正旋转 `rotDeg * Math.PI / 180`（从 `+X` 逆时针转朝 `-worldZ` 北，与 `L1 v2` 逆时针定义 100% 同构！），同步对齐地形采样、12 栋旋转、微曲排洪沟、双桥、地下 `U1~U5`、物理碰撞盒、玩家 WASD/相机控制与 6 组 `GREYBOX_V3_CAMERA_PRESETS`！
   - **硬验收铁标**：重出 `GB_00` 时北坡 17 坟在上、排洪沟在下、**红东门稳居画面最右侧**（与 `L1_01_v2` 100% 同向）；`GB_02` 面向东门时 **`B05` 在左、蓝天窗栅井在右**；`GB_01` 西望广场时 **`B01` 石阶在右、`B04` 在左**；`GB_04` 北望 `VISTA-1` 时**西高台在左、`②` 通风井在右**！
2. **`GB-02`（P1 · 漫游默认弹出双侧编辑器黑窗遮挡 45% 画面 + 巨型 3D 招牌糊屏）**：
   - 在 `?scene=steelbone_v3_greybox`（及 `startGreyboxV3.bat`）启动时，**`FTEditor` 与 `FT Statistics` 必须默认完全隐藏**（仅当用户主动按 `[F1]` / `[F2]` 时展开，或 URL 带 `?ftEditor=1`），让玩家与跑图 MP4 拥有 `>95%` 洁净无遮挡白模视口！
   - 缩小 3D 悬浮编号标签尺寸（室内/地下标签 `scale <= 2.2m` 宽、置于门楣上方或高空不挡视线，绝不再把 `U1` 整间屋子糊满大字！），并确保左下/左上简明按键提示条与任意面板 `0 px²` 重叠。
3. **`GB-03`（P1 · `B05` 梯子插在门洞正中、南缓坡悬空歪块与双木桥对齐）**：
   - 将 `B05` 西侧铁梯移至西墙实体墙段（紧邻门洞旁，绝不挡西门入口！）；
   - 重做 `B05` 南缓坡，使其紧贴地面 `y=0` 平顺斜接至 `B05` 南台面 `y=+0.8m`（彻底消除 `GB_02` 中那块孤立悬空歪木楔！）；
   - 校正西/东双木简桥的位置与朝向，确保桥面正交跨越微曲排洪沟两岸并平稳接岸。
4. **`GB-04`（P2 · `U4` 天窗光柱顶盖圆盘穿帮）**：
   - 将 `U4` 冷蓝天窗体积光锥 `CylinderGeometry(..., openEnded = true)` 设为开放两端，并在天窗洞口上方补齐粗锈铁栅条横竖阴影轮廓，使 `GB_05` 仰望天窗干净透亮无深灰圆饼！

### 二、重跑交付与门禁（绝禁关闭人类 Chrome / 严禁触碰中台仓 / 0 自行 Git！）
1. 补 1 条手性回归单测 `TC-GBV3-04`（断言 `planToWorldZ` 满足东门在右、面向东门时 `B05` 叉积在左、天窗在右，且 `0` 回归既有 `143` 单测 → `144/144 PASS`）；
2. 用独立隔离 Chromium 重导出全部 6 张无 HUD `1600×900` 白模图（`GB_00~GB_05`）、`2400×1350` 3×2 总览板至 `../SharedAssets/art-concepts/FeiTuGameWorld/scene_steelbone_v3_4layer/layer2_greybox_views/`，并重录洁净无编辑器黑窗遮挡的跑图 MP4（`tmp/greybox-v3-selfcheck/01_greybox_v3_walkthrough_10min_pace.mp4` `<= 12 MB`）+ `02_walkthrough_contact_sheet.png`；
3. 必须亲眼 `read_file` 复检 `GB_00`（红东门在右）、`GB_02`（B05 在左且梯不挡门/坡贴地、天窗在右）、`GB_05`（无圆饼）、3×2 总览板与新 MP4 联络图（无默认编辑器黑窗、无巨型糊屏标签）；
4. 保持 `src/world/greybox-v3/` 每文件 `<= 420L / 0 空 catch`、`DC <= 40`、`gate --check-legacy-shims --forbid-vendor-copy` 0 违规、`dist-web/` 重新打包验证 `startGreyboxV3.bat & editor/ === 0 B`；完工置 `[REVIEWING]` 并投递 **`R-GW-20261219-004-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 01:04`
- **completed_at**: `2026-12-19 01:10`
- **reviewed_at**: `2026-12-19 01:12`
- **completion**: `100`
- **自评 [0-100]**: `98`
- **PM_Ops 终评 [0-100]**: `96 / 100`（6 分钟极速手术级清零 `GB-01~04` 标杆 ✅：PM 独立复跑 `npm test 144/144 PASS`（含 `TC-GBV3-04` 3D 叉积手性回归断言）、`gate` 657 文件 0 违规 / 61 文件 0 旧薄壳、4 模块 `276/372/411/416L <= 420L / 0 空 catch`、`MP4 = 0.75 MB <= 12 MB`，并亲眼 `read_file` 复检 `GB_00 / GB_02 / GB_05 / 3×2 总览板 / 02_walkthrough_contact_sheet.png`：`GB-01` 手性 100% 回归正确（`GB_00` 北坟在上/红东门稳居最右、`GB_02` 望东门 `B05` 在左/天窗在右、`GB_01` 西望 `B01` 在右/`B04` 在左、`GB_04` 西高台在左/`②` 井在右）；`GB-02` 漫游默认 95%+ 洁净无黑窗视口且地下标签紧致零糊屏；`GB-03` `B05` 黑梯移至西实墙完全让开西门、南 6 级平底阶坡贴地、双木桥正交跨沟；`GB-04` `U4` 开放光柱+横竖铁栅零深灰圆饼！立即派 `QA_FeiTuGameWorld T-GW-20261219-005` 独立实走全动线终验！）

---

## 完工核销摘要（`T-GW-20261219-004` · 4 项白模硬伤一次性清零）

1. **`GB-01`（P0 · Three.js 右手系手性严格无镜像）**：在 `SteelboneV3GreyboxSpec.js` 新增显式转换 `planToWorldZ(z) = 104 - z`、`worldToPlanZ(wz) = 104 - wz`、`planRotDegToWorldRotY(rotDeg) = rotDeg * Math.PI / 180`（严禁负 `scale.z`），全面重映射地形、12 栋建筑与家具、排洪沟、双木桥、马蹄断崖、地下 `U1~U5`、物理碰撞盒、玩家 WASD/相机与 6 组 `GREYBOX_V3_CAMERA_PRESETS`；像素级目检确认 `GB_00` 北坟在上/红东门稳居最右、`GB_02` 望东门时 `B05` 在左/天窗在右、`GB_01` 西望 `B01` 在右/`B04` 在左、`GB_04` 北望西高台在左/`②` 井在右，与 `L1_01_v2 / L1_02_v2` 100% 同向！
2. **`GB-02`（P1 · 默认无编辑器遮挡 + 缩小 3D 标签）**：`SteelboneV3GreyboxSandboxApp.js` 启动时默认不挂载 `FTEditor` 与 `FT Statistics`（仅按 `[F1]/[F2]` 或 `?ftEditor=1` 懒挂载），实录 MP4 拥有 `>95%` 洁净无遮挡白模视口；`createGreyboxLabelSprite` 启用 `depthTest: true` 并将地下标签缩至 `2.0 × 0.38m`，彻底消除穿墙糊屏。
3. **`GB-03`（P1 · `B05` 梯让门洞 / 南缓坡贴地 / 双桥正交）**：`B05` 西铁梯迁至西墙南实墙段（`localZ=-2.35`，完全让开 `[-1.1,+1.1]` 西门洞）；南缓坡重构为 6 级平底贴地阶坡平稳衔接 `y=0 -> +0.8m` 台面；西/东双木简桥护栏随桥角精确旋转并正交稳跨微曲排洪沟两岸。
4. **`GB-04`（P2 · `U4` 天窗开放光柱 + 铁栅轮廓）**：`U4` 光锥采用 `CylinderGeometry(2.05, 3.05, 5.8, 16, 1, true)` 精确止于顶板 `y=-2.2m`，顶部加冷蓝天光背板与 `4.5×4.5m` 横竖粗铁栅条，`GB_05` 仰望天窗透亮锐利零深灰圆饼。
5. **全门禁与复检**：4 模块行数 `276L / 372L / 411L / 416L`（全部 `<= 420L / 0 空 catch`）、`npm test` **144/144 PASS**（新增 `TC-GBV3-04` 3D 叉积手性断言）、`gate` **0 违规（657 文件 / 0 旧薄壳）**、`dist-web/` `bundle` **PASS（440 文件，`startGreyboxV3.bat` & `editor/` 均为 `0 B`）**、全 6 图 `maxDc = 23 <= 40`、`01_greybox_v3_walkthrough_10min_pace.mp4`（`0.75 MB <= 12 MB`）与 3×2 总览板及联络图全部 `read_file` 亲眼复检 PASS，`consoleErrors=0 / pageErrors=0 / ENG_DIRTY=0 / CT_DIRTY=0`。

---

## 评价

- **S（优势）**: 显式 `planToWorldZ(z) = 104 - z` + 叉积单测 `TC-GBV3-04` 从数学底层彻底根治右手系手性镜像，重出 6 张 `1600×900` 无 HUD 原图、3×2 总览板与洁净 0.75 MB 跑图 MP4 全部 100% 像素级自洽，可直接喂给 L3 覆绘。
- **W（不足）**: `W1` 漫游中主角若同时切 `F1` 展开编辑器后再切 `[1~6]` 机位，仍需按 `[H]` 触发纯净无 HUD 态（设计上为方便编辑态查看属性）。
- **O（机会）**: `TC-GBV3-04` 的 3D 相机基向量叉积手性测试范式可复用到后续全部新地图白模，永久杜绝左右镜像回归。
- **T（威胁）**: 后续给 v3 正式场景接入外部 GLB 资产时，须继续沿用 `planToWorldZ(z)` 与 `planRotDegToWorldRotY(rotDeg)` 单一坐标换算入口，严禁混用未翻转的原始平面 `planZ`。
