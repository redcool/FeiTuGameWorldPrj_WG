# 《废土中的正义》（`FeiTuGameWorld`）钢骨村与村外荒野：正式见玩家级视效、光影材质与引擎渲染实战调优规格书

> **文档编号**：`ART-GW-PROD-001` · **对应工单**：`T-GW-20261213-007`（决策 #63 Stage 1 · 美术/TA 线）  
> **编制角色**：`Art_FeiTuGameWorld` · **交付日期**：2026-12-13  
> **直供受众**：`Dev_FeiTuGameWorld`（Stage 2 接线 `FTEngine v0.2.5.0~v0.3.1.0`）、`QA_FeiTuGameWorld`（像素级实拍终验）、`PM_Ops_FeiTuGameWorld`（验收与跨层转报）  
> **实盘基线**：
> - 现网画面诊断：`GW v0.2.7.0`（`tmp/qa-v0270-r1/` 实拍目检：室内外亮度/翻滚/持刀/HUD 已清零，但**地表仍为平坦素色板、B02/B01 墙面缺 `BoxDecal` 脏污与凹凸、5× 望远镜下天空偏青蓝过饱和且远处 3 人仍为方块剪影、右下 `线·外出通道` 大号 3D SDF 字透出望远镜暗角**）
> - 引擎真源：`FTEngine v0.2.5.0`（`ThreePostProcessComposer` / `SimpleBloomPass` / `ToneMapping` / `ThreeTerrainAndWaterAdapter` / `FoliageWindAndGrassSystem` / `BoxCloudShadowPass` / `BoxDecal` / `BoxScanVolume` / `DeclarativeVfxSixCore` / `SdfTextRenderer`）+ 即将合入的 `v0.2.6~v0.3.1`（`TrailRenderer` / `Hitstop`）
> - 资产真源：`SharedAssets/CATALOG.md`（实盘 **266** 条目，含 `textures-ktx2/` 全部 LUT / 64 帧海面 / 16 槽地形 / 4 核 VFX 与 21 件 `forma/` 水密件，**零虚构资产名**）

---

## 总则：正式见玩家级「四大红线」

1. **严守「进入室内不压暗」**：任何后效/LUT/云影/AO 叠加后，`B01~B05` 室内保持 `sun=1.45 / hemi=0.88`、`interiorMinAmbientFloor >= 0.26`、`BoxCloudShadow` 对室内严格返回 `1.0`，画面中灰均值降幅 `≤ 10%`。
2. **严守 60 / 30 / 10 写实废土调性**：拒绝塑料高饱和、拒绝热带青蓝天空、拒绝硬件 `THREE.AdditiveBlending`（防 iOS WebGL 混色异常，统一 `resolveSafeBlendingMode` / 片元显式求和）。
3. **严守显存与纹理槽上限**：Forward PBR 严格 `activeTextureUnits <= 16`（Post / Water / Box 独立 Pass 重绑定不挤占 Forward）；全部 RT（Scene / 4 级 Dual-Kawase Bloom / LUT）预分配零重建，`Low↔Ultra` 与 `DRS 1.0↔0.75` 四轮切档 `rtRebuildCount === 0`、显存净增 **`+0/+0`**；钢骨村稳态 `DC ≤ 125`（硬上限 `160`）。
4. **双模式同源兜底**：`SharedAssets` 与 `--no-commercial` 洁净模式共享同一色板、构图比例、光照曲线与程序化回退贴图，严格零 404。

---

## 一、村内到村外「视觉情绪递进与视线构图」方案

### 1.1 四段式空间视觉情绪弧线（从宁静家园到铁血断桥）

