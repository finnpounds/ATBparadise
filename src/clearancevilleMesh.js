// How the things Clearanceville mends look (rules and words in clearanceville.js; longwayMesh.js makes this and gives it a frame): the loom under its lean-to with a wheel and a
// belt, the sap line with a bow in it, the robot's valve, the beavers' dam, and the little room behind the lift's engine. Only in a game on the chapter. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group } from './repairMesh.js';
import { fixed, over, partOf } from './repairs.js';
import { puffs, mallard } from './momentThings.js';
import { LOOM, ROBOT, ROCKET, DAM, ENGINE, BOW, PAN } from './clearanceville.js';

const PI = Math.PI, RED = 0xb8372b, CREAM = 0xf0e6cc, WOOD = 0xb08a57, DARK = 0x6a5038, IRON = 0x3f464c, BRASS = 0xd0a54a, STEEL = 0x8a9096, LEATHER = 0x7a4a26;
const plain = (geo, color, more) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, ...more })); m.castShadow = m.receiveShadow = true; return m; };
const between = (g, r, a, b, color, sides = 6) => { const d = b.clone().sub(a), m = plain(new THREE.CylinderGeometry(r, r, d.length(), sides), color); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); return m; };

// The blanket's stripes, one row a throw: red or cream, as whoever wove it picked.
export const rowsOf = n => Array.from({ length: n }, (_, i) => [0, 1, 2, 5, 6, 11, 12, 13].includes(i % 16) ? RED : CREAM);
// The loom. You stand at its -z and look +z: the cloth comes toward you over the front beam. weave(colors) draws the cloth's last rows (the newest farthest from you); shed(s) lifts one half of the threads or
// the other, -1 to 1; beat(k) brings the reed to you, 0 to 1.
export const LOOM_W = 1.24, FELL = -0.12;      // how wide the cloth is; where the cloth ends and the bare threads begin
export function loom() {
  const root = new THREE.Group(), W = LOOM_W, Y = 0.95;
  root.add(group(g => {
    for (const s of [-1, 1]) { const x = s * (W / 2 + 0.16); for (const [z, h] of [[-0.6, 1.0], [0.12, 1.75], [0.85, 1.1]]) box(g, 0.1, h, 0.1, WOOD, x, h / 2, z); box(g, 0.08, 0.1, 1.5, DARK, x, 0.42, 0.12); box(g, 0.08, 0.08, 1.5, DARK, x, 0.9, 0.12); }
    rod(g, 0.055, W + 0.3, WOOD, 0, Y - 0.04, -0.6, 0, PI / 2, 10); rod(g, 0.055, W + 0.3, WOOD, 0, Y - 0.04, 0.85, 0, PI / 2, 10); rod(g, 0.12, W, CREAM, 0, 0.45, 0.85, 0, PI / 2, 12); box(g, W + 0.42, 0.1, 0.1, WOOD, 0, 1.75, 0.12);
    for (let i = 0; i < 6; i++) box(g, W, 0.12, 0.012, i % 2 ? CREAM : RED, 0, 0.88 - i * 0.12, -0.665);
    rod(g, 0.13, W, RED, 0, 0.2, -0.52, 0, PI / 2, 12);
  }));
  const ROWS = 23, row = 0.02, cloth = Array.from({ length: ROWS }, (_, i) => { const m = plain(new THREE.BoxGeometry(W, 0.012, row), CREAM, { emissive: 0x2a2620 }); m.position.set(0, Y + 0.015, FELL - row * (i + 0.5)); m.castShadow = false; root.add(m); return m; });
  // The threads: two combs of them, one up while the other is down.
  const N = 26, comb = k => { const g = new THREE.Group(), a = group(h => { for (let i = 0; i < N; i++) { const x = (i + k / 2) / N * W - W / 2 + W / N / 4, len = 0.4; box(h, 0.006, 0.006, len, 0xe4d9ba, x, 0, len / 2); } }), b = a.clone(); g.add(a, b); a.position.set(0, Y + 0.012, FELL); b.position.set(0, Y + 0.012, 0.85); b.rotation.y = PI; root.add(g); return { a, b }; }, combs = [comb(0), comb(1)];
  const harness = [0, 1].map(i => { const g = group(h => { box(h, W + 0.1, 0.03, 0.025, DARK, 0, 0.2, 0); box(h, W + 0.1, 0.03, 0.025, DARK, 0, -0.2, 0); for (let k = 0; k < N; k++) box(h, 0.003, 0.38, 0.003, 0x9aa0a6, (k + i / 2) / N * W - W / 2, 0, 0); }); g.position.set(0, Y, 0.29 + i * 0.05); root.add(g); return g; });
  const reed = group(g => { box(g, W + 0.14, 0.05, 0.06, WOOD, 0, 0.13, 0); box(g, W + 0.14, 0.06, 0.1, WOOD, 0, -0.1, 0); for (let i = 0; i < N * 2; i++) box(g, 0.004, 0.2, 0.012, 0x9aa0a6, i / N / 2 * W - W / 2 + 0.01, 0.02, 0); for (const s of [-1, 1]) box(g, 0.05, 0.75, 0.05, WOOD, s * (W / 2 + 0.05), 0.42, 0); }); root.add(reed);
  const out = {
    root, weave(cols) { cloth.forEach((m, i) => m.material.color.setHex(cols[cols.length - 1 - i] ?? CREAM)); },
    shed(s) { combs.forEach(({ a, b }, i) => { const up = s * (i ? -1 : 1) * 0.055; a.rotation.x = -Math.atan2(up, 0.4); b.rotation.x = -Math.atan2(up, 0.5); harness[i].position.y = Y + up * 1.1; }); },
    beat(k) { reed.position.set(0, Y + 0.03, 0.2 - k * (0.2 - FELL - 0.02)); },
  };
  out.weave(rowsOf(ROWS)); out.shed(1); out.beat(0); return out;
}
// The robot some children made, as localMesh.js has it, but with arms that lift. arm(s, up, out): s -1 or 1, up 0 (down) to 1 (straight up), out to its side.
export function robot() {
  const root = new THREE.Group(), T = STEEL, D = 0x55585c;
  root.add(group(g => {
    rod(g, 0.38, 0.95, 0x9a5a34, 0, 1.12, 0, 0, 0, 12); for (const y of [0.72, 1.12, 1.52]) rod(g, 0.395, 0.05, 0x5c4030, 0, y, 0, 0, 0, 12); rod(g, 0.13, 0.03, 0xf1eee6, 0, 1.3, 0.385, PI / 2, 0, 12);
    for (const s of [-1, 1]) { rod(g, 0.08, 0.62, T, s * 0.18, 0.36, 0); box(g, 0.22, 0.12, 0.36, D, s * 0.18, 0.06, 0.05); rod(g, 0.1, 0.12, D, s * 0.42, 1.46, 0, 0, PI / 2, 10); }
  }));
  const head = new THREE.Group(); head.position.y = 1.66; root.add(head); head.add(group(g => { box(g, 0.46, 0.36, 0.4, T, 0, 0.18, 0); box(g, 0.24, 0.03, 0.02, 0x1c1c1e, 0, 0.07, 0.205); rod(g, 0.012, 0.26, T, 0, 0.48, 0); box(g, 0.08, 0.08, 0.08, 0xc8372d, 0, 0.63, 0, 0.6, 0.6); }));
  const eyes = [-1, 1].map(s => { const m = plain(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10).rotateX(PI / 2), 0xfde68a, { emissive: 0xfde68a, emissiveIntensity: 0.1 }); m.position.set(s * 0.11, 0.22, 0.21); head.add(m); return m; });
  const needle = plain(new THREE.BoxGeometry(0.015, 0.1, 0.02).translate(0, 0.04, 0), 0xc8372d); needle.position.set(0, 1.27, 0.41); root.add(needle); const brass = valveWheel(); brass.position.set(0, 1.15, -0.44); root.add(brass);
  const arms = [-1, 1].map(s => { const up = new THREE.Group(), low = new THREE.Group(); up.position.set(s * 0.5, 1.46, 0); low.position.y = -0.34; up.add(group(g => rod(g, 0.06, 0.36, T, 0, -0.17, 0)), low); low.add(group(g => { rod(g, 0.055, 0.3, T, 0, -0.15, 0); rod(g, 0.07, 0.05, D, 0, 0, 0, 0, PI / 2); const c = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 5, 8, 4.6), new THREE.MeshLambertMaterial({ color: D })); c.position.set(0, -0.37, 0.01); c.rotation.z = -PI / 2 - 0.72; g.add(c); })); root.add(up); return { up, low }; });
  const hand = [new THREE.Vector3(), new THREE.Vector3()];
  return { root, head, brass, eyes: k => { for (const m of eyes) m.material.emissiveIntensity = 0.1 + 0.9 * k; }, needle: k => { needle.rotation.z = 1.2 - 2.0 * k; },
    // Forward and up by a, out to the side by b, bent at the elbow by c.
    arm(s, a, b = 0, c = 0.2) { const o = arms[s > 0 ? 1 : 0]; o.up.rotation.set(-a, 0, s * (0.12 + b)); o.low.rotation.x = -c; }, hand(s) { const i = s > 0 ? 1 : 0; return arms[i].low.localToWorld(hand[i].set(0, -0.37, 0.01)); } };
}
export const valveWheel = () => group(g => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 18), new THREE.MeshLambertMaterial({ color: BRASS })); g.add(m); for (let i = 0; i < 3; i++) box(g, 0.21, 0.018, 0.018, BRASS, 0, 0, 0, 0, 0, i * PI / 3); rod(g, 0.05, 0.12, BRASS, 0, 0, 0.05, PI / 2, 0, 12); });
export const pancake = (r = 0.13) => group(g => { rod(g, r, 0.018, 0xe0a85a, 0, 0, 0, 0, 0, 18); rod(g, r * 0.86, 0.022, 0xb8742c, 0, 0, 0, 0, 0, 16); });
// A dam, `len` long along x, its wet side at -z: sticks every way but one, mud, and a few green leaves.
export const dam = (len = 11, h = 1.0, seed = 5) => group(g => {
  let r = seed; const d = () => (r = (r * 16807) % 2147483647) / 2147483647, C = [0x7a5a3a, 0x8e6d48, 0x5e4630, 0xa98a62, 0xc9ae82];
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x4e3d2c, flatShading: true })); m.scale.set(len / 6.5, h * 0.72, 0.85); m.position.set((i - 2) * len / 5, 0, Math.sin(i * 2) * 0.12); g.add(m); }
  for (let i = 0; i < len * 13; i++) { const x = (d() - 0.5) * len, z = (d() - 0.5) * 1.8, y = h * (0.82 - 0.62 * Math.abs(z) ** 1.6) * (1 - 0.35 * (2 * x / len) ** 4) * (0.8 + d() * 0.3), l = 0.5 + d() * 1.1, m = rod(g, 0.018 + d() * 0.032, l, C[Math.floor(d() * 5)], x, y, z, 0, 0, 5); m.rotation.set((d() - 0.5) * 0.9, d() * PI, PI / 2 + (d() - 0.5) * 0.8, 'YXZ'); }
});
// A chair off a double lift, stood on legs it was not born with; you sit facing +z.
const liftChair = () => group(g => {
  for (let i = 0; i < 4; i++) { box(g, 1.05, 0.03, 0.09, WOOD, 0, 0.5, -0.17 + i * 0.12); if (i < 3) box(g, 1.05, 0.09, 0.03, WOOD, 0, 0.68 + i * 0.13, -0.26 - i * 0.03, -0.15); }
  for (const s of [-1, 1]) { rod(g, 0.022, 0.62, IRON, s * 0.5, 0.75, -0.24, -0.12); rod(g, 0.022, 0.5, IRON, s * 0.5, 0.5, 0, PI / 2); rod(g, 0.018, 0.46, IRON, s * 0.5, 0.8, 0.02, PI / 2); for (const z of [-0.2, 0.18]) box(g, 0.06, 0.5, 0.06, 0xd9b27a, s * 0.44, 0.24, z); }
  rod(g, 0.02, 1.0, IRON, 0, 0.8, 0.25, 0, PI / 2); rod(g, 0.026, 0.95, IRON, 0, 1.42, -0.32);
});

