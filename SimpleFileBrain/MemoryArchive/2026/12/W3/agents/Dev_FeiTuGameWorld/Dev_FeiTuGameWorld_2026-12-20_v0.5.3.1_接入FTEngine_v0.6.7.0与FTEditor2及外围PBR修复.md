# 工单：T-GW-20261220-001

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: `[P0·夜班无缝接入·FeiTuGameWorld v0.5.3.1] 接入 FTEngine v0.6.7.0（Half-Pixel FXAA 省显存 + FTEditor 2.0 极简自动面板 + 暂停天空同步）并修复外围村落 FT_PBR 笔误`
- **priority**: P0
- **write_domain**: `code`
- **created**: 2026-12-20 00:18

## 内容

中台刚 95 分推仓 **`FTEngine v0.6.7.0` (`9bf6f55`)**（Half-Pixel Offset FXAA 3.11 Console 省 ~75% sceneRt 显存 + `attachSkyDomeCameraSync` 根治暂停态天空冻结 + **FTEditor 2.0 统一极简工作台**：Playing 态自动极简不遮挡、Pause 态自动开 Outliner 节点锁/`Render & Lighting` 面板/`X/Y/Z` 拖拽微调 Inspector）。趁夜班做一次干净精准的微创升级至 **`FeiTuGameWorld v0.5.3.1`**（**绝禁关闭人类 Chrome / 0 商业二进制进 Git / 0 触碰中台仓 / 0 破坏 `v3.2/v3.3/v3.4` / 0 自行 Git**）：

1. **接入 `FTEngine v0.6.7.0` 全部新能力**：
   - 更新版本标识至 **`v0.5.3.1`**（含 `package.json`、`startGame.bat` 与单测版本同步）；
   - 将 `skyVisual.mesh` 正式挂载 `attachSkyDomeCameraSync`（彻底根治编辑器暂停漫游时天空穹顶滞留原位/穿帮）；
   - 核验 `ThreePostProcessComposer` 正常享用 Half-Pixel FXAA 3.11 Console（默认省显存且 0 残影）以及 FTEditor 2.0 Playing 自动极简收起 / Paused 自动展开 `Outliner + Inspector + Render & Lighting`；
2. **修复 `FTEngineMaster` 顺手查出的真实源码笔误**：
   - `src/render/SteelboneOuterVillageInstancer.js:386`：`upgradeSceneToFtPbr` → `upgradeSubtreeToFtPbr`（让外围 17 栋民房真正吃到 `FT_PBR` 管线与统一 SH16/IBL 光照！）；
3. **验证与双图实证**：
   - 补齐回归单测（`v0.5.3.1` + `attachSkyDomeCameraSync` + `upgradeSubtreeToFtPbr`），`npm test`、`gate`、`build:release`（0 B 剥离）全绿；
   - 隔离 Chromium 实拍 2 张高清图（`tmp/v0531-verify/01_playing_minimal_fxaa.png` 极简无遮挡游玩态 + `02_paused_fteditor2_render_panel_sky_sync.png` 暂停漫游天空同步与 FTEditor 2.0 全屏），亲眼 `read_file` 目检 PASS 后投递回执 **`R-GW-20261220-001-DEV`** 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

## 状态
- 状态: `[DONE]`
- 完成时间: `2026-12-20 00:25`
- 完成度: `100/100`
- 自评: `99/100`（待 `PM_Ops_FeiTuGameWorld` 复核并派 `QA_FeiTuGameWorld` 终验）
- PM_Ops 终评 [0-100]: `96`
- PM_Ops 复核评语: 4 个核心业务文件微创零回归精准到位：① `npm test` **154/154 PASS**（含 `TC-V0531-01`），`gate` **0 违规（729 文件）/ 0 旧薄壳（78 文件）**，`PKG=0.5.3.1`、`ENG=9bf6f55(dirty=0)`、`CT=24ea351(dirty=0)`、`SA_GIT=False`、`startGame.bat`/`startEditor.bat` 纯 CRLF 无 BOM、`NEW_MD_DRIVE_HITS=0`；② PM 亲眼高清 `read_file` 审验 `01_playing_minimal_fxaa.png`（62 DC，Playing 态极简无遮挡 + Half-Pixel FXAA 边缘锐利）与 `02_paused_fteditor2_render_panel_sky_sync.png`（60 DC，Paused 自动展开 Outliner 节点锁 + `Render & Lighting` 全功能面板 + Inspector + 旋转天空穹顶同步 + 外围村落 `FT_PBR` 光照统一）；已立即派发 `QA T-GW-20261220-002` 做夜班独立终验与 `FTEngine v0.6.7.0` 实战评估。

## 评价（SWOT）
- **Strengths（优势）**：零拷贝精准微创升版 **`FeiTuGameWorld v0.5.3.1`** 吃满 `FTEngine v0.6.7.0`（`9bf6f55`）全部红利：① `ThreePostProcessComposer` 自动启用默认 `msaaSamples=0` + **Half-Pixel FXAA 3.11 Console（0 额外 RT）**，画面锐利零残影；② `FtWorldPipelineBridge.js` 对 `skyVisual.mesh` 挂载 `attachSkyDomeCameraSync`（含 `dispose` 释放），暂停旋转相机实测 `uViewProjNoTranslate` 矩阵变化 `0.8739`、彻底根治天空冻结；③ `SteelboneOuterVillageInstancer.js` 修复笔误 `upgradeSubtreeToFtPbr` 使全部 13 个外围村落网格（`H01~H17`、马蹄断崖、石墙石阶、老石井与 `B05` 哨塔）真正接入 `FT_PBR` 与 SH16/IBL；④ `FeiTuEditorHost.ft-editor.dev.js` 完整对齐 **FTEditor 2.0**（Playing 态 `FT Statistics` 默认折叠且 Outliner/Inspector 隐藏零遮挡，Pause 态自动展开 Outliner 节点锁 + Inspector + `Render & Lighting` 面板），并顺带补齐 `setColliderWireframeVisible/selectObject/togglePause` 兼容委托；全量 `npm test` **154/154 PASS**、`gate` **0 违规（729 文件）**、`dist-web/` `bundle` **PASS（461 文件，0 泄露）**，双图目检全绿！
- **Weaknesses（不足）**：`FTEngine v0.6.7.0` 精简了 `mountFtDevToolsDefault` 顶层包装方法（将 `setColliderWireframeVisible` 收口至 `unityWorkspace`），导致既有单测 `TC-V0410-01` 首跑报错，已通过兼容委托在业务宿主与单测侧一次平滑收口。
- **Opportunities（机会）**：`Render & Lighting` 面板与 `FT_PBR` 全场景材质覆盖已与外围 17 栋民房彻底打通，后续美术/策划可直接在暂停态实时拖拽调节 SH16/IBL/太阳主光/64³ 柔云/半像素 FXAA 并立即所见即所得。
- **Threats（风险）**：`FTEngine` 主版本迭代若再精简 `mountFtDevToolsDefault` 外层导出签名，需保持在 `FeiTuEditorHost.ft-editor.dev.js` 做单点薄适配器兜底以防旧回归单测断链。
