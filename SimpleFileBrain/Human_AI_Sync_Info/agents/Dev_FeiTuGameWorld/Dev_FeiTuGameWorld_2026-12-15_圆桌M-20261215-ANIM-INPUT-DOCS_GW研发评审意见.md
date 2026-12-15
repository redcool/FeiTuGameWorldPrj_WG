# 工单：`T-GW-20261215-005` — 圆桌评审 `M-20261215-ANIM-INPUT-DOCS`（纯 `.md` 零改码）：审评魂系动作混合、`FTAT v2`、统一输入键位与轻攻零延迟手感

## 1. 基本信息
- **工单编号**：`T-GW-20261215-005`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（执行验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **写域锁定**：**严格纯 `.md` 零改码！** 仅落盘 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-动作输入与文档归仓-GW研发.md`（**严禁改动任何业务代码/数据/版本号，保持 `v0.3.0.0`，严禁触碰中台仓库，严禁自行 Git**）
- **待审材料（只读）**：
  - `../SimpleFileBrain/Human_AI_Sync_Info/meetings/会议_2026-12-15_PM_魂系分层动作混合FTATv2与统一单向输入及文档随码归仓圆桌评审_M-20261215-ANIM-INPUT-DOCS.md`（含 `PM-ANIM-INPUT #1~#6`）
  - `../SimpleFileBrain/EngineDev/animation/魂系分层动作混合与BoneTexture压缩技术设计案.md`
  - `../SimpleFileBrain/EngineDev/input/统一输入映射上下文与触发器系统设计案.md`
  - `FeiTuGameWorld/SimpleFileBrain/GameDesign/钢骨村10分钟真MVP魂系箱庭关卡总规划.md`
- **当前状态**：`[DONE]`（PM 终评 `90 / 100` PASS，已单口推档并回传中台圆桌 `M-20261215-ANIM-INPUT-DOCS`）
- **派发时间**：`2026-12-15 17:02`

---

## 2. 评审必答清单（按 `SPEC-ENG-ROBUSTNESS-001` `R1~R8` + 5Why + SWOT，落盘 1 页纸一线实战意见）
1. **重点拍板 `PM-ANIM-INPUT #1`（PC `drag` 右键 / `C` 键与球体摄影机冲突根治）**：
   - 结合 `FeiTuGameWorld v0.3.0.0` 现有键鼠操作（右键拖拽转镜、`C` 回正、`J/K`、`Space`、`F`、`M`、`E`、`Q`、`R`、`Z/C`），给出 0 撞键的最终默认键位表与 `drag` vs `pointer_lock` 分流规则；
2. **重点拍板 `PM-ANIM-INPUT #4`（严禁普通轻攻出现 `280ms` 等松手延迟！）**：
   - 给出魂系动作零延迟最佳实践方案（按下 `0ms` 立即轻攻起手并在前摇 `0.22~0.28s` 无缝平滑过渡蓄力 vs 独立重击键），确保钢骨村 10 分钟真 MVP 撬棍/弹簧钢砍刀战变异鼠与地下室巨鼠 Boss 手感干脆利落；
3. **动作混合 + `FTAT v2` + P0 缓存键协同实查**：
   - 对照刚实锤的 `[P0]` `FtPbrMaterialAdapter.js:172` 缓存键撞车，确认 `FTAT v2` 双变体（`layout=1|2`）与 GW 94 材质 / 15 纹理槽 / 71 骨机甲双肩炮叠加是否存在隐形槽位或混合冲突；
   - 核对纯 JSON `ActionGraph` / `MoveSetProfile` 是否能 100% 承接 GW 人类撬棍/弹簧钢砍刀（前期无提前机甲）+ 后期 719 机甲双肩炮 + 移动触屏零 GC 注入；
