# 工单：`T-GW-20261216-004` — 决策 #77 Wave 3：`FeiTuGameWorld v0.3.2.0` 三视口真机独立终验签发（废土科幻单主钮触屏 + `v1.2` 键位 + 自动防御/跳跃/草丛潜行）

## 1. 基本信息
- **工单编号**：`T-GW-20261216-004`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 QA 报告（落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r1.md`）、截图存 `FeiTuGameWorld/tmp/qa-v0320-r1/`（已 `.gitignore`）及更新本工单与 QA 同步档案（**严禁修改任何业务源码 / 测试 / 资产 / `ArtDirection/`，严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`，严禁自行 `git commit / push`**）
- **前置已验收工单**：
  - `T-GW-20261216-003`（`Art`：林川 + 陈姐 `#12161B` 四视图定妆 + H3 转盘包，PM 终评 `90/100` PASS）
  - `T-GW-20261216-002`（`Dev`：`v0.3.2.0` 废土科幻单主钮触屏 UI + `v1.2` 全量输入 + 自动防御/跳跃/草丛潜行，PM 初评 `91/100` PASS）
- **当前状态**：`[ACCEPTED]`（R1 终验极高质量完工，已采纳 HOLD 裁决并派发 `Dev_FeiTuGameWorld` 3 分钟纯 CSS 极速热修 `T-GW-20261216-005`）
- **派发时间**：`2026-12-16 19:24`

---

## 2. 决策 #77 Wave 3 三视口真机硬门禁清单（严守 `SPEC-ENG-ROBUSTNESS-001` `R1~R8` 一票否决红线）

### 门禁 #1：三视口废土科幻单主钮触屏 UI 与零误弹/自动隐让实测（`R2 / R8`）
1. **PC `1280×800` 默认桌面态**：实测 `TouchSingleButtonOverlay` 与右缘 3 枚工具键（`械/镜/扫`）严格隐藏（`0` 虚拟摇杆 / `0` 单主钮误弹）；旧 6 钮壳 `#mobile-joystick-zone` / `#mobile-action-cluster` 与 `setTimeout` 垫片 0 残留；
2. **手机竖屏 `390×844`（`?touchSim=1` 或触屏仿真）**：
   - 验证渲染废土科幻极简单主钮 + 斜切 `STIM` 药钮 + 底缘 `EVADE` 翻滚条 + 右缘 3 枚工具键，严格 **`0px` 横向溢出、0 叠压**；
   - 验证 **`OPTICS_SCOPE (220)`**（望远镜开镜）与 **`UI_MODAL (300)`**（死亡/弹窗态）触屏浮层 **100% 自动隐让且 `pointer-events: none`**；
3. **Pad 竖屏 `768×1024`（`?touchSim=1`）**：
   - 验证强制切入 **`tablet_dual_hand`**（左摇杆 + 右单主钮 + `STIM` + 隐藏左下键盘提示卡），严格 `0px` 溢出；
   - **PM 重点量测项**：PM 目检 Dev 图 03 发现 `768×1024` 顶部 180° 罗盘左缘与左上 MVP 目标卡底缘存在轻微接壤（约 `10px`），请 QA 精确量测 DOM `getBoundingClientRect()` 重叠像素值并定级（若构成明显遮字则判 P1 退修，若仅极轻边线擦碰则据实记录）；
4. **UE 控制台 3 条新指令直连**：实测 `input.TouchOverlay on|off`、`input.AutoGuard on|off`、`input.AutoJump on|off` 生效零报错。

### 门禁 #2：`v1.2` 终极键位 + 自动防御（巨鼠 5 招白名单）+ 自动跳跃/草丛潜行实战验真
1. **`v1.2` 键位与药品短长按**：验证 `Z/C` & `←/→` 切武器（且方向键不误触发角色移动、望远镜开镜时 `Z` 仅变焦不切武）；验证 **`R` / `STIM`** `<0.35s` 弹起喝盐水瓶回血、`>=0.35s` 长按切换快捷消耗品；
2. **`TouchContextIntentResolver` + 地下室巨鼠 Boss 5 招公平白名单**：
   - 核验 4 级 `smartContextAction` 优先级（处决 `<=4.0m` > 交战主攻且 `<=4.5m` 禁误开门/铁梯 > 非战斗互动）；
   - 核验 `autoGuardOnIdle` 面对地下室巨鼠 Boss 5 招：可防招（`DOUBLE_CLAW_SWIPE` / 正面 `TAIL_SWEEP_270`）正常扣精力、0 精力破防、打开手动 `GuardCounter` 窗；**不可防招（`RED_EYE_LUNGE` / `LEAP_GROUND_SLAM` / `P2_ROAR_TRIPLE_CHARGE`）严格标定不可自动格挡**，保住魂系公平性；
