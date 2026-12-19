// GreyboxV3AnchorExport.js — 决策 #95 战线3A（Synty 商业模块标准吸附锚点导出与 0 重叠/0 悬空/0 堵门校验器，<= 200L）。
// 下波（战线 3B）拿到 SharedAssets/synty-boundaries.json 后可直接按本模块锚点 1:1 自动吸附换装。

import {
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_UNDERGROUND_ROOMS,
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
} from './SteelboneV3GreyboxSpec.js';
import {
  GREYBOX_V32_CLIMB_ROUTES,
  GREYBOX_V32_COMBAT_COVERS,
  isPointNearAnyDoorway,
} from './GreyboxV3VerticalAndCoverSpec.js';

function obbCorners2D(x, z, w, d, rotDeg) {
  const rad = ((rotDeg || 0) * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const hw = w * 0.5;
  const hd = d * 0.5;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([lx, lz]) => [x + lx * c - lz * s, z + lx * s + lz * c]);
}

function polygonsOverlapSat2D(pA, pB) {
  for (const poly of [pA, pB]) {
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const nx = -(b[1] - a[1]);
      const nz = b[0] - a[0];
      let minA = Infinity; let maxA = -Infinity;
      let minB = Infinity; let maxB = -Infinity;
      for (const p of pA) { const v = p[0] * nx + p[1] * nz; if (v < minA) minA = v; if (v > maxA) maxA = v; }
      for (const p of pB) { const v = p[0] * nx + p[1] * nz; if (v < minB) minB = v; if (v > maxB) maxB = v; }
      if (maxA <= minB + 1e-4 || maxB <= minA + 1e-4) return false;
    }
  }
  return true;
}

const CLIFF_ANCHOR_BANDS = Object.freeze([
  { id: 'cliff_west_main', x: 8, z: 52, w: 15, h: 20, d: 92, rotDeg: 0 },
  { id: 'cliff_nw_corner', x: 15, z: 89, w: 11, h: 17, d: 26, rotDeg: -20 },
  { id: 'cliff_sw_corner', x: 15, z: 16, w: 11, h: 16, d: 26, rotDeg: 20 },
  { id: 'cliff_north_main', x: 68, z: 100.5, w: 116, h: 22, d: 11, rotDeg: 0 },
  { id: 'cliff_ne_wing', x: 124, z: 85, w: 14, h: 19, d: 36, rotDeg: 0 },
  { id: 'cliff_south_main', x: 68, z: 4.5, w: 116, h: 18, d: 12, rotDeg: 0 },
  { id: 'cliff_se_wing', x: 124, z: 21, w: 14, h: 17, d: 34, rotDeg: 0 },
]);

/**
 * 导出钢骨村 v3.2 全部标准模块吸附锚点（地上 12 建筑 / 东门防线 / 双桥 / 断崖段 / 地下 U1~U5 / 交火掩体 / 立体动线）。
 */
