# 圆桌评审意见（`M-20261215-ARCH3`）：轻魂动作大世界研发视角（`Dev_FeiTuGameWorld`）

- **工单编号**：`T-GW-20261215-001` · **日期**：`2026-12-15` · **基线版本**：`FeiTuGameWorld v0.2.10.0` × `FTEngine v0.4.3.0`（纯 `.md` 只读审计，0 源码改动）
- **总体表态**：**全力赞同 `DESIGN-ENG-ARCH-3.0 v1.0` 六大顶层定案、`CAMERA-002 v2.0` 球体组件化升级及 `PM-ARCH3 #1~#6` 全部防呆条款**。三层零拷贝终结 300+ 文件重复搬运、球体摄影机统一消解门洞抽搐、`FT_PBR` 与 GPU `AnimTexture` 真上屏均直中 GW 长期工程痛点。

---

## 一、零拷贝切仓与 `vendor/` 退役源码实查（带精确行号）

1. **全仓 `vendor/` 引用盘点（共 123 处，且根目录当前无 `package.json`）**：
   - `vendor/FTEngine/` 共 **90 处**（`src/` 54 处 + `tests/` 36 处）；`vendor/FTCommonTools/` 共 **33 处**（`src/` 19 处 + `tests/` 11 处 + `tools/` 3 处）；
   - 当前为纯零 npm ESM 仓（`hasPackageJson = false`），Phase M5 切换 `@ft/engine/*` & `@ft/common/*` 需新增极简无依赖 `package.json`（仅声明 `"type": "module"` 与本地子路径映射/Node Loader 钩子，**严禁复制进 `node_modules` 伪零拷贝**）。
2. **双 HTML `importmap` 与静态服务挂载清单**：
   - 除主入口 `index.html:9-16` 外，**切勿遗漏第二入口 `tools/anim-blend-editor.html:8-15`**（两者均需补 `"@ft/engine/": "/@ft-engine/"` 与 `"@ft/common/": "/@ft-common/"`）；
   - `tools/dev-server.mjs:80-115` 已按兄弟相对路径直连 `../FTCommonTools/unitypackage-fbx-glb-pipeline/StaticAssetMount.js` 与 `EditorSaveEndpoint.js`，在 `tools/dev-server.mjs:177-184` 同级增挂 `/@ft-engine/*` → `../FTEngine/` 与 `/@ft-common/*` → `../FTCommonTools/` 即可平滑对接，**`startGame.bat`（端口 5171 + 纯 CRLF 无 BOM）100% 零改动兼容**；
   - **退役与独立克隆兜底注意项**：Phase M5 将 `vendor/FTEngine/`、`vendor/FTCommonTools/`、`ft-engine.sync.json`、`tools/sync-*.mjs` 软归档至 `.trash/`（`vendor/three/` 与 `vendor/jsm/` 保留离线本地 r170 直至 Three 统一托管）；若用户独立克隆单仓缺失兄弟目录 `../FTEngine`，`dev-server.mjs` 启动时应打印清晰中文提示，独立分发则统一走 `WebBundlePackager --release` 产出的自包含 `dist-web/`（含 `editor/` 0 KB 剥离）。

---

## 二、`FT_PBR` 真上屏 + `FT Statistics` UE 指令 + `FTEditor` 默认常驻一线风险

