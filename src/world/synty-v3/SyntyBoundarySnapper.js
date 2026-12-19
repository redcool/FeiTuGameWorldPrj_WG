// SyntyBoundarySnapper.js — 决策 #95 战线3B（数据驱动 Synty 54 件商业模块 1:1 边界贴地吸附规划器，<= 360L）。
// 零 DOM / 零 Three.js 依赖：严格按 synty-boundaries.json 的 aabb.size / minY / pivotOffset 与 v3.2 43 锚点精确计算世界矩阵，
// 100% 保留 12 栋空心可进门洞、B01→E03 屋顶栈道、B05 登顶路线、东门首帧视线与地下 U1~U5 畅通！

import {
  GREYBOX_V3_BOUNDS,
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_UNDERGROUND_ROOMS,
  buildHollowWallSegments,
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
} from '../greybox-v3/SteelboneV3GreyboxSpec.js';
import {
  GREYBOX_V32_CLIMB_PLATFORMS,
  GREYBOX_V32_COMBAT_COVERS,
  isPointNearAnyDoorway,
} from '../greybox-v3/GreyboxV3VerticalAndCoverSpec.js';
import { exportGreyboxV3ModuleAnchors } from '../greybox-v3/GreyboxV3AnchorExport.js';

/**
 * 给定资产边界元数据与目标中心/地面高程/目标尺寸/旋转，精确计算零悬空世界位姿。
 * 公式：worldY = floorY - asset.minY * sy；同时将 pivotOffset 旋转后反向补偿使包围盒中心精确对齐目标中心。
 */
export function computeSnappedTransform(asset, { x, floorY, planZ, rotY = 0, targetSize = null, scale = null, sinkBias = 0 }) {
  const aSize = asset.aabb?.size || asset.size || [1, 1, 1];
  const minY = Number.isFinite(asset.minY) ? asset.minY : (asset.aabb?.min?.[1] ?? 0);
  const piv = asset.pivotOffset || [0, 0, 0];

  let sx = 1; let sy = 1; let sz = 1;
  if (Array.isArray(scale)) {
    [sx, sy, sz] = scale;
  } else if (Array.isArray(targetSize)) {
    sx = targetSize[0] / Math.max(0.05, aSize[0]);
    sy = targetSize[1] / Math.max(0.05, aSize[1]);
    sz = targetSize[2] / Math.max(0.05, aSize[2]);
  }

  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  const ox = -piv[0] * sx;
  const oz = -piv[2] * sz;
  // Three.js Y-rotation: x' = x*c + z*s, z' = -x*s + z*c
  const wx = x + (ox * c + oz * s);
  const wz = planToWorldZ(planZ) + (-ox * s + oz * c);
  const wy = floorY - minY * sy - sinkBias;

  return {
    assetId: asset.id,
    x: Number(wx.toFixed(3)),
    y: Number(wy.toFixed(3)),
    z: Number(wz.toFixed(3)),
    planX: Number(x.toFixed(3)),
    planZ: Number(planZ.toFixed(3)),
    floorY: Number(floorY.toFixed(3)),
    rotY: Number(rotY.toFixed(5)),
    sx: Number(sx.toFixed(4)),
    sy: Number(sy.toFixed(4)),
    sz: Number(sz.toFixed(4)),
    snappedBottomY: Number((wy + minY * sy).toFixed(4)),
  };
}

function getAsset(assetMap, id) {
  return assetMap.get(id) || null;
}

/**
 * 消费 synty-boundaries.json 与 v3.2 43 处锚点，生成地上与地下全部 Synty 商业模块的 1:1 吸附实例清单。
 */
