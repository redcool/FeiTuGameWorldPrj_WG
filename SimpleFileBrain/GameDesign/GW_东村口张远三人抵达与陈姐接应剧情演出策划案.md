# 《废土中的正义》（`FeiTuGameWorld`）东村口张远三人抵达与陈姐接应剧情演出策划案

> **文档编号**：`GD-GW-STORY-001` · **对应工单**：`T-GW-20261209-004`（决策 #38 · P0）  
> **编制角色**：`Designer_FeiTuGameWorld`（废土中的正义·策划） · **下游直落**：`Dev_FeiTuGameWorld`（`T-GW-20261209-005` · `v0.2.3.0`） & `QA_FeiTuGameWorld`（`v0.2.3.0` 终验）  
> **技术与正典对齐基准**：
> - 中台配置化剧情底座：`../../../SimpleFileBrain/EngineDev/FTStoryEditor轻量剧情编辑器与配置化剧情系统规划方案.md`（严格遵守 `.story.json` Schema v1.0）
> - 世界观正典：`../../../SimpleFileBrain/WorldLore/canon/01~04`、`M-20261207-002` 圆桌定案（待中台 `WorldWriter` `T-20261209-009` 落盘 `WorldLore/canon/钢骨村东村口-张远三人抵达与陈姐接应正典演出规范.md` 后，仅需无改码替换本案 `.story.json` 中的 `text` 字符串即可零成本热对齐）
> - 现网空间真源：实查 `FeiTuGameWorld/src/sim/SteelboneVillageBlueprint.js`、`src/data/WastelandDataRepository.js`、`src/render/SteelboneVillageBuilder.js`、`src/render/SharedVillageAssetLoader.js` 与 `SharedAssets/CATALOG.md`（219 条目）
> - **红线自证**：纯 `.md` 策划案，0 业务代码改动、0 二进制、0 历史旧称、严守正典真名（林川 / 张远 / 石头 / 陈姐 / 周村长 / 王大爷 / 罗拓 / 林烈 / 若楠 / 天启）与合规地名。

---

## 一、东村口张远 3 人组（含灰瞳婴儿石头）完整实体配置表

### 1.1 现网缺陷根因定位（回应人类 `gamebox1` 反馈 #5）

实查 `src/sim/SteelboneVillageBlueprint.js`（第 `850~873` 行），现网 `v0.2.2.0` 的 `STEELBONE_PROLOGUE_NPCS` 在东村口仅配置了 `npc_zhang_yuan` 与 `npc_traveler_woman` **2 名可见 NPC**，遗漏了原著三人组中的第 2 位成员「干瘦男同伴」；同时与张远对话后仅弹出顶部叙事字幕，陈姐仍停在 `B04` 诊所外不动，导致“陈姐接走张远一行救治石头”的核心剧情情感节点缺少真实 3D 动态演出。

### 1.2 东村口空间安全区校验（区块 `0,0` · 100m 整格漂移兼容）

- `B05` 哨塔东墙位于 `x = 81.0`（`z ∈ [21.0, 31.0]`）；
- 东村口隔离大门 `VILLAGE_EAST_GATE` 阻挡盒位于 `x ∈ [91.8, 93.2], z ∈ [21.5, 30.5]`（南北翼墙分别延伸至 `z ∈ [10.5, 21.5]` 与 `z ∈ [30.5, 42.5]`）；
- 因此东村口内侧净空广场范围为 **`x ∈ [82.0, 90.8], z ∈ [22.0, 30.0]`**（净宽 `8.8m × 8.0m`，全平坦可行走地面 `y = 0`）。下列 3 人初始站位呈自然废土逃难三角阵型，彼此净距 `1.97m ~ 3.42m`，距 `B05` 东墙 `≥ 4.6m`、距东大门 `≥ 5.0m`，**100% 零穿模、零重叠、零挡路**。

### 1.3 标准 `actorId` 对齐与向后兼容映射表

> 为 100% 对齐 `FTStoryEditor` Schema v1.0 与中台 `WorldWriter` 标准 ID，同时避免破坏现有单测与 `SteelbonePrologueDirector.js` 引用，建议 `StoryWorldAdapter` 统一注册以下双向别名：

| `.story.json` 标准 `actorId` | 现网蓝图兼容 ID | 角色名称 | 显现前置标记 |
| --- | --- | --- | --- |
| **`npc_chenjie`** | `npc_chen_doc` | **陈姐**（村医 · `B04` 诊所） | 常驻（`requiresFlag: null`） |
| **`npc_zhangyuan`** | `npc_zhang_yuan` | **张远**（独眼疤脸流民领队） | **`FLAG_ZHANGYUAN_ARRIVED`**（望远镜标定后显现） |
| **`npc_thin_man`** | *（本次新增）* | **干瘦男同伴**（同行逃难幸存者） | **`FLAG_ZHANGYUAN_ARRIVED`** |
| **`npc_woman_baby`** | `npc_traveler_woman` | **短发女流民（怀抱灰瞳婴儿石头）** | **`FLAG_ZHANGYUAN_ARRIVED`** |

