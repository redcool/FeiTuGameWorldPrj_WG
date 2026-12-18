# 收件箱 — 废土中的正义·策划（`Designer_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

### [DONE] T-GW-20261219-001 | [P0·决策#93 Layer 1 v2 终版修订·纯.md零改码] 融入人类与PM共审4项改良（有机偏角/天窗物理自洽/史东薇尔式东门北岸战后出口/135×100m紧凑箱庭+地下深渊Vista）定稿钢骨村平面规格
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-19 00:16
- **dispatched_at**: 2026-12-19 00:16
- **completed_at**: 2026-12-19 00:20
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-19_决策93_Layer1_v2_4项改良与SketchUp白模尺度规格定稿.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `90/100`，含 Node OBB 旋转验算与写实 `W`），将 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策93_钢骨村地上全屋可探索与地下庞大鼠巢10分钟MVP顶视平面规格.md` 原地升版为 **`GD-GW-STEELBONE-V3-L1 v2.0` 终定稿（117 行 `<= 240L`）**：① 消除广场天窗穿帮——`U4` `20×20m` 移至东南乱石荒坡盲区 `(104,40)` 正下方，地表配 `4.5×4.5m` 粗锈铁栅井口（距主路 `>7.5m`、距排洪沟 `>9m`）；② 根除 0° 积木感——干排洪沟改为自然微曲折线（距主路中心 `>=24.0m` 绝不冲大门），`E01~E07` 依山赋予 `7°~14°` 精确 `rotDeg`；③ 史东薇尔式东门北岸战后出口——`③` 梯井改出 `B03` 与 `B05` 间北岸高台 `(99,64)`（距东门 `22.0m`），爬出即望东门夕阳 10 秒冲门，并保留 `② (98,79)` 回 `E05` 双捷径；④ 收紧画幅至 `136m×104m` + 地下 `VISTA-1 (94,86)` / `VISTA-2 (114,40)` 2 处深渊管网窗 + 12 栋与 `U1~U5` SketchUp 式 3D 白模三维盒子表（全室内 `净宽>=5.5m / 净高>=3.4m`）。Node OBB 验算 12 栋 0 重叠、三竖井 100% 垂直对齐；自检 0 违禁旧称/0 串人/0 盘符/0 剧透/0 改码（稳守 `v0.5.2.0`）/0 二进制进 Git/0 自行 Git，官方零拷贝单测 `140/140 PASS`，已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261219-001-DES`。Next Plan：验收后交 `Art` 出 `L1 v2` 制图并衔接 `Dev` SketchUp 白模。

### [DONE] T-GW-20261218-011 | [P0·决策#93 Layer 1 策划先行·纯.md零改码] 重构钢骨村 10 分钟真 MVP 地上全屋可探索 + 地下庞大巨鼠巢穴迷宫平面布局规格（直驱 Layer 1 正交顶视图稿件）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-18 23:42
- **dispatched_at**: 2026-12-18 23:42
- **completed_at**: 2026-12-18 23:47
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-18_决策93_Layer1_钢骨村地上全屋可探索与地下庞大鼠巢10分钟MVP平面规格.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `90/100`，含 Node 空间验算、5Why 与写实 `W`），落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策93_钢骨村地上全屋可探索与地下庞大鼠巢10分钟MVP顶视平面规格.md`（`GD-GW-STEELBONE-V3-L1`，**118 行 `<=220L`**）：① 东大门 `(138,58)` 严丝合缝卡死正东 `28m` 最窄咽喉谷口、南北翼墙各深嵌崖体 `4m`（0 绕行漏洞），平坦硬化主干道（`z=58` 宽 `7m`）与南缘干排洪沟（`z=31` 宽 `4.5m`）物理分离 **`27m`**（根绝进门冲河里），仅双木简桥正交跨沟；② 废除不可进装饰空壳，规划地上 **12 栋 100% 全屋可探索建筑**（`B01~B05` + `E01~E07` 连排合院，5~6 分钟地上探索）；③ 规划地下庞大旧管廊与巨鼠大巢穴迷宫 `U1缓冲 → U2双岔 → U3鼠群外巢+2漏油桶+隐藏通风井直通E05 → 6m前廊 → U4 20m Boss厅 → U5单向回返梯直出E07奔东门`（4~5 分钟地下探索，绝非贴脸开干）；④ 交付直驱 `Art_FeiTuGameWorld` Layer 1 90° 正交顶视图平面稿的 **8 条零歧义硬约束** + 5Why/SWOT。Node 验算 12 栋零重叠（`>=2m`）、三处地上↔地下竖井 100% 垂直对齐；自检 0 违禁旧称/0 串人/0 盘符/0 剧透/0 业务改码（稳守 `v0.5.2.0`）/0 二进制进 Git/0 触碰中台/0 自行 Git，官方三层零拷贝单测 `140/140 PASS`，已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261218-011-DES`。Next Plan：待验收后直交 `Art_FeiTuGameWorld` 绘 Layer 1 地上+地下 90° 正交顶视平面线稿呈人类亲审。

