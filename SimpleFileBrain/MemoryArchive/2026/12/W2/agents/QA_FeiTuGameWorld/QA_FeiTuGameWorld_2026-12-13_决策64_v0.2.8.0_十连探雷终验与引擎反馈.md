<!-- ft-ticket-id: T-GW-20261213-010 -->
# 独立工单 · T-GW-20261213-010

## 基本信息
- **工单号**：`T-GW-20261213-010`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）**——完工自评必填 `Next Plan` 与写实短板 `W`
- **创建时间**：`2026-12-13 23:06`
- **关联驱动 ID**：`ad_fe67b69b`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_同步FTEngine_v0.3.3.0与钢骨村村外实战打磨验真.md`
  - `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_钢骨村与村外正式见玩家级打磨与引擎实战探雷方案.md`（`GD-GW-POLISH-063` · `MINE-01~10`）
  - `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`（`ART-GW-PROD-001` · `PX-01~08`）

## 标题
[P0·决策#64 Round 1 Step C 终验] `FeiTuGameWorld v0.2.8.0`（`FTEngine v0.3.3.0` + 钢骨村/村外正式见玩家级实装）`MINE-01~10` 十连探雷 + `PX-01~08` 像素红线独立实机终验与 Round 2 引擎反馈复核

## 内容
`Dev_FeiTuGameWorld` 已完成 **`FeiTuGameWorld v0.2.8.0`**（`T-GW-20261213-009`，PM 独立初验 **`92/100`**：`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`sync-ft-engine --check` 对齐 `FTEngine v0.3.3.0` `4ebd00f` 34 模块 307 文件 0 漂移、`48/48` 语法零错、`77/77 PASS`、`gate --check-legacy-shims` 0 违规 / 0 旧薄壳、9 张自检图逐张目检 PASS，并在真 GPU 实拍中抓获上游 `[P0] R2-GW-01` 等 5 条 Round 2 引擎缺陷）。

请你以**独立冷酷玩家 + 引擎探雷手**视角，执行本轮终验（严守红线：**0 业务改码、0 触碰 `../FTEngine/` 与 `../FTCommonTools/`、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-v0280-r1/` 绝不入 Git、100% 逐张 `read_file` 亲眼审图**）：

### 一、必验全量清单（`MINE-01 ~ MINE-10` 十连探雷 × `PX-01 ~ PX-08` 像素红线）
1. **基础门禁与双底座零漂移核验**：
   - 独立复跑 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check`（退出码 `0`、`engineVersion=0.3.3.0`、34 模块 307 文件、0 漂移）、`git -C ../FTEngine status --short` 为空；
   - 独立复跑 `node --test tests/*.test.mjs`（**77 / 77 PASS**）与 `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target . --check-legacy-shims`（**0 违规 / 0 旧薄壳**）；
   - 核验 `startGame.bat` 848B 纯 CRLF 无 BOM（`v0.2.8.0`）、`README.md` 版本同步、0 商业二进制追踪。
