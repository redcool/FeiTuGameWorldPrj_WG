# 收件箱 — 废土中的正义·研发（`Dev_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

### [DONE] T-GW-20261208-001 | [P0·决策#29 Phase 2·已放行] v0.2.1.0 魂系相机/角色控制器与九项实机体验根治（零眩晕滚轮防穿墙/修腿部武器NPC/防滑步翻滚+爬梯+下落/去室内闪烁且不降亮度）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 15:58
- **completed_at**: 2026-12-08 18:38
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.1.0魂系相机与角色控制器及九项实机体验根治.md`
- **reply**: ✅ 已完工并自检通过（`v0.2.1.0`，0 自行 Git，已向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `[PENDING] R-GW-20261208-001`）：同步 `FTEngine v0.0.1.7`（21 文件），完整落地全部 9 项体验根治（零眩晕直随+滚轮 `[2.4~11.5m]`+墙柱 1 帧即时防穿墙；主角同源 LOD0 + `souls-action-pack` 13 组零膝扭动作 + `DoubleSide` + 武器 `<0.5mm` 入掌 + 背部垂坠红披风；NPC 全员 LOD0 双面 + `HumanoidAnimationClipPlayer` 真实待机 + `groundObjectToFloorY` 贴地 + 去蓝警服；`RollVelocityCurve` 防滑步 + 篝火碰撞体 + 爬梯正倒/定帧 + 重力 `FALL/LAND`；室内单体柱零 Z-fighting + 进屋恒定亮度 `1.45/0.88`）并吸收全部 QA P0 阻断止血（出生点安全 2s 满血、修复 `candidate.preview` 望远镜死锁、断桥/爆桶贴地、竖屏望远镜防重压）。验证：`node --check` 49/49、`node --test` 33/33 PASS、`gate` 0 违规（149 文件）、双模式×双视口无头冒烟全 PASS（`+0/+0` 显存、0 报错）、8 张实机截图存 `tmp/v0210-selfcheck/` 逐张目检通过、0 残留进程。

### [DONE] T-GW-20261208-007 | [P0·决策#33派修] v0.2.1.1 自玩挑毛病全量消杀：清零 2 P0 + 10 高体感 P1（SP-01~SP-12）并补齐回归单测
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 23:20
- **completed_at**: 2026-12-08 23:34
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.1.1自玩挑毛病P0与高体感P1全量消杀.md`
- **reply**: ✅ 已完工并全量自检通过（`v0.2.1.1`，目标者自评 `94/100`，工单已置 `[REVIEWING]` 并通过 `post-receipt.mjs` 投递 `R-GW-20261208-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 自行 Git）：一次性清零全部 2 项 P0（`SP-01` 隔墙视线阻断、`SP-02` 390×844 浮动摇杆+5 键 SVG 触控簇+可点按交互提示+30px 单行任务胶囊）与 10 项高体感 P1（`SP-03` 室内 1.2m 保底防隐身、`SP-04` B03 蟑螂入道+探测犬远离王大爷、`SP-05` 东门去穿模+南北实体隔离翼墙、`SP-06` B05 外墙提亮+铁梯北移 6m 避斜坡、`SP-07` B02 镂空龙门/工业车床台+B03 三层钢架、`SP-08` 全池化拉伸火花+斜角渐变刀光+柔边冲击波、`SP-09` 开镜隐藏奖卡+深底字幕、`SP-10` 5× 远景 3 人剪影+张远去蒙面特警、`SP-11` 曲面贴肩红披风+翻滚收束、`SP-12` 林烈碑解锁后清提示与 7/7 封口）。验证：`node --check` 33/33、`node --test` 39/39 PASS、`gate` 0 违规（184 文件）、正常/`--no-commercial` 双模式×双视口无头冒烟全绿（DC 88/80 & 97/90，显存 +0/+0，0px 溢出，0 报错）、12 张对照截图落盘 `tmp/v0211-selfcheck/` 逐张目检通过。
