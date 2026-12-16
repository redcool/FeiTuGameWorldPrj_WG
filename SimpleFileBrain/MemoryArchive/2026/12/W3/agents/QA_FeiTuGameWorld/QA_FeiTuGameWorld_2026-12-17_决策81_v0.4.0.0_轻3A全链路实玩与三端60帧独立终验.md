# 工单：`T-GW-20261217-001` — 决策 #81 轻 3A 拂晓冲刺：`FeiTuGameWorld v0.4.0.0` 全链路自玩、轻 3A 视觉挑毛病与三端 60+ FPS 硬验收（R1）

## 1. 基本信息
- **工单编号**：`T-GW-20261217-001`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/SimpleFileBrain/QA/`、本工单与 `tmp/qa-v0400-r1/`（**严格只读零改源码、零触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、零残留后台进程、零自行 `git commit / push`、报告严禁绝对盘符**）
- **前置已初验工单**：`T-GW-20261216-009`（`Dev_FeiTuGameWorld`，PM 初评 `90 / 100`，`109/109 PASS`，`gate` 526 文件 0 违规）
- **核心依据**：`GD-GW-LIGHT3A-081` + `ART-GW-LIGHT3A-081` + `PM_Ops` 夜班合流裁决（`ProjectManager/夜班-2026-12-16.md`）
- **当前状态**：`[DISPATCHED]`
- **派发时间**：`2026-12-17 00:05`

---

## 2. 四大严苛真机硬门禁（反护短、真看图找茬，供明早 `gamebox1` 亲测前彻底清欠！）

### 门禁 #1：PM 初验主动锁定的 4 处高危疑点专项深查（必拍必查并定级！）
1. **室外 4-Splat 地形与枯草观感实查**：PM 目检 Dev `01_pc/04_mobile/05_pad` 发现广场地面仍显平滑素棕、枯草呈暗黑 V 形尖刺。请实测核查：`terrain-splat-manifest.json` 4-Splat KTX2 纹理是否真正渲染到钢骨村地表（还是仍被素色材质/低对比度盖住或 UV/采样异常）？`wasteland_dry_grass_tuft.glb` 为何着色偏黑尖刺（法线/自阴影/颜色参数）？如确影响「一眼轻 3A」观感，请直接定级为 **P1 体验缺陷**并给出精确根因与修法！
2. **PC 全动线 `DC <= 75` & `VRAM <= 95 MB`（靶标 `<= 85 MB`）硬预算核查**：PM 在 Dev `02_b05` 截图中目击 `DC=87 (HUD 91) > 75` 且 `01/02/03` `VRAM=117.8~140.8 MB > 95 MB`！请逐景实测：**出生点 / 广场广角 / B05 室内望外 / B02 修械棚 / 20m 地下室 Boss 战 / Pad `768×1024`（`<= 65 DC`） / Mobile `390×844`（`<= 55 DC`）** 的真实 `DC`、`Tris`、`VRAM`（拆解 Geo vs Tex 占比）与帧耗时，明确标出所有超线视角及具体来源！
3. **20m 地下室「电影级重塑」实战帧与亮度 `Luma` 审计**：实拍两帧——① 地下室全景（检查 4 根工业肋柱钢箍、顶部锈钢工字梁、3 盏壁挂暖笼灯、1-DC 铁梯 `CAMERA_DITHER`、体积光与浮尘，并实测图像平均亮度 `Luma` 是否落在 `[0.22, 0.48]` 防四周过黑死成一团）；② **巨鼠 Boss 红招前摇实战帧**（实锤猩红发光双目 `#FF2424/#FF6A1A` + **1-DC 地面战术危险环/扇区 Shader** 是否清晰可见、绝对零粉色长方片）！
4. **主角 `hero_linchuan.glb` + Batch 2 全角色近景验真**：实拍核验 `hero_linchuan` 正/背面（1024 面脸部打光不死黑、哑光红披风 `Socket_Cape`、右手 `weapon_linchuan_machete.glb` 对位与挥刀三阶刀光）、`npc_chenjie`（B04）、`npc_luotuo`（B02）、`npc_feng_hunter`（东村口晴日守望位微含胸且**停止长巡逻**）、周村长 v4 / 季墨 v3 / 苏禾 v3。

