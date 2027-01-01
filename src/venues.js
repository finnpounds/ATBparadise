// Places to get off the bike: a disc golf course and a biathlon range, laid out on whatever map is
// loaded. Plain data and maths, no rendering, so check.mjs can check them. They are found by
// searching the map, the same on every load.
import * as world from './world.js';
import { GOLF_COURSES, CLASSIC } from './golfcourses.js';
import { PARTS, STOCK, baseOf } from './catalogue.js';
import { instead } from './resting.js';
import { MAPS, MAP_ID } from './maps.js';
import { launch, step, passBy, sightIn, holdover } from './throws.js';
import { baseAt, inside } from './minigolf.js';
import { SLINGS } from './gear.js';
import { stage } from './loading.js';
import * as US from './units.js';
await stage(0.54, 'Pacing out the disc golf course');

const { HALF, SPAWN, SNUG, many, PATHS, BUILDINGS, SUMMITS, height, surfaceAt, blocked, openAt } = world;
const plain = (x, z) => ['grass', 'rock'].includes(surfaceAt(x, z));     // not water, not a path
const clear = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < HALF - 30 && plain(x, z)
  && BUILDINGS.every(b => { const r = Math.max(b.w, b.d) / 2 + 12, dx = b.x - x, dz = b.z - z; return dx > r || -dx > r || dz > r || -dz > r || Math.hypot(dx, dz) > r; }) && !blocked(x, z, 0);
// Every few metres along a straight line from a to b, a disc could fly low over it: no water, no building, no tree trunk.
const flyable = ([ax, az], [bx, bz]) => {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3);
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    if (surfaceAt(x, z) === 'water' || blocked(x, z, 0) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 20) return false;
  }
  return true;
};

// Room either side of the line from a to b: the lines `off` metres to the left and right are flyable too, and the
// basket has clear ground round it, so a throw a little off line is not in the trees.
const roomy = ([ax, az], [bx, bz], off) => {
  const len = Math.hypot(bx - ax, bz - az), nx = (bz - az) / len * off, nz = -(bx - ax) / len * off;
  return [1, -1].every(s => flyable([ax + nx * s, az + nz * s], [bx + nx * s, bz + nz * s])) && [...Array(8).keys()].every(k => clear(bx + Math.sin(k * 0.785) * off, bz + Math.cos(k * 0.785) * off));
};
// Nothing at all between a and b, checked every 15 cm (at half a metre a trunk the line only grazed was missed, and the
// stone hit it): no trunk, and no rise of the ground into the
// line from an eye 1.55 m up at a to a can 1.1 m up at b. A stone's line.
const sight = ([ax, az], [bx, bz]) => {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.15), from = height(ax, az) + 1.55, to = height(bx, bz) + 1.1;
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    if (blocked(x, z, 0) || height(x, z) > from + (to - from) * i / n - 0.5) return false;
  }
  return true;
};

// ---- Disc golf: courses of up to six holes, each 40 to 85 m, the next tee a few steps on from the last basket.
// The first course goes where the most open, dry, level ground is, not too far from town; a map can ask for
// more (world.COURSE_SPOTS), each laid out the same way round its own spot. ----
function layCourse(cx, cz, radius, taken, wide = 0) {
  const holes = [];
  // The seed: a spot with the most open ground around it, within `radius` of (cx, cz).
  let best = null;
  for (let x = -HALF + 80; x < HALF - 80; x += 20) for (let z = -HALF + 80; z < HALF - 80; z += 20) {
    if (Math.hypot(x - cx, z - cz) > radius || !clear(x, z) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < 60)) continue;
    let open = 0;
    for (let dx = -60; dx <= 60; dx += 15) for (let dz = -60; dz <= 60; dz += 15) if (openAt(x + dx, z + dz) && clear(x + dx, z + dz)) open++;
    const score = open - Math.hypot(x - cx, z - cz) / 150;
    if (!best || score > best[0]) best = [score, x, z];
  }
  if (!best) return holes;
  let tee = [best[1], best[2]];
  const used = [tee, ...taken];
  for (let n = 0; n < 6; n++) {
    let pick = null;
    for (let a = 0; a < 24; a++) for (const len of [45, 55, 65, 75, 85]) {
      const ang = a * Math.PI / 12, basket = [tee[0] + Math.sin(ang) * len, tee[1] + Math.cos(ang) * len];
      if (!clear(...basket) || !flyable(tee, basket) || (wide && !roomy(tee, basket, wide)) || used.some(u => Math.hypot(u[0] - basket[0], u[1] - basket[1]) < 30)) continue;
      if (Math.abs(height(...basket) - height(...tee)) > 12) continue;
      // Keep the course together (near the seed) and the holes varied in length; open ground scores a little more.
      const score = -Math.hypot(basket[0] - best[1], basket[1] - best[2]) / 40 + (openAt(...basket) ? 1 : 0) - Math.abs(len - [65, 50, 80, 55, 75, 60][n]) / 15;
      if (!pick || score > pick[0]) pick = [score, basket];
    }
    if (!pick) break;
    holes.push(hole(tee, pick[1]));
    used.push(pick[1]);
    // The next tee: 8 m on from the basket, on clear ground.
    const next = [...Array(12).keys()].map(k => [pick[1][0] + Math.sin(k * 0.52) * 8, pick[1][1] + Math.cos(k * 0.52) * 8]).find(p => clear(...p));
    if (!next) break;
    tee = next;
  }
  return holes;
}
// Every course: { name, holes, par }. The first is the one by town, named as before.
export const COURSES = [{ name: '', holes: world.COURSE_HOLES ? world.COURSE_HOLES.map(([tee, basket]) => hole(tee, basket)) : layCourse(...(world.COURSE_NEAR ?? [SPAWN.x, SPAWN.z, 900]), []) }];
for (const { name, at, r } of world.COURSE_SPOTS) {
  const holes = layCourse(at[0], at[1], r, COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), 4);
  if (holes.length >= 3) COURSES.push({ name, holes });
}
for (const c of COURSES) c.par = c.holes.reduce((n, h) => n + h.par, 0);
// The course being played: HOLES and COURSE_PAR follow useCourse (they are live bindings, so importers see the change).
export let HOLES = COURSES[0].holes, COURSE_PAR = COURSES[0].par, COURSE = 0;
export function useCourse(i) { COURSE = i; HOLES = COURSES[i].holes; COURSE_PAR = COURSES[i].par; }
// Where the best scores of course i are kept: the first course's on the save itself, the others' under their name. A course drawn anew (discholes.js) starts a card of its own,
// for its hole 1 is not the old hole 1; the old card stays in the save, and state.discHoles still says how many holes were ever played (awards.js, skills.js, the stories).
export function scoresOf(state, i, make = false) { const c = COURSES[i], k = c.drawn === 'new' ? `${c.name}*` : i ? c.name : null; return k === null ? state : make ? (state.discCourses ??= {})[k] ??= {} : state.discCourses?.[k] ?? {}; }
function hole(tee, basket) {
  const length = Math.hypot(basket[0] - tee[0], basket[1] - tee[1]);
  return { tee, basket, length, par: length > 70 ? 4 : 3 };
}

