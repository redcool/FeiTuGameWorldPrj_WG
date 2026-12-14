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

- **当前状态**: `[IN_PROGRESS]`
- **完成时间**: `待填`
- **完成度**: `0/100`
- **目标者自评 [0-100]**: `待填`
- **发起人终评 [0-100]**: `待填`

---

## 评价（SWOT）

（待 `QA_FeiTuGameWorld` 完工后由 `PM_Ops_FeiTuGameWorld` 验收填写）
