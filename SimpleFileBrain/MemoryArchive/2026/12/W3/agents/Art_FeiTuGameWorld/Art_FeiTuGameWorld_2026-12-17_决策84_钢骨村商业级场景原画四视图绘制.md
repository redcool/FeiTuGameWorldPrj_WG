# 工单：`T-GW-20261217-007`

- **agent**: `Art_FeiTuGameWorld`
- **标题**: `[P0·决策#84 战线A1 Wave2·待Designer规格书放行·零改码] 绘制 4 张商业级《钢骨村多视角场景原画稿》（硬切面 Lowpoly 废土美感）+ 4 合 1 总览展板呈人类终审`
- **priority**: `P0`
- **write_domain**: `art`
- **created**: `2026-12-17 13:55`
- **from**: `PM`

---

## 内容

> **执行门控**：✅ Wave 1 `Designer_FeiTuGameWorld T-GW-20261217-006` 产出的 `GD-GW-SCENE-CONCEPT-084`（`FeiTuGameWorld/SimpleFileBrain/GameDesign/决策84_钢骨村商业级场景立体地形与美术原画需求规格.md`）已于 `2026-12-17 14:02` 经 `PM_Ops_FeiTuGameWorld` 验收通过（90/100），本单现已正式翻 `[DISPATCHED]` 并 `add` 入列 `ad_ef13310f`，请立即开工！重点卡死 §3.1 三条退稿红线（硬切面 Lowpoly 商业概念质感、零平地单调、零 `03`/`719` 旗帜标语与现代霓虹、4 张单图 + 4 合 1 总览展板逐张 `read_file` 亲眼过关）。

### 一、人类主理人铁律（「没有原画，禁止开工！」）
人类主理人 `gamebox1` 明确要求：**「现在的场景离商业版很远，地表是大平面、重复度高，必须先出钢骨村的场景原画稿，没有原画过审禁止动场景！」**
本单目标：产出一套**真正达到商业级独立游戏艺术水准的 4 张《钢骨村场景原画稿》**（风格严格锁定为**高级硬切面 Lowpoly 废土美学**——干净的几何块面、丰富的立体起伏地形、错落有致的废土建筑剪影、电影级冷暖残阳光影层次，**既非糊泥塑、也非简陋灰盒、也非照片写实**），呈交人类主理人亲自审定！

### 二、必读依据
1. `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策84_钢骨村商业级场景立体地形与美术原画需求规格.md`（Wave 1 刚刚定稿的 4 个机位分镜与三层立体地貌规格）；
2. `../SimpleFileBrain/ArtDirection/废土宇宙视觉风格与低模质感总规范.md`；
3. `../SimpleFileBrain/WorldLore/canon/07-青岩地区第一幕七场景正典地理与自由探索拓扑.md`（严守西侧乱石断崖、北侧警戒铁网、东门荒原、零 719 旗帜、零混名）。

### 三、必交物清单（全部原画 PNG 存仓外 `../SharedAssets/`，严禁二进制进 Git！）
1. **4 张高清商业级场景原画 PNG**（调用工作室合法画图管线如 `agnes-ai-generation` 技能，严格 `16:9` 高清 `>= 1344×768`，存至 **`../SharedAssets/art-concepts/FeiTuGameWorld/scene_steelbone_v2_concepts/`**）：
   - `01_steelbone_aerial_valley_overview.png`：钢骨村避风山谷全景鸟瞰（西侧乱石断崖、三层高差地形与干涸排洪沟、B01~B05 错落铁皮混凝土建筑、残阳废土远景纵深）；
   - `02_steelbone_main_street_b01_b02_pov.png`：村中主街玩家低机位视角（自然起伏土路与石阶、B01 周村长台地棚屋与 B02 罗拓修械棚暖笼灯光、废车/干枯草丛/铁桶层次，彻底告别大平地）；
   - `03_steelbone_b05_watchtower_east_gate.png`：B05 车牌哨塔与东村口防线（废车牌护墙、木钢结构瞭望台、生锈路障与东门外废墟公路远景）；
   - `04_steelbone_b01_basement_boss_arena.png`：B01 20m 宽阔地下室 Boss 战场（粗犷地下混凝土立柱与钢梁、顶部通风井冷光斜射 + 壁挂暖笼灯冷暖对冲、暗哑铸铁排水格栅，电影级工业废土张力）。
2. **4 合 1 高清审图总览展板**：将 4 张原画拼接带清晰中文标题与图注，导出至 **`../SharedAssets/art-concepts/FeiTuGameWorld/scene_steelbone_v2_concepts/决策84_钢骨村商业级场景原画四视图总览.png`**（`1920×1080`）。
3. **纯 `.md` 交付规格书**：落盘 **`FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策84_钢骨村商业级场景原画交付与色彩光影拆解.md`**（`<= 120` 行，0 盘符），附每张原画的构图拆解、低饱和色板提取（天光/主光/背光/地表/建筑色号）与后续 3D 场景落地拆件建议（仅供原画过审后使用）。
4. **严格自检目检**：**必须亲眼 `read_file` 逐张查看全部 4 张原画 + 总览展板**！若任何一张出现「平坦无起伏大平地 / 现代干净都市 / 霓虹赛博发光 / 画面糊或畸变 / 违规 719 旗帜」，必须当场重生成直至真正达到商业级废土硬切面 Lowpoly 原画水准！

### 四、红线约束
- **严格零改业务代码**（`src/`、`tests/`、`package.json` 零触碰，版本稳守 `v0.4.0.1`）；
- 0 二进制文件进 Git、0 盘符、0 剧透、0 自行 Git、`SharedAssets/.git === False`、严禁触碰中台仓库；
- 完工后按 85 分反通胀基准自评（含诚实 `W`），置 `[REVIEWING]`，同步 `Agent同步状态-艺术.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261217-007-ART`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DISPATCHED]`
- **dispatched_at**: `2026-12-17 14:02`
- **completed_at**: （待填）
- **completion**: `0`

---

## 评价

- **S（优势）**: （待验收填）
- **W（不足）**: （待验收填）
- **O（机会）**: （待验收填）
- **T（风险）**: （待验收填）
