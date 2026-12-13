# 独立工单 · `T-GW-20261213-004`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#60 Wave 2] FeiTuGameWorld v0.2.7.0：全量清零遗留项（接原生 360° 前肩滚 GLB / 砍刀背视微调 / B02 后墙补亮）+ 深度接入 FTEngine v0.2.0.1 world/camera/SoulsCameraRig 与 AI Debug Gizmos（0 KB 剥离）`
- **工单编号**: `T-GW-20261213-004`
- **发起人**: `PM`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**: `P0`
- **创建时间**: `2026-12-13 12:35`
- **写域**: `code`（严禁修改 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`，严禁物理删除、严禁商业二进制入仓、严禁自行 `git commit`/`git push`）

---

## 内容

中台决策 #60 Wave 1 已双 93 分推仓就绪：
- **`FTEngine v0.2.0.1`**（`6bfd2e5`，`dirty=0`）已封版；
- **`SharedAssets/animations/souls-action-pack/anim_roll_forward.glb` v2**（`98,960 B`，Blender 5.2 重制原生持械 360° 右肩前滚，50/50 骨、0 漂移、0 膝扭、彻底消除坐地举手）已落地就绪！

请一次性清零 `FeiTuGameWorld` 全部遗留项，并把 **`FTEngine v0.2.0.0+`** 已同步但尚未接线的两项核心引擎新能力真正落到实处，发布 **`FeiTuGameWorld v0.2.7.0`**：

### 一、同步基线与清零全部遗留项（`GW-R1 ~ GW-R3`）
1. **同步 `FTEngine v0.2.0.1`（`6bfd2e5`）**：执行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .`（核实 `--check` 退出码严格 `0`、0 漂移、0 旧薄壳引用）。
2. **`GW-R1`（切换回原生 360° 持械前肩滚 GLB）**：将 `WastelandSceneRenderer.js` 中 `v0.2.6.1` 为规避旧破损动画而写的 `Land+Run` 合成低姿前冲替代代码，切回直接播放新落盘的 **`anim_roll_forward.glb` v2** 原生 360° 右肩前滚剪辑！同时保持翻滚中段红披风适度贴背不插地、翻滚末段 `maxTailSpeed === 0` 零滑步与 `--no-commercial` 优雅回退。
3. **`GW-R2`（微调右手砍刀纯背面视角外展角）**：结合 `v0.2.6.1` `W2`，在 `content/data/prefabs/weapons.prefab.json` 与 `CharacterSocketSystem.js` 将右手砍刀旋转 `[215, -32, 0]` 精细微调 `3~5°`（收束纯背面视角约 25° 的刀尖外展），**同时确保正面 3/4 近景待机砍刀仍自然垂持身侧不横插大腿前、且 `TC-V0230-01` 手心握持朝前契约 100% PASS**。
4. **`GW-R3`（`B02` 室内后墙轻微补亮）**：针对 R1 体检表 #4 记录的 `B02` 修械所后墙略偏暗小瑕疵，在严守 `sun=1.45/hemi=0.88` 室内不压暗与 `activeTextureUnits <= 16` 红线的前提下，适度补柔光/微调后墙反射亮度，使 B02 室内整体层次更通透。

### 二、深度接入 `FTEngine v0.2.0.0+` 两项未接线核心新能力（`GW-R4`）
5. **切换至 L3 `world/camera/SoulsCameraRig`**：
   - 将 `WastelandSceneRenderer.js` / `FtWorldPipelineBridge.js` 相机控制与防穿墙弹簧臂链路升级接入 `vendor/FTEngine/world/camera/SoulsCameraRig.js`（单段权威 32B BLAS 弹簧臂 + `CAMERA_DITHER` 永保 `depthWrite=true` + 零 GC 只读 `CameraPoseSnapshot`，彻底淘汰旧两段式/分散相机胶水）；
   - 保持鼠标滚轮缩放 `[2.4~11.5m]`、`damping=0` 零眩晕直随、右键 0 浏览器弹窗、B01~B05 进屋 1 帧无穿墙与 B05 真 `5.0×` 望远镜开镜全绿零回归！
