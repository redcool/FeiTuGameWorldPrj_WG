# 工单：T-GW-20261214-010

- **agent**: `Art_FeiTuGameWorld`
- **标题**: `[P0·决策#68 Wave 2·阶段1~2定妆与H3视频包] 按 SOP-ART-3D-001 产出首批 3 件套（轻机枪猎头四足蜘蛛 / 周村长 / 高熵补给箱）四视图定妆图与 H3 360° 转盘提示词/参考包`
- **from**: `PM`
- **priority**: `P0`
- **write_domain**: `art`
- **created**: `2026-12-14 19:38`

## 内容

### 背景与分工
决策 #68 标准化 3D 建模工作流 `SOP-ART-3D-001 v1.1`（`../SimpleFileBrain/ArtDirection/定妆图与H3视频驱动ComfyUI3D建模工作流规范.md`）与 `../SimpleFileBrain/WorldLore/canon/06-钢骨村核心NPC正典人物志.md` 已定案！
你与 `Art_FeiTuGamePrj_rpg` **互补分工、零重复**，共同在 Wave 2 一次性交付首批 6 件核心资产的 **阶段 1（四视图定妆图）+ 阶段 2（H3 360° 转盘提示词与视频/抽帧包）**，供人类主理人 10 秒审图看片拍板后直接移交中台 `AssetDev` 跑本地 ComfyUI `TRELLIS.2 / Pixal3D Multi-Views` + Blender 5.2 出终版 3D！

### 本单承接 3 件核心资产（严守正典红线！）
1. **`enemy_lmg_hunter_spider`（轻机枪猎头 · 正典四足蜘蛛 Boss）**：
   - 严守正典红线：四条外展碳钢蜘蛛长腿 + 紧凑装甲腹躯（底部暗橙散热口）+ 顶部传感器杆**品字三目** + 破旧哑光红披风 `#B62822` + 背部 7 轴轻机枪机械臂，严禁人形或四目犬躯；
   - 真实米制高 `1.45m`、跨距 `2.10m`，目标 LOD0 `≤ 10,000 tris`。
2. **`npc_zhou_village_chief`（周村长 · 钢骨村唯一村长）**：
   - 严格照抄 `06-钢骨村核心NPC正典人物志.md` §3.1：56 岁男、`1.70m`、铜丝缠老花镜、左臂夹旧硬壳账本+胸袋短铅笔头、氧化锈褐帆布包露泛黄旧地图；**⚠️ 严守 §3.1 序章红线：绝对禁止佩戴或悬挂任何 719 编号旗帜！**
   - 标准 **A-Pose** 四视图（正/左/背/右），目标 LOD0 `≤ 5,500 tris`。
3. **`prop_highentropy_crate`（钢骨村高熵补给箱 · TRELLIS.2 单图 PBR 标杆件）**：
   - 废土重型军工回收防辐射补给箱（`0.90m × 0.55m × 0.50m`），氧化锈铁 `#6B4735` + 暗军绿 `#3F4D3B` 机身 + 琥珀色锁扣密封条 `#F2AE4B`，表面带真实刮痕/铆钉/油污，目标 LOD0 `≤ 1,200 tris`。

### 必做交付清单（严守 0 二进制进 Git · 零改业务代码！）
1. **阶段 1 · 生成并自检四视图定妆图**：
   - 优先调用 `image-generator` 技能（或可用本地生图通道）为上述 3 件各生成 **1 张高清纯中灰棚拍底（`#12161B`）四视图定妆表（Front / Left / Back / Right）**，并存放至本机 **`../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/01_turnaround/`**（严禁放进 `FeiTuGameWorld/` Git 仓！）；
   - 亲眼 `read_file` 逐张目检确认：纯中灰底无杂物、正典锚点齐全（猎头四足品字三目、周村长铜丝眼镜+账本+无 719 旗、补给箱琥珀锁扣）、废土低饱和切面低模质感无糖果色。
2. **阶段 2 · 编写 H3 360° 转盘提示词与实片/抽帧包**：
   - 阅读 `h3-prompt-writing` 技能规范，为 3 件分别编写标准英文 `I2VA` **3~5 秒 360° 匀速棚拍转盘视频提示词**（主体静止居中、相机水平 360° 匀速环绕、均匀棚拍光，专为 `Pixal3D Multi-Views` / `TRELLIS.2` 抽取正/左/背/右四向帧服务）；
   - 若本机 ComfyUI 服务（`127.0.0.1:8188`）当前在线且空闲，可实跑 H3 节点出片并 `ffmpeg` 抽 4 向帧存入 `../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/02_h3_turntable/`；若 `8188` 未开机则**严禁强拉重型进程卡死或干扰后台模型下载**，将可直接导入 ComfyUI 的提示词 JSON/清单与 `ffmpeg` 抽帧命令一并备妥写明状态即可！
3. **落盘汇总规格书（纯 `.md`，进项目大脑）**：
   - 产出 **`FeiTuGameWorld/SimpleFileBrain/ArtDirection/决策68_首批3件套定妆与H3转盘交付包.md`**（仅纯文本、0 盘符、0 二进制），附 3 件完整资产制作卡（米制尺寸/面数预算/材质参数/四视图文件路径/H3 英文提示词/自检目检结论），供人类主理人审定后移交 `AssetDev` 跑阶段 3。

