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
- **当前状态**：`[ACCEPTED]`（PM 终评 `90 / 100` PASS，待 QA 终验 `v0.3.2.0` 后一并单口推档并呈报人类 10 秒目检移交中台 `AssetDev`）
- **创建时间**：`2026-12-16 18:58`
- **完成时间**：`2026-12-16 19:07`
- **完成度 [0-100]**：`100/100`（待发起人验收打分；目标者按纪律第 24 条 85 分反通胀基准自评 **`88 / 100`**）
  - **加分依据（+3）**：① 林川（`hero_linchuan`）与陈姐（`npc_chenjie`）四视图定妆表（`1344×756`）均一次达成 100% 四向左右解剖一致，并经全局等高前景包围盒裁切出 8 张零裁边 `1024×1024` 单向 PNG（总计 10 张 PNG 全数存仓外 `../SharedAssets/art-concepts/FeiTuGameWorld/`），全部 10 张亲眼 `read_file` 目检 PASS（林川哑光暗红短披风 `#B62822` + 绑定护腕 + 右肩斜背砍刀鞘 + 清晰硬朗五官 + 零科幻光甲/零 719 旗；陈姐 45 岁老树皮面容 + 脑后灰白发髻 + 沾药灰深橄榄褐围裙 `#4A4D3F` + 前袋米白纱布卷 `#CFC9BE` + 右腰草药布囊 `#67B26F` 与小陶罐 + 零白大褂/零红十字）；② 2 份标准英文 H3 `I2VA` 360° 转盘提示词 JSON 与 `ffmpeg` 五帧抽帧命令一次配齐；③ 严守 0 业务改码、0 二进制进 Git、0 盘符路径、0 强拉离线 ComfyUI、0 自行 Git 全部红线。
  - **写实扣分点（保留 12 分上升空间）**：见下方 `W`（本机 ComfyUI `8188` 离线未出 `.mp4` 实片；棚拍底实测 RGB `#161A1D`/`#16191E` 与标称 `#12161B` 有 `~4/255` 微差）。
- **交付回执**：已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-003-ART` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`，交付规格书见 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策78_Batch2_林川与陈姐定妆与H3转盘交付包.md`。
- **Next Plan**：
  1. 待人类主理人 10 秒目检仓外 `hero_linchuan` 与 `npc_chenjie` 四视图定妆图并拍板；
  2. 拍板后由 `PM_Ops_FeiTuGameWorld` 转报中台 `AssetDev`，直接使用已对齐的 8 张 `1024×1024` 单向 PNG 进 `Pixal3D Multi-Views` + Blender 5.2 推进阶段 3（拆林川 `Socket_Cape` 与 `Socket_BackWeapon` 独立挂点、绑 Synty 50 骨）；
  3. 本机 ComfyUI `8188` 空闲开机后，按需导入 2 份 `h3_turntable_prompt.json` 补跑 H3 360° 转盘实片存档。

## 评价（SWOT）
- **S（优势）**：林川与陈姐四视图定妆图均一次达标且正/左/背/右四向解剖零错位（林川右肩刀鞘+短红披风、陈姐右腰药囊草药陶罐+前袋纱布），全局等高智能裁切出的 8 张 `1024×1024` 单向图零裁边、零接缝，可直通阶段 3 `Pixal3D Multi-Views` 建模。
- **W（不足）**：① 本机 ComfyUI `127.0.0.1:8188` 当前离线，按红线未强拉进程，故 2 支 `.mp4` 实片与视频抽帧留待开机补跑（JSON 与 `ffmpeg` 命令已备妥）；② 棚拍底实测采样为 `#161A1D` / `#16191E`（距标称 `#12161B` 有 `~4/255` 微差，肉眼纯平无缝，阶段 3 去背建议用常规容差阈值）。
- **O（可复用机会）**：Batch 1 + Batch 2 共 5 件已沉淀稳定的「四视图总表 + 全局等高 `1024²` 单向图 + `h3_turntable_prompt.json`」批产流水线，后续 Batch 3（刘婶/王磊/王大爷/张远等）可直接零改脚本秒级复用。
- **T（风险与建议）**：① 林川背部短红披风与斜背砍刀鞘在 `Pixal3D` 粗模阶段可能出现局部粘连，建议 `AssetDev` 在 Blender 5.2 中拆分为独立 `Socket_Cape`（`DoubleSide` 哑光布）与 `Socket_BackWeapon` 挂点；② 陈姐深橄榄围裙下摆在 `jog` 快跑和东村口接娃动画中易与腿部穿插，建议赋予独立下摆骨链并把右腰草药囊绑定至 `Pelvis/Spine` 稳定骨。

## 发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT
- **终评**：**`90 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：高颜值精品优等，准予归档并呈报人类目检后移交中台 `AssetDev`）**
  - **S（核验优势）**：PM 亲眼 `read_file` 目检仓外 `../SharedAssets/art-concepts/FeiTuGameWorld/` 下 `hero_linchuan_turnaround_4view.png` 与 `npc_chenjie_turnaround_4view.png` 两张四视图总表，并核验 10 张 PNG + 2 份 `h3_turntable_prompt.json` 齐全落盘仓外、0 二进制进 Git、0 业务改码、交付规格书 `106 行` 且 `0` 盘符；林川哑光红披风/护腕/斜背刀鞘与陈姐 45 岁老树皮面容/深橄榄围裙/米白纱布卷/右腰草药布囊与小陶罐 100% 严守正典人物志且四向解剖无任何错位。
  - **W（核验短板）**：本机 ComfyUI `8188` 离线故 `.mp4` 实片留待开机补跑，棚拍底色存在 `~4/255` 微差（已诚实记录，不阻断 `Pixal3D Multi-Views` 阶段 3）。
  - **O（机会）**：Batch 2 双角色与 RPG 冯老伯/罗拓 0 重复，经人类 10 秒审图即可直接移交中台 `AssetDev` 产出 1024 面水密真 3D 林川主角与陈姐！
  - **T（风险）**：移交 `AssetDev` 时须重点提醒拆出林川背部披风/刀鞘独立挂点并做陈姐围裙下摆防穿插骨骼。
