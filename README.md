# 《废土中的正义》（FeiTuGameWorld · OpenGame + Three.js + WebGPU）

基于小说《废土中的正义》打造的第三人称轻魂类废土动作游戏（OpenGame + Three.js r170 + `FTCommonTools` GPU 驱动动画与大世界流式架构）。

- **当前版本**：`v0.1.2.1`
- **开源通用底座**：`FTCommonTools v0.0.1.14`（含 `world-streaming`、`anim-texture` M2.1 `SocketRegistry`/`BoneSpringPhysics`、`MultiClipBlendTree`、`WebAudioMixer`、`core-math`、`data-memory` 等 12 个运行期模块）
- **Unity 标杆归档仓库**：`https://github.com/redcool/FeiTuGameWorldPrj.git`（标签 `v0.0.6.0-unity`）

## 核心特性（v0.1.2.1）

1. **钢骨村 · 03 号掩体聚落区（5 栋可探索建筑 + 室内外无缝切换 + 15 处探索点）**：
   - `B01` 03 号掩体安全屋（1.1s 不可重入防爆门旋开）、`B02` 东风-07 停机工坊、`B03` 废品零件库（北侧破窗翻越 + 机械猎犬伏击）、`B04` 废弃诊所（东侧单向内锁暗门）、`B05` 东村口车牌瞭望岗哨（西侧斜坡登顶 3.56m 二层哨台 + `tower_floor_2` 进门消隐）、出生广场篝火/719 深红窄旗与村后 17 座石坟纪念带。
   - 2.5D AABB 切向滑移碰撞、`dt<=0.05s` 防穿墙、`ZoneAtmosphereVolume` `0.3s` 滞回 + `0.6s` 阻尼雾效/光照/手电开关、相机防穿墙回拉与 `onOriginShifted` 浮动原点同步。
2. **4 档确定性防 SL 随机奖励系统（`LootRewardTable.csv`）**：
   - 依托 `FTCommonTools/core-math` `createDeterministicRandomGenerator(worldSeed).fork("loot:chunkKey:containerId")` 实现天然防 SL 确定性随机掉落、容器状态机（`UNOPENED → OPENING → OPENED_CLAIMED` 防重复拾取）与连开 3 空/白箱保底升蓝 +25 高熵合金。
   - 零拷贝挂载 `SharedAssets`（3 件 `Forma` 水密标志件 + 19 件 Synty 废土道具/家具 + WebP 图集），同时支持 `node tools/dev-server.mjs --no-commercial` 100% 自动回退程序化废土低模且零 404 报错。
3. **5×5 大世界流式加载与整格原点漂移**：基于 `FTCommonTools/world-streaming`，支持钢骨村（03 号掩体） → 废墟公路 → 青岩镇西入口 → 白河断桥 Boss 试炼场无缝流式切换与 25m 滞回整格原点漂移。
2. **轻魂类 3C 战斗与双模式死亡策略**：翻滚无敌帧、轻/重斩击、目标锁定、高熵合金搜刮、机甲外骨骼切换、8 状态敌人 AI（天启抹杀者 / 钢牙猎犬 / 白河断桥重型巡逻机 Boss）、野外机甲合金原地复活与 Boss 战重来/蛰伏策略。
3. **Synty Apocalypse GLB + GPU BoneTexture 多动作混合（含零商业素材自动回退）**：
   - 本地已购 Synty 资源包可通过 `tools/export-synty-assets.mjs` 一键解包导出至 `.gitignore` 隔离目录（`assets/models/synty/`、`assets/textures/synty/`），严禁提交公开仓库。
   - 运行期使用 `MultiClipBlendTree`（GPU 顶点着色器 + 深度阴影通道同步蒙皮）驱动主角与人形敌人，并基于骨骼逆绑定补偿矩阵精确驱动右手砍刀与左手管钳挂点。
   - 公开克隆在无本地商业资产环境下自动无缝回退为程序化低模，零 404、零报错即可完整试玩。
4. **内置 Web GPU BoneTexture 多动作混合与纹理检查器**（`tools/anim-blend-editor.html`）：
   - 实时预览最多 10 路并发动作混合、上半身骨骼遮罩、右手武器挂点与动态骨骼阴影。
   - 将烘焙后的 Float16 BoneTexture 绘制为“人可看”的 2D 矩阵热力图与实时采样扫描线。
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
