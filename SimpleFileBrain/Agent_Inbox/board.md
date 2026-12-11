# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-11 · 对应代码仓：`../../`（当前已验收发布基线 **`v0.2.5.0`** 决策 #53 `FTEngine v0.0.1.32` 完全体 + `sync-ft-engine` + `FtWorldRenderPipeline`/32B BLAS 弹簧臂/IGN Dither + `FTEditor v2.0` 全绿清零单口发布 ✅）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已升级记忆系统 v2.1（`_ACTIVE_MEMORY_VIEW.md`）并完成 `v0.2.5.0` 全绿收口**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已收口发布（`v0.2.5.0`） | 决策 #53 `ad_6f6f5f26` 6/6 硬门禁全绿清零单口提推 `v0.2.5.0` 并发送 `GOAL_SATISFIED` 回传中台 | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已验收（`20261210-001` 97分） | 已交付 `GameDesign/PhaseF渲染路线评审意见-GW策划.md`（同意 F1→F3 + 3 项必采校准） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已验收（`004` 95分） | 已交付 `ArtDirection/GW_MVP视觉UI与特效打磨清单.md`（`ART-GW-MVP-001`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 已发布（`001` 89分 / `003` 90分） | 落地 `v0.2.5.0`（`sync-ft-engine` 21 模块 + `FtWorldRenderPipeline` + `FTEditor v2.0`）并极速清零 `SP-28/27`，待命 `v0.2.6.0` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ 已放行（`002` 92分 / `004` 90分） | R1 拦截 P0 `SP-28`+P1 `SP-27`，R2 3 分钟全绿销号 6/6 硬门禁与 4 轮显存 `+0/+0`，待命 `v0.2.6.0` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261208-008` | `[DONE]`（**98分 ✅ 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #33 自玩挑毛病第 2 轮复测清零：`v0.2.1.1` 24 帧同位销号 `SP-01 ~ SP-12`（12/12）+ 补测 B04 暗门/死亡复活（2/2），达成 `0 P0 + 0 高体感 P1` 准予发版 |
| `T-GW-20261208-009` | `[DONE]`（**96分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #34：**`v0.2.2.0`** 同步 `FTEngine v0.0.1.9` + 4 件新烟火气 Forma + 清剿 `SP-13~SP-18`（43/43 PASS / gate 0 违规） |
| `T-GW-20261209-001` | `[DONE]`（**97分 ✅ 暂缓放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #34 R1 终验：`v0.2.2.0` 21 帧 8 维找茬（0 P0 + 3 高体感 P1 `SP-19~21` + 2 P2，核心特性全绿） |
| `T-GW-20261209-002` | `[DONE]`（**98分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #34 热修：`v0.2.2.0` 极速清零 `SP-19~23`（44/44 PASS / gate 0 违规 / 5 帧同位目检全过） |
| `T-GW-20261209-003` | `[DONE]`（**98分 ✅ 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #34 R2 极速清零：8 帧同位销号 `SP-19~23` + 补拍 B03 招牌 + 双模式双视口门禁全绿，达成 `0 P0 + 0 P1 + 0 P2` 准予发版 |
| `T-GW-20261209-004` | `[DONE]`（**97分 ✅**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #38：输出《GW 东村口张远三人抵达与陈姐接应剧情演出策划案》（`GD-GW-STORY-001`，Schema v1.0 校验 PASS + B05 怪与搜刮箱校准规格） |
| `T-GW-20261209-005` | `[DONE]`（**96分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #38：**`v0.2.3.0`** 接入 `FTEditor` + `ai-kit` 寻路与 LOS + `story-runtime` + 根治人类 5 类实机反馈（49/49 PASS / gate 0 违规） |
| `T-GW-20261209-006` | `[DONE]`（**98分 ✅ 暂缓放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #38 R1 终验：`v0.2.3.0` 25 帧实拍 5/6 硬门禁 PASS，实锤 1 高体感 P1（`SP-24` 护送叠模/B04 堵门）+ 2 P2（`SP-25/26`） |
| `T-GW-20261209-007` | `[DONE]`（**99分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #38 热修：`v0.2.3.0` 极速清零 `SP-24/25/26`（50/50 PASS / gate 0 违规 / 护送全程 `>=0.947m` / B04 终态 `>=2.00m` 北门全畅通） |
| `T-GW-20261209-008` | `[DONE]`（**99分 ✅ 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #38 R2 极速清零：706 帧 rAF + 7 张同位图销号 `SP-24~26` + 6/6 硬门禁与双模式门禁全绿，达成 `0 P0 + 0 P1 + 0 P2` 准予发版 |
| `T-GW-20261209-009` | `[DONE]`（**97分 ✅**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #39：输出《动作版「钢骨村全貌」H3 标杆提示词与特色打磨方案》（`GD-GW-SB-H3-001`，3 支 H3 校验 PASS + 四面围合/13 村民/暖灯微尘/180° 罗盘规格） |
| `T-GW-20261209-010` | `[DONE]`（**98分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #39：**`v0.2.4.0`** 动作版特色钢骨村深度打磨（四面围合/180° 军用罗盘/13 村民+`world-overhead-ui` 名牌`?`/`!`/10 暖灯与单 DC 微尘，55/55 PASS / gate 0 违规） |
| `T-GW-20261209-011` | `[DONE]`（**98分 ✅ 首轮清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #39 终验：18 帧 + 706 帧 rAF 验证 5/5 新亮点 + 6/6 硬门禁零回归全绿（`0 P0 + 0 高体感 P1`），准予发版 |
| `T-GW-20261210-001` | `[DONE]`（**97分 ✅ 已归档推送**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #44 圆桌评审 `M-20261210-001`：动作版策划视角评审 Phase F 渲染路线（同意 F1→F3 + 正典 2.2~2.8m 勘误/防黏手涉水/`sampleFogDensity`） |
| `T-GW-20261210-002` | `[DONE]`（**98分 ✅ 已归档推送**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 决策 #44 圆桌评审 `M-20261210-001`：测试视角评审 Phase F（4 组 WebGL2 双档自动断言与目检门禁 + `R16F`/100m 漂移/`90m` 剪影 3 条高危防线） |
| `T-GW-20261211-001` | `[DONE]`（**89分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #53：**`v0.2.5.0`** 官方 `sync-ft-engine` 同步 `FTEngine v0.0.1.32`（21 模块 168 文件）+ `FtWorldRenderPipeline`/天空云/探针/32B BLAS 弹簧臂/IGN 屏门 Dither + `FTEditor v2.0` |
| `T-GW-20261211-002` | `[DONE]`（**92分 ✅ R1 拦截真缺陷**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #53 R1 终验：15 帧实拍 4/6 硬门禁硬核 PASS（4 轮显存 `+0/+0`），实锤 P0 `SP-28`（Agent 视口 `0px` 全黑+按钮蒸发）与 P1 `SP-27`（张远护送仍挂 `?`） |
| `T-GW-20261211-003` | `[DONE]`（**90分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #53 定向极速热修：一次清零 `SP-28`（Agent 全视口 `0.955` 1:1 像素 + 顶栏 `MutationObserver` 自愈）与 `SP-27`（`activeStoryId` 修复），62/62 PASS / gate 0 违规 |
| `T-GW-20261211-004` | `[DONE]`（**90分 ✅ R2 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #53 R2 极速清零：4 张同位图销号 `SP-28`/`SP-27` + 62/62 单测 + 双模式 4 轮 `smoke` 显存 `+0/+0` + 6/6 硬门禁全绿，准予单口发布 `v0.2.5.0` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
