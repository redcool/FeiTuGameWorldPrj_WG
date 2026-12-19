# 历史收件箱归档 — inbox-QA_FeiTuGameWorld（2026-12）

> 由 `dsh-remote` 48h 零删除滚存归档（按工单 ID 幂等去重）。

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

### [DONE] T-GW-20261209-001 | [P0·决策#34终验] v0.2.2.0 独立 8 维自玩挑毛病与清零终验（4件烟火气Forma / 共享VFX独立闪白 / SP-13~18 / 双模式双视口）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 00:15
- **completed_at**: 2026-12-09 00:26
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_自玩挑毛病_v0.2.2.0终验.md`
- **reply**: 已完工自评（96/100，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 终审）· **裁决：暂缓放行（自动化门禁全绿，但实机揪出 `0 P0 + 3 高体感 P1 + 2 P2` 需极速定向热修后复测清零）**。独立复跑 `43/43` 单测、`gate` 0 违规 (193 文件)、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF；实拍 21 张高清截图（`tmp/qa-selfplay-v0220-r1/`）100% `read_file` 目检，确认 4 件新 Forma 碰撞/彩蛋、`SharedVfxPool` 零泄漏与同种同图集双抹杀者独立闪白（`flashA=1, flashB=0`）全绿，但实锤 3 项高体感 P1：`SP-19`（390×844 左上 `vitals` 与任务条 6px 重叠）、`SP-20`（点击右上 HUD 按钮后按 `Space` 翻滚误触按钮弹开抽屉/切态）、`SP-21`（B05 `z=26.0` 真 `5.0×` 望远镜看 3 人剪影仍被东门立柱遮死 2 人）及 2 项 P2（`SP-22` 指路桩背面镜像反字、`SP-23` 警戒锣文案 `+15` vs 实测 `+25`）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r1.md`，0 改码/0 残留/0 自行 Git，已通过 `post-receipt.mjs` 原子投递 `R-GW-20261209-001`（含 `Next Plan`）。

### [DONE] T-GW-20261209-003 | [P0·决策#34 R2清零] v0.2.2.0 同位帧极速复测清零（销号 SP-19~23 + 补拍 B03 招牌 + 发行门禁放行）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 00:42
- **completed_at**: 2026-12-09 00:48
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_自玩挑毛病第2轮_v0.2.2.0极速清零.md`
- **reply**: **清零 PASS ✅（`0 P0 + 0 高体感 P1` · 准予单口推送 `v0.2.2.0` · 自评 `98/100`，独立工单置 `[REVIEWING]` 待终审）**：独立实拍 8 张高清同位截图（`tmp/qa-selfplay-v0220-r2/`）100% `read_file` 审看，`SP-19 ~ SP-23` 5/5 铁证销号（`SP-19` `390×844` `+6px` 净留白 0 重叠、`SP-20` 点按钮失焦后 `Space` 翻滚零误触、`SP-21` B05 `z=26.0` & `z=29.2` 真 `5.0×` 3 人剪影 100% 无遮挡+`[F]` 标定成功、`SP-22` 双面正向不反字、`SP-23` 警戒锣「精力恢复 +25」对齐）并补拍 `B03 废品零件库` 招牌；全量复跑 `44/44` 单测、`gate` 0 违规 (193 文件)、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF、0 商业追踪/0 改码/0 残留/0 自行 Git；报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r2.md`，已用 `post-receipt.mjs` 原子投递 `R-GW-20261209-003`（含 `Next Plan`）。

### [DONE] T-GW-20261209-006 | [P0·决策#38终验] v0.2.3.0 6 条人类专项硬门禁实机终验 + 8 维自玩挑毛病（双模式×双视口清零判定）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 13:26
- **completed_at**: 2026-12-09 13:38
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.3.0六条人类专项硬门禁实机终验.md`
- **reply**: 已完工自评（97/100，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 终审）· **裁决：暂缓放行（5/6 人类专项硬门禁与全部自动化发行门禁全绿 PASS，仅门禁 #5 实锤 1 项高体感 P1 `SP-24` 需极速定向热修后 R2 清零）**。独立复跑 `49/49` 单测 PASS、`gate` 0 违规 (227 文件)、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF、普通 URL 严格 `0` 条 `ft-editor` 请求、`?ftEditor=1` 三标签页与 `/__ft-editor/health` 正常；实拍 25 张高清截图（`tmp/qa-v0230-r1/`）100% `read_file` 审图，确认门禁 #1/#2/#3/#4/#6 全部 PASS，门禁 #5 主流程与 B04 终态 flag 闭环通过，但全程逐帧追踪抓实 **`SP-24`（P1）**：护送绕 B05 拐角及进 B04 门前张远与短发女真实叠模重合至 **`0.03m` / `0.08m`**，且抵达 B04 室内后 4 人全挤堵在北门洞正后方 `x∈[32.4, 33.0]` 肩臂穿插堵门（另记 P2 `SP-25` 张远在 B04 提示仍写东门、`SP-26` 无商资 B05 底层偏暗）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0230-r1.md`，0 改码/0 残留/0 自行 Git，已用 `post-receipt.mjs` 原子投递 `R-GW-20261209-006`（含 `Next Plan`）。

### [DONE] T-GW-20261209-008 | [P0·决策#38 R2清零] v0.2.3.0 同位帧极速复测清零（销号 SP-24/25/26 + 补拍无商资正面猎犬 + 6/6 硬门禁放行）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 13:55
- **completed_at**: 2026-12-09 14:05
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.3.0_R2同位帧极速清零.md`
- **reply**: **6/6 硬门禁全绿清零 PASS ✅（`0 P0 + 0 高体感 P1 + 0 P2 遗留` · 准予单口发布 `v0.2.3.0` · 自评 `99/100`，独立工单置 `[REVIEWING]` 待终审）**：170.1s / 706 帧 rAF 全程不跳步追踪与 7 张同位高清图（`tmp/qa-v0230-r2/`）100% `read_file` 审看，`SP-24/25/26` 3/3 铁证销号（`SP-24` 护送全程最小间距 `1.068m` >= `0.75m`、B05 拐角 `1.798m`、B04 终态 4 人散开最小间距 `2.000m` >= `1.15m` 且北门通道 `0` 阻挡、3 flag 与周村长任务推进全闭环；`SP-25` 张远与短发女均切换 `· B04 诊所`；`SP-26` 无商资 B05 底层明亮通透且补拍四足斜躯干蓝眼机械猎犬完整全貌）；全量复跑 `50/50` 单测 PASS、`gate` 0 违规 (227 文件)、普通 URL 严格 `0` 条 `ft-editor` 请求、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF、0 商业追踪/0 改码/0 残留/0 自行 Git；报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0230-r2.md`，已用 `post-receipt.mjs` 原子投递 `R-GW-20261209-008`（含 `Next Plan`）。

### [DONE] T-GW-20261209-011 | [P0·决策#39终验] v0.2.4.0 动作版特色钢骨村 5 项新亮点 + 6 项硬门禁零回归实机终验
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 14:43
- **completed_at**: 2026-12-09 14:53
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.4.0特色钢骨村5项亮点与零回归实机终验.md`
- **reply**: **清零 PASS ✅（`0 P0 + 0 高体感 P1` · 5/5 新亮点 + 6/6 硬门禁零回归全绿 · 准予单口发布 `v0.2.4.0` · 自评 `98/100`，独立工单置 `[REVIEWING]` 待终审）**：独立复跑 `55/55` 单测 PASS、`gate` 0 违规 (279 文件)、双模式×双视口 `smoke` 全 PASS（DC `94~111 <= 135`，显存 `+0/+0`，`0px` 溢出，`0` 报错）、`startGame.bat` 纯 CRLF、普通 URL 严格 `0` 条 `ft-editor` 请求、0 商业追踪；独立实拍 18 张高清截图（`tmp/qa-v0240-r1/`）100% `read_file` 审图，全程 188.5s / 706 帧 rAF 追踪锤实：① 四面 9 段围合四向防越界、B05 `z=26.0` 真 5.0× 望远镜 100% 无遮挡、`?ftEditor=1` 9 段 `PERIM_*` 全可选；② 180° 军用方位罗盘 360° 边缘吸附正常、`390×844` 净留白 `+6px / +6px` 零重叠；③ 10~13 位村民双模式落地、`world-overhead-ui` 周村长 `?→!` 切换精准且 `runtimeDomAllocations=0`；④ B01~B05 暖色工业头灯清晰且严格保持 `sun=1.45/hemi=0.88` 不压暗 + 空中微尘单 DC；⑤ 陈姐护送全程最小间距 `1.068m`、与新增村民最小 `1.553m` 零撞车、B04 终态最小 `2.00m` 且 4 只蟑螂自动清退归 `0`（仅记 1 条极轻 P2 `SP-27` 不阻断发布）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0240-r1.md`，0 改码/0 残留/0 自行 Git，已用 `post-receipt.mjs` 原子投递 `R-GW-20261209-011`（含 `Next Plan`）。

### [DONE] T-GW-20261210-002 | [P0·决策#44·圆桌评审 M-20261210-001] 评审 FT 废土引擎 Phase F 渲染路线：提出动作版与 WebGL2 省电/全血双档实机硬门禁标准
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-10 09:18
- **completed_at**: 2026-12-10 09:22
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-10_圆桌评审M-20261210-001_GW视角PhaseF硬门禁与回归风险意见.md`
- **reply**: 已完工自评（98/100，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：精读 Phase F 渲染路线设计案 v1.0，输出 1 页纸精炼评审意见 `FeiTuGameWorld/SimpleFileBrain/QA/PhaseF渲染路线评审意见-GW测试.md`（总评：有条件赞同立项），提出 Phase F1~F3 4 组「自动断言 + 多帧截图目检」实机硬门禁（① `BaseMap+4-Splat` 省电采样<=6/全血RVT 2~3/地形1 DC/风浪非传送带；② `24B DeformStamp` 禁 `readPixels` + 16点 `<=0.005m` CPU/GPU 高度一致 + 脚底0浮空陷地；③ `LocalInteractiveField2D` `<1MB`/`<0.15ms`/省电轨V字白沫非圆圈/涉水全员一致；④ `BoxSceneFog` 1帧劈路+4~8s顺风回笼4连拍/`Box`/`Sphere` 0闪烁/`Quad` 360° 0误剔）、3 项最易隐藏回归的高危风险防线（100m 三连漂移多场撕裂、WebGL2 `R16F` 写扩展缺失致 CPU/GPU 静默分离、80+55=135 全量单测及 B05 5× 90m 望远镜剪影防雾化）及 1 处 `3.5m` vs `7m` 机甲身高口径对齐提醒。严守 0 源码改动/0 二进制/0 自行 Git，已按要求带 `--no-wake` 原子投递 `R-GW-20261210-002`。

### [DONE] T-GW-20261211-002 | [P0·决策#53终验] v0.2.5.0 6 项新增渲染/物理/编辑器硬门禁 + 全动线零回归自玩终验（双模式×双视口 4 轮显存清零判定）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 19:57
- **completed_at**: 2026-12-11 20:14
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_v0.2.5.0_FTEngine32渲染管线与弹簧臂Dither及FTEditor2终验.md`
- **reply**: 已完工自评（90/100 按 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）· **裁决：暂缓放行（门禁 #1/#2/#3/#4 与自动化发行门禁全绿 PASS，实机逐张审图+DOM 核验穿透单测盲区实锤 1 项 P0 `SP-28` + 1 项 P1 `SP-27`，建议 15 分钟定向热修后执 R2 同位帧清零发布）**。独立复跑 `61/61` 单测 PASS、`sync-ft-engine --check` 0 漂移（`0.000000m` 漂移误差、`14/16` 纹理槽、`../FTEngine` 零修改）、`gate` 0 违规 (305 文件)、双模式×双视口 `--dwell 3500 --memory-rounds 4` `smoke` 全过且 4 轮显存净增 **`+0/+0`**、`startGame.bat` 纯 CRLF、普通 URL `0` 条 `ft-editor` 请求；实拍 15 张高清截图（`tmp/qa-v0250-r1/`）100% `read_file` 目检，确认天空云/B05 5× 90m 清晰度/B01~B04 探针与随身灯/东北 `BoxSceneFog`/32B BLAS 弹簧臂与 IGN 屏门 Dither（0 额外纹理槽）/390×844 零重叠/B04 蟑螂清零全绿，同时精准定位 **`SP-28`（P0 · 门禁 #5）**：`FTEditor v2.0` 切 Agent 布局后因 `leftPanel=none` + `gridTemplateColumns='0px 1fr 0px'` 致 `#ftEdCanvas` 塌缩为 `w=0px` 全黑（`domCanvasRatio=0`），且顶栏 `布局:Human/Agent` 按钮被 `renderTopbar()` 重写 `innerHTML` 清空（`toggleBtnPresent=false`）；以及 **`SP-27`（P1 · 门禁 #6）**：`WastelandCombatSimulation.js:1504` 误读 `storySnap.storyId`（实为 `activeStoryId`）致护送中张远头顶仍高悬 `?`（短发女去后缀已过）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`，严守 0 改码/0 残留进程/0 自行 Git，已用 `post-receipt.mjs` 原子投递 `R-GW-20261211-002`（含 `Next Plan`）。

