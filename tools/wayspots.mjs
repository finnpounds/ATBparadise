// Finds the ways of src/ways.js on one island and prints them for src/wayspots.js: `MAP=tutorial node tools/wayspots.mjs` (about a minute; SEED=2 throws other dice, LINES=4 asks for so many).
//   lines: new trails through the emptiest ground, from one trail to another: linked bends, each banked, with rollers or a table where they run straight.
//          A few hundred strings of bends are thrown along a way that is known to go, and the one that falls most evenly and keeps clear of everything is kept (as swooplines.mjs does).
//   cuts:  where people would long since have cut the corner: between two places near each other as the crow flies and a long way round on the trails, or over the grass in town.
//          They go round the trees, so nothing is felled for one, and they are never too steep to ride.
//   spurs: from the nearest trail to a landmark, a camp, a boat, a swing, that nobody ever made a path to.
// It is dice, so a run draws other ways: the ones in the game were picked on 2026-12-28, and hand-named there. A cut that moves is found again by whoever had found it.
import { land } from './lastland.mjs';
import { holds } from './holds.mjs';
import { KEEP } from './waykeep.mjs';
const HERDS = await land(), world = await import('../src/world.js'), hikes = await import('../src/hikes.js'), V = await import('../src/venues.js'), id = process.env.MAP;
(await import('../src/horsecourse.js')).layHorsePlaces(world); hikes.layHikes(world);
const boxes = (await import('../src/boxspots.js')).layBoxes();
(await import('../src/toproads.js')).layTopRoads(world); (await import('../src/hobbyTowns.js')).layHobbyTowns(world);
if (id === 'wheelhouse') (await import('../src/lastchair.js')).layLastChair();
if (id === 'bridges') (await import('../src/marinas.js')).layMarinas();
const out = (await import('../src/outPlaces.js')).layOut(world), { bellsAlong } = await import('../src/smallPlaces.js');
if (process.env.POCKETS || process.env.VIA) (await import('../src/ways.js')).layWays(world);
const { CAMPSITES } = await import('../src/camp.js'), { launches } = await import('../src/boats.js'), { holes } = await import('../src/swim.js'), { VIEWS } = await import('../src/viewpoints.js'), { locals } = await import('../src/locals.js');
const H = await holds(world, HERDS), { HALF } = world, say = (...a) => console.error(`${id}:`, ...a), t0 = Date.now();
for (const h of hikes.HIKES) { for (const p of h.pts) H.hold(p[0], p[1], 2.5); if (h.deck) H.hold(h.deck.x, h.deck.z, 6); if (h.slide) for (const p of h.slide.pts) H.hold(p[0], p[2], 2.5); }
for (const b of boxes) H.hold(b.x, b.z, 2.5);
for (const g of world.GRINDS) for (let i = 1; i < g.pts.length; i++) { const [a, , c] = g.pts[i - 1], [b, , d] = g.pts[i], n = Math.ceil(Math.hypot(b - a, d - c) / 1.5); for (let k = 0; k <= n; k++) H.hold(a + (b - a) * k / n, c + (d - c) * k / n, 2.5); }     // (all along each rail, not at its ends alone)
for (const a of locals()) H.hold(a.x, a.z, 3);
for (const [k, x, z, , o] of out) if (k === 'bellFence') for (const b of bellsAlong(world, o.along, o)) H.hold(b.x, b.z, 1.6); else H.hold(x, z, 7);
for (const [x, z, r] of KEEP[id] ?? []) H.hold(x, z, r);
if (process.env.POCKETS || process.env.VIA) { const W = await import('../src/ways.js'); for (const l of W.LINES) for (let i = 0; i < l.pts.length; i += 2) H.hold(l.pts[i], l.pts[i + 1], 4); }

