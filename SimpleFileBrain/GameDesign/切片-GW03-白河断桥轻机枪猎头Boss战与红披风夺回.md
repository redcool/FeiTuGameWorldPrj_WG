# 微切片 `GW03` — 白河断桥轻机枪猎头 Boss 战与红披风夺回

> **归属项目**：`FeiTuGameWorld` · **对应区块**：`2,1`（`白河断桥前哨 · 试炼场`）  
> **正典红线执行**：彻底将旧版人形「白河断桥重型巡逻机」升级为正典 **轻机枪猎头（严格四足蜘蛛长腿 + 背部 7 自由度机械臂轻机枪 + 传感器杆品字三目 + 挂破旧红披风，严禁人形）**  
> **切片焦点**：酸腐绿雾断桥地标 + 掩体躲激光预瞄机枪扫射 + 东风-07 突进破散热口 + 30% 白目量子召犬 + 夺回父亲红披风  
> **目标视频落盘路径**：`SharedAssets/design-slices/FeiTuGameWorld/GW03/slice_v1.mp4`（不入 Git）

---

## 1. 一页纸精确规格表

| 维度 | 精确规格 |
| --- | --- |
| **断桥场地与氛围** | 桥面宽 `16m`×长 `32m`，远端斜塌混凝土主梁插入灰绿色油污水面；局部 `FogExp2(0x7c8e83, 0.011)` 酸腐雾气；桥面布放 3 块可挡子弹的混凝土碎墩（高 `1.4m`，间距 `7m`），防 Boss 无限风筝也防玩家无处躲弹。 |
| **Boss 形态硬约束** | **ID=`2001` 轻机枪猎头**：`HP 260 / 攻 26 / 防 5 / 韧性 120`。躯干高 `1.6m`、四条蜘蛛式暗钢长腿跨距 `3.4m`；顶部竖直传感器杆呈**品字形三只红色光学镜片**，杆上拴着破旧暗红披风随风猎猎作响；背部 **7 自由度机械臂**挂载轻机枪可独立追踪瞄准。**严禁出现人形双腿或手臂持枪！** |
| **三阶段读招与交互** | · **P1（100%~60%）**：背部机枪拉出细红激光瞄准线（`0.70s` 前摇）→ 6 发高爆/穿甲点射（躲混凝土墩完全格挡并爆出碎石火花）；随后蜘蛛腿后跳拉距。<br>· **P2（60%~30%）**：四足低伏急冲 + 背部 7 轴机械臂 `180°` 横扫（`0.65s` 前摇），玩家用东风-07 推进翻滚内穿至蜘蛛腹下，以**碎骨锥重刺躯干散热口**触发 `2.5s` 过载跪地。<br>· **P3（<30%）**：品字三目由红瞬间变为**惨白色强光**，发出高频量子围攻脉冲环，从断桥后方召唤 2 只钢牙猎犬（`1002`）夹击，同时机枪前摇缩至 `0.50s`。 |
| **胜利演出与奖励** | 击破最后一点血量时，传感器杆折断、红披风飘落桥面；玩家走近按 `E` 拾起（或自动完成 `1.5s` 披挂演出），`Socket_Back` 立即挂上 `E03 林烈红披风`（残血增伤 `+15%`），发放 `120` 高熵合金并弹出 Boss 击破横幅 `"轻机枪猎头 · 已击破"`。 |
| **双模式死亡衔接** | 战败弹出既有 Boss 战双选弹窗：「立即重来（回到 `z=40` 满血再战）」或「蛰伏发育（回 `0,0` 03 号掩体继续搜刮强化）」。 |

---

## 2. ComfyUI 参考图与关键帧提示词（供 `Ref2VA` / `I2VA` 共用）

> 将成品保存至 `SharedAssets/design-slices/FeiTuGameWorld/GW03/`：
> - `ref_boss_lmg_hunter.png`（正典四足蜘蛛猎头主参考，同步给 `AssetDev` 作为 `Forma` 建模视图！）
> - `ref_hero_df07.png`（林川东风-07 原型外骨骼主参考）
> - `kf_start.png`（白河断桥对峙首帧）

- **`ref_boss_lmg_hunter.png`（轻机枪猎头三视图/主参考）**：
  ```text
  3D stylized low-poly game enemy concept sheet, Synty Polygon mechanical low-poly style, strictly non-humanoid quadrupedal spider-legged mechanical hunter robot on neutral grey background, four long articulated dark gunmetal arachnid legs with piston joints, compact angular armored spider chassis with glowing orange vent ports underneath, vertical dorsal sensor stalk topped with three glowing red optical lenses arranged in a triangle, a tattered weathered crimson cloth cape tied around the sensor stalk fluttering sideways, a 7-axis dorsal articulated mechanical arm mounting a compact light machine gun, crisp flat-shaded faceted surfaces, zero human limbs, clean game asset design
  ```
