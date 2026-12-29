// Viewpoints (Finn, 2026-12-21, of a pitched "thin the trees at summits toward the best view, a place to sit"): each summit's best way
// to look, the trees in that way of it thinned, and a bench facing it. Called once everything on the map is laid (main.js and
// check.mjs, after the last golf course), with no dice, so nothing placed moves. No rendering.
import * as world from './world.js';
import * as US from './units.js';
import { MAP_ID } from './maps.js';

const { SUMMITS, HALF, height, blocked, surfaceAt, woodsAt } = world;
const RAYS = 24, FAN = 0.45, SEAT = 1.3;               // bearings tried; half the width of the opened view (radians); a sat rider's eyes
const REACH = 200, CROWN = 9, WORTH = 120;             // metres trees are thinned out to; how high the woods past that stand; the least a view must show
const KEPT = { highland: [[480, -454]], paradise: [[-575, 481.34]] };                  // a seat that stays put, though what was laid since leaves another a hair better
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

// How much there is to see from a seat at (x, z) along one bearing (0 = +z): land and water past REACH that nothing nearer hides,
// the woods out there standing in the way as they do, and the open horizon at the map's edge.
export function seen(x, z, a) {
  const y = height(x, z) + SEAT, dx = Math.sin(a), dz = Math.cos(a);
  let top = -Infinity, n = 0;
  for (let d = 8; d < 2400; d += d < 60 ? 8 : 30) {
    const px = x + dx * d, pz = z + dz * d;
    if (Math.abs(px) > HALF - 5 || Math.abs(pz) > HALF - 5) { if (top < 0.02) n += 15; break; }
    const up = (height(px, pz, false) + (d > REACH && woodsAt(px, pz) ? CROWN : 0) - y) / d;
    if (up >= top) { top = up; if (d > REACH) n++; }
  }
  return n;
}

export const VIEWS = [];                               // { x, z, a (the way it looks), n, k: 'bench', cut } (a sight's own fields, sightMesh.js draws the bench)
let laid = false;
// keep: [x, z, metres] a bench stays out of (golfkeep.js; a bench is small, so 6 m of anything is enough).
export function openViews(keep = []) {
  if (laid) return VIEWS;
  laid = true;
  const holy = new Set(world.PLATES.flatMap(p => world.TREES.filter(t => Math.hypot(t[0] - p.x, t[1] - p.z) < 1.5)).map(t => `${t[0]},${t[1]}`));   // a plate's own tree stays up
  const gone = new Set();
  for (const s of SUMMITS) {
    const spot = bestSeat(s, keep);
    if (!spot) continue;                               // no seat, or nothing to see from here
    const { x, z, a } = spot, eye = height(x, z) + SEAT, dx = Math.sin(a), dz = Math.cos(a);
    // The trees that stand up into the view go, but for one in nine (none of those close by); what is lower than the view stays.
    let cut = 0;
    for (const t of world.TREES) {
      const ox = t[0] - x, oz = t[1] - z;
      if (Math.abs(ox) > REACH || Math.abs(oz) > REACH) continue;
      const along = ox * dx + oz * dz, off = Math.abs(ox * dz - oz * dx), d = Math.hypot(ox, oz);
      if (d > 5.5) {                                     // (right round the bench there is none, so the camera behind you has room)
        if (along < 0 || d > REACH || off > 2 + along * Math.tan(FAN)) continue;
        if (height(t[0], t[1]) + 10.5 * t[2] < eye - 0.05 * d) continue;
      }
      if (holy.has(`${t[0]},${t[1]}`) || (d > 30 && speckle(t[0], t[1]) < 0.11)) continue;
      gone.add(`${t[0]},${t[1]}`); cut++;
    }
    VIEWS.push({ x, z, a, k: 'bench', n: `The ${US.feet(s.asl)} view`, cut, score: spot.score });
  }
  if (gone.size) world.clearTrees((x, z) => gone.has(`${x},${z}`));
  // No bush or fern in the bench, nor in the first few metres in front of it.
  const off = ([px, pz]) => VIEWS.every(v => { const t = Math.max(0, Math.min(5, (px - v.x) * Math.sin(v.a) + (pz - v.z) * Math.cos(v.a))); return Math.hypot(px - v.x - Math.sin(v.a) * t, pz - v.z - Math.cos(v.a) * t) > 1.7; });
  for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (off(p)) list[n++] = p; list.length = n; }
  return VIEWS;
}

// The seat within 40 m of a top with the most to see over a fan of five bearings: clear, near level and off the trail. { x, z, a }.
function bestSeat(s, keep) {
  const near = keep.filter(([x, z]) => Math.hypot(x - s.x, z - s.z) < 48 && Math.hypot(x - s.x, z - s.z) > 0.5);
  let best = null, top = WORTH;
  const kept = KEPT[MAP_ID]?.find(([x, z]) => Math.hypot(x - s.x, z - s.z) < 41);
  for (const r of [3.5, 6, 10, 16, 24, 32, 40]) for (let k = 0; k < 12; k++) {
    const b = k / 12 * Math.PI * 2, x = s.x + Math.sin(b) * r, z = s.z + Math.cos(b) * r, y = height(x, z), name = surfaceAt(x, z);
    if (name !== 'grass' && name !== 'rock') continue;
    if (kept && Math.hypot(x - kept[0], z - kept[1]) > 0.5) continue;
    if (near.some(([nx, nz, nr]) => Math.hypot(nx - x, nz - z) < Math.min(nr, 6))) continue;
    if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => blocked(x + i, z + j) || Math.abs(height(x + i, z + j) - y) > 0.22)) continue;
    const [gap, path] = world.nearestPath(x, z);
    if (path && gap < path.half + 1.6) continue;
    const rays = Array.from({ length: RAYS }, (_, i) => seen(x, z, i / RAYS * Math.PI * 2));
    for (let i = 0; i < RAYS; i++) {                   // the middle bearing counted twice; a seat by the top before one off down the hill
      const all = (rays[i] * 2 + rays[(i + 1) % RAYS] + rays[(i + 2) % RAYS] + rays[(i + RAYS - 1) % RAYS] + rays[(i + RAYS - 2) % RAYS]) * (1 - r / 200);
      if (all > top) { top = all; best = { x, z, a: i / RAYS * Math.PI * 2, score: all }; }
    }
  }
  return best;
}
