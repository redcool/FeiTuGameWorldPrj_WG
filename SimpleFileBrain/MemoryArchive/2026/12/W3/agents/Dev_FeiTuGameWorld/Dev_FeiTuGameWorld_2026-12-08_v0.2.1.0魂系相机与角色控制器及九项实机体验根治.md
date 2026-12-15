<!-- ft-ticket-id: T-GW-20261208-001 -->
# 工单：决策 #29 Phase 2——`FeiTuGameWorld v0.2.1.0` 九项实机体验根治（魂系零眩晕滚轮防穿墙相机 / 角色腿部武器 NPC / 翻滚防滑步+爬梯+下落动作 / 室内零闪烁与保持亮度）

## agent
`Dev_FeiTuGameWorld`（发起人：`PM` · 验收与调度：`PM_Ops_FeiTuGameWorld` · 工单号：`T-GW-20261208-001` · 优先级：`P0`）

## 标题
升级 `FeiTuGameWorld` 至 `v0.2.1.0`：接入 `FTEngine v0.0.1.7`（魂系第三人称摄影机 + 通用角色控制器）与 `SharedAssets/animations/souls-action-pack/`，一次性根治人类实机试玩的全部 9 项体验缺陷

## 内容
欢迎 **`FeiTuGameWorld` 专属 5 席项目小队** 首航开工！请先查阅你的继承记忆 `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-研发.md`、中台刚交付的 `SimpleFileBrain/EngineDev/魂系第三人称摄影机与角色控制器技术设计案.md`、`SharedAssets/reports/gameworld-rig-weapon-and-souls-anims-audit.md` 与 `FTEngine v0.0.1.7`！

请严格按以下 **4 大模块共 9 项根治清单** 全部实装（严守红线：**商业资产零入 Git、`--no-commercial` 优雅回退、`startGame.bat` 纯 `CRLF`、遵循第 20 条 Prefab 规范、零物理删除、严禁自行 `git commit/push`**）：

### 一、摄影机 3 项根治（接入 `FTEngine v0.0.1.7` 魂系摄影机）
1. **消除缓动晕眩**：同步 `FTEngine v0.0.1.7` 至 `vendor/FTEngine/`，配置 `ThirdPersonFollowCamera` 紧盯主角躯干中心（`followDamping = 0, orbitDamping = 0, shoulderOffset = 0`），彻底根治 3D 眩晕；同时确认鼠标右键零浏览器弹窗；
2. **鼠标滚轮拉近拉远**：在画布上完整绑定 `attachThirdPersonCameraInput`（或滚轮 `wheel` 缩放事件），支持丝滑拉近拉远（如 `2.4m ~ 11.5m`）；
3. **进建筑遮挡即时切到碰撞点**：为 `followCamera.setWallCollisionResolver(...)` 传入全钢骨村墙体/屋顶/障碍物射线检测，实现 **`[摄影机 — 碰撞物 — 角色]`** 命中时摄影机**1 帧内快速切到角色侧碰撞点**（绝不穿墙/隔墙看角色），离开遮挡后平滑恢复目标视距！

### 二、角色 3 项根治
4. **修复主角腿部顶点扭曲**：按 `AssetDev` 审计报告 `gameworld-rig-weapon-and-souls-anims-audit.md` 彻底修复 `hero_linchuan` 腿部蒙皮/骨骼重定向/骨骼贴图扭曲，确保站立/行走/翻滚时双腿形态干净自然；
5. **修复武器未放入手心的小幅偏差**：按 `AssetDev` 审计结论修正 `CharacterSocketSystem.js`（`Socket_Hand_R` / `Socket_Hand_L` 偏移矩阵）或武器网格 Pivot，使半熔砍刀与扳手严丝合缝握在角色手心；
6. **修复 NPC 无动作、A 姿势与漂浮**：
   - 将钢骨村全部 NPC 精确贴地（`groundObjectToFloorY(..., 0)`，零漂浮悬空）；
   - 为所有 NPC 接入 `FTEngine` `HumanoidAnimationClipPlayer` 播放 `SharedAssets/animations/synty-locomotion/` / `souls-action-pack/` 真实待机动画（`--no-commercial` 走自然呼吸回退），彻底告别僵硬 A 姿势！

