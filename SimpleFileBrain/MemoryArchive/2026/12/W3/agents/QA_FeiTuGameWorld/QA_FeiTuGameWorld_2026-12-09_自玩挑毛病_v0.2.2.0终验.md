<!-- ft-ticket-id: T-GW-20261209-001 -->
# 工单：决策 #34——`FeiTuGameWorld v0.2.2.0` 独立自玩挑毛病与清零终验（共享 VFX / 4 件新烟火气 Forma / SP-13~SP-18 / 零回归）

## 基本信息
- **工单号**：`T-GW-20261209-001`
- **执行 agent（to）**：`QA_FeiTuGameWorld`
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收人：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1）**——完工自评必填 `Next Plan`
- **创建时间**：`2026-12-09 00:15`
- **关联驱动 ID**：`ad_59f7c3fa`
- **关联规范**：`../../../SimpleFileBrain/QA/游戏项目Agent自玩挑毛病与自驱打磨规范.md`、`../../../SimpleFileBrain/ProjectManager/通用工单全生命周期流转规范.md`（v3.1）

## 标题
对 `Dev_FeiTuGameWorld` 刚交付的 `FeiTuGameWorld v0.2.2.0` 执行独立 8 维自玩挑毛病与连续截屏终验（核验 `FTEngine v0.0.1.9` 共享 VFX/独立闪白、4 件新 Forma 碰撞/彩蛋、`SP-13~SP-18` 清剿与零回归），确认是否达标 `0 P0 + 0 高体感 P1` 准予单口发布

## 内容
`Dev_FeiTuGameWorld` 已交付 **`v0.2.2.0`**（`T-GW-20261208-009`）并通过 PM 初验（`43/43` 单测、`gate` 0 违规）。请你以挑剔玩家心态执行独立真机自玩挑毛病（严守红线：**只测不改业务代码、0 物理删除、0 残留进程、0 自行 Git、截图存 `FeiTuGameWorld/tmp/qa-selfplay-v0220-r1/` 绝不入 Git**）：

### 一、必验 `v0.2.2.0` 新增特性清单（必实拍且逐张 `read_file` 目检！）
1. **4 件钢骨村烟火气 Forma 小件（Prefab 第 20 条全合规）**：
   - 实拍与实测 `steelbone_warning_gong`（王大爷旁车牌警戒锣，敲锣触发彩蛋与精力恢复）、`steelbone_herb_rack`（陈姐诊所晒药架，检查回血）、`steelbone_bread_oven`（广场烤饼炉，检查回血回精）、`steelbone_scope_tripod`（B05 塔顶三脚架，交互直开望远镜）；
   - 验证每件**实体碰撞体真阻挡不穿模**、零悬空零闪烁，且 `--no-commercial` 洁净模式回退完整可读零 404！
2. **`FTEngine v0.0.1.9` 共享池化 VFX 与独立受击闪白**：
   - 实测村外/青岩战斗受击：确认命中敌怪 A 时呈现清晰受击闪白与 `SharedVfxPool` 拉伸火星，且**同屏敌怪 B 绝不串闪**；连战/切场显存净增严格 **`+0 / +0`**。
3. **`SP-13 ~ SP-18` Backlog 全清剿与 3 人剪影北移 2m**：
   - `SP-13`：广场动态跳动篝火 + 升空余烬（隔 250ms 双帧对比确认跳动非静态圆锥），村后 17 座风化倾斜石坟 + 碎石墩 + 枯草；
   - `SP-14`：青岩 6 层残楼窗洞立面丰度 + 废墟公路两侧路缘石与荒草；
   - `SP-15`：`--no-commercial` 程序化周村长双臂完整、主角背包不穿红披风；
   - `SP-16`：右上调试传送栏默认折叠 `[调试 ▾]`（点击可正常展开/收起，不挤占主 HUD），战斗时底部中央显示普通敌兵血条；
   - `SP-17`：在钢骨村内从出生点走到 B05 与东门，全程保持 **`漂移 0`**（无过早漂移）；
   - `SP-18`：5 栋建筑工业招牌清晰可读 + 广场指路桩 + HUD 顶中动态方向指南针随视角/目标实时转向；
   - `SP-10` 补强：站在 B05 哨台 **`z=26.0`**（上轮微观注记点）与梯顶 **`z=29.2`** 开 5× 望远镜，均清晰无遮挡看见北移 2m 后的 3 人剪影！
4. **核心体验防回退抽检（含 `390×844` 手机竖屏）**：
   - 核查进 `B01` 室内亮度恒定零闪烁、B04 隔实心墙仍禁对话室外陈姐、翻滚零滑步；
   - **重点审看 `390×844` 手机竖屏**：新增的动态指南针胶囊与顶栏/单行任务条/区域横幅/字幕/触控摇杆 5 键之间是否 **0 重叠、0 溢出（`horizontalOverflowPx = 0`）**，且开望远镜时隐藏无关 HUD 与触控层！

