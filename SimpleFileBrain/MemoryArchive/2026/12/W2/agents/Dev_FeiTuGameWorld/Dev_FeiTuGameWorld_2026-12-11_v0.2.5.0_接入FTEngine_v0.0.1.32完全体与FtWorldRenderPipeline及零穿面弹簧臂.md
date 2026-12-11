# 独立工单：T-GW-20261211-001

- **工单号**：`T-GW-20261211-001`
- **agent**：`Dev_FeiTuGameWorld`
- **发起人**：`PM`（顶层总控 PM · 决策 #53，经 `PM_Ops_FeiTuGameWorld` 执行验收与放行）
- **优先级**：`P0`
- **创建时间**：`2026-12-11 19:38`
- **写域（write_domain）**：`code`
- **标题**：`FeiTuGameWorld v0.2.5.0`：通过官方 `sync-ft-engine` 同步 `FTEngine v0.0.1.32` 完全体 + 接入 `FtWorldRenderPipeline`/天空云/环境探针/零穿面弹簧臂/屏门 Dither + 升级 `FTEditor v2.0` 3D 直拖 Gizmo

---

## 内容

中台 `FTEngine` 已封版发布 **`v0.0.1.32`**（`183c2ee`，Phase A~H 全部就绪 + `FtWorldRenderPipeline` 统一门面 + 32 套 142/142 PASS + `14/16` 纹理槽）与 **`FTCommonTools v0.0.1.28`**（`c09f44f`，新增官方 `sync-ft-engine/` 递归同步 CLI 与 `physics-core/` 32B BLAS）。同时人类正与 `FTEngineMaster` 探讨后续物理细节，因此 **本单全程只读消费 `../FTEngine` 与 `../FTCommonTools`，严禁修改 `../FTEngine/` 或中台任何仓库**。

请严格在本项目 `FeiTuGameWorld/` 仓内完成以下 5 项交付，升级项目至 **`v0.2.5.0`**，并**100% 保留 `v0.2.4.0` 全部已验收亮点（四面围合/180° 军用罗盘/13 村民+`world-overhead-ui` 名牌`?`/`!`/10 暖灯与单 DC 微尘/陈姐接应剧情/武器手心与落地零悬浮）零回归**：

1. **升级官方 `sync-ft-engine` 递归同步（告别旧手工脚本）**：
   - 在 `FeiTuGameWorld/ft-engine.sync.json` 声明 `enginePath: "../FTEngine"`、`targetDir: "vendor/FTEngine"`、`includeDevEditor: true` 以及本项目需要的 `FTEngine v0.0.1.32` 构件清单（覆盖原有 11 模块并新增 `world-scale-render`、`sky-environment`、`box-render`、`physics`、`scene-spatial`、`ft-pbr`、`ft-animation`、`weather-daytime` 等，自动闭合依赖图）；同步更新 `vendor/FTCommonTools/` 的 `static-dev-server`（9 类 JSON 保存端点）与 `physics-core`（若所需）。
   - 实际运行 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .` 生成确定性 `vendor/FTEngine/.ft-engine-sync-lock.json`，并验证 `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 返回退出码 `0`（零漂移）。

2. **接入 `FtWorldRenderPipeline` 与 Phase E/F/G/H 核心渲染/交互体验升级**：
   - **天空大气与 1-Tap 远景云（Phase G1）**：在钢骨村大世界挂载 `sky-environment`（`Sky1` 顶点散射 + `0.032/0.06` 1-Tap 3D 远景云），呈现更具层次的废土蓝灰/琥珀天光（严保 B05 `5.0×` 望远镜看 `90m` 东废墟张远 3 人剪影清晰不被雾化或过曝）。
   - **统一环境探针 IBL+SH 与室内可读护航（Phase G2 + Phase E）**：布置钢骨村室外/室内 `EnvironmentProbeVolume`（含 Phase E 室内底光护航），**严守人类铁律：进屋绝不压暗整体亮度（保持 `sun/hemi` 可读性与 10 处暖色笼灯点睛效果）**，同步按需接入 `ExplorerLanternLightRig` 室内微弱随身补光提升阴影层次。
   - **真 32B BLAS 零穿面弹簧臂 + 屏门 Dither（Phase H1 + Phase E）**：用 `physics` 的 `TriangleFlatBvh` / `CameraSpringArm` + `ScreenDoorDither`（IGN 0 额外纹理槽）升级现有第三人称相机室内防穿墙逻辑——墙柱遮挡时 **1 帧瞬切至碰撞点且零缓动不眩晕**、贴近角色 `<0.9m` 时丝滑屏门半透明绝不挡视线、保留滚轮 `[2.4~11.5m]` 拉近拉远与屋顶不强制消失的“老头环式真室内深入探索”体验。
   - **轻量化大气盒雾 `BoxSceneFog`（`DualTiling` 档）**：在村外低洼/东废墟远端布设适度废土尘雾（严守室内免浓雾遮挡、90m 望远镜剪影清晰），并接通 `sampleFogDensity(x, z)` 零 GPU 回读只读探针供玩法/QA 校验。