### 三、动作与魂系角色控制器 3 项根治
7. **消除翻滚起身滑步**：接入 `FTEngine v0.0.1.7` `SoulsCharacterController` + `RollVelocityCurve`（替换 `WastelandCombatSimulation.js:1735` 恒定 `rollSpeed = 9.4` 硬编码！），前 `0~55%` 给足翻滚冲刺与无敌帧、后 `55~100%` 起身段速度平滑归零，对齐起身落脚帧零滑步；
8. **补齐上梯子攀爬动作**：在 `WastelandSceneRenderer.js` 接入 `SharedAssets/animations/souls-action-pack/anim_ladder_climb.glb`（由 `SoulsCharacterController` 的攀爬动画意图驱动：上爬正播、下爬倒播、梯上静止定帧）；
9. **补齐空中下落与落地动作**：接入 `SoulsCharacterController` 重力与离地状态机，从哨塔/高处/坡道跃落离地时自动播放 `anim_fall_loop.glb`，触地切 `anim_land.glb`（同步保留 `Idle`/`Walk`/`Attack` 的优秀手感！）。

### 四、场景 2 项根治
10. **消除室内柱子闪烁**：排查 `SteelboneVillageBuilder.js`（及 `WastelandSceneRenderer.js`）室内柱子与墙面/地板重叠共面 Z-fighting——如使用基础立方体，**每根柱子只保留 1 个干净无重叠的单体 Cube**（宁可简陋也绝不出现多平面闪烁）；室内新增/修复道具按第 20 条 Prefab 规范补齐碰撞体；
11. **进入室内不再改变场景亮度**：修改 `WastelandSceneRenderer.js` 第 1515~1538 行室内氛围混合逻辑，**保持进入室内与室外的光照亮度完全一致**（不再调暗 `sunIntensity` / `hemiIntensity` / `fog` 压暗画面）。

- **关联参考**：
  - `../../SimpleFileBrain/EngineDev/魂系第三人称摄影机与角色控制器技术设计案.md`
  - `../../SimpleFileBrain/EngineDev/FT通用Prefab预制体构件规范.md`
  - `../../SharedAssets/reports/gameworld-rig-weapon-and-souls-anims-audit.md`
  - `../../SharedAssets/animations/souls-action-pack/manifest.json`
  - `FeiTuGameWorld/src/render/WastelandSceneRenderer.js`, `CharacterSocketSystem.js`, `SteelboneVillageBuilder.js`
  - `FeiTuGameWorld/src/sim/WastelandCombatSimulation.js`
