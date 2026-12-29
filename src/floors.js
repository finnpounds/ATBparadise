// What people and bikes stand on that is built over the ground: porches, station platforms, docks, helipads, lift decks, tee pads (Finn, 2026-12-23:
// "For anything with like a platform that people or bikes stand on ... they sit in the platform. So just make like that be fixed always"). They
// used to be drawn only, and everyone stood on the ground inside them. `layFloors()` (main.js and check.mjs, once everything is placed and
// before it is drawn, no dice) lists them all in world.FLOORS, and from then on `world.height` is the top of the boards there, for wheels, feet, parked
// bikes, other riders and animals alike. So nothing that stands somewhere has to know what it stands on.
//
// Something new to stand on, more than 3 cm over the ground, needs its line here, with the size and top it is drawn at. What draws it has to
// ask `height(x, z, false)`, the ground without floors, or it will be stood on top of itself. tools/sunk.mjs looks over all a map draws and
// says what has none. No rendering.
import { ARCHES } from './plateaus.js';
import * as world from './world.js';
import { STATION, PLATFORM, COURSES, RANGE, WILD_RANGES } from './venues.js';
import { WOODS } from './hangouts.js';
import { MOTELS } from './motels.js';
import { CLUB } from './clubs.js';
import { PEOPLE } from './people.js';
import { OWN_SIZES, PIECE_SIZES } from './ownSizes.js';
import { COZY } from './cozyPlots.js';
import { PLOTS, plotAt } from './homePlots.js';
import { layBoards } from './boardwalks.js';
import { viaductFloors, deadFloors, WALL } from './viaduct.js';

const under = (x, z) => world.height(x, z, false);
// `v` along the way `a` faces and `u` to its right, from (x, z).
const off = (x, z, a, u, v) => [x + Math.sin(a) * v + Math.cos(a) * u, z + Math.cos(a) * v - Math.sin(a) * u];

// The ones that are part of a building, a landmark or a town's front, in its own metres: [u, v, across, along, top].
// A porch (main.js), as long as its wall less 1.2 m, and its step.
const PORCH = len => [[0, 1.1, len, 2.2, 0.28], [0, 2.45, 1.6, 0.5, 0.14]];
// The kinds of town front with steps or a stoop (cityMesh.js KINDS), v out from the wall.
const FRONTS = {
  flats: (W, n) => { const pw = W * 0.5, u = (n % 2 ? 1 : -1) * (W / 2 - pw / 2 - 0.1); return [[u, 1, pw, 2, 0.44], [u, 2.35, 1.5, 0.6, 0.18]]; },
  hall: () => [[0, 2.3, 14.6, 3.4, 0.2], [0, 1.95, 14.1, 3.3, 0.38], [0, 1.6, 13.6, 3.2, 0.56]],
  church: () => [[0, 0.8, 3.4, 1.6, 0.24]],
  shingle: () => [[0, 0.55, 2.2, 1.1, 0.2]],               // countryMesh.js: a stone step (a machiya's plinth is narrower than you are: nobody can stand on it)
};
// Landmarks with a floor (sightMesh.js, islandSights.js); a round one gives its radius for its size across.
const SIGHTS = {
  bandstand: [[0, 0, 2.3, 0, 0.66], [0, 2.4, 1.1, 0.4, 0.485], [0, 2.75, 1.1, 0.4, 0.245]],
  tramshed: [[0, -0.4, 5.2, 3.4, 0.11]],
  boules: [[0, 0, 3, 5, 0.05]],
  kegs: [[0, -0.2, 4.2, 2, 0.325]],
};

const STONE = new Set(['viaduct', 'arch', 'station', 'halt', 'helipad', 'motel', 'tee', 'flats', 'hall', 'church', 'shingle', 'tramshed', 'boules']);   // the ones a foot doesn't sound like boards on

