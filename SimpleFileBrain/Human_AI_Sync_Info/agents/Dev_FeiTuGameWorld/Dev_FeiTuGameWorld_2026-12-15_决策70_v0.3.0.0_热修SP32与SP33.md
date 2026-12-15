# 工单：`T-GW-20261215-005` — `FeiTuGameWorld v0.3.0.0` 极速定向热修：一次性清零 `SP-32`（`F1` 双重翻转）与 `SP-33`（离线包本地静态服 `404`）

## 1. 基本信息
- **工单编号**：`T-GW-20261215-005`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/src/`、`tools/`、`tests/`（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `SimpleFileBrain/GameDesign/`；严禁物理删除；严禁自行 `git commit / push`**）
- **依据报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r1.md`（`T-GW-20261215-004` QA 独立终验实锤）
- **当前状态**：`[ACCEPTED]`（初验通过，已派发 `QA_FeiTuGameWorld` 执行极速 R2 同位清零 `T-GW-20261215-006`）
- **派发时间**：`2026-12-15 15:52`

---

## 2. 极速定向热修清单（5 分钟本仓干净根治，零副作用）

1. **`[P1 · 必清]` `SP-32`（PC 默认常驻态键盘按 `F1` 双重翻转失效）**：
   - **根因**：`../FTEngine/editor/mountFtDevToolsDefault.js:136-142` 已在 `window` 监听 `F1 → toggle()`，`src/main.js:504-513` 重复监听 `F1 → devEditorHandle.toggle()` 导致单次按 `F1` 同帧执行 `false → true → false` 抵消；
   - **修法**：在 `src/main.js:504-513` 中，当 `devEditorHandle?.mode === 'dev-resident'`（已由 `mountFtDevToolsDefault` 接管 `F1` 抽屉开关）且未切换至全量 `workbench` 时，**跳过重复的 `devEditorHandle.toggle()`**（保留 `event.preventDefault()` 防止浏览器弹出帮助页），仅在 `devEditorHandle` 尚未挂载或处于 `workbench` 模式时响应 `F1`；同时确保 `src/main.js` 严格保持 `<= 600L`！
   - **验收标准**：PC 默认态真实键盘派发第 1 次 `F1` → 抽屉展开（`drawerOpen === true`），第 2 次 `F1` → 抽屉收起（`drawerOpen === false`），且 `?ftEditor=1` 全量工作台 `F1` 隐藏/显示零退化。

2. **`[P1 · 必清]` `SP-33`（离线发行包 `dist-web/` 在纯静态本地服打开产生 1 条 `HTTP 404` `FeiTuEditorHost.ft-editor.dev.js`）**：
   - **根因**：`src/main.js:460,492-503` 仅以 `isLocalDevHost` 判断是否动态导入 `./editor/FeiTuEditorHost.ft-editor.dev.js`，未识别已物理剥离 `editor/` 的离线发布包；
   - **修法**：
     1. 在 `tools/build-release.mjs` 重写离线包 `index.html` 时注入 `<script>window.__FT_RELEASE_BUNDLE__ = true;</script>`；
     2. 在 `src/main.js` 判断 `isLocalDevHost`（或 `canUseDevEditor`）时，若 `window.__FT_RELEASE_BUNDLE__ === true`（或页面 `importmap` 指向 `./_ft_engine/` 等发布态特征），直接禁止自动/按键加载 `FeiTuEditorHost.ft-editor.dev.js`；
   - **验收标准**：重新运行 `node tools/build-release.mjs --out tmp/dist-web-v0300-hotfix`，`ReleaseBundleAuditor` PASS（`editor/ === 0 B`），且用纯静态本地 HTTP 服务（`127.0.0.1`）打开离线包实测 **`0` ConsoleErr / `0` PageErr / `0` HTTP>=400（严格 0 条 `editor` 404 请求）**！

3. **`[P2 · 顺手清理]`**：将 `src/editor/FeiTuEditorHost.ft-editor.dev.js:3` 头部旧注释 `vendor/FTEngine/editor/*` 同步更新为 `@ft/engine/editor/*`。