// ---- The biathlon range: a shooting mat beside a trail, five tin cans on a rail 18 m out from it,
// and a flag post about 180 m along the trail to ride round before shooting. ----
// Five targets at a spread of distances (Finn, 2026-12-18: "have the targets be at different distances"), each
// on its own post: tin cans near, a paint tin in the middle, steel plates far, so the far ones can still be seen.
// [metres out, metres to the side, kind]. The first layout that fits beside a trail is used.
const LAYOUTS = [
  [[10, -2.2, 'can'], [14, 2, 'can'], [18, -0.5, 'tin'], [24, 1.8, 'plate'], [30, -1.4, 'plate']],
  [[8, -1.8, 'can'], [11, 1.6, 'can'], [15, -0.4, 'tin'], [19, 1.4, 'plate'], [24, -1.2, 'plate']],
];
// Each kind: how far a stone's centre may pass from the target's centre and still knock it (m), and how far
// that centre sits above the top of its post. A plate is a 15 cm disc standing on edge.
export const TARGETS = { can: { hit: 0.11, up: 0.06 }, tin: { hit: 0.13, up: 0.055 }, plate: { hit: 0.18, up: 0.16 } };
const POST = 1.05;
export const RANGE = (() => {
  const near = world.RANGE_NEAR ?? [SPAWN.x, SPAWN.z];
  const trails = PATHS.filter(p => p.surface === 'dirt' || p.surface === 'gravel');
  for (const layout of LAYOUTS) {
    let best = null;
    for (const p of trails) for (let i = 0; i < p.pts.length - 2; i += 6) {
      const [x, z] = [p.pts[i], p.pts[i + 1]], far = Math.hypot(x - near[0], z - near[1]);
      if (far < (world.RANGE_NEAR ? 0 : 120) || far > 1000) continue;
      const dx = p.pts[i + 2] - x, dz = p.pts[i + 3] - z, len = Math.hypot(dx, dz) || 1;
      for (const side of [1, -1]) {
        const ox = side * dz / len, oz = -side * dx / len;           // straight out from the trail
        const mat = [x + ox * (p.half + 3), z + oz * (p.half + 3)];
        const spots = layout.map(([out, across]) => [mat[0] + ox * out + oz * across, mat[1] + oz * out - ox * across]);
        if (!clear(...mat) || spots.some(t => !clear(...t) || !flyable(mat, t) || !sight(mat, t) || Math.abs(height(...t) - height(...mat)) > 3)) continue;
        // The flag post: 180 m or so along the trail from here, whichever way stays on the map.
        const turn = along(p, i, 180);
        if (!turn) continue;
        const score = -far / 200 - spots.reduce((n, t) => n + Math.abs(height(...t) - height(...mat)), 0) / 3;
        if (!best || score > best.score) best = { score, mat, spots, facing: Math.atan2(ox, oz), turn: turn.end, route: [...mat, ...turn.pts], trail: p.name || 'the trail' };
      }
    }
    if (!best) continue;
    const { mat, spots, facing, turn, route, trail } = best;
    const kind = layout.map(l => l[2]);
    // cans: the centre of each target (what a stone must pass near); post: the top of its post.
    const post = spots.map(t => height(...t) + POST), cans = spots.map((t, i) => [t[0], post[i] + TARGETS[kind[i]].up, t[1]]);
    return { mat, facing, turn, route, trail, cans, post, kind, dist: layout.map(l => l[0]) };   // route: the way out to the flag, [x, z, x, z, ...]
  }
  return null;
})();
// The ranges' lines of fire, mat to each target, as world.benchTrails' keep: their ground stays as it was when they were placed.
export const rangeGround = () => [RANGE, ...WILD_RANGES].filter(Boolean).flatMap(R => R.cans.map(c => [R.mat[0], R.mat[1], c[0], c[2], 2]));
// ---- Cans set up anywhere: off the bike, with nothing to shoot at, you stake a few cans out in front of you.
// The first that fits of these layouts, tried straight ahead (heading) first, then swinging out either way:
// every target on dry, open ground, in plain sight of your eye and no more than 3 m above or below it.
// The nearest is always at 10 m, the distance the slingshots are sighted in for. Returns a range like RANGE's
// (mat, facing, cans, post, kind, dist) with `free: true`, or null when the trees close in everywhere.
const SET_UP = [
  [[10, -1.2, 'can'], [15, 1.4, 'can'], [20, -0.4, 'tin'], [26, 1.1, 'plate']],
  [[10, 1, 'can'], [14, -1, 'tin'], [19, 0.6, 'plate']],
  [[10, -0.5, 'can'], [13, 0.8, 'can']],
];
export function setUpCans(x, z, heading) {
  const open = (tx, tz) => Math.max(Math.abs(tx), Math.abs(tz)) < HALF - 30 && surfaceAt(tx, tz) !== 'water' && !blocked(tx, tz, 0)
    && BUILDINGS.every(b => Math.hypot(b.x - tx, b.z - tz) > Math.max(b.w, b.d) / 2 + 3);
  // Never towards anyone: the shopkeepers in their yards and whoever sits at a dominoes table.
  const people = [...world.WORKSHOPS.map(w => w.keeper).filter(Boolean), ...TABLES.map(t => [t.x, t.z])];
  const towards = ([tx, tz]) => people.some(([px, pz]) => {
    const dx = tx - x, dz = tz - z, len2 = dx * dx + dz * dz, u = Math.max(0, Math.min(1.6, ((px - x) * dx + (pz - z) * dz) / len2));   // on past the target too
    return Math.hypot(x + dx * u - px, z + dz * u - pz) < 6;
  });
  for (const layout of SET_UP) for (let k = 0; k < 24; k++) {
    const facing = heading + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 12, ox = Math.sin(facing), oz = Math.cos(facing);
    const spots = layout.map(([out, across]) => [x + ox * out + oz * across, z + oz * out - ox * across]);
    if (spots.some(t => !open(...t) || towards(t) || !sight([x, z], t) || Math.abs(height(...t) - height(x, z)) > 3)) continue;
    const kind = layout.map(l => l[2]), post = spots.map(t => height(...t) + POST), cans = spots.map((t, i) => [t[0], post[i] + TARGETS[kind[i]].up, t[1]]);
    const eye = height(x, z) + 1.55, low = cans.some((c, i) => Math.abs(Math.atan2(c[1] - eye, layout[i][0])) > 0.2);   // the aim goes 0.25 rad down at most
    if (!low && cans.every((c, i) => shootable([x, height(x, z) + 1.55, z], c, layout[i][0], TARGETS[kind[i]].hit)))
      return { mat: [x, z], facing, kind, post, cans, dist: layout.map(l => l[0]), free: true };
  }
  return null;
}
// With every slingshot and gun, a shot aimed with the reticle's mark for this distance dead on the target (sighted
// in at 10 m) goes near enough its middle: nothing in the way (a trunk by the line, a building's eave) that sight() misses.
export function shootable(eye, c, dist, hit) {
  const flat = Math.hypot(c[0] - eye[0], c[2] - eye[2]), yaw = Math.atan2(c[0] - eye[0], c[2] - eye[2]);
  return Object.values(SLINGS).filter(g => !g.shop).every(g => {   // (the bows, added later, left out, so nothing placed by this moved)
    const s = launch('stone', ...eye, yaw, sightIn(Math.atan2(c[1] - eye[1], flat) + (dist !== 10 ? holdover(g, 10, dist) : 0), g, 10), 1, g);
    let a = [s.x, s.y, s.z];
    for (let k = 0; k < 4000 && !step(s, 1 / 240, world); k++) { if (passBy(a, [s.x, s.y, s.z], c) < hit / 2) return true; a = [s.x, s.y, s.z]; }
    return false;
  });
}
// The point `metres` along path p from corner i, going whichever way has room, and the corners on the way:
// { end: [x, z], pts: [x, z, ...] }, or null if neither way has room.
function along(p, i, metres) {
  for (const dir of [2, -2]) {
    let k = i, run = 0;
    const pts = [p.pts[k], p.pts[k + 1]];
    while (k + dir >= 0 && k + dir < p.pts.length - 1 && run < metres) { run += Math.hypot(p.pts[k + dir] - p.pts[k], p.pts[k + dir + 1] - p.pts[k + 1]); k += dir; pts.push(p.pts[k], p.pts[k + 1]); }
    const [x, z] = [p.pts[k], p.pts[k + 1]];
    if (run >= metres * 0.8 && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30) return { end: [x, z], pts };
  }
  return null;
}

