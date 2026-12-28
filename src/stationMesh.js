// The stations and their railways, drawn (stations.js says where everything is; Finn, 2026-12-28: "make them wonderful. styles that match towns"). Each station is one mesh made with the houses' builder
// (homeMesh.js Kit), so its windows and lamps come on at dusk and snow lies on its roof, and one more for what is written on it. The railway is a mesh for every 200 m, seen as far off as the sea is
// (userData.far), and simpler the further out it is. Looks only.
//
// What each island's looks like is in depots.js; what they are made of in stationKit.js. stationFor(id) gives one by itself, for another scene.
import * as THREE from 'three';
import { Kit, rgb, IRON, WOOD } from './homeMesh.js';
import { halos, pools } from './homeCountry.js';
import { DEPOTS } from './depots.js';
import { clock, platform, signal, lampPost, seat, flowers } from './stationKit.js';
import { RAILS, HOUSES, BAYS, BAY, bayOf, TRACK_B, HALF_WIDE, onRails, frameOf, placeOf, levels, floorY } from './stations.js';

const RAIL = 0x8d9298, SLEEPER = 0x5b4636, BALLAST = 0x8c8375, BLACK = 0x0c0d10;

export const hasDepot = id => !!DEPOTS[id];

// One island's station by itself, round (0, 0, 0): its house, the platform and its roof, the sign. ys: each 2 m of the platform's own level, where the ground isn't flat; post: the ground at the signal.
export function stationFor(id, { ys = null, name = '', exit = 1, post = 0 } = {}) {
  const D = DEPOTS[id]; if (!D) return null;
  const B = bayOf(id), H = HOUSES[id], k = new Kit(id.length * 7 + id.charCodeAt(0)), Y = ys ?? Array((B.a1 - B.a0) / 2).fill(0), left = H && H.a0 < 0, up = left ? Y[0] : Y.at(-1), at = D.signAt ?? -7.5;
  platform(k, Y, D.platform, { a0: B.a0, edge: D.edge, from: left ? H.a0 : B.a0, to: H && !left ? H.a1 : B.a1 });
  k.at(0, up, 0, 0, () => { D.draw(k, H); });
  signal(k, exit * (B.start - 2.5), 8.9, 0xe9e5da, { y: post });
  for (const x of [at - 1.8, at + 1.8]) { k.box(0.12, 3.55, 0.12, D.rim, x, 0.975, 0.4, 'd'); k.blob(x, 2.8, 0.4, 0.1, 0.1, D.rim, 0, 6); } k.box(3.7, 0.8, 0.07, D.rim, at, 2.3, 0.4);
  for (const w of k.windows) w.evening = 1;
  const g = k.build(); g.userData.mesh.castShadow = true;
  g.add(boards(D, name, H, at)); return g;
}
// What is written: the name on both sides of the sign, and over the way in.
function boards(D, name, H, at) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const q = c.getContext('2d'), [ground, ink, font] = D.sign;
  q.fillStyle = ground; q.fillRect(0, 0, 512, 96); q.strokeStyle = ink; q.lineWidth = 3; q.strokeRect(7, 7, 498, 82); q.fillStyle = ink; q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(name, 256, 51, 470);
  const flat = [[3.56, 0.67, at, 2.3, 0.44, 0], [3.56, 0.67, at, 2.3, 0.36, Math.PI], ...(H && !D.quiet ? [[3, 0.56, (H.a0 + H.a1) / 2, D.over ?? 2.86, H.b0 - (D.out ?? 0.16), Math.PI]] : [])].map(([w, h, x, y, z, yaw]) => new THREE.PlaneGeometry(w, h).rotateY(yaw).translate(x, y, z).toNonIndexed());
  const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(flat.flatMap(f => [...f.attributes[k].array]), n));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t })); m.matrixAutoUpdate = false; return m;
}

