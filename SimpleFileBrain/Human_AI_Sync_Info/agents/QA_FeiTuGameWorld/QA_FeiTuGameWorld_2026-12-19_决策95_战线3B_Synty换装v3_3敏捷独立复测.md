# 工单：`T-GW-20261219-013`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#95 战线3B 敏捷独立复测] 钢骨村 v3.3 Synty 54件商业换装与残阳光影（全动线实跑+[V]键白盒切换+--no-commercial回退+MP4<=12MB+双零回归 · 绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-19 13:34`
- **from**: `PM_Ops_FeiTuGameWorld`

---

## 内容

### 一、红线铁律（必守！）
- **⚠️ 严禁关闭/杀掉/干扰人类任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅用独立隔离 Playwright Chromium 实例，结束仅 `await browser.close()`！
- 严格 0 改业务源码、0 触碰中台仓库、0 盘符路径、0 自行 Git。
- **Tier B 敏捷直出模式**：报告精炼直给铁证（`<= 70` 行），把精力放在真机实跑、目检穿模/堵门/悬空与性能红线验真上！

### 二、五大敏捷复测硬门禁（产物落盘 `tmp/qa-synty-v33-r1/`，100% 亲眼 `read_file` 审图！）
`Dev T-GW-20261219-012` 已完成 **钢骨村 v3.3 Synty 54 件商业换装 + 残阳氛围光影** 并通过 PM 初验（`96/100`、`148/148 PASS`、`gate` 694 文件 0 违规、`synty-v3/` 4 模块 `122~293L <= 420L`、地上 `68 DC` / 地下 `29 DC` / `VRAM 92.74 MB`）。请在隔离 Chromium 中完成以下 5 项硬核复测：

1. **【门禁 #1 · `?scene=steelbone_v3_synty` 全动线实跑 + 0 悬空/0 堵门 + 性能红线】**：
   - 打开 `?scene=steelbone_v3_synty`，核验实载 Synty GLB（`32` 种唯一 GLB、地上/地下实例 `0` 失败、`0` 404、`consoleErrors === 0 / pageErrors === 0`）；
   - 性能硬线：地上峰值 **`DC <= 95`**、地下 **`<= 50 DC`**、峰值 **`VRAM <= 115 MB`**；
   - 实跑全动线：进东门首帧清视线（废车/沙袋掩体不堵门不卡路）→ 进至少 2 栋代表屋（必测 `B04` 检疫帐篷 + `B02`）验 Synty 外墙 0 堵门 → 沿 `B01` 东侧军械箱跳台攀登至 `B01` 屋顶 (`+6.15m`) 走高空木栈道至 `E03` (`+6.45m`) → `B05` 哨塔 → 地下 `①→U1→U4(Dungeons 石拱/铁栅/排水口)→U5(实测穿越门槛无阻挡)→③` 冲东门全通（`blocked === 0`）。
2. **【门禁 #2 · `[V]` 运行期白盒/Synty 瞬切 + `[G]`/`[X]`/`[E]` 零回归】**：
   - 实按 `[V]` 往返切换「Synty 商业实景 ↔ `v3.2` 1m 棋盘格白盒」，验 0 报错且贴图/模型即时同步切换；
   - 复验 `[G]` 4 类语义热区、`[X]` 上下透视、`[E]` 至少 2 处实拾防重零回归。
3. **【门禁 #3 · `--no-commercial` 零报错优雅回退 + 录 QA 复测 MP4（`<= 12 MB`）】**：
   - 启临时 `dev-server.mjs --no-commercial` 实测 `?scene=steelbone_v3_synty` 严格 **`0` 404 / `0` 控制台报错** 且自动优雅回退 `v3.2` 白盒可正常游玩；
   - 用 `ffmpeg` 录制 **`tmp/qa-synty-v33-r1/01_qa_synty_v33_playtest.mp4`**（`h264 yuv420p`，`<= 12 MB`）+ 联络图 `01_qa_synty_contact.png` + 关键实机图（含 `[V]` 同机位对比、`--no-commercial` 回退、地下 `U4/U5` 与默认 `v0.5.2.0`），100% `read_file` 审图。
