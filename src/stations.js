// Each island's station, and where its rails go (Finn, 2026-12-28: "make the train stations beautiful too, with rails that go and disappear out over the water, or go into a tunnel, or something. make
// them wonderful. styles that match towns"). No drawing here: stationMesh.js draws it. The platform, the place you stand, the sign, the straight track and the coach are where they always were (venues.js
// STATION): what is new goes round them, and the track, which stopped at a buffer 65 ft out, goes on: over the sea on piles or arches till it is lost in the haze, or into a hill.
//
// The frame, as in main.js: `a` along the platform (-10 to 10), `b` from where you stand toward the train; the platform is b 1 to 4.5, the middle of the track b 6.4.
// LINES[map]: { exit: which end the rails leave by, 1 or -1; way: [[x, z], ...] the corners it is bent round; end: 'sea' or 'tun'; works: what it stands on; deck: metres over the water;
//   halt: how far out there is another platform, for nobody (stationLife.js);
//   seat: how far out along it you can walk or ride, to a stage with a bench }.
// RAILS, once laid: { pts: [{ s, x, z, y, g, c, ux, uz }], len, open (where the open air ends), portal, seat, works }. y is the ground the sleepers lie on; c how far that is over the land.
import { MAP_ID } from './maps.js';
import { profile, STEP } from './profile.js';

export const TRACK_B = 6.4, HALF_WIDE = 1.75;
export const LINES = {
  tutorial: { exit: -1, way: [[-278.4, 158], [-330, 118], [-440, 70], [-760, -260], [-1300, -1300]], end: 'sea', works: 'timber', deck: 3.4, seat: 192 },
  paradise: { exit: -1, way: [[11.4, 240], [60, 305], [170, 330], [300, 372], [430, 395], [570, 400], [700, 470], [840, 540], [1000, 600]], end: 'tun', works: 'timber', deck: 4.4, halt: 227 },
  bridges: { exit: 1, way: [[-28.4, 70], [-60, 120], [-120, 150], [-200, 170], [-270, 230]], end: 'tun', works: 'timber' },     // over the river and into the hill south of South Road, short of the sound
  driftless: { exit: 1, way: [[90, 192.6], [30, 197], [-30, 197], [-110, 190], [-200, 180]], end: 'tun', works: 'stone' },
  fellsisland: { exit: 1, way: [[-575, 111.6], [-680, 100], [-900, 130], [-1700, 420]], end: 'sea', works: 'iron', deck: 4.6, seat: 170 },
  volcano: { exit: 1, way: [[-167.6, 600], [-150, 500], [-100, 380], [-60, 250]], end: 'tun', works: 'stone' },
  strade: { exit: 1, way: [[-34, -201], [50, -185], [230, -250], [400, -340], [520, -400]], end: 'tun', works: 'stone' },
  fattire: { exit: 1, way: [[-190, 366.6], [-222, 388], [-236, 450], [-245, 580], [-265, 780], [-460, 1150], [-1000, 1700]], end: 'sea', works: 'concrete', deck: 4 },
  wheelhouse: { exit: -1, way: [[-300, 145], [-281, 180], [-279, 216], [-258, 266], [-254, 330], [-250, 430], [-230, 560]], end: 'tun', works: 'iron' },
  harvard: { exit: 1, way: [[455, 192], [540, 236], [640, 246], [820, 268], [1000, 290], [1500, 360], [2500, 520]], end: 'sea', works: 'iron', deck: 4 },
  ridgegap: { exit: 1, way: [[-8, -240], [-30, -330]], end: 'tun', works: 'stone' },
  dropout: { exit: -1, way: [[207.6, 120], [215, 40]], end: 'tun', works: 'concrete' },
  redwood: { exit: -1, way: [[384, 40], [392, 10], [389, -40], [430, -75], [520, -90]], end: 'tun', works: 'timber' },   // over Main Street once, square on, and into the hill south of it: straight on, its mouth lay across Bald Hills Road and Prairie Creek Trail
  highland: { exit: 1, way: [[-545, 175.6], [-600, 118], [-760, 92], [-1200, 60], [-2300, 260]], end: 'sea', works: 'stone', deck: 7, seat: 190 },
};
// The station house: the ground it stands on in the platform's frame, and how high. Only its walls stop anyone; the platform goes on beside it.
export const HOUSES = {
  paradise: { a0: 11, a1: 18.6, b0: -3.8, b1: 1.2, h: 6 },
  bridges: { a0: -20.6, a1: -11.6, b0: -4, b1: 1.2, h: 6 },
  driftless: { a0: 11.5, a1: 20, b0: -4.4, b1: 1.2, h: 9 },
  fellsisland: { a0: 11.2, a1: 18.8, b0: -3.6, b1: 1.2, h: 6 },
  volcano: { a0: 11.4, a1: 18.4, b0: -3.8, b1: 1.2, h: 6 },
  strade: { a0: 11.4, a1: 18.6, b0: -2.6, b1: 1.2, h: 9 },
  fattire: { a0: 11, a1: 16.8, b0: -2.4, b1: 1.2, h: 6 },
  wheelhouse: { a0: 11.6, a1: 23, b0: -4.6, b1: 1.2, h: 9 },
  harvard: { a0: 11.4, a1: 19.4, b0: -3.4, b1: 1.2, h: 6 },
  dropout: { a0: 11.4, a1: 17.4, b0: -3.4, b1: 1.2, h: 6 },
  tutorial: { a0: 11.5, a1: 20.5, b0: -4.4, b1: 1.2, h: 6 },
  redwood: { a0: 10.6, a1: 15.8, b0: -3.6, b1: 1.2, h: 9 },
  highland: { a0: 11.5, a1: 22, b0: -4.6, b1: 1.2, h: 6 },
};
// Where the station had no rails and no platform of its own (venues.js `depot`), they are here: from the station's own spot, `a` along and `b` out, and turned; and how long the platform is.
//   start: how far along the bend begins; back: where the buffer is; coach: [its middle, its length].
const BAYS_AT = {
  ridgegap: { a: 7.2, b: -7.5, turn: Math.PI / 2, a0: -6, a1: 6, start: 5, back: 6.4, coach: [-0.6, 10] },     // Gap Mills: beside the depot, its nose at the Rail Trail and the tunnel behind it
  dropout: { a: 13.5, b: 0, turn: 0 },                                            // the road runs up to the station and stops: the platform is beside it, and the rails cross its end
};
export const bayOf = id => ({ a0: -10, a1: 10, start: 20, back: 20, coach: [-4, 13], ...BAYS_AT[id] });
export const BAY = bayOf(MAP_ID);
export const ownPlatform = !!BAYS_AT[MAP_ID];
// The station as it is drawn: where its platform is measured from.
export const placeOf = S => { if (!ownPlatform) return S; const [x, z] = frameOf(S)(BAY.a, BAY.b); return { ...S, x, z, facing: S.facing + BAY.turn }; };
export let RAILS = null;

