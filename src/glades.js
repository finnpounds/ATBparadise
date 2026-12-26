// Tree runs for skis (Finn, 2026-12-26: "some trees"): a way down through the woods beside a ski run, thinned enough to ski, as a glade is. For each run the woods 90 to
// 125 ft to its sides are looked over, and the longest stretch is taken that falls well, has trees to go between, and keeps clear of roads, trails, lifts and every other run.
// Of the trees on it only some are left standing, none nearer another than APART, and the shrubs go; nothing is added and nothing moves (pistes.js cutRuns does the cutting,
// last of all). No rendering: skiMesh.js stands the poles.
const HALF = 10.5, APART = 4.8, CELL = 8, SIDES = [28, -28, 38, -38], LEAST = 105, MOST = 340, MANY = 6;   // m; and how many an island gets, all guesses
const at = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
const grid = () => { const m = new Map(); return { put(x, z, o) { const k = at(x, z), c = m.get(k); c ? c.push(o) : m.set(k, [o]); }, near(x, z, r, f) { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const c = m.get(i * 100003 + j); if (c) for (const o of c) if (Math.hypot(o[0] - x, o[1] - z) < r && f(o) === false) return false; } return true; } }; };

let own = null;
export const glades = () => own?.list ?? [];
// runs: the ski runs; others: the powder lines (each { n, pts: [x, z, ...] }). Called before anything is cut. → { list, gone(x, z): is what grows there to go }
export function layGlades(world, runs, others) {
  if (own) return own;
  const taken = grid(), trees = grid(), rocks = grid(), list = [];
  for (const l of [...runs, ...others]) for (let i = 2; i < l.pts.length; i += 2) { const [ax, az, bx, bz] = l.pts.slice(i - 2, i + 2), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6) || 1; for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; taken.put(x, z, [x, z]); } }
  for (const l of world.LIFTS ?? []) { const s = l.stops ?? []; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 6) || 1; for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; taken.put(x, z, [x, z]); } } }
  for (const q of world.ROCKS) rocks.put(q[0], q[1], q);
  for (const t of world.TREES) trees.put(t[0], t[1], t);
  const clear = (x, z, r) => taken.near(x, z, r, () => false), found = [];
  for (const run of runs) {
    let best = null;
    for (const off of SIDES) {
      const line = [], P = run.pts, n = P.length / 2;
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3), dx = P[2 * b] - P[2 * a], dz = P[2 * b + 1] - P[2 * a + 1], l = Math.hypot(dx, dz) || 1; line.push([P[2 * i] - dz / l * off, P[2 * i + 1] + dx / l * off]); }
      let from = null, len = 0, count = 0, along = 0;
      const end = i => { if (from !== null && len >= LEAST && count / len > 0.14 && (!best || len > best.len)) best = { n: run.n.replace(/ Run$/, ''), pts: line.slice(from, i), len, count }; from = null; len = count = 0; };
      line.forEach(([x, z], i) => {
        const p = line[i - 1], d = p ? Math.hypot(x - p[0], z - p[1]) : 0, fall = p && d > 0.5 ? (world.height(...p) - world.height(x, z)) / d : 0;
        const fine = Math.abs(x) < world.HALF - 30 && Math.abs(z) < world.HALF - 30 && !['road', 'water', 'ice'].includes(world.surfaceAt(x, z)) && clear(x, z, 20) && rocks.near(x, z, 6, r => Math.hypot(r[0] - x, r[1] - z) > r[2] + 1.2) && !world.BUILDINGS.some(b => Math.abs(b.x - x) < 25 && Math.hypot(b.x - x, b.z - z) < Math.hypot(b.w, b.d) / 2 + 6) && !world.solidsBy(x, z, 5).length;   // nor anything solid that has been built there
        along = fine && world.trailAt(x, z, 2.5) ? along + 1 : 0;                       // a trail may be crossed, not followed
        if (!fine || along > 3 || from !== null && (fall < 0.08 || fall > 0.75 || len > MOST)) { end(i); if (!fine || along) return; }
        if (from === null) { from = i; return; }
        len += d; trees.near(x, z, HALF * 0.8, () => { count += d / 16; });
      });
      end(line.length);
    }
    if (best) found.push(best);
  }
  // The longest first; one that comes too near another already taken is left.
  for (const g of found.sort((a, b) => b.len - a.len)) { if (list.length >= MANY) break; if (g.pts.some(([x, z]) => list.some(o => o.pts.some(q => Math.hypot(q[0] - x, q[1] - z) < 24)))) continue;
    const s = [0]; for (let i = 1; i < g.pts.length; i++) s.push(s[i - 1] + Math.hypot(g.pts[i][0] - g.pts[i - 1][0], g.pts[i][1] - g.pts[i - 1][1]));
    list.push({ name: `${g.n} Trees`, half: HALF, pts: g.pts, s, len: s.at(-1), drop: world.height(...g.pts[0]) - world.height(...g.pts.at(-1)), trees: 0 }); }
  const gone = new Set(), band = new Set(), key = (x, z) => x * 65536 + z;
  for (const g of list) {
    const kept = grid(), seen = new Set();
    for (const [x, z] of g.pts) trees.near(x, z, HALF, t => {
      if (seen.has(t)) return; seen.add(t);
      if (kept.near(t[0], t[1], APART, () => false)) { kept.put(t[0], t[1], t); g.trees++; } else gone.add(key(t[0], t[1]));
    });
    for (const [x, z] of g.pts) for (let i = -10; i <= 10; i += 2) for (let j = -10; j <= 10; j += 2) if (i * i + j * j <= 100) band.add(Math.round((x + i) / 2) * 100003 + Math.round((z + j) / 2));
  }
  return own = { list, gone: (x, z) => gone.has(key(x, z)), shrub: (x, z) => band.has(Math.round(x / 2) * 100003 + Math.round(z / 2)) };
}
// The tree run (x, z) is on and how far down it: { p, s }, or null.
export function gladeAt(x, z) {
  let best = null, most = HALF;
  for (const p of glades()) for (let i = 1; i < p.pts.length; i++) {
    const a = p.pts[i - 1], b = p.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    if (d < most) { most = d; best = { p, s: p.s[i - 1] + (p.s[i] - p.s[i - 1]) * t }; }
  }
  return best;
}
