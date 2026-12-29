// Motels (Finn, 2026-12-21: "In the towns also, like scattered throughout the map, maybe there should be little like motels or
// hotels or something where you can go to them and like sleep through the night for, you know, some caps, and it also like washes
// you off and makes you not muddy"). An inn by every town, and out along the roads a few motels a good way apart: a room till
// morning, or just the shower. No rendering: motelMesh.js draws them, activities.js runs the night, camp.js says what it does.
//
// They are put up last of all (main.js and check.mjs call `layMotels` once every other thing is placed and laid), by a search
// with no dice, so nothing on any map moved: each stands clear of all there is to find, play or ride, on fairly level ground
// (made level under it), its lot toward a road.
import * as world from './world.js';
import * as venues from './venues.js';
import { SPOTS } from './clubs.js';
import { MAP_ID } from './maps.js';
import { CAMPSITES } from './camp.js';
import { HUBS, WOODS } from './hangouts.js';
import { PEOPLE, BAG } from './people.js';
import { anglers } from './fishing.js';
import { launches } from './boats.js';
import { RAIL } from './railway.js';

export const ROOM_PRICE = { inn: 6, motel: 4 }, SHOWER_PRICE = 1;   // caps

// The town's inn, then the ones out on the roads. `at`: the country a name belongs to (near [x, z]); without it, wherever there
// is room farthest from the others. `put`: stays exactly where it has always been (the road by it was eased a hand's width when a trail joined it).
const NAMES = {
  fells: ['The Sheepfold Inn', 'Fellsway Motel', 'Pickerel Motor Inn', 'The Carriage Road Lodge'],
  paradise: ['The Valley House', 'Paradise Motor Court', 'The Lazy Spoke Lodge', 'Sundown Motel'],
  ridgegap: ['The Gap House', 'Hogback Motor Lodge', 'The Whippoorwill Motel', 'Mill Girl Motor Inn'],
  bridges: ['The Hartwell Inn', 'The Loon Call Motel', 'Kingpost Motor Court', 'Maple Rest Motel'],
  fourwinds: ['Hotel Hollis', { n: 'Gasthof Alpenblick', put: { x: -165, z: -986.5, face: [0, 1] } }, { n: 'Momiji Ryokan', at: [1000, 0] }, { n: 'The Slickrock Motel', at: [0, 1000] }, { n: 'Headlands Motor Inn', at: [-850, 150] }],
  tutorial: ['The Harbour Inn'],
  driftless: ['The Norskedal Hotel', 'Coulee Motel', 'Holstein Motor Lodge', 'The Supper Club Motel'],
  fellsisland: ['The Harbour House', 'Puddingstone Motor Lodge', 'The Ledges Motel', 'Lantern Motor Court'],
  highland: ['The Kilbrae Hotel', 'Heather Bank Guest House', { n: "The Drovers' Inn", put: { x: 66, z: 669, face: [-1, 0] } }, 'Whin Cottage B&B'],
  redwood: ['The Tanbark Hotel', 'Big Tree Motor Lodge', 'The Fogcutter Motel', 'Banana Slug Motor Court'],
  volcano: ['The Port Ember Hotel', 'The Lava Lodge', 'Cinder Cone Motel', 'The Steam Vent Inn'],
  strade: ['Albergo del Corso', 'Pensione Girasole', 'Locanda dei Cipressi', 'Agriturismo Vento'],
  wheelhouse: ['The Sprocket House', { n: 'The Fern Bank Motel', put: { x: 530, z: -20, face: [-1, 0] } }, { n: 'Last Stop Motor Lodge', put: { x: 156, z: 284, face: [0, -1] } }, { n: 'Lantern Motor Inn', put: { x: 88, z: -232, face: [0, -1] } }]   /* by hand: two roads are all the island has left */,
  highflange: ['The Axle Arms', { n: 'The Sundown Motel', at: [-540, 200] }, { n: 'East Shore Motor Lodge', at: [520, 330] }],
  dropout: ['The Half Cab Hotel', { n: 'The Dry Pool Motel', at: [330, 230] }, { n: 'Longsole Motor Lodge', at: [-60, 420] }],
  homespoke: ['The Homespoke Inn', { n: 'Second Sleep Motel', at: [330, 330] }, { n: 'Birch Motor Lodge', at: [600, 300] }],
  fattire: ['The Flotsam Hotel', { n: 'The Snowed Inn', at: [330, -440] }, { n: 'Low Tide Motel', at: [330, 805] }, { n: 'The Coconut Lodge', at: [-470, 260] }],
};
// Walls and roof, by map; [the town's inn, the motels].
const PAINT = {
  fourwinds: [[0x9c4a3a, 0x3f3b38], [0xe9dcc3, 0x3f7d78]], driftless: [[0xb5553f, 0x4a4038], [0xe7ddc6, 0x9b2d2d]], highland: [[0xf0ede4, 0x4b5058], [0xeeeae0, 0x4b5058]],
  redwood: [[0x7a4a32, 0x2f4a3a], [0x8b5a3c, 0x2f4a3a]], volcano: [[0xf1e4c8, 0xa8432f], [0xdfe9e2, 0x2f7d80]], strade: [[0xe3b778, 0xb5633f], [0xdfa86a, 0xb5633f]], fattire: [[0xf4a6a0, 0x2f7d80], [0xf7e3a1, 0x2aa198]],
  wheelhouse: [[0xb5533c, 0x3f4a44], [0xcfe0dc, 0x9c4a34]],
  highflange: [[0xb5533c, 0x3a4448], [0xf0dca8, 0x2f7d78]],
  dropout: [[0xf0c890, 0x2f7d80], [0xf4a6a0, 0x3f6fc0]],
  homespoke: [[0x9c5a44, 0x3f4a44], [0xe8dcc4, 0xa8542f]],
  tutorial: [[0xf2efe6, 0x2f5d8a], [0xf2efe6, 0x2f5d8a]],
};
const PLAIN = [[0xf0eadb, 0x3f4a44], [0xe8dcc4, 0x3f7d78]];

