// The Wrenchberg Metro, drawn, and a ride on it (metro.js lays it out). Above ground: a way down at each station, shuttered and
// dark till its line is mended, and the Lake Line's bridge with a train going over it now and then. Below: each line is a tube of its
// own, seen from inside and lit by its own lamps (nothing down there needs the sun), made the first time you ride it: tiled halls,
// a mosaic, a cavern of crystals, a stretch hung with lanterns, a glass one under the lake with fish going by.
//
// You ride in the car, looking out of its front window, the bike stood beside you, free to look round. Hold ✕ / Space to hurry,
// ◯ / Q to be there. main.js's `metroFrame` while riding.
import * as THREE from '../vendor/three.module.js';
import { METRO, ENTRANCE, HALL, SPEED, along, legs, open } from './metro.js';
import { works } from './machines.js';
import { bakeFlat } from './partMesh.js';
import { person } from './peopleMesh.js';
import { makeSipArm } from './handheld.js';
import * as world from './world.js';

const C = new THREE.Color(), D = new THREE.Color();
const lit = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
const IRON = 0x2f4a44, CREAM = 0xf1e7cf, STONE = 0x9b9488;
// What is seen from below is on a layer of its own too: deep in a tunnel only that is drawn, so no hillside shows through a wall and
// a ride costs less than riding above. The lights are on it as well.
const BELOW = 5, under = g => g.traverse(o => o.layers.enable(BELOW));
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const lambert = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
function box(g, w, h, d, color, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(color)); m.position.set(x, y, z); g.add(m); return m; }

// A name painted on a board, lit from behind.
function board(text, colour, w, h) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 512; c.height = Math.round(512 * h / w);
  g.fillStyle = `#${colour.toString(16).padStart(6, '0')}`; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#fbf3df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.round(c.height * 0.56)}px Georgia, serif`;
  g.fillText(text, 256, c.height / 2 + 2, 480);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })), back = new THREE.Mesh(face.geometry, face.material);
  back.rotation.y = Math.PI; face.add(back);                           // reads the right way round from behind too
  return face;
}

// ---- Below ground: flat-coloured four-cornered faces into one mesh.
class Faces {
  pos = []; col = [];
  quad(a, b, c, d, color, k = 1) {
    C.set(color).multiplyScalar(k);
    for (const p of [a, b, c, a, c, d]) { this.pos.push(p[0], p[1], p[2]); this.col.push(C.r, C.g, C.b); }
  }
  // A box in a line's own frame: u across, v up, `s` along it.
  box(l, u, v, s, w, h, d, color, k = 1) {
    const p = (a, b, c) => at(l, s + c * d / 2, u + a * w / 2, v + b * h / 2);
    const [A, B, E, F, G, H, I, J] = [p(-1, -1, -1), p(1, -1, -1), p(1, 1, -1), p(-1, 1, -1), p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)];
    this.quad(F, E, I, J, color, k); this.quad(A, B, H, G, color, k * 0.5);
    this.quad(A, G, J, F, color, k * 0.8); this.quad(B, H, I, E, color, k * 0.8); this.quad(A, B, E, F, color, k * 0.7); this.quad(G, H, I, J, color, k * 0.7);
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    const m = new THREE.Mesh(g, lit); m.matrixAutoUpdate = false; return m;
  }
}
// A place in a line's own frame: s metres out, u across (to the right, going out), v over the rails.
function at(l, s, u, v) { const p = along(l, s), h = p.heading; return [p.x + Math.cos(h) * u, p.y + v, p.z - Math.sin(h) * u]; }

// The shape of the walls by kind: [across, up] from the floor on the left, over the roof, to the floor on the right.
const RING = {
  tunnel: [[-2.5, -0.3], [-2.7, 0.9], [-2.7, 1.9], [-2.3, 3.2], [-1.2, 4.1], [1.2, 4.1], [2.3, 3.2], [2.7, 1.9], [2.7, 0.9], [2.5, -0.3]],
  hall: [[-2.4, -0.3], [-2.5, 1.2], [-2.5, 2.9], [-1.9, 4.6], [0.4, 5.8], [3, 5.8], [5.4, 4.6], [6.1, 2.9], [6.1, 1.2], [6.1, -0.3]],
  cavern: [[-12, -2.6], [-14, 1.5], [-13, 6], [-9, 11], [-3, 14], [4, 13], [10, 10.5], [14, 6], [15, 1], [12, -2.6]],
  glass: [[-13, -2.2], [-16, 2], [-15, 6], [-10, 10], [-3, 12], [3, 12], [10, 10], [15, 6], [16, 2], [13, -2.2]],
};
RING.mural = RING.lanterns = RING.mouth = RING.tunnel;
const MURAL = [0x2f6f8f, 0x3f8fa8, 0xe8b64a, 0xd9604c, 0xf1e7cf, 0x35543a];
const LANTERN = [0xffb347, 0xff7a59, 0xffd98a, 0xf06a7a, 0x9ad0c0];

