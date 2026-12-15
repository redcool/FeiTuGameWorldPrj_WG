# 工单：`T-GW-20261215-003` — 决策 #70 Phase M5：`FeiTuGameWorld v0.3.0.0` 彻底退役 `vendor/` 切三层零拷贝 + 实战磨练 `FTEngine v0.5.3.0` 全家桶

## 1. 基本信息
- **工单编号**：`T-GW-20261215-003`
- **目标 Agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（执行验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **写域锁定**：仅限 `FeiTuGameWorld/` 业务代码、工具脚本、测试与 `package.json`（**严禁修改 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/` 与 `FeiTuGameWorld/SimpleFileBrain/GameDesign/`（正由 `Designer` 并发写作）**；**严禁物理删除文件，退役 `vendor/` 一律软归档至 `FeiTuGameWorld/.trash/`**；**严禁自行 `git commit / push`**）
- **上位依据**：
  - `SimpleFileBrain/docsRules/大工程健壮度专项审计规范.md`（`SPEC-ENG-ROBUSTNESS-001` · **首顺位 `R1~R8` 一票否决红线**）
  - `SimpleFileBrain/EngineDev/architecture/FTEngine三层零拷贝架构与Unity组件化及去妥协演进总案.md`（`DESIGN-ENG-ARCH-3.0 v1.0` Phase M5）
  - 圆桌 `M-20261215-ARCH3` 定案条款 + 本项目前期自查 `FeiTuGameWorld/SimpleFileBrain/EngineDev/圆桌意见-FTEngine3.0总案-GW研发.md`
  - 中台已封版底座：`FTCommonTools v0.1.2.0`（`350c5e3`）+ `FTEngine v0.5.3.0`（`c1d752e`）
- **当前状态**：`[DISPATCHED]`
- **派发时间**：`2026-12-15 15:10`

---

## 2. 目标与核心交付清单（`FeiTuGameWorld v0.3.0.0` · 严守 `R1~R8` 健壮度红线）

### 2.1 彻底消灭拷贝债：退役 `vendor/FTEngine` & `vendor/FTCommonTools`，全面切换三层零拷贝（`R1`）
1. **零物理删除软归档**：将 `FeiTuGameWorld/vendor/FTEngine/` 与 `FeiTuGameWorld/vendor/FTCommonTools/` 完整移动至 `FeiTuGameWorld/.trash/2026-12-15_v0300_retired_vendor_copies/`（确保 `.gitignore` 忽略 `.trash/`；保留 `vendor/three` 离线底座不动）；
2. **双端真零拷贝直引（0 `node_modules` 拷贝）**：
   - 将全仓（含前期盘点的 `123` 处 `vendor/` 引用与第二入口 **`tools/anim-blend-editor.html`**）全部改为标准裸包名 **`@ft/engine/*`** 与 **`@ft/common/*`**；
   - 浏览器开发态：`dev-server.mjs` 升级复用 `FTCommonTools/static-dev-server` 的 `virtualMounts`（挂载 `/@ft-engine` → `../FTEngine`、/@ft-common → `../FTCommonTools`）与 `injectImportMap`（保留本地 `three` 映射，若兄弟仓缺失给出清晰中文报错）；`startGame.bat` 严守 UTF-8 无 BOM + 纯 **`CRLF`**；
   - Node 单测态：根目录新增/完善 `package.json`（`"type": "module"` + `"test"` 使用 `node --import ../FTCommonTools/static-dev-server/FtWorkspaceLoader.mjs --test ...`），严禁隐式拷贝进 `node_modules`；
   - 发布打包态：接入 `FTCommonTools` `WebBundlePackager` 单点闭包打包至 `dist-web/`，经 `ReleaseBundleAuditor` 实证 **0 未解析裸说明符 + `editor/ === 0 B` 物理剥离**；
   - 过跨仓防拷贝红灯门禁：`ComplianceGateScanner --forbid-vendor-copy`（`SourceCopyGuard`）严格 **`0 ERROR / 0 WARNING`**！

### 2.2 零妥协真上屏实战磨练 `FTEngine v0.5.3.0` 全家桶（`R2 / R4 / R6 / R8`）
1. **物理球体摄影机 v2.1 实战接管**：全面切至 `FTEngine v0.5.3.0` 的 Unity 组件化球体摄影机（`4.1` 实墙 vs `4.2` 细栏杆/Synty 小件屏门透明、门口 `Chatter Lock` 零抽搐、锁怪敌我双人同屏与 `<0.85m/>1.15m` 死区、机甲 `pivotHeight = 2.25m` 可配），彻底清除旧绕行垫片；
2. **`FT_PBR` 零妥协真上屏**：对钢骨村场景（含 25 件 Synty 套件、角色与机甲）统一经 `FtPbrMaterialAdapter.convertSceneToFtPbr` 接管（保活 `DoubleSide`+`gl_FrontFacing` / `SkinnedMesh` / `InstancedMesh` / `vertexColors`，严格守住 `forward <= 16` 纹理槽账本，严禁遇坑妥协退回裸 `MeshStandardMaterial`）；
3. **GPU `AnimTexture` 默认化**：主角、钢骨村 NPC（50 骨共享 `SharedBoneTexturePool`）与 71 骨机甲（`auto → float32` 防微颤）切换 `CharacterAnimationComponent` GPU `AnimTexture` 主轨；非蒙皮程序化刚体明确标注 `rigid_procedural` 免误报黄警；
4. **`FT Statistics` + UE 20 指令台 + `FTEditor` 非发布态默认常驻**：调用 `mountFtDevToolsDefault` 在本地试玩态默认以极简顶角胶囊常驻（全指标真采真报 0 `--` 空壳，直连 `cam.DebugSphere` / `r.PbrMode` / `stat rhi` / `stat anim` / `stat phys`），发布构建严格 `0 KB` 剥离；
5. **如实记录引擎实战问题（严禁隐藏或私改引擎！）**：若在真实钢骨村实战中暴露任何必须由中台 `FTEngine` 修复的根因缺陷，严禁妥协绕过，必须详实写入回执的「待上报中台引擎实战问题清单」供 `PM_Ops_FeiTuGameWorld` 转报中台！

### 2.3 自测与 5 张真机实拍图（存 `FeiTuGameWorld/tmp/v0300-selfcheck/`）
1. 全量 `npm test` 100% PASS + `ComplianceGateScanner --forbid-vendor-copy` 0 违规 + `ReleaseBundleAuditor`（`dist-web/` `editor/ === 0 B`）PASS + 双模式 4 轮切换 `+0/+0` 零泄漏 + `startGame.bat` 纯 CRLF；
2. 无头 Chromium 真机实拍 5 图（含 PC `1280×800` 村内 `FT_PBR`+`FT Statistics` `stat rhi`、`FTEditor` 展开调参、`stat anim` GPU VAT 读数、门口/栏杆 `cam.DebugSphere 1` 球体实测、竖屏 `390×844` 适配）并亲眼 `read_file` 目检无黑屏/无破面/无 `--` 空壳；
3. 版本号升至 **`v0.3.0.0`**。

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：（待填写）
- **交付回执与客观自测证据（含 `R1~R8` 逐项自检与待上报中台引擎实战问题）**：（待填写）
- **目标者自评 [0-100]**：（待填写）
- **下一步工作建议（Next Plan）**：（待填写）
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & `R1~R8` 核验 & 4 行 SWOT**：（待填写）
