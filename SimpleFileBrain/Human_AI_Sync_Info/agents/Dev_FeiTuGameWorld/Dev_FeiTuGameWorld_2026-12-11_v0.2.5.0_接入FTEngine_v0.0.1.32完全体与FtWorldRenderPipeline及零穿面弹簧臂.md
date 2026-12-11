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

- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-11 19:53`
- **目标者自评 [0-100]（按纪律第 24 条 85 分反通胀基准：85~90 为达标优等，91~95 需实测突破，必含写实技术债 `W`）**：`89 / 100`
  - **自评依据**：5 项交付全量真落地并通过实机自检（官方 `sync-ft-engine` 21 模块 168 文件 + `--check` 0 漂移；`FtWorldPipelineBridge` 真 WebGL2 `GLSL3` `Sky1`+1-Tap `[0.032,0.06]` 3D 远景云、6 组 `EnvironmentProbeVolume` 含 Phase E 室内亮度底线 + `ExplorerLanternLightRig` 柔光且严守 `sun=1.45/hemi=0.88` 不压暗、6 组 540 三角形 32B BLAS 零穿面弹簧臂 + 实拍可见 IGN 0 纹理槽屏门 Dither、`DualTiling` 东北尘雾盒与 `<0.01ms` `sampleFogDensity`；`FTEditor v2.0` 双布局 `Agent=95.8% >= 80%` + 3D 实心圆锥箭头直拖 Gizmo + UE 零 Transform 虚拟目录 + 9 类 JSON 保存端点；顺手清零 `SP-27`；`61/61` 单测 PASS、`gate` 0 违规/305 文件、双模式×双视口 4 轮显存 `+0/+0` 冒烟全绿、6 张实机截图存 `tmp/v0250-selfcheck/` 逐张 `read_file` 复核过关）。按 85 分基准稳健自评 89 分，留足写实技术债扣分空间。
- **发起人终评 [0-100]（由 `PM_Ops_FeiTuGameWorld` 独立复测后填写）**：`89 / 100`（按纪律第 24 条 85 分反通胀基准：达标优等，初验 PASS 待 QA 独立终验！PM 已独立复跑 `sync-ft-engine --check` 0 漂移、`FTENGINE_DIRTY=0`、`node --check` 43/43、`node --test` `61/61 PASS (513.1ms)`、`gate` `0 违规 (305 文件)`、`startGame.bat` 848B 纯 CRLF、`README.md` 文档与代码 100% 同步，全量目检 6 张实拍图确认过程天空 1-Tap 远景云质感惊艳、B05 `5.0×` 90m 清晰无雾化、室内亮度恒定+IGN 屏门 Dither 实拍清晰、`FTEditor v2.0` 3D 实心圆锥箭头 Gizmo 与 `VOLUME_PROBE (6)` 完整可用；认可写实技术债 `W1~W3` 归档下轮跟进！）
- **Next Plan（目标者完工必填）**：配合 `PM_Ops_FeiTuGameWorld` 验收与 `QA_FeiTuGameWorld` 独立复测后由单口统一提推 `FeiTuGameWorld v0.2.5.0`；后续迭代（`v0.2.6.0`）规划将 `EnvironmentProbeVolume` PMREM 反射贴图轻量接入金属道具/机甲高光、接通 `weather-daytime` 动态时辰锚点联动天空与 1-Tap 云，并推进 B02 车床武器强化与白河断桥多阶段 Boss 玩法深化。

---

## 评价（SWOT）

- **S（优势）**：彻底告别手工拷贝脚本，全面切入官方 `sync-ft-engine` 确定性 SHA-256 锁门禁；`FtWorldPipelineBridge` 正交封装过程天空+1-Tap 3D 远景云、6 探针、32B BLAS 零穿面弹簧臂、IGN 屏门 Dither 与 `DualTiling` 尘雾盒，全程 `activeTextureUnits=14 <= 16`、`±100m` 三连原点漂移 `0.000000m`、4 轮双模式显存 `+0/+0`，且 100% 保持 `v0.2.4.0` 全部亮点与 `55/55` 既有单测零回归。
- **W（不足 / 写实技术债，必填）**：
  1. `W1`：`EnvironmentProbeVolume` 当前通过 CPU 预评估 IBL/SH 环境底光保护 + `ExplorerLanternLightRig` 柔光点源增强室内层次，尚未将 PMREM 立方体贴图写入 `scene.environment` 驱动 Synty 图集金属度镜面反射（本轮为稳守 `<=16` 纹理槽与防旧材质金属过暗未贸然开启，列为下轮优化债）；
  2. `W2`：受只读消费 `../FTEngine` 红线约束，`FTEditor` 顶栏品牌文字仍沿用上游 `FtEditorWorkbench.js` 内置的 `FTEditor v0.0.1.14` 字符，且双布局切换按钮以宿主注入方式挂在顶栏右侧（待上游 `FtEditorWorkbench` 原生收敛 v2.0 壳后可移除宿主注入胶水）；
  3. `W3`：`BoxSceneFog` 视觉网格采用轻量单 Pass `DualTiling` 体积盒着色器（1 DC、0 额外深度 RT），未启用依赖 `uDepthTex` 的半分辨率深度软边 Raymarch，以保底手机/SwiftShader 帧率与显存预算。
- **O（机会）**：官方 `sync-ft-engine` + `FtWorldRenderPipeline` 已打通全栈通道，后续可低成本接入 `weather-daytime` 动态昼夜与 `terrain-system` 村外荒野地表/水体升级。
- **T（风险）**：`vendor/FTEngine/` 扩充至 21 模块 168 文件后，需在发包构建链持续守住 `ReleaseBundleAuditor` 门禁，确保 `ft-editor/` 与未启用的 `Plugins/rapier3d/` 始终 0 KB 剥离。
