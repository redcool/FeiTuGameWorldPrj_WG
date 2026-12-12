# 角色周记忆摘要 — `QA_FeiTuGameWorld`（2026-12_W2 · 项目 FeiTuGameWorld（FeiTuGameWorld/SimpleFileBrain））

> **覆盖日期**：2026-12-08 ~ 2026-12-12（共 5 天 · 14 份原档） · **涉及版本**：v0.2.0.0 / v0.2.1.0 / v0.2.1.1 / v0.2.2.0 / v0.0.1.7 / v0.2.2 · **实测**：28/28 PASS / 33/33 PASS / 39/39 PASS / 11/11 PASS

## 本周核心交付
- `2026-12-08` `T-GW-20261208-002` 工单：决策 #30——`FeiTuGameWorld` 首轮「连续截屏全维度体验体检」（场景/角色/UI/特效/玩法/剧情）（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_连续截屏全维度体检报告_v0.2.0.0.md`）
- `2026-12-08` `T-GW-20261208-006` 工单：FeiTuGameWorld v0.2.1.0 自玩挑毛病第 1 轮（全动线真机实玩 + 12~20 帧连续截屏 8 维找茬）（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_自玩挑毛病第1轮_v0.2.1.0全动线8维找茬.md`）
- `2026-12-08` `T-GW-20261208-008` 工单：决策 #33 自玩挑毛病第 2 轮复测清零——`FeiTuGameWorld v0.2.1.1` 同位帧销号与 8 维无盲区终验（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_自玩挑毛病第2轮_v0.2.1.1复测清零.md`）
- `2026-12-08` `T-GW-20261208-005` 工单：决策 #29/#30——`FeiTuGameWorld v0.2.1.0` 九项实机硬门禁与连续截屏终验（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-08_v0.2.1.0九项硬门禁与连续截屏终验.md`）
- `2026-12-09` `T-GW-20261209-001` 工单：决策 #34——`FeiTuGameWorld v0.2.2.0` 独立自玩挑毛病与清零终验（共享 VFX / 4 件新烟火气 Forma / SP-13~SP-18 / 零回归）（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_自玩挑毛病_v0.2.2.0终验.md`）
- `2026-12-09` `T-GW-20261209-003` 工单：决策 #34——`FeiTuGameWorld v0.2.2.0` 第 2 轮同位帧极速复测清零（销号 `SP-19 ~ SP-23`）（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_自玩挑毛病第2轮_v0.2.2.0极速清零.md`）
- `2026-12-09` `T-GW-20261209-008` 独立工单 · T-GW-20261209-008（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.3.0_R2同位帧极速清零.md`）
- `2026-12-09` `T-GW-20261209-006` 独立工单 · T-GW-20261209-006（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.3.0六条人类专项硬门禁实机终验.md`）
- `2026-12-09` `T-GW-20261209-011` 独立工单 · T-GW-20261209-011（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-09_v0.2.4.0特色钢骨村5项亮点与零回归实机终验.md`）
- `2026-12-10` `T-GW-20261210-002` 独立工单 · T-GW-20261210-002（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-10_圆桌评审M-20261210-001_GW视角PhaseF硬门禁与回归风险意见.md`）
- `2026-12-11` `T-GW-20261211-006` 独立工单：T-GW-20261211-006（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_圆桌评审M-20261211-001_GW测试视角Arch20大重构意见.md`）
- `2026-12-11` `T-GW-20261211-002` 独立工单 · T-GW-20261211-002（`2026/12/W2/agents/QA_FeiTuGameWorld/QA_FeiTuGameWorld_2026-12-11_v0.2.5.0_FTEngine32渲染管线与弹簧臂Dither及FTEditor2终验.md`）

## `[PINNED]` 关键决策与红线
- [PINNED] **S（优势）**：19 张独立高清实拍 + 量化遥测全量 `read_file` 目检，完整补齐翻滚中帧/起身 `0.000m` 防滑步连拍、B01 西柱 1 帧瞬切 `11.5m→1.496m`、完整爬梯→5.0× 望远镜标定张远 `0 Uncaught` 及高台自由落体→落地缓冲铁证，决策 #29 11/11 硬门禁 + 4/4 P0 止血 + 双模…

## 未清零技术债（W）
- **W（不足）**：...
- **W（不足）**：正如自评所述，本轮尚未实拍 B04 东侧单向暗门拔闩开合与连续死亡复活经济边界，将在第 2 轮复测顺手补齐；此外未把 10 项 P1 进一步标注“源码建议行号”。
- **W（不足）**：待验收
- **W（不足）**：`1,0` 公路与 `2,1` 白河断桥村外 DrawCalls（`139~147`）已发现回升但尚未在单测层面锁定村外上限阈值（属非阻断 P2 观察项）。
- **W（不足）**：正如自评所述，本轮尚未对 B03 建筑招牌单拍近景特写，将在 r2 极速复测顺手补拍。
- **W（不足）**：正如自评所述，本轮聚焦快速同位销号，尚未覆盖 5 分钟级长时跨区块往返跑图显存压测。

---

<!-- HUMAN_PINNED_NOTES_START -->
（人类或 PM 可在此手写补充置顶备注，脚本重复覆盖重算时将原样无损保留本区块）
<!-- HUMAN_PINNED_NOTES_END -->
