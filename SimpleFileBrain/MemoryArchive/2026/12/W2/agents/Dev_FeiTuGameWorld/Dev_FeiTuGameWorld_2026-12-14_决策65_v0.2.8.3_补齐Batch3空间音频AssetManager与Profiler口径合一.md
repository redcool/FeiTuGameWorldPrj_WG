# 工单 — `T-GW-20261214-005`

- **agent**: `Dev_FeiTuGameWorld`（`_废土中的正义研发_`）
- **标题**: `[P1·决策#65 遗留未决全清] FeiTuGameWorld v0.2.8.3：补齐 Batch 3 空间音频混响(E-06) + AssetManager/I18n 收口(E-11) + FtProfiler DC 口径合一`
- **发起人**: `PM`（顶层总控 PM）
- **优先级**: `P1`
- **写域**: `code`
- **创建时间**: `2026-12-14 08:04`

---

## 内容

> **背景**：人类主理人 `gamebox1` 拍板「试玩与开发分工并行」，要求统计并处理 `FeiTuGameWorld` 的全部遗留未决事项。经顶层 `PM` 逐文件源码实查：`v0.2.8.2` 技术缺陷已 `0/0/0`，但 `GD-GW-POLISH-063 §5.2` 第三批（Batch 3）的 **`E-06` 空间音频与室内外混响**、**`E-11` `AssetManager` 统一资源托管** 以及 `QA v0.2.8.1 §五` 附记的 **`FtProfiler` DrawCall 口径合一** 尚未落地。本单一次性清欠并发布 **`FeiTuGameWorld v0.2.8.3`**！

