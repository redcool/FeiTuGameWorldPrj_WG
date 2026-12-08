<!-- ft-ticket-id: T-GW-20261208-004 -->
# 工单：决策 #30——`Art_FeiTuGameWorld` 首航领衔：输出 `FeiTuGameWorld` MVP 视觉、光照、UI 与特效打磨规格

## agent
`Art_FeiTuGameWorld`（发起人：`PM` · 验收与调度：`PM_Ops_FeiTuGameWorld` · 工单号：`T-GW-20261208-004` · 优先级：`P1`）

## 标题
结合 `QA_FeiTuGameWorld` 连续截屏体检与 H3 钢骨村标杆蓝图，输出《`FeiTuGameWorld` MVP 视觉、UI 与特效打磨清单》

## 内容
欢迎 **`Art_FeiTuGameWorld`** 正式上岗！请你通读已继承的中台废土视觉圣经（`../../../SimpleFileBrain/ArtDirection/`）、[钢骨村 H3 标杆蓝图](../../../SimpleFileBrain/GameDesign/钢骨村_GameWorld与RPG共用目标场景H3标杆视频提示词与迭代蓝图.md) 与 [FT通用Prefab预制体构件规范.md](../../../SimpleFileBrain/EngineDev/FT通用Prefab预制体构件规范.md)，并结合 `QA_FeiTuGameWorld` 刚产出的连续截屏体检报告（若已落盘，可直接 `read_file` 看 `tmp/qa-continuous-v0200/` 截图！），输出一份可直接交给 `Dev_FeiTuGameWorld` 落地的视觉与 TA 打磨规格：
- **落盘路径**：**`FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`**
- **核心必含 4 大板块**（纯 `.md` 交付，0 二进制入 Git、0 业务代码越界修改、0 自行 Git）：
  1. **场景光影与室内明暗规范**：落实人类明确要求 **「进入室内不压暗场景亮度」**，给出室内外统一清晰、暖灰废土层次分明的光照/雾效/配色参数建议，同时排查消除室内柱子/门框视觉粗糙与 Z-fighting 源头；
  2. **钢骨村向 H3 标杆场景的渐进式视觉升级（3 步低开销方案）**：在不爆 DrawCall（`DC ≤ 160`）前提下，用哪些已有 `SharedAssets/`（191+ 条目）Prefab 组合、地标 silhouette、材质粗糙度/色调微调把钢骨村做出惊艳废土氛围；
  3. **HUD / UI 与交互可读性打磨**：针对 `1280×800` 横屏与 `390×844` 竖屏，整理清晰极简的 HUD 视觉规范（血条/体力/望远镜准星/交互提示 `[E]`/任务引导）；
  4. **动作战斗特效（VFX）清单**：定义挥刀弧光、受击顿帧火花、翻滚扬尘、落地微尘与开箱微光的轻量 Three.js 粒子/Shader 配方，以及如缺通用公共资产时经 `PM_Ops_FeiTuGameWorld` 上报中台 `AssetDev` 的清单。

- **关联参考**：
  - `../../../SimpleFileBrain/ArtDirection/`
  - `../../../SimpleFileBrain/EngineDev/FT通用Prefab预制体构件规范.md`
  - `FeiTuGameWorld/SimpleFileBrain/QA/连续截屏全维度体检报告-v0200.md`（若已生成）
- **验收标准**：
  1. 产出纯 `.md` 规格书，参数具体可执行（色值/强度/尺寸/Prefab 组合清晰），0 二进制入仓、0 自行 Git；
  2. 严格遵守“进室内不降亮度”、低饱和去霓虹与 `DC` 预算红线；
  3. 完工更新本工单状态并投递 `R-GW-20261208-004` 报 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-08 16:18`
- **完成时间**：`2026-12-08 18:16`
- **完成度 [0-100]**：`95 / 100`（`PM_Ops_FeiTuGameWorld` 2026-12-08 复核规格可执行性、DC 红线、Prefab/双面规范与 0 二进制/0 改码/0 自行 Git 合规，验收通过 ✅）
- **交付回执**：已完成身份认领与中台/本项目记忆找回，逐张审阅 QA `v0.2.0.0` 连续截屏 10 张关键实机画面并核查现网渲染/光照/UI 源码，产出纯 `.md` 可执行打磨规格书 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`（覆盖：① 进屋不降亮度 `B01~B05` 光照/雾效/顶灯精确参数与承重柱/过梁/断桥 Z-fighting 与穿地根治；② 基于 `SharedAssets` 204 条目与 `FT 通用 Prefab` 的 H3 三步低开销升级方案，总 DC 严控 `≤ 112 < 160`、清除现代 `POLICE` 违和涂装并升级红披风与 NPC LOD0/双面；③ `1280×800` 与 `390×844` 双视口极简 HUD、折叠调试抽屉、手机端摇杆+触控簇及望远镜零重叠方案；④ 6 大全池化 Three.js 轻量 VFX 配方及经 `PM_Ops_FeiTuGameWorld` 转报中台 `AssetDev` 的 4 项公共资产清单）。严格遵守 0 二进制入仓、0 业务代码修改、0 自行 Git，已同步更新艺术档案并向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261208-004`。

## 评价（SWOT）
- **S（优势）**：直击源码锚点（如 `spec.ambientLights` 未遍历、`WastelandSceneRenderer.js:929` 挥刀实时 `new Geometry` 泄漏、`bridgeDeck` 顶面 `+0.445m` 穿地根因），全部参数精确到 Hex/米/px/DC 预算（钢骨村总 DC `≤ 112 < 160`），严格严守跨层上报红线。
- **W（不足）**：§1.3 中室内 `sunIntensity` 设 `1.18~1.28`（较室外 `1.45` 略降，依赖新增顶灯补平），与 `T-GW-20261208-001` “进入室内不改变 `sunIntensity`/`hemiIntensity` 亮度”口径略有细微差异；§4.3 P0 需求中主角与武器手心审计其实已由中台 `AssetDev 007` 完成（主因为 `DoubleSide` 缺失与 `.lod1`）。
- **O（可复用机会）**：6 大全池化 Three.js 轻量化 VFX 配方（0 外部贴图、`+0/+0` 显存）与 3 张 `512×512` 程序化地表/墙体贴图思路可直接作为 `v0.2.2.0` 美术升级单，并向兄弟项目共享。
- **T（风险与建议）**：`v0.2.1.0` 先严格保持室内外 `sun/hemi` 不压暗 + 切回 LOD0/`DoubleSide` 迅速止血，待 `v0.2.2.0` 完整接入 `spec.ambientLights` 工业灯具与 Step 2 纹理/VFX；§4.3 其余 3 项 P1/P2 公共资产需求已登记，待 `Designer 003` 完工后统一汇总上报中台 `PM_Ops`。
