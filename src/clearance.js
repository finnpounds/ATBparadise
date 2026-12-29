// Nothing grows through what is built. Every rule that clears trees as things are placed asks how near the trunk stands, 2 to 4 m, and a big
// tree's crown reaches 6; and what is laid late clears trunks only, or nothing. So once all of it stands, `clearThings()` (main.js and
// check.mjs, after the last of the late layers) goes over it whole: `built()` is every built thing as boxes, and a tree whose trunk or crown, at
// the size and height it is drawn, reaches into one comes out, and the bushes and plants poking through one with it. No dice, nothing is
// placed or moved. A tree with a race plate nailed to it stays. No rendering.
import { OLD } from './oldline.js';
import * as world from './world.js';
import { TREE, WIDE, TALL } from './treespot.js';
import { MAP_ID } from './maps.js';
import { heliPad } from './floors.js';
import { biomeOf, HOME } from './biomes.js';
import { formOf, REACH } from './flora.js';
import { STATION, TRACK, COURSES, RANGE, WILD_RANGES, KENDAMA, GOLF_SITES } from './venues.js';
import { CAMPSITES } from './camp.js';
import { HUBS } from './hangouts.js';
import { locals } from './locals.js';
import { holes } from './swim.js';
import { RAIL } from './railway.js';
import { MOTELS } from './motels.js';
import { CLUB } from './clubs.js';
import { FIELDS } from './paintball.js';
import { DRAWS, VESSELS, along } from './drawbridges.js';
import { METRO, ENTRANCE } from './metro.js';
import { MACHINES } from './machines.js';
import { BREAKER, WHEEL } from './firstday.js';
import { COZY } from './cozyPlots.js';
import { PLOTS, LAID } from './homePlots.js';
import { runAt, RUN_LONG } from './homeWeather.js';
import { PILES } from './swoops.js';
import { STREET } from './towns.js';
import { PIECE_SIZES } from './ownSizes.js';
import { falls } from './falls.js';
import { facesOf, lineOf } from './railbike.js';
import { launches } from './boats.js';
import { layCarriers } from './carriers.js';
import { wetBoxes } from './wetlands.js';
import { skyBoxes } from './skytown.js';
import { fieldBoxes } from './airfield.js';
import { cableY, HANGS } from './liftlines.js';

const { height, surfaceAt } = world, GAP = 0.25;            // GAP: air left between a tree and a thing, m
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };   // as main.js, which draws them

// How far each kind of tree (world.TREES) reaches from its middle at size 1, [height, reach], a little over main.js's plain shapes to take in
// trees.js's fuller ones: pine, broadleaf, palm (its trunk leans), cactus, cypress. Straight between.
const PROFILES = [
  [[0, 0.3], [2.4, 0.3], [2.5, 1.65], [9.3, 0]],
  [[0, 0.22], [5.3, 0.22], [5.6, 1.1], [6.2, 2.05], [7, 2.6], [7.7, 2.75], [8.4, 2.6], [9.2, 2.05], [9.8, 1.1], [10, 0]],
  [[0, 0.25], [5.4, 0.95], [5.5, 3], [7.7, 3], [7.8, 0]],
  [[0, 0.4], [1.8, 0.4], [1.9, 1.25], [5.5, 1.25], [5.6, 0]],
  [[0, 0.2], [0.9, 0.2], [1.6, 0.7], [3.6, 0.9], [6.4, 0.78], [8.8, 0.42], [10.3, 0]],
];
const reachAt = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const [a, r] = P[i - 1], [b, q] = P[i]; return r + (q - r) * (y - a) / (b - a || 1); } return -1; };
// The farthest it reaches anywhere between two heights.
function reachIn(P, y0, y1) {
  if (y1 < 0 || y0 > P[P.length - 1][0]) return -1;
  let r = Math.max(reachAt(P, Math.max(0, y0)), reachAt(P, y1));
  for (const [y, q] of P) if (y >= y0 && y <= y1 && q > r) r = q;
  return r;
}

// How much room each kind of sight (sightMesh.js, islandSights.js) takes as drawn, [metres out from its middle, metres up]; any other is
// smaller than PLAIN. A tunnel lies in its hill and the drive-through tree is a tree: null.
const PLAIN = [2.4, 3.4], SIGHT = {
  tunnel: null, drivethru: null, bench: [1, 1], signpost: [0.6, 2.6], trailpost: [0.4, 1.4], cairn: [1, 1.6], cross: [0.9, 3.8], stall: [1.7, 2.8], tub: [2.3, 0.9],
  chapel: [4.6, 7], tomb: [4.8, 2.9], statue: [1.3, 3.8], stonetower: [3.9, 10.9], lighthouse: [2.7, 13.9], beachbar: [3.3, 3.7], wreck: [5.6, 3.4], firetower: [2.9, 16.4], gatehouse: [3.2, 5.6],
  broch: [6.8, 9.4], stones: [6.9, 4.2], bigcow: [3.4, 4.8], effigy: [10, 1.5], drivein: [3.9, 5.8], derrick: [4.6, 7.4], bandstand: [2.9, 4.7], soldier: [1.4, 4.2], koi: [1.6, 7.2],
  racers: [2.6, 2.1], bales: [3.2, 2.9], boules: [3, 1.7], windpump: [2.4, 8.9], mill: [3.6, 15.5], balloon: [6, 40], bigwheel: [5, 10.8], dome: [3.8, 6.7], sungate: [4.3, 6.2],
  hoodoo: [3.4, 7], seastack: [11, 37], stumphouse: [3.7, 5.7], treehouse: [2.6, 6.2], donkey: [2.3, 4.5], axe: [1.4, 4.3], wagon: [3.4, 2.2], nessie: [3.4, 3.3], caber: [3.4, 3.5],
  tramshed: [3.3, 3.8], watertower: [2.6, 12.2], handcar: [1.5, 1.9], liftchairs: [3.1, 2.7], whalebone: [2.9, 4.3],
};

