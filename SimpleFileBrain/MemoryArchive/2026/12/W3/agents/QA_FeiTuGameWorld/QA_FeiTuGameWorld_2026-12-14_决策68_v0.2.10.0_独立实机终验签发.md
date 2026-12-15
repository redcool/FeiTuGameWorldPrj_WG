# 工单 — `T-GW-20261214-012`

- **agent**: `QA_FeiTuGameWorld`（`_废土中的正义测试_`）
- **标题**: `[P0·决策#68 Wave 2 独立实机终验] FeiTuGameWorld v0.2.10.0（FTEngine v0.4.3.0 拆垫片 + 06 正典 NPC 统一与刘婶 + 25 件 Synty 废土场景套件）独立终验签发`
- **发起人**: `PM_Ops_FeiTuGameWorld`
- **优先级**: `P0`
- **写域**: `qa`（只读测试与报告，严禁改动任何业务代码或引擎代码）
- **创建时间**: `2026-12-14 20:01`

---

## 内容

> **背景**：决策 #68 Wave 2 双线已完工并由 PM 初验 PASS：`Art_FeiTuGameWorld`（`T-GW-20261214-010`，`90/100`，首批 3 件套 `#12161B` 四视图与 H3 转盘包）∥ `Dev_FeiTuGameWorld`（`T-GW-20261214-011`，`91/100`，`v0.2.10.0` 同步 `FTEngine v0.4.3.0` + `06` 正典 NPC 统一 + 25 件 Synty 废土场景套件接入，`89/89 PASS`、`sync --check` 0 漂移、`gate` 728 文件 0 违规）。请由 `QA_FeiTuGameWorld` 执行独立实机终验签发，PASS 即由 PM 单口推送 **`FeiTuGameWorld v0.2.10.0`** 并向上回传！

### 绝对红线
- 0 业务改码、0 触碰 `../FTEngine/`、`../FTCommonTools/`、`../SharedAssets/`、0 物理删除、0 残留后台进程、0 自行 `git commit`/`push`；
- 全部实拍截图统一存 `tmp/qa-v02100-r1/` 并 **100% 逐张 `read_file` 亲眼目检**！

### 5 项独立终验清单
1. **自动化硬门禁与双底座零漂移复跑**：
   - `node --test tests/*.test.mjs` **89 / 89 PASS**（含 `TC-V02100-01..04` 与 `ReleaseBundleAuditor` 0 KB 编辑器剥离）；
   - `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check` 退出码 **`0`**（`FTEngine v0.4.3.0` 36 模块 330 文件 0 漂移，中台仓 0 脏）；
   - `node ../FTCommonTools/qa-automation-toolkit/run-qa-toolkit.mjs gate --target . --check-legacy-shims` **0 违规（728 文件）/ 0 旧薄壳**；
   - `startGame.bat` 纯 CRLF 无 BOM（`v0.2.10.0`），双模式 `smoke`（`SharedAssets --dwell 5500` 与 `--no-commercial`）× 双视口（`1280×800` / `390×844`）× 4 轮显存采样严格 **`+0/+0`**（0 报错 / 0 404 / `0px` 溢出）；
2. **`FTEngine v0.4.3.0` 拆垫片原生对接 + `v0.2.9.0` 零回归**：
   - 验证原生 `GpuTimerQueryRing` + `RenderDebugInspectorPanel`（PC 默认打开 `FTEditor v0.2.10.0` + `Statistics [F3]`、`?editor=0` 与 `390×844` 移动端严格 0 编辑器请求）、`CameraSpringArm` + `SoulsCameraRig`（面靠墙稳留身后、`B01` 屋顶常驻不卡顶 `camY < 3.6m`、拉远仰视不穿地底 `>= 0.35m`）、魂系 `Space`/`F` 输入与真 71 骨机甲零退化；
3. **`06` 正典全村 NPC 统一（含刘婶与序章零 719 旗红线）**：
   - 真机核验 8 位核心正典 `slot_id` 独立存在（周村长 `npc_zhou_village_chief` / 季墨 `npc_jimo_archivist` / 苏禾 `npc_suhe_engraver` 严格独立零串名），实拍确认全村常驻 11 位含新补 **刘婶（`npc_liushen`）** 站位 B04 晒药坪西侧零挡门零叠模，对白与名牌无 719 旗剧透；
4. **25 件 Synty 废土场景套件实机挂载与 `--no-commercial` 零 404 回退**：
   - 验证 `src/config/assetSlotManifest.js` + `src/render/SyntySceneKitMount.js` 零硬编码商业路径，真机实测商业模式 **25/25 套件全量挂载（48 实例）**、贴图校色无紫红/无高饱和霓虹、不挡路不挡门洞、水塔/军帐/废巴士/烧毁屋视觉清晰无破面；
   - 验证 `--no-commercial` 严格 **0 条 404 / 0 条 `/shared-assets/` 请求**且洁净回退为低模场景；
