// The little bridges over Wrenchberg's bogs and lakes (Finn, 2026-12-29: "little bridges over bogs and woods like in new england", "if you fall off it's fairly easy to ride back on with a bunny
// hop or something"). A map's own lines, `places.boards`: { n, w (half as wide), bog, p: [x, z, how high, ...] }, written by its tools/build_*.mjs. In a bog two logs split flat lie end to end
// a hand over ground that is firm to ride, so whoever comes off hops back on anywhere. Over open water they are planks half a metre over it, and there is a ramp back up out of the water by each
// end and every EVERY metres between. No dice, nothing placed moves; what there is to stand on is a run of floors (floors.js), drawn by boardwalkMesh.js.
import * as world from './world.js';
import { UNBUILT } from './oneroad.js';
import { MAP_ID } from './maps.js';

const EVERY = 55, IN = 7, WIDE = 1.3, STEEP = 0.24, UP = 0.2, JOIN = 14, LONG = 12;       // m between ramps, how far in from a shore the first is, how wide one is, how steep, how long at most, and how far a bog's boards stand over it (guesses, not yet felt)
export const BOARDS = { lines: [], ramps: [], floors: [] };   // lines: { n, half, bog, P: [[x, z, y]], wet: [is it over water] }; ramps: { x, z, a, len, y (its top), foot, side }

