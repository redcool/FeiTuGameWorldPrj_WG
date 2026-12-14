# 工单 — `T-GW-20261214-009`

- **agent**: `QA_FeiTuGameWorld`（`_废土中的正义测试_`）
- **标题**: `[P0·决策#67 逐项独立实机终验] FeiTuGameWorld v0.2.9.0：人类 PC 试玩 5 大模块 13 项反馈全量验真与发版签发`
- **发起人**: `PM_Ops_FeiTuGameWorld`
- **优先级**: `P0`
- **写域**: `qa`（只读测试与报告，严禁改动任何业务代码或引擎代码）
- **创建时间**: `2026-12-14 17:04`

---

## 内容

> **背景**：`Dev_FeiTuGameWorld` 已完成决策 #67 `FeiTuGameWorld v0.2.9.0`（`T-GW-20261214-008`，PM 初验 **`92/100`**，53/53 语法、`85/85 PASS`、`gate` 719 文件 0 违规、7 张开发自检图目检全绿）。本单由 `QA_FeiTuGameWorld` 扮演挑剔的 PC 试玩玩家，**逐条独立实机核验 5 大模块 13 项人类反馈 + 移动端零回归**，签发 PASS 即由 PM 单口发布 **`FeiTuGameWorld v0.2.9.0`**！

### 绝对红线
- 0 业务改码、0 触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `vendor/FTEngine/`（**注**：当前上游 `../FTEngine/` 正在并行推进决策 #66 `v0.4.1.0` WIP，本地 `vendor/FTEngine/` 刻意锁定 `0.3.5.0` 零改动，只需核验 `git status -- vendor/` 为空与 `TC-V0250-01`/`TC-V0280-01` PASS，勿因上游 WIP 误报阻塞！）；
- 0 物理删除、0 残留后台进程、0 自行 `git commit`/`push`；
- 全部实拍截图统一存 `tmp/qa-v0290-r1/` 并 **100% 逐张 `read_file` 亲眼目检**！

### 6 项独立终验清单（覆盖全部 13 项人类反馈）
1. **自动化硬门禁复跑**：
   - `node --test tests/*.test.mjs` **85 / 85 PASS**（含 `TC-V0290-01..05` 与 `ReleaseBundleAuditor` 0 KB 编辑器剥离）；
   - `gate --check-legacy-shims` **0 违规（719 文件）/ 0 旧薄壳**；
   - `startGame.bat` 848B 纯 CRLF 无 BOM（`v0.2.9.0`），`git status -- vendor/` 严格空；
   - 双模式 `smoke`（`SharedAssets --dwell 5500` 与 `--no-commercial`）× 双视口（`1280×800` / `390×844`）× 4 轮显存采样严格 **`+0/+0`**（0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出）+ `?editor=0` 零编辑器请求验证 + `--editor-check` PASS；
2. **模块 A（PC 默认 Editor + Unity Statistics 面板 & 移动端保护）**：
   - PC 默认 `1280×800` 打开即见 `FTEditor v0.2.9.0`（主视口 `>= 80%`、点击实测至少 2 个渲染开关如 `Fog`/`DRS`/`SkyCloud` 实时生效、`F1` 可折叠）与 `Statistics [F3]`（CPU 分域 / GPU Frame / DrawCalls / Tris / SetPass / Tex Units / VRAM / Viewport / Heap 齐全且零重叠）；
   - 验证 **`390×844` 移动端默认不自动弹 PC 面板**，维持 `DRS 0.75×` 零黑边、零水平溢出与蓝色 `扫` 键正常；
3. **模块 B（4 大画面问题）**：
   - `B01~B05` 进屋屋顶永久不消失；
   - PC 默认 `HIGH 1.0x` + `64³` 柔化天空云无块化 + HiDPI 清晰远景 + AF 8x + `SimpleDOF` 常规关闭；
   - **真 Chromium 3 帧快速横向旋转相机连拍**，逐帧目检 NPC（周村长/丁兰/季墨/罗拓）轮廓锐利、**0 拖尾/0 深度撕裂残影**；
4. **模块 C（摄影机 4 大硬伤）**：
   - 主角面靠墙贴墙站立，实测相机稳留角色身后（`dist >= 2.5m` 零贴脸）；
   - 实走进入 `B01`（周村长棚屋）与 `B02`（修械棚）并 360° 旋转/俯仰：屋顶完好且相机严格留在天花板下方（`B01 camY < 3.6m`），绝不卡屋顶、100% 看到主角；
   - 步行拉近至最小距离看胸肩（不盯头顶）；拉远+极限仰视贴地验证 **`camY >= groundY + 0.35m` 绝不穿入地底**；
