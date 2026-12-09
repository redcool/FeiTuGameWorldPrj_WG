# 《废土中的正义》（`FeiTuGameWorld`）动作版「钢骨村全貌」H3 标杆提示词与特色打磨方案

> **文档编号**：`GD-GW-SB-H3-001` · **对应工单**：`T-GW-20261209-009`（决策 #39 · P0）  
> **编制角色**：`Designer_FeiTuGameWorld`（废土中的正义·策划） · **下游直落**：`Dev_FeiTuGameWorld`（`T-GW-20261209-010` · `v0.2.4.0`） & `QA_FeiTuGameWorld`（`v0.2.4.0` 终验）  
> **阶段策略锁定**：严格执行人类 `gamebox1` 决策 #39——**暂不推进村外后续剧情发展，把钢骨村打磨到精品水准**；充分吸收 RPG 版钢骨村的 4 项亮点（四面严密围合、丰富村民 NPC 生态、室内点睛暖色头灯与空中微尘、强方向感目标罗盘与头顶名牌/`?`/`!`），同时凸显动作版独有的**立体攀爬探索特色**！  
> **上位依据与实码核验**：
> - H3 语法规范：`h3-prompt-writing`（`references/base-en.txt`）& `../../../SimpleFileBrain/GameDesign/MiniMax-H3玩法纵向切片使用手册.md`
> - 正典真源：`../../../SimpleFileBrain/WorldLore/canon/01~04`（严守正典真名：林川 / 周村长 / 罗拓 / 王大爷 / 陈姐 / 丁兰 / 王磊 / 陈小曼 / 冯老伯 / 季墨 / 苏禾 / 张远 / 石头 / 林烈 / 天启；0 历史旧称、0 提前剧透）
> - 现网实码与场景配置：只读核对 `content/data/scenes/steelbone_village.scene.json`、`src/sim/SteelboneVillageBlueprint.js`、`src/ui/ApocalypseHudController.js` 与 `index.html`（0 业务代码改动、0 二进制）

---

## 一、动作版（`GameWorld`）vs 回合版（`RPG`）钢骨村特色差异化定位

两款游戏共享同一世界观下的「钢骨村」正典骨架（`B01~B05`、村后 17 座石坟、东村口废钢筋防线），但在空间尺度、探索韵味与视觉焦点上必须做出**一眼可辨的「一村两味」差异化定位**，绝不做成同质化换皮：

| 对比维度 | **「废土中的正义RPG」**（`FeiTuGamePrj_rpg` · 回合制） | **《废土中的正义》动作版**（`FeiTuGameWorld` · 本作核心特色） |
| --- | --- | --- |
| **核心聚落定性** | **紧凑机甲整备堡垒（`0.65×` 箱庭）**：强调 47 人慢热群像、营地补给打造、东风-07 停机整备仪式感 | **四面严密围合的废土立体动作探索聚落（`1.0×` 动作尺度 `82.5m × 84.5m`）**：强调高低差立体穿行、可攀爬铁梯/斜坡/哨塔、绕墙巷战掩体与开阔安全的家园呼吸感 |
| **空间层次与动线** | 45° 斜俯视同屏可读 2~3 栋地标，以平层点对点对话/打造/切战为主 | **三层立体纵深动线**：底层巷道与 5 栋可进建筑（含 `B04` 暗门、`B03` 破窗）→ 中层 `B05` 铁梯/斜坡登顶 `3.56m` 瞭望台 → 高台远眺整座围合村落与东门荒原，天然服务翻滚、攀爬、下落与望远镜标定 |
| **视觉锚点与氛围** | 偏紧凑温情营地烟火气，中后期机甲停机架为核心焦点 | **「中心篝火广场 + 东口高耸车牌哨塔 + 村后 17 座肃穆石坟 + 四面废土复合围防」**四大强视觉锚点；清晨冷灰微金阳光下漂浮轻柔废土微尘；室内用**暖色工业笼式头灯点睛**且严守**进屋不压暗整体亮度** |
| **NPC 与指引节奏** | 慢热长对话、全屏立绘对话框与多分支任务列表 | **边跑边演零弹窗**：`10~14` 位活态村民错落分布（守灶/修械/晒药/巡逻/闲聊，头顶轻巧名字框与 `?`/`!` 状态图标）+ **顶部高辨识军用方位罗盘**实时标定主线目标与距离，动作玩家永不迷路 |
| **正典时期红线** | 承接中后期营地整备与人机乘降成长 | 序章严守**纯徒步林川**：不提前停放东风-07、广场不挂 719 红旗（挂褪色警戒布条与铁皮风标）、张远抵达前不摆灰瞳婴儿石头 |

---

## 二、标准 MiniMax H3「动作版钢骨村全貌」多视角提示词包（3 支）

> **H3 语法自检声明**：以下 3 支提示词严格遵循 `h3-prompt-writing`（`references/base-en.txt`）与《MiniMax-H3 玩法纵向切片使用手册》——纯 `T2VA` 零依赖直出格式、完整三段字段（`integrated_multimodal_description` / `overall_soundscape` / `non_diegetic_music`）、纯英文镜头与音画描述 + 原始中文台词 `<d>[Chinese] ...</d>` 与屏显文字 `"..."`、无抽象情绪词、锁定 Synty Polygon 实时 WebGL2 低模画风。建议本机 ComfyUI 出片分辨率 **`1280×720` @ `24fps`**（开启原生 32kHz 音频），成品存至 **`openGamePrj/SharedAssets/design-slices/SteelboneActionGW/`**（**严禁入 Git**）。

