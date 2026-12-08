# 独立 QA 批量复测报告 — Wave 1 收口（`ToolsDev 018` + `FeiTuGamePrj_rpg 022/004` + `FeiTuGameWorld 023/003`）

> **测试角色**：`QA`（测试与发行高手 · 独立第三方复测）  
> **对应工单**：`T-20261206-009`（批量复验 `T-20261206-006` / `007` / `008`）  
> **复测时间**：2026-12-06 01:20  
> **总体结论**：**✅ 3/3 全部 PASS（批准 PM 统一提交推送 `FTCommonTools v0.0.1.10`、`FeiTuGamePrj_rpg v0.1.0.0`、`FeiTuGameWorld v0.1.1.3` 并开启 Wave 2）**  
> **纪律核查**：全程零修改任何游戏/引擎源码、零物理删除文件、零执行 `git commit / push`，测后核查确认 **0 残留后台进程**。

---

## 一、三项核心复测结论总表

| 验收对象 | 关联工单 | 单测与语法实测 | 合规门禁 / 专项审计 | 无头双视口实机冒烟（`--no-commercial`） | 结论 |
| --- | --- | --- | --- | --- | --- |
| **`ToolsDev` QA 自动化工具集**<br>`FTCommonTools/qa-automation-toolkit/` | `T-20261205-018`<br>`T-20261206-008` | `FTCommonTools` 全 17 份单测 **89/89 PASS**（`1972.1ms`） | `gate --target FeiTuTeamPrj --git-ref 6e231d9` 精准拦截 **38 项历史阻断**（退出码 1）；`gate --workspace .` 当前 HEAD 全 5 游戏 **5/5 PASS**（退出码 0） | `all` 命令 31s 一次性跑通双项目双视口采样并自动回收全部进程（0 残留） | **✅ PASS** |
| **`FeiTuGamePrj_rpg`**<br>`opengame-threejs` (`v0.1.0.0`) | `T-20261205-022`<br>`T-20261204-004` | 2 份测试文件 **16/16 PASS**（`108.6ms`）；`node --check` 19 文件 0 错 | 门禁 0 违规（69 文件）；子模块 `Game/addons/simple_mcp_bridge` 已完全干净；`TC-ZD-01~05` 源码与单测全闭环 | `1280×800` & `390×844` WebGL2 保底均 **0 报错 / 0 HTTP>=400 / 0 横向溢出**；显存净增 **+0/+0** | **✅ PASS** |
| **`FeiTuGameWorld`**<br>`main` (`v0.1.1.3`) | `T-20261205-023`<br>`T-20261204-003` | 3 份测试文件 **12/12 PASS**（`152.5ms`）；`node --check` 20 文件 0 错 | 门禁 0 违规（65 文件）；`export-synty-assets.mjs --validate-only` PASS 且无盘符硬编码；`FTCommonTools` 全 12 模块同步到位 | `1280×800` & `390×844` WebGL2 保底均 **0 报错 / 0 HTTP>=400 / 0 横向溢出**；`Blur防卡键监听=true`；Canvas 零拉伸；显存净增 **+0/+0** | **✅ PASS** |

---

## 二、分项独立实测明细

### 1. `ToolsDev` QA 自动化工具集（`T-20261205-018`）— **PASS ✅**
- **历史泄漏精准回溯验证**：运行 `node FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target FeiTuTeamPrj --git-ref 6e231d9`，返回退出码 `1`，精准检出 **38 项 ERROR 阻断**（1 项 `.gitignore` 缺失商业目录忽略 + 1 项 `.dsh-vision-toolkit` 粘贴截图 + 36 项 Synty GLB/PNG 与商业 MP3）。
- **全工作区当前 HEAD 合规校验**：运行 `node FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --workspace .`，返回退出码 `0`，全 5 款游戏（`FeiTuGameWorld` 65 / `FeiTuGamePrj_rpg` 69 / `FeiTuTeamPrj` 138 / `FeiTuFortress` 112 / `FeiTuCart` 150）均 **0 阻断违规 PASS**。
- **底座全量单测**：在 `FTCommonTools` 复跑全部 17 份 `*.test.mjs`，**89/89 PASS（1972.1ms）**。
- **进程回收验证**：执行 `all` 模式 31s 完毕后经 `Get-CimInstance Win32_Process` 核查，残留 `dev-server.mjs` / `run-qa-toolkit` / 无头 Chrome 进程数均为 **0**。