const lerp = (a, b, t) => a + (b - a) * t;
// Where the middle of the rails is, s metres out from the end of the straight track: [x, z, y, ux, uz].
export function onRails(s, R = RAILS) {
  const q = Math.max(0, Math.min(R.len - 1e-6, s)) / R.step, k = Math.floor(q), f = q - k, a = R.pts[k], b = R.pts[k + 1];
  return [lerp(a.x, b.x, f), lerp(a.z, b.z, f), lerp(a.y, b.y, f), lerp(a.ux, b.ux, f), lerp(a.uz, b.uz, f)];
}
// The nearest place on them to (x, z): { s, v } with v to the right going out, or null further off than `reach`.
export function byRails(x, z, reach = 12, R = RAILS) {
  let best = null, d = reach;
  for (const p of R?.pts ?? []) { const q = Math.hypot(x - p.x, z - p.z); if (q < d + R.step) { const u = (x - p.x) * p.ux + (z - p.z) * p.uz, v = (z - p.z) * p.ux - (x - p.x) * p.uz; if (Math.abs(u) <= R.step && Math.abs(v) < d) { d = Math.abs(v); best = { s: p.s + u, v }; } } }
  return best;
}

export const frameOf = S => { const fx = Math.sin(S.facing), fz = Math.cos(S.facing); return (a, b) => [S.x + fz * a + fx * b, S.z - fx * a + fz * b]; };

// Draws the way: the corners rounded off (each cut a quarter in from its ends, five times over), then a point every STEP metres.
function curve(corners) {
  let P = corners;
  for (let n = 0; n < 5; n++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i]; if (i > 1) Q.push([lerp(a, c, 0.25), lerp(b, d, 0.25)]); if (i < P.length - 1) Q.push([lerp(a, c, 0.75), lerp(b, d, 0.75)]); } Q.push(P.at(-1)); P = Q; }
  const len = P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), n = Math.round(len / STEP), step = len / n, out = [];
  let i = 0, done = 0;
  for (let k = 0; k <= n; k++) {
    const s = Math.min(len - 1e-6, k * step);
    let l; while (done + (l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])) < s) { done += l; i++; }
    const f = (s - done) / l; out.push({ s: k * step, x: lerp(P[i][0], P[i + 1][0], f), z: lerp(P[i][1], P[i + 1][1], f) });
  }
  out.forEach((p, k) => { const a = out[Math.max(0, k - 1)], b = out[Math.min(n, k + 1)], d = Math.hypot(b.x - a.x, b.z - a.z); p.ux = (b.x - a.x) / d; p.uz = (b.z - a.z) / d; });
  return { pts: out, len, step };
}

