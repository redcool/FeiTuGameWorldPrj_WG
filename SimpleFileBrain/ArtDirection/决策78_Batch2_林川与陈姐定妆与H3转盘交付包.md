# 决策 #78 Batch 2：动作版主角林川与陈姐定妆图与 H3 360° 转盘交付包

> **文档编号**：`ART-GW-SOP3D-002` · **对应工单**：`T-GW-20261216-003`（决策 #78 Batch 2 · 互补分工，与 RPG 冯老伯/罗拓零重复）  
> **编制角色**：`Art_FeiTuGameWorld` · **交付日期**：2026-12-16  
> **上位规范**：`../../../SimpleFileBrain/ArtDirection/定妆图与H3视频驱动ComfyUI3D建模工作流规范.md`（`SOP-ART-3D-001 v1.1`）、`../../../SimpleFileBrain/WorldLore/canon/06-钢骨村核心NPC正典人物志.md`、`../../../SimpleFileBrain/WorldLore/canon/钢骨村东村口-张远三人抵达与陈姐接应正典演出规范.md`、`../../../SimpleFileBrain/ArtDirection/废土宇宙视觉风格与低模质感总规范.md`  
> **交接下游**：人类主理人 10 秒审图拍板 → 中台 `AssetDev`（阶段 3：ComfyUI `Pixal3D Multi-Views` + Blender 5.2 重拓扑/绑 Synty 50 骨 + KTX2 入库 `SharedAssets/`）

---

## 一、交付总览与本机 ComfyUI 状态说明

1. **阶段 1（四视图 A-Pose 定妆图 + 智能单向裁切 · 全部 10 张 PNG 已亲眼 `read_file` 目检 PASS）**：
   - 两位角色均已生成 **`1344×756` 纯中性深灰棚拍底（目标 `#12161B`，实测角点采样 `#161A1D` / `#16191E`，`ΔE < 1.5` 肉眼纯平无接缝）四视图 A-Pose 定妆表（`.png`）**，并经前景包围盒检测与全局等高缩放（人物实占 `860px` 居中，`y=82..942`）裁切出 **每人 4 张 `1024×1024` 零裁边独立单视图（`view_front/left/back/right.png`）**，全数存放仓外非 Git 目录 **`../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/01_turnaround/`**。
2. **阶段 2（H3 360° 转盘提示词与 ComfyUI/FFmpeg 打包 · 诚实记录本机 `8188` 状态）**：
   - 探针实测本机 `http://127.0.0.1:8188/queue`：**当前 ComfyUI 服务处于离线状态（`COMFYUI_OFFLINE`）**，严守红线未强行拉起重型进程；本机 `ffmpeg` 已验证就绪（`FFMPEG_AVAILABLE=True`）。
   - 已严格按 `h3-prompt-writing` 规范为 2 位角色编写标准英文 `I2VA` 360° 匀速转盘提示词与参数清单 **`../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/02_h3_turntable/h3_turntable_prompt.json`**，并附一键 `ffmpeg` 五帧（含 45° 校验帧）抽帧命令。

| 序号 | 逻辑槽位 `slot_id` | 角色名称与正典定位 | 真实米制身高 | LOD0 / 1 / 2 面数预算 | 阶段 3 首选 3D 与绑定路线 | 目检状态 |
| :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| 1 | `hero_linchuan` | 林川 · 钢骨村时期主角（全村唯一红披风焦点） | **`1.76m`**（A-Pose） | `≤6,500 / ≤3,200 / ≤1,500`（头模目标 `1,024t` 水密） | `Pixal3D Multi-Views` + Blender 5.2 绑 Synty 50 骨 + `Socket_Cape` / `Socket_BackWeapon` 独立挂点 | **PASS ✅** |
| 2 | `npc_chenjie` | 陈姐 · 钢骨村草药医生（东村口接应领队） | **`1.65m`**（A-Pose） | `≤5,500 / ≤2,800 / ≤1,200` | `Pixal3D Multi-Views` + Blender 5.2 绑 Synty 50 骨（兼容 `npc_chen_doc` 旧存档别名） | **PASS ✅** |

---

## 二、资产制作卡与 H3 360° 转盘提示词包

### 角色 1：`hero_linchuan`（主角林川 · 钢骨村序章人类单兵定妆基线）