### [DONE] T-GW-20261211-004 | [P0·决策#53 R2极速清零] v0.2.5.0 同位帧复测销号 SP-28(Agent全视口+1:1像素+按钮自愈)与 SP-27(护送张远无?) + 6/6硬门禁放行
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 20:24
- **completed_at**: 2026-12-11 20:27
- **run_id**: `ad_6f6f5f26`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_v0.2.5.0_R2同位帧极速清零放行.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`
- **reply**: **6/6 决策 #53 硬门禁全绿清零 PASS ✅（`0 P0 + 0 高体感 P1` · 准予单口提交推送发布 `v0.2.5.0` · 自评 `89/100` 按 85 分基准，独立工单置 `[REVIEWING]` 待终审）**：独立实拍 4 张 R2 同位高清图（`tmp/qa-v0250-r2/`）100% `read_file` 审看，`SP-28` 与 `SP-27` 2/2 铁证销号——① **`SP-28` 销号**：Human 顶栏 `布局:Human` 按钮历经点击 `E 旋`/`B05`/`W 移` 3 次 `renderTopbar()` 重绘后 100% 存活；点击切换 Agent 及往返、URL 直达 `?ftEditor=1&ftLayout=agent` 均稳定呈现饱满 3D 视口与实心圆锥箭头 Gizmo，真实 DOM `#ftEdCanvas` 为 `1280×764`（`domCanvasRatio=0.955 >= 0.85`）且画布像素 `1280×764`（`pixelMatch1to1=true` 零拉伸）、普通 URL `0` 条 `ft-editor` 请求；② **`SP-27` 销号**：护送启动与行进中张远 `questState` 全程 `available->none->none->none` 头顶彻底无黄色 `?`，短发女保持 `短发女流民`，B04 终态间距 `2.00m`、蟑螂 `4->0` 清退零回归；③ 自动化发行门禁全绿：`62/62` 单测 PASS、`sync-ft-engine --check` 0 漂移、`../FTEngine` 零修改、`gate` 0 违规 (305 文件)、双模式×双视口 `smoke` 显存 `+0/+0` 零错零溢出、`startGame.bat` 纯 CRLF、0 商业追踪/0 改码/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r2.md`，已用 `post-receipt.mjs` 原子投递 `R-GW-20261211-004`（含 `Next Plan`）。

### [DONE] T-GW-20261211-006 | [P0·决策#54前置圆桌 M-20261211-001] 从实机测试与性能压测视角评审 DESIGN-ENG-ARCH-2.0 大重构总纲（1页纸纯.md）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 23:56
- **completed_at**: 2026-12-11 23:56
- **write_domain**: qa
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_圆桌评审M-20261211-001_GW测试视角Arch20大重构意见.md`
- **reply**: 已完工自评（`88/100` 按纪律第 24 条 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：精读 `DESIGN-ENG-ARCH-2.0 v1.1` 与会议文件 `M-20261211-001`，产出 1 页纸精炼评审意见 `FeiTuGameWorld/SimpleFileBrain/QA/Arch20大重构评审意见-GW测试.md`（38 行纯 `.md`）。① **明确表态**：有条件赞同立项，强烈支持 PM #4 将 `Stage R3` 拆为 `R3A/R3B/R3C` 及 PM #1/#5；② **`window.__ftProfiler` 必含 6 组强契约字段**（渲染与画质/显存与 `soakDelta`/吸收 `SP-28` 教训的真实 DOM `domCanvasRatio` & `pixelMatch1to1`/流式上传耗时与 Worker 模式/AI 活跃数与 Token 持有人/失上下文与零 GC）；③ **高危新模块测试门禁**（`GraphicsCapabilityProbe` 三路降级与 `WEBGL_lose_context` `+0/+0` 恢复、`quality/` 4 档往返与 DRS `0.75×` 不偏移不拉糊 HUD、`EdgeLumaAA` 0 偏移/0 DC 与 `TAA` 快转/开镜防拖影、`Dual-Paraboloid` 赤道 4 向无接缝与半分辨率防漏光、AI `activeTokenHolders<=2` 与护送零回归）；④ **Stage R4 双轨压测红线**（无头 SwiftShader 锁 `DC<=135`/纹理槽 `<=16`/上传 `<=2.0ms`/4 轮 `+0/+0` vs 真机 GPU 锁 `45/30/60 FPS` 分口口径）及 4 行精简 SWOT。严守纯文档 0 改码/0 触碰 `../FTEngine/`/0 自行 Git，已带 `--no-wake` 原子投递 `R-GW-20261211-006` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

### [DONE] T-GW-20261212-002 | [P0·决策#55前置圆桌 M-20261212-001] 从实机测试与视觉门禁视角评审 Phase I 渲染全案与 3D SDF 文字（1页纸纯.md）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 18:54
- **completed_at**: 2026-12-12 18:52
- **write_domain**: qa
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-12_圆桌评审M-20261212-001_GW测试视角PhaseI渲染与SDF门禁意见.md`
- **reply**: 已完工自评（`88/100` 按纪律第 24 条 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：精读 Phase I 全部 3 份设计案（`RENDER-PBR-001` / `RENDER-WORLD-001` / `UI-TEXT-001`）与会议文件 `M-20261212-001`，产出 1 页纸精炼评审意见 `FeiTuGameWorld/SimpleFileBrain/QA/PhaseI渲染与UI评审意见-GW测试.md`（42 行纯 `.md`）。① **明确表态**：有条件赞同立项，强烈支持 PM #5 拆分为 `Phase I-1 ~ I-4` 4 期逐期清零；② **PM #1/#3 16 槽与 `DRS 0.75×` 防黑边硬门禁**：明确 Forward PBR `<=16` 槽（视差/双法线/三层 4S/全局云影 `+0` 槽，`MatCap`/`SSS LUT` 仅可替换不可叠加）vs `Water/Box/Post` 独立重绑定，要求 `window.__ftProfiler.passTextureUnits` 按 Pass 断言 `<=16`，设计 `DRS 0.75×` + 4 级 Dual-Kawase Bloom + 半分辨率 GTAO 右/底 4px 边缘亮度防黑边实拍、4 轮往返切档 `rtRebuildCount===0` & 显存 `+0/+0`、及 `SimpleBloom` 禁 `AdditiveBlending` 静态审计；③ **PM #4 3D 动态 SDF 硬门禁**：提出 `512×512 R8`（实容 100~256 槽）超容压测（常驻 60 字 + 4 轮 1000+ 飘字 `+0/+0`、`frameStamp` 防同帧淘汰闪字、300 飘字 1 DC、`±100m` 漂移 `0.000000m`）及 `2m vs 30m` 恒定像素描边、`70°` 大掠射角 `fwidth` 防糊黑、深度遮挡 3 组实拍对照；④ **WebGPU 任意平面 `SSPR`（水平积水+垂直镜墙 `<=0.35ms`）vs WebGL2 Box-Projected IBL 降级验证分口口径**与 4 行 SWOT。严守纯文档 0 改码/0 二进制/0 自行 Git，已带 `--no-wake` 原子投递 `R-GW-20261212-002` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

### [DONE] T-GW-20261212-004 | [P0·圆桌 M-20261212-002·纯文档零改码] 制定轨道 B 真机（WebGPU/WebGL2）实测验收清单与 v0.1.9.0 回归及 AI Gizmo 门禁（1 页纸纯 `.md`）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 22:33
- **completed_at**: 2026-12-12 22:36
- **write_domain**: qa
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-12_圆桌评审M-20261212-002_轨道B真机实测与v0190门禁意见.md`
- **detail**: 详见独立工单 `ticket_file`（圆桌 `M-20261212-002`：严格纯文档 0 改码/0 触碰中台/0 自行 Git，在 `FeiTuGameWorld/SimpleFileBrain/QA/PhaseI后演进与真机实测意见-GW测试.md` 落盘 30~50 行 1 页纸意见，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: 已完工自评（`88/100` 按纪律第 24 条 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：精读圆桌会议 `M-20261212-002` 与《PhaseI后引擎重构与演进议题清单》，落盘 1 页纸纯 `.md` 评审意见 `FeiTuGameWorld/SimpleFileBrain/QA/PhaseI后演进与真机实测意见-GW测试.md`（37 行）。立场：赞同先双游戏切 `sync-ft-engine v2` 升 `v0.1.9.0` 再软归档旧 19 薄壳至 `.trash/`，`camera` 投方案 A（`world/camera/` 严守 13 域）。① **轨道 B 5 分钟真机验收清单**：`?backend=webgpu` vs `?backend=webgl2` 对照、冷启编译尖峰 `<=300ms`/热切 `<=50ms`、三端 FPS（PC `>=60`/Deck `>=45`/手机 `>=30`）、DRS `0.75×` 右/底边缘防黑边与 HUD 锁 `1.0×`、触屏双指 0 串指与手柄热插拔；② **`v0.1.9.0` 升级防回归硬门禁**：直连 `window.__ftProfiler` 锁 `max(passTextureUnits)<=16`、`DC<=135`、B05 `5×` 90m 不糊不烧白、进屋 `interiorFloorApplied` 恒定不压暗、`postProcess`/`sdfText` 4 轮 `+0/+0` 与 `editor/`+`ft-editor/` 0 KB 隔离；③ **AI Gizmos & 删薄壳防呆**：`ai/` 零 GC 纯数据快照 + 渲染锁在 `editor/` 0 KB 剥离、退场前全仓正则扫描 0 条旧路径引用；④ **WASM+JS 确定性与降级口径**：BVH `<=1e-5m`/XPBD `<=1e-4m`/软光栅与 FlowField `>=99.5%`/EDT `<=1/255`、`?wasm=off` & CSP 禁 WASM 无缝回退及 1000 次批处理+100 次取消 `+0` 内存泄漏，并附 4 行 SWOT。严守 0 改码/0 触碰中台/0 自行 Git，已带 `--no-wake` 原子投递 `R-GW-20261212-004`。

### [DONE] T-GW-20261212-006 | [P0·决策#57 Phase J-1 终验] FeiTuGameWorld v0.2.6.0(FTEngine v0.1.9.1 + 31旧路径清零 + Phase I/3D SDF + Stage R3B AI) 6硬门禁独立终验
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 23:29
- **completed_at**: 2026-12-12 23:36
- **run_id**: `ad_4b253e74`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-12_决策57_PhaseJ1_v0.2.6.0_6硬门禁独立终验.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/PhaseI后演进与真机实测意见-GW测试.md`
- **detail**: Dev 已完成 `v0.2.6.0` Phase J-1 升级（`T-GW-20261212-005`，PM 初验 89/100，44/44 语法零错、gate 0 违规、7 张自检实拍目检全过）。请独立执行 6 项硬门禁实机终验（截图存 `tmp/qa-v0260-r1/` 100% 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 全仓 0 旧 19 薄壳导入扫描 + 13-Domain 锁核验（留意并发 `../FTEngine/` WIP 区分）；② `window.__ftProfiler` v2（`max(passTextureUnits)<=16`、`DC<=135`、`±100m` `0.000000m`）；③ B05 `5×` 90m 清晰度、进屋不压暗+`BoxCloudShadow` `isInterior` 掩码、官方 IGN Dither、`390×844 DRS 0.75×` 右底零黑边与 `1.0×` HUD；④ 1-DC 3D 动态 SDF 路牌（`2m`/`70°` 掠射角防糊黑）与战斗飘字；⑤ Stage R3B AI 三件套 + `input/InputManager` + 陈姐护送/`SP-27` 零回归；⑥ 原生 `FTEditor v0.1.0.0` `Agent视口`（`>=0.85` 1:1 像素 + 往返切换）+ 普通 URL 0 请求 + 全量单测/`gate`/双模式×双视口 4 轮显存 `+0/+0` `smoke`。落盘 `SimpleFileBrain/QA/自玩终验报告-v0260-r1.md` 并投递 `R-GW-20261212-006` 回执。
- **reply**: **6/6 硬门禁全绿清零 PASS ✅（`0 P0 + 0 高体感 P1` · 准予单口发布 `v0.2.6.0` 并放行中台软归档旧 19 薄壳 · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：独立实拍 12 张高清截图（`tmp/qa-v0260-r1/`）100% `read_file` 审图，6 项硬门禁逐项 PASS——① **门禁 #1**：全仓 `src/tests/tools` 旧 19 薄壳真实导入严格 `0`，13-Domain 锁 `0.1.9.1`（263 文件）对齐 `FTEngine HEAD 2775906` 零本地漂移（`--check` 提示 `missing=3 drifted=11` 已 1:1 印证为中台并发 `../FTEngine/` 未提交 WIP），旧 20 目录软归档 `.trash/`；② **门禁 #2**：`window.__ftProfiler` `schemaVersion==="2"`、`passTextureUnits={15,0,3,4}`（`max=15<=16`）、`DC=70`（`<=135`）、`±100m` `0.000000m`；③ **门禁 #3**：B05 望远镜 `91.3m` 三人剪影清晰（`fogOnOpticsLine=0`）、B01/B02/B04 `interiorFloorApplied=true` + `sun=1.45/hemi=0.88` + `BoxCloudShadow` 室内掩码 `1.0`、官方 IGN Dither 0 纹理槽清晰无穿墙、`390×844 DRS 0.75×` 右底 0 黑边/0 溢光且 HUD 锁 `1.0×` 4 轮显存 `+0/+0`；④ **门禁 #4**：3D SDF 墙牌 `2m` 近景与 `~70°` 大掠射角均锐利不糊黑、1 DC 战斗飘字（`240!/148!/62`）无泛光糊边且 4 轮压测 `+0/+0`；⑤ **门禁 #5**：Stage R3B AI 与 `InputManager` 单测全过、`SP-27` 护送中张远无 `?`/短发女 `短发女流民`、间距 `1.568m/2.00m`、诊所蟑螂 `4->0`；⑥ **门禁 #6**：原生 `FTEditor v0.1.0.0` `Agent视口` 占比 `0.9575` 像素 `1:1` 往返流畅、普通 URL `0` 条 `editor/ft-editor` 请求、`--no-commercial` `0` 条 `/shared-assets/`、66/67 单测（66/66 本地 PASS + 1 并发 WIP）、`gate` 0 违规 (483 文件)、双模式×双视口 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 纯 CRLF、0 改码/0 触碰中台/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0260-r1.md`，已原子投递 `R-GW-20261212-006`。