### 1.4 东村口 3 人组实体精确配置规格（供 `Dev_FeiTuGameWorld` 直落）

| 字段 | ① `npc_zhangyuan`（领队） | ② `npc_thin_man`（新增第 2 人） | ③ `npc_woman_baby`（怀抱石头） |
| --- | --- | --- | --- |
| **显示名 / 标签** | `张远` / `独眼流民领队 · 东门` | `干瘦男同伴` / `随行逃难者 · 东门` | `短发女流民（怀抱石头）` / `随行幸存者 · 怀抱灰瞳婴儿石头` |
| **初始站位 `[x, y, z]`** | **`[85.6, 0, 25.4]`**（居前护卫位，距 B05 东墙 `4.6m`） | **`[86.8, 0, 23.8]`**（张远右后南侧 `2.00m`，微佝偻喘息） | **`[86.4, 0, 27.2]`**（张远左后北侧 `1.97m`，受护内侧位） |
| **初始朝向 `rotationY`** | `-Math.PI * 0.5`（正西 `-X`，直面村内与来人） | `-Math.PI * 0.55`（微偏西南，警觉望向村内与东门外） | `-Math.PI * 0.45`（微偏西北，顺势迎向从 `B04` 赶来的陈姐） |
| **商业资产态（`SharedAssets` LOD0 + `DoubleSide`）** | `SM_Chr_Biker_Male_01.glb` + `apoc03`（深灰风化夹克，独眼疤脸硬朗轮廓，无现代警服/蒙面特警） | `SM_Chr_Hunter_Male_01.glb`（`CATALOG.md` 已有 `2068 tris` LOD0）+ `apoc04`（枯黄破旧防风衣，整体横向缩放 `scale: [0.92, 0.99, 0.92]` 强化干瘦体态） | `SM_Chr_Waitress_Female_01.glb` + `apoc01`（褪色灰褐/橄榄大衣）+ 胸前挂点 `y=1.08, z=0.24` 绑定脏毯襁褓与灰白微光小脸（**灰瞳婴儿石头**，严禁提前在村内其他处摆放） |
| **无商资程序化回退态（`--no-commercial`）** | 宽肩深锈铁褐外衣 `#6B4735` + 暗钢裤 + 左眼深色眼罩条带，完整双臂双腿 | 偏瘦窄肩枯沙灰外衣 `#7D7466`（躯干宽 `0.38m`、微前倾 `rx=0.06`）+ 暗灰裤，与张远形成清晰体型与色相双区分 | 褪色军绿大衣 `#4D5948` + 胸前浅灰褐旧布襁褓 `#9E9484`（含浅灰小圆头与双点灰瞳细节），3 人肉眼一眼可辨 |
| **落地与动画要求** | 全员强制执行 `groundObjectToFloorY(root, 0)` + 脚底接触阴影贴片（`r=0.46m, y=0.025m`）；静止态播放 `souls-action-pack/anim_idle.glb` / `synty-locomotion/anim_idle_relaxed.glb`（**禁止 A-Pose**）；剧情移动时无缝切换 `anim_walk` / `anim_walk_female` / `anim_run`（`--no-commercial` 同步驱动双腿双臂自然摆动） | 同左（静止态可叠加 `anim_idle_relaxed`，移动态切 `anim_walk`，速率略带疲惫感 `0.92×`） | 同左（移动态优先映射 `synty-locomotion/anim_walk_female.glb`，移动中襁褓随躯干稳定贴胸不穿模；交接后陈姐胸前短暂出现襁褓挂件带入 `B04`） |
| **初遇短对话（触发剧本前）** | `「水……救孩子。北边天启的生产线醒了，三百台杀人机械从地下爬出来，二十多个村子一夜烧光！」`（对话完成即触发 `ch0_zhangyuan_arrival.story.json`） | `「别问了，先给娃口水……我们逃了四天三夜。」`（非主触发点，支持玩家自由先搭话） | `「求求你们……娃烧得发烫，从昨天起就不哭了。」`（不剧透石头灰瞳深层能力，忠于原著“不哭、盐水救活”） |

---

## 二、标准配置化剧本规格：`content/data/stories/ch0_zhangyuan_arrival.story.json`

### 2.1 命名锚点坐标与零穿墙寻路验证表（供 `StoryWorldAdapter.resolveAnchor` 与 `steelbone_village.scene.json` 共用）

