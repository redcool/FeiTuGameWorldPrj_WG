// SteelboneKitGeometryAndSmokeHelper.js — 《废土中的正义》v0.5.0.0 钢骨村套件共享材质提取/几何体合批与中央大灶 2 缕轻量炊烟辅助模块（<= 220L）。
// 严守 SPEC-ENG-ROBUSTNESS-001：零空 catch、仅用 NormalBlending 柔和混合、13 件套件复用 1 套主纹理显著控减 VRAM（<= 95MB）。

import { downsampleTextureIfOversized } from './TextureVramBudgetHelper.js';

export function disposeUnusedMaterialAndTextures(mat, keepMat) {
  if (!mat || mat === keepMat) return;
  for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
    if (mat[key] && typeof mat[key].dispose === 'function') {
      mat[key].dispose();
    }
  }
  if (typeof mat.dispose === 'function') mat.dispose();
}

/** 合并多份非索引 BufferGeometry（可选附加各自世界变换矩阵）为单 1-DC BufferGeometry。 */
export function mergeGeometriesWithOptionalMatrices(THREE, entries) {
  if (!entries || entries.length === 0) return null;
  let totalVerts = 0;
  for (const item of entries) {
    totalVerts += item.geo?.getAttribute?.('position')?.count || 0;
  }
  if (totalVerts === 0) return null;

  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);
  const tmpV = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();
  let offset = 0;

  for (const item of entries) {
    const g = item.geo;
    const mat4 = item.matrix || null;
    if (mat4) normalMat.getNormalMatrix(mat4);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    const cnt = p.count;
    for (let i = 0; i < cnt; i += 1) {
      const i3 = (offset + i) * 3;
      const i2 = (offset + i) * 2;
      tmpV.fromBufferAttribute(p, i);
      if (mat4) tmpV.applyMatrix4(mat4);
      posArr[i3] = tmpV.x;
      posArr[i3 + 1] = tmpV.y;
      posArr[i3 + 2] = tmpV.z;
      if (n) {
        tmpN.fromBufferAttribute(n, i);
        if (mat4) tmpN.applyMatrix3(normalMat).normalize();
        normArr[i3] = tmpN.x;
        normArr[i3 + 1] = tmpN.y;
        normArr[i3 + 2] = tmpN.z;
      } else {
        normArr[i3 + 1] = 1;
      }
      if (u) {
        uvArr[i2] = u.getX(i);
        uvArr[i2 + 1] = u.getY(i);
      }
    }
    offset += cnt;
    if (item.disposeAfter) g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  merged.computeBoundingSphere();
  return merged;
}

/** 将单个 steelbone-v2-kit GLB 合并为单份几何体，并跨全部 13 件复用单套主纹理（albedo 512/1024 + 副图压 256px 严控 VRAM）。 */
export function extractMergedGeometriesFromGltf(
  THREE,
  root,
  sharedMaterialState,
  isMobileTier,
  targetAnisotropy
) {
  root.updateMatrixWorld(true);
  const parts = [];

  root.traverse((node) => {
    if (!node.isMesh || !node.geometry) return;
    const rawMat = Array.isArray(node.material) ? node.material[0] : node.material;
    const isWarmEmissive =
      Boolean(rawMat?.emissive) &&
      (rawMat.emissive.r > 0.25 || rawMat.emissive.g > 0.15) &&
      (rawMat.emissiveIntensity ?? 1) > 0.2;

    if (!isWarmEmissive && !sharedMaterialState.primaryMat && rawMat) {
      // VRAM 严格预算 <= 95MB：风格化硬切面图集统一压至 512px + 8x AF（仅 1.3MB VRAM），剥离冗余 ORM/法线副图
      if (rawMat.map) {
        downsampleTextureIfOversized(rawMat.map, 512);
        rawMat.map.anisotropy = Math.min(targetAnisotropy, isMobileTier ? 4 : 8);
        rawMat.map.needsUpdate = true;
      }
      for (const secKey of ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) {
        if (rawMat[secKey]) {
          rawMat[secKey].dispose?.();
          rawMat[secKey] = null;
        }
      }
      rawMat.roughness = Math.max(0.82, Number(rawMat.roughness ?? 0.86));
      rawMat.metalness = Math.min(0.18, Number(rawMat.metalness ?? 0.1));
      rawMat.needsUpdate = true;
      sharedMaterialState.primaryMat = rawMat;
    } else {
      disposeUnusedMaterialAndTextures(rawMat, sharedMaterialState.primaryMat);
    }

    const nonIdx = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
    node.geometry.dispose?.();
    nonIdx.applyMatrix4(node.matrixWorld);
    if (!nonIdx.getAttribute('normal')) nonIdx.computeVertexNormals();
    parts.push({ geo: nonIdx, disposeAfter: true });
  });

  const primaryGeo = mergeGeometriesWithOptionalMatrices(THREE, parts);
  return { primaryGeo };
}

/** 创建中央稀粥大灶 2 缕极轻量柔和炊烟（1 DC InstancedMesh，零纹理程序化柔边 ShaderMaterial，仅用 NormalBlending）。 */
export function createCommunalStoveSmoke(THREE, anchorX, anchorY, anchorZ) {
  const puffCount = 10;
  const planeGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const smokeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uColor: { value: new THREE.Color(0xe6dfd4) },
      uOpacity: { value: 0.44 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPosition = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        if (r > 1.0) discard;
        float soft = pow(max(0.0, 1.0 - r * r), 1.65);
        float a = soft * uOpacity;
        if (a < 0.006) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
  const inst = new THREE.InstancedMesh(planeGeo, smokeMat, puffCount);
  inst.name = 'CommunalStoveChimneySmoke_1DC';
  inst.frustumCulled = false;
  inst.userData.ftEditorIgnorePick = true;

  const dummy = new THREE.Object3D();
  const chimneyOffsets = [
    [-0.52, 2.95, -0.18],
    [0.54, 2.85, 0.16],
  ];
  let elapsed = 0;

  function update(dt, camera) {
    elapsed += Math.min(0.05, Math.max(0.001, dt || 0.016));
    const camYaw = camera ? Math.atan2(camera.position.x - anchorX, camera.position.z - anchorZ) : 0;
    for (let i = 0; i < puffCount; i += 1) {
      const cIdx = i % 2;
      const rank = Math.floor(i / 2);
      const phase = (elapsed * 0.24 + rank * 0.2 + cIdx * 0.11) % 1.0;
      const [ox, oy, oz] = chimneyOffsets[cIdx];
      const swayX = Math.sin(elapsed * 0.9 + i * 1.1) * (0.18 + phase * 0.65);
      const swayZ = Math.cos(elapsed * 0.75 + i * 0.8) * (0.12 + phase * 0.45);
      dummy.position.set(anchorX + ox + swayX, anchorY + oy + phase * 4.2, anchorZ + oz + swayZ);
      dummy.rotation.set(0, camYaw, elapsed * 0.15 + i);
      const sc = 0.55 + phase * 1.65;
      dummy.scale.set(sc, sc * 0.92, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  update(0.016, null);
  return {
    mesh: inst,
    update,
    dispose() {
      planeGeo.dispose();
      smokeMat.dispose();
    },
  };
}