| 编号 | 切片主题 | 模态 / 时长 | 对应 `v0.2.4.0` 验收打磨重点 | 建议落盘文件名 |
| :---: | --- | :---: | --- | --- |
| **`GW-SB-01`** | **钢骨村全貌俯瞰航拍长镜** | `T2VA` · `10.00s` | 四面严密围合边界、`B01~B05` 立体错落与铁梯/斜坡、中心篝火、东大门与全村漂浮微尘 | `GW_SB01_overview_enclosed_village.mp4` |
| **`GW-SB-02`** | **动作主角村道与室内穿行跟拍** | `T2VA` · `10.00s` | `10~14` 位烟火气村民与头顶名牌/`?`、顶部强军用罗盘、进屋不降亮度 + 暖色工业头灯点睛 + 空中微尘 | `GW_SB02_street_npc_warm_interior.mp4` |
| **`GW-SB-03`** | **高台哨塔攀爬远眺与立体动线切片** | `T2VA` · `8.00s` | `B05` 锈蚀铁梯攀爬登顶 `3.56m`、俯瞰围合全村立体纵深、顶部罗盘方向指引与望远镜远眺 | `GW_SB03_watchtower_climb_vista.mp4` |

---

### 提示词 1（`GW-SB-01`）：钢骨村全貌俯瞰航拍长镜（`10.00s` · `T2VA`）

```text
integrated_multimodal_description: [Shot 1] 3D CG stylized low-poly wasteland video game gameplay footage, Synty Polygon faceted low-poly geometry with crisp flat-shaded edges and weathered matte textures, clean real-time Three.js WebGL2 lighting, subtle ACES filmic contrast, muted industrial color palette, zero cyberpunk neon, and crisp full-frame readability. Opening from a high aerial wide shot above the northern slope at pale ash-tinted sunrise, fine sunlit dust motes drift gently through cool grey-gold morning air over a tightly enclosed wasteland survivor settlement. A continuous aerial Tracking Shot pedestals down with large amplitude and pushes in at slow speed across the entire fortified village perimeter: weathered rock slopes and rusted barbed wire seal the northern ridge behind seventeen stone graves and gnarled dead trees; tire walls, corrugated metal barricades, and rock berms close off the western edge; wrecked car hulks and stacked sandbags form a continuous southern defense line; and double welded-rebar fences flank a heavy sliding steel eastern gate beside a 3.5-meter rebar watchtower wrapped in mismatched license plates. Inside the enclosed compound, five distinct flat-roofed and corrugated-iron buildings sit around a central dirt square anchored by a crackling stone-ring bonfire, a baking drum oven, a faded dark-red warning cloth pole, and a double-sided wooden signpost. Bolted steel ramps and a rusty iron climbing ladder emphasize vertical rooftop action routes, while a dozen weathered villagers stand, tend the oven, hang dried herbs, and patrol the inner dirt lanes. Across the top center of the screen, a sleek translucent dark-steel military compass bar displays "W  N  E  S" tick marks with a bright amber objective marker reading "★ B05哨塔 38m". As the camera arcs smoothly with small amplitude over the central bonfire toward the eastern watchtower and sliding gate, dust motes glint softly in low morning sunbeams while the vast ruined wasteland stretches beyond the fortified eastern perimeter.

overall_soundscape: A dry morning breeze sweeps steadily across corrugated roofs and barbed-wire fences, rattling loose sheet metal and snapping faded cloth warning strips. Below, the central bonfire crackles softly amid distant hammering from the workshop, muffled footsteps on packed dirt, and the faint creak of an iron wind vane.

non_diegetic_music: Sparse plucked acoustic-guitar notes at a slow tempo, joined midway by a low sustained cello fifth and light metallic rim taps that swell gently before tapering off at the end.
```

---

### 提示词 2（`GW-SB-02`）：动作主角村道与室内穿行跟拍（`10.00s` · `T2VA`）

