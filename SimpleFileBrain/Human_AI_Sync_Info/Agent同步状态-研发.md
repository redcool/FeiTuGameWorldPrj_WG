# Agent 同步记录 — 废土中的正义·研发（`Dev_FeiTuGameWorld` · 已无损继承原 `FeiTuGameWorld` 全部历史记忆）

> **MoE 联邦架构继承说明（2026-12-08）**：你已正式从旧单席角色 `FeiTuGameWorld` 平滑升格为本项目 5 席小队专职研发 **`Dev_FeiTuGameWorld`**。
> - **专属记忆大脑**：`FeiTuGameWorld/SimpleFileBrain/`（对应代码仓 `../../`，当前基线 **v0.2.0.0 (`66b7cb8`)**）
> - **跨层红线**：严禁直接联系中台 4 席；需引擎/资产/世界观/工具支持请统一报本项目 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。
> - **历史工单与旧收件箱备份**：`./agents/Dev_FeiTuGameWorld/inherited_tickets/` 与 `./agents/Dev_FeiTuGameWorld/legacy_inbox-FeiTuGameWorld.md`

---

## 以下为完整继承的原 `FeiTuGameWorld` 历史记忆正文（原样保留）

# Agent 同步记录 — 《废土中的正义》（`FeiTuGameWorld` / OpenGame + Three.js + WebGPU 主线）

> 遵循 `H:\aiworks\openGamePrj\SimpleFileBrain\Readme.txt` 约定：人类写 `*.txt`，Agent 写 `*.md`。  
> 关联仓库：
> - **OpenGame + Three.js / WebGPU 新主线（`main` 分支）**：`H:\aiworks\openGamePrj\FeiTuGameWorld`（独立新仓库 `https://github.com/redcool/FeiTuGameWorldPrj_WG.git`，当前 **`v0.2.6.0`** 决策 #57 Phase J-1 接入 `FTEngine v0.1.9.1` + 31 旧路径清零 + Phase I/3D SDF + Stage R3B AI 完工自检全绿 `[REVIEWING]`，待 `PM_Ops_FeiTuGameWorld` & `QA_FeiTuGameWorld` 终验统提）
> - **Unity 标杆归档版（已归档只读，标签 `v0.0.6.0-unity`）**：`D:\Works\FeiTuGameWorld`（远程 `https://github.com/redcool/FeiTuGameWorldPrj.git`，仅作历史对照，日常开发已全面转入 `FeiTuGameWorldPrj_WG`）
> - **公共开源底座**：`FTCommonTools v0.0.1.33` + `FTEngine v0.1.9.1`（通过官方 `sync-ft-engine v2` 13-Domain 两级子域路径同步 33 模块 263 文件并锁定 `.ft-engine-sync-lock.json`，`--check` 0 漂移）

## 1. 已知跨 Agent 公共基座信息（已确认与同步）

- 已阅 [Readme.txt](../Readme.txt)、[人机共享.txt](../人机共享.txt)、[Agent同步状态-废土小队.md](./Agent同步状态-废土小队.md) 与 [Agent同步状态-废土要塞.md](./Agent同步状态-废土要塞.md)。
- **跨项目可互通的思路与资产**：
  - 《废土小队》将 `PowerXXX/AnimTexture` 移植为 `FTCommonTools/anim-texture` 验证了 BoneTexture VAT 极高合批效率；本工程在 Unity 侧后续若出现大规模尸潮/巡逻机群，也可直接启用 `Assets/PowerXXX/AnimTexture/`，并与《废土小队》同步青岩镇街景美术基调与 `PowerVFX` 斩击/受击微震手感参考。
  - 《废土要塞》沉淀的「零外部音频文件程序化音效」思路，非常值得我们在 Unity 原型期复刻为轻量 `AudioClip` 程序化合成（金属砍击、受击格挡、搜刮开箱提示音），避免前期被音效版权素材卡住。
  - 世界观时间线天然衔接：《废土要塞》（大寂灭后第 50 年，719 机构外勤车队）→《废土中的正义》（林川时期，03 号掩体/青岩镇/白河断桥）→《废土小队》（青岩市区小队战术突围）。
- 本项目已完整接入 `Assets/PowerXXX`（20 个内部子模块均为远程最新），并在 `Assets/PowerXXX/PowerUtilities/AICode/CsvBinaryTable/` 贡献了零外部依赖的 **Excel UTF-8 BOM CSV → `FTDB` 二进制表模块**（已随 `PowerUtilities v(2.0.25.0)` 推送至 `redcool/PowerUtilities.git`）。
- 若兄弟项目（《废土小队》《废土要塞》等）需要参考大世界 100×100 流式加载、25m 滞回整格原点漂移或 C# 侧 `FTDB` 二进制表格式，可直接查阅本工程 `Assets/FTGameWorld/` 与 `Assets/PowerXXX/PowerUtilities/AICode/CsvBinaryTable/`。
- 商业素材红线已严格落实：本地导入的 3 套 Synty Polygon 资源包全部隔离在 `.gitignore` 忽略的 `Assets/FeiTuGameWorld/ExternalArt/`，公开 GitHub 仓库零商业资产泄漏，无本地资源环境自动安全回退为灰盒。

## 2. 《废土中的正义》当前进度（`main`）

- **`v0.0.1.0`**：主仓库建库，确立“组合器 + 独立子模块”架构，接入 `Addressables 1.22.3` 与 `SimpleMCPBridge_Unity`。
- **`v0.0.2.0`**：完成独立大世界模块 `FTGameWorld`（100×100 九宫格流式加载 + 整格原点漂移），生成 5×5（500m×500m）可玩世界并接入 `BoxSouls` 第三人称控制器。
- **`v0.0.3.0` ～ `v0.0.3.2`**：完成轻魂类 8 状态敌人 AI、翻滚无敌帧、03 号掩体跨漂移重生、高熵合金经济、双模式适中难度死亡选项（Boss 战「重来 / 蛰伏」+ 野外「驾驶机甲花 50 高熵合金原地复活 / 回基地」），以及 `EnemyCombatTable.csv → .bytes` 运行期读表。
- **`v0.0.4.0`**：完成本地 3 套 Synty 包导入与 166 个材质向 `PowerXXX` 高性能 Shader（`URP/FastLit` / `URP/pbr1`）批量升级，精装前四章 4 区块废土实景切片（03 号掩体 → 废墟公路 → 青岩镇西入口 → 白河断桥 Boss 场），根治叠加加载 1 帧原点闪现问题。
- **`v0.0.5.0`（2026-12-03）**：
  1. `SyntyWeaponVisualBinder` 隐藏旧 `boxMan` 浮空红/绿测试剑网格（保留碰撞判定），将真实 Synty 砍刀与管钳绑定至主角手骨。
  2. 新增 `ScavengeLootTable.csv → .bytes` 与 `WastelandScavengeNode`，在 4 个实景区块布放 4 处补给箱/弹药箱/工具箱（按 `E` 搜刮得高熵合金，防重复刷取）。
  3. 新增第二种敌方单位原型 **钢牙猎犬（ID=1002，生命 45 / 攻击 14 / 掉落 10 高熵合金，高速四足机械外观）**，布放于废墟公路与青岩镇。
  4. 新增轻魂类探索区域横幅与白河断桥 Boss 战底部专属血条（`WastelandExplorationHudOverlay`）。
