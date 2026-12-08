# 《废土中的正义》（`FeiTuGameWorld`）MVP 视觉、光照、UI 与特效打磨规格清单

> **文档编号**：`ART-GW-MVP-001` · **对应工单**：`T-GW-20261208-004`（决策 #30）  
> **编制角色**：`Art_FeiTuGameWorld`（废土中的正义·艺术）  
> **交付日期**：2026-12-08  
> **执行受众**：`Dev_FeiTuGameWorld`（直落 `v0.2.1.0` → `v0.2.3.0`）、`PM_Ops_FeiTuGameWorld`（验收与转报中台）、`QA_FeiTuGameWorld`（连续截屏视觉复测）  
> **上位依据**：
> - 中台视觉圣经：`../../../SimpleFileBrain/ArtDirection/废土宇宙视觉风格与低模质感总规范.md`、`废土机甲与轻量风格Shader_VFX配方.md`、`跨端废土UI与2D视觉规范.md`
> - 标杆与架构：`../../../SimpleFileBrain/GameDesign/钢骨村_GameWorld与RPG共用目标场景H3标杆视频提示词与迭代蓝图.md`、`../../../SimpleFileBrain/EngineDev/FT通用Prefab预制体构件规范.md`
> - 实机诊断真源：`../QA/连续截屏全维度体检报告-v0200.md`（19 张高清实机截图全量目检 + 现网 `src/` 源码核查）
> - 公共资产库：`../../../SharedAssets/CATALOG.md`（204 条目实盘核对）

---

## 总纲与四条不可妥协红线

1. **「进入室内不压暗场景亮度」硬覆盖红线**：本规格正式覆盖旧中台总规范 §3.2 地域 2 中“进屋将日光压至 `0.15` / 半球光压至 `0.22` / 雾浓飙至 `0.032`”的过暗参数。`FeiTuGameWorld` 所有室内区域改用 **「同亮度级 + 暖冷色温切换 + 局部灯具层次 + 轻薄空气雾」** 方案，彻底终结 QA 截图 `05`/`06` 的炭窟漆黑体验。
2. **60 / 30 / 10 低饱和去霓虹与双态同源**：室外/室内基底饱和度 `S ≤ 25%`；禁用高饱和赛博荧光与违和现代 `POLICE` 警服；`SharedAssets` 商业图集态与 `--no-commercial` 程序化回退态保持同一色板、质感与轮廓。
3. **严格守住 WebGL2 60fps 与 DrawCall 预算红线**：
   - 钢骨村（`0,0`）目标稳态 **`DC ≤ 120`**，绝对上限 **`DC ≤ 160`**（当前基线 `42~54`，预留充裕空间）；
   - 村外区块（公路/青岩/白河断桥）稳态 **`DC ≤ 75`**；
   - 全部粒子/弧光/冲击波必须对象池化，连战/切图 `geometries / textures` 增量严格为 **`+0 / +0`**。
4. **Prefab 单一真源与近景 LOD0/双面铁律**：所有新增道具必须按 `FT通用Prefab预制体构件规范.md` 注册（视觉 + 碰撞体 + 回退 + 双面），主角与近景村民一律使用 **LOD0 + `THREE.DoubleSide`**，严禁再套 `.lod1.glb` 导致肢体镂空破面。

---

## 板块一：场景光影与室内明暗规范（彻底落实「进屋不降亮度」与消除穿插闪烁）

### 1.1 现网根因诊断（基于 `v0.2.0.0` 截图 `05`/`06`/`08`/`12` 与源码核查）

| 缺陷编号 | 源码根源锚点 | 实机问题表现 |
| --- | --- | --- |
| **S-01 室内极暗** | `SteelboneVillageBlueprint.js:158-170`（`B01` 设 `sunIntensity: 0.15, hemiIntensity: 0.22, fogDensity: 0.032`）且 **`SteelboneVillageBuilder.js` 未遍历 `spec.ambientLights`**，仅在 `z=68` 手写 1 盏灯 | 步入 `B01` 前厅（`z=60~66`）瞬间跌入 `#07090A` 炭窟，主角背影与柱子死黑，仅靠手电打出惨白光斑 |
| **S-03 柱顶穿插/Z-fighting** | ① `SteelboneVillageBuilder.js:526` 将 `B01_pillar_west/east`（`oh=3.8`）置底 `y=0.08`，导致柱顶 `y=3.88m` 穿出 `3.80m` 顶板；`B05_center_pillar` 同理顶 `3.28m > 3.20m`<br>② `SteelboneVillageBuilder.js:336` 门洞过梁与两侧墙段共面（`wallThickness` 完全一致）且顶面与 `bunkerGrass`（底 `3.80m`）共面<br>③ `B04_partition_wall`（`minX: 26.6`）与西内墙面 `26.6` 零间隙贴合<br>④ `camera.near = 0.2` 在 `far = 340` 下拉低深度缓冲精度 | 承重柱与屋顶/内墙交界出现共面闪烁隐患；门框单薄无工业厚度；室内视角右 1/3 易被粗方柱挡死 |
| **S-04 B05 死黑与布局冲突** | `SteelboneVillageBuilder.js:255` 给 `B05` 围墙赋 `darkSteel`（`#2C3239`, `metalness: 0.62`）在背光面全黑；`B05_WEST_LADDER`（`z=23.8`）与西斜坡（`z: 21.3..23.6`）仅距 `0.2m`；二层胸墙为 `1.0m` 高实心厚板 | `08` 截图可见 B05 底层死黑如洞；斜坡紧遮铁梯；`09b` 望远镜视野下方被黑砖胸墙挡死 |
| **S-02 桥面/公路穿地** | `WastelandSceneRenderer.js:1162` `bridgeDeck`（`y=0.22, sy=0.45` → 顶面 `0.445m`）与 `1060` `highwayStrip`（顶面 `0.12m`）均高于逻辑地面 `y=0` | `12` 断桥主角小腿半埋、L3 油桶 95% 沉入桥面只露井盖；`11` 公路油桶半埋 |

### 1.2 全局渲染器与主灯光基准（`WastelandSceneRenderer.js`）

