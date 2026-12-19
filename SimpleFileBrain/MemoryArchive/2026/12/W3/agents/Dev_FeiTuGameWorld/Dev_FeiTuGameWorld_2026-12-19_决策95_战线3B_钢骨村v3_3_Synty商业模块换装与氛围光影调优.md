# 工单 `T-GW-20261219-012` — 钢骨村 `v3.3` Synty 商业模块 1:1 吸附换装 + Three.js FPS 级氛围光影调优（`?scene=steelbone_v3_synty`）

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: 决策 #95 战线 3B · 消费 `SharedAssets/synty-boundaries.json`（54 件商业模块）与 `v3.2` 43 处锚点完成钢骨村 1:1 商业资产换装 + 废土氛围光影大跃升（附同机位白盒 vs Synty 对比展板与 MP4）
- **发起方**: `PM`（战线 1 `synty-boundaries.json` 与战线 3A `v3.2` 功能白盒均已全绿就绪 · **Tier B 敏捷直出模式，稳守 `v0.5.2.0` 与 `v3.2` 白盒双双零回归！**）
- **创建时间**: `2026-12-19 13:14`
- **写域**: `code`（严格独占 `FeiTuGameWorld/`，严禁触碰中台仓库、商业二进制严禁入 Git、绝禁关闭人类 Chrome！）

## 核心原则（人类主理人亲定）
- **美术严格服从白盒碰撞与动线**：直接复用 `v3.2` 全部可玩骨架（3 条可攀爬制高点与 `B01→E03` 屋顶木栈道、12 栋可入建筑门洞、`1.15m/2.3m` 交火掩体、`[E]` 16 处拾取、`[G]` 四类关卡语义层与地下 `U1~U5` 全通），绝不因换皮破坏可达性或卡视角！
- **数据驱动、零硬编码拍脑袋**：动态读取 `/shared-assets/synty-boundaries.json`（54 件 `APOCALYPSE 22 + Dungeons 16 + Nature 16`），严格使用每件资产的 `aabb.size / minY / pivotOffset` 与 `GreyboxV3AnchorExport` 43 处锚点 1:1 贴地吸附（`--no-commercial` 或资产缺失时零报错自动回退 `v3.2` 白盒几何）。

## 硬性交付清单

1. **独立入口与模块化架构（新建 `src/world/synty-v3/`，每文件 `<= 420L / 0 空 catch`）**：
   - 提供 `?scene=steelbone_v3_synty` 与纯 CRLF **`startSyntyV3.bat`**（双击直达商业换装版钢骨村，默认 `v0.5.2.0` 主游戏与 `?scene=steelbone_v3_greybox` 白盒 100% 保留零退化，支持按 `[V]` 键在运行时一键切换「Synty 商业美术 / `v3.2` 功能白盒」实时对比！）；
   - 通过 `SyntyBoundarySnapper.js` 读取 `/shared-assets/synty-boundaries.json` 完成 **4 大区域 1:1 商业资产换装**（全程复用 GLB 克隆 / `InstancedMesh` 控 DrawCall）：
     1. **马蹄断崖与山谷坡地（彻底消灭平直“我的世界阶梯方墙”！）**：沿断崖边界与坡地密集错落拼装 `Nature` 商业岩壁/洞口/巨岩/枯树（`SM_Rock_Wall_01`、`SM_Rock_CaveEntrance_01`、`SM_Rock_Cluster_Large_01`、`SM_Tree_Dead_01`、`SM_Tree_Stump_01`），形成有机雕塑感废土山坳；
     2. **地上 12 栋建筑、东门防线与街头掩体**：用 `APOCALYPSE` 模块（`SM_Bld_House_01`、`SM_Bld_Quarantine_Tent_01` 对应 `B04` 诊所、`SM_Bld_Bunker_Wall_Concrete_x2_01`、`SM_Bld_Bunker_Wall_Caution_Door_01`、`SM_Prop_Wall_Quarantine_BarbedWire_02`、`SM_Prop_Car_Wrecked_Stack_01` 等）按 `v3.2` 锚点换装外立面/门防/废车掩体，同时保证所有进屋门洞、`B01→E03` 栈道与 `B05` 哨塔登顶路线畅通无阻；
     3. **地下 `U1~U5` 巨鼠巢穴管廊**：全面换装 `Dungeons` 石拱门/拱顶/铁栅门/阶梯/排水暗渠（`SM_Env_Wall_Archway_01`、`SM_Env_Ceiling_Arch_01`、`SM_Env_Door_Bars_01` 对应 `VISTA-1/2` 与 `U5` 窥视栅、`SM_Env_Stairs_01`、`SM_Env_Sewer_Canal_Drain_01`）；
     4. **自然废土沙砾地表与微细节**：在 Synty 模式下用自然低频废土沙土/干裂路基/排洪沟石岸材质替换 `1m` 棋盘格贴图（按 `[V]` 切回白盒仍显示清晰 `1m` 棋盘格）。

2. **Three.js FPS 级氛围光影与对比度调优**：
   - 接入已有 `FTEngine v0.6.5.1`（`SH16` GI + `PMREM` IBL + `2048` 清晰阴影），调出**高辨识度商业废土残阳氛围**：暖琥珀斜射主阳光（清晰长投影拉出建筑/岩石硬切面明暗交界）+ 冷灰蓝阴影暗部补光 + 室外暖沙尘距离雾（`FogExp2`）+ 地下冷湿暗青雾与 `U4` 顶天窗戏剧性光柱，告别平亮发灰！

3. **性能、门禁与硬核前后对比双证（⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe` / 零自行 Git）**：
   - 性能基线：地上峰值 `<= 95 DC`（尽量向 `<= 80 DC` 优化）、地下 `<= 50 DC`、峰值 `VRAM <= 115 MB`、`consoleErrors=0 / pageErrors=0 / 404=0`；
   - `npm test` 全绿（新增 `TC-SYNTY-V3-01` 校验 `synty-boundaries.json` 解析、43 锚点吸附无悬空/无堵门与 `--no-commercial` 降级）、`gate` 0 违规、`dist-web/` 中 `startSyntyV3.bat` / `startGreyboxV3.bat` / `editor/` 严格 `0 B` 剥离；
   - 使用隔离 Chromium 产出并亲眼 `read_file` 复检：
     * **`tmp/synty-v33-verify/01_v32_greybox_vs_v33_synty_4way_compare.png`**（`2400×1350` 4 组同机位左右对比：左=`v3.2` 白盒 vs 右=`v3.3` Synty 商业实景——① 全谷俯瞰 ② 东大门主干道视野 ③ `B01` 屋顶栈道俯瞰 ④ 地下 `U4` 拱廊天窗厅）；
     * **`tmp/synty-v33-verify/02_synty_v33_walkthrough.mp4`**（`<= 12 MB` H.264，实录东门视野 → 穿废车掩体 → 攀上 `B01` 屋顶木栈道 → 按 `[V]` 实时切换白盒/Synty 对比 → 下地下 `U1→U4→U5→东门` 全通）；
   - 完工向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261219-012-DEV`。

## 状态
- **status**: `[DISPATCHED]`
- **completed_at**: 待定
- **score**: 待评（0-100）

## 评价（SWOT）
- 待完工验收后填写。