- **`ref_hero_df07.png`（林川东风-07 外骨骼主参考）**：
  ```text
  3D stylized low-poly game hero character turnaround, Synty Polygon Apocalypse style, 19-year-old male wasteland survivor wearing compact angular industrial dark-slate Dongfeng-07 exoskeleton prototype frame over rugged clothing, exposed hydraulic joints on arms and legs, wielding a glowing 800-degree red-hot alloy dagger in right hand and heavy tungsten bone-awl spike in left hand, shoulder-mounted compact railgun pod folded on back, crisp flat-shaded faceted low-poly surfaces, no photorealism
  ```
- **`kf_start.png`（白河断桥 Boss 对峙首帧，16:9）**：
  ```text
  3D stylized low-poly wasteland boss fight gameplay screenshot, Synty Polygon Apocalypse art style, third-person over-the-shoulder view behind a survivor in compact dark-slate Dongfeng-07 exoskeleton crouching behind a cracked concrete cover block on a collapsed grey concrete bridge spanning a misty green-grey toxic river. Twelve meters ahead on the broken bridge stands a strictly non-humanoid quadrupedal spider-legged mechanical hunter robot on four long steel arachnid legs, its vertical sensor stalk bearing three triangular red glowing lenses and a tattered red cape fluttering in the mist, its dorsal articulated mechanical arm aiming a light machine gun with a thin red targeting laser across the bridge. Bottom center red boss health bar reading "轻机枪猎头", atmospheric green-grey volumetric mist, clean Three.js WebGL2 lighting, 16:9
  ```

---

## 3. MiniMax H3 试玩切片提示词（主方案：`Ref2VA` · `10.00s`）

> **模型权重**：ComfyUI `MiniMax-H3 Ref2VA` · **输入映射**：`<Picture 1> = kf_start.png`，`<Picture 2> = ref_hero_df07.png`，`<Picture 3> = ref_boss_lmg_hunter.png` · **时长**：`10.00s`（240 帧 @ 24fps）

```text
subject_definitions:
<Subject 1> is the broken concrete bridge boss arena in <Picture 1>, featuring cracked grey concrete roadway slabs, low broken concrete cover blocks, rusted guardrails, and dense green-grey toxic river mist rising below the collapsed bridge spans.
<Subject 2> is the 19-year-old wasteland survivor wearing the compact dark-slate Dongfeng-07 exoskeleton from <Picture 2>, carrying a red-hot alloy blade in his right hand and a tungsten bone-awl spike in his left hand.
<Subject 3> is the strictly non-humanoid quadrupedal spider-legged light-machine-gun hunter robot from <Picture 3>, standing on four long articulated dark-steel arachnid legs with a compact angular torso, a vertical sensor stalk topped with three triangularly arranged red optical lenses, a tattered crimson cape tied to the stalk, and a 7-axis dorsal mechanical arm mounting a light machine gun.
<Picture 1> is the first frame of [Shot 1], establishing the third-person over-the-shoulder gameplay framing on the broken bridge with the bottom-center red boss bar reading "轻机枪猎头".

summary:
[reference generation + keyframe completion] The target video shows stylized low-poly third-person boss combat gameplay in <Subject 1>, beginning from <Picture 1>. <Subject 2> takes cover from <Subject 3>'s laser-guided machine-gun burst, dashes beneath its four spider legs to strike its glowing torso vent, triggers its white-eyed distress pulse, and claims the tattered crimson cape as the boss collapses.

retention_analysis:
<Subject 1> (appears in [Shot 1], [Shot 2]): fully_preserved - the broken grey concrete bridge roadway, low concrete cover blocks, rusted guardrails, and green-grey river mist are preserved.
<Subject 2> (appears in [Shot 1], [Shot 2]): fully_preserved - the compact dark-slate Dongfeng-07 exoskeleton silhouette, red-hot blade, and tungsten bone-awl spike are preserved.
<Subject 3> (appears in [Shot 1], [Shot 2]): fully_preserved - the strictly non-humanoid four-legged spider chassis, vertical three-lens sensor stalk, fluttering tattered crimson cape, and dorsal 7-axis machine-gun arm are preserved.
<Picture 1> ([Shot 1] first frame): fully_preserved - the initial over-the-shoulder composition, cover position, red laser beam, and bottom boss bar reading "轻机枪猎头" match the opening frame.

detailed_description:
The target video is 3D CG stylized low-poly wasteland video game gameplay footage with faceted Synty Polygon geometry, flat-shaded surfaces, atmospheric green-grey volumetric mist, and crisp real-time Three.js WebGL2 lighting.
[Shot 1] The shot begins from <Picture 1>, framing <Subject 2> crouched behind a cracked concrete cover block in <Subject 1> while <Subject 3> stands twelve meters ahead on its four long articulated spider legs, its tattered crimson cape streaming in the wind and its dorsal mechanical arm projecting a thin red laser beam toward the concrete block. The bottom-center red boss health bar reading "轻机枪猎头" remains anchored cleanly in the frame. Immediately, <Subject 3>'s dorsal light machine gun fires a rapid burst of tracer rounds into the cover block, kicking up low-poly concrete chips and bright orange sparks as the camera shakes slightly at fast speed. As the burst pauses at 00:02.200, <Subject 2> activates an exoskeleton booster dash out from cover, executing a low forward-left dodge roll past a wide sweeping arc from <Subject 3>'s dorsal mechanical arm while a Tracking Shot follows <Subject 2> closely and circles inward in an Arc Shot with small amplitude. Rising directly beneath the arachnid chassis at 00:04.500, <Subject 2> drives his tungsten bone-awl spike upward into <Subject 3>'s glowing orange torso vent and follows with a glowing red-blade slash; a burst of stylized electric-blue and orange sparks erupts, the red boss health bar drops sharply into its final third, and the camera shakes strongly at fast speed. <Subject 3> staggers backward onto splayed spider legs as its three triangular red optical lenses abruptly flash blinding stark white and emit an expanding pale-cyan quantum distress ring across the misty bridge.
[Shot 2] At 00:07.000, the camera cuts to a dynamic low-angle three-quarter shot beside <Subject 2> as <Subject 3>'s damaged sensor stalk snaps in a cascade of dark smoke and blue electrical arcs, causing all four spider legs to buckle and slam onto the concrete bridge slab. The tattered crimson cloth cape detaches from the broken stalk and drifts slowly through the green-grey mist toward <Subject 2>, who catches it in his left gauntlet as the camera pushes in with small amplitude at slow speed and a clean translucent game banner reading "轻机枪猎头 · 已击破" fades in across the upper center.

overall_soundscape: Hollow wind sweeps across the toxic river mist beneath heavy hydraulic spider-leg footsteps and sharp mechanical servo whines. Rapid light-machine-gun fire cracks against concrete with ricocheting sparks, followed by an exoskeleton booster hiss, heavy metallic puncture and slashing impacts, a piercing high-pitched white-lens quantum distress ping, and the heavy resonant crash of collapsing steel legs.

non_diegetic_music: Heavy rhythmic industrial drums and low distorted brass-like synth chords at 126 BPM, dropping out abruptly into a single sustained low cello tone when the boss collapses at 00:07.000.
```

