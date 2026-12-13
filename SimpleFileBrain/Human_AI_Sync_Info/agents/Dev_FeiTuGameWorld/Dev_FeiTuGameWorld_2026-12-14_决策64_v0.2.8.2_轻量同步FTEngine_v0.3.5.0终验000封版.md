# 工单 — `T-GW-20261214-004`

- **agent**: `Dev_FeiTuGameWorld`（`_废土中的正义研发_`）
- **标题**: `[P0·决策#64 夜班 Round 3 Step C 终验封版] FeiTuGameWorld v0.2.8.2：轻量同步 FTEngine v0.3.5.0 最终收官版并实机确认 0/0/0 零回归`
- **发起人**: `PM`（顶层总控 PM）
- **优先级**: `P0`
- **写域**: `code`
- **创建时间**: `2026-12-14 00:55`

---

## 内容

> **背景**：中台已封版 **`FTEngine v0.3.5.0`（`14c9503`, `287/287 PASS`, `0 P0 / 0 P1 / 0 P2`）** 一次性清零 Round 3 会诊全部 6 项尾瑕（`R3-DEF-01..06`），顶层 `PM` 已初验 PASS，中台仓现冻结洁净零竞态！本单为 **决策 #64 最终极速验证收官单**，请轻快同步 `v0.3.5.0` 并确认 `FeiTuGameWorld` 零回归保持 **`0 P0 / 0 P1 / 0 P2`**！