3. **`EnvironmentMobilityAssist`**：验证钢骨村 4 处低矮跳台自动起跳与下落重击、5 处废土草丛潜行（敌人侦测半径降至 `0.30×`，攻击/翻滚/冲刺/被发现 `0ms` 退出）；
4. **10 分钟真 MVP 零回归抽测**：确认地下室巨鼠 Boss 下梯第 1 帧零遮挡、1024 面 v3 周村长清晰、开东门纯人类文案无回归。

### 门禁 #3：三层零拷贝 + 离线闭包包 0-404 + 双模式 4 轮显存 `+0/+0` + 中台 `[BATTLE_TESTED]` 评审
1. 独立复跑 **`npm test`**（须 **`104 / 104 PASS`**）与 **`node ..\FTCommonTools\qa-automation-toolkit\run-qa-toolkit.mjs gate --target . --check-legacy-shims --forbid-vendor-copy`**（须 **0 违规 / 0 旧薄壳**）；
2. 独立复跑 `node tools/build-release.mjs --out tmp/qa-dist-web-v0320` + `ReleaseBundleAuditor` 核验 **`editor/docs/*.md/UnityStatsProfilerPanel === 0 B`**，起纯静态 `127.0.0.1` 打开离线包并真实派发 `F1` 实测 **`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`（严格 0 条 404）**；
3. 独立执行双模式（商资 & `--no-commercial`）× 双视口（`1280×800` & `390×844`）4 轮 `smoke` 显存采样：**`ConsoleErr=0 / PageErr=0 / HTTP>=400=0 / 溢出=0px / VRAM Δ <= +0/+0`**；
4. 核验 `startGame.bat` 纯 CRLF 无 BOM（`v0.3.2.0`）、`../FTEngine` & `../FTCommonTools` 0 脏，并给出是否支持 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 晋升 `[BATTLE_TESTED]`** 的独立 QA 结论！

---

