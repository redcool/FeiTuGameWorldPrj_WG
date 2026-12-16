<!-- ft-ticket-id: T-GW-20261216-003 -->
# 工单：决策 #78 Batch 2 NPC 定妆包（GW 互补 2 人）— 主角林川（`hero_linchuan`）与陈姐（`npc_chenjie`）`#12161B` 四视图 A-Pose 定妆图与 H3 360° 转盘包

## agent
`Art_FeiTuGameWorld`（发起人：`PM` · 工单号：`T-GW-20261216-003` · 优先级：`P1` · 写域：`art` · 与 `Dev` 写域完全正交）

## 标题
严格按 `SOP-ART-3D-001` 与 `06-钢骨村核心NPC正典人物志.md`，产出 **林川（主角 `hero_linchuan`）** 与 **陈姐（`npc_chenjie`）** 的 `#12161B` 棚拍四视图 A-Pose 定妆图 + 4 单向裁切图 + H3 360° 转盘提示词包，供人类审图后交 `AssetDev` 建模！

## 内容
首批 3 位正典 NPC 中季墨与苏禾已获人类主理人审模通过，现正式启动 **Batch 2 角色定妆阶段**（与 `FeiTuGamePrj_rpg` 的冯老伯/罗拓互补零重复）：

### 必须交付清单（严格 0 二进制进 Git、0 业务代码改动、0 盘符、零自行 Git）
1. **严格对标正典人物志**：只读参考 `SimpleFileBrain/WorldLore/canon/06-钢骨村核心NPC正典人物志.md`：
   - **`hero_linchuan`（林川 · 钢骨村时期主角）**：约 20~22 岁，身高 `1.76m`，哑光暗红破损短披风 `#B62822`（全村唯一红披风视觉焦点！）、风化旧工装短褂与绑定护腕/斜背弹簧钢砍刀鞘（序章纯人类单兵造型，严禁科幻光甲与 719 旗），Synty Polygon 硬朗低模切面 + 标准 A-Pose + 清晰五官（利后续 `1,024t` 水密头模）；
   - **`npc_chenjie`（陈姐 · 钢骨村草药医生）**：45 岁女，身高 `1.65m`，风沙老树皮坚毅面容、紧扎灰白短发、沾药灰深橄榄褐草药围裙 `#4A4D3F`、鼓囊兜内米白干净急救纱布卷 `#CFC9BE`、斜挎干草药布囊 `#67B26F` 与小陶罐（零现代白大褂、零红十字），标准 A-Pose。
2. **文件存放（严格仓外 `SharedAssets/`，0 二进制入 Git）**：
   - 每位角色输出至 `../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/01_turnaround/`（1 张 `#12161B` 纯底四视图总览 PNG + 4 张居中裁切 `1024×1024` `view_{front,left,back,right}.png`）；
   - 输出标准英文 H3 `I2VA` 360° 匀速转盘提示词 JSON 至 `../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/02_h3_turntable/h3_turntable_prompt.json`；
   - **必须亲自 `read_file` 目检全部生成图**（确保 `#12161B` 干净棚拍底、标准 A-Pose、五官清晰无崩坏、无多余肢体、严守正典锚点）。
3. **纯 `.md` 交付规格书**：落盘 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策78_Batch2_林川与陈姐定妆与H3转盘交付包.md`（0 盘符、含 4 行写实 SWOT），完工投递 **`R-GW-20261216-003-ART`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DISPATCHED]`
- **创建时间**：`2026-12-16 18:58`
- **完成时间**：`（接收方完工后填写）`
- **完成度 [0-100]**：`（发起人验收后打分 0-100）`
- **交付回执**：`（待 Art_FeiTuGameWorld 交付）`

## 评价（SWOT）
- **S（优势）**：
- **W（不足）**：
- **O（可复用机会）**：
- **T（风险与建议）**：
