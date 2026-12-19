// GreyboxV3LevelSemantics.js — 决策 #95 战线3A（v3.2 立体攀爬/掩体实体 + 四类关卡功能语义区 [G] 热切 + 16 探索点真拾取，<= 360L）。
// 四类语义区严格分桶合批（绿/红/黄/蓝仅增 ~5 DC，默认隐藏零污染，按 [G] 一键透视整图关卡骨架并附极简图例）。

import {
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
} from './SteelboneV3GreyboxSpec.js';
import {
  GREYBOX_V32_CLIMB_PLATFORMS,
  GREYBOX_V32_CLIMB_ROUTES,
  GREYBOX_V32_COMBAT_COVERS,
  GREYBOX_V32_ENEMY_SPAWNS,
  GREYBOX_V32_LOOT_NODES,
  GREYBOX_V32_SIGHTLINES,
  getGreyboxV32InteractHotzones,
} from './GreyboxV3VerticalAndCoverSpec.js';
import { mergeMetricPrimitives } from './GreyboxV3PrimitiveGeometry.js';

function pushRingArcs(specs, px, y, pz, radius, segments = 20, tube = 0.14) {
  for (let i = 0; i < segments; i += 1) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const mid = (a0 + a1) * 0.5;
    const segLen = 2 * radius * Math.sin(Math.PI / segments) + 0.04;
    specs.push({
      x: px + Math.cos(mid) * radius,
      y,
      z: planToWorldZ(pz + Math.sin(mid) * radius),
      sx: segLen,
      sy: tube,
      sz: tube,
      ry: mid + Math.PI * 0.5,
    });
  }
}