> **关键建筑通道铁律**：`B04` 废弃诊所（`x ∈ [26, 38], z ∈ [23, 33]`）的东侧暗门 `B04_EAST_ONEWAY_DOOR` 默认处于 **`LOCKED_ONE_WAY`（从内部上锁）** 状态，而北侧正门 `B04_NORTH_MAIN_DOOR`（中心 `x = 32.0, z = 33.0`，净宽 `2.4m`）为 **`OPEN` 常开**！因此陈姐与张远 3 人组往返 `B04` **必须走北侧正门经由村东主干道（`z ≈ 34.0 ~ 36.0`）绕行 `B05` 北侧进入东村口**，全程由 `FTEngine/ai-kit/GridAStarAndFlowField` 真实 A* 寻路，**严禁穿墙、严禁瞬移、严禁撞锁死暗门**！

| 锚点 ID | 区块 `0,0` 逻辑坐标 `[x, y, z]` | 空间验证与避障说明（实查 `SteelboneVillageBlueprint.js`） |
| --- | :---: | :--- |
| **`B04_door`** | **`[34.4, 0, 34.2]`** | `B04` 北门东侧外坪（贴合现网 `npc_chen_doc` 初始站位 `(34.4, 0, 34.0)`，距东侧晒药架 `PROP_HERB_RACK` `[35.95..37.25]` 留足 `1.55m` 净距） |
| **`B04_north_threshold`** | **`[32.0, 0, 34.2]`** | 正对 `B04` 北正门中心（`x=32.0, z=33.0`, 宽 `2.4m`）外侧 `1.2m`，用于 `ai-kit` 进出门洞平滑对齐 |
| **`village_east_lane_mid`** | **`[68.0, 0, 35.5]`** | 村东开阔主通道中继参考点（位于 `B03` 南墙 `z=47.0` 与 `B05` 北墙 `z=31.0` 间 `16m` 宽廊，彻底绕开 `B05` 西铁梯 `z=29.2`、西斜坡 `z∈[21.2,23.2]` 与王大爷 `(69.2, 25.4)`） |
| **`B05_north_corner`** | **`[83.2, 0, 34.0]`** | `B05` 东北角转入东村口的无遮挡转折点（距 `B05` 东墙 `x=81.0` `2.2m`、北墙 `z=31.0` `3.0m`、东门北翼 `x=91.9` `8.7m`） |
| **`east_gate_handover`** | **`[85.0, 0, 27.0]`** | 东村口接应交接点（距 `npc_woman_baby` `[86.4, 0, 27.2]` 恰好 **`1.41m`** 自然接娃臂距，距 `npc_zhangyuan` `[85.6, 0, 25.4]` **`1.71m`**，距 `B05` 东墙 `4.0m`，全平坦无遮挡） |
| **`B04_clinic_inside`** | **`[32.5, 0, 30.0]`** | `B04` 诊所前厅开阔安顿点（前厅净域 `x∈[26.6, 37.4], z∈[28.4, 32.4]`；距北墙 `2.4m`、距内隔墙 `B04_partition_wall` `z=28.4` `1.6m`、距西侧病历台 `L_B04_DESK` `(30.0, 30.8)` `2.6m`，足够容纳陈姐与 3 名流民编队稳稳入内零卡死） |

> **100m 原点漂移铁律**：上述全部坐标均为区块 `0,0` 局部逻辑坐标；`StoryWorldAdapter.resolveAnchor(name)` 必须叠加当前区块 `renderOrigin` 偏移（与 `STEELBONE_PROLOGUE_NPCS` / `onOriginShifted` 完全一致），确保无论是否发生浮动原点漂移，路点均精准贴地。

### 2.2 演出节拍与玩家体验总览（总时长约 `24 ~ 30 秒` · 全程不锁玩家操作）

