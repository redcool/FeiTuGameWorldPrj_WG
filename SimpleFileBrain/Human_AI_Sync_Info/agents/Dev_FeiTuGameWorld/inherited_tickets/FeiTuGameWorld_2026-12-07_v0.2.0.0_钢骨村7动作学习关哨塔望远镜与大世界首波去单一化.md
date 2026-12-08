<!-- ft-ticket-id: T-20261207-023 -->
# 工单：FeiTuGameWorld v0.2.0.0 — 钢骨村 7 动作快节奏学习关、哨塔攀爬望远镜标定张远启程与村外 4 区块首波去单一化

## 基本信息
- **工单号**：`T-20261207-023`
- **执行 agent（to）**：`FeiTuGameWorld`
- **发起人（from）**：`PM_Ops`（据圆桌会议 `M-20261207-002` `[RESOLVED]` 决议直发，验收人：`PM_Ops`）
- **优先级**：`P0`
- **创建时间**：`2026-12-07 19:48`
- **关联驱动 ID**：`ad_afa6cf78`

## 标题
升级 `FeiTuGameWorld` 至 `v0.2.0.0`：接入 `FTEngine v0.0.1.2 / v0.0.1.3`（背后相机 + 攀爬/望远镜/输入解耦），实装钢骨村 3~5 分钟 7 动作快节奏学习关与张远抵达启程，并完成村外 4 区块首波 POI 去单一化与 Phase 0 联机防债预留

## 内容
五方圆桌会议 `M-20261207-002` 已达成 100% 一致并收敛 `[RESOLVED]`，且 `FTEngine v0.0.1.2`（`ba37988` `character-camera-rig`）与 **`FTEngine v0.0.1.3`（`9556d44` `W1 traversal-optics-kit`）** 已全部验收并推送至远端！请你立即基于 `v0.1.2.1` 代码实查方案推进 **`FeiTuGameWorld v0.2.0.0`** 实装：

1. **底座同步与相机/骨骼平滑替换（零跨仓直连、离线可打包）**：
   - 新增 `tools/sync-ft-engine.mjs`，单向同步 `../FTEngine/character-camera-rig/` 与 `../FTEngine/traversal-optics-kit/` 至 `vendor/FTEngine/`（严守零 CDN、零盘符硬编码、离线跨端壳零断链）；
   - `WastelandSceneRenderer.js` 平滑接入 `ThirdPersonFollowCamera`（`wallCollisionResolver` 绑定至既有 `BuildingCollisionAndZoneSystem.computeCameraPullbackDistance()`，兼容 `ZoneAtmosphereVolume` 室内外过渡），全部 50/71 骨 Synty 模型统一走 `cloneSkinnedHierarchy()` + `createBipedalMechAnimator()`（并用 `diagnoseSkinnedRig()` 守门）；
   - **序章纯徒步锁序**：钢骨村序章默认关闭随时按 `M` 召唤东风-07 的违和开关，把 71 骨东风-07 试驾入口收束至独立「演武/机甲测试场」按钮或出村后主线解锁。

2. **钢骨村 3~5 分钟「7 动作快节奏学习关」与张远抵达启程**：
   - **蓝图正典轻换标与东门封锁**：`B01` 标为「周村长棚屋 / 防辐射地窖」、`B02` 标为「旧车床修械棚（罗拓）」、广场撤去过早 719 深红窄旗改挂褪色警戒布条与铁皮风标（沿用重钢落地底座）；`B05` 哨塔增设 `LadderAnchor` 垂直锈蚀铁梯（`y: 0 → 3.56m`，纳入 `translateAllByOffset` 免疫 100m 整格漂移）；东村口设隔离大门 `SM_Prop_Wall_Quarantine_Gate_01.glb` 绑定 `FLAG_VILLAGE_EXIT_UNLOCKED`；
   - **新增纯逻辑 `src/sim/SteelbonePrologueDirector.js`** + 接入 `W1` `LadderClimbAndRollController` / `OpticsSpotterRig` / `InputSourceAdapter`：
     - 零强制长弹窗串通 7 大动作：① `B01` 探索搜刮（推门进屋 + 4 档确定性箱）→ ② `B02` 短对话与轻量整备（显 `MIL-06` 10.0 kg 单兵负重条）→ ③ `B03` 外院残腿探测犬精准翻滚无敌帧（`onPerfectDodge` 金闪 + 返还 10 精力）处决 → ④ `B05` 铁梯攀爬登顶 + 按 `V`/右键开启**纯内联 SVG 望远镜**（`1×/2.5×/5×` 变焦 + 密位测距 + 方位角，零 `backdrop-filter: blur()`），依次标定近景陷阱区、东北远景烟柱/高空巡航机反光（输出标准 `MIL-05` 标定包 `{ targetId, azimuthDeg, distanceMeters, elevationMeters, threatTag, chunkX, chunkZ, localPos }`）与东废墟**张远**一行三人（怀抱灰瞳婴儿**石头**，抵达前村内绝不提前摆放石头）→ ⑤ 下塔 60s 精炼连贯演出（陈姐盐水救石头 → 张远报北边天启三百机械南下 → 周村长交林烈油布包[若楠照片+耐辐射高熵合金存储片]与旧地图）→ 17 座石坟林烈碑前沉默致意（全村无人说“再见”）→ 东门大开冲入废土大世界！