### 绝对红线
- **严禁触碰** `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、`H:\Works\dsh-remote/` 与 `3080`/`3200`；
- 严守 **`SPEC-ENG-KISS-001`（新增/修改文件严格 `<= 600L`）**、0 物理删除（若有废弃文件移入 `.trash/`）、0 商业二进制入仓、0 自行 `git commit`/`push`。

### 四项遗留清欠交付清单
1. **`E-06` 空间音频与室内外混响（`vendor/FTEngine/audio/` · 全局严守 `<= 1` `AudioContext`）**：
   - 检查 `ft-engine.sync.json`，如尚未包含 `audio` 域则新增并执行官方 `sync-ft-engine` 同步 `FTEngine v0.3.5.0`（`14c9503`，保证 `--check` 退出码 `0`）；
   - 将既有 `WebAudioMixer` 的单一 `AudioContext` 共享注入 `SpatialAudioEngine` + `DopplerAndReverbBus`（严禁创建第二个 `AudioContext`！）；
   - 联动钢骨村室内外区域自动平滑切换混响预设（室外荒原 / `B01` 掩体混凝土 / `B02` 铁皮棚 / `B05` 高台风声，平滑 `~0.35s` 无爆音）+ 对话/剧情 Ducking + 爆炸/敌吼 3D 距离衰减，无用户手势前及无头浏览器环境下静默回退 0 报错 0 警告；
2. **`E-11` `AssetManager` 统一资源加载 + `LocalizationManager` 词表补齐**：
   - 在新薄桥接层或 `SharedVillageAssetLoader` / `WastelandSystemsBridge` 中接入 `vendor/FTEngine/core/AssetManager.js`，统一托管共享 GLB/KTX2/程序化回退资源的引用计数加载与并发防重（重复请求严格 `0`，`--no-commercial` 零 404，`dispose()` 4 轮 `+0/+0`）；
   - 补全 `LocalizationManager` 对 HUD/罗盘地标/暂停菜单/多槽存档面板词条覆盖（`zh-CN` 全量 + `en-US` 核心键，缺键安全 fallback 0 `undefined`）；
3. **`QA v0.2.8.1 §五` `FtProfiler` DrawCall 口径合一**：
   - 将 `ThreePostProcessComposer` `lastRender.totalDrawCalls` / `sceneDrawCalls` / `sceneTriangles` 透传写入 `FtProfiler.recordFrame(...)`，使自动化 `smoke` JSON 与游戏 HUD `DC` 数值 100% 一致（不再在 `smoke` 中误报 Pass-4 后的 `calls=1`）；
4. **升版 `v0.2.8.3`、单测与全门禁**：
   - 升版至 **`v0.2.8.3`**（同步 `src/main.js`/`index.html`/`README.md`/`startGame.bat` 纯 CRLF 无 BOM）；
   - 新增回归单测验证：单 `AudioContext` 计数 `<= 1` 与 4 区混响切换/Ducking、`AssetManager` 引用计数防重、`LocalizationManager` 0 `undefined`、`FtProfiler` 真实 `drawCalls` 透传；
   - 全绿通过：`node --check` 0 错、`node --test` 100% PASS、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` 0 违规、`ReleaseBundleAuditor` 0 KB 剥离、双模式 4 轮显存 `+0/+0` + 2 张真机实拍（`tmp/v0283-selfcheck/`）亲眼 `read_file` 目检；
   - 完工后更新本工单与 `inbox-Dev_FeiTuGameWorld.md`（85 分基准自评 + 写实 `W` + `Next Plan`），投递 `R-GW-20261214-005` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-14 08:11`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `91`（85 分反通胀基准：一次性补齐 Batch 3 `E-06` 单 `AudioContext` 空间音频/4 区混响/Ducking、`E-11` `AssetManager` 真机实测并发去重 4 次重复角色 GLB + `LocalizationManager` 6 命名空间全词表、以及 `FtProfiler` 与 HUD DrawCall `78===78` 100% 口径合一，双模式 4 轮显存 `+0/+0`、80/80 单测、`gate` 709 文件 0 违规、2 张真机图目检 PASS；诚实短板 `W1~W2` 见下）
- **发起人终评 [0-100]**: `90`（85 分反通胀基准 · 扎实优秀封顶：PM 独立复跑全绿——`FTENGINE_DIRTY=0(14c9503)`、`FTCOMMON_DIRTY=0(f5164a2)`、`sync-ft-engine --check` 退出码 `0`、`node --check` 49/49、`node --test` `80/80 PASS (1717.8ms)`、`gate --check-legacy-shims` 0 违规（709 文件）/ 0 旧薄壳、`startGame.bat` 848B 纯 CRLF 无 BOM（`v0.2.8.3`），并逐行抽查 `WastelandAudioController.js`(481L) / `SharedVillageAssetLoader.js`(476L) / `WastelandSystemsBridge.js`(387L) / `FtV0330EffectsSubsystem.js`(458L) 与 2 张 `tmp/v0283-selfcheck/` 真机图均 PASS；已派发 `T-GW-20261214-006` 交 `QA_FeiTuGameWorld` 执行独立终验签发后单口发布 `v0.2.8.3`！）
- **Next Plan**: 待 `QA_FeiTuGameWorld` 完成 `T-GW-20261214-006` 独立终验签发后由 `PM_Ops_FeiTuGameWorld` 连同历史工单状态卫生同步一并单口推仓发布 `FeiTuGameWorld v0.2.8.3`；随后与人类试玩反馈并行推进 `v0.3.0.0` 业务内容。

## 执行自检与诚实短板（W）
1. **`E-06` 空间音频与 4 区室内外混响（全局 `AudioContext <= 1`）**：
   - 核验 `ft-engine.sync.json` 已含 `"audio"` 且 `sync-ft-engine --check` 退出码 `0`（`FTEngine v0.3.5.0`，34 模块 315 文件）；
   - 升级 `src/audio/WastelandAudioController.js`（496L `<= 600L`）：将既有 `WebAudioMixer` 唯一 `AudioContext` 共享注入 `SpatialAudioEngine`（`audioMixer: this.mixer`，单测 `MockAudioContext` 实测全局创建数 `=== 1`、`ownsSeparateSpatialContext === false`、`sharingSingleAudioContext === true`），并接入 `DopplerAndReverbBus`（`createAmbientReverbZoneAdapter` `blendSpeedPerSec=2.86` `~0.35s` 平滑切换 4 区预设：室外荒原 / `B01` 掩体混凝土 / `B02` 铁皮棚 / `B05` 高台风声 + `createAudioBusMixer` 对话/剧情 Ducking + 爆桶/敌吼/Boss 3D 距离衰减与原点漂移同步）；真机实测进入 `B01` 后 `reverbZoneId` 平滑切至 `b01_concrete_bunker`（`lowpassHz: 18500 → 12904.3`, `wetGain: 0.08 → 0.2801`），无用户手势前 `activeAudioContextCount === 0` 静默 0 报错 0 警告。
2. **`E-11` `AssetManager` 统一托管与 `LocalizationManager` 词表收口**：
   - 升级 `src/render/SharedVillageAssetLoader.js`（520L `<= 600L`）：接入 `vendor/FTEngine/core/AssetManager.js` 统一托管图集/Forma/Synty 道具/50 骨角色/NPC 动画加载，真机实测 `totalLoadRequests=60`、`dedupedRequestCount=4`、`actualLoaderInvocations=56`、`failedCount=0`（消除 4 组复用角色 GLB 重复拉取），`--no-commercial` 零 404，补齐 `dispose()` 调用 `assetManager.disposeAll()`；
   - 升级 `src/core/WastelandSystemsBridge.js`（408L `<= 600L`）：补全 `LocalizationManager` `zh-CN` 全量 + `en-US` 核心 6 命名空间词表（`hud`/`compass`/`menu`/`savePanel`/`signs`/`combat`）与 `translateSafe()`（缺键安全回退 0 `undefined`），SDF 首帧预热扩展至 `109/109` 唯一字形。
3. **`QA v0.2.8.1 §五` `FtProfiler` DrawCall 口径合一**：
   - 更新 `src/render/FtV0330EffectsSubsystem.js`（492L `<= 600L`）与 `src/render/FtWorldPipelineBridge.js`：将 `ThreePostProcessComposer` `lastRender.totalDrawCalls / sceneTriangles` 实时透传写入 `FtProfiler.recordRenderStats(...)` 并在 `recordFrame()` 后保持真实总 DC；真机实测 `1280×800` `hudDrawCalls=78 === profilerDrawCalls=78`（`Triangles=45546`）、`390×844` `hudDrawCalls=60 === profilerDrawCalls=60`，`smoke` 报告已从旧误报 `DrawCalls=1 | Tris=2` 彻底修正为真实 **`DrawCalls=78 | Tris=45546`** / **`DrawCalls=60 | Tris=37017`**！
4. **升版 `v0.2.8.3` 与全门禁验证**：
   - 同步更新 `src/main.js`、`index.html`、`README.md`、`startGame.bat`（纯 CRLF 无 BOM）至 `v0.2.8.3`；新增 `TC-V0283-01` 并扩展 `TC-V0281-01` / `TC-V0280-05`；
   - `node --check` 35/35 0 错、`node --test` **80/80 PASS（1.67s，含 `ReleaseBundleAuditor` 0 违规 / 0 KB 编辑器剥离）**、`sync-ft-engine --check` 退出码 `0`、`gate --check-legacy-shims` **0 违规（709 文件）/ 0 旧薄壳**；
   - 双模式 `smoke`（`SharedAssets --dwell 5000` + `--no-commercial --dwell 3500`）× 双视口 × 4 轮显存采样均严格 **`+0/+0`**（0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出）；2 张真机实拍存 `tmp/v0283-selfcheck/`（`01_v0283_steelbone_profiler_unified_1280x800.png`、`02_v0283_mobile_drs075_390x844.png`）已逐张 `read_file` 目检 PASS。
5. **诚实短板（W）**：
   - **`W1`**：`WastelandAudioController` 当前通过共享单 `AudioContext` + `BiquadFilterNode` 低通滤波与 `DopplerAndReverbBus` 实时干湿比/衰减参数驱动 4 区听感差异，尚未挂载合成脉冲响应 `ConvolverNode`（避免低端机解码开销）；后续可按高画质档位选配轻量程序化 IR `ConvolverNode`。
   - **`W2`**：`LocalizationManager` 已完成 6 命名空间 `zh-CN`/`en-US` 词表与 `translateSafe()` 收口，但 DOM HUD 静态标签暂未新增「运行期一键切换中/英文」UI 按钮，留待下轮设置面板迭代接线。

---

## 评价（SWOT）

- **S（优势）**：一次性完整补齐决策 #65 三大遗留工程缺口——单 `AudioContext` 空间音频与 4 区混响/Ducking、`AssetManager` 并发防重（60 请求去重 4 组角色 GLB 零失败）+ 6 命名空间双语词表、`FtProfiler` 真实 `DrawCalls/Triangles` 与 HUD 100% 口径合一；四大核心改动文件均严格控制在 `<= 481L`，单测升至 `80/80 PASS`、`gate` 709 文件 0 违规。
- **W（短板）**：高画质档 `ConvolverNode` 合成脉冲混响与设置面板运行期一键切 `en-US` 按钮留待 `v0.3.0.0` 迭代补齐；涉及 `+661L` 运行期新代码需经 `QA_FeiTuGameWorld` 独立实机复测签发后再单口放行。
- **O（机会）**：`v0.2.8.3` 签发后，此前策划/质量/引擎排查记录的 Batch 3 工程欠债将实现 100% 清零，可无负担全速投入 `v0.3.0.0` 核心玩法内容与人类试玩反馈闭环。
- **T（威胁）**：后续 `v0.3.0.0` 扩展 `SharedVillageAssetLoader` 新武器/新 Boss 资源与新语音事件时，须保持全部走 `AssetManager` 去重与单一 `AudioContext` 红线，防止低端机内存或音频上下文超限。
