# 工单：`T-GW-20261217-012`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#86 Wave 2 终验] FeiTuGameWorld v0.4.2.0 全功能实机严测（FtTime/ESC模糊 vs Editor0模糊/PC直控禁右键/单双屏联调与4闸写盘/±15°软走廊不旋转锁怪 + 双底座定级）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-17 18:25`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_c460b992`

---

## 内容

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #86 Wave 2 纯工程零改场景美术版 **`FeiTuGameWorld v0.4.2.0`**（`T-GW-20261217-011`，PM 初验 `92/100`：`120/120 PASS`、`gate` 571 文件 0 违规、`startGame.bat` 909B & `startEditor.bat` 977B 纯 CRLF 无 BOM `0` 盘符、`ENG=d4ea3cc(dirty=0)`、`CT=7d4eebd(dirty=0)`）。
请以严苛玩家视角在 `tmp/qa-v0420-r1/` 执行 **5 大硬门禁实机全功能终验**（**100% 逐张 `read_file` 亲眼目检**，严格 0 业务改码 / 0 触碰中台仓库 / 0 残留进程 / 0 自行 Git），清零后放行单口发布，并给出 **`FTEngine v0.6.2.0` (`d4ea3cc`) + `FTCommonTools v0.1.6.0` (`7d4eebd`)** 独立定级结论！

### 二、五大独立硬门禁（逐项量化实测 + 高清同位图铁证）
1. **门禁 #1 — `FtTime` 多源暂停栈 + `ESC` 暂停 `BoxBlur + Vignette` vs `FTEditor` 暂停 `0` 模糊豁免**：
   - 按 `ESC`（及点击按钮恢复）实测多源暂停栈 `esc_menu` 真正冻结游戏仿真与动画，GPU `BoxBlur + Vignette` 平滑淡入（核验 `blurSize > 1.5`、`vignetteIntensity > 0.25`）且暂停菜单与 HUD 锐利不模糊；恢复后 `blurSize === 0` 零残留；
   - 切入 `FTEditor` 暂停态（`editor_pause`），硬断言 `blurSize === 0`、`vignetteIntensity === 0`、`editorExempt === true`（清晰排障 0 模糊），并实拍双态对比图。
2. **门禁 #2 — PC 默认 `PointerLock` 鼠标直控 + 全局禁浏览器原生右键 + Editor `<5px` 右键菜单**：
   - 验证 `window` capture 拦截原生 `contextmenu`（3D 画布与普通 DOM 区域 `defaultPrevented === true`，`<input>` 输入框仍放行）；验证无头/非锁鼠态优雅降级不报错；
   - 在 `FTEditor` 暂停态实测 `<5px` 短右键弹出自定义右键菜单（`聚焦/显隐/碰撞体/复制 Transform/AB 切换`），`>5px` 右键拖拽环绕 `EditorSceneCamera` 观察，点击 `Play` 无缝还给游戏相机。
3. **门禁 #3 — 双屏 `startEditor.bat` & `?editorWindow=1` 真实跨窗联调 + `EditorSyncRouter` 4 闸安全写盘 + `GameObject.components` Inspector + AB 顶条避让**：
   - 在同源 Chromium 中**同时打开主屏 Game 窗 + 副屏 `?editorWindow=1` 独立 Editor 窗**：验证副屏 **`0` 重复 WebGL 画布**、实时同步主屏 `Outliner` 节点与 `GameObject.components` 折叠卡、副屏点击 `Pause / Step / Play` 真实遥控主屏 `FtTime` 状态；
   - 实测本地开发服 `/api/editor/save-json` 安全闸门（拒绝非 `editor` 角色/拒绝越界路径 `../`/拒绝非法载荷，验证 4 闸拦截返回 `403/400`）；
   - 验证单画布 Inspector 展开 `GameObject.components`（至少 3 张组件卡）、`r.PbrMode standard` 顶部橙色提示条 `top: 44px` 与顶中 `EditorTransportBar` 重叠面积 `=== 0 px²`；并顺带核查回 `Play` 后 3D 橙色选中框是否消失（若仍驻留记入中台观察项）。
4. **门禁 #4 — 软视野走廊 `±15°` 内区零旋转锁怪 + `v0.4.1.0` 全量零回归**：
   - 20m 地下室锁定 3.2m 巨鼠 Boss，实测内区 `±15°` 走位连续帧 `softCorridorHoldActive === true` 且 **`Δyaw === 0.000°`**（零晃动防 3D 眩晕），越界时平滑受限纠偏，`Tab` 切锁点与脱锁 `0°` 跳变，地下室 `DC <= 40`、`VRAM <= 95 MB`、`avgLuma >= 0.24`、格栅过曝 `0.00%`；
   - 抽验自由态 `0°` 自动旋、主角 Y 轴 `0` 抽搐、NPC `0` 慢转、室外/斜坡/门口 `0` 插地 `0` 钻顶、`360°` 翻滚多子网格 GPU VAT `0` 撕裂。
