// High Flange's railway on arches (places.viaduct; Finn, 2026-12-26: "the way that all of the activities in their finest form of expression in a
// landscape could beautifully intersect"): a line a kilometre long from one knoll to the other, over the lanes, the town and a skatepark. It falls gently
// all the way east, and its rails are something to grind (grindspots.js), so what gets on at the west end can slide the whole of it. Its deck can be
// ridden and walked, between two low walls. No rendering: viaductMesh.js draws it. Laid with no dice, after the lifts, in main.js and check.mjs alike.
//
// VIA: { pts: [{ s, x, z, y (the top of the rails), g (the ground) }], piers: [{ s, x, z, y, g, ux, uz }], len } or null where there is none.
import * as world from './world.js';
import { nearest } from './grind.js';

export const VIA = world.VIADUCT ? { pts: [], piers: [], len: 0 } : null;
export const WIDE = 2.7, SINK = 0.34, GAUGE = 0.72;    // m: half the deck, how far it lies under the top of the rails (they stand on timbers), half the way between them
export const WALL = 0.62;                              // m the walls stand over the deck
const PIER = { along: 1.3, across: 2.3 }, SPAN = 17, SPANS = [12, 30];
// On a skatepark's slab, but not on its flat, or by something to grind.
const onShape = (x, z) => { const p = world.PARKS.parks.find(o => Math.hypot(o.x - x, o.z - z) < Math.hypot(o.w, o.d) / 2 + 2); return !!p && (Math.abs(world.PARKS.at(x, z, p.y) - p.y) > 0.03 || !!nearest(world.PARKS.grinds, x, z, 1.6)); };
const pathGap = (x, z) => { const [d, p] = world.nearestPath(x, z); return p ? d - p.half : Infinity; };

// [x, z, y, ux, uz, g] at s metres along.
export function alongVia(s) {
  const P = VIA.pts; let i = 1;
  while (i < P.length - 1 && P[i].s < s) i++;
  const a = P[i - 1], b = P[i], l = b.s - a.s, t = Math.max(0, Math.min(1, (s - a.s) / l)), mix = k => a[k] + (b[k] - a[k]) * t;
  return [mix('x'), mix('z'), mix('y'), (b.x - a.x) / l, (b.z - a.z) / l, mix('g')];
}

// clear: take the trees under it out (the browser, and the check).
export function layViaduct(clear = false) {
  if (!VIA || VIA.len) return VIA;
  let s = 0;
  world.VIADUCT.line.forEach(([x, z, y], i, l) => { if (i) s += Math.hypot(x - l[i - 1][0], z - l[i - 1][1]); VIA.pts.push({ s, x, z, y, g: world.height(x, z, false) }); });
  VIA.len = s;
  // Where a pier may stand: every metre along, not in a way, a building, a park or something hidden. Then the piers, as near SPAN apart as that lets them be.
  const free = [], N = Math.floor(s);
  for (let k = 0; k <= N; k++) {
    const [x, z, y, ux, uz, g] = alongVia(k), at = (u, v) => [x + ux * u - uz * v, z + uz * u + ux * v];
    const on = [-PIER.across, 0, PIER.across].flatMap(v => [-PIER.along, 0, PIER.along].map(u => at(u, v)));
    free.push(y - g > 2.2 && on.every(q => pathGap(...q) > 1.3 && world.surfaceAt(...q) !== 'water' && !(world.PARKS && onShape(...q)))
      && !world.BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 3 && Math.abs(b.z - z) < b.d / 2 + 3) && !world.STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 4));
  }
  const first = free.indexOf(true), last = free.lastIndexOf(true), best = new Map([[first, { cost: 0, from: null }]]);
  for (let k = first; k <= last; k++) {
    const here = best.get(k); if (!here) continue;
    for (let d = SPANS[0]; d <= SPANS[1]; d++) if (free[k + d]) { const cost = here.cost + (d - SPAN) ** 2; if (!(best.get(k + d)?.cost <= cost)) best.set(k + d, { cost, from: k }); }
  }
  let end = last; while (end > first && !best.has(end)) end--;
  for (let k = end; k !== null; k = best.get(k).from) { const [x, z, y, ux, uz, g] = alongVia(k); VIA.piers.unshift({ s: k, x, z, y, g, ux, uz }); }
  for (const p of VIA.piers) world.addSolid(p.x, p.z, p.ux, p.uz, PIER.across, PIER.along, Infinity, p.y - SINK - 0.5);
  if (clear) world.clearTrees((x, z) => VIA.pts.some(p => Math.abs(p.x - x) < 11 && Math.abs(p.z - z) < 11 && (alongside(x, z)?.off ?? 99) < WIDE + 2.4));
  return VIA;
}
export { PIER };