```text
integrated_multimodal_description: [Shot 1] 3D CG stylized low-poly wasteland video game gameplay footage, Synty Polygon faceted low-poly geometry with weathered matte surfaces, clean real-time Three.js WebGL2 lighting, zero camera lag, and crisp full-frame game readability. Framed in a steady centered third-person Tracking Shot behind a 19-year-old wasteland scout in a dark-olive survival jacket with a weathered machete gripped cleanly in his right hand, the camera follows him at normal speed along the sun-dappled central dirt lane of the enclosed steelbone village as fine pale-gold dust particles float lazily through the air. A clean translucent top-center military compass displays scrolling "N  E  S  W" bearings with an amber star marker reading "★ 罗拓 18m". Passing a smoking drum oven on the left, a middle-aged village cook woman in a worn apron with a small crisp nameplate overhead reading "丁兰" turns slightly while an older sentry patrolling nearby carries a faint nameplate reading "冯老伯". Ahead beside the olive-green corrugated iron lathe workshop bearing a stenciled sign reading "B02 旧车床修械棚 · 罗拓", a young mechanic apprentice waves briefly while an amber overhead quest icon reading "?" floats cleanly above the head of the workshop smith inside. [Shot 2] At 00:04.800, the camera cuts to a smooth centered Tracking Shot pushing in with small amplitude as the scout steps cleanly across the wide open doorway into the lathe workshop interior. Overall ambient daylight brightness remains crisp and clear without plunging into darkness, while two hanging industrial caged overhead lamps glow with warm amber light pools across the steel lathe, tool racks, and supply crate as tiny dust specks drift through the warm lamp halo. Near the back bench, the steady middle-aged smith with a low, calm voice (S1) looks up from the lathe and says: <d>[Chinese] 砍刀卷刃了就放台子上磨利，负重别超过十公斤。</d> The top-center compass updates smoothly to show "★ 车床修械台 4m" as the scout halts beside the lit workbench.

overall_soundscape: Boots crunch briskly across packed gravel past the soft crackle of a baking stove and faint village chatter. Crossing the metal threshold, footsteps shift to resonant concrete beneath the quiet hum of warm overhead industrial lamps and the dry clink of steel tools on a workbench.

non_diegetic_music: A muted low bass pulse at a moderate 88 BPM tempo paired with soft brushed percussion, holding steady at low volume through the doorway transition.
```

---

### 提示词 3（`GW-SB-03`）：高台哨塔攀爬远眺与立体动线切片（`8.00s` · `T2VA`）

```text
integrated_multimodal_description: [Shot 1] 3D CG stylized low-poly wasteland video game gameplay footage, Synty Polygon faceted low-poly geometry with weathered matte textures, clean real-time Three.js WebGL2 lighting, and zero cyberpunk neon. Framed in a centered third-person Tracking Shot at the base of the 3.5-meter rebar-and-license-plate eastern watchtower beside a faded sign reading "B05 东村口瞭望哨塔", the 19-year-old wasteland scout grips the rusty iron ladder rungs and climbs briskly hand-over-hand as the camera pedestals up smoothly at normal speed behind his center. Below on the packed dirt lane, a left-arm-amputee older sentry with a crisp overhead nameplate reading "王大爷" and a bright green completion icon reading "!" stands beside a hanging license-plate alarm gong. Reaching the top deck at 00:03.200, the scout steps firmly onto the open watchtower platform beside a tripod-mounted field scope and a weathered steel loot crate. [Shot 2] At 00:03.800, the camera cuts to an elevated wide Arc Shot sweeping clockwise with medium amplitude at slow speed around the scout atop the watchtower. Fine sunlit wasteland dust motes drift across the bright morning air, revealing the full vertical silhouette of the enclosed village below: rooftops, access ramps, the crackling square bonfire, smoking oven, strolling villagers, and the continuous four-sided rebar, sandbag, and wrecked-car perimeter opening only at the heavy sliding eastern gate toward the ruined highway beyond. At the top center of the screen, the military compass bar glides smoothly toward "E" with a highlighted marker reading "★ 东村口 16m" as the scout raises battered binoculars to scan the hazy eastern horizon.

overall_soundscape: Metal boots clang rhythmically up rusty iron ladder rungs before thudding solidly onto the steel watchtower deck. Higher morning wind whistles across the open license-plate parapet while faint village sounds drift up from below, followed by the crisp click of binoculars lifted into place.

non_diegetic_music: Sustained low strings at a slow tempo joined by a single distant brass horn note that rises softly during the elevated panoramic sweep.
```

---

## 三、钢骨村立体围合、丰富 NPC、室内头灯与空中微尘落盘清单（供 `Dev 010` 1:1 实装）

> **性能与可编辑性总控**：现网 `v0.2.3.0` 钢骨村稳态 `DC = 97 / 105`。本轮新增全部围合静态件走 `InstancedMesh` 合批（`+4~8 DC`）、新增 6 名 NPC 与既有 50 骨模型共享图集与动画库（`+8~12 DC`）、室内头灯合批灯罩（`+2~3 DC`）、空中微尘单 `Points`（`+1 DC`），全村稳态控制在 **`DC ≤ 125`**（远低于 `160` 红线），显存净增严格 **`+0 / +0`**。

### 3.1 四面完整围合边界补强清单（全部纳入 `content/data/scenes/steelbone_village.scene.json` 可被 `?ftEditor=1` 选中微调与 `Ctrl+S` 落盘）

**封闭边界几何框定**：**`x ∈ [10.0, 92.5]`（宽 `82.5m`） × `z ∈ [11.0, 95.5]`（深 `84.5m`）**，完整囊括 `B01~B05`、`B03` 东侧外院演练区 `(82.5, 42.0)` 与村后 17 座石坟 `(34~66, 86~92.5)`，**唯一正规出村通道锁定为东大门 `VILLAGE_EAST_GATE`（`x = 92.5, z ∈ [21.5, 30.5]`）**！