export function exportGreyboxV3ModuleAnchors() {
  const anchors = [];

  for (const b of GREYBOX_V3_BUILDINGS) {
    const totalH = Number((b.totalHeight || (b.h + (b.roofPitchH || 1.8))).toFixed(2));
    anchors.push({
      id: b.id,
      role: 'building',
      name: b.name,
      roofType: b.roofType || 'gable',
      center: [b.x, b.baseY, b.z],
      worldCenter: [b.x, b.baseY, planToWorldZ(b.z)],
      rotY: Number(planRotDegToWorldRotY(b.rotDeg).toFixed(5)),
      rotDeg: b.rotDeg,
      size: [b.w, totalH, b.d],
      floorY: b.baseY,
      doorOpenings: b.openings.map((o) => ({ side: o.side, offset: o.offset, width: o.width, height: o.height, kind: o.kind })),
    });
  }

  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  anchors.push({
    id: 'EAST_GATE_DEFENSE',
    role: 'gate_defense',
    name: '钢骨村 6m 东大门嵌崖防线',
    center: [eg.x, 0, eg.z],
    worldCenter: [eg.x, 0, planToWorldZ(eg.z)],
    rotY: 0,
    rotDeg: 0,
    size: [2.8, eg.height + 0.8, eg.northWingEndZ - eg.southWingEndZ],
    floorY: 0,
    doorOpenings: [{ side: 'E', offset: 0, width: eg.width, height: eg.height, kind: 'gate' }],
  });

  for (const br of GREYBOX_V3_LANDMARKS.bridges) {
    anchors.push({
      id: br.id,
      role: 'bridge',
      name: br.id === 'WEST_BRIDGE' ? '排洪沟西木桥' : '排洪沟东木桥',
      center: [br.x, 0.15, br.z],
      worldCenter: [br.x, 0.15, planToWorldZ(br.z)],
      rotY: Number(planRotDegToWorldRotY(br.rotDeg).toFixed(5)),
      rotDeg: br.rotDeg,
      size: [br.w, 1.4, br.d],
      floorY: 0.15,
      doorOpenings: [],
    });
  }

  for (const cl of CLIFF_ANCHOR_BANDS) {
    anchors.push({
      id: cl.id,
      role: 'cliff_band',
      center: [cl.x, 0, cl.z],
      worldCenter: [cl.x, 0, planToWorldZ(cl.z)],
      rotY: Number(planRotDegToWorldRotY(cl.rotDeg).toFixed(5)),
      rotDeg: cl.rotDeg,
      size: [cl.w, cl.h, cl.d],
      floorY: 0,
      doorOpenings: [],
    });
  }

  for (const r of GREYBOX_V3_UNDERGROUND_ROOMS) {
    anchors.push({
      id: r.id,
      role: 'underground_room',
      name: r.name,
      center: [r.x, r.baseY, r.z],
      worldCenter: [r.x, r.baseY, planToWorldZ(r.z)],
      rotY: 0,
      rotDeg: 0,
      size: [r.w, r.h, r.d],
      floorY: r.baseY,
      doorOpenings: r.openings.map((o) => ({ side: o.side, offset: o.offset, width: o.width, height: o.height, kind: o.kind })),
    });
  }

  for (const cov of GREYBOX_V32_COMBAT_COVERS) {
    const fy = cov.baseY ?? sampleGreyboxV3GroundY(cov.x, cov.z, 'aboveground', 0);
    anchors.push({
      id: cov.id,
      role: cov.kind === 'half' ? 'cover_half' : 'cover_full',
      center: [cov.x, fy, cov.z],
      worldCenter: [cov.x, fy, planToWorldZ(cov.z)],
      rotY: Number(planRotDegToWorldRotY(cov.rotDeg || 0).toFixed(5)),
      rotDeg: cov.rotDeg || 0,
      size: [cov.w, cov.h, cov.d],
      floorY: fy,
      doorOpenings: [],
    });
  }

  return {
    schema: 'ft.greybox.module-anchors.v1',
    sceneId: 'steelbone_v3_2',
    coordinateSystem: 'right_handed_y_up_worldZ_eq_104_minus_planZ',
    climbRoutes: GREYBOX_V32_CLIMB_ROUTES,
    anchors,
  };
}

/**
 * 校验导出锚点的空间合法性：0 建筑重叠、0 建筑/掩体悬空、0 掩体堵门。
 */
export function validateGreyboxV3Anchors(bundle = exportGreyboxV3ModuleAnchors()) {
  const issues = [];
  const buildings = bundle.anchors.filter((a) => a.role === 'building');
  const covers = bundle.anchors.filter((a) => a.role === 'cover_half' || a.role === 'cover_full');

  for (let i = 0; i < buildings.length; i += 1) {
    const a = buildings[i];
    const gy = sampleGreyboxV3GroundY(a.center[0], a.center[2], 'aboveground', 0);
    if (Math.abs(a.floorY - gy) > 0.15) {
      issues.push(`FLOATING_BUILDING:${a.id}:floorY=${a.floorY},groundY=${gy}`);
    }
    for (let j = i + 1; j < buildings.length; j += 1) {
      const b = buildings[j];
      if (polygonsOverlapSat2D(
        obbCorners2D(a.center[0], a.center[2], a.size[0], a.size[2], a.rotDeg),
        obbCorners2D(b.center[0], b.center[2], b.size[0], b.size[2], b.rotDeg)
      )) {
        issues.push(`BUILDING_OVERLAP:${a.id}_${b.id}`);
      }
    }
  }

  for (const cov of covers) {
    const blockedDoor = isPointNearAnyDoorway(cov.center[0], cov.center[2], 2.0);
    if (blockedDoor) issues.push(`COVER_BLOCKS_DOOR:${cov.id}->${blockedDoor}`);
    const covPoly = obbCorners2D(cov.center[0], cov.center[2], cov.size[0], cov.size[2], cov.rotDeg);
    for (const b of buildings) {
      const bPoly = obbCorners2D(b.center[0], b.center[2], b.size[0], b.size[2], b.rotDeg);
      if (polygonsOverlapSat2D(covPoly, bPoly)) {
        issues.push(`COVER_OVERLAPS_BUILDING:${cov.id}->${b.id}`);
      }
    }
  }

  return { ok: issues.length === 0, issueCount: issues.length, issues, anchorCount: bundle.anchors.length };
}