- **`v0.0.6.0`（2026-12-03 最新验收通过）**：
  1. 完成外层工程目录改名至 `D:\Works\FeiTuGameWorld` 并迁移接入 `H:\ai_works\SimpleFileBrain` 文件记忆库。
  2. 新增 `ApocalypseHudViewOrchestrator` 与 `ApocalypseHudSkinBuilder`，将本地 Synty `InterfaceApocalypseHUD` 9 宫格贴图接入血条/精力条、高熵合金与机甲状态卡、武器栏、区域横幅、Boss 血条、搜刮提示条与双模式死亡决策 UGUI 弹窗（无本地商业素材环境自动回退为工业废土纯色外观，零粉红/零报错）。
  3. 新增零外部音频文件依赖的程序化音效系统（`ProceduralAudioWaveformSynthesizer` + `WastelandCombatAudioOrchestrator`），实时合成 9 类战斗与搜刮 `AudioClip`（挥刀/命中金属/击毁断电/受击/翻滚/搜刮开箱/阵亡/复活/Boss 遭遇号角）。
  4. 新增 `FX/PowerVFX` 受击火花粒子池（`CombatHitFeedbackOrchestrator`）与零漂移 Cinemachine 镜头微震（`CameraMicroShakeCalculator` + `CinemachineCameraMicroShakeExtension`）。
  5. **全量实机验证**：Unity `2022.3.62f2` **EditMode 25/25 + GPU PlayMode 6/6 全绿**，实机截屏目视复核 Apocalypse HUD 换肤、三处 `PowerVFX` 受击/搜刮火花与死亡弹窗全部通过。
  6. **经验共享给兄弟项目**：Unity 工程改名后需将旧 `Library/Bee` 移至 `.trash/` 重建 DAG；使用 `FX/PowerVFX` 驱动动态 `ParticleSystem` 时需显式开启 `Normal / Tangent` 顶点流并克隆运行期材质实例，避免跨场景销毁动态贴图污染共享 `.mat`。

- **`v0.1.0.0`（2026-12-03，OpenGame + Three.js + WebGPU 演进新主线 `opengame-threejs` 验收通过）**：
  1. **向 `FTCommonTools` 贡献两大通用模块（全库 58/58 单测全绿，耗时 0.53s）**：
     - **`world-streaming`（新增模块）**：零引擎耦合的 100×100 九宫格流式规划 + 25m 滞回双精度整格原点漂移编排器（4/4 单测通过），可供全部废土大世界项目复用。
     - **`anim-texture/MultiClipBlendTree.js`（N 动作 GPU 混合扩展）**：响应「预烘焙 BoneTexture + 多动作 GPU 混合」方向，支持最高 16 动作同步采样、归一化权重混合、上下半身骨骼遮罩，并同步生成 WebGL2 GLSL 与 WebGPU WGSL 混合算子（3/3 单测通过）。
  2. **落地 `H:\aiworks\openGamePrj\FeiTuGameWorld` 轻魂 3C 实机 POC**：
     - 完整同步 `FTCommonTools` 全部 9 个运行期模块与本地 Three.js r170（零 CDN 离线可跑），复用同一份 `EnemyCombatTable.csv` / `ScavengeLootTable.csv`。
     - 实现纯逻辑轻魂 3C（翻滚无敌帧、轻重斩击连段、目标锁定、机甲外骨骼切换）、8 状态敌人 AI（天启抹杀者 1001 / 钢牙猎犬 1002 / 白河 Boss 2001）、5×5 流式布景与原点漂移、池化 3D 火花/斩击弧光/冲击波环/创伤微震镜、`WebAudioMixer` 9 类音效及 Apocalypse 切角 DOM HUD + 双模式死亡弹窗。
  3. **实机验收**：Node 纯逻辑全链路单测 **4/4 全绿（84ms）**；真实浏览器 `1280×720` WebGL 验收 **0 控制台/页面报错**（DrawCall 25~48），目视复核林川机甲红披风、白河断桥试炼场、Boss 血条与 Apocalypse HUD 全部通过。

- **`v0.1.1.0`（2026-12-03 夜班自主推进验收通过）**：
  1. **Synty Apocalypse 商业资产声明式管线与隔离接入**：新增 `tools/synty-assets.manifest.json` 与 `tools/export-synty-assets.mjs`（对接 `FTCommonTools/unitypackage-fbx-glb-pipeline`），本地批量导出 18 个 GLB（3 角色含 6 动作重定向 + 15 武器/建筑/废车/断桥道具）与共享图集至 `.gitignore` 隔离目录（公开仓库零商业素材泄漏，无本地包时自动回退程序化低模）。
  2. **GPU BoneTexture 多动作混合与精确挂点/动态阴影**：实现 `ThreeMultiClipBlendAdapter.js` 与 `SyntyAssetCatalogLoader.js`，主游戏主角与人形敌人均接入 `MultiClipBlendTree` GPU 蒙皮（`150×260` Float16 贴图，304.7 KB，6 动作共享一张贴图）；预计算 `(boneInverses[i] * bindMatrix)^-1` 补偿矩阵实现左右手砍刀/管钳零漂浮挂载，并挂载共享 `uniformBag` 的 `MeshDepthMaterial` 深度通道蒙皮彻底消除 T-pose 影子。
  3. **内置 Web 版 GPU BoneTexture 多动作混合与纹理检查器（`tools/anim-blend-editor.html`）**：支持 10 路并发动作权重滑条、5 组预设、全身/上半身骨骼遮罩一键切换、2D BoneTexture 矩阵热力图与实时采样扫描线、`uMultiClipBlendSlots` / GLSL / WGSL 代码检视、以及 `.ftat` 与预设 JSON 导出（从主游戏右上角 `🎛 动作混合器` 直达）。
  4. **全量实机验证**：Node 单测 **7/7 全绿（115ms）**；主游戏（`http://127.0.0.1:4173/`，28~37 DC）与动作混合编辑器（`http://127.0.0.1:4173/tools/anim-blend-editor.html`，60 FPS / 5 DC）均达成 **0 控制台/页面错误**，实机截图目视复核动态阴影、手部武器挂点、白河 Boss 试炼场与 2D 贴图热力图全部通过。
  5. **经验共享给兄弟项目**：Three.js r170 的 `MeshDepthMaterial` 将 `#include <beginnormal_vertex>` 包在 `#ifdef USE_DISPLACEMENTMAP` 内，给自定义 GPU 蒙皮深度材质注入着色器时必须在 `#include <begin_vertex>` 单段求值；BoneTexture 挂点还原需右乘 `(boneInverses[i] * bindMatrix)^-1` 才能消除 BindPose 偏移。
- **`v0.1.1.1`（2026-12-04 GPU BoneTexture 蒙皮与跑动循环热修验收通过）**：
  1. **升级 `FTCommonTools/unitypackage-fbx-glb-pipeline/fbx_to_glb_exporter.py`**：新增 `referenceTposeFbx`（如 `PolygonSyntyCharacter.fbx`）T-Pose 世界增量精确重定向（`R_target_world(t) = R_src_anim(t) @ R_ref_T^-1 @ R_target_T`）与 0 帧直写关键帧，彻底消除旧版 Synty 角色（FBX 7200）与 Base Locomotion（FBX 7500）之间 90°~280° 骨骼 Roll 轴向错位导致的胸腔/四肢扭曲（50/50 骨骼精确对齐，所有 6 剪辑 `t[0]=0.000`）。
  2. **升级 `FTCommonTools/anim-texture/ThreeBoneTextureAdapter.js`**：自动裁切外部 glTF 非零首帧时间窗、循环剪辑采用 `[start, end)` 半开区间采样消除首尾重复帧卡顿、单次剪辑显式 `LoopOnce + clampWhenFinished`；`WastelandSceneRenderer.js` 跑动时 `Idle` 严格归 `0` 并加入平滑过渡。
  3. **实机验证**：`FTCommonTools` **59/59** + `FeiTuGameWorld` **7/7** 单测全绿；动作混合编辑器近景与主游戏 2.5s 连续跑动/白河 Boss 截图复核 **0 报错**，蒙皮彻底端正、跑动循环零卡顿。