#### 1.1 资产规格与 PBR 材质约束
- **坐标系与米制**：glTF Y-Up、正面朝 `+Z`、双靴底贴齐 `Y = 0`；真实身高 **`1.76m`**（20 岁风霜东亚荒原青年体格，标准空手 **A-Pose**，双臂外展约 `32°`、五指清晰展开、零持械遮挡）。
- **正典红线核对（严格对齐 `06-钢骨村核心NPC正典人物志.md` §4.6 与本工单）**：
  - 全部必含锚点 100% 到位：① 清晰硬朗 Synty Polygon 切面五官（冷峻黑眸、风霜写实比例、绝非白净纤弱动漫少年，利后续 `1,024t` 水密头模雕刻）；② 标志性**破损哑光暗红短披风 `#B62822`**（全村唯一深红视觉焦点，粗布哑光无自发光，披肩至中背不遮挡 A-Pose 双臂与腰胯）；③ 风化拼接灰褐工装短褂 `#5A5248` + 交叉橄榄帆布行囊带 `#3F4D3B` + 绑定皮布前臂护腕 + 护膝 + 右肩斜背父亲遗物弹簧钢砍刀皮铁刀鞘（刀柄高出右肩，正/左/背/右四向左右解剖位置 100% 一致）。
  - **序章绝对禁区**：**零外骨骼科幻光甲、零激光武器、零自发光霓虹、零 719 旗帜或军徽**。
- **材质槽与贴图预算（≤ 2 槽，`1024×1024` ASTC 6×6 / BC7）**：
  - 槽 1 主体与服饰（`DoubleSide` 关闭，单面水密）：60% 灰褐粗布拼接短褂 `#5A5248` + 深炭灰耐磨工装裤 `#36393D`（`roughness 0.84~0.90`, `metalness 0.03`）；30% 橄榄背带/绑定护腕/护膝 `#3F4D3B` & 硬底行军靴 `#2C3239`（`roughness 0.76~0.84`, `metalness 0.06`）；
  - 槽 2 独立挂件（红披风 `Socket_Cape` + 背部刀鞘 `Socket_BackWeapon`）：红披风强制 `THREE.DoubleSide`、哑光粗布 `#B62822`（`roughness 0.85`, `metalness 0.00`, `emissiveIntensity 0`），支持序章离村前后动态切换短披风/完整披风；刀鞘金属包边与护手保留低饱和旧弹簧钢 `#9CA3AF`（`roughness 0.48`, `metalness 0.65`）。
- **定妆图与单视图路径（仓外 `SharedAssets`）**：
  - 四视图定妆表：`../SharedAssets/art-concepts/FeiTuGameWorld/hero_linchuan/01_turnaround/hero_linchuan_turnaround_4view.png`（`1344×756`）
  - 4 向单视图（`1024×1024`）：`view_front.png`、`view_left.png`、`view_back.png`、`view_right.png`
  - H3 转盘包清单：`../SharedAssets/art-concepts/FeiTuGameWorld/hero_linchuan/02_h3_turntable/h3_turntable_prompt.json`
- **亲眼 `read_file` 目检结论（5/5 全检 PASS）**：总表及 4 张 `1024×1024` 单向图均无裁边、无多余肢体、无投影文字；正面与背面刀柄均准确位于林川本人右肩侧，左右侧面均干净呈现红短披风垂坠与背部刀鞘厚度，五官立体切面极利于 `1,024t` 头模重建。

#### 1.2 标准英文 H3 `I2VA` 360° 棚拍转盘提示词（`4.00s @ 24fps` · 首帧输入 `view_front.png`）
```text
For the target video, at 0.00 seconds into the target video, <Picture 1> (from [Shot 1]) is fully referenced.

integrated_multimodal_description: [Shot 1] 3D CG stylized faceted low-poly studio character turntable render, the 20-year-old weathered East Asian wasteland protagonist Lin Chuan shown in <Picture 1> holds a completely rigid, stationary empty-handed full-body A-pose centered against the flat uniform dark neutral studio grey background #12161B, preserving his short windswept dark hair, clearly sculpted stoic weathered face, tattered matte dark-crimson rough-cloth short cloak draped across his shoulders to mid-back with zero glow, patched matte grey-brown short utility work jacket with olive-green crossed harness straps, bound leather-cloth forearm wrist wraps, dark charcoal reinforced utility trousers with worn knee pads, dusty laced wasteland combat boots, and his father's weathered leather-and-steel spring-steel machete scabbard slung diagonally across his back with the wrapped hilt peeking cleanly above his right shoulder, with strictly zero sci-fi armor, zero glowing neon parts, and zero flags or military emblems anywhere on his body. The camera performs a continuous 360-degree horizontal Arc Shot with large amplitude at slow speed at chest height around the stationary character, smoothly revealing the front A-pose at 0.00 seconds, the left side profile at 1.00 second, the full tattered crimson short cloak and diagonally back-slung machete scabbard at 2.00 seconds, the right side profile at 3.00 seconds, and returning cleanly to the opening front A-pose at 4.00 seconds under even, shadowless dual-side neutral studio lighting with crisp cool-grey rim highlights.

overall_soundscape: Quiet, steady studio room tone continues uniformly throughout the turntable showcase.

non_diegetic_music: N/A
```

