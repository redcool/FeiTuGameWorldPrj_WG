# 工单：T-GW-20261218-003

## 1. Agent
- **角色 ID**：`Dev_FeiTuGameWorld`（废土中的正义·研发）
- **所属项目**：`FeiTuGameWorld`（`v0.5.0.0` → **`v0.5.1.0`**）
- **优先级**：`P0`（决策 #89 Wave 2A · 零拷贝实装 `FTEngine v0.6.4.0` SH16+双份 PMREM IBL · 纯光照与材质接入，零改场景几何与模型！）
- **写域**：`code`（严格独占 `FeiTuGameWorld/`；零触碰中台仓库与 `FeiTuGamePrj_rpg`；零自行 Git！）
- **关联权威基线**：
  - `../FTEngine/docs/rendering/PBR全局SH16与SH9球谐环境探针及双份PMREM反射探针真上屏设计案.md`（`DESIGN-ENG-GI-SH16-IBL-001 [v1.0 IMPLEMENTED]`）
  - `../SimpleFileBrain/EngineDev/大工程健壮性与架构防退化准则.md`（`SPEC-ENG-ROBUSTNESS-001 R1~R8` 首顺位一票否决）

## 2. 标题
`[P0·决策#89 Wave 2A·纯光照升级零改场景模型] FeiTuGameWorld v0.5.1.0：全量接入 FTEngine v0.6.4.0 全局 SH16(默认)/SH9 Ambient Probe + 双份昼夜 PMREM Reflection Probe IBL + 室内/地下室局部探针盒`

## 3. 内容
> **⚠️ 绝对电脑安全红线**：**严禁关闭、杀掉或干扰人类当前电脑上打开的任何 Chrome 窗口！绝对禁止执行 `taskkill /IM chrome.exe`！** 一切无头浏览器自检与 `ffmpeg` 录屏必须使用独立隔离 Playwright/临时 Chromium 子进程，结束仅关闭自身子进程！

严守 **零改动 22 栋场景几何与 7 人 V2.1 角色模型**，严格遵循 `SPEC-ENG-ROBUSTNESS-001 (R1~R8)`（新增/改动文件 `<=450L` / `0` 空 `catch` / 零拷贝调用 `@ft/engine/*`）升级 **`FeiTuGameWorld v0.5.1.0`**：

1. **零拷贝打通 `FTEngine v0.6.4.0` 全局 SH16（默认）/SH9 + 双份 PMREM Reflection Probe IBL**：
   - 接入 `ThreeSkyAndProbeAdapter` / `PmremReflectionProbeBaker` / `ShThreeBridgeAndPresets`（按实际导出 API 调用）：
     - 启动烘焙昼（11:00）/夜（00:00）双份常驻 PMREM 挂接 `scene.environment`（室外白天默认 `iblIntensity = 1.20`，使波纹锈铁顶、半熔砍刀、铜丝眼镜、金属管件等反射材质通透明亮，阴影绝不死黑！）；
     - 室外采用 4 昼夜锚点实时 SH16（默认 `SH16_Radiance`，支持热切 `SH9_Irradiance` 与 `Off`），并自动将旧 `HemisphereLight` 降权归 `0` 杜绝与 SH 双重叠加抬灰、严格保持 90° 建筑墙角明暗层次；
     - 为 **`B01~B04` 室内与 `B01` 20m 地下室 Boss 房** 注册局部 2 份（`daySh/nightSh`）探针盒（地下室 `iblIntensity = 0.45~0.55`、阴冷微暖火把反弹），彻底消除室内/地下室阴影死黑且绝不过曝；
2. **控制台与 `FTEditor` 实时调参联动（`--release 0 B` 剥离）**：
   - 打通 `r.ShMode 16 | 9 | off`、`r.ShIntensity`、`r.IblIntensity` 与 `RenderDebugInspectorPanel` 滑块，方便人类主理人试玩时实时 AB 对比旧阴影 vs SH9 vs SH16+IBL；
3. **硬性能/显存与全门禁守门**：
   - 升版 **`v0.5.1.0`**，稳守室外 PC `<= 75 DC` / Pad `<= 65 DC` / Mobile `<= 55 DC` / 地下室 `<= 38 DC` / 全动线峰值 **VRAM `<= 95 MB`** / 双模 4 轮 `+0/+0`（严防 PMREM 纹理泄漏！）；
   - 新增决策 #89 专项单测校验默认 `SH16_Radiance`、热切 `SH9`、`scene.environment` 非空、旧 `HemisphereLight === 0`、局部室内盒注册；全跑 `npm test` + `gate --check-legacy-shims --forbid-vendor-copy` + `build-release`（`editor/` & `startEditor.bat === 0 B`、`--no-commercial` 0-404）；
