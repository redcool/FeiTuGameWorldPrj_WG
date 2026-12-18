// WastelandGroundTextureFactory.js — 《废土中的正义》v0.4.0.1 室外日晒废土沙砾 4-Splat、0-DC 外墙风化混凝土与地下室铸铁格栅程序化纹理工厂（<= 280L）。
// 设计目的（SP-43 + 决策 #81 终极美学点睛 v0.4.0.1）：
//   1. 室外地表：去暗红泥涡纹，校准为日晒干爽沙灰褐/焦岩碎砾（512×512 无缝 Albedo + 34×34 细密平铺 + 世界坐标宏尺度 4-Splat 调变）；
//   2. 建筑外墙（0-DC）：为 SteelboneStaticMatteSuperBatch_1DC 挂 256×256 复用风化混凝土浇筑接缝纹理 + 三向世界 UV 与墙脚风沙污渍梯度；
//   3. 地下室排水铁格栅（0-DC）：256×256 暗哑铸铁格栅纹理 + 世界坐标无拉伸 UV，配 roughness=0.70 / #353A40 彻底消除纯白跑道高光。

function hash2d(ix, iy, seed) {
  let n = ((ix * 374761393) ^ (iy * 668265263) ^ (seed * 1442695041)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function tileableValueNoise(u, v, freq, seed) {
  const x = u * freq;
  const y = v * freq;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const ix0 = ((x0 % freq) + freq) % freq;
  const iy0 = ((y0 % freq) + freq) % freq;
  const ix1 = (ix0 + 1) % freq;
  const iy1 = (iy0 + 1) % freq;
  const v00 = hash2d(ix0, iy0, seed);
  const v10 = hash2d(ix1, iy0, seed);
  const v01 = hash2d(ix0, iy1, seed);
  const v11 = hash2d(ix1, iy1, seed);
  const a = v00 + (v10 - v00) * sx;
  const b = v01 + (v11 - v01) * sx;
  return a + (b - a) * sy;
}

/**
 * 为室外地表材质注入世界坐标宏尺度 4-Splat 沙灰褐/焦岩灰/干尘斑驳调变（去红降饱和，无额外纹理槽）。
 */
export function attachWorldSpaceGroundSplatShader(material, cacheSuffix = 'light') {
  if (!material) return material;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFtGroundWorldPos;')
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvFtGroundWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vFtGroundWorldPos;
        float ftGroundHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float ftGroundNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(ftGroundHash(i), ftGroundHash(i + vec2(1.0, 0.0)), u.x),
            mix(ftGroundHash(i + vec2(0.0, 1.0)), ftGroundHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 wp = vFtGroundWorldPos.xz;
        float macroA = ftGroundNoise(wp * 0.055);
        float macroB = ftGroundNoise(wp * 0.14 + vec2(13.7, 7.3));
        float detailC = ftGroundNoise(wp * 0.42 + vec2(3.1, 19.4));
        float roadBand = smoothstep(5.2, 1.2, abs(wp.y - 26.0)) * smoothstep(42.0, 62.0, wp.x);
        float plazaRing = smoothstep(14.0, 3.0, length(wp - vec2(50.0, 50.0)));
        // 决策 #91：宏尺度柔和沙灰褐/焦岩斑驳调变（18m+ 低频去重复网格感）
        vec3 ashRockTint = vec3(0.87, 0.86, 0.84);
        vec3 gravelTint = vec3(1.09, 1.07, 1.02);
        vec3 dustTint = vec3(1.01, 0.99, 0.94);
        vec3 roadGrime = vec3(0.83, 0.82, 0.80);
        vec3 splatTint = mix(ashRockTint, gravelTint, smoothstep(0.28, 0.74, macroA));
        splatTint = mix(splatTint, dustTint, smoothstep(0.42, 0.84, macroB) * 0.52);
        splatTint = mix(splatTint, roadGrime, clamp(roadBand * 0.52 + plazaRing * 0.22, 0.0, 0.62));
        splatTint *= (0.94 + detailC * 0.12);
        diffuseColor.rgb *= splatTint;`
      );
  };
  material.customProgramCacheKey = () => `ft_wasteland_4splat_ground_v2_${cacheSuffix}`;
  return material;
}

/**
 * 生成 512×512 无缝日晒废土沙灰褐/焦岩碎砾 PBR Albedo CanvasTexture（无大涡纹、细密砾石与微风化裂纹）。
 */
export function createWastelandGroundTextureSet(THREE, anisotropy = 8) {
  if (typeof document === 'undefined') {
    return { albedoMap: null, bumpMap: null, dispose() {} };
  }
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');
  if (!aCtx) {
    return { albedoMap: null, bumpMap: null, dispose() {} };
  }

  const aImg = aCtx.createImageData(size, size);
  const aData = aImg.data;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      // 细密多频风沙与干燥砂砾基底（彻底移除低频连续轮廓涡纹）
      const nLow = tileableValueNoise(u, v, 10, 17);
      const nMid = tileableValueNoise(u, v, 32, 41);
      const nFine = tileableValueNoise(u, v, 84, 79);
      const windStreak = tileableValueNoise(u, v * 0.5, 24, 151);
      const grit = hash2d(x, y, 101);

      // 细碎散布浅灰砾石与深焦岩颗粒
      const pebbleA = tileableValueNoise(u, v, 64, 211);
      const pebbleB = tileableValueNoise(u + 0.19, v + 0.37, 96, 257);
      const isLightGravel = pebbleA > 0.77 || pebbleB > 0.84;
      const isDarkChip = pebbleA < 0.16 || pebbleB < 0.12;
      // 极细碎短促干裂点（高频无连续大弯曲线）
      const microCrack = nFine < 0.11 && nMid < 0.42 ? 0.86 : 1.0;

      const blend = nLow * 0.36 + nMid * 0.34 + nFine * 0.20 + windStreak * 0.10;
      // 中性微冷日晒干爽沙灰基调（抵消 22° 暖琥珀残阳偏移，实拍呈清爽沙灰/浅灰褐砾石，彻底去红泥感）
      let r = (164 + (blend - 0.5) * 44 + (grit - 0.5) * 20) * microCrack;
      let g = (163 + (blend - 0.5) * 42 + (grit - 0.5) * 19) * microCrack;
      let b = (159 + (blend - 0.5) * 38 + (grit - 0.5) * 18) * microCrack;

      if (isLightGravel) {
        r += 24; g += 23; b += 20;
      } else if (isDarkChip) {
        r -= 24; g -= 23; b -= 21;
      }

      const idx = (y * size + x) * 4;
      aData[idx] = Math.max(0, Math.min(255, r | 0));
      aData[idx + 1] = Math.max(0, Math.min(255, g | 0));
      aData[idx + 2] = Math.max(0, Math.min(255, b | 0));
      aData[idx + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  // 决策 #91：统一保持 repeat(1, 1)，由地形与区块几何 UV 精确驱动 13.0m 自然平铺周期，根治 repeat×UV 叠加过密摩尔纹
  albedoMap.repeat.set(1, 1);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = Math.max(1, Math.min(16, Number(anisotropy) || 8));
  albedoMap.needsUpdate = true;

  return {
    albedoMap,
    bumpMap: null,
    dispose() {
      albedoMap.dispose();
    },
  };
}

/**
 * 决策 #81 v0.4.0.1（0-DC 建筑外墙去素灰）：生成 256×256 复用风化混凝土模板接缝与细颗粒纹理。
 */
export function createWeatheredConcreteWallTexture(THREE, anisotropy = 8) {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    const ly = y % 64;
    const isHSeam = ly < 4;
    const isHBevel = ly >= 4 && ly < 6;
    const panelBand = Math.floor(y / 64) % 2 === 0 ? 7 : -7;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const rowOff = Math.floor(y / 64) % 2 === 0 ? 0 : 64;
      const lx = (x + rowOff) % 128;
      const isVSeam = lx < 4;
      const isVBevel = lx >= 4 && lx < 6;
      const nBroad = tileableValueNoise(u, v, 6, 307);
      const nPatch = tileableValueNoise(u, v, 14, 331);
      const nGrain = tileableValueNoise(u, v, 40, 353);
      const streak = tileableValueNoise(u * 3.0, v * 0.22, 18, 401);
      const fine = hash2d(x, y, 439);

      // 混凝土模板对拉螺栓孔（每块板 2 处暗坑 + 下方 22px 垂直雨锈挂痕，远近景清晰可读）
      const dHole1 = Math.hypot(lx - 28, ly - 32);
      const dHole2 = Math.hypot(lx - 100, ly - 32);
      const isTieHole = dHole1 < 4.5 || dHole2 < 4.5;
      const isRustDrip =
        ly > 34 &&
        ly < 58 &&
        (Math.abs(lx - 28) < 2.4 || Math.abs(lx - 100) < 2.4);

      // 中性浅灰基值，配合醒目模板拼缝、风化色斑与微粒质感消除纯灰平板感
      let val =
        214 +
        panelBand +
        (nBroad - 0.5) * 44 +
        (nPatch - 0.5) * 30 +
        (nGrain - 0.5) * 22 +
        (streak - 0.5) * 28 +
        (fine - 0.5) * 16;
      if (isHSeam || isVSeam) val -= 78;
      else if (isHBevel || isVBevel) val += 18;
      if (isTieHole) val -= 82;
      else if (isRustDrip) val -= 32 * (1 - (ly - 34) / 24);

      const c = Math.max(76, Math.min(250, val | 0));
      const rustWarm = isRustDrip ? 11 : 0;
      const idx = (y * size + x) * 4;
      data[idx] = Math.min(250, c + rustWarm);
      data[idx + 1] = Math.max(74, c - 2);
      data[idx + 2] = Math.max(70, c - 7 - Math.round(rustWarm * 0.6));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(8, Number(anisotropy) || 8));
  tex.needsUpdate = true;
  return tex;
}

/**
 * 为 InstancedMesh 建筑合批材质注入三向世界坐标 UV（防拉长）与底部风沙水渍梯度（0 新增 DC）。
 */
export function attachWorldSpaceWallConcreteShader(material) {
  if (!material) return material;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vFtWallWorldY;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 ftWallWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          ftWallWp = instanceMatrix * ftWallWp;
        #endif
        ftWallWp = modelMatrix * ftWallWp;
        vFtWallWorldY = ftWallWp.y;
        #ifdef USE_MAP
          vec3 ftWallWn = objectNormal;
          #ifdef USE_INSTANCING
            ftWallWn = mat3(instanceMatrix) * ftWallWn;
          #endif
          ftWallWn = normalize(mat3(modelMatrix) * ftWallWn);
          vec2 ftTriUv = abs(ftWallWn.x) > 0.55
            ? ftWallWp.zy * 0.36
            : (abs(ftWallWn.y) > 0.55 ? ftWallWp.xz * 0.36 : ftWallWp.xy * 0.36);
          vMapUv = ftTriUv;
        #endif`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFtWallWorldY;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // 墙脚 0~1.15m 轻度风沙水渍渐变，消除墙地硬接缝与纯灰墙板原型感
        float baseStain = mix(0.70, 1.0, smoothstep(0.04, 1.15, vFtWallWorldY));
        diffuseColor.rgb *= vec3(baseStain * 1.02, baseStain * 0.99, baseStain * 0.95);`
      );
  };
  material.customProgramCacheKey = () => 'ft_steelbone_weathered_concrete_wall_v1';
  return material;
}

/**
 * 决策 #81 v0.4.0.1（精修 #2）：生成 256×256 地下室工业铸铁排水格栅纹理（0 新增 DC，配合 #353A40 与 roughness=0.70 杜绝纯白跑道反光）。
 */
export function createBasementDrainageGrateTexture(THREE, anisotropy = 8) {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y += 1) {
    const isCrossBar = (y % 32) < 6;
    for (let x = 0; x < size; x += 1) {
      const isLongBar = (x % 16) < 4;
      const isFrameEdge = x < 6 || x >= size - 6 || y < 6 || y >= size - 6;
      const nRust = tileableValueNoise(x / size, y / size, 24, 521);
      const grit = hash2d(x, y, 547);
      const idx = (y * size + x) * 4;
      if (isFrameEdge || isCrossBar || isLongBar) {
        // 哑光铸铁肋条 + 边缘微锈迹（乘以材质底色 #353A40 后呈深冷锈铁）
        const rustBias = nRust > 0.64 ? 14 : 0;
        const base = 204 + (grit - 0.5) * 24;
        data[idx] = Math.min(245, (base + rustBias) | 0);
        data[idx + 1] = Math.min(240, (base + rustBias * 0.3) | 0);
        data[idx + 2] = Math.max(150, (base - rustBias * 0.5) | 0);
        data[idx + 3] = 255;
      } else {
        // 排水槽暗缝（低反射暗灰）
        const slot = 54 + (grit - 0.5) * 14;
        data[idx] = slot | 0;
        data[idx + 1] = (slot + 2) | 0;
        data[idx + 2] = (slot + 5) | 0;
        data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(8, Number(anisotropy) || 8));
  tex.needsUpdate = true;
  return tex;
}

/**
 * 为地下室十字排水铁格栅注入零纹理程序化世界坐标 XZ 铸铁格栅条纹（0 新增纹理对象 / 0 新增 DC，保证纵横 16.5m 格栅清晰且暗哑不过曝）。
 */
export function attachWorldSpaceGrateUvShader(material) {
  if (!material) return material;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFtGrateWorldXZ;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 ftGrateWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          ftGrateWp = instanceMatrix * ftGrateWp;
        #endif
        ftGrateWp = modelMatrix * ftGrateWp;
        vFtGrateWorldXZ = ftGrateWp.xz * 1.45;
        #ifdef USE_MAP
          vMapUv = vFtGrateWorldXZ;
        #endif`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFtGrateWorldXZ;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        #ifndef USE_MAP
          vec2 gCell = fract(vFtGrateWorldXZ * vec2(8.0, 4.0));
          float isBar = max(step(gCell.x, 0.25), step(gCell.y, 0.20));
          float grit = 0.92 + 0.14 * fract(sin(dot(floor(vFtGrateWorldXZ * 48.0), vec2(12.9898, 78.233))) * 43758.5453);
          float shade = mix(0.24, 0.84, isBar) * grit;
          diffuseColor.rgb *= vec3(shade, shade * 1.01, shade * 1.03);
        #endif`
      );
  };
  material.customProgramCacheKey = () => 'ft_basement_iron_grate_procedural_v2';
  return material;
}