| 模块 / 参数 | 现网值 | **目标打磨值** | 美术与 TA 意图 |
| --- | --- | --- | --- |
| `renderer.toneMapping` | `ACESFilmicToneMapping` | 保持 `ACESFilmicToneMapping` | 压住高光过曝同时保持废土电影灰阶 |
| `renderer.toneMappingExposure` | `1.06` | **`1.10`** | 微抬中灰暗部通透度，杜绝背光死黑 |
| `camera.near / far` | `0.2 / 340` | **`0.35 / 320`** | 提升近中景 Z-buffer 精度近 `1.75×`，大幅缓解墙柱接缝 Z-fighting |
| 主日光 `sunLight`（室外） | `#F6F2E8` · `1.40` · `(36,54,-28)` | **`#F7EEDB`（低角暖晨光）· `1.45` · `(42,46,-26)`** | 略降太阳仰角（约 `42°`），拉长建筑与人物立体投影，呼应 H3 镜头 A 灰金日出 |
| `sunLight.shadow.bias / normalBias` | `-0.0005 / 0` | **`-0.00035` / `0.025`** | 根除室内墙角与低模棱面的阴影粉刺（Shadow Acne）与浮影 |
| 逆向柔光 `fillLight` | `#B8C8D8` · `0.50` · `(-30,26,35)` | **`#B9CAD9`（冷天光补光）· `0.62` · `(-34,28,32)`** | 保证 `B05`、机甲与背光墙面呈现冷灰轮廓层次，绝不死黑 |
| 主角胸口手电 `playerFlashlight` | 暗室强度 `4.4`，38° / 18m | **定位降级为“微暖探照辅助光”：强度 `1.65`（颜色 `#FFF6E5`，锥角 `44°`，penumbra `0.65`，距离 `14m`）** | **进屋已不压暗环境**，手电改为柔和提亮前方箱体/细节的氛围扫光，消除刺眼惨白圆斑 |

### 1.3 「进入室内不压暗」室内外 `ZoneAtmosphereVolume` 参数表（直落 `SteelboneVillageBlueprint.js`）

> **核心视觉原则**：从室外进入任意室内（`B01~B05`）时，**综合感知照度（`sun + hemi + 室内补光`）维持在室外的 `95% ~ 105%` 区间**，绝不骤暗！室内外区分通过 **① 雾色温从冷灰转暖灰/淡青绿、② 雾距微收紧增加封闭空气感、③ 室内顶灯形成清晰暖/冷局部光池** 来实现。

| 区域 `zoneId` | `fogColorHex` | `fogDensity` | `sunIntensity` | `hemiSkyHex` | `hemiGroundHex` | `hemiIntensity` | `flashlightEnabled` | 室内顶灯 `ambientLights`（必须在 `SteelboneVillageBuilder.js` 真正遍历生成！） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **室外基准**<br>`outdoor_steelbone` | **`#BFC3C0`**（暖灰晨雾） | **`0.0058`** | **`1.45`** | **`#DCE4EA`** | **`#847A6E`** | **`0.88`** | `false` | 广场篝火暖光 `#F2A254`（`intensity: 2.0, dist: 13`） |
| **`B01` 周村长棚屋·地窖**<br>`zone_B01`（原 `0.15/0.22` 重灾区） | **`#6E6962`**（暖混凝土灰） | **`0.0115`**（原 `0.032`） | **`1.18`**（原 `0.15`，保亮！） | **`#C8C2B8`**（暖灰顶光） | **`#7A7268`** | **`0.96`**（原 `0.22`） | `true`（仅 `1.65` 柔和辅光） | **双顶灯无暗角覆盖**：<br>① 前厅 `(50, 3.35, 63.5)` `#F7CFA0` · `int 2.2` · `dist 13` · `decay 1.4`<br>② 后厅 `(50, 3.35, 71.5)` `#F2BA78` · `int 2.0` · `dist 13` · `decay 1.4` |
| **`B02` 旧车床修械棚**<br>`zone_B02` | **`#687072`**（工坊灰钢） | **`0.0095`** | **`1.24`** | **`#CBD4DA`** | **`#76726A`** | **`0.94`** | `false` | ① 中央吊灯 `(27.2, 4.1, 52.0)` `#F5C78E` · `int 2.1` · `dist 15`<br>② 车床诊断灯 `(22.4, 2.8, 54.2)` `#7CD4F8` · `int 1.35` · `dist 10`（克制钍青点缀） |
| **`B03` 废品零件库**<br>`zone_B03` | **`#6D6A64`**（锈尘灰褐） | **`0.0105`** | **`1.20`** | **`#C5C8CA`** | **`#756E65`** | **`0.92`** | `true`（`1.5` 辅光） | ① 西入口天窗光 `(70.8, 3.5, 54.0)` `#E2E8EC` · `int 1.8` · `dist 13`<br>② 货架中廊 `(76.5, 3.5, 54.0)` `#F0C48D` · `int 1.7` · `dist 13` |
| **`B04` 村医棚·物资站**<br>`zone_B04` | **`#68756E`**（淡青灰药雾） | **`0.0105`** | **`1.20`** | **`#C7D6CE`** | **`#727873`** | **`0.92`** | `false` | ① 前厅白灯 `(32.0, 3.2, 30.5)` `#E4F0EA` · `int 1.85` · `dist 12`<br>② 后室药柜灯 `(31.5, 3.1, 25.5)` `#9CD4B2` · `int 1.65` · `dist 12` |
| **`B05` 东村口瞭望岗哨**<br>`zone_B05` | **`#73797D`**（冷钢岗哨灰） | **`0.0090`** | **`1.28`** | **`#CFD7DD`** | **`#7B7770`** | **`0.94`** | `false` | ① 底层钢架灯 `(76.0, 2.85, 25.8)` `#F5C284` · `int 2.0` · `dist 12`（替换原刺眼纯红 `#FF281E` 警戒灯，仅保留小型红色壁灯自发光壳体） |

> **关键开发排查点**：在 `SteelboneVillageBuilder.js` 中移除分散的 `b01Lamp~b04Lamp` 硬编码单灯，改为统一遍历 `spec.ambientLights` 创建 `PointLight`（`decay: 1.4`）并在灯位顶部合批挂 1 块 `0.65×0.08×0.24m` 工业灯具灯罩 + 微发光灯管（`emissiveIntensity: 1.35`），让玩家抬头可见“光源从哪来”，彻底消除无源漂浮照明感！

### 1.4 室内承重柱、门框、墙体与地坪去粗糙 / 零 Z-fighting 精确修正表

