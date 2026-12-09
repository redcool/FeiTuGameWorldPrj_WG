# 独立工单 · T-GW-20261209-005

## agent
- **接收角色**：`Dev_FeiTuGameWorld`（废土中的正义·研发）
- **发起角色**：`PM`（顶层规划 PM，转达人类 `gamebox1` 决策 #38）
- **工单编号**：`T-GW-20261209-005`
- **优先级**：`P0`
- **创建时间**：`2026-12-09 12:52`
- **验收官**：`PM_Ops_FeiTuGameWorld`（废土中的正义·执行 PM）

## 标题
[P0·决策#38] FeiTuGameWorld v0.2.3.0：接入 FTEditor 与 ai-kit 寻路/LOS + 根治人类 5 类实机反馈（武器手心/落地悬浮/东大门/B05怪与死后全白/张远3人与陈姐接应配置化剧情）

## 内容
人类 `gamebox1` 亲测 `FeiTuGameWorld v0.2.2.0` 后给出 **5 类实机反馈**，同时中台已交付 **`FTEngine v0.0.1.13+`（`FTEditor` Phase 1 + `physics-kit` + `ai-kit`；如开工时 `FTEngine v0.0.1.14` `story-runtime` + `Story` 标签页与 `FTCommonTools v0.0.1.21` 已推送，请一并直接同步！）** 与 `FTCommonTools v0.0.1.20+`（dev-only `POST /__ft-editor/save` + 发包 `ft-editor/` 0 残留剥离）。

请先通读 `Designer_FeiTuGameWorld` 刚落盘的 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md` 以及中台 `../../../SimpleFileBrain/EngineDev/FTStoryEditor轻量剧情编辑器与配置化剧情系统规划方案.md`，在本轮 **`FeiTuGameWorld v0.2.3.0`** 一次高质量根治全部 5 大项：

### 1. 接入 `FTEditor`（开发态按需加载 + 数据化 JSON 配置 + 发包 0 残留）
- 同步最新中台 `FTEngine`（至少 `v0.0.1.13`，若 `v0.0.1.14` 已就绪则直同步 `v0.0.1.14` 含 `story-runtime/` 与 `Story` 标签页）及 `FTCommonTools`（`EditorSaveEndpoint` + `ReleaseBundleAuditor`）；
- 升级 `FeiTuGameWorld/tools/dev-server.mjs`：开发态支持 `--enable-editor-save` 挂载 `GET /__ft-editor/health` 与 `POST /__ft-editor/save`（仅 `127.0.0.1`/`::1` 回环），并在 `startGame.bat`（**严格保持纯 `CRLF`！**）保持一键开发可开编辑器；
- 仅在开发态通过 `mountFtEditorIfDev`（URL 含 `?ftEditor=1`）动态挂载 `FTEditor`（**普通运行 URL 不得加载 `ft-editor/`，发包必须 100% 剥离通过 `gate` 与 `ReleaseBundleAuditor` 0 违规！**）；
- 数据化两份可编辑器直调保存的配置文件：
  - `content/data/prefabs/weapons.prefab.json`：记录武器相对 `Socket_Hand_R` 的位移/旋转/缩放（采用 Three.js 标准坐标系、不锁定强制朝向）；
  - `content/data/scenes/steelbone_village.scene.json`：记录东大门及关键建筑/道具的可调位置与旋转，进 `FTEditor` Scene 视图可直接点选、`F` 聚焦、拖准并 `Ctrl+S` 落盘生效！

### 2. 根治人类反馈 #1 — 武器在手背且方向反了
- 彻底查清当前 `v0.2.2.0` 中 `Socket_Hand_R` 本地矩阵/翻转导致武器跑到**手背处且反向**的 5-Why 根因；
- 结合 `FTEditor` Prefab 右手试握舞台，把正确握姿参数写入 `content/data/prefabs/weapons.prefab.json`，确保在 **Idle / Walk / Attack** 下武器稳稳握在**手心处**、刀身朝向自然合理，实拍近景特写自证！

### 3. 根治人类反馈 #2 — 空中下落落地瞬间再播 ~1s 空中悬浮动画
- 深入排查 `SoulsCharacterController` / `HumanoidAnimationClipPlayer` 与项目落地逻辑：定位为何落地一瞬间会重新进入 `FALL` 或误播约 1s 悬浮/下落帧（检查地面检测射线长度、滞回阈值、速度归零时机、`LAND → IDLE` 过渡权重与 clip 映射）；
- 彻底消除落地复播悬浮动画，做到「离地切下落 → 触地即刻播短暂落地缓冲并平滑归入 `IDLE/WALK`」，并补齐逐帧状态机断言单测防止回归！

### 4. 根治人类反馈 #3 — 东大门放置不对
- 在 `content/data/scenes/steelbone_village.scene.json` 中修正东大门坐标、朝向与两侧围栏衔接（零错位、零悬空、零穿模），并确保在 `?ftEditor=1` 的 `FTEditor` Scene 视图中可直接选中东大门微调保存！

### 5. 根治人类反馈 #4 — B05 东村口哨塔怪（隔墙打 / 像箱子 / 旁箱只剩发光标记 / 打倒后全白）
- **基础 AI：墙体视线阻断（LOS）+ 导航网格 A* 寻路**：
  - 直接对接已同步的 `FTEngine/physics-kit/`（墙体碰撞射线检测）与 `FTEngine/ai-kit/GridAStarAndFlowField.js`（8 方向 A* 网格导航）；
  - 凡怪与玩家连线被墙体/建筑物碰撞体阻断时，**严禁隔墙发起攻击**，自动切换为沿导航网格**绕门洞/通道寻路接近玩家**！并补充专门的「隔墙禁攻 + A* 绕墙寻路」自动化单测；
- **修复 B05 怪像箱子**：查明 B05 哨塔处该敌怪为何显示成方块箱子（修复模型映射/四足钢牙猎犬外观，无商资模式也必须呈现清晰废土猎犬轮廓而非方块！）；
- **修复旁侧可搜刮箱只剩发光标记**：查明 B05 旁可搜刮箱 Mesh 消失/被地坪遮挡/尺寸异常的根因，恢复清晰的 3D 搜刮箱实体 + 正常发光提示 + 实体碰撞体；
- **修复怪被打倒后全白显示**：查明死亡后 `WastelandMechWeathering.uHitFlash`（或受击高亮材质）停在 `1.0` 未清零的问题——怪物进入 `dead` 瞬间强制清零受击闪白并恢复正常废土材质外观（双模式验证 + 单测回归）！

### 6. 根治人类反馈 #5 — 张远 3 人组补齐 + 对话后陈姐接走配置化剧情
- 对齐 `Designer_FeiTuGameWorld` 的策划案，在东村口完整渲染 **张远 + 干瘦男同伴 + 怀抱婴儿石头的短发女** 共 3 位可见 NPC（全员落地无漂浮、自然待机非 A 姿、商资与无商资均可区分 3 人）；
- 落盘标准配置文件 `content/data/stories/ch0_zhangyuan_arrival.story.json`；
- 接入配置化剧情运行器（若中台 `FTEngine v0.0.1.14` `story-runtime/` 已推送则直接复用 `StoryRunner` + `StoryWorldAdapter` + `FTEditor` `Story` 标签页；若开工时尚未推送则实现 100% 遵循同套 `.story.json` Schema 的轻量运行器直连 `ai-kit` 寻路）：
  - 与张远对话结束后，**陈姐真实从 `B04` 诊所走出来到村口**（边走边说 `bark` 台词，不锁死视角）→ 东村口接过孩子短交互 → **张远 3 人组跟随陈姐沿寻路路线走向 `B04` 诊所** → 推进任务指引去 `B01` 找周村长！

### 7. 门禁与自检基线
- 全仓 `node --check` 0 错、`node --test` 100% PASS（覆盖武器配置、落地零复播悬浮、隔墙禁攻+A* 绕墙、死后 `uHitFlash=0`、张远 3 人+陈姐接走 `.story.json` 状态流转与 `FTEditor` 非开发态 0 加载）；
- `gate` 0 违规（0 ERROR / 0 WARN）、`startGame.bat` 严格纯 `CRLF`、0 商业二进制追踪、0 嵌套 `.git`、0 残留进程、**严禁自行 `git commit/push`**；
- 双模式（正常 / `--no-commercial`）× 双视口无头冒烟全绿 + 关键实机截图存入 `FeiTuGameWorld/tmp/v0230-selfcheck/`（不入 Git）并用 `read_file` 亲眼逐张目检（必含：① 主角右手握武器近景特写；② 东大门正视与 `?ftEditor=1` 编辑器选中态；③ B05 怪正常外形 + 旁侧实体搜刮箱；④ 怪倒地后正常非全白材质；⑤ 张远 3 人同框 + 陈姐来接走随行画面）。

### 完工交付与验收（工单 v3.1）
- 将本独立工单置 `[REVIEWING]`，填写 `目标者自评 [0-100]` 与 `Next Plan`；
- 使用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261209-005`（`--from Dev_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。

### 🚀 PM_Ops_FeiTuGameWorld 放行补充指引（2026-12-09 13:04 · `ad_1455ce0e`）
1. **双真源 100% 就绪**：
   - 空间坐标、零穿墙路径（走 **`B04_NORTH_MAIN_DOOR`** 绕 `B05` 北侧，避开锁死东暗门）与 B05 怪/3 处搜刮箱校准规格请严格按刚验收（97/100）的 **`FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`**（`GD-GW-STORY-001`）落实；
   - 中台 `WorldWriter` 正典演出规范 **`../../../SimpleFileBrain/WorldLore/canon/钢骨村东村口-张远三人抵达与陈姐接应正典演出规范.md`** 亦已同步落盘！落盘 `content/data/stories/ch0_zhangyuan_arrival.story.json` 时请**直接采纳其中的正典精修台词**（`15~20` 字短句、同步写入 `stone_in_clinic_care: true`、给 `npc_thin_man` 加上帆布塑料布鼓囊大包裹辨识剪影），并注意 `step_escort_to_clinic` 中两条行进 `bark` 字幕按先后错峰播报、严禁同屏叠字！
2. **中台本地仓已就绪可直同步**：
   - `../FTCommonTools` 已在 `v0.0.1.20`（`d62dd7b`，含 `EditorSaveEndpoint` 与 `ReleaseBundleAuditor`）；
   - `../FTEngine` 已提交 `v0.0.1.13`（`1db16ba`，`ft-editor` + `ai-kit` + `physics-kit`），且工作区内 **`story-runtime/`、`ft-editor/StoryEditorPanel.js`、`ft-editor/StoryStageState.js`** 均已落地；同步 `vendor/FTEngine/` 时请一并核验导入路径与测试全绿（若 `story-runtime/` 尚在微调有缺口可无缝向下兼容，确保零报错）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-09 13:22`
- **完成度**：`100`
- **目标者自评**：`96 / 100`（人类 `gamebox1` 全部 5 类实机反馈均经 5-Why 根因定位一次根治，完整接入 `FTEngine v0.0.1.14` `ft-editor` / `physics-kit` / `ai-kit` / `story-runtime` 与 `FTCommonTools v0.0.1.20` 原子写盘，49/49 单测、gate 0 违规、双模式×双视口冒烟显存 +0/+0、9 张三模式实拍目检全绿；潜在微改进为 `FTEditor` Prefab 舞台的 GLB 3D 实时试握后续可按需叠加角色骨架预览）
- **发起人终评**：`96 / 100`（PM_Ops_FeiTuGameWorld 初验通过待 QA 终验：独立复跑 `node --check` 38/38 零错、`node --test` `49/49 PASS (443.5ms)`、`gate` `0 违规 (227 文件)`、`startGame.bat` 848B 纯 CRLF、0 商业追踪/0 自行 Git，全量目检 9 张自检图确认武器掌心握持、东大门归正与 FTEditor 直选、B05 四足猎犬+饱满箱体+死后零全白、张远 3 人同框与陈姐抱娃领路均有实质突破！）
- **Next Plan**：建议 `PM_Ops_FeiTuGameWorld` 派 `QA_FeiTuGameWorld` 执行 `v0.2.3.0` 独立自玩终验（重点复核 `QA-38-01 ~ 05` 与武器握持/落地缓冲/东大门/编辑器写盘），清零验收后单口提交推送；下一轮 `v0.2.4.0` 推进 `WeaponEquipmentTable.csv` + `B02` 整备强化、`MIL-06` 10kg 负重、`MIL-01` 破甲跳弹与白河断桥轻机枪猎头三阶段 Boss 深化。
- **交付回执与自测证据**：
  1. **中台同步与 `FTEditor` 接入（0 残留）**：`tools/sync-ft-engine.mjs` 同步 10 模块 63 文件（含 `physics-kit`、`ai-kit`、`story-runtime`、`ft-editor`），`tools/sync-common-tools.mjs` 同步 13 模块（含 `EditorSaveEndpoint.js`）；`tools/dev-server.mjs` 支持 `--enable-editor-save` 挂载本机回环 `GET /__ft-editor/health` & `POST /__ft-editor/save`（白名单 `prefabs/` + `scenes/` + `stories/`）；`startGame.bat` 升级 `v0.2.3.0` 并开启 `--enable-editor-save`（848B 纯 CRLF 无 BOM）；`src/editor/FeiTuEditorHost.ft-editor.dev.js` 仅在 `?ftEditor=1` 或 localhost `F1` 动态按需加载，正常 URL `ft-editor` 请求计数严格为 `0`，并通过 `ReleaseBundleAuditor` 正式发包剥离校验。
  2. **反馈 #1 武器手心与朝向根治**：查明 `SM_Chr_Hunter_Male_01` 50 骨 `Hand_R` 局部轴 `+X=掌心/+Y=指尖/-Z=拇指前`，旧配置 `offset.x=-0.068` 将砍刀推出手背且 `Rz(-90)` 扭反；校准写入 `content/data/prefabs/weapons.prefab.json`（右手 `[0.032, 0.075, -0.015]` / `[180, 0, 0]`，左手 `[-0.032, 0.075, -0.015]` / `[0, 180, 0]`），实拍 `01`/`01b` 待机与挥砍均稳握掌心朝前。
  3. **反馈 #2 落地零复播 ~1s 悬浮动画**：查明 `anim_land.glb` 原片 `0.00~0.70s` 为起跳空中悬停帧（Hips Y=107.6cm），仅 `0.70~1.08s` 为真实触地屈膝起身；新增 `src/core/AnimationClipTrimUtils.js` 裁切 `Land` 剪辑至 `[0.70, 1.08]` 并在 `WastelandCombatSimulation.js` `LAND` 态加入 `0.65m` 接地滞回防复入 `FALL`，`TC-V0230-02` 逐帧单测通过。
  4. **反馈 #3 东大门摆正与配置化**：查明 `SM_Prop_Wall_Quarantine_Gate_01.glb` 原生沿 Z 轴宽 5m 且偏心 `-2.44m`，旧代码错旋 `Math.PI*0.5` 导致横插路中；改按包围盒居中贴地并归正 `rotationDegrees=[0,0,0]` / `scale=[1.0, 0.88, 1.8]` 写入 `content/data/scenes/steelbone_village.scene.json`，实拍 `02` 与南北翼墙严丝合缝且 `02b` 可在 `?ftEditor=1` 直选聚焦调参。
  5. **反馈 #4 B05 哨塔怪四联根治**：接入 `FTEngine/physics-kit` 墙体射线 `hasEnemyWallLineOfSight` + `FTEngine/ai-kit` `GridAStarAndFlowField` 0.5m 精度 8 方向 A* 绕门洞寻路（隔墙 0 攻击、自动绕出 `B05_WEST_IRON_DOOR`）；B05 怪校准为 `b05_watchtower_hound`（`1002`，商资挂 `rusted_scout_drone.glb`，无商资多段斜躯干四足猎犬），`1004` MK-4 迁青岩并接入 `forma/mk4_wheeled_defender.glb`；`L_B05_AMMO` 改 `SM_Prop_Crate_01.glb` 饱满箱体 + 局部包围盒贴沿灯条 + 实体碰撞；新增 `clearEnemyVisualHitFlash` 阵亡同帧强制 `uHitFlash=0.0`，实拍 `03`/`04` 验证清晰且死后暗灰零全白。
  6. **反馈 #5 张远 3 人组补齐 + 陈姐接应配置化剧情**：新增 `npc_thin_man`（背负帆布塑料布鼓囊大包裹正典剪影，双模式可辨）与 `npc_traveler_woman`/`npc_chen_doc` 灰瞳婴儿襁褓挂件交接；落盘 `content/data/stories/ch0_zhangyuan_arrival.story.json`（采纳 `WorldWriter` 精修短句、错峰 `bark` 零叠字、写回 `zhangyuan_in_clinic` + `stone_in_clinic_care` + `FLAG_SHITOU_RESCUED` + `go_see_chief_zhou`），接入 `FTEngine/story-runtime` `StoryRunner` 直连 `ai-kit` 经 `B04_NORTH_MAIN_DOOR` 绕 B05 北侧不穿墙不撞锁死东暗门，且演出期保护村内玩家不被游荡猎犬打断；实拍 `05`/`06`/`07` 均目检通过。
  7. **全量验证**：`node --check` 38/38、`node --test` **49/49 PASS（436ms）**、`gate` **0 违规 / 227 文件**、双模式 × 双视口 `smoke --dwell 3500 --memory-rounds 2` 全绿（正常 DC `97/86`、`--no-commercial` DC `105/96`，显存净增 **`+0/+0`**，`0px` 溢出，0 报错）、9 张实机截图存 `tmp/v0230-selfcheck/` 逐张目检通过、`startGame.bat` 848B 纯 CRLF 无 BOM、0 商业追踪、0 嵌套 `.git`、0 残留本仓进程、0 自行 Git。

## 评价
- **S（优势）**：5-Why 根因挖掘极其到位——精确锁定 `anim_land.glb` 前 `0.70s` 为空中悬停帧、`Hand_R` `+X=掌心` 轴向、隔离门偏心 `-2.44m` 与死亡同帧 `uHitFlash=0` 四大底层病灶，同时一步同步 `FTEngine v0.0.1.14` 全部 10 模块并将武器/东大门/张远剧情全面 JSON 配置化，且正常 URL 严格 `0` 次请求 `ft-editor`。
- **W（不足）**：实拍 `06_chenjie_escort_to_b04.png` 与 `telemetry.json` 中护送中段 `npc_traveler_woman` 与 `npc_zhang_yuan` 间距偏近（约 `0.12m` 有轻微肩部贴近），且自检截图停在 `step_escort_to_clinic` 中段尚未实拍陈姐与 3 人最终跨过 `B04` 北门完成 `zhangyuan_in_clinic=true` 的全流程终态。
- **O（机会）**：`weapons.prefab.json` + `steelbone_village.scene.json` + `ch0_zhangyuan_arrival.story.json` + `?ftEditor=1` 形成完整的所见即所得微调闭环，后续 `v0.2.4.0` 新增武器与白河 Boss 过场可直接沿用零返工。
- **T（风险）**：已将「全流程走完进 B04 诊所 + 编队防叠模 + 实机高台落地连拍 + 墙体 LOS 隔墙 3 秒实测 + 编辑器接口」全部列入 `T-GW-20261209-006` 交 `QA_FeiTuGameWorld` 独立严验，若检出任何 P0/高体感 P1 将立即派热修清零。
