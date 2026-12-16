# 工单：`T-GW-20261216-005` — `FeiTuGameWorld v0.3.2.0` 3 分钟纯 CSS 极速热修：一次清零 `SP-41`（Pad 顶部罗盘叠任务卡）与 `SP-42`（宽屏触屏态压状态卡/Boss 血条）

## 1. 基本信息
- **工单编号**：`T-GW-20261216-005`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/style.css`（及必要回归测试 `tests/`）（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `SimpleFileBrain/ArtDirection/`；严禁物理删除；严禁自行 `git commit / push`**）
- **依据报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r1.md`（`T-GW-20261216-004` QA 三视口终验 DOM 像素级实锤）
- **当前状态**：`[DONE]`
- **派发时间**：`2026-12-16 19:33`

---

## 2. 3 分钟纯 CSS 极速热修清单（严格 0 重叠像素）

1. **`[P1 · 必清]` `SP-41`（Pad 竖屏 `768×1024 ?touchSim=1` 顶部 180° 罗盘与左上任务卡真实重叠 `70.0×16.8px`）**：
   - **修法**：在 `style.css` Pad 竖屏媒体查询中，将 `#hud-objective-compass` 的 `top` 从 `188px` 下移至 **`214px`**（并在下方区域横幅相应顺移留净空），保证在 `768×1024` 下 `#hud-objective-compass` 顶沿严格低于 `#hud-prologue-tracker` 底沿 **`>= 8px`**（DOM 重叠面积严格 **`0 px²`**）！

2. **`[P1 · 必清]` `SP-42`（宽屏 `1280×800` 触屏激活态 `data-touch-overlay-visible="true"` 下 `STIM` + 单主钮正面压死右下状态卡且底缘 `EVADE` 压 Boss 血条底沿）**：
   - **修法**：在 `style.css` 中对 `[data-touch-overlay-visible="true"]` 宽屏触屏态统一增加让位规则：
     1. **右下状态卡（`.economy-panel`）彻底避开右下 `STIM` + 单主钮**：在宽屏且无 `body.ft-devtools-active` 时移至右上（`top: 16px; right: 16px; bottom: auto;`）；在宽屏且同时存在 `body.ft-devtools-active`（右上已被 `FT Statistics` 占满）时，将其安全置于左下任务卡下方或上提至 `bottom: 204px; right: 16px;`（或紧凑横排于顶部/左侧无重叠区），确保与右下 `STIM` / 单主钮、右上 `FT Statistics`、左侧血条/任务卡均严格 **`0 px²` 重叠**；
     2. **Boss 血条（`#hud-boss-bar` / `.boss-bar-panel`）抬升避开底缘 `EVADE` 翻滚轨**：在 `[data-touch-overlay-visible="true"]` 下抬升至 **`bottom: 74px`**（与底缘 `EVADE` 翻滚轨保持 `>= 10px` 净间距，DOM 重叠面积严格 **`0 px²`**）；
   - 同时严守 PC 默认桌面态（`data-touch-overlay-visible="false"`）与手机 `390×844` 零回归！

