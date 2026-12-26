// Nothing growing in front of a cutscene (Finn, 2026-12-25: "there's a tree in the way of the view"; "full edit on trees in the way of cutscenes"). The scenes were
// filmed before the plants landed, and trees come and go as land is made over. OUT lists what stood in the way, by where it stands; clearSights() takes it out after everything
// is laid and before it is drawn (main.js, check.mjs). inTheWay() is how it was found: what a camera has in front of what it looks at. No dice, nothing moves.
import * as world from './world.js';
import { crownOf } from './clearance.js';

// map: [x, z] of each tree, bush or plant. `second`: only while the story Second Best Day Ever is on (Explore keeps them).
export const OUT = {
  homespoke: { second: [[365.62, 268.5], [366.23, 267.15],                                                           // seven: the sun going down by the pond
    [-140.60814566910267, -206.89066015183926],                                                                       // eight: the lift that broke
    [49.36934723518789, 88.0036863964051], [46.6481669805944, 84.53429471701384], [49.68653982505202, 85.54667523130774], [153.72, 111.08], [157.73, 113.49],
    [163.23, 114.6], [163.26, 115.56],                                                                                // seven: by the lake, when one of them stops moving
    [379.11, 251.65],                                                                                                 // one: the fish
    [350.08, -58.97],                                                                                                 // one: him in the grass after the corner
    [-614.98, -223.25], [-617.94, -220.68], [-610.6075200252235, -219.83915157616138],                               // seven: Lantern Wood
    [-417.4089204054326, -46.59423320554197], [-417.59460093453526, -46.3331239297986],                               // eight: the sixth thing to mend
    [6.22121449559927, -465.75708696618676], [9.1705153696239, -476.7437394708395], [-90.79625657759607, -329.7285244334489], [-93.33318541757762, -309.40318373031914], [-95.8730885758996, -302.9865636024624]] },   // nine: the lifts.
  wheelhouse: { all: [[-303.4517424646765, -122.37377967685461], [-301.76763287745416, -134.09435916692019],         // the mill
    [-337.8748449962586, -216.4569694083184], [-339.1905343160033, -215.20399767905474], [-328.94, -209.73],         // the works
    [29.067553393542767, 818.3846783358604], [26.88, 816.67], [32.24010793492198, 813.3488124702126], [30.074364971369505, 808.3427467849106]] },   // the metro
  fourwinds: { all: [[16.55, -40.5]] },                                                                                // the clock
};
// Ground kept for a cutscene, planned with the map (places.stages in its file; Finn, 2026-12-26: "make sure nothing overlaps for cutscenes"): a round of it, r metres across from its middle, and a
// wedge of view from there toward `look`, `half` degrees to either side and `far` metres long. stageOf says which one a spot is on; check.mjs fails if anything stands there.
export function stageOf(x, z, pad = 0) {
  return world.STAGES.find(s => {
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d < s.r + pad) return true; if (d > s.far + pad) return false;
    const a = Math.atan2(s.look[1] - s.z, s.look[0] - s.x), u = dx * Math.cos(a) + dz * Math.sin(a), v = Math.abs(dz * Math.cos(a) - dx * Math.sin(a));
    return u > 0 && v < u * Math.tan(s.half * Math.PI / 180) + pad;
  }) ?? null;
}
export function clearSights(map, second = false) {
  if (world.STAGES.length) {
    world.clearTrees((x, z) => !!stageOf(x, z, 2.2));
    for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (!stageOf(p[0], p[1], 0.5)) list[n++] = p; list.length = n; }
  }
  const out = OUT[map] ?? {}, spots = [...out.all ?? [], ...(second ? out.second ?? [] : [])], here = (x, z) => spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 0.06);
  if (!spots.length) return 0;
  let gone = world.clearTrees(here) ?? 0;
  for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (!here(p[0], p[1])) list[n++] = p; gone += list.length - n; list.length = n; }
  return gone;
}

// What grows between a camera and what it looks at. at, look: [x, y, z]; fov as the camera has it. Sends a grid of looks through the picture and gives, for each thing they meet nearer
// than the subject, [the thing, its share of the whole picture, its share of the middle of it, how far off it stands]. shapeOf(plant or bush): { tall, wide } at size 1 (plants.js).
const ACROSS = 15, DOWN = 9;
export function inTheWay(at, look, fov = 50, { shape = null, wide = 16 / 9, far = 70 } = {}) {
  const d = [look[0] - at[0], look[1] - at[1], look[2] - at[2]], len = Math.hypot(...d), f = d.map(v => v / len), flat = Math.hypot(f[0], f[2]) || 1e-6, r = [-f[2] / flat, 0, f[0] / flat], u = [-f[1] * f[0] / flat, flat, -f[1] * f[2] / flat], reach = Math.min(far, len * 0.92), tan = Math.tan(fov * Math.PI / 360);
  const rays = []; for (let i = 0; i < ACROSS; i++) for (let j = 0; j < DOWN; j++) { const a = ((i + 0.5) / ACROSS * 2 - 1) * tan * wide, b = ((j + 0.5) / DOWN * 2 - 1) * tan, q = f.map((v, k) => v + r[k] * a + u[k] * b); rays.push({ q, mid: Math.abs(i - (ACROSS - 1) / 2) <= 2 && Math.abs(j - (DOWN - 1) / 2) <= 2 }); }
  const middle = rays.filter(q => q.mid).length, out = [];
  const meet = (thing, x, z, foot, tall, width, reachAt) => {
    const ox = x - at[0], oz = z - at[2], dist = Math.hypot(ox, oz); if (dist - width > reach || (ox * f[0] + oz * f[2]) / flat < -width) return;
    let all = 0, mid = 0;
    for (const { q, mid: m } of rays) {
      const g = q[0] * q[0] + q[2] * q[2], near = (ox * q[0] + oz * q[2]) / g, miss = Math.hypot(ox - q[0] * near, oz - q[2] * near); if (miss > width) continue;
      const half = Math.sqrt(width * width - miss * miss) / Math.sqrt(g); let hit = false;
      for (let k = -3; k <= 3 && !hit; k++) { const t = near + half * k / 3; if (t < 0.05 || t > reach) continue; const up = at[1] + q[1] * t - foot; if (up > -0.1 && up < tall && Math.hypot(ox - q[0] * t, oz - q[2] * t) < reachAt(up)) hit = true; }
      if (hit) { all++; if (m) mid++; }
    }
    if (all) out.push([thing, all / rays.length, mid / middle, dist]);
  };
  for (const t of world.TREES) if (Math.abs(t[0] - at[0]) < far + 8 && Math.abs(t[1] - at[2]) < far + 8) { const c = crownOf(t); meet(['tree', t[0], t[1]], t[0], t[1], c.y, c.tall, c.wide, c.at); }
  if (shape) for (const [name, list] of [['plant', world.PLANTS], ['bush', world.BUSHES]]) for (const p of list) if (Math.abs(p[0] - at[0]) < 25 && Math.abs(p[1] - at[2]) < 25) { const s = shape(p, name); meet([name, p[0], p[1]], p[0], p[1], world.height(p[0], p[1]), s.tall * p[2], s.wide * p[2], () => s.wide * p[2]); }
  return out.sort((a, b) => b[1] - a[1]);
}