// Everything built, as boxes: { k: what it is, x, z, s, c (sine and cosine of the way it faces), hw across, hd along, y0, y1 }.
export function built() {
  const out = [];
  const add = (k, x, z, a, hw, hd, y0, y1) => { if (Number.isFinite(x + z + y0 + y1)) out.push({ k, x, z, s: Math.sin(a), c: Math.cos(a), hw, hd, y0, y1 }); };
  const stand = (k, x, z, a, hw, hd, up) => { const y = height(x, z); add(k, x, z, a, hw, hd, y - 1, y + up); };       // one standing on the ground
  // `v` along the way it faces and `u` to its right, from (x, z).
  const off = (x, z, a, u, v) => [x + Math.sin(a) * v + Math.cos(a) * u, z + Math.cos(a) * v - Math.sin(a) * u];
  const by = (k, x, z, a, u, v, hw, hd, up) => stand(k, ...off(x, z, a, u, v), a, hw, hd, up);
  const run = (k, [ax, az], [bx, bz], hw, y, up, down = 1) => {             // a deck from a to b, its height at each end given, in 4 m lengths
    const len = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 4));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, yy = y[0] + (y[1] - y[0]) * t; add(k, ax + (bx - ax) * t, az + (bz - az) * t, a, hw, len / n / 2, yy - down, yy + up); }
  };

  // The rest of what stands about a town of our own (ownBuildings.js PIECES): lamps, poles and their wires, walls, rails, rocks. The numbers are how it is drawn
  // (townhouses.js, publicMesh.js). Flowers, heather and swamps grow among the trees; a great oak's crown may meet its neighbours', its trunk may not.
  const SOLID_UP = { boulders: 1.4, boulderPile: 3, badlandRidge: 3.5, greatOak: 5, picnicTable: 0.9 };
  function piece(k, x, z, a, o) {
    if (k === 'lampposts') for (const [px, pz, yaw = 0] of o.points) by('lamp', px, pz, yaw, 0, 0.35, 0.35, 0.65, 4.3);
    else if (k === 'poles') o.points.forEach(([px, pz], i) => {
      stand('pole', px, pz, 0, 0.25, 0.25, 9);
      const q = o.points[i + 1]; if (!q) return;
      const g = [height(px, pz), height(...q)], n = Math.max(1, Math.ceil(Math.hypot(q[0] - px, q[1] - pz) / 4)), way = Math.atan2(q[0] - px, q[1] - pz), long = Math.hypot(q[0] - px, q[1] - pz);
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, y = g[0] + (g[1] - g[0]) * t, sag = long * 0.03 * 4 * t * (1 - t); add('wire', px + (q[0] - px) * t, pz + (q[1] - pz) * t, way, 1.1, long / n / 2, y + 6.2 - sag, y + 8.6); }
    });
    if (k === 'poles') for (const b of world.BUILDINGS) if (b.own && b.face) {          // and the wire from the nearest pole down to each house, at the right end of its front (townhouses.js)
      const [fx, fz] = b.face, across = fx ? b.d : b.w, deep = fx ? b.w : b.d, hx = b.x + fx * deep / 2 + fz * (across / 2 - 0.5), hz = b.z + fz * deep / 2 - fx * (across / 2 - 0.5);
      const p = o.points.reduce((m, q) => Math.hypot(q[0] - hx, q[1] - hz) < Math.hypot(m[0] - hx, m[1] - hz) ? q : m), long = Math.hypot(hx - p[0], hz - p[1]); if (long > 40) continue;
      const g = [height(p[0], p[1]) + 6.4, height(hx, hz) + 5], n = Math.ceil(long / 3), way = Math.atan2(hx - p[0], hz - p[1]);
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, y = g[0] + (g[1] - g[0]) * t; add('wire', p[0] + (hx - p[0]) * t, p[1] + (hz - p[1]) * t, way, 0.6, long / n / 2, y - 1, y + 0.4); }
    }
    if (k === 'stoneWall' || k === 'splitRail' || k === 'fence') { const P = o.points ?? o.line; for (let i = 1; i < P.length; i++) run('wall', P[i - 1], P[i], k === 'stoneWall' ? 0.3 : 0.12, [height(...P[i - 1]), height(...P[i])], 1.1); }
    else if (k === 'hayBales') stand('hay', x, z, a, 1.8, 1.4, 2.4);
    else if (k === 'topFlags') stand('flags', x, z, a, (o.wide ?? 6) / 2, 0.4, 4);
    else if (k === 'busSign' || k === 'orchardLadder') stand('sign', x, z, a, 0.35, 0.35, 2.6);
    else if (PIECE_SIZES[k]?.solids) { for (const q of PIECE_SIZES[k].solids) by('piece', x, z, a, q.x, q.z, q.w / 2, q.d / 2, q.h); }
    else if (PIECE_SIZES[k]) by('piece', x, z, a, 0, k === 'lakeDock' ? PIECE_SIZES[k].d / 2 : 0, PIECE_SIZES[k].w / 2, PIECE_SIZES[k].d / 2, PIECE_SIZES[k].h ?? 1.2);
    if (SOLID_UP[k]) for (const [sx, sz, w, d, yaw] of o.solids ?? []) stand('rocks', sx, sz, yaw, w / 2, d / 2, SOLID_UP[k]);
  }

  for (const b of world.BUILDINGS) {
    const y = height(b.x, b.z), top = y + b.h, w = b.w / 2, d = b.d / 2;
    if (b.round) { const r = b.w / 2 * 0.95; add('building', b.x, b.z, 0, r, r, y - 1, top + (b.round === 'silo' ? r * 0.7 : b.h * 0.4)); add('building', b.x, b.z, 0, r / 2, r / 2, top, y + (b.round === 'silo' ? b.h + r : b.h * 1.8 + 1.4)); continue; }
    add('building', b.x, b.z, 0, w, d, y - 1, top);
    const gable = b.roof === 'gable', rise = gable ? b.h * 0.55 : b.roof === 'low' ? 1.3 : b.roof === 'flat' ? 0.8 : b.h * 0.5, long = b.w >= b.d;  // the roof, in four slabs that narrow
    for (let i = 0; i < 4; i++) { const f = 1 - i / 4; add('building', b.x, b.z, 0, (gable && long ? 1 : f) * (w + 0.6), (gable && !long ? 1 : f) * (d + 0.6), top - 0.1 + rise * i / 4, top + rise * (i + 1) / 4); }
    if (b.porch || b.front) {                                                // its porch, or its awning and sign, on the side toward the path
      const [alongX, s] = world.facing(b);
      if (!alongX) add('building', b.x + s * (w + 1.3), b.z, 0, 1.4, d - 0.4, y - 1, y + 3); else add('building', b.x, b.z + s * (d + 1.3), 0, w - 0.4, 1.4, y - 1, y + 3);
    }
  }
  for (const [k, x, z, a = 0, o = {}] of world.PIECES) if (PLOTS[k] && !LAID[k]) { const S = PLOTS[k](o); stand('plot', x, z, a, S.w / 2 + 0.3, S.d / 2 + 0.3, 2.6); for (const q of S.open ?? []) by('plot', x, z, a, ...q, 2.6); }        // a pool, a garden, a hedge (homePlots.js); lanterns hang from the trees
  for (const [k, x, z, a = 0, o = {}] of world.PIECES) if (!PLOTS[k]) piece(k, x, z, a, o);
  for (const b of OLD.boxes) add('old railway', b.x, b.z, b.a, b.hw, b.hd, b.y0, b.y1);        // the old line's bakery, bathhouse and signal box (oldline.js)
  for (const b of COZY.boxes) add('cozy', b.x, b.z, b.a, b.hw, b.hd, b.y0, b.y1);        // the sauna, the balloon's field and the rest (cozyPlots.js)
  for (const w of world.WORKSHOPS) {
    stand('shop', w.x + 4, w.z, 0, 0.6, 0.9, 6.2);                           // its flag
    for (const p of [w.keeper, w.stand, w.parked]) if (p) stand('shop', p[0], p[1], 0, 0.9, 0.9, 2);
  }
  if (world.GARAGE?.shed) for (const p of Object.values(world.GARAGE.shed)) if (Array.isArray(p)) stand('garage', p[0], p[1], 0, 1, 1, 2);
  if (TREE) stand('skilltree', TREE.x, TREE.z, TREE.face, WIDE / 2 + 0.2, 0.5, TALL + 0.6);
  if (world.BAR) for (const p of world.BAR.poles) stand('bar', p[0], p[1], 0, 0.15, 0.15, 4);
  if (world.BAR) for (const p of world.BAR.tables) stand('bar', p[0], p[1], p[2], 1, 0.8, 1);
  // Lamps with lights strung over the road between them (townMesh.js), and what stands along a town's street (cityMesh.js).
  for (const [x1, z1, x2, z2] of world.LAMPS) { for (const [x, z] of [[x1, z1], [x2, z2]]) stand('lamp', x, z, 0, 0.3, 0.3, 4.9); run('lights', [x1, z1], [x2, z2], 0.3, [height(x1, z1) + 3, height(x2, z2) + 3], 1.8, 1.2); }
  for (const [kind, r, up] of [['lamps', 0.35, 4.4], ['clocks', 0.5, 4.2], ['posters', 0.8, 3.3], ['tables', 0.9, 2.6], ['benches', 0.8, 1], ['tubs', 0.5, 1.2], ['racks', 0.8, 1], ['pots', 0.3, 0.9]]) for (const q of STREET[kind]) stand('street', q[0], q[1], 0, r, r, up);
  for (const [x, z, r] of STREET.fountains) stand('street', x, z, 0, r, r, 2.4);
  for (const [, x, z, yaw = 0] of STREET.props) stand('street', x, z, yaw, 0.9, 0.9, 2);
  for (const m of MOTELS) {
    const a = Math.atan2(...m.face), hw = m.w / 2;
    by('motel', m.x, m.z, a, 0, 0.9 - (m.x - m.door[0]) * m.face[0] - (m.z - m.door[1]) * m.face[1], hw, 1, 2.9);
    for (const s of [-1, 1]) { const x = m.box.x + m.face[0] * (m.d / 2 + m.lot - 0.4) + m.side[0] * s * (hw - 0.5), z = m.box.z + m.face[1] * (m.d / 2 + m.lot - 0.4) + m.side[1] * s * (hw - 0.5); if (s > 0) stand('motel', x, z, a, 0.3, 1.6, 5.9); }
  }

  // Getting about: the stations, the railway, the far stations and ferries, the lifts, the metro, the bridges.
  if (STATION) { const { x, z, facing: a } = STATION; if (STATION.depot) by('station', x, z, a, -4, 0.8, 1.6, 0.5, 1.5); else { const west = world.REPAIRS ? 44 : TRACK / 2 + 0.6; by('station', x, z, a, (TRACK / 2 + 0.6 - west) / 2, 6.4, (TRACK / 2 + 0.6 + west) / 2, 1.6, 3.8); by('station', x, z, a, 0, 2.7, 10, 1.9, 3.2); } }
  for (const h of world.LOOP) if (h.shelter) stand('halt', ...h.shelter, 4.4, 2, 3.6); else if (!h.end) by('halt', h.x, h.z, h.face, 0, -4, RAIL.lines.some(l => l.halt === h.name) ? 4.6 : 7, RAIL.lines.some(l => l.halt === h.name) ? 2.6 : 3.1, 3.3);
  for (const l of RAIL.lines) for (let i = 0; i < l.pts.length; i++) {
    const p = l.pts[i], left = (l.pts.length - 1 - i) * 4;
    if (p.kind !== 'tun') add('railway', p.x, p.z, l.heading, left < 36 ? 4.6 : 2.3, 2.1, p.y - 1.3, p.y + 4.6);
  }
  for (const l of RAIL.lines) for (const q of l.piers) stand('railway', q.x, q.z, l.heading, 1.1, 0.7, q.y - q.g);
  if (RAIL.hub) { const { x, z, y } = RAIL.hub; add('railway', x, z, 0, 8.4, 8.4, height(x, z) - 1, y + 5.6); add('railway', x + 9.5, z + 9.5, 0, 1.6, 1.6, height(x, z) - 1, y + 4); }
  for (const h of world.FAR) {
    by('far', h.x, h.z, h.face, 1.5, -1.2, 1, 0.3, 2.6);
    if (h.kind !== 'dock') { by('far', h.x, h.z, h.face, 0, -8, 5.7, 5.7, 3.4); continue; }
    let dir = 0, near = Infinity;                                            // the way to the water, as main.js's `dock` finds it
    for (let k = 0; k < 32; k++) { const t = k * Math.PI / 16; let d = 0; while (d < 60 && surfaceAt(h.x + Math.sin(t) * d, h.z + Math.cos(t) * d) !== 'water') d++; if (d < near) { near = d; dir = t; } }
    const y = height(h.x, h.z), at = v => off(h.x, h.z, dir, 0, v), end = near + 12;
    by('far', h.x, h.z, dir, -2.4, 0, 1.3, 1, 2.7);
    run('far', at(6), at(end), 1.7, [y, y], 1.3); add('far', ...at(end + 2.5), dir, 5, 2.6, y - 1, y + 1.3);
    add('far', ...at(end + 9), dir, 11, 3.4, y - 3, y + 8);                   // the boat along its head
  }
  for (const f of world.FERRIES) {                                           // the docks, and the way the boat goes between them
    const a = f.a, b = f.b, y = Math.max(height(...a), height(...b));
    run('ferry', a, b, 1.9, [y, y], 3.4, 2);
  }
  for (const [x, z, a, hw, hd, up] of [...skyBoxes(), ...fieldBoxes()]) stand('valve', x, z, a, hw, hd, up);
  for (const [x, z, a, hw, hd, up] of wetBoxes()) stand('wetlands', x, z, a, hw, hd, up);
  for (const c of layCarriers()) {                                            // the rafts and wires over water, the way they go (carriers.js)
    for (let s = 0; s < c.len; s += 6) { const p = c.at(s), q = c.at(s + 6); run('carrier', [p.x, p.z], [q.x, q.z], c.kind === 'steamer' ? 1.9 : 1.4, [p.y, q.y], 3.7, 0.6); }
    for (const e of c.ends) add('carrier', e.x, e.z, 0, 2, 2, e.y - 1, e.y + 5);
  }
  for (const l of world.LIFTS) {
    const kind = world.liftKind(l), a = Math.atan2(l.ux, l.uz);
    if (kind === 'cable') continue;
    for (const s of l.stops) { const y = s.y, tall = (l.towers.find(t => t.station && Math.hypot(t.x - s.x, t.z - s.z) < 1)?.tall ?? 3) + 1.6; if (kind === 'gondola') add('lift', s.x, s.z, a, 7, 5.2, y - 1, y + tall); else { add('lift', s.x, s.z, a, 5.1, 3.6, y - 1, y + (kind === 'tbar' ? 2.8 : tall)); } }
    if (HANGS[kind]) for (let m = 2; m < l.len; m += 4) { const y = cableY(l, m / l.len); add('chairs', l.from[0] + l.ux * m, l.from[1] + l.uz * m, a, world.lookOf(l).across + 0.7, 2, y - HANGS[kind], y + 0.4); }      // the chairs and what hangs from them, all the way up
    for (const t of l.towers) add('lift', t.x, t.z, a, kind === 'gondola' ? 2.6 : 1.8, 0.4, t.y + t.tall - 0.8, t.y + t.tall + 0.8), add('lift', t.x, t.z, a, 0.35, 0.35, t.y - 1, t.y + t.tall);
  }
  for (const s of METRO.stations) stand('metro', s.x, s.z, s.yaw, ENTRANCE.w / 2 + 0.7, ENTRANCE.d / 2 + 0.8, 3.8);
  for (const l of METRO.lines) for (const p of l.pts) if (p.kind === 'open' || p.kind === 'mouth') add('metro', p.x, p.z, p.heading ?? 0, p.kind === 'mouth' ? 4 : 2.2, 2.2, p.y - 1.2, p.y + (p.kind === 'mouth' ? 6.1 : 3.8));   // out in the open, and the stone galleries at its two mouths
  for (const p of METRO.piers) add('metro', p.x, p.z, p.heading, 1.9, 0.9, p.ground - 1, p.y);
  for (const b of new Set([...world.BRIDGES, ...world.CROSSINGS])) {          // one still to be mended is only among the crossings
    const covered = !b.style, a = b.heading;
    run('bridge', b.a, b.b, b.w / 2 + (covered ? 0.7 : 0.4), [b.ya, b.yb], covered ? 5.4 : b.style === 'truss' ? 3 : b.style === 'cable' ? 3.6 : b.high ? 2 : 1.4, b.high ? 0.7 + (b.sag ?? 0) : 0.8);
    if (b.style === 'cable') for (const [q, y, e] of [[b.a, b.ya, -1], [b.b, b.yb, 1]]) { add('bridge', ...q, a, b.w / 2 + 0.4, 0.4, y - 1, y + 3.7 + b.len * 0.03); by('bridge', ...q, a, 0, e * 2.7, b.w / 2 + 0.4, 2.7, 3); }   // its towers, and the stays behind them
    if (b.style === 'span') for (const t of [0.22, 0.78]) { const x = b.a[0] + (b.b[0] - b.a[0]) * t, z = b.a[1] + (b.b[1] - b.a[1]) * t; add('bridge', x, z, a, b.w / 2 + 1.6, 1, b.ya - 2, b.ya + 25); }
  }
  for (const D of DRAWS) if (D.kind === 'bascule') run('bridge', D.br.a, D.br.b, D.br.w / 2 + 1.3, [D.br.ya, D.br.yb], 14, 1);        // the cables down from its towers to the banks
  if (world.RAILBIKE) { const line = lineOf(world.RAILBIKE.line); for (let q = 1; q < line.len; q += 2) { const p = line.at(q); add('railbike', p.x, p.z, p.a, 1.1, 1.1, p.y - 0.3, p.y + 2.4); } }      // its rails, and a rider on them
  if (world.RAILBIKE) for (const f of facesOf(world.RAILBIKE.canyon)) {     // and its quarry's walls of cut stone (buildQuarry), up to the rim they are built to; what grows on top of them stays
    const at = d => height(f.x + f.ox * d, f.z + f.oz * d, false); add('quarry', f.x + f.ox * 6, f.z + f.oz * 6, Math.atan2(f.ox, f.oz), f.wide * 0.65, 6, at(0) - 2, Math.max(at(10), at(14)) - 0.6);
  }
  for (const f of falls()) for (const [, P] of f.threads) for (let i = 1; i < P.length; i++) add('waterfall', (P[i - 1][0] + P[i][0]) / 2, (P[i - 1][2] + P[i][2]) / 2, Math.atan2(f.dx, f.dz), 0.4, Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]) / 2 + 0.1, P[i][1] - 0.1, P[i - 1][1] + 0.2);
  for (const D of DRAWS) if (D.reach) {                                      // the lane its boats come down
    const V = VESSELS[D.boat], [x, z] = along(D, D.lane), nx = Math.cos(D.br.heading), nz = -Math.sin(D.br.heading), at = v => [x + nx * v, z + nz * v], y = D.br.water;
    run('boats', at(D.reach[0] - V.len / 2), at(D.reach[1] + V.len / 2), 2, [y, y], V.tall);
  }

  // Things to see, play and stop at.
  for (const s of world.SIGHTS) {
    const size = s.size || 1;
    if (s.k === 'torii') { for (const [x, z, a] of [[s.x, s.z, s.a], ...s.more || []]) stand('sight', x, z, a, s.w / 2 + 0.9, 0.35, 4.4); continue; }
    if (s.k === 'arch') { const b = s.big || 1; stand('sight', s.x, s.z, s.a, (s.w + 1.4) / 2 + 2.3 * b, 1.3 * b, 6.2 * b + 0.6); continue; }
    if (s.k === 'skijump') { for (let v = -17; v <= 17; v += 2) { const [x, z] = off(s.x, s.z, s.a, 0, v); add('sight', x, z, s.a, 1.7, 1, height(x, z) - 1, height(s.x, s.z) + (v < -14 ? 19.4 : 17.4 - (v + 17) * 0.565)); } continue; }
    if (s.k === 'mill') add('sight', ...off(s.x, s.z, s.a, 0, 3.9 * size), s.a, 7.5 * size, 0.7 * size, height(s.x, s.z) + 6 * size, height(s.x, s.z) + 22 * size);   // its sails
    const q = s.k in SIGHT ? SIGHT[s.k] : PLAIN;
    if (q) { const r = Math.min(q[0], s.on ? (s.w ?? 4) / 2 + 1.5 : 99) * size; stand('sight', s.x, s.z, s.a, r * 0.9, r * 0.9, q[1] * size); }
  }
  for (const t of world.TOWERS) if (t.k === 'walltower') stand('tower', t.x, t.z, t.a, t.T.w + 0.1, t.T.w + 0.1, t.T.top + 2);
  // A sprint's ends keep the air the old gates took up, so that no tree comes back.
  for (const s of world.SEGMENTS) { const p = s.pts, n = p.length; for (const i of [0, n - 4]) stand('gate', p[i], p[i + 1], Math.atan2(p[i + 2] - p[i], p[i + 3] - p[i + 1]), 2.5, 0.3, 4.9); }
  for (const s of world.SUMMITS) stand('summit', s.x, s.z, 0, 0.6, 0.6, 1.7);
  for (const l of world.GLIDERS) { by('glider', l.x, l.z, l.out, 0, 4.5, 1.8, 3.2, 1.6); by('glider', l.x, l.z, l.out, 2.6, -0.8, 5.2, 1.8, 3.2); by('glider', l.x, l.z, l.out, -2.6, 0.5, 0.3, 0.8, 4.2); }
  const pad = heliPad(); if (pad) by('helipad', pad.x, pad.z, 0, 0, 0, 5.7, 5.7, 3.4);
  for (const h of holes()) {
    const [tx, tz] = h.trunk, [ax, ay, az] = h.anchor, a = Math.atan2(ax - tx, az - tz), y = height(tx, tz);
    add('swing', (tx + ax) / 2, (tz + az) / 2, a, 0.9, Math.hypot(ax - tx, az - tz) / 2 + 0.9, y - 0.5, ay + 1.4);
    stand('swing', h.x, h.z, h.yaw, 0.7, 0.8, h.y - h.ground + 0.3);
  }
  for (const f of FIELDS) { stand('paintball', f.x, f.z, f.a, f.c.hx + 1.1, f.c.hz + 1.1, 3.2); if (f.sign) stand('paintball', f.sign.x, f.sign.z, f.a, 2.4, 2.4, 3); }   // and its sign, table and cooler
  for (const g of GOLF_SITES) by('golf', g.x, g.z, g.yaw, 0, g.length / 2, g.width / 2, g.length / 2, 2.4);
  for (const c of COURSES) for (const h of c.holes) { stand('disc golf', ...h.tee, Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), 1.2, 1.6, 2.2); stand('disc golf', ...h.basket, 0, 0.45, 0.45, 2.2); }
  for (const r of [RANGE, ...WILD_RANGES].filter(Boolean)) {
    stand('range', ...r.mat, r.facing, 1.1, 1.1, 2.3);
    for (const [x, , z] of r.cans) stand('range', x, z, r.facing, 0.4, 0.4, 1.6);
    const [x, , z] = r.cans.at(-1); by('range', x, z, r.facing, 0, 3, 2.5, 0.6, 1.7);   // the bank behind the farthest
  }
  for (const m of [CLUB.long, CLUB.near].filter(Boolean)) { stand('club', ...m.mat, m.facing, 1.7, 1.7, 2.5); for (const t of m.gongs ?? m.butts) by('club', t.x, t.z, m.facing, 0, 0.8, 1.7, 1.5, 2.1); }
  if (CLUB.skeet) for (const [h, up] of [[CLUB.skeet.high, 4.1], [CLUB.skeet.low, 2.3]]) stand('club', ...h, CLUB.skeet.facing, 1.4, 1.4, up);
  if (KENDAMA) stand('bench', KENDAMA.x, KENDAMA.z, KENDAMA.facing, 1, 0.5, 1);
  for (const c of CAMPSITES) stand('camp', c.x, c.z, c.facing, 2.4, 2.4, 1.6);
  for (const p of PILES) for (const [x, z, w, d, a] of p.boxes) stand('boulders', x, z, a, w / 2, d / 2, 4 * p.size);
  for (const b of world.BOTHIES) stand('bothy', b.x, b.z, 0, 1.5, 1.5, 2);
  for (const h of HUBS) for (const [x, z, a] of h.logs ?? []) stand('fire', x, z, a, 1.1, 0.35, 0.7);
  for (const m of MACHINES) for (const p of Object.values(m.spots)) stand('machine', p.x, p.z, p.yaw, 0.7, 0.5, 2.2);
  for (const q of [BREAKER, WHEEL].filter(Boolean)) stand('lift works', q.x, q.z, q.yaw, 1.2, 1.1, 2.3);   // the little lift's breaker and its wheel, and room to stand at them
  for (const m of world.MAILBOXES) stand('mailbox', m.x, m.z, m.yaw, 0.45, 0.45, 1.6);
  for (const s of world.STASHES) stand('stash', s.x, s.z, 0, 0.4, 0.4, 2.9);      // and the marker turning over it
  for (const p of world.PLATES) { const y = height(p.x, p.z); add('plate', p.x, p.z, p.facing, 0.25, 0.25, y + 0.7, y + 1.8); }
  for (const s of world.DROP_SPOTS) stand('drop', s.x, s.z, 0, 0.4, 0.4, 2.9);
  for (const a of locals()) stand('local', a.x, a.z, 0, 0.5, 0.5, 2);
  if (MAP_ID === 'homespoke') for (let s = 6; s < RUN_LONG; s += 12) { const q = runAt(s); stand('sled run', q.x, q.z, q.face, 2.9, 6.5, 2.4); }        // the snow day's sledding (homeWeather.js)
  if (MAP_ID === 'bridges') stand('telephone', 445.6, -619.4, Math.PI, 1.4, 2.6, 2.4);        // Story mode's on the bank by the Long Plank (year/places.js), and where you stand at it
  return out;
}

