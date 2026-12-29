// Paintball (Finn, 2026-12-21: "another mini game where it's paintball and you can use all the various weapons you get in the game, but
// they just all switch to ... paint"; of the riders: "I don't think that the CPUs have to be that sophisticated, just enough to be fun").
// The course, the paint, the players and the riders who play it; no rendering (paintgame.js draws and runs it, check.mjs plays it).
//   COURSES         the three courses: the Yard, and two bigger ones (Finn, 2026-12-22: "slightly bigger maps"), Ghost Town and the Fort
//   PAINT           the Yard laid on this map: { x, z, a (its turn), c (its course), name, sign: { x, z } (where you walk up to it) }, or null
//   FIELDS          every field laid on this map, the Yard first
//   layField(keep)  lays the Yard, layBig(keep) the bigger ones, last of all (main.js, check.mjs): stored spots per map, no dice, so nothing placed moves
//   createMatch()   a match: free-for-all or two teams, stepped by frame(dt, you)
// A match is played in the field's own metres: x across (-hx to hx), z along (-hz to hz), y up from the middle of the field.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { SLINGS, RIFLES, SHOTGUNS } from './gear.js';

const LOW = 1.0, TALL = 1.95;
export const STAND_EYE = 1.6, DUCK_EYE = 0.9, BODY = 0.34;
// A course is cover (cover: { k, x, z, w (across), d, h }), the same turned half round, so neither end is better. A piece may have y, how far
// over the ground it starts (a beam over a door or a window: it stops paint, never you), and step: low enough to walk up onto.
const turned = list => [...list, ...list.map(c => ({ ...c, x: -c.x, z: -c.z, ...(c.at && { at: c.at.map(v => -v) }) }))];
// Four plywood walls round (x, z), open to the sky. Each side, going round, is a list of [what, metres]: w a wall, d a doorway, s a window.
const T = 0.24, UP = 2.35;
function house(x, z, w, d, sides) {
  const out = [];
  sides.forEach((list, k) => {
    const long = k % 2 ? d : w, off = (k % 2 ? w : d) / 2 - T / 2, all = list.reduce((n, [, m]) => n + m, 0), run = long - (k % 2 ? 2 * T : 0);
    let at = -run / 2;
    for (const [what, share] of list) {
      const m = share / all * run, mid = at + m / 2, [u, v] = [[mid, -off], [off, mid], [-mid, off], [-off, -mid]][k], size = k % 2 ? { w: T, d: m } : { w: m, d: T };
      const put = o => out.push({ x: x + u, z: z + v, ...size, ...o });
      if (what === 'w') put({ k: 'ply', h: UP });
      else { if (what === 's') put({ k: 'sill', h: 1.02 }); put({ k: 'beam', y: 2.1, h: UP - 2.1 }); }
      at += m;
    }
  });
  return out;
}
const HALF_COURSE = [
  { k: 'wall', x: 0, z: -16.3, w: 3.6, d: 0.35, h: TALL }, { k: 'bale', x: -7.2, z: -14.8, w: 2, d: 1, h: LOW }, { k: 'bale', x: 7.2, z: -14.8, w: 2, d: 1, h: LOW },
  { k: 'stack', x: -3.4, z: -11.6, w: 2, d: 1, h: TALL }, { k: 'crate', x: 3.8, z: -11.2, w: 1.7, d: 1.7, h: LOW }, { k: 'wall', x: 9.6, z: -10, w: 0.35, d: 3, h: TALL },
  { k: 'barrels', x: -9.3, z: -9.4, w: 2, d: 0.75, h: LOW }, { k: 'crate', x: 0.2, z: -7.2, w: 1.7, d: 1.7, h: LOW }, { k: 'bale', x: -5.4, z: -6, w: 2, d: 1, h: LOW },
  { k: 'stack', x: 6, z: -6.2, w: 2, d: 1, h: TALL }, { k: 'bale', x: -10.6, z: -3.8, w: 2, d: 1, h: LOW }, { k: 'barrels', x: 9.7, z: -3, w: 2, d: 0.75, h: LOW },
  { k: 'crate', x: -5.6, z: -1.4, w: 1.7, d: 1.7, h: LOW },
];
const bale = (x, z) => ({ k: 'bale', x, z, w: 2, d: 1, h: LOW }), stack = (x, z) => ({ k: 'stack', x, z, w: 2, d: 1, h: TALL }), crate = (x, z) => ({ k: 'crate', x, z, w: 1.7, d: 1.7, h: LOW });
const barrels = (x, z) => ({ k: 'barrels', x, z, w: 2, d: 0.75, h: LOW }), wagon = (x, z) => ({ k: 'wagon', x, z, w: 3.4, d: 1.5, h: 1.25 }), logs = (x, z) => ({ k: 'logs', x, z, w: 3, d: 1.1, h: LOW });
const spool = (x, z) => ({ k: 'spool', x, z, w: 1.5, d: 1.5, h: LOW }), wall = (x, z, w, d) => ({ k: 'wall', x, z, w, d, h: TALL });
// Ghost Town: a saloon in the middle of the street, two more houses a side to run through or shoot out of.
const SALOON = [['w', 1.6], ['s', 1.8], ['d', 1.5], ['s', 1.8], ['w', 1.6]], SIDE = [['w', 2], ['d', 1.4], ['w', 2]];
const TOWN = [...house(0, 0, 8.4, 6, [SALOON, SIDE, SALOON, SIDE]), ...turned([
  ...house(-10.6, -10.4, 6, 5.2, [[['w', 1.4], ['d', 1.4], ['w', 1], ['s', 1.6], ['w', 0.6]], [['w', 1.6], ['d', 1.4], ['w', 1.6]], [['w', 1], ['s', 1.6], ['w', 0.8], ['s', 1.6], ['w', 1]], [['w', 1.4], ['s', 1.6], ['w', 1.4]]]),
  ...house(10.4, -9.4, 5, 6.6, [[['w', 1.6], ['s', 1.6], ['w', 1.6]], [['w', 2.4], ['d', 1.4], ['w', 2.4]], [['w', 1.6], ['d', 1.4], ['w', 1.6]], [['w', 1], ['s', 1.6], ['w', 0.8], ['d', 1.4], ['w', 1]]]),
  wall(0, -21, 4, 0.35), bale(-8, -20.6), bale(8, -20.4), crate(-3.8, -16.6), crate(4.2, -16), wagon(0, -11.4), stack(-14, -17.6), barrels(13.6, -16.4), bale(-3.6, -6.6), barrels(4.4, -7.2),
  crate(15, -3.4), bale(-15, -4.4), wall(-7.6, -2.2, 0.35, 3), barrels(7.6, -2.6),
])];
// The Fort: a stockade with a gate in each side and a tower in the middle you can climb; sheds, log piles and wagons in the woods round it.
const GATE = [['w', 2.6], ['s', 1.8], ['w', 1], ['d', 2.2], ['w', 1], ['s', 1.8], ['w', 2.6]], GATE2 = [['w', 1.6], ['s', 1.8], ['w', 1], ['d', 2], ['w', 1], ['s', 1.8], ['w', 1.6]];
const HUT = [['w', 1.8], ['d', 1.4], ['w', 1.8]], HUT2 = [['w', 1], ['s', 1.6], ['w', 0.8], ['s', 1.6], ['w', 1]];
const tower = o => ({ at: [0, 0], ...o });              // all of it stands on the ground at the middle, so it is one level
const FORT = [
  ...house(0, 0, 14.6, 12.6, [GATE, GATE2, GATE, GATE2]),
  tower({ k: 'deck', x: 0, z: 0, w: 3.4, d: 3.4, h: 1.56, step: true }),
  ...turned([
    ...[0, 1, 2].map(i => tower({ k: 'step', x: 2.02 + i * 0.64, z: 0, w: 0.64, d: 1.3, h: 1.17 - i * 0.39, step: true })),
    tower({ k: 'rail', x: 0, z: -1.63, w: 3.4, d: 0.14, h: 2.5 }), tower({ k: 'rail', x: 1.63, z: -1.12, w: 0.14, d: 0.88, h: 2.5 }), tower({ k: 'rail', x: 1.63, z: 1.12, w: 0.14, d: 0.88, h: 2.5 }),
    bale(4.2, -3.9), crate(-4.4, -3.7),
    ...house(-13.4, -17.4, 5.6, 6, [HUT, HUT2, HUT, HUT2]),
    wall(0, -27.4, 5, 0.35), bale(-9.6, -26), bale(9.6, -26), logs(-4.6, -22), logs(5.6, -21.4), stack(0, -17.2), wagon(13.4, -19), spool(8, -15.6), barrels(-6.6, -13.6), bale(1.6, -10.6), logs(16.4, -12.4), crate(10.6, -9.4),
    wall(-10.8, -8.4, 0.35, 3.6), spool(-16.6, -9.6), stack(17.4, -4.6), barrels(11.4, -3), bale(-17, -2.6), crate(-11.2, -2.6),
  ]),
];
const at4 = (xs, z) => xs.flatMap(x => [[x, -z], [x, z]]), both = l => l.flatMap(([x, z]) => [[x, z], [-x, -z]]);
// hx, hz: half the ground. n: players. to, time (seconds): how a match ends, by mode. starts: where you come on in a free-for-all (a team lines up across
// its own end). items: where what you can drink and smoke lies; out: how many at once. fall: the most the land may fall across it. prize: yours the first time you win there.
export const COURSES = {
  yard: { id: 'yard', name: 'The Yard', say: 'small and quick, round an old bus', hx: 13, hz: 20, n: 6, to: { ffa: 12, team: 20 }, time: { ffa: 240, team: 300 }, fall: 3.4, sight: 32,
    cover: [{ k: 'bus', x: 0, z: 0, w: 4.4, d: 1.9, h: 2 }, ...turned(HALF_COURSE)], starts: [...at4([-10, 0, 10], 18.6), [-11.8, -7], [11.8, 7], [-11.8, 6.4], [11.8, -6.4]],
    items: [[11.9, 0.4], [-11.9, -0.4], [2.8, -4.2], [-2.8, 4.2], [-6.4, -12.6], [6.4, 12.6], [11.6, -14.5], [-11.6, 14.5], [3, -8.6], [-3, 8.6]], out: 4 },
  town: { id: 'town', name: 'Ghost Town', say: 'plywood houses to run through and shoot out of', hx: 17, hz: 25, n: 8, to: { ffa: 15, team: 30 }, time: { ffa: 300, team: 390 }, fall: 4.6, sight: 36,
    cover: TOWN, starts: [...at4([-13, -4.5, 4.5, 13], 23.6), ...both([[-15.8, -0.6], [15.8, -13.4]])],
    items: both([[0, 1.2], [-10.6, -10.4], [10.4, -9.4], [16, -7.4], [-5.6, -13.6], [6.2, -12.8], [-13.4, -21.6]]), out: 5, prize: 'peacemaker' },
  fort: { id: 'fort', name: 'The Fort', say: 'a stockade with a tower to hold, and sheds and log piles round it', hx: 21, hz: 31, n: 10, to: { ffa: 18, team: 40 }, time: { ffa: 360, team: 480 }, fall: 5.8, sight: 42,
    cover: FORT, starts: [...at4([-17, -6, 6, 17], 29.6), ...both([[-19.6, -13.6], [19.6, -8.4]])],
    items: [[0, 0], ...both([[5.9, 0.7], [-13.4, -17.4], [13.4, -14.6], [0, -13.6], [-14, -5.6], [19, -1], [2, -24.2]])], out: 7, prize: 'recruit' },
};

