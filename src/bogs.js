// Cranberry bogs: a level bed of vines inside a low bank with a ditch round it (Finn, 2026-12-24: "There should be some chill little like
// swamps and bogs and stuff as well, here and there, maybe. If it makes sense. It could be cranberry bogs."). Looks only, but for the berries
// to pick along its bank (forage.js). A bed goes round the year as a real one does: green in summer, wine-red vines from October; from the
// middle of October into November it is flooded for the harvest and the berries, shaken off, float in a red raft inside a yellow boom; in the
// deep of winter it is under ice. A wild one (Finn, the same night: "they should be a little bit more freeform, and the color should be toned down ... Maybe
// the farm ones are cool in some places for sure") has a wandering edge, a dark eye of open water, and in the wet of October its berries lie in drifts among the vines. A map gives its own as places.bogs (Homespoke); BEDS are those let into maps there already were, on level open
// ground, last of all, so nothing else moves. The months are a real bog's; its sizes are a small one's.
import * as THREE from 'three';
import * as world from './world.js';
import { bogFrame, rim } from './bogland.js';
import { some, wholly } from './bits.js';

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
    mesh(material) { return wholly(this.meshSteps(material)); },
    *meshSteps(material = flat) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); yield; g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); yield;
      g.computeVertexNormals(); yield; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material); m.receiveShadow = true;
      return m;
    },
  };
}

// How thick the berries or the vines lie at (u, v): slow swells, 0 to 1.
const drift = (u, v, p) => 0.5 + 0.27 * Math.sin(u * 0.55 + p + 1.3 * Math.sin(v * 0.4 + p)) + 0.23 * Math.sin(v * 0.8 - u * 0.3 + p * 2.1);
const REDS = [C(0xb03a42), C(0xa33038), C(0x932a34), C(0xc05c5c), C(0x842832), C(0xc98a72)], DEEP = [C(0x8a2a34), C(0x7c2630)];   // ripe to pale: no two berries in a bog are one red
const GREEN = [C(0x5a8a3e), C(0x66943f), C(0x4f7d3a)], WINE = [C(0x74363a), C(0x84433e), C(0x6a4038)], SNOW = C(0xe6ebf1), PEAT = C(0x3a2c24), GRASS = [C(0x6f8f42), C(0x769546)], STRAW = C(0xc0a868);