// ---- Places for coffee outside: a summit, or the water's edge. Elsewhere a brew is just a brew. ----
export function viewAt(x, z) {
  const s = SUMMITS.findIndex(t => Math.hypot(t.x - x, t.z - z) < 30);
  if (s >= 0) return { summit: s, name: `the ${US.feet(SUMMITS[s].asl)} summit` };
  let wet = 0;
  for (let a = 0; a < 12; a++) if (surfaceAt(x + 14 * Math.cos(a * 0.5236), z + 14 * Math.sin(a * 0.5236)) === 'water') wet++;
  if (wet >= 2) return { name: 'the water' };
  return null;
}

// How much of a circle of radius r round (x, z) is water, 0 to 1.
const wetAround = (x, z, r) => { let k = 0; for (let a = 0; a < 16; a++) if (surfaceAt(x + r * Math.cos(a * 0.3927), z + r * Math.sin(a * 0.3927)) === 'water') k++; return k / 16; };

// ---- Kendama by the lake: a bench on clear ground at the water's edge, the nearest such spot to town. ----
export const KENDAMA = (() => {
  let best = null;
  for (let x = -HALF + 40; x < HALF - 40; x += 6) for (let z = -HALF + 40; z < HALF - 40; z += 6) {
    const far = Math.hypot(x - SPAWN.x, z - SPAWN.z);
    if (far > 1200 || (best && far > best.far) || !clear(x, z)) continue;
    const wet = wetAround(x, z, 9);
    if (wet < 0.25 || wet > 0.6 || wetAround(x, z, 3) > 0) continue;
    // Face the water: the way round with the most of it.
    let face = 0, most = -1;
    for (let a = 0; a < 16; a++) { const ang = a * Math.PI / 8; let k = 0; for (const r of [6, 10, 14]) if (surfaceAt(x + Math.sin(ang) * r, z + Math.cos(ang) * r) === 'water') k++; if (k > most) { most = k; face = ang; } }
    best = { x, z, far, facing: face };
  }
  return best && { x: best.x, z: best.z, facing: best.facing };
})();

// ---- Geese: flocks grazing on the grass at the water's edge, spread round the map. [x, z] ----
export const GEESE = [];
(() => {
  const spots = [];
  for (let x = -HALF + 40; x < HALF - 40; x += 12) for (let z = -HALF + 40; z < HALF - 40; z += 12) {
    if (!clear(x, z) || surfaceAt(x, z) !== 'grass') continue;
    const wet = wetAround(x, z, 12);
    if (wet >= 0.15 && wet <= 0.5) spots.push([Math.hypot(x - SPAWN.x, z - SPAWN.z), x, z]);
  }
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) if (GEESE.length < many(5) && GEESE.every(([gx, gz]) => Math.hypot(gx - x, gz - z) > 220 * SNUG) && (!KENDAMA || Math.hypot(KENDAMA.x - x, KENDAMA.z - z) > 25)) GEESE.push([x, z]);
})();