// ---- Where it is ----
const NAMES = { fells: 'Sheepfold Splat', paradise: 'Paradise Paintball', ridgegap: 'Mill Yard Paintball', bridges: 'Back Forty Paintball', fourwinds: 'Four Winds Paintball',
  driftless: 'Uff Da Paintball', fellsisland: 'Harbour Splat', highland: 'Heather & Splatter', redwood: 'Tanbark Paintball', volcano: 'Lava Splat', strade: 'Splat Bianche', fattire: 'Low Tide Splat', wheelhouse: 'Wrenchberg Splat', homespoke: 'Quiet Road Paintball', harvard: 'Color Theory Paintball', dropout: 'Wet Paint Paintball', highflange: 'Overspray Paintball' };
// Where the search below put it on each map (`node tools/paintspots.mjs` prints these): [x, z, turn].
export const SPOTS = {
  fells: [-716, 873, 1.0472], paradise: [-42, 349, 1.5708], ridgegap: [382, -464, 1.5708], bridges: [-269, 787, 1.5708], fourwinds: [-307, 1383, 1.0472], driftless: [-840, -223, 1.0472],
  fellsisland: [45, -669, 1.5708], highland: [-202, -622, 0], redwood: [319, 370, 0], volcano: [-680, -15, 2.0944], strade: [437, -97, 2.0944], fattire: [-620, -443, 2.618], harvard: [-124, -767, 2.618], highflange: [227, 39, 2.618], homespoke: [346, 375, 1.5708], wheelhouse: [-576, 148, 1.5708], dropout: [-466, 90, 2.0944],
};
// And the bigger ones, laid last of all, each at the first of its spots that fits. A map with no level room for one goes without.
export const BIG_SPOTS = {
  fells: { town: [-800, 880, 2.618], fort: [-870, 862, 2.618] },
  paradise: { town: [-112, 349, 0], fort: [-134, 490, 2.0944] },
  ridgegap: { town: [237, -516, 1.5708], fort: [298, -457, 1.5708] },
  bridges: { town: [-262, 535, 2.618], fort: [-90, 822, 1.0472] },
  fourwinds: { town: [-97, 1380, 2.0944], fort: [-197, 1021, 2.618] },
  driftless: { town: [-887, -193, 1.0472], fort: [-771, -209, 1.0472] },
  fellsisland: { town: [-32, -587, 1.0472], fort: [477, -552, 0] },
  highland: { town: [-121, -785, 2.0944], fort: [-400, -726, 2.0944] },
  redwood: { town: [368, 321, 0], fort: [319, 454, 0.5236] },
  volcano: { town: [-542, 499, 1.0472], fort: [-754, -79, 0] },
  strade: { town: [131, 101, 2.618], fort: [227, -87, 2.618] },
  fattire: { town: [-587, -488, 1.0472], fort: [-278, 446, 2.0944] },
  dropout: { town: [-505, 32, 2.0944], fort: [-445, -48, 2.618] },
  highflange: { town: [479, 28, 1.5708], fort: [-350, 153, 0] },
  harvard: { town: [225, -788, 1.0472], fort: [43, -781, 2.0944] }, homespoke: { town: [593, 216, 2.0944], fort: [659, 189, 0] },
  wheelhouse: { town: [-527, 99, 1.5708], fort: [-583, -62, 2.0944] },
};
export let PAINT = null;
export const FIELDS = [];
let laid = false, laidBig = false;
const OUT = 1.6;                                       // the rope stands this far outside the playing ground
export const toWorld = (F, x, z) => [F.x + x * Math.cos(F.a) + z * Math.sin(F.a), F.z - x * Math.sin(F.a) + z * Math.cos(F.a)];
export const toField = (F, x, z) => { const dx = x - F.x, dz = z - F.z; return [dx * Math.cos(F.a) - dz * Math.sin(F.a), dx * Math.sin(F.a) + dz * Math.cos(F.a)]; };

