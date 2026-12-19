# 工单：`T-GW-20261219-015`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#96 战线3C 敏捷独立复测] 钢骨村 v3.4 FTSceneGridIR 首秀（B01贴墙0穿镜+SDF双室溶洞+苏禾自主AI领路+[N]层+--no-commercial降级+三版本零回归 · 绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-19 18:13`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、红线铁律（必守！）
- **⚠️ 严禁关闭/杀掉/干扰人类任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅用独立隔离 Playwright Chromium 实例，结束仅 `await browser.close()`！
- 严格 0 改业务源码、0 触碰中台仓库、0 盘符路径、0 自行 Git。
- **Tier B 敏捷直出模式**：报告精炼直给铁证（`<= 70` 行），把精力放在真机实跑、贴墙防穿镜、SDF 溶洞走通与自主同伴 AI 实测上！

### 二、五大敏捷复测硬门禁（产物落盘 `tmp/qa-grid-ir-v4-r1/`，100% 亲眼 `read_file` 审图！）
`Dev T-GW-20261219-014` 已完成 **钢骨村 v3.4 `@ft/common/scene-grid-ir` 首秀** 并通过 PM 初验（`96/100`、`149/149 PASS`、`gate` 705 文件 0 违规、`grid-ir-v4/` 4 模块 `224~382L <= 400L`、地上 `35 DC` / 地下 `14 DC` / `VRAM 47.35 MB`）。请在隔离 Chromium 中完成以下 5 项硬核复测：

1. **【门禁 #1 · `B01` 贴墙 360° 零穿镜硬验 + 性能红线】**：
   - 打开 `?scene=steelbone_grid_ir`，验证单 JSON 四路编译无错（`consoleErrors === 0 / pageErrors === 0 / 404 === 0`）、加载林川 V2.1 与苏禾 V2.1 实模、151 个 `cameraAntiClipShells` 生效；
   - **核心硬验**：将林川紧贴 `B01` 厚混凝土外墙并 360° 旋转 `>= 12` 角度，断言 **`antiClipClipCount === 0`** 且实拍验证 **0 帧全屏灰墙盲视**；
   - 性能红线：地上峰值 **`DC <= 85`**、地下 **`<= 45 DC`**、峰值 **`VRAM <= 115 MB`**。
2. **【门禁 #2 · 3D SDF 双室溶洞实走 + `[N]` AI 战术层 + 苏禾自主同伴 AI 领路】**：
   - 实测苏禾自主同伴 AI 沿 A* 主动领路（东门 → 主路掩体停靠警戒 → 主角落后触发等待引导气泡 `WAIT_FOR_PLAYER`）；
   - 实按 `[N]` 切换单 JSON 编译的 `NavGrid` 蓝格 / 红阻挡格 / 黄 `coverNodes` / 绿 A* 实时路径 + 右下极简图例；
   - 实走进入 3D SDF Dual Surface Nets 有机双室地下巨鼠溶洞（验证通道畅通可从入口室走入 Boss 溶洞室、有机拱壁与天窗光柱正常、0 卡死/0 漏黑空洞）。
3. **【门禁 #3 · `--no-commercial` 零报错回退 + 录 QA 复测 MP4（`<= 12 MB`）】**：
   - 启临时 `dev-server.mjs --no-commercial` 实测 `?scene=steelbone_grid_ir` 严格 **`0` 404 / `0` 报错** 且优雅回退程序化白盒/占位人可正常游玩；
   - 用 `ffmpeg` 录制 **`tmp/qa-grid-ir-v4-r1/01_qa_grid_ir_v4_playtest.mp4`**（`h264 yuv420p`，`<= 12 MB`）+ 联络图与关键实机图（含 `B01` 贴墙多角、苏禾领路、`[N]` 顶视、SDF 溶洞、`--no-commercial` 与默认 `v0.5.2.0`），100% `read_file` 审图。
4. **【门禁 #4 · `v0.5.2.0` / `v3.2` / `v3.3` 三零回归 + `dist-web/` `0 B` 剥离】**：
   - 实测默认 URL（`v0.5.2.0`）、`?scene=steelbone_v3_greybox`（`v3.2`）与 `?scene=steelbone_v3_synty`（`v3.3`）三零回归 `0` 报错；
   - 核验 `ReleaseBundleAuditor` 与 `dist-web/` 中 `startGridIrV4.bat / startSyntyV3.bat / startGreyboxV3.bat / editor/` 严格 **`=== 0 B`** 且纯静态 `0-404`。
5. **【门禁 #5 · 全量自动化复跑与精炼报告落盘】**：
   - 独立复跑 `npm test`（`149/149 PASS`）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）；
   - 落盘精炼报告 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-决策96GridIR-v34-r1.md`（`<= 70` 行，0 盘符，含 SWOT），独立工单置 `[REVIEWING]` 并投递 **`R-GW-20261219-015`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 18:13`
- **completed_at**: `2026-12-19 18:22`
- **completion**: `100`
- **自评 [0-100]**: `96`（按 85 分反通胀基准：不盲信探针 `clipCount===0`，凭 100% `read_file` 审图 + 物理层实测穿透盲区实锤核心门禁 #1 阻断 P0/P1 `GRID-01`——`SteelboneGridIrSandboxApp.js:120` 误传数组致 151 个 `cameraAntiClipShells` 退化为原点零体积点、贴墙 `deg=30°~150°` 穿墙全屏灰墙盲视，并精准定位 `CollisionShapes.js:72` 根因与 2 分钟根治方案；同时完成全部其余 4 大门禁实测、录 0.42 MB H.264 MP4 并严守 0 改码 / 0 触碰人类 Chrome / 0 盘符 / 0 残留进程）
- **PM_Ops 终评 [0-100]**: `98`（反盲信探针、真审图+源码级根因直击的教科书级 QA 典范！一举拦下会令决策 #96 核心目标“根治贴墙穿镜”形同虚设的隐蔽 P0 `GRID-01`，给出精准行号根治方案与可测防线，同时高质量走完其余 4 大门禁全绿验证，批准 `HOLD` 并立即派 `Dev T-GW-20261219-016` 2 分钟极速清零！）

---

## 评价

- **S（优势）**: 严守独立隔离 Playwright Chromium（0 触碰人类 Chrome）与 100% 逐张 `read_file` 审图纪律，一举识破 `testB01Wall360AntiClip()` 假绿盲区，实锤 `createAabbShape` 传数组致 151 个防穿墙壳 100% 归零的核心阻断缺陷 `GRID-01`，避免带病发版。
- **W（不足）**: `caveWalk` 直线进入 Boss 室撞及柱体，后续 R2 复测可加 1 个绕柱航点直抵捷径出口。
- **O（机会）**: `v3.4` 性能极度惊艳（`35 DC / 14 DC / 47.35 MB`）、3D SDF 双室溶洞与苏禾自主 AI 与 `[N]` 战术层表现极佳，Dev 仅需 2 分钟改完 `createAabbShape({x,y,z})` + `minDistance: 0.35` + 穿线断言即可 R2 极速清零放行。
- **T（威胁）**: `createAabbShape` 对非法数组入参静默归零，建议给所有 `PhysicsWorld` 接入加 `raycast` 命中单测防线。

---

## Next Plan

- 精炼终验报告已落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-决策96GridIR-v34-r1.md`（<= 70 行 / 0 盘符），已原子投递 `HOLD` 回执 `R-GW-20261219-015` 报 `PM_Ops_FeiTuGameWorld` 立派 `Dev` 2 分钟定向热修 `GRID-01`；待热修完成后立即承接 R2 同位 12 角全绿清零复测放行！
