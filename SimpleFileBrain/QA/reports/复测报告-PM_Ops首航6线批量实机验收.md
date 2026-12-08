# 独立批量实机复测与合规终验报告 — `PM_Ops` 首航 6 线多部门并发交付

- **关联工单**：`T-20261206-038`（独立工单：`SimpleFileBrain/Human_AI_Sync_Info/agents/QA/QA_2026-12-06_PM_Ops首航6线批量独立实机复测与合规终验.md`）
- **复测日期**：2026-12-06
- **复测执行**：`QA`（测试与发行高手 · 独立第三方，全程零改源码、零物理删除、零 Git 提交、0 残留后台进程）
- **验收接收方**：`PM_Ops`（执行 PM）
- **总判定**：**6 / 6 全部 PASS ✅（准予 `PM_Ops` 单口统一 Git 提交推送并执行日归档与优雅停机）**

---

## 一、6 条并发主线独立复测总览

| 序号 | 主线 / 项目 | 对应工单 | 核心独立复测实测数据 | 判定 |
| --- | --- | --- | --- | --- |
| 1 | `FeiTuGameWorld v0.1.2.1` | `T-20261206-036` | 单测 `23/23`、`gate` `0 违规/87 文件`；双模式×双视口全绿（0 报错 / 0 溢出 / 显存 `+0/+0`）；`B01` 红旗底座落地、性能行 0 截断、`InstancedMesh` 合批降 DC `21%~41%`；`startGame.bat`(5171) 达标 | **PASS ✅** |
| 2 | `FeiTuGamePrj_rpg v0.1.1.0` | `T-20261206-035` | 单测 `20/20`（0 伤策略无回归）、`gate` `0 违规/149 文件`；双模式×双视口全绿（0 报错 / 0 溢出 / `Blur=true` / 显存 `+0/+0`）；`0.65×` 钢骨村大地图与东风-07 四套低饱和涂装（0 `06_B` 霓虹）实机通过；`startGame.bat`(5172) 达标 | **PASS ✅** |
| 3 | `FeiTuTeamPrj v0.0.3.9` | `T-20261205-003` | 单测 `24/24`、`gate` `0 违规/138 文件`；`--no-commercial` 双视口全绿（0 报错 / 0 溢出 / `Blur=true` / 显存 `+0/+0`），`390×844` `mode: 'expand'` 画布零拉伸（`aspectRatioDelta=0.0003`）；`bundle` 自动下钻 PASS（90 文件）且 `tmp/` 0 追踪；`startGame.bat`(5173) 达标 | **PASS ✅** |
| 4 | `FeiTuFortress` | `T-20261206-037` | 单测 `18/18`、`gate` `0 违规/112 文件`；`--no-commercial` 双视口全绿（0 报错 / 0 溢出 / `Blur=true` / 显存 `+0/+0`）；`dev-server.mjs` `/shared-assets/*` 零拷贝挂载与前传时代 0 越界；旧 Synty 脚本位于 `.trash/`；`startGame.bat`(5174) 达标 | **PASS ✅** |
| 5 | `FTEngine/box-render/` | `T-20261205-006` | `BoxRender.test.mjs` `4/4 PASS（84.4ms）`；无头 WebGL2 实测 `examples/box-render-demo.html` 5/5 HTTP 200、0 报错、改良 5-tap 与 `dFdx/dFdy` 切换无错、3D 局部辐射盒与步入盒内 `BackSide` 保活均目检通过 | **PASS ✅** |
| 6 | `AssetDev` Forma 离线产线 | `T-20261205-010` | `Forma/` 与 `FTCommonTools/` Git 干净；运行期 GPL-3.0 依赖 = `0`；`SharedAssets/.git=False`；`catalog.json` 共 144 条目含 6 件 Forma 全部 `forma.exe lint = 0 findings`；3 件正典标志物 `.glb` + 4 视图 `.preview.png` 目检通过 | **PASS ✅** |

---

## 二、逐项独立复测与实机采样明细

### 1. 全工作区合规门禁（`ComplianceGateScanner`）
- 执行 `node FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --workspace .`：**5 / 5 PASS（0 ERROR / 0 WARN）**
  - `FeiTuGameWorld`：0 违规（87 文件）
  - `FeiTuGamePrj_rpg`：0 违规（149 文件）
  - `FeiTuTeamPrj`：0 违规（138 文件）
  - `FeiTuFortress`：0 违规（112 文件）
  - `FeiTuCart`：0 违规（150 文件）