| 排查项 | 精确几何 / 材质修正参数 | 解决目标 |
| --- | --- | --- |
| **1. `B01` 承重柱（`B01_pillar_west/east`）** | 柱身：`minY = 0.08`, 柱高由 `3.80m` 缩为 **`3.68m`**（`y = 1.92, sy = 3.68`，顶面 `3.76m` 距顶板留 `0.04m` 防穿插）；柱径由 `1.00×1.00` 瘦身为 **`0.76×0.76m`**（视觉更利落且减少室内遮挡）+ 底部混凝土柱础 `0.94×0.16×0.94`（`#7B776F`）+ 顶部暗钢柱箍 `0.86×0.14×0.86`（`#4A5158`）+ 柱身 `1.15m` 处一圈风化琥珀警戒漆带 `0.78×0.12×0.78`（`#C29346`），全部入桶合批 **0 新增 DC**！ | 根治顶面穿出与 Z-fighting + 消除“粗木柱”廉价感 + 室内行走视野变通透 |
| **2. `B05` 核心柱（`B05_center_pillar`）** | 置底 `y = 0.08`，高度由 `3.20m` 缩为 **`3.08m`**（顶 `3.16m < 3.20m`），直径 `0.88×0.88m` + 钢箍，材质改用提亮钢灰 `#505860`（`roughness: 0.62, metalness: 0.42`） | 根治穿出二层甲板与死黑 |
| **3. 门洞过梁与工业门框（`B01~B05`）** | ① 过梁厚度相对 `wallThickness` 内收 **`0.016m`**（如 `0.80 → 0.784`），顶面压低 `0.012m`（距屋顶底 `3.788m`），彻底消除与两侧墙体/屋顶板的共面 Z-fighting；<br>② 为每个门洞两侧与顶部合批一套突出墙面 `0.05m` 的 **暗钢工字门套**（柱宽 `0.14m`，厚 `wallThickness + 0.10m`，材质 `#42484F`） | 零 Z-fighting + 门洞轮廓硬朗工业化 |
| **4. `B04` 隔墙 & 广场地坪叠层** | ① `B04_partition_wall` 西端内缩 `0.02m`（`minX: 26.62`），不与西内墙 `26.60` 共面；<br>② 地坪 Y 阶差明确：`ground`=`0.00`、`roadStripSpecs` 顶=`0.025`、`plazaPad` 顶=`0.045`、`interiorFloor` 顶=`0.080`；室内地坪材质提亮至 **`#7D7971`**（原 `#62605B` 过暗），室内墙面 `bunkerConcrete` 提亮至 **`#9B9A92`** | 消除地面/墙角接缝闪烁，室内漫反射明快清晰 |
| **5. `B05` 哨塔外墙/胸墙/斜坡（QA S-04）** | ① `B05` 围墙材质由 `darkSteel`（`#2C3239`）改为 **`#525A62`（风化钢灰，`roughness: 0.66, metalness: 0.38`）**；<br>② 二层 `1.0m` 实心黑胸墙改为 **镂空废车牌围栏**：`0.08m` 细钢立柱 + `y=3.56~4.18` 错落拼接的 3 色锈蚀车牌板（`#6B4735` / `#8A7154` / `#4E5B48`，留出 `0.18m` 视隙），开望远镜不再被黑墙挡视野；<br>③ 西侧铁梯 `B05_WEST_LADDER` 移至 **`z = 26.4`**（或将西斜坡南移至 `z ∈ [20.6, 22.4]`），与斜坡拉开 **`≥ 1.6m`** 净距 | 终结 B05 死黑洞、铁梯遮挡与望远镜视线被挡 |
| **6. 断桥与公路地坪贴齐（QA S-02）** | `WastelandSceneRenderer.js:1162` `bridgeDeck` 改置 **`y = -0.215`（`sy = 0.45`，顶面 `y = +0.010m`）**；`highwayStrip` / `streetStrip` 改置 **`y = -0.05`（`sy = 0.12`，顶面 `y = +0.010m`）**；公路/断桥 L3 油桶 `y = 0.01` | 彻底根治主角小腿半埋与爆桶沉成井盖 |

---

## 板块二：钢骨村向 H3 标杆场景的渐进式视觉升级（3 步低开销方案）

> **性能预算总控**：现网钢骨村 `DC = 42~54`。以下 3 步严格基于 `SharedAssets/CATALOG.md`（204 条目）现有资产 + `InstancedMesh` 合批 + `FT 通用 Prefab 规范` 设计，全部完成后钢骨村稳态 **`DC ≈ 98~112`**，远低于 **`160`** 极限红线！

### 2.1 三步演进总路线与 DrawCall 预算账本

| 阶段与目标版本 | 核心升级主题 | 新增 DC 预算 | 累计钢骨村 DC | 对应 QA / H3 标杆问题解决 |
| --- | --- | :---: | :---: | --- |
| **Step 1**<br>（`v0.2.1.0` 随 P0 止血同步） | **光影不暗化 + 建筑去灰盒轮廓 + 角色去破面/去警服/柔披风** | `+10 ~ +16` | `56 ~ 70` | 根治 `S-01`/`S-02`/`S-03`/`S-04`/`C-01`/`C-02`/`C-04`/`C-05`；达 H3 镜头 A/B 60% 氛围 |
| **Step 2**<br>（`v0.2.2.0` 氛围密度跃迁） | **程序化风化地坪/墙体纹理 + 废土微细节 Prefab 群 + 望远镜远景叙事 + 建筑招牌导引** | `+18 ~ +24` | `76 ~ 94` | 根治 `S-05`/`N-02`/`N-03`；告别纯色灰盒，达 H3 镜头 A/B/C 85% 质感 |
| **Step 3**<br>（`v0.2.3.0 ~ v0.3.0` H3 收官） | **`BoxLighting` 清晨斜射/手电丁达尔体积光 + 屋顶坡道探索链 + 村外电塔桁架 & Boss 精修** | `+12 ~ +18` | `90 ~ 112`（**< 160 红线**） | 根治 `C-06` 与电塔黑柱；达 H3 全 4 镜头 95%+ 标杆观感 |

### 2.2 Step 1 落地清单（零新增外部大图集 · 直用 `SharedAssets` 现有资产）

