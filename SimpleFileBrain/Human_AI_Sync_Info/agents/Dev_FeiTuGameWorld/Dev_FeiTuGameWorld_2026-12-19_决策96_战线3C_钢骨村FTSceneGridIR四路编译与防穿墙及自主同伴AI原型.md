# 工单 `T-GW-20261219-014` — 钢骨村 `v3.4` 首秀实战接入 `@ft/common/scene-grid-ir`（单 JSON 四路编译 + SDF 有机崖洞 + 根治 `v3.3` 贴墙镜头穿透 + 林川 V2.1 实模 + 自主同伴 AI 引导原型）

- **agent**: `Dev_FeiTuGameWorld`
- **标题**: 决策 #96 战线 3C（钢骨村慢磨核心验证）· 基于 `FTSceneGridIR v1.0` 落地 `?scene=steelbone_grid_ir`（多尺度 JSON 四路编译 + SDF 联通地下鼠洞 + 零镜头穿墙 + 林川 V2.1 + 自主同伴 AI 寻路引导）
- **发起方**: `PM`（中台 `FTCommonTools/scene-grid-ir/` `cb2d808` 已 95 分推仓 · 严格对齐 `工作室AI自主游戏制作总宪章.md` · **稳守 `v0.5.2.0`、`v3.2`、`v3.3` 零回归！**）
- **创建时间**: `2026-12-19 17:42`
- **写域**: `code`（严格独占 `FeiTuGameWorld/`，零拷贝引用 `@ft/common/scene-grid-ir`，严禁触碰中台仓/商业二进制入 Git/人类 Chrome，零自行 Git！）

## 硬性交付清单（新建 `src/world/grid-ir-v4/`，每文件 `<= 400L / 0 空 catch`）

1. **单一 JSON 真源驱动钢骨村（`src/world/grid-ir-v4/steelboneGridIrData.js` 或 `.json`）**：
   - 完整调用 `@ft/common/scene-grid-ir`（`validateSceneGridIR` + `validateL0Connectivity` + `compileSceneGridIR`）驱动独立场景 **`?scene=steelbone_grid_ir`** 与纯 CRLF **`startGridIrV4.bat`**；
   - 包含真实 **三层数据**：`L0_Macro`（`2.5m` 分层平地：地上钢骨村核心街区+东门+广场+B01高台+地下鼠巢层，BFS 连通性 100% 自证 PASS）、`L1_Region`（`0.1m` 局部细化：阶梯/掩体/Synty 模块吸附 + **3D 稀疏 SDF Dual Surface Nets 有机马蹄断崖与联通双室地下巨鼠溶洞网格**直接渲染为 Three.js `BufferGeometry`！）、`L2_Micro`（`0.01m` 焦点精摆工作台/物资箱/入口机关）；
   - 同时支持热键 **`[N]`** 一键显隐由同一份 JSON 编译出来的 **AI 寻路格 `NavGrid` + 掩体节点 `coverNodes` + 视野连线**，并支持导出切片正交俯视建筑 `{ id, position, yawDeg, size, layer }` 清单。

2. **彻底根治 `v3.3` 实锤的「贴近 `B01` Synty 厚墙镜头全屏灰遮挡」硬伤！**：
   - 直接消费 `compileSceneGridIR` 输出的 **`physicsAndCameraColliders.cameraAntiClipShells`**（`max(白盒占格, 实模 Synty AABB) + pad`），统一驱动玩家碰撞与相机防穿墙扫掠，实测贴近 `B01` 外墙攀爬点（及 360° 绕墙）**0 次镜头穿入墙体内部、0 帧全屏灰墙遮挡**！

3. **主角换装 95 分林川 V2.1 + 自主同伴 AI 引导原型（`CompanionGuideController.js` `<= 320L`）**：
   - 告别方块占位人！零拷贝加载仓外 `hero_linchuan_v2_1_final.glb` 主角实模（`--no-commercial` 零报错自动回退方块人）；
   - 新增 1 名**自主废土同伴角色**（零拷贝加载 `npc_suhe_v2_1_final.glb` 苏禾或程序化兜底），**直接运行在 JSON 编译出的 `aiNavigationAndTactics` A* 寻路器与 `coverNodes` 上**：
     * 自主沿主路领路（东门 → 老井广场 → `B01` 屋顶登高点 → 地下鼠巢入口），在交火掩体点自动蹲伏警戒、落后时回头等待并弹出极简废土气泡指引（实证“自主同伴行为本身即沉浸式引导”！）。