// ---- Dominoes: a table outside the café (the town's second building), on the street side, with a chair
// at each end along the wall. x, z is the table; facing is the way you look from your chair to the other's. ----
export const CAFE = (() => {
  const cafe = world.BUILDINGS[1], [fx, fz] = cafe.city ? cafe.face : world.WORKSHOPS[0].face;   // the town's shops all face the street one way
  const out = cafe.city ? 4.2 : (fx ? cafe.w : cafe.d) / 2 + 2.8;
  return { x: cafe.x + fx * out, z: cafe.z + fz * out, facing: Math.atan2(fz, -fx) };
})();
// Every dominoes table: the café's first, then any the map sets on porches round its hamlets, each with its own regular.
export const TABLES = [{ ...CAFE, name: 'the café', rival: 'Dot' }, ...world.DOMINO_SPOTS.map(t => ({ ...t, name: `the ${t.name} porch` }))];

// ---- Mini golf: a plot for the first nine holes (golfcourses.js) side by side on a level-ish plot, their tees along the front
// with a strip of grass to walk along. The plot is the nearest to town that is clear all over (no trees,
// water, paths or buildings), within 3 m of level, and away from the other places to play.
// x, z is the middle of the front edge; yaw the way the lanes run (from tee to cup). Hole i's own frame (u, v)
// sits at offset ox along the front, and its felt is laid level at y, just above the highest ground under it.
// Every map's plot is found with the Fells' nine, whatever is played on it (GOLF_SITES, at the end), so that what was placed
// round it stays where it is.
export const MINIGOLF = (() => {
  const GAP = 1.1, widths = CLASSIC.map(h => h.max[0] - h.min[0]);
  const W = widths.reduce((a, b) => a + b) + GAP * (CLASSIC.length - 1), L = Math.max(...CLASSIC.map(h => h.max[1]));
  let o = -W / 2;
  const ox = CLASSIC.map((h, i) => { const at = o - h.min[0]; o += widths[i] + GAP; return at; });
  // Clear ground on a 4 m grid round the start, worked out as it is asked for.
  const near = world.GOLF_NEAR ?? [SPAWN.x, SPAWN.z], R = 400, S = 4, N = Math.round(2 * R / S) + 1, ok = new Int8Array(N * N).fill(-1);
  const okAt = (x, z) => {
    const i = Math.round((x - near[0] + R) / S), j = Math.round((z - near[1] + R) / S);
    if (i < 0 || j < 0 || i >= N || j >= N) return false;
    if (ok[i * N + j] < 0) ok[i * N + j] = clear(near[0] - R + i * S, near[1] - R + j * S) ? 1 : 0;
    return ok[i * N + j] === 1;
  };
  const others = [...COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...(RANGE ? [RANGE.mat, ...RANGE.cans.map(c => [c[0], c[2]])] : []), ...(KENDAMA ? [[KENDAMA.x, KENDAMA.z]] : []), ...TABLES.map(t => [t.x, t.z])];
  const footprint = (x, z, yaw) => {
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), pts = [];
    for (let a = -W / 2 - 1; a <= W / 2 + 1.01; a += (W + 2) / Math.ceil((W + 2) / 2.5)) for (let b = -2.5; b <= L + 1.01; b += (L + 3.5) / Math.ceil((L + 3.5) / 2.5)) pts.push([x + rx * a + fx * b, z + rz * a + fz * b]);
    return pts;
  };
  // Spots every 8 m, nearest first; a farther one can only win by being flatter.
  const spots = [];
  for (let dx = -R + 40; dx <= R - 40; dx += 8) for (let dz = -R + 40; dz <= R - 40; dz += 8) if (Math.hypot(dx, dz) <= R - 40) spots.push([Math.hypot(dx, dz), near[0] + dx, near[1] + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  let best = null;
  for (const [far, x, z] of spots) {
    if (best && far / 60 >= best.score) break;
    if (!okAt(x, z)) continue;
    if (others.some(([px, pz]) => Math.hypot(px - x, pz - z) < W / 2 + L + 14)) continue;
    for (let k = 0; k < 8; k++) {
      const yaw = k * Math.PI / 4, pts = footprint(x, z, yaw);
      if (!pts.every(p => okAt(...p))) continue;
      const hs = pts.map(p => height(...p)), range = Math.max(...hs) - Math.min(...hs);
      if (range > 3) continue;
      const score = far / 60 + range * 2;
      if (!best || score < best.score) best = { score, x, z, yaw };
    }
  }
  if (!best) return null;
  const { x, z, yaw } = best, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
  const holes = CLASSIC.map((h, i) => {
    let top = -Infinity, low = Infinity;
    for (let u = h.min[0]; u <= h.max[0] + 0.01; u += 0.5) for (let v = h.min[1]; v <= h.max[1] + 0.01; v += 0.5) {
      const y = height(x + rx * (ox[i] + u) + fx * v, z + rz * (ox[i] + u) + fz * v);
      top = Math.max(top, y); low = Math.min(low, y);
    }
    return { ox: ox[i], y: top + 0.12, low };
  });
  // From hole i's frame to the world: [x, z].
  const toWorld = (i, u, v) => [x + rx * (holes[i].ox + u) + fx * v, z + rz * (holes[i].ox + u) + fz * v];
  return { x, z, yaw, width: W, length: L, holes, toWorld };
})();

// ---- Lost discs: one in the rough beside each of two holes (the third and the fifth, or the last ones
// there are), 10 to 16 m off the line from tee to basket, on clear ground. Picked up by riding over. ----
export const LOST = (() => {
  const out = [];
  for (const n of [2, 4]) {
    const h = HOLES[Math.min(n, HOLES.length - 1)];
    if (!h || out.some(o => o.hole === HOLES.indexOf(h))) continue;
    const dx = h.basket[0] - h.tee[0], dz = h.basket[1] - h.tee[1], len = Math.hypot(dx, dz);
    const spot = [10, 13, 16, -10, -13, -16].flatMap(off => [0.55, 0.7, 0.4].map(t => [h.tee[0] + dx * t + dz / len * off, h.tee[1] + dz * t - dx / len * off]))
      .find(p => clear(...p));
    if (spot) out.push({ x: spot[0], z: spot[1], hole: HOLES.indexOf(h) });
  }
  return out;
})();

// ---- Deer: small herds living on the edges of meadows (open grass with woods close by), at least 200 m
// apart and 150 m from town, nearest town first. Each roams round its home and comes back after a fright.
// { x, z, size, buck } ----
export const DEER = [];
(() => {
  const spots = [];
  for (let x = -HALF + 60; x < HALF - 60; x += 16) for (let z = -HALF + 60; z < HALF - 60; z += 16) {
    const far = Math.hypot(x - SPAWN.x, z - SPAWN.z);
    if (far < 150 * SNUG || !clear(x, z) || !openAt(x, z)) continue;
    let woods = 0;
    for (let a = 0; a < 8; a++) if (!openAt(x + Math.sin(a * 0.785) * 22, z + Math.cos(a * 0.785) * 22)) woods++;
    if (woods >= 2 && woods <= 6) spots.push([far, x, z]);
  }
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) {
    if (DEER.length >= many(10) || DEER.some(d => Math.hypot(d.x - x, d.z - z) < 200 * SNUG)) continue;
    const i = DEER.length;
    DEER.push({ x, z, size: [3, 2, 4, 3, 2][i % 5], buck: i % 3 === 1 });
  }
})();