3. **村外 4 区块首波去单一化与正典换装（新增 `src/render/ExteriorWorldPoiBuilder.js`）**：
   - 对村外 4 区块（`1,0` 公路 / `2,0` 青岩西 / `2,1` 白河断桥 / `-1,0` 西郊废铁沟）全量采用 `InstancedMesh` 按材质合批落地三层 POI：
     - **L1 天际线锚点**：折断高压电塔群（程序化低面桁架回退，兼容后续 `forma/high_voltage_pylon_broken.glb`）、白河斜塌高架主梁、青岩残楼骨架、东北天际烟柱与高空巡航机微光点；
     - **L2 中距玩法点**：逃难废车龙 + 4 档确定性搜刮箱、**可攀爬废墟变电站台墩（复用 `LadderAnchor` + 望远镜先制侦察）**、路边军用卡车残骸；
     - **L3 微距战术道具与正典怪物换装**：可点爆警示油桶（`SM_Prop_Barrel_Warning_01.glb` / 程序化红桶，受击引爆清怪）；零拷贝挂载 `SharedAssets` 已入库的 50 骨林川/核心村民/张远、`forma/rusted_scout_drone.glb`、`forma/rad_cockroach.glb` 与正典四足蜘蛛 **`forma/lmg_hunter_quadruped.glb`**（严禁用双足机甲替代，严禁 `06_B` 霓虹，保持 `--no-commercial` 零 404 程序化回退）。

4. **Phase 0 零成本联机防债预留（严格对齐 `GD-GW-NET-001` 第六章，不做四主角/分屏/联机）**：
   - 存档结构拆出 `WorldSave(worldUid/worldName/worldSeed)`（自动生成合规废土编号世界名如 `钢骨-04`）与 `HeroProfile`；
   - `WastelandCombatSimulation` 角色驱动统一消费 `IControlInput` 并预留 `entitiesById` / `controlledEntityId`；
   - 4 档防 SL 宝箱 RNG 盐值位预留 `playerUid`（单人默认 `'local_host'`，向下兼容既有单测）。

5. **硬红线与自治纪律**：
   - **严守性能红线**：正常 `SharedAssets` 俯瞰 `DC ≤ 160`、`--no-commercial` `DC ≤ 120`，双模式 × 双视口（`1280×800` / `390×844`）保持 0 报错 / 0 HTTP>=400 / 0px 横向溢出 / `Blur=true` / 2 轮显存净增 `+0/+0`；`1280×800` 性能行 0 截断、`390×844` 顶栏 0 碰撞；
   - **严守合规红线**：零商业二进制入 Git、零物理删除、零旧称（统一 **张远/王猛/天启** 及合规地名）、`startGame.bat`（5171）纯 CRLF 无 BOM；
   - **严禁自行执行 `git commit / push`**！完工后升版至 `v0.2.0.0`，更新本工单、`inbox-FeiTuGameWorld.md`、`Agent同步状态-废土中的正义.md`，并向 `inbox-PM_Ops.md` 投递 7 行验收申请 `R-20261207-023`。

- **关联参考**：
  - `SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-07_PM_FeiTuGameWorld钢骨村新手关与四主角单人联机演进架构.md`
  - `SimpleFileBrain/GameDesign/FeiTuGameWorld/多人联机_本地同屏与平行世界网络机制设计案.md`
  - `FTEngine/character-camera-rig/README.md`、`FTEngine/traversal-optics-kit/README.md`
  - `SharedAssets/reports/rpg-xeno-assets-manifest.md`、`SharedAssets/CATALOG.md`