| 节拍 | Step ID | 耗时参考 | 视觉与交互表现（边走边演，`mode: "bark"` 零锁控） |
| :---: | --- | :---: | :--- |
| **1. 陈姐疾步赶来** | `step_chenjie_arrive` | `~9~11s` | 玩家与 `npc_zhangyuan` 对话完毕即刻触发。陈姐从 `B04_door` 以 `jog`（`4.2 m/s`）沿 A* 路径经 `B05` 北侧快步跑抵东村口 `east_gate_handover`（距离约 `58m`；若此前玩家已先带陈姐或陈姐已在近处，则直接缩短奔跑耗时），途中弹出 `bark` 急促喊话「快把娃给我！林川，帮着挡一下风！」 |
| **2. 东村口接过石头** | `step_handover_cue` | `~2.4s` | 陈姐面朝 `npc_woman_baby` 播放短暂接收动作 `interact_receive`（`1.4s`）并触发轻交互音效；短发女流民沙哑恳求救石头；视觉层将襁褓挂件从 `npc_woman_baby` 平滑移交至 `npc_chenjie` 胸前（`--no-commercial` 同效）。 |
| **3. 张远致谢报急** | `step_zhangyuan_thanks` | `~2.8s` | 张远面朝陈姐与林川低沉致谢，并再次坐实“北边天启苏醒、三百机械压境”的危机紧迫感。 |
| **4. 陈姐拍板领路** | `step_chenjie_lead_call` | `~2.6s` | 陈姐果断拍板带 3 人回 `B04` 灌淡盐水，同时自然口头引导林川「快去 `B01` 找周村长」，无缝承接主线下一环！ |
| **5. 3 人编队随行入诊所** | `step_escort_to_clinic` + `step_settle_wait` | `~14~18s` | 陈姐以 `walk`（`2.4 m/s`）领路沿 A* 路径绕 `B05` 北侧走向 `B04_clinic_inside`；`npc_woman_baby`（紧跟正后）、`npc_zhangyuan`（右后护翼）、`npc_thin_man`（左后殿后）按 `offset` 编队 `follow` 陈姐，沿途自动过门洞走入 `B04` 诊所；行进间穿插干瘦男同伴 1 句废土悲凉短叹，强化世界观沉浸。`waitMode: "lead"` 防止个别跟随者轻微滞后卡死主线。 |
| **6. 状态落盘与任务推进** | `step_commit_state` | 即时 | 写入 `zhangyuan_in_clinic: true` 与 `FLAG_SHITOU_RESCUED: true`，触发 `questAdvance: "go_see_chief_zhou"`；HUD 指南针与任务追踪即时切至 **`B01 门前 · 周村长 (52.8, 58.6)`**。玩家在演出第 4 拍即可提前跑向 `B01` 无需原地罚站；即使提前对话周村长或跳过，状态机仍保证 `step_commit_state` 幂等落盘零卡关！ |

### 2.3 可直接落盘的完整标准 JSON（`content/data/stories/ch0_zhangyuan_arrival.story.json`）

> 严格遵循 `FTStoryEditor` `.story.json` Schema v1.0（根字段仅含 `schemaVersion / id / title / trigger / actors / steps`，全部指令严格限定在 6 类原子指令 + `parallel` 容器内，可直接通过 `StorySchemaValidator` 零报错校验并加载进 `FTEditor` `Story` 标签页试演）：

```json
{
  "schemaVersion": 1,
  "id": "ch0_zhangyuan_arrival",
  "title": "东村口：张远三人抵达与陈姐接应",
  "trigger": {
    "type": "after_dialogue",
    "npcId": "npc_zhangyuan",
    "once": true,
    "requireFlags": [
      "FLAG_ZHANGYUAN_ARRIVED"
    ],
    "forbidFlags": [
      "zhangyuan_in_clinic"
    ]
  },
  "actors": [
    "npc_chenjie",
    "npc_zhangyuan",
    "npc_thin_man",
    "npc_woman_baby"
  ],
  "steps": [
    {
      "id": "step_chenjie_arrive",
      "type": "parallel",
      "waitMode": "all",
      "tracks": [
        {
          "id": "track_chenjie_jog_east",
          "type": "actor_move",
          "actor": "npc_chenjie",
          "from": "B04_door",
          "to": "east_gate_handover",
          "speed": "jog",
          "faceTarget": "npc_woman_baby",
          "stopDistance": 0.35
        },
        {
          "id": "track_chenjie_shout",
          "type": "dialogue",
          "mode": "bark",
          "speaker": "陈姐",
          "actor": "npc_chenjie",
          "text": "快把娃给我！林川，帮着挡一下风！",
          "durationSec": 2.8
        }
      ]
    },
    {
      "id": "step_handover_cue",
      "type": "parallel",
      "waitMode": "all",
      "tracks": [
        {
          "id": "track_chenjie_receive_baby",
          "type": "cue",
          "actor": "npc_chenjie",
          "anim": "interact_receive",
          "lookAt": "npc_woman_baby",
          "sfx": "ui_interact",
          "durationSec": 1.4
        },
        {
          "id": "track_woman_plea",
          "type": "dialogue",
          "mode": "bark",
          "speaker": "短发女流民",
          "actor": "npc_woman_baby",
          "text": "大姐，娃烧了一路不哭……求你救救石头。",
          "durationSec": 2.4
        }
      ]
    },
    {
      "id": "step_zhangyuan_thanks",
      "type": "dialogue",
      "mode": "bark",
      "speaker": "张远",
      "actor": "npc_zhangyuan",
      "text": "多谢大姐。北边天启醒了，三百台机械往南压过来了。",
      "durationSec": 2.8
    },
    {
      "id": "step_chenjie_lead_call",
      "type": "dialogue",
      "mode": "bark",
      "speaker": "陈姐",
      "actor": "npc_chenjie",
      "text": "还能救！都跟我进诊所灌淡盐水，林川快去找周村长！",
      "durationSec": 2.6
    },
    {
      "id": "step_escort_to_clinic",
      "type": "parallel",
      "waitMode": "lead",
      "tracks": [
        {
          "id": "track_chenjie_lead_b04",
          "type": "actor_move",
          "actor": "npc_chenjie",
          "to": "B04_clinic_inside",
          "speed": "walk",
          "stopDistance": 0.4
        },
        {
          "id": "track_woman_follow_chenjie",
          "type": "actor_move",
          "actor": "npc_woman_baby",
          "follow": "npc_chenjie",
          "offset": [0.0, 0, -1.1],
          "speed": "walk",
          "stopDistance": 1.2
        },
        {
          "id": "track_zhangyuan_follow_chenjie",
          "type": "actor_move",
          "actor": "npc_zhangyuan",
          "follow": "npc_chenjie",
          "offset": [1.1, 0, -1.6],
          "speed": "walk",
          "stopDistance": 1.6
        },
        {
          "id": "track_thin_man_follow_chenjie",
          "type": "actor_move",
          "actor": "npc_thin_man",
          "follow": "npc_chenjie",
          "offset": [-1.0, 0, -2.0],
          "speed": "walk",
          "stopDistance": 1.8
        },
        {
          "id": "track_thin_man_bark",
          "type": "dialogue",
          "mode": "bark",
          "speaker": "干瘦男同伴",
          "actor": "npc_thin_man",
          "text": "二十多个村子一夜烧空……总算见着活人庄子了。",
          "durationSec": 3.0
        }
      ]
    },
    {
      "id": "step_settle_wait",
      "type": "wait",
      "durationSec": 0.8
    },
    {
      "id": "step_commit_state",
      "type": "state",
      "setFlags": {
        "zhangyuan_in_clinic": true,
        "FLAG_SHITOU_RESCUED": true
      },
      "questAdvance": "go_see_chief_zhou"
    }
  ]
}
```

