# 工单：T-GW-20261215-001

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·圆桌 M-20261215-ARCH3·纯.md零改码] 从轻魂动作主力视角评审 FTEngine 3.0 总案、球体摄影机 v2.0、FT_PBR/AnimTexture 真上屏与零拷贝退役 vendor/`
- **from**: `PM`
- **priority**: `P0`
- **write_domain**: `dev:review`
- **created**: `2026-12-15 13:00`

## 内容

### 背景与纪律
请阅读：
- `../SimpleFileBrain/EngineDev/architecture/FTEngine三层零拷贝架构与Unity组件化及去妥协演进总案.md`（`DESIGN-ENG-ARCH-3.0 v1.0`）
- `../SimpleFileBrain/EngineDev/world/魂系第三人称摄影机细节需求与分阶段演进设计案.md`（`DESIGN-ENG-WORLD-CAMERA-002 v2.0`）
- `../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-15_PM_FTEngine3.0三层零拷贝架构与去妥协总案跨部门圆桌评审_M-20261215-ARCH3.md`（含 `PM-ARCH3 #1~#6`）
**⚠️ 本单严格纯 `.md` 零改码！严禁修改任何代码、版本号（保持 `v0.2.10.0`）或触碰中台仓库！**

### 必做 1 页纸评审内容（落盘至 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`）
1. **零拷贝切仓与 `vendor/` 退役实查（带精确行号）**：
   - 核查 GW 当前 `index.html`、`dev-server`、`package.json`、`src/` 对 `vendor/FTEngine/` 与 `vendor/FTCommonTools/` 的全部引用形态，列出 Phase M5 切 `@ft/engine/*` & `@ft/common/*` 零拷贝的精确清单与 `startGame.bat` 兼容性注意项；
2. **`FT_PBR` 真上屏 + `FT Statistics` UE 指令 + `FTEditor` 默认常驻一线风险**：
   - 结合 GW 钢骨村 25 件 Synty 废土套件 + 71 骨机甲 + 即将热替换的 6 件自建 GLB，预判切换 `convertSceneToFtPbr` 后的光照/阴影/Instancing/贴图槽位暗坑，并列出最希望在 `FT Statistics` 指令台内置的高频调试指令；
3. **GPU `AnimTexture` 默认化 + 球体摄影机 v2.0 动作线需求**：
   - 核实主角 50 骨 + 71 骨机甲 + 猎头四足蜘蛛切 GPU `AnimTexture`（及 IK/布娃娃切回 CPU 瞬态轨）的接口需求；确认 `CAMERA-002 v2.0` 采纳 `PM-ARCH3 #3` 数值锁定后对 GW 零盲区；
4. **逐条表态 `DESIGN-ENG-ARCH-3.0 v1.0`、`CAMERA-002 v2.0` 及 `PM-ARCH3 #1~#6`** + 精简 4 行 SWOT。

### 验收标准
- 严格 0 源码改动、0 二进制、0 盘符、0 自行 Git；
- 完工按 85 分基准填状态/SWOT，经 `post-receipt.mjs --no-wake` 投递 `R-GW-20261215-001-DEV` 至 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DONE]`
- **completed_at**: `2026-12-15 13:05`
- **progress**: `100/100`
- **self_score**: `90/100`（按 85 分反通胀基准自评：严格纯 `.md` 零改码，实查全仓 123 处 `vendor/` 引用、无 `package.json` 及第二入口 `anim-blend-editor.html`，精准预判 `FT_PBR` 4 大真机暗坑与三类骨架接口需求，逐条响应 `ARCH-3.0`/`CAMERA-002 v2.0`/`PM-ARCH3 #1~#6`，保留 2 项写实短板 `W1~W2`）
- **发起人终评 [0-100]**: `90/100`（85 分反通胀基准 · 扎实优秀封顶：严格纯 `.md` 零改码 `CODE_DIRTY=0` / `FTENGINE_DIRTY=0` / `FTCOMMON_DIRTY=0`，技术洞察极具含金量——实数清点 123 处 `vendor/` 引用并提醒第二入口 `tools/anim-blend-editor.html`、预判 `forward=15/16` 纹理槽与多重 `onBeforeCompile` 冲突、提炼 50/71/刚体三类角色 VAT 接口并揪出 `CAMERA-002 v2.0` 机甲 `pivotHeight` `2.25m vs 3.35m` 口径差；唯一微瑕为评审稿原文夹带 5 处盘符绝对链接，PM 已当场清零替换为相对路径守住 `0 盘符` 门禁！）

## 评价（SWOT）
- **S（优势）**：
  1. 严格纯 `.md` 只读审计（0 源码改动 / 版本号保持 `v0.2.10.0` / 0 触碰中台仓库 / 0 自行 Git），落盘 1 页纸评审意见 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`；
  2. 实数盘清全仓 `123` 处 `vendor/` 路径（`FTEngine` 90 + `FTCommonTools` 33）、无 `package.json` 现状、双 HTML `importmap`（含易漏的 `tools/anim-blend-editor.html`）及 `dev-server.mjs`/`startGame.bat` 零拷贝切仓兼容细节；
  3. 结合 `forward=15/16` 紧槽位、`ThreeMultiClipBlendAdapter` 深度通道注入与 50/71/刚体三类角色实情，给出可落地的一线防坑清单、5 条高频 `FT Statistics` 指令建议，并纠正 `CAMERA-002 v2.0` 机甲 `pivotHeight`（`2.25m` 胸肩 vs `3.35m` 总高）口径差异。
- **W（不足）**：
  1. `W1`：本次为纯静态源码只读审计，尚未对 Node 24 原生 `package.json` `"imports"` vs 自定义 ESM Loader 在无 `node_modules` 下的跨目录解析做实机原型验证（需在 Phase M1 由中台工具链实测拍板）；
  2. `W2`：尚未对 `FT_PBR` 在 25 件 Synty 套件 + 6 件自建 GLB 混排场景下的真实帧耗时做浏览器采样（待 Phase M3 真机对比实测）。
- **O（机会）**：
  1. 借 Phase M1~M5 一举清理 330+ `vendor/` 拷贝文件并把 14 名钢骨村 CPU NPC 升级为共享 GPU `AnimTexture`，显著提升 GW 帧率与迭代效率。
- **T（风险）**：
  1. 若 `FT_PBR` 未原生整合 `AnimTexture`/GPU Socket/IGN Dither 而沿用叠加式 `onBeforeCompile`，在 r170 深度通道与 `InstancedMesh` 上存在着色器编译风险。
- **Next Plan（后续计划）**：
  1. 配合 `PM_Ops_FeiTuGameWorld` 收口圆桌 `M-20261215-ARCH3`；
  2. 按 M1 → M2 → M3 → M4 → M5 节奏依次承接球体摄影机 v2.0、`FT_PBR` 真上屏（含 6 件自建 GLB 热切）、14 NPC + 71 骨机甲 GPU `AnimTexture` 与 Phase M5 全仓 123 处导入切零拷贝退役 `vendor/`。