// One bed as it is now: { g, raft }. In steps (bits.js): one with its berries afloat is 40 ms and more.
function* drawBed(B, now) {
  const F = bogFrame(B), is = stateOf(now), g = new THREE.Group(), hw = B.w / 2, hd = B.d / 2, top = F.level, b = builder(), wild = !!B.wild, seed = B.x * 0.31 + B.z * 0.17, a = B.a ?? 0;
  const red = Math.max(0, Math.min(1, (now.t - 6.2) / 1.3)) * (now.t < 12.6 ? 1 : 0) + (now.t < 1.4 ? 1 - now.t / 1.4 : 0);
  const p = (u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; };
  // A spot of the bed from its place in a square, -1 to 1 each way: a farm's bed is that square; a wild one's edge is its rim.
  const spot = (s, t, inset) => { if (!wild) return [s * (hw - inset), t * (hd - inset)]; const k = Math.max(Math.abs(s), Math.abs(t)), [u, v] = rim(B, Math.atan2(s, t), -inset); return [u * k, v * k]; };
  // The eye of a wild bog: open water that never grew over.
  const eye = (u, v) => wild && Math.hypot((u + hw * 0.22) / 1.5, v - hd * 0.1) < hd * 0.3 + 0.35 * Math.sin(Math.atan2(u + hw * 0.22, v) * 3 + seed);
  const flooded = is !== 'vines', vines = wild ? is !== 'ice' : !flooded;
  // The vines: a mat in tussocks a hand high, darker in the ditch that runs round inside the bank.
  if (vines) {
    const n = Math.max(6, Math.round(B.w / 0.9)), m = Math.max(4, Math.round(B.d / 0.9));
    const hump = (i, j) => { const edge = i === 0 || j === 0 || i === n || j === m, [u, v] = spot(i / n * 2 - 1, j / m * 2 - 1, wild ? 0.5 : 1.2), jog = edge ? 0 : 0.4; return p(u + (hash(i, j) - 0.5) * jog, v + (hash(j, i) - 0.5) * jog, top - 0.02 + (edge ? -0.04 : 0.06 + 0.16 * hash(i + 3, j * 1.7))); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      if (!j) yield;
      const [u, v] = spot((i + 0.5) / n * 2 - 1, (j + 0.5) / m * 2 - 1, 0.5);
      if (eye(u, v)) continue;
      const q = [hump(i, j), hump(i, j + 1), hump(i + 1, j + 1), hump(i + 1, j)], k = Math.floor(hash(i * 3.1, j) * 3), c = GREEN[k].clone().lerp(WINE[k], red * (wild ? 0.45 + 0.55 * drift(u, v, seed) : 1)).lerp(SNOW, 0.75 * now.snow), lit = 0.86 + 0.26 * hash(i, j * 2.3);
      up(b, q[0], q[1], q[2], c, lit); up(b, q[0], q[2], q[3], c, lit * 0.95);
      if (now.t > 5.6 && now.t < 7.5) for (let f = 0; f < 3; f++) { const u = hash(i + f, j * 1.3), v = hash(j + f, i * 1.9), y = q[0].map((s, e) => s + (q[3][e] - s) * u + (q[1][e] - s) * v), r = 0.035; b.tri([y[0] - r, y[1] + 0.02, y[2]], [y[0] + r * 0.5, y[1] + 0.02, y[2] + r], [y[0] + r * 0.5, y[1] + 0.07, y[2] - r * 0.6], REDS[f], 1.1); }
    }
  }
  // The bank all round, grassy, lying on the ground whatever it does: a yard wide and even on a farm, a low uneven lip round a wild one.
  const ring = [];
  if (wild) { const k = Math.round((B.w + B.d) * 1.5 / 1.2); for (let i = 0; i < k; i++) { const t = i / k * TAU, [u, v] = rim(B, t), [u0, v0] = rim(B, t - 0.05), [u1, v1] = rim(B, t + 0.05), L = Math.hypot(u1 - u0, v1 - v0); ring.push([u, v, -(v1 - v0) / L, (u1 - u0) / L]); } }
  else {
    const side = (u0, v0, u1, v1, nu, nv) => { const L = Math.hypot(u1 - u0, v1 - v0), k = Math.round(L / 1.3); for (let i = 0; i < k; i++) ring.push([u0 + (u1 - u0) * i / k, v0 + (v1 - v0) * i / k, nu, nv]); };
    side(-hw, -hd, hw, -hd, 0, -1); side(hw, -hd, hw, hd, 1, 0); side(hw, hd, -hw, hd, 0, 1); side(-hw, hd, -hw, -hd, -1, 0);
  }
  if (wild && ring[0][2] * ring[0][0] + ring[0][3] * ring[0][1] < 0) for (const r of ring) { r[2] *= -1; r[3] *= -1; }   // outward
  const cut = ring.map(([u, v, nu, nv], i) => {
    const [, , pu, pv] = ring[(i + ring.length - 1) % ring.length], [ou, ov] = wild || (pu === nu && pv === nv) ? [nu, nv] : [nu + pu, nv + pv], low = hash(i, 3), crest = top + (wild ? 0.17 + 0.1 * low : 0.34 + 0.07 * low), out = wild ? 1.9 + 1.4 * hash(i, 8) : 1.7;
    const row = (d, y) => p(u + ou * d, v + ov * d, y), gate = row(out, 0), lip = wild ? 0.2 + 0.4 * hash(i, 5) : 0.42;
    return [row(wild ? -0.75 : -1.05, top - 0.35), row(-lip, crest), row(lip, crest), [gate[0], Math.min(crest, world.height(gate[0], gate[2])) - 0.06, gate[2]]];
  });
  const sod = (k, i) => GRASS[k].clone().lerp(STRAW, Math.min(1, 0.8 * (1 - now.leaves) + (wild ? 0.35 * hash(i, 2) + 0.25 * red : 0))).lerp(SNOW, 0.85 * now.snow);
  cut.forEach((A, i) => { const D = cut[(i + 1) % cut.length], c = sod(i % 2, i); [wild ? PEAT.clone().lerp(c, 0.35) : PEAT, c, c].forEach((q, j) => { const k = [0.9, 1.08, 0.95][j]; up(b, A[j], A[j + 1], D[j + 1], q, k); up(b, A[j], D[j + 1], D[j], q, k); }); });
  // A sheet from edge to edge: the peat under it all, and the water or the ice.
  const sheet = (out, y, inset, c, k) => { const mid = p(0, 0, y), edge = wild ? ring.map((_, i) => p(...rim(B, i / ring.length * TAU, -inset), y)) : [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([s, t]) => p(s * (hw - inset), t * (hd - inset), y)); edge.forEach((e, i) => up(out, mid, e, edge[(i + 1) % edge.length], c, k)); };
  sheet(b, top - 0.3, 0, PEAT, 0.8);
  if (!wild) {
    // The sluice in the bank at one end, boards let down in a slot, and a stack of crates by it.
    const WOOD = C(0x8a6a48), GREY = C(0x9a948a);
    for (const s of [-1, 1]) b.box(p(hw + 0.1, s * 0.75, top - 0.3), 0.16, 1.5, 0.16, a, GREY);
    b.box(p(hw + 0.1, 0, top - 0.3), 1.4, is === 'harvest' ? 0.95 : 0.6, 0.08, a + Math.PI / 2, WOOD); b.box(p(hw + 0.1, 0, top + 1.05), 1.8, 0.12, 0.2, a + Math.PI / 2, GREY);
    const crates = p(hw - 1.2, -hd - 0.75, 0), yard = Math.max(world.height(crates[0], crates[2]), top + 0.3);
    if (inside(now.t, 6.4, 9.2)) for (const [i, u, lift] of [[0, 0, 0], [1, 0.62, 0], [2, 0.3, 0.32], [3, 1.24, 0]]) { const [x, z] = F.at(hw - 1.6 - u, -hd - 0.05); b.box([x, yard + lift, z], 0.56, 0.28, 0.4, a + 0.1 * (i - 1) + Math.PI / 2, WOOD); b.box([x, yard + lift + 0.28, z], 0.48, 0.03, 0.33, a + 0.1 * (i - 1) + Math.PI / 2, REDS[1]); }
  }
  yield;
  g.add(yield* b.meshSteps());
  let raft = null;
  const level = wild && is !== 'ice' ? top + (flooded ? 0.1 : -0.04) : top + 0.2;   // a wild one's water stands among its vines, tussocks out of it
  if (flooded || wild) { const w = builder(); sheet(w, level, wild ? 0.2 : 0.4, C(0xffffff), 1); g.add(w.mesh(is === 'ice' ? ice : wet)); }
  if (is === 'harvest') {
    const r = builder(), y = level + 0.02, s = 0.21;
    const gather = Math.max(0.42, 0.95 - 0.6 * (now.t - 7.5) / 0.85), u1 = hw - 0.9, rx = (B.w - 1.8) * gather;
    // On a farm the raft is gathered to the sluice end by a boom, with leads of water through it; in a wild one the wind has laid it in drifts.
    const thick = wild ? (u, v) => { const t = Math.atan2(u / B.w, v / B.d); return Math.hypot(u, v) < Math.hypot(...rim(B, t, -0.7)) ? drift(u, v, seed) + 0.012 * u - 0.36 : 0; }
      : (u, v) => { const q = (u1 - u) / rx, half = (hd - 0.9) * Math.sqrt(Math.max(0, 1 - Math.max(0, q - 0.35) ** 2 / 0.4225)); return q >= 0 && q <= 1 && Math.abs(v) < half ? drift(u, v, seed) + 0.34 - 0.3 * q : 0; };
    const berry = (u, v, k, big = 1) => { const q = s * 0.62 * big, t = hash(u, v) * TAU, tip = p(u, v, y + q * 0.42 * (0.7 + 0.6 * hash(v, u))), c = REDS[Math.floor(hash(u * 3, v * 5) ** 1.3 * 6)], rims = [0, 1, 2, 3].map(i => p(u + Math.sin(t + i * 1.571) * q, v + Math.cos(t + i * 1.571) * q, y - 0.005)); rims.forEach((e, i) => up(r, e, rims[(i + 1) % 4], tip, c, (i % 2 ? 0.86 : 1.1) * k)); };
    for (let u = u1; u > -hw + 0.6; u -= s, yield) for (let v = -hd + 0.6; v < hd - 0.6; v += s) if (thick(u, v) > 0.45 * hash(u * 5, v * 7)) berry(u + (hash(u, v * 2) - 0.5) * 0.1, v + (hash(v, u * 2) - 0.5) * 0.1, 0.88 + 0.22 * hash(u * 7, v));
    // Under them more berries, a few deep: where they lie thick, dark red shows between, not water.
    const D = 0.45;
    for (let u = u1; u > -hw + 0.6; u -= D, yield) for (let v = -hd + 0.6; v < hd - 0.6; v += D) { const q = [[u, v], [u, v + D], [u - D, v + D], [u - D, v]]; if (q.every(([m, n]) => thick(m, n) > 0.3)) { const [A, E, G, H] = q.map(([m, n]) => p(m, n, y + 0.002)); up(r, A, E, G, DEEP[0], 0.86 + 0.2 * hash(u, v)); up(r, A, G, H, DEEP[1], 0.86 + 0.2 * hash(v, u)); } }
    for (let i = 0; i < 90; i++) { const [u, v] = spot(2 * hash(i, 1.7) - 1, 2 * hash(i, 9.1) - 1, 1); if (!(thick(u, v) > 0)) berry(u, v, 1, 0.8); }
    if (!wild) {
      const BOOM = C(0xd8a02c); let was = null;
      for (let i = 0; i <= 26; i++) { const t = -Math.PI / 2 + Math.PI * i / 26, q = 0.35 + 0.65 * Math.cos(t), at = [u1 - rx * q, Math.sin(t) * (hd - 0.85)]; if (was) { const mu = (at[0] + was[0]) / 2, mv = (at[1] + was[1]) / 2, L = Math.hypot(at[0] - was[0], at[1] - was[1]); r.box(p(mu, mv, y - 0.04), 0.16, 0.14, L * 0.94, a + Math.atan2(at[1] - was[1], at[0] - was[0]), i % 2 ? BOOM : C(0xcc9226)); } was = at; }
    }
    raft = yield* r.meshSteps(); g.add(raft);
  }
  return { g, raft };
}