1. **5 栋建筑 Silhouette 去纯灰积木改造（全部注册为 `PrefabDefinition`）**：
   - **`B01` 周村长棚屋（开场第一眼核心焦点！）**：
     - 正立面取消光秃秃纯灰大平板 + 两侧生硬绿三角斜块！保留覆土感但将两侧土坡替换为多层错落 `SM_Prop_Sandbag_Wall_01`（沙袋护坡）+ `SM_Prop_Barricade_Concrete_01`（门前掩体，留出 `≥ 3.6m` 净通道）；
     - 门楣上方加挂 `synty-apocalypse/SM_Prop_Sign_SafeHouse_01`（`y=3.15`）+ 一盏工业斜射门口壁灯 `SM_Prop_Floodlights_01.lod2`（配暖光点灯）；
     - 室内增配 `SM_Prop_Shelf_01_Combined`（防辐射旧书架，贴北墙 `x=46.5, z=74.8`）与 `SM_Prop_Desk_01`（地图桌），每件带 `colliders`（`minY: 0, maxY: 1.8`）。
   - **`B02` 旧车床修械棚**：
     - 墙体改用 719 军工橄榄铁皮 `#465243`（`roughness: 0.72, metalness: 0.34`，对齐 H3 蓝图 §1.1），挂 `SM_Prop_Sign_Repairs_01`；
     - 室内摆放 `SM_Prop_Workbench_01` + `SM_Prop_WorkShelf_01` + `SM_Prop_ToolBox_01` + `synty-mech/SM_Prop_ChargingCables_02`（线缆贴地标 `isPassThrough: true`，**严禁序章提前放东风-07！**）。
   - **`B03` 废品零件库**：外墙挂锈铁褐 `#6B4735` 竖向波纹加强筋（入桶合批 0 DC），门口堆 `SM_Prop_BarrelStack_01.lod1` + `SM_Prop_Tire_Pile_01` + `SM_Prop_Dumpster_01`。
   - **`B04` 村医棚**：淡风化灰白 `#A4A29A` 墙面 + 褪色砖红十字 `#A6413A` + 室内 `SM_Prop_Medical_Shelf_01` + `SM_Prop_Medical_IVStand_01` + `SM_Prop_Bed_Hospital_01` + `SM_Prop_MedicalBox_02`。
   - **`B05` 瞭望哨塔与东村口**：保留 `forma/steelbone_watchtower`（修复顶点色过暗，提亮整体基准亮度 `×1.35`）+ 东口 `SM_Prop_Wall_Quarantine_Gate_01` 两侧接 `SM_Prop_Wall_Quarantine_BarbedWire_01` 与 `SM_Prop_Barricade_Wired_01`（体现正典“两道废钢筋栅栏”）。
   - **出生广场焦点重构**：
     - 篝火（`46.8, 52.8`）以 `SM_Prop_FirePit_01` 为石圈底座，**必须补加半径 `1.05m` 圆柱碰撞体**（根治 QA `04a` 翻滚直接穿火！）；火焰由纯黄单圆锥改为暗炭堆 + 3 瓣交错低模焰舌（详见 §4.6）；
     - 广场旗杆（`53.8, 54.0`）挂 `SM_Prop_Flag_Straight_01` 染色为褪色枯红 `#8F3D34`（**严禁提前挂 719 红旗**）+ 顶部缓转铁皮风标。
2. **角色模型、去警服与柔韧红披风改造（QA C-01 / C-02 / C-04 / C-05）**：
   - **NPC 全员切换 LOD0 + `THREE.DoubleSide` + 脚底接触阴影**：
     - `SharedVillageAssetLoader.js:54-59` 将 `.lod1.glb` 全部切回 **LOD0**（2068~3008 tris，仍属超轻量，零破洞！），遍历材质强制 `material.side = THREE.DoubleSide`；
     - 为每个 NPC 脚底绑定 1 片 `CircleGeometry(0.46, 12)` 软黑接触阴影贴片（`#0B0D0F`, `opacity: 0.42`, `y = 0.02`, 合批 1 DC），彻底消除悬浮感；
     - 绑定 `SharedAssets/animations/synty-locomotion/anim_idle_standing.glb` / `anim_idle_relaxed.glb` 彻底终结 A-Pose。
   - **清除现代 `POLICE` 违和涂装**：
     - **王大爷（`chrWangGuard`）**：从 `SM_Chr_Sheriff_Male_01`（现代蓝警服）改用 **`SM_Chr_Wanderer_Male_01.glb`（LOD0，配 `apoc02` 风化灰褐大衣）**，左手加挂简化的废旧车牌警戒锣牌件；
     - **村外天启初级抹杀者（`1001`）**：停止使用带 `POLICE` 字样的本地 `enemy_hunter.glb`（或对其材质按 `WastelandMechWeathering` 压暗去字并叠加胸甲护板），**优先直接切换为 `SharedAssets` 已有 `synty-apocalypse/SM_Chr_Soldier_Male_01.glb`（LOD0 + `apoc03` 暗灰战术服）或 `synty-mech/SM_Chr_MechPilot_Male_01.lod1.glb`（配 `PolygonMech_Texture_03_B_1024.webp` 冷碳钢暗铁）**，头盔目镜保留细长冷蓝光学缝（`0.18×0.035×0.06m`，去廉价亮蓝大塑料条！）。
   - **主角林川红披风升级（告别 `BoxGeometry` 红板砖）**：
     - 替换 `WastelandSceneRenderer.js:252` 的静态厚方板，改用 **4 段柔性低模梯形披风网格**：上肩宽 `0.36m`、下摆宽 `0.54m`、全长 `0.74m`、底部做 2 处不对称破损折角、`DoubleSide`、哑光粗布 `#B62822`（`roughness: 0.88, metalness: 0.02`）；
     - 挂入 `Socket_Back` 并接入 `vendor/FTCommonTools/anim-texture/BoneSpringPhysics.js`（或 3 节简谐摆动链：`stiffness: 18, damping: 5.5`），跑动向后轻扬 `22°~34°`，翻滚收贴背部不穿胸。

### 2.3 Step 2 落地清单（地表纹理 + 废土微细节层 + 远景叙事）

1. **打破「纯色地面与素灰墙」的低成本程序化 PBR 纹理（0 外部文件，总显存 `< 2MB`）**：
   - 启动期用 OffscreenCanvas 生成 3 张 **`512×512` 无缝平铺程序化贴图**（附对应低频 `roughnessMap` / `bumpMap`，`bumpScale: 0.03`），直接复用到 `SharedMaterials` 与 `villageMats`：
     - `tex_wasteland_dirt`：荒原枯沙土 `#8A7154` 叠焦土噪斑 `#6E5B45` + 细碎石点 + 干裂微纹（`repeat: 14×14` 铺满 `100×100m` 区块地面，告别塑料单色板！）；
     - `tex_weathered_concrete`：风化混凝土 `#96948C` 叠底部 `0~0.7m` 雨水污渍渐变 + 水平模板缝（用于 `B01`/`B04`/断桥桥面）；
     - `tex_corrugated_rust`：波纹铁皮明暗竖条 + 局部锈斑 `#6B4735`（用于 `B02`/`B03`/`B05` 墙面与屋顶）。
2. **`InstancedMesh` 废土微细节与生活化 Prefab 组合（合批控在 `+10~14 DC`）**：
   - **墙脚锚定与路缘破碎**：沿 `B01~B05` 墙脚与村道边批量实例 `SM_Prop_Rubble_Concrete_01`（28 处 · 1 DC）、`SM_Prop_TireWall_01`（6 处 · 1 DC）、`SM_Prop_Barrel_01`（12 处 · 1 DC）、`SM_Prop_LightPole_01`（4 根村道旧路灯杆 · 1 DC，不投阴影）。
   - **村后 17 座石坟纪念带升级**：在 `STEELBONE_GRAVE_POSITIONS` 周围增加 6 棵 `SM_Env_Tree_Dead_01` 枯树（1 DC `InstancedMesh`）与 `SM_Prop_GraveStick_01` 交错立于石碑旁，形成 H3 镜头 A 开场沧桑剪影。
   - **建筑世界空间编号导引（解决 QA N-03）**：在 `B01~B05` 正门侧墙面挂 `0.85×0.42m` 做旧军工喷漆钢牌（CanvasTexture 合批图集 1 张，黑底 `#1F2225` + 磨损琥珀字 `B01 地窖` / `B02 修械` / `B03 零件` / `B04 诊所` / `B05 哨塔`），不破坏废土写实感又让玩家一眼定位。
