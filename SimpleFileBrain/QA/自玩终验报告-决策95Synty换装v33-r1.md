# 决策 #95 战线 3B：钢骨村 v3.3 Synty 54 件商业换装敏捷独立复测终验报告（R1）

- **工单编号**：`T-GW-20261219-013`（回执：`R-GW-20261219-013` · Tier B 敏捷直出）
- **复测角色**：`QA_FeiTuGameWorld`（**0 改源码 / 0 触碰中台 / 0 触碰人类 Chrome / 0 残留进程 / 0 自行 Git**）
- **终验裁决**：**✅ 5/5 硬门禁全绿 PASS（`0 P0 / 0 P1` · 自评 `94/100` 按 85 分基准 · 放行单口提交推送并呈人类主理人双击 `startSyntyV3.bat` 亲测！）**

## 一、五大敏捷硬门禁验收表

| 门禁 | 实测关键指标与铁证 | 结论 |
|---|---|---|
| **#1 Synty 实跑 + 性能红线** | `?scene=steelbone_v3_synty` 动态读取 `synty-boundaries.json` **`54`** 件资产，实载 **`32`** 种唯一 GLB（`failedIds: []`、`abvDrawCalls=25 / 179 实例` + `undDrawCalls=8 / 33 实例` 共 `212` 实例、`validation.ok=true, issues=[]`、`SH16_Radiance + PMREM IBL`）、`0` 404 / `0` Console / `0` PageErr；性能严守红线：地上峰值 **`DC = 71 <= 95`**、地下峰值 **`DC = 23 <= 50`**、峰值 **`VRAM = 103.12 MB <= 115 MB`**；东门西望主视线废车/沙袋零堵路（`sightlineWalk blocked=0`）、`B04` 检疫帐篷进屋 `blocked=0`、`B02` 可进、`B01` 5 级军械箱跳台实爬登顶 **`+6.15m` (`climbBlocked=0`)** → 高空栈道 (`minY=6.15m` 零跌穿) → **`E03 +6.45m` (`catBlocked=0`)**、`B05` 哨塔 (`y=5.0m`)、地下 `①→U1→U2-A→U3→U4(Dungeons 金属铁栅 DC 20)→U5(u5DoorOpen=true 门槛穿越 blocked=0)→③` 冲东门 **`2.95s << 10s`** 并开启 **`eastGateOpen=true`** | **✅ PASS** |
| **#2 `[V]` 热切 + `[G]/[X]/[E]`** | 实按 `[V]` 同机位瞬切 **`synty → greybox → synty`**，模型/材质/残阳光影即时同步且 `0` 报错；`[G]` 4 类语义层与 `[X]` 上下透视可独立叠加开关无撞键；真实 `[E]` 拾取 2 处物资点（`B04` 室内箱 `0→1 / +20` 复按防重仍 `1`、`B01` 屋顶军械箱 `0→1 / +35` 复按防重仍 `1`）全闭环 | **✅ PASS** |
| **#3 `--no-commercial` + MP4** | 临时 `dev-server.mjs --no-commercial` 实测 `?scene=steelbone_v3_synty` 返回 `commercialLoaded=false, fallbackReason="no_commercial", visualMode="greybox"`，严格 **`0` 404 / `0` Console / `0` PageErr** 优雅回退 `v3.2` 白盒；`ffmpeg` 实录 `tmp/qa-synty-v33-r1/01_qa_synty_v33_playtest.mp4`（`ffprobe`: `h264 / yuv420p / 1280×800 / 8fps / 41帧 / 5.13s / 714,947 B = 0.68 MB << 12 MB`） | **✅ PASS** |
| **#4 双零回归 + 发包 `0 B`** | 默认 URL `v0.5.2.0`（`__GREYBOX_V3__ & __SYNTY_V3__ === undefined`, `DC 52 / VRAM 45.0 MB / 老头环 HUD`）与 `?scene=steelbone_v3_greybox` `v3.2`（`__SYNTY_V3__ === undefined`, `DC 49`）双零回归 `0` 报错；`startSyntyV3.bat` `945 B` 无 BOM 纯 CRLF `0` 盘符；`build-release` + `ReleaseBundleAuditor` **`passed: true, issues: []`**（386 文件 / 169 引用），新包与 `dist-web/` 中 `startSyntyV3.bat / startGreyboxV3.bat / editor/` 严格 **`=== 0 B`**，纯静态 `127.0.0.1` + 真 `F1` 实测 `__FT_RELEASE_BUNDLE__===true`、`0-404`、`0` 禁止请求 | **✅ PASS** |
| **#5 全量自动化** | `npm test` **`148/148 PASS`（8.24s）**（含 `TC-SYNTY-V3-01`）；`gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（694 文件）/ 0 旧薄壳（72 文件）**；0 残留 QA 进程 | **✅ PASS** |

## 二、100% 逐张 `read_file` 审图清单（`tmp/qa-synty-v33-r1/`，5/5 PASS）

1. **`01_qa_synty_contact.png`**（6 格 MP4 联络图）：残阳主街废车沙袋、`B04` 室内拾取提示、返回东门开启全动线清晰无报错。
2. **`02_synty_vs_greybox_v_toggle.png`**（同机位 `[V]` 双拼）：左格残阳 Synty 实景（`DC 68`：废车/沙袋/黄顶检疫帐篷/赭石远山/街灯）与右格 `v3.2` 白盒（`DC 49`）严格 1:1 对齐零错位。
3. **`03_synty_interiors_climb_underground.png`**（3 拼）：左格 `B04` 室内金属墙面 0 堵门且见 `[E]` 拾取箱；右格地下 `U4` Dungeons 凹陷排污铁栅与冷青天窗光柱气氛到位。
4. **`04_nocommercial_and_regressions.png`**（3 拼）：左格 `--no-commercial` 优雅回退白盒徽章、中格 `v3.2` 白盒零污染、右格 `v0.5.2.0` 主游 `FT Statistics` 与老头环 HUD 零回归。
5. **`05_synty_b01_roof_catwalk_verified.png`**（`B01` 屋顶与高空栈道双拼）：左格 `B01` 屋顶 (`+6.15m`, `DC 50`) 残阳三轮胎/护栏/隐藏箱拾取提示、右格高空栈道 (`+6.30m`, `DC 65`) 俯瞰整座残阳钢骨村，零悬空/零穿模。

## 三、SWOT 自省

- **S（优势）**：纯隔离 Chromium 零触碰人类 Chrome，完整实测 Synty 实景、同机位 `[V]` 瞬切、`--no-commercial` 回退、`v3.2`/`v0.5.2.0` 双零回归与纯静态离线包 `0-404`，5/5 高清审图无死角。
- **W（不足）**：首轮大脚本因批步进未每步校正偏航致 `B01` 窄脚手架滑落且 SwiftShader 耗时较长，额外补跑 90s 单项脚本完成 `B01` 屋顶拾取与 `E03` 高空栈道 0 卡阻铁证。
- **O（机会）**：Synty 54 件换装在 `71 DC / 103.12 MB` 下即达残阳废土成片氛围且 100% 复用 `v3.2` 玩法骨架，已具备呈人类主理人双击 `startSyntyV3.bat` 亲测的验收品质。
- **T（威胁）**：后续继续叠加角色/AI/音效进入 `v3.3` 正式合流时需紧盯 `VRAM <= 115 MB` 余量（当前已达 `103.12 MB`，剩 `11.88 MB` 缓冲）与包内纹理复用纪律。