// { name, kind: 'inn' | 'motel', price, x, z: where you stand at the office door, door, face: [x, z] out of the door, side: along the wall,
//   w (along the wall), d, h, at(u, v): a point u along the wall and v out from it, bed: [x, z] where the night is seen from, box }
export const MOTELS = [];
const SHAPE = { inn: { w: 12, d: 7, h: 5.8, lot: 4.5 }, motel: { w: 15, d: 5, h: 3, lot: 5.5 } };

let laid = false;
// herds: where the horses and cows graze (herds.js findHerds), found before any motel stood, so they keep their grass.
export function layMotels(herds = []) {
  if (laid) return MOTELS;
  laid = true;
  const { HALF, PATHS, BUILDINGS, TREES, height, surfaceAt, blocked } = world, town = BUILDINGS.slice(0, 4);
  const [cx, cz] = world.INN_NEAR ?? [town.reduce((s, b) => s + b.x, 0) / town.length, town.reduce((s, b) => s + b.z, 0) / town.length];
  // Every path's legs by 32 m square (each leg in every square within 8 m of it), for how far a point is from the nearest edge.
  const legs = new Map(), key = (i, j) => i * 8192 + j;
  for (const p of PATHS) for (let k = 0; k < p.pts.length - 2; k += 2) {
    const [ax, az, bx, bz] = p.pts.slice(k, k + 4), r = p.half + 8;
    for (let i = Math.floor((Math.min(ax, bx) - r) / 32); i <= Math.floor((Math.max(ax, bx) + r) / 32); i++) for (let j = Math.floor((Math.min(az, bz) - r) / 32); j <= Math.floor((Math.max(az, bz) + r) / 32); j++) {
      const c = legs.get(key(i, j));
      c ? c.push([ax, az, bx, bz, world.halfAt(p, k)]) : legs.set(key(i, j), [[ax, az, bx, bz, world.halfAt(p, k)]]);
    }
  }
  const edge = (x, z) => {                                // metres to the nearest path's edge, or 8 if none is that near
    let best = 8;
    for (const [ax, az, bx, bz, half] of legs.get(key(Math.floor(x / 32), Math.floor(z / 32))) ?? []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t) - half);
    }
    return best;
  };
  // What to keep clear of: [x, z, metres from the plot's middle, on top of the plot's own reach].
  const keep = [], add = (list, r) => { for (const o of list ?? []) if (o) { const x = o.x ?? o[0], z = o.z ?? o[1]; if (isFinite(x) && isFinite(z)) keep.push([x, z, r]); } };
  const line = ([ax, az], [bx, bz], r) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6); for (let i = 0; i <= n; i++) keep.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, r]); };
  for (const list of [world.STASHES, world.PLATES, world.CAPS, world.DROP_SPOTS, world.WEEDS]) add(list, 4.6);   // (as far as the ground is levelled and eased out: putUp)
  add(world.LITTER, 1); add(world.MAILBOXES, 2); add(world.SUMMITS, 10);
  add(world.SIGHTS, 9); add(world.WORKSHOPS, 16); add([world.SPAWN], 12); add([world.STORE, world.POST, world.HELIPAD, world.RULER], 10); add([world.BAR && { x: world.BAR.yard[0], z: world.BAR.yard[1] }], 18);
  add(world.QUIET.map(q => [q[0], q[1]]), 60);          // what a map's story happens at
  add(world.LOOP, 25); add(world.FAR, 25); add(world.GLIDERS, 30); add(world.BOTHIES, 15); add(world.DEADFALL, 6); add(world.MUD, 6); add(world.DIGS, 14); add(world.BERM_SPOTS, 14); add(world.ROLL_SPOTS, 14);
  add(world.SEGMENTS.flatMap(s => [s.pts.slice(0, 2), s.pts.slice(-2)]), 14); add(world.BRIDGES.flatMap(b => [b.a, b.b]), 14); add(world.FERRIES.flatMap(f => [f.a, f.b]), 20); add(world.SKINNIES.map(s => s.a), 14);
  for (const l of world.liftsWere()) { line(l.from, l.to, 8); add([l.from, l.to, l.mid], 25); }   // (and the trees by a late lift's line stand in node only: well clear, a motel is in the same place in both)
  for (const l of RAIL.lines) line([l.pts[0].x, l.pts[0].z], [l.pts.at(-1).x, l.pts.at(-1).z], 6);
  for (const f of world.FLOW) add([f], 45);
  for (const [x0, z0, x1, z1] of world.PLAZAS) for (let x = x0; x <= x1; x += 6) line([x, z0], [x, z1], 4);          // a town's square
  if (world.REPAIRS) add(Object.values(world.REPAIRS).flat(), 8);
  for (const c of venues.COURSES) for (const h of c.holes) line(h.tee, h.basket, 8);
  for (const r of [venues.RANGE, ...venues.WILD_RANGES]) if (r) { for (const c of r.cans) line(r.mat, [c[0], c[2]], 6); if (r.turn) line(r.mat, r.turn, 6); }
  add([venues.KENDAMA, venues.STATION], 25); add(venues.TABLES, 8); add(venues.LOST, 2); add(venues.CATS, 3); add(venues.DEER, 15);
  if (venues.MINIGOLF) add([venues.MINIGOLF], 30);
  add(CAMPSITES, 40); add(HUBS, 14); add(HUBS.flatMap(h => h.bikes), 2); add(WOODS, 25); add(PEOPLE, 6); add([BAG], 4); add(anglers(), 12); add(launches(), 15);
  for (const h of herds) add(h.animals, 6);
  // The shops, ranges and skeet field that go up after these, at spots of their own (clubs.js).
  const club = SPOTS[MAP_ID], ahead = ([x, z, a], d) => [x + Math.sin(a) * d, z + Math.cos(a) * d];
  if (club) { add([club.disc, club.shop], 14); add([ahead(club.skeet, 12)], 36); line(club.near, ahead(club.near, 54), 10); line(club.long, ahead(club.long, 312), 5); }
  const near = new Map();
  for (const k of keep) for (let i = Math.floor((k[0] - 60) / 64); i <= Math.floor((k[0] + 60) / 64); i++) for (let j = Math.floor((k[1] - 60) / 64); j <= Math.floor((k[1] + 60) / 64); j++) near.has(key(i, j)) ? near.get(key(i, j)).push(k) : near.set(key(i, j), [k]);
  // Does one fit with its building's middle at (x, z), facing `face`? How far its ground falls, or Infinity.
  const reach = S => Math.hypot(S.w / 2, (S.d + S.lot) / 2);
  const plot = (S, x, z, face) => ({ side: [face[1], -face[0]], mid: [x + face[0] * S.lot / 2, z + face[1] * S.lot / 2] });
  let trunks = null;                                      // the trees by 32 m square, made only if a map is so wooded it comes to felling
  const treeBy = (x, z) => {
    if (!trunks) { trunks = new Map(); for (const t of TREES) { const k = key(Math.floor(t[0] / 32), Math.floor(t[1] / 32)); trunks.has(k) ? trunks.get(k).push(t) : trunks.set(k, [t]); } }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((trunks.get(key(Math.floor(x / 32) + i, Math.floor(z / 32) + j)) ?? []).some(t => Math.hypot(t[0] - x, t[1] - z) < 1.6)) return true;
    return false;
  };
  const fall = (S, x, z, face, most, fell = false) => {   // fell: trees may stand on it, to be felled
    const { side, mid } = plot(S, x, z, face), R = reach(S);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 40) return Infinity;
    for (const [kx, kz, r] of near.get(key(Math.floor(mid[0] / 64), Math.floor(mid[1] / 64))) ?? []) if (Math.hypot(kx - mid[0], kz - mid[1]) < r + R) return Infinity;
    if (BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + R + 2 && Math.abs(b.z - z) < b.d / 2 + R + 2)) return Infinity;
    let lo = Infinity, hi = -Infinity;
    for (const step of [3, 1]) for (let v = -S.d / 2 - 2; v <= S.d / 2 + S.lot; v += step) for (let u = -S.w / 2 - 2; u <= S.w / 2 + 2; u += step) {
      const px = x + side[0] * u + face[0] * v, pz = z + side[1] * u + face[1] * v, s = surfaceAt(px, pz);
      if (s === 'water' || edge(px, pz) < (v < S.d / 2 + 1 ? 3 : 1.3) || (blocked(px, pz, 0) && !(fell && treeBy(px, pz)))) return Infinity;
      const h = height(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h);
      if (hi - lo > most) return Infinity;
    }
    return hi - lo;
  };
  const put = (kind, name, { x, z, face }) => {
    const S = SHAPE[kind], { side, mid } = plot(S, x, z, face), [wall, tiles] = (PAINT[MAP_ID] ?? PLAIN)[kind === 'inn' ? 0 : 1];
    const box = { x, z, w: face[0] ? S.d : S.w, d: face[0] ? S.w : S.d, h: S.h, color: wall, tiles, roof: kind === 'inn' ? 'gable' : 'low' };
    const at = (u, v) => [x + side[0] * u + face[0] * (S.d / 2 + v), z + side[1] * u + face[1] * (S.d / 2 + v)];
    world.putUp(box, [...mid, reach(S) + 1], (px, pz) => { const dx = px - x, dz = pz - z, u = dx * side[0] + dz * side[1], v = dx * face[0] + dz * face[1]; return Math.abs(u) < S.w / 2 + 1 && v > -S.d / 2 - 1 && v < S.d / 2 + S.lot + 1.2; });   // (a trunk just past the lot would stand in it)
    const office = kind === 'inn' ? 0 : -S.w / 2 + 1.6, door = at(office, 0), stand = at(office, 1.6);
    MOTELS.push({ name, kind, price: ROOM_PRICE[kind], x: stand[0], z: stand[1], door, office, face, side, w: S.w, d: S.d, h: S.h, lot: S.lot, at, bed: at(-3, S.lot - 1), box });
  };
  const FACES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const [first, ...rest] = NAMES[MAP_ID] ?? ['The Town Inn', 'Wayside Motel', 'Roadside Rest'];
  // The town's inn: the nearest spot to the middle of town that fits, its lot with a path within 6 m of it: on ground that falls
  // little across it if there is some close in, then on steeper (cut level), then farther out.
  search: for (const [r0, r1, most] of [[world.INN_NEAR ? 0 : 24, 160, 1.4], [24, 160, 2.8], [160, 420, 1.4], [160, 420, 2.8]]) for (let r = r0; r < r1; r += 4) for (let a = 0, n = Math.max(24, Math.round(r / 3)); a < n; a++) {
    const x = Math.round(cx + r * Math.sin(a / n * 6.2832)), z = Math.round(cz + r * Math.cos(a / n * 6.2832));
    for (const face of FACES) {
      const S = SHAPE.inn, front = edge(x + face[0] * (S.d / 2 + S.lot), z + face[1] * (S.d / 2 + S.lot));
      if (front >= 6 || !(fall(S, x, z, face, most) < Infinity)) continue;
      put('inn', first, { x, z, face });
      break search;
    }
  }
  // The motels: beside the roads and gravel (a dirt trail where a map has too little of either), every 12 m, either side, looked
  // at from the likeliest: each the farthest from town and the ones before it, or the nearest to the country it is named for.
  const spots = [];
  for (const p of PATHS) {
    if (p.half < 1.2 || !['road', 'gravel'].includes(p.surface)) continue;
    let gone = 12;
    for (let k = 0; k < p.pts.length - 2; k += 2) {
      const [ax, az, bx, bz] = p.pts.slice(k, k + 4), len = Math.hypot(bx - ax, bz - az) || 1;
      for (; gone < len; gone += 12) for (const s of [1, -1]) {
        const nx = s * (bz - az) / len, nz = -s * (bx - ax) / len, face = Math.abs(nx) > Math.abs(nz) ? [-Math.sign(nx), 0] : [0, -Math.sign(nz)];
        spots.push({ px: ax + (bx - ax) * gone / len, pz: az + (bz - az) * gone / len, nx, nz, half: world.halfAt(p, k), face });
      }
      gone -= len;
    }
  }
  const S = SHAPE.motel;
  for (const o of rest) {
    const { n, at, put: stay } = typeof o === 'string' ? { n: o } : o;
    if (stay) { put('motel', n, stay); continue; }
    const gap = q => Math.min(Math.hypot(q.px - cx, q.pz - cz) * 1.2, ...MOTELS.map(m => Math.hypot(m.x - q.px, m.z - q.pz)));
    const far = spots.map(q => ({ q, g: gap(q) })), score = o => at ? -Math.hypot(o.q.px - at[0], o.q.pz - at[1]) : o.g;
    // Well apart and on ground that falls little; failing that on steeper; failing that nearer each other,
    // and in thick woods (Fells Island) with the trees on the plot felled.
    let best = null;
    for (const [apart, most, within, fell] of [[0.42, 1.5, at ? 500 : Infinity], [0.42, 2.8, Infinity], [0.26, 2.8, Infinity], [0.42, 2, Infinity, true]]) {
      if (best) break;
      search: for (const { q } of far.filter(o => o.g > HALF * apart && -score(o) < within).sort((a, b) => score(b) - score(a))) for (const off of [1.5, 3.5, 5.5]) {
        const out = q.half + off + S.lot + S.d / 2, x = Math.round(q.px + q.nx * out), z = Math.round(q.pz + q.nz * out);
        if (fall(S, x, z, q.face, most, fell) < Infinity) { best = { x, z, face: q.face }; break search; }
      }
    }
    if (best) put('motel', n, best);
  }
  return MOTELS;
}
// The motel whose door you're at.
export const motelAt = (x, z, r = 4.5) => MOTELS.find(m => Math.hypot(m.x - x, m.z - z) < r) ?? null;