// ---- Cats: one living by each building in town and each workshop, 1.6 m out from a wall, on dry ground,
// clear of the workshop's yard and the dominoes tables. Each has a name and a coat. { x, z, name, coat, home } ----
const CAT_NAMES = ['Biscuit', 'Pepper', 'Mochi', 'Olive', 'Tofu', 'Pickles', 'Juniper', 'Waffles', 'Bean', 'Figaro', 'Noodle', 'Clementine',
  'Pumpkin', 'Sardine', 'Miso', 'Pretzel', 'Maple', 'Socks', 'Peanut', 'Ziggy'];
export const CAT_COATS = ['ginger', 'black', 'grey', 'calico', 'tuxedo', 'cream', 'tabby'];
export const CATS = [];
(() => {
  const yards = world.WORKSHOPS.flatMap(w => [w.keeper, w.stand, w.parked, w.door]);
  BUILDINGS.forEach((b, i) => {
    if (b.h <= 3.2 && b.w * b.d < 30) return;         // not the little sheds and cabins out by the trails (a workshop is 6 x 5)
    const out = [];
    for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const t of [-0.4, 0, 0.4]) {
      let x = b.x + sx * (b.w / 2 + 1.6) + (sz ? t * b.w : 0), z = b.z + sz * (b.d / 2 + 1.6) + (sx ? t * b.d : 0);
      if (b.city) { const u = sx * 4.4 + t * 5, v = 1.3 + Math.abs(sz) * 0.9; x = b.door[0] + b.face[0] * v - b.face[1] * u; z = b.door[1] + b.face[1] * v + b.face[0] * u; }   // in a real house of a city's: before its door
      if (surfaceAt(x, z) === 'water' || blocked(x, z, 0) || yards.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.5)
        || TABLES.some(t => Math.hypot(t.x - x, t.z - z) < 4)) continue;
      out.push([x, z]);
    }
    if (!out.length) return;
    const [x, z] = out[(i * 7 + 3) % out.length], n = CATS.length;
    CATS.push({ x, z, name: CAT_NAMES[n % CAT_NAMES.length], coat: CAT_COATS[(n * 3 + 1) % CAT_COATS.length], home: i });
  });
})();