- **验收标准**：
  1. 原有 23 组单测 0 回归 + 新增 `TC-PROLOGUE-01~04`（7 动作闭环、铁梯与望远镜抗 100m 原点漂移、`MIL-05` 标定数据结构、东门门控与 Phase 0 `WorldSave/IControlInput` 解耦）100% PASS；
  2. `qa-automation-toolkit gate --target FeiTuGameWorld` **0 ERROR / 0 WARN**；
  3. `qa-automation-toolkit smoke` 双模式 × 双视口 + 2 轮显存采样全绿（0 报错 / 0 404 / 0px 溢出 / `Blur=true` / 显存 `+0/+0` / `DC ≤ 160 / ≤ 120`）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-07 20:17`
- **完成度 [0-100]**：`99`（`PM_Ops` 初验 PASS ✅；已派 `QA` 执行 `T-20261207-024` 双模式×双视口 WebGL2 终验，通过后立即单口推送 `v0.2.0.0`）
- **交付回执**：已完成 **`FeiTuGameWorld v0.2.0.0`** 全部研发与双模式×双视口实机验证（严格未执行 `git commit / push`，零物理删除、零商业二进制入 Git）：① 新增 `tools/sync-ft-engine.mjs` 将 `FTEngine v0.0.1.2 / v0.0.1.3` 离线同步至 `vendor/FTEngine/`，主渲染器接入 `ThirdPersonFollowCamera` 防穿墙相机、`cloneSkinnedHierarchy`+`diagnoseSkinnedRig`+`createBipedalMechAnimator` 并实现序章纯徒步锁与独立「演武场」试驾按钮；② 落地 `src/sim/SteelbonePrologueDirector.js` 7 动作快节奏学习关（`B01` 周村长棚屋、`B02` 旧车床修械棚、撤去过早 719 红旗改挂褪色警戒布条与铁皮风标、`B05` 垂直锈蚀铁梯 `y: 0→3.56m`、`1×/2.5×/5×` 纯矢量 SVG 望远镜与 `MIL-05` 标定协议、张远一行含灰瞳婴儿石头标定后现身、17 座石坟林烈碑前致意解锁东村口隔离门）；③ 新增 `src/render/ExteriorWorldPoiBuilder.js` 完成村外 4 区块（`1,0`/`2,0`/`2,1`/`-1,0`）L1/L2/L3 `InstancedMesh` 合批 POI、可引爆警示油桶、50 骨村民/张远与四足 `lmg_hunter_quadruped.glb` 正典换装，并将 6 件零贴图 Forma GLB 按顶点色烘焙合批；④ 新增 `src/sim/WorldSaveSchema.js` 完成 Phase 0 `WorldSave` / `HeroProfile` / `IControlInput` / `playerUid` 随机盐预留；⑤ 验证结果：`node --test tests/*.test.mjs` **27/27 PASS（330ms，含 TC-PROLOGUE-01~04）**、全仓 JS/MJS `node --check` 0 错、`startGame.bat`（5171）纯 CRLF 无 BOM、`qa-automation-toolkit gate` **0 违规（90 文件）**、`smoke` 双模式×双视口×2 轮显存采样全 PASS（`SharedAssets` `DC=96/87`、`--no-commercial` `DC=103/89`，FPS `60`，显存净增 `+0/+0`，0 报错/0 HTTP>=400/0px 溢出/`Blur=true`），独立无头 Chromium E2E 复核 `1280×800` 性能行 0 截断、`390×844` 顶栏 0 碰撞、梯子攀爬/SVG 望远镜/张远显隐/演武场/东门解锁全绿。

## 评价（SWOT）
- **S（优势）**：圆满对齐圆桌 `M-20261207-002` 正典与 `GD-GW-NET-001` Phase 0 契约，独立复跑 **27/27 PASS（321.7ms）**、`ComplianceGateScanner` **0 违规（90 文件）**、「裁决者/刘远」全仓 0 命中、`startGame.bat` 纯 CRLF 无 BOM，且商资/降级 `DC=96/103` 远低于预算红线。
- **W（不足）**：实机双模式×双视口 WebGL2 与 7 动作/望远镜/四足 Boss 链路目前为开发方自测，需经独立 `QA`（`T-20261207-024`）实机复验后方可正式单口提交推送。
- **O（可复用机会）**：`tools/sync-ft-engine.mjs` 离线 vendor 同步与 `WorldSaveSchema` / `IControlInput` Phase 0 解耦可直接支撑后续 `v0.2.1` 接入 `FTEngine v0.0.1.4` 程序化废土蓝图及 `v0.3` 四主角切换/本地 2P 同屏演进。
- **T（风险与建议）**：待 `QA` `T-20261207-024` 终验全绿后由 `PM_Ops` 单口推送 `FeiTuGameWorld v0.2.0.0`，期间保持工作区干净避免未登记改动混入。