function buildLine(l) {
  const f = new Faces(), g = new THREE.Group(), DS = 2, n = Math.floor(l.len / DS), [near, far] = [METRO.stations.find(s => s.id === 'central'), METRO.stations.find(s => s.id === l.to)];
  const life = { fish: null, spin: [] };
  const kindAt = s => along(l, s).kind;
  const ring = (kind, s, k) => RING[kind].map(([u, v], j) => {
    if (kind === 'cavern' && j > 0 && j < 9) { const r = 0.85 + 0.4 * hash(k, j); return at(l, s, u * r, v * r); }
    return at(l, s, u, v);
  });
  const lamp = (s, every) => { const q = Math.abs(((s % every) + every) % every - every / 2) / (every / 2); return 0.34 + 0.66 * q ** 2.2; };   // bright by a lamp, dim between two
  for (let k = 0; k < n; k++) {
    const s0 = k * l.len / n, s1 = (k + 1) * l.len / n, m = (s0 + s1) / 2, k0 = kindAt(Math.max(0, s0 - 0.1)), k1 = kindAt(m);
    if (k1 === 'open') continue;
    const a = ring(k0 === 'open' ? k1 : k0, s0, k), b = ring(kindAt(Math.min(l.len, s1 - 0.1)), s1, k + 1);
    const st = m < HALL + 2 ? near : far, glow = k1 === 'hall' ? 0.8 + 0.2 * lamp(m, 8) : k1 === 'lanterns' ? 0.75 : lamp(m, 14);
    for (let j = 0; j < 9; j++) {
      let c = 0x8b8172, q = glow * (j > 2 && j < 6 ? 0.72 : 1);
      if (k1 === 'hall') c = j === 2 || j === 6 ? st.trim : j < 2 || j > 6 ? st.tile : 0xe9dfc9;
      else if (k1 === 'mural') c = j === 1 || j === 7 ? MURAL[Math.floor(3 + 2.9 * Math.sin(m * 0.05 + j) * Math.cos(m * 0.021))] : j === 0 || j === 8 ? MURAL[(k >> 1) % 2] : j === 2 || j === 6 ? (hash(k, j) > 0.7 ? 0xe8b64a : 0x9cc4cf) : 0x6f8f98;
      else if (k1 === 'cavern') { c = [0x4a4a63, 0x55506e, 0x3d4560][Math.floor(hash(k, j) * 3)]; q = 0.45 + 0.35 * hash(j, k); }
      else if (k1 === 'glass') { c = [0x1a5a74, 0x1f6d86, 0x2b86a0, 0x49a9bb, 0x7ccfd2, 0x49a9bb, 0x2b86a0, 0x1f6d86, 0x1a5a74][j]; q = 0.8 + 0.2 * hash(k, j); }
      else if (k1 === 'lanterns') { c = 0x6d4f45; q = 0.55 + 0.35 * lamp(m, 8); }
      else if (j === 1 || j === 7) c = 0x9a8f7e;
      if (k1 === 'tunnel' && k % 4 === 0) q *= 0.8;                                  // the joints between its rings
      f.quad(a[j], b[j], b[j + 1], a[j + 1], c, q);
    }
    const wide = k1 === 'cavern' || k1 === 'glass';
    f.quad(a[0], b[0], b[9], a[9], k1 === 'glass' ? 0x9a8f6a : wide ? 0x1d3b52 : 0x4e463e, wide ? 0.8 : glow * 0.7);
    if (wide) f.box(l, 0, -0.75, m, 4.4, 0.7, s1 - s0 + 0.05, 0x77706a, 0.75);        // the causeway through a big place
    for (const u of [-0.72, 0.72]) f.box(l, u, -0.05, m, 0.09, 0.14, s1 - s0 + 0.05, 0xb9bec4, glow);
    f.box(l, 0, -0.2, m, 2.3, 0.1, 0.5, 0x2f2a26, glow);
    if (k1 === 'hall') { f.box(l, 3.95, 0.35, m, 4.3, 1.3, s1 - s0 + 0.02, 0xb3aa9a, glow); f.box(l, 1.95, 1.01, m, 0.24, 0.03, s1 - s0 + 0.02, 0xe8c547); }
    if (k1 === 'glass') {                                                             // the tube itself: ribs, and a rail along each side
      if (k % 2 === 0) for (let j = 0; j < 9; j++) { const A = at(l, m, ...RING.tunnel[j]), B = at(l, m, ...RING.tunnel[j + 1]), A2 = at(l, m + 0.22, ...RING.tunnel[j]), B2 = at(l, m + 0.22, ...RING.tunnel[j + 1]); f.quad(A, B, B2, A2, 0xe9f1ef, 0.9); }
      for (const [u, v] of [RING.tunnel[2], RING.tunnel[7], RING.tunnel[4], RING.tunnel[5]]) f.box(l, u, v, m, 0.1, 0.1, s1 - s0 + 0.05, 0xcfdcd8);
      for (let q = 0; q < 2; q++) { const u = (hash(k, q) > 0.5 ? 1 : -1) * (4 + 7 * hash(q, k)), tall = 1 + 3 * hash(k, q + 5); f.box(l, u, -2.2 + tall / 2, m + hash(k, q + 9), 0.22, tall, 0.22, [0x2f7a4e, 0x4c9a54, 0x7a8f3a][k % 3]); }
      if (k % 5 === 0) f.box(l, (k % 10 ? 1 : -1) * (5 + 5 * hash(k)), -1.9, m, 2, 1.1, 1.6, 0x6f7f7a);
    }
    if (k1 === 'cavern') {
      if (k % 2 === 0) { const u = (k % 4 ? 1 : -1) * (4 + 6 * hash(k)), tall = 1 + 3.5 * hash(k, 3), c = [0x7ff0e0, 0xb79cff, 0x8fd0ff][(k >> 1) % 3];   // crystals, lit from within
        for (let q = 0; q < 3; q++) { const w = 0.5, uu = u + (q - 1) * 0.8, ss = m + (q - 1) * 0.5, T = at(l, ss + (q - 1) * 0.5, uu * 1.05, -2.4 + tall * (1 - q * 0.25)), F = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([p, r]) => at(l, ss + r, uu + p, -2.6)); for (let e = 0; e < 4; e++) f.quad(F[e], F[(e + 1) % 4], T, T, c, 0.7 + 0.1 * e); } }
      if (k % 3 === 0) { const u = -8 + 16 * hash(k, 8), F = [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]].map(([p, r]) => at(l, m + r, u + p, 11)), T = at(l, m, u, 11 - 2.5 - 2 * hash(k, 2)); for (let e = 0; e < 4; e++) f.quad(F[e], F[(e + 1) % 4], T, T, 0x5b5675, 0.7 + 0.08 * e); }
    }
    if (k1 === 'lanterns') for (const [u, o] of [[-1.5, 0], [1.4, 1]]) if ((k + o) % 2 === 0) {
      const c = LANTERN[Math.floor(hash(k, o) * 5)], v = 3.25 - 0.4 * hash(k, o + 2);
      f.box(l, u, v, m, 0.42, 0.46, 0.42, c, 1.15); f.box(l, u, v, m, 0.52, 0.2, 0.52, c); f.box(l, u, v + 0.45, m, 0.03, 0.5, 0.03, 0x3a2c26);
    }
    if ((k1 === 'tunnel' || k1 === 'mural') && k % 7 === 0) for (const u of [-2.45, 2.45]) f.box(l, u, 2.75, s0, 0.16, 0.22, 0.7, 0xffe6b0, 1.1);
  }
  // The stations at its two ends: a wall across the line, benches, lamps down the middle, the name three times along the wall and a few
  // people waiting.
  for (const [st, from, to] of [[near, 0, HALL], [far, l.len - HALL, l.len]]) {
    if (!st) continue;
    const e = from ? l.len : 0, P = RING.hall.map(([u, v]) => at(l, e, u, v)), mid = at(l, e, 1.8, 2);
    for (let j = 0; j < 10; j++) f.quad(P[j], P[(j + 1) % 10], mid, mid, st.tile, 0.72);
    for (let s = from + 5; s < to; s += 6) { f.box(l, 3.2, 5.45, s, 0.9, 0.12, 2.6, 0xfff1cf, 1.2); f.box(l, 3.2, 5.7, s, 0.05, 0.4, 0.05, IRON); }
    for (const s of [from + 9, from + 21]) { f.box(l, 5.5, 1.45, s, 0.6, 0.1, 2.4, 0x8a5a34); f.box(l, 5.5, 1.2, s, 0.4, 0.4, 0.12, IRON); }
    for (const s of [from + 6, from + 15, from + 27]) {
      const b = board(st.name, st.trim, 5, 0.75), [x, y, z] = at(l, s, 6.02, 3.45);
      b.position.set(x, y, z); b.rotation.y = along(l, s).heading - Math.PI / 2; g.add(b);
    }
    for (let q = 0; q < 3; q++) {
      const s = from + 7 + q * 9 + 3 * hash(q, l.i), man = person([[0x9a4436, 0x3f6f74, 0xc99a3a, 0x4b5a86, 0x6f7f4a][(q * 2 + l.i + (from ? 1 : 0)) % 5], 0x3a3f4a, [0xd9a37c, 0x8a5a3c, 0xf0c8a4][(q + l.i) % 3], 0x3a2a20, q % 2 ? 0x8c3b2e : 0x35543a]), [x, y, z] = at(l, s, 3.6 + 1.2 * hash(l.i, q + 4), 1);
      man.position.set(x, y, z); man.rotation.y = along(l, s).heading - Math.PI / 2 + 0.6 * (hash(q, 7) - 0.5); g.add(man);
    }
  }
  g.add(f.mesh());
  // Fish round the glass, going their own ways.
  const wet = l.pts.filter(p => p.kind === 'glass');
  if (wet.length) {
    const N = 46, geo = new THREE.BufferGeometry(), v = [[0, 0, 0.5], [0.09, 0, 0.1], [0, 0.17, 0.05], [-0.09, 0, 0.1], [0, -0.15, 0.05], [0, 0, -0.35], [0, 0.18, -0.6], [0, -0.18, -0.6]], F = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4, 5, 6, 7];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap(i => v[i]), 3));
    const fish = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), N), o = new THREE.Object3D(), [a, b] = [wet[0].s, wet.at(-1).s];
    for (let i = 0; i < N; i++) fish.setColorAt(i, D.set([0xffb35a, 0xd7e6e0, 0x8fd06a, 0xf2705a, 0xe8dc8a][i % 5]));
    fish.frustumCulled = false; g.add(fish);
    life.fish = t => {
      for (let i = 0; i < N; i++) {
        const way = i % 2 ? 1 : -1, v0 = 1 + 1.6 * hash(i, 1), s = a + ((((way * v0 * t + hash(i, 2) * (b - a)) % (b - a)) + (b - a)) % (b - a)), side = i % 3 ? 1 : -1, u = side * (3.8 + 6 * hash(i, 3)) + 0.5 * Math.sin(t * 0.7 + i), up = -0.5 + 6.5 * hash(i, 4) + 0.3 * Math.sin(t * 0.9 + i * 2);
        o.position.set(...at(l, s, u, up)); o.rotation.set(0, along(l, s).heading + (way > 0 ? 0 : Math.PI) + 0.18 * Math.sin(t * 7 * v0 + i), 0); o.scale.setScalar(0.8 + 1.7 * hash(i, 6) ** 2); o.updateMatrix(); fish.setMatrixAt(i, o.matrix);
      }
      fish.instanceMatrix.needsUpdate = true;
    };
  }
  under(g);
  g.userData.life = life;
  return g;
}