await stage(0.67, 'Hanging targets in the woods');
// ---- Out in the woods (Finn, 2026-12-18: "a bunch of the little shooting courses in the woods, or ... an isolated
// disc golf hole in the woods ... if you make the par, you get an item"): on every map, five lone disc golf holes and
// five little shooting stands, each just off a trail, away from town, the other places to play and each other.
// Whoever set each one up left a part there: make par on the hole, or knock every target down at the stand, and it
// is yours (once; `prize`, picked with their own dice from parts no stash holds). The holes join COURSES with
// `wild: true`, so they are played like any course; the stands are WILD_RANGES, shot like the range. ----
export const WILD_RANGES = [];
(() => {
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed = 4100 + Math.max(0, mapNo) * 97;
  const dice = () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  // The prizes: frames and the better kinds of part, none of them in a stash on this map or stock.
  const taken = new Set([...world.STASHES.map(s => baseOf(s.slot, s.was ?? s.id)), ...Object.values(STOCK)]);
  const kinds = ['frame', 'hubs', 'rims', 'cranks', 'rearMech', 'frame', 'brakes', 'pedals', 'saddle', 'tyres', 'frame', 'shifters', 'light'];
  let k = Math.max(0, mapNo) * 2;
  const prize = () => {
    for (let n = 0; n < kinds.length * 3; n++) {
      const slot = kinds[k++ % kinds.length], list = (PARTS[slot] ?? []).filter(q => q.id !== 'none' && !q.base && !q.custom && !q.late && !taken.has(q.id) && !world.GRAILS.includes(q.id));
      if (!list.length) continue;
      const id = list[Math.floor(dice() * list.length)].id;
      taken.add(id);
      return { slot, id: slot === 'frame' ? instead(id, PARTS.frame, f => !f.late && !f.base && !f.custom && !f.bling && !f.winter && !taken.has(f.id) && !world.STASHES.some(q => q.id === f.id) && !world.GRAILS.includes(f.id)) : id, condition: Math.round((0.7 + dice() * 0.25) * 100) / 100 };
    }
    return null;
  };
  const used = [...COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...(RANGE ? [RANGE.mat, RANGE.turn, ...RANGE.cans.map(c => [c[0], c[2]])] : []),
    ...(KENDAMA ? [[KENDAMA.x, KENDAMA.z]] : []), ...TABLES.map(t => [t.x, t.z]), ...(MINIGOLF ? [[MINIGOLF.x, MINIGOLF.z]] : []), ...LOST.map(l => [l.x, l.z])];
  const spots = [];                                  // the wild ones placed so far, [x, z]
  const apart = ([x, z]) => used.every(u => Math.hypot(u[0] - x, u[1] - z) > 90 * SNUG) && spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 260 * SNUG);
  const trails = PATHS.filter(p => (p.surface === 'dirt' || p.surface === 'gravel') && p.pts.length >= 6);
  // Woods: how many of eight points 20 m round a spot are not open meadow.
  const woods = (x, z) => [...Array(8).keys()].filter(a => !openAt(x + Math.sin(a * 0.785) * 20, z + Math.cos(a * 0.785) * 20)).length;
  const names = new Set();
  // Named for the trail it is off, or, off an unnamed one, for the part of the map it is in.
  const nameOf = (kind, p, [x, z]) => {
    const a = Math.atan2(x, -z), dir = Math.hypot(x, z) < HALF * 0.3 ? 'central' : ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(a / 0.785 + 8) % 8];
    const base = `${kind} ${p.name ? `off ${p.name}` : `in the ${dir} woods`}`;
    let n = base, i = 2;
    while (names.has(n)) n = `${base} (${i++})`;
    names.add(n);
    return n;
  };
  // Spots beside the trails, in a shuffled order (the same every load), away from town.
  const beside = [];
  for (const p of trails) for (let i = 0; i < p.pts.length - 2; i += 8) {
    const x = p.pts[i], z = p.pts[i + 1];
    if (Math.hypot(x - SPAWN.x, z - SPAWN.z) > 220 * SNUG && !world.HUSHED.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2])) beside.push([dice(), p, i]);
  }
  beside.sort((a, b) => a[0] - b[0]);
  const side = (p, i, s, off) => {
    const x = p.pts[i], z = p.pts[i + 1], dx = p.pts[i + 2] - x, dz = p.pts[i + 3] - z, len = Math.hypot(dx, dz) || 1;
    const ox = s * dz / len, oz = -s * dx / len;
    return { at: [x + ox * (p.half + off), z + oz * (p.half + off)], ox, oz };
  };
  // Lone holes: a tee 4 m off the trail, the basket 45 to 90 m off into the trees, a clear line between (no trunk, and
  // no rise of the ground into it: a disc thrown low along a hidden hump never gets there).
  let holes = 0;
  for (const [, p, i] of beside) {
    if (holes >= many(5)) break;
    for (const s of [1, -1]) {
      const { at: tee, ox, oz } = side(p, i, s, 4);
      if (!clear(...tee) || !apart(tee) || woods(...tee) < 3) continue;
      let pick = null;
      for (let a = -6; a <= 6; a++) for (const len of [45, 55, 65, 75, 90]) {
        const ang = Math.atan2(ox, oz) + a * 0.13, basket = [tee[0] + Math.sin(ang) * len, tee[1] + Math.cos(ang) * len];
        if (!clear(...basket) || !flyable(tee, basket) || !roomy(tee, basket, 2) || !sight(tee, basket) || Math.abs(height(...basket) - height(...tee)) > 6) continue;
        const score = woods(...basket) + dice() * 2 - Math.abs(a) * 0.1;
        if (!pick || score > pick[0]) pick = [score, basket];
      }
      if (!pick) continue;
      const h = hole(tee, pick[1]);
      COURSES.push({ name: nameOf('Lone hole', p, tee), holes: [h], par: h.par, wild: true, key: `hole${holes}`, prize: prize() });
      spots.push(tee, pick[1]);
      holes++;
      break;
    }
  }
  // Shooting stands: a mat 3 m off the trail and three targets out into the trees, in one of three layouts.
  const STANDS = [
    [[10, -1, 'can'], [16, 1.2, 'tin'], [22, -0.8, 'plate']],
    [[10, 1, 'can'], [14, -1.1, 'can'], [20, 0.6, 'plate']],
    [[10, -0.6, 'tin'], [18, 1, 'can'], [26, -1, 'plate']],
  ];
  // Where a map says it wants its stands (world.STANDS_NEAR), the spots within 40 m of one come first, and may be nearer to a course.
  const wanted = ([, p, i]) => world.STANDS_NEAR.some(w => Math.hypot(w[0] - p.pts[i], w[1] - p.pts[i + 1]) < 40);
  const shoot = world.STANDS_NEAR.length ? [...beside.filter(wanted), ...beside.filter(b => !wanted(b))] : beside;
  const near = ([x, z]) => used.every(u => Math.hypot(u[0] - x, u[1] - z) > 35) && spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 90);
  for (const b of shoot) {
    const [, p, i] = b, ok = wanted(b) ? near : apart;
    if (WILD_RANGES.length >= many(5)) break;
    const layout = STANDS[WILD_RANGES.length % STANDS.length];
    for (const s of [1, -1]) {
      const { at: mat, ox, oz } = side(p, i, s, 3);
      const cans2 = layout.map(([out, across]) => [mat[0] + ox * out + oz * across, mat[1] + oz * out - ox * across]);
      if ([mat, ...cans2].some(t => world.stageOf(...t))) continue;   // not in a cutscene's view
      if (!clear(...mat) || !ok(mat) || (ok === apart && woods(...mat) < 3)) continue;
      if (cans2.some(t => !clear(...t) || !flyable(mat, t) || !sight(mat, t) || Math.abs(height(...t) - height(...mat)) > 3)) continue;
      const kind = layout.map(l => l[2]), post = cans2.map(t => height(...t) + POST);
      // ...and a stone really gets there: a trunk beside the line, clear of `sight`, can still be in the way of the stone's arc
      const eye = [mat[0], height(...mat) + 1.55, mat[1]];
      if (cans2.some((t, n) => {
        const c = [t[0], post[n] + TARGETS[kind[n]].up, t[1]], yaw = Math.atan2(c[0] - eye[0], c[2] - eye[2]);
        for (let pitch = -0.25; pitch <= 0.25; pitch += 0.0025) {
          const st = launch('stone', ...eye, yaw, pitch, 1);
          let a = [st.x, st.y, st.z];
          while (!step(st, 1 / 240, world)) { if (passBy(a, [st.x, st.y, st.z], c) < TARGETS[kind[n]].hit) return false; a = [st.x, st.y, st.z]; }
        }
        return true;
      })) continue;
      WILD_RANGES.push({ name: nameOf('Shooting stand', p, mat), mat, facing: Math.atan2(ox, oz), trail: p.name || 'the trail', kind, post,
        cans: cans2.map((t, n) => [t[0], post[n] + TARGETS[kind[n]].up, t[1]]), dist: layout.map(l => l[0]), stones: layout.length + 1, key: `range${WILD_RANGES.length}`, prize: prize(), wild: true });
      spots.push(mat, ...cans2);
      break;
    }
  }
})();

