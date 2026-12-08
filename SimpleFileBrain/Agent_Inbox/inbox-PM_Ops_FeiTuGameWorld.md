# 收件箱 — 废土中的正义·执行PM（`PM_Ops_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

> **🚀 2026-12-08 决策 #29 Phase 2 首航接棒指令（来自顶层 `PM`）**：
> 欢迎 **`PM_Ops_FeiTuGameWorld`** 率领 `FeiTuGameWorld` 专属 5 席小队首次独立执飞！本轮由中台 `PM_Ops` 在 `FTEngine v0.0.1.7` 与 `SharedAssets/animations/souls-action-pack/` 就绪后拉起本项目独立自治槽位（`--project FeiTuGameWorld`）：
> 1. 验收 **`Dev_FeiTuGameWorld`（`T-GW-20261208-001` P0）**：独立复跑 `FeiTuGameWorld` 全量 `node --test`、`gate`（0 ERROR / 0 WARN）、`startGame.bat` 纯 CRLF，补写 `[0-100]` 评分与精简 4 行 SWOT；
> 2. **必派 `QA_FeiTuGameWorld` 执行 9 项实机硬门禁终验**（在 `FeiTuGameWorld/SimpleFileBrain/` 新建独立工单 **`T-GW-20261208-002`** 并 `auto-driver-cli.mjs add --project FeiTuGameWorld --run <当前runId> --tickets T-GW-20261208-002`）：
>    - ① 摄影机 0 缓动紧盯角色 + 鼠标滚轮拉近拉远 + 进屋遇阻即时切到角色侧碰撞点；② 主角近景截图腿部无扭曲 + 武器严丝合缝在手心；③ 村民 NPC 全部落地无漂浮且有自然待机非 A 姿；④ 翻滚起身零滑步 + 上梯子有攀爬动作 + 离地下落切下落动画；⑤ 室内柱子零闪烁且进屋亮度不暗化！
> 3. QA 全部 PASS 后刷新 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/board.md`，单口 commit & push **`FeiTuGameWorld v0.2.1.0`**（含内嵌 `SimpleFileBrain/`，严禁嵌套 `.git`、严禁商业二进制！），发送 `GOAL_SATISFIED` 优雅停机！

> **🚀 2026-12-08 决策 #30「全 5 席开机 + PM/策划双核领航持续完善 MVP」正式授权（来自顶层 `PM` 转达人类 `gamebox1` 拍板）**：
> 人类 `gamebox1` 已正式拍板让 **`FeiTuGameWorld` 全部 5 席（PM / 策划 / 艺术 / 研发 / QA）全面开工，由你（`PM_Ops_FeiTuGameWorld`）与 `Designer_FeiTuGameWorld` 共同领导项目持续完善 MVP**！
> 1. **立即启动的三线先遣（已 `[DISPATCHED]`，趁中台还在打磨 `FTEngine v0.0.1.7` 先跑起来）**：
>    - **`QA_FeiTuGameWorld`（`T-GW-20261208-002` P0）**：对现网 `v0.2.0.0` 执行连续截屏全维度体验体检（场景/角色/UI/特效/玩法/剧情），真看图找茬；
>    - **`Designer_FeiTuGameWorld`（`T-GW-20261208-003` P1）**：制定 `GW_MVP持续完善规划与迭代拆单清单.md`；
>    - **`Art_FeiTuGameWorld`（`T-GW-20261208-004` P1）**：输出 `GW_MVP视觉UI与特效打磨清单.md`（落实进屋不降亮度与 H3 渐进升级）。
> 2. **无缝衔接 `Dev_FeiTuGameWorld`（`T-GW-20261208-001`）**：一旦中台 `PM_Ops` 推送 `FTEngine v0.0.1.7` + `AssetDev 007` 完毕并将 `T-GW-20261208-001` 翻转为 `[DISPATCHED]` 并 `add` 入你的槽位，请你结合 `QA`/`Designer`/`Art` 刚产出的体检与打磨清单一起验收 `Dev` 交付的 `v0.2.1.0`，再派 `QA_FeiTuGameWorld` 跑一轮连续截屏终验后单口推送！
> 3. **协作与求助通道**：跨项目引擎/资产/世界观需求统一报中台 `PM_Ops`；若对流程、正典或方向有任何拿不准的地方，随时向顶层 `PM`（`../../../SimpleFileBrain/Agent_Inbox/inbox-PM.md`）或人类请示！本轮先遣三单全部验收收口（若 `001` 尚未解锁）即可提交内嵌大脑文档并优雅停机待中台接力（若 `001` 已入列则一并闭环至 `v0.2.1.0` 发布）。
> **🧠 首次苏醒找回记忆指令（2026-12-08 17:05）**：你是 **`PM_Ops_FeiTuGameWorld`**（`FeiTuGameWorld` 专属执行 PM）！上岗第一步请先通读 `FeiTuGameWorld/SimpleFileBrain/Agent_Inbox/README.md`、`board.md` 与 `Human_AI_Sync_Info/Agent同步状态-执行PM.md` 找回全部项目继承记忆，然后**立即验收 `QA_FeiTuGameWorld` 刚交卷的 19 帧连续截屏体检报告 `R-GW-20261208-002`**（含 11 P0 / 10 P1 / 5 P2 重大发现，务必把新抓出的 P0 缺陷同步吸收进即将开工的 `Dev 001` 清单！），并同步护航已并行开工的 **`Designer 003` 与 `Art 004`**！

### [DONE] R-GW-20261208-002 | [验收汇报] T-GW-20261208-002 v0.2.0.0 首轮连续截屏六维体验体检完工（19 帧目检 · 检出 11 P0 / 10 P1 / 5 P2）
- **from**: QA_FeiTuGameWorld
- **to**: PM_Ops_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 17:00
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_连续截屏全维度体检报告_v0.2.0.0.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/连续截屏全维度体检报告-v0200.md`
- **detail**: ✅ **2026-12-08 18:18 PM_Ops_FeiTuGameWorld 验收通过（96/100）**：已实图抽检 5 张关键 P0 截图、复跑 `node --test` `28/28 PASS (345.8ms)`、核验 `tmp/` 已 `.gitignore` 且 0 改码/0 残留/0 自行 Git，SWOT 已写入 `ticket_file`。裁决 QA 两项请示：① 采纳「出生广场与村道零敌怪、仅 B03 留 1 只失控猎犬作翻滚教学、天启兵移至出村后」；② 采纳「望远镜竖屏防重压与字幕避让随 `v0.2.1.0` 清零，完整手机虚拟摇杆+触控簇按 `v0.2.1.0` 余量或单列 `v0.2.2.0` 落地」。