| 对象 ID（入 `steelbone_village.scene.json` `objects[]`） | 方位与覆盖范围 | 中心 `[x, y, z]` / 尺寸 `[sx, sy, sz]` | 推荐视觉组合（商资 / 无商资同源） | 关键防呆与视线约束 |
| --- | --- | --- | --- | --- |
| **`PERIM_EAST_NORTH_1`** | 东墙北段 1（紧接既有 `east_gate_wing_north` 终点 `z=42.5`） | `[92.5, 0, 55.75]`<br>`[1.2, 3.0, 26.5]`（`z: 42.5..69.0`） | `SM_Prop_Wall_Wire_01` 连续钢筋网 + 混凝土墩 + 1 件 `SM_Prop_Shipping_Container_01.lod1`（居中偏北做动作掩体轮廓） | **高度 `≤ 3.0m` 且起自 `z=42.5`**，100% 避开 `B05` 哨塔 `5×` 望远镜看东废墟张远 `(168, 1.4, 38)` 视线走廊！ |
| **`PERIM_EAST_NORTH_2`** | 东墙北段 2（直抵东北角 `z=95.5`） | `[92.5, 0, 82.25]`<br>`[1.2, 3.0, 26.5]`（`z: 69.0..95.5`） | 钢筋铁丝网 + 锈铁波纹挡板 `SM_Prop_Barricade_Corrugated_01` + 混凝土底座 | 距 `B03` 东墙 `x=80` 留 `12.5m` 演练外院，零挤压 |
| **`PERIM_SOUTH_WEST`** | 南防线西段（`x: 10.0..34.0`） | `[22.0, 0, 11.0]`<br>`[24.0, 2.5, 1.8]` | 串联既有废车 `(22, 13)` + `SM_Prop_Wall_Junk_Car_01` + `SM_Prop_Sandbag_Wall_01` | 与西防线南端 `(10.0, 11.0)` 交叠 `0.8m` 零逃逸缝隙 |
| **`PERIM_SOUTH_MID`** | 南防线中段（`x: 34.0..66.0`） | `[50.0, 0, 11.0]`<br>`[32.0, 2.5, 1.8]` | 串联既有废车 `(42, 12)/(58, 12.5)` + 混凝土隔离墩 + `SM_Prop_Barricade_Wired_01` | 距 `B04` 南墙 `z=23` 留 `12m` 南向缓冲空地 |
| **`PERIM_SOUTH_EAST`** | 南防线东段（`x: 66.0..92.5`） | `[79.25, 0, 11.0]`<br>`[26.5, 2.6, 1.8]` | 串联既有废车 `(82, 13.5)` + 沙袋掩体 + 钢筋栅栏，严密咬合既有 `east_gate_wing_south` (`z=10.5`) | 距 `B05` 南墙 `z=21` 与西斜坡 `z=21.2` 留 `10m` 净空 |
| **`PERIM_WEST_SOUTH`** | 西防线南段（`z: 11.0..53.0`） | `[10.0, 0, 32.0]`<br>`[2.0, 2.8, 42.0]` | 废土岩土缓坡（`SM_Env_Rock_01` 岩簇）+ `SM_Prop_TireWall_01` 轮胎墙 + 破损铁丝网 | 距 `B04` 西墙 `x=26` 留 `16m`，距 `B02` 西墙 `x=19` 留 `9m` |
| **`PERIM_WEST_NORTH`** | 西防线北段（`z: 53.0..95.5`） | `[10.0, 0, 74.25]`<br>`[2.0, 2.8, 42.5]` | 波纹锈铁板 + 废土岩堆 + `SM_Prop_Wall_Wire_Damaged_01` | 与北防线西端 `(10.0, 95.5)` 交叠闭合，无漏缝 |
| **`PERIM_NORTH_WEST`** | 北防线西段（`x: 10.0..51.0`） | `[30.5, 0, 95.5]`<br>`[41.0, 2.7, 2.0]` | 北坡碎石土堤 + 低矮镂空锈铁丝网 + 4 棵 `SM_Env_Tree_Dead_01` 枯树剪影 | 包容 17 座石坟（`z≤92.5`），保留北坡远眺荒原天际通透感 |
| **`PERIM_NORTH_EAST`** | 北防线东段（`x: 51.0..92.5`） | `[71.75, 0, 95.5]`<br>`[41.5, 2.7, 2.0]` | 北坡碎石土堤 + 铁丝网 + 枯树 + 东北角混凝土岗墩 `(92.0, 95.0)` | 严密闭合东北角，实体 AABB 全量接入 `BuildingCollisionAndZoneSystem` 与 `ai-kit` 寻路网格 |

> **实体防漏单测要求**：在 `BuildingCollisionAndZoneSystem` 同步消费 `steelbone_village.scene.json` 的全部 `PERIM_*` 碰撞体，确保玩家在东门锁定状态下向南/西/北/东北任意方向冲刺或翻滚 **100% 无法越出 `[10.6..91.8] × [11.9..94.5]` 围合区**，仅当 `FLAG_VILLAGE_EXIT_UNLOCKED = true` 东大门滑开后可经东门出村！

---

### 3.2 丰富村民 NPC 生态扩充表（常驻 `10` 位 · 张远抵达后全村可见 **`13` 位** · 全部正典有名有姓）

