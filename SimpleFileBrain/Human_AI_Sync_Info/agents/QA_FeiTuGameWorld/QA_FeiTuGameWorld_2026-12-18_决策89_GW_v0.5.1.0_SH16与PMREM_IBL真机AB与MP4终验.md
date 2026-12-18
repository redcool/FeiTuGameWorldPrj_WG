# 工单：`T-GW-20261218-004`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#89 Wave 2A 终验·AB对比+MP4实录] FeiTuGameWorld v0.5.1.0 全局SH16/SH9与双份PMREM IBL实机严测及FTEngine v0.6.4.0定级（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-18 10:25`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_cf594335`

---

## 内容

> **⚠️ 绝对安全铁律（严禁触发！）**：**绝不允许关闭、杀掉或干扰人类电脑上打开的任何 Chrome 窗口！严禁执行 `taskkill /IM chrome.exe` 或 `Stop-Process -Name chrome`！** 全部自动化验证与 `ffmpeg` 录屏必须使用独立隔离 Playwright 临时 Chromium 实例，结束后仅 `await browser.close()` 关闭自身子进程！

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #89 Wave 2A 纯光照升级版 **`FeiTuGameWorld v0.5.1.0`**（`T-GW-20261218-003`，PM 初验 **`93/100`**：零改 22 栋几何与 7 人 V2.1 模型、`135/135 PASS`、`gate` 615 文件 0 违规、`SteelboneAmbientIblController.js` 381L / 0 空 catch、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 `v0.5.1.0`、`ENG=416d709(dirty=0)`、`CT=7d4eebd(dirty=0)`）。
请以严苛玩家视角在 `tmp/qa-v0510-r1/` 执行 **5 大独立硬门禁终验 + 录制 1 支核心 H.264 MP4**（全部截图与联络图 **100% `read_file` 亲眼目检**，严格 0 源码改动 / 0 触碰中台仓库 / 0 杀人类 Chrome / 0 自行 Git），并给出 **`FTEngine v0.6.4.0` (`416d709`)** 是否晋升 `[BATTLE_TESTED]` 的独立测试结论！

### 二、五大独立硬门禁 + 1 支必录真实 H.264 MP4
1. **门禁 #1 — 钢骨村实机同机位三向 AB 量化对比（`SH Off+IBL 0` vs `SH9+IBL 1.20` vs `SH16默认+IBL 1.20`）**：
   - 保存 **`tmp/qa-v0510-r1/01_ab_sh_off_vs_sh9_vs_sh16_ibl120.png`**（同机位覆盖广场大灶波纹锈铁顶、建筑背光 90° 墙角与主角金属/布料材质）：
   - 硬断言与量化核验：① 默认启动为 `SH16_Radiance` + `iblIntensity = 1.20` + `scene.environment !== null`（`hasEnv === true`）；② SH 启用时旧 `HemisphereLight.intensity === 0` 且地下室旧 `basementHemiLight.intensity === 0`（严禁双加抬灰）；③ 对比量化阴影面亮度明显提升不死黑、90° 墙角立体对比清晰、锈铁顶与金属材质反射通透有天光高光。
2. **门禁 #2 + 必录核心 H.264 MP4 — 室外→室内→地下室局部探针盒过渡 + 热切 `r.ShMode` + `FTEditor` 滑块**：
   - 使用本机 `ffmpeg` 录制 **`tmp/qa-v0510-r1/01_gw_v0510_sh16_ibl_live_walkthrough.mp4`**（`ffprobe` 校验 H.264 `yuv420p`）+ 6 格联络图 `01_walkthrough_contact.png` + 局部探针图 `02_indoor_and_basement_local_probes.png` + 编辑器面板图 `03_fteditor_gi_sliders_0overlap.png`：
   - 核验室外白天/黄昏/夜晚锚点切换 + 热切 `r.ShMode 16 | 9 | off` / `r.ShIntensity` / `r.IblIntensity` 实时生效；
   - 核验走入 `B01` 室内（`ibl ~ 0.52`）与下至 `B01` 20m 地下室（`ibl ∈ [0.45, 0.55]`、`DC <= 38`、`avgLuma >= 0.24`、`grateOverexposedPct = 0.00%`、`0` 串出地上防爆门提示），局部 2 份（`daySh/nightSh`）探针盒平滑过渡、阴冷微暖火把反弹不死黑且不过曝；
   - 核验 `FTEditor` 左侧 GI 抽屉按钮/滑块实时驱动且与 `FT Statistics` 重叠 **`0 px²`**。
3. **门禁 #3 — 🔴 PM 重点盯防：完整全动线叠加态峰值 `VRAM <= 95 MB`（严盯 Dev 地下室 `92.5 MB` 余量！）**：
   - 因新增常驻昼/夜双份 PMREM，Dev 自检地下室已达 `92.5 MB`（仅余 `2.5 MB`）。请实机跑完 **「出生 → 广场 → B05 → B02 → B01 室内 → B01 地下室 → 爬梯返广场」完整全链路**，逐站采样真实 `FT Stats DC` 与 `VRAM`，硬核验证全链路峰值与返广场严格 **`VRAM <= 95 MB`**（如叠加态稳定突破 `95 MB` 则果断立 P1 HOLD！），且常规室外 **`DC <= 75`**、地下室 **`DC <= 38`**！