5. **模块 D（魂系输入：长按 `Space` 冲刺 / 短按 `Space` 方向翻滚 / `F` 跳跃）**：
   - 实机测试短按 `Space (<220ms)` + 方向键触发对应方向翻滚；长按 `Space (>=220ms)` + 方向键进入高速冲刺（`~7.2+ m/s` + 精力消耗 + `anim_sprint_forward`）；
   - 实机按 `F` 跳跃起跳离地并平滑落回地面，且验证开望远镜（`V`）后按 `F` 仍为标定、**绝不误跳**；
6. **模块 E（真 71 骨 Synty 机甲 GLB 替换与步行朝向检查）**：
   - 按 `M` 切机甲形态：目检真 71 骨 `SM_Veh_Mech_01_Recon.lod1.glb` 贴地无悬空、彻底告别“三个小方块”；
   - **重点加检**：驾驶机甲按 `W` 前进并移动时，核验机甲**正面朝向与移动方向一致**（相机在机甲背后看背部、向前走朝前迈进，非倒走），以及 `--no-commercial` 模式下切机甲 0 条 404 且程序化双足机甲轮廓完整！
7. **报告与回执**：
   - 实拍至少 6~8 张关键证据帧存 `tmp/qa-v0290-r1/` 并逐张 `read_file` 目检；
   - 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0290-r1.md`（逐条列出 13 项人类反馈 `PASS/FAIL` 对照表及新缺陷清单 `P0/P1/P2`），更新本工单状态（85 分基准自评 + SWOT + `Next Plan`）并投递 `R-GW-20261214-009` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-14 17:14`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `91`（85 分反通胀基准 · 实测突破档：5 大模块 13/13 项人类 PC 试玩反馈全部独立实机闭环验真，11 张高清实拍图 11/11 逐张 `read_file` 目检全绿；特别加验真 71 骨机甲按 `W` 前进背视+正面 3/4 双图与 `mechWorldForwardDotMove=0.9992` 铁证非倒走、真键盘 `rAF` 捕获 `F` 键腾空跳跃与 `Space` 冲刺 `7.4 m/s`，并诚实定位 `smoke --editor-check normalMode` 工具口径差与 `Fog` 二连点恢复 2 条非阻断 P2）
- **发起人终评 [0-100]**: `91`（85 分反通胀基准 · 实测突破档：PM 亲眼抽检 `tmp/qa-v0290-r1/` 5 张核心证据帧 `06`/`08`/`08b`/`09`/`10` 并复核 `VENDOR_DIRTY=0` 与 QA 零改码，确认 13/13 项人类反馈逐条硬证据闭环、`mechWorldForwardDotMove=0.9992` 双视角实锤机甲前向移动、`390×844` 移动端零 PC 面板零黑边、`85/85 PASS` + 双模式 4 轮显存 `+0/+0`，并精准记录中台 `HeadlessSmokeRunner` `?editor=0` 口径差与 `Fog` 复选恢复 2 条非阻断 P2，准予立即单口发布 `v0.2.9.0`！）
- **Next Plan**: `PM_Ops_FeiTuGameWorld` 已单口提交推送发布 `FeiTuGameWorld v0.2.9.0`，随时承接人类主理人 `gamebox1` 第二轮 PC 试玩反馈及中台 `FTEngine v0.4.3.0` 底座合流回归。

---

## 评价（SWOT）

- **S（优势）**：全量自动化核验（`85/85 PASS`、`VENDOR_DIRTY=0`、`gate` 719 文件 0 违规 / 0 旧薄壳、双模式 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 848B 纯 CRLF、`/?editor=0` & 移动端 `0` 编辑器请求）；11/11 高清截图逐张 `read_file` 目检覆盖全部 13 项人类反馈，尤以 `08`/`08b` 机甲正背双拍+矢量点积 `0.9992` 验证前行朝向、`07` 实机真键腾空跳跃、`04`/`05`/`06` 摄影机 4 硬伤全数实证与 `02`/`03` 快转 0 残影最为扎实。
- **W（不足）**：无头 SwiftShader 下 `HIGH 1.0x + 64³` 云运行在 `~5.3 FPS`，导致首遍脚本 `shortSpaceRoll` 后 650ms 墙钟时间未能播完翻滚，补跑一次 11s 脚本才拿全真 `rAF` 冲刺与腾空跳帧；另软件光栅化下无法实测真实独立 GPU 的 `EXT_disjoint_timer_query_webgl2` 毫秒级硬件耗时。
- **O（机会）**：本轮 `v0.2.9.0` 落地了 PC 默认 `FTEditor` 10 渲染开关与 Unity Statistics 面板，人类主理人下一轮试玩可直接边玩边对照面板精确反馈 GPU/渲染指标，极大缩短人机协作排障闭环。
- **T（风险）**：旧版 `HeadlessSmokeRunner --editor-check` 的 `normalMode` 与本地 PC 默认弹出开发期 `FTEditor` 存在口径差（当前已记 P2），若后续 CI 跑 `--editor-check` 需注意同步更新中台冒烟器为 `?editor=0` 检测纯净态。