// ---- the railway ----
const WORKS = {                                         // colours: [what holds it up, a second, the deck]
  timber: [0x7d6a55, 0x6a5947, 0x9b8a72], stone: [0x9d978a, 0xb7b0a0, 0x8b8578], iron: [0x55706c, 0x455c59, 0x8f897c], concrete: [0xd8cfbd, 0xc6bca9, 0xb8ae9c],
};
const OWN = { volcano: [0x4a4548, 0x6a6163, 0x4f4a4c], strade: [0xc4ab86, 0xdccaa8, 0xb39c7a], driftless: [0x8f918c, 0xaeb0a8, 0x85867f], ridgegap: [0x8f4a3a, 0xc3b8a2, 0x8b8578], dropout: [0xe6dac2, 0xf1e8d4, 0xb8ae9c], wheelhouse: [0x7f8a86, 0xd8cfb9, 0x8f897c], harvard: [0x3d4446, 0x565f60, 0x8f8b84], fellsisland: [0x4d6b62, 0x3f584f, 0x8f897c] };
const PORTAL = { redwood: 'log', volcano: 'lava' };
// at(s): the middle of the line; before 0 it is the straight track past the platform.
function trackOf(world, STATION, R = RAILS) {
  const bare = (x, z) => world.height(x, z, false), at = frameOf(STATION), e = R.exit, ex = at(e, 0)[0] - at(0, 0)[0], ez = at(e, 0)[1] - at(0, 0)[1];
  // Into a hill it is drawn over the last of the hill's foot: how far up, at every step of the line, so that rails, sleepers and bed bend together.
  const lift = R.pts.map((p, k) => { let up = 0; if (R.portal && p.s > R.portal.s - 12 && p.s < R.portal.s + 6) for (let d = -4; d <= 4; d++) { const q = onRails(Math.max(0, p.s + d)); if (p.s + d < R.portal.s + 3) for (const v of [-1.5, 0, 1.5]) up = Math.max(up, bare(q[0] - q[4] * v, q[1] + q[3] * v) - q[2] + 0.04); } return Math.min(0.9, up); });
  return s => {
    if (s >= 0 && R.pts.length) { const q = onRails(s), f = Math.min(lift.length - 1.001, s / R.step), k = Math.floor(f); q[2] += lift[k] + (lift[k + 1] - lift[k]) * (f - k); return q; }
    const [x, z] = at(e * (BAY.start + s), TRACK_B), y = bare(x, z), f = Math.max(0, 1 + s / 4); return [x, z, y + ((R.pts[0]?.y ?? y) - y) * f, ex, ez];
  };
}
function railway(world, STATION, id) {
  const R = RAILS ?? { pts: [], piers: [], open: 0, step: 4, exit: 1, works: 'iron' }, bare = (x, z) => world.height(x, z, false), out = [];
  const S0 = -(BAY.start + BAY.back), T = trackOf(world, STATION, R);
  const P = (s, v, y) => { const [x, z, h, ux, uz] = T(s); return [x - uz * v, h + y, z + ux * v]; };
  let k = null; const [W1, W2, DECK] = OWN[id] ?? WORKS[R.works], open = R.open, near = 620, far = 1250;
  const bar = (s0, s1, v0, v1, lo, hi, c, { ends = false, under = true, lo1 = lo } = {}) => {
    const A = [P(s0, v0, lo), P(s0, v1, lo), P(s0, v1, hi), P(s0, v0, hi)], B = [P(s1, v0, lo1), P(s1, v1, lo1), P(s1, v1, hi), P(s1, v0, hi)];
    k.quad(A[3], A[2], B[2], B[3], c); k.quad(A[1], B[1], B[2], A[2], c); k.quad(B[0], A[0], A[3], B[3], c); if (under) k.quad(A[1], A[0], B[0], B[1], rgb(c, 0.6));
    if (ends) { k.quad(A[0], A[1], A[2], A[3], c); k.quad(B[1], B[0], B[3], B[2], c); }
  };
  const seg = k0 => R.pts[Math.min(R.pts.length - 1, Math.max(0, Math.round(k0 / R.step)))];
  const bent = p => {                                   // what stands under one place, drawn in its own frame: z along the line
    const [x, z, y, ux, uz] = T(p.s), lo = p.g - y - (p.wet ? 0 : 0.8), simple = p.s > near;
    k.at(x, y, z, Math.atan2(ux, uz), () => {
      const top = -0.55;
      if (R.works === 'timber') {
        for (const v of simple ? [-1.2, 1.2] : [-1.25, 0, 1.25]) k.rod([v * (1 - 0.14 * lo / 3), lo, 0], [v, top, 0], 0.17, 0.15, simple ? 4 : 5, rgb(W1, 0.85 + k.r() * 0.3), false);
        k.box(3.7, 0.28, 0.3, W2, 0, top + 0.02, 0);
        if (!simple) { const m = Math.max(lo + 0.9, p.wet ? -(p.y - (p.g + 4)) + 0.45 : lo + 0.9); for (const s of [-1, 1]) k.bar([-1.5 * s, m, 0.17 * s], [1.3 * s, top - 0.15, 0.17 * s], 0.13, rgb(W2, 1.1)); }
      } else if (R.works === 'iron') {
        for (const v of [-1.25, 1.25]) { k.rod([v * 1.15, lo, 0], [v, top - 0.2, 0], 0.2, 0.17, 7, W1, false); if (!simple) k.rod([v, top - 0.5, 0], [v, top - 0.3, 0], 0.3, 0.3, 7, W1); }
        k.box(3.6, 0.35, 0.4, W2, 0, top - 0.05, 0); if (!simple) for (const s of [-1, 1]) k.bar([-1.4 * s, Math.max(lo, -4) * 0.8, 0.02 * s], [1.25 * s, top - 0.3, 0.02 * s], 0.07, W2);
      } else if (R.works === 'concrete') { k.box(1.3, -0.9 - lo, 0.7, W1, 0, (lo - 0.9) / 2, 0, 'ud'); const F = [[-1.9, -0.6], [1.9, -0.6], [0.65, -1.7], [-0.65, -1.7]]; for (const [z0, s] of [[0.35, 1], [-0.35, -1]]) k.poly((s > 0 ? [F[3], F[2], F[1], F[0]] : F).map(([a, b]) => [a, b, z0]), W1); for (const s of [-1, 1]) { const q = [[s * 0.65, -1.7, 0.35], [s * 0.65, -1.7, -0.35], [s * 1.9, -0.6, -0.35], [s * 1.9, -0.6, 0.35]]; k.poly(s > 0 ? q : q.reverse(), rgb(W1, 0.9)); } }
    });
  };
  // Stone: a pier, and an arch to the next one.
  const arches = (from, to) => {
    const half = HALF_WIDE + 0.25, top = -0.3, Q = R.piers.filter(p => p.s >= from && p.s < to);
    for (const p of Q) {
      const lo = p.g - p.y - 0.8, c = rgb(W1, 0.92 + k.r() * 0.16); bar(p.s - 0.9, p.s + 0.9, -half, half, lo, top, c, { ends: true, under: false }); if (p.s < far) bar(p.s - 1.1, p.s + 1.1, -half - 0.2, half + 0.2, lo, (p.wet ? p.g + 4 : p.g) - p.y + 0.7, W2, { ends: true, under: false });
      const q = R.piers.find(o => o.s > p.s); if (!q || q.s - p.s > BAYS.stone + 1) continue;
      const s0 = p.s + 0.9, s1 = q.s - 0.9, N = p.s < near ? 12 : p.s < far ? 7 : 4, foot = Math.max(p.wet ? p.g + 4 - p.y : p.g - p.y, q.wet ? q.g + 4 - q.y : q.g - q.y) + 0.25, rise = Math.min((s1 - s0) / 2, top - 0.5 - foot);
      const arch = i => { const u = i / N * 2 - 1; return rise < 0.5 ? foot - 3 : top - 0.5 - rise * (1 - Math.sqrt(Math.max(0, 1 - u * u))); };
      for (let i = 0; i < N; i++) {
        const a = s0 + (s1 - s0) * i / N, b = s0 + (s1 - s0) * (i + 1) / N, ya = arch(i), yb = arch(i + 1);
        k.quad(P(a, half, ya), P(b, half, yb), P(b, half, top), P(a, half, top), c); k.quad(P(b, -half, yb), P(a, -half, ya), P(a, -half, top), P(b, -half, top), c);
        if (rise >= 0.5) { k.quad(P(a, half, ya), P(a, -half, ya), P(b, -half, yb), P(b, half, yb), rgb(W1, 0.55)); if (p.s < far) for (const s of [-1, 1]) { const o = s * (half + 0.05), q4 = [P(a, o, ya), P(b, o, yb), P(b, o, yb + 0.4), P(a, o, ya + 0.4)]; k.quad(...(s > 0 ? q4 : [q4[1], q4[0], q4[3], q4[2]]), rgb(W2, i % 2 ? 0.96 : 1.08)); } }
      }
    }
  };
  const beside = new Set(); for (let i = 0, j; i < R.pts.length; i = j + 1) { for (j = i; R.pts[j]?.path; j++); if (j - i > 3) for (let k = i; k < j; k++) beside.add(R.pts[k]); }      // where it runs along a way and not over it: sleepers there, no planks
  // The line itself from s0 to s1.
  const line = (s0, s1) => {
    const step = R.step;
    for (let a = s0; a < s1 - 0.01; a += step) {
      const b = Math.min(s1, a + step), p = seg((a + b) / 2), up = a >= 0 && p?.fall > 1.3, stone = R.works === 'stone', fine = a < near;
      const crossing = a >= 0 && p.path && !up && !beside.has(p);
      if (up) {
        bar(a, b, -HALF_WIDE - (stone ? 0.25 : 0), HALF_WIDE + (stone ? 0.25 : 0), stone ? -0.32 : -0.06, 0.08, DECK);
        if (R.works === 'timber') for (const v of [-0.85, 0.85]) bar(a, b, v - 0.14, v + 0.14, -0.42, -0.06, W2, {}); else if (R.works === 'iron') for (const v of [-1.5, 1.5]) bar(a, b, v - 0.1, v + 0.1, -0.75, -0.06, W2); else if (R.works === 'concrete') for (const v of [-0.9, 0.9]) bar(a, b, v - 0.3, v + 0.3, -0.75, -0.06, W1);
        if (fine && !stone) for (let s = a + 0.02, n = 0; s < b - 0.05; s += 1, n++) bar(s, Math.min(b, s + 0.94), -HALF_WIDE - 0.05, HALF_WIDE + 0.05, 0.075, 0.1, rgb(DECK, 0.86 + ((n * 7 + (a | 0)) % 5) * 0.07), { under: false });
        const stage = R.seat && b > R.seat - 5.2 && a < R.seat + 5.2, walk = R.seat && a < R.seat + 4;
        if (a < far) for (const s of [-1, 1]) {
          const v = s * HALF_WIDE;
          if (stone) { bar(a, b, Math.min(v, v + s * 0.25), Math.max(v, v + s * 0.25), 0.05, 0.62, W1, { under: false }); bar(a, b, Math.min(v - s * 0.05, v + s * 0.32), Math.max(v - s * 0.05, v + s * 0.32), 0.62, 0.72, W2, { under: false }); }
          else if (!(stage && s < 0 && Math.abs((a + b) / 2 - R.seat) < 3.2)) { bar(a, b, v - 0.09, v + 0.09, 0.08, 0.3, W2, { under: false }); if (walk) { bar(a, b, v - 0.045, v + 0.045, 0.98, 1.06, W1); bar(a, b, v - 0.03, v + 0.03, 0.6, 0.66, W1); for (const q of [a, a + step / 2]) bar(q, q + 0.09, v - 0.05, v + 0.05, 0.08, 1, W1, { under: false }); } }
        }
      } else {
        const lo = a >= 0 ? Math.min(-0.15, p.low - p.y - 0.4) : -0.35;
        if (!crossing) bar(a, b, -1.45, 1.45, lo, a >= 0 && p.fall > 0.35 ? 0.0 : 0.02, a >= 0 && p.fall > 0.5 ? W1 : BALLAST, { under: false });
        else bar(a, b, -1.7, 1.7, -0.2, 0.1, 0x8a745a, { under: false });
      }
      if (fine && !crossing) for (let s = a + 0.1; s < b - 0.05; s += 0.8) bar(s, s + 0.24, -1.25, 1.25, up ? 0.08 : 0.0, up ? 0.13 : 0.09, rgb(SLEEPER, 0.9 + ((s * 13 | 0) % 4) * 0.07), { ends: true, under: false });
      if (a < far) for (const v of [-0.72, 0.72]) bar(a, b, v - 0.045, v + 0.045, 0.08, up ? 0.23 : 0.21, RAIL, { under: false });
    }
  };
  // A roof of its own over the first water it crosses, like the island's road bridges.
  const over = DEPOTS[id].cover, wet = over ? R.pts.filter(p => p.wet && p.s < 200).map(p => p.s) : [], cover = wet.length ? [Math.min(...wet) - 7, Math.max(...wet) + 7] : null;
  function house(s0, s1) {
    const n = Math.round((s1 - s0) / 0.4), w = (s1 - s0) / n, V = 2.25, E = 4.98, white = 0xf4efe2;
    for (let i = 0; i < n; i++) { const a = s0 + i * w, gap = i % 12 > 7 && i > 5 && i < n - 6, c = rgb(over, 0.9 + (i * 7 % 4) * 0.05); for (const s of [-1, 1]) { const v = s * V, b = (lo, hi) => bar(a, a + w - 0.015, Math.min(v, v + s * 0.07), Math.max(v, v + s * 0.07), lo, hi, c, { under: false }); if (gap) { b(-0.5, 1.9); b(3.2, E); } else b(-0.5, E); } }
    for (const s of [-1, 1]) { bar(s0, s1, s * 2.15 - 0.09, s * 2.15 + 0.09, E - 0.1, E + 0.12, W2); for (let i = 0; i <= 8; i++) { const a = s0 + (s1 - s0) * i / 8; bar(a - 0.1, a + 0.1, s * 2.12 - 0.08, s * 2.12 + 0.08, 0, E, W2, { ends: true }); } }
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) for (let j = 0; j < 5; j++) { const a = s0 - 0.7 + i * (s1 - s0 + 1.4) / 24, b = a + (s1 - s0 + 1.4) / 24, v0 = 2.85 * (1 - j / 5), v1 = 2.85 * (1 - (j + 1) / 5), Y = v => 6.55 - v * 0.72, q = [P(a, s * v0, Y(v0)), P(b, s * v0, Y(v0)), P(b, s * v1, Y(v1)), P(a, s * v1, Y(v1))], c = rgb(0x5d6470, 0.88 + ((i * 3 + j * 5) % 5) * 0.06); k.quad(...(s > 0 ? q : q.slice().reverse()), c); k.quad(...(s > 0 ? q.slice().reverse() : q), rgb(W2, 0.7)); }
    for (const [s, d] of [[s0, -1], [s1, 1]]) { const g = [[V, E], [0, 6.35], [-V, E], [-V, 4.2], [-1.6, 4.6], [1.6, 4.6], [V, 4.2]], q = g.map(([v, y]) => P(s + d * 0.02, v, y)), F = [[0, 1, 5], [1, 2, 4], [1, 4, 5], [2, 3, 4], [0, 5, 6]]; for (const t of F) { k.poly(t.map(i => q[i]), over); k.poly(t.map(i => q[i]).reverse(), rgb(over, 0.85)); } for (const v of [-V, V]) bar(s - 0.12, s + 0.12, v - 0.14, v + 0.14, -0.5, 4.75, white, { ends: true }); }
    const [x, z, y, ux, uz] = T((s0 + s1) / 2); k.at(x, y, z, Math.atan2(ux, uz), () => { for (const u of [-1, 1]) k.lamp(0, 4.6, u * (s1 - s0) * 0.4, { size: 0.2, tall: 0.26, reach: 5 }); });
  }
  const done = (cast, mirror) => { const g = k.build({ cast }), m = g.userData.mesh; m.geometry.computeBoundingSphere(); m.userData.far = true; m.geometry.boundingSphere.radius += 1; g.userData.over = mirror; out.push(g); };
  const CHUNK = 200;
  for (let c0 = S0; c0 < open; c0 = c0 < 0 ? CHUNK / 2 : c0 + CHUNK) {
    const c1 = Math.min(open, c0 < 0 ? CHUNK / 2 : c0 + CHUNK);
    k = new Kit(c0 + 41); line(c0, c1); if (R.portal && c1 === open) line(open, open + 1.5);
    if (R.works === 'stone') arches(c0, c1); else for (const p of R.piers) if (p.s >= c0 && p.s < c1 && (p.s < near || R.piers.indexOf(p) % (p.s < far ? 2 : 4) === 0)) bent(p);
    if (c0 < 0) {                                       // the buffer at the end the rails don't leave by
for (const [q, d] of R.pts.length ? [[S0, 1]] : [[S0, 1], [0, -1]]) { const B = (u0, u1, ...more) => bar(q + Math.min(u0 * d, u1 * d), q + Math.max(u0 * d, u1 * d), ...more, { ends: true }); for (const v of [-0.8, 0.8]) B(-0.5, -0.25, v - 0.1, v + 0.1, -0.3, 1, W2); B(-0.35, -0.1, -1.25, 1.25, 0.72, 1.05, 0xb83a2e); for (const v of [-0.75, 0.75]) B(-0.1, 0.12, v - 0.14, v + 0.14, 0.76, 1.01, IRON); }
    }
    for (let s = Math.max(20, Math.ceil(c0 / 40) * 40); s < c1 && s < 900; s += 40) if (seg(s).fall > 1.3) { const [x, z, y, ux, uz] = T(s); k.at(x, y, z, Math.atan2(ux, uz), () => { const v = HALF_WIDE + 0.12; k.bar([v, 0, 0], [v, 2.3, 0], 0.07, IRON); k.bar([v, 2.3, 0], [v - 0.4, 2.45, 0], 0.05, IRON); k.lamp(v - 0.4, 2.3, 0, { size: 0.17, tall: 0.2, reach: 4 }); }); }
    for (let i = 1; i < R.pts.length; i++) { const p = R.pts[i], q = R.pts[i - 1]; if (p.s >= c0 && p.s < c1 && p.path !== q.path && Math.min(p.fall, q.fall) < 1) { const s = p.s, side = p.path ? 1 : -1, [x, z, y, ux, uz] = T(s); if (s < 24) continue; k.at(x + uz * 2.6 * side, bare(x + uz * 2.6 * side, z - ux * 2.6 * side), z - ux * 2.6 * side, Math.atan2(ux, uz) + Math.PI / 2, () => { k.box(0.1, 2.5, 0.1, 0xf0ece0, 0, 1.2, 0, 'd'); for (const t of [0.7, -0.7]) k.at(0, 2.25, 0.06, 0, () => k.box(1.15, 0.17, 0.03, 0xf0ece0, 0, 0, t * 0.02), 0, t); }); } }
    if (cover && cover[0] >= c0 && cover[0] < c1) house(...cover);
    if (R.seat && R.seat >= c0 && R.seat < c1) stage();
    if (R.portal && c1 === open) portal();
    done(c0 < 420, !!R.pts.find(p => p.wet && p.s >= c0 && p.s < c1));
  }
  // The stage out on the water: a bench that looks out, a lamp, a lifebelt, a gate across the line.
  function stage() {
    const G = R.stage, [, , , ux, uz] = T(R.seat);
    k.at(G.x, G.y, G.z, Math.atan2(ux, uz) + Math.PI, () => {                    // +x is out over the water: the side away from the rails
      const wood = R.works === 'stone' || R.works === 'concrete' ? WOOD : W1;
      for (let i = 0; i < 12; i++) k.box(2.9, 0.1, 0.48, rgb(DECK, 0.86 + (i * 7 % 5) * 0.07), 0, 0.05, -2.75 + i * 0.5);
      for (const z of [-2.8, 0, 2.8]) for (const x of [-1.2, 1.25]) k.rod([x * 1.1, -8, z], [x, 0, z], 0.16, 0.14, 5, W2, false); for (const x of [-1.2, 1.25]) k.box(0.2, 0.28, 6, W2, x, -0.14, 0);
      for (const z of [-2.95, 2.95]) { k.box(2.9, 0.08, 0.08, wood, 0, 1.02, z); k.box(2.9, 0.06, 0.05, wood, 0, 0.6, z); } k.box(0.08, 0.08, 5.9, wood, 1.42, 1.02, 0); k.box(0.05, 0.06, 5.9, wood, 1.42, 0.6, 0);
      for (const [x, z] of [[-1.4, -2.95], [0, -2.95], [1.42, -2.95], [1.42, -1.5], [1.42, 0], [1.42, 1.5], [1.42, 2.95], [0, 2.95], [-1.4, 2.95]]) k.box(0.1, 1, 0.1, wood, x, 0.55, z);
      k.at(-0.15, 0.1, 0, Math.PI / 2, () => seat(k, 0, 0, 1.9, 0xa9764a, IRON, { y: 0 })); lampPost(k, 1.1, -2.5, IRON, { y: 0.1, tall: 2.5 });
      k.at(1.36, 0.72, 2.2, -Math.PI / 2, () => { k.ring(0.24, 0.09, 12, 0xf0ece0, 0.07); for (let i = 0; i < 4; i++) k.at(Math.cos(i * Math.PI / 2) * 0.24, Math.sin(i * Math.PI / 2) * 0.24, 0, 0, () => k.box(0.11, 0.11, 0.09, 0xc23b2c, 0, 0, 0)); });
      flowers(k, 1.05, 1.2, 0.36, 0.8, 0.1, WOOD);
    });
    bar(R.seat + 4.1, R.seat + 4.2, -HALF_WIDE, HALF_WIDE, 0.95, 1.1, 0xf0ece0, { ends: true }); bar(R.seat + 4.1, R.seat + 4.2, -HALF_WIDE, HALF_WIDE, 0.5, 0.62, 0xf0ece0, { ends: true }); bar(R.seat + 4.04, R.seat + 4.1, -0.45, 0.45, 0.66, 1.28, 0xc23b2c, { ends: true }); bar(R.seat + 4.0, R.seat + 4.05, -0.32, 0.32, 0.9, 1.02, 0xf0ece0, { ends: true });
  }
  // The mouth of the tunnel, and the vault behind it to where the hill covers it.
  function portal() {
    const Q = R.portal, [x, z, y, ux, uz] = T(Q.s), kind = PORTAL[id] ?? 'stone', c = kind === 'log' ? 0x7a4a36 : W1, lava = kind === 'lava', r = 2.15, spring = 2.75;
    const F = [[3.35, -1.5], [3.35, 3.7], [2.3, 5.7], [0, 6.3], [-2.3, 5.7], [-3.35, 3.7], [-3.35, -1.5]], end = Math.min(R.len, Q.deep + 5);
    for (let a = Q.s + 0.4, n = 0; a < end; a += 2, n++) { const b = Math.min(end, a + 2); for (let i = 1; i < F.length; i++) { const [v0, y0] = F[i - 1], [v1, y1] = F[i]; k.quad(P(a, v0, y0), P(b, v0, y0), P(b, v1, y1), P(a, v1, y1), i > 2 && i < 5 ? rgb(0x7b8653, 0.9 + (n * 3 + i) % 4 * 0.06) : rgb(c, 0.82 + ((n + i) % 3) * 0.07)); } }
    k.at(x, y, z, Math.atan2(-ux, -uz), () => {
      const N = 12, arc = (R1, i, zz) => [Math.cos(i / N * Math.PI) * R1, spring + Math.sin(i / N * Math.PI) * R1, zz], wide = 3.9, high = 6.9, zf = 0.35;
      if (kind === 'log') {
        // Three frames of redwood trunks, one inside the other, and a wall of split logs.
        k.poly([[-r, -0.6, -0.9], [r, -0.6, -0.9], [r, 4.7, -0.9], [-r, 4.7, -0.9]], BLACK);
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const w = wide + 0.5 - Math.max(0, i - 5) * 0.3; k.rod([s * (r - 0.1), i * 0.62 - 0.5, -0.35], [s * w, i * 0.62 - 0.5, -0.35 + (w > 4 ? -0.2 : 0)], 0.33, 0.3, 7, rgb(0x8a5a42, 0.85 + k.r() * 0.3)); }
        for (let i = 0; i < 4; i++) k.rod([-3.4 + i * 0.35, 5.1 + i * 0.6, -0.3], [3.4 - i * 0.35, 5.1 + i * 0.6, -0.3], 0.34, 0.31, 7, rgb(0x8a5a42, 0.85 + k.r() * 0.3));
        for (const [q, t, zz] of [[r + 0.42, 0.48, 0.35], [r + 0.05, 0.34, -0.35]]) { for (const s of [-1, 1]) k.rod([s * (q + 0.28), -0.8, zz], [s * q, 4.75, zz], t, t * 0.85, 8, 0x6e4330); k.rod([-q - 0.95, 4.95, zz], [q + 0.95, 4.95, zz], t, t * 0.92, 8, 0x7f5140); }
        for (const s of [-1, 1]) k.bar([s * (r + 0.4), 3.3, 0.35], [s * 1.1, 4.7, 0.35], 0.3, 0x6e4330);
        k.box(1.5, 0.5, 0.08, 0x4a2f24, 0, 5.02, 0.86); k.lamp(-r + 0.5, 4.05, 0.45, { size: 0.22, tall: 0.3, reach: 6 });
      } else if (lava) {                                  // an old lava tube: a ring of black rock, red in its cracks
        const mouth = i => { const t = -0.35 + i / 14 * (Math.PI + 0.7); return [Math.cos(t) * (r + 0.25), Math.max(-0.6, spring - 0.3 + Math.sin(t) * (r + 0.55))]; };
        k.poly(Array.from({ length: 15 }, (_, i) => [...mouth(i), -1.3]), BLACK); k.poly([[-r - 0.25, -0.6, -1.3], [r + 0.25, -0.6, -1.3], [r + 0.25, spring, -1.3], [-r - 0.25, spring, -1.3]], BLACK);
        for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 15; i++) { const [px, py] = mouth(i), o = 1.32 + ring * 0.38, sz = 0.75 + ring * 0.2 + k.r() * 0.35; k.blob(px * o, spring - 0.6 + (py - spring + 0.6) * o, 0.1 - ring * 0.75 + k.r() * 0.4, sz, sz * 0.9, rgb(ring === 1 && i % 4 === 1 ? 0x7a3a2c : 0x3f3a3e, 0.8 + k.r() * 0.45), 0.35, 6); }
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.blob(s * (r + 0.9 + k.r() * 1.6), -0.4 + i * 0.5, 0.2 - k.r(), 0.65 + k.r() * 0.35, 0.6, rgb(0x443f43, 0.8 + k.r() * 0.4), 0.3, 6);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.blob(s * (r + 0.4 + k.r() * 1.8), 0.2 + i * 0.9, 0.75, 0.32, 0.28, i % 2 ? 0x5f8a4c : 0x4f7a45, 0.35, 5);     // ferns in the wet of it
        k.lamp(r - 0.2, 2.2, 0.75, { size: 0.24, tall: 0.32, reach: 6 });
      } else {
        const J = (px, py) => [px, py, zf], wall = i => rgb(c, 0.9 + ((i * 5) % 4) * 0.05);
        k.poly([[-r, -0.6, -1.4], [r, -0.6, -1.4], [r, spring, -1.4], [-r, spring, -1.4]], BLACK); k.poly(Array.from({ length: N + 1 }, (_, i) => arc(r, i, -1.4)), BLACK);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y0 = -0.8 + i * (spring + 0.8) / 6, y1 = y0 + (spring + 0.8) / 6; k.quad(...(s > 0 ? [J(r, y0), J(wide, y0), J(wide, y1), J(r, y1)] : [J(-wide, y0), J(-r, y0), J(-r, y1), J(-wide, y1)]), wall(i + s)); }
        for (let i = 0; i < N; i++) { const a = arc(r, i, zf), b = arc(r, i + 1, zf), ta = [a[0] / r * wide, high, zf], tb = [b[0] / r * wide, high, zf]; if (!i) k.poly([a, [wide, spring, zf], [wide, high, zf], b], wall(i)); else if (i === N - 1) k.poly([a, [-wide, high, zf], [-wide, spring, zf], b], wall(i)); else k.quad(a, ta, tb, b, wall(i)); if (i === 1) k.poly([a, [wide, high, zf], ta], wall(2)); if (i === N - 2) k.poly([b, tb, [-wide, high, zf]], wall(2));
          const A = arc(r - 0.02, i, zf + 0.1), B = arc(r - 0.02, i + 1, zf + 0.1), C = arc(r + 0.55, i + 1, zf + 0.1), D = arc(r + 0.55, i, zf + 0.1); k.quad(A, D, C, B, rgb(W2, i % 2 ? 0.95 : 1.1)); k.quad(D, arc(r + 0.55, i, zf), arc(r + 0.55, i + 1, zf), C, W2); k.quad(arc(r, i, -1.4), A, B, arc(r, i + 1, -1.4), rgb(c, 0.45)); }
        for (const s of [-1, 1]) { k.box(0.02, spring + 0.8, 1.8, rgb(c, 0.45), s * r, (spring - 0.8) / 2, -0.5); k.box(0.8, high + 1, 0.7, W2, s * (wide - 0.1), high / 2 - 0.4, zf - 0.05); k.box(1, 0.3, 0.95, rgb(W2, 1.1), s * (wide - 0.1), high + 0.2, zf - 0.05); k.blob(s * (wide - 0.1), high + 0.62, zf - 0.05, 0.38, 0.38, W2, 0.02, 8); }
        k.box(0.6, 0.95, 0.35, rgb(W2, 1.12), 0, spring + r + 0.35, zf + 0.1); k.box(wide * 2 + 0.3, 0.35, 0.8, W2, 0, high + 0.05, zf - 0.1); k.box(wide * 2 - 0.4, 0.5, 0.9, c, 0, high - 0.3, -0.2);
        k.lamp(0, spring + r - 0.25, zf + 0.35, { size: 0.24, tall: 0.32, reach: 6 }); k.bar([0, spring + r - 0.05, zf + 0.35], [0, spring + r + 0.1, zf], 0.05, IRON);
      }
    });
  }
  return out;
}

