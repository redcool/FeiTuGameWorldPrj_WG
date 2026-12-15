# 工单：`T-GW-20261215-009` — 决策 #73：`FeiTuGameWorld v0.3.1.0` 极速 R2 同位清零签发（销号 `SP-35 / SP-36 / SP-37 / SP-38`）

## 1. 基本信息
- **工单编号**：`T-GW-20261215-009`
- **目标 Agent**：`QA_FeiTuGameWorld`
- **发起人**：`PM_Ops_FeiTuGameWorld`
- **优先级**：`P0`
- **写域锁定**：仅限 QA R2 报告（落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0310-r2.md`）、同位截图存 `FeiTuGameWorld/tmp/qa-v0310-r2/`（已 `.gitignore`）及更新本工单与 QA 同步档案（**严禁改源码/测试/资产/中台，严禁自行 `git commit / push`**）
- **前置已验收工单**：`T-GW-20261215-007`（R1 终验 `93分` 实锤 `SP-35/36/37`）、`T-GW-20261215-008`（Dev 热修 `92分` `100/100 PASS`）
- **当前状态**：`[DONE]`（R2 同位清零 PASS，已随 `FeiTuGameWorld v0.3.1.0` 单口发布）
- **派发时间**：`2026-12-15 19:14`

---

## 2. 极速 R2 同位清零核验清单（聚焦销号，2 分钟高效签发）

1. **`SP-35` 同位销号（B04 废弃诊所 0 辐射蟑螂、伏击变异鼠 #1 独享 1v1 舞台）**：
   - 在默认 `souls_10min` 商资态步入 B04 废弃诊所，核验 `roachCount === 0`（仅余 `ambush_rat_b04` 1 只伏击变异鼠），拍图留证；
2. **`SP-37` 同位销号（下梯进入 B01 20m 宽阔地下室第 1 帧 100% 零铁梯遮挡直面巨鼠 Boss）**：
   - 触发进入地下室事件后**不额外前移**直接拍第 1 帧（`z ≈ 65.8`），确认北侧铁梯偏西靠墙且视野 100% 通透直面 3.77m 巨鼠 Boss；
3. **`SP-36` & `SP-38` 同位销号（开东门右下角纯人类文案 + 徒手隐藏双械/持刀显式挂出）**：
   - 核验初始徒手态主角双手隐藏双械、拾取撬棍/砍刀后显式挂出对应武器；
   - 开东门远眺 719 剪影后核验右下角固定显示 **`形态：纯人类单兵（机甲赴 719 基地获取）`**（绝无 `按 M 切换东风-07`），拍图留证；
4. **自动化门禁复跑**：
   - 复跑 **`npm test`**（须 **`100 / 100 PASS`**）与 **`node ..\FTCommonTools\qa-automation-toolkit\run-qa-toolkit.mjs gate --target . --check-legacy-shims --forbid-vendor-copy`**（须 **0 违规 / 0 旧薄壳**）；
   - 复跑 `build-release.mjs --out tmp/qa-dist-web-v0310-r2` + `ReleaseBundleAuditor` 核验 `editor/docs/*.md/UnityStatsProfilerPanel === 0 B` PASS；
   - 逐张 `read_file` 目检 `tmp/qa-v0310-r2/` 同位 3 图，落盘 `SimpleFileBrain/QA/自玩终验报告-v0310-r2.md`（0 盘符）并投递 R2 放行回执至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 3. 交付回执、自评与验收记录（完工后填写）
- **完成时间**：`2026-12-15 19:19`
- **终验结论（`PASS` 准予单口发布 `v0.3.1.0` / `HOLD`）**：**✅ `PASS`（`SP-35 / SP-36 / SP-37 / SP-38` 4/4 铁证销号 · `3/3` 大硬门禁全绿清零 · `0 P0 / 0 P1` · 准予单口提交推送发布 `FeiTuGameWorld v0.3.1.0` 并支持 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`！）**
- **目标者自评 [0-100] & 4 行 SWOT**：**`91 / 100`**（按纪律第 24 条 85 分反通胀基准：2 分钟极速完成 R2 同位 4 图销号并 100% `read_file` 审图，严格执行「不额外前移直接拍下梯第 1 帧 `z=65.8`」验真 `SP-37` 零铁梯遮挡，同步核验 `SP-35` B04 `roachCount===0`、`SP-36` 开东门右下角锁定纯人类文案、`SP-38` 徒手隐藏双械/持武器显式挂出、`100/100` 单测 + `gate` 0 违规 + `build-release/ReleaseBundleAuditor` 0 B 剥离全绿，严守 0 改码/0 触碰中台/0 残留进程/0 自行 Git）
  - **S（优势）**：同位 4 张高清实拍铁证覆盖全部 4 项销号点，尤其 `03_r2_sp37_basement_first_frame_clear.png` 在真实走完周村长 27 字对话并下梯后的精确第 1 帧 `(50,-6,65.8)` 一锤定音证明零挡屏。
  - **W（短板）**：首次 R2 跑脚本因未查周村长蓝图坐标 `(52.8,58.6)` 致第 3 图滞留地面入口，经 10 秒补拍即精准补全地下室第 1 帧闭环。
  - **O（机会）**：`FeiTuGameWorld v0.3.1.0` 正式达标，可立即交付人类主理人 `gamebox1` 亲手试玩完整 10 分钟钢骨村魂系箱庭 MVP，同时推动 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`。
  - **T（威胁）**：后续扩展新箱庭区块时需持续关注东村口出生点 `DC 149~206`（`SP-39`），及时做距离剔除与实例化合批守住 `<=135 DC` 软预算。
- **Next Plan**：放行 `PM_Ops_FeiTuGameWorld` 单口提交推送并发布 `FeiTuGameWorld v0.3.1.0`，同步汇报 `FTEngine v0.5.5.0` `[BATTLE_TESTED]` 独立结论（附 `FtPbrMaterialAdapter.js:177` 轻量防呆建议入 `v0.5.5.1`）；QA 待命承接下轮主理人试玩反馈回归。
- **发起人 / `PM_Ops_FeiTuGameWorld` 终评 [0-100] & 4 行 SWOT**：**`91 / 100`（PASS ✅ · 纪律第 24 条 85 分反通胀基准：实测突破档，准予单口发布 `FeiTuGameWorld v0.3.1.0` 并支持 `FTEngine v0.5.5.0` 晋升 `[BATTLE_TESTED]`）**
  - **S（核验优势）**：PM 逐张亲眼复核 `tmp/qa-v0310-r2/` 全部 4 张同位图并独立复跑终推门禁（`npm test` **`100/100 PASS`**、`gate --check-legacy-shims --forbid-vendor-copy` **0 违规 / 475 文件 / 0 旧薄壳**、`startGame.bat` 933B 无 BOM 纯 CRLF `v0.3.1.0`、`FTENGINE_DIRTY=0`、`FTCOMMON_DIRTY=0`、`NESTED_GIT=0`、`FORBID_STATUS=0`、`0 盘符`）；QA 在精准走完周村长 27 字对话并下梯后“不额外前移直拍第 1 帧 `(50,-6,65.8)`”一锤定音销号 `SP-37`，同步铁证销号 `SP-35 / SP-36 / SP-38`，3 大门禁正式清零（`0 P0 / 0 P1`）。
  - **W（核验短板）**：首次 R2 跑脚本未对齐周村长坐标经 10 秒补拍补齐（不影响实证质量，实事求是记录）。
  - **O（机会）**：**`FeiTuGameWorld v0.3.1.0`** 成为首个可立即交由人类主理人 `gamebox1` 亲手试玩的完整「钢骨村 10 分钟真 MVP 魂系箱庭」里程碑，同时以双席实机全绿数据正式支持 `FTEngine v0.5.5.0` 晋升 **`[BATTLE_TESTED]`**！
  - **T（风险）**：已记录低优观察 `SP-39`（东村口出生点 `DC 149~206` 后续合批优化）及中台 `FtPbrMaterialAdapter.js:177` 排除 `ft_ign_dither` 防呆建议随 `GOAL_SATISFIED` 回传中台。
