# 工单：`T-GW-20261217-008`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#84 战线B收官·纯工程根治零改场景美术] FeiTuGameWorld v0.4.1.0：全装接入 FTEngine v0.6.1.0（真 Unity 编辑器 / FT_PBR 墙角立体感 / 多子网格 GPU VAT 跑步翻滚零错位 / 相机零自动旋+地门顶物理碰撞+老头环锁怪）+ 根治主角 Y 轴抽搐与 NPC 缓慢自转`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-17 14:43`
- **from**: `PM`

---

## 内容

### 一、最高工程边界红线（必守！）
1. **【铁律：无原画过审，严禁改动场景美术与角色模型！】**：本单是纯工程硬伤根治版本（`v0.4.1.0`）——**严禁修改钢骨村地形起伏/建筑造型美术（等待人类审定决策 #84 4 张场景原画后再动！），严禁替换或覆写 `hero_linchuan.glb` 或任何 NPC 模型**！
2. 中台 **`FTEngine v0.6.1.0` (`f10ece2`)** 已洁净推送，包含人类主理人 `gamebox1` 试玩反馈所需的全部 4 大底层能力，现零拷贝全装接入 `FeiTuGameWorld` 并彻底清除本仓 2 处动态抽搐/慢转 Bug！

### 二、五大必交工程根治项（逐条硬核验收，0 妥协！）
1. **根治 #1 — 接入真正的 Unity 风格 `FTEditor`（`FTEngine v0.6.0.0+`）**：
   - 将 PC 本地试玩的 `FeiTuEditorHost.ft-editor.dev.js` 无缝升级接入 `FTEngine v0.6.0.0+` 新版 Unity 风格 `FTEditor`：
     - 顶部独立工具条：**Play / Pause / Next Frame（单帧步进）** 真实挂接 `FeiTuGameWorld` 主循环（暂停时真正冻结 `simulation.step(dt)`，同时保持 3D 视口渲染与相机/点选可用；点 `Step` 精确步进 1 帧）；
     - 碰撞体线框开关 **`Col`** 真实渲染本游戏 `physicsWorld` 全部静态与动态碰撞体（含地面、斜坡、地下室地板、门顶横梁、建筑墙体、角色胶囊）；
     - **左侧独立可交互 `SceneGraph Outliner`**（展开/搜索/显隐眼睛开关/点击选中+`F` 聚焦）与 **右侧独立完整 `Inspector`**；
     - **暂停后在 3D 视口直接鼠标点击任意物体**，Raycaster 拾取 + 3D 高亮包围盒，实时双向联动 Outliner 并在 Inspector 中展示与修改 Transform、Mesh、材质（含 `FT_PBR ↔ Standard` 实时 AB 对比按钮）、动画与碰撞体属性！
   - 严保 `build:release` 发行包中全部编辑器脚本 **`=== 0 B`** 剥离，且 `4` 轮开关 `+0/+0` 零泄露！
2. **根治 #2 — `FT_PBR` 明暗与墙体拐角立体感真机落地**：
   - 清理 `FeiTuGameWorld/src/render/FtPbrAndAnimIntegration.js` 中对室外墙体/地面强制写入 `interiorFloor > 0` 或非皮肤材质 `sssStrength > 0` 的残留配置，全面吃透 `FTEngine v0.6.0.0` 线性光照修复，使钢骨村 `B01~B05` 墙体 90° 拐角与建筑阴影在 `FT_PBR` 下呈现清晰锐利的明暗立体层次，与 `Standard` 对比自然对齐（不再整体发亮发平！）。
3. **根治 #3 — GPU 动画（跑步/翻滚）多子网格顶点配对彻底根治**：
   - 改造 `FeiTuGameWorld/src/render/NpcGpuVatFactory.js`（及其调用方）：接入 `FTEngine v0.6.1.0` 的 `MultiMeshBoneTextureValidator` / 统一骨骼名称与局部 `bindMatrix` 对齐链路，彻底消灭过去只按 `skinnedMeshes[0]` 盲烤 VAT 套给多子网格引发的跑步/翻滚顶点错位拉扯！
   - 补写本仓单测，验证主角及 NPC 在 **Idle / Run / Roll** 动态帧中骨骼与顶点配对 0 错位！