2. **十连复合探雷实机验证（每条重点项须落盘高清截图 + 遥测铁证，总计建议 `12~16` 张）**：
   - **`MINE-01` + `PX-02`**：B01/B02 室内贴墙 360° 前肩滚 + 快速转镜头进出屋，核验 `isInterior=1.0` 室内 `0` 云影、`sun=1.45/hemi=0.88` 零压暗、提灯亮起、IGN Dither 零穿墙黑缝；
   - **`MINE-02` + `PX-06`（重点补拍！Dev 未拍此图）**：前往 **`(2,1)` 白河浅滩** 实拍动态水体、主角/多怪 `wadingActors[]` 涉水波纹、引爆油桶实时凹陷弹坑、刀光 + 顿帧 + 3D SDF 飘字同帧无排序穿帮，确认水体在钢骨村 `0,0` 休眠（0 VRAM）且到 `2,1` 自动激活；
   - **`MINE-03`**：从村外 `1,0` 跨 `±100m` 原点漂移把敌怪拉回钢骨村东大门 `r=42m` 安全区边界，核验原点漂移误差 `0.000000m`、草浪/水体/安全区同步不偏移、怪物防卡门回撤不鬼畜、刀光 `breakStrip()` 零跨屏鬼丝；
   - **`MINE-04`**：冲入 **`(2,0)` 青岩西** 惊动多怪（含 `MK-4`）并连按 **`[X]` 触发 `BoxScan`**，核验 `CombatToken` 同帧起攻 `<= 2`、无嵌墙沉地、`max(passTextureUnits) <= 16`；
   - **`MINE-05` + `PX-03/04`**：连切画质 + `DRS 0.75×` + 奇宽视口 + `SaveSystem`（`F5/F9` 多槽读写与坏档自愈），核验 `rtRebuildCount === 0`、无硬件 `AdditiveBlending`、读档幂等恢复；
   - **`MINE-06` + `PX-04`**：移动端竖屏 **`390×844 DRS 0.75×`** 实拍，核验右/底 4px 严格 **0 黑边**、DOM 文字锁 `1.0×` 锐利、顶栏留白 `>= 6px`、双轨罗盘 0 压字、摇杆 + 触控簇可用（并核查竖屏是否有 `[X]` 扫描或便捷触发方式、有无任何溢出）；
   - **`MINE-07` + `PX-07`**：B02 门外战备试刀靶桩高频连砍（轻/重砍/翻滚取消），实拍 `TrailRenderer` 弯月刀光拖尾 + `Hitstop`（32/52/65/90ms 及决策 `#N1` 0 伤 `VFX-DEFLECT-0 === 0ms`）+ 3D SDF 飘字，确认无歪身滑步（`maxTailSpeed=0`）且敌阵亡首帧 `uHitFlash === 0`；
   - **`MINE-08` + `PX-01/05`**：开场第一帧（低饱和天空、0.28m 防潮踢脚带、去重 1-DC 3D SDF 建筑牌）+ B05 **`5.0×` 望远镜** 实拍 91m 张远三人低模人形剪影，确认 **0 巨型 3D SDF 路牌透出**；
   - **`MINE-09`**：实测 `WEBGL_lose_context` 丢失与恢复后画面/3D SDF/后效自愈不白屏；
   - **`MINE-10` + `PX-08` + PM 专项排查**：
     - **`SharedAssets` & `--no-commercial` 双模式 × 双视口 4 轮 `smoke` + `--editor-check`**：显存净增严格 **`+0/+0`**、0 报错、`0px` 溢出、普通 URL `0` 条 `editor/` 请求、`?ftEditor=1&layout=agent` `>=0.85` 1:1 像素 + `bridge=true`、`WebBundlePackager + ReleaseBundleAuditor` `0 KB` 零违规；
     - **PM 特别关注项（请务必查清实测数值）**：Dev `07_save_load_verified.png` 返村 `12 块 · 漂移 1` 时显示 `DC 157`（而首屏 `01` 为 `DC 79`），请实测钢骨村初始稳态 DC、出村返村后 DC 是否稳定 `<= 125`（硬上限 `<= 160`），判断是否因跨区未卸载或草浪/后效引起，并在报告中给明确定论！

