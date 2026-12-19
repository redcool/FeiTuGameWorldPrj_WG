# 角色周记忆摘要 — `Dev_FeiTuGameWorld`（2026-12_W3 · 项目 FeiTuGameWorld（FeiTuGameWorld/SimpleFileBrain））

> **覆盖日期**：2026-12-08 ~ 2026-12-19（共 11 天 · 50 份原档） · **涉及版本**：v0.2.1.0 / v0.0.1.7 / v0.2.0.0 / v0.2.4.0 / v0.2.2.0 / v0.2.4 · **实测**：33/33 PASS / 39/39 PASS / 98/100 PASS / 43/43 PASS

## 本周核心交付
- `2026-12-08` `T-GW-20261208-001` 工单：决策 #29 Phase 2——`FeiTuGameWorld v0.2.1.0` 九项实机体验根治（魂系零眩晕滚轮防穿墙相机 / 角色腿部武器 NPC / 翻滚防滑步+爬梯+下落动作 / 室内零闪烁与保持亮度）（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.1.0魂系相机与角色控制器及九项实机体验根治.md`）
- `2026-12-08` `T-GW-20261208-007` 工单：决策 #33 自玩挑毛病第 1 轮派修——`FeiTuGameWorld v0.2.1.1` 清零全部 2 项 P0 与 10 项高体感 P1（`SP-01 ~ SP-12`）（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.1.1自玩挑毛病P0与高体感P1全量消杀.md`）
- `2026-12-08` `T-GW-20261208-009` 工单：FeiTuGameWorld v0.2.2.0 MVP 迭代（同步 FTEngine v0.0.1.9 + 接入 4 件新烟火气 Forma + 清剿 SP-13~SP-18 与首波玩法深化）（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-08_v0.2.2.0_MVP接入共享VFX与钢骨村4件烟火气Forma及清剿SP13至18.md`）
- `2026-12-09` `T-GW-20261209-002` 工单：决策 #34 自玩定向热修——`FeiTuGameWorld v0.2.2.0` 清零 `SP-19 ~ SP-21`（3 项高体感 P1）并顺带收口 `SP-22 / SP-23`（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.2.0热修SP19至23清零.md`）
- `2026-12-09` `T-GW-20261209-005` 独立工单 · T-GW-20261209-005（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.3.0接入FTEditor与ai-kit寻路及根治5类实机反馈.md`）
- `2026-12-09` `T-GW-20261209-007` 独立工单 · T-GW-20261209-007（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.3.0热修SP24至26清零.md`）
- `2026-12-09` `T-GW-20261209-010` 独立工单 · T-GW-20261209-010（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-09_v0.2.4.0深度打磨动作版特色钢骨村与强化罗盘指引.md`）
- `2026-12-11` `T-GW-20261211-005` 独立工单：T-GW-20261211-005（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_圆桌评审M-20261211-001_GW研发视角Arch20大重构意见.md`）
- `2026-12-11` `T-GW-20261211-001` 独立工单：T-GW-20261211-001（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_接入FTEngine_v0.0.1.32完全体与FtWorldRenderPipeline及零穿面弹簧臂.md`）
- `2026-12-11` `T-GW-20261211-003` 独立工单 · T-GW-20261211-003（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-11_v0.2.5.0_热修SP28_Agent视口黑屏与按钮蒸发及SP27张远问号.md`）
- `2026-12-12` `T-GW-20261212-005` 独立工单：T-GW-20261212-005（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-12_决策57_PhaseJ1_v0.2.6.0_接入FTEngine_v0.1.9.1与31旧路径清零及PhaseI实装.md`）
- `2026-12-12` `T-GW-20261212-003` 独立工单：T-GW-20261212-003（`2026/12/W3/agents/Dev_FeiTuGameWorld/Dev_FeiTuGameWorld_2026-12-12_圆桌评审M-20261212-002_PhaseI后演进与v0190接入意见.md`）

## `[PINNED]` 关键决策与红线
- [PINNED] 人类 `gamebox1` 拍板决策 #39：**暂不急推进村外后续剧情发展，继续把钢骨村打磨到精品水准！** 并明确指出 `FeiTuGameWorld` 应吸收 RPG 钢骨村广受好评的亮点（四面围合关卡、更丰富 NPC、室内暖色头灯、空中微尘、清晰罗盘指引），同时保持动作版钢骨村的立体攀爬探索特色！
- [PINNED] **发起人**：`PM`（顶层总控 PM · **决策 #57 Phase J-1**：按 `M-20261212-002` 5/5 全票定案全面升级接入 **`FTEngine v0.1.9.1`**！）
- [PINNED] **标题**：决策 #57 `Phase J-1`：`FeiTuGameWorld v0.2.6.0` 通过 `sync-ft-engine v2` 全面升级接入 `FTEngine v0.1.9.1`（31 处旧路径清零 + Phase I 渲染/3D SDF + Stage R3B AI 6 件套 + `window.__ftProfiler` v2）
- [PINNED] **标题**: `[P0·决策#64 夜班 Round 3 Step C 终验封版] FeiTuGameWorld v0.2.8.2：轻量同步 FTEngine v0.3.5.0 最终收官版并实机确认 0/0/0 零回归`
- [PINNED] **背景**：中台已封版 **`FTEngine v0.3.5.0`（`14c9503`, `287/287 PASS`, `0 P0 / 0 P1 / 0 P2`）** 一次性清零 Round 3 会诊全部 6 项尾瑕（`R3-DEF-01..06`），顶层 `PM` 已初验 PASS，中台仓现冻结洁净零竞态！本单为 **决策 #64 最终极速验证收官单…
- [PINNED] **标题**: `[P0·决策#68 Wave 2·双轨大升级] FeiTuGameWorld v0.2.10.0：sync 同步 FTEngine v0.4.3.0 拆垫片 + 按 06 正典志统一全村 NPC 槽位 + 接入 25 件 Synty 废土试用场景套件（逻辑 slot_id 解耦）`

## 未清零技术债（W）
- **W（不足）**：8 张自检截图未涵盖翻滚中帧/起身帧双连拍与落地 `LAND` 帧实图；序章主角背部红披风仍常驻（策划已排至 `v0.2.4.0` 改为白河 Boss 夺回后解锁）；竖屏虚拟摇杆未顺手落地（按 PM 裁决延至 `v0.2.2.0`）。
- **W（不足）**：`390×844` 竖屏触发蓝/白奖励 Toast 时（截图 `11`）卡片横跨画面中下部偏宽，可请 QA 第 2 轮实测确认其短暂自动淡出是否会短暂遮挡主角脚底；此外 5× 远景 3 人剪影偏低面简化（近看朴素，中远距辨识度良好）。
- **W（不足）**：正如自评所述，人形天启抹杀者 `BoneTexture` 皮肤暂仍走自身 `uHitFlashWeight` 尚未与 `WastelandMechWeathering` 四参做旧材质合流；需由独立 QA 重点核验 `390×844` 竖屏新增动态指南针与区域横幅/字幕叠放间距及 4 件新 Forma 碰撞边界。
- **W（不足）**：新增背靠背双面路牌令稳态 DC 仅增 `+1`（`98/87`），无明显短板；唯一待确认项为经独立 QA r2 实跑复核后放行。
- **W（不足）**：实拍 `06_chenjie_escort_to_b04.png` 与 `telemetry.json` 中护送中段 `npc_traveler_woman` 与 `npc_zhang_yuan` 间距偏近（约 `0.12m` 有轻微肩部贴近），且自检截图停在 `step_escort_to_clinic` 中段尚未实拍陈姐与 3 人最终跨过 `B04`…
- **W（不足）**：`02_sp24_25_b04_clinic_spread_and_prompt.png` 可见 B04 诊所内尚存一只常规探索期巡逻辐射蟑螂，虽不影响剧情流程但后续 `v0.2.4.0` 可考虑在张远一行入驻诊所后将 B04 室内杂兵自动清退以增强安全屋沉浸感。

---

<!-- HUMAN_PINNED_NOTES_START -->
（人类或 PM 可在此手写补充置顶备注，脚本重复覆盖重算时将原样无损保留本区块）
<!-- HUMAN_PINNED_NOTES_END -->
