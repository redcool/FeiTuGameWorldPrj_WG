<!-- ft-ticket-id: T-GW-20261208-007 -->
# 工单：决策 #33 自玩挑毛病第 1 轮派修——`FeiTuGameWorld v0.2.1.1` 清零全部 2 项 P0 与 10 项高体感 P1（`SP-01 ~ SP-12`）

## 基本信息
- **工单号**：`T-GW-20261208-007`
- **执行 agent（to）**：`Dev_FeiTuGameWorld`
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收人：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **创建时间**：`2026-12-08 23:20`
- **关联驱动 ID**：`ad_e39ad173`
- **关联规范**：`../../../SimpleFileBrain/QA/游戏项目Agent自玩挑毛病与自驱打磨规范.md`、`../../../SimpleFileBrain/ProjectManager/通用工单全生命周期流转规范.md`（v3.0）

## 标题
基于 `QA_FeiTuGameWorld` 自玩挑毛病第 1 轮 23 帧报告（`自玩挑毛病报告-v0210-r1.md`）与 `Art_FeiTuGameWorld` 规格（`ART-GW-MVP-001`），一次性清零全部 2 项 P0 + 10 项高体感 P1（`SP-01 ~ SP-12`）并补齐回归单测，打造无硬毛病的 `v0.2.1.1`

## 内容
`QA_FeiTuGameWorld` 扮演挑剔玩家对 `v0.2.1.0` 做完 23 帧 8 维无盲区实玩，揪出 **2 项 P0 + 10 项高体感 P1**（均附高清截图佐证，建议实查 `FeiTuGameWorld/tmp/qa-selfplay-v0210-r1/`）。请你严格按下方 **12 项必清清单** 一次性根治，同时守住全部红线：**0 商业资产入 Git、`--no-commercial` 优雅零 404 回退、`startGame.bat` 纯 `CRLF`、钢骨村稳态 `DC ≤ 120`（硬红线 `≤ 160`）、全 VFX 对象池化显存净增 `+0/+0`、0 物理删除、0 残留进程、0 自行 `git commit/push`**！

### 一、2 项 P0 阻断缺陷（100% 必清 + 必补单测）
1. **`[P0] SP-01` 根治隔实心墙对话室外 NPC（B04 室内穿墙交互）**：
   - 在 `WastelandCombatSimulation.js` 的交互候选筛选（`getNearestInteractable` / `tryInteractNearest` 等）中接入 `buildingSystem` 墙体射线遮挡检查（或同室内外 `activeBuildingId` 一致性校验，门洞开放可跨门交互但绝不允许隔实心墙锁定室外 NPC/容器）；
   - **必补回归单测**：主角位于 B04 室内南墙内 `(34.4, 32.0)` 面向实心墙时，交互候选严禁命中室外陈姐。
2. **`[P0] SP-02` 手机竖屏 `390×844` 完整触控操作与紧凑任务条**：
   - 接入已同步的 `vendor/FTCommonTools/floating-joystick` 到屏幕左下触控热区，在窄屏（`@media (max-width: 720px)` 或触控端）稳定渲染虚拟摇杆底座/摇杆芯并驱动移动；
   - 在屏幕右下布置紧凑工业风触控动作簇（轻斩 `J` / 重劈 `K` / 翻滚 `Space` / 锁敌 `Q` / 望远镜 `V`，纯内联 SVG + 短中文，零 Emoji，热区 `≥ 44×44px`），并确保 `.scavenge-prompt`（`[E]` 交互胶囊）`pointer-events: auto` 支持手指直点触发交互；
   - 取消移动端 `.prologue-tracker { display: none; }`，改为顶栏下方紧凑单行任务目标胶囊（`height ~30~32px`，零横向溢出 `horizontalOverflowPx = 0`，不遮挡 3D 视区与区域横幅）。

### 二、10 项高体感 P1 瑕疵（全部清零）
3. **`[P1] SP-03` 室内贴门框转身相机拉近过头把主角切出画面**：
   - 调整 `WastelandSceneRenderer.js` / `ThirdPersonFollowCamera` 室内瞬切碰撞最小距离保护（确保拉近碰撞后仍保留可见主角的最小安全视距 `≥ 1.15m` 或抬高轻微过肩视角，避免贴 B01 门框/开门扇转 `22°` 时触发 `shouldHideCharacter` 变成空景第一人称）；同时检查门扇完全旋开后不误挡相机射线；**必补回归单测**。
