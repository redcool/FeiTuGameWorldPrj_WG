// AmbientWastelandDustSystem.js — 钢骨村全村空中废土漂浮微尘系统（v0.2.4.0 · GD-GW-SB-H3-001 §3.3 B）。
// 工程纪律：
//   1. 严格单份预分配 THREE.Points（仅 +1 DrawCall），零每帧对象分配，销毁期 100% dispose 零显存泄漏；
//   2. 桌面端 180 颗 / 移动端窄屏 110 颗，以玩家 XZ 为中心 56m×56m×[0.4, 6.8]m 循环折返并原生支持 100m 浮动原点漂移；
//   3. 望远镜开镜时自动将透明度降至 0.12 避免干扰 5× 远景辨识。

import * as THREE from 'three';

const BOX_HALF_EXTENT_XZ = 28.0;
const BOX_SPAN_XZ = BOX_HALF_EXTENT_XZ * 2;
const MIN_HEIGHT_Y = 0.4;
const MAX_HEIGHT_Y = 6.8;
const BASE_OPACITY = 0.34;
const OPTICS_OPACITY = 0.12;

function deterministicHash(seed) {
  let x = (seed | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

function createSoftDustCanvasTexture() {
  if (typeof document === 'undefined') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255, 252, 240, 1.0)');
  grad.addColorStop(0.38, 'rgba(245, 236, 214, 0.72)');
  grad.addColorStop(0.75, 'rgba(220, 214, 198, 0.18)');
  grad.addColorStop(1.0, 'rgba(220, 214, 198, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 纯逻辑坐标环绕折返辅助（便于 Node 单测验证零越界与原点漂移一致性）。
 */
export function wrapDustCoordinate(value, center, halfExtent = BOX_HALF_EXTENT_XZ) {
  const span = halfExtent * 2;
  let offset = value - center;
  while (offset > halfExtent) offset -= span;
  while (offset < -halfExtent) offset += span;
  return center + offset;
}

/**
 * 创建单 DrawCall、零 GC 的全村空中废土微尘粒子系统。
 */
export function createAmbientWastelandDustSystem({
  particleCount = 180,
  initialCenter = { x: 50, z: 50 },
} = {}) {
  const count = Math.max(32, Math.min(360, Math.floor(Number(particleCount) || 180)));
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const baseHeights = new Float32Array(count);
  const phases = new Float32Array(count);
  const driftSpeedScale = new Float32Array(count);

  const warmGold = new THREE.Color(0xdfd5c2);
  const coolAsh = new THREE.Color(0xc2c9cc);

  for (let i = 0; i < count; i += 1) {
    const rx = deterministicHash(i * 17 + 1);
    const ry = deterministicHash(i * 31 + 7);
    const rz = deterministicHash(i * 47 + 13);
    const rp = deterministicHash(i * 61 + 19);
    const rc = deterministicHash(i * 73 + 29);

    positions[i * 3] = initialCenter.x + (rx - 0.5) * BOX_SPAN_XZ;
    const y = MIN_HEIGHT_Y + ry * (MAX_HEIGHT_Y - MIN_HEIGHT_Y);
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = initialCenter.z + (rz - 0.5) * BOX_SPAN_XZ;

    baseHeights[i] = y;
    phases[i] = rp * Math.PI * 2;
    driftSpeedScale[i] = 0.72 + deterministicHash(i * 89 + 37) * 0.56;

    const picked = rc < 0.7 ? warmGold : coolAsh;
    colors[i * 3] = picked.r;
    colors[i * 3 + 1] = picked.g;
    colors[i * 3 + 2] = picked.b;
  }

  const geometry = new THREE.BufferGeometry();
  const positionAttr = new THREE.BufferAttribute(positions, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttr);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // SP-50：使用零纹理程序化 gl_PointCoord 柔边微尘着色器（省 1 张独立 CanvasTexture，仅用 NormalBlending）
  let currentOpacity = BASE_OPACITY;
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uOpacity: { value: BASE_OPACITY },
      uSize: { value: 42.0 },
    },
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      uniform float uSize;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(uSize / max(1.0, -mvPosition.z), 1.5, 9.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float falloff = pow(max(0.0, 1.0 - r * r), 1.5);
        float a = falloff * uOpacity;
        if (a < 0.008) discard;
        gl_FragColor = vec4(vColor, a);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'AmbientWastelandDust';
  points.frustumCulled = false;
  points.renderOrder = 3;

  let elapsedSeconds = 0;
  let disposed = false;

  function applyOriginShift(deltaX, deltaZ) {
    if (disposed) return;
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] += deltaX;
      positions[i * 3 + 2] += deltaZ;
    }
    positionAttr.needsUpdate = true;
  }

  function update(deltaSeconds, centerPos, { opticsActive = false } = {}) {
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0, Number(deltaSeconds || 0)));
    elapsedSeconds += dt;

    const cx = Number(centerPos?.x ?? 50);
    const cz = Number(centerPos?.z ?? 50);
    const vxBase = 0.36;
    const vzBase = 0.18;

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      const scale = driftSpeedScale[i];
      const nextX = wrapDustCoordinate(positions[idx] + vxBase * scale * dt, cx, BOX_HALF_EXTENT_XZ);
      const nextZ = wrapDustCoordinate(positions[idx + 2] + vzBase * scale * dt, cz, BOX_HALF_EXTENT_XZ);
      const bobY = baseHeights[i] + Math.sin(elapsedSeconds * 0.75 + phases[i]) * 0.22;

      positions[idx] = nextX;
      positions[idx + 1] = Math.max(MIN_HEIGHT_Y, Math.min(MAX_HEIGHT_Y, bobY));
      positions[idx + 2] = nextZ;
    }
    positionAttr.needsUpdate = true;

    const targetOpacity = opticsActive ? OPTICS_OPACITY : BASE_OPACITY;
    currentOpacity += (targetOpacity - currentOpacity) * Math.min(1, dt * 8);
    material.uniforms.uOpacity.value = currentOpacity;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    geometry.dispose();
    material.dispose();
  }

  return {
    points,
    particleCount: count,
    applyOriginShift,
    update,
    dispose,
    getStats: () => ({
      particleCount: count,
      drawCalls: 1,
      opacity: Number(currentOpacity.toFixed(3)),
      disposed,
    }),
  };
}