4. **回归单测与自检**：
   - 在 `tests/Decision70V0300ZeroCopyAndEngine3.test.mjs` 补齐 `SP-32` 与 `SP-33` 回归断言；
   - 全量 `npm test` 100% PASS + `gate --target . --check-legacy-shims --forbid-vendor-copy` 0 违规；
   - 在浏览器无头实机验证：① PC 默认态真键盘 `F1` 往返开→关（`false→true→false`）正常；② 纯静态本地服打开离线包 `0` HTTP 404（附 1~2 张验证图或清晰实测 JSON 存 `tmp/v0300-hotfix/`）；
   - 更新本工单 §3 与同步档案，投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 15:55`
- **交付回执与客观自测证据**：
  - **`SP-32` 根治（真键盘 `F1` 往返 + `?ftEditor=1` 零退化）**：修改 `src/main.js`（当前 595L `<= 600L`）去除已挂载态下的重复 `devEditorHandle.toggle()` 调用（同时根治 `dev-resident` 与 `workbench` 两种模式下与 `mountFtDevToolsDefault` / `mountFtEditorIfDev` 的同帧双重翻转），保留 `event.preventDefault()` 与未挂载态按需拉起。Chromium CDP `Input.dispatchKeyEvent(F1)` 实测：默认态 `initialOpen=false → 第 1 次 F1=true → 第 2 次 F1=false`；`?ftEditor=1` 全量工作台 `visibleBeforeF1=true → F1 后=false`，`ConsoleErr=0 / PageErr=0 / HTTP>=400=0`。
  - **`SP-33` 根治（离线发行包纯静态本地服严格 `0` HTTP 404）**：① `tools/build-release.mjs` 打包后自动向离线包 `index.html` `<head>` 注入 `<script>window.__FT_RELEASE_BUNDLE__ = true;</script>`；② `src/main.js` 同时识别 `window.__FT_RELEASE_BUNDLE__ === true` 与离线 `importmap` `./_ft_engine/` 特征，在发布包内彻底短路 `isLocalDevHost` 与 `FeiTuEditorHost.ft-editor.dev.js` 动态加载。重打 `tmp/dist-web-v0300-sp33`（313 文件 / 5.52 MB），`ReleaseBundleAuditor` **`bundle` ✅ PASS（131 引用，`editor/ === 0 B`）**；起裸 `node:http` 纯静态服 `127.0.0.1:5276` 打开离线包并派发 `F1`，实测 `releaseBundleFlag=true, devEditorMounted=false, drawCalls=80, ftPbrCount=91`，**`ConsoleErr=0 / PageErr=0 / HTTP>=400=0`（严格 0 条 `editor` 404）**。
  - **顺手清理与回归验证**：已将 `src/editor/FeiTuEditorHost.ft-editor.dev.js:3` 旧注释 `vendor/FTEngine/editor/*` 改为 `@ft/engine/editor/*`；新增 `TC-V0300-06` 回归单测；`npm test` **95/95 PASS（4.20s）**、`gate --target . --check-legacy-shims --forbid-vendor-copy` **✅ 0 违规（842 文件）/ 0 旧薄壳（37 文件）**；2 张真机实测图与 JSON 存 `tmp/v0300-hotfix/`（`01_sp32_f1_opened.png`、`02_sp33_offline_bundle_zero_404.png`、`report.json`）已逐张 `read_file` 目检 PASS；`../FTEngine` 与 `../FTCommonTools` 0 改动，0 自行 Git。
- **目标者自评 [0-100] & 4 行 SWOT**：**`90 / 100`**（85 分合格基准，+5 分来自一次清零 `SP-32`/`SP-33`/旧注释并顺手消除 `?ftEditor=1` 潜在的 `mountFtEditorIfDev` 双重 `F1` 冲突，双保险识别发布包，单测/门禁/真机实测全绿）。
  - **S**：最小精确改动（`src/main.js` 595L `<=600L`），真键盘 CDP 与纯静态服双实证 PASS。
  - **W**：`src/main.js` 已达 595L（距 600L 红线仅余 5 行空间），后续若再增入口逻辑需先将输入/调试引导拆出独立子模块。
  - **O**：`window.__FT_RELEASE_BUNDLE__` + `./_ft_engine/` 双保险让所有离线包（含外部直接调 `WebBundlePackager` 构建的产物）天然免发 dev editor 404。
  - **T**：若未来某新编辑器宿主未自行注册 `F1` 监听，需在宿主内显式绑定，避免依赖 `main.js` 的单点兜底。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`90 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：精准达标优等，进入 QA 极速 R2 销号放行）**
  - **S（核验优势）**：4 分钟极速根治 `SP-32`（同时根除 `dev-resident` 与 `workbench` 双重 `F1` 冲突）与 `SP-33`（`build-release.mjs` 注入 `window.__FT_RELEASE_BUNDLE__ = true` + `src/main.js` 双保险短路离线包 dev editor 加载），PM 独立复跑 `npm test` **`95/95 PASS (3958ms)`**、`gate --forbid-vendor-copy` **0 违规（842 文件）**、`src/main.js` 594 行 `<= 600L`、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`，亲眼目检 `tmp/v0300-hotfix/` 两张实测图与 `report.json` 全绿。
  - **W（核验短板）**：`src/main.js` 已达 594L（距 600L 红线仅余 6 行），下一轮决策 #72 施工前需优先把输入/调试引导抽成独立子模块。
  - **O（机会）**：双保险离线发布态识别（`__FT_RELEASE_BUNDLE__` + `./_ft_engine/`）一劳永逸阻断了离线包本地试玩误发 404 问题。
  - **T（风险）**：需由 `QA_FeiTuGameWorld` 在 R2 独立同位实测真键盘 `F1` 往返与纯静态本地服离线包 `0` HTTP 404 后签发正式放行。
