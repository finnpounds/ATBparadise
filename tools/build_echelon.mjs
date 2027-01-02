// Makes src/echelon.js, the Echelon as land to ride (docs/echelon.md), out of the sketch the island is designed in: node --max-old-space-size=8000 tools/build_echelon.mjs /path/to/sketch
// Nothing about the island is written here: every place, height and way is read from the sketch's own scene (scene.js), so a new draft is one run. It says what in the draft the game can't ride.
// `places` at the end are stand-ins, put by rule near the town, until the design is settled. The sketch needs Three.js under its own name: node_modules/three beside or above it.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NONE, KINDS, within, offEdge } from '../src/plates.js';

const dir = resolve(process.argv[2] ?? '.'), real = globalThis.fetch, warn = console.warn;
globalThis.fetch = async url => { if (!/kit\.bin/.test(String(url))) return real(url); const b = readFileSync(`${dir}/kit.bin`); return { arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
console.warn = () => {}; const S = await import(pathToFileURL(`${dir}/scene.js`)), W = await S.build(() => {}), { AT } = S, M = W.M; console.warn = warn;
const T0 = Date.now(), mark = s => process.env.TIMES && console.log(s, ((Date.now() - T0) / 1000).toFixed(1)), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, flat = l => l.flatMap(p => p.map(r1)), CELL = 2, FLOOR = -14, said = [], say = s => said.push(s);
// The four that stand in the sea have a shore; the rest hang.
const SEA = Object.keys(M).filter(k => !M[k].on), HIGH = Object.keys(M).filter(k => M[k].on);
// Each hanging one's edge, in the sketch's own meters, and how much of it is over a sea island or over another that hangs lower.
const EDGE = Object.fromEntries(HIGH.map(k => [k, M[k].ring.map(([x, z]) => [x + AT[k][0], z + AT[k][1]])])), flatEdge = Object.fromEntries(HIGH.map(k => [k, EDGE[k].flat()]));
const box = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))], BOX = Object.fromEntries(HIGH.map(k => [k, box(EDGE[k])]));
const isOn = (k, x, z) => { const b = BOX[k]; return x >= b[0] && z >= b[1] && x <= b[2] && z <= b[3] && M[k].on(x - AT[k][0], z - AT[k][1]) && within(flatEdge[k], x, z); }, topY = (k, x, z) => AT[k][2] + M[k].h(x - AT[k][0], z - AT[k][1]);
// Where each sea island comes up off the sea floor, found at every 30 m first: the sketch's own heights are slow to ask for.
const REACH = Object.fromEntries(SEA.map(k => { const on = []; for (let x = -1500; x <= 1500; x += 30) for (let z = -1500; z <= 1500; z += 30) if (M[k].h(x, z) > FLOOR) on.push([x + AT[k][0], z + AT[k][1]]); const b = box(on); return [k, [b[0] - 30, b[1] - 30, b[2] + 30, b[3] + 30]]; }));
const shoreY = (x, z) => { let y = FLOOR; for (const k of SEA) { const b = REACH[k]; if (x < b[0] || z < b[1] || x > b[2] || z > b[3]) continue; const h = topY(k, x, z); if (h > y) y = h; } return y; };
mark('built'); const PLATE = [], HUNG = [];
for (const k of HIGH) { const b = BOX[k]; let all = 0, over = 0; for (let x = b[0]; x <= b[2]; x += 3) for (let z = b[1]; z <= b[3]; z += 3) if (isOn(k, x, z)) { all++; if (shoreY(x, z) > 0.2 || HIGH.some(q => q !== k && AT[q][2] < AT[k][2] && isOn(q, x, z))) over++; } (over / all > 0.002 ? PLATE : HUNG).push(k); }

mark('layers');
// The square: everything there is and sea round it, its middle moved to 0, 0.
const all = HIGH.map(k => BOX[k]); { const g = 20; for (let x = -4000; x < 4000; x += g) for (let z = -4000; z < 4000; z += g) if (shoreY(x, z) > 0) all.push([x - g, z - g, x + g, z + g]); }
const ext = [Math.min(...all.map(b => b[0])), Math.min(...all.map(b => b[1])), Math.max(...all.map(b => b[2])), Math.max(...all.map(b => b[3]))], CX = Math.round((ext[0] + ext[2]) / 2 / CELL) * CELL, CZ = Math.round((ext[1] + ext[3]) / 2 / CELL) * CELL;
const SIZE = Math.ceil((Math.max(ext[2] - ext[0], ext[3] - ext[1]) + 180) / 100) * 100, HALF = SIZE / 2, N = SIZE / CELL + 1, here = ([x, z, ...y]) => [x - CX, z - CZ, ...y.map(v => v - FLOOR)];