3. **望远镜远景真实 3D 叙事补全（解决 QA N-02）**：
   - 在 `spot_zhangyuan_party` `(168, 0, 30)` 处构建 **3 人远景剪影组**（张远 + 男同伴 + 怀抱襁褓女流民，用 `SM_Chr_Soldier/Wanderer/Waitress.lod2` 或 1 DC 合并剪影，配 `0.25m/s` 慢速蹒跚循环位移，使 `5.0x` 望远镜下清晰可见“三个蹒跚人影”！）；
   - 在 `spot_ne_smoke_recon` `(248, 0, -110)` 将单根灰圆柱改为 **4 段错位上升淡灰烟团**（`opacity: 0.28~0.42` 随时间慢漂）+ 高空巡航机金属双翼微光（定期 `2.4s` 周期冷白闪点 `#E2E8F0`）。

### 2.4 Step 3 落地清单（H3 体积光、立体屋顶与村外天际线收官）

1. **接入 `FTEngine/box-render/` 轻量大气增强**：
   - 全屏后效盒限 **`1` 个**（极轻边缘暗角 `_VignetRange: (0.42, 1.0)`, `_Intensity: 0.16`，绝不压暗中心画面！）；
   - 局部 `BoxLighting` 体积光盒限 **`3` 个**：① 清晨东村口低角灰金斜光束（`_VolumeColor: #F5E1B8`, `_VolumeDensity: 0.18`）；② `B01/B03` 室内手电浮尘光锥（`_VolumeDensity: 0.26`）；③ 白河断桥酸雾贴河体积层（`_VolumeColor: #7E9286`, `_VolumeDensity: 0.30`）。
2. **立体屋顶动线装饰**：为 `B03`/`B04` 外侧增设实体铁木坡道（`SM_Prop_Ramp_01.lod1` 或合批钢木板，接 `WalkableSurfaceResolver`）并在屋顶放 1~2 件低矮通风箱/防空沙袋作为屋顶剪影。
3. **村外天际线去黑方柱与 Boss 精修（QA S-05 / C-06）**：
   - `ExteriorWorldPoiBuilder.js:71-104` 折断高压电塔改为 **4 根细斜腿 + 交叉斜撑镂空桁架**（全量入 `darkSteel` 提亮版 `#464E56` InstancedMesh，**0 新增 DC**），告别实心纯黑大柱子；
   - 白河断桥 `forma/lmg_hunter_quadruped` 腿部增配哑光砖红肩甲点缀与腹底暖橙散热微光（`#F97316`），残血 `<30%` 切换惨白品字三目（`#F8FAFC`）+ 淡青脉冲环（`#67E8F9`）。

---

## 板块三：HUD / UI 与交互可读性打磨（`1280×800` 横屏 + `390×844` 竖屏）

> **统一设计基线**：严格遵循 `跨端废土UI与2D视觉规范.md`——零 `backdrop-filter`、零系统 Emoji、全内联 SVG（线宽 `1.75~2px`）、全部数值启用 `font-variant-numeric: tabular-nums`、对比度 `≥ 4.5:1`、桌面最小字号 **`12px`**、移动端正文/按钮 **`≥ 13px`**、所有可点击热区 **`≥ 44×44px`**、双视口零横向溢出（`scrollWidth <= innerWidth`）。

### 3.1 统一色彩 Token 校准（对齐中台 `style.css`）

```css
:root {
  --ft-bg-void: #111315;
  --ft-surface-panel: rgba(22, 24, 26, 0.90);
  --ft-surface-elevated: #202326;
  --ft-surface-inset: #101214;
  --ft-border-steel: #665E52;
  --ft-border-focus: #F2AE4B;
  --ft-text-primary: #F2EDE2;     /* 15.25:1 AAA */
  --ft-text-secondary: #C2BAB0;   /* 9.28:1 AAA */
  --ft-text-muted: #9E968B;       /* 6.09:1 AA+，禁止更暗 */
  --ft-accent-amber: #F2AE4B;     /* 主交互/高亮 */
  --ft-accent-cyan: #38BDF8;      /* 望远镜/719科技/稀有 */
  --ft-accent-emerald: #34D399;   /* 安全/恢复/绿装 */
  --ft-danger-fill: #C83228;      /* HP条填充/Boss警戒 */
  --ft-danger-text: #F87171;      /* 警告文字 */
  --ft-accent-violet: #C084FC;    /* 史诗/高周波 */
}
```

### 3.2 `1280×800` 横屏（SteamDeck / PC）精简与可读性改造

| HUD 组件 | 现网痛点（QA 实查） | **打磨后视觉与交互规格** |
| --- | --- | --- |
| **左上状态条**<br>`.vitals-panel` | 清晰但缺乏危急血量反馈 | 宽 `304px`，外距 `16px`。血量 `< 30%` 时给 `.vitals-panel` 加 `.is-low-hp` 脉冲红框（`#C83228` `1.2s` 呼吸）并在 HP 数字右侧展示红三角 SVG 警告图标（颜色+图形双编码）。 |
| **左上任务追踪**<br>`.prologue-tracker` | 字号 `11px` 低于 `12px` 下限 | 宽 `304px`，`top: 118px`；标题与正文统一提至 **`12px / 13px`**，当前目标步骤加 `3px` 左侧琥珀竖条高亮；步骤完成瞬间闪 `300ms` 翠绿 `#34D399` 对勾反馈。 |
| **右上经济与调试抽屉**<br>`.economy-panel`（**解决 QA U-04**） | 7 个测试/传送按钮常驻面板，挤压纯粹感且易误点跳出序章 | ① 面板宽缩至 **`288px`**，常态仅显示：**高熵合金 + 探索进度 + 形态状态 + 3 枚极简工具图标钮（`音效` / `望远镜 [V]` / `⚙ 调试`）**；<br>② 原 `演武场 / 钢骨村 / 废墟公路 / 白河Boss / 动作混合器` 与 `perfMetrics` 收纳进点击 `⚙ 调试` 后展开的折叠抽屉（默认收起，`?debug=1` 时默认展开）。 |
| **顶部叙事字幕**<br>`.narrative-subtitle`（**解决 QA U-02**） | 开望远镜时仍浮在顶部压住双圆准星；近景对话略压 NPC 帽檐 | ① 常规态：`top: 64px`，改为无边框渐变黑底 scrim（`linear-gradient(90deg, transparent, rgba(16,18,20,0.84) 14%, rgba(16,18,20,0.84) 86%, transparent)`），字号 **`13px`**，减少硬框压迫感；<br>② **开望远镜态（`#game-root.optics-active`）**：在 `style.css:513` 补入 `.narrative-subtitle` 使其**淡隐避让**（望远镜专属提示统一经 `.optics-readout` 输出，绝不重叠！）。 |
| **底部交互胶囊 `[E]`**<br>`.scavenge-prompt` | 仅纯文本，未做机械键帽区分 | `bottom: 112px` 居中，高 `≥ 44px`；拆分 `<kbd class="keycap">E</kbd>` 机械键帽（底 `#262A2F`、边 `#F2AE4B`、字 `#F2AE4B`）+ 动宾短文（如 `推开 03 号掩体防爆门`）；推门 `1.1s` 不可重入期切 `.is-disabled` 并加底部 `3px` 进度填充条。 |
| **战斗锁敌与敌兵血条**<br>（**解决 QA U-03 & N-03**） | 脚下细黄环易被遮挡；小怪无头顶血条；Boss 名称未对齐正典 | ① 脚下锁敌环抬升至 `y = 0.14` 且双环加粗（内环 `0.58~0.68` + 外虚线缺口环 `0.86~0.98`，`AdditiveBlending`）；<br>② 新增 1 个轻量屏幕投影锁敌菱形标（`24×24px` 内联 SVG，锁定时贴在敌胸口，敌进 `ATTACK_WINDUP` 前摇立即转 `#FF281E` 放大 `1.25×` 闪烁读招！）；<br>③ 受伤普通敌兵头顶显示 `48×5px` 极简微血条（满血隐藏）；<br>④ Boss 血条标题统一为 **`白河断桥 · 轻机枪猎头`**，`HP < 30%` 时血条边框切白青脉冲光（`#E2E8F0` / `#67E8F9`）并亮起 `[量子信号：援军来袭]` 徽章。 |

