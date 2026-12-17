# 工单：T-GW-20261217-016

## 1. Agent
- **角色 ID**：`Dev_FeiTuGameWorld`（废土中的正义·研发）
- **所属项目**：`FeiTuGameWorld`（`v0.4.3.0` → **`v0.5.0.0`**）
- **优先级**：`P0`（决策 #88 夜班 Wave 2 压轴总攻 · 人类明早试玩主打版本）
- **写域**：`code`（严格独占 `FeiTuGameWorld/`；零触碰中台 `FTEngine`/`FTCommonTools`/`SharedAssets`/`SimpleFileBrain` 与其他 4 游戏仓；零自行 Git！）
- **关联文档与权威基线**：
  - 工程布局唯一真源：`FeiTuGameWorld/SimpleFileBrain/GameDesign/决策88_钢骨村22栋大聚落3D精确工程布局与60帧合批蓝图.md`（`GD-GW-STEELBONE-22B-088`）
  - 正典基准：`../SimpleFileBrain/WorldLore/canon/钢骨村场景原画正典审核与20栋聚落规模基准.md`
  - 商业 13 件 3D 套件真源：`../SharedAssets/glb/steelbone-v2-kit/manifest.json`（96 分过审，`13/13 NM=0`）
  - 7 人 V2.1 金标准角色：`../SharedAssets/glb/custom-3d/*_v2_1_final.glb`（林川 + 周村长/季墨/苏禾/冯老伯/陈姐/罗拓，双 96/95 分过审）
  - 工程健壮硬准则：`../SimpleFileBrain/EngineDev/大工程健壮性与架构防退化准则.md`（`SPEC-ENG-ROBUSTNESS-001 R1~R8` 首顺位一票否决）

## 2. 标题
`[P0·决策#88 夜班 Wave 2 压轴重磅] FeiTuGameWorld v0.5.0.0：22 栋马蹄山坳商业级大聚落全面重构 + 6 核心 NPC V2.1 金标准全员换装 + 60+ FPS InstancedMesh 合批 + 真实 MP4 漫游验真`

## 3. 内容
> **⚠️ 绝对安全铁律（人类主理人亲口叮嘱）**：**严禁关闭、杀掉或干扰人类当前电脑上打开的任何 Chrome 窗口！绝对禁止执行 `taskkill /IM chrome.exe`！** 一切浏览器自动化验证与 `ffmpeg` 录屏必须使用独立隔离的 Playwright / 临时 Chromium 实例，且结束时仅 `await browser.close()` 关闭自身子进程！

严格按 `GD-GW-STEELBONE-22B-088` 与 `SPEC-ENG-ROBUSTNESS-001 (R1~R8)` 落地 **`FeiTuGameWorld v0.5.0.0`**（严守文件体量 `<=450L`、0 空 `catch`、零拷贝引用 `@ft/engine/*` & `@ft/common/*`、严禁把巨量新代码塞爆既有巨型文件！）：

1. **拆分模块化落地四端同源 `240m × 200m` 马蹄山坳立体高度场与地形去重复（建议拆 `SteelboneTerrainHeightfield.js`）**：
   - 原汁原味实现 `sampleSteelboneTerrainY(x, z, baseY = 0)`（0 GC 纯数学，严格保留 `B01` 地下室 `y = -6.00m`、内圈三平顶 `B01 +1.60m / B02 +1.00m / 东防线含 B05 +0.60m`、西/北/南三坡阶梯台地 `+1.4 ~ +5.4m`、`-0.55m` 斜贯排洪沟与 `+0.08m` 双木板桥覆写、`B05` 登塔斜坡顺接、外圈 `+12 ~ +22m` 马蹄断崖）；
   - 四端唯一真源统一调用：立体连续地形网格（高细分网格 + 4 材/顶点色去重复混排：黄土主路/碎石坡/排洪沟泥石床/崖脚风化岩，与 `DAYLIGHT_DEFAULT` 11:00 天地亮度和谐统一）、`Ue5FeelOrchestrator` Two-Bone Foot IK、`SoulsCameraRig` 地面物理防插地与全部建筑/NPC/道具落位；