---

## 4. 备选单图版本（`I2VA` · `8.00s`，无多图参考时直出）

> **模型权重**：ComfyUI `MiniMax-H3 FL2VA` · **输入**：`Picture 1 = kf_start.png`

```text
For the target video, at 0.00 seconds into the target video, <Picture 1> (from [Shot 1]) is fully referenced.

integrated_multimodal_description: [Shot 1] 3D CG stylized low-poly wasteland boss fight gameplay footage, preserving the exact Synty Polygon faceted geometry, green-grey toxic river mist, collapsed concrete bridge, Dongfeng-07 exoskeleton survivor behind cover, bottom red boss bar reading "轻机枪猎头", and strictly non-humanoid four-legged spider-chassis mechanical hunter robot with three triangular red lenses, tattered red cape, and dorsal articulated machine-gun arm shown in <Picture 1>. The spider-legged robot fires a rapid burst of glowing tracer bullets into the concrete cover block, spraying faceted rock chips and orange sparks as the camera shakes slightly. As the gunfire pauses at 00:02.000, the survivor dashes out on exoskeleton thrusters, rolling cleanly beneath the sweeping dorsal mechanical arm while a Tracking Shot follows him inward in an Arc Shot with small amplitude. Reaching beneath the quadrupedal spider chassis at 00:04.200, he drives his tungsten spike and red-hot blade into the glowing orange torso vent; electric-blue arcs and orange sparks burst outward as the camera shakes strongly at fast speed and the boss health bar empties. The robot's three triangular red lenses flash stark white with a sharp expanding quantum pulse ring before its four spider legs buckle onto the concrete slab and the tattered red cape flutters down into the survivor's outstretched hand.

overall_soundscape: Cold river wind and metallic spider-leg stomps underlie sharp machine-gun bursts cracking against concrete. An exoskeleton thruster dash leads into heavy metallic stabbing impacts, crackling electrical arcs, a high-pitched quantum distress ping, and the crashing collapse of heavy steel legs onto the bridge.

non_diegetic_music: Driving industrial percussion and low bowed string ostinatos at 124 BPM, cutting off cleanly as the robot collapses onto the bridge.
```