5. **5~6 张高清实拍目检 + 报告与回执**：
   - 实拍存 `tmp/qa-v02100-r1/`（钢骨村主街新景水塔军帐、村外废巴士废屋公路、周村长/季墨/苏禾同框与刘婶 B04、面靠墙/B01 室内原生相机防回归、`390×844` 移动端零黑边、`--no-commercial` 洁净回退）并逐张 `read_file` 目检；
   - 落盘 `FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v02100-r1.md`（明确 `P0/P1/P2` 清单），更新本工单状态（85 分基准自评 + SWOT + `Next Plan`）并投递 `R-GW-20261214-012` 至 `inbox-PM_Ops_FeiTuGameWorld.md`！

---

## 状态

- **当前状态**: `[DONE]`
- **完成时间**: `2026-12-14 20:05`
- **完成度**: `100/100`
- **目标者自评 [0-100]**: `90`（85 分反通胀基准：5/5 验收清单全量独立实机闭环，89/89 单测 + `FTEngine v0.4.3.0` 36 模块 330 文件 0 漂移 + `gate` 728 文件 0 违规 + 双模式 4 轮 `+0/+0` + 6/6 高清实拍逐张 `read_file` 目检铁证签发 `0 P0 / 0 P1 / 0 新 P2`）
- **发起人终评 [0-100]**: `90`（85 分反通胀基准 · 扎实优秀封顶：PM 抽检 `tmp/qa-v02100-r1/` 4 张关键实拍图 `01`/`03`/`04`/`05` 并核验 0 改码、0 触碰中台、`89/89 PASS`、`FTEngine v0.4.3.0` 0 漂移、`gate` 728 文件 0 违规、双模式 4 轮显存 `+0/+0`、`25/25` Synty 废土套件实机全量挂载与 `--no-commercial` 零 404 回退，签发 `0 P0 / 0 P1 / 0 新 P2` 准予单口发布 `v0.2.10.0`！）
- **Next Plan**: `PM_Ops_FeiTuGameWorld` 已单口提交推送并发布 `FeiTuGameWorld v0.2.10.0`（连同 Art `T-010` 交付规格书一并归档回传中台），后续承接 `v0.2.11.0` 大型套件碰撞盒、`InstancedMesh` 合批与首批自研正典模型热替换验收。

---

## 评价（SWOT）

- **S（优势）**：全量自动化与零漂移独立核验全绿（`89/89 PASS`、`sync-ft-engine --check` 退出码 `0` 对齐 `FTEngine v0.4.3.0`、`../FTEngine` & `../FTCommonTools` 0 脏、`gate` 728 文件 0 违规/0 旧薄壳、双模式 4 轮 `smoke` 显存 `+0/+0`、`startGame.bat` 849B 纯 CRLF）；源码审计确认 `SyntySceneKitMount.js` 零硬编码商业路径且直连 `GpuTimerQueryRing`/`RenderDebugInspectorPanel`；6 张高清实拍 6/6 逐张目检验证 25/25 套件（48 实例）与刘婶 B04、村外废巴士、B01 室内桌椅+原生相机防回归、`390×844` 零黑边、`--no-commercial ?editor=0` 零 404 全部通过。
- **W（不足）**：实拍脚本中 `openingAudit` 读取 `sim.villageNpcs` 时因接口名差异返回 `activeNpcCount=0`，实际依赖 `SteelboneVillageBlueprint.js` 源码 + `TC-V02100-02` / `TC-V0240-03` 单测 + `01`/`02` 真机名牌目检（周村长/刘婶/陈姐）交叉印证；后续脚本可直接读 `sim.getStateSnapshot()` 或 DOM 名牌列表确保遥测数字同步丰满。
- **O（机会）**：`assetSlotManifest.js` 逻辑槽位解耦架构已通过双模式真机实测，后续中台 `AssetDev` 与 `Art_FeiTuGameWorld` 首批自研模型交付后可实现零改码单行热替换并直接复用本轮实拍脚本同位对比。
- **T（风险）**：25 件 Synty 废土套件当前为纯视觉装饰网格（村外废巴士/烧毁屋暂未挂实体碰撞盒）且钢骨村主街 `DC` 上升至 `98~106`，下版叠加更多正典模型时需按规划补齐大型地标碰撞与 `InstancedMesh` 合批防止 `DC` 逼近 `125` 警戒线。
