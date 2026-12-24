// Cranberry bogs: a level bed of vines inside a low bank with a ditch round it (Finn, 2026-12-24: "There should be some chill little like
// swamps and bogs and stuff as well, here and there, maybe. If it makes sense. It could be cranberry bogs."). Looks only, but for the berries
// to pick along its bank (forage.js). A bed goes round the year as a real one does: green in summer, wine-red vines from October; from the
// middle of October into November it is flooded for the harvest and the berries, shaken off, float in a red raft inside a yellow boom; in the
// deep of winter it is under ice. A map gives its own as places.bogs (Homespoke); BEDS are those let into maps there already were, on level open
// ground, last of all, so nothing else moves. The months are a real bog's; its sizes are a small one's.
import * as THREE from 'three';
import * as world from './world.js';
import { bogFrame } from './bogland.js';

const TAU = Math.PI * 2, hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const inside = (t, a, b) => t >= a && t < b;
export const stateOf = now => (inside(now.t, 7.5, 8.35) ? 'harvest' : (now.snow > 0.45 && inside(now.t, 9, 12.6)) ? 'ice' : 'vines');

const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const wet = new THREE.MeshPhongMaterial({ color: 0x35566a, specular: 0x8fb0c0, shininess: 90, transparent: true, opacity: 0.86, flatShading: true });
const ice = new THREE.MeshPhongMaterial({ color: 0xcfe0ea, specular: 0xffffff, shininess: 60, flatShading: true });
const C = h => new THREE.Color(h);

// A triangle that faces the sky whichever way round its corners come.
const up = (b, p, q, r, colour, k) => ((q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 0 ? b.tri(p, q, r, colour, k) : b.tri(p, r, q, colour, k));

function builder() {
  const pos = [], col = [];
  return {
    tri(a, b, c, colour, k = 1) { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(colour.r * k, colour.g * k, colour.b * k); },
    quad(a, b, c, d, colour, k = 1) { this.tri(a, b, c, colour, k); this.tri(a, c, d, colour, k); },
    // A box standing at p, turned by a.
    box([x, y, z], w, h, d, a, colour) {
      const s = Math.sin(a), c = Math.cos(a), at = (u, v, e) => [x + c * u * w / 2 + s * v * d / 2, y + e * h, z - s * u * w / 2 + c * v * d / 2], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      q.forEach(([u, v], i) => { const [m, n] = q[(i + 1) % 4]; this.quad(at(u, v, 1), at(m, n, 1), at(m, n, 0), at(u, v, 0), colour, i % 2 ? 0.8 : 0.92); });
      this.quad(...[3, 2, 1, 0].map(i => at(...q[i], 1)), colour, 1.08);
    },
    mesh(material = flat) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material); m.receiveShadow = true;
      return m;
    },
  };
}