const SQ = 16;
// What of `list` (built, above) is within `far` metres of a spot, looked up by square.
function lookUp(list, far) {
  const squares = new Map(), key = (i, j) => i * 4096 + j;
  for (const b of list) {
    const r = Math.hypot(b.hw, b.hd) + far;
    for (let i = Math.floor((b.x - r) / SQ); i <= Math.floor((b.x + r) / SQ); i++) for (let j = Math.floor((b.z - r) / SQ); j <= Math.floor((b.z + r) / SQ); j++) { const k = key(i, j); squares.has(k) ? squares.get(k).push(b) : squares.set(k, [b]); }
  }
  return (x, z) => squares.get(key(Math.floor(x / SQ), Math.floor(z / SQ)));
}
// Metres from a spot to a box on the ground, 0 inside it.
const away = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return Math.hypot(Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hw), Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hd)); };

// Whether nothing built is within r metres of a spot (forage.js): asked of one list, made when it is first wanted after everything stands.
export function openGround(r) { const near = lookUp(built(), r); return (x, z) => !near(x, z)?.some(b => away(b, x, z) < r); }
// A tree as it is drawn: its profile, how wide and how tall it is to that, and its foot.
function sizeOf(t) {
  const [x, z, size, kind] = t, y = height(x, z), bio = kind > 1 ? null : HOME ?? biomeOf(x, z, y);
  return { P: REACH[formOf(t)] ?? PROFILES[kind], y, w: size * (bio?.wide ?? 1), h: size * (0.85 + 0.4 * speckle(z, x)) * (bio?.tall ?? 1) };
}
// What a tree reaches into: the first thing in `list`, or undefined. `slack` metres of its reach are let off (check.mjs).
export function treeIn(t, list, slack = -GAP) {
  const [x, z, size] = t, far = 3 * size * 1.4 + GAP;
  if (!list.some(b => away(b, x, z) < far)) return undefined;
  const { P, y, w, h } = sizeOf(t);
  return list.find(b => { const r = reachIn(P, (b.y0 - y + 0.15) / h, (b.y1 - y + 0.15) / h); return r >= 0 && away(b, x, z) < r * w - slack; });
}
// Where a race plate hangs on its tree, as [how high, how far out from its own place]: where a rider looks, or lower where that tree's leaves come down over it, or
// out at the tips of the branches where they come down to the ground (a spruce).
export function plateAt(p) {
  const t = holds(p); if (!t) return [1.5, 0];
  const { P, w, h } = sizeOf(t), fx = Math.sin(p.facing), fz = Math.cos(p.facing);
  for (let out = 0; out < 3; out += 0.1) { const d = Math.hypot(p.x + fx * out - t[0], p.z + fz * out - t[1]); for (let up = 1.5; up > 0.5; up -= 0.1) if (reachIn(P, (up - 0.15) / h, (up + 0.2) / h) * w < d + 0.12) return [up, out]; }
  return [1.5, 0];
}
// The tree a plate is nailed to: the nearest. Only that one is kept for it, another whose leaves come down over the plate is not.
const holds = p => world.TREES.reduce((m, t) => { const d = Math.hypot(p.x - t[0], p.z - t[1]); return d < m[0] ? [d, t] : m; }, [1.5, null])[1];
const nailing = () => { const kept = new Set(world.PLATES.map(holds)); return t => kept.has(t); };
// How far out a tree is drawn at each height: (metres over its foot) => metres from its middle, under 0 past its top (sightlines.js).
export function crownOf(t) {
  const { P, y, w, h } = sizeOf(t);
  return { y, tall: P[P.length - 1][0] * h, wide: Math.max(...P.map(q => q[1])) * w, at: up => up < 0 ? w * P[0][1] : reachAt(P, up / h) * w };
}