// ---- The train (Finn, 2026-12-19: "the one bike across all 4 maps idea. The train station in each town is a great
// call"): a stop near town on every map, where the train takes you, the bike and everything you carry to another map.
// A map can name its own (Ridge and Gap's old depot on the rail trail). Otherwise it goes on the nearest clear, level
// ground to the start, within a few metres of a path, that has room for a platform and a short length of track, away from the other places to play.
// x, z is where you stand to take the train; facing points from there across the platform to the track. ----
// The track's length, the platform's, and how near you must be to board.
export const TRACK = 40, PLATFORM = 20, BOARD = 5;
const STATION_NAMES = { fells: 'Sheepfold Halt', paradise: 'Paradise Valley Depot', bridges: 'Hartwell Station', driftless: 'Norskedal Depot', fellsisland: 'Fells Harbour Station', highland: 'Kilbrae Pier', redwood: 'Tanbark Landing', strade: 'Stazione di Castelbianco', wheelhouse: 'Wrenchberg Central' };
// arrive is where the train sets you down: [x, z, heading], a few steps off the platform toward the start of the map,
// facing that way, or at a depot (the town is behind it), a step out toward the line.
const arriving = st => {
  if (st.depot) return { ...st, arrive: [st.x + Math.sin(st.facing) * 2.5, st.z + Math.cos(st.facing) * 2.5, st.facing] };
  const h = Math.atan2(SPAWN.x - st.x, SPAWN.z - st.z), off = Math.min(0, -1.5 - Math.cos(h - st.facing) * 3);   // kept off the platform
  return { ...st, arrive: [st.x + Math.sin(h) * 3 + Math.sin(st.facing) * off, st.z + Math.cos(h) * 3 + Math.cos(st.facing) * off, h] };
};
export const STATION = (() => {
  if (world.STATION_SPOT) return arriving(world.STATION_SPOT);
  const others = [...COURSES.filter(c => !c.wild).flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...(RANGE ? [RANGE.mat, RANGE.turn, ...RANGE.cans.map(c => [c[0], c[2]])] : []),
    ...(KENDAMA ? [[KENDAMA.x, KENDAMA.z]] : []), ...TABLES.map(t => [t.x, t.z]), ...LOST.map(l => [l.x, l.z])];
  if (MINIGOLF) for (let i = 0; i < MINIGOLF.holes.length; i++) others.push(MINIGOLF.toWorld(i, 0, 0), MINIGOLF.toWorld(i, 0, MINIGOLF.length));
  // The ground it takes, in its own frame: along the track (a) and out from where you stand toward it (b).
  const footprint = (x, z, f) => {
    const fx = Math.sin(f), fz = Math.cos(f), rx = fz, rz = -fx, pts = [];
    for (let a = -TRACK / 2; a <= TRACK / 2; a += 1.25) for (let b = -2; b <= 9; b += 1.1) pts.push([x + rx * a + fx * b, z + rz * a + fz * b]);
    return pts;
  };
  let best = null;
  const R = 420;
  const spots = [];
  for (let dx = -R; dx <= R; dx += 6) for (let dz = -R; dz <= R; dz += 6) if (Math.hypot(dx, dz) <= R && Math.hypot(dx, dz) > 20) spots.push([Math.hypot(dx, dz), SPAWN.x + dx, SPAWN.z + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  for (const [far, x, z] of spots) {
    if (best && far / 40 >= best.score) break;
    if (!clear(x, z) || others.some(([px, pz]) => Math.hypot(px - x, pz - z) < TRACK / 2 + 14) || world.nearestPath(x, z)[0] > 16) continue;
    for (let k = 0; k < 8; k++) {
      const f = k * Math.PI / 4, pts = footprint(x, z, f);
      if (!pts.every(p => clear(...p))) continue;
      const hs = pts.map(p => height(...p)), range = Math.max(...hs) - Math.min(...hs);
      if (range > 2.5) continue;
      const score = far / 40 + range * 2;
      if (!best || score < best.score) best = { score, x, z, facing: f };
    }
  }
  if (!best) return null;
  return arriving({ name: STATION_NAMES[MAP_ID] ?? `${MAPS[MAP_ID].name} Station`, x: best.x, z: best.z, facing: best.facing });
})();

// The bar (world.js findBar), searched for last of all, clear of every place to play here (each disc golf fairway, the range's
// lane, the mini golf, the station's platform, the dominoes tables, the cats), so none of them moved.
{
  const avoid = [];
  const line = ([ax, az], [bx, bz], r) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4); for (let i = 0; i <= n; i++) avoid.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, r]); };
  for (const c of COURSES) for (const h of c.holes) line(h.tee, h.basket, 10);
  if (RANGE) { line(RANGE.mat, RANGE.turn, 8); for (const c of RANGE.cans) line(RANGE.mat, [c[0], c[2]], 6); }
  if (KENDAMA) avoid.push([KENDAMA.x, KENDAMA.z, 6]);
  if (MINIGOLF) for (let i = 0; i < MINIGOLF.holes.length; i++) line(MINIGOLF.toWorld(i, 0, -2), MINIGOLF.toWorld(i, 0, MINIGOLF.length + 2), 4);
  if (STATION) { const f = STATION.facing, rx = Math.cos(f), rz = -Math.sin(f); line([STATION.x - rx * TRACK / 2, STATION.z - rz * TRACK / 2], [STATION.x + rx * TRACK / 2, STATION.z + rz * TRACK / 2], 12); }
  for (const t of TABLES) avoid.push([t.x, t.z, 5]);
  for (const c of CATS) avoid.push([c.x, c.z, 3]);
  for (const l of LOST) avoid.push([l.x, l.z, 4]);
  for (const w of WILD_RANGES) avoid.push([w.mat?.[0] ?? w.x, w.mat?.[1] ?? w.z, 30]);
  world.findBar(avoid);
}