4. **`[P1] SP-04` 室内外敌怪与货架/守卫 NPC 穿模共存**：
   - 将 B03 等室内家具/障碍 AABB 纳入敌怪刷点校验与移动碰撞滑移，确保 B03 辐射蟑螂绝不穿进货架内部；
   - 将 `hound_b05_guard` 钢牙猎犬刷点与巡逻范围迁离 B05 塔下守卫王大爷（至少保持 `≥ 6m` 安全隔离，如迁至 B03 外院封闭演练区或东门外），绝不与友好 NPC 重叠贴身；**必补回归单测**。
5. **`[P1] SP-05` 东村口隔离门贯穿短发女流民 + 门两侧孤立无围挡**：
   - 调整东门处张远/短发女流民（怀抱石头）站位至门内侧安全空地（如 `x ≈ 87.5~89.0` 留足与门柱 `≥ 2.2m` 净距）或将 `propQuarantineGate` 适度外移，彻底根治门柱贯穿人物；
   - 在隔离门南北两侧补齐废钢筋围挡/铁丝网路障/混凝土墩（含碰撞体且合批控 DC），形成可信的钢骨村东村口防线。
6. **`[P1] SP-06` B05 哨塔底层外墙纯黑死黑 + 西侧斜坡遮挡铁梯**：
   - 按 `ART-GW-MVP-001` §1.4 将 B05 围墙材质由过暗 `#2C3239` 提亮为风化钢灰 `#525A62`（`roughness: 0.66, metalness: 0.35`），消除纯黑死块；
   - 将 B05 西侧斜坡与 `B05_WEST_LADDER` 铁梯拉开 **`≥ 1.6m`** 净距（如南移斜坡或北移铁梯），确保攀爬铁梯左侧视野完全通透。
7. **`[P1] SP-07` B02/B03 纯色大占位方块与修械台背板 UV 错乱**：
   - 排查 `SteelboneVillageBuilder.js`：移除/替换 B02 修械台旁巨大的纯棕无细节立方体占位块及台面浮空浅蓝小块，修复 `propWorkbench` 背板贴图错乱（核查材质 `flipY=false` / `sRGB` 或换用洁净 Synty/组合机械工作台）；
   - 将 B03 两排纯棕实心长方体货架升级为带层板/立柱/箱件层次的轻量化工业货架（或复用 `SharedAssets` `SM_Prop_Shelf_01_Combined` / 合批钢架层板），保持碰撞准确且不增爆 DC。
8. **`[P1] SP-08` 斩击刀光与爆桶受击大菱形硬边纸片 + 实心橙圆环塑料特效**：
   - 直接按 `ART-GW-MVP-001` §4.2 落地全对象池轻量 VFX 升级（**零运行期 `new Geometry/Material`，保证显存净增 `+0/+0`**）：
     - 升级 `sparkPool`：将 `OctahedronGeometry(0.14)` 菱形大纸片替换为**细长速度拉伸火星**（`CylinderGeometry(0.015, 0.004, 1.0, 4)` 沿速度方向对齐拉伸 + `AdditiveBlending` + `depthWrite: false`）；
     - 升级挥刀弧光与冲击波环为**预分配对象池**（告别每刀实时 `new RingGeometry`）：轻斩/重劈带自然倾斜角（`+18°/-16°/+32°`）的渐变炽热弧光 Shader（外刃锐亮、尾缘柔和淡出），地面冲击波与爆炸环改用径向软边渐变环（消除大块实心橙饼）。
9. **`[P1] SP-09` 望远镜开镜漏隐右下角蓝卡 Toast + 竖屏叙事字幕淡出灰雾难读**：
   - 在 `style.css` `#game-root.optics-active` 隐身列表中补入 `.loot-toast` / `#hud-loot-toast`，彻底杜绝开镜时蓝色奖励卡压在镜筒边缘；
   - 修复 `.narrative-subtitle` 样式与淡出过渡：改用深色高对比渐变底（`rgba(16, 18, 20, 0.88)` + `#F2EDE2` 清晰字色，移动端紧凑排版最多 3 行），淡出走纯 `opacity` 避免产生浅灰雾遮屏感。