### 2.4 运行期防卡死与演出耦合约束（致 `Dev_FeiTuGameWorld`）

1. **速度预设映射**：`"walk" = 2.4 m/s`、`"jog" = 4.2 m/s`、`"run" = 5.6 m/s`；跟随角色在距目标偏置点 `> 4.5m` 时允许短暂自动提速至 `1.25×` 追队，避免拉断队列。
2. **演出中不阻塞主线与防重入**：
   - 与 `npc_zhangyuan` 首次完成对话后，立即标记 `storyStarted` 防止连按 `[E]` 重复开演；
   - 玩家在陈姐领人走向 `B04` 途中若已径直跑去 `B01` 与周村长对话，系统应**允许提前衔接周村长交托遗物**（`StoryRunner` 后台继续演完剩余走位并安全提交 `zhangyuan_in_clinic: true`），绝不设空气墙强迫玩家干等 20 秒！
3. **东大门位置/朝向协同（人类反馈 #3）**：`content/data/scenes/steelbone_village.scene.json` 调整东大门（`VILLAGE_EAST_GATE`，`x=92.5, z=26.0`）朝向使门扇正对东西通行轴（沿 `Z` 轴横跨 `z∈[21.5, 30.5]`、严丝合缝衔接南北翼墙 `east_gate_wing_south/north`），与东村口 3 人站位（`x=85.6~86.8`）保持 `≥ 5.0m` 缓冲纵深，确保大门摆正后也绝不与三人组穿模。

---

## 三、B05 东村口哨塔怪 & 旁侧可搜刮箱校准规格（回应人类反馈 #4）

### 3.1 现网 4 项问题精准根因剖析

