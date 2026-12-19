// GreyboxV3BuildingMassingBuilder.js — 决策 #93 Step 2.1（12 栋原画级建筑体块白模建造器，<= 420L）。
// 严格保持 12 栋 100% 空心可进 + 净高 >=3.5m + 右手系正旋 +rotDeg，赋予每栋双坡/单斜/敞开木桁架/军用帐篷/7.2m高脚哨塔轮廓。

import {
  GREYBOX_V3_BOUNDS,
  GREYBOX_V3_BUILDINGS,
  buildHollowWallSegments,
  planRotDegToWorldRotY,
  planToWorldZ,
} from './SteelboneV3GreyboxSpec.js';
import {
  mergeMetricPrimitives,
  mergeMultiMaterialPrimitives,
} from './GreyboxV3PrimitiveGeometry.js';

// 将建筑局部坐标 (lx, ly, threeZ) 转换至 Three.js 世界坐标（用于跨栋合批木桁架/石台基/铁件，严控 <=55 DC）
function localToWorldSpec(b, s) {
  const rad = planRotDegToWorldRotY(b.rotDeg);
  const c = Math.cos(rad);
  const sA = Math.sin(rad);
  const lx = s.x || 0;
  const lz = s.z || 0;
  const wx = b.x + lx * c + lz * sA;
  const wz = planToWorldZ(b.z) - lx * sA + lz * c;
  return { ...s, x: wx, y: b.baseY + (s.y || 0), z: wz, ry: (s.ry || 0) + rad };
}

function appendGableRoof(b, wallSpecs, roofSpecs, timberSpecs, metalSpecs) {
  const pitchH = b.roofPitchH || 2.0;
  const overX = 0.65;
  const overZ = 0.72;
  const halfD = b.d * 0.5;
  const slopeAngle = Math.atan2(pitchH, halfD);
  const slopeLen = Math.hypot(halfD + overZ, pitchH * (1 + overZ / halfD)) + 0.08;
  const midZ = (halfD + overZ) * 0.5;
  const midY = b.h + pitchH * 0.5 - (overZ * pitchH / halfD) * 0.5 + 0.1;

  // 非敞开桁架屋加实体山墙三角壁；B02 敞开式修械棚留空山墙露出内部木桁架！
  if (b.roofType !== 'open_truss') {
    wallSpecs.push({ kind: 'gable', x: 0, y: b.h, z: 0, sx: b.w - 0.08, sy: pitchH, sz: b.d - 0.04 });
  } else {
    // B02 敞开木桁架：3 榀完整三角形木桁架（下弦拉梁 + 中心立柱 + 两侧斜撑 + 檩条 + 敞开东口立柱，严密贴合屋面下沿零穿出）
    for (const tx of [-b.w * 0.44, 0, b.w * 0.44]) {
      timberSpecs.push(
        { x: tx, y: b.h + 0.1, z: 0, sx: 0.24, sy: 0.24, sz: b.d - 0.1 },
        { x: tx, y: b.h + pitchH * 0.46, z: 0, sx: 0.22, sy: pitchH * 0.9, sz: 0.22 },
        { x: tx, y: b.h + pitchH * 0.44, z: -b.d * 0.24, sx: 0.2, sy: 0.2, sz: Math.hypot(halfD, pitchH) * 0.88, rx: slopeAngle },
        { x: tx, y: b.h + pitchH * 0.44, z: b.d * 0.24, sx: 0.2, sy: 0.2, sz: Math.hypot(halfD, pitchH) * 0.88, rx: -slopeAngle },
        { x: tx, y: b.h + pitchH * 0.26, z: -b.d * 0.16, sx: 0.16, sy: 0.16, sz: b.d * 0.26, rx: -0.58 },
        { x: tx, y: b.h + pitchH * 0.26, z: b.d * 0.16, sx: 0.16, sy: 0.16, sz: b.d * 0.26, rx: 0.58 }
      );
    }
    timberSpecs.push(
      { x: 0, y: b.h + pitchH - 0.14, z: 0, sx: b.w + overX * 1.8, sy: 0.24, sz: 0.24 },
      { x: b.w * 0.48, y: b.h * 0.5, z: -2.1, sx: 0.28, sy: b.h, sz: 0.28 },
      { x: b.w * 0.48, y: b.h * 0.5, z: 2.1, sx: 0.28, sy: b.h, sz: 0.28 }
    );
  }

  // 双坡出挑屋面厚板 + 屋脊盖梁
  roofSpecs.push(
    { x: 0, y: midY, z: midZ, sx: b.w + overX * 2, sy: 0.18, sz: slopeLen, rx: slopeAngle },
    { x: 0, y: midY, z: -midZ, sx: b.w + overX * 2, sy: 0.18, sz: slopeLen, rx: -slopeAngle },
    { x: 0, y: b.h + pitchH + 0.14, z: 0, sx: b.w + overX * 2 + 0.1, sy: 0.22, sz: 0.32 }
  );

  // B01 屋顶 3 枚废旧压顶轮胎占位（顺南坡倾角贴附屋面）
  if (b.roofTires) {
    for (let i = 0; i < b.roofTires; i += 1) {
      const tx = -2.4 + i * 2.35;
      const tz = halfD * 0.46 + (i % 2) * 0.35;
      const ty = b.h + pitchH * (1 - tz / halfD) + 0.26;
      metalSpecs.push({ kind: 'cyl', x: tx, y: ty, z: tz, r: 0.54, h: 0.34, seg: 10, rx: slopeAngle });
    }
  }
}

