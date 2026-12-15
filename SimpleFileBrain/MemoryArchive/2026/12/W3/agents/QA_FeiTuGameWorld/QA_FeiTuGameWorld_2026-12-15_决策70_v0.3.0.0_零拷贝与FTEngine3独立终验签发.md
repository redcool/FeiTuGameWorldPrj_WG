# 工单：`T-GW-20261215-004` — 决策 #70 Phase M5：`FeiTuGameWorld v0.3.0.0` 三层零拷贝 + `FTEngine v0.5.3.0` 全家桶独立实机终验签发

## 1. 基本信息
- **工单编号**：`T-GW-20261215-004`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 QA 报告（落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r1.md`）、截图存 `FeiTuGameWorld/tmp/qa-v0300-r1/`（已 `.gitignore`）及更新本工单与 QA 同步档案（**严禁修改任何业务源码 / 测试 / 资产 / `GameDesign/`，严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`，严禁自行 `git commit / push`**）
- **前置已验收工单**：
  - `T-GW-20261215-002`（`Designer`：`GD-GW-SOULS-MVP-072` 钢骨村 10 分钟真 MVP 魂系箱庭总纲，PM 终评 `90/100` PASS）
  - `T-GW-20261215-003`（`Dev`：`v0.3.0.0` 零拷贝切仓 + `FTEngine v0.5.3.0` 全家桶实战接入，PM 初评 `91/100` PASS）
- **当前状态**：`[ACCEPTED]`（R1 终验高质量完工，已采纳 HOLD 裁决并派发 `Dev_FeiTuGameWorld` 极速热修 `T-GW-20261215-005`）
- **派发时间**：`2026-12-15 15:40`

---

## 2. 独立终验硬门禁清单（严守 `SPEC-ENG-ROBUSTNESS-001` `R1~R8` 一票否决红线）

> **注意运行方式变更（三层零拷贝模式）**：本仓已退役 `vendor/FTEngine/` 与 `vendor/FTCommonTools/`，Node 单测须通过 **`npm test`**（内部挂载 `../FTCommonTools/static-dev-server/FtWorkspaceLoader.mjs`）执行，勿直接运行裸 `node --test`！

### 门禁 #1：三层零拷贝与离线发布闭包核验（`R1`）
1. 核实 `vendor/FTEngine/` 与 `vendor/FTCommonTools/` 已完全移出并软归档在 `.trash/2026-12-15_v0300_retired_vendor_copies/`（0 物理删除；`vendor/three/` 与 `vendor/jsm/` 离线保留）；全仓 `src/`、`tests/`、`tools/` **0 处真实 `vendor/(FTEngine|FTCommonTools)` import**；`../FTEngine/` 与 `../FTCommonTools/` `git status` 干净；
2. 独立复跑 **`npm test`**（须 **`94/94 PASS`**）与 **`node ..\FTCommonTools\qa-automation-toolkit\run-qa-toolkit.mjs gate --target . --check-legacy-shims --forbid-vendor-copy`**（须 **0 违规 / 0 旧薄壳**）；
3. 独立复跑 `npm run build:release`（或 `node tools/build-release.mjs --out tmp/qa-dist-web-v0300`）并用 `ReleaseBundleAuditor`（`run-qa-toolkit.mjs bundle --dir tmp/qa-dist-web-v0300`）核验 **0 未解析裸说明符 + `editor/ === 0 B` 物理剥离**；并用静态服务实机打开该离线包验证 0 报错可渲染！
4. 核验第二入口 **`tools/anim-blend-editor.html`** 在零拷贝开发服下打开 0 报错、0 404；核验 `startGame.bat` UTF-8 无 BOM + 纯 CRLF + 含 `v0.3.0.0`。

### 门禁 #2：`FT_PBR` 零妥协真上屏与 `r.PbrMode` 实机核验（`R2`）
1. PC `1280×800` 商资版实机核验默认 `activeMode === 'ft_pbr'`、`convertedCount >= 90`、管线纹理槽 **`<= 16`（OK）**，室内进入 B01 确认 `interiorFloor >= 0.24` 不压暗不发黑；
2. 通过 `FT Statistics` 控制台执行 **`r.PbrMode standard`**，确认触发明确黄色降级警示条且无报错，再切回 **`r.PbrMode ft_pbr`** 恢复清晰正常。