### 二、自动化发行门禁与工单 v3.1 交付
1. 独立复跑 `node --test tests/*.test.mjs`（预期 **43/43 PASS**）；
2. 独立复跑 `run-qa-toolkit.mjs gate --target H:\aiworks\openGamePrj\FeiTuGameWorld`（预期 **0 违规**）；
3. 独立复跑 `run-qa-toolkit.mjs smoke` **正常 `SharedAssets` 与 `--no-commercial` 双模式 × 双视口（`--dwell 3500 --memory-rounds 2`）**（0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / 0px 溢出 / 显存 **`+0/+0`**）；
4. 核验 `startGame.bat` 纯 `CRLF`、0 商业追踪、0 业务源码改动、0 残留进程、0 自行 Git；
5. 落盘复测报告 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r1.md`**（完整覆盖 8 大维度），明确给出 **清零 PASS（`0 P0 + 0 高体感 P1`，准予单口推送 `v0.2.2.0`） / 需派修清单** 裁决；按工单 v3.1 填写 `目标者自评 [0-100]` 与 `下一步工作建议（Next Plan）`、置 `[REVIEWING]`，并用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261209-001` 报 `inbox-PM_Ops_FeiTuGameWorld.md`！

- **关联参考**：
  - `FeiTuGameWorld/tmp/v0220-selfcheck/`（Dev 自检参考，QA 须独立实跑复测）
  - `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0211-r2.md`（上轮基线）
- **验收标准**：
  1. 独立产出 ≥ 12 张高清截图存 `tmp/qa-selfplay-v0220-r1/` 并逐张 `read_file` 目检（含篝火动态双帧对照）；
  2. 8 大维度全覆盖 + 自动化门禁与双模式双视口 `smoke` 全量复跑数据真实可核；
  3. 0 源码改动、0 残留进程、0 自行 Git，合格线 `≥ 80` 分。

## 状态与流转记录
- **当前状态**：`[DONE]`
- **返工计数**：`0 / 2`
- **完成时间**：`2026-12-09 00:26`
- **目标者自评 [0-100]**：`96`（全量 21 张高清实机截图 100% `read_file` 目检、含同图集同种双抹杀者独立受击闪白不串闪与真 `5.0×` 望远镜补拍，成功抓获 3 项易漏掉的真实高体感 P1；短板：本次未额外做长时间跨区块跑图 5 分钟级内存压测，且 B03 建筑招牌未单独拉近特写，留待 r2 复测顺带补拍。）
- **下一步工作建议（Next Plan）**：建议 `PM_Ops_FeiTuGameWorld` 暂缓单口提交 `v0.2.2.0`，立即派发 `Dev_FeiTuGameWorld` 极速定向热修 `SP-19`（手机竖屏 `vitals` 与任务条 6px 重叠）、`SP-20`（点击右上 HUD 按钮后按 `Space` 翻滚误触按钮）、`SP-21`（B05 `z=26.0` 真 `5.0×` 望远镜看 3 人剪影仍被东门立柱遮死 2 人）及顺带 `SP-22/23` 2 项 P2（依据 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r1.md`）；热修交付后由 `QA_FeiTuGameWorld` 执行第 2 轮同位帧极速复测清零后即刻准予单口推送发布！
- **交付回执与自测证据**：
  - 独立复测报告：`FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r1.md`（裁决：**暂缓放行 · `0 P0 + 3 高体感 P1 (SP-19~21) + 2 P2 (SP-22~23)`**）
  - 独立实拍截图与遥测：`FeiTuGameWorld/tmp/qa-selfplay-v0220-r1/`（21 张 PNG 100% 逐张 `read_file` 审图 + `telemetry-v0220-r1.json` / `telemetry-v0220-r1-extra.json` / 双模式 `smoke-*.json`）
  - 自动化门禁全绿：`node --test` **43/43 PASS (392ms)**；`gate` **0 违规 (193 文件)**；`SharedAssets` & `--no-commercial` 双模式×双视口 `smoke` 全 PASS、显存 **`+0/+0`**、0 ConsoleErr / 0 PageErr / 0 HTTP ≥ 400 / 0px 溢出；`startGame.bat` 纯 CRLF (`731B, BOM=False, LF_ONLY=0, Port5171=True`)；追踪商业媒体=`0`；0 业务源码改动 / 0 残留进程 / 0 自行 Git。
- **发起人终评 [0-100]**：`97 / 100`（`PM_Ops_FeiTuGameWorld` 2026-12-09 抽检 4 张核心铁证帧 + 核验 0 改码/0 残留/0 自行 Git，精准拦下 3 项极易漏网的高体感 P1，验收通过 ✅）

## 发起人评价（SWOT）
- **S（优势）**：21 帧独立高清实拍全量 `read_file` 审图，不仅做到了同图集同种双抹杀者独立受击闪白（`flashA=1.0, flashB=0.0`）硬核实证，更精准抓出 3 项极其真实的高体感 P1（手机竖屏 `6px` 重叠、HUD 按钮未 `blur` 致 `Space` 翻滚误弹调试栏、B05 `z=26.0` 真 `5.0×` 望远镜被东门立柱遮死 2 人），彻底发挥了独立 QA 守门价值。
- **W（不足）**：正如自评所述，本轮尚未对 B03 建筑招牌单拍近景特写，将在 r2 极速复测顺手补拍。
- **O（可复用机会）**：本轮新增的“点击 HUD 按钮后按 `Space` 翻滚防误触”探针与“同种双怪独立闪白”探针可直接沉淀进项目常驻回归测例，永久防反弹。
- **T（风险与建议）**：PM 夜班自主拍板暂缓推送 `v0.2.2.0`，已立即派发极速定向热修单 `T-GW-20261209-002` 交 `Dev_FeiTuGameWorld` 清零 `SP-19~21` 并顺带修完 `SP-22/23`，待研发完工后立即派 QA 执行 r2 同位帧极速清零即可发版。