// Draws the beds near you, each made again as its season turns, and lets the berries ride the water.
export function createBogs({ scene, look }) {
  const beds = world.BOGS.map(B => ({ B, key: '', drawn: null }));
  let due = 0, t = 0;
  const away = e => { if (!e.drawn) return; scene.remove(e.drawn.g); e.drawn.g.traverse(o => o.geometry?.dispose()); e.drawn = null; };
  return {
    beds,
    tick(x, z, dt) {
      t += dt;
      for (const e of beds) if (e.drawn?.raft) e.drawn.raft.position.y = 0.012 * Math.sin(t * 1.3 + e.B.x);
      // (What was there stays till the new one is ready.)
      for (const e of beds) { const s = e.steps && some(e.steps); if (!s) continue; e.steps = null; away(e); e.drawn = s.value; scene.add(e.drawn.g); }
      if (!beds.length || (due -= dt) > 0) return;
      due = 0.7;
      for (const e of beds) {
        const far = Math.hypot(e.B.x - x, e.B.z - z), now = look().at(e.B.x, e.B.z), key = far < 260 ? `${Math.round(now.t * 6)}|${stateOf(now)}|${Math.round(now.snow * 4)}` : '';
        if (key === e.key) continue;
        e.key = key;
        if (key) e.steps = drawBed(e.B, now); else { e.steps = null; away(e); }
      }
    },
  };
}