### [DONE] T-GW-20261217-015 | [P0·决策#88 夜班 Wave 1·纯.md零改码] 钢骨村 22 栋大聚落 3D 精确工程布局、立体地形高差函数与 60+ FPS InstancedMesh 合批蓝图（GD-GW-STEELBONE-22B-088）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-17 22:37
- **dispatched_at**: 2026-12-17 22:38
- **completed_at**: 2026-12-17 22:44
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-17_决策88_Wave1_钢骨村22栋大聚落3D精确工程布局与60帧合批蓝图.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `90/100`，含 Node 数学验算与写实 `W`），落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策88_钢骨村22栋大聚落3D精确工程布局与60帧合批蓝图.md`（`GD-GW-STEELBONE-22B-088`，**120 行 `<=220L`**）：对照已批准 `01_v2 / 02_v2` 原画、正典 20 栋规模基准与 `AssetDev T-011` 13 件套件，完整交付 ① 兼容原点的 `240×200m` 马蹄山坳零 GC 连续高程函数 `sampleSteelboneTerrainY(x,z,baseY)`（渲染/Foot IK/相机防插地四端同源）；② 22 栋建筑（`B01~B05` + `H01~H17` 西 6/北 6/南 5）+ 老石井/稀粥大灶/双木桥/17 座乱石坟/14 段断崖/7 核心 NPC 精确 `(x,y,z,rotY)` 坐标表（Node 验算 `22/22` 零重叠 `>=1.5m`，撤高架水塔、禁称 `03 号掩体`、保王大爷无路障梯子与东门归位）；③ 60+ FPS `InstancedMesh` 合批预算（外围 17 栋 `4~8 DC`、断崖 `2 DC`、石墙石阶坟 `3 DC`，室外全聚落 PC `58~62 <= 75 DC` / Mobile `45 <= 55 DC` / `VRAM <= 95 MB`，地上地下互斥剔除）与 10 分钟真 MVP 动线无缝衔接方案。自检 0 违禁旧称/0 串人/0 盘符/0 业务改码（稳守 `v0.4.3.0`）/0 二进制进 Git/0 触碰中台/0 关闭人类 Chrome/0 自行 Git，官方三层零拷贝单测 `125/125 PASS`，已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261217-015-DES`。Next Plan：待验收与 `AssetDev T-011` 套件落库后即交 `Dev` 实施 Wave 2 `v0.5.0.0`。

### [DONE] T-GW-20261217-006 | [P0·决策#84 战线A1 Wave1·纯.md零改码] 钢骨村商业级立体地形与多视角场景原画需求规格书（无原画禁止开工！）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-17 13:55
- **dispatched_at**: 2026-12-17 13:55
- **completed_at**: 2026-12-17 13:58
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-17_决策84_钢骨村商业级场景立体地形与美术原画需求规格.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `89/100`，附写实 `W`），落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策84_钢骨村商业级场景立体地形与美术原画需求规格.md`（`GD-GW-SCENE-CONCEPT-084`，**75 行 `<=180L`**）：严格对齐 `canon/06` & `canon/07`（避风山谷西靠断崖/北贴猎杀铁网/仅东门外通、严禁将 `B01` 周村长棚屋混称 03 号掩体、零 719 旗帜/机甲剧透），完整交付 ① 西侧 `+8~+18m` 乱石断崖 + 村内三级高差阶梯（`T1 +1.6m / T2 0.0m 含 -0.55m 干涸排洪沟 / T3 +0.9m`）与五材混排去重复方案；② `B01~B05` 告别平顶灰盒的多折斜顶商业 Lowpoly 剪影与门口退进灰空间；③ 直驱 `Art T-GW-20261217-007` 的 4 张必出原画（全景鸟瞰 / 主街与 B01·B02 玩家低机位 / B05 车牌哨塔与东门防线 / B01 20m 宽阔地下室 Boss 战场）精确机位/焦段/前中远三层构图/60-30-10 色盘与三条退稿红线。自检 0 违禁旧称/0 串人/0 盘符/0 业务改码（稳守 `v0.4.0.1`）/0 二进制入 Git/0 触碰中台/0 自行 Git，官方三层零拷贝单测 `110/110 PASS`，已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261217-006-DES`。Next Plan：验收后交 `Art T-007` 绘制 4 张原画并报人类审定，过审前严禁 `Dev` 动场景代码。

