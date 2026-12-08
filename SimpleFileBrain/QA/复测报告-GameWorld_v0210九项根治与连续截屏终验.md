# 《废土中的正义》`v0.2.1.0` 九项实机硬门禁与连续截屏终验复测报告

> **工单编号**：`T-GW-20261208-005`（决策 #29/#30 终验）  
> **执行角色**：`QA_FeiTuGameWorld`（独立第三方测试 · 严格遵守 0 业务源码改动 / 0 物理删除 / 0 残留进程 / 0 自行 Git）  
> **验收接收方**：`PM_Ops_FeiTuGameWorld`  
> **终验日期**：2026-12-08  
> **受测版本**：`FeiTuGameWorld v0.2.1.0`（接入 `FTEngine v0.0.1.7` + 13 组 `souls-action-pack`）  
> **独立截图证据**：`FeiTuGameWorld/tmp/qa-final-v0210/`（共 **19 张高清实机截图** + `telemetry-final.json` / `telemetry-extra2.json` / `smoke-shared.json` / `smoke-nocommercial.json`，已受 `.gitignore` 严格隔离，且 **19/19 张全部经 `read_file` 亲眼目检**）

---

## 一、终验总裁决

### **总判定：PASS ✅（准予 `PM_Ops_FeiTuGameWorld` 单口提交并推送 `FeiTuGameWorld v0.2.1.0`！）**

- **决策 #29 全部 11 项实机硬门禁**：**11 / 11 PASS ✅**（全部具备高清截屏与量化遥测双证据）
- **`v0.2.0.0` 首轮体检 4 项 P0 止血回归**：**4 / 4 全部销号 PASS ✅**
- **双模式 × 双视口自动化发行门禁**：**全绿 PASS ✅**（`33/33` 单测、`gate` 0 违规 / 149 文件、双模式 × 双视口 `smoke` 0 报错 / 0 HTTP>=400 / 0px 溢出 / 显存净增 `+0 / +0`、`startGame.bat` 纯 CRLF、商业媒体追踪 `0`）

---

## 二、`v0.2.0.0 → v0.2.1.0` 逐项前后对照验收总表

### A. 决策 #29 必验 11 项实机硬门禁

