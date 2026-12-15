# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-15 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.3.0.0` 决策 #70 Phase M5 三层零拷贝 + `FTEngine v0.5.3.0` 全家桶 + 决策 #72 钢骨村 10 分钟真 MVP 总纲版**：软归档退役 `vendor/FTEngine` & `vendor/FTCommonTools` 切 `@ft/engine/*` & `@ft/common/*` 零拷贝、`FT_PBR` 94 材质 `15/16` 槽 + 球体摄影机 v2.1 + GPU `AnimTexture` `20/0/11 OK` + `FT Statistics` 0 `'--'` + 离线闭包包 0-404、`95/95 PASS`、`gate --forbid-vendor-copy` 0 违规（842 文件）、QA R1+R2 签发 **`0 P0 / 0 P1`** 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.3.0.0`（决策 #70 Phase M5 + 决策 #72 总纲）三席协同闭环发布**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已发布待命（`v0.3.0.0`） | 已单口发布 **`FeiTuGameWorld v0.3.0.0`**（含 `GD-GW-SOULS-MVP-072` 总纲）并向中台回传 3 项实锤引擎缺陷，待命启动决策 #72 Wave 1 | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已归档推送（`20261215-002` 90分） | 已交付 `GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`（`GD-GW-SOULS-MVP-072`，四步倒推+20m 地下室巨鼠 5 招总纲） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已归档推送（`20261214-010` 90分） | 已交付首批 3 件套（猎头蜘蛛/周村长/高熵补给箱）`#12161B` 四视图定妆 + 12 张单向图 + H3 转盘包（`ART-GW-SOP3D-001`，待人类 10 秒审图移交 `AssetDev`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 已发布待命（`v0.3.0.0`） | `v0.3.0.0` 零拷贝切仓 + `FTEngine v0.5.3.0` 全家桶上线 + `SP-32`/`SP-33` 一次清零（`003` 91分 / `005` 90分，`95/95 PASS`） | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ 已签发待命（`v0.3.0.0`） | R1（`004` 92分）实锤 `SP-32`/`SP-33` + R2（`006` 90分）铁证清零签发 `0 P0 / 0 P1`，准予发布 `v0.3.0.0` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261214-006` | `[DONE]`（**90分 ✅ 独立签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P1** | 决策 #65 极速独立终验（**`v0.2.8.3`**）：80/80 PASS + `FtProfiler DC 78===78` + 4 区混响 + `AssetManager` 去重 + 双模式 4 轮 `+0/+0`（`0/0/0` 准予发布） |
| `T-GW-20261214-007` | `[DONE]`（**90分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P1** | 决策 #66 前置圆桌 **`M-20261214-GRAPHICS-JOBS`（纯 `.md` 零改码）**：35 行精炼意见赞同 `PM #1~#6` + Wave 1~3 并提 5 项 `FTGraphics` 契约与 3 条 Worker 避坑 |
| `T-GW-20261214-008` | `[DONE]`（**92分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #67（**`v0.2.9.0`**）：人类 PC 试玩 13 项实机反馈全量修复（Editor+Unity Statistics / 屋顶常驻 / 64³ 云与远景高清 / NPC 0 残影 / 摄影机 4 项 / 魂系 Space+F 输入 / 真 71 骨机甲 GLB，85/85 PASS） |
| `T-GW-20261214-009` | `[DONE]`（**91分 ✅ 13/13 独立签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #67 独立实机终验（**`v0.2.9.0`**）：13/13 全绿 PASS + 11/11 实拍目检 + 71 骨机甲前向 `dot=0.9992` + 双模式 4 轮 `+0/+0`（`0 P0/0 P1` 准予发布） |
| `T-GW-20261214-010` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #68 Wave 2（阶段 1~2）：猎头蜘蛛/周村长/高熵补给箱 3 套 `#12161B` 四视图定妆 + 12 张单向图 + H3 转盘包（0 二进制进 Git） |
| `T-GW-20261214-011` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #68 Wave 2（**`v0.2.10.0`**）：同步 `FTEngine v0.4.3.0` 拆垫片 + `06` 正典 8 NPC 统一（补刘婶）+ 25 件 Synty 废土场景套件接入（89/89 PASS） |
| `T-GW-20261214-012` | `[DONE]`（**90分 ✅ 独立签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #68 Wave 2 独立实机终验（**`v0.2.10.0`**）：5/5 全绿 PASS + 89/89 + `v0.4.3.0` 0 漂移 + 25/25 套件 + 双模式 4 轮 `+0/+0`（`0/0/0` 准予发布） |
| `T-GW-20261214-013` | `[DONE]`（**91分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 圆桌 **`M-20261214-CAMERA-002`（纯 `.md` 零改码）**：实锤 `FtWorldPipelineBridge.js:820` 围栏 BLAS 偏差 + 25 件套件 6/19 碰撞分层 + 双模/`[Tab]`/`lockPoints[]` |
| `T-GW-20261214-014` | `[DONE]`（**90分 ✅ 圆桌归档回传**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 圆桌 **`M-20261214-CAMERA-002`（纯 `.md` 零改码）**：核定锁距/竖屏 `Y>=-0.55` 安全框 + 输出 8 条量化用例 `TC-CAM-01~08` 与 11 零 GC 标量遥测槽 |
| `T-GW-20261215-001` | `[DONE]`（**90分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 圆桌 **`M-20261215-ARCH3`（纯 `.md` 零改码）**：评审 `FTEngine 3.0` 总案与球体摄影机 v2.0（123 处零拷贝清单/`FT_PBR` 4 暗坑/三类骨架 VAT/机甲 `pivotHeight=2.25m`） |
| `T-GW-20261215-002` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #72（纯 `.md`）：`GD-GW-SOULS-MVP-072` 钢骨村 10 分钟真 MVP 魂系箱庭四步关卡总规划（0 盘符 / 0 旧称 / 20m 地下室巨鼠 5 招总纲） |
| `T-GW-20261215-003` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #70 Phase M5（**`v0.3.0.0`**）：软归档退役 `vendor/` 切三层零拷贝 + 实战磨练 `FTEngine v0.5.3.0`（94/94 PASS、`gate` 0 违规、实锤 3 项中台引擎缺陷） |
| `T-GW-20261215-004` | `[DONE]`（**92分 ✅ R1 实锤 2 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #70 Phase M5 R1 独立实机终验：核心架构/渲染/VAT/4 轮 `+0/+0`/商资 `390×844` 全绿，穿透盲区实锤 `SP-32`(F1 双触发)与 `SP-33`(离线包 404) |
| `T-GW-20261215-005` | `[DONE]`（**90分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.0.0` 极速热修：一次清零 `SP-32`（去重 `F1` 监听）与 `SP-33`（离线包注入 `__FT_RELEASE_BUNDLE__` 零 404）+ `95/95 PASS` |
| `T-GW-20261215-006` | `[DONE]`（**90分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.3.0.0` 极速 R2 同位复测清零签发：真键盘 `F1` 往返 + 离线包纯静态本地服 `0` 404 + `95/95` & `gate` 全绿，`0 P0 / 0 P1` 准予单口发布 |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
