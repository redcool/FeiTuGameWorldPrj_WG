# 《废土中的正义》（FeiTuGameWorld · OpenGame + Three.js + WebGPU）

基于小说《废土中的正义》打造的第三人称轻魂类废土动作游戏（OpenGame + Three.js r170 + `FTCommonTools` GPU 驱动动画与大世界流式架构）。

- **当前版本**：`v0.2.0.0`
- **开源通用底座**：`FTCommonTools v0.0.1.14` + `FTEngine v0.0.1.3`（离线同步至 `vendor/FTEngine/`，含 `character-camera-rig` 第三人称防穿墙相机与 50 骨克隆诊断器、`traversal-optics-kit` 攀爬/精准翻滚与 `1×/2.5×/5×` 密位望远镜标定器、`InputSourceAdapter`）
- **Unity 标杆归档仓库**：`https://github.com/redcool/FeiTuGameWorldPrj.git`（标签 `v0.0.6.0-unity`）

## 核心特性（v0.2.0.0）

1. **钢骨村 3~5 分钟「7 动作快节奏学习关」与哨塔望远镜标定启程**：
   - 正典化重构 `B01` 周村长棚屋·防辐射地窖、`B02` 旧车床修械棚（罗拓）、`B03` 废品库外院、`B04` 废弃诊所、`B05` 东村口车牌哨塔（新增垂直锈蚀铁梯 `y: 0→3.56m`、`Shift` 速降与 `FTEngine` `LadderClimbAndRollController`）、褪色预警布与铁皮风向标、东村口可开关隔离门（`FLAG_VILLAGE_EXIT_UNLOCKED` 解锁）。
   - 7 大基础动作连贯串联：① 房间探索 → ② 搜刮 → ③ 对话（周村长/罗拓/陈姐/王大哥）→ ④ 整备（`10kg` 负重上限，初始 `6.2kg`）→ ⑤ 精准翻滚躲避（`+10` 精力返还与金闪反馈）→ ⑥ 攀爬登顶 `B05` 哨塔 → ⑦ 旧军用 `1×/2.5×/5×` 纯矢量 SVG 望远镜 `[V]/[Z]/[F]` 标定远景（`MIL-05` 标准化观测协议）。
   - 正典节拍：张远一行（含灰瞳婴儿石头）仅在望远镜标定后抵达；村后 17 座石坟林烈衣冠冢沉默致意（无人说“再见”）后东门大开启程。序章严格锁定纯徒步，东风-07 机甲试驾已迁至独立 **「演武场」** 按钮或出村后解锁。
2. **村外 4 区块首波大世界 L1/L2/L3 去单一化**：
   - 新增 `ExteriorWorldPoiBuilder.js`，为 `1,0` 废墟公路（倾斜断折高压铁塔、可攀爬变电箱/集装箱掩体高台）、`2,0` 青岩镇西入口（6 层残楼空壳、可攀爬断柱高台、外围游荡辐射蟑螂与机械犬）、`2,1` 白河断桥（坍塌高架断桥与正典四足 `LMG Hunter` Boss）、`-1,0` 西侧废铁谷地落盘 `InstancedMesh` 合批远景地标与 L3 可引爆红色警示油桶（`65` 点范围破甲伤害）。
3. **Phase 0 联机/大世界架构防债预留**：
   - 正式分离 `WorldSave`（自动随机生成合规世界名，如“北平焦土”“青岩荒原”）与 `HeroProfile`（`MIL-06` 负重上限），引入 `IControlInput` + `entitiesById` + `controlledEntityId` 路由解耦，容器 RNG 升级支持 `playerUid` 独立随机盐。
4. **4 档确定性防 SL 随机奖励与 5×5 大世界流式加载**：
   - 零拷贝挂载 `SharedAssets`（`Forma` 四足猎杀机/侦察无人机/辐射蟑螂 + Synty 50 骨村民/废土道具 + WebP 图集），同时支持 `--no-commercial` 100% 自动回退程序化废土低模且零 404 报错。
   - 5×5 流式加载 + 整格原点漂移同步覆盖建筑碰撞、梯子、望远镜标定目标、NPC 与爆桶。
5. **内置 Web GPU BoneTexture 多动作混合与纹理检查器**（`tools/anim-blend-editor.html`）：
   - 实时预览最多 10 路并发动作混合、上半身骨骼遮罩、右手武器挂点与动态骨骼阴影。
   - 支持检视实时 `uMultiClipBlendSlots`、WebGL2 GLSL、WebGPU WGSL 混合着色器代码，并一键导出 `.ftat` 二进制或预设 JSON。

## 快速运行

Windows 玩家可直接双击根目录 **`startGame.bat`** 一键启动并自动打开浏览器（默认端口 `5171`，遇占用自动 +1 顺延）。

```bash
# 1. （可选）从 CSV 重新生成数据表
node tools/build-data.mjs

# 2. 运行全部 Node 单元测试（纯逻辑 3C + 钢骨村建筑/随机奖励 + 商业隔离守卫 + 一键启动校验）
node --test tests/*.test.mjs

# 3. 启动本地静态开发服务器（默认 http://127.0.0.1:5171，支持 --port <N> / --open / --no-commercial）
node tools/dev-server.mjs --port 5171 --open
```

启动后在浏览器访问：
- 主游戏试玩：`http://127.0.0.1:5171/`
- GPU 动作混合与纹理检查器：`http://127.0.0.1:5171/tools/anim-blend-editor.html`

## 本地商业资产导出（仅本地已购授权用户）

```bash
# 仅校验清单契约
node tools/export-synty-assets.mjs --validate-only

# 从本地 F:\Assets 商业包解包并调用 Blender 批量导出 GLB 至 .gitignore 隔离目录
node tools/export-synty-assets.mjs
```