export function layFloors() {
  if (world.FLOORS.length) return world.FLOORS;
  const out = [];
  const add = (k, x, z, a, across, along, y, more) => out.push({ k, x, z, s: Math.sin(a), c: Math.cos(a), hw: across / 2, hd: along / 2, y, fall: 0, stone: STONE.has(k), ...more });
  const highest = list => Math.max(...list.map(p => under(...p)));

  world.BUILDINGS.forEach((b, n) => {
    const kind = FRONTS[b.front?.kind];
    if (!b.porch && !kind) return;
    const [alongX, s] = world.facing(b), W = alongX ? b.w : b.d, wall = (alongX ? b.d : b.w) / 2, y = under(b.x, b.z);
    for (const [u, v, across, along, up] of [...(b.porch ? PORCH(W - 1.2) : []), ...(kind ? kind(W, n) : [])]) {
      add(b.porch ? 'porch' : b.front.kind, b.x + (alongX ? u : s * (wall + v)), b.z + (alongX ? s * (wall + v) : u), 0, alongX ? across : along, alongX ? along : across, y + up);
    }
  });

  // Buildings and pieces of our own (ownBuildings.js draws them): their floors, and from here on only their walls stop anyone.
  const ours = (k, b, x, z, a, S, y = under(x, z)) => {
    const s = Math.sin(a), c = Math.cos(a);
    for (const f of S.floors ?? []) add(k, x + f.x * c + f.z * s, z - f.x * s + f.z * c, a, f.w, f.d, y + f.y, { stone: k !== 'lakeDock' });
    if (S.solids || !b) world.ownSolids(b, x, z, a, S.solids ?? []);
  };
  for (const b of world.BUILDINGS) if (OWN_SIZES[b.own]) ours(b.own, b, b.x, b.z, Math.atan2(...b.face), OWN_SIZES[b.own]);
  for (const [k, x, z, a = 0, o = {}] of world.PIECES) {
    if (PIECE_SIZES[k]) ours(k, null, x, z, a, PIECE_SIZES[k]);
    if (PLOTS[k]) ours(k, true, x, z, a, { floors: plotAt(world, k, x, z, a, o).size.floors });              // the country's own small things: homePlots.js
    for (const [sx, sz, w, d, yaw] of o.solids ?? []) world.ownSolids(null, sx, sz, yaw, [{ x: 0, z: 0, w, d, low: k === 'fence' ? 1.15 : undefined }]);
    if (!o.points) continue;
    if (k === 'poles' || k === 'lampposts') world.ownSolids(null, 0, 0, 0, o.points.map(([x, z]) => ({ x, z, w: 0.3, d: 0.3 })));
    else for (let i = 1; i < o.points.length; i++) {      // a wall or a rail, a box from post to post
      const [ax, az] = o.points[i - 1], [bx, bz] = o.points[i];
      world.ownSolids(null, (ax + bx) / 2, (az + bz) / 2, Math.atan2(bx - ax, bz - az), [{ x: 0, z: 0, w: k === 'stoneWall' ? 0.5 : 0.15, d: Math.hypot(bx - ax, bz - az), low: k === 'stoneWall' ? 0.95 : 1.15 }]);
    }
  }

  for (const f of viaductFloors()) add('viaduct', f.x, f.z, f.a, f.across, f.along, f.y, { fall: f.fall, over: true, rim: WALL });   // a railway's deck, high over everything (viaduct.js)
  for (const f of deadFloors()) add('deadPlatform', f.x, f.z, f.a, f.across, f.along, f.y, { fall: f.fall, over: true });
  for (const f of COZY.floors) add('cozy', f.x, f.z, f.a, f.w, f.d, f.y);        // the sauna's deck, steps and dock (cozyPlots.js)

  // The town's station, in 2 m lengths, and the Loop Line's halts.
  if (STATION && !STATION.depot) {
    const f = STATION.facing, at = (u, v) => off(STATION.x, STATION.z, f, u, v);
    for (let u = -PLATFORM / 2 + 1; u < PLATFORM / 2; u += 2) add('station', ...at(u, 2.75), f, 2, 3.5, highest([at(u - 1, 1), at(u + 1, 1), at(u - 1, 4.5), at(u + 1, 4.5)]) + 0.25);
  }
  for (const h of world.LOOP) {
    if (h.shelter) { const [x, z, a] = h.shelter; add('halt', x, z, a, 8.6, 3.6, under(x, z) + 0.1); }
    else if (!h.end) { const at = (u, v) => off(h.x, h.z, h.face, u, -v); add('halt', ...at(0, 2.6), h.face, 9, 2.4, highest([at(-4, 2), at(4, 2), at(-4, 6.5), at(4, 6.5)]) + 0.2); }
  }

  // Docks: a ferry's at each end, and a far station's stage and its head.
  const boards = (x, z, dir, across, parts) => { for (const [v0, v1, y0, y1] of parts) add('dock', ...off(x, z, dir, 0, (v0 + v1) / 2), dir, across, v1 - v0, (y0 + y1) / 2 + 0.09, { fall: (y0 - y1) / (v1 - v0) }); };
  for (const f of world.FERRIES) for (const [[x, z], [tx, tz]] of [[f.a, f.b], [f.b, f.a]]) { const { a, parts } = ferryDock(x, z, tx, tz); boards(x, z, a, 2.6, parts); }
  for (const h of world.FAR) {
    if (h.kind === 'dock') { const { dir, end, y, parts } = farDock(h); boards(h.x, h.z, dir, 3.2, parts); boards(h.x, h.z, dir, 10, [[end, end + 5, y, y]]); continue; }
    const back = h.face + Math.PI, at = (u, v) => off(h.x, h.z, back, u, v);
    add('helipad', ...at(0, 8), back, 11, 11, highest([at(0, 8), at(5, 8), at(-5, 8), at(0, 13), at(0, 3)]) + 0.05);
  }

  // The helipad, and the ramps the hang gliders run off.
  const P = heliPad();
  if (P) add('helipad', P.x, P.z, 0, 0, 0, P.y, { r: 6 });
  for (const l of world.GLIDERS) {
    const y = under(l.x, l.z), tilt = Math.atan2(y - under(...off(l.x, l.z, l.out, 0, 6)) + 0.3, 6), c = Math.cos(tilt), t = Math.sin(tilt);
    add('ramp', ...off(l.x, l.z, l.out, 0, 2 + 3.02 * c), l.out, 3, 5.97 * c, y + 0.35 + 0.03 / c - 3.02 * t, { fall: t / c });
  }

  for (const q of ARCHES) add('arch', q.x, q.z, q.a, 22, q.l, q.y + q.h, { over: true });   // the rock left standing over the road on High Flange's sea plateau (plateaus.js)

  // A lift's stations.
  for (const l of world.LIFTS) {
    const size = { chair: [10, 7, 0.04], gondola: [14, 9, 0.02], tbar: [9, 7, 0.045] }[world.liftKind(l)];
    if (size) for (const s of l.stops ?? []) add('lift', s.x, s.z, Math.atan2(l.ux, l.uz), size[0], size[1], s.y + size[2]);
  }

  // Motels: the lot, and the walk along the doors. The clubs' porches and shooting mats.
  for (const m of MOTELS) {
    const a = Math.atan2(m.face[0], m.face[1]), y = under(m.box.x, m.box.z), at = v => off(m.box.x, m.box.z, a, 0, m.d / 2 + v);
    add('motel', ...at(m.lot / 2), a, m.w, m.lot, y + 0.06);
    if (m.kind !== 'inn') add('motel', ...at(0.75), a, m.w, 1.5, y + 0.12);
  }
  for (const S of [CLUB.disc, CLUB.shop]) if (S) { const a = Math.atan2(S.face[0], S.face[1]); add('club', ...off(S.door[0], S.door[1], a, 0, 0.95), a, 8.2, 1.9, under(S.box.x, S.box.z) + 0.1); }
  for (const [x, z] of CLUB.skeet?.stations ?? []) add('tee', x, z, Math.atan2(CLUB.skeet.x - x, CLUB.skeet.z - z), 1, 1, under(x, z) + 0.06);
  for (const R of [CLUB.long, CLUB.near]) if (R) add('mat', ...R.mat, R.facing, 2.6, 2.4, under(...R.mat) + 0.06);

  // The games: a disc golf tee's pad, the shooting stands' mats.
  for (const course of COURSES) for (const { tee, basket } of course.holes) add('tee', ...tee, Math.atan2(basket[0] - tee[0], basket[1] - tee[1]), 1.3, 2.6, under(...tee) + 0.08);
  for (const r of [RANGE, ...WILD_RANGES]) if (r) add('mat', ...r.mat, r.facing, 1.6, 2.2, under(...r.mat) + 0.055);

  // The beds of boughs in the lean-tos, and the landmarks.
  for (const w of WOODS) if (w.kind === 'leanto') {
    const back = w.facing + Math.PI;
    add('leanto', ...off(w.x, w.z, back, 0, 3), back, 3.2, 1.8, under(...off(w.x, w.z, back, 0, 2.8)) + 0.245);
  }
  for (const s of world.SIGHTS) for (const [u, v, across, along, up] of SIGHTS[s.k] ?? []) {
    const big = s.size || 1;
    add(s.k, ...off(s.x, s.z, s.a, u * big, v * big), s.a, across * big, along * big, under(s.x, s.z) + up * big, along ? {} : { r: across * big });
  }
  for (const f of layBoards().floors) add('boards', f.x, f.z, f.a, f.across, f.along, f.y, { fall: f.fall });     // the little bridges over bogs and lakes (boardwalks.js)
  world.setFloors(out);
  for (const p of PEOPLE) p.y = world.height(p.x, p.z);   // who was stood on the ground before there was a floor
  return world.FLOORS;
}