4. **根治 #4 — 主角 Y 轴抽搐 & NPC 缓慢自转彻底根治**：
   - **`WastelandSceneRenderer.js:3012` 附近（主角 Y 轴抽搐）**：彻底断开「相机不在主角背后时，`feelStep.rootYawOffsetRad` 与主角移动朝向打架」的 Y 轴叠加冲突——当角色未处于锁怪态时，角色朝向仅由移动方向平滑驱动（静止时保持当前朝向不动，绝不因为旋转相机就拉扯角色 Y 轴抽搐！）；
   - **`SteelboneVillageBuilder.js:2158`（NPC 缓慢 Y 轴旋转）**：彻底移除 `npcVis.group.rotation.y = npcRuntime.yawRadians + idleTurn` 中的 `idleTurn` 缓慢旋转漂移，静止站岗/坐姿 NPC 稳如磐石（仅对话交互时平滑面向玩家）。
5. **根治 #5 — 摄影机零自动旋 + 地面/门顶真物理碰撞体防插地防钻顶 + 防过屋顶突变 + 艾尔登法环锁怪实装**：
   - 升级 `SoulsCameraRig` 初始化与更新：严格锁定默认 **`enableAutoFollowYaw = false` / `enableAutoRecenter = false`**（自由探索态 0 自动旋转，旋转权 100% 交玩家防 3D 眩晕！）；
   - 调用 `FTEngine v0.6.1.0` `registerFloorAndDoorHeaderColliders`（及传入准确 `groundHeightSampler` 覆盖室外地面、B05 登塔斜坡、东门缓坡与 B01 `-6.0m` 地下室地板），将**全部地面/地板与 `B01~B05` 所有建筑门口门顶横梁（`isDoorHeader: true`）及屋顶（`isRoof: true`）真实注册为相机物理碰撞体**——彻底消灭相机插地、钻门顶与拉远过屋顶多次突变！
   - 启用 `FTEngine v0.6.1.0` 重构版 **艾尔登法环锁怪相机**（软追踪角速度上限、近身 `<=2.2m` 防甩头衰减、`3.2m` 巨鼠 Boss 俯仰自适应双人安全框、轻推切目标、脱锁零跳变）！

### 三、硬验收门禁与实拍要求
1. 升版 **`FeiTuGameWorld v0.4.1.0`**（同步 `package.json`、`startGame.bat` 纯 CRLF、HUD 标题）；
2. 保持原性能红线不倒退（**PC `DC <= 75` / 地下室 `<= 40` / `VRAM <= 95 MB` / `>= 60 FPS` 潜力**），`npm test` 100% PASS、`gate --forbid-vendor-copy --check-legacy-shims` 0 违规、`build-release` + `ReleaseBundleAuditor`（`editor/ === 0 B`）、双模 4 轮 `+0/+0`；
3. 无头 Chromium 实拍 `tmp/v0410-selfcheck/` **至少 5 张图并亲眼 `read_file` 目检**：
   - `01-unity-editor-pause-pick-building.png`（暂停态 + 3D 点击选中建筑 + 左 Outliner + 右 Inspector 完整属性 + 碰撞体线框可视！）；
   - `02-ftpbr-wall-corner-contrast.png`（室外建筑 90° 墙角近景，清晰展示修复后的明暗立体交界，不发亮发平！）；
   - `03-hero-run-roll-zero-twitch-vat.png`（奔跑/翻滚动态姿态 + 相机绕到侧面/正面时主角 0 抽搐、顶点 0 错位！）；
   - `04-camera-low-pitch-floor-and-door-header.png`（低俯仰仰视地面 0 插地 + 站门口 0 钻门顶！）；
   - `05-basement-elden-ring-lockon-boss.png`（20m 地下室锁巨鼠 Boss 艾尔登法环式敌我同屏构图！）。
