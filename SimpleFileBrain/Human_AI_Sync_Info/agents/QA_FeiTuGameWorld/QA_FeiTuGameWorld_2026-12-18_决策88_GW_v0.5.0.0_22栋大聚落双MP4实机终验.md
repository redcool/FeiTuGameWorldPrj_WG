# 工单：`T-GW-20261217-017`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#88 夜班Wave2 终验·双MP4实录] FeiTuGameWorld v0.5.0.0 22栋马蹄山坳商业大聚落与6核心NPC V2.1全链路独立严测（绝禁杀人类Chrome！）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-18 00:19`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_3c7d5156`

---

## 内容

> **⚠️ 绝对安全铁律（严禁触发！）**：**绝不允许关闭、杀掉或干扰人类电脑上打开的任何 Chrome 窗口！严禁执行 `taskkill /IM chrome.exe` 或 `Stop-Process -Name chrome`！** 全部自动化验证与 `ffmpeg` 录屏必须使用独立隔离 Playwright 临时 Chromium 实例，结束后仅 `await browser.close()` 关闭自身子进程！

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #88 夜班 Wave 2 压轴重磅版本 **`FeiTuGameWorld v0.5.0.0`**（`T-GW-20261217-016`，PM 初验 `92/100`：`130/130 PASS`、`gate` 590 文件 0 违规、`ADDITIVE_HITS=0`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 `v0.5.0.0`、`ENG=2843992(dirty=0)`、`CT=7d4eebd(dirty=0)`）。
请以严苛玩家视角在 `tmp/qa-v0500-r1/` 执行 **5 大硬门禁独立终验 + 用本机 `ffmpeg` 录制 2 支真实 H.264 MP4**（配套关键帧/联络图 **100% 逐张 `read_file` 亲眼目检**，严格 0 业务改码 / 0 触碰中台仓库 / 0 杀人类 Chrome / 0 自行 Git）！

### 二、五大独立硬门禁 + 2 支必录真实 MP4 + PM 初验重点锁定 3 项疑点
1. **门禁 #1 + 必录 MP4 #1 — 22 栋马蹄山坳大聚落真实键鼠漫游 & 地形/阶梯/地标验真**：
   - 使用真实键鼠操作林川 V2.1 走完核心大聚落动线并由 `ffmpeg` 合成 **`tmp/qa-v0500-r1/01_v0500_22buildings_walkthrough.mp4`** + 6 格联络图 `01_walkthrough_contact.png` + 高空全景 `01_panorama_22buildings.png` + 广场低机位 `02_plaza_well_stove_b01.png`：
   - 核验：三面马蹄断崖合抱 + 22 栋建筑（`B01~B05` + `H01~H17` 西 6/北 6/南 5）+ **彻底无高架水塔** + 广场老石井 `(53,0,44)` & 冒炊烟中央大灶 `(49,0,51)` + 排洪沟双木板桥 + 北坡 17 座低矮乱石坟 + 顶牌 **「钢骨村 · 避风谷聚落」**；
   - 实走验证：`B05` 西斜坡与爬梯 100% 无路障畅通、东大门稳守正东围墙 `(92.5, 0.60, 26.0)`、走上 `B01` `3.2m` 干砌石阶（`+1.60m`）Foot IK 顺滑不卡脚、相机不插地、外围民居 AABB 防穿墙。
2. **门禁 #2 + 必录 MP4 #2 — 6 核心 NPC V2.1 全员换装 + `B01` 地下室隐藏地上层 & Boss 战**：
   - 使用 `ffmpeg` 录制 **`tmp/qa-v0500-r1/02_v0500_npcs_v21_and_basement_boss.mp4`** + 6 人 V2.1 近景图 `03_six_npcs_v21_audit.png` + 地下室 Boss 战图 `04_basement_boss_0aboveground.png`：
   - 核验周村长 / 季墨 / 苏禾 / 冯老伯 / 陈姐 / 罗拓 6 人全部加载 `*_v2_1_final.glb`，新台地高程 0 悬空/0 陷地、精头大 UV 清晰、脖子 0 分离、`maxNpcSpin === 0`；
   - 核验进入 `B01` 地下室（`y < -2.2m`）后地上层 22 栋建筑/断崖/地标整组隐藏（地上 `0 DC`），地下室 **`DC <= 38`、`VRAM <= 95 MB`、`avgLuma >= 0.24`、格栅过曝 `0.00%`**，巨鼠 Boss `±15°` 软视野走廊锁怪正常。
3. **门禁 #3 — 🔴 PM 初验目检重点锁定 3 项疑点深查（必须给出铁证结论，实锤即立 P1 HOLD！）**：
   - **疑点 A（`Socket_Cape` 红披风贴墙挡镜头）**：PM 在 Dev 自检联络图末两帧看到玩家在 `B01` `+1.6m` 门廊贴墙旋镜时，屏幕中央出现大块半透明红色片状遮挡！请实机复现 `B01` 门廊/门口贴墙拉近相机，核查是否 `Socket_Cape` 未同步触发 `IGN Dither` 或近平面淡出导致红披风糊屏！若实机复现则立 **P1**！
   - **疑点 B（正常爬梯离开 `B01` 地下室后 Boss 血条残留）**：PM 在 Dev 联络图地上全部 9 帧看到底部仍挂「地下室变异巨鼠 420 / 420」血条！请验证正常走下地下室触发 Boss 后再**正常爬梯返回地面**时，Boss 血条是否自动隐藏；若正常返回地面仍残留则立 **P1**！
   - **疑点 C（全动线真实 `VRAM <= 95 MB` & 室外 `DC <= 75` 硬红线）**：PM 在 Dev 联络图看到 `VRAM = 101.3 MB`、高空全景见 `78 DC`！请实机按正常游玩动线走完「出生 → 广场 → B05 → B02 → B01 门廊 → 地下室 → 返回广场」，全程采样真实 `FT Stats DC` 与 `VRAM`，硬核判定常规游玩态是否严格 **`PC DC <= 75` / `VRAM <= 95 MB`**（如正常跑图叠加态稳定超 `95 MB` 或常规视角稳定超 `75 DC` 则立 **P1**！）
