# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-17 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.4.0.0` 决策 #81 轻 3A 拂晓体验版**：主角林川 `hero_linchuan.glb`（1024 面精细脸部 + 50 骨蒙皮哑光红披风）+ `weapon_linchuan_machete.glb` 半熔砍刀 + Batch 2 三正典 NPC（陈姐/罗拓/冯老伯东村口停巡逻守望）全员换装；零拷贝全装接入 `FTEngine v0.5.9.0` UE5 标杆相机/运动/动画四件套（默认 `souls_weighty` `0ms` 热切 `tactical_lyra` + `SaveSystem` 持久化 + 5 态 `CameraMode` + 25cm 台阶抗抖 + 仅主角斜坡非零 Foot IK / 群怪 `0` CPU IK + `FeelTuningInspectorPanel` 离线 `0 B` 剥离）；残阳低角废土 + 龟裂焦土 PBR 地表 + 1-DC 真 GLB 暖枯草与铁笼灯 + 20m 地下室电影级重塑（零粉色块/零硬件加色、`avgLuma=0.2793`、四柱钢箍/工字梁/排水格栅/巨鼠炽烈猩红双目 + 1-DC 战术危险环）；打击感六件套 + 8 类单 `AudioContext` 音效 + B05 提前砍刀/B02 淬刃；超级合批压降全端至 **PC `32~64 DC / 57.8~92.8 MB VRAM`、Pad `47 DC`、Mobile `42 DC`**，三视口全对偶 `0 px²` 重叠、`110/110 PASS`、`gate` 526 文件 0 违规、离线包 `0-404`、QA R1+R2 签发 **`0 P0 / 0 P1`** 并联名推荐 **`FTEngine v0.5.9.0` + `FTCommonTools v0.1.5.2` 晋升 `[BATTLE_TESTED]`** 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.4.0.0` 决策 #81 轻 3A 拂晓体验版全绿发布，恭候 `gamebox1` 晨间双击 `startGame.bat` 亲测！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.4.0.0` 已发布待命 | 完成 `ad_d8625bc7` 4 单闭环（90/94/94/92），单口发布轻 3A 体验版 `v0.4.0.0` 并联名推荐双底座 `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #81 总案归档（`20261216-007` 90分） | 交付 `GD-GW-LIGHT3A-081`（UE5 双预设/打击感六件套/10分钟精修/60+FPS 预算）+ 2 支仓外英文 T2VA H3 标杆 JSON | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #81 规格归档（`20261216-008` 91分） | 交付 `ART-GW-LIGHT3A-081`（残阳废土光影/4-Splat 去灰盒/32-DC 铁梯与套件合批 `DC<=75/55`/地下室改造/林川换装） | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.4.0.0` 已发布待命 | `009`(90分) + 热修 `002`(94分) 落地林川换装/UE5 四件套/真焦土暖枯草/地下室电影光比/超级合批（PC `32~64 DC`、`110/110 PASS`） | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ R2 清零签发待命（`20261217-003` 92分） | R1(94分) 反护短锁定 `SP-43~47` → R2(92分) 10 机位+7 图铁证销号放行 `v0.4.0.0` 并确认双底座 `[BATTLE_TESTED]` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261215-007` | `[DONE]`（**93分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 R1 全链路实玩终验：门禁 #2/#3 全绿且支持 `FTEngine v0.5.5.0` `[BATTLE_TESTED]`，实锤 `SP-35/36/37` 3 项本仓 P1 |
| `T-GW-20261215-008` | `[DONE]`（**92分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.1.0` 极速热修：一次清零 `SP-35`(B04 0 蟑螂) / `SP-36`(纯人类文案) / `SP-37`(下梯零遮挡) + `SP-38`(徒手隐双械)，`100/100 PASS` |
| `T-GW-20261215-009` | `[DONE]`（**91分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #73 `v0.3.1.0` 极速 R2 同位 4 图清零签发：`SP-35~38` 4/4 销号 + `100/100` & 闭包包 PASS，`0 P0 / 0 P1` 准予单口发布 |
| `T-GW-20261216-001` | `[DONE]`（**91分 ✅ 圆桌归档回传**） | `PM` → `Dev_FeiTuGameWorld` | **P1** | 圆桌 **`M-20261216-TOUCH-SINGLE-BTN`（纯 `.md` 零改码）**：实证单主钮零灰区三态、主钮快划翻滚、巨鼠 5 招格挡分级与 L0 锁存契约 |
| `T-GW-20261216-002` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #77 Wave 3（**`v0.3.2.0`**）：实装 `FTEngine v0.5.7.0` 废土科幻极简单主钮触屏 UI + `v1.2` 全量键位 + 自动防御/跳跃/草丛潜行（`104/104 PASS`） |
| `T-GW-20261216-003` | `[DONE]`（**90分 ✅ 已随版推档**） | `PM` → `Art_FeiTuGameWorld` | **P1** | 决策 #78 Batch 2：主角林川(`hero_linchuan`)与陈姐(`npc_chenjie`) `#12161B` 四视图定妆 + 8 单向图 + 2 H3 转盘包（0 二进制进 Git） |
| `T-GW-20261216-004` | `[DONE]`（**93分 ✅ R1 实锤 2 CSS P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #77 R1 三视口终验：门禁 #2/#3 全绿且 100% 支持中台双底座 `[BATTLE_TESTED]`，DOM 像素级实锤 `SP-41/42` 纯 CSS 叠压 |
| `T-GW-20261216-005` | `[DONE]`（**92分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.3.2.0` 3 分钟纯 CSS 极速热修：一次清零 `SP-41`(Pad 罗盘 `top:214px`) 与 `SP-42`(宽屏触屏让位+Boss 血条 `bottom:74px`)，`105/105 PASS` |
| `T-GW-20261216-006` | `[DONE]`（**91分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.3.2.0` 极速 R2 同位 3 图清零签发：`SP-41/42` 2/2 铁证销号（DOM 重叠 `=== 0 px²`）+ `105/105` & 离线包 PASS，放行发布 + 双底座 `[BATTLE_TESTED]` |
| `T-GW-20261216-007` | `[DONE]`（**90分 ✅ Wave 0 归档**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #81 Wave 0（纯 `.md`）：`GD-GW-LIGHT3A-081` 轻 3A 手感打击感/UE5 双预设/60+FPS 精修总案（114L）+ 2 支仓外 H3 标杆 JSON |
| `T-GW-20261216-008` | `[DONE]`（**91分 ✅ Wave 0 归档**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #81 Wave 0（纯 `.md`）：`ART-GW-LIGHT3A-081` 残阳废土光影/4-Splat 去灰盒/DC 砍半(`<=75/55`)/20m 地下室电影级改造与林川换装规格（118L） |
| `T-GW-20261216-009` | `[DONE]`（**90分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #81 Wave 2（**`v0.4.0.0`**）：林川+Batch2 换装 / `FTEngine v0.5.9.0` UE5 手感四件套 / 残阳与地下室重塑 / 打击感六件套 / 超级合批（`109/109 PASS`） |
| `T-GW-20261217-001` | `[DONE]`（**94分 ✅ R1 实锤 5 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #81 `v0.4.0.0` R1 终验：13 帧实拍实锤 `SP-43~47` 5 项本仓 P1，同时 100% 支持中台 `v0.5.9.0 / v0.1.5.2` `[BATTLE_TESTED]` |
| `T-GW-20261217-002` | `[DONE]`（**94分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.4.0.0` 定向热修：一次清零 `SP-43~47` & `SP-49`（焦土地表/暖枯草铁笼灯、`DC 30~73`、`VRAM 78~90MB`、`Luma 0.28`、红目、`0px²`、FootIK，`110/110`） |
| `T-GW-20261217-003` | `[DONE]`（**92分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.0.0` 极速 R2 同位 7 图清零签发：`SP-43~47` 5/5 销号（PC `32~64 DC / 57.8~92.8MB`、Pad `47`、Mobile `42`、`0px²`、`110/110`），放行发布 + 双底座 `[BATTLE_TESTED]` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