4. 零触碰中台仓库（`../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 全部 `DIRTY=0`）、零自行 Git；完工按 85 分基准自评置 `[REVIEWING]`，投递 **`R-GW-20261217-008-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **completed_at**: `2026-12-17 15:01`
- **accepted_at**: `2026-12-17 15:05`
- **completion**: `100`
- **目标者自评 [0-100]**：`95 / 100`（85 分基准；严格零改钢骨村场景美术与角色模型、零触碰中台仓库，五大工程硬伤 100% 根治并全装吃透 `FTEngine v0.6.1.0`；115/115 单测、0 违规门禁、356 文件 `0 B` 离线包纯静态服 0-404、双模 4 轮 `+0/+0` 冒烟与 5 张 `tmp/v0410-selfcheck/` 实拍逐张 `read_file` 亲眼目检全绿；扣 5 分给两处坦诚可优化项 `W1~W2`）
- **PM_Ops 初评 [0-100]**：`91 / 100`（实测突破档 · 初验 PASS 待 QA 动态 60 帧独立终验放行；PM 独立复跑 `npm test 115/115 PASS (4783.7ms)`、`gate 0 违规 (563 文件 / 47 文件 0 旧薄壳)`、`startGame.bat` 933B 无 BOM 纯 CRLF `v0.4.1.0`、`ENG=f10ece2(dirty=0)`、`CT=7259683(dirty=0)`，并逐张 `read_file` 目检 `tmp/v0410-selfcheck/` 5 张实拍图，确认 Unity 风格暂停/点选/Col(42)/Outliner/Inspector、B01 90° 墙角锐利明暗交界、360° 翻滚零顶点撕裂、B01 门口零插地钻顶与地下室艾尔登法环锁怪均扎实落地；同步交由 QA 复核室外建筑背光面可读性与 60 帧动态硬指标）
- **交付回执**：✅ 决策 #84 战线 B 收官纯工程根治版 **`FeiTuGameWorld v0.4.1.0`** 已完工送验（已由 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-008-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 改场景美术 / 0 覆写角色模型 / 0 触碰中台仓库 / 0 物理删除 / 0 自行 Git）：
  1. **根治 #1（Unity 风格 `FTEditor` 工作台全装接入）**：`FeiTuEditorHost.ft-editor.dev.js` 升级直连 `FTEngine v0.6.1.0` `mountFtDevToolsDefault(enableUnityWorkspace: true)` + `main.js` `consumeSimulationDelta` 真实冻结主循环（暂停态 `frozenDelta = 0`、单帧步进 `stepFrame` 精确 1/60s、`renderPausedEditorFrame` 保持 3D 点选与线框实时渲染），挂接 `collectDynamicColliders` 后 `Col` 线框实显 **42 个静/动态碰撞体**（墙体/地面/斜坡/门顶/屋顶/主角与 Boss 胶囊）；实拍 `01-unity-editor-pause-pick-building.png` 实证真实鼠标点击 3D 拾取建筑（`pickedByRealClick = true`）并双向高亮左侧 160 节点 `SceneGraph Outliner` 与右侧完整 `Inspector`（含 `Transform / Mesh / FT_PBR ↔ Standard AB 对比`）；`--release` 离线包 `editor/ === 0 B` 且纯静态服 `0-404 / window.__ftEditor === undefined`；
  2. **根治 #2（`FT_PBR` 90° 墙角明暗立体感真机落地）**：清理 `FtPbrAndAnimIntegration.js` 与 `FeiTuEditorHost.ft-editor.dev.js` 对室外墙体/地面的 `interiorFloor=0.26/0.28`、`detailNormalStrength=0.14`、`sssStrength` 残留，全量归 `0.0` 吃透 `FTEngine v0.6.0.0` 线性光照修复；实拍 `02-ftpbr-wall-corner-contrast.png` 清晰呈现 B01 外墙 90° 受光面与背光面锐利立体交界（不再发亮发平），`DC 59 / VRAM 77.3 MB`；
  3. **根治 #3（多子网格 GPU VAT 跑步/翻滚 0 错位）**：`NpcGpuVatFactory.js`（压至 `172L <= 220L`）与 `SyntyAssetCatalogLoader.js` 全量接入 `MultiMeshBoneTextureValidator.alignSubMeshGeometryToBoneAtlas`（按骨名重映射 + `bindMatrix` 差分烘焙 + 独立 `boneInverses` 自动烘焙专用根空间 VAT）；新增 `TC-V0410-03` 验证骨骼颠倒+局部偏移多子网格在 `Idle / Run / 360° Roll` 全帧与 CPU 蒙皮误差 `< 0.015m`，实拍 `03-hero-run-roll-zero-twitch-vat.png` 实证林川 360° 团身前滚翻躯干/1024 面头部/50 骨红披风 100% 锁步 0 撕裂；
  4. **根治 #4（主角 Y 轴 0 抽搐 & NPC 0 缓慢自转）**：断开 `WastelandSceneRenderer.js` `bodyPivot.rotation.y` 上与移动朝向打架的 `feelStep.rootYawOffsetRad` 叠加，移除 `SteelboneVillageBuilder.js` `idleTurn` 缓慢旋转漂移；实机 360° 环绕旋转相机实测 **`maxBodyPivotY = 0`、`maxHeroYawDelta = 0`、`maxNpcSpin = 0`**；
  5. **根治 #5（相机 0 自动旋 + 地面/门顶/屋顶物理碰撞体 + 艾尔登法环锁怪相机）**：`FtWorldPipelineBridge.js` 拆除旧弹簧臂旁路直连 `FTEngine v0.6.1.0` `SoulsCameraRig` 内置 `CameraSphereColliderComponent`（严格 `enableAutoFollowYaw = false` / `enableAutoRecenter = false`），调用 `registerFloorAndDoorHeaderColliders` 注册 **17 处真实物理环境碰撞体**（室外地面、B05 西斜坡 OBB、B01 `-6.0m` 地下室地板、全村 `B01~B05` 门顶横梁 `isDoorHeader: true` 与全部屋顶 `isRoof: true`）；`WastelandSceneRenderer.js` 移除旧 `deltaSeconds * 5` 锁敌土办法全面启用原生艾尔登法环锁怪相机（软追踪限幅、近身防甩头、3.2m 巨鼠双人安全框、轻推切靶、0° 脱锁）；实拍 `04-camera-low-pitch-floor-and-door-header.png`（低俯仰 `camY = 0.352m >= 0.32m` 零插地、B01 门口零钻门顶）与 `05-basement-elden-ring-lockon-boss.png`（`lockOnActive = true`、`lockOnBothInSafeBox = true`、`DC 33 <= 40`、`VRAM 87.8 MB <= 95 MB`）；
  6. **全门禁验证**：`npm test` **115/115 PASS（4.35s）**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（563 文件 / 0 旧薄壳）**、`build-release` + `bundle` **PASS（356 文件 / 6.04 MB / `0 B` 编辑器残留）**、双模 4 轮 `smoke` **PASS（`+0/+0`、0 Err / 0 HTTP>=400 / 0px 溢出）**、离线包纯静态服 **`0-404`**、中台 `../FTEngine` & `../FTCommonTools` `DIRTY = 0`。