1. **`convertSceneToFtPbr` 接入 GW（25 件 Synty 套件 + 71 骨机甲 + 6 件自建 GLB）的 4 大真机暗坑预判**：
   - **纹理槽位红线（现网 `forward = 15/16` 已逼近极限！）**：`FT_PBR` 叠入 `AnimTexture` + `SH16` + `ShadowMap` + `Weather` + `Detail` 极易突破 `16` 槽；必须强制 `ORM` 单贴图打包、`SH16` 走纯 Uniform（0 槽）、`IGN Dither` 0 槽且 `Detail` 合并 `RG+BA` 单槽，守死 `max(passTextureUnits) <= 16`。
   - **多重 `onBeforeCompile` 钩子冲突**：GW 当前在 `src/render/ThreeMultiClipBlendAdapter.js:61-132`（含 `MeshDepthMaterial` `#include <begin_vertex>` 单段求值 `L95-120`）、`src/render/CharacterSocketSystem.js:1-66`、`StandardMaterialDitherInjector` 与 `src/render/WastelandSceneRenderer.js:821-842`（Forma 磨损）上各有着色器注入；`FT_PBR` 必须**原生内置** `AnimTexture` 蒙皮 / GPU 挂点 / HitFlash / IGN Dither / 天气湿润开关，避免二次 `onBeforeCompile` 互相覆盖导致白模或黑影！
   - **材质标记与室内亮度底线**：必须 100% 保留 `SkinnedMesh`、`InstancedMesh`（含 `--no-commercial` `instanceColor` 批处理）、`vertexColors`（静态村民合批）、`DoubleSide`、`depthWrite=true`、`flipY=false` + `sRGB` 无双重伽马，并兼容 Albedo-only（Synty 套件）与全套 ORM/Normal（6 件自建 GLB）混排，严守 `B01~B05` 进屋不压暗（`sun=1.45 / hemi=0.88`）。
   - **71 骨机甲阴影与剔除**：机甲克隆后须保留 `frustumCulled=false` 与自阴影偏移校准，防近景机甲胸甲出现条纹自阴影（Shadow Acne）。
2. **`FT Statistics` 指令台最希望内置的 5 条 GW 高频调试指令**（补强总案 §6.1）：
   - `stat slots`（实时列出 `forward/water/box/post` 逐 Pass 纹理槽占用 `x/16`）；
   - `r.Weather <clear|rain|snow|dust>` 与 `r.InteriorFloor 0|1`（一键验 `FT_PBR` 湿润/积雪与室内亮度底线）；
   - `world.Tp <B01|B02|B03|B04|B05|highway|baihe>` + `world.OriginShift`（1 秒复现原点漂移与五区实拍）；
   - `anim.Inspect <id>`（查看单实体 GPU VAT vs CPU 回退原因、权重与挂点偏移）；
   - `asset.Slots`（打印 `assetSlotManifest.js` 中 `SYNTY_ACTIVE` 与 `CUSTOM_REPLACED` 热替换实时状态）。

---

## 三、GPU `AnimTexture` 默认化 + 球体摄影机 v2.0 动作线需求

1. **三类 GW 骨架 / 实体对 `CharacterAnimationComponent` 的接口需求**：
   - **50 骨人形（主角 14 剪辑 + 14 名钢骨村 NPC + 人形敌兵 + 3 名自建 NPC）**：主角与敌兵已跑通 GPU `BoneTexture`（`src/render/SyntyAssetCatalogLoader.js:16-32`），而 14 名村落 NPC 当前仍走 CPU `AnimationMixer`（`src/render/SharedVillageAssetLoader.js:475-481`）；Phase M4 切全员共享 GPU `AnimTexture` + 保留 `(boneInv * bindMatrix)^-1 * invScale` 去缩放补偿矩阵（保 `Socket_Hand_R [214,-28,0]` / 披风 / 婴儿襁褓 0 偏移），可大幅压降村落 CPU 与 DC。
   - **71 骨侦察机甲（`src/render/SharedVillageAssetLoader.js:521-567`）**：`BoneTexture` 必须支持**可变骨数（至少 `<= 128` 骨，严禁写死 50 骨）**，且支持 `GPU VAT ↔ CPU IK/Ragdoll` 无缝切换（如斜坡脚部 IK 或击毁布娃娃，切轨首帧从当前 VAT 姿态拷入 CPU 骨架防 1 帧 T-Pose 闪跳；WebGL2 缺 `RGBA16F` 自动降级 `RGBA32F` / CPU）。
   - **非蒙皮多件式 Forma 怪（`2001` 四足蜘蛛猎头 `formaLmgHunter` / 猎犬 / 蟑螂 / MK-4）**：无骨骼组件应标记为 `'rigid_procedural'` 而非在 `FT Statistics` 误报黄色“CPU 蒙皮回退告警”，待未来换装蒙皮 Boss GLB 时自动无缝升级 GPU VAT。
