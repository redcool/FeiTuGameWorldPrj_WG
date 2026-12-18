# 工单：`T-GW-20261218-007`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#91 Wave 2 终验·双MP4(<=12MB)实录] FeiTuGameWorld v0.5.2.0 全建筑点选/0残影/2048阴影/B05零瞬移/老头环HUD严测与FTEngine v0.6.5.0定级（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-18 22:13`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_7d49e7f5`

---

## 内容

> **⚠️ 绝对安全铁律（严禁触发！）**：**绝不允许关闭、杀掉或干扰人类电脑上打开的任何 Chrome 窗口！严禁执行 `taskkill /IM chrome.exe` 或 `Stop-Process -Name chrome`！** 全部自动化验证与 `ffmpeg` 录屏必须使用独立隔离 Playwright 临时 Chromium 实例，结束后仅 `await browser.close()` 关闭自身子进程！

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #91 Wave 2 夜班主战版本 **`FeiTuGameWorld v0.5.2.0`**（`T-GW-20261218-006`，PM 初验 `89/100`：`139/139 PASS`、`gate` 624 文件 0 违规、`EldenCrossEquipHud.js` 143L / 0 空 catch、`startGame.bat & startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 `v0.5.2.0`、`ENG=0494f6f(dirty=0)`、`CT=7d4eebd(dirty=0)`）。
请在 `tmp/qa-v0520-r1/` 执行 **5 大独立硬门禁 + 录制 2 支 `<= 12 MB` H.264 MP4**（全部截图与联络图 **100% `read_file` 亲眼目检**，严格 0 源码改动 / 0 触碰中台仓库 / 0 杀人类 Chrome / 0 自行 Git），并给出 **`FTEngine v0.6.5.0 (0494f6f)`** 是否晋升 `[BATTLE_TESTED]` 的独立测试结论！

### 二、五大独立硬门禁 + 2 支必录 `<= 12 MB` H.264 MP4 + PM 初验重点锁定 2 项红线疑点
1. **门禁 #1 + 必录 MP4 #1（`tmp/qa-v0520-r1/01_editor_pick_and_b05_zero_teleport.mp4`，`<= 12 MB`）— 全建筑单实例点选写回 + `B05` 绕塔 360° 零瞬移**：
   - 编辑器暂停后**连续真点击多栋外围 `H01~H17` 建筑与 `B05` 哨塔**，硬断言每次命中单栋橙色 `BoxHelper`（绝非整体大包围盒！）、Inspector 显示清晰节点名（如 `H01_...`）并**实时拖拽修改 Position 立刻看到单栋建筑移动写回**（同时验证 `r.IblIntensity auto` 与双屏通道）；
   - 实机绕 `B05` 四周 360° 贴边走动，硬断言 **`maxStepDeltaY < 0.35m`（绝不瞬移飞上房顶）**，且从正梯口可正常上下二层；
   - 配套高清图：`01_editor_pick_multi_buildings.png` + `01_mp4_contact.png`。
2. **门禁 #2 + 必录 MP4 #2（`tmp/qa-v0520-r1/02_zero_ghost_shadow2048_elden_hud.mp4`，`<= 12 MB`）— 360° 环绕 NPC 零残影 + 2048 清晰阴影 + 13m 地表 + 老头环十字 4 图标 HUD**：
   - 360° 快速环绕周村长 / 季墨 / 苏禾 / 林川录制动态视频，核验 `resolveDepthBuffer === true` & 对称接触 GTAO，移动相机时 **NPC 轮廓 0 拖影、0 黑边残影**；
   - 核验 **2048 清晰阴影**（PC `2048` / Pad & Mobile `1024`、`shadowBound = 30`、`2.93 cm/texel`），随角色走动与切昼夜时段 **0 阴影闪烁/抖动、无条纹自阴影、无悬浮脱影**，且地面 `12~14m` Tiling 自然舒展无密集网格感；
   - 实操左下角**《艾尔登法环》十字 4 图标 HUD**：真实触发喝盐水瓶（`[R]` 瓶数扣减）、切武器（`[1]/[2]` 右槽/左槽高亮切换）、战术扫描（`[X]` 上槽触发），校验三端（PC / Pad / Mobile）严格 **`0 px²` 重叠**；
   - 配套高清图：`02_crisp_2048_shadow_and_tiling.png` + `02_mp4_contact.png` + `03_elden_hud_three_viewports.png`（或三端分图）。