const LOW = 4.8, UNDER = 7.4;                 // m: room for a rider under the rails, and how deep a tunnel's floor is under what it goes beneath

// Called once, last of what is laid (main.js, check.mjs). No dice. told: the told stories have the station they were written at.
export function layStations(world, S0, told = false) {
  const L = LINES[MAP_ID];
  if (told || RAILS || !S0) return RAILS;
  const STATION = placeOf(S0);
  const at = frameOf(STATION), was = world.feetAt(null), bare = (x, z) => world.height(x, z, false);
  if (L) {
    const from = at(L.exit * BAY.start, TRACK_B), on = at(L.exit * (BAY.start + 14), TRACK_B), W = curve([from, on, ...L.way]), sea = L.end === 'sea';
    const inside = p => Math.max(Math.abs(p.x), Math.abs(p.z)) < world.HALF - 3;
    let level = null;                          // the sea's, carried on past the edge of the map
    for (const p of W.pts) {
      const w = inside(p) ? world.waterAt(p.x, p.z) : -1; if (w >= 0) level = world.WATERS[w].high ?? world.WATERS[w].y;
      p.wet = w >= 0 || !inside(p) && sea;
      const g = p.wet ? [level ?? 0] : [-1.5, 0, 1.5].map(v => bare(p.x - p.uz * v, p.z + p.ux * v));
      p.g = Math.max(...g); p.low = Math.min(...g);
      const [d, q] = inside(p) ? world.nearestPath(p.x, p.z) : [99, null]; p.path = !!q && d < q.half + 1.6; if (p.path) p.g = bare(p.x, p.z);
      p.shut = inside(p) && !p.wet && world.solidsBy(p.x, p.z, 1.3).some(o => o.top === Infinity) || world.BUILDINGS.some(b => Math.abs(b.x - p.x) < b.w / 2 + 3 && Math.abs(b.z - p.z) < b.d / 2 + 3);
    }
    const n = W.pts.length - 1, D = L.deck ?? 4, tun = !sea;
    const cost = (k, y) => {
      const p = W.pts[k], c = y - p.g;
      if (!k) return Math.abs(c) < 0.2 ? Math.abs(c) * 40 : Infinity;
      if (p.wet) return c < 2 ? Infinity : 1 + 0.1 * Math.abs(c - D);
      if (c <= -UNDER) return tun ? 1.2 : Infinity;
      if (tun && k > n - 4 || p.shut) return Infinity;
      if (p.path) return Math.abs(c) <= 0.2 ? 1 : c >= LOW ? 2.5 : Infinity;     // over a way at its own level, like any country crossing, or well over it
      if (c < -0.12) return tun ? 9 : Infinity;
      return c <= 0.3 ? 1 : c <= 1.2 ? 1.5 + c : 2.4 + 0.05 * c;
    };
    const g = W.pts.map(p => p.g), free = g.map(() => null), grade = L.grade ?? (tun ? 0.06 : 0.05);
    const best = profile(g, free, grade, cost);
    if (best) {
      W.pts.forEach((p, k) => { p.y = best.y[k]; p.c = p.y - p.g; p.fall = p.y - p.low; });
      const deep = tun ? W.pts.findIndex(p => p.c <= -UNDER + 0.1) : -1;
      let in_ = deep; while (in_ > 0 && W.pts[in_ - 1].c < -0.12) in_--;       // where it goes into the hill for good: back up from where it is deep (a crossing may lie a hand's breadth under its road)
      const mouth = in_ < 0 ? W.len : Math.max(1, W.pts[in_].s - 3);           // (it stands a little before the hill does, or the slope would come out of it)
      RAILS = { ...W, end: L.end, works: L.works, exit: L.exit, open: mouth, portal: in_ < 0 ? null : { s: mouth, deep: W.pts[deep].s }, seat: L.seat ?? null };
      build(world);
    }
  }
  // Nothing grows or lies on the straight track, nor where the house and a platform of our own stand.
  const H = HOUSES[MAP_ID], e = L?.exit ?? 1, ground = (a0, a1, b0, b1, m) => { world.clearTrees((X, Z) => { const [a, b] = toFrame(STATION, X, Z); return a > a0 - m && a < a1 + m && b > b0 - m && b < b1 + m; }); for (let b = b0 + 0.6; b < b1; b += 1.2) world.clearLanes([[...at(a0, b), ...at(a1, b), 1.2]]); };
  LANES.push([...at(-e * BAY.back, TRACK_B), ...at(e * BAY.start, TRACK_B), 2.2], ...(RAILS?.pts ?? []).slice(1).filter(p => p.s <= RAILS.open && p.fall < 1.3).map((p, i) => [RAILS.pts[i].x, RAILS.pts[i].z, p.x, p.z, 2.2]));
  world.clearLanes(LANES.slice(0, 1));
  for (const [ax, az, bx, bz] of LANES) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5); for (let i = 0; i < n; i++) world.MOWN.push([lerp(ax, bx, i / n), lerp(az, bz, i / n), 2.3]); }   // and the long grass keeps off them (meadow.js)
  if (H) {
    const [x, z] = at((H.a0 + H.a1) / 2, (H.b0 + H.b1) / 2), s = Math.sin(STATION.facing), c = Math.cos(STATION.facing), top = floorY(world, STATION, bare) + 0.25;
    ground(H.a0, H.a1, H.b0, 4.5, 3); world.MOWN.push([x, z, Math.hypot(H.a1 - H.a0, H.b1 - H.b0) / 2 + 0.6]);
    world.addSolid(x, z, s, c, (H.a1 - H.a0) / 2, (H.b1 - H.b0) / 2);
    const m = H.a0 > 0 ? (BAY.a1 + H.a1) / 2 : (BAY.a0 + H.a0) / 2;
    world.setFloors([{ k: 'station', x: at(m, 2.85)[0], z: at(m, 2.85)[1], s, c, hw: H.a0 > 0 ? (H.a1 - BAY.a1) / 2 : (BAY.a0 - H.a0) / 2, hd: 1.65, y: top, fall: 0, stone: true }]);
  }
  if (ownPlatform && RAILS) {
    ground(BAY.a0, BAY.a1, 0.6, 8.5, 1.5);
    const s = Math.sin(STATION.facing), c = Math.cos(STATION.facing), ys = levels(world, STATION, bare);
    world.setFloors(ys.map((y, i) => { const [x, z] = at(BAY.a0 + 1 + i * 2, 2.75); return { k: 'station', x, z, s, c, hw: 1, hd: 1.75, y: y + 0.25, fall: 0, stone: true }; }));
  }
  world.feetAt(was);
  return RAILS;
}
// On the rails, where they lie on the land: no flowers there (flowers.js).
const LANES = [];
export const onTrack = (x, z) => LANES.some(([ax, az, bx, bz, r]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < r; });
export const toFrame = (S, x, z) => { const fx = Math.sin(S.facing), fz = Math.cos(S.facing), dx = x - S.x, dz = z - S.z; return [dx * fz - dz * fx, dx * fx + dz * fz]; };
// The ground under each 2 m of the platform, at its highest (on a platform of our own the last of them runs on by the house).
export const levels = (world, S, bare = (x, z) => world.height(x, z, false)) => { const at = frameOf(S), n = (BAY.a1 - BAY.a0) / 2, H = HOUSES[MAP_ID]; return Array.from({ length: n }, (_, i) => { const a = BAY.a0 + 1 + i * 2, b = ownPlatform && H && i === n - 1 ? H.a1 : a + 1; return Math.max(...[[a - 1, 1], [b, 1], [a - 1, 4.5], [b, 4.5]].map(p => bare(...at(...p)))); }); };
// The level the house stands at: the platform's at that end.
export const floorY = (world, S, bare) => { const y = levels(world, S, bare); return (HOUSES[MAP_ID]?.a0 ?? 0) < 0 ? y[0] : y.at(-1); };