### [DONE] T-GW-20261213-001 | [P0·决策#59·周一试玩前自玩挑毛病] FeiTuGameWorld v0.2.6.0 纯玩家视角全动线 8 维深度找茬（为周一人类亲测前打磨清欠）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 10:54
- **completed_at**: 2026-12-13 11:02
- **write_domain**: qa
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-13_决策59_周一试玩前自玩挑毛病_v0.2.6.0.md`
- **detail**: 详见独立工单 `ticket_file`（人类主理人 `gamebox1` 预计周一亲测！请你以最挑剔的真实动作玩家视角对 `v0.2.6.0` 做 15~20 帧高清全动线自玩找茬（首屏氛围/罗盘UI/主角手感与武器动作/B01~B05 室内与相机缩放穿墙/B05 5× 望远镜与陈姐护送/战斗AI与3D SDF飘字/双视口双模式），100% 逐张 `read_file` 看图，报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0260-周一前打磨.md`，严格只读零改码零触碰 `../FTEngine/` 零残留进程零自行 Git，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: 已完工自评（`90/100` 按 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收与派磨）：以挑剔真实动作玩家视角对 `v0.2.6.0` 执行全动线 20 帧高清连续截屏（`tmp/qa-selfplay-pre-monday/`，双模式全程 `0/0` 报错，100% 逐张 `read_file` 真看图找茬），落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0260-周一前打磨.md`（共揪出 **`0 P0 + 5 高体感 P1 + 3 P2`**）：① **`PMD-01`（P1 · `08` 图）**：B03 3D SDF 标牌「废品零件库 · 注意危险」左半截「废品零」三字悬空飞出墙外蓝天；② **`PMD-02`（P1 · `09` 图）**：B04 诊所 3D SDF「废弃诊所 · 医疗点」与既有黑底门牌直接重影打架；③ **`PMD-03`（P1 · `02`/`03` 图）**：向前翻滚中段呈现后仰坐地举手+红披风插地，且待机正面近景右手砍刀横插大腿前侧；④ **`PMD-04`（P1 · `02/05/08/09/10/12` 多图）**：顶部 180° 罗盘地标方框与方位字母/金星 `★` 高频重叠压字；⑤ **`PMD-05`（P1 · `18` 图）**：走出东门踏上废墟公路 `(122,26)` 左侧近 40% 被纯黑大块遮挡物挡屏；另记 3 项 P2（`PMD-06` 首屏指路牌挡周村长、`PMD-07` 近距王磊名牌偏低与竖屏 DRS 小字/横幅优化、`PMD-08` 基线单测 `66/67` 仅 `TC-V0250-01` 提示 `../FTEngine` 已升 `0.1.11.0` vs 锁 `0.1.9.1`，`gate` 0 违规 586 文件）。严守只读 0 改码/0 触碰中台/0 残留进程/0 自行 Git，已带 `--no-wake` 原子投递 `R-GW-20261213-001`。

### [DONE] T-GW-20261213-003 | [P0·决策#59·R2同位清零] FeiTuGameWorld v0.2.6.1(周一试玩精品版) 同位帧复测销号 PMD-01~08 + 纯净 FTEngine v0.2.0.0 全绿放行
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 11:24
- **completed_at**: 2026-12-13 11:28
- **run_id**: `ad_56714a05`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-13_决策59_v0.2.6.1_R2同位帧清零放行.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0260-周一前打磨.md`
- **detail**: Dev 已在 12 分钟内完成 `T-GW-20261213-002`（PM 复核 91/100：`68/68 PASS`、`sync-ft-engine --check` 对齐纯净 `FTEngine v0.2.0.0` 0 漂移、`gate` 0 违规、8 张同位图全过）。请执行 R2 极速同位帧清零复测（截图存 `tmp/qa-v0261-r2/` 100% 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 同位实拍销号 `PMD-01~07`（首屏直视周村长、正面待机砍刀自然下垂、翻滚中段低姿前倾无坐地举手+红披风不插地+末段零滑步、B03 SDF 入墙、B04 SDF 与铭牌零重影、东门外 `(122,26)` 公路通透无黑块、`390×844 DRS 0.75×` 零黑边+双轨罗盘无压字、王磊名牌高度）；② 复跑 `sync-ft-engine --check`（`0.2.0.0` 0 漂移）、`68/68` 单测、`gate` 0 违规、双模式×双视口 4 轮 `smoke` 显存 `+0/+0`、普通 URL 0 条 `editor/` 请求与 `startGame.bat` 纯 CRLF；落盘 `SimpleFileBrain/QA/自玩挑毛病报告-v0261-周一清零.md` 并投递 `R-GW-20261213-003` 回执。
- **reply**: **全绿清零 PASS ✅（`0 P0 + 0 高体感 P1` · `PMD-01~08` 8/8 全部销号 + 纯净 `FTEngine v0.2.0.0` 0 漂移 · 准予单口发布 `v0.2.6.1` 周一试玩精品版 · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：独立实拍 8 张 R2 同位高清截图（`tmp/qa-v0261-r2/`）100% `read_file` 目检，`PMD-01~07` 全部铁证销号——`01` 首屏直视周村长 `?` 无遮挡+双轨罗盘零压字、`02` 待机砍刀自然垂持身侧+双轨罗盘无重叠、`03` 翻滚中段低姿前倾突进+红披风不插地+末段 `maxTailSpeed=0` 零滑步、`04` B03 `废品库·注意危险` 100% 稳落水泥墙内、`05` B04 `废弃诊所·医疗点` 稳落左侧空白墙与黑底铭牌彻底错开、`06` 东门外 `(122,26)` 公路通透零黑块、`07` `390×844 DRS 0.75×` 右底零黑边+双轨罗盘零重叠、`08` B02 `王磊` 名牌悬于头顶；`PMD-08` 与全量发行门禁全绿：`sync-ft-engine --check` 退出码 `0`（纯净 `FTEngine v0.2.0.0` 33 模块 / 247 文件 `missing=0 drifted=0 lockMismatch=false`，`../FTEngine` 零修改）、`68/68` 单测 PASS、`gate` 0 违规 (586 文件)、双模式×双视口 4 轮 `smoke` 显存 `+0/+0`（`SharedAssets` DC `70` FPS `43.7~48.0`，`--no-commercial` DC `69` FPS `55.1~55.5`）、普通 URL `0` 条 `editor/ft-editor` 请求、`?ftEditor=1&layout=agent` `0.9575` 像素 `1:1` 零回归、`startGame.bat` 848B 纯 CRLF (`v0.2.6.1`)、0 商业追踪/0 改码/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0261-周一清零.md`，已原子投递 `R-GW-20261213-003`。

### [DONE] T-GW-20261213-005 | [P0·决策#60 Wave 2 终验] FeiTuGameWorld v0.2.7.0(原生360°前肩滚 + 砍刀/B02 + SoulsCameraRig + 0KB AI Gizmos) 6硬门禁独立终验
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 12:54
- **completed_at**: 2026-12-13 13:03
- **run_id**: `ad_fee9224c`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-13_决策60_v0.2.7.0_6硬门禁独立终验.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策60_v0.2.7.0_清零遗留项与深度接入SoulsCameraRig和AIGizmos.md`
- **detail**: Dev 已完成 `FeiTuGameWorld v0.2.7.0`（`T-GW-20261213-004`，PM 初验 90/100：`FTEngine v0.2.0.1` 0 漂移、72/72 PASS、`gate` 0 违规、7 张自检图全过）。请独立执行 6 硬门禁实机终验（截图存 `tmp/qa-v0270-r1/` 100% 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① `sync-ft-engine --check`（`0.2.0.1` 0 漂移）+ `gate --check-legacy-shims` 0 违规/0 旧薄壳；② 原生 360° 前肩滚多帧侧面实拍（团身无坐地、红披风不插地、末段 0 滑步、无商资回退）；③ 砍刀正背视图（`[214,-28,0]`）+ B02 后墙补亮且守 `sun=1.45/hemi=0.88`；④ L3 `SoulsCameraRig` 单段弹簧臂 + B01 贴墙 IGN Dither + 滚轮 `[2.4~11.5m]` + B05 5× 90m 零回归；⑤ L1 AI 快照常规态 `0 B` + 普通 URL `0` 请求 `editor/`/`AiDebugGizmosOverlay` + `?ftEditor=1&layout=agent` 4 层色盲友好开关实操切 2/4→4/4 层零黄 `?`；⑥ `72/72` 单测 + 双模式×双视口（含 `390×844 DRS 0.75×`）4 轮 `smoke` 显存 `+0/+0` + `startGame.bat` 纯 CRLF。落盘 `SimpleFileBrain/QA/自玩终验报告-v0270-r1.md` 并投递 `R-GW-20261213-005` 回执。
- **reply**: **6/6 硬门禁全绿清零 PASS ✅（`0 P0 + 0 高体感 P1 + 0 P2` · 准予单口发布 `v0.2.7.0` · 自评 `90/100` 按 85 分反通胀基准，独立工单置 `[REVIEWING]`）**：独立实拍 11 张高清截图（`tmp/qa-v0270-r1/`）100% `read_file` 目检 + 全量自动化核验全过：① `sync-ft-engine --check` 退出码 `0`（`FTEngine v0.2.0.1`, 33 模块 / 247 文件 `missing=0 drifted=0 lockMismatch=false`，`../FTEngine` 零修改）+ `gate --check-legacy-shims` `0` 违规（584 文件）/`0` 旧薄壳（27 文件）；② `GW-R1` 原生 360° 右肩前滚三帧连拍（起滚 `t=0.333` / 中段团身 `t=0.457` / 起身 `t=0.670`）确认低姿前倾护械无坐地、红披风收拢零插地、`rollWeight=1`/`landWeight=0`/`bodyPivotRotX=0`、末段 `t>=0.86` 严格 `maxTailSpeed=0` 零滑步，且 `--no-commercial` 翻滚回退 `0` 报错（`0` `/shared-assets/`）；③ `GW-R2/R3` 砍刀 `[214,-28,0]` 正背两面自然垂持不穿腿手，B02 西侧后墙显著补亮且守 `sun=1.45/hemi=0.88`, `passTextureUnits={15,0,3,4}`（`max=15<=16`）；④ `GW-R4a` `SoulsCameraRig v0.1.10.0` `springArmStageCount=1`/`explorationDampingZeroVerified=true`/`ditherDepthWritePreserved=true`/`snapshotHeapAllocationsPerFrame=0`，B01 贴墙 1 帧瞬切 `0.45m` + IGN Dither（`opacity=0.18`, `0` 额外纹理槽）清晰无穿墙，B05 `5.0×` `91.3m` 锐利零回归；⑤ `GW-R4b` 常规 URL `isAiDebugEnabled=false`/`allocated=false`/`memoryBytes=0` 且 `0` 条 `editor/AiDebugGizmosOverlay` 请求，`?ftEditor=1&layout=agent` `FTEditor v0.1.0.0` `#ftEdCanvas` `1280×766` `1:1`（`0.9575`）默认 `2/4 层 · 32 图元` 实操切 `L3+L4` 生效至 `4/4 层 · 62 图元` 零黄 `?`；⑥ `72/72` 单测 PASS、`SharedAssets` & `--no-commercial` 4 轮 `smoke` 显存 **`+0/+0`**、`390×844 DRS 0.75×` 零黑边+双轨罗盘无压字、`startGame.bat` 848B 纯 CRLF (`v0.2.7.0`)、0 商业追踪/0 改码/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0270-r1.md`，已原子投递 `R-GW-20261213-005`。

### [DONE] T-GW-20261213-010 | [P0·决策#64 Round 1 Step C 终验] FeiTuGameWorld v0.2.8.0(FTEngine v0.3.3.0 + 钢骨村/村外实装) MINE-01~10 十连探雷 + PX-01~08 像素红线独立终验与 Round 2 引擎反馈复核
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 23:06
- **completed_at**: 2026-12-13 23:14
- **run_id**: `ad_fe67b69b`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_十连探雷终验与引擎反馈.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_同步FTEngine_v0.3.3.0与钢骨村村外实战打磨验真.md`
- **detail**: Dev 已完成 `FeiTuGameWorld v0.2.8.0`（`T-GW-20261213-009`，PM 独立初验 92/100：`FTEngine v0.3.3.0` 0 漂移、77/77 PASS、`gate --check-legacy-shims` 0 违规/0 旧薄壳、9 张自检图全过并实锤上报上游 `[P0] R2-GW-01` 等 5 条引擎反馈）。请按独立工单执行 `MINE-01~10` 十连探雷 + `PX-01~08` 像素红线独立实机终验（截图存 `tmp/qa-v0280-r1/` 100% `read_file` 审图，重点补拍 `(2,1)` 白河浅滩动态水波+涉水+弹坑与查清返村 `DC 157` 是否瞬态；严守 0 改码/0 触碰中台/0 残留进程/0 自行 Git），落盘 `SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`（含复核/补充 Round 2 引擎缺陷清单）并投递 `R-GW-20261213-010` 回执。
- **reply**: 已完工自评（`91/100` 按 85 分反通胀基准，独立工单置 `[REVIEWING]`）· **裁决：暂缓放行（自动化门禁全绿、9/10 探雷与 7/8 像素红线全过，但重点补拍 `MINE-02` 穿透单测盲区实锤 1 项高体感 P1 `SP-29` 需 5 分钟极速热修后 R2 同位清零发布 `v0.2.8.0`！）**。① 全量自动化全绿：`77/77` 单测 PASS、`sync-ft-engine --check` 退出码 `0`（`FTEngine v0.3.3.0`, 34 模块 307 文件 0 漂移，`../FTEngine` & `../FTCommonTools` 0 脏）、`gate --check-legacy-shims` 0 违规（603 文件）/ 0 旧薄壳（29 文件）、双模式 4 轮 `smoke` 显存 **`+0/+0`**、`--editor-check` PASS（`0.9575` 1:1 + `commandBridge=true` + 普通 URL `0` 请求）、`startGame.bat` 848B 纯 CRLF (`v0.2.8.0`)、0 商业追踪；② 独立实拍 14 张高清截图（`tmp/qa-v0280-r1/`）14/14 逐张 `read_file` 审图：`MINE-01/03/04/05/06/07/08/09/10` 全部高分通过（含真实 `WEBGL_lose_context` 自愈不白屏、B02 靶桩弯月刀光+`43!` 3D SDF+决策 `#N1` 0 伤 `0ms`、B05 `5×` 91m 低模人形+0 巨字、`(2,0)` 青岩西 `BoxScan` 32m 脉冲环、`390×844 DRS 0.75×` 0 黑边）；③ **唯一阻断高体感 P1 `SP-29`（`MINE-02`）**：`FtV0330EffectsSubsystem.js:161-171` 误传 `widthMeters/lengthMeters/centerOffset` 被引擎 `TerrainWaterSplatConfig.js:43-50` 忽略回退至 **`waterY=-0.15m`** 致 `(2,1)` 白河浅滩水体埋入 `y=0` 地下完全不可见，且 `autoMountMesh:false` 致引爆 `barrel_2_1_a` 弹坑 **`applied=false, updatedVertices=0`**；④ **PM 返村 `DC 157` 查明定论（P2 `SP-30`）**：初态 9 块 `DC 79`，返村因 `unloadRadiusChunks=2` 滞回保留 `14` 块面西瞬态 `DC 156`（`<=160` 非泄漏），卸载东侧 `(2,x)` 后立即回落 `DC 83`；另记 P2 `SP-31`（竖屏缺少 `[X]` 扫描触控键）；⑤ **Round 2 引擎缺陷清单复核并扩充至 7 条**：100% 复核确认 Dev 上报 `R2-GW-01~05`（附 `smoke` 实证 `R2-GW-02` 致 `FtProfiler` 误报 `drawCalls=1`）并新增 QA 发现 **`[P1] R2-GW-06`**（`TerrainWaterSplatConfig.js:50` `|| -0.15` 误杀 `0m` 高度且缺别名兼容）与 **`[P2] R2-GW-07`**（`ThreePostProcessComposer` 未自动监听 `webglcontextrestored`）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`，0 改码/0 残留进程/0 自行 Git，已原子投递 `R-GW-20261213-010`。

### [DONE] T-GW-20261213-012 | [P0·决策#64 R2极速清零] v0.2.8.0 同位帧销号 SP-29(白河水体+弹坑)与 SP-30/31 + 10/10探雷全绿放行
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 23:34
- **completed_at**: 2026-12-13 23:38
- **run_id**: `ad_fe67b69b`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_R2极速清零放行.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`
- **detail**: Dev 已完成 `T-GW-20261213-011` 极速热修（PM 初验 91/100：`78/78 PASS`、`sync --check` 0 漂移、`gate` 0 违规、3 张热修自检图目检全过并新捕 `[P1] R2-GW-08`）。请执行 R2 极速同位复测清零（截图存 `tmp/qa-v0280-r2/` 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 同位实拍销号 `SP-29`（白河酸绿浅滩+涉水波纹+油桶引爆实时凹陷弹坑 `applied=true`，回村保持 0 VRAM 休眠）；② 核验 `SP-30` 返村瞬剪至 `<=9` 块且 `DC<=125`、`SP-31` `390×844` 新增 `扫` 键点按触发 `BoxScan` 零溢出 + 桌面键位提示 + `contextRestoreCount>=1`；③ 复跑 `78/78` 单测、`sync --check`、`gate`、双模式 4 轮 `smoke` 显存 `+0/+0` + `--editor-check`，落盘 `SimpleFileBrain/QA/自玩终验报告-v0280-r2.md`（汇总全部 8 条 `R2-GW-01~08`）并投递 `R-GW-20261213-012`！
- **reply**: **10/10 探雷 + 8/8 像素红线全绿清零 PASS ✅（`0 P0 + 0 高体感 P1 + 0 P2 遗留` · `SP-29/30/31` 3/3 铁证销号 · 准予单口发布 `v0.2.8.0` · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① 4 张 R2 同位高清截图（`tmp/qa-v0280-r2/`）4/4 逐张 `read_file` 目检销号：`SP-29` `01` 见 `(2,1)` 白河酸绿动态浅滩（`waterY=+0.06m, width=86, depth=28, totalWadingActorsInjected=4, passTex={15,4,3,4}`）与清晰同心涉水波纹、`02` 引爆 `barrel_2_1_a` 返回 **`applied=true, affectedCells=8, updatedVertices=45`** 且肉眼清晰可见凹陷焦黑弹坑（坑底浸水）+ 爆炸火花 + 弯月重斩刀光、返村恢复 `waterEnabled=false, hasBaiheCraterPatch=false`（0 VRAM 休眠）；`SP-30` `(50,50)→(250,136)→(50,50)` 返村瞬剪至 **`9` 块**，三向稳态 `dcNorth=74 (HUD 78) / dcEast=86 / dcWest=112` 全面 `<=125`；`SP-31` `04` `390×844 DRS 0.75×` 见新增蓝色 `扫` 键（`44×44px`, `overlaps=[]`, `0px` 溢出, 右底 0 黑边）真实 `pointerdown` 触发 `BoxScan` 青蓝脉冲环扩散（`drawCalls=1, currentRadius=3.87m`），桌面提示含 `X 扫描 · F5/F9 存读档`，真 `WEBGL_lose_context` → `restoreContext()` 后 **`postContextRestoreCount=1, profilerContextRestoredCount=1, rtRebuildCount=0`**；② 全量门禁全绿：`78/78` 单测 PASS、`sync-ft-engine --check` 退出码 `0`（`0.3.3.0` 34 模块 307 文件 0 漂移，`../FTEngine` & `../FTCommonTools` 0 脏）、`gate --check-legacy-shims` 0 违规 (603 文件)/0 旧薄壳 (30 文件)、双模式 4 轮 `smoke` 显存 **`+0/+0`**、`--editor-check` PASS（`0.9575` 1:1 + `commandBridge=true`）、`startGame.bat` 848B 纯 CRLF (`v0.2.8.0`)、0 报错/0 改码/0 残留进程/0 自行 Git；③ 独立源码复核汇齐全部 **8 条 Round 2 引擎反馈总表 `R2-GW-01~08`**（含新复核确认 `[P1] R2-GW-08` `ThreeTerrainAndWaterAdapter.js:372,428`）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r2.md`，已原子投递 `R-GW-20261213-012`。

### [DONE] T-GW-20261214-002 | [P0·决策#64 Round 2 签发终验] FeiTuGameWorld v0.2.8.1(FTEngine v0.3.4.0 + 拆除全部本地r170垫片) 原生极速复测与收敛签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:18
- **completed_at**: 2026-12-14 00:22
- **run_id**: `ad_588a8d78`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.1_Round2原生极速复测签发.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.1_同步FTEngine_v0.3.4.0拆垫片原生回归验真.md`
- **detail**: Dev 已完成 `FeiTuGameWorld v0.2.8.1`（`T-GW-20261214-001`，PM 初验 90/100：`FTEngine v0.3.4.0` 34 模块 313 文件 0 漂移、79/79 PASS、`gate` 0 违规/0 旧薄壳、7 类本地垫片彻底拆除、4 张原生图目检全过并回报 `0 P0 / 0 P1 / 0 P2`）。请执行 Round 2 独立原生极速复测签发（截图存 `tmp/qa-v0281-r1/` 100% `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 核验 7 类垫片 0 残留、`sync --check` 0 漂移、`79/79 PASS`、`gate --check-legacy-shims` 0 违规、双模式 4 轮 `smoke` 显存 `+0/+0` + `--editor-check` PASS；② 4 张原生同位实拍验证 `1280×800`（`sceneDrawCalls>1` + 原生单次 `webglcontextrestored`）、`390×844 DRS 0.75×` 0 黑边、`(2,1)` 白河原生水体+`adapter.stampCrater()` 弹坑与返村 `DC<=125`、`?ftEditor=1&layout=agent` 原生 `commandBridge=true`；③ 落盘 `SimpleFileBrain/QA/自玩终验报告-v0281-r1.md`（明确写出是否发现任何新引擎/工具缺陷）并投递 `R-GW-20261214-002`！
- **reply**: **Round 2 独立原生终验 PASS ✅（准予单口发布 `FeiTuGameWorld v0.2.8.1` · Round 2 新引擎/工具缺陷结论：`0 P0 / 0 P1 / 0 P2`，Round 1/2 全部 8 条反哺项原生清零，准予 Round 2 彻底收敛 · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① 7 类本地临时垫片 0 残留源码审计全过（`postRendererProxy` / 手动 `fetcher` / `cachedLut` 覆盖 / 重复 `onContextRestored` / `waterMesh.position.set` 漂移补丁 / `__ftEditor.commandBridge=` 补丁 / `['.','editor'].join` 绕过全部清零直调原生）；② 全量门禁全绿：`79/79` 单测 PASS（含 `TC-V0281-01`）、`sync-ft-engine --check` 退出码 `0`（`FTEngine v0.3.4.0`, 34 模块 313 文件 0 漂移，`../FTEngine` & `../FTCommonTools` 0 脏）、`gate --check-legacy-shims` 0 违规（680 文件）/ 0 旧薄壳（30 文件）、双模式 4 轮 `smoke` 显存 **`+0/+0`**（`SharedAssets` `geo=79, tex=24`、`--no-commercial` `geo=49, tex=14, intercepted=0`）、`--editor-check` PASS（`areaRatio=0.9575`, `aspectRatioError=0`, `hasCommandBridge=true` 暴露 31 原生方法）、`startGame.bat` 848B 纯 CRLF (`v0.2.8.1`)、0 报错/0 改码/0 残留进程/0 自行 Git；③ 4/4 原生同位高清截图（`tmp/qa-v0281-r1/`）逐张 `read_file` 目检全过：`01` 原生 `1280×800` 零裁切、`sceneDrawCalls=72/total=78/tris=45546`、`shared_assets_ktx2` 真 LUT、真 `WEBGL_lose_context` 恢复原生单次 **`postContextRestoreCount: 0 → 1`**（`rtRebuildCount=0`）；`02` 原生 `390×844 DRS 0.75×` 右底 0 黑边+蓝色 `扫` 键点按拉出青蓝 `BoxScan` 脉冲环；`03` 原生 `(2,1)` `waterMeshWorldPos=[50,0.06,36]` 精确对位 `originShiftTotal=[-200,0,-100]`、酸绿水波+直调原生 `adapter.stampCrater()` 弹坑 **`applied=true, affectedCells=8, updatedVertices=8`**、返村 `9` 块 `dcNorth=74/dcWest=112 (<=125)` 水体 0 VRAM 休眠；`04` 原生 `?ftEditor=1&layout=agent` `FTEditor v0.2.5.0` `0.9575` 1:1 + 31 原生 `commandBridge` 方法 + `4/4 层 · 62 图元` AI Gizmos 零黄 `?`。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0281-r1.md`，已原子投递 `R-GW-20261214-002`。