| 人类实机现象 | 源码根因锚点 | 本轮校准根治方案 |
| --- | --- | --- |
| **① B05 怪像方块箱子** | `WastelandDataRepository.js:41` 在 `B05` 底层 `(78.0, 28.0)` 放置 `mk4_b05_guard`（`enemyTableId: 1004`），而 `WastelandSceneRenderer.js:692-727` 对 `1004` 仅用 `BoxGeometry(0.95, 0.86, 1.05)` 方块硬拼，未挂载任何 `Forma` 模型 | ① 将 `B05` 底层潜伏怪校准为正典低阶废土掠食机械 **「残损钢牙猎犬」（`enemyTableId: 1002`）**，商业态挂 `forma/rusted_scout_drone.glb`（`808 tris`），无商资态渲染多段四足机械犬轮廓（**禁方块箱子**）；<br>② 同步修复 `enemyTableId: 1004`（供青岩/高危据点用）挂载已入库 `forma/mk4_wheeled_defender.glb`（`492 tris`），全游戏根除方块怪！ |
| **② 隔墙打人** | 现网敌怪 AI 仅按欧氏距离判断索敌与出刀，未对建筑墙体做 2D/3D LOS 射线检测，导致 `B05` 底层怪隔着西墙/北墙直接命中墙外爬梯或路过的玩家 | 接入 **`FTEngine/physics-kit` 墙体 LOS 射线检测 + `FTEngine/ai-kit/GridAStarAndFlowField` 8 方向 A* 网格寻路**：隔墙 100% 禁攻，改由 A* 绕 `B05_WEST_IRON_DOOR` `(71.0, 26.0)` 门洞追击！ |
| **③ 旁侧可搜刮箱只剩发光标记** | `L_B05_AMMO` `(73.0, 0, 29.5)` 使用 `SM_Item_Ammo_Crate_01.glb`（`CATALOG.md` 实测原生仅 **`0.24×0.34×0.24m`** 微型盒！）在 `SteelboneVillageBuilder.js:869` 仅设 `scale: 1.0`，而指示灯块硬编码悬浮于 `y=0.72m` 高空，视觉上形同空气中漂着一个发光块 | 将 `L_B05_AMMO` 统一升级为饱满可视实体（`SM_Prop_Crate_01.glb` `0.83m` 或 `propAmmoCrate` 放大至 `scale=2.6` 达 `0.62×0.88×0.62m` / `formaLootCrate`），品质灯条按模型包围盒 `box.max.y - 0.06` 紧贴箱沿（禁悬空！），并补齐实心 AABB 碰撞体 |
| **④ 怪被打倒后全白显示** | 怪物死前最后一次受击触发 `WastelandMechWeathering.uHitFlash = 1.0`（或受击高亮材质），进入 `DEAD` 状态后停止刷新衰减逻辑导致材质永久卡在全白 `1.0` | 在敌怪切入 `DEAD` 状态的同一帧，强制执行 `hitFlashTimer = 0`、`uHitFlash = 0.0`、熄灭发光目镜/警示灯（`emissiveIntensity <= 0.05`），确保倒地残骸呈现正常暗灰锈蚀废土金属色！ |

### 3.2 B05 东村口哨塔怪校准参数与 LOS + A* 寻路行为树规格

- **实体配置校准（`CHUNK_CONTENT_MANIFEST['0,0'].enemies`）**：
  - `spawnId`: **`b05_watchtower_hound`**（替换原 `mk4_b05_guard`，或保留兼容别名防旧单测断链）
  - `enemyTableId`: **`1002`**（钢牙猎犬 · `HP 45 / 攻 14 / 防 1 / 掉落 10 高熵合金` · 四足敏捷废土侦察机械，比重甲 MK-4 更契合序章徒步单挑与哨塔外围潜入氛围）
  - `localX / localZ`: **`77.8, 27.8`**（`B05` 底层东侧开阔地面，避开中央核心柱 `x∈[75.56, 76.44], z∈[25.56, 26.44]` 与 `L_B05_ARMORY` `(79.2, 22.8)`）
  - **视觉外观（双模式严禁方块箱子）**：
    - `SharedAssets` 模式：挂载 `forma/rusted_scout_drone.glb`（`808 tris`，低伏四足机械猎犬，配独立材质克隆防闪白串台）；
    - `--no-commercial` 模式：多段倾斜四足机械犬组合低模（斜切躯干 `0.54×0.36×1.18m` + 下压前伸犬首 + 尖吻颚部 + 红光双目传感器 + 4 条带膝倾角的细机械腿 + 尾杆天线），地面轮廓清晰可辨为四足猎犬。
- **警戒范围、LOS 阻断与 A* 门洞寻路行为树（直连 `FTEngine/ai-kit` + `physics-kit`）**：

```text
[Selector: B05_Watchtower_Hound_BT]
  ├─ [Dead Guard]: hp <= 0 → 立即 uHitFlash = 0.0 & 熄灭目镜 → 播死亡倒地动画（保持正常暗灰锈蚀色，绝不全白）
  ├─ [Safe Zone Leash]: 玩家进入 B01/B02 安全屋 OR 距初始点 > 22m 且丢 LOS >= 3.5s
  │     → 切换 RETURN_HOME，沿 A* 网格路径返回 (77.8, 27.8) 并恢复巡逻
  ├─ [Combat Branch]: 距玩家 <= 12.0m（主警戒半径）
  │     ├─ Check LOS = raycastWallObstruction(enemyPos + y0.85, playerPos + y0.85, buildingWallAABBs + closedDoors)
  │     ├─ Case A (LOS === TRUE 无墙阻挡):
  │     │     ├─ dist <= 2.1m → ATTACK_WINDUP (0.50s 红眼低伏前摇) → 再次复检 LOS === TRUE 才结算扑咬伤害！
  │     │     └─ dist > 2.1m  → 直驱追击（带实体碰撞切向滑移防卡柱子）
  │     └─ Case B (LOS === FALSE 被 B05 墙体/核心柱阻挡):
  │           ├─ 【硬红线】禁止进入 ATTACK_WINDUP、禁止结算近战/扑咬伤害！
  │           └─ 调用 GridAStarAndFlowField.findPath(enemyXZ, playerXZ)（cellSize = 0.5m，烘焙 B05 围墙与核心柱，保留 B05_WEST_IRON_DOOR (71.0, 26.0) 宽 2.6m 通道）
  │                 → 沿 A* 航点绕出西铁门（每 0.35s 或玩家位移 > 1.0m 重算，跳过已抵达航点 r<=0.45m）直至重新建立无遮挡 LOS！
  └─ [Patrol Idle]: 在 B05 底层安全航点 (77.8, 27.8) ↔ (73.8, 23.8) 间低速巡逻（避开中心柱）
```

