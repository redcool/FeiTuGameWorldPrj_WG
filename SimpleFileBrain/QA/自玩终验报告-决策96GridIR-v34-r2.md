# 决策 #96 战线 3C：钢骨村 v3.4 FTSceneGridIR R2 极速同位清零报告

- **工单编号**：`T-GW-20261219-017`（回执：`R-GW-20261219-017` · 接续 R1 `T-GW-20261219-015`）
- **复测角色**：`QA_FeiTuGameWorld`（**0 改源码 / 0 触碰中台 / 0 触碰人类 Chrome / 0 残留进程 / 0 自行 Git**）
- **终验裁决**：**✅ 全绿清零 PASS（`GRID-01` 铁证销号 · `0 P0 / 0 P1` · 自评 `95/100` 按 85 分基准 · 正式放行单口提交推送并呈人类主理人双击 `startGridIrV4.bat` 亲测！）**

## 一、`GRID-01` 同位销号与全门禁复核表

| 核验项 | R2 实测铁证 | 结论 |
|---|---|---|
| **151 壳非零体积 + 真 `raycast`** | `totalShells=151, nonZeroShells=151`；从 `(-0.15, 1.38, -18.5)` 向 `-X` 发射 `PhysicsWorld.raycast` 真实命中 **`cam_b01_wall_east` (`distance = 0.57 m`)** | **✅ PASS** |
| **`B01` 贴墙 360° 12 角防穿镜** | 同位 `(-0.15, 0, -18.5)` 12 角全部 **`crossedWall=false / segmentBlocked=false / clipCount===0`**，`wallMaxX = -0.72`、全 12 角 **`minCamX = -0.43 >= -0.74`**（`deg=90°` 由 R1 穿墙 `-4.66` 收回墙外 **`-0.42`**）；高清审图 `tmp/qa-grid-ir-v4-r2/01_r2_grid01_b01_wall_360_fixed.png`（`0°/90°/180°` 三拼）确认 **`deg=90°` 彻底告别深灰墙盲视**，清晰直视广场与 `B05` 哨塔且无衣领糊屏 | **✅ PASS（销号 `GRID-01`）** |
| **`stepCompanion()` + 性能/报错** | `stepCompanion(1.5)` 对象参数正常无报错并切至 `WAIT_FOR_PLAYER`；地上 **`DC=25 <= 85`**、地下 **`DC=12 <= 45`**、**`VRAM=46.51 MB <= 115 MB`**、`0` Console/`0` Page/`0` HTTP 报错 | **✅ PASS** |
| **全量自动化 + 发包 `0 B` 剥离** | `npm test` **`149/149 PASS`（8.53s）**（含新增 `raycast`+360° 回归）；`gate --forbid-vendor-copy` **0 违规（705 文件）/ 0 旧薄壳（76 文件）**；`build-release` + `ReleaseBundleAuditor` **`passed:true, issues:[]`**（394 文件 / 178 引用），新包与 `dist-web/` 中 `start*.bat & editor/` 均严格 **`=== 0 B`** | **✅ PASS** |

## 二、SWOT 自省

- **S（优势）**：2 分钟内以隔离 Chromium 完成 `GRID-01` 同位 12 角实拍、151 壳真 `raycast` 实证与全量门禁复核，高效形成 R1 拦险→热修→R2 清零闭环。
- **W（不足）**：R2 聚焦 `GRID-01` 同位清零，未重复录制新 MP4（已沿用 R1 过关的 0.42 MB H.264 实录与 R2 新三拼图联合归档）。
- **O（机会）**：`v3.4 FTSceneGridIR` 5/5 硬门禁全面清零，已具备推仓并交人类双击 `startGridIrV4.bat` 亲测验收的标杆品质。
- **T（威胁）**：后续若在其它沙盒（如 `v3.2/v3.3`）继续复用 `PhysicsWorld`，仍需确保统一传 `{x,y,z}` 对象避免同类静默归零。