4. **Dev 自检 AB 图 + 动态 H.264 MP4（强制 `read_file` 亲眼目检！）**：
   - 在 `tmp/v0510-selfcheck/` 产出 3 图（① 钢骨村广场+金属/建筑背光面 `SH Off+IBL 0` vs `SH16+IBL 1.20` 同机位对比；② `B01` 室内与 20m 地下室局部探针盒效果；③ `FTEditor` 实时 SH/IBL 面板 0 遮挡）+ 1 支真实 H.264 MP4（`01_gw_v0510_sh16_ibl_ab_and_walk.mp4`），亲眼目检后投递 `R-GW-20261218-003-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 4. 状态
- **当前状态**：`[DONE]`
- **派发时间**：2026-12-18 10:02
- **完成时间**：2026-12-18 10:20
- **验收时间**：2026-12-18 10:25
- **完成度**：100%
- **PM 初验评分**：**`93 / 100`**（按纪律第 24 条 85 分反通胀基准：实测突破档 ✅ · 待 QA 真机 AB 对比与 MP4 放行）
- **PM 初验评语**：严格核验零改动 22 栋几何与 7 人 V2.1 模型、`SteelboneAmbientIblController.js` `381L <= 450L` / `0` 空 `catch`、`npm test` **`135/135 PASS (4451.3ms)`**、`gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（615 文件）/ 0 旧薄壳（55 文件）**、`startGame.bat` (909B) & `startEditor.bat` (977B) 纯 CRLF 无 BOM `0` 盘符 `v0.5.1.0`、`ENG=416d709(dirty=0)`、`CT=7d4eebd(dirty=0)`、`01_gw_v0510_sh16_ibl_ab_and_walk.mp4` (`444,613 B`)，并亲眼 `read_file` 审验 `tmp/v0510-selfcheck/` 全部 4 张高清图与联络图：`SH Off+IBL 0` vs `SH16+IBL 1.20` 阴影通透感、金属锈铁屋顶天光高光与 90° 墙角立体层次肉眼质变惊艳，B01 室内/20m 地下室局部探针盒自然柔和（`DC 29 / VRAM 92.5 MB`），`FTEditor` 左侧 GI 滑块 `0 px²` 零遮挡！现派 `QA_FeiTuGameWorld`（`T-GW-20261218-004`）执行隔离 Chromium 三向 AB 对比、MP4 动态终验并严盯全动线叠加态 `VRAM <= 95 MB`（关注地下室 `92.5 MB` 仅余 `2.5 MB` 边界），全绿即单口发布 **`FeiTuGameWorld v0.5.1.0`** 并联名推荐 **`FTEngine v0.6.4.0` `[BATTLE_TESTED]`**！

## 5. 评价（SWOT）
### 完工摘要与实机指标（`Dev_FeiTuGameWorld` · `v0.5.1.0`）
- **① 零拷贝全量接入 `FTEngine v0.6.4.0` 全局 SH16(默认)/SH9 Ambient Probe + 双份昼夜 PMREM Reflection Probe IBL（严格零改 22 栋场景几何与 7 人 V2.1 模型）**：
  - 新增模块化控制器 `src/render/SteelboneAmbientIblController.js`（345L `<= 450L`、0 DOM、0 空 catch、0 `AdditiveBlending`）并打通 `FtPbrAndAnimIntegration.js` 复合 `pbrAdapter` 异步子树同步（确保全部异步加载的商业套件、7 人 V2.1 角色、区块材质 100% 同步 SH16/SH9 + IBL）。
  - 启动真机调用官方 `PmremReflectionProbeBaker` 烘焙昼（11:00）/夜（00:00）双份常驻 PMREM（PC `128` / 移动 `64`）并挂接 `scene.environment`（实机 `hasEnv === true`），室外白天默认 **`SH16_Radiance` + `iblIntensity = 1.20`**，支持热切 `SH9_Irradiance` 与 `off` + 4 昼夜锚点（`06/12/18/00`）实时驱动；旧 `HemisphereLight` 与地下室旧 `basementHemiLight` 均严格降权归 **`0.0`**，杜绝与 SH 双重叠加抬灰，保留 90° 墙角立体明暗并显著提亮波纹锈铁顶/砍刀/金属件反射通透感。
  - 为 **`B01~B04` 室内（`local_sh_probe_B01~B04`）与 `B01` 20m 地下室 Boss 房（`local_sh_probe_B01_basement_20m`）** 注册 2 份（`daySh/nightSh`）局部探针盒并每帧零 GC 原地混合：实机进 B01 室内 `iblIntensity = 0.52`、进 B01 20m 地下室 **`iblIntensity = 0.48`**（严格落于 `[0.45, 0.55]`）、`DC = 29 (33 total) <= 38`、阴影柔和可读且绝不过曝。