| 动线区段 | 视觉情绪关键词 | 主色调与大气（60/30/10） | 实盘 `SharedAssets` 构图锚点（全部核自 `CATALOG.md`） | 现网待拔除“原型感”瑕疵 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 钢骨村广场与主街**<br>（`0,0` 入口/主街/广场） | **清晨灰金 · 肃杀而有烟火气** | 基底：枯沙 `#8A7154` + 灰金晨雾 `#BFC3C0`（`FogExp2 0.0052`）<br>结构：混凝土 `#929088` / 军工橄榄 `#465243` / 锈铁 `#6B4735`<br>锚点：林川红披风 `#B62822` + 篝火余烬 `#F29B44` | 广场：`forma/steelbone_wind_vane`（风标，3.55m 制高点）+ `forma/steelbone_bread_oven`（烤饼炉烟火气）+ `synty-apocalypse/SM_Prop_FirePit_01` + `SM_Prop_Sandbag_Wall_01` + `SM_Prop_Flag_Straight_01`（褪色枯红警示条，禁提前挂 719 红旗）；<br>北坡 17 座石坟：`SM_Env_Tree_Dead_01`（6 棵枯树剪影）+ `SM_Prop_GraveStick_01`；<br>村缘围合：`SM_Prop_Wall_Quarantine_Gate_01` + `SM_Prop_Wall_Quarantine_BarbedWire_01` + `SM_Prop_Barricade_Wired_01` | 拔除平坦素色地面（换真 4-Splat 地形）；广场与墙脚补 `BoxDecal` 泥渍/车辙与 `SM_Prop_Rubble_Concrete_01` 破除直线硬接缝 |
| **2. `B01~B05` 可进室内**<br>（棚屋/修械/废品/诊所/哨塔） | **暖灯庇护 · 清晰有层次、绝不暗窟** | 维持室外亮度级，靠 **暖笼灯 `#F5C78E` vs 窗外冷晨光 `#B9CAD9`** 拉开冷暖层次；`B02` 局部点缀 `#38BDF8` 诊断微光、`B04` 局部点缀 `#67B26F` 药柜灯 | `B01`：`forma/bunker03_blast_door` + `forma/loot_crate_high_entropy` + `SM_Prop_Shelf_01_Combined` + `SM_Prop_Desk_01` + `SM_Prop_Sign_SafeHouse_01`；<br>`B02`：`SM_Prop_Workbench_01` + `SM_Prop_WorkShelf_01` + `SM_Prop_ToolBox_01` + `synty-mech/SM_Prop_ChargingCables_02` + `SM_Prop_Sign_Repairs_01`（严禁提前放东风-07）；<br>`B03`：`SM_Prop_BarrelStack_01.lod1` + `SM_Prop_Dumpster_01` + `SM_Prop_Tire_Pile_01`；<br>`B04`：`forma/steelbone_herb_rack` + `SM_Prop_Medical_Shelf_01` + `SM_Prop_Medical_IVStand_01` + `SM_Prop_Bed_Hospital_01`；<br>`B05`：`forma/steelbone_watchtower` + `forma/steelbone_warning_gong` + `forma/steelbone_scope_tripod` | 拔除 `06_gate3_b02_backwall_bright.png` 素灰光板墙/地：室内地板贴 `oil_stain`/`scorch` `BoxDecal`，暖笼灯光锥改柔和琥珀微光（`opacity <= 0.16`）+ 灯丝点亮 `SimpleBloom` |
| **3. 废墟公路与青岩西**<br>（`1,0` / `2,0` 村外推进） | **苍凉荒原 · 低角斜阳与危机预警** | 雾色转向暖锈灰 `#A89C8C`（`density 0.0065`）；沥青 `#36393D` 配焦土路肩 `#6E5B45`；L3 警示爆桶 `#B8362A` 为战术锚点 | L1 天际线：`forma/high_voltage_pylon_broken`（替换旧黑方柱！）+ `SM_Bld_AutoRepair_01.lod1` + `SM_Bld_Shop_Medium_01.lod1` + `SM_Bld_Warehouse_Concrete_01.lod1`；<br>L2/L3 街景：`SM_Prop_Car_Wrecked_01.lod1` + `SM_Prop_Car_Wrecked_SUV_01.lod1` + `SM_Prop_Shipping_Container_01.lod1` + `SM_Prop_Road_Barrier_01` + `SM_Prop_Barrel_Warning_01`；<br>天启敌兵：`forma/mk4_wheeled_defender` + `forma/rusted_scout_drone` + `forma/monitoring_drone_searchlight` | 修正 `08` 截图 5× 望远镜下天空过蓝过饱和问题（调低 `Sky1` 天顶饱和度，向灰蓝 `#7D95A3` 收敛）；将 `91m` 处张远三人方块盒替换为真实人形低模剪影（`SM_Chr_Soldier/Wanderer/Waitress.lod2`） |
| **4. 白河浅滩与断桥前哨**<br>（`2,1` 高潮 Boss 战） | **酸雾冷钢 · 铁血决战强对比** | 酸绿河雾 `#7C8E83`（`density 0.0085`）；断桥混凝土 `#8F8A80`；河水浊青 `#2E4742`；锚点：轻机枪猎头红目 `#FF281E` / `<30%` 惨白 `#F8FAFC` + 杆系红披风 `#B62822` | 核心 Boss：`forma/lmg_hunter_quadruped`（四足蜘蛛品字三目 + 7 轴轻机枪 + 红披风正典红线）+ 援军 `forma/en_heavy_mg_hound`；<br>掩体与地标：`SM_Prop_Barricade_Concrete_01` + `SM_Prop_Shipping_Container_01.lod1` + `SM_Prop_Barrel_Warning_01` + `forma/high_voltage_pylon_broken` 远景残塔 | 桥面下压补齐白河真水面（Gerstner + 64 帧海面），桥面压贴 `scorch` 弹坑焦痕与断桥残筋，强化红激光预瞄线穿雾锐利度 |

