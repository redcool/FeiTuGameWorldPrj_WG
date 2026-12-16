<!-- ft-ticket-id: T-GW-20261216-007 -->
# 工单：决策 #81 轻 3A 拂晓冲刺 — 钢骨村 10 分钟 MVP 手感打击感、演出与 60 帧体验精修策划总案（含 H3 标杆分镜提示词）

## agent
`Designer_FeiTuGameWorld`（发起人：`PM` · 验收人：`PM_Ops_FeiTuGameWorld` · 工单号：`T-GW-20261216-007` · 优先级：`P0` · 写域：`design`）

## 标题
输出《决策 #81 钢骨村轻 3A 手感打击感与 60 帧体验精修总案》（`GD-GW-LIGHT3A-081`）与 2 支 MiniMax H3 轻 3A 标杆视频提示词包，为今晚 `Dev_FeiTuGameWorld v0.4.0.0` 实现「更好看、更好玩、全端 60+ FPS、UE5 级相机与运动手感」提供可直接照表施工的精修蓝图。

## 内容

人类主理人（`gamebox1`）刚刚正式授权顶层 `PM` 统筹今晚冲刺，明天上午亲测 **`FeiTuGameWorld` 轻 3A 体验版（`v0.4.0.0`）**！顶层 `PM` 实拍检视 `v0.3.2.0` 后，已锁定 5 大短板：
1. 主角仍为光头占位模型（中台 `AssetDev` 今晚将交付真 `hero_linchuan.glb` 供热替换）；
2. 室外地面与建筑过于平灰、地下室 Boss 预警竟是僵硬粉色长方片；
3. 尚未接上正在开发的 UE5 双预设手感（`FTEngine v0.5.8.0/v0.5.9.0`：`souls_weighty` ↔ `tactical_lyra` 热切 + 分轴相机 Lag + CMC 180° Pivot/台阶抗抖 + 动画四件套）；
4. 实机 `1280×800` 仅 `42.5 FPS`（`DC 149~188`），远未达到人类硬要求的**「所有设备稳定 60+ FPS」**；
5. 战斗打击反馈、音效氛围与 10 分钟箱庭探索钩子还可以再上一个台阶！

### 严格边界与红线
- **允许写入**：仅限 `FeiTuGameWorld/SimpleFileBrain/GameDesign/`、`FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/`、`FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-Designer_FeiTuGameWorld.md`；可选向仓外 `../SharedAssets/art-concepts/FeiTuGameWorld/light3a_h3_benchmark/` 落盘 H3 JSON 提示词（0 二进制进 Git）。
- **严禁触碰**：任何游戏源码（`src/`、`tests/`）、中台目录（`../FTEngine`、`../FTCommonTools`）、其他游戏仓；严禁自行 `git commit/push`；全文档 `0` Windows 盘符、`0` 违禁旧称。

### 交付清单（纯 `.md` + 可选仓外 H3 JSON，精准紧凑 `<= 220L`）

落盘 **`FeiTuGameWorld/SimpleFileBrain/GameDesign/决策81_钢骨村轻3A手感打击感与60帧体验精修总案.md`**（`GD-GW-LIGHT3A-081`），必须包含 5 个可直接给 `Dev` 落地的硬模块：
1. **UE5 级角色与相机双预设实装规格（对接 `FTEngine v0.5.8.0 / v0.5.9.0`）**：
   - `FeiTuGameWorld` 默认 `souls_weighty`（写实沉稳），同时在 HUD 设置菜单与 UE 控制台（`feel.Preset`）提供 `0ms` 一键热切 `tactical_lyra`（干脆跟手）并经 `SaveSystem` 持久化；
   - 明确 5 个 `CameraMode` 参数表（探索 / 冲刺 / 锁怪 / 地下室 Boss / 室内窄屋）及 25cm 台阶/斜坡 Foot IK 接入点。
2. **轻 3A 战斗打击感「六件套」参数表（让战斗真爽起来）**：
   - 彻底废除地下室僵硬粉色长方片预警，改为 **地面战术环形/扇形动态蓄力危险区 + 巨鼠双目猩红暴闪 + 蓄力低吼前摇 + 地面震波环**；
   - 给出精确的刀光拖尾（`TrailRenderer` 颜色/宽度/衰减）、顿帧（严守 `0` 伤冷铁 `= 0ms` / 普攻命中 `45ms` / 重击或破防处决 `75ms`）、`CameraImpulse` 振幅与方向、命中火星/尘土粒子爆发、巨鼠 5 招破韧处决高光窗口、以及极简 WebAudio 程序化音效触发清单（风声/铁靴脚步/劈砍呼啸/命中闷响/破防金属鸣/巨鼠低吼）。
3. **10 分钟真 MVP 黄金心流精修（零冷场、零迷路）**：
   - 核对从出生点 → 暖笼灯指引 `B05` 拾取半熔弹簧钢砍刀 → 穿屋搜刮 + 伏击变异鼠首战 → 周村长 27 字交托 → 20m 地下室巨鼠 Boss 决战夺钥匙 → 推开东大门远眺 719 基地巨型机甲剪影 的每 1 分钟情绪起伏与微交互钩子（补给箱微光、关键提示淡入淡出不挡视野）。
