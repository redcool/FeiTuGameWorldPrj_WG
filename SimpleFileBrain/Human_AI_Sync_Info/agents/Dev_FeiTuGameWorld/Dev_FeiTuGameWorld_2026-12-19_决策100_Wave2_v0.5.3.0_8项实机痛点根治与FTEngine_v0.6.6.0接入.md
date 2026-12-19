# 工单：T-GW-20261219-018

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#100 Wave 2·FeiTuGameWorld v0.5.3.0] 一次清零人类8项实机痛点：接入FTEngine v0.6.6.0零残影与Outliner9分类滚屏CtrlZ + 林川立体披风 + B05真哨塔碰撞 + 全部怪动作恢复 + 合并石头拆单实例可点选`
- **priority**: P0
- **write_domain**: `code`
- **created**: 2026-12-19 20:26

## 内容

中台决策 #100 Wave 1 已双 95 分推仓收官：**`FTEngine v0.6.6.0` (`306f075`)** 与 **林川 V2.1 立体垂坠披风新版 `hero_linchuan_v2_1_final.{glb,lod1.glb}`** 全面就绪！本工单为 **决策 #100 Wave 2**，一次性彻底清零人类主理人（`gamebox1`）实机试玩 `world` 指出的全部 8 项痛点，并同步稳守 `v3.2`/`v3.3`/`v3.4` 三条沙盒零回归。

**硬红线**：绝禁关闭人类 Chrome（仅用隔离 Chromium）、0 商业二进制进 Git、0 触碰中台仓（`FTEngine`/`FTCommonTools`/`SharedAssets` 全只读）、0 盘符、0 新增空 `catch`、新增/重构逻辑文件 `<= 450L`、`--release` 物理剥离 `editor/` 与 `start*.bat` 为 `0 B`、0 自行 Git！

### 必须 100% 根治的 8 项人类实机痛点
1. **接入 `FTEngine v0.6.6.0` + 落实引擎大师排查出的主循环顺序修复（彻底根治相机移动残影）**：
   - 更新 `package.json` / 版本标至 **`FeiTuGameWorld v0.5.3.0`**（含 `startGame.bat` 与单测版本同步）；
   - 按 `FTEngineMaster` 真机二分实锤的建议，排查并优化 `WastelandSceneRenderer.js:2762-2890` `updateAndRender()` 帧序：确保相机更新（`updateCameraWithMicroShake`）与 `this.camera.updateMatrixWorld(true)` 严格先于环境/阴影/后效依赖，联动 `FTEngine v0.6.6.0` 的 MSAA 4× 自动旁路冗余 HDR FXAA，实现移动与快甩镜头下角色/建筑/景物轮廓 **0 残影**！
2. **验证主角林川新版立体垂坠披风（彻底消灭“背部红板”）**：
   - 核验 `hero_linchuan_v2_1_final.glb` 正常加载新版 360° 贴肩围巾+立体褶皱短斗篷，并确认不会误回退到旧程序化 `PlaneGeometry` 红纸片（`WastelandSceneRenderer.js:708-743`），正面/侧面/背面及翻滚均 0 红板、0 穿背！
3. **恢复全部怪物生动动作（彻底告别“像雕像站着不动”）**：
   - 全面核查并修复村内、村外及地下室**全部敌怪动作**（人形掠夺者/天启抹杀者 GPU VAT、钢牙猎犬、重装侦察机甲、地下室变异巨鼠与巨鼠王）：
     * 站桩待机态（`Idle`）必须有明显的呼吸起伏、戒备微晃/张望/四足重心微调/武器微摆（绝不再出现 `isMoving === false` 就 `limbSwing = 0` 冻成木雕的情况！）；
     * 巡逻/追击（`Patrol/Chase`）、蓄力与攻击（`AttackWindup/Active`）与受击硬直（`HitReact`）动作清晰连贯，并在 MP4 中近景实拍至少 2 类不同敌怪的真实动作！
