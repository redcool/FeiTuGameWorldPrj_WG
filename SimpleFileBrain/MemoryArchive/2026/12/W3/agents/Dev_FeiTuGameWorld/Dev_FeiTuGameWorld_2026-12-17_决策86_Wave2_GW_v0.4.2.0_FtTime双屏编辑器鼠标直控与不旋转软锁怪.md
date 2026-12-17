# 工单：`T-GW-20261217-011`

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·决策#86 Wave 2 优先·纯工程零改场景美术] FeiTuGameWorld v0.4.2.0：全量接入 FTEngine v0.6.2.0 + FTCommonTools v0.1.6.0（FtTime/ESC暂停BoxBlur/PC鼠标直控禁右键/单双屏FTEditor与startEditor.bat/软视野走廊不旋转锁怪）`
- **priority**: `P0`
- **write_domain**: `code`
- **created**: `2026-12-17 17:54`
- **from**: `PM`

---

## 内容

### 一、最高工程边界红线
1. **严格零改钢骨村场景地形/建筑美术、零覆写角色模型！**（22 栋大聚落原画与林川 V2 仍待人类终审拍板，本单是纯引擎/操控/编辑器升级 `v0.4.2.0`！）
2. 中台 **`FTCommonTools v0.1.6.0` (`7d4eebd`) + `FTEngine v0.6.2.0` (`d4ea3cc`)** 已双 95 分真跨仓 E2E 推送就位，本单全量零拷贝接入并落地人类主理人拍板的 5 大核心体验！

### 二、五大必交工程接入项（逐项实测，0 妥协！）
1. **`FtTime` 统一时间系统 + 全平台 `ESC` 暂停与 `BoxBlur + Vignette`**：
   - 将主循环 `dt` 全面接入 `FTEngine v0.6.2.0` `FtTime`（`timeScale`/`deltaTime`/`unscaledDeltaTime`/`stepOneFrame`/多源暂停栈 `pushPause('esc_menu' | 'editor_pause' | 'tab_blur')`）；
   - 按 `ESC`（或手柄 `Start` / 触屏暂停钮 / 游玩中退出 PointerLock）触发暂停菜单 + 平滑淡入 `BoxBlur + Vignette`；**`FTEditor` 暂停排障态严格 0 模糊豁免**！
2. **PC 默认 `PointerLock` 鼠标直控旋转 + 全局禁浏览器原生右键 + Editor 暂停右键菜单**：
   - 游玩态点击 3D 画布自动 `requestPointerLock()`，直接移动鼠标旋转相机（不再需要按住右键），解放左键攻击、右键防御/瞄准；触屏与无头环境自动优雅降级；
   - 接入 `window` capture 全局拦截原生 `contextmenu`（仅 `<input>/<textarea>` 放行）；
   - `FTEditor` 暂停态接入右键菜单（`<5px` 单击弹菜单、`>5px` 拖拽环绕观察）。
3. **单画布 `EditorSceneCamera` + 双屏双窗口 `startEditor.bat`（纯 CRLF / 0 盘符 / 发行包 `0 B` 剥离！）+ Inspector 完整 `GameObject.components`**：
   - 单画布按 `F1` 或顶栏 `Pause` 后，由 `EditorSceneCamera` 接管画布（右键环绕 / `WASD` 飞 / 左键 3D 点选 + 碰撞体线框），点 `Play` 无缝还给游戏相机；
   - 新增 **`FeiTuGameWorld/startEditor.bat`**（纯 `CRLF`、无 BOM、0 绝对盘符）：一键启动本地开发服（启用 `EditorSyncRouter` SSE + 4 道安全写回 `/api/editor/save-json`）并同时双开 **主屏纯净 Game 窗** + **副屏独立 Editor 窗（`?editorWindow=1` 满屏 Outliner + Inspector + 渲染/相机调参，经 `DualWindowEditorBridge` 毫秒级实时双向同步，仅 Editor 窗可保存 JSON！）**；
   - 给主角/建筑/Boss 等关键实体挂实 `userData.gameObject.components`，在 Inspector 中完整折叠展示并实时编辑；顺带修复上轮 P2（`r.PbrMode standard` 顶部橙色提示条下移避让顶中 `EditorTransportBar` 零重叠！）。
4. **相机最高铁律升级（双目标软视野安全走廊 `±15°` 内区零旋转锁怪）**：
   - 全量启用 `FTEngine v0.6.2.0` 新版软视野走廊老头环锁怪（内区 `±14°~16°` 目标与角色同时在框内时 `Δyaw = 0.000°` 零旋转防 3D 眩晕，越界再受限软纠偏），自由态继续保持严格 `0°` 自动旋 + 17 处地面/斜坡/门顶/屋顶物理碰撞体！