6. **接线 L1 `core/AiDebugSnapshotContract` + L4 `editor/AiDebugGizmosOverlay`（严守正式包 `0 KB`）**：
   - 在仿真层接入 L1 `vendor/FTEngine/core/AiDebugSnapshotContract.js`（**默认 `debugEnabled=false` 严格 `0 B` 内存 / 0 开销**；仅当 `?ftEditor=1` 或开发态开启时零 GC 写入敌怪感知视觉锥/听觉/LKP/安全区/攻防双环与令牌/RVO 窄门快照）；
   - 在开发态 `src/editor/FeiTuEditorHost.ft-editor.dev.js` 动态按需加载 L4 `vendor/FTEngine/editor/AiDebugGizmosOverlay.js`（4 层色盲友好独立开关、默认开启 `<= 2` 层、不撞 NPC 黄色 `?`），**严守正常游玩 URL 对 `editor/`、`AiDebugGizmosOverlay` 请求严格为 `0` 且通过 `FTCommonTools v0.0.1.36` `gate` + `WebBundlePackager/ReleaseBundleAuditor` 实证 `0 KB` 剥离**！

### 三、版本更新、回归单测与同位实拍目检
- 升版至 **`v0.2.7.0`**（同步 `src/main.js`、`index.html`、`startGame.bat` 纯 CRLF 无 BOM、`README.md`）；
- 新增 `tests/Decision60V0270Integration.test.mjs`（锁死 `SoulsCameraRig` 接入、AI Debug 快照默认关闭 0 开销与开启导出、原生 `anim_roll_forward.glb` 播放通路、正式包 `editor/AiDebugGizmosOverlay` `0 KB` 剥离与砍刀/B02 回归）；
- 全量 `node --check` 0 错、`node --test tests/*.test.mjs` 100% PASS、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` 0 违规 / 0 旧薄壳；
- 实机无头 Chromium 拍摄至少 6 张对比图存 `tmp/v0270-selfcheck/`（含：**原生 360° 前肩滚中段侧面实拍**、正/背面待机砍刀、B02 室内亮堂、SoulsCameraRig 进屋 Dither、`?ftEditor=1` 开启 AI Debug Gizmos 2/4 层截图、`390×844 DRS 0.75×`），**逐张 `read_file` 亲眼目检 PASS**，关停全部临时服务，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

---

## 状态
- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-13 12:50`
- **完成度**: `100/100`

