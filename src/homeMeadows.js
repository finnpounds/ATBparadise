// What stands out in Homespoke's open country: the great oaks with a tire swing, boulders the ice left, drifts of flowers, a picnic table, the kites
// over Kite Hill and the flags at the top. Each is made round its own origin on the ground, meters, and stands as src/ownBuildings.js puts it.
// userData as the island's buildings have it: snow(k), season(look) (seasons.js: look.t is months from the first of March), night(k), step(dt).
import * as THREE from 'three';
import { box, rod, some, dice, made, beam } from './homeMill.js';

const V = (...a) => new THREE.Vector3(...a);
const ball = (r, w, h, d, k = 0.16, fine = 1) => { const g = new THREE.IcosahedronGeometry(0.5, fine), a = g.attributes.position, seen = new Map(); for (let i = 0; i < a.count; i++) { const id = [a.getX(i), a.getY(i), a.getZ(i)].map(q => q.toFixed(2)).join(), f = seen.get(id) ?? seen.set(id, 1 + k * (r() * 2 - 1)).get(id); a.setXYZ(i, a.getX(i) * w * f, a.getY(i) * h * f, a.getZ(i) * d * f); } g.computeVertexNormals(); return g; };
// A limb, round and tapering, from a to b.
const limb = (a, b, w0, w1, color, n = 7) => { const A = V(...a), B = V(...b), l = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).divideScalar(l))), c = A.add(B).divideScalar(2); return [rod(w1, w0, l, n), color, c.x, c.y, c.z, e.x, e.y, e.z]; };
const WHITE = 0xf4f7fb;