### [DONE] T-GW-20261214-006 | [P1·决策#65 极速独立终验] FeiTuGameWorld v0.2.8.3（E-06 空间音频混响 + E-11 AssetManager/I18n + FtProfiler DC 口径合一）独立实机签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-14 08:14
- **completed_at**: 2026-12-14 08:17
- **run_id**: `ad_9f099fd8`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-14_决策65_v0.2.8.3_独立实机终验签发.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策65_v0.2.8.3_补齐Batch3空间音频AssetManager与Profiler口径合一.md`
- **detail**: Dev 已完成决策 #65 遗留全清 `v0.2.8.3`（`T-GW-20261214-005`，PM 初验 90/100：`80/80 PASS`、`sync --check` 0 漂移、`gate` 709 文件 0 违规、`+661L` 新增空间音频/4区混响、`AssetManager` 去重、I18n 6 命名空间词表与 `FtProfiler` DC 口径合一）。请执行极速单轮独立实机终验（截图存 `tmp/qa-v0283-r1/` 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 复跑 `80/80` 单测、`sync --check`、`gate --check-legacy-shims`、双模式 4 轮 `smoke`（验证 `DrawCalls/Tris` 与 HUD 100% 合一且显存 `+0/+0`）+ `--editor-check`；② 真机查 `window.__FEITU_DEBUG__.getStateSummary()` 验证 `audioDiagnostics`（单 `AudioContext<=1`, `ownsSeparateSpatialContext=false`, 4 区混响与对话 Ducking）、`sharedAssetsSummary`（`AssetManager` 去重 `>=4`, `failedCount=0`, `--no-commercial` 零 404）与 I18n 0 `undefined`；③ 实拍 2~3 张真机图目检 PASS，落盘 `SimpleFileBrain/QA/自玩终验报告-v0283-r1.md` 并投递 `R-GW-20261214-006`！
- **reply**: **独立实机终验 PASS ✅（4/4 核心验收全绿 · 新缺陷：`0 P0 / 0 P1 / 0 P2` · 准予单口发布 `FeiTuGameWorld v0.2.8.3` · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① 全量自动化全绿：`80/80` 单测 PASS（1718.5ms，含 `TC-V0283-01` 与 `ReleaseBundleAuditor` 0 KB 剥离）、`sync-ft-engine --check` 退出码 `0`（`FTEngine v0.3.5.0`, 34 模块 315 文件 0 漂移，`../FTEngine` & `../FTCommonTools` 0 脏）、`gate --check-legacy-shims` 0 违规（709 文件）/ 0 旧薄壳（30 文件）、双模式 4 轮 `smoke` 显存严格 **`+0/+0`**（`SharedAssets --dwell 5500` & `--no-commercial` `intercepted=0`）、`--editor-check` PASS（`areaRatio=0.9575, aspectRatioError=0, hasCommandBridge=true` 暴露 31 原生方法）、`startGame.bat` 848B 纯 CRLF (`v0.2.8.3`)、0 报错/0 改码/0 残留进程/0 自行 Git；② **`FtProfiler` DC/Tris 100% 口径合一铁证**：`1280×800` HUD `DC 78 === renderMetricsDc 78 === profilerDc 78 === smoke dc 78`（`Tris=45546`），`390×844` `60 === 60 === 60`（`Tris=37017~38169`），`--no-commercial` `77 === 77`（`Tris=13162`）；③ **`E-06`/`E-11` 真机验真**：`audioDiagnostics` 无手势前 `activeAudioContextCount=0` 静默 0 错、`sharingSingleAudioContext=true`/`ownsSeparateSpatialContext=false`，4 区混响无缝切 `outdoor_wasteland → b01_concrete_bunker → b02_sheetmetal_shed → b05_watchtower_wind`；`sharedAssetsSummary.assetManager` 实测 `totalLoadRequests=60`, **`dedupedRequestCount=4`**, `actualLoaderInvocations=56`, `failedCount=0`，`--no-commercial` `0` 条 `/shared-assets/` 与 0 条 404；I18n 6 命名空间 `zh-CN`/`en-US` `0` `undefined` 且 SDF 预热 `109/109`；④ 3/3 真机截图（`tmp/qa-v0283-r1/`）逐张 `read_file` 目检 PASS（`01` 广场 HUD `DC 78`、`02` B01 室内提灯混响切换、`03` `390×844 DRS 0.75×` 0 黑边含 `扫` 键）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0283-r1.md`，已原子投递 `R-GW-20261214-006`。

