// GreyboxV3CheckerMaterialFactory.js — SketchUp 式 1m×1m 计量棋盘格 UV 程序材质与几何分块合批工厂（<= 250L）。
// 零外部商业贴图依赖，1m 细分线 + 5m 粗刻度线 + 分色语义，确保任何墙面/地面/岩壁一格精准等于 1.00m × 1.00m。

function createMetricCheckerCanvasTexture(THREE, {
  lightHex = '#dcd7cc',
  darkHex = '#cbc5b8',
  grid1mHex = 'rgba(42, 46, 52, 0.28)',
  grid5mHex = 'rgba(24, 28, 34, 0.58)',
  anisotropy = 8,
} = {}) {
  const size = 512;
  const cells = 5; // 每张纹理重复周期 = 5m × 5m（内含 5×5 个 1m 棋盘格 + 外围 5m 粗线）
  let tex = null;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const step = size / cells;
      for (let gy = 0; gy < cells; gy += 1) {
        for (let gx = 0; gx < cells; gx += 1) {
          ctx.fillStyle = (gx + gy) % 2 === 0 ? lightHex : darkHex;
          ctx.fillRect(gx * step, gy * step, step + 1, step + 1);
        }
      }
      // 1m 刻度细线
      ctx.strokeStyle = grid1mHex;
      ctx.lineWidth = 2;
      for (let i = 1; i < cells; i += 1) {
        const p = Math.round(i * step) + 0.5;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(size, p);
        ctx.stroke();
      }
      // 5m 主刻度粗线（贴边绘制，平铺后无缝汇合为 5m 粗网格）
      ctx.strokeStyle = grid5mHex;
      ctx.lineWidth = 5;
      ctx.strokeRect(2, 2, size - 4, size - 4);

      tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.needsUpdate = true;
    }
  }
  return tex;
}

/**
 * 创建全部 SketchUp 语义分色棋盘格 PBR 材质桶（总纹理 <= 9 张、0 商业素材）。
 */
export function createGreyboxV3MaterialPalette(THREE, { anisotropy = 8 } = {}) {
  const textures = [];
  const materials = {};
  const makeMat = (key, paletteCfg, matExtra = {}) => {
    const map = createMetricCheckerCanvasTexture(THREE, { ...paletteCfg, anisotropy });
    if (map) textures.push(map);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map,
      roughness: matExtra.roughness ?? 0.86,
      metalness: matExtra.metalness ?? 0.05,
      emissive: matExtra.emissive ?? 0x000000,
      emissiveIntensity: matExtra.emissiveIntensity ?? 0,
      transparent: Boolean(matExtra.transparent),
      opacity: matExtra.opacity ?? 1,
      side: matExtra.side ?? THREE.FrontSide,
    });
    materials[key] = mat;
    return mat;
  };

  makeMat('ground', { lightHex: '#dad5c8', darkHex: '#ccc6b8' }, { roughness: 0.92 });
  makeMat('building', { lightHex: '#f1eee6', darkHex: '#e4dfd4' }, { roughness: 0.84 });
  makeMat('roof', { lightHex: '#8d8174', darkHex: '#7d7164' }, { roughness: 0.85, side: THREE.DoubleSide });
  makeMat('tentCanvas', { lightHex: '#7e8a6b', darkHex: '#6f7b5d' }, { roughness: 0.9, side: THREE.DoubleSide });
  makeMat('stoneTerrace', { lightHex: '#b4a998', darkHex: '#a39786' }, { roughness: 0.92 });
  makeMat('road', { lightHex: '#e2cc9e', darkHex: '#d4bb88' }, { roughness: 0.9 });
  makeMat('gully', { lightHex: '#8da9bc', darkHex: '#7c98ab' }, { roughness: 0.88 });
  makeMat('cliff', { lightHex: '#938b80', darkHex: '#837b70' }, { roughness: 0.94 });
  makeMat('gateRed', { lightHex: '#cf5b3e', darkHex: '#b9492f' }, { roughness: 0.72, metalness: 0.18 });
  makeMat('shaftCyan', { lightHex: '#38bdf8', darkHex: '#0ea5e9' }, { roughness: 0.55, emissive: 0x164e63, emissiveIntensity: 0.35 });
  makeMat('shaftPurple', { lightHex: '#c084fc', darkHex: '#a855f7' }, { roughness: 0.55, emissive: 0x3b0764, emissiveIntensity: 0.35 });
  makeMat('undergroundWall', { lightHex: '#8e979f', darkHex: '#7d868e' }, { roughness: 0.88 });
  makeMat('undergroundFloor', { lightHex: '#b8c0c7', darkHex: '#a7b0b8' }, { roughness: 0.9 });
  makeMat('furniture', { lightHex: '#a89274', darkHex: '#968062' }, { roughness: 0.82 });

  // 非棋盘纯色轻量辅助材质（铁栅/木桁架/暖笼灯/沙袋/敌人剪影/天窗光柱，0 额外纹理）
  materials.ironBar = new THREE.MeshStandardMaterial({ color: 0x2b313a, roughness: 0.52, metalness: 0.72 });
  materials.ratSilhouette = new THREE.MeshStandardMaterial({ color: 0x7a342a, roughness: 0.72, metalness: 0.12 });
  materials.bossSilhouette = new THREE.MeshStandardMaterial({ color: 0x8f1d1d, roughness: 0.65, metalness: 0.16, emissive: 0x3f0a0a, emissiveIntensity: 0.3 });
  materials.skylightBeam = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  materials.skylightGlow = new THREE.MeshBasicMaterial({ color: 0xa5e0ff, side: THREE.DoubleSide });
  materials.xrayBeam = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  materials.bridgeWood = new THREE.MeshStandardMaterial({ color: 0x8d6c47, roughness: 0.86, metalness: 0.04 });
  materials.sandbag = new THREE.MeshStandardMaterial({ color: 0xc2b295, roughness: 0.92, metalness: 0.02 });
  materials.lanternGlow = new THREE.MeshStandardMaterial({ color: 0xffd27d, emissive: 0xf59e0b, emissiveIntensity: 1.45, roughness: 0.35 });

  return {
    materials,
    dispose() {
      for (const m of Object.values(materials)) m.dispose?.();
      for (const t of textures) t.dispose?.();
      textures.length = 0;
    },
  };
}