> **全员硬门禁**：① 全部 LOD0 + `THREE.DoubleSide` + `groundObjectToFloorY(0)` + 脚底接触阴影 + 真实自然 `Idle`/`Walk` 动画（严禁 A-Pose、严禁悬浮）；② 严守与所有门洞、铁梯、斜坡及陈姐护送主道（`z ≈ 34.2~35.5`）留足 `≥ 1.5m` 安全净距（0 挡门、0 叠模）；③ 新增 6 位生态村民全部采用 `02-人物与势力志.md` 正典钢骨村原住民人名（**严禁提前摆放石头**）。

| 序号 | `npcId` | 正典姓名与生态定位 | 站位 `[x, y, z]` & 朝向 `rotY` | 商资模型 + 图集 / 无商资区分色 | 行为动作与防挡门核验 | 轻量短气泡台词（`bark` 12~24 字） |
| :---: | --- | --- | --- | --- | --- | --- |
| 1~4 | *既有常驻 4 位* | **周村长**(`B01`) / **罗拓**(`B02`) / **王大爷**(`B05`) / **陈姐**(`B04`) | 保持现网精确坐标不变 | 保持现网配置 | 保持既有任务/故事脚本链路 | 沿用既有正典对话，挂载新头顶名牌与 `?`/`!` |
| 5~7 | *既有抵达 3 位* | **张远** / **干瘦男同伴** / **短发女流民（怀抱石头）** | `FLAG_ZHANGYUAN_ARRIVED` 后显现，东门 → 随陈姐进 `B04` 诊所 | 保持 `v0.2.3.0` 验收通过配置 | 保持 `ch0_zhangyuan_arrival.story.json` 零回归 | 保持既有正典台词，入诊所后自动切为「B04 诊所」标签 |
| **8** | **`npc_ding_lan`** | **丁兰** · 广场守灶大娘（烤饼炉） | **`[43.2, 0, 51.0]`**<br>`rotY: 0.90` | `SM_Chr_Waitress_Female_01` + `apoc02` / 无商资：暖褐围裙 `#7D5E46` | 守灶自然待机 `villagerIdle` + 轻微周期转身看火；距烤饼炉 `(44.2,50.2)` `1.28m`，不挡广场通行 | `「麦饼刚出炉，北风硬，出村前记得揣两块！」` |
| **9** | **`npc_wang_lei`** | **王磊** · B02 修械学徒青年 | **`[35.2, 0, 49.4]`**<br>`rotY: -1.10` | `SM_Chr_Teen_Male_01` + `apoc03` / 无商资：工坊灰蓝夹克 `#4E5D6B` | `synty-locomotion/anim_crouch_idle`（蹲检零件）或 `idle`；距 `B02` 东门 `(33,52)` `3.4m` 零挡门 | `「罗叔教的碳化硅打磨法真管用，刀刃利了不少。」` |
| **10** | **`npc_chen_xiaoman`** | **陈小曼** · B04 晒药学徒 | **`[37.6, 0, 35.6]`**<br>`rotY: -2.40` | `SM_Chr_Nerd_Female_01` + `apoc01` / 无商资：浅药白灰褂 `#9AA39C` | `villagerIdle` 整理晾药架；距晒药架 `(36.6,34.4)` `1.56m`、距 `B04` 北门 `(32,33)` `6.2m` 零挡护送道 | `「这批苦艾晒干了，刘婶说防辐射药剂还差两味。」` |
| **11** | **`npc_feng_hunter`** | **冯老伯** · 村东哨岗老猎人（轻巡逻） | **巡逻往返：`<br>`[60.5, 0, 38.5]` ↔ `[60.5, 0, 45.5]`** | `SM_Chr_Hunter_Male_01` + `apoc02` / 无商资：枯绿旧猎装 `#55614C` | 两点慢速安全巡逻（`1.2m/s`，两端各驻留 `4s` 播 `idle` 警戒），全程位于 `z∈[38.5,45.5]`，**零干扰陈姐 `z≈35.5` 护送路线与 `B03`/`B05` 门洞** | `「东坡草动得不对劲，昨晚听见外头有铁爪刮地。」` |
| **12** | **`npc_ji_mo`** | **季墨** · B01 西侧记录员 | **`[42.2, 0, 58.0]`**<br>`rotY: 0.70` | `SM_Chr_Homeless_Male_01` + `apoc04` / 无商资：深岩灰长衫 `#585B60` | `villagerIdle` 低头核账微抬头；位于 `B01` 西南角开阔坪，距 `B01` 防爆门 `8.0m` 零挡门 | `「四十六口人的口粮账都在脑子里，少一斤都过不了冬。」` |
| **13** | **`npc_su_he`** | **苏禾** · 广场风标旁晶体工匠（闲聊） | **`[55.4, 0, 53.2]`**<br>`rotY: -0.90` | `SM_Chr_Scout_Female_01` + `apoc01` / 无商资：沙灰短袄 `#7E776B` | `idle` 面向中心篝火与过路林川；距旗杆 `(53.8,54.0)` `1.79m`、距出生点 `(50,50)` `6.3m` 视野极佳 | `「风向偏北了……林川，今天轮到你上 B05 值守？」` |

---

### 3.3 `B01~B05` 室内暖色头灯锚点与全村空中废土漂浮微尘参数表

#### A. 室内点睛暖色头灯规格（**铁律：严禁压暗室内环境亮度！**）