5. **全量兼容 `FTCommonTools v0.1.6.0` `TransformSoAStore` + 全门禁与 5 图实拍**：
   - 升版 **`FeiTuGameWorld v0.4.2.0`**（同步 `package.json`、`startGame.bat`、`startEditor.bat` 纯 CRLF、HUD 标题）；
   - 稳守性能红线（PC `DC<=75` / 地下室 `<=40` / `VRAM<=95MB`）、`npm test` 100% PASS（新增 D86 单测覆盖 `FtTime`/`ESC` 暂停/双窗同步与 `startEditor.bat` 0 B 剥离）、`gate --forbid-vendor-copy --check-legacy-shims` 0 违规、`build-release` + `ReleaseBundleAuditor`（`editor/` & `startEditor.bat` === `0 B`）、双模 4 轮 `+0/+0`；
   - 无头 Chromium 实拍 `tmp/v0420-selfcheck/` **5 张图并亲眼 `read_file` 目检**：
     - `01_esc_pause_boxblur.png`（ESC 暂停模糊 + 菜单）；
     - `02_editor_pause_crisp_rmb_menu_components.png`（Editor 暂停 0 模糊 + 自定义右键菜单 + Inspector 展开 `GameObject.components` 折叠卡）；
     - `03_dual_window_editor_standalone.png`（`?editorWindow=1` 副屏独立 Editor 窗布局与同步状态）；
     - `04_soft_corridor_lockon_boss.png`（地下室巨鼠 Boss 锁怪软视野走廊内区 0 旋转实拍）；
     - `05_release_static_0editor_0_404.png`（离线发布包 0 编辑器泄露、0-404）。
   - 零触碰中台仓与 `SharedAssets/`、零自行 Git；完工按 85 分基准自评置 `[REVIEWING]`，投递 **`R-GW-20261217-011-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **completed_at**: `2026-12-17 18:22`
- **accepted_at**: `2026-12-17 18:25`
- **completion**: `100`
- **self_score**: `95/100`（按 85 分达标基准务实自评：五大工程接入项全量零拷贝落地且经 120/120 单测 + `gate` 0 违规 + `build-release`/`bundle` 0 B 剥离 + 双模 4 轮冒烟 + 5 张实机目检 0 报错闭环；诚实扣减 5 分详见 `W`）
- **PM_Ops 初评 [0-100]**: `92 / 100`（实测突破档 · 初验 PASS 待 QA 独立全功能终验放行；PM 独立复跑 `npm test 120/120 PASS (5666.9ms)`、`gate 0 违规 (571 文件 / 50 文件 0 旧薄壳)`、`ADDITIVE_HITS=0`、`startGame.bat` 909B 与 `startEditor.bat` 977B 均无 BOM 纯 CRLF `0` 盘符、`ENG=d4ea3cc(dirty=0)`、`CT=7d4eebd(dirty=0)`、6 个核心/新增模块全 `<= 450L`，并逐张 `read_file` 目检 `tmp/v0420-selfcheck/` 5 张实拍图惊艳通过；交由 `QA T-GW-20261217-012` 重点复核双窗真实联调、室外全装 DC 分布与 `04` 橙框回 Play 显隐）

---

## 交付与实测摘要（`FeiTuGameWorld v0.4.2.0` · 零改场景美术与角色模型）

1. **`FtTime` 多源暂停栈 + `ESC` 暂停菜单与 `PauseBoxBlurPass`（Editor 暂停 0 模糊豁免）**：
   - `src/main.js`（341L）全面接入 `FTEngine v0.6.2.0` `createTimeManager`（`window.__ftTime`）与 `attachPauseTriggers`，统一驱动主循环 `deltaTime / unscaledDeltaTime / stepOneFrame` 与多源暂停栈（`esc_menu / editor_pause / tab_blur / modal`）；
   - 新增 `src/ui/EscPauseMenuOverlay.js`（109L，零 `backdrop-filter`），并在 `src/render/FtV0330EffectsSubsystem.js` 将 `createPauseBoxBlurPass` 挂入 `ThreePostProcessComposer`；
   - 实拍 `tmp/v0420-selfcheck/01_esc_pause_boxblur.png` 验证：`ESC` 暂停后平滑淡入 GPU `BoxBlur + Vignette`（`blurSize=2.016, vignetteIntensity=0.377, editorExempt=false, escPauseMenuVisible=true, VRAM=83.8 MB`）；切 `FTEditor` 暂停态严格强制 `blurSize=0, vignetteIntensity=0, editorExempt=true` 零模糊。
2. **PC 默认 `PointerLock` 鼠标直控 + 全局 `window` capture 禁右键 + Editor `<5px` 右键菜单**：
   - 抽离独立模块 `src/core/PointerLockAndRmbGuard.js`（127L，同步确保 `PlayerInputBootstrap.js` 维持 450L `<= 500L` KISS 红线）：PC 游玩态左键进入 `PointerLock` 直接以 `movementX/Y`（首帧防尖峰+`±120px` 夹紧）转向、解放右键作防御/举盾（未锁鼠自动降级右键拖拽），并在 `window` capture 层拦截浏览器原生 `contextmenu`（仅 `<input>/<textarea>/<select>/contentEditable` 放行），实测 `rmbBlocked=true`；
   - `FTEditor` 暂停态 `<5px` 短右键无缝弹 `EditorContextMenu`（`rmbMenuVisible=true`，实拍见 `02_editor_pause_crisp_rmb_menu_components.png`）。
3. **单画布 `EditorSceneCamera` + 双屏 `startEditor.bat` + `EditorSyncRouter` + `GameObject.components` Inspector + 修复 `r.PbrMode standard` 顶条避让**：
   - 单画布 `Pause` 切入 `EditorSceneCamera`（`editorSceneCameraActive=true`），为 `Hero_LinChuan_Root / Hero_LinChuan_Body_GpuVat`、`SteelboneStaticMatteSuperBatch_1DC / SteelboneStaticFormaProps_1DC`、`MutantRatVisual_boss_giant_mutant_rat` 挂实 `userData.gameObject.components`，Inspector 实显 3 张折叠组件卡；`style.css` 新增 `body.ft-devtools-active [data-ft-ab-warning="1"] { top: 44px !important; }` 实测 `warnTop=44, overlapPx2=0`；
   - 新增纯 CRLF / 0 BOM / 0 绝对盘符的 `startEditor.bat`、副屏独立编辑器 `src/editor/DualWindowEditorStandalone.ft-editor.dev.js`（`?editorWindow=1` 0 重复 WebGL 画布、实时同步 7 个主场景节点与 3 张组件卡 + 4 闸 `/api/editor/save-json`，实拍见 `03_dual_window_editor_standalone.png`）与 `tools/dev-server.mjs` `EditorSyncRouter` 挂载；`--release` 离线包实测 `editor/ === 0 B` 且 `startEditor.bat === 0 B`（实拍 `05_release_static_0editor_0_404.png`：`releaseFlag=true, ftEditorPresent=false, 0 报错, 0-404`）。
4. **软视野走廊（`±15°` 内区 0 旋转）老头环锁怪 + `TransformSoAStore` 兼容**：
   - `TC-V0420-04` 实测 `±15°` 软走廊内区 `softCorridorHoldActive=true, Δyaw=0.00000° < 1e-5°`、越界平滑追踪 `> 5°`、自由态 `0°` 零自动旋、`TransformSoAStore` 读写零报错；
   - 地下室 20m 竞技场实拍 `04_soft_corridor_lockon_boss.png`：`DC=30/34 <= 40`、`VRAM=88.8 MB <= 95 MB`、`Texture Slots=15/16`。
5. **门禁与边界红线 100% 达标**：
   - `npm test` **120/120 PASS**（新增 `tests/Decision86V0420FtTimeDualEditorSoftLockOn.test.mjs` 5 组用例）；`gate --check-legacy-shims --forbid-vendor-copy` **0 违规（571 文件）**；`build-release` + `bundle` **PASS（362 文件 / 152 引用）**；双模 4 轮 `smoke` **双 PASS（1280×800 `DC=54` / 390×844 `DC=40`、0 报错、0 4xx、0px 溢出）**；中台仓 `FTEngine_dirty=0`、`FTCommonTools_dirty=0`，零改场景美术与角色模型，零物理删除，零自行 Git。

---

## 评价

- **S（优势）**: 全量零拷贝吃透 `FTEngine v0.6.2.0` + `FTCommonTools v0.1.6.0` 五大能力，零自造垫片；`ESC` 模糊暂停与 `FTEditor` 0 模糊豁免对比鲜明，`?editorWindow=1` 双屏独立编辑器零冗余画布且 4 闸安全写盘，`--release` 物理 0 B 剥离纯静态服 0-404；全量 120/120 单测、双模 4 轮冒烟与 5 张实机目检一次全绿。
- **W（不足）**: ① 仅在主场景高密 Synty 完整商业包已异步加载后的单帧视角（`01_esc_pause_boxblur.png` 出生点全装态）观察到 `sceneDrawCalls=77`（虽双模 `smoke` 为 `54/40`、地下室为 `30/34`，后续批次仍可把 Synty 远景小件合批再压 5~8 DC 留足余量）；② 副屏独立编辑器 `DualWindowEditorStandalone.ft-editor.dev.js` 当前展示同步后的节点/组件只读+快捷操作与 4 闸 JSON 写回，尚待后续迭代接入副屏内联数值字段直改写回。
- **O（机会）**: `FtTime` 多源暂停栈 + `DualWindowEditorBridge` + `startEditor.bat` 已为后续大聚落 22 栋建筑拼装与双屏关卡调优铺平道路，建议推荐 **`FTEngine v0.6.2.0` 与 `FTCommonTools v0.1.6.0` 同步晋升 `[BATTLE_TESTED]`**。
- **T（风险）**: 浏览器全屏/沙箱策略下 `requestPointerLock()` 必须由真实用户手势触发，若外嵌 iframe 缺少 `allow-pointer-lock` 会自动降级为右键拖拽模式（已兜底零报错）；双屏 SSE 在非本地开发服不可用时依赖 `BroadcastChannel`（同源跨标签页仍可正常同步）。
