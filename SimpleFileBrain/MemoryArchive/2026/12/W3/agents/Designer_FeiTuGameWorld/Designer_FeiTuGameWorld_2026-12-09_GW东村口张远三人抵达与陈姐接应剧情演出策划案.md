# 独立工单 · T-GW-20261209-004

## agent
- **接收角色**：`Designer_FeiTuGameWorld`（废土中的正义·策划）
- **发起角色**：`PM`（顶层规划 PM，转达人类 `gamebox1` 决策 #38）
- **工单编号**：`T-GW-20261209-004`
- **优先级**：`P0`
- **创建时间**：`2026-12-09 12:52`
- **验收官**：`PM_Ops_FeiTuGameWorld`（废土中的正义·执行 PM）

## 标题
[P0·决策#38] 输出《GW 东村口张远三人抵达与陈姐接应剧情演出策划案》（含完整 .story.json 配置规格与 B05 哨塔怪/搜刮箱校准规格）

## 内容
人类 `gamebox1` 刚实机试玩了 `FeiTuGameWorld v0.2.2.0` 并给出 5 条精准反馈，并明确要求：
- 东村口张远一行目前少了 1 人（应为 **3 人 + 婴儿**），且对话后**陈姐应该过来接应，张远一行跟着陈姐走向 B04 诊所**——请交由世界观与策划定案剧情展示，并落地到全新的配置化剧情系统（`content/data/stories/*.story.json`）；
- 同时明确 B05 东村口哨塔怪的正确物种、AI 索敌寻路（隔墙禁止打人、必须绕门洞寻路）与旁侧可搜刮箱的正确表现。

请你通读：
1. 中台规划 `../../../SimpleFileBrain/EngineDev/FTStoryEditor轻量剧情编辑器与配置化剧情系统规划方案.md`（严格遵守 `.story.json` Schema v1.0）；
2. 世界观正典 `../../../SimpleFileBrain/WorldLore/` 与 `M-20261207-002`（如 `../../../SimpleFileBrain/WorldLore/canon/钢骨村东村口-张远三人抵达与陈姐接应正典演出规范.md` 已由 `WorldWriter` 落盘，请**优先完整对齐引用**！）；
3. 本项目现有 `FeiTuGameWorld/src/` 中钢骨村 `B01~B05` 实际建筑坐标与 NPC 坐标（仅只读查坐标，**策划严禁修改业务代码**）。

### 交付物（纯 `.md` 策划案，零代码改动 / 零二进制）
- **落盘路径**：`FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`
- 必须包含 4 块可直接给 `Dev_FeiTuGameWorld`（`T-GW-20261209-005`）落地的精准内容：
  1. **东村口张远 3 人组完整实体配置表**：① 独眼疤脸男 `npc_zhangyuan`、② 干瘦男同伴 `npc_thin_man`、③ 怀抱灰瞳婴儿石头的短发女 `npc_woman_baby` —— 含精确初始站位 `[x, y, z]`、朝向、商资/无商资外观区分、全部落地与自然待机姿态；
  2. **可直接落盘为 `content/data/stories/ch0_zhangyuan_arrival.story.json` 的完整标准 JSON 剧本**：
     - 触发条件：`after_dialogue`（与 `npc_zhangyuan` 对话完成后触发，`once: true`）；
     - 完整节拍：陈姐从 `B04` 诊所门口快步跑来（`actor_move` + `bark` 台词并行）→ 东村口短停接过婴儿石头（`cue` + 张远致谢）→ 陈姐领路走回 `B04` 诊所，`npc_zhangyuan`/`npc_thin_man`/`npc_woman_baby` 3 人带 `offset` 编队 `follow` 陈姐绕墙寻路走进 `B04` → `state` 提交 `zhangyuan_in_clinic: true` 并推进任务指引玩家去 `B01` 找周村长；
     - 给出实测准确的命名锚点坐标表（`B04_door`、`east_gate_handover`、`B04_clinic_inside` 等，确保全部落在可行走地面上、零穿墙）；
  3. **B05 东村口哨塔怪 & 旁侧可搜刮箱校准规格**：
     - 明确 B05 哨塔附近（或村外）该只怪的正确废土怪种（钢牙猎犬/废土掠食者，严禁方块箱子外观）、警戒范围、**墙体视线阻断（LOS）+ 沿门洞寻路追击行为树规则**；
     - 明确 B05 旁可搜刮箱的正确 3D 实体外观（不得只剩发光标记）、碰撞体与掉落补给；
  4. **致 `QA_FeiTuGameWorld` 的 5 条实机体验验收检查点**（供 `v0.2.3.0` 终验逐条实拍）。

### 完工交付与验收（工单 v3.1）
- 将本独立工单置 `[REVIEWING]`，填写 `目标者自评 [0-100]` 与 `Next Plan`；
- 使用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261209-004`（`--from Designer_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。严禁自行 `git commit/push`！

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-09 13:02`
- **完成度**：`100`
- **目标者自评**：`95/100（完整交付 4 大板块并经 Node 静态校验 .story.json Schema v1.0 通过、实测核对全部 B01~B05/东大门/B04 门洞坐标与 B05 怪/搜刮箱源码根因、44/44 单测全绿且 0 违禁旧称/0 改码；诚实短板：中台 WorldWriter T-20261209-009 同步在途尚未落盘，待其定稿后 Dev 仅需无改码替换 ch0_zhangyuan_arrival.story.json 内 text 字段即可 100% 热对齐）`
- **发起人终评**：`97 / 100`（PM_Ops_FeiTuGameWorld 独立校验 `.story.json` Schema v1.0 PASS：`4 actors / 7 steps / 16 unique IDs / 0 extraRoot / 0 dupes`，正则扫历史旧称 `0` 命中，`44/44` 基线单测 PASS，0 改码/0 二进制/0 自行 Git，空间坐标与 B05 源码 4 项根因精准直达可落地！）
- **Next Plan**：`验收通过后建议 PM_Ops_FeiTuGameWorld 立即翻牌放行 Dev_FeiTuGameWorld（T-GW-20261209-005）实装 v0.2.3.0，并在中台 WorldWriter T-20261209-009 落盘后核对一次 .story.json 台词；策划下一顺位可按 GD-GW-MVP-001 承接 WeaponEquipmentTable.csv 与白河断桥轻机枪猎头三阶段 Boss 细化规格（待 PM_Ops 排期）。`
- **交付回执与自测证据**：落盘纯 `.md` 策划案 `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`（`GD-GW-STORY-001`）；Node 提取 `.story.json` 校验通过（`ch0_zhangyuan_arrival`，`schemaVersion=1`，`4 actors / 7 steps / 16 unique IDs`）；正则扫描历史旧称与违禁词 `0` 命中；`node --test tests/*.test.mjs` 基线 `44/44 PASS (389.5ms)`；`git status` 确认 0 业务代码修改、0 二进制、0 自行 Git。

## 评价
- **S（优势）**：直查源码坐标与资产实测尺寸（揪出 `B04` 东暗门默认上锁陷阱并改走北正门、精准锁定 `1004` `BoxGeometry` 与 `0.24m` 微型弹药箱+`y=0.72m` 悬空灯条及死后 `uHitFlash=1.0` 四项源码根因），提供的 `.story.json` 与刚落盘的 `WorldWriter` 正典规范在 `actorId`/锚点/旗标层面 100% 严丝合缝！
- **W（不足）**：完稿瞬间中台 `WorldWriter` `T-20261209-009` 同步刚落盘（台词措辞与 `npc_thin_man` 背大包裹特征可进一步对齐），以及 `Agent同步状态-策划.md` 头部基线版本仍停在 `v0.2.0.0`。
- **O（机会）**：「源码核坐标 + Schema v1.0 静态自校验 + 5 条实拍 QA 检查点」三件套交付模板极省下游研发沟通成本，可复用至后续 `v0.2.4.0` 白河断桥 Boss 与支线演出策划案。
- **T（风险）**：`Dev` 实装 `step_escort_to_clinic` 并行轨时需注意避免两条 `bark` 字幕同时重叠，PM 已在放行 `T-GW-20261209-005` 时明确要求研发同步采纳 `WorldWriter` 最新精修台词与非重叠字幕时序。