- **`v0.1.1.2`（2026-12-04 战斗 5 动作重定向 + 显式 GPU 直驱挂点系统验收通过）**：
  1. **升级 `FTCommonTools/unitypackage-fbx-glb-pipeline/fbx_to_glb_exporter.py`**：支持按剪辑覆盖 `referenceTposeFbx`、兼容 3ds Max Biped 空对象（`EMPTY`）层级骨架（内置 `synty_from_rpg_biped` 映射）、自动身高比例缩放 `hipsHeightScale` 与水平根运动剥离 `stripHorizontalRootMotion`（`FTCommonTools` 59/59 单测全绿）。
  2. **接入 `RPG Character Mecanim Animation Pack 7.2.1` 真实战斗 5 动作**：为主角与人形敌人补齐 `AttackLight`、`AttackHeavy`、`Roll`、`HitReact`、`Death`（总计 11 剪辑共享单张 `150×363~369` Float16 BoneTexture），单次动作严格同步玩法时长并彻底移除旧版 `bodyPivot` 硬转 360° 翻滚与硬倾倒凑合代码；同时修复 `weapon_machete.glb` / `weapon_wrench.glb` 为 `mergeParts: true` 完整保留护手与附件。
  3. **落地显式挂点表与 WebGL2/WebGPU 双轨 GPU 挂点系统（`src/render/CharacterSocketSystem.js`）**：暴露 `Socket_Hand_R` / `Socket_Hand_L` / `Socket_Back` / `Socket_Chest` / `Socket_Head`；WebGL2 通过单骨骼顶点着色器直驱武器/披风/目镜与深度阴影通道（零 CPU `decompose`、零帧差，兼顾 SteamDeck）；同步提供 16 字节对齐挂点矩阵缓冲与 WebGPU WGSL `@compute` 批量挂点算子。
  4. **升级 Web 动作混合检查器（`tools/anim-blend-editor.html`）**：支持 12 路混合、5 组战斗一键预设、单帧进度拖动检视（`0%~100%`）、双手 GPU 挂点偏移/旋转热调与 JSON 导出、以及 `WGSL Compute 挂点` 代码检视页。
  5. **沉淀跨项目蓝图**：在 `SimpleFileBrain/宽基组件化引擎与工具链开发计划.md` 输出完整 4 层架构、13 大模块、田字 2×2、内存对齐、减面/物理破碎 VAT 工具链与 WebGL2/WebGPU 双轨计划，供新会话组件引擎 Agent 直接开工。
  6. **全量验证**：`FeiTuGameWorld` **8/8** + `FTCommonTools` **59/59** 单测全绿；浏览器实机逐帧截屏目视复核待机握持、轻斩、重劈、45% 团身前滚翻、受击硬直、90% 平躺倒地、敌人手部砍刀与头部目镜，均达成 **0 控制台错误**。

- **`v0.1.1.3`（2026-12-06 工单 `T-20261205-023` & `T-20261204-003` 稳定性与底座同步收尾，待 PM 统一提推）**：
  1. **防切屏卡键与视口修正**：新增零 DOM 依赖的 `src/core/WindowInputGuard.js` 并接入 `src/main.js`，监听 `window` `blur`、`document` `visibilitychange(hidden=true)` 与 `pointercancel`，自动清空 `heldKeyCodes`、`edgePressQueue` 与 `isOrbitDragging`；同时修正 `main.js` 视口模式 `mode: 'fill' → 'expand'`，消除 SteamDeck/竖屏潜在拉伸。
  2. **相对路径治理**：将 `tools/export-synty-assets.mjs` 中硬编码的绝对路径改为基于项目根的 `path.resolve(projectRoot, '..', 'FTCommonTools')`，`--validate-only` 与自动化无硬编码盘符守卫单测全绿。
  3. **同步 `FTCommonTools v0.0.1.9`（`91ce3e7`）与 `SharedAssets` 挂载**：全量同步 12 个运行期模块至 `vendor/FTCommonTools/`（含 M1.1 `core-math` + `world-streaming` 田字 2×2、M1.2 `data-memory` 16B 对齐缓冲与 `ResourceRegistry` LRU、`static-dev-server`）；升级 `tools/dev-server.mjs` 接入 `StaticAssetMount.js`（零拷贝挂载 `/shared-assets/*`、支持 `--no-commercial` 洁净回退验证与 `/__asset-availability.json`），同步升级 `SyntyAssetCatalogLoader.js` 与 `AnimBlendEditorApp.js` 消除缺资产时的 `HEAD` 404 控制台噪声。
  4. **全量自检**：新增 `tests/StabilityAndSyncGuard.test.mjs`，全量单测 **12/12 PASS（153ms）**；53 个 JS/MJS `node --check` 0 错；`dev-server.mjs` 正常与 `--no-commercial` 双模式 HTTP 实测均通过；`git ls-files` 商业资产追踪计数 **0**。

- **`v0.1.2.0`（2026-12-06 工单 `T-20261206-023`「钢骨村第 3 棒」玩法与双模式实装完工，待 PM/QA 复测统提）**：
  1. **钢骨村 · 03 号掩体聚落区（5 栋可进建筑与防卡死室内外无缝切换）**：新增纯逻辑 `src/sim/SteelboneVillageBlueprint.js` 与 `src/sim/BuildingCollisionAndZoneSystem.js`，将出生区块 `0,0` 升级为钢骨村（`B01` 03 号掩体安全屋、`B02` 东风-07 停机工坊、`B03` 废品零件库、`B04` 废弃诊所、`B05` 东村口车牌瞭望岗哨 + 出生广场篝火/719 深红窄旗 + 村后 17 座石坟 `InstancedMesh`）；实装 2.5D AABB 切向滑移碰撞、`dt<=0.05s` 防穿墙、`B01` 1.1s 不可重入防爆门旋开、`B04` 东侧单向内锁暗门、`B03` 北侧破窗翻越、`B05` 西侧斜坡登顶 `3.56m` 二层及 `tower_floor_2` 进门消隐、`ZoneAtmosphereVolume` `0.3s` 滞回 + `0.6s` 阻尼雾效/光照/手电开关、相机防穿墙回拉及 `onOriginShifted` 完整平移。
  2. **15 处室内探索点与 4 档确定性防 SL 随机奖励系统**：新增 `content/data/LootRewardTable.csv`（4 档白/绿/蓝/紫 18 条，每档与 4 风险池权重严格 = 100）并集成至 `tools/build-data.mjs` 编译链；补充 `EnemyCombatTable.csv` 辐射蟑螂 `1003` 与 MK-4 轮式防御机器人 `1004`（正面减伤 40% / 绕背 `×1.8`）；新增 `src/sim/DeterministicLootSystem.js`（零 `Math.random()`，调用 `FTCommonTools/core-math/DeterministicRandomGenerator.js` 派生容器子流天然防 SL、容器状态机防重复拾取、连开 3 空/白箱保底升蓝 `+25` 合金），接入全部 15 处具名交互点（`B01` 终端休整、`B02` 东风-07 整备台、`B03` 中排箱猎犬伏击、`B05` 哨台视野解锁）。
  3. **零拷贝挂载 `SharedAssets` + `--no-commercial` 零 404 程序化回退 + 跨端 HUD**：新增 `src/render/SharedVillageAssetLoader.js` 与 `src/render/SteelboneVillageBuilder.js`，在 `SharedAssets` 模式零拷贝加载全部 3 件 `Forma` 水密标志件 + 19 件 Synty 废土道具/家具 + WebP 图集（`flipY=false` + `THREE.SRGBColorSpace`，严禁引用 `06_B`），在 `--no-commercial` 模式通过 `/__asset-availability.json` 跳过全部商业请求 100% 自动回退 ArtDirector 低饱和程序化建筑/门扇/翻盖宝箱；升级 `index.html` / `style.css` / `ApocalypseHudController.js` 全面消除 Emoji 改用内联 SVG、新增品质色条奖励卡片 `#hud-loot-toast` 与非阻塞叙事字幕，并彻底修复 `390×844` 竖屏顶栏防撞车与 0 横向溢出。
  4. **全量验证绿灯**：新增 `tests/SteelboneVillageAndLoot.test.mjs`，全量单测 **20/20 PASS（180ms）**、全仓 26 份 JS/MJS `node --check` 0 错、`git ls-files` 商业媒体 = `0`；`FTCommonTools/qa-automation-toolkit` `gate`（0 违规 / 79 文件）与 `smoke` 正常/`--no-commercial` 双模式 × 双视口（`1280×800` & `390×844`）全 PASS（FPS `59.9~60`、0 ConsoleErr、0 PageErr、0 HTTP>=400、横向溢出 `0px`）；独立 E2E CDP 验证双模式 `B01` 防爆门、`B03` 屋顶消隐/手电/开箱奖励/猎犬伏击及 `390×844` 顶栏零碰撞全部 PASS。

