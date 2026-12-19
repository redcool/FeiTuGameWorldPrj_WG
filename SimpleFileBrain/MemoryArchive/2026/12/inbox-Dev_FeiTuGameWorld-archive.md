# 历史收件箱归档 — inbox-Dev_FeiTuGameWorld（2026-12）

> 由 `dsh-remote` 48h 零删除滚存归档（按工单 ID 幂等去重）。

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

### [DONE] T-GW-20261208-009 | [P0·决策#34下轮MVP持续推进] v0.2.2.0 同步 FTEngine v0.0.1.9 + 接入 4 件新烟火气 Forma + 清剿 SP-13~SP-18 与首波玩法深化
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 23:56
- **completed_at**: 2026-12-09 00:10
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.2.0_MVP接入共享VFX与钢骨村4件烟火气Forma及清剿SP13至18.md`
- **reply**: ✅ 已完工并全量自检通过（`v0.2.2.0`，自评 `95/100`，工单已置 `[REVIEWING]` 并填写必填 `Next Plan`，已通过 `post-receipt.mjs` 投递 `R-GW-20261208-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 自行 Git）：同步 `FTEngine v0.0.1.9`（37 文件，含 `SharedVfxPool` 零泄漏挂载、`WastelandMechWeathering` 独立受击闪白与 `PrefabGpuDrivenBridge` 探针）；完整接入 4 件新烟火气 Forma 小件（车牌警戒锣/晒药架/烤饼炉/哨塔三脚架望远镜，含实体碰撞体、程序化回退与正典彩蛋补给交互）；全量清剿 `SP-13~SP-18`（三层动态篝火+余烬、17 风化石坟、青岩残楼立面+公路路缘石、无商资 NPC 双臂+背包修正、默认折叠调试抽屉+普通敌兵血条、钢骨村 0 过早漂移、5 栋建筑世界招牌+广场指路桩+HUD 实时方向指南针）并将 3 人剪影北移 2m。验证：`node --check` 34/34、`node --test` 43/43 PASS、`gate` 0 违规（193 文件）、双模式×双视口无头冒烟全绿（DC 97/86 & 105/96，显存 +0/+0，0px 溢出，0 报错，`startGame.bat` 纯 CRLF）、9 帧实机截图落盘 `tmp/v0220-selfcheck/` 逐张目检通过。

### [DONE] T-GW-20261209-002 | [P0·决策#34热修] v0.2.2.0 极速清零 3 项高体感 P1（SP-19~21）并顺带收口 SP-22/23
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 00:31
- **completed_at**: 2026-12-09 00:40
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.2.0热修SP19至23清零.md`
- **reply**: ✅ 已一次定点清零全部 3 项高体感 P1（`SP-19/20/21`）与 2 项 P2（`SP-22/23`）并通过全量门禁与 5 张同位实拍验证（自评 `97/100`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs` 投递 `R-GW-20261209-002` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 自行 Git）：① `SP-19` 手机 `390×844` 任务胶囊下移至 `86px`（与 `.vitals-panel` 底 `80px` 留白 `+6px`），下方指南针/横幅/字幕同步顺延，实测 0 重叠、0px 溢出；② `SP-20` HUD 按钮点击统一 `blur()` + 全局 `keydown` 防 `Space/Enter` 误触，CDP 实测点 `[调试 ▾]` 后按 `Space` 翻滚抽屉保持收起；③ `SP-21` 东废墟 3 人剪影与 `spot_zhangyuan_party` 同步北移至 `(168, 1.4, 38)`，实拍 B05 `z=26.0` 与 `z=29.2` 真 `5.0×` 望远镜均 100% 清晰无遮挡；④ `SP-22` 广场指路桩改背靠背双面 `FrontSide`（`±0.025m`、背面转 `PI`）+ 立柱止于牌底 + 左右留白，背面正向可读；⑤ `SP-23` 警戒锣字幕统一为「精力恢复 +25」。验证：`node --check` 34/34、`node --test` 44/44 PASS、`gate` 0 违规（193 文件）、双模式×双视口冒烟全绿（DC `98/87` & `106/97`，显存 `+0/+0`，`0px` 溢出，0 报错，`startGame.bat` 731B 纯 CRLF）、5 张同位图存 `tmp/v0220-hotfix-selfcheck/` 逐张目检通过。

### [DONE] T-GW-20261209-005 | [P0·决策#38] FeiTuGameWorld v0.2.3.0：接入 FTEditor 与 ai-kit 寻路/LOS + 根治人类 5 类实机反馈（武器手心/落地悬浮/东大门/B05怪与死后全白/张远3人与陈姐接应配置化剧情）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 12:52
- **completed_at**: 2026-12-09 13:22
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.3.0接入FTEditor与ai-kit寻路及根治5类实机反馈.md`
- **reply**: ✅ 已完工并全量自检通过（`v0.2.3.0`，自评 `96/100`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs` 投递 `R-GW-20261209-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 本仓残留进程 / 0 自行 Git）：① 同步 `FTEngine v0.0.1.14`（10 模块 63 文件含 `ft-editor`/`physics-kit`/`ai-kit`/`story-runtime`）与 `FTCommonTools v0.0.1.20`（13 模块含 `EditorSaveEndpoint`），`dev-server.mjs` 支持 `--enable-editor-save`、`?ftEditor=1` 按需挂载且正常 URL 0 请求 `ft-editor`、通过 `ReleaseBundleAuditor`；② 武器手心校准写入 `weapons.prefab.json`（右手 `[0.032,0.075,-0.015]/[180,0,0]`），告别手背反向；③ 裁切 `anim_land.glb` `[0.70,1.08]` 去除悬停峰值 + `LAND` 接地滞回防复入 `FALL`；④ 东大门居中归正 `rotationY=0, scaleZ=1.8` 写入 `steelbone_village.scene.json` 与翼墙严丝合缝且编辑器可直选调参；⑤ 接入 `physics-kit` 墙体 LOS 禁隔墙攻 + `ai-kit` 0.5m A* 绕门洞寻路，B05 怪校准为 `b05_watchtower_hound`（1002，双模式清晰四足非方块）且 MK-4 接入 `forma/mk4_wheeled_defender.glb`，`L_B05_AMMO` 改饱满 `SM_Prop_Crate_01` + 贴沿灯条 + 碰撞体，阵亡强制 `uHitFlash=0` 根治死后全白；⑥ 补齐东村口张远 3 人组（含干瘦男同伴帆布大包裹与婴儿襁褓交接）并落盘 `ch0_zhangyuan_arrival.story.json`（采纳 `WorldWriter` 精修短句与错峰 `bark`），接入 `StoryRunner` 实演陈姐绕 B05 北侧跑来接娃并领 3 人进 `B04` 诊所。验证：`node --check` 38/38、`node --test` 49/49 PASS、`gate` 0 违规（227 文件）、双模式×双视口冒烟全绿（DC `97/86` & `105/96`，显存 `+0/+0`，`0px` 溢出，0 报错，`startGame.bat` 848B 纯 CRLF）、9 张实机图存 `tmp/v0230-selfcheck/` 逐张目检通过。

### [DONE] T-GW-20261209-007 | [P0·决策#38热修] v0.2.3.0 极速清零 SP-24（P1 护送防叠模+B04终态4人散开不堵门）并顺带清零 SP-25/26
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 13:41
- **completed_at**: 2026-12-09 13:52
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.3.0热修SP24至26清零.md`
- **reply**: ✅ 已一次性清零 `SP-24`（P1）及 `SP-25 / SP-26`（P2）并通过全量门禁与 3 张同位实拍目检（自评 `98/100`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs` 投递 `R-GW-20261209-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 自行 Git）：① `SP-24` 在 `WastelandCombatSimulation.js` 新增护送 NPC 平滑软分离排斥（`>=0.94m` 经建筑墙体/门洞碰撞裁切防穿墙），升级 `ch0_zhangyuan_arrival.story.json` 与 `steelbone_village.scene.json` 纵向跟队间距（`+1.45 / +2.85 / +4.20m`）并新增 `step_settle_clinic_spots` 4 人专属 `B04` 室内锚点，实测全程最小中心距 `0.947m~1.151m`（`>=0.75m`）、B04 终态 4 人全部严格落位室内且两两最小间距 `2.00m`（`>=1.15m`）、`0` 人落入北门通道区（`x∈[30.6,33.4], z>=31.2`）；② `SP-25` 当 `zhangyuan_in_clinic=true` 后张远/干瘦男/短发女/陈姐交互标签动态切换为 `B04 诊所`（实拍 `[E] 对话 张远（独眼流民领队 · B04 诊所）`）；③ `SP-26` 提亮 `--no-commercial` B05 钢墙/军箱/四足猎犬基色并避开中央钢柱补设双路暖白顶灯，底层室内清晰可读。验证：`node --check` 38/38、新增 `TC-V0230-06` 后 `node --test` **50/50 PASS（423ms）**、`gate` 0 违规（227 文件）、`startGame.bat` 848B 纯 CRLF、0 商业追踪、3 张同位图存 `tmp/v0230-hotfix-selfcheck/` 逐张 `read_file` 目检通过。

### [DONE] T-GW-20261209-010 | [P0·决策#39] FeiTuGameWorld v0.2.4.0：深度打磨动作版特色钢骨村（四面围合边界/丰富村民生态/室内点睛头灯/空中微尘/强目标罗盘指引与NPC头顶名牌）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-09 14:18
- **completed_at**: 2026-12-09 14:38
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.4.0深度打磨动作版特色钢骨村与强化罗盘指引.md`
- **reply**: ✅ 已完工并全量自检通过（`v0.2.4.0`，自评 `97/100`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs` 投递 `R-GW-20261209-010` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 自行 Git）：① 同步 `FTEngine v0.0.1.15`（11 模块 67 文件，含 `world-overhead-ui`）与 `FTCommonTools v0.0.1.21`（13 模块）；② 四面 9 段 `PERIM_*` 围合边界完整入 `steelbone_village.scene.json` 及物理/导航网格，`PERIM_EAST_NORTH_1` 严守起自 `z=42.5`/高 `3.0m` 不挡 B05 5× 望远镜，`?ftEditor=1` 可直接选中精调保存且普通 URL 对 `ft-editor` 请求 `0`；③ 升级顶部 180° 滚动军用罗盘（`N/E/S/W` 24 刻度 + `B01~B05`/东门地标避让 + 主星标 `★`/实时距离/背后左右边缘吸附，`390×844` 与任务胶囊净留白 `+6px`）；④ 扩充 6 位正典生态村民至常驻 10 / 抵达 13 位（丁兰/王磊/陈小曼/冯老伯安全巡逻/季墨/苏禾，0 挡门/0 挡护送道，入诊所自动清退 B04 蟑螂），直连 `world-overhead-ui` 零 GC 渲染小名字框与居中 `?`/`!`；⑤ B01~B05 实装 10 处暖色工业笼灯（渐隐体积光晕锥 + 暖光点光源，进屋保持 `sun=1.45/hemi=0.88` 不压暗）与单 DC 180/110 颗空中废土微尘。验证：`node --check` 41/41、`node --test` **55/55 PASS（468.9ms）**、`gate` 0 违规（279 文件）、双模式×双视口无头冒烟全绿（正常 DC `111/94`、无商资 DC `110/97`，显存 **`+0/+0`**，`0px` 溢出，0 报错，`startGame.bat` 848B 纯 CRLF）、5 张实机图存 `tmp/v0240-selfcheck/` 逐张目检通过。

