// Topcap as it hangs there, the storm about it, its four gates and the valve in the middle (skytown.js). Looks only. Four meshes that are always in view on a clear day, and the storm is one draw.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { SKY, STORM, GATES, RIM, GATE_Y, VALVE, D, rimAt, hang, stepGates } from './skytown.js';

const BRASS = 0xc99a3f, PALE = 0xe6c46a, DARK = 0x8f6a2a, STEEL = 0xb9bec2, ROCK = [0xc4b8a4, 0xa99f90, 0xd2c6b0, 0x958c80], EARTH = 0x6f5a40, GRASS = 0x6f9a45;
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

function hanging() {                                                                    // the rock it stands on, a lip of turf over its edge, and a few loose pieces
  const p = [], c = [], col = new THREE.Color(), M = 72, tri = (a, b, d, hex, k = 1) => { p.push(...a, ...b, ...d); col.setHex(hex).multiplyScalar(k); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); };
  const rings = [[-9, -2.6, GRASS], [-4, 0.16, GRASS], [1.4, 0.1, GRASS], [3, -1.2, GRASS], [2.2, -4, EARTH]];
  const at = (k, i) => { const a = i % M * 5 * D, r0 = SKY.rim[i % M], n = hash(k * 7 + 1, i % M), P = (r, y) => [SKY.x + Math.cos(a) * r, SKY.y + y, SKY.z + Math.sin(a) * r]; if (k < rings.length) return P(r0 + rings[k][0], rings[k][1]);
    const u = [0.97, 0.9, 0.8, 0.66, 0.5, 0.33, 0.16][k - rings.length], r = r0 * u * (1 + 0.09 * (n - 0.5)); return P(r, -8 - 92 * (1 - u) ** 1.1 - 13 * n * u * (k % 2 ? 1 : 0.4) - 6 * Math.max(0, Math.sin(i * 0.7 + k))); };
  const K = rings.length + 7;
  for (let k = 0; k < K - 1; k++) for (let i = 0; i < M; i++) {
    const a = at(k, i), b = at(k, i + 1), d = at(k + 1, i), e = at(k + 1, i + 1), hex = k < 4 ? rings[k][2] : ROCK[(hash(k, i) * 4) | 0], s = k < 4 ? 1 : 0.8 + 0.3 * hash(i, k);
    tri(a, e, b, hex, s); tri(a, d, e, hex, s * 0.96);
  }
  for (let i = 0; i < M; i++) { tri(at(K - 1, i), [SKY.x + 6, SKY.y - 116, SKY.z - 4], at(K - 1, i + 1), ROCK[1]); tri(at(0, i), at(0, i + 1), [SKY.x, SKY.y - 7, SKY.z], GRASS); }
  for (const [a, r, y, s] of [[22, 232, -26, 9], [38, 258, 6, 6], [118, 226, -40, 11], [146, 262, 14, 7], [205, 240, -18, 8], [232, 268, 22, 5], [305, 246, -34, 12], [338, 262, 10, 6]]) {   // the loose ones: turf on top, a point below
    const x = SKY.x + Math.cos(a * D) * r, z = SKY.z + Math.sin(a * D) * r, n = 9, q = (k, i) => { const t = (i % n) / n * 6.283, h = 0.75 + 0.5 * hash(i % n + a, k); return k ? [x + Math.cos(t) * s * 0.7 * h, SKY.y + y - s * 0.8 * h, z + Math.sin(t) * s * 0.7 * h] : [x + Math.cos(t) * s * h, SKY.y + y, z + Math.sin(t) * s * h]; };
    for (let i = 0; i < n; i++) { tri(q(0, i), [x, SKY.y + y + s * 0.18, z], q(0, i + 1), GRASS, 0.9 + 0.2 * hash(i, a)); tri(q(0, i), q(1, i + 1), q(1, i), ROCK[i % 4]); tri(q(0, i), q(0, i + 1), q(1, i + 1), ROCK[(i + 1) % 4]); tri(q(1, i), q(1, i + 1), [x, SKY.y + y - s * 2.1, z], ROCK[(i + 2) % 4]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a2c30 }));
}
function brass() {                                                                      // the valve, a tire's own, as tall as a church, on a round of steps
  const K = new Kit(12);
  K.lathe([[7.2, -1], [7.2, 0.25], [6.4, 0.25], [6.4, 0.55], [5.6, 0.55], [5.6, 0.85], [0, 0.85]], 24, 0xbdb5a4);
  K.lathe([[4.4, 0.85], [4.4, 3.4], [3.9, 3.9], [2.9, 3.9]], 6, DARK);                                      // the nut
  for (let i = 0; i < 26; i++) K.lathe([[2.5, 0], [2.85, 0.35], [2.5, 0.7]], 20, i % 2 ? BRASS : PALE, 0, 3.9 + i * 0.7, 0);   // its thread
  K.lathe([[2.5, 22.1], [2.7, 22.5], [2.7, 23.3], [1.5, 24], [1.5, 28.4], [1.1, 28.8], [1.1, 30]], 20, PALE);
  K.lathe([[1.1, 30], [2, 30.2], [2.1, 32.6], [1.6, 33.2], [0.7, 33.4], [0.7, 34], [0, 34]], 14, BRASS);    // the little nut that lets the air by
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; K.rod([Math.sin(a) * 2.06, 30.4, Math.cos(a) * 2.06], [Math.sin(a) * 2.14, 32.5, Math.cos(a) * 2.14], 0.1, DARK); }
  const m = K.finish(); m.position.set(VALVE.x, SKY.y, VALVE.z); return m;
}
function gate(g) {                                                                      // a rim on its edge, hollow as a real one, with its joint, its holes and a board under it
  const K = new Kit(5), N = 64, ring = [[RIM + 0.4, -1.5], [RIM + 2.4, -1.9], [RIM + 3.4, -1], [RIM + 3.4, 1], [RIM + 2.4, 1.9], [RIM + 0.4, 1.5]];
  const P = ([r, z], i) => { const a = i / N * 6.283185; return [Math.sin(a) * r, Math.cos(a) * r, z]; };
  for (let i = 0; i < N; i++) ring.forEach((q, j) => { const w = ring[(j + 1) % 6]; K.face([P(q, i), P(w, i), P(w, i + 1), P(q, i + 1)], j === 5 ? DARK : j === 0 || j === 4 ? PALE : BRASS); });
  for (let i = 0; i < 32; i++) { const a = (i + 0.5) / 32 * 6.283; K.in(Math.sin(a) * (RIM + 0.36), Math.cos(a) * (RIM + 0.36), 0, 0, () => K.rod([0, 0, 0], [-Math.sin(a) * 1.1, -Math.cos(a) * 1.1, 0], 0.22, STEEL, 6)); }
  for (const s of [0, Math.PI]) K.in(0, -RIM - 7, 0, s, () => { K.in(0, 0, 0.32, 0, () => K.sign(g.n.toUpperCase(), 13, 3.6, { bg: 0x24435a })); });
  K.box(-6.8, -RIM - 9.1, -0.28, 6.8, -RIM - 4.9, 0.28, DARK); for (const x of [-5, 5]) K.rod([x, -RIM - 5, 0], [x * 0.9, -Math.sqrt((RIM + 3) ** 2 - x * x), 0], 0.16, STEEL);
  for (const x of [-1, 1]) K.lamp([1, 0.8, 0.45], () => K.ball(0.9, x * (RIM + 4.4), 0, 0, 0xffe2a0));
  const m = K.finish(); m.position.set(g.x, GATE_Y, g.z); m.rotation.y = Math.PI / 2 - g.a * D; return m;
}