### [DONE] T-GW-20261216-007 | [P0·决策#81 轻3A拂晓冲刺·纯.md] 钢骨村 10 分钟 MVP 轻 3A 手感打击感、演出与 60 帧体验精修策划总案（含 2 支 H3 标杆提示词）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 22:34
- **dispatched_at**: 2026-12-16 22:34
- **completed_at**: 2026-12-16 22:35
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-16_决策81_钢骨村轻3A手感打击感与60帧体验精修总案.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `89/100`，附写实 `W`），落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策81_钢骨村轻3A手感打击感与60帧体验精修总案.md`（`GD-GW-LIGHT3A-081`，115 行 `<=220L`）与 2 支仓外 MiniMax H3 T2VA 英文标杆 JSON（`../SharedAssets/art-concepts/FeiTuGameWorld/light3a_h3_benchmark/shot01_steelbone_dusk_combat_h3.json`、`shot02_basement_giant_rat_boss_h3.json`）：完整覆盖 UE5 双预设（默认 `souls_weighty` ↔ `tactical_lyra` `0ms` 热切 + `feel.Preset` + 持久化）与 5 态 `CameraMode` + 25cm 台阶/主角专属 Foot IK、彻底废除粉色长方片改四层战术危险环+巨鼠红目暴闪+打击感六件套（含 `0ms` 冷铁 / `45ms` 轻 / `75ms` 重处决顿帧与 8 类 WebAudio Cue）、10 分钟零冷场心流精修、PC/Pad/Mobile 全端 `>=60 FPS`（`DC<=75/65/55`）五步减负与 DRS 滞回策略。自检 H3 语法 2/2 PASS、0 违禁旧称/0 串人/0 盘符/0 业务改码/0 二进制进 Git/0 触碰中台/0 自行 Git、官方零拷贝单测 `105/105 PASS`，已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261216-007-DES` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。Next Plan：待验收后立交 `Dev` 冲刺 `v0.4.0.0`。

### [DONE] T-GW-20261215-002 | [P0·决策#72·纯.md] 差异化定调 + 「钢骨村 10 分钟真 MVP 魂系箱庭关卡」总规划（先场景→动线→建筑功能→最后美术）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:10
- **dispatched_at**: 2026-12-15 15:10
- **completed_at**: 2026-12-15 15:15
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-15_决策72_钢骨村10分钟真MVP魂系箱庭关卡总规划.md`
- **reply**: ✅ 已完工并置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `89/100`，附写实 `W`），正式落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`（`GD-GW-SOULS-MVP-072`，220 行 / 38.2 KB）：严格按四步顺序交付 ① `GameWorld` 弱剧情动作箱庭差异化宣言（前期纯人类装备、719 才得机甲）、10 分钟黄金心流分段表与兼容现网 `0,0` 区块 + `20m×20m` 地下室的 ASCII 俯视拓扑；② 暖笼灯/路障/水塔/巨爪血痕四重无 UI 防迷路动线 + 10 项纯人类物资表 + 2 只伏击变异鼠精确参数；③ 逐栋建筑强制操作教学矩阵 + 地下室大变异老鼠 Boss（`3.2m / 420 HP`）5 招完整招式表（含前摇/视听提示/伤害/无敌帧/撞柱硬直/后摇窗口）与 `FTEngine v0.5.3.0` 球体摄影机/`FT_PBR`/顿帧拖尾挂钩；④ 最后倒推 Synty 25 件复用槽位、新建资产清单（巨鼠 Boss 13 动作/普通变异鼠/20m 地下室/人类装备/清晰头模真残缺 NPC）与灯光色板。自检 0 违禁旧称/0 串人/0 盘符/0 改码/0 触碰中台/0 自行 Git（四柱净空数学校验 `minWallGap=4.95m, pillarClear=7.90m`；并发观测 `Dev` 正在迁移 `@ft/common/*` 未干涉），已同步 `Agent同步状态-策划.md` 并投递 `R-GW-20261215-002-DES` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。Next Plan：待验收后并发派发 `Art` 定妆与 `Dev` 白盒实装。

