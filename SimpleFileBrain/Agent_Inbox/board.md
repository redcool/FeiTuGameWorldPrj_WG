# 项目看板 — 「废土中的正义」（`FeiTuGameWorld`）

> 维护者：`PM_Ops_FeiTuGameWorld` · 更新日期：2026-12-20 · 对应代码仓：`../../`（✅ **最新已验收发布基线 `v0.5.3.1` 夜班收官微创升级版**：全量零拷贝接入 `FTEngine v0.6.7.0 (9bf6f55)` + `FTCommonTools (24ea351)`——① 默认 `msaaSamples=0` 启用 **Half-Pixel FXAA 3.11 Console（0 额外 RT、省 ~75% sceneRt 显存）**，360° 快甩 0 残影 0 黑边；② 升级 **FTEditor 2.0 统一极简工作台**：Playing 态自动折叠 `FT Statistics`（52px 单行）且隐藏 Outliner/Inspector/Render 零遮挡，Pause 态自动展开 `Outliner 86`（86 处节点锁 `🔓/🔒` 阻断 3D 误选）+ `Inspector` + `Render & Lighting` 全参数面板，切回 Play 自动恢复极简；③ `FtWorldPipelineBridge.js` 为 `skyVisual.mesh` 挂载 `attachSkyDomeCameraSync`（暂停旋转 ~125° 实测 `maxMatrixDelta=1.955` 天空云层零冻结撕裂）；④ 修复 `SteelboneOuterVillageInstancer.js` `upgradeSubtreeToFtPbr` 笔误使外围村落 13/13 实体网格（`H01~H17`、马蹄断崖、石墙石阶、老石井与 `B05`）全量吃透 `FT_PBR` + SH16/IBL；⑤ 8 航点室外峰值 **`DC 70 <= 75`** / 地下室 **`DC 29 <= 38`** / 峰值 **`VRAM 89.0 MB <= 90 MB`**、三视口 `0 px²`、`v3.2`/`v3.3`/`v3.4` 三沙盒零回归、`154/154 PASS`、`gate` 729 文件 0 违规、`dist-web/` `start*.bat & editor/ === 0 B` 纯静态 `0-404`，`0 P0 / 0 P1` 两单首轮满贯（96/96）单口发布并正式联名推荐 **`FTEngine v0.6.7.0 (9bf6f55)` 晋升 `[BATTLE_TESTED]`**！）  
> 记忆继承状态：**✅ 已于 2026-12-08 无损继承原中台全部历史同步档；现已稳推 `v0.5.3.1` 主游戏基线（全清人类 8 项痛点 + Half-Pixel FXAA + FTEditor 2.0 + 暂停天空同步 + 外围村落 `FT_PBR`）并同步保留 `v3.2`/`v3.3`/`v3.4` 三条沙盒零回归，恭请 `gamebox1` 双击 `startGame.bat` / `startEditor.bat` 亲测 `v0.5.3.1`！**

## 1. 5 席小队状态表（FT 联邦按需激活 · 随时开工）

| 角色 ID | 名称 | 当前状态 | 已继承记忆与待命定位 | 收件箱 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | ✅ `v0.5.3.1` 夜班微创首轮满贯收官 | 两单满贯（96/96，0 返工），单口发布 `v0.5.3.1` 并联名推荐 `FTEngine v0.6.7.0` `[BATTLE_TESTED]` | `inbox-PM_Ops_FeiTuGameWorld.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | ✅ 决策 #93 L1 v2.0 终定稿过审（`20261219-001` 95分） | 落实 4 项改良：`136×104m` 紧凑箱庭 + `rotDeg` 有机偏角 + 微曲沟 + `(104,40)` 天窗盲区 + 东门北岸 `③` 出口 + 深渊 Vista + SketchUp 白模三维表 | `inbox-Designer_FeiTuGameWorld.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | ✅ 决策 #93 L1 v2 终版建筑平面过审（`20261219-002` 97分） | 按 `v2.0` 交付 `L1_01_v2`/`L1_02_v2` + `2400×1350` 终稿展板（4项改良4/4满分+0擦字0违规编号），待命承接后续视觉精修 | `inbox-Art_FeiTuGameWorld.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | ✅ `v0.5.3.1` 微创升级收官（`20261220-001` 96分） | 接 `FTEngine v0.6.7.0`（Half-Pixel FXAA + FTEditor 2.0 + `attachSkyDomeCameraSync`）+ 修外围村落 `upgradeSubtreeToFtPbr`，`154/154` | `inbox-Dev_FeiTuGameWorld.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | ✅ `v0.5.3.1` 5/5 硬门禁独立终验 PASS（`20261220-002` 96分） | 实锤 FXAA 省 ~75% sceneRt + FTEditor 2.0/Render&Lighting/节点锁 + 暂停天空同步 + 外围 FT_PBR + 支持 `v0.6.7.0` `[BATTLE_TESTED]`（附 `ENG-0670-01` P2） | `inbox-QA_FeiTuGameWorld.md` |

## 2. 本项目新工单追踪表（自 FT 联邦独立建制起）

| 工单号 | 状态 | 发起 → 接收 | 优先级 | 摘要 |
| --- | --- | --- | --- | --- |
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
| `T-GW-20261219-018` | `[DONE]`（**96分 ✅ `v0.5.3.0` 8项痛点初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 决策 #100 Wave 2：接 `v0.6.6.0` 零残影 + 林川立体披风 + B05 真 4 腿 + 全怪动作 + 单石点选/9 分类/`Ctrl+Z`，`153/153` |
| `T-GW-20261219-019` | `[DONE]`（**97分 🏆 6/6硬门禁独立终验 PASS + 支持 `v0.6.6.0` BATTLE_TESTED**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 决策 #100 Wave 2 独立终验：8 项实机痛点全绿清零 + 8 航点 `DC 64 / 28` & `VRAM 88.8 MB` + 三沙盒/发包 `0 B` 零回归 + 联名支持 `FTEngine v0.6.6.0` 晋升 `[BATTLE_TESTED]`（附 `ENG-0660-01` P2） |
| `T-GW-20261220-001` | `[DONE]`（**96分 ✅ `v0.5.3.1` 微创接入初验 PASS**） | `PM` → `Dev_FeiTuGameWorld` | **P0** | 夜班微创升版 `v0.5.3.1`：接 `FTEngine v0.6.7.0`（Half-Pixel FXAA + FTEditor 2.0 + `attachSkyDomeCameraSync`）+ 修外围村落 `upgradeSubtreeToFtPbr`，`154/154` |
| `T-GW-20261220-002` | `[DONE]`（**96分 🏆 5/5硬门禁独立终验 PASS + 支持 `v0.6.7.0` BATTLE_TESTED**） | `PM_Ops_FeiTuGameWorld` → `QA_FeiTuGameWorld` | **P0** | 夜班微创独立终验：Half-Pixel FXAA 省 ~75% sceneRt + FTEditor 2.0/Render&Lighting/节点锁 + 暂停天空同步(`1.955`) + 外围 13/13 FT_PBR + 三视口/三沙盒/发包 `0 B` 零回归 + 推荐 `v0.6.7.0` `[BATTLE_TESTED]`（附 `ENG-0670-01` P2） |

> 📦 历史 `[DONE]` 工单行已滚存至 `../MemoryArchive/2026/12/board-archive-2026-12.md`（零物理删除，保留全部未完单与最近 15 条 `[DONE]`）。
