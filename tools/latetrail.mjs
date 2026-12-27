// Routes a late trail (world.js LATE_TRAILS: laid at load after everything is placed, so nothing placed moves) and prints its
// points for world.js. `MAP=fourwinds node tools/latetrail.mjs "Kasumi Chair" 0.16` routes a descent from a named path by the
// top of that lift to any trail near its bottom station's height: a search over a 5 m grid in moves of 10 to 25 m and some
// seventy headings that holds the grade under the limit given (13% if none), charges for turns, for climbing on the way down
// and for running beside another path, and keeps off water, buildings, lift stations, flow zones, the games and everything
// there is to find. About 40 s. `FROM=x,z` and `TO=x,z` give it ends of its own. `DUMP=1` prints the search's map when no route is found.
const world = await import('../src/world.js'), V = await import('../src/venues.js'), C = await import('../src/camp.js');
world.clearLiftLines(); world.layLateTrails();                                             // (which puts in the ones that are never in a map's file)
const lift = world.LIFTS.find(l => l.name === (process.argv[2] || 'Kasumi Chair'));
if (!lift) throw new Error('no such lift');
const MAXG = +(process.argv[3] || 0.13), STEP = 5;
const zones = await (async () => { world.layLifts(C.CAMPSITES.map(c => [c.x, c.z, 9])); return await world.layFlow(); })();
const HERE = !!process.env.HERE;                                      // `HERE=1`: it may begin and end right by a lift's stations, and ends at TO itself, whether a trail goes by there or not
const keep = [];                                                      // [x, z, metres]
const off = (list, by) => { for (const o of (list || []).filter(Boolean)) { const x = o.x ?? o[0], z = o.z ?? o[1]; if (isFinite(x)) keep.push([x, z, by + (o.r && o.r < 12 ? 0 : 0)]); } };
off(world.STASHES, 4); off(world.PLATES, 4); off(world.SIGHTS, 6); off(world.DROP_SPOTS, 4); off(world.MAILBOXES, 4); off(world.WEEDS, 4); off(world.LITTER, 2); off(world.CAPS, 2);
off(world.DEADFALL, 6); off(world.DIGS, 9); off(world.BERM_SPOTS, 9); off(world.ROLL_SPOTS, 9); off(world.MUD, 4); off(C.CAMPSITES, 22); off(world.LOOP, 15); off(world.GLIDERS, 15);
off(V.COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket, [(h.tee[0] + h.basket[0]) / 2, (h.tee[1] + h.basket[1]) / 2]])), 12); off(V.WILD_RANGES.map(r => r.mat), 30); off(V.DEER, 20);
for (const w of (await import('../src/toproads.js')).layTopRoads(world).ways) w.P.forEach((p, i) => { if (!w.deck[i] || w.up[i] < 5) keep.push([p[0], p[1], 9]); });   // the roads round Topmount: under a deck, or not at all
for (const l of world.LIFTS) for (const p of [l.from, l.to, l.mid].filter(Boolean)) keep.push([p[0], p[1], HERE ? 11 : 26]);
for (const l of world.LIFTS) for (const t of l.towers ?? []) keep.push([t.x, t.z, 5]);
for (const f of world.FLOW) keep.push([f.x ?? f.at?.[0], f.z ?? f.at?.[1], 75]);
for (const b of world.BUILDINGS) keep.push([b.x, b.z, Math.hypot(b.w, b.d) / 2 + 5]);
const gap = (x, z) => { const [d, p] = world.nearestPath(x, z); return d - p.half; };
// The ends: on the paths nearest the stations, 30 m or more from each so the stations' pads are as they were.
const endBy = st => { let best = null; for (const p of world.PATHS) { if (!p.name || p.flow) continue; for (let i = 0; i < p.pts.length; i += 2) { const d = Math.hypot(p.pts[i] - st[0], p.pts[i + 1] - st[1]); if (d > 30 && d < 70 && (!best || d < best.d) && world.surfaceAt(p.pts[i], p.pts[i + 1]) !== 'water') best = { d, x: p.pts[i], z: p.pts[i + 1], name: p.name }; } } return best; };
// `FROM=x,z` starts it at a place of its own (a top no path goes to yet), `TO=x,z` makes for the trails round another place than the bottom station.
const own = v => { const [x, z] = v.split(',').map(Number); return { x, z, name: 'there' }; }, foot = process.env.TO ? process.env.TO.split(',').map(Number) : lift.from;
const A = process.env.FROM ? own(process.env.FROM) : endBy(lift.to), B = process.env.TO ? own(process.env.TO) : endBy(lift.from);
console.error(`from ${A.name} at ${Math.round(A.x)}, ${Math.round(A.z)} (${world.height(A.x, A.z).toFixed(0)} m) to ${B.name} at ${Math.round(B.x)}, ${Math.round(B.z)} (${world.height(B.x, B.z).toFixed(0)} m)`);
const x0 = Math.min(A.x, B.x) - 330, z0 = Math.min(A.z, B.z) - 330, nx = Math.ceil((Math.abs(A.x - B.x) + 660) / STEP), nz = Math.ceil((Math.abs(A.z - B.z) + 660) / STEP);
const H = new Float32Array(nx * nz), OK = new Uint8Array(nx * nz);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const x = x0 + i * STEP, z = z0 + j * STEP, k = j * nx + i;
  H[k] = world.height(x, z);
  const nearEnd = Math.min(Math.hypot(x - A.x, z - A.z), Math.hypot(x - B.x, z - B.z));
  OK[k] = Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 30 && world.surfaceAt(x, z) !== 'water' && [[8, 0], [-8, 0], [0, 8], [0, -8]].every(([a, b]) => world.surfaceAt(x + a, z + b) !== 'water')
    && !keep.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) ? (nearEnd < 14 || gap(x, z) > 9 ? 1 : 2) : 0;   // 2: by another path, to be crossed and not followed
}
// Moves of 10 to 25 m in some seventy headings: on a hillside as steep as one in one only headings within 8 degrees of the
// contour hold the grade, so the search needs headings much closer together than a grid's eight or sixteen.
const MOVES = [];
for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) { const r = Math.hypot(dx, dz); if (r >= 1.9 && r <= 5.1 && ![2, 3, 5].some(q => dx % q === 0 && dz % q === 0 && Math.hypot(dx / q, dz / q) >= 1.9)) MOVES.push([dx, dz, r * STEP, Math.atan2(dx, dz)]); }
MOVES.sort((a, b) => a[3] - b[3]);
const DIRS = MOVES.length, TURNS = MOVES.map(m => MOVES.map((n, e) => { let t = Math.abs(n[3] - m[3]); if (t > Math.PI) t = 2 * Math.PI - t; return [e, t]; }).filter(([, t]) => t < 0.9));
// `EVEN=0.2`: no quarter of a move is steeper than that either, on the land between the grid's points (a road's bank, a stream's side).
const EVEN = +process.env.EVEN || 0, lie = (u, v) => { const i = Math.min(nx - 2, Math.max(0, Math.floor(u))), j = Math.min(nz - 2, Math.max(0, Math.floor(v))), a = u - i, b = v - j, k = j * nx + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + nx] * (1 - a) + H[k + nx + 1] * a) * b; };
const even = (i, j, dx, dz, len) => { let was = lie(i, j); for (const t of [0.25, 0.5, 0.75, 1]) { const h = lie(i + dx * t, j + dz * t); if (Math.abs(h - was) > EVEN * len / 4) return false; was = h; } return true; };
const ci = (x, z) => [Math.round((x - x0) / STEP), Math.round((z - z0) / STEP)];
const [ai, aj] = ci(A.x, A.z), [bi, bj] = ci(B.x, B.z);
// The way down may end anywhere it can join a named trail near the bottom station's level and within 260 m of it: the face
// straight under a chair is often too steep for any trail, and the foot of it can be shut in.
const GOAL = new Uint8Array(nx * nz), yB = world.height(...foot);
if (HERE) { const [gi, gj] = ci(...foot); GOAL[gj * nx + gi] = 1; }
else for (const p of world.PATHS) { if (!p.name || p.flow || p.surface === 'road' && !process.env.TO) continue; for (let i = 0; i < p.pts.length; i += 2) { const x = p.pts[i], z = p.pts[i + 1]; if (Math.hypot(x - foot[0], z - foot[1]) < (process.env.TO ? 40 : 260) && Math.hypot(x - foot[0], z - foot[1]) > (process.env.TO ? -1 : 30) && Math.abs(world.height(x, z) - yB) < 10) { const [gi, gj] = ci(x, z); if (gi >= 0 && gj >= 0 && gi < nx && gj < nz && OK[gj * nx + gi]) GOAL[gj * nx + gi] = 1; } } }
const N = nx * nz * DIRS, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
// A plain binary heap of [cost, state].
const heap = []; const push = (c, s) => { heap.push([c, s]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
for (let d = 0; d < DIRS; d++) { const s = (aj * nx + ai) * DIRS + d; dist[s] = 0; push(0, s); }
let end = -1;
while (heap.length) {
  const [c, s] = pop();
  if (c > dist[s]) continue;
  const d = s % DIRS, k = (s - d) / DIRS, i = k % nx, j = (k - i) / nx;
  if (GOAL[k]) { end = s; break; }
  for (const [e, turn] of TURNS[d]) {
    const [dx, dz, len] = MOVES[e], i2 = i + dx, j2 = j + dz;
    if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= nz) continue;
    const k2 = j2 * nx + i2;
    let ok = OK[k2], by = OK[k2] === 2 ? 1 : 0;
    let hw = H[k], steep = 0;
    for (const t of [0.25, 0.5, 0.75, 1]) { const km = (j + Math.round(dz * t)) * nx + i + Math.round(dx * t), m = OK[km]; if (!m) ok = 0; else if (m === 2 && t < 1) by++; steep = Math.max(steep, Math.abs(H[km] - hw) / (len / 4)); hw = H[km]; }
    if (!ok) continue;
    if (EVEN && !even(i, j, dx, dz, len)) continue;
    const g = (H[k2] - H[k]) / len;
    if (Math.abs(g) > MAXG) continue;
    // Length, dearer the steeper; climbing on the way down is dear; a turn costs, a tight one more; beside another path is dear.
    const c2 = c + len * (1 + by * 0.8 + (Math.abs(g) / 0.09) ** 2 * 0.6 + (g > 0.01 ? 2.5 : 0)) + turn * 14 + (turn > 0.6 ? 10 : 0);
    const s2 = k2 * DIRS + e;
    if (c2 < dist[s2]) { dist[s2] = c2; prev[s2] = s; push(c2, s2); }
  }
}
if (end < 0 && process.env.DUMP) { const seenC = new Uint8Array(nx * nz); for (let s = 0; s < N; s++) if (dist[s] < Infinity) seenC[Math.floor(s / DIRS)] = 1; for (let j = 40; j < nz - 40; j += 2) { let row = ''; for (let i = 40; i < nx - 40; i += 1) { const k = j * nx + i; row += i === ai && j === aj ? 'A' : i === bi && j === bj ? 'B' : seenC[k] ? '+' : OK[k] === 0 ? 'x' : OK[k] === 2 ? ':' : '.'; } console.error(row); } }
if (end < 0) { let seen = 0, low = Infinity, at = null; for (let s = 0; s < N; s++) if (dist[s] < Infinity) { seen++; const k = Math.floor(s / DIRS); if (H[k] < low) { low = H[k]; at = [x0 + (k % nx) * STEP, z0 + Math.floor(k / nx) * STEP]; } } console.error(`reached ${seen} states, lowest ${low.toFixed(0)} m at ${at}; end cell ok ${OK[bj * nx + bi]}, start ok ${OK[aj * nx + ai]}; flow ${JSON.stringify(world.FLOW.map(f => [f.name, f.x, f.z]))}`); throw new Error('no way down found: try a steeper grade'); }
let pts = [];
for (let s = end; s >= 0; s = prev[s]) { const k = Math.floor(s / DIRS); pts.unshift([x0 + (k % nx) * STEP, z0 + Math.floor(k / nx) * STEP]); }
pts[0] = [A.x, A.z];
if (HERE) pts[pts.length - 1] = [...foot];
else { const [x, z] = pts[pts.length - 1], [, q] = world.nearestPath(x, z); let best = null; for (let i = 0; i < q.pts.length; i += 2) { const d = Math.hypot(q.pts[i] - x, q.pts[i + 1] - z); if (!best || d < best[0]) best = [d, q.pts[i], q.pts[i + 1]]; } pts[pts.length - 1] = [best[1], best[2]]; B.x = best[1]; B.z = best[2]; B.name = q.name; console.error(`joins ${q.name} at ${Math.round(B.x)}, ${Math.round(B.z)}, ${Math.round(Math.hypot(B.x - foot[0], B.z - foot[1]))} m from where it was to go`); }
for (let pass = 0; pass < 2; pass++) {                                 // corners cut twice: easy curves, the ends kept
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); }
  out.push(pts[pts.length - 1]); pts = out;
}
const line = [pts[0]];                                                // and stepped out again at 3 m
for (let i = 1, need = 3; i < pts.length; i++) { let [ax, az] = pts[i - 1]; const [bx, bz] = pts[i]; let len = Math.hypot(bx - ax, bz - az); while (len >= need) { ax += (bx - ax) * need / len; az += (bz - az) * need / len; line.push([ax, az]); len -= need; need = 3; } need -= len; }
line.push(pts[pts.length - 1]);
let length = 0, climb = 0, steep = 0;
for (let i = 1; i < line.length; i++) { const l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]), dh = world.height(...line[i]) - world.height(...line[i - 1]); length += l; if (dh > 0) climb += dh; if (Math.abs(dh) / l > 0.15) steep += l; }
console.error(`${Math.round(length)} m, ${(world.height(A.x, A.z) - world.height(B.x, B.z)).toFixed(0)} m down, ${climb.toFixed(1)} m of climbing on the way, ${Math.round(steep)} m steeper than 15% on the land as it lies`);
console.log(`[${line.map(p => `${p[0].toFixed(1)}, ${p[1].toFixed(1)}`).join(', ')}]`);