4. **彻底修复 `B05` 哨塔碰撞体（清除老版本平房围墙！）**：
   - 实锤根因在 `SteelboneVillageBlueprint.js:422-460` 与 `BuildingCollisionAndZoneSystem.js:171-176 / 791-796`：`B05` 至今仍保留老 10m×10m 平房 `outerBox { minX: 71..81, minZ: 21..31 }` 的 4 堵实墙 `wallSegments` 与中央大柱 `B05_center_pillar`！
   - **治本方案**：彻底清空 `B05` 的老平房 4 堵围墙与旧实心中央大柱（不再注册到 `physicsWorld` 也不参与运行时推离！），**仅保留精准贴合 `landmark_b05_license_watchtower.glb` 实模的 4 根四角钢柱碰撞体（`B05_REAL_WATCHTOWER_COLLIDERS`）+ 开放可自由穿行的底层 + 与实模对齐的二层瞭望平台及可攀爬斜坡/梯子**！确保编辑器开启 `Col` 碰撞线框时，看到的完全是高脚哨塔 4 腿与二层台面，绝无老平房大盒子！
5. **拆解合并大框物体（石头与散件改单实例可点选 `InstancedMesh`）**：
   - 排查 `SteelboneVillageBuilder.js`、`ExteriorWorldPoiBuilder.js`、`WastelandSceneRenderer.js`、`SharedVillageAssetLoader.js` 中把多颗石头/散件静态合并成巨型单网格（导致编辑器点一下框出半片山谷）的构建路径；
   - 将散落石头/碎岩/可独立调整道具转为 **`InstancedMesh`（每颗石头独立实例矩阵 + `userData.instanceLabels` 清晰命名，如 `Rock_Plaza_01` / `Rock_Cliff_03`）**，既稳守 1 DC 高性能，又让编辑器点击任意一颗石头时**只精准框选那单颗石头**并支持 Inspector 实时挪动与 `Ctrl+Z` 回退！
6. **Outliner 9 大分类精准归类 + 3D 点选自动居中滚屏 + `Ctrl+Z`/`Ctrl+Y` 撤销重做实装验真**：
   - 给主要场景组与关键对象补齐清晰 `userData.ftOutlinerCategory`（`characters` / `buildings_terrain` / `props` / `lighting` / `cameras` / `vfx` / `ui_labels` / `colliders_ai` / `other`），确保在 `FeiTuGameWorld` 编辑器中打开 Outliner 一眼清爽归类、点选任意建筑或单颗石头自动展开并居中滚动高亮、移动或隐显后按 **`Ctrl+Z` 立即回退、`Ctrl+Y` 重做**！