### 门禁 #3：球体摄影机 v2.1 + 门口/栏杆实战核验（`R4`）
1. 执行 **`cam.DebugSphere 1`**，走到 B01 防爆门门口与围墙/栏杆处旋转镜头，实拍确认蓝青球体线框可见、实墙零穿面、细杆/Synty 装饰件平顺 Dither、门口零抽搐（`Chatter Lock`）；
2. 验证 `?ftEditor=1` 完整编辑器工作台与普通 URL 默认常驻 `mountFtDevToolsDefault`（顶角胶囊 + `F1` 展开 `SceneGraph Outliner` & `FT_PBR Live Material Inspector`）均无 0px 塌缩、无 Console Error。

### 门禁 #4：GPU `AnimTexture` 默认化与 `stat anim` / `FT Statistics` 零 `'--'` 空壳（`R6 / R8`）
1. 检查默认与展开态 `FT Statistics`（`stat rhi`、`stat unit`、`stat anim`、`stat phys`）：全部关键指标须真采真报，**严格 `0` 处 `'--'` 空壳**；
2. 核验 `stat anim` 读数：`CPU Skin === 0`、`GPU VAT >= 20`（主角 + 全村 50 骨村民 + 71 骨机甲）、`RigidProc >= 11`（Forma 非骨骼刚体显式豁免）、`Anim Mode / Guard === OK`（零误报黄警）。

### 门禁 #5：双模式 × 双视口 4 轮显存零泄漏 + 商资版 `390×844` 补拍（`R8`）
1. 独立执行双模式（商资 & `--no-commercial`）× 双视口（`1280×800` & `390×844`）无头 `smoke` 与 4 轮模式切换显存采样：严格 **`ConsoleErr=0 / PageErr=0 / HTTP>=400=0 / 溢出=0px / VRAM Δ=+0/+0`**；
2. **特别补拍**：Dev 自测图 `05_mobile_390x844_portrait.png` 为无商资程序化模型，请 QA 在 `tmp/qa-v0300-r1/` 中**同时实拍商资版 `390×844` 竖屏**与 `--no-commercial` `1280×800` 画面，逐张 `read_file` 亲眼目检无黑屏/无叠压/无穿模！

### 门禁 #6：复核并汇总 Dev 汇报的 3 项中台引擎实战缺陷（不修改引擎，仅独立复核）
- 确认以下 3 项中台缺陷在 `v0.3.0.0` 中是否被妥善临时兜底且无运行期副作用，并记录是否发现新引擎缺陷供 PM 上报中台：
  1. `[P0]` `../FTEngine/rendering/pbr/FtPbrMaterialAdapter.js:172`（遗漏 `prevCacheKey` 致 8 槽/4 槽 VAT 缓存键冲突）
  2. `[P1]` `../FTEngine/profiler/FtStatisticsOverlay.js:312`（后效 Blit 误报 `1 DC`）
  3. `[P2]` `../FTEngine/editor/mountFtDevToolsDefault.js:121`（抽屉展开未刷新 `pbrStatusEl`）

---

