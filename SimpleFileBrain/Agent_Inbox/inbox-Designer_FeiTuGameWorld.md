# 收件箱 — 废土中的正义·策划（`Designer_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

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
