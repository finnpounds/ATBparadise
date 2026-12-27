// Finds the footpaths between the trails (src/hikes.js). `node tools/hikespots.mjs` looks on every island and writes src/hikespots.js; with ids after it, only those are
// looked for again and the others stay as they are; `MAP=paradise node tools/hikespots.mjs` prints one island's and writes nothing. Two kinds:
//   a walk: from a trail up to a place worth getting to (a brow, a waterfall, the middle of a wide empty stretch) and on down to another trail, or back the same way;
//   a cut: straight up a bank between two trails that are a long ride apart.
// Every one is walked both ways (tools/hikewalk.mjs) before it is kept. Run it again if check.mjs says one is in the way of something new.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(import.meta.url);

if (!process.env.MAP) {
  const { OPEN } = await import('../src/maps.js'), { HIKING } = await import('../src/hikespots.js'), out = { ...HIKING }, todo = process.argv.length > 2 ? process.argv.slice(2) : [...OPEN];
  const one = id => new Promise(done => execFile(process.execPath, [here], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, text, err) => { if (e) { console.error(id, err); process.exit(1); } const said = text.trim().split('\n'); out[id] = JSON.parse(said.pop()); console.log(said.join('\n')); done(); }));
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (todo.length) await one(todo.shift()); }));
  writeFileSync(new URL('../src/hikespots.js', import.meta.url), `// The footpaths on each island (hikes.js): name, corners [x, z, ...], and for a walk what is at its end and where, [x, z, the way you look]. Written by tools/hikespots.mjs: change that, not this.\nexport const HIKING = {\n${OPEN.filter(id => out[id]?.length).map(id => `  ${id}: [\n${out[id].map(h => `    ${JSON.stringify(h)},`).join('\n')}\n  ],`).join('\n')}\n};\n`);
} else {
  const { land } = await import('./lastland.mjs'), HERDS = await land(), world = await import('../src/world.js'), hikes = await import('../src/hikes.js'), { walkHike } = await import('./hikewalk.mjs');
  const { layHorsePlaces, COURSES } = await import('../src/horsecourse.js'), { bigKeep } = await import('../src/golfkeep.js'), { PATCHES } = await import('../src/forage.js'), { BRASS } = await import('../src/brass.js'), { onRun } = await import('../src/pistes.js'), { falls } = await import('../src/falls.js'), { seen } = await import('../src/viewpoints.js');
  layHorsePlaces(world);
  const { HALF } = world, C = 4, N = Math.floor(2 * HALF / C), at = i => -HALF + (i + 0.5) * C, say = (...a) => console.log(`${process.env.MAP}:`, ...a);

  // ---- What a path keeps off ----
  const SQ = 16, held = new Map(), hold = (x, z, r) => { if (Number.isFinite(x + z + r)) for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const k = i * 65536 + j; held.has(k) ? held.get(k).push([x, z, r]) : held.set(k, [[x, z, r]]); } };
  for (const [x, z, r] of bigKeep([], HERDS.LAIRS)) hold(x, z, r > 30 ? r * 0.8 : Math.min(r, 10));
  for (const h of HERDS) for (const [x, z] of h.animals) hold(x, z, 6);
  for (const c of world.CROSSINGS) for (let u = 0; u <= c.len; u += 3) hold(c.a[0] + Math.sin(c.heading) * u, c.a[1] + Math.cos(c.heading) * u, c.w / 2 + 3);   // (a gap's bridge, also one that is still down: mended, it hangs over whatever ran below)
  { const D = await import('../src/sheepdog.js'); if (D.FIELD) hold(...D.toWorld(0, D.DEEP / 2), D.HALF + 12); }   // (and the sheepdog trials' field)
  for (const [x, z, r] of [...world.QUIET, ...world.STILL]) hold(x, z, Math.min(r, 40));
  for (const [x, z, r] of world.ROCKS) hold(x, z, r + 1); for (const q of world.LOGS) hold(q[0], q[1], (q[2] || 1) + 1.5);
  for (const [x, z] of world.ROLLERS ?? []) hold(x, z, 7);
  for (const s of world.SKINNIES) for (const u of [0, 0.5, 1]) hold(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, 7);
  for (const m of [...world.PUDDLES, ...world.BERM_SPOTS, ...world.ROLL_SPOTS, ...world.DIGS, ...world.MUD, ...PATCHES, ...BRASS]) hold(m.x, m.z, 4);
  for (const b of world.BOGS) hold(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2);
  for (const f of world.FLOORS) hold(f.x, f.z, (f.r ?? Math.hypot(f.hw, f.hd)) + 2.5);
  for (const g of world.GRINDS) for (const p of g.pts) hold(p[0], p[2], 3);
  for (const c of COURSES) hold(c.x, c.z, 40);
  for (const p of world.PLATES) hold(p.x, p.z, 4);
  const free = (x, z) => !(held.get(Math.floor(x / SQ) * 65536 + Math.floor(z / SQ)) ?? []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  const trunks = new Map(); for (const [x, z] of world.TREES) { const k = Math.floor(x / 4) * 65536 + Math.floor(z / 4); trunks.has(k) ? trunks.get(k).push([x, z]) : trunks.set(k, [[x, z]]); }
  const byTree = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (trunks.get((Math.floor(x / 4) + i) * 65536 + Math.floor(z / 4) + j)?.some(t => Math.hypot(t[0] - x, t[1] - z) < r)) return true; return false; };
  const solid = (x, z) => world.blocked(x, z, 0, undefined, 1.1) && !byTree(x, z, 2.6);

  // ---- The country in 4 m squares: how high, what it costs to cross, and how far off the nearest trail ----
  const Y = new Float32Array(N * N), COST = new Float32Array(N * N), GAP = new Float32Array(N * N), JOIN = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = at(i), z = at(j), [d, p, n] = world.nearestPath(x, z), on = world.surfaceAt(x, z), wet = on === 'water' || on === 'ice';
    Y[k] = world.height(x, z, false); GAP[k] = d - (p ? world.halfAt(p, n) : 0);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 14) continue;
    if (!free(x, z) || world.capAt(x, z) > 0.3 || (world.CITY && world.CITY.blocked(x, z, 1.2))) continue;
    if (GAP[k] < 3.4) { JOIN[k] = on !== 'water' && !p.gap && !world.onDeck(x, z) && !solid(x, z) ? 1 : 0; COST[k] = JOIN[k] ? 3 : 0; continue; }
    if (solid(x, z) || on === 'road') continue;
    COST[k] = wet ? 5 : (onRun(x, z) ? 2.5 : 1) * (byTree(x, z, 1.4) ? 1.25 : 1);
  }
  // Water only where it is narrow: a square of it with no bank within 8 m is no way across.
  const wetAt = (i, j) => world.waterAt(at(i), at(j)) >= 0;
  for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) if (COST[j * N + i] === 5) { let bank = false; for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if ((!wetAt(i + a, j + b) || !wetAt(i + 2 * a, j + 2 * b)) && (!wetAt(i - a, j - b) || !wetAt(i - 2 * a, j - 2 * b))) bank = true; if (!bank) COST[j * N + i] = 0; }
  const MOVES = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && !(a % 2 === 0 && b % 2 === 0)) MOVES.push([a, b, Math.hypot(a, b) * C]);
  // Out from (i, j) as far as `most` (cost): goal(k) true ends it there. Returns the squares from start to end, or null. `shun`: squares that cost more.
  const far = new Float64Array(N * N), from = new Int32Array(N * N), mark = new Int32Array(N * N); let turn = 0;
  function route(si, sj, goal, most, { shun = null, steep = 1, joins = false } = {}) {
    turn++; const s = sj * N + si, heap = [[0, s]]; far[s] = 0; from[s] = -1; mark[s] = turn;
    const push = e => { let i = heap.length; heap.push(e); while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= e[0]) break; heap[i] = heap[q]; i = q; } heap[i] = e; };
    const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return top; };
    while (heap.length) {
      const [d, k] = pop(); if (d > far[k]) continue; if (d > most) return null;
      if (k !== s && goal(k)) { const out = []; for (let q = k; q >= 0; q = from[q]) out.push(q); return { way: out.reverse(), cost: d }; }
      if (k !== s && JOIN[k] && !joins) continue;                       // a trail ends it: nobody walks on along one
      const i = k % N, j = (k - i) / N;
      for (const [a, b, l] of MOVES) {
        const q = k + b * N + a; if (i + a < 0 || i + a >= N || j + b < 0 || j + b >= N || !COST[q]) continue;
        if (a % 2 && b % 2 === 0 && b || b % 2 && a % 2 === 0 && a) { const m1 = k + Math.trunc(b / 2) * N + Math.trunc(a / 2), m2 = q - Math.trunc(b / 2) * N - Math.trunc(a / 2); if (!COST[m1] || !COST[m2]) continue; }
        else if (a && b && (!COST[k + a] && !COST[k + b * N])) continue;
        const g = Math.abs(Y[q] - Y[k]) / l; if (g > steep || g > 0.45 && COST[q] === 2.5) continue;
        const c = d + l * COST[q] * (1 + (g / 0.7) ** 2) * (shun?.has(q) ? 7 : 1);
        if (mark[q] !== turn || c < far[q]) { mark[q] = turn; far[q] = c; from[q] = k; push([c, q]); }
      }
    }
    return null;
  }
  // The squares of a way as a line of corners: no more than it takes to stay within 1.6 m of them.
  const corners = way => { const P = way.map(k => [at(k % N), at(Math.floor(k / N))]), keep = new Set([0, P.length - 1]); (function cut(a, b) { let most = 1.6, at = -1; const [ax, az] = P[a], dx = P[b][0] - ax, dz = P[b][1] - az, l = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const t = Math.max(0, Math.min(1, ((P[i][0] - ax) * dx + (P[i][1] - az) * dz) / l / l)), d = Math.hypot(P[i][0] - ax - dx * t, P[i][1] - az - dz * t); if (d > most) { most = d; at = i; } } if (at > 0) { keep.add(at); cut(a, at); cut(at, b); } })(0, P.length - 1); return [...keep].sort((a, b) => a - b).map(i => P[i]); };
  // Run on to the middle of the trail it comes to.
  const join = (P, end) => { const [x, z] = end ? P.at(-1) : P[0], [, p, n] = world.nearestPath(x, z), q = [p.pts[n], p.pts[n + 1]]; if (Math.hypot(q[0] - x, q[1] - z) > 1) end ? P.push(q) : P.unshift(q); return p; };
  const flat = P => P.flatMap(p => p.map(v => Math.round(v * 2) / 2));

  // ---- Trying one: laid out as the game would, clear of everything, and not too steep ----
  const kept = [];
  function sound(h) {
    const o = hikes.planned(world, h.p, h.end), short = h.end ? 60 : 14; if (o.len < short) return 'too short';
    for (let i = 0; i < o.pts.length; i++) {
      const [x, z] = o.pts[i], [d, p, n] = world.nearestPath(x, z), near = d - world.halfAt(p, n) < 2.5, last = Math.min(i, o.pts.length - 1 - i) * 2.5;
      if (near && last > 14) return 'runs along a trail'; if (!near && (!free(x, z) || solid(x, z))) return 'something in the way'; if (!near && world.surfaceAt(x, z) === 'road') return 'on a road';
    }
    for (const p of o.parts) if (p.k === 'deck') for (let i = 1; i + 1 < p.knots.length; i++) { const [a, b, c] = p.knots.slice(i - 1, i + 2), u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; if ((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v) < 0.1) return 'a stair turning back on itself'; }
    for (const p of o.parts) if (p.k === 'deck') for (const f of hikes.floorsOf(world, p.knots)) for (const v of f.r ? [0] : [-f.hd, 0, f.hd]) for (const u of [-1, 1]) { const x = f.x + f.s * v + f.c * u, z = f.z + f.c * v - f.s * u, [d, q, n] = world.nearestPath(x, z); if (d < world.halfAt(q, n) + 0.3) return 'a stair out on the trail'; }
    let stair = 0, boards = 0;
    for (const p of o.parts) if (p.k === 'deck') for (let i = 0; i + 1 < p.knots.length; i++) {
      const [a, b] = [p.knots[i], p.knots[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.abs(b[2] - a[2]) / Math.max(0.5, l - (i ? 1.19 : 0) - (i + 2 < p.knots.length ? 1.19 : 0)); if (g > 1.25) return `a flight of ${g.toFixed(2)}`;
      for (let d = 0.5; d < l; d += 0.5) { const t = d / l, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, up = world.height(x, z, false) - a[2] - (b[2] - a[2]) * t; if (up > 0.3 || up < -4.5) return `a flight ${up.toFixed(1)} m off the ground`; }
      if (g > 0.25) stair += Math.abs(b[2] - a[2]); else boards += l;
    }
    Object.assign(h, { len: o.len, up: o.up, stair, boards }); return '';
  }
  const clashes = o => kept.some(k => { const [a, b, c, d] = k.box, [e, f, g, i] = o.box; return a < f + 12 && b > e - 12 && c < i + 12 && d > g - 12 && o.pts.some(([x, z]) => k.pts.some(q => Math.hypot(q[0] - x, q[1] - z) < 9)); });
  const take = h => { const no = sound(h); if (no) return no; const o = hikes.planned(world, h.p, h.end); if (clashes(o)) return 'beside another'; kept.push({ ...h, pts: o.pts, box: o.box }); return ''; };

  // ---- Cuts: a bank between two trails, a long way round by wheel ----
  const area = (2 * HALF / 1000) ** 2, why = {}, no = w => { why[w.replace(/-?\d\.\d+/g, v => Math.round(v))] = (why[w.replace(/-?\d\.\d+/g, v => Math.round(v))] ?? 0) + 1; };
  { const heads = []; for (const p of world.PATHS) if (!p.gap) for (let i = 0, d = 0; i + 3 < p.pts.length; i += 2) { const l = Math.hypot(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]); if (d <= 0) { heads.push({ x: p.pts[i], z: p.pts[i + 1], p, i, y: world.height(p.pts[i], p.pts[i + 1], false) }); d = 9; } d -= l; }
    const pairs = [], tile = new Map(); for (const h of heads) { const k = `${Math.floor(h.x / 60)},${Math.floor(h.z / 60)}`; tile.has(k) ? tile.get(k).push(h) : tile.set(k, [h]); }
    const ride = (a, b) => { if (a.p !== b.p) return a.p.name && a.p.name === b.p.name ? 100 : 400; let l = 0; for (let i = Math.min(a.i, b.i); i < Math.max(a.i, b.i); i += 2) l += Math.hypot(a.p.pts[i + 2] - a.p.pts[i], a.p.pts[i + 3] - a.p.pts[i + 1]); return l; };
    for (const a of heads) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of tile.get(`${Math.floor(a.x / 60) + i},${Math.floor(a.z / 60) + j}`) ?? []) {
      const up = b.y - a.y, d = Math.hypot(b.x - a.x, b.z - a.z); if (up < 5 || d < 14 || d > 60 || up / d < 0.3 || up / d > 0.95) continue;
      const r = ride(a, b); if (r < d * 4 || (a.p !== b.p && heads.some(h => h.p === b.p && Math.hypot(h.x - a.x, h.z - a.z) < 13))) continue;
      pairs.push({ a, b, score: up * (0.5 + Math.min(1, up / d)) });
    }
    pairs.sort((p, q) => q.score - p.score); const done = [], poor = [], want = Math.round(area * 3); let tries = 0;
    for (const { a, b } of pairs) {
      if (done.length >= want || tries > 1500) break; const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (done.some(q => Math.hypot(q[0] - mx, q[1] - mz) < 130) || poor.some(q => Math.hypot(q[0] - mx, q[1] - mz) < 14)) continue; tries++;
      const cell = (x, z) => Math.floor((z + HALF) / C) * N + Math.floor((x + HALF) / C), s = cell(a.x, a.z), e = cell(b.x, b.z), l = Math.hypot(b.x - a.x, b.z - a.z), end = k => Math.hypot(k % N - e % N, Math.floor(k / N) - Math.floor(e / N)) < 2.3 && JOIN[k];
      if (!COST[s]) continue; const r = route(s % N, Math.floor(s / N), k => end(k), l * 6, { steep: 1.15, joins: false }); if (!r) { no('cut: no way'); poor.push([mx, mz]); continue; }
      const P = corners(r.way); join(P, false); join(P, true); const h = { p: flat(P), trails: [a.p.name, b.p.name] }, w = take(h); if (w) { no(`cut: ${w}`); poor.push([mx, mz]); continue; } done.push([mx, mz]);
    }
    say(`${pairs.length} banks, ${done.length} cuts`); }

  // ---- Walks ----
  { const things = [...world.SIGHTS, ...world.WORKSHOPS, ...world.SUMMITS, world.SPAWN].filter(Boolean).map(s => [s.x, s.z]), water = falls().map(f => [f.end[0], f.end[2], f.drop]);
    const spots = [];
    for (let j = 4; j < N - 4; j += 3) for (let i = 4; i < N - 4; i += 3) {
      const k = j * N + i, x = at(i), z = at(j); if (!COST[k] || COST[k] >= 2.5 || GAP[k] < 18 || world.waterAt(x, z) >= 0) continue;
      const y = Y[k], around = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => world.height(x + a, z + b, false)); if (Math.max(...around, y) - Math.min(...around, y) > 1.3) continue;
      let ring = 0; for (let a = 0; a < 8; a++) ring += world.height(x + 45 * Math.sin(a * 0.785), z + 45 * Math.cos(a * 0.785), false) / 8;
      const fall = water.find(w => Math.hypot(w[0] - x, w[1] - z) < 26 && Math.hypot(w[0] - x, w[1] - z) > 9 && w[2] > 2), thing = Math.min(200, ...things.map(t => Math.hypot(t[0] - x, t[1] - z)));
      spots.push({ i, j, x, z, fall, base: Math.min(GAP[k], 130) * 0.8 + Math.min(thing, 120) * 0.3 + Math.max(-10, Math.min(24, y - ring)) * 3.5 + (fall ? 70 : 0) });
    }
    const want = Math.round(area * 5), got = [], apart = 150; let tries = 0;
    for (const s of spots) s.near = 400;
    while (got.length < want && tries++ < want * 7) {
      let s = null; for (const q of spots) if (!q.off && q.near > apart && (!s || q.base + q.near * 0.12 > s.base + s.near * 0.12)) s = q; if (!s) break; s.off = true;
      const quit = w => { no(`walk: ${w}`); for (const q of spots) if (Math.hypot(q.x - s.x, q.z - s.z) < 24) q.off = true; };
      const a = route(s.i, s.j, k => !!JOIN[k], 1400); if (!a) { quit('no way to it'); continue; }
      const shun = new Set(); for (const k of a.way.slice(2)) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) shun.add(k + j * N + i);
      const e = a.way.at(-1), ex = at(e % N), ez = at(Math.floor(e / N)), b = route(s.i, s.j, k => !!JOIN[k] && Math.hypot(at(k % N) - ex, at(Math.floor(k / N)) - ez) > 90, Math.max(500, a.cost * 3.5), { shun });
      const A = corners(a.way).reverse(), B = b ? corners(b.way) : [A.at(-1)], from = join(A, false), to = b ? join(B, true) : null, P = [...A, ...B.slice(1)];
      // The way you look from there: over the most of the country, of the ways a level deck (hikes.js) fits, its back edge at the path.
      const line = hikes.eased(flat(P)); let place = null, most = -1; for (let r = 0; r < 16; r++) {
        const a = r * Math.PI / 8, v = s.fall ? Math.cos(a - Math.atan2(s.fall[0] - s.x, s.fall[1] - s.z)) * 100 : [-1, 0, 1].reduce((n, q) => n + seen(s.x, s.z, a + q * Math.PI / 8), 0); if (v <= most) continue;
        const D = hikes.deckOf(world, [s.x + Math.sin(a) * 2.7, s.z + Math.cos(a) * 2.7, a]); if (D.step > 0.42 || D.step < -0.1 || D.y - D.low > 2.6 || s.fall && v < 50) continue;
        if ([-2.6, 0, 2.6].some(u => [-1, 0, 2.2].some(v => { const [x, z] = D.put(u, v); return !free(x, z) || solid(x, z) || world.waterAt(x, z) >= 0; }))) continue;
        const inDeck = ([x, z]) => { const dx = x - D.x, dz = z - D.z, si = Math.sin(a), co = Math.cos(a); return Math.abs(dx * co - dz * si) < hikes.DECK.hw + 0.7 && Math.abs(dx * si + dz * co) < hikes.DECK.hd + 0.5; }; if (line.some(inDeck)) continue;
        most = v; place = [D.x, D.z, a].map(v => Math.round(v * 100) / 100);
      }
      if (!place) { quit('no level ground for a deck'); continue; }
      const h = { p: flat(P), end: s.fall ? 'falls' : 'top', at: place, trails: [from.name, to?.name], view: most, thru: !!b }; let w = take(h);
      if (w && b) { h.p = flat([...A]); h.thru = false; h.trails = [from.name]; w = take(h); }
      if (w) { quit(w); continue; }
      kept.at(-1).end = s.fall ? 'falls' : ['cairn', 'bell', 'tin', 'cairn', 'glass'][got.length % 5];
      got.push(s); for (const q of spots) q.near = Math.min(q.near, Math.hypot(q.x - s.x, q.z - s.z));
    }
    say(`${spots.length} spots, ${got.length} walks of ${want}`); }
  say(JSON.stringify(why));

  // ---- A slide down beside the stairs of the ones with the hill for it ----
  { const all = [], over = k => [...kept, ...[]].some(h => h !== k.h && h.pts.some(q => Math.hypot(q[0] - k.x, q[1] - k.z) < 3));
    for (const h of kept) if (h.up >= 7) for (let i = 1; i < h.pts.length - 1; i += 2) for (let j = 1; j < h.pts.length - 1; j += 2) {
      const [a, b] = [h.pts[i], h.pts[j]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), drop = a[2] - b[2]; if (d < 18 || d > 72 || drop / d < 0.3 || drop / d > 0.62) continue;
      const ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d;
      for (const s of [-3, 3]) {
        const L = [a[0] - uz * s + ux * 1.5, a[1] + ux * s + uz * 1.5, b[0] - uz * s - ux, b[1] + ux * s - uz], S = hikes.slideOf(world, L); let bad = false;
        for (const [k, [x, y, z]] of S.pts.entries()) { const [d, p, n] = world.nearestPath(x, z), up = y - world.height(x, z, false); if (up > 1.7 || !free(x, z) || solid(x, z) || world.waterAt(x, z) >= 0 || d - world.halfAt(p, n) < 3 || world.surfaceAt(x, z) === 'road' || h.pts.some(q => Math.hypot(q[0] - x, q[1] - z) < 2) || h.at && Math.hypot(h.at[0] - x, h.at[1] - z) < 4.5 || over({ h, x, z })) { bad = true; break; } }
        const foot = S.pts.at(-1), end = world.height(foot[0] + ux * 2, foot[2] + uz * 2, false); if (bad || foot[1] - world.height(foot[0], foot[2], false) > 0.9 || Math.abs(end - foot[1]) > 1.2) continue;
        const q = { d: 0, v: 1 }; let top = 0; for (let t = 0; t < 40 && hikes.slideStep(S, q, 1 / 60); t += 1 / 60) top = Math.max(top, q.v); if (q.t > 30 || top < 4) continue;
        all.push({ h, L: L.map(v => Math.round(v * 10) / 10), score: S.drop + d * 0.2, t: q.t, top, drop: S.drop, d });
      }
    }
    all.sort((a, b) => b.score - a.score); const put = []; for (const c of all) if (put.length < Math.max(2, Math.round(area * 0.9)) && !c.h.slide && put.every(q => Math.hypot(q.L[0] - c.L[0], q.L[1] - c.L[1]) > 220)) { c.h.slide = c.L; put.push(c); say(`a slide of ${c.d.toFixed(0)} m, ${c.drop.toFixed(0)} down, ${c.t.toFixed(1)} s, ${c.top.toFixed(1)} m/s at ${c.L[0]}, ${c.L[1]}`); } if (!put.length) say('no slide'); }

  // ---- Named, laid, and walked ----
  { const { WATERS } = world, used = new Set(), bare = n => (n ?? '').replace(/^The /, '').replace(/ of (the )?/g, ' ').replace(/^(Sentiero|Strada|Via|Viale|Anello|Pieve|Discesa|Rue|Col|Pointe|Pic) (dei|delle|della|degli|del|di|d'|a|du|de la|des|de)? ?/i, '').replace(/ (Falls|Overlook|Lookout|Trail|Road|Loop|Street|Path|Avenue|Drive|Lane|Way|Run|Flow|Line|Boardwalk|Greenway|Spur|Connector|Traverse|Track|Weg|Steps|Stairs|Link|St|Rd|Ave)$/i, '').trim();
    const near = (list, x, z, r) => list.filter(s => s.n || s.name).map(s => [Math.hypot(s.x - x, s.z - z), s.n ?? s.name]).filter(s => s[0] < r).sort((a, b) => a[0] - b[0]).map(s => bare(s[1]));
    kept.forEach((h, i) => {
      const [x, z] = h.at ?? h.pts[h.pts.length >> 1], brook = h.end === 'falls' ? WATERS.map(w => ({ n: w.name, x: w.p.reduce((b, v, i) => i % 2 ? b : Math.hypot(v - x, w.p[i + 1] - z) < Math.hypot(b[0] - x, b[1] - z) ? [v, w.p[i + 1]] : b, [1e9, 1e9]) })).map(w => ({ n: w.n, x: w.x[0], z: w.x[1] })) : [];
      const words = h.end === 'falls' ? ['Falls Path', 'Falls Walk', 'Cascade Path'] : h.stair > 7 ? (h.end ? ['Stairs', 'Steps', 'Climb'] : ['Steps', 'Stairs', 'Staircase']) : h.boards > 14 ? ['Boardwalk', 'Boards'] : h.end ? (h.up > 22 ? ['Lookout', 'Climb', 'Brow'] : [['Walk', 'Ramble', 'Footpath'], ['Footpath', 'Wander', 'Walk'], ['Ramble', 'Walk', 'Round']][i % 3]) : ['Cut', 'Shortcut', 'Scramble'];
      const bases = [...near(brook, x, z, 40), ...near(world.SIGHTS, x, z, 130), ...h.trails.filter(Boolean).map(bare), ...near([...world.SIGHTS, ...world.SUMMITS], x, z, 500), ...world.PATHS.filter(p => p.name).map(p => [Math.min(...Array.from({ length: Math.ceil(p.pts.length / 8) }, (_, i) => Math.hypot(p.pts[i * 8] - x, p.pts[i * 8 + 1] - z))), bare(p.name)]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(p => p[1])].filter(b => b && b.length < 22);
      const base = bases.find(b => !used.has(b)) ?? bases[0]; h.n = words.map(w => `${base} ${w}`).find(n => !used.has(n)) ?? `${base} ${i}`; used.add(base).add(h.n);
    }); }
  for (const h of kept) { delete h.pts; delete h.box; }
  const laid = hikes.layHikes(world, kept), good = [];
  laid.forEach((h, i) => { const w = walkHike(h, world); say(`${h.n}: ${h.end ?? 'cut'} ${Math.round(h.pts[0][0])}, ${Math.round(h.pts[0][1])}: ${Math.round(h.len)} m, up ${Math.round(h.up)}, stairs ${kept[i].stair.toFixed(0)} m, boards ${kept[i].boards.toFixed(0)} m, view ${Math.round(kept[i].view ?? 0)}${kept[i].thru === false ? ', back the same way' : ''} (${kept[i].trails.join(' / ')})${w ? ` NOT WALKED: ${w}` : ''}`); if (!w) good.push(kept[i]); });
  console.log(JSON.stringify(good.map(({ n, p, end, at, slide }) => ({ n, p, end, at, slide }))));
}
