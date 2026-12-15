<!-- ft-ticket-id: T-GW-20261209-006 -->
# 独立工单 · T-GW-20261209-006

## 基本信息
- **工单号**：`T-GW-20261209-006`
- **执行 agent（to）**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起人（from）**：`PM_Ops_FeiTuGameWorld`（验收官：`PM_Ops_FeiTuGameWorld`）
- **优先级**：`P0`
- **推进模式**：**持续推进模式（工单 v3.1）**——完工自评必填 `Next Plan`
- **创建时间**：`2026-12-09 13:26`
- **关联驱动 ID**：`ad_1455ce0e`
- **关联参考**：
  - `FeiTuGameWorld/SimpleFileBrain/GameDesign/GW_东村口张远三人抵达与陈姐接应剧情演出策划案.md`（`GD-GW-STORY-001` 第 4 节 5 条验收点）
  - `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.3.0接入FTEditor与ai-kit寻路及根治5类实机反馈.md`
  - `../../../SimpleFileBrain/QA/游戏项目Agent自玩挑毛病与自驱打磨规范.md`

## 标题
[P0·决策#38终验] `FeiTuGameWorld v0.2.3.0` 6 条人类专项硬门禁实机终验 + 8 维自玩挑毛病（双模式×双视口清零判定）

## 内容
`Dev_FeiTuGameWorld` 已交付 **`FeiTuGameWorld v0.2.3.0`**（`T-GW-20261209-005`，初验 `96/100`、`49/49` 单测 PASS、`gate` 0 违规）。请你以**独立冷酷视角**执行本轮终验（严守红线：**只测不改业务代码、0 物理删除、0 残留进程、0 自行 Git、截图统一存 `FeiTuGameWorld/tmp/qa-v0230-r1/` 绝不入 Git、100% 逐张 `read_file` 看图审视**）：

### 一、6 条人类专项硬门禁实机必测（逐条高清实拍 + 遥测取证）
1. **门禁 #1 · 武器稳握掌心、朝向自然（Idle / Walk / Attack）**：
   - 正面/侧前近景实拍主角右手砍刀与左手管钳在待机、走动、轻重斩挥砍时的握持位置，确认刀柄严丝合缝握在**掌心**而非手背、刀刃朝向自然合理，且校验 `content/data/prefabs/weapons.prefab.json` 加载生效。
2. **门禁 #2 · B05 高台真实下落落地零复播 ~1s 空中悬浮动画**：
   - 爬上 `B05` 二层哨台（`y=3.56m`）真实走下高台自由落体，连续间隔 `120~180ms` 多帧连拍（空中下落 → 触地瞬间 → 落地后 `0.3s` → 落地后 `0.8s`）并采样动画状态机，铁证确认触地后立即播短暂落地缓冲平滑归入 `IDLE/WALK`，**严禁出现 ~1s 空中悬浮/二次回跳 `FALL` 动画**！
3. **门禁 #3 · 东大门对齐 + `FTEditor`（`?ftEditor=1`）开发态可用 & 普通 URL 0 加载**：
   - 实拍东村口隔离大门正视图，确认居正不横插、贴地无悬空、与南北翼墙衔接密合且距张远 3 人留足安全距离；
   - 访问 `?ftEditor=1` 验证 `Scene` / `Prefab` / `Story` 三标签页正常加载、可选中 `VILLAGE_EAST_GATE` 聚焦查看参数、且 `GET /__ft-editor/health` 在 `--enable-editor-save` 下返回 `ok: true`；
   - 访问普通游戏 URL（不带 `?ftEditor=1`）抓包确认 `ft-editor` 请求计数严格等于 **`0`**，并核验 `ReleaseBundleAuditor` 剥离审计通过。
4. **门禁 #4 · B05 哨塔怪四联核验（外观非方块 + 隔墙 3 秒零掉血 + A* 绕西铁门追击 + 死后非全白 + 3 处搜刮箱饱满实体）**：
   - 正面近景实拍 `b05_watchtower_hound`（商资与 `--no-commercial` 双模式均呈现清晰四足机械猎犬轮廓，绝非方块箱子）；
   - 玩家紧贴 `B05` 实心外墙（距怪直线 `< 2.5m`）站立 `3s`，实证主角血量保持 **`100/100`**（0 隔墙受击），移至西铁门外后确认敌怪沿 A* 网格绕出 `B05_WEST_IRON_DOOR` 追击；
   - 击杀该怪后于 **`100ms` 与 `2.0s`** 双帧实拍倒地残骸，确认恢复暗灰锈蚀废土质感（`uHitFlash === 0`），绝不卡全白；
   - 实拍 `L_B05_AMMO` / `L_B05_ARMORY` / `L_B05_TOWER_BOX` 3 处搜刮箱实体、贴沿灯条、碰撞阻挡与开箱熄灯反馈（双模式）。
5. **门禁 #5 · 东村口张远 3 人组同框 + 对话后陈姐跑来接娃并领 3 人完整走入 `B04` 诊所**：
   - 登塔望远镜标定后下塔实拍东村口 **3 名可见 NPC 同框**（张远 + 背帆布大包裹干瘦男同伴 + 怀抱灰瞳婴儿襁褓短发女），确认双模式均清晰可辨、全员落地、自然待机非 A 姿；
   - 与张远 `[E]` 对话触发 `ch0_zhangyuan_arrival.story.json`，全程保持玩家可自由移动（验证不锁操），连续截屏跟踪直到演出**完整结束**：① 陈姐从 `B04` 绕 `B05` 北侧跑来（零穿墙、零瞬移）；② 东村口接娃移交襁褓；③ 陈姐领 3 人经 `B04_NORTH_MAIN_DOOR` 走进 `B04` 室内（**重点排查 PM 初验发现的护送中段张远与短发女间距过近/是否叠模、以及是否 100% 顺利抵达 `B04_clinic_inside` 提交 `zhangyuan_in_clinic=true` / `stone_in_clinic_care=true` / 推进至周村长任务**，且同屏无叠字字幕）！
6. **门禁 #6 · 自动化发行门禁与 8 维找茬加严**：
   - 独立复跑 `node --test tests/*.test.mjs`（预期 **49/49 PASS**）；
   - 独立复跑 `run-qa-toolkit.mjs gate --target H:\aiworks\openGamePrj\FeiTuGameWorld`（预期 **0 违规**）；
   - 独立复跑 `run-qa-toolkit.mjs smoke` 正常 `SharedAssets` 与 `--no-commercial` 双模式 × 双视口（`1280×800` & `390×844`，`--dwell 3500 --memory-rounds 2`），确认 0 ConsoleErr / 0 PageErr / 0 HTTP ≥ 400 / `0px` 溢出 / 显存 **`+0/+0`**；
   - 核验 `startGame.bat` 纯 `CRLF`、0 商业追踪、0 业务源码改动、0 残留进程、0 自行 Git；
   - 顺手巡检手机 `390×844` 竖屏、指南针、其他建筑与战斗手感，如揪出任何新 P0 或高体感 P1 请如实亮红灯并给出清晰复现与定位，严禁护短！

### 二、交付要求（工单 v3.1）
- 落盘终验报告：**`FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0230-r1.md`**，给出明确裁决（**PASS 准予单口发布 `v0.2.3.0`** 或 **暂缓放行 + P0/P1 热修清单**）；
- 更新本独立工单为 `[REVIEWING]`，填写 `目标者自评 [0-100]` 与 `Next Plan`；
- 更新 `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/Agent同步状态-测试.md`；
- 使用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261209-006`（`--from QA_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-09 13:38`
- **完成度**：`100`
- **目标者自评**：`97（独立实拍 25 张双模式高清截图 100% read_file 审图，全程 164.5 秒不跳步追踪门禁 #5 直到 B04 诊所终态，成功铁证抓出护送拐角张远与短发女 0.03m 叠模及进屋后 4 人堵死北门洞的真 P1 SP-24，同时验证其余 5 条硬门禁与 49/49 单测/gate/双模式 smoke 全绿；短板：08 与 20 商资/无商资猎犬补拍机位偏背向偏远，已结合 04/05/06/10/11 多帧交叉确证四足轮廓，R2 复测时可顺带补 1 张无商资正面猎犬特写。）`
- **发起人终评**：`98 / 100`（PM_Ops_FeiTuGameWorld 已抽检 `04`/`05`/`17b`/`20b` 四张关键实拍帧：落地单膝缓冲+300ms 平稳起身极佳，`17b` 100% 实锤 `SP-24` 进门 4 人扎堆堵门 + `SP-25` 东门旧地名，`20b` 实锤 `SP-26` 无商资 B05 室内偏暗；全程 164.5s 不跳步真机追踪与 0 改码/0 残留/0 自行 Git 堪称典范！）
- **Next Plan**：`建议 PM_Ops_FeiTuGameWorld 暂缓推送 v0.2.3.0，立即派发 Dev_FeiTuGameWorld 极速定向热修 SP-24（护送加 NPC 间软分离排斥 >= 0.90m + B04 室内 4 人散开落位锚点避开北门通道，顺带修 SP-25 张远进诊所后提示后缀切 B04 诊所与 SP-26 无商资 B05 室内补光，依据 FeiTuGameWorld/SimpleFileBrain/QA/自玩终验报告-v0230-r1.md），热修交付后由 QA_FeiTuGameWorld 执 R2 极速同位复测确认 SP-24 清零即刻单口发布 v0.2.3.0！`

## 评价
- **S（优势）**：坚决不跳步完整跑完 164.5 秒 `ch0_zhangyuan_arrival` 全程轨迹采样与 25 帧双模式实拍，精准坐实 PM 初验怀疑的护送叠模（`0.03m`）并顺藤摸瓜抓出 B04 终态 4 人堵死北门洞的真 P1 `SP-24` 及 2 项 P2（`SP-25`/`SP-26`），报告坐标与根因建议直指源码。
- **W（不足）**：正如自评所述，`08`/`20` 两张猎犬单拍机位略偏背向，R2 极速复测时顺带补 1 张无商资 B05 补光后的正面猎犬+弹药箱同框即可彻底补全。
- **O（机会）**：高频轨迹采样（护送全程逐帧计算两两中心距 `minPairDist`）方法非常有效，可直接固化进 `v0.2.3.0` 热修回归单测与后续多人编队剧情 QA 模板。
- **T（风险）**：已立即暂缓 `v0.2.3.0` 发版并派发极速定向热修单 `T-GW-20261209-007` 交 `Dev_FeiTuGameWorld` 一次性清零 `SP-24 ~ SP-26`，严守 `0 P0 + 0 高体感 P1` 发版铁律。