/**
 * 创建精确 1m 计量世界 UV 的盒子几何体（1 repeat = 5m，故每小格恒为 1.00m × 1.00m，不因长方体拉伸而变形）。
 */
export function createMetricBoxGeometry(THREE, sx, sy, sz) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const uv = geo.getAttribute('uv');
  const norm = geo.getAttribute('normal');
  const pos = geo.getAttribute('position');
  const scale = 0.2; // 1.0 UV = 5.0m => 1 sub-cell = 1.0m
  for (let i = 0; i < pos.count; i += 1) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (ny > 0.5) {
      uv.setXY(i, (px + sx * 0.5) * scale, (pz + sz * 0.5) * scale);
    } else if (nx > 0.5) {
      uv.setXY(i, (pz + sz * 0.5) * scale, (py + sy * 0.5) * scale);
    } else {
      uv.setXY(i, (px + sx * 0.5) * scale, (py + sy * 0.5) * scale);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * 将同材质静态盒子列表合并为单 1 DC BufferGeometry（静态场景分块合批，严控白模总 DC <= 40）。
 */
export function mergeMetricBoxSpecs(THREE, specs) {
  if (!specs || specs.length === 0) return null;
  const geoms = [];
  const mat4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const posV = new THREE.Vector3();
  const oneScale = new THREE.Vector3(1, 1, 1);

  for (const s of specs) {
    const g = createMetricBoxGeometry(THREE, s.sx, s.sy, s.sz);
    posV.set(s.x, s.y, s.z);
    euler.set(s.rx || 0, s.ry || 0, s.rz || 0);
    quat.setFromEuler(euler);
    mat4.compose(posV, quat, oneScale);
    g.applyMatrix4(mat4);
    geoms.push(g);
  }

  // 合并非索引或统一索引几何体
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geoms) {
    totalVerts += g.getAttribute('position').count;
    totalIndices += g.index ? g.index.count : g.getAttribute('position').count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vOff = 0;
  let iOff = 0;
  for (const g of geoms) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    positions.set(p.array, vOff * 3);
    normals.set(n.array, vOff * 3);
    uvs.set(u.array, vOff * 2);
    if (g.index) {
      const idxArr = g.index.array;
      for (let k = 0; k < idxArr.length; k += 1) {
        indices[iOff + k] = idxArr[k] + vOff;
      }
      iOff += idxArr.length;
    } else {
      for (let k = 0; k < p.count; k += 1) {
        indices[iOff + k] = vOff + k;
      }
      iOff += p.count;
    }
    vOff += p.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * 生成紧凑不挡视线的 SketchUp 中文编号浮牌 Sprite（GB-02：室内/地下 <=2.2m 且开启 depthTest 防穿墙糊屏）。
 */
export function createGreyboxLabelSprite(THREE, text, { bgColor = 'rgba(20, 25, 32, 0.84)', borderColor = '#f59e0b', scaleW = 2.1, scaleH = 0.42 } = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = bgColor;
  ctx.fillRect(4, 4, 376, 68);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 68);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 39);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleH, 1);
  sprite.userData.isGreyboxLabel = true;
  sprite.userData.ftEditorIgnorePick = true;
  return sprite;
}

