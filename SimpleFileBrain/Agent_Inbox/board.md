# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-18 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.5.0.0` 决策 #88 夜班 Wave 2 压轴重磅·22 栋马蹄山坳商业大聚落 + 6 核心 NPC V2.1 全员换装 + 双 H.264 MP4 清零版**：全量零拷贝直挂 `FTEngine v0.6.3.0 (2843992)` + `FTCommonTools v0.1.6.0 (7d4eebd)` ——① 四端同源零 GC `240×200m` 马蹄山坳立体高度场 + 1-DC 4-Splat 去重复连续起伏地形；② 22 栋商业大聚落（内圈 `B01(+1.6m)/B02(+1.0m)/B05(+0.6m)` 随高程抬落 + 外圈 `H01~H17` 17 栋阶梯民居 4 `InstancedMesh` + 14 段马蹄断崖 + 1-DC 静态超合批：老石井/中央大灶双缕炊烟/排洪沟双木板桥/北坡 17 座低矮乱石坟含林烈坟/B05 车牌哨塔畅通梯子/正东围墙大门，彻底撤除高架水塔与「03 号掩体」可见旧文案）；③ 林川 + 周村长/季墨/苏禾/冯老伯/陈姐/罗拓 **7 角色 V2.1 金标准全明星**（6/6 正脸齐框 `512×512` 精头无缝脖子、`maxSpin=0`）；④ 进 `B01` 地下室整组隐藏地上层（`DC 30 <= 38 / VRAM 86.0 MB / 0.00%` 格栅过曝 / `0` 串门提示），全动线峰值 `VRAM 87.5 MB <= 95 MB`、常规室外 `DC 49~68 <= 75`、Pad `53` / Mobile `46`、四端 DOM `0 px²`、`Socket_Cape` 近墙 `0%` 红幕；⑤ `131/131 PASS`、`gate` 590 文件 0 违规、离线包 `editor/ & startEditor.bat === 0 B` 且纯静态 `0-404`、双模 4 轮 `+0/+0`、双支洁净 H.264 MP4 实录留证、`0 P0 / 0 P1` 单口发布！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.5.0.0` 决策 #88 夜班 Wave 2 22 栋商业大聚落版全绿清零发布，恭候 `gamebox1` 明早审看双 MP4 并双击 `startGame.bat` / `startEditor.bat` 亲测！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.5.0.0` 清零发布收官 | 决策 #88 夜班 Wave 2 四单高分闭环（92/94/94/94），单口推送 `v0.5.0.0` 并回传中台唤醒顶层 PM | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #88 工程蓝图归档（`20261217-015` 91分） | 交付 `GD-GW-STEELBONE-22B-088`（119L 纯 `.md`：`240×200m` 四端高程函数 / 22 栋+地标+NPC 精确坐标 / 13 套件 `PC 58~62 DC` 合批预算） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #85 22 栋原画归档（`20261217-010` 94分） | 按正典基准精准重绘 `01_v2`（23 栋马蹄山坳鸟瞰）与 `02_v2`（主街层叠民居纵深）+ 新 4 合 1 终审展板（仓外）与 §5 合批拆解 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.5.0.0` 已发布（`016` 92分 + `001` 94分） | 重构 22 栋马蹄山坳大聚落 + 6 核心 NPC V2.1 换装 + 零降质降显存 `-13.0 MB` 与清零 `SP-50/51/52`，`131/131 PASS` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.5.0.0` 双 MP4 清零签发（`017` 94分 + `002` 94分） | 隔离 Chromium 实录双支洁净 H.264 MP4 + 6/6 NPC 正脸齐框 + `SP-50/51/52` 3/3 铁证销号，0 P0/0 P1 放行发布 | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261217-005` | `[DONE]`（**92分 ✅ 首轮签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.0.1` 极速 3+1 同位图复测签发：`grateOverexposedPct=0.00%`、沙灰砾石+模板墙、锐利狭目、双模 `+0/+0`、离线 `0-404`，放行发布 |
| `T-GW-20261217-006` | `[DONE]`（**90分 ✅ Wave 1 过审**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #84 战线 A1 Wave 1（纯 `.md` 零改码）：`GD-GW-SCENE-CONCEPT-084` 钢骨村三层立体山谷/异形斜顶建筑与 4 机位商业原画规格（74L） |
| `T-GW-20261217-007` | `[DONE]`（**93分 ✅ 5/5 图目检惊艳 PASS**） | `PM_Ops_FeiTuGameWorld` → `Art_FeiTuGameWorld` | **P0** | 决策 #84 战线 A1 Wave 2（零改码）：4 张 `1600×900` 商业级硬切面 Lowpoly 钢骨村场景原画 + `1920×1080` 4 合 1 中文总览展板（仓外）与 `58L` 拆解 `.md`，呈人类审定 |
| `T-GW-20261217-008` | `[DONE]`（**91分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #84 战线 B（**`v0.4.1.0`** 纯工程零改场景美术）：全装接入 `FTEngine v0.6.1.0`（Unity 编辑器/FT_PBR 墙角/多子网格 VAT/0 抽搐 0 慢转/0 自动旋+地门顶物理碰撞+老头环锁怪），`115/115 PASS` |
| `T-GW-20261217-009` | `[DONE]`（**93分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.1.0` 动态 60 帧 6/6 硬门禁全绿签发（0 插地/0 钻顶/0 抽搐/0 慢转/3D 点选/AB 对齐/老头环安全框/`0 B` 离线包），放行发布 + 支持 `v0.6.1.0` `[BATTLE_TESTED]` |
| `T-GW-20261217-010` | `[DONE]`（**94分 ✅ 22 栋大聚落重绘 PASS**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #85（严格零改码稳守 `v0.4.1.0`）：精准重绘 `01_v2`（23 栋马蹄山坳+撤水塔+老井大灶+17 乱石坟）与 `02_v2`（主街层叠民居）+ 新 4 合 1 展板呈人类终审 |
| `T-GW-20261217-011` | `[DONE]`（**92分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #86 Wave 2（**`v0.4.2.0`** 纯工程零改场景美术）：全量接入 `v0.6.2.0 + v0.1.6.0`（FtTime/ESC 模糊/PointerLock 禁右键/单双屏 `startEditor.bat`/±15° 软走廊锁怪），`120/120 PASS` |
| `T-GW-20261217-012` | `[DONE]`（**93分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.2.0` 5/5 硬门禁全绿签发（ESC 模糊 vs Editor 0 模糊/双窗联调与 4 闸 403/±15° 软走廊/室外 `DC 50~64`/`0 B` 剥离），放行发布 + 双底座 `[BATTLE_TESTED]` |
| `T-GW-20261217-013` | `[DONE]`（**93分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #87 Wave 2（**`v0.4.3.0`**）：接入 `FTEngine v0.6.3.0` + 换装林川 V2.1 + 白天 11:00 同步 + 东门归位 + 去 B05 梯子路障 + 室内俯仰 MP4，`125/125 PASS` |
| `T-GW-20261217-014` | `[DONE]`（**94分 ✅ 双 MP4 首轮签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.3.0` 2 支真实 `ffmpeg` MP4 + 5/5 硬门禁全绿签发（室内 `0.00000°`/林川 V2.1 跑滚/Unity 编辑器 7 项/白天东门梯子），放行发布 + `v0.6.3.0` `[BATTLE_TESTED]` |
| `T-GW-20261217-015` | `[DONE]`（**91分 ✅ Wave 1 蓝图过审**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #88 夜班 Wave 1（纯 `.md` 零改码）：`GD-GW-STEELBONE-22B-088` 240×200m 高程函数 + 22 栋精确坐标 + 13 套件 `PC 58~62 DC` 合批蓝图（119L） |
| `T-GW-20261217-016` | `[DONE]`（**92分 ✅ 初验 PASS 待 QA**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #88 夜班 Wave 2（**`v0.5.0.0`**）：240×200m 马蹄山坳 22 栋大聚落 + 13 套件 8-DC 合批 + 6 核心 NPC V2.1 + 地下室隐藏地上层，`130/130 PASS` |
| `T-GW-20261217-017` | `[DONE]`（**94分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #88 `v0.5.0.0` 隔离双 MP4 严测 R1：实锤 `SP-50(VRAM 98.3MB)`/`SP-51(红披风糊屏)`/`SP-52(地下室串门)`，澄清疑点 B PASS |
| `T-GW-20261218-001` | `[DONE]`（**94分 ✅ R1 热修 PASS**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.5.0.0` 定向热修清零 `SP-50(VRAM 85.3MB)` + `SP-51(0红幕)` + `SP-52(地下室0串门+B01正名)`，`131/131 PASS` |
| `T-GW-20261218-002` | `[DONE]`（**94分 ✅ R2 清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.0.0` R2 同位销号 `SP-50/51/52` 3/3 + 6/6 NPC 正脸齐框 + 洁净 MP4 #2 + `131/131` 全门禁放行单口发布 |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