### 1.2 视线构图三原则（开场第一帧即达「见玩家」质感）
- **开场三层纵深**：前景（林川红披风背影 + 左侧篝火暖光微尘）→ 中景（`B01` 暗钢防爆门 + 左侧周村长 + 沙袋掩体 + 门口右侧风标/烤饼炉）→ 远景（北坡 17 石坟与枯树剪影 + 低饱和灰金天空与 1-Tap 3D 远景云），**禁止出现裸露大面积纯色单调平面**。
- **天空色彩校准（修正 `08` 截图青蓝过饱和）**：`Sky1` 晨景天顶色由偏青蓝校准为 **低饱和废土灰蓝 `rgb(0.46, 0.56, 0.62)`**、地平线灰金 **`rgb(0.76, 0.74, 0.68)`**，确保 5× 望远镜放大天空时依然沉稳苍凉。
- **建筑与地坪咬合**：所有建筑外墙脚下加 `0.28m` 高深灰防潮踢脚带（`#5B5852`，入静物合批 0 DC）+ 局部 `BoxDecal` 泥垢，消除墙与地面 90° 硬切割的“贴纸浮空感”。

---

## 二、真 GPU 后效与材质全链调参表（直供 `Dev` 接线 `FTEngine v0.2.5.0~v0.3.1.0`）

### 2.1 `ThreePostProcessComposer`：双舞台 `SimpleBloom` + `256×16` LUT + `GTTone`

> **实盘资源路径（均已存在 `SharedAssets/textures-ktx2/luts/`，无损 0-Mip `VK_FORMAT_R8G8B8A8_SRGB`）**：
> - 钢骨村清晨：`/shared-assets/textures-ktx2/luts/lut_steelbone_morning_256x16.ktx2`（14.2 KB）
> - 村外公路/黄昏战斗：`/shared-assets/textures-ktx2/luts/lut_wasteland_dusk_battle_256x16.ktx2`（14.0 KB）
> - 白河断桥/浅滩：`/shared-assets/textures-ktx2/luts/lut_baihe_acid_mist_256x16.ktx2`（14.3 KB）
> - 兜底/无商资：`resolveColorGradingLutResource` 内置恒等/解析色调兜底（零 404）。

| 参数名（直对 `ThreePostProcessComposer` / `SimpleBloomPass` / `ToneMapping`） | **舞台 A：钢骨村清晨**（村内室外 + `B01~B05` 室内） | **舞台 B：村外黄昏/废墟公路**（`1,0` / `2,0`） | **舞台 C：白河断桥酸雾**（`2,1`） | 防翻车硬约束 |
| :--- | :---: | :---: | :---: | :--- |
| `toneMappingOperator` | **`gt_tone`** | **`gt_tone`** | **`gt_tone`** | Uchimura 2017，暗部舒展不闷黑、高光不发橘 |
| `uExposure` | **`1.06`**（室内同步 `1.06`） | **`1.09`** | **`1.05`** | 进屋绝不降曝光 |
| `uInteriorFloor`（`interiorMinAmbientFloor`） | **`0.26`**（室内启用，室外 `0.0`） | `0.0`（室内 POI `0.26`） | `0.0` | 与 `EnvironmentProbeVolume` 联动锁死室内暗部下限 |
| `uWarmthTint` | **`[1.02, 1.00, 0.96]`** | **`[1.08, 0.97, 0.89]`** | **`[0.95, 1.03, 0.99]`** | 仅微调色温，禁用重手染色 |
| `lutPresetId` / `uLutIntensity` | `steelbone_morning` / **`0.82`** | `wasteland_dusk_battle` / **`0.88`** | `baihe_acid_mist` / **`0.86`** | 跨区 `0.45s` 平滑插值；锁定 `CLAMP_TO_EDGE + LINEAR + AF=1` |
| `SimpleBloom` `uThreshold` | **`1.20`**（对齐 `STEELBONE_MORNING`） | **`1.08`**（较引擎默认 `1.05` 微抬防沙地泛白） | **`1.12`** | **高阈值防烧白**：仅点亮 `emissive > 1.3` 暖笼灯丝/箱锁/敌红目/刀锋芯 |
| `SimpleBloom` `uSoftKnee` | **`0.35`** | **`0.42`** | **`0.38`** | 柔和过渡，避免亮边生硬跳变 |
| `SimpleBloom` `uBloomIntensity` | **`0.24`**（`reducedMotion` 自动 `×0.5`） | **`0.36`** | **`0.32`** | 严禁高于 `0.45` 导致画面发雾 |
| `SimpleBloom` `uBloomClamp` | **`3.5`** | **`3.5`** | **`3.5`** | 防止极亮点（爆炸/激光）污染全屏 |
| `SimpleBloom` 混合模式 & 级数 | **`THREE.NoBlending`（片元显式 `col + bloom * intensity`）**；`Low=0 / Med=3 / High&Ultra=4` | 同左 | 同左 | **严禁硬件 `THREE.AdditiveBlending`**；每级强制 `ftClampDrsUvWithBounds` 防 `390×844×0.75=292×633` 右底黑边 |
| `uGtaoActive` / `uDofBlurStrength` | `High/Ultra: 1.0`（`Low/Med: 0.0`） / **`0.0`（默认强关）** | 同左 | 同左（仅望远镜外缘可选 `0.18`） | 动作战斗全程禁用全局 DOF 防读招模糊 |

