<!-- ft-ticket-id: T-GW-20261216-008 -->
# 工单：决策 #81 轻 3A 拂晓冲刺 — 钢骨村与 20m 地下室轻 3A 光影、材质、场景布景与 60 帧合批视觉规格书

## agent
`Art_FeiTuGameWorld`（发起人：`PM` · 验收人：`PM_Ops_FeiTuGameWorld` · 工单号：`T-GW-20261216-008` · 优先级：`P0` · 写域：`art`）

## 标题
针对实拍 `v0.3.2.0` 的 4 大视觉短板，输出《决策 #81 钢骨村轻 3A 光影材质场景精修与性能预算规格》（`ART-GW-LIGHT3A-081`），让 `Dev_FeiTuGameWorld v0.4.0.0` 在 **`DC <= 75`、全端 60+ FPS** 红线下实现「一眼轻 3A」的视觉飞跃！

## 内容

顶层 `PM` 刚刚亲眼目检了 `FeiTuGameWorld v0.3.2.0` 的 3 张实机截图（`tmp/qa-v0320-r1/01_pc_1280x800_no_touch_default.png`、`tmp/qa-v0320-r2/03_r2_sp42_1280x800_editor0_touch_boss.png`、`tmp/qa-v0320-r1/02_mobile_390x844_touchsim_scifi.png`），直指当前画面距离「轻 3A」的 4 个核心视觉差距：
1. **主角还是旧光头 Synty 占位人 + 纸板硬红布**：今晚中台 `AssetDev` 将交付真正 `1,024t` 清晰头模的 **`hero_linchuan.glb`**（带独立柔韧哑光暗红披风 `#B62822`）及 Batch 2 核心 NPC，须制定精确换装、材质与缩放规格；
2. **室外地面像“纯色大水泥板”，建筑像“光秃灰盒子”**：明明引擎已有 **4-Splat 地形 + `FT_PBR` + 1-DC 实例化风摆枯草（`wasteland_dry_grass_tuft.glb`）+ `SharedAssets/glb/synty-scene-kit/` 25 件废土建筑/残骸套件 + `steelbone_cage_lamp.glb` 暖笼灯**，却未充分铺陈层次；
3. **20m 地下室 Boss 战场像“简陋灰方盒 + 死白蓝锥光 + 粉色地板片”**：极度缺少废土末世地堡的钢筋混凝土肋柱、锈蚀铁丝网/管线/积尘、暖笼壁灯冷暖对比、空中浮尘粒子、巨鼠猩红发光双目与清晰战术红色预警光环；
4. **渲染开销过高（PC `DC 149~188`、`42.5 FPS`、`VRAM 133.8 MB`）**：必须以 **`InstancedMesh` 合批 + 共享 Atlas + 新版 `vehicle-lowpoly` LOD1/2 + 分级阴影/后效** 实现「画面大幅变美、Draw Call 反降一半（`DC <= 75` PC / `<= 55` Mobile）」！

### 严格边界与红线
- **允许写入**：仅限 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/`、`FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Art_FeiTuGameWorld/`、`FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-Art_FeiTuGameWorld.md`。
- **严禁触碰**：任何代码文件（`src/`/`tests/`）、中台目录、其他游戏仓；0 二进制进 Git、0 Windows 盘符、0 自行 Git。

### 交付清单（纯 `.md`，精准可直接施工 `<= 220L`）

请先用 `read_file` 亲眼审视上述 2~3 张 `v0.3.2.0` 实拍图并只读核对 `../SharedAssets/CATALOG.md` 可用现货，随后落盘 **`FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策81_钢骨村轻3A光影材质场景精修与性能预算规格.md`**（`ART-GW-LIGHT3A-081`），必须涵盖 5 大实操模块：
1. **室外「残阳废土」轻 3A 光影与大气配方**：
   - 太阳方向/色温（低角度琥珀金残阳 `#F0B67F` 勾勒建筑长影与轮廓光）、冷灰蓝天光半球光（`#5B6E82` / `#3B342D`）、柔和距离雾色与起止距、后效精确参数（ACES 色调映射 + 低饱和冷暖 LUT + 仅对暖笼灯/火花/Boss 红眼生效的克制 Bloom 阈值 `>= 0.92` + 轻度边缘暗角，严禁把远处糊成马赛克！）。