2. **22 栋商业级聚落与 13 件 `steelbone-v2-kit` 资产 `InstancedMesh` 60+ FPS 实装（建议拆 `SteelboneOuterVillageInstancer.js`）**：
   - **内圈 5 栋主力可进建筑 `B01~B05`**：保持现网 `(x,z)` 与 10 分钟真 MVP 全链路（门洞/容器/2 伏击鼠/20m 地下室巨鼠 Boss/125 项旧单测）100% 兼容，将 `B01(+1.6m)`、`B02(+1.0m)`、`B05(+0.6m)` 及其所有附属门扇、容器、暖灯、梯井触发盒同步抬落台地高程；`B05` 哨塔融合/换装 `landmark_b05_license_watchtower.glb` 且严守西铁梯与西斜坡 **100% 畅通无路障**；正东大门稳守 `(92.5, 0.60, 26.0)`；
   - **彻底撤除暴露高架水塔**，在广场中轴实装 `landmark_old_stone_well.glb` `(53,0,44)` + `landmark_communal_stove.glb` `(49,0,51)`（配 2 缕极轻量炊烟粒子/广告牌）+ `landmark_wood_plank_bridge.glb` 双木板桥 `(38.8,0.08,25.5)` / `(42.6,0.08,42.7)`；
   - **外圈 17 栋阶梯民居 `H01~H17`**：消费 `house_m1_semidugout_stone.glb` (4)、`house_m2_corrugated_gable.glb` (5)、`house_m3_lean_to_shack.glb` (4)、`house_m4_corner_duplex.glb` (4) 共 4 组 `InstancedMesh`（每栋严格按 `GD-GW-STEELBONE-22B-088 §2.2` 精确坐标与 `rotY` 落位，底部贴地微沉 `-0.18m` 防斜坡悬空露缝 + 每栋注册 1 个简化实体 AABB 碰撞盒防穿屋与防相机穿模）；
   - **马蹄断崖、挡土墙、石阶与北坡 17 座低矮乱石坟**：消费 `cliff_horseshoe_wall_a/b.glb` (14 段 2 组 `InstancedMesh` + 3 道隐形防穿崖边界 AABB)、`landmark_dry_stone_wall_stairs.glb` (~26 段)、`landmark_dry_stone_stairs.glb` (7 处含 B01 正前 3.2m 宽石阶)、`landmark_stone_grave_cluster.glb` (5 组落 `y=5.40m` 拼 17 座低矮乱石坟含 `(50,5.4,118)` 林烈石坟)，全部挂进 `FT_PBR`（保持 90° 墙角立体明暗）且允许 Unity 模式 `FTEditor` 精准点选与 `Col` 线框显示；
   - **进 `B01` 地下室（`y < -2.2m`）整组隐藏地上层**：实证地上层 `0 DC`，地下室 Boss 战总计 `<= 38 DC`！
3. **6 核心正典 NPC 全员换装 V2.1 金标准（与林川 V2.1 组成 7 人商业级全明星阵容）**：
   - 将周村长/季墨/苏禾/冯老伯/陈姐/罗拓 6 人全部换装为 `SharedAssets/glb/custom-3d/` 刚过审的新终版 `*_v2_1_final.{glb,lod1.glb}`（`npc_zhou_village_chief_v2_1_final.glb`、`npc_jimo_archivist_v2_1_final.glb`、`npc_suhe_engraver_v2_1_final.glb`、`npc_feng_hunter_v2_1_final.glb`、`npc_chenjie_v2_1_final.glb`、`npc_luotuo_v2_1_final.glb`），站位同步至 `GD-GW-STEELBONE-22B-088 §2.3` 新台地高程，全部走 GPU `FTAT v2` + `FT_PBR`，0 慢转/0 头身分离/0 撕裂；
4. **发行打包、降级兼容与全量硬门禁**：
   - 升级版本号至 **`v0.5.0.0`**，同步更新资源清单与 `build-release` 确保 `dist-web/` 完整打包 `steelbone-v2-kit/` 与 7 套 `*_v2_1_final.glb`、`editor/` & `startEditor.bat === 0 B` 严格剥离、`--no-commercial` 零崩溃；
   - 新增决策 #88 专项自动化测试（校验 22 栋坐标 0 重叠、高程函数关键点、地下室隐藏地上层、7 人 V2.1 路径、DC 预算等）；全跑 `npm test`、`gate --check-legacy-shims --forbid-vendor-copy`、`build-release` + `ReleaseBundleAuditor`、双模 4 轮 `+0/+0`；
   - **硬性能指标**：室外 22 栋满载 **PC `<= 75 DC` / Mobile `<= 55 DC` / VRAM `<= 95 MB` / 实测稳 `>= 60 FPS`**！
5. **Dev 自检图 + 真实 H.264 MP4（强制 `read_file` 亲眼目检！）**：
   - 在 `FeiTuGameWorld/tmp/v0500-selfcheck/` 产出 4 张高清 PNG（① 高空全景 22 栋马蹄山坳；② 广场主街低机位望老石井+大灶+阶梯民居+B01；③ 6 核心 NPC V2.1 近景同框/拼图特写；④ `B01` 地下室 20m 巨鼠 Boss 战显示 `<=38 DC`）+ 1 支真实 `ffmpeg` H.264 MP4（`01_v0500_22buildings_walkthrough.mp4`：实机键鼠走过双木桥、石井、大灶、登 B01 石阶并环视 22 栋聚落），逐张逐帧 `read_file` 目检无瑕疵后再投递 `R-GW-20261217-016-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 4. 状态
- **当前状态**：`[DISPATCHED]`
- **派发时间**：2026-12-17 23:39
- **完成时间**：（待填）
- **完成度**：0%

## 5. 评价（SWOT）
（待 `Dev_FeiTuGameWorld` 完工自评与 `PM_Ops_FeiTuGameWorld` 独立复测评分后填写）
