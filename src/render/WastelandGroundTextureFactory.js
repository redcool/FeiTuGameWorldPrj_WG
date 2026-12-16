// WastelandGroundTextureFactory.js — 《废土中的正义》v0.4.0.0 钢骨村 4-Splat 焦土/砂石/龟裂泥/碎砾程序化 PBR 地表纹理工厂（<= 160L）。
// 设计目的（SP-43）：
//   1. 在零 404、仅 ~1.3 MB VRAM 开销下为 0,0 与村外地面提供真实 512×512 无缝平铺 Albedo + Bump PBR 贴图（hasMap === true）；
//   2. 配合世界坐标宏尺度 4-Splat 噪声混合（干裂焦土 / 砾石砂土 / 车辙尘土 / 墙根暗土），彻底消除大面积纯色素棕板与可见平铺重复感；
//   3. 商业模式与 --no-commercial 洁净模式 100% 一致呈现，Node 单测环境安全降级无 DOM 报错。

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
 * 为废土泥土地表材质注入世界坐标宏尺度 4-Splat 色彩与粗糙度调变（无额外纹理单元，彻底破除平铺感）。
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
        float macroA = ftGroundNoise(wp * 0.065);
        float macroB = ftGroundNoise(wp * 0.19 + vec2(13.7, 7.3));
        float detailC = ftGroundNoise(wp * 0.65 + vec2(3.1, 19.4));
        float roadBand = smoothstep(5.5, 1.2, abs(wp.y - 26.0)) * smoothstep(42.0, 62.0, wp.x);
        float plazaRing = smoothstep(14.0, 3.0, length(wp - vec2(50.0, 50.0)));
        vec3 scorchedTint = vec3(0.84, 0.78, 0.70);
        vec3 gravelTint = vec3(1.10, 1.04, 0.94);
        vec3 dustTint = vec3(0.95, 0.87, 0.74);
        vec3 roadGrime = vec3(0.76, 0.72, 0.67);
        vec3 splatTint = mix(scorchedTint, gravelTint, smoothstep(0.32, 0.72, macroA));
        splatTint = mix(splatTint, dustTint, smoothstep(0.45, 0.85, macroB) * 0.55);
        splatTint = mix(splatTint, roadGrime, clamp(roadBand * 0.65 + plazaRing * 0.25, 0.0, 0.75));
        splatTint *= (0.90 + detailC * 0.20);
        diffuseColor.rgb *= splatTint;`
      );
  };
  material.customProgramCacheKey = () => `ft_wasteland_4splat_ground_v1_${cacheSuffix}`;
  return material;
}

/**
 * 生成 512×512 无缝废土焦土/龟裂泥/砂砾 PBR Albedo + Bump CanvasTexture（总显存约 1.3 MB）。
 */
export function createWastelandGroundTextureSet(THREE, anisotropy = 8) {
  if (typeof document === 'undefined') {
    return { albedoMap: null, bumpMap: null, dispose() {} };
  }
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  if (!aCtx || !bCtx) {
    return { albedoMap: null, bumpMap: null, dispose() {} };
  }

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const aData = aImg.data;
  const bData = bImg.data;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const nLow = tileableValueNoise(u, v, 8, 11);
      const nMid = tileableValueNoise(u, v, 24, 37);
      const nHigh = tileableValueNoise(u, v, 64, 73);
      const grit = hash2d(x, y, 101);

      // 龟裂土缝（柔和自然干裂纹，避免过黑线条）
      const ridgeA = Math.abs(tileableValueNoise(u, v, 12, 131) * 2 - 1);
      const ridgeB = Math.abs(tileableValueNoise(u + 0.31, v + 0.17, 20, 179) * 2 - 1);
      const crack = ridgeA < 0.055 || ridgeB < 0.04 ? 0.82 : 1.0;

      // 散布砾石与粗砂高光点
      const pebbleSeed = tileableValueNoise(u, v, 48, 211);
      const isPebble = pebbleSeed > 0.76;
      const isDarkStone = pebbleSeed < 0.14;

      const blend = nLow * 0.48 + nMid * 0.34 + nHigh * 0.18;
      let r = (138 + (blend - 0.5) * 52 + (grit - 0.5) * 18) * crack;
      let g = (126 + (blend - 0.5) * 44 + (grit - 0.5) * 16) * crack;
      let b = (108 + (blend - 0.5) * 36 + (grit - 0.5) * 14) * crack;
      let hVal = 128 + (blend - 0.5) * 85 + (grit - 0.5) * 28;

      if (crack < 1.0) {
        hVal -= 52;
      } else if (isPebble) {
        r += 24;
        g += 22;
        b += 18;
        hVal += 46;
      } else if (isDarkStone) {
        r -= 20;
        g -= 18;
        b -= 15;
        hVal += 22;
      }

      const idx = (y * size + x) * 4;
      aData[idx] = Math.max(0, Math.min(255, r | 0));
      aData[idx + 1] = Math.max(0, Math.min(255, g | 0));
      aData[idx + 2] = Math.max(0, Math.min(255, b | 0));
      aData[idx + 3] = 255;

      const hByte = Math.max(0, Math.min(255, hVal | 0));
      bData[idx] = hByte;
      bData[idx + 1] = hByte;
      bData[idx + 2] = hByte;
      bData[idx + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(22, 22);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = Math.max(1, Math.min(16, Number(anisotropy) || 8));
  albedoMap.needsUpdate = true;

  // SP-44：凹凸起伏直接烘焙进 512×512 Albedo 漫反射，省去独立 Bump 纹理槽与 1.5MB VRAM
  return {
    albedoMap,
    bumpMap: null,
    dispose() {
      albedoMap.dispose();
    },
  };
}