4. **门禁 #4 — Unity 默认编辑器点选 22 栋/`Col` + 三端 DOM `0 px²` & `v0.4.3.0` 零回归**：
   - 验证暂停态 Unity 默认编辑器（`操作: Unity`、`FT Statistics` 与 `Inspector` `0 px²` 零重叠）可精准点选外围民居/老石井与 `Col` 碰撞体，0 误中天空/雾盒；
   - 验证室内 `B01` 扫俯仰 `maxFrameYawDeltaDeg === 0°`、`ESC` 模糊 vs Editor 0 模糊、Pad (`DC <= 65`) / Mobile (`DC <= 55`) / PC / 离线包四端 DOM 重叠 **`=== 0 px²`**。
5. **门禁 #5 — 全量自动化门禁与离线包 `0 B` 剥离**：
   - 独立复跑 `npm test`（`130/130 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`ADDITIVE_HITS=0`、`build-release` + `ReleaseBundleAuditor`（确认打包完整 `steelbone-v2-kit/` + 7 人 `*_v2_1_final.glb`，且 **`editor/` & `startEditor.bat === 0 B`**，纯静态 `127.0.0.1` + 真 `F1` `0-404` & `--no-commercial` 0-404）、双模 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 (`v0.5.0.0`)、`ENG_DIRTY=0 / CT_DIRTY=0`、0 报错 / 0 残留进程！

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0500-r1.md`**（含 5 门禁量化表、2 支真实 MP4 `ffprobe` 参数、3 项 PM 锁定疑点铁证结论、逐张 `read_file` 审图清单，0 盘符）；
- 若存在真实 P0 / 高体感 P1 请果断签 `HOLD` 并精准定位源码行号以便夜班立即 1 轮极速热修清零；若全绿则放行单口发布 **`FeiTuGameWorld v0.5.0.0`**！
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评，同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261217-017`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-18 00:19`
- **completed_at**: `2026-12-18 00:35`
- **reviewed_at**: `2026-12-18 00:40`
- **completion**: `100`
- **score**: `94`（按纪律第 24 条 85 分反通胀基准：实测突破档 ✅）
- **PM 终审裁决**：**✅ 验收通过 QA R1 `HOLD` 裁决！** 全程严守安全红线（0 杀人类 Chrome / 0 改源码 / 0 触碰中台 / 0 盘符），录制 2 支真实 H.264 MP4 并逐图目检 13/13 张截图，不仅穿透单测盲区铁证实锤 PM 锁定的疑点 A（`SP-51`）与疑点 C（`SP-50` `VRAM 98.3 MB`）、澄清疑点 B（正常爬梯返地面 Boss 血条 0 残留 PASS），更顺手抓获地下室跨层串出地上防爆门提示 `SP-52`（同时帮 PM 暴露了可见门牌仍残留 `03 号掩体防爆重门` 旧文案！）。PM 已按夜班托管协议记入 `ProjectManager/夜班-2026-12-18.md` 并立派 1 轮 5 分钟极速热修单 **`T-GW-20261218-001`** 交 `Dev_FeiTuGameWorld`，清零后由 QA 做 R2 同位 3 图极速放行即发布 **`v0.5.0.0`**！
- **报告路径**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0500-r1.md`（0 盘符）。
- **Next Plan**：待 `Dev T-GW-20261218-001` 清零 `SP-50/51/52` 后承接 R2 极速同位复测并刷新终版 MP4/3 图放行 `v0.5.0.0`。

---

## 评价

- **S（优势）**：全程严格仅用独立隔离 Playwright Chromium（0 杀人类 Chrome），完成 2 支真实 H.264 MP4 实录与 13/13 逐图目检，对 PM 锁定的 3 项疑点全部给出不可辩驳的像素与源码行号铁证（实锤 `SP-50`/`SP-51`、澄清疑点 B PASS，还顺手揪出地下室跨层串门 `SP-52`），实测质量过硬。
- **W（不足）**：`03_six_npcs_v21_audit.png` 拼图脚本未读取各 NPC 朝向向量致 2 格被背墙遮挡，R2 复测按计划改为读取世界矩阵 `getWorldDirection()` 确保 6/6 正脸齐框；另未同时标出 `SP-52` 文案本身仍含禁词 `03 号掩体防爆重门`，已由 PM 补入本次热修一并清零。
- **O（机会）**：本次揪出的 3 项 P1 均为精准小改动，热修后 22 栋马蹄山坳大聚落将同时满足 `VRAM <= 90 MB`、`DC <= 75 / <= 38`、近墙 0 红幕、地下室 0 串门与 0 旧掩体文案，明早人类主理人开箱试玩体验拉满。
- **T（风险）**：`SP-50` 纹理压降须严防误伤 7 位核心角色 V2.1 `512px` 精头大 UV，R2 复测须同位验证 `VRAM <= 95 MB` 与角色正脸清晰度双达标。
