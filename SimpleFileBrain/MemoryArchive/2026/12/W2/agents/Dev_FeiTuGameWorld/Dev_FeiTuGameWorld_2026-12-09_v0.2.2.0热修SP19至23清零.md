<!-- ft-ticket-id: T-GW-20261209-002 -->
# 工单：决策 #34 自玩定向热修——`FeiTuGameWorld v0.2.2.0` 清零 `SP-19 ~ SP-21`（3 项高体感 P1）并顺带收口 `SP-22 / SP-23`

## 基本信息
- **工单号**：`T-GW-20261209-002`
- **执行 agent（to）**：`Dev_FeiTuGameWorld`
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收人：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1）**——完工自评必填 `Next Plan`
- **创建时间**：`2026-12-09 00:31`
- **关联驱动 ID**：`ad_59f7c3fa`
- **关联参考**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩挑毛病报告-v0220-r1.md`、`FeiTuGameWorld/tmp/qa-selfplay-v0220-r1/`

## 标题
极速定向清零 `QA_FeiTuGameWorld` 在 `v0.2.2.0` R1 自玩中揪出的 3 项高体感 P1（`SP-19 / SP-20 / SP-21`）并顺手修完 2 项轻量 P2（`SP-22 / SP-23`），补齐回归单测后移交 QA r2 极速清零发版

## 内容
`QA_FeiTuGameWorld` 对 `v0.2.2.0` 21 帧实机自玩终验高度认可核心特性（4 件新 Forma、共享 VFX 与同图集双抹杀者独立闪白 `flashA=1.0 / flashB=0.0` 满分、43/43 单测与双模式显存 `+0/+0`），仅揪出 **3 项改动极小但体感明显的高体感 P1** 与 **2 项极简 P2**。请你快速精准一次修完（严守红线：0 商业二进制、纯 CRLF `startGame.bat`、0 物理删除、0 残留进程、0 自行 Git）：

### 一、必清 3 项高体感 P1（全部补回归单测或源码契约断言）
1. **`[P1] SP-19` `390×844` 手机竖屏 `.vitals-panel` 与 `#hud-prologue-tracker` 6px 重叠**：
   - `style.css` 手机端（`@media (max-width: 720px)`）当前将 `#hud-prologue-tracker` 设于 `top: 74px`，而左侧 `.vitals-panel` 实际底边为 `80px`（造成 `181px × 6px` 重叠）；
   - 将手机端 `#hud-prologue-tracker` 下移至 `top: calc(86px + env(safe-area-inset-top))`（确保与 `.vitals-panel` 净留白 `≥ 4px`），并同步将下方指南针胶囊 `.objective-compass`、区域横幅 `.zone-banner` 与 `.narrative-subtitle` 顺延 `+10~12px`，确保 `390×844` 全顶区组件 **0 重叠、`horizontalOverflowPx = 0`**！
2. **`[P1] SP-20` 点击右上 HUD 按钮后按 `Space` 翻滚误触发按钮点击**：
   - 在 `ApocalypseHudController.js` / `src/main.js` 中，为所有 HUD `<button>` 点击事件统一执行 `event.currentTarget.blur()`（交还焦点），同时在全局 `keydown` 处理游戏按键（尤其是 `Space` / `Enter`）时对非文本输入框（`INPUT/TEXTAREA/SELECT`）的聚焦按钮阻止默认激活，彻底杜绝点击 `[调试 ▾]` / `[音效]` / `[望远镜]` 后按 `Space` 翻滚误弹调试栏或切态！
3. **`[P1] SP-21` B05 哨台 `z=26.0` 真 `5.0×` 望远镜看 3 人剪影仍被东门立柱遮死 2 人**：
   - 视线 `(77.6, 3.56, 26.0) → (168, 32)` 恰好擦过 `x≈92, z≈26.95` 的东门北立柱；
   - 将 `ExteriorWorldPoiBuilder.js` 中东废墟 3 人剪影（及对应望远镜标定目标 `spot_zhangyuan_party` 坐标）再向北移至 **`z = 38`（区块 `1,0` 局部 `(68, 0, 38)`，世界 `(168, 0, 38)`）**（并核查 `B05` 二层全平台 `z∈[25.5, 29.5]` 朝向 `(168, 38)` 的视线几何无任何东门立柱或护栏遮挡！），同步更新相关坐标常量与单测！

### 二、顺带收口 2 项极简 P2（改动 < 15 行）
4. **`[P2] SP-22` 广场指路桩背面文字水平镜像反字 + 右端贴边**：
   - 在 `SteelboneVillageBuilder.js` 中将单面 `DoubleSide` 路牌改为背靠背两片 `FrontSide` 牌面（背面 `rotation.y = Math.PI`、薄间隙 `±0.025m` 零 Z-fighting），并为 `CanvasTexture` 文字增加左右安全留白 `padding`，正反两面皆正向清晰不贴边。
5. **`[P2] SP-23` 车牌警戒锣字幕文案数值统一**：
   - 将警戒锣敲响字幕中的「精力回满 +15」修正为与真实逻辑及单测一致的「**精力恢复 +25**」。

- **验收标准（工单 v3.1 合格线 `≥ 80` 分且 0 P0）**：
  1. `node --check` 全仓 0 错、`node --test tests/*.test.mjs` 全绿（新增 `SP-19/20/21/22/23` 回归断言）；
  2. `run-qa-toolkit.mjs gate` **0 违规**、`startGame.bat` 纯 CRLF、双模式×双视口无头冒烟 0 错且显存 `+0/+0`；
  3. 实拍 4~5 张同位验证图存 `tmp/v0220-hotfix-selfcheck/` 并逐张 `read_file` 确认（`390×844` 零重叠、点调试钮后按 `Space` 抽屉保持收起、B05 `z=26.0` 真 `5.0×` 望远镜完整看到 3 人剪影、指路桩背面正向可读）；
  4. 按工单 v3.1 更新状态为 `[REVIEWING]`、填写 `目标者自评 [0-100]` 与 `下一步工作建议（Next Plan）` 并用 `post-receipt.mjs --project FeiTuGameWorld` 投递 `R-GW-20261209-002` 报 `inbox-PM_Ops_FeiTuGameWorld.md`；0 残留进程、0 自行 Git！

## 状态与流转记录
- **当前状态**：`[DISPATCHED]`
- **返工计数**：`0 / 2`
- **完成时间**：`（目标者完工后填写）`
- **目标者自评 [0-100]**：`（目标者完工必填分数 + 一句话自检短板/风险）`
- **下一步工作建议（Next Plan）**：`（目标者完工必填）`
- **交付回执与自测证据**：（待 Dev_FeiTuGameWorld 填写）
- **发起人终评 [0-100]**：`（PM_Ops_FeiTuGameWorld 验收后打分）`

## 发起人评价（SWOT）
- **S（优势）**：待验收
- **W（不足）**：待验收
- **O（可复用机会）**：待验收
- **T（风险与建议）**：待验收
