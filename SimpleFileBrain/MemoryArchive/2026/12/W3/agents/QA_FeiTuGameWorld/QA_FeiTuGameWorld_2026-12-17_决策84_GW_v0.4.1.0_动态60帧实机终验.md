# 工单：`T-GW-20261217-009`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#84 战线B终验] FeiTuGameWorld v0.4.1.0 动态60帧实机严测（0插地/0钻顶/0抽搐/0慢转/暂停3D点选 + FT_PBR AB对比 + 多子网格VAT + 老头环锁怪 + FTEngine v0.6.1.0定级）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-17 15:05`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_471152b9`

---

## 内容

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #84 战线 B 纯工程根治版 **`FeiTuGameWorld v0.4.1.0`**（`T-GW-20261217-008`，PM 初验 `91/100`：`115/115 PASS`、`gate` 563 文件 0 违规、`ENG=f10ece2(dirty=0)`、`CT=7259683(dirty=0)`、`startGame.bat` 933B 纯 CRLF）。
请以严苛反护短玩家视角执行 **动态 60 帧实机终验**（所有实拍存 `tmp/qa-v0410-r1/`，**100% 逐张 `read_file` 亲眼目检**，严格 0 业务改码 / 0 触碰中台仓库 / 0 残留进程 / 0 自行 Git），确认 0 P0 / 0 高体感 P1 后签发放行单口发布，并给出 **`FTEngine v0.6.1.0` (`f10ece2`)** 独立定级意见！

### 二、六大独立硬门禁（逐项给量化实测数据 + 同位截图铁证）
1. **门禁 #1 — Unity 风格 `FTEditor` 真冻结、3D 点选、AB 材质对比与发行包 `0 B` 剥离**：
   - 点击 `Pause` 连续观测 10 帧确认 `frozenDelta === 0`（动画与仿真真正冻结）；点击 `Step` 精确推进 1 帧；开启 `Col` 确认 42+ 静/动态碰撞体线框可视；
   - **暂停态在 3D 视口真实鼠标点击拾取建筑**，验证左侧 `SceneGraph Outliner` 与右侧 `Inspector` 双向联动高亮；点击 Inspector **`AB 对比 Standard`** ↔ `FT_PBR` 并截图同位对比（**重点目检 PM 初验关注点：室外 `B01/B02/B04` 90° 墙角锐利明暗交界是否自然，且建筑背光暗面与人物背光面是否可读不死黑！**）；随后点击 `Play` 继续跑动确认无任何暂停/材质/点选状态残留；
   - 4 轮反复开关编辑器与 `Col` 显存 `+0/+0`；构建离线包并起纯静态 `127.0.0.1` + 真 `F1` 实测：`editor/ === 0 B`、`window.__ftEditor === undefined`、`0-404`。
2. **门禁 #2 — 60 帧动态硬实测：主角 Y 轴 0 抽搐 + NPC 0 缓慢自转 + 相机 0 自动旋**：
   - 静止态用鼠标 360° 环绕旋转相机连续采样 **60 帧**：硬断言 `maxBodyPivotY === 0`、`maxHeroYawDelta === 0`；
   - 连续采样全村常驻站岗/坐姿 NPC（周村长/季墨/苏禾/陈姐/罗拓/丁兰等）**60 帧**：硬断言非交互态 `maxNpcSpin === 0`（对话交互时仍正常平滑面向玩家）；
   - 自由探索态松开鼠标直跑/斜跑/急停连续 **60 帧**：核验 `enableAutoFollowYaw === false` & `enableAutoRecenter === false`，相机偏航角严格 `0` 自动回正漂移！
3. **门禁 #3 — 60 帧动态硬实测：多子网格 GPU VAT 跑步 & 360° 翻滚 0 错位撕裂**：
   - 实测奔跑（`Run`）与 360° 前肩滚（`Roll`）中段定格高清实拍并 `read_file` 目检，确认林川躯干/1024 面头部/50 骨红披风及多子网格 NPC 100% 锁步零拉扯变形，`FT Statistics` 显示 `GPU VAT / CPU Skin = OK`。