// An oak older than the town, wider than it is tall. swing: a tire on a rope from its long limb, which goes on moving a little.
export function greatOak({ seed = 1, size = 1, swing = true, bench = true } = {}) {
  const r = dice(seed * 733 + 5), rnd = (a, b) => a + (b - a) * r(), one = a => a[Math.floor(r() * a.length)], wood = [], crown = [], litter = [], white = [], bark = 0x5a4a3c, S = size;
  const fork = [0.15 * S, 2.6 * S, 0.1 * S]; wood.push(limb([0, -0.4, 0], fork, 0.78 * S, 0.56 * S, bark, 9));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + rnd(-0.2, 0.2); wood.push(limb([Math.cos(a) * 0.5 * S, 0.35 * S, Math.sin(a) * 0.5 * S], [Math.cos(a) * 1.35 * S, -0.12, Math.sin(a) * 1.35 * S], 0.26 * S, 0.08 * S, bark, 5)); }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + rnd(-0.18, 0.18), low = i % 2, reach = (low ? rnd(5, 6.2) : rnd(2.4, 3.6)) * S, up = (low ? rnd(4.4, 5.4) : rnd(6.6, 8)) * S;
    const mid = [Math.cos(a) * reach * 0.5, fork[1] + (up - fork[1]) * 0.62, Math.sin(a) * reach * 0.5], tip = [Math.cos(a) * reach, up, Math.sin(a) * reach];
    wood.push(limb(fork, mid, 0.34 * S, 0.22 * S, bark), limb(mid, tip, 0.22 * S, 0.07 * S, bark, 6));
    for (let k = 0; k < 3; k++) { const b = a + rnd(-0.8, 0.8), t = [mid[0] + Math.cos(b) * rnd(1.6, 2.6) * S, mid[1] + rnd(0.6, 2) * S, mid[2] + Math.sin(b) * rnd(1.6, 2.6) * S]; wood.push(limb(mid, t, 0.1 * S, 0.03 * S, bark, 5)); }
    const big = rnd(3.6, 4.5) * S; crown.push([ball(r, big, big * 0.66, big), one([0, 1, 2]), tip[0], tip[1] + 0.7 * S, tip[2]]);
    for (let k = 0; k < 2; k++) crown.push([ball(r, big * 0.6, big * 0.42, big * 0.6), one([0, 1, 2]), tip[0] + rnd(-1.9, 1.9) * S, tip[1] + rnd(-0.5, 1.5) * S, tip[2] + rnd(-1.9, 1.9) * S]);
  }
  crown.push([ball(r, 6.4 * S, 3.6 * S, 6.4 * S), 1, 0, 8.4 * S, 0]);
  const g = made(wood), dress = colors => { const q = made(crown.map(([geo, c, ...at]) => [geo.clone(), colors[c], ...at])); g.add(q); return q; };
  const spring = dress([0xb4c862, 0xa6bd58, 0xc0d070]), summer = dress([0x577f38, 0x648d40, 0x4d7434]), turned = dress([0xc8702a, 0xb8552a, 0xd98a34]);
  for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 7.4 * S, w = rnd(0.09, 0.17), leaf = new THREE.PlaneGeometry(w, w * 1.4).rotateX(-Math.PI / 2); litter.push([leaf, one([0xc8702a, 0xb8552a, 0xd98a34, 0x9c5a2c]), Math.cos(a) * d, rnd(0.04, 0.07), Math.sin(a) * d, rnd(-0.15, 0.15), rnd(0, 6), rnd(-0.15, 0.15)]); }
  const down = made(litter, false); g.add(down);
  if (bench) {                                              // a plank seat round the trunk, six sides
    const seat = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, d = 1.42 * S, x = Math.sin(a) * d, z = Math.cos(a) * d; for (const q of [-0.15, 0.03, 0.21]) seat.push([box((d + q) * 1.13, 0.05, 0.15), 0x9a8468, Math.sin(a) * (d + q), 0.47, Math.cos(a) * (d + q), 0, a, 0]); const c = a + Math.PI / 6; seat.push([box(0.09, 0.62, 0.09), 0x6f5b45, Math.sin(c) * d * 1.12, 0.15, Math.cos(c) * d * 1.12, 0, c, 0]); white.push([Math.sin(a) * (d + 0.03), 0.5, Math.cos(a) * (d + 0.03), d * 1.1, 0.42, a]); } g.add(made(seat));
  }
  let hang = null, t = seed;
  if (swing) {
    const L = 3.7 * S; hang = new THREE.Group(); hang.position.set(4.1 * S, 4.55 * S, 0.6 * S);
    g.add(made([limb(fork, [4.6 * S, 4.6 * S, 0.7 * S], 0.3 * S, 0.12 * S, bark)]));
    const tire = new THREE.TorusGeometry(0.36, 0.115, 7, 16); hang.add(made([[tire, 0x2b2d30, 0, -L, 0], [rod(0.018, 0.018, L - 0.42, 5), 0xc8b48a, 0, -(L - 0.42) / 2, 0]])); g.add(hang);
  }
  const cap = made(white.map(([x, y, z, w, d, yaw]) => [some(w, 0.07, d, 'rltfk'), WHITE, x, y + 0.03, z, 0, yaw, 0])); cap.visible = false; g.add(cap);
  Object.assign(g.userData, {
    snow(k) { cap.visible = k > 0.05; if (k > 0.3) down.visible = false; },
    season({ t: m }) { spring.visible = m >= 1.6 && m < 2.8; summer.visible = m >= 2.8 && m < 6.7; turned.visible = m >= 6.7 && m < 8.8; down.visible = m >= 7 && m < 9.3; },
    step(dt) { t += dt; if (hang) { hang.rotation.x = 0.06 * Math.sin(t * 1.55) * (0.6 + 0.4 * Math.sin(t * 0.21)); hang.rotation.y = 0.5 * Math.sin(t * 0.33); } },
  });
  return g;
}

// Stones the ice carried here and got tired of. at: [x, z, how wide] each.
export function boulders({ at = [[0, 0, 2.4], [2.1, 0.8, 1.3], [-1.6, 1.5, 0.9]], seed = 1 } = {}) {
  const r = dice(seed * 397 + 3), out = [], white = [], stone = [0x8b8880, 0x99938a, 0x7c7a75];
  at.forEach(([x, z, w], i) => { const h = w * (0.5 + r() * 0.18), d = w * (0.8 + r() * 0.35), yaw = r() * 3; out.push([ball(r, w, h * 1.3, d, 0.22), stone[i % 3], x, h * 0.32, z, 0, yaw, 0], [ball(r, w * 0.55, 0.16, d * 0.5, 0.3), 0x748548, x, h * 0.93, z, 0, yaw, 0]); for (let k = 0; k < 3; k++) { const a = r() * 6.283; out.push([ball(r, 0.34, 0.2, 0.3, 0.3), stone[k], x + Math.cos(a) * w * 0.68, 0.05, z + Math.sin(a) * w * 0.68]); } white.push([ball(r, w * 0.74, h * 0.34, d * 0.72, 0.12), WHITE, x, h * 0.88, z, 0, yaw, 0]); });
  const g = made(out), cap = made(white); cap.visible = false; g.add(cap); g.userData.snow = k => { cap.visible = k > 0.05; };
  return g;
}

