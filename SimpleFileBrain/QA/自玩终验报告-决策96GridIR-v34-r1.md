# 决策 #96 战线 3C：钢骨村 v3.4 FTSceneGridIR 敏捷独立复测终验报告（R1）

- **工单编号**：`T-GW-20261219-015`（回执：`R-GW-20261219-015` · Tier B 敏捷直出）
- **复测角色**：`QA_FeiTuGameWorld`（**0 改源码 / 0 触碰中台 / 0 触碰人类 Chrome / 0 残留进程 / 0 自行 Git**）
- **终验裁决**：**⏸ `HOLD` 暂缓放行（自评 `96/100` 按 85 分基准 · 审图穿透探针盲区实锤 1 项门禁 #1 阻断 P0/P1 `GRID-01`，其余门禁 #2/#3/#4/#5 全部全绿 PASS；2 分钟极速热修即可 R2 清零发版！）**

## 一、阻断缺陷铁证与 2 分钟根治方案

- **`[P0/阻断] GRID-01`（`B01` 贴墙 151 个防穿墙壳 100% 退化为零体积原点，转镜穿墙致 90% 全屏灰墙盲视）**：
  - **实拍铁证**：`tmp/qa-grid-ir-v4-r1/02_b01_wall_360_anticlip.png` 中格（`deg = 90°`，`(-0.15, 0, -18.5)` 贴 `B01` 东外墙向西转镜）**90% 画面被深灰墙体彻底盲视挡死、主角完全不可见**。
  - **精确根因**：`FTCommonTools/physics-core/CollisionShapes.js:72-78` `createAabbShape(minPos, maxPos)` 读取的是对象属性 `minPos.x / y / z`，而 `src/world/grid-ir-v4/SteelboneGridIrSandboxApp.js:120` 误传了数组 `createAabbShape(shell.min, shell.max)`，导致 `createAabbShape([-1.68,0,-21.84],[-0.72,4.045,-10.87])` 静默返回 `{"type":"aabb","min":{"x":0,"y":0,"z":0},"max":{"x":0,"y":0,"z":0}}`——**全部 151 个防穿墙壳退化为原点零体积点**，`PhysicsWorld.raycast/sphereCast` 全返 `null`！实测 `deg = 30°/60°/90°/120°/150°` 相机直接穿透 `b01_wall_east (x∈[-1.68,-0.72])` 钻进墙西内侧（`deg=90°` `cam.x = -4.66`），而 `SteelboneGridIrSandboxApp.js:304-316` `testB01Wall360AntiClip()` 仅查点是否落入 `[-1.68,-0.72]` 墙芯而未查线段穿墙，误报 `clipCount === 0`！
  - **2 分钟根治**：① `SteelboneGridIrSandboxApp.js:120` 改为 `createAabbShape({ x: shell.min[0], y: shell.min[1], z: shell.min[2] }, { x: shell.max[0], y: shell.max[1], z: shell.max[2] })`，并将 `cameraOptions.minDistance` 由 `1.5` 下调至 `0.35`（`(-0.15)` 距墙面 `-0.72` 仅 `0.57m`，弹簧臂须可收缩至 `<0.57m`）；② 同步升级 `testB01Wall360AntiClip()` 增加 `cp.x >= b01EastShell.max[0] - 0.02` 与 `raycast` 防穿线断言并入 `TC-GRID-IR-01`。
- **附记非阻断 `P2`（建议同轮顺手修）**：`SteelboneGridIrSandboxApp.js:357` 调试方法 `stepCompanion()` 误用位置参数 `companion.update(0.05, ...)`（主循环 L251 传对象正常）。

## 二、五大敏捷硬门禁验收表