4. **门禁 #4 — 60 帧动态硬实测：相机 0 插地 / 0 钻门顶 / 0 屋顶突变**：
   - 室外低俯仰极限仰视 + B05 西斜坡登塔往返 + B01/B02/B05 门口进出斜拉相机连续采样 **60 帧**：硬断言室外及斜坡 `camY >= groundY + 0.30m`（0 插地）、B01/B02/B05 门口 0 钻穿门顶横梁、拉远经过屋顶无剧烈单帧跳变（记录最大单帧距离/高度跳变值），实拍门口与低俯仰/斜坡关键帧目检。
5. **门禁 #5 — 20m 地下室艾尔登法环锁怪实机体验**：
   - 进入 `B01` 20m 地下室锁定 3.2m 巨鼠 Boss，实测绕圈走位 + 近身 `<=2.2m` 防甩头 + `Tab` 切 `lock_chest↔lock_head` + 脱锁 0 跳变；确认 `lockOnBothInSafeBox === true`、地下室 `DC <= 40`、`avgLuma >= 0.24`、排水格栅过曝 `0.00%`，实拍锁怪帧目检。
6. **门禁 #6 — 纯工程边界、三端性能/DOM 零回归与 `FTEngine v0.6.1.0` 独立定级**：
   - 核验严格 0 改动钢骨村地形/建筑造型美术及角色模型；PC 室外 `DC <= 75` / 地下室 `<= 40` / `VRAM <= 95 MB`；PC（含开发态顶部工具条）/Pad/Mobile/离线包 DOM 重叠严格 `=== 0 px²`；
   - 独立复跑：`npm test`（`115/115 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`build-release` + `ReleaseBundleAuditor` PASS、双模 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 纯 CRLF (`v0.4.1.0`)、`../FTEngine` & `../FTCommonTools` 0 脏、0 ConsoleErr/PageErr/HTTP>=400；
   - **明确给出独立 QA 结论**：是否支持中台 **`FTEngine v0.6.1.0` (`f10ece2`)** 正式晋升 `[BATTLE_TESTED]`（若有真实引擎缺陷，精确定位文件行号并区分本仓 vs 中台）。

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0410-r1.md`**（含 6 门禁量化表、逐张 `read_file` 审图说明、若有 P0/P1 精准立项编号，0 盘符）；
- 独立工单置 `[REVIEWING]`，按纪律第 24 条 85 分反通胀基准自评（含诚实 `W`），同步 `Agent同步状态-测试.md`，通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261217-009`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-17 15:05`
- **completed_at**: `2026-12-17 15:18`
- **accepted_at**: `2026-12-17 15:21`
- **completion**: `100`
- **目标者自评 [0-100]**：**`92 / 100`**（按纪律第 24 条 85 分反通胀基准；6/6 硬门禁动态 60 帧全量量化验真 + 12 张高清图 100% `read_file` 目检 + 排除脚本误报二次精准复核 + 精准定位 2 条中台开发态编辑器 P2 行号）
- **PM_Ops 终评 [0-100]**：**`93 / 100`**（实测突破档 · 首轮清零放行发版！PM 亲眼抽检 `tmp/qa-v0410-r1/` 7 张关键高清图 `01/02c/02d/03/05/06/09` 并核验 `ADDITIVE_HITS=0`、`DRIVE=0`、`ENG_DIRTY=0`、`CT_DIRTY=0`、`SA_GIT=False`、`NESTED_GIT=0`，完全采纳 QA 6/6 硬门禁 PASS 结论与支持 `FTEngine v0.6.1.0 (f10ece2)` 晋升 `[BATTLE_TESTED]`，同时将 2 条精准中台开发态 P2 `ENG-0610-01/02` 随结项战报回传中台）
- **交付回执与客观实测证据**：
  - **版本发布裁决**：**✅ PASS（6/6 硬门禁全绿、`0 P0 / 0 P1`，准予 `PM_Ops_FeiTuGameWorld` 单口提交推送发布 `FeiTuGameWorld v0.4.1.0`）**
  - **中台 `FTEngine v0.6.1.0` (`f10ece2`) 定级**：**✅ 支持正式晋升 `[BATTLE_TESTED]`**（运行时 0 P0 / 0 P1，附记 2 条开发态编辑器 P2 `ENG-0610-01` & `ENG-0610-02` 供 `v0.6.1.1` 顺手修缮）
  - **核心实测**：① Unity `FTEditor` 10 帧 `frozenDelta=0`、`Step=0.016667s`、`Col(42)`、暂停态真实 3D 点击拾取双向联动 Outliner(95)/Inspector、`FT_PBR↔Standard` 无遮挡 AB 对比明暗对齐且背光可读、4 轮开关 `Col` 显存 `+0/+0`、纯静态离线包 `window.__ftEditor===undefined` & `0-404`；② 60 帧动态 `maxBodyPivotY=0` / `maxHeroYawDelta=0` / 14 NPC `maxNpcSpin=0` / `enableAutoFollowYaw=false` / `maxCameraAutoYawDrift=0`；③ 360° 翻滚 5 子网格 GPU VAT 0 撕裂（`20/0/7 OK`）；④ 室外低俯仰 `minOutdoorCamY=0.356m`、B05 斜坡 `minSlopeClearance=0.552m`、B01/B02/B05 门口 0 钻顶；⑤ 20m 地下室锁怪 `30/30` 帧 `lockOnBothInSafeBox=true`、近身 `1.9m` 最大单帧偏航 `4.254°`、`Tab` 切锁点 PASS、脱锁 `yawJump=0°`、`DC 31(35)`、`VRAM 94.3MB`、`avgLuma=0.2534`、格栅过曝 `0.00%`；⑥ `115/115 PASS`、`gate` 563 文件 0 违规/0 旧薄壳、`build-release` + `ReleaseBundleAuditor` PASS、`smoke` 双模 4 轮 `+0/+0`、PC/Pad/Mobile/离线包 DOM `0 px²`、`startGame.bat` 933B 纯 CRLF (`v0.4.1.0`)、`ENG_DIRTY=0 / CT_DIRTY=0`、0 报错/0 残留进程。
  - **终验报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0410-r1.md`（0 绝对盘符）。
- **Next Plan**：
  - 1）立即投递放行回执 `R-GW-20261217-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，由 `PM_Ops_FeiTuGameWorld` 单口验收、提交推送发布 `FeiTuGameWorld v0.4.1.0` 并上报中台 `FTEngine v0.6.1.0` `[BATTLE_TESTED]` 及 2 条开发态编辑器 P2；
  - 2）待命进入后续决策 #84 场景原画过审后的新主线实机终验。

---

## 评价

- **S（优势）**: 严格执行动态 60 帧量化断言 + 12 张高清图 100% 逐张 `read_file` 审图；对初跑中 `maxNpcSpin` / `lockOnBothInSafeBox` / `AB 对比面板遮挡` 立即补跑 15 秒精准复核彻底消除假阳性，同时实锤 2 条开发态编辑器真实 P2 精确到引擎源码行号。
- **W（不足）**: 无头环境仍运行于 SwiftShader 软光栅，真实 60+ FPS 硬件帧率体验需人类在桌面 GPU 实机亲测确认（当前 `DC 31~65` 与 `VRAM 59.3~94.3 MB` 均在红线内）。
- **O（机会）**: Unity 风格 `Pause / Step / Col(42) / 3D Pick` 与纯净 AB 对比验证脚本可直接复用为后续每次大版本视觉与物理验收的常态自动化资产。
- **T（风险）**: 地下室完整走动加载全村资产后 `VRAM` 实测 `94.3 MB` 已接近 `95 MB` 预算天花板，后续接入新场景原画与 3D 资产时建议持续紧盯贴图流式卸载与分辨率上限。