function appendMonoRoof(b, wallSpecs, roofSpecs) {
  const pitchH = b.roofPitchH || 1.4;
  const overX = 0.55;
  const overZ = 0.65;
  const slopeAngle = Math.atan2(pitchH, b.d);
  const slopeLen = Math.hypot(b.d + overZ * 2, pitchH * (1 + (overZ * 2) / b.d));
  // 坡楔填墙（北高南低：wedge 默认 -X 高 +X 低，绕 Y 转 -PI/2 => -Z 高 +Z 低）
  wallSpecs.push({ kind: 'wedge', x: 0, y: b.h + pitchH * 0.5, z: 0, sx: b.d - 0.04, sy: pitchH, sz: b.w - 0.08, ry: -Math.PI * 0.5 });
  roofSpecs.push({ x: 0, y: b.h + pitchH * 0.5 + 0.14, z: 0, sx: b.w + overX * 2, sy: 0.18, sz: slopeLen, rx: slopeAngle });
}

function appendTentRoofAndRack(b, roofSpecs, timberSpecs) {
  const pitchH = b.roofPitchH || 2.2;
  const over = 0.55;
  // 标志性三角军用帐篷屋顶体块 + 脊柱撑杆
  roofSpecs.push(
    { kind: 'gable', x: 0, y: b.h - 0.12, z: 0, sx: b.w + over * 1.4, sy: pitchH + 0.12, sz: b.d + over * 1.6 }
  );
  timberSpecs.push(
    { x: 0, y: b.h + pitchH + 0.08, z: 0, sx: b.w + over * 2.0, sy: 0.2, sz: 0.2 },
    // 门前北侧晾药木架（立柱 + 横杆 + 晾晒药束块）
    { x: 2.3, y: 1.1, z: -b.d * 0.5 - 1.5, sx: 0.16, sy: 2.2, sz: 0.16 },
    { x: 4.5, y: 1.1, z: -b.d * 0.5 - 1.5, sx: 0.16, sy: 2.2, sz: 0.16 },
    { x: 3.4, y: 2.05, z: -b.d * 0.5 - 1.5, sx: 2.5, sy: 0.12, sz: 0.14 },
    { x: 3.4, y: 1.45, z: -b.d * 0.5 - 1.5, sx: 2.3, sy: 0.1, sz: 0.12 }
  );
}