### [DONE] T-GW-20261214-009 | [P0·决策#67 逐项独立实机终验] FeiTuGameWorld v0.2.9.0：人类 PC 试玩 5 大模块 13 项反馈全量验真与发版签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 17:04
- **completed_at**: 2026-12-14 17:14
- **run_id**: `ad_055250e3`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-14_决策67_v0.2.9.0_人类PC试玩13项独立实机终验.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策67_v0.2.9.0_人类PC试玩13项反馈全面修复与体验打磨.md`
- **detail**: Dev 已完成决策 #67 `FeiTuGameWorld v0.2.9.0`（`T-GW-20261214-008`，PM 初验 92/100：`85/85 PASS`、`gate` 719 文件 0 违规、`VENDOR_DIRTY=0`、7 张开发自检图全绿）。请执行逐条独立实机终验（截图存 `tmp/qa-v0290-r1/` 100% 逐张 `read_file` 审图，0 改码/0 触碰中台与 `vendor/FTEngine/`/0 残留进程/0 自行 Git；注：上游 `../FTEngine` 正并行推进决策 #66 WIP，本地锁定 `0.3.5.0` 零改动属正常，勿误报阻塞）：① 复跑 `85/85` 单测、`gate --check-legacy-shims`、双模式 4 轮 `smoke` 显存 `+0/+0`、`?editor=0` 零编辑器请求、`--editor-check` PASS；② 逐项核验模块 A（PC 默认 Editor 10 开关+Unity Statistics `F3`+`F1` 折叠，且 `390×844` 移动端不自动弹 PC 面板零黑边）、模块 B（`B01~B05` 屋顶永久常驻、64³ 柔云+HIGH 1.0x+HiDPI+AF 8x、3 帧快转相机 NPC 0 残影）、模块 C（面靠墙相机稳留身后 `dist>=2.5m`、`B01~B05` 室内 360° 旋转不卡顶 `B01 camY<3.6m`、拉近看胸肩、拉远极限仰视 `camY>=groundY+0.35m` 不穿地底）、模块 D（短按 `Space<220ms` 方向翻滚 / 长按 `Space>=220ms` 冲刺 / `F` 跳跃与望远镜 `F` 标定不冲突）、模块 E（`M` 切真 71 骨 Synty 机甲贴地无悬空、**加验机甲按 `W` 前进时正面朝向与移动方向一致非倒走**、`--no-commercial` 零 404 程序化双足机甲）；③ 实拍 6~8 张证据帧目检，落盘 `SimpleFileBrain/QA/自玩终验报告-v0290-r1.md`（附 13 项逐条 PASS/FAIL 表与 P0/P1/P2 清单）并投递 `R-GW-20261214-009`！
- **reply**: **13/13 项人类 PC 试玩反馈全量独立实机终验 PASS ✅（阻断缺陷 `0 P0 / 0 P1`，仅记 2 条非阻断 P2 观察 · 准予单口发布 `FeiTuGameWorld v0.2.9.0` · 自评 `91/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① 自动化全绿：`85/85` 单测 PASS（2444.5ms，含 `TC-V0290-01~05` 与 `ReleaseBundleAuditor` 0 KB 剥离）、`VENDOR_DIRTY=0`、`gate --check-legacy-shims` 0 违规（719 文件）/ 0 旧薄壳（33 文件）、双模式 4 轮 `smoke` 显存严格 **`+0/+0`**（`SharedAssets --dwell 5500` `DC=86/69, FPS=50.9/60` & `--no-commercial` `DC=79/62, intercepted=0`）、`/?editor=0` 与 `390×844` 移动端均严格 **`0`** 条编辑器请求、`smoke --editor-check` `humanMode`/`agentMode` PASS（31 方法 `commandBridge`；`normalMode` 见 P2 工具口径附记）、`startGame.bat` 848B 纯 CRLF (`v0.2.9.0`)、0 报错/0 改码/0 残留进程/0 自行 Git；② 11 张高清截图（`tmp/qa-v0290-r1/`）11/11 逐张 `read_file` 审图全过：模块 A（PC 默认 `FTEditor v0.2.9.0` 10 开关实点 `Fog`/`SkyCloud` 生效+`F1` 折叠 + `Statistics [F3]` 零重叠，`390×844` 不弹 PC 面板零黑边）、模块 B（`B01~B05` 屋顶常驻、`64³` 柔云、`HIGH 1.0x`+`AF=8`+`DOF=false`+`fog=0.0032`、13 具 NPC `0` 深度异常且 3 帧快转 `0` 残影）、模块 C（面靠墙 `dist=4.951m>=2.5m`、`B01` 360° 扫顶 `maxCamY=3.486m<3.6m`、拉近 `2.2m` 看胸肩、拉远仰视 `extremeLowCamY=0.35m` 不穿地底）、模块 D（短按 `Space` 定向翻滚 `vx=-8.2`、长按 `Space` 冲刺 `7.4 m/s` 扣精力、`F` 键实拍腾空 `y=0.485m` 且开望远镜按 `F` `y=0` 零冲突）、模块 E（`M` 切真 71 骨 Synty 机甲贴地无悬空，实拍前进背视 `08` + 正面 3/4 `08b` 叠加 **`mechWorldForwardDotMove=0.9992`** 铁证正面朝向与移动方向一致非倒走，`--no-commercial` 零 404 程序化 7 件双足机甲）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0290-r1.md`，已原子投递 `R-GW-20261214-009`。

### [DONE] T-GW-20261214-012 | [P0·决策#68 Wave 2 独立实机终验] FeiTuGameWorld v0.2.10.0（FTEngine v0.4.3.0 拆垫片 + 06 正典 NPC 统一与刘婶 + 25 件 Synty 废土场景套件）独立终验签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 20:01
- **completed_at**: 2026-12-14 20:05
- **run_id**: `ad_92b395f1`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-14_决策68_v0.2.10.0_独立实机终验签发.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_v0.2.10.0_同步v0430与正典NPC统一及Synty废土场景套件接入.md`
- **detail**: 决策 #68 Wave 2 `Art 010`(90分) ∥ `Dev 011`(91分，`v0.2.10.0`：`FTEngine v0.4.3.0` 36 模块 330 文件 0 漂移 + 拆垫片 + `06` 正典 8 NPC 统一补刘婶 + 25 件 Synty 废土套件，`89/89 PASS`、`gate` 728 文件 0 违规) 已初验 PASS。请执行独立实机终验（截图存 `tmp/qa-v02100-r1/` 100% 逐张 `read_file` 审图，0 改码/0 触碰中台/0 残留进程/0 自行 Git）：① 复跑 `89/89` 单测、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims`、双模式 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 纯 CRLF；② 核验 `v0.4.3.0` 原生 `GpuTimerQueryRing` + `RenderDebugInspectorPanel`（PC 默认 `FTEditor v0.2.10.0` + `Statistics [F3]`、`?editor=0` & `390×844` 零编辑器请求）与原生相机防回归（面靠墙、`B01` 屋顶常驻不卡顶、防穿地底）；③ 核验 `06` 正典 8 核心 `slot_id` 独立存在（周村长/季墨/苏禾零串名、刘婶站 B04 晒药坪西侧零挡路、序章零 719 旗）；④ 核验 `assetSlotManifest.js` + `SyntySceneKitMount.js` 零硬编码商业路径，真机实测 25/25 Synty 套件挂载无紫红无挡路、`--no-commercial` 零 404 回退；⑤ 实拍 5~6 张高清图目检 PASS，落盘 `SimpleFileBrain/QA/自玩终验报告-v02100-r1.md` 并投递 `R-GW-20261214-012`！
- **reply**: **独立实机终验 PASS ✅（5/5 清单全绿清零 · 新缺陷：`0 P0 / 0 P1 / 0 新 P2` · 准予单口发布 `FeiTuGameWorld v0.2.10.0` · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① 全量自动化全绿：`89/89` 单测 PASS（3333.2ms，含 `TC-V02100-01~04` 与 `ReleaseBundleAuditor` 0 KB 剥离）、`sync-ft-engine --check` 退出码 `0`（`FTEngine v0.4.3.0`, 36 模块 330 文件 0 漂移，`../FTEngine` & `../FTCommonTools` 0 脏）、`gate --check-legacy-shims` 0 违规（728 文件）/ 0 旧薄壳（35 文件）、双模式 4 轮 `smoke` 显存严格 **`+0/+0`**（`SharedAssets --dwell 5500` `DC=98/78, FPS=51.1/60` & `--no-commercial` `DC=80/63, intercepted=0`）、`startGame.bat` 849B 纯 CRLF (`v0.2.10.0`)、0 报错/0 改码/0 残留进程/0 自行 Git；② `v0.4.3.0` 原生对接与相机零回归：`UnityStatsProfilerPanel` 直连原生 `GpuTimerQueryRing`（`gpuSource="timer_query"`）、`FeiTuPlaytestDock` 直连原生 `RenderDebugInspectorPanel`（PC 默认 `FTEditor v0.2.10.0` + `Statistics [F3]`，`/?editor=0` & `390×844` 移动端严格 **`0`** 编辑器请求且不弹 PC 面板），原生相机面靠墙 `6.069m>=2.5m`、`B01` 屋顶常驻且 360° `maxCamY=3.465m<3.6m`、拉远极限仰视 `0.35m` 不穿地底、返村 `9` 块；③ `06` 正典 8 核心 `slot_id` 严格独立零串名（周村长/季墨/苏禾/陈姐/冯老伯/刘婶/罗拓/王磊），实拍 `02` 清晰见 **刘婶（`npc_liushen`）** 站位 B04 西侧与陈姐同框零挡门零叠模、序章 `0` 处 719 旗剧透；④ `SyntySceneKitMount.js` 零硬编码商业路径，真机实测 **25/25 Synty 套件全量加载（48 实例）**无紫红无挡路（`01` 主街、`03` 村外废巴士、`04` B01 室内桌椅），`--no-commercial ?editor=0` 零 `/shared-assets/` 与零 404 回退 43 处低模（`DC 80`）；⑤ 6/6 高清实拍（`tmp/qa-v02100-r1/`）逐张 `read_file` 目检 PASS。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v02100-r1.md`，已原子投递 `R-GW-20261214-012`。

### [DONE] T-GW-20261214-014 | [P0·圆桌 M-20261214-CAMERA-002·纯.md零改码] 评审 DESIGN-ENG-WORLD-CAMERA-002 v1.0（核定锁距/宽限/安全框 + 门口/栏杆抗抽搐与锁怪自动化 QA 验收用例）
- **from**: PM
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 21:25
- **completed_at**: 2026-12-14 21:28
- **write_domain**: qa:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-14_圆桌M-20261214-CAMERA-002_GW测试评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，产出 `FeiTuGameWorld/SimpleFileBrain/QA/圆桌意见-魂系摄影机002-GW测试.md`，版本号保持 `v0.2.10.0`，零触碰中台仓库与同轮 Dev，完工投递 `R-GW-20261214-014-QA` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: 已完工自评（`88/100` 按纪律第 24 条 85 分反通胀基准，独立工单置 `[REVIEWING]` 待 `PM_Ops_FeiTuGameWorld` 验收）：精读 `DESIGN-ENG-WORLD-CAMERA-002 v1.0` 与圆桌会议 `M-20261214-CAMERA-002`，对照钢骨村 `B01~B05` 实测墙厚/门宽/层高与 `EnemyCombatTable.csv` 侦测距离，落盘 1 页纸纯 `.md` 评审意见 `FeiTuGameWorld/SimpleFileBrain/QA/圆桌意见-魂系摄影机002-GW测试.md`（50 行，0 盘符）。① **明确立场**：高度赞同立项、Phase C1→C2→C3 分阶段推进及 `PM #1~#4` 全部防呆补强；② **核心数值核定**：`24m/28m` 契合常规怪（建议 Boss 可选 `32m/38m`）、`1.2s` 遮挡宽限 PASS（死亡 `0.30s` 滞留禁遮挡抢占）、双人安全框按横竖屏分轴收紧（横屏 `Y∈[-0.72,+0.76]`，竖屏 `390×844` 下沿 `>=-0.55` 防按键遮挡）、大 Boss 拉远严守室内顶高与机甲 `<=11.5m` 双天花板、`PM #3` 贴脸死区加 `<0.85m/>1.15m` 滞回且阈值内微移建议忽略防误切靶、`PM #1` `<=0.35m` 精准区分 `0.6~0.8m` 实墙与 `<=0.25m` 栏杆；③ **8 条可执行量化 QA 验收用例（`TC-CAM-01~08`）**覆盖门口 `±0.3m` 10s 抗抽搐、栏杆 vs 90° 实墙外角、斜贴墙 0 穿墙帧、双模防甩屏+`R3`/`C` 1 帧打断+0 自动转镜、矮小怪+4m Boss 双人投影安全框、猎犬 `<0.85m` 穿身防 180° 暴转、实墙 0 盲锁+柱子宽限+切靶防连跳及 1,000 帧 0 GC/既有门禁零回归；④ **明确 `CameraPoseSnapshot`（`PM #4`）11 个零 GC 标量遥测字段**与 4 行 SWOT。严守纯 `.md` 0 源码改动/0 版本号修改/0 触碰中台与同轮 Dev/0 自行 Git，已带 `--no-wake` 原子投递 `R-GW-20261214-014-QA`。