### 二、交付要求（工单 v3.1 + 纪律第 24 条 85 分反通胀基准）
- 落盘终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`**，明确给出：
  1. 最终裁决（**PASS ✅ 准予单口发布 `v0.2.8.0`** 或 **暂缓放行 + 精确行号/截图热修单**）；
  2. **`MINE-01 ~ MINE-10` + `PX-01 ~ PX-08` 逐条判定表**；
  3. **独立复核并补充「致中台 Round 2 引擎缺陷反馈清单」**（核实 Dev 上报的 `R2-GW-01~05` 并补充 QA 实战新炸出的引擎隐藏雷，若有）；
- 更新本工单置 `[REVIEWING]`（按 85 分反通胀基准填自评 + 写实 `W` + `Next Plan`）、更新 `Agent同步状态-测试.md`；
- 通过 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261213-010` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-13 23:14`
- **完成度**：`100`
- **目标者自评 [0-100]**：`91`（85 分反通胀基准·突破档：14/14 高清实机截图逐张 `read_file` 目检穿透单测盲区，实锤抓获 Dev 未实拍的 `(2,1)` 白河浅滩水体埋地 `y=-0.15m` + 弹坑 `applied=false` 高体感 P1 `SP-29`，精准查明并量化 PM 关注的返村 `DC 157` 滞回根因，完整实机复核 Dev 全部 5 条 Round 2 引擎缺陷并新增 2 条上游真实隐雷 `R2-GW-06/07`）
- **发起人终评 [0-100]**：`92`（按纪律第 24 条 85 分反通胀基准：实测突破档！PM 已亲眼抽检 `07/08/09/11` 四张铁证图，100% 坐实 `SP-29` 白河水体埋地与弹坑失效；精准查明返村 `DC 157` 滞回根因，独立复核 Dev 全部 5 条 Round 2 引擎反馈且额外炸出 2 条上游真雷 `R2-GW-06/07`，严守 0 改码/0 残留红线。PM 已采纳暂缓放行建议并立即派发 `T-GW-20261213-011` 极速热修 `SP-29/30/31`！）
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 极速派单 `Dev_FeiTuGameWorld` 定向热修 `SP-29`（白河浅滩水体 `waterLevelMeters: 0.06` 浮出可见 + 弹坑实装，并顺手收口 `SP-30` 返村区块修剪与 `SP-31` 移动端扫描键）后，立即执行 R2 两张同位帧极速复测清零并放行发布 `v0.2.8.0`；同步向中台移交 7 条 Round 2 引擎反馈清单。

## 评价
- **S（优势）**：全量自动化零漂移复核（`77/77 PASS`、`FTEngine v0.3.3.0` 0 漂移、`gate --check-legacy-shims` 0 违规/0 旧薄壳、双模式 4 轮 `smoke` 显存 `+0/+0`、`--editor-check` PASS、`startGame.bat` 848B 纯 CRLF）；独立实拍 14 张覆盖 `MINE-01~10` & `PX-01~08`（含真 `WEBGL_lose_context` 丢帧恢复实拍、`390×844 DRS 0.75×` 零黑边、`B02` 靶桩刀光+`43!` 3D SDF、`(2,0)` 青岩西 `BoxScan` 脉冲环与 `(2,1)` 白河浅滩补拍），一举揪出单测完全漏网的高体感 P1 `SP-29` 与上游引擎 `R2-GW-06/07`，并精准查清返村 `DC 157` 滞回瞬态根因。
- **W（不足）**：无头 SwiftShader 下 `gl.readPixels` 在 `preserveDrawingBuffer: false` 时返回 `[0,0,0,0]`（虽通过实际合成 PNG 目检确认 `390×844` 零黑边，但后续脚本可直接用 Node 解析截屏 PNG 边缘像素做自动化像素断言）；另 `MINE-07` 首次调用 `hitstop` 时误传 `'FINISHER'` 而非引擎真实枚举 `'BOSS_FINISHER'`（已结合源码确认 `LIGHT=32ms / HEAVY=52ms / ZERO_DAMAGE_DEFLECT=0ms`）。
- **O（机会）**：将 `SP-29` 暴露的「参数别名静默回退导致 3D 物件埋地」纳入中台 Round 2 验收检查项与 QA `MINE-02` 必拍基线，可同时守护 `FeiTuGameWorld` 与 `FeiTuRPG` 两条线的地形/水体落地质量。
- **T（风险）**：若不先热修 `SP-29` 就放行 `v0.2.8.0`，玩家抵达 `(2,1)` 白河断桥试炼场时将只见平地不见浅滩河水与弹坑，直接拉低大世界正式见玩家级首印象，因此本轮坚持暂缓放行先做 5 分钟热修。