// Sometime Halt, where nobody gets off (stationLife.js): a few boards by the lake, a clock that is right, a bench that faces the sunrise and a box of flowers somebody waters.
function sometimeHalt(world) {
  const H = RAILS.halt, k = new Kit(12), sage = 0x5d7a66, cream = 0xf4eddb, board = 0x9b8468, iron = 0x34433c, at = frameOf(H);
  const cx = document.createElement('canvas'); cx.width = 256; cx.height = 48; const q = cx.getContext('2d'); q.fillStyle = '#f4eddb'; q.fillRect(0, 0, 256, 48); q.fillStyle = '#3d5747'; q.font = '600 27px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Sometime Halt', 128, 25);
  k.box(8.4, 0.12, 2.6, rgb(board, 0.7), 0, -0.1, 3.2); for (let i = 0; i < 28; i++) k.box(0.285, 0.06, 2.6, rgb(board, 0.88 + (i * 7 % 5) * 0.06), -4.05 + i * 0.3, -0.03, 3.2, 'd'); k.box(8.4, 0.012, 0.1, 0xe8c547, 0, 0.006, 4.2, 'd');
  for (const x of [-4, -1.35, 1.35, 4]) for (const z of [2.05, 4.35]) { const low = world.height(...at(x, z), false) - H.y; k.box(0.18, 0.9 - low, 0.18, rgb(board, 0.6), x, (low - 0.9) / 2 - 0.1, z); }
  for (let x = -4.1; x <= 0.9; x += 0.25) k.box(0.09, 0.78 + (Math.round(x * 4) % 2) * 0.06, 0.03, cream, x, 0.42, 1.95); for (const y of [0.28, 0.62]) k.box(5.2, 0.06, 0.04, cream, -1.6, y, 1.92);                                                // a picket fence at its back
  // The shelter: two posts, a little roof, the bench under it, which looks along the line to where the sun comes up over the lake.
  for (const z of [2.1, 4.0]) for (const x of [1.35, 4.0]) k.box(0.13, 2.3, 0.13, sage, x, 1.15, z); k.at(2.7, 0, 3.05, Math.PI / 2, () => { k.gable({ x0: -1.05, x1: 1.05, z0: -1.4, z1: 1.4, y0: 2.25, e: 2.3, r: 3.1, over: 0.25, rake: 0.2, wall: cream, roof: 0x7a5a48, trim: sage, foot: null, corners: false, sides: 'lr' }); });
  k.at(3.75, 0, 3.05, -Math.PI / 2, () => { for (let i = 0; i < 9; i++) k.box(0.21, 1.25, 0.04, rgb(cream, 0.94 + (i % 2) * 0.06), -0.92 + i * 0.23, 0.72, -0.2); seat(k, 0, 0.2, 1.7, 0xa9764a, iron, { y: 0, back: false }); });
  k.lamp(2.7, 2.2, 3.05, { size: 0.17, tall: 0.22, reach: 4.5 });
  k.rod([-3.6, 0, 2.2], [-3.6, 2.35, 2.2], 0.06, 0.05, 7, iron); clock(k, -3.6, 2.9, 2.2, sage, { r: 0.27, hang: 0.02, yaw: 0, at: [6, 12] });
  k.box(2.1, 0.4, 0.07, sage, -1.5, 1.55, 2.0); for (const x of [-2.4, -0.6]) k.box(0.08, 1.7, 0.08, sage, x, 0.8, 2.0);
  flowers(k, -1.5, 2.3, 3, 0.42, 0, sage, [0xe0566a, 0xf2c14e, 0xf4efe4, 0xb668b8, 0xf08a4b], { h: 0.36 }); flowers(k, 0.75, 4.0, 0.5, 0.5, 0, 0xb0603a, [0xf4efe4, 0xf2c14e]);
  for (const w of k.windows) w.evening = 1;
  const g = k.build(), t = new THREE.CanvasTexture(cx), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.34).translate(-1.5, 1.55, 2.045), new THREE.MeshLambertMaterial({ map: t })); m.matrixAutoUpdate = false; g.add(m);
  g.position.set(H.x, H.y, H.z); g.rotation.y = H.facing; return g;
}