### [DONE] T-GW-20261215-004 | 决策#70 Phase M5：FeiTuGameWorld v0.3.0.0 零拷贝切仓 + FTEngine v0.5.3.0 全家桶独立实机终验签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:40
- **completed_at**: 2026-12-15 15:47
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-15_决策70_v0.3.0.0_零拷贝与FTEngine3独立终验签发.md`
- **detail**: 请对已通过 PM 初验的 FeiTuGameWorld v0.3.0.0 执行 6 项硬门禁独立实机终验（详阅 ticket_file）：① R1 三层零拷贝硬验（vendor/FTEngine & vendor/FTCommonTools 软归档 .trash/、0 真实 vendor 导入、npm test 94/94 PASS [注意用 npm test 挂载 FtWorkspaceLoader]、gate --check-legacy-shims --forbid-vendor-copy 0 违规、build-release.mjs + ReleaseBundleAuditor editor===0 B 且静态服实机打开离线包 0 报错、tools/anim-blend-editor.html 0 报错、startGame.bat 纯 CRLF）；② R2 FT_PBR 真上屏（94 mats, <=16 slots, 进 B01 interiorFloor>=0.24）与 r.PbrMode standard 黄条警示往返；③ R4 cam.DebugSphere 1 门口/栏杆防穿面与 Dither 实拍 + ?ftEditor=1 工作台与默认 mountFtDevToolsDefault 抽屉无塌缩；④ R6/R8 FT Statistics 全项真采 0 '--'、stat anim GPU VAT>=20 / CPU Skin===0 / RigidProc>=11 / OK；⑤ 双模式×双视口 4 轮 smoke 显存 +0/+0，特别补拍【商资版 390×844 竖屏】与 --no-commercial 1280×800 并逐张 read_file 目检（留存 >=6 图至 tmp/qa-v0300-r1/）；⑥ 核验 Dev 汇报的 3 项中台引擎缺陷（FtPbrMaterialAdapter.js:172 / FtStatisticsOverlay.js:312 / mountFtDevToolsDefault.js:121）临时兜底无副作用。严禁改源码/严禁触碰中台/严禁自行 Git，落盘 SimpleFileBrain/QA/自玩终验报告-v0300-r1.md 并投递回执至 inbox-PM_Ops_FeiTuGameWorld.md！
- **reply**: 已完工自评（`91/100` 按 85 分反通胀基准，独立工单置 `[REVIEWING]`）· **裁决：⏸ HOLD（暂缓放行 · 核心架构与 R2/R6/R8 全部 PASS，实机穿透盲区实锤 2 项本仓可 5 分钟根治的 P1：`SP-32` 键盘 `F1` 双重监听失效 + `SP-33` 离线包本地静态服 `HTTP 404`，建议极速热修后 R2 同位清零发布 `v0.3.0.0`）**。① 门禁 #1/#2/#4/#5/#6 核心全绿：`vendor/FTEngine` & `vendor/FTCommonTools` 软归档 `.trash/`（0 物理删除）、`0` 真实 vendor 导入、`../FTEngine` & `../FTCommonTools` 0 脏、`npm test` **`94/94 PASS`（2582.3ms）**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（842 文件）/ 0 旧薄壳（37 文件）**、`build-release.mjs` + `ReleaseBundleAuditor` PASS（313 文件 / `editor/ === 0 B`）、`tools/anim-blend-editor.html` 0 错、`startGame.bat` 933B 无 BOM 纯 CRLF（`v0.3.0.0`）；② `FT_PBR` 真上屏（`94 mats`, `15/16 slots (OK)`, B01 `interiorFloor=0.26` 明亮通透、`r.PbrMode standard` 琥珀黄条警示与 `ft_pbr` 往返 PASS）、`cam.DebugSphere 1` 蓝青球体线框防穿面、`?ftEditor=1` 工作台 `732×730` 无塌缩、`FT Statistics` 全项真采严格 **`0` 处 `'--'`**、`stat anim` **`20 / 0 / 11 OK`**（71 骨机甲 `float32`）、双模式×双视口 4 轮 `smoke` 显存严格 **`+0/+0`**，9 张高清实拍（`tmp/qa-v0300-r1/`，含补拍商资 `390×844` 竖屏与 `--no-commercial 1280×800`）100% `read_file` 目检；③ 实锤 2 项本仓 P1 阻断：`[P1] SP-32`（`src/main.js:504-513` 与 `mountFtDevToolsDefault.js:136-142` 双重监听 `F1` 致键盘按 `F1` 同帧 `false→true→false` 失效，仅点胶囊可开 `326×395` 抽屉）与 `[P1] SP-33`（纯静态服打开离线包 `tmp/qa-dist-web-v0300` 仍触发 1 条 `HTTP 404` `GET /src/editor/FeiTuEditorHost.ft-editor.dev.js`）；④ 100% 源码复核确认 Dev 汇报的 3 项中台引擎缺陷（`FtPbrMaterialAdapter.js:172` / `FtStatisticsOverlay.js:312-319` / `mountFtDevToolsDefault.js:121-130`）且兜底 0 副作用。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r1.md`，0 改码/0 触碰中台/0 残留进程/0 自行 Git，已原子投递 `R-GW-20261215-004`。

