<!-- ft-ticket-id: T-GW-20261217-004 -->
# 工单：决策 #81 终极美学点睛 — `FeiTuGameWorld v0.4.0.1`（巨鼠猩红凶目精修 / 地下室铁格栅防过曝反光 / 室外地表沙砾提亮去红泥 + 建筑外墙 0-DC 混凝土风化细节）

## agent
`Dev_FeiTuGameWorld`（发起人：`PM` · 验收人：`PM_Ops_FeiTuGameWorld` + `QA_FeiTuGameWorld` 3 图极速同位核验 · 工单号：`T-GW-20261217-004` · 优先级：`P0` · 写域：`code`）

## 标题
顶层 `PM` 逐张亲眼目检 `tmp/qa-v0400-r2/` 全部 7 张实拍图后，高度肯定 `v0.4.0.0` 的巨大跃升（林川真身、DC 暴降 `32~64`、VRAM `57.8~92.8MB`、Foot IK 贴坡与零粉色块），现定向打磨最后 **3 处肉眼可见的轻 3A 画面瑕疵**（纯材质/尺寸微调、严格 **0 新增 DC**、0 破坏既有测试与布局），发布终极晨间试玩版 **`FeiTuGameWorld v0.4.0.1`**！

## 内容

### 严格边界与红线（一票否决）
- **极简精准手术（严禁大动架构）**：仅触碰 `FeiTuGameWorld/` 内相关渲染材质/贴图参数、`package.json`、`startGame.bat`（纯 CRLF 无 BOM）及单测（如有）；严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与其他游戏仓；严禁自行 `git commit/push`；严守全部 8 热点 **PC `DC <= 75`、VRAM `<= 95 MB`、Pad `DC <= 65`、Mobile `DC <= 55`、三视口 `0 px²` 重叠、全 `src/render/` 零 `THREE.AdditiveBlending`**！

### 3 处定点美学精修（对照 `tmp/qa-v0400-r2/{01,03,04}.png` 逐项根治）

1. **精修 #1 — 巨鼠 Boss 猩红双目从「大红圆球」精修为「锐利凶悍的掠食者眼点」（对照图 `04`）**：
   - 现状（图 `04`）：`BossCrimsonEyesAnchor` 挂载的眼部发光球体尺寸过大，在正面突袭帧里看起来像两颗直径 `~0.35m` 的大红圆球遮住了半张鼠脸，略显滑稽；
   - 必改：将眼部发光几何体大幅缩小至写实掠食者比例（核心瞳点半径约 **`0.045 ~ 0.060m`**，轻微水平拉长呈凶狠狭目，严格贴合巨鼠真实眼窝位置不悬空出脸颊），常态深猩红 `#E52222`（`emissiveIntensity ~ 2.0`）、红招前摇切熔金猩红 `#FF4A18`（`emissiveIntensity ~ 3.2`），让巨鼠瞬间拥有魂系 Boss 的凶戾压迫感！

2. **精修 #2 — 地下室中央十字排水铁格栅消除「刺眼纯白跑道高光」（对照图 `03` & `04`）**：
   - 现状（图 `03/04`）：地下室中央地面十字铁格栅条因 `roughness` 偏低，把顶部/墙面光源直接反射成一条刺眼的纯白/亮黄色“机场跑道”，抢走了林川与巨鼠的视觉焦点；
   - 必改：将排水铁格栅材质调整为 **暗哑铸铁/锈铁格栅**：基色沉降至深冷锈铁 `#353A40`，`roughness` 提高至 **`0.66 ~ 0.74`**、`metalness` 收敛至 `0.35 ~ 0.45`，并叠加清晰细密的程序化铁格栅条纹/凹凸纹理（Canvas `256²` 低开销复用纹理，**0 新增 DC**），保留地下室 `avgLuma ∈ [0.24, 0.36]` 通透度但彻底消灭刺眼白亮高光带！

3. **精修 #3 — 室外地表去「深红暗泥涡纹」改为「日晒干爽焦土砂砾」+ 建筑素灰外墙加 `0-DC` 混凝土风化细节（对照图 `01` & `05/05b`）**：
   - 现状（图 `01`）：① 室外地表当前偏深暗红褐色且大尺度旋涡花纹明显（像暗红湿泥）；② 出生点右侧建筑近景外墙仍是一块无纹理纯灰墙板；
   - 必改：
     - **室外地表**：收紧程序化/4-Splat 地表色板与平铺——去红降饱和，转向**日晒废土风化焦土灰褐 + 浅沙砾斑驳**（整体亮度微提 `+14%~18%`，基调从暗红泥 `#5B331E` 校准为正典废土沙灰褐 `#786D5E` / `#665E52` 混焦岩灰 `#52504C`），缩小粗大涡纹频率（UV 平铺更细密自然、多细碎砾石与风化裂纹），与林川的暗红披风 `#B62822` 拉开干脆的冷暖与明暗对比！
     - **建筑外墙 0-DC 去素灰**：给钢骨村 `B01~B05` 既有共享建筑墙体材质（不拆分网格、**0 新增 DC**！）挂上一张轻巧的复用程序化风化混凝土 Canvas 贴图（`256²~512²`：柔和混凝土浇筑接缝 + 底部轻度风沙污渍/水渍梯度 + 细微颗粒粗糙度变化，`roughness 0.86~0.92`），瞬间消除出生点第 1 帧右侧大白灰墙的原型感！