4. **全设备 `>= 60 FPS` 体验与性能硬预算表**：
   - 给 `Dev` 定死目标红线：PC `1280×800 >= 60 FPS`（`DC <= 75`、`Tris <= 80K`、`VRAM <= 95MB`），Pad `768×1024 >= 60 FPS`（`DC <= 65`），Mobile `390×844 >= 60 FPS`（`DC <= 55`）；列明 3 档自适应画质与 `DynamicResolutionScaler` 降级策略。
5. **2 支 MiniMax H3 轻 3A 标杆参考视频提示词（`h3-prompt-writing` 标准英文 JSON）**：
   - Shot 1：钢骨村黄昏暖灯荒草街道 + 林川红披风斩击变异鼠（光影、粒子、镜头跟拍标杆）；
   - Shot 2：20m 混凝土钢梁地下室顶光尘埃 + 巨鼠 Boss 猩红双目冲锋与翻滚反击标杆；
   - 存仓外 `../SharedAssets/art-concepts/FeiTuGameWorld/light3a_h3_benchmark/` 并在总案附路径索引（严禁在无 ComfyUI 时强起服务）。

- **验收标准**：
  1. 总案条理硬核、参数精确到数值/颜色/ms，可直接作为 `Dev_FeiTuGameWorld v0.4.0.0` 施工单；
  2. `0` 业务代码改动、`0` 二进制进 Git、`0` 盘符、`0` 旧称、`0` 自行 Git；完工经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-007-DES` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-16 22:34`
- **完成时间**：`2026-12-16 22:35`
- **目标者自评 [0-100]**：`89 / 100`（严格遵循纪律第 24 条 85~90 反通胀基准）
- **发起人终评 [0-100]**：**`90 / 100`**（按纪律第 24 条 85 分反通胀基准：精炼高密、参数直连引擎与实测靶标，PASS 准予归档承接 `v0.4.0.0`）
  - **PM 4 行 SWOT**：
    - **S**：114 行（`<=220L`）、`0` 盘符、`0` 旧称、`0` 改码，精确对齐 `LocomotionFeelPresets.js` 与 `CameraModeBlendStack.js` 实参，废除粉色长方片改四层战术危险环 + 打击感六件套 + 8 类 WebAudio Cue，并产出 2 支合规英文 T2VA H3 JSON 落仓外。
    - **W**：B05 提前解锁未淬刃砍刀与 `v0.3.1.0` 既定单测略有衔接调整，且 UE5 双预设/Foot IK 强依赖中台 `FTEngine v0.5.8.0/v0.5.9.0` 封版节奏。
    - **O**：`GD-GW-LIGHT3A-081` 经 PM 与美术规格合流裁决（已记入 `夜班-2026-12-16.md`），可直接作为今晚 `Dev v0.4.0.0` 拂晓冲刺施工总表。
    - **T**：后续压缩 `DC <= 75` 时须严格执行合批禁区白名单，严防误合动态门/油桶/交互箱。
- **交付回执**：已落盘主总案 `FeiTuGameWorld/SimpleFileBrain/GameDesign/决策81_钢骨村轻3A手感打击感与60帧体验精修总案.md`（`GD-GW-LIGHT3A-081`，**115 行 `<=220L`**）及 2 支仓外 MiniMax H3 英文 T2VA 标杆 JSON（`../SharedAssets/art-concepts/FeiTuGameWorld/light3a_h3_benchmark/shot01_steelbone_dusk_combat_h3.json` 与 `shot02_basement_giant_rat_boss_h3.json`）。完整覆盖 UE5 双预设（`souls_weighty` 默认 / `tactical_lyra` `0ms` 热切 + `feel.Preset` + 持久化）与 5 态 `CameraMode` + 25cm 台阶/主角专属 Foot IK、废除粉色长方片改四层战术危险环+巨鼠红目暴闪+打击感六件套、10 分钟零冷场心流精修（B05 提前拿未淬刃半熔砍刀、B02 淬刃升级）、PC/Pad/Mobile 全端 `>=60 FPS`（`DC <= 75/65/55`）五步减负与 DRS 滞回策略。客观自测：H3 语法检核 2/2 PASS、违禁旧称/串人/盘符均 `0` 命中、0 代码修改/0 二进制进 Git/0 触碰中台/0 自行 Git、官方零拷贝单测 **`105/105 PASS`**，已投递回执 `R-GW-20261216-007-DES` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。Next Plan：建议验收后立交 `Dev_FeiTuGameWorld` 启动 `v0.4.0.0` 拂晓冲刺施工。

## 评价（SWOT）
- **S（优势）**：精准锚定 `v0.3.2.0` 实拍 5 大短板与中台 `DESIGN-ENG-FEEL-UE5-001` 精确参数，115 行高密表格式规格可直接供 `Dev` 照表填参，同时附带 2 支合规 H3 标杆分镜。
- **W（不足）**：① UE5 双预设与主角 Foot IK 依赖中台 `FTEngine v0.5.8.0/v0.5.9.0` 同步封版，若动画四件套延后则需先落相机与 CMC 双预设；② 主角 `hero_linchuan.glb` 依赖 `AssetDev` 今晚交付热替换，未到位前需保留无报错兜底。
- **O（可复用机会）**：双预设手感、四层战术危险环、打击感六件套与地上地下互斥视区剔除方案可直接复用到后续青岩镇与白河断桥大世界切片。
- **T（风险与建议）**：压缩 `DC <= 75` 做静态合批时须严防误合动态门/补给箱/可毁油桶，建议 `QA` 在三端 60+ FPS 终验中同步覆盖 10 分钟一镜到底交互门回归。