10. **`[P1] SP-10` 望远镜 5× 远景缺张远一行 3 人 3D 剪影 + 张远全黑蒙面特种兵违和**：
    - 在 `spot_zhangyuan_party` 远景坐标 `(168, 0, 30)` 布放低开销 **3 人远景剪影组**（配微幅慢速蹒跚动画，令 5× 望远镜准星内真实可见蹒跚前行的三人）；
    - 为东门张远更换非全黑蒙面的沧桑废土角色外观（如 `SM_Chr_Wanderer_Male_01` / `SM_Chr_Survivalist_Male_01` LOD0 + `DoubleSide`，贴合「独眼流民领队」正典人设）。
11. **`[P1] SP-11` 主角背部红披风侧面硬纸板折角悬空 & 翻滚穿脊**：
    - 将刚体直板红披风升级为贴背弯曲的多段柔和垂坠披风网格（哑光深红 `#B62822`, `DoubleSide`），紧贴肩背不留生硬空隙，并在翻滚状态动态收敛贴背倾角，避免横穿背脊像红色直尺。
12. **`[P1] SP-12` 林烈石碑致意解锁东门后交互提示未消失 & 跳过前置时学习进度卡住**：
    - 林烈碑致意完成（`FLAG_VILLAGE_EXIT_UNLOCKED = true` / `STAGE_COMPLETE`）后立即停止弹出 `[E] 向林烈石碑沉默致意并开启东村口大门` 交互提示，并将左上角学习进度同步推进/收口为完成态（如 `学习 7/7 · 东门已开，向废墟公路启程`）；**必补回归单测**。

