# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-18 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.5.2.0` 决策 #91 Wave 2 全建筑单实例点选 + 零 NPC 残影 + 2048 清晰阴影 + 13m 地表 + B05 零瞬移 + 老头环十字 HUD 清零版**：全量零拷贝接入 `FTEngine v0.6.5.0 (0494f6f)` + `FTCommonTools v0.1.6.0 (7d4eebd)`，严守未抢跑新建筑建模——① 编辑器暂停点选 `H01~H17`（`InstancedElementProxy`）与独立单栋 **`B05_王大爷哨塔`**（`5.90×6.56×4.01m`）100% 单栋橙框高亮与实时写回零联动 + `r.IblIntensity auto` + 双屏 `SELECT_OBJECT/FOCUS_OBJECT`；② `resolveDepthBuffer:true` + 对称接触 GTAO，360° 快速环绕周村长/季墨/苏禾/林川 `0` 拖影 `0` 黑边残影；③ **PC `2048` / Pad & Mobile `1024` 清晰阴影**（`shadowBound=30`, **`2.93 cm/texel`** 清晰度 3.1×、0 新增 DC、昼夜三轴同步零抖动）+ 地面 `repeat(1,1)` 13m 自然舒展周期零网格感；④ `B05` 四角钢腿实模碰撞体绕塔 360° `maxStepDeltaY=0.0075m < 0.35m` 零瞬移且西铁梯畅通；⑤ 左下角《艾尔登法环》十字 4 图标 HUD（`EldenCrossEquipHud.js` 143L），PC / Pad（左摇杆上方 `54px` 净距）/ Mobile 三端严格 **`0 px²`** 重叠；⑥ 零降质共享几何池直降 `-13.5 MB`，8 航点全动线峰值 **`VRAM 79.8 MB <= 90 MB`（留足 `15.2 MB` 缓冲！）**、室外 `DC 52~65 <= 75`、地下室 `DC 29 <= 38`、`140/140 PASS`、`gate` 624 文件 0 违规、离线包 `editor/ & startEditor.bat === 0 B` 且纯静态 `0-404`、双模 4 轮 `leaked: false`、双支洁净 `<< 12 MB` H.264 MP4 实录留证，`0 P0 / 0 P1` 单口发布并正式联名推荐 **`FTEngine v0.6.5.0` 晋升 `[BATTLE_TESTED]`**！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已稳守 `v0.5.2.0` / `v3.2` / `v3.3` 三版本零回归，并圆满完成决策 #96 战线 3C 钢骨村 v3.4 `@ft/common/scene-grid-ir` 首秀（`?scene=steelbone_grid_ir` + `startGridIrV4.bat`，单 JSON 四路编译 + 3D SDF Dual Surface Nets 北坡有机断崖与双室联通地下溶洞 + 151 个 `cameraAntiClipShells` R1 拦险/R2 12 角清零彻底根治贴墙穿镜 + 林川/苏禾 V2.1 自主同伴 AI A* 领路 + `[N]` AI 战术层、地上 `35 DC` / 地下 `14 DC` / `VRAM 47.35 MB`、`149/149 PASS`、`0 P0 / 0 P1`，四单闭环 96/98/96/96），恭请 `gamebox1` 双击 `startGridIrV4.bat` 亲测！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ 决策 #96 战线 3C v3.4 GridIR 四单清零收官 | 四单闭环（96/98/96/96），R1 实锤清零 `GRID-01`，单口推仓并附 3 条中台加固建议唤醒顶层 PM | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #93 L1 v2.0 终定稿过审（`20261219-001` 95分） | 落实 4 项改良：`136×104m` 紧凑箱庭 + `rotDeg` 有机偏角 + 微曲沟 + `(104,40)` 天窗盲区 + 东门北岸 `③` 出口 + 深渊 Vista + SketchUp 白模三维表 | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #93 L1 v2 终版建筑平面过审（`20261219-002` 97分） | 按 `v2.0` 交付 `L1_01_v2`/`L1_02_v2` + `2400×1350` 终稿展板（4项改良4/4满分+0擦字0违规编号），待命承接后续视觉精修 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ 决策 #96 战线 3C v3.4 收官（`014` 96 / `016` 96） | 4 模块 `<=391L` 首秀 `@ft/common/scene-grid-ir` 四路编译 + SDF 双室溶洞 + 151 防穿墙壳清零 + 林川/苏禾 V2.1 AI，`149/149` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ 决策 #96 战线 3C v3.4 终验 PASS（`015` 98 🏆 / `017` 96） | R1 穿透探针盲区实锤 `GRID-01`；R2 12 角铁证销号 + 151 壳真 `raycast` + 三版本零回归 + `dist-web/` `0 B` 剥离全绿 | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
| `T-GW-20261219-002` | `[DONE]`（**97分 ✅ L1 v2 终版建筑平面 4/4 PASS**） | `PM_Ops_FeiTuGameWorld` → `Art_FeiTuGameWorld` | **P0** | 决策 #93 L1 v2 第 2 棒（严格仅出第 1 层 90° 正交平面终稿）：`L1_01_v2`/`L1_02_v2` + `2400×1350` 终稿展板 4/4 满分 PASS 呈人类终审 |
| `T-GW-20261219-003` | `[DONE]`（**86分 ⚠️ 初验拦下 GB-01~04 待热修**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #93 Step 2 SketchUp 3D 白模沙盒（`23 DC` / `143/143` / `gate` 0 违规），PM 目检拦下右手系手性翻转 P0 与默认遮挡 P1 |
| `T-GW-20261219-004` | `[DONE]`（**96分 ✅ GB-01~04 一次清零待 QA**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #93 Step 2 极速定向热修：清零右手系镜像 / 95%+ 洁净视口 / B05 梯坡桥 / U4 铁栅天窗，`144/144 PASS` |
| `T-GW-20261219-005` | `[DONE]`（**96分 ✅ R1 实锤 GB-05/06/07 + L3 6图 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #93 Step 2 独立终验 R1：实锤 3 项交互 P1 `GB-05/06/07` 签 `HOLD`，同步确认 6 张 L3 底图 + `v0.5.2.0` + 离线发包 100% PASS |
| `T-GW-20261219-006` | `[DONE]`（**96分 ✅ GB-05/06/07 3/3 清零待 QA R2**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #93 Step 2 R1 极速热修：清零 `GB-05`(`F1`工作台) / `GB-06`(`E01`室内镜头) / `GB-07`(`U1→U2-A`直通)，`145/145 PASS` |
| `T-GW-20261219-007` | `[DONE]`（**96分 ✅ R2 清零签发 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #93 Step 2 R2 同位销号 `GB-05/06/07` 3/3 + `145/145` + `dist-web/` `0 B` 剥离 + 7 张 L3 资产完整，准予推送 |
| `T-GW-20261219-008` | `[DONE]`（**96分 ✅ v3.1 建筑体块升级初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #93 Step 2.1：纯基础体升级阶梯斜崖/多坡桁架帐篷/7.45m高脚B05/6m东门/凹河/地下拱肋井字梁，`146/146`、`maxDC 41/48` |
| `T-GW-20261219-009` | `[DONE]`（**96分 ✅ 5/5硬门禁首轮终验 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #93 Step 2.1 独立复测：4 栋代表屋 32 角度零穿模 + 7.45m B05 登顶 + 地下闭环 + `0.42MB` MP4 + `v0.5.2.0`/`dist-web` 零回归（`0 P0 / 0 P1`） |
| `T-GW-20261219-010` | `[DONE]`（**96分 ✅ v3.2 功能白盒初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #95 战线 3A：3 制高点攀爬/14 交火掩体/`[G]`4类语义区/16真拾取/43 Synty锚点，`147/147`、`maxDC 51<=60` |
| `T-GW-20261219-011` | `[DONE]`（**96分 ✅ 5/5硬门禁首轮终验 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #95 战线 3A 敏捷复测：实爬 `B01→E03` 栈道 + `[G]`/`[X]`/`[E]` 4点拾取 + 43锚点 0冲突 + `1.09MB` MP4 + 零回归（`0 P0 / 0 P1`） |
| `T-GW-20261219-012` | `[DONE]`（**96分 ✅ v3.3 Synty换装初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #95 战线 3B：54件 Synty 商业换装 + 残阳 SH16/PMREM + `[V]` 瞬切 + `startSyntyV3.bat`，地上 68DC/VRAM 92.74MB，`148/148` |
| `T-GW-20261219-013` | `[DONE]`（**95分 ✅ 5/5硬门禁首轮终验 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #95 战线 3B 敏捷复测：32 GLB/212 实例、71 DC/103.12 MB、`[V]` 1:1 瞬切、`--no-commercial` 降级、MP4 + 双零回归（`0 P0 / 0 P1`） |
| `T-GW-20261219-014` | `[DONE]`（**96分 ✅ v3.4 GridIR首秀初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #96 战线 3C：单 JSON 四路编译 + SDF 双室溶洞 + 151 防穿墙壳 + 林川/苏禾 V2.1 AI，`35 DC/47.35 MB`，`149/149` |
| `T-GW-20261219-015` | `[DONE]`（**98分 🏆 R1 实锤 GRID-01 签 HOLD**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #96 战线 3C 敏捷复测 R1：实锤 `createAabbShape` 传数组致 151 壳归零（90%灰墙），其余 4 门禁全绿 |
| `T-GW-20261219-016` | `[DONE]`（**96分 ✅ GRID-01 一次清零**） | `PM_Ops_FeiTuGameWorld` → `Dev_FeiTuGameWorld` | **P0** | 决策 #96 战线 3C 2 分钟热修：`createAabbShape` 改传对象 + `minDistance=0.35` + 近墙淡隐 + 真 `raycast`/穿线单测，`deg=90°` 0 灰墙 |
| `T-GW-20261219-017` | `[DONE]`（**96分 ✅ R2 12角销号 PASS**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #96 战线 3C R2 同位销号：`151/151` 壳真 `raycast` + 12 角 `minCamX=-0.43` 0 灰墙 + `149/149` & 发包 `0 B` 放行推仓 |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
