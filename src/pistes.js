// The ski runs (Finn, 2026-12-26: "it becomes winter and the trails look perfect"): where snow lies in winter, a groomed run down beside each lift that has the ground
// for one. tools/skiruns.mjs finds them on the finished land and writes them to skiruns.js; a map can bring its own instead (world.PISTES). Either way a run is
// { n, w, pts: [x, z, ...] } from the top down, w the most it reaches to each side. No rendering: skiMesh.js combs the snow and stands the poles along them.
import { RUNS } from './skiruns.js';
import { linesOf } from './powder.js';
import { layGlades } from './glades.js';
import { MAP_ID } from './maps.js';

const CUT = 8;                                       // m to each side of the middle of a run that the trees are felled (a swath through the woods all year, as under the lifts)
let own = null;
const given = world => [...(world.PISTES ?? []), ...(RUNS[MAP_ID] ?? [])];   // the map's own first (High Flange has both: its later chairs got theirs from the tool)
export function pistes(world) {
  return own ??= given(world).map(p => {
    const pts = []; for (let i = 0; i < p.pts.length; i += 2) pts.push([p.pts[i], p.pts[i + 1]]);
    return measured({ name: p.n, half: p.w, pts }, world);
  });
}
// The trees and shrubs on them cut, once everything on the map is placed (main.js, check.mjs): nothing else moves for it. A map with runs of its own has kept them clear itself.
const S = 4, cells = new Map(), at = (x, z) => Math.round(x / S) * 100003 + Math.round(z / S);
export const onRun = (x, z) => cells.has(at(x, z));   // on one of them or within a few metres: no bank of plowed snow is thrown up across it (main.js nearSteps)
export function cutRuns(world) {
  const all = [...(RUNS[MAP_ID] ?? []), ...linesOf(world)], none = []; if (!all.length) return 0;   // the runs, and the powder lines
  const thin = layGlades(world, given(world), linesOf(world));                       // and the woods beside them thinned, to ski through
  for (const { pts } of all) for (let i = 2; i < pts.length; i += 2) {
    const line = [pts[i - 2], pts[i - 1], pts[i], pts[i + 1]];
    for (let x = Math.min(pts[i], pts[i - 2]) - CUT - S; x <= Math.max(pts[i], pts[i - 2]) + CUT + S; x += S) for (let z = Math.min(pts[i + 1], pts[i - 1]) - CUT - S; z <= Math.max(pts[i + 1], pts[i - 1]) + CUT + S; z += S) { const k = at(x, z), c = cells.get(k); c ? c.push(line) : cells.set(k, [line]); }
  }
  const on = (x, z) => (cells.get(at(x, z)) ?? none).some(([ax, az, bx, bz]) => {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < CUT;
  });
  for (const list of [world.BUSHES, world.PLANTS]) { let n = 0; for (const p of list) if (!on(p[0], p[1]) && !thin.shrub(p[0], p[1])) list[n++] = p; list.length = n; }   // and the shrubs
  return world.clearTrees((x, z) => thin.gone(x, z) || on(x, z));
}
export function measured(p, world) {
  p.s = [0]; for (let i = 1; i < p.pts.length; i++) p.s.push(p.s[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
  p.len = p.s.at(-1); p.drop = world.height(...p.pts[0]) - world.height(...p.pts.at(-1)); p.grade = p.drop / p.len;
  let steep = 0; for (let i = 0, j = 0; i < p.pts.length; i++) { while (j < p.pts.length - 1 && p.s[j] - p.s[i] < 30) j++; const d = p.s[j] - p.s[i]; if (d > 25) steep = Math.max(steep, (world.height(...p.pts[i]) - world.height(...p.pts[j])) / d); }
  p.steep = steep;                                   // the steepest 100 ft, by which it is marked, as in America: green, blue, black
  p.mark = steep > 0.7 || p.grade > 0.3 ? 'black' : steep > 0.45 || p.grade > 0.2 ? 'blue' : 'green';
  // The groomer goes round what stands beside it: at every point, how far the combed snow reaches to each side ([one, other]; positive v is (-uz, ux) off the way down).
  const room = p.pts.map((q, i) => { const [ux, uz] = way(p, i); return [-1, 1].map(k => { let v = 1.5; while (v < p.half && !world.blocked(q[0] - uz * k * v, q[1] + ux * k * v, 0.3, undefined, 1.1)) v += 0.75; return Math.max(2, v - 0.75); }); });
  let wide = room.map((_, i) => [0, 1].map(k => Math.min(...room.slice(Math.max(0, i - 2), i + 3).map(r => r[k]))));
  for (let n = 0; n < 4; n++) wide = wide.map((w, i) => w.map((v, k) => Math.min(room[i][k], (wide[Math.max(0, i - 1)][k] + 2 * v + wide[Math.min(wide.length - 1, i + 1)][k]) / 4)));
  p.wide = wide;
  const xs = p.pts.map(q => q[0]), zs = p.pts.map(q => q[1]);
  p.box = [Math.min(...xs) - p.half, Math.max(...xs) + p.half, Math.min(...zs) - p.half, Math.max(...zs) + p.half];
  return p;
}
const way = (p, i) => { const a = p.pts[Math.max(0, i - 1)], b = p.pts[Math.min(p.pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// How far down it is s: { x, z, ux, uz (the way down), l, r (how far it reaches to each side) }.
export function spotOn(p, s) {
  let lo = 0, hi = p.s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p.s[m] <= s) lo = m; else hi = m; }
  const t = Math.max(0, Math.min(1, (s - p.s[lo]) / (p.s[hi] - p.s[lo] || 1))), a = way(p, lo), b = way(p, hi), mix = (q, w) => q + (w - q) * t, ux = mix(a[0], b[0]), uz = mix(a[1], b[1]), n = Math.hypot(ux, uz) || 1;
  return { x: mix(p.pts[lo][0], p.pts[hi][0]), z: mix(p.pts[lo][1], p.pts[hi][1]), ux: ux / n, uz: uz / n, l: mix(p.wide[lo][0], p.wide[hi][0]), r: mix(p.wide[lo][1], p.wide[hi][1]) };
}
// The run (x, z) is on, how far down it and how far to its side: { p, s, v }, or null.
export function pisteAt(x, z, list, more = 0) {
  let best = null, most = 1e9;
  for (const p of list) {
    if (x < p.box[0] - more || x > p.box[1] + more || z < p.box[2] - more || z > p.box[3] + more) continue;
    for (let i = 1; i < p.pts.length; i++) {
      const a = p.pts[i - 1], b = p.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], l = p.s[i] - p.s[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l)));
      const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), k = (z - a[1]) * dx - (x - a[0]) * dz > 0 ? 1 : 0, wide = p.wide[i - 1][k] + (p.wide[i][k] - p.wide[i - 1][k]) * t;
      if (d < wide + more && d < most) { most = d; best = { p, s: p.s[i - 1] + l * t, v: d }; }
    }
  }
  return best;
}