// A drift of flowers, r across: lupine, daisies and poppies from May, asters and goldenrod once those are over. ground(dx, dz): the land's height there over the origin's.
export function flowerDrift({ n = 260, r: wide = 9, seed = 1, ground = () => 0, road = () => false } = {}) {
  const r = dice(seed * 911 + 1), rnd = (a, b) => a + (b - a) * r(), g = new THREE.Group();
  const stem = l => { const q = new THREE.BufferGeometry(), w = 0.014; q.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, l, 0, w, 0, 0, -w, 0, 0, 0, l, 0], 3)); q.computeVertexNormals(); return q; };
  const bunch = (list, k) => {
    const out = [], hubs = Array.from({ length: 5 }, () => [rnd(-0.6, 0.6) * wide, rnd(-0.6, 0.6) * wide, Math.floor(r() * list.length)]);
    for (let i = 0; i < k; i++) {
      const [hx, hz, kind] = hubs[i % 5], a = r() * 6.283, d = Math.sqrt(r()) * wide * 0.48, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d, y = ground(x, z), { h, colors, spike } = list[kind], l = h * rnd(0.75, 1.2), c = colors[Math.floor(r() * colors.length)];
      out.push([stem(l), 0x6f8a42, x, y, z, rnd(-0.12, 0.12), rnd(0, 3), 0]);
      if (spike) out.push([new THREE.ConeGeometry(0.055, l * 0.5, 5), c, x, y + l * 0.86, z]); else out.push([new THREE.OctahedronGeometry(rnd(0.05, 0.085)).scale(1, 0.55, 1), c, x, y + l, z, rnd(-0.3, 0.3), rnd(0, 3), rnd(-0.3, 0.3)]);
      if (road(x, z)) out.length -= 2;                         // none on the tarmac; its dice are still rolled, so the rest stay where they were
    }
    const q = made(out, false); g.add(q); return q;
  };
  const early = bunch([{ h: 0.62, colors: [0x6a5acd, 0x8a6fd6, 0xc48ad0], spike: 1 }, { h: 0.46, colors: [0xf6f3e6, 0xfaf0c8] }, { h: 0.42, colors: [0xe0522e, 0xe8743a] }, { h: 0.4, colors: [0xf2c93a] }], n);
  const late = bunch([{ h: 0.6, colors: [0x7a5bb0, 0x8f6cc4] }, { h: 0.78, colors: [0xe0b22e, 0xd49a26], spike: 1 }, { h: 0.5, colors: [0xf0ece0] }], Math.round(n * 0.7));
  g.userData.season = ({ t: m }) => { early.visible = m >= 2 && m < 5; late.visible = m >= 5 && m < 8.3; };
  return g;
}

export function picnicTable({ color = 0xa0835f } = {}) {
  const out = [], leg = 0x7d6448; for (let i = 0; i < 5; i++) out.push([box(1.9, 0.045, 0.14), color, 0, 0.75, -0.3 + i * 0.15]);
  for (const q of [-1, 1]) { for (const k of [0, 0.15]) out.push([box(1.9, 0.045, 0.13), color, 0, 0.45, q * (0.68 + k)]); out.push(beam([q * 0.72, 0.42, -0.86], [q * 0.72, 0.42, 0.86], 0.06, 0.1, leg)); for (const s of [-1, 1]) out.push(beam([q * 0.72, 0, s * 0.72], [q * 0.72, 0.74, s * 0.26], 0.06, 0.1, leg)); }
  const g = made(out), cap = made([[box(1.92, 0.08, 0.76), WHITE, 0, 0.81, 0], [box(1.92, 0.07, 0.3), WHITE, 0, 0.5, 0.75], [box(1.92, 0.07, 0.3), WHITE, 0, 0.5, -0.75]]); cap.visible = false; g.add(cap); g.userData.snow = k => { cap.visible = k > 0.05; };
  return g;
}