// How far along and how far off its middle (x, z) is, near it: { s, off }, or null.
export function alongside(x, z, far = 12) {
  if (!VIA) return null;
  let out = null;
  for (let i = 1; i < VIA.pts.length; i++) {
    const a = VIA.pts[i - 1], b = VIA.pts[i];
    if (Math.abs(a.x - x) > far + 9 || Math.abs(a.z - z) > far + 9) continue;
    const l = b.s - a.s, ux = (b.x - a.x) / l, uz = (b.z - a.z) / l, u = Math.max(0, Math.min(l, (x - a.x) * ux + (z - a.z) * uz)), off = Math.hypot(x - a.x - ux * u, z - a.z - uz * u);
    if (off < far && !(out?.off <= off)) out = { s: a.s + u, off };
  }
  return out;
}

// Its deck, for floors.js: a piece from each point to the next. `over`: it is there only to whoever is up on it; `rim`: the walls along its sides.
export const viaductFloors = () => !VIA ? [] : VIA.pts.slice(1).map((b, i) => {
  const a = VIA.pts[i], l = b.s - a.s;
  return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: Math.atan2(b.x - a.x, b.z - a.z), across: WIDE * 2, along: l + 0.3, y: (a.y + b.y) / 2 - SINK, fall: (a.y - b.y) / l };
});
// The platform with no number: boards along the south side of the line, level with the top of its wall, and a stair down to the grass. The 4:10 has never stopped at it (crews.js).
// from, to: m along the line; in, out: m from its middle; y: over the rails. foot: how far along the stair comes down; hooks: along its back.
export const DEAD = VIA ? { from: 675, to: 707, mid: 691, in: WIDE + 0.42, out: WIDE + 4.2, y: 0.28, foot: 726, wide: 1.7, back: WIDE + 3.95, hooks: Array.from({ length: 8 }, (_, i) => 677.4 + i * 3.88) } : null;
// A point s metres along, v to the south of the line, up over its rails: [x, y, z].
export const beside = (s, v, up = 0) => { const [x, z, y, ux, uz] = alongVia(s); return [x - uz * v, y + up, z + ux * v]; };
export function deadFloors() {
  if (!VIA) return [];
  const strip = (s0, s1, v0, v1, y0, y1) => { const s = (s0 + s1) / 2, [x, , z] = beside(s, (v0 + v1) / 2), [, , , ux, uz] = alongVia(s); return { x, z, a: Math.atan2(ux, uz), across: v1 - v0, along: s1 - s0 + 0.3, y: (y0 + y1) / 2, fall: (y0 - y1) / (s1 - s0) }; };
  const top = s => alongVia(s)[2] + DEAD.y, half = DEAD.mid, [fx, , fz] = beside(DEAD.foot, DEAD.in + DEAD.wide / 2);
  return [strip(DEAD.from, half, DEAD.in, DEAD.out, top(DEAD.from), top(half)), strip(half, DEAD.to, DEAD.in, DEAD.out, top(half), top(DEAD.to)), strip(DEAD.to, DEAD.foot, DEAD.in, DEAD.in + DEAD.wide, top(DEAD.to), world.height(fx, fz, false))];
}
// Its two rails, for grindspots.js.
export const viaductRails = () => !VIA ? [] : [1, -1].map(side => ({ kind: 'railway', w: 0.05, pts: VIA.pts.map((p, i) => {
  const a = VIA.pts[Math.max(0, i - 1)], b = VIA.pts[Math.min(VIA.pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
  return [p.x - (b.z - a.z) / l * GAUGE * side, p.y, p.z + (b.x - a.x) / l * GAUGE * side];
}) }));
