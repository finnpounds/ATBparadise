// Where roads and trails don't get along: MAP=fourwinds node tools/tangles.mjs [how many to print]. Metres. Nothing is changed. check.mjs runs it too, against a count for each island (TANGLED).
// Finn, 2026-12-30: "There's a lot of instances of the map having a change and a road or a trail overlapping another older one ... they just like don't get along."
//   again: two ways cross each other over and over in one place. slant: they cross at under 28 degrees, a long smear of tar and dirt. busy: three crossings within 32 m. vee: a road turns back on the spot.
//   tips, steps: ground made for one way that throws you over on another beside it (more than 30% across the tread, or a step over 35 cm); not at a jump, a banked corner or a bridge.
// Mended in src/oneroad.js (AGAINS); what is left on purpose: docs/trails.md, "Roads and trails that don't get along".
import { fileURLToPath } from 'node:url';
const SQ = 16, sq = v => Math.floor(v / SQ), key = (a, b) => a * 1e5 + b;
const off = (P, k, x, z) => { const dx = P[k + 2] - P[k], dz = P[k + 3] - P[k + 1], t = Math.max(0, Math.min(1, ((x - P[k]) * dx + (z - P[k + 1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(P[k] + dx * t - x, P[k + 1] + dz * t - z); };

export function tangles(w) {
  const out = [], add = (kind, score, words, x, z) => out.push({ kind, score, words, x, z });
  const ways = w.PATHS.map((p, i) => ({ p, i, name: `${p.name}#${p.i ?? i}`, half: p.half, pts: p.pts })).filter(a => a.pts.length > 3 && !a.p.gap && a.p.name);
  for (const a of ways) { a.at = [0]; for (let i = 2; i < a.pts.length; i += 2) a.at.push(a.at.at(-1) + Math.hypot(a.pts[i] - a.pts[i - 2], a.pts[i + 1] - a.pts[i - 1])); a.long = a.at.at(-1); }
  const bridged = (x, z) => w.BRIDGES.some(b => off([...b.a, ...b.b], 0, x, z) < (b.w ?? 2) + 1.5);
  const shaped = new Map(), shape = (x, z, r) => { const k = key(sq(x), sq(z)); (shaped.get(k) ?? shaped.set(k, []).get(k)).push([x, z, r]); };
  for (const j of w.JUMPS) shape(j[0], j[1], (j[3] ?? 6) / 2 + 4);
  for (const j of w.ROLLERS) shape(j[0], j[1], 5);
  for (const b of w.BERMS) for (let i = 0; i < b.p.length; i += 2) shape(b.p[i], b.p[i + 1], 6);
  for (const s of w.SKINNIES) for (const e of [s.a, s.b]) if (e) shape(e[0], e[1], 6);
  const round = (map, x, z) => { const l = []; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) l.push(...map.get(key(sq(x) + u, sq(z) + v)) ?? []); return l; };
  const grid = new Map();
  ways.forEach((a, n) => { for (let i = 0; i + 3 < a.pts.length; i += 2) { const [x, z, u, v] = a.pts.slice(i, i + 4);
    for (let gx = sq(Math.min(x, u)); gx <= sq(Math.max(x, u)); gx++) for (let gz = sq(Math.min(z, v)); gz <= sq(Math.max(z, v)); gz++) { const k = key(gx, gz); (grid.get(k) ?? grid.set(k, []).get(k)).push([n, i]); } } });

  // Every place one line goes over another, but for the ends (a way is meant to join there), bridges, a leveled stretch over its own road, and where one only drifts over the line it shares.
  const seen = new Set(), all = [];
  for (const l of grid.values()) for (let m = 0; m < l.length; m++) for (let n = m + 1; n < l.length; n++) {
    let [a, i] = l[m], [b, j] = l[n]; if (a > b || a === b && i > j) [a, i, b, j] = [b, j, a, i];
    if (a === b && j - i <= 4) continue;
    const id = `${a},${i},${b},${j}`; if (seen.has(id)) continue;
    const A = ways[a], B = ways[b]; if (A.p.of?.[0] === B.p || B.p.of?.[0] === A.p) continue;
    const [x1, z1, x2, z2] = A.pts.slice(i, i + 4), [x3, z3, x4, z4] = B.pts.slice(j, j + 4), D = (x2 - x1) * (z4 - z3) - (z2 - z1) * (x4 - x3); if (Math.abs(D) < 1e-9) continue;
    const t = ((x3 - x1) * (z4 - z3) - (z3 - z1) * (x4 - x3)) / D, u = ((x3 - x1) * (z2 - z1) - (z3 - z1) * (x2 - x1)) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    seen.add(id);
    const x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t; if (bridged(x, z)) continue;
    let angle = Math.abs(Math.atan2(z2 - z1, x2 - x1) - Math.atan2(z4 - z3, x4 - x3)) % Math.PI; angle = Math.min(angle, Math.PI - angle) * 180 / Math.PI;
    const sa = A.at[i / 2] + t * Math.hypot(x2 - x1, z2 - z1), sb = B.at[j / 2] + u * Math.hypot(x4 - x3, z4 - z3);
    if (angle < 30 && [-5, 5].some(f => { let k = i; while (k > 0 && k < A.pts.length - 2 && Math.abs(A.at[k / 2] - sa) < 5) k += 2 * Math.sign(f);
      for (let q = Math.max(0, j - 14); q < Math.min(B.pts.length - 3, j + 16); q += 2) if (off(B.pts, q, A.pts[k], A.pts[k + 1]) < 1.6) return true; return false; })) continue;
    if (Math.min(sa, A.long - sa) <= 5 || Math.min(sb, B.long - sb) <= 5 || all.some(c => c.a === a && c.b === b && Math.hypot(c.x - x, c.z - z) < 2)) continue;
    all.push({ a, b, x, z, angle, sa, sb, end: Math.min(sa, A.long - sa, sb, B.long - sb) });
  }
  const pairs = new Map(); for (const c of all) { const k = `${c.a},${c.b}`; (pairs.get(k) ?? pairs.set(k, []).get(k)).push(c); }
  for (const l of pairs.values()) {
    l.sort((a, b) => a.sa - b.sa); const who = `${ways[l[0].a].name} / ${ways[l[0].b].name}`; let run = [];
    const end = () => { const n = run.length, m = run[n >> 1]; if (n > 3 || run.some((c, i) => i && c.sa - run[i - 1].sa > 8)) add('again', n * 20, `${who} cross ${n} times in ${(run.at(-1).sa - run[0].sa).toFixed(0)} m`, m.x, m.z); run = []; };
    for (const c of l) { if (run.length && (c.sa - run.at(-1).sa > 90 || Math.abs(c.sb - run.at(-1).sb) > 140)) end(); run.push(c); } end();
    for (const c of l) if (c.angle < 28 && c.end > 12) add('slant', 33 - c.angle, `${who} cross at ${c.angle.toFixed(0)} degrees`, c.x, c.z);
  }
  for (const c of all) { const l = all.filter(d => Math.hypot(d.x - c.x, d.z - c.z) < 32); if (l.length > 2) add('busy', l.length * 4, `${l.length} crossings of ${[...new Set(l.flatMap(d => [ways[d.a].name, ways[d.b].name]))].join(', ')}`, c.x, c.z); }
  for (const a of ways) if (a.half >= 2.2) for (let i = 1; i < a.at.length - 1; i++) {
    const to = d => { let k = i; while (k > 0 && k < a.at.length - 1 && Math.abs(a.at[k] - a.at[i]) < Math.abs(d)) k += Math.sign(d); return [a.pts[2 * k], a.pts[2 * k + 1]]; }, x = a.pts[2 * i], z = a.pts[2 * i + 1], b = to(-5), c = to(5);
    const turn = Math.atan2(c[1] - z, c[0] - x) - Math.atan2(z - b[1], x - b[0]), deg = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) * 180 / Math.PI; if (deg <= 95 || bridged(x, z)) continue;
    const g = to(-22), h = to(22); if (Math.hypot(g[0] - h[0], g[1] - h[1]) > 4) add('vee', deg / 4, `${a.name} turns ${deg.toFixed(0)} degrees on the spot`, x, z);
  }

  ways.forEach((a, n) => { for (let i = 0; i + 3 < a.pts.length; i += 2) {
    const [x, z, u, v] = a.pts.slice(i, i + 4), L = Math.hypot(u - x, v - z), tx = (u - x) / L, tz = (v - z) / L;
    for (let k = 0, N = Math.ceil(L); k < N; k++) {
      if (Math.min(a.at[i / 2] + k, a.long - a.at[i / 2] - k) < 4) continue;
      const X = x + (u - x) * k / N, Z = z + (v - z) * k / N, h = (f, s) => w.height(X + tx * f - tz * s, Z + tz * f + tx * s, false);
      const tips = Math.abs(h(0, a.half * 0.6) - h(0, -a.half * 0.6)) / (a.half * 1.2), steps = Math.abs(h(0.6, 0) - 2 * h(0, 0) + h(-0.6, 0)); if (tips < 0.3 && steps < 0.35) continue;
      if (bridged(X, Z) || round(shaped, X, Z).some(f => Math.hypot(f[0] - X, f[1] - Z) < f[2])) continue;
      let by = null, near = 3.5; for (const [m, j] of round(grid, X, Z)) if (m !== n && ways[m].p.name !== a.p.name) { const d = off(ways[m].pts, j, X, Z) - ways[m].half; if (d < near) [near, by] = [d, ways[m]]; }
      if (by) add(tips >= 0.3 ? 'tips' : 'steps', tips * 40 + steps * 20, `${a.name} ${tips >= 0.3 ? `tips ${(tips * 100).toFixed(0)}%` : `steps ${(steps * 100).toFixed(0)} cm`} by ${by.name}`, X, Z);
    }
  } });
  return out;
}
// The list as places, all within 45 m together, worst first: [{ x, z, score, all: [...] }].
export function places(list) {
  const out = [];
  for (const t of [...list].sort((a, b) => b.score - a.score)) { let g = out.find(g => Math.hypot(g.x - t.x, g.z - t.z) < 45); if (!g) out.push(g = { x: t.x, z: t.z, all: [] }); g.all.push(t); }
  for (const g of out) { const best = {}; for (const t of g.all) best[t.kind] = Math.max(best[t.kind] ?? 0, t.score); g.score = Object.values(best).reduce((a, b) => a + b, 0); }
  return out.sort((a, b) => b.score - a.score);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { wholeLand } = await import('./wholeland.mjs'), { world } = await wholeLand(); world.feetAt(null);
  const l = places(tangles(world)), crossing = l.filter(g => g.all.some(t => !['tips', 'steps'].includes(t.kind)));
  console.log(`${process.env.MAP}: ${l.length} places, ${crossing.length} of them crossings`);
  for (const g of l.slice(0, +(process.argv[2] ?? 20))) console.log(`(${g.x.toFixed(0)}, ${g.z.toFixed(0)})  ${[...new Map(g.all.map(t => [t.kind, t.words])).values()].join('; ')}`);
  process.exit(0);
}
