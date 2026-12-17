# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-17 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.4.3.0` 决策 #87 Wave 2 全套真机痛点根治 + 双 MP4 实录版**：全量零拷贝接入 `FTEngine v0.6.3.0 (2843992)` + `FTCommonTools v0.1.6.0 (7d4eebd)` ——① 相机纯线性滚轮缩放（`0.65m/格`）+ `0.0068` 高旋速 + B01/B02/B04 室内扫俯仰严格 **`0.00000°`** 零突变（MP4 #1 实录）；② Unity 默认模式 `FTEditor` 7 项升级（`操作: Unity` / 9/9 中文 Tooltips / `FT Statistics` 与 `Inspector` `+12.3px` `0 px²` 零遮挡 / 跳过天空雾盒点中建筑与 `Col` 碰撞体 / 标题栏真拖拽 `105.5px` / 点击交替置顶 / `input` 拖动即时生效，离线包 `editor/ & startEditor.bat === 0 B`）；③ 热换装 **林川 V2.1 终极定版**（80.9% 大 UV 精头无缝脖子、单 Skin 50 骨跑滚 GPU VAT `20/0/7 OK` 0 撕裂，MP4 #2 实录）；④ 默认白天 `11:00` 天地和谐同步（支持 `17.5` 时段联动）+ 东大门与北翼暗门归位正东围墙 + 清空王大爷 `B05` 梯子与西斜坡路障 + 顶牌正名 **「钢骨村 · 避风谷聚落」**；⑤ PC 室外 `DC 49~60` / 地下室 `30(34) / VRAM 90.8MB` / Pad `48` / Mobile `42`、`125/125 PASS`、`gate` 581 文件 0 违规、双模 4 轮 `+0/+0`、离线包 `0-404`、`0 P0 / 0 P1` 单口发布！同步已呈报决策 #85 22 栋大聚落场景原画总览展板候人类拍板开启决策 #88！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.4.3.0` 决策 #87 Wave 2 全套真机痛点根治版全绿发布，恭候 `gamebox1` 双击 `startGame.bat` / `startEditor.bat` 亲测！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | 🟡 决策 #88 夜班 `v0.5.0.0` R1 热修闭环中 | 批准 QA R1 `HOLD (94分)` 并记入 `夜班-2026-12-18.md`，派发 `Dev T-GW-20261218-001` 5 分钟极速清零 `SP-50/51/52` 后转 QA R2 放行发布 `v0.5.0.0` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #88 工程蓝图归档（`20261217-015` 91分） | 交付 `GD-GW-STEELBONE-22B-088`（119L 纯 `.md`：`240×200m` 四端高程函数 / 22 栋+地标+NPC 精确坐标 / 13 套件 `PC 58~62 DC` 合批预算） | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #85 22 栋原画归档（`20261217-010` 94分） | 按正典基准精准重绘 `01_v2`（23 栋马蹄山坳鸟瞰）与 `02_v2`（主街层叠民居纵深）+ 新 4 合 1 终审展板（仓外）与 §5 合批拆解 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | 🟡 执行 `T-GW-20261218-001`（`v0.5.0.0` R1 极速热修） | 一次清零 QA R1 实锤 `SP-50(VRAM<=90MB)` + `SP-51(Socket_Cape 0红幕)` + `SP-52(地下室防串门+清B01门牌03号掩体旧文案)` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.5.0.0` R1 双 MP4 严测完工（`20261217-017` 94分） | 隔离 Chromium 录双 H.264 MP4 + 13/13 审图，实锤 `SP-50/51/52` 3 项精准 P1、澄清疑点 B PASS，待命承接 R2 同位清零复测 | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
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
| `T-GW-20261217-013` | `[DONE]`（**93分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #87 Wave 2（**`v0.4.3.0`**）：接入 `FTEngine v0.6.3.0` + 换装林川 V2.1 + 白天 11:00 同步 + 东门归位 + 去 B05 梯子路障 + 室内俯仰 MP4，`125/125 PASS` |
| `T-GW-20261217-014` | `[DONE]`（**94分 ✅ 双 MP4 首轮签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.4.3.0` 2 支真实 `ffmpeg` MP4 + 5/5 硬门禁全绿签发（室内 `0.00000°`/林川 V2.1 跑滚/Unity 编辑器 7 项/白天东门梯子），放行发布 + `v0.6.3.0` `[BATTLE_TESTED]` |
| `T-GW-20261217-015` | `[DONE]`（**91分 ✅ Wave 1 蓝图过审**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #88 夜班 Wave 1（纯 `.md` 零改码）：`GD-GW-STEELBONE-22B-088` 240×200m 高程函数 + 22 栋精确坐标 + 13 套件 `PC 58~62 DC` 合批蓝图（119L） |
| `T-GW-20261217-016` | `[DONE]`（**92分 ✅ 初验 PASS 待 QA**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #88 夜班 Wave 2（**`v0.5.0.0`**）：240×200m 马蹄山坳 22 栋大聚落 + 13 套件 8-DC 合批 + 6 核心 NPC V2.1 + 地下室隐藏地上层，`130/130 PASS` |
| `T-GW-20261217-017` | `[DONE]`（**94分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #88 `v0.5.0.0` 隔离双 MP4 严测 R1：实锤 `SP-50(VRAM 98.3MB)`/`SP-51(红披风糊屏)`/`SP-52(地下室串门)`，澄清疑点 B PASS |
| `T-GW-20261218-001` | `[DISPATCHED]`（**R1 极速热修中**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.5.0.0` 定向热修一次清零 `SP-50(VRAM<=90MB)` + `SP-51(Socket_Cape 0红幕)` + `SP-52(地下室Y过滤+清B01门牌03号掩体旧文案)` |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