### 2. `qa-automation-toolkit` 4 款游戏双视口无头冒烟与 2 轮显存采样

| 游戏 | 模式 | 单测 / 语法 | 1280×800 WebGL2 | 390×844 竖屏 | 报错 / HTTP>=400 / 溢出 | 2 轮显存净增 |
| --- | --- | --- | --- | --- | --- | --- |
| `FeiTuGameWorld` | `--no-commercial` | `23/23` (check 26) | FPS `59.9`, DC `119`, Tris `5872`, geo `230`, tex `5`, Blur=`true` | FPS `60`, DC `113`, Tris `5400`, geo `228`, tex `5`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |
| `FeiTuGameWorld` | 正常 `SharedAssets` | `23/23` (check 26) | FPS `60`, DC `159`, Tris `67409`, geo `417`, tex `8`, Blur=`true` | FPS `60`, DC `154`, Tris `67265`, geo `404`, tex `8`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |
| `FeiTuGamePrj_rpg` | `--no-commercial` | `20/20` (check 25) | FPS `59.9`, DC `28`, Tris `504`, geo `55`, tex `1`, Blur=`true` | FPS `59.9`, DC `21`, Tris `420`, geo `50`, tex `1`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |
| `FeiTuGamePrj_rpg` | 正常 `SharedAssets` | `20/20` (check 25) | FPS `59.9`, DC `37`, Tris `4261`, geo `63`, tex `2`, Blur=`true` | FPS `59.9`, DC `24`, Tris `1168`, geo `62`, tex `2`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |
| `FeiTuTeamPrj` | `--no-commercial` | `24/24` (check 32) | FPS `60`, DC `34`, Tris `4928`, geo `28`, tex `16`, Blur=`true` | FPS `60`, DC `34`, Tris `4928`, geo `28`, tex `16`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |
| `FeiTuFortress` | `--no-commercial` | `18/18` (check 39) | FPS `60`, DC `43`, Tris `9680`, geo `45`, tex `10`, Blur=`true` | FPS `60`, DC `60`, Tris `11634`, geo `51`, tex `12`, Blur=`true` | `0 / 0 / 0px` | `geo +0 / tex +0` |

### 3. 专项实机 E2E、目视审图与静态核查
- **`FeiTuGameWorld v0.1.2.1`（`036`）**：
  - 正常 `SharedAssets` 模式实机截屏审图确认：`B01` 左侧 719 深红窄旗配齐黑色旗杆与方形基座稳固落地（0 悬空）；
  - 右上性能行实测 `坐标(50,50) · 9块 · 漂移0 · DC 59 · Shared(3F/19S)`，`scrollWidth(304) === clientWidth(304)`，**0 省略号截断**；
  - `InstancedMesh` 合批收益显著：出生镜头 DC `59`（原 `69`），B05 二层俯瞰 DC `139`（原 `166`），全村跑图采样正常模式 DC `159/154`（原 `201/197`，降幅 `21%`）、`--no-commercial` DC `119/113`（原 `196/192`，降幅 `39%~41%`），建筑与箱体零错位。
- **`FeiTuGamePrj_rpg v0.1.1.0`（`035`）**：
  - 正常 `SharedAssets` 模式实机截屏审图确认：M1 `钢骨村 · 0.65× 紧凑箱庭探索` 地图加载流畅，顶部显示 `SharedAssets 零拷贝`，篝火/719 红旗/报废车体正常渲染无粉红材质；
  - 点击 `机甲与四槽换装` 弹窗确认 `Synty Mech Pack LOD1 已直读 · 去霓虹规范`，4 套低饱和涂装白名单（`dongfeng_719` / `osen_salvage` / `moss_heavy` / `dark_steel`）切换 0 报错且 0 处 `06_B` 霓虹图集；全 20 组单测含明雷切战、撤退 3s 保护及既有 0 伤策略均全绿无回归。