### 门禁 #2：`FTEngine v0.5.9.0` UE5 标杆手感四件套与 10 分钟真 MVP 全链路防回归
1. **UE5 双预设热切与持久化**：实测默认 `souls_weighty` → 点击 UI 按钮 `#btn-toggle-feel-preset` 与 UE 控制台 `feel.Preset tactical_lyra` **`0ms` 热切**（不重置坐标/相机）→ `SaveSystem` 存读档持久化；
2. **仅主角 Foot IK & 群怪 0 CPU 开销**：确认 `heroFootIk` 在 B05 西斜坡/台阶生效且 `crowdCpuFootIkCount === 0`（变异鼠与巨鼠 100% 纯 GPU `FTAT v2`）；确认 5 态 `CameraMode`（`exploration/sprint/lock_on/basement_boss/interior_tight`）切换正常、`FeelTuningInspectorPanel` 在 `?ftEditor=1` 正常挂载；
3. **10 分钟 MVP 动线与动态门合批防误伤（关键！）**：实跑验证 **B05 提前直获半熔砍刀（14/24）** → **B04 伏击鼠 #1** → **B02 车床 `[E]` 淬刃升级（18/34 熔橙重劈刀光）** → **`SHORTCUT_EAST_GATE` 单向捷径门、`B01` 防爆门、东大门全部可正常动画开关（严防静态合批误合并动态门与屋顶！）** → **20m 地下室巨鼠 5 招白名单/撞柱眩晕/75 处决/180ms 击杀慢镜** → **开东门远眺 719 剪影**，同步核验单 `AudioContext <= 1` 8 类 WebAudio Cue 触发与 `0/45/75ms` 顿帧。

### 门禁 #3：三视口 0 重叠 + 全量发行门禁 + 离线包 `0 B` 剥离
1. **三视口零重叠**：实测 PC `1280×800`（默认 0 触屏误弹）、Pad `768×1024 ?touchSim=1`、Mobile `390×844 ?touchSim=1` 全对偶 DOM 重叠面积严格 **`=== 0 px²`**、`overflowPx === 0`；
2. **自动化门禁复跑**：`npm test`（`109/109 PASS`）、`gate --target . --check-legacy-shims --forbid-vendor-copy`（`0` 违规 / `0` 旧薄壳）、`build-release --out tmp/qa-dist-web-v0400-r1` + `ReleaseBundleAuditor` PASS（**`editor/docs/*.md/UnityStatsProfilerPanel/FeelTuningInspectorPanel === 0 B`**，且纯静态 `127.0.0.1` + 真 `F1` 实测 `__FT_RELEASE_BUNDLE__===true` & `0-404`）、双模式 × 双视口 4 轮 `smoke` 显存严格 **`<= +0/+0`**（含 `--no-commercial` 零 404 回退）、`startGame.bat` 纯 CRLF（`v0.4.0.0`）、全 `src/render/` 零硬件 `THREE.AdditiveBlending`、`../FTEngine` & `../FTCommonTools` 0 脏。

### 门禁 #4：独立给出 `FTEngine v0.5.9.0` + `FTCommonTools v0.1.5.2` 晋升 `[BATTLE_TESTED]` 结论
- 清晰区分「本仓项目 P0/P1 缺陷（可热修清零）」与「上游中台引擎/资产真缺陷（如有请给精确文件行号，绝不妥协隐藏）」。

---

## 3. 交付要求
- 至少实拍 **`8~10` 张高清证据图**存 `tmp/qa-v0400-r1/`，**100% 逐张 `read_file` 真看图挑毛病**；
- 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0400-r1.md`（严禁绝对盘符，含精确 P0/P1/P2 清单、三端 DC/VRAM/Luma 实测表、放行/HOLD 裁决及中台 `[BATTLE_TESTED]` 结论）；
- 将本工单置 `[REVIEWING]` 并按 85 分基准填写自评与 4 行 SWOT，用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递回执 **`R-GW-20261217-001`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 4. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：（待填写）
- **交付回执与客观实测证据**：（待填写）
- **目标者自评 [0-100] & 4 行 SWOT**：（待填写）
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：（待填写）