2. **球体摄影机 v2.0 盲区复核**：
   - 采纳 `PM-ARCH3 #3` 数值锁定（贴脸 `<0.85m / >1.15m` 滞回死区修复 v2.0 §五.4 `<0.7m` 笔误、细柱 `<=0.30m` + `isStructuralWall: true`、竖屏 `Y>=-0.55`、`interiorMaxDistanceMeters`、机甲 `<=11.5m`、`lockOnPitchPeekRad` 默认 `0`、11+1 遥测槽与 `TC-CAM-01~08`）后，**对 GW 零盲区**！
   - 仅补 1 处口径确认：`v2.0` §三写外骨骼 2 号枢轴 `3.35m`（该数值为 GW 机甲总高，实测胸肩枢轴为 **`2.25m`**，徒步 **`1.24m`**），请保持 `pivotHeight` 按载具预设可配，不写死 `3.35m` 避免相机盯机甲头顶。

---

## 四、对 `ARCH-3.0`、`CAMERA-002 v2.0` 与 `PM-ARCH3 #1~#6` 逐条表态与 4 行 SWOT

| 议题 / 条款 | 表态 | GW 一线补充意见 |
| :--- | :---: | :--- |
| **`DESIGN-ENG-ARCH-3.0 v1.0`** | ✅ 全力赞同 | 三层零拷贝 + Unity 组件装配/底层 SoA + 双物理包分路 + 去妥协真上屏方向完全正确 |
| **`DESIGN-ENG-WORLD-CAMERA-002 v2.0`** | ✅ 全力赞同 | 球体碰撞+4 目标统一管线极度优雅；请保持 `pivotHeight` 可配（GW 徒步 `1.24m`/机甲 `2.25m`） |
| **`PM-ARCH3 #1`（双端零拷贝 + M1~M4 不断链）** | ✅ 强烈赞同 | 务必同步覆盖 `tools/anim-blend-editor.html` 与 GW 新增零依赖 `package.json`（0 `node_modules` 拷贝） |
| **`PM-ARCH3 #2`（`AssetDev`+`FTEngineMaster` 协同）** | ✅ 赞同 | 零打扰 `ToolsDev`，分目录正交高效推进 |
| **`PM-ARCH3 #3`（v2.0 数值锁定堵 `<0.7m` 回退）** | ✅ 强烈赞同 | 锁定 `<0.85m/>1.15m` 滞回死区等全套昨晚圆桌基准，GW 零盲区 |
| **`PM-ARCH3 #4`（`FT_PBR` 三大真机雷区门禁）** | ✅ 强烈赞同 | 建议将“内置 `AnimTexture`/Socket/Dither 零二次 `onBeforeCompile` 冲突”与“室内亮度底线”并入 M3 首日门禁 |
| **`PM-ARCH3 #5`（双骨架 VAT 实证 + WebGL2 兜底）** | ✅ 强烈赞同 | 覆盖 50 骨 + 71 骨机甲，`rigid_procedural`（四足猎头 Forma）免误报黄色 CPU 警告 |
| **`PM-ARCH3 #6`（与决策 #68 6 件自建 GLB 衔接）** | ✅ 赞同 | GW 已落盘 `assetSlotManifest.js`，可随时单行热切并联动 M3 `FT_PBR` 实拍验收 |

- **S（优势）**：GW 已有 `assetSlotManifest.js`、14 剪辑 GPU `BoneTexture` 与 `StaticAssetMount` 相对挂载先验，是验证 M1~M5 的最佳试验田。
- **W（不足）**：GW 现网 `forward` 纹理槽 `15/16` 余量极薄且缺 `package.json`，切 M3 `FT_PBR` 与 M5 零拷贝时需同步做槽位压减与 123 处导入批量迁移。
- **O（机会）**：M4 将 14 名村落 NPC 切入 GPU `AnimTexture` + M5 退役 330+ `vendor/` 文件后，GW 运行性能与同步维护效率将双双跃升。
- **T（风险）**：若 `FT_PBR` 与 `AnimTexture` / `Socket` / `Dither` 仍依赖叠加式 `onBeforeCompile` 而非内置宏组合，易在 Three.js r170 深度通道或 InstancedMesh 上触发着色器编译失败。