function appendWatchtowerB05(b, wallSpecs, roofSpecs, timberSpecs, metalSpecs) {
  const deckY = b.lookoutDeckY || 4.2; // 4.2m 二层防弹哨台
  const canopyBaseY = 6.5;
  const ridgeH = 0.95; // 6.50 + 0.95 = 7.45m（严格 >= 7.2m 总塔高，凌驾东门防线之上！）
  const hw = b.w * 0.5 + 0.35;
  const hd = b.d * 0.5 + 0.35;

  // 一层顶板 + 4.2m 挑出二层防弹观察平台
  wallSpecs.push({ x: 0, y: deckY - 0.12, z: 0, sx: b.w + 0.9, sy: 0.24, sz: b.d + 0.9 });
  // 二层防弹护板（带车牌分段错落垛口，西侧南段留铁梯上口 threeZ=+2.35）
  const py = deckY + 0.62;
  wallSpecs.push(
    { x: 0, y: py, z: -hd + 0.12, sx: b.w + 0.7, sy: 1.15, sz: 0.22 },
    { x: 0, y: py, z: hd - 0.12, sx: b.w + 0.7, sy: 1.15, sz: 0.22 },
    { x: hw - 0.12, y: py, z: 0, sx: 0.22, sy: 1.15, sz: b.d + 0.7 },
    { x: -hw + 0.12, y: py, z: -1.25, sx: 0.22, sy: 1.15, sz: b.d * 0.62 }
  );

  // 4 根贯通高脚木钢立柱（0 -> 6.5m）+ 二层四角撑柱 + 外侧交叉斜撑杆
  for (const sx of [-hw + 0.18, hw - 0.18]) {
    for (const sz of [-hd + 0.18, hd - 0.18]) {
      timberSpecs.push({ x: sx, y: canopyBaseY * 0.5, z: sz, sx: 0.34, sy: canopyBaseY + 0.1, sz: 0.34 });
    }
  }
  // 东西/南北面高脚 X 形交叉斜撑杆（还原图03高脚木钢哨塔骨架气场，且避开西/南门洞）
  timberSpecs.push(
    { x: hw - 0.16, y: 2.1, z: 0, sx: 0.16, sy: 0.18, sz: 5.4, rx: 0.58 },
    { x: hw - 0.16, y: 2.1, z: 0, sx: 0.16, sy: 0.18, sz: 5.4, rx: -0.58 },
    { x: 0, y: 2.1, z: -hd + 0.16, sx: 5.4, sy: 0.18, sz: 0.16, rz: 0.58 },
    { x: 0, y: 2.1, z: -hd + 0.16, sx: 5.4, sy: 0.18, sz: 0.16, rz: -0.58 },
    { x: -hw + 0.16, y: 5.45, z: -1.3, sx: 0.14, sy: 0.14, sz: 2.6, rx: 0.65 },
    { x: -hw + 0.16, y: 5.45, z: -1.3, sx: 0.14, sy: 0.14, sz: 2.6, rx: -0.65 },
    { x: 2.2, y: 5.45, z: hd - 0.16, sx: 2.6, sy: 0.14, sz: 0.14, rz: 0.65 },
    { x: -2.2, y: 5.45, z: hd - 0.16, sx: 2.6, sy: 0.14, sz: 0.14, rz: -0.65 },
    // 二层顶棚挑梁
    { x: 0, y: canopyBaseY, z: -hd + 0.18, sx: b.w + 1.2, sy: 0.22, sz: 0.22 },
    { x: 0, y: canopyBaseY, z: hd - 0.18, sx: b.w + 1.2, sy: 0.22, sz: 0.22 },
    { x: -hw + 0.18, y: canopyBaseY, z: 0, sx: 0.22, sy: 0.22, sz: b.d + 1.2 },
    { x: hw - 0.18, y: canopyBaseY, z: 0, sx: 0.22, sy: 0.22, sz: b.d + 1.2 },
    // 塔底西南角警戒锣架（双木柱 + 横梁）
    { x: -hw - 1.1, y: 1.15, z: hd + 0.9, sx: 0.16, sy: 2.3, sz: 0.16 },
    { x: -hw - 2.3, y: 1.15, z: hd + 0.9, sx: 0.16, sy: 2.3, sz: 0.16 },
    { x: -hw - 1.7, y: 2.25, z: hd + 0.9, sx: 1.5, sy: 0.16, sz: 0.16 }
  );
  // 警戒铜/铁锣盘占位（圆柱薄片）
  metalSpecs.push({ kind: 'cyl', x: -hw - 1.7, y: 1.55, z: hd + 0.9, r: 0.42, h: 0.12, seg: 12, rx: Math.PI * 0.5 });

  // 6.35~7.20m 双坡出挑瞭望顶棚（总高精确 7.20m！）
  const capW = b.w + 2.2;
  const capD = b.d + 2.2;
  const ang = Math.atan2(ridgeH, capD * 0.5);
  const sLen = Math.hypot(capD * 0.5 + 0.25, ridgeH);
  roofSpecs.push(
    { x: 0, y: canopyBaseY + ridgeH * 0.5, z: capD * 0.25, sx: capW, sy: 0.18, sz: sLen, rx: ang },
    { x: 0, y: canopyBaseY + ridgeH * 0.5, z: -capD * 0.25, sx: capW, sy: 0.18, sz: sLen, rx: -ang },
    { x: 0, y: canopyBaseY + ridgeH, z: 0, sx: capW + 0.1, sy: 0.2, sz: 0.28 }
  );
}

