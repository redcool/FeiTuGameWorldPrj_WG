# Phase I 渲染全案与 3D 动态 SDF 文字评审意见（`QA_FeiTuGameWorld` · 实机测试与视觉门禁视角）

- **会议 / 工单**：`M-20261212-001` · `T-GW-20261212-002` | **评审人**：`QA_FeiTuGameWorld` | **日期**：`2026-12-12`

## 1. 明确表态：有条件赞同立项，强烈赞同 PM #5 拆分为 `Phase I-1 ~ I-4` 4 期推进
- **总体同意**按 3 份专项设计案（`RENDER-PBR-001` / `RENDER-WORLD-001` / `UI-TEXT-001`）落地，尤其认可 0 额外槽视差/双法线/三层 4S、`Texture2DArray` 64 帧海面避开实时 FFT 发热、`SimpleBloom` 显式相加规避 iOS `Blend One One` 坑，以及 `2D DOM + 3D 512² R8 动态 SDF` 中文双轨文字方案。
- **强烈支持 PM #5 拆分 4 个正交子期（`I-1` 贴图与 PBR 材质族 → `I-2` 64 帧海面/植被短毛/Box 扩展/精简 VFX → `I-3` 后效与 SSPR 反射 → `I-4` 3D 动态 SDF 文字）**：每期独立执行 WebGL2 实拍目检 + 4 轮显存 `+0/+0` 验收，彻底杜绝多特效并发叠加掩盖显存或画质回归归因。

## 2. 【PM #1 / #3】16 纹理槽分 Pass 总账 & `DRS 0.75×` 后效防黑边硬门禁
- **分 Pass 纹理槽硬红线（严防击穿 `16` 槽）**：
  - **`Forward PBR Pass`（单次绘制严格 `<= 16` 槽，R4 现已占 `15/16`）**：① 视差复用 `Albedo.a`/`ORMH`、双法线 `RG+BA` 合 1 槽、三层 4S 复用原 `Albedo` 正 Mip 偏移、全局 `BoxCloudShadow` 并入主光阴影，四者均须实证 **`+0` 额外槽**；② `MatCap` / `SSS LUT` 仅允许在 `Low` 或 `FT_Stylized` 材质族内**替换**原 IBL/高光槽，严禁与标准 `FT_PBR` 并存击穿 16 槽；③ `window.__ftProfiler` 须升级输出分 Pass 槽位 `passTextureUnits: { forward, water, box, post }` 并硬断言 **`max(passTextureUnits) <= 16`**。
  - **`Water / Box / Post-Process` 独立重绑定**：64 帧海面 `Texture2DArray` 归属 `Water Pass`（1 槽），`ColorGrading 256×16 Strip LUT` / `SimpleBloom` / `GTAO-lite` / `SimpleDOF` 归属 `Post Pass`（合计 `<= 6` 槽），切 Pass 从 `TEXTURE0` 重绑定不挤占 Forward 16 槽。
- **`DRS 0.75×` × Dual-Kawase Bloom / GTAO 防黑边与显存 `+0/+0` 门禁**：
  - **防黑边/溢光实拍门禁**：在 `1280×800` 与 `390×844` 双视口强开 `drsScale=0.75` + 4 级 `SimpleBloom` + 半分辨率 `GTAO-lite`，将高亮光源（机甲充能/篝火/亮天际线）置入画面**最右侧与最底侧边缘**实拍，自动采样右/底 4px 边缘亮度并逐张目检——**严禁出现未渲染黑框暗条或侧边溢光带**（实证 4 级降/上采样全部落地 `clamp(uv, halfTexel, drsUvMax - halfTexel)`）；同步抽查 B05 `5×` 望远镜开镜不被 Bloom 烧白 90m 三人剪影，且静态检查 `SimpleBloom` 禁用 `AdditiveBlending`（防 iOS 兼容坑）。
  - **零重建显存门禁**：`DRS 1.0↔0.75` 与 `Low→Medium→High→Ultra→Low` 连续 **4 轮往返切档**，断言 `rtRebuildCount === 0`、**`geometriesDelta === 0 && texturesDelta === 0`（`+0/+0`）**，并补充 `WEBGL_lose_context` 失上下文恢复后后效 RT/LUT 全重建无残留泄漏。