### 2.2 真高度起伏/弹坑地形 + 白河浅滩水体参数（直对 `ThreeTerrainAndWaterAdapter`）

1. **钢骨村及村外 4-Splat 地形资产对齐**（实盘路径 `/shared-assets/textures-ktx2/terrain/wasteland_steelbone/`，低功耗 8 图仅 **`2.03 MB`** VRAM，全 PBR 16 图 **`4.69 MB`**）：
   - **4 通道语义分层（严格匹配 `terrain-splat-manifest.json`）**：
     - `slice 0`（`R` `dust_road` 废土压实土路，`rough 0.88`）：钢骨村主街、广场、`B01~B05` 门前连通道；
     - `slice 1`（`G` `ash_gravel` 废土灰烬沙砾，`rough 0.91`）：公路路肩、废墟墙脚、弹坑周边；
     - `slice 2`（`B` `dry_grass` 荒原枯黄草皮，`rough 0.94`）：村外荒原坡地、北坡 17 座石坟斜坡；
     - `slice 3`（`A` `scorched_rock` 焦岩碎石基岩，`rough 0.82`）：陡坡裸岩、白河岸壁、爆炸焦坑底部。
   - **地形高度起伏硬约束（防破坏钢骨村建筑贴地！）**：
     - **钢骨村建筑核心平坪**（`x ∈ [14, 90], z ∈ [15, 84]`）：高度严格压平至 **`y = 0.00m`**（零抬升零悬空）；
     - **村北石坟缓坡**（`z ∈ [85, 96]`）：柔和抬升 `+0.45m ~ +1.15m` 托出 17 座石坟仪式感；
     - **村外荒原与公路两侧**（`1,0` / `2,0` 路基外）：低频起伏 `-0.45m ~ +1.80m`（公路路面保持 `y = 0.00m` 与车辆/爆桶零穿地）；
     - **弹坑实时凹陷（`DeformableHeightField`）**：L3 油桶引爆或重炮轰击写入半径 `2.2~3.2m`、深度 **`-0.28m ~ -0.45m`** 焦坑，边缘微隆 `+0.08m` 并自动叠加 `scorched_rock` 权重与 `BoxDecal(scorch)`。
   - **材质滤波与纹理槽守恒**：`anisotropy = 4`（Med）/ `8`（High），仅限 3D 地表；`TERRAIN_AND_WATER_TEXTURE_UNITS.TOTAL = 4`，与 Forward 其余槽位严格满足 `<= 16`。
2. **白河浅滩与断桥下真水体参数**（对接 `ThreeTerrainAndWaterAdapter` + `SharedAssets/textures-ktx2/ocean/`）：
   - **64 帧 JONSWAP 序列资产路径**：
     - 移动/SteamDeck：`/shared-assets/textures-ktx2/ocean/ocean_jonswap_64f_128_astc8x8.ktx2`（`0.336 MiB` VRAM，64 层 `Texture2DArray`）；
     - PC 高配：`/shared-assets/textures-ktx2/ocean/ocean_jonswap_64f_256_astc6x6.ktx2`（`2.447 MiB` VRAM）；
     - 双倍非整数叠浪：`1.0×` 主浪 + `0.37×` 旋转 `37°` 交叉副浪，零 5km 棋盘重复。
   - **白河废土酸雾水色与涉水参数（覆盖过蓝海面，对齐废土浑浊浅滩）**：
     - `uShallowColor`：**`#4A5E56`**（浅滩浊青绿，线性 `[0.068, 0.112, 0.094]`）；
     - `uDeepColor`：**`#1E2D2C`**（深水冷墨绿，线性 `[0.013, 0.027, 0.025]`）；
     - `uSkyReflectColor`：**`#8FA39B`**（酸雾天光反射，绝不用亮天蓝）；
     - `uOpacity`：**`0.88`**，岸边白沫带受 `bankDist ∈ [0.02, 0.16]` 调制为微黄灰沫 **`#C8D1CC`**（避免纯白度假海滩感）；
     - **岸边湿润带**：水面以上 `+0.00m ~ +0.42m` 地形自动触发湿润调制（`albedo × 0.62`, `roughness → 0.22`），无缝咬合河岸；
     - **涉水交互**：直连 `LocalInteractiveField2D`（`256×256` 滚动场），主角/猎犬/轻机枪猎头涉过浅滩时激起扩散同心波纹与 `WaterSplashSystem` 碎水花（`NormalBlending` 浊灰白花，非霓虹白块）。

