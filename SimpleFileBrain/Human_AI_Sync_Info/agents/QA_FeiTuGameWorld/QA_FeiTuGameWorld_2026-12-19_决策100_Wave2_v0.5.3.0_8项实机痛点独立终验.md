# 工单：`T-GW-20261219-019`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#100 Wave 2 独立终验] FeiTuGameWorld v0.5.3.0 人类8项实机痛点全量视觉与动态帧硬核验收 + FTEngine v0.6.6.0实战评估 + 三沙盒与离线发包零回归（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-19 20:54`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、红线铁律（必守！）
- **⚠️ 严禁关闭/杀掉/干扰人类任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅用独立隔离 Playwright Chromium 实例，结束仅 `await browser.close()`！
- 严格 0 改业务源码、0 触碰中台仓库（`FTEngine`/`FTCommonTools`/`SharedAssets` 全只读）、0 盘符路径、0 自行 Git。

### 二、六大独立硬核验收门禁（产物落盘 `tmp/qa-v0530-r1/`，100% 亲眼 `read_file` 审图与 MP4 实录！）
`Dev T-GW-20261219-018` 已完成 **`FeiTuGameWorld v0.5.3.0`** 全部 8 项痛点修复并通过 PM 初验（`96/100`、`153/153 PASS`、`gate` 721 文件 0 违规、`0.84 MB` MP4 + 4 高清图初审过关）。请在隔离 Chromium 中以严苛玩家视角完成以下 6 项硬门禁独立终验：

1. **【门禁 #1 · 0 残影快甩镜头 + 林川新版立体垂坠披风】**：
   - 在默认主游戏（`v0.5.3.0`）中实测移动 + 360° 快速甩镜连拍，确认林川与建筑/NPC 轮廓 **0 拖影残影、0 黑边重影**；
   - 近景正/侧/背 + 翻滚动态帧实拍林川新版立体垂坠披风（`linchuan_cape_cloth_512` 褶皱织物完整，彻底 0 红纸板、0 穿背）。
2. **【门禁 #2 · 全部敌怪生动动作（0 木雕！）】**：
   - 动态采样地面敌怪（如钢牙猎犬/侦察机甲/人形）与地下室变异巨鼠/巨鼠王的 `Idle` 待机呼吸起伏/张望与移动/攻击态姿态位移，断言非零运动（绝不再冻成雕像），并在 MP4 中近景实拍至少 2 类不同敌怪的真实动作！
3. **【门禁 #3 · `B05` 哨塔彻底去老平房碰撞（真 4 钢腿 + 开放底层穿行）】**：
   - 实操玩家 **从 `B05` 哨塔正中底层自由穿行**（验证老 10×10 平房 4 堵围墙与旧中央大柱已彻底清空，`blocked === 0`），同时实测绕 4 根真实钢腿碰撞有效且不卡顿、不瞬移上顶、西铁梯可上下；
   - 在编辑器暂停态开启 `Col` 碰撞线框实拍 `B05`，核实无老平房 4 墙与中央柱大盒（顺便评估二层高台参考框在地面行走/相机环视时是否引发误撞头或视觉干扰）。
4. **【门禁 #4 · 石头拆单实例可点选 + Outliner 9 大分类居中滚屏 + `Ctrl+Z`/`Ctrl+Y` 撤销重做】**：
   - 暂停态真实 3D 鼠标直点广场单颗散落石头（如 `Rock_Plaza_01`），断言仅精准橙框选中单颗石头（绝不框半片山谷）、Inspector 正确显示 `InstancedElementProxy`、Outliner 9 大分类清晰且自动展开并居中滚动高亮目标；
   - 实时挪动该单颗石头位置后真实按 **`Ctrl+Z` 撤销回原位、`Ctrl+Y` 重做回新位**，并核验隐显切换同样可撤销重做！
5. **【门禁 #5 · 性能红线 + 三沙盒零回归 + 离线发包 `0 B` 剥离 + 录制 QA MP4（`<= 12 MB`）】**：
   - 实测室外/地下室 `DC` 与 8 航点 `VRAM <= 95 MB`、PC/Pad/Mobile 三视口 `0 px²` 重叠、`0` Console / `0` PageErr / `0` 404；
   - 冒烟核验 `?scene=steelbone_v3_greybox`（`v3.2`）、`?scene=steelbone_v3_synty`（`v3.3`）、`?scene=steelbone_grid_ir`（`v3.4`）三沙盒零回归；
   - 实测 `build-release` + `ReleaseBundleAuditor` 通过且 `dist-web/` 中 `start*.bat & editor/ === 0 B`、纯静态 `127.0.0.1` + 真 `F1` `0-404`；
   - 录制 **`tmp/qa-v0530-r1/01_qa_v0530_8fixes_verify.mp4`**（`h264 yuv420p`，`<= 12 MB`）+ 联络图与 4 项核心铁证图，100% `read_file` 审图！
