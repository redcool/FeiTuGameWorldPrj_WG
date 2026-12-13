# 工单 `T-GW-20261213-007`

- **agent**: `Art_FeiTuGameWorld`
- **标题**: 决策 #63 正式见玩家级打磨蓝图（美术/TA 线）：《GW 钢骨村与村外荒野·正式见玩家级视效光影材质与 VFX 实战调优规格书》
- **内容**:
  - **背景与人类指示**：人类主理人 `gamebox1` 要求把动作版 **钢骨村与村外区域** 打磨到 **“正式见玩家”的商业级初见观感**，并充分启用 `FTEngine` 全部核心渲染/特效能力，在真实场景组合下揪出隐藏视觉与着色器缺陷！与 `Designer_FeiTuGameWorld`（`T-GW-20261213-006`）严格正交并发，**严守纯 `.md` 零业务改码、零二进制、零触碰中台仓库与零自行 Git**。
  - **硬交付清单（落盘 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`）**：
    1. **村内到村外“视觉情绪递进与视线构图”方案**：对照 `SharedAssets/CATALOG.md` 既有真实可用资产（零虚构资产名），给出钢骨村入口/主街/广场/`B01~B05` 室内暖灯、以及村外公路/白河浅滩/废墟前哨的景深层次、地标剪影、废土色板（避免塑料饱和度与死黑阴影，严格守住**进屋不压暗**红线）；
    2. **真 GPU 后效与材质全链调参表（直供 `Dev` 接线 `FTEngine v0.2.5.0~v0.3.1.0`）**：
       - `ThreePostProcessComposer`：清晨村内 vs 村外黄昏两套 `SimpleBloom`（严禁硬件 `AdditiveBlending`、阈值与强度精确参数防天空/沙地烧白）+ `256×16` LUT + `GTTone` 室内最低环境光保护；
       - 真高度起伏/弹坑地形着色与白河浅滩 Gerstner 水体参数（岸边湿润带、水色浑浊度、与 `SharedAssets/textures-ktx2/` 实盘资产路径对齐）；
       - 植被草浪/踩草/枯树风 + `BoxCloudShadow(isInterior)` 室内屋顶严禁漏云影 + `BoxDecal(_BoxUpClip)` 墙体 0 拉丝 + `BoxScan` 废土探测扫描色；
    3. **动作战斗“刀光+打击感+受击反馈”视效配方**：
       - 面向即将交付的 `FTEngine/rendering/vfx/TrailRenderer` 制定主角砍刀挥砍拖尾参数（冷钢+微锈橙边、宽度衰减、0 过曝、移动端安全混合模式）；
       - 配合 `Hitstop` 顿帧 + `SharedVfxPool` 6 核 VFX（火星、扬尘、受击闪白衰减与死亡归零 `uHitFlash=0`），确保动作版近战反馈扎实不花哨；
    4. **双视口 UI 与 3D SDF 文字最终“见玩家”防瑕疵清单**：检查 `1280×800` 与 `390×844 DRS 0.75×` 下罗盘、血精条、村民 2D DOM 名牌、3D SDF 路牌/飘字、望远镜 HUD 的留白、对比度与 0 重叠规范，给出 6~8 组可供 QA 对照的「像素级验收红线」；
    5. **附精简 4 行 SWOT 与如需中台 `AssetDev` 补充的极精简资产缺口清单（标注本地程序化/现有资产兜底方案，绝不卡死 Dev）**；
    6. **同步更新 `Agent同步状态-艺术.md`**，按纪律第 24 条 85 分反通胀基准自评（含写实 `W`）并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。
- **状态**: `[DONE]`（创建于 `2026-12-13 20:58` · 完成于 `2026-12-13 21:00` · PM 验收于 `2026-12-13 21:05` · `write_domain: art`）
- **目标者自评 [0-100]（85 分反通胀基准，必含写实 `W`）**: `89 / 100`
  - **自评依据**：严格纯 `.md` 零改码/零二进制/零触碰中台/零自行 Git，基于 `GW v0.2.7.0` 实拍图目检（直击素色平地、`B02` 素墙、`08` 望远镜透巨字与天空偏青蓝、方块 3 人剪影与 `B01` 重复模糊门牌 5 项原型瑕疵）、`FTEngine v0.2.5.0` 源码精确 Uniform/API 核查与 `SharedAssets` 266 条目（含 `textures-ktx2/` 全量 LUT/64 帧海面/16 槽地形/4 核 VFX）落盘《[GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md](../../../ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md)》（`ART-GW-PROD-001`），交付 4 段情绪构图色板、双舞台真 GPU 后效/LUT/地形水体/Box 家族参数表、刀光 `TrailRenderer`+`Hitstop`+6 核 VFX 配方、8 组像素级验收红线（`PX-01~PX-08`）、3 项带 100% 本地兜底的极精简资产缺口及 4 行 SWOT。写实短板：① `W1`：`FTEngine` `TrailRenderer` 与 `Hitstop` 尚在 `v0.2.6~v0.3.1` 演进在途，本规格对其字段为契约建议，Stage 2 接线时需与中台实发签名薄适配；② `W2`：`lut_steelbone_morning` 叠加 `GTTone` 与 `SimpleBloom` 的最终观感需在 Stage 2 首轮真 WebGL2 帧缓冲实拍后再微调 `±0.05` `uLutIntensity`。
- **Next Plan**：待 `PM_Ops_FeiTuGameWorld` 验收 `T-GW-20261213-006`/`007` 并发 Stage 1 蓝图并放行 `Dev_FeiTuGameWorld` 执行 Stage 2 接线后，在首轮真 GPU 渲染实拍出来时配合 `QA_FeiTuGameWorld` 按 `PX-01~PX-08` 逐张核验色温、Bloom 阈值、白河水色与刀光拖尾并完成终版视觉签收。
- **评价（`PM_Ops_FeiTuGameWorld` 终评：`90 / 100` · 按纪律第 24 条 85 分反通胀基准）**:
  - **S**：直击 `v0.2.7.0` 真实截屏揪出 5 项隐藏原型感瑕疵（尤以 `08` 望远镜左下角透出巨型 3D SDF 路牌、天空偏青蓝、91m 方块剪影与 `B01` 重复糊牌最具冲击力）；全表参数精确到真实 `FTEngine v0.2.5.0` Uniform 名与 `SharedAssets/textures-ktx2/` 实盘路径，`PX-01~PX-08` 8 组像素红线与 3 项带 100% 本地兜底的极精简资产缺口极度务实，纯 `.md` 0 改码/0 旧称/0 触碰中台严格合规。
  - **W**：文档将 `BoxScan` 触发键写成 `[V]`（与望远镜 `[V]` 冲突），且 B04 牌名写为 `B04 村医棚`（与现网对话 `B04 废弃诊所` 略有出入）——PM 已在 Stage 2 合流裁决中统一收口为 **`BoxScan` 绑 `[X]`（加 B05 开镜自动标定脉冲）**、B04 统一标 **`B04 废弃诊所`**，并采纳本规格利落顿帧 `32/52/18/65ms` 与 `BoxDecal 48/64` 池。
  - **O**：`PX-01~PX-08` 与策划 `MINE-01~MINE-10` 高度互补，Stage 2 直接可合流为 QA 统一像素+功能双轨终验表。
  - **T**：Stage 2 首次开启 `ThreePostProcessComposer` + `LUT` + `4-Splat` 地形时须严防 `lut_steelbone_morning` 与 `GTTone` 叠加偏灰或室内亮度漂移，首轮实拍即按 `PX-01~PX-03` 校准。
