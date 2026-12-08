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
- **当前状态**：`[DISPATCHED]`
- **创建时间**：`2026-12-08 16:18`
- **完成时间**：`（Art_FeiTuGameWorld 完工后填写）`
- **完成度 [0-100]**：`（PM_Ops_FeiTuGameWorld 验收后填写）`
- **交付回执**：（待 Art_FeiTuGameWorld 填写）

## 评价（SWOT）
（待 PM_Ops_FeiTuGameWorld 验收后填写精简 4 行 SWOT）
- **S（优势）**：...
- **W（不足）**：...
- **O（可复用机会）**：...
- **T（风险与建议）**：...