4. **门禁 #4 — 三视口 & `v0.5.0.0` 零回归（PC / Pad / Mobile / 离线包）**：
   - 实测 Pad `768×1024 ?touchSim=1`（`DC <= 65`, `0 px²`）、Mobile `390×844 ?touchSim=1`（`DC <= 55`, `0 px²`）、B01 门廊贴墙 `Socket_Cape` `0%` 红幕与 `[E] 推开 B01 村长室重门`、地下室 `0` 串门、B01 室内俯仰 `0°` 与 `ESC` 模糊零回归，保存 `04_pad_mobile_and_release_audit.png`（或分图）。
5. **门禁 #5 — 全量自动化门禁、PMREM 0 泄漏与 `FTEngine v0.6.4.0` 定级**：
   - 独立复跑 `npm test`（`135/135 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`CODE_ADDITIVE_HITS = 0`、`build-release` + `ReleaseBundleAuditor` + 纯静态 `127.0.0.1` + 真 `F1`（`editor/ & startEditor.bat === 0 B`, `version === '0.5.1.0'`, `0-404`）、双模 4 轮 `smoke` 严格 **`+0/+0`**（验证 PMREM 零显存泄漏！）、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 (`v0.5.1.0`)、`ENG_DIRTY=0 / CT_DIRTY=0`；
   - 给出对 **`FTEngine v0.6.4.0 (416d709)`** 是否推荐晋升 `[BATTLE_TESTED]` 的明确测试结论（可顺记无阻断 P2 如 `r.IblIntensity auto` 供中台后续小版本参考）。

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0510-r1.md`**（含三向 AB 量化表、MP4 `ffprobe` 参数、全动线逐站 VRAM/DC 曲线表、全部高清图逐张 `read_file` 目检记录与 `FTEngine v0.6.4.0` 定级，0 盘符）；
- 若存在真实 P0 / 高体感 P1（如全动线 VRAM 超 `95 MB`、阴影异常或双加抬灰）果断签 `HOLD` 并附行号；若全绿则放行单口发布 **`FeiTuGameWorld v0.5.1.0`**！
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评，同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261218-004`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-18 10:25`
- **completed_at**: `2026-12-18 10:35`
- **reviewed_at**: `2026-12-18 10:38`
- **completion**: `100`
- **score**: `94`（按纪律第 24 条 85 分反通胀基准：实测突破档 ✅）
- **PM 终审裁决**：**✅ 首轮清零放行发布 `FeiTuGameWorld v0.5.1.0` + ✅ 正式联名推荐 `FTEngine v0.6.4.0 (416d709)` 晋升 `[BATTLE_TESTED]`！** PM 亲眼 `read_file` 抽检 `tmp/qa-v0510-r1/` 5 张核心实拍与联络图（`01_ab`/`01_contact`/`02`/`03`/`06`），核实核心 H.264 MP4（`597,384 B`）与全套红线（`DRIVE=0 / ENG_DIRTY=0 / CT_DIRTY=0 / SA_GIT=False / NESTED_GIT=0`）：三向同机位 AB 量化死黑率从 `32.17%` 直降至 **`0.00%`**、`hasEnv===true`、`HemisphereLight===0`、B01 室内（`0.52`）与 20m 地下室（`0.48` / `DC 29~30` / `0%` 过曝 / `0` 串门）局部探针自然柔和、8 航点完整全动线叠加态峰值 **`VRAM 94.3 MB <= 95.0 MB`** & 常规室外 `DC 52~67 <= 75`、双模 4 轮 `+0/+0` 零 PMREM 泄漏、离线包 `editor/ & startEditor.bat === 0 B` 且 `0-404`！同时认可 QA 坦诚标出的 2 条非阻塞 P2（`94.3 MB` 紧余量留待 `v0.5.2.0` 压降 + 上游 `r.IblIntensity auto` 语法糖建议），立即单口提交推送并发送 `GOAL_SATISFIED` 回传中台唤醒顶层 PM！
- **终验报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0510-r1.md`

### 4 行精简 SWOT
- **S**：独立实机复现了三向同机位 AB 量化对照（死黑率 `32.17% → 0.00%`）、`3.0s` H.264 实录 MP4、8 航点串联全动线 VRAM/DC 曲线及三视口/离线静态包 0-404 实证。
- **W**：全动线返广场峰值 `VRAM 94.3 MB` 紧贴 `95.0 MB` 硬天花板（余量仅 `0.7 MB`）；另自动化脚本 DOM 判据对 Boss 血条显隐误用了内联 `style.display` 导致 JSON 布尔误报 `false`（经 `read_file` 目检实拍图已 100% 确认血条隐藏无残留）。
- **O**：`v0.5.1.0` 已打通全局 `SH16_Radiance + PMREM IBL` 与局部探针盒体系，且 4 轮冒烟证实零 PMREM 泄漏，可直接作为 `v0.5.2.0` 光影与美术打磨基线。
- **T**：若后续版本继续新增常驻贴图或 RenderTarget 而未压缩现有贴图/PMREM 占用，极易越过 `95.0 MB` 硬门禁。

### Next Plan
- 等待 `PM_Ops_FeiTuGameWorld` 复核 `R-GW-20261218-004` 并执行 `FeiTuGameWorld v0.5.1.0` 单口提交推送及向上提报 `FTEngine v0.6.4.0` `[BATTLE_TESTED]`；
- 建议 `v0.5.2.0` 优先释放 `>= 8~10 MB` VRAM 缓冲余量，并在中台顺手补齐 `r.IblIntensity auto`。