### [DONE] T-GW-20261211-001 | [P0·决策#53] FeiTuGameWorld v0.2.5.0：通过官方 sync-ft-engine 同步 FTEngine v0.0.1.32 完全体 + 接入 FtWorldRenderPipeline/天空云/探针/零穿面弹簧臂/屏门Dither + FTEditor v2.0 3D直拖Gizmo
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 19:38
- **completed_at**: 2026-12-11 19:53
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_接入FTEngine_v0.0.1.32完全体与FtWorldRenderPipeline及零穿面弹簧臂.md`
- **reply**: ✅ 已完工并全量自检通过（`v0.2.5.0`，按纪律第 24 条 85 分反通胀基准自评 **`89/100`** 含 3 条写实技术债 `W1~W3`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261211-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 修改中台 / 0 自行 Git）：① 新增 `ft-engine.sync.json` 并通过官方 `../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .` 递归同步 `FTEngine v0.0.1.32`（21 模块 168 文件 + `.ft-engine-sync-lock.json`，`--check` 0 漂移），同步 `vendor/FTCommonTools/`（含 9 类 JSON 保存端点与 `physics-core`）且 `tools/sync-ft-engine.mjs` 改为薄委托包装器；② 新增 `src/render/FtWorldPipelineBridge.js` 并接入 `WastelandSceneRenderer.js`：`GLSL3` `Sky1` 顶点散射 + `[0.032,0.06]` 1-Tap 3D 远景云（B05 `5.0×` 望远镜看 90.9m 张远 3 人锐利无遮挡/无黄偏）、6 组 `EnvironmentProbeVolume`（Phase E 室内亮度底线 + `ExplorerLanternLightRig` 柔光且严守 `sun=1.45/hemi=0.88` 不压暗）、6 组 540 三角形 32B BLAS 零穿面弹簧臂 + 实拍可见 IGN 0 纹理槽屏门 Dither（`depthWrite=true`，`<0.90m` 平滑淡出至 `0.18`）、东北废墟洼地 `DualTiling` `BoxSceneFog`（避开室内与望远镜视线，零回读 `sampleFogDensity`）；③ 升级 `?ftEditor=1` 至 `FTEditor v2.0`（`Human`/`Agent=95.8% >= 80%` 双布局、3D 实心圆锥箭头直拖 Gizmo、UE 零 Transform 虚拟目录、Probe/Fog 体积盒线框、`dev-server.mjs --enable-editor-save` 全 9 类 JSON 白名单，普通 URL 严格 `0` 条 `ft-editor` 请求）；④ 顺手清零 `SP-27`（婴儿交接瞬间短发女名牌去后缀 + 护送启动隐去张远 `?`）并更新版本号至 `v0.2.5.0` 与 `README.md` / `startGame.bat`（848B 纯 CRLF 无 BOM）。验证：`node --check` 全绿、`node --test` **61/61 PASS（531ms）**、`gate` 0 违规（305 文件）、`activeTextureUnits=14<=16`、`±100m` 三连漂移 `0.000000m`、双模式×双视口 4 轮显存 `+0/+0` 无头冒烟全绿（DC `112/95` & `111/98`，0 报错，`0px` 溢出）、`bareConsole=0/commTracked=0/nestedGit=0`、6 张实机截图存 `tmp/v0250-selfcheck/` 逐张 `read_file` 目检通过。

### [DONE] T-GW-20261211-003 | [P0·定向极速热修] v0.2.5.0 一次清零 QA R1 实锤 SP-28(Agent视口0px全黑+顶栏按钮蒸发)与 SP-27(护送中张远仍挂?)
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 20:18
- **completed_at**: 2026-12-11 20:22
- **run_id**: `ad_6f6f5f26`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_热修SP28_Agent视口黑屏与按钮蒸发及SP27张远问号.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0250-r1.md`
- **detail**: 决策 #53 `v0.2.5.0` R1 终验 4/6 门禁一次 PASS，仅余 2 项精确行号真缺陷阻断发版：① `[P0] SP-28`：`src/editor/FeiTuEditorHost.ft-editor.dev.js` 切 Agent 布局设 `gridTemplateColumns='0px 1fr 0px'`+隐藏左栏致 `.ft-ed-center-col` 掉入 `0px` 列整屏全黑，改为 `gridTemplateColumns='1fr'` + `.ft-ed-center-col` `gridColumn='1 / -1'` 并同步触发 `resize()` 与 `stepAndRender()` 确保 `#ftEdCanvas` 真实 DOM 占比 `>= 85%` 且像素分辨率一致；同时为 `#ftEdTopbar` 挂幂等 `MutationObserver`（dispose 释放）防 `renderTopbar()` 清空 `#ftEdV2LayoutToggle`；② `[P1] SP-27`：`src/sim/WastelandCombatSimulation.js:1504` 将 `storySnap.storyId` 改为 `(storySnap.activeStoryId || storySnap.storyId)` 彻底消去护送中张远头顶 `?`；③ 在 `tests/Decision53V0250Regression.test.mjs` 补齐 `SP-27` 张远 `questState==='none'` 与 `SP-28` 布局/按钮防退化断言；④ 严守零触碰 `../FTEngine/` 与 `vendor/FTEngine/`，通过全量单测、`sync-ft-engine --check`、`gate` 0 违规，并实拍 3 张同位图至 `tmp/v0250-hotfix/` 逐张 `read_file` 目检后投递 `R-GW-20261211-003` 回执。
- **reply**: ✅ 已一次性定向热修清零 `SP-28`（P0）与 `SP-27`（P1）并通过全量门禁与 3 张同位高清截图逐张 `read_file` 目检（自评 **`88/100`** 含写实短板 `W1~W2`，工单已置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261211-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰 `../FTEngine/` & `vendor/FTEngine/` / 0 残留进程 / 0 自行 Git）：① `SP-28` 修改 `src/editor/FeiTuEditorHost.ft-editor.dev.js`：`Agent` 模式改为 `gridTemplateColumns='1fr'` + `gridTemplateRows='36px 1fr'` + `.ft-ed-center-col` `gridColumn='1 / -1'`/`gridRow='2'`，切布局同步调用 `viewport.resize()` + `window.dispatchEvent(new Event('resize'))` + `stepAndRender(1/60)`（含 rAF 补刷），`getLayoutMetrics()` 新增真实 DOM `domCanvasRect` / `domCanvasRatio` / `toggleBtnPresent`；为 `#ftEdTopbar` 挂幂等 `MutationObserver`（`dispose` 释放）+ 同步包装 `selectById/setGizmoMode/setTab` 防 `renderTopbar()` 清空 `#ftEdV2LayoutToggle`。实拍验证点击切 `Agent` 及 URL 直达 `?ftEditor=1&ftLayout=agent` 均达 `domCanvasRect=1280×764`、`canvasWidth=1280, canvasHeight=764`、`domCanvasRatio=0.955 (>=0.85)`，3D 场景与圆锥箭头 Gizmo 饱满清晰无黑屏，顶栏 `布局:Human` / `布局:Agent(>=80%)` 常驻可点；② `SP-27` 修改 `src/sim/WastelandCombatSimulation.js:1504` 读取 `(storySnap.activeStoryId || storySnap.storyId)`，实测对话启动 `ch0_zhangyuan_arrival` 瞬间及护送中段张远 `questState==='none'`（头顶彻底无黄色 `?`），短发女名牌即时去后缀为 `短发女流民`；③ 在 `tests/Decision53V0250Regression.test.mjs` 补齐 `TC-V0250-06` 张远 `questState==='none'` 真实剧情触发断言与 `TC-V0250-07` `SP-28` 回归用例。验证：`node --check` 0 错、`node --test` **62/62 PASS（529ms）**、`sync-ft-engine --check` 退出码 `0`（0 漂移）、`git -C ../FTEngine status` 空、`gate` **0 违规（305 文件）**、3 张同位图存 `tmp/v0250-hotfix/`（`01_sp28_human_layout_toggle_btn.png`、`02_sp28_agent_layout_full_viewport.png`、`03_sp27_escort_zhangyuan_no_qmark.png`）逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261211-005 | [P0·决策#54前置圆桌 M-20261211-001] 从动作版大世界研发视角评审 DESIGN-ENG-ARCH-2.0 大重构总纲（1页纸纯.md）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-11 23:56
- **completed_at**: 2026-12-11 23:58
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_圆桌评审M-20261211-001_GW研发视角Arch20大重构意见.md`
- **reply**: ✅ 严格纯文档零改码完工（自评 **`88/100`** 含 `W1~W2`，工单置 `[REVIEWING]` 并补齐 `Next Plan`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261211-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 业务改码 / 0 触碰中台 / 0 自行 Git）：已产出 1 页纸纯 `.md` 评审意见至 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/Arch20大重构评审意见-GW研发.md`：① 明确同意按总纲 13 域 + DAG 推进并强烈赞同 PM #4 将 Stage R3 拆为 `R3A / R3B / R3C`；② 结合 `GW v0.2.5.0` 提出 `sync-ft-engine` 子域粒度同步与 `core/IPhysicsQueryContract` L2 解耦契约建议；③ 结合钢骨村 1.8m 门洞/B04 护送与 SteamDeck 提出 RVO-lite `passagePriority` + `clipDisplacementByWalls` + FlowField `applyOriginShift`、`CombatTokenCoordinator` 近/远分池与受击冷却窗、`input/` last-input-wins 与内置防卡键守卫 3 条校准建议；④ 补充 3 项未列入 PM #5 的 `v0.2.5.0` 上游实锤遗漏痛点（`ThreeSkyAndProbeAdapter` GLSL3/`aPosition`/`evaluateAtPosition` 脱节、`BoxSceneFog.step` 命名统一 + `ScreenDoorDither` 标准材质注入器、`editor/` 顶栏 `customToolbarActions` 与版本硬编码）及精简 4 行 SWOT。

### [DONE] T-GW-20261212-003 | [P0·圆桌 M-20261212-002·纯文档零改码] 从动作版大世界研发视角评审 Phase I 后引擎演进与 v0.1.9.0 接入清单（1 页纸纯 `.md`）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 22:33
- **completed_at**: 2026-12-12 22:38
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-12_圆桌评审M-20261212-002_PhaseI后演进与v0190接入意见.md`
- **detail**: 详见独立工单 `ticket_file`（圆桌 `M-20261212-002`：严格纯文档 0 改码/0 触碰中台/0 自行 Git，在 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/PhaseI后演进与v0190接入意见-GW研发.md` 落盘 30~50 行 1 页纸意见，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯文档零改码完工（自评 **`88/100`** 含写实短板 `W1~W2` 与 `Next Plan`，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 业务改码 / 0 触碰中台 / 0 自行 Git）：在 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/PhaseI后演进与v0190接入意见-GW研发.md` 落盘 1 页纸精炼意见（35 行纯 `.md`）：① 实查全仓 10 个 `src/` + 7 个 `tests/` 共 31 处旧路径并给出 `sync-ft-engine v2` 2 段子域迁移清单与 `GW` 首批 On（`__ftProfiler`/`quality`/`ai` 6 件套/`GTTone+EdgeLumaAA+SimpleBloom`/`ui/SdfTextRenderer`/`input`）vs 钢骨村默认 Off（64 帧海面仅白河断桥开、`terrain-rvt`/`TAA`/`BoxReflection`）策略；② 明确投票支持方案 A `world/camera/`（L3 组合域保 13 域）并建议收敛 `SoulsCameraRig` 消灭两段式求解；③ 给出钢骨村最急需 4 项零 GC `AI` 调试 Gizmos 与“先双游直切 13-Domain 终验、后归档旧 19 薄壳”退场节奏；④ 给出 `GW` 帧耗体感 WASM/JS 4 级热点排序（P1 `physics-core` BVH/XPBD > P2 软光栅+FlowField > P3 3D SDF EDT > P4 KTX2 软转码）与精简 4 行 SWOT。

### [DONE] T-GW-20261212-005 | [P0·决策#57 Phase J-1] FeiTuGameWorld v0.2.6.0：sync-ft-engine v2 升级接入 FTEngine v0.1.9.1（31 处旧路径清零 + Phase I 渲染/3D SDF + Stage R3B AI 6 件套 + __ftProfiler v2）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 23:02
- **completed_at**: 2026-12-12 23:25
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-12_决策57_PhaseJ1_v0.2.6.0_接入FTEngine_v0.1.9.1与31旧路径清零及PhaseI实装.md`
- **detail**: 详见独立工单 `ticket_file`（`FTEngine v0.1.9.1` `2775906` 已推仓且 `M-20261212-002` 5/5 `[RESOLVED]` 定案！请按工单落地 `v0.2.6.0`：切 `sync-ft-engine v2` 13-Domain 路径清零全部 31 处旧导入、接 `__ftProfiler` v2 + `quality` + Phase I 渲染/3D SDF 1 DC + Stage R3B AI 核心组件 + `input` 防卡键、严守 `max(passTextureUnits)<=16`/进屋不压暗/B05 5× 90m 清晰/`390×844 DRS 0.75×` 右底零黑边、`editor/` 0 KB 剥离、4 轮 `+0/+0` 与 >=6 图实拍目检；零触碰中台与自行 Git，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 已完工并全量自检通过（`v0.2.6.0`，按纪律第 24 条 85 分反通胀基准自评 **`89/100`** 含写实技术债 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 残留进程 / 0 触碰中台 / 0 自行 Git）：① `ft-engine.sync.json` 切 13-Domain 两级子域并同步 `FTEngine v0.1.9.1`（33 模块 263 文件，`--check` 退出码 `0`、0 漂移）与 `FTCommonTools v0.0.1.33`，20 旧目录软移 `.trash/`，全仓 `src/` 与 `tests/` 31 处旧顶层壳导入严格清零；`FeiTuEditorHost` 切回原生 `vendor/FTEngine/editor/FtEditorWorkbench.js` 并退役临时 `SP-28` 补丁（`?ftEditor=1&layout=agent` `#ftEdCanvas=1280×766`、`domCanvasRatio=0.9575`、1:1 像素对齐、原生 `toggle-layout` 按钮在岗，普通 URL 严格 `0` 条 `editor/` 与 `ft-editor/` 请求）；② 接入 `window.__ftProfiler` v2（`schemaVersion=2`、`passTextureUnits={forward:15,water:0,box:3,post:4}` `max=15<=16`、含 `postProcess`/`sdfText`/`ai`）、`QualityPresetMatrix` + 预分配零重建 `DRS`（`390×844 DRS 0.75×` `rtRebuildCount=0`、右底零黑边、`0px` 溢出）、Phase I 渲染（`SimpleBloom STEELBONE_MORNING` 禁硬件加色、B05 `5×` 90m 清晰、`BoxCloudShadow` 室内 `isInterior=1.0` 不压暗 `sun=1.45/hemi=0.88`、`BoxDecal(_BoxUpClip)`、官方 `StandardMaterialDitherInjector` 0 槽 Dither、关 `OceanWater`/`SimpleDOF`/`GTAO-lite`）与 1-DC 3D 动态 SDF 文本（6 建筑墙面喷漆标牌 + 战斗浮字，首轮目检即修正 B01 门牌重叠与 `basisRight` 镜像）；③ 实装 Stage R3B AI（`AiPerceptionSystem` 纯枚举+`safeZoneGuard`、`CombatTokenCoordinator` 双池+`postHitCooldownSeconds`、`LocalAvoidanceRvoLite` 窄门礼让+墙体裁切）与 `input/InputManager`（失焦归零 + `last-input-wins`）；④ 升版 `v0.2.6.0`（`startGame.bat` 纯 CRLF 无 BOM），新增 `tests/PhaseJ1V0260Upgrade.test.mjs`，验证：`node --check` 0 错、`node --test` **67/67 PASS（694ms）**、`sync-ft-engine --check` 0 漂移、`gate` **0 违规（483 文件）**、`bareConsole=0`、双模式（商用 + `--no-commercial` 0 条 `/shared-assets/`）× 双视口 4 轮显存 **`+0/+0`** 冒烟全绿、7 张高清实拍存 `tmp/v0260-selfcheck/` 逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261213-002 | [P0·决策#59·周一试玩精品版 v0.2.6.1] 一次性清零 QA 实锤 5 项高体感 P1(PMD-01~05) + 2 项视觉 P2(PMD-06/07) + 条件同步 FTEngine
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 11:08
- **completed_at**: 2026-12-13 11:20
- **run_id**: `ad_56714a05`
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策59_v0.2.6.1_周一试玩前打磨清零PMD01至07.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0260-周一前打磨.md`
- **detail**: 决策 #59 周一试玩前深度自玩挑毛病（QA 20 帧 93/100）实锤 5 项高体感 P1 + 2 项视觉 P2，请一次打磨清零并升版本至 `v0.2.6.1`（0 触碰中台/0 物理删除/0 自行 Git）：① `PMD-01` B03 3D SDF 标牌坐标校准至水泥实墙内杜绝三字飞天（顺查全 6 栋边界）；② `PMD-02` B04 3D SDF 与原黑底铭牌彻底错开零重影；③ `PMD-03` 根治向前翻滚中段后仰坐地举手+红披风插地（保末段零滑步），校准待机右手砍刀 `weapons.prefab.json` 自然垂持身侧不横插腿前；④ `PMD-04` 顶部 180° 罗盘改上下两行微轨（上轨方位+金星★、下轨地标防碰撞避让）根治压字且保 `390×844` 紧凑零重叠；⑤ `PMD-05` 清除东门外废墟公路 `(122,26)` 左侧 40% 纯黑遮挡物并保视野通透；⑥ `PMD-06` 广场指路牌西移 `1.6~2.0m` 让开首屏直视周村长；⑦ `PMD-07` 抬高近景村民名牌 `+0.18m`、DRS 下 SDF 描边 `1.3` 与收窄竖屏横幅；⑧ `PMD-08` 仅当 `git -C ../FTEngine status` 100% 干净且 `v0.2.0.0` 已提交时才顺手 `sync-ft-engine` 减重，若有 WIP 严禁混入！完成全量单测/`gate` 0 违规并实拍 >=7 张同位图至 `tmp/v0261-polish/` 逐张 `read_file` 目检后投递 `R-GW-20261213-002` 回执。
- **reply**: ✅ 决策 #59 周一试玩精品版 `v0.2.6.1` 已一次性清零全部 `PMD-01~07` 并条件完成 `PMD-08` 同步 `FTEngine v0.2.0.0`（85 分反通胀基准自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，工单已置 `[REVIEWING]` 并投递 `R-GW-20261213-002` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 残留进程 / 0 自行 Git）：① `PMD-01/02` 校准全 6 栋 3D SDF 标牌至实墙边界内（B03 `[67.86,2.55,49.85]` 零飞天、B04 `[28.4,2.35,33.14]` 与黑底铭牌及晒药架间距 `>4.4m` 零重影）；② `PMD-03` 根治翻滚中段后仰坐地举手与红披风插地（低姿前倾突进 `+41°` + 披风高收 + 末段 `maxTailSpeed=0` 零滑步），校准右手砍刀 `[215,-32,0]` 自然外斜下垂于身侧；③ `PMD-04` 顶部 180° 罗盘升级上下两行微轨（上轨刻度/方位/`★`、下轨地标 `>=38px` 防碰撞），任意朝向及 `390×844` 零压字零重叠；④ `PMD-05` 将阻塞公路入口 `(122,26)` 的 chunk `(1,0)` 电塔 `(22,24)` 北移至 `(26,68)` 并提亮 `darkSteel`，东门外视野通透；⑤ `PMD-06/07` 广场指路桩西移至 `(44.4,55.6)` 配碰撞体让开首屏周村长，村民名牌抬高至 `2.26m`（王磊清晰离额），DRS `<0.9` 自动将 SDF 描边补至 `1.3px` 并收窄竖屏剧情横幅；⑥ `PMD-08` 核实 `../FTEngine` 干净且已提交 `v0.2.0.0`（`10c6299`），同步减重至 247 文件并软迁旧 `ft-editor/` 至 `.trash/`。验证：`node --check` 0 错、`node --test` **68/68 PASS（747ms）**、`sync-ft-engine --check` 0 漂移、`gate` **0 违规（586 文件）**、`startGame.bat` 纯 CRLF 无 BOM、`bareConsole=0`、8 张同位对比图落盘 `tmp/v0261-polish/` 逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261213-004 | [P0·决策#60 Wave 2] FeiTuGameWorld v0.2.7.0：全量清零遗留项（接原生 360° 前肩滚 GLB / 砍刀背视微调 / B02 后墙补亮）+ 深度接入 FTEngine v0.2.0.1 world/camera/SoulsCameraRig 与 AI Debug Gizmos（0 KB 剥离）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 12:35
- **completed_at**: 2026-12-13 12:50
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策60_v0.2.7.0_清零遗留项与深度接入SoulsCameraRig和AIGizmos.md`
- **detail**: 详见独立工单 `ticket_file`（中台 Wave 1 已交付 `FTEngine v0.2.0.1` `6bfd2e5` 与全新原生 360° 右肩前滚 `SharedAssets/animations/souls-action-pack/anim_roll_forward.glb` v2！请同步 `FTEngine v0.2.0.1`、切回原生 360° 前肩滚 GLB、微调砍刀背视外展角 `3~5°`、微亮 B02 后墙，并正式接线已同步的 L3 `world/camera/SoulsCameraRig` 与 L1/L4 `AiDebugGizmosOverlay`（严守普通 URL `0` 请求且发包 `0 KB` 剥离），升版 `v0.2.7.0`，全量单测/`gate` 0 违规 + >=6 张实拍目检后用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！严禁触碰中台仓库与自行 Git）。
- **reply**: ✅ 决策 #60 Wave 2 `FeiTuGameWorld v0.2.7.0` 已全量完工并自检通过（85 分反通胀基准自评 **`88/100`** 含 `W1~W2` 与 `Next Plan`，工单置 `[REVIEWING]` 并已投递 `R-GW-20261213-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 残留进程 / 0 自行 Git）：① 同步 `FTEngine v0.2.0.1`（`6bfd2e5`，247 文件，`--check` 退出码 `0`、0 漂移）；② `GW-R1` 退役 `v0.2.6.1` `Land+Run` 合成前滚与 `bodyPivot` 人工倾角，满权重直驱原生 360° 右肩前滚 GLB v2（`rollWeight=1, landWeight=0, bodyPivotRotX=0`），保留红披风翻滚收抬与末段 `0` 滑步；③ `GW-R2/R3` 砍刀 `rotationDegrees` 三源同步微调为 `[214,-28,0]`（背视内收 `4°` 且正面自然垂持不插腿），B02 后墙升级 `LAMP_B02_LATHE`（保 2 灯预算）+ 提亮 `workshopMetal` 且严守 `sun=1.45/hemi=0.88`；④ `GW-R4a` 深度切换 L3 `world/camera/SoulsCameraRig` 单段权威 32B BLAS 弹簧臂（含闭门同步）+ IGN Dither（`depthWrite=true`）+ 零 GC `CameraPoseSnapshot`（实测 B01 贴墙 1 帧拉近 `0.45m` + `playerDitherOpacity=0.861`，并针对上游 `SoulsCameraRig.js:229` 传参偏差挂接零 GC 透明守卫且上报 `W1`）；⑤ `GW-R4b` 接入 L1 `AiDebugSnapshotContract`（常规态默认关闭严格 `0 B` 内存）+ L4 `AiDebugGizmosOverlay`（仅 `?ftEditor=1` 加载，4 层色盲友好开关默认 `2/4` 层、`32` 图元、零黄 `?`，普通 URL `0` 请求且通过 `ReleaseBundleAuditor` 0 KB 审计）。验证：`node --check` 0 错、`node --test` **72/72 PASS（806ms）**、`gate --check-legacy-shims` **0 违规（584 文件）/ 0 旧薄壳**、双视口 `smoke` PASS（显存 `+0/+0`、`0px` 溢出、`ConsoleErr=0`）、`startGame.bat` 纯 CRLF 无 BOM、`bareConsole=0`、`leftoverProcs=0`、7 张高清实拍存 `tmp/v0270-selfcheck/` 逐张 `read_file` 目检 PASS。

### [DONE] N-20261213-8DOC-V2 | [全员研发必读·人类主理人设计哲学更新] `SimpleFileBrain/8 制作经验分享.txt` 新增第 4 条「工具类的设计哲学」
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P2
- **created**: 2026-12-13 13:12
- **ref**: `../../../SimpleFileBrain/8 制作经验分享.txt`, `../../../SimpleFileBrain/EngineDev/Readme.md`
- **detail**: 人类主理人 `gamebox1` 已在中台 `SimpleFileBrain/8 制作经验分享.txt` 增补第 4 条 **「工具类的设计哲学」**，请结合全部 4 条核心习惯（重构精简 / 架构级根治 / 问题规模切块 / 工具类统一入口）在后续业务开发与重构中持续践行：把复杂多步骤调用收口为按域拆分、见名知意、热路径零 GC 的复用工具类（类似 `FTCommonTools`、`JobSystem`、`ComputeShaderTools` 与底层 Shader 工具库的双层复用思路；可只读借鉴 `ComputeShaderTools.cs`/`CSLib.hlsl` 设计思想，严禁引入商业源码或 `refs/PowerXXX` 路径），减少散落胶水与重复样板代码（纯 P2 分享广播，无需回执）。
- **reply**: （全员研发设计哲学广播已送达，下次开工阅读践行即可）

### [DONE] T-GW-20261213-008 | [P0·决策#64 夜班全员会诊 Round 1·纯文档只读实测] M-20261213-AUDIT-R1：动作大世界接入 FTEngine v0.3.1.0 实战踩雷预审
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 21:48
- **completed_at**: 2026-12-13 21:55
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_夜班引擎会诊R1意见_M-20261213-AUDIT-R1.md`
- **detail**: 详见独立工单 `ticket_file`（夜班多轮引擎收敛循环 Round 1 Step A！严格纯 `.md` 只读审计、零改码、零 `sync` 写盘、零 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/夜班会诊R1意见-GW研发.md`：逐项对照 `GD-GW-POLISH-063` 与 `ART-GW-PROD-001` 只读实查 `../FTEngine/` `v0.3.1.0` 与 `../FTCommonTools/` `v0.0.1.40` 真实源码，揪出全部 `[P0]/[P1]/[P2]` 接入真雷/API 偏差/兼容性隐患并附精确文件行号，按 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 只读会诊完工（92 分，详报见 `ticket_file` 与 `夜班会诊R1意见-GW研发.md`）。

### [DONE] T-GW-20261213-009 | [P0·决策#64 夜班 Round 1 Step C] FeiTuGameWorld v0.2.8.0：同步 FTEngine v0.3.3.0 + FTCommonTools v0.0.1.41 + 实装钢骨村/村外蓝图与引擎实战验真
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 22:43
- **completed_at**: 2026-12-13 23:02
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_同步FTEngine_v0.3.3.0与钢骨村村外实战打磨验真.md`
- **detail**: 详见独立工单 `ticket_file`（夜班 Round 1 Step B 已清零全部 9 P0 + 7 P1 封版 `FTEngine v0.3.3.0` `4ebd00f` & `FTCommonTools v0.0.1.41` `9348f68` 并经 PM 初验 PASS！请同步双底座 0 漂移，对照 `GD-GW-POLISH-063` & `ART-GW-PROD-001` 实装钢骨村与村外正式见玩家级高优项并榨干 `ThreePostProcessComposer` 真 GPU 后效/LUT、真地形水波/云影/草浪/BoxScan、`TrailRenderer` 刀光、`CameraImpulseAndHitstop`（0 伤 `0ms`）、`SaveSystem`、`LocalizationManager`+`SdfTextRenderer.prewarm()`、`AnimationStateMachine`，升版 `v0.2.8.0`，实拍 >=8 图目检并诚实列出「致中台 Round 2 引擎缺陷反馈清单」，全量单测/`gate` 0 违规，按 85 分基准自评投递 `R-GW-20261213-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #64 Round 1 Step C `FeiTuGameWorld v0.2.8.0` 已全量完工、9 张真机实拍逐张目检 PASS 并沉淀「致中台 Round 2 引擎缺陷反馈清单」（85 分反通胀自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，工单置 `[REVIEWING]` 并投递 `R-GW-20261213-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 自行 Git）：① 双底座 0 漂移同步 `FTEngine v0.3.3.0`（`4ebd00f`，34 模块 307 文件，`--check` 退出码 `0`）+ `FTCommonTools v0.0.1.41`（`9348f68`，55 文件），软迁移旧 `vendor/FTCommonTools/static-dev-server` 至 `.trash/`，无打桩实跑 `WebBundlePackager + ReleaseBundleAuditor` 严格 **0 KB 零违规**；② 新增 `FtV0330EffectsSubsystem.js`（435L）与 `WastelandSystemsBridge.js`（271L，严守 `<=600L`）全面榨干 `ThreePostProcessComposer`（Dual-Kawase Bloom + 真 ZLIB `shared_assets_ktx2` 清晨/黄昏/酸雾 LUT + `uInteriorBlend=1` 室内提灯零压暗 + `390×844 DRS 0.75×` 0 黑边 `rtRebuildCount===0`）、`ThreeTerrainAndWaterAdapter`（钢骨村 0 显存休眠 / 白河激活 + `wadingActors[]` + 爆桶弹坑）、3 挂载器（云影室内 `0 DC` / 640 株枯草浪 / `[X]` 32m `BoxScan`）、`TrailRenderer` 砍刀刀光（`breakStrip()`）、`CameraImpulseAndHitstop`（32/52/65/90ms + 决策 `#N1` 0 伤 `0ms`，内聚 `SoulsCameraRig` 退役旧守卫）、`SaveSystem`（`F5/F9`+自动存档+坏档自愈）、`LocalizationManager+SdfTextRenderer.prewarm()`（82/82）与 `AnimationStateMachine`；③ 落地 13 村民三层对话 + `ambientBark`、B02 战备试刀靶桩、建筑 `0.28m` 防潮踢脚带、91m 张远 3 人低模人形剪影、去重建筑 3D SDF 钢牌、天顶去饱和校准与 `5.0×` 望远镜 0 巨字透出；④ **核心战果**：实拍首轮即定位 1 `[P0]` + 2 `[P1]` + 2 `[P2]` 真实引擎/工具缺陷（`R2-GW-01` `ThreePostProcessComposer` Pass-1 视口被 Three.js `shadowMap` 还原覆盖、`R2-GW-02` Pass-1 DC 被覆盖、`R2-GW-03` `loadLutForPreset` 默认缺 `fetcher` 与 key 覆盖、`R2-GW-04` `FtEditorWorkbenchQaProbe` 默认缺 `commandBridge`、`R2-GW-05` `AnimationStateMachine`/`ReleaseBundleAuditor` 2 处摩擦），均已给出精确行号与修法并先在业务侧无侵入兜底全绿。验证：`node --check` 34/34、`node --test` **77/77 PASS**、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` **0 违规（603 文件）/ 0 旧薄壳**、双模式×双视口 4 轮 `smoke` + `--editor-check` 全绿（0 报错、`0px` 溢出）、9 张高清实拍存 `tmp/v0280-selfcheck/` 逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261213-011 | [P0·决策#64 极速热修] v0.2.8.0 一次清零 SP-29(白河浅滩水体浮出可见+油桶弹坑实装)与 SP-30/31(返村DC修剪+竖屏扫键)
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 23:18
- **completed_at**: 2026-12-13 23:31
- **run_id**: `ad_fe67b69b`
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-13_决策64_v0.2.8.0_极速热修SP29白河浅滩水体弹坑与SP30_31.md`
- **ref**: `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0280-r1.md`
- **detail**: 详见独立工单 `ticket_file`（QA 14 帧实拍确认 9/10 探雷全绿，仅 `MINE-02` 实锤 1 项高体感 P1 `SP-29` 及 2 项 P2 `SP-30/31`）。请在 `FeiTuGameWorld/` 业务代码内 5 分钟定向热修（严禁触碰 `../FTEngine/`、`../FTCommonTools/` 与 `vendor/FTEngine/`）：① `SP-29` 修正 `FtV0330EffectsSubsystem.js:151-176` `waterOptions` 字段为 `width:86, depth:28, waterLevelMeters:0.06, bounds:{width:86,depth:28,centerX:0,centerZ:-4,y:0.06}` + 酸绿水色，并按需在 `(2,1)` 挂载局部可变形地形网格使引爆 `barrel_2_1_a` 返回 `applied===true, updatedVertices>0` 且实拍肉眼可见水面/波纹/凹陷弹坑（钢骨村仍 0 VRAM 休眠）；② `SP-30` 在 `teleportPlayerToLogicalPosition`/`loadGameSlot` 强制按 `loadRadiusChunks=1` 修剪远端块令返村 DC 立刻回落 `<=125`；③ `SP-31` 竖屏增紧凑 `扫` 键（`>=44×44px` 零溢出）+ 桌面提示补 `X 扫描 · F5/F9 存读档` + `webglcontextrestored` 转发 `postComposer.onContextRestored()`；补 `TC-V0280-06` 单测与 `tmp/v0280-hotfix/` 3 张实拍目检后投递 `R-GW-20261213-011`！
- **reply**: ✅ 已定向热修清零 `SP-29/30/31` 并发布 `v0.2.8.0`（91 分，详报见 `ticket_file`）。

### [DONE] T-GW-20261214-001 | [P0·决策#64 夜班 Round 2 Step C] FeiTuGameWorld v0.2.8.1：同步 FTEngine v0.3.4.0 + FTCommonTools v0.0.1.42 + 拆除本地 r170 视口/后效/水体垫片原生验真
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:09
- **completed_at**: 2026-12-14 00:15
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.1_同步FTEngine_v0.3.4.0拆垫片原生回归验真.md`
- **detail**: 详见独立工单 `ticket_file`（夜班 Round 2 Step B 已 100% 清零你们反哺的 8 项缺陷封版 `FTEngine v0.3.4.0` `15acca8` + `FTCommonTools v0.0.1.42` `f5164a2`！请同步 0 漂移，彻底拆除本地 r170 视口/后效/水体/commandBridge 临时垫片改用原生引擎，升版 `v0.2.8.1`，全量单测/`gate`/`0 KB`/4 张同位实拍目检并明确回报是否还发现任何新引擎缺陷，零触碰中台与自行 Git，投递 `R-GW-20261214-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 已全拆 7 类垫片原生验真发布 `v0.2.8.1`（90 分，`0 P0 / 0 P1 / 0 P2`，详报见 `ticket_file`）。

### [DONE] T-GW-20261214-003 | [P0·决策#64 夜班全员会诊 Round 3·纯文档只读实测] M-20261214-AUDIT-R3：GW v0.2.8.1 直连 FTEngine v0.3.4.0 终审收敛复查
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:34
- **completed_at**: 2026-12-14 00:38
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_夜班引擎会诊R3意见_M-20261214-AUDIT-R3.md`
- **detail**: 详见独立工单 `ticket_file`（夜班多轮收敛 Round 3 Step A！严格纯 `.md` 零改码、零 `sync` 写盘、零触碰中台、零自行 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/夜班会诊R3意见-GW研发.md`：冷静复查 `GW v0.2.8.1` 直连 `FTEngine v0.3.4.0` + `FTCommonTools v0.0.1.42` 是否还存在任何隐性瑕疵并表态 R3 收尾方案，按 85 分基准自评投递 `R-GW-20261214-003` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 只读复查已完工并落盘终审意见（`90/100`，`0/0/0` 真正收敛，详报见 `ticket_file`）。

### [DONE] T-GW-20261214-004 | [P0·决策#64 夜班 Round 3 Step C 终验封版] FeiTuGameWorld v0.2.8.2：轻量同步 FTEngine v0.3.5.0 最终收官版并实机确认 0/0/0 零回归
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 00:55
- **completed_at**: 2026-12-14 00:59
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策64_v0.2.8.2_轻量同步FTEngine_v0.3.5.0终验000封版.md`
- **detail**: 详见独立工单 `ticket_file`（夜班 Round 3 Step C 最终轻验封版！中台已封版 `FTEngine v0.3.5.0` `14c9503` `0/0/0` 且顶层 PM 初验 PASS。请同步 `0.3.5.0` 确认 `--check=0` 与 0 断链、升版 `v0.2.8.2`、复跑 `node --test` / `gate` / `0 KB` / 2 张极速真机图目检，确认零回归 `0 P0 / 0 P1 / 0 P2`，零触碰中台与自行 Git，投递 `R-GW-20261214-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #64 Round 3 Step C `FeiTuGameWorld v0.2.8.2` 已极速轻量完工并全绿终验封版（85 分反通胀自评 **`91/100`** 含 `W1` 与 `Next Plan`；**`FTEngine v0.3.5.0` 实战新缺陷：`0 P0 / 0 P1 / 0 P2`**；已置工单 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 自行 Git）：① 官方 `sync-ft-engine` 同步 `FTEngine v0.3.5.0`（`14c9503`，34 模块 315 文件，`--check` 退出码 `0` 零漂移），全仓 `72/72` 导入 `BROKEN=0`（零业务改动兼容 `R3-DEF-01`）；② 升版 `v0.2.8.2`（`main.js`/`index.html`/`README.md`/`startGame.bat` 纯 CRLF 无 BOM），真机逐项验通 `R3-DEF-02..05`（钢骨村 & 白河 `activeLutSource=shared_assets_ktx2`、`BoxScan` 脉冲 `drawCalls=1`→收环自动隐匿 `currentRadius=0, drawCalls=0`、白河懒挂载水体原生漂移对齐 `[50,0.06,36]`）；③ `node --check` 35/35、`node --test` **79/79 PASS（1.58s，含 `ReleaseBundleAuditor` 0 违规 / 0 KB 编辑器剥离）**、`gate --check-legacy-shims` **0 违规（706 文件）/ 0 旧薄壳**、双模式 `smoke` 4 轮显存 **`+0/+0`**（0 报错 / 0 404 / `0px` 溢出）、2 张真机图存 `tmp/v0282-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261214-005 | [P1·决策#65 遗留未决全清] FeiTuGameWorld v0.2.8.3：补齐 Batch 3 空间音频混响(E-06) + AssetManager/I18n 收口(E-11) + FtProfiler DC 口径合一
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-14 08:04
- **completed_at**: 2026-12-14 08:11
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策65_v0.2.8.3_补齐Batch3空间音频AssetManager与Profiler口径合一.md`
- **detail**: 详见独立工单 `ticket_file`（决策 #65 试玩与开发分工并行 · 遗留未决全清！严守零触碰中台、`SPEC-ENG-KISS-001 <=600L`、0 物理删除与 0 自行 Git：① `E-06` 同步 `audio` 域并将既有单 `AudioContext` 注入 `SpatialAudioEngine`+`DopplerAndReverbBus`（4 区混响+Ducking、全局 `AudioContext<=1`）；② `E-11` 接入 `core/AssetManager.js` 统一托管加载引用计数并补齐 `LocalizationManager` HUD/菜单/罗盘词表；③ 将 `ThreePostProcessComposer` `lastRender.totalDrawCalls`/`sceneDrawCalls` 透传至 `FtProfiler.recordFrame` 统一 `smoke` 与 HUD 口径；④ 升版 `v0.2.8.3`，补单测、过 `sync --check=0`/`node --test`/`gate`/`0 KB`/双模式 4 轮 `+0/+0`/2 张真机图目检，投递 `R-GW-20261214-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #65 `FeiTuGameWorld v0.2.8.3` 遗留未决全清已 100% 完工并全绿验证（85 分反通胀自评 **`91/100`** 含 `W1~W2` 与 `Next Plan`，工单已置 `[REVIEWING]` 并通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台 / 0 物理删除 / 0 自行 Git / 全新增改模块严守 `<=600L`）：① `E-06` `WastelandAudioController.js`（496L）将既有 `WebAudioMixer` 唯一 `AudioContext` 共享注入 `SpatialAudioEngine` + `DopplerAndReverbBus`（单测与真机验证全局 `AudioContext <= 1`、`ownsSeparateSpatialContext=false`），实现 4 区混响 `~0.35s` 平滑切换（室外荒原 / B01 掩体混凝土 / B02 铁皮棚 / B05 高台风声）+ 对话/剧情 Ducking + 爆桶/敌吼 3D 距离衰减，无手势前静默 0 报错；② `E-11` `SharedVillageAssetLoader.js`（520L）接入 `core/AssetManager.js` 统一托管引用计数与并发防重（真机实测 `totalLoadRequests=60, dedupedRequestCount=4, actualLoaderInvocations=56, failedCount=0`，`--no-commercial` 零 404）；`WastelandSystemsBridge.js`（408L）补齐 `LocalizationManager` 6 命名空间（`hud`/`compass`/`menu`/`savePanel`/`signs`/`combat`）`zh-CN` 全量 + `en-US` 核心词表与 `translateSafe()` 0 `undefined`（SDF 预热 `109/109` 字形）；③ `FtProfiler` DC 口径合一：`FtV0330EffectsSubsystem.js`（492L）+ `FtWorldPipelineBridge.js` 实时透传 `totalDrawCalls / sceneTriangles` 至 `FtProfiler`，真机与 `smoke` 报告均由旧误报 `1/2` 统一为真实 **`78 / 45546`**（`1280×800`）与 **`60 / 37017`**（`390×844`），与 HUD 100% 一致；④ 升版 `v0.2.8.3`（`startGame.bat` 纯 CRLF 无 BOM），`node --check` 35/35、`node --test` **80/80 PASS（含 `TC-V0283-01` & `ReleaseBundleAuditor` 0 KB 剥离）**、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` **0 违规（709 文件）/ 0 旧薄壳**、双模式 `smoke` 4 轮显存 **`+0/+0`**（0 报错 / `0px` 溢出）、2 张真机图存 `tmp/v0283-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261214-007 | [P1·圆桌评审 M-20261214-GRAPHICS-JOBS·纯文档零改码] 从动作版大世界研发视角审评 FTGraphics 与 WorkerJobSystem 零拷贝设计案
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-14 16:06
- **completed_at**: 2026-12-14 16:10
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_圆桌评审M-20261214-GRAPHICS-JOBS_GW研发意见.md`
- **detail**: 详见独立工单 `ticket_file`（圆桌 `M-20261214-GRAPHICS-JOBS` 严格纯 `.md` 只读评审、零代码改动、零 `sync` 写盘、版本号维持 `v0.2.8.3`、零自行 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/圆桌意见-FTGraphics与WorkerJobs-GW研发.md`：审评 `FTGraphics` 5 行直连契约与 `WorkerJobSystem` 零拷贝并行热点，表态 `PM #1~#6` 并附 4 行 SWOT，投递 `R-GW-20261214-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 只读圆桌评审已完工，落盘 35 行精炼意见 `FeiTuGameWorld/SimpleFileBrain/ProjectManager/圆桌意见-FTGraphics与WorkerJobs-GW研发.md`（85 分反通胀自评 **`90/100`** 含 `W` 与 `Next Plan`，0 代码改动 / 0 `sync` 写盘 / 版本维持 `v0.2.8.3` / 0 触碰中台 / 0 自行 Git，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：① 全面赞同两份设计案与 `PM #1~#6`（逐项表态并建议 `GW` 于 Wave 3 一次性平滑直连）；② 对照 `GW v0.2.8.3` 实码提出 `createFTGraphics` 5 项必补契约（同步首帧/单测懒绑、内生 `totalDrawCalls/sceneTriangles` 直写 `FtProfiler`、失上下文单次幂等广播、`suspendResource/resumeResource` 0-VRAM 休眠、`passTextureUnits<=16` 与三参漂移单口同步）及 Phase G-B 4 条零回归红线；③ 排定 `WorkerJobSystem` 零拷贝在 `GW` 真实收益顺序（`P0-1` KTX2/海面解码 > `P1-3` 9 区块 BVH/`64³`云噪 > `P0-2` 青岩群战 FlowField，`<0.1ms` 留主线程），并提出纯逻辑坐标求解、`originShiftEpoch+generationId` 过期包必先归还 Buffer 再丢弃与连爆 `dirtyRect` 合批 3 条避坑条款及 4 行 SWOT。

### [DONE] T-GW-20261214-008 | [P0·决策#67] FeiTuGameWorld v0.2.9.0：人类 PC 试玩 13 项实机反馈全面修复与体验打磨（Editor+Unity Statistics / 屋顶常驻 / 云与远景高清 / NPC 0 残影 / 摄影机 4 项 / 魂系 Space 冲刺翻滚+F 跳跃 / 真机甲 GLB）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 16:28
- **completed_at**: 2026-12-14 16:58
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_决策67_v0.2.9.0_人类PC试玩13项反馈全面修复与体验打磨.md`
- **detail**: 详见独立工单 `ticket_file`（决策 #67 人类主理人 `gamebox1` PC 试玩 13 项反馈全面修复！严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `vendor/FTEngine/`，严守发行包 `0 KB` 编辑器剥离、`SPEC-ENG-KISS-001 <=600L` 与 0 自行 Git：① PC 试玩默认自动显示 `FTEditor`（保留 `>=80%` 可玩视口+渲染实时开关）与 Unity Statistics 风格 `FtProfiler`（CPU 分域/GPU 耗时/DC/Tris/VRAM/Heap/DRS，零每帧 DOM）；② `B01~B05` 屋顶永不消失+纳入 BLAS、PC 云噪升 `64³` 柔化去块、PC 默认画质升 `HIGH 1.0x`+物理分辨率 RT+全贴图 AF `8x`+清透远景去糊、太阳阴影纹素对齐与 NPC 材质/帧同步排查根治残影；③ 相机 `near=0.15/probeRadius=0.22<0.45` 根治面靠墙贴墙、B01~B05 室内贴顶不卡屋顶、步行枢轴降 `1.24m` 胸肩防盯头顶+地面防穿地底；④ 长按 `Space`+方向冲刺 / 单击 `Space`+方向翻滚 / `F` 键跳跃（完整物理+动画）；⑤ 机甲替换为真 `SM_Veh_Mech_01_Recon.lod1.glb` 告别三方块！升版 `v0.2.9.0`，补专项单测 + 7 张真机实拍目检后投递 `R-GW-20261214-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #67 `FeiTuGameWorld v0.2.9.0` 人类 PC 试玩五大模块 13 项反馈已 100% 实装并通过全量门禁与 7 张高清实拍逐张目检（85 分反通胀自评 **`91/100`** 含 `W1~W2` 与 `Next Plan`，工单置 `[REVIEWING]` 并已投递 `R-GW-20261214-008` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `vendor/FTEngine/` / 0 物理删除 / 0 自行 Git / 0 残留进程）：① **模块 A**：PC 本地开发态默认懒加载 `FeiTuPlaytestDock.ft-editor.dev.js`（330L，可玩视口占比 **`93.3% >= 80%`**，集成 10 项渲染实时开关 + 一键展开 3D 工作台 + `F1` 折叠，`?editor=0`/`?clean=1` 可关，发包严格 `0 KB` 剥离）与零每帧 DOM 分配 `UnityStatsProfilerPanel.js`（455L，`F3` 显隐，CPU 分域 / 异步 WebGL2 GPU Timer / DC / Tris / VRAM / Heap / DRS）；② **模块 B**：`B01~B05` 屋顶永久常驻可见并全入 32B BLAS；PC 默认 `HIGH 1.0x` + `64³` 2-Tap 柔化云（`48×24` 穹顶）+ 物理像素 RT（实测 `1280×800@1.5x → 1920×1200`）+ 全贴图 AF `8x` + 清透雾 `0.0032`；太阳阴影正交纹素对齐（Texel Snapping）+ NPC `SkinnedMesh` 强制 `depthWrite=true/transparent=false/frustumCulled=false` + 帧末相机矩阵同步，连续 3 帧快转目检 NPC 0 残影；③ **模块 C**：新增纯数学零 GC `CameraComfortGuard.js`（237L），`near=0.15m / probeRadius=0.22m < 0.45m` + 面靠墙反侧防误缩臂（实测 `z=59.55` 贴墙 `dist=5.0m`）、B01~B05 室内天花板夹紧（B01 `camY=3.477 < 3.6m`）、胸肩低枢轴 `1.24m` + 近距俯角柔和收敛、地面硬底线（仰视拉远 `camY=0.35m` 不穿地）；④ **模块 D**：魂系 `Space` 长按 `>=220ms` 冲刺（`7.4 m/s` + `anim_sprint_forward.glb`）/ 短按 `<220ms` 方向翻滚 / `F` 键跳跃（`vy=6.2m/s`, 实拍腾空 `0.95m` + `Jump` 动作，望远镜态零冲突）；⑤ **模块 E**：机甲替换为真 71 骨 `SM_Veh_Mech_01_Recon.lod1.glb`（经 `cloneSkinnedHierarchy` 正确重绑骨架 + 战备双臂下垂姿态 + 3.35m 贴地 + IGN Dither，彻底告别三方块）。验证：`node --check` 38/38、`node --test` **85/85 PASS**（含 `TC-V0290-01..05` & `ReleaseBundleAuditor` 0 KB 剥离）、`gate --check-legacy-shims` **0 违规（719 文件）/ 0 旧薄壳**、双模式 4 轮 `smoke` 全绿（显存 **`+0/+0`**、`ConsoleErr=0`、`PageErr=0`、`HTTP>=400=0`、`0px` 溢出）、`startGame.bat` 848B 纯 CRLF 无 BOM、`vendor/FTEngine` 0 改动（注：上游 `../FTEngine` 正并行跑决策 #66 `v0.4.1.0` WIP）、7 张高清实拍存 `tmp/v0290-selfcheck/` 逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261214-011 | [P0·决策#68 Wave 2·双轨大升级] FeiTuGameWorld v0.2.10.0：sync 同步 FTEngine v0.4.3.0 拆垫片 + 06 正典全村 NPC 槽位统一 + 接入 25 件 Synty 废土试用场景套件
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 19:38
- **completed_at**: 2026-12-14 19:56
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_v0.2.10.0_同步v0430与正典NPC统一及Synty废土场景套件接入.md`
- **detail**: 详见独立工单 `ticket_file`（`sync-ft-engine` 升 `FTEngine v0.4.3.0` 拆垫片 + 按 `06` 正典志统一周村长/季墨/苏禾/刘婶等全村 NPC ID 零串名 + 通过逻辑 `slot_id` 映射表接入 `SharedAssets/glb/synty-scene-kit/` 25 件精选 Synty 废土成品并守住 `--no-commercial` 回退 + 5 图自检目检，严禁触碰中台仓库与商业二进制进 Git、零自行 Git；完工投递 `R-GW-20261214-011-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 已完工并全量自检通过（`v0.2.10.0`，按纪律第 24 条 85 分反通胀基准自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-011-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 商业二进制进 Git/0 残留进程/0 自行 Git）：① 官方 `sync-ft-engine` 同步 `FTEngine v0.4.3.0`（36 模块 330 文件，`--check` 退出码 `0`），拆除 `v0.2.9.0` 游戏侧手写 GPU 计时/反侧墙/顶板地底后置覆写垫片，直连原生 `GpuTimerQueryRing`、`RenderDebugInspectorPanel`（0 KB 剥离）、`CameraSpringArm`+`SoulsCameraRig` 与 PC `MSAA 4x + EdgeLuma FXAA`，双口同步 `FtProfiler v2`（`gpu.source='timer_query'`，PC 试玩默认可玩视口 `93.3%`）；② 对齐《06-钢骨村核心NPC正典人物志》统一 8 位核心正典 `slot_id`（`npc_zhou_village_chief`/`npc_jimo_archivist`/`npc_suhe_engraver`/`npc_chenjie`/`npc_feng_hunter`/`npc_liushen`/`npc_luotuo`/`npc_wanglei`），周村长/季墨/苏禾严格独立零串名，补齐常驻长辈药剂师刘婶于 B04 晒药坪西侧（距北门洞 >3.2m 零挡路，全村常驻 11 / 抵达 14 位），兼容旧别称解析；③ 新增解耦真源 `src/config/assetSlotManifest.js`（256L）与零硬编码商业路径的 `src/render/SyntySceneKitMount.js`（315L），25/25 件 Synty 废土场景套件全部真实加载（`loadedTemplateCount=25, mountedCommercialInstances=48, sharedAtlasLoaded=true`，`flipY=false`/`SRGBColorSpace`/`roughness=0.84`/`AF=8x/4x`）并铺装钢骨村与村外 4 区块，`--no-commercial` 零 404 自动合批为单 `1 DC` 轮廓体（DC `80`）。验证：`node --check` 12/12、`node --test` **89/89 PASS（2.61s，含新增 `TC-V02100-01~04`）**、`sync-ft-engine --check` 0 漂移、`gate --check-legacy-shims` **0 违规（728 文件）/ 0 旧薄壳**、`ReleaseBundleAuditor` 0 KB 剥离、`startGame.bat` 纯 CRLF 无 BOM、双模式×双视口 4 轮显存 **`+0/+0`** 冒烟全绿（0 报错/0 404/`0px` 溢出）、7 张真机截图存 `tmp/v02100-selfcheck/` 逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261214-013 | [P0·圆桌 M-20261214-CAMERA-002·纯.md零改码] 评审 DESIGN-ENG-WORLD-CAMERA-002 v1.0（门洞/围栏实查 + 键鼠双模/锁敌切靶 + 猎头与Boss锁点 + 响应 PM #1~#4）
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-14 21:25
- **completed_at**: 2026-12-14 21:29
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-14_圆桌M-20261214-CAMERA-002_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，产出 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`，版本号保持 `v0.2.10.0`，零触碰中台仓库与同轮 QA，完工投递 `R-GW-20261214-013-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，版本号维持 `v0.2.10.0`，0 源码改动 / 0 触碰中台与同轮 QA / 0 自行 Git，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261214-013-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 1 页纸评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-魂系摄影机002-GW研发.md`：① 带精确行号实查钢骨村 `B01~B05` 门洞（`2.4~4.0m`）/门槛（B03 破窗 `0.55m`）/室内瘦柱与 9 段围栏，实锤 `FtWorldPipelineBridge.js:820` 误读 `seg.transform?.position` 致围栏 BLAS 堆于 `(0,0,0)`，给出 25 件 Synty 废土套件 `CAMERA_COLLISION`（6 件厚重体）vs `CAMERA_DITHER`（19 件细杆/路障/家具/枯树）精确归类；② 提出 PC 默认 `'drag'` + `Alt` 切 `'pointer_lock'`（`Esc`/`FTEditor [F1]`/弹窗/失焦自动退出+`120px` 钳制）、`[Q]`/中键统一锁敌与回正、`[Tab]`/`Shift+[Tab]` 确定性切靶（不抢滚轮缩放）及“微抖死区忽略+轻量俯仰微窥+超阈值切靶”微动语义；③ 明确四足蜘蛛猎头（`2001`, `h≈1.45m`）用单胸腹主锁点（`y=1.30m`）配合绕背，超矮小怪依赖抬升防遮挡，未来 `3.5~6.5m` 大型机甲 Boss 在 `C.1` 预留可选 `lockPoints[]` 多部位切点；④ 全面赞同 `DESIGN-ENG-WORLD-CAMERA-002 v1.0` 及 `PM #1~#4` 并附 GW 边界补强与 4 行 SWOT。

### [DONE] T-GW-20261215-003 | [P0·决策#70 Phase M5] FeiTuGameWorld v0.3.0.0：软归档退役 vendor/ 切三层零拷贝 + 零妥协实战磨练 FTEngine v0.5.3.0 全家桶
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:10
- **dispatched_at**: 2026-12-15 15:10
- **completed_at**: 2026-12-15 15:35
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策70_PhaseM5_GW_v0.3.0.0零拷贝与FTEngine3实战磨练.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.2.0` + `FTEngine v0.5.3.0` 已 M1~M4 封版！按 `SPEC-ENG-ROBUSTNESS-001` 首顺位 `R1~R8` 一票否决红线交付 **`FeiTuGameWorld v0.3.0.0`**：1）将 `vendor/FTEngine` & `vendor/FTCommonTools` 软归档 `.trash/`（0 物理删除），全仓 123 处引用 + `tools/anim-blend-editor.html` 切换 `@ft/engine/*` & `@ft/common/*` 真零拷贝 + `StaticDevServer virtualMounts/injectImportMap` + `FtWorkspaceLoader.mjs` + `WebBundlePackager --release`（`editor/ === 0 B`）+ `SourceCopyGuard --forbid-vendor-copy === 0`；2）零妥协真上屏实装 `FT_PBR` + 物理球体摄影机 v2.1 + GPU `AnimTexture`（50 骨人形 & 71 骨机甲 `float32` + `rigid_procedural` 免黄警）+ `FT Statistics` UE 指令台 + `FTEditor` 非发布态默认常驻（0 `--` 空壳）；3）全量 `npm test` + 5 张自检图亲眼目检 + 如实汇总任何引擎实战问题，严禁触碰中台仓与 `GameDesign/`；完工投递 `R-GW-20261215-003-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #70 Phase M5 `FeiTuGameWorld v0.3.0.0` 已全量完工并通过 `R1~R8` 审计与 6 张真机截图目检（自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-003-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库与 `GameDesign/` / 0 物理删除 / 0 自行 Git）：① **R1 零拷贝彻底落地**：将 `vendor/FTEngine`、`vendor/FTCommonTools`、`ft-engine.sync.json` 与 `tools/sync-*.mjs` 软归档至 `.trash/2026-12-15_v0300_retired_vendor_copies/`（保留离线 `vendor/three` & `vendor/jsm`）；全仓 37 文件 103 处导入切 `@ft/engine/*` & `@ft/common/*`；`index.html` & `tools/anim-blend-editor.html` 同步 importmap；`tools/dev-server.mjs` 直调 `VirtualMountAndImportMap.js` 挂载 `/@ft-engine` & `/@ft-common`；新增根目录 `package.json`（`FtWorkspaceLoader.mjs`，0 `node_modules`）与 `tools/build-release.mjs`（`WebBundlePackager.js` 打包 `tmp/dist-web-v0300-final`，313 文件 / 5.52MB）；`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（842 文件）/ 0 旧薄壳**，`bundle` 审计 **`editor/ === 0 B`、131 引用 0 悬空 PASS**；② **零妥协实战磨练 `FTEngine v0.5.3.0` 全家桶**：新增 `src/render/FtPbrAndAnimIntegration.js`（415L）与 `src/render/NpcGpuVatFactory.js`（142L），钢骨村/25 件 Synty 套件/角色/71 骨机甲全量 `FT_PBR` 真上屏（`convertedCount=94, activeTextureUnits=15<=16, interiorFloor=0.26`）；修复 `FtWorldPipelineBridge.js:820` 围墙 `seg.position` BLAS 漏洞并分流 `4.1 CAMERA_COLLISION` vs `4.2 CAMERA_DITHER`，`cam.DebugSphere 1` 门口球体可视化实拍 PASS；主角/全村 50 骨村民（迁入 `SharedBoneTexturePool` GPU VAT）/71 骨机甲（`auto→float32`）接入 `CharacterAnimationComponent`，非骨骼 Forma 刚体标注 `rigid_procedural`（实机 `stat anim`: **`20 / 0 / 11 · OK`** 零黄警）；`FeiTuEditorHost.ft-editor.dev.js` 默认常驻原生 `mountFtDevToolsDefault` + `FT Statistics`（**`98 / 98 / 70.3k`、0 `'--'` 空壳**、桌面 HUD 零叠压）；③ **验证与中台上报**：`npm test` **94/94 PASS（2.50s，含 `TC-V0300-01~05`）**、双模 4 轮官方 `smoke` 全绿（商资 `1280×800` FPS `40.6` DC `98` / `390×844` FPS `60.0` DC `78`；`--no-commercial` FPS `60.0/59.5` DC `80/63`，`0 Err / 0 HTTP>=400 / 0px 溢出`）、`startGame.bat` 933B 纯 CRLF 无 BOM、6 张真机图存 `tmp/v0300-selfcheck/` 逐张 `read_file` 目检 PASS，并如实在工单与回执中上报 3 项中台实战问题（`[P0]` `FtPbrMaterialAdapter.js:172` 遗漏 `prevCacheKey` 致 8槽/4槽 VAT 着色器缓存冲突崩溃、`[P1]` `FtStatisticsOverlay.js:312` 后效 Blit 后误报 `1 DC`、`[P2]` `mountFtDevToolsDefault.js:121` 抽屉展开未刷新 `pbrStatusEl`）。

### [DONE] T-GW-20261215-001 | [P0·圆桌 M-20261215-ARCH3·纯.md零改码] 评审 FTEngine 3.0 总案、球体摄影机 v2.0、FT_PBR/AnimTexture 真上屏与零拷贝退役 vendor/
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 13:00
- **completed_at**: 2026-12-15 13:05
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_圆桌M-20261215-ARCH3_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，产出 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`，版本号保持 `v0.2.10.0`，零触碰中台仓库，完工投递 `R-GW-20261215-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 `Next Plan`，版本号维持 `v0.2.10.0`，0 源码改动 / 0 触碰中台仓库 / 0 自行 Git，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 1 页纸评审文档 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`：① 实查 GW 全仓 `123` 处 `vendor/` 引用（`FTEngine` 90 + `FTCommonTools` 33）、根目录无 `package.json` 现状、双 HTML `importmap`（`index.html` + `tools/anim-blend-editor.html`）及 `dev-server.mjs`/`startGame.bat` 零拷贝切仓清单与独立克隆提示建议；② 预判 `convertSceneToFtPbr` 接入 25 件 Synty 套件 + 71 骨机甲 + 6 件自建 GLB 的 4 大暗坑（`forward=15/16` 槽位红线、多重 `onBeforeCompile` 冲突须原生内置宏、`InstancedMesh/vertexColors/DoubleSide/flipY=false` 与室内亮度底线、71 骨自阴影偏移），补提 5 条 `FT Statistics` 高频指令（`stat slots`/`r.Weather`/`r.InteriorFloor`/`world.Tp`/`anim.Inspect`/`asset.Slots`）；③ 明确 50 骨人形（含 14 CPU NPC 迁 GPU VAT）、71 骨机甲（支持 `<=128` 骨+GPU↔CPU IK/Ragdoll 零跳变）及非蒙皮四足蜘蛛 Forma（`rigid_procedural` 免误报黄警）接口需求，确认 `CAMERA-002 v2.0` 锁 `PM-ARCH3 #3` 后对 GW 零盲区并提醒机甲 `pivotHeight` 保持可配（`2.25m` 胸肩而非 `3.35m` 总高）；④ 逐条表态 `ARCH-3.0`、`CAMERA-002 v2.0` 与 `PM-ARCH3 #1~#6` 并附 4 行 SWOT。

### [DONE] T-GW-20261215-005 | v0.3.0.0 极速定向热修：一次性清零 SP-32（F1 双重翻转）与 SP-33（离线包本地静态服 404）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 15:52
- **completed_at**: 2026-12-15 15:55
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策70_v0.3.0.0_热修SP32与SP33.md`
- **detail**: QA R1 终验（T-GW-20261215-004）实锤 2 项本仓 5 分钟可根治 P1（详见 ticket_file）：① SP-32：src/main.js:504-513 与引擎 mountFtDevToolsDefault.js:136-142 双重监听 F1 致键盘按 F1 同帧翻转失效——请去重 F1 监听（dev-resident 态交由 mountFtDevToolsDefault 唯一接管，仅保留 preventDefault，且不破坏 ?ftEditor=1 工作台）；② SP-33：build-release.mjs 产出的离线包在本地静态服打开时因 isLocalDevHost 发 1 条 HTTP 404（FeiTuEditorHost.ft-editor.dev.js）——请在 build-release.mjs 注入 window.__FT_RELEASE_BUNDLE__ = true 并在 src/main.js 识别后彻底跳过 dev editor 动态加载；③ 顺手清理 FeiTuEditorHost.ft-editor.dev.js:3 旧 vendor 注释。补回归单测、复跑 npm test + gate --forbid-vendor-copy + 纯静态服离线包 0-404 与真键盘 F1 往返实测后，投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/GameDesign/自行 Git，严守 src/main.js <= 600L）！
- **reply**: ✅ 已 5 分钟极速一次清零 `SP-32`、`SP-33` 与旧注释（自评 **`90/100`**，工单已置 `[REVIEWING]`，已投递 `R-GW-20261215-005-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `GameDesign/` / 0 物理删除 / 0 自行 Git，`src/main.js` 595L `<= 600L`）：① `SP-32` 去除 `src/main.js` 已挂载态重复 `devEditorHandle.toggle()`（仅保留 `preventDefault()` 与未挂载态按需拉起），真实 CDP 键盘 `F1` 实测 `dev-resident` `false→true→false` 与 `?ftEditor=1` 工作台 `true→false` 均一次 PASS；② `SP-33` `tools/build-release.mjs` 向离线包 `index.html` 注入 `window.__FT_RELEASE_BUNDLE__ = true;` 且 `src/main.js` 双保险识别 `__FT_RELEASE_BUNDLE__` / `./_ft_engine/` 彻底短路 dev editor 加载，重打 `tmp/dist-web-v0300-sp33`（`bundle` ✅ PASS，`editor/ === 0 B`），纯静态本地服 `127.0.0.1:5276` 打开并按 `F1` 实测 **`0 ConsoleErr / 0 PageErr / 0 HTTP 404`**；③ 清理 `FeiTuEditorHost.ft-editor.dev.js:3` 旧 `vendor/FTEngine/editor/*` 注释，补 `TC-V0300-06` 回归单测，`npm test` **95/95 PASS**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（842 文件）**，2 张验证图存 `tmp/v0300-hotfix/` 逐张目检 PASS。

### [DONE] T-GW-20261215-006 | [P0·决策#73] FeiTuGameWorld v0.3.1.0：全装实作「钢骨村 10 分钟真 MVP 魂系箱庭(20m 地下室真 3D 巨鼠 Boss)」+ 实装 FTEngine v0.5.5.0 & 1024 面 v3 3 NPC
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 18:22
- **dispatched_at**: 2026-12-15 18:22
- **completed_at**: 2026-12-15 18:46
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策73_GW_v0.3.1.0_10分钟真MVP箱庭与FTEngine_v0550全装实测.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.3.0` + `FTEngine v0.5.5.0` + 1024 面零破面 3 NPC + 普通变异鼠 & 地下室巨鼠 Boss 及 28 骨 5 动作已全部封版就绪！按 `GD-GW-SOULS-MVP-072` 与 `R1~R8` 一票否决交付 **`FeiTuGameWorld v0.3.1.0`**：1）实装东村口锁门→暖笼灯穿 `B05→B04(伏击鼠#1)→B02(弹簧钢砍刀+单向捷径)→B03(伏击鼠#2)→B01(1024面周村长30字交代)→20×20×5.8m 宽阔地下室真 3D 巨鼠 Boss 5 招搏杀→取钥匙返村口远眺 719 机甲伏笔`，前期锁纯人类单兵装备；2）拆 Phase M5 临时垫片、拆 `src/main.js` 远离 `600L`、接入 `PlayerInputComponent` 6 层栈 + `LayeredActionCombatComponent` 0ms 轻攻转蓄力 + `FTAT v2` + `ReleaseDevAndDocsAuditor` `0 B` 剥离；3）全量 `npm test` + 6 张实机图目检，零触碰中台仓与自行 Git；完工投递 `R-GW-20261215-006-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #73 **`FeiTuGameWorld v0.3.1.0`** 全量完工并经 99 项单测、双模无头冒烟、`ReleaseDevAndDocsAuditor` 与 6 张实机截图逐张目检 PASS（自评 **`91/100`** 含 `W1~W3` 与 `Next Plan`，工单已置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261215-006-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 物理删除/0 自行 Git）：① **钢骨村 10 分钟真 MVP 魂系箱庭闭环（`GD-GW-SOULS-MVP-072`）**：新增 `SteelboneSoulsMvpDirector.js`（366L）、`BasementRatBossSystem.js`（286L）与 `BasementArenaAndCustomAssetsRenderer.js`（378L），实装东门锁闭 `(84,0,26)` → 6 盏暖光笼灯单线穿屋（`B05` 撬棍/盐水瓶 `[R]` → `B04` 护腕/碎纸 #1/伏击鼠 #1 → `B02` 弹簧钢砍刀 `1/2` 切武器 + `SHORTCUT_EAST_GATE` 单向捷径 → `B03` 伏击鼠 #2 北窗偷袭 `1.5×`/磨刀石/碎纸 #2 → `B01` 1024 面周村长 27 字交代）→ **`20m×20m×5.8m` 宽阔地下室真 3D 巨鼠 Boss 5 招搏杀**（`HP 420 / P2 210 / 4 柱撞柱昏迷 / Tab 切胸头锁点 / 75 处决 / 掉钥匙`）→ 开东门远眺东北 719 基地与巨型机甲剪影；前期严格锁死纯人类装备（按 `M` 提示前往 719 获取）；② **`FTEngine v0.5.5.0` 全装拆垫片 + 1024 面 v3 3 NPC + 28 骨变异鼠**：拆除 Phase M5 `ftAnimPrevCacheKey` 与 `metricsAwareRenderer` 垫片直连引擎原生修复（`FT Statistics` 真报 `137 / 137 / 91.0k`、`15/16 OK`、`23/0/11 OK`）；`src/main.js` 拆至 `228L` 并新增 `PlayerInputBootstrap.js`（328L）接入 6 层无冲突 `PlayerInputComponent` + `LayeredActionCombatComponent`（`0ms` 轻攻转蓄力、0 额外纹理槽、`FTAT v2` 校验通过）；周村长/季墨/苏禾热切 1024 面零破面 v3 GLB（`NpcGpuVatFactory.js` 支持多原语保留原生 1024px 贴图 + `scaleIndependentRotationOnly` 驱动 3.77m 巨鼠 Boss 28 骨 5 动作，`--no-commercial` 零 404 兜底）；归档 `UnityStatsProfilerPanel.js` 至开发态 `*.ft-editor.dev.js`，`build-release` + `ReleaseDevAndDocsAuditor` 实证 `editor/docs/*.md === 0 B`；③ **验证与中台实战回报**：`npm test` **99/99 PASS（4.28s）**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（475 文件）**、双模式冒烟全部 `0 Err / 0 HTTP>=400 / 0px 溢出`、`startGame.bat` 纯 CRLF 无 BOM、6 张真机图存 `tmp/v0310-selfcheck/` 目检全绿；实测反馈 1 项引擎边界防呆（`FtPbrMaterialAdapter.js:177` 链入预挂 `StandardMaterialDitherInjector` 致 `uFtDitherOpacity` 重定义，GW 侧已改先 `FT_PBR` 后直绑解决）并表态支持 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`。

### [DONE] T-GW-20261215-008 | v0.3.1.0 极速定向热修：一次性清零 SP-35（B04 旧蟑螂）、SP-36（开东门机甲误导文案）与 SP-37（下梯铁梯挡屏）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-15 19:05
- **completed_at**: 2026-12-15 19:11
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-15_决策73_v0.3.1.0_热修SP35至SP37.md`
- **detail**: QA R1 终验（T-GW-20261215-007）实锤 3 项本仓 5 分钟可根治的高体感 P1（详见 ticket_file）：① SP-35：souls_10min 模式下清退/不刷新 B04 原有 4 只旧辐射蟑螂，让伏击变异鼠 #1 独享 B04 1v1 舞台（兼顾既有单测零回归）；② SP-36：修复 src/ui/ApocalypseHudController.js:390-391，souls_10min 且 !isMechPilotAllowed() 时无论东门是否开启固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」，严禁出现「按 M 切换东风-07」；③ SP-37：将地下室北侧铁梯靠北墙偏左安置（如 x=46.2, z=62.15 避开中轴相机）并入 CAMERA_DITHER，下梯落点前移至 (50,-6,65.8) 面朝巨鼠 Boss，确保下梯第 1 帧 100% 无遮挡直面巨鼠；④ 顺手提质 SP-38（初始徒手态隐藏手部双械，拾撬棍/砍刀后显式挂出）。补回归单测、复跑 npm test + gate --forbid-vendor-copy + 拍 3 张同位图存 tmp/v0310-hotfix/ 逐张目检后投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/GameDesign/自行 Git）！
- **reply**: ✅ 5 分钟极速定向热修一次清零 `SP-35 / SP-36 / SP-37 / SP-38`（自评 **`93/100`** 含 4 行 SWOT，工单已置 `[REVIEWING]`，已投递 `R-GW-20261215-008-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台与 `GameDesign/` / 0 物理删除 / 0 自行 Git）：① `SP-35` `WastelandCombatSimulation.js` 在 `souls_10min` 模式下跳过刷新 B04 诊所 4 只旧辐射蟑螂（`sandbox` 零回归），实机 `roachCount===0`、`RigidProc` 由 `11→7`，伏击鼠 #1 独享 1v1 舞台；② `SP-36` `isMechPilotAllowed()` 接入 `soulsMvpDirector.checkMechPilotGate()` 且 `ApocalypseHudController.js` 在 `souls_10min && !isMechPilotAllowed()` 下无论东门是否开启固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」；③ `SP-37` `BasementRatBossSystem.js` 将北侧铁梯偏西靠墙 `(46.2,-6,62.15)`、`BasementArenaAndCustomAssetsRenderer.js` 纳入 `CAMERA_DITHER`、下梯落点前移 `(50,-6,65.8)` 且监听 `'basementEntered'` 第 1 帧相机正对巨鼠 Boss `(50,-6,75)`，实拍 100% 无遮挡；④ `SP-38` `WastelandSceneRenderer.js` 徒手隐藏手部双械（`handRVis=false, handLVis=false`），拾撬棍/砍刀后显式挂出对应武器。验证：新增 `TC-V0310-05`，`npm test` **100/100 PASS（4.44s）**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（475 文件）**、3 张同位验证图存 `tmp/v0310-hotfix/`（`0 Err / 0 HTTP>=400`）逐张 `read_file` 目检 PASS。

### [DONE] T-GW-20261216-001 | [P1·圆桌 M-20261216-TOUCH-SINGLE-BTN·纯.md零改码] 审评单主钮触屏操控(竖屏防误砍/底缘翻滚/Boss情境仲裁/自动防御公平边界)
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P1
- **created**: 2026-12-16 00:12
- **dispatched_at**: 2026-12-16 00:12
- **completed_at**: 2026-12-16 00:16
- **write_domain**: dev:review
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_圆桌M-20261216-TOUCH-SINGLE-BTN_GW研发评审意见.md`
- **detail**: 详见独立工单 `ticket_file`（严格纯 `.md` 零改码，版本号维持 `v0.3.1.0`，零触碰中台仓库：实查 `FeiTuGameWorld` `390×844` 触屏/魂系战斗与地下室巨鼠 Boss 代码，逐条回应 `PM-TOUCH-V11 #1~#6`，落盘 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`，零盘符、零自行 Git，完工投递 `R-GW-20261216-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯 `.md` 零改码完工（自评 **`90/100`** 含 `W1~W2` 与 4 行 SWOT，版本号维持 `v0.3.1.0`，0 源码改动 / 0 触碰中台仓库 / 0 盘符 / 0 自行 Git，工单置 `[REVIEWING]`，已原子投递 `R-GW-20261216-001-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）：已落盘 45 行 1 页纸意见 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-单主钮触屏与分层辅助-GW研发.md`：① 实查 `index.html:196-244`、`style.css:795-862`、`PlayerInputBootstrap.js:136,148,217-223` 及 `InputMappingContextStack.js:180-184`，实锤右区 6 钮拥挤/缺药瓶 DOM/缺 `pointerId` 隔离与 L0 `injectVirtualButton` 亚帧吞键真缺陷；② 逐条表态 `PM-TOUCH-V11 #1~#6`，拍板竖屏零灰区三态（`<220ms` Tap / `>=220ms` Charge / `>=14px` 推杆）+ 横屏/Pad 保 `0ms` + 主钮本体起手快划翻滚（`>=42px & (>=720px/s || <=140ms)`），补齐 `OPTICS_SCOPE (220)` 自动隐让，固化 `smartContextAction` 4 级优先级与 `autoGuardOnIdle` 对巨鼠 Boss 5 招可防/不可防白名单，并给出 GW 3 步净减约 `~120L` 最小接入与旧触屏壳退场清单。

### [DONE] T-GW-20261216-002 | [P0·决策#77 Wave 3] FeiTuGameWorld v0.3.2.0：实装 FTEngine v0.5.7.0 废土科幻极简单主钮触屏 UI + v1.2 终极键位 + 自动防御/跳跃/草丛潜行并退役旧 6 钮壳
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 18:58
- **dispatched_at**: 2026-12-16 18:58
- **completed_at**: 2026-12-16 19:20
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策77_GW_v0.3.2.0_实装废土科幻触屏UI与v12全量输入.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.5.0` + `FTEngine v0.5.7.0` 已推仓、人类已审定废土科幻极简触屏 UI！按 `R1~R8` 一票否决交付 **`FeiTuGameWorld v0.3.2.0`**：退役旧 6 钮触屏壳与 `setTimeout` 垫片，接入 `TouchSingleButtonOverlay`（PC 0 误弹、`UI_MODAL`/`OPTICS_SCOPE` 自动隐让、`390×844` & `768×1024` 0 溢出）+ `TouchContextIntentResolver`（含地下室巨鼠 Boss 5 招可防/不可防白名单）+ `EnvironmentMobilityAssist`（自动跳跃/下落重击/草丛潜行）+ `v1.2` 键位（`<0.35s` 弹起喝药/`>=0.35s` 切药），全量 `npm test` + 5~6 图目检，零触碰中台与 `ArtDirection/`、零自行 Git；完工投递 `R-GW-20261216-002-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #77 Wave 3 **`FeiTuGameWorld v0.3.2.0`** 已全量完工并通过 104 项单测、合规门禁、离线包 `0 B` 审计、双模冒烟与 6 张三视口真机截图逐张目检（自评 **`91/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-002-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库/0 物理删除/0 自行 Git）：① 彻底退役旧 6 钮壳（`#mobile-joystick-zone`/`#mobile-action-cluster`/`FloatingJoystickListener`/`bindTouchEdgeButton`/`setTimeout` 垫片），拆出 `DevEditorLazyLoader.js`（92L）守住全部核心模块 `<= 500L`，保留触屏态右缘精简 3 键（`械/镜/扫`，PC 零露出）并当场修净 Pad `768×1024` 罗盘与键盘卡叠压；② 全装接入 `FTEngine v0.5.7.0` `TouchSingleButtonOverlay`（PC `1280×800` 默认 `display:none` 0 误弹、`390×844` 竖屏单主钮 + `STIM` 药钮、`768×1024` Pad 强制 `tablet_dual_hand`、`UI_MODAL`/`OPTICS_SCOPE` 自动隐让、UE 指令台 `input.TouchOverlay`/`AutoGuard`/`AutoJump` 直连）；③ 新增零 GC `src/core/TouchAssistOrchestrator.js`（277L）直连 `TouchContextIntentResolver`（4 级 `smartContextAction` + 巨鼠 Boss 5 招可防/不可防公平白名单、精力消耗/破防硬直/手动 `GuardCounter` 窗）与 `EnvironmentMobilityAssist`（自动跳跃/下落重击/钢骨村 5 处草丛 `0.30×` 潜行降侦测与 `0ms` 退出）；④ 落实 `v1.2` 键位（`Z/C` & `←/→` 切武器零串扰、`R`/`STIM` `<0.35s` 弹起喝药 / `>=0.35s` 切药、`AIM_ZOOM` 望远镜滚轮变焦）；⑤ 验证：`npm test` **104/104 PASS**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（500 文件）/ 0 旧薄壳**、`bundle` **PASS（342 文件、`editor/docs/*.md === 0 B`）**、双模 `smoke` 全绿（`0 Err / 0 HTTP>=400 / 0px 溢出`）、`startGame.bat` 纯 CRLF 0 BOM、6 图存 `tmp/v0320-selfcheck/` 目检全绿；明确推荐中台 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]`**。

### [DONE] T-GW-20261216-005 | v0.3.2.0 3 分钟纯 CSS 极速热修：清零 SP-41（Pad 顶部罗盘叠任务卡）与 SP-42（宽屏触屏压状态卡/Boss 血条）
- **from**: PM_Ops_FeiTuGameWorld
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 19:33
- **completed_at**: 2026-12-16 19:36
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策77_v0.3.2.0_热修SP41与SP42.md`
- **detail**: QA R1 三视口终验（T-GW-20261216-004）仅检出 2 项本仓纯 style.css 排版 P1（详见 ticket_file）：① SP-41：Pad 768×1024 ?touchSim=1 下 #hud-objective-compass (top:188px) 与左上任务卡重叠 70.0×16.8px，请调至 top:214px（并顺移区域横幅）令 DOM 重叠面积 === 0；② SP-42：宽屏 1280×800 触屏态 [data-touch-overlay-visible="true"] 下 STIM+单主钮压死右下状态卡且底缘 EVADE 压 Boss 血条底沿，请用纯 CSS 让宽屏触屏态右下状态卡让位（兼顾有/无 body.ft-devtools-active 均零叠压）并将 Boss 血条抬升至 bottom:74px（距 EVADE >=10px），确保 PC 默认态与 390×844 零回归。补回归断言、复跑 npm test + gate + 2 张同位图（存 tmp/v0320-hotfix/ 并打印 DOM 重叠 === 0）逐张目检后投递回执至 inbox-PM_Ops_FeiTuGameWorld.md（严禁触碰中台/ArtDirection/自行 Git）！
- **reply**: ✅ 3 分钟纯 CSS 极速热修一次清零 `SP-41` 与 `SP-42`（自评 **`94/100`** 含 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-005-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，仅改 `style.css` 与单测，0 触碰中台与 `ArtDirection/` / 0 物理删除 / 0 自行 Git）：① `SP-41` `style.css` Pad 媒体查询将 `.objective-compass` 下移至 `top: 214px`、`.region-banner` 顺移至 `280px`，实机 `768×1024 ?touchSim=1` 实测 `compass.top - prologue.bottom = +9.22px >= 8px`，全部 6 组 DOM 重叠面积 **`0 px²`**；② `SP-42` `style.css` 为宽屏触屏激活态（`[data-touch-overlay-visible="true"]`）增配 `body.ft-devtools-active` 下 `.economy-panel` 让位至左侧任务卡下方（`top: 230px; left: 16px; width: 316px`）与工具条下移至 `FT Statistics` 下方（非开发态稳居右上），并将 Boss 血条抬升至 `bottom: 74px`（实测 `dodge.top - boss.bottom = +32px >= 10px`），有/无开发态 17 组 DOM 重叠面积全部 **`0 px²`**；③ 补齐 `TC-V0320-05` 回归断言，`npm test` **105/105 PASS**、`gate --forbid-vendor-copy --check-legacy-shims` **0 违规（500 文件）**、2 张同位图存 `tmp/v0320-hotfix/`（`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`）逐张 `read_file` 目检 PASS！

### [DONE] T-GW-20261216-009 | [P0·决策#81 轻3A拂晓冲刺 Wave 2 压轴] FeiTuGameWorld v0.4.0.0：林川+Batch2换装 / UE5相机运动动画四件套 / 轻3A残阳去灰盒与地下室电影级重塑 / 打击感六件套 / 全端60+ FPS
- **from**: PM
- **to**: Dev_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-16 23:27
- **dispatched_at**: 2026-12-16 23:27
- **completed_at**: 2026-12-16 23:59
- **write_domain**: code
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-16_决策81_GW_v0.4.0.0_轻3A全面精修与UE5手感及60帧达标.md`
- **detail**: 详见独立工单 `ticket_file`（中台 `FTCommonTools v0.1.5.2` + `FTEngine v0.5.9.0` + `SharedAssets` Batch 2 四角色含 `hero_linchuan.glb` / `weapon_linchuan_machete.glb` / 冯老伯枯瘦版 已全线推仓就位，本项目 `GD-GW-LIGHT3A-081` & `ART-GW-LIGHT3A-081` 已收齐！严格按 `R1~R8` 与 `PM_Ops_GW` 4 条合流裁决交付 **`FeiTuGameWorld v0.4.0.0`**：① 热替换主角林川+半熔砍刀+陈姐/罗拓/冯老伯（守望位微含胸）彻底去光头占位；② 全装接入 `FTEngine v0.5.9.0` UE5 双预设（默认 `souls_weighty` `0ms` 热切 `tactical_lyra` + 5 态相机 + 25cm 台阶抗抖 + 主角专属 Two-Bone Foot IK / 群怪 0 CPU IK + `FeelTuningInspectorPanel` 0 B 剥离）；③ 残阳废土光影 + 4-Splat 去灰盒 + 1-DC 枯草/暖笼灯 + 20m 地下室彻底删粉色方块与死白锥改战术危险环/巨鼠红目/柔边非加色体积光与浮尘；④ 打击感六件套+8 类 WebAudio 音效+B05 提前砍刀；⑤ 地上地下互斥剔除+铁梯 1 DC+SceneKit 分桶合批+LOD1/2+1024/512 阴影+滞回 DRS，硬达标 **PC `DC<=75` / Pad `<=65` / Mobile `<=55` 全端 `>=60 FPS`**！全量单测+门禁+离线包 0-404+6 图目检，0 触碰中台/0 自行 Git；完工投递 `R-GW-20261216-009-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 决策 #81 轻 3A 拂晓冲刺 **`FeiTuGameWorld v0.4.0.0`** 五大支柱已全量完工并通过 109/109 单测、0 违规门禁、离线包 `0 B` 审计、双模式冒烟与 6 张全商资高清截图逐张目检 PASS（自评 **`92/100`** 含 `W1~W2` 与 4 行 SWOT，工单置 `[REVIEWING]`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261216-009-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 触碰中台仓库 / 0 物理删除 / 0 自行 Git）：① **林川 + Batch 2 换装**：落盘 `assets.deps.json`，热替换 `hero_linchuan.glb`（主体 + 1024 面精细脸部 + 50 骨蒙皮哑光 `#B62822` `Socket_Cape` 彻底淘汰光头与红纸条）+ `weapon_linchuan_machete.glb` + `npc_chenjie.glb` / `npc_luotuo.glb` / `npc_feng_hunter.glb`（迁东村口晴日守望位 `(60.5,0,38.5)` 微含胸、停长巡逻），`--no-commercial` 零 404 完好；② **UE5 相机+运动+动画四件套**：新增 `Ue5FeelOrchestrator.js`（283L），默认 `souls_weighty` 支持 `0ms` 热切 `tactical_lyra` 并持久化 `SaveSystem`，接入 5 态 `CameraMode` / 25cm 台阶抗抖 / **仅主角 Two-Bone Foot IK**（群怪 `crowdCpuFootIkCount === 0`），开发态 `FTEditor` 挂载 `FeelTuningInspectorPanel`（`--release` 物理剥离 `0 B`）；③ **轻 3A 残阳去灰盒 + 20m 地下室重塑**：新增 `Light3aEnvironmentAndCullingHelper.js`（385L）并重写 `BasementArenaAndCustomAssetsRenderer.js`（496L），22° 残阳 + 线性暖尘雾 + `wasteland_dusk_battle` LUT + 拆灰饼露 4-Splat 地表 + 1-DC 枯草/暖笼灯；地下室删粉色方块/死白锥改柔边非加色体积光 + 72 浮尘 + 1-DC 铁梯 + 巨鼠红目 + 1-DC 战术危险环，**全 `src/render/` 严格零 `THREE.AdditiveBlending`**；④ **打击感六件套 + 8 音效 + B05 提前拿刀**：B05 提前拎半熔砍刀（`14/24`）+ B02 车床淬刃（`18/34` 熔铁橙刀光）、`0/45/75/180ms` 顿帧、单 `AudioContext <= 1` 8 类音效与零 `backdrop-filter`/零重叠熏黑 HUD；⑤ **三端 DC 硬达标**：超级合批 + 地上/地下互斥剔除 + LOD1 + `1024/512` 阴影 + 池化点光 `<=4/3/2` + 滞回 DRS，实测 **PC `68 DC`（地下室 `34 DC`）、Pad `57 DC`（重叠 `0 px²`）、Mobile `49 DC`**，109/109 单测、`gate` 0 违规（526 文件）、`bundle` 352 文件 PASS、纯静态服离线包 `0-404`、6 图存 `tmp/v0400-selfcheck/` 目检全绿；推荐中台 `FTEngine v0.5.9.0` + `FTCommonTools v0.1.5.2` 晋升 `[BATTLE_TESTED]`。
