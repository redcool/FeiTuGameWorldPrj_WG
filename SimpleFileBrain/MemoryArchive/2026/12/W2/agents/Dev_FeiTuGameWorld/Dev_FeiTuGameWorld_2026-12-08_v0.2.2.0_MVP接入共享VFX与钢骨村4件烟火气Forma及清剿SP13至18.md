<!-- ft-ticket-id: T-GW-20261208-009 -->
# 工单：FeiTuGameWorld v0.2.2.0 MVP 迭代（同步 FTEngine v0.0.1.9 + 接入 4 件新烟火气 Forma + 清剿 SP-13~SP-18 与首波玩法深化）

## 基本信息
- **工单号**：`T-GW-20261208-009`
- **执行 agent（to）**：`Dev_FeiTuGameWorld`
- **发起人（from）**：`PM`（验收与统筹人：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（决策 #34 工单 v3.1）**——完工自评必填 `Next Plan`，经 `PM_Ops_FeiTuGameWorld` 验收后自动衔接 `QA_FeiTuGameWorld` 自玩挑毛病清零，并按三步续推或清零上报！
- **创建时间**：`2026-12-08 23:56`
- **关联参考**：`FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_MVP持续完善规划与迭代拆单清单.md`、`FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`、`../../../SimpleFileBrain/ProjectManager/通用工单全生命周期流转规范.md`（v3.1）

## 标题
将 `FeiTuGameWorld` 从 `v0.2.1.1` 推进至 **`v0.2.2.0`** MVP：离线同步 `FTEngine v0.0.1.9`（共享池化 VFX 与四参废土做旧材质）、接入中台刚入库的钢骨村 4 件共用 `Forma` 烟火气小件、清剿上轮 `SP-13~SP-18` Backlog 并落地策划 `v0.2.2` 核心玩法增量。

## 内容
恭喜 `v0.2.1.1` 自玩挑毛病 2 轮清零（98/100 PASS）！现正式进入下一轮 MVP **`v0.2.2.0`**（严守零商业二进制入 Git、纯 `CRLF` `startGame.bat`、Prefab 规范第 20 条、`--no-commercial` 零 404 回退、零自行 `git commit/push`）：
1. **同步中台最新底座与资产（今晚已到货！）**：
   - 运行同步脚本把 **`FTEngine v0.0.1.9`**（含 `FTEngine/vfx-runtime/` `SharedVfxPool` 与 `WastelandMechWeathering` 及 `PrefabGpuDrivenBridge`）离线同步至 `vendor/FTEngine/`；
   - 按 Prefab 规范（必配碰撞体 + 程序化回退）挂载 `SharedAssets/glb/forma/` 刚入库的 **4 件钢骨村烟火气小件**：`steelbone_warning_gong.glb`（王大爷旁车牌警戒锣）、`steelbone_herb_rack.glb`（陈姐诊所晒药架）、`steelbone_bread_oven.glb`（丁兰广场烤饼炉）、`steelbone_scope_tripod.glb`（`B05` 塔顶望远镜三脚架）；
   - 将战斗/探索特效与受击闪白统一接入 `SharedVfxPool` + `WastelandMechWeathering`（确保连战/切场显存严格 `+0/+0`、攻击与受击打击感跃升且绝不串闪同图集单位）；
2. **清剿 `v0.2.1.1` 遗留 P2 Backlog（`SP-13~SP-18` + 望远镜剪影北移 2m）**：
   - 篝火动态焰火+微粒、北坡 17 石坟风化质感增强、青岩镇残楼立面丰度、无商业模式周村长双臂补齐、调试栏默认折叠整洁化、村东漂移基点微调及望远镜 3 人剪影北移 2m；
3. **落地 `GD-GW-MVP-001` 首波 `v0.2.2.0` 玩法深化**（不破坏已有 7 动作学习关、进屋不降亮度与 39/39 既有单测）：
   - 补强村内探索交互反馈（如敲响王大爷警戒锣、检查烤饼炉/晒药架获轻量正典彩蛋与补给反馈）、优化指南针/目标方向提示让新手零迷路，并补齐新增回归单测；
4. **自检与工单 v3.1 完工自评 + `Next Plan`**：
   - 全量 `node --check` 0 错、`node --test` 全绿、`gate` 0 违规、双模式×双视口无头冒烟 0 报错且显存 `+0/+0`、拍 6~8 张关键新特性实机截图存 `tmp/v0220-selfcheck/` 亲眼 `read_file` 核查；
   - 填写 `完成时间`、`交付回执与自测证据`、`目标者自评 [0-100]` 与 **`下一步工作建议（Next Plan）`**，置 `[REVIEWING]` 并用 `post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261208-009` 报 `PM_Ops_FeiTuGameWorld` 验收！

- **验收标准**：
  1. `node --test` 全绿（`> 39` 项，含新 Prefab/VFX/玩法回归断言）、`gate` 0 违规、`startGame.bat` 纯 CRLF；
  2. 双模式×双视口实机 0 报错、显存 `+0/+0`、进屋依然保持不降亮度、4 件新 Forma 烟火气小件可见无穿模；
  3. 合格线 `≥ 80` 分且 0 P0 缺陷。

## 状态与流转记录
- **当前状态**：`[DISPATCHED]`
- **返工计数**：`0 / 2`
- **完成时间**：`（目标者完工后填写）`
- **目标者自评 [0-100]**：`（目标者完工必填分数 + 一句话自检短板）`
- **下一步工作建议（Next Plan）**：`（目标者完工必填：如建议接力 QA 自玩挑毛病或推进 GD-GW-MVP-001 下波条目）`
- **交付回执与自测证据**：`（目标者填写改动文件、单测数与实机截图结论）`
- **发起人终评 [0-100]**：`（PM_Ops_FeiTuGameWorld 独立复测后打分）`

## 发起人评价（SWOT）
- **S（优势）**：待验收
- **W（不足）**：待验收
- **O（可复用机会）**：待验收
- **T（风险与建议）**：待验收