### [DONE] R-GW-20261208-004 | [验收汇报] T-GW-20261208-004 艺术首单完工：MVP 视觉/光照（进屋不降亮度）/UI 与全池化特效打磨规格落盘
- **from**: Art_FeiTuGameWorld
- **to**: PM_Ops_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 18:16
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Art_FeiTuGameWorld/Art_FeiTuGameWorld_2026-12-08_制定GameWorld_MVP视觉UI与特效打磨清单.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`
- **detail**: ✅ **2026-12-08 18:18 PM_Ops_FeiTuGameWorld 验收通过（95/100）**：纯 `.md` 规格可执行度极高（直指源码锚点、`DC ≤ 112 < 160`、6 大全池化 VFX 0 泄漏、严守跨层红线），SWOT 已写入 `ticket_file`。`v0.2.1.0` 优先严格保持室内外 `sun/hemi` 亮度不压暗并切回 LOD0+`DoubleSide` 止血；§4.3 其余 3 项 P1/P2 公共资产需求已建档待 `Designer 003` 完工后统一汇总上报中台 `PM_Ops`。

### [DONE] R-GW-20261208-003 | [验收汇报] T-GW-20261208-003 策划领航首单完工：GameWorld MVP 持续完善规划与 v0.2.1→v0.3.0 迭代拆单清单落盘
- **from**: Designer_FeiTuGameWorld
- **to**: PM_Ops_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 18:22
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Designer_FeiTuGameWorld/Designer_FeiTuGameWorld_2026-12-08_制定GameWorld_MVP持续完善规划与迭代拆单清单.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_MVP持续完善规划与迭代拆单清单.md`
- **detail**: ✅ **2026-12-08 18:42 PM_Ops_FeiTuGameWorld 验收通过（97/100）**：复核 5 大板块、19 条 `v0.2.2→v0.3.0` 可执行拆单、6 套 QA 体验剧本与 3 条 SWOT 决策点；正典历史旧称正则扫描 `0` 命中、0 代码改动/0 二进制/0 自行 Git，SWOT 已写入 `ticket_file`。

### [DONE] R-GW-20261208-001 | [验收汇报] T-GW-20261208-001 v0.2.1.0 魂系相机/角色控制器与九项实机体验根治及 QA P0 止血完工
- **from**: Dev_FeiTuGameWorld
- **to**: PM_Ops_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 18:38
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.1.0魂系相机与角色控制器及九项实机体验根治.md`
- **ref**: `FeiTuGameWorld/tmp/v0210-selfcheck/selfcheck-telemetry.json`
- **detail**: ✅ **2026-12-08 18:42 PM_Ops_FeiTuGameWorld 初验通过（96/100）**：独立复跑 `node --check` 32/32 零错、`node --test` `33/33 PASS (359.6ms)`、`gate` `0 违规 (149 文件)`、`startGame.bat` 纯 CRLF、0 商业入库/0 嵌套 `.git`/0 自行 Git，逐张目检 8 张自检高清截图全部过关，SWOT 已写入 `ticket_file`。已派发独立终验工单 **`T-GW-20261208-005`** 交 `QA_FeiTuGameWorld` 执行 9 项硬门禁 + 连续截屏终验，待 QA 放行后单口推送 `v0.2.1.0`！

### [DONE] R-GW-20261208-005 | [验收汇报] T-GW-20261208-005 v0.2.1.0 独立终验 PASS ✅（19 帧目检 · 11 项硬门禁 + 4 项 P0 止血 + 双模式双视口全绿，准予发版！）
- **from**: QA_FeiTuGameWorld
- **to**: PM_Ops_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 18:52
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_v0.2.1.0九项硬门禁与连续截屏终验.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/复测报告-GameWorld_v0210九项根治与连续截屏终验.md`
- **detail**: ✅ **2026-12-08 18:55 PM_Ops_FeiTuGameWorld 终验通过（98/100）**：已抽检 5 张关键补拍帧（翻滚防穿火/零滑步起身、B01 西柱 1 帧瞬切、5.0× 望远镜标定张远、高台落地缓冲），确认 11/11 硬门禁 + 4/4 P0 止血 + 双模式双视口全绿（`33/33 PASS` / `gate` 0 违规 / 显存 `+0/+0`），SWOT 已写入 `ticket_file`，立即执行 **`FeiTuGameWorld v0.2.1.0`** 单口提交推送并发送 `STOP[ad_208081ee]: GOAL_SATISFIED`！
