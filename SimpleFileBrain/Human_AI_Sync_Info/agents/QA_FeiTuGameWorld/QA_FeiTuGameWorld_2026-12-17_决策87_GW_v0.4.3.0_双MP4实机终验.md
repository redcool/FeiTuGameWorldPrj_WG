# 工单：`T-GW-20261217-014`

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·决策#87 Wave 2 终验·双MP4实录] FeiTuGameWorld v0.4.3.0 全量实机严测（ffmpeg 录 2 支真实 MP4：室内俯仰 0 突变 + 林川 V2.1 跑滚与 Unity 编辑器点选拖拽 + 白天/东门/B05 梯子 + FTEngine v0.6.3.0 定级）`
- **priority**: `P0`
- **write_domain**: `qa:verify`
- **created**: `2026-12-17 21:20`
- **from**: `PM_Ops_FeiTuGameWorld`
- **run_id**: `ad_931d8070`

---

## 内容

### 一、背景与验证目标
`Dev_FeiTuGameWorld` 已完成决策 #87 Wave 2 **`FeiTuGameWorld v0.4.3.0`**（`T-GW-20261217-013`，PM 初验 `93/100`：`125/125 PASS`、`gate` 581 文件 0 违规、`ADDITIVE_HITS=0`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 `v0.4.3.0`、`ENG=2843992(dirty=0)`、`CT=7d4eebd(dirty=0)`，自检 5 张图与室内俯仰 MP4 全过）。
请严格按 Mission 要求在 `tmp/qa-v0430-r1/` 执行 **独立全量终验 + 使用 `ffmpeg` 录制 2 支真实 H.264 `.mp4` 视频**（配套关键帧/6 格联络图 **100% 逐张 `read_file` 亲眼目检**，严格 0 业务改码 / 0 触碰中台仓库 / 0 残留进程 / 0 自行 Git），清零后放行单口推送 **`FeiTuGameWorld v0.4.3.0`** 并给出 **`FTEngine v0.6.3.0` (`2843992`)** 独立 `[BATTLE_TESTED]` 定级结论！

### 二、五大独立硬门禁与 2 支必录真实 MP4（严禁仅用静态截图糊弄！）
1. **门禁 #1 + 必录 MP4 #1 — 室内俯仰 0 突变 + 线性滚轮缩放 + 高旋速**：
   - 玩家走入 `B01`（并抽验 `B02/B04`）室内，连续 **60 帧**大幅上下往返扫动俯仰角，用本机 `ffmpeg` 合成真实 H.264 MP4 **`tmp/qa-v0430-r1/01_indoor_pitch_0yaw.mp4`** + 6 格联络图 `01_indoor_pitch_contact.png`；
   - 硬断言：`maxFrameYawDeltaDeg === 0°`（`< 0.1°`），全程 0 突发旋转、0 穿顶；同步量化验证滚轮缩放走纯线性（0 指数缓动）与默认旋速 `0.0068 rad/px`。
2. **门禁 #2 + 必录 MP4 #2 — 林川 V2.1 跑滚 GPU VAT + Unity 默认模式 `FTEditor` 7 项升级**：
   - 连续实录并由本机 `ffmpeg` 合成真实 H.264 MP4 **`tmp/qa-v0430-r1/02_linchuan_v21_run_roll_and_unity_editor.mp4`** + 关键帧高清图（`02a` 林川 V2.1 近景大 UV 精头无缝脖子、`02b` 奔跑 & 360° 前肩滚 0 撕裂 0 扭腿、`02c` Unity 默认编辑器 `0 px²` 零遮挡点选建筑 + 标题栏拖拽 + 滑块即时生效）；
   - 逐项量化核验：林川 V2.1 加载 `hero_linchuan_v2_1_final.glb`（单 Skin 50 骨、0 头身分离、`GPU VAT / CPU Skin = OK`）；Unity 默认编辑器顶部显 `操作: Unity` + 中文 Tooltips + `FT Statistics` 与 `Inspector` **`0 px²`** 零重叠 + 视口点击精准命中建筑（`pickedIsSkyOrFog === false` 绝不再中 `MSH 15` 雾盒/天空）+ `Col` 模式点中碰撞体 + 标题栏拖拽移动 + 点击面板自动置顶 + Inspector `Roughness` 滑块 `input` 拖动即时改变材质（不等松手）+ 顺检回 `Play` 橙框是否已消隐。
3. **门禁 #3 — 昼夜默认白天 `11:00` 同步亮度 + 东门归位正东围墙 + 清 `B05` 梯子路障 + 避风谷正名**：
   - 核验启动默认 `11:00` (`DAYLIGHT_DEFAULT`) 天空与沙砾地表亮度和谐（无「天空亮地面黑」割裂），调用 `setTimeOfDayHour(17.5)` 证实天光/天空盒同步联动；
   - 核验东村口大门位于正东围墙出村口 `(92.5, 26.0)`、单向门归位正东围墙北翼 `(91.2, 36.0)`（0 浮空村中），碰撞/交互/导视全同步；
   - 核验王大爷 `B05` 梯子与西斜坡入口及梯身全程零路障畅通无阻（可实走上梯/上坡）；
   - 核验村区顶牌已正名为 **「钢骨村 · 避风谷聚落」**，全 HUD/代码无「03 号掩体聚落区」违规旧称（实拍 `03_daylight_eastgate_b05_ladder_clear.png`）。
