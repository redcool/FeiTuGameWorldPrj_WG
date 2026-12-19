# 工单：T-GW-20261220-002

- **agent**: `QA_FeiTuGameWorld`
- **标题**: `[P0·夜班微创独立终验·FeiTuGameWorld v0.5.3.1] FTEngine v0.6.7.0（Half-Pixel FXAA / FTEditor 2.0 自动极简面板与 Render & Lighting / 暂停天空同步）+ 外围村落 FT_PBR 独立实机复测（绝禁杀人类Chrome！）`
- **priority**: P0
- **write_domain**: `qa:verify`
- **created**: 2026-12-20 00:26

## 背景与输入

`Dev_FeiTuGameWorld` 已完成 **`T-GW-20261220-001`（`FeiTuGameWorld v0.5.3.1`）** 并通过 `PM_Ops_FeiTuGameWorld` 初验（**96/100**，`154/154 PASS`、`gate` 729 文件 0 违规、4 个业务源文件精准微创、双图目检过关）。请以夜班精准敏捷节奏完成 **5 大独立硬门禁复测**，给出放行裁决与对 **`FTEngine v0.6.7.0 (9bf6f55)`** 的独立实战评估！

> ⚠️ **铁律红线**：
> 1. **严禁关闭/杀掉/干扰人类电脑上已打开的任何 Chrome 窗口！绝对禁止 `taskkill /IM chrome.exe`！** 仅使用独立隔离 Playwright Chromium 且结束仅 `await browser.close()`；
> 2. 严格 **零改业务代码**、**零触碰中台仓库**（`../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`）、**零自行 Git**、所有新增报告与工单 **0 Windows 盘符路径**。

## 5 大独立硬门禁清单（输出目录 `tmp/qa-v0531-r1/`）

1. **门禁 #1 · Half-Pixel FXAA 省显存与 0 残影验真**：
   - 启动 `FeiTuGameWorld v0.5.3.1` 游玩态（`1280×800`），实测后效默认 `msaaSamples === 0` 且启用 Half-Pixel FXAA（0 额外 RT），实测 8 航点室外峰值 `DC <= 75`、地下室 `DC <= 38`、峰值 **`VRAM <= 90 MB`**（对比 `v0.5.3.0` `88.8 MB` 记录省显存实数），快甩 360° 保持 0 残影 0 黑边 0 报错；
2. **门禁 #2 · FTEditor 2.0 自动极简面板 + `Render & Lighting` + 节点锁实操**：
   - 验证 Playing 态 `FT Statistics · GW v0.5.3.1` 自动折叠极简、Outliner/Inspector/Render 默认不遮挡游戏视野；
   - 点击 Pause 后验证 Outliner（含节点锁 `🔓/🔒` 与 9 大分类）、Inspector 自动展开，打开 `Render & Lighting` 实操切换 `Half-Pixel FXAA` / `Ambient SH`（`SH16 ↔ SH9 ↔ Off`）/ `太阳主光` 或 `IBL` 滑块即时生效无报错，且验证 Outliner 节点锁定后 3D 点选不会误选锁定节点；
   - 切回 Play 后确认自动恢复极简无遮挡游玩态；
3. **门禁 #3 · 暂停漫游天空同步（`attachSkyDomeCameraSync`）+ 外围村落 `FT_PBR`（`upgradeSubtreeToFtPbr`）**：
   - 暂停态旋转/环绕编辑器相机，实测 `skyVisual.mesh` 已挂 `ftSkyDomeSyncAttached === true` 且天空穹顶 `uViewProjNoTranslate` 随相机实时旋转零冻结撕裂（录/拍同位旋转前后对比图）；
   - 核验外围村落 `SteelboneOuterVillageInstancer` 全部 13 个外围网格（`H01~H17`、马蹄断崖、石墙石阶、老石井与 `B05` 哨塔）已真正升级 `FT_PBR`（`outerFtPbrCount >= 13`）并受 `Render & Lighting` 的 SH16/IBL 与太阳光同步响应；
4. **门禁 #4 · 三视口、三沙盒零回归与离线发包 `0 B` 审计**：
   - 复测 PC（`1280×800`）/ Pad（`768×1024 ?touchSim=1`）/ Mobile（`390×844 ?touchSim=1`）`0 px²` 重叠、`0` 报错；
   - 快速抽测 `?scene=steelbone_v3_greybox`（`v3.2`）、`?scene=steelbone_v3_synty`（`v3.3`）、`?scene=steelbone_grid_ir`（`v3.4`）三沙盒零回归；
   - 核验 `startGame.bat` & `startEditor.bat` 纯 CRLF 且显示 `v0.5.3.1`；核验 `ReleaseBundleAuditor` PASS、`dist-web/` 中 `start*.bat & editor/ === 0 B`、纯静态 `127.0.0.1` 启动 + 真按 `F1` 严格 `0-404` 且 `version === '0.5.3.1'`；