// The land's own grid: the sea islands, and those that hang over nothing but sea, whose edges are carried two cells further out so that the height at the edge is their own.
const H = new Float32Array(N * N); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) H[k] = Math.max(FLOOR, shoreY(i * CELL - HALF + CX, j * CELL - HALF + CZ));
mark('grid'); const at = (i, j) => j * N + i, cellsOf = (b, out, f) => { for (let j = Math.floor((b[1] - CZ + HALF) / CELL) - out; j <= Math.ceil((b[3] - CZ + HALF) / CELL) + out; j++) for (let i = Math.floor((b[0] - CX + HALF) / CELL) - out; i <= Math.ceil((b[2] - CX + HALF) / CELL) + out; i++) f(i, j, i * CELL - HALF + CX, j * CELL - HALF + CZ); };
const coast = H.slice(), hung = [];
for (const k of HUNG) {
  const mine = new Map(); let lo = 1e9; cellsOf(BOX[k], 0, (i, j, x, z) => { if (isOn(k, x, z)) { const y = topY(k, x, z); if (coast[at(i, j)] > 0.2) return; mine.set(at(i, j), y); lo = Math.min(lo, y); } });
  for (let n = 0; n < 3; n++) { const more = new Map(); for (const c of mine.keys()) for (const d of [-1, 1, -N, N, -N - 1, -N + 1, N - 1, N + 1]) if (!mine.has(c + d) && !more.has(c + d)) { let s = 0, m = 0; for (const e of [-1, 1, -N, N, -N - 1, -N + 1, N - 1, N + 1]) if (mine.has(c + d + e)) { s += mine.get(c + d + e); m++; } more.set(c + d, s / m); } for (const [c, y] of more) mine.set(c, y); }
  for (const [c, y] of mine) if (H[c] < 1) H[c] = y;
  hung.push({ n: k, low: r1(lo - 5 - FLOOR), deep: M[k].under ?? 30, p: flat(EDGE[k].map(here)) });
}
const gridAt = (H, x, z) => { const fx = (x - CX + HALF) / CELL, fz = (z - CZ + HALF) / CELL, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = at(i, j); return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v; };

// The upper ones, each a grid of its own.
const b64 = a => Buffer.from(a.buffer).toString('base64');
const plates = PLATE.map(k => {
  const cell = 1, b = BOX[k], x0 = Math.floor(b[0]) - 1, z0 = Math.floor(b[1]) - 1, cols = Math.ceil(b[2]) - x0 + 2, rows = Math.ceil(b[3]) - z0 + 2, y = new Int16Array(cols * rows).fill(NONE), s = new Uint8Array(cols * rows); let lo = 1e9;
  for (let j = 0, c = 0; j < rows; j++) for (let i = 0; i < cols; i++, c++) if (isOn(k, x0 + i, z0 + j)) { const t = topY(k, x0 + i, z0 + j) - FLOOR; lo = Math.min(lo, t); y[c] = Math.round(t * 10); }
  return { n: k, p: flat(EDGE[k].map(here)), deep: M[k].under ?? 30, x: x0 - CX, z: z0 - CZ, cell, cols, rows, low: r1(lo - 5), y, s };
});