- **`FeiTuTeamPrj v0.0.3.9`（`003`）**：
  - `390×844` 竖屏实机实测 Canvas CSS `390×844`、Buffer `682×1477`（`aspectRatioDelta = 0.0003`），**彻底消除竖屏拉伸**，截屏审图开局卡片与字体清晰；
  - `run-qa-toolkit.mjs bundle --target FeiTuTeamPrj/tmp/shell-build-v0.0.3.9 --platform tauri` 自动检测到 `shell-build-report.json` 下钻至 `dist-web/` 并返回 **PASS（90 文件，校验引用 2 处）**；`git -C FeiTuTeamPrj ls-files tmp/` = `0`。
- **`FeiTuFortress`（`037`）**：
  - 核查 `tools/dev-server.mjs` 已对接 `FTCommonTools/unitypackage-fbx-glb-pipeline/StaticAssetMount.js`（默认端口 `5174`、零拷贝 `/shared-assets/*`、`/__asset-availability.json` 与 `--no-commercial` 回退）；
  - 静态扫描 `src/` 与 `data/` 确认第 50 年前传时代无越界引用，旧 Synty 转换脚本位于 `FeiTuFortress/.trash/retired-synty-scripts-T-20261204-005/`（零物理删除）。
- **4 款游戏 `startGame.bat` 抽检**：
  - `FeiTuGameWorld` (`5171`)、`FeiTuGamePrj_rpg` (`5172`)、`FeiTuTeamPrj` (`5173`)、`FeiTuFortress` (`5174`) 均已配置 `chcp 65001 >nul`、`cd /d "%~dp0"`、Node 检测、`node tools/dev-server.mjs --port %FT_PORT% --open` 统一启动契约。
- **`FTEngine/box-render/`（`006`）**：
  - `node --test FTEngine/box-render/BoxRender.test.mjs`：**4 / 4 PASS（84.4ms）**；
  - 无头 Chrome（WebGL2）实测 `examples/box-render-demo.html`：**5 / 5 HTTP 200、0 报错、0 异常**；默认态 3D 局部辐射盒绿色体积光清晰，切入法线调试视图并交替点击 `Improved 5-tap` / `Basic dFdx/dFdy` 均无报错（5-tap 球体与方块轮廓零 2×2 块化黑边），点击步入盒内切换至 `光照盒内部 (BackSide 保活)` 且盒内光照未熄灭。
- **`AssetDev` Forma 离线产线（`010`）**：
  - `git -C Forma status -sb` 与 `git -C FTCommonTools status -sb` 均干净；扫描全部游戏/引擎源码运行期 GPL-3.0 导入为 `0`（仅 `ComplianceGateScanner.js` 自身拦截文案）；
  - `SharedAssets/.git = False`，`SharedAssets/catalog.json` 共 **144 条目**含 **6 件 Forma**；实跑 `Forma/target/release/forma.exe lint` 对 6 份 `SharedAssets/forma-src/*.forma` 全部返回 `exit=0 | OK lint: 0 findings`；3 件新增正典标志物（`lmg_hunter_quadruped`、`base719_alloy_box_gate`、`flint_laser_cannon`）`.glb` 与 4 视图 `.preview.png` 完整就位且目视审图结构水密、辨识度高。

---

## 三、残留进程核查与非阻断 P3 建议

- **后台服务进程核查**：PowerShell `Get-CimInstance Win32_Process` 巡检 `dev-server.mjs` / `run-qa-toolkit` / 无头 Chrome 残留进程数 = **`0`**。
- **非阻断 P3 建议（不影响本次统提放行，后续迭代顺手优化）**：
  1. **`FeiTuGamePrj_rpg`（正典称谓与图标统一）**：`content/data/quests.csv` 第 4 行历史文案仍有旧称 `裁决者生产线启动`（建议下一波统一改为已仲裁正典 `天启`）；大地图 HUD 按钮尚使用 Emoji（`🗺/🔊/⚔/🤖/🔧`），后续可同步 `FeiTuGameWorld` 替换为内联 SVG 提升跨端一致性。
  2. **4 款游戏 `startGame.bat` 换行符规范**：当前 4 份 `.bat` 均为无 BOM UTF-8 + `LF`（不含 `goto` 标签故在 Windows 可正常运行，但 `cmd.exe` 下统一使用 `CRLF` 更稳妥，后续维护可顺手转 `CRLF`）。
