# 工单：`T-GW-20261218-002`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#88 v0.5.0.0 R2极速同位清零复测] 销号 SP-50/51/52 + 重录洁净 MP4 #2 + 6/6 NPC V2.1 正脸齐框与发版放行（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-18 01:00`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_3c7d5156`

---

## 内容

> **⚠️ 绝对安全铁律（严禁触发！）**：**绝不允许关闭、杀掉或干扰人类电脑上打开的任何 Chrome 窗口！严禁执行 `taskkill /IM chrome.exe` 或 `Stop-Process -Name chrome`！** 全部自动化验证与 `ffmpeg` 录屏必须使用独立隔离 Playwright 临时 Chromium 实例，结束后仅 `await browser.close()` 关闭自身子进程！

### 一、背景
`Dev_FeiTuGameWorld` 已完成 R1 极速定向热修 **`T-GW-20261218-001`**（PM 初验 **`94 / 100`**：`npm test 131/131 PASS`、`gate` 590 文件 0 违规、`CODE_ADDITIVE_HITS=0`、3 张热修自检图 `VRAM 85.3 MB` / 近墙 `0` 红幕 / 地下室 `0` 串门 + B01 门牌正名均实拍达标）。请于 `tmp/qa-v0500-r2/` 执行**极速 R2 同位清零复测**（目标 3~5 分钟收口，严格 0 源码改动 / 0 触碰中台仓库 / 0 杀人类 Chrome / 0 自行 Git）！

### 二、4 项极速 R2 同位销号与洁净 MP4 #2 核验清单
1. **`SP-50` 同位销号（全动线 `VRAM <= 95 MB` + 7 角色 `512px` 精头无损）**：
   - 完整跑完「出生 → 广场 → B05 → B02 → B01 门廊 → 地下室 → 爬梯返广场」，实测全程峰值与返广场严格 **`VRAM <= 95 MB`**（预期 `<= 90 MB`）且室外常规 **`DC <= 75`**、地下室 **`DC <= 38`**，保存 `tmp/qa-v0500-r2/01_sp50_return_plaza_vram.png`；
   - 按 R1 计划读取各 NPC 世界矩阵 `getWorldDirection()`，拍摄 **`tmp/qa-v0500-r2/04_six_npcs_v21_front_faces.png`**（6/6 正脸齐框无背墙遮挡），亲眼确认 6 核心 NPC V2.1 `512px` 精头大 UV 清晰度 **0 退化**、3 位角色调色板顶点色烘焙无色差无破面！
2. **`SP-51` 同位销号（`B01` `+1.6m` 门廊贴墙 `Socket_Cape` `0` 红幕 + 拉远恢复 + 正名校验）**：
   - 复现 R1 同位点（`camDist < 1.0m`），验证 `Socket_Cape` 自动隐去、画面中央 **`0` 红幕遮挡**、底部清晰弹出正名 **`[E] 推开 B01 村长室重门`**（0 残留「03 号掩体」），保存 `tmp/qa-v0500-r2/02_sp51_b01_porch_0redcurtain.png`；同时断言相机拉远回常态后 `Socket_Cape` 恢复 `visible = true`！
3. **`SP-52` 同位销号 + 重录洁净 MP4 #2**：
   - 进入 `B01` 地下室 `(50, -6.0, 62.5)` 激战巨鼠 Boss，验证 **`DC <= 38`、`VRAM <= 95 MB`、程序化铸铁格栅过曝 `0.00%`、底部 `0` 串出地上防爆门提示**，保存 `tmp/qa-v0500-r2/03_sp52_basement_boss_0doorleak.png`；
   - 用本机 `ffmpeg` 重录洁净终版 **`tmp/qa-v0500-r2/02_v0500_npcs_v21_and_basement_boss.mp4`**（`ffprobe` 校验 H.264，含 6/6 正脸 NPC + 地下室无串门 Boss 战 + `VRAM <= 90 MB`，与 R1 已 PASS 的 `tmp/qa-v0500-r1/01_v0500_22buildings_walkthrough.mp4` 组成明早呈人类双支洁净 H.264 MP4！）+ 6 格联络图 `02_r2_contact.png`。
