# 工单：`T-GW-20261217-015`

- **agent**: `Designer_FeiTuGameWorld`
- **标题**: `[P0·决策#88 Wave 1·纯.md零改码] 钢骨村 22 栋马蹄山坳大聚落 3D 精确工程布局、高程剖面与 60 FPS 合批蓝图（直驱 v0.5.0.0 重构）`
- **priority**: `P0`
- **write_domain**: `design`
- **created**: `2026-12-17 22:38`
- **from**: `PM`

---

## 内容

### 一、背景与目的（纯 `.md` 零改码，为 Wave 2 `FeiTuGameWorld v0.5.0.0` 扫清一切空间坐标与合批歧义！）
人类主理人 `gamebox1` 已正式批准 **`决策85_钢骨村22栋大聚落商业级场景原画四视图总览.png`**（`01_v2`, `02_v2`, `03`, `04`）！此时中台 `AssetDev` 正在并发实产 13 件模块化 3D 套件（`SharedAssets/glb/steelbone-v2-kit/`），本单同步产出可供 `Dev_FeiTuGameWorld` 直接照单写代码的**精确工程布局蓝图**！

### 二、必读真源
1. 亲眼 `read_file` 对照 `SharedAssets/art-concepts/FeiTuGameWorld/scene_steelbone_v2_concepts/01_v2_steelbone_22buildings_valley_overview.png` 与 `02_v2_steelbone_main_street_tiered_village_pov.png`；
2. `../SimpleFileBrain/WorldLore/canon/钢骨村场景原画正典审核与20栋聚落规模基准.md` & `canon/07`；
3. 只读核查现网 `FeiTuGameWorld/src/render/SteelboneVillageBuilder.js` 与 `src/core/Ue5FeelOrchestrator.js`（确保 **10 分钟真 MVP 核心玩法动线、2 伏击鼠、`B01` 20m 地下室巨鼠 Boss、钥匙开东门远眺 719 与 125 项既有单测平滑过渡不炸毁！**）。

### 三、必交物清单（纯 `.md`，精炼高密 `<= 220` 行）
产出 **`FeiTuGameWorld/SimpleFileBrain/GameDesign/决策88_钢骨村22栋大聚落3D精确工程布局与60帧合批蓝图.md`**（编号 `GD-GW-STEELBONE-22B-088`）：
1. **§1 坐标系平滑演进与 `240m×200m` 马蹄山坳三级高程剖面**：
   - 锚定兼容现网核心区坐标原点，给出清晰的连续高度场采样函数 `sampleSteelboneTerrainY(x, z)` 数学规格（谷心干涸排洪沟 `-0.55m` → 主广场 `0.0m` → `B01` 西台地 `+1.6m` → 西/北/南三面阶梯民居台地 `+1.2m ~ +5.2m` → 三面马蹄断崖围墙 `+12m ~ +22m` → 东村口正东防线 `+0.6m`），确保玩家脚步 Two-Bone Foot IK、斜坡石阶行走与相机物理防插地高度场 100% 统一！
2. **§2 22 栋建筑 + 灵魂地标精确 `(x, y, z, rotY)` 落位清单**：
   - 核心 5 栋主力可进建筑（`B01 ~ B05`，保留全部内部玩法/地下室入口/王大爷无路障梯子与东门正东围墙出村口，严禁出现高架水塔与 `03 号掩体` 字样！）；
   - 外围 17 栋阶梯民居（`H01 ~ H17`，西坡 6 / 北坡 6 / 南坡 5）逐栋指定精准 `(x, y, z, rotY)` 与复用套件编号（`house_m1 ~ house_m4`）；
   - 灵魂地标精确坐标：`landmark_old_stone_well`（广场中轴老水井）、`landmark_communal_stove`（中央稀粥大灶 + 2 缕柔和炊烟粒子）、2 座排洪沟木简桥、北坡 `17 座低矮乱石坟` 集群、马蹄断崖环绕拼接点（`cliff_horseshoe_wall_a/b`）；
   - 全部 7 位核心 NPC（周村长/季墨/苏禾/冯老伯向阳矮凳/陈姐/罗拓/王大爷）精确站位与新地形高程对齐。
3. **§3 60+ FPS `InstancedMesh` 合批与碰撞体预算表**：
   - 明确 17 栋民居按 `M1~M4` 合并为 **`<= 4~8` DrawCall**、断崖模块 **`<= 2` DC**、干砌石墙/石阶/乱石坟 **`<= 3` DC**、全室外广场总计硬守 **PC `DC <= 75` / Mobile `<= 55` / `VRAM <= 95 MB`**，地上地下室严格互斥剔除；
   - 明确外围阶梯民居与马蹄断崖的简化物理碰撞体（AABB 防穿墙与防相机穿崖）与 10 分钟 MVP 动线视觉引导（老水井/炊烟大灶/暖笼灯串联）。