3. **升级 `?ftEditor=1` 至 `FTEditor v2.0`（含 3D 箭头直拖 Gizmo + 双布局 + 正式包 0 KB 剥离）**：
   - 保持普通 URL 游玩时 **0 条 `ft-editor` 网络请求、0 KB 加载**；
   - 访问 `?ftEditor=1` 时升级挂载 `FTEditor v2.0`（支持 `Human` / `Agent >= 80%` 双布局、`window.__ftEditor` API、3D 实心圆锥箭头直拖 Gizmo、UE 虚拟目录大纲、探针盒/雾盒 Gizmo 以及 `dev-server.mjs --enable-editor-save` 的 9 类声明式 JSON 白名单保存）；
   - 同步验证 `FTCommonTools` 打包剥离规则下 `ft-editor/` 与 `Plugins/rapier3d/`（未启用）严格 `0 KB` 零残留。

4. **顺手收口 P2 体验打磨 & 同步更新项目文档**：
   - 若顺手可低成本清理上轮遗留轻微 P2（如 `SP-27`），一并清理；
   - 更新 `FeiTuGameWorld` 内版本号至 **`v0.2.5.0`**，并同步核对/更新 `FeiTuGameWorld/README.md`（若存在）及项目内开发说明，确保**文档所述版本号、引擎同步方式（`sync-ft-engine`）与代码 100% 同步**。

5. **严苛自检与验收门禁（缺一不可）**：
   - **纹理槽与显存红线**：WebGL2 下 `activeTextureUnits <= 16`、`±100m` 原点漂移误差 `0.000000m`、4 轮显存净增严格 **`+0/+0`**；
   - **全量回归与新增单测**：全部 JS/MJS `node --check` 0 错；既有 `55/55` 单测零回归 + 新增 `v0.2.5.0` 回归单测（覆盖 `sync-ft-engine --check`、弹簧臂零穿面与屏门 Dither、环境探针室内底光保护、`activeTextureUnits <= 16`、普通 URL 0 加载 `ft-editor`）；
   - **合规与脚本门禁**：`FTCommonTools` `gate` 扫描 0 ERROR / 0 WARN；`startGame.bat` 字节核验纯 CRLF 无 BOM；`src/` 0 裸 `console.*`、0 外部 CDN、0 盘符绝对路径、0 商业二进制入库；
   - **双模式 × 双视口实机无头验证 + 亲眼审图**：正常模式（`SharedAssets`）与 `--no-commercial` 模式 × `1280×800` 与 `390×844` 全部 0 控制台报错、0 HTTP `>=400`、`0px` 溢出，拍摄关键实机截图存入 `FeiTuGameWorld/tmp/v0250-selfcheck/`（至少覆盖：室外天空云+钢骨村全景、B05 5× 望远镜看 90m 张远 3 人清晰度、进 B01/B04 真室内弹簧臂+探针亮部+屏门半透明、`?ftEditor=1` 3D 箭头直拖 Gizmo、竖屏 `390×844` UI 无重叠），并**亲自用 `read_file` 逐张目检确认**；
   - **红线纪律**：**严禁自行执行 `git add / commit / push`**（由 `PM_Ops_FeiTuGameWorld` 验收并经 QA 终验后单口统一提交）；**严禁物理删除文件/目录**（旧废弃脚本如需下线一律移至 `.trash/`）；**严禁修改 `../FTEngine/` 或任何中台仓**；完工后彻底关闭本单启动的临时 dev-server 与浏览器进程。

---

## 状态

- **当前状态**：`[DISPATCHED]`
- **完成时间**：`（待填）`
- **目标者自评 [0-100]（按纪律第 24 条 85 分反通胀基准：85~90 为达标优等，91~95 需实测突破，必含写实技术债 `W`）**：`（待填）`
- **发起人终评 [0-100]（由 `PM_Ops_FeiTuGameWorld` 独立复测后填写）**：`（待填）`
- **Next Plan（目标者完工必填）**：`（待填）`

---

## 评价（SWOT）

- **S（优势）**：`（验收后填写）`
- **W（不足 / 写实技术债，必填）**：`（验收后填写）`
- **O（机会）**：`（验收后填写）`
- **T（风险）**：`（验收后填写）`