function appendPorchChimneyAndRamp(b, roofSpecs, timberSpecs, metalSpecs) {
  // 门廊挑檐 + 木柱（S=threeZ+ / N=threeZ- / E=threeX+）
  if (b.hasPorch === 'S' || b.hasPorch === 'N') {
    const dir = b.hasPorch === 'S' ? 1 : -1;
    const pD = b.id === 'B01' ? 2.4 : 1.7;
    const pW = b.id === 'B01' ? b.w - 0.8 : Math.min(b.w - 1.2, 6.2);
    const pz = dir * (b.d * 0.5 + pD * 0.5);
    const postZ = dir * (b.d * 0.5 + pD - 0.18);
    const postCount = b.id === 'B01' ? 4 : 2;
    for (let i = 0; i < postCount; i += 1) {
      const px = -pW * 0.45 + (pW * 0.9 * i) / Math.max(1, postCount - 1);
      timberSpecs.push({ x: px, y: 1.45, z: postZ, sx: 0.22, sy: 2.9, sz: 0.22 });
    }
    timberSpecs.push({ x: 0, y: 2.86, z: postZ, sx: pW + 0.3, sy: 0.2, sz: 0.2 });
    roofSpecs.push({ x: 0, y: 3.12, z: pz, sx: pW + 0.6, sy: 0.14, sz: pD + 0.5, rx: dir * 0.22 });
  } else if (b.hasPorch === 'E') {
    const pD = 1.6;
    const pW = Math.min(b.d - 1.2, 4.4);
    const postX = b.w * 0.5 + pD - 0.18;
    for (const pz of [-pW * 0.45, pW * 0.45]) {
      timberSpecs.push({ x: postX, y: 1.4, z: pz, sx: 0.2, sy: 2.8, sz: 0.2 });
    }
    timberSpecs.push({ x: postX, y: 2.75, z: 0, sx: 0.2, sy: 0.18, sz: pW + 0.3 });
    roofSpecs.push({ x: b.w * 0.5 + pD * 0.5, y: 3.0, z: 0, sx: pD + 0.5, sy: 0.14, sz: pW + 0.6, rz: -0.22 });
  }

  // 侧烟囱柱 + 烟囱帽
  if (b.hasChimney) {
    const chH = (b.roofPitchH || 1.8) + 1.5;
    const cx = b.w * 0.36;
    const cz = -b.d * 0.28;
    metalSpecs.push(
      { kind: 'cyl', x: cx, y: b.h + chH * 0.5, z: cz, r: 0.26, h: chH, seg: 8 },
      { kind: 'cyl', x: cx, y: b.h + chH + 0.12, z: cz, rt: 0.14, rb: 0.42, h: 0.24, seg: 8 }
    );
  }

  // E06 老赵头院北门无障碍木板缓坡（+ 两侧护栏）
  if (b.hasRamp) {
    const rLen = 4.6;
    const rH = Math.max(0.9, b.baseY - 0.15);
    const ang = Math.atan2(rH, rLen);
    const rz = -b.d * 0.5 - rLen * 0.5 - 0.1;
    timberSpecs.push(
      { x: 0, y: -rH * 0.5, z: rz, sx: 2.6, sy: 0.22, sz: Math.hypot(rLen, rH), rx: ang },
      { x: -1.25, y: -rH * 0.5 + 0.55, z: rz, sx: 0.12, sy: 0.9, sz: Math.hypot(rLen, rH), rx: ang },
      { x: 1.25, y: -rH * 0.5 + 0.55, z: rz, sx: 0.12, sy: 0.9, sz: Math.hypot(rLen, rH), rx: ang }
    );
  }
}

/**
 * 建造 12 栋空心可进原画体块建筑（每栋 1 Pickable Mesh 双材质组 = 24 DC + 共享构件合批 4 DC）。
 */