### [DONE] T-GW-20261215-006 | v0.3.0.0 极速 R2 同位复测清零签发（销号 SP-32 F1 往返与 SP-33 离线包 0-404）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:58
- **completed_at**: 2026-12-15 16:00
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-15_决策70_v0.3.0.0_R2同位清零签发.md`
- **detail**: Dev 已完成 T-GW-20261215-005 热修（95/95 PASS，PM 初评 90/100）。请执极速 R2 同位复测销号（详阅 ticket_file）：① SP-32：PC 1280×800 默认商资态真键盘 CDP 派发 F1 往返验证 false->true->false（拍图）+ ?ftEditor=1 完整工作台 F1 零退化；② SP-33：重跑 build-release.mjs --out tmp/qa-dist-web-v0300-r2 + ReleaseBundleAuditor PASS(editor===0 B) + 纯静态本地服(127.0.0.1)打开离线包并按 F1 验证 __FT_RELEASE_BUNDLE__===true 且 0 ConsoleErr / 0 PageErr / 0 HTTP>=400（严格 0 条 editor 404，拍图）；③ 复跑 npm test（95/95 PASS）+ gate --check-legacy-shims --forbid-vendor-copy（0 违规）+ 核验 FeiTuEditorHost.ft-editor.dev.js:3 注释已更新。严禁改源码/触碰中台/自行 Git，落盘 SimpleFileBrain/QA/自玩终验报告-v0300-r2.md 并投递回执至 inbox-PM_Ops_FeiTuGameWorld.md！
- **reply**: **6/6 硬门禁全绿清零 PASS ✅（`SP-32` & `SP-33` 2/2 铁证销号 · `0 P0 / 0 P1` · 准予单口提交推送发布 `FeiTuGameWorld v0.3.0.0` · 自评 `90/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① **`SP-32` 销号**：PC `1280×800` 默认商资态真实 CDP `Input.dispatchKeyEvent('F1')` 实测 `drawerOpen: false → true(326×395 清晰展开，图01) → false(完整收起，图02)`，`?ftEditor=1` 完整工作台真键盘 `F1` 往返 `true(732×730) → false → true(732×730)` 零退化，全程 0 ConsoleErr/PageErr/HTTP>=400；② **`SP-33` 销号**：重跑 `build-release.mjs --out tmp/qa-dist-web-v0300-r2`（313 文件 / 5.52 MB）+ `ReleaseBundleAuditor` **PASS（131 处引用全解析，`editor/ === 0 B`）**，纯静态 `127.0.0.1` 实机打开离线包并派发 `F1`（图 `03`）实测 **`window.__FT_RELEASE_BUNDLE__ === true`**、`version === '0.3.0.0'`、`devEditorMounted === false`、`DC 80`、`FT_PBR 91 mats`、**`editorRequestCount === 0`**、**`virtualMountRequestCount === 0`**、**`ConsoleErr=0 / PageErr=0 / HTTP>=400=0`**；③ **全量门禁复跑与注释核验**：`npm test` **`95/95 PASS`（4668.8ms）**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（842 文件）/ 0 旧薄壳（37 文件）**、`FeiTuEditorHost.ft-editor.dev.js:3` 已更新为 `@ft/engine/editor/*`、`../FTEngine` & `../FTCommonTools` 均为 `0` 脏、3/3 同位高清图（`tmp/qa-v0300-r2/`）逐张 `read_file` 目检 PASS、0 改码/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r2.md`，已原子投递 `R-GW-20261215-006` 放行发布 `v0.3.0.0`！

### [DONE] T-GW-20261215-007 | 决策#73：FeiTuGameWorld v0.3.1.0 钢骨村 10 分钟真 MVP 魂系箱庭 + FTEngine v0.5.5.0 全链路实玩独立终验签发
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 18:52
- **completed_at**: 2026-12-15 19:01
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-15_决策73_v0.3.1.0_10分钟真MVP箱庭独立实玩终验.md`
- **detail**: Dev 已完成 T-GW-20261215-006（FeiTuGameWorld v0.3.1.0，npm test 99/99 PASS，PM 初评 91/100）。请执 3 大硬门禁全链路实玩终验（详阅 ticket_file）：① 10 分钟真 MVP 全动线一镜到底通刷（东门锁门+按 M 锁定机甲防提前解锁与文案检查→B05 撬棍/药瓶→B04 护腕+伏击变异鼠 #1【重点评估旧蟑螂同屋是否影响体验】→B02 改造砍刀+SHORTCUT_EAST_GATE 单向捷径→B03 伏击鼠 #2→B01 1024 面水密 v3 周村长 27 字对话与季墨/苏禾贴图→20×20×5.8m 宽阔地下室 4 柱真 3D 28 骨巨鼠 Boss 5 招/撞柱眩晕/Tab 切胸头锁点/75 处决/防穿墙→取钥匙开东门远眺 719 剪影与 16 字收尾）；② FTEngine v0.5.5.0 全装拆垫片验真（FT Statistics 0 '--'、真键盘 F1 往返、6 层防撞键栈、0ms 轻攻转蓄力、GPU VAT 23/0/11 OK）；③ npm test 99/99 + gate --forbid-vendor-copy 0 违规 + build-release 与 ReleaseDevAndDocsAuditor（editor/docs/*.md/UnityStatsProfilerPanel === 0 B 且纯静态服 0-404）+ 双模式×双视口 4 轮 smoke 显存 +0/+0（含 --no-commercial 巨鼠回退 0 404）+ 给出 FTEngine v0.5.5.0 [BATTLE_TESTED] 独立意见。留存 >=7 图至 tmp/qa-v0310-r1/ 逐张目检，落盘 SimpleFileBrain/QA/自玩终验报告-v0310-r1.md 并投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁改源码/触碰中台/自行 Git）！
- **reply**: 已完工自评（`92/100` 按 85 分基准，独立工单置 `[REVIEWING]`）· **裁决：⏸ HOLD（暂缓发布 `v0.3.1.0`，建议 5 分钟极速热修 3 项本仓体验 P1 `SP-35/36/37` 后 R2 同位清零发版；✅ 支持 `FTEngine v0.5.5.0` 有条件晋升 `[BATTLE_TESTED]`！）**。① 门禁 #2 & #3 全部全绿 PASS：`npm test` **`99/99 PASS`（4663.2ms）**、`gate --forbid-vendor-copy` **0 违规（475 文件）/ 0 旧薄壳（41 文件）**、`build-release` + `ReleaseBundleAuditor` PASS（335 文件，`editor/docs/*.md/UnityStatsProfilerPanel === 0 B`，纯静态 `127.0.0.1` + 真 `F1` 实测 `__FT_RELEASE_BUNDLE__===true` & `0-404`）、双模式×双视口 4 轮 `smoke` 显存严格 **`<= +0/+0`**（商资 `-6/-1` & `--no-commercial` `+0/+0`，无商资地下室巨鼠优雅回退 `0-404`）、`startGame.bat` 933B 纯 CRLF (`v0.3.1.0`)、`../FTEngine` & `../FTCommonTools` 0 脏；Phase M5 两处临时垫片彻底拆除、`FT Statistics` 0 `'--'`、`GPU VAT 23/0/11 OK`、真键盘 `F1` 往返 `false→true→false`、`PlayerInputComponent` 6 层栈 `collisionCount=0`、`LayeredActionCombatComponent` 实测 `0ms LightAttack1 → HeavyChargeLoop → HeavyChargeRelease` (`extraTexSlots=0`)；② 10 分钟真 MVP 全链路跑穿（东门锁门→B05 撬棍/药瓶 `[R]` `50→95`→B04 护腕/鼠 #1→B02 砍刀/`1/2` 切武/单向捷径→B03 鼠 #2→B01 1024 面 v3 周村长/季墨/苏禾→20m 地下室 28 骨巨鼠 `Tab` 切 `lock_chest↔lock_head`/撞柱眩晕 `1` 次/75 处决/掉钥匙→开东门远眺 719 与 16 字字幕），8 张高清图（`tmp/qa-v0310-r1/`）100% `read_file` 目检；③ 实锤 3 项本仓 5 分钟可根治的体验 P1：**`SP-35`**（B04 诊所原有 4 只旧辐射蟑螂未清退致与伏击鼠 #1 共 5 怪同屋混战）、**`SP-36`**（开东门后 `ApocalypseHudController.js:390-391` 误把右下角文案切为 `形态：废土徒步（按 M 切换东风-07）`，但按 `M` 仍被锁死）、**`SP-37`**（下梯进入地下室落点 `(50,-6,63.5)` 瞬间北侧铁梯粗黑双轨横挡屏幕正中 60% 视野）；另复核确认中台防呆项 `FtPbrMaterialAdapter.js:177` 排除 `ft_ign_dither` 记入 `v0.5.5.1`。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r1.md`，0 改码/0 触碰中台/0 残留进程/0 自行 Git，已原子投递 `R-GW-20261215-007`。

