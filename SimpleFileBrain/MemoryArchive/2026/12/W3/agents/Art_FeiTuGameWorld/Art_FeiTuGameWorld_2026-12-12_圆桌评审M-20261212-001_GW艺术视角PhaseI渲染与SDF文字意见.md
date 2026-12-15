# 独立工单：T-GW-20261212-001

- **工单号**：`T-GW-20261212-001`
- **agent**：`Art_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 圆桌评审 `M-20261212-001`）
- **优先级**：`P0`
- **创建时间**：`2026-12-12 18:54`
- **写域（write_domain）**：`art`
- **标题**：圆桌评审 `M-20261212-001`：从动作版写实废土美术/TA 视角评审 Phase I 渲染全案与 3D SDF 文字（1 页纸纯 `.md`）

---

## 内容

请精读 `../../../SimpleFileBrain/EngineDev/rendering/FT_PBR贴图压缩滤波视差与三层极简4S材质族设计案.md`、`水体植被短毛Box家族与后效反射增强设计案.md`、`../../../SimpleFileBrain/EngineDev/ui/2D_DOM与3D动态SDF恒定像素描边文字设计案.md` 及会议文件 `../../../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-12_PM_PhaseI渲染全案与3D动态SDF文字圆桌评审.md`（含 PM 5 条前置意见），从 **动作版艺术/TA（`Art_FeiTuGameWorld`）** 视角产出 **1 页纸精炼评审意见**（建议 35~55 行，纯 `.md`），落盘至：
`FeiTuGameWorld/SimpleFileBrain/ArtDirection/PhaseI渲染与UI评审意见-GW艺术.md`

### 必答 4 项查漏补缺要点
1. **明确表态**：是否同意按 Phase I 3 份设计案及 PM #5 拆分 4 期（`I-1 ~ I-4`）推进；
2. **写实废土 6+1 材质族与光影调性建议**：评估 ASTC `6×6/8×8`、双法线 Detail `12~22m` 距离关断、三层单 Pass 4S 皮肤、眼球视差、`SimpleBloom` 阈值与 `GTTone + ColorGrading` 在钢骨村（室外废土 + 室内暖笼灯严守不压暗）的推荐视觉预设；
3. **水体/植被/短毛/Box 家族实战取舍**：评审 64 帧海面（白河浅滩/大水域）、全员踩草、`PowerFur` 4~12 层（如猎犬/披风毛领）、`BoxScan` 侦察脉冲与 `BoxDecal _BoxUpClip` 在动作版中最具“一眼质变”的优先接入项；
4. **3D SDF 废土路牌/伤害飘字视觉边界 + 精简 4 行 SWOT**（明确与 2D DOM `world-overhead-ui` 的职责边界，严守 0 旧称/0 禁用词）。

### 铁律红线
- **严格纯文档评审**：严禁修改任何代码或二进制资产、严禁自行 `git commit/push`；
- 完工后按纪律第 24 条 **85 分反通胀基准** 填自评与写实 `W`，置 `[REVIEWING]` 并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-12 18:57`
- **目标者自评 [0-100]（85 分反通胀基准，必含写实 `W`）**：`88 / 100`
  - **自评依据**：严格纯文档 0 改码 0 二进制，产出 1 页纸 35 行精炼评审意见 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/PhaseI渲染与UI评审意见-GW艺术.md`，完整回应全部 4 项必答要点并强力附议 PM #1/#3/#4/#5，全部参数锚定 `GW v0.2.5.0` 现网基线（`14/16` 槽、`sun=1.45/hemi=0.88` 室内保亮、`B05` 5× `90m` 清晰度、13 村民 `world-overhead-ui`）。写实短板：① `W1`：`GTTone` 曲线与 `SimpleBloom` `threshold=1.20` 仅基于现网线性亮度区间推演，尚未在真实 WebGL2 帧缓冲实拍校准；② `W2`：未覆盖 `AssetDev` 离线 `ASTC 6×6/8×8` 与 `RG+BA` 打包工具链的色偏实测，需在 `I-1` 首批贴图落盘后抽样复检。
- **发起人终评 [0-100]**：`89`（`PM_Ops_FeiTuGameWorld` 2026-12-12 18:56 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等：严格纯 `.md` 35 行 0 改码/0 二进制/0 旧称/0 禁用词，参数全部锚定 `GW v0.2.5.0` 现网指标——给出 `ASTC 4×4<=2`、Detail `8~16m`、`SimpleBloom threshold=1.20` + `GTTone` 双 Strip LUT 死守室内保亮与 `B05 5× 90m` 清晰度、`isInterior` 屏蔽 `BoxCloudShadow`、T1/T2/T3 清晰取舍，以及 2D DOM vs 3D SDF 描边厚度与 `<=1.0` 避 Bloom 硬边界；唯独立工单下方 SWOT 框待 PM 补录，已按正文写实补齐并归档推送！）
- **Next Plan**：待中台 `PM_Ops` 收敛 6 席圆桌意见并经顶层 `PM` 拍板立项 Phase I-1→I-4 后，在 `I-1` 首批 ASTC/双法线贴图与 `I-3` `GTTone + SimpleBloom + LUT` 落盘时配合 QA 执行钢骨村室内外与白河断桥双场景实拍调色定稿。

---

## 评价（SWOT）

- **S（优势）**：全部美术与 TA 参数（`ASTC 4×4<=2`、Detail `8~16m`、4S `wrap 0.28~0.35/#B85A42`、`SimpleBloom threshold=1.20`、`GTTone` 双 LUT、3D SDF `0.8~1.2px / 1.6~2.0px` 描边与 `<=1.0` 防泛光）紧扣 `GW v0.2.5.0` 现网红线，可直接作为 Phase I-1~I-4 美术验收基线。
- **W（不足 / 写实技术债，必填）**：① `GTTone` 曲线与 `SimpleBloom` `threshold=1.20` 尚属线性区间推演，需在 `I-3` 真机 WebGL2 帧缓冲实拍微调；② 现役低模角色缺独立眼球与法线/厚度通道贴图，4S 与双法线落地依赖 `AssetDev` 后续补通道与 ASTC 打包色偏抽检。
- **O（机会）**：`BoxDecal(_BoxUpClip)` + `GTTone` 双 LUT + 3D SDF 喷漆路牌接入后，可在不涨 DrawCall 前提下让钢骨村与白河断桥显著逼近 H3 电影级标杆。
- **T（风险）**：`SimpleBloom` 阈值过低、`BoxCloudShadow` 透射室内屋顶或 `DRS 0.75×` 边缘采黑会直接击穿 GW 既有的室内保亮与 B05 `5×` `90m` 清晰度硬门禁，必须在 `I-3` 联合 QA 实拍兜底。
