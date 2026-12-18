# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-18 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.5.1.0` 决策 #89 Wave 2A 全局 SH16 + 双份昼夜 PMREM IBL 纯光照大升级首轮清零版**：全量零拷贝接入 `FTEngine v0.6.4.0 (416d709)` + `FTCommonTools v0.1.6.0 (7d4eebd)`，严格零改 22 栋几何与 7 人 V2.1 模型——① 启动真机烘焙昼/夜双份常驻 PMREM 挂接 `scene.environment`（`hasEnv===true`、默认 `SH16_Radiance + iblIntensity=1.20`，旧 `HemisphereLight` & `basementHemiLight` 严格归 `0` 绝不双加），QA 三向同机位 AB 量化实证暗面死黑率 **`32.17% → 0.00%`**、锈铁顶高光与 90° 墙角立体感质变；② 为 `B01~B04` 室内（`ibl=0.52`）与 `B01` 20m 地下室（`ibl=0.48`、`DC 29~30 <= 38`、`0.00%` 格栅过曝、`0` 串门）注册 2 份局部探针盒零 GC 混合；③ 全通 `r.ShMode / r.ShIntensity / r.IblIntensity` 与 `FTEditor` 左侧 `Global GI` 滑块面板（与 `FT Statistics` 净距 `608px` / `0 px²` 重叠、`--release 0 B` 剥离）；④ 8 航点完整全动线峰值 **`VRAM 94.3 MB <= 95.0 MB`**、室外常规 `DC 52~67 <= 75`、Pad `48~53` / Mobile `46`、四端 DOM `0 px²`、`135/135 PASS`、`gate` 615 文件 0 违规、离线包 `editor/ & startEditor.bat === 0 B` 且 `0-404`、双模 4 轮 `+0/+0` 零 PMREM 泄漏、H.264 MP4 实录留证，`0 P0 / 0 P1` 单口发布并正式推荐 **`FTEngine v0.6.4.0` 晋升 `[BATTLE_TESTED]`**！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.5.1.0` 决策 #89 Wave 2A SH16 + 双份 PMREM IBL 版首轮全绿发布，恭候 `gamebox1` 双击 `startGame.bat` / `startEditor.bat` 亲测！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.5.1.0` 首轮清零发布收官 | 决策 #89 Wave 2A 双单高分闭环（93/94），单口推送 `v0.5.1.0` 并联名推荐 `FTEngine v0.6.4.0` `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #88 工程蓝图归档（`20261217-015` 91分） | 交付 `GD-GW-STEELBONE-22B-088`（119L 纯 `.md`：`240×200m` 四端高程函数 / 22 栋+地标+NPC 精确坐标 / 13 套件 `PC 58~62 DC` 合批预算） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #85 22 栋原画归档（`20261217-010` 94分） | 按正典基准精准重绘 `01_v2`（23 栋马蹄山坳鸟瞰）与 `02_v2`（主街层叠民居纵深）+ 新 4 合 1 终审展板（仓外）与 §5 合批拆解 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.5.1.0` 已发布（`20261218-003` 93分） | 零改几何接入 `FTEngine v0.6.4.0` SH16(默认)/SH9 + 昼夜双份 PMREM IBL + 室/地下室局部探针盒，`135/135 PASS` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.5.1.0` 首轮清零签发（`20261218-004` 94分） | 隔离 Chromium 三向 AB 对比（死黑 `32.17%→0%`）+ 实录 MP4 + 8 航点 `94.3MB` 验收，放行发布 + 支持 `v0.6.4.0` `[BATTLE_TESTED]` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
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
| `T-GW-20261218-003` | `[DONE]`（**93分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #89 Wave 2A（**`v0.5.1.0`** 零改几何）：接入 `FTEngine v0.6.4.0` SH16(默认)/SH9 + 双份 PMREM IBL + 室/地下室局部探针盒，`135/135 PASS` |
| `T-GW-20261218-004` | `[DONE]`（**94分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.1.0` 5/5 硬门禁+MP4 首轮清零（死黑 `32.17%→0%` / 8 航点 `94.3MB` / 0 泄漏），放行发布 + 支持 `v0.6.4.0` `[BATTLE_TESTED]` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