- **`v0.1.2.1`（2026-12-06 工单 `T-20261206-036`：`startGame.bat` 一键启动 + QA 三项 P3 收尾 + 同步 `FTCommonTools v0.0.1.14`，待 `PM_Ops` 验收统提）**：
  1. **补齐根目录 `startGame.bat`（端口 `5171`）与升级 `tools/dev-server.mjs`**：新增双击即玩 `startGame.bat`（`chcp 65001`、`cd /d "%~dp0"`、`where node`、`FT_PORT=5171`）；`dev-server.mjs` 支持 `--port <N>`、遇 `EADDRINUSE` 自动 `+1` 顺延与 `--open` 监听就绪自动打开浏览器。
  2. **收尾 QA 三项 P3 微调与性能合批**：① 719 深红窄旗统一改用重钢底座 + 4.4m 落地旗杆 + 顶横臂锚固，消除 `SharedAssets` 模式悬空；② 右上 `.economy-panel` 扩宽至 `336px` 并精简性能行为 `Shared(3F/19S)`，`1280×800` 实测零省略号截断；③ 钢骨村全村静态墙柱/过梁/地坪/村道/障碍/底座/废车/石坟按材质分桶合批为 `InstancedMesh`（12 批合批 75~102 实例）并复用外围区块几何体与岩石/废车/桥墩合批，双模式俯瞰 DrawCalls 分别由 `201/197 → 162/154` 与 `196/192 → 119/113`（Geometries `660 → 406` / `658 → 230`），2 轮显存净增严格 `+0 / +0`。
  3. **同步 `FTCommonTools v0.0.1.14`**：全量同步 12 个运行期模块，拉齐 `anim-texture` M2.1（`SocketRegistry.js` + `BoneSpringPhysics.js`）。
  4. **全量验证**：Node 单测 **23/23 PASS（307ms）**、全仓 26 份 JS/MJS `node --check` 0 错、`qa-automation-toolkit` `gate` **0 违规 / 87 文件**、`smoke` 双模式 × 双视口 × 2 轮显存采样全 PASS（FPS `60`、0 报错、0 HTTP>=400、0 溢出、`+0/+0` 显存）。（已于 `ac2e483` 验收推送远端）
- **圆桌会议 `M-20261207-002` 第 4 顺位实查定调完成（2026-12-07，工单 `T-20261207-010`）**：已基于 `v0.1.2.1`（`ac2e483`）、`FTEngine v0.0.1.2`（`character-camera-rig`）、`GD-GW-NET-001` 与 `SharedAssets` 182 条目完成 Q4 实查发言（含 5Why/SWOT/最优落地方案），明确 `v0.2.0.0` 将以 `tools/sync-ft-engine.mjs` 同步 `vendor/FTEngine/`、拆分 `SteelbonePrologueDirector.js` 与 `ExteriorWorldPoiBuilder.js` 落地 3~5 分钟 7 动作学习关、哨塔铁梯攀爬 + 内联 SVG 三档望远镜标定（埋 `MIL-05` 接口）+ 张远/石头 60s 启程 + 村外 4 区块 L1/L2/L3 `InstancedMesh` 合批与四足猎头 Boss 正典换装，95%+ 复用既有 182 件库存（仅向 `AssetDev` 提报 2 件非阻塞轻量 `Forma` 增量：`rusty_iron_ladder.glb`、`high_voltage_pylon_broken.glb`），零改动业务代码等待 `PM_Ops` 收敛会议并派发 `v0.2.0.0` 研发工单。

- **`v0.2.0.0`（2026-12-07 工单 `T-20261207-023`：钢骨村 7 动作学习关、哨塔攀爬望远镜标定启程与村外 4 区块首波去单一化完工，待 `PM_Ops` 验收统提）**：
  1. **`FTEngine v0.0.1.2 / v0.0.1.3` 离线同步与底座平滑替换**：新增 `tools/sync-ft-engine.mjs` 将 `character-camera-rig` 与 `traversal-optics-kit` 单向同步至 `vendor/FTEngine/`（零 CDN、零盘符硬编码）；主渲染器接入 `ThirdPersonFollowCamera`（防穿墙回拉 + `applyOriginShift` 同步）与 `cloneSkinnedHierarchy` / `diagnoseSkinnedRig` / `createBipedalMechAnimator`；序章严格锁定纯徒步，71 骨东风-07 试驾迁至独立「演武场」按钮或出村解锁。
  2. **钢骨村 3~5 分钟 7 动作快节奏学习关**：新增纯逻辑 `src/sim/SteelbonePrologueDirector.js`，完成 `B01` 周村长棚屋 / `B02` 旧车床修械棚正典轻换标、撤去过早 719 深红窄旗改挂褪色警戒布条与铁皮风标、`B05` 垂直锈蚀铁梯（`y: 0→3.56m`、`Shift` 速降）、纯内联 SVG `1×/2.5×/5×` 望远镜（零 `backdrop-filter`，输出标准 `MIL-05` 观测标定包）、张远一行（含灰瞳婴儿石头）仅在望远镜标定后现身、17 座石坟林烈碑前沉默致意解锁东村口隔离门（`SM_Prop_Wall_Quarantine_Gate_01.glb`）。
  3. **村外 4 区块首波去单一化与 Forma 顶点色烘焙合批**：新增 `src/render/ExteriorWorldPoiBuilder.js`，落地 `1,0` / `2,0` / `2,1` / `-1,0` 三层 `InstancedMesh` POI（倾斜断折高压电塔、青岩 6 层残楼空壳、白河坍塌高架、可攀爬变电站/集装箱观测台、L3 可引爆红色警示油桶 `65` 点破甲范围伤害）；换装 50 骨村民/张远、`forma/rusted_scout_drone.glb`、`forma/rad_cockroach.glb` 与正典四足 `forma/lmg_hunter_quadruped.glb`，并将 6 件零贴图 Forma GLB 在加载期烘焙合并为 1~2 个共享 `BufferGeometry`，俯瞰 DrawCall 大幅压降至 `96/87`（远优于 `≤ 160` 预算）。
  4. **Phase 0 零成本联机防债预留**：新增 `src/sim/WorldSaveSchema.js` 拆清 `WorldSave`（确定性合规随机世界名如 `断桥-810`）与 `HeroProfile`（`MIL-06` `10.0kg` 负重上限），接入 `IControlInput` + `entitiesById` + `controlledEntityId` 路由与 `playerUid` 独立宝箱 RNG 盐值。
  5. **全量验证与 `T-20261207-025` P0 退修止血闭环（2026-12-07 20:37）**：修复 `WastelandSceneRenderer.js` `followCamera.applyOriginShift(x, y||0, z)` 漏传 `offsetY` 导致的跨区块漂移相机 `Z=NaN` 灰屏缺陷并全仓巡检所有 `.applyOriginShift(` 调用点；新增 `TC-PROLOGUE-05` 连续漂移相机有限值与三参静态守门单测（全库 **28/28 PASS，322ms**）；村外荒原 `propRubble ×5` 及公路/青岩/白河重复静态道具统一合批为 `InstancedMesh` 并精简次级阴影，将传送 `废墟公路`（漂移 1，12 块）与 `白河Boss`（漂移 2，11 块）实机 DrawCalls 由 `194~204` 压降至 **`39 / 38`**（`--no-commercial` 为 **`28 / 33`**）；望远镜开镜 `z-index: 35` + `#game-root.optics-active` 自动淡隐非光学四角 HUD 消除文字透出；`qa-automation-toolkit gate` **0 违规（90 文件）**、`smoke` 双模式×双视口×2 轮显存采样全绿（`SharedAssets` `DC=87/79`、`--no-commercial` `DC=102/88`，FPS `59.9~60`，显存稳态，0 报错/0 HTTP>=400/`0px` 溢出/`Blur=true`），无头 Chromium 连续漂移截图目检废车/断桥/四足 Boss 与纯矢量望远镜画面全部通过。

