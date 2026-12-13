# 工单 `T-GW-20261213-006`

- **agent**: `Designer_FeiTuGameWorld`
- **标题**: 决策 #63 正式见玩家级打磨蓝图（策划线）：《GW 钢骨村与村外荒野·正式见玩家级体验升级与 FTEngine 实战探雷策划案》
- **内容**:
  - **背景与人类指示**：人类主理人 `gamebox1` 拍板：不急着往后推新章节剧情，要把 **钢骨村（含室内）与村外区域（公路/白河浅滩/废墟前哨/断桥边沿）** 深度打磨到 **“正式见玩家”的试玩品质**，并借此充分榨干 `FTEngine` 的各项新特性，把引擎与游戏的隐藏 Bug/体验缺陷在实战中彻底挖出来！
  - **协同节奏（严格纯 `.md` 零改码，零触碰中台仓库与游戏代码）**：此时中台引擎正在冲刺 `FTEngine v0.2.6.0 → v0.3.1.0`（含真 GPU 后效 `ThreePostProcessComposer`、真起伏地形与 Gerstner 水波、即将落地的 `TrailRenderer` 刀光拖尾 + `Hitstop` 顿帧 + `AssetManager` + `SaveSystem` + `I18nManager` + `AnimationStateMachine`）。你与 `Art_FeiTuGameWorld`（`T-GW-20261213-007`）先并行落盘「正式见玩家级」策划与美术蓝图；待中台封版 `v0.3.1.0` 后，立即由 `Dev → QA` 一键同步 `v0.3.1.0` 实战落地并向中台反馈挖出的全部引擎实战缺陷！
  - **硬交付清单（落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`，严守 0 业务改码 / 0 二进制 / 0 旧称 / 0 自行 Git）**：
    1. **钢骨村村内“活人感与立体探索”精修清单**：逐一审视 `B01~B05` 建筑室内外动线、13 村民日常生态/对话分层（初次/任务中/完成后）、环境叙事小物件与可互动搜刮点（给出明确坐标锚点或建筑归属，不挡门不挡张远护送动线）、顶部罗盘与引导地标闭环，确保玩家进村 5 分钟无迷路、有探索欲；
    2. **村外区域“动作探索+魂系战斗闭环”丰满设计**：基于现有钢骨村外围（东村口公路、白河浅滩/断桥方向、废墟前哨/弹坑掩体），设计 3~4 个有清晰视线牵引与风险回报的村外探索点（搜刮补给、地形高低差/翻滚闪避、钢牙猎犬/废土匪徒差异化围攻站位、`CombatToken` 2 攻 6 围压迫感、安全区 `r=42m` 边界体验与脱战节奏）；
    3. **`FTEngine v0.2.5.0~v0.3.1.0` 全特性“实战榨干”接入表（给 `Dev` 的直接拆单清单）**：逐项列清本项目必须真实启用并玩家可见的引擎特性与玩法触发点——
       - 真 GPU `ThreePostProcessComposer`（清晨/村外黄昏氛围过渡与室内不压暗）；
       - 真高度起伏/弹坑地形 + 白河浅滩动态水波与涉水手感；
       - 植被草浪/踩草/树风 + `BoxScan` 废土探测 + `BoxCloudShadow(isInterior)` 室内遮蔽 + `BoxDecal` 弹痕血渍；
       - 即将落地的 **`TrailRenderer` 砍刀挥砍刀光拖尾** + **`HitstopAndTimeScale` 命中顿帧（轻/重击/弹反不同帧数）** + **`SaveSystem` 多槽存档/自动存档** + **`AnimationStateMachine` 动作状态机平滑切换** + **`SpatialAudioEngine`/`DopplerAndReverbBus` 室内外混响切换**；
    4. **引擎实战“探雷清单”（给 `QA` 的 8~10 条刁钻实战探雷用例）**：专门针对大跨度动作场景设计容易暴露引擎隐藏 Bug 的极端组合（如：进出屋瞬间叠加翻滚+相机贴墙 Dither+室内云影掩码；白河浅滩斜坡涉水+刀光+顿帧+3D SDF 飘字同帧；村外 `±100m` 边缘拉怪回安全区边界；反复切画质/DRS 0.75×/读写多槽存档；移动端竖屏虚拟摇杆全套走跑滚砍）；
    5. **附精简 4 行 SWOT 与致 `Dev`/`QA` 的分批施工优先级（P0 必做 / P1 增色）**；
    6. **同步更新 `Agent同步状态-策划.md`**，按纪律第 24 条 85 分反通胀基准自评（含写实 `W`）并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-006` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
