// The disc shop and the shooting club (Finn, 2026-12-21: "little shops like in certain parts of the map are like disc shops, or ...
// BB gun slingshot stores. They just kind of look like gun stores ... a long distance rifle or two, maybe a bow and arrow ... skeet
// shooting"). Where they go on each map; no rendering (clubgames.js draws and runs them). Every map but the starting island has one of
// each, out in the country:
//   CLUB.disc   a disc shop by a path near a disc golf course: { name, x, z (where you stand), door, face, box, course }
//   CLUB.shop   the shooting shop, the same way, and round it
//   CLUB.long   the long range: { mat, facing, gongs: [{ x, y, z, dist, r }] }, steel hung 50 m out to 200 and more
//   CLUB.near   the archery butts and pop-up targets on one lane: { mat, facing, butts: [...], pops: [...] }
//   CLUB.skeet  a skeet field: { x, z (where the clays cross), y, facing (out), high, low (the houses), stations: [8 of [x, z]] }
// layClubs() is called once, after everything else on the map (main.js and check.mjs, after the railway), with its own dice and
// keeping off all of it, so nothing placed moved. Trees standing in a lane or on the skeet field are taken out, as under the late lifts.
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { COURSES, RANGE, WILD_RANGES, KENDAMA, TABLES, MINIGOLF, GEESE, DEER, CATS, LOST, STATION } from './venues.js';
import { HUBS, WOODS } from './hangouts.js';
import { CAMPSITES } from './camp.js';
import { PEOPLE } from './people.js';
import { RAIL } from './railway.js';
import { MOTELS } from './motels.js';
import { clayPath, CLAY, patternAt, launch, step, sightIn, holdover, passBy } from './throws.js';
import { PELLETS, RIFLES } from './gear.js';

const NAMES = {   // [disc shop, shooting shop]
  fells: ['Sheepfold Disc Supply', 'Spot Pond Rod & Gun'], paradise: ['Hyzer Heaven Discs', 'Old Baldy Gun & Bow'],
  ridgegap: ['Chain Music Disc Shop', 'Hogback Sportsmen'], bridges: ['The Flight Shop', 'Wild Branch Rod & Gun'],
  fourwinds: ['Hollis Disc House', 'Golden Hills Shooting Supply'], driftless: ['Coulee Discs', 'Norskedal Sportsman'],
  fellsisland: ['Harbour Discs', 'Bear Hill Rod & Gun'], highland: ['Brae Discs', 'Glen Brae Guns & Tackle'],
  redwood: ['Fern Gully Discs', 'King Ridge Guns & Bows'], volcano: ['Caldera Discs', 'Port Ember Outfitters'],
  strade: ['Disco Volante', 'Armeria Castelbianco'], fattire: ['Driftwood Discs', 'Flotsam Outfitters'],
  wheelhouse: ['Flight Path Discs', 'The Quiet Range'], homespoke: ['Hedge Row Discs', 'Downs Rod & Bow'],
};
export const CLUB = { disc: null, shop: null, long: null, near: null, skeet: null };
// The skeet field, in metres (American skeet: stations on a 21 yard circle round the crossing point, station 8 halfway between the
// houses and 6 yards behind it; the high house's trap 10 ft up, the low one's 3.5; the clays cross 15 ft up and land about 60 yards out).
export const SKEET = { r: 19.2, back: 5.5, high: 3.05, low: 1.07, cross: 4.57, far: 57 };
export const GONG_UP = 1.35;                    // a gong's middle over the ground, m
export const EYE = 1.55;
// Where the search below put them on each map (`node tools/clubspots.mjs` prints these), so a load doesn't search: [x, z] of the disc
// shop and the shooting shop, [x, z, facing] of the skeet field and the two ranges. If one no longer fits, the map is searched again.
export const SPOTS = {
  fells: { disc: [709, -832], course: "", shop: [-474, 728], skeet: [-474, 780, 4.7124], long: [-521.6, 712.5, 4.4506], near: [-466.9, 737.7, 2.3562] },
  paradise: { disc: [-277, 533], course: "", shop: [51, 555], skeet: [83.9, 574, 1.5708], long: [29.8, 584.1, 4.9742], near: [62.4, 551.3, 1.9635] },
  ridgegap: { disc: [-182, -155], course: "", shop: [447, -496], skeet: [485, -496, 0], long: [454.1, -505.7, 4.4506], near: [447, -478, 0] },
  bridges: { disc: [290, -685], course: "Lakeview Links", shop: [-633, 240], skeet: [-652, 272.9, 4.7124], long: [-657.7, 232, 4.7124], near: [-625.9, 249.7, 1.5708] },
  fourwinds: { disc: [-692, -161], course: "Fog Ridge", shop: [-100, 1340], skeet: [-67.1, 1321, 0.7854], long: [-100, 1328, 4.4506], near: [-111.4, 1343.7, 4.7124] },
  driftless: { disc: [-101, -889], course: "Ridgeville Farm", shop: [-632, 153], skeet: [-573.1, 187, 0.7854], long: [-639.1, 143.3, 4.4506], near: [-620.6, 156.7, 1.9635] },
  fellsisland: { disc: [-423, 244], course: "", shop: [123, -574], skeet: [155.9, -593, 1.5708], long: [123, -562, 4.1888], near: [123, -586, 3.927] },
  highland: { disc: [-484, 526], course: "Machair Links", shop: [-462, -562], skeet: [-419, -636.5, 1.5708], long: [-462, -550, 5.7596], near: [-450.6, -558.3, 1.1781] },
  redwood: { disc: [670, -420], course: "Bald Hills", shop: [385, 496], skeet: [385, 444, 1.5708], long: [402.1, 501.6, 2.8798], near: [385, 508, 0.7854] },
  volcano: { disc: [-20, -52], course: "", shop: [-789, 53], skeet: [-763, 8, 1.5708], long: [-789, 65, 0.2618], near: [-777.6, 56.7, 1.5708] },
  strade: { disc: [676, 200], course: "Uliveto", shop: [534, -106], skeet: [534, -144, 2.3562], long: [534, -94, 1.5708], near: [545.4, -109.7, 1.5708] },
  wheelhouse: { disc: [-231, -445], course: "", shop: [762, 11], skeet: [687.5, -32, 3.1416], long: [769.1, 20.7, 6.0214], near: [773.4, 14.7, 1.5708] },
  homespoke: { disc: [-605, 51], course: "", shop: [455, 433], skeet: [421, 491.9, 0], long: [437.9, 438.6, 4.7124], near: [462.1, 442.7, 0.7854] },
  fattire: { disc: [-353, -122], course: "", shop: [-684, -100], skeet: [-665, -132.9, 1.5708], long: [-708.7, -92, 2.8798], near: [-684, -88, 0.3927] },
};
const SHOP = { w: 8, d: 6 };
let laid = false;