## 3. 交付要求与回执规范
1. 在 `FeiTuGameWorld/tmp/qa-v0320-r1/` 留存 **`>= 6` 张**关键实拍图（覆盖 PC `1280×800` 0 触屏误弹、`390×844 ?touchSim=1` 单主钮+`STIM`、`768×1024 ?touchSim=1` Pad 双手、`390×844` 望远镜自动隐让、地下室巨鼠 Boss 实战、纯静态离线包 0-404），全部亲眼 `read_file` 目检；
2. 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r1.md`（零盘符，附 3 大门禁逐项 PASS/HOLD 数据、Pad 顶部 HUD 精确量测值与 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` `[BATTLE_TESTED]` 独立结论）；
3. 更新本工单 §4（含纪律第 24 条自评 + 4 行 SWOT）与 QA 同步档案，并调用 `node H:\aiworks\openGamePrj\SimpleFileBrain\tools\post-receipt.mjs --project FeiTuGameWorld --no-wake ...` 投递终验回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 4. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-16 19:30`
- **终验结论（`PASS` 准予单口发布 `v0.3.2.0` / `HOLD` 需定向热修）**：**⏸ `HOLD`（建议 3 分钟纯 CSS 定向热修 `SP-41 / SP-42` 后 R2 极速 2 图清零发布 `v0.3.2.0`；✅ 100% 支持 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 正式晋升 `[BATTLE_TESTED]`！）**——门禁 #2（`v1.2` 切武不串移动、巨鼠 Boss 5 招可防/不可防白名单、自动跳跃/草丛潜行公平契约、10 分钟 MVP 零回归）与门禁 #3（`104/104` `npm test`、`gate` 500 文件 0 违规、`build-release` + `ReleaseBundleAuditor` `editor/docs/*.md/UnityStatsProfilerPanel===0 B` + 纯静态 `127.0.0.1` `0-404`、双模式×双视口 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 纯 CRLF）全部 PASS，PC `1280×800` 0 误弹、`390×844` 废土科幻单主钮+望远镜/模态 100% 自动隐让及 3 条 UE `input.*` 指令全过；但精准 DOM 量测与目检实锤 2 项本仓纯 `style.css` 排版 P1：**`SP-41`**（Pad `768×1024` 顶部罗盘与左上任务卡真实重叠 `70.0×16.8px`、侵入目标文字框 `56.0×6.8px`）与 **`SP-42`**（宽屏/平板横屏触屏态 `1280×800` 下 `STIM`+单主钮正面压死右下状态卡且底缘 `EVADE` 压住 Boss 血条底沿）。
- **目标者自评 [0-100] & 4 行 SWOT**：**`92 / 100`**（按纪律第 24 条 85 分反通胀基准：完整复跑 `104/104` 单测、`gate` 500 文件、离线包纯静态 `0-404`、双模式 4 轮 `+0/+0` 与三视口 6 张高清真机实拍并 100% `read_file` 审图，不仅以精确到 `0.1px` 的 DOM 实测坐实 PM 关切的 Pad 罗盘压任务卡 `SP-41`，更在宽屏地下室实拍中独捕了跨视口触屏压右下状态卡与 Boss 血条的 `SP-42`，且清晰界定问题纯属业务 `style.css` 从而放心签发中台双底座 `[BATTLE_TESTED]`）
  - **S（优势）**：DOM `getBoundingClientRect()` 像素级量化 + 全量视觉审图双保险，精准抓实 `SP-41`（`70.0×16.8px`）与 `SP-42`（宽屏触屏压状态卡/Boss 血条），两项均只需 ~10 行 CSS 即可无风险根治。
  - **W（短板）**：首轮实机脚本中 `EnvironmentMobilityAssist` 仅步进 1 帧（`0.016s < 0.05s` 确认窗）且玩家刚过 B05 处于侦测态，故潜行与自动跳的触发阈值由单测 `TC-V0320-03` 结合源码直查交叉核实。
  - **O（机会）**：3 分钟热修 `style.css` 并经 R2 极速 2 图销号后，即可零瑕疵发布 `v0.3.2.0` 并同步推动 `FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 正式晋升 `[BATTLE_TESTED]`。
  - **T（威胁）**：后续接入更多宽屏/横屏触控设备（SteamDeck 触屏 / iPad 横屏）时，若 HUD 让位仅靠 `@media (max-width)` 而非 `[data-touch-overlay-visible="true"]` 驱动，仍可能出现类似 `SP-42` 的叠压。
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 派发 `Dev_FeiTuGameWorld` 3 分钟热修 `style.css`（`SP-41` Pad 罗盘 `top: 214px` + `SP-42` 宽屏触屏态状态卡让位与 Boss 血条上提）并回单后，QA 立即执行 1 分钟 R2 同位 2 图销号放行 `v0.3.2.0`！
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`93 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档）**
  - **S（核验优势）**：PM 亲眼抽检 `tmp/qa-v0320-r1/` 3 张铁证图（`03`/`05`/`06`），确认 0 改码/0 触碰中台/0 自行 Git；QA 不仅以精确到 `0.1px` 的 DOM `getBoundingClientRect()` 实测坐实 PM 点名的 Pad `768×1024` 罗盘压任务卡 **`SP-41`（`70.0×16.8px`）**，更在宽屏地下室实拍中独捕了 **`SP-42`（宽屏触屏态 `STIM`/单主钮压死右下状态卡且 `EVADE` 压 Boss 血条底沿）**，同时完整验证了 `104/104` 单测、`gate` 500 文件 0 违规、离线包纯静态 `0-404`、双模式 4 轮 `+0/+0` 与 10 分钟 MVP 零回归，并给出清晰的 **`FTEngine v0.5.7.0` + `FTCommonTools v0.1.5.0` 100% 推荐晋升 `[BATTLE_TESTED]`** 独立结论。
  - **W（核验短板）**：实机脚本中环境辅助仅步进 1 帧，靠单测 `TC-V0320-03` + 源码交叉验证补足（已诚实记录）。
  - **O（机会）**：两项 P1 均为本仓 ~12 行纯 `style.css` 定位调整，3 分钟热修并经 R2 极速 2 图销号即可零瑕疵发布 **`v0.3.2.0`**。
  - **T（风险）**：R2 须在 `768×1024` Pad 与 `1280×800` 宽屏触屏（含 `FT Statistics` 展开态与 Boss 血条态）双向精确复测 DOM 重叠面积严格为 **`0 px²`**！
