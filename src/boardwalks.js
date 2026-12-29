// The little bridges over Wrenchberg's bogs and lakes (Finn, 2026-12-29: "little bridges over bogs and woods like in new england", "if you fall off it's fairly easy to ride back on with a bunny
// hop or something"). A map's own lines, `places.boards`: { n, w (half as wide), bog, p: [x, z, how high, ...] }, written by its tools/build_*.mjs. In a bog two logs split flat lie end to end
// a hand over ground that is firm to ride, so whoever comes off hops back on anywhere. Over open water they are planks half a metre over it, and there is a ramp back up out of the water by each
// end and every EVERY metres between. No dice, nothing placed moves; what there is to stand on is a run of floors (floors.js), drawn by boardwalkMesh.js.
import * as world from './world.js';

const EVERY = 55, IN = 7, WIDE = 1.3, STEEP = 0.24, UP = 0.2;       // m between ramps, how far in from a shore the first is, how wide one is, how steep, and how far a bog's boards stand over it (guesses, not yet felt)
export const BOARDS = { lines: [], ramps: [], floors: [] };   // lines: { n, half, bog, P: [[x, z, y]], wet: [is it over water] }; ramps: { x, z, a, len, y (its top), foot, side }

export function layBoards() {
  if (BOARDS.lines.length) return BOARDS;
  for (const b of world.BOARDWALKS) {
    const P = []; for (let i = 0; i < b.p.length; i += 3) P.push([b.p[i], b.p[i + 1], b.p[i + 2]]);
    const g = P.map(p => world.height(p[0], p[1], false)), wet = P.map(p => { for (const d of [0, b.w + 0.6]) for (const k of [0, 1, 2, 3]) if (world.waterAt(p[0] + d * Math.cos(k * 1.57), p[1] + d * Math.sin(k * 1.57)) >= 0) return true; return false; });
    // Off the ground as it came to lie once trails were benched: its ends on it, the rest at least clear of it.
    const low = P.map((p, i) => b.bog && !wet[i] ? g[i] + UP : -99);
    P.forEach((p, i) => { p[2] = i === 0 || i === P.length - 1 ? g[i] + 0.02 : low[i] > 0 ? low[i] : Math.max(p[2], g[i] + 0.05); });
    if (b.bog) for (let k = 0; k < 2; k++) P.forEach((p, i) => { if (i && i < P.length - 1) p[2] = Math.max(low[i] - 0.04, (P[i - 1][2] + 2 * p[2] + P[i + 1][2]) / 4); });
    const L = { n: b.n, half: b.w, bog: !!b.bog, P, wet }; BOARDS.lines.push(L);
    for (let i = 1; i < P.length; i++) {
      const [a, c] = [P[i - 1], P[i]], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len < 0.05) continue;
      BOARDS.floors.push({ x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, a: Math.atan2(c[0] - a[0], c[1] - a[1]), across: b.w * 2, along: len + 0.3, y: (a[2] + c[2]) / 2, fall: (a[2] - c[2]) / len });
    }
    if (!b.bog) rampsOf(L);
  }
  return BOARDS;
}
function rampsOf({ P, half }) {
  const water = p => { const k = world.waterAt(p[0], p[1]); return k < 0 ? null : world.WATERS[k]; };
  // How deep it is beside the boards: a ramp's foot stands where you wade, a wheel's height under the surface.
  let side = 1, last = -99, s = 0;
  for (let i = 1; i < P.length - 2; i++) {
    s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s < IN || s - last < EVERY && !(shoreIn(i) && s - last > 16)) continue;
    const a = P[i - 1], b = P[i + 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
    for (const sd of [side, -side]) {
      const off = half + WIDE / 2 - 0.12, x = (a[0] + b[0]) / 2 - uz * off * sd, z = (a[1] + b[1]) / 2 + ux * off * sd, w = water([x - uz * sd, z + ux * sd]); if (!w) continue;
      const y = P[i][2] - 0.02, foot = w.y - 0.6, len = (y - foot) / STEEP;
      if (![-1, -0.5, 0, 0.5].every(k => water([x + ux * len * k - uz * sd * 0.8, z + uz * len * k + ux * sd * 0.8]) === w)) continue;
      BOARDS.ramps.push({ x: x - ux * len / 2, z: z - uz * len / 2, a: Math.atan2(ux, uz), len, y, foot, side: sd });
      BOARDS.floors.push({ x: x - ux * len / 2, z: z - uz * len / 2, a: Math.atan2(ux, uz), across: WIDE, along: len, y: (y + foot) / 2, fall: -(y - foot) / len });
      last = s; side = -side; break;
    }
  }
  function shoreIn(i) { let d = 0; for (let k = i; k < P.length - 1 && d < IN + 5; k++) { d += Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); if (!water(P[k])) return d > IN - 1; } return false; }
}
