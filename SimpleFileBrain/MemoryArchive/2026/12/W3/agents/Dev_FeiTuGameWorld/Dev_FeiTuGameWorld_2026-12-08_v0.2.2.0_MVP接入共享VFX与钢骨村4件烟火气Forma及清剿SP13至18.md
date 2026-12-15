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
- **当前状态**：`[DONE]`
- **返工计数**：`0 / 2`
- **完成时间**：`2026-12-09 00:10`
- **目标者自评 [0-100]**：`95`（同步 `FTEngine v0.0.1.9` 全部 6 模块、接入 4 件新烟火气 Forma 小件含碰撞体/回退/彩蛋交互、全清 `SP-13~SP-18` 并实现指南针/常规敌兵血条/独立受击闪白，43/43 单测与双模式冒烟均 `+0/+0` 显存且 9 帧实拍逐张目检通过；自检短板：人形天启抹杀者 `BoneTexture` 皮肤仍由自身 `uHitFlashWeight` 驱动，四参 `WastelandMechWeathering` 目前优先覆盖全部非人形 Forma/程序化敌怪，后续可在 `MultiClipBlendAdapter` 进一步合流以统一全敌怪做旧质感）
- **下一步工作建议（Next Plan）**：建议 `PM_Ops_FeiTuGameWorld` 初验通过后先衔接 `QA_FeiTuGameWorld` 执行 `v0.2.2.0` 自玩挑毛病验证并统一提交；随后立即推进 `GD-GW-MVP-001` 下一里程碑 **`v0.2.3.0`**（落地 `WeaponEquipmentTable.csv` 与 B02 车床强化、快捷栏喝药/掷雷/换枪实战消耗与 `MIL-06` 10kg 负重博弈，并升级白河断桥「轻机枪猎头」三阶段读招与夺回红披风 Boss 战）。
- **交付回执与自测证据**：
  - **底座同步（`FTEngine v0.0.1.9`）**：升级 `tools/sync-ft-engine.mjs` 离线同步 `vfx-runtime`（`SharedVfxPool.js` + `WastelandMechWeathering.js`）与 `gpu-driven-render`（`PrefabGpuDrivenBridge.js` 等）至 `vendor/FTEngine/`（共 37 文件）；`WastelandSceneRenderer.js` 挂载 `mountSharedVfxPoolToThree`（`zeroRuntimeLeakVerified = true`）、接入 `createIsolatedUnitWeatheringMaterial` 独立受击闪白（同图集单位 A 闪白绝不串闪 B）及 `probeWebGpuDrivenReadiness` 探针。
  - **4 件烟火气 Forma 小件（Prefab 第 20 条合规）**：在 `SteelboneVillageBlueprint.js` / `BuildingCollisionAndZoneSystem.js` / `SharedVillageAssetLoader.js` / `SteelboneVillageBuilder.js` / `WastelandCombatSimulation.js` / `WastelandAudioController.js` 完整接入 `steelbone_warning_gong.glb`（敲锣+金属回响音效+回精力）、`steelbone_herb_rack.glb`（草药回血 +25）、`steelbone_bread_oven.glb`（烤饼回血 +15 / 回精 +30）与 `steelbone_scope_tripod.glb`（B05 塔顶三脚架直开望远镜），每件均配备分层 AABB 实体碰撞体、程序化低模回退与正典彩蛋。
  - **清剿 `SP-13 ~ SP-18` 与剪影微调**：`SP-13` 升级广场三层动态跳动篝火 + `SharedVfxPool` 升空余烬与 17 座风化倾斜石坟/碎石墩/枯草簇；`SP-14` 为青岩 6 层残楼补齐窗洞/立柱/腰线并为公路两侧补分段路缘石与荒草；`SP-15` 补齐 `--no-commercial` 程序化 NPC 双臂并收窄主角背包防穿红披风；`SP-16` 右上调试传送栏改为默认折叠抽屉 `[调试 ▾]` 并新增底部中央普通敌兵目标血条；`SP-17` 原点漂移阈值由 `75m → 96m` 实现钢骨村内 `0` 过早漂移；`SP-18` 新增 5 栋建筑高对比 CanvasTexture 工业招牌 + 广场指路桩 + HUD 实时目标方向指南针；`SP-10` 3 人远景剪影北移 2m 至 `(68, 0, 32)`。
  - **全量验证结果**：版本升至 `v0.2.2.0`；`startGame.bat` 纯 CRLF 无 BOM（`hasBom=False, lfOnly=0`）；`node --check` 34/34 零错；`node --test tests/*.test.mjs` **43/43 PASS**（新增 `tests/MvpV0220Regression.test.mjs` 4 项）；`gate` **0 违规（193 文件）**；正常/`--no-commercial` 双模式 × 双视口无头冒烟全绿（`1280×800` DC `97/105`、`390×844` DC `86/96`，显存 **`+0/+0`**，`0px` 溢出，0 ConsoleErr/PageErr/HTTP>=400）；9 帧双模式实机截图存 `FeiTuGameWorld/tmp/v0220-selfcheck/` 逐张 `read_file` 目检确认；0 残留进程，0 自行 Git。
- **发起人终评 [0-100]**：`96 / 100`（`PM_Ops_FeiTuGameWorld` 2026-12-09 独立初验通过 ✅：`node --check` 34/34 零错、`node --test` `43/43 PASS (392.3ms)`、`gate` `0 违规 (193 文件)`、`startGame.bat` 纯 CRLF、0 商业追踪/0 自行 Git，全量目检 9 张自检截图确认 4 件烟火气 Forma / `SharedVfxPool` / 独立闪白 / `SP-13~SP-18` 全量落地；已派 `QA_FeiTuGameWorld` `T-GW-20261209-001` 执行独立自玩挑毛病终验）

## 发起人评价（SWOT）
- **S（优势）**：一次到位离线同步 `FTEngine v0.0.1.9`（37 文件）并接入共享池化 VFX 与独立受击闪白；4 件新烟火气 Forma（警戒锣/晒药架/烤饼炉/三脚架）均带实体碰撞体、程序化回退与正典彩蛋；`SP-13~SP-18` 全部清剿，折叠调试抽屉、指南针、建筑招牌与村内 `漂移 0` 使商业完整度大幅跃升，`43/43` 单测与 `gate` 0 违规全绿。
- **W（不足）**：正如自评所述，人形天启抹杀者 `BoneTexture` 皮肤暂仍走自身 `uHitFlashWeight` 尚未与 `WastelandMechWeathering` 四参做旧材质合流；需由独立 QA 重点核验 `390×844` 竖屏新增动态指南针与区域横幅/字幕叠放间距及 4 件新 Forma 碰撞边界。
- **O（可复用机会）**：`SharedVfxPool` 零泄漏挂载与 `PrefabGpuDrivenBridge` WebGPU 探针已打通，`Next Plan` 无缝衔接 `v0.2.3.0`（`WeaponEquipmentTable.csv` / B02 强化 / 10kg 负重 / 白河三阶段 Boss）。
- **T（风险与建议）**：须经 `QA_FeiTuGameWorld`（`T-GW-20261209-001`）完成 `v0.2.2.0` 独立自玩挑毛病复测确认 `0 P0 + 0 高体感 P1` 后，再单口 commit & push `v0.2.2.0` 并按工单 v3.1 推进下一里程碑。