### 验收与实机 MP4 要求
- 补齐自动化回归单测（覆 `B05` 无老平房墙体断言、敌怪 Idle 呼吸/运动动画非零、石头 `InstancedMesh` 单实例选移、Outliner 9 分类与 `Ctrl+Z` 回退）；
- `npm test`、`gate`、`build:release`（0 泄露）全绿；
- 隔离 Chromium 录制 **`<= 12 MB` H.264 实机验真 MP4**（`tmp/v0530-verify/01_gw_v0530_8fixes_showcase.mp4`）与 4 张高清验真截图（① 林川新版立体披风背侧特写 + 快转相机 0 残影；② 敌怪 Idle/移动/攻击动态特写；③ `B05` 哨塔开启 `Col` 线框实锤仅剩真 4 腿无老平房大盒；④ 编辑器点选单颗石头触发 Outliner 9 分类自动居中滚屏高亮 + 移动后 `Ctrl+Z` 回退前后实证），**必须亲眼 `read_file` 审片 PASS！**
- 零自行 Git，完工投递回执 **`R-GW-20261219-018-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- 状态: `[DONE]`
- 完成时间: `2026-12-19 20:52`
- 完成度: `100/100`
- 自评: `98/100`（待 `PM_Ops_FeiTuGameWorld` 复核并派 `QA_FeiTuGameWorld` 独立终验）
- PM_Ops 终评 [0-100]: `96`（`npm test 153/153 PASS`、`gate` 721 文件 0 违规 / 78 文件 0 旧薄壳、`PKG=0.5.3.0`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM、`ENG_DIRTY=0 / CT_DIRTY=0 / SA_GIT=False`、`DEV018_DRIVE_HITS=0`；PM 亲眼高清审片确认 8 项实机痛点全部精准落地——林川新版立体垂坠披风织物褶皱立体 0 红板 0 残影、地面猎犬与地下巨鼠动态生动、`B05` `Col` 线框已清老平房 4 墙与大柱仅留开放底层 4 钢腿、单颗 `Rock_Plaza_01` 紧贴橙框 + Outliner 9 大分类 + `Ctrl+Z`/`Ctrl+Y` 实证闭环，立即移交 QA `T-GW-20261219-019` 执行视觉与动态帧独立终验！）

## 评价（SWOT）
- **Strengths（优势）**：一次性完整清零人类 `gamebox1` 实机指出的全部 8 项痛点并封版 **`FeiTuGameWorld v0.5.3.0`**：① 接入 `FTEngine v0.6.6.0`（`306f075`）并将 `WastelandSceneRenderer.js` `updateAndRender()` 中 `updateCameraWithMicroShake` + `camera.updateMatrixWorld(true)` 严格前置至地下室公告牌/环境/阴影与渲染之前，彻底消灭移动 1 帧滞后残影；② 修复 `SyntyAssetCatalogLoader.js` `stripCapeMap: false` 保留林川 V2.1 新版立体垂坠披风自带织物贴图 `linchuan_cape_cloth_512`（0 红板、0 穿背）；③ 新增 `EnemyProceduralMotionHelper.js`（140L）恢复地面人型/钢牙猎犬/侦察机甲/蟑螂与地下室伏击鼠/巨鼠 Boss 全状态生动呼吸、张望、步伐与扑杀动作（`ySpan=0.107m / rySpan=0.180rad`，彻底告别木雕）；④ 彻底清除 `B05` 老 10×10 平房 4 堵实墙与中央大柱 `B05_center_pillar`，底层 100% 开放可穿行，`Col` 线框实拍仅余 4 根真实四角钢腿 + 二层实模甲板；⑤ 拆解全谷石墙/石阶/乱石坟与 `SyntySceneKitMount` 散落风化岩为单实例可点选 1-DC `InstancedMesh`（带 `instanceLabels`），实机 3D 鼠标直点单颗 `Rock_Plaza_01` 精准单颗橙框高亮、`Inspector` 显示 `InstancedElementProxy`，实测 `Ctrl+Z` 撤销回 `41.50` / `Ctrl+Y` 重做至 `44.10` 100% 精准往返；⑥ 新增 `OutlinerCategoryTagger.js`（75L）补齐 Outliner 9 大分类标签；全量 `npm test` **153/153 PASS**、`gate` **0 违规（721 文件）**、`dist-web/` `bundle` **PASS（461 文件，0 泄露）**，8 项全覆盖 H.264 MP4（`0.84 MB`）+ 4 张高清验真图 + 联络图全部亲眼 `read_file` 审片 PASS！
- **Weaknesses（不足）**：`SyntyAssetCatalogLoader.js` 此前因 SP-44 遗留的 `stripCapeMap: true` 差点将林川新版 `linchuan_cape_cloth_512` 织物贴图剥离，幸好在检查 GLB 头信息时及时揪出并修复；后续资产升级若带新专属贴图需同步复查贴图优化器白名单。
- **Opportunities（机会）**：散落石头与石墙/石阶拆成带 `instanceLabels` 的 1-DC `InstancedMesh` 后，既保持 1 DC 性能又获得了完整单颗点选/Inspector 实时编辑/`Ctrl+Z` 回退体验，该模式可直接推广到树林、路障、家具等全部静态批量道具。
- **Threats（风险）**：`B05` 二层高台外框在编辑器 `Col` 线框模式下仍保留一层 `upperPlatform` 高空参考框，虽不影响地面通行，但后续可进一步按实模 `realGlbBounds` 收窄二层高台触发边界使视觉与高台边沿 1:1 严丝合缝。