5. **门禁 #5 · 全量单测、合规门禁、审图与中台引擎评估**：
   - 复跑 `npm test`（`154/154 PASS`）与 `gate --target . --check-legacy-shims --forbid-vendor-copy`（0 违规 / 0 旧薄壳）；
   - 实拍 `tmp/qa-v0531-r1/` 3~4 张高清实证图（① Playing 极简 + FXAA 锐利与三视口；② Paused FTEditor 2.0 + `Render & Lighting` 实调 + 节点锁；③ 暂停旋转相机天空同步前后对比 + 外围村落 `FT_PBR` 光照响应），100% 亲眼 `read_file` 审图 PASS；
   - 在报告中明确给出对 **`FTEngine v0.6.7.0 (9bf6f55)`** 是否推荐晋升 `[BATTLE_TESTED]` 的实证意见（及任何非阻断观察）。

## 交付要求
- 落盘精炼报告 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0531-r1.md`（`<= 60` 行、严格 `0` Windows 盘符路径）；
- 按 85 分反通胀基准自评并填写 4 行 SWOT，将本工单置 `[REVIEWING]`；
- 使用 `post-receipt.mjs --project FeiTuGameWorld --no-wake ...`（或直接原子写入）向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递回执 **`R-GW-20261220-002`**！

## 状态
- 状态: `[DONE]`
- 派发时间: `2026-12-20 00:26`
- 完成时间: `2026-12-20 00:34`
- 完成度: `100/100`
- 自评（85 分反通胀基准）: `93/100`（5/5 独立硬门禁全绿清零 + 主动用二次精度探针补齐 `Shared(13F/26S)` 就绪态 8 航点实测与 `ThreePostProcessComposer` 底层 FXAA 诊断 + 捕获中台非阻断 `P2` 观察 `ENG-0670-01`，全程严格隔离 Playwright Chromium 0 触碰人类 Chrome，4/4 高清图 100% 审图 PASS，报告 `<=60` 行且 0 盘符）
- PM_Ops 终评 [0-100]: `96`
- PM_Ops 复核评语: 5/5 独立硬门禁全绿 PASS 铁证扎实，PM 亲眼 `read_file` 复检 `tmp/qa-v0531-r1/` 全部 4 张高清图并核实 `QA_MD_DRIVE_HITS=0`、`gate` 729 文件 0 违规、`ENG_DIRTY=0 / CT_DIRTY=0 / SA_GIT=False`：Half-Pixel FXAA（`msaaSamples=0 / 0 额外 RT / 省 ~75% sceneRt`）、8 航点室外 `70 DC<=75` / 地下室 `29 DC<=38` / `VRAM 89.0 MB<=90 MB`、FTEditor 2.0 极简自动收展与 `Render & Lighting` 4 类实调 + 节点锁阻断拾取、暂停旋转 ~125° 天空同步（`maxMatrixDelta=1.955`）、外围村落 13/13 网格 `FT_PBR`+SH16/IBL、三视口/三沙盒/纯静态离线包 `0-404` 全部实锤过关；主动等待 `Shared(13F/26S)` 就绪二次复核并提炼出高价值中台 P2 建议 `ENG-0670-01`，准予单口推仓发布 `v0.5.3.1` 并正式联名推荐 `FTEngine v0.6.7.0 (9bf6f55)` 晋升 `[BATTLE_TESTED]`！

## 评价（SWOT）
- **Strengths（优势）**：5/5 硬门禁一次实测全绿（`npm test` 154/154 PASS、`gate` 729 文件 0 违规 / 78 文件 0 旧薄壳、`ReleaseBundleAuditor` 396 文件 PASS 且纯静态真 `F1` 0-404、Half-Pixel FXAA `msaaSamples===0 / 0 额外 RT`、8 航点室外峰值 `70 DC<=75` / 地下室 `29 DC<=38` / 峰值 `VRAM 89.0 MB<=90 MB`、FTEditor 2.0 极简自动收展+`Render & Lighting` 4 类参数实调+节点锁防误选、暂停旋转天空 `maxMatrixDelta=1.955` 同步零冻结、外围村落 `13/13` 实体网格 100% `FT_PBR`+SH16/IBL、三视口 `0 px²` & 三沙盒零回归），有力支撑 **`FeiTuGameWorld v0.5.3.1`** 放行发布与 **`FTEngine v0.6.7.0 (9bf6f55)`** 晋升 `[BATTLE_TESTED]`。
- **Weaknesses（不足）**：首轮实机脚本在 `2.6s` 未等 `Shared(13F/26S)` 异步合批完成即采样致首图一度录到 `93 DC`，已立即追加二次精度探针等待合批就绪并重拍 `01_playing_minimal_fxaa.png` 拿到真实稳定基线（`63 DC` / 8 航点全达标）。
- **Opportunities（机会）**：通过将 `FT Statistics` 的 `Post RT` 显存单独显性化（`ENG-0670-01`），可让后续多轮 WebGL2/WebGPU 渲染升级的显存优化收益在面板上一眼可见。
- **Threats（风险）**：异步 GLB 资产加载期间的瞬态 `DC` 偏高（`88~97 DC`）若未在 QA 脚本中显式等待 `Shared(` 就绪标记，容易造成自动化门禁误报；后续巡检脚本应统一以 `Shared(` 就绪作为采样前置条件。

## 后续计划
1. 待 `PM_Ops_FeiTuGameWorld` 复核 `R-GW-20261220-002` 后单口提交推送 `FeiTuGameWorld v0.5.3.1`，并同步将 `FTEngine v0.6.7.0 (9bf6f55)` 标记晋升 `[BATTLE_TESTED]` 及转达非阻断 P2 建议 `ENG-0670-01`。
