# Agent 同步记录 — 废土中的正义·策划（`Designer_FeiTuGameWorld` · 已继承中台历史策划资产）

> **架构定位**：本项目 5 席小队专职策划，独占维护 `FeiTuGameWorld/SimpleFileBrain/GameDesign/`（不再与其他项目反复切脑！）。  
> **当前代码基线**：`../../` **v0.2.0.0 (`66b7cb8`)** · **跨层红线**：严禁直接联系中台 4 席，跨层需求统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops`。

## 1. 已无损继承与持续维护的专属设计案（`GameDesign/`）
- **[领航总纲] [`GW_MVP持续完善规划与迭代拆单清单.md`](../../GameDesign/GW_MVP%E6%8C%81%E7%BB%AD%E5%AE%8C%E5%96%84%E8%A7%84%E5%88%92%E4%B8%8E%E8%BF%AD%E4%BB%A3%E6%8B%86%E5%8D%95%E6%B8%85%E5%8D%95.md)**（`GD-GW-MVP-001` · `v0.2.1 → v0.3.0` MVP 持续完善路线与 19 条可执行拆单真源）
- **[决策#38 剧情/B05规格] [`GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`](../../GameDesign/GW_%E4%B8%9C%E6%9D%91%E5%8F%A3%E5%BC%A0%E8%BF%9C%E4%B8%89%E4%BA%BA%E6%8A%B5%E8%BE%BE%E4%B8%8E%E9%99%88%E5%A7%90%E6%8E%A5%E5%BA%94%E5%89%A7%E6%83%85%E6%BC%94%E5%87%BA%E7%AD%96%E5%88%92%E6%A1%88.md)**（`GD-GW-STORY-001` · 东村口 3 人组实体、`ch0_zhangyuan_arrival.story.json` Schema v1.0、B05 怪 LOS+A* 与搜刮箱校准及 QA 5 项实拍检查点）
- **[决策#39 钢骨村全貌H3标杆] [`GW_钢骨村全貌H3标杆与特色打磨方案.md`](../../GameDesign/GW_%E9%92%A2%E9%AA%A8%E6%9D%91%E5%85%A8%E8%B2%8CH3%E6%A0%87%E6%9D%86%E4%B8%8E%E7%89%B9%E8%89%B2%E6%89%93%E7%A3%A8%E6%96%B9%E6%A1%88.md)**（`GD-GW-SB-H3-001` · 动作版 vs RPG 差异化、3 支 MiniMax H3 提示词、9 段四面围合、13 位正典村民生态、室内 10 处暖色头灯与 1 DC 微尘、顶部军用罗盘与头顶 `?`/`!` 规格）
- **[决策#44 Phase F 评审] [`PhaseF渲染路线评审意见-GW策划.md`](../../GameDesign/PhaseF%E6%B8%B2%E6%9F%93%E8%B7%AF%E7%BA%BF%E8%AF%84%E5%AE%A1%E6%84%8F%E8%A7%81-GW%E7%AD%96%E5%88%92.md)**（`M-20261210-001` · 动作版地形/水体/涉水手感/可劈开浓雾玩法 1 页纸评审意见与 3 项必采校准）
- [`v0.1.2.0-切片玩法落地拆解与自驱工单草案.md`](../../GameDesign/v0.1.2.0-%E5%88%87%E7%89%87%E7%8E%A9%E6%B3%95%E8%90%BD%E5%9C%B0%E6%8B%86%E8%A7%A3%E4%B8%8E%E8%87%AA%E9%A9%B1%E5%B7%A5%E5%8D%95%E8%8D%89%E6%A1%88.md)
- [`切片-GW01-03号掩体室内外探索与灯光切换.md`](../../GameDesign/%E5%88%87%E7%89%87-GW01-03%E5%8F%B7%E6%8E%A9%E4%BD%93%E5%AE%A4%E5%86%85%E5%A4%96%E6%8E%A2%E7%B4%A2%E4%B8%8E%E7%81%AF%E5%85%89%E5%88%87%E6%8D%A2.md)
- [`切片-GW02-废墟公路与青岩镇建筑群巡逻激战.md`](../../GameDesign/%E5%88%87%E7%89%87-GW02-%E5%BA%9F%E5%A2%9F%E5%85%AC%E8%B7%AF%E4%B8%8E%E9%9D%92%E5%B2%A9%E9%95%87%E5%BB%BA%E7%AD%91%E7%BE%A4%E5%B7%A1%E9%80%BB%E6%BF%80%E6%88%98.md)
- [`切片-GW03-白河断桥轻机枪猎头Boss战与红披风夺回.md`](../../GameDesign/%E5%88%87%E7%89%87-GW03-%E7%99%BD%E6%B2%B3%E6%96%AD%E6%A1%A5%E8%BD%BB%E6%9C%BA%E6%9E%AA%E7%8C%8E%E5%A4%B4Boss%E6%88%98%E4%B8%8E%E7%BA%A2%E6%8A%AB%E9%A3%8E%E5%A4%BA%E5%9B%9E.md)
- [`多人联机_本地同屏与平行世界网络机制设计案.md`](../../GameDesign/%E5%A4%9A%E4%BA%BA%E8%81%94%E6%9C%BA_%E6%9C%AC%E5%9C%B0%E5%90%8C%E5%B1%8F%E4%B8%8E%E5%B9%B3%E8%A1%8C%E4%B8%96%E7%95%8C%E7%BD%91%E7%BB%9C%E6%9C%BA%E5%88%B6%E8%AE%BE%E8%AE%A1%E6%A1%88.md)
- [`第一章核心可玩切片总览与数值规格.md`](../../GameDesign/%E7%AC%AC%E4%B8%80%E7%AB%A0%E6%A0%B8%E5%BF%83%E5%8F%AF%E7%8E%A9%E5%88%87%E7%89%87%E6%80%BB%E8%A7%88%E4%B8%8E%E6%95%B0%E5%80%BC%E8%A7%84%E6%A0%BC.md)
- [`钢骨村场景建筑探索与随机奖励设计案.md`](../../GameDesign/%E9%92%A2%E9%AA%A8%E6%9D%91%E5%9C%BA%E6%99%AF%E5%BB%BA%E7%AD%91%E6%8E%A2%E7%B4%A2%E4%B8%8E%E9%9A%8F%E6%9C%BA%E5%A5%96%E5%8A%B1%E8%AE%BE%E8%AE%A1%E6%A1%88.md)

## 2. 中台公共只读规范库（直接复用，严禁重复造轮子）
- 正典世界观真源：`../../../SimpleFileBrain/WorldLore/canon/`（严守真名「张远」「王猛」、合规地名与「天启」称谓）
- 军迷向硬核机制种子库：`../../../SimpleFileBrain/GameDesign/军迷向硬核机制种子库.md`
- 标准防眩晕 3rd 摄影机规范与 H3 提示词：`../../../SimpleFileBrain/GameDesign/标准第三人称防眩晕摄影机控制规范与H3试玩提示词.md`
- 钢骨村 GW & RPG 共用 H3 目标场景标杆：`../../../SimpleFileBrain/GameDesign/钢骨村_GameWorld与RPG共用目标场景H3标杆视频提示词与迭代蓝图.md`
- MiniMax H3 玩法切片手册：`../../../SimpleFileBrain/GameDesign/MiniMax-H3玩法纵向切片使用手册.md`

## 3. 工作日志
- **2026-12-08（建档）**：完成从旧中台 `GameDesigner` 的项目记忆无损交接，待命随时激活开工。
- **2026-12-08 18:22（`T-GW-20261208-003` 首航完工）**：完成身份认领与全部项目记忆恢复（通读 7 份继承设计案、`QA` 19 帧体验体检报告、`Art` `ART-GW-MVP-001` 清单、现网 `v0.2.0.0` 关键源码及中台正典/H3/军迷/相机规范），正式落盘《`FeiTuGameWorld` MVP 持续完善规划与 `v0.2.1 → v0.3.0` 迭代拆单清单》（`GameDesign/GW_MVP持续完善规划与迭代拆单清单.md`），统筹产出 5 大板块（含 15~30 分钟 MVP 现状诊断、`v0.2.1.0` 体验验收口径、`v0.2.2~v0.3.0` 4 版 19 条可执行拆单表、致 Art/QA 体验对齐表与 6 套实机体验剧本、3 条附 SWOT 待决事项）；自检 0 代码改动、0 二进制、0 历史旧称、0 自行 Git，已投递 `R-GW-20261208-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md` 待验收。
- **2026-12-09 13:02（`T-GW-20261209-004` 决策 #38 完工）**：实查 `v0.2.2.0` 源码坐标（`SteelboneVillageBlueprint.js` / `WastelandDataRepository.js` / `SteelboneVillageBuilder.js` / `SharedVillageAssetLoader.js`）并严格对齐 `FTStoryEditor` `.story.json` Schema v1.0 与正典定案，正式落盘《`GW` 东村口张远三人抵达与陈姐接应剧情演出策划案》（`GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`，`GD-GW-STORY-001`）：补齐东村口 3 人组实体配置（含新增 `npc_thin_man`）、完整 `ch0_zhangyuan_arrival.story.json` 标准剧本与绕 B05 北侧走 B04 北常开门的零穿墙命名锚点表、B05 怪校准（`1002` 四足猎犬 + `1004` Forma 兜底 + 墙体 LOS 禁隔墙打 + A* 绕门洞寻路 + 死后 `uHitFlash=0`）与 B05 旁 3 处搜刮箱实体/碰撞校准、及致 QA 5 条实拍验收点。自评 `95/100`，独立工单置 `[REVIEWING]`，Node 提取 JSON 校验 PASS、正典零旧称、`44/44` 单测全绿、0 改码/0 自行 Git，已投递 `R-GW-20261209-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md` 待验收。
- **2026-12-09 14:21（`T-GW-20261209-009` 决策 #39 完工）**：按 `h3-prompt-writing` 技能与现网 `v0.2.3.0` `steelbone_village.scene.json` 实码坐标，正式落盘《动作版「钢骨村全貌」H3 标杆提示词与特色打磨方案》（`GameDesign/GW_钢骨村全貌H3标杆与特色打磨方案.md`，`GD-GW-SB-H3-001`）：确立与 RPG 差异化的「立体攀爬探索围合聚落」定位、产出 3 支 `T2VA` MiniMax H3 提示词（自动语法验证 `3/3 PASS`）、补齐 `x∈[10,92.5]×z∈[11,95.5]` 9 段四面围合与 `10~13` 位正典村民 NPC（丁兰/王磊/陈小曼/冯老伯/季墨/苏禾）、`B01~B05` 10 处室内暖色头灯（严守进屋不压暗红线）+ 1 DC 空中废土微尘、顶部 `180°` 滚动军用方位罗盘 + 村民头顶小名字框与 `?`/`!` 图标双视口规格及致 QA 5 项检查点。自评 `96/100`，独立工单置 `[REVIEWING]`，`50/50` 单测 PASS、0 旧称/0 改码/0 自行 Git，已投递 `R-GW-20261209-009` 待验收。
- **2026-12-10 09:22（`T-GW-20261210-001` 决策 #44 圆桌评审 `M-20261210-001` 完工）**：精读中台《FT 废土引擎渲染路线与地形/水体/交互雾技术设计案 v1.0》，落盘 49 行 1 页纸评审《`PhaseF渲染路线评审意见-GW策划.md`》：明确同意按 `Phase F1→F2→F3` 推进并提出 3 项必采校准（① 正典 `2.2~2.8m` 外骨骼身高口径勘误；② 动作版防黏手涉水减速与翻滚/滑步耗精曲线 + `10s` 上岸湿润；③ `BoxSceneFog` 增补零 GPU 回读 CPU `sampleFogDensity(x, z)` 标量接口联动潜行/毒雾与劈雾玩法，严守室内不压暗红线）。自评 `96/100`，`55/55` 单测 PASS、0 旧称/0 改码/0 自行 Git，已带 `--no-wake` 投递 `R-GW-20261210-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