4. **【门禁 #4 · 默认 `v0.5.2.0` & `v3.2` 白盒双零回归 + `dist-web/` `0 B` 剥离】**：
   - 实测默认 URL（`v0.5.2.0`）与 `?scene=steelbone_v3_greybox`（`v3.2`）双零回归、`0` 报错；
   - 核验 `ReleaseBundleAuditor` 与 `dist-web/` 中 `startSyntyV3.bat` / `startGreyboxV3.bat` / `editor/` 严格 **`=== 0 B`** 且纯静态 `0-404`。
5. **【门禁 #5 · 全量自动化复跑与精炼报告落盘】**：
   - 独立复跑 `npm test`（`148/148 PASS`）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）；
   - 落盘精炼报告 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-决策95Synty换装v33-r1.md`（`<= 70` 行，0 盘符，含 SWOT），独立工单置 `[REVIEWING]` 并投递 **`R-GW-20261219-013`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-19 13:34`
- **completed_at**: `2026-12-19 13:58`
- **completion**: `100`
- **自评 [0-100]**: `94`（按 85 分反通胀基准：Tier B 敏捷直出 5/5 硬门禁全绿 PASS，0 P0 / 0 P1；实测 32 种唯一 Synty GLB / 212 实例 0 失败、地上峰值 DC 71 <= 95 / 地下 DC 23 <= 50 / VRAM 103.12 MB <= 115 MB、`[V]` 瞬切、`--no-commercial` 零报错优雅回退、双零回归与离线包 0-404，实录 0.68 MB H.264 MP4 并 100% 审完 5 张实机图，严格 0 改码 / 0 触碰人类 Chrome / 0 盘符 / 0 残留进程）
- **PM_Ops 终评 [0-100]**: `95`（Tier B 敏捷 5/5 硬门禁全绿 PASS：32 种唯一 Synty GLB / 212 实例 0 失败、地上 `71 DC <= 95` / 地下 `23 DC <= 50` / `VRAM 103.12 MB <= 115 MB`、`[V]` 同机位 1:1 瞬切清晰直观、`--no-commercial` 0 404 优雅回退、`B01→E03` 栈道与 `U4→U5` 门槛全通、`v3.2`/`v0.5.2.0`/`dist-web/` `0 B` 全零回归、0 触碰人类 Chrome；顺记 `03` 拼图中间帧留有首轮滑落贴墙帧但已由 `05` 双拼补全实证，准予单口推仓呈人类双击 `startSyntyV3.bat` 亲测！）

---

## 评价

- **S（优势）**: 严守仅用独立隔离 Playwright Chromium（0 触碰人类 Chrome），全量实测 `?scene=steelbone_v3_synty`、`[V]` 同机位瞬切、`[G]/[X]/[E]`、B01 屋顶攀爬与 E03 高空栈道、地下 U1~U5 门槛与冲东门、`--no-commercial` 零报错回退、`v3.2`/`v0.5.2.0` 双零回归与纯静态离线包 `0-404`，5/5 高清审图零漏检。
- **W（不足）**: 主脚本批步进在 `B01` 窄脚手架未每步修正偏航导致首次滑落且 SwiftShader 渲染较久，另行补跑 90s 单项脚本方拿下 `B01` 屋顶拾取与 `E03` 栈道 0 卡阻铁证。
- **O（机会）**: 战线 3B 54 件 Synty 商业换装与残阳光影 5/5 硬门禁全绿，可直接放行单口提交推送并呈人类主理人双击 `startSyntyV3.bat` 亲测。
- **T（威胁）**: 后续将角色/AI/战斗合流进 `v3.3` 场景时，需重点守住 `VRAM <= 115 MB` 余量（当前峰值 `103.12 MB`，余 `11.88 MB`）与同包纹理共享去重。

---

## Next Plan

- 精炼终验报告已落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-决策95Synty换装v33-r1.md`（<= 70 行 / 0 盘符），已原子投递 `R-GW-20261219-013` 放行 `PM_Ops_FeiTuGameWorld` 单口提交推送并回调中台呈人类主理人双击 `startSyntyV3.bat` 亲测！
