# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-15 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.3.1.0` 决策 #73 钢骨村 10 分钟真 MVP 魂系箱庭 + `FTEngine v0.5.5.0` 全装拆垫片版**：按 `GD-GW-SOULS-MVP-072` 全闭环落地（东门锁死→暖光穿屋 `B05/B04/B02 单向捷径/B03/B01` 1024 面水密 `v3` 3 NPC→`20×20×5.8m` 宽阔地下室真 3D 28 骨巨鼠 Boss 5 招/撞柱/双锁点/75 处决→开东门远眺 719 剪影，全程纯人类单兵装备）+ 拆除 Phase M5 两处临时垫片、`src/main.js` 瘦身 `260L`、6 层防撞键、`0ms` 轻攻转蓄力、`ReleaseDevAndDocsAuditor` 离线包 `0-404`，`100/100 PASS` + `gate` 0 违规 + QA R1+R2 签发 **`0 P0 / 0 P1`** 并正式支持 **`FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`** 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.3.1.0` 决策 #73 钢骨村 10 分钟真 MVP 首版可试玩里程碑发布**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已发布待命（`v0.3.1.0`） | 已单口发布 **`FeiTuGameWorld v0.3.1.0`**（钢骨村 10 分钟真 MVP 首版可试玩）并向中台回报 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已归档推送（`20261215-002` 90分） | 已交付 `GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`（`GD-GW-SOULS-MVP-072`，四步倒推+20m 地下室巨鼠 5 招总纲） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已归档推送（`20261214-010` 90分） | 已交付首批 3 件套（猎头蜘蛛/周村长/高熵补给箱）`#12161B` 四视图定妆 + 12 张单向图 + H3 转盘包（`ART-GW-SOP3D-001`，待人类 10 秒审图移交 `AssetDev`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 已发布待命（`v0.3.1.0`） | 决策 #73 全装实作钢骨村 10 分钟真 MVP 箱庭 + `FTEngine v0.5.5.0` 拆垫片 + 一次清零 `SP-35~38`（`006` 91分 / `008` 92分，`100/100 PASS`） | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ 已签发待命（`v0.3.1.0`） | R1（`007` 93分）一镜到底实锤 `SP-35/36/37` + R2（`009` 91分）4/4 销号签发 `0 P0 / 0 P1` 与 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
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
| `T-GW-20261215-005 (圆桌)` | `[DONE]`（**90分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 圆桌 **`M-20261215-ANIM-INPUT-DOCS`（纯 `.md` 零改码）**：拍板 6 层无撞键上下文、`0ms` 轻攻双轨、`FTAT v2` 0 新增纹理槽与 P0 复合缓存键协同 |
| `T-GW-20261215-006 (决策#73)` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #73（**`v0.3.1.0`**）：钢骨村 10 分钟真 MVP 箱庭（20m 地下室真 3D 巨鼠 Boss + 1024 面 v3 3 NPC）+ `FTEngine v0.5.5.0` 全装拆垫片（`99/99 PASS`） |
| `T-GW-20261215-007` | `[DONE]`（**93分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 R1 全链路实玩终验：门禁 #2/#3 全绿且支持 `FTEngine v0.5.5.0` `[BATTLE_TESTED]`，实锤 `SP-35/36/37` 3 项本仓 P1 |
| `T-GW-20261215-008` | `[DONE]`（**92分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.1.0` 极速热修：一次清零 `SP-35`(B04 0 蟑螂) / `SP-36`(纯人类文案) / `SP-37`(下梯零遮挡) + `SP-38`(徒手隐双械)，`100/100 PASS` |
| `T-GW-20261215-009` | `[DONE]`（**91分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 `v0.3.1.0` 极速 R2 同位 4 图清零签发：`SP-35~38` 4/4 销号 + `100/100` & 闭包包 PASS，`0 P0 / 0 P1` 准予单口发布 |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
