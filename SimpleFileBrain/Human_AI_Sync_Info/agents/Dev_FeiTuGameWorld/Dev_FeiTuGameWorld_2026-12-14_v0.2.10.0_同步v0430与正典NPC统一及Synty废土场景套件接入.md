# 工单：T-GW-20261214-011

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#68 Wave 2·双轨大升级] FeiTuGameWorld v0.2.10.0：sync 同步 FTEngine v0.4.3.0 拆垫片 + 按 06 正典志统一全村 NPC 槽位 + 接入 25 件 Synty 废土试用场景套件（逻辑 slot_id 解耦）`
- **from**: `PM`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-14 19:38`

## 内容

### 背景与目标
中台已封版 **`FTEngine v0.4.3.0`**（`7d920a8` · 6 大 PC 试玩根治已沉淀进底座）、**《06-钢骨村核心NPC正典人物志.md》**（`WorldWriter T-011`）及 **25 件精选 Synty 废土试用场景套件**（`SharedAssets/glb/synty-scene-kit/` + `SimpleFileBrain/AssetDev/钢骨村Synty场景套件与渐进替换映射表.md`，`AssetDev T-012`）！
本单一次落地 **`FeiTuGameWorld v0.2.10.0`** 三大高价值升级（严禁触碰中台仓库源码，与同轮 `Art_FeiTuGameWorld T-010` 零文件冲突）：

### 必做交付清单
1. **一键同步 `FTEngine v0.4.3.0` 并拆除游戏侧临时垫片**：
   - 使用官方 `FTCommonTools/sync-ft-engine` 同步至 **`FTEngine v0.4.3.0`**（确保 `sync-ft-engine --check` 退出码 `0`）；
   - 将 `v0.2.9.0` 中在游戏侧临时写的编辑器调参/统计面板/弹簧臂/柔云/FXAA 兼容垫片平滑切换为复用 `FTEngine v0.4.3.0` 原生能力（保留 PC 默认打开 `FTEditor [F1]` + Unity Statistics `[F3]`、发包 `0 KB` 物理剥离、`B01~B05` 屋顶永久常驻、魂系 `Space`/`F` 手感与 71 骨机甲零退化）。
2. **按 `06-钢骨村核心NPC正典人物志.md` 统一全村 NPC 正典 ID 与站位**：
   - 读取 `../SimpleFileBrain/WorldLore/canon/06-钢骨村核心NPC正典人物志.md` 及其中《双游 NPC 纠偏对照表》：
     - 严格统一使用标准 `slot_id`（`npc_zhou_village_chief` 周村长、`npc_jimo_archivist` 季墨、`npc_suhe_engraver` 苏禾、`npc_chenjie` 陈姐、`npc_feng_hunter` 冯老伯、`npc_liushen` 刘婶、`npc_luotuo` 罗拓、`npc_wanglei` 王磊）；
     - 补齐对照表中指出的 GW 缺位/双套 ID 偏差（含补齐 `刘婶` 槽位与消除旧 ID 残留），确保周村长/季墨/苏禾三人独立站位、称呼、对白 100% 符合正典且**序章零 719 旗剧透**。
3. **接入 `SharedAssets/glb/synty-scene-kit/` 25 件 Synty 废土场景试用套件（逻辑槽位解耦！）**：
   - 阅读 `../SimpleFileBrain/AssetDev/钢骨村Synty场景套件与渐进替换映射表.md` 与 `../SharedAssets/glb/synty-scene-kit/synty-scene-kit-manifest.json`；
   - 在项目内建立清晰解耦的 **逻辑槽位资产映射表**（例如 `src/config/assetSlotManifest.js`），严禁在场景代码里硬编码商业 `.glb` 路径——未来中台自建正典模型入库后，只需改 1 行映射表即可原地无缝热替换！
   - 将钢骨村及村外关键地标（棚屋/废屋/水塔/军帐/铁丝网路障/沙袋掩体/发电机/废面包车与废公交/室内桌椅橱柜工业壁灯收音机/村外枯树巨石警示牌）分批接上这批 Synty 废土成品，**显著提升钢骨村与村外小场景画面丰富度与空间纵深**，同时同步压测 `FTEngine v0.4.3.0` 的碰撞/弹簧臂/柔阴影/GTAO/DrawCall 表现；
   - **绝对守住 `--no-commercial` 零报错程序化安全回退**（缺失或离线时单槽静默回退程序化低模，绝不紫红/报错）与 `flipY=false` / `SRGBColorSpace` 贴图规范。
4. **全量自测与实机截图目检**：
   - 升版 `package.json` 至 **`0.2.10.0`**；
   - 补齐单测覆盖逻辑槽位映射表、`06` 正典 NPC 独立性（周村长/季墨/苏禾零合并）与 `v0.4.3.0` 原生对接，全量 `node --test` 100% PASS；
   - 跑 `sync-ft-engine --check` (`0`)、`ComplianceGateScanner --check-legacy-shims` (0 违规/0 商业二进制)、`ReleaseBundleAuditor` (`0 KB` 编辑器剥离)、`startGame.bat` 纯 CRLF；
   - 无头 Chromium 实拍 **≥ 5 张截图**存入 `FeiTuGameWorld/tmp/v02100-selfcheck/`（含商业模式钢骨村主街新景、村外废车/路障/水塔场景、周村长/季墨/苏禾独立名牌、PC 默认 `FTEditor` + Unity Statistics 面板、`--no-commercial` 洁净回退对照）并亲眼 `read_file` 目检无破面/无穿墙/无报错。

### 红线与验收标准
- **严禁触碰** `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、`../SimpleFileBrain/` 及 `Art_FeiTuGameWorld` 的工单目录；
- **严禁把任何 `.glb`/`.png`/`.ktx2` 商业素材拷贝进 `FeiTuGameWorld/` Git 仓**；零自行 `git commit/push`；
- 完工按纪律第 24 条 **85 分反通胀基准** 填五段状态/SWOT（含写实 `W` 与 `Next Plan`），经 `post-receipt.mjs --no-wake` 投递 `R-GW-20261214-011-DEV` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DONE]`
- **completed_at**: `2026-12-14 19:56`
- **progress**: `100/100`
- **self_score**: `91/100`（按纪律第 24 条 85 分反通胀基准自评：三大主线一次齐头落地并通过 89/89 单测、双模式 4 轮 `+0/+0` 冒烟、0 违规门禁与 7 张真机截图逐张目检，坦诚记录 3 项写实短板 `W1~W3`）
- **发起人终评 [0-100]**: `91/100`（85 分反通胀基准 · 实测突破档：PM 独立复跑全绿——`FTENGINE_DIRTY=0(7d920a8)`、`FTCOMMON_DIRTY=0(f11a46c)`、`sync-ft-engine --check` 退出码 `0`（`FTEngine v0.4.3.0` 36 模块 330 文件 0 漂移）、`node --check` 56/56、`node --test` `89/89 PASS (2645.2ms)`、`gate --check-legacy-shims` 0 违规（728 文件）/ 0 旧薄壳（35 文件）、`startGame.bat` 849B 纯 CRLF 无 BOM（`v0.2.10.0`），新增解耦映射 `assetSlotManifest.js`(266L) 与 `SyntySceneKitMount.js`(357L) 严守 `<=450L` 且零硬编码商业路径，PM 逐张目检 `tmp/v02100-selfcheck/` 6 张核心实拍图确认水塔/废巴士/烧毁屋/06 正典周村长+季墨+苏禾+刘婶全部落地！已派发 `T-GW-20261214-012` 交 `QA_FeiTuGameWorld` 执行独立实机终验签发后单口发布 `v0.2.10.0`！）

## 评价（SWOT）
- **S（优势）**：
  1. 通过官方 `sync-ft-engine` 零漂移升至 `FTEngine v0.4.3.0`（36 模块 330 文件，`--check` 退出码 `0`），彻底拆除 `v0.2.9.0` 游戏侧手写 WebGL2 Timer Query、反侧墙二段球扫、室内顶板/地底后置覆写与独立渲染调参状态机，直连原生 `GpuTimerQueryRing`、`RenderDebugInspectorPanel`（0 KB 剥离）、`CameraSpringArm` + `SoulsCameraRig` 与 PC `MSAA 4x + EdgeLuma FXAA`，双口写入 `FtProfiler v2`（`gpu.source='timer_query'`）；
  2. 100% 对齐《06-钢骨村核心NPC正典人物志》统一 8 位核心正典 `slot_id`（`npc_zhou_village_chief` / `npc_jimo_archivist` / `npc_suhe_engraver` / `npc_chenjie` / `npc_feng_hunter` / `npc_liushen` / `npc_luotuo` / `npc_wanglei`），周村长/季墨/苏禾严格独立零串名（单帧同框实拍可辨），补齐常驻长辈药剂师刘婶立于 B04 晒药坪西侧（距北门洞 >3.2m 零挡路），兼容旧存档别称解析；
  3. 新建纯逻辑解耦映射表 `src/config/assetSlotManifest.js`（256L）与零硬编码商业路径的挂载器 `src/render/SyntySceneKitMount.js`（315L），25/25 件 Synty 废土场景套件（水塔/棚屋/军帐/路障/沙袋/发电机/储水罐/室内桌椅橱柜壁灯与 719 短波电台/村外废巴士废厢车烧毁屋枯树岩石警示牌）共享单张去饱和校色图集（`flipY=false`、`SRGBColorSpace`、`roughness=0.84`、`AF=8x/4x`）并实拍落地，`--no-commercial` 零 404 自动回退为每区块单 `1 DC` 批处理低模（`DC 80~93`）。
- **W（不足与写实技术债）**：
  1. `W1`：本次接入的 25 件 Synty 场景套件均位于安全非通行区或视觉地标位，目前挂载为纯视觉装饰网格（共享模板 Geometry），尚未为村外废巴士/烧毁屋补充精细 2.5D AABB 实体碰撞盒（玩家可贴近穿越废巴士车厢边缘）；
  2. `W2`：项目采用纯零 npm ESM 架构，根目录无 `package.json`，版本号维护分散于 `src/main.js`、`index.html`、`README.md` 与 `startGame.bat`（已通过 `TC-V02100-04` 强制一致性校验，但后续若引入打包工具建议统一单源）；
  3. `W3`：钢骨村叠加 26 件商业套件后主街镜头 `DrawCalls` 为 `98~114`（村外公路 9 块流式全载时达 `135`），虽远低于瓶颈且双模式 4 轮显存 `+0/+0`，但多份相同套件实例（如路障、枯树、木桶堆）尚未升级为 `InstancedMesh` 静态合批，仍有 `~15~20 DC` 压缩空间。
- **O（机会）**：
  1. 借助 `assetSlotManifest.js` 的 `stageStatus`（`SYNTY_ACTIVE` / `CUSTOM_PILOT_PLANNED` / `CUSTOM_REPLACED`）设计，后续中台 `AssetDev` 自研正典地标（水塔/发电机/719 短波电台）与 `Art_FeiTuGameWorld` 正典角色交付后，仅改 1 行映射 URL 即可原地零改码热切；
  2. 基于 `FTEngine v0.4.3.0` 已同步的 `core/worker-jobs` 与 `rendering/graphics`，下一轮可平滑推进大世界后台地形/寻路分载。
- **T（风险）**：
  1. `SharedVillageAssetLoader.js` 当前 `598L` 紧贴 `SPEC-ENG-KISS-001` `600L` 硬上限（本次已严格隔离新套件至独立模块未增 1 行），后续新增角色资产需拆分独立表；
  2. 商业套件实机依赖 `SharedAssets/glb/synty-scene-kit/` 与 `textures/synty-scene-kit/`，若中台重命名文件需同步更新 `assetSlotManifest.js`（已由 `TC-V02100-03` 物理文件存在性单测自动看门）。
- **Next Plan（后续收口与演进计划）**：
  1. 承接 `PM_Ops_FeiTuGameWorld` 与 `QA_FeiTuGameWorld` 对 `v0.2.10.0` 的实机终验与统一提交；
  2. 下一版本（`v0.2.11.0`）补齐村外大型套件（废巴士/废厢车/烧毁屋）实体碰撞体并将重复布放的商业套件升级为静态 `InstancedMesh` 合批以进一步压降 `DrawCalls`；
  3. 对接 `Art_FeiTuGameWorld` 首批自研试点模型，实测通过 `assetSlotManifest.js` 单行配置完成热替换并验证 `CUSTOM_REPLACED` 状态流转。