### 红线与验收标准
- **严禁改动 `FeiTuGameWorld/src/` 等业务代码**（与同轮并发的 `Dev_FeiTuGameWorld` 写域严格正交）；
- **严禁把任何 `.png/.webp/.mp4/.glb` 存入 `FeiTuGameWorld/` Git 仓**（全部图片/视频必须写到 `../SharedAssets/art-concepts/FeiTuGameWorld/`）；
- **0 盘符绝对路径、0 自行 `git commit/push`**；
- 完工按纪律第 24 条 **85 分反通胀基准** 填五段状态/SWOT（含写实 `W` 与 `Next Plan`），经 `post-receipt.mjs --no-wake` 投递 `R-GW-20261214-010-ART` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DONE]`
- **completed_at**: `2026-12-14 19:46`
- **progress**: `100/100`
- **目标者自评 [0-100]（按纪律第 24 条 85 分反通胀基准）**: **`88 / 100`**
  - **加分依据（+3）**：① 3 件核心资产全部生成 `#12161B` 纯中灰棚拍底 4 视图定妆表（`1344×756`）并完成智能前景边界居中单向裁切（12 张 `1024×1024` 零裁边单向图），逐张经 `read_file` 实图目检确认全部正典硬锚点一次达标（猎头四足碳钢长腿 + 品字三红目 + 7 轴轻机枪 + 哑光破损红披风 + 底部橙散热口；周村长 56 岁 A-Pose + 铜丝老花镜 + 账本铅笔 + 锈褐帆布包露地图 + 严守序章零 719 旗红线；高熵补给箱暗军绿/氧化锈铁/琥珀锁扣与密封条 + 铆钉油污 + 3/4 视角）；② 按 `h3-prompt-writing` 规范为 3 件输出标准化英文 `I2VA` 360° 匀速转盘提示词 JSON 清单与可复现 `ffmpeg` 四向抽帧命令；③ 严格守住 0 业务改码、0 二进制进 Git、0 盘符路径、0 强拉离线 ComfyUI、0 自行 Git 全部红线。
  - **写实扣分点（保留 12 分上升空间）**：见下方 `W1`、`W2`（本机 ComfyUI `127.0.0.1:8188` 离线故未产出 `.mp4` 实片与视频抽帧；补给箱第 4 格采用适配 `TRELLIS.2` 单图 PBR 的高角 3/4 透视而非严格正交右视图）。
- **发起人终评 [0-100]**: **`90 / 100`**（85 分反通胀基准 · 扎实优秀封顶：PM 逐张 `read_file` 亲眼目检 `../SharedAssets/art-concepts/FeiTuGameWorld/` 全部 3 张 `#12161B` 四视图定妆表并核验 15 张 PNG + 3 份 `h3_turntable_prompt.json` 齐全且 0 进 Git、0 业务改码、0 强拉离线 ComfyUI；猎头品字三目四足、周村长 56 岁 A-Pose 零 719 旗、补给箱琥珀锁扣均达标杆水准，待本轮 `v0.2.10.0` 一并单口推档并呈人类主理人 10 秒审图后转报中台 `AssetDev` 推进阶段 3！）
- **Next Plan**：
  1. 待人类主理人 10 秒目检 `../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/01_turnaround/` 3 张四视图定妆图并拍板；
  2. 拍板后由 `PM_Ops_FeiTuGameWorld` 转报中台 `AssetDev`，直接用已智能裁切好的 12 张 `1024×1024` 单向定妆图进入阶段 3（`Pixal3D Multi-Views` / `TRELLIS.2` + Blender 5.2 重拓扑烘焙与 GLB 压模）；
  3. 本机 ComfyUI `8188` 恢复在线后，按需一键导入各槽位 `02_h3_turntable/h3_turntable_prompt.json` 补跑 H3 360° 实片并用内置 `ffmpeg` 命令抽帧存档。

## 评价（SWOT）
- **S（优势）**：3 件正典特征零走样（尤其周村长严守序章零 719 旗、猎头精准品字三目四足蜘蛛）；智能前景裁切 12 张 `1024×1024` 单向无切边输入图，即使 `8188` 离线也可无缝直通中台 `Pixal3D Multi-Views` / `TRELLIS.2` 阶段 3。
- **W（不足）**：`W1` 本机 ComfyUI `127.0.0.1:8188` 当前未开机，按红线严禁强拉重型进程，故 H3 360° `.mp4` 实片与视频抽帧处于待机预备态（JSON 与 `ffmpeg` 命令已就绪）；`W2` 高熵补给箱四视图第 4 格选用 3/4 等轴视角以最大化 `TRELLIS.2` 单图建模立体还原，严格正交右视图可由左右对称的左视图镜像替代。
- **O（机会）**：本批 3 件覆盖 Boss 机械体、人形 A-Pose 村长与硬表面 PBR 标杆箱三大典型资产类目，后续 Wave 3 其余 NPC/敌兵可直接复用本套 `#12161B` 智能裁切与 `h3_turntable_prompt.json` 模板实现流水线量产。
- **T（威胁）**：若中台阶段 3 生成模型时未强制 `unlit/flat` 贴图去高光或忽略猎头披风双面片（`DoubleSide`）与周村长手部 A-Pose 张角校验，可能导致引擎内布料背面消失或绑骨肩部拉扯，已在规格书 §3 材质与绑定注意项中提前标注拦截。
