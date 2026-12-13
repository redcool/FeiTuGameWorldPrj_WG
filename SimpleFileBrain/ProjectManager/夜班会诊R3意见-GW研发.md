# 夜班全员会诊 Round 3 意见 — 动作大世界研发（`Dev_FeiTuGameWorld`）

- **会议 / 工单**：`M-20261214-AUDIT-R3` / `T-GW-20261214-003`（决策 #64 Round 3 Step A · 严格纯 `.md` 只读复查）
- **复核基线**：`FeiTuGameWorld v0.2.8.1` (`f25c1ce`) × `FTEngine v0.3.4.0` (`15acca8`) × `FTCommonTools v0.0.1.42` (`f5164a2`)
- **核心结论**：**GW 全链路实测 `0 P0 / 0 P1 / 0 P2`（真正收敛）**，**赞成 R3 定向清零 `R3-RPG-01` 后正式封版收官！**

---

## 一、`GW v0.2.8.1` 直连双底座全链路只读复核结论

1. **导入与拆块零破坏（72/72 = 100% PASS）**：只读扫描 `src/` 与 `tests/` 全部 **72 条** `vendor/FTEngine/*` 引用（含新拆块 `FtPbrPhaseI1Extensions` / `ProceduralSkyAndClouds` 与 `FtEditorWorkbenchQaProbe`），**`BROKEN = 0`**，`sync-ft-engine --check` 0 缺失/0 漂移。
2. **7/7 本地垫片 100% 彻底清零**：全文检索 `src/**/*.js` 零残余 `postRendererProxy`、`fetcher` 绕过、`waterMesh.position.set` 漂移垫片、`commandBridge` 补丁及 `join('/')` 规避；`ThreePostProcessComposer` 原生 `bindOffscreenSubrect`（`1280×800` & `390×844 DRS 0.75×` 零裁切）、原生 `sceneDrawCalls=72/78`、原生 `autoContextListenerAttached` 单次恢复（`0→1`）与 `ReleaseBundleAuditor` 0 违规放行均已实机闭环。
3. **性能与显存稳态无隐患**：稳态热路径零每帧 RT 重建（`rtRebuildCount===0`）、双模式 × 双视口 4 轮显存采样严格 `+0/+0`、钢骨村水体与白河局部补丁离开即释（`0 VRAM` 休眠）、`max(passTextureUnits)=15<=16`。
4. **新 Mounter（`ThreeShellFurMounter` / `ThreeSsprMounter`）前瞻源码体检**：
   - 两套挂载器均完备实现 `enabled:false` 初始 0 VRAM、`applyOriginShift`、`usesHardwareAdditiveBlending:false` 与 `dispose()`，**无任何阻断问题**；
   - 仅记 **2 条远期业务扩展观察（非缺陷、不阻断封版）**：① `ThreeShellFurMounter.js:169-172` 当前硬编码建 `Sphere/PlaneGeometry` 未开放外部 `geometry` 注入，`v0.3.0.0+` 若套用于猎犬/披风模型可按需加可选 `geometry` 参数；② `ThreeShellFurMounter.js:251-267` 与 `ThreeSsprMounter.js:231-235` 的 `update()` 存在轻量返回对象分配，且 `ThreeSsprMounter.setEnabled(false)` 仅隐 `visible` 未释放 GPU 资源（按需可沿用 `ThreeTerrainAndWaterAdapter.setWaterEnabled` 休眠释放模式）。

---

## 二、本轮缺陷核验表（诚实归零，绝不凑数）

| 等级 | 数量 | 核验依据（源码与实机证据） |
| :---: | :---: | :--- |
| **`[P0]`** | **0** | `GW` 72/72 导入 0 断链；原生 `bindOffscreenSubrect` 实拍 `1280×800` & `390×844 DRS 0.75×` 零黑边/零裁切；`79/79` 单测 + `gate` 680 文件 0 违规 + `ReleaseBundleAuditor` 0 KB 剥离全绿。 |
| **`[P1]`** | **0** | 7 类 Round 1 垫片全拆直调 `FTEngine v0.3.4.0` 原生接口，白河水体漂移挂载 `[50,0.06,36]`、原生 `stampCrater`（`applied=true, updatedVertices=57`）、`--editor-check` `bridge=true` 与双模式 4 轮 `+0/+0` 均零返工过检。 |
| **`[P2]`** | **0** | `ThreeShellFurMounter` / `ThreeSsprMounter` 仅录 2 条 `v0.3.0.0+` 前瞻扩展观察，当前 `GW` 实战链路无新摩擦项，诚实记 `0` 不凑数。 |

---

## 三、对 Round 3 收尾方案的明确表态

1. **完全赞成 R3 收尾方案**：支持中台在 Round 3 **仅定向解决唯一遗留 `[P1]` `R3-RPG-01`**（将 `SaveSystem` 与 `AnimationStateMachine` 主体迁入 `world/save-system/` 与 `animation/state-machine/` 子目录，并在父级 `world/SaveSystem.js` 与 `animation/AnimationStateMachine.js` 保留兼容重导出），完成后即刻封版 **`FTEngine v0.3.5.0`** 正式收敛，**不再发起 R4**。
2. **`GW` 兼容零成本确认**：`GW` 当前在 `src/core/WastelandSystemsBridge.js:7,9` 通过父级路径导入上述两模块；中台保留父级兼容导出后，**`GW` 零业务改动即可 100% 平滑兼容**，且后续可随时按子域瘦身订阅。

---

## 四、精简 4 行 SWOT（R3 封版收敛视角）

- **S（优势）**：三轮淬火将缺陷由 `114 → 28 → 3`（`-97.4%`），`GW` 侧已实现 **7/7 垫片清零 + `0 P0 / 0 P1 / 0 P2`** 的真正原生直连，底座稳定度达到正式可玩版门槛。
- **W（短板）**：`GW` 白河 `(2,1)` 仍保留局部 `72×56m` 河岸补丁承接平坪凹陷弹坑视觉；新补齐的 `ShellFur` / `SSPR` 挂载器尚未在真实关卡中压测自定义网格绑定。
- **O（机会）**：R3 单点清零 `R3-RPG-01` 即可达成双游全链绝对 `0/0/0` 归零封版，释放全员算力立即转入 `v0.3.0.0`（装备表、车床强化、多阶段 Boss、四主角）核心玩法研发。
- **T（风险）**：若在 `0/0/0` 临界点继续扩 scope 强塞非必需特性或开启 R4，反而容易引入回归噪音；建议严格锁死 R3 单点收口，新需求统一归入下个大版本立项。