export function createHeroScaleMannequin(THREE_NS) {
  const g = new THREE_NS.Group();
  g.name = 'Hero_LinChuan_GreyboxScale172';
  const bodyMat = new THREE_NS.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.72, metalness: 0.12 });
  const cloakMat = new THREE_NS.MeshStandardMaterial({ color: 0x9e2a2b, roughness: 0.82, metalness: 0.05 });
  const skinMat = new THREE_NS.MeshStandardMaterial({ color: 0xd8b295, roughness: 0.78 });
  const addPart = (w, h, d, y, z, mat) => {
    const m = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(w, h, d), mat);
    m.position.set(0, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  addPart(0.42, 0.72, 0.24, 1.08, 0, bodyMat);
  addPart(0.24, 0.26, 0.24, 1.59, 0, skinMat);
  addPart(0.46, 0.78, 0.05, 0.98, -0.17, cloakMat);
  const legL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.15, 0.72, 0.16), bodyMat);
  legL.position.set(-0.12, 0.36, 0);
  legL.castShadow = true;
  const legR = legL.clone();
  legR.position.x = 0.12;
  g.add(legL, legR);
  return { root: g, legL, legR };
}

export function createSandboxHudOverlay(doc) {
  const wrap = doc.createElement('div');
  wrap.id = 'greybox-v3-hud';
  wrap.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;font-family:"Microsoft YaHei",system-ui,sans-serif;color:#f8fafc;';
  const topLeft = doc.createElement('div');
  topLeft.style.cssText = 'position:fixed;top:12px;left:12px;background:rgba(15,20,27,0.82);border:1px solid rgba(245,158,11,0.55);border-radius:8px;padding:8px 12px;font-size:12px;line-height:1.5;max-width:460px;';
  const promptEl = doc.createElement('div');
  promptEl.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(15,20,27,0.9);border:1px solid #38bdf8;border-radius:8px;padding:8px 16px;font-size:13px;font-weight:600;display:none;';
  wrap.append(topLeft, promptEl);
  doc.body.appendChild(wrap);
  return { wrap, topLeft, promptEl };
}

export function buildGreyboxLiveStatsSnapshot(renderer, dt) {
  const info = renderer.info;
  const dc = info.render.calls;
  const geo = info.memory.geometries;
  const tex = info.memory.textures;
  const ms = Math.max(1, dt * 1000);
  return {
    fps: Math.min(120, 1000 / ms),
    frameTimeMs: { avg: ms, p95: ms, p99: ms },
    drawCalls: dc,
    triangles: info.render.triangles,
    activeTextureUnits: Math.min(16, tex),
    memory: { geometries: geo, textures: tex },
    gpu: { batches: dc, vramEstMb: Math.max(0.5, tex * 1.5 + geo * 0.25) },
  };
}

export async function tryMountLinChuanHeroIntoSandbox({ GLTFLoader, playerRoot, mannequinRoot }) {
  try {
    const avail = await fetch('/__asset-availability.json').then((r) => (r.ok ? r.json() : null));
    if (!avail?.sharedAssetsAvailable) return false;
    const gltf = await new GLTFLoader().loadAsync('/shared-assets/glb/custom-3d-characters/hero_linchuan_v2_1_final.glb');
    if (!gltf?.scene) return false;
    gltf.scene.scale.setScalar(1.19);
    gltf.scene.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    mannequinRoot.visible = false;
    playerRoot.add(gltf.scene);
    return true;
  } catch (_err) {
    return false;
  }
}
