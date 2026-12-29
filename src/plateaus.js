// High Flange's plateaus, lakes and pools (Finn, 2026-12-29: "make things steeper with plateau formations", aircraft "with some cool plateau style", "lakes and
// poole"; of the big one's road, "carve through the rock for some fun turns. like a roller coaster almost. and easy access back to the top", "and guard rails lol"):
//   1 a flat-topped rock standing in the sea off the north-west shore, a lake on it long enough to put a seaplane down, a ridge of rock stepping down to a cove at its
//     west end with a road cut through it, and two stacks beside it; 2 a lake over the Tarn that falls into it; 3 two pools inside Long Spoke Road; 4 a flat top east.
// layPlateaus shapes the land and pours the water once everything the dice placed stands, just before the lifts get their stations (main.js, check.mjs): no dice of the
// world's own, so none of that moves. PLATEAU_WAYS are the roads, laid with the other exact ones by toproads.js. No drawing: plateauMesh.js. Metres; docs/high-flange.md.
import { MAP_ID } from './maps.js';
import { TOP_WAYS } from './toproadspots.js';
import { shapeRuns } from './skishape.js';

const HERE = MAP_ID === 'highflange', cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = t => (t = cl(t), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
const hash = (i, j) => { let h = Math.imul(i * 374761393 + j * 668265263 ^ 8819, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = sm(x - i), v = sm(z - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
// A place's own axes: u along it, v across it.
const frame = (cx, cz, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { to: (u, v) => [cx + c * u - s * v, cz + s * u + c * v], of: (x, z) => [(x - cx) * c + (z - cz) * s, (z - cz) * c - (x - cx) * s], deg }; };
const box = (u, v, a, b, r) => { const x = Math.abs(u) - a + r, z = Math.abs(v) - b + r; return Math.hypot(Math.max(x, 0), Math.max(z, 0)) + Math.min(Math.max(x, z), 0) - r; };   // how far outside a round-cornered box
const steps = (d, wall, n = 4) => { const t = cl(1 - d / wall); return t <= 0 ? 0 : t >= 1 ? 1 : (Math.floor(t * n) + sm(((t * n) % 1 - 0.35) / 0.5)) / n; };   // a cliff `wall` wide with ledges in it: 0 at its foot, 1 at its lip

// The island was made half as tall again (tools/build_highflange.mjs, TALL) after this was drawn: heights here are written as drawn, and T puts them on the island as it stands.
const T = 1.5;
export const BIG = frame(-398, -818, -24), SEA_TOP = 88;
const TARN = frame(-256, -466, 0), EAST = frame(374, -543, 20), LOOPS = frame(190, -484, -20);
// The big one's ridge, how high along it (metres west of the middle), and the cove at its end.
const RIDGE = [[100, 88], [122, 89], [150, 88], [186, 73], [225, 53], [262, 34], [290, 21], [320, 13]];
const along = (list, s) => { if (s <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (s <= list[i][0]) return mix(list[i - 1][1], list[i][1], (s - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return list.at(-1)[1]; };
const STACKS = [[-222, -868, 17, 58], [-128, -874, 11, 38]];     // x, z, how wide its top is from the middle, how high
// Flat round places to land on: { x, z, y, r }; STRIP: a level run beside the big lake that ends at the edge.
const pad = (at, y, r) => ({ x: at[0], z: at[1], y: y * T, r });
export const PADS = HERE ? [pad(BIG.to(108, 27), SEA_TOP, 9), pad([-222, -868], 58, 8), pad([-128, -874], 38, 5.5), pad([-222, -502], 101.5, 9), pad([206, -501], 113, 8), pad([381, -540], 95, 10)] : [];
export const STRIP = HERE ? { a: BIG.to(50, -40.5), b: BIG.to(-32, -40.5), y: SEA_TOP * T, half: 7 } : null;

// The waters: { name, y, p }, and where one goes over an edge (`over`: the middle of its lip; falls.js).
function shore(F, cu, cv, a, b, r, wob, cut) {
  const p = [], put = (u, v) => { const [x, z] = F.to(u, v); p.push([+x.toFixed(2), +z.toFixed(2)]); };
  for (const [su, sv, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let k = 0; k <= 8; k++) { const t = (a0 + k * 11.25) * Math.PI / 180, w = 1 + wob * noise(t * 2 + 40, cu); put(cu + su * (a - r) + Math.cos(t) * r * w, cv + sv * (b - r) + Math.sin(t) * r * w); }
  return cut ? cut(p, put) : p;
}
const flat = p => p.flat();
const bigLake = () => { const p = shore(BIG, 10, -6, 99, 22, 20, 0.05), lip = [[-63, -27.5], [-63, -31.5], [-57, -31.5], [-57, -27.5]].map(q => BIG.to(...q)); return flat([...p, ...lip]); };
const tarnLake = () => { const p = shore(TARN, 2, 0, 31, 21, 17, 0.08), i = 27, lip = [[3, 20.5], [3, 54], [-3, 54], [-3, 20.5]].map(q => TARN.to(...q)); return flat([...p.slice(0, 18), ...lip, ...p.slice(18)]); };
export const POURED = HERE ? [
  { name: 'Bidon Lake', y: SEA_TOP - 0.6, p: bigLake(), over: BIG.to(-60, -32) },
  { name: 'The Upper Tarn', y: 100, p: tarnLake(), over: TARN.to(0, 54.5) },
  { name: 'The Tarn', y: 56.5, p: [-264, -410.5, -248, -410.5, -247, -396, -249, -383.5, -262, -384.5, -266, -396] },   // the foot of that fall, in a cleft let into the Tarn's north bank
  { name: 'The Spoke Pools', y: 112.4, p: flat(shore(LOOPS, -6, 1, 15, 10, 9, 0.12)) },
  { name: 'The Spoke Pools', y: 111.2, p: flat(shore(LOOPS, 21, 15, 9, 7, 6.5, 0.1)) },
].map(w => ({ ...w, y: w.y * T })) : [];
const within = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
const edge = (p, x, z) => { let m = 1e9; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[j], az = p[j + 1], dx = p[i] - ax, dz = p[i + 1] - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };

// ---------- the land: h as it was, and as it is ----------
// How far (u, v) lies outside the big one's top: a round-cornered box, with a bite out of its north side for the level run to end at, and nothing past the map's edge.
const outside = (u, v, z, a, b, r) => Math.max(box(u, v, a, b, r), u > -110 ? Math.min(-34 - u, -33.5 - v) : -99, -884 - z);
const shape = (x, z, h) => drawn(x, z, h / T) * T;
function drawn(x, z, h) {
  const was = h, n1 = 1.8 * noise(x / 22, z / 22), n2 = 1.5 * noise(x / 8 + 9, z / 8), raise = (d, wall, top) => { if (d < wall) h = Math.max(h, h + (top - h) * steps(Math.max(0, d), wall)); };
  if (x < -100 && z < -640) {
    const [u, v] = BIG.of(x, z);
    raise(outside(u, v, z, 121, 49, 34) + n1 * (v < -25 ? 0.7 : 2.2), 14, SEA_TOP);
    if (u < -95) {
      const d = box(u + 205, v, 112, 55, 40) + n1 * 3 + n2 * 0.8, c = box(u + 296, v - 26, 30, 30, 14) + n1 * 2; let top = along(RIDGE, -u) + n1 * 2.2 + n2 * 0.7;
      if (top > 20) top = Math.floor(top / 7) * 7 + 7 * sm((top / 7 % 1 - 0.3) / 0.4);
      if (c < 9) top = Math.min(top, 11 + (top - 11) * sm(c / 9));
      if (d < 7) h = Math.max(h, 8 + (top - 8) * sm(0.6 - d / 12));
    }
    if (u < 118 && u > -100 && outside(u, v, z, 118, 46, 30) < -0.5) h = SEA_TOP;
    if (Math.abs(u + 60) < 5 && v < -34) h = was;                 // sheer under the fall
    if (Math.abs(u + 60) < 7 + n2 && v < -47.6) h = was;                              // the cleft the fall goes down
    for (const [sx, sz, r, top] of STACKS) raise(Math.hypot(x - sx, z - sz) - r + n1 * 0.7 - 0.8, 9, top);
  }
  if (Math.abs(x + 250) < 80 && z < -380 && z > -540) {
    const [u, v] = TARN.of(x, z), lip = box(u, v - 24, 13, 31, 6) + n2 * 0.8, r = box(u, v, 41, 31, 24) + n1;
    if (r < 12) h = mix(100.8, h, sm(r / 12));
    if (lip < 6 && v > 0) h = Math.max(h, mix(100.9, h, sm(lip / 6)));
    const g = Math.abs(u) - 7.5 - n2 * 0.7; if (v > 54.8 && g < 5) h = Math.min(h, mix(55.8, h, sm(g / 5)));       // the cleft down to the Tarn
  }
  if (Math.abs(x - 190) < 70 && Math.abs(z + 484) < 60) { const [u, v] = LOOPS.of(x, z), d = box(u, v, 33, 24, 19) + n1; if (d < 10) h = mix(113, h, sm(d / 10)); }
  if (Math.abs(x - 374) < 50 && Math.abs(z + 543) < 50) { const [u, v] = EAST.of(x, z), d = box(u, v, 23, 17, 14) + n1 * 0.8; if (d < 10) h = mix(95, h, sm(d / 10)); }
  for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z) - p.r - 1.5; if (d < 5) h = d < 0 ? p.y / T : mix(p.y / T, h, sm(d / 5)); }
  for (const w of POURED) if (Math.abs(x - w.p[0]) < 240 && Math.abs(z - w.p[1]) < 130) {
    const inside = within(w.p, x, z), d = edge(w.p, x, z), y = w.y / T; if (w.over && Math.hypot(x - w.over[0], z - w.over[1]) < 6 && !inside) continue;
    if (inside) h = y - 1; else if (d < 3 && y > 60) h = Math.max(h, y + 0.15 + d * 0.1);
  }
  return h;
}
export const PLATEAUS = { laid: false, trees: 0 };
export function layPlateaus(world) {
  if (!HERE || PLATEAUS.laid) return PLATEAUS;
  PLATEAUS.laid = true;
  const areas = [[-740, -899, -90, -640], [-332, -542, -172, -378], [118, -546, 262, -422], [322, -596, 426, -492]];
  for (const a of areas) world.reshape(a, shape);
  shapeRuns(world, [...TOP_WAYS.highflange.map(w => ({ half: w.half, pts: w.pts.reduce((a, v, i) => (i % 4 === 0 ? a.push([v]) : i % 4 === 1 && a.at(-1).push(v), a), []) })), ...ROADS.map(r => ({ half: r.half, pts: lineOf(r.at) }))]);
  for (const w of POURED) world.pour(w);
  for (const q of ARCHES) { const s = Math.sin(q.a), c = Math.cos(q.a), side = k => world.height(q.x + c * k, q.z - s * k, false) - q.y; q.h = cl(Math.min(...[-13, -9, 9, 13].map(side)) + 0.2, 8.6, 17); }   // as high as the lower rock beside it
  world.clearLanes([...PADS.map(p => [p.x, p.z, p.x + 0.1, p.z, p.r + 3]), [...STRIP.a, ...STRIP.b, STRIP.half + 2]]); world.clearTrees((x, z) => areas.some(a => x > a[0] && x < a[2] && z > a[1] && z < a[3]) && world.surfaceAt(x, z) === 'water');
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const p of list) if (world.surfaceAt(p[0], p[1]) !== 'water') list[n++] = p; list.length = n; }
  // Woods on what came up out of the sea, thinner than the island's, off the cliffs, the pads, the strip and the edge of the lake.
  const trees = [], y = (x, z) => world.height(x, z, false) / T, s = STRIP, l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), lift = world.LIFTS.find(q => q.name === 'Derailleur Chair');
  for (let j = 0; j < 44; j++) for (let i = 0; i < 100; i++) {
    const x = -735 + (i + hash(i, j)) * 6.4, z = -898 + (j + hash(j + 300, i)) * 6, k = hash(i + 77, j + 9); if (k > 0.55 || world.waterAt(x, z) >= 0) continue;
    const h = y(x, z); if (h < 11 || Math.max(Math.abs(y(x + 2, z) - y(x - 2, z)), Math.abs(y(x, z + 2) - y(x, z - 2))) > 2.6) continue;
    const [u, v] = BIG.of(x, z), run = ((x - s.a[0]) * (s.b[0] - s.a[0]) + (z - s.a[1]) * (s.b[1] - s.a[1])) / l, off = Math.abs(((x - s.a[0]) * (s.b[1] - s.a[1]) - (z - s.a[1]) * (s.b[0] - s.a[0])) / l);
    if (u > 140 || run > -12 && run < l + 20 && off < 11 || PADS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 4) || edge(POURED[0].p, x, z) < 3.5) continue;
    if (!world.wasSea(x, z)) continue;
    if (lift) { const L = Math.hypot(lift.to[0] - lift.from[0], lift.to[1] - lift.from[1]), ux = (lift.to[0] - lift.from[0]) / L, uz = (lift.to[1] - lift.from[1]) / L, t = (x - lift.from[0]) * ux + (z - lift.from[1]) * uz; if (t > -12 && t < L + 12 && Math.abs((x - lift.from[0]) * uz - (z - lift.from[1]) * ux) < 7) continue; }
    trees.push([+x.toFixed(1), +z.toFixed(1), +(0.7 + 0.7 * hash(i + 5, j + 501)).toFixed(2), hash(i + 900, j) < 0.4 ? 0 : 1]);
  }
  world.plantTrees(trees); PLATEAUS.trees = trees.length;
  return PLATEAUS;
}

// ---------- the roads ----------
// at: points it goes through, some with how high it is there; or y: that by how far along it is (0 to 1); from, to: the road it leaves and the one it joins, whose own top it has there.
// Slots: `skirt`, how far out the land is cut or banked (3 m: a cut with walls). rails: a guard rail down both sides, on the ground as well as on a deck.
const A = (...q) => q.map(([u, v]) => BIG.to(u, v));
const ROADS = [
  { n: 'Bidon Road', from: 'Fishmouth Road', half: 3.4, skirt: 5, at: [[-239, -668], [-250, -684], [-268, -697], [-287, -713], [-304, -731], ...A([82, 84], [90, 58], [78, 38], [44, 38], [4, 24], [-36, 38], [-76, 26], [-104, 29])], y: [[0, 88], [0.12, 88.3], [1, 88.2]] },
  { n: 'Derailleur', from: 'Bidon Road', half: 3.7, skirt: 3, at: A([-104, 29], [-122, 28], [-138, 20], [-146, 4], [-147, -16], [-150, -36], [-160, -51], [-174, -52], [-183, -39], [-185, -18], [-184, 4], [-188, 26], [-196, 46], [-210, 56], [-224, 48], [-228, 30], [-224, 10], [-226, -12], [-236, -32], [-254, -42], [-272, -36], [-283, -18], [-286, 0], [-287, 18]),
    y: [[0, 88.2], [0.05, 87], [0.17, 77], [0.27, 72], [0.42, 55], [0.53, 49.5], [0.68, 33], [0.84, 19], [0.97, 11.2], [1, 11]] },
  { n: 'Upper Tarn Road', from: 'Non-Drive Side', to: 'Non-Drive Side', half: 3.4, skirt: 4, at: [[-289, -512], [-270, -522], [-245, -527], [-218, -524], [-200, -510], [-196, -490], [-198, -468], [-203, -448], [-200, -430], [-186, -418], [-171, -411], [-158, -403], [-154, -390], [-164, -379.5], [-179, -381], [-194, -390], [-209, -394], [-219, -383], [-215, -373], [-204, -366], [-192, -357], [-177, -341]], y: [[0, 104.7], [0.1, 106], [0.24, 109.5], [0.33, 109], [0.46, 102.4], [0.5, 101.6], [0.57, 95.8], [0.67, 90.6], [0.75, 84.5], [0.82, 80], [0.895, 74.6], [1, 73.5]] },
  { n: 'Spillway', from: 'Non-Drive Side', to: 'Upper Tarn Road', half: 3, skirt: 5, high: 1.5, at: [[-321, -471, 100], [-312, -458], [-296, -446, 101.4], [-277, -435, 102.3], [-256, -431, 102.6], [-238, -434, 102.4], [-221, -436], [-203, -444, 102]] },
  { n: 'Crank Puller', from: 'Drive Side', half: 3.7, skirt: 5, at: [[328, -482, 99.6], [337, -496, 98.6], [343, -516, 97], [348, -536, 94.8], [358, -554, 92.4], [372, -566, 89.6], [381, -584, 85.4], [379, -606, 80.6], [385, -626, 76.2], [400, -637, 72.2], [414, -629, 69], [421, -611, 67], [434, -595, 64.8], [450, -583, 60.8], [468, -573, 56.4], [487, -561, 51], [506, -543, 44.2], [525, -528.5, 38.6], [546, -518, 33.4], [567, -510, 27.6], [590, -505, 21.3], [612, -494, 15.3]] },
];
function lineOf(at) {      // a smooth line through the points, a point every 3 m
  const P = [at[0], ...at, at.at(-1)], f = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = P.slice(i - 1, i + 3); f.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); }
  f.push(at.at(-1)); const S = [0]; for (let i = 1; i < f.length; i++) S.push(S[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]));
  const n = Math.round(S.at(-1) / 3), out = []; for (let k = 0, i = 1; k <= n; k++) { const s = S.at(-1) * k / n; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); out.push([mix(f[i - 1][0], f[i][0], t), mix(f[i - 1][1], f[i][1], t)]); }
  for (let q = 0; q < 5; q++) for (let i = 1, a = out[0]; i < out.length - 1; i++) { const b = out[i]; out[i] = [0, 1].map(m => (a[m] + 2 * b[m] + out[i + 1][m]) / 4); a = b; }
  return out;
}
const smooth = (v, n, keep = 1) => { for (let q = 0; q < n; q++) { const w = [...v]; for (let i = keep; i < v.length - keep; i++) v[i] = (w[i - 1] + 2 * w[i] + w[i + 1]) / 4; } return v; };
export const LEAN = 0.13;                    // the most a bend is banked (metres up a metre across)
export function plateauWays() {
  if (!HERE) return [];
  const made = [], old = Object.fromEntries(TOP_WAYS.highflange.filter(w => !w.on).map(w => [w.n, Array.from({ length: w.pts.length / 4 }, (_, i) => w.pts.slice(4 * i, 4 * i + 4))]));
  // Another road's top carried on sideways at (x, z): [how high, how far from its middle].
  const top = (P, x, z) => { let m = [0, 1e9]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / l / l), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = Math.hypot(ex, ez); if (d < m[1]) m = [mix(a[2], b[2], t) + mix(a[3], b[3], t) * (ez * dx - ex * dz) / l, d]; } return m; };
  for (const r of ROADS) {
    const L = lineOf(r.at), n = L.length, S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    const ys = r.y ?? r.at.filter(q => q[2]).map(q => { let m = [1e9, 0]; L.forEach((p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m[0]) m = [d, i]; }); return [S[m[1]] / S.at(-1), q[2]]; });
    const Y = smooth(L.map((_, i) => along(ys, S[i] / S.at(-1)) * T), r.y ? 14 : 8);
    const bend = L.map((_, i) => { const a = L[Math.max(0, i - 3)], b = L[i], c = L[Math.min(n - 1, i + 3)], h0 = Math.atan2(b[1] - a[1], b[0] - a[0]), h1 = Math.atan2(c[1] - b[1], c[0] - b[0]); return i < 1 || i > n - 2 ? 0 : (((h1 - h0 + 9.42478) % 6.28319) - 3.14159) / 9; });
    let lean = smooth(bend.map(k => cl(k * 3.6, -LEAN, LEAN)), 8);
    // Where it leaves or joins a road it is that road's own top, and eases to its own from there.
    for (const [name, order] of [[r.from, i => i], [r.to, i => n - 1 - i]]) {
      const P = old[name]; if (!P) continue; let k = 0; while (k < n - 1 && top(P, ...L[order(k)])[1] < 9.6) k++;
      const off = i => top(P, ...L[order(i)])[0], across = o => { const a = L[Math.max(0, o - 1)], b = L[Math.min(n - 1, o + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), rx = -(b[1] - a[1]) / l, rz = (b[0] - a[0]) / l; return (top(P, L[o][0] + rx * 2, L[o][1] + rz * 2)[0] - top(P, L[o][0] - rx * 2, L[o][1] - rz * 2)[0]) / 4; }, tip = across(order(k - 1)), last = off(k - 1) - Y[order(k - 1)];
      for (let i = 0; i < n; i++) { const o = order(i); if (i < k) { Y[o] = off(i); lean[o] = across(o); } else { const t = (i - k + 1) / 12; if (t >= 1) break; Y[o] += last * (1 - sm(t)); lean[o] = mix(tip, lean[o], sm(t)); } }
    }
    const pts = L.map(([x, z], i) => [+x.toFixed(2), +z.toFixed(2), +Y[i].toFixed(3), +lean[i].toFixed(4)]); old[r.n] = pts;
    made.push({ n: r.n, half: r.half, high: r.high ?? 3, dash: 1, rails: 1, skirt: r.skirt, pts: pts.flat() });
  }
  return made;
}
// Rock left standing over the rock road, for it to go under: { x, z, y (the road), a (the way it goes), l (how far through), h (how high its top is over the road) }.
export const ARCHES = HERE ? [[0.207, 9], [0.427, 14], [0.69, 10]].map(([f, l]) => { const p = plateauWays().find(w => w.n === 'Derailleur').pts, n = p.length / 4, i = Math.round(f * n), q = k => p.slice(4 * k, 4 * k + 4), a = q(i - 1), b = q(i + 1), m = q(i); return { x: m[0], z: m[1], y: m[2], a: Math.atan2(b[0] - a[0], b[1] - a[1]), l, h: 12 }; }) : [];