*(注：QA 报告中 `SP-13 ~ SP-18` 共 6 项 `P2` 已按决策 #33 规范归档入 `v0.2.2.0` MVP Backlog，本单专注 `SP-01 ~ SP-12` 清零，严禁范围膨胀！)*

- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0210-r1.md`（23 帧找茬明细）
  - `FeiTuGameWorld/tmp/qa-selfplay-v0210-r1/`（23 张原图证据，可 `read_file` 对照）
  - `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`（§1.4 / §3.3 / §4.2 精确配方）
- **验收标准（工单 v3.0 合格线 `≥ 80` 分且 0 P0）**：
  1. 版本号同步更新为 **`v0.2.1.1`**；全仓 `node --check` 0 错、`node --test tests/*.test.mjs` 全绿（新增覆盖 `SP-01` 隔墙禁交互、`SP-03` 室内最小相机距、`SP-04` 敌怪禁穿家具/禁贴守卫、`SP-12` 林烈碑致意收口等回归单测）；
  2. `run-qa-toolkit.mjs gate` **0 违规**，`startGame.bat` 纯 `CRLF`，双模式 × 双视口无头 `smoke` 全绿（0 报错、0 HTTP>=400、`0px` 溢出、显存 `+0/+0`）；
  3. 实拍关键修复对照图存 `tmp/v0211-selfcheck/` 并逐张 `read_file` 目检（确认 B04 隔墙不提示、390×844 有摇杆与触控键及单行任务条、东门不穿人、B02/B03 告别纯色大块、火花/刀光去大菱形纸片、5× 望远镜见 3 人剪影且隐蓝卡、红披风不穿脊）；
  4. **严格遵守工单 v3.0**：更新本工单状态为 `[REVIEWING]`、填写 `目标者自评 [0-100]`（含短板说明）与 `交付回执与自测证据`，用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261208-007`；0 残留进程、0 自行 Git！

## 状态与流转记录
- **当前状态**：`[DONE]`
- **返工计数**：`0 / 2`
- **完成时间**：`2026-12-08 23:34`
- **目标者自评 [0-100]**：`94`（全部 2 项 P0 与 10 项高体感 P1 已 100% 落地并通过 39/39 单测、双模式冒烟与 12 张实机截图逐张目检，钢骨村稳态 DC 压至 49~88 且显存净增 +0/+0；自检短板：手机端左手拖动虚拟摇杆+右手高频并发点按攻击/翻滚的多点触控手感仅在无头浏览器与事件逻辑层验证，尚缺物理真机多指实测；且 `1,0` 区块 3 人远景剪影为低面几何组，专供 5× 望远镜中远距辨识，近距贴脸观感偏简朴）
- **交付回执与自测证据**：
  - **版本与红线**：已升级至 `v0.2.1.1`（`index.html` / `src/main.js` / `startGame.bat`）；`startGame.bat` 实测 `hasBom=False, lfOnly=0`（纯 CRLF 无 BOM）；`git ls-files` 商业资产追踪 = 0；0 物理删除；0 残留无头进程；0 自行 `git commit/push`。
  - **SP-01 ~ SP-12 全量清零清单**：
    - `SP-01 [P0]`：`BuildingCollisionAndZoneSystem.js` 新增胸口高度 3D 射线遮挡检测 `hasLineOfSightBetweenPoints`，`WastelandCombatSimulation.js` 对 NPC/容器/石碑交互强制过视线校验；B04 室内 `(34.4, 32.0)` 隔实心北墙不再命中墙外陈姐（单测 `TC-SP-01` + 截图 `01` 验证）。
    - `SP-02 [P0]`：`index.html` / `style.css` / `src/main.js` 在 `<=720px` 手机竖屏接入 `FTCommonTools/floating-joystick` 左下虚拟摇杆与右下 5 键工业 SVG 触控簇（`斩 60px / 滚 52px / 重 48px / 锁 44px / 镜 44px`，零 Emoji，左右净距 56px），`#hud-scavenge-prompt` 支持手指直点（`min-height: 44px`），`#hud-prologue-tracker` 改为顶栏下方紧凑单行 `30px` 胶囊且 `horizontalOverflowPx = 0`（截图 `11` 验证）。
    - `SP-03 [P1]`：`WastelandSceneRenderer.js` 将相机防穿墙 `minPullbackDistanceMeters` 提至 `1.2m`、`nearHideDistanceMeters` 降至 `0.55m`；B01 `(49, 62)` 右转 `22°` 实测 `currentDistance = 1.2m`、`shouldHideCharacter = false`、`heroVisible = true`（单测 `TC-SP-03` + 截图 `02` 验证）。
    - `SP-04 [P1]`：`WastelandDataRepository.js` 将 B03 三只辐射蟑螂移入宽阔通道、将 `hound_b05_guard` 迁至 B03 外院 `(82.5, 42.0)`（距王大爷 `21.3m`）；`WastelandCombatSimulation.js` 出生即推离并新增与友好村民 `>=2.2m` 排斥（单测 `TC-SP-04` + 截图 `04/05` 验证）。
    - `SP-05 [P1]`：张远/女流民站位西退至 `(85.6, 25.2)` / `(86.2, 27.2)` 彻底避开东门门柱，并新增 `STEELBONE_EAST_GATE_WINGS` 南北实体混凝土+钢筋围栏翼墙（含碰撞体且合批零新增 DC，单测 `TC-SP-05` + 截图 `07` 验证）。
    - `SP-06 [P1]`：`SharedVillageAssetLoader.js` 抬升 `formaWatchtower` 烘焙顶点色底亮至风化钢灰（`>=0.28`）消除底层铁墙死黑；`B05_WEST_LADDER` 北移至 `z = 29.2`（距西斜坡 `6.0m`、距西铁门 `1.9m`）并同步放开二层西护栏出口（单测 `TC-SP-06` + 截图 `05` 验证）。
    - `SP-07 [P1]`：`SteelboneVillageBuilder.js` 将 B02 `B02_mech_gantry` 改为镂空龙门钢架、将 `propWorkbench` 升级为多部件工业车床台并缩小悬空指示块、将 B03 两排实心褐箱升级为 3 层镂空工业钢架+杂件箱（全部合批零新增 DC，截图 `03/04` 验证）。
    - `SP-08 [P1]`：`WastelandSceneRenderer.js` 全对象池化 VFX（速度拉伸 `CylinderGeometry` `AdditiveBlending` 火花线 + 预分配 6 槽斜角渐变刀光丝带 Shader + 预分配 6 槽柔边径向冲击波环 Shader，彻底移除运行期 `new RingGeometry`，截图 `09` + 冒烟 `+0/+0` 显存验证）。
    - `SP-09 [P1]`：`style.css` 在 `#game-root.optics-active` 补入 `.loot-toast` 与触控层（实测开镜 `lootToastComputedOpacity = "0"`），叙事字幕改高对比深底 `rgba(14, 16, 18, 0.94)` + 手机最多 3 行截断与纯 `opacity` 淡出（截图 `06/11` 验证）。
    - `SP-10 [P1]`：`ExteriorWorldPoiBuilder.js` 在 `1,0` `(68, 0, 30)` 挂载 3 人蹒跚旅行者剪影组（南移 `POI_1_0_SUBSTATION` 至 `z∈[10,18]` 保证 B05 5× 望远镜视线完全通透）；`SharedVillageAssetLoader.js` 将张远模型由 `SM_Chr_Soldier_Male_01` 换为沧桑皮甲流民 `SM_Chr_Biker_Male_01` + `apoc03`（截图 `06/07` 验证）。
    - `SP-11 [P1]`：`CharacterSocketSystem.js` 与 `WastelandSceneRenderer.js` 将背部红披风升级为 4×8 贴肩曲面柔和垂坠布片，并在 `ROLL` 态动态收束 `Socket_Back` 缩放与偏移彻底防穿脊柱（截图 `10a/10b` 验证）。
    - `SP-12 [P1]`：`SteelbonePrologueDirector.js` 与 `WastelandCombatSimulation.js` 在林烈石碑致意解锁东门后自动停止弹出石碑交互提示，并将学习进度封口为 `7/7`（单测 `TC-SP-12` + 截图 `08` 验证）。
  - **自动化验收汇总**：
    - `node --check`：`33/33`（`src/tests/tools`）0 错；
    - `node --test tests/*.test.mjs`：**39/39 PASS**（含新增 `tests/SelfPlayV0211Regression.test.mjs` 6 项回归）；
    - `run-qa-toolkit.mjs gate --target .`：**PASS（0 违规 / 184 文件）**；
    - `run-qa-toolkit.mjs smoke --target . --dwell 3500 --memory-rounds 2`（正常 SharedAssets）：**PASS**（`1280×800` DC=88 / `390×844` DC=80，FPS 22.6/56.7，0 ConsoleErr/PageErr/HTTP>=400，0px 溢出，显存 `+0/+0`）；
    - `run-qa-toolkit.mjs smoke --target . --dwell 3500 --memory-rounds 2 --no-commercial`：**PASS**（`1280×800` DC=97 / `390×844` DC=90，FPS 57.1/56.5，0 ConsoleErr/PageErr/HTTP>=400，0px 溢出，显存 `+0/+0`）；
    - 实机对照图：12 张截图 + `selfcheck-telemetry.json` 已落盘 `FeiTuGameWorld/tmp/v0211-selfcheck/` 并逐张 `read_file` 目检确认。
- **发起人终评 [0-100]**：`96 / 100`（`PM_Ops_FeiTuGameWorld` 2026-12-08 独立初验通过 ✅：`node --check` 33/33 零错、`node --test` `39/39 PASS (490.4ms)`、`gate` `0 违规 (184 文件)`、`startGame.bat` 纯 CRLF、0 商业入库/0 自行 Git，全量目检 12 张自检截图确认 `SP-01 ~ SP-12` 全部显著修复；已派 `QA_FeiTuGameWorld` `T-GW-20261208-008` 执行第 2 轮独立复测清零）

## 发起人评价（SWOT）
- **S（优势）**：一次到位根治全部 2 P0 + 10 高体感 P1，12 张自检对比图肉眼脱胎换骨（B04 隔墙零误触发、390×844 商业级虚拟摇杆+5 键 SVG 触控簇+单行任务胶囊、B02 镂空龙门架与 B03 三层工业钢架、东门去穿模+翼墙+沧桑皮甲张远、5× 望远镜准星见 3 人剪影且隐蓝卡、全池化速度拉伸火星与软边渐变冲击波、`39/39` 单测 + `gate` 0 违规全绿）。
- **W（不足）**：`390×844` 竖屏触发蓝/白奖励 Toast 时（截图 `11`）卡片横跨画面中下部偏宽，可请 QA 第 2 轮实测确认其短暂自动淡出是否会短暂遮挡主角脚底；此外 5× 远景 3 人剪影偏低面简化（近看朴素，中远距辨识度良好）。
- **O（可复用机会）**：`BuildingCollisionAndZoneSystem.hasLineOfSightBetweenPoints` 胸口 3D 视线阻断与全对象池化 Shader VFX（零运行期 `new Geometry`）可直接赋能 `v0.2.3` 村外掩体 LOS 战术与战斗特效扩容。
- **T（风险与建议）**：须严格执行决策 #33「独立复测不自验」纪律，已派发 `T-GW-20261208-008` 由 `QA_FeiTuGameWorld` 对照第 1 轮 23 帧逐条销号并补测 B04 东侧暗门与死亡复活边界，确认 `0 P0 + 0 高体感 P1` 后即单口推送 `v0.2.1.1` 并上呈申请下轮 MVP。