### 3.3 `390×844` 手机竖屏（Mobile）专项改造清单（根治 QA U-01①/②）

| 区域 | 现网致命缺陷 | **精确 CSS / 布局规范（`@media (max-width: 720px)`）** |
| --- | --- | --- |
| **1. 顶部双栏** | `bar-label` 仅 `10px` 偏小 | 左栏 `.vitals-panel` 占 `calc(52vw - 12px)`、`top: calc(8px + env(safe-area-inset-top))`，文字用 **`12px` 简写 `HP 100/100` / `EN 100/100`**；右栏 `.economy-panel` 占 `calc(48vw - 12px)`，仅保留合金数 + 探索计数 + 紧凑 `音效` / `望远镜` 按钮（热区 `≥ 44×36px` 或独立悬浮 `44×44px`）。 |
| **2. 单行折叠任务条**<br>（**修复任务彻底消失**） | `.prologue-tracker { display: none; }` 致手机玩家盲走 | **禁止隐藏！** 改为单行可点按胶囊条：`top: calc(70px + env(safe-area-inset-top))`、`left: 10px; right: 10px`、`height: 32px`、`font-size: 12px`，左侧琥珀进度徽章 `1/7` + 右侧单行滚动/省略目标文本，点击切换展开显示负重与完整说明；区域横幅出现时临时叠于其下（`top: calc(108px + safe-top)`）并在 `3.4s` 后自动淡出不长期占屏。 |
| **3. 左下虚拟摇杆**<br>（**接入 `FloatingJoystick`**） | 手机端零移动控件完全无法玩 | 挂载 `vendor/FTCommonTools/floating-joystick` 到左下触发热区（`left: 0; bottom: 0; width: 46vw; height: 38vh`）；静态底座半径 `52px`（边 `2px solid rgba(102,94,82,0.75)`、底 `rgba(22,24,26,0.42)`），摇杆芯半径 `22px`（`#F2AE4B` 75% 透明），松手回归半透明不遮 3D 画面。 |
| **4. 右下触控动作簇**<br>（**武器槽上移/收纳**） | 手机端零攻击/翻滚/交互/望远镜键 | 在屏幕右下角 `right: calc(12px + env(safe-area-inset-right)); bottom: calc(18px + env(safe-area-inset-bottom))` 布置弧形触控簇（全为圆形工业切角钮，零 Emoji，纯 SVG + 短中文）：<br>· **主攻（轻斩 J）**：`60×60px`（右下核心位，琥珀边框 `#F2AE4B`）<br>· **重劈（K）**：`48×48px`（主攻左上方 `10px` 距，熔橙边框 `#EA580C`）<br>· **翻滚（Space）**：`52×52px`（主攻正左侧 `10px` 距，钢灰边框）<br>· **锁敌（Q） / 望远镜（V）**：各 `44×44px`（垂直列于主攻正上方）；<br>· **交互胶囊 `[E]`**：`bottom: calc(168px + env(safe-area-inset-bottom))`，高 **`44px`**，`pointer-events: auto`，**支持直接手指点击触发交互**！原 `.weapon-panel` 在竖屏并入动作簇或缩为极简徽章避免与摇杆打架。 |
| **5. 竖屏望远镜防重叠与圆镜矫正**<br>（**根治 QA `13b` 重压**） | ① `preserveAspectRatio="slice"` 把双圆拉成细长椭圆<br>② `[Z] 变焦` 直接盖在 `MIL-05` 读数框文字上<br>③ 顶部叙事框压在准星上 | ① 竖屏下 SVG 改用 **单大圆军用目镜视图**（`viewBox="0 0 390 844"`, 圆心 `(195, 388)`, 半径 `164px`）或切 `preserveAspectRatio="xMidYMid meet"` 配合外框深黑遮罩，彻底消除椭圆拉伸畸变；<br>② `#game-root.optics-active .narrative-subtitle { opacity: 0 !important; }`；<br>③ **严格垂直分层无重叠**：<br>  · 顶部遥测条 `.optics-top-telemetry`：`top: calc(12px + env(safe-area-inset-top))`（`gap: 6px`）<br>  · 底部读数框 `.optics-readout`：**`bottom: calc(108px + env(safe-area-inset-bottom))`**，`max-width: calc(100vw - 24px)`，`padding: 8px 12px`<br>  · 底部控制栏 `.optics-controls-bar`：**`bottom: calc(16px + env(safe-area-inset-bottom))`**，改为 **单排三等分 Flex**（`flex-wrap: nowrap; width: calc(100vw - 24px); gap: 8px`），三按钮文案精简为 **`[Z] 变焦`** / **`[F] 标定`** / **`[V] 退出`**，统一高度 **`44px`**、字号 `13px`，与上方读数框保持 **`≥ 24px`** 安全净距！ |

---

## 板块四：动作战斗特效（VFX）清单与中台公共资产需求上报

### 4.1 现网 VFX 性能与画质硬伤（直指源码）