mark('plates');
// Ways. Where one is over the ground it was drawn on, it is a deck; where it is under it, it is cut in (a little) or can't be ridden yet (a tunnel).
const paths = [], decks = [], ways = [], curve = (p, d) => p.map(([x, z, y]) => [x + d[0], z + d[1], y + d[2]]);
function lay(n, k, w, pts) {
  const ground = (x, z, y) => { const g = gridAt(HUNG.some(k => isOn(k, x, z)) ? H : coast, x, z); return g > y + 3 ? gridAt(coast, x, z) : g; };     // (off the edge of an island that hangs over the sea, or under it, the sea)
  const over = pts.map(p => p[2] - ground(...p)).filter(d => Math.abs(d) < 1).sort((a, b) => a - b), lift = over.length > pts.length / 3 ? Math.max(0, over[over.length >> 1]) : 0;      // the sketch draws a way a little over its ground
  pts = pts.map(([x, z, y]) => [x, z, y - lift]); ways.push({ n, k, half: w, p: flat(pts.map(here)) });
  let run = [], up = null; const close = () => { if (run.length > 1) { if (up) decks.push({ n, half: w + 0.3, rail: run.some(q => q[2] - ground(...q) > 2.5), s: k, p: flat(run.map(here)) }); else paths.push({ k, w, n, p: flat(run.map(p => here(p).slice(0, 2))) }); } };
  let last = null, under = 0, deep = 0, where = null; for (const p of pts) { const g = ground(...p), d = p[2] - g, is = d > 0.5; if (d < -3) { under++; if (-d > deep) { deep = -d; where = p; } } if (up !== null && is !== up) { if (!is) run.push(p); close(); run = is ? [last, p] : [p]; } else run.push(p); up = is; last = p; } close();
  if (under) say(`${n}: ${under} of ${pts.length} points are under the ground, by ${Math.round(deep * 3.281)} ft at most (at ${where.map(Math.round).join(', ')})`);
}
const rings = Object.values(M.mountain.plan.rings ?? {}).map(g => ({ n: 'the ring at ' + g.k, p: Array.from({ length: 61 }, (_, i) => [g.z + Math.cos(i * Math.PI / 30) * g.R, -g.x + Math.sin(i * Math.PI / 30) * g.R, g.y]) }));
for (const q of [...M.mountain.plan.roads, ...rings]) lay(q.n, 'road', 3, curve(q.p, AT.mountain));
M.ride.trails.forEach((t, i) => lay(M.ride.grades[i].n, 'dirt', 0.9, curve(t, AT.ride)));
for (const s of W.spans) lay(s.n, 'gravel', s.o || 1.2, s.p.map(([x, y, z]) => [x, z, y]));
for (const l of W.linked) if (l.kind === 'rope') { const [a, b] = l.p, L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.ceil(L / 4), sag = L * 0.03; if (Math.abs(b[1] - a[1]) / L > 0.45) say(`a rope bridge at ${Math.round(a[0])}, ${Math.round(a[2])} climbs ${Math.round(Math.abs(b[1] - a[1]) / L * 100)}%`); lay(l.n || 'rope bridge', 'dirt', 1.1, Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, a[1] + (b[1] - a[1]) * t - sag * Math.sin(Math.PI * t)]; })); }
const names = new Map(); for (const p of paths) { const n = (names.get(p.n) ?? 0) + 1; names.set(p.n, n); if (n > 1) p.n += ` ${n}`; }

mark('ways');
// The sea: the whole square, less each shore, joined to it by a cut so that it is one line.
const shores = []; {
  const wet = new Uint8Array(N * N); for (let k = 0; k < coast.length; k++) wet[k] = coast[k] < 0.15 ? 1 : 0;
  const next = new Map(), mid = (i, j, a, b) => { const u = coast[at(...a)], v = coast[at(...b)], t = Math.max(0.05, Math.min(0.95, (0.15 - u) / (v - u))); return [(a[0] + (b[0] - a[0]) * t) * CELL - HALF, (a[1] + (b[1] - a[1]) * t) * CELL - HALF]; }, id = (a, b) => at(...a) < at(...b) ? at(...a) * 2 + (b[0] !== a[0] ? 0 : 1) : id(b, a), PT = new Map();
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], d = c.map(q => wet[at(...q)]), n = d[0] + d[1] + d[2] + d[3]; if (!n || n === 4) continue; const ins = [], outs = []; for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if (d[e] === d[(e + 1) % 4]) continue; const q = id(a, b); if (!PT.has(q)) PT.set(q, mid(i, j, a, b)); (d[e] ? outs : ins).push(q); } ins.forEach((q, x) => next.set(q, outs[x])); }
  while (next.size) { const s = next.keys().next().value, ring = []; let q = s; while (next.has(q)) { ring.push(PT.get(q)); const t = next.get(q); next.delete(q); q = t; } let a = 0; ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; a += x * v - u * z; }); if (Math.abs(a / 2) > 30) shores.push({ a: a / 2, ring }); }
}
// (a shore that goes the other way round is a hollow below the sea inside an island: dry here.) Corners that hardly turn are left out.
const thin = p => { const out = []; for (const q of p) { const a = out.at(-1), b = out.at(-2); if (a && b && Math.hypot(q[0] - a[0], q[1] - a[1]) < 12) { const L = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1; if (Math.abs((q[0] - b[0]) * (a[1] - b[1]) - (q[1] - b[1]) * (a[0] - b[0])) / L < 0.35) out.pop(); } out.push(q); } return out; };
const way = Math.sign(shores.reduce((m, s) => Math.abs(s.a) > Math.abs(m.a) ? s : m).a), E = HALF + 2; let sea = way > 0 ? [[-E, -E], [-E, E], [E, E], [E, -E], [-E, -E]] : [[-E, -E], [E, -E], [E, E], [-E, E], [-E, -E]];
sea = sea.flatMap((p, i) => i ? Array.from({ length: 40 }, (_, k) => { const a = sea[i - 1], t = (k + 1) / 40; return [a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t]; }) : [p]);
for (const l of shores.filter(s => Math.sign(s.a) === way).map(s => thin(s.ring)).sort((a, b) => Math.min(...a.map(p => p[0])) - Math.min(...b.map(p => p[0])))) { const r = way * Math.sign(l.reduce((s, [x, z], i) => { const [u, v] = l[(i + 1) % l.length]; return s + x * v - u * z; }, 0)) > 0 ? l : l.reverse(); let b = [1e9]; sea.forEach((p, i) => r.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j]; })); sea = [...sea.slice(0, b[1] + 1), ...r.slice(b[2]), ...r.slice(0, b[2] + 1), ...sea.slice(b[1])]; }

