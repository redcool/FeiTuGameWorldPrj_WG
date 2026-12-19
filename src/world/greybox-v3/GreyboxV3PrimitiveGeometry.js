// GreyboxV3PrimitiveGeometry.js — SketchUp 建筑体块基础几何工厂（立方体/斜楔体/双坡屋顶棱柱/圆柱 + 多材质分组合批，<= 260L）。
// 所有面自动按真实米制尺度映射 1m×1m 棋盘格 UV（1 UV = 5.0m），确保任意斜坡/屋顶/圆柱均无拉伸畸变。

const UV_PER_METER = 0.2;

function pushQuad(posArr, normArr, uvArr, idxArr, p0, p1, p2, p3, nx, ny, nz) {
  const base = posArr.length / 3;
  // 按法线构建正交切平面基向量，确保斜坡/屋面同样保持精确 1m 计量方格
  let ux = 1; let uy = 0; let uz = 0;
  if (Math.abs(nx) > 0.85) { ux = 0; uy = 0; uz = 1; }
  const dot = ux * nx + uy * ny + uz * nz;
  ux -= dot * nx; uy -= dot * ny; uz -= dot * nz;
  const uLen = Math.hypot(ux, uy, uz) || 1;
  ux /= uLen; uy /= uLen; uz /= uLen;
  const vx = ny * uz - nz * uy;
  const vy = nz * ux - nx * uz;
  const vz = nx * uy - ny * ux;

  const pts = [p0, p1, p2, p3];
  for (const p of pts) {
    posArr.push(p[0], p[1], p[2]);
    normArr.push(nx, ny, nz);
    uvArr.push((p[0] * ux + p[1] * uy + p[2] * uz) * UV_PER_METER, (p[0] * vx + p[1] * vy + p[2] * vz) * UV_PER_METER);
  }
  idxArr.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function pushTri(posArr, normArr, uvArr, idxArr, p0, p1, p2, nx, ny, nz) {
  const base = posArr.length / 3;
  let ux = 1; let uy = 0; let uz = 0;
  if (Math.abs(nx) > 0.85) { ux = 0; uy = 0; uz = 1; }
  const dot = ux * nx + uy * ny + uz * nz;
  ux -= dot * nx; uy -= dot * ny; uz -= dot * nz;
  const uLen = Math.hypot(ux, uy, uz) || 1;
  ux /= uLen; uy /= uLen; uz /= uLen;
  const vx = ny * uz - nz * uy;
  const vy = nz * ux - nx * uz;
  const vz = nx * uy - ny * ux;

  for (const p of [p0, p1, p2]) {
    posArr.push(p[0], p[1], p[2]);
    normArr.push(nx, ny, nz);
    uvArr.push((p[0] * ux + p[1] * uy + p[2] * uz) * UV_PER_METER, (p[0] * vx + p[1] * vy + p[2] * vz) * UV_PER_METER);
  }
  idxArr.push(base, base + 1, base + 2);
}

function buildBufferGeo(THREE, posArr, normArr, uvArr, idxArr) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
  geo.setIndex(idxArr);
  return geo;
}

/**
 * 标准 1m 计量斜楔体：高边在 -X（y=+sy/2），向 +X 坡降至 y=-sy/2，可通过 ry 旋转至任意坡向。
 */
export function createMetricWedgeGeometry(THREE, sx, sy, sz) {
  const hx = sx * 0.5; const hy = sy * 0.5; const hz = sz * 0.5;
  const p = []; const n = []; const u = []; const idx = [];
  // +Z 前三角 / -Z 后三角
  pushTri(p, n, u, idx, [-hx, -hy, hz], [hx, -hy, hz], [-hx, hy, hz], 0, 0, 1);
  pushTri(p, n, u, idx, [hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], 0, 0, -1);
  // 底面 (-Y) 与 高背立面 (-X)
  pushQuad(p, n, u, idx, [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], 0, -1, 0);
  pushQuad(p, n, u, idx, [-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], -1, 0, 0);
  // 坡面（外法线 +sy, +sx, 0）
  const sLen = Math.hypot(sy, sx) || 1;
  pushQuad(p, n, u, idx, [-hx, hy, hz], [hx, -hy, hz], [hx, -hy, -hz], [-hx, hy, -hz], sy / sLen, sx / sLen, 0);
  return buildBufferGeo(THREE, p, n, u, idx);
}

/**
 * 标准 1m 计量三角屋顶棱柱（山墙三角体块）：底面 y=0，屋脊 y=sy，默认屋脊沿 X 轴（长 sx，跨度 sz）。
 */
