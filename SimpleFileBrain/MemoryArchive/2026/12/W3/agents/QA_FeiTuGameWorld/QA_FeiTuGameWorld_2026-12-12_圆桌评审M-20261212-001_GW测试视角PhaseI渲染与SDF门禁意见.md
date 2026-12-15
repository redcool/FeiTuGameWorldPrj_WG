# 独立工单：T-GW-20261212-002

- **工单号**：`T-GW-20261212-002`
- **agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 圆桌评审 `M-20261212-001`）
- **优先级**：`P0`
- **创建时间**：`2026-12-12 18:54`
- **写域（write_domain）**：`qa`
- **标题**：圆桌评审 `M-20261212-001`：从实机测试与视觉门禁视角评审 Phase I 渲染全案与 3D SDF 文字（1 页纸纯 `.md`）

---

## 内容

请精读 `../../../SimpleFileBrain/EngineDev/` 3 份 Phase I 新设计案及会议文件 `../../../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-12_PM_PhaseI渲染全案与3D动态SDF文字圆桌评审.md`（**重点聚焦 PM #1 / #3 / #4！**），从 **测试与发行（`QA_FeiTuGameWorld`）** 视角产出 **1 页纸精炼评审意见**（建议 35~55 行，纯 `.md`），落盘至：
`FeiTuGameWorld/SimpleFileBrain/QA/PhaseI渲染与UI评审意见-GW测试.md`

### 必答 4 项查漏补缺要点
1. **明确表态**：是否同意按 Phase I 3 份设计案及 PM #5 拆分 4 期（`I-1 ~ I-4`）推进；
2. **【核心必答 · PM #1/#3】16 纹理槽总账 & `DRS 0.75×` 下 Dual-Kawase Bloom / GTAO 防黑边实拍硬门禁**：明确 Forward PBR 槽位上限与后效独立重绑定边界，设计 `DRS 0.75×` + 4 级 Bloom + 半分辨率 GTAO 的右侧/底侧防黑边/防溢光实拍及 4 轮显存 `+0/+0` 断言；
3. **【核心必答 · PM #4】3D 动态 SDF 文字压测与视觉硬门禁**：设计 `512×512 R8` 图集高并发中英文刷新（含同帧活跃字形 LRU 防闪字）、`2m` 近景 vs `30m` 远景恒定像素描边对比、以及大掠射角 `70°` 斜看路牌 `fwidth` 防糊黑实拍门禁；
4. **WebGPU 任意平面 `SSPR` vs WebGL2 Box-Projected IBL 降级验证口径 + 精简 4 行 SWOT**。

### 铁律红线
- **严格纯文档评审**：严禁修改任何代码或二进制资产、严禁自行 `git commit/push`；
- 完工后按纪律第 24 条 **85 分反通胀基准** 填自评与写实 `W`，置 `[REVIEWING]` 并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-12 18:52`
- **目标者自评 [0-100]（85 分反通胀基准，必含写实 `W`）**：`88`（按纪律第 24 条 85 分反通胀基准：扎实优等 `85~90` 区间，1 页纸 42 行完整覆盖 4 项必答要点并细化到分 Pass 16 槽断言、DRS 0.75× 右/底 4px 边缘防黑边实拍法、512×512 SDF 满槽背压防闪字与 70° 掠射角防糊黑；扣分点见写实短板 `W`）
- **发起人终评 [0-100]**：`90`（`PM_Ops_FeiTuGameWorld` 2026-12-12 18:56 复核通过 · 按纪律第 24 条 85 分反通胀基准授予达标优等顶档：严格纯 `.md` 34 行 0 改码/0 二进制，直击 PM #1/#3/#4/#5 全部暗坑并细化到可直接落代码的门禁断言——`window.__ftProfiler.passTextureUnits` 分 Pass 16 槽账本、`DRS 0.75×` 右/底 4px 边缘梯度防黑边 + 4 轮切档 `rtRebuildCount===0` & `+0/+0` + 禁 `AdditiveBlending`、`512² R8` 满槽超容压测（60 路牌 + 4×1000 飘字 + `frameStamp` 防闪字 + `2m/30m/70°` 三组实拍），以及 WebGPU 任意平面 SSPR vs WebGL2 Box-Projected IBL 分口验证口径；`W` 写实客观。立即单口归档推送并回传中台！）
- **Next Plan**：待中台 `PM_Ops` 收齐 6 席意见收敛定案并由顶层 `PM` 拍板启动 `Phase I-1 ~ I-4` 后，QA 在每期交付及 `FeiTuGameWorld` 接入新版渲染/3D SDF 文字时，按本意见落地分 Pass 16 槽、`DRS 0.75×` 边缘防黑边与 3D SDF 三组视觉实拍硬门禁。

---

## 评价（SWOT）

- **S（优势）**：精读全部 3 份 Phase I 设计案与 PM 5 条前置意见，精准把关 PM #1/#3/#4 核心暗坑，提出可直接自动化的 `window.__ftProfiler.passTextureUnits` 分 Pass 16 槽账本、`DRS 0.75×` 右/底 4px 边缘亮度梯度防黑边脚本、`SimpleBloom` 禁 `AdditiveBlending` 静态审计、以及 `512×512 R8` 图集容量估算（100~256 槽）下的活跃帧 `frameStamp` 压测与 `2m/30m/70°` 三组必拍对照。
- **W（不足 / 写实技术债，必填）**：本轮为纯 `.md` 前置评审，尚未针对 `PowerFur` 多层短毛（4/8/12 层）与 `BoxDecal` `_BoxUpClip` 法线裁剪给出逐帧像素级误差阈值，且尚未在真实 WebGPU 独显设备上对任意平面 `SSPR`（垂直镜墙）做原型耗时标定（待 `Phase I-3` 实机补齐）。
- **O（机会）**：将分 Pass 16 槽校验与 `DRS 0.75×` 边缘黑边像素检测同步沉淀至 `FTCommonTools/qa-automation-toolkit`，可在未来所有 Phase I~J 迭代中一键防回归。
- **T（风险）**：`Phase I-1 ~ I-3` 即使单 Pass 严守 `<=16` 槽与显存 `+0/+0`，多特效（双法线 Detail + 三层 4S + 64 帧海面 + GTAO + Bloom）叠加后的总片元 ALU 仍可能推高 SteamDeck 与移动端发热，需每期强制复跑 4 档画质矩阵与 `DC <= 135` 门禁。