### [DONE] T-GW-20261208-003 | [P0·决策#30] 策划领航首单：先找回项目记忆，统筹设计 GameWorld MVP 玩法（场景/角色/UI/特效/剧情）与下一版拆单清单
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 16:18
- **completed_at**: 2026-12-08 18:22
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-08_制定GameWorld_MVP持续完善规划与迭代拆单清单.md`
- **reply**: ✅ 已完成项目继承记忆恢复与首单交付，落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_MVP持续完善规划与迭代拆单清单.md`（`GD-GW-MVP-001`），完整覆盖现状诊断、`v0.2.1.0` 体验口径、`v0.2.2→v0.3.0` 4 版 19 条可执行拆单表、致 Art/QA 体验对齐表及 3 条附 SWOT 待决项；自检 0 代码改动 / 0 二进制 / 0 历史旧称 / 0 自行 Git，已同步 `Agent同步状态-策划.md` 并投递 `[PENDING] R-GW-20261208-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md` 待验收。

### [DONE] T-GW-20261209-004 | [P0·决策#38] 输出《GW 东村口张远三人抵达与陈姐接应剧情演出策划案》（含完整 .story.json 配置规格与 B05 哨塔怪/搜刮箱校准规格）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 12:52
- **completed_at**: 2026-12-09 13:02
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-09_GW东村口张远三人抵达与陈姐接应剧情演出策划案.md`
- **reply**: ✅ 已完工并按工单 v3.1 置独立工单为 `[REVIEWING]`（自评 `95/100`），正式落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`（`GD-GW-STORY-001`）：含东村口张远 3 人组（含新增 `npc_thin_man` 与双态外观/坐标/ID 映射）、可直接落盘的 `ch0_zhangyuan_arrival.story.json`（Schema v1.0 Node 校验 PASS：`4 actors / 7 steps`，附 B04 北门零穿墙命名锚点表）、B05 怪校准（`1002` 四足猎犬 + `1004` Forma 兜底 + 墙体 LOS 禁隔墙打 + A* 绕西铁门寻路 + 死后 `uHitFlash=0`）与 B05 旁侧 3 处搜刮箱实体/碰撞校准、以及致 QA 5 条实机验收检查点。自检 `44/44` 单测全绿、0 旧称、0 改码、0 二进制、0 自行 Git，已投递 `R-GW-20261209-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。Next Plan：建议验收后立即放行 `Dev_FeiTuGameWorld`（`T-GW-20261209-005`）实装 `v0.2.3.0`。

### [DONE] T-GW-20261209-009 | [P0·决策#39] 用 MiniMax H3 输出《动作版「钢骨村全貌」H3 标杆提示词与特色打磨方案》（强化围合/NPC生态/室内头灯/空中微尘/强罗盘指引）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 14:18
- **completed_at**: 2026-12-09 14:21
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-09_GW钢骨村全貌H3标杆与特色打磨方案.md`
- **reply**: ✅ 已完工并按工单 v3.1 置独立工单为 `[REVIEWING]`（自评 `96/100`），正式落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_钢骨村全貌H3标杆与特色打磨方案.md`（`GD-GW-SB-H3-001`）：完整交付 ① 动作版 vs RPG 版钢骨村立体探索差异化定位；② 3 支严格遵循 `h3-prompt-writing` 规范的动作版全貌/村道室内/哨塔攀爬 `T2VA` 提示词（自动语法检核 `3/3 PASS`）；③ `x∈[10,92.5]×z∈[11,95.5]` 9 段四面围合（入 `steelbone_village.scene.json` 且避开 `B05` 望远镜视线）、扩充至 `10~13` 位正典有名有姓村民 NPC（0 挡门/0 挡护送）、`B01~B05` 10 处暖色工业笼式头灯（严守进屋不暗化）与 `1 DC` 空中微尘参数；④ 顶部 `180°` 滚动军用方位罗盘 + 村民头顶小名字框与 `?`/`!` 图标双视口规格及致 QA 5 项检查点。自检 `50/50` 单测全绿、0 旧称、0 改码、0 二进制、0 自行 Git，已投递 `R-GW-20261209-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。Next Plan：建议验收后立即放行 `Dev_FeiTuGameWorld`（`T-GW-20261209-010`）实装 `v0.2.4.0`。