6. **【门禁 #6 · 全量自动化 + `FTEngine v0.6.6.0` 实战评估】**：
   - 复跑 `npm test`（`153/153 PASS`）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）、核验 `ENG_DIRTY=0 / CT_DIRTY=0 / SharedAssets/.git === False`；
   - 在报告中明确给出 **`FTEngine v0.6.6.0 (306f075)` 是否支持晋升 `[BATTLE_TESTED]`** 的实证意见，落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0530-r1.md`（0 盘符，含 SWOT），独立工单置 `[REVIEWING]` 并投递 **`R-GW-20261219-019`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 20:54`
- **completed_at**: `2026-12-19 21:08`
- **completion**: `100`
- **自评 [0-100]**: `95`（按 85 分反通胀基准：6/6 硬门禁全绿 PASS，0 P0 / 0 P1，实证 8 项人类痛点全面根治 + 8 航点 VRAM 88.8 MB <= 95 MB + 三视口 0 px² + 三沙盒零回归 + 离线包 0-404 + 153/153 PASS + 0.53 MB MP4 与 6/6 实机高清图审图，明确支持 `FTEngine v0.6.6.0 (306f075)` 晋升 `[BATTLE_TESTED]` 并附 1 条精准中台 P2 `ENG-0660-01`，严格 0 改码 / 0 触碰人类 Chrome / 0 触碰中台 / 0 盘符 / 0 残留进程）
- **PM_Ops 终评 [0-100]**: `97`（6/6 硬门禁实机全绿终验标杆：真 CDP 点选单颗 `Rock_Plaza_01` + Outliner 自动展开居中高亮 + `41.50→44.00→Ctrl+Z→Ctrl+Y` 实移露出空托盘往返铁证、林川立体披风+快甩 0 残影、地面与地下敌怪动态动作、`B05` 开放底层穿行+`Col(45)` 仅 4 钢腿、8 航点 `DC 64 / VRAM 88.8 MB <= 95 MB`、三沙盒与纯静态离线包 `0-404` 全过，且顺手为中台精准捕获 `ENG-0660-01` 优化点，正式放行单口发布 **`FeiTuGameWorld v0.5.3.0`** 并联名推荐 **`FTEngine v0.6.6.0`** 晋升 `[BATTLE_TESTED]`！）

---

## 评价

- **S（优势）**: 严守仅用独立隔离 Playwright Chromium（0 触碰人类 Chrome），完整验真林川立体垂坠披风与快甩 0 残影、地面/地下室敌怪动态、`B05` 开放底层与 `Col(45)` 仅余 4 钢腿、鼠标直点 `Rock_Plaza_01` + Outliner 自动展开居中高亮 + 真 `Ctrl+Z/Y` 矩阵往返、8 航点 `VRAM 88.8 MB` 与三沙盒/离线包零回归，并捕获中台 `P2` `ENG-0660-01`。
- **W（不足）**: 首轮脚本对 Inspector 输入框定位偏窄，补充精准脚本后方取得 `41.50 → 44.00 → Ctrl+Z → Ctrl+Y` 完整矩阵与 8 航点 `VRAM` 遥测。
- **O（机会）**: `FeiTuGameWorld v0.5.3.0` 与 `FTEngine v0.6.6.0` 同步达标，准予单口提交推送并交付人类主理人体验验证。
- **T（威胁）**: 后续主线继续吸收 `v3.4` GridIR/SDF 能力时须守住 `VRAM <= 95 MB` 与零残影主循环顺序红线。

---

## Next Plan

- 终验报告已落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0530-r1.md`（0 盘符），已原子投递放行回执 `R-GW-20261219-019` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，准予单口提交推送 **`FeiTuGameWorld v0.5.3.0`** 并支持 **`FTEngine v0.6.6.0 (306f075)`** 晋升 `[BATTLE_TESTED]`！