// ---- The mini golf courses there are on this map: the map's own (golfcourses.js) on the plot found above, first; and on
// Four Winds one in each of its countries, laid by layGolf() once everything else has its place, so nothing moved.
// Each: { course, x, z, yaw, width, length, holes: [{ ox, y, low }], toWorld(i, u, v) }, as MINIGOLF is. ----
const PLOT_W = 33;                                         // metres across the plot that are known to be clear
function laySite(course, x, z, yaw, room = PLOT_W) {
  const H = course.holes, widths = H.map(h => h.max[0] - h.min[0]), sum = widths.reduce((a, b) => a + b);
  const gap = Math.min(1.6, (room - sum) / (H.length - 1)), W = sum + gap * (H.length - 1), L = Math.max(...H.map(h => h.max[1]));
  const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
  let o = -W / 2;
  const holes = H.map((h, i) => {
    const ox = o - h.min[0];
    o += widths[i] + gap;
    let top = -Infinity, low = Infinity, sunk = Math.max(0, -baseAt(h, ...h.cup));   // sunk: how far its felt goes below its own level, so that a bowl is no lower than the ground
    for (const c of h.cones ?? []) for (let k = 0; k < 24; k++) { const u = c.u + Math.sin(k) * c.r * k / 24, v = c.v + Math.cos(k) * c.r * k / 24; if (inside(h, u, v)) sunk = Math.max(sunk, -baseAt(h, u, v)); }
    for (let u = h.min[0]; u <= h.max[0] + 0.01; u += 0.5) for (let v = h.min[1]; v <= h.max[1] + 0.01; v += 0.5) {
      const y = height(x + rx * (ox + u) + fx * v, z + rz * (ox + u) + fz * v);
      top = Math.max(top, y); low = Math.min(low, y);
    }
    return { ox, y: top + 0.12 + sunk, low };
  });
  return { course, x, z, yaw, width: W, length: L, holes, toWorld: (i, u, v) => [x + rx * (holes[i].ox + u) + fx * v, z + rz * (holes[i].ox + u) + fz * v] };
}
export const GOLF_SITES = MINIGOLF ? [laySite(GOLF_COURSES[MAP_ID] ?? GOLF_COURSES.fells, MINIGOLF.x, MINIGOLF.z, MINIGOLF.yaw)] : [];

// Whether (x, z) is on any mini golf course, or within m metres of its edge: nothing grows there (meadow.js, flowers.js).
export const onGolf = (x, z, m = 0) => GOLF_SITES.some(g => {
  const s = Math.sin(g.yaw), k = Math.cos(g.yaw), a = (x - g.x) * k - (z - g.z) * s, b = (x - g.x) * s + (z - g.z) * k;
  return Math.abs(a) < g.width / 2 + m && b > -m && b < g.length + m;
});

// The countries' courses. Their spots (at: [x, z, yaw] in golfcourses.js) were searched for with `search` (tools/golfspots.mjs): the
// nearest level ground to `near` that is clear all over, 6 to 30 m from a path, and well away from everything in `keep`
// ([x, z, metres]). One whose ground is no longer clear after a rebuild of the map is looked for again.
const GOLF_GAP = 1.4;
export const golfWidth = c => c.holes.reduce((n, h) => n + h.max[0] - h.min[0], 0) + GOLF_GAP * (c.holes.length - 1);
export function layGolf(keep = [], search = false) {
  for (const c of Object.values(GOLF_COURSES)) {
    if (c.map !== MAP_ID || c.id === MAP_ID || c.late) continue;
    const W = golfWidth(c), L = Math.max(...c.holes.map(h => h.max[1]));
    const others = [...keep, ...GOLF_SITES.map(s => [s.x, s.z, 60])];
    const fits = (x, z, yaw) => {                          // the ground's rise and fall over the plot, or null if something is in the way
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), mx = x + fx * L / 2, mz = z + fz * L / 2;
      if (others.some(([px, pz, r]) => Math.hypot(px - mx, pz - mz) < r + W / 2 + 2)) return null;
      let top = -Infinity, low = Infinity;
      for (let a = -W / 2 - 1; a <= W / 2 + 1.01; a += (W + 2) / 12) for (let b = -2.5; b <= L + 1.01; b += (L + 3.5) / 9) {
        const px = x + rx * a + fx * b, pz = z + rz * a + fz * b;
        if (!clear(px, pz)) return null;
        const y = height(px, pz); top = Math.max(top, y); low = Math.min(low, y);
        const [d, path, i] = world.nearestPath(px, pz);
        if (path && d - world.halfAt(path, i) < 1.5) return null;       // a rock trail's surface is the bare rock's, so clear() can't tell
      }
      return top - low;
    };
    let at = !search && c.at && fits(...c.at) !== null ? c.at : null;
    if (!at) {
      let best = null;
      for (const [nx, nz] of c.near) for (let dx = -400; dx <= 400; dx += 8) for (let dz = -400; dz <= 400; dz += 8) {
        const x = nx + dx, z = nz + dz, far = Math.hypot(dx, dz);
        if (far > 400 || (best && far / 60 >= best.score) || !clear(x, z)) continue;
        const [road] = world.nearestPath(x, z);
        if (road < 6 || road > 30) continue;
        for (let k = 0; k < 8; k++) {
          const range = fits(x, z, k * Math.PI / 4);
          if (range === null || range > 2.4) continue;
          const score = far / 60 + range * 2;
          if (!best || score < best.score) best = { score, at: [x, z, k * Math.PI / 4] };
        }
      }
      at = best?.at;
    }
    if (!at) continue;
    GOLF_SITES.push(laySite(c, ...at, W));
  }
  noGrowth();
  return GOLF_SITES;
}
// The big courses, laid last of everything there is (main.js) at the spots tools/latespots.mjs found, so nothing older moved for them.
export function layGolfLate() {
  for (const c of Object.values(GOLF_COURSES)) if (c.late && c.map === MAP_ID && c.at && !GOLF_SITES.some(s => s.course === c)) GOLF_SITES.push(laySite(c, ...c.at, golfWidth(c)));
  noGrowth();
}
// No fern or bush grows up through the felt.
function noGrowth() {
  for (const { x: gx, z: gz, yaw, width, length } of GOLF_SITES) {
    const s = Math.sin(yaw), k = Math.cos(yaw);
    const off = ([x, z]) => { const a = (x - gx) * k - (z - gz) * s, b = (x - gx) * s + (z - gz) * k; return Math.abs(a) > width / 2 + 0.6 || b < -1.5 || b > length + 0.6; };
    for (const list of [world.PLANTS, world.BUSHES]) { let n = 0; for (const p of list) if (off(p)) list[n++] = p; list.length = n; }
  }
}