| 序号 | 硬门禁条目 | `v0.2.0.0` 基线问题 | `v0.2.1.0` 独立实测数据与目检证据 | 截图证据（`tmp/qa-final-v0210/`） | 判定 |
| :---: | --- | --- | --- | --- | :---: |
| ① | 魂系摄影机零缓动 + 右键 0 弹窗 | 移动存在 `1.53m` 水平缓动滞后 | 实测 `WASD` 奔跑中 `cameraZeroLagCheck.horizLagMeters = 0`（精确零缓动紧盯）；`pullInDamping = 0`；`contextMenuBlocked = true` | `01_spawn_safe_6s.png` | **PASS ✅** |
| ② | 鼠标滚轮 `[2.4m ~ 11.5m]` 拉近拉远 | 滚轮事件完全无响应（`5.274m → 5.274m`） | 真实派发 CDP `mouseWheel`：初始 `5.234m` → 拉近 `2.435m`（`userDistance=2.4`）→ 拉远 `11.534m`（`userDistance=11.5`）→ 回拉 `2.435m`，单调精确响应 | `02a_hero_front_closeup.png` | **PASS ✅** |
| ③ | 进屋遇墙/承重柱 1 帧切到角色侧碰撞点 | 进 B01 后相机滞留门外被门楣/承重柱遮挡超 50% 画面 | B01 室内 `(49.6, 66.0)` 滚轮拉至 `11.5m` 对准西承重柱（`x=48.0`），相机 **1 帧瞬切至 `actualCamDist = 1.496m`（`camPos.x=48.14`）**，0 穿墙、0 墙柱遮挡 | `06b_b01_wall_pillar_instant_pullin.png`、`06_b01_pillar_rotate_collision.png` | **PASS ✅** |
| ④ | 主角正/背面近景零腿部扭曲与零破洞 | 左前臂肘下破面镂空、左裤脚破口、背部红板砖 | LOD0 + `DoubleSide` 渲染干净端正，腿部与双臂 **0 螺旋扭曲、0 镂空破面**，背部升级为自然宽摆红披风 | `02a_hero_front_closeup.png`、`02b_hero_back_closeup.png` | **PASS ✅** |
| ⑤ | 双手武器（半熔砍刀 & 管钳）严丝合缝握在手心 | 管钳横穿手背、砍刀下垂脱掌/横穿大腿 | `2.4m` 近景目检右手半熔砍刀与左手管钳手柄稳稳攥于黑手套掌心，翻滚与落地全程无脱掌穿腿 | `02a_hero_front_closeup.png`、`02b_hero_back_closeup.png`、`10b_b05_high_fall_land.png` | **PASS ✅** |
| ⑥ | 村民 NPC 贴地零漂浮、自然待机非 A-Pose、去蓝警服 | 周村长/王大爷僵直 A-Pose、周村长双臂双腿惨烈镂空、王大爷穿蓝警服 | 6 名 NPC 全部切为 LOD0 + `DoubleSide` + `HumanoidAnimationClipPlayer`；特写目检周村长 **0 破洞、双臂自然下垂微屈、稳立接地**；王大爷已换墨绿废土长风衣白发大爷造型且带清晰地面接触阴影 | `07_npc_zhou_closeup.png`、`08_npc_wang_and_b05_ladder.png`、`01_spawn_safe_6s.png` | **PASS ✅** |
| ⑦ | 翻滚起身末段零滑步 + 篝火防穿火 | 140ms 突滑 3.29m 后 270ms 骤切 `idle` 且穿火滚入篝火 | 翻滚轨迹 `t=0ms(50.30) → 140ms(49.49) → 300ms/0.55s(48.30) → 420~720ms(48.30)` 末段位移严格 **`0.000m`** 零滑步；广场篝火碰撞体清晰阻挡不穿火 | `03_roll_mid_and_campfire.png`、`04_roll_recovery_zero_slide.png` | **PASS ✅** |
| ⑧ | B05 铁梯攀爬真实抓梯动作 | 垂手站立垂直平移升天（无 `Climb` 剪辑） | 13 组 BoneTexture 已含 `Climb`；实拍攀爬 40% 高度清晰可见主角**屈膝蹬杠、双手抬起实抓铁梯横杠**，且实测上爬/静止/下爬三态流畅 | `09a_b05_ladder_climb_up.png` | **PASS ✅** |
| ⑨ | B05 二层高台自然走落 + 下落/落地动画 | 高台边缘卡死空气墙（`y` 恒 `3.56`），无重力与下落动画 | 从二层北缘自然迈出，真实重力轨迹 `y: 3.56 → 3.50 → 3.40 → 3.23 → 3.01 → 0.00`，状态机走通 `move → fall → land`；实拍凌空张臂屈膝 `anim_fall_loop` 与深蹲张臂缓冲 `anim_land` 均极其清晰 | `10c_b05_fall_midair_clear.png`、`10b_b05_high_fall_land.png`、`10a_b05_high_fall_air.png` | **PASS ✅** |
| ⑩ | B01/B05 承重柱单块零 Z-fighting 闪烁 | 柱顶穿入屋顶板、墙角门过梁共面闪烁隐患 | `camera.near = 0.35`，B01 室内多视角特写目检承重柱与顶板/地坪/家具边缘极度平整锐利，0 闪烁、0 穿插 | `05_b01_interior_brightness_pillar.png`、`06_b01_pillar_rotate_collision.png`、`06b_b01_wall_pillar_instant_pullin.png` | **PASS ✅** |
| ⑪ | 进入 B01 室内亮度与室外恒定 | 进屋 `sun=0.15 / hemi=0.22 / fog=0.032` 黑成炭窟 | 室外与 B01 室内遥测完全恒定（`sun=1.45 / hemi=0.88 / fog=0.0058`）；3 张室内实拍画面明快通透、家具与人物轮廓清晰可见 | `05_b01_interior_brightness_pillar.png`、`06_b01_pillar_rotate_collision.png`、`06b_b01_wall_pillar_instant_pullin.png` | **PASS ✅** |

### B. `v0.2.0.0` 首轮体检 4 项 P0 止血回归销号表