### 2.3 植被风动、短毛与 Box 家族实战参数表

| 模块（`FTEngine` 实盘路径） | 精确落点与推荐调参 | 严防穿帮硬约束 |
| :--- | :--- | :--- |
| **`FoliageWindAndGrassSystem`**<br>草浪 + 全员踩草 + 枯树风 | 村外公路荒草与北坡草丛：`windDir=[0.85, 0.52]`、`windStrength=0.55`（白河 `0.78`）、`waveFrequency=0.18`，草尖色 `#8C7E52` / 根部暗土 `#4D4535`（禁亮翠绿！）；<br>北坡 6 棵 `SM_Env_Tree_Dead_01` 开启 **`deadTreeMode: true`**（自动清零 `G` 叶片高频抖动，仅留 `B/A` 低频干枝微颤）；<br>村内土路广场保持极稀疏墙角草簇（不遮挡翻滚落脚与锁敌环）。 | 踩草直读 `LocalInteractiveField2D`（`SpringDecay`），主角+13 村民+怪群同源回弹；`±100m` 原点漂移误差 `0.000000m` |
| **`BoxCloudShadowPass`**<br>全局 1-Tap 动态云影 | `cloudScale=0.024`、`windSpeed=[1.4, 0.9]`、`coverage=0.48`、`darkness=0.28`（轻柔慢移打破大地面单调，切忌过黑 `>0.4`）；<br>**必须注册 `B01~B05` 全部 5 栋 `interiorVolumes`**。 | 室内 `isInterior=1.0` 时严格返回 `1.0`，**室内地板与墙体严禁出现移动云影黑斑** |
| **`BoxDecal`**<br>延迟投影贴花（`_BoxUpClip`） | 环形池上限 `64`（0 GC）；`uBoxUpClip.w = 0.38`（严格裁掉垂直墙面，0 拉丝）；<br>静态布景预置：`B02` 车床下 `oil_stain`（`opacity 0.55`）、村道/公路轮胎泥辙、断桥 `scorch` 焦痕（`opacity 0.72`）；<br>战斗动态：爆桶/重劈写入 `scorch`，命中渗出暗褐机油/微暗血渍 `blood`（`#4A1816`, `opacity 0.60`）。 | 严禁未开 `_BoxUpClip` 导致贴花拉丝爬上 `B01~B05` 承重柱或断桥护栏 |
| **`BoxScanVolume`**<br>废土探测脉冲扫描 | 触发点：`B05` 望远镜开镜标定 / 按 `[V]` 周边废土搜刮脉冲；`ringColorHex='#38BDF8'`（副色 `#22D3EE`）、`ringWidth=2.0m`、`maxRadius=32m`、`expansionSpeed=22m/s`、`gridSpacing=2.5m`、**`gridAlpha=0.20`（硬上限 `≤ 0.28`）**；配套 `/shared-assets/textures-ktx2/vfx/vfx_scan_hex_ring_256.ktx2`。 | 严格接入 `warFogVisibilityResolver`，未探索/遮挡区严禁透视泄密；扫描环高光控制在 `1.35` 内（轻点亮 Bloom 不刺眼） |
| **`ShellFurRenderer`**<br>短毛壳体（极克制使用） | 废土工业题材严禁滥用！仅限未来变异鼠/流浪犬或主角披风领口小饰边：`High/Med` 封顶 **`4` 层**、`Low` 自动退化 `CharlieD` 哑光绒毛（0 壳体）。 | 严禁给机械探测犬/轻机枪猎头套短毛 |

---

## 三、动作战斗「刀光 + 打击感 + 受击反馈」视效配方

### 3.1 `FTEngine/rendering/vfx/TrailRenderer` 主角砍刀拖尾规格

> **衔接说明**：面向 `FTEngine v0.2.6~v0.3.1` 即将交付的 `TrailRenderer`（若 Stage 2 接线时该模块尚未合入，先以现有预分配 6 槽双锚点动态带状 `BufferGeometry` 池严格按相同参数兜底，零阻塞 Dev）。