// Where the full map puts you down for a field: by its sign, facing the field.
export const spotOf = F => { const { x, z } = F.sign ?? F; return { name: F.name, x, z, heading: Math.atan2(F.x - x, F.z - z) }; };
// Is there room at (x, z) turned a? Dry, off the paths, clear of everything in keep, and level enough: how far it falls from its lowest
// to its highest corner, or null.
export function fits(x, z, a, keep, c = COURSES.yard) {
  const F = { x, z, a }, { hx: HX, hz: HZ, fall } = c, nu = Math.ceil(HX / 5), nv = Math.ceil(HZ / 5), R = Math.hypot(HX, HZ) + OUT;
  if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 45) return null;
  for (const [kx, kz, r] of keep) {
    if (Math.abs(kx - x) > R + r || Math.abs(kz - z) > R + r) continue;
    const [u, v] = toField(F, kx, kz);
    if (Math.hypot(Math.max(0, Math.abs(u) - HX - OUT), Math.max(0, Math.abs(v) - HZ - OUT)) < r) return null;
  }
  const ys = [];
  for (let v = -HZ - OUT; v <= HZ + OUT + 0.1; v += (HZ + OUT) / (nv + 1)) for (let u = -HX - OUT; u <= HX + OUT + 0.1; u += (HX + OUT) / nu) {
    const [wx, wz] = toWorld(F, u, v);
    if (!['grass', 'rock', 'gravel', 'dirt'].includes(world.surfaceAt(wx, wz))) return null;
    ys.push(world.height(wx, wz));
    if (Math.max(...ys) - Math.min(...ys) > fall) return null;
  }
  for (let v = -HZ - OUT; v <= HZ + OUT + 0.1; v += (HZ + OUT) / nv) for (let u = -HX - OUT; u <= HX + OUT + 0.1; u += (HX + OUT) / (nu - 1)) {
    const [wx, wz] = toWorld(F, u, v), [d, p] = world.nearestPath(wx, wz);
    if (p && d < p.half + 1.8) return null;
  }
  return Math.max(...ys) - Math.min(...ys);
}
// Searched for round (x0, z0), nearest first: a path within reach, the leveller and the fewer trees to clear the better. For tools/paintspots.mjs.
export function findField(keep, x0, z0, c = COURSES.yard, far = 1500) {
  let best = null;
  const HX = c.hx, big = c.hz + 2;
  const trees = (x, z) => { let n = 0; for (const t of world.TREES) if (Math.abs(t[0] - x) < big && Math.abs(t[1] - z) < big) n++; return n; };
  for (let r = 0; r < far && !(best && r > best.r + 260); r += 14) for (let k = 0, n = Math.max(1, Math.round(r * 0.45)); k < n; k++) {
    const b = k / n * Math.PI * 2, x = Math.round(x0 + Math.sin(b) * r), z = Math.round(z0 + Math.cos(b) * r);
    if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 45 || world.surfaceAt(x, z) === 'water') continue;
    const [d, p] = world.nearestPath(x, z);
    if (!p || d > HX + 21 || d < HX) continue;
    for (let q = 0; q < 6; q++) {
      const a = q * Math.PI / 6, fall = fits(x, z, a, keep, c);
      if (fall == null) continue;
      const cost = r / 40 + fall * 6 + trees(x, z) * 0.35 + d / 6;
      if (!best || cost < best.cost) best = { x, z, a, fall, r, cost, trees: trees(x, z), d };
    }
  }
  return best;
}
export function layField(keep) {
  const at = SPOTS[MAP_ID];
  if (laid || !NAMES[MAP_ID] || !at) return PAINT;
  laid = true;
  return PAINT = lay(COURSES.yard, at, keep);          // null: the land has changed under it: run tools/paintspots.mjs (check.mjs says so)
}
export function layBig(keep) {
  if (laidBig || !PAINT) return FIELDS;
  laidBig = true;
  for (const [id, at] of Object.entries(BIG_SPOTS[MAP_ID] ?? {})) lay(COURSES[id], at, [...keep, ...FIELDS.map(F => [F.x, F.z, Math.hypot(F.c.hx, F.c.hz) + 6])]);
  return FIELDS;
}
function lay(c, [x, z, a], keep) {
  if (fits(x, z, a, keep, c) == null) return null;
  const HX = c.hx, HZ = c.hz, F = { x, z, a, c, name: c.id === 'yard' ? NAMES[MAP_ID] : `${NAMES[MAP_ID]}: ${c.name}` }, lanes = [];
  FIELDS.push(F);
  for (let u = -HX - OUT + 3; u <= HX + OUT; u += 5.5) lanes.push([...toWorld(F, Math.min(u, HX), -HZ + 1), ...toWorld(F, Math.min(u, HX), HZ - 1), 3.6]);
  world.clearLanes(lanes);
  for (const q of c.cover) if (!q.y) { const [wx, wz] = toWorld(F, q.x, q.z); world.addSolid(wx, wz, Math.sin(a), Math.cos(a), q.w / 2, q.d / 2); }
  // Its sign stands outside the rope on the side nearest a path.
  let near = Infinity;
  for (const [u, v] of [[0, HZ + 3.2], [0, -HZ - 3.2], [HX + 3.2, 0], [-HX - 3.2, 0], [HX + 3.2, 12], [HX + 3.2, -12], [-HX - 3.2, 12], [-HX - 3.2, -12]]) {
    const [wx, wz] = toWorld(F, u, v), [d] = world.nearestPath(wx, wz);
    if (d < near && !world.blocked(wx, wz) && world.surfaceAt(wx, wz) !== 'water') { near = d; F.sign = { x: wx, z: wz, u, v }; }
  }
  return F;
}
// Is (x, z) on a field, or within m metres of one?
export const onField = (x, z, m = 0) => FIELDS.some(F => { const [u, v] = toField(F, x, z); return Math.abs(u) < F.c.hx + OUT + m && Math.abs(v) < F.c.hz + OUT + m; });
// The ground of a field in its own metres, read off a 1 m grid (a match asks for it thousands of times a second).
export function groundOf(F) {
  const { hx: HX, hz: HZ } = F.c, nx = HX * 2 + 13, nz = HZ * 2 + 13, g = new Float32Array(nx * nz), y0 = world.height(F.x, F.z);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = world.height(...toWorld(F, i - HX - 6, j - HZ - 6)) - y0;
  return (x, z) => {
    const u = Math.max(0, Math.min(nx - 1.001, x + HX + 6)), v = Math.max(0, Math.min(nz - 1.001, z + HZ + 6)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * nx + i;
    return (g[k] * (1 - s) + g[k + 1] * s) * (1 - t) + (g[k + nx] * (1 - s) + g[k + nx + 1] * s) * t;
  };
}

// ---- Paint in everything you own ----
// kind: auto (held), semi (a press each), draw (hold, let go). v m/s, gap seconds between shots, scatter radians, mag shots before a reload
// (seconds). balls: how many a shot; splash: metres round where it bursts that count; zoom: aims closer in.
const G9 = 4.9, ZERO = 15;                             // paint is light: half the fall; every aim is set for 15 m
export const MARKER = { id: 'marker', name: 'Tippmann 98 Custom', kind: 'auto', look: 'marker', v: 62, gap: 0.16, scatter: 0.018, mag: 40, reload: 1.6, note: 'the field\'s rental: hold to spray' };
export function paintGun(id) {
  const S = SLINGS[id], R = RIFLES[id], B = SHOTGUNS[id];
  if (id === 'marker') return MARKER;
  if (R?.action === 'lever') return { id, name: R.name, kind: 'semi', look: 'rifle', v: 100, gap: 0.55, scatter: 0.0025, mag: 8, reload: 1.8, zoom: 0.55, note: 'work the lever, eight balls' };
  if (R?.action === 'semi') return { id, name: R.name, kind: 'semi', look: 'rifle', v: 95, gap: 0.24, scatter: 0.0045, mag: 10, reload: 1.5, zoom: 0.55, note: 'ten, as fast as you can pull' };
  if (R?.action === 'single') return { id, name: R.name, kind: 'semi', look: 'rifle', v: 130, gap: 1.2, scatter: 0.0008, mag: 1, reload: 1.7, zoom: 0.36, splash: 0.9, note: 'one great fat ball that bursts, then load again' };
  if (R) return { id, name: R.name, kind: 'semi', look: 'rifle', v: 120, gap: 1.05, scatter: 0.0015, mag: 5, reload: 1.9, zoom: 0.42, note: 'one ball, a long way' };
  if (B?.kind === 'side-by-side') return { id, name: B.name, kind: 'semi', look: 'shotgun', double: true, v: 52, gap: 0.16, scatter: 0.08, balls: 10, mag: 2, reload: 1.2, note: 'ten balls a barrel: round a corner, nothing better' };
  if (B?.kind === 'semi-auto') return { id, name: B.name, kind: 'semi', look: 'shotgun', v: 55, gap: 0.34, scatter: 0.05, balls: 5, mag: 6, reload: 2.1, note: 'five balls at once, six times over' };
  if (B) { const pump = B.kind === 'pump'; return { id, name: B.name, kind: 'semi', look: 'shotgun', double: !pump, v: 55, gap: pump ? 0.75 : 0.2, scatter: 0.055, balls: 7, mag: pump ? 5 : 2, reload: pump ? 2 : 1.3, note: 'seven balls at once: get close' }; }
  if (!S) return null;
  if (id === 'pumpmarker') return { id, name: S.name, kind: 'semi', look: 'marker', v: 74, gap: 0.62, scatter: 0.0025, mag: 12, reload: 1.3, note: 'a ball a pump, straight where you point it' };
  if (id === 'target') return { id, name: S.name, kind: 'semi', look: 'pistol', v: 84, gap: 0.9, scatter: 0.001, mag: 1, reload: 0.9, note: 'one ball, then load again: make it count' };
  if (S.look === 'soaker') return { id, name: S.name, kind: 'auto', look: 'soaker', v: 30, gap: 0.1, scatter: 0.016, mag: 40, reload: 2.2, note: 'a tank of paint: hold it down, up close' };
  if (S.look === 'dart') return { id, name: S.name, kind: 'semi', look: 'dart', v: 46, gap: 0.12, scatter: 0.009, mag: 6, reload: 1.1, quiet: true, note: 'six painty darts, and hardly a sound' };
  if (S.look === 'snow') return { id, name: S.name, kind: 'semi', look: 'snow', v: 36, gap: 0.8, scatter: 0.004, mag: 3, reload: 1.8, splash: 1.7, note: 'three painty snowballs that go everywhere' };
  if (S.look === 'flare') return { id, name: S.name, kind: 'semi', look: 'flare', v: 60, gap: 0.3, scatter: 0.004, mag: 1, reload: 1.4, splash: 1.5, note: 'one big red one, then load again' };
  if (S.type === 'sling') return { id, name: S.name, kind: 'draw', look: 'sling', v: 34 * S.speed, draw: 0.45, gap: 0.2, scatter: 0.006, splash: 1.15, note: 'a paint balloon: it bursts on what it hits' };
  if (S.type === 'bow') return { id, name: S.name, kind: 'draw', look: 'bow', v: 58, draw: 0.6, gap: 0.2, scatter: 0.002, note: 'a paint-tipped arrow: hold to draw' };
  if (S.type === 'lever') return { id, name: S.name, kind: 'semi', look: 'long', v: 80, gap: 0.5, scatter: 0.004, mag: 8, reload: 1.6, note: 'straight and steady' };
  if (S.type === 'pump') return { id, name: S.name, kind: 'semi', look: 'long', v: 92, gap: 0.42, scatter: 0.003, mag: 10, reload: 1.7, note: 'quick and flat' };
  if (S.type === 'auto') return { id, name: S.name, kind: 'auto', look: 'tommy', v: 70, gap: 0.09, scatter: 0.026, mag: 30, reload: 1.9, note: 'hold it down: thirty, all over the place' };
  if (S.type === 'crossbow') return { id, name: S.name, kind: 'semi', look: 'crossbow', v: 66, gap: 0.3, scatter: 0.002, mag: 1, reload: 1.35, splash: 1.9, note: 'a paint bomb on a bolt: near is enough' };
  if (S.type === 'blow') return { id, name: S.name, kind: 'draw', look: 'blowgun', v: 88, draw: 0.35, gap: 0.25, scatter: 0.002, quiet: true, note: 'a breath, and nobody hears where it came from' };
  if (S.look === 'revolver') return { id, name: S.name, kind: 'semi', look: 'revolver', v: 74, gap: 0.34, scatter: 0.004, mag: 6, reload: 1.7, note: 'six, and every one goes where you point it' };
  return { id, name: S.name, kind: 'semi', look: 'pistol', v: 62, gap: 0.13, scatter: 0.014, mag: 12, reload: 1.0, note: 'as fast as you can pull' };
}

// ---- The match ----
export const MODES = { ffa: 'Free-for-all', team: 'Team deathmatch' };
export const COLOURS = [0xff4fa3, 0x2fb8ff, 0xffd21f, 0x7ddc3a, 0xff7a1a, 0xa368ff, 0xf4f4ee, 0xd92f2f, 0x2ee6c0, 0x3a50e0], TEAMS = [{ name: 'Pink', color: 0xff4fa3 }, { name: 'Blue', color: 0x2fb8ff }];
export const RUN = 5.0, SPRINT = 6.6, WALK_DUCK = 2.3, SLIDE = 8.2, HOP = 4.7, FALL = 11, OUT_FOR = 2.2, SHIELD = 1.6;
// Beers, cigarettes and spliffs lie about the course (Finn, 2026-12-21: "function as like power-ups ... beers increase your movement speed,
// but slightly make aim harder. Cigarettes will make your aim better, but then slightly decrease your run stamina ... spliffs ... caps for
// every hit ... you should be able to find them ... just picking it up shouldn't do anything. You have to actually consume the substance").
// One picked up only goes in the bag; M.took(player, what, n) is n sips or drags of it, each good for FADE seconds, FULL of them at most.
export const FULL = 5, FADE = 14, HIT_CAPS = 10;       // HIT_CAPS: the most caps the hits of a spliff pay in one match
export const POWER = { beer: { speed: 0.055, aim: 0.16 }, smoke: { aim: 0.11, legs: 0.09 } };
const ITEM_KINDS = ['beer', 'smoke', 'spliff', 'beer', 'smoke'], ITEM_WAIT = 12;
const seg = (ax, ay, az, bx, by, bz, c) => {           // where the line from a to b goes into a box c (0 to 1, and which face), or null
  let t0 = 0, t1 = 1, face = 0;
  for (const [p, q, lo, hi, f] of [[ax, bx, c.x0, c.x1, 1], [ay, by, c.y0, c.y1, 2], [az, bz, c.z0, c.z1, 3]]) {
    const d = q - p;
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return null; continue; }
    let u = (lo - p) / d, w = (hi - p) / d, s = -1;
    if (u > w) { [u, w] = [w, u]; s = 1; }
    if (u > t0) { t0 = u; face = f * s; }
    if (w < t1) t1 = w;
    if (t0 > t1) return null;
  }
  return { t: t0, face };
};
// How each rider plays: near and far are the distances they like, stay how long they keep a spot, shy how long they duck, guns what they turn up with, one or the other.
export const STYLES = {
  rusher: { near: 4, far: 10, stay: [1, 2], shy: [0.5, 1.2], look: [0.9, 1.6], speed: 5.0, aim: 1.0, guns: ['marker', 'm1a1'], onRun: 1 },
  camper: { near: 13, far: 26, stay: [3, 5], shy: [0.9, 1.9], look: [1.2, 2.1], speed: 4.3, aim: 0.8, guns: ['pump760', 'r1022'], onRun: 0 },
  flanker: { near: 6, far: 13, stay: [1, 2], shy: [0.4, 1], look: [0.9, 1.5], speed: 4.9, aim: 0.95, guns: ['xt15', 'peacemaker'], wide: 1, onRun: 0.4 },
  sprayer: { near: 7, far: 16, stay: [1, 3], shy: [0.5, 1.1], look: [1.4, 2.4], speed: 4.5, aim: 1.25, guns: ['marker', 'm1a1'], onRun: 0.7 },
  lobber: { near: 6, far: 13, stay: [1, 3], shy: [0.4, 1], look: [1.6, 2.4], speed: 4.6, aim: 0.8, guns: ['rocket', 'recruit'], onRun: 0 },
};
const PERSONAS = { kai: 'rusher', remy: 'rusher', june: 'lobber', bea: 'lobber', dez: 'sprayer', ola: 'camper', sam: 'flanker' };
export const styleOf = r => PERSONAS[r.id] ?? Object.keys(STYLES)[[...r.id].reduce((n, c) => n * 7 + c.charCodeAt(0), 3) % 5];
const SAY = {
  got: ['Got one!', 'Splat!', 'Paint job\'s free.', 'Wear it well.', 'Gotcha!', 'That\'ll wash out.', 'Ha! Right in the jersey.'],
  gotYou: ['Tagged you!', 'Nice colour on you.', 'Sorry, not sorry!', 'You\'re pink now, deal with it.', 'Eyes up!', 'Free repaint!'],
  out: ['Ow! Good one.', 'Aw, my clean jersey.', 'I\'m hit, I\'m hit!', 'Okay, okay!', 'Where did that come from?', 'Lucky!'],
  near: ['Whoa!', 'Close!', 'Hey!'], last: ['One more and it\'s over!', 'This is it!'],
};