> **光照红线重申**：`B01~B05` 的 `ZoneAtmosphereVolume` 必须保持 `sunIntensity = 1.45` / `hemiIntensity = 0.88` / `fogDensity = 0.0058` 与室外同亮度级。暖色头灯只做**「实体灯具点睛 + 局部暖光色温层次」**，彻底告别无源漂浮照明与单调惨白！

- **统一工业笼式头灯构件（全村合批 `≤ 3 DC`，支持 `--no-commercial` 同源呈现）**：
  - 吊杆/壁臂（`0.06×0.36×0.06m`, `darkSteel`）+ 搪瓷圆/梯形灯罩（`0.42×0.14×0.42m`, `workshopMetal`）+ 暖琥珀自发光灯芯（`#FFCF87`, `emissive: #F59E0B`, `emissiveIntensity: 1.65`）+ 极柔和半透明暖光微晕锥（`ConeGeometry(0.95, 1.5, 8, 1, true)`, `#F7CFA0`, `opacity: 0.12`, `AdditiveBlending`, `depthWrite: false`）。
- **精确锚点清单（全部留足屋顶净距，零穿顶、零 Z-fighting）**：

| 建筑 | 灯具 ID | 锚点坐标 `[x, y, z]` | 点光源颜色 / 强度 / 半径 / 衰减 | 视觉点睛焦点 |
| :---: | --- | :---: | :---: | --- |
| **`B01`** | `LAMP_B01_FRONT` / `LAMP_B01_BACK` | `[50.0, 3.35, 63.2]`<br>`[50.0, 3.35, 71.8]` | `#F7CFA0` · `int 2.2` · `dist 13` · `decay 1.5`<br>`#F2BA78` · `int 2.0` · `dist 13` · `decay 1.5` | 照亮防爆门前厅承重柱与地窖深处应急补给箱/收音终端 |
| **`B02`** | `LAMP_B02_MAIN` / `LAMP_B02_LATHE` | `[27.2, 4.10, 52.0]`<br>`[22.6, 2.85, 54.4]` | `#F5C78E` · `int 2.3` · `dist 14` · `decay 1.5`<br>`#84D4F4` · `int 1.3` · `dist 9` · `decay 1.6` | 主工坊暖黄工位光 + 车床台面一抹克制冷青对照 |
| **`B03`** | `LAMP_B03_WEST` / `LAMP_B03_EAST` | `[70.4, 3.55, 54.0]`<br>`[76.6, 3.55, 54.0]` | `#F0C082` · `int 2.0` · `dist 12` · `decay 1.5`<br>`#EBB778` · `int 1.9` · `dist 12` · `decay 1.5` | 勾勒“日”字废铁货架通道与高熵零件箱金属轮廓 |
| **`B04`** | `LAMP_B04_HALL` / `LAMP_B04_WARD` | `[32.2, 3.18, 30.6]`<br>`[31.5, 3.12, 25.4]` | `#F6DFBE` · `int 2.1` · `dist 12` · `decay 1.5`<br>`#CBE8D6` · `int 1.6` · `dist 11` · `decay 1.5` | 诊所前厅温润暖白光（映衬陈姐与张远 3 人安顿区）+ 后室淡药绿补光 |
| **`B05`** | `LAMP_B05_WEST` / `LAMP_B05_EAST` | `[73.2, 2.75, 25.8]`<br>`[78.8, 2.75, 25.8]` | `#F5C284` · `int 1.9` · `dist 11` · `decay 1.5`<br>`#F5C284` · `int 1.9` · `dist 11` · `decay 1.5` | 避开中央核心柱 `(76, 26)`，双侧点亮底层弹药箱与军械箱 |

#### B. 全村空中轻柔废土漂浮微尘规格（`AmbientWastelandDust` · 1 DC · 零 GC）

| 参数项 | 精确规格值 | 工程与体验意图 |
| --- | --- | --- |
| **承载载体与预算** | 单份预分配 `THREE.Points`（`1 DrawCall`），桌面端 **`180` 颗** / 竖屏移动端 **`110` 颗** | 零每帧 `new`、显存净增严格 **`+0 / +0`**，极轻量不拖累 WebGL2 60fps |
| **粒子贴图** | 启动期 `64×64` OffscreenCanvas 径向高斯软圆 `softDustTex`（与扬尘/火花共用或 `<8KB` 单张） | 彻底消灭方形硬边锯齿，呈自然阳光微尘颗粒感 |
| **环绕空间盒** | 以玩家 XZ 为中心的局部循环体：`宽 56m × 深 56m × 高 [0.4m, 6.8m]`（越界按轴取模折返，接入 `onOriginShifted`） | 全村地面、屋顶、B05 哨塔二层 `y=3.56m` 与室内窗光区均能稳定看见微尘 |
| **色彩与透明度** | 顶点色双调混配：`70%` 暖尘微金 `#DFD5C2` + `30%` 灰烬冷白 `#C2C9CC`；`opacity: 0.34`、`size: 0.11m`、`sizeAttenuation: true`、`depthWrite: false` | 贴合清晨日出与室内暖灯呼吸感，绝不喧宾夺主做成暴风雪 |
| **运动规律与望远镜避让** | 水平微风漂移 `vx = +0.36 m/s, vz = +0.18 m/s` + 竖向轻浮 `vy = sin(t * 0.75 + phase) * 0.14 m/s`；望远镜开镜态自动降透明度至 `0.12` | 柔和流动、零晕动感，开 `5×` 望远镜不干扰远景剪影辨识 |

