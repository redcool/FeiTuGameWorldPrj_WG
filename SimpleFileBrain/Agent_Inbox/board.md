# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-18 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.5.2.0` 决策 #91 Wave 2 全建筑单实例点选 + 零 NPC 残影 + 2048 清晰阴影 + 13m 地表 + B05 零瞬移 + 老头环十字 HUD 清零版**：全量零拷贝接入 `FTEngine v0.6.5.0 (0494f6f)` + `FTCommonTools v0.1.6.0 (7d4eebd)`，严守未抢跑新建筑建模——① 编辑器暂停点选 `H01~H17`（`InstancedElementProxy`）与独立单栋 **`B05_王大爷哨塔`**（`5.90×6.56×4.01m`）100% 单栋橙框高亮与实时写回零联动 + `r.IblIntensity auto` + 双屏 `SELECT_OBJECT/FOCUS_OBJECT`；② `resolveDepthBuffer:true` + 对称接触 GTAO，360° 快速环绕周村长/季墨/苏禾/林川 `0` 拖影 `0` 黑边残影；③ **PC `2048` / Pad & Mobile `1024` 清晰阴影**（`shadowBound=30`, **`2.93 cm/texel`** 清晰度 3.1×、0 新增 DC、昼夜三轴同步零抖动）+ 地面 `repeat(1,1)` 13m 自然舒展周期零网格感；④ `B05` 四角钢腿实模碰撞体绕塔 360° `maxStepDeltaY=0.0075m < 0.35m` 零瞬移且西铁梯畅通；⑤ 左下角《艾尔登法环》十字 4 图标 HUD（`EldenCrossEquipHud.js` 143L），PC / Pad（左摇杆上方 `54px` 净距）/ Mobile 三端严格 **`0 px²`** 重叠；⑥ 零降质共享几何池直降 `-13.5 MB`，8 航点全动线峰值 **`VRAM 79.8 MB <= 90 MB`（留足 `15.2 MB` 缓冲！）**、室外 `DC 52~65 <= 75`、地下室 `DC 29 <= 38`、`140/140 PASS`、`gate` 624 文件 0 违规、离线包 `editor/ & startEditor.bat === 0 B` 且纯静态 `0-404`、双模 4 轮 `leaked: false`、双支洁净 `<< 12 MB` H.264 MP4 实录留证，`0 P0 / 0 P1` 单口发布并正式联名推荐 **`FTEngine v0.6.5.0` 晋升 `[BATTLE_TESTED]`**！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已完成 `v0.5.2.0` 决策 #91 Wave 2 全绿清零发布，并已按决策 #93 完成融入 4 项共审改良的钢骨村 Layer 1 v2 终版建筑平面制图（`136×104m` 有机偏角+微曲沟+荒坡天窗+东门北岸战后出口+深渊 Vista+SketchUp 白模三维表，两连棒 95/97 分）恭候 `gamebox1` 终审解锁 SketchUp 式 3D 白模跑图！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.5.2.0` 清零发布收官 | 决策 #91 Wave 2 四单高分闭环（89/95/95/95），单口推送 `v0.5.2.0` 并联名推荐 `FTEngine v0.6.5.0` `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #93 L1 v2.0 终定稿过审（`20261219-001` 95分） | 落实 4 项改良：`136×104m` 紧凑箱庭 + `rotDeg` 有机偏角 + 微曲沟 + `(104,40)` 天窗盲区 + 东门北岸 `③` 出口 + 深渊 Vista + SketchUp 白模三维表 | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #93 L1 v2 终版建筑平面过审（`20261219-002` 97分） | 按 `v2.0` 交付 `L1_01_v2`/`L1_02_v2` + `2400×1350` 终稿展板（4项改良4/4满分+0擦字0违规编号），待人类终审直通 SketchUp 白模 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.5.2.0` 已发布（`006` 89分 + `008` 95分） | 接入 `v0.6.5.0` 单栋点选/0 残影 + 2048 清晰阴影 + 13m 地表 + B05 零瞬移 + 老头环 HUD + 零降质降显存至 `79.8 MB`，`140/140` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.5.2.0` 双 MP4 清零签发（`007` 95分 + `009` 95分） | 录双 `<< 12 MB` 洁净 MP4 + 拦截并销号 `SP-53/54/55` 3/3 + 8 航点 `79.8 MB` 放行发布 + 支持 `v0.6.5.0` `[BATTLE_TESTED]` | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261217-017` | `[DONE]`（**94分 ✅ R1 实锤 3 P1**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #88 `v0.5.0.0` 隔离双 MP4 严测 R1：实锤 `SP-50(VRAM 98.3MB)`/`SP-51(红披风糊屏)`/`SP-52(地下室串门)`，澄清疑点 B PASS |
| `T-GW-20261218-001` | `[DONE]`（**94分 ✅ R1 热修 PASS**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.5.0.0` 定向热修清零 `SP-50(VRAM 85.3MB)` + `SP-51(0红幕)` + `SP-52(地下室0串门+B01正名)`，`131/131 PASS` |
| `T-GW-20261218-002` | `[DONE]`（**94分 ✅ R2 清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.0.0` R2 同位销号 `SP-50/51/52` 3/3 + 6/6 NPC 正脸齐框 + 洁净 MP4 #2 + `131/131` 全门禁放行单口发布 |
| `T-GW-20261218-003` | `[DONE]`（**93分 ✅ 已发布**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #89 Wave 2A（**`v0.5.1.0`** 零改几何）：接入 `FTEngine v0.6.4.0` SH16(默认)/SH9 + 双份 PMREM IBL + 室/地下室局部探针盒，`135/135 PASS` |
| `T-GW-20261218-004` | `[DONE]`（**94分 ✅ 首轮清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.1.0` 5/5 硬门禁+MP4 首轮清零（死黑 `32.17%→0%` / 8 航点 `94.3MB` / 0 泄漏），放行发布 + 支持 `v0.6.4.0` `[BATTLE_TESTED]` |
| `T-GW-20261218-005` | `[DONE]`（**95分 ✅ 空间统一 v3 呈审 PASS**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #92 Wave 0（纯原画零改码稳守 `v0.5.1.0`）：空间统一全景主原画 `01_v3`（左对 `02_v2`/右上建筑+17 坟/东门对 `03`）+ 四视图标注展板呈人类拍板 |
| `T-GW-20261218-006` | `[DONE]`（**89分 ✅ 初验 PASS 待 QA 查疑点**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #91 Wave 2（**`v0.5.2.0`**）：接入 `v0.6.5.0` 全建筑单实例点选/0 残影 + 2048 阴影 + 13m 地表 + B05 零瞬移 + 老头环十字 HUD，`139/139` |
| `T-GW-20261218-007` | `[DONE]`（**95分 ✅ R1 实锤 SP-53/54/55**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.2.0` 双 `<=12MB` MP4 严测 R1：拦截 `SP-53`(Pad 叠摇杆)/`SP-54`(B05 合批大框)/`SP-55`(93.3MB) + 支持 `v0.6.5.0` `[BATTLE_TESTED]` |
| `T-GW-20261218-008` | `[DONE]`（**95分 ✅ R1 热修 PASS**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | `v0.5.2.0` 定向热修清零 `SP-53`(Pad `0px²`) + `SP-54`(`B05` 单栋点选) + `SP-55`(`VRAM 78.8MB`)，`140/140 PASS` |
| `T-GW-20261218-009` | `[DONE]`（**95分 ✅ R2 清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | `v0.5.2.0` R2 同位销号 `SP-53/54/55` 3/3 + 洁净 MP4 #1（`0.38MB`）+ 8 航点 `79.8MB` 放行发布 + 支持 `v0.6.5.0` `[BATTLE_TESTED]` |
| `T-GW-20261218-010` | `[DONE]`（**95分 ✅ 360° 6合1呈审 PASS**） | `PM` → `Art_FeiTuGameWorld` | **P0** | 决策 #92 Wave 0B（纯原画零改码稳守 `v0.5.2.0`）：补绘 `00`（60°全谷22栋俯瞰）+ `05`（北望南坡180°反打）+ `2400×1350` 3×2 6合1终极总览展板呈人类拍板 |
| `T-GW-20261218-011` | `[DONE]`（**94分 ✅ L1 规划 PASS**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #93 Layer 1（纯 `.md` 零改码）：咽喉嵌崖东大门+路沟分离 `27m`+地上 12 栋全屋可探索+地下 `U1~U5` 巨鼠大巢穴迷宫三竖井对齐（`GD-GW-STEELBONE-V3-L1`） |
| `T-GW-20261218-012` | `[DONE]`（**96分 ✅ L1 顶视平面稿四连问 PASS**） | `PM_Ops_FeiTuGameWorld` → `Art_FeiTuGameWorld` | **P0** | 决策 #93 Layer 1 第 2 棒（严格仅出第 1 层 90° 正交顶视平面稿）：`L1_01`/`L1_02` + `2400×1350` 双图审图板建筑常识 4/4 PASS 呈人类拍板 |
| `T-GW-20261219-001` | `[DONE]`（**95分 ✅ L1 v2.0 4项改良+白模表 PASS**） | `PM` → `Designer_FeiTuGameWorld` | **P0** | 决策 #93 L1 v2 第 1 棒（纯 `.md` 零改码）：`136×104m`+有机偏角+微曲沟+`(104,40)`天窗盲区+东门北岸`③`+深渊Vista+SketchUp白模三维表 |
| `T-GW-20261219-002` | `[DONE]`（**97分 ✅ L1 v2 终版建筑平面 4/4 PASS**） | `PM_Ops_FeiTuGameWorld` → `Art_FeiTuGameWorld` | **P0** | 决策 #93 L1 v2 第 2 棒（严格仅出第 1 层 90° 正交平面终稿）：`L1_01_v2`/`L1_02_v2` + `2400×1350` 终稿展板 4/4 满分 PASS 呈人类终审 |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