// All of it on this map: { group, night(0..1), snow(0..1) }, or null where there is none of ours.
export function buildStation(world, STATION, id) {
  if (!DEPOTS[id]) return null;
  STATION = placeOf(STATION);
  const at = frameOf(STATION), bare = (x, z) => world.height(x, z, false), base = floorY(world, STATION, bare), exit = RAILS?.exit ?? 1, ys = levels(world, STATION, bare).map(y => y - base);
  const group = new THREE.Group(), g = stationFor(id, { ys, name: STATION.name, exit, post: bare(...at(exit * (BAY.start - 2.5), 8.9)) - base }), parts = [g];
  g.position.set(STATION.x, base, STATION.z); g.rotation.y = STATION.facing; group.add(g);
  for (const q of railway(world, STATION, id)) { parts.push(q); group.add(q); }
  if (RAILS?.halt) { const h = sometimeHalt(world); parts.push(h); group.add(h); }
  group.updateMatrixWorld(true);
  // The air round each lamp, and the round of light under it, on the platform and the grass (two draw calls for all of them; dark in between, as Finn wants a night).
  const lamps = parts.flatMap(p => (p.userData.lamps ?? []).map(l => l.at.clone().applyMatrix4(p.matrixWorld))), was = world.feetAt(base + 1.2);
  const air = halos(lamps.map((l, i) => ({ x: l.x, y: l.y + 0.1, z: l.z, r: 1.0, color: [1, 0.48, 0.11], time: i * 1.9 }))), low = lamps.filter(l => Math.hypot(l.x - STATION.x, l.z - STATION.z) < 45 && l.y - world.height(l.x, l.z) < 4), pool = pools(low.map(l => ({ x: l.x, z: l.z, r: 3.6, color: [0.3, 0.12, 0.026] })), (x, z) => world.height(x, z));
  world.feetAt(was); group.add(air, pool); const glow = k => { air.userData.light(lamps.map(() => k)); pool.userData.light(low.map(() => k)); }; let lit = -1;
  return { group, parts, night: k => { for (const p of parts) p.userData.night(k); k = Math.round(k * 32) / 32; if (k !== lit) glow(lit = k); }, snow: k => { for (const p of parts) p.userData.snow(k); } };
}