// The car you ride in: its floor, benches, poles and windows, everything flat lit, the nose along +z, the floor 1.05 over the rails.
const CAR = { len: 13, w: 2.8, floor: 1.05 };
function buildCar() {
  const g = new THREE.Group(), pos = [], col = [];
  const part = (w, h, d, color, x, y, z, k = 1) => {
    const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(), P = b.attributes.position, N = b.attributes.normal; C.set(color).multiplyScalar(k);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i) + x, P.getY(i) + y, P.getZ(i) + z); const s = N.getY(i) > 0.5 ? 1 : N.getY(i) < -0.5 ? 0.86 : N.getX(i) ? 0.9 : 0.8; col.push(C.r * s, C.g * s, C.b * s); }
    b.dispose();
  };
  const { len: L, w: W, floor: Y } = CAR, X = W / 2;
  part(W, 0.12, L, 0x7a5a45, 0, Y - 0.06, 0); part(W, 0.1, L, 0xf1e7cf, 0, Y + 2.35, 0);
  part(0.5, 0.05, L - 1, 0xfff4d8, 0, Y + 2.28, 0, 1.15);
  for (const sx of [-1, 1]) {
    part(0.08, 0.85, L, 0x2f6b62, sx * X, Y + 0.42, 0); part(0.08, 0.2, L, 0xe9dcc0, sx * X, Y + 2.24, 0);        // under the windows and over them
    for (let z = -L / 2; z <= L / 2 + 0.01; z += L / 6) part(0.1, 1.35, 0.1, 0xe9dcc0, sx * X, Y + 1.5, z);
    for (const z of [-4.2, 0.2]) if (sx < 0 || z < 0) { part(0.55, 0.12, 3.2, 0xb8452e, sx * (X - 0.32), Y + 0.46, z); part(0.12, 0.5, 3.2, 0xb8452e, sx * (X - 0.08), Y + 0.75, z); part(0.45, 0.4, 3, 0x4a3a30, sx * (X - 0.3), Y + 0.2, z); }
    for (const z of [-2, 2]) part(0.05, 2.3, 0.05, 0xd9b45a, sx * 0.75, Y + 1.15, z);
  }
  for (const sz of [-1, 1]) { part(W, 0.8, 0.1, 0x2f6b62, 0, Y + 0.4, sz * L / 2); part(W, 0.16, 0.1, 0xe9dcc0, 0, Y + 2.26, sz * L / 2); for (const x of [-X + 0.05, X - 0.05]) part(0.1, 1.45, 0.12, 0xe9dcc0, x, Y + 1.5, sz * L / 2); }
  part(0.7, 0.3, 0.4, 0x3a3f42, -0.85, Y + 0.92, L / 2 - 0.3); part(0.08, 0.2, 0.08, 0xd9604c, -0.85, Y + 1.15, L / 2 - 0.35);     // the driver's desk: nobody at it
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.add(new THREE.Mesh(geo, lit));
  for (const [shirt, x, z, turn] of [[[0xc99a3a, 0x3a3f4a, 0xd9a37c, 0x3a2a20, 0x35543a], -0.7, -2.7, 1.2], [[0x4b5a86, 0x5a4a3a, 0x8a5a3c, 0x1c1a18, 0x8c3b2e], 0.75, -5, -1]]) { const p = person(shirt); p.position.set(x, Y, z); p.rotation.y = turn; g.add(p); }
  under(g);
  return g;
}
// The same train from outside, for the bridge: two cars.
function buildTrain() {
  const g = new THREE.Group();
  for (const z of [-6.7, 6.7]) { box(g, 2.8, 1.1, 13, 0x25406b, 0, 1.15, z); box(g, 2.8, 1.35, 13, CREAM, 0, 2.35, z); box(g, 2.9, 0.2, 13.1, 0x4b4f54, 0, 3.12, z); for (const x of [-1.41, 1.41]) box(g, 0.04, 0.8, 11.4, 0x1d2730, x, 2.35, z); for (const e of [-4, 4]) box(g, 2, 0.5, 2.4, 0x222222, 0, 0.35, z + e); }
  return bakeFlat(g);
}

