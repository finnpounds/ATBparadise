// Chapter three's pile: every bike part there has ever been, coming down out of a flat blue sky onto the grass, and the heap it makes, which can be
// walked up and ridden over. Looks and sums only. The parts are small shapes made here, twenty-odd kinds, each kind one instanced draw; the ones he
// builds with are the real ones (ch3.js). Whatever a part is, it is a bike part: nothing else ever fell.
import * as THREE from 'three';
import { B, C, solid, dice } from './props.js';

export const PILE = { x: -20, z: 86, r: 7.6, h: 4.2 };
// How high the finished heap stands over the grass there: steep enough to climb, round enough to ride off.
export const heap = (x, z) => { const d = Math.hypot(x - PILE.x, z - PILE.z) / PILE.r; return d >= 1 ? 0 : PILE.h * (1 - d * d) ** 1.25 * (1 + 0.05 * Math.sin(x * 2.1) * Math.cos(z * 1.7)); };

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), W = 0xffffff, STEEL = 0xc4c8ce, DARK = 0x26272a, RUB = 0x2f3033;
const T = (R, r, a = 6, b = 18, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
// A straight tube from a to b.
const tube = (a, b, r, c, n = 6) => { const d = V(...b).sub(V(...a)), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())), m = V(...a).lerp(V(...b), 0.5); return [C(r, r, d.length(), n), c, m.x, m.y, m.z, e.x, e.y, e.z]; };
const spokes = (R, n, c = STEEL) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return tube([0, 0, 0], [0, R * Math.cos(a), R * Math.sin(a)], 0.0035, c, 3); });
const round = R => T(R, 0.011, 4, 20).rotateY(Math.PI / 2), X = Math.PI / 2;
// kind: [how many, how big it is drawn, whether it takes a colour (its white does), its pieces]. In metres, about its own middle.
const KINDS = {
  frame: [44, 1.15, 1, () => [tube([0, -0.22, 0], [0, 0.26, -0.13], 0.018, W), tube([0, 0.24, -0.12], [0, 0.2, 0.4], 0.018, W), tube([0, -0.22, 0], [0, 0.12, 0.42], 0.021, W), tube([0, 0.06, 0.44], [0, 0.24, 0.39], 0.024, W), ...[-1, 1].flatMap(s => [tube([0, -0.22, 0], [s * 0.06, -0.2, -0.42], 0.011, W), tube([0, 0.22, -0.12], [s * 0.06, -0.2, -0.42], 0.009, W)])]],
  fork: [36, 1.2, 1, () => [tube([0, 0.2, 0], [0, 0.02, 0], 0.014, STEEL), [B(0.1, 0.03, 0.04), W], ...[-1, 1].map(s => tube([s * 0.045, 0, 0], [s * 0.05, -0.38, 0.04], 0.012, W))]],
  wheel: [74, 1.05, 0, () => [[T(0.31, 0.03, 6, 20).rotateY(X), RUB], [round(0.283), STEEL], [C(0.022, 0.022, 0.1, 8).rotateZ(X), STEEL], ...spokes(0.28, 12)]],
  tan: [40, 1.05, 0, () => [[T(0.31, 0.027, 6, 20).rotateY(X), 0xb98a55], [T(0.322, 0.022, 6, 20).rotateY(X), RUB], [round(0.283), STEEL], [C(0.022, 0.022, 0.1, 8).rotateZ(X), DARK], ...spokes(0.28, 12)]],
  rim: [44, 1.1, 1, () => [[T(0.28, 0.013, 4, 22).rotateY(X), W], [T(0.275, 0.008, 4, 22).rotateY(X), STEEL]]],
  tyre: [48, 1.1, 0, () => [[T(0.3, 0.034, 6, 20).rotateY(X), RUB], [T(0.285, 0.022, 5, 20).rotateY(X), 0x191a1c]]],
  flat: [40, 1.25, 1, () => [tube([-0.3, 0, -0.03], [0, 0, 0], 0.011, W), tube([0, 0, 0], [0.3, 0, -0.03], 0.011, W), tube([-0.3, 0, -0.03], [-0.2, 0, -0.02], 0.016, DARK), tube([0.2, 0, -0.02], [0.3, 0, -0.03], 0.016, DARK)]],
  drops: [40, 1.25, 0, () => [tube([-0.21, 0, 0], [0.21, 0, 0], 0.012, STEEL), ...[-1, 1].flatMap(s => [[T(0.065, 0.013, 5, 12, Math.PI).rotateZ(-X).rotateY(-X), 0xd9c49a, s * 0.21, -0.065, 0.02], tube([s * 0.21, -0.13, 0.02], [s * 0.21, -0.13, -0.08], 0.013, 0xd9c49a)])]],
  swept: [34, 1.25, 0, () => [tube([-0.12, 0, 0.04], [0.12, 0, 0.04], 0.012, STEEL), ...[-1, 1].flatMap(s => [tube([s * 0.12, 0, 0.04], [s * 0.26, 0.02, -0.05], 0.012, STEEL), tube([s * 0.26, 0.02, -0.05], [s * 0.27, 0.01, -0.22], 0.015, 0x6b4026)])]],
  saddle: [84, 1.45, 1, () => [[new THREE.SphereGeometry(0.075, 9, 6, 0, 6.3, 0, 1.6).scale(1, 0.42, 0.9), W, 0, 0, -0.07], [B(0.05, 0.03, 0.18), W, 0, 0.012, 0.05], [new THREE.SphereGeometry(0.028, 7, 5).scale(0.9, 0.7, 1.3), W, 0, 0.01, 0.14], tube([-0.02, -0.025, -0.1], [-0.012, -0.02, 0.12], 0.004, STEEL, 4), tube([0.02, -0.025, -0.1], [0.012, -0.02, 0.12], 0.004, STEEL, 4)]],
  crank: [74, 1.4, 0, () => [[T(0.075, 0.006, 4, 24).rotateY(X), STEEL], ...spokes(0.075, 5).map(q => [q[0].scale(3, 1, 2), ...q.slice(1)]), [B(0.016, 0.19, 0.026), STEEL, 0.012, -0.085, 0], [C(0.016, 0.016, 0.03, 8).rotateZ(X), DARK]]],
  ring: [70, 1.5, 1, () => [[T(0.085, 0.007, 4, 22).rotateY(X), W], [T(0.074, 0.008, 3, 10).rotateY(X), W]]],
  cogs: [56, 1.7, 0, () => [0.058, 0.05, 0.043, 0.036, 0.03].map((r, i) => [C(r, r, 0.004, 14).rotateZ(X), i % 2 ? STEEL : 0xa9adb3, (i - 2) * 0.0075])],
  chain: [44, 1.4, 0, () => Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283; return [B(0.012, 0.012, 0.052), i % 2 ? STEEL : 0x8f9399, 0.012 * Math.sin(a * 3), 0.13 * Math.sin(a) * (1 + 0.3 * Math.cos(2 * a)), 0.1 * Math.cos(a), Math.atan2(-0.13 * Math.cos(a), -0.1 * Math.sin(a)) + 0]; })],
  pedal: [130, 1.8, 1, () => [[B(0.09, 0.014, 0.016), W, 0, 0, 0.042], [B(0.09, 0.014, 0.016), W, 0, 0, -0.042], [B(0.014, 0.014, 0.09), W, 0.04], [B(0.014, 0.014, 0.09), W, -0.04], [C(0.009, 0.009, 0.13, 7).rotateZ(X), STEEL, -0.02]]],
  grip: [96, 1.7, 1, () => [[C(0.017, 0.017, 0.12, 9).rotateZ(X), W], [C(0.023, 0.023, 0.008, 9).rotateZ(X), W, 0.06], [C(0.021, 0.021, 0.006, 9).rotateZ(X), W, -0.06]]],
  stem: [64, 1.6, 0, () => [tube([0, -0.1, 0], [0, 0.02, 0], 0.011, STEEL), tube([0, 0.02, 0], [0, 0.05, 0.1], 0.014, STEEL), [C(0.019, 0.019, 0.045, 9).rotateZ(X), STEEL, 0, 0.05, 0.11]]],
  mech: [58, 1.7, 0, () => [[B(0.03, 0.05, 0.05), 0x55585e, 0, 0.03], [B(0.012, 0.1, 0.022), STEEL, -0.01, -0.04, 0.01, 0.3], [C(0.022, 0.022, 0.008, 9).rotateZ(X), DARK, -0.012, 0.0, 0.0], [C(0.022, 0.022, 0.008, 9).rotateZ(X), DARK, -0.012, -0.08, 0.025]]],
  lever: [60, 1.7, 0, () => [[C(0.016, 0.016, 0.03, 8).rotateZ(X), DARK], [B(0.03, 0.02, 0.03), 0x4a4d52, 0.01, 0, 0.02], tube([0.02, 0, 0.035], [0.12, -0.012, 0.05], 0.006, STEEL)]],
  bottle: [58, 1.35, 1, () => [[C(0.036, 0.036, 0.15, 10), W], [C(0.03, 0.036, 0.025, 10), W, 0, 0.087], [C(0.012, 0.012, 0.03, 7), DARK, 0, 0.112]]],
  bell: [40, 2, 1, () => [[new THREE.SphereGeometry(0.03, 10, 6, 0, 6.3, 0, 1.6), W], [C(0.03, 0.028, 0.006, 10), STEEL, 0, -0.003], [B(0.02, 0.012, 0.012), DARK, 0.03, -0.004]]],
  post: [46, 1.4, 0, () => [tube([0, -0.16, 0], [0, 0.12, 0], 0.0135, STEEL), [B(0.03, 0.025, 0.045), STEEL, 0, 0.13]]],
  basket: [18, 1.1, 0, () => { const o = [], c = 0x9aa0a6, w = 0.18, d = 0.13; for (const y of [-0.1, 0, 0.1]) for (const s of [-1, 1]) o.push([B(w * 2, 0.007, 0.007), c, 0, y, s * d], [B(0.007, 0.007, d * 2), c, s * w, y, 0]); for (let i = -3; i < 4; i++) for (const s of [-1, 1]) o.push([B(0.005, 0.2, 0.005), c, i * 0.06, 0, s * d]); for (let i = -2; i < 3; i++) for (const s of [-1, 1]) o.push([B(0.005, 0.2, 0.005), c, s * w, 0, i * 0.052]); for (let i = -3; i < 4; i++) o.push([B(0.005, 0.005, d * 2), c, i * 0.06, -0.1]); return o; }],
  rack: [20, 1.2, 0, () => [...[-0.05, 0, 0.05].map(x => tube([x, 0.1, -0.15], [x, 0.1, 0.15], 0.006, DARK, 4)), ...[-1, 1].flatMap(s => [tube([s * 0.06, 0.1, -0.1], [s * 0.07, -0.2, 0], 0.006, DARK, 4), tube([s * 0.06, 0.1, 0.08], [s * 0.07, -0.2, 0], 0.006, DARK, 4)])]],
};
const PAINT = [0x2f6fa8, 0xc9362b, 0xe3b23c, 0x3f7d4f, 0xf1ece0, 0x1f2a44, 0x6fb7a8, 0xe0742c, 0x7a4fa0, 0xd76b8d, 0x8a8f96, 0x26272a, 0x9ecb3c];

