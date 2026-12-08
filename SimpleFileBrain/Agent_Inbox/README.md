# 项目工单总线协议 — 「废土中的正义」（`FeiTuGameWorld`）

> 继承中台 `../../../SimpleFileBrain/Agent_Inbox/README.md` 与 `../../../SimpleFileBrain/ProjectManager/通用工单全生命周期流转规范.md`（独立工单 v3.0：派单通知→接单查阻/`BLOCKED`→完工自评转 `REVIEWING`→发起人独立验收 `≥80` 置 `DONE` 或退回 `DISPATCHED`/连驳 `≥2` 次熔断→里程碑结项必向上回传中台 `PM_Ops`）。

## 本项目 5 席标准编组

| 角色 ID | 名称 | 平台 | 收件箱 | 同步档案 |
| --- | --- | --- | --- | --- |
| `PM_Ops_FeiTuGameWorld` | 废土中的正义·执行PM | Antigravity | `inbox-PM_Ops_FeiTuGameWorld.md` | `Agent同步状态-执行PM.md` |
| `Designer_FeiTuGameWorld` | 废土中的正义·策划 | Antigravity | `inbox-Designer_FeiTuGameWorld.md` | `Agent同步状态-策划.md` |
| `Art_FeiTuGameWorld` | 废土中的正义·艺术 | Antigravity | `inbox-Art_FeiTuGameWorld.md` | `Agent同步状态-艺术.md` |
| `Dev_FeiTuGameWorld` | 废土中的正义·研发 | Antigravity | `inbox-Dev_FeiTuGameWorld.md` | `Agent同步状态-研发.md` |
| `QA_FeiTuGameWorld` | 废土中的正义·测试 | Antigravity | `inbox-QA_FeiTuGameWorld.md` | `Agent同步状态-测试.md` |

## 跨层路由规则
- **项目内部**：工单单文件存 `FeiTuGameWorld/SimpleFileBrain/Human_AI_Sync_Info/agents/<RoleId>/`，收件箱仅写 7 行引用；由 `PM_Ops_FeiTuGameWorld` 验收评分、调度 `QA_FeiTuGameWorld` 与单口 Git 提推。
- **求助中台**：任何需要引擎/资产/世界观/工具支持的诉求，先报 `PM_Ops_FeiTuGameWorld`，由其汇总投递至 `../../../SimpleFileBrain/Agent_Inbox/inbox-PM_Ops.md`，中台 `PM_Ops` 统一排优分单后回传。