mark('sea');
// Stand-ins for everything a map must have (docs/islands.md), by the town's shops: found, not chosen.
const inTown = W.shops.filter(s => Math.abs(shoreY(s[2], s[3]) - s[4]) < 3 && M.square.h(s[2] - AT.square[0], s[3] - AT.square[1]) > 0.5), mid = inTown.reduce((s, q) => [s[0] + q[2] / inTown.length, s[1] + q[3] / inTown.length], [0, 0]);
const taken = []; function spot(r) { for (let d = 0; d < 400; d += 4) for (let a = 0; a < 24; a++) { const x = mid[0] + Math.cos(a * 0.262) * d, z = mid[1] + Math.sin(a * 0.262) * d, y = shoreY(x, z); if (y < 1.5 || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + r)) continue; if ([0, 1, 2, 3, 4, 5, 6, 7].every(k => Math.abs(shoreY(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r) - y) < 0.12 * r + 0.4)) { taken.push([x, z, r]); return [r1(x - CX), r1(z - CZ)]; } } throw new Error('no room for a stand-in'); }
const spawn = spot(8), coop = spot(9), sheds = [spot(7), spot(7)], halt = spot(14), heli = spot(9), home = spot(9);
const len = p => { let d = 0; for (let i = 2; i < p.length; i += 2) d += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return d; }, longest = paths.filter(p => p.k === 'dirt' && len(p.p) < 600).sort((a, b) => len(b.p) - len(a.p)).slice(0, 8);
const places = {
  town: [r1(mid[0] - CX), r1(mid[1] - CZ)], townFlat: 20, snug: 0.45, mud: 0, pads: true, lowLifts: true, pieces: [], quiet: [], bare: [],
  buildings: [{ x: coop[0], z: coop[1], w: 9, d: 9, h: 7, own: 'shopwood', sign: 'The Echelon Co-op', face: [0, 1], roof: 'gable', color: 0x3f7d78, tint: 0x3f7d78, seed: 3 }, { x: home[0], z: home[1], w: 9, d: 8, h: 6.5, own: 'cottage', face: [0, 1], roof: 'gable', color: 0xf0d9a8, tint: 0xf0d9a8, seed: 11 }],
  coop: { name: 'The Echelon Co-op', x: coop[0], z: r1(coop[1] + 6.6), door: [coop[0], r1(coop[1] + 4.5)], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'tyres'], coffee: true, maps: true },
  shopName: 'The Echelon', framebuilder: 'The Echelon', framesNear: coop, bar: 'The Echelon', barNear: coop, innNear: home, golfNear: home,
  sheds: sheds.map(([x, z], i) => [['Town Shed', 'Harbor Shed'][i], x, z, false, ['tyres', 'brakes']]),
  spawn: { x: spawn[0], z: spawn[1], heading: 0 }, station: { name: 'The Echelon', x: halt[0], z: halt[1], facing: 0 },
  lifts: [], helipad: { name: 'Town pad', x: heli[0], z: heli[1] }, gliders: [], canoes: [], courseNear: [...home, 100], hushed: [], sprints: longest.map(p => [p.n, 24]), sights: [], lamps: [], mown: [], hides: [],
};
const dm = new Int16Array(H.length); for (let k = 0; k < H.length; k++) dm[k] = Math.round((H[k] - FLOOR) * 10);
const out = { name: 'the Echelon', size: SIZE, cell: CELL, base: FLOOR, steeper: 1, height: b64(dm), paths, water: [{ n: 'the Sound', y: -FLOOR, p: flat(sea), deep: true }], open: [], jumps: [], berms: [], biomes: [], rocks: [], trees: [], places,
  hung, decks, ways, plates: plates.map(p => ({ ...p, y: b64(p.y), s: b64(p.s) })), credit: 'The Echelon is made up.' };
const text = '// Generated by tools/build_echelon.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n'; writeFileSync(new URL('../src/echelon.js', import.meta.url), text);
console.log(`${SIZE} m square round ${CX}, ${CZ}; ${SEA.length} islands in the sea, ${hung.length} hung over it, ${plates.length} over other land (${PLATE.join(' ')}); ${shores.length} shores, ${sea.length} corners of sea; ${paths.length} stretches of way, ${decks.length} decks; ${(text.length / 1e6).toFixed(1)} MB`);
for (const s of said) console.log('  ', s); process.exit();