> **专项安全约束**：当玩家正在执行 `B05` 东村口张远对话或 `ch0_zhangyuan_arrival` 剧情演出时，若 `b05_watchtower_hound` 仍在 `B05` 室内，因其与东村口 `(85.6, 25.4)` 之间隔着 `B05` 实心东墙（`x = 81.0`），LOS 严格为 `false` 且距东村口经西铁门绕行距离 `> 18m`，绝不会隔墙咬人或打断东村口接应剧情！

### 3.3 B05 旁侧与内部 3 处可搜刮箱校准规格

| 容器 ID | 位置 `[x, y, z]` | 现网隐患 | 校准后 3D 实体外观（双模式） | 碰撞体 AABB（Prefab 第 20 条） | 掉落池与交互表现 |
| --- | :---: | --- | --- | --- | --- |
| **`L_B05_AMMO`**<br>底层弹药补给箱 | `[73.0, 0, 29.5]` | `SM_Item_Ammo_Crate_01` 仅 `0.24m` 极小且发光条浮于 `y=0.72m`，看似“只剩发光标记” | **商资态**：`SM_Item_Ammo_Crate_01.glb` 缩放 **`scale = 2.6`**（尺寸约 `0.62×0.88×0.62m`）或直接切用 `SM_Prop_Crate_01.glb`（`0.83×0.83×0.82m`），强制 `groundObjectToFloorY(0)`，绿色品质指示条紧贴箱盖前上沿（`box.max.y - 0.06`）；<br>**无商资态**：暗钢底座 `1.06×0.48×0.68m` + 锈铁可掀翻盖 + 贴边军绿锁扣 `#67B26F` | `x: [72.5, 73.5]`<br>`y: [0.0, 0.85]`<br>`z: [29.05, 29.95]` | `POOL_RUIN_MID`（`UNCOMMON` 军绿）：稳定产 9mm 手枪弹 / 旧手雷 / 高熵合金块 / 碳化硅碎料；开启 `0.45s` 后翻盖旋开 `75°`、发光锁扣熄灭 |
| **`L_B05_ARMORY`**<br>底层军械保险箱 | `[79.2, 0, 22.8]` | 烘焙合批后需核验箱体主体可见且不丢贴地与锁扣 | **商资态**：`forma/loot_crate_high_entropy.glb`（`1.14×0.76×0.61m` 完整实体，保留可掀箱盖与贴边紫光锁扣 `#C084FC`）+ 强制贴地 `y=0`；<br>**无商资态**：暗钢重箱底座 + 翻盖 + 贴边紫光锁扣 | `x: [78.8, 79.6]`<br>`y: [0.0, 0.78]`<br>`z: [22.2, 23.4]` | `POOL_OUTPOST_HIGH`（`EPIC` 淡紫高危池）：高概率产出高纯高熵合金 / 装备蓝图 / 战备补给包 |
| **`L_B05_TOWER_BOX`**<br>二层哨台侦察箱 | `[76.5, 3.56, 26.0]` | 需确认精确立于二层板面 `y=3.56m` 无半埋/悬浮 | 同 `L_B05_ARMORY`（`formaLootCrate` 完整实体 + `groundObjectToFloorY(3.56)` 严丝合缝贴合二层甲板） | `x: [76.0, 77.0]`<br>`y: [3.56, 4.34]`<br>`z: [25.6, 26.4]` | `POOL_OUTPOST_HIGH` + 触发 `b05_tower_outlook` 视野解锁提示 |

---

## 四、致 `QA_FeiTuGameWorld` 的 5 条实机体验验收检查点（`v0.2.3.0` 终验必拍）

> 建议纳入 `T-GW-20261209-006` 连续截屏终验硬门禁，全部截图存 `tmp/` 不入 Git 并逐张 `read_file` 目检（须同时覆盖 `SharedAssets` 正常模式与 `--no-commercial` 洁净回退模式）：