- **验收标准**：
  1. `node --check` 全部 `.js` 0 错、`node --test` 全量通过（含新增单测：相机 `damping=0`+滚轮缩放+遮挡瞬切碰撞点、翻滚末尾速度衰减无滑步、梯子攀爬动画意图、空中下落 `FALL` 状态、室内亮度恒定）；
  2. `ComplianceGateScanner` `gate` **0 ERROR / 0 WARN**，`startGame.bat` 纯 `CRLF`；
  3. 正常 `SharedAssets` 与 `--no-commercial` 双模式 × 双视口（`1280×800` + `390×844`）无头 Chromium 冒烟 0 报错、显存 `+0/+0`，并存主角腿部/握刀近景、NPC 贴地待机、爬梯、进室内实机截图至 `tmp/` 供 `QA_FeiTuGameWorld` 目检；
  4. 零自行 `git commit/push`；完工后更新本工单状态并在 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261208-001` 交由 `PM_Ops_FeiTuGameWorld` 初验并派发 `QA_FeiTuGameWorld` 终验！

## 状态
- **当前状态**：`[DONE]`（2026-12-08 18:38，`Dev_FeiTuGameWorld` 完成 `v0.2.1.0` 全部 4 大模块 11 项体验根治与 QA `v0.2.0.0` 体检报告全部 P0 止血，已自检并通过单测/门禁/双模式无头冒烟/8 场景实机截屏逐帧目检，零自行 Git，已投递 `R-GW-20261208-001` 交由 `PM_Ops_FeiTuGameWorld` 验收）
- **创建时间**：`2026-12-08 15:58`
- **完成时间**：`2026-12-08 18:38`
- **完成度 [0-100]**：`96 / 100`（`PM_Ops_FeiTuGameWorld` 2026-12-08 独立初验通过 ✅：`node --check` 32/32 零错、`node --test` `33/33 PASS (359.6ms)`、`gate` `0 违规 (149 文件)`、`startGame.bat` 纯 CRLF、0 商业入库/0 嵌套 `.git`/0 自行 Git，8 张自检高清截图全量目检过关；已派 `QA_FeiTuGameWorld` `T-GW-20261208-005` 执行独立终验后单口推送）
- **交付回执**：已完成 `FTEngine v0.0.1.7`（`character-camera-rig` / `character-controller` / `traversal-optics-kit` / `prefab-assembly` 21 文件）离线同步及 9 项体验根治 + QA P0 止血：① 魂系摄影机 `followDamping=0 / orbitDamping=0 / shoulderOffset=0`、滚轮 `[2.4m, 11.5m]` 缩放记忆、5 射线全建筑墙柱/屋顶/障碍 1 帧即时切至碰撞点（`pullInDamping=0`）；② 主角接入 `SharedAssets` 同源 50 骨 LOD0 + 13 组 `souls-action-pack`（0.00° 膝盖轴扭）+ `DoubleSide`、武器手心 `<0.5mm` 毫米级偏移校准（`Socket_Hand_R/L`）与 `Socket_Back` 背部垂坠红披风、全部 6 名村民 NPC 切 LOD0 双面 + 去现代蓝警服 + `HumanoidAnimationClipPlayer` 真实待机 + `groundObjectToFloorY` 精确贴地与接触阴影；③ 接入 `RollVelocityCurve` 根治翻滚起身滑步（`t>=0.86` 速度归零）+ 篝火 Prefab 碰撞体、补齐梯子双向/定帧攀爬动画（`anim_ladder_climb.glb`）与高台重力 `FALL` / 触地 `LAND`（`anim_fall_loop.glb` / `anim_land.glb`）；④ 室内承重柱单块无重叠 + 门过梁/隔墙退让 + `near=0.35` 根治 Z-fighting、进屋保持与室外一致的 `sun=1.45 / hemi=0.88 / fog=0.0058` 恒定亮度并遍历生成 `spec.ambientLights`；⑤ 吸收 QA P0 止血：`hunter_0_0` 迁离出生广场 + 15m 安全区保护（2s 驻留 `100/100 HP`）、修复 `ApocalypseHudController.js` `candidate.preview` 解包导致的爬梯+望远镜 `Uncaught` 死锁、压齐白河断桥/公路地坪与 L3 爆桶贴地、修复 `390×844` 竖屏望远镜按钮重压与字幕透出。验证：`node --check` 49/49 零错、`node --test` **33/33 PASS（395ms）**、`ComplianceGateScanner gate` **0 违规（149 文件）**、双模式 × 双视口无头冒烟全绿（0 报错、0 HTTP>=400、`+0/+0` 显存、`startGame.bat` 纯 CRLF）、8 场景高清实机截图（`tmp/v0210-selfcheck/`）逐张目检通过、0 残留进程、0 自行 Git。

## 评价（SWOT）
- **S（优势）**：一次到位打通 `FTEngine v0.0.1.7` 同步 + 9 项体验根治 + QA `v0.2.0.0` 全部 4 项新揪出 P0 阻断止血，8 张自检截图肉眼变化脱胎换骨（NPC 0 破洞自然待机、进 B01 明亮零穿墙、爬梯抓杠与高台下落成型、白河断桥脚与油桶稳贴桥面），33/33 单测与 `gate` 0 违规全绿。
- **W（不足）**：8 张自检截图未涵盖翻滚中帧/起身帧双连拍与落地 `LAND` 帧实图；序章主角背部红披风仍常驻（策划已排至 `v0.2.4.0` 改为白河 Boss 夺回后解锁）；竖屏虚拟摇杆未顺手落地（按 PM 裁决延至 `v0.2.2.0`）。
- **O（可复用机会）**：`tests/SoulsCameraAndNineFixes.test.mjs` 5 组核心回归断言与 `BuildingCollisionAndZoneSystem.raycastCameraObstruction` 室内 5 射线防穿墙架构可直接支撑后续青岩镇多层建筑与 `v0.2.4` 屋顶探索。
- **T（风险与建议）**：须由 `QA_FeiTuGameWorld`（`T-GW-20261208-005`）独立执行连续截屏终验，重点补拍翻滚起身防滑步连拍、室内 360° 绕柱、完整爬梯→5×望远镜标定链与 `--no-commercial` 洁净回退双视口复测，全绿后方可单口推送 `v0.2.1.0`。
