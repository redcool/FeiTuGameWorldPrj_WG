// TextureVramBudgetHelper.js — 《废土中的正义》v0.4.0.0 纹理显存压缩与静态几何合批公共工具（<= 140L）。
// 设计目的（SP-44）：
//   1. 将 4096×4096 / 2048×2048 外部贴图与 GLB 内嵌超规贴图在上传 GPU 前降至预算上限（1024/512），并释放原 ImageBitmap；
//   2. 将钢骨村静态围栏/残骸/家具/Forma 小件按共享材质合并为单个静态 BufferGeometry，消除 25~35 个零散 DrawCall（严格排除动态门/箱/屋顶/铁梯）。

/**
 * 若纹理分辨率超过 maxDim，使用 2D Canvas 等比缩图替换 texture.image 并释放原图，直降 4×~16× GPU VRAM。
 */
export function downsampleTextureIfOversized(texture, maxDim = 1024) {
  if (!texture || !texture.image || typeof document === 'undefined') return false;
  const img = texture.image;
  const srcW = Number(img.naturalWidth || img.videoWidth || img.width || 0);
  const srcH = Number(img.naturalHeight || img.videoHeight || img.height || 0);
  const cap = Math.max(64, Number(maxDim) || 1024);
  if (srcW <= 0 || srcH <= 0 || (srcW <= cap && srcH <= cap)) return false;

  const scale = cap / Math.max(srcW, srcH);
  const dstW = Math.max(1, Math.round(srcW * scale));
  const dstH = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement('canvas');
  canvas.width = dstW;
  canvas.height = dstH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, dstW, dstH);

  texture.image = canvas;
  texture.needsUpdate = true;
  if (typeof img.close === 'function') {
    try {
      img.close();
    } catch (_err) {
      // 忽略已释放 ImageBitmap
    }
  }
  return true;
}

/**
 * 扫描 GLB 子树材质纹理，压缩超规贴图至预算上限（主色 map<=maxDim，辅助图<=secondaryMaxDim），
 * 可选剥离风格化低模冗余副贴图（normal/roughness/metalness/ao）以大幅削减 GPU 纹理对象数与 VRAM。
 */
export function optimizeGltfSceneTextures(
  rootObject,
  { maxDim = 512, secondaryMaxDim = 256, stripCapeMap = false, stripSecondaryPbrMaps = false } = {}
) {
  if (!rootObject || typeof rootObject.traverse !== 'function') return 0;
  let optimizedCount = 0;
  const visitedTextures = new Set();
  const secondaryKeys = ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];

  rootObject.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    const isCapeNode = /cape/i.test(String(child.name || ''));
    for (const mat of mats) {
      if (!mat) continue;
      const isCapeMat = isCapeNode || /cape/i.test(String(mat.name || ''));
      if (stripCapeMap && isCapeMat && mat.map) {
        mat.map.dispose?.();
        mat.map = null;
        mat.needsUpdate = true;
        optimizedCount += 1;
      }
      if (mat.map && !visitedTextures.has(mat.map)) {
        visitedTextures.add(mat.map);
        if (downsampleTextureIfOversized(mat.map, maxDim)) {
          optimizedCount += 1;
        }
      }
      for (const key of secondaryKeys) {
        const tex = mat[key];
        if (!tex) continue;
        if (stripSecondaryPbrMaps) {
          if (!visitedTextures.has(tex)) {
            visitedTextures.add(tex);
            tex.dispose?.();
          }
          mat[key] = null;
          if (key === 'roughnessMap') mat.roughness = Math.max(0.76, Number(mat.roughness ?? 0.84));
          if (key === 'metalnessMap') mat.metalness = Math.min(0.12, Number(mat.metalness ?? 0.05));
          mat.needsUpdate = true;
          optimizedCount += 1;
          continue;
        }
        if (visitedTextures.has(tex)) continue;
        visitedTextures.add(tex);
        if (downsampleTextureIfOversized(tex, secondaryMaxDim)) {
          optimizedCount += 1;
        }
      }
    }
  });
  return optimizedCount;
}

/**
 * 将同材质静态子物体列表（支持嵌套 Group）烘焙世界矩阵合并为单份非索引 BufferGeometry（1 DrawCall）。
 * 自动兼容含 uv 或含顶点 color 的网格，原临时克隆几何体自动释放避免泄漏。
 */