const sunk = ([x, z], g) => [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => { const k = world.waterAt(x + a, z + b); return k >= 0 && g < world.WATERS[k].y; });   // the ground there is under the lake
export function layBoards() {
  if (BOARDS.lines.length) return BOARDS;
  for (const b of world.BOARDWALKS) {
    if (UNBUILT.includes(b.n)) continue;
    const P = []; for (let i = 0; i < b.p.length; i += 3) P.push([b.p[i], b.p[i + 1], b.p[i + 2]]);
    const g = P.map(p => world.height(p[0], p[1], false)), wet = P.map(p => { for (const d of [0, b.w + 0.6]) for (const k of [0, 1, 2, 3]) if (world.waterAt(p[0] + d * Math.cos(k * 1.57), p[1] + d * Math.sin(k * 1.57)) >= 0) return true; return false; });
    // Off the ground as it came to lie once trails were benched: its ends on it, the rest at least clear of it.
    const low = P.map((p, i) => b.bog && !wet[i] ? g[i] + UP : -99);
    P.forEach((p, i) => { p[2] = (i === 0 || i === P.length - 1) && !sunk(p, g[i]) ? g[i] + 0.02 : low[i] > 0 ? low[i] : Math.max(p[2], g[i] + 0.05); });
    if (b.bog) for (let k = 0; k < 2; k++) P.forEach((p, i) => { if (i && i < P.length - 1) p[2] = Math.max(low[i] - 0.04, (P[i - 1][2] + 2 * p[2] + P[i + 1][2]) / 4); });
    // No kerb where it leaves the ground: it climbs from there no steeper than a bike rolls up.
    for (const [end, d] of [[0, 1], [P.length - 1, -1]]) for (let i = end + d, s = 0; P[i]; i += d) { s += Math.hypot(P[i][0] - P[i - d][0], P[i][1] - P[i - d][1]); if (s > 16) break; P[i][2] = Math.max(g[i] + 0.05, Math.min(P[i][2], P[end][2] + s * 0.24)); }
    BOARDS.lines.push({ n: b.n, half: b.w, bog: !!b.bog, look: b.look, P, wet, g });
  }
  // Where one ends on another, it comes in level with it (Finn, the same day: "looks like a lot of bridges don't connect. make sure they do"), easing to that over its last JOIN metres.
  for (const L of BOARDS.lines) for (const end of [0, L.P.length - 1]) {
    const e = L.P[end], y = deckBeside(L, e); if (y === null) continue;
    for (let i = end, s = 0, d = end ? -1 : 1; L.P[i] && s < JOIN; i += d) { const p = L.P[i], q = L.P[i + d]; p[2] = Math.max(y - s * 0.12, Math.min(y + s * 0.12, p[2])); if (q) s += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  }
  for (const L of BOARDS.lines) {
    const { P } = L;
    for (let i = 1; i < P.length; i++) {
      const [a, c] = [P[i - 1], P[i]], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len < 0.05) continue;
      BOARDS.floors.push({ x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, a: Math.atan2(c[0] - a[0], c[1] - a[1]), across: L.half * 2, along: len + 0.3, y: (a[2] + c[2]) / 2, fall: (a[2] - c[2]) / len });
    }
    if (!L.bog) rampsOf(L);
  }
  // Nor is a ladder in the way of one.
  for (let i = world.SKINNIES.length - 1; i >= 0; i--) { const s = world.SKINNIES[i]; if ([0, 0.25, 0.5, 0.75, 1].some(k => BOARDS.lines.some(L => L.P.some(p => Math.hypot(p[0] - s.a[0] - (s.b[0] - s.a[0]) * k, p[1] - s.a[1] - (s.b[1] - s.a[1]) * k) < L.half + 1)))) world.SKINNIES.splice(i, 1); }
  // No tree has come down across one.
  const over = ({ x, z, angle, lo, hi }) => { for (let v = lo; v <= hi; v += 1) { const a = x + Math.sin(angle) * v, b = z + Math.cos(angle) * v; if (BOARDS.lines.some(L => L.P.some(p => Math.hypot(p[0] - a, p[1] - b) < L.half + 1.6))) return true; } return false; };
  for (let i = world.DEADFALL.length - 1; i >= 0; i--) if (over(world.DEADFALL[i])) world.DEADFALL.splice(i, 1);
  if (BOARDS.lines.length) world.rewet(BOARDS.lines.map(L => [3.4, L.P]));
  return BOARDS;
}
// Once nothing more is laid, on every map: the tread that was painted on the ground under a bridge of any kind is taken up where the deck is well over it (world.js untread), and on the islands whose
// land was redrawn no tree is left on rock too steep for one to root in (Finn, 2026-12-29: "it seems like stuff was built on top of it, and the world was bent, and then certain old things stayed").
// Every way is gone along as it is ridden, from the ground up onto what carries it (one that begins below a deck is that deck's own way on): where that is over the ground there is no tread below, unless another way treads the ground there.
const OVER = 1.1, SHEER = { bridges: 1.3, wheelhouse: 1.3, highflange: 1.6, fourwinds: 1.6 };   // m of air under a deck; metres up a metre along (52 and 58 degrees), guesses by eye
export function tidyLand(more = []) {   // more: other lines drawn as trodden ground (main.js), which keep theirs
  const bare = (x, z) => world.height(x, z, false), under = [], ground = [], was = world.feetAt(null);
  for (const p of [...world.PATHS, ...more]) for (let i = 0, y = null; i + 3 < p.pts.length; i += 2) {
    const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az)) || 1;
    for (let k = 0; k < n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (!world.deckNear(x, z)) { y = null; ground.push([x, z, p.half]); continue; }
      const g = bare(x, z); world.feetAt(i + k ? (y ?? g) + 0.4 : 1e4, x, z); y = world.height(x, z); (y - g > OVER ? under : ground).push([x, z, p.half, y]);
    }
  }
  world.feetAt(null); if (under.length) world.untread(under, ground, OVER);
  const sheer = SHEER[MAP_ID]; if (sheer) world.dropTrees((x, z) => Math.hypot(bare(x + 1, z) - bare(x - 1, z), bare(x, z + 1) - bare(x, z - 1)) / 2 > sheer);
  // Nor is a boulder left hanging off a cliff, or standing in a house that was built where it lay (Finn, 2027-01-02: "make sure it's not hanging off an edge or overlapping anything"), on any island.
  const inside = (x, z) => world.BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 && Math.abs(b.z - z) < b.d / 2);
  world.dropRocks((x, z, r, h) => hangs(x, z, r, h) || inside(x, z));
  world.feetAt(was);
}
// Whether a rock lies where no rock would stay: the ground at its edge falls away by more than it is deep, steeper than about 55 degrees (by eye, from pictures of the cliffs).
export function hangs(x, z, r, h) {
  const g = world.height(x, z, false), most = Math.max(1.4 * r, 0.9 * h + 0.25);
  for (let i = 0; i < 8; i++) if (g - world.height(x + Math.cos(i * 0.7854) * r * 0.95, z + Math.sin(i * 0.7854) * r * 0.95, false) > most) return true;
  return false;
}
// How high another line's boards are at a point on them, or null.
function deckBeside(L, [x, z]) {
  for (const o of BOARDS.lines) if (o !== L) for (let i = 1; i < o.P.length; i++) {
    const [a, c] = [o.P[i - 1], o.P[i]], dx = c[0] - a[0], dz = c[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(a[0] + dx * u - x, a[1] + dz * u - z) < o.half + 0.6) return a[2] + (c[2] - a[2]) * u;
  }
  return null;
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
      const y = P[i][2] - 0.02, foot = w.y - 0.6, len = (y - foot) / STEEP; if (len > LONG) break;   // high over it: you wade ashore
      if (![-1, -0.5, 0, 0.5].every(k => water([x + ux * len * k - uz * sd * 0.8, z + uz * len * k + ux * sd * 0.8]) === w)) continue;
      BOARDS.ramps.push({ x: x - ux * len / 2, z: z - uz * len / 2, a: Math.atan2(ux, uz), len, y, foot, side: sd });
      BOARDS.floors.push({ x: x - ux * len / 2, z: z - uz * len / 2, a: Math.atan2(ux, uz), across: WIDE, along: len, y: (y + foot) / 2, fall: -(y - foot) / len });
      last = s; side = -side; break;
    }
  }
  function shoreIn(i) { let d = 0; for (let k = i; k < P.length - 1 && d < IN + 5; k++) { d += Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); if (!water(P[k])) return d > IN - 1; } return false; }
}