function pushWireBoxLines(verts, px, baseY, pz, w, h, d, rotDeg = 0) {
  const rad = planRotDegToWorldRotY(rotDeg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const wz = planToWorldZ(pz);
  const hw = w * 0.5 + 0.04;
  const hd = d * 0.5 + 0.04;
  const pt = (lx, y, lz) => [px + lx * c + lz * s, y, wz - lx * s + lz * c];
  const b0 = pt(-hw, baseY, -hd); const b1 = pt(hw, baseY, -hd); const b2 = pt(hw, baseY, hd); const b3 = pt(-hw, baseY, hd);
  const t0 = pt(-hw, baseY + h, -hd); const t1 = pt(hw, baseY + h, -hd); const t2 = pt(hw, baseY + h, hd); const t3 = pt(-hw, baseY + h, hd);
  const edges = [
    [b0, b1], [b1, b2], [b2, b3], [b3, b0],
    [t0, t1], [t1, t2], [t2, t3], [t3, t0],
    [b0, t0], [b1, t1], [b2, t2], [b3, t3],
  ];
  for (const [pA, pB] of edges) verts.push(pA[0], pA[1], pA[2], pB[0], pB[1], pB[2]);
}

/**
 * 在白模世界中挂载 v3.2 实体（3 条攀爬高台/箱梯/跨屋木栈道 + 半/全身交火掩体 + 16 处可拾取探索箱）与 [G] 键 4 类关卡语义透视层。
 */
export function buildGreyboxV32FunctionalAndSemantics(THREE, { abovegroundGroup, undergroundGroup, rootGroup, materials, disposableGeos, cameraWallBoxes, pushPlanBox }) {
  // ==================== 1. 实体：3 条攀爬高台/箱梯/B01屋顶平台与跨屋栈道 + 交火半/全身掩体 ====================
  const crateSpecs = [];
  const deckWoodSpecs = [];
  const coverHalfSpecs = [];
  const coverFullSpecs = [];
  const stoneStepSpecs = [];

  for (const p of GREYBOX_V32_CLIMB_PLATFORMS) {
    const h = Math.max(0.24, p.topY - p.baseY);
    const cy = p.baseY + h * 0.5;
    const wz = planToWorldZ(p.z);
    if (p.kind === 'crate') {
      crateSpecs.push({ x: p.x, y: cy, z: wz, sx: p.w, sy: h, sz: p.d });
    } else if (p.kind === 'stone_step' || p.kind === 'cliff_deck') {
      stoneStepSpecs.push({ x: p.x, y: cy, z: wz, sx: p.w, sy: h, sz: p.d });
    } else {
      // 屋顶瞭望平台 / 跨屋高空木栈道 / 脚手架跳台 + 支撑柱与半身防坠木护栏
      deckWoodSpecs.push({ x: p.x, y: p.topY - 0.14, z: wz, sx: p.w, sy: 0.28, sz: p.d });
      if (p.kind === 'scaffold') {
        const postH = Math.max(1.2, p.topY - 1.5);
        for (const sx of [-p.w * 0.42, p.w * 0.42]) {
          deckWoodSpecs.push({ x: p.x + sx, y: 1.5 + postH * 0.5, z: wz, sx: 0.18, sy: postH, sz: 0.18 });
        }
      } else if (p.id === 'climb_b01_roof_lookout') {
        // B01 屋顶南前瞭望护栏（1.05m 矮木栏，保留 180° 俯瞰老井广场视野）
        deckWoodSpecs.push(
          { x: p.x, y: p.topY + 0.92, z: planToWorldZ(p.z - p.d * 0.48), sx: p.w, sy: 0.12, sz: 0.14 },
          { x: p.x, y: p.topY + 0.48, z: planToWorldZ(p.z - p.d * 0.48), sx: p.w, sy: 0.1, sz: 0.12 }
        );
        for (let bx = -5.6; bx <= 5.6; bx += 2.8) {
          deckWoodSpecs.push({ x: p.x + bx, y: p.topY + 0.48, z: planToWorldZ(p.z - p.d * 0.48), sx: 0.14, sy: 0.96, sz: 0.14 });
        }
      } else if (p.kind === 'catwalk') {
        // 跨屋高空木栈道南北侧扶手 + 中段支撑柱
        deckWoodSpecs.push(
          { x: p.x, y: p.topY + 0.85, z: planToWorldZ(p.z + p.d * 0.46), sx: p.w, sy: 0.12, sz: 0.12 },
          { x: p.x, y: p.topY + 0.85, z: planToWorldZ(p.z - p.d * 0.46), sx: p.w, sy: 0.12, sz: 0.12 },
          { x: p.x, y: 3.8, z: wz, sx: 0.24, sy: 4.6, sz: 0.24 }
        );
      }
    }
  }

  for (const cov of GREYBOX_V32_COMBAT_COVERS) {
    const gy = cov.baseY ?? sampleGreyboxV3GroundY(cov.x, cov.z, 'aboveground', 0);
    const ry = planRotDegToWorldRotY(cov.rotDeg || 0);
    const spec = { x: cov.x, y: gy + cov.h * 0.5, z: planToWorldZ(cov.z), sx: cov.w, sy: cov.h, sz: cov.d, ry };
    if (cov.kind === 'half') {
      coverHalfSpecs.push(spec);
    } else {
      coverFullSpecs.push(spec);
      pushPlanBox(cameraWallBoxes, cov.x, gy + cov.h * 0.5, cov.z, cov.w, cov.h, cov.d);
    }
  }

  for (const [name, specs, mat] of [
    ['GreyboxV32_ClimbCrates_1DC', crateSpecs, materials.furniture],
    ['GreyboxV32_RooftopDecksAndCatwalk_1DC', deckWoodSpecs, materials.bridgeWood],
    ['GreyboxV32_NorthCliffTerrace_1DC', stoneStepSpecs, materials.stoneTerrace],
    ['GreyboxV32_HalfCovers_115m_1DC', coverHalfSpecs, materials.sandbag],
    ['GreyboxV32_FullCovers_230m_1DC', coverFullSpecs, materials.gateRed],
  ]) {
    const g = mergeMetricPrimitives(THREE, specs);
    if (!g) continue;
    disposableGeos.push(g);
    const m = new THREE.Mesh(g, mat);
    m.name = name;
    m.castShadow = true;
    m.receiveShadow = true;
    abovegroundGroup.add(m);
  }

  // ==================== 2. 16 处可按 [E] 真拾取探索物资实体箱（支持单点隐藏/变暗反馈，InstancedMesh 仅 2 DC！） ====================
  const lootBoxGeo = new THREE.BoxGeometry(0.68, 0.56, 0.68);
  const lootMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45, roughness: 0.42, metalness: 0.25 });
  disposableGeos.push(lootBoxGeo);
  const abvLoot = GREYBOX_V32_LOOT_NODES.filter((n) => n.layer === 'aboveground');
  const undLoot = GREYBOX_V32_LOOT_NODES.filter((n) => n.layer === 'underground');
  const dummy = new THREE.Object3D();
  const buildLootInst = (nodes, parent, name) => {
    const inst = new THREE.InstancedMesh(lootBoxGeo, lootMat, nodes.length);
    inst.name = name;
    inst.castShadow = true;
    inst.userData.ftEditorIgnorePick = true;
    nodes.forEach((n, idx) => {
      dummy.position.set(n.x, n.y + 0.34, planToWorldZ(n.z));
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, idx * 0.5, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    parent.add(inst);
    return inst;
  };
  const abvLootInst = buildLootInst(abvLoot, abovegroundGroup, 'GreyboxV32_AbvLootCrates_1DC');
  const undLootInst = buildLootInst(undLoot, undergroundGroup, 'GreyboxV32_UndLootCrates_1DC');

  // ==================== 3. [G] 键四类关卡语义热区层（绿/红/黄/蓝，按地上/地下分桶，总计仅 ~5 DC） ====================
  const semRoot = new THREE.Group();
  semRoot.name = 'GreyboxV32_LevelSemanticsOverlay';
  semRoot.visible = false;
  rootGroup.add(semRoot);
  const semAbv = new THREE.Group();
  const semUnd = new THREE.Group();
  semRoot.add(semAbv, semUnd);

  const semMats = {
    green: new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.82, depthWrite: false }),
    red: new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.82, depthWrite: false }),
    yellow: new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.86, depthWrite: false }),
    blueLine: new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96 }),
  };

  const buildSemLayer = (layer, targetGroup) => {
    const greenSpecs = [];
    const redSpecs = [];
    const yellowSpecs = [];
    const blueVerts = [];

    // 🟢 1. 可交互与攀爬热区
    for (const z of getGreyboxV32InteractHotzones()) {
      if (z.layer !== layer) continue;
      pushRingArcs(greenSpecs, z.x, z.y + 0.12, z.z, z.r, 14, 0.2);
      if (z.kind === 'climb' || z.kind === 'shortcut') {
        greenSpecs.push({ kind: 'cyl', x: z.x, y: z.y + 2.2, z: planToWorldZ(z.z), rt: 0.12, rb: 0.34, h: 4.2, seg: 8 });
      }
    }
    if (layer === 'aboveground') {
      for (const rt of GREYBOX_V32_CLIMB_ROUTES) {
        greenSpecs.push({ kind: 'cyl', x: rt.top[0], y: rt.top[1] + 2.2, z: planToWorldZ(rt.top[2]), rt: 0.14, rb: 0.44, h: 4.4, seg: 8 });
      }
    }

    // 🔴 2. 刷怪点与巡逻/伏击警戒圈
    for (const sp of GREYBOX_V32_ENEMY_SPAWNS) {
      if (sp.layer !== layer) continue;
      pushRingArcs(redSpecs, sp.x, sp.y + 0.2, sp.z, sp.radius, 24, 0.24);
      redSpecs.push({ kind: 'cyl', x: sp.x, y: sp.y + 2.1, z: planToWorldZ(sp.z), rt: 0.6, rb: 0.16, h: 4.0, seg: 6 });
      if (sp.patrolTo) {
        const dx = sp.patrolTo[0] - sp.x;
        const dz = sp.patrolTo[1] - sp.z;
        const len = Math.hypot(dx, dz);
        redSpecs.push({
          x: (sp.x + sp.patrolTo[0]) * 0.5,
          y: sp.y + 0.28,
          z: planToWorldZ((sp.z + sp.patrolTo[1]) * 0.5),
          sx: len,
          sy: 0.2,
          sz: 0.32,
          ry: Math.atan2(dz, dx),
        });
      }
    }

    // 🟡 3. 16 处物品/补给/探索点透视光柱与地圈（穿透屋顶确保高空俯瞰 [G] 一目了然）
    for (const n of GREYBOX_V32_LOOT_NODES) {
      if (n.layer !== layer) continue;
      const spireH = n.category === 'indoor' ? 7.6 : 4.2;
      pushRingArcs(yellowSpecs, n.x, n.y + 0.16, n.z, 1.05, 12, 0.18);
      yellowSpecs.push(
        { kind: 'cyl', x: n.x, y: n.y + spireH * 0.5, z: planToWorldZ(n.z), rt: 0.22, rb: 0.22, h: spireH, seg: 8 },
        { x: n.x, y: n.y + spireH + 0.35, z: planToWorldZ(n.z), sx: 0.85, sy: 0.85, sz: 0.85, ry: 0.78 }
      );
    }

    // 🔵 4. 掩体线框 + Sightline 主视野引导线
    if (layer === 'aboveground') {
      for (const cov of GREYBOX_V32_COMBAT_COVERS) {
        const gy = cov.baseY ?? sampleGreyboxV3GroundY(cov.x, cov.z, 'aboveground', 0);
        pushWireBoxLines(blueVerts, cov.x, gy, cov.z, cov.w, cov.h, cov.d, cov.rotDeg || 0);
      }
    }
    for (const sl of GREYBOX_V32_SIGHTLINES) {
      if (sl.layer !== layer) continue;
      blueVerts.push(sl.from[0], sl.from[1], planToWorldZ(sl.from[2]), sl.to[0], sl.to[1], planToWorldZ(sl.to[2]));
      blueVerts.push(sl.from[0], sl.from[1] + 0.12, planToWorldZ(sl.from[2]), sl.to[0], sl.to[1] + 0.12, planToWorldZ(sl.to[2]));
    }

    for (const [name, specs, mat] of [
      [`GreyboxV32_SemGreen_${layer}_1DC`, greenSpecs, semMats.green],
      [`GreyboxV32_SemRed_${layer}_1DC`, redSpecs, semMats.red],
      [`GreyboxV32_SemYellow_${layer}_1DC`, yellowSpecs, semMats.yellow],
    ]) {
      const g = mergeMetricPrimitives(THREE, specs);
      if (!g) continue;
      disposableGeos.push(g);
      const m = new THREE.Mesh(g, mat);
      m.name = name;
      m.userData.ftEditorIgnorePick = true;
      targetGroup.add(m);
    }

    if (blueVerts.length > 0) {
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(blueVerts, 3));
      disposableGeos.push(lineGeo);
      const lines = new THREE.LineSegments(lineGeo, semMats.blueLine);
      lines.name = `GreyboxV32_SemBlueSightlines_${layer}_1DC`;
      lines.userData.ftEditorIgnorePick = true;
      targetGroup.add(lines);
    }
  };

  buildSemLayer('aboveground', semAbv);
  buildSemLayer('underground', semUnd);

  return {
    setSemanticsVisible(visible, activeLayer = 'aboveground', xray = false) {
      semRoot.visible = Boolean(visible);
      semAbv.visible = Boolean(visible) && (xray || activeLayer === 'aboveground');
      semUnd.visible = Boolean(visible) && (xray || activeLayer === 'underground');
    },
    markLootCollected(lootId) {
      const hideFrom = (nodes, inst) => {
        const idx = nodes.findIndex((n) => n.id === lootId);
        if (idx < 0) return;
        dummy.position.set(nodes[idx].x, -999, planToWorldZ(nodes[idx].z));
        dummy.scale.set(0.001, 0.001, 0.001);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        inst.instanceMatrix.needsUpdate = true;
      };
      hideFrom(abvLoot, abvLootInst);
      hideFrom(undLoot, undLootInst);
    },
    dispose() {
      lootMat.dispose();
      for (const m of Object.values(semMats)) m.dispose();
    },
  };
}