export function mergeStaticObjectsToSingleGeometry(THREE, rootObjects, { includeUv = true, includeColor = false } = {}) {
  if (!THREE || !Array.isArray(rootObjects) || rootObjects.length === 0) return null;
  const sources = [];
  let totalVerts = 0;
  let anyHasUv = false;
  let anyHasColor = false;

  for (const obj of rootObjects) {
    if (!obj) continue;
    obj.updateMatrixWorld(true);
    obj.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      const srcGeo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry;
      const posAttr = srcGeo.getAttribute('position');
      if (!posAttr || posAttr.count === 0) {
        if (srcGeo !== child.geometry) srcGeo.dispose();
        return;
      }
      const normAttr = srcGeo.getAttribute('normal');
      const uvAttr = includeUv ? srcGeo.getAttribute('uv') : null;
      const colAttr = includeColor ? srcGeo.getAttribute('color') : null;
      if (uvAttr) anyHasUv = true;
      if (colAttr) anyHasColor = true;
      sources.push({
        srcGeo,
        shouldDispose: srcGeo !== child.geometry,
        posAttr,
        normAttr,
        uvAttr,
        colAttr,
        matrixWorld: child.matrixWorld.clone(),
      });
      totalVerts += posAttr.count;
    });
  }

  if (totalVerts === 0) return null;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = anyHasUv ? new Float32Array(totalVerts * 2) : null;
  const colors = anyHasColor ? new Float32Array(totalVerts * 3) : null;

  const tmpPos = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();
  let vCursor = 0;

  for (const item of sources) {
    normalMat.getNormalMatrix(item.matrixWorld);
    const count = item.posAttr.count;
    for (let i = 0; i < count; i += 1) {
      const i3 = (vCursor + i) * 3;
      tmpPos.fromBufferAttribute(item.posAttr, i).applyMatrix4(item.matrixWorld);
      positions[i3] = tmpPos.x;
      positions[i3 + 1] = tmpPos.y;
      positions[i3 + 2] = tmpPos.z;

      if (item.normAttr) {
        tmpNorm.fromBufferAttribute(item.normAttr, i).applyMatrix3(normalMat).normalize();
      } else {
        tmpNorm.set(0, 1, 0);
      }
      normals[i3] = tmpNorm.x;
      normals[i3 + 1] = tmpNorm.y;
      normals[i3 + 2] = tmpNorm.z;

      if (uvs) {
        const i2 = (vCursor + i) * 2;
        if (item.uvAttr) {
          uvs[i2] = item.uvAttr.getX(i);
          uvs[i2 + 1] = item.uvAttr.getY(i);
        } else {
          uvs[i2] = 0;
          uvs[i2 + 1] = 0;
        }
      }
      if (colors) {
        if (item.colAttr) {
          colors[i3] = item.colAttr.getX(i);
          colors[i3 + 1] = item.colAttr.getY(i);
          colors[i3 + 2] = item.colAttr.getZ(i);
        } else {
          colors[i3] = 0.6;
          colors[i3 + 1] = 0.58;
          colors[i3 + 2] = 0.54;
        }
      }
    }
    vCursor += count;
    if (item.shouldDispose) item.srcGeo.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * SP-50：将 64×256 这类低模纯色块调色板贴图无损烘焙至顶点色并释放独立纹理对象，
 * 100% 保持原色彩表现且绝对不触碰 512px 精头/躯干大 UV 贴图。
 */
function bakeSmallPaletteMapToVertexColors(mesh, mat) {
  if (!mesh?.geometry || !mat?.map?.image || typeof document === 'undefined') return false;
  const img = mat.map.image;
  const w = Number(img.naturalWidth || img.width || 0);
  const h = Number(img.naturalHeight || img.height || 0);
  if (w <= 0 || h <= 0 || Math.min(w, h) > 128 || Math.max(w, h) > 256) return false;
  const uvAttr = mesh.geometry.getAttribute?.('uv');
  const posAttr = mesh.geometry.getAttribute?.('position');
  if (!uvAttr || !posAttr || posAttr.count <= 0) return false;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, w, h);
  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return false;
  }

  const flipY = mat.map.flipY !== false;
  const colors = new Float32Array(posAttr.count * 3);
  const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  for (let i = 0; i < posAttr.count; i += 1) {
    let u = uvAttr.getX(i);
    let v = uvAttr.getY(i);
    u = ((u % 1) + 1) % 1;
    v = ((v % 1) + 1) % 1;
    const px = Math.min(w - 1, Math.max(0, Math.floor(u * w)));
    const py = Math.min(h - 1, Math.max(0, Math.floor((flipY ? 1 - v : v) * h)));
    const off = (py * w + px) * 4;
    colors[i * 3] = srgbToLinear(pixels[off] / 255);
    colors[i * 3 + 1] = srgbToLinear(pixels[off + 1] / 255);
    colors[i * 3 + 2] = srgbToLinear(pixels[off + 2] / 255);
  }
  const BufferAttrCtor = posAttr.constructor;
  mesh.geometry.setAttribute('color', new BufferAttrCtor(colors, 3));
  mat.vertexColors = true;
  mat.map.dispose?.();
  mat.map = null;
  mat.needsUpdate = true;
  return true;
}

/** v0.5.0.0：6 核心 NPC V2.1 保留头部大 UV 512px 精头，身体低模压至 256px、配饰调色板无损烘顶点色并剥离冗余副图，严控全动线 VRAM <= 90MB。 */
export function optimizeNpcV21SceneTextures(sceneRoot, { headMaxDim = 512, bodyMaxDim = 256 } = {}) {
  if (!sceneRoot?.traverse) return;
  sceneRoot.traverse((child) => {
    if (!child.isMesh) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    for (const mat of mats) {
      if (!mat) continue;
      const tag = `${child.name || ''} ${mat.name || ''} ${mat.map?.name || ''}`;
      const isHead = /head|face|skin/i.test(tag);
      const isPaletteAcc = !isHead && /palette|_acc\b/i.test(tag);
      if (isPaletteAcc && bakeSmallPaletteMapToVertexColors(child, mat)) {
        // 调色板贴图已无损烘焙至顶点色并释放独立纹理对象
      } else if (mat.map) {
        downsampleTextureIfOversized(mat.map, isHead ? headMaxDim : bodyMaxDim);
      }
      for (const sec of ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
        if (mat[sec]) {
          mat[sec].dispose?.();
          mat[sec] = null;
        }
      }
    }
  });
}