// herds: where the horses and cows graze (herds.js), found before this so that they stay where they were.
export function layClubs(herds = [], search = false) {
  if (laid || !NAMES[MAP_ID]) return CLUB;
  laid = true;
  const { HALF, PATHS, BUILDINGS, SPAWN, TREES, height, surfaceAt } = world;
  let seed = 9300 + Object.keys(MAPS).indexOf(MAP_ID) * 131;
  const dice = () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  // Everything on the map to keep off, as circles [x, z, r] in 32 m squares.
  const S = 32, squares = new Map(), key = (x, z) => Math.floor(x / S) * 4096 + Math.floor(z / S);
  const busy = (x, z, r) => { if (x == null || !Number.isFinite(x + z)) return; const k = key(x, z); squares.get(k)?.push([x, z, r]) ?? squares.set(k, [[x, z, r]]); };
  const line = (a, b, r, every = 6) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / every)); for (let i = 0; i <= n; i++) busy(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r); };
  const at = o => Array.isArray(o) ? o : [o.x, o.z];
  for (const [list, r] of [[world.WORKSHOPS, 22], [world.STASHES, 4], [world.CAPS, 2], [world.PLATES, 3], [world.LITTER, 1.5], [world.DROP_SPOTS, 3], [world.SIGHTS, 12], [world.WEEDS, 4],
    [world.MAILBOXES, 4], [world.LOOP, 25], [world.GLIDERS, 35], [world.FAR, 35], [world.SUMMITS, 12], [world.BOTHIES, 25], [GEESE, 15], [DEER, 25], [CATS, 3], [LOST, 4], [TABLES, 8],
    [HUBS, 18], [WOODS, 14], [CAMPSITES, 18], [PEOPLE, 8], [herds, 45], [world.PUDDLES, 1]]) for (const o of list) busy(...at(o), r);
  for (const o of [world.STORE, world.POST, world.HELIPAD, world.RULER, KENDAMA, STATION, world.GARAGE]) if (o) busy(...at(o), 20);
  if (world.BAR) busy(world.BAR.x, world.BAR.z, 30);
  if (MINIGOLF) busy(MINIGOLF.x, MINIGOLF.z, 32);
  for (const c of COURSES) for (const h of c.holes) line(h.tee, h.basket, 9);
  for (const r of [RANGE, ...WILD_RANGES]) if (r) for (const c of r.cans) line(r.mat, [c[0] * 1.4 - r.mat[0] * 0.4, c[2] * 1.4 - r.mat[1] * 0.4], 7);
  for (const l of world.liftsWere()) line(l.from, l.to, 14);
  for (const f of world.FERRIES) { busy(...f.a, 25); busy(...f.b, 25); }
  for (const b of world.BRIDGES) line(b.a, b.b, 10);
  for (const f of world.FLOW) for (const p of f.loop) busy(p[0], p[1], 9);
  for (const l of RAIL.lines) line(at(l.pts[0]), at(l.pts.at(-1)), 9);
  for (const b of BUILDINGS) busy(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2);
  for (const m of MOTELS) busy(m.x, m.z, 10);              // the motels' doors and lots
  for (const j of world.JUMPS) busy(j[0], j[1], 8);
  const free = (x, z, r) => {
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const b of squares.get(key(x + i * S, z + j * S)) || []) if ((b[0] - x) ** 2 + (b[1] - z) ** 2 < (b[2] + r) ** 2) return false;
    return true;
  };
  // Path pieces and trees by the same squares.
  const pieces = new Map(), trunks = new Map(), add = (map, k, v) => { const l = map.get(k); if (l) l.push(v); else map.set(k, [v]); };
  for (const p of PATHS) for (let i = 0; i < p.pts.length - 2; i += 2) {
    const [ax, az, bx, bz] = p.pts.slice(i, i + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (S / 2))), seen = new Set();
    for (let t = 0; t <= n; t++) { const k = key(ax + (bx - ax) * t / n, az + (bz - az) * t / n); if (!seen.has(k)) { seen.add(k); add(pieces, k, [ax, az, bx, bz, world.halfAt(p, i)]); } }
  }
  // From (x, z) to the nearest path's edge, looked for as far as 32 m, and the point on its line.
  const edge = (x, z) => {
    let best = [Infinity, 0, 0];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [ax, az, bx, bz, half] of pieces.get(key(x + i * S, z + j * S)) || []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t) - half;
      if (d < best[0]) best = [d, ax + dx * t, az + dz * t];
    }
    return best;
  };
  const trunksIn = () => { if (!trunks.size) for (const t of TREES) add(trunks, key(t[0], t[1]), t); };
  const treesNear = (x, z, r) => { let n = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of trunks.get(key(x + i * S, z + j * S)) || []) if ((t[0] - x) ** 2 + (t[1] - z) ** 2 < r * r) n++; return n; };
  const dry = (x, z) => surfaceAt(x, z) !== 'water', hushed = world.HUSHED, inMap = (x, z, m = 20) => Math.max(Math.abs(x), Math.abs(z)) < HALF - m && !hushed.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2]);

  // A shop at (x, z), its door to the path: level, dry, 3.5 m clear of every path with one within 14 m, nothing in its way.
  const shopAt = (x, z, fall = 0.5) => {
    x = Math.round(x); z = Math.round(z);
    if (!inMap(x, z) || !free(x, z, 7)) return null;
    const [d, px, pz] = edge(x, z);
    if (d > 14 || d < 4.5) return null;
    const face = Math.abs(px - x) > Math.abs(pz - z) ? [Math.sign(px - x), 0] : [0, Math.sign(pz - z)], w = face[0] ? SHOP.d : SHOP.w, dp = face[0] ? SHOP.w : SHOP.d, ys = [];
    for (let i = -1; i <= 1; i += 0.5) for (const j of [-1, 1]) for (const [u, v] of [[i, j], [j, i]]) {
      const qx = x + u * w / 2, qz = z + v * dp / 2;
      if (!dry(qx, qz) || edge(qx, qz)[0] < 3) return null;
      ys.push(height(qx, qz));
    }
    if (Math.max(...ys) - Math.min(...ys) > fall) return null;
    const door = [x + face[0] * w / 2, z + face[1] * dp / 2], stand = [door[0] + face[0] * 1.8, door[1] + face[1] * 1.8];
    if (!dry(...stand)) return null;
    return { x: stand[0], z: stand[1], door, face, box: { x, z, w, d: dp, h: 3.3 } };
  };
  // A clear line of sight from an eye at (x, y, z): the ground stays under it all the way.
  const sees = (ex, ey, ez, tx, ty, tz, gap = 0.2) => {
    const n = Math.ceil(Math.hypot(tx - ex, tz - ez) / 2.5);
    for (let i = 1; i < n; i++) { const t = i / n; if (height(ex + (tx - ex) * t, ez + (tz - ez) * t) > ey + (ty - ey) * t - gap * Math.min(1, 4 * t)) return false; }
    return true;
  };
  const keepX = (X, x, z, r) => !X || Math.hypot(X.x - x, X.z - z) > r;

  // The long range from a mat, one way: the farthest gong it can take, no path across it.
  const longAt = (x, z, a) => {
    if (!inMap(x, z) || !dry(x, z) || !free(x, z, 3) || edge(x, z)[0] < 2.5) return null;
    const s = Math.sin(a), c = Math.cos(a), ey = height(x, z) + EYE;
    let reach = 0;
    for (let d = 4; d <= 330; d += 4) {
      const qx = x + s * d, qz = z + c * d;
      if (!inMap(qx, qz, 8) || !free(qx, qz, 2) || edge(qx, qz)[0] < 1.5) break;
      reach = d;
    }
    if (reach < 118) return null;
    const gongs = [];
    for (const want of [50, 75, 100, 150, 200, 250, 300]) {
      if (want + 12 > reach) break;
      const side = (gongs.length % 2 ? 1 : -1) * (1.2 + want * 0.012);
      for (const off of [0, 5, -5]) {
        const D = want + off, gx = x + s * D + c * side, gz = z + c * D - s * side, gy = height(gx, gz) + GONG_UP;
        if (!dry(gx, gz) || !sees(x, ey, z, gx, gy, gz)) continue;
        gongs.push({ x: gx, y: gy, z: gz, dist: Math.round(Math.hypot(gx - x, gz - z)), r: want < 60 ? 0.13 : want < 110 ? 0.18 : want < 160 ? 0.25 : 0.32 });
        break;
      }
    }
    return gongs.length >= 3 && gongs.at(-1).dist > 95 ? { mat: [x, z], facing: a, gongs } : null;
  };
  // The near lane: butts at 18, 30 and 45 m and eight pop-ups between 9 and 34, fairly level across.
  const nearAt = (x, z, a) => {
    if (!inMap(x, z) || !dry(x, z) || !free(x, z, 3) || edge(x, z)[0] < 2.5) return null;
    const s = Math.sin(a), c = Math.cos(a), ey = height(x, z) + EYE, spot = (d, u) => { const qx = x + s * d + c * u, qz = z + c * d - s * u; return [qx, qz]; };
    for (let d = 6; d <= 54; d += 6) for (const u of [-5, 0, 5]) { const [qx, qz] = spot(d, u); if (!inMap(qx, qz, 8) || !dry(qx, qz) || !free(qx, qz, 1.5) || edge(qx, qz)[0] < 1) return null; }
    const put = (d, u, up, more) => { const [qx, qz] = spot(d, u), y = height(qx, qz) + up; return sees(x, ey, z, qx, y, qz, 0.25) ? { x: qx, y, z: qz, dist: d, ...more } : null; };
    const butts = [[18, -3.4], [30, 0.4], [45, 4.2]].map(([d, u]) => put(d, u, 1.3)), pops = [[9, 2.2], [12, -1.8], [15, 4], [19, -0.6], [22, 2.8], [25, -4.6], [29, 4.6], [34, -2]].map(([d, u], i) => put(d, u, 0.95, { u, kind: i % 3 }));
    return [...butts, ...pops].every(Boolean) ? { mat: [x, z], facing: a, butts, pops } : null;
  };
  // A skeet field with its crossing point at (x, z), shooting out along a.
  const skeetAt = (x, z, a) => {
    const s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x - c * u + s * v, z + s * u + c * v];   // u to the right of the way out, v out
    const y = height(x, z), low = SKEET, half = Math.sqrt(low.r ** 2 - low.back ** 2), start = Math.asin(low.back / low.r);
    const stations = [...Array(7)].map((_, i) => { const t = Math.PI - (-start) + (Math.PI - 2 * start) * i / 6; return at(Math.cos(t) * low.r, Math.sin(t) * low.r); });
    stations.push(at(0, -low.back));
    const houses = [at(-half - 2.2, -low.back - 0.4), at(half + 2.2, -low.back - 0.4)];
    for (const [qx, qz] of [...stations, ...houses]) if (!inMap(qx, qz) || !dry(qx, qz) || !free(qx, qz, 2) || edge(qx, qz)[0] < 2 || Math.abs(height(qx, qz) - y) > 1.9) return null;
    for (let v = -16; v <= 44; v += 10) for (let u = -30; u <= 30; u += 10) {
      if (v < 0 && Math.hypot(u, v) > 20 || v > 10 && Math.abs(u) > 22) continue;
      const [qx, qz] = at(u, v);
      if (!inMap(qx, qz, 10) || !free(qx, qz, 3) || height(qx, qz) > y + 1.8 + Math.max(0, v) * 0.03 || (Math.hypot(u, v) < 24 && edge(qx, qz)[0] < 1)) return null;
    }
    return { x, z, y, facing: a, stations, high: houses[0], low: houses[1] };
  };
  const r1 = v => Math.round(v * 10) / 10, cut = f => treesNear(f.x, f.z, 30);

  // ---- The spots kept from the last search, if they all still fit. ----
  const kept = !search && SPOTS[MAP_ID];
  if (kept) {
    const disc = shopAt(...kept.disc, 0.9), shop = shopAt(...kept.shop, 0.9), skeet = skeetAt(...kept.skeet), long = longAt(...kept.long), near = nearAt(...kept.near);
    if (disc && shop && skeet && long && near) return done({ disc: { ...disc, course: kept.course }, shop, skeet, long, near });
  }
  trunksIn();

  // ---- The disc shop: the nearest good spot 25 to 160 m from a course's first tee, the map's second course before its first. ----
  const courses = COURSES.filter(c => !c.wild && c.holes.length);
  for (const c of courses.length > 1 ? [...courses.slice(1), courses[0]] : courses) {
    const [tx, tz] = c.holes[0].tee;
    for (let r = 16; r <= 420 && !CLUB.disc; r += 6) for (const fall of [0.5, 0.9]) for (let k = 0; k < 28 && !CLUB.disc; k++) {
      const spot = shopAt(tx + Math.sin(k * 0.2244) * r, tz + Math.cos(k * 0.2244) * r, fall);
      if (spot) CLUB.disc = { ...spot, course: c.name };
    }
    if (CLUB.disc) break;
  }
  if (CLUB.disc) busy(CLUB.disc.box.x, CLUB.disc.box.z, 14);

  // ---- The shooting club: spots by the paths out of town in a shuffled order, the best of the first good ones. ----
  const starts = [];
  for (const p of PATHS) for (let i = 0; i < p.pts.length - 2; i += 6) {
    const x = p.pts[i], z = p.pts[i + 1], l = Math.hypot(p.pts[i + 2] - x, p.pts[i + 3] - z) || 1;
    if (Math.hypot(x - SPAWN.x, z - SPAWN.z) > 230) for (const s of [1, -1]) starts.push([dice(), x + s * (p.half + 9) * (p.pts[i + 3] - z) / l, z - s * (p.half + 9) * (p.pts[i + 2] - x) / l]);
  }
  starts.sort((a, b) => a[0] - b[0]);
  let best = null, tried = 0;
  for (const [, sx, sz] of starts) {
    if (tried >= 14) break;
    const shop = shopAt(sx, sz, 0.8);
    if (!shop) continue;
    const { x, z } = shop.box;
    let skeet = null, long = null, near = null;
    for (const r of [38, 52, 68, 86]) for (let k = 0; k < 12; k++) for (let j = 0; j < 8; j++) {
      const f = skeetAt(r1(x + Math.sin(k * 0.5236) * r), r1(z + Math.cos(k * 0.5236) * r), j * 0.7854);
      if (!f) continue;
      const out = (x - f.x) * Math.sin(f.facing) + (z - f.z) * Math.cos(f.facing);   // the shop is behind or beside the field, never downrange
      if (out > 2) continue;
      const score = cut(f) + r * 0.1;
      if (!skeet || score < skeet.score) skeet = { ...f, score };
    }
    if (!skeet) continue;
    for (const r of [12, 18, 26, 36, 50]) for (let k = 0; k < 10; k++) {
      const mx = r1(x + Math.sin(k * 0.6283) * r), mz = r1(z + Math.cos(k * 0.6283) * r);
      if (Math.hypot(mx - skeet.x, mz - skeet.z) < 27) continue;
      for (let j = 0; j < 24; j++) {
        const a = j * 0.2618, aimed = (px, pz, w) => { const d = (px - mx) * Math.sin(a) + (pz - mz) * Math.cos(a), u = Math.abs((px - mx) * Math.cos(a) - (pz - mz) * Math.sin(a)); return d > -4 && u < w; };
        if (aimed(skeet.x, skeet.z, 30) || aimed(x, z, 9)) continue;
        const L = longAt(mx, mz, a);
        if (L && (!long || L.gongs.at(-1).dist + L.gongs.length * 15 - r > long.score)) long = { ...L, score: L.gongs.at(-1).dist + L.gongs.length * 15 - r };
      }
    }
    if (!long) continue;
    const [lx, lz] = long.mat, off = (px, pz) => Math.abs((px - lx) * Math.cos(long.facing) - (pz - lz) * Math.sin(long.facing)), ahead = (px, pz) => (px - lx) * Math.sin(long.facing) + (pz - lz) * Math.cos(long.facing);
    for (const r of [12, 18, 26, 36, 50]) { for (let k = 0; k < 10 && !near; k++) {
      const mx = r1(x + Math.sin(k * 0.6283) * r), mz = r1(z + Math.cos(k * 0.6283) * r);
      if (Math.hypot(mx - skeet.x, mz - skeet.z) < 27) continue;
      for (let j = 0; j < 16 && !near; j++) {
        const a = j * 0.3927, aimed = (px, pz, w) => { const d = (px - mx) * Math.sin(a) + (pz - mz) * Math.cos(a), u = Math.abs((px - mx) * Math.cos(a) - (pz - mz) * Math.sin(a)); return d > -4 && u < w; };
        if (aimed(skeet.x, skeet.z, 28) || aimed(x, z, 11) || aimed(lx, lz, 10)) continue;
        // Its lane clear of the long range's.
        if ([0, 15, 30, 48].some(d => { const px = mx + Math.sin(a) * d, pz = mz + Math.cos(a) * d; return ahead(px, pz) > -6 && off(px, pz) < 12; })) continue;
        near = nearAt(mx, mz, a);
      }
    } if (near) break; }
    if (!near) continue;
    tried++;
    const score = long.score - skeet.score * 0.8;
    if (!best || score > best.score) best = { shop, skeet, long, near, score };
  }
  return done({ disc: CLUB.disc, ...best });

  // The shops go up (into BUILDINGS, so they are walls to ride into and squares on the maps), and the lanes are cleared.
  function done({ disc, shop, skeet, long, near }) {
    const [discName, gunName] = NAMES[MAP_ID];
    if (disc) { CLUB.disc = { name: discName, ...disc }; BUILDINGS.push(Object.assign(disc.box, { color: 0x3f7f8c, roof: 'gable', tiles: 0x34424a })); }
    if (shop) {
      Object.assign(CLUB, { shop: { name: gunName, ...shop }, skeet, long, near });
      BUILDINGS.push(Object.assign(shop.box, { color: 0x6f5a3e, roof: 'gable', tiles: 0x3a4a34 }));
      const lane = (m, a, d, w) => [...m, m[0] + Math.sin(a) * d, m[1] + Math.cos(a) * d, w], f = skeet, out = v => [f.x + Math.sin(f.facing) * v, f.z + Math.cos(f.facing) * v];
      for (const h of [skeet.high, skeet.low]) { const d = Math.hypot(skeet.x - h[0], skeet.z - h[1]); world.addSolid(...h, (skeet.x - h[0]) / d, (skeet.z - h[1]) / d, 1.1, 1.1); }   // the two houses are in the way
      world.clearLanes([...long.gongs.map(g => [...long.mat, g.x, g.z, 1.6]), lane(near.mat, near.facing, 50, 6.5), [...out(-8), ...out(10), 22], [...out(10), ...out(30), 14],
        ...[disc, shop].filter(Boolean).map(q => [...q.door, q.x, q.z, 3])]);
    }
    return CLUB;
  }
}