| 原缺陷编号 | 止血回归项 | `v0.2.1.0` 独立实测结果 | 截图证据 | 销号状态 |
| :---: | --- | --- | --- | :---: |
| `G-01 / N-01` | 出生广场静置 6 秒零偷袭 | 实机进场完全不操作静置整整 `6.0s`，血量恒定 **`100 / 100`**、`deathModalOpen = false`，最近敌怪位于 `20.85m` 外 `Idle`；废墟公路敌兵亦已换装废土战术士兵告别 `POLICE` 警服 | `01_spawn_safe_6s.png`、`11_exterior_highway_combat.png` | **已销号 ✅** |
| `G-02` | 完整爬梯登顶 → `5.0x` 望远镜标定张远 0 崩溃 | 实操攀爬 `B05_WEST_LADDER` 登顶 → `[V]` 开镜 → `[Z]×2` 切 **`倍率 5.0x` (`FOV=11.64°`)** → `[F]` 成功标定 `spot_zhangyuan_party`（`FLAG_ZHANGYUAN_ARRIVED = true`）→ `[V]` 顺利退出，主循环持续活跃（`loopAlive = true`），**`ConsoleErr=0, PageErr=0, HttpErr=0`** | `09b_b05_optics_5x_spot_zhangyuan.png` | **已销号 ✅** |
| `S-02 / N-03` | 白河断桥双脚/L3 爆桶稳立桥面 + 正典 Boss 名 | 主角双脚鞋底带阴影稳稳踩在桥面（0 陷腿），左侧红色警示油桶（含菱形易燃标）100% 挺立桥面（0 半埋），底部 Boss 血条正典显示 **`白河断桥 · 轻机枪猎头 180 / 180`** | `12_exterior_baihe_boss.png` | **已销号 ✅** |
| `U-01② / U-02` | `390×844` 竖屏望远镜零重叠 + 字幕不透出 | 竖屏望远镜 `MIL-05` 读数框底边 `y=722px`，`[Z] 变焦` 控制栏顶边 `y=734px`，**净留白 `+12px`（`overlaps=false`、`horizontalOverflowPx=0`）**；横竖屏开镜时 `#hud-narrative-subtitle` 均精确隐身（`opacity=0`）零透字 | `13b_mobile_optics_390x844.png`、`09b_b05_optics_5x_spot_zhangyuan.png`、`13a_mobile_normal_390x844.png` | **已销号 ✅** |

---

## 三、自动化发行门禁复测明细

| 检查项 | 独立执行命令 / 标的 | 独立实测结果 | 判定 |
| --- | --- | --- | :---: |
| 全量单元测试 | `node --test tests/*.test.mjs` | **33 / 33 PASS（341.7ms）**（含新增 `SoulsCameraAndNineFixes.test.mjs` 5 项回归） | **PASS ✅** |
| 合规静态门禁 | `run-qa-toolkit.mjs gate --target FeiTuGameWorld` | **0 违规（149 文件）** | **PASS ✅** |
| 无头冒烟（`SharedAssets` 正常模式） | `smoke --dwell 3500 --memory-rounds 2` | `1280×800`（FPS `60`, DC `89`, `geo=304, tex=10`, Blur=`true`, 0 错/0 溢出）；`390×844`（FPS `59.9`, DC `80`, `geo=288, tex=10`, 0 错/0 溢出）；2 轮显存净增 **`+0 / +0`** | **PASS ✅** |
| 无头冒烟（`--no-commercial` 洁净回退） | `smoke --no-commercial --dwell 3500 --memory-rounds 2` | `1280×800`（FPS `59.9`, DC `97`, `geo=156, tex=5`, Blur=`true`, 0 错/0 溢出）；`390×844`（FPS `60`, DC `90`, `geo=146, tex=5`, 0 错/0 溢出）；2 轮显存净增 **`+0 / +0`** | **PASS ✅** |
| 一键启动脚本 & 商业零泄漏 | `startGame.bat` 字节校验 + `git ls-files` 媒体扫描 | `BOM=False, CRLF=24, LF_ONLY=0, Port5171=True`；`TrackedCommercialMedia = 0` | **PASS ✅** |
| 全流程 19 帧实机零错与进程清零 | `run-qa-final-v0210.mjs` + `extra2` + 进程巡检 | **ConsoleErr = 0 / PageErr = 0 / HttpErr = 0**；0 业务源码改动；残留 QA 进程数 = **`0`** | **PASS ✅** |

---

## 四、非阻断观察项（建议纳入 `v0.2.2.0` 持续打磨）

1. **【P2 性能观察】村外区块传送后 DrawCalls 小幅回升**：`1,0` 废墟公路（12 块）与 `2,1` 白河断桥（11 块）实机 DrawCalls 实测 `139~147`（仍在 `≤ 160` 预算内，村内仅 `46~89`），建议 `v0.2.2.0` 排查外围区块 LOD0 角色与静物视锥裁剪，继续压低村外 DrawCalls 留足余量。
2. **【P2 既定排期】`v0.2.2.0` 既有视觉与移动端补齐清单**：望远镜远景 3 人剪影/东北烟柱（`N-02`）、刀光拖尾与软边火星粒子升级（`V-01/V-02`）、`390×844` 手机竖屏虚拟摇杆与触控按键簇（`U-01①`）均已按 PM 裁决排入 `v0.2.2.0`，不阻断本轮 `v0.2.1.0` 发布。