1. **检查点 QA-38-01 · 东村口张远 3 人组完整同框与着地待机**：
   - **实机路径**：登 `B05` 哨塔望远镜标定 `spot_zhangyuan_party` 后下塔前往东村口 `(85.6, 25.4)`；
   - **目检标准**：画面内清晰同框 **3 名独立可见 NPC**（独眼领队张远 + 干瘦男同伴 + 怀抱灰瞳婴儿襁褓的短发女流民），3 人呈自然三角站位、无重叠、不贴东大门穿模、双脚严丝合缝落地且播放自然待机动画（零 A-Pose、零悬浮）；`--no-commercial` 模式下 3 人体型与外套色仍清晰可区分。
2. **检查点 QA-38-02 · 对话后陈姐真实跑来接应、交接石头与 3 人编队随行回 `B04` 诊所**：
   - **实机路径**：按 `[E]` 与张远完成对话后，全程保持玩家可自由移动（验证不锁视角/不锁走位），连续间隔 `2s` 截屏追踪陈姐与张远 3 人组动态；
   - **目检标准**：① 陈姐从 `B04` 门口沿村东主路真实跑至东村口（无瞬移、无穿 `B05` 墙体），途中显示 `bark` 字幕；② 东村口短停完成接娃交互并触发张远致谢与陈姐领路字幕；③ 随后陈姐领头、`npc_woman_baby` / `npc_zhangyuan` / `npc_thin_man` 3 人按编队跟随其后绕 `B05` 北侧经 `B04` 北正门走入诊所内（零穿墙、零卡死在 `B04` 东暗门）；④ 结束后状态提交 `zhangyuan_in_clinic: true` 且任务追踪自动切为去 `B01` 找周村长。
3. **检查点 QA-38-03 · B05 哨塔怪外观校准与死后零全白**：
   - **实机路径**：进入 `B05` 底层正面近景拍摄 `b05_watchtower_hound`，再将其击杀拍摄倒地残骸特写；
   - **目检标准**：① 活体状态在商资（`rusted_scout_drone.glb`）与无商资模式下均呈现清晰**四足机械猎犬轮廓**，绝非方块箱子；② 击杀倒地后 `100ms` 与 `2s` 双帧目检，残骸恢复正常暗灰锈蚀废土质感（`uHitFlash === 0`），**绝无全白发亮卡死**。
4. **检查点 QA-38-04 · 墙体视线阻断（LOS）禁隔墙打 + A* 绕门洞寻路实测**：
   - **实机路径**：玩家紧贴 `B05` 外墙（西墙北段或北墙外侧，距室内怪直线 `< 2.5m` 但中间隔实心墙体）站立 `3s`，再移动至 `B05` 西铁门外侧观察敌怪追击路线；
   - **目检标准**：① 隔墙站立 3 秒内，主角血量保持 **`100/100`**，敌怪**0 次隔墙出刀/隔墙掉血**；② 敌怪自动切 A* 寻路沿室内走廊绕出 `B05_WEST_IRON_DOOR` `(71.0, 26.0)` 门洞再扑向玩家，全程不穿墙、不卡死在中心柱。
5. **检查点 QA-38-05 · B05 旁侧与内部可搜刮箱实体完整性与开箱反馈**：
   - **实机路径**：依次走近 `L_B05_AMMO` `(73.0, 29.5)`、`L_B05_ARMORY` `(79.2, 22.8)` 与二层 `L_B05_TOWER_BOX` `(76.5, 3.56, 26.0)`，开箱前/后双帧特写并尝试向前走撞检验碰撞体；
   - **目检标准**：① 3 处容器均呈现饱满清晰、稳稳贴地的 **3D 箱体实体**，发光品质指示条紧贴箱盖边缘（绝无“空中有发光标记却不见箱子”现象）；② 碰撞体有效阻挡角色穿箱；③ 按 `[E]` 开箱后正常弹出战利品 Toast、箱盖旋开且发光锁扣立即熄灭。

---

## 附：合规与正典终检自证

- [x] **Schema v1.0 严格兼容**：第 2.3 节完整 JSON 仅包含 `FTStoryEditor` 规范定义的 6 个根字段与 6 类原子指令 + `parallel` 容器，可直接落盘 `content/data/stories/ch0_zhangyuan_arrival.story.json` 供 `StoryRunner` / `FTEditor Story` 消费。
- [x] **坐标 100% 实码核实**：所有锚点坐标、门洞开口与障碍范围均逐行核对自 `SteelboneVillageBlueprint.js` 与 `SteelboneVillageBuilder.js`，规避了 `B04` 东侧默认上锁暗门陷阱与 `B05` 铁梯/斜坡障碍。
- [x] **零代码 / 零二进制 / 零旧称**：全篇严守正典真名与合规地名，0 业务代码修改、0 二进制媒体、0 自行 Git。