---

### 角色 2：`npc_chenjie`（陈姐 · 钢骨村草药医生）

#### 2.1 资产规格与 PBR 材质约束
- **坐标系与米制**：glTF Y-Up、正面朝 `+Z`、双靴底贴齐 `Y = 0`；真实身高 **`1.65m`**（45 岁东亚风霜女性，结实干练肩背挺直，标准空手 **A-Pose**，双臂外展约 `34°`、五指展开清晰），重定向绑定 **Synty 50 骨** 通用人形骨架（直接复用于东村口 `jog` 跑动、`interact_receive` 接娃与 `walk` 领队回 `B04` 诊所全套动画）。
- **正典红线核对（严格对齐 `06-钢骨村核心NPC正典人物志.md` §4.1 与《东村口演出规范》）**：
  - 3 项必含锚点 100% 到位：① 风沙老树皮坚毅面容 + 灰白短发紧扎脑后干练发髻；② 沾有细微草药灰的深橄榄褐旧布围裙 `#4A4D3F`（覆盖旧灰褐长袖工装衫 `#5B5852`），鼓囊前口袋插着干净米白急救纱布卷 `#CFC9BE`；③ 右腰侧斜挎磨损帆布草药囊，挂干草药束 `#67B26F` 与带软木塞小陶罐（正/左/背/右四向左右解剖位置 100% 锁定右腰）。
  - **绝对禁区**：**零现代白大褂、零红十字标志、零红色衣饰/披风（不抢林川红披风焦点）、零科幻医疗仪**。
- **材质槽与贴图预算（1 材质槽，`1024×1024` ASTC 6×6 / BC7，围裙下摆强制 `THREE.DoubleSide`）**：
  - 60% 沾药灰旧灰褐长衫 `#5B5852` + 暗沥青灰长裤 `#36393D` + 旧工装靴（哑光粗布 `roughness 0.86~0.90`, `metalness 0.02`）；
  - 30% 深橄榄褐草药围裙与右腰帆布药囊 `#4A4D3F`（`roughness 0.84`, `metalness 0.03`）；
  - 10% 干草药灰绿枝叶 `#67B26F` + 洁净浅米白纱布卷 `#CFC9BE` + 哑光粗陶药罐（`roughness 0.72`）。
- **定妆图与单视图路径（仓外 `SharedAssets`）**：
  - 四视图定妆表：`../SharedAssets/art-concepts/FeiTuGameWorld/npc_chenjie/01_turnaround/npc_chenjie_turnaround_4view.png`（`1344×756`）
  - 4 向单视图（`1024×1024`）：`view_front.png`、`view_left.png`、`view_back.png`、`view_right.png`
  - H3 转盘包清单：`../SharedAssets/art-concepts/FeiTuGameWorld/npc_chenjie/02_h3_turntable/h3_turntable_prompt.json`
- **亲眼 `read_file` 目检结论（5/5 全检 PASS）**：总表及 4 张 `1024×1024` 单向图均无裁边、无多余肢体、无底阴影文字；老树皮沧桑五官与脑后灰白发髻精准立住 45 岁实干村医气质；前袋米白纱布卷与右腰草药束+小陶罐在四向视图中物理关系完全自洽，确认零白大褂/零红十字。

#### 2.2 标准英文 H3 `I2VA` 360° 棚拍转盘提示词（`4.00s @ 24fps` · 首帧输入 `view_front.png`）
```text
For the target video, at 0.00 seconds into the target video, <Picture 1> (from [Shot 1]) is fully referenced.

integrated_multimodal_description: [Shot 1] 3D CG stylized faceted low-poly studio character turntable render, the 45-year-old weathered East Asian wasteland herbal medic Sister Chen shown in <Picture 1> holds a completely rigid, stationary empty-handed full-body A-pose centered against the flat uniform dark neutral studio grey background #12161B, preserving her sun-baked wind-chapped resilient face, grey-streaked dark hair tied tightly in a practical bun at the back of her head, faded grey-brown long-sleeve coarse cotton work shirt, heavy dark olive-brown apothecary cloth apron dusted with subtle dried herb ash and bulging front pockets holding clean off-white rolled gauze bandages, dark asphalt-grey durable trousers, rugged worn work boots, and her worn crossbody canvas medicine pouch resting cleanly at her right hip with tied bundles of dried greyish-green wild herbs and a small corked ceramic salve jar, with strictly zero white lab coat, zero red cross symbol, and zero red cloth accents anywhere on her body. The camera performs a continuous 360-degree horizontal Arc Shot with large amplitude at slow speed at chest height around the stationary character, smoothly revealing the front A-pose and apron bandages at 0.00 seconds, the left side profile at 1.00 second, the full back hair bun, apron waist tie, and diagonal canvas satchel strap at 2.00 seconds, the right side profile highlighting the right-hip medicine pouch, dried herbs, and ceramic jar at 3.00 seconds, and returning cleanly to the opening front A-pose at 4.00 seconds under even, shadowless dual-side neutral studio lighting with crisp cool-grey rim highlights.

overall_soundscape: Quiet, steady studio room tone continues uniformly throughout the turntable showcase.

non_diegetic_music: N/A
```

