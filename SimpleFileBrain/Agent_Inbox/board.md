# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-17 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.4.2.0` 决策 #86 Wave 2 纯工程升级版**：严格零改钢骨村场景美术与角色模型，全量零拷贝接入 `FTEngine v0.6.2.0 (d4ea3cc)` + `FTCommonTools v0.1.6.0 (7d4eebd)` 五大能力——① `FtTime` 多源暂停栈 + `ESC` 暂停 GPU `BoxBlur + Vignette`（`blurSize=2.34`）与 `FTEditor` 暂停严格 0 模糊豁免；② PC 默认 `PointerLock` 鼠标直控旋转 + 全局 `window` capture 禁浏览器原生右键 + Editor `<5px` 自定义右键菜单；③ 单画布 `EditorSceneCamera` + 双屏独立 `startEditor.bat`（`?editorWindow=1` 0 重复画布 LIVE 遥控与 `/api/editor/save-json` 4 闸拦截 `403`）+ Inspector `GameObject.components` 折叠卡 + AB 顶条 `top:44px` `0 px²` 重叠 + 离线包 `editor/ & startEditor.bat === 0 B`；④ 地下室 `±15°` 软视野走廊零内区旋转锁怪（`25/25` 帧、`DC 29(33) <= 40`、`VRAM 92.3MB`）；⑤ 室外多机位稳态 `DC 50~64 <= 75`、`120/120 PASS`、`gate` 571 文件 0 违规、双模 4 轮 `+0/+0`、离线包 `0-404`、`0 P0 / 0 P1` 单口发布！同步已呈报决策 #85 22 栋大聚落场景原画总览展板候人类终审！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.4.2.0` 决策 #86 Wave 2 纯工程升级版全绿发布，恭候 `gamebox1` 双击 `startGame.bat` / `startEditor.bat` 亲测并审定决策 #85 22 栋大聚落场景原画总览展板！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.4.2.0` 已发布待命 | 完成 `ad_c460b992` 决策 #86 Wave 2 双单首轮闭环（Dev 92 / QA 93），单口发布 `v0.4.2.0` 并联名推荐双底座 `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #84 规格归档（`20261217-006` 90分） | 交付 `GD-GW-SCENE-CONCEPT-084`（74L 纯 `.md`：西崖+三层高差/排洪沟/五材混排/`B01~B05` 异形斜顶/4 机位原画分镜与退稿红线） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #85 22 栋原画归档（`20261217-010` 94分） | 按正典基准精准重绘 `01_v2`（23 栋马蹄山坳鸟瞰）与 `02_v2`（主街层叠民居纵深）+ 新 4 合 1 终审展板（仓外）与 §5 合批拆解 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.4.2.0` 已发布待命（`20261217-011` 92分） | 纯工程全量接入 `v0.6.2.0 + v0.1.6.0`（FtTime/ESC 模糊/PointerLock 禁右键/单双屏 `startEditor.bat`/软视野走廊不旋转锁怪），`120/120` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.4.2.0` 签发待命（`20261217-012` 93分） | 5/5 硬门禁全绿 + 同源双窗联调 + 4 闸 403 拦截 + 室外稳态 `DC 50~64` + 9/9 高清图目检 PASS 首轮放行 `v0.4.2.0` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261216-007` | `[DONE]`（**90分 ✅ Wave 0 归档**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #81 Wave 0（纯 `.md`）：`GD-GW-LIGHT3A-081` 轻 3A 手感打击感/UE5 双预设/60+FPS 精修总案（114L）+ 2 支仓外 H3 标杆 JSON |
| `T-GW-20261216-008` | `[DONE]`（**91分 ✅ Wave 0 归档**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #81 Wave 0（纯 `.md`）：`ART-GW-LIGHT3A-081` 残阳废土光影/4-Splat 去灰盒/DC 砍半(`<=75/55`)/20m 地下室电影级改造与林川换装规格（118L） |
| `T-GW-20261216-009` | `[DONE]`（**90分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #81 Wave 2（**`v0.4.0.0`**）：林川+Batch2 换装 / `FTEngine v0.5.9.0` UE5 手感四件套 / 残阳与地下室重塑 / 打击感六件套 / 超级合批（`109/109 PASS`） |
| `T-GW-20261217-001` | `[DONE]`（**94分 ✅ R1 实锤 5 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #81 `v0.4.0.0` R1 终验：13 帧实拍实锤 `SP-43~47` 5 项本仓 P1，同时 100% 支持中台 `v0.5.9.0 / v0.1.5.2` `[BATTLE_TESTED]` |
| `T-GW-20261217-002` | `[DONE]`（**94分 ✅ 已发布**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.4.0.0` 定向热修：一次清零 `SP-43~47` & `SP-49`（焦土地表/暖枯草铁笼灯、`DC 30~73`、`VRAM 78~90MB`、`Luma 0.28`、红目、`0px²`、FootIK，`110/110`） |
| `T-GW-20261217-003` | `[DONE]`（**92分 ✅ R2 清零签发**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.0.0` 极速 R2 同位 7 图清零签发：`SP-43~47` 5/5 销号（PC `32~64 DC / 57.8~92.8MB`、Pad `47`、Mobile `42`、`0px²`、`110/110`），放行发布 + 双底座 `[BATTLE_TESTED]` |
| `T-GW-20261217-004` | `[DONE]`（**94分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #81 终极美学点睛（**`v0.4.0.1`**）：巨鼠锐利狭目 + 暗哑铸铁零过曝格栅 + 日晒沙砾/0-DC 混凝土外墙（`0` 新增 DC、`110/110 PASS`） |
| `T-GW-20261217-005` | `[DONE]`（**92分 ✅ 首轮签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.0.1` 极速 3+1 同位图复测签发：`grateOverexposedPct=0.00%`、沙灰砾石+模板墙、锐利狭目、双模 `+0/+0`、离线 `0-404`，放行发布 |
| `T-GW-20261217-006` | `[DONE]`（**90分 ✅ Wave 1 过审**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #84 战线 A1 Wave 1（纯 `.md` 零改码）：`GD-GW-SCENE-CONCEPT-084` 钢骨村三层立体山谷/异形斜顶建筑与 4 机位商业原画规格（74L） |
| `T-GW-20261217-007` | `[DONE]`（**93分 ✅ 5/5 图目检惊艳 PASS**） | `PM_Ops_FeiTuGameWorld` → `Art_FeiTuGameWorld` | **P0** | 决策 #84 战线 A1 Wave 2（零改码）：4 张 `1600×900` 商业级硬切面 Lowpoly 钢骨村场景原画 + `1920×1080` 4 合 1 中文总览展板（仓外）与 `58L` 拆解 `.md`，呈人类审定 |
| `T-GW-20261217-008` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #84 战线 B（**`v0.4.1.0`** 纯工程零改场景美术）：全装接入 `FTEngine v0.6.1.0`（Unity 编辑器/FT_PBR 墙角/多子网格 VAT/0 抽搐 0 慢转/0 自动旋+地门顶物理碰撞+老头环锁怪），`115/115 PASS` |
| `T-GW-20261217-009` | `[DONE]`（**93分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.1.0` 动态 60 帧 6/6 硬门禁全绿签发（0 插地/0 钻顶/0 抽搐/0 慢转/3D 点选/AB 对齐/老头环安全框/`0 B` 离线包），放行发布 + 支持 `v0.6.1.0` `[BATTLE_TESTED]` |
| `T-GW-20261217-010` | `[DONE]`（**94分 ✅ 22 栋大聚落重绘 PASS**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #85（严格零改码稳守 `v0.4.1.0`）：精准重绘 `01_v2`（23 栋马蹄山坳+撤水塔+老井大灶+17 乱石坟）与 `02_v2`（主街层叠民居）+ 新 4 合 1 展板呈人类终审 |
| `T-GW-20261217-011` | `[DONE]`（**92分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #86 Wave 2（**`v0.4.2.0`** 纯工程零改场景美术）：全量接入 `v0.6.2.0 + v0.1.6.0`（FtTime/ESC 模糊/PointerLock 禁右键/单双屏 `startEditor.bat`/±15° 软走廊锁怪），`120/120 PASS` |
| `T-GW-20261217-012` | `[DONE]`（**93分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.2.0` 5/5 硬门禁全绿签发（ESC 模糊 vs Editor 0 模糊/双窗联调与 4 闸 403/±15° 软走廊/室外 `DC 50~64`/`0 B` 剥离），放行发布 + 双底座 `[BATTLE_TESTED]` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