// Kites on long lines from stakes in the grass, leaning out toward -z and never quite still. Somebody takes them in for the night, and for the winter.
export function kites({ n = 4, seed = 1 } = {}) {
  const r = dice(seed * 577 + 9), rnd = (a, b) => a + (b - a) * r(), g = new THREE.Group(), air = new THREE.Group(), all = []; g.add(air);
  const PAINT = [[0xd9432f, 0xf2c14a], [0x2f7f8f, 0xf4ead2], [0xe88a2c, 0x5b3f8a], [0x4f9a5a, 0xf2e05a], [0xc94a7c, 0x3a6fb0]];
  const cloth = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), string = new THREE.LineBasicMaterial({ color: 0xefe9d8, transparent: true, opacity: 0.55 });
  for (let i = 0; i < n; i++) {
    const [a, b] = PAINT[i % PAINT.length].map(c => new THREE.Color(c)), pos = [], col = [], tri = (c, ...p) => { pos.push(...p.flat()); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); };
    const top = [0, 0.95, 0], bot = [0, -1.25, 0], L = [-0.85, 0.2, -0.14], R = [0.85, 0.2, -0.14], mid = [0, 0.2, 0.1];
    if (i % 2) { tri(a, [0, 0.7, 0], [-1.5, -0.5, -0.2], [0, -0.55, 0.12]); tri(b, [0, 0.7, 0], [0, -0.55, 0.12], [1.5, -0.5, -0.2]); } else { tri(a, top, L, mid); tri(b, top, mid, R); tri(b, L, bot, mid); tri(a, mid, bot, R); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const kite = new THREE.Mesh(geo, cloth); kite.scale.setScalar(1.35); kite.castShadow = true;
    const N = 9, tail = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 4.6, 1, N), cloth), tc = []; for (let k = 0; k <= N; k++) for (let q = 0; q < 2; q++) { const c = k % 2 ? a : b; tc.push(c.r, c.g, c.b); } tail.geometry.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
    const from = V((i - (n - 1) / 2) * 6 + rnd(-1.5, 1.5), 0.3, rnd(-2, 2)), line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Array(27).fill(0), 3)), string); line.frustumCulled = false; tail.frustumCulled = false;
    air.add(kite, tail, line); all.push({ kite, tail, line, from, a0: rnd(-0.5, 0.5), high: rnd(17, 27), out: rnd(14, 24), p: rnd(0, 6) });
  }
  g.add(made(all.map(k => [box(0.05, 0.5, 0.05), 0x7d6448, k.from.x, 0.15, k.from.z, 0.25, 0, 0])));
  let t = seed, dark = false, cold = false; const show = () => { air.visible = !dark && !cold; };
  const step = dt => {
    t += dt;
    for (const k of all) {
      const s = t * 0.5 + k.p, x = k.from.x + Math.sin(k.a0) * k.out + 3 * Math.sin(s) + 1.2 * Math.sin(s * 2.3), y = k.high + 1.8 * Math.sin(s * 1.3 + 1), z = k.from.z - Math.cos(k.a0) * k.out + 1.5 * Math.cos(s * 0.8);
      k.kite.position.set(x, y, z); k.kite.rotation.set(-0.75, 0.1 * Math.sin(s), -0.32 * Math.cos(s) - 0.12 * Math.sin(s * 3.1));
      const p = k.tail.geometry.attributes.position; for (let i = 0; i < p.count / 2; i++) { const f = i / (p.count / 2 - 1), w = 0.5 * f * Math.sin(t * 4.2 - f * 6 + k.p); for (const q of [0, 1]) p.setXYZ(i * 2 + q, x + w + (q - 0.5) * 0.2, y - 1.6 - f * 3.6, z - 0.4 - f * 2.4 + w * 0.4); } p.needsUpdate = true;
      const l = k.line.geometry.attributes.position; for (let i = 0; i < 9; i++) { const f = i / 8; l.setXYZ(i, k.from.x + (x - k.from.x) * f, k.from.y + (y - k.from.y) * f - 2.2 * Math.sin(f * Math.PI) * 0.8, k.from.z + (z - k.from.z) * f); } l.needsUpdate = true;
    }
  };
  step(0);
  Object.assign(g.userData, { step(dt) { if (air.visible) step(dt); }, night(k) { dark = k > 0.55; show(); }, snow(k) { cold = k > 0.15; show(); }, reach: 60 });
  return g;
}

