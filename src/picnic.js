// A picnic (Finn, 2026-12-24: "NPCs should have picnics. Maybe even people playing the game"): the blanket lying as the grass lies, the basket and what
// was in it, places for four round it, and how somebody sat at one eats. Anybody can have one: people about, the players in Second Best Day Ever, and you.
//
//   const P = layPicnic({ height, x, z, face });  scene.add(P.root);  P.seats[0] is { x, y, z, face }
//   want.sit = 'cross';  const E = eater(me, want, P);  each frame, before live(me, dt, want): E.step(dt)
//   E.busy = true leaves the hands to somebody else; E.hold('grape') stops with one between the fingers, held up to look at.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
function solid(list, bake = true) {
  const g = new THREE.Group();
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of list) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (bake) bakeFlat(g); return g;
}
const wedge = (r, h, from, a) => new THREE.CylinderGeometry(r, r, h, Math.max(3, Math.round(a * 6)), 1, false, from, a);

// ---- What is in the basket. Each a list of pieces about its own foot. ----
const GRAPE = 0x6d3f78, WICKER = 0xb98a4e, DARK = 0x8f6636;
const bunch = () => Array.from({ length: 17 }, (_, i) => { const l = i / 17, a = i * 2.4, r = 0.034 * (1 - l) + 0.006; return [ball(0.0115), i % 5 ? GRAPE : 0x84528e, r * Math.sin(a), 0.016 + 0.018 * (i % 3) * (1 - l), 0.055 - 0.12 * l + r * Math.cos(a) * 0.5]; });
const FOOD = {
  basket: () => [[B(0.44, 0.2, 0.28), WICKER, 0, 0.1, 0], ...[0.045, 0.1, 0.155].map(y => [B(0.456, 0.02, 0.296), DARK, 0, y, 0]), ...[-0.15, -0.05, 0.05, 0.15].map(x => [B(0.02, 0.19, 0.3), DARK, x, 0.1, 0]), [B(0.45, 0.022, 0.29), DARK, 0, 0.205, 0],
    [B(0.21, 0.014, 0.28), WICKER, 0.13, 0.222, 0], [B(0.21, 0.014, 0.28), WICKER, -0.17, 0.3, 0, 0, 0, -1.0], [new THREE.TorusGeometry(0.17, 0.012, 6, 16, Math.PI), DARK, 0, 0.2, 0, 0, Math.PI / 2, 0], [B(0.17, 0.02, 0.22), 0xf2e6cf, -0.1, 0.212, 0, 0, 0, 0.12]],
  bread: () => [[B(0.36, 0.018, 0.17), 0x9b6b3d, 0, 0.009, 0], [ball(0.062, 2).scale(2.0, 0.85, 1), 0xc38445, -0.05, 0.058, 0], ...[-0.1, -0.05, 0].map(x => [B(0.012, 0.008, 0.07), 0xe9cb93, x - 0.01, 0.108, 0, 0, 0.5, 0]), ...[0, 1, 2].map(i => [C(0.05, 0.05, 0.014, 12).scale(1, 1, 0.9), 0xeed9ae, 0.09 + 0.03 * i, 0.028 + 0.005 * i, 0.012 * (i - 1), 0, 0, 0.25]), [B(0.15, 0.004, 0.018), 0xc9ced2, 0.06, 0.021, -0.07, 0, 0.2, 0], [B(0.09, 0.012, 0.018), 0x4a3425, 0.175, 0.024, -0.093, 0, 0.2, 0]],
  // The good cheese.
  cheese: () => [[C(0.115, 0.115, 0.014, 18), 0x6b4a30, 0, 0.007, 0], [wedge(0.085, 0.045, 0.5, 4.9), 0xf3e3ae, 0, 0.037, 0], [wedge(0.0862, 0.041, 0.5, 4.9), 0xb8322a, 0, 0.0365, 0], [wedge(0.084, 0.0455, 0.5, 4.9), 0xf6e9bd, 0, 0.0372, 0], [wedge(0.05, 0.03, 0, 0.7), 0xf6e9bd, 0.05, 0.029, 0.045, 0, 0.6, 0]],
  grapes: () => [[C(0.1, 0.055, 0.045, 16), 0xf4f0e6, 0, 0.0225, 0], [C(0.092, 0.092, 0.004, 16), 0x5d7fa3, 0, 0.0445, 0], ...bunch().map(([g, c, x, y, z]) => [g, c, x, y + 0.036, z]), [C(0.003, 0.004, 0.06, 5), 0x6f7d3a, 0, 0.085, 0.045, 0.7, 0, 0.2]],
  jug: () => [[C(0.045, 0.058, 0.17, 14), 0xf0d47a, 0, 0.09, 0], [C(0.052, 0.045, 0.03, 14), 0xf7f3e8, 0, 0.187, 0], [C(0.06, 0.06, 0.012, 14), 0xf7f3e8, 0, 0.008, 0], [new THREE.TorusGeometry(0.05, 0.009, 6, 12, Math.PI), 0xf7f3e8, 0.052, 0.11, 0, 0, 0, -Math.PI / 2], ...[0, 1].map(i => [C(0.027, 0.027, 0.006, 12), 0xf2c23c, 0.01 - 0.03 * i, 0.176 + 0.004 * i, 0.012 * i, 0.3, 0, 0.2])],
  cup: () => [[C(0.034, 0.026, 0.075, 12), 0x7fb0a8, 0, 0.0375, 0], [C(0.03, 0.03, 0.004, 12), 0xf0d47a, 0, 0.0735, 0]],
  plate: () => [[C(0.095, 0.06, 0.012, 18), 0xf7f3e8, 0, 0.006, 0], [C(0.066, 0.066, 0.004, 18), 0x9fbccb, 0, 0.0115, 0], [ball(0.018), 0xd9473a, 0.03, 0.022, 0.02], [ball(0.016), 0xd9473a, 0.045, 0.02, -0.014], [B(0.05, 0.02, 0.04), 0xeed9ae, -0.03, 0.022, 0, 0, 0.6, 0]],
  pie: () => [[C(0.12, 0.1, 0.03, 18), 0xaeb4ba, 0, 0.015, 0], [wedge(0.115, 0.022, 0.9, 5.4), 0xd99a4e, 0, 0.038, 0], ...[-0.06, 0, 0.06].flatMap(x => [[B(0.016, 0.008, 0.19), 0xefc27a, x, 0.051, -0.012], [B(0.16, 0.008, 0.016), 0xefc27a, -0.02, 0.053, x - 0.02]]), [wedge(0.112, 0.016, 0.9, 5.4), 0x6b2438, 0, 0.0435, 0]],
};
// What goes from the blanket to the mouth: [the thing between the fingers, bites, whose place on the blanket it comes from].
const BITES = {
  grape: { of: 'grapes', make: () => [[ball(0.0125), GRAPE]], times: 1, chew: 1.6 },
  bread: { of: 'bread', make: () => [[C(0.05, 0.05, 0.014, 12).scale(1, 1, 0.9), 0xeed9ae, 0, 0, 0.03, 1.3, 0, 0], [new THREE.TorusGeometry(0.049, 0.007, 5, 14).scale(1, 0.9, 1), 0xc38445, 0, 0, 0.03, -0.27, 0, 0]], times: 3, chew: 2.2 },
  cheese: { of: 'cheese', make: () => [[wedge(0.055, 0.022, 0, 0.7), 0xf6e9bd, 0, 0, 0.0, 0, 0, 0]], times: 2, chew: 2 },
  cup: { of: null, make: () => FOOD.cup().map(([g, c, x, y, z, ...r]) => [g, c, x, y - 0.035, z, ...r]), times: 1, chew: 1.4, up: true },
};

