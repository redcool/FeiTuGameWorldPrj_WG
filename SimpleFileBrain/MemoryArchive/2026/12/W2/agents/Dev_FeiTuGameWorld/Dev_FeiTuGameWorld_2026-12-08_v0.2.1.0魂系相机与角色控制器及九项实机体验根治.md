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
- **当前状态**：`[DISPATCHED]`（2026-12-08 17:11，中台 `AssetDev 007` 13 组魂系零膝扭动作库 + `<0.5mm` 武器手心报告与 `FTEngineMaster 008` **`FTEngine v0.0.1.7`** `da3e31f` 全部 99 分验收推送，中台 `PM_Ops` 正式翻牌为 `[DISPATCHED]` 并无缝追加进在途项目槽位 `ad_aea4d6e7`！）
- **创建时间**：`2026-12-08 15:58`
- **完成时间**：`（Dev_FeiTuGameWorld 完工后填写）`
- **完成度 [0-100]**：`（PM_Ops_FeiTuGameWorld 验收后填写）`
- **交付回执**：（待 Dev_FeiTuGameWorld 填写）

## 评价（SWOT）
（待 PM_Ops_FeiTuGameWorld 验收后填写精简 4 行 SWOT）
- **S（优势）**：...
- **W（不足）**：...
- **O（可复用机会）**：...
- **T（风险与建议）**：...