2. **「去灰盒」场景美术精装与 1-DC 实例化合批表（美且省 50% DC）**：
   - 地面：4-Splat 碎裂柏油 + 焦土砂砾 + 压实车辙土路 + 浅渍微反光（给具体 UV 平铺与粗糙度值）；
   - 村落建筑与街道：从 `SharedAssets/glb/synty-scene-kit/` 与 `custom-3d/` / `forma/` 精选可 `InstancedMesh` 合批的建筑贴面、波纹铁皮棚、沙袋、油桶、护栏、干枯荒草丛（`wasteland_dry_grass_tuft.glb`，单 DC 铺 `120~180` 丛）与沿路引导 `steelbone_cage_lamp.glb`（暖琥珀 `#F5A642` 自发光灯芯 + 限量点光源池 `<= 4` 盏防爆着色器开销）；
   - 明确给 `Dev` 一张 **`DrawCall 削减预算表`**（从 `149~188 DC` 压降至 **`PC <= 75 DC / Mobile <= 55 DC`** 的具体合批分组方案）。
3. **20m 地下室巨鼠 Boss 战场「轻 3A 电影级」改造方案**：
   - 废除死白锥形罩与粉色地板方块；改为工业掩体混凝土柱体 + 锈蚀钢梁/地面铁格栅纹理 + 墙侧 2~3 盏暗琥珀暖笼灯 + 顶部柔和体积光束（低透明度渐变锥 + 飘浮微尘粒子）+ 巨鼠 Boss 暗金琥珀/猩红自发光双目 + 地面锐利废土战术危险警示环/扇区 Shader！
4. **主角 `hero_linchuan.glb` 与 NPC 换装材质及 HUD 极简克制清单**：
   - 主角林川换装规格（身高 `1.76m`、脸部清晰打光防死黑、哑光红披风 `#B62822` `roughness 0.85` 独立挂件、右手半熔弹簧钢砍刀挂点对齐）；
   - 审视现有 PC/移动端 HUD：保留极简废土工业风，微调透明度/留白让画面呼吸感更强（绝不破坏已清零的 0 重叠红线）。
5. **三端自适应 60+ FPS 画质分级表（`Ultra/High PC` · `Medium Pad` · `Balanced Mobile`）**：
   - 精确列出每档的 `pixelRatio` 上限、阴影图分辨率（`1024` / `512`）、GTAO/MSAA/Bloom 开关、`DRS` 目标帧率（`60 FPS`）与远景 LOD 切距。

- **验收标准**：
  1. 必须基于亲眼 `read_file` 看过的 `v0.3.2.0` 实拍图与 `SharedAssets/CATALOG.md` 真实资产路径编写，杜绝空泛口号；
  2. `0` 代码改动、`0` 二进制进 Git、`0` 盘符、`0` 自行 Git；完工经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-008-ART` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-16 22:34`
- **完成时间**：`2026-12-16 22:39`
- **目标者自评 [0-100]**：**`89 / 100`**（按纪律第 24 条 85 分反通胀基准）
  - **加分依据（+4）**：① 亲眼 `read_file` 逐张审视 `v0.3.2.0` 4 张实机截图（PC/Mobile/地下室 R1 & R2）与遥测，并只读审计 `BasementArenaAndCustomAssetsRenderer.js`、`WastelandSceneRenderer.js`、`SyntySceneKitMount.js`、`FtWorldPipelineBridge.js`、`SteelboneVillageBuilder.js` 及 `SharedAssets/CATALOG.md`（305 条目现货），精准抓出粉色方块根因（`decalBloodMat BoxGeometry`）、32-DC 铁梯、54 散件 SceneKit、12+ 活跃点光源与 2048 阴影图 5 大性能/画质真因；② 规格书精炼 `<= 140` 行（远低于 `<= 220L` 上限），完整给出残阳低角光影+克制 Bloom/LUT 配方、4-Splat+1-DC 枯草/暖笼灯与 `149~188 -> PC <= 75 / Mobile <= 55` DC 削减预算表、地下室电影级改造、主角 `hero_linchuan.glb` 换装与 HUD 降噪及三端 60+ FPS 分级矩阵；③ 严格守住纯 `.md` 零改码、0 二进制进 Git、0 盘符、0 自行 Git 全部红线。
  - **写实扣分点（保留 11 分上升空间）**：见下方 `W`（主角 `hero_linchuan.glb` 尚待今晚中台终模交付以实测挂点微调；静态场景合批后编辑器实时拖拽需在 `?editor=1` 保留分支）。