1. **动态创建泄漏隐患**：`WastelandSceneRenderer.js:929-960` 中 `spawnSlashArcEffect` 与 `spawnGroundShockwaveRing` 每次挥刀都在实时 `new THREE.RingGeometry` 与 `new THREE.MeshBasicMaterial`，违反工作室 `geometries / textures +0/+0` 池化铁律；
2. **刀光弱、开箱像大锯齿方片（QA V-01 / V-02）**：挥刀使用纯水平无渐变平面环，缺乏切斜挥砍弧度与炽热锋芒；`sparkPool` 使用 `OctahedronGeometry(0.14, 0)` 大块多面体无速度拉伸，导致室内开箱（`06` 截图）呈现出成片大尺寸锯齿黄蓝方块；
3. **动作微反馈断层（QA V-03）**：翻滚、高台落地缺少扬尘，篝火为纯静态单圆锥。

### 4.2 6 大核心轻量化 Three.js VFX 配方表（全对象池 · 零运行期 `new` · 0 外部贴图依赖）

> **共用程序化软粒子贴图（启动生成 1 次，`< 16 KB`）**：用 `64×64` OffscreenCanvas 生成 2 张灰度 Alpha 贴图——`softGlowTex`（中心实白径向高斯衰减，用于火花/开箱光尘）与 `softDustTex`（三圆叠加柔边烟雾团，用于翻滚/落地扬尘），彻底消灭硬边锯齿！

| 特效代号与名称 | 池化载体与 DC 开销 | 几何 / Shader 配方 | 色彩 Hex（严格对齐正典） | 生命周期与物理/手感联动 |
| --- | --- | --- | --- | --- |
| **`VFX-GW-SLASH`**<br>**挥刀弧光**（轻斩 2 段 / 重劈） | **预分配 6 槽 `Mesh` 对象池**（`1` 份共享 `BufferGeometry` + `2` 份共享 `ShaderMaterial`，**+1~2 DC**） | 弧形带状曲面（`innerR=0.85`, `outerR=2.25` 轻 / `2.85` 重，弧长 `145°`，径向分段 `24`）；**严禁纯水平贴地！** 轻斩 1 段倾角 `roll = +18°`、轻斩 2 段 `roll = -16°`、重劈 `roll = +32°` 斜劈。<br>**片段 Shader**：`alpha = smoothstep(0.0, 0.22, vUv.x) * pow(1.0 - vUv.x, 1.8) * smoothstep(0.0, 0.35, vUv.y)`（刀刃外缘锐亮、尾部撕裂渐隐），`AdditiveBlending`, `DoubleSide`, `depthWrite: false`。 | 轻斩：锋芯 `#F8FAFC` / 刃体 `#FDE68A` / 尾缘 `#D99A26`<br>重劈：锋芯 `#FFFBEB` / 刃体 `#F97316` / 尾缘 `#B91C1C` | 寿命 `0.18s`（轻）/ `0.24s`（重）；前 `40%` 扫角加速展开 `1.0 → 1.18×`，后 `60%` 沿 `uSweep` 擦除消散。重劈地面冲击波同步改为 **4 槽池化渐变环**（外锐内淡，取消单色大黄饼）。 |
| **`VFX-GW-HITSPARK`**<br>**受击顿帧火花**（命中 / 0 伤跳弹 / 精准闪避） | 升级既有 **`sparkPool`（160 实例 `InstancedMesh`，1 DC）** | 几何由 `OctahedronGeometry(0.14)` 替换为 **低段细长菱针（`CylinderGeometry(0.015, 0.004, 1.0, 4)` 沿 Z 轴对齐）**；每帧更新用 `quaternion.setFromUnitVectors(+Z, velNorm)` 沿速度矢量拉伸（`scale = (1.0, 1.0, clamp(speed * 0.06, 0.14, 0.55))`），`AdditiveBlending`, `depthWrite: false`。彻底根治锯齿色块！ | 普通命中：芯 `#FFF6D6` + 橙 `#FF9F2E` + 偶发青电 `#38BDF8`<br>0 伤弹开：冷铁白 `#E2E8F0` / `#94A3B8`（**无火球**）<br>精准闪避：`#F2AE4B` + `#38BDF8` | 数量 `16~24` 颗（Boss `32`），初速 `6.5~10.5 m/s`，重力 `15.5`，寿命 `0.20~0.34s`；命中同步触发 **`40ms` 顿帧** + 受击体 `uHitFlash = 0.78`（`0.11s` 衰减）+ `trauma = 0.26`（重劈 `0.38`）。 |
| **`VFX-GW-ROLL-DUST`**<br>**翻滚扬尘** | 新建 **48 实例 `InstancedMesh` 烟尘池（1 DC）**（与落地微尘共用！） | `PlaneGeometry(0.55, 0.55)` 始终朝向相机（Billboard 四元数）+ 共享 `softDustTex`，`NormalBlending`, `depthWrite: false`, `opacity` 写入实例属性或按年龄统一衰减。 | 荒原沙尘 `#A39682`（柏油路 `#6B6E72` / 室内灰 `#87837C`） | 翻滚起手 `t=0.03s` 与着地收尾 `t=0.22s` 各喷 **`5~6` 团**，贴地后向反冲（`v_horiz = 1.6~2.6 m/s`, `v_y = 0.5~1.0 m/s`），尺寸 `0.35 → 1.05m`，寿命 `0.42~0.55s`。 |
| **`VFX-GW-LAND-DUST`**<br>**高台落地微尘** | **0 新增 DC**（直接复用上述 48 实例烟尘池） | 角色脚底 `y + 0.08` 处沿水平 `360°` 均匀切向喷射烟尘团，随下落高度 `h` 动态缩放强度（`h < 0.8m` 不触发，`1.2~3.8m` 线性增强）。 | 同当前地坪灰尘色 `#9E927E` | 数量 `8`（`1.2m`）~ `14`（`3.56m` B05 哨塔落差），寿命 `0.50~0.68s`，`v_horiz = 2.2~3.8 m/s`（快速阻尼 `0.86^frame`），附带轻量 `trauma = 0.12~0.22` 落地闷震。 |
| **`VFX-GW-LOOT-GLOW`**<br>**开箱微光与品质光柱**（根治 QA `06` 大色块） | **2 槽池化光柱（1 DC）+ 复用细针 `sparkPool`（0 新增 DC）** | ① **开箱瞬间微光柱**：顶部开放细锥筒 `CylinderGeometry(0.28, 0.42, 1.65, 12, 1, true)` + 竖直渐变透明 Shader（底浓顶虚，峰值 `opacity 0.42`，`AdditiveBlending`, `depthWrite: false`）；<br>② **细碎上升光尘**：向 `sparkPool` 发射 `12~16` 颗**细小微光尘**（`scale 0.25~0.40`，缓升 `v_y = 1.4~2.8 m/s`，低重力 `2.5`），替代旧大块八面体！ | 严格按 `LOOT_RARITY_META` 4 档：<br>灰白 `#B8BFC8` / 绿 `#67B26F` / 蓝 `#38BDF8` / 紫 `#C084FC`（配暖白星芯 `#F8FAFC`） | 光柱寿命 `0.55s`（`0.12s` 升起 + `0.43s` 缩窄淡出），开箱后箱锁自发光熄灭；高档蓝/紫额外发 1 圈 `1.8m` 纤细地面光环（不刺眼、不占满屏幕）。 |
| **`VFX-GW-ENV`**<br>**篝火火星 & 远景烟柱** | **0 新增 DC**（火星复用 `sparkPool`，篝火焰舌合批 `1` Mesh） | ① 广场篝火替换单圆锥为 **炭床暗红碎块 + 3 瓣交错尖棱低模焰舌**（内芯 `#FFF1B8` + 外焰 `#EA580C`，每帧 `scale.y` & `rotation.y` 错相呼吸抖动）；<br>② 每 `0.22s` 从炭芯释放 `1~2` 颗极细上升余烬（`#FF9A2E`, 重力 `-1.4` 向上漂移带微风偏置，寿命 `0.9~1.4s`）。 | 焰芯 `#FFF1B8` / 外焰 `#EA580C` / 余烬 `#F97316` | 全程 100% 池化，零 GC、零新增显存；系统开启 `prefers-reduced-motion` 时震屏 `×0.2`、闪白上限压至 `0.45`。 |