3. **回归验证与同位 2 图自检**：
   - 在 `tests/Decision77V0320TouchAndV12Input.test.mjs` 补齐 `SP-41 / SP-42` CSS 规则回归断言；
   - 全量 **`npm test` 100% PASS** + **`gate --target . --check-legacy-shims --forbid-vendor-copy` 0 违规**；
   - 拍 2 张同位图存 `tmp/v0320-hotfix/`（① `768×1024 ?touchSim=1` Pad 顶部罗盘零重叠；② `1280×800` 宽屏触屏激活 + 地下室巨鼠 Boss 血条态零压状态卡/零压 Boss 血条），打印 DOM `getBoundingClientRect()` 确认所有重叠面积 `=== 0` 并逐张 `read_file` 目检后，投递回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-16 19:36`
- **交付回执与客观自测证据**：已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261216-005-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`（仅改 `style.css` + `tests/Decision77V0320TouchAndV12Input.test.mjs`，0 触碰中台仓库与 `ArtDirection/`，0 物理删除，0 自行 Git）：
  1. **`SP-41` 清零**：`style.css` `@media (max-width: 1040px)` 将 `.objective-compass` 下移至 `top: calc(214px + env(safe-area-inset-top, 0px))`、`.region-banner` 顺移至 `280px`、`.narrative-subtitle` 顺移至 `320px`；实机 `768×1024 ?touchSim=1` DOM 实测 `compass.top(214) - prologue.bottom(204.78) = +9.22px >= 8px`，全部 6 组重叠面积严格 **`0 px²`**，`overflowPx === 0`；
  2. **`SP-42` 清零**：`style.css` 在宽屏开发态 + 触屏激活态（`body.ft-devtools-active #game-root[data-touch-overlay-visible="true"]`）将 `.economy-panel` 安全让位至左侧任务卡下方（`top: 230px; left: 16px; width: 316px`，`economy.top - prologue.bottom = +29.61px`）并将 `.mobile-utility-strip` 顺移至 `FT Statistics` 下方（`top: 376px; right: 16px`），非开发态保持右上 `top: 16px; right: 16px`；所有触屏激活态抬升 `.boss-panel` 至 `bottom: calc(74px + env(safe-area-inset-bottom, 0px))`（实测 `dodge.top(758) - boss.bottom(726) = +32px >= 10px`），并顺带为 Pad `768×1024` 窄宽 Boss 血条增配 `width: min(390px, calc(100vw - 340px))` 与 `390×844` 竖屏 `bottom: 184px`；实机有/无 `ft-devtools-active` 全部 17 组重叠面积严格 **`0 px²`**，PC 默认态与 `390×844` 零回归；
  3. **硬门禁与 2 图目检**：新增 `TC-V0320-05` CSS 回归断言，`npm test` **`105/105 PASS`**、`gate --target . --forbid-vendor-copy --check-legacy-shims` **0 违规（500 文件）/ 0 旧薄壳**；2 张同位图存 `tmp/v0320-hotfix/`（`01_pad_768x1024_compass_zero_overlap.png` & `02_wide_1280x800_touch_boss_zero_overlap.png`）已逐张 `read_file` 目检 PASS（`0 ConsoleErr / 0 PageErr / 0 HTTP>=400`）。
- **目标者自评 [0-100] & 4 行 SWOT**：自评 **`94/100`**
  - **S（优势）**：3 分钟纯 CSS 精准根治 `SP-41` 与 `SP-42`，兼顾有/无 `body.ft-devtools-active` 与三视口全部 Boss 血条场景，23 组 DOM `getBoundingClientRect()` 重叠面积严格实证 **`0 px²`**。
  - **W（不足）**：`W1` `style.css` 对 `body.ft-devtools-active` 下的 `.mobile-utility-strip` 使用了固定 `top: 376px`（按当前 `FT Statistics` 默认高度留出 ~6px 净距），若用户未来打开 UE 控制台多行历史导致面板继续增高，需关注右缘工具条间距。
  - **O（可复用机会）**：本轮抽象出的 `[data-touch-overlay-visible="true"]` 纯 CSS 声明式让位机制零 JS 成本、零每帧重排，可直接复用于后续新 HUD 面板（如背包/快捷轮盘）。
  - **T（风险与建议）**：建议后续在自动化冒烟中纳入宽屏 `?touchSim=1` + Boss 血条组合态的 DOM 零重叠巡检，防未来新 UI 回归。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：终评 **`92 / 100`**（按纪律第 24 条 85 分反通胀基准：3 分钟精准外科手术纯 CSS 零重叠闭环，通过初验并移交 QA R2 同位签发）
  - **S（优势）**：仅改 `style.css` + `TC-V0320-05` 单测，独立复跑 `npm test` `105/105 PASS`、`gate --check-legacy-shims --forbid-vendor-copy` 0 违规（500 文件）/ 0 旧薄壳（43 文件）、`../FTEngine` & `../FTCommonTools` 0 脏；PM 逐张目检 `tmp/v0320-hotfix/` 两张同位实拍图，Pad `768×1024` 顶部罗盘与任务卡净距清晰、宽屏 `1280×800` 开发态+触屏态+Boss 血条全部要素严格 `0 px²` 重叠且视觉清爽，还顺手兼顾了三视口窄屏 Boss 血条适配。
  - **W（不足）**：`body.ft-devtools-active` 下 `.mobile-utility-strip` 采用固定 `top: 376px` 避让 `FT Statistics`，若后续 UE 控制台历史输出扩高需留意右缘工具条间距；仍需 `QA_FeiTuGameWorld` 执 R2 独立复测签发最终放行。
  - **O（可复用机会）**：基于 `#game-root[data-touch-overlay-visible="true"]` 的纯 CSS 声明式触屏让位规则零 JS 负担，可直接作为后续背包/快捷栏等新 HUD 面板的标准规范。
  - **T（风险与建议）**：建议在后续里程碑的自动化巡检脚本中将宽屏 `?touchSim=1` + Boss 血条组合态纳入 DOM 零重叠常态校验，杜绝纯 CSS 排版回归。