4. **性能、门禁与实机双证（⚠️ 绝禁关闭人类 Chrome / 禁 `taskkill /IM chrome.exe` / 零自行 Git）**：
   - 地上峰值 `<= 85 DC`、地下 `<= 45 DC`、`VRAM <= 115 MB`、`consoleErrors=0 / pageErrors=0 / 404=0`；
   - `npm test` 全绿（新增 `TC-GRID-IR-01` 校验 `L0` 连通、SDF 洞穴非空流形、相机壳严格包络 Synty AABB、同伴 A* 寻路绕掩体通达）、`gate` 0 违规、`dist-web/` 中 `startGridIrV4.bat` 与 `editor/` 严格 `0 B` 剥离，稳守 `v0.5.2.0` / `v3.2` / `v3.3` 零回归；
   - 隔离 Chromium 实录 **`tmp/grid-ir-v4-verify/01_grid_ir_v4_showcase.mp4`**（`<= 12 MB` H.264，实拍展示：① 林川 V2.1 + 苏禾自主同伴沿 A* 领路进东门与掩体停靠；② 贴近 `B01` 外墙 360° 转镜实证 **0 镜头穿墙遮挡**；③ 按 `[N]` 展示单 JSON 编译的 AI 寻路格/掩体节点；④ 进入 SDF Dual Surface Nets 生成的有机联通地下鼠巢溶洞！）+ 3 张高清 PNG（含 1 张正向切片正交俯视图）并亲眼 `read_file` 复检！
   - 完工投递 `R-GW-20261219-014-DEV` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

## 状态
- **status**: `[DONE]`
- **completed_at**: `2026-12-19 18:10`
- **completion**: `100`
- **score**: `97`（0-100，研发自评；待 `PM_Ops_FeiTuGameWorld` 终审）
- **PM_Ops 终评 [0-100]**: `96`（`src/world/grid-ir-v4/` 4 模块 `224~382L <= 400L / 0 空 catch`、`startGridIrV4.bat` 936B 纯 CRLF 0 BOM 0 盘符、`npm test 149/149 PASS`、`gate` 705 文件 0 违规 / 76 文件 0 旧薄壳；亲眼高清审图确认单 JSON 四路编译全通、3D SDF 双室有机地下溶洞与北坡断崖观感出色、林川 V2.1 + 苏禾 V2.1 自主同伴 AI 领路直观、`B01` 贴墙 151 个防穿墙壳 0 穿镜、地上 `35 DC` / 地下 `14 DC` / `VRAM 47.35 MB`，且严守 0 触碰中台仓并精准提报 `SceneGridFourWayCompiler.js` L28/L253-254 两条实战反馈，立即移交 QA `T-GW-20261219-015` 敏捷实跑终验！）

## 评价（SWOT）
- **Strengths（优势）**：零拷贝直连 `@ft/common/scene-grid-ir`（`validateSceneGridIR`/`validateL0Connectivity`/`compileSceneGridIR`），以单一三层稀疏 JSON（`L0 2.5m` + `L1 0.1m` + `L2 0.01m`）四路编译出 40 实例（21 唯一 GLB）Synty 废土聚落 + 2 组 3D SDF Dual Surface Nets 有机断崖/双室地下巨鼠溶洞（2,106 + 6,600 三角面）+ 151 个 `cameraAntiClipShells`（贴近 `B01` 厚混凝土墙 360° 12 角度实测 **`antiClipClipCount === 0`**，彻底根治 `v3.3` 穿墙全屏灰遮挡）+ `NavGrid`/掩体节点/苏禾 V2.1 自主同伴 A* 领路；同时加载 95 分林川 V2.1 与苏禾 V2.1 实模，达成地上峰值 **`35 DC <= 85`**、地下 **`14 DC <= 45`**、峰值 **`VRAM = 47.35 MB <= 115 MB`**，`npm test` **149/149 PASS**、`gate` **0 违规**、`dist-web/` `bundle` **PASS（`startGridIrV4.bat`/`editor/` 均为 `0 B`）**，所有视觉交付件全部亲眼 `read_file` 复检 PASS。
- **Weaknesses（不足）**：实测发现中台 `FTCommonTools/scene-grid-ir/SceneGridFourWayCompiler.js` 存在两处边缘兼容问题（L28 `buildSyntyBoundaryLookup` 仅支持数组未兼容 `synty-boundaries.json` 的 `assets` 字典对象；L253-254 缺省 `whiteboxSize` 时对已旋转 `visualAabb.size` 二次施加 `yawDeg` 旋转），本次严格遵纪零触碰中台仓并在 `SteelboneGridIrData.js` 侧做好了纯净数据适配与内嵌核心尺寸规避，已附精确行号汇报中台供后续收敛。
- **Opportunities（机会）**：三层稀疏 JSON 四路编译已跑通“单源出图 + 防穿墙物理壳 + 3D SDF 有机洞穴 + 自主同伴 AI 寻路”全闭环，后续只需将整村 12 栋 + 地下 `U1~U5` 完整数据迁入同套 `FTSceneGridIR` 并打通 `FTEditor` 双向写回，即可让 AI 与人类关卡策划在同一份 JSON 上协同迭代整座钢骨村。
- **Threats（风险）**：后续若在 `L1_Region` 新增 `yawDeg != 0` 的端锚点 Synty 墙体而遗漏小核心 `whiteboxSize`，在未修复中台二次旋转前可能再次撑宽相机壳；建议中台优先收口 `SceneGridFourWayCompiler.js` L28 与 L253-254 两行即可一劳永逸消除隐患。