| 门禁 | 实测关键指标与铁证 | 结论 |
|---|---|---|
| **#1 `B01` 贴墙 360° + 性能红线** | 单 JSON 校验 `validationOk=true`、林川 & 苏禾 V2.1 均已加载、`40` 实例/`21` GLB、`0` 404/`0` 报错；地上峰值 **`DC=35 <= 85`**、地下 **`DC=14 <= 45`**、峰值 **`VRAM=47.35 MB <= 115 MB`**；**但 `GRID-01` 致贴墙 `deg=30°~150°` 相机穿墙盲视** | **❌ HOLD (`GRID-01`)** |
| **#2 苏禾自主 AI + `[N]` 层 + SDF 双室溶洞** | 苏禾自主沿 A* 从 `x=20.5→14.31` 领路并自动触发 **`[WAIT_FOR_PLAYER]` 气泡**；实按 `[N]` 开关青色 `NavGrid` / 红色阻挡格 / 黄色 `coverNodes` / 绿色 A* 航线与右下角极简图例零重叠（顶视正交图清晰）；3D SDF 双室溶洞（`3,610` 顶 / `6,600` 面）实走从入口室 `(-7.5,-7.5,-15.5)` 经有机弯曲坑道直入 Boss 溶洞室 `(13.3,-7.5,-9.4)` 并可由单向捷径返地上，冷蓝天窗光柱/柱子/铁栅正常、0 卡死/0 漏黑空洞 | **✅ PASS** |
| **#3 `--no-commercial` + MP4** | 临时 `--no-commercial` 实测 `commercialLoadedCount=0, DC=17, VRAM=22.34 MB, 151 shells, 2 SDF meshes`，严格 **`0` 404 / `0` 报错**优雅回退；`ffmpeg` 实录 `tmp/qa-grid-ir-v4-r1/01_qa_grid_ir_v4_playtest.mp4`（`ffprobe`: `h264 / yuv420p / 1280×800 / 6fps / 20帧 / 3.33s / 439,232 B = 0.42 MB << 12 MB`）+ 4/4 图 100% `read_file` 审图 | **✅ PASS** |
| **#4 三版本零回归 + 发包 `0 B`** | `v0.5.2.0` (`DC 52 / 45.0 MB`)、`v3.2` (`DC 49`)、`v3.3` (`DC 68 / 32 GLB`) 三版本均 `gridIrUndefined=true` 且 **`0` 报错**；5 个 `start*.bat` 全纯 CRLF 无 BOM `0` 盘符；`build-release` + `ReleaseBundleAuditor` **`passed:true, issues:[]`**（394 文件），新包与 `dist-web/` `start*.bat & editor/ === 0 B`，纯静态 `127.0.0.1` + 真 `F1` 实测 `0-404` | **✅ PASS** |
| **#5 全量自动化** | `npm test` **`149/149 PASS`（8.39s）**（含 `TC-GRID-IR-01`）；`gate --forbid-vendor-copy` **0 违规（705 文件）/ 0 旧薄壳（76 文件）**；0 残留 QA 进程 | **✅ PASS** |

## 三、SWOT 自省

- **S（优势）**：不盲信脚本 `clipCount === 0`，坚持 `100% read_file` 高清审图一举揪出 `createAabbShape` 传数组致 151 个防穿墙壳集体退化为原点零体积点的隐蔽核心缺陷，并给出精确 `file:line` 根治方案。
- **W（不足）**：`caveWalk` 沿直线走入 Boss 室时撞到左侧柱子未自动微绕（但画面已证实已深入 Boss 室且弯曲坑道完全畅通）。
- **O（机会）**：`v3.4` 在 `35 DC / 14 DC / 47.35 MB` 极低预算下已做出惊艳的 3D SDF 有机溶洞、残阳 V2.1 双角色与自主同伴 AI；仅需 2 分钟修好 `GRID-01` 即成里程碑级精品。
- **T（威胁）**：后续同类 `PhysicsWorld.addStaticCollider` 接入点（含 `SteelboneV3GreyboxSandboxApp.js`）均应加单测校验 `aabb.size > 0` 与真实 `raycast` 命中，杜绝静默归零。