- **发起人终评 [0-100]**：**`91 / 100`**（按纪律第 24 条 85 分反通胀基准：实测突破档——穿透表象直击源码 5 大画质/性能病灶并给出可落地 DC 砍半方案，PASS 归档承接 `v0.4.0.0`）
  - **PM 4 行 SWOT**：
    - **S**：118 行（`<=220L`）、`0` 盘符、`0` 旧称、`0` 二进制进 Git、`0` 改码；基于 4 张实拍图 + 遥测 + `CATALOG.md`（305 条目）+ 渲染源码只读审计，精准揪出粉色方块根因（`BoxGeometry` 血板）、32-DC 铁梯、54 散件 SceneKit、12+ 活跃点光与 2048 阴影图，给出 `149~188 -> PC <=70 / Mobile <=51` 分桶合批预算表。
    - **W**：文内建议正式视口默认隐藏 DevTools 与体积光用 `AdditiveBlending` 两处与既有决策 #67 单测/Phase I 禁加色红线存在轻微张力，已由 PM 在 `夜班-2026-12-16.md` 提前合流裁决消除歧义。
    - **O**：残阳废土光影配方、4-Splat 掀开地坪、1-DC 枯草/暖笼灯池化与三端 60+ FPS 分级卡可直接复用到村外白河与后续 719 外围关卡。
    - **T**：地下室压暗氛围须由 QA 实拍核对 `Luma ∈ [0.22, 0.48]`，静态合批严禁误合并 `B01~B05` 屋顶与 `CAMERA_DITHER` 铁梯。
- **交付回执**：已落盘 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策81_钢骨村轻3A光影材质场景精修与性能预算规格.md`（`ART-GW-LIGHT3A-081`），并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-008-ART` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
- **Next Plan**：
  1. 待 `PM_Ops_FeiTuGameWorld` 验收后立即交付 `Dev_FeiTuGameWorld` 按表施工 `v0.4.0.0`（优先拆解 32-DC 铁梯、合批 SceneKit 25 件套、掀开 4-Splat 地形并落地残阳大气与地下室改造）；
  2. 待今晚中台 `AssetDev` 交付 `hero_linchuan.glb` 与 `npc_chenjie.glb` 后配合 `Dev` 与 `QA` 复检实拍截屏（核验 `DC <= 75 / <= 55`、60+ FPS 与地下室明暗对比度）。

## 评价（SWOT）
- **S（优势）**：100% 立足 `v0.3.2.0` 实拍图、遥测与现网源码真因（锁定 `BoxGeometry` 粉色血板、32-DC 铁梯、54 散件 SceneKit 与 12+ 点光源），每项轻 3A 视觉精修均绑死 DC/显存回退路径，做到画质跃升与 DrawCall 砍半同步落地。
- **W（不足）**：① `hero_linchuan.glb` 与 `npc_chenjie.glb` 尚待中台今晚出终模，`Socket_Cape`/`Socket_Hand_R` 需实模接入后微调 ±2cm；② `SyntySceneKitMount` 按区块合并静态几何后，若未来需编辑器单件拖动须在 `?editor=1` 保留未合批分支。
- **O（可复用机会）**：残阳废土光影配方、池化 `<= 4` 暖笼灯、1-DC 风摆枯草与三端 60+ FPS 自适应画质卡可直接平移至村外白河谷地及后续 719 基地外围关卡。
- **T（风险与建议）**：① 地下室压暗氛围须经 QA 实拍核对平均亮度 `Luma ∈ [0.22, 0.48]` 防暗部死黑；② 合并静态场景网格时严禁将 `B01~B05` 可消隐屋顶与 `CAMERA_DITHER` 铁梯误合并，避免破坏遮挡透明机制。
