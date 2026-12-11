# 《废土中的正义》（FeiTuGameWorld · OpenGame + Three.js + WebGPU）

基于小说《废土中的正义》打造的第三人称轻魂类废土动作游戏（OpenGame + Three.js r170 + `FTCommonTools` + `FTEngine` 大世界渲染与物理全栈管线）。

- **当前版本**：`v0.2.5.0`
- **开源通用底座**：`FTCommonTools v0.0.1.28` + `FTEngine v0.0.1.32`（通过官方 `sync-ft-engine` + `ft-engine.sync.json` 递归同步并写入 `vendor/FTEngine/.ft-engine-sync-lock.json`）
- **Unity 标杆归档仓库**：`https://github.com/redcool/FeiTuGameWorldPrj.git`（标签 `v0.0.6.0-unity`）

## 核心特性（v0.2.5.0）

1. **FTEngine v0.0.1.32 全栈大世界渲染与物理管线（`FtWorldRenderPipeline`）**：
   - **官方递归同步与漂移门禁**：通过 `ft-engine.sync.json` + `node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .` 一键递归同步 21 个引擎模块并生成 SHA-256 锁文件，支持 `--check` 校验零漂移。
   - **过程天空与 1-Tap 3D 远景云（Phase G1）**：接入 `Sky1` 顶点 Rayleigh+Mie 散射与 `[0.032, 0.06]` 黄金天际线穹顶 1-Tap 3D 云，严格保护 `B05` `5.0×` 望远镜观测 90m 东侧废墟张远三人剪影锐利无遮挡。
   - **环境探针 IBL+SH 与室内亮度保护（Phase G2 + Phase E）**：钢骨村 `B01~B05` 5 栋室内 + 广场共 6 组 `EnvironmentProbeVolume` 协同 `ExplorerLanternLightRig` 柔光补暖，严守进屋绝不压暗 `sun=1.45 / hemi=0.88` 红线与 10 处暖色工业笼式头灯。
   - **32B BLAS 零穿面弹簧臂 + IGN 屏门 Dither（Phase H1）**：钢骨村围墙、支柱、永久掩体屋顶与四面围合边界构建真三角网格 `TriangleFlatBvh`，遇阻 0 帧瞬切零穿墙；相机距离 `< 0.90m` 时启用 0 纹理槽 IGN 屏门 Dither（`depthWrite=true`）平滑淡出主角。
   - **轻量 `BoxSceneFog`（`DualTiling`）**：东北废墟洼地部署 2 纹理采样 `DualTiling` 尘雾盒（避开室内与望远镜视线），提供 `<0.01ms` 零 GPU 回读 `sampleFogDensity(x, z)`。
2. **开发态 `FTEditor v2.0`（`?ftEditor=1` 按需挂载，正式包 0 KB）**：
   - 普通游玩 URL 严格 `0` 条 `ft-editor` 请求；`?ftEditor=1` 支持 `Human` / `Agent (>=80% 视口)` 双布局切换、UE 零 Transform 虚拟目录大纲、3D 实心圆锥箭头直拖 Gizmo、Probe/Fog 体积盒与 9 类运行期 JSON 原子保存端点（`dev-server.mjs --enable-editor-save`）。
3. **钢骨村 7 动作快节奏学习关、四面围合生态与 180° 军用罗盘**：
   - 完整保留 `B01~B05` 建筑与 10 处暖色头灯、四面 9 段围合边界、`10~13` 位正典村民生态（含 `world-overhead-ui` 零 GC 名牌与 `?`/`!`）、单 DC 空中微尘、顶部 180° 军用罗盘、张远三人组与陈姐护送闭环、`1×/2.5×/5×` 望远镜标定及村外 4 区块 POI。

## 快速运行

Windows 玩家可直接双击根目录 **`startGame.bat`** 一键启动并自动打开浏览器（默认端口 `5171`，遇占用自动 +1 顺延）。

```bash
# 1. 官方 FTEngine 递归同步与锁校验
node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project .
node ../FTCommonTools/sync-ft-engine/sync-ft-engine.mjs --project . --check

# 2. （可选）从 CSV 重新生成数据表
node tools/build-data.mjs

# 3. 运行全部 Node 单元测试
node --test tests/*.test.mjs

# 4. 启动本地静态开发服务器（默认 http://127.0.0.1:5171，支持 --port <N> / --open / --no-commercial / --enable-editor-save）
node tools/dev-server.mjs --port 5171 --open --enable-editor-save
```

启动后在浏览器访问：
- 主游戏试玩：`http://127.0.0.1:5171/`
- 开发态 `FTEditor v2.0`：`http://127.0.0.1:5171/?ftEditor=1`（支持 `&layout=agent` 一键切 `>=80%` Agent 视口）
- GPU 动作混合与纹理检查器：`http://127.0.0.1:5171/tools/anim-blend-editor.html`

## 本地商业资产导出（仅本地已购授权用户）

```bash
# 仅校验清单契约
node tools/export-synty-assets.mjs --validate-only

# 从本地商业包解包并调用 Blender 批量导出 GLB 至 .gitignore 隔离目录
node tools/export-synty-assets.mjs
```