## 3. 交付要求与回执规范
1. 在 `FeiTuGameWorld/tmp/qa-v0300-r1/` 留存 `>= 6` 张关键终验实拍图（覆盖商资 PC `FT_PBR+stat rhi`、B01 室内/`cam.DebugSphere 1`、`r.PbrMode standard` 警示或 `FTEditor` 抽屉、`stat anim` GPU VAT、**商资版 `390×844` 竖屏**、`--no-commercial` `1280×800` 及离线闭包包实机图），全部亲眼 `read_file` 目检；
2. 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r1.md`（零盘符，附 6 项硬门禁逐项 PASS/FAIL 实测数据、缺陷分级与放行结论）；
3. 更新本工单 §4（含纪律第 24 条自评 + 4 行 SWOT）与 QA 同步档案，并调用 `node H:\aiworks\openGamePrj\SimpleFileBrain\tools\post-receipt.mjs --project FeiTuGameWorld --no-wake ...` 投递终验回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 4. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 15:47`
- **终验结论（`PASS` 准予单口发布 `v0.3.0.0` / `HOLD` 需定向热修）**：**⏸ `HOLD`（建议 5 分钟极速热修 2 项本仓 P1 后执 R2 极速清零发布 `v0.3.0.0`）**——三层零拷贝、`94/94` `npm test`、`gate` 842 文件 0 违规、`FT_PBR` 94 材质 `15/16` 槽、`r.PbrMode standard` 黄条警示、`cam.DebugSphere 1` B01 门洞与室内明亮通透、`FT Statistics` 0 `'--'` 与 `stat anim 20/0/11 OK`、`?ftEditor=1` 完整工作台、`anim-blend-editor.html` 0 错、双模式×双视口 4 轮 `smoke` 显存 `+0/+0` 及商资 `390×844` 竖屏补拍全部 PASS，且 3 项中台引擎缺陷均在源码 100% 实锤复核；但实机穿透单测盲区抓实 **`[P1] SP-32`**（`src/main.js:504-513` 与 `mountFtDevToolsDefault.js:136-142` 双重监听 `F1` 致键盘按 `F1` 同帧翻转失效）与 **`[P1] SP-33`**（纯静态服打开离线包 `tmp/qa-dist-web-v0300` 时仍因 `isLocalDevHost` 触发 1 条 `HTTP 404` `GET /src/editor/FeiTuEditorHost.ft-editor.dev.js`），两项均可在 `FeiTuGameWorld` 本仓 5 分钟内干净根治。
- **目标者自评 [0-100] & 4 行 SWOT**：**`91 / 100`**（按纪律第 24 条 85 分反通胀基准：完整复跑全部自动化门禁、纯静态离线包、双模式 4 轮显存采样与 9 张全覆盖高清实拍并 100% `read_file` 审图，真实键盘派发与纯静态网络拦截穿透自检盲区精准抓实 `SP-32` 与 `SP-33` 2 项高体感 P1 并附精确文件行号与修法；扣分点为首轮脚本未展开统计面板与未真正交互开启 B01 门，经二次补拍才全量闭环）
  - **S（优势）**：真键盘派发 `F1` 与真纯静态服拦截离线包，一次性穿透单测和“仅点胶囊”自检的盲区，实锤 `SP-32`/`SP-33` 并 100% 源码复核 3 项中台引擎缺陷。
  - **W（短板）**：首轮采集脚本未调用 `sim.tryInteract()` 开启 B01 门洞，靠二次补拍 `run-qa-v0300-r1-extra.mjs` 才完整补齐 B01 室内明亮度与展开态统计图。
  - **O（机会）**：待 `Dev` 5 分钟修复 `SP-32` & `SP-33` 后，QA 仅需 ~1 分钟 R2 同位复测即可实现 `v0.3.0.0` 零缺陷里程碑发布。
  - **T（威胁）**：若忽略离线包本地静态服 `404` 或 `F1` 快捷键失效直接放行，人类主理人 `gamebox1` 首次开包按 `F1` 或查看 Network 面板即刻踩坑，影响 `v0.3.0.0` 大版本口碑。
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 派发 `Dev_FeiTuGameWorld` 极速热修 `SP-32`（`src/main.js` 去重 `F1`）与 `SP-33`（`build-release.mjs`/`src/main.js` 离线包禁发 `editor` 404）并回单后，立即执行 R2 极速同位清零复测签发 `v0.3.0.0`。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`92 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档）**
  - **S（核验优势）**：PM 亲眼抽检 `tmp/qa-v0300-r1/` 5 张关键证据帧（`03`/`04b`/`05`/`06`/`08`）并核对 `src/main.js:455-514` 源码，确认 0 改码/0 触碰中台/0 自行 Git；QA 通过真键盘派发 `F1` 与纯静态服打开离线闭包包，精准穿透了单测与点击胶囊自检盲区，100% 源码级实锤 **`[P1] SP-32`（`F1` 双重翻转失效）**与 **`[P1] SP-33`（离线包本地静态服 `404` `FeiTuEditorHost`）**，同时补齐商资版 `390×844` 竖屏与 B01 室内暖灯实拍、完成 3 项中台引擎缺陷源码复核。
  - **W（核验短板）**：首轮采集脚本漏了 `sim.tryInteract()` 进 B01 与展开统计面板，需二次补拍 `run-qa-v0300-r1-extra.mjs` 才收齐 9 图。
  - **O（机会）**：两项 P1 均在 `FeiTuGameWorld` 本仓 5~10 行可干净根治，现已派发极速热修 `T-GW-20261215-005`，预计 R2 极速同位复测即可实现 `v0.3.0.0` 零缺陷发布。
  - **T（风险）**：R2 复测须再次用真实键盘派发 `F1`（至少往返开→关两拍）及纯静态服 Network 监听复验离线包 `0` HTTP 404，防止修补引入 `?ftEditor=1` 退化。
