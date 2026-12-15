# 工单：`T-GW-20261215-007` — 决策 #73：`FeiTuGameWorld v0.3.1.0` 钢骨村 10 分钟真 MVP 魂系箱庭 + `FTEngine v0.5.5.0` 全链路实玩独立终验签发

## 1. 基本信息
- **工单编号**：`T-GW-20261215-007`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 QA 报告（落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r1.md`）、截图存 `FeiTuGameWorld/tmp/qa-v0310-r1/`（已 `.gitignore`）及更新本工单与 QA 同步档案（**严禁修改任何业务源码 / 测试 / 资产 / `GameDesign/`，严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`，严禁自行 `git commit / push`**）
- **前置已初验工单**：`T-GW-20261215-006`（`Dev_FeiTuGameWorld` `v0.3.1.0`，PM 初评 `91/100` PASS）
- **当前状态**：`[ACCEPTED]`（R1 终验极高质量完工，已采纳 HOLD 裁决并派发 `Dev_FeiTuGameWorld` 极速热修 `T-GW-20261215-008`）
- **派发时间**：`2026-12-15 18:52`

---

## 2. 决策 #73 全链路实玩硬门禁清单（严守 `SPEC-ENG-ROBUSTNESS-001` `R1~R8` 一票否决红线）

### 门禁 #1：钢骨村 10 分钟真 MVP 全动线一镜到底实玩验收（`GD-GW-SOULS-MVP-072`）
1. **东村口苏醒 & 前期纯人类装备红线**：验证默认出生在东村口 `(84,0,26)`，推锁死东门弹出“找村口大门钥匙（在周村长处）”；按 **`M`** 键验证主流程**严禁提前切出机甲**（须清晰提示“机甲须前往 719 基地获取”，并核查右下角文案是否误写 `按 M 切换东风-07`）；
2. **穿屋暖笼灯动线 + 单向捷径 + 2 伏击变异鼠**：
   - `B05` 拾取废铁撬棍 & 盐水止血瓶（`[R]` 回血有效）；
   - `B04` 拾取旧皮护腕（`+2 DEF`）& 碎纸 #1，实战迎战真 3D 28 骨**伏击变异鼠 #1**（**PM 重点关切**：核查 B04 诊所原有 3 只旧辐射蟑螂与伏击变异鼠同屋是否造成拥挤/挡视野/干扰锁敌，按真实玩家体验定级是否需热修在 `souls_10min` 模式清退旧蟑螂！）；
   - `B02` 换装改造半熔弹簧钢砍刀（`1/2` 切撬棍↔砍刀无撞键）并从北侧拉栓解锁 **`SHORTCUT_EAST_GATE`** 单向捷径门；
   - `B03` 迎战伏击变异鼠 #2 + 拾取磨刀石与碎纸 #2；
   - `B01` 与 **1024 面水密 `v3` 周村长**（同步抽查季墨/苏禾 v3）27 字极简对话解锁地下室，目检五官与服饰贴图清晰零破面；
3. **`20m × 20m × 5.8m` 宽阔地下室真 3D 巨鼠 Boss 战 → 开东门远眺 719 闭环**：
   - 下至 `y = -6.0m` 地下室，目检 4 根承重柱、天窗冷光柱与暖笼灯轮廓可读性（绝不黑成一团），核查靠近南墙/4 柱旋转相机是否穿墙或严重遮挡；
   - 迎战真 3D 28 骨 **地下室变异巨鼠 Boss**（`HP 420 / 韧性 100`）：验证锁怪双人同屏、**`Tab` 切换 `lock_chest ↔ lock_head` 双锁点**、5 招清晰前摇与翻滚躲避、撞柱眩晕硬直、失衡 75 处决、击杀掉落 `prop_east_gate_key`；
   - 返地面经单向捷径冲回东村口 `[E]` 开锁推门，实拍确认远眺东北 **719 基地剪影**与 16 字克制字幕（检查村外 DrawCall 与帧率是否健康、是否有上一段旧对话横幅残留过久）。

### 门禁 #2：`FTEngine v0.5.5.0` 全装拆垫片 + 6 层防撞键输入 + `0ms` 轻攻 + `FTAT v2` 实战验真
1. 核验 Phase M5 两处临时垫片已彻底拆除（`FtPbrAndAnimIntegration.js` 无缓存键补丁、`FeiTuEditorHost.ft-editor.dev.js` 无渲染器代理垫片）；
2. 实机检查 **`FT Statistics`**（原生 `postProcessComposer` 透传真 `sceneDrawCalls`，严格 **`0` `'--'` 空壳**、`Texture Slots <= 16 (OK)`、`GPU VAT / CPU Skin / RigidProc = 23 / 0 / 11 OK`），并真实 CDP 派发 **`F1`** 往返验证抽屉 `false→true→false` 零退化；
3. 验证 **`PlayerInputComponent`** 6 层防撞键栈（`drag` 右键转镜不误触防御、`Q/MMB` 锁怪与回正、`1/2` 切武器、`Tab` 切巨鼠锁点、`Space` 翻滚/冲刺、`F` 跳跃、`R` 喝药、`E` 交互）；
4. 验证 **`LayeredActionCombatComponent`** **`PressImmediateWithChargeUpgrade`**（按下 `0ms` 立即轻攻起手，前摇内持续按住无缝转蓄力，且无延迟粘滞感）；

