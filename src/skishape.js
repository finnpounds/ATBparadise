// High Flange's ski runs shaped (Finn, 2026-12-29: "make ski trails nice and rolling, with some super steep bits"): each run was one even slope of 28 to 40%. Between the
// roads and trails that cross it, whose ground stays as it is, a run now gives its height away in one or more pitches of about 80% and rolls down easily between them.
// The land itself is shaped, so it is there on a bike as well. Called by layPlateaus, so everything that lays the land gets it. Metres.
//   PITCH: the steepest (39 degrees); EASY: the slope between; ROLL, LONG: a roller's height either way and from one to the next. From the skiing thread's numbers: a crest into
//   a pitch rounder than 30 m, 45 m or more to run out, rollers 36 m or more apart. How they ski is a guess until Finn has.
import { ready } from './grind.js';
const PITCH = 0.8, EASY = 0.13, LEAST = 26, ROLL = 0.85, LONG = 42, SIDE = 13, CREST = 10;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = t => (t = cl(t), t * t * (3 - 2 * t));

// A free stretch `len` long that falls `drop`: how far it has fallen at each metre.
export function stretch(len, drop) {
  const n = Math.round(len), g = new Array(n + 1).fill(Math.min(EASY, drop / len)), steep = (drop - EASY * len) / (PITCH - EASY);
  if (steep >= 9) {
    const k = Math.max(1, Math.min(Math.floor(steep / LEAST), Math.floor(len / 70))), one = steep / k, gap = (len - steep) / k;
    for (let i = 0; i < k; i++) { const a = gap * (i + 0.42) + one * i; for (let s = 0; s <= n; s++) if (s >= a && s < a + one) g[s] = PITCH; }
  } else for (let s = 0; s <= n; s++) g[s] = drop / len;
  const e = g.map((_, i) => { let sum = 0, w = 0; for (let d = -CREST; d <= CREST; d++) { const k = CREST + 1 - Math.abs(d); sum += k * g[cl(i + d, 0, n)]; w += k; } return sum / w; });   // round at the top and the foot
  const total = e.slice(1).reduce((a, v) => a + v, 0), out = [0];
  for (let i = 1; i <= n; i++) out.push(out[i - 1] + e[i] * drop / total);
  return out.map((v, s) => v - ROLL * Math.sin((s - 6) / LONG * 2 * Math.PI) * sm((s - 6) / 14) * sm((n - 6 - s) / 14) * sm((0.42 - e[s]) / 0.2));
}
// ways: { half, pts: [[x, z], ...] }, the roads that are laid later.
export function shapeRuns(world, ways) {
  const all = [...world.PATHS.filter(p => p.kind !== 'piste').map(p => ({ half: p.half + 1, pts: p.pts.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v) : a.push([v]), a), []) })), ...ways.map(w => ({ half: w.half + 4, pts: w.pts }))];
  const segs = []; for (const w of all) for (let i = 1; i < w.pts.length; i++) segs.push([...w.pts[i - 1], ...w.pts[i], w.half]);
  const off = (x, z) => { let d = 40; for (const [ax, az, bx, bz, h] of segs) { if (Math.min(ax, bx) - x > 40 || x - Math.max(ax, bx) > 40 || Math.min(az, bz) - z > 40 || z - Math.max(az, bz) > 40) continue; const dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t) - h); } return d; };
  const done = [];
  for (const run of world.PISTES ?? []) {
    const P = []; for (let i = 0; i < run.pts.length; i += 2) P.push([run.pts[i], run.pts[i + 1]]);
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const n = Math.floor(S.at(-1)), at = []; for (let s = 0, i = 1; s <= n; s++) { while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); at.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]); }
    const was = at.map(q => world.height(...q, false)), free = at.map((q, s) => s > 8 && s < n - 8 && off(...q) > 1.5), add = new Array(n + 1).fill(0);
    for (let a = 0; a <= n; a++) if (free[a]) {
      let b = a; while (b < n && free[b + 1]) b++;
      const drop = was[a] - was[b]; if (b - a >= 30 && drop > 0.06 * (b - a)) stretch(b - a, drop).forEach((v, i) => { if (a + i <= b) add[a + i] = was[a] - v - was[a + i]; });
      a = b;
    }
    done.push({ at, add, x0: Math.min(...at.map(q => q[0])) - 45, x1: Math.max(...at.map(q => q[0])) + 45, z0: Math.min(...at.map(q => q[1])) - 45, z1: Math.max(...at.map(q => q[1])) + 45 });
  }
  for (const r of done) world.reshape([r.x0, r.z0, r.x1, r.z1], (x, z, was) => {
    let d = 1e9, k = 0; r.at.forEach((q, i) => { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; k = i; } });
    const up = r.add[k]; if (d > 44 || Math.abs(up) < 0.05) return was;
    const out = 1 - sm((d - SIDE) / Math.max(9, 2.4 * Math.abs(up)));   // its banks no steeper than the hill
    return out <= 0 ? was : was + up * out * sm(off(x, z) / 5);
  });
  seatRails(world, done, off);
}
// The rails and boxes on the runs were set on the even slopes, their heights stored: each is moved along its run, 130 m at most, to where the new ground is straightest under it and no road or trail is
// near, and set on that. (They hung 16 ft up or lay 24 ft under, and one stood in The Threads, 2026-12-29.)
function seatRails(world, runs, off) {
  const put = [];
  for (const j of world.PARKS?.jibs ?? []) {
    const L = Math.hypot(j.b[0] - j.a[0], j.b[2] - j.a[2]), x = (j.a[0] + j.b[0]) / 2, z = (j.a[2] + j.b[2]) / 2; let run = null, k = 0, d = 30;
    for (const r of runs) r.at.forEach((q, i) => { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; k = i; run = r; } }); if (!run) continue;
    const dir = i => { const a = run.at[Math.max(0, i - 6)], b = run.at[Math.min(run.at.length - 1, i + 6)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const [u, v] = dir(k), side = (x - run.at[k][0]) * v - (z - run.at[k][1]) * u; let best = null, least = Infinity;
    for (let i = Math.max(12, k - 130); i < Math.min(run.at.length - 12, k + 131); i += 2) {
      const [u, v] = dir(i), cx = run.at[i][0] + v * side, cz = run.at[i][1] - u * side, P = [0, 0.25, 0.5, 0.75, 1].map(t => [cx + u * L * (t - 0.5), cz + v * L * (t - 0.5)]); if (P.some(p => off(...p) < 10) || put.some(p => Math.hypot(p[0] - cx, p[1] - cz) < 16)) continue;
      const y = P.map(p => world.height(...p, false)), bow = Math.max(...y.map((h, n) => Math.abs(h - y[0] - (y[4] - y[0]) * n / 4))), g = (y[0] - y[4]) / L, bad = bow * 3 + Math.abs(i - k) * 0.004 + (g < 0.06 || g > 0.45 ? 2 : 0);
      if (bad < least) { least = bad; best = { cx, cz, u, v, a: [P[0][0], y[0] + j.h, P[0][1]], b: [P[4][0], y[4] + j.h, P[4][1]] }; }
    }
    if (!best) continue;
    const g = world.PARKS.grinds.find(g => g.park === j.n && g.pts[0][0] === j.a[0] && g.pts[0][2] === j.a[2]), s = j.k === 'ledge' && world.solidsBy(x, z, 0.05).find(o => Math.hypot(o.x - x, o.z - z) < 0.01);
    j.a = best.a; j.b = best.b; if (g) { g.pts = [[...best.a], [...best.b]]; ready(g); } if (s) Object.assign(s, { x: best.cx, z: best.cz, ux: best.u, uz: best.v }); put.push([best.cx, best.cz]);
  }
}