export function createMetricGablePrismGeometry(THREE, sx, sy, sz) {
  const hx = sx * 0.5; const hz = sz * 0.5;
  const p = []; const n = []; const u = []; const idx = [];
  // +X / -X 山墙三角面
  pushTri(p, n, u, idx, [hx, 0, hz], [hx, 0, -hz], [hx, sy, 0], 1, 0, 0);
  pushTri(p, n, u, idx, [-hx, 0, -hz], [-hx, 0, hz], [-hx, sy, 0], -1, 0, 0);
  // 底面
  pushQuad(p, n, u, idx, [-hx, 0, -hz], [hx, 0, -hz], [hx, 0, hz], [-hx, 0, hz], 0, -1, 0);
  // +Z / -Z 坡面
  const sLen = Math.hypot(hz, sy) || 1;
  pushQuad(p, n, u, idx, [-hx, 0, hz], [hx, 0, hz], [hx, sy, 0], [-hx, sy, 0], 0, hz / sLen, sy / sLen);
  pushQuad(p, n, u, idx, [hx, 0, -hz], [-hx, 0, -hz], [-hx, sy, 0], [hx, sy, 0], 0, hz / sLen, -sy / sLen);
  return buildBufferGeo(THREE, p, n, u, idx);
}

/**
 * 标准 1m 计量圆柱/八角柱体（用于老石井、烟囱、轮胎、油桶、地下粗管道）。
 */
export function createMetricCylinderGeometry(THREE, rTop, rBot, height, radialSegments = 12) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, height, radialSegments);
  const uv = geo.getAttribute('uv');
  const rAvg = (rTop + rBot) * 0.5;
  const circ = Math.max(0.5, 2 * Math.PI * rAvg);
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, uv.getX(i) * circ * UV_PER_METER, uv.getY(i) * height * UV_PER_METER);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * 标准 1m 计量立方体（与既有棋盘格 UV 完全一致）。
 */
export function createMetricBoxGeo(THREE, sx, sy, sz) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const uv = geo.getAttribute('uv');
  const norm = geo.getAttribute('normal');
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + sx * 0.5) * UV_PER_METER, (pz + sz * 0.5) * UV_PER_METER);
    else if (nx > 0.5) uv.setXY(i, (pz + sz * 0.5) * UV_PER_METER, (py + sy * 0.5) * UV_PER_METER);
    else uv.setXY(i, (px + sx * 0.5) * UV_PER_METER, (py + sy * 0.5) * UV_PER_METER);
  }
  uv.needsUpdate = true;
  return geo;
}

function createPrimitiveFromSpec(THREE, s) {
  const kind = s.kind || 'box';
  if (kind === 'wedge') return createMetricWedgeGeometry(THREE, s.sx, s.sy, s.sz);
  if (kind === 'gable') return createMetricGablePrismGeometry(THREE, s.sx, s.sy, s.sz);
  if (kind === 'cyl') return createMetricCylinderGeometry(THREE, s.rt ?? s.r ?? 0.5, s.rb ?? s.r ?? 0.5, s.h ?? s.sy ?? 1, s.seg ?? 12);
  return createMetricBoxGeo(THREE, s.sx, s.sy, s.sz);
}

/**
 * 将混合基础体列表（box/wedge/gable/cyl）合并为单 1 DC BufferGeometry。
 */
export function mergeMetricPrimitives(THREE, specs) {
  if (!specs || specs.length === 0) return null;
  const geoms = [];
  const mat4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const posV = new THREE.Vector3();
  const oneScale = new THREE.Vector3(1, 1, 1);

  for (const s of specs) {
    const g = createPrimitiveFromSpec(THREE, s);
    posV.set(s.x || 0, s.y || 0, s.z || 0);
    euler.set(s.rx || 0, s.ry || 0, s.rz || 0, s.order || 'YXZ');
    quat.setFromEuler(euler);
    mat4.compose(posV, quat, oneScale);
    g.applyMatrix4(mat4);
    geoms.push(g);
  }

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
      const arr = g.index.array;
      for (let k = 0; k < arr.length; k += 1) indices[iOff + k] = arr[k] + vOff;
      iOff += arr.length;
    } else {
      for (let k = 0; k < p.count; k += 1) indices[iOff + k] = vOff + k;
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
 * 将按材质分组的基础体列表合并为单个带 groups 的 BufferGeometry（用于单栋建筑 1 Mesh 多材质、点选移动一体化）。
 */
export function mergeMultiMaterialPrimitives(THREE, buckets) {
  const valid = buckets.map((specs, matIdx) => ({ matIdx, geo: mergeMetricPrimitives(THREE, specs) })).filter((b) => b.geo);
  if (valid.length === 0) return null;
  let totalVerts = 0;
  let totalIndices = 0;
  for (const b of valid) {
    totalVerts += b.geo.getAttribute('position').count;
    totalIndices += b.geo.index.count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);
  const merged = new THREE.BufferGeometry();

  let vOff = 0;
  let iOff = 0;
  for (const b of valid) {
    const p = b.geo.getAttribute('position');
    const n = b.geo.getAttribute('normal');
    const u = b.geo.getAttribute('uv');
    const idx = b.geo.index.array;
    positions.set(p.array, vOff * 3);
    normals.set(n.array, vOff * 3);
    uvs.set(u.array, vOff * 2);
    for (let k = 0; k < idx.length; k += 1) indices[iOff + k] = idx[k] + vOff;
    merged.addGroup(iOff, idx.length, b.matIdx);
    vOff += p.count;
    iOff += idx.length;
    b.geo.dispose();
  }

  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}