export function buildGreyboxV3Buildings(THREE, parent, materials, { addLabel, disposableGeos, pickableBuildings }) {
  const worldTimberSpecs = [];
  const worldFoundationSpecs = [];
  const worldMetalSpecs = [];
  const worldFurnitureSpecs = [];

  for (const b of GREYBOX_V3_BUILDINGS) {
    const ry = planRotDegToWorldRotY(b.rotDeg);
    const segs = buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings);
    const wallSpecs = segs.map((s) => ({ x: s.lx, y: s.ly, z: -s.lz, sx: s.sx, sy: s.sy, sz: s.sz }));
    wallSpecs.push({ x: 0, y: 0.05, z: 0, sx: b.w, sy: 0.1, sz: b.d });
    const roofSpecs = [];
    const localTimber = [];
    const localMetal = [];

    if (b.roofType === 'watchtower') {
      appendWatchtowerB05(b, wallSpecs, roofSpecs, localTimber, localMetal);
    } else if (b.roofType === 'tent') {
      appendTentRoofAndRack(b, roofSpecs, localTimber);
    } else if (b.roofType === 'mono') {
      appendMonoRoof(b, wallSpecs, roofSpecs);
    } else {
      appendGableRoof(b, wallSpecs, roofSpecs, localTimber, localMetal);
    }
    appendPorchChimneyAndRamp(b, roofSpecs, localTimber, localMetal);

    // 干砌石台基裙座（向地下延伸至 0m 以下，确保坡地高差建筑 0 悬空且自带台地台阶质感）
    const plinthH = Math.max(0.45, b.baseY + 0.35);
    worldFoundationSpecs.push(localToWorldSpec(b, {
      x: 0, y: -plinthH * 0.5 + 0.02, z: 0, sx: b.w + 0.9, sy: plinthH, sz: b.d + 0.9,
    }));
    for (const t of localTimber) worldTimberSpecs.push(localToWorldSpec(b, t));
    for (const m of localMetal) worldMetalSpecs.push(localToWorldSpec(b, m));

    const geo = mergeMultiMaterialPrimitives(THREE, [wallSpecs, roofSpecs]);
    if (!geo) continue;
    disposableGeos.push(geo);
    const roofMat = b.roofType === 'tent' ? materials.tentCanvas : materials.roof;
    const mesh = new THREE.Mesh(geo, [materials.building, roofMat]);
    mesh.name = `${b.id}_${b.name.replace(/^[BE]\d+\s*/, '')}`;
    mesh.position.set(b.x, b.baseY, planToWorldZ(b.z));
    mesh.rotation.y = ry;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isBuilding = true;
    mesh.userData.ftPickable = true;
    mesh.userData.gameObject = {
      name: mesh.name,
      components: [{
        componentType: 'GreyboxV3Building',
        buildingId: b.id,
        roofType: b.roofType || 'gable',
        dims: `${b.w}x${b.d}x${b.totalHeight || b.h}`,
        rotDeg: b.rotDeg,
        enabled: true,
      }],
    };
    parent.add(mesh);
    pickableBuildings.push(mesh);

    const topH = b.totalHeight || (b.h + (b.roofPitchH || 1.8));
    addLabel(`${b.id} (${b.rotDeg >= 0 ? '+' : ''}${b.rotDeg}°)`, b.x, b.baseY + topH + 1.0, b.z, 'aboveground');

    const rad = (b.rotDeg * Math.PI) / 180;
    const cosR = Math.cos(rad);
    const sinR = Math.sin(rad);
    for (const f of b.furniture || []) {
      worldFurnitureSpecs.push({
        x: b.x + f.lx * cosR - f.lz * sinR,
        y: b.baseY + f.h * 0.5 + 0.1,
        z: planToWorldZ(b.z + f.lx * sinR + f.lz * cosR),
        sx: f.w, sy: f.h, sz: f.d, ry,
      });
    }
  }

  for (const [name, specs, mat] of [
    ['GreyboxV3_BuildingTimberTrussesAndStilts_1DC', worldTimberSpecs, materials.bridgeWood],
    ['GreyboxV3_BuildingFoundationsStone_1DC', worldFoundationSpecs, materials.stoneTerrace],
    ['GreyboxV3_BuildingChimneysAndTires_1DC', worldMetalSpecs, materials.ironBar],
    ['GreyboxV3_InteriorFurniture_1DC', worldFurnitureSpecs, materials.furniture],
  ]) {
    const geo = mergeMetricPrimitives(THREE, specs);
    if (!geo) continue;
    disposableGeos.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }
}