// A boulder a tree's trunk comes up through (as main.js draws it: a ball 1.15 r out, its middle a third of its height up). One lying against a tree is as it should be.
function inRock() {
  const squares = new Map(), key = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8);
  for (const r of world.ROCKS) if (r[3] > 0.5) for (const i of [-3, 3]) for (const j of [-3, 3]) { const k = key(r[0] + i, r[1] + j); (squares.get(k) ?? squares.set(k, new Set()).get(k)).add(r); }
  return (x, z) => { for (const r of squares.get(key(x, z)) ?? []) if (Math.hypot(r[0] - x, r[1] - z) < Math.min(3, r[2] * 0.85)) return true; return false; };
}

// What finds its own place by the trees there are, so it is asked for once the rest is cleared: the canoes on the banks, and what hangs along a trail from its trees
// and posts (Lantern Wood's lanterns). The trees that hold those up stay.
function hung() {
  const boxes = [], hosts = [];
  for (const [k, , , , o = {}] of world.PIECES) if (k === 'lanternWood') for (const s of LAID[k](world, o)) {
    if (s.kind === 'cord') { hosts.push(s.a, s.b); for (let i = 1; i < 12; i++) { const t = i / 12, x = s.a[0] + (s.b[0] - s.a[0]) * t, z = s.a[1] + (s.b[1] - s.a[1]) * t, y = height(s.x, s.z); boxes.push({ k: 'lantern', x, z, s: 0, c: 1, hw: 0.25, hd: 0.25, y0: y + 2, y1: y + 3.8 }); } }
    else { hosts.push([s.x, s.z]); const x = s.x + s.n[0] * 0.8, z = s.z + s.n[1] * 0.8, y = height(x, z); boxes.push({ k: 'lantern', x, z, s: 0, c: 1, hw: 0.3, hd: 0.3, y0: y + 1.4, y1: y + 3 }); }
  }
  for (const { canoe: [x, z, a] } of launches()) { const y = height(x, z); boxes.push({ k: 'canoe', x, z, s: Math.sin(a), c: Math.cos(a), hw: 0.6, hd: 2.5, y0: y, y1: y + 1 }); }
  return { boxes, host: t => hosts.some(h => Math.hypot(h[0] - t[0], h[1] - t[1]) < 0.3) };
}