4. **终推全门禁复核**：
   - 独立复跑 `npm test`（`131/131 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`ReleaseBundleAuditor` + 纯静态 `127.0.0.1` + 真 `F1`（`dist-web/` `editor/ & startEditor.bat === 0 B`, `0-404`）、双模 4 轮 `smoke`（`+0/+0`）、`ENG_DIRTY=0 / CT_DIRTY=0`；
   - 全部 5 张图 100% `read_file` 亲眼目检！

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0500-r2.md`**（含 `SP-50/51/52` 销号对比表、终版 MP4 #2 `ffprobe` 参数、5 张图逐张目检记录与明确放行裁决，0 盘符）；
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评，同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261218-002`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-18 01:00`
- **completed_at**: `2026-12-18 01:15`
- **reviewed_at**: `2026-12-18 01:18`
- **completion**: `100`
- **score**: `94`（按纪律第 24 条 85 分反通胀基准：实测突破档 ✅）
- **PM 终审裁决**：**✅ 放行发布 `FeiTuGameWorld v0.5.0.0`！** PM 亲眼 `read_file` 审验 `tmp/qa-v0500-r2/` 全部 5 张高清实拍与联络图并核实终版 MP4 #2（`700,767 B`）与全套红线（`DRIVE=0 / ENG_DIRTY=0 / CT_DIRTY=0 / SA_GIT=False / NESTED_GIT=0`）：`SP-50/51/52` 3/3 铁证销号（全动线峰值 `VRAM 87.5 MB <= 95 MB`、返广场 `87.3 MB`、6/6 核心 NPC V2.1 正脸齐框 `512×512` 精头 0 退化；B01 贴墙 `0.00%` 红幕 + 拉远恢复 + 正名 `[E] 推开 B01 村长室重门`；地下室 `DC 30(34) / VRAM 86.0 MB / 0.00%` 过曝 / `0` 串门提示），全量 131 单测 / `gate` / 离线包 `0 B` 剥离 / 双模 `+0/+0` 全绿！立即执行单口提交推送并发送 `GOAL_SATISFIED` 回传中台唤醒顶层 PM！
- **报告路径**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0500-r2.md`（0 盘符）。
- **Next Plan**：已单口发布 `FeiTuGameWorld v0.5.0.0`，恭候明早人类主理人 `gamebox1` 审看双支 H.264 MP4 并双击 `startGame.bat` 亲测 22 栋大聚落！

---

## 评价

- **S（优势）**：同位精准验证 3/3 P1 全部根治无反弹（`VRAM` 全链路峰值从 `98.3 MB` 实降至 `87.5 MB`，`Socket_Cape` 贴墙 `visible=false` 且拉远恢复 `true`，地下室 `0` 串门），并攻克 R1 NPC 远距裁剪盲区，通过 `steelboneVillageHandle.npcVisuals` + 移近主角解除裁剪一次拍齐 6/6 正脸清晰特写与洁净终版 MP4 #2。
- **W（不足）**：首遍 R2 脚本拍 6 NPC 时仍遗漏了 `player` 距离 NPC 过远触发远距裁剪，多花了 1 分钟补跑解除裁剪后的 6/6 正脸重拍脚本。
- **O（机会）**：R1 `01_v0500_22buildings_walkthrough.mp4` + R2 洁净 `02_v0500_npcs_v21_and_basement_boss.mp4` 组成的双 H.264 实录与 `04_six_npcs_v21_front_faces.png` 可直接作为明早向人类主理人展示 `v0.5.0.0` 商业级 22 栋大聚落的王牌交付素材。
- **T（风险）**：后续若在钢骨村新增更多外围道具或 NPC 贴图，仍需持续盯紧全动线叠加态 `VRAM <= 95 MB`（当前 `87.5 MB` 留有 `7.5 MB` 安全余量）。