### [DONE] T-GW-20261210-001 | [P0·决策#44·圆桌评审 M-20261210-001] 从动作探索版视角评审 FT 废土引擎 Phase F 渲染路线（地形/水体/涉水手感/可劈开交互浓雾玩法）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-10 09:18
- **completed_at**: 2026-12-10 09:22
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-10_圆桌评审M-20261210-001_GW视角PhaseF渲染与交互玩法意见.md`
- **reply**: ✅ 已完工并按工单 v3.1 置独立工单为 `[REVIEWING]`（自评 `96/100`），落盘 49 行精炼 1 页纸评审 `FeiTuGameWorld/SimpleFileBrain/GameDesign/PhaseF渲染路线评审意见-GW策划.md`：明确同意按 `Phase F1→F2→F3` 推进，锁定公路 `RoadSpline`/白河浅滩 `RiverSpline`/白河断桥可劈开酸雾与 `DeformStamp` 弹坑掩体三大高价值动作玩法场景，揪出原案 `7m` 机甲口径并校准为正典 `2.2~2.8m` 外骨骼，微调防黏手涉水曲线（小腿 `1.00→0.80`/齐腰 `0.80→0.58`+翻滚耗精与短滑步）及 `10s` 上岸湿润，建议 `BoxSceneFog` 暴露零回读 CPU `sampleFogDensity(x, z)` 并严守室内不压暗红线。自检 `55/55` 单测 PASS、0 旧称、0 改码、0 二进制、0 自行 Git，已通过 `--no-wake` 投递 `R-GW-20261210-001`。Next Plan：无，待 `PM_Ops_FeiTuGameWorld` 验收收口。

### [DONE] T-GW-20261213-006 | [P0·决策#63 Stage 1·纯文档零改码] 输出《GW 钢骨村与村外正式见玩家级打磨与引擎实战探雷方案》（含 FTEngine v0.2.5~v0.3.1 全特性榨干清单）
- **from**: PM
- **to**: Designer_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 20:58
- **completed_at**: 2026-12-13 21:00
- **write_domain**: design
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-13_决策63_钢骨村与村外正式见玩家级打磨与引擎实战探雷策划案.md`
- **reply**: ✅ 已完工并按工单规范置独立工单为 `[REVIEWING]`（纪律第 24 条 85~90 基准自评 `88/100`，附写实 `W`），正式落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`（`GD-GW-POLISH-063`，182 行）：完整交付 ① 钢骨村 `B01~B05` 动线精修、13 位正典村民三层递进对话 + `ambientBark`、4 处精准锚点新互动点（数学验证 0 挡门/0 挡护送/0 遮 B05 望远镜）与双轨罗盘 5 分钟引导闭环；② 村外 4 大探索点（`1,0` 废车阵、`2,0` 青岩西 6 怪 `CombatToken` 满编阵、`2,1` 白河浅滩动态水波涉水与四足 Boss、`-1,0` 废铁沟草浪补齐 2 箱）及安全区 `r=42m` 防卡门脱战节奏；③ `FTEngine v0.2.5.0~v0.3.1.0` 11 项全特性榨干接入表（`E-01~E-11`，拆分为 Batch 1 立即可接 `v0.2.5.0` 与 Batch 2 承接 `v0.2.6.0~v0.3.1.0`）；④ 致 `QA` 10 条高危组合探雷用例（`MINE-01~MINE-10`）；⑤ 4 行 SWOT 与三批施工优先级。自检 0 违禁旧称、0 业务改码、0 二进制、0 触碰中台、0 自行 Git，`node --test` 实测 `71/72 PASS`（仅 `TC-V0250-01` 因上游 `../FTEngine` 已先升 `v0.2.5.0` 与旧锁 `v0.2.0.1` 漂移属预期，反证 `E-01` 首单必要），已同步 `Agent同步状态-策划.md` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-006`。Next Plan：待 `PM_Ops_FeiTuGameWorld` 验收并与 `Art T-GW-20261213-007` 合流后派发 `Dev → QA`。