export const BAYS = { timber: 6, stone: 15, iron: 12, concrete: 18 };       // m between what holds it up
function build(world) {
  const R = RAILS, near = Math.min(R.open, R.len), bay = BAYS[R.works], floors = [];
  // Nothing grows on the open line or on the vault over the tunnel's mouth.
  const lanes = R.pts.filter((p, k) => k && p.s <= (R.portal ? R.portal.deep : near)).map(p => { const q = R.pts[Math.max(0, Math.round(p.s / R.step) - 1)]; return [q.x, q.z, p.x, p.z, p.s > near ? 4.5 : 3]; });
  world.clearTrees((x, z) => lanes.some(([a, b, c, d, r]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < r; }));
  world.clearLanes(lanes.map(q => [...q.slice(0, 4), q[4] - 0.8]));
  // What holds it up, where it is off the ground.
  R.piers = [];
  for (let s = bay / 2; s < near; s += bay) {
    const p = R.pts[Math.round(s / R.step)], [x, z, y, ux, uz] = onRails(s);
    if (p.fall < 1.3) continue;
    R.piers.push({ s, x, z, y, wet: p.wet, g: p.wet ? p.g - 4 : p.low });
    if (Math.max(Math.abs(x), Math.abs(z)) < world.HALF) world.addSolid(x, z, ux, uz, 1.7, R.works === 'stone' ? 0.9 : 0.35, Infinity, y - 0.4);
  }
  // Its deck, to ride out on: over the land's hollows, and over the water as far as the stage with the bench.
  // A halt of its own out along the line, on its right going out: { x, z, facing, y } as a station's, its platform a -4.2 to 4.2.
  const h = LINES[MAP_ID].halt;
  if (h) {
    const [x, z, , ux, uz] = onRails(h), facing = Math.atan2(uz, -ux), S = { x: x - uz * TRACK_B, z: z + ux * TRACK_B, facing }, at = frameOf(S), s = Math.sin(facing), c = Math.cos(facing);
    let y = -Infinity; for (let a = -4.2; a <= 4.2; a += 1.05) for (const b of [1.9, 3.2, 4.5]) y = Math.max(y, world.height(...at(a, b), false));
    const m = at(0, 3); world.clearTrees((X, Z) => Math.hypot(X - m[0], Z - m[1]) < 8); for (let b = 0.5; b < 6; b += 1.2) world.clearLanes([[...at(-5, b), ...at(5, b), 1.2]]); world.MOWN.push([m[0], m[1], 5.5]);
    R.halt = { ...S, y: y + 0.12, s: h }; floors.push({ k: 'station', x: at(0, 3.2)[0], z: at(0, 3.2)[1], s, c, hw: 4.2, hd: 1.3, y: R.halt.y, fall: 0, stone: true });
  }
  const wide = R.seat ? Math.min(R.seat + 4, near) : near;
  for (let k = 1; k < R.pts.length && R.pts[k - 1].s < wide; k++) {
    const a = R.pts[k - 1], b = R.pts[k]; if (a.fall < 0.25 && b.fall < 0.25) continue;
    const l = Math.hypot(b.x - a.x, b.z - a.z), by = R.seat && b.s > R.seat - 5 && a.s < R.seat + 5, high = Math.min(a.fall, b.fall) > 1.2;
    floors.push({ k: 'trestle', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, s: (b.x - a.x) / l, c: (b.z - a.z) / l, hw: HALF_WIDE, hd: l / 2 + 0.12, y: (a.y + b.y) / 2 + 0.1, fall: (a.y - b.y) / l, over: high, ...(high && !by && { rim: 0.5 }) });
  }
  if (R.seat) {
    const [x, z, y, ux, uz] = onRails(R.seat), off = v => [x - uz * v, z + ux * v];
    R.stage = { x: off(-HALF_WIDE - 1.4)[0], z: off(-HALF_WIDE - 1.4)[1], y, ux, uz };
    floors.push({ k: 'trestle', x: R.stage.x, z: R.stage.z, s: ux, c: uz, hw: 1.45, hd: 3, y: y + 0.1, fall: 0, over: true });
    const wall = (u, v, hw, hd) => world.addSolid(x + ux * u - uz * v, z + uz * u + ux * v, ux, uz, hw, hd, 1.1, y + 3, y);
    wall(4.2, 0, HALF_WIDE, 0.1);                // the gate across the line: past it only trains go
    wall(0, -HALF_WIDE - 2.85, 0.08, 3); for (const u of [-3, 3]) wall(u, -HALF_WIDE - 1.4, 1.45, 0.08);
    for (const u of [-4.2, 4.2]) wall(u * 0.86, -HALF_WIDE, 0.08, 0.6); wall(0, HALF_WIDE, 0.08, 5);
  }
  world.setFloors(floors);
  // The tunnel's mouth, and the stone vault back to where the hill covers it.
  if (R.portal) for (let s = R.portal.s + 1; s < R.portal.deep; s += 3.5) { const [x, z, y, ux, uz] = onRails(s); world.addSolid(x, z, ux, uz, 3.4, 1.9, Infinity, y + 6.4); }
}