---

## 三、本机 ComfyUI 开机后一键出片与 `ffmpeg` 抽帧指令（供人类 / `AssetDev` 直接执行）

> 当本机 ComfyUI（`127.0.0.1:8188`）空闲开机后，按 `SOP-ART-3D-001` 阶段 2 执行以下 2 步即可补齐 `.mp4` 转盘与抽帧（所有路径均相对 `../SharedAssets/art-concepts/FeiTuGameWorld/<slot_id>/02_h3_turntable/`）：

1. **ComfyUI H3 出片**：载入 `minimax_h3_fl2va_pruned_int8_convrot` 工作流，读取 `h3_turntable_prompt.json` 中的 `inputFirstFrameRelative`（`../01_turnaround/view_front.png`）作为 `<Picture 1>`、`h3Prompt` 作为正向提示词，设置 `1024×1024` / `24 fps` / `4.00s`（96 帧），输出至 `targetOutputVideo`。
2. **`ffmpeg` 五帧（四向 + 45° 校验）抽取**：
   ```bash
   # 在对应 <slot_id>/02_h3_turntable/ 目录执行：
   ffmpeg -y -i <slot_id>_turntable_360.mp4 -vf "select='eq(n,0)+eq(n,12)+eq(n,24)+eq(n,48)+eq(n,72)'" -vsync 0 h3_frame_%02d.png
   ```
   - **快车道提示**：两位角色均已产出高一致性、等身高居中对齐（`860px` 实高 / `1024×1024`）的 4 张正交单视图 `01_turnaround/view_{front,left,back,right}.png`；人类 10 秒目检通过后，中台 `AssetDev` 可直接喂 4 张单向图进入 `Pixal3D Multi-Views` + Blender 5.2 推进阶段 3，无需等待 `8188` 补跑 H3 视频！

---

## 四、合规自检与精简 4 行 SWOT

- **合规核验**：`0` 业务代码改动、`0` 二进制进 `FeiTuGameWorld/` Git 仓（全部 10 张 PNG 与 2 份 JSON 隔离存仓外 `../SharedAssets/art-concepts/FeiTuGameWorld/`）、`0` Windows 盘符绝对路径、`0` 旧称/禁用词、`0` 自行 Git；10 张生成与裁切图全部经 `read_file` 亲眼目检通过。
- **S（优势）**：林川与陈姐四视图均一次生成即达成 100% 四向左右解剖一致（林川右肩斜背刀鞘与短红披风、陈姐右腰草药囊与前袋米白纱布卷），并经全局等高前景包围盒裁切出 8 张零裁边 `1024×1024` 单向图，可直接无缝投喂中台 `Pixal3D Multi-Views`。
- **W（不足）**：① 本机 ComfyUI `127.0.0.1:8188` 探测离线，按红线未强拉进程，故 2 支 `.mp4` 实片与视频抽帧处于开机即跑预备态（JSON 与 `ffmpeg` 命令已就绪）；② 两位角色棚拍底实测 RGB 分别为 `#161A1D` 与 `#16191E`（与标称 `#12161B` 存在 `~4/255` 微差，肉眼不可见且单向裁切已用角点精准色无缝延展，进入阶段 3 抠图时仍建议按常规阈值去背）。
- **O（可复用机会）**：本批与 Batch 1 共计已形成 5 套统一规格的 `#12161B` 四视图 + 等高 `1024²` 单向图 + `h3_turntable_prompt.json` 资产模板，后续 Batch 3（刘婶、王磊、王大爷、张远等）可直接沿用同套前景裁切脚本与 H3 模板实现小时级批量定妆。
- **T（风险与建议）**：① 林川背部短红披风与斜背砍刀鞘在 `Pixal3D` 粗模阶段易产生局部粘连，强烈建议 `AssetDev` 在 Blender 5.2 中将披风（`Socket_Cape`、`DoubleSide`）与刀鞘（`Socket_BackWeapon`）拆为独立可切换子网格，兼顾序章剧情切换与动作穿模防护；② 陈姐围裙下摆与右腰草药束在 `jog` 快跑和抱娃时易与大腿穿插，建议围裙下摆赋予独立下摆骨链或双面厚片并确保药囊挂点绑定于 `Pelvis/Spine` 稳定骨。