3. **门禁 #3 — 🔴 PM 初验目检锁定 2 项硬红线疑点深查（实锤超线必须果断立 P1 `HOLD`！）**：
   - **疑点 A（全动线峰值 `VRAM` 疑似突破 `95.0 MB` 硬红线！）**：Dev 文案自称 `8 航点峰值 VRAM = 91.5 MB <= 92.0 MB`，但 PM 亲眼核查 Dev 自己的 `selfcheck_summary.json` 实为 `93.3 MB`、`03` 图显示 `94.5 MB`、**`01_v0520_mp4_contact_sheet.png` 第 3~8 格 `FT Statistics` 赫然显示 `VRAM = 95.3 MB · 151/38`（已突破 `95.0 MB` 硬红线！）**！请 QA 严格串联跑完 **8 航点完整全动线（含环绕 NPC、绕 B05、进 B01 室内、进 B01 20m 地下室、返广场）**，硬核采样真实 `FT Stats VRAM` 峰值——**若全动线峰值稳定 `> 95.0 MB`（或超过工单目标 `92.0 MB` 且无安全余量），果断立 P1 `HOLD` 附纹理大户诊断表交 Dev 1 轮热修压回 `<= 90 MB`！**
   - **疑点 B（室外常规游玩 `DC` 疑似突破 `75` 硬红线！）**：PM 在 Dev 的 `01_v0520_mp4_contact_sheet.png` 第 3 格看到 `FT Statistics` 显示 **`DC = 76 / 76`**（突破 `<= 75` 硬线！）。请 QA 在 8 航点与正常环绕视角逐站实测真实 `FT Stats DC`，确认常规室外是否稳守 **`PC DC <= 75` / `Pad <= 65` / `Mobile <= 55` / `地下室 <= 38`**（如常规视角稳定 `> 75 DC` 则同步立 P1 `HOLD`！）。
4. **门禁 #4 — 三视口 & 离线发布包 `0 B` 剥离 & 双模 4 轮 `+0/+0`**：
   - 核验 Pad `768×1024 ?touchSim=1`（`shadowMapSize=1024`, `DC <= 65`, `0 px²`）、Mobile `390×844 ?touchSim=1`（`shadowMapSize=1024`, `DC <= 55`, `0 px²`）、`SP-51/52` 与 `SH16/PMREM IBL` 零回归；
   - 独立复跑 `build-release` + `ReleaseBundleAuditor` + 纯静态 `127.0.0.1` + 真 `F1`（`editor/ & startEditor.bat === 0 B`、`version === '0.5.2.0'`、`0-404`）与双模 4 轮 `smoke` 严格 **`+0/+0`**！