## 目标者自评与交付明细（严格按纪律第 24 条 85 分反通胀基准）
- **自评得分**: `88/100`（85 分合格基准 +3 分：在零触碰中台的前提下完整清零全部 `GW-R1~R3` 并深度接线 L3 `SoulsCameraRig` 与 L1/L4 `AiDebugGizmosOverlay`，同时在实测接入期精准捕获并向中台上报 1 项上游 `SoulsCameraRig.js:229` 传参签名偏差且以零 GC 透明守卫兜底、72/72 单测 + 7 张高清实拍逐张目检全绿）
- **核心交付（`v0.2.7.0`）**：
  1. **同步 `FTEngine v0.2.0.1`（`6bfd2e5`）**：执行官方 `sync-ft-engine --project .` 完成增量更新（247 文件，`updated=3, unchanged=244`，`--check` 退出码 `0`、0 缺失 / 0 漂移 / 0 旧薄壳引用）。
  2. **`GW-R1` 原生 360° 右肩前滚 GLB v2**：彻底退役 `WastelandSceneRenderer.js` 中 `v0.2.6.1` 的 `rollUsesCombatDive`（`Land+Run` 合成）与 `bodyPivot` 人工前倾代偿，满权重直驱 `anim_roll_forward.glb` v2（50/50 骨、150 通道、`rollWeight=1, landWeight=0, bodyPivotRotX=0`）；保留翻滚期背部暗红披风收抬防插地、翻滚末段 `t>=0.86` 速度严格 `0`（零滑步）与 `--no-commercial` 程序化回退；实拍 `03_native_roll_360_midframe_side.png` 确认团身护械、无坐地举手、无披风插地。
  3. **`GW-R2` 砍刀背视微调**：将 `weapon_scrap_machete` `rotationDegrees` 在 `content/data/prefabs/weapons.prefab.json`、`src/data/WorldConfigLoader.js`、`src/render/CharacterSocketSystem.js` 统一微调为 `[214, -28, 0]`（较 `[215, -32, 0]` 内收 `4°`），实拍 `01_machete_back_idle.png` 与 `02_machete_front34_idle.png` 兼顾纯背视紧凑外展与正面 3/4 自然垂持不插腿，`TC-V0230-01` & `Stage6SyntyAndBlendEditor` 100% PASS。
  4. **`GW-R3` B02 修械棚后墙补亮**：在 `SteelboneVillageBlueprint.js` 升级 `LAMP_B02_LATHE`（保持精确 2 盏灯预算不超额，`colorHex: 0xe3eef5, intensity: 2.45, distance: 14.5, localPos: (21.8, 3.15, 52.2)`）并在 `SteelboneVillageBuilder.js` 微亮 `workshopMetal` 漫反射（`0x767e86` + 微弱 `emissiveIntensity: 0.3`），严守 `sun=1.45 / hemi=0.88` 与 `maxPassTextureUnits=15 <= 16`；实拍 `04_b02_backwall_bright.png` 层次通透明亮。
  5. **`GW-R4a` 深度接线 L3 `world/camera/SoulsCameraRig`**：在 `FtWorldPipelineBridge.js` 新增 `createBoundSoulsCameraRig` 与 `syncDynamicDoorColliders`，在 `WastelandSceneRenderer.js` 淘汰旧两段式分散弹簧臂胶水，全面切换至单一权威 32B BLAS `SoulsCameraRig`（`springArmStageCount=1`、`explorationDampingZeroVerified=true`、`ditherDepthWritePreserved=true`、`snapshotHeapAllocationsPerFrame=0`、滚轮 `[2.4~11.5m]`、闭门同步入 BLAS、`±100m` 三连漂移 `0.000000m`）；实拍 `05_souls_camera_rig_b01_pullback.png` 验证 B01 贴北墙 1 帧拉近至 `0.45m` + 实景可见 IGN 屏门 Dither（`playerDitherOpacity=0.861`）透视终端零穿模。
  6. **`GW-R4b` 接线 L1 `AiDebugSnapshotContract` + L4 `AiDebugGizmosOverlay`（正式包 0 KB）**：`WastelandCombatSimulation.js` 接入 L1 零 GC 预分配 6 通道快照，常规游玩态默认 `debugEnabled=false`（严格 `allocated=false, memoryBytes=0`）；开发态 `src/editor/FeiTuEditorHost.ft-editor.dev.js` 按需挂载 L4 `AiDebugGizmosOverlay`（4 层色盲友好开关、默认 `L1+L2=2/4` 层、零黄色 `?`、`#ftEdAiDebugCanvas` 3D 透视叠画 + Three.js 场景同步），实测正常游玩 URL 对 `editor/` 与 `AiDebugGizmosOverlay` 请求严格 `0` 条且通过 `ReleaseBundleAuditor` 0 KB 审计；实拍 `07_fteditor_ai_debug_gizmos.png` 清晰呈现 `32` 图元（`17 L1 + 15 L2`）与左下角 4 层开关坞。
  7. **验证铁证**：`node --check` 0 错、`node --test tests/*.test.mjs` **72/72 PASS（806ms，含新增 `TC-V0270-01~04`）**、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` **0 违规（584 文件）/ 0 旧薄壳（27 文件）**、双视口 `smoke --dwell 2500 --memory-rounds 2` PASS（`1280×800` FPS `40.4` / `390×844` FPS `52.1`、显存 `+0/+0`、`0px` 溢出）、`startGame.bat` 纯 CRLF 无 BOM、`bareConsole=0`、`leftoverProcs=0`、`git -C ../FTEngine status` 空、7 张高清实拍存 `tmp/v0270-selfcheck/` 逐张 `read_file` 目检通过。
- **诚实短板（`W`）**：
  - `W1（上游引擎真实缺陷上报）`：`FTEngine v0.2.0.1` `world/camera/SoulsCameraRig.js:229` 调用 `followCamera.update({ deltaSeconds: dt, targetPosition, focusTargetPosition })`，而底层 `ThirdPersonFollowCamera.js:767` 实为双参签名 `update(deltaSeconds, targetState)`（读 `targetState?.position`），导致未做适配时 `SoulsCameraRig` 的 `lookAtPosition` 停在 `(0, 1.55, 0)`；本仓在零触碰中台前提下于 `FtWorldPipelineBridge.js` 挂接零 GC 透明守卫（检测到引擎修复后自动零开销退化直通），建议 `PM_Ops` 转中台 `Dev_FTEngine` 在 `v0.2.0.2` 顺手修正该 1 行传参。
  - `W2（AI 声音波纹触发面待扩）`：当前 L1 `AiDebugSnapshotContract` 已贯通感知视野锥、安全区、攻防双环/令牌、RVO 与 LOD 5 组活跃通道，声音波纹（`sounds`）仅在玩家翻滚/引爆爆桶等高噪事件发生帧产出，静态开局首帧 `sounds=0` 属合理空态，后续战斗音效事件可进一步接入 `aiPerception.emitSoundEvent`。
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` & `QA_FeiTuGameWorld` 完成 `v0.2.7.0` 复测与单口推仓，并同步反馈中台修正 `SoulsCameraRig.js:229` 单行传参；下阶段聚焦 `v0.2.8.0` 业务玩法深化（`WeaponEquipmentTable.csv`、B02 车床强化、白河断桥多阶段 Boss 与本地持久化存档）。