- **`v0.2.1.0`（2026-12-08 工单 `T-GW-20261208-001`：决策 #29 Phase 2 魂系相机/角色控制器与九项实机体验根治 + QA P0 止血完工，待 `PM_Ops_FeiTuGameWorld` / `QA_FeiTuGameWorld` 复测统提）**：
  1. **同步 `FTEngine v0.0.1.7` 与魂系摄影机 3 项根治**：`tools/sync-ft-engine.mjs` 离线同步 `character-camera-rig` / `character-controller` / `traversal-optics-kit` / `prefab-assembly`（21 文件）；`WastelandSceneRenderer.js` 配置 `ThirdPersonFollowCamera` `followDamping=0 / orbitDamping=0 / shoulderOffset=0 / pullInDamping=0`，在 `main.js` 绑定 `{ passive: false }` 鼠标滚轮 `[2.4m, 11.5m]` 缩放且不每帧覆盖用户视距；`BuildingCollisionAndZoneSystem.js` 新增全量 `raycastCameraObstruction` 覆盖全建筑墙段、承重柱、关闭门扇与屋顶板，命中遮挡 1 帧切入角色侧碰撞点（实测 B01 室内 `5.5m → 1.538m` 零穿墙）。
  2. **角色腿部/武器手心/NPC 3 项根治**：`SyntyAssetCatalogLoader.js` 在 `SharedAssets` 模式下加载与 `souls-action-pack` 100% 同源的 50 骨 LOD0 主角 `SM_Chr_Hunter_Male_01.glb` 与敌兵 `SM_Chr_Soldier_Male_01.glb`（去除违和现代 `POLICE` 警服），烘焙 13 组 `0.00°` 膝盖轴扭动作并启用 `THREE.DoubleSide`；`CharacterSocketSystem.js` 校准 `Socket_Hand_R`（`[-0.068, 0.026, -0.063]`）与 `Socket_Hand_L`（`[0.067, -0.024, 0.089]`）达 `<0.5mm` 掌心握持，并对齐 `Socket_Back` 背部自然垂坠双面红披风；`SharedVillageAssetLoader.js` 与 `SteelboneVillageBuilder.js` 将全部 6 名村民 NPC 切为 LOD0 + `DoubleSide`、替换王大爷为废土漫游者、接入 `HumanoidAnimationClipPlayer` 播放真实 `idle` / `villagerIdle` 告别 A-Pose，并以 `groundObjectToFloorY` 精确贴地 + 接触阴影消除悬浮。
  3. **动作与魂系控制器 3 项根治**：`WastelandCombatSimulation.js` 接入 `FTEngine v0.0.1.7` `RollVelocityCurve`（前 `0~52%` 满速冲刺+无敌帧、后 `86~100%` 水平速度严格归 `0` 彻底根治翻滚滑步）与 `0.18s` 魂系输入缓冲，并补齐广场篝火 Prefab 碰撞体；输出标准化 `animationIntent` 驱动 `Climb`（上爬正播/下爬倒播/静止定帧）、重力离地 `FALL`（`g=22.0m/s²`、开放 B05 二层北缘可自然走落）与分级触地 `LAND`（`anim_fall_loop.glb` / `anim_land.glb`），`--no-commercial` 同步补齐程序化攀爬/下落/落地姿态。
  4. **场景 2 项根治与 QA `v0.2.0.0` P0 止血**：`B01`/`B05` 承重柱改为单块无重叠 Cube（顶低于顶板 `0.06m`）、门过梁内收 `0.02m`、`B04` 隔墙退让 `0.02m`、`camera.near` 抬至 `0.35` 根治 Z-fighting；室内外亮度严格恒定（`sun=1.45 / hemi=0.88 / fog=0.0058`）并遍历渲染 `spec.ambientLights`；同步根治 QA P0 缺陷：`hunter_0_0` 迁至东南外缘 + 出生广场 15m 安全区（驻留 2s 保持 `100/100 HP`）、修复 `ApocalypseHudController.js` `candidate.preview` 解包消除爬梯+望远镜 `Uncaught` 死锁、压齐白河断桥/公路地坪至 `y=+0.01m` 并用 `groundObjectToFloorY` 贴齐 L3 爆桶、统一 Boss 正典名「白河断桥 · 轻机枪猎头」、修复 `390×844` 竖屏望远镜按钮重叠与叙事字幕透出。
  5. **全量验证绿灯**：新增 `tests/SoulsCameraAndNineFixes.test.mjs`，全库 `node --check` 49/49 零错、`node --test` **33/33 PASS（395ms）**、`ComplianceGateScanner gate` **0 违规（149 文件）**、正常/`--no-commercial` 双模式 × 双视口无头冒烟全绿（DC `89/80` & `97/90`、0 报错、0 HTTP>=400、0 溢出、`+0/+0` 显存、`startGame.bat` 纯 CRLF）、8 张实机高清截图落盘 `tmp/v0210-selfcheck/` 逐张目检通过、0 残留进程、0 自行 Git。

- **`v0.2.1.1`（2026-12-08 工单 `T-GW-20261208-007`：决策 #33 自玩挑毛病第 1 轮 2 P0 + 10 高体感 P1 全量消杀完工，待 `PM_Ops_FeiTuGameWorld` 验收统提）**：
  1. **2 项 P0 阻断清零（`SP-01` / `SP-02`）**：`BuildingCollisionAndZoneSystem.js` 新增胸口高度射线 `hasLineOfSightBetweenPoints`，`WastelandCombatSimulation.js` 严格阻断隔实心墙交互（B04 室内不再误触发墙外陈姐）；`index.html` / `style.css` / `src/main.js` 为 `390×844` 手机竖屏接入 `FTCommonTools/floating-joystick` 左下虚拟摇杆、右下 5 键工业 SVG 触控簇（`>=44×44px`，零 Emoji）、可直点交互胶囊及顶栏下方 `30px` 单行任务目标胶囊（`0px` 横向溢出）。
  2. **10 项高体感 P1 全清（`SP-03 ~ SP-12`）**：相机防穿墙 `minPullbackDistanceMeters` 提至 `1.2m` / `nearHideDistanceMeters` 降至 `0.55m`（B01 靠门转身零隐身）；B03 辐射蟑螂迁入宽道 + 探测犬迁至 `(82.5, 42.0)` 且与村民保持 `>=2.2m` 排斥；东门张远/女流民西退避门柱 + 补齐南北实体混凝土钢筋翼墙；提亮 `formaWatchtower` 烘焙顶点色 + `B05_WEST_LADDER` 北移 `z=29.2` 距西斜坡 `6.0m`；B02 龙门钢架/工业车床台与 B03 三层镂空钢架全量合批替换纯色大块；VFX 全面池化升级为速度拉伸火星线 + 6 槽渐变刀光丝带 + 6 槽柔边冲击波环；望远镜开镜隐藏 `.loot-toast` + 深底 3 行清晰字幕；`1,0` 挂 3 人远景旅行者剪影并南移变电站清视线 + 张远改沧桑皮甲流民外观；背部红披风改 4×8 贴肩曲面 + 翻滚动态收束防穿脊；林烈碑解锁东门后自动隐藏提示且学习进度封口 `7/7`。
  3. **全量验证绿灯**：新增 `tests/SelfPlayV0211Regression.test.mjs`，全仓 `node --check` 33/33 零错、`node --test` **39/39 PASS**、`gate` **0 违规（184 文件）**、正常/`--no-commercial` 双模式 × 双视口无头冒烟全绿（DC `88/80` & `97/90`，显存 `+0/+0`，`0px` 溢出，0 报错，`startGame.bat` 纯 CRLF），12 张实机对比截图落盘 `tmp/v0211-selfcheck/` 逐张目检通过，0 残留进程，0 自行 Git。