// How far a place is from the edge of the nearest path's tread (less than nothing on it), for places within r of (x0, z0).
function offPaths(x0, z0, r) {
  const near = [];
  for (const p of world.PATHS) for (let i = 0; i + 3 < p.pts.length; i += 2) {
    const ax = p.pts[i], az = p.pts[i + 1], dx = p.pts[i + 2] - ax, dz = p.pts[i + 3] - az;
    if (Math.abs(ax - x0) < r + 10 + Math.abs(dx) && Math.abs(az - z0) < r + 10 + Math.abs(dz)) near.push([ax, az, dx, dz, world.halfAt(p, i)]);
  }
  return (x, z) => Math.min(...near.map(([ax, az, dx, dz, half]) => {
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) - half;
  }));
}

// Where a dock goes and how high, for here and for main.js, which draws them. Its boards are `parts`, [from, to, y there, y there] out from (x, z)
// (the middle of a plank 18 cm thick): they start clear of any path that passes, with a gangway up where the land there lies lower.
const GANG = 7;
function boardsOut(x, z, a, first, end, y) {
  const clear = offPaths(x, z, first + 20);
  let from = first;
  for (let v = first, on = false; v < Math.min(first + 20, end - GANG); v += 0.5) {
    const [px, pz] = off(x, z, a, 0, v);
    if (y - under(px, pz) > 1.6) break;                    // over the bank already
    if (clear(px, pz) < 0.6) on = true; else if (on || v === first) { from = v; on = false; }
  }
  const land = under(...off(x, z, a, 0, from));
  return y - land > 0.3 ? [[from, from + GANG, land + 0.06, y], [from + GANG, end, y, y]] : [[from, end, y, y]];
}
export function ferryDock(x, z, tx, tz) {
  const l = Math.hypot(tx - x, tz - z), a = Math.atan2((tx - x) / l, (tz - z) / l), sea = world.waterAt((x + tx) / 2, (z + tz) / 2);
  const land = under(x, z), y = Math.max((sea < 0 ? land : world.WATERS[sea].y) + 0.9, land + 0.15);
  return { a, y, parts: boardsOut(x, z, a, 0, 16, y) };
}
// A far station's: the nearest way to water, how far out the stage goes, and its boards' middle.
export function farDock(h) {
  let dir = 0, run = Infinity;
  for (let a = 0; a < 32; a++) {
    const t = a * Math.PI / 16;
    let d = 0;
    while (d < 60 && world.waterAt(h.x + Math.sin(t) * d, h.z + Math.cos(t) * d) < 0) d += 1;
    if (d < run) { run = d; dir = t; }
  }
  const end = run + 12, y = under(h.x, h.z) + 0.15;
  return { dir, end, y, parts: boardsOut(h.x, h.z, dir, 6, end, y) };
}

// The helipad: a disc 6 m round, 8 m behind where you stand, turned up to a quarter of the way round to where the land under it is levellest and no path
// runs. Its top (y) just clears the land under it.
let pad;
export function heliPad() {
  const P = world.HELIPAD;
  if (!P || pad) return pad ?? null;
  const clear = offPaths(P.x, P.z, 14);
  let least = Infinity;
  for (const turn of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
    const back = P.face + Math.PI + turn * Math.PI / 8, [x, z] = off(P.x, P.z, back, 0, 8), ys = [under(x, z)];
    for (let i = 0; i < 16; i++) for (const r of [3, 6]) ys.push(under(...off(x, z, i * Math.PI / 8, 0, r)));
    const top = Math.max(...ys), cost = top - Math.min(...ys) + Math.abs(turn) * 0.05 + (clear(x, z) < 6.6 ? 9 : 0) + (world.blocked(x, z, 0, undefined, 5) ? 5 : 0);
    if (cost < least) { least = cost; pad = { x, z, back, y: top + 0.05 }; }
  }
  return pad;
}