## 3. 【PM #4】3D 动态 SDF 文字压测与视觉硬门禁（`ui/SdfTextRenderer.js`）
- **高并发图集与活跃帧 LRU 防闪字压测**：
  - `512×512 R8`（256 KB）图集按单字 `32~48px`（含 pad）实容仅约 **100~256 槽**；QA 必跑超容压测：常驻 60 字 3D 路牌 + 连续 4 轮高频刷出 **1000+ 中英文混排飘字**（含全角中文/半角 ASCII/数字）逼迫高频 LRU 淘汰；
  - 硬断言：① 4 轮显存严格 **`+0 / +0`**（`rtRebuildCount === 0` 永不重建图集）；② **`frameStamp` 同帧活跃保护生效**——活跃字形零被同帧覆盖，超槽时优雅降级不闪字不错字；③ 同屏 300 飘字严格 **`1 DrawCall`**；④ `applyOriginShift(±100m)` 三连漂移误差 **`0.000000m`** 且遵循战雾/浓雾遮蔽不泄密。
- **3 组必拍视觉目检对照**：
  1. **`2m` 近景 vs `30m` 远景恒定像素描边对照**：同一中英文混排 3D 路牌近远同位双拍，验证全角/半角变宽排版不挤字、描边像素宽度基本恒定、边缘锐利不断裂；
  2. **大掠射角 `70°` 斜看路牌 `fwidth` 防糊黑对照**：相机 `70°` 掠射角斜视 3D 路牌实拍，目检验证 `pxWidth = clamp(fwidth(dist), 0.001, 0.25)` 上限钳制生效，字形保持清晰可读、**绝不整字糊黑成块**；
  3. **深度遮挡与 Bloom 融合**：确认 3D 路牌可被前景墙体/人物正确遮挡，且 `BoxSceneFog` 浓雾下自然衰减。

## 4. WebGPU 任意平面 `SSPR` vs WebGL2 Box-Projected IBL 验证口径 + SWOT
- **双轨分口验证口径**：
  - **WebGL2 保底轨（自动化无头 SwiftShader 必跑）**：`?backend=webgl2` 下断言 `SSPR` 静默降级至 `EnvironmentProbeSystem` Box-Projected IBL（0 Compute 报错、0 额外 Pass、显存 `+0/+0`），并覆盖无压缩扩展 `RGBA8` 回退、各向异性安全钳制（UI/LUT/阴影锁 `AF=1`）及 `--no-commercial` 64 帧海面零 404 兜底；
  - **WebGPU 增强轨（真机独显 Chrome / SteamDeck 联采）**：`?backend=webgpu` 下实拍 **水平积水地面 + 垂直玻璃镜墙（任意法线平面）** 双场景，目检 `atomicMin` 反射无条纹撕裂、2~3 步补洞无大片黑洞、半分辨率耗时 `<= 0.35ms` 且 `DRS 0.75×` 下反射坐标 100% 对齐无错位。
- **精简 SWOT**：
  - **S（优势）**：全案极度克制发热与带宽（0 额外槽 PBR 增强、烘焙海面替 FFT、256 KB 动态 SDF），天然契合 SteamDeck/移动端与 WebGL2 保底红线。
  - **W（不足）**：`512×512` SDF 图集在同屏超 150 个不重复汉字瞬发（如大规模混战+多路牌）时的“满槽背压降级策略”尚未在设计案写明，需 `I-4` 补齐防闪字兜底规则。
  - **O（机会）**：通过 `window.__ftProfiler.passTextureUnits` 与边缘像素梯度脚本，可把 16 槽与 DRS 防黑边直接固化进 `qa-automation-toolkit` 永久防回归。
  - **T（风险）**：`I-1 ~ I-3` 引入双法线/4S/海面/短毛/GTAO/Bloom 后，虽单 Pass 守住 16 槽，但叠加总片元 ALU 与 `SharedAssets` 显存仍可能推高低端机帧时间，每期必须同步复跑 4 档画质与 `DC <= 135` 门禁。
