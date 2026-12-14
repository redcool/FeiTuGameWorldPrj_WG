# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-14 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.2.8.3` 决策 #65 遗留未决全清版**：补齐 Batch 3 `E-06` 单 `AudioContext` 空间音频/4 区混响 + `E-11` `AssetManager` 去重与 6 命名空间 I18n + `FtProfiler` 与 HUD DC 100% 合一 + 历史工单状态卫生全清 + `80/80 PASS` + **`0 P0 / 0 P1 / 0 P2`** 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.2.8.3` 决策 #65 遗留未决全清与历史工单状态 0 漂移卫生同步**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 已封版待命（`v0.2.8.3`） | 已验收单口发布 `FeiTuGameWorld v0.2.8.3`（`Dev 005` 90分 / `QA 006` 90分 + 历史工单状态 0 残留卫生同步，`0 P0/0 P1/0 P2` 决策 #65 全清收官） | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已归档（`20261213-006` 89分） | 已交付 `GameDesign/GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`（`GD-GW-POLISH-063`，`E-01~E-11` + `MINE-01~MINE-10`） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 已归档（`20261213-007` 90分） | 已交付 `ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`（`ART-GW-PROD-001`，真后效/地形水体/刀光顿帧/`PX-01~08`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.2.8.3` 已发布（`20261214-005` 90分） | 已全清 `E-06` 空间音频/4 区混响、`E-11` `AssetManager` 去重+6 命名空间 I18n、`FtProfiler` DC 合一（80/80 PASS），待命转入 `v0.3.0.0` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.2.8.3` 签发归档（`20261214-006` 90分） | 独立实机签发 `v0.2.8.3`（`FtProfiler DC 78===78 / 60===60`、4 区混响、`AssetManager 60→4` 去重、双模式 4 轮 `+0/+0`，`0 P0/0 P1/0 P2`） | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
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
| `T-GW-20261214-001` | `[DONE]`（**90分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 夜班 Round 2 Step C（**`v0.2.8.1`**）：同步 `FTEngine v0.3.4.0` + `FTCommonTools v0.0.1.42` + 拆除全部 7 类本地垫片原生验真（79/79 PASS，0 P0/0 P1/0 P2） |
| `T-GW-20261214-002` | `[DONE]`（**90分 ✅ Round 2 收敛签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #64 Round 2 签发终验：7/7 垫片 0 残留 + 4/4 原生实拍全过 + 79/79 + 4 轮 `+0/+0` + `0 P0/0 P1/0 P2` 彻底收敛，准予发布 `v0.2.8.1` |
| `T-GW-20261214-003` | `[DONE]`（**90分 ✅ R3 终审归档**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 夜班全员会诊 Round 3（`M-20261214-AUDIT-R3` · 纯 `.md` 零改码）：72/72 兼容、`0 P0/0 P1/0 P2` 真正收敛，赞成解 `R3-RPG-01` 后封版 |
| `T-GW-20261214-004` | `[DONE]`（**90分 ✅ 终验封版发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #64 夜班 Round 3 Step C 终验封版（**`v0.2.8.2`**）：轻量同步 `FTEngine v0.3.5.0`（`14c9503`）零业务改码 72/72 兼容、`79/79 PASS`、`0 P0/0 P1/0 P2` 单口封版 |
| `T-GW-20261214-005` | `[DONE]`（**90分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P1** | 决策 #65 遗留未决全清（**`v0.2.8.3`**）：补齐 Batch 3 空间音频混响(`E-06`) + `AssetManager`/I18n(`E-11`) + `FtProfiler` DC 口径合一（80/80 PASS） |
| `T-GW-20261214-006` | `[DONE]`（**90分 ✅ 独立签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P1** | 决策 #65 极速独立终验（**`v0.2.8.3`**）：80/80 PASS + `FtProfiler DC 78===78` + 4 区混响 + `AssetManager` 去重 + 双模式 4 轮 `+0/+0`（`0/0/0` 准予发布） |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