// ---- Above ground.
function buildWayDown(s) {
  const g = new THREE.Group(), { w, d } = ENTRANCE, H = 2.9;
  box(g, w, 0.5, d, STONE, 0, -0.1, 0);
  for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) { box(g, 0.24, 1.1, d - 0.2, s.trim, x, 0.65, 0); for (const z of [-d / 2 + 0.2, 0, d / 2 - 0.2]) box(g, 0.18, H - 0.2, 0.18, IRON, x, H / 2, z); }
  box(g, w - 0.4, H - 0.3, 0.12, 0x39423f, 0, H / 2, -d / 2 + 0.2);
  for (const [x, turn] of [[-w / 4, 0.32], [w / 4, -0.32]]) box(g, w / 2 + 0.45, 0.14, d + 0.5, 0x4f7f72, x, H + 0.22, 0).rotation.z = turn;
  box(g, 0.2, 0.2, d + 0.5, IRON, 0, H + 0.52, 0);
  for (let k = 0; k < 6; k++) box(g, w - 0.55, 0.06, 0.5, 0x6e675d, 0, 0.42 - k * 0.055, d / 2 - 0.6 - k * 0.55).material.color.multiplyScalar(1 - k * 0.15);      // the stairs, going down into the dark
  const post = [w / 2 + 0.55, d / 2 - 0.3];
  box(g, 0.14, 3.4, 0.14, IRON, post[0], 1.7, post[1]);
  bakeFlat(g);
  const sign = board(s.name, s.trim, 3.1, 0.46); sign.position.set(0, H - 0.16, d / 2 + 0.02); g.add(sign);
  const glow = new THREE.MeshLambertMaterial({ color: 0xf6e3b4, emissive: 0xffb55a, emissiveIntensity: 0 }), globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), glow); globe.position.set(post[0], 3.6, post[1]); g.add(globe);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, 1.7), new THREE.MeshBasicMaterial({ color: 0xffd48a })); back.position.set(0, 1.5, -d / 2 + 0.28); g.add(back);
  // The shutter that is down until its line runs, with its notice.
  const shut = new THREE.Group();
  for (let k = 0; k < 9; k++) box(shut, w - 0.5, 0.25, 0.08, k % 2 ? 0x77807d : 0x68716e, 0, 0.35 + k * 0.27, d / 2 - 0.12);
  bakeFlat(shut);
  const note = board('Closed for repairs', 0x8c3b2e, 1.7, 0.34); note.position.set(0, 1.5, d / 2 - 0.05); shut.add(note); g.add(shut);
  g.position.set(s.x, Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => world.height(s.x + a * w / 2, s.z + b * d / 2))) + 0.1, s.z); g.rotation.y = s.yaw;
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.material.isMeshLambertMaterial; o.receiveShadow = true; } });
  let was = null;
  g.userData.look = (runs, night) => { if (runs !== was) { shut.visible = !runs; back.visible = runs; was = runs; } glow.emissiveIntensity = runs ? 0.25 + 0.75 * night : 0; };
  return g;
}
function buildBridge(l) {
  const g = new THREE.Group(), one = (w, h, d, color, s, u, v) => { const p = along(l, s), m = box(g, w, h, d, color, ...at(l, s, u, v)); m.rotation.set(-p.pitch, p.heading, 0, 'YXZ'); return m; };
  const out = l.pts.filter(p => p.kind === 'open'), step = l.len / (l.pts.length - 1);
  if (!out.length) return null;
  for (const p of out) {
    one(4.6, 0.7, step + 0.1, 0x8a8378, p.s, 0, -0.6); one(2.5, 0.1, step + 0.1, 0x4e463e, p.s, 0, -0.2);
    for (const u of [-0.72, 0.72]) one(0.09, 0.14, step + 0.1, 0xa8adb2, p.s, u, -0.05);
    for (const u of [-2.2, 2.2]) { one(0.1, 0.1, step + 0.1, 0xb8452e, p.s, u, 0.75); one(0.12, 1, 0.12, 0xb8452e, p.s, u, 0.2); }
  }
  for (const p of METRO.piers) { const tall = p.y - 1.2 - (p.ground - 1.5); for (const [w, h, d, y] of [[2.2, tall, 1.4, p.ground - 1.5 + tall / 2], [3.8, 0.5, 1.8, p.y - 1.2]]) box(g, w, h, d, STONE, p.x, y, p.z).rotation.y = p.heading; }
  // The two mouths: a stone gallery out of the hillside, black inside.
  for (const [s, way] of [[out[0].s, -1], [out.at(-1).s, 1]]) {
    const run = l.pts.filter(p => p.kind === 'mouth' && Math.abs(p.s - s) < 60 && Math.sign(p.s - s) === way);
    for (const p of run) one(6.4, 5.8, step + 0.15, 0x857c6e, p.s, 0, 2.1);
    const e = s + way * step / 2;
    one(7.4, 6.6, 1, 0x9b9488, e, 0, 2.3); one(8, 0.6, 1.5, 0x6e665a, e, 0, 5.8); one(4.6, 4.3, 0.1, 0x0c0d0e, e - way * 0.53, 0, 2);
  }
  bakeFlat(g);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function createMetro({ scene, camera, bike, setRider, bikeMesh, sound, look = () => [], smoke = () => null }) {
  if (!METRO.lines.length) return { on: () => false, start() {}, frame() {}, step() {}, abandon() {}, stops: () => [] };
  const ways = METRO.stations.map(s => { const g = buildWayDown(s); g.userData.s = s; scene.add(g); return g; });
  const lake = METRO.lines.find(l => l.pts.some(p => p.kind === 'open')), bridge = lake && buildBridge(lake), train = lake && buildTrain();
  if (bridge) { scene.add(bridge); scene.add(train); train.visible = false; }
  const shows = lake?.pts.filter(p => p.kind === 'open').map(p => p.s) ?? [], [lo, hi] = [shows[0], shows.at(-1)];
  const tubes = new Map(), car = buildCar(); car.visible = false; scene.add(car);
  const shade = document.createElement('div');
  shade.className = 'metro-shade';
  shade.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;display:none;pointer-events:none;z-index:4';
  document.body.appendChild(shade);
  let r = null, yaw = 0, pitch = 0, veil = 0, veilTo = 0;
  // A sip or a drag on the way (activities.js rideSmoke keeps the count, main.js passes what it says as input.hand): your own hand,
  // coming up into the view, drawn half size and half as far so nothing in the car is in its way (as in paintgame.js).
  const view = new THREE.Group(), mine = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z), was = V(0, 0, 0);
  view.scale.setScalar(0.5); view.visible = false; mine.rotation.y = Math.PI; view.add(mine); scene.add(view);
  let arm = null, smokeAt = null;
  const nearTo = n => { if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } };
  function holdUp(hand, dt) {
    view.position.copy(camera.position); view.quaternion.copy(camera.quaternion); view.visible = true;
    arm.step(hand, dt, { shoulder: V(0.2, -0.36, 0.02), rest: V(0.23, -0.21, 0.46), pocket: V(0.3, -0.55, 0.3), mouth: V(0, -0.1, 0.26), lift: hand?.lift ?? 0, eyes: true });
    under(view); view.updateMatrixWorld(true);
    nearTo(arm.up ? 0.025 : 0.1);
    smokeAt = { tip: arm.up && arm.held.smoking && arm.held.k > 0.9 ? mine.localToWorld(arm.held.tip()) : null, mouth: mine.localToWorld(V(0, -0.1, 0.3)), dir: [Math.sin(car.rotation.y + yaw), Math.cos(car.rotation.y + yaw)] };
  }
  const isOpen = id => open(id, works);

  // Every frame, wherever you are: the ways down shut or lit, and the train over the lake: one crossing each way every 80 s.
  function step(now, night = 0) {
    for (const g of ways) if (Math.hypot(g.position.x - camera.position.x, g.position.z - camera.position.z) < 400) g.userData.look(isOpen(g.userData.s.id), night);
    if (!train) return;
    const t = now / 1000 % 80, k = t % 40 * 14, s = t < 40 ? lo + 14 + k : hi - 14 - k;
    train.visible = isOpen(lake.to) && !(r && r.legs[r.i].line === lake) && s > lo + 13 && s < hi - 13;
    if (train.visible) { const p = along(lake, s); train.position.set(p.x, p.y, p.z); train.rotation.set(-p.pitch, p.heading, 0, 'YXZ'); }
  }
  const tube = l => { if (!tubes.has(l)) { const g = buildLine(l); g.visible = false; scene.add(g); tubes.set(l, g); } return tubes.get(l); };

  // From one station to another by id; `done` once you are up the stairs at the other end.
  function start(from, to, done) {
    const g = legs(from, to);
    if (!g.length || !isOpen(from) || !isOpen(to)) return false;
    r = { legs: g, i: 0, k: 0, phase: 'wait', hurry: 0, done, to };
    veil = 1; yaw = pitch = 0;
    setRider(false); car.visible = true; shade.style.display = 'block';
    sound.bell?.(1400);
    under(bikeMesh()); scene.traverse(o => { if (o.isLight) o.layers.enable(BELOW); });
    arm = makeSipArm(mine, { s: 1, sleeve: look()[0], skin: look()[2] }); smokeAt = null;
    if (smoke()) under(smoke().mesh);
    board1();
    return true;
  }
  function board1() {
    for (const g of tubes.values()) g.visible = false;
    tube(r.legs[r.i].line).visible = true;
    const g = r.legs[r.i]; r.dir = Math.sign(g.to - g.from); r.from = g.from + r.dir * 13; r.run = Math.abs(g.to - g.from) - 24; r.d = 0; r.k = 0; r.phase = 'wait';
  }
  function finish() {
    for (const g of tubes.values()) g.visible = false;
    car.visible = false; shade.style.display = 'none'; bikeMesh().visible = true; setRider(true);
    camera.layers.set(0); nearTo(0.1); arm?.remove(); arm = smokeAt = null; view.visible = false;
    const done = r.done; r = null; done?.();
  }
  // Returns { under } while riding: how deep in the dark you are (main.js draws no farther than a tunnel shows, and no rain in it).
  function frame(dt, input, now) {
    const leg = r.legs[r.i], l = leg.line, last = r.i === r.legs.length - 1;
    yaw -= (input.lookX || 0) * dt * 2.2; pitch = Math.max(-0.9, Math.min(0.9, pitch - (input.lookY || 0) * dt * 1.5));
    r.hurry += ((input.hurry ? 1 : 0) - r.hurry) * Math.min(1, dt * 4);
    r.k += dt;
    if (input.skip && !r.skip) { r.skip = true; r.i = r.legs.length - 1; r.phase = 'end'; r.k = 0; }
    if (r.phase === 'wait') { veilTo = 0; if (r.k > 1.6) { r.phase = 'go'; r.k = 0; } }
    else if (r.phase === 'go') {
      const v = SPEED * (1 + 2 * r.hurry), into = Math.min(1, 0.06 + r.k / 3), out = Math.min(1, Math.max(0.03, (r.run - r.d) / (v * 1.7)));
      r.d = Math.min(r.run, r.d + v * Math.min(into, out) * dt);
      if (r.d >= r.run - 0.05) { r.phase = 'end'; r.k = 0; sound.bell?.(1100); }
    } else if (r.k > (r.skip ? 0.1 : 0.9)) {
      veilTo = 1;
      if (veil > 0.97) { if (last) { finish(); return null; } r.i++; board1(); sound.bell?.(1400); return { under: 1 }; }
    }
    const s = r.from + r.dir * r.d, p = along(l, s), eye = along(l, s + r.dir * 3);
    was.copy(car.position); car.position.set(p.x, p.y, p.z);
    if (r.d > 0) smoke()?.carry(car.position.x - was.x, car.position.y - was.y, car.position.z - was.z);   // the air in the car goes along with it
    car.rotation.set(-p.pitch * r.dir, p.heading + (r.dir > 0 ? 0 : Math.PI), 0, 'YXZ');
    if (r.phase === 'go') car.position.y += 0.012 * Math.sin(s * 1.9);
    car.updateMatrixWorld();
    const b = bikeMesh(); b.visible = true; b.position.set(0.98, CAR.floor, 4.9).applyMatrix4(car.matrixWorld); b.rotation.set(car.rotation.x, car.rotation.y, 0.06, 'YXZ');
    camera.position.set(-0.1, CAR.floor + 1.6, 3.3).applyMatrix4(car.matrixWorld);
    const h = car.rotation.y + yaw;
    camera.lookAt(camera.position.x + Math.sin(h) * Math.cos(pitch), camera.position.y + Math.sin(pitch) - (yaw ? 0 : 0.03), camera.position.z + Math.cos(h) * Math.cos(pitch));
    holdUp(input.hand ?? null, dt);
    // The bike goes along (unseen by the world), so the land round it is there when you come up.
    Object.assign(bike, { x: p.x, z: p.z, y: p.y, vx: 0, vz: 0, vy: 0 });
    tubes.get(l).userData.life.fish?.(now / 1000);
    // Out of a tunnel's mouth the light is blinding for a moment, and into one it is black.
    const k = [p.kind, eye.kind, along(l, s + r.dir * 8).kind];
    let c = '#000';
    if (k.includes('mouth')) { r.day = l.pts.slice(0).some(q => q.kind === 'open' && Math.sign(q.s - s) === r.dir); veil = 1; r.flash = 1; } else if (r.flash) { r.flash = Math.max(0, r.flash - dt * 1.4); if (!r.flash) r.day = false; }
    if (r.day) c = '#fff8e6';
    veil += Math.sign(veilTo - veil) * Math.min(Math.abs(veilTo - veil), dt * 1.8);
    shade.style.background = c; shade.style.opacity = veil.toFixed(2);
    const to = METRO.stations.find(q => q.id === r.to), left = Math.ceil((r.run - r.d + (last ? 0 : r.legs.at(-1).line.len)) / (SPEED * (1 + 2 * r.hurry)));
    input.cue?.(`${l.name} to ${last ? to.name : `Wrenchberg Central, then ${r.legs.at(-1).line.name} to ${to.name}`}${r.phase === 'go' ? ` · ${left} s` : ''}`);
    const day = l.pts.reduce((m, q) => q.kind === 'open' ? Math.min(m, Math.abs(q.s - s)) : m, Infinity);
    camera.layers.set(day < 160 ? 0 : BELOW);
    return { under: p.kind === 'open' ? 0 : 1, far: day < 160 ? null : 230 };
  }
  return { on: () => !!r, start, frame, step, isOpen, smokeAt: () => smokeAt, stops: id => METRO.stations.filter(s => s.id !== id && isOpen(s.id)), abandon() { if (r) { r.done = null; finish(); } } };
}
