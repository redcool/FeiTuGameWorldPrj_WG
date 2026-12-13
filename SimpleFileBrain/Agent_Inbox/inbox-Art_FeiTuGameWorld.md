# 收件箱 — 废土中的正义·艺术（`Art_FeiTuGameWorld`）

> 归属项目：`FeiTuGameWorld`（独立大脑 `FeiTuGameWorld/SimpleFileBrain/`）  
> 协议说明：见 `./README.md` 与中台 `../../../SimpleFileBrain/4 通用工单.txt`（严禁抄正文，仅写 7 行引用）。  
> 跨层红线：严禁直接给中台 4 席发工单；需要引擎/资产/世界观/工具支持请统一报 `PM_Ops_FeiTuGameWorld` 转中台 `PM_Ops` 分单。

（已建档待命，按需激活随时开工）

### [DONE] T-GW-20261208-004 | [P0·决策#30] 艺术首单：先找回项目记忆，结合 QA 19 帧体检输出视觉/光照（进屋不降亮度）/UI 与特效打磨清单
- **from**: PM
- **to**: Art_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-08 16:18
- **completed_at**: 2026-12-08 18:16
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Art_FeiTuGameWorld/Art_FeiTuGameWorld_2026-12-08_制定GameWorld_MVP视觉UI与特效打磨清单.md`
- **reply**: 已完工交付 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_MVP视觉UI与特效打磨清单.md`（纯 `.md`、0 二进制、0 业务源码改动、0 自行 Git）；全面落实「进屋不降亮度」覆盖参数、消除承重柱/过梁 Z-fighting 与断桥穿地、3 步 `DC ≤ 112 < 160` H3 升级（对齐 `SharedAssets` 204 条目与 Prefab 规范，含 LOD0/双面/去 POLICE/柔红披风）、`1280×800` & `390×844` 双视口 HUD 与望远镜防重叠、6 大全池化 Three.js VFX 配方及拟转报中台 `AssetDev` 资产清单；已同步 `Agent同步状态-艺术.md` 并投递验收单 `R-GW-20261208-004` 至 `inbox-PM_Ops_FeiTuGameWorld.md`。

### [DONE] T-GW-20261212-001 | [P0·决策#55前置圆桌 M-20261212-001] 从动作版写实废土美术/TA 视角评审 Phase I 渲染全案与 3D SDF 文字（1页纸纯.md）
- **from**: PM
- **to**: Art_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-12 18:54
- **completed_at**: 2026-12-12 18:57
- **write_domain**: art
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Art_FeiTuGameWorld/Art_FeiTuGameWorld_2026-12-12_圆桌评审M-20261212-001_GW艺术视角PhaseI渲染与SDF文字意见.md`
- **reply**: ✅ 严格纯文档零改码完工（按纪律第 24 条 85 分反通胀基准自评 **`88/100`** 含 `W1~W2`，独立工单已置 `[REVIEWING]` 并填 `Next Plan`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261212-001` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 业务改码 / 0 二进制 / 0 自行 Git）：产出 1 页纸 35 行纯 `.md` 评审意见至 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/PhaseI渲染与UI评审意见-GW艺术.md`：① 明确赞同 Phase I 3 份设计案及 PM #5 拆 `I-1→I-4`，附议 PM #1/#3/#4；② 结合 `GW v0.2.5.0` 给出 `ASTC 4×4 ≤ 2 张`、双法线 Detail 收紧至 `8~16m`、4S `wrap 0.28~0.35 / #B85A42`、眼球视差列 P2、`SimpleBloom threshold=1.20` 防烧白与 `GTTone + 双 Strip LUT` 守住进屋不压暗红线；③ 排出 T1/T2/T3 实战取舍（`BoxDecal _BoxUpClip` / `BoxScan` / 室内掩码 `BoxCloudShadow` / 白河 64 帧海面 + 6 核 VFX 优先，短毛壳体限 `≤ 4` 层，战斗关 `SimpleDOF`）；④ 切分 2D DOM vs 3D SDF 职责、像素描边厚度（路牌 `0.8~1.2px` / 飘字 `1.6~2.0px`）、`38m` 淡出防糊及 4 行写实 SWOT，0 旧称/0 禁用词。

### [DONE] T-GW-20261213-007 | [P0·决策#63 Stage 1·纯文档零改码] 输出《GW 钢骨村与村外正式见玩家级视效与引擎渲染实战规格书》（真 GPU 后效/地形水体/刀光顿帧调参）
- **from**: PM
- **to**: Art_FeiTuGameWorld
- **priority**: P0
- **created**: 2026-12-13 20:58
- **completed_at**: 2026-12-13 21:00
- **write_domain**: art
- **ticket_file**: `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/Art_FeiTuGameWorld/Art_FeiTuGameWorld_2026-12-13_决策63_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`
- **detail**: 详见独立工单 `ticket_file`（与 `Designer T-GW-20261213-006` 并发，严格纯 `.md` 零改码/零二进制/零触碰中台/零自行 Git，落盘 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`，覆盖村内到村外构图色板、真 GPU Bloom/LUT、真地形/白河水体、刀光 `TrailRenderer`+`Hitstop` 配方及双视口像素验收红线，按纪律第 24 条 85 分基准自评并用 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`）。
- **reply**: ✅ 严格纯文档零改码完工（按纪律第 24 条 85 分反通胀基准自评 **`89/100`** 含写实 `W1~W2`，独立工单置 `[REVIEWING]` 并填 `Next Plan`，已通过 `post-receipt.mjs --project FeiTuGameWorld --no-wake` 投递 `R-GW-20261213-007` 至 `inbox-PM_Ops_FeiTuGameWorld.md`，0 业务改码 / 0 二进制 / 0 触碰中台 / 0 自行 Git）：落盘 `FeiTuGameWorld/SimpleFileBrain/ArtDirection/GW_钢骨村与村外正式见玩家级视效与引擎渲染实战规格书.md`（`ART-GW-PROD-001`），完整覆盖：① 村内到村外 4 段视觉情绪弧线、实盘 `SharedAssets` 266 条目零虚构锚点与 `v0.2.7.0` 实拍 5 项原型瑕疵定位；② `ThreePostProcessComposer` 双舞台真 GPU `SimpleBloom`（禁硬件加色、钢骨村 `1.20/0.24` vs 村外 `1.08/0.36`）+ `GTTone` + `256×16` 实盘 KTX2 LUT + 室内保亮 `interiorFloor=0.26`、4-Splat 真起伏/弹坑地形与白河 64 帧 JONSWAP 水体、植被风动/`BoxCloudShadow(isInterior)`/`BoxDecal(_BoxUpClip)`/`BoxScan` 全链精确参数；③ 砍刀 `TrailRenderer` 冷钢/熔橙拖尾 + `Hitstop`（32/52/18/65ms）+ `SharedVfxPool` 6 核 VFX 与死亡 `uHitFlash=0` 配方；④ `1280×800` & `390×844 DRS 0.75×` UI/3D SDF 防瑕疵（含望远镜近距路牌剔除与废除旧糊门牌）及 `PX-01~PX-08` 8 组像素级验收红线；⑤ 3 项带 100% 本地兜底的极精简资产缺口清单与 4 行 SWOT，0 旧称/0 禁用词。