// The blanket: a check, two meters and a bit by not quite two, laid over the ground as it is, a corner turned over.
function blanket(height, x, z, face, w, d, [a, b, c]) {
  const NX = 15, NZ = 12, pos = [], col = [], s = Math.sin(face), k = Math.cos(face), colors = [a, b, c].map(q => new THREE.Color(q)), y0 = height(x, z);
  const at = (i, j) => { let u = (i / NX - 0.5) * w, v = (j / NZ - 0.5) * d, up = 0.014 + 0.007 * Math.sin(u * 7 + v * 3) * Math.cos(v * 6 - u * 2); if (i === NX && j === NZ) { u -= 0.17; v -= 0.16; up += 0.035; } return [u, height(x + u * k + v * s, z - u * s + v * k) - y0 + up, v]; };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const p = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], edge = !i || !j || i === NX - 1 || j === NZ - 1, q = edge ? colors[2] : colors[i % 2 && j % 2 ? 0 : i % 2 || j % 2 ? 1 : 2];
    for (const t of [0, 1, 2, 0, 2, 3]) { pos.push(...p[t]); col.push(q.r, q.g, q.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; return m;
}

export const CLOTHS = { red: [0xb23a32, 0xd98a7c, 0xf3e9d6], blue: [0x3d6392, 0x8fa9c4, 0xf1ecdf], green: [0x4d7a4a, 0x9cb88c, 0xf3ecd2], mustard: [0xc7902b, 0xe3c27c, 0xf6eedb] };
// Where things stand on it, in the blanket's own right and ahead: the middle is the food's, the long sides are the people's.
const SPREAD = { basket: [0.72, 0.52, 0.5], bread: [0.05, 0.02, 0.3], cheese: [-0.27, 0.12, 0], grapes: [0.33, 0.1, 0.9], jug: [-0.5, -0.05, 0], pie: [0.02, 0.3, 0] };
export function layPicnic({ height, x, z, face = 0, cloth = 'red', food = Object.keys(SPREAD), people = 2 }) {
  const root = new THREE.Group(), y = height(x, z), s = Math.sin(face), k = Math.cos(face), world = (u, v, up = 0) => { const px = x + u * k + v * s, pz = z - u * s + v * k; return new THREE.Vector3(px, height(px, pz) + 0.02 + up, pz); };
  root.position.set(x, y, z); root.rotation.y = face; root.add(blanket(height, x, z, face, 2.5, 2.0, CLOTHS[cloth]));
  const spread = new THREE.Group(), on = {}, stand = (name, list, u, v, turn = 0) => { const g = solid(list, false), p = world(u, v); g.position.set(u, p.y - y, v); g.rotation.y = turn; spread.add(g); (on[name] ??= []).push(p); return g; };
  for (const f of food) stand(f, FOOD[f](), ...SPREAD[f]);
  // Two across from each other, then the two ends.
  const SEATS = [[-0.12, -0.62, 0.05], [0.12, 0.66, Math.PI + 0.05], [-0.95, 0.25, Math.PI / 2], [0.92, -0.3, -Math.PI / 2]], seats = SEATS.map(([u, v, a]) => { const p = world(u, v); return { x: p.x, y: p.y, z: p.z, face: face + a, u, v, a }; });
  for (let i = 0; i < people; i++) { const { u, v, a } = seats[i], q = (r, f) => [u + r * Math.cos(a) + f * Math.sin(a), v - r * Math.sin(a) + f * Math.cos(a)]; stand('plate', FOOD.plate(), ...q(0.36, 0.3), i); stand('cup', FOOD.cup(), ...q(-0.38, 0.28)); }
  bakeFlat(spread); root.add(spread);                          // all that stands on it, one mesh
  const P = { root, seats, on, world, x, y, z, face, off() { root.removeFromParent(); root.traverse(o => { o.geometry?.dispose(); }); } };
  return P;
}

// Somebody sat at it, eating: a hand out over the cloth, up to the mouth, down again; a look at whoever they're with. me: the figure, want: what live() goes by.
export function eater(me, want, P, { likes = ['grape', 'cheese', 'bread', 'cup'], every = 3.2, seed = 0 } = {}) {
  const life = me.userData.life, k = life.k, props = {}, v = new THREE.Vector3(); let t = 1 + seed % 3, phase = 'rest', what = null, bite = 0, n = seed;
  const E = { busy: false, chewing: 0, held: null, step, hold, drop() { show(null); want.hands = null; phase = 'rest'; t = every; } };
  function show(name) { for (const q of Object.values(props)) q.visible = false; E.held = name; if (!name) return; let g = props[name]; if (!g) { g = props[name] = solid(BITES[name].make()); g.traverse(o => { o.frustumCulled = false; }); me.add(g); } g.visible = true; g.scale.setScalar(k); }
  // The place something is taken from, in the figure's own space, no further than an arm goes.
  const reach = name => { const of = BITES[name].of, p = of && P.on[of]?.[0]; if (!p) return [-0.36, 0.2, 0.3]; me.worldToLocal(v.copy(p)); v.divideScalar(k); const d = Math.hypot(v.x + 0.15, v.z), m = Math.min(1, 0.62 / d); return [(v.x + 0.15) * m - 0.15, 0.2, v.z * m]; };
  const mouth = up => { const m = life.mouthAt; return [m.x / k - 0.035, m.y / k - (up ? 0.035 : 0.03), m.z / k + (up ? 0.075 : 0.085)]; };
  function hold(name, at = [-0.12, 0.62, 0.36]) { show(name); want.hands = [at, null]; phase = 'held'; }
  function place() { const g = E.held && props[E.held], h = life.hands[0]; if (!g || !h) return; const b = me.skeleton.boneMatrices, m = 8 * 16; if (BITES[E.held].up) { g.position.set(h.x + 0.01, h.y, h.z + 0.045); g.rotation.set(phase === 'eat' ? -0.7 : 0, 0, 0); } else g.position.set(b[m + 12] + b[m + 8] * 0.075 * k - b[m + 4] * 0.03 * k, b[m + 13] + b[m + 9] * 0.075 * k - b[m + 5] * 0.03 * k, b[m + 14] + b[m + 10] * 0.075 * k - b[m + 6] * 0.03 * k); }
  function step(dt) {
    E.chewing = Math.max(0, E.chewing - dt); place(); if (E.busy || phase === 'held') return; t -= dt;
    if (phase === 'eat') want.hands = [mouth(BITES[what].up), null];
    if (t > 0) return;
    if (phase === 'rest') { what = likes[(n = n * 7 + 3) % likes.length]; bite = 0; phase = 'reach'; t = 0.75; want.hands = [reach(what), null]; }
    else if (phase === 'reach') { show(what); phase = 'lift'; t = 0.7; want.hands = [[-0.13, 0.5, 0.34], null]; }
    else if (phase === 'lift') { phase = 'eat'; t = BITES[what].up ? 1.3 : 0.75; }
    else if (phase === 'eat') { bite++; E.chewing = BITES[what].chew; const last = bite >= BITES[what].times; if (last && !BITES[what].up) show(null); else if (!BITES[what].up) props[what].scale.setScalar(k * (1 - 0.28 * bite)); if (last) { phase = BITES[what].up ? 'down' : 'rest'; t = BITES[what].up ? 0.7 : every * (0.7 + (n % 5) * 0.15); want.hands = BITES[what].up ? [[-0.36, 0.2, 0.3], null] : null; } else { phase = 'lift'; t = BITES[what].chew; want.hands = [[-0.14, 0.46, 0.36], null]; } }
    else if (phase === 'down') { show(null); phase = 'rest'; want.hands = null; t = every; }
  }
  return E;
}