// lairs: where the island's legendary animals stand (legends.js), [{ x, z, h }].
export function clearThings(lairs = []) {
  const list = built(), rock = inRock(), nailed = nailing(), felled = {};
  for (const l of lairs) { const y = height(l.x, l.z); list.push({ k: 'legend', x: l.x, z: l.z, s: 0, c: 1, hw: 0.9, hd: 0.9, y0: y, y1: y + l.h + 0.3 }); }
  const near = lookUp(list, 7), out = k => { felled[k] = (felled[k] ?? 0) + 1; return true; };
  world.clearTrees((x, z, t) => { if (nailed(t)) return false; const l = near(x, z), b = l && treeIn(t, l); return b ? out(b.k) : rock(x, z) && out('boulder'); });
  const { boxes, host } = hung(), by = lookUp(boxes, 7);
  if (boxes.length) world.clearTrees((x, z, t) => { const l = by(x, z); return !!l && !host(t) && !nailed(t) && !!treeIn(t, l) && out(treeIn(t, l).k); });
  // What grows low: out where its middle is in something that stands there, or it reaches a hand into it.
  const low = (plants, thin, short) => {
    let n = 0;
    for (const p of plants) {
      const [wide, tall] = p[3] === 10 ? [1.1, 3] : [thin, short];       // 10: a small tree (flora.js ROLES)
      const l = near(p[0], p[1]); if (!(l && l.some(b => away(b, p[0], p[1]) < p[2] * wide * 0.8 && ((y) => b.y0 < y + p[2] * tall && b.y1 > y)(height(p[0], p[1]))))) plants[n++] = p;
    }
    const gone = plants.length - n; plants.length = n; return gone;
  };
  return { felled, bushes: low(world.BUSHES, 0.6, 0.72), plants: low(world.PLANTS, 0.4, 0.6) };
}
// The trees still in something, for check.mjs: [the tree, what it is in].
export function grownIn() {
  const near = lookUp(built(), 7), nailed = nailing();
  return world.TREES.map(t => { const l = near(t[0], t[1]); return [t, l && treeIn(t, l, 0)]; }).filter(([t, b]) => b && !nailed(t));
}