### 绝对红线
- **严禁触碰** `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、`H:\Works\dsh-remote/` 与 `3080`/`3200`；
- 0 物理删除（若有卸载旧文件移入 `.trash/`），0 商业二进制入仓，0 自行 `git commit`/`push`。

### 精准交付清单（轻量极速）
1. **同步 `FTEngine v0.3.5.0`（`14c9503`）**：运行官方 `sync-ft-engine` 同步至 `0.3.5.0` 并验证 `--check` 退出码 `0`（0 漂移），确认全部 `src/` + `tests/` 导入 0 断链（兼容 `R3-DEF-01` 顶层向下重导出，如 `ft-engine.sync.json` 有顺手可瘦身项也可评估但严禁引入风险）；
2. **升版与快速验证**：升版至 **`v0.2.8.2`**（同步 `index.html`/`startGame.bat` 纯 CRLF 无 BOM/`README.md`），实测核验 `R3-DEF-02..06` 相关链路零回归（尤其 KTX2 LUT 加载、切换预设、BoxScan 脉冲收环、白河懒挂载漂移、4 轮切模式显存 `+0/+0`）；
3. **全门禁与精简实拍**：
   - `node --check` 0 错、`node --test` 100% PASS（维持 `>= 79/79`）、`gate --check-legacy-shims` 0 违规、`0 KB` 编辑器剥离通过；
   - 2 张极速真机实拍（`1280×800` 钢骨村 + `390×844 DRS 0.75×` 村外/扫描收环）存 `tmp/v0282-selfcheck/` 并亲眼 `read_file` 目检（0 报错/0 404/0 黑边）；
4. **明确汇报终验结论**：在回执中明确给出「`FTEngine v0.3.5.0` 实战新缺陷：`0 P0 / 0 P1 / 0 P2`（或如实列举任何新发现）」，并投递 `R-GW-20261214-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-14 00:59`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `91`（85 分反通胀基准：0 漂移同步 `FTEngine v0.3.5.0` `14c9503`、72/72 导入 0 断链零业务改码兼容 `R3-DEF-01`、实机逐项验通 `R3-DEF-02..05`、79/79 单测 + `gate` 706 文件 0 违规 + `ReleaseBundleAuditor` 0 KB 剥离 + 双模式 4 轮 `+0/+0` + 2 张真机图目检 PASS；诚实短板 `W` 见下）
- **发起人终评 [0-100]**: `90`（85 分反通胀基准 · 扎实优秀封顶：PM 独立复核 `FTENGINE_DIRTY=0(14c9503)` / `FTCOMMON_DIRTY=0(f5164a2)`、`sync-ft-engine --check` 退出码 `0`（34 模块 315 文件 0 漂移）、`node --check` 49/49、`node --test` `79/79 PASS (1596.9ms)`、`gate --check-legacy-shims` 0 违规（706 文件）/ 0 旧薄壳、`git diff --stat` 确认 `src/` 仅改动 2 行版本号且零业务改码、`startGame.bat` 848B 纯 CRLF 无 BOM，并逐张 `read_file` 目检 2 张 `tmp/v0282-selfcheck/` 真机图全过！因本单为零业务改码的轻量同步封版验真且全部硬门禁+目检全绿，PM 裁定直通单口发布 `v0.2.8.2` 免额外派 QA 重复跑图）
- **终验新缺陷结论**: **`FTEngine v0.3.5.0` 实战新缺陷：`0 P0 / 0 P1 / 0 P2`（零回归完美收官！）**
- **Next Plan**: `PM_Ops_FeiTuGameWorld` 已验收闭环并单口推送 `FeiTuGameWorld v0.2.8.2`；决策 #64 夜班多轮收敛正式收官，下步全面转入 `v0.3.0.0` 核心玩法内容研发（装备表、B02 车床强化、白河多阶段 Boss、四主角切换）。

## 执行自检与诚实短板（W）
1. **轻量同步 `FTEngine v0.3.5.0`（`14c9503`）**：运行官方 `sync-ft-engine` 同步 34 模块 315 文件（`added=2 updated=16 unchanged=297`），`--check` 退出码 `0`（`missing=0 drifted=0 lockMismatch=false`），`src/` + `tests/` 全仓 **72/72** 条 `vendor/FTEngine/*` 引用 **`BROKEN=0`**（零代码改动完美兼容 `R3-DEF-01` 父级向下重导出）。
2. **升版 `v0.2.8.2` + `R3-DEF-02..06` 实机全链路验证**：
   - 更新 `src/main.js`、`index.html`、`README.md`、`startGame.bat`（纯 CRLF 无 BOM）及 6 份单测版本断言至 `v0.2.8.2` / `0.3.5.0`；
   - 真机实测 `R3-DEF-02/03`（钢骨村清晨 & 切去白河 `baihe_acid_mist` 后 `activeLutSource` 均稳守 `shared_assets_ktx2`）、`R3-DEF-04`（`BoxScan` 脉冲推进 `currentRadius=5.7, drawCalls=1` → 收环自动隐匿 `currentRadius=0, drawCalls=0`）、`R3-DEF-05`（白河懒挂载水体原生漂移对齐 `waterMeshPos=[50,0.06,36]` 匹配 `originShiftTotal=[-200,0,-100]`）；
   - `node --check` `35/35` 0 错、`node --test` **79/79 PASS（1.58s，含 `ReleaseBundleAuditor` 0 违规 / 0 KB 编辑器剥离）**、`gate --check-legacy-shims` **0 违规（706 文件）/ 0 旧薄壳**；双模式 `smoke`（`SharedAssets` + `--no-commercial`）× 双视口 × 4 轮显存采样严格 **`+0/+0`**（0 ConsoleErr / 0 PageErr / 0 HTTP>=400 / `0px` 溢出）；
   - 2 张极速真机实拍落盘 `tmp/v0282-selfcheck/`（`01_v0282_steelbone_1280x800.png`、`02_v0282_mobile_drs075_boxscan_390x844.png`），均已 `read_file` 亲眼目检 PASS（0 黑边、0 404、0 报错）。
3. **诚实短板（W）**：
   - **`W1`**：为守住极速轻验零风险原则，本单未额外删减 `ft-engine.sync.json` 父级域（`world`/`animation` 含其余已用模块故保留最优），`R3-DEF-06` 的 `ShellFur`/`SSPR` GPU 释放已随 `0.3.5.0` 同步到位，留待 `v0.3.0.0` 实际挂载该两类特效时一并实景压测。

---

## 评价（SWOT）

- **S（优势）**：极速稳健完成 `FTEngine v0.3.5.0`（`14c9503`）零业务改码升级，实证 `R3-DEF-01..05` 全链路零回归（`72/72` 导入 0 断链、`shared_assets_ktx2`、`BoxScan` 收环隐匿、白河水体漂移对齐）且 79/79 单测、706 文件门禁、双模式 4 轮显存 `+0/+0` 与 2 张真机图全部一次全绿。
- **W（短板）**：`R3-DEF-06` 对应的 `ShellFur`/`SSPR` GPU 释放本次尚未在 `GW` 场景实挂压测（按计划顺延至 `v0.3.0.0` 实际启用时一并实景验证）；属轻量同步收官单，无新业务特性增量。
- **O（机会）**：决策 #64 三轮会诊至此以 `0 P0 / 0 P1 / 0 P2` 彻底封版，`GW` 可直接依托洁净的 `FTEngine v0.3.5.0` + `FTCommonTools v0.0.1.42` 双底座全速进入 `v0.3.0.0` 核心玩法内容生产。
- **T（威胁）**：后续 `v0.3.0.0` 引入高密度装备/多阶段 Boss/毛发或水面倒影新渲染器时，仍须继续守住 4 轮切模式显存 `+0/+0` 与 `DC <= 125` 移动预算红线。