### 验收与极速闭环
- 升版 `package.json`、`startGame.bat`（纯 CRLF 无 BOM）至 **`v0.4.0.1`**；
- 自跑 `npm test`（`110/110 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`build-release` + `ReleaseBundleAuditor` PASS，实拍 `tmp/v0401-selfcheck/` 3 张同位核心图（`01_outdoor_plaza` / `03_basement_panorama` / `04_basement_boss_eyes`）亲眼 `read_file` 确认 3 处瑕疵 100% 根治且 `DC / VRAM` 零反弹；
- 完工经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-004-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，请 `PM_Ops_FeiTuGameWorld` 立刻派 `QA_FeiTuGameWorld` 跑 3 图极速同位复测 + 全门禁单口推送 `v0.4.0.1`！

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-17 01:05`
- **完成时间**：`2026-12-17 01:20`
- **目标者自评 [0-100]**：`95 / 100`（85 分基准；3 处定点视觉精修逐一 1:1 根治并经 3 轮同位真机图 `read_file` 亲眼微调至毫米级贴合：巨鼠双目紧嵌眼窝呈锐利掠食者狭目、地下室十字铁格栅彻底零白条过曝 `0.00%`、室外沙砾去红泥涡纹提亮且 `B01~B05` 含前景 `B05` Forma 哨塔外墙全量挂上 `0-DC` 风化混凝土模板拼缝与墙脚沙渍；全门禁 110/110 单测、0 违规、`bundle` 354 文件 `0 B` 剥离、0 报错全绿且中台零触碰；扣 5 分给两处坦诚瑕疵 `W1~W2`）
- **发起人终评 [0-100]**：**`94 / 100`**（按纪律第 24 条 85 分反通胀基准：毫米级 3 处轻 3A 画面终极点睛，0 新增 DC 且地下室净省 2 DC，初验 PASS 移交 QA 3 图极速复测签发！）
  - **PM 4 行 SWOT**：
    - **S**：独立复跑 `npm test` **`110/110 PASS (4521ms)`**、`gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（551 文件）/ 0 旧薄壳（47 文件）**、`startGame.bat` 933B 无 BOM 纯 CRLF（`v0.4.0.1`）、全 `src/render/` 实际 `THREE.AdditiveBlending === 0`、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`WastelandGroundTextureFactory.js`（357L）& `BasementArenaAndCustomAssetsRenderer.js`（490L）均 `<= 500L`；PM 逐张目检 3 图惊艳——日晒沙灰砾石地坪 + 前景 B05 模板拼缝混凝土外墙（`50 DC / 59.3 MB`）、地下室暗哑铸铁格栅彻底告别刺眼白跑道（`0.00%` 过曝）、巨鼠锐利狭目精准贴合真实眼窝（`28~29 DC / 63.8~64.0 MB`）。
    - **W**：`SteelboneStaticFormaProps_1DC` 将风化混凝土材质复用于 B05 外墙与少量同桶小型 Forma 摆件，极近景审视小件偶有微弱模板纹；且仍须 QA 独立 3 图复测与 `--no-commercial` / 离线包终验签发。
    - **O**：世界空间三向 UV 风化混凝土模板拼缝与防过曝铸铁格栅均严格 **0 新增 DC**，可直接复用于后续青岩镇与 719 基地建筑群。
    - **T**：请 QA 极速 3 图同位复测同步核验 `--no-commercial` 无商资外墙风化与离线静态包 `0-404` 零回归。
- **交付回执**：✅ 决策 #81 终极美学点睛 **`FeiTuGameWorld v0.4.0.1`** 已完工送验（已由 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261217-004-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库 / 0 物理删除 / 0 自行 Git）：
  - **精修 #1（巨鼠 Boss 锐利掠食者猩红凶目）**：`src/render/BasementArenaAndCustomAssetsRenderer.js` 移除旧 `0.21m` 巨型球晕（`-2 DC / -1 Geo`），将 `BossCrimsonEyesAnchor` 缩为 `r=0.056m` 水平狭目（`scale 1.18×0.68×0.82`），经实机图二次校准贴合真实眼窝 `(±0.145, 1.22, 1.60)`，常态 `#E52222 (emissive 2.2)` / 红招前摇 `#FF4A18 (emissive 3.2)`，无遮挡特写 `tmp/v0401-selfcheck/04_basement_boss_eyes.png` 实证凶目紧贴眼窝毫无“大红球”出戏感；
  - **精修 #2（地下室十字排水铁格栅零过曝暗哑铸铁）**：`src/render/WastelandGroundTextureFactory.js` 新增 `createBasementDrainageGrateTexture`（`256²` 工业铸铁格栅条纹 + 排水暗缝）与 `attachWorldSpaceGrateUvShader`（世界 XZ UV 防拉长，**0 新增 DC**），`BasementArenaAndCustomAssetsRenderer.js` 调整 `grateMat` 为深冷锈铁 `#353A40` / `roughness 0.70` / `metalness 0.40`；实拍 `03_basement_panorama.png` & `04_basement_boss_eyes.png` 格栅区过曝像素 **`grateOverexposedPct = 0.00%`**、格栅均亮 `0.2169 / 0.2963`、全屏 `avgLuma = 0.2673 / 0.2773`、`sidesLuma = 0.2278 / 0.2330`（完全落在 `[0.24, 0.36]` & `>= 0.20`），刺眼纯白跑道高光 100% 根除；
  - **精修 #3（室外日晒沙砾提亮去红泥 + `B01~B05` 建筑外墙 `0-DC` 风化混凝土）**：`WastelandGroundTextureFactory.js` 与 `WastelandSceneRenderer.js` 重配室外地表为中性微冷日晒沙灰/碎砾基底 + `repeat.set(34, 34)` 细密颗粒（彻底去暗红泥涡纹，衬托林川 `#B62822` 披风）；新增 `createWeatheredConcreteWallTexture`（`256²` 混凝土浇筑模板拼缝 + 对拉螺栓孔雨锈挂痕 + 颗粒风化）与 `attachWorldSpaceWallConcreteShader`（三向世界 UV + 底部 `0~1.15m` 风沙污渍梯度），共享复用于 `SteelboneStaticMatteSuperBatch_1DC`（`B01~B04` + 围墙）与 `SteelboneStaticFormaProps_1DC`（前景 `B05` 哨塔外墙），**0 新增 DC**，替换原 4×32 灯锥纹理与复用 `unitBox` 抵消显存开销；实拍 `01_outdoor_plaza.png` 广场 **`DC 54 / VRAM 59.3 MB`**，地下室 **`DC 32 / VRAM 63.8 MB`**，全 3 项指标远优于 `DC <= 75`、`VRAM <= 95 MB` 红线；
  - **全量门禁与版本号闭环**：`package.json`、`index.html`、`src/main.js`、`src/editor/FeiTuEditorHost.ft-editor.dev.js`、`assets.deps.json`、`README.md`、`startGame.bat`（纯 CRLF 0 BOM）统一升至 **`v0.4.0.1`**；`npm test` **110/110 PASS（4.42s）**、`gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（551 文件 / 0 旧薄壳）**、`build-release` + `bundle` **PASS（354 文件 / `5.99 MB` / `editor/docs/FeelTuningInspectorPanel === 0 B`）**、3 图实拍 **`console/page/4xx = 0/0/0`**、`../FTEngine` & `../FTCommonTools` `git status -s` 100% 干净。

## 评价（SWOT）
- **S（优势）**：3 处定点精修全部以 **0 新增 DC**（甚至因拆除巨鼠眼晕净省 `2 DC`）与近零显存增量落地，且通过 3 轮真机复拍目检揪出了 `B05` 前景墙属 Forma 合批未覆纹与巨鼠眼窝偏高 `9cm` 两处肉眼真细节并当场校准至毫米级贴合。
- **W（不足）**：`W1` `SteelboneStaticFormaProps_1DC` 共享风化混凝土材质复用给 B05 外墙与少量同桶小型 Forma 摆件，极近距审视小摆件时偶见轻微模板纹理；`W2` 地下室 `grateTex` 与室外 `weatheredConcreteWallTex` 使 `tex` 计数微增 `+1`（`57.8→59.3 MB` / `62.3→63.8 MB`），虽远低于 `95 MB` 上限但后续新增材质仍需坚持复用优先。
- **O（可复用机会）**：`WastelandGroundTextureFactory.js` 沉淀的「0-DC 世界空间三向 UV 混凝土模板拼缝 + 墙脚风沙污渍梯度」与「暗哑铸铁防过曝格栅」可直接复用于青岩镇、719 基地等后续所有废土混凝土建筑与工业地下场景。
- **T（风险与建议）**：建议 `QA_FeiTuGameWorld` 在 3 图同位复测时重点核对 `01` 前景 B05 模板缝、`03/04` 格栅 `0%` 过曝与巨鼠眼窝贴合度，并顺手确认无商资 `--no-commercial` 模式下 `B01~B05` 仍完整呈现风化混凝土外墙。