// Little flags between two poles and a cairn, as walkers leave at a top.
export function topFlags({ wide = 9, seed = 1 } = {}) {
  const r = dice(seed * 211 + 4), out = [], stone = [0x8b8880, 0x99938a, 0x7c7a75], cols = [0x3a6fb0, 0xf2efe6, 0xc93a2e, 0x4f9a5a, 0xf0c040], g = new THREE.Group();
  for (const q of [-1, 1]) { out.push([rod(0.035, 0.05, 3.2, 6), 0x9a8a70, q * wide / 2, 1.5, 0, 0, 0, -q * 0.05]); for (let i = 0; i < 7; i++) { const w = 0.6 - i * 0.06; out.push([ball(r, w, 0.24, w * 0.9, 0.25), stone[i % 3], q * wide / 2 + (r() - 0.5) * 0.5, 0.08 + Math.floor(i / 2) * 0.17, (r() - 0.5) * 0.5]); } }
  g.add(made(out));
  const pos = [], col = [], c = new THREE.Color(), N = 22, at = f => [(f - 0.5) * wide, 3 - 1.1 * Math.sin(f * Math.PI), 0];
  for (let i = 0; i < N; i++) { const a = at((i + 0.15) / N), b = at((i + 0.85) / N), h = 0.3; c.setHex(cols[i % 5]); pos.push(...a, ...b, b[0], b[1] - h, 0, ...a, b[0], b[1] - h, 0, a[0], a[1] - h, 0); for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const flags = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); g.add(flags);
  const p = geo.attributes.position; let t = seed;
  g.userData.step = dt => { t += dt; for (let i = 0; i < p.count; i++) { const k = i % 6, low = k === 2 || k === 4 || k === 5; p.setZ(i, low ? 0.16 * Math.sin(t * 5 + p.getX(i) * 2.1) + 0.12 : 0.03 * Math.sin(t * 2 + p.getX(i))); } p.needsUpdate = true; };
  return g;
}

// Heather on the downs, r across: low cushions run together, brown most of the year and purple from late July into September, with gray stones showing through.
export function heather({ n = 120, r: wide = 11, seed = 1, ground = () => 0 } = {}) {
  const r = dice(seed * 677 + 9), rnd = (a, b) => a + (b - a) * r(), g = new THREE.Group(), brown = [], sprig = [], dry = [], stone = [], white = [];
  const blade = (l, w) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, l, 0, w, 0, 0, -w, 0, 0, 0, l, 0], 3)); q.computeVertexNormals(); return q; };
  const hubs = Array.from({ length: 5 }, () => [rnd(-0.55, 0.55) * wide, rnd(-0.4, 0.4) * wide]);
  for (let i = 0; i < n; i++) {
    const [hx, hz] = hubs[i % 5], a = r() * 6.283, d = r() * wide * 0.4, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d * 0.75, y = ground(x, z), w = rnd(0.42, 0.95), h = rnd(0.34, 0.6), turn = r() * 3, c = i % 3;
    if (i % 13 === 5) { stone.push([ball(r, w, h * 1.5, w * 0.8, 0.24), [0x8d8c86, 0x9b9a92][i % 2], x, y + 0.08, z, 0, turn, 0]); continue; }
    brown.push([ball(r, w, h, w * rnd(0.75, 1), 0.16, 0), [0x5c5f36, 0x676a3c, 0x53592f][c], x, y + 0.03, z, 0, turn, 0]);
    for (let k = 0; k < 20; k++) { const b = r() * 6.283, p = Math.sqrt(r()) * w * 0.46, at = [x + Math.cos(b) * p, y + h * 0.36 * (1 - (p / w) ** 2 * 2), z + Math.sin(b) * p, rnd(-0.35, 0.35), b, rnd(-0.35, 0.35)], l = rnd(0.12, 0.25); sprig.push([blade(l, 0.045), [0x9c7396, 0x8a6484, 0xb08ba6, 0x80607a][k % 4], ...at]); dry.push([blade(l, 0.045), [0x7d6a42, 0x8a7448][k % 2], ...at]); }
    white.push([ball(r, w * 0.85, 0.1, w * 0.7, 0.1), WHITE, x, y + 0.05 + h * 0.46, z, 0, turn, 0]);
  }
  const f = made(sprig, false), b = made(dry, false), w = made(white, false); w.visible = false; g.add(made(brown, false), b, f, w, made(stone));
  Object.assign(g.userData, { snow(k) { w.visible = k > 0.05; }, season({ t: m }) { f.visible = m >= 4.6 && m < 6.8; b.visible = !f.visible; } });
  return g;
}
