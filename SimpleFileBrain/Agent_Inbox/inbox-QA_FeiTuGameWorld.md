# 收件箱 — 废土中的正义·测试（`QA_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

### [DONE] T-GW-20261208-002 | [P0·决策#30] 首轮连续截屏全维度体验体检（v0.2.0.0：场景/角色/UI/特效/玩法/剧情六维看图找茬）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 16:18
- **completed_at**: 2026-12-08 17:00
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_连续截屏全维度体检报告_v0.2.0.0.md`
- **reply**: 已完成 19 张高清实机连续截屏（`tmp/qa-continuous-v0200/`）并逐张 `read_file` 看图分析，交付六维体验体检报告 `FeiTuGameWorld/SimpleFileBrain/QA/连续截屏全维度体检报告-v0200.md`（26 条分级问题：11 P0 / 10 P1 / 5 P2，全印证人类 9 项并新抓出生点 1 秒被砍死、断桥小腿/爆桶穿地、竖屏零摇杆与望远镜重压、爬梯望远镜链 `Uncaught` 死锁），基线单测 `28/28 PASS`，0 改码/0 残留进程/0 自行 Git，已投递 `R-GW-20261208-002` 报 `PM_Ops_FeiTuGameWorld` 验收。

### [DONE] T-GW-20261208-005 | [P0·决策#29终验] v0.2.1.0 九项实机硬门禁 + 4项P0止血回归 + 双模式双视口连续截屏终验
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 18:42
- **completed_at**: 2026-12-08 18:52
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_v0.2.1.0九项硬门禁与连续截屏终验.md`
- **reply**: **终验 PASS ✅（准予放行推送 `v0.2.1.0`）**：独立实拍 19 张高清截图（`tmp/qa-final-v0210/`）逐张 `read_file` 目检，决策 #29 11 项硬门禁 11/11 PASS + 上轮 4 项 P0 止血 4/4 销号；`node --test` 33/33 PASS、`gate` 0 违规 (149 文件)、双模式×双视口 `smoke` 全绿（显存 `+0/+0`、0 错/0 溢出）、`startGame.bat` 纯 CRLF、0 改码/0 残留/0 自行 Git；报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/复测报告-GameWorld_v0210九项根治与连续截屏终验.md`，已投递 `R-GW-20261208-005` 报 `PM_Ops_FeiTuGameWorld`。

### [DONE] T-GW-20261208-006 | [P0·决策#33自玩挑毛病] v0.2.1.0 第1轮全动线真机实玩 + 12~20帧连续截屏8维找茬
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 23:05
- **completed_at**: 2026-12-08 23:15
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_自玩挑毛病第1轮_v0.2.1.0全动线8维找茬.md`
- **reply**: 已完工并按工单 v3.0 自评（94/100，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：双模式×双视口实拍 23 帧（`tmp/qa-selfplay-v0210-r1/`，含 3 组动态双帧对照与 4 栋室内+全序章）全量 `read_file` 找茬，交付 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0210-r1.md`（共 18 项：2 P0 + 10 高体感 P1 + 6 P2），基线 `33/33 PASS`、`gate` 0 违规 (184 文件)、0 错/0 改码/0 残留/0 自行 Git，已用 `post-receipt.mjs` 原子投递 `R-GW-20261208-006`。

### [DONE] T-GW-20261208-008 | [P0·决策#33复测清零] v0.2.1.1 自玩挑毛病第2轮：SP-01~SP-12 同位帧销号 + 8维无盲区清零终验
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 23:38
- **completed_at**: 2026-12-08 23:46
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_自玩挑毛病第2轮_v0.2.1.1复测清零.md`
- **reply**: **清零 PASS ✅（`0 P0 + 0 高体感 P1` · 准予推送 `v0.2.1.1` 并申请下轮 MVP · 自评 `97/100`，独立工单置 `[REVIEWING]` 待终审）**：独立实拍 24 帧（`tmp/qa-selfplay-v0211-r2/`）全量 `read_file` 审看，`SP-01 ~ SP-12` 12/12 同位帧销号 + B04 单向暗门 & Boss 死亡蛰伏复活 2/2 PASS；`node --test` 39/39 PASS、`gate` 0 违规 (184 文件)、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF、0 改码/0 残留/0 自行 Git；报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0211-r2.md`，已用 `post-receipt.mjs` 投递 `R-GW-20261208-008`。