// Everywhere worth standing, and the straight ways between, worked out once a course: covers never move.
const NAV = {};
function nav(course) {
  if (NAV[course.id]) return NAV[course.id];
  const { hx: HX, hz: HZ } = course, COVER = course.cover.filter(c => !c.y), m = 0.55, boxes = COVER.map(c => [c.x - c.w / 2, c.x + c.w / 2, c.z - c.d / 2, c.z + c.d / 2]);
  const inside = (x, z, r) => Math.abs(x) > HX - 0.4 || Math.abs(z) > HZ - 0.4 || boxes.some(b => x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r);
  const clear = (a, b) => { for (const c of boxes) if (seg(a.x, 0.5, a.z, b.x, 0.5, b.z, { x0: c[0] - 0.42, x1: c[1] + 0.42, y0: 0, y1: 1, z0: c[2] - 0.42, z1: c[3] + 0.42 })) return false; return true; };
  const pts = [], spots = [];
  const add = (x, z) => {
    if (inside(x, z, 0.45)) return -1;
    const k = pts.findIndex(p => Math.hypot(p.x - x, p.z - z) < 0.4);   // two pieces side by side share a corner
    return k >= 0 ? k : pts.push({ x, z }) - 1;
  };
  COVER.forEach((c, i) => {
    if (c.k === 'step' || c.k === 'rail') return;                         // the tower: only you climb it
    const X = c.w / 2 + m, Z = c.d / 2 + m;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(c.x + u * X, c.z + v * Z);
    for (const [nx, nz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {          // behind each side of it
      const wide = nx ? c.d : c.w;
      if (wide < 1.4 && c.h > LOW) continue;                              // the end of a wall hides nobody
      const x = c.x + nx * X, z = c.z + nz * Z, node = add(x, z);
      if (node < 0) continue;
      const side = wide / 2 + 0.42, looks = c.h > 1.5 ? [-1, 1].map(s => ({ x: x + (nx ? 0 : s * side), z: z + (nz ? 0 : s * side) })).filter(p => !inside(p.x, p.z, 0.36)) : [];
      if (c.h > 1.5 && !looks.length) continue;
      spots.push({ x, z, node, cover: i, nx, nz, low: c.h <= 1.5, looks });
    }
  });
  for (let x = -Math.floor((HX - 3) / 5) * 5; x <= HX - 3; x += 5) for (const z of [1.4 - HZ, HZ - 1.4]) add(x, z);
  const n = pts.length, far = new Float32Array(n * n).fill(1e9), next = new Int16Array(n * n).fill(-1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z); if (d < 14 && clear(pts[i], pts[j])) { far[i * n + j] = d; next[i * n + j] = j; } } else far[i * n + j] = 0;
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = far[i * n + k]; if (a < 1e8) for (let j = 0; j < n; j++) { const d = a + far[k * n + j]; if (d < far[i * n + j]) { far[i * n + j] = d; next[i * n + j] = next[i * n + k]; } } }
  return NAV[course.id] = { pts, spots, far, next, n, clear, inside };
}
export const navCheck = (course = COURSES.yard) => { const N = nav(course); return { spots: N.spots.length, points: N.n, cut: N.far.filter(d => d > 1e8).length }; };