5. **门禁 #5 — 室外全装 `DC` 专项核查、离线包 `0 B` 剥离、全量自动化门禁与双底座定级**：
   - **重点核查 PM 初验 & Dev `W1` 关注点**：在全装商资态下实测室外多机位（出生点 / 广场 / B02 / B05）真实 `FT Stats DC` 与 `VRAM`，查清 `01_esc_pause_boxblur.png` 中 `77 DC` 是否仅发生在特定朝向/暂停模糊态，如常规探索机位持续超 `75` 请如实定级汇报！
   - 核验严守 0 改场景美术与角色模型；独立复跑 `npm test`（`120/120 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`build-release` + `ReleaseBundleAuditor`（确认 **`editor/` 与 `startEditor.bat` 均为 `0 B`**，纯静态 `127.0.0.1` + 真 `F1` 实测 `0-404` & `window.__ftEditor === undefined`）、双模 4 轮 `smoke` 显存 `+0/+0`、PC/Pad/Mobile/离线包 DOM 重叠 `=== 0 px²`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM 0 盘符、`../FTEngine` & `../FTCommonTools` 0 脏、0 报错/0 残留进程；
   - **明确给出独立 QA 结论**：是否支持 **`FTEngine v0.6.2.0` (`d4ea3cc`) + `FTCommonTools v0.1.6.0` (`7d4eebd`)** 同步晋升 `[BATTLE_TESTED]`！

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0420-r1.md`**（含 5 门禁量化表、逐张 `read_file` 审图清单与精准立项编号，0 盘符）；
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评（含诚实 `W`），同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261217-012`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-17 18:25`
- **completed_at**: `2026-12-17 18:40`
- **accepted_at**: `2026-12-17 18:42`
- **completion**: `100`
- **自评（按 85 分反通胀基准）**：**`92 / 100`**（5/5 大硬门禁全量实机量化验证 + 9/9 高清截图 100% `read_file` 亲眼目检 + 真实同源双窗联调与 4 闸 `/api/editor/save-json` 攻击拦截实测 + 室外多机位 `DC` 专项排查 refuting `77 DC` + 离线包 `0 B` 剥离与纯静态 `127.0.0.1` `0-404` 闭环，明确签发 `FeiTuGameWorld v0.4.2.0` 放行及双底座 `[BATTLE_TESTED]` 定级）。
- **PM_Ops 终评 [0-100]**：**`93 / 100`**（实测突破档 · 5/5 硬门禁首轮清零标杆！PM 亲眼抽检 `tmp/qa-v0420-r1/` 6 张核心实拍图 `01/02/02b/03/04/05` 并复核 `DRIVE=0`、`ENG_DIRTY=0`、`CT_DIRTY=0`、`SA_GIT=False`、`NESTED_GIT=0`，完全采纳 QA 放行发布 **`FeiTuGameWorld v0.4.2.0`** 与联名推荐 **`FTEngine v0.6.2.0 (d4ea3cc)` + `FTCommonTools v0.1.6.0 (7d4eebd)`** 同步晋升 `[BATTLE_TESTED]` 的结论，随结项回传延续提示开发态观察 P2 `ENG-0610-01`）
- **报告路径**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0420-r1.md`（0 盘符）。
- **Next Plan**：提交 `R-GW-20261217-012` 报 `PM_Ops_FeiTuGameWorld` 验收，放行单口提交推送发布 `FeiTuGameWorld v0.4.2.0` 并向上同步 `FTEngine v0.6.2.0` + `FTCommonTools v0.1.6.0` `[BATTLE_TESTED]` 定级结论；同步反馈已知开发态 P2 `ENG-0610-01`（`Play` 时自动隐藏 3D 选中框）供中台 `v0.6.2.1` 顺手清理。

---

## 评价

- **S（优势）**：穿透单测边界完成了同源双窗实时 `BroadcastChannel` 遥控、4 类非法 `/api/editor/save-json` 真实 HTTP 拦截、`ESC` 模糊与 `FTEditor` 0 模糊豁免及 `AB` 黄条 `top:44px` 精确 DOM 量化与 9/9 逐图目检，彻底查明室外多机位稳态 `DC 50~64 <= 75` 无回归，并核验出 `ENG-0610-01` 现状。
- **W（不足）**：首遍实机脚本将 `effectsV0330` 的 `pauseBoxBlur` 字段与 `ftTime` 挂载路径写偏，且未提前排除无头单窗双标签切换导致的 `tab_blur` 叠加与后台 `rAF` 节流，补跑了一轮 20 秒精准遥测脚本才拿齐全部硬数据。
- **O（机会）**：沉淀下来的 5 门禁双窗 + 4 闸写盘 + 离线包纯静态自动化探针可直接固化为后续 `FTEditor` 迭代与双底座晋升的常驻回归套件。
- **T（风险）**：开发态下 `ENG-0610-01` 选框残留若不尽早在中台 `v0.6.2.1` 清理，可能在后续关卡布景联调时干扰美术/策划观感；另外无头浏览器后台标签节流特性需在双窗自动化用例中用独立窗口规避。