---

## 四、强方向感顶部军用罗盘指引 + NPC 头顶小名字框与 `?`/`!` 图标规格

### 4.1 顶部强指引军用方位罗盘条（彻底解决「在 World 里找不到方向」）

> 升级替换现有 `index.html:63-71` 狭小胶囊指南针，打造高一眼辨识度的**顶部滚动式军用方位罗盘**（严守零 `backdrop-filter`、零系统 Emoji、纯内联 SVG、`tabular-nums`、对比度 `≥ 4.5:1`）：

```text
┌──────────────────────────────────────────────────────────────────────┐
│  W   ·   NW   ·   N   ·   [B01]  ★  ·   NE   ·   [B03]   ·   E       │  ← 180° 滚动刻度带 (±90° 视野)
│                                  ▲                                   │  ← 中央琥珀基准准星
│                    [ ★ B01 周村长 · 24m ]                            │  ← 当前主线目标醒目高亮胶囊
└──────────────────────────────────────────────────────────────────────┘
```

1. **方位坐标系精确定义（与 Three.js 右手系 `SteelboneVillageBlueprint.js` 100% 咬合）**：
   - **`N`（北）** = `+Z`（`B01` 周村长棚屋 & 村后 17 座石坟方向）
   - **`E`（东）** = `+X`（`B05` 哨塔 & 东村口大门方向）
   - **`S`（南）** = `-Z`（`B04` 诊所 & 村南废车防线方向）
   - **`W`（西）** = `-X`（`B02` 罗拓修械棚方向）
   - 刻度带按当前 `cameraOrbitYaw` 实时水平投影 `[-90°, +90°]`（每 `15°` 一短刻度，每 `45°` 标 `N/NE/E/SE/S/SW/W/NW`）。
2. **主线目标高亮标（最高层级 · 绝不丢失）**：
   - 实时读取 `simulation.getActiveObjectiveWaypoint()`，在刻度带上以醒目琥珀星标 **`★`**（`#F2AE4B`）投影其相对角度；
   - **越界边缘吸附**：当目标位于背后（`|relAngle| > 86°`）时，`★` 牢牢吸附于刻度带最左/最右端并附内联 SVG 折角箭头（`‹ ★` / `★ ›`），一眼指示“往左/右转身！”；
   - 下方紧凑目标条实时显示：**`★ <短目标名> · <整数米数>m`**（如 `★ B01 防爆门 · 12m`、`★ 罗拓修械棚 · 26m`、`★ B03 演练探测犬 · 31m`、`★ B05 哨塔铁梯 · 38m`、`★ 东村口 · 张远 · 18m`、`★ 周村长 · 24m`、`★ 林烈石碑 · 36m`）。
3. **轻量化地标辅助微标（次级层级 · 自动避让主目标）**：
   - 同步在刻度带上以柔和冷灰微标投影 **`B01` / `B02` / `B03` / `B04` / `B05` / `东门`**（距主星标 `★` 水平距离 `< 24px` 时自动降透明度至 `0.2` 或避让，防止重字）。
4. **双视口防重叠精确布局**：
   - **`1280×800` 横屏**：顶部居中 `top: 12px`、宽 `368px`、总高 `52px`（刻度带 `28px` + 主目标胶囊 `22px`）；区域横幅瞬时浮现时置于其下方 `top: 70px`，叙事字幕顺延 `top: 112px`，与左右面板留足 `> 120px` 净距；
   - **`390×844` 竖屏**：全宽紧凑条 `top: calc(122px + env(safe-area-inset-top))`（位于 `top: 86px` 单行任务胶囊下方，留白 **`+6px`** 零重叠！），宽 `calc(100vw - 20px)`、总高 `42px`，刻度字号 `11px`、目标胶囊字号 `12px`，`0px` 横向溢出；望远镜开镜态（`#game-root.optics-active`）自动淡隐避让光学分划板。

---

### 4.2 村民 NPC 头顶小名字框与 `?` / `!` 任务状态图标规格

> 兼容未来中台 `FTEngine/world-overhead-ui/` 契约；若开工时中台尚未推送，由 `Dev 010` 自建零 GC 固定 DOM 对象池（最大 `14` 槽）无缝对接，后续零成本平迁：