// One bed as it is now: { g, raft, bob }.
function drawBed(B, now) {
  const F = bogFrame(B), is = stateOf(now), g = new THREE.Group(), hw = B.w / 2, hd = B.d / 2, top = F.level, b = builder();
  const red = Math.max(0, Math.min(1, (now.t - 6.2) / 1.3)) * (now.t < 12.6 ? 1 : 0) + (now.t < 1.4 ? 1 - now.t / 1.4 : 0);
  const p = (u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; };
  // The vines: a mat in tussocks a hand high, darker in the ditch that runs round inside the bank.
  const GREEN = [C(0x5a8a3e), C(0x66943f), C(0x4f7d3a)], WINE = [C(0x7a2c34), C(0x8c3638), C(0x6a2a34)], SNOW = C(0xe6ebf1), PEAT = C(0x3a2c24), n = Math.max(6, Math.round(B.w / 0.9)), m = Math.max(4, Math.round(B.d / 0.9)), du = (B.w - 2.4) / n, dv = (B.d - 2.4) / m;
  const hump = (i, j) => { const u = -hw + 1.2 + i * du, v = -hd + 1.2 + j * dv, edge = i === 0 || j === 0 || i === n || j === m; return p(u + (edge ? 0 : (hash(i, j) - 0.5) * 0.4), v + (edge ? 0 : (hash(j, i) - 0.5) * 0.4), top - 0.02 + (edge ? -0.04 : 0.06 + 0.16 * hash(i + 3, j * 1.7))); };
  if (is === 'vines') {
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const q = [hump(i, j), hump(i, j + 1), hump(i + 1, j + 1), hump(i + 1, j)], k = Math.floor(hash(i * 3.1, j) * 3), c = GREEN[k].clone().lerp(WINE[k], red).lerp(SNOW, 0.75 * now.snow), lit = 0.86 + 0.26 * hash(i, j * 2.3);
      up(b, q[0], q[1], q[2], c, lit); up(b, q[0], q[2], q[3], c, lit * 0.95);
      if (now.t > 5.6 && now.t < 7.5) for (let f = 0; f < 3; f++) { const u = hash(i + f, j * 1.3), v = hash(j + f, i * 1.9), y = q[0].map((s, e) => s + (q[3][e] - s) * u + (q[1][e] - s) * v), r = 0.035; b.tri([y[0] - r, y[1] + 0.02, y[2]], [y[0] + r * 0.5, y[1] + 0.02, y[2] + r], [y[0] + r * 0.5, y[1] + 0.07, y[2] - r * 0.6], C(0xc81e30), 1.1); }
    }
  }
  // The bank all round, a yard wide and grassy, lying on the ground whatever it does.
  const GRASS = [C(0x6f8f42), C(0x769546)], STRAW = C(0xc0a868), step = 1.3, ring = [];
  const side = (u0, v0, u1, v1, nu, nv) => { const L = Math.hypot(u1 - u0, v1 - v0), k = Math.round(L / step); for (let i = 0; i < k; i++) ring.push([u0 + (u1 - u0) * i / k, v0 + (v1 - v0) * i / k, nu, nv]); };
  side(-hw, -hd, hw, -hd, 0, -1); side(hw, -hd, hw, hd, 1, 0); side(hw, hd, -hw, hd, 0, 1); side(-hw, hd, -hw, -hd, -1, 0);
  const cut = ring.map(([u, v, nu, nv], i) => {
    const [, , pu, pv] = ring[(i + ring.length - 1) % ring.length], [ou, ov] = pu === nu && pv === nv ? [nu, nv] : [nu + pu, nv + pv], crest = top + 0.34 + 0.07 * hash(i, 3), row = (d, y) => p(u + ou * d, v + ov * d, y), gate = row(1.7, 0);
    return [row(-1.05, top - 0.35), row(-0.42, crest), row(0.42, crest), [gate[0], Math.min(crest, world.height(gate[0], gate[2])) - 0.06, gate[2]]];
  });
  cut.forEach((A, i) => { const D = cut[(i + 1) % cut.length], c = GRASS[i % 2].clone().lerp(STRAW, 0.8 * (1 - now.leaves)).lerp(SNOW, 0.85 * now.snow); [PEAT, c, c].forEach((q, j) => b.quad(A[j], A[j + 1], D[j + 1], D[j], q, [0.9, 1.08, 0.95][j])); });
  const floor = [p(-hw, -hd, top - 0.3), p(-hw, hd, top - 0.3), p(hw, hd, top - 0.3), p(hw, -hd, top - 0.3)];
  if (is === 'vines') b.quad(...floor, PEAT, 0.8);
  // The sluice in the bank at one end, boards let down in a slot, and a stack of crates by it.
  const WOOD = C(0x8a6a48), GREY = C(0x9a948a), a = B.a ?? 0;
  for (const s of [-1, 1]) b.box(p(hw + 0.1, s * 0.75, top - 0.3), 0.16, 1.5, 0.16, a, GREY);
  b.box(p(hw + 0.1, 0, top - 0.3), 1.4, is === 'harvest' ? 0.95 : 0.6, 0.08, a + Math.PI / 2, WOOD); b.box(p(hw + 0.1, 0, top + 1.05), 1.8, 0.12, 0.2, a + Math.PI / 2, GREY);
  const crates = p(hw - 1.2, -hd - 0.75, 0), yard = Math.max(world.height(crates[0], crates[2]), top + 0.3);
  if (inside(now.t, 6.4, 9.2)) for (const [i, u, lift] of [[0, 0, 0], [1, 0.62, 0], [2, 0.3, 0.32], [3, 1.24, 0]]) { const [x, z] = F.at(hw - 1.6 - u, -hd - 0.05); b.box([x, yard + lift, z], 0.56, 0.28, 0.4, a + 0.1 * (i - 1) + Math.PI / 2, WOOD); b.box([x, yard + lift + 0.28, z], 0.48, 0.03, 0.33, a + 0.1 * (i - 1) + Math.PI / 2, C(0xc01a2c)); }
  g.add(b.mesh());
  let raft = null;
  if (is !== 'vines') {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(B.w - 0.8, B.d - 0.8).rotateX(-Math.PI / 2), is === 'ice' ? ice : wet);
    const [x, z] = F.at(0, 0); sheet.position.set(x, top + 0.2, z); sheet.rotation.y = a + Math.PI / 2; sheet.receiveShadow = true; g.add(sheet);
  }
  if (is === 'harvest') {
    // The raft: berry against berry, gathered to the sluice end by the boom, and a few that got away.
    const r = builder(), REDS = [C(0xe01c34), C(0xee3048), C(0xcc1830), C(0xf25a68), C(0xb01430)], y = top + 0.22, gather = Math.max(0.42, 0.95 - 0.6 * (now.t - 7.5) / 0.85), s = 0.21;
    const u1 = hw - 0.9, rx = (B.w - 1.8) * gather, inBoom = (u, v) => { const q = (u1 - u) / rx, half = (hd - 0.9) * Math.sqrt(Math.max(0, 1 - Math.max(0, q - 0.35) ** 2 / 0.4225)); return q >= 0 && q <= 1 && Math.abs(v) < half; };
    const berry = (u, v, k, big = 1) => { const q = s * 0.62 * big, t = hash(u, v) * TAU, tip = p(u, v, y + q * 0.42 * (0.7 + 0.6 * hash(v, u))), c = REDS[Math.floor(hash(u * 3, v * 5) * 5)], rim = [0, 1, 2, 3].map(i => p(u + Math.sin(t + i * 1.571) * q, v + Math.cos(t + i * 1.571) * q, y - 0.005)); rim.forEach((e, i) => up(r, e, rim[(i + 1) % 4], tip, c, (i % 2 ? 0.86 : 1.1) * k)); };
    for (let u = u1; u > u1 - rx; u -= s) for (let v = -hd + 0.9; v < hd - 0.9; v += s) if (inBoom(u, v)) berry(u + (hash(u, v * 2) - 0.5) * 0.1, v + (hash(v, u * 2) - 0.5) * 0.1, 0.92 + 0.16 * hash(u * 7, v));
    // Under them more berries, a few deep: red shows between, never water.
    for (let u = u1; u > u1 - rx; u -= 0.9) for (let v = -hd + 0.9; v < hd - 0.9; v += 0.9) { const q = [[u, v], [u, v + 0.9], [u - 0.9, v + 0.9], [u - 0.9, v]]; if (q.every(([m, n]) => inBoom(Math.min(m, u1), Math.min(n, hd - 0.9)))) { const [A, D, E, F4] = q.map(([m, n]) => p(m, n, y + 0.002)); up(r, A, D, E, REDS[2], 0.86 + 0.2 * hash(u, v)); up(r, A, E, F4, REDS[2], 0.86 + 0.2 * hash(v, u)); } }
    for (let i = 0; i < 90; i++) { const u = -hw + 1 + (B.w - 2) * hash(i, 1.7), v = -hd + 1 + (B.d - 2) * hash(i, 9.1); if (!inBoom(u, v)) berry(u, v, 1, 0.8); }
    const BOOM = C(0xf2b01e); let was = null;
    for (let i = 0; i <= 26; i++) { const t = -Math.PI / 2 + Math.PI * i / 26, q = 0.35 + 0.65 * Math.cos(t), at = [u1 - rx * q, Math.sin(t) * (hd - 0.85)]; if (was) { const mu = (at[0] + was[0]) / 2, mv = (at[1] + was[1]) / 2, L = Math.hypot(at[0] - was[0], at[1] - was[1]); r.box(p(mu, mv, y - 0.04), 0.16, 0.14, L * 0.94, a + Math.atan2(at[1] - was[1], at[0] - was[0]), i % 2 ? BOOM : C(0xe89a18)); } was = at; }
    raft = r.mesh(); g.add(raft);
  }
  return { g, raft };
}

// Draws the beds near you, each made again as its season turns, and lets the berries ride the water.
export function createBogs({ scene, look }) {
  const beds = world.BOGS.map(B => ({ B, key: '', drawn: null }));
  let due = 0, t = 0;
  return {
    beds,
    tick(x, z, dt) {
      t += dt;
      for (const e of beds) if (e.drawn?.raft) e.drawn.raft.position.y = 0.012 * Math.sin(t * 1.3 + e.B.x);
      if (!beds.length || (due -= dt) > 0) return;
      due = 0.7;
      for (const e of beds) {
        const far = Math.hypot(e.B.x - x, e.B.z - z), now = look().at(e.B.x, e.B.z), key = far < 260 ? `${Math.round(now.t * 6)}|${stateOf(now)}|${Math.round(now.snow * 4)}` : '';
        if (key === e.key) continue;
        if (e.drawn) { scene.remove(e.drawn.g); e.drawn.g.traverse(o => o.geometry?.dispose()); e.drawn = null; }
        e.key = key;
        if (key) { e.drawn = drawBed(e.B, now); scene.add(e.drawn.g); }
      }
    },
  };
}