| 参数维度 | **轻斩 1~2 段（`J`）** | **重劈（`K`）** | 美术与安全红线 |
| :--- | :--- | :--- | :--- |
| **采样双锚点** | 砍刀 `Socket_Hand_R` 刃根 `offset(0, 0.14, 0)` → 刃尖 `offset(0, 0.88, 0)` | 同左（刃尖微外延至 `0.96m` 增强重劈张力） | 必须挂在武器实模两端随动作走，告别旧版水平贴地圆环 |
| **带状色阶（头 → 腹 → 尾）** | 刃锋冷钢白 **`#E6EDF2`**（`emissive 1.32`）→ 刃腹冷铁灰 **`#8A9BA8`** → 外缘微锈橙 **`#C96D2E`**（尾部迅速淡透） | 炽热锋芯 **`#FFF3D6`**（`emissive 1.48`）→ 熔铁橙 **`#EA580C`** → 暗锈红 **`#8F261A`** | **0 过曝**：最高线性亮度锁死 `≤ 1.50`（仅轻触 `SimpleBloom 1.20` 产生 2~4px 锐利光晕，绝不变成荧光激光剑！） |
| **宽度衰减 & 寿命** | `lifetime = 0.14s`；宽随年龄按 `(1 - t)^1.6` 尖锐收尾；最大段数 `14`（帧间 Catmull-Rom 2 子步防低帧折角） | `lifetime = 0.21s`；宽按 `(1 - t)^1.3` 收尾；最大段数 `18` | 严禁残留拖尾跨翻滚/收刀（进入 `ROLL`/`IDLE` 时 `0.04s` 快速淡隐截断） |
| **混合模式（移动端安全）** | **`NormalBlending` 预乘发光（`premultipliedAlpha` / 片元 `rgb * emissiveBoost, alpha`）** | 同左（配合 `vfx_dissolve_rust_noise_256.ktx2` 尾部微撕裂溶解） | **禁用硬件 `THREE.AdditiveBlending`**，规避 iOS WebGL 混色发白发脏 |

### 3.2 `Hitstop` 顿帧 + `SharedVfxPool` 6 核打击感联动表

| 战斗事件 | `Hitstop` 顿帧时长 | 镜头微震 `trauma`（`reducedMotion ×0.2`） | `SharedVfxPool` + `DeclarativeVfxSixCore` 精确配方（实盘 KTX2 路径） | 材质闪白与死亡清零红线 |
| :--- | :---: | :---: | :--- | :--- |
| **轻斩命中（破甲）** | **`32ms`**（仅冻结受击者+攻击动作播放，相机与粒子不冻！） | `0.20` | `14~18` 颗细针拉伸火星（`vfx_spark_radial_mask_128.ktx2`，芯 `#FFF6D6` + 锈橙 `#F59E0B`，`NormalBlending` 软核无方块）+ 1 团低饱和击中微尘 | 受击者 `uHitFlash = 0.72`（`0.10s` 指数衰减归 `0`），独立材质实例不串闪 |
| **重劈命中 / 部位弱点** | **`52ms`** | `0.36` | `24~28` 颗火星 + `vfx_smoke_flipbook_4x4_512.ktx2`（4×4 尘爆，启用 `soft_particle_fade` `softDepthRange=0.40` 防插地硬线）+ 1 圈池化暗橙渐变冲击环（非纯黄饼） | `uHitFlash = 0.85`（`0.12s` 衰减）+ 地面补 1 枚 `BoxDecal(scorch)` |
| **0 伤装甲弹开（`VFX-DEFLECT-0`）** | **`18ms`**（短促闷顿） | `0.06` | **强制走 `resolveVfxSixCoreMaterialPolicy('VFX-DEFLECT-0')`**：`10~12` 颗冷铁白/灰碎片（`#E2E8F0` / `#94A3B8`）沿法线 `±55°` 高速斜飞，**严禁橙红火球、严禁 Additive、严禁溶解自发光** | 敌体不触发全白受击闪（仅局部冷灰跳弹），配合 3D SDF 飘字 `0 装甲弹开` |
| **敌人阵亡 / 爆桶清怪** | **`65ms`**（Boss 终结 `90ms`） | `0.42`（Boss `0.58`） | `vfx_smoke_flipbook_4x4_512.ktx2` 浓烟 + `vfx_dissolve_rust_noise_256.ktx2` 锈蚀焦黑溶解边沿（`#D97706` 暗橙微边） | **绝对铁律**：死亡首帧强制 **`uHitFlash = 0.0`**，杜绝倒地全白发亮（`SP-24` 同期防回归） |
| **前肩翻滚 / 高台落地** | `0ms` | 落地 `0.10~0.20` | 复用 48 槽软尘池（`vfx_smoke_flipbook_4x4_512.ktx2` 灰沙 `#9E927E`，`soft_particle_fade`），起滚/落地贴地扬尘 | 翻滚收势 `t >= 0.86` 零滑步，扬尘不遮主角脚底 |

---

## 四、双视口 UI 与 3D SDF 文字「正式见玩家」防瑕疵清单与像素验收红线