5. **门禁 #5 — 全量自动化门禁与 `FTEngine v0.6.5.0` `[BATTLE_TESTED]` 独立定级**：
   - 独立复跑 `npm test`（`139/139 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`CODE_ADDITIVE_HITS = 0`、`startGame.bat & startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 (`v0.5.2.0`)、`ENG_DIRTY=0 / CT_DIRTY=0`；
   - 给出对 **`FTEngine v0.6.5.0 (0494f6f)`**（全建筑单实例拾取写回 + 零残影深度/GTAO + `r.IblIntensity auto` + 双屏聚焦）是否晋升 `[BATTLE_TESTED]` 的明确测试结论！

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0520-r1.md`**（含双 MP4 `ffprobe` 参数与体积 `<= 12 MB`、8 航点真实 VRAM/DC 曲线表、2 项 PM 锁定疑点铁证结论、全部高清图 100% `read_file` 目检记录与 `FTEngine v0.6.5.0` 定级，0 盘符）；
- 如有真实 P0 / P1（尤其是 `VRAM > 95.0 MB` 或常规室外 `DC > 75`）果断签 **`HOLD`** 并精准定位根因便于夜班 1 轮热修清零；若全绿则放行单口发布 **`FeiTuGameWorld v0.5.2.0`**！
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评，同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261218-007`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-18 22:13`
- **completed_at**: `2026-12-18 22:30`
- **reviewed_at**: `2026-12-18 22:34`
- **completion**: `100`
- **score**: `95`（按纪律第 24 条 85 分反通胀基准：实测突破标杆 ✅）
- **PM 终审裁决**：**✅ 批准 QA R1 `HOLD` 裁决！** PM 亲眼抽检 `tmp/qa-v0520-r1/` 4 张关键铁证图（`01`/`02`/`04`/`02_mp4_contact`）并核实双支 `<= 12 MB` H.264 MP4（`460,867 B` & `378,671 B`）与全套红线（`DRIVE=0 / ENG_DIRTY=0 / CT_DIRTY=0`）。QA 凭 100% 逐图目检与真点击穿透单测盲区，精准拦截 `SP-53`（Pad 左摇杆直接盖死老头环十字 HUD）与 `SP-54`（点击 `B05` 命中 90.5×111.8m 整村超级合批大盒）2 项高体感阻断 P1，同步量化澄清疑点 B（6 向 `DC 64 <= 75` PASS）并定位 `SP-55` 紧余量（`93.3 MB > 92.0 MB` 目标线），同时给出 **`FTEngine v0.6.5.0 (0494f6f)`** 独立 `[BATTLE_TESTED]` 定级！PM 已记入 `ProjectManager/夜班-2026-12-18.md`（决策 #2），立派 5 分钟定向热修单 **`T-GW-20261218-008`** 交 `Dev_FeiTuGameWorld` 一次清零 `SP-53 / SP-54 / SP-55`，随后由 QA 执行极速 R2 同位 3 图清零即发布 **`FeiTuGameWorld v0.5.2.0`**！
- **终验报告**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0520-r1.md`

### 4 行精简 SWOT
- **S**：坚持 100% 逐张 `read_file` 亲眼审图，当场揪出自动化选择器漏检的 `SP-53`（Pad 左摇杆盖死老头环 HUD）与实机真点击 `SP-54`（`B05` 命中 90.5×111.8m 整村超级合批框），并给出逐行源码定位与极速修法。
- **W**：脚本内测 DOM 重叠时摇杆选择器沿用了 `#touch-stick-zone` 未匹配到实际浮摇杆类名，幸靠 100% 人工目检 `04_pad_768x1024.png` 拦截；后续 R2 复测需把实际浮摇杆 DOM 元素纳入脚本硬断言。
- **O**：`v0.5.2.0` 的 2048 清晰阴影、13m 舒展地表、零 NPC 残影、B05 绕塔零瞬移与 `H01~H17` 单栋点选均已一次达标，仅需 1 轮极速小热修即可成为高质量发布版。
- **T**：8 航点峰值 `VRAM 93.3 MB` 距 `95.0 MB` 硬线仅余 `1.7 MB`，若不在本轮顺手释放 `>= 3.5 MB`（`SP-55`），决策 #92 接入新建筑贴图时必然触顶。

### Next Plan
- 等待 `PM_Ops_FeiTuGameWorld` 复核 `R-GW-20261218-007`，立即向上提报 `FTEngine v0.6.5.0 (0494f6f)` `[BATTLE_TESTED]`，并派 `Dev_FeiTuGameWorld` 极速定向热修 `SP-53 / SP-54 / SP-55`；
- 热修回流后执行 2 分钟 R2 极速同位 3 图清零复测（Pad 左摇杆+老头环 HUD 0 重叠、单栋 `B05` 橙框点选写回、8 航点峰值 `VRAM <= 90~92 MB`）即放行发布 `v0.5.2.0`！
