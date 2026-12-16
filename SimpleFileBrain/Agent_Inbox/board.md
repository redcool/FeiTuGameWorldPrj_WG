# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-16 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.3.2.0` 决策 #77 Wave 3 + 决策 #78 Batch 2 双线全绿版**：彻底退役旧 6 钮触屏壳与 `setTimeout` 垫片，全装接入 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 废土科幻极简单主钮触屏 UI（PC 零误弹、`390×844` 单主钮+`STIM`+`EVADE`、`768×1024` Pad 强制双手、`OPTICS_SCOPE`/`UI_MODAL` 自动隐让、UE `input.*` 3 指令直连）+ `v1.2` 全量键位（`<0.35s` 喝药/`>=0.35s` 切药、`Z/C & ←/→` 切武不串移动）+ 巨鼠 Boss 5 招自动防白名单 + 自动跳跃/下落重击/钢骨村 5 处草丛 `0.30×` 潜行；同期交付 `Art Batch 2` 主角林川与陈姐 `#12161B` 四视图定妆+H3 转盘包（仓外 10 PNG + 2 JSON，0 二进制入仓）；`105/105 PASS` + `gate` 0 违规（500 文件）+ 离线包 `0-404` + QA R1+R2 签发 **`0 P0 / 0 P1`** 并正式联名推荐 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]`** 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.3.2.0` 决策 #77 Wave 3 + 决策 #78 Batch 2 全绿发布**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.3.2.0` 已发布待命 | 完成 `ad_737bb110` 5 单闭环（91/90/93/92/91），单口发布 `v0.3.2.0` + Art Batch 2 并联名推荐双底座 `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 已归档推送（`20261215-002` 90分） | 已交付 `GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`（`GD-GW-SOULS-MVP-072`，四步倒推+20m 地下室巨鼠 5 招总纲） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ Batch 2 已归档推送（`20261216-003` 90分） | 交付林川(`hero_linchuan`)与陈姐(`npc_chenjie`) `#12161B` 四视图定妆 + 8 张 `1024²` 单向图 + 2 份 H3 转盘包（全落仓外，待人类 10s 目检移交 `AssetDev`） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.3.2.0` 已发布待命 | `002`（91分）+ `005`（92分）全量落地废土科幻触屏 UI + `v1.2` 全量输入 + 自动防/跳/潜行并清零 `SP-41/42`（`105/105 PASS`） | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ R2 清零签发待命（`20261216-006` 91分） | R1（93分）实锤 `SP-41/42` → R2（91分）5 组 DOM 0 重叠+3/3 图销号放行 `v0.3.2.0` 并确认双底座 `[BATTLE_TESTED]` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261215-003` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #70 Phase M5（**`v0.3.0.0`**）：软归档退役 `vendor/` 切三层零拷贝 + 实战磨练 `FTEngine v0.5.3.0`（94/94 PASS、`gate` 0 违规、实锤 3 项中台引擎缺陷） |
| `T-GW-20261215-004` | `[DONE]`（**92分 ✅ R1 实锤 2 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #70 Phase M5 R1 独立实机终验：核心架构/渲染/VAT/4 轮 `+0/+0`/商资 `390×844` 全绿，穿透盲区实锤 `SP-32`(F1 双触发)与 `SP-33`(离线包 404) |
| `T-GW-20261215-005` | `[DONE]`（**90分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.0.0` 极速热修：一次清零 `SP-32`（去重 `F1` 监听）与 `SP-33`（离线包注入 `__FT_RELEASE_BUNDLE__` 零 404）+ `95/95 PASS` |
| `T-GW-20261215-006` | `[DONE]`（**90分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.3.0.0` 极速 R2 同位复测清零签发：真键盘 `F1` 往返 + 离线包纯静态本地服 `0` 404 + `95/95` & `gate` 全绿，`0 P0 / 0 P1` 准予单口发布 |
| `T-GW-20261215-005 (圆桌)` | `[DONE]`（**90分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 圆桌 **`M-20261215-ANIM-INPUT-DOCS`（纯 `.md` 零改码）**：拍板 6 层无撞键上下文、`0ms` 轻攻双轨、`FTAT v2` 0 新增纹理槽与 P0 复合缓存键协同 |
| `T-GW-20261215-006 (决策#73)` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #73（**`v0.3.1.0`**）：钢骨村 10 分钟真 MVP 箱庭（20m 地下室真 3D 巨鼠 Boss + 1024 面 v3 3 NPC）+ `FTEngine v0.5.5.0` 全装拆垫片（`99/99 PASS`） |
| `T-GW-20261215-007` | `[DONE]`（**93分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 R1 全链路实玩终验：门禁 #2/#3 全绿且支持 `FTEngine v0.5.5.0` `[BATTLE_TESTED]`，实锤 `SP-35/36/37` 3 项本仓 P1 |
| `T-GW-20261215-008` | `[DONE]`（**92分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.1.0` 极速热修：一次清零 `SP-35`(B04 0 蟑螂) / `SP-36`(纯人类文案) / `SP-37`(下梯零遮挡) + `SP-38`(徒手隐双械)，`100/100 PASS` |
| `T-GW-20261215-009` | `[DONE]`（**91分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 `v0.3.1.0` 极速 R2 同位 4 图清零签发：`SP-35~38` 4/4 销号 + `100/100` & 闭包包 PASS，`0 P0 / 0 P1` 准予单口发布 |
| `T-GW-20261216-001` | `[DONE]`（**91分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P1** | 圆桌 **`M-20261216-TOUCH-SINGLE-BTN`（纯 `.md` 零改码）**：实证单主钮零灰区三态、主钮快划翻滚、巨鼠 5 招格挡分级与 L0 锁存契约 |
| `T-GW-20261216-002` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #77 Wave 3（**`v0.3.2.0`**）：实装 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏 UI + `v1.2` 全量键位 + 自动防御/跳跃/草丛潜行（`104/104 PASS`） |
| `T-GW-20261216-003` | `[DONE]`（**90分 ✅ 已随版推档**） | `PM` → `Art_FeiTuGameWorld` | **P1** | 决策 #78 Batch 2：主角林川(`hero_linchuan`)与陈姐(`npc_chenjie`) `#12161B` 四视图定妆 + 8 单向图 + 2 H3 转盘包（0 二进制进 Git） |
| `T-GW-20261216-004` | `[DONE]`（**93分 ✅ R1 实锤 2 CSS P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #77 R1 三视口终验：门禁 #2/#3 全绿且 100% 支持中台双底座 `[BATTLE_TESTED]`，DOM 像素级实锤 `SP-41/42` 纯 CSS 叠压 |
| `T-GW-20261216-005` | `[DONE]`（**92分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.2.0` 3 分钟纯 CSS 极速热修：一次清零 `SP-41`(Pad 罗盘 `top:214px`) 与 `SP-42`(宽屏触屏让位+Boss 血条 `bottom:74px`)，`105/105 PASS` |
| `T-GW-20261216-006` | `[DONE]`（**91分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.3.2.0` 极速 R2 同位 3 图清零签发：`SP-41/42` 2/2 铁证销号（DOM 重叠 `=== 0 px²`）+ `105/105` & 离线包 PASS，放行发布 + 双底座 `[BATTLE_TESTED]` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