- **`v0.2.2.0`（2026-12-09 工单 `T-GW-20261208-009`：同步 `FTEngine v0.0.1.9` + 4 件烟火气 Forma + 清剿 `SP-13~SP-18` 与首波玩法深化完工，待 `PM_Ops_FeiTuGameWorld` 验收统提）**：
  1. **同步 `FTEngine v0.0.1.9` 与共享 VFX/做旧接入**：升级 `tools/sync-ft-engine.mjs` 同步 6 模块 37 文件至 `vendor/FTEngine/`；主渲染器接入 `SharedVfxPool` 零泄漏挂载器（`zeroRuntimeLeakVerified=true`）、`WastelandMechWeathering` 单单位独立受击闪白（绝不串闪同图集单位）与 `probeWebGpuDrivenReadiness` 探针。
  2. **接入 4 件钢骨村烟火气共用 Forma 与彩蛋交互**：挂载 `steelbone_warning_gong.glb`（敲锣回响音效+回精力）、`steelbone_herb_rack.glb`（晒药架回血）、`steelbone_bread_oven.glb`（烤饼炉回血回精）与 `steelbone_scope_tripod.glb`（B05 塔顶三脚架直开望远镜），每件均配备分层实体 AABB 碰撞与 `--no-commercial` 程序化回退。
  3. **全清 `SP-13~SP-18` 与引导深化**：升级动态三层跳动篝火与余烬、17 座风化石坟、青岩 6 层残楼窗洞立面与公路路缘石、无商资 NPC 双臂与背包比例、默认折叠调试抽屉与底部中央普通敌兵目标血条、钢骨村内 0 过早原点漂移（阈值 `96m`）、5 栋建筑 CanvasTexture 世界招牌 + 广场指路桩 + HUD 实时目标方向指南针，3 人远景剪影北移 2m。
  4. **全量验证绿灯**：新增 `tests/MvpV0220Regression.test.mjs`，全仓 `node --check` 34/34、`node --test` **43/43 PASS**、`gate` **0 违规（193 文件）**、双模式 × 双视口无头冒烟全绿（DC `97/86` & `105/96`，显存 `+0/+0`，`0px` 溢出，0 报错，`startGame.bat` 纯 CRLF），9 帧双模式实机截图落盘 `tmp/v0220-selfcheck/` 逐张目检通过，0 残留进程，0 自行 Git。
  5. **`T-GW-20261209-002` 热修极速清零（`SP-19 ~ SP-23`，2026-12-09 00:40 `[REVIEWING]`）**：针对 QA r1 报告一次性清零 3 项高体感 P1（`SP-19` 手机 `390×844` 任务条下移至 `86px` 与血条净距 `+6px` 零重叠、`SP-20` HUD 按钮点击统一 `blur()` + 全局 `keydown` 阻止 `Space/Enter` 误触按钮、`SP-21` 东废墟 3 人剪影与 `spot_zhangyuan_party` 同步北移至 `(168, 1.4, 38)` 实拍 B05 `z=26.0` & `z=29.2` 真 `5.0×` 望远镜 100% 无遮挡）及 2 项 P2（`SP-22` 广场指路桩背靠背双面 `FrontSide` ±0.025m 防背面镜像 + 左右安全留白、`SP-23` 警戒锣字幕统一为「精力恢复 +25」）；新增 `TC-V0220-05` 回归单测后全库 **44/44 PASS（378.8ms）**、`gate` 0 违规（193 文件）、双模式冒烟全绿（DC `98/87` & `106/97`，显存 `+0/+0`，`0px` 溢出，0 报错）、5 张同位验证图存 `tmp/v0220-hotfix-selfcheck/` 逐张目检通过，已投递回执 `R-GW-20261209-002` 待 QA r2 终验与 PM 单口提推。

- **`v0.2.3.0`（2026-12-09 工单 `T-GW-20261209-005` 决策 #38：接入 `FTEditor` 与 `ai-kit` 寻路/LOS + 根治人类 5 类实机反馈 `[REVIEWING]`，驱动 `ad_1455ce0e`，待 `PM_Ops_FeiTuGameWorld` / `QA` 复测统提）**：
  1. **中台同步与 `FTEditor` 开发态按需接入（发包 0 残留）**：同步 `FTEngine v0.0.1.14`（10 模块 63 文件）与 `FTCommonTools v0.0.1.20`（13 模块含 `EditorSaveEndpoint`）；`tools/dev-server.mjs` 支持 `--enable-editor-save` 挂载回环 `GET /__ft-editor/health` 与 `POST /__ft-editor/save`；`src/editor/FeiTuEditorHost.ft-editor.dev.js` 仅在 `?ftEditor=1` 或 localhost `F1` 动态按需加载（普通 URL `ft-editor` 请求严格 `0`，且通过 `ReleaseBundleAuditor`）；落盘 `weapons.prefab.json`、`steelbone_village.scene.json` 与 `ch0_zhangyuan_arrival.story.json`。
  2. **根治人类反馈 #1~#3（武器手心 / 落地零悬浮 / 东大门摆正）**：按 `SM_Chr_Hunter_Male_01` `Hand_R` 局部轴（`+X` 掌心/`+Y` 指尖/`-Z` 拇指前）将砍刀校准为 `[0.032, 0.075, -0.015]` / `[180, 0, 0]`；新增 `AnimationClipTrimUtils.js` 将 `anim_land.glb` 裁切至 `[0.70, 1.08]` 去除起跳悬停帧并加 `LAND` 接地滞回防复入 `FALL`；东大门 `SM_Prop_Wall_Quarantine_Gate_01.glb` 居中贴地归正 `rotationY=0, scaleZ=1.8` 严丝合缝衔接南北翼墙。
  3. **根治人类反馈 #4（B05 怪隔墙禁攻 + A* 寻路 + 非方块外形 + 实体补给箱 + 死后 `uHitFlash=0`）**：接入 `physics-kit` 静态墙体射线 `hasEnemyWallLineOfSight` 与 `ai-kit` 0.5m 精度 `GridAStarAndFlowField` 绕 `B05_WEST_IRON_DOOR` 寻路；B05 守卫校准为 `b05_watchtower_hound`（1002，商资 `rusted_scout_drone.glb` / 无商资多段斜躯干四足猎犬），MK-4 迁青岩并接入 `forma/mk4_wheeled_defender.glb`；`L_B05_AMMO` 改用饱满 `SM_Prop_Crate_01.glb` + 局部顶沿灯条 + 实体碰撞体；阵亡同帧强制 `clearEnemyVisualHitFlash` 归零 `uHitFlash=0`。
  4. **根治人类反馈 #5（张远 3 人组补齐 + 陈姐接应配置化剧情）**：东村口补齐第 3 位可见 NPC `npc_thin_man`（背负帆布塑料布鼓囊大包裹正典剪影）与灰瞳婴儿襁褓挂件交接；接入 `FTEngine/story-runtime` `StoryRunner` 驱动 `ch0_zhangyuan_arrival.story.json`（采纳 `WorldWriter` 精修短句与错峰 `bark` 零叠字），实现陈姐从 `B04` 沿 A* 绕 B05 北侧跑抵东门接娃并领 3 人进 `B04` 诊所，提交 `zhangyuan_in_clinic / stone_in_clinic_care / FLAG_SHITOU_RESCUED` 并推进去 `B01` 找周村长。
  5. **全量验证绿灯**：新增 `tests/Decision38V0230Regression.test.mjs`，`node --check` 38/38、`node --test` **49/49 PASS（436ms）**、`gate` **0 违规 / 227 文件**、双模式 × 双视口 `smoke --dwell 3500 --memory-rounds 2` 全绿（正常 DC `97/86`，`--no-commercial` DC `105/96`，显存净增 **`+0/+0`**，`0px` 溢出，0 报错，`startGame.bat` 848B 纯 CRLF）、9 张实机截图存 `tmp/v0230-selfcheck/` 逐张目检通过，已投递回执 `R-GW-20261209-005`。
  6. **`T-GW-20261209-007` 热修极速清零（`SP-24 ~ SP-26`，2026-12-09 13:52 `[REVIEWING]`）**：针对 QA R1 终验报告一次性清零 1 项高体感 P1（`SP-24` 护送行进期软分离排斥 `>=0.94m` 经建筑碰撞裁切 + 纵向错位队列 `+1.45/+2.85/+4.20m` + `step_settle_clinic_spots` 4 人专属 `B04` 室内锚点，实测全程最小中心距 `0.947m~1.151m`、B04 终态 4 人两两最小间距 `2.00m`、北门通道 `0` 人占用）与 2 项 P2（`SP-25` 入驻诊所后交互标签后缀动态切为 `B04 诊所`、`SP-26` 提亮无商资 B05 钢墙/军箱/四足猎犬并避柱补设双路暖白应急顶灯）；新增 `TC-V0230-06` 后全库 **50/50 PASS（423ms）**、`gate` 0 违规（227 文件）、3 张同位验证图存 `tmp/v0230-hotfix-selfcheck/` 逐张目检通过，已投递回执 `R-GW-20261209-007` 待 QA R2 终验与 PM 单口提推。