// The coach that waits at the platform (BAY.coach), in the station's frame: main.js slides it along the line by the group's position (trainAt).
export function buildCoach(world, STATION, id) {
  STATION = placeOf(STATION);
  const [low, high, roof] = DEPOTS[id].coach, k = new Kit(9), gold = 0xd9b45a, [mid, L] = BAY.coach, W = 2.8, end = L / 2 - 0.65, n = L > 12 ? 8 : 6;
  k.at(0, 0, 0, 0, () => {
    k.box(L, 0.95, W, low, 0, 1.3, 0); k.box(L, 0.07, W + 0.05, gold, 0, 1.8, 0); k.box(L, 1.2, W - 0.06, high, 0, 2.42, 0, 'd'); k.box(L, 0.2, W, low, 0, 3.05, 0);
    const R = [[-1.55, 3.12], [-1.2, 3.42], [-0.6, 3.6], [0.6, 3.6], [1.2, 3.42], [1.55, 3.12]]; for (let i = 1; i < R.length; i++) k.quad([-L / 2 - 0.15, R[i][1], R[i][0]], [L / 2 + 0.15, R[i][1], R[i][0]], [L / 2 + 0.15, R[i - 1][1], R[i - 1][0]], [-L / 2 - 0.15, R[i - 1][1], R[i - 1][0]], rgb(roof, 0.95 + (i % 2) * 0.1));
    for (const s of [-1, 1]) { k.poly((s > 0 ? R : R.slice().reverse()).map(([z, y]) => [s * (L / 2 + 0.15), y, z]), roof); k.at(s * (L / 2 + 0.01), 0, 0, s * Math.PI / 2, () => { k.window('end' + s, -0.72, 2.4, 0.6, 0.85, { trim: low, head: false, over: 0, bars: false }); k.window('end' + s, 0.72, 2.4, 0.6, 0.85, { trim: low, head: false, over: 0, bars: false }); k.box(0.62, 1.9, 0.05, rgb(low, 0.8), 0, 1.95, 0.02); k.lamp(-1.05, 1.15, 0.12, { size: 0.17, tall: 0.17, reach: 3 }); }); }
    for (const s of [1, -1]) k.at(0, 0, s * (W / 2 - 0.02), s > 0 ? 0 : Math.PI, () => {
      for (let i = 0; i < n; i++) k.window('w' + i, (i - (n - 1) / 2) * 1.3, 2.42, 0.95, 0.86, { trim: low, head: false, over: 0, bars: false, curtain: i % 2 ? 0xc98a5a : undefined, spill: 2 });
      for (const x of [-end, end]) { k.box(0.85, 1.95, 0.05, rgb(low, 0.85), x, 1.98, 0.04); k.pane('door' + x, x - 0.26, x + 0.26, 2.0, 2.75, { z: 0.075 }); k.bar([x + 0.55, 1.2, 0.09], [x + 0.55, 2.3, 0.09], 0.04, gold); k.box(0.9, 0.06, 0.35, IRON, x, 0.62, 0.15); }
    });
    for (const t of [-L / 3, L / 3]) { k.box(2.7, 0.2, 1.8, 0x26282a, t, 0.72, 0); for (const u of [-0.9, 0.9]) for (const s of [-1, 1]) k.at(t + u, 0.52, s * 0.76, 0, () => { k.rod([0, 0, -0.06], [0, 0, 0.06], 0.4, 0.4, 12, 0x35383a); k.ring(0.37, 0.06, 12, 0x8a8d90, 0.16); }); }
    k.box(L * 0.3, 0.35, 1.6, 0x26282a, 0, 0.7, 0); for (const s of [-1, 1]) for (const z of [-0.85, 0.85]) k.rod([s * L / 2, 1.0, z], [s * (L / 2 + 0.4), 1.0, z], 0.08, 0.16, 7, IRON);
  });
  for (const w of k.windows) w.evening = 1;
  // on(d): where it is, d metres out along the line from where it waits; it sits on the rails at both its bogies. main.js's trainAt moves the group round it.
  const g = k.build(), out = new THREE.Group(), R = RAILS, e = R?.exit ?? 1, [x, z] = frameOf(STATION)(mid, TRACK_B), T = R && trackOf(world, STATION), home = e * mid - BAY.start;
  g.rotation.order = 'YZX'; out.add(g);
  const on = d => {
    if (!d || !T) { g.position.set(x, world.height(x, z, false) + 0.12, z); g.rotation.set(0, STATION.facing, 0); g.updateMatrix(); g.updateMatrixWorld(true); return; }
    const p = T(home + d - e * L / 3), q = T(home + d + e * L / 3); g.position.set((p[0] + q[0]) / 2, (p[2] + q[2]) / 2 + 0.12, (p[1] + q[1]) / 2);
    g.rotation.set(0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), Math.atan2(q[2] - p[2], L * 2 / 3)); g.updateMatrix(); g.updateMatrixWorld(true);
  };
  on(0); Object.assign(out.userData, { night: g.userData.night, on, car: g, home, long: L }); return out;
}
