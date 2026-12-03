# 《废土中的正义》OpenGame + Three.js（WebGPU 演进）工程规范

本项目是《废土中的正义》**第三人称轻魂类动作大世界**的开源跨端 WebGPU / Three.js 新主线（远程 `https://github.com/redcool/FeiTuGameWorldPrj_WG.git`，主分支 `main`），与 Unity 标杆版（`D:\Works\FeiTuGameWorld`，远程 `FeiTuGameWorldPrj.git`，标签 `v0.0.6.0-unity`）共享同一份策划 CSV 数值表、世界观与 4 区块切片设计。

## 目录与边界

- `content/data/`：策划 Excel UTF-8 BOM CSV 真源（`EnemyCombatTable.csv`、`ScavengeLootTable.csv`），通过 `node tools/build-data.mjs` 编译至 `src/data/generated/`。
- `vendor/FTCommonTools/`：通过 `node tools/sync-common-tools.mjs` 从 `H:\aiworks\openGamePrj\FTCommonTools` 单向同步的运行期通用模块（含 `world-streaming`、`anim-texture`、`csv-binary-table`、`audio-mixer`、`input-actions`、`floating-joystick`、`responsive-viewport`、`structured-logger`）。
- `vendor/three/` 与 `vendor/jsm/`：本地化 Three.js r170（零 CDN，离线可跑）。
- `src/`：按职责拆分为 `core/`（主编排器与状态）、`data/`（数据读取）、`sim/`（纯逻辑轻魂 3C、敌人 AI、死亡策略与大世界模拟，无 DOM 依赖便于 Node 单测）、`render/`（Three.js 3D 渲染、区块布景、受击火花与微震相机）、`audio/`（`WebAudioMixer` 封装）、`ui/`（Apocalypse 风格 DOM HUD 与死亡弹窗）。
- `assets/models/synty/`：本地导出的 Synty 商业 GLB（已 `.gitignore`，严禁入库；缺失时自动回退程序化废土低模且零报错）。
- `H:\ai_works\SimpleFileBrain`：跨项目人机文件记忆中枢（人类写 `*.txt`，Agent 写 `*.md`）。

## 工程纪律

1. 标识符见名知意，严禁无意义简写；关键设计约束用中文注释说明“为什么”。
2. 严禁物理删除文件，所有删除一律移入 `.trash/`。
3. 每次迭代必须通过 `node --test tests/*.test.mjs` 单元测试与浏览器实机 0 报错验收。