// riders: who plays, first to last ({ id, name }); you are player 0. ground: groundOf(field). skill: 0 to 1, how sharp the riders are.
// frame(dt, you): you = { x, y (-1..1, right and forward), yaw, pitch, fire, duck, hop, reload }. What happened is left in M.events for the drawing.
export function createMatch({ course = COURSES.yard, mode = 'ffa', riders, gun = MARKER, ground = () => 0, skill = 0.4, rand = Math.random, auto = false }) {
  const R = { to: course.to[mode], time: course.time[mode], n: course.n }, { hx: HX, hz: HZ, items: ITEMS } = course, half = R.n / 2, N = nav(course), teams = mode === 'team', pick = l => l[Math.floor(rand() * l.length)], between = ([a, b]) => a + (b - a) * rand();
  const boxes = course.cover.map(c => { const y = ground(...(c.at ?? [c.x, c.z])); return { beam: !!c.y, reach: c.step ? 0.5 : 0.12, x0: c.x - c.w / 2, x1: c.x + c.w / 2, z0: c.z - c.d / 2, z1: c.z + c.d / 2, y0: c.y ? y + c.y : y - 1, y1: y + (c.y ?? 0) + c.h }; }), solid = boxes.filter(c => !c.beam);
  const M = { mode, course, teams, t: 0, count: 3, over: false, left: R.time, to: R.to, players: [], balls: [], events: [], score: [0, 0] };
  const event = (k, e = {}) => M.events.push({ k, ...e });
  const player = (id, name, i, r) => {
    const team = teams ? (i < half ? 0 : 1) : i, style = r ? STYLES[styleOf(r)] : null;
    return { i, id, name, you: !r, team, color: teams ? TEAMS[team].color : COLOURS[i], x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, duck: 0, slide: 0, ducked: false, hopped: false, air: false,
      out: 0, shield: 0, tags: 0, outs: 0, run: 0, streak: 0, gun: r ? paintGun(pick(style.guns)) : gun, cool: 0, mag: 0, reload: 0, draw: 0, was: true, bloom: 0, shots: 0, hits: 0, style, styleName: r ? styleOf(r) : null, brain: null, path: 0, legs: 1, sprint: false, fx: { beer: 0, smoke: 0 }, sip: 0, has: null };
  };
  const P = M.players = [player('you', 'You', 0, auto ? { id: 'kai' } : null), ...riders.slice(0, R.n - 1).map((r, i) => player(r.id, r.name, i + 1, r))];
  if (auto) { P[0].you = false; P[0].gun = gun; }        // check.mjs: a rider in your place, with your gun
  // What lies about: a few at a time, one taken coming back somewhere else a little later.
  let next = Math.floor(rand() * ITEM_KINDS.length);
  M.items = [];
  M.later = [];
  M.hits = 0;                                          // hits of a spliff that have paid
  function drop() {
    const free = ITEMS.filter(([x, z]) => !M.items.some(i => i.x === x && i.z === z)), [x, z] = pick(free);
    M.items.push({ kind: ITEM_KINDS[next++ % ITEM_KINDS.length], x, z, y: solid.reduce((y, c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 ? Math.max(y, c.y1) : y, ground(x, z)) });
  }
  for (let i = 0; i < course.out; i++) drop();
  function grab(p) {
    const k = M.items.findIndex(i => Math.hypot(i.x - p.x, i.z - p.z) < 0.95 && Math.abs(i.y - p.y) < 1);
    if (k < 0 || (!p.you && (p.has || M.items[k].kind === 'spliff'))) return;   // a rider takes one at a time, and leaves you the spliffs
    const [it] = M.items.splice(k, 1);
    M.later.push(M.t + ITEM_WAIT);
    if (!p.you) p.has = it.kind;
    event('grab', { p, kind: it.kind });
  }
  M.took = (p, what, n, hit = false) => {              // n sips or drags; hit: of a spliff or a joint. Returns the caps it pays
    if (hit) { const was = Math.floor(M.hits + 1e-6); M.hits = Math.min(HIT_CAPS, M.hits + n); return Math.floor(M.hits + 1e-6) - was; }
    if (what in p.fx) p.fx[what] = Math.min(FULL, p.fx[what] + n);
    return 0;
  };
  const quick = p => 1 + POWER.beer.speed * p.fx.beer, loose = p => (1 + POWER.beer.aim * p.fx.beer) * (1 - POWER.smoke.aim * p.fx.smoke);
  M.legsMax = p => 1 - POWER.smoke.legs * p.fx.smoke; M.loose = loose; M.quick = quick;
  const foes = (a, b) => a !== b && (!teams || a.team !== b.team);
  const eyeY = p => p.y + STAND_EYE + (DUCK_EYE - STAND_EYE) * p.duck, topY = p => p.y + 1.78 - 0.7 * p.duck;
  const open = (ax, ay, az, bx, by, bz) => !boxes.some(c => seg(ax, ay, az, bx, by, bz, c));
  // Can a see b? The head or the chest will do.
  const sees = (a, b) => { const y = eyeY(a); return open(a.x, y, a.z, b.x, topY(b) - 0.15, b.z) || open(a.x, y, a.z, b.x, b.y + 0.7, b.z); };

  function spawn(p, first = false) {
    const row = teams ? Array.from({ length: half }, (_, k) => [(k - (half - 1) / 2) * 5, (HZ - 1.4) * (p.team ? 1 : -1)]) : course.starts;
    let at = null, most = -Infinity;
    for (const [i, [x, z]] of row.entries()) {
      let s = rand() * 3 + (first && (teams ? i === p.i % half : i === p.i) ? 500 : 0);
      for (const q of P) if (q !== p && !q.out) { const d = Math.hypot(q.x - x, q.z - z); if (foes(p, q)) s += Math.min(d, 18) - (d < 7 ? 25 : 0) - (first ? 0 : open(q.x, q.y + 1.6, q.z, x, ground(x, z) + 1.4, z) ? 5 : 0); else if (d < 2) s -= 30; }
      if (s > most) { most = s; at = [x, z]; }
    }
    Object.assign(p, { x: at[0], z: at[1], y: ground(...at), vx: 0, vy: 0, vz: 0, out: 0, legs: M.legsMax(p), shield: first ? 0 : SHIELD, duck: 0, slide: 0, mag: p.gun.mag ?? 0, reload: 0, draw: 0, cool: 0.2, yaw: Math.atan2(-at[0], -at[1]), pitch: 0, bloom: 0 });
    if (!p.you) p.brain = { say: 0, see: 0, foe: null, on: 0, err: [0, 0], goal: null, looks: 0, act: 'pick', t: 0, warned: false, think: rand() * 0.2, scare: 0, hold: 0, stuck: 0 };
    event('spawn', { p });
  }
  P.forEach(p => spawn(p, true));

  // ---- Moving: anyone, by a wish (wx, wz up to 1) ----
  function move(p, dt, wx, wz, top, { duck = false, hop = false } = {}) {
    const floor = () => { let y = ground(p.x, p.z); for (const c of solid) if (p.x > c.x0 - 0.2 && p.x < c.x1 + 0.2 && p.z > c.z0 - 0.2 && p.z < c.z1 + 0.2 && c.y1 <= p.y + c.reach) y = Math.max(y, c.y1); return y; };
    const speed = Math.hypot(p.vx, p.vz), on = !p.air;
    if (duck && !p.ducked && on && speed > 3.6 && p.slide <= 0) { p.slide = 0.75; const k = SLIDE / speed; p.vx *= k; p.vz *= k; event('slide', { p }); }   // ducked at a run: a slide
    p.ducked = duck;
    p.slide = duck && on ? Math.max(0, p.slide - dt) : 0;
    p.duck += Math.max(-dt * 8, Math.min(dt * 8, (duck ? 1 : 0) - p.duck));
    const want = p.slide > 0 ? null : duck && on ? Math.min(top, WALK_DUCK) : top, grip = p.air ? 2.5 : 13;
    if (want == null) { const k = Math.exp(-0.9 * dt); p.vx *= k; p.vz *= k; }
    else { const k = 1 - Math.exp(-grip * dt); p.vx += (wx * want - p.vx) * k; p.vz += (wz * want - p.vz) * k; }
    if (hop && !p.hopped && on) { p.vy = HOP; p.air = true; p.slide = 0; event('hop', { p }); }
    p.hopped = hop;
    p.x += p.vx * dt; p.z += p.vz * dt;
    for (const c of solid) {                           // out of whatever stands higher than your feet, the short way
      if (p.y >= c.y1 - c.reach) continue;
      const qx = Math.max(c.x0, Math.min(c.x1, p.x)), qz = Math.max(c.z0, Math.min(c.z1, p.z)), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
      if (d >= BODY) continue;
      if (d > 1e-6) { p.x = qx + dx / d * BODY; p.z = qz + dz / d * BODY; }
      else { const o = [p.x - c.x0, c.x1 - p.x, p.z - c.z0, c.z1 - p.z], k = o.indexOf(Math.min(...o)); if (k === 0) p.x = c.x0 - BODY; else if (k === 1) p.x = c.x1 + BODY; else if (k === 2) p.z = c.z0 - BODY; else p.z = c.z1 + BODY; }
    }
    p.x = Math.max(-HX + 0.3, Math.min(HX - 0.3, p.x)); p.z = Math.max(-HZ + 0.3, Math.min(HZ - 0.3, p.z));
    const y = floor();
    if (p.air || p.y > y + 0.25) { p.air = true; p.vy -= FALL * dt; p.y += p.vy * dt; if (p.y <= y && p.vy <= 0) { p.y = y; p.air = false; event('land', { p, v: -p.vy }); p.vy = 0; } }
    else p.y = y;
    grab(p);
    if (!p.air && p.slide <= 0) { p.path += Math.hypot(p.vx, p.vz) * dt; }
  }

  // ---- Shooting ----
  function shoot(p, power = 1) {
    const g = p.gun, v = g.v * (g.kind === 'draw' ? 0.35 + 0.65 * power : 1), wide = (g.scatter + p.bloom + Math.hypot(p.vx, p.vz) * 0.0011 + (p.air ? 0.012 : 0)) * loose(p) * (1 - 0.35 * p.duck);
    const up = 0.5 * G9 * ZERO / (g.v * g.v), y = eyeY(p) - 0.06, s0 = [p.x, y, p.z];
    for (let n = 0; n < (g.balls ?? 1); n++) {
      const a = rand() * Math.PI * 2, r = wide * Math.sqrt(rand()), yaw = p.yaw + Math.cos(a) * r, pitch = p.pitch + Math.sin(a) * r + up, c = Math.cos(pitch);
      M.balls.push({ p, x: s0[0], y: s0[1], z: s0[2], vx: Math.sin(yaw) * c * v, vy: Math.sin(pitch) * v, vz: Math.cos(yaw) * c * v, t: 0, splash: g.splash ?? 0, arrow: g.look === 'bow' || g.look === 'crossbow', big: g.look === 'sling' });
    }
    p.cool = g.gap; p.shield = 0; p.shots++;
    p.bloom = Math.min(0.03, p.bloom + (g.kind === 'auto' ? 0.0035 : 0.002));
    if (g.mag && --p.mag <= 0) reload(p);
    event('shot', { p, power });
  }
  function reload(p) { if (!p.gun.mag || p.reload > 0 || p.mag >= p.gun.mag) return; p.reload = p.gun.reload; event('reload', { p }); }
  function trigger(p, dt, held) {                      // what the trigger does this frame
    const g = p.gun;
    p.cool = Math.max(0, p.cool - dt); p.bloom = Math.max(0, p.bloom - dt * 0.03);
    if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) { p.reload = 0; p.mag = g.mag; event('loaded', { p }); } p.was = held; return; }
    if (g.kind === 'draw') {
      if (held && p.cool <= 0 && (p.draw > 0 || !p.was)) { if (!p.draw) event('draw', { p }); p.draw = Math.min(1, p.draw + dt / g.draw); }
      else if (!held && p.draw > 0) { if (p.draw > 0.2) shoot(p, p.draw); p.draw = 0; }
    } else if (held && p.cool <= 0 && (g.kind === 'auto' || !p.was)) shoot(p);
    p.was = held;
  }
  M.change = g => { const p = P[0]; p.gun = g; p.mag = g.mag ?? 0; p.reload = 0; p.draw = 0; p.cool = 0.35; p.was = true; };
  const score = p => { if (teams) M.score[p.team]++; };
  function tag(p, by, b) {
    if (p.out > 0 || p.shield > 0) return;
    p.out = OUT_FOR; p.outs++; p.streak = 0; p.draw = 0; p.sprint = false; p.vx = p.vz = 0; p.slide = 0;
    by.tags++; by.hits++; by.streak++; score(by);
    event('tag', { p, by, d: Math.hypot(p.x - by.x, p.z - by.z), x: b.x, y: b.y, z: b.z });
    if (!by.you && rand() < 0.45) say(by, pick(p.you ? SAY.gotYou : SAY.got)); else if (!p.you && rand() < 0.4) say(p, pick(SAY.out));
    const most = teams ? Math.max(...M.score) : by.tags;
    if (most >= M.to) end(); else if (most === M.to - 1 && !by.you && rand() < 0.6) say(by, pick(SAY.last));
  }
  let quiet = 0;
  function say(p, text) { if (M.t < quiet) return; quiet = M.t + 2.5; event('say', { p, text }); }
  function burst(b, x, y, z, face) {
    event('splat', { x, y, z, face, color: b.p.color, big: b.splash > 0, p: b.p });
    if (b.splash) for (const q of P) if (foes(b.p, q) && !q.out) { const d = Math.hypot(q.x - x, q.z - z, Math.max(0, y - topY(q), q.y - y)); if (d < b.splash + BODY && open(x + (b.p.x - x) * 0.02, y + 0.05, z + (b.p.z - z) * 0.02, q.x, q.y + 0.9, q.z)) tag(q, b.p, { x, y, z }); }
  }
  function fly(b, dt) {                                // one ball, one step: true once it has burst
    const ax = b.x, ay = b.y, az = b.z;
    b.vy -= G9 * dt; b.t += dt;
    const bx = ax + b.vx * dt, by = ay + b.vy * dt, bz = az + b.vz * dt;
    let t = 1.0001, face = 0, who = null;
    for (const c of boxes) { const h = seg(ax, ay, az, bx, by, bz, c); if (h && h.t < t) { t = h.t; face = h.face; } }
    const gy = ground(bx, bz);
    if (by < gy) { const u = Math.max(0, Math.min(1, (ay - ground(ax, az)) / Math.max(1e-6, (ay - ground(ax, az)) + (gy - by)))); if (u < t) { t = u; face = -2; } }
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9;
    for (const q of P) {
      if (q === b.p || q.out > 0 || (teams && q.team === b.p.team)) continue;
      const u = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.z - az) * dz) / L)), miss = Math.hypot(ax + dx * u - q.x, az + dz * u - q.z), y = ay + (by - ay) * u;
      if (u <= t && miss < BODY && y > q.y && y < topY(q) + 0.05) { t = u; who = q; }
      else if (miss < 1.1 && b.t > 0.03 && u < t && y > q.y && y < topY(q) + 0.6) { if (!q.you && q.brain && !b.p.gun.quiet) q.brain.scare = Math.max(q.brain.scare, 0.5); else if (q.you && !b.near) { b.near = true; event('whizz', { p: q, by: b.p, side: Math.sign((b.x - q.x) * Math.cos(q.yaw) - (b.z - q.z) * Math.sin(q.yaw)) }); } }
    }
    b.x = ax + dx * Math.min(1, t); b.y = ay + (by - ay) * Math.min(1, t); b.z = az + dz * Math.min(1, t);
    if (who) { if (b.splash) burst(b, b.x, b.y, b.z, 0); else tag(who, b.p, b); return true; }
    if (t <= 1) { burst(b, b.x, b.y, b.z, face); return true; }
    return b.t > 2 || Math.abs(b.x) > HX + 25 || Math.abs(b.z) > HZ + 25;
  }

  // ---- The riders. A loop: pick a spot, run to it, duck, look out and shoot, and after a few looks pick another. ----
  const aimedAt = q => P.reduce((n, p) => n + (!p.you && !p.out && p.brain?.foe === q && p.brain.see > 0 ? 1 : 0), 0);
  function choose(p) {                                 // the next spot: one with the nearest of them at the distance this rider likes, the cover between
    const B = p.brain, S = p.style, list = P.filter(q => foes(p, q) && !q.out);
    if (!list.length) return null;
    const foe = list.reduce((a, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z) + (q === B.foe ? -3 : 0) + (q.you ? 1.5 : 0); return d < a[0] ? [d, q] : a; }, [1e9, null])[1];
    const from = nearest(p);
    let best = null, most = -1e9;
    for (const s of N.spots) {
      if (P.some(q => q !== p && !q.out && (q.brain?.goal === s || Math.hypot(q.x - s.x, q.z - s.z) < 1.4))) continue;
      const dx = foe.x - s.x, dz = foe.z - s.z, d = Math.hypot(dx, dz), way = N.far[from * N.n + s.node];
      let v = rand() * 7 - way * 0.35 - (d < S.near ? (S.near - d) * 2 : d > S.far ? (d - S.far) * 1.1 : -3);
      v += -(dx * s.nx + dz * s.nz) / (d || 1) * 7;    // behind it, not in front
      if (S.wide) v += Math.abs(s.x) * 0.45;
      if (s === B.goal) v -= 12;
      if (way > 1e8) continue;
      if (v > most) { most = v; best = s; }
    }
    return best;
  }
  const nearest = p => { let k = 0, m = 1e9; for (let i = 0; i < N.n; i++) { const d = (N.pts[i].x - p.x) ** 2 + (N.pts[i].z - p.z) ** 2; if (d < m && (d < 0.5 || N.clear(p, N.pts[i]))) { m = d; k = i; } } if (m === 1e9) for (let i = 0; i < N.n; i++) { const d = (N.pts[i].x - p.x) ** 2 + (N.pts[i].z - p.z) ** 2; if (d < m) { m = d; k = i; } } return k; };
  function think(p, dt) {
    const B = p.brain, S = p.style, sharp = 0.55 + 0.9 * skill;
    B.think -= dt; B.t -= dt; B.scare = Math.max(0, B.scare - dt); p.sip = Math.max(0, p.sip - dt);
    if (B.think <= 0) {                                // eyes, seven times a second
      B.think = 0.14;
      let best = null, m = 1e9;
      for (const q of P) if (foes(p, q) && !q.out && q.shield < 0.4) {
        let d = Math.hypot(q.x - p.x, q.z - p.z);
        if (d > course.sight || !sees(p, q)) continue;
        if (q === B.foe) d -= 4;
        if (q.you && B.foe !== q && aimedAt(q) >= 2) d += 25;                 // never more than two on you if there is anyone else
        if (d < m) { m = d; best = q; }
      }
      if (best !== B.foe && best) { B.on = 0; B.warned = false; const a = rand() * Math.PI * 2; B.err = [Math.cos(a), Math.sin(a) * 0.5]; }
      if (best) { B.foe = best; B.see = 0.35; } else B.see = Math.max(0, B.see - 0.14);
    }
    const foe = B.foe && !B.foe.out ? B.foe : null, seen = foe && B.see > 0;
    let wx = 0, wz = 0, duck = false, top = S.speed * quick(p), fire = false;
    const goTo = (x, z, stop = 0.18) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < stop) return true; const k = Math.min(1, d / 0.5); wx = dx / d * k; wz = dz / d * k; return false; };
    if (B.act === 'pick') { B.goal = choose(p); B.looks = Math.round(between(S.stay)); B.act = B.goal ? 'run' : 'pick'; B.stuck = 0; B.at = null; }
    if (B.act === 'run') {
      const g = B.goal;
      B.stuck += dt;
      if (N.clear(p, N.pts[g.node])) B.at = g.node;
      else if (B.at == null || Math.hypot(N.pts[B.at].x - p.x, N.pts[B.at].z - p.z) < 0.35) { const from = B.at ?? nearest(p); B.at = B.at == null ? from : N.next[from * N.n + g.node]; if (B.at < 0) B.act = 'pick'; }
      if (B.at >= 0 && B.act === 'run' && goTo(N.pts[B.at].x, N.pts[B.at].z, B.at === g.node ? 0.2 : 0.3) && B.at === g.node) { B.act = 'hide'; B.t = between(S.shy) * 0.6; }
      if (B.stuck > 7) { B.act = 'pick'; B.goal = null; }
      if (B.scare > 0.45 && rand() < dt * 1.5) duck = true;
      fire = seen && S.onRun > 0 && (B.hold += dt) > 0.35;
    } else if (B.act === 'hide') {
      duck = true;
      goTo(B.goal.x, B.goal.z);
      if (p.gun.mag && p.mag < p.gun.mag * 0.35) reload(p);
      if (p.has && B.t < 0.5) { event('sip', { p, kind: p.has }); M.took(p, p.has, 2.5); p.has = null; B.t = Math.max(B.t, 1.5); p.sip = 1.4; }
      if (B.t <= 0 && p.reload <= 0) {
        if (B.looks-- <= 0) { B.act = 'pick'; }
        else { B.act = 'look'; B.t = between(S.look); B.hold = 0; B.side = B.goal.looks.length ? pick(B.goal.looks) : null; if (B.side && foe) B.side = B.goal.looks.reduce((a, s) => Math.hypot(s.x - foe.x, s.z - foe.z) < Math.hypot(a.x - foe.x, a.z - foe.z) + (rand() - 0.5) * 2 ? s : a); }
      }
    } else if (B.act === 'look') {
      top = 3.2;
      if (B.side) goTo(B.side.x, B.side.z); else goTo(B.goal.x, B.goal.z);
      if (seen) { B.hold += dt; fire = B.hold > 0.28; if (B.t < 0.3 && B.hold < 2.5) B.t = 0.3; }
      if (B.scare > 0.3 && rand() < dt * 2.2) B.t = 0;                       // paint too close: back down
      if (B.t <= 0 || p.reload > 0) { B.act = 'hide'; B.t = between(S.shy) + (B.scare > 0 ? 0.4 : 0); }
    }
    // Aiming: where they are, off by a wander that closes in the longer they have been watched. Moving across it, it opens again.
    if (seen) {
      const dx = foe.x - p.x, dz = foe.z - p.z, d = Math.hypot(dx, dz), across = Math.abs(foe.vx * dz - foe.vz * dx) / (d || 1), t = d / p.gun.v;
      B.on = Math.max(0, B.on + dt * (fire || B.act !== 'run' ? 1 : 0.5) - dt * across * (foe.you ? 0.2 : 0.17));
      const close = Math.exp(-B.on * sharp / 2.1), miss = loose(p) * S.aim * (0.62 + 2.3 * close + across * 0.13 + 0.036 * d) * (B.act === 'run' ? 1.9 : 1) * (1.25 - 0.45 * skill);
      const w = M.t * 1.7 + p.i * 9, e0 = B.err[0] * 0.8 + 0.6 * Math.sin(w), e1 = B.err[1] * 0.7 + 0.4 * Math.sin(w * 1.31 + 1);
      let ox = e0 * miss * Math.min(1, 0.45 + d / 14), oy = e1 * miss * 0.55;
      if (foe.you && !B.warned) { ox = Math.sign(e0 || 1) * Math.max(0.85, Math.abs(ox)); if (p.shots > (B.first ??= p.shots)) { B.warned = true; B.first = undefined; } }   // the first one at you goes by
      const lead = Math.min(1, B.on) * 0.75, tx = foe.x + foe.vx * t * lead + dz / (d || 1) * ox, tz = foe.z + foe.vz * t * lead - dx / (d || 1) * ox, ty = foe.y + (topY(foe) - foe.y) * (p.gun.splash ? 0.35 : 0.62) + oy + 0.5 * G9 * t * t - 0.5 * G9 * ZERO / (p.gun.v ** 2) * d;
      turn(p, Math.atan2(tx - p.x, tz - p.z), Math.atan2(ty - eyeY(p) + 0.06, Math.hypot(tx - p.x, tz - p.z)), dt, 9);
      if (Math.abs(wrap(p.yaw - Math.atan2(tx - p.x, tz - p.z))) > 0.12) fire = false;
    } else {
      B.on = Math.max(0, B.on - dt * 0.5);
      const yaw = B.act === 'run' ? Math.atan2(p.vx, p.vz) : foe ? Math.atan2(foe.x - p.x, foe.z - p.z) : Math.atan2(-B.goal?.nx || 0, -B.goal?.nz || 1);
      if (B.act !== 'run' || Math.hypot(p.vx, p.vz) > 0.5) turn(p, yaw, 0, dt, 7);
      fire = false;
    }
    move(p, dt, wx, wz, top, { duck });
    // Triggers: held for a marker, drawn and let go, or a press with a human pause between.
    const g = p.gun;
    if (g.kind === 'draw') trigger(p, dt, fire ? p.draw < 1 : false);
    else if (g.kind === 'auto') trigger(p, dt, fire && Math.sin(M.t * 4 + p.i * 2) > 0.1);
    else { B.press = fire && p.cool <= 0 && (B.wait = (B.wait ?? 0) - dt) <= 0; if (B.press && !p.was) B.wait = g.gap * 0.6 + 0.12 + rand() * 0.25; trigger(p, dt, B.press); }
  }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function turn(p, yaw, pitch, dt, k) { const u = 1 - Math.exp(-k * dt); p.yaw = wrap(p.yaw + wrap(yaw - p.yaw) * u); p.pitch += (pitch - p.pitch) * u; }

  function end() {
    if (M.over) return;
    M.over = true;
    const order = [...P].sort((a, b) => b.tags - a.tags || a.outs - b.outs);
    M.order = order; M.place = order.indexOf(P[0]) + 1;
    M.won = teams ? M.score[P[0].team] > M.score[1 - P[0].team] : M.place === 1;
    M.drawn = teams && M.score[0] === M.score[1];
    event('end');
  }
  M.standing = () => teams ? M.score : [...P].sort((a, b) => b.tags - a.tags || a.outs - b.outs);
  M.eyeY = eyeY; M.topY = topY; M.sees = sees;
  M.frame = (dt, you = {}) => {
    M.events.length = 0;
    if (M.over) return M;
    M.t += dt;
    if (M.count > 0) { const was = Math.ceil(M.count); M.count -= dt; if (Math.ceil(M.count) < was) event(M.count <= 0 ? 'go' : 'count', { n: Math.ceil(M.count) }); }
    else { M.left -= dt; if (M.left <= 0) { end(); return M; } }
    const live = M.count <= 0;
    while (M.later[0] <= M.t) { M.later.shift(); drop(); }
    for (const p of P) {
      if (p.out > 0) { p.out -= dt; if (p.out <= 0) spawn(p); continue; }
      if (live) p.shield = Math.max(0, p.shield - dt);
      for (const k in p.fx) p.fx[k] = Math.max(0, p.fx[k] - dt / FADE);
      if (p.you) {
        p.yaw = you.yaw ?? p.yaw; p.pitch = you.pitch ?? p.pitch;
        const s = Math.sin(p.yaw), c = Math.cos(p.yaw), x = you.x ?? 0, y = you.y ?? 0, l = Math.max(1, Math.hypot(x, y));
        // Running forward with the trigger let go you sprint for as long as the legs last (about five seconds, back in six).
        const fast = live && y > 0.75 && !you.fire && !you.duck && !p.reload && !p.sip && (p.legs > 0.25 || p.sprint) && p.legs > 0;
        p.sprint = fast;
        p.legs = Math.max(0, Math.min(M.legsMax(p), p.legs + (fast ? -dt / 5 : dt / 6)));
        move(p, dt, live ? (s * y - c * x) / l : 0, live ? (c * y + s * x) / l : 0, (fast ? SPRINT : RUN) * quick(p), { duck: !!you.duck, hop: live && !!you.hop });
        if (you.reload) reload(p);
        p.sip = you.sip ? 1 : 0;
        trigger(p, dt, live && !!you.fire && !p.sip);   // no shooting with a can at your lips
      } else if (live) think(p, dt);
    }
    M.balls = M.balls.filter(b => !fly(b, dt));
    return M;
  };
  return M;
}

// What a match pays and what is kept (state.club.paint, the rider's save): { ffa: { played, won, best }, team: {...}, 'ffa-town': {...} ... }.
export const recKey = (mode, course) => course.id === 'yard' ? mode : `${mode}-${course.id}`;
export function finish(state, M) {
  const club = state.club ??= { long: {}, archery: 0, pops: 0, skeet: {}, plates: {} }, rec = (club.paint ??= {})[recKey(M.mode, M.course)] ??= { played: 0, won: 0, best: 0 }, you = M.players[0];
  const first = !rec.played, best = you.tags > rec.best && !first;
  rec.played++; if (M.won) rec.won++;
  rec.best = Math.max(rec.best, you.tags);
  return { caps: (first ? 4 : 0) + (M.won ? 6 : M.teams ? 1 : M.place <= 3 ? 4 - M.place : 0) + (best ? 2 : 0), first, best };
}
export const skillFor = state => { const p = state.club?.paint, w = Object.values(p ?? {}).reduce((n, r) => n + (r.won ?? 0), 0); return Math.min(0.85, 0.3 + 0.045 * w); };   // they get sharper as you win