### 门禁 #3：三层零拷贝 + `ReleaseDevAndDocsAuditor` 离线包 0-404 + 双模式 4 轮显存 `+0/+0`
1. 独立复跑 **`npm test`**（须 **`99/99 PASS`**）与 **`node ..\FTCommonTools\qa-automation-toolkit\run-qa-toolkit.mjs gate --target . --check-legacy-shims --forbid-vendor-copy`**（须 **0 违规 / 0 旧薄壳**）；
2. 独立复跑 `node tools/build-release.mjs --out tmp/qa-dist-web-v0310` 并经 `ReleaseBundleAuditor` / `ReleaseDevAndDocsAuditor` 核验 **`editor/ === 0 B`、`docs/ === 0 B`、`*.md === 0 B`、`UnityStatsProfilerPanel === 0 B`、`window.__FT_RELEASE_BUNDLE__ === true`**；起纯静态 `127.0.0.1` 打开离线包并派发 `F1`，实测 **`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`（严格 0 条 404）**；
3. 独立执行双模式（商资 & `--no-commercial`）× 双视口（`1280×800` & `390×844`）4 轮 `smoke` 显存采样：**`ConsoleErr=0 / PageErr=0 / HTTP>=400=0 / 溢出=0px / VRAM Δ=+0/+0`**；并特别验证 `--no-commercial` 模式下伏击变异鼠与地下室巨鼠 Boss 优雅回退程序化模型零报错零 404；
4. 核验 `startGame.bat` 纯 CRLF 无 BOM（`v0.3.1.0`）、`../FTEngine` & `../FTCommonTools` 0 脏，并给出是否支持 `FTEngine v0.5.5.0` 晋升 **`[BATTLE_TESTED]`**（含复核 `FtPbrMaterialAdapter.js:177` 防呆建议）的独立 QA 结论！

---