let seed = 7 + 1000 * +(process.env.SEED || 0);
const roll = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const between = (a, b) => a + (b - a) * roll(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;

// ---- The land in 2 m squares: how high, and how far each is from the nearest thing to keep off, and from the nearest tread (m) ----
const C = 2, N = Math.floor(2 * HALF / C), cell = v => Math.max(0, Math.min(N - 1, Math.floor((v + HALF) / C))), mid = i => -HALF + (i + 0.5) * C;
const Y = new Float32Array(N * N), OFF = new Float32Array(N * N).fill(12), GAP = new Float32Array(N * N).fill(60), WET = new Uint8Array(N * N);
const spread = (A, x, z, r, reach) => { for (let j = cell(z - r - reach); j <= cell(z + r + reach); j++) for (let i = cell(x - r - reach); i <= cell(x + r + reach); i++) { const d = hyp(mid(i) - x, mid(j) - z) - r; if (d < A[j * N + i]) A[j * N + i] = d; } };
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = mid(i), z = mid(j), on = world.surfaceAt(x, z); Y[k] = world.height(x, z, false); WET[k] = on === 'water' || on === 'ice' ? 1 : 0; }
for (const [x, z, r] of H.all()) spread(OFF, x, z, r, 6);
for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!WET[k] && (WET[k + 1] || WET[k - 1] || WET[k + N] || WET[k - N] || (OFF[k] > 1 && H.solid(mid(i), mid(j))))) spread(OFF, mid(i), mid(j), 0, 8); if (WET[k]) OFF[k] = -2; }
// Every tread as points 5 m apart or less, and the ways round between them (for how long the ride is).
const pts = [], at = new Map(), key = (x, z) => Math.floor(x / 8) * 65536 + Math.floor(z / 8), links = [];
const add = (x, z, p, h) => { const n = pts.length; pts.push({ x, z, p, h }); links.push([]); const k = key(x, z); at.has(k) ? at.get(k).push(n) : at.set(k, [n]); return n; };
const near = function* (x, z) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const n of at.get(key(x + i * 8, z + j * 8)) ?? []) yield n; };
const tie = (a, b, d) => { links[a].push([b, d]); links[b].push([a, d]); };
function index(p) {
  let last = -1;
  for (let i = 0; i + 3 < p.pts.length; i += 2) {
    const [ax, az, bx, bz] = p.pts.slice(i, i + 4), l = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 5)), h = world.halfAt(p, i);
    for (let k = i ? 1 : 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, q = add(x, z, p, h); if (last >= 0) tie(last, q, hyp(pts[last].x - x, pts[last].z - z)); last = q; }
    for (let d = 0; d <= l; d += 1.5) spread(GAP, ax + (bx - ax) * d / l, az + (bz - az) * d / l, h, 60);
  }
  for (let n = pts.length - 1; n >= 0 && pts[n].p === p; n--) for (const m of near(pts[n].x, pts[n].z)) if (pts[m].p !== p && hyp(pts[m].x - pts[n].x, pts[m].z - pts[n].z) < 4) tie(n, m, 1);
}
for (const p of world.PATHS) index(p);
say(`land read in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${pts.length} points of trail`);
const get = (A, x, z) => A[cell(z) * N + cell(x)], tall = (x, z) => world.height(x, z, false);
// Out from the squares in `from` over a grid of `s` metres: cost(x, z) for a metre there (0: no way), till goal. Returns [[x, z]...] from start to goal, or null.
function heap() { const h = []; return { get n() { return h.length; }, push(e) { let i = h.length; h.push(e); while (i) { const q = (i - 1) >> 1; if (h[q][0] <= e[0]) break; h[i] = h[q]; i = q; } h[i] = e; }, pop() { const top = h[0], e = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= e[0]) break; h[i] = h[c]; i = c; } h[i] = e; } return top; } }; }
function route([sx, sz], s, cost, goal, most, steep) {
  const k0 = [Math.round(sx / s), Math.round(sz / s)], K = (i, j) => i * 100003 + j, far = new Map([[K(...k0), 0]]), from = new Map(), Q = heap(), hs = new Map(); Q.push([0, ...k0]);
  const high = (i, j) => { const k = K(i, j); let v = hs.get(k); if (v === undefined) hs.set(k, v = s < 2 ? tall(i * s, j * s) : get(Y, i * s, j * s)); return v; };
  while (Q.n) {
    const [d, i, j] = Q.pop(), k = K(i, j); if (d > far.get(k)) continue; if (d > most) return null;
    if (goal(i * s, j * s)) { const out = [[i * s, j * s]]; let q = k; while (from.has(q)) { const [a, b, r] = from.get(q); out.push([a * s, b * s]); q = r; } return { way: out.reverse(), cost: d }; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) {
      const x = (i + a) * s, z = (j + b) * s; if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 12) continue; const c = cost(x, z); if (!c) continue;
      const l = hyp(a, b) * s, g = Math.abs(high(i + a, j + b) - high(i, j)) / l; if (g > steep) continue;
      const e = d + l * c * (1 + (g / (steep * 0.6)) ** 2), q = K(i + a, j + b); if (!far.has(q) || e < far.get(q)) { far.set(q, e); from.set(q, [i, j, k]); Q.push([e, i + a, j + b]); }
    }
  }
  return null;
}
function smooth(a, reach, rounds, pinned) { let out = a; for (let r = 0; r < rounds; r++) out = out.map((v, i) => { if (pinned?.[i]) return v; let s = 0; for (let d = -reach; d <= reach; d++) s += out[Math.min(out.length - 1, Math.max(0, i + d))]; return s / (2 * reach + 1); }); return out; }
const even = (P, step) => { const out = [P[0]]; let need = step; for (let i = 1; i < P.length; i++) { let [x, z] = P[i - 1], l = hyp(P[i][0] - x, P[i][1] - z); while (l >= need) { x += (P[i][0] - x) * need / l; z += (P[i][1] - z) * need / l; out.push([x, z]); l -= need; need = step; } need -= l; } return out; };
const long = P => P.reduce((n, p, i) => i ? n + hyp(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
// The way a tread runs at the point of it nearest (x, z), and that point.
const onto = (x, z, not) => { let b = null, d = 14; for (const n of near(x, z)) { const p = pts[n]; if (p.p.gap || p.p === not) continue; const e = hyp(p.x - x, p.z - z) - p.h * 0.5; if (e < d) { d = e; b = p; } } return b; };

// ---- The trails ----
const round = P => { let q = P; for (let r = 0; r < 3; r++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + 2 * p[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * p[1] + q[i + 1][1]) / 4] : p); return q; };
// POCKETS="x,z;x,z": instead of long trails through empty ground, a few short ones close together round each of those places, off a trail and back to it. For adding to an island that has its ways already: only the trails of what
// this prints are taken, put after the ones there are.
const STEP = 2, lines = [], POCKETS = process.env.POCKETS?.split(';').map(p => p.split(',').map(Number)), KNOT = +(process.env.KNOT ?? 75), knot = (x, z) => POCKETS.findIndex(q => hyp(q[0] - x, q[1] - z) < KNOT), few = new Map();
function draw(via, end, stray) {
  const V2 = via.map((p, i) => i && i < via.length - 1 ? [p[0] + between(-stray, stray), p[1] + between(-stray, stray)] : p), P = [V2[0]]; let [x, z] = V2[0], leg = 0, side = roll() < 0.5 ? 1 : -1, h = Math.atan2(V2[1][0] - x, V2[1][1] - z);
  const go = () => { x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; P.push([x, z]); }, R = [between(9, 12), between(14, 20)], aim = [between(0.35, 0.6), between(0.8, 1.15)], close = between(30, 48);
  for (let bend = 0; bend < 60 && hyp(end[0] - x, end[1] - z) > close; bend++) {
    let ux, uz, off; for (;; leg++) { const [ax, az] = V2[leg], [bx, bz] = V2[leg + 1], l = hyp(bx - ax, bz - az) || 1; ux = (bx - ax) / l; uz = (bz - az) / l; off = (x - ax) * uz - (z - az) * ux; if (leg >= V2.length - 2 || (x - ax) * ux + (z - az) * uz < l - 14) break; }
    const to = Math.atan2(ux, uz) + side * Math.max(0.2, Math.min(1.35, between(...aim) - side * off * 0.035)), turn = wrap(to - h), n = Math.max(2, Math.round(Math.abs(turn) * between(...R) / 0.8 / STEP)), bent = Array.from({ length: n }, (_, i) => Math.min(1, (i + 0.5) / n / 0.2, (1 - (i + 0.5) / n) / 0.2)), sum = bent.reduce((a, b) => a + b);
    for (const k of bent) { h += turn * k / sum; go(); }
    if (roll() < 0.42) for (let i = Math.round(between(8, 13)); i > 0; i--) go(); else for (let i = Math.round(between(0, 4)); i > 0; i--) go();       // now and then a straight, for something to ride over
    side = -side;
  }
  const h1 = Math.atan2(end[0] - x, end[1] - z), m = hyp(end[0] - x, end[1] - z) * 1.1, n = Math.max(2, Math.round(m / STEP)), from = [x, z];
  for (let i = 1; i <= n; i++) { const t = i / n, a = 2 * t ** 3 - 3 * t * t + 1, b = (t ** 3 - 2 * t * t + t) * m, c = 3 * t * t - 2 * t ** 3, d = (t ** 3 - t * t) * m; P.push([a * from[0] + b * Math.sin(h) + c * end[0] + d * Math.sin(h1), a * from[1] + b * Math.cos(h) + c * end[1] + d * Math.cos(h1)]); }
  return even(P, STEP);
}
function judge(P, by) {                        // (by: its heights are given, so what the land does under it is no matter)
  const n = P.length; if (n < (POCKETS || process.env.VIA ? 40 : 60)) return { cost: 1e9 };
  const head = P.map((_, i) => Math.atan2(P[Math.min(n - 1, i + 1)][0] - P[Math.max(0, i - 1)][0], P[Math.min(n - 1, i + 1)][1] - P[Math.max(0, i - 1)][1])), curve = smooth(head.map((_, i) => wrap(head[Math.min(n - 1, i + 1)] - head[Math.max(0, i - 1)]) / (2 * STEP)), 1, 1);
  const gap = P.map(p => get(GAP, ...p)), tight = gap.map(d => d < 5); let cost = 0, turned = 0;
  // A fence is thinner than the squares: looked for at every metre.
  for (let i = 0; i + 1 < n; i++) for (const t of [0, 0.5]) { const x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, z = P[i][1] + (P[i + 1][1] - P[i][1]) * t; if (world.blocked(x, z, 0, undefined, 0.9) && !H.byTree(x, z, 2.4)) cost += 40; }
  for (let i = 0; i < n; i++) {
    const clear = get(OFF, ...P[i]), mouth = i < 8 || i > n - 9;
    if (clear < (mouth ? 0.6 : 2.1)) cost += 6 + (2.1 - clear) * 4; else if (clear < 3 && !mouth) cost += 0.4; if (Math.max(Math.abs(P[i][0]), Math.abs(P[i][1])) > HALF - 16) cost += 60;
    if (Math.abs(curve[i]) > 1 / 8.5) cost += 3; if (tight[i] && !mouth) cost += 4; if (tight[i] && Math.abs(curve[i]) > 1 / 40 && !mouth) cost += 3; turned += Math.abs(curve[i]) * STEP;
  }
  if (cost > 700 && !by) return { cost: cost + 1000 };
  for (let i = 0; i < n; i += 2) for (let j = i + 13; j < n; j += 2) cost += Math.max(0, 15 - hyp(P[i][0] - P[j][0], P[i][1] - P[j][1])) * 1.2;
  if (cost > 700 && !by) return { cost: cost + 1000 };
  const raw = P.map(p => tall(...p)), pinned = gap.map((d, i) => d < 0.8 || i === 0 || i === n - 1), y = smooth(smooth(raw, 6, 3, pinned), 2, 2, pinned);
  for (let i = 1; i < n; i++) { const g = Math.abs(y[i] - y[i - 1]) / STEP; cost += Math.max(0, g - 0.1) * 90 + Math.max(0, Math.abs(y[i] - raw[i]) - 1.1) * 2; if (i > 1 && i < n - 2) cost += Math.max(0, Math.abs(y[i + 2] - 2 * y[i] + y[i - 2]) / 16 - 0.016) * 300; }
  return { cost: cost + Math.max(0, 1.5 - turned / (n * STEP / 28)) * 50, y, turned, curve, gap };
}
// A thrown line eased off whatever it still brushes: pushed out from things, held to its own bends by stiffness, a little at a time.
function ease(P) {
  let Q = P; const n0 = P.length; const push = (x, z) => { const c = get(OFF, x, z); if (c > 4.4) return null; const gx = get(OFF, x + 2, z) - get(OFF, x - 2, z), gz = get(OFF, x, z + 2) - get(OFF, x, z - 2), l = hyp(gx, gz); return l ? [gx / l * Math.min(0.5, (4.4 - c) * 0.16), gz / l * Math.min(0.5, (4.4 - c) * 0.16)] : null; };
  for (let r = 0; r < 70; r++) {
    const n = Q.length, D = Q.map((p, i) => i > 5 && i < n - 6 ? push(...p) : null);
    // (the push shared out over 7 points each way, so it bends the line instead of kinking it)
    let any = false; const M = Q.map((p, i) => { let a = 0, b = 0, w = 0; for (let d = -7; d <= 7; d++) { const k = 1 - Math.abs(d) / 8, e = D[i + d]; w += k; if (e) { a += e[0] * k; b += e[1] * k; any = true; } } const end = Math.min(1, Math.max(0, (Math.min(i, n - 1 - i) - 2) / 8)); return [p[0] + a / w * 3 * end, p[1] + b / w * 3 * end]; });
    if (!any) break;
    Q = M.map((p, i) => i > 2 && i < n - 3 ? [0, 1].map(k => { const four = M[i - 2][k] - 4 * M[i - 1][k] + 6 * p[k] - 4 * M[i + 1][k] + M[i + 2][k]; return p[k] - four * 0.06; }) : p); if (r % 10 === 9) Q = even(Q, STEP); if (Q.length > n0 * 1.4) break;
  }
  return even(Q, STEP);
}
const ends = [];
// Taken: what there is to ride over on it, and held on the map from here on.
function take(got, pa, pb, W) {
  // Where it runs straight and nearly level, something to ride over: three rollers, or a table on the way down.
  const { P, y, curve, gap } = got, jumps = [], n = P.length;
  for (let i = 10; i < n - 12; i++) {
    let j = i; while (j < n - 10 && Math.abs(curve[j]) < 0.028 && gap[j] > 6 && Math.abs(y[j + 1] - y[j]) / STEP < 0.09) j++; const l = (j - i) * STEP; if (l < 14) { i = Math.max(i, j); continue; }
    const m = (i + j) / 2, a = P[Math.floor(m) - 2], b = P[Math.ceil(m) + 2], h = Math.atan2(b[0] - a[0], b[1] - a[1]), c = P[Math.round(m)], g = (y[j] - y[i]) / l, put = (u, len, high, k) => jumps.push([+(c[0] + Math.sin(h) * u).toFixed(1), +(c[1] + Math.cos(h) * u).toFixed(1), +h.toFixed(3), len, high, k, 1]);
    if (l >= 24 && g < -0.015 && jumps.filter(q => q[5] === 'table').length < 2) put(0, 10, 0.7, 'table'); else for (const u of l >= 19 ? [-6.5, 0, 6.5] : [-3.3, 3.3]) put(u, 4.5, 0.4, 'roll');
    i = j + 8;
  }
  const L = { name: `Line ${lines.length + 1}`, at: P.flat().map(v => Math.round(v * 10)), y: y.map(v => Math.round(v * 100)), jumps }; lines.push(L); if (POCKETS) few.set(knot(h.x, h.z), (few.get(knot(h.x, h.z)) ?? 0) + 1); ends.push([W[0], W.at(-1), P[n >> 1]]);
  say(`   ${L.name}: ${pa.p.name} (${W[0].map(Math.round)}) to ${pb.p.name} (${W.at(-1).map(Math.round)}), middle ${P[n >> 1].map(Math.round)}, ${(y[0] - y.at(-1)).toFixed(0)} m down, ${Math.round(got.turned * 57)} degrees of bends, ${jumps.length} to ride over`);
  for (const [x, z] of P) { H.hold(x, z, 5); spread(OFF, x, z, 5, 6); }
  index({ name: L.name, half: 1.5, pts: P.flat(), late: true });
  return L;
}
// VIA="x,z;x,z;x,z|x,z;...": trails by hand, each through the places given, from a trail to a trail: swung from side to side as the ground lets it, and eased off what it brushes. For a shelf or a shore too narrow to throw at.
for (const one of process.env.VIA?.split('|') ?? []) {
  const Q = one.split(';').map(p => p.split(',').map(Number)), pa = onto(...Q[0]), pb = onto(...Q.at(-1)); if (!pa || !pb) { say(`${one}: an end is on no trail`); continue; }
  Q[0] = [pa.x, pa.z, Q[0][2] && tall(pa.x, pa.z)]; Q[Q.length - 1] = [pb.x, pb.z, Q[0][2] && tall(pb.x, pb.z)]; const high = Q[1].length > 2 ? Q.map(q => [q[2] ?? null, long(Q.slice(0, Q.indexOf(q) + 1))]) : null, V = even(round(round(even(Q, 9))), STEP), L = long(V); V.push(Q.at(-1)); let got = null;
  for (const wide of high ? [0] : [0, 2, 3, 4, 5, 6.5, 8]) for (const len of [38, 46, 56, 70]) for (let f = 0; f < 6; f++) {
    const R = V.map((p, i) => { const a = V[Math.max(0, i - 2)], b = V[Math.min(V.length - 1, i + 2)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, d = i * STEP, u = wide * Math.sin(d / len * 6.283 + f * 1.047) * Math.min(1, d / 22, (L - d) / 22) ** 2; return [p[0] + (b[1] - a[1]) / l * u, p[1] - (b[0] - a[0]) / l * u]; });
    for (const P of high ? [even(R, STEP)] : [even(R, STEP), ease(even(R, STEP))]) { const r = judge(P, high); if (!got || r.cost < got.cost) got = { ...r, P, wide, len }; }
  }
  say(`${pa.p.name} to ${pb.p.name} by hand: ${got.P.length * STEP} m, cost ${Math.round(got.cost)}, swung ${got.wide} m over ${got.len}`); if (!got.y) continue;
  // (heights given: a shelf across a face, not the lie of the land)
  if (high) { const n = got.P.length, all = high.at(-1)[1], raw = got.P.map((_, i) => { const d = i / (n - 1) * all; let k = 1; while (k < high.length - 1 && high[k][1] < d) k++; const [a, u] = high[k - 1], [b, v] = high[k]; return a + (b - a) * Math.min(1, (d - u) / (v - u)); }); got.y = smooth(raw, 4, 3, raw.map((_, i) => !i || i === n - 1)); say(`   its steepest ${Math.max(...got.y.map((v, i) => i ? Math.abs(v - got.y[i - 1]) / STEP : 0)).toFixed(2)}`); }
  take(got, pa, pb, Q);
}
{
  const want = process.env.VIA ? 0 : +(process.env.LINES ?? Math.round((2 * HALF / 1000) ** 2 * 2 + 1)), ok = (x, z) => { const c = get(OFF, x, z); return c < 2.2 ? 0 : (c < 5 ? 2.2 : 1) * (get(GAP, x, z) < 12 ? 2.4 : get(GAP, x, z) < 22 ? 1.3 : 1); };
  const hearts = []; for (let j = 10; j < N - 10; j += 6) for (let i = 10; i < N - 10; i += 6) { const k = j * N + i; if (POCKETS ? GAP[k] > 11 && OFF[k] > 4 && knot(mid(i), mid(j)) >= 0 : GAP[k] > 22 && OFF[k] > 5) hearts.push({ x: mid(i), z: mid(j), g: POCKETS ? roll() * 60 : Math.min(GAP[k], 58) + roll() * 10 }); }
  hearts.sort((a, b) => b.g - a.g); const middles = []; let tries = 0;
  for (const h of hearts) {
    if (lines.length >= want || tries > want * (POCKETS ? 14 : 7) || Date.now() - t0 > 1000 * +(process.env.MOST || 75)) break; if (POCKETS ? (few.get(knot(h.x, h.z)) ?? 0) >= 3 || GAP[cell(h.z) * N + cell(h.x)] < 11 || middles.some(m => hyp(m[0] - h.x, m[1] - h.z) < 9) : middles.some(m => hyp(m[0] - h.x, m[1] - h.z) < 60) || ends.some(e => hyp(e[2][0] - h.x, e[2][1] - h.z) < (HALF > 700 ? 170 : 90))) continue; middles.push([h.x, h.z]);
    // From its heart out to a trail, and out the other side to one that is a good way off from the first.
    const join = (x, z) => get(GAP, x, z) < 2.5 && get(OFF, x, z) > 0.6 && !!onto(x, z) && !(KEEP.shut ?? []).includes(onto(x, z).p.name), free = (x, z) => join(x, z) ? 1 : ok(x, z);
    const a = route([h.x, h.z], 6, free, join, 900, POCKETS ? 0.24 : 0.13); if (!a) continue; const A = a.way.at(-1); let best = null;
    for (const apart of POCKETS ? [120, 85, 60] : [260, 170, 110]) { const b = route([h.x, h.z], 6, (x, z) => { const c = free(x, z); return c && a.way.slice(2).some(q => hyp(q[0] - x, q[1] - z) < 26) ? c * 6 : c; }, (x, z) => join(x, z) && hyp(x - A[0], z - A[1]) > apart, 1600, POCKETS ? 0.24 : 0.13); if (b) { best = b; break; } }
    if (!best) continue; tries++;
    const pa = onto(...A), pb = onto(...best.way.at(-1)); if (!pa || !pb) continue;
    let W = [[pa.x, pa.z], ...a.way.slice(0, -1).reverse(), ...best.way.slice(1, -1), [pb.x, pb.z]]; if (tall(...W[0]) < tall(...W.at(-1))) W.reverse(); const wl = long(W); if (POCKETS ? wl < 80 || wl > 330 : wl < 170 || wl > 900) continue;
    const same = (p, q) => hyp(p[0] - q[0], p[1] - q[1]) < (POCKETS ? 22 : 70); if (ends.some(e => same(e[0], W[0]) && same(e[1], W.at(-1)) || same(e[1], W[0]) && same(e[0], W.at(-1)))) continue;
    const via = even(W, 34); via[0] = W[0]; if (hyp(via.at(-1)[0] - W.at(-1)[0], via.at(-1)[1] - W.at(-1)[1]) < 20) via.pop(); via.push(W.at(-1));
    const thrown = []; for (let k = 0; k < 420; k++) { const P = draw(via, W.at(-1), between(1, 9)), r = judge(P); thrown.push({ ...r, P }); }
    let got = null; for (const t of thrown.sort((a, b) => a.cost - b.cost).slice(0, 40)) { const P = ease(t.P), r = judge(P); for (const o of [t, { ...r, P }]) if (!got || o.cost < got.cost) got = o; }
    const poor = !got.y || got.cost / got.P.length > (POCKETS ? 0.8 : 0.42); say(`a trail ${pa.p.name} to ${pb.p.name}: ${got.P.length * STEP} m, cost ${Math.round(got.cost)}${poor ? ', no' : ''}`); if (poor) continue;
    take(got, pa, pb, W); if (POCKETS) few.set(knot(h.x, h.z), (few.get(knot(h.x, h.z)) ?? 0) + 1);
  }
}

// ---- The short cuts ----
const trunk = (x, z) => H.byTree(x, z, 1.25), over = (x, z) => { const g = get(GAP, x, z); if (g < 1) return world.blocked(x, z, 0, undefined, 0.6) ? 0 : 1; if (g < 2.6) return OFFat(x, z) ? 1.6 : 0; if (!OFFat(x, z) || trunk(x, z) || world.surfaceAt(x, z) === 'road') return 0; return 1; };
const OFFat = (x, z) => H.free(x, z) && !world.blocked(x, z, 0, undefined, 0.8) && !get(WET, x, z);
const thin = P => { const keep = new Set([0, P.length - 1]); (function cut(a, b) { let most = 0.35, k = -1; const [ax, az] = P[a], dx = P[b][0] - ax, dz = P[b][1] - az, l = hyp(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - ax) * dz - (P[i][1] - az) * dx) / l; if (d > most) { most = d; k = i; } } if (k > 0) { keep.add(k); cut(a, k); cut(k, b); } })(0, P.length - 1); return [...keep].sort((a, b) => a - b).map(i => P[i]); };
const flat = P => thin(P).flatMap(p => p.map(v => Math.round(v * 10) / 10)), laid = [], beside = P => laid.some(q => { let n = 0; for (const p of P) if (q.some(o => hyp(o[0] - p[0], o[1] - p[1]) < 7)) n++; return n > P.length * 0.25; }), cuts = [], spurs = [];
const steepest = P => { const q = even(P, 1.5); let g = 0; for (let i = 1; i < q.length; i++) g = Math.max(g, Math.abs(tall(...q[i]) - tall(...q[i - 1])) / 1.5); return g; };
{
  const area = (2 * HALF / 1000) ** 2, want = +(process.env.CUTS ?? Math.round(4 + area * 4)), pairs = [];
  for (let a = 0; a < pts.length; a += 2) {
    const A = pts[a]; if (A.p.gap || get(OFF, A.x, A.z) < 0.6) continue;
    const rode = new Map([[a, 0]]), Q = heap(); Q.push([0, a]); while (Q.n) { const [d, n] = Q.pop(); if (d > rode.get(n) || d > 420) continue; for (const [m, l] of links[n]) if (!rode.has(m) || d + l < rode.get(m)) { rode.set(m, d + l); Q.push([d + l, m]); } }
    let best = null; for (let r = 8; r <= 88; r += 4) for (let q = 0; q < 24; q++) for (const b of at.get(key(A.x + r * Math.sin(q * 0.262), A.z + r * Math.cos(q * 0.262))) ?? []) {
      if (b <= a) continue; const B = pts[b], d = hyp(B.x - A.x, B.z - A.z); if (d < 13 || d > 88 || B.p.gap) continue; const ride = Math.min(420, rode.get(b) ?? 420), saves = ride - d; if (saves < 30 || ride < d * 1.75) continue;
      const g = Math.abs(tall(A.x, A.z) - tall(B.x, B.z)) / d; if (g > 0.17) continue; const score = Math.min(saves, 220) * (1 - 0.35 * d / 88) * (1 - g * 2) * (0.7 + 0.6 * roll()); if (!best || score > best.score) best = { a, b, d, ride, score };
    }
    if (best) pairs.push(best);
  }
  pairs.sort((p, q) => q.score - p.score); const ends = []; let tries = 0;
  for (const { a, b, d, ride } of pairs) {
    if (cuts.length >= want || tries > want * 30) break; const A = pts[a], B = pts[b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, apart = area < 1.5 ? 46 : 70; if (ends.some(e => hyp(e[0] - mx, e[1] - mz) < apart)) continue; tries++;
    const r = route([A.x, A.z], 1, over, (x, z) => hyp(x - B.x, z - B.z) < 1.2, d * 1.9, 0.24); if (!r) continue;
    let P = round([[A.x, A.z], ...r.way.slice(1, -1), [B.x, B.z]]); if (long(P) > d * 1.45) continue;
    let along = 0; for (const p of P) if (get(GAP, ...p) < 1) along++; if (along > Math.min(12, P.length * 0.45)) continue; if (steepest(P) > 0.27 || P.some(p => get(GAP, ...p) > 2.6 && H.byTree(...p, 1)) || beside(P)) continue;
    ends.push([mx, mz]); laid.push(P); cuts.push({ n: `Cut ${cuts.length + 1}`, p: flat(P), ride: Math.round(ride), d: Math.round(long(P)) }); for (const p of P) H.hold(...p, 1.5);
    say(`   cut ${cuts.length}: ${A.p.name} (${Math.round(A.x)}, ${Math.round(A.z)}) to ${B.p.name} (${Math.round(B.x)}, ${Math.round(B.z)}), ${Math.round(long(P))} m for ${ride >= 420 ? 'more than 420' : Math.round(ride)}`);
  }
}
{
  const things = [...(KEEP.to?.[id] ?? []).map(([x, z, n]) => [x, z, 3, n]), ...out.filter(p => p[0] !== 'bellFence').map(([k, x, z]) => [x, z, 3.2, k]), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2.8, s.n]), ...CAMPSITES.map(c => [c.x, c.z, 4, 'a camp']), ...launches().map(l => [l.x, l.z, 2, 'a boat']), ...holes().map(h => [h.x, h.z, 2.5, h.name]), ...VIEWS.map(v => [v.x, v.z, 2.5, 'a view'])];
  for (const [x, z, r, n] of things) {
    if (!Number.isFinite(x + z)) continue; const g = get(GAP, x, z); if (g < r + 2.5 || g > 58 || hikes.HIKES.some(h => h.pts.some(p => hyp(p[0] - x, p[1] - z) < r + 3)) || laid.some(P => P.some(p => hyp(p[0] - x, p[1] - z) < r + 2))) continue;
    const free = (X, Z) => hyp(X - x, Z - z) < r + 9 ? (trunk(X, Z) || world.blocked(X, Z, 0, undefined, 0.5) || get(WET, X, Z) ? 0 : 1) : over(X, Z), from = [0, 1, 2, 3, 4, 5, 6, 7].map(a => [x + (r + 0.6) * Math.sin(a * 0.785), z + (r + 0.6) * Math.cos(a * 0.785)]).filter(p => free(...p));
    let best = null; for (const f of from) { const w = route(f, 1, free, (X, Z) => get(GAP, X, Z) < 0.4, 75, 0.3); if (w && (!best || w.cost < best.cost)) best = w; } if (!best) continue;
    const P = round(best.way), t = onto(...P.at(-1)); if (t) P.push([t.x, t.z]); if (long(P) < 5 || steepest(P) > 0.32) continue; laid.push(P); spurs.push(flat(P)); for (const p of P) H.hold(...p, 1.5); say(`   spur to ${n}: ${Math.round(long(P))} m`);
  }
}
say(`${lines.length} trails, ${cuts.length} short cuts, ${spurs.length} spurs in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(JSON.stringify({ lines, cuts: cuts.map(({ n, p, ride, d }) => ({ n, p, saves: ride >= 420 ? 0 : ride - d })), spurs }));