| 视觉元素 | 显示条件与精准映射规则 | 样式与可读性规范（零 Emoji · 纯内联 SVG） |
| --- | --- | --- |
| **`?` 图标**<br>（琥珀色 `#F2AE4B`） | **有任务可接取 / 当前序章阶段待触发互动的 NPC**：<br>· `STAGE_1`（未进 B01）：**周村长**显示 `?`<br>· `STAGE_2`（未整备）：**罗拓**显示 `?`<br>· `STAGE_4`（未登塔/未标定）：**王大爷**显示 `?`<br>· `STAGE_5`（张远抵达、未对话）：**张远**显示 `?` | 置于小名字框正上方 `4px`，圆形/菱形暗底徽章（`20×20px`，边 `1.5px solid #F2AE4B`，内联 SVG 粗体 `?`），微幅 `2.2s` 呼吸上下轻浮 `2px` |
| **`!` 图标**<br>（亮翠绿 `#34D399` 或亮金 `#FACC15`） | **可复命 / 关键交付推进节点的 NPC**：<br>· 张远进诊所后（`FLAG_SHITOU_RESCUED && !FLAG_OILCLOTH_RECEIVED`）：**周村长**显示 **`!`**（交托若楠照片与存储片）<br>· 陈姐在 `B04` 诊所完成抢救可回报寒暄时：**陈姐**可短显 **`!`**<br>· `FLAG_OILCLOTH_RECEIVED && !FLAG_VILLAGE_EXIT_UNLOCKED`：**村后林烈石碑**头顶显示 **`!`** 引导辞坟开启东大门！ | 同尺寸徽章（`20×20px`，边 `1.5px solid #34D399` / `#FACC15`，内联 SVG 粗体 `!`），辨识度与 `?` 截然区分（形状+颜色双编码） |
| **小名字框** | 全部 `10~13` 位可见村民 NPC（按距离渐显）；普通生态村民仅显名字框（无 `?`/`!`），如 `丁兰`、`王磊`、`陈小曼`、`冯老伯`、`季墨`、`苏禾` | 极简半透暗钢胶囊（`rgba(18, 20, 22, 0.78)`、`border: 1px solid rgba(130, 120, 106, 0.55)`、字号 `12px`、字色 `#F2EDE2`、内边距 `2px 7px`），支持 `zhangyuan_in_clinic` 动态切标签 |
| **世界投影、距离淡隐与防遮挡** | 锚点：`npcPos.y + 2.08m`（通过复用单例 `Vector3` 零 GC 投影，视锥外/相机背面隐藏） | · **普通生态村民**：`≤ 10m` 满显（`opacity 0.92`），`10~15m` 线性淡隐至 `0`，`> 15m` 隐藏；<br>· **带 `?`/`!` 任务 NPC**：`≤ 26m` 满显，`26~34m` 缓淡至 `0`，广场一眼锁定目标；<br>· **战斗与开镜保护**：望远镜开镜隐藏全部头顶标签；进入近身战斗态（锁敌激活时）非任务生态名牌自动淡隐防挡视线 |

---

## 五、致 `QA_FeiTuGameWorld` 的 `v0.2.4.0` 5 项实拍验收检查点

1. **高空俯瞰四面严密围合**：高空广角实拍确认东/南/西/北四面围合完整闭环（无漏空缺口），东大门未解锁时向四面冲刺/翻滚均不可越界；进入 `?ftEditor=1` 确认新增 `PERIM_*` 围合段可选中调参并 `Ctrl+S` 落盘，普通 URL 0 加载 `ft-editor/`。
2. **顶部军用罗盘强指引（横竖双视口）**：`1280×800` 与 `390×844` 均清晰显示 `N/E/S/W` 滚动刻度、`★ <主线目标> · <距离>m` 与 `B01~B05`/东门地标；旋转视角 `360°` 时刻度与星标丝滑联动、目标在背后时星标吸附左右边缘提示转身；全视口 `0` 重叠、`0px` 溢出。
3. **`10~13` 位村民生态 + 头顶名牌/`?`/`!`**：广场与村道实拍确认新增 6 位正典村民（丁兰/王磊/陈小曼/冯老伯/季墨/苏禾）全部 LOD0 双面落地、零 A-Pose、零挡门/挡护送道；按任务阶段切换实测周村长/罗拓/王大爷/张远/林烈碑正确切换 `?` 与 `!`，普通生态村民仅显小名字框且超 `15m` 自动淡隐。
4. **室内暖色头灯点睛不压暗 + 全村空中微尘**：步入 `B01/B02/B04/B05` 实拍抬头可见暖色工业笼灯本体与柔和暖光池，同时画面中灰整体亮度与室外一致（严守进屋不暗化红线）；室外晨光与室内灯下均可见轻柔漂浮废土微尘，双模式冒烟显存严格 `+0 / +0`、`DC ≤ 135`（远低于 `160`）。
5. **零回归守门**：确认 `v0.2.3.0` 既有 6 项人类专项硬门禁（武器手心握姿、落地零悬浮、东大门摆正、B05 四足猎犬+实体搜刮箱+隔墙禁攻 A*+死后非全白、张远 3 人与陈姐绕墙护送进 B04 散开不堵门、普通 URL 0 加载 `ft-editor`）100% 零回归！

---

## 附：合规与正典终检自证

- [x] **MiniMax H3 硬语法校验**：3 支 `T2VA` 提示词严格遵循 `h3-prompt-writing`（`references/base-en.txt`）三段结构（`integrated_multimodal_description` / `overall_soundscape` / `non_diegetic_music`）、纯英文描述 + 原字中文台词 `<d>[Chinese] ...</d>` 与屏显文字 `"..."`、零抽象情绪音乐词、锁定 Synty Polygon WebGL2 低模画风。
- [x] **正典与零旧称自证**：全篇 13 位村民全部出自 `02-人物与势力志.md` 正典钢骨村原住民名录，严守序章徒步无东风-07/无 719 红旗/石头仅随张远抵达，0 历史旧称、0 业务代码改动、0 二进制、0 自行 Git。