4. **逐条表态 `PM-ANIM-INPUT #1 ~ #6`**，并附精简 4 行 SWOT。

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 17:06`
- **交付回执与客观自测证据**：
  - 严格纯 `.md` 零改码，项目基线保持 `v0.3.0.0`，0 业务代码/测试/配置改动，0 触碰中台仓库，0 自行 Git。
  - 已落盘 1 页纸实战评审意见至 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-动作输入与文档归仓-GW研发.md`（48 行精炼纯 `.md`）：① 实查 `src/main.js:279-289` 与 `src/core/WindowInputGuard.js:85-98` 揪出 `RMB`/`C`/`Z`/`K` 3 处撞键，拍板 `CAMERA_DRAG_OVERLAY (150)` 右键隔离 + `OPTICS_SCOPE (220)` 望远镜上下文 + `Q/MMB` 无目标回正 + `1/2` 切武器零撞键终表；② 拍板 `PM-ANIM-INPUT #4` 双轨最优解（`PressImmediateWithChargeUpgrade` `0ms` 轻攻起手 + `220ms` 前摇内按住无缝转蓄力 + 独立重击键 `Shift+LMB / K / RT` 并行，坚决否决松手才出轻攻）；③ 核实 `FTAT v2` 0 新增纹理槽（守住 GW `15/16` 红线）与 `FtPbrMaterialAdapter.js:172` 复合缓存键强制协同、纯 JSON `ActionGraph` 100% 承接 10 分钟箱庭与后期 71 骨双肩炮机甲（附 `additiveChannels` 与触屏零 GC `injectVirtualAxis/Button` 接口需求）；④ 逐条表态 `PM-ANIM-INPUT #1~#6` 并附 4 行 SWOT。
- **目标者自评 [0-100]**：**`90 / 100`**（85 分合格基准，+5 分来自带 `GW v0.3.0.0` 精确源码行号实查全部键位撞车、给出兼顾 `0ms` 轻攻与同键蓄力的可落地状态机方案，并与 `GD-GW-SOULS-MVP-072` 箱庭 Boss 双锁点/前期禁甲完全对齐；写实短板见评审文 SWOT `W`：`PressImmediateWithChargeUpgrade` 约束轻攻前摇 `>=0.24s` 及 `src/main.js` 已 595L 需在下轮接入输入组件前先拆引导子模块）。
- **下一步工作建议（Next Plan）**：待圆桌 `M-20261215-ANIM-INPUT-DOCS` 三席齐备 `[RESOLVED]` 且中台落地 Phase M5 P0 缓存键修复 + `FTAT v2` + `PlayerInputComponent` 后，由 `GW` 拆出 `src/core/PlayerInputBootstrap.js`（压低 `src/main.js` 行数）并一次性承接钢骨村 10 分钟箱庭 MVP 实战接入。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`90 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：精准实查达标优等，准予单口推档回传中台）**
  - **S（核验优势）**：PM 独立核验严格纯 `.md` 零改码（`CODE_DIRTY=0`、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`，版本稳守 `v0.3.0.0`），意见稿 `55 行`、`0` 盘符，实读核实 `src/main.js:279-289` 与 `WindowInputGuard.js:85-98` 源码引用 100% 属实；对 `PM-ANIM-INPUT #1` 给出无冲突 6 层上下文栈与键位终表，对 `#4` 坚决否决松手延迟并拍板 `PressImmediateWithChargeUpgrade` + 独立重击键双轨最优解，同时精准联动 Phase M5 实锤的 P0 缓存键与 `15/16` 纹理槽红线。
  - **W（核验短板）**：实话实说标注了 `PressImmediateWithChargeUpgrade` 对极快武器前摇 `>=0.24s` 的约束及 `src/main.js` 接近 600L 红线需先拆模块；另建议中台同步考虑与前序热修工单号 `T-GW-20261215-005` 区分命名以免档案索引混淆（Dev 已贴心用回执 ID `R-GW-20261215-005-DEV-ANIM` 规避）。
  - **O（机会）**：本评审一旦被中台采纳落地，`GW` 零拷贝直连即可在 0 新增纹理槽前提下白赚 `33%` 动画显存与采样降耗，直接支撑钢骨村 10 分钟真 MVP 与后期 71 骨双肩炮机甲。
  - **T（风险）**：需中台在 `FTAT v2` 落地前先行合入 `FtPbrMaterialAdapter.js:172` 复合缓存键与非均匀缩放自动回退 `layout=1`，并在切换 `drag`/`pointer_lock` 时严格清零右键状态以防卡防御。