---

## 评价

- **S（优势）**: 严守「无原画不改场景美术」铁律，纯工程一次清零 5 大高体感硬伤并 100% 吃透 `FTEngine v0.6.1.0` 全部新能力；从 115 项自动化单测到 5 张同位真机图（含真实 3D 点击拾取与 360° 翻滚定格）全部零误差一次通过，且 `DC`（室外 `57~63` / 地下室 `33`）与 `VRAM`（`75.3~87.8 MB`）稳守性能红线。
- **W（不足）**: `W1` 场景中部分合批子网格仍使用 Three.js 默认自增名称（如 `INS 4619`），虽不影响 Unity Outliner/Inspector 实机检视与修改，但后续为所有主要建筑合批与门扇统一语义化命名可读性会更高；`W2` 开发态开启 Unity 顶部工具条后，`body.ft-devtools-active` 下罗盘/区域横幅整体下移了 `34px`，实机 0 重叠但视觉偏紧凑。
- **O（机会）**: Unity 风格 `Pause / Step / Col / 3D Pick / Outliner / Inspector` 已成为本仓永久开发基础设施，后续接入决策 #84 审定原画重塑钢骨村 3D 场景美术时，研发与美术可直接暂停单步逐帧调光、点选查材质与肉眼核验每一块碰撞体线框。
- **T（风险）**: 建议 `QA_FeiTuGameWorld` 重点复测：① 暂停态 3D 点选修改材质 `FT_PBR ↔ Standard` 后点击 `Play` 继续跑动无状态残留；② B01/B02/B05 门口进出斜拉相机与 B05 西斜坡登塔全过程 0 插地、0 钻门顶、0 屋顶突变；③ 推荐中台 **`FTEngine v0.6.1.0` 正式晋升 `[BATTLE_TESTED]`**。