4. **门禁 #4 — 三端性能/DOM 零回归 & `v0.4.2.0` 核心功能零退化**：
   - PC 室外 `DC <= 75`、地下室 `DC <= 40`、`VRAM <= 95 MB`、Pad `HUD DC <= 65`、Mobile `HUD DC <= 55`；PC/Pad/Mobile/离线包 DOM 重叠严格 **`=== 0 px²`**；
   - 抽验 `ESC` 模糊暂停 vs Editor 0 模糊、软视野走廊 `±15°` 锁怪、`0` 抽搐/`0` 慢转/`0` 自动旋零回归。
5. **门禁 #5 — 全量自动化门禁、离线包 `0 B` 剥离与 `FTEngine v0.6.3.0` 定级**：
   - 独立复跑：`npm test`（`125/125 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规）、`build-release` + `ReleaseBundleAuditor`（`editor/ & startEditor.bat === 0 B`，离线包纯静态 `127.0.0.1` + 真 `F1` `0-404` & `--no-commercial` 回退 0-404）、双模 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` & `startEditor.bat` 纯 CRLF 无 BOM `0` 盘符 (`v0.4.3.0`)、`../FTEngine` & `../FTCommonTools` 0 脏、0 报错 / 0 残留进程；
   - **明确给出独立 QA 结论**：是否支持 **`FTEngine v0.6.3.0` (`2843992`) 晋升 `[BATTLE_TESTED]`**！

### 三、交付要求
- 落盘 **`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0430-r1.md`**（含 5 门禁量化表、2 支真实 MP4 时长/字节/编码/关键帧核验、逐张 `read_file` 审图清单，0 盘符）；
- 独立工单置 `[REVIEWING]`，按 85 分反通胀基准自评（含诚实 `W`），同步 `Agent同步状态-测试.md`，经 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 **`R-GW-20261217-014`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **status**: `[DONE]`
- **dispatched_at**: `2026-12-17 21:20`
- **completed_at**: `2026-12-17 21:44`
- **accepted_at**: `2026-12-17 21:46`
- **completion**: `100`
- **自评（按 85 分反通胀基准）**：**`93 / 100`**（严格录制 2 支真实 `ffmpeg` H.264 MP4 + `ffprobe` 校验 + 12/12 高清关键帧/联络图/三端图 100% `read_file` 目检 + 室内 B01/B02/B04 三栋俯仰 `0.00000°` 量化 + Unity 默认编辑器 7 项升级逐条真 CDP 点选/拖拽/置顶/`input` 滑块实测 + 白天 11:00/东门/B05 梯子/避风谷正名与全量 125 单测/gate/离线包/双模 `+0/+0` 闭环，明确放行 `FeiTuGameWorld v0.4.3.0` 并支持 `FTEngine v0.6.3.0` 晋升 `[BATTLE_TESTED]`）。
- **PM_Ops 终评 [0-100]**：**`94 / 100`**（实测突破档 · 双 MP4 实录 5/5 硬门禁首轮清零标杆！PM 亲眼抽检 `tmp/qa-v0430-r1/` 6 张核心联络图与关键帧 `01_contact/02_contact/02a_front/02d/03/03b` 并核实两支 H.264 MP4 真实落盘（`442,822 B` & `649,888 B`）与 `DRIVE=0 / ENG_DIRTY=0 / CT_DIRTY=0 / SA_GIT=False / NESTED_GIT=0`，完全采纳 QA 放行发布 **`FeiTuGameWorld v0.4.3.0`** 与正式联名推荐 **`FTEngine v0.6.3.0 (2843992)`** 晋升 `[BATTLE_TESTED]`，同步回传开发态延续 P2 `ENG-0610-01` 与极轻注释项 `GW-0430-01`）
- **报告路径**：`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0430-r1.md`（0 盘符）。
- **Next Plan**：原子投递 `R-GW-20261217-014` 报 `PM_Ops_FeiTuGameWorld` 验收，放行单口提交推送发布 `FeiTuGameWorld v0.4.3.0` 并向上同步 `FTEngine v0.6.3.0 (2843992)` `[BATTLE_TESTED]` 定级；同步附记开发态延续观察项 `ENG-0610-01`（`Play` 后隐藏 3D 橙框）与极轻注释清理项 `GW-0430-01`。

---

## 评价

- **S（优势）**：不仅按要求真实用 `ffmpeg` 录制了两支 H.264 MP4（60 帧室内扫俯仰 + 30 帧林川 V2.1 跑滚与 Unity 编辑器操作）并全量 `read_file` 审完 12 张配套联络图与关键帧，还在审图后主动补跑定向脚本拿到建筑点选（`SteelboneStaticFormaProps_1DC`）、`Col` 碰撞体点选（`Col · blas_steelbone_perimeter`）、Inspector 拖拽 `105.5px`、面板交替置顶、滑块纯 `input` 实时生效及 B01/B02/B04 三栋 `0.00000°` 的全量硬数据，同时如实核验出 `ENG-0610-01` 现状。
- **W（不足）**：首遍录制脚本因模板字符串内正则转义错误在第 33 帧中断且初始 DOM 查找仅限定 `div` 标签，后续通过分片续录 + 定向校验脚本才补齐全部精确数值，总耗时较单轮脚本略长。
- **O（机会）**：这套基于 `ffmpeg` + 6 格联络图 + 真 CDP 点选/拖拽/滑块交互的动态录屏终验范式可直接复用于后续决策 #88 22 栋马蹄山坳大聚落验收，彻底杜绝静态单帧盲区。
- **T（风险）**：`ENG-0610-01`（回 `Play` 残留 1 处 3D 橙色选中框）虽不涉发布包，但若在下轮大聚落密集编辑联调中继续留存会影响关卡策划观察画面，建议中台 `v0.6.3.1` 顺手清零。