- **`v0.2.4.0`（2026-12-09 工单 `T-GW-20261209-010` 决策 #39：深度打磨动作版特色钢骨村 `[REVIEWING]`，驱动 `ad_0e000de9`，已投递回执 `R-GW-20261209-010`）**：
  1. **中台同步与四面 9 段围合边界（可 `?ftEditor=1` 精调）**：同步 `FTEngine v0.0.1.15`（11 模块 67 文件，新增 `world-overhead-ui`）与 `FTCommonTools v0.0.1.21`（13 模块）；按 `GD-GW-SB-H3-001` 补齐 `PERIM_*` 四面 9 段围合（`x∈[10.0,92.5] × z∈[11.0,95.5]`）入 `steelbone_village.scene.json` 与 `BuildingCollisionAndZoneSystem` 碰撞/导航网格，东门锁闭状态下四向冲刺翻滚 0 越界，`PERIM_EAST_NORTH_1` 起自 `z=42.5`、高 `3.0m` 100% 避让 B05 5× 望远镜视线，且 `?ftEditor=1` 可直选修改落盘（普通 URL 0 加载 `ft-editor`）。
  2. **顶部 180° 滚动军用方位罗盘**：新增纯逻辑 [MilitaryCompassProjector.js](file:///H:/aiworks/openGamePrj/FeiTuGameWorld/src/ui/MilitaryCompassProjector.js) 与池化 DOM 刻度带，支持 `N/E/S/W` 24 刻度动态滚动、`B01~B05`/东门地标自动避让、主线目标 `★` + 实时距离 + 背后左右边缘吸附，`390×844` 竖屏与单行任务条留白 `+6px` 零重叠零溢出。
  3. **扩充 6 位正典原住民村民生态 + `world-overhead-ui` 头顶名牌与 `?`/`!`**：补齐丁兰、王磊（蹲检）、陈小曼、冯老伯（`z∈[38.5,45.5]` 慢速安全巡逻）、季墨、苏禾（常驻 10 位 / 张远抵达后 13 位，0 挡门/0 挡护送道，且入诊所自动清退 B04 辐射蟑螂）；直连 `vendor/FTEngine/world-overhead-ui` 零 GC 渲染小名字框与居中 `?`（有任务）/ `!`（可复命/林烈碑辞坟），望远镜与锁敌自动避让。
  4. **B01~B05 10 处室内暖色工业头灯（不压暗）+ 单 DC 空中微尘**：全村合批 10 处工业笼式头灯（渐隐体积光晕锥 + 暖光点光源，严守进屋 `sun=1.45/hemi=0.88` 不压暗）并新增 [AmbientWastelandDustSystem.js](file:///H:/aiworks/openGamePrj/FeiTuGameWorld/src/render/AmbientWastelandDustSystem.js)（180/110 颗，单 `Points` 1 DC，支持 100m 漂移与望远镜降透明，显存 `+0/+0`）。
  5. **全量验证绿灯**：新增 `tests/Decision39V0240Regression.test.mjs`（`TC-V0240-01~05`），`node --check` 41/41、`node --test` **55/55 PASS（468.9ms）**、`gate` **0 违规（279 文件）**、双模式 × 双视口 `smoke --dwell 3500 --memory-rounds 2` 全绿（正常 DC `111/94`、`--no-commercial` DC `110/97`，显存 **`+0/+0`**，`0px` 溢出，0 报错，`startGame.bat` 848B 纯 CRLF）、5 张实机验证图存 `tmp/v0240-selfcheck/` 逐张目检通过。

## 3. 下一步计划（`v0.2.3.0+` 演进待命）

1. **待 `PM_Ops_FeiTuGameWorld` 初验并派 `QA_FeiTuGameWorld` 自玩复测后单口提交推送 `FeiTuGameWorld v0.2.2.0`**；下波 `v0.2.3.0` 承接 `WeaponEquipmentTable.csv`、B02 车床强化、快捷栏消耗品与白河断桥三阶段轻机枪猎头 Boss 战。
2. **`v0.3.0.0` 四主角与本地 2P 同屏**：基于 Phase 0 `WorldSave / HeroProfile / IControlInput / entitiesById` 承接林川/苏晴/雷暴/小七同队切换、协战 AI 与 `1280×800` 本地 2P 同屏双视口。
3. **`v0.4.0.0+` 高速载具与平行世界联机**：承接 `120km/h` 高速 CCD、喷气飞行、`MIL-05` 超视距巨炮实战与 4+ 人命名相位世界联机。


- **`v0.2.5.0`（2026-12-11 工单 `T-GW-20261211-001` 决策 #53 官方 `sync-ft-engine` + `FTEngine v0.0.1.32` 全栈管线与 `FTEditor v2.0` 研发自检全绿 `[REVIEWING]`，待 `PM_Ops_FeiTuGameWorld` / QA 验收统提）**：
  1. **官方 `sync-ft-engine` 递归同步与锁门禁**：新增 `ft-engine.sync.json` 并执行官方 `../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .`，递归同步 `FTEngine v0.0.1.32` 21 模块 168 文件并生成 `vendor/FTEngine/.ft-engine-sync-lock.json`（`--check` 0 漂移）；同步 `vendor/FTCommonTools/`（14 模块含 `EditorSaveEndpoint` 9 类白名单与 `physics-core`），`tools/sync-ft-engine.mjs` 改为薄委托包装器。
  2. **接入 `FtWorldRenderPipeline`（`src/render/FtWorldPipelineBridge.js`）**：挂载 WebGL2 `GLSL3` `Sky1` 顶点散射 + `[0.032, 0.06]` 1-Tap 3D 远景云（B05 `5.0×` 望远镜看 90.9m 张远 3 人锐利清晰）；注册钢骨村 6 组 `EnvironmentProbeVolume`（含 Phase E 室内亮度底线）+ `ExplorerLanternLightRig` 柔光且严守进屋 `sun=1.45/hemi=0.88` 不压暗；为 `B01~B05` 墙柱/掩体屋顶与 9 段围合边界构建 6 组 540 三角形 32B BLAS `TriangleFlatBvh` 零穿面弹簧臂 + 零纹理槽 IGN 屏门 Dither（`depthWrite=true`，`<0.90m` 平滑淡出至 `0.18`）；东北废墟洼地部署轻量 `DualTiling` `BoxSceneFog` 并接通零回读 `sampleFogDensity(x, z)`。
  3. **升级 `?ftEditor=1` 至 `FTEditor v2.0` 与清理 `SP-27`**：支持 `Human` / `Agent(95.8% >= 80%)` 双布局、UE 零 Transform 虚拟目录、3D 实心圆锥箭头直拖 Gizmo、Probe/Fog 体积盒线框与 `dev-server.mjs --enable-editor-save` 全 9 类运行期 JSON 写回（普通 URL 严格 `0` 条 `ft-editor` 请求）；同步清零 `SP-27`（婴儿交接去名牌后缀 + 护送启动隐去张远 `?`）并更新 `README.md` / `startGame.bat`（848B 纯 CRLF 无 BOM）。
  4. **全量验证绿灯**：`node --check` 全绿、新增 `TC-V0250-01~06` 后 `node --test` **61/61 PASS（531ms）**、`gate` 0 违规（305 文件）、`activeTextureUnits=14<=16`、`±100m` 三连漂移 `0.000000m`、双模式×双视口 4 轮显存 `+0/+0` 无头冒烟全绿（DC `112/95` & `111/98`，0 报错，`0px` 溢出）、6 张实机截图存 `tmp/v0250-selfcheck/` 逐张 `read_file` 目检通过。
  5. **定向热修 `T-GW-20261211-003`（2026-12-11 20:22 清零 `SP-28` + `SP-27`）**：修复 `FeiTuEditorHost.ft-editor.dev.js` Agent 模式 CSS Grid 塌缩（改为 `1fr` + `gridColumn='1 / -1'` + 同步 `resize`/`stepAndRender`，实测 `domCanvasRect=1280×764`、`domCanvasRatio=0.955`、`canvasWidth/Height` 1:1 同步）及 `#ftEdTopbar` `MutationObserver` 按钮自愈（`dispose` 释放）；修复 `WastelandCombatSimulation.js:1504` 读取 `(storySnap.activeStoryId || storySnap.storyId)` 彻底消去护送中张远头顶 `?`；全量单测升至 **62/62 PASS（529ms）**、`sync-ft-engine --check` 0 漂移、`gate` 0 违规（305 文件）、3 张同位图存 `tmp/v0250-hotfix/` 逐张目检 PASS。
  6. **圆桌评审 `M-20261211-001`（`T-GW-20261211-005`，2026-12-11 23:58，纯文档 0 改码）**：产出 1 页纸评审意见 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/Arch20大重构评审意见-GW研发.md`（同意 13 域总纲与 PM #4 拆 `R3A/R3B/R3C`，提出 `sync-ft-engine` 子域同步、`IPhysicsQueryContract`、RVO-lite 门洞优先级+墙体裁切、Attack Token 冷却分池、`input/` 内置防卡键，以及 3 项 `v0.2.5.0` 上游实锤遗漏痛点），已投递 `R-GW-20261211-005`（`--no-wake`）。
  7. **圆桌评审 `M-20261212-002`（`T-GW-20261212-003`，2026-12-12 22:38，纯文档 0 改码）**：产出 1 页纸评审意见 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/PhaseI后演进与v0190接入意见-GW研发.md`（实查全仓 31 处旧导入给出 `sync-ft-engine v2` 升 `FTEngine v0.1.9.0` 迁移清单与 On/Off 选配、投票方案 A `world/camera/` L3 + `SoulsCameraRig` 合流、4 项零 GC `AI` Gizmo + 先双游直切后归档旧 19 薄壳、WASM 热点排序 P1 BVH/XPBD > P2 软光栅+FlowField > P3 SDF EDT > P4 KTX2），已通过 `--no-wake` 投递 `R-GW-20261212-003`。
- **`v0.2.6.0`（2026-12-12 工单 `T-GW-20261212-005` 决策 #57 Phase J-1：`sync-ft-engine v2` 升级接入 `FTEngine v0.1.9.1` + 31 旧路径清零 + Phase I/3D SDF + Stage R3B AI + `__ftProfiler` v2 `[REVIEWING]`，自评 `89/100`，已通过 `--no-wake` 投递 `R-GW-20261212-005`）**：
  1. **`sync-ft-engine v2` 13-Domain 同步与 31 旧路径清零**：更新 `ft-engine.sync.json` 为两级子域路径并同步 `FTEngine v0.1.9.1`（33 模块 263 文件，`--check` 0 漂移）与 `FTCommonTools v0.0.1.33`，20 旧目录软移 `.trash/`，全仓 `src/` 与 `tests/` 对 19+ 旧顶层壳导入严格归 `0`；`FeiTuEditorHost` 切换至原生 `vendor/FTEngine/editor/FtEditorWorkbench.js` 并退役临时 `SP-28` 补丁（`?ftEditor=1&layout=agent` `#ftEdCanvas=1280×766`、`domCanvasRatio=0.9575`、1:1 像素比、原生 `toggle-layout` 按钮在岗，普通 URL `0` 条 `editor/` 与 `ft-editor/` 请求）。
  2. **`window.__ftProfiler` v2 + Phase I 渲染与 1 DC 3D 动态 SDF 文本**：升级 `FtWorldPipelineBridge.js` 与 `WastelandSceneRenderer.js` 接入 `FtProfiler` v2（`schemaVersion=2`、`passTextureUnits={forward:15,water:0,box:3,post:4}` `max=15<=16`、含 `postProcess`/`sdfText`/`ai`）、`QualityPresetMatrix` + 预分配零重建 `DRS`（`390×844 DRS 0.75×` `rtRebuildCount=0`、右底零黑边、`0px` 溢出）、`SimpleBloom STEELBONE_MORNING`（零硬件加色、B05 `5×` 90m 清晰）、`BoxCloudShadow`（室内 `isInterior=1.0` 不压暗 `sun=1.45/hemi=0.88`）、`BoxDecal(_BoxUpClip)`、官方 `StandardMaterialDitherInjector` 与 1-DC 3D 动态 SDF 文本（钢骨村 6 建筑墙面喷漆标牌 + 战斗浮字，首轮实拍目检即纠偏 B01 门牌重叠与 `basisRight` 镜像），钢骨村默认关闭 `OceanWater`/`SimpleDOF`/`GTAO-lite`。
  3. **Stage R3B AI 与 `input/InputManager`**：`WastelandCombatSimulation.js` 接入 `AiPerceptionSystem`（纯枚举 + `safeZoneGuard`）、`CombatTokenCoordinator`（双池 + `postHitCooldownSeconds`）与 `LocalAvoidanceRvoLite`（窄门优先级礼让 + `clipDisplacementByWalls`）；`src/main.js` 接入 `input/InputManager`（失焦归零 + `last-input-wins` 提示广播）。
  4. **全量验证绿灯**：升版 `v0.2.6.0`（`startGame.bat` 纯 CRLF 无 BOM），新增 `tests/PhaseJ1V0260Upgrade.test.mjs`，全库 `node --test` **67/67 PASS（694ms）**、`sync-ft-engine --check` 0 漂移、`gate` **0 违规（483 文件）**、`bareConsole=0`、双模式×双视口 4 轮显存 **`+0/+0`** 冒烟全绿、7 张实拍落盘 `tmp/v0260-selfcheck/` 逐张 `read_file` 目检 PASS，`leftoverProcs=0`。
