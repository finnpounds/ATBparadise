// The things in chapter four of Seven Owners: puddles of mud, a bike rack, a white van, a garden hose, a cut lock, a poster. Looks only, low-poly, by hand; sizes in meters, guessed.
import * as THREE from 'three';
import { solid, B, C } from '../second/props.js';
import { paper, dot } from './things.js';

const PI = Math.PI, lam = (color, more) => new THREE.MeshLambertMaterial({ color, ...more }), V = (x, y, z) => new THREE.Vector3(x, y, z);
// A wet place on a trail, laid on the land: mud, and standing water in the middle of it.
export function puddle(ground, x, z, face, { w = 0.95, len = 1.25, seed = 1 } = {}) {
  const g = new THREE.Group(), s = Math.sin(face), c = Math.cos(face), ring = (k, up, color, more) => {
    const n = 26, v = [], idx = [], at = (l, a) => { const q = ground(x + c * l + s * a, z - s * l + c * a, up); v.push(q.x, q.y, q.z); };
    at(0, 0); for (const r of [0.55, 1]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, q = k * r * (1 + 0.13 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 5 + seed * 2.3)); at(Math.cos(a) * w * q, Math.sin(a) * len * q); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + n + j, 1 + i, 1 + n + j, 1 + n + i); }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); m.setIndex(idx); m.computeVertexNormals();
    if (m.attributes.normal.getY(0) < 0) { m.setIndex(idx.reverse()); m.computeVertexNormals(); }
    const o = new THREE.Mesh(m, lam(color, { transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false, ...more })); o.receiveShadow = true; g.add(o);
  };
  ring(1, 0.045, 0x3b2c1f, { opacity: 0.94 }); ring(0.66, 0.06, 0x75808a, { opacity: 0.85, emissive: 0x1a2128 }); return g;
}
// A bike rack: three hoops on two rails. Along x.
export const rack = () => solid([...[-0.7, 0, 0.7].flatMap(x => [[C(0.021, 0.021, 0.78, 10), 0x4c5a55, x - 0.2, 0.39, 0], [C(0.021, 0.021, 0.78, 10), 0x4c5a55, x + 0.2, 0.39, 0], [new THREE.TorusGeometry(0.2, 0.021, 8, 14, PI), 0x4c5a55, x, 0.78, 0]]), [B(2.1, 0.03, 0.05), 0x4c5a55, 0, 0.05, 0]]);
// A combination cable lock: whole, round a post and a tube (its middle at the origin), or cut and lying on the ground.
export function lock(cut = false) {
  const path = cut ? new THREE.CatmullRomCurve3([V(-0.3, 0.012, 0.1), V(-0.12, 0.012, 0.16), V(0.05, 0.05, 0.05), V(0.2, 0.012, -0.08), V(0.02, 0.012, -0.17), V(-0.16, 0.03, -0.1), V(-0.22, 0.012, 0.02)])
    : new THREE.CatmullRomCurve3([V(0, 0.09, 0), V(0.1, 0.07, 0.03), V(0.13, -0.03, 0.05), V(0.03, -0.12, 0.02), V(-0.09, -0.08, -0.03), V(-0.1, 0.05, -0.03)], true);
  const g = new THREE.Group(), cable = new THREE.Mesh(new THREE.TubeGeometry(path, 46, 0.006, 8, !cut), lam(0x3558a8)), at = cut ? [0.05, 0.05, 0.05] : [0, 0.09, 0]; cable.castShadow = true;
  g.add(cable, solid([[C(0.013, 0.013, 0.075, 12).rotateZ(PI / 2), 0x1d1d20, ...at], ...[-1.5, -0.5, 0.5, 1.5].map(i => [C(0.0155, 0.0155, 0.009, 12).rotateZ(PI / 2), 0xd9d3c2, at[0] + i * 0.013, at[1], at[2]]), ...(cut ? [[C(0.0045, 0.0045, 0.008, 6).rotateX(PI / 2), 0xd7dadd, -0.3, 0.012, 0.104], [C(0.0045, 0.0045, 0.008, 6), 0xd7dadd, -0.22, 0.012, 0.024]] : [])]));
  return g;
}
// A plain white van, along +z. wheels turn with roll(m).
export function van() {
  const g = new THREE.Group(), white = 0xd9d8d0, glass = 0x24303a, body = solid([[B(1.9, 1.5, 3.3), white, 0, 1.25, -0.75], [B(1.88, 0.72, 1.6), white, 0, 0.86, 1.6], [B(1.76, 0.78, 0.9), white, 0, 1.6, 1.15, -0.12], [B(1.62, 0.6, 0.03), glass, 0, 1.58, 1.62, -0.5], [B(1.905, 0.5, 0.55), glass, 0, 1.6, 1.05],
    [B(1.92, 0.12, 5.0), 0x8d8a80, 0, 0.52, -0.05], [B(1.8, 0.2, 0.12), 0x35363a, 0, 0.55, 2.42], [B(1.8, 0.2, 0.12), 0x35363a, 0, 0.55, -2.44], [B(1.905, 0.02, 3.0), 0xb7b4a8, 0, 1.18, -0.85], [B(1.906, 1.3, 0.015), 0x9d9a90, 0, 1.25, -0.2], [B(1.906, 1.3, 0.015), 0x9d9a90, 0, 1.25, -1.6],
    [B(1.91, 0.07, 1.1), 0x8a5a3a, 0, 0.62, -1.7], [B(0.3, 0.16, 0.03), 0xf3ead0, 0.66, 0.92, 2.4], [B(0.3, 0.16, 0.03), 0xf3ead0, -0.66, 0.92, 2.4], [B(0.12, 0.3, 0.03), 0xa02a20, 0.86, 1.0, -2.405], [B(0.12, 0.3, 0.03), 0xa02a20, -0.86, 1.0, -2.405]]);
  const wheels = [[0.86, 1.6], [-0.86, 1.6], [0.86, -1.55], [-0.86, -1.55]].map(([x, z]) => { const w = solid([[C(0.35, 0.35, 0.24, 18).rotateZ(PI / 2), 0x1c1c1e, 0, 0, 0], [C(0.19, 0.19, 0.25, 8).rotateZ(PI / 2), 0xa8aaad, 0, 0, 0]]); w.position.set(x, 0.35, z); return w; });
  g.add(body, ...wheels); g.roll = m => { for (const w of wheels) w.rotation.x += m / 0.35; }; return g;
}
// The end of a hose, along +y from the hand: a brass nozzle.
export const nozzle = () => solid([[C(0.012, 0.012, 0.16, 10), 0x3f7a45, 0, -0.07, 0], [C(0.016, 0.016, 0.03, 10), 0xc9a24a, 0, 0.02, 0], [C(0.009, 0.014, 0.06, 10), 0xc9a24a, 0, 0.065, 0]]);
// Water out of it: drops along the way from a to b and a splash where they land. step(dt, from, to, on).
export function jet(n = 90) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.009, 0), new THREE.MeshBasicMaterial({ color: 0xd5e8ee, transparent: true, opacity: 0.75 }), n), M = new THREE.Matrix4(), q = Array.from({ length: n }, (_, i) => ({ t: i / n, a: Math.random() * 6.28, r: Math.random(), on: false })), p = V(0, 0, 0); m.frustumCulled = false;
  return { root: m, step(dt, from, to, on) { q.forEach((d, i) => { d.t += dt * 1.7; if (d.t > 1) { d.t -= 1; d.on = on; } const k = Math.min(1, d.t / 0.42), s = Math.max(0, (d.t - 0.42) / 0.58); p.lerpVectors(from, to, k); p.x += Math.cos(d.a) * d.r * (0.03 * k + 0.3 * s); p.z += Math.sin(d.a) * d.r * (0.03 * k + 0.3 * s); p.y += 0.02 * Math.sin(d.a) * k + s * (0.35 * d.r - 1.3 * s); M.makeTranslation(p.x, d.on ? p.y : -99, p.z); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; } };
}
export function poster() {
  const p = paper(0.3, 0.39, { px: 600, bg: '#f4f0e2', ink: '#1d1d22' });
  p.draw([['STOLEN', 300, 110, 118, { align: 'center', weight: 700, font: 'Georgia, serif' }], ['Green Pemberton ten-speed.', 300, 500, 44, { align: 'center' }], ['Knobby tires. Scratch on top.', 300, 556, 40, { align: 'center' }], ['Letters under the pedals:', 300, 612, 40, { align: 'center' }], ['J  D  L  T', 300, 668, 50, { align: 'center' }], ['You all know it.', 300, 736, 44, { align: 'center' }]], x => {
    x.strokeStyle = '#1d1d22'; x.lineWidth = 7; for (const cx of [190, 410]) { x.beginPath(); x.arc(cx, 350, 74, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(190, 350); x.lineTo(250, 240); x.lineTo(372, 236); x.lineTo(290, 350); x.lineTo(190, 350); x.moveTo(290, 350); x.lineTo(238, 214); x.moveTo(214, 212); x.lineTo(262, 212); x.moveTo(410, 350); x.lineTo(368, 214); x.lineTo(338, 204); x.stroke(); });
  return p;
}
// A light a long way off: a soft point that is as bright as k.
export function far(color = 0xf4f8ff, size = 1.6) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(size); m.lit = k => { m.material.opacity = k; m.visible = k > 0.01; }; m.lit(0); return m; }
