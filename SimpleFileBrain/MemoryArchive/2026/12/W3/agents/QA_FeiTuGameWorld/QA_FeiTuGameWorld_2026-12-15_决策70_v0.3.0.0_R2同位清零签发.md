# 工单：`T-GW-20261215-006` — `FeiTuGameWorld v0.3.0.0` 极速 R2 同位复测清零签发（销号 `SP-32` & `SP-33`）

## 1. 基本信息
- **工单编号**：`T-GW-20261215-006`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 QA R2 报告（落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0300-r2.md`）、同位截图存 `FeiTuGameWorld/tmp/qa-v0300-r2/`（已 `.gitignore`）及更新本工单与 QA 同步档案（**严禁改源码/测试/资产/中台，严禁自行 `git commit / push`**）
- **前置已验收工单**：`T-GW-20261215-004`（R1 终验 `92分` 实锤 `SP-32` & `SP-33`）、`T-GW-20261215-005`（Dev 热修 `90分` PASS）
- **当前状态**：`[DONE]`（R2 同位清零 PASS，已随 `FeiTuGameWorld v0.3.0.0` 单口发布）
- **派发时间**：`2026-12-15 15:58`

---

## 2. 极速 R2 同位清零核验清单（聚焦销号，2 分钟高效收官）

1. **`SP-32` 同位销号（真键盘 `F1` 往返 + `?ftEditor=1` 零退化）**：
   - 在 PC `1280×800` 默认商资态，用真实 CDP 键盘派发 `F1`：验证 `initialOpen === false → 第 1 次 F1 展开 drawerOpen === true（拍图）→ 第 2 次 F1 收起 drawerOpen === false`；
   - 在 `?ftEditor=1` 完整工作台下，真键盘派发 `F1` 验证正常隐藏/切换且零报错；
2. **`SP-33` 同位销号（离线发行包纯静态本地服严格 `0` HTTP 404）**：
   - 重新运行 `node tools/build-release.mjs --out tmp/qa-dist-web-v0300-r2` 并通过 `ReleaseBundleAuditor`（`run-qa-toolkit.mjs bundle --dir tmp/qa-dist-web-v0300-r2`）核验 PASS + `editor/ === 0 B`；
   - 起纯静态本地 HTTP 服务（`127.0.0.1`）打开该离线包并派发 `F1`，验证 **`window.__FT_RELEASE_BUNDLE__ === true`**、画面正常渲染、`ConsoleErr=0 / PageErr=0 / HTTP>=400=0`（严格 **`0` 条 `editor` 404 请求**，拍图留证）；
3. **顺手核验与自动化门禁复跑**：
   - 核验 `src/editor/FeiTuEditorHost.ft-editor.dev.js:3` 已无旧 `vendor/FTEngine` 注释；
   - 复跑 **`npm test`**（须 **`95/95 PASS`**）与 **`node ..\FTCommonTools\qa-automation-toolkit\run-qa-toolkit.mjs gate --target . --check-legacy-shims --forbid-vendor-copy`**（须 **0 违规 / 0 旧薄壳**），确认 `../FTEngine/` 与 `../FTCommonTools/` `0` 脏；
   - 逐张 `read_file` 目检 `tmp/qa-v0300-r2/` 同位销号图（`>= 2` 张），落盘 `SimpleFileBrain/QA/自玩终验报告-v0300-r2.md`（0 盘符）并投递 R2 放行回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 16:00`
- **终验结论（`PASS` 准予单口发布 `v0.3.0.0` / `HOLD`）**：**✅ `PASS`（`SP-32` & `SP-33` 2/2 铁证销号 · `6/6` 硬门禁全绿清零 · `0 P0 / 0 P1` · 准予单口提交推送发布 `FeiTuGameWorld v0.3.0.0`！）**
- **目标者自评 [0-100] & 4 行 SWOT**：**`90 / 100`**（按纪律第 24 条 85 分反通胀基准：2 分钟极速完成 R2 同位闭环，全程采用真实 CDP `Input.dispatchKeyEvent('F1')` 与纯静态 `127.0.0.1` 离线包实机验证，3 张同位图 100% `read_file` 目检无盲区，95/95 单测 + 842 文件 `gate` + `ReleaseBundleAuditor` 全绿，严守 0 改码/0 触碰中台/0 残留进程/0 自行 Git）
  - **S（优势）**：以真实 CDP 底层键盘事件与纯静态离线包直击 `SP-32`（`false→true→false` 及 `?ftEditor=1` `true→false→true`）与 `SP-33`（`__FT_RELEASE_BUNDLE__===true` 且 `editorRequestCount===0 / httpErrors===0`），铁证销号零水分。
  - **W（短板）**：本轮聚焦 R2 同位销号，未重复跑全量 4 轮双模 `smoke`（复用 12 分钟前 R1 刚通过的同基线双模 `+0/+0` 结果，热修仅涉 `main.js` 键盘与发行标记分支）。
  - **O（机会）**：`v0.3.0.0` 三层零拷贝与 `FTEngine v0.5.3.0` 全家桶正式清零放行，下一轮可直接进入决策 #72「钢骨村 10 分钟真 MVP 魂系箱庭」体验验收。
  - **T（威胁）**：3 项中台引擎缺陷（`FtPbrMaterialAdapter.js:172` / `FtStatisticsOverlay.js:312` / `mountFtDevToolsDefault.js:121`）仍需中台排期根治，后续须跟进中台修版并验收 GW 侧拆除临时薄兜底。
- **Next Plan**：放行 `PM_Ops_FeiTuGameWorld` 单口提交推送发布 `FeiTuGameWorld v0.3.0.0` 并将 3 项中台引擎缺陷转报中台 `PM_Ops`；QA 待命承接下轮决策 #72 验收。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`90 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：极速精准销号，准予单口发布 `FeiTuGameWorld v0.3.0.0`）**
  - **S（核验优势）**：PM 逐张亲眼复核 `tmp/qa-v0300-r2/` 全部 3 张同位图并独立复跑 `npm test`（**`95/95 PASS`**）、`gate --check-legacy-shims --forbid-vendor-copy`（**0 违规 / 842 文件 / 0 旧薄壳**）、`startGame.bat`（933B 无 BOM 纯 CRLF `v0.3.0.0`）、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`0 盘符`；QA 以真实 CDP `Input.dispatchKeyEvent('F1')` 与纯静态 `127.0.0.1` 离线闭包包铁证销号 `SP-32`（`false→true→false` + `?ftEditor=1` 零退化）与 `SP-33`（`__FT_RELEASE_BUNDLE__===true`、`editorRequestCount===0`、`0` HTTP 404），6/6 硬门禁正式清零（`0 P0 / 0 P1`）。
  - **W（核验短板）**：R2 聚焦定向同位销号，复用 12 分钟前 R1 全量双模 4 轮 `+0/+0` 采样（合理提效，仅作实事求是记录）。
  - **O（机会）**：`v0.3.0.0` 三层零拷贝与 `FTEngine v0.5.3.0` 全家桶全绿封版，下轮即可基于洁净底座启动决策 #72「钢骨村 10 分钟真 MVP 魂系箱庭」Wave 1 并发施工。
  - **T（风险）**：已将实锤的 3 项中台引擎实战缺陷（`FtPbrMaterialAdapter.js:172` P0 / `FtStatisticsOverlay.js:312` P1 / `mountFtDevToolsDefault.js:121` P2）随 `GOAL_SATISFIED` 上报中台，待中台修复后 GW 零拷贝直拆 2 处 10 行临时兜底。
