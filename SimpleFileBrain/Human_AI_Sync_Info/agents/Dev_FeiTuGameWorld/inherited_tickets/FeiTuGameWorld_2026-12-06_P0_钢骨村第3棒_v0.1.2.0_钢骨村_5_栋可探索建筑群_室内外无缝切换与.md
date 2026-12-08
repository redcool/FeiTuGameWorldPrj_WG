<!-- ft-ticket-id: T-20261206-023 -->
# 工单：[🚨P0·钢骨村第3棒] v0.1.2.0 钢骨村 5 栋可探索建筑群、室内外无缝切换与 4 档确定性随机奖励系统实装

## agent
`FeiTuGameWorld`（发起人：`PM` · 工单号：`T-20261206-023` · 优先级：`P0`）

## 标题
[🚨P0·钢骨村第3棒] v0.1.2.0 钢骨村 5 栋可探索建筑群、室内外无缝切换与 4 档确定性随机奖励系统实装

## 内容
人类 `gamebox1` 亲自点名的钢骨村多部门联动生产链已圆满完成第 1 棒（`GameDesigner` `019` 零重叠设计案）与第 2 棒（`AssetDev` `021` 42 件 P0 建筑/家具/容器 + 18 份 LOD + 全部 3 件 P1 `Forma` 水密标志件入库 `SharedAssets` 共 141 条目），现正式交棒给你执行 **`v0.1.2.0` 玩法实装**：
  1. **钢骨村 5 栋可进建筑与防卡死室内外无缝切换（对齐策划案 §1~§2 + `TC-IO-01~05`）**：
     - 将出生区块 `0,0`（`100m×100m`）升级为「钢骨村 · 03 号掩体聚落区」，落盘 `B01` 03 号掩体安全屋 `(50,68)`、`B02` 东风-07 停机工坊 `(26,52)`、`B03` 废品零件库 `(74,54)`、`B04` 废弃诊所 `(32,28)`、`B05` 村口车牌瞭望岗哨 `(76,26)`（含出生广场篝火/719 深红窄旗与村后 17 座石坟纪念带）。
     - 实装建筑墙体/门洞 2.5D AABB 碰撞与斜滑脱困（门洞净宽 `≥2.4m`、室内通道 `≥2.2m`、大帧 `dt<=0.05s` 防穿墙）、`B01` 防爆门旋开（`bunker03_blast_door.glb` 左铰链 `x=0` 旋开 `95°`）与 `B04` 东侧单向内锁暗门、`B02~B05` 进门 `blend ≥ 0.35` 屋顶/二层消隐（`steelbone_watchtower.glb` 直接隐藏节点 `tower_floor_2`）。
     - 实装 `ZoneAtmosphereVolume` 室内外光照/雾效/环境色滞回过渡（严格对齐 `ArtDirector` 总规范色温与 `0.3s` 滞回防门框反复踩线抖动 `TC-IO-01`），且完整响应 `onOriginShifted` 浮动原点同步（`TC-IO-05`）。
  2. **15 处室内探索点与 4 档确定性随机奖励系统（对齐策划案 §2~§3）**：
     - 新增 `content/data/LootRewardTable.csv`（4 档白/绿/蓝/紫对齐 `ArtDirector` 语义色板、4 风险池权重和严格 = 100），集成至数据构建管线。
     - 调用 `vendor/FTCommonTools/core-math/` `createDeterministicRandomGenerator(worldSeed).fork("loot:chunkKey:containerId")` 实现天然防 SL 确定性随机掉落、容器状态机（`CLOSED → OPENED/LOOTED` 防重复拾取）、连开 3 空/白箱保底升蓝 +25 合金，以及 15 处具名探索交互点（含 `B01` 终端存档/日志、`B02` 工坊强化入口、`B03` 猎犬伏击触发与 `B05` 哨台视野解锁）。
     - 补齐屏幕轻量化奖励提示 HUD（开箱稀有度色条 + 道具入包反馈，并顺手按 `ArtDirector` 跨端 UI 规范修好顶栏在 `390×844` 竖屏的窄屏防撞车排版，严守 0 横向溢出）。
  3. **零拷贝挂载 `SharedAssets` + 完整 `--no-commercial` 三段式程序化回退（对齐供货清单 + `TC-FB`）**：
     - 全部 5 栋建筑、15 处容器与 3 件 `Forma` GLB（`bunker03_blast_door.glb`、`loot_crate_high_entropy.glb` 独立 `crate_lid/crate_latch`、`steelbone_watchtower.glb`）通过既有 `tools/dev-server.mjs` `/shared-assets/*` 零拷贝按需加载（Synty 外部图集须设 `texture.flipY = false` + `THREE.SRGBColorSpace`，严禁引用高饱和霓虹 `06_B`、严禁将任何商业 GLB/图集拷入仓库 Git 追踪）。
     - 当运行 `node tools/dev-server.mjs --no-commercial` 或 `SharedAssets` 缺席时，必须 100% 自动回退至符合 `ArtDirector` 低饱和色板的程序化建筑门洞/可消隐顶棚/翻盖宝箱几何体，零 HTTP 404 报错、零控制台 error、零粉红缺贴图！
  4. **单测、实机自检与有界自治纪律**：
     - 补充针对钢骨村 5 栋建筑零重叠 AABB 碰撞与进出门滞回（`TC-IO-01~05`）、`LootRewardTable.csv` 权重=100 校验、防 SL 确定性随机、防重复拾取、3 连保底与 `--no-commercial` 回退的 Node 单元测试并确保全量单测 100% 全绿；全仓 JS/MJS `node --check` 0 错。
     - **严守合规地名与正典红线**（国家科学研究院、北平、沪江、扶余、长安、蓉城、番禺、平川、青岩；裁决者统一称「天启」；第一章不放初代燧石激光炮/不刷安康试药丧尸）。
     - **【有界自治红线】不要自行执行 `git commit / git push`，绝不物理删除文件！** 完工自检全绿后更新 `Agent同步状态-废土中的正义.md`，回写本单 `[DONE]` 并向 `inbox-PM.md` 投递 `[PENDING]` 验收单（由 PM 安排 `QA` 双视口实机复测后单口统一提交推送 `v0.1.2.0`）。