// The ground the clubs shoot and trade on, as [x, z, room], for whoever stands about afterwards (locals.js).
export function clubGround() {
  const out = [CLUB.disc, CLUB.shop].filter(Boolean).map(s => [...s.door, 6]);
  if (!CLUB.long) return out;
  const { long, near, skeet: f } = CLUB, line = ([x, z], [tx, tz], r) => { const n = Math.ceil(Math.hypot(tx - x, tz - z) / 5); for (let i = 0; i <= n; i++) out.push([x + (tx - x) * i / n, z + (tz - z) * i / n, r]); };
  for (const g of long.gongs) line(long.mat, [g.x, g.z], 6);
  line(near.mat, [near.mat[0] + Math.sin(near.facing) * 55, near.mat[1] + Math.cos(near.facing) * 55], 9);
  return [...out, [f.x, f.z, 24], [f.x + Math.sin(f.facing) * 30, f.z + Math.cos(f.facing) * 30, 24]];
}

// ---- Your own rifle or shotgun, anywhere (Finn, 2026-12-21: "absolutely have the rifles travel with you too") ----
// Never towards anyone: how near a line from (x, z), `d` metres along a, comes to a building, a shopkeeper, a dominoes player or a hangout.
const towards = (x, z, a, d) => {
  const s = Math.sin(a), c = Math.cos(a), near = (px, pz, r) => { const u = Math.max(0, Math.min(d, (px - x) * s + (pz - z) * c)); return Math.hypot(x + s * u - px, z + c * u - pz) < r; };
  return world.BUILDINGS.some(b => near(b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2)) || [...world.WORKSHOPS.map(w => w.keeper).filter(Boolean), ...[...TABLES, ...HUBS, ...PEOPLE].map(o => [o.x, o.z])].some(([px, pz]) => near(px, pz, 6));
};
const swing = k => (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 18;      // straight ahead first, then out either way
// Steel plates to shoot from (x, z), looking along heading: { facing, gongs } like CLUB.long's, the way with the most of them in plain
// sight and hit by both rifles aimed with their marks (no trunk or bank in the way); no gongs where the trees close in all round.
const STEEL = [40, 70, 110, 160, 220], marks = new Map();
const mark = (g, d) => { const k = `${g.name}|${d}`; if (!marks.has(k)) marks.set(k, holdover(g, g.zero, d)); return marks.get(k); };
export function setUpSteel(x, z, heading) {
  const ey = world.height(x, z) + EYE;
  let best = { facing: heading, gongs: [], score: 0 };
  for (let k = 0; k < 36; k++) {
    const a = heading + swing(k), s = Math.sin(a), c = Math.cos(a), gongs = [];
    if (best.score >= STEEL.length - Math.abs(swing(k)) * 0.8) break;      // the rest are farther round and can't do better
    if (towards(x, z, a, 260)) continue;
    for (const d of STEEL) for (const u of [1, -1]) {
      const side = u * (gongs.length % 2 ? -1 : 1) * (0.8 + d * 0.015), gx = x + s * d + c * side, gz = z + c * d - s * side;
      if (Math.max(Math.abs(gx), Math.abs(gz)) > world.HALF - 8 || world.surfaceAt(gx, gz) === 'water' || world.blocked(gx, gz)) continue;
      const gy = world.height(gx, gz) + GONG_UP, up = Math.atan2(gy - ey, Math.hypot(d, side)), r = d < 60 ? 0.13 : d < 100 ? 0.18 : d < 150 ? 0.25 : 0.32;
      const n = Math.ceil(d / 4);
      let seen = Math.abs(up) < 0.3;
      for (let i = 1; i < n && seen; i++) { const t = i / n; seen = world.height(x + (gx - x) * t, z + (gz - z) * t) < ey + (gy - ey) * t - 0.2 * Math.min(1, 4 * t); }
      if (!seen || !Object.values(RIFLES).every(g => { const p = launch('stone', x, ey, z, Math.atan2(gx - x, gz - z), sightIn(up + mark(g, d), g, g.zero), 1, g);
        for (let i = 0; i < 900 && !p.done; i++) { const q = [p.x, p.y, p.z]; step(p, 0.4 / Math.hypot(p.vx, p.vy, p.vz), world); if (passBy(q, [p.x, p.y, p.z], [gx, gy, gz]) < r * 0.7) return true; }
        return false; })) continue;
      gongs.push({ x: gx, y: gy, z: gz, dist: d, r });
      break;
    }
    const score = gongs.length - Math.abs(swing(k)) * 0.8;
    if (gongs.length && score > best.score) best = { facing: a, gongs, score };
  }
  return best;
}
// A clay trap set down in front of you, throwing away from you: { x, z, y, facing }, the way with the most open sky, or null.
export function setUpTrap(x, z, heading) {
  let best = null;
  for (let k = 0; k < 36; k++) {
    const a = heading + swing(k), s = Math.sin(a), c = Math.cos(a), t = { x: x + s * 4 - c * 1.6, z: z + c * 4 + s * 1.6, facing: a };   // 4 m out, off to the right
    if (world.blocked(t.x, t.z, 0.4) || world.surfaceAt(t.x, t.z) === 'water' || Math.abs(world.height(t.x, t.z) - world.height(x, z)) > 1.5 || towards(x, z, a, 65)) continue;
    t.y = world.height(t.x, t.z);
    let shut = 0, low = false;
    for (const w of [-0.35, 0, 0.35]) { const q = fieldClay(t, w, 4.6); for (let d = 4; d <= 40; d += 2) { q.s = d; const p = clayAt(q); if (world.blocked(p[0], p[2], 1)) shut++; if (d < 36 && world.height(p[0], p[2]) > p[1] - 0.8) low = true; } }
    const score = shut + Math.abs(swing(k)) * 3;
    if (!low && shut <= 7 && (!best || score < best.score)) best = { ...t, score };
  }
  return best;
}
// A clay off that trap: turned `w` radians from straight out, `up` metres high 22 m out.
export const fieldClay = (t, w, up, delay = 0) => ({ h: [t.x, t.z], y: t.y, ux: Math.sin(t.facing + w), uz: Math.cos(t.facing + w), path: clayPath(0.5, { cross: up, far: 55 }, 22), s: 0.4, delay, out: null });

// ---- The games' rules (clubgames.js draws and runs them) ----
export const LONG_SHOTS = 10, ENDS = 9, POP_TIME = 45;
// A skeet round as [station, clays in the order they are shot]: the short one of twelve, and the real 25 (the last is the option, low 8 again).
export const ROUNDS = {
  12: [1, 4, 7].flatMap(s => [[s, 'H'], [s, 'L'], [s, s === 7 ? 'LH' : 'HL']]),
  25: [1, 2, 3, 4, 5, 6, 7].flatMap(s => [[s, 'H'], [s, 'L'], ...(s < 3 ? [[s, 'HL']] : s > 5 ? [[s, 'LH']] : [])]).concat([[8, 'H'], [8, 'L'], [8, 'L']]),
};
export const CLASSES = [[25, 'a straight 25'], [22, 'AA shooting'], [18, 'solid'], [12, 'getting there'], [0, 'the clays won']];
// An arrow's score on a butt of radius r, `off` metres from the middle: ten rings, 10 in the gold.
export const ringScore = (off, r) => off > r ? 0 : Math.max(1, 10 - Math.floor(off / r * 10));
export const BUTT = { 18: 0.3, 30: 0.4, 45: 0.61 };
// A long range plate's points: its distance, and half for one already hit this round.
export const plateScore = (dist, again) => Math.round(dist / 25) * (again ? 5 : 10);
export const POP_R = [0.18, 0.09, 0.2];         // how near a pop-up's middle counts: the orange plate, the bottle, the friend
// A clay from the high ('H') or low ('L') house, `delay` seconds after the call, and where it is: s metres along its way over the stake.
export function throwClay(house, delay = 0, F = CLUB.skeet) {
  const h = house === 'H' ? F.high : F.low, d = Math.hypot(F.x - h[0], F.z - h[1]);
  return { house, h, y: F.y, ux: (F.x - h[0]) / d, uz: (F.z - h[1]) / d, path: clayPath((house === 'H' ? SKEET.high : SKEET.low) + world.height(...h) - F.y, SKEET, d), s: 0.4, delay, out: null };
}
export const clayAt = c => [c.h[0] + c.ux * c.s, c.y + c.path.at(c.s), c.h[1] + c.uz * c.s];
// A load of shot leaving a shooter stood at (x, z).
export function shell(x, z, yaw, pitch) {
  const c = Math.cos(pitch);
  return { x, y: world.height(x, z) + EYE, z, u: [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c], d: 0, v: PELLETS.muzzle, done: false, near: null };
}
// The clays and the loads of shot after them, stepped together so that the lead is real. A clay is broken by a load whose pattern
// reaches it as it goes by. Returns what happened: ['hit', shot, clay, how far off the middle, metres out] and ['miss', shot], whose
// near says how it passed the nearest clay: { off, lead (in front +, behind -), up (over +) }.
export function stepSkeet(clays, shots, gun, dt) {
  const N = 12, h = dt / N, said = [];
  for (let k = 0; k < N; k++) {
    for (const c of clays) {
      if (c.out) continue;
      if (c.delay > 0) { c.delay -= h; continue; }
      c.s += CLAY.speed * h;
      const p = clayAt(c);
      if (p[1] <= world.height(p[0], p[2]) + 0.05) c.out = 'lost';
    }
    for (const s of shots) {
      if (s.done) continue;
      const from = s.d;
      s.v -= PELLETS.drag * s.v * s.v * h; s.d += s.v * h;
      if (s.d > 65) { s.done = true; said.push(['miss', s]); continue; }
      for (const c of clays) {
        if (c.out || c.delay > 0) continue;
        const p = clayAt(c), q = [p[0] - s.x, p[1] - s.y, p[2] - s.z], along = q[0] * s.u[0] + q[1] * s.u[1] + q[2] * s.u[2];
        if (along < from - CLAY.speed * h || along > s.d) continue;   // (a clay coming at you moves in as the shot goes out)
        const miss = q.map((v, i) => v - s.u[i] * along), off = Math.hypot(...miss);
        if (!s.near || off < s.near.off) s.near = { off, lead: -(miss[0] * c.ux + miss[2] * c.uz), up: -miss[1] };
        if (off < patternAt(gun, along) + CLAY.r) { c.out = 'hit'; s.done = true; said.push(['hit', s, c, off, along]); break; }
      }
    }
  }
  return said;
}