### 4.1 针对 `v0.2.7.0` 实拍图揪出的 3 项必须清零的 UI / SDF 细节瑕疵
1. **`08` 截图望远镜左下角透出 `线 · 外 出 通 道` 巨型 3D SDF 路牌**：开启望远镜（`#game-root.optics-active`）时，除了隐藏 2D HUD，**渲染层必须将 3D 世界空间路牌 SDF 组设为近距剔除（`dist < 18m` 隐藏或望远镜态仅渲染标定目标贴标）**，杜绝巨字穿透望远镜遮罩暗角！
2. **`11` 截图 B01 正面右侧 `03 号掩体 · 安全` 3D SDF 悬空偏置 + 左侧旧模糊 Canvas 门牌并存**：**统一废除旧 Canvas 位图门牌**，每栋建筑（`B01~B05`）仅保留 **1 块居中挂载在门楣正上方暗钢底板上的 3D SDF 喷漆钢牌**（`z` 沿墙法线外偏 `+0.04m` 零 Z-fighting），文案简洁为 `B01 周村长棚屋` / `B02 旧车床修械棚` / `B03 废品零件库` / `B04 村医棚` / `B05 东村口哨塔`，字色旧漆暖白 `#E6DFCE` + 描边 `1.0px` 深炭 `#141618`。
3. **2D DOM vs 3D SDF 不可越界分工**：
   - **2D DOM（`1.0×` 原生 CSS，完全免疫 `DRS 0.75×` 缩放）**：血精条、高熵合金卡、180° 军用罗盘、任务胶囊、13 村民头顶名牌与 `?`/`!`（`world-overhead-ui`，`runtimeDomAllocations === 0`）、底部交互胶囊 `[E]`、手机竖屏摇杆 + 5 键触控簇、望远镜 SVG 镜筒与读数框；
   - **3D SDF（`ui/SdfTextRenderer.js`，单张 `512×512 R8` `256 KB` 1 DC）**：建筑喷漆钢牌、广场指路桩、战斗 3D 伤害飘字（普通 `#F2EDE2` / 暴击 `#F2AE4B` / 0 伤弹开 `#CBD5E1`，描边 `1.8px` `#111315`，线性亮度 `≤ 1.0` 禁触发 Bloom，`dist > 38m` 淡出，`pxWidth = clamp(fwidth(dist), 0.001, 0.25)` + `frameStamp` 活跃帧 LRU 防闪字）。

### 4.2 致 `QA_FeiTuGameWorld` 的 8 组「像素级验收红线」

| 编号 | 验收场景与视口 | 像素级硬指标 / 自动化判定红线 |
| :---: | :--- | :--- |
| **PX-01** | **钢骨村开场第一帧**（`1280×800`） | 地表呈 4-Splat 纹理颗粒与阴影层次（非纯色灰板）；天顶无高饱和热带蓝（HSV 饱和度 `S ≤ 32%`）；`B01` 门楣仅 1 块居中锐利 3D SDF 钢牌、无旧糊牌重叠/偏移 |
| **PX-02** | **进屋不压暗 + 云影零穿透**（`B01`/`B02` 室内 `1280×800`） | 保持 `sun=1.45, hemi=0.88, interiorFloor=0.26`；室内中灰均值相对室外降幅 `≤ 10%`；地板与墙体 `BoxCloudShadow` 因子严格 `=== 1.0`（无云影黑斑）；地板 `oil_stain` 贴花在承重柱/墙面 `0` 拉丝 |
| **PX-03** | **双舞台 `SimpleBloom` 防烧白 + 零硬件加色** | `ThreePostProcessComposer` `usesHardwareAdditiveBlend === false`；钢骨村天空/混凝土墙面 Bloom 溢出像素占比 `= 0%`，仅暖笼灯丝/箱锁/敌红目/刀锋有 `2~5px` 克制光晕；4 轮切档 `rtRebuildCount === 0` |
| **PX-04** | **`390×844` 竖屏 `DRS 0.75×` 零黑边 & 零压字** | 画布渲染 `292×633` 铺满视口，**右/底侧 `4px` 内无黑条或溢光带**；顶栏血精条底 ↔ 任务条顶留白 `≥ 6px`，任务条底 ↔ 180° 罗盘顶留白 `≥ 6px`；DOM 文字锁 `1.0×` CSS 锐利，右下 5 键热区均 `≥ 44×44px` |
| **PX-05** | **`B05` `5.0×` 望远镜远眺 `91m`**（`1280×800` & `390×844`） | 望远镜暗角内 **0 块近景 3D SDF 巨字透出**；`91m` 处张远 3 人为真实人形低模轮廓（非方块盒）且清晰无过曝/无雾吞；竖屏读数框底 ↔ 控制栏顶间距 `≥ 24px` |
| **PX-06** | **白河浅滩真水体 + 弹坑地形**（`2,1` `1280×800`） | 河面呈浑浊酸绿（`#4A5E56 → #1E2D2C`）配 64 帧动态波浪与岸边湿润带；主角/Boss 涉水激起同心波纹且双脚零穿桥面；引爆 L3 油桶形成真实凹陷焦坑 + `BoxDecal` 焦痕 |
| **PX-07** | **近战刀光 `TrailRenderer` + `Hitstop` + 死亡归零** | 轻斩呈冷钢白带微锈橙边弯月拖尾、重劈呈熔铁橙拖尾，零荧光过曝、零水平贴地圆环；命中触发 `32~52ms` 顿帧 + 软核拉伸火花；0 伤跳弹纯冷铁灰无火球；敌阵亡首帧 `uHitFlash === 0` 非全白 |
| **PX-08** | **3D SDF 文字 `2m / 30m / 70°` 恒定描边 + 显存红线** | 同一 `B01` 喷漆牌在 `2m`、`30m` 与 `70°` 大掠射角实拍均锐利不糊黑、不断裂；双模式 × 4 轮冒烟 `geometries / textures` 增量 **`+0 / +0`**，Forward `activeTextureUnits <= 16`，钢骨村 `DC ≤ 125` |

