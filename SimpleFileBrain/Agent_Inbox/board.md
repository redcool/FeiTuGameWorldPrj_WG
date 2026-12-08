# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-09 · 对应代码仓：`../../`（当前已验收发布版本 **`v0.2.2.0`**，决策 #34 MVP 持续推进 + R2 零遗留清零版单口推送至 `origin/main`）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档、6 份历史工单、7 份策划案与 4 份 QA 报告；圆满完成首航（`v0.2.1.0`）、决策 #33 自玩清零（`v0.2.1.1`）与决策 #34 MVP 推进（`v0.2.2.0`，`0 P0 + 0 高体感 P1 + 0 P2 遗留`，`ad_59f7c3fa` `GOAL_SATISFIED`）**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已收官待命（`v0.2.2.0` 发布） | 决策 #34 全 4 单高分闭环（`96/97/98/98`），单口推送 `v0.2.2.0` 并向上申请 `v0.2.3.0` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已验收（`003` 97分） | 已交付 `GameDesign/GW_MVP持续完善规划与迭代拆单清单.md`（`GD-GW-MVP-001`，19 条拆单） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已验收（`004` 95分） | 已交付 `ArtDirection/GW_MVP视觉UI与特效打磨清单.md`（`ART-GW-MVP-001`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 已验收发布（`v0.2.2.0`） | 完成 `FTEngine v0.0.1.9` + 4 件 Forma + `SP-13~23` 全清（44/44 PASS / gate 0 违规），待命 `v0.2.3.0` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ 已验收清零（`20261209-003` 98分） | `v0.2.2.0` R2 同位帧全销号（`0 P0 + 0 高体感 P1 + 0 P2 遗留`），准予发版并待命 `v0.2.3.0` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261208-001` | `[DONE]`（**96分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #29 Phase 2：**`v0.2.1.0`** 魂系零眩晕滚轮防穿墙相机 + 角色腿部/武器/NPC 根治 + 翻滚防滑步/爬梯/下落 + 室内零闪烁保亮度 + QA 4 项 P0 止血（33/33 PASS / gate 0 违规） |
| `T-GW-20261208-002` | `[DONE]`（**96分 ✅**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 决策 #30：首轮连续截屏全维度体验体检（`v0.2.0.0` 19 帧目检 · 检出 11 P0 / 10 P1 / 5 P2，已验收通过） |
| `T-GW-20261208-003` | `[DONE]`（**97分 ✅**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #30：策划领航首单——制定 `FeiTuGameWorld` MVP 持续完善规划与 `v0.2.1→v0.3.0` 迭代拆单清单（`GD-GW-MVP-001`，已验收通过） |
| `T-GW-20261208-004` | `[DONE]`（**95分 ✅**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #30：艺术首单——输出 `FeiTuGameWorld` MVP 视觉、光照（进屋不降亮度）、UI 与特效打磨清单（`ART-GW-MVP-001`，已验收通过） |
| `T-GW-20261208-005` | `[DONE]`（**98分 ✅ 准予发版**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #29/#30 终验：`v0.2.1.0` 九项实机硬门禁（11/11 PASS）+ 上轮 4 项 P0 止血回归（4/4 销号）+ 双模式双视口连续截屏终验（19 帧全绿） |
| `T-GW-20261208-006` | `[DONE]`（**96分 ✅**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 决策 #33 自玩挑毛病第 1 轮：`v0.2.1.0` 23 帧 8 维找茬（检出 2 P0 + 10 高体感 P1 + 6 P2） |
| `T-GW-20261208-007` | `[DONE]`（**96分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #33 派修：**`v0.2.1.1`** 全量消杀 2 P0 + 10 高体感 P1（`SP-01 ~ SP-12`，39/39 PASS / gate 0 违规） |
| `T-GW-20261208-008` | `[DONE]`（**98分 ✅ 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #33 自玩挑毛病第 2 轮复测清零：`v0.2.1.1` 24 帧同位销号 `SP-01 ~ SP-12`（12/12）+ 补测 B04 暗门/死亡复活（2/2），达成 `0 P0 + 0 高体感 P1` 准予发版 |
| `T-GW-20261208-009` | `[DONE]`（**96分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #34：**`v0.2.2.0`** 同步 `FTEngine v0.0.1.9` + 4 件新烟火气 Forma + 清剿 `SP-13~SP-18`（43/43 PASS / gate 0 违规） |
| `T-GW-20261209-001` | `[DONE]`（**97分 ✅ 暂缓放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #34 R1 终验：`v0.2.2.0` 21 帧 8 维找茬（0 P0 + 3 高体感 P1 `SP-19~21` + 2 P2，核心特性全绿） |
| `T-GW-20261209-002` | `[DONE]`（**98分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #34 热修：`v0.2.2.0` 极速清零 `SP-19~23`（44/44 PASS / gate 0 违规 / 5 帧同位目检全过） |
| `T-GW-20261209-003` | `[DONE]`（**98分 ✅ 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #34 R2 极速清零：8 帧同位销号 `SP-19~23` + 补拍 B03 招牌 + 双模式双视口门禁全绿，达成 `0 P0 + 0 P1 + 0 P2` 准予发版 |