## 3. 交付要求与回执规范
1. 在 `FeiTuGameWorld/tmp/qa-v0310-r1/` 留存 **`>= 7` 张**关键终验实拍图（覆盖东门锁门、1024 面 v3 周村长近景、`B04` 伏击变异鼠实战、`20m` 地下室巨鼠 Boss 锁怪搏杀、开东门远眺 719、商资 `390×844` 竖屏、纯静态离线包 0-404 及 `--no-commercial` 回退），全部亲眼 `read_file` 目检；
2. 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r1.md`（零盘符，附 3 大门禁逐项 PASS/HOLD 实测数据、缺陷分级与 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` 独立结论）；
3. 更新本工单 §4（含纪律第 24 条自评 + 4 行 SWOT）与 QA 同步档案，并调用 `node H:\aiworks\openGamePrj\SimpleFileBrain\tools\post-receipt.mjs --project FeiTuGameWorld --no-wake ...` 投递终验回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 4. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 19:01`
- **终验结论（`PASS` 准予单口发布 `v0.3.1.0` / `HOLD` 需定向热修）**：**⏸ `HOLD`（建议 5 分钟极速定向热修 3 项本仓体验 P1 `SP-35 / SP-36 / SP-37` 后执 R2 同位清零发布 `v0.3.1.0`；✅ 支持 `FTEngine v0.5.5.0` 有条件晋升 `[BATTLE_TESTED]`！）**——门禁 #2（`FTEngine v0.5.5.0` 全装拆垫片、`FT Statistics` 0 `'--'`、真键盘 `F1` 往返、6 层防撞键 `collisionCount=0`、`0ms` 轻攻转蓄力 `0` 额外槽、`GPU VAT 23/0/11 OK`）与门禁 #3（`99/99` `npm test`、`gate` 475 文件 0 违规、`ReleaseDevAndDocsAuditor` `editor/docs/*.md/UnityStatsProfilerPanel===0 B` + 纯静态服 `0-404`、双模式 4 轮 `smoke` 显存 `+0/+0`、`--no-commercial` 巨鼠回退 `0-404`、`startGame.bat` 纯 CRLF）全部 PASS，10 分钟真 MVP 全链路主干（东门锁门→B05 撬棍/药瓶 `[R]` 回血→B04 护腕/伏击鼠 #1→B02 砍刀/`1/2` 切武/单向捷径→B03 伏击鼠 #2→B01 1024 面 v3 周村长/季墨/苏禾→20m 地下室 28 骨巨鼠 Boss `Tab` 切锁点/撞柱眩晕/75 处决/掉钥匙→开东门远眺 719 与 16 字字幕）100% 跑通；但实玩一镜到底精准抓实 3 项直击人类首次试玩观感的本仓 P1：**`SP-35`**（B04 诊所原有 4 只旧蟑螂未清退致 5 怪同屋混战）、**`SP-36`**（开东门后右下角误写 `形态：废土徒步（按 M 切换东风-07）` 与锁定机甲矛盾）、**`SP-37`**（下梯进入地下室瞬间北侧铁梯粗黑双轨横挡屏幕正中 60% 视野）。
- **目标者自评 [0-100] & 4 行 SWOT**：**`92 / 100`**（按纪律第 24 条 85 分反通胀基准：一镜到底完整跑通 10 分钟真 MVP 全部节点直至 719 结局、实测 `0ms` 轻攻转蓄力与 6 层栈、复跑 `99/99` 单测 + 离线包 `0-404` + 双模式 4 轮 `smoke`、8 张高清图 100% `read_file` 审图，一举抓实 PM 点名核查的 B04 4 只旧蟑螂 `SP-35` 与右下角误导文案 `SP-36` 外加视觉实拍独捕的下梯铁梯挡屏 `SP-37`，并独立给出 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` 评审结论；自扣 8 分因首轮 `run-qa-v0310-r1.mjs` 未失焦控制台输入框致多键被拦截，经第二轮确定性步进脚本才全量补齐闭环）
  - **S（优势）**：真机一镜到底跑穿东门锁门→B05→B04→B02→B03→B01→20m 地下室 Boss（含撞柱 `1` 次 + 75 处决）→开东门 719 结局，以硬截图+源码行号实锤 `SP-35/36/37` 3 项高体感 P1，把所有坑挡在人类主理人 `gamebox1` 亲测之前。
  - **W（短板）**：SwiftShader `~1.2 FPS` 下原生键盘短延时易丢帧，首轮脚本因控制台输入框抢焦点导致部分交互未触发，通过二次确定性步进脚本完成全量验真。
  - **O（机会）**：3 项 P1 均为 `FeiTuGameWorld` 本仓 5 分钟极速热修项，清零后 `v0.3.1.0` 将成为可直接交付 `gamebox1` 亲手爽玩的第一个“钢骨村 10 分钟真 MVP 魂系箱庭”里程碑版本！
  - **T（威胁）**：若带着 B04 五怪混战、下梯黑梯挡屏与右下角 `按 M 切换东风-07` 误导直接放行，人类首次亲测 10 分钟 MVP 的沉浸感会大打折扣；另 `SP-39` 东村口 `DC 167~206` 需在下轮合批回落。
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 派发 `Dev_FeiTuGameWorld` 极速热修 `SP-35 / SP-36 / SP-37`（并顺手评估 `SP-38` 徒手隐藏双械）回单后，QA 立即执行 2 分钟极速 R2 同位 3 图销号，正式放行 `v0.3.1.0`！
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`93 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档）**
  - **S（核验优势）**：PM 亲眼抽检 `tmp/qa-v0310-r1/` 4 张关键实锤帧（`02`/`04`/`05`/`07`），确认 0 改码/0 触碰中台/0 自行 Git；QA 一镜到底完整跑通 10 分钟真 MVP 全链路直至 719 结局（含 `0ms` 轻攻转蓄力、6 层防撞键、撞柱眩晕、75 处决、离线包纯静态 0-404、双模式 4 轮显存 `<= +0/+0`），不仅精准坐实 PM 关注的 `SP-35`（B04 实为 4 只旧蟑螂 5 怪混战）与 `SP-36`（开东门右下角误写 `按 M 切换东风-07`），还独捕到极具破坏力的视觉大坑 **`SP-37`（下梯落点北侧铁梯粗黑双轨横挡屏幕正中 60% 视野）**，同时给出客观可信的 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` 独立评审结论。
  - **W（核验短板）**：首轮脚本因控制台输入框抢焦点需二次确定性步进脚本才完成全链路采集（已如实自省，效率仍极高）。
  - **O（机会）**：3 项 P1 均为 `FeiTuGameWorld` 本仓 5 分钟内可根治问题，热修并经 R2 同位 3 图销号后，即可向 `gamebox1` 交付高完成度首版「钢骨村 10 分钟真 MVP」。
  - **T（风险）**：须由 R2 独立同位实拍验证下梯落点第 1 帧无梯柱遮挡、B04 仅余伏击变异鼠 #1 1v1 舞台、及开东门右下角绝无 `按 M 切换东风-07`。