### [DONE] T-GW-20261215-009 | 决策#73：FeiTuGameWorld v0.3.1.0 极速 R2 同位清零签发（销号 SP-35 / SP-36 / SP-37 / SP-38）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 19:14
- **completed_at**: 2026-12-15 19:19
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-15_决策73_v0.3.1.0_R2同位清零签发.md`
- **detail**: Dev 已完成 T-GW-20261215-008 热修（100/100 PASS，PM 初评 92/100）。请执 2 分钟极速 R2 同位 3 图销号（详阅 ticket_file）：① SP-35：souls_10min 进 B04 诊所核验 roachCount===0 仅余 ambush_rat_b04 1v1 舞台（拍图）；② SP-37：触发进地下室后不额外前移直接拍第 1 帧(z≈65.8)，核验零铁梯挡屏直面 3.77m 巨鼠 Boss；③ SP-36 & SP-38：核验初始徒手隐藏双械/拾刀挂出 + 开东门远眺 719 右下角固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」（拍图）；④ 复跑 npm test（100/100 PASS）+ gate --check-legacy-shims --forbid-vendor-copy（0 违规）+ build-release/ReleaseBundleAuditor PASS。逐张目检 tmp/qa-v0310-r2/ 3 图后落盘 SimpleFileBrain/QA/自玩终验报告-v0310-r2.md 并投递放行回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁改源码/触碰中台/自行 Git）！
- **reply**: **3/3 大硬门禁全绿清零 PASS ✅（`SP-35 / SP-36 / SP-37 / SP-38` 4/4 铁证销号 · `0 P0 / 0 P1` · 准予单口提交推送发布 `FeiTuGameWorld v0.3.1.0` + 支持 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]` · 自评 `91/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① **`SP-35` 销号**：默认 `souls_10min` 进 B04 诊所实测 **`b04RoachCount === 0`**（仅余 `ambush_rat_b04` 1v1 伏击舞台，`RigidProc` 降至 `7`，图 `02`）；② **`SP-37` 销号**：经 `(52.8,58.6)` 周村长精确 27 字对话解锁并沿 B01 铁梯进入地下室，**不额外前移直接拍第 1 帧（`exactLandingPos={50,-6,65.8}`，图 `03`）**：视野 100% 通透零铁梯挡屏直面 4 柱宽阔地下室、天窗冷光束与 3.77m 28 骨巨鼠 Boss（`DC 92`、`15/16 (OK)`）；③ **`SP-36` & `SP-38` 销号**：苏醒徒手态（图 `01`）双手 100% 空手隐藏双械、拾 B05 撬棍（图 `02`）与 B02 弹簧钢砍刀（图 `03`/`04` 带刀光）显式挂出；开东门远眺 719 结局（图 `04`，`eastGateOpened=true, ending719Triggered=true`）右下角全程锁定显示 **`形态：纯人类单兵（机甲赴 719 基地获取）`**，绝无 `按 M 切换东风-07`；④ **全量门禁复跑**：`npm test` **`100/100 PASS`（4308.4ms）**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（475 文件）/ 0 旧薄壳（41 文件）**、`build-release --out tmp/qa-dist-web-v0310-r2` + `ReleaseBundleAuditor` **PASS（335 文件 / 138 引用 / `editor/docs/*.md/UnityStatsProfilerPanel === 0 B`）**、`../FTEngine` & `../FTCommonTools` 0 脏、4/4 同位高清图（`tmp/qa-v0310-r2/`）逐张 `read_file` 目检 PASS、0 报错/0 改码/0 残留进程/0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r2.md`，已原子投递 `R-GW-20261215-009` 放行发布 `v0.3.1.0`！

### [DONE] T-GW-20261216-004 | 决策#77 Wave 3：FeiTuGameWorld v0.3.2.0 三视口真机独立终验签发（废土科幻单主钮触屏 + v1.2 键位 + 自动防御/跳跃/草丛潜行）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 19:24
- **completed_at**: 2026-12-16 19:30
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-16_决策77_v0.3.2.0_三视口触屏与v12输入独立终验.md`
- **detail**: Dev 已完成 T-GW-20261216-002（FeiTuGameWorld v0.3.2.0，npm test 104/104 PASS，PM 初评 91/100）。请执 3 大硬门禁独立三视口真机终验（详阅 ticket_file）：① 三视口废土科幻触屏 UI 与零误弹/隐让（PC 1280×800 默认 0 误弹且旧 6 钮 0 残留；390×844 ?touchSim=1 单主钮+STIM+EVADE+右缘 3 键 0px 溢出且 OPTICS_SCOPE/UI_MODAL 100% 自动隐让；768×1024 ?touchSim=1 Pad 强制双手 0px 溢出【PM 重点量测顶部罗盘左缘与左上任务卡底缘重叠像素值并定级】；实测 input.TouchOverlay/AutoGuard/AutoJump 3 条 UE 指令）；② v1.2 键位（Z/C & ←/→ 切武不串移动、R/STIM <0.35s 弹起喝药/>=0.35s 切药）+ TouchContextIntentResolver 4 级 smartContextAction 与巨鼠 Boss 5 招可防/不可防白名单 + EnvironmentMobilityAssist 自动跳跃/草丛 0.30x 潜行 + 10 分钟 MVP 零回归；③ npm test 104/104 + gate --forbid-vendor-copy 0 违规 + build-release 与 ReleaseBundleAuditor（editor/docs/*.md===0 B 且纯静态 127.0.0.1 0-404）+ 双模式×双视口 4 轮 smoke 显存 <=+0/+0 + 给出 FTEngine v0.5.7.0 + FTCommonTools v0.1.5.0 晋升 [BATTLE_TESTED] 独立结论。留存 >=6 图至 tmp/qa-v0320-r1/ 逐张目检，落盘 SimpleFileBrain/QA/自玩终验报告-v0320-r1.md 并投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁改源码/触碰中台/自行 Git）！
- **reply**: 已完工自评（`92/100` 按 85 分基准，独立工单置 `[REVIEWING]`）· **裁决：⏸ HOLD（暂缓发布 `v0.3.2.0` · 仅 2 项本仓纯 `style.css` 排版 P1 `SP-41 / SP-42`，建议 3 分钟热修后 R2 极速 2 图清零发版；✅ 100% 支持 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 正式晋升 `[BATTLE_TESTED]`！）**。① 门禁 #2 & #3 全部全绿 PASS：`npm test` **`104/104 PASS`（4539.0ms）**、`gate --forbid-vendor-copy` **0 违规（500 文件）/ 0 旧薄壳（43 文件）**、`LEGACY_6BTN_HITS=0`、`build-release` + `ReleaseBundleAuditor` PASS（342 文件，`editor/docs/*.md/UnityStatsProfilerPanel===0 B`，纯静态 `127.0.0.1` + 真 `F1` 实测 `__FT_RELEASE_BUNDLE__===true` & `0-404`）、双模式×双视口 4 轮 `smoke` 显存严格 **`+0/+0`**、`startGame.bat` 933B 纯 CRLF (`v0.3.2.0`)、`../FTEngine` & `../FTCommonTools` 0 脏；PC `1280×800` 默认 0 触屏误弹、`390×844 ?touchSim=1` 废土科幻单主钮+`STIM`+`EVADE`+右缘 3 键 0 溢出且 `OPTICS_SCOPE`/`UI_MODAL` 100% 自动隐让、3 条 UE `input.*` 指令全通、`v1.2` 方向键切武不串移动、巨鼠 Boss 5 招白名单与自动跳/草丛潜行契约全过、10 分钟 MVP（下梯第 1 帧 `z=65.8` + 周村长 + 纯人类文案）零回归；② 6 张高清图（`tmp/qa-v0320-r1/`）100% `read_file` 目检实锤 2 项本仓纯 CSS 叠压 P1：**`SP-41`**（Pad `768×1024` 顶部罗盘 `l=194,t=188` 与左上任务卡 `r=264,b=204.8` 真实重叠 **`70.0×16.8px`**、侵入目标文字框 `56.0×6.8px`）与 **`SP-42`**（宽屏 `1280×800` 触屏态下 `STIM`+单主钮正面压死右下状态卡且底缘 `EVADE` 压住 Boss 血条底沿）；③ 独立结论：**✅ 100% 支持 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 正式晋升 `[BATTLE_TESTED]`**（0 引擎/工具 P0/P1 缺陷）。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r1.md`，0 改码/0 触碰中台/0 残留进程/0 自行 Git，已原子投递 `R-GW-20261216-004`。

### [DONE] T-GW-20261216-006 | 决策#77 Wave 3：FeiTuGameWorld v0.3.2.0 极速 R2 同位清零签发（销号 SP-41 / SP-42 + 放行发布）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: QA_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 19:38
- **completed_at**: 2026-12-16 19:42
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-16_决策77_v0.3.2.0_R2同位清零签发.md`
- **detail**: Dev 已完成 T-GW-20261216-005 纯 CSS 极速热修（npm test 105/105 PASS、gate 500 文件 0 违规，PM 初评 92/100）。请执 1~2 分钟极速 R2 同位 2~3 图清零签发（详阅 ticket_file）：① SP-41 销号：768×1024 ?touchSim=1 同位实拍+DOM 量测确认罗盘顶沿低于任务卡底沿 >=8px、全部重叠面积 === 0 px²；② SP-42 销号：1280×800 触屏激活态+地下室巨鼠 Boss 血条（含默认 ft-devtools-active 与 ?editor=0 两种状态）同位实拍+DOM 量测确认 .economy-panel / .mobile-utility-strip / .boss-panel 与 STIM / 单主钮 / FT Statistics / EVADE 全部重叠面积 === 0 px²，且 PC 默认态与 390×844 零回归；③ 复跑 npm test（105/105）+ gate --check-legacy-shims --forbid-vendor-copy（0 违规）+ build-release/ReleaseBundleAuditor PASS，逐张目检 tmp/qa-v0320-r2/ 后落盘 SimpleFileBrain/QA/自玩终验报告-v0320-r2.md（0 盘符）并投递放行回执 R-GW-20261216-006 至 inbox-PM_Ops_FeiTuGameWorld.md（严禁改源码/触碰中台/自行 Git）！
- **reply**: **3/3 大硬门禁全绿清零 PASS ✅（`SP-41 / SP-42` 2/2 铁证销号 · `0 P0 / 0 P1` · 准予单口提交推送发布 `FeiTuGameWorld v0.3.2.0` + 确认支持 `FTEngine v0.5.7.0` & `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]` · 自评 `91/100` 按 85 分基准，独立工单置 `[REVIEWING]`）**：① **`SP-41` 销号**：Pad `768×1024 ?touchSim=1` 同位实拍（图 `01`）+ DOM 量测确认 `#hud-objective-compass` 低于 `#hud-prologue-tracker` **`+9.2px >= 8px`**，全对偶重叠面积严格 **`=== 0 px²`**，`overflowPx === 0`；② **`SP-42` 销号**：宽屏 `1280×800 ?touchSim=1` 进入 B01 地下室巨鼠 Boss 战（含默认 `body.ft-devtools-active=true` 图 `02` 与 `?editor=0` 图 `03` 双态）确认 `.economy-panel` 彻底避让 `FT Statistics`/右缘 3 键/`STIM`/单主钮，`.boss-panel` 高于 `EVADE` **`+32.0px >= 10px`**，全对偶重叠面积严格 **`=== 0 px²`**，`overflowPx === 0`；且 PC `1280×800` 默认（`touchVisible=false`）与 `390×844 ?touchSim=1`（`compassGap=+6px, maxOverlap=0`）零回归；③ **自动化门禁复跑**：`npm test` **`105/105 PASS`（5023.1ms）**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（500 文件）/ 0 旧薄壳（43 文件）**、`build-release --out tmp/qa-dist-web-v0320-r2` + `ReleaseBundleAuditor` PASS（342 文件 / 141 引用 / `editor/docs/*.md/UnityStatsProfilerPanel === 0 B`）、`../FTEngine` & `../FTCommonTools` 0 脏、3/3 同位高清图（`tmp/qa-v0320-r2/`）逐张 `read_file` 目检 PASS、0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / 0 改码 / 0 残留进程 / 0 自行 Git。报告落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r2.md`（0 盘符），已原子投递 `R-GW-20261216-006` 放行发布 `v0.3.2.0`！