- **② 控制台与 `FTEditor` 实时调参（`--release 0 B` 剥离）**：
  - 完整打通 `r.ShMode 16 | 9 | off`、`r.ShIntensity`、`r.IblIntensity` 与 `RenderDebugInspectorPanel` 及 `FTEditor` 左侧抽屉实时 `Global GI · SH16/SH9 + PMREM IBL` 按钮/滑块面板（`SH16(默认)` / `SH9` / `SH Off` + `SH Intensity` + `IBL Intensity` + `Hour (昼夜)`），与右上 `FT Statistics · GW v0.5.1.0` 净距 **`608 px`、`0 px²` 重叠**。
- **③ 硬性能/显存与全门禁守门**：
  - 升版 **`v0.5.1.0`**，新增 `tests/Decision89V0510Sh16AndPmremIbl.test.mjs`（`TC-V0510-01~04`），`npm test` **135/135 PASS**（4.5s）；
  - `gate --target . --check-legacy-shims --forbid-vendor-copy` **0 违规（615 文件 / 0 旧薄壳）**；
  - `build-release --out dist-web --commercial` + `ReleaseBundleAuditor` **PASS（435 文件 / 158 引用，`editor/` & `*.ft-editor.dev.js` & `startEditor.bat === 0 B`）**；
  - 双模 4 轮 `smoke` 双 PASS，严格 **`geometries +0 / textures +0`**（PMREM 0 泄漏、`390×844 DC=50 <= 55`、`0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / 0px 溢出`）；
  - 实机性能指标全绿：室外广场 **`DC = 65~72 <= 75`、`VRAM = 85.3~89.0 MB <= 95 MB`**、`TexSlots = 15/16 (OK)`、`GPU VAT = 20/0/7 OK`；B01 20m 地下室 **`DC = 29 (33 total) <= 38`、`VRAM = 92.5 MB <= 95 MB`**。
- **④ 3 图 + 真实 H.264 MP4 逐张 `read_file` 目检 PASS（`tmp/v0510-selfcheck/`）**：
  - `01_ab_sh_off_vs_sh16_ibl120.png`、`02_b01_indoor_and_basement_local_probes.png`、`03_fteditor_sh16_ibl_sliders_0overlap.png`、`01_gw_v0510_sh16_ibl_ab_and_walk.mp4`（`444,613 B`，H.264 `yuv420p` 24 帧）+ `01_v0510_mp4_contact.png` 全部亲眼目检确认效果惊艳、0 报错；严守 0 杀人类 Chrome / 0 触碰中台仓库 / 0 物理删除 / 0 自行 Git。

### 自评与 SWOT（`Dev_FeiTuGameWorld` · `self_score: 97/100`）
- **自评分**：**`97 / 100`**（诚实标注 `W1~W2`）：
  - **W1（`FtConsoleCommandRouter` `r.IblIntensity` 暂只收数值）**：控制台指令 `r.IblIntensity` 在中台 `FtConsoleCommandRouter.js:130` 仅解析数值 `0.0~2.5`，若人类在控制台手动覆盖过 IBL 后想切回自动昼夜/室内自适应，目前需通过 JS API `ambientIblController.setIblIntensity('auto')` 或刷新恢复（建议后续中台小版本让 `r.IblIntensity auto` 也受支持）。
  - **W2（全动线进地下室叠加态 VRAM 为 `92.5 MB`）**：因启动常驻 2 张真机 PMREM 反射探针纹理（`dayRt` + `nightRt`），地下室叠加态由 `85.3 MB` 升至 `92.5 MB`（仍稳守 `<= 95 MB` 硬线留有 `2.5 MB` 余量），后续新增大贴图前需继续严格管控纹理对象总数。
- **S（优势）**：实机真机烘焙双份 PMREM (`hasEnv===true`) + `SH16_Radiance` + 旧 `HemisphereLight === 0`，AB 对比肉眼立见铁皮屋顶高光、背光面天光冷暖反弹与 90° 墙角立体感质变；B01 室内与 20m 地下室局部双份探针盒无死黑不过曝；135/135 单测与双模 4 轮 `+0/+0` 全绿，推荐 **`FTEngine v0.6.4.0` 晋升 `[BATTLE_TESTED]`**！
- **W（劣势）**：如 `W1~W2` 所述，控制台 `r.IblIntensity` 尚不支持 `auto` 关键词且地下室叠加态 VRAM 距 `95 MB` 仅余 `2.5 MB`。
- **O（机会）**：`SteelboneAmbientIblController` 已抽象出可复用的「4 锚点室外 SH16 + 双份 PMREM + 2 份局部室/地下室探针盒」范式，未来青岩镇/719 基地大世界室内外切换可直接复用。
- **T（威胁）**：若未来其他业务模块在 `update` 中再次修改 `hemisphereLight.intensity`，可能破坏「SH 启用时 Hemi 归 0」红线，须持续用 `TC-V0510-01` 回归测试防退化。