// The rain and the heap. at(t): where everything is, t seconds after the first; done(): lying there. LONG is how long it all takes.
export function makePile(scene, height, sound) {
  const r = dice(33), root = new THREE.Group(), all = [], mats = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(0, 0, 0), Z = V(1, 1, 1), E = new THREE.Euler(), c = new THREE.Color(), spin = new THREE.Quaternion();
  for (const [kind, [n, size, dyed, make]] of Object.entries(KINDS)) {
    const g = solid(make(), false), mesh = new THREE.InstancedMesh(g.children[0].geometry, mats, n); mesh.frustumCulled = false; root.add(mesh);
    for (let i = 0; i < n; i++) {
      const stray = r() < 0.07, d = stray ? 1 + r() * 0.7 : Math.sqrt(r()) * 0.985, a = r() * 6.283, x = PILE.x + d * PILE.r * Math.cos(a), z = PILE.z + d * PILE.r * Math.sin(a), up = heap(x, z), thin = ['wheel', 'tan', 'rim', 'tyre', 'ring', 'cogs', 'crank'].includes(kind);
      // Out on the grass things lie flat; in the heap they lie any way they fell, half sunk among the rest.
      E.set(r() * 6.3, r() * 6.3, stray || r() < 0.4 ? (thin ? X : 0) + (r() - 0.5) * 0.5 : r() * 6.3); if (stray) E.x = (r() - 0.5) * 0.3;
      const y = height(x, z) + (stray ? 0.05 : up + (kind === 'frame' || kind === 'fork' ? 0.16 : 0.03 + 0.06 * r()));
      all.push({ mesh, i, x, y, z, s: 1.32 * size * (0.92 + 0.16 * r()), q: new THREE.Quaternion().setFromEuler(E), up, at: 0, ax: V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), w: 3 + 7 * r(), from: 26 + 10 * r(), hop: stray ? 0.7 : 0.35, dx: (r() - 0.5) * 3, dz: (r() - 0.5) * 3 });
      if (dyed) mesh.setColorAt(i, c.setHex(PAINT[Math.floor(r() * PAINT.length)])); else mesh.setColorAt(i, c.setHex(0xffffff));
    }
  }
  // The low ones first, then what lies on them.
  const LONG = 8.5; all.sort((a, b) => a.up - b.up + (r() - 0.5) * 2.2).forEach((p, k) => { const u = k / all.length; p.at = 1.1 + LONG * (0.14 * u + 0.86 * u ** 0.62) + 0.3 * r(); });
  // Under it all, so that no grass shows through: a dark mound of more of the same.
  const mound = new THREE.Mesh(new THREE.CircleGeometry(PILE.r * 0.97, 40, 0, 6.2832).rotateX(-X), new THREE.MeshBasicMaterial({ color: 0x3a3b3f }));
  { const rings = 12, seg = 36, p = [], ix = []; for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const d = i / rings * PILE.r * 0.98, a = j / seg * 6.283, x = d * Math.cos(a), z = d * Math.sin(a); p.push(x, Math.max(-0.05, heap(PILE.x + x, PILE.z + z) - 0.1), z); } for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; ix.push(a, b, a + seg, b, b + seg, a + seg); }
    mound.geometry.dispose(); mound.geometry = new THREE.BufferGeometry(); mound.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); mound.geometry.setIndex(ix); mound.position.set(PILE.x, height(PILE.x, PILE.z), PILE.z); root.add(mound); }
  scene.add(root); root.visible = false;
  const lay = (p, x, y, z, q, s = p.s) => { M.compose(P.set(x, y, z), q, Z.setScalar(s)); p.mesh.setMatrixAt(p.i, M); };
  let last = -1, next = 0;
  const noise = (dt, busy) => { if ((next -= dt) > 0) return; next = 0.035 + 0.06 * Math.random() + (1 - busy) * 0.2; const k = Math.random(); if (k < 0.3) sound.clank(); else if (k < 0.55) sound.clack(0.6 + Math.random(), 0.8); else if (k < 0.7) sound.tock(0.7); else if (k < 0.8) sound.coin(); else if (k < 0.87) sound.bell(1700 + 1600 * Math.random()); else if (k < 0.95) sound.thunk(); else sound.chains(); };
  return { root, LONG: LONG + 3.2, mound,
    at(t, dt = 0) {
      root.visible = true; let falling = 0; const moved = new Set();
      for (const p of all) {
        const k = t - p.at, T1 = 1.7; if (k > 1.6 && last - p.at > 1.6) continue;
        moved.add(p.mesh);
        if (k < 0) { const e = Math.max(0, 1 + k / T1); lay(p, p.x + p.dx * (1 - e), p.y + p.from * (1 - e * e) + (e ? 0 : 200), p.z + p.dz * (1 - e), spin.setFromAxisAngle(p.ax, p.w * k).multiply(p.q)); if (e) falling++; }
        else { const b = Math.min(1, k / 0.45), c2 = Math.min(1, Math.max(0, (k - 0.45) / 0.25)); lay(p, p.x, p.y + p.hop * 4 * b * (1 - b) + 0.25 * p.hop * 4 * c2 * (1 - c2), p.z, spin.setFromAxisAngle(p.ax, 1.1 * (1 - b) * b * p.w).multiply(p.q)); }
      }
      for (const m of moved) m.instanceMatrix.needsUpdate = true;
      const up = Math.min(1, Math.max(0, (t - 2.6) / (LONG - 1.4))) ** 1.3; mound.scale.set(0.6 + 0.4 * up, up || 0.001, 0.6 + 0.4 * up);
      if (dt && falling > 2) noise(dt, Math.min(1, falling / 90));
      last = t; return falling;
    },
    done() { root.visible = true; for (const p of all) lay(p, p.x, p.y, p.z, p.q); mound.scale.set(1, 1, 1); for (const m of root.children) if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true; last = 99; } };
}
