# 工单：`T-GW-20261216-005` — `FeiTuGameWorld v0.3.2.0` 3 分钟纯 CSS 极速热修：一次清零 `SP-41`（Pad 顶部罗盘叠任务卡）与 `SP-42`（宽屏触屏态压状态卡/Boss 血条）

## 1. 基本信息
- **工单编号**：`T-GW-20261216-005`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/style.css`（及必要回归测试 `tests/`）（**严禁触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `SimpleFileBrain/ArtDirection/`；严禁物理删除；严禁自行 `git commit / push`**）
- **依据报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0320-r1.md`（`T-GW-20261216-004` QA 三视口终验 DOM 像素级实锤）
- **当前状态**：`[DISPATCHED]`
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
- **完成时间**：（待填写）
- **交付回执与客观自测证据**：（待填写）
- **目标者自评 [0-100] & 4 行 SWOT**：（待填写）
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：（待填写）