export function clearanceville({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mended = id => fixed(state, id), stepOf = id => partOf(state, id).step ?? 0, asked = id => !!state.side?.done?.includes(id);

  // The loom, against the front of the mill, and what drives it: a wheel that always turns, a shaft that ought to, and forty feet of nothing in between.
  const mill = at(new THREE.Group(), LOOM.x, LOOM.z), L = loom(); mill.add(L.root);
  mill.add(group(g => { for (const x of [-3, 3.4]) box(g, 0.14, 2.6, 0.14, DARK, x, 1.3, -2.1); box(g, 6.7, 0.14, 0.14, DARK, 0.2, 2.62, -2.1); for (let i = 0; i < 8; i++) box(g, 0.86, 0.05, 4.6, i % 2 ? 0x8a3a30 : 0x96443a, -2.95 + i * 0.89, 2.92, -0.1, -0.13); for (const x of [2.1, 3.0]) { box(g, 0.1, 0.8, 0.16, DARK, x, 0.4, 1.0); box(g, 0.1, 0.45, 0.16, DARK, x, 2.6, 1.0); } box(g, 0.1, 0.45, 0.16, DARK, -1.6, 2.6, 1.0); box(g, 0.9, 0.05, 0.3, WOOD, 0, 0.6, -1.05); for (const s of [-1, 1]) box(g, 0.05, 0.6, 0.26, DARK, s * 0.38, 0.3, -1.05); }));
  const spokes = (r, w, c) => group(g => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 22, 1, true).rotateZ(PI / 2), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); g.add(m); for (let i = 0; i < 3; i++) box(g, w * 0.6, r * 2, 0.06, c, 0, 0, 0, i * PI / 3); rod(g, 0.07, w + 0.1, IRON, 0, 0, 0, 0, PI / 2, 10); });
  const wheel = spokes(0.62, 0.16, IRON), shaft = new THREE.Group(); shaft.add(spokes(0.26, 0.16, IRON), group(g => { rod(g, 0.03, 4.8, STEEL, -2.0, 0, 0, 0, PI / 2); })); wheel.position.set(2.55, 0.78, 1.0); shaft.position.set(2.55, 2.38, 1.0); mill.add(wheel, shaft);
  const belt = group(g => { for (const s of [-1, 1]) box(g, 0.12, 1.62, 0.014, LEATHER, 2.55, 1.56, 1.0 + s * 0.45, s * -0.22); for (const [r, y, a] of [[0.632, 0.78, PI], [0.272, 2.38, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 14, 1, true, a - PI / 2, PI).rotateZ(PI / 2), new THREE.MeshLambertMaterial({ color: LEATHER, side: THREE.DoubleSide })); m.position.set(2.55, y, 1.0); g.add(m); } }); mill.add(belt);
  world.addSolid(LOOM.x, LOOM.z + 0.1, 1, 0, 0.85, 0.85); world.addSolid(LOOM.x + 2.55, LOOM.z + 1.0, 1, 0, 0.55, 0.7); for (const x of [-3, 3.4]) world.addSolid(LOOM.x + x, LOOM.z - 2.1, 1, 0, 0.1, 0.1);
  // And when Clem has it: a red one, on a pole, on the top of Long Mountain.
  const flag = new THREE.Group(), flap = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.15, 10, 4).translate(0.85, 0, 0), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), fp = flap.geometry.attributes.position, fx = Float32Array.from(fp.array), col = [], tint = new THREE.Color(); for (let i = 0; i < fp.count; i++) { tint.setHex(Math.abs(fx[i * 3] - 0.85) < 0.4 ? CREAM : RED); col.push(tint.r, tint.g, tint.b); } flap.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); flap.position.y = 3.9; flag.add(group(g => rod(g, 0.035, 4.6, WOOD, 0, 2.3, 0)), flap); at(flag, -319, 236);

  // The sap line: forty trees, a pipe, a bow, and a bucket under the end tap.
  const top = V(-55.4, 0, 150.6), end = V(-47.6, 0, 122.8), P = Array.from({ length: 8 }, (_, i) => { const k = i / 7, x = top.x + (end.x - top.x) * k, z = top.z + (end.z - top.z) * k, h = world.height(x, z); return V(x, h + 1.15, z); });
  at(group(g => { P.forEach((p, i) => { rod(g, 0.04, 1.35, DARK, p.x, p.y - 0.6, p.z); if (i > 1) between(g, 0.022, P[i - 1], p, 0x9fc4d6); }); for (const [dx, dz] of [[-6, 3], [-2, 6], [4, 5.5]]) { const x = top.x + dx, z = top.z + dz; between(g, 0.014, V(x, world.height(x, z) + 1.5, z), P[0], 0x9fc4d6); rod(g, 0.12, 2.6, 0x7d6a55, x, world.height(x, z) + 1.3, z, 0, 0, 7); } }), 0, 0, 0, 0);
  const whole = at(group(g => between(g, 0.022, P[0], P[1], 0x9fc4d6)), 0, 0, 0, 0), mid = P[0].clone().lerp(P[1], 0.5), bow = at(group(g => {
    const K = 0x9fc4d6, k0 = V(0, -0.12, 0), tie = Math.hypot(P[1].x - P[0].x, P[1].z - P[0].z) / 2, dy = (P[1].y - P[0].y) / 2; between(g, 0.022, V(0, -dy, -tie), k0, K); between(g, 0.022, k0, V(0, dy, tie), K);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 6, 18), new THREE.MeshLambertMaterial({ color: K })); m.scale.set(0.62, 1, 1); m.rotation.set(0, PI / 2, 0); m.rotateZ(s * 1.05); m.position.set(0, 0.0, s * 0.2); g.add(m); between(g, 0.022, k0, V(0, -0.5, s * 0.2), K); } const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshLambertMaterial({ color: K })); m.position.copy(k0); g.add(m);
  }), mid.x, mid.z, Math.atan2(P[1].x - P[0].x, P[1].z - P[0].z), mid.y);
  const bx = top.x - 2.6, bz = top.z - 1.2; at(group(g => { let r = 3; const d = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = d() * 6.283, q = i < 50 ? 0.9 + d() * 0.25 : Math.sqrt(d()) * 0.9, x = bx + Math.cos(a) * q * 1.9, z = bz + Math.sin(a) * q * 1.2; box(g, 0.2, 0.02, 0.15, [0xc8702c, 0xd99a3a, 0xa8482c, 0x8a6a3a][i % 4], x, world.height(x, z) + (q > 0.9 ? 0.1 : 0.03), z, (d() - 0.5) * 0.7, d() * 3, (d() - 0.5) * 0.7); } }), 0, 0, 0, 0);
  const pail = at(group(g => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 14, 1, true), new THREE.MeshLambertMaterial({ color: STEEL, side: THREE.DoubleSide })); m.position.y = 0.14; g.add(m); rod(g, 0.12, 0.02, 0x6b7278, 0, 0.02, 0, 0, 0, 14); }), top.x + 0.05, top.z + 0.35);
  // The pan, on its brick arch by the shack, and what comes off it.
  const pq = PAN(), px = pq.x + 0.4, pz = pq.z - 1.9, pan = at(group(g => { for (let y = 0; y < 5; y++) for (const s of [-1, 1]) box(g, 2.3, 0.13, 0.16, y % 2 ? 0x9a5a48 : 0x8a4c3c, 0, 0.07 + y * 0.14, s * 0.45); box(g, 0.16, 0.7, 0.9, 0x8a4c3c, 1.1, 0.35, 0); box(g, 2.4, 0.05, 1.1, STEEL, 0, 0.73, 0); for (const s of [-1, 1]) { box(g, 2.4, 0.16, 0.04, 0xb4babf, 0, 0.82, s * 0.53); box(g, 0.04, 0.16, 1.1, 0xb4babf, s * 1.18, 0.82, 0); } rod(g, 0.12, 2.2, IRON, 1.05, 1.8, 0, 0, 0, 10); }), px, pz, 0.15); world.addSolid(px, pz, Math.cos(0.15), -Math.sin(0.15), 1.2, 0.6);
  const boil = group(g => { box(g, 2.3, 0.02, 1.0, 0xb8702c, 0, 0.84, 0); box(g, 0.05, 0.4, 0.6, 0xf08a30, -1.0, 0.25, 0); }); pan.add(boil);
  const mist = puffs(6, 0xf4f4f0); scene.add(mist.root);

  // The robot's middle; and what is on the rocket.
  const by = world.height(ROBOT.x, ROBOT.z), brass = valveWheel(); at(brass, ROBOT.x - Math.sin(ROBOT.turn) * 0.44, ROBOT.z - Math.cos(ROBOT.turn) * 0.44, ROBOT.turn, by + 1.15);
  const beret = pancake(0.17); at(beret, ROCKET.x + 0.02, ROCKET.z, 0.5, world.height(ROCKET.x, ROCKET.z) + 2.9); beret.rotation.z = 0.2;

  // The dam. Over the path until there is a pipe through it; and then a duck stands there.
  const dy = Math.max(world.height(DAM.x, DAM.z), world.WATERS[world.waterAt(DAM.x - Math.sin(DAM.yaw) * 6, DAM.z - Math.cos(DAM.yaw) * 6)]?.y ?? 0), D = at(dam(12, 1.35), DAM.x, DAM.z, DAM.yaw, dy + 0.15); world.addSolid(DAM.x, DAM.z, Math.cos(DAM.yaw), -Math.sin(DAM.yaw), 5.6, 0.7);
  const pipe = group(g => { rod(g, 0.11, 3.4, 0x4a5a50, 1.3, 0.34, 0.1, PI / 2 + 0.1, 0, 12); rod(g, 0.085, 0.02, 0x1c2220, 1.3, 0.165, 1.81, PI / 2 + 0.1, 0, 12); }); D.add(pipe);
  const wetMat = new THREE.MeshLambertMaterial({ color: 0x7fb2c4, transparent: true, opacity: 0.75, depthWrite: false }), pour = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 8), wetMat); pour.position.set(1.3, -0.05, 1.95); pour.rotation.x = -0.35; D.add(pour);
  const spill = new THREE.Group(); for (const [x, z, r] of [[-383, 440.6, 1.9], [-379.5, 441.6, 2.3], [-376, 440.9, 1.7], [-380.6, 438.4, 1.5]]) { const geo = new THREE.CircleGeometry(r, 18).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, world.height(x + p.getX(i), z + p.getZ(i)) + 0.05); const m = new THREE.Mesh(geo, wetMat); m.position.set(x, 0, z); spill.add(m); } scene.add(spill);
  const duck = mallard(); at(duck.root ?? duck, -379, 442, 2.2);

  // The room behind the engine: tarred boards, one window up the line, one chair that isn't on it.
  const hut = at(new THREE.Group(), ENGINE.x, ENGINE.z), W = 2.0, H = 2.2, T = 0x4a5a50; hut.add(group(g => {
    for (let i = 0; i < 8; i++) { const c = i % 2 ? T : 0x526458, w = W / 8, x = -W / 2 + w * (i + 0.5); if (i < 2 || i > 5) { box(g, w, H, 0.05, c, x, H / 2, W / 2); box(g, w, H, 0.05, c, x, H / 2, -W / 2); } else { box(g, w, 0.95, 0.05, c, x, 0.475, -W / 2); box(g, w, 0.35, 0.05, c, x, H - 0.175, -W / 2); box(g, w, 0.2, 0.05, c, x, H - 0.1, W / 2); } for (const s of [-1, 1]) box(g, 0.05, H, w, c, s * W / 2, H / 2, x); }
    box(g, W, 0.06, W, WOOD, 0, 0.03, 0); box(g, W + 0.4, 0.07, W + 0.5, 0x3a3f42, 0, H + 0.12, 0, 0.1); box(g, 1.1, 0.05, 0.08, CREAM, 0, 0.95, -W / 2); box(g, 0.04, 0.9, 0.05, CREAM, 0, 1.4, -W / 2);
    for (let i = 0; i < 24; i++) box(g, 0.006, 0.09, 0.012, 0xe8e0cc, -W / 2 + 0.032, 1.5 - Math.floor(i / 12) * 0.16, -0.6 + (i % 12) * 0.09, 0.08); rod(g, 0.012, 0.1, BRASS, W / 2 - 0.07, 1.5, 0.2, 0, PI / 2); for (let i = 0; i < 5; i++) box(g, 0.05, 0.75, 0.1, i % 2 ? CREAM : RED, W / 2 - 0.09, 1.12, i * 0.1);
  })); const inside = liftChair(); inside.position.set(-0.1, 0.05, -0.1); inside.rotation.y = PI; hut.add(inside);
  const door = new THREE.Group(); door.position.set(-W / 4, 0.05, W / 2); hut.add(door); door.add(group(g => { for (let i = 0; i < 4; i++) box(g, W / 8, H - 0.25, 0.05, i % 2 ? 0x8a3a30 : 0x96443a, W / 8 * (i + 0.5), H / 2 - 0.1, 0); rod(g, 0.035, 0.05, BRASS, W / 2 - 0.1, 1.0, 0.04, PI / 2); }));
  world.addSolid(ENGINE.x, ENGINE.z, 1, 0, 1.0, 1.0);

  let open = 0, was = null, turn = 0; const steamAt = V(px, world.height(px, pz) + 1, pz), sp = V(0, 0, 0);
  return t => {
    const dt = Math.min(0.1, Math.max(0, t - (was ?? t))); was = t;
    turn += dt * 1.6; wheel.rotation.x = turn; const hum = mended('loom'); belt.visible = hum; if (hum) shaft.rotation.x = turn * 2.3; L.root.visible = show.loom !== false; if (hum && L.root.visible) { const u = (t % 1.4) / 1.4; L.shed(Math.floor(t / 1.4) % 2 ? 1 : -1); L.beat(Math.max(0, Math.sin(u * PI * 2)) ** 3); }
    flag.visible = asked('blanket'); if (flag.visible) { for (let i = 0; i < fp.count; i++) { const x = fx[i * 3]; fp.setZ(i, Math.sin(x * 4 - t * 5) * 0.13 * x); fp.setY(i, fx[i * 3 + 1] - 0.08 * x * x); } fp.needsUpdate = true; }
    const undone = mended('sap') || stepOf('sap') >= 3; bow.visible = !undone; whole.visible = undone; pail.visible = mended('sap'); boil.visible = mended('sap') || !!show.lit; mist.root.visible = mended('sap');
    if (mist.root.visible) for (let i = 0; i < 6; i++) { const u = (t * 0.14 + i / 6) % 1; sp.set(steamAt.x + Math.sin(i * 2.3 + t * 0.2) * 0.7 + u * 1.2, steamAt.y + u * 5.5, steamAt.z + Math.cos(i * 1.7) * 0.3); mist.set(i, sp, 0.5 * Math.sin(Math.PI * u), 0.9 + u * 2.4); }
    brass.visible = mended('robot') && show.robot !== false; beret.visible = mended('sap') && !asked('oneup');
    const through = mended('lodgers') || stepOf('lodgers') >= 2; pipe.visible = pour.visible = through; spill.visible = !through; (duck.root ?? duck).visible = through && show.duck !== false; if (through) pour.scale.x = pour.scale.z = 1 + 0.12 * Math.sin(t * 9);
    const told = over(state) || !!state.late?.ridgegap; open += ((told ? 1 : 0) - open) * Math.min(1, dt * 1.4); door.rotation.y = -open * 1.9; inside.visible = !told || open < 0.96;
  };
}
