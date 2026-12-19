# 工单：`T-GW-20261219-011`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#95 战线3A 敏捷独立复测] 钢骨村 v3.2 永劫/史东薇尔级功能白盒（B01屋顶攀爬+高空栈道+[G]语义热切+[E]真拾取+43锚点+地下全通+v0.5.2.0零回归 · 绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-19 12:57`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、红线铁律（必守！）
- **⚠️ 严禁关闭/杀掉/干扰人类任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅用独立隔离 Playwright Chromium 实例，结束仅 `await browser.close()`！
- 严格 0 改业务源码、0 触碰中台仓库（注意当前有并行战线在动中台仓，只读即可勿改勿查报错）、0 盘符路径、0 自行 Git。
- **Tier B 敏捷直出模式**：报告精炼直给铁证（`<= 70` 行），把时间花在真机实跑与审图上！

### 二、五大敏捷复测硬门禁（产物落盘 `tmp/qa-greybox-v32-r1/`，100% 亲眼 `read_file` 审图！）
`Dev T-GW-20261219-010` 已完成钢骨村 **v3.2 永劫/史东薇尔级功能白盒** 并通过 PM 初验（`96/100`、`147/147 PASS`、`gate` 686 文件 0 违规、11 模块 `<=420L`）。请在隔离 Chromium 中完成以下 5 项硬核复测：

1. **【门禁 #1 · 3 条可攀爬制高点 + 东门视野与掩体节奏】**：
   - 打开 `?scene=steelbone_v3_greybox`，确认默认 95%+ 洁净视口、语义层默认隐藏、全游玩含 `[G]` 开启峰值 **`DC <= 60`**、`consoleErrors === 0 / pageErrors === 0`；
   - 验进东门第一帧主视线（`z∈[51.3, 54.7]`）直指中心老井与抬升 `B01` 无遮挡，且 `1.15m` 半身 / `2.3m` 全身交火掩体不堵门不卡路；
   - 实操沿 `B01` 东侧 5 级货箱跳台真实攀登至 **`B01` 屋顶瞭望台 (`+6.15m`)**，并走过高空木栈道直抵 **`E03` 西高台 (`+6.45m`)**（验零卡脚/零跌穿），同步核验 `B05` 哨塔与北坡 `+5.6m` 断崖掩体链可达性。
2. **【门禁 #2 · `[G]` 4 类关卡语义区 + `[X]` 透视零回归 + `[E]` 真拾取闭环】**：
   - 实按 `[G]` 一键开启/关闭绿（交互/攀爬）/红（7 区刷怪圈）/黄（16 物资点）/蓝（掩体线框+Sightline）4 类语义热区与右下极简图例；复验 `[X]` 上下透视正常不与 `[G]` 撞键；
   - 实走触发至少 3 处物资点按 `[E]` 真拾取（必含 `B01` 屋顶隐藏箱 + 1 处室内 + 1 处地下），验证计数递增、防重复拾取与合金提示反馈。
3. **【门禁 #3 · 地下 `U1~U5` 贯通 + 43 处 Synty 锚点校验 + 录 QA 复测 MP4（`<= 12 MB`）】**：
   - 复验地下 `①→U1→U2-A/B→U3→U4→U5→③` 贯通冲东门零回归（并确认地下 `[G]` 语义圈显示正常）；
   - 核验 `GreyboxV3AnchorExport`（`ft.greybox.module-anchors.v1`，43 锚点）`validateGreyboxV3Anchors()` 0 重叠/0 悬空/0 堵门；
   - 用 `ffmpeg` 录制 **`tmp/qa-greybox-v32-r1/01_qa_greybox_v32_playtest.mp4`**（`h264 yuv420p`，`<= 12 MB`）+ 联络图 `01_qa_v32_contact.png` + 关键帧拼图（100% `read_file` 审图）。
4. **【门禁 #4 · 默认 `v0.5.2.0` 零回归 + `dist-web/` `0 B` 剥离】**：
   - 实测默认 URL 正常进入 `v0.5.2.0` 原钢骨村零白模污染、`0` 报错；
   - 核验 `ReleaseBundleAuditor` 与 `dist-web/` 中 `startGreyboxV3.bat & editor/ === 0 B` 且纯静态 `0-404`。
5. **【门禁 #5 · 全量自动化复跑与精炼报告落盘】**：
   - 独立复跑 `npm test`（`147/147 PASS`）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）；
   - 落盘精炼报告 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-决策95白盒v32-r1.md`（0 盘符，含 SWOT），独立工单置 `[REVIEWING]` 并投递 **`R-GW-20261219-011`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DISPATCHED]`
- **dispatched_at**: `2026-12-19 12:57`
- **completed_at**: ``
- **completion**: `0`
- **自评 [0-100]**: ``
- **PM_Ops 终评 [0-100]**: ``

---

## 评价

（待完工后填写 SWOT）

---

## Next Plan

- 完工后提交精炼终验报告并投递 `R-GW-20261219-011` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，PASS 即单口提交推送并回调中台衔接战线 3B Synty 商业换装。