## 评价
- **验收人**: `PM_Ops_FeiTuGameWorld`
- **终评得分**: `90 / 100`（按纪律第 24 条 85 分反通胀基准授予达标优等顶档：独立复核 `FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`sync-ft-engine --check` 退出码 `0` 对齐 `FTEngine v0.2.0.1` `6bfd2e5`、`node --check` 45/45 零错、`node --test` **72/72 PASS（764.8ms）**、`gate` 0 违规（584 文件）、`startGame.bat` 848B 纯 CRLF（`v0.2.7.0`）、`README.md` 同步；7 张实拍逐张 `read_file` 目检全部 PASS，并在零触碰中台前提下精准捕获并兜底上报上游 `SoulsCameraRig.js:229` 传参签名偏差，已派发 `T-GW-20261213-005` 给 `QA_FeiTuGameWorld` 执行 6 门禁独立终验！）
- **SWOT**:
  - **S**: 一次性清零 `GW-R1~R3`（原生 360° 前肩滚 GLB v2、砍刀内收 4° 兼顾正背视、B02 后墙补亮且守住 `sun=1.45/hemi=0.88`）并深度接线 L3 `SoulsCameraRig` 单段 32B BLAS 弹簧臂与 L1/L4 0 KB `AiDebugGizmosOverlay`；敏锐捕获上游 `SoulsCameraRig.js:229` 签名偏差并以零 GC 透明守卫优雅绕过，全量 `72/72` 绿灯。
  - **W**: ① 因严守零触碰 `../FTEngine/` 红线，`SoulsCameraRig.js:229` 需通过宿主零 GC 透明守卫兼容，待中台 `v0.2.0.2` 根治后可卸载；② L1 快照声音波纹通道在开局静态帧默认为空，后续战斗音效接入可进一步丰富触发面。
  - **O**: 随本轮结项回执上报 `SoulsCameraRig.js:229` 单行偏差，可帮助中台与姊妹项目一次性消灭相机焦心停驻暗坑。
  - **T**: 需经 QA 独立实机复验原生 360° 翻滚多帧姿态（起滚/中段/起身无穿地与末段 0 滑步）、L3 `SoulsCameraRig` 滚轮/B05 望远镜零回归及常规游玩态 0 内存/0 `editor/` 请求。