### 2. `FeiTuGamePrj_rpg`（`T-20261205-022` / `T-20261204-004`）— **PASS ✅**
- **3 项高危战斗漏洞修复源码复核**：
  1. **`TC-ZD-01/02` 0 伤破甲穿透修复（`BattleEngine.js:787-844`）**：严格保留人类拍板的“不加保底 1 伤”底线；`dealtDamage === 0` 时标记 `isDeflected: true`、输出「装甲弹开」策略提示，并跳过 `applyPartDamage` 与全部 `weaponEffects`；当 `dealtDamage > 0` 触发 `'破甲'` 时，挂载 2 回合 `STATUS_CORRODE` 并记录日志，到期自动恢复 `defenseModifier = 1.0`。
  2. **`TC-ZD-04` 反复乘降刷资源修复（`BattleUnit.js:129-241`）**：双形态状态独立快照（`humanFormSnapshot` 存人形态 EN/工具/武器，`mechRuntimeSnapshot` 存机甲 HP/EN/工具/充能冷却），连切 5 轮零刷满 EN、零重克隆工具、零清冷却。
  3. **`TC-ZD-03/05` 同回合破部位竞态与红披风必掉（`BattleEngine.js:736-759, 854-860`）**：新增 `selectRedirectedPartIndex`，锁定部位被先手击破时优先转火已揭示且匹配当前元素弱点的存活部位并记录 `retargetedFromPartIndex` 与日志；炸裂斩杀与本体斩杀双路径均稳定胜出并必掉 `sv_red_cape`。
- **无商业素材双视口冒烟与显存采样（`--no-commercial --memory-rounds 2`）**：
  - `1280×800`（WebGL2 保底）：Canvas `1280×800` | WebGL2=`true` | FPS=`59.9` | DrawCalls=`121` | Tris=`2346` | Memory=`{geometries:265, textures:5}` | `ConsoleErr=0` / `PageErr=0` / `HTTP>=400=0` / `横向溢出=0px`。
  - `390×844`（手机竖屏）：Canvas `390×844` | WebGL2=`true` | FPS=`60` | DrawCalls=`101` | Tris=`2106` | Memory=`{geometries:253, textures:5}` | `ConsoleErr=0` / `PageErr=0` / `HTTP>=400=0` / `横向溢出=0px`。
  - 多轮显存采样：`geometries` 净变化 **`+0`**，`textures` 净变化 **`+0`**（无泄漏）。

### 3. `FeiTuGameWorld`（`T-20261205-023` / `T-20261204-003`）— **PASS ✅**
- **失焦清键、视口模式与相对路径复核**：
  1. **`WindowInputGuard.js` + `src/main.js:24-43`**：绑定 `window.blur`、`document.visibilitychange(hidden)` 与 `pointercancel`，失焦/切页彻底清空 `heldKeyCodes`、`edgePressQueue` 与 `isOrbitDragging`；视口已由非法 `mode: 'fill'` 修正为 `mode: 'expand'`。
  2. **`tools/export-synty-assets.mjs`**：已改为相对路径 `path.resolve(projectRoot, '..', 'FTCommonTools')`，实测 `--validate-only` 通过（资源包 3 · 贴图 1 · 角色 3 · 静态道具/武器 15），无硬编码盘符。
  3. **`SyntyAssetCatalogLoader.js:74-92`**：优先读取 `/__asset-availability.json`，在 `--no-commercial` 洁净模式下实现严格零 404 探测；`vendor/FTCommonTools` 12 模块全部同步到位。
- **无商业素材双视口冒烟与显存采样（`--no-commercial --memory-rounds 2`）**：
  - `1280×800`（WebGL2 保底）：Canvas `1280×800` | WebGL2=`true` | FPS=`59.9` | DrawCalls=`67` | Tris=`2284` | Memory=`{geometries:204, textures:5}` | **`Blur防卡键监听=true`** | `ConsoleErr=0` / `PageErr=0` / `HTTP>=400=0` / `横向溢出=0px`。
  - `390×844`（手机竖屏）：Canvas `390×844` | WebGL2=`true` | FPS=`60` | DrawCalls=`62` | Tris=`2220` | Memory=`{geometries:193, textures:5}` | **`Blur防卡键监听=true`** | `ConsoleErr=0` / `PageErr=0` / `HTTP>=400=0` / `横向溢出=0px`。
  - 多轮显存采样：`geometries` 净变化 **`+0`**，`textures` 净变化 **`+0`**（无泄漏）。

---

## 三、附带非阻断优化提示（不阻塞本次统提）

1. **`ToolsDev` 门禁小细节（P3）**：`gate --workspace .` 对 `FeiTuTeamPrj/.gitignore` 输出一条 `[WARN] gitignore-rule-missing: 缺少必备屏蔽规则：.trash 目录忽略`，原因在于该文件写法为 `/.trash/` 带前导斜杠；建议后续放宽匹配规则兼容 `/.trash/`。
2. **`FeiTuGamePrj_rpg` M1 前置提示（P3）**：当前 `Blur防卡键监听=false` 属 M0 回合制界面正常态，进入 M1 开发 `src/overworld/` 自由漫游时，建议直接参考 `FeiTuGameWorld/src/core/WindowInputGuard.js` 补上失焦清键。