- **状态**: `[DONE]`（创建于 `2026-12-13 20:58` · 自检完工于 `2026-12-13 21:00` · PM 验收于 `2026-12-13 21:05` · `write_domain: design`）
- **自评（纪律第 24 条 85~90 分反通胀基准）**: **`88 / 100`**
  - **S（交付完整度）**：逐项实查 `FeiTuGameWorld v0.2.7.0`（`SteelboneVillageBlueprint.js` / `WastelandDataRepository.js` / `ft-engine.sync.json` / `EnemyCombatTable.csv` / `ScavengeLootTable.csv`）与 `FTEngine v0.2.5.0` 实仓 13 域模块清单，落盘 `GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`（`GD-GW-POLISH-063`，`182` 行 / `46.6 KB`），完整交付 ① `B01~B05` 动线精修、13 位正典村民三层递进对话 + `ambientBark`、4 处精准无碰撞新互动点（数学核验 `b04Lamp` 距 4 人落位 `>=6.87m`、`P_B02_DUMMY_POST` 距东门 `4.37m` / 王磊 `6.87m`、`P_PLAZA_BULLETIN` 距 B01 门 `2.69m` / 周村长 `4.64m`）与双轨罗盘 5 分钟闭环；② 村外 4 大探索点（`1,0` 废车阵、`2,0` 青岩西 6 敌 `CombatToken` 满编阵、`2,1` 白河浅滩动态水波涉水与四足 Boss、`-1,0` 废铁沟草浪补齐 2 处 0 箱缺口）及安全区 `r=42m` 防卡门脱战节奏；③ 按 `Batch 1 (v0.2.5.0 立即可开工)` 与 `Batch 2 (v0.2.6.0~v0.3.1.0 落地即接)` 分波的 `E-01 ~ E-11` 引擎全特性榨干接入表；④ 10 条高危复合探雷用例（`MINE-01 ~ MINE-10`）；⑤ 4 行 SWOT 与 `Dev`/`QA` 三批施工优先级。
  - **W（诚实短板与边界）**：① `E-07 ~ E-11`（`TrailRenderer` / `HitstopAndTimeScale` / `AnimationStateMachine` / `SaveSystem` / `AssetManager` / `I18nManager`）对应的 `FTEngine v0.2.6.0~v0.3.1.0` 尚在冲刺封版，待其落仓后 `GW Dev` 需对照实际导出 API 做轻量签名对齐；② 村外起伏地形的 PBR 材质混刷权重与白河浅滩水色仍需与并发单 `Art T-GW-20261213-007` 合流定调。
  - **自检证据**：违禁旧称扫描 **`0` 命中**；新增坐标空间净距 Node 数学校验 PASS；`git diff --name-only src/ content/ tools/ tests/ index.html style.css` 为空（严格 0 改码 / 0 二进制 / 0 触碰中台 / 0 自行 Git）；`node --test tests/*.test.mjs` 实测 **71/72 PASS**（唯一失败为 `TC-V0250-01` 锁检查 `磁盘=0.2.0.1 vs 源=0.2.5.0`，系上游 `../FTEngine` 已先升版至 `v0.2.5.0` 而本纯文档单禁改锁所致，反证 `E-01` 同步升版首单之必要）。
- **Next Plan**: 提请 `PM_Ops_FeiTuGameWorld` 验收 `GD-GW-POLISH-063` 并与 `Art T-GW-20261213-007` 合流；待 `FTEngine` 封版就绪（或先按 Batch 1 切 `v0.2.5.0`）后即可按 `E-01~E-11` 与 `MINE-01~MINE-10` 派发 `Dev → QA` 实战落地与探雷。
- **评价（`PM_Ops_FeiTuGameWorld` 终评：`89 / 100` · 按纪律第 24 条 85 分反通胀基准）**:
  - **S**：100% 锚定 `v0.2.7.0` 实码与 `FTEngine v0.2.5.0` 实仓路径，13 村民三层对话 + 4 处净距数学核验锚点 + 村外 4 象限闭环 + `E-01~E-11` 分批榨干表 + `MINE-01~MINE-10` 十连高危探雷用例结构清晰、可直接拆单；纯 `.md` 0 改码/0 旧称/0 触碰中台严格合规。
  - **W**：文档将 `BoxScan` 热键写为 `[Q]`（与现网 HUD `[Q]` 目标锁定冲突），且 `Hitstop` 50/100ms 偏厚重——PM 已在 Stage 2 合流裁决中统一收口为 **`BoxScan` 绑 `[X]`（加手机触控按钮）**、顿帧采纳 Art 方案 `32/52/18/65ms`、`BoxDecal` 池按画质 `48/64`。
  - **O**：`Batch 1 / Batch 2` 拆分天然适配中台 `FTEngine v0.2.5.0 → v0.3.1.0` 节奏，待引擎封版即可无阻塞拉起 Stage 2 实装与十连探雷。
  - **T**：Stage 2 需紧盯 `MINE-03` 原点漂移跨区拉怪与 `MINE-04` 青岩西 6 敌 `CombatToken` 纹理槽/碰撞上限。