export function buildSkytown({ water }) {
  if (!SKY) return null;
  const group = new THREE.Group(), far = m => { m.userData.far = true; m.matrixAutoUpdate = false; m.updateMatrix(); group.add(m); return m; };
  far(hanging()); far(brass()); GATES.forEach(g => far(gate(g)));
  // The sea goes on beneath it, where the map has a hole the shape of the town.
  const hole = new THREE.Shape(SKY.rim.map((r, i) => new THREE.Vector2(SKY.x + Math.cos(i * 5 * D) * (r + 9), SKY.z + Math.sin(i * 5 * D) * (r + 9)))), sheet = new THREE.ShapeGeometry(hole).rotateX(Math.PI / 2);
  const under = far(new THREE.Mesh(sheet, water)); under.position.y = SKY.sea - 0.14; under.updateMatrix();
  const bed = far(new THREE.Mesh(sheet, new THREE.MeshLambertMaterial({ color: 0x2f4d57, side: THREE.DoubleSide }))); bed.position.y = SKY.sea - 9; bed.updateMatrix();

  // The storm: puffs in a ring that goes round, heaped three deep, dark below and white above. A gate's way through is kept by whatever comes to it lifting aside; shut, its own puffs swell to fill it.
  const RING = 400, FILL = 9, puff = (() => {                                             // one heap: a big round with four smaller ones up and down its sides, flat underneath
    const p = []; for (const [x, y, z, r, d] of [[0, 0, 0, 1, 1], [0.85, -0.12, 0.2, 0.62, 0], [-0.8, -0.05, -0.25, 0.7, 0], [0.1, 0.5, 0.6, 0.6, 0], [-0.25, 0.42, -0.7, 0.62, 0]]) { const g = new THREE.IcosahedronGeometry(r, d).attributes.position; for (let i = 0; i < g.count; i++) p.push(g.getX(i) + x, Math.max(-0.62, g.getY(i) + y), g.getZ(i) + z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })(), n = RING + FILL * 4, mat = new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0xbfd4ff, emissiveIntensity: 0.08 });
  { const pos = puff.attributes.position, c = []; for (let i = 0; i < pos.count; i++) { const f = i - i % 3, y = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3, k = 0.7 + 0.3 * Math.min(1, Math.max(0, y * 0.7 + 0.55)); c.push(k * 0.97, k * 0.985, Math.min(1, k * 1.03)); } puff.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mat.vertexColors = true; }
  const cloud = new THREE.InstancedMesh(puff, mat, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), tint = new THREE.Color();
  cloud.frustumCulled = false; cloud.userData.far = true; cloud.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(cloud);
  const own = Array.from({ length: RING }, (_, i) => { const up = hash(i, 3), y = STORM.low + 22 + (STORM.high - STORM.low - 44) * up ** 1.15; return { a: (i + hash(i, 1)) / RING * 6.283185 * 3, r: STORM.r + (hash(i, 2) - 0.5) * STORM.wide * (0.62 + 0.3 * Math.sin(up * 3)), y, big: 20 + 16 * hash(i, 4) * (1.15 - up * 0.5), sp: 0.85 + 0.3 * hash(i, 5), dark: up }; });
  own.forEach((o, i) => cloud.setColorAt(i, tint.setHSL(0.6, 0.16, 0.78 + 0.22 * o.dark))); for (let i = RING; i < n; i++) cloud.setColorAt(i, tint.setHSL(0.6, 0.14, 0.82));
  let flash = 0, next = 6, then = -1;
  return { group, frame(t, near) {
    const dt = then < 0 ? 0 : Math.min(0.1, Math.max(0, t - then)); then = t; stepGates(dt);
    if (!near) return;
    for (let i = 0; i < RING; i++) {
      const o = own[i], a = o.a + t * 0.011 * o.sp; let r = o.r, y = o.y + 3 * Math.sin(t * 0.3 + i), k = o.big;
      for (const g of GATES) { let d = Math.atan2(Math.sin(a - g.a * D), Math.cos(a - g.a * D)) * o.r; const h = y - GATE_Y, off = Math.hypot(d, h), want = RIM + 5 + k; if (off < want + 12) { const w = Math.min(1, (want + 12 - off) / 24); k *= 1 - 0.55 * w; const need = RIM + 5 + k - off; if (need > 0) y += (h < 0 ? -1 : 1) * need * 1.1; } }
      v.set(SKY.x + Math.cos(a) * r, y, SKY.z + Math.sin(a) * r); E.set(0, a * 3 + i, 0); cloud.setMatrixAt(i, M.compose(v, q.setFromEuler(E), s.set(k, k * 0.8, k)));
    }
    GATES.forEach((g, j) => { for (let i = 0; i < FILL; i++) { const w = i ? (i - 1) / 8 * 6.283 : 0, d = i ? 13 : 0, shut = 1 - g.open, k = Math.max(0.001, shut * 13), c = Math.cos(g.a * D), sn = Math.sin(g.a * D), u = Math.cos(w + t * 0.05) * d * (1 + g.open * 1.6), up = Math.sin(w + t * 0.05) * d * (1 + g.open * 1.6);
      v.set(g.x - sn * u, GATE_Y + up, g.z + c * u); cloud.setMatrixAt(RING + j * FILL + i, M.compose(v, q.identity(), s.set(k, k * 0.85, k))); } });
    cloud.instanceMatrix.needsUpdate = true;
    if (t > next) { flash = 1; next = t + 9 + 14 * hash(Math.floor(t), 1); } flash = Math.max(0, flash - dt * 1.6); mat.emissiveIntensity = 0.08 + 0.3 * flash * flash;   // sheet lightning, soft, seldom
  } };
}
