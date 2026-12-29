// Routes winding late trails (world.js LATE_TRAILS: laid at load once everything is placed, so nothing placed moves) between two or
// more places on the finished map, and prints them for world.js: `MAP=fourwinds node tools/windtrail.mjs [names]` (about a minute).
// Finn, 2026-12-22, of a trail that felt right: "winding up through well-designed chill trail where there were just like corners and
// straights and everything was like the right sort of distance". Measured, that is a bend every 45 to 65 m and a climb under a tenth. So: a search over a 5 m
// grid that holds the grade and keeps off water, buildings, stations, lift lines, the railway, the games and everything there is to
// find; then the line is swung from side to side, a bend every BEND metres or so, as wide as the land and those things allow.
// `--look x0 z0 x1 z1 [least] [most]` tries pairs of places on the trails in a box and prints the ways that work, best first (two minutes).
const world = await import('../src/world.js'), V = await import('../src/venues.js'), C = await import('../src/camp.js');
const { land, things } = await import('./quiet.mjs');
const { golfKeep } = await import('../src/golfkeep.js');
const { RAIL, along } = await import('../src/railway.js');
const TRAILS = {
  fourwinds: [
    { name: 'Lantern Wood', via: [[-895, -649], [-631, -586]], half: 0.75 },        // up off the grass into the dark woods under the range
    { name: 'The Dawdle', via: [[-868, 62], [-589, 193]], half: 0.75 },            // through the big wood west of the town
    { name: 'Saltgrass', via: [[-970, -161], [-862, 127]], half: 0.75 },            // along Fog Ridge's open side, the sea below
    { name: 'Last Light', via: [[-820, -332], [-941, -5]], half: 0.75 },          // off Headlands Road down the open grass to the sea (kept only from its lower crossing of the road)
    // The Slickrock's: rock lines over the open slabs between the older trails, all clear of the canyon.
    { name: 'Lizard Line', via: [[514, 785], [852, 689]], surface: 'rock', half: 1.1 },
    { name: 'Desert Varnish', via: [[338, 887], [629, 978]], surface: 'rock', half: 1.1 },
    { name: 'Moonwalk', via: [[594, 815], [862, 892]], surface: 'rock', half: 1.1 },
    { name: 'Sidewinder', via: [[620, 1000], [560, 1260]], surface: 'rock', half: 1.1 },
    { name: 'Fossil Alley', via: [[190, 1050], [440, 1190]], surface: 'rock', half: 1.1 },
  ],
}[process.env.MAP] ?? [];
const BEND = 54, STEP = 5, MAXG = 0.1;
await land();
const keep = [...golfKeep()], off = (list, by) => { for (const o of (list || []).filter(Boolean)) { const x = o.x ?? o[0], z = o.z ?? o[1]; if (isFinite(x)) keep.push([x, z, by]); } };
for (const l of [world.STASHES, world.PLATES, world.DROP_SPOTS, world.MAILBOXES, world.WEEDS]) off(l, 4);
off(world.LITTER, 2); off(world.CAPS, 2); off(world.SIGHTS, 7); off([...world.DEADFALL, ...world.DIGS, ...world.BERM_SPOTS, ...world.ROLL_SPOTS], 10); off(world.MUD, 5); off(C.CAMPSITES, 22); off(world.GLIDERS, 25); off(V.DEER, 20);
for (const [x, z, , w] of things()) if (/^(club|disc golf|range|paintball|motel|rope|canoe|fire|someone|halt|mini golf|venue)/.test(w)) keep.push([x, z, 15]);
for (const l of world.LIFTS) { const [ax, az] = l.from, [bx, bz] = l.to, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 8); for (let i = 0; i <= n; i++) keep.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, i === 0 || i === n ? 32 : 25]); }
for (const l of RAIL.lines) for (let s = 0; s <= l.len; s += 8) { const p = along(l, s); keep.push([p.x, p.z, 14]); }
for (const b of world.BUILDINGS) keep.push([b.x, b.z, Math.hypot(b.w, b.d) / 2 + 6]);
const CELL = 32, near = new Map(); for (const q of keep) for (let i = Math.floor((q[0] - q[2]) / CELL); i <= Math.floor((q[0] + q[2]) / CELL); i++) for (let j = Math.floor((q[1] - q[2]) / CELL); j <= Math.floor((q[1] + q[2]) / CELL); j++) { const k = `${i},${j}`; near.has(k) ? near.get(k).push(q) : near.set(k, [q]); }
const wet = (x, z) => world.surfaceAt(x, z) === 'water', kept = (x, z) => (near.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []).some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]);
const gap = (x, z) => { const [d, p] = world.nearestPath(x, z); return d - p.half; };
const corner = ([x, z]) => { const p = world.nearestPath(x, z)[1]; let best = null; for (let i = 0; i < p.pts.length; i += 2) { const d = Math.hypot(p.pts[i] - x, p.pts[i + 1] - z); if (!best || d < best[0]) best = [d, p.pts[i], p.pts[i + 1], p.name]; } return best; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const MOVES = []; for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) { const r = Math.hypot(dx, dz); if (r > 1.9 && r < 4.3) MOVES.push([dx, dz, r * STEP, Math.atan2(dx, dz)]); }
function route(A, B, ends, maxg) {
  const x0 = Math.min(A[0], B[0]) - 160, z0 = Math.min(A[1], B[1]) - 160, nx = Math.ceil((Math.abs(A[0] - B[0]) + 320) / STEP), nz = Math.ceil((Math.abs(A[1] - B[1]) + 320) / STEP), H = new Float32Array(nx * nz), OK = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * STEP, z = z0 + j * STEP; H[j * nx + i] = world.height(x, z); const e = Math.min(...ends.map(q => Math.hypot(q[0] - x, q[1] - z))); OK[j * nx + i] = wet(x, z) || (kept(x, z) && e > 6) ? 0 : e < 16 || gap(x, z) > 12 ? 1 : 2; }
  const cell = ([x, z]) => Math.round((z - z0) / STEP) * nx + Math.round((x - x0) / STEP), D = MOVES.length, dist = new Float64Array(nx * nz * D).fill(Infinity), prev = new Int32Array(nx * nz * D).fill(-1), goal = cell(B), heap = [];
  const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (let d = 0; d < D; d++) { dist[cell(A) * D + d] = 0; push([0, cell(A) * D + d]); }
  while (heap.length) {
    const [c, s] = pop(), d = s % D, k = (s - d) / D, i = k % nx, j = (k - i) / nx;
    if (c > dist[s]) continue;
    if (k === goal) { const out = []; for (let q = s; q >= 0; q = prev[q]) { const m = Math.floor(q / D); out.unshift([x0 + (m % nx) * STEP, z0 + Math.floor(m / nx) * STEP]); } out[0] = A; out[out.length - 1] = B; return out; }
    for (let e = 0; e < D; e++) {
      const turn = Math.abs(wrap(MOVES[e][3] - MOVES[d][3])); if (turn > 0.95) continue;
      const [dx, dz, len] = MOVES[e], i2 = i + dx, j2 = j + dz, k2 = j2 * nx + i2; if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= nz) continue;
      const g = Math.abs(H[k2] - H[k]) / len; if (g > maxg) continue;
      let by = 0, ok = true; for (const t of [0.34, 0.67, 1]) { const m = OK[(j + Math.round(dz * t)) * nx + i + Math.round(dx * t)]; if (!m) ok = false; else if (m === 2) by++; } if (!ok) continue;
      const c2 = c + len * (1 + by * 1.2 + (g / 0.07) ** 2 * 0.7) + turn * 9; if (c2 < dist[k2 * D + e]) { dist[k2 * D + e] = c2; prev[k2 * D + e] = s; push([c2, k2 * D + e]); }
    }
  }
}
const smooth = pts => { for (let k = 0; k < 2; k++) { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(pts.at(-1)); pts = o; } return pts; };
const even = (pts, s = 3) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n = Math.round(L.at(-1) / s), o = []; for (let k = 0, i = 1; k <= n; k++) { const d = L.at(-1) * k / n; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); o.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); } return o; };
let seed = 7; const dice = () => { seed = Math.imul(seed ^ seed >>> 15, seed | 1) + 0x6D2B79F5 | 0; return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
// The line pushed to one side over one bend's length, eased at both ends.
function bend(L, wide) {
  const n = L.length, len = Math.round(BEND * (0.8 + dice() * 0.7) / 3), at = Math.floor(dice() * (n - len)), w = (dice() < 0.5 ? -1 : 1) * wide * (0.3 + dice());
  if (n < len + 4) return L;
  return even(L.map((p, k) => { if (k <= at || k >= at + len) return p; const a = L[Math.max(0, k - 4)], b = L[Math.min(n - 1, k + 4)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = w * Math.sin(Math.PI * (k - at) / len) ** 2; return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o]; }));
}
// Bends tighter than about 13 m eased out, a little at a time, so it can be ridden at 29 km/h without running wide.
function ease(L) {
  const M = L.map(p => [...p]), turn = i => Math.abs(wrap(Math.atan2(M[i + 3][0] - M[i][0], M[i + 3][1] - M[i][1]) - Math.atan2(M[i][0] - M[i - 3][0], M[i][1] - M[i - 3][1])));
  for (let k = 0; k < 400; k++) { let any = false; for (let i = 3; i < M.length - 3; i++) if (turn(i) > 0.62) { any = true; for (let j = Math.max(1, i - 5); j <= Math.min(M.length - 2, i + 5); j++) for (const c of [0, 1]) M[j][c] += ((M[j - 1][c] + M[j + 1][c]) / 2 - M[j][c]) * 0.3; } if (!any) break; }
  return even(M);
}
const y = p => world.height(...p);
function judge(L, ends) {
  let bad = 0, steep = 0, bends = 0, last = 0;
  L.forEach((p, i) => {
    const e = Math.min(...ends.map(q => Math.hypot(q[0] - p[0], q[1] - p[1])));
    if (wet(...p) || (kept(...p) && e > 6)) bad += 5; if (e > 22 && gap(...p) < 8) bad += 1.5;
    if (i > 3 && i < L.length - 4) { const g = Math.abs(y(L[i + 3]) - y(L[i - 3])) / 18; if (g > 0.13) { bad += 1; steep++; } const t = wrap(Math.atan2(L[i + 3][0] - p[0], L[i + 3][1] - p[1]) - Math.atan2(p[0] - L[i - 3][0], p[1] - L[i - 3][1])); if (Math.abs(t) > 1.05) bad += 2; if (Math.abs(t) > 0.42 && Math.sign(t) !== last) { bends++; last = Math.sign(t); } }
    for (let k = i + 14; k < L.length; k += 3) if (Math.hypot(L[k][0] - p[0], L[k][1] - p[1]) < 13) bad += 1;
  });
  return { bad, steep, bends };
}
const cost = (L, j) => j.bad * 8 + j.steep * 3 + Math.abs(j.bends - (L.length - 1) * 3 / BEND) * 7;
function wind(base, ends, tries) {
  let L = base, j = judge(L, ends), c = cost(L, j);
  for (let k = 0; k < tries; k++) { const M = bend(L, 14 - 9 * k / tries), i = judge(M, ends), d = cost(M, i); if (d <= c) { L = M; j = i; c = d; } }
  return { L, ...j };
}
const share = L => Math.round(100 * L.filter(p => world.woodsAt(...p)).length / L.length);
const tell = (name, { L, bad, steep, bends }) => { const len = (L.length - 1) * 3; let up = 0; for (let i = 1; i < L.length; i++) up += Math.max(0, y(L[i]) - y(L[i - 1])); return `${name}: ${len} m, ${y(L[0]).toFixed(0)} to ${y(L.at(-1)).toFixed(0)} m (climbs ${up.toFixed(0)}), a bend every ${(len / Math.max(1, bends)).toFixed(0)} m, ${steep * 3} m over 13%, faults ${bad}, ${share(L)}% woods, ${corner(L[0])[3]} ${L[0].map(Math.round)} to ${corner(L.at(-1))[3]} ${L.at(-1).map(Math.round)}`; };
function make(via, ends, tries) {
  let base = null; for (const g of [MAXG, 0.12]) { base = []; for (let i = 1; i < via.length && base; i++) { const r = route(via[i - 1], via[i], ends, g); base = r && [...base, ...r.slice(base.length ? 1 : 0)]; } if (base) break; }
  return base && wind(even(smooth(base)), ends, tries);
}
if (process.argv[2] === '--look') {
  const [x0, z0, x1, z1, least = 260, most = 520] = process.argv.slice(3).map(Number), at = [], out = [];
  for (const p of world.PATHS) if (p.name) for (let i = 0; i < p.pts.length; i += 2) { const x = p.pts[i], z = p.pts[i + 1]; if (x > x0 && x < x1 && z > z0 && z < z1 && !wet(x, z) && !at.some(q => Math.hypot(q[0] - x, q[1] - z) < 45)) at.push([x, z, p.name]); }
  const t0 = Date.now(), pairs = []; for (const a of at) for (const b of at) if (a !== b && a[0] < b[0]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > least && d < most) { let far = 0; for (let k = 1; k < 10; k++) if (gap(a[0] + (b[0] - a[0]) * k / 10, a[1] + (b[1] - a[1]) * k / 10) > 25) far++; if (far >= 6) pairs.push([a, b, far]); } }
  pairs.sort((a, b) => b[2] - a[2] || dice() - 0.5);
  for (const [a, b] of pairs) { if (Date.now() - t0 > 95000) break; const A = a.slice(0, 2), B = b.slice(0, 2), r = make([A, B], [A, B], 250); if (r && r.L.length < 330) out.push([cost(r.L, r) / (r.L.length / 100), tell('', r)]); }
  console.log(`${pairs.length} pairs, ${out.length} ways`); for (const [c, t] of out.sort((a, b) => a[0] - b[0]).slice(0, 14)) console.log(c.toFixed(1), t);
  process.exit();
}
for (const T of TRAILS) {
  if (process.argv[2] && !process.argv.slice(2).includes(T.name)) continue;
  const via = T.via.map((q, i) => i && i < T.via.length - 1 ? q : corner(q).slice(1, 3)), ends = [via[0], via.at(-1)], r = make(via, ends, 3000);
  if (r) { r.L = ease(r.L); Object.assign(r, judge(r.L, ends)); }
  if (!r) { console.error(`${T.name}: no way`); continue; }
  console.error(tell(T.name, r));
  console.log(`    { name: '${T.name}', newer: true, surface: '${T.surface ?? 'dirt'}', half: ${T.half}, pts: [${r.L.map(p => `${p[0].toFixed(1)}, ${p[1].toFixed(1)}`).join(', ')}] },`);
}