### 4.3 需经 `PM_Ops_FeiTuGameWorld` 上报中台 `AssetDev` 的公共资产需求清单

> **跨层红线声明**：本表仅作本项目艺术需求汇总，严禁直发中台 `AssetDev`；须由 `PM_Ops_FeiTuGameWorld` 审定后统一转报中台 `PM_Ops` 排优立项，所有资产入库 `SharedAssets/` 供全工作室 5 作复用。

| 优先级 | 需求资产 / 整改项 | 建议入库路径（`SharedAssets/`） | 规格与美学约束 | 紧迫度与临时兜底方案 |
| :---: | --- | --- | --- | --- |
| **P0** | **主角 + 6 核心村民 50 骨 LOD0 去破洞校验 & `Socket_Hand` 握把基准校准**（衔接中台 `AssetDev 007`） | `glb/characters/*.glb`（LOD0 原模校验） | 确认网格封闭无背面剔除破洞、导出 `doubleSided: true`、左/右掌心与 `souls-action-pack`（含 `anim_ladder_climb`/`anim_fall_loop`/`anim_land`）骨架命名 100% 对齐 | **阻断 `v0.2.1.0`**；代码侧先强制切 LOD0 + `THREE.DoubleSide` 止血 |
| **P1** | **去 `POLICE` 字样废土天启轻装杂兵人形 GLB / 贴图变体** | `glb/characters/SM_Chr_TianqiTrooper_01.glb` 或 `textures/synty-apocalypse/PolygonApocalypse_Texture_Tianqi_1024.webp` | 清除胸口 `POLICE` 白色字样，暗碳钢 `#2C3239` + 氧化铁护肩 + 狭长冷蓝光学缝；面数 `≤ 3,200 tris`，共享 `1024.webp` | **极强沉浸感修复**；未入库前先改用 `SM_Chr_Soldier_Male_01`（`apoc03`）或 `SM_Chr_MechPilot_Male_01.lod1`（`mech03b`）兜底 |
| **P1** | **钢骨村 H3 烟火气低模生活小件包（5 件共享现有 `apoc01` 图集，0 新增贴图）** | `glb/forma/` 或 `glb/synty-apocalypse/`：<br>① 铁皮风标与褪色布条杆<br>② 废旧车牌拼装围挡片（`2.0×1.0m`）<br>③ 晾晒草药木架<br>④ 炊烟铁桶炉灶<br>⑤ 缠胶带旧军用双筒望远镜挂件 | 每件 `≤ 350 tris` 水密低模，严格遵循 `60/30/10` 哑光做旧色板，兼容 `FT 通用 Prefab` 自动挂碰撞体 | 面向 `v0.2.2.0` 与 RPG 共用钢骨村母版；未入库前用程序化合批低模优雅回退 |
| **P2** | **水密 `Forma` 折断高压电塔桁架 + `lmg_hunter_quadruped` 腿甲细节升级版** | `glb/forma/ruined_power_pylon.glb`<br>`glb/forma/lmg_hunter_quadruped.glb`（v2） | 高压电塔镂空四脚铁架（`≤ 600 tris`）替代纯黑实心方柱；四足猎头加强液压杆/砖红肩甲与腹橙散热口，严守正典品字三目 + 7 轴机枪 + 红披风红线 | 面向 `v0.2.3.0+`；现阶段以程序化细桁架合批先行替换黑方柱 |

---

## 五、给 `Dev_FeiTuGameWorld` 与 `QA_FeiTuGameWorld` 的快速验收核对清单

- [ ] **进屋不降亮度核验**：步入 `B01`（`z=63` 与 `z=71`）实机截屏，画面中灰平均亮度相对室外降幅 **`≤ 12%`**，主角、承重柱、行军床、补给箱轮廓一清二楚，无炭窟死黑与刺眼惨白光斑。
- [ ] **零穿插零闪烁核验**：`B01` 承重柱顶面与屋顶留 `0.04m` 暗槽、门洞过梁无共面闪烁、白河断桥主角双脚踩在桥面且 L3 油桶完整立于桥面、`B05` 铁梯与斜坡间距 `≥ 1.6m` 且外墙非死黑。
- [ ] **角色质感核验**：主角与周村长/王大爷均走 LOD0 + `DoubleSide` 无肢体破洞、无 A-Pose、脚底有接触阴影、无 `POLICE` 警服、红披风为多段柔布不再是厚红板砖。
- [ ] **双视口 HUD 核验**：`1280×800` 调试按钮收纳进 `⚙ 调试` 折叠抽屉；`390×844` 显示单行折叠任务条 + 左下虚拟摇杆 + 右下 4 键触控簇；望远镜开镜态隐藏常规叙事框且竖屏读数框与控制栏间距 **`≥ 24px`** 零重叠；Boss 名称为「白河断桥 · 轻机枪猎头」。
- [ ] **VFX 池化与预算核验**：挥刀呈倾斜炽热渐变弧光、火花为速度拉伸细火星、翻滚与高台落地有软边扬尘、开箱为细微品质光柱 + 细光尘无锯齿大色块；钢骨村 **`DC ≤ 120`**（硬红线 `≤ 160`），连战 10 轮 `geometries / textures` 净增 **`+0 / +0`**。