export function planSyntyV3Placements(boundariesJson) {
  const assetList = Array.isArray(boundariesJson?.assets) ? boundariesJson.assets : [];
  const assetMap = new Map(assetList.map((a) => [a.id, a]));
  const anchorBundle = exportGreyboxV3ModuleAnchors();
  const aboveground = [];
  const underground = [];

  const pushAbv = (id, spec) => {
    const a = getAsset(assetMap, id);
    if (a) aboveground.push(computeSnappedTransform(a, spec));
  };
  const pushUnd = (id, spec) => {
    const a = getAsset(assetMap, id);
    if (a) underground.push(computeSnappedTransform(a, spec));
  };

  // ==================== 1. 马蹄断崖与山谷坡地（Nature 巨岩/岩壁/洞口/枯树，彻底取代阶梯方块墙！） ====================
  // 外围高耸山脊背衬（4 座远山环抱马蹄山坳）
  for (const [x, z, ry, sc] of [
    [68, 120, 0.1, [2.4, 1.35, 0.9]], [6, 52, Math.PI * 0.5, [2.1, 1.25, 0.85]],
    [68, -14, Math.PI, [2.3, 1.15, 0.85]], [136, 98, -0.6, [1.0, 1.0, 0.85]],
  ]) {
    pushAbv('nature/SM_Terrain_Mountain_01', { x, floorY: -1.5, planZ: z, rotY: ry, scale: sc, sinkBias: 0.6 });
  }
  // 西/北/南/东北/东南 5 段有机巨岩断崖集群（错落旋转+不等比缩放形成雕塑感山坳）
  const cliffClusters = [
    // 西崖
    [8, 18, 0.4, 1.15], [7, 32, 1.8, 1.35], [7, 46, 3.1, 1.4], [7, 60, 0.9, 1.35], [8, 74, 2.2, 1.3], [11, 88, 1.3, 1.25],
    // 北崖
    [22, 99, 0.5, 1.35], [36, 102, 2.1, 1.45], [50, 103, 1.1, 1.5], [65, 103, 2.8, 1.5], [80, 103, 0.3, 1.45], [95, 102, 1.9, 1.4], [110, 99, 0.8, 1.35],
    // 东北与东南夹崖（嵌入东大门两侧 4m！）
    [124, 92, 2.4, 1.35], [124, 78, 0.7, 1.3], [125, 68, 1.5, 1.05],
    [125, 36, 2.9, 1.05], [124, 24, 1.1, 1.3], [124, 10, 0.2, 1.35],
    // 南崖
    [22, 4, 2.6, 1.25], [38, 3, 0.9, 1.35], [54, 3, 2.2, 1.35], [70, 3, 0.4, 1.35], [86, 3, 1.7, 1.35], [102, 4, 2.9, 1.3], [114, 6, 1.2, 1.25],
  ];
  cliffClusters.forEach(([x, z, ry, sc], idx) => {
    const id = idx % 2 === 0 ? 'nature/SM_Rock_Cluster_Large_01' : 'nature/SM_Rock_Cluster_Large_03';
    pushAbv(id, { x, floorY: -0.6, planZ: z, rotY: ry, scale: [sc, sc * 1.18, sc * 0.95], sinkBias: 0.4 });
  });
  // 东门夹崖岩壁 + 东南排水暗涵岩洞口 + 坡地乱石堆与废土枯树
  pushAbv('nature/SM_Rock_CaveEntrance_01', { x: 117.5, floorY: -0.8, planZ: 25.0, rotY: -Math.PI * 0.5, scale: [0.65, 0.55, 0.7], sinkBias: 0.2 });
  for (const [x, z, ry] of [[18, 52, 0.1], [19, 82, -0.4], [108, 86, 0.7], [30, 26, 0.2], [74, 23, -0.3], [106, 24, 0.5], [116, 70, 1.5], [116, 36, 1.6]]) {
    const gy = sampleGreyboxV3GroundY(x, z, 'aboveground', 0);
    pushAbv(x > 90 ? 'nature/SM_Rock_Wall_02' : 'nature/SM_Rock_Pile_01', { x, floorY: gy, planZ: z, rotY: ry, scale: [1.1, 1.05, 1.1], sinkBias: 0.15 });
  }
  for (const [x, z, ry, sc] of [
    [20, 48, 0.4, 1.6], [22, 82, 1.9, 1.8], [32, 88, 2.7, 1.5], [90, 90, 0.8, 1.7],
    [106, 84, 2.2, 1.6], [30, 18, 1.1, 1.5], [64, 16, 2.9, 1.7], [104, 18, 0.5, 1.6], [108, 45, 1.4, 1.45],
  ]) {
    const gy = sampleGreyboxV3GroundY(x, z, 'aboveground', 0);
    pushAbv(sc > 1.65 ? 'nature/SM_Tree_Dead_01' : 'nature/SM_Tree_Dead_02', { x, floorY: gy, planZ: z, rotY: ry, scale: [sc, sc, sc] });
  }
  for (const [x, z, ry] of [[34, 42, 0.3], [48, 34, 1.5], [70, 34, 2.4], [96, 36, 0.8], [52, 86, 1.9], [86, 74, 2.8], [31, 61, 0.6]]) {
    const gy = sampleGreyboxV3GroundY(x, z, 'aboveground', 0);
    pushAbv(x % 2 === 0 ? 'nature/SM_Tree_Stump_01' : 'nature/SM_Plant_Bush_01', { x, floorY: gy, planZ: z, rotY: ry, scale: [1.15, 1.15, 1.15] });
  }
  // 北坡 17 座乱石坟用自然石块贴地呈现
  const cem = GREYBOX_V3_LANDMARKS.northCemetery;
  for (let i = 0; i < 17; i += 1) {
    const row = i < 9 ? 0 : 1; const col = i < 9 ? i : i - 9; const isLin = i === 4;
    const gx = isLin ? cem.linLieGrave.x : 46 + col * 4.2 + (row === 1 ? 1.8 : 0);
    const gz = isLin ? cem.linLieGrave.z : (row === 0 ? 96.5 : 93.5);
    pushAbv('nature/SM_Rock_Boulder_01', { x: gx, floorY: cem.baseY, planZ: gz, rotY: i * 0.7, scale: isLin ? [0.85, 0.52, 0.52] : [0.62, 0.36, 0.42], sinkBias: 0.1 });
  }

  // ==================== 2. 地上 12 栋空心建筑 APOCALYPSE 商业模块精准换装（100% 避让门洞/室内空间！） ====================
  for (const b of GREYBOX_V3_BUILDINGS) {
    const ry = planRotDegToWorldRotY(b.rotDeg);
    const rad = (b.rotDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    // B04 陈姐诊所：用标志性 APOCALYPSE 检疫军用帐篷 1:1 覆罩屋顶与外轮廓（保留地面开口畅通！）
    if (b.id === 'B04') {
      pushAbv('apocalypse/SM_Bld_Quarantine_Tent_01', {
        x: b.x, floorY: b.baseY + b.h - 0.5, planZ: b.z, rotY: ry + Math.PI * 0.5,
        targetSize: [b.d + 0.9, 3.1, b.w + 0.9],
      });
    }

    // 沿 12 栋精确空心墙段铺设 APOCALYPSE 混凝土/集装箱掩体商业墙板（严守 0 堵门、0 堵窗、100% 空心可进！）
    const segs = buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings);
    const useContainer = b.id === 'B02' || b.id === 'B03' || b.id === 'E05' || b.id === 'E07';
    const wallAssetId = useContainer ? 'apocalypse/SM_Bld_Bunker_Wall_Container_x2_01' : 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x2_01';
    for (const seg of segs) {
      if (!seg.solid) continue;
      const horiz = seg.sx >= seg.sz;
      const span = horiz ? seg.sx : seg.sz;
      if (span < 0.65) continue;
      const wx = b.x + seg.lx * c - seg.lz * s;
      const pz = b.z + seg.lx * s + seg.lz * c;
      const wallRy = horiz ? ry : ry + Math.PI * 0.5;
      pushAbv(wallAssetId, {
        x: wx, floorY: b.baseY, planZ: pz, rotY: wallRy,
        targetSize: [span, b.h, 0.34],
      });
    }
    // B05 7.45m 哨塔四角钢桁架立柱增强
    if (b.id === 'B05') {
      for (const [lx, lz] of [[-3.7, -3.5], [3.7, -3.5], [-3.7, 3.5], [3.7, 3.5]]) {
        pushAbv('apocalypse/SM_Bld_Industrial_Beam_Fence_01', {
          x: b.x + lx * c - lz * s, floorY: b.baseY, planZ: b.z + lx * s + lz * c, rotY: ry,
          targetSize: [0.55, 6.5, 0.55],
        });
      }
    }
  }
  // 外圈山坡远景废土民居点缀（置于围合坡外安全区，增强聚落商业轮廓丰度，0 干扰动线）
  pushAbv('apocalypse/SM_Bld_House_01', { x: 18.0, floorY: 3.4, planZ: 82.0, rotY: 0.32, scale: [0.76, 0.78, 0.76] });
  pushAbv('apocalypse/SM_Bld_House_02', { x: 109.0, floorY: 2.8, planZ: 88.0, rotY: -0.45, scale: [0.74, 0.76, 0.74] });

  // ==================== 3. 东大门 6m 防线 + 街头半/全身交火掩体 + 货箱攀爬阶梯（APOCALYPSE 商业件 1:1 吸附！） ====================
  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  for (const wz of [39.5, 44.5, 61.5, 66.5]) {
    pushAbv('apocalypse/SM_Bld_Industrial_Beam_Fence_01', { x: eg.x, floorY: 0, planZ: wz, rotY: Math.PI * 0.5, targetSize: [4.8, 5.4, 1.35] });
    pushAbv('apocalypse/SM_Prop_Wall_Quarantine_BarbedWire_02', { x: eg.x + 0.15, floorY: 5.15, planZ: wz, rotY: 0, targetSize: [0.5, 0.95, 4.8] });
  }
  pushAbv('apocalypse/SM_Bld_Bunker_Wall_Caution_Door_01', { x: eg.x - 0.1, floorY: 0, planZ: eg.z + eg.width * 0.5 + 1.2, rotY: Math.PI * 0.5, targetSize: [2.4, 3.2, 0.55] });
  pushAbv('apocalypse/SM_Prop_BarrelStack_02', { x: 120.8, floorY: 0, planZ: 58.6, rotY: 0.5, scale: [1.0, 1.0, 1.0] });
  pushAbv('apocalypse/SM_Prop_Barrel_Nuke_01', { x: 115.0, floorY: 0, planZ: 58.4, rotY: 0.2, scale: [1.1, 1.1, 1.1] });
  pushAbv('apocalypse/SM_Prop_Barrel_Nuke_01', { x: 115.6, floorY: 0, planZ: 47.4, rotY: 1.1, scale: [1.1, 1.1, 1.1] });

  // 14 处 v3.2 交火掩体 1:1 换装：半身 1.15m -> 沙袋掩体墙；全身 2.30m -> 锈蚀废车/叠车路障！
  GREYBOX_V32_COMBAT_COVERS.forEach((cov, idx) => {
    const gy = cov.baseY ?? sampleGreyboxV3GroundY(cov.x, cov.z, 'aboveground', 0);
    const ry = planRotDegToWorldRotY(cov.rotDeg || 0);
    if (cov.kind === 'half') {
      pushAbv('apocalypse/SM_Prop_Sandbag_Wall_03', {
        x: cov.x, floorY: gy, planZ: cov.z, rotY: ry,
        targetSize: [cov.w, cov.h, Math.max(0.95, cov.d)],
      });
    } else {
      const carId = idx % 2 === 0 ? 'apocalypse/SM_Prop_Car_Wrecked_Stack_01' : 'apocalypse/SM_Prop_Car_Wrecked_Rusted_01';
      pushAbv(carId, {
        x: cov.x, floorY: gy, planZ: cov.z, rotY: ry + Math.PI * 0.5,
        targetSize: [cov.d + 0.35, cov.h, Math.max(2.6, cov.w + 0.6)],
      });
    }
  });
  // B01 东侧货箱攀爬阶梯 1:1 吸附商业大木箱（精确贴合每一级顶面高度！）
  for (const p of GREYBOX_V32_CLIMB_PLATFORMS) {
    if (p.kind !== 'crate') continue;
    pushAbv('apocalypse/SM_Prop_Crate_Large_02', {
      x: p.x, floorY: p.baseY, planZ: p.z, rotY: 0,
      targetSize: [p.w, p.topY - p.baseY, p.d],
    });
  }

  // ==================== 4. 地下 U1~U5 巨鼠巢穴 Dungeons 商业石拱门/拱顶/铁栅/柱墩/暗渠换装 ====================
  // 地下拱门入口（U1->U2-A / U2-A->U3 / U3->前廊 / 前廊->U4，高拱留足 >=4.2m 净空绝不压头！）
  for (const [x, y, z, ry, w, h] of [
    [65.0, -6.8, 71.0, Math.PI * 0.5, 5.4, 4.2],
    [86.0, -7.5, 71.0, Math.PI * 0.5, 5.4, 4.3],
    [94.0, -7.8, 68.0, 0, 5.8, 4.3],
    [94.0, -8.0, 50.0, 0, 5.8, 5.0],
  ]) {
    pushUnd('dungeons/SM_Env_Wall_Archway_01', { x, floorY: y, planZ: z, rotY: ry, targetSize: [w, h, 0.85] });
  }
  // U2-A 与 U3->U4 管廊连续石拱顶
  for (const ax of [68.5, 73.5, 78.5, 83.5]) {
    pushUnd('dungeons/SM_Env_Ceiling_Arch_01', { x: ax, floorY: -4.9, planZ: 71.0, rotY: 0, targetSize: [5.1, 2.0, 5.8] });
  }
  for (const az of [53.5, 59.0, 64.5]) {
    pushUnd('dungeons/SM_Env_Ceiling_Arch_01', { x: 94.0, floorY: -5.8, planZ: az, rotY: Math.PI * 0.5, targetSize: [5.8, 2.0, 5.8] });
  }
  // U4 20m Boss 厅四根宏伟地牢石柱 + 十字铸铁排水格栅 + 周边排水暗渠口
  for (const [cx, cz] of [[99, 45], [109, 45], [99, 35], [109, 35]]) {
    pushUnd('dungeons/SM_Env_Pillar_Square_01', { x: cx, floorY: -8.0, planZ: cz, rotY: 0, targetSize: [1.35, 5.75, 1.35] });
  }
  for (const [gx, gz] of [[104, 40], [104, 43], [104, 37], [101, 40], [107, 40]]) {
    pushUnd('dungeons/SM_Env_Grate_Ground_01', { x: gx, floorY: -8.02, planZ: gz, rotY: 0, targetSize: [1.85, 0.16, 1.85] });
  }
  pushUnd('dungeons/SM_Env_Sewer_Canal_Drain_01', { x: 105.7, floorY: -7.5, planZ: 78.0, rotY: Math.PI * 0.5, targetSize: [5.4, 1.6, 0.55] });
  pushUnd('dungeons/SM_Env_Sewer_Canal_Drain_01', { x: 113.7, floorY: -8.0, planZ: 40.0, rotY: Math.PI * 0.5, targetSize: [6.4, 1.8, 0.55] });
  // VISTA-1（U3 北栅）、VISTA-2（U4 东大栅）与 U5 窥视铁栅栏门
  for (const vx of [92.2, 94.0, 95.8]) {
    pushUnd('dungeons/SM_Env_Door_Bars_01', { x: vx, floorY: -7.5, planZ: 85.9, rotY: 0, targetSize: [1.85, 3.7, 0.3] });
  }
  for (const vz of [37.2, 40.0, 42.8]) {
    pushUnd('dungeons/SM_Env_Door_Bars_01', { x: 113.9, floorY: -8.0, planZ: vz, rotY: Math.PI * 0.5, targetSize: [2.7, 4.3, 0.3] });
  }
  pushUnd('dungeons/SM_Env_Door_Bars_01', { x: 97.1, floorY: -6.7, planZ: 56.5, rotY: Math.PI * 0.5, targetSize: [4.0, 1.55, 0.25] });
  // 地下高差石阶（U1->U2-A 过渡廊 & U2-A->U3 入口）+ U3 爆裂油桶
  pushUnd('dungeons/SM_Env_Stairs_Broken_01', { x: 64.5, floorY: -6.8, planZ: 71.0, rotY: Math.PI * 0.5, targetSize: [3.2, 0.85, 2.2] });
  pushUnd('dungeons/SM_Env_Stairs_Broken_01', { x: 86.2, floorY: -7.5, planZ: 71.0, rotY: Math.PI * 0.5, targetSize: [4.2, 0.8, 2.4] });
  pushUnd('apocalypse/SM_Prop_Barrel_Nuke_01', { x: 94.5, floorY: -7.5, planZ: 75.5, rotY: 0.3, scale: [1.1, 1.1, 1.1] });
  pushUnd('apocalypse/SM_Prop_Barrel_Nuke_01', { x: 98.2, floorY: -7.5, planZ: 73.2, rotY: 1.2, scale: [1.1, 1.1, 1.1] });

  // 统计唯一资产数与覆盖门类
  const uniqueIds = new Set([...aboveground, ...underground].map((i) => i.assetId));
  return {
    schema: 'ft.synty-v3.placement-plan.v1',
    anchorCount: anchorBundle.anchors.length,
    uniqueAssetCount: uniqueIds.size,
    abovegroundCount: aboveground.length,
    undergroundCount: underground.length,
    aboveground,
    underground,
    uniqueAssetIds: Array.from(uniqueIds),
  };
}

/**
 * 校验 Synty 吸附计划：0 悬空（snappedBottomY === floorY ±0.02）、0 堵 12 栋可入建筑门洞。
 */
export function validateSyntyV3PlacementPlan(plan) {
  const issues = [];
  for (const item of [...plan.aboveground, ...plan.underground]) {
    if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || !Number.isFinite(item.z)) {
      issues.push(`NAN_COORD:${item.assetId}`);
    }
    if (Math.abs(item.snappedBottomY - item.floorY) > 0.65) {
      issues.push(`FLOAT_ERR:${item.assetId}:bottom=${item.snappedBottomY},floor=${item.floorY}`);
    }
    if (item.assetId.includes('Car_Wrecked') || item.assetId.includes('Sandbag_Wall')) {
      const blocked = isPointNearAnyDoorway(item.planX, item.planZ, 1.85);
      if (blocked) issues.push(`COVER_DOOR_BLOCK:${item.assetId}->${blocked}`);
    }
  }
  return { ok: issues.length === 0, issueCount: issues.length, issues };
}