/**
 * 在沙盒 HUD 中挂载极简 [G] 四类语义图例 + [E] 拾取反馈气泡（默认隐藏，零污染画面）。
 */
export function createSemanticsLegendAndToastUi(doc, hudWrap) {
  const legend = doc.createElement('div');
  legend.id = 'greybox-v32-semantics-legend';
  legend.style.cssText = 'position:fixed;right:14px;bottom:14px;background:rgba(15,20,27,0.88);border:1px solid rgba(56,189,248,0.65);border-radius:8px;padding:8px 12px;font-size:12px;line-height:1.65;display:none;pointer-events:none;';
  legend.innerHTML =
    `<div style="font-weight:700;color:#e2e8f0;margin-bottom:2px;">[G] 关卡功能语义层（已开启）</div>` +
    `<div><span style="color:#22c55e;">● 绿</span> 可交互门洞 / 3条攀爬高台 / U5捷径</div>` +
    `<div><span style="color:#ef4444;">● 红</span> 刷怪点与巡逻/伏击警戒圈 (7区)</div>` +
    `<div><span style="color:#facc15;">● 黄</span> 可[E]拾取探索物资点 (12屋+2屋顶+2地下)</div>` +
    `<div><span style="color:#38bdf8;">● 蓝</span> 1.15m/2.3m掩体线框 + Sightline视野线</div>`;

  const toast = doc.createElement('div');
  toast.id = 'greybox-v32-loot-toast';
  toast.style.cssText = 'position:fixed;top:66px;left:50%;transform:translateX(-50%);background:rgba(20,27,36,0.94);border:1px solid #facc15;color:#fef08a;border-radius:8px;padding:8px 16px;font-size:13px;font-weight:700;display:none;pointer-events:none;';
  hudWrap.append(legend, toast);

  let timer = null;
  return {
    setLegendVisible(v) { legend.style.display = v ? 'block' : 'none'; },
    showToast(msg) {
      toast.textContent = msg;
      toast.style.display = 'block';
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { toast.style.display = 'none'; }, 2600);
    },
  };
}
