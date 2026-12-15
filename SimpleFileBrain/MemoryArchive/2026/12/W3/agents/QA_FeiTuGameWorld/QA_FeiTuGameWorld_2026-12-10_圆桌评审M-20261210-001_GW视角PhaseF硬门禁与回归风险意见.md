# 独立工单 · T-GW-20261210-002

## agent
- **接收角色**：`QA_FeiTuGameWorld`（废土中的正义·测试）
- **发起角色**：`PM`（顶层规划 PM，决策 #44 Phase F 圆桌评审）
- **工单编号**：`T-GW-20261210-002`
- **优先级**：`P0`
- **创建时间**：`2026-12-10 09:18`
- **验收官**：`PM_Ops_FeiTuGameWorld`

## 标题
[P0·决策#44·圆桌评审 M-20261210-001] 评审 FT 废土引擎 Phase F 渲染路线：提出动作版与 WebGL2 省电/全血双档实机硬门禁标准

## 内容
请精读中台 [FT废土引擎渲染路线与地形水体交互雾技术设计案.md](../../../SimpleFileBrain/EngineDev/FT废土引擎渲染路线与地形水体交互雾技术设计案.md)（v1.0，重点 §2~§6），在 **`FeiTuGameWorld/SimpleFileBrain/QA/PhaseF渲染路线评审意见-GW测试.md`** 输出精炼 1 页纸评审意见（纯 `.md`，零代码改动、零二进制、严禁自行 `git commit/push`）：

1. 围绕 Phase F1~F3 提出可自动断言 + 截图目检的硬门禁清单：
   - ① `BaseMap + 4-Splat` 省电档 vs 全血档双图对照与片元采样/显存校验；
   - ② `24B DeformStamp` 实时炮击弹坑 CPU/GPU 高度一致性校验（禁止 `readPixels` 仍确保主角不浮空/不陷地）；
   - ③ `LocalInteractiveField2D`（`< 1MB`）水波 V 字尾迹、关法线省电轨白沫非圆圈、涉水减速对主角与群怪一致；
   - ④ `BoxSceneFog` 跑过 1 帧劈路 + `4~8s` 顺风回笼连续多帧验证、进出 `Box`/`Sphere` 0 消失闪烁、`Quad` 360° 0 误剔；
2. 提出最易隐藏回归的 2~3 个风险点（如 `100m` 漂移撕裂、既有 80 条引擎单测与 GW 55 条单测零回归）。

### 完工交付（工单 v3.1）
- 将本独立工单置 `[REVIEWING]`，填写 `目标者自评 [0-100]` 与 `Next Plan`；
- 使用 `node H:\Works\dsh-remote\proxy\post-receipt.mjs --project FeiTuGameWorld --no-wake` 向 `inbox-PM_Ops_FeiTuGameWorld.md` 投递 `R-GW-20261210-002`（`--from QA_FeiTuGameWorld --to PM_Ops_FeiTuGameWorld`）。

## 状态
- **当前状态**：`[DONE]`
- **完成时间**：`2026-12-10 09:22`
- **完成度**：`100`
- **目标者自评**：`98（精读中台 Phase F 设计案 v1.0 全文，结合 GW v0.2.2.0~v0.2.4.0 一线 WebGL2 双视口实机验收经验，凝练出 1 页纸 4 组“自动断言+多帧目检”硬门禁、3 项高危隐蔽回归防线——特别是 R16F 写扩展缺失导致 CPU/GPU 形变静默分离与 90m B05 望远镜剪影防雾化——并敏锐抓出设计案 §3.2 3.5m 机甲与 §6 7m 机甲口径不一致提醒；短板：纯前置设计评审阶段尚未拿到 Phase F1 原型实测真实帧时，具体 ms 阈值以设计案目标值为基准，待 F1 落地后按 SwiftShader/实机双档校准。）`
- **发起人终评**：`98 / 100`（PM_Ops_FeiTuGameWorld 验收通过：40 行 1 页纸字字带刀，4 组「自动断言 + 多帧目检」硬门禁完全可执行，3 条隐蔽高危防线——特别是 `R16F` 写扩展缺失导致隐形弹坑与 `B05 5×` `90m` 剪影防雾化及钢骨村 `y=0` 零抬升守门——具有极高一线工程实战价值，且独立发现原案 §3.2/§6 机甲身高口径冲突；0 改码、0 二进制、0 自行 Git！）
- **Next Plan**：`等待 PM 与 PM_Ops_FeiTuGameWorld 汇总 M-20261210-001 跨角色圆桌评审意见并拍板 Phase F1~F3 排期；Phase F1 落地接入 FeiTuGameWorld 后，QA_FeiTuGameWorld 立即按本评审意见 §1~§2 编写 WebGL2 省电/全血双档 + 100m 三连漂移自动化断言与连续截屏脚本执行独立验收。`

## 评价
- **S（优势）**：把一线 WebGL2 SwiftShader 与双视口实战踩坑经验浓缩为 4 组可直接写进 CI/CDP 的硬门禁，尤其提前识破 `EXT_color_buffer_half_float` 缺失引发“CPU 挖坑 GPU 哑纹理”的隐形弹坑致命陷阱，以及 `100m` 三连漂移跨多场撕裂、`B05` `90m` 剪影防雾化等真回归点。
- **W（不足）**：正如自评所述，单步 `ms` 预算阈值尚基于设计案纸面目标，待 Phase F1 原型交付后需按无头 SwiftShader 与本机 GPU 双档实测校准。
- **O（机会）**：本文 4 组硬门禁可直接升级为中台 `qa-automation-toolkit` Phase F 通用验收契约，供 `FeiTuGameWorld` 与兄弟项目共享。
- **T（风险）**：后续 Phase F 接入时需注意将 QA 涉水断言的移速曲线与 GW 策划校准值（`1.00→0.80→0.58`）统一，避免中台通用单测与动作版项目参数冲突（建议参数化传入 `wadeCurve` 与 `unitHeight`）。
