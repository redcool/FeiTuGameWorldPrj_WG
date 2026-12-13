# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-13 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.2.8.0` 决策 #64 Round 1 Step C 全绿清零**：同步 `FTEngine v0.3.3.0` + `FTCommonTools v0.0.1.41` 0 漂移 + 真 GPU 后效/LUT/白河酸绿浅滩水波弹坑/刀光顿帧/SaveSystem/13 村民三层对话 + `10/10` 探雷 & `8/8` 像素红线全绿 + `78/78 PASS` 单口发布，并向中台回传 8 条 `R2-GW-01~08` 引擎反馈！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已升级记忆系统 v2.1（`_ACTIVE_MEMORY_VIEW.md`）并完成 `v0.2.8.0` 全绿收口**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已收口待命（`v0.2.8.0`） | 决策 #64 Round 1 Step C 圆满收官单口发布 `v0.2.8.0`（`009` 92分 / `010` 92分 / `011` 91分 / `012` 90分），已回传 8 条 `R2-GW-01~08` 引擎缺陷总表 | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已归档（`20261213-006` 89分） | 已交付 `GameDesign/GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`（`GD-GW-POLISH-063`，`E-01~E-11` + `MINE-01~MINE-10`） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已归档（`20261213-007` 90分） | 已交付 `ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`（`ART-GW-PROD-001`，真后效/地形水体/刀光顿帧/`PX-01~08`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 已验收发布（`20261213-011` 91分） | `v0.2.8.0` 同步 `FTEngine v0.3.3.0` + 钢骨村/村外正式见玩家级实装 + 清零 `SP-29/30/31`（78/78 PASS，实战挖出 6 条上游反馈） | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ R2 清零放行（`20261213-012` 90分） | `v0.2.8.0` 10/10 探雷 + 8/8 像素红线全绿清零（0 P0 / 0 P1 / 0 P2，4 轮显存 `+0/+0`，汇齐 8 条 `R2-GW-01~08`） | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261211-006` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 圆桌评审 `M-20261211-001`：测试压测视角评审 `DESIGN-ENG-ARCH-2.0`（`__ftProfiler` 6 组契约 + 5 组高危回归门禁 + R4 无头/真机双轨压测红线） |
| `T-GW-20261212-001` | `[DONE]`（**89分 ✅ 已归档推送**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 圆桌评审 `M-20261212-001`：动作版艺术/TA 视角评审 Phase I 渲染全案与 3D SDF 文字（`ASTC 4×4<=2`、Detail `8~16m`、`SimpleBloom 1.20`+`GTTone` 室内保亮、T1~T3 优先级与 2D/3D 文字边界） |
| `T-GW-20261212-002` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 圆桌评审 `M-20261212-001`：测试门禁视角评审 Phase I（`passTextureUnits<=16` 分 Pass 账本、`DRS 0.75×` 右/底 4px 防黑边、`512² R8` SDF 满槽压测+`2m/30m/70°` 实拍与 SSPR/IBL 分口验证） |
| `T-GW-20261212-003` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 圆桌会议 `M-20261212-002`：研发视角评审 Phase I 后演进与 `v0.1.9.0` 接入（31 处旧路径实查、投方案 A `world/camera/` + `SoulsCameraRig`、4 项 AI Gizmo、先切 `v2` 后归档薄壳、WASM 热点排序） |
| `T-GW-20261212-004` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 圆桌会议 `M-20261212-002`：测试视角制定轨道 B 5 分钟真机清单（WebGPU vs WebGL2 / 三端 FPS / DRS）、`v0.1.9.0` 防回归门禁、AI Gizmos 0 KB 与 WASM/JS 确定性降级口径 |
| `T-GW-20261212-005` | `[DONE]`（**89分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #57 Phase J-1：**`v0.2.6.0`** `sync-ft-engine v2` 升 `FTEngine v0.1.9.1` + 31 旧路径清零 + Phase I/1-DC 3D SDF + Stage R3B AI + `__ftProfiler` v2 + 原生 `FTEditor v0.1.0.0` |
| `T-GW-20261212-006` | `[DONE]`（**90分 ✅ 首轮清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #57 Phase J-1 终验：12 帧实拍 6/6 硬门禁首轮全绿清零（0 旧路径/16 槽/DRS 0.75× 零黑边/3D SDF 70° 锐利/DC 70/4 轮显存 `+0/+0`），准予单口发布 `v0.2.6.0` |
| `T-GW-20261213-001` | `[DONE]`（**93分 ✅ 深度找茬突破**） | `PM` → `QA_FeiTuGameWorld` | **P0** | 决策 #59 周一试玩前纯玩家 20 帧 8 维深度找茬：0 P0 + 5 高体感 P1（`PMD-01~05` B03 飞字/B04 重影/翻滚坐地+砍刀横腿/罗盘压字/公路左黑块）+ 3 P2（`PMD-06~08`） |
| `T-GW-20261213-002` | `[DONE]`（**91分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #59 周一试玩精品版 `v0.2.6.1`：一次清零 `PMD-01~07` + 同步纯净 `FTEngine v0.2.0.0`（247 文件），68/68 PASS / `sync --check` 0 漂移 / `gate` 0 违规 |
| `T-GW-20261213-003` | `[DONE]`（**90分 ✅ R2 全绿放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #59 R2 同位清零复测：8/8 销号 `PMD-01~08` + 68/68 单测 + `FTEngine v0.2.0.0` 0 漂移 + 双模式 4 轮显存 `+0/+0`，准予单口发布 `v0.2.6.1` |
| `T-GW-20261213-004` | `[DONE]`（**90分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #60 Wave 2：**`v0.2.7.0`** 同步 `FTEngine v0.2.0.1` + 原生 360° 前肩滚/砍刀/B02 + L3 `SoulsCameraRig` + 0 KB `AiDebugGizmosOverlay`（72/72 PASS） |
| `T-GW-20261213-005` | `[DONE]`（**90分 ✅ 首轮清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #60 Wave 2 终验：`v0.2.7.0` 6/6 硬门禁 11 帧首轮全绿清零（0 P0 / 0 P1 / 0 P2，4 轮显存 `+0/+0`），准予单口发布 `v0.2.7.0` |
| `T-GW-20261213-006` | `[DONE]`（**89分 ✅ 已归档推送**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #63 Stage 1（纯文档零改码）：`GD-GW-POLISH-063` 钢骨村 13 村民三层对话 + 村外 4 象限 + `E-01~E-11` 引擎榨干表 + `MINE-01~MINE-10` 探雷清单 |
| `T-GW-20261213-007` | `[DONE]`（**90分 ✅ 已归档推送**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #63 Stage 1（纯文档零改码）：`ART-GW-PROD-001` 实拍 5 瑕疵根治 + 真 GPU 后效/LUT/地形水体/刀光顿帧调参 + `PX-01~PX-08` 像素红线 |
| `T-GW-20261213-008` | `[DONE]`（**92分 ✅ 源码踩雷突破**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 夜班全员会诊 Round 1（`M-20261213-AUDIT-R1` · 纯 `.md` 零改码）：`FTEngine v0.3.1.0` 52/52 兼容核验 + 实锤 4 P0 / 6 P1 / 2 P2 真雷已推档回传 |
| `T-GW-20261213-009` | `[DONE]`（**92分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 夜班 Round 1 Step C（**`v0.2.8.0`**）：同步 `FTEngine v0.3.3.0` + 实装全套后效/水体/刀光/存档（77/77 PASS，实锤 `[P0] R2-GW-01` 等 5 条反馈） |
| `T-GW-20261213-010` | `[DONE]`（**92分 ✅ R1 拦截真缺陷**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #64 R1 终验：9/10 探雷全绿 + 查清返村 `DC 157` 滞回根因 + 实锤 P1 `SP-29`（白河浅滩水体埋地+弹坑失效）与 Round 2 引擎清单扩至 7 条 |
| `T-GW-20261213-011` | `[DONE]`（**91分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 极速热修：一次清零 `SP-29`（白河酸绿浅滩+涉水波纹+凹陷弹坑）与 `SP-30/31`（返村 DC77+竖屏扫键，78/78 PASS，新捕 `R2-GW-08`） |
| `T-GW-20261213-012` | `[DONE]`（**90分 ✅ R2 清零放行**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #64 R2 极速清零：4 张同位图销号 `SP-29/30/31` + 10/10 探雷 8/8 红线全绿 + 78/78 + 4 轮 `+0/+0` + 8 条 `R2-GW-01~08`，准予单口发布 `v0.2.8.0` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