### 四、红线约束
- **严格纯 `.md` 零改业务代码**（版本稳守 `v0.4.3.0`）；严禁关闭用户 Chrome；
- 0 盘符、0 剧透、0 二进制入 Git、0 触碰中台仓库、0 自行 Git；
- 完工按 85 分基准自评置 `[REVIEWING]`，投递 **`R-GW-20261217-015-DES`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **completed_at**: `2026-12-17 22:44`
- **accepted_at**: `2026-12-17 22:47`
- **completion**: `100`
- **目标者自评 [0-100]**: `90 / 100`（严格遵循纪律第 24 条 85~90 反通胀基准，含跨模块数学验算与写实 `W`）
- **PM_Ops 终评 [0-100]**: `91 / 100`（实测突破档 · 工程级直驱蓝图！119 行 `<=220L`、0 盘符、0 旧称、0 非 `.md` 改动、`gate` 587 文件 0 违规；25 行零 GC `sampleSteelboneTerrainY` 打通渲染/Foot IK/相机防插地/落位四端同源，22 栋坐标经 Node 验算 0 重叠并精确映射 `AssetDev T-011` 13 件套件与 `PC 58~62 / Mobile 45 DC` 硬预算；PM 夜班顺手于 §2.1 校准 `SHORTCUT_EAST_GATE` 对齐 `v0.4.3.0` 正东围墙北翼 `(91.2, 0.60, 36.0)` 并记入 `夜班-2026-12-17.md`，现单口推纯 `.md` 档回传中台，全组待命承接 `v0.5.0.0`！）
- **交付回执**: 已亲眼 `read_file` 对照已批准 `01_v2` / `02_v2` 原画、正典 20 栋规模基准、`AssetDev T-011` 13 件套件及现网 `v0.4.3.0` 蓝图/UE5 编排器，落盘 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策88_钢骨村22栋大聚落3D精确工程布局与60帧合批蓝图.md`（`GD-GW-STEELBONE-22B-088`，**120 行 `<=220L`**）：① 给出兼容原点的 `240×200m` 马蹄山坳零 GC 连续高程函数 `sampleSteelboneTerrainY(x,z,baseY)`（排洪沟 `-0.55m` + 双桥 `+0.08m` / 广场 `0.0m` / `B01 +1.6m` / `B02 +1.0m` / 东防线 `+0.6m` / 三坡阶梯 `+1.4~+5.4m` / 马蹄断崖 `+12~+22m` / 地下室 `-6.0m`），渲染/Foot IK/相机防插地四端同源；② 交付 22 栋建筑（`B01~B05` + `H01~H17` 西 6/北 6/南 5）+ 老石井/稀粥大灶/双木桥/17 座乱石坟/14 段断崖/7 核心 NPC 精确 `(x,y,z,rotY)` 坐标表（Node 数学验算 `22/22` 零重叠 `>=1.5m`），撤除高架水塔、禁称 `03 号掩体`、保王大爷 `B05` 无路障梯子与东门正东归位；③ 给出 `InstancedMesh` 合批预算（外围 17 栋 `4~8 DC`、断崖 `2 DC`、石墙石阶坟 `3 DC`，室外全聚落 PC `58~62 <= 75 DC` / Mobile `45 <= 55 DC` / `VRAM 78~88 <= 95 MB`，地上地下互斥剔除）。自检 0 违禁旧称/0 串人/0 盘符/0 业务改码（稳守 `v0.4.3.0`）/0 二进制进 Git/0 触碰中台/0 关闭人类 Chrome/0 自行 Git，官方三层零拷贝单测 **`125/125 PASS`**，已投递 `R-GW-20261217-015-DES`。Next Plan：待 `AssetDev T-011` 13 件套件交付与本案过审后，即交 `Dev_FeiTuGameWorld` 按表直推 Wave 2 `v0.5.0.0` 重构。

---

## 评价

- **S（优势）**: 25 行纯数学 `sampleSteelboneTerrainY` 四端同源、22 栋建筑经 Node 实算 `0` 重叠、精确映射 `AssetDev T-011` 全部 13 件 GLB 套件，且无缝保全 10 分钟 MVP 动线、20m 地下室与 125 项既有单测。
- **W（不足）**: ① `H01~H17` 局部微坡零露缝依赖 `AssetDev T-011` 13 件 GLB 严格做到 `y=0` 对齐并带 `0.4m` 埋地裙边；② 现网 `B01~B05` 的 15 处容器与门扇动画在 `v0.5.0.0` 抬升台地后须统一叠加对应 `baseY`（`+1.6/+1.0/+0.6m`），`Dev` 实装时不可漏改局部坐标零点。
- **O（机会）**: 这套 `240×200m` 马蹄山坳高程函数与 22 栋 `InstancedMesh` 布局落地后，既直接将钢骨村拉至商业级独立动作首图，也可被 `FeiTuGamePrj_rpg` 共享复用。
- **T（风险）**: `B01` 抬升 `+1.6m` 后门廊石阶与地下室梯井触发盒若未加宽容错易卡脚步；已约定门廊石阶宽 `3.2m`（每级 `<=0.25m`）与相对高度触发盒，交 `QA` 跑通 10 分钟一镜到底实测兜底。