- **关联参考**：`SimpleFileBrain/GameDesign/FeiTuGameWorld/钢骨村场景建筑探索与随机奖励设计案.md`, `SharedAssets/reports/steelbone-village-assets-manifest.md`, `SimpleFileBrain/ArtDirection/废土宇宙视觉风格与低模质感总规范.md`, `SimpleFileBrain/ArtDirection/ui-and-2d/跨端废土UI与2D视觉规范.md`, `SimpleFileBrain/QA/切片专属刁钻测试用例-FeiTuGameWorld与RPG.md`
- **验收标准**：1）`FeiTuGameWorld` 全量 `node --test tests/*.test.mjs` 100% PASS（覆盖建筑碰撞/门洞进出/滞回/防 SL 随机奖励/3 连保底/表权重校验）；2）`git ls-files` 商业媒体计数 = 0，合规门禁 PASS；3）`--no-commercial` 与 `SharedAssets` 挂载双模式下浏览器可进出 `B01~B05`、开启室内宝箱获取随机奖励且 0 报错/0 横向溢出；4）更新同步档案、回写 `[DONE]` 并向 `inbox-PM.md` 提请验收。
- **来源通知**：`SimpleFileBrain/Agent_Inbox/inbox-FeiTuGameWorld.md`

## 状态
- **当前状态**：`[DONE]`
- **创建时间**：`2026-12-06 16:40`
- **完成时间**：`2026-12-06`
- **完成度 [0-100]**：（待验收打分 0-100）
- **交付回执**：（2026-12-06 17:02，FeiTuGameWorld 已全部完工自检全绿，严格未执行 `git commit / push`、零物理删除）1）**钢骨村 5 栋可探索建筑与防卡死室内外无缝切换**：新增 `src/sim/SteelboneVillageBlueprint.js` 与 `src/sim/BuildingCollisionAndZoneSystem.js`，将区块 `0,0` 升级为「钢骨村 · 03 号掩体聚落区」，落盘 `B01~B05`（严格零重叠、门洞 `≥2.4m`、室内通道 `≥2.2m`、广场篝火/719 深红窄旗、17 座石坟 `InstancedMesh`），实装 2.5D AABB 切向滑移碰撞、`dt<=0.05s` 防穿墙、`B01` 1.1s 不可重入防爆门旋开、`B04` 东侧单向内锁暗门、`B03` 北侧破窗翻越、`B05` 西侧斜坡登顶 `3.56m` 二层与 `tower_floor_2` 消隐、`ZoneAtmosphereVolume` `0.3s` 滞回 + `0.6s` 阻尼雾效/光照/手电开关、相机防穿墙回拉与 `onOriginShifted` 完整平移；2）**15 处室内探索点与 4 档确定性防 SL 奖励系统**：新增 `content/data/LootRewardTable.csv`（4 档白/绿/蓝/紫 18 条，每档与 4 风险池权重严格 = 100，接入 `tools/build-data.mjs` 编译至 `LootRewardTable.bin` / `WastelandTables.js`）、补齐 `EnemyCombatTable.csv` 辐射蟑螂 `1003` 与 MK-4 机器人 `1004`（正面减伤 40% / 绕背 `×1.8`）；新增 `src/sim/DeterministicLootSystem.js`（调用 `FTCommonTools/core-math/DeterministicRandomGenerator.js` 零 `Math.random()` 防 SL、状态机防重复拾取、连开 3 空/白箱保底升蓝 `+25` 合金），接入 15 处探索点（含 `B01` 终端休整、`B02` 整备台、`B03` 猎犬伏击与 `B05` 哨台视野解锁）；3）**零拷贝 `SharedAssets` + `--no-commercial` 零 404 回退 + 跨端 HUD**：新增 `src/render/SharedVillageAssetLoader.js` 与 `src/render/SteelboneVillageBuilder.js`（通过 `/__asset-availability.json` 门禁实现 `--no-commercial` 零 `/shared-assets/*` 请求，挂载 3 件 `Forma` GLB + 19 件 Synty 废土道具 + WebP 图集 `flipY=false/SRGBColorSpace`，零引用 `06_B`）；升级 `index.html`/`style.css`/`ApocalypseHudController.js` 替换全部 Emoji 为内联 SVG、新增品质色条开箱卡片 `#hud-loot-toast` 与非阻塞叙事字幕，修通 `390×844` 竖屏顶栏防撞车与 0 横向溢出；4）**全量验证绿灯**：Node 全量单测 **20/20 PASS（180ms）**、全仓 26 份 JS/MJS `node --check` 0 错、`git ls-files` 商业媒体 = `0`；QA 官方 `qa-automation-toolkit` `gate`（**0 违规/79 文件**）+ `smoke` 正常 & `--no-commercial` 双模式双视口（`1280×800` & `390×844`）全 PASS（FPS `59.9~60`、0 ConsoleErr、0 PageErr、0 HTTP>=400、横向溢出 `0px`）；独立 E2E CDP 实测双模式均成功验证 `B01` 防爆门进出、`B03` 屋顶消隐/手电/开箱奖励卡片/伏击猎犬与 `390×844` 顶栏零碰撞（`vitalsRight=191 < econLeft=199`, `bannerTop=86 > topMaxBottom=80`）；已更新同步档案并向 `inbox-PM.md` 投递 `[PENDING] T-20261206-026` 提请验收。

## 评价（SWOT）
（待发起人验收后按 SWOT 填写评价与建议）