---

## 五、极精简中台 `AssetDev` 资产缺口清单（绝不卡死 `Dev` · 全附本地兜底）

> **跨层红线**：须经 `PM_Ops_FeiTuGameWorld` 审定后转报中台 `PM_Ops`，严禁直派中台；以下 3 项均有 100% 本地兜底方案，**绝不阻塞 Stage 2 开发**：

| 优先级 | 缺口资产 | 建议入库路径 | 本地即时兜底方案（Stage 2 零阻塞） |
| :---: | :--- | :--- | :--- |
| **P1** | **通用废土 `BoxDecal` 4 宫格贴花图集**（弹孔 / 爆炸焦痕 / 机油污渍 / 暗褐血迹，1 张 `512×512 ASTC 6×6`） | `SharedAssets/textures-ktx2/vfx/vfx_box_decal_atlas_512.ktx2` | 启动期由 `OffscreenCanvas` 确定性程序化生成 4 宫格 `512×512` 软边贴花图集（`< 1MB`、0 外部依赖） |
| **P1** | **低面数废土荒草丛单簇 GLB**（3 交叉弯片 + 顶点色根暗尖亮，`< 120 tris`，共享 `apoc01`） | `SharedAssets/glb/forma/wasteland_dry_grass_tuft.glb` | 复用 `FTEngine/rendering/foliage/ProceduralFoliageScatterer.js` 内置交叉三片弯曲草簇几何体 |
| **P2** | **室内暖笼灯具精修水密件**（铁丝护笼 + 暖白灯丝独立子网格，`≤ 180 tris`） | `SharedAssets/glb/forma/steelbone_cage_lamp.glb` | 沿用现有 `SteelboneVillageBuilder.js` 程序化笼灯支架 + 提亮灯丝 `emissive=1.45` 点亮 `SimpleBloom` |

---

## 六、精简 SWOT（动作版艺术/TA 视角）

- **S（优势）**：100% 锚定 `GW v0.2.7.0` 实拍图真瑕疵（素色平地、B02 素墙、望远镜透巨字与青蓝天空、方块 3 人剪影）与 `FTEngine v0.2.5.0` + `SharedAssets` 266 条目真实资产路径，全部参数精确到 Uniform 名、Hex、KTX2 路径与 8 组像素红线，Dev 拿来即接。
- **W（写实短板）**：`FTEngine` `TrailRenderer` 与 `Hitstop` 尚在 `v0.2.6~v0.3.1` 演进在途，本规格对其给出的接口字段为契约级建议，Stage 2 接线时须与中台实发签名做一次薄适配；同时 `lut_steelbone_morning` 与 `GTTone` 叠加后的精确饱和度仍需首次真 WebGL2 帧缓冲实拍微调 `±0.05` `uLutIntensity`。
- **O（机会）**：`SharedAssets/textures-ktx2/` 下 4 套 LUT、64 帧 JONSWAP 海面、16 槽钢骨村 4-Splat 地形与 4 张 6 核 VFX 贴图均已就位，本次 Stage 2 一次接线即可把钢骨村与白河断桥从“干净低模原型”直接推升至“正式见玩家级”商业初见观感。
- **T（风险）**：多套后效与地形/水体/贴花同时打开时，若忽略 Forward `16` 槽分账或未将 `BoxDecal` / `BoxCloudShadow` / `3D SDF` 接入 `±100m` 原点漂移与望远镜遮罩剔除，极易出现室内云影漏光、墙面贴花拉丝或移动端 `DRS 0.75×` 边角黑线，须严格执行 §4.2 `PX-01~PX-08` 实拍门禁。
