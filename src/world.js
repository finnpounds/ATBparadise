// The world: the land of the chosen map (src/maps.js) and the game's own town, workshops and hidden
// stashes on it. The Fells is a real 2 km square of the Middlesex Fells (trails, water and elevation,
// built by tools/build_map.py into fells.js); Paradise Valley is made up (tools/build_paradise.mjs).
// Plain data and maths, no rendering, so the physics check can run without a browser.
import { SURFACES } from './surfaces.js';
import { CLOTHES, START as START_KIT } from './apparel.js';
import { MAPS, MAP_ID } from './maps.js';
import { FAR_PADS } from './isles.js';
import { PARTS, STOCK, colourway, baseOf } from './catalogue.js';
import { instead } from './resting.js';
import { createBike, stepBike, LAID_WITH } from './physics.js';
import { stage } from './loading.js';
import { KINDS, BUILT, floorsAt, stopAt, solidAt } from './towers.js';
import { side as grindSide } from './grind.js';
import { createCity, LAWN } from './city.js';
import { createParks } from './parks.js';
import { ease as easeLine, radii, crossing, graded, planed, lifted, spaced } from './trailshape.js';
import { RELAID, relay, follow, SPARED, SPANS, TOWERS_STAY, HIGHER, LEVELED } from './relaid.js';
import { BRANDS, GRADES } from './makers.js';
import { gradeOf } from './brands.js';
import { createStack } from './plates.js';
await stage(0.01, 'Fetching the map');
const { default: MAP } = await import(MAPS[MAP_ID].file);
await stage(0.025, 'Reading the land');

export const HALF = MAP.size / 2;   // the world spans -HALF..HALF metres; +x is east, +z is south
export const CREDIT = MAP.credit;
export const BASE = MAP.base;       // metres above sea level of the lowest point; heights in here are above that
const STEEPER = MAP.steeper ?? 1.25; // the game's hills are this much taller than the real ones, for the riding

export { SURFACES };
const NAMES = Object.keys(SURFACES), WATER0 = 10;   // grid values from WATER0 up are water bodies

// Same "random" numbers on every load, so the world never changes between visits.
let seed = 1993;
const rand = () => {
  let t = seed += 0x6D2B79F5;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

// ---- Elevation: a grid of real heights (USGS lidar), in decimetres above the lowest point of the square ----
const CELL = MAP.cell, COLS = MAP.size / CELL + 1;
const DEM = (() => { const s = atob(MAP.height), bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); return new Int16Array(bytes.buffer); })();
// The same ground with everything smaller than about 10 m ironed out. Roads and trails are laid on
// a blend of the two (see ground), so a real ledge is a cliff in the woods but only a rise in a road.
const SMOOTH = new Float32Array(DEM);
const faces = !!MAP.crags || !!MAP.hung;           // a map with rock faces cut into it: a cliff beside a road is left out, or it would tip the road up (or down) by metres
(() => {   // in a function of its own: this file waits at the top (await), and loops there are never compiled fast
for (let pass = 0; pass < 2; pass++) {
  for (const [step, lines] of [[1, COLS], [COLS, 1]]) {        // a running average along rows, then along columns
    const from = SMOOTH.slice();
    for (let k = 0; k < SMOOTH.length; k++) {
      const pos = step === 1 ? k % COLS : Math.floor(k / COLS);
      let sum = 0, n = 0;
      for (let d = -3; d <= 3; d++) if (pos + d >= 0 && pos + d < COLS && !(faces && Math.abs(from[k + d * step] - from[k]) > 45)) { sum += from[k + d * step]; n++; }
      SMOOTH[k] = sum / n;
    }
  }
}
})();
// Where a map levels a pad for each building of its own (`places.pads`), the pad stays level: the hill behind a house by a road would tip it otherwise.
if (MAP.places?.pads) (() => {
  for (const b of [...MAP.places.buildings, ...MAP.places.sheds.map(q => q[7] && { x: q[1], z: q[2], ...q[7] }).filter(Boolean)]) {
    const hx = b.w / 2 + 2, hz = b.d / 2 + 2, at = v => Math.round((v + MAP.size / 2) / CELL);
    for (let j = at(b.z - hz - 6); j <= at(b.z + hz + 6); j++) for (let i = at(b.x - hx - 6); i <= at(b.x + hx + 6); i++) {
      const out = Math.hypot(Math.max(0, Math.abs(i * CELL - MAP.size / 2 - b.x) - hx), Math.max(0, Math.abs(j * CELL - MAP.size / 2 - b.z) - hz)), t = Math.max(0, 1 - out / 6), k = j * COLS + i;
      SMOOTH[k] += (DEM[k] - SMOOTH[k]) * t * t * (3 - 2 * t);
    }
  }
})();
// The real ground again with only its sharpest edges softened (each 2 m cell averaged with its
// neighbours). Trails use this instead of the raw lidar, so a ledge is still a ledge but not a kerb.
const MID = new Float32Array(DEM.length);
(() => {
for (let k = 0; k < DEM.length; k++) {
  const i = k % COLS, j = Math.floor(k / COLS);
  let sum = 0, n = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (i + di >= 0 && i + di < COLS && j + dj >= 0 && j + dj < COLS && !(MAP.hung && Math.abs(DEM[k + dj * COLS + di] - DEM[k]) > 45)) { sum += DEM[k + dj * COLS + di]; n++; }
  }
  MID[k] = sum / n;
}
})();
let rough = null;                    // how much fine detail the ground keeps at each spot; filled in further down
function ground(x, z) {
  const fx = Math.max(0, Math.min(COLS - 1.001, (x + HALF) / CELL)), fz = Math.max(0, Math.min(COLS - 1.001, (z + HALF) / CELL));
  const i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  const mix = a => (a[k] * (1 - ax) + a[k + 1] * ax) * (1 - az) + (a[k + COLS] * (1 - ax) + a[k + COLS + 1] * ax) * az;
  const flat = mix(SMOOTH), d = rough ? detail(x, z) : 1;
  const soft = mix(MID), sharp = soft + (mix(DEM) - soft) * Math.max(0, Math.min(1, (d - 0.6) / 0.3));   // raw lidar only well off the trails
  return (flat + (sharp - flat) * d) / 10 * STEEPER;
}

// ---- Surfaces: painted once into a grid of half-metre cells; later paint covers earlier paint ----
const N = 4 * HALF;
const cell = (x, z) => Math.floor((z + HALF) * 2) * N + Math.floor((x + HALF) * 2);
const inside = (x, z) => Math.abs(x) < HALF && Math.abs(z) < HALF;
const grid = new Uint8Array(N * N);        // index into NAMES (0 is grass), or WATER0 + a water body
const keepClear = new Uint8Array(N * N);   // 0: woods. 1: no trees (beside a path, a building). 2: back gardens, the odd tree. 3: open meadow or park

// Sets every cell within r of (x, z). With onlyEmpty, cells that already hold something are left alone.
function stamp(into, x, z, r, value, onlyEmpty = false, spare = -1) {   // spare: cells holding this are left as they are
  const rr = r * r;
  for (let cz = z - r; cz <= z + r; cz += 0.5) {
    for (let cx = x - r; cx <= x + r; cx += 0.5) {
      if ((cx - x) * (cx - x) + (cz - z) * (cz - z) <= rr && inside(cx, cz) && !(onlyEmpty && into[cell(cx, cz)]) && into[cell(cx, cz)] !== spare) into[cell(cx, cz)] = value;
    }
  }
}
// Calls each(cellIndex) for every cell inside a polygon given as [x, z, x, z, ...].
function fill(poly, each) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < poly.length; i += 2) { lo = Math.min(lo, poly[i]); hi = Math.max(hi, poly[i]); }
  for (let j = Math.max(0, Math.floor((lo + HALF) * 2)); j < Math.min(N, (hi + HALF) * 2); j++) {
    const z = (j + 0.5) / 2 - HALF, xs = [];
    for (let i = 0, n = poly.length; i < n; i += 2) {
      const x1 = poly[i], z1 = poly[i + 1], x2 = poly[(i + 2) % n], z2 = poly[(i + 3) % n];
      if ((z1 <= z) !== (z2 <= z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let i = Math.max(0, Math.ceil((xs[k] + HALF) * 2 - 0.5)); i < Math.min(N, (xs[k + 1] + HALF) * 2 - 0.5); i++) each(j * N + i);
    }
  }
}

// Water: the reservoirs and ponds. y is the water level; p is the shoreline.
export const WATERS = MAP.water.map(w => ({ name: w.n, y: w.y * STEEPER, p: w.p, ...(w.tide && { tidal: true, high: w.y * STEEPER }) }));
WATERS.forEach((w, i) => fill(w.p, c => { grid[c] = WATER0 + i; keepClear[c] = 1; }));
if (MAP.hung) (() => {                            // an island that hangs over the sea is land here, and a little past its edge (where nothing grows); whoever is under it or off it finds the sea (plates.js)
  for (const { p } of MAP.hung) {
    fill(p, c => { grid[c] = keepClear[c] = 0; });
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const n = Math.ceil(Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]) / 2) || 1; for (let k = 0; k < n; k++) { const x = p[j] + (p[i] - p[j]) * k / n, z = p[j + 1] + (p[i + 1] - p[j + 1]) * k / n; stamp(grid, x, z, 4, 0); stamp(keepClear, x, z, 4, 1); } }
  }
})();

// Open ground: car parks are tarmac, parks and meadows have no trees, streets of houses only a few.
for (const o of MAP.open) {
  if (o.t === 'residential' || o.t === 'sparse') fill(o.p, c => { if (!keepClear[c]) keepClear[c] = 2; });
  else {
    const as = { parking: 'road', plaza: 'road', slickrock: 'rock', marsh: 'mud', beach: 'gravel', sand: 'sand' }[o.t], value = as ? NAMES.indexOf(as) : -1;   // worked out once, not for every cell
    fill(o.p, c => { if (grid[c] < WATER0) { keepClear[c] = 3; if (value >= 0) grid[c] = value; } });
  }
}

// Nothing grows up through a bridge or a deck of a map in two layers (plates.js), or close beside one.
if (MAP.decks) (() => { for (const d of MAP.decks) for (let i = 3; i < d.p.length; i += 3) { const [x, z, y, u, w, v] = d.p.slice(i - 3, i + 3), n = Math.ceil(Math.hypot(u - x, w - z)) || 1; for (let k = 0; k <= n; k++) { const t = k / n, a = x + (u - x) * t, b = z + (w - z) * t; if (inside(a, b) && y + (v - y) * t - ground(a, b) < 18 && grid[cell(a, b)] < WATER0) stamp(keepClear, a, b, d.half + 1.6, 1); } } })();

// A real city in the middle (city.js; Square Taper's Harvard Square): all of it is paved while the map is laid out, so nothing is put on its lawns by dice;
// openLawns() makes them grass again, once everything is placed.
export const CITY = MAP.places?.city ? createCity(MAP.places.city, MAP.paths) : null;
if (CITY) CITY.cells((x, z) => { const c = cell(x, z); if (grid[c] < WATER0) { grid[c] = NAMES.indexOf('road'); keepClear[c] = 1; } });
// Skateparks, a drainage ditch, paved downhill roads (parks.js): exact shapes over the land's own grid. Paved too, so nothing is put down in one by dice.
export const PARKS = MAP.places?.parks ? createParks(MAP.places.parks) : null;
if (PARKS) PARKS.cells((x, z) => { const c = cell(x, z); if (grid[c] < WATER0) { grid[c] = NAMES.indexOf('road'); keepClear[c] = 1; } });
export function openLawns() { if (CITY) CITY.cells((x, z, kind) => { const c = cell(x, z); if (kind === LAWN && grid[c] < WATER0) grid[c] = 0; }); }

// A town's paved squares (open ground of type 'plaza', each an upright box x0, z0, x1, z1): ridden like road, drawn as pale stone (main.js).
export const PLAZAS = MAP.open.filter(o => o.t === 'plaza').map(o => { const x = o.p.filter((_, i) => !(i % 2)), z = o.p.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]; });
// More of them laid late (towns.js): grass inside becomes paving, and anything else there stays as it is.
const LATE_PAVING = [];
export const wasGrass = (x, z) => LATE_PAVING.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);      // for whatever was put on the grass there before
export function pave(x0, z0, x1, z1) {
  LATE_PAVING.push([x0, z0, x1, z1]);
  fill([x0, z0, x1, z0, x1, z1, x0, z1], c => { if (!grid[c]) grid[c] = NAMES.indexOf('road'); });
  PLAZAS.push([x0, z0, x1, z1]);
}
// A trail that goes over a lake on boards (boardwalks.js) was painted on the water like any other: once the boards stand, what is under them is the lake again.
export function rewet(lines) {
  const under = new Uint8Array(N * N), wet = new Map();
  for (const [r, p] of lines) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) stamp(under, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, r, 1); }
  WATERS.forEach((w, i) => fill(w.p, c => { if (under[c] && ground((c % N + 0.5) / 2 - HALF, (((c / N) | 0) + 0.5) / 2 - HALF) < w.y - 0.15) wet.set(c, i); }));
  for (const [c, i] of wet) if (grid[c] < WATER0) grid[c] = WATER0 + i;
}
// Under a bridge there is no trail: a path is painted along all of its line, so on a cliff its tread ran down the rock below the boards and into the sea (Finn, 2026-12-29, of a street on such a cliff:
// "Why does that trail do that? ... the world was bent, and then certain old things stayed"). `under` is points [x, z, half as wide, how high] of the ways up on decks, `ground` those of every way where it is on the ground, which keep theirs. Up on the deck it is still a trail's going.
const UNTROD = new Map();   // cell: [the deck's height, what was painted there], which it still is for whoever is up there
export const untrod = (x, z) => UNTROD.size > 0 && UNTROD.has(cell(x, z));   // (main.js draws a tread by how far off its line is, and asks this first)
export function untread(under, ground, over) {
  const TILE = 8, tile = (x, z) => Math.floor(x / TILE) * 8192 + Math.floor(z / TILE), near = new Set(), keep = new Set(), kinds = ['grass', 'dirt', 'mud', 'gravel', 'rock', 'road'].map(k => NAMES.indexOf(k)), rock = NAMES.indexOf('rock');
  for (const [x, z] of under) for (const a of [-TILE, 0, TILE]) for (const b of [-TILE, 0, TILE]) near.add(tile(x + a, z + b));
  const cells = (x, z, r, f) => { for (let cz = z - r; cz <= z + r; cz += 0.5) for (let cx = x - r; cx <= x + r; cx += 0.5) if (Math.hypot(cx - x, cz - z) <= r && inside(cx, cz)) f(cell(cx, cz), cx, cz); };
  for (const [x, z, half] of ground) if (near.has(tile(x, z))) { const g = height(x, z, false); cells(x, z, half + 0.4, (c, cx, cz) => { if (!keep.has(c) && Math.abs(height(cx, cz, false) - g) < over) keep.add(c); }); }
  for (const [x, z, half, y] of under) cells(x, z, half + 1.6, (c, cx, cz) => {
    const had = UNTROD.get(c); if (had) { had[0] = Math.min(had[0], y); return; }   // (the lowest the deck is near there: some climb steeply)
    const g = grid[c]; const h = height(cx, cz, false); if (keep.has(c) || !kinds.includes(g) || h > y - over && !(MAP_ID === 'fourwinds' && h > y + 2 * over)) return;   // (nor is the cliff that stands beside one of The Big Ring's decks a road)
    UNTROD.set(c, [y, g ? NAMES[g] : 'dirt']); if (g !== rock) grid[c] = 0;
  });
}
// Is there anything built over the ground near (x, z)? (A quick no for nearly all of the land.)
export const deckNear = (x, z) => !!FLOOR_AT?.has(floorKey(x, z)) || BRIDGES.some(b => Math.abs(x - b.a[0]) < b.len + b.w && Math.abs(z - b.a[1]) < b.len + b.w);
export const pavedAt = (x, z) => PLAZAS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

// Nothing grows on a glacier (MAP.cap).
if (MAP.cap) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (grid[j * N + i] < WATER0 && capAt((i + 0.5) / 2 - HALF, (j + 0.5) / 2 - HALF) > 0.35) keepClear[j * N + i] = 3;

// Paths: every road, fire road and trail. half = half the width in metres; pts is [x, z, x, z, ...].
// A made-up map can mark a path groomed (c: 1): a flow trail or jump line, kept free of rocks, logs and mud.
export const PATHS = MAP.paths.map(p => ({ name: p.n, surface: p.k, half: p.w, pts: p.p, ...(p.c && { groomed: true }), ...(p.s && { street: true }) }));   // street: one of a city's (city.js), whose ground is its own
const SAND = NAMES.indexOf('sand');
const CLEAR = { rock: 1, dirt: 1.4, gravel: 2, road: 2.5 };  // metres kept free of trees beside each kind of path
(() => {
for (const surface of ['rock', 'dirt', 'gravel', 'road']) {  // wider kinds paint over narrower ones
  for (const p of PATHS) if (p.surface === surface) {
    const q = p.pts, step = Math.max(0.5, p.half / 2), value = NAMES.indexOf(surface);
    for (let i = 0; i < q.length - 2; i += 2) {
      const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], n = Math.ceil(Math.hypot(dx, dz) / step);
      for (let s = 0; s <= n; s++) {
        stamp(grid, q[i] + dx * s / n, q[i + 1] + dz * s / n, p.half, value, false, surface === 'dirt' ? SAND : -1);   // a trail over sand is sand
        stamp(keepClear, q[i] + dx * s / n, q[i + 1] + dz * s / n, p.half + CLEAR[surface], 1, true);   // trees crowd the singletrack
      }
    }
  }
}
})();

// Mud: boggy patches in the flat stretches of singletrack. Narrow slick tyres hate them.
// Each patch is kept (MUD_HOLES: { x, z, r, cells: [cell, what it was before] }) so trail work can armour it.
export const MUD_HOLES = [];
for (const p of PATHS) if (p.surface === 'dirt' && !p.groomed) {
  for (let i = 0; i < p.pts.length - 2; i += 2) {
    const x = p.pts[i], z = p.pts[i + 1], flatHere = Math.abs(ground(p.pts[i + 2], p.pts[i + 3]) - ground(x, z)) < 0.15;
    if (rand() > (MAP.places?.mud ?? 0.03) || !flatHere || !inside(x, z)) continue;
    const r = 2 + rand() * 1.5, dirt = NAMES.indexOf('dirt'), mud = NAMES.indexOf('mud'), cells = [];
    for (let cz = z - r; cz <= z + r; cz += 0.5) for (let cx = x - r; cx <= x + r; cx += 0.5) {
      if (Math.hypot(cx - x, cz - z) <= r && inside(cx, cz) && (grid[cell(cx, cz)] === dirt || grid[cell(cx, cz)] === 0)) { cells.push([cell(cx, cz), grid[cell(cx, cz)]]); grid[cell(cx, cz)] = mud; }
    }
    if (cells.length) MUD_HOLES.push({ x, z, r, cells, trail: p.name || '' });
  }
}

export const woodsAt = (x, z) => !aloft(x, z) && inside(x, z) && keepClear[cell(x, z)] === 0 && grid[cell(x, z)] === 0;   // under the trees
export const openAt = (x, z) => inside(x, z) && keepClear[cell(x, z)] >= 2;   // meadow, park or garden rather than woods
// In deep winter (seasons.js) the ponds freeze: the water is ice you can ride on, at the water's level.
// The world is laid out with the water open; only the game, at run time, freezes it: all of it (true), or some, a flag for each of
// WATERS, on a map whose winters differ from end to end (zones.js).
let frozen = false;
export const iced = i => frozen === true || frozen !== false && frozen[i];   // the i-th of WATERS
// Bridges over the gaps (layCrossings, at the end) leave the gully under them as it was, so what is at (x, z) depends on how high you are. While you
// are being moved, main.js and activities.js say how high your wheels or feet are (`feetAt`): well below such a deck it isn't there, and on it the
// ground is its boards. With nothing said the deck is there, and surfaceAt gives the ground beneath.
let feet = null, FLOOR_AT = null;   // FLOOR_AT: the floors by square (setFloors)
const BELOW = 2.2;
let feetX = null, feetZ = 0;                               // and where, when that is told: a floor high over everything (`over`: the railway on High Flange) is only there near whoever is up on it
// The tops of the light rooms (lightroofs.js), there for whoever is up on one or coming up its bank, and for nobody else: TOPS knows their shapes, and `top` whose you are on or beside, or null.
let TOPS = null, top = null;
// Land hung in the air over other land (a trial: hangingrock.js, docs/stacked-land.md). Who is up on it is told by their height (`feet`), as on a bridge; with nothing said it isn't there, so nothing is ever laid out on it or round it.
let STACK = null;
export const setStack = s => { STACK = s; };
const aloft = (x, z, y = feet) => STACK !== null && y !== null && y > -1e8 && STACK.over(x, z, y);      // (-1e9: the ground tiles are being made, main.js workOn: the land itself)
// A map with land in two layers of its own (plates.js).
export const ALOFT = MAP.plates ? createStack(MAP, { land: (x, z) => { const was = feet; feet = null; const y = height(x, z, false); feet = was; return y; }, sea: { i: WATERS.length - 1, y: WATERS.at(-1).y } }) : null;
if (ALOFT) setStack(ALOFT);
export const setTops = t => { TOPS = t; };
export const feetAt = (y, x, z) => { const was = feet; feet = y; if (x !== undefined) { feetX = x; feetZ = z; } if (TOPS) top = y === null || feetX === null ? null : TOPS.near(y, feetX, feetZ); return was; };
export const waterAt = (x, z) => { if (aloft(x, z)) return STACK.water?.(x, z) ?? -1; const g = inside(x, z) ? grid[cell(x, z)] : 0; return g >= WATER0 ? g - WATER0 : -1; };   // which of WATERS lies here, or -1
// The gaps where a drawbridge is up (drawbridges.js): water, whatever is laid on the span; br.water says which of WATERS.
let gaps = [];
export const setGaps = list => { gaps = list; };
const gapAt = (x, z) => gaps.find(br => { const s = Math.sin(br.heading), c = Math.cos(br.heading), dx = x - br.a[0], dz = z - br.a[1], u = dx * s + dz * c; return u > br.hole[0] && u < br.hole[1] && Math.abs(dx * c - dz * s) < br.w / 2 + 1; });
// Land made anew once everything the dice placed stands (plateaus.js): the grid of heights within `box` [x0, z0, x1, z1] by at(x, z, h); what comes up out of the water is dry.
const RISEN = new Set(), RESHAPED = [];                    // and every box made anew since the trails were benched (benchAgain)
export const wasSea = (x, z) => RISEN.has(Math.round((z + HALF) / CELL) * COLS + Math.round((x + HALF) / CELL));
export function reshape([x0, z0, x1, z1], at) {
  RESHAPED.push([x0, z0, x1, z1]);
  const to = v => Math.max(0, Math.min(COLS - 1, Math.round((v + HALF) / CELL)));
  for (let j = to(z0); j <= to(z1); j++) for (let i = to(x0); i <= to(x1); i++) {
    const k = j * COLS + i, x = i * CELL - HALF, z = j * CELL - HALF, was = DEM[k] / 10 * STEEPER, h = at(x, z, was); if (Math.abs(h - was) < 0.05) continue;
    DEM[k] = SMOOTH[k] = MID[k] = Math.round(h / STEEPER * 10);
    if (inside(x, z) && grid[cell(x, z)] >= WATER0 && h > WATERS[grid[cell(x, z)] - WATER0].y) RISEN.add(k);
  }
  for (let j = Math.floor((z0 + HALF) * 2); j < (z1 + HALF) * 2; j++) for (let i = Math.floor((x0 + HALF) * 2); i < (x1 + HALF) * 2; i++) {
    const x = (i + 0.5) / 2 - HALF, z = (j + 0.5) / 2 - HALF, g = grid[j * N + i]; if (g >= WATER0 && ground(x, z) > WATERS[g - WATER0].y + 0.05) grid[j * N + i] = 0;
  }
}
// And a pond or a lake poured on it: { name, y, p, over? (the lip it falls from, falls.js) }.
export function pour({ name, y, p, over }) {
  WATERS.push({ name, y, p, late: true, ...(over && { over }) }); const g = WATER0 + WATERS.length - 1, xs = p.filter((_, i) => i % 2 === 0), zs = p.filter((_, i) => i % 2);
  for (let z = Math.floor(Math.min(...zs) * 2) / 2 + 0.25; z < Math.max(...zs); z += 0.5) for (let x = Math.floor(Math.min(...xs) * 2) / 2 + 0.25; x < Math.max(...xs); x += 0.5) {
    let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    if (c) grid[cell(x, z)] = g;
  }
}
// The roads round Topmount (toproads.js): what they make of the land, and their decks, which like a railway's are there for whoever is up on one.
let ROADS = null;
export const setRoads = r => { ROADS = r; };
export const roadSunk = (x, z, cell) => (ROADS ? ROADS.sunk(x, z, cell) : 0) + (LIE && lies(x, z) ? LIE.sunk(x, z, cell) : 0);
// Ground of an exact shape of its own, let into the finished land late (velodrome.js, laid by centers.js): { box: [x0, z0, x1, z1], at(x, z, h), deck(x, z, feet), surface(x, z), sunk(x, z, cell) }.
let LIE = null; const LIES = [];                      // the last asked for, and all there are: an island may have several, their boxes apart
export const setGround = g => { LIES.push(g); LIE = g; };
const lies = (x, z) => { for (const g of LIES) if (x > g.box[0] && x < g.box[2] && z > g.box[1] && z < g.box[3]) { LIE = g; return true; } return false; };
const onRoadDeck = (x, z) => ROADS !== null && feet !== null && roadDeck(x, z) !== null;   // up there nothing that grows, stands or lies on the land is in the way
const onExactRoad = (x, z) => ROADS !== null && (onRoadDeck(x, z) || ROADS.paved(x, z));
const roadDeck = (x, z) => ROADS ? ROADS.deck(x, z, feet, feetX, feetZ) : null;
export const surfaceAt = (x, z) => { if (aloft(x, z)) return STACK.surface(x, z); if (LIE && lies(x, z)) { const s = LIE.surface(x, z); if (s) return s; } if (ROADS && roadDeck(x, z) !== null) return 'road'; if (top) { const s = TOPS.surface(top, x, z); if (s) return s; } const up = gaps.length ? gapAt(x, z) : null; if (up) return iced(up.water) ? 'ice' : 'water'; if (feet !== null && CROSSINGS.length && onBridge(x, z)?.bridge.high) return onBridge(x, z).bridge.surface ?? 'dirt'; const g = inside(x, z) ? grid[cell(x, z)] : 0; if (UNTROD.size && UNTROD.has(cell(x, z))) { const [y, was] = UNTROD.get(cell(x, z)); if (feet === null || feet > y - 1) return was; } return g >= WATER0 ? (FLOOR_AT && onFloor(x, z) ? 'dirt' : iced(g - WATER0) ? 'ice' : (ebb || LAKE) && bare(WATERS[g - WATER0], x, z) ? (LAKE && ground(x, z) > LAKE.y + 0.5 ? 'dirt' : 'wetsand') : 'water') : NAMES[g] === 'sand' && FLOOR_AT && onFloor(x, z)?.k === 'center' ? 'dirt' : NAMES[g]; };
// The tide (Finn, 2026-12-21: "maybe even the tide that goes up and down"), on a map with one (MAP.tide, how many metres it falls).
// The world is laid out at high water; only the game, at run time, lets it out: setTide(drop) lowers the tidal waters' own level, so
// boats, fishing and the drawn sheet follow, and what lies higher than the water is wet sand to ride on. bedAt is the sea floor.
export const TIDE = MAP.tide ?? 0;
let ebb = 0;
export const setTide = drop => { ebb = Math.max(0, Math.min(TIDE, drop)); for (const w of WATERS) if (w.tidal && w !== LAKE) w.y = w.high - ebb; };
// A lake in a dry summer (Story mode's July on Old Chainstay, docs/story-mode.md): dryLake(name) once everything is laid out, for good; and then setLake(drop), how many metres it has gone down. Its bed is there to
// ride on wherever it is out of the water, as the tide leaves the sand. Nothing is placed by it, and no other game calls it.
let LAKE = null;
export const dryLake = name => { LAKE = WATERS.find(w => w.name === name); LAKE.high = LAKE.y; LAKE.tidal = true; return WATERS.indexOf(LAKE); };
export const setLake = drop => { LAKE.y = LAKE.high - Math.max(0, drop); };
export const lakeBed = (x, z) => LAKE !== null && inside(x, z) && WATERS[grid[cell(x, z)] - WATER0] === LAKE;
export const bedAt = (x, z) => ground(x, z);
const bare = (w, x, z) => w.tidal && ground(x, z) > w.y - 0.2;
// Water enough for a boat at (x, z) however low the tide.
export const alwaysWet = (x, z) => { const g = inside(x, z) ? grid[cell(x, z)] : 0; return g >= WATER0 && WATERS[g - WATER0] !== LAKE && !(WATERS[g - WATER0].tidal && ground(x, z) > WATERS[g - WATER0].high - TIDE - 0.7); };
// Snow that never melts: a glacier (MAP.cap, the heights it begins at and is whole by). 0 bare to 1 deep, whatever the month.
export const CAP = MAP.cap ?? null, CRAGS = MAP.crags ?? null, LEDGE = MAP.ledge ?? null, VERGE = MAP.verge ?? 0.75;   // and a map's rock faces (crags.js), its bare ledges, and how dark its road verges are cut (main.js)
let snowline = null;      // [none below, deep above], metres up: a story's first snow on the tops (hurry/snow.js), set once the land is made, so nothing placed hangs on it
export const setSnowline = v => { snowline = v; };
export const topSnow = () => !!snowline;
export function capAt(x, z) { const C = MAP.cap ?? snowline; return C ? Math.max(0, Math.min(1, (ground(x, z) - C[0]) / (C[1] - C[0]))) : 0; }
export const setFrozen = on => { frozen = Array.isArray(on) ? on.some(Boolean) && on : !!on; };
// Whatever is laid out once must come out the same whenever the game is opened: f run at high water with no ice, and then both as they were.
export const asLaidOut = f => { const ice = frozen, out = ebb, lake = LAKE?.y; frozen = false; setTide(0); if (LAKE) LAKE.y = LAKE.high; try { return f(); } finally { frozen = ice; setTide(out); if (LAKE) LAKE.y = lake; } };
export const isFrozen = () => frozen !== false;                             // any of it
const ROCK = NAMES.indexOf('rock');
const dry = (x, z) => inside(x, z) && (grid[cell(x, z)] === 0 || grid[cell(x, z)] === ROCK);   // plain ground or bare rock: not water, not a path

// The nearest path to a point: [distance, path, index of its nearest corner].
// Each path's bounding box, and how far a point is from it: a path whose box is farther than the best found so far
// cannot hold anything nearer, so the searches below skip it (same answer, far fewer corners looked at).
const BOXES = new Map(PATHS.map(p => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (let i = 0; i < p.pts.length; i += 2) { x0 = Math.min(x0, p.pts[i]); x1 = Math.max(x1, p.pts[i]); z0 = Math.min(z0, p.pts[i + 1]); z1 = Math.max(z1, p.pts[i + 1]); } return [p, [x0, z0, x1, z1]]; }));
const boxOf = (p, pts = p.pts) => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (let i = 0; i < pts.length; i += 2) { b[0] = Math.min(b[0], pts[i]); b[1] = Math.min(b[1], pts[i + 1]); b[2] = Math.max(b[2], pts[i]); b[3] = Math.max(b[3], pts[i + 1]); } BOXES.set(p, b); };
const boxGap = (p, x, z) => { const b = BOXES.get(p); return Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])) - 0.001; };
// Every path corner also goes into 32 m squares (NEAR), so nearestPath looks at the squares round the point, ring by ring,
// and stops once nothing farther out can be nearer. Ties go to the earlier path and the earlier corner, as a walk down
// PATHS in order would give: the same answer as before, many times quicker (it was the biggest part of a load).
const NEAR_CELL = 32, NEAR = new Map(), ORDER = new Map();
function indexPath(p) {
  const o = ORDER.size;
  ORDER.set(p, o);
  for (let i = 0; i < p.pts.length; i += 2) {
    const k = Math.floor(p.pts[i] / NEAR_CELL) * 65536 + Math.floor(p.pts[i + 1] / NEAR_CELL);
    let c = NEAR.get(k);
    if (!c) NEAR.set(k, c = []);
    c.push(p, i);
  }
}
for (const p of PATHS) indexPath(p);
export function nearestPath(x, z, only = () => true) {
  let best = [Infinity, null, 0], bestO = Infinity;
  const ci = Math.floor(x / NEAR_CELL), cj = Math.floor(z / NEAR_CELL), most = Math.ceil((2 * HALF + Math.abs(x) + Math.abs(z)) / NEAR_CELL) + 2;
  for (let r = 0; r <= most; r++) {
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j += (i === ci - r || i === ci + r) ? 1 : 2 * r) {
      const c = NEAR.get(i * 65536 + j);
      if (c) for (let k = 0; k < c.length; k += 2) {
        const p = c[k], n = c[k + 1], d = Math.hypot(p.pts[n] - x, p.pts[n + 1] - z);
        if (d > best[0]) continue;
        const o = ORDER.get(p);
        if ((d < best[0] || o < bestO || (o === bestO && n < best[2])) && only(p)) { best = [d, p, n]; bestO = o; }
      }
      if (r === 0) break;
    }
    if (best[0] <= r * NEAR_CELL) break;
  }
  return best;
}
// The name of the nearest named trail or road within `within` metres, or ''.
export function trailAt(x, z, within = 12) {
  if (aloft(x, z)) return STACK.name;
  const foot = ROADS?.name(x, z) || footNames && inside(x, z) && footNames.get(cell(x, z));
  if (foot) return foot;
  const [d, p] = nearestPath(x, z, p => p.name);
  return d < within ? p.name : '';
}
// The footpaths (hikes.js), laid once everything has its place: trodden into the ground where it is bare grass or rock, what grows on
// them out of the way. They are no paths of this map's: nothing looks for them but the ground and the name on the screen.
let footNames = null;
// Lanes laid late, on ground already cleared for them (hobbyTowns.js): [{ surface, half, pts }].
export function treadWays(ways) {
  for (const w of ways) for (let i = 0; i + 3 < w.pts.length; i += 2) {
    const [ax, az, bx, bz] = w.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; stamp(grid, x, z, w.half, NAMES.indexOf(w.surface), true);
      // A road laid over a footpath or a trail is paved across it: a strip of dirt two feet wide stops a board dead.
      if (w.surface === 'road') for (let cx = x - w.half; cx <= x + w.half; cx += 0.5) for (let cz = z - w.half; cz <= z + w.half; cz += 0.5) if (Math.hypot(cx - x, cz - z) <= w.half && inside(cx, cz) && NAMES[grid[cell(cx, cz)]] === 'dirt') grid[cell(cx, cz)] = NAMES.indexOf('road');
      if (TOPWAYS && w.surface === 'road') for (let cx = x - w.half; cx <= x + w.half; cx += 0.5) for (let cz = z - w.half; cz <= z + w.half; cz += 0.5) if (Math.hypot(cx - x, cz - z) <= w.half && inside(cx, cz) && ['rock', 'dirt'].includes(NAMES[grid[cell(cx, cz)]])) grid[cell(cx, cz)] = NAMES.indexOf('road');   // Crown Race is rock, and a trail's own strip is paved across
    }
  }
}
// A road's corners from a on moved late (toproads.js, oldline.js), as many as there were, so that whatever counts along it still counts right: it is looked up and paved where it is now, and what was paving is whatever else runs there, or grass.
// Where ways were moved over and past each other, each cell so touched is painted as the widest thing there now: a road over gravel, gravel over a trail.
const TOUCHED = new Set(), RANK = { road: 3, gravel: 2 };
export function paintTouched() {
  const near = new Map(), SQ = 8; if (!TOUCHED.size) return;
  for (const c of TOUCHED) { const x = (c % N + 0.5) / 2 - HALF, z = (Math.floor(c / N) + 0.5) / 2 - HALF, k = Math.floor(x / SQ) * 65536 + Math.floor(z / SQ); (near.get(k) ?? near.set(k, []).get(k)).push([c, x, z, 0]); }
  for (const p of PATHS) if (!p.gap) for (let i = 0; i + 3 < p.pts.length; i += 2) {
    const [ax, az, bx, bz] = p.pts.slice(i, i + 4), r = p.half + 0.2, rank = RANK[p.surface] ?? 1, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    for (let u = Math.floor((Math.min(ax, bx) - r) / SQ); u <= Math.floor((Math.max(ax, bx) + r) / SQ); u++) for (let v = Math.floor((Math.min(az, bz) - r) / SQ); v <= Math.floor((Math.max(az, bz) + r) / SQ); v++) for (const q of near.get(u * 65536 + v) ?? []) {
      if (q[3] >= rank || grid[q[0]] >= WATER0) continue;
      const t = Math.max(0, Math.min(1, ((q[1] - ax) * dx + (q[2] - az) * dz) / L2)); if (Math.hypot(ax + dx * t - q[1], az + dz * t - q[2]) > r) continue;
      q[3] = rank; grid[q[0]] = NAMES.indexOf(p.surface);
    }
  }
  // What no way covers any more is the ground beside it again: rock on a slab, sand on a beach.
  const bare = new Set(['grass', 'rock', 'sand'].map(n => NAMES.indexOf(n))), grass = NAMES.indexOf('grass'), back = [];
  for (const list of near.values()) for (const [c, x, z, rank] of list) if (!rank && grid[c] === grass) for (let r = 1; r < 9; r++) {
    const n = {}; for (let k = 0; k < 12; k++) { const X = x + r * Math.cos(k * Math.PI / 6), Z = z + r * Math.sin(k * Math.PI / 6); if (!inside(X, Z)) continue; const d = cell(X, Z); if (!TOUCHED.has(d) && bare.has(grid[d])) n[grid[d]] = (n[grid[d]] ?? 0) + 1; }
    const e = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (e && e[1] > 2) { back.push([c, +e[0]]); break; }
  }
  for (const [c, v] of back) grid[c] = v;
  TOUCHED.clear();
}
// A mud hole goes with the trail it is on (oneroad.js): the same hole, as far on as the trail went. Before paintTouched, which puts the ground back where it was.
export function moveMud(m, dx, dz) {
  const MUDDY = NAMES.indexOf('mud'), i = Math.round(dx * 2), j = Math.round(dz * 2), old = m.cells.filter(([c]) => grid[c] === MUDDY); if (!old.length) return;
  for (const [c] of old) { grid[c] = NAMES.indexOf('grass'); TOUCHED.add(c); }
  m.x += i / 2; m.z += j / 2; m.cells = old.map(([c, was]) => [c + i + j * N, was]).filter(([c]) => grid[c] < WATER0 && NAMES[grid[c]] !== 'road');
}
export function paintMud(list) { for (const m of list) { m.cells = m.cells.map(([c]) => [c, ['dirt', 'gravel', 'rock'].includes(NAMES[grid[c]]) ? 1 : 0]); for (const [c] of m.cells) grid[c] = NAMES.indexOf('mud'); } }
export function moveRoad(p, a, pts) {
  const was = p.pts.slice(2 * a, 2 * a + pts.length), road = NAMES.indexOf(p.surface), empty = NAMES.indexOf('grass'); p.pts = [...p.pts]; pts.forEach((v, i) => { p.pts[2 * a + i] = v; });
  const xs = p.pts.filter((_, i) => i % 2 === 0), zs = p.pts.filter((_, i) => i % 2); BOXES.set(p, [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
  NEAR.clear(); ORDER.clear(); for (const q of PATHS) indexPath(q);
  const by = (line, r, each) => { for (let i = 0; i + 3 < line.length; i += 2) for (let k = 0; k <= 6; k++) { const x = line[i] + (line[i + 2] - line[i]) * k / 6, z = line[i + 1] + (line[i + 3] - line[i + 1]) * k / 6; for (let cx = x - r; cx <= x + r; cx += 0.5) for (let cz = z - r; cz <= z + r; cz += 0.5) if ((cx - x) ** 2 + (cz - z) ** 2 <= r * r && inside(cx, cz) && grid[cell(cx, cz)] < WATER0) each(cx, cz); } };
  by(was, p.half + 0.5, (x, z) => { const c = cell(x, z); if (grid[c] !== road) return; TOUCHED.add(c); const [d, q, i] = nearestPath(x, z, q => q !== p); grid[c] = q && d < halfAt(q, i) ? NAMES.indexOf(q.surface) : empty; });
  by(p.pts.slice(Math.max(0, 2 * a - 2), 2 * a + pts.length + 2), p.half + 0.2, (x, z) => { const c = cell(x, z); grid[c] = road; TOUCHED.add(c); });
}
export function treadHikes(hikes) {
  if (!hikes.length) return;
  footNames ??= new Map(); const dirt = NAMES.indexOf('dirt'), bare = new Set();
  const round = (x, z, r, each) => { for (let cx = x - r; cx <= x + r; cx += 0.5) for (let cz = z - r; cz <= z + r; cz += 0.5) if (Math.hypot(cx - x, cz - z) <= r && inside(cx, cz)) each(cell(cx, cz)); };
  for (const h of hikes) for (const part of h.parts) for (let i = part.a; i < part.b; i++) {
    const [ax, az] = h.pts[i], [bx, bz] = h.pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
      if (part.k !== 'deck') stamp(grid, x, z, 0.5, dirt, true);
      round(x, z, 1, c => footNames.set(c, h.n)); round(x, z, part.k === 'deck' ? 2 : 1.25, c => bare.add(c));
    }
  }
  for (const h of hikes) {                               // and round the deck a walk leads to, and down a slide
    if (h.deck) round(h.deck.x, h.deck.z, 4, c => bare.add(c));
    if (h.slide) for (const [x, , z] of h.slide.pts) round(x, z, 1.5, c => bare.add(c));
  }
  const on = (x, z) => inside(x, z) && bare.has(cell(x, z));
  dropTrees(on); for (const list of [BUSHES, PLANTS]) { let n = 0; for (const p of list) if (!on(p[0], p[1])) list[n++] = p; list.length = n; }
}
// Where to put a bike that is stuck (in a pond, wedged in trees, on a bank too steep to climb): the
// nearest corner of any path that is dry, clear of trees and rocks, and not on a shoreline. Returns
// { x, z, heading } with the bike facing along the path.
export function rescue(x, z) {
  let best = null, far = Infinity;
  for (const p of PATHS) if (!p.gap) for (let i = 0; i < p.pts.length; i += 2) {   // (not up on a bridge over a gap, when you are down in it)
    const px = p.pts[i], pz = p.pts[i + 1], d = Math.hypot(px - x, pz - z);
    if (d >= far || !inside(px, pz) || [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]
      .some(([ox, oz]) => surfaceAt(px + ox, pz + oz) === 'water' || blocked(px + ox, pz + oz))) continue;   // room all round: no rock or tree just ahead
    const j = Math.min(i, p.pts.length - 4), heading = Math.atan2(p.pts[j + 2] - p.pts[j], p.pts[j + 3] - p.pts[j + 1]) || 0;
    if ([0.5, 1, 1.5, 2, 2.5, 3, 4, 5].some(k => blocked(px + Math.sin(heading) * k, pz + Math.cos(heading) * k))) continue;   // nor in the way you ride off
    far = d;
    best = { x: px, z: pz, heading };
  }
  return best;
}

// A spot `off` metres to one side of the trail nearest (x, z), on plain dry ground.
function beside(x, z, off) {
  const [, p, i] = nearestPath(x, z, p => p.surface !== 'road');
  const j = Math.min(i, p.pts.length - 4), dx = p.pts[j + 2] - p.pts[j], dz = p.pts[j + 3] - p.pts[j + 1], len = Math.hypot(dx, dz) || 1;
  for (const s of [1, -1]) {
    const sx = p.pts[i] - s * dz / len * off, sz = p.pts[i + 1] + s * dx / len * off;
    if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([ox, oz]) => dry(sx + ox, sz + oz))
      && [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([ox, oz]) => surfaceAt(sx + ox, sz + oz) !== 'water')) return [sx, sz, p.pts[i], p.pts[i + 1]];   // and not on a shoreline
  }
  return [p.pts[i] + off, p.pts[i + 1], p.pts[i], p.pts[i + 1]];
}

// ---- The game's own places ----
// w runs east-west, d north-south, h is wall height. In the Fells the town sits on the real Sheepfold
// meadow. Workshops and shops: the co-op and two others are on the map from the start; the rest are
// sheds in the woods to discover. Each sells parts from its own specialty (sells); some pour coffee,
// some sell maps. New ones go at the end of the list: saves refer to workshops by position.
// A made-up map brings its own places (MAP.places), in the same shape as these.
const FELLS = {
  town: [728, -910],
  buildings: [
    { x: 712, z: -922, w: 16, d: 12, h: 5,   color: 0xd9a441 },   // bike co-op
    { x: 744, z: -918, w: 12, d: 10, h: 4.5, color: 0xc9d6d0 },   // café
    { x: 722, z: -896, w: 14, d: 10, h: 5,   color: 0xb5533c },   // general store
    { x: 752, z: -896, w: 10, d: 9,  h: 4.5, color: 0xe8dcc0 },
  ],
  coop: { name: 'Sheepfold Bike Co-op', x: 712, z: -913, door: [712, -916], face: [0, 1], sells: ['drivetrain', 'brakes', 'hubs', 'frame'], coffee: true, maps: true },
  sheds: [
    ['Causeway Shed', 40, -420, true, ['bars', 'grips', 'saddle']],
    ['Long Pond Hut', -560, -780, true, ['tyres', 'pedals', 'hubs']],
    ['South Dam Shack', -60, 720, true, ['frame', 'cargo']],
    ['East Woods Lean-to', 640, 140, true, ['drivetrain', 'bars', 'tyres']],
    ['North Dam Kiosk', 330, -620, false, ['grips', 'pedals', 'saddle'], true, false],
    ['West Gate Stall', -650, 300, false, ['tyres', 'cargo', 'brakes'], false, true],
    ['Nanepashemet Hut', -330, -330, true, ['hubs', 'drivetrain']],
    ['Hilltop Cabin', 560, 600, true, ['bars', 'frame', 'saddle'], true, false],
  ],
  spawn: { x: 722, z: -908, heading: Math.PI / 2 },   // outside the co-op, facing east down the street
  sprints: ['Reservoir Trail', 'Skyline Trail', 'Nanepashemet Road', 'Middle Road', 'South Dam Road', 'Cranberry Pond Path',
    'Silver Mine Path', "Molly's Spring Road", 'Chandler Road', 'Brooks Road', 'Gerry Hill Path', 'Red Cross Path'],
  hides: [[708, -930.5, 'behind the co-op'], [722, -889.5, 'behind the general store']],
};
const PLACES = MAP.places || FELLS;
export const BOARDWALKS = PLACES.boards ?? [], TOPWAYS = PLACES.topways ?? null, AIRBOATS = PLACES.airboats ?? [], PLACES_CARRIERS = PLACES.carriers ?? [];     // a map's own boards over bog and water (boardwalks.js), its own exact roads (toproads.js), and where an airboat lies: { x, z, heading }
export const PADDOCKS = PLACES.paddocks ?? [];            // [x, z, breed, how many]: horses a map says for itself where to keep (herds.js)
export const CANOES = PLACES.canoes || [];          // where a map wants a canoe left on the beach (boats.js launches): { n, x, z }
const TOWN = PLACES.town;
export const BUILDINGS = PLACES.buildings.map(b => ({ ...b }));
const TOWN_BUILDINGS = BUILDINGS.length;
// Outside each workshop, by the door on the side facing the trail: a shopkeeper, a repair stand with a
// bike in it, and a bike leaning on the wall. door is the middle of that wall, face points out of it.
const yard = (door, face) => {
  const at = (out, along) => [door[0] + face[0] * out + face[1] * along, door[1] + face[1] * out - face[0] * along];
  return { door, face, keeper: at(1.8, -0.6), stand: at(2.3, 2.0), parked: at(0.45, -2.1) };
};
const { name: coopName, x: coopX, z: coopZ, sells: coopSells, coffee: coopCoffee, maps: coopMaps, door: coopDoor, face: coopFace } = PLACES.coop;
// The town's workshop is a co-op (Finn, 2026-12-18: "a bike co-op with old parts"): its shelf holds used parts from before
// 2000, from every tab (economy.js). coopSells, the specialty it had before, is no longer used.
const EVERYTHING = ['frame', 'tyres', 'bars', 'grips', 'drivetrain', 'brakes', 'saddle', 'pedals', 'cargo'];
export const WORKSHOPS = [{ name: coopName, x: coopX, z: coopZ, hidden: false, kind: 'coop', sells: EVERYTHING, coffee: coopCoffee, maps: coopMaps, ...yard(coopDoor, coopFace) }];
for (const [name, x, z, hidden, sells, coffee, maps, own] of PLACES.sheds) {
  if (own) {   // one with a building of its own, standing just where the map says (a hardware store in town): { face, w, d, h, ... }
    const { face, ...b } = own;
    BUILDINGS.push({ x, z, ...b, ...(b.own && { face }) });
    WORKSHOPS.push({ name, x: x + face[0] * (b.w / 2 + 2), z: z + face[1] * (b.d / 2 + 2), hidden, sells, coffee: !!coffee, maps: !!maps, ...yard([x + face[0] * b.w / 2, z + face[1] * b.d / 2], face) });
    continue;
  }
  const [sx, sz, px, pz] = beside(x, z, 9);
  const face = Math.abs(px - sx) > Math.abs(pz - sz) ? [Math.sign(px - sx), 0] : [0, Math.sign(pz - sz)];
  BUILDINGS.push({ x: sx, z: sz, w: 6, d: 5, h: 3, color: hidden ? 0x7b6a55 : 0xa9864f });
  WORKSHOPS.push({ name, x: sx, z: sz, hidden, sells, coffee: !!coffee, maps: !!maps, ...yard([sx + face[0] * 3, sz + face[1] * 2.5], face) });
}
// The bike shop (Finn, 2026-12-18: "a bike shop where you can buy newer parts and groupsets"): new parts from 2005 on,
// and boxed groupsets. It is the town's third building on every map (the one across the street from the co-op), its door
// on the street side. It goes after the sheds, as saves count workshops by position.
const SHOP_NAMES = { fells: 'Fellsway Cycles', paradise: 'Valley Bicycle Shop', ridgegap: 'Main Street Cycles', bridges: 'Hartwell Cyclery', fourwinds: 'Hollis Square Cycles', tutorial: 'Harbour Street Cycles', driftless: 'Norskedal Bicycle Works', fellsisland: 'Pine Hill Cycles', highland: 'Brae Cycles', redwood: 'Tanbark Cyclery' };
// The framebuilder's shed on each map (placed at the very end of this file).
const FRAMEBUILDERS = { fells: 'Spot Pond Frameworks', paradise: 'Valley Brazeworks', ridgegap: 'Gap Iron Works', bridges: 'Hartwell Forge & Frame', fourwinds: 'Four Winds Frameworks', driftless: 'Coulee Frame & Weld', fellsisland: 'Quarry Frameworks', highland: 'Kilbrae Forge', redwood: 'Redwood Frame Works' };
const streetSide = b => { if (b.door) return { door: b.door, face: b.face }; const s = Math.sign(TOWN[1] - b.z) || 1; return { door: [b.x, b.z + s * b.d / 2], face: [0, s] }; };
(() => {
  const b = BUILDINGS[2], { door, face } = streetSide(b);
  WORKSHOPS.push({ name: PLACES.shopName ?? SHOP_NAMES[MAP_ID] ?? 'Main Street Cycles', x: door[0], z: door[1] + face[1] * 2, hidden: false, kind: 'shop',
    sells: EVERYTHING, coffee: false, maps: false, ...yard(door, face) });
})();
// Your garage (Finn, 2026-12-18: "your own garage where you can work on bikes and store builds"): the town's fourth
// building, its door on the street side. Bikes kept in it are in game.js (state.garage).
export const GARAGE = { name: 'Your garage', ...streetSide(BUILDINGS[3]) };
GARAGE.x = GARAGE.door[0] + GARAGE.face[0] * 2; GARAGE.z = GARAGE.door[1] + GARAGE.face[1] * 2;   // in front of the door
// Its shed yard along the front wall (Finn, 2026-12-19: "a little home shed where you can dump parts ... a place you can chill"):
// where each thing stands, as [x, z], by how far along the wall from the door and how far out from it. Looks, and the couch.
(() => {
  const [dx, dz] = GARAGE.door, [fx, fz] = GARAGE.face, at = (along, out) => [dx - fz * along + fx * out, dz + fx * along + fz * out];
  GARAGE.shed = { at, bench: at(2.4, 0.4), crates: at(4.1, 0.45), stand: at(2.4, 2.1), couch: at(-2.7, 0.55), drum: at(-2.7, 3), cooler: at(-4.3, 0.5), frames: at(4.6, 1.7), park: k => at(-5.7 - (k % 4) * 0.75, 1 + Math.floor(k / 4) * 2.3) };   // two rows of four: a neighbour stands close on Four Winds   // frames: the rack of spare frames, out in the yard past the crates and park(k), where the k-th kept bike stands in a row beside the building (looks only; check.mjs keeps eight of them clear)
})();
export const SPAWN = PLACES.spawn;
export const LEFT_BARE = [...(MAP.places?.quiet ?? []), ...(MAP.places?.bare ?? []), ...(MAP.places?.mown ?? [])];   // [x, z, r]: where a map wants the ground left as it is (flora.js, forage.js)
export const GARDENS = MAP.places?.desert ?? null;   // where a map's desert plants stand: { x, z, r, k } (flora.js)
export const STUDY = MAP.places?.study ?? null;   // where Independent Study happens, on the island that has it: { name: { x, z, face } or { route } } (src/study/places.js)
// What a map has thought out for itself instead of leaving it to a search (High Flange, docs/high-flange.md): its disc golf holes [[tee, basket], ...],
// where it wants its shooting stands and its range, its railway on arches (viaduct.js), and the ground and views kept clear for cutscenes (sightlines.js).
export const COURSE_HOLES = MAP.places?.holes ?? null, STANDS_NEAR = MAP.places?.standsNear ?? [], RANGE_NEAR = MAP.places?.rangeNear ?? null;
export const VIADUCT = MAP.places?.viaduct ?? null, STAGES = MAP.places?.stages ?? [];
// Ground kept for a cutscene, planned with the map (places.stages in its file; Finn, 2026-12-26: "make sure nothing overlaps for cutscenes"): a round of it, r metres across from its middle, and a
// wedge of view from there toward `look`, `half` degrees to either side and `far` metres long. stageOf says which one a spot is on; check.mjs fails if anything stands there.
export function stageOf(x, z, pad = 0) {
  return STAGES.find(s => {
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (d < s.r + pad) return true; if (d > s.far + pad) return false;
    const a = Math.atan2(s.look[1] - s.z, s.look[0] - s.x), u = dx * Math.cos(a) + dz * Math.sin(a), v = Math.abs(dz * Math.cos(a) - dx * Math.sin(a));
    return u > 0 && v < u * Math.tan(s.half * Math.PI / 180) + pad;
  }) ?? null;
}
export const BOGS = [...(MAP.places?.bogs ?? [])];   // cranberry beds: { n, x, z, w, d, a } (bogs.js)
// How a small map carries less (Starling Island; Finn, 2026-12-21: "it's fine if that island is nice and small"). `snug` in a map's
// places is its size next to the 2 km maps the counts below were set for, 0 to 1. Things to find and to do are then fewer (`many`)
// and may lie nearer each other and the town (a gap in metres x SNUG). 1, every other map, changes nothing.
export const SNUG = PLACES.snug ?? 1;
export const POWDER = PLACES.powder ?? [];   // powder lines, the same way (powder.js)
export const PISTES = PLACES.pistes ?? [];   // ski runs: { n, w: half as wide, pts: [x, z, x, z, ...] from the top }
export const many = n => Math.max(1, Math.round(n * SNUG));
// A made-up map can spread the games about: more dominoes tables ({ x, z, facing, name, rival }) and
// more disc golf courses ({ name, at: [x, z], r }), laid out by venues.js.
export const DOMINO_SPOTS = PLACES.dominoes || [], COURSE_SPOTS = PLACES.courses || [];
export const PIECES = PLACES.pieces || [];          // what stands about a town of our own (ownBuildings.js): [kind, x, z, the way it looks, how it is made]
export const LAMPS = PLACES.lamps || [];            // pairs of street lamps, [x, z, x2, z2] (townMesh.js draws them; looks only)
export const RAILBIKE = PLACES.railbike ? { ...PLACES.railbike, line: PLACES.railbike.line.map(([x, z, y]) => [x, z, y * STEEPER]), floor: PLACES.railbike.floor * STEEPER } : null;     // an old railway with a cart you bolt your bike to, and the quarry it ends in (railbike.js)
export const STATION_SPOT = PLACES.station || null;   // a map's own train stop ({ name, x, z, facing, depot }); without one venues.js finds a place
export const LOW_LIFTS = !!PLACES.lowLifts;        // a map whose lifts are short ones, for getting about (Wrenchberg)
export const LIFTS = PLACES.lifts || [];             // chairlifts: { name, from: [x, z], to: [x, z], kind? ('gondola') }, ridden from the bottom
export const BOTHIES = PLACES.bothies || [];        // bothies (Highland Isle): { n, x, z (by the door), door, face, say, house }, slept in (activities.js)
export const HUSHED = PLACES.hushed || [];             // round these nobody shoots, nor sets a range that way, nor a lone hole or a stand (venues.js): [x, z, how far] (clubs.js)
export const COURSE_NEAR = PLACES.courseNear || null;  // and its first disc golf course, [x, z, how far round it]
export const GOLF_NEAR = PLACES.golfNear || null;      // where a map wants its mini golf looked for first
export const REPAIRS = PLACES.repairs || null;       // things the story has you put right (Starling Island), where each stands: { shed, stand, lamps, signs, planks, phone, signal }, each { x, z, yaw, at: [x, z] (where you stand to do it) }
export const INN_NEAR = PLACES.innNear || null;      // where the town's inn is looked for (motels.js), if not round the shops
export const HARBOUR = PLACES.harbour || null;       // what is tied up and stands about there (harbourMesh.js)
// A town in the sky (skytown.js), and what a map says of its airfields: strips { n, a, b, w: half its width, y }, where seaplanes tie up, pads, and the roads a drone takes you back up.
export const SKY = PLACES.sky ?? null, RUNWAYS = PLACES.runways ?? [], TIEUPS = PLACES.moorings ?? [], PADS = PLACES.pads ?? [], DRONE_RUNS = PLACES.droneruns;
export const QUAYS = PLACES.quays || [], QUAY_Y = PLACES.quayY;   // harbour walls, [x0, z0, x1, z1] along their tops, and how high those are: a kerb and a rail nothing rides off (main.js draws them)
export const FERRIES = PLACES.ferries || [];         // boats: { name, a: [x, z], b: [x, z], to, back }, taken either way from a dock
export const REACH = 16;                                // metres from a workshop at which it can be used

// Ground is levelled under the town and under each shed. [x, z, flat radius, height]
// A made-up map's own buildings out beyond the town's level ground (a mill, a ski lodge) get a plot each.
const outOfTown = MAP.places ? BUILDINGS.slice(0, TOWN_BUILDINGS).filter(b => !b.own && Math.hypot(b.x - TOWN[0], b.z - TOWN[1]) + Math.hypot(b.w, b.d) / 2 > (PLACES.townFlat ?? 32)) : [];   // (one of our own stands on ground its map has levelled)
const SITES = [[...TOWN, PLACES.townFlat ?? 32, ground(...TOWN)], ...outOfTown.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2, ground(b.x, b.z)]),
  ...BUILDINGS.slice(TOWN_BUILDINGS).filter(b => !b.own).map(b => [b.x, b.z, 7, ground(b.x, b.z)])];
stamp(keepClear, ...TOWN, (PLACES.townFlat ?? 32) + 4, 3);
BUILDINGS.forEach(b => stamp(keepClear, b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3, 1, !PLACES.pads));   // (over gardens and open ground too, where the houses came after them)
if (REPAIRS) for (const o of Object.values(REPAIRS).flat()) stamp(keepClear, o.x, o.z, 4, 3);
export const QUIET = PLACES.quiet ?? [];
export const MOWN = PLACES.mown ?? [];                   // where the meadow grass is kept short: [x, z, how far]
for (const [x, z, r] of [...QUIET, ...(PLACES.bare ?? [])]) stamp(keepClear, x, z, r, 3);   // spots a map's story wants left bare: nothing grows, lies or stands there

// Which sites and built jumps can reach a spot, by 64 m square (each list in the order of the whole one), so height()
// doesn't try every one of them every time.
const NONE = [], tile = (x, z) => (Math.floor(x / 64) + 512) * 4096 + Math.floor(z / 64) + 512;
function tiles(list, reach) {
  const at = new Map();
  for (const o of list) { const r = reach(o); for (let i = Math.floor((o[0] - r) / 64); i <= Math.floor((o[0] + r) / 64); i++) for (let j = Math.floor((o[1] - r) / 64); j <= Math.floor((o[1] + r) / 64); j++) { const k = (i + 512) * 4096 + j + 512; if (!at.has(k)) at.set(k, []); at.get(k).push(o); } }
  return at;
}
const SITE_TILES = tiles(SITES, s => s[2] + 25), sitesAt = (x, z) => SITE_TILES.get(tile(x, z)) || NONE;
// Lift stations' level pads and their solid parts (huts, roof posts, walls, towers): none until layLifts() (end of this file)
// is called, once everything on the map has been placed, so nothing placed moved.
let PAD_TILES = null, SOLIDS = [], PAD_KEEP = [];
let HOLD_TILES = null;   // small level stands under things that stood on a slope (levelStands, at the end of this file)
const HOLD_BLEND = 3.5;
const PAD_BLEND = 16;   // metres over which a pad's level ground eases back into the hillside
// How much a pad holds (x, z) to its level: 1 on it, easing to 0 over PAD_BLEND round it.
function padHold(p, x, z) {
  const dx = x - p[0], dz = z - p[1], u = dx * p.ux + dz * p.uz, v = dx * p.uz - dz * p.ux;
  const d = Math.hypot(Math.max(p.u0 - u, 0, u - p.u1), Math.max(Math.abs(v) - p.a, 0));
  const w = p.blend ?? PAD_BLEND;
  if (d >= w) return 0;
  const t = 1 - d / w;
  let k = t * t * (3 - 2 * t);
  // A trail that passes by the deck, not over it, keeps its own ground, so the station makes no hump or dip in it.
  if (p.by && d > 0) for (const [ax, az, bx, bz, half] of p.by) {
    const ex = bx - ax, ez = bz - az, q = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    const m = Math.min(1, Math.max(0, (Math.hypot(x - ax - ex * q, z - az - ez * q) - half - 0.2) / 3.5));
    if (m < 1) k = Math.min(k, m * m * (3 - 2 * m));
  }
  return k;
}
// The ground eased onto the pads near by: on a pad, exactly its level; between two pads' rims, a blend of both (a station can
// sit near another one's, as where one lift sets you down by the next one's bottom).
function padded(pads, x, z, h) {
  let sum = 0, most = 0, y = 0;
  for (const p of pads) {
    const w = padHold(p, x, z);
    if (w >= 1) return p.y;
    sum += w; y += w * p.y; most = Math.max(most, w);
  }
  if (!sum) return h;
  for (const [kx, kz, r] of PAD_KEEP) {       // a campsite near a station keeps its own ground: the easing dies away toward it
    const d = Math.hypot(x - kx, z - kz);
    if (d < r + 8) { const t = Math.max(0, (d - r) / 8); most *= t * t * (3 - 2 * t); }
  }
  return h + (y / sum - h) * most;
}
await stage(0.06, 'Shaping lumps and hollows');
// ---- Lumps and hollows: a little made-up roughness on top of the real ground ----
// rough says how lumpy the ground is at each spot (2 m cells, 0 to 255): woods a lot, singletrack
// some, fire roads a little; tarmac, water and building plots not at all. Blurred so it fades in.
const RN = HALF;
rough = new Uint8Array(RN * RN);
(() => {
for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++) {
  const x = i * 2 + 1 - HALF, z = j * 2 + 1 - HALF, g = grid[cell(x, z)];
  rough[j * RN + i] = g >= WATER0 || sitesAt(x, z).some(([sx, sz, flat]) => Math.hypot(x - sx, z - sz) < flat + 8) || (PLACES.pads && BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 4 && Math.abs(z - b.z) < b.d / 2 + 4)) ? 0
    : [keepClear[cell(x, z)] >= 2 ? 90 : 255, 0, 65, 150, 110, 0, 255, 0, 90, 0][g];   // bare rock keeps every edge
}
})();
(() => {
for (let pass = 0; pass < 2; pass++) {
  const next = new Uint8Array(RN * RN);
  for (let j = 1; j < RN - 1; j++) for (let i = 1; i < RN - 1; i++) {
    let sum = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) sum += rough[(j + dj) * RN + i + di];
    next[j * RN + i] = sum / 9;
  }
  rough = next;
}
})();
const lattice = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// A smooth random value from 0 to 1 that changes every `scale` metres.
function wobble(x, z, scale) {
  const fx = x / scale, fz = z / scale, i = Math.floor(fx), j = Math.floor(fz);
  const ax = (fx - i) ** 2 * (3 - 2 * (fx - i)), az = (fz - j) ** 2 * (3 - 2 * (fz - j));
  return (lattice(i, j) * (1 - ax) + lattice(i + 1, j) * ax) * (1 - az) + (lattice(i, j + 1) * (1 - ax) + lattice(i + 1, j + 1) * ax) * az;
}
// How rough the ground is at (x, z), from 0 on tarmac to 1 deep in the woods.
function detail(x, z) {
  const fx = Math.max(0, Math.min(RN - 1.001, (x + HALF) / 2 - 0.5)), fz = Math.max(0, Math.min(RN - 1.001, (z + HALF) / 2 - 0.5));
  const i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * RN + i;
  return ((rough[k] * (1 - ax) + rough[k + 1] * ax) * (1 - az) + (rough[k + RN] * (1 - ax) + rough[k + RN + 1] * ax) * az) / 255;
}
const FINE = amount => amount * amount;   // share of the short bumps kept: all of them in the woods (1), a third on singletrack (0.59)
// Height to add at (x, z): rises and dips about 13 m across, 5 m bumps on top, and 3 m chatter.
// The short bumps fade faster than the long ones as the ground gets smoother, so a trail keeps its
// rollers but does not rattle the bike off the ground the way the open woods do.
function lumps(x, z) {
  const amount = detail(x, z);
  return amount ? 0.6 * amount * ((wobble(x, z, 13) - 0.5) * 1.3 + FINE(amount) * ((wobble(x + 40, z - 17, 5) - 0.5) * 0.5 + (wobble(x - 9, z + 23, 3) - 0.5) * 0.16)) : 0;
}

// A few dirt jumps on the trails. roller = bump height at distance² from its top.
export const roller = d2 => 1.2 * Math.exp(-d2 / 6);
export const ROLLERS = [];
(() => {
  const trails = PATHS.filter(p => p.surface === 'dirt' && p.pts.length > 40);
  for (let i = 0; i < 12; i++) {
    const p = trails[Math.floor(rand() * trails.length)], k = 2 * Math.floor(rand() * p.pts.length / 2);
    if (dry(p.pts[k] + 6, p.pts[k + 1]) || dry(p.pts[k] - 6, p.pts[k + 1])) ROLLERS.push([p.pts[k], p.pts[k + 1]]);
  }
})();

// Built jumps on a made-up map: [x, z, angle, length, height, kind], angle being the way you ride
// it (heading: 0 is +z). A table is a kicker that steepens to its lip, a flat deck and a long landing
// ramp; a drop is a long ramp up and a sudden edge; a roll is a pump-track roller. Both are 3.2 m wide at the top.
export const JUMPS = MAP.jumps || [];
const JUMP_TILES = tiles(JUMPS, j => j[3]);
const jumpsAgain = () => { JUMP_TILES.clear(); for (const [k, list] of tiles(JUMPS, j => j[3])) JUMP_TILES.set(k, list); };
const DUG = [];   // jumps dug by trail work (digJump below), in the same shape
export const OWN_JUMPS = [];   // kickers you dug yourself with a spade (ownTrail.js), in the same shape
const flowRaster = [];   // flow zones laid after load (layFlow, at the end of this file): each one's graded ground and its jumps
const ease = t => t * t * (3 - 2 * t);
// A seventh number, if given, narrows it (a dug trail jump is 0.8 as wide).
function jumpHeight(x, z, [jx, jz, angle, len, h, kind, wide = 1]) {
  const dx = x - jx, dz = z - jz, s = (dx * Math.sin(angle) + dz * Math.cos(angle)) / len + 0.5, side = Math.abs(dx * Math.cos(angle) - dz * Math.sin(angle)) / wide;
  if (s <= 0 || s >= 1 || side > 2.8) return 0;
  const across = side < 1.6 ? 1 : ease(1 - (side - 1.6) / 1.2);
  if (kind === 'roll' || kind === 'wave' || kind === 'pump') return across * h * 0.5 * (1 - Math.cos(2 * Math.PI * s));   // a wave is a bike park's roller
  if (kind === 'drop') return across * h * (s < 0.88 ? ease(Math.min(1, s / 0.6)) : Math.max(0, 1 - (s - 0.88) / 0.03));
  return across * h * (s < 0.3 ? (s / 0.3) ** 1.7 : s < 0.55 ? 1 : ease(1 - (s - 0.55) / 0.45));
}

// Berms (a made-up map's bike park, tools/bikepark.mjs): a banked wall of dirt round the outside of a turn,
// [side, height, x0, z0, x1, z1, ...] along the trail's line, side 1 when the outside is on the right going along it.
// Across the trail the ground rises from 1.2 m inside the line to the full height 1.8 m outside it (a bank of
// about 30 degrees where the bike rides), then drops away behind; it fades in and out over 5 m at each end.
// MAP.banks are berms of carved rock (Homespoke's desert), [side, height, wide, x0, z0, ...]: `wide` times as broad and tall as one of dirt, so no steeper.
export const BERMS = [...(MAP.berms || []).map(([side, h, ...p]) => ({ side, h, p })), ...(MAP.banks || []).map(([side, h, wide, ...p]) => ({ side, h, p, wide }))].map(b => {
  const xs = b.p.filter((_, i) => i % 2 === 0), zs = b.p.filter((_, i) => i % 2), out = 3.5 * (b.wide ?? 1);
  return { ...b, x0: Math.min(...xs) - out, x1: Math.max(...xs) + out, z0: Math.min(...zs) - out, z1: Math.max(...zs) + out };
});
// The map's own berms by 32 m square, so a spot looks only at the few near it. Berms added later (the pump track's,
// ones dug or tried out) come after these in BERMS and are few: they are looked through one by one.
const BERM_TILE = 32, bermTiles = new Map(), BERM_OUT = 4.5;   // BERM_OUT: how far past its box a berm's fill can reach
let BERMS_LAID = BERMS.length;
function tileBerm(b) {
  for (let i = Math.floor((b.x0 - BERM_OUT) / BERM_TILE); i <= Math.floor((b.x1 + BERM_OUT) / BERM_TILE); i++) for (let j = Math.floor((b.z0 - BERM_OUT) / BERM_TILE); j <= Math.floor((b.z1 + BERM_OUT) / BERM_TILE); j++) {
    const k = i * 8192 + j;
    bermTiles.has(k) ? bermTiles.get(k).push(b) : bermTiles.set(k, [b]);
  }
}
for (const b of BERMS) tileBerm(b);
export function bermLift(x, z) {
  if (onExactRoad(x, z)) return 0;
  if (benched) return bermShape(x, z, 0, true);
  let top = 0;
  const near = bermTiles.get(Math.floor(x / BERM_TILE) * 8192 + Math.floor(z / BERM_TILE));
  for (let n = 0, later = BERMS.length - BERMS_LAID, all = (near ? near.length : 0) + later; n < all; n++) {
    const b = n < later ? BERMS[BERMS_LAID + n] : near[n - later];
    if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
    let best = Infinity, d = 0, s = 0, run = 0;
    for (let i = 0; i < b.p.length - 2; i += 2) {
      const ax = b.p[i], az = b.p[i + 1], dx = b.p[i + 2] - ax, dz = b.p[i + 3] - az, L = Math.hypot(dx, dz) || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (L * L))), dist = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (dist < best) { best = dist; d = ((x - ax) * -dz + (z - az) * dx) / L * b.side; s = run + t * L; }
      run += L;
    }
    const across = d < -1.2 || d > 3 ? 0 : d < 1.8 ? ease((d + 1.2) / 3) : ease((3 - d) / 1.2);
    const lift = across ? b.h * across * ease(Math.min(1, s / 5, (run - s) / 5)) : 0;
    if (lift > top) top = lift;
  }
  return top;
}
// The berms as they are ridden (Finn, 2026-12-22: "berms in general should just be like more chill ... now they're kind of like
// lumpy and too sharp", and one "launched me over the edge"). The shape above is what everything was placed round, so it is only
// used until the benching; from then on a berm is lower and wider: 0.8 to 1 m high, rising over 4.2 m to about 16 to 20 degrees at its
// steepest, with a level shoulder along the top and a long back slope instead of a knife edge. Its line is rounded (a corner in the line was a crease up
// the bank), and one of the map's own, or a dug one, is graded: it stands on its line's own height, smoothed along, not on
// the bumps and the falling hillside beside it.
const BANK_IN = -1.5, BANK_TOP = 2.7, SHOULDER = 3.3, BACK = 4;
const softer = (a, rounds) => {                          // each value eased toward its neighbours, the ends held
  for (let k = 0; k < rounds; k++) { let was = a[0]; for (let i = 1; i < a.length - 1; i++) { const here = a[i]; a[i] = (was + 2 * here + a[i + 1]) / 4; was = here; } }
  return a;
};
function shape(b) {
  const xs = [], zs = [];                                // its line in steps of a metre, rounded
  for (let i = 0; i < b.p.length - 2; i += 2) {
    const dx = b.p[i + 2] - b.p[i], dz = b.p[i + 3] - b.p[i + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz)));
    for (let k = 0; k < n; k++) { xs.push(b.p[i] + dx * k / n); zs.push(b.p[i + 1] + dz * k / n); }
  }
  xs.push(b.p[b.p.length - 2]); zs.push(b.p[b.p.length - 1]);
  softer(xs, 8); softer(zs, 8);
  b.line = xs.flatMap((x, i) => [x, zs[i]]);
  b.high = Math.min(1, 0.45 + 0.35 * b.h) * (b.wide ?? 1);
}
function gradeBerm(b) {                                  // the height it stands on, along its line: the ground there without any berm
  shape(b);
  b.base = softer(Array.from({ length: b.line.length / 2 }, (_, i) => height(b.line[2 * i], b.line[2 * i + 1], true, null)), 32);
}
// h: the ground without the berms. Gives it with them (or, with `bank`, only how much bank there is).
function bermShape(x, z, h, bank = false) {
  const near = bermTiles.get(Math.floor(x / BERM_TILE) * 8192 + Math.floor(z / BERM_TILE));
  let top = 0;
  for (let n = 0, later = BERMS.length - BERMS_LAID, all = (near ? near.length : 0) + later; n < all; n++) {
    const b = n < later ? BERMS[BERMS_LAID + n] : near[n - later];
    if (x < b.x0 - BERM_OUT || x > b.x1 + BERM_OUT || z < b.z0 - BERM_OUT || z > b.z1 + BERM_OUT) continue;
    if (!b.line) shape(b);
    const q = b.line;
    let best = Infinity, d = 0, s = 0, run = 0, base = 0;
    for (let i = 0; i < q.length - 2; i += 2) {
      const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], L = Math.hypot(dx, dz) || 1, ox = x - q[i], oz = z - q[i + 1];
      const t = Math.max(0, Math.min(1, (ox * dx + oz * dz) / (L * L))), dist = Math.hypot(ox - dx * t, oz - dz * t);
      if (dist < best) { best = dist; d = dist * Math.sign((ox * -dz + oz * dx) * b.side); s = run + t * L; if (b.base) base = b.base[i / 2] + (b.base[i / 2 + 1] - b.base[i / 2]) * t; }
      run += L;
    }
    const wide = b.wide ?? 1, shoulder = SHOULDER * wide;
    if (d < BANK_IN - 1.5 || d > shoulder + BACK) continue;
    const fade = Math.min(6, run / 3), ends = ease(Math.min(1, s / fade, (run - s) / fade));   // it fades in and out over 6 m, less on a short one
    if (!ends) continue;
    const [road, room] = b.dug ? [1, 1] : offRoad(x, z, b), back = 1.2 + (BACK - 1.2) * room;
    // (one dug by hand stands where it was flagged, whatever is beside it; past any other, another tread out past the bank keeps its own ground)
    const w = ends * (n < later ? 1 : road) * (1 - ease(Math.max(0, 1 - room * BACK / 1.5)) * ease(Math.max(0, Math.min(1, (d - 1.5) / 1.2)))) * (d > shoulder ? ease(Math.max(0, 1 - (d - shoulder) / back)) : 1), rise = b.high * ease(Math.max(0, Math.min(1, (d - BANK_IN) / ((BANK_TOP - BANK_IN) * wide))));
    if (bank || !b.base) top = Math.max(top, w * rise);
    else h += (base + rise - h) * w * (d < BANK_IN + 0.5 ? ease((d - BANK_IN + 1.5) / 2) : 1);
  }
  return bank ? top : h + top;
}
// The berm at a spot, for the bike to be carried round it (physics.js): { b, s: how far along its line, run: its length, d: how far toward its
// outside, a: which way the line runs there }, or null. From 3.6 m inside the line to the back of the bank's shoulder.
export function bermLine(x, z, keep = null) {
  if (aloft(x, z)) return null;
  if (CROSSINGS.length && onBridge(x, z)?.bridge.high) return null;   // up on a bridge's deck, not on the berm beside its end
  if (onExactRoad(x, z)) return null;                                 // nor up on a road's, nor where a road is laid over it
  let found = null;
  const near = bermTiles.get(Math.floor(x / BERM_TILE) * 8192 + Math.floor(z / BERM_TILE));
  for (let n = 0, later = BERMS.length - BERMS_LAID, all = (near ? near.length : 0) + later; n < all; n++) {
    const b = n < later ? BERMS[BERMS_LAID + n] : near[n - later];
    if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
    if (!b.line) shape(b);
    const q = b.line;
    let run = 0, best = null;
    for (let i = 0; i < q.length - 2; i += 2) {
      const ax = q[i], az = q[i + 1], dx = q[i + 2] - ax, dz = q[i + 3] - az, L = Math.hypot(dx, dz) || 1;
      const along = ((x - ax) * dx + (z - az) * dz) / (L * L), t = Math.max(0, Math.min(1, along)), dist = Math.hypot(x - ax - dx * t, z - az - dz * t);
      // (past either end is off the berm, not beside it)
      const off = i === 0 && along < 0 || i === q.length - 4 && along > 1;
      if ((!off || b.wide) && (!best || dist < best.dist)) best = { off, b, dist, s: run + t * L, d: ((x - ax) * -dz + (z - az) * dx) / L * b.side, a: Math.atan2(dx, dz) };
      run += L;
    }
    // Up to 2.6 m past its end a berm of dirt still answers from the piece before the last, and turns the bike a touch longer: without that more rides came off
    // on the inside (3% to 8% on The Big Ring). Where one bank hands over to the next it is a jerk on the bars, so a `wide` one ends where it ends.
    if (best && !best.off && best.dist < 3.6 * (b.wide ?? 1) && (!found || b === keep || (found.b !== keep && best.dist < found.dist))) { found = best; found.run = run; }
  }
  return found;
}
// A place on a berm's line, s metres along it and `out` metres toward its outside (straight on past its ends).
export function bermPoint(b, s, out) {
  const q = b.line;
  let run = 0;
  for (let i = 0; i < q.length - 2; i += 2) {
    const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], L = Math.hypot(dx, dz) || 1;
    if (s <= run + L || i === q.length - 4) { const t = (s - run) / L; return [q[i] + dx * t - dz / L * out * b.side, q[i + 1] + dz * t + dx / L * out * b.side]; }
    run += L;
  }
}
// Where a bike park trail comes out over a road or a gravel road, its berm used to stand right across it: up to 1.9 m of bank in
// a metre of road (Finn, 2026-12-22: "sharp bumps that would cause you to fly up in the air"). A berm now stops short of the
// tread: none within half a metre of its edge, all of it 2 m farther out. One on the road's own bend stays
// as it is. From the benching on, so nothing placed moved. offRoad gives [how much of the berm there is here, how much room its
// back slope has]: beside any other trail, or another leg of its own, the back is short, so it doesn't bury the tread.
const crosses = (b, p) => {                               // does path p cross berm b, rather than run along it?
  b.crossed ??= new Map();
  if (!b.crossed.has(p)) {
    let near = 0;
    for (let i = 0; i < b.p.length; i += 2) if (lineGap(p, b.p[i], b.p[i + 1]) < 0.7) near++;
    b.crossed.set(p, near < b.p.length / 2 * 0.6);
  }
  return b.crossed.get(p);
};
function lineGap(p, x, z) {
  let gap = Infinity;
  for (let i = 0; i < p.pts.length - 2; i += 2) {
    const dx = p.pts[i + 2] - p.pts[i], dz = p.pts[i + 3] - p.pts[i + 1], t = Math.max(0, Math.min(1, ((x - p.pts[i]) * dx + (z - p.pts[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
    gap = Math.min(gap, Math.hypot(x - p.pts[i] - dx * t, z - p.pts[i + 1] - dz * t));
  }
  return gap;
}
const otherTread = (b, p, i) => {                            // is piece i of path p some other tread than the one the berm stands on?
  b.others ??= new Map();
  let known = b.others.get(p);
  if (!known) b.others.set(p, known = new Uint8Array(p.bench.pts.length / 2));
  if (!known[i]) { const q = p.bench.pts; known[i] = lineGap({ pts: b.line }, (q[2 * i] + q[2 * i + 2]) / 2, (q[2 * i + 1] + q[2 * i + 3]) / 2) > 2.5 ? 2 : 1; }
  return known[i] === 2;
};
function offRoad(x, z, b) {
  const segs = benchSegs.get(benchKey(Math.floor(x / BENCH_TILE), Math.floor(z / BENCH_TILE))) || NONE;
  let road = 1, room = 1;
  for (let n = 0; n < segs.length; n += 2) {
    const p = segs[n], i = 2 * segs[n + 1], q = p.bench.pts, graded = GRADED[p.surface];
    if (!graded && !p.name) continue;
    const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
    const gap = Math.hypot(x - q[i] - dx * t, z - q[i + 1] - dz * t) - p.half - 0.5;
    if (gap >= BACK) continue;
    if (graded && gap < 2 && crosses(b, p)) road = Math.min(road, ease(Math.max(0, gap / 2)));
    if (otherTread(b, p, segs[n + 1])) room = Math.min(room, Math.max(0, gap / BACK));
  }
  return [road, room];
}

// ---- Benched trails (Finn, 2026-12-20: "if a trail (like a fire road) is along a semi steep hill, level it somewhat so it's
// not at a crazy slant. take inspiration from real life trail design") ----
// A real trail across a hillside is benched: the uphill side cut away and the spoil filled out on the downhill side, so the
// tread is level across but for a few per cent of outslope that sheds water. Here every path's tread takes the height of its
// own centre line (so the trail's profile along its length is just as it was: its rollers, its grade, its pars), tipped downhill
// by a fifth of the hill's own slope and at most OUTSLOPE; past the tread's edge a cut bank and a fill slope, wider the steeper
// the hill, ease back into the land. Where treads meet or run side by side (a junction, the legs of a switchback) each keeps
// its own tread and they share the ground between by nearness, a steep bank where one leg runs close over another. Not under water or on a bridge, and it fades in
// over FADE metres from either. It is switched on by benchTrails(), which main.js and check.mjs call once every module has
// placed its things on the land as it was, so nothing placed moved; node tools that never call it see the old ground.
const OUTSLOPE = { road: 0.02, gravel: 0.03, dirt: 0.045, rock: 0.045 }, KEEP = 0.2, FADE = 10, BENCH_TILE = 32, BENCH_REACH = 9;
const GRADED = { road: true, gravel: true };   // graded along their length
const BEND = 16;                              // metres of radius a bend turns on, at most, to be planed smooth
const EVEN = 1.2;                              // metres an opened bend is cut or filled to climb evenly, at most
const SMOOTHED = MAP_ID === 'fourwinds';       // smoothed all along, and level where they meet (Finn, 2026-12-29; other maps as they were)
let benched = false;
const benchSegs = new Map(), benchTiles = new Map(), benchKey = (i, j) => (i + 512) * 4096 + j + 512;
// keep: [ax, az, bx, bz, r] lanes whose ground is left as it was (the shooting ranges' lines of fire, placed on the land
// before the benching: a cut bank between the mat and a target would stop every stone). Full within r, gone 3 m beyond.
let benchKeep = [];
export function benchTrails(keep = []) {
  if (benched) return;
  benchKeep = keep;
  for (const p of PATHS) benchLine(p);
  if (SMOOTHED) {
    const lines = PATHS.filter(p => p.bench && !(p.groomed && !p.name));
    for (const p of PATHS) if (p.bench && p.groomed && !p.name && p.bench.on.length < 80) { const host = lines.filter(q => q.groomed || q.surface === 'dirt').find(q => boxGap(q, p.pts[0], p.pts[1]) < 3 && lineGap(q, p.pts[0], p.pts[1]) < 3 && lineGap(q, p.pts.at(-2), p.pts.at(-1)) < 3); p.bench.paint = !!host; }
    meetLevel();
  }
  benchIndex();
  // A skinny stands on the tread as it is now, its deck as far over the ground at its lowest as it was.
  const over = SKINNIES.map(s => {
    const at = u => [s.a[0] + Math.sin(s.heading) * u, s.a[1] + Math.cos(s.heading) * u], line = u => s.ya + (s.yb - s.ya) * (u - s.ramp) / (s.len - 2 * s.ramp);
    let least = Infinity;
    for (let u = s.ramp; u <= s.len - s.ramp; u += 0.5) least = Math.min(least, line(u) + s.H - height(...at(u), false));
    return [at, Math.max(0.3, least)];   // and no lower than 30 cm: a bike coming up over the bench's edge is not lifted onto it
  });
  benched = true;
  for (const b of BERMS.slice(0, BERMS_LAID)) gradeBerm(b);
  for (const p of POOLS) p.rim = [0, 1, 2, 3, 4, 5, 6, 7].reduce((sum, i) => { const u = Math.cos(i * 0.785) * p.a, v = Math.sin(i * 0.785) * p.b; return sum + height(p.x + u * p.s + v * p.c, p.z + u * p.c - v * p.s, false) / 8; }, 0);
  for (const p of POOLS) p.y = p.rim;
  SKINNIES.forEach((s, i) => {
    const [at, least] = over[i];
    s.ya = height(...at(s.ramp), false); s.yb = height(...at(s.len - s.ramp), false);
    for (let u = s.ramp; u <= s.len - s.ramp; u += 0.5) s.H = Math.max(s.H, +(height(...at(u), false) + least - (s.ya + (s.yb - s.ya) * (u - s.ramp) / (s.len - 2 * s.ramp))).toFixed(2));
  });
}
// One way's own ground: the height of its line, how it tips and how far its banks go.
function benchLine(p) {
  if (p.street) return;
  if (p.grade) return;                                        // a station yard's way has a line of its own (wayGround)
  const pts = [], from = [];                                  // the line in steps of 3 m or less (the Fells' real trails have corners far apart); from: which of the path's points each is at
  for (let i = 0; i < p.pts.length; i += 2) {
    if (i) for (let k = 1, x0 = p.pts[i - 2], z0 = p.pts[i - 1], m = Math.ceil(Math.hypot(p.pts[i] - x0, p.pts[i + 1] - z0) / 3); k < m; k++) { pts.push(x0 + (p.pts[i] - x0) * k / m, z0 + (p.pts[i + 1] - z0) * k / m); from.push(i / 2 - 1 + k / m); }
    pts.push(p.pts[i], p.pts[i + 1]); from.push(i / 2);
  }
  const n = pts.length / 2, F = Float32Array.from({ length: n }, (_, i) => Math.max(1.3, wideAt(p, from[i]) + 0.6)), cap = OUTSLOPE[p.surface] ?? 0.045;
  const y = new Float32Array(n), tip = new Float32Array(n), bank = new Float32Array(n), on = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = pts[2 * i], z = pts[2 * i + 1], a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dx = pts[2 * b] - pts[2 * a], dz = pts[2 * b + 1] - pts[2 * a + 1], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, f = F[i];
    y[i] = ground(x, z) + lumps(x, z);
    const fall = (ground(x + nx * f, z + nz * f) + lumps(x + nx * f, z + nz * f) - ground(x - nx * f, z - nz * f) - lumps(x - nx * f, z - nz * f)) / (2 * f);
    tip[i] = Math.max(-cap, Math.min(cap, fall * KEEP));
    bank[i] = Math.max(2, Math.min(7, 1.5 + 2.5 * Math.abs(fall) * f));
    on[i] = !inside(x, z) || grid[cell(x, z)] >= WATER0 || (BRIDGES.length && onBridge(x, z, 1)) ? 0 : 1;
  }
  // full strength only FADE metres along the trail from water or a bridge
  for (const dir of [1, -1]) for (let i = dir > 0 ? 1 : n - 2, run = 0; i >= 0 && i < n; i += dir) {
    const step = Math.hypot(pts[2 * i] - pts[2 * (i - dir)], pts[2 * i + 1] - pts[2 * (i - dir) + 1]);
    on[i] = Math.min(on[i], on[i - dir] + step / FADE);
  }
  // A road or a gravel road is graded along its length too (Finn, 2026-12-22: no "sharp bumps that would cause you to fly up in the
  // air"): sharp creases are eased out over some 7 m either way, by 35 cm at the most, so long hills stay. Its ends, and wherever it is not benched, hold.
  const gaps = new Float32Array(n);
  for (let i = 1; i < n; i++) gaps[i] = Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]);
  if (GRADED[p.surface]) y.set(graded(y, gaps, i => on[i] > 0, 0.35));
  // Every bend but a rock trail's is smooth ground too (Finn, 2026-12-22: corners "kind of like lumpy and too sharp ... at least switchback
  // ones"): its lumps are planed off, and where it was opened out (openTrails) the turn is cut and filled to an even climb, as a switchback's platform is.
  if (p.surface !== 'rock') {
    const R = radii(pts), bend = Uint8Array.from(R, (_, i) => { for (let k = Math.max(0, i - 2); k <= Math.min(n - 1, i + 2); k++) if (R[k] < BEND) return 1; return 0; });
    let flat = graded(y, gaps, i => on[i] >= 1 && bend[i], 0.35, 12);
    if (p.eased) flat = graded(flat, gaps, i => on[i] >= 1 && p.eased[Math.round(from[i])], EVEN, 40);
    for (let i = 0; i < n; i++) { bank[i] = Math.min(7, bank[i] + 1.5 * Math.abs(flat[i] - y[i])); y[i] = flat[i]; }
  }
  if (SMOOTHED && p.surface !== 'rock') {                    // The Big Ring's are smoothed all along (planed, trailshape.js)
    const flat = planed(y, gaps, i => on[i] >= 1, 0.9, 24);
    for (let i = 0; i < n; i++) { bank[i] = Math.min(7, bank[i] + 1.5 * Math.abs(flat[i] - y[i])); y[i] = flat[i]; }
  }
  if (p.climb) {                                              // moved ways that may climb no steeper than this where they run now (oneroad.js): halfway between the lowest and the highest line that keeps to it
    const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + gaps[i]);
    const g = i => p.climb[Math.floor(from[i])] || 9, lo = Float32Array.from(y), hi = Float32Array.from(y);
    for (const dir of [1, -1]) for (let i = dir > 0 ? 1 : n - 2; i >= 0 && i < n; i += dir) { const e = Math.min(g(i), g(i - dir)) * Math.abs(s[i] - s[i - dir]); lo[i] = Math.min(lo[i], lo[i - dir] + e); hi[i] = Math.max(hi[i], hi[i - dir] - e); }
    for (let i = 0; i < n; i++) if (on[i] > 0) { const v = (lo[i] + hi[i]) / 2; bank[i] = Math.min(7, bank[i] + 1.5 * Math.abs(v - y[i])); y[i] = v; }
  }
  p.bench = { pts, F, y, tip, bank, on, gaps, along: p.along && Uint8Array.from(from, i => p.along[Math.floor(i)] && p.along[Math.ceil(i)] ? 1 : 0) };
}
function benchIndex() {
  benchSegs.clear(); benchTiles.clear(); RESHAPED.length = 0;
  for (const p of PATHS) {
    if (!p.bench || p.bench.paint) continue;
    const { pts, F, bank, on, along } = p.bench, n = on.length;
    for (let i = 0; i < n - 1; i++) {
      if (!on[i] && !on[i + 1] || along?.[i] && along[i + 1]) continue;
      const x0 = pts[2 * i], z0 = pts[2 * i + 1], x1 = pts[2 * i + 2], z1 = pts[2 * i + 3], r = Math.max(F[i], F[i + 1]) + Math.max(bank[i], bank[i + 1]) + 1;
      for (let ti = Math.floor((Math.min(x0, x1) - r) / BENCH_TILE); ti <= Math.floor((Math.max(x0, x1) + r) / BENCH_TILE); ti++) {
        for (let tj = Math.floor((Math.min(z0, z1) - r) / BENCH_TILE); tj <= Math.floor((Math.max(z0, z1) + r) / BENCH_TILE); tj++) {
          const k = benchKey(ti, tj);
          benchSegs.has(k) ? benchSegs.get(k).push(p, i) : benchSegs.set(k, [p, i]);
        }
      }
    }
  }
}
// Where two treads cross or run into each other they come to one height, half the way each, and the change fades along both over MEET metres: a
// trail comes over a road, or on to another's tread, without a step.
// Side by side, near enough that their treads touch, they come together as far as they touch. A
// bike park's nameless dirt pads (under its jumps and berms) are only paint there: the trail they lie by makes the ground.
const MEET = 25;
// A leveled piece (LEVELED) lies on its road, which has had its corners opened since, or been moved: point for point where the road goes now.
export function fitLeveled() {
  const fitted = [];
  for (const p of YARD_WAYS) if (p.of) {
    const [q, a, back] = p.of, n = p.pts.length / 2, pts = [];
    for (let i = 0; i < n; i++) { const k = 2 * (a + (back ? n - 1 - i : i)); pts.push(q.pts[k], q.pts[k + 1]); }
    if (pts.some((v, i) => Math.abs(v - p.pts[i]) > 0.3)) { moveRoad(p, 0, pts); fitted.push(p); }
  }
  if (fitted.length) tileWays();
  return fitted;
}
// Ways moved after the benching (oneroad.js) get ground of their own where they run now, level with whatever they cross or join; the shelf cut for the old line goes.
export function benchAgain(ways) {
  if (!benched) return;
  const stood = standing();
  for (const b of BERMS) b.others = b.crossed = null;         // what a banked corner knew of the treads beside it
  const kept = new Map(benchTiles), theirs = () => { for (const [k, segs] of benchSegs) for (let i = 0; i < segs.length; i += 2) if (ways.has(segs[i])) { kept.delete(k); break; } };
  theirs();                                                   // the squares no moved way reaches, before or after, are as they were
  for (const [x0, z0, x1, z1] of RESHAPED) for (const k of kept.keys()) { const x = (Math.floor(k / 4096) - 512) * BENCH_TILE, z = (k % 4096 - 512) * BENCH_TILE, out = 2 * CELL; if (x + BENCH_TILE > x0 - out && x < x1 + out && z + BENCH_TILE > z0 - out && z < z1 + out) kept.delete(k); }   // and no land made anew either
  for (const p of ways) if (p.bench) benchLine(p);
  meetLevel(ways); benchIndex(); theirs();
  for (const [k, g] of kept) benchTiles.set(k, g);
  const gone = stood.map(([x, z, r, y, too]) => [x, z, r, y - height(x, z, false), too]).filter(p => Math.abs(p[3]) > 0.1);
  PINS.push(...gone);
  for (const [x, z, r] of gone) for (let i = Math.floor((x - r - PIN_OUT) / BENCH_TILE) - 1; i <= Math.floor((x + r + PIN_OUT) / BENCH_TILE); i++) for (let j = Math.floor((z - r - PIN_OUT) / BENCH_TILE) - 1; j <= Math.floor((z + r + PIN_OUT) / BENCH_TILE); j++) benchTiles.delete(benchKey(i, j));
}
function meetLevel(only = null) {

  const SQ = 8, at = new Map(), all = PATHS.filter(p => p.bench && !p.bench.paint);
  for (const p of all) { const { pts, along } = p.bench; for (let i = 0; i < pts.length / 2 - 1; i++) { if (along?.[i] && along[i + 1]) continue; const k = Math.floor(pts[2 * i] / SQ) * 65536 + Math.floor(pts[2 * i + 1] / SQ); at.has(k) ? at.get(k).push(p, i) : at.set(k, [p, i]); } }
  const pairs = new Map((only ? all.filter(p => only.has(p)) : all).map(p => {                         // for each point on another's tread: [point, the other, its piece, how far along that, share of the way it goes]
    const { pts, on, F, along } = p.bench, out = [];
    for (let i = 0; i < on.length; i++) {
      const x = pts[2 * i], z = pts[2 * i + 1], a = Math.floor(x / SQ), b = Math.floor(z / SQ);
      let best = 5, hit = null;
      if (on[i] >= 1) for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) { const l = at.get(u * 65536 + v); if (l) for (let s = 0; s < l.length; s += 2) {
        const q = l[s], j = l[s + 1];
        if (q === p) continue;
        const P = q.bench.pts, dx = P[2 * j + 2] - P[2 * j], dz = P[2 * j + 3] - P[2 * j + 1], t = Math.max(0, Math.min(1, ((x - P[2 * j]) * dx + (z - P[2 * j + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(P[2 * j] + dx * t - x, P[2 * j + 1] + dz * t - z) , G = q.bench.F[j], touch = d <= G ? 1 : ease(Math.max(0, 1 - (d - G) / F[i])) * ease(Math.max(0, 1 - Math.abs(q.bench.y[j] - p.bench.y[i]) / 1.5));   // (a road a storey up the bank is no neighbour)
        if (d < best && (touch > 0 || along?.[i] && d < 4)) { best = d; hit = [i, q, j, t, along?.[i] ? 1 : (q.bench.on[j] < 1 ? 1 : 0.5) * touch]; }
      } }
      if (hit) out.push(hit);
    }
    return [p, out];
  }));
  for (let go = 0; go < 5; go++) {
    const next = [];
    for (const [p, list] of pairs) if (list.length) {
      const B = p.bench, by = lifted(B.y.length, B.gaps, list.map(([i, q, j, t, share]) => [i, share * (q.bench.y[j] * (1 - t) + q.bench.y[j + 1] * t - B.y[i])]), MEET), soft = graded(by, B.gaps, () => true, Infinity, 10);
      next.push([B, soft]);
    }
    for (const [B, by] of next) for (let i = 0; i < by.length; i++) if (by[i] && B.on[i] >= 1) { B.y[i] += by[i]; B.bank[i] = Math.min(7, B.bank[i] + 1.5 * Math.abs(by[i])); }
  }
}
// Where a step, a stair or the end of a bridge stood before the ways beside it were moved, the ground keeps its height: [x, z, radius, how far it had gone, on a tread too].
const PINS = [], PIN_OUT = 4;
function pinned(x, z, tread, pins) {        // pins: the ones that reach this square (pinsBy)
  let sum = 0, all = 0;
  for (const [px, pz, r, up, too] of pins) { const d = Math.hypot(x - px, z - pz); if (d < r + PIN_OUT) { const w = ease(Math.min(1, (r + PIN_OUT - d) / PIN_OUT)) * (too ? 1 : 1 - tread); sum += w * up; all += w; } }
  return all ? sum / Math.max(1, all) : 0;
}
const pinsBy = (ti, tj) => PINS.filter(([x, z, r]) => x + r + PIN_OUT >= ti * BENCH_TILE && x - r - PIN_OUT <= (ti + 1) * BENCH_TILE && z + r + PIN_OUT >= tj * BENCH_TILE && z - r - PIN_OUT <= (tj + 1) * BENCH_TILE);
function standing() {                          // [x, z, radius, height now, on a tread too]
  const at = (x, z, r, too) => [x, z, r, height(x, z, false), too], out = FLOORS.filter(f => f.k === 'hike' || f.k === 'tee').map(f => at(f.x, f.z, f.r ?? f.hd, false));
  for (const b of BRIDGES) if (b.style === 'foot') for (const [p, q] of [[b.a, b.b], [b.b, b.a]]) out.push(at(p[0] + (p[0] - q[0]) / b.len * 1.5, p[1] + (p[1] - q[1]) / b.len * 1.5, 1.5, true));
  return out;
}
// What benching adds to the ground at each corner of a 32 m square's 1 m grid, in millimetres; made when first asked for.
function benchTile(k, ti, tj) {
  const pins = PINS.length ? pinsBy(ti, tj) : PINS, segs = benchSegs.get(k) ?? (pins.length ? [] : null), M = BENCH_TILE + 1;
  if (!segs) { benchTiles.set(k, null); return null; }
  const out = new Int16Array(M * M);
  let any = false;
  const pieces = segs.length / 2, AX = new Float64Array(pieces), AZ = new Float64Array(pieces), DX = new Float64Array(pieces), DZ = new Float64Array(pieces), row = new Int32Array(pieces);
  for (let s = 0; s < pieces; s++) { const P = segs[2 * s].bench.pts, i = segs[2 * s + 1]; AX[s] = P[2 * i]; AZ[s] = P[2 * i + 1]; DX[s] = P[2 * i + 2] - AX[s]; DZ[s] = P[2 * i + 3] - AZ[s]; }
  for (let cj = 0; cj < M; cj++) { let inRow = 0; for (let s = 0; s < pieces; s++) if (!(Math.abs(tj * BENCH_TILE + cj - AZ[s]) > BENCH_REACH + Math.abs(DZ[s]))) row[inRow++] = s;   // the pieces that can reach this row
  for (let ci = 0; ci < M; ci++) {
    const x = ti * BENCH_TILE + ci, z = tj * BENCH_TILE + cj;
    // Each time a trail comes nearest it counts once, at that spot. (All its pieces within reach used to count alike, each held at its end nearest
    // here: the ground lay flat round every joint and dropped between, a step every 15 to 25 ft on every trail, 2026-12-29.)
    let top = 0, sum = 0, sumY = 0, was = null, had = -9, dWas = Infinity, w1 = 0, d1 = 0, y1 = 0, falling = false;
    const count = () => { if (!falling || w1 <= 0) return; const share = w1 / (Math.max(0, d1) + 0.3) ** 2; top = Math.max(top, w1); sum += share; sumY += share * y1; };   // by nearness to the tread's edge: on a tread the ground is that tread's own
    for (let q = 0; q < inRow; q++) {
      const s = row[q], ax = AX[s], dx = DX[s];
      if (Math.abs(x - ax) > BENCH_REACH + Math.abs(dx)) continue;
      const B = segs[2 * s].bench, i = segs[2 * s + 1], az = AZ[s], dz = DZ[s];
      const L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      const ox = x - ax - dx * t, oz = z - az - dz * t, d = Math.hypot(ox, oz);
      if (B !== was || i !== had + 1) { count(); dWas = Infinity; falling = false; }
      was = B; had = i;
      if (d >= dWas - 1e-9) { if (d > dWas + 1e-9) { count(); falling = false; } dWas = d; continue; }   // going away again
      dWas = d; falling = true;
      const reach = B.bank[i] + (B.bank[i + 1] - B.bank[i]) * t, F = B.F[i] + (B.F[i + 1] - B.F[i]) * t;
      if (d >= F + reach) { w1 = 0; continue; }
      const side = Math.max(-F, Math.min(F, (ox * -dz + oz * dx) / Math.sqrt(L2)));   // metres to the left of the line, no farther than the tread's edge
      w1 = (d <= F ? 1 : ease(1 - (d - F) / reach)) * (B.on[i] + (B.on[i + 1] - B.on[i]) * t); d1 = d - F;
      y1 = B.y[i] + (B.y[i + 1] - B.y[i]) * t + side * (B.tip[i] + (B.tip[i + 1] - B.tip[i]) * t);
    }
    count();
    if (!top) { if (pins.length) { const up = pinned(x, z, 0, pins); if (up) { out[cj * M + ci] = Math.round(up * 1000); any = true; } } continue; }
    for (const [ax, az, bx, bz, r] of benchKeep) {
      if (x < Math.min(ax, bx) - r - 3 || x > Math.max(ax, bx) + r + 3 || z < Math.min(az, bz) - r - 3 || z > Math.max(az, bz) + r + 3) continue;
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      top *= 1 - ease(Math.max(0, Math.min(1, (r + 3 - Math.hypot(x - ax - dx * t, z - az - dz * t)) / 3)));
    }
    if (!top) continue;
    out[cj * M + ci] = Math.max(-32000, Math.min(32000, Math.round((top * (sumY / sum - ground(x, z) - lumps(x, z)) + pinned(x, z, top, pins)) * 1000)));
    any = true;
  } }
  benchTiles.set(k, any ? out : null);
  return any ? out : null;
}
function benchAt(x, z) {
  const ti = Math.floor(x / BENCH_TILE), tj = Math.floor(z / BENCH_TILE), k = benchKey(ti, tj);
  let g = benchTiles.get(k);
  if (g === undefined) g = benchTile(k, ti, tj);
  if (!g) return 0;
  const fx = x - ti * BENCH_TILE, fz = z - tj * BENCH_TILE, i = Math.min(BENCH_TILE - 1, Math.floor(fx)), j = Math.min(BENCH_TILE - 1, Math.floor(fz)), ax = fx - i, az = fz - j, m = j * (BENCH_TILE + 1) + i;
  return ((g[m] * (1 - ax) + g[m + 1] * ax) * (1 - az) + (g[m + BENCH_TILE + 1] * (1 - ax) + g[m + BENCH_TILE + 2] * ax) * az) / 1000;
}

// Hollows in bare rock that the rain fills (Homespoke's desert): [{ x, z, a (half length), b (half width), heading, deep, y }]. Dishes, level at the rim, y its
// height; the ground eases to the rim over the next bit of rock. Cut from the benching on, when the land is as it will be ridden.
export const POOLS = (MAP.places?.pools || []).map(p => ({ ...p, y: null, s: Math.sin(p.heading), c: Math.cos(p.heading) }));
const RIM_OUT = 1.8;                          // times its own size, where the easing begins
function hollowed(x, z, h) {
  for (const p of POOLS) {
    const dx = x - p.x, dz = z - p.z, reach = p.a * RIM_OUT;
    if (p.y === null || dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
    const q = Math.hypot((dx * p.s + dz * p.c) / p.a, (dx * p.c - dz * p.s) / p.b);
    if (q < RIM_OUT) h += (p.y - p.deep * ease(Math.max(0, 1 - q)) - h) * ease(Math.min(1, (RIM_OUT - q) / (RIM_OUT - 1)));
  }
  return h;
}

export const YARD_WAYS = [];   // the paths out of a station yard (layYards, at the end of this file), and those to a bridge over a gap (layCrossings)
let WAY_TILES = null;          // them by tile, once layCrossings has laid the last
// The ground on and beside a way: the way's own height across its tread and a shoulder, eased back into the land over WAY_BANK metres,
// and into the paths it joins over its last 3.
const WAY_BANK = 4.5;
function wayGround(x, z, h) {
  for (const p of WAY_TILES ? WAY_TILES.get(tile(x, z)) || NONE : YARD_WAYS) {
    if (boxGap(p, x, z) > p.half + 0.6 + WAY_BANK) continue;
    // One from a bridge's lip is at its full height there, and out past the lip gives way to the gully within a couple of metres.
    let best = Infinity, y = 0, end = 0;
    for (let i = 0, n = p.grade.length; i < n - 1; i++) {
      const ax = p.pts[2 * i], az = p.pts[2 * i + 1], dx = p.pts[2 * i + 2] - ax, dz = p.pts[2 * i + 3] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d >= best) continue;
      const past = p.lip && !i ? Math.max(0, -((x - ax) * dx + (z - az) * dz) / Math.hypot(dx, dz)) : 0;
      best = d + past * 2.5; y = p.grade[i] + (p.grade[i + 1] - p.grade[i]) * t; end = p.lip ? n - 1 - i - t : Math.min(i + t, n - 1 - i - t);
    }
    const w = ease(Math.max(0, Math.min(1, 1 - (best - p.half - 0.6) / WAY_BANK))) * Math.min(1, end / 3);
    h += (y - h) * w;
  }
  return h;
}
// ---- Floors (floors.js): what is built over the ground to stand on, a porch, a platform, a dock, a lift's deck. Each { k, x, z, s and c (the sine and
// cosine of the way it faces), hw across, hd along, y its top, fall (metres it drops a metre along), r (a round one) }. None until layFloors() (main.js,
// check.mjs), once everything is placed, so nothing was laid out round them. From then on `height` is the boards there and eases up onto
// them over RIM metres where they are no higher than a step (KERB); a higher one's side stops you (`blocked`). Well under one, it isn't there (`feetAt`).
// height(x, z, false) is still the ground: what draws a floor stands it on that. ----
export const FLOORS = [];
const RIM = 0.45, KERB = 0.5, FLOOR_TILE = 16;
const floorKey = (x, z) => (Math.floor(x / FLOOR_TILE) + 2048) * 4096 + Math.floor(z / FLOOR_TILE) + 2048;
export function setFloors(list) {
  FLOORS.push(...list); FLOOR_AT = new Map();
  for (const f of FLOORS) {
    const w = (f.r ?? Math.abs(f.c) * f.hw + Math.abs(f.s) * f.hd) + RIM, d = (f.r ?? Math.abs(f.s) * f.hw + Math.abs(f.c) * f.hd) + RIM;
    for (let i = Math.floor((f.x - w) / FLOOR_TILE); i <= Math.floor((f.x + w) / FLOOR_TILE); i++) for (let j = Math.floor((f.z - d) / FLOOR_TILE); j <= Math.floor((f.z + d) / FLOOR_TILE); j++) {
      const k = (i + 2048) * 4096 + j + 2048;
      FLOOR_AT.has(k) ? FLOOR_AT.get(k).push(f) : FLOOR_AT.set(k, [f]);
    }
  }
  return FLOORS;
}
export function dropFloors(where) { const left = FLOORS.filter(f => !where(f)); if (left.length < FLOORS.length) { FLOORS.length = 0; setFloors(left); } }   // some taken up again (discholes.js: the old tees)
// How far (x, z) is outside floor f, 0 on it; and its top there, or at its edge nearest there.
function offFloor(f, x, z) {
  const dx = x - f.x, dz = z - f.z;
  if (f.r) return Math.max(0, Math.hypot(dx, dz) - f.r);
  return Math.hypot(Math.max(0, Math.abs(dx * f.c - dz * f.s) - f.hw), Math.max(0, Math.abs(dx * f.s + dz * f.c) - f.hd));
}
const floorTop = (f, x, z) => f.fall ? f.y - f.fall * Math.max(-f.hd, Math.min(f.hd, (x - f.x) * f.s + (z - f.z) * f.c)) : f.y;
const beneath = (top, f) => feet === null ? !!f.over : feet < top - BELOW || f.over && feetX !== null && Math.abs(f.x - feetX) + Math.abs(f.z - feetZ) > 24;
function floorOver(list, x, z, ground) {
  let y = ground;
  for (const f of list) {
    const out = offFloor(f, x, z);
    if (out >= RIM) continue;
    const top = floorTop(f, x, z), rise = top - ground;
    if (rise <= 0 || beneath(top, f) || out && rise > KERB) continue;
    y = Math.max(y, ground + rise * (1 - out / RIM));
  }
  return y;
}
// The floor at (x, z), or null.
export function onFloor(x, z, margin = 0) {
  if (aloft(x, z)) return null;
  for (const f of FLOOR_AT?.get(floorKey(x, z)) ?? NONE) if (offFloor(f, x, z) <= margin && !beneath(floorTop(f, x, z), f)) return f;
  return null;
}
// Boards, or a lift station's floor: nothing grows there (meadow.js, flowers.js, plants.js), wherever you are standing when it is asked: from the bottom of a hill the floors up it count too.
export const underFloor = (x, z) => onDeck(x, z) || !!onFloor(x, z, 0.1) || !!FLOOR_AT?.get(floorKey(x, z))?.some(f => !f.over && offFloor(f, x, z) <= 0.1);
// deck: false gives the ground under a covered bridge or a skinny rather than its deck (the terrain is drawn that way).
// berms: false gives it without them, null without them or the jumps (what a berm is graded on).
// Snow heaped on it (skiing.js: the ski runs' own, their jumps and pillows, while snow lies) counts as a floor does: height is on top of it, height(x, z, false) the ground under it.
let SNOWED = null;
export const setSnowed = f => { SNOWED = f; };         // f(x, z, y): how deep it is over ground at y; null: none
export const snowed = (x, z) => SNOWED ? SNOWED(x, z, unsnowed(x, z)) : 0;
export function height(x, z, deck = true, berms = true) { const y = unsnowed(x, z, deck, berms); return deck && SNOWED ? y + SNOWED(x, z, y) : y; }
export function unsnowed(x, z, deck = true, berms = true) {
  if (aloft(x, z)) return STACK.height(x, z);
  if (deck && LIE && lies(x, z)) { const y = LIE.deck(x, z, feet); if (y !== null) return y; }
  if (deck && ROADS) { const y = roadDeck(x, z); if (y !== null) return y; }
  if (deck && top) { const y = TOPS.top(top, x, z); if (y !== null) return Math.max(y, height(x, z, false, berms)); }
  if (deck && BRIDGES.length) { const b = onBridge(x, z); if (b) return b.y; }
  if (!deck && FOOTBRIDGES.length) { const b = onBridge(x, z, 0.5); if (b && b.bridge.wet && b.u >= b.bridge.wet[0] && b.u <= b.bridge.wet[1]) return b.bridge.bed; }   // the stream bed under a footbridge
  if (deck && SKINNIES.length) { const s = onSkinny(x, z); if (s) return s.y; }
  if (deck && FLOOR_AT) { const list = FLOOR_AT.get(floorKey(x, z)); if (list) return floorOver(list, x, z, height(x, z, false, berms)); }
  const g = inside(x, z) ? grid[cell(x, z)] : 0;
  if (g >= WATER0) {
    const w = WATERS[g - WATER0];
    if (!w.tidal) return w.y - (iced(g - WATER0) ? 0.05 : 0.6);   // the water is wading depth, or ice
    if (w === LAKE && !deck) return ground(x, z);
    return Math.max(ground(x, z), deck ? w.y - 0.6 : w.high - TIDE - 2.5);   // tidal: the bed itself where it is shallower (or bare); drawn down to well under low water
  }
  let h = ground(x, z) + lumps(x, z);
  if (benched) h += benchAt(x, z);
  for (const [sx, sz, flat, y] of SITE_TILES.get(tile(x, z)) || NONE) {
    const t = Math.min(1, Math.max(0, (flat + 25 - Math.hypot(x - sx, z - sz)) / 25));
    h += (y - h) * t * t * (3 - 2 * t);
  }
  for (let i = 0; i < ROLLERS.length; i++) {
    const d2 = (x - ROLLERS[i][0]) ** 2 + (z - ROLLERS[i][1]) ** 2;
    if (d2 < 60) h += roller(d2);
  }
  if (flowRaster.length) h = flowGround(x, z, h);   // a flow zone's graded line and its jumps (layFlow, at the end of this file)
  if (benched && berms && (BERMS.length || flowRaster.length)) h = bermShape(x, z, h);   // graded before the jumps, so one at a berm's end keeps its shape
  if (berms === null) return h;
  for (const j of JUMP_TILES.get(tile(x, z)) || NONE) if (Math.abs(x - j[0]) < j[3] && Math.abs(z - j[1]) < j[3]) h += jumpHeight(x, z, j);
  for (const j of DUG) if (Math.abs(x - j[0]) < j[3] && Math.abs(z - j[1]) < j[3]) h += jumpHeight(x, z, j);
  for (const j of OWN_JUMPS) if (Math.abs(x - j[0]) < j[3] && Math.abs(z - j[1]) < j[3]) h += jumpHeight(x, z, j);
  if (!benched && berms && (BERMS.length || flowRaster.length)) h += bermLift(x, z);
  if (PAD_TILES) { const pads = PAD_TILES.get(tile(x, z)); if (pads) h = padded(pads, x, z, h); }
  if (HOLD_TILES) {
    let most = 0, sum = 0, weight = 0;                   // stands that share a point share it by weight, each one's own flat staying its own
    for (const [sx, sz, r, y, treads] of HOLD_TILES.get(tile(x, z)) || NONE) {
      const d = Math.hypot(x - sx, z - sz);
      if (d >= r + HOLD_BLEND) continue;
      let t = Math.min(1, (r + HOLD_BLEND - d) / HOLD_BLEND);
      t = t * t * (3 - 2 * t);
      if (treads) t *= offTread(treads, x, z);
      if (t <= 0) continue;
      const k = t / (1.0001 - t);
      most = Math.max(most, t); sum += k * y; weight += k;
    }
    if (weight) h += (sum / weight - h) * most;
  }
  if (YARD_WAYS.length) h = wayGround(x, z, h);
  if (POOLS.length) h = hollowed(x, z, h);
  if (settled) h = approach(x, z, h);
  if (CITY) h += CITY.lie(x, z);
  if (PARKS) h = PARKS.at(x, z, h);
  if (BANKED && BANKED.has(tile(x, z))) h += bankLift(x, z);
  if (ROADS) h = ROADS.ground(x, z, h);
  return LIE && lies(x, z) ? LIE.at(x, z, h) : h;
}
// Low banks of earth where water stood over the ground beside it (sinkwater.js): how much each metre's corner is raised. None until they are laid.
let BANKS = null, BANKED = null;
const corner = (i, j) => (j + HALF) * (2 * HALF + 1) + i + HALF;
export function raiseBanks(list) {                       // [[x, z, metres], ...], x and z whole
  BANKS = new Map(list.map(([x, z, up]) => [corner(x, z), up]));
  BANKED = new Set(list.flatMap(([x, z]) => [tile(x - 1, z - 1), tile(x, z - 1), tile(x - 1, z), tile(x, z)]));
}
function bankLift(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, at = (a, b) => BANKS.get(corner(a, b)) ?? 0;
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
// The road up to a bridge's end comes in on the deck's own line, easing over from the land in RUN_IN metres, so no crease there
// throws the bike as it goes on or off (Finn, 2026-12-22). settled: the decks' ends are where they stay (end of layFootbridges).
let settled = false;
const RUN_IN = 10;
function approach(x, z, h) {
  for (const br of bridgesBy(x, z)) {
    if (br.style === 'foot' || br.high) continue;
    const dx = x - br.a[0], dz = z - br.a[1];
    if (Math.abs(dx) > br.len + 20 || Math.abs(dz) > br.len + 20) continue;
    const sx = Math.sin(br.heading), cz = Math.cos(br.heading), u = dx * sx + dz * cz, v = Math.abs(dx * cz - dz * sx), out = u < 0 ? -u : u - br.len;
    if (out < 0 || out >= RUN_IN || v >= br.w / 2 + 3) continue;
    h += (br.ya + (br.yb - br.ya) * u / br.len - h) * ease(1 - out / RUN_IN) * ease(Math.min(1, (br.w / 2 + 3 - v) / 3));
  }
  return h;
}

// Covered bridges (a made-up map's places.bridges): a straight deck from end a to end b, w wide between
// its walls, sloping evenly from the ground at one end to the ground at the other. The bike rides the
// deck; the river runs on under it. heading is the way from a to b; len its length.
export const FOOTBRIDGES = [];   // the ones layFootbridges (at the end of this file) adds to BRIDGES
export const DRAWBRIDGE_SPOTS = (PLACES.drawbridges || []).map(o => o.a ? { ...o, br: { name: o.bridge, a: o.a, b: o.b, w: o.w, len: Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), heading: Math.atan2(o.b[0] - o.a[0], o.b[1] - o.a[1]) } } : o);     // a map's own moving bridges (drawbridges.js); one with its own ends (a, b) is a new bridge, put up by layCrossings
// How high a bridge's side stands over its deck, as main.js, crossingMesh.js and drawbridgeMesh.js draw it: over that there is only air, so a horse or a rider high enough goes over it (Finn, 2026-12-28: "the collision boxes on
// bridge railings are far too high"). A covered one's is boarded to the roof.
const SIDES = { river: 0.97, foot: 1.1, boardwalk: 1.02, arch: 0.96, stone: 0.96, span: 1.1, truss: 2.7, viaduct: 0.92 };
export const sideOf = br => SIDES[br.style] ?? (br.high || br.draw || DRAWBRIDGE_SPOTS.some(o => o.br === br) ? 1.12 : Infinity);
export const BRIDGES = (PLACES.bridges || []).map(({ n, a, b, w, style }) => ({ name: n, a, b, w, style, len: Math.hypot(b[0] - a[0], b[1] - a[1]), heading: Math.atan2(b[0] - a[0], b[1] - a[1]) }));
for (const b of BRIDGES) { b.ya = height(...b.a, false); b.yb = height(...b.b, false); }
export const bridgeBy = (x, z) => BRIDGES.length > 0 && !!onBridge(x, z, 0.8);     // on one, or at its side
export const railBy = (x, z) => { const on = BRIDGES.length > 0 && onBridge(x, z, 2.2); return !!on && sideOf(on.bridge) < 1.5; };     // by one with a rail or a parapet: nothing to run along, inside or out
// A truss begins where the way that crosses the end of its deck has gone by (Spindle Creek's Coon Prairie Road and Oxbow Trail ran into its side): br.sides = { '-1': [from, to], '1': [from, to] },
// metres along, one for each side; main.js draws it so. Not for the road the bridge carries, nor for a way down in the creek beside it.
function openTrusses() {
  for (const br of BRIDGES) if (br.style === 'truss') {
    br.sides = { '-1': [0, br.len], 1: [0, br.len] };
    const s = Math.sin(br.heading), c = Math.cos(br.heading), at = (p, i) => { const dx = p.pts[i] - br.a[0], dz = p.pts[i + 1] - br.a[1]; return [dx * s + dz * c, dx * c - dz * s]; };
    for (const p of PATHS) {
      const q = p.pts.length > 2 ? Array.from({ length: p.pts.length / 2 }, (_, i) => at(p, i * 2)) : [];
      if (q.some(([u, v], i) => i && (u - br.len / 2) * (q[i - 1][0] - br.len / 2) <= 0 && Math.abs(v) < 2)) continue;       // it goes over the middle: the bridge's own
      for (let i = 1; i < q.length; i++) for (const side of [-1, 1]) {
        const V = side * (br.w / 2 + 0.1), [u0, v0] = q[i - 1], [u1, v1] = q[i]; if ((v0 - V) * (v1 - V) >= 0) continue;
        const u = u0 + (u1 - u0) * (V - v0) / (v1 - v0), room = p.half + 0.8, end = u < br.len / 2, off = end ? u : br.len - u; if (off < -p.half || off > 5) continue;
        const U = Math.max(0, Math.min(br.len, u)), v = V + side; if (br.ya + (br.yb - br.ya) * U / br.len - height(br.a[0] + s * U + c * v, br.a[1] + c * U - s * v, false) > 1) continue;
        const low = k => { const W = V + side * 0.7; return br.ya + (br.yb - br.ya) * k / br.len - height(br.a[0] + s * k + c * W, br.a[1] + c * k - s * W, false) > 1; }, o = br.sides[side];
        let k = U; while (Math.abs(k - u) < room && k > 0 && k < br.len && !low(k)) k += end ? 0.1 : -0.1;     // no further than the ground beside it is near the deck: never a gap over the creek
        if (end) o[0] = Math.max(o[0], k); else o[1] = Math.min(o[1], k);
      }
    }
  }
}
// Those with any part in or near the 32 m square (x, z) is in, in the order of BRIDGES: every point of ground drawn, stood on or walked over asks, and going through all 48 of The Big Ring's was the dearest thing
// in a frame there (2026-12-31). The list only grows; whatever moves one that is in it sets byCount to -1 (check.mjs looks).
const BY = 3, NONE_BY = [];                              // BY: the widest margin the squares are good for
let bySquare = new Map(), byCount = 0;
export function bridgesBy(x, z) {
  if (byCount !== BRIDGES.length) {
    bySquare = new Map(); byCount = BRIDGES.length;
    for (const br of BRIDGES) {
      const sx = Math.abs(Math.sin(br.heading)), cz = Math.abs(Math.cos(br.heading)), long = br.len / 2 + RUN_IN, wide = br.w / 2 + BY + 0.1, X = sx * long + cz * wide, Z = cz * long + sx * wide;
      const mx = br.a[0] + Math.sin(br.heading) * br.len / 2, mz = br.a[1] + Math.cos(br.heading) * br.len / 2;
      for (let i = Math.floor((mx - X) / 32); i <= Math.floor((mx + X) / 32); i++) for (let k = Math.floor((mz - Z) / 32); k <= Math.floor((mz + Z) / 32); k++) { const key = i * 4096 + k; if (!bySquare.has(key)) bySquare.set(key, []); bySquare.get(key).push(br); }
    }
  }
  return bySquare.get(Math.floor(x / 32) * 4096 + Math.floor(z / 32)) ?? NONE_BY;
}
// The bridge at (x, z), if any, within `margin` metres of its walls, with the deck height there:
// { bridge, u (metres along from a), v (metres across, + to the right going a to b), y }.
function onBridge(x, z, margin = 0) {
  for (const br of margin > BY ? BRIDGES : bridgesBy(x, z)) {
    const dx = x - br.a[0], dz = z - br.a[1], far = br.len + br.w / 2 + margin;
    if (Math.abs(dx) > far || Math.abs(dz) > far) continue;   // no part of it is that far from its end a (asked for every point of the ground drawn)
    const sx = Math.sin(br.heading), cz = Math.cos(br.heading), u = dx * sx + dz * cz, v = dx * cz - dz * sx;
    if (u < 0 || u > br.len || Math.abs(v) > br.w / 2 + margin) continue;
    if (br.hole && u > br.hole[0] && u < br.hole[1]) continue;    // its moving span is up (drawbridges.js)
    const y = br.high ? deckAt(br, u) : br.ya + (br.yb - br.ya) * u / br.len;
    if ((br.high || br.under) && feet !== null && feet < y - BELOW) continue;   // you are down in the gully under it (under: one with a way below, centers.js)
    return { bridge: br, u, v, y };
  }
  return null;
}

// How high the deck of a bridge over a gap is, u metres along: level with each lip where it leaves it, hanging (or, sag under 0, bowed up) between.
export const deckAt = (br, u) => br.ya + (br.yb - br.ya) * u / br.len - br.sag * (1 - Math.cos(2 * Math.PI * u / br.len)) / 2;

// ---- Skinnies (Finn, 2026-12-19: "in the forest, add a few little like skinny sections") ----
// A narrow raised line on a straight bit of woodland singletrack, set to one side so there is room to ride
// round it: a ramp up, a run of plank or log, a ramp down. { kind, a, b, w, len, heading, ramp, ya, yb, H }:
// 'log' is a felled trunk with its top flattened, 0.4 m wide and low; 'ladder' a plank bridge on posts,
// 0.5 m wide and up to 0.9 m up. The deck is H above the line joining the ground at the tops of its ramps.
// Their own dice, so nothing else on the map moves.
export const SKINNIES = [];
// What there is to grind (grindspots.js fills it, last of all; grind.js says what one is), and the one a bike has just come off, which doesn't stop it.
export const GRINDS = [];
let past = null;
export const letPast = g => { past = g; };

// The skinny at (x, z), if any, within `margin` metres of its edges, with the deck height there: { skinny, u, v, y }.
export function onSkinny(x, z, margin = 0) {
  for (const s of SKINNIES) {
    const dx = x - s.a[0], dz = z - s.a[1];
    if (Math.abs(dx) > s.len + 2 || Math.abs(dz) > s.len + 2) continue;
    const sx = Math.sin(s.heading), cz = Math.cos(s.heading), u = dx * sx + dz * cz, v = dx * cz - dz * sx;
    if (u < 0 || u > s.len || Math.abs(v) > s.w / 2 + margin) continue;
    const r = Math.min(1, u / s.ramp, (s.len - u) / s.ramp), lo = u < s.ramp ? height(x, z, false) : u > s.len - s.ramp ? height(x, z, false) : 0;
    const top = s.ya + (s.yb - s.ya) * Math.max(0, Math.min(1, (u - s.ramp) / (s.len - 2 * s.ramp))) + s.H;
    return { skinny: s, u, v, y: r < 1 ? lo + (top - lo) * r : top };
  }
  return null;
}

await stage(0.068, 'Growing the trees');
// ---- Trees: the Fells is thick mixed woods wherever it isn't water, path, meadow or building ----
// [x, z, size, kind]: kind 0 is a pine, 1 a broadleaf. Most are ordinary; a few are giants.
export const TREES = [];
// A map bigger than the usual 2 km gets as many more tries, so its woods are as thick (on a 2 km map this is 1 and nothing moves).
const AREA = (HALF / 1000) ** 2;
(() => {
for (let i = 0; i < 105000 * AREA; i++) {
  const x = (rand() * 2 - 1) * HALF, z = (rand() * 2 - 1) * HALF, clear = keepClear[cell(x, z)];
  if (grid[cell(x, z)] === 0 && (clear === 0 || (clear === 2 && rand() < 0.05))) TREES.push([x, z, 0.8 + rand() ** 2 * 1.3, rand() < 0.42 ? 0 : 1]);
}
})();
if (MAP.trees) TREES.push(...MAP.trees.filter(([x, z]) => !BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 2.5 && Math.abs(z - b.z) < b.d / 2 + 2.5)));   // a made-up map can plant its own: hedgerows, giants
if (CITY) for (let i = TREES.length; i--;) if (nearestPath(TREES[i][0], TREES[i][1], p => p.surface === 'road')[0] < 3.6) TREES.splice(i, 1);   // its streets are widened after this, over a trunk at the very edge
export const treeRadius = size => 0.16 + 0.1 * size;   // trunk radius in metres

// Undergrowth: low bushes right up to the trail edge. They are only for looks. [x, z, size]
export const BUSHES = [];
(() => {
for (let i = 0; i < 40000 * AREA; i++) {
  const x = (rand() * 2 - 1) * HALF, z = (rand() * 2 - 1) * HALF, c = cell(x, z);
  if (grid[c] === 0 && keepClear[c] < 2 && !BUILDINGS.some(b => Math.hypot(x - b.x, z - b.z) < 14)) BUSHES.push([x, z, 0.5 + rand() * 0.9]);
}
})();

// ---- Rocks and fallen logs on the singletrack, to steer round or hop ----
// ROCKS are [x, z, radius, height]; LOGS are [x, z, angle, length] and lie across the trail.
export const ROCKS = [], LOGS = [];
const TRAIL_ROCKS = [];                         // [rock, path, index] of each rock put on a trail, for the rock gardens below
(() => {
  const quiet = (x, z) => Math.hypot(x - SPAWN.x, z - SPAWN.z) < 60 || WORKSHOPS.some(w => Math.hypot(x - w.x, z - w.z) < 30)
    || QUIET.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 6) || JUMPS.some(j => Math.hypot(x - j[0], z - j[1]) < j[3] / 2 + 15);   // nothing in the run-in or the landing of a jump
  for (const p of PATHS) if (p.surface === 'dirt' && !p.groomed) {
    let since = 20 + rand() * 60;               // metres of trail since the last obstacle
    for (let i = 2; i < p.pts.length - 2; i += 2) {
      const [x, z] = [p.pts[i], p.pts[i + 1]], dx = p.pts[i + 2] - x, dz = p.pts[i + 3] - z, len = Math.hypot(dx, dz) || 1;
      since -= len;
      if (since > 0 || !inside(x, z) || surfaceAt(x, z) !== 'dirt' || quiet(x, z)) continue;
      since = 45 + rand() * 90;
      if (rand() < 0.22) LOGS.push([x, z, Math.atan2(dx, dz) + Math.PI / 2, 3.6]);       // one in five is a log across the trail
      else {                                    // a rock to one side, leaving room to pass on the other
        const off = (rand() < 0.5 ? -1 : 1) * p.half * (0.3 + rand() * 0.6), r = 0.3 + rand() * 0.35;
        ROCKS.push([x - dz / len * off, z + dx / len * off, r, r * (0.8 + rand() * 0.7)]);
        TRAIL_ROCKS.push([ROCKS[ROCKS.length - 1], p, i]);
      }
    }
  }
  // Boulders off the trail: the Fells is strewn with them.
  for (let i = 0; i < 1400 * AREA; i++) {
    const x = (rand() * 2 - 1) * HALF, z = (rand() * 2 - 1) * HALF;
    if (keepClear[cell(x, z)] === 0 && !quiet(x, z)) ROCKS.push([x, z, 0.7 + rand() ** 2 * 1.8, 0.6 + rand() * 1.5]);
  }
  if (MAP.rocks) ROCKS.push(...MAP.rocks.filter(([x, z]) => !quiet(x, z)));   // a made-up map's own boulder fields and rock gardens
})();
// What the rest of the world was laid out round: stashes, venues and the rest are placed with blocked(), so it
// keeps seeing the rocks as they were first made, and the changes below only reach the bike.
const LAID = ROCKS.map(r => [...r]);
// Rock gardens (Finn, 2026-12-19: "when there's like 3 rocks on the trail, you should be able to weave between
// them... small rocks to weave here and there, but then some sections where it's open"). With dice of their own,
// so nothing else moves: two in five trail rocks are small enough to roll over, and a third of the places with a
// rock become a garden of three, staggered side to side a few metres apart, to weave through. Open trail between.
(() => {
  let seed2 = 2019;
  const dice = () => { let t = seed2 += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const small = rock => { rock[2] = 0.2 + dice() * 0.15; rock[3] = 0.08 + dice() * 0.14; };
  for (const [rock, p, i] of TRAIL_ROCKS) {
    if (dice() < 0.4) small(rock);
    if (dice() > 0.33) continue;
    const side = Math.sign((rock[0] - p.pts[i]) * (p.pts[i + 3] - p.pts[i + 1]) - (rock[1] - p.pts[i + 1]) * (p.pts[i + 2] - p.pts[i])) || 1;
    let j = i, gone = 0;
    for (let k = 1; k <= 2; k++) {
      const want = k * (3.5 + dice() * 1.5);   // metres on along the trail
      while (j < p.pts.length - 4 && gone + Math.hypot(p.pts[j + 2] - p.pts[j], p.pts[j + 3] - p.pts[j + 1]) < want) { gone += Math.hypot(p.pts[j + 2] - p.pts[j], p.pts[j + 3] - p.pts[j + 1]); j += 2; }
      if (j >= p.pts.length - 4) break;
      const dx = p.pts[j + 2] - p.pts[j], dz = p.pts[j + 3] - p.pts[j + 1], len = Math.hypot(dx, dz) || 1, f = Math.min(1, (want - gone) / len);
      const cx = p.pts[j] + dx * f, cz = p.pts[j + 1] + dz * f, off = (k % 2 ? -side : side) * p.half * (0.35 + dice() * 0.45);
      const x = cx - dz / len * off, z = cz + dx / len * off;
      if (surfaceAt(x, z) !== 'dirt') continue;
      const r = 0.25 + dice() * 0.25, rock = [x, z, r, r * (0.6 + dice() * 0.9)];
      if (dice() < 0.4) small(rock);
      ROCKS.push(rock);
    }
  }
})();

// Roots (Finn, 2026-12-19: "small roots and like little sections of root clusters near trees"): where a dirt
// trail runs through the woods, every so often a cluster of two to five roots crosses it, a hand high or less,
// to bump over. [x1, z1, x2, z2, height, thickness]. Dice of their own, so nothing else moves.
export const ROOTS = [];
(() => {
  let seed3 = 1219;
  const dice = () => { let t = seed3 += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (const p of PATHS) if (p.surface === 'dirt' && !p.groomed) {
    let since = 10 + dice() * 40;
    for (let i = 0; i < p.pts.length - 2; i += 2) {
      const x = p.pts[i], z = p.pts[i + 1], dx = p.pts[i + 2] - x, dz = p.pts[i + 3] - z, len = Math.hypot(dx, dz) || 1;
      since -= len;
      if (since > 0 || !inside(x, z)) continue;
      const ux = dx / len, uz = dz / len, side = p.half + 1.5;
      if (!woodsAt(x + uz * side, z - ux * side) && !woodsAt(x - uz * side, z + ux * side)) continue;   // roots only where trees stand by the trail
      since = 30 + dice() * 80;
      const n = 2 + Math.floor(dice() * 4);
      let at = 0;
      for (let k = 0; k < n && at < len; k++) {
        const cx = x + ux * at, cz = z + uz * at, a = Math.atan2(dx, dz) + Math.PI / 2 + (dice() - 0.5) * 1.1, half = p.half * (0.7 + dice() * 0.6);
        const ox = (dice() - 0.5) * p.half * 0.6;   // not always centred
        const mx = cx + uz * ox, mz = cz - ux * ox;
        if (surfaceAt(mx, mz) === 'dirt') ROOTS.push([mx - Math.sin(a) * half, mz - Math.cos(a) * half, mx + Math.sin(a) * half, mz + Math.cos(a) * half, 0.04 + dice() * 0.08, 0.05 + dice() * 0.05]);
        at += 0.5 + dice() * 1.1;
      }
    }
  }
})();

// Where the skinnies go (declared above, so height() can see them).
(() => {
  let sd = 1919;
  const roll = () => { let t = sd += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clear = (x, z, sprints = false) => Math.hypot(x - SPAWN.x, z - SPAWN.z) > 80 && !WORKSHOPS.some(w => Math.hypot(x - w.x, z - w.z) < 40)
    && !JUMPS.some(j => Math.hypot(x - j[0], z - j[1]) < j[3] / 2 + 12) && !ROLLERS.some(([rx, rz]) => Math.hypot(x - rx, z - rz) < 12)
    && !BRIDGES.some(b => Math.hypot(x - (b.a[0] + b.b[0]) / 2, z - (b.a[1] + b.b[1]) / 2) < b.len / 2 + 15)
    && !SKINNIES.some(s => Math.hypot(x - s.a[0], z - s.a[1]) < 150 * SNUG)
    && !ROCKS.some(r => Math.abs(x - r[0]) < 3 && Math.abs(z - r[1]) < 3) && !LOGS.some(l => Math.hypot(x - l[0], z - l[1]) < 3.5)
    && !ROOTS.some(r => Math.hypot(x - (r[0] + r[2]) / 2, z - (r[1] + r[3]) / 2) < 3);   // nothing on it or in its run-in
  const trails = PATHS.filter(p => p.surface === 'dirt' && !p.groomed && p.name && p.pts.length > 30);
  for (let tries = 0; tries < 4000 && SKINNIES.length < many(10); tries++) {
    const p = trails[Math.floor(roll() * trails.length)], kind = roll() < 0.45 ? 'log' : 'ladder', len = kind === 'log' ? 9 + roll() * 5 : 12 + roll() * 8;
    const i = 2 * Math.floor(roll() * (p.pts.length / 2 - 2)), A = [p.pts[i], p.pts[i + 1]];
    let k = i, run = 0;                                // the point len metres on along the trail
    while (k < p.pts.length - 2 && run < len) { run += Math.hypot(p.pts[k + 2] - p.pts[k], p.pts[k + 3] - p.pts[k + 1]); k += 2; }
    if (run < len) continue;
    const B = [p.pts[k], p.pts[k + 1]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), heading = Math.atan2(B[0] - A[0], B[1] - A[1]);
    const sx = Math.sin(heading), cz = Math.cos(heading);
    let bent = 0;                                      // the trail must run straight along it
    for (let m = i; m <= k; m += 2) bent = Math.max(bent, Math.abs((p.pts[m] - A[0]) * cz - (p.pts[m + 1] - A[1]) * sx));
    if (bent > 0.4 || L < len * 0.97 || L > len * 1.15) continue;
    const off = (roll() < 0.5 ? -1 : 1) * Math.min(0.5, p.half * 0.45), a = [A[0] + cz * off, A[1] - sx * off], b = [B[0] + cz * off, B[1] - sx * off];
    const at = u => [a[0] + sx * u, a[1] + cz * u];
    let ok = true;
    for (let u = -4; u <= L + 4 && ok; u += 1) { const [x, z] = at(u); ok = inside(x, z) && surfaceAt(x, z) === 'dirt' && clear(x, z); }
    const [mx, mz] = at(L / 2);
    if (!ok || !woodsAt(mx + cz * 4, mz - sx * 4) || !woodsAt(mx - cz * 4, mz + sx * 4)) continue;   // in the trees, both sides
    const w = kind === 'log' ? 0.4 : 0.5, ramp = kind === 'log' ? 1.6 : 2.4, want = kind === 'log' ? 0.35 + roll() * 0.15 : 0.5 + roll() * 0.4;
    const ya = height(...at(ramp)), yb = height(...at(L - ramp));
    let H = want;
    for (let u = ramp; u <= L - ramp; u += 0.5) H = Math.max(H, height(...at(u)) + 0.2 - (ya + (yb - ya) * (u - ramp) / (L - 2 * ramp)));
    if (H > want + 0.25 || Math.abs(yb - ya) / L > 0.1 || height(...at(0)) - ya > 0.3 || height(...at(L)) - yb > 0.3) continue;   // too lumpy or steep under it
    SKINNIES.push({ kind, a, b, w, len: L, heading, ramp, ya, yb, H: +H.toFixed(2), trail: p.name });
  }
})();

// Everything the bike can hit: [x, z, radius, height]. A log is a row of low posts.
export const BIKE = 0.55;                              // how much room the bike needs around its centre
// A trunk is a touch narrower to the bike than to anything else (Finn, 2026-12-26: "narrowing the hit boxes for the trees just a touch"): the
// bars at their real half width and a hand, not BIKE's whole berth. Only for riding: what is placed round trees still goes by `blocked`.
export const TRUNK_ROOM = 0.42;
const solids = [...TREES.map(([x, z, size]) => [x, z, treeRadius(size), Infinity]), ...LAID,
  ...WORKSHOPS.flatMap(w => [[...w.keeper, 0.3, Infinity], [...w.stand, 0.55, Infinity]])];   // the shopkeeper and the repair stand
for (const [x, z, angle, len] of LOGS) {
  for (let t = -len / 2; t <= len / 2; t += 0.45) solids.push([x + Math.sin(angle) * t, z + Math.cos(angle) * t, 0.18, 0.34]);
}
const BUCKET = 8, buckets = new Map(), bucket = (x, z) => Math.floor(x / BUCKET) * 8192 + Math.floor(z / BUCKET);
for (const s of solids) {
  const k = bucket(s[0], s[1]);
  if (!buckets.has(k)) buckets.set(k, []);
  buckets.get(k).push(s);
}

export const DEADFALL = [], DEADFALL_R = 0.24, DEADFALL_TALL = 0.62;   // filled in at the end of this file: trunk radius and height
// The bike's own view of the rocks. A rock up to ROLLABLE high is not in the way: the wheels roll up and over it
// (rockUnder). Anything else under half a metre stops only the tyres, so the bike can weave past with the pedals and
// bars over it; taller things need the bike's whole width.
export const ROLLABLE = 0.28;
// Up to CLIMBABLE a rock can be ridden up onto with the front wheel lifted (or, to 36 cm, hit hard enough to bounce up it);
// the bike is let through it only while it is climbing (physics.js, b.climb).
export const CLIMBABLE = 0.5;
// Logs across the trail (Finn, 2026-12-20: "monster truck over a log ... bunny hop over them easier. The hitboxes are just like crazy"):
// to the bike a log is as wide as it looks and no wider (it used to stop the tyres 22 cm either side of it), a hop that gets the wheels
// most of the way up it (LOG_HOP) carries over, and rockUnder sees it as a ridge, so it is ridden up front wheel first like a big rock.
const LOG_R = 0.18, LOG_TALL = 0.34, LOG_HOP = 0.2;
const rideBuckets = new Map(), bumps = new Map();
for (const s of [...TREES.map(([x, z, size]) => [x, z, treeRadius(size), Infinity]), ...ROCKS.filter(r => r[3] > ROLLABLE),
  ...WORKSHOPS.flatMap(w => [[...w.keeper, 0.3 + BIKE - TRUNK_ROOM, Infinity], [...w.stand, 0.55 + BIKE - TRUNK_ROOM, Infinity]]),   // (the same berth as ever)
  ...LOGS.flatMap(([x, z, angle, len]) => { const out = []; for (let t = -len / 2; t <= len / 2; t += 0.3) out.push([x + Math.sin(angle) * t, z + Math.cos(angle) * t, LOG_R, LOG_TALL, true]); return out; })]) {
  const k = bucket(s[0], s[1]);
  if (!rideBuckets.has(k)) rideBuckets.set(k, []);
  rideBuckets.get(k).push(s);
}
for (const r of ROCKS) if (r[3] <= CLIMBABLE) {
  const k = bucket(r[0], r[1]);
  if (!bumps.has(k)) bumps.set(k, []);
  bumps.get(k).push(r);
}
for (let i = ROOTS.length; i--;) if (QUIET.some(q => Math.hypot((ROOTS[i][0] + ROOTS[i][2]) / 2 - q[0], (ROOTS[i][1] + ROOTS[i][3]) / 2 - q[1]) < q[2] + 3)) ROOTS.splice(i, 1);   // a boardwalk's planks, too
const roots = new Map();
for (const r of ROOTS) {
  const k = bucket((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
  if (!roots.has(k)) roots.set(k, []);
  roots.get(k).push(r);
}
for (const [x, z, angle, len] of LOGS) {                // a log, to rockUnder: a ridge as tall as the log, like a root
  const k = bucket(x, z), ex = Math.sin(angle) * len / 2, ez = Math.cos(angle) * len / 2;
  if (!roots.has(k)) roots.set(k, []);
  roots.get(k).push([x - ex, z - ez, x + ex, z + ez, LOG_TALL, LOG_R]);
}
const TYRE = 0.22;
// Is a rock, log or root at (sx, sz), `tall` high, all below the deck (or floor) at (x, z)? It stands on its own ground, not on the boards over it: a river's
// boulders used to stop a bike up on the bridge. One that comes up through the deck still counts. Asked only of what is already touched.
const below = (x, z, sx, sz, tall) => { if (!(tall < 9)) return false; const top = height(x, z); return top > height(x, z, false) + 0.01 && height(sx, sz, false) + tall <= top + 0.05; };
export function bikeBlocked(x, z, up = 0, y, climbing = false) {
  if (aloft(x, z, y)) return STACK.blocked(x, z, TRUNK_ROOM);
  if (onRoadDeck(x, z)) return ROADS.wall(x, z, y ?? feet, BIKE);
  const fallen = deadfallHit(x, z, up);
  if (fallen) return fallen;
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    for (const [sx, sz, radius, tall, log] of rideBuckets.get(bucket(x + bx * BUCKET, z + bz * BUCKET)) || []) {
      if (climbing && tall <= CLIMBABLE) continue;      // up on it, front wheel first
      const dx = x - sx, dz = z - sz, r = radius + (log ? 0.06 : tall < 0.5 ? TYRE : tall === Infinity ? TRUNK_ROOM : BIKE), d = Math.hypot(dx, dz);
      if (d < r && d > 0 && (log ? LOG_HOP : tall) > up && !below(x, z, sx, sz, tall)) return [dx / d, dz / d, r - d, !log && tall >= 0.5];   // true: a trunk or a boulder, which is glanced off (physics.js)
    }
  }
  return (y !== undefined && GRINDS.length ? grindSide(past ? GRINDS.filter(g => g !== past) : GRINDS, x, z, y) : null) || blocked(x, z, Infinity, y);   // a rail's side; buildings, bridge walls and the side of a skinny
}
// A rock under the wheels (one small enough to roll, or to climb): [its height, how far it lifts the bike here]. The wheel (0.33 m) rounds its
// shape off, so the bike rises onto it over a hand's breadth before the rock itself.
const under = [0, 0];
export function rockUnder(x, z) {
  under[0] = under[1] = 0;
  if (onRoadDeck(x, z) || aloft(x, z)) return under;
  for (const [sx, sz, radius, tall] of bumps.get(bucket(x, z)) || []) {
    const reach = radius + 0.25, d = Math.hypot(x - sx, z - sz);
    if (d < reach) { const lift = tall * 1.2 * (1 - (d / reach) ** 2); if (lift > under[1] && !below(x, z, sx, sz, tall)) { under[0] = tall; under[1] = lift; } }
  }
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    if (bx || bz) for (const [sx, sz, radius, tall] of bumps.get(bucket(x + bx * BUCKET, z + bz * BUCKET)) || []) {
      const reach = radius + 0.25, d = Math.hypot(x - sx, z - sz);
      if (d < reach) { const lift = tall * 1.2 * (1 - (d / reach) ** 2); if (lift > under[1] && !below(x, z, sx, sz, tall)) { under[0] = tall; under[1] = lift; } }
    }
    for (const [x1, z1, x2, z2, tall, thick] of roots.get(bucket(x + bx * BUCKET, z + bz * BUCKET)) || []) {   // a root: across, not round
      const ex = x2 - x1, ez = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * ex + (z - z1) * ez) / (ex * ex + ez * ez)));
      const d = Math.hypot(x - x1 - ex * t, z - z1 - ez * t), reach = thick + 0.12;
      if (d < reach) { const lift = tall * (1 - (d / reach) ** 2); if (lift > under[1] && !below(x, z, x1 + ex * t, z1 + ez * t, tall)) { under[0] = tall; under[1] = lift; } }
    }
  }
  return under;
}

// Deadfall across a trail (trail work, at the end of this file): a trunk the height of a hop, its root plate and its crown.
// Once sawn, only the ends are left, off the trail. The same for blocked and bikeBlocked.
function deadfallHit(x, z, up, body = BIKE) {
  for (const d of DEADFALL) {
    if (Math.abs(x - d.x) > 6 || Math.abs(z - d.z) > 6) continue;
    // The trunk, as a rod in up to three pieces (the middle one goes when it is sawn), so the bike is pushed square off it.
    if (DEADFALL_TALL > up) for (const [u1, u2, mid] of [[d.lo, d.cut[0], false], [d.cut[0], d.cut[1], true], [d.cut[1], d.hi, false]]) {
      if (mid && d.cleared) continue;
      const sx = Math.sin(d.angle), sz = Math.cos(d.angle), u = Math.max(u1, Math.min(u2, (x - d.x) * sx + (z - d.z) * sz));
      const dx = x - (d.x + sx * u), dz = z - (d.z + sz * u), r = DEADFALL_R + body, dist = Math.hypot(dx, dz);
      if (dist < r && dist > 0) return [dx / dist, dz / dist, r - dist];
    }
    for (const [sx, sz, radius, tall] of d.posts) {   // the root plate and the crown
      const dx = x - sx, dz = z - sz, r = radius + body, dist = Math.hypot(dx, dz);
      if (dist < r && dist > 0 && tall > up) return [dx / dist, dz / dist, r - dist];
    }
  }
  return null;
}
// The side of a building its front, porch or door is on: [does it run along x, +1 or -1 the way it looks]. Toward the nearest path, but for
// one that says which way (`face`, [x, z]).
export function facing(b) {
  if (b.face) return [b.face[1] !== 0, b.face[1] || b.face[0]];
  const [, p, i] = nearestPath(b.x, b.z), dx = p.pts[i] - b.x, dz = p.pts[i + 1] - b.z, alongX = Math.abs(dz) / b.d > Math.abs(dx) / b.w;
  return [alongX, Math.sign(alongX ? dz : dx) || 1];
}
// The buildings by 32 m square, each list in the order they were built (so the first one hit is the same one as
// looking through them all), made again whenever one is added. Buildings never move once built.
const HOUSE_TILE = 32, houseTiles = new Map();
let housed = -1;
function housesAt(x, z) {
  if (housed !== BUILDINGS.length) {
    houseTiles.clear();
    for (const b of BUILDINGS) {
      const rx = b.w / 2 + BIKE, rz = b.d / 2 + BIKE;
      for (let i = Math.floor((b.x - rx) / HOUSE_TILE); i <= Math.floor((b.x + rx) / HOUSE_TILE); i++) for (let j = Math.floor((b.z - rz) / HOUSE_TILE); j <= Math.floor((b.z + rz) / HOUSE_TILE); j++) {
        const k = i * 8192 + j;
        houseTiles.has(k) ? houseTiles.get(k).push(b) : houseTiles.set(k, [b]);
      }
    }
    housed = BUILDINGS.length;
  }
  return houseTiles.get(Math.floor(x / HOUSE_TILE) * 8192 + Math.floor(z / HOUSE_TILE));
}
// If (x, z) is inside a tree, rock, log or building, returns [nx, nz, depth]: the direction out and
// how far. up is how high the bike is off the ground: anything lower than that is cleared.
export const boxed = b => BOXED.has(b);
// The solid boxes by the 32 m square they reach into, in the order they were laid: every asking used to go through all the island has.
const SOLID_TILE = 32, solidKey = (i, j) => (i + 4096) * 8192 + j + 4096;
let solidTiles = new Map(), solidsIn = 0;              // and how many of SOLIDS are in it so far
function solidsAt(x, z) {
  for (; solidsIn < SOLIDS.length; solidsIn++) {
    const o = SOLIDS[solidsIn];
    for (let i = Math.floor((o.x - o.r) / SOLID_TILE); i <= Math.floor((o.x + o.r) / SOLID_TILE); i++) for (let j = Math.floor((o.z - o.r) / SOLID_TILE); j <= Math.floor((o.z + o.r) / SOLID_TILE); j++) {
      const k = solidKey(i, j), list = solidTiles.get(k);
      if (list) list.push(o); else solidTiles.set(k, [o]);
    }
  }
  return solidTiles.get(solidKey(Math.floor(x / SOLID_TILE), Math.floor(z / SOLID_TILE))) ?? NONE;
}
const BOXED = new Set();                                // buildings of our own that are boxes among SOLIDS now, not one block
export function blocked(x, z, up = 0, y, body = BIKE) {
  if (aloft(x, z, y)) return STACK.blocked(x, z, body);
  if (ROADS && (y ?? feet) !== null) { const rail = ROADS.wall(x, z, y ?? feet, body); if (rail) return rail; if (ROADS.deck(x, z, y ?? feet, null) !== null) return null; }   // up on one of Topmount's decks there is its rail and nothing else: what grows or stands is below
  const fallen = deadfallHit(x, z, up, body);   // first, so a tree touching the bike beside it can't let it squeeze through the trunk
  if (fallen) return fallen;
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    const list = buckets.get(bucket(x + bx * BUCKET, z + bz * BUCKET));
    if (list) for (let i = 0; i < list.length; i++) {
      const s = list[i], dx = x - s[0], dz = z - s[1], r = s[2] + body;
      if (dx >= r || -dx >= r || dz >= r || -dz >= r || s[3] <= up) continue;   // cheaply out of reach: the same answer, sooner
      const d = Math.hypot(dx, dz);
      if (d < r && d > 0) return [dx / d, dz / d, r - d];
    }
  }
  const wall = CITY && CITY.blocked(x, z, body);
  if (wall) return wall;
  const houses = housesAt(x, z);
  if (houses) for (const b of houses) {
    if (BOXED.has(b) || b.city) continue;                              // one of our own, whose walls are among SOLIDS now (openOwn)
    const dx = x - b.x, dz = z - b.z;
    const px = b.w / 2 + body - Math.abs(dx), pz = b.d / 2 + body - Math.abs(dz);
    if (px > 0 && pz > 0) return px < pz ? [Math.sign(dx) || 1, 0, px] : [0, Math.sign(dz) || 1, pz];
  }
  // A lift station's hut, roof posts and walls, and the lifts' towers (layLifts): boxes turned with their line.
  for (const o of solidsAt(x, z)) {
    const dx = x - o.x, dz = z - o.z;
    if (past?.boxes?.has(o)) continue;
    if (dx > o.r || -dx > o.r || dz > o.r || -dz > o.r || up > o.low && up < Infinity || y >= o.top || y < o.foot - BELOW) continue;
    const u = dx * o.ux + dz * o.uz, v = dx * o.uz - dz * o.ux, pu = o.hd + body - Math.abs(u), pv = o.hw + body - Math.abs(v);
    if (pu > 0 && pv > 0) {
      if (o.over && y >= o.over(x, z)) continue;           // up on what it holds up (lightroofs.js)
      const su = Math.sign(u) || 1, sv = Math.sign(v) || 1;
      return pu < pv ? [o.ux * su, o.uz * su, pu] : [o.uz * sv, -o.ux * sv, pv];
    }
  }
  // A skinny's side, to a bike down beside it (y, when given, is the bike's own height): it can't be ridden
  // up onto from the side, only along from a ramp, or hopped onto.
  if (y !== undefined && SKINNIES.length) {
    const on = onSkinny(x, z, 0.15);
    if (on && on.skinny !== past?.deck && y < on.y - 0.25) {
      const sx = Math.sin(on.skinny.heading), cz = Math.cos(on.skinny.heading), side = Math.sign(on.v) || 1;
      return [cz * side, -sx * side, on.skinny.w / 2 + 0.15 - Math.abs(on.v) + 0.01];
    }
  }
  // The side of a floor higher than a step, to anyone down beside it: out the nearest way.
  if (y !== undefined && FLOOR_AT) for (const f of FLOOR_AT.get(floorKey(x, z)) ?? NONE) {
    const top = floorTop(f, x, z), high = top - y;
    if (f.over && f.rim && high < 0.3 && -high < f.rim - 0.1) {          // up on it, against the low wall along its side
      const dx = x - f.x, dz = z - f.z, v = dx * f.c - dz * f.s, deep = Math.abs(v) + body - f.hw, side = Math.sign(v);
      if (Math.abs(dx * f.s + dz * f.c) <= f.hd && deep > 0 && deep < body + 0.3) return [-f.c * side, f.s * side, deep];
    }
    if (f.rail && high < 0.35 && -high < f.rail - 0.1) {                 // up on a stair or a boardwalk (hikes.js), against its rail; a landing's is open where the flights come to it
      const dx = x - f.x, dz = z - f.z, u = dx * f.c - dz * f.s;
      if (f.r) { const d = Math.hypot(dx, dz), deep = d + body - f.r; if (deep > 0 && deep < body + 0.3 && !f.open.some(([ox, oz]) => dx * ox + dz * oz > 0 && Math.abs(dx * oz - dz * ox) < 1.02)) return [-dx / d, -dz / d, deep]; }
      else { const deep = Math.abs(u) + body - f.hw, side = Math.sign(u); if (Math.abs(dx * f.s + dz * f.c) <= f.hd && deep > 0 && deep < body + 0.3) return [-f.c * side, f.s * side, deep]; }
    }
    if (high <= KERB || high > BELOW || offFloor(f, x, z) >= 0.15) continue;
    const dx = x - f.x, dz = z - f.z;
    if (f.r) { const d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d, f.r + 0.16 - d]; }
    const u = dx * f.c - dz * f.s, v = dx * f.s + dz * f.c, pu = f.hw + 0.16 - Math.abs(u), pv = f.hd + 0.16 - Math.abs(v), su = Math.sign(u) || 1, sv = Math.sign(v) || 1;
    return pu < pv ? [f.c * su, -f.s * su, pu] : [f.s * sv, f.c * sv, pv];
  }
  // A moving bridge's barriers, while they are down (drawbridges.js): nobody is between them, so you go back out at the nearer one.
  for (const br of BRIDGES) if (br.shut && !(y < br.ya - 1.5) && Math.abs(x - br.a[0]) < br.len && Math.abs(z - br.a[1]) < br.len) {
    const dx = x - br.a[0], dz = z - br.a[1], sx = Math.sin(br.heading), cz = Math.cos(br.heading), u = dx * sx + dz * cz;
    if (u < br.shut[0] - body || u > br.shut[1] + body || Math.abs(dx * cz - dz * sx) > br.w / 2 + 0.2) continue;
    return u < (br.shut[0] + br.shut[1]) / 2 ? [-sx, -cz, u - br.shut[0] + body + 0.01] : [sx, cz, br.shut[1] + body + 0.01 - u];
  }
  // A bridge's sides, 0.2 m thick, its whole length and as high as they are drawn: pushed back the way you came.
  const on = BRIDGES.length && onBridge(x, z, 0.2 + body);
  if (on && on.bridge !== past?.bridge && !((on.bridge.high || on.bridge.under) && y < on.y - BELOW) && !(y >= on.y + sideOf(on.bridge)) && Math.abs(on.v) > on.bridge.w / 2 - body && !(on.bridge.sides && (on.u < on.bridge.sides[on.v < 0 ? -1 : 1][0] || on.u > on.bridge.sides[on.v < 0 ? -1 : 1][1]))) {
    const { heading } = on.bridge, side = Math.sign(on.v) || 1, inner = Math.abs(on.v) < on.bridge.w / 2 + 0.1;
    const nx = Math.cos(heading) * side * (inner ? -1 : 1), nz = -Math.sin(heading) * side * (inner ? -1 : 1);
    return [nx, nz, inner ? Math.abs(on.v) - (on.bridge.w / 2 - body) : on.bridge.w / 2 + 0.2 + body - Math.abs(on.v)];
  }
  return null;
}

// ---- On foot (footwork.js): a person is narrower than a bike, steps up onto anything under knee height, stands on the rocks, logs
// and boards as they are drawn, and is pushed off the thing they are deepest into. ----
export const BODY = 0.28, STEP_UP = 0.45;             // how much room a person needs round their middle, and how high they step
// What is in the way at (x, z) of feet at height y: [nx, nz, depth] or null, as blocked.
export function walkBlocked(x, z, y, body = BODY) {
  if (aloft(x, z, y)) return STACK.blocked(x, z, body);
  const up = y - height(x, z) + STEP_UP;
  let best = deadfallHit(x, z, up, body);
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    for (const [sx, sz, radius, tall] of rideBuckets.get(bucket(x + bx * BUCKET, z + bz * BUCKET)) || []) {
      const dx = x - sx, dz = z - sz, r = radius + body;
      if (tall <= up || dx >= r || -dx >= r || dz >= r || -dz >= r) continue;
      const d = Math.hypot(dx, dz);
      if (d < r && d > 0 && (!best || r - d > best[2]) && !below(x, z, sx, sz, tall)) best = [dx / d, dz / d, r - d];
    }
  }
  let wall = blocked(x, z, Infinity, y, body);        // buildings, stations, bridge walls and the side of a skinny
  if (wall && BRIDGES.length) {                       // a rail or a parapet is waist high: jumped over, from its deck or the bank at its end
    const on = onBridge(x, z, 0.2 + body);
    if (on && sideOf(on.bridge) < 1.5 && y > on.y + 0.5) wall = null;
  }
  if (wall && (!best || wall[2] > best[2])) best = wall;
  const t = towerAt(x, z), rail = t && inTower(t, x, z, (u, v) => stopAt(t.T, u, v, y - height(t.x, t.z), body));
  if (rail && (!best || rail[2] > best[2])) best = [rail[0] * t.c + rail[1] * t.s, rail[1] * t.c - rail[0] * t.s, rail[2]];
  const deck = decks?.hit(x, z, y, body, STEP_UP);
  if (deck && (!best || deck[2] > best[2])) best = deck;
  return best;
}
// The top of whatever is underfoot at (x, z) that feet at height y can stand on (no more than `reach` over them): the ground or a
// deck, a rock or a log (round on top), a tree down, a skinny's boards.
export function standOn(x, z, y, reach = STEP_UP) {
  if (aloft(x, z, y)) return STACK.height(x, z);
  const low = height(x, z);
  let top = low;
  const over = (tall, k) => { if (k < 1) { const h = low + tall * Math.sqrt(1 - k * k); if (h > top && h <= y + reach) top = h; } };
  const rock = (tall, d, r) => { const k = d / (r * 1.12); if (k < 1) { const h = low + tall * (0.3 + 0.8 * Math.sqrt(1 - k * k)); if (h > top && h <= y + reach) top = h; } };   // as main.js draws one
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    const k = bucket(x + bx * BUCKET, z + bz * BUCKET);
    for (const [sx, sz, radius, tall] of bumps.get(k) || []) if (Math.hypot(x - sx, z - sz) < radius * 1.12 && !below(x, z, sx, sz, tall)) rock(tall, Math.hypot(x - sx, z - sz), radius);
    for (const [sx, sz, radius, tall, log] of rideBuckets.get(k) || []) if (!log && tall > CLIMBABLE && tall < 9 && Math.hypot(x - sx, z - sz) < radius * 1.12 && !below(x, z, sx, sz, tall)) rock(tall, Math.hypot(x - sx, z - sz), radius);
    for (const [x1, z1, x2, z2, tall, thick] of roots.get(k) || []) {
      const ex = x2 - x1, ez = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * ex + (z - z1) * ez) / (ex * ex + ez * ez)));
      const k = Math.hypot(x - x1 - ex * t, z - z1 - ez * t) / Math.max(0.12, thick);
      if (k < 1 && !below(x, z, x1 + ex * t, z1 + ez * t, tall)) over(tall, k);
    }
  }
  for (const d of DEADFALL) if (Math.abs(x - d.x) < 6 && Math.abs(z - d.z) < 6) {
    const sx = Math.sin(d.angle), sz = Math.cos(d.angle), u = (x - d.x) * sx + (z - d.z) * sz;
    if (u > d.lo && u < d.hi && !(d.cleared && u > d.cut[0] && u < d.cut[1])) over(DEADFALL_TALL, Math.abs((x - d.x) * sz - (z - d.z) * sx) / DEADFALL_R);
  }
  const deck = SKINNIES.length ? onSkinny(x, z, 0.1) : null;
  if (deck && deck.y > top && deck.y <= y + reach) top = deck.y;
  return Math.max(top, towerFloor(x, z, y, reach) ?? top);
}

// ---- Lookout towers (towers.js), climbed on foot: known only to standOn and walkBlocked above, so nothing was laid out round them and
// the bike rides past as it did. layTowers() (main.js, check.mjs) puts them on the finished land, no dice: each one's stairs start at the
// side where the ground is nearest the first step. ----
export const TOWERS = [];
export function layTowers() {
  if (!TOWERS.length) TOWERS.push(...[...SIGHTS.filter(s => KINDS[s.k]), ...(BUILT[MAP_ID] || [])].map(s => {
    const T = KINDS[s.k], y = height(s.x, s.z), turned = (a, [u, v]) => [s.x + u * Math.cos(a) + v * Math.sin(a), s.z + v * Math.cos(a) - u * Math.sin(a)];
    const bad = a => Math.max(...[T.start, T.foot].map(p => { const [x, z] = turned(a, p), d = height(x, z) - y; return (d < 0 ? -3 * d : d) + (blocked(x, z, Infinity) ? 5 : 0); }));
    let a = s.a || 0, least = Infinity;
    for (let k = 0; k < T.turns; k++) { const b = (s.a || 0) + k * 2 * Math.PI / T.turns, w = bad(b); if (w < least - 0.02) { least = w; a = b; } }
    const at = (u, v) => turned(a, [u, v]);
    return { k: s.k, n: s.n, x: s.x, z: s.z, a, s: Math.sin(a), c: Math.cos(a), T, at, foot: at(...T.foot), start: at(...T.start), sight: s };
  }));
  return TOWERS;
}
export function towerAt(x, z) { for (const t of TOWERS) if (Math.abs(x - t.x) < 6 && Math.abs(z - t.z) < 6) return t; return null; }
const inTower = (t, x, z, f) => { const dx = x - t.x, dz = z - t.z; return f(dx * t.c - dz * t.s, dx * t.s + dz * t.c); };
// The highest of a tower's floors that feet at y can stand on, or null: none, or no tower.
export function towerFloor(x, z, y, reach = STEP_UP) {
  const deck = decks?.top(x, z, y, reach) ?? null;
  if (deck !== null) return deck;
  const t = towerAt(x, z);
  if (!t) return null;
  const y0 = height(t.x, t.z); let top = null;
  inTower(t, x, z, (u, v) => floorsAt(t.T, u, v, h => { if (y0 + h <= y + reach && (top === null || y0 + h > top)) top = y0 + h; }));
  return top;
}
// The decks of boats you walk about on (motoring.js), which come and go: { top(x, z, y, reach) as towerFloor, hit(x, z, y, body, step) as walkBlocked }. For feet only, like a tower's floors.
let decks = null;
export const setDecks = d => { decks = d; };
export const inTowerSolid = (x, y, z) => { const t = towerAt(x, z); return !!t && inTower(t, x, z, (u, v) => solidAt(t.T, u, y - height(t.x, t.z), v)); };

// ---- Stashes: parts hidden in the woods, a little way off a trail. condition runs 0 to 1. ----
// ['kit', n] is a stash with an old toolbox in it rather than a part: n was tune-up kits, and is caps now, KIT_WORTH for each (economy.js).
const LOOT = [
  ['drivetrain', 'shimano-xtr-m950', 0.35], ['bars', 'magic-components-moth', 0.9], ['tyres', 'maxxis-dth', 0.7], ['kit', 2],
  ['brakes', 'shimano-xtr-m950-v', 0.3], ['saddle', 'brooks-b17', 0.5], ['cargo', 'wald-137', 0.8], ['bars', 'nitto-b353-bosco', 0.6],
  ['drivetrain', 'shimano-xt-m730', 0.2], ['pedals', 'mks-lambda', 0.9], ['grips', 'oury-olive', 1], ['kit', 3],
  ['tyres', 'rene-herse-rat-trap-pass', 0.9], ['drivetrain', 'microshift-advent-x', 0.95], ['cargo', 'velo-orange-porteur', 0.7],
  ['bars', 'crust-rons-ortho', 0.85], ['frame', 'bridgestone-mb1-93', 0.6], ['brakes', 'paul-neo-retro', 0.9], ['kit', 2],
  ['saddle', 'brooks-c17', 0.8], ['drivetrain', 'shimano-xtr-m952', 0.4], ['frame', 'fat-chance-yo-eddy-91', 0.5],
  ['tyres', 'schwalbe-billy-bonkers', 0.8], ['bars', 'crust-towel-rack', 0.75], ['grips', 'pdw-whiskey', 0.6], ['cargo', 'tubus-cargo', 0.9],
  ['bars', 'jones-h-bar', 0.9], ['drivetrain', 'shimano-xt-m750', 0.5], ['tyres', 'irc-mythos-xc', 0.6], ['kit', 2],
  ['frame', 'klein-attitude-91', 0.7], ['saddle', 'brooks-b67', 0.6], ['pedals', 'shimano-pd-m324', 0.8], ['bars', 'ritchey-kyote', 0.95],
  ['brakes', 'paul-motolite', 0.85], ['cargo', 'wald-139', 0.7], ['drivetrain', 'sram-esp-9', 0.45], ['frame', 'gary-fisher-hoo-koo-e-koo-92', 0.55],
  ['tyres', 'schwalbe-fat-frank', 0.9], ['bars', 'leker-leks-snackbar', 1], ['grips', 'newbaums-yellow', 1], ['drivetrain', 'shimano-cues-u6000', 1],
  ['hubs', 'chris-king-classic', 0.9], ['hubs', 'hope-pro-4', 0.8], ['hubs', 'onyx-vesper', 1], ['hubs', 'shimano-fh-m950', 0.6],
  ['kit', 3], ['frame', 'schwinn-high-sierra-86', 0.4], ['saddle', 'selle-anatomica-x1', 0.9], ['tyres', 'panaracer-dart', 0.7],
];
export const STASHES = [];   // { x, z, slot, id, condition } or { x, z, kits }
// What check.mjs holds the scattered finds to as they are first laid, before they go into boxes (boxspots.js): this near a trail, in metres.
export const STASH_SEEN = 150;
(() => {
  const trails = PATHS.filter(p => p.surface !== 'road');
  for (const [slot, id, condition] of LOOT.slice(0, many(LOOT.length))) {
    for (let tries = 0; tries < 400; tries++) {
      const p = trails[Math.floor(rand() * trails.length)], k = 2 * Math.floor(rand() * p.pts.length / 2);
      const a = rand() * 6.283, off = 7 + rand() * 14, x = p.pts[k] + Math.cos(a) * off, z = p.pts[k + 1] + Math.sin(a) * off;
      const lonely = STASHES.every(s => Math.hypot(s.x - x, s.z - z) > 140 * SNUG) && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 150 * SNUG;
      if (dry(x, z) && !blocked(x, z) && lonely && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30) {
        STASHES.push(slot === 'kit' ? { x, z, kits: id } : { x, z, slot, id, condition });
        break;
      }
    }
  }
})();

// ---- Bottle caps: little rewards strung along the trails and fire roads. [x, z] ----
export const CAPS = [];
for (const p of PATHS) if (p.surface !== 'road') {
  let since = rand() * 90;
  for (let i = 0; i < p.pts.length - 2; i += 2) {
    const x = p.pts[i], z = p.pts[i + 1];
    since -= Math.hypot(p.pts[i + 2] - x, p.pts[i + 3] - z);
    if (since > 0 || Math.max(Math.abs(x), Math.abs(z)) > HALF - 5 || blocked(x, z) || ['grass', 'water', 'road'].includes(surfaceAt(x, z))) continue;
    CAPS.push([x, z]);
    since = (70 + rand() * 60) * SNUG;
  }
}

await stage(0.095, 'Timing the sprints');
// ---- Sprints: timed runs along real named trails. pts is a point every 4 m or so; par is in seconds. ----
// Par comes from the physics: a rider flat out on the plain bike, along the trail's own climbs, descents and
// surfaces, braking only for bends too tight to take at speed; then a sixth more, for lines and gates.
export function parFor(pts) {
  const n = pts.length / 2, d = [0], h = [], sf = [], fast = [];
  for (let i = 0; i < n; i++) {
    const x = pts[2 * i], z = pts[2 * i + 1];
    if (i) d.push(d[i - 1] + Math.hypot(x - pts[2 * i - 2], z - pts[2 * i - 1]));
    h.push(height(x, z)); sf.push(surfaceAt(x, z));
  }
  for (let i = 0; i < n; i++) {               // the fastest a bend lets the bike through: sideways grip over its curvature
    const a = Math.max(0, i - 2), c = Math.min(n - 1, i + 2);
    const t1 = Math.atan2(pts[2 * i] - pts[2 * a], pts[2 * i + 1] - pts[2 * a + 1]), t2 = Math.atan2(pts[2 * c] - pts[2 * i], pts[2 * c + 1] - pts[2 * i + 1]);
    const turn = Math.abs(Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1))), span = (d[c] - d[a]) / 2 || 1;
    fast.push(Math.sqrt(SURFACES[sf[i]].grip * 9.8 * 0.9 * span / Math.max(turn, 1e-3)));
  }
  let at = 0;
  const seek = z => { while (at > 0 && d[at] > z) at--; while (at < n - 2 && d[at + 1] < z) at++; return at; };
  const line = { SURFACES, HALF: Infinity, blocked: () => null, surfaceAt: (x, z) => sf[seek(z)],
    height: (x, z) => { if (z <= 0) return h[0]; if (z >= d[n - 1]) return h[n - 1]; const i = seek(z); return h[i] + (h[i + 1] - h[i]) * (z - d[i]) / (d[i + 1] - d[i] || 1); } };
  const slow = fast.map((_, i) => Math.min(...fast.slice(i, i + 6)));   // the tightest of the next few bends
  const b = createBike(0, 0, 0, line), DT = 1 / 20;
  let t = 0;
  while (b.z < d[n - 1] && t < 900) {
    const i = seek(b.z), ahead = slow[i], over = b.vz > ahead;
    stepBike(b, { pedal: over ? 0 : 1, front: over ? 0.7 : 0, steer: 0 }, DT, line);
    t += DT;
  }
  return t * 1.15;
}
export const SEGMENTS = [];
for (const entry of PLACES.sprints) {
  const [name, , late = 0] = [].concat(entry);           // (a made-up map also gives a par speed; par now comes from parFor). late: it starts that many metres on, where the trail starts over water
  let best = null;
  for (const p of PATHS) if (p.name === name) {
    const pts = [];                           // the stretch well inside the map, up to 650 m, with points filled in
    let length = 0, gone = 0;
    for (let i = 0; i < p.pts.length - 2 && length < 650; i += 2) {
      const [x1, z1, x2, z2] = p.pts.slice(i, i + 4), len = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(len / 4);
      if (gone < late) { gone += len; continue; }
      if (Math.max(Math.abs(x1), Math.abs(z1), Math.abs(x2), Math.abs(z2)) > HALF - 20) { if (pts.length) break; continue; }
      for (let k = 0; k < n; k++) pts.push(x1 + (x2 - x1) * k / n, z1 + (z2 - z1) * k / n);
      length += len;
    }
    if (length >= 200 && (!best || length > best.length)) best = { name: `${name} sprint`, pts, length, par: 0 };
  }
  if (MAP_ID === 'fourwinds' && best && SEGMENTS.some(s => s.name === best.name && s.pts[0] === best.pts[0] && s.pts[1] === best.pts[1])) continue;   // a road in many pieces is listed once for each: one sprint (the other maps keep theirs, by number in the saves)
  if (best && !blocked(best.pts[0], best.pts[1])) SEGMENTS.push({ ...best, par: parFor(best.pts) });
}
// A pump track (a ring of rollers on a made-up map) is a lap: from the first roller all the way round
// and back to it, timed like a sprint. Par is a lap pumped at 6.5 m/s.
(() => {
  // A map whose trails have rollers too marks the ring's as 'pump' (Four Winds).
  const marked = JUMPS.filter(j => j[5] === 'pump'), ring = marked.length ? marked : JUMPS.filter(j => j[5] === 'roll'), pts = [];
  let length = 0;
  if (ring.length > 6 && Math.hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]) < 15) {
    for (let i = 0; i < ring.length; i++) {
      const [x1, z1] = ring[i], [x2, z2] = ring[(i + 1) % ring.length], len = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(len / 4);
      for (let k = 0; k < n; k++) pts.push(x1 + (x2 - x1) * k / n, z1 + (z2 - z1) * k / n);
      length += len;
    }
    pts.push(ring[0][0], ring[0][1]);
    SEGMENTS.push({ name: 'Pump track lap', pts, length, par: length / 6.5, lap: true });
  }
})();

// ---- Summits: the real high points of the square, each a cairn to ride to. { x, z, asl } ----
export const SUMMITS = [];
(() => {
  const tops = [];
  for (let x = -HALF + 100; x <= HALF - 100; x += 20) for (let z = -HALF + 100; z <= HALF - 100; z += 20) {
    const h = ground(x, z);
    let top = dry(x, z) && !blocked(x, z);
    for (let dx = -100; top && dx <= 100; dx += 20) for (let dz = -100; dz <= 100; dz += 20) if (ground(x + dx, z + dz) > h) top = false;
    if (top) tops.push({ x, z, asl: Math.round(BASE + h / (MAP.steeper ? 1 : STEEPER)) });   // the real height, not the game's (a made-up island is as tall as it is made)
  }
  tops.sort((a, b) => b.asl - a.asl);
  for (const t of tops) if (SUMMITS.length < many(6) && SUMMITS.every(s => Math.hypot(s.x - t.x, s.z - t.z) > 250 * SNUG)) SUMMITS.push(t);
})();

// ---- More stashes, hidden in particular places rather than scattered: on the summits, on spits
// of land in the reservoirs (this square has no islands), in the deepest woods, at the foot of the biggest trees and
// round the back of the town. They hold parts no other stash has. Added after the scattered ones,
// so those keep their numbers (saves remember stashes by number). spot says what kind of place. ----
(() => {
  const taken = new Set([...LOOT.map(l => l[1]), ...Object.values(STOCK)]);
  const slots = ['frame', 'bars', 'tyres', 'drivetrain', 'hubs', 'brakes', 'saddle', 'pedals', 'grips', 'cargo', 'rims', 'spokes', 'brakeHousing', 'stem'];
  let n = 0;
  // Hides the next thing on the nearest free dry ground within 4 m of (x, z), if no stash is within gap metres.
  const hide = (x, z, spot, gap = 60) => {
    for (let r = 0; r <= 4; r++) for (let a = 0; a < 8; a++) {
      const sx = x + r * Math.cos(a * 0.785), sz = z + r * Math.sin(a * 0.785);
      if (!dry(sx, sz) || blocked(sx, sz) || STASHES.some(t => Math.hypot(t.x - sx, t.z - sz) < gap)) continue;
      const slot = slots.map((_, k) => slots[(n + k) % slots.length]).find(q => PARTS[q].some(part => part.id !== 'none' && !part.base && !part.winter && !part.bling && !part.late && !taken.has(part.id)));
      if (n % 5 === 4 || !slot) STASHES.push({ x: sx, z: sz, kits: 2, spot });
      else {
        const part = PARTS[slot].find(q => q.id !== 'none' && !q.base && !q.winter && !q.bling && !q.custom && !q.late && !taken.has(q.id));   // a part, then one of its colours
        taken.add(part.id);
        STASHES.push({ x: sx, z: sz, slot, id: colourway(slot, part.id, n * 7, true), condition: 0.45 + (n * 37 % 50) / 100, spot });
      }
      n++;
      return true;
    }
    return false;
  };
  const wet = (x, z, r) => { let k = 0; for (let a = 0; a < 12; a++) if (surfaceAt(x + r * Math.cos(a * 0.5236), z + r * Math.sin(a * 0.5236)) === 'water') k++; return k / 12; };
  const scan = (step, score) => {              // every spot on a grid with a score above zero, best first
    const out = [];
    for (let z = -HALF + 40; z < HALF - 40; z += step) for (let x = -HALF + 40; x < HALF - 40; x += step) {
      if (!dry(x, z)) continue;
      const v = score(x, z);
      if (v > 0) out.push([v, x, z]);
    }
    return out.sort((a, b) => b[0] - a[0]);
  };
  const best = (list, count, spot, gap) => { let got = 0; for (const [, x, z] of list) if (got < count && hide(x, z, spot, gap)) got++; };

  for (const t of SUMMITS) hide(t.x + 2, t.z + 2, 'summit');
  best(scan(20, (x, z) => { const v = wet(x, z, 14); return v >= 0.6 ? v : 0; }), many(6), 'spit of land', 150 * SNUG);
  best(scan(50, (x, z) => keepClear[cell(x, z)] === 0 ? nearestPath(x, z)[0] - 60 : 0), many(5), 'deep woods', 200 * SNUG);
  best([...TREES].sort((a, b) => b[2] - a[2]).slice(0, 300).map(([x, z, size]) => [size, x + treeRadius(size) + 1, z]), many(4), 'giant tree', 200 * SNUG);
  for (const [x, z, spot] of PLACES.hides) hide(x, z, spot, 30);
})();

// ---- Finds (2026-12-17): more to come across, on every map. Appended after every other stash, with
// their own dice, so no stash, cap or tree before them moves. Scattered parts in the woods (a third of
// them frames), parts left at the dead ends of trails and on banks beside the water, lost golf discs and a slingshot
// (gear.js FOUND_GEAR), and on each map three grail frames, as far from town as the trails go. ----
// Grails: the frames collectors chase. A stash holding one is legendary; any other frame, a hub, a rim
// set or a piece of gear is rare; the rest is common (rarity() below). Each tier has its own marker colour.
export const GRAILS = ['fat-chance-yo-eddy-91', 'ritchey-p23-91', 'yeti-fro-91', 'bridgestone-xo1-92', 'bridgestone-mb0-91', 'breezer-series-1-77',
  'salsa-ala-carte-91', 'merlin-mountain-90', 'ibis-mojo-93', 'bontrager-privateer-93', 'cannondale-beast-of-the-east-91', 'klein-attitude-91'];
export const rarity = s => s.bling ? 'iced' : s.kits || s.supply ? 'kit' : s.cloth ? 'common' : BRANDS && s.id && !s.gear ? BY_GRADE[gradeOf(s.id)] : GRAILS.includes(s.id) ? 'legendary' : s.gear || ['frame', 'hubs', 'rims'].includes(s.slot) ? 'rare' : 'common';
export const RARITY = { common: { name: 'Common', color: 0xffd23a, caps: 0 }, rare: { name: 'Rare', color: 0x3fa9ff, caps: 2 },
  legendary: { name: 'Legendary', color: 0xc45cff, caps: 10 }, kit: { name: 'Supplies', color: 0xff5a4a, caps: 0 },
  iced: { name: 'Iced out', color: 0xeafcff, caps: 15 } };   // the four iced-out pieces, at the end of this file
// A find goes by how good the thing itself is (makers.js GRADES), not by which slot it is for.
const BY_GRADE = ['bin', 'common', 'rare', 'heirloom', 'legendary'];
if (BRANDS) GRADES.forEach((g, i) => { RARITY[BY_GRADE[i]] = { name: g.name, color: parseInt(g.colour.slice(1), 16), caps: g.caps }; });
const FOUND_GEAR = [['disc', 'zone'], ['disc', 'roc3'], ['disc', 'river'], ['sling', 'scout']];
(() => {
  let seed2 = 2600 + Object.keys(MAPS).indexOf(MAP_ID) * 101;
  const dice = () => {
    let t = seed2 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const first = STASHES.length, mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  const taken = new Set([...STASHES.map(s => baseOf(s.slot, s.id)), ...Object.values(STOCK)]);
  // Each map starts the frame list at a different place, so the three maps hide different frames.
  // Two frames added later were in this list when the maps were made (skipped, but counted): any later one is left out, or the list
  // would come round at another place and change what lies in the stashes.
  const COUNTED = ['rivendell-gus-boots-willsen', 'rivendell-wolbis-slugstone'];
  const frames = PARTS.frame.filter(f => !GRAILS.includes(f.id) && !f.winter && !f.bling && !f.custom && (!f.late || COUNTED.includes(f.id))), grails = GRAILS.filter(id => !taken.has(id));
  const frameAt = k => frames[(k + mapNo * 19) % frames.length];
  let nextFrame = 0;
  const frame = () => { for (let k = 0; k < frames.length; k++) { const f = frameAt(nextFrame++); if (!taken.has(f.id) && !f.late) return f.id; } return null; };   // never a frame added later (late): stashes hold what they always held
  const slots = ['tyres', 'bars', 'cranks', 'saddle', 'hubs', 'rearMech', 'pedals', 'rims', 'stem', 'brakes', 'grips', 'shifters', 'cassette', 'levers', 'cargo', 'headset', 'rotors', 'frontMech'];
  let nextSlot = mapNo * 5;
  const part = () => {
    for (let k = 0; k < slots.length; k++) {
      const slot = slots[nextSlot++ % slots.length], list = PARTS[slot].filter(q => q.id !== 'none' && !q.base && !q.winter && !q.bling && !q.custom && !q.late && !taken.has(q.id));
      if (list.length) return [slot, colourway(slot, list[(mapNo * 3 + nextSlot) % list.length].id, nextSlot * 5 + mapNo, true)];
    }
    return null;
  };
  let n = 0, gear = 0;
  // What the next find holds: every third a frame, every eighth a piece of gear while any is left, every ninth kits.
  const fill = (x, z, spot) => {
    const condition = Math.round((0.35 + dice() * 0.6) * 100) / 100;
    let s;
    if (n % 8 === 3 && gear < FOUND_GEAR.length) { const [kind, id] = FOUND_GEAR[gear++]; s = { x, z, gear: kind, id, spot }; }
    else if (n % 9 === 8) s = { x, z, kits: 3, spot };
    else {
      const id = n % 3 === 0 && frame(), pick = id ? ['frame', id] : part();
      s = pick ? { x, z, slot: pick[0], id: pick[1], condition, spot } : { x, z, kits: 2, spot };
    }
    if (s.slot) taken.add(baseOf(s.slot, s.id));
    STASHES.push(s);
    n++;
  };
  const open = (x, z, gap) => dry(x, z) && !blocked(x, z) && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30
    && STASHES.every(t => Math.hypot(t.x - x, t.z - z) > gap * SNUG) && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 120 * SNUG;
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);

  // At the dead ends of trails: a few metres on past where the trail gives out.
  const ends = [];
  for (const p of trails) for (const end of [0, p.pts.length - 2]) {
    const x = p.pts[end], z = p.pts[end + 1], back = end ? end - 2 : 2, dx = x - p.pts[back], dz = z - p.pts[back + 1], len = Math.hypot(dx, dz) || 1;
    const alone = PATHS.every(q => q === p || boxGap(q, x, z) > 15 || q.pts.every((v, i) => i % 2 || Math.hypot(v - x, q.pts[i + 1] - z) > 15));
    if (alone) ends.push([x + dx / len * 6, z + dz / len * 6]);
  }
  let got = 0;
  for (const [x, z] of ends) if (got < many(6) && open(x, z, 80)) { fill(x, z, 'trail end'); got++; }
  // By the water: just off a trail that runs along a pond, lake or stream, on the bank.
  got = 0;
  const wetBy = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some(a => surfaceAt(x + 5 * Math.cos(a * 0.785), z + 5 * Math.sin(a * 0.785)) === 'water');
  for (const p of trails) for (let i = 0; i < p.pts.length && got < many(5); i += 6) {
    const x = p.pts[i], z = p.pts[i + 1];
    for (let a = 0; a < 8; a++) {
      const sx = x + 6 * Math.cos(a * 0.785), sz = z + 6 * Math.sin(a * 0.785);
      if (wetBy(sx, sz) && open(sx, sz, 70) && STASHES.slice(first).every(t => t.spot !== 'by the water' || Math.hypot(t.x - sx, t.z - sz) > 250 * SNUG)) { fill(sx, sz, 'by the water'); got++; break; }
    }
  }
  // Scattered in the woods, 6 to 16 m off a trail, well apart from every other stash.
  for (let k = 0; k < many(34); k++) {
    for (let tries = 0; tries < 300; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 6 + dice() * 10;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (open(x, z, 90)) { fill(x, z, 'in the woods'); break; }
    }
  }
  while (gear < FOUND_GEAR.length) {                 // any gear not yet hidden goes deep in the scattered ones' woods
    for (let tries = 0; tries < 300; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283;
      const x = p.pts[i] + Math.cos(a) * 10, z = p.pts[i + 1] + Math.sin(a) * 10;
      if (open(x, z, 60)) { const [kind, id] = FOUND_GEAR[gear]; STASHES.push({ x, z, gear: kind, id, spot: 'in the woods' }); break; }
    }
    gear++;
  }
  // The grails: three per map, near a trail as far from the town as the trails reach, far apart.
  const far = trails.flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [x, p.pts[2 * i + 1]]))
    .map(([x, z]) => [Math.hypot(x - TOWN[0], z - TOWN[1]), x, z]).sort((a, b) => b[0] - a[0]);
  got = 0;
  for (const [, x, z] of far) {
    if (got >= 3 || got >= grails.length) break;
    if (STASHES.slice(first).some(t => t.grail && Math.hypot(t.x - x, t.z - z) < 500 * SNUG)) continue;
    for (let a = 0; a < 8; a++) {
      const sx = x + 9 * Math.cos(a * 0.785), sz = z + 9 * Math.sin(a * 0.785);
      if (open(sx, sz, 50)) {
        const id = grails[(mapNo * 3 + got) % grails.length];
        taken.add(id);
        STASHES.push({ x: sx, z: sz, slot: 'frame', id, condition: 0.5 + 0.15 * got, spot: 'far from town', grail: true });
        got++;
        break;
      }
    }
  }
})();

// ---- Race plates: number plates from old races, nailed to trees beside the trails. A collectible:
// each pays a couple of caps, and the whole set pays more. [{ x, z, facing, n, race }] where x, z is
// the plate on the trunk, facing is the way it looks (toward the trail). ----
const RACES = ['Fat Tire Classic', 'Mud Bog', 'Spring Thaw XC', 'Hammerfest', 'Enduro 50', 'Dual Slalom', 'Grassroots XC', 'Hill Climb',
  'Night Ride', 'Kamikaze Downhill', 'Rock Garden Rumble', 'Leaf Peeper 30'];
export const PLATE_PAY = 2, PLATE_SET = 20;
export const PLATES = [];
(() => {
  let seed3 = 4100 + Object.keys(MAPS).indexOf(MAP_ID) * 53;
  const dice = () => {
    let t = seed3 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const where = MAPS[MAP_ID].name.replace(/^(The|Middlesex) | (Island|Valley)$/g, '');   // '1993 Big Ring Mud Bog'
  const order = [...TREES.keys()].map(i => [dice(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  for (const i of order) {
    if (PLATES.length >= many(RACES.length)) break;
    const [tx, tz, size] = TREES[i];
    if (Math.max(Math.abs(tx), Math.abs(tz)) > HALF - 40) continue;
    const [d, p, k] = nearestPath(tx, tz, p => p.surface !== 'road');
    if (d < 3 || d > 8 || PLATES.some(q => Math.hypot(q.x - tx, q.z - tz) < 200 * SNUG)) continue;
    const dx = p.pts[k] - tx, dz = p.pts[k + 1] - tz, len = Math.hypot(dx, dz), r = treeRadius(size) + 0.05;
    if (MAP_ID === 'wheelhouse' && BRIDGES.some(b => Math.abs(Math.hypot(b.a[0] - tx, b.a[1] - tz) + Math.hypot(b.b[0] - tx, b.b[1] - tz) - b.len) < 1.5)) continue;      // its rail would be in front of it (only here: the other maps' plates stay where they are)
    const n = PLATES.length, year = 1988 + (n * 7 + Object.keys(MAPS).indexOf(MAP_ID) * 3) % 12;
    PLATES.push({ x: tx + dx / len * r, z: tz + dz / len * r, facing: Math.atan2(dx, dz), n: 100 + Math.floor(dice() * 800), race: `${year} ${where} ${RACES[n]}` });
  }
})();

// ---- Lights (2026-12-18): five bike lights lost in the woods on each map, for riding after dark.
// Appended after every other stash, with their own dice, so nothing before them moves. ----
(() => {
  let seed4 = 5300 + Object.keys(MAPS).indexOf(MAP_ID) * 71;
  const dice = () => {
    let t = seed4 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  // The lights as they were listed before headlamps got a slot of their own (2026-12-20), so every map's lost lights stay the same.
  const lights = ['soubitez-dynamo', 'cateye-hl-500', 'petzl-tikka', 'niterider-digital-pro-12', 'light-and-motion-arc', 'exposure-joystick',
    'lezyne-macro-drive-1100xl', 'lupine-betty-r'].map(id => PARTS.light.find(p => p.id === id) ?? PARTS.headlamp.find(p => p.id === id)), mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  for (let k = 0; k < many(5); k++) {
    for (let tries = 0; tries < 1500; tries++) {   // 300 was enough on the older maps, which stop at the same try as before
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 6 + dice() * 8;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 120 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 90 * SNUG)) continue;
      const lit = lights[(k * 3 + mapNo * 2) % lights.length];
      STASHES.push({ x, z, slot: PARTS.headlamp.includes(lit) ? 'headlamp' : 'light', id: lit.id, condition: Math.round((0.5 + dice() * 0.4) * 100) / 100, spot: 'in the woods' });
      break;
    }
  }
})();

// ---- BB guns (2026-12-18): a Daisy Buck and a Powerline 15XT lost in the woods on each map, a little farther off
// the trails than the lights. Appended after every other stash, with their own dice, so nothing before them moves. ----
(() => {
  let seed5 = 6100 + Object.keys(MAPS).indexOf(MAP_ID) * 37;
  const dice = () => {
    let t = seed5 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  for (const id of ['buck', 'xt15']) {
    for (let tries = 0; tries < 400; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 8 + dice() * 8;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 200 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 90 * SNUG)
        || QUIET.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;   // nothing lies in a quiet place, so look on
      STASHES.push({ x, z, gear: 'sling', id, spot: 'in the woods' });
      break;
    }
  }
})();

// ---- Clothes (2026-12-19): eight pieces of clothing lost in the woods on each map, a different eight on each.
// Appended after every other stash (after the BB guns), with their own dice, so nothing before them moves. ----
(() => {
  let seed7 = 5900 + Object.keys(MAPS).indexOf(MAP_ID) * 67;
  const dice = () => {
    let t = seed7 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const lost = CLOTHES.filter(c => !c.bling && !c.tackle && !c.stock && !c.late && !Object.values(START_KIT).includes(c.id)), mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  for (let k = 0; k < many(8); k++) {
    for (let tries = 0; tries < 300; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 4 + dice() * 8;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 100 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 80 * SNUG)) continue;
      STASHES.push({ x, z, cloth: lost[(k * 11 + mapNo * 8) % lost.length].id, spot: 'in the woods' });
      break;
    }
  }
})();

// ---- Litter (Finn, 2026-12-19: "pick up cans and stuff, and that gives you points"): crushed cans, bottles and
// wrappers dropped just off the trails, 60 to a map, spread out (none within 40 m of another). Ride or walk over one
// to pick it up (main.js): a cap for every fifth, LITTER_SET more for the lot, and a can goes in the bag as an empty
// you can set up and shoot. Own dice, after everything else, so nothing before it moves. [{ x, z, kind, yaw }] ----
export const LITTER_KINDS = { can: 'a crushed beer can', soda: 'a soda can', bottle: 'a glass bottle', gel: 'an energy gel wrapper', bar: 'a granola bar wrapper' };
export const LITTER_EVERY = 5, LITTER_SET = 10;
export const LITTER = [];
(() => {
  let seed6 = 7300 + Object.keys(MAPS).indexOf(MAP_ID) * 59;
  const dice = () => {
    let t = seed6 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.pts.length >= 4), kinds = ['can', 'can', 'can', 'soda', 'bottle', 'gel', 'bar'];
  for (let tries = 0; tries < 4000 && LITTER.length < many(60); tries++) {
    const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * (p.pts.length / 2 - 1));
    const dx = p.pts[i + 2] - p.pts[i], dz = p.pts[i + 3] - p.pts[i + 1], len = Math.hypot(dx, dz) || 1, side = dice() < 0.5 ? 1 : -1, off = p.half + 0.2 + dice() * 0.9;
    const x = p.pts[i] + dz / len * off * side, z = p.pts[i + 1] - dx / len * off * side;
    if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || LITTER.some(l => Math.hypot(l.x - x, l.z - z) < 40 * SNUG)) continue;
    LITTER.push({ x, z, kind: kinds[Math.floor(dice() * kinds.length)], yaw: dice() * 6.283 });
  }
})();

await stage(0.14, 'Planting blueberries and ferns');
// ---- Plants (2026-12-18, Finn: "research local shrubs and plants and add more detail to the landscape") ----
// What grows under and between the trees, after the Fells' own surveys (DCR's Middlesex Fells Resource
// Management Plan; the mixed-oak forest community description): lowbush blueberry and huckleberry mats with
// mountain laurel thickets under the oaks, witch hazel in the understory, Pennsylvania sedge on the floor,
// hay-scented and cinnamon ferns in the damp hollows, highbush blueberry and sweet pepperbush shrub swamp round
// the ponds, cattails and reeds at the edge, scrub oak on the rocky tops, goldenrod and little bluestem in the
// meadows. Looks only: nothing here blocks the bike. Appended last, with their own dice, so nothing moves.
// [x, z, size, kind]; kind indexes PLANT_KINDS.
export const PLANT_KINDS = ['fern', 'blueberry', 'laurel', 'witchhazel', 'swampshrub', 'cattail', 'sedge', 'goldenrod', 'scruboak'];
export const PLANTS = [];
(() => {
  let seed5 = 6100 + Object.keys(MAPS).indexOf(MAP_ID) * 53;
  const dice = () => {
    let t = seed5 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  // Smooth patchiness (value noise, about `scale` metres across), so plants grow in thickets and glades.
  const hash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, z, scale, k) => {
    const fx = x / scale, fz = z / scale, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (hash(i, j, k) * (1 - su) + hash(i + 1, j, k) * su) * (1 - sv) + (hash(i, j + 1, k) * (1 - su) + hash(i + 1, j + 1, k) * su) * sv;
  };
  const isWater = (x, z) => inside(x, z) && grid[cell(x, z)] >= WATER0;
  const boxes = WATERS.map(w => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (let i = 0; i < w.p.length; i += 2) { a = Math.min(a, w.p[i]); b = Math.max(b, w.p[i]); c = Math.min(c, w.p[i + 1]); d = Math.max(d, w.p[i + 1]); } return [a - 10, b + 10, c - 10, d + 10]; });
  const boxesBy = new Map();                                  // the boxes that reach into each 64 m square
  const waterNear = (x, z, r) => {
    const k = tile(x, z); let list = boxesBy.get(k), by = false;
    if (!list) { const X = Math.floor(x / 64) * 64, Z = Math.floor(z / 64) * 64; boxesBy.set(k, list = boxes.filter(b => X < b[1] && X + 64 > b[0] && Z < b[3] && Z + 64 > b[2])); }
    for (let i = 0; i < list.length && !by; i++) { const b = list[i]; by = x > b[0] && x < b[1] && z > b[2] && z < b[3]; }
    if (!by) return false;
    for (let a = 0; a < 8; a++) if (isWater(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)) return true;
    return false;
  };
  // How high a spot is for its map, 0 the lowest ground and 1 the top, from a coarse look over the square.
  let lo = Infinity, hi = -Infinity;
  for (let z = -HALF + 20; z < HALF; z += 40) for (let x = -HALF + 20; x < HALF; x += 40) { const h = height(x, z, false); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const MUD = NAMES.indexOf('mud'), ROCKY = NAMES.indexOf('rock');
  // Poisson-disc spacing (Finn, 2026-12-19, one of the cheap looks): a plant that would stand inside another's
  // reach is not grown, so clumps read as separate plants instead of merged blobs, and there are fewer to draw.
  // Two plants keep 0.45 of their sizes apart (cattails 0.25: reeds grow in stands). The dice are rolled the same
  // either way, so nothing placed after the plants moves.
  const near = new Map(), SPACE = 2, key = (i, j) => i * 100003 + j;
  const crowded = (x, z, size, kind) => {
    const i0 = Math.floor(x / SPACE), j0 = Math.floor(z / SPACE);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const p of near.get(key(i, j)) ?? []) {
      const k = kind === CATTAIL && p[3] === CATTAIL ? 0.25 : 0.45;
      if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < (k * (size + p[2])) ** 2) return true;
    }
    return false;
  };
  const add = (x0, z0, size, kind) => {
    const x = Math.round(x0 * 100) / 100, z = Math.round(z0 * 100) / 100, g = grid[cell(x, z)], s = Math.round(size * 100) / 100;
    if (!(g === 0 || g === MUD || g === ROCKY) || capAt(x, z) > 0.2 || BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 3 && Math.abs(z - b.z) < b.d / 2 + 3) || crowded(x, z, s, kind)) return;
    const p = [x, z, s, kind], k = key(Math.floor(x / SPACE), Math.floor(z / SPACE));
    PLANTS.push(p);
    near.has(k) ? near.get(k).push(p) : near.set(k, [p]);
  };
  const [FERN, BERRY, LAUREL, HAZEL, SWAMP, CATTAIL, SEDGE, GOLDEN, SCRUB] = PLANT_KINDS.keys();
  // One try at growing something at (x, z): what grows depends on the ground, the water near, the height
  // and patch noise; often nothing does.
  const grow = (x, z) => {
    const c = cell(x, z), g = grid[c], clear = keepClear[c], r = dice();
    if (!inside(x, z) || g >= WATER0 || (g !== 0 && g !== MUD && g !== ROCKY)) return;   // not in water, not on a path
    if (g === MUD) { if (clear === 3 && r < 0.5) add(x, z, 0.8 + dice() * 0.6, CATTAIL); return; }   // marsh
    const shore = waterNear(x, z, 2.5), damp = shore || waterNear(x, z, 9);
    if (shore) { if (r < 0.45) add(x, z, 0.8 + dice() * 0.7, CATTAIL); return; }
    if (damp && r < 0.35) { add(x, z, 0.7 + dice() * 0.7, dice() < 0.6 ? SWAMP : FERN); return; }
    const e = (height(x, z, false) - lo) / (hi - lo || 1);
    if (g === ROCKY) { if (r < 0.04) add(x, z, 0.5 + dice() * 0.5, dice() < 0.6 ? BERRY : SCRUB); return; }   // cracks in the slickrock
    if (clear === 3) {                                       // meadow or park, in drifts
      if (r < 0.06 + 0.25 * noise(x, z, 30, 7)) add(x, z, 0.6 + dice() * 0.7, dice() < 0.55 ? GOLDEN : SEDGE);
      return;
    }
    if (clear === 2) { if (r < 0.12) add(x, z, 0.6 + dice() * 0.6, [BERRY, SEDGE, GOLDEN, HAZEL][Math.floor(dice() * 4)]); return; }
    // The woods and the trail edges. Each kind grows where its patch noise is high and the ground suits it.
    const edge = clear === 1, roll = r;
    const fern = noise(x, z, 45, 1) * (1.3 - e), laurel = noise(x, z, 60, 2) * (0.5 + e), berry = noise(x, z, 35, 3) * (0.4 + e);
    if (e > 0.7 && noise(x, z, 50, 4) > 0.55 && roll < 0.3) add(x, z, 0.6 + dice() * 0.6, SCRUB);         // rocky tops
    else if (laurel > 0.7 && roll < (edge ? 0.2 : 0.45)) add(x, z, 0.7 + dice() * 0.7, LAUREL);
    else if (fern > 0.55 && roll < 0.6) add(x, z, 0.6 + dice() * 0.8, FERN);
    else if (berry > 0.5 && roll < 0.55) add(x, z, 0.6 + dice() * 0.7, BERRY);
    else if (roll < (edge ? 0.4 : 0.16)) add(x, z, 0.5 + dice() * 0.6, SEDGE);
    else if (!edge && roll < 0.2) add(x, z, 0.7 + dice() * 0.6, HAZEL);
  };
  for (let i = 0; i < 300000 * AREA; i++) grow((dice() * 2 - 1) * HALF, (dice() * 2 - 1) * HALF);
  // Thicker along the trails, where the rider sees them: a try every 1.5 m on each side, up to 4 m out.
  for (const p of PATHS) {
    const q = p.pts;
    for (let i = 0; i < q.length - 2; i += 2) {
      const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], len = Math.hypot(dx, dz) || 1;
      for (let d = dice() * 1.5; d < len; d += 1.5) {
        const side = dice() < 0.5 ? 1 : -1, out = side * (p.half + 0.3 + dice() * 3.7);
        grow(q[i] + dx * d / len - dz / len * out, q[i + 1] + dz * d / len + dx / len * out);
      }
    }
  }
  // Round every pond: a fringe of cattails and reed at the water's edge, shrub swamp a few metres back.
  for (const w of WATERS) {
    const p = w.p, n = p.length;
    for (let i = 0; i < n; i += 2) {
      const x1 = p[i], z1 = p[i + 1], x2 = p[(i + 2) % n], z2 = p[(i + 3) % n], len = Math.hypot(x2 - x1, z2 - z1);
      for (let d = dice() * 2; d < len; d += 1.2 + dice() * 2) {
        const t = d / len, bx = x1 + (x2 - x1) * t, bz = z1 + (z2 - z1) * t, nx = -(z2 - z1) / len, nz = (x2 - x1) / len;
        for (const side of [1, -1]) {                       // the shoreline's dry side, whichever way round it was drawn
          const out = side * (0.6 + dice() * 1.6), x = bx + nx * out, z = bz + nz * out;
          if (!dry(x, z)) continue;
          if (dice() < 0.55) add(x, z, 0.8 + dice() * 0.7, CATTAIL);
          const back = side * (3 + dice() * 5), sx = bx + nx * back, sz = bz + nz * back;
          if (dice() < 0.22 && dry(sx, sz)) add(sx, sz, 0.7 + dice() * 0.7, dice() < 0.7 ? SWAMP : FERN);
        }
      }
    }
  }
})();


await stage(0.2, 'Dropping trees across the trails');
// ---- Trail work (Finn, 2026-12-19: "Trail work is phenomenal"): deadfall to saw out, mud holes to armour with
// stone, and spots to dig a jump. Placed last, with their own dice, so nothing before them moves. What has been
// done is kept in the save (trailwork.js) and put back with clearDeadfall, armourMud and digJump. None of it
// goes on a groomed trail, or on the timed stretch of a sprint (its par is worked out on load from the trail as it was).
const ROOMY = SNUG <= 0.5 ? 0.5 : 1;            // on the smallest map trail work may be this much nearer the town, the shops and the rest
const workable = p => p.surface === 'dirt' && !p.groomed && p.pts.length >= 8;
const sprinted = new Set();                    // 10 m squares a sprint runs through, and the ones round them
for (const s of SEGMENTS) for (let i = 0; i < s.pts.length; i += 2) {
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) sprinted.add((Math.floor(s.pts[i] / 10) + a) * 4096 + Math.floor(s.pts[i + 1] / 10) + b);
}
const onSprint = (x, z) => sprinted.has(Math.floor(x / 10) * 4096 + Math.floor(z / 10));
// Mud holes worth armouring: on a workable trail, off the sprints, and still mostly mud.
export const MUD = MUD_HOLES.filter(m => {
  const p = nearestPath(m.x, m.z, workable)[1];
  return p && !onSprint(m.x, m.z) && Math.hypot(m.x - SPAWN.x, m.z - SPAWN.z) > 40 && m.cells.filter(([c]) => grid[c] === NAMES.indexOf('mud')).length > m.cells.length / 2;
});
export const DIGS = [];      // { x, z, angle, len, h, wide, trail }: a good run for a table, 12 m long, angle the way it is ridden (downhill)
// The point `dist` metres along path p from its corner i (back along it if negative), and the heading there.
function along(p, i, dist) {
  const q = p.pts, step = dist < 0 ? -2 : 2;
  let left = Math.abs(dist), k = i;
  while (k + step >= 0 && k + step <= q.length - 2) {
    const len = Math.hypot(q[k + step] - q[k], q[k + step + 1] - q[k + 1]);
    if (len >= left) { const t = left / (len || 1); return [q[k] + (q[k + step] - q[k]) * t, q[k + 1] + (q[k + step + 1] - q[k + 1]) * t]; }
    left -= len; k += step;
  }
  return null;
}
// A bike ridden straight along `heading` from `back` metres before (x, z), set going at `speed` and pedalled up to `upTo`
// m/s, for 4 s: whether it got past (x, z) the way it was heading, and its longest time in the air.
function rideAt(x, z, heading, back, speed, upTo = speed) {
  const fx = Math.sin(heading), fz = Math.cos(heading), world = { SURFACES, HALF, height, surfaceAt, blocked, bikeBlocked, rockUnder };
  const b = createBike(x - fx * back, z - fz * back, heading, world);
  b.strength = LAID_WITH;                    // never the rider as he is now: what this says decides where things go
  b.vx = fx * speed; b.vz = fz * speed;
  let air = 0, longest = 0;
  for (let t = 0; t < 4; t += 1 / 60) {
    stepBike(b, { pedal: Math.hypot(b.vx, b.vz) < upTo ? 1 : 0, brake: 0, steer: 0 }, 1 / 60, world);
    air = b.grounded ? 0 : air + 1 / 60; longest = Math.max(longest, air);
  }
  return { crossed: (b.x - x) * fx + (b.z - z) * fz > 0.5, air: longest };
}
(() => {
  let seed6 = 6700 + Object.keys(MAPS).indexOf(MAP_ID) * 37;
  const dice = () => {
    let t = seed6 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(workable);
  const quiet = (x, z, r) => Math.hypot(x - SPAWN.x, z - SPAWN.z) > 80 * ROOMY && WORKSHOPS.every(w => Math.hypot(x - w.x, z - w.z) > 40 * ROOMY)
    && BUILDINGS.every(b => Math.hypot(x - b.x, z - b.z) > 30 * ROOMY) && JUMPS.every(j => Math.hypot(x - j[0], z - j[1]) > j[3] / 2 + 20 * ROOMY)
    && ROLLERS.every(([rx, rz]) => Math.hypot(x - rx, z - rz) > 20 * ROOMY) && STASHES.every(s => Math.hypot(x - s.x, z - s.z) > 10)
    && CAPS.every(([cx, cz]) => Math.hypot(x - cx, z - cz) > r) && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30 && !onSprint(x, z)
    && SKINNIES.every(k => Math.hypot(x - k.a[0], z - k.a[1]) > k.len + 25)   // clear of the skinnies and their run-ins
    && BERMS.every(b => !b.wide || Math.hypot(x - b.p.at(-2), z - b.p.at(-1)) > 40);   // and of where a run of linked banks lets you out, at speed
  // A corner of a trail with `reach` metres of it straight on either side: { p, i, x, z, heading }, or null.
  const straight = (p, i, reach) => {
    const a = along(p, i, -reach), b = along(p, i, reach);
    if (!a || !b) return null;
    for (let d = -reach + 2; d < reach; d += 2) {
      const [x, z] = along(p, i, d), t = (d + reach) / (2 * reach);
      if (Math.hypot(x - (a[0] + (b[0] - a[0]) * t), z - (a[1] + (b[1] - a[1]) * t)) > 0.6) return null;
    }
    return { x: p.pts[i], z: p.pts[i + 1], heading: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  };
  // Deadfall: a tree down across the trail, 7.5 m of trunk at about the height of a hop, its roots one side, its crown the other.
  for (let k = 0; k < many(8); k++) {
    for (let tries = 0; tries < 400; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * (2 + Math.floor(dice() * (p.pts.length / 2 - 4))), s = straight(p, i, 8);
      if (!s || surfaceAt(s.x, s.z) !== 'dirt' || !quiet(s.x, s.z, 12) || blocked(s.x, s.z)
        || DEADFALL.some(d => Math.hypot(d.x - s.x, d.z - s.z) < 250 * SNUG) || LOGS.some(([lx, lz]) => Math.hypot(lx - s.x, lz - s.z) < 25)
        || ROCKS.some(([rx, rz]) => Math.hypot(rx - s.x, rz - s.z) < 8)) continue;
      // The trunk runs from lo to hi metres along `angle` from the trail's middle; the stretch from cut[0] to cut[1] is over the trail.
      const angle = s.heading + Math.PI / 2 + (dice() - 0.5) * 0.3, shift = (dice() - 0.5) * 2, len = 7.5, posts = [];
      const lo = shift - len / 2, hi = shift + len / 2, w = (p.half + 0.9) / Math.abs(Math.cos(angle - s.heading - Math.PI / 2));
      // The root plate stands on end at the thick end, the bare crown spreads at the thin end: neither can be stepped over.
      const tip = u => [s.x + Math.sin(angle) * u, s.z + Math.cos(angle) * u];
      posts.push([...tip(lo - 0.1), 0.6, Infinity]);
      for (const [u, v] of [[hi - 0.6, 0.6], [hi - 0.6, -0.6], [hi + 0.3, 1], [hi + 0.3, -1], [hi + 1.1, 0.5], [hi + 1.1, -0.5]]) {
        const [x, z] = tip(u);
        posts.push([x + Math.cos(angle) * v, z - Math.sin(angle) * v, 0.45, 1.5]);
      }
      if ([...posts, tip(lo), tip(0), tip(hi)].some(([x, z]) => surfaceAt(x, z) === 'water' || !inside(x, z))) continue;
      // Not down on top of a piece of litter, which the trunk, root plate or crown would bury.
      if (LITTER.some(l => { const u = (l.x - s.x) * Math.sin(angle) + (l.z - s.z) * Math.cos(angle), v = (l.x - s.x) * Math.cos(angle) - (l.z - s.z) * Math.sin(angle);
        return u > lo - 0.8 && u < hi + 1.6 && Math.abs(v) < (u > hi - 0.8 ? 1.5 : 0.9); })) continue;
      // Not on a climb too steep to ride on up once it's sawn out (the bike comes at it along `heading`).
      if (height(s.x + Math.sin(s.heading) * 8, s.z + Math.cos(s.heading) * 8) - height(s.x - Math.sin(s.heading) * 8, s.z - Math.cos(s.heading) * 8) > 16 * 0.25) continue;
      const d = { x: s.x, z: s.z, angle, lo, hi, cut: [Math.max(lo + 0.5, -w), Math.min(hi - 0.5, w)], along: s.heading, posts, trail: p.name || '' };
      DEADFALL.push(d);
      if (rideAt(s.x, s.z, s.heading, 8, 7).crossed) { DEADFALL.pop(); continue; }   // only where a bike can't go flying over it, or round it
      break;
    }
  }
  // Places to dig a jump: a straight 30 m of trail, level or a little downhill, with room either side and nothing in the way.
  const LEN = 12, H = 1, WIDE = 0.8;
  for (let k = 0; k < many(5); k++) {
    for (let tries = 0; tries < 1500; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * (2 + Math.floor(dice() * (p.pts.length / 2 - 4))), s = straight(p, i, 15);
      if (!s || !quiet(s.x, s.z, 16) || DIGS.some(d => Math.hypot(d.x - s.x, d.z - s.z) < 150 * SNUG) || DEADFALL.some(d => Math.hypot(d.x - s.x, d.z - s.z) < 40)
        || MUD.some(m => Math.hypot(m.x - s.x, m.z - s.z) < m.r + 15)
        || LIFTS.some(l => [l.from, l.to, l.mid].some(e => e && Math.hypot(e[0] - s.x, e[1] - s.z) < 16))) continue;   // a station's deck would lie over it
      let fx = Math.sin(s.heading), fz = Math.cos(s.heading), heading = s.heading;
      const grade = (height(s.x + fx * 10, s.z + fz * 10) - height(s.x - fx * 10, s.z - fz * 10)) / 20;
      if (grade > 0) { fx = -fx; fz = -fz; heading += Math.PI; }   // ridden downhill
      if (Math.abs(grade) > 0.1) continue;
      let ok = true;
      for (let u = -LEN / 2 - 8; u <= LEN / 2 + 6 && ok; u += 1) for (let v = -2.4; v <= 2.4 && ok; v += 0.6) {
        const x = s.x + fx * u + fz * v, z = s.z + fz * u - fx * v;
        ok = !blocked(x, z) && !['water', 'road', 'mud'].includes(surfaceAt(x, z));
      }
      if (!ok) continue;
      DUG.push([s.x, s.z, heading, LEN, H, 'table', WIDE]);   // tried out: it must throw a bike ridden at it into the air
      const { air } = rideAt(s.x, s.z, heading, LEN / 2 + 14, 7, 8.3);
      DUG.pop();
      if (air < 0.3) continue;
      DIGS.push({ x: s.x, z: s.z, angle: heading, len: LEN, h: H, wide: WIDE, trail: p.name || '' });
      break;
    }
  }
})();
// Trail work done: the deadfall sawn out of the trail (its ends stay, rolled aside), a mud hole armoured (the tread
// laid with flat stone, ridden like rock; the edges drained to plain ground), a jump dug (a table, in height()).
export function clearDeadfall(i) { if (DEADFALL[i]) DEADFALL[i].cleared = true; }
export function armourMud(i) {
  const m = MUD[i];
  if (!m || m.armoured) return;
  m.armoured = true;
  for (const [c, was] of m.cells) if (grid[c] === NAMES.indexOf('mud')) grid[c] = was ? ROCK : 0;
}
export function digJump(i) {
  const d = DIGS[i];
  if (!d || d.dug) return;
  d.dug = true;
  DUG.push([d.x, d.z, d.angle, d.len, d.h, 'table', d.wide]);
}

// ---- Winter parts (seasons.js, 2026-12-19): a fat bike and studded tyres, hidden on every map: the Pugsley frame,
// a pair of fat rims, a fat tyre and two studded tyres, off the trails. The parts screen and the shops know them
// all year; they matter once the snow lies. Appended after every other stash, with their own dice, so nothing
// before them moves; the other stashes' pickers skip parts marked winter. ----
(() => {
  let seed7 = 6600 + Object.keys(MAPS).indexOf(MAP_ID) * 89;
  const dice = () => {
    let t = seed7 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID), winter = slot => PARTS[slot].filter(p => p.winter && !p.late);
  const fatTyres = winter('tyres').filter(p => p.fit['26']?.[1] > 65), studded = winter('tyres').filter(p => p.studs && !(p.fit['26']?.[1] > 65));
  const hidden = [['frame', 'surly-pugsley'], ['rims', winter('rims')[mapNo % 2].id], ['tyres', fatTyres[mapNo % fatTyres.length].id],
    ['tyres', studded[mapNo % studded.length].id], ['tyres', studded[(mapNo + 2) % studded.length].id]];
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  for (const [slot, id] of hidden.slice(0, many(hidden.length))) {
    for (let tries = 0; tries < 300; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 6 + dice() * 8;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 120 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 90 * SNUG)) continue;
      STASHES.push({ x, z, slot, id, condition: Math.round((0.55 + dice() * 0.4) * 100) / 100, spot: 'in the woods' });
      break;
    }
  }
})();
// ---- Puddles (Finn, 2026-12-19: "There should be puddles when it rains and like they slow you down and splash") ----
// In the low spots of the trails, where water would sit: a point of dirt, gravel, mud or grass path that is lower
// than the trail 4 m either way, on ground nearly level across, plus the odd rut on a flat stretch. Each is an
// ellipse along the trail, up to the trail's width across. How full they are is the weather's (weather.js
// W.puddles); here is only where they are and how deep they get when full. Appended last with dice of their own,
// so nothing else moves. [{ x, z, heading, a (half-length along), b (half-width across), deep (m when full) }]
export const PUDDLES = [];
(() => {
  let seed7 = 8800 + Object.keys(MAPS).indexOf(MAP_ID) * 61;
  const dice = () => { let t = seed7 += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const wet = s => s === 'dirt' || s === 'gravel' || s === 'mud' || s === 'grass';
  const away = (x, z) => !JUMPS.some(j => Math.abs(x - j[0]) < j[3] / 2 + 6 && Math.abs(z - j[1]) < j[3] / 2 + 6 && Math.hypot(x - j[0], z - j[1]) < j[3] / 2 + 6) && !ROLLERS.some(r => Math.abs(x - r[0]) < 8 && Math.abs(z - r[1]) < 8 && Math.hypot(x - r[0], z - r[1]) < 8)
    && !BRIDGES.some(b => Math.hypot(x - (b.a[0] + b.b[0]) / 2, z - (b.a[1] + b.b[1]) / 2) < b.len / 2 + 6)
    && !SKINNIES.some(s => Math.hypot(x - (s.a[0] + s.b[0]) / 2, z - (s.a[1] + s.b[1]) / 2) < Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / 2 + 6)
    && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 30;
  for (const p of PATHS) if (wet(p.surface) && !p.groomed) {
    const q = p.pts;
    let gap = 0;
    for (let i = 0; i < q.length - 2; i += 2) {
      const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
      for (let d = 0; d < len; d += 3) {
        gap -= 3;
        if (gap > 0) continue;
        const x = q[i] + ux * d, z = q[i + 1] + uz * d;
        if (!inside(x, z) || !wet(surfaceAt(x, z)) || !away(x, z)) continue;
        const h = height(x, z), back = height(x - ux * 4, z - uz * 4), on = height(x + ux * 4, z + uz * 4);
        const across = Math.abs(height(x + uz * 1.5, z - ux * 1.5) - height(x - uz * 1.5, z + ux * 1.5)) / 3;
        const dip = Math.min(back, on) - h, flat = Math.abs(on - back) / 8 < 0.02;
        if (across > 0.06 || !(dip > 0.03 || (flat && dice() < 0.04))) continue;
        const a = 0.9 + dice() * 1.4, b = Math.min(p.half + 0.3, 0.6 + dice() * 0.9);
        PUDDLES.push({ x: x + uz * (dice() - 0.5) * p.half * 0.5, z: z - ux * (dice() - 0.5) * p.half * 0.5, heading: Math.atan2(ux, uz), a, b,
          deep: Math.min(0.12, 0.04 + Math.max(0, dip) * 0.4 + dice() * 0.04) });
        if (surfaceAt(PUDDLES.at(-1).x, PUDDLES.at(-1).z) === 'sand') PUDDLES.pop();   // rain sinks into a beach
        gap = 12 + dice() * 25;
      }
    }
  }
})();
const puddleBuckets = new Map();
for (const pd of PUDDLES) { const k = bucket(pd.x, pd.z); if (!puddleBuckets.has(k)) puddleBuckets.set(k, []); puddleBuckets.get(k).push(pd); }
// One more, put down after the land is made and taken up again: for a story's scene (src/water/pools.js). Not in PUDDLES, so nothing that counts them moves.
export function lendPuddle(pd) {
  const k = bucket(pd.x, pd.z), l = puddleBuckets.get(k) ?? []; puddleBuckets.set(k, l); l.push(pd);
  return () => { const i = l.indexOf(pd); if (i >= 0) l.splice(i, 1); };
}
// How deep a full puddle is at (x, z), as a share of its deepest (1 in the middle, easing to 0 at its edge).
export function puddleAt(x, z) {
  if (onRoadDeck(x, z) || aloft(x, z)) return 0;
  let most = 0;
  for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 1; bz++) {
    for (const pd of puddleBuckets.get(bucket(x + bx * BUCKET, z + bz * BUCKET)) || []) {
      const dx = x - pd.x, dz = z - pd.z, s = Math.sin(pd.heading), c = Math.cos(pd.heading);
      const r = Math.hypot((dx * s + dz * c) / pd.a, (dx * c - dz * s) / pd.b);
      if (r < 1) most = Math.max(most, (1 - r * r) * pd.deep / 0.12);
    }
  }
  return most;
}

// The water in the slickrock pools (POOLS above, homePools.js fills them): how deep you are in one at (x, z), 0 to 1, 20 cm being all of it.
let poolFill = 0;
export const fillPools = f => { poolFill = f; };
export function poolAt(x, z) {
  if (poolFill > 0.03) for (const p of POOLS) {
    const dx = x - p.x, dz = z - p.z; if (dx > p.a || dx < -p.a || dz > p.a || dz < -p.a) continue;
    const q = Math.hypot((dx * p.s + dz * p.c) / p.a, (dx * p.c - dz * p.s) / p.b); if (q < 1) return Math.max(0, Math.min(1, (p.deep * ease(1 - q) - p.deep * (1 - 0.93 * poolFill)) / 0.2));
  }
  return 0;
}

// ---- Fishing rods (2026-12-19): an old Fenwick fly rod and a tenkara rod left on the bank somewhere on each map, beside a
// pond, lake or stream and off the trails. Appended after every other stash, with their own dice. ----
(() => {
  let seed7 = 8500 + Object.keys(MAPS).indexOf(MAP_ID) * 41;
  const dice = () => {
    let t = seed7 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const bank = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some(a => surfaceAt(x + 6 * Math.cos(a * 0.785), z + 6 * Math.sin(a * 0.785)) === 'water');
  for (const id of ['fenglass', 'tenkara']) {
    for (let tries = 0; tries < 4000; tries++) {
      const w = WATERS[Math.floor(dice() * WATERS.length)], k = 2 * Math.floor(dice() * w.p.length / 2), a = dice() * 6.283, off = 3 + dice() * 5;
      const x = w.p[k] + Math.cos(a) * off, z = w.p[k + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || !bank(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 150 * SNUG || nearestPath(x, z)[0] > STASH_SEEN - 10
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 60 * SNUG)) continue;
      STASHES.push({ x, z, gear: 'rod', id, spot: 'by the water' });
      break;
    }
  }
})();

await stage(0.215, 'Lighting the framebuilder\'s torch');
// ---- The framebuilder (Finn, 2026-12-19: "a metalworking shop that specifically does the frame bending ... adding disc
// brake mount posts to old 90s mountain bikes"): a steel-clad shed at the edge of town, its door to the street. It cold-sets
// steel rear ends, brazes disc tabs on, and moves brake posts up for 650b wheels (workshop.js). It is placed last, after
// everything else on the map, so nothing else moved for it: the nearest spot 26-70 m from the town where the shed stands
// 4.5 m clear of every path, clear of trees, rocks, logs, water, other buildings, the spawn, stashes, plates, litter and
// sprint gates, with a path for its door within 14 m and ground that falls under 0.6 m across it. It gets no levelled plot
// (that would reshape the street), so it sits on the ground as it is. Saves count workshops by position: it goes last. ----
(() => {
  const W = 8, D = 6, [cx, cz] = PLACES.framesNear ?? [(BUILDINGS[0].x + BUILDINGS[3].x) / 2, (BUILDINGS[0].z + BUILDINGS[3].z) / 2];   // a map can say where to look
  const edge = (x, z) => {                              // metres from (x, z) to the nearest path's edge, and that path's nearest point
    let best = [Infinity, 0, 0];
    for (const p of PATHS) {
      if (boxGap(p, x, z) - p.half >= best[0]) continue;
      const q = p.pts;
      for (let i = 0; i < q.length - 2; i += 2) {
        const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        const px = q[i] + dx * t, pz = q[i + 1] + dz * t, d = Math.hypot(x - px, z - pz) - p.half;
        if (d < best[0]) best = [d, px, pz];
      }
    }
    return best;
  };
  const near = (list, x, z, r) => list.some(o => Math.abs((o.x ?? o[0]) - x) < W / 2 + r && Math.abs((o.z ?? o[1]) - z) < D / 2 + r);
  let spot = null;
  for (let r = 26; r <= 70 && !spot; r += 2) for (let a = 0; a < 36 && !spot; a++) {
    const x = Math.round(cx + r * Math.cos(a * Math.PI / 18)), z = Math.round(cz + r * Math.sin(a * Math.PI / 18));
    const ring = [];
    for (let i = -1; i <= 1; i += 0.25) for (const j of [-1, 1]) ring.push([x + i * (W / 2), z + j * (D / 2)], [x + j * (W / 2), z + i * (D / 2)]);
    if (ring.some(([px, pz]) => !dry(px, pz) || edge(px, pz)[0] < 4.5)) continue;
    const ys = ring.map(([px, pz]) => height(px, pz));
    if (Math.max(...ys) - Math.min(...ys) > 0.6) continue;
    if (BUILDINGS.some(b => Math.abs(b.x - x) < (b.w + W) / 2 + 5 && Math.abs(b.z - z) < (b.d + D) / 2 + 5)) continue;
    if (near(TREES, x, z, 3) || near(ROCKS, x, z, 3) || near(LOGS, x, z, 5) || near(STASHES, x, z, 6) || near(PLATES, x, z, 6) || near(LITTER, x, z, 6) || near(CAPS, x, z, 6)) continue;
    if (Math.hypot(SPAWN.x - x, SPAWN.z - z) < 14 || SEGMENTS.some(s => Math.hypot(s.pts[0] - x, s.pts[1] - z) < 20)) continue;
    const [d, px, pz] = edge(x, z);
    if (d > 14) continue;
    spot = { x, z, px, pz };
  }
  if (spot) {
    const { x, z, px, pz } = spot, face = Math.abs(px - x) > Math.abs(pz - z) ? [Math.sign(px - x), 0] : [0, Math.sign(pz - z)];
    BUILDINGS.push({ x, z, w: W, d: D, h: 3.4, color: 0x8d9399, roof: 'gable', ...(PLACES.framesOwn && { own: PLACES.framesOwn, face, sign: PLACES.framebuilder, ...(face[0] && { w: D, d: W }) }) });
    const door = [x + face[0] * W / 2, z + face[1] * D / 2], w = { name: PLACES.framebuilder ?? FRAMEBUILDERS[MAP_ID] ?? 'Iron Horse Frameworks', x: door[0] + face[0] * 2, z: door[1] + face[1] * 2,
      hidden: false, kind: 'frames', sells: ['frame'], coffee: false, maps: false, ...yard(door, face) };
    WORKSHOPS.push(w);
    for (const s of [[...w.keeper, 0.3, Infinity], [...w.stand, 0.55, Infinity]]) for (const map of [buckets, rideBuckets]) {
      const k = bucket(s[0], s[1]);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(s);
    }
  }
})();

// ---- Kickstands (2026-12-19): three lost in the woods on each map, just off the trails. Appended after every other
// stash, with their own dice, so nothing before them moves. ----
(() => {
  let seed7 = 8200 + Object.keys(MAPS).indexOf(MAP_ID) * 61;
  const dice = () => {
    let t = seed7 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4), stands = PARTS.kickstand.filter(p => p.id !== 'none' && !p.late);
  for (let k = 0; k < many(3); k++) {
    for (let tries = 0; tries < 400; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 5 + dice() * 6;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 150 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 90 * SNUG)) continue;
      STASHES.push({ x, z, slot: 'kickstand', id: stands[(k + Object.keys(MAPS).indexOf(MAP_ID)) % stands.length].id, condition: Math.round((0.5 + dice() * 0.4) * 100) / 100, spot: 'in the woods' });
      break;
    }
  }
})();

// ---- Iced out (Finn, 2026-12-19: "hide some options on the map in like rare locations, make them rare challenge items where
// the bike is just like straight diamonds and gold ... Bussdown grill and rollie hidden as well. socks blinding with
// diamonds"): on every map the four pieces, each in the rarest place of its kind: the Rolex on the highest summit, the grill
// as deep in the woods as the map goes, the socks on the farthest bank of water from town, the iced-out frame past the end of
// the trail that ends farthest from town. Found by searching the land, no dice; appended after every other stash, so nothing
// before them moves. Stash maps don't show them (workshop.js) and the minimap only within ICED_SEEN. ----
export const ICED = [['frame', 'iced-out-bust-down'], ['cloth', 'rolex'], ['cloth', 'grill'], ['cloth', 'diamond-socks']];
export const ICED_SEEN = 50;
await (async () => {
  const spaced = (x, z, gap = 25) => STASHES.every(t => Math.hypot(t.x - x, t.z - z) > (t.bling ? 120 * SNUG : gap));
  const open = (x, z, gap) => dry(x, z) && !blocked(x, z) && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30 && spaced(x, z, gap);
  const home = (x, z) => Math.hypot(x - SPAWN.x, z - SPAWN.z);
  const put = (what, x, z, spot) => {
    const [kind, id] = what;
    STASHES.push(kind === 'cloth' ? { x, z, cloth: id, bling: true, spot } : { x, z, slot: kind, id, condition: 1, bling: true, spot });
  };
  const ring = (cx, cz, from, to, gap) => {       // the first open spot on rings round a point
    for (let r = from; r <= to; r += 2) for (let a = 0; a < 16; a++) {
      const x = cx + r * Math.cos(a * 0.3927 + r), z = cz + r * Math.sin(a * 0.3927 + r);
      if (open(x, z, gap)) return [x, z];
    }
    return null;
  };
  const grid = (step, score) => {                 // every open spot on a grid with a score above zero, best first
    const out = [];
    for (let z = -HALF + 40; z < HALF - 40; z += step) for (let x = -HALF + 40; x < HALF - 40; x += step) {
      const v = score(x, z);
      if (v > 0) out.push([v, x, z]);
    }
    return out.sort((a, b) => b[0] - a[0]);
  };
  const first = (list, gap) => { for (const [, x, z] of list) if (open(x, z, gap)) return [x, z]; return null; };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);

  // The frame: past the end of the dead-end trail farthest from town, round a bend of the woods.
  const ends = [];
  for (const p of trails) for (const end of [0, p.pts.length - 2]) {
    const x = p.pts[end], z = p.pts[end + 1], back = end ? end - 2 : 2, dx = x - p.pts[back], dz = z - p.pts[back + 1], len = Math.hypot(dx, dz) || 1;
    if (PATHS.every(q => q === p || boxGap(q, x, z) > 15 || q.pts.every((v, i) => i % 2 || Math.hypot(v - x, q.pts[i + 1] - z) > 15))) ends.push([home(x, z), x + dx / len * 14, z + dz / len * 14]);
  }
  ends.sort((a, b) => b[0] - a[0]);
  let at = null;
  for (const [, x, z] of ends) if ((at = ring(x, z, 0, 12, 20))) break;
  // A map with no dead ends: the trail corner farthest from town, 15 m into the trees.
  at ??= first(trails.flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [home(x, p.pts[2 * i + 1]), x + 15, p.pts[2 * i + 1]])).sort((a, b) => b[0] - a[0]), 20);
  if (at) put(ICED[0], ...at, 'past the farthest trail end');

  // The Rolex: on the highest summit, a few metres off the top (another stash sits on it).
  const top = SUMMITS[0];
  if (top && (at = ring(top.x, top.z, 4, 20, 3))) put(ICED[1], ...at, 'on the highest summit');

  await stage(0.225, 'Hiding the bling');
  // The grill: in the deepest woods, as far from any path as the map goes (but no more than 110 m; it has to be found).
  // nearestPath over every path point at every grid spot took half the load (2.5-8 s), so the path points go in 20 m
  // cells and only the cells near enough are looked at: the same distance to the same point, so the same spot.
  const BOX = 20, cells = new Map(), cellOf = (i, j) => cells.get(i * 4096 + j);
  for (const p of PATHS) for (let i = 0; i < p.pts.length; i += 2) {
    const k = Math.floor(p.pts[i] / BOX) * 4096 + Math.floor(p.pts[i + 1] / BOX);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(p.pts[i], p.pts[i + 1]);
  }
  const pathGap = (x, z) => {   // nearestPath(x, z)[0] where that is 120 m or less; else more than 120
    const ci = Math.floor(x / BOX), cj = Math.floor(z / BOX);
    let best = Infinity;
    for (let r = 0; r <= 6; r++) {
      for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;   // the ring r cells out
        const pts = cellOf(i, j);
        if (pts) for (let k = 0; k < pts.length; k += 2) { const d = Math.hypot(pts[k] - x, pts[k + 1] - z); if (d < best) best = d; }
      }
      if (best <= r * BOX) return best;   // every point in a farther ring is at least r cells away
    }
    return best;
  };
  at = first(grid(10, (x, z) => { const d = woodsAt(x, z) ? pathGap(x, z) : 0; return d <= 110 ? d + home(x, z) / 1e4 : 0; }), 30);
  if (at) put(ICED[2], ...at, 'in the deepest woods');

  // The socks: on the bank of water farthest from town.
  const bank = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some(a => surfaceAt(x + 5 * Math.cos(a * 0.785), z + 5 * Math.sin(a * 0.785)) === 'water');
  at = first(grid(6, (x, z) => dry(x, z) && bank(x, z) ? home(x, z) : 0), 30);
  if (at) put(ICED[3], ...at, 'on the farthest bank');
})();

// ---- Tubeless supplies (Finn, 2026-12-19: "add tubeless. make it so you gotta get sealant or find it. same with stems. be
// able to have a spare tube as well"): on every map four bottles of sealant, three pairs of tubeless valves and three spare
// tubes, dropped by riders a few metres off the trails ({ supply, n }: into the tool roll, breakdowns.js). Own dice, and
// appended after every other stash (the iced-out pieces too), so no stash number before them moves. ----
export const SUPPLIES = { sealant: 'Bottle of tubeless sealant', valves: 'Pair of tubeless valves', tubes: 'Spare tube' };
(() => {
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed8 = 9100 + mapNo * 67;
  const dice = () => {
    let t = seed8 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  for (const [supply, count, n] of [['sealant', 4, 1], ['valves', 3, 1], ['tubes', 3, 1]]) for (let k = 0; k < many(count); k++) {
    for (let tries = 0; tries < 400; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 4 + dice() * 5;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 120 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < (t.supply ? 150 : 60) * SNUG)) continue;
      STASHES.push({ x, z, supply, n, spot: 'by the trail' });
      break;
    }
  }
})();
// A frame nobody hands out any more (resting.js) makes way for another, in the same place; `was` is what the dice put there, which venues.js goes by.
for (const s of STASHES) if (s.slot === 'frame') {
  const here = new Set([...STASHES.filter(q => q.slot === 'frame').map(q => baseOf('frame', q.id)), STOCK.frame]), was = baseOf('frame', s.id);
  const id = instead(was, PARTS.frame, f => !f.late && !f.base && !f.custom && !f.bling && !f.winter && !here.has(f.id) && !GRAILS.includes(f.id));
  if (id !== was) Object.assign(s, { was: s.id, id });
}
// Nothing to pick up lies where a map's story happens.
for (const [x, z, r] of QUIET) for (const [list, at] of [[STASHES, o => [o.x, o.z]], [CAPS, o => o]]) for (let i = list.length; i--;) if (Math.hypot(at(list[i])[0] - x, at(list[i])[1] - z) < r) list.splice(i, 1);

// ---- Fresh drops (Finn, 2026-12-20: "what happens when you pick up something in the woods? Does it go away? There should
// be some kind of like randomized rotation for where stuff drops"). The stashes above are found once and stay gone; besides
// them, a few parts at a time lie at spots drawn from this pool, and move on as you ride (drops.js says which, where and
// what). The pool is placed last, with its own dice, and is not a stash: nothing placed before it moves, and venues, camps
// and the rest never see it. A spot is 5 to 14 m off a trail, on dry open ground, clear of every stash. ----
export const DROP_SPOTS = [];   // { x, z, spot }
(() => {
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed9 = 7700 + mapNo * 131;
  const dice = () => {
    let t = seed9 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4);
  const wet = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some(a => surfaceAt(x + 6 * Math.cos(a * 0.785), z + 6 * Math.sin(a * 0.785)) === 'water');
  for (let k = 0; k < many(96); k++) {
    for (let tries = 0; tries < 300; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 5 + dice() * 9;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 80 * SNUG
        || STASHES.some(t => Math.hypot(t.x - x, t.z - z) < 20) || DROP_SPOTS.some(t => Math.hypot(t.x - x, t.z - z) < 45 * SNUG)) continue;
      DROP_SPOTS.push({ x, z, spot: wet(x, z) ? 'by the water' : woodsAt(x, z) ? 'in the woods' : 'by the trail' });
      break;
    }
  }
})();

// ---- The corner store (Finn, 2026-12-20: "a convenience store ... sells like beer and cigs and snacks and coffee"): a little
// brick shop at the edge of town on every map, its door to a path. Its counter (snacks.js STORE) is opened with Enter at the door
// (activities.js). Placed last of all, as the framebuilder was, so nothing before it moved: the nearest spot 14-80 m from the
// town where it stands 3.5 m clear of every path, clear of trees, rocks, logs, water, buildings, stashes, plates, litter and
// caps, with a path within 12 m of its door and ground that falls under 0.5 m across it. ----
const STORES = { fells: 'Spot Pond Variety', paradise: 'Valley Mart', ridgegap: 'Gap General Store', bridges: 'Hartwell Country Store', fourwinds: 'Hollis Variety', driftless: 'Norskedal Mercantile', fellsisland: 'Harbour Variety', highland: 'Kilbrae Stores', redwood: 'Tanbark General' };
// A store or post office that a map has put just where it wants it, as one of our own: the building is in places.buildings already, `at` its number there.
const placed = (name, at) => { const box = BUILDINGS[at], [fx, fz] = box.face, door = [box.x + fx * box.w / 2, box.z + fz * box.d / 2]; return { name, x: door[0] + fx * 2.3, z: door[1] + fz * 2.3, door, face: box.face, box }; };
export let STORE = null;   // { name, x, z: where you stand to shop, door: [x, z], face: [x, z], box: the building }
(() => {
  const W = 7, D = 5.5, [cx, cz] = PLACES.storeNear ?? [(BUILDINGS[0].x + BUILDINGS[2].x) / 2, (BUILDINGS[0].z + BUILDINGS[2].z) / 2];   // a map can say where it goes: there, or the nearest spot to it
  const edge = (x, z) => {
    let best = [Infinity, 0, 0];
    for (const p of PATHS) {
      if (boxGap(p, x, z) - p.half >= best[0]) continue;
      const q = p.pts;
      for (let i = 0; i < q.length - 2; i += 2) {
        const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        const px = q[i] + dx * t, pz = q[i + 1] + dz * t, d = Math.hypot(x - px, z - pz) - p.half;
        if (d < best[0]) best = [d, px, pz];
      }
    }
    return best;
  };
  const near = (list, x, z, r) => list.some(o => Math.abs((o.x ?? o[0]) - x) < W / 2 + r && Math.abs((o.z ?? o[1]) - z) < D / 2 + r);
  let spot = null;
  if (!PLACES.storeAt) for (let r = PLACES.storeNear ? 0 : 14; r <= 80 && !spot; r += 2) for (let a = 0; a < 36 && !spot; a++) {
    const x = Math.round(cx + r * Math.cos(a * Math.PI / 18 + 0.09)), z = Math.round(cz + r * Math.sin(a * Math.PI / 18 + 0.09));
    const ring = [];
    for (let i = -1; i <= 1; i += 0.25) for (const j of [-1, 1]) ring.push([x + i * (W / 2), z + j * (D / 2)], [x + j * (W / 2), z + i * (D / 2)]);
    if (ring.some(([px, pz]) => !dry(px, pz) || edge(px, pz)[0] < 3.5)) continue;
    const ys = ring.map(([px, pz]) => height(px, pz));
    if (Math.max(...ys) - Math.min(...ys) > 0.5) continue;
    if (BUILDINGS.some(b => Math.abs(b.x - x) < (b.w + W) / 2 + 4 && Math.abs(b.z - z) < (b.d + D) / 2 + 4)) continue;
    if (near(TREES, x, z, 2.5) || near(ROCKS, x, z, 3) || near(LOGS, x, z, 5) || near(STASHES, x, z, 6) || near(PLATES, x, z, 6) || near(LITTER, x, z, 6) || near(CAPS, x, z, 4) || near(DROP_SPOTS, x, z, 4)) continue;
    if (Math.hypot(SPAWN.x - x, SPAWN.z - z) < 12 || SEGMENTS.some(s => Math.hypot(s.pts[0] - x, s.pts[1] - z) < 20)) continue;
    if (WORKSHOPS.some(w => Math.hypot(w.x - x, w.z - z) < 12)) continue;
    const [d, px, pz] = edge(x, z);
    if (d > 12) continue;
    spot = { x, z, px, pz };
  }
  if (PLACES.storeAt) STORE = placed(PLACES.store, PLACES.storeAt);
  else if (spot) {
    const { x, z, px, pz } = spot, face = Math.abs(px - x) > Math.abs(pz - z) ? [Math.sign(px - x), 0] : [0, Math.sign(pz - z)];
    const box = { x, z, w: W, d: D, h: 3.2, color: 0x9c4a3a };
    BUILDINGS.push(box);
    const door = [x + face[0] * W / 2, z + face[1] * D / 2];
    STORE = { name: PLACES.store ?? STORES[MAP_ID] ?? 'Corner Store', x: door[0] + face[0] * 1.8, z: door[1] + face[1] * 1.8, door, face, box };
  }
})();

// ---- Weed growing wild (Finn, 2026-12-20: "there could be weed added to the game. Find it growing"): a few plants in sunny
// spots off the trails, far from town. Ride or walk up to one to pick it (snacks.js GROW_G, once each restock). Own dice,
// placed after everything else, and nothing else looks at them. [x, z] ----
export const WEEDS = [];
(() => {
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed9 = 9900 + mapNo * 71;
  const dice = () => {
    let t = seed9 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(p => p.surface !== 'road' && p.pts.length >= 4), town = BUILDINGS[0];
  for (let k = 0; k < many(6); k++) {
    for (let tries = 0; tries < 600; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * Math.floor(dice() * p.pts.length / 2), a = dice() * 6.283, off = 12 + dice() * 20;
      const x = p.pts[i] + Math.cos(a) * off, z = p.pts[i + 1] + Math.sin(a) * off;
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - town.x, z - town.z) < 250 * SNUG
        || TREES.some(t => Math.abs(t[0] - x) < 3 && Math.abs(t[1] - z) < 3) || WEEDS.some(([wx, wz]) => Math.hypot(wx - x, wz - z) < 200 * SNUG)) continue;
      WEEDS.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
      break;
    }
  }
})();

// ---- A mysterious ruler (Finn, 2026-12-20: "Put a mysterious ruler in the game somewhere"): a boxwood folding rule stood upright
// at the very middle of every map, off the paths, on dry, open ground. No dice, placed last, and nothing else looks at it, so
// nothing moved. No map shows it. It is the same ruler on every map (activities.js; `state.ruler` lists the maps it was found on). ----
export let RULER = null;
for (let r = 0; r <= 400 && !RULER; r += 1.5) {
  for (let a = 0, n = Math.max(1, Math.round(r * 2)); a < n && !RULER; a++) {
    const x = r * Math.cos(a / n * 6.283), z = r * Math.sin(a / n * 6.283);
    if (!dry(x, z) || blocked(x, z) || BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 3 && Math.abs(b.z - z) < b.d / 2 + 3)
      || TREES.some(t => Math.abs(t[0] - x) < 1.5 && Math.abs(t[1] - z) < 1.5) || WEEDS.some(([wx, wz]) => Math.hypot(wx - x, wz - z) < 5)) continue;
    RULER = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 };
  }
}

// ---- Sights (a made-up map's places.sights; Finn, 2026-12-20: "a little more just like density of cool stuff going on"): named
// landmarks to come across, each found once from within `r` metres (state.sights; sightMesh.js draws them, activities.js finds them).
// Placed last of all and with no dice, so nothing else moved. One that stands over a trail (`on`: a gate ridden through) stays where
// the map put it; the others move to the nearest spot within 16 m (a lighthouse 40) that is inside the map, on plain dry, fairly level ground
// 1.5 m clear of every path, with no tree, rock or building in it. Looks only: nothing about a sight is solid. ----
export const SIGHTS = (PLACES.sights || []).map(s => {
  const out = { r: s.on ? 7 : 9, ...s };
  if (s.on) return out;
  const reach = s.k === 'lighthouse' ? 40 : 16;
  const room = s.k === 'lighthouse' ? 3.2 : s.k === 'fountain' || s.k === 'hoodoo' || s.k === 'wreck' || s.k === 'beachbar' || s.k === 'wagon' || s.k === 'windpump' || s.k === 'hayhut' || s.k === 'firetower' || s.k === 'stonetower' || s.k === 'gatehouse' || s.k === 'stumphouse' ? 2.4 : 1.2;
  const ok = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < HALF - 14 && [[0, 0], [room, 0], [-room, 0], [0, room], [0, -room]].every(([ox, oz]) => dry(x + ox, z + oz) && !blocked(x + ox, z + oz))
    && nearestPath(x, z)[0] - nearestPath(x, z)[1].half > (strict ? 5.5 : 1.5 + room * 0.4)   // clear of the trail's cut bank (benchTrails), when there is room
    && !BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + room + 1.5 && Math.abs(b.z - z) < b.d / 2 + room + 1.5)
    && level(x, z, strict)
    && !TREES.some(t => Math.abs(t[0] - x) < room + 0.8 && Math.abs(t[1] - z) < room + 0.8);
  // Not on a steep bank: the ground across it falls no more than a third of its width (a lighthouse wants a shelf).
  // First a spot that is nearly level (a fall of a fifth of its width), looking a little farther for it; failing that, the old rule.
  // (Finn, 2026-12-21: "some things are just not in, you know, flat places": benches and cairns stood on banks of one in two.)
  let strict = true;
  const level = (x, z, strict) => { const hs = [[0, 0], [room, 0], [-room, 0], [0, room], [0, -room]].map(([ox, oz]) => height(x + ox, z + oz)); return Math.max(...hs) - Math.min(...hs) < (strict ? 0.12 + room * 0.4 : 0.4 + room * 0.66); };
  for (strict of [true, false]) for (let r = 0; r <= reach + (strict ? 8 : 0); r += 1) for (let a = 0, n = Math.max(1, Math.round(r * 3)); a < n; a++) {
    const x = s.x + r * Math.cos(a / n * 6.283), z = s.z + r * Math.sin(a / n * 6.283);
    if (ok(x, z)) return { ...out, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 };
  }
  return out;
});

// ---- Mail home (Finn, 2026-12-20: "a post office in every town where you can like mail your stuff back to your house. They
// should just be throughout the map also"). A little post office at the edge of town, searched for as the corner store was
// (and after it, the ruler and everything else, so nothing placed before moved), and blue collection boxes by the trails
// out in the country. (Found parts were sent home from either until 2027-01-01; now they are places other jobs start and end.) ----
const POSTS = { fells: 'Sheepfold Post Office', paradise: 'Paradise Valley Post Office', ridgegap: 'Gap Post Office', bridges: 'Hartwell Post Office', fourwinds: 'Hollis Post Office', driftless: 'Norskedal Post Office', fellsisland: 'Fells Harbour Post Office', highland: 'Kilbrae Post Office', redwood: 'Tanbark Post Office' };
export let POST = null;   // { name, x, z: where you stand at the counter window, door, face, box }
(() => {
  const W = 6, D = 5, [cx, cz] = PLACES.postNear ?? [(BUILDINGS[1].x + BUILDINGS[3].x) / 2, (BUILDINGS[1].z + BUILDINGS[3].z) / 2];
  const edge = (x, z) => {
    let best = [Infinity, 0, 0];
    for (const p of PATHS) {
      if (boxGap(p, x, z) - p.half >= best[0]) continue;
      const q = p.pts;
      for (let i = 0; i < q.length - 2; i += 2) {
        const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        const px = q[i] + dx * t, pz = q[i + 1] + dz * t, d = Math.hypot(x - px, z - pz) - p.half;
        if (d < best[0]) best = [d, px, pz];
      }
    }
    return best;
  };
  const near = (list, x, z, r) => list.some(o => Math.abs((o.x ?? o[0]) - x) < W / 2 + r && Math.abs((o.z ?? o[1]) - z) < D / 2 + r);
  let spot = null;
  if (!PLACES.postAt) for (let r = PLACES.postNear ? 0 : 14; r <= 200 && !spot; r += 2) for (let a = 0; a < 36 && !spot; a++) {
    const x = Math.round(cx + r * Math.cos(a * Math.PI / 18 + 0.27)), z = Math.round(cz + r * Math.sin(a * Math.PI / 18 + 0.27));
    const ring = [];
    for (let i = -1; i <= 1; i += 0.25) for (const j of [-1, 1]) ring.push([x + i * (W / 2), z + j * (D / 2)], [x + j * (W / 2), z + i * (D / 2)]);
    if (ring.some(([px, pz]) => !dry(px, pz) || edge(px, pz)[0] < 2.5)) continue;
    let lo = Infinity, hi = -Infinity;                    // level ground under it and a metre round (as check.mjs looks)
    for (let px = x - W / 2 - 1; px <= x + W / 2 + 1; px += 0.5) for (let pz = z - D / 2 - 1; pz <= z + D / 2 + 1; pz += 0.5) { const h = height(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    if (hi - lo > 0.14) continue;
    if (BUILDINGS.some(b => Math.abs(b.x - x) < (b.w + W) / 2 + 4 && Math.abs(b.z - z) < (b.d + D) / 2 + 4)) continue;
    if (near(TREES, x, z, 2.5) || near(ROCKS, x, z, 3) || near(LOGS, x, z, 5) || near(STASHES, x, z, 6) || near(PLATES, x, z, 6) || near(LITTER, x, z, 6) || near(CAPS, x, z, 4)
      || near(DROP_SPOTS, x, z, 4) || near(WEEDS, x, z, 4) || (RULER && near([RULER], x, z, 4)) || near(SIGHTS, x, z, 5)) continue;
    if (Math.hypot(SPAWN.x - x, SPAWN.z - z) < 12 || SEGMENTS.some(s => Math.hypot(s.pts[0] - x, s.pts[1] - z) < 20)) continue;
    if (WORKSHOPS.some(w => Math.hypot(w.x - x, w.z - z) < 12) || (STORE && Math.hypot(STORE.x - x, STORE.z - z) < 14)) continue;
    const [d, px, pz] = edge(x, z);
    if (d > 30) continue;
    spot = { x, z, px, pz };
  }
  if (PLACES.postAt) POST = placed(PLACES.post, PLACES.postAt);
  else if (spot) {
    const { x, z, px, pz } = spot, face = Math.abs(px - x) > Math.abs(pz - z) ? [Math.sign(px - x), 0] : [0, Math.sign(pz - z)];
    const box = { x, z, w: W, d: D, h: 3, color: 0xd9d2c3 };
    BUILDINGS.push(box);
    const door = [x + face[0] * W / 2, z + face[1] * D / 2];
    POST = { name: PLACES.post ?? POSTS[MAP_ID] ?? 'Post Office', x: door[0] + face[0] * 1.8, z: door[1] + face[1] * 1.8, door, face, box };
  }
})();
// Collection boxes: ten a map, a step off a road or trail, at least 220 m apart and 150 m out of town. Looks only: the bike
// is not stopped by one (nothing else here looks at them, so nothing moved). { x, z, yaw: facing the path }
export const MAILBOXES = [];
(() => {
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed9 = 4400 + mapNo * 97;
  const dice = () => {
    let t = seed9 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const ways = PATHS.filter(p => p.pts.length >= 4 && p.half >= 0.8), town = BUILDINGS[0];
  for (let k = 0; k < many(10); k++) {
    for (let tries = 0; tries < 800; tries++) {
      const p = ways[Math.floor(dice() * ways.length)], i = 2 * Math.floor(dice() * (p.pts.length / 2 - 1));
      const [ax, az, bx, bz] = p.pts.slice(i, i + 4), len = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / len, nz = -(bx - ax) / len, side = dice() < 0.5 ? 1 : -1;
      const x = ax + nx * side * (p.half + 1.2), z = az + nz * side * (p.half + 1.2);
      if (!dry(x, z) || blocked(x, z) || Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || Math.hypot(x - town.x, z - town.z) < 150 * SNUG
        || BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 3 && Math.abs(b.z - z) < b.d / 2 + 3) || TREES.some(t => Math.abs(t[0] - x) < 1.2 && Math.abs(t[1] - z) < 1.2)
        || MAILBOXES.some(m => Math.hypot(m.x - x, m.z - z) < 220 * SNUG) || SIGHTS.some(g => Math.hypot(g.x - x, g.z - z) < 6)) continue;
      MAILBOXES.push({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, yaw: Math.atan2(-nx * side, -nz * side) });
      break;
    }
  }
})();

// ---- The bar (Finn, 2026-12-20: "a little bar in the town, just small little third spaces that the NPCs chill in sometimes ...
// at nighttime ... a little dance party ... everyone leaves their bikes around and there's like lights"): a low clapboard bar at
// the edge of town on every map with a yard out front: picnic tables by the wall, a fire pit, a patch of packed dirt to dance on
// and room round it for bikes to be dropped. Searched for last of all, as the post office was, so nothing before it moved: the
// nearest spot to the town's middle where the building and its 15 m yard are on dry, level ground clear of paths, trees, rocks
// and everything placed, with a path within 30 m of the door. The search runs at the very end of venues.js (findBar), clear of
// every place to play too, so no venue, cat or station moved. hangouts.js runs what happens there; main.js draws it. ----
const BARS = { fells: 'The Sheepfold Tap', paradise: 'The Lucky Spoke', ridgegap: 'The Gap Tavern', bridges: 'The Kingpost', fourwinds: 'The Four Winds Tap', driftless: 'The Uff Da Tap', fellsisland: 'The Puddingstone', highland: 'The Stag', redwood: 'The Sawdust Tap' };
export let BAR = null;   // { name, x, z: at the door, door, face, side, box, at(u, v): a point u along the wall and v out from it, yard: [x, z],
                         //   fire, floor, dj, tables: [[x, z, yaw]], poles: [[x, z]] }
// avoid: [[x, z, r]] the places to play (venues.js), kept r metres out of the building and its yard.
export function findBar(avoid = []) {
  const { own: barOwn, w: W = 8, d: D = 5.5, ...barLook } = PLACES.barOwn ?? {}, YARD = 14, HALFW = 7.5, town = BUILDINGS.slice(0, 4), [cx, cz] = PLACES.barNear ?? [town.reduce((s, b) => s + b.x, 0) / town.length, town.reduce((s, b) => s + b.z, 0) / town.length];
  const edge = (x, z, most = Infinity) => {             // most: nothing farther than this is looked for
    let best = [most, 0, 0];
    for (const p of PATHS) {
      if (boxGap(p, x, z) - p.half >= best[0]) continue;
      const q = p.pts;
      for (let i = 0; i < q.length - 2; i += 2) {
        const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        const px = q[i] + dx * t, pz = q[i + 1] + dz * t, d = Math.hypot(x - px, z - pz) - p.half;
        if (d < best[0]) best = [d, px, pz];
      }
    }
    return best;
  };
  const lists = [[TREES, 2.2], [ROCKS, 2.5], [LOGS, 3], [STASHES, 3], [PLATES, 3], [LITTER, 2], [CAPS, 2], [DROP_SPOTS, 2], [WEEDS, 3], [MAILBOXES, 3], [SIGHTS, 4]];
  // Everything in lists goes into 8 m squares once (each with its own reach r, at most 4 m), so a spot looks only at the
  // squares round it: the same box test on the same things, so the same answer as looking down every list (it took 5 s).
  const CELL8 = 8, near = new Map();
  for (const [l, r] of lists) for (const o of l) {
    const ox = o.x ?? o[0], oz = o.z ?? o[1], k = Math.floor(ox / CELL8) * 8192 + Math.floor(oz / CELL8);
    let c = near.get(k);
    if (!c) near.set(k, c = []);
    c.push(ox, oz, r);
  }
  const clear = (x, z) => {
    const ci = Math.floor(x / CELL8), cj = Math.floor(z / CELL8);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
      const c = near.get(i * 8192 + j);
      if (c) for (let k = 0; k < c.length; k += 3) if (Math.abs(c[k] - x) < c[k + 2] && Math.abs(c[k + 1] - z) < c[k + 2]) return false;
    }
    return !(RULER && Math.hypot(RULER.x - x, RULER.z - z) < 3);
  };
  const clearOf = (x, z) => avoid.every(([ax, az, r]) => Math.hypot(ax - x, az - z) > r);
  // The building on ground level to 14 cm a metre round it (as check.mjs looks at every building), the yard dry, clear and
  // within 2 m of level, so the tables and the dancing stand on it.
  const fits = (x, z, face, give = 0.14) => {
    const side = [face[1], -face[0]], at = (u, v) => [x + side[0] * u + face[0] * (D / 2 + v), z + side[1] * u + face[1] * (D / 2 + v)];
    let lo = Infinity, hi = -Infinity;
    for (let v = -D - 1; v <= 1; v += 0.5) for (let u = -W / 2 - 1; u <= W / 2 + 1; u += 0.5) {
      const [px, pz] = at(u, v);
      if (!dry(px, pz)) return null;
      const h = height(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h);
      if (hi - lo > give) return null;
    }
    lo = Infinity; hi = -Infinity;
    for (let v = -D - 1; v <= YARD; v += 1) for (let u = -HALFW; u <= HALFW; u += 1) {
      const [px, pz] = at(u, v);
      if (!dry(px, pz) || edge(px, pz, 1)[0] < 1 || !clear(px, pz) || !clearOf(px, pz)) return null;
      if (BUILDINGS.some(b => Math.abs(b.x - px) < b.w / 2 + 3 && Math.abs(b.z - pz) < b.d / 2 + 3)) return null;
      const h = height(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h);
      if (hi - lo > 2) return null;
    }
    const door = at(0, 0), [d] = edge(...at(0, YARD));
    if (d > 30) return null;
    return { at, side, door };
  };
  // Where no ground is that level (the Fells, real and bumpy), ground within 0.9 m is taken and levelled: a plot of its own. (barHere: from the start, so it stands where the map wants it.)
  let spot = null;
  for (const give of PLACES.barHere ? [0.9] : [0.14, 0.9]) for (let r = PLACES.barNear ? 0 : 20; r <= (give < 0.5 ? 320 : 600) && !spot; r += 3) for (let a = 0; a < 36 && !spot; a++) {
    const x = Math.round(cx + r * Math.cos(a * Math.PI / 18 + 0.41)), z = Math.round(cz + r * Math.sin(a * Math.PI / 18 + 0.41));
    if (Math.hypot(SPAWN.x - x, SPAWN.z - z) < 20 || SEGMENTS.some(s => Math.hypot(s.pts[0] - x, s.pts[1] - z) < 25)) continue;
    if (WORKSHOPS.some(w => Math.hypot(w.x - x, w.z - z) < 20) || [STORE, POST].some(s => s && Math.hypot(s.x - x, s.z - z) < 20)) continue;
    // The yard looks to the nearest path, so the bar faces the way people come.
    const [, px, pz] = edge(x, z), face = Math.abs(px - x) > Math.abs(pz - z) ? [Math.sign(px - x), 0] : [0, Math.sign(pz - z)];
    for (const f of [face, [-face[1], face[0]], [face[1], -face[0]]]) { const ok = fits(x, z, f, give); if (ok) { spot = { x, z, face: f, give, ...ok }; break; } }
  }
  if (spot) {
    const { x, z, face, side, at, door } = spot, box = { x, z, w: Math.abs(face[0]) ? D : W, d: Math.abs(face[0]) ? W : D, h: 3.4, color: 0x6e8f7a, roof: 'gable', ...(barOwn && { own: barOwn, face, ...barLook }) };
    BUILDINGS.push(box);
    if (spot.give > 0.14) {                                // levelled: a site under it, as a made-up map's own buildings get
      const site = [x, z, Math.hypot(W, D) / 2 + 1.5, ground(x, z)];
      SITES.push(site);
      for (const [k, list] of tiles([site], o => o[2] + 25)) { if (!SITE_TILES.has(k)) SITE_TILES.set(k, []); SITE_TILES.get(k).push(...list); }
    }
    const yaw = Math.atan2(face[0], face[1]);
    BAR = { name: PLACES.bar ?? BARS[MAP_ID] ?? 'The Tap Room', x: door[0] + face[0] * 1.8, z: door[1] + face[1] * 1.8, door, face, side, box, at, yaw,
      yard: at(0, 8), fire: at(4.5, 10), floor: at(-2, 8.5), dj: at(-2, 13.2),
      tables: [[...at(-4.6, 2.6), yaw + Math.PI / 2], [...at(4.6, 2.6), yaw + Math.PI / 2], [...at(5.2, 6), yaw]],
      poles: [at(-7.5, 0.8), at(7.5, 0.8), at(-7.5, 14), at(7.5, 14)] };
  }
  return BAR;
}

// ---- Berms on the pump track, and more to dig (Finn, 2026-12-20: "a lot of the pump tracks are just like bumps ... make sure
// there's like berms. I really like the idea of a berm. Digging missions could be kind of cool too, like just like adding berms
// and logs and cool features on trails"). All of it comes after everything else in this file, from its own dice, and the only
// ground it changes on load is the pump track's own turns, so nothing placed before it moved.
// A banked turn laid on a line of points, as bermLift reads them.
function bank(side, h, pts) {
  const p = pts.flat(), xs = pts.map(q => q[0]), zs = pts.map(q => q[1]);
  return { side, h, p, x0: Math.min(...xs) - 3.5, x1: Math.max(...xs) + 3.5, z0: Math.min(...zs) - 3.5, z1: Math.max(...zs) + 3.5 };
}
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));
// The pump track's ring gets a berm round each tight end (where it turns tighter than about 22 m), with a gap wherever
// another path comes in, so the way onto the track is not walled off.
(() => {
  const ring = PATHS.filter(p => p.name === 'Pump Track').sort((a, b) => b.pts.length - a.pts.length)[0];
  const n = ring ? ring.pts.length / 2 : 0, at = i => { const k = ((i % n) + n) % n; return [ring.pts[2 * k], ring.pts[2 * k + 1]]; };
  if (ring && n > 12 && Math.hypot(at(0)[0] - at(n - 1)[0], at(0)[1] - at(n - 1)[1]) < 12) {
    const others = PATHS.filter(p => p !== ring && p.name);   // (unnamed paths are bare dirt and pads, not ways in)
    const step = Math.hypot(at(1)[0] - at(0)[0], at(1)[1] - at(0)[1]) || 1, span = Math.max(1, Math.round(6 / step));
    const turn = i => { const a = at(i - span), b = at(i), c = at(i + span); return wrapPi(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])) / (span * step); };   // rad a metre
    const open = i => { const [x, z] = at(i); return others.some(p => { for (let k = 0; k < p.pts.length; k += 2) if (Math.hypot(p.pts[k] - x, p.pts[k + 1] - z) < 4.5) return true; return false; }); };
    const tight = Array.from({ length: n }, (_, i) => Math.abs(turn(i)) > 1 / 22 && !open(i));
    const from = tight.indexOf(false);
    for (let k = 0, run = []; from >= 0 && k <= n; k++) {
      const i = from + k;
      if (k < n && tight[((i % n) + n) % n]) { run.push(i); continue; }
      if (run.length * step >= 9) BERMS.push(bank(turn(run[0]) > 0 ? 1 : -1, 1.1, run.map(at)));
      run = [];
    }
  }
})();
// Spots flagged for more digging on the trails: BERM_SPOTS, a bend that turns 35 to 125 degrees in 20 m ({ x, z, side, h, pts,
// from: [x, z, heading] where a bike is set down to try it, trail }), and ROLL_SPOTS, 26 m of straight for three rollers
// ({ x, z, angle, trail }). Built by buildBerm and digRollers (trailwork.js keeps what is done in the save).
export const BERM_SPOTS = [], ROLL_SPOTS = [];
(() => {
  let seed10 = 7300 + Object.keys(MAPS).indexOf(MAP_ID) * 41;
  const dice = () => {
    let t = seed10 += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const trails = PATHS.filter(workable);
  const clear = (x, z, sprints = false) => Math.hypot(x - SPAWN.x, z - SPAWN.z) > 80 * ROOMY && WORKSHOPS.every(w => Math.hypot(x - w.x, z - w.z) > 40 * ROOMY)
    && BUILDINGS.every(b => Math.hypot(x - b.x, z - b.z) > 30 * ROOMY) && JUMPS.every(j => Math.hypot(x - j[0], z - j[1]) > j[3] / 2 + 20 * ROOMY)
    && ROLLERS.every(([rx, rz]) => Math.hypot(x - rx, z - rz) > 20 * ROOMY) && STASHES.every(s => Math.hypot(x - s.x, z - s.z) > 8)
    && Math.max(Math.abs(x), Math.abs(z)) < HALF - 30 && (sprints || !onSprint(x, z))
    && SKINNIES.every(k => Math.hypot(x - k.a[0], z - k.a[1]) > k.len + 25) && BERMS.every(b => x < b.x0 - 15 || x > b.x1 + 15 || z < b.z0 - 15 || z > b.z1 + 15)
    && DIGS.every(d => Math.hypot(d.x - x, d.z - z) > 60 * ROOMY) && DEADFALL.every(d => Math.hypot(d.x - x, d.z - z) > 40 * ROOMY) && MUD.every(m => Math.hypot(m.x - x, m.z - z) > m.r + 15)
    && BERM_SPOTS.every(d => Math.hypot(d.x - x, d.z - z) > 110 * SNUG) && ROLL_SPOTS.every(d => Math.hypot(d.x - x, d.z - z) > 110 * SNUG);
  const free = (x, z) => !blocked(x, z) && !['water', 'road', 'mud', 'sand'].includes(surfaceAt(x, z));
  // Every bend on the workable trails, in an order shuffled by the dice; the first five that have the room.
  const bends = [];
  for (const p of trails) for (let i = 4; i < p.pts.length - 4; i += 2) {
    const x = p.pts[i], z = p.pts[i + 1], a = along(p, i, -10), c = along(p, i, 10);
    if (!a || !c) continue;
    const turn = wrapPi(Math.atan2(c[0] - x, c[1] - z) - Math.atan2(x - a[0], z - a[1]));
    if (Math.abs(turn) >= 0.6 && Math.abs(turn) <= 2.2) bends.push([p, i, turn]);
  }
  for (let k = bends.length - 1; k > 0; k--) { const m = Math.floor(dice() * (k + 1)); [bends[k], bends[m]] = [bends[m], bends[k]]; }
  for (const [p, i, turn] of bends) {
    if (BERM_SPOTS.length >= many(5)) break;
    const x = p.pts[i], z = p.pts[i + 1], a = along(p, i, -10), far = along(p, i, -24);
    if (!far || !clear(x, z, true)) continue;   // a berm may go on a sprint: it only holds the bike in, and the par is from the trail as it was
    const side = turn > 0 ? 1 : -1, pts = [];
    for (let d = -9; d <= 9; d += 3) pts.push(along(p, i, d));
    let ok = true;
    for (let m = 0; m < pts.length - 1 && ok; m++) {      // room for the dirt on the outside, and no steep side hill
      const [qx, qz] = pts[m], dx = pts[m + 1][0] - qx, dz = pts[m + 1][1] - qz, L = Math.hypot(dx, dz) || 1;
      for (const d of [0, 1.2, 2.4, 3.2]) ok &&= free(qx - dz / L * side * d, qz + dx / L * side * d);
      ok &&= Math.abs(height(qx - dz / L * side * 2.5, qz + dx / L * side * 2.5) - height(qx, qz)) < 1.4;
    }
    if (ok) {                                           // no trunk may stand in the dirt once it is built
      BERMS.push(bank(side, 1.1, pts));
      ok = !TREES.some(t => Math.abs(t[0] - x) < 16 && Math.abs(t[1] - z) < 16 && bermLift(t[0], t[1]) > 0.15);
      BERMS.pop();
    }
    if (ok) BERM_SPOTS.push({ x, z, side, h: 1.1, pts, from: [...far, Math.atan2(a[0] - far[0], a[1] - far[1])], trail: p.name || '' });
  }
  for (let k = 0; k < many(4) && trails.length; k++) {
    for (let tries = 0; tries < 9000; tries++) {
      const p = trails[Math.floor(dice() * trails.length)], i = 2 * (2 + Math.floor(dice() * (p.pts.length / 2 - 4)));
      const x = p.pts[i], z = p.pts[i + 1], a = along(p, i, -13), c = along(p, i, 13);
      if (!a || !c || !clear(x, z)) continue;
      let ok = true;
      for (let d = -11; d < 13 && ok; d += 2) { const q = along(p, i, d), t = (d + 13) / 26; ok = Math.hypot(q[0] - (a[0] + (c[0] - a[0]) * t), q[1] - (a[1] + (c[1] - a[1]) * t)) < 0.6; }
      let fx = (c[0] - a[0]) / 26, fz = (c[1] - a[1]) / 26;
      const L = Math.hypot(fx, fz); fx /= L; fz /= L;
      const grade = (height(x + fx * 10, z + fz * 10) - height(x - fx * 10, z - fz * 10)) / 20;
      if (!ok || Math.abs(grade) > 0.08) continue;
      if (grade > 0) { fx = -fx; fz = -fz; }                // ridden downhill
      for (let u = -15; u <= 15 && ok; u += 1) for (let v = -2.4; v <= 2.4 && ok; v += 0.6) ok = free(x + fx * u + fz * v, z + fz * u - fx * v);
      const off = (ox, oz) => { const u = (ox - x) * fx + (oz - z) * fz; return Math.abs(u) < 20 ? Math.abs((ox - x) * fz - (oz - z) * fx) : Infinity; };   // how far off the run, m
      if (!ok || ROCKS.some(r => off(r[0], r[1]) < 2 + r[2]) || LOGS.some(l => off(l[0], l[1]) < 3.5)) continue;   // nothing to stop the bike rolling in or out
      const angle = Math.atan2(fx, fz), rollers = [-6.5, 0, 6.5].map(u => [x + fx * u, z + fz * u, angle, 4.5, 0.45, 'roll', 0.8]);
      DUG.push(...rollers);                                // tried out: a bike ridden in at 6.5 m/s must get over them
      const { crossed } = rideAt(x + fx * 5, z + fz * 5, angle, 20, 6.5);
      DUG.length -= rollers.length;
      if (!crossed) continue;
      ROLL_SPOTS.push({ x, z, angle, len: 4.5, h: 0.45, gap: 6.5, trail: p.name || '' });
      break;
    }
  }
})();
export function buildBerm(i) {
  const d = BERM_SPOTS[i];
  if (!d || d.built) return;
  d.built = true;
  const b = bank(d.side, d.h, d.pts);
  b.dug = true;
  if (benched) gradeBerm(b);
  BERMS.push(b);
}
export function digRollers(i) {
  const d = ROLL_SPOTS[i];
  if (!d || d.dug) return;
  d.dug = true;
  for (const u of [-d.gap, 0, d.gap]) DUG.push([d.x + Math.sin(d.angle) * u, d.z + Math.cos(d.angle) * u, d.angle, d.len, d.h, 'roll', 0.8]);
}

// ---- The Loop Line and the tours (Finn, 2026-12-20: "a train that runs in a loop around ... the outside edge ... of the map,
// that gets you from ... the north, the south, the east, and the west ... easily"; "missions in the town that point you
// towards each kind of like area"). A made-up map can give `places.loop`, halts of a little railcar out in each country
// ({ name, area, x, z }), and `places.tours`, short strings of places to ride to ({ id, name, from, steps: [{ go, x, z | sight, r }] }).
// Placed last of all with no dice, so nothing else moved: each halt goes to the nearest spot within 90 m that is dry, clear,
// fairly level and 3 to 14 m off a path's edge, facing the path (`face`). Looks only: nothing about a halt is solid. ----
const clearSpot = (h, lo, hi, reach, score = null) => {
  const ring = [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]], wide = [[7, 0], [-7, 0], [0, 7], [0, -7]];
  const ok = (x, z) => {
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 20 || !ring.every(([ox, oz]) => dry(x + ox, z + oz) && !blocked(x + ox, z + oz))) return false;
    const [d, p] = nearestPath(x, z), gap = d - p.half;
    if (gap < lo || gap > hi) return false;
    const hs = [...ring, ...wide].map(([ox, oz]) => height(x + ox, z + oz));
    return Math.max(...hs) - Math.min(...hs) < 2 && wide.every(([ox, oz]) => dry(x + ox, z + oz))
      && !BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 9 && Math.abs(b.z - z) < b.d / 2 + 9)
      && !LIFTS.some(l => !l.late && [l.from, l.to, l.mid].some(q => q && Math.hypot(q[0] - x, q[1] - z) < 16))
      && !SIGHTS.some(s => Math.hypot(s.x - x, s.z - z) < 9);
  };
  let best = null, most = -Infinity;
  for (let r = 0; r <= reach; r += score ? 3 : 1.5) for (let a = 0, n = Math.max(1, Math.round(r * (score ? 1 : 2))); a < n; a++) {
    const x = h.x + r * Math.cos(a / n * 6.283), z = h.z + r * Math.sin(a / n * 6.283);
    if (!ok(x, z)) continue;
    const [, p, i] = nearestPath(x, z), at = { ...h, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, face: Math.atan2(p.pts[i] - x, p.pts[i + 1] - z) };
    if (!score) return at;
    const sc = score(x, z);
    if (sc[0] > most) { most = sc[0]; best = { ...at, ...sc[1] }; }
  }
  return best;
};
// How good a place is to run a glider off: the most the ground falls away in any direction, over the first 15 and 40 m (so the
// ramp is on the brink) and over 150 m (so there is air under the flight). [score, { out: that direction, drop: over 150 m }]
const brink = (x, z) => {
  let best = [-Infinity, null];
  for (let a = 0; a < 24; a++) {
    const o = a / 24 * Math.PI * 2, s = Math.sin(o), c = Math.cos(o), d15 = height(x, z) - height(x + s * 15, z + c * 15), d40 = height(x, z) - height(x + s * 40, z + c * 40), d150 = height(x, z) - height(x + s * 150, z + c * 150);
    const sc = Math.min(d15, 5) * 6 + Math.min(d40, 14) * 2 + d150;
    if (sc > best[0]) best = [sc, { out: o, drop: Math.round(d150) }];
  }
  return best;
};
export const LOOP = (() => (PLACES.loop || []).map(h => clearSpot(h, 3, 14, 90)).filter(Boolean))();
// Hang glider launches (`places.gliders`, on high ground) and the town's helipad (`places.helipad`), found the same way
// after the halts and clear of them (Finn, 2026-12-20: "maybe even like a helicopter ... a hang glider kind of option").
export const GLIDERS = (() => (PLACES.gliders || []).map(h => clearSpot(h, 2.5, Infinity, 75, brink)).filter(Boolean))();
export const HELIPAD = PLACES.helipad ? clearSpot(PLACES.helipad, 4, 20, 90) : null;
// Far stations that are not Loop Line halts (isles.js FAR_PADS: the Murmelsee Helipad, Highland Isle's way off Four Winds), found the
// same way. Nothing else reads them as it is placed, so nothing moved.
export const FAR = (() => (FAR_PADS[MAP_ID] ?? []).map(h => clearSpot(h, 4, 20, 90)).filter(Boolean))();
export const LOOP_ASKED = (PLACES.loop || []).length, GLIDERS_ASKED = (PLACES.gliders || []).length;
export const TOURS = (PLACES.tours || []).map(t => ({ ...t, steps: t.steps.map(s => {
  const g = s.sight && SIGHTS.find(q => q.n === s.sight);
  return { r: 22, ...s, ...(g && { x: g.x, z: g.z, r: Math.max(s.r ?? 22, g.r ?? 0) }) };
}) }));
// Lifts added after a map was laid out (`late`; Finn, 2026-12-20: "more chairlifts for hills, maybe chairlifts, gondolas, etc.") have
// no meadow ribbon in the generator, which would have moved every tree and so every stash, sprint and venue placed round them. Their
// lines are cleared here instead, once: main.js calls this after every module has placed its things, so only the trees within reach
// of the chairs (and the stations at the ends) go, from TREES and from the bike's collision buckets. check.mjs calls it too.
let liftsCleared = false;
// Better places for the lifts' stations than the maps were drawn with (Finn, 2026-12-22: "take a look at any area with a gondola ... It's
// on a flat section that actually makes sense. It seems like the map was developed and then the gondolas were put in"): beside a trail
// instead of across it, on ground already near level with it. Found by tools/liftspots.mjs on the finished maps, clear of everything
// on them; run it again after a map is rebuilt. Moved only once everything is placed, so nothing else moves: what is laid later and
// searched for keeps off where the lifts were (liftsWere).
const LIFT_MOVES = {
  paradise: {
    'Baldy Express': { from: [-228.5, 73.7], to: [-402, -440], mid: [-288.2, -103.1] },
    'Westside Chair': { from: [-511.4, 49.2], to: [-369.4, -444.8], mid: [-430.7, -231.6] },
    'Skyline Gondola': { from: [137.2, -38.7], to: [85.5, -600.9] },
    'Cathedral Chair': { from: [432.1, -275.9], to: [468.7, -581.8] },
  },
  ridgegap: {
    'Hogback Double': { from: [-247.3, -248.4], to: [-184, -494] },
    'Gap Gondola': { from: [236.1, -26.3], to: [140.1, -506.3], mid: [179.6, -308.5] },
    'Long Mountain Chair': { from: [-54.4, 422.9], to: [-171.7, 182.5] },
    'Ledge Ridge Chair': { from: [250.9, 426], to: [256.4, 624.1] },
  },
  bridges: {
    'Ledge Gondola': { from: [-277.5, -291.7], to: [-759.2, -770.8] },
    'Pinnacle Chair': { from: [259.5, 212.5], to: [188.6, 470.1] },
    'East Upland Chair': { from: [878, -314.9], to: [754.4, -723.1] },
  },
  fourwinds: {
    'Hollis Gondola': { from: [63.8,-228.8], to: [103.2,-869.6], mid: [92, -557.5] },
    'Nordspitz Chair': { from: [-489.7,-1197.8], to: [-62.9,-1245] },
    'Ostgrat Chair': { from: [587.7,-672.5], to: [537.7,-1062.4] },
    'Obergrat Chair': { from: [-307.9,-295.3], to: [-378,-863], mid: [-345.8,-602.5] },
    'Kasumi Chair': { from: [818.7,-421.1], to: [646,-691.3] },
    'Fog Ridge Chair': { from: [-321.9,18.1], to: [-781.6,-260.5] },
    'Bald Knob Chair': { from: [-830.8,184.6], to: [-631.1,710.5] },
    'Spiegelsee Chair': { from: [-208, -964], to: [-388, -1078] },
    'Westgrat Chair': { from: [-473.7,-1038.7], to: [-588,-1222] },
    'Sakura Chair': { from: [1279.9,-447.6], to: [1024,-905.1] },
    'Coast Gondola': { from: [-923, -623], to: [-633, -989], mid: null },
    'Mesa Chair': { from: [-478.1,451.5], to: [-465.4,903.4] },
    'Juniper T-bar': { from: [-285.8,511.8], to: [-723.8,701.4] },
  },
  driftless: {
    'Snowflake Chair': { from: [354.2, 144.8], to: [414.4, -84.4] },
  },
  volcano: {
    'Ember Chair': { from: [160, 344.7], to: [98.9, 98.9] },
  },
  fattire: {
    'Glacier Chair': { from: [7, 379.5], to: [-67.9, 18.7] },
  },
};
// Ways up put on a map long after it was made (Finn, 2026-12-27, of Loch Ring: "not enough lifts, not enough like ways to get up things in
// general"): not in the map's file, and in LIFTS only once everything is placed, so no search ever saw them (`newer`). `look`: a kind of lift made its
// own way: 'cask' a gondola whose cabins are whisky casks, 'rail' one that runs on a railway up the hill and not a rope, 'tractor' a T-bar with an old
// tractor for a motor, 'creel' a chair whose seats are lobster creels. liftlooks.js draws them.
const NEW_LIFTS = {
  // The Big Ring's two from the beach where the sailboat lies (Finn, 2026-12-30: "more chairlifts up from the place where you fixed the boat for the west wind"): one over the river's mouth to the top of
  // Bald Knob, one past Fog Harbor to the top of Fog Ridge. Both feet stand at the river end of the beach, clear of the story's spot by the boat.
  fourwinds: [
    { name: 'Fog Cove Chair', from: [-998, 398], to: [-815, 648], mid: null, top: 'Bald Knob', after: true },
    { name: 'Headland Chair', from: [-957, 401], to: [-797, -212], mid: null, top: 'Fog Ridge', after: true },
  ],
  // High Flange's (Finn, 2026-12-27: "probably a few more chairlifts too"): one back up from the foot of The Threads, one on the north side over the sea, one in the west.
  highflange: [
    { name: 'Threads Chair', from: [176, -234], to: [360, -420], after: true },
    { name: 'Freehub Chair', from: [309, -773], to: [107, -624], after: true },
    { name: 'Chainline Chair', from: [-385, -140], to: [-396, -466], after: true },
    { name: 'Derailleur Chair', from: [-653.9, -664.7], to: [-494.9, -772.6], after: true },   // from the cove up to the lake on the sea plateau (plateaus.js)
    { name: 'Crank Chair', from: [622, -476], to: [366, -497], after: true },                    // and from the foot of Crank Puller
    // Up the back (Finn, 2026-12-30: "another chair or two up the back side of the island, just like any road that ends should have a chairlift to go back up to some extent"): from The Steerer's foot, which had none within
    // 1,000 ft, to Long Spoke Road below Topmount; and from the top of the Derailleur Chair, on the sea plateau, over the gap to the very top.
    { name: 'Steerer Chair', from: [613, -184], to: [185, -536], mid: null, after: true },
    { name: 'Bidon Chair', from: [-470, -743], to: [2, -604], mid: null, after: true },
  ],
  highland: [
    { name: 'Cask Line', kind: 'gondola', look: 'cask', from: [-363, 45.6], to: [384, 448.2], mid: [197.7, 347.8] },
    { name: 'Red Hill Railway', kind: 'gondola', look: 'rail', from: [180.3, -93.6], to: [467.1, -129.6] },
    { name: 'Tractor Tow', kind: 'tbar', look: 'tractor', from: [57.8, -435.1], to: [452, -465] },
    { name: 'Creel Chair', look: 'creel', from: [804.1, -130.9], to: [555, -76] },
  ],
};
export const liftsWere = () => LIFTS.filter(l => !l.newer).map(l => l.was ?? l);
export function clearLiftLines() {
  if (liftsCleared) return 0;
  liftsCleared = true;
  for (const l of NEW_LIFTS[MAP_ID] ?? []) LIFTS.push({ ...l, late: true, newer: true });
  for (const l of LIFTS) { const to = LIFT_MOVES[MAP_ID]?.[l.name]; if (to) Object.assign(l, { was: { ...l }, ...to, moved: true }); }
  const late = LIFTS.filter(l => l.late || l.moved);
  if (!late.length) return 0;
  const lines = late.map(l => {
    const [ax, az] = l.from, [bx, bz] = l.to, len = Math.hypot(bx - ax, bz - az), w = l.kind === 'gondola' ? 8 : l.kind === 'cable' ? 3 : 6.5, m = 9 + w;
    return { ax, az, len, ux: (bx - ax) / len, uz: (bz - az) / len, w, x0: Math.min(ax, bx) - m, x1: Math.max(ax, bx) + m, z0: Math.min(az, bz) - m, z1: Math.max(az, bz) + m };
  });
  const under = (x, z) => lines.some(l => {
    if (x < l.x0 || x > l.x1 || z < l.z0 || z > l.z1) return false;   // (outside the box round the line: too far to be under it)
    const t = (x - l.ax) * l.ux + (z - l.az) * l.uz;
    return t > -9 && t < l.len + 9 && Math.abs((x - l.ax) * l.uz - (z - l.az) * l.ux) < l.w;
  });
  return dropTrees(under);
}
// Trees taken out for something laid after everything was placed (railway.js: under the Loop Line's viaducts), as with the lifts.
export const clearTrees = where => dropTrees(where);
export const clearLanes = lines => clearLines(lines);   // everything growing or lying within r of each line [ax, az, bx, bz, r] (the shooting clubs' lanes, clubs.js)
// A solid box laid late, turned with (ux, uz) along hd and across hw (railway.js: a viaduct's piers), as the lifts' towers are.
// low: how tall it is, where a disc or a stone can go over the top of it (a wall, a rail). Nothing given: nothing goes over. A bike or a walker never does.
// top: the height its top is at, where something stands on it and over it (horsecourse.js: a pillar, a tower with a roof you ride onto): nothing over that is stopped.
// foot: the height its underside is at, where it stands up on a deck with room beneath (hobbyTowns.js: a hut in the trees): nobody walking under it is stopped.
// over: or how high that top is at (x, z), where it is a shape and not flat.
export const addSolid = (x, z, ux, uz, hw, hd, low = Infinity, top = Infinity, foot, over) => SOLIDS.push({ x, z, ux, uz, hw, hd, low, top, ...(foot !== undefined && { foot }), ...(over && { over }), r: Math.hypot(hw, hd) + BIKE + 0.1 });
if (PARKS) for (const s of PARKS.solids) addSolid(s.x, s.z, s.ux, s.uz, s.hw, s.hd, s.low);       // a skatepark's ledges and the overpass's pillars
for (const [x0, z0, x1, z1] of QUAYS) { const l = Math.hypot(x1 - x0, z1 - z0); addSolid((x0 + x1) / 2, (z0 + z1) / 2, (z1 - z0) / l, (x0 - x1) / l, l / 2, 0.15, Infinity, Math.max(...[1.5, -1.5].map(s => height((x0 + x1) / 2 - (z1 - z0) / l * s, (z0 + z1) / 2 + (x1 - x0) / l * s))) + 1.1); }     // its rail, as high as harbourMesh.js draws it
// Our own buildings and pieces (ownSizes.js) while things are placed are their whole box; once all is placed (floors.js) only what is solid of them stops anyone.
export function ownSolids(b, x, z, a, list) {
  const s = Math.sin(a), c = Math.cos(a);
  if (b) BOXED.add(b);
  for (const o of list) addSolid(x + o.x * c + o.z * s, z - o.x * s + o.z * c, s, c, o.w / 2, o.d / 2, o.low, o.top);
}
export const solidsBy = (x, z, r) => SOLIDS.filter(o => Math.abs((x - o.x) * o.ux + (z - o.z) * o.uz) < o.hd + r && Math.abs((x - o.x) * o.uz - (z - o.z) * o.ux) < o.hw + r);   // the ones within r of a place (grindspots.js)
export function dropSolid(x, z) { const i = SOLIDS.findIndex(o => o.x === x && o.z === z); if (i >= 0) { SOLIDS.splice(i, 1); solidTiles = new Map(); solidsIn = 0; } }   // one taken away again (liftlines.js: a lift's tower)
// A tree felled with the axe (activities.js): out of TREES and the collision buckets until the next load (the woods grow back).
export const fellTree = t => dropTrees((x, z) => x === t[0] && z === t[1]);
// Takes the trees standing where `where(x, z)` says out of TREES and out of the bike's collision buckets.
export function dropTrees(where) {
  const gone = new Set(), squares = new Set();
  let keep = 0;                                          // closed up in place (a splice a tree is slow among 300,000), the order kept
  for (let i = 0; i < TREES.length; i++) {
    const t = TREES[i];
    if (where(t[0], t[1], t)) { gone.add(`${t[0]},${t[1]}`); squares.add(bucket(t[0], t[1])); } else TREES[keep++] = t;
  }
  TREES.length = keep;
  for (const map of [buckets, rideBuckets]) for (const k of squares) { const list = map.get(k); if (list) map.set(k, list.filter(s => !(s[3] === Infinity && gone.has(`${s[0]},${s[1]}`)))); }
  return gone.size;
}

// Trees set once the world is made ([x, z, size, kind, name]), last in TREES, and as solid as any (swoops.js).
export function plantTrees(list) {
  for (const t of list) {
    TREES.push(t);
    const k = bucket(t[0], t[1]);
    for (const map of [buckets, rideBuckets]) map.set(k, [...(map.get(k) ?? []), [t[0], t[1], treeRadius(t[2]), Infinity]]);
  }
}

// ---- Lift stations on level ground, solid where they look solid (Finn, 2026-12-20: "they don't have collision boxes in a way that
// makes intuitive sense to ride over, and they don't exist on flat ground for the dropoff always") ----
// Called once everything on the map has been placed (main.js, after clearLiftLines; check.mjs before its lift checks), so nothing
// placed round the lifts moved. For each lift it works out, from its kind:
//   stops:  the stations, { t (0 bottom to 1 top), x, z, y, at: 'from' | 'mid' | 'to', hut: [u, v] }. Each stands on a level pad
//           (height() eases the hillside into it over PAD_BLEND), so the deck you ride across is flat and flush with the ground.
//   towers: { t, x, z, y, tall }, the stations' own low ones first and last, the tall ones between moved a few metres along the
//           line where they would stand on a path.
//   exit:   where you are set down at the top, on its pad, facing on up the line; boards: where you get on (the bottom and a mid).
// A long chair or gondola with no mid station gets one where a path crosses its line near the middle (`autoMid`), so the trail
// that crosses under it can get on. Kinds: 'chair' (default), 'gondola', 'tbar' (you stay on the bike, pulled up the hill),
// 'cable' (a bike elevator in the road, after Trondheim's Trampe: a foot plate in a rail pushes you up a steep street).
export const LIFT_LOOK = {
  chair: { end: 2.9, tall: 9, span: 40, pad: [4.5, 6.5], across: 1.7 },
  gondola: { end: 4.2, tall: 13, span: 60, pad: [5.5, 8], across: 1.7 },
  tbar: { end: 4.5, tall: 6.5, span: 45, pad: [4, 5.5], across: 1.8 },
  cable: { end: 0, tall: 0, span: Infinity, pad: null, across: 0.9 },
  rail: { end: 3.95, tall: 4.4, span: 14, pad: [5.5, 8], across: 1.7 },   // measured as a cabin's rope is, 3.7 m over the floor of the car
};
export const TRACTOR = { at: [-7.9, 0], half: [1.6, 0.85] };   // a tractor tow's motor: how far down the line from the station's middle it stands, and across; half its length and width
export const lookOf = l => l.look === 'rail' ? LIFT_LOOK.rail : LIFT_LOOK[liftKind(l)];
// Is (x, z) in the place to get on at stop `s` of lift `l`: inside a gondola's building or on a chair's or T-bar's deck (Finn, 2026-12-22: "if
// you're inside the gondola station, that's the triangle option"); a bike lift has only its plate in the road.
export function atStop(l, s, x, z) {
  const { pad } = lookOf(l), dx = x - s.x, dz = z - s.z;
  return pad ? Math.abs(dx * l.ux + dz * l.uz) <= pad[1] - 1 && Math.abs(dx * l.uz - dz * l.ux) <= pad[0] : Math.hypot(dx, dz) < 5;
}
// On the floor of a lift's station: nothing grows there (meadow.js, flowers.js, plants.js).
export const onDeck = (x, z) => LIFTS.some(l => liftKind(l) !== 'cable' && l.stops?.some(s => atStop(l, s, x, z)));
export const liftKind = l => l.kind === 'gondola' || l.kind === 'tbar' || l.kind === 'cable' ? l.kind : 'chair';
let liftsLaid = false;
// The ground as it was before the stations' pads, for the checks.
export const landUnder = (x, z) => { const T = PAD_TILES; PAD_TILES = null; const h = height(x, z); PAD_TILES = T; return h; };
export function layLifts(keep = []) {   // keep: [x, z, metres] spots placed before this whose ground a pad's easing must leave alone (campsites)
  if (liftsLaid) return;
  liftsLaid = true;
  // Besides what the caller names, what the map itself had already stood near a station keeps its ground too (Finn, 2026-12-21:
  // after the lifts "some things are just not in, you know, flat places"): buildings, sights, halts, launches, the helipad,
  // workshop yards, mailboxes (and the bank of the rope swing by the Cask Line's middle station). Only the easing round a pad gives way; a deck itself stays level.
  PAD_KEEP = [...keep, ...(MAP_ID === 'highland' ? [[202.5, 365, 7]] : []), ...BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 2]), ...SIGHTS.map(s => [s.x, s.z, 4]), ...LOOP.map(h => [h.x, h.z, 7]), ...GLIDERS.map(g => [g.x, g.z, 6]),
    ...(HELIPAD ? [[HELIPAD.x, HELIPAD.z, 9]] : []), ...WORKSHOPS.flatMap(w => [w.keeper, w.stand].filter(Boolean).map(o => [o.x ?? o[0], o.z ?? o[1], 3])), ...MAILBOXES.map(m => [m.x, m.z, 2])].filter(k => isFinite(k[0]));
  const pads = [], gap = (x, z) => { const [d, p] = nearestPath(x, z); return p ? d - p.half : Infinity; };
  // Where a trail crosses a long chair's or gondola's line near its middle: a mid station for one with none.
  const crossing = ({ from: [ax, az], to: [bx, bz], kind }) => {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    if (kind === 'tbar' || kind === 'cable' || len <= 380) return null;
    const along = t => [ax + (bx - ax) * t, az + (bz - az) * t], frame = (x, z, u, v) => [x + ux * u + uz * v, z + uz * u - ux * v];
    let best = null, most = -Infinity;
    for (let t = 0.3; t <= 0.72; t += 0.01) {
      const [x, z] = along(t), g = gap(x, z);
      if (g > 2.5) continue;
      const ring = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].map(([o, w]) => frame(x, z, o, w));
      if (ring.some(([px, pz]) => !inside(px, pz) || grid[cell(px, pz)] >= WATER0) || BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 10 && Math.abs(b.z - z) < b.d / 2 + 10)) continue;
      if (height(bx, bz) - height(x, z) < 25 || height(x, z) - height(ax, az) < 15) continue;
      const sc = -Math.abs(t - 0.5) * 100 - g;
      if (sc > most) { most = sc; best = [Math.round(x * 10) / 10, Math.round(z * 10) / 10]; }
    }
    return best;
  };
  for (const l of LIFTS) {
    const kind = liftKind(l), look = lookOf(l), [ax, az] = l.from, [bx, bz] = l.to;
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    const along = t => [ax + (bx - ax) * t, az + (bz - az) * t], frame = (x, z, u, v) => [x + ux * u + uz * v, z + uz * u - ux * v];
    Object.assign(l, { len, heading: Math.atan2(ux, uz), ux, uz });
    if (l.was) { if (!l.was.mid) l.was.mid = crossing(l.was) ?? undefined; }
    else if (l.mid === undefined) { const best = crossing(l); if (best) { l.mid = best; l.autoMid = true; } }
    // An end station stands wholly on dry ground: one whose deck would reach into a pond or stream moves up the line (the
    // bottom) or down it (the top) until it doesn't, by up to 14 m.
    const deck = look.pad ? [look.pad[0], look.pad[1] - 1] : [1, 1];
    const wet = t => { const [x, z] = along(t); for (let u = -deck[1]; u <= deck[1]; u += 1.5) for (let v = -deck[0]; v <= deck[0]; v += 1.5) { const [px, pz] = frame(x, z, u, v); if (!inside(px, pz) || grid[cell(px, pz)] >= WATER0) return true; } return false; };
    const shift = { from: 0, to: 1 };
    for (const [end, dir] of [['from', 1], ['to', -1]]) for (let m = 0; m <= 14; m += 1) if (!wet(shift[end] + dir * m / len)) { shift[end] += dir * m / len; break; }
    const tm = l.mid ? Math.max(0.05, Math.min(0.95, ((l.mid[0] - ax) * ux + (l.mid[1] - az) * uz) / len)) : null;
    l.stops = [{ t: shift.from, at: 'from' }, ...(tm !== null ? [{ t: tm, at: 'mid' }] : []), { t: shift.to, at: 'to' }].map(s => {
      const [x, z] = along(s.t);
      return { ...s, x, z, y: height(x, z) };
    });
    if (look.pad) for (const s of l.stops) {
      // The station is levelled to its trail: at the height of the nearest bit of path (if one is within 25 m), with a level
      // way across to it, so you ride off the trail straight onto the deck and the trail keeps its own line.
      const [a, u] = look.pad, near = pads.find(p => p.station && Math.hypot(p[0] - s.x, p[1] - s.z) < 30), [d, path, i] = nearestPath(s.x, s.z);
      const px = path?.pts[i], pz = path?.pts[i + 1], joined = path && d - path.half < 25 && Math.abs(height(px, pz) - s.y) < 11;       // (a trail 11 m or more over or under it is another shelf of the hill: levelled to that, Crank Chair's foot stood on a mound 55 ft high)
      if (near) s.y = near.y;      // two stations side by side (one lift set down at the next one's bottom) share one level
      else if (joined) s.y = height(px, pz);
      pads.push(Object.assign([s.x, s.z], { ux, uz, a, u0: -u, u1: u, y: s.y, station: true }));
      if (joined && d > 3) { const cx = (s.x + px) / 2, cz = (s.z + pz) / 2; pads.push(Object.assign([cx, cz], { ux: (px - s.x) / d, uz: (pz - s.z) / d, a: 2.5, u0: -d / 2, u1: d / 2 - path.half, y: s.y, way: true })); }
    }
  }
  for (const p of pads) {
    // A deck cut or filled a lot eases out over more ground, so its banks are no steeper for it.
    let e = 0;
    for (const u of [p.u0, 0, p.u1]) for (const v of [-p.a, 0, p.a]) e = Math.max(e, Math.abs(height(p[0] + p.ux * u + p.uz * v, p[1] + p.uz * u - p.ux * v) - p.y));
    p.blend = Math.min(28, Math.max(PAD_BLEND, 3.75 * e));
    // The trails that pass by it (padHold): each piece within reach of one that never comes onto the deck.
    const on = (x, z, m) => { const dx = x - p[0], dz = z - p[1], u = dx * p.ux + dz * p.uz, v = dx * p.uz - dz * p.ux; return u > p.u0 - m && u < p.u1 + m && Math.abs(v) < p.a + m; };
    p.by = [];
    for (const q of PATHS) {
      const near = [], reach = p.blend + q.half + 5;
      let over = false;
      for (let i = 2; i < q.pts.length && !over; i += 2) {
        const [ax, az, bx, bz] = q.pts.slice(i - 2, i + 2), n = Math.ceil(Math.hypot(bx - ax, bz - az));
        let by = false;
        for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / (n || 1), z = az + (bz - az) * k / (n || 1); if (on(x, z, reach)) by = true; if (!p.way && on(x, z, q.half)) over = true; }
        if (by) near.push([ax, az, bx, bz, q.half]);
      }
      if (!over) p.by.push(...near);
    }
  }
  // (a way across to the trail gives way to it just as the deck does, unless the trail runs over the deck itself)
  for (const p of pads) if (p.way) { const s = pads[pads.indexOf(p) - 1]; p.by = p.by.filter(a => s.by.some(b => b[0] === a[0] && b[1] === a[1] && b[2] === a[2] && b[3] === a[3])); }
  PAD_TILES = tiles(pads, p => Math.max(p.a, -p.u0, p.u1) + (p.blend ?? PAD_BLEND) + 1);
  PAD_KEEP = PAD_KEEP.filter(([x, z]) => PAD_TILES.has(tile(x, z)));
  // No tree stands on a station's level ground (a meadow ribbon misses some, and late lifts have none).
  const onPad = (x, z) => pads.some(p => { const dx = x - p[0], dz = z - p[1], u = dx * p.ux + dz * p.uz, v = dx * p.uz - dz * p.ux; return u > p.u0 - 2 && u < p.u1 + 2 && Math.abs(v) < p.a + 2; });
  dropTrees(onPad);
  // Nor in the earthworks round one, where the hillside was cut or filled under its limbs.
  const T = PAD_TILES, moved = (x, z) => { const h = height(x, z); PAD_TILES = null; const g = height(x, z); PAD_TILES = T; return Math.abs(h - g); };
  dropTrees((x, z) => PAD_TILES.has(tile(x, z)) && [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([dx, dz]) => moved(x + dx, z + dz) > 0.3));
  // Nor any rock, log or root: what is wholly or partly on a deck goes, from the drawing's lists and the bike's.
  const gone = new Set(), logs = [];
  for (let i = ROCKS.length; i--;) if (onPad(ROCKS[i][0], ROCKS[i][1])) { gone.add(`${ROCKS[i][0]},${ROCKS[i][1]}`); ROCKS.splice(i, 1); }
  for (let i = LOGS.length; i--;) { const [x, z, a, n] = LOGS[i]; if ([-0.5, -0.25, 0, 0.25, 0.5].some(t => onPad(x + Math.sin(a) * n * t, z + Math.cos(a) * n * t))) logs.push(...LOGS.splice(i, 1)); }
  for (let i = ROOTS.length; i--;) if (onPad((ROOTS[i][0] + ROOTS[i][2]) / 2, (ROOTS[i][1] + ROOTS[i][3]) / 2)) ROOTS.splice(i, 1);
  const onLog = (x, z) => logs.some(([lx, lz, a, n]) => { const dx = x - lx, dz = z - lz, t = dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(t) <= n / 2 + 0.01 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 0.05; });
  if (gone.size || logs.length) for (const map of [buckets, rideBuckets, bumps]) for (const [k, list] of map) map.set(k, list.filter(s => s[3] === Infinity || !(gone.has(`${s[0]},${s[1]}`) || onLog(s[0], s[1]))));
  for (const [k, list] of roots) roots.set(k, list.filter(r => !onPad((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)));
  const solid = (x, z, ux, uz, hw, hd) => SOLIDS.push({ x, z, ux, uz, hw, hd, r: Math.hypot(hw, hd) + BIKE + 0.1 });
  for (const l of LIFTS) {
    const kind = liftKind(l), look = lookOf(l), { ux, uz, len } = l, [ax, az] = l.from, [bx, bz] = l.to;
    const frame = (x, z, u, v) => [x + ux * u + uz * v, z + uz * u - ux * v];
    for (const s of l.stops) s.y = height(s.x, s.z);
    // The hut goes where no path runs (a path crossing the deck mustn't meet it): the first of these clear spots.
    for (const s of l.stops) {
      if (kind === 'gondola' || kind === 'cable') continue;
      const spots = kind === 'tbar' ? [[-3, -3.6], [3, -3.6], [-3, 4], [3, 4]] : [[0, 4.9], [0, -4.9], [-4, 5], [-4, -5], [4, 5], [4, -5]];
      s.hut = spots.find(([u, v]) => { const [x, z] = frame(s.x, s.z, u, v); return gap(x, z) > 1.6 && !STASHES.some(q => Math.hypot(q.x - x, q.z - z) < 3); }) || spots[0];   // off the trail and any stash
      const [hx, hz] = frame(s.x, s.z, ...s.hut);
      solid(hx, hz, ux, uz, 1.1, 1.2);
      if (kind === 'chair') for (const u of [-3.6, 3.6]) for (const v of [-3.1, 3.1]) solid(...frame(s.x, s.z, u, v), ux, uz, 0.13, 0.13);
      if (kind === 'tbar') solid(...frame(s.x, s.z, s.at === 'from' ? -2.4 : 2.4, 0), ux, uz, 0.3, 0.3);
      if (l.look === 'tractor' && s.at === 'from') solid(...frame(s.x, s.z, ...TRACTOR.at), ux, uz, ...TRACTOR.half);
    }
    if (kind === 'gondola') for (const s of l.stops) for (const v of [-4.2, 4.2]) for (const u of [-4, 4]) solid(...frame(s.x, s.z, u, v), ux, uz, 0.2, 2);
    // The towers: between each pair of stations, a span every `span` metres, each moved along the line off any path, water or stash.
    l.towers = [];
    if (kind !== 'cable') l.stops.forEach((s, i) => {
      l.towers.push({ t: s.t, x: s.x, z: s.z, y: s.y, tall: look.end, station: s.at });
      const next = l.stops[i + 1];
      if (!next) return;
      const run = (next.t - s.t) * len, n = Math.max(1, Math.round(run / look.span));
      for (let k = 1; k < n; k++) {
        let t = s.t + (next.t - s.t) * k / n;
        for (const o of [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18, 21, -21, 24, -24]) {
          const tt = t + o / len, x = ax + (bx - ax) * tt, z = az + (bz - az) * tt;
          if (gap(x, z) > 1.5 && inside(x, z) && grid[cell(x, z)] < WATER0 && !STASHES.some(q => Math.hypot(q.x - x, q.z - z) < 2.5)) { t = tt; break; }
        }
        for (const o of TOWERS_STAY[MAP_ID] ?? []) { const tt = ((o[0] - ax) * (bx - ax) + (o[1] - az) * (bz - az)) / len / len; if (Math.abs(tt - t) * len < 6 && Math.hypot(ax + (bx - ax) * tt - o[0], az + (bz - az) * tt - o[1]) < 0.1 && gap(...o) > 1.5) t = tt; }
        const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        l.towers.push({ t, x, z, y: height(x, z), tall: look.tall });
        solid(x, z, ux, uz, 0.25, 0.25);
      }
    });
    if (kind === 'cable') for (const s of l.stops) {   // the bike elevator's housings, at the road's edge beside each end of the rail
      const [, p] = nearestPath(s.x, s.z), [hx, hz] = frame(s.x, s.z, s.at === 'from' ? -1.5 : 1.5, (p?.half ?? 2) + 0.7);
      s.hut = [s.at === 'from' ? -1.5 : 1.5, (p?.half ?? 2) + 0.7];
      solid(hx, hz, ux, uz, 0.35, 0.7);
    }
    // Where you get on and where you are set down, either way (Finn, 2026-12-22: "I can't get on it going both ways"): going up on
    // the up side of the line, going down on the other, past the load line and facing on along it. A mid station has a board for each.
    const side = look.across, top = l.stops[l.stops.length - 1];
    // A gondola loads inside its building, on the walk between the cabin and the wall, where the bike goes straight up onto the cabin's rack.
    const off = kind === 'cable' ? 2 : kind === 'tbar' ? 5 : kind === 'gondola' ? 4.5 : 3.5;
    const load = kind === 'gondola' || kind === 'cable' ? 0 : 2.4, wide = kind === 'gondola' ? side + 1.25 : side;
    const downSide = kind === 'cable' ? 0.7 : -wide;   // a bike lift's rail is 35 cm to the right of the line: going down you ride its other side
    const place = (s, up, u) => { const [x, z] = frame(s.x, s.z, up ? u : -u, up ? wide : downSide); return { x, z }; };
    // Set down past the station you picked, going up or down, a mid station's too (Finn, 2026-12-22: "select which station you want to go to").
    for (const s of l.stops) s.off = { up: { ...place(s, true, off), heading: l.heading }, down: { ...place(s, false, off), heading: l.heading + Math.PI } };
    l.exit = { up: top.off.up, down: l.stops[0].off.down };
    l.boards = [true, false].flatMap(up => l.stops.filter(s => s.at !== (up ? 'to' : 'from')).map(s => ({ ...place(s, up, load), t: s.t + (kind === 'chair' ? (up ? load : -load) / len : 0), at: s.at, up, stop: s })));
  }
}

// The stations a ride from board `b` of lift `l` can get off at: those ahead of it the way it goes, the end of the line first.
export const stopsFrom = (l, b) => { const on = l.stops.filter(s => b.up ? s.t > b.stop.t : s.t < b.stop.t); return b.up ? on.reverse() : on; };

// A sprint's start line, crossed: from `a` to `b` passes over it (2.6 m either side), the way the sprint goes.
export function crossesStart(s, a, b) {
  const [x, z, x2, z2] = s.pts, len = Math.hypot(x2 - x, z2 - z) || 1, ux = (x2 - x) / len, uz = (z2 - z) / len;
  const was = (a.x - x) * ux + (a.z - z) * uz, now = (b.x - x) * ux + (b.z - z) * uz;
  return was < 0 && now >= 0 && Math.abs((b.x - x) * uz - (b.z - z) * ux) < 2.6;
}
// A sprint that starts in a lift's station got in the lift's way (Finn, 2026-12-22, at the Hollis Gondola: "I just want to do the
// gondola"): its start moves down its own trail until it is OFF_LIFT metres from every station and load line, its par worked out
// again. main.js calls it once the stations stand (layLifts), so nothing placed by a start moved.
export const OFF_LIFT = 16;
export function sprintsOffLifts() {
  const keep = LIFTS.flatMap(l => [...l.stops, ...l.boards]), moved = [];
  const clear = (x, z) => !blocked(x, z) && keep.every(q => Math.hypot(q.x - x, q.z - z) > OFF_LIFT);
  for (const s of SEGMENTS) if (!s.lap && !keep.every(q => Math.hypot(q.x - s.pts[0], q.z - s.pts[1]) > OFF_LIFT)) {
    let i = 0, cut = 0;
    while (i < s.pts.length - 4 && !clear(s.pts[i], s.pts[i + 1])) { cut += Math.hypot(s.pts[i + 2] - s.pts[i], s.pts[i + 3] - s.pts[i + 1]); i += 2; }
    if (s.length - cut < 150) continue;               // too little trail left
    s.pts = s.pts.slice(i); s.length -= cut; s.par = parFor(s.pts);
    moved.push({ name: s.name, cut });
  }
  // a mailbox left standing on a deck, where chairs swing through it, goes to the nearest clear ground beside it
  const inTheWay = (x, z) => [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([i, j]) => onDeck(x + i, z + j));
  for (const m of MAILBOXES) if (inTheWay(m.x, m.z)) search: for (let r = 1; r < 16; r++) for (let a = 0; a < 16; a++) {
    const x = m.x + r * Math.cos(a * Math.PI / 8), z = m.z + r * Math.sin(a * Math.PI / 8);
    if (!inTheWay(x, z) && !blocked(x, z, 0.8) && dry(x, z) && surfaceAt(x, z) === 'grass') { m.x = Math.round(x * 10) / 10; m.z = Math.round(z * 10) / 10; break search; }
  }
  return moved;
}

// ---- Flow zones under the lifts (Finn, 2026-12-20: "in the northern section of the map, there's a lot of like section under the
// chairlift that trails kind of crisscross underneath, and it would be fun to have kind of like little fun lappable jib sections ...
// flowy, chill kind of stuff ... some berms, some little jumps and rollers, things that are predictable, nothing too spammy ... a nice
// kind of variety"). A zone is a short groomed loop by a lift line, about 250 m round: a way down with banked turns, a set of rollers,
// a little table or a step-down, a berm round the bottom, and an easy way back up to the top to go again. It is timed as a lap.
// Laid by layFlow(), which main.js calls (and check.mjs) once every module has placed its things, so nothing placed anywhere moved:
// each loop is put where nothing is (no path, building, stash, venue, campsite, hub or rock in the way), its trees, bushes and plants
// are taken out, the ground along it is graded level across and smooth along (flowRaster, read by height()), and its berms and jumps
// are added. Every lap is ridden on the physics before it is kept. FLOW: { name, lift, x, z, loop: [[x, z]...] in the riding order,
// spur, berms, jumps, kit: the features in the order they come, lap: its timed segment }.
export const FLOW = [];
const FLOW_AREA = { fourwinds: { zones: 6, north: 1400 } };   // how many a map gets, north of z = north, by lifts whose middle is too
// Where they went, found by layFlow({ search: true }) (node tools/flowspots.mjs prints them): [x, z, shape, hand, turn].
const FLOW_SPOTS = {
  fourwinds: [[-320,-400,1,1,-1],[110,-200,0,1,2],[-860,-380,0,1,1],[-870,280,0,1,-1],[1260,-370,1,1,1],[-510,830,2,-1,-2]],
};
const FLOW_CELL = 1;                                           // metres a cell of a zone's ground raster
function flowGround(x, z, h) {
  for (const g of flowRaster) {
    if (x < g.x0 || x > g.x1 || z < g.z0 || z > g.z1) continue;
    const fx = (x - g.x0) / FLOW_CELL, fz = (z - g.z0) / FLOW_CELL, i = Math.min(g.nx - 2, Math.floor(fx)), j = Math.min(g.nz - 2, Math.floor(fz)), tx = fx - i, tz = fz - j, k = j * g.nx + i;
    const mix = a => (a[k] * (1 - tx) + a[k + 1] * tx) * (1 - tz) + (a[k + g.nx] * (1 - tx) + a[k + g.nx + 1] * tx) * tz;
    const w = mix(g.W);
    if (w > 0) h = h * (1 - w) + mix(g.A);
    for (const jm of g.jumps) if (Math.abs(x - jm[0]) < jm[3] && Math.abs(z - jm[1]) < jm[3]) h += jumpHeight(x, z, jm);
  }
  return h;
}
// The loop's shape in its own frame, drawn as a turtle walks it in steps of about 2 m: u down the hill from the top, v across. Down
// the first straight (a), out and back through an S (two bends of `s` radians, radius 12), down the second straight (b), round the
// bottom (a half circle of radius r), straight back up, and round the top (a half circle that closes the loop). hand -1 mirrors it.
// { pts: [[u, v]...], parts: { a, s1, s2, b, bottom, up, top: [first, last] point } } in the order ridden.
function flowShape({ a, b, s, r }, hand) {
  const pts = [], parts = {};
  let u = 0, v = 0, h = 0;                               // h: heading, 0 down the hill (+u), positive toward +v
  const go = (name, len, bend = 0) => {
    const n = Math.max(1, Math.round(len / 2)), from = pts.length;
    for (let i = 0; i < n; i++) {
      pts.push([u, v * hand]);
      if (bend) { const dh = bend / n, R = len / Math.abs(bend), h2 = h + dh; u += R * Math.sign(bend) * (Math.sin(h2) - Math.sin(h)) * 1; v += R * Math.sign(bend) * (Math.cos(h) - Math.cos(h2)); h = h2; }
      else { u += Math.cos(h) * len / n; v += Math.sin(h) * len / n; }
    }
    parts[name] = [from, pts.length - 1];
  };
  const R = 12, across = 2 * R * Math.sin(s), out = 2 * R * (1 - Math.cos(s)), top = r - out / 2;
  go('a', a); go('s1', R * s, s); go('s2', R * s, -s); go('b', b);
  go('bottom', Math.PI * r, -Math.PI); go('up', a + across + b); go('top', Math.PI * top, -Math.PI);
  return { pts, parts };
}
// Shapes to try, biggest first (laps of about 210, 190 and 175 m).
const FLOW_SHAPES = [{ a: 22, b: 26, s: 0.9, r: 14 }, { a: 20, b: 24, s: 0.8, r: 13 }, { a: 19, b: 21, s: 0.75, r: 12 }];
// The features (Finn: "a nice kind of variety ... over just doing one thing over and over again"): each zone has its own kit, laid
// in the order the straights come on the way down, and one for the way back up. Sizes are for the game's bike at 20-30 km/h: a roller
// 5.5 m long and half a metre high pumps; a table 10 m long and 0.75 m high is cleared at about 22 km/h and rolled at less.
const FLOW_KITS = [['rollers', 'table', null], ['table', 'step', 'pump'], ['doubles', 'table', 'pump'], ['rollers', 'step', null], ['table', 'rollers', 'pump'], ['step', 'doubles', null]];
const FLOW_PARTS = {   // [offset along, kind, length, height] from the group's middle, m
  rollers: [[-6, 'wave', 5, 0.5], [0, 'wave', 5, 0.5], [6, 'wave', 5, 0.5]],
  doubles: [[-3.5, 'wave', 5.5, 0.55], [3.5, 'wave', 5.5, 0.55]],
  table: [[0, 'table', 10, 0.75]],
  step: [[-3, 'drop', 8, 0.6]],                        // the edge is 4 m past the middle, the landing after it
  pump: [[-3.5, 'wave', 5, 0.3], [3.5, 'wave', 5, 0.3]],
};
// A bike ridden round a zone's loop by a steady hand: it looks 6 m ahead, pedals up to `pace` m/s (7.6: about 27 km/h) and eases
// off for the bends. { time, laps, worst: furthest off the line, crash, air: longest time off the ground, slowest } over `laps` laps.
export function rideFlow(loop, laps = 2, pace = 7.6) {
  const n = loop.length, world = { SURFACES, HALF, height, surfaceAt, blocked, bikeBlocked, rockUnder, bermLift };
  const head = i => { const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  const b = createBike(loop[0][0], loop[0][1], head(0), world);
  b.vx = Math.sin(b.heading) * 6; b.vz = Math.cos(b.heading) * 6;
  let at = 0, done = 0, t = 0, worst = 0, air = 0, longest = 0, crash = null, slowest = Infinity, lapAt = 0, times = [];
  const DT = 1 / 60;
  while (done < laps && t < 120 * laps) {
    let best = Infinity, k = at;
    for (let d = 0; d < 12; d++) { const i = (at + d) % n, e = Math.hypot(loop[i][0] - b.x, loop[i][1] - b.z); if (e < best) { best = e; k = i; } }
    if (k < at && at - k > n / 2) { done++; times.push(t - lapAt); lapAt = t; }
    at = k; worst = Math.max(worst, best);
    const ahead = loop[(at + 3) % n], want = Math.atan2(ahead[0] - b.x, ahead[1] - b.z), err = Math.atan2(Math.sin(want - b.heading), Math.cos(want - b.heading));
    let bend = 0;
    for (let d = 1; d < 8; d++) bend = Math.max(bend, Math.abs(Math.atan2(Math.sin(head((at + d + 1) % n) - head((at + d) % n)), Math.cos(head((at + d + 1) % n) - head((at + d) % n)))));
    const v = Math.hypot(b.vx, b.vz), top = bend > 0.12 ? Math.min(pace, 7) : pace;
    stepBike(b, { pedal: v < top ? 1 : 0, brake: v > top + 1.2 ? 0.5 : 0, steer: Math.max(-1, Math.min(1, -err * 2.5)) }, DT, world);
    if (b.crash && !crash) crash = b.crash;
    air = b.grounded ? 0 : air + DT; longest = Math.max(longest, air);
    if (t > 3) slowest = Math.min(slowest, v);
    t += DT;
  }
  return { time: times.length ? Math.min(...times) : Infinity, laps: times.length, worst, crash, air: longest, slowest };
}
let flowLaid = false;
export async function layFlow({ search = false } = {}) {
  const area = FLOW_AREA[MAP_ID];
  if (flowLaid || !area) return FLOW;
  flowLaid = true;
  const [V, C, Hg] = await Promise.all([import('./venues.js'), import('./camp.js'), import('./hangouts.js')]);
  // Everything a zone must keep clear of: [x, z, metres].
  const at = o => o == null ? null : Array.isArray(o) ? [o[0], o[1]] : typeof o.x === 'number' ? [o.x, o.z] : null;
  const keep = [];
  const add = (list, r) => { for (const o of list || []) { const p = at(o); if (p && isFinite(p[0])) keep.push([p[0], p[1], typeof r === 'function' ? r(o) : r]); } };
  add(BUILDINGS, b => Math.hypot(b.w, b.d) / 2 + 10); add(WORKSHOPS, 30); add([SPAWN], 80); add(STASHES, 8); add(PLATES, 6); add(DROP_SPOTS, 8); add(WEEDS, 6);
  add(SIGHTS, 14); add(SUMMITS, 15); add(LOOP, 20); add(GLIDERS, 25); add([HELIPAD, RULER, STORE, POST, BAR], 40); add(MAILBOXES, 6);
  add(DEADFALL, 12); add(MUD, m => m.r + 4); add(DIGS, 20); add(BERM_SPOTS, 22); add(ROLL_SPOTS, 22); add(JUMPS, j => j[3] / 2 + 8); add(ROLLERS, 10);
  add(LIFTS.flatMap(l => l.stops || [l.from, l.to, ...(l.mid ? [l.mid] : [])]), 30); add(LIFTS.flatMap(l => l.towers || []), 6);   // stations and towers as layLifts set them add(FERRIES.flatMap(f => [f.a, f.b]), 30); add(BRIDGES.flatMap(b => [b.a, b.b]), 15);
  add(SKINNIES.map(s => [s.a[0] + Math.sin(s.heading) * s.len / 2, s.a[1] + Math.cos(s.heading) * s.len / 2, s.len]), s => s[2] / 2 + 12);
  for (const b of BERMS) for (let i = 0; i < b.p.length; i += 2) keep.push([b.p[i], b.p[i + 1], 7]);   // (caps and litter may lie on a zone: they are drawn on the ground as it is)
  for (const c of V.COURSES) for (const h of c.holes) { keep.push([...h.tee, 12], [...h.basket, 12]); const m = 6; for (let s = 1; s < m; s++) keep.push([h.tee[0] + (h.basket[0] - h.tee[0]) * s / m, h.tee[1] + (h.basket[1] - h.tee[1]) * s / m, 8]); }
  for (const r of [...V.WILD_RANGES, V.RANGE]) if (r) { add([r.mat], 15); for (const c of r.cans || []) keep.push([c[0], c[2], 8]); }
  add([V.KENDAMA, V.CAFE, V.STATION], 40); add(V.LOST, 6); add(C.CAMPSITES, 25); add(Hg.HUBS, 25); add(Hg.WOODS, 20);
  if (V.MINIGOLF) keep.push([V.MINIGOLF.x, V.MINIGOLF.z, Math.hypot(V.MINIGOLF.width || 40, V.MINIGOLF.length || 40) / 2 + 10]);
  const keepTiles = tiles(keep, k => k[2]);
  const kept = (x, z) => (keepTiles.get(tile(x, z)) || NONE).every(k => Math.hypot(k[0] - x, k[1] - z) > k[2]);
  const open = (x, z) => { const s = surfaceAt(x, z); return (s === 'grass' || s === 'sparse') && !onBridge(x, z, 3) && !onSkinny(x, z, 3); };
  const smooth = (h, reach, closed) => {   // a moving average along the line, a few times over
    let out = h;
    for (let pass = 0; pass < 3; pass++) out = out.map((_, i) => { let s = 0, n = 0; for (let d = -reach; d <= reach; d++) { const k = closed ? (i + d + out.length) % out.length : Math.max(0, Math.min(out.length - 1, i + d)); s += out[k]; n++; } return s / n; });
    return out;
  };
  const trial = (cx, cz, lift, shape, hand, rot) => {
    const no = () => null;   // (why it was turned down: handy to count when tuning)
    // The fall line here, turned by `rot` so the loop's legs run at an easy grade.
    const gx = (height(cx + 12, cz) - height(cx - 12, cz)) / 24, gz = (height(cx, cz + 12) - height(cx, cz - 12)) / 24, s = Math.hypot(gx, gz);
    const down = s > 0.01 ? Math.atan2(-gx, -gz) : Math.atan2(lift.to[0] - lift.from[0], lift.to[1] - lift.from[1]) + Math.PI / 2;
    const turnBy = Math.abs(rot) > 1 ? Math.PI / 2 * Math.sign(rot) : s > 0.07 ? Math.min(1.2, Math.acos(Math.min(1, 0.065 / s))) * rot : 0, a = down + turnBy, fu = [Math.sin(a), Math.cos(a)], fv = [-Math.cos(a), Math.sin(a)];
    if (s > 0.4) return no('steep');
    const L = shape.a + shape.b + 2 * 12 * Math.sin(shape.s), ox = cx - fu[0] * L / 2, oz = cz - fu[1] * L / 2, { pts, parts } = flowShape(shape, hand);
    const loop = pts.map(([u, v]) => [ox + fu[0] * u + fv[0] * v, oz + fu[1] * u + fv[1] * v]);
    if (loop.some(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) > HALF - 40)) return no('edge');
    // Coarse first (every fourth point), then every point: the line keeps clear of everything placed, and stays on open
    // ground, but may cross a dirt or gravel trail (twice at most: a trail crossing is a way in).
    const cross = new Uint8Array(loop.length);
    for (const step of [4, 1]) {
      let crossings = 0, was = false;
      for (let i = 0; i < loop.length; i += step) {
        const [x, z] = loop[i];
        if (!kept(x, z)) return no('kept');
        const sf = surfaceAt(x, z), trail = sf === 'dirt' || sf === 'gravel';
        if (!trail && !open(x, z)) return no(sf);
        if (step === 1) { if (trail && !was) crossings++; was = trail; if (trail) for (let d = -3; d <= 3; d++) cross[(i + d + loop.length) % loop.length] = 1; }
      }
      if (crossings > 2) return no('crossings');
    }
    for (let i = 0; i < parts.up[0] + 2; i++) if (cross[i]) return no('crossed');   // a trail may cross only the way back up, not a bend or the way down
    for (let i = parts.up[1] - 1; i < loop.length; i++) if (cross[i]) return no('crossed');
    const raw = loop.map(p => height(...p)), T = smooth(raw, 4, true);
    let cut = 0, grade = 0;
    for (let i = 0; i < loop.length; i++) { cut = Math.max(cut, Math.abs(T[i] - raw[i])); grade = Math.max(grade, Math.abs(T[(i + 1) % T.length] - T[i]) / 2); }
    if (cut > 2 || grade > 0.12) return no(cut > 2 ? 'cut' : 'grade');
    if (T[parts.b[1]] > T[parts.a[0]] - 0.5) return no('uphill');   // the way down goes down
    for (let i = 0; i < loop.length; i++) if (cross[i] && Math.abs(T[i] - raw[i]) > 0.35) return no('crossing cut');
    // The way in: a short spur to the nearest trail with a name.
    let spur = null, sl = cross.some(c => c) ? 0 : Infinity;
    const onto = [];                                     // it leaves from a straight, never a bend
    for (const k of ['a', 'up']) for (let i = parts[k][0] + 3; i <= parts[k][1] - 3; i++) onto.push(i);
    for (const i of sl > 0 ? onto : []) {
      const [d, p, k] = nearestPath(...loop[i], q => q.name && q.surface !== 'road');
      if (!p || d - p.half > 28 || d >= sl) continue;
      const end = [p.pts[k], p.pts[k + 1]], len = Math.hypot(end[0] - loop[i][0], end[1] - loop[i][1]), steps = Math.max(2, Math.ceil(len / 2));
      const line = Array.from({ length: steps + 1 }, (_, s) => [loop[i][0] + (end[0] - loop[i][0]) * s / steps, loop[i][1] + (end[1] - loop[i][1]) * s / steps]);
      if (line.some(([x, z], s) => s < steps - 1 && (!kept(x, z) || !['grass', 'sparse', 'dirt', 'gravel'].includes(surfaceAt(x, z))))) continue;
      if (Math.abs(height(...end) - T[i]) / len > 0.16) continue;
      spur = { from: i, line, trail: p.name }; sl = d;
    }
    if (!spur && !cross.some(c => c)) return no('spur');
    const near = new Set();
    for (const p of PATHS) if (p.name && boxGap(p, cx, cz) < 70) for (let k = 0; k < p.pts.length; k += 2) if (Math.hypot(p.pts[k] - cx, p.pts[k + 1] - cz) < 70) { near.add(p.name); break; }
    const toLift = Math.abs(((cx - lift.from[0]) * (lift.to[1] - lift.from[1]) - (cz - lift.from[1]) * (lift.to[0] - lift.from[0])) / Math.hypot(lift.to[0] - lift.from[0], lift.to[1] - lift.from[1]));
    return { spot: [Math.round(cx), Math.round(cz), FLOW_SHAPES.indexOf(shape), hand, rot], lift, loop, parts, raw, T, spur, cross, score: near.size * 4 - toLift * 0.15 - sl * 0.3 - Math.abs(s - 0.07) * 40, x: cx, z: cz };
  };
  // Every 20 m within 220 m of a lift's line (its nearest), on the gentler ground there: the north's rows are pitches of 30-45% with
  // benches and hollows between, and a loop wants a bench.
  const lifts = LIFTS.filter(l => (l.from[1] + l.to[1]) / 2 < area.north), found = [];
  const lineGap = (l, x, z) => {
    const dx = l.to[0] - l.from[0], dz = l.to[1] - l.from[1], L2 = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - l.from[0]) * dx + (z - l.from[1]) * dz) / L2));
    return Math.hypot(x - l.from[0] - dx * t, z - l.from[1] - dz * t);
  };
  const nearest = (x, z) => { let lift = null, gap = 220; for (const l of lifts) { const d = lineGap(l, x, z); if (d < gap) { gap = d; lift = l; } } return [lift, gap]; };
  const look = (gx, gz) => {
    const [lift, gap] = nearest(gx, gz);
    if (!lift) return;
    const sx = (height(gx + 12, gz) - height(gx - 12, gz)) / 24, sz = (height(gx, gz + 12) - height(gx, gz - 12)) / 24;
    if (Math.hypot(sx, sz) > 0.22) return;
    for (const shape of FLOW_SHAPES) for (const hand of [1, -1]) for (const rot of [1, -1, 2, -2]) {
      const r = trial(gx, gz, lift, shape, hand, rot);
      if (r) { r.score -= gap * 0.05 - shape.a * 0.3; found.push(r); }
    }
  };
  // The spots found for this map are kept below (FLOW_SPOTS), so a load only checks each one; if the land has changed under one, the
  // ground within 60 m of it is searched again. With none kept (a new map, or search: true), the whole north is searched (some seconds).
  const stored = !search && FLOW_SPOTS[MAP_ID];
  if (stored) for (const [x, z, k, hand, rot] of stored) {
    const [lift] = nearest(x, z), r = lift && trial(x, z, lift, FLOW_SHAPES[k], hand, rot);
    if (r) { r.score = Infinity; found.push(r); continue; }
    const before = found.length;
    for (let dx = -60; dx <= 60; dx += 10) for (let dz = -60; dz <= 60; dz += 10) look(x + dx, z + dz);
    for (let i = before; i < found.length; i++) found[i].score += 1e6;   // still before any found by a whole search
  }
  else for (let gx = -HALF + 60; gx < HALF - 60; gx += 10) for (let gz = -HALF + 60; gz < area.north; gz += 10) look(gx, gz);
  found.sort((a, b) => b.score - a.score);
  for (const z of found) {
    if (FLOW.length >= area.zones || FLOW.some(f => f.lift === z.lift.name || Math.hypot(f.x - z.spot[0], f.z - z.spot[1]) < 280)) continue;   // one a lift, 280 m apart
    z.x = z.spot[0]; z.z = z.spot[1];
    const built = buildFlow(z, FLOW.length);
    if (built) FLOW.push(built);
  }
  return FLOW;
}
// Lays one zone found by layFlow: the ground, the berms and jumps, the dirt, the trees out, the path and the lap.
function buildFlow({ spot, lift, loop, parts, T, spur, cross, x, z }, nth) {
  const n = loop.length, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const head = i => { const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  // A berm round each bend: the S's two, the bottom's and the top's, starting and ending two points (4 m) beyond it. Heading grows
  // turning left, so a left turn's outside is on the right (side 1), as in bikepark.mjs.
  const berms = [];
  for (const [name, h] of [['s1', 1.0], ['s2', 1.0], ['bottom', 1.2], ['top', 1.1]]) {
    const [i0, i1] = parts[name], pts = [], sg = Math.sign(wrap(head(i1) - head(i0)));
    for (let i = i0 - 2; i <= i1 + 2; i++) pts.push(loop[(i + n) % n]);
    berms.push(bank(sg > 0 ? 1 : -1, h, pts));
  }
  // The features: the zone's kit on the two straights down and the way back up, kept 4 m off the bends and off any trail crossing.
  const kit = FLOW_KITS[nth % FLOW_KITS.length], jumps = [], laid = [];
  const fit = (name, [i0, i1]) => {
    const f = FLOW_PARTS[name], lo = Math.min(...f.map(q => q[0] - q[2] / 2)), hi = Math.max(...f.map(q => q[0] + q[2] / 2)) + (name === 'step' ? 3 : 0);   // the group's ends, m from its middle
    for (const shift of [0, 1, -1, 2, -2, 3, -3]) {
      const mid = Math.round((i0 + i1) / 2) + shift;
      if ((mid - i0) * 2 + lo < 2.5 || (i1 - mid) * 2 - hi < 2.5) continue;
      let clear = true;
      for (let k = mid + Math.floor(lo / 2) - 2; k <= mid + Math.ceil(hi / 2) + 2 && clear; k++) clear = !cross[(k + n) % n];
      if (!clear) continue;
      for (const [off, kind, len, h] of f) {
        const k = (mid + Math.round(off / 2) + n) % n;
        jumps.push([+loop[k][0].toFixed(2), +loop[k][1].toFixed(2), +head(k).toFixed(3), len, h, kind, 0.9]);
      }
      laid.push(name);
      return true;
    }
    return false;
  };
  // Where the kit's own pick has no room, the next that fits and isn't already in the zone; the way up only ever gets a pump.
  for (const [part, name] of [['a', kit[0]], ['b', kit[1]]]) [name, 'table', 'doubles', 'step', 'rollers'].filter(q => !laid.includes(q)).some(q => fit(q, parts[part]));
  if (kit[2]) fit('pump', parts.up);
  // The ground: within 2.2 m of the line it is the line's own smoothed height (level across), easing back to the land by 5 m.
  // (The berms' own lift is taken off the line's height, so the line rides the smooth profile and only the bank stands up beside it.)
  for (const b of berms) addBerm(b);
  const lines = [{ pts: loop, T: T.map((t, i) => t - bermLift(...loop[i])), closed: true }];
  if (spur) {                                           // the spur runs evenly from the loop's height to the trail's
    const m = spur.line.length - 1, from = T[spur.from], to = height(...spur.line[m]);
    lines.push({ pts: spur.line, T: spur.line.map((_, k) => from + (to - from) * ease(k / m)), closed: false, spur: true });
  }
  const all = [...loop, ...(spur ? spur.line : [])], xs = all.map(p => p[0]), zs = all.map(p => p[1]);
  const g = { x0: Math.floor(Math.min(...xs) - 8), z0: Math.floor(Math.min(...zs) - 8), x1: Math.ceil(Math.max(...xs) + 8), z1: Math.ceil(Math.max(...zs) + 8), jumps };
  g.nx = Math.round((g.x1 - g.x0) / FLOW_CELL) + 1; g.nz = Math.round((g.z1 - g.z0) / FLOW_CELL) + 1;
  g.W = new Float32Array(g.nx * g.nz); g.A = new Float32Array(g.nx * g.nz);
  const D = new Float32Array(g.nx * g.nz).fill(Infinity), HT = new Float32Array(g.nx * g.nz);   // how far to the line, and its height there
  for (const { pts, T: th, closed, spur: aside } of lines) for (let k = 0, m = closed ? pts.length : pts.length - 1; k < m; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % pts.length], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - 6 - g.x0) / FLOW_CELL)), i1 = Math.min(g.nx - 1, Math.ceil((Math.max(ax, bx) + 6 - g.x0) / FLOW_CELL));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - 6 - g.z0) / FLOW_CELL)), j1 = Math.min(g.nz - 1, Math.ceil((Math.max(az, bz) + 6 - g.z0) / FLOW_CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = g.x0 + i * FLOW_CELL, pz = g.z0 + j * FLOW_CELL, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L2)), d = Math.hypot(px - ax - dx * t, pz - az - dz * t) + (aside ? 0.5 : 0), c = j * g.nx + i;   // (the loop wins where the spur meets it)
      if (d < D[c]) { D[c] = d; HT[c] = th[k] + (th[(k + 1) % th.length] - th[k]) * t; }
    }
  }
  for (let c = 0; c < D.length; c++) { const d = D[c], w = d < 2.2 ? 1 : d < 5 ? ease(1 - (d - 2.2) / 2.8) : 0; g.W[c] = w; g.A[c] = w * HT[c]; }
  flowRaster.push(g);
  // Dirt on the line, no trees beside it; the trees, bushes and plants that stood there go.
  const dirt = NAMES.indexOf('dirt');
  for (const { pts, closed } of lines) for (let k = 0, m = closed ? pts.length : pts.length - 1; k < m; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % pts.length];
    for (let s = 0; s <= 4; s++) {
      const px = ax + (bx - ax) * s / 4, pz = az + (bz - az) * s / 4, r0 = 0.75;
      for (let cz = pz - r0; cz <= pz + r0; cz += 0.5) for (let cx = px - r0; cx <= px + r0; cx += 0.5) if (inside(cx, cz) && Math.hypot(cx - px, cz - pz) <= r0 && grid[cell(cx, cz)] < WATER0 && (grid[cell(cx, cz)] === 0 || NAMES[grid[cell(cx, cz)]] === 'sparse')) grid[cell(cx, cz)] = dirt;
      stamp(keepClear, px, pz, 4, 1);
    }
  }
  const near = (px, pz, r) => { const i = Math.round((px - g.x0) / FLOW_CELL), j = Math.round((pz - g.z0) / FLOW_CELL); return i >= 0 && j >= 0 && i < g.nx && j < g.nz && D[j * g.nx + i] < r; };
  const squares = map => { const out = []; for (let bx = Math.floor(g.x0 / BUCKET); bx <= Math.floor(g.x1 / BUCKET); bx++) for (let bz = Math.floor(g.z0 / BUCKET); bz <= Math.floor(g.z1 / BUCKET); bz++) { const k = bx * 8192 + bz; if (map.has(k)) out.push([k, map.get(k)]); } return out; };
  for (let i = TREES.length; i--;) if (near(TREES[i][0], TREES[i][1], 4.5)) TREES.splice(i, 1);
  for (const list of [BUSHES, PLANTS, ROCKS, LOGS]) for (let i = list.length; i--;) if (near(list[i][0], list[i][1], 3 + (list === ROCKS ? list[i][2] : 0))) list.splice(i, 1);
  for (let i = ROOTS.length; i--;) if (near((ROOTS[i][0] + ROOTS[i][2]) / 2, (ROOTS[i][1] + ROOTS[i][3]) / 2, 3)) ROOTS.splice(i, 1);
  // ...and out of the bike's way: trunks within 4.5 m, rocks and logs within 3 m (their squares only).
  const out = s => s[3] === Infinity ? near(s[0], s[1], 4.5) : near(s[0], s[1], 3 + s[2]);
  for (const map of [buckets, rideBuckets, bumps]) for (const [k, list] of squares(map)) if (list.some(out)) map.set(k, list.filter(s => !out(s)));
  for (const [k, list] of squares(roots)) if (list.some(r => near((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 3))) roots.set(k, list.filter(r => !near((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 3)));
  // Named for its lift, or (when that is taken) for the trail that leads in: the Spiegelsee Flow, the Grünsee Flow.
  const ci = cross.findIndex(c => c), trail = spur ? spur.trail : ci >= 0 ? (nearestPath(...loop[ci], q => q.name)[1]?.name || '') : '';
  let name = `${lift.name.replace(/ (Chair|Gondola)$/, '')} Flow`;
  if (FLOW.some(f => f.name === name)) name = `${trail.replace(/ (Loop|Trail|Road|Way|Spur|Walk)$/, '') || 'North'} Flow`;
  if (FLOW.some(f => f.name === name)) name = `${name} ${FLOW.length + 1}`;
  for (const { pts, closed } of lines) {
    const p = { name, surface: 'dirt', half: 1.1, pts: [...pts, ...(closed ? [pts[0]] : [])].flat().map(v => +v.toFixed(2)), groomed: true, flow: true };
    PATHS.push(p);
    let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
    for (let i = 0; i < p.pts.length; i += 2) { bx0 = Math.min(bx0, p.pts[i]); bx1 = Math.max(bx1, p.pts[i]); bz0 = Math.min(bz0, p.pts[i + 1]); bz1 = Math.max(bz1, p.pts[i + 1]); }
    BOXES.set(p, [bx0, bz0, bx1, bz1]);
    indexPath(p);
  }
  // Ridden round once by a steady hand: it must get round clean, close to the line. That lap, plus a tenth, is par.
  const ride = rideFlow(loop, 1);
  if (!ride.laps || ride.crash || ride.worst > 3) {
    console.warn(`flow zone ${name} not kept: ${ride.crash || `${ride.laps} laps, ${ride.worst.toFixed(1)} m off`}`);
  }
  const lapPts = [...loop, loop[0]].flat(), length = loop.length * 2;
  const lap = { name: `${name} lap`, pts: lapPts, length, par: Math.round(ride.time * 1.1 * 10) / 10, lap: true };
  SEGMENTS.push(lap);
  return { name, lift: lift.name, x, z, spot, loop, spur: spur ? spur.line : null, trail, berms, jumps, kit: laid, lap, ride };
}
// A berm laid after load, looked up by square like the map's own.
function addBerm(b) {
  tileBerm(b);
}

// ---- Footbridges and missing links (Finn, 2026-12-20: "audits of 4 winds just to make 4 winds like the best thing ever") ----
// A made-up map's router cuts a trail where it meets a stream: only roads got bridges, so a singletrack ended on one bank and
// began again on the other, and riding it meant wading 6 to 24 m of water at a walk (eleven places on Four Winds). And a trail
// routed round a pond could join nothing at all (Lily Pond Loop). Called once everything is placed (main.js after layFlow,
// check.mjs), so nothing placed moved:
//   a footbridge (BRIDGES, style 'foot': a plank deck and rails, 2.6 m wide) wherever a named trail's end looks across water
//   at another trail's end within 34 m, or at another trail within 36 m. Its ends step back along the trails a few metres
//   when that makes the deck less steep. The trail carries on over it (a piece of path, dirt on the map).
//   a link (a plain dirt trail, no grading) from a trail of 150 m or more that joins nothing to the nearest path within
//   60 m over dry open ground.
export const LINKS = [];
let footLaid = false;
// Takes out what stands within r of each new line [ax, az, bx, bz, r] laid after the world was made (a footbridge, a link, a late
// trail): trees, bushes, plants, rocks, logs and roots, from the lists that are drawn and from the bike's collision squares.
function clearLines(lines) {
  if (!lines.length) return;
  const squares = new Map();                           // the collision squares within reach of a line, and which lines: nothing else is looked at twice
  const box = [Infinity, Infinity, -Infinity, -Infinity];   // round all of it: nearly every tree on the island is outside
  for (const line of lines) {
    const [ax, az, bx, bz, r] = line, x0 = Math.min(ax, bx) - r - 3, z0 = Math.min(az, bz) - r - 3, x1 = Math.max(ax, bx) + r + 3 + BUCKET, z1 = Math.max(az, bz) + r + 3 + BUCKET;
    box[0] = Math.min(box[0], x0 - BUCKET); box[1] = Math.min(box[1], z0 - BUCKET); box[2] = Math.max(box[2], x1 + BUCKET); box[3] = Math.max(box[3], z1 + BUCKET);
    for (let x = x0; x <= x1; x += BUCKET) for (let z = z0; z <= z1; z += BUCKET) { const k = bucket(x, z), by = squares.get(k); if (!by) squares.set(k, [line]); else if (by.at(-1) !== line) by.push(line); }
  }
  const near = (x, z, more = 0) => x > box[0] && x < box[2] && z > box[1] && z < box[3] && squares.has(bucket(x, z)) && (more > 3 ? lines : squares.get(bucket(x, z))).some(([ax, az, bx, bz, r]) => {
    const by = r + more;
    if (x < Math.min(ax, bx) - by || x > Math.max(ax, bx) + by || z < Math.min(az, bz) - by || z > Math.max(az, bz) + by) return false;
    const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len, t = Math.max(0, Math.min(len, (x - ax) * ux + (z - az) * uz));
    return Math.hypot(x - ax - ux * t, z - az - uz * t) < by;
  });
  dropTrees((x, z) => near(x, z));
  for (const list of [BUSHES, PLANTS, ROCKS, LOGS]) for (let i = list.length; i--;) if (near(list[i][0], list[i][1], list === ROCKS ? list[i][2] : 0)) list.splice(i, 1);
  for (let i = ROOTS.length; i--;) if (near((ROOTS[i][0] + ROOTS[i][2]) / 2, (ROOTS[i][1] + ROOTS[i][3]) / 2)) ROOTS.splice(i, 1);
  const out = s => s[3] !== Infinity && near(s[0], s[1], s[2]);
  for (const map of [buckets, rideBuckets, bumps]) for (const k of squares.keys()) { const list = map.get(k); if (list && list.some(out)) map.set(k, list.filter(s => !out(s))); }
  for (const k of squares.keys()) { const list = roots.get(k); if (list) roots.set(k, list.filter(q => !near((q[0] + q[2]) / 2, (q[1] + q[3]) / 2))); }
}

// Late trails (Finn, 2026-12-21, from the audit of Four Winds: the Kasumi Chair set you down 84 m up with only the gravel road to
// come down by): trails routed offline by tools/latetrail.mjs (and tools/windtrail.mjs) and laid here at load, once every module has placed its things, so
// nothing placed moved. main.js and check.mjs call this before benchTrails, so a late trail is benched like any other. The tool
// keeps the line off water, buildings, stations, flow zones, the games and everything there is to find; where it crosses another
// path that path's surface stays. Trees, plants, rocks and roots on the line go.
const LATE_TRAILS = {
  // High Flange's ways down from its three newest chairs (Finn, 2026-12-27: "more trails, more chairlifts"), routed by tools/latetrail.mjs with EVEN and HERE, clear of the roads in toproads.js. `after`: the boxes, rails and
  // links that were there when they came keep where they were, as if these trails and their chairs were not there.
  highflange: [
    { name: 'Skip Tooth', newer: true, after: true, surface: 'dirt', half: 0.75, pts: [98.7, -631.6, 95.9, -632.6, 93.0, -633.1, 90.0, -633.0, 87.2, -631.9, 84.4, -630.8, 81.6, -629.7, 78.8, -628.9, 75.8, -628.4, 72.8, -628.3, 69.8, -628.6, 66.9, -629.0, 63.9, -629.8, 61.1, -630.6, 58.2, -631.6, 55.5, -632.7, 52.7, -633.9, 50.1, -635.4, 47.6, -637.0, 45.1, -638.7, 42.8, -640.6, 40.6, -642.6, 38.5, -644.8, 36.6, -647.1, 34.9, -649.6, 33.2, -652.1, 31.3, -654.4, 29.2, -656.5, 26.9, -658.4, 24.3, -659.9, 21.5, -661.0, 18.6, -661.9, 15.7, -662.7, 12.8, -663.4, 9.9, -664.0, 6.9, -664.6, 4.0, -665.2, 1.1, -665.9, -1.8, -666.6, -4.7, -667.5, -7.5, -668.4, -10.3, -669.6, -13.1, -670.6, -16.0, -671.3, -19.0, -671.7, -22.0, -671.9, -25.0, -672.0, -28.0, -672.0, -31.0, -672.0, -34.0, -671.8, -37.0, -671.7, -40.0, -671.4, -43.0, -671.1, -45.9, -670.6, -48.9, -670.2, -51.8, -669.6, -54.8, -669.0, -57.7, -668.2, -60.5, -667.3, -63.3, -666.2, -66.0, -665.0, -68.7, -663.6, -71.3, -662.1, -73.8, -660.4, -76.2, -658.6, -78.6, -656.8, -81.0, -655.1, -83.5, -653.4, -86.0, -651.8, -88.6, -650.2, -91.3, -648.9, -93.9, -647.5, -96.6, -646.2, -99.3, -644.8, -102.0, -643.5, -104.7, -642.2, -107.4, -640.8, -110.0, -639.5, -112.7, -638.1, -115.4, -636.8, -118.1, -635.5, -120.8, -634.1, -123.6, -633.0, -126.5, -632.3, -129.5, -632.0, -132.4, -632.1, -135.4, -632.7, -138.2, -633.7, -140.9, -635.0, -143.4, -636.7, -145.5, -638.8, -147.5, -641.1, -149.3, -643.4, -151.0, -645.9, -152.4, -648.5, -153.7, -651.3, -154.6, -654.1, -155.0, -657.1, -154.6, -660.0, -153.7, -662.9, -152.4, -665.6, -150.9, -668.2, -149.2, -670.7, -147.5, -673.1, -145.8, -675.6, -144.1, -678.0, -142.3, -680.5, -140.5, -682.9, -138.8, -685.3, -137.0, -687.7, -135.1, -690.1, -133.2, -692.4, -131.2, -694.6, -129.0, -696.7, -126.8, -698.7, -124.5, -700.6, -122.0, -702.3, -119.5, -703.9, -116.8, -705.3, -114.1, -706.5, -111.3, -707.6, -108.5, -708.6, -105.6, -709.4, -102.7, -710.1, -99.7, -710.8, -96.8, -711.5, -93.9, -712.3, -91.0, -713.0, -88.1, -713.7, -85.2, -714.5, -82.3, -715.2, -79.4, -716.1, -76.6, -717.2, -73.9, -718.4, -71.2, -719.8, -68.6, -721.3, -66.1, -722.9, -63.5, -724.3, -60.8, -725.6, -58.0, -726.7, -55.1, -727.6, -52.2, -728.4, -49.3, -729.1, -46.4, -729.7, -43.4, -730.3, -40.5, -730.9, -37.5, -731.5, -34.6, -732.1, -31.7, -732.7, -28.7, -733.3, -25.8, -733.8, -22.8, -734.4, -19.9, -735.0, -17.0, -735.6, -14.0, -736.2, -11.1, -736.8, -8.1, -737.4, -5.2, -738.0, -2.2, -738.6, 0.7, -739.1, 3.6, -739.7, 6.6, -740.3, 9.5, -740.9, 12.5, -741.5, 15.4, -742.1, 18.3, -742.7, 21.3, -743.3, 24.2, -743.8, 27.2, -744.4, 30.1, -745.0, 33.1, -745.5, 36.0, -745.9, 39.0, -746.3, 42.0, -746.6, 45.0, -746.8, 48.0, -746.9, 51.0, -747.0, 54.0, -747.0, 57.0, -747.0, 60.0, -747.0, 63.0, -747.0, 66.0, -747.0, 69.0, -747.0, 72.0, -747.0, 75.0, -747.0, 78.0, -747.0, 81.0, -747.0, 84.0, -747.0, 87.0, -747.0, 90.0, -747.0, 93.0, -746.9, 96.0, -746.7, 99.0, -746.5, 102.0, -746.2, 104.9, -745.8, 107.9, -745.3, 110.9, -744.8, 113.8, -744.2, 116.7, -743.7, 119.7, -743.3, 122.7, -742.9, 125.7, -742.6, 128.7, -742.3, 131.7, -742.1, 134.7, -742.0, 137.7, -742.0, 140.7, -742.0, 143.7, -742.0, 146.7, -742.0, 149.7, -742.0, 152.7, -742.0, 155.7, -742.0, 158.6, -741.8, 161.6, -741.4, 164.6, -741.0, 167.5, -740.4, 170.5, -739.9, 173.4, -739.3, 176.4, -738.7, 179.3, -738.1, 182.3, -737.5, 185.2, -737.0, 188.1, -736.4, 191.1, -735.8, 194.0, -735.2, 197.0, -734.6, 199.9, -734.0, 202.8, -733.4, 205.8, -732.8, 208.7, -732.1, 211.6, -731.5, 214.6, -730.8, 217.5, -730.1, 220.4, -729.4, 223.3, -728.7, 226.2, -727.9, 229.1, -727.2, 232.0, -726.5, 234.9, -725.8, 237.9, -725.0, 240.8, -724.3, 243.7, -723.6, 246.6, -722.9, 249.5, -722.1, 252.4, -721.4, 255.3, -720.7, 258.2, -719.9, 261.1, -719.2, 264.0, -718.5, 266.9, -717.7, 269.8, -716.9, 272.7, -716.0, 275.6, -715.1, 278.4, -714.2, 281.2, -713.2, 284.0, -712.1, 286.8, -711.0, 289.5, -709.7, 292.2, -708.4, 294.9, -707.0, 297.6, -705.7, 300.3, -704.4, 303.0, -703.0, 305.6, -701.7, 308.3, -700.3, 311.0, -699.0, 313.7, -697.7, 316.4, -696.3, 319.1, -695.0, 321.7, -693.6, 324.4, -692.3, 327.1, -690.9, 329.8, -689.6, 332.5, -688.3, 335.2, -686.9, 337.8, -685.6, 340.5, -684.2, 343.2, -682.9, 345.9, -681.6, 348.6, -680.2, 351.3, -678.9, 353.9, -677.5, 356.6, -676.2, 359.3, -674.8, 362.0, -673.5, 364.7, -672.2, 367.4, -670.8, 370.0, -669.5, 372.7, -668.1, 375.4, -666.8, 378.1, -665.5, 380.8, -664.1, 383.5, -662.8, 386.1, -661.4, 388.8, -660.1, 391.5, -658.7, 394.2, -657.4, 396.9, -656.1, 399.6, -654.7, 402.2, -653.4, 404.9, -652.0, 407.6, -650.7, 410.3, -649.4, 413.0, -648.0, 415.7, -646.7, 418.3, -645.3, 421.0, -644.0, 423.7, -642.5, 426.2, -641.0, 428.8, -639.4, 431.3, -637.8, 433.8, -636.1, 436.2, -634.4, 438.6, -632.5, 440.9, -630.6, 443.2, -628.6, 445.4, -626.6, 447.5, -624.5, 449.6, -622.4, 451.7, -620.3, 453.9, -618.1, 456.0, -616.0, 458.1, -613.9, 460.2, -611.8, 462.3, -609.6, 464.3, -607.4, 466.2, -605.1, 468.1, -602.7, 469.9, -600.4, 471.8, -598.0, 473.6, -595.6, 475.4, -593.2, 477.1, -590.7, 478.9, -588.3, 480.6, -585.9, 482.3, -583.4, 484.0, -580.9, 485.7, -578.4, 487.3, -575.9, 488.9, -573.4, 490.5, -570.8, 491.9, -568.2, 493.3, -565.5, 494.6, -562.8, 495.9, -560.1, 497.3, -557.4, 498.7, -554.8, 500.3, -552.2, 501.9, -549.7, 503.6, -547.3, 505.4, -544.8, 507.2, -542.4, 509.0, -540.0, 510.8, -537.7, 512.7, -535.3, 514.6, -533.0, 516.5, -530.7, 518.5, -528.5, 520.6, -526.4, 522.8, -524.2, 524.9, -522.1, 527.0, -520.0, 529.1, -517.9, 531.2, -515.8, 533.4, -513.6, 535.5, -511.5, 537.6, -509.4, 539.7, -507.3, 541.9, -505.1, 544.0, -503.0, 546.1, -500.9, 548.1, -498.7, 550.1, -496.4, 552.0, -494.1, 553.9, -491.8, 555.7, -489.4, 557.5, -487.0, 559.3, -484.6, 561.1, -482.2, 562.9, -479.8, 564.6, -477.3, 566.3, -474.9, 568.0, -472.4, 569.7, -469.9, 571.4, -467.4, 573.1, -464.9, 574.7, -462.4, 576.4, -459.9, 578.0, -457.4, 579.7, -454.9, 581.4, -452.4, 583.0, -449.9, 584.5, -447.3, 586.0, -444.8, 587.4, -442.1, 588.8, -439.4, 590.1, -436.7, 591.5, -434.1, 592.8, -431.4, 594.1, -428.6, 595.2, -425.9, 596.3, -423.1, 597.3, -420.2, 598.2, -417.4, 599.0, -414.5, 599.8, -411.6, 600.5, -408.7, 601.2, -405.8, 601.8, -402.8, 602.4, -399.9, 603.0, -396.9, 603.5, -394.0, 604.0, -391.0, 604.4, -388.1, 604.7, -385.1, 604.9, -382.1, 605.0, -379.1, 604.9, -376.1, 604.5, -373.1, 603.8, -370.2, 602.7, -367.4, 601.4, -364.7, 600.2, -361.9, 598.9, -359.1, 597.7, -356.4, 596.6, -353.7, 595.4, -351.0, 594.1, -348.3, 593.0, -345.5, 592.4, -342.6, 592.1, -339.6, 592.2, -336.7, 592.7, -333.7, 593.9, -330.9, 595.4, -328.3, 597.3, -326.1, 599.6, -324.2, 602.3, -322.7, 605.0, -321.7, 608.0, -321.1, 611.0, -321.1, 613.9, -321.6, 616.7, -322.5, 619.4, -323.9, 621.8, -325.7, 623.8, -327.8, 625.5, -330.3, 626.9, -332.9, 628.0, -335.7, 628.8, -338.7, 629.1, -341.5, 629.3, -344.5, 629.4, -347.5, 629.4, -350.5, 629.4, -353.6, 629.2, -356.6, 629.1, -359.5, 628.9, -362.5, 628.8, -365.5, 628.8, -368.5, 628.6, -371.5, 628.3, -374.5, 627.9, -377.4, 627.3, -380.4, 626.7, -383.3, 626.1, -386.3, 625.6, -389.2, 625.0, -392.1, 624.4, -395.1, 623.8, -398.0, 623.2, -401.0, 622.6, -403.9, 622.0, -406.8, 621.4, -409.8, 620.7, -412.7, 620.0, -415.6, 619.3, -418.5, 618.5, -421.4, 617.6, -424.3, 616.6, -427.1, 615.7, -430.0, 614.7, -432.8, 613.8, -435.7, 612.8, -438.5, 611.9, -441.3, 610.9, -444.2, 609.8, -447.0, 608.6, -449.7, 607.3, -452.4, 605.9, -455.1, 604.6, -457.8, 603.3, -460.5, 601.9, -463.2, 600.6, -465.8, 599.2, -468.5, 597.9, -471.2, 596.5, -473.9, 595.1, -476.5, 593.5, -479.1, 591.9, -481.6, 590.3, -484.1, 588.6, -486.6, 586.9, -489.1, 585.2, -491.5, 583.4, -494.0, 581.7, -496.4, 579.9, -498.8, 578.1, -501.2, 576.3, -503.6, 574.4, -506.0, 572.6, -508.3, 570.6, -510.6, 568.7, -512.9, 566.7, -515.1, 564.6, -517.3, 562.5, -519.5, 560.4, -521.6, 558.3, -523.7, 556.2, -525.8, 554.1, -527.9, 551.9, -530.1, 549.8, -532.2, 547.7, -534.4, 545.7, -536.6, 543.8, -538.9, 541.9, -541.2, 540.1, -543.6, 538.3, -546.0, 536.5, -548.4, 534.7, -550.8, 533.0, -553.2, 531.3, -555.7, 529.6, -558.2, 528.1, -560.8, 526.8, -563.5, 525.4, -566.2, 524.1, -568.9, 522.7, -571.5, 521.4, -574.2, 520.0, -576.9, 518.7, -579.6, 517.4, -582.3, 516.0, -585.0, 514.7, -587.6, 513.3, -590.3, 512.0, -593.0, 510.7, -595.7, 509.3, -598.4, 508.0, -601.1, 506.6, -603.7, 505.3, -606.4, 503.9, -609.1, 502.6, -611.8, 501.2, -614.5, 499.7, -617.1, 498.2, -619.6, 496.6, -622.2, 494.9, -624.7, 493.2, -627.2, 491.6, -629.6, 489.9, -632.1, 488.2, -634.6, 486.6, -637.1, 484.9, -639.6, 483.2, -642.1, 481.4, -644.5, 479.5, -646.8, 477.6, -649.1, 475.6, -651.3, 473.5, -653.5, 471.4, -655.6, 469.2, -657.7, 467.0, -659.7, 464.7, -661.7, 462.4, -663.7, 460.1, -665.5, 457.8, -667.4, 455.4, -669.2, 453.0, -671.0, 450.6, -672.8, 448.1, -674.6, 445.7, -676.3, 443.3, -678.1, 440.8, -679.8, 438.3, -681.5, 435.8, -683.1, 433.3, -684.7, 430.7, -686.3, 428.1, -687.8, 425.5, -689.2, 422.8, -690.6, 420.1, -691.9, 417.5, -693.3, 414.8, -694.6, 412.1, -696.0, 409.4, -697.3, 406.7, -698.6, 404.0, -700.0, 401.4, -701.3, 398.7, -702.7, 396.0, -704.0, 393.3, -705.4, 390.7, -706.8, 388.1, -708.4, 385.6, -710.0, 383.1, -711.6, 380.6, -713.3, 378.1, -715.0, 375.7, -716.7, 373.2, -718.5, 370.8, -720.2, 368.4, -722.0, 366.0, -723.8, 363.6, -725.6, 361.2, -727.4, 358.8, -729.2, 356.4, -731.0, 354.0, -732.8, 351.6, -734.6, 349.2, -736.4, 346.8, -738.2, 344.4, -740.0, 342.0, -741.8, 339.6, -743.6, 337.2, -745.4, 334.8, -747.2, 332.4, -749.1, 330.1, -750.9, 327.7, -752.8, 325.3, -754.6, 323.0, -756.5, 320.6, -758.3, 318.3, -760.2, 316.0, -762.0] },
    { name: 'Dropped Chain', newer: true, after: true, surface: 'dirt', half: 0.75, pts: [-368.0, -454.5, -368.0, -457.5, -368.0, -460.5, -368.0, -463.5, -368.2, -466.5, -368.6, -469.5, -369.2, -472.4, -369.9, -475.3, -370.9, -478.2, -371.7, -481.0, -372.4, -484.0, -372.9, -486.9, -373.0, -489.9, -372.8, -492.9, -372.4, -495.9, -372.0, -498.8, -371.5, -501.8, -370.9, -504.8, -370.4, -507.7, -369.8, -510.6, -369.3, -513.6, -368.8, -516.6, -368.4, -519.5, -368.1, -522.5, -368.0, -525.5, -367.6, -528.5, -366.8, -531.4, -365.7, -534.1, -364.3, -536.8, -362.7, -539.3, -361.0, -541.8, -359.3, -544.3, -357.6, -546.7, -355.8, -549.1, -354.0, -551.5, -352.1, -553.9, -350.2, -556.2, -348.3, -558.5, -346.4, -560.8, -344.3, -563.0, -342.3, -565.2, -340.2, -567.3, -338.1, -569.5, -336.0, -571.7, -334.0, -573.9, -332.1, -576.2, -330.2, -578.5, -328.3, -580.8, -326.5, -583.2, -324.7, -585.6, -322.9, -588.0, -321.1, -590.4, -319.3, -592.8, -317.5, -595.2, -315.7, -597.6, -313.9, -600.0, -312.1, -602.4, -310.3, -604.8, -308.4, -607.2, -306.5, -609.5, -304.5, -611.7, -302.4, -613.9, -300.3, -616.0, -298.0, -618.0, -295.7, -619.9, -293.4, -621.7, -291.0, -623.5, -288.6, -625.3, -286.2, -627.1, -283.8, -628.9, -281.4, -630.7, -279.0, -632.5, -276.6, -634.3, -274.2, -636.1, -271.8, -637.9, -269.4, -639.8, -267.1, -641.7, -264.9, -643.8, -262.9, -646.0, -261.1, -648.4, -259.8, -651.1, -258.8, -653.9, -258.2, -656.8, -258.0, -659.8, -258.3, -662.8, -258.9, -665.7, -260.0, -668.5, -261.4, -671.2, -263.3, -673.5, -265.4, -675.6, -267.7, -677.5, -270.2, -679.3, -272.7, -680.9, -275.3, -682.3, -278.1, -683.5, -280.9, -684.3, -283.9, -684.5, -286.9, -684.1, -289.8, -683.4, -292.6, -682.2, -295.2, -680.8, -297.8, -679.4, -300.4, -677.8, -302.9, -676.2, -305.4, -674.5, -307.9, -672.8, -310.2, -671.0, -312.4, -668.9, -314.3, -666.5, -315.8, -664.0, -317.1, -661.3, -318.5, -658.6, -319.8, -655.9, -321.1, -653.2, -323.0, -650.9, -325.1, -648.7, -327.2, -646.6, -329.5, -644.7, -331.9, -642.8, -334.3, -641.0, -336.7, -639.2, -339.1, -637.4, -341.5, -635.6, -343.9, -633.8, -346.3, -632.0, -348.7, -630.2, -351.1, -628.4, -353.5, -626.6, -355.9, -624.9, -358.5, -623.4, -361.1, -621.9, -363.8, -620.7, -366.6, -619.5, -369.5, -618.5, -372.3, -617.6, -375.3, -617.0, -378.2, -616.5, -381.1, -615.7, -384.0, -614.9, -386.8, -613.9, -389.6, -612.8, -392.3, -611.4, -394.9, -609.9, -397.4, -608.3, -400.0, -606.7, -402.6, -605.3, -405.3, -604.0, -408.1, -602.9, -410.9, -601.9, -413.7, -600.9, -416.6, -600.0, -419.4, -599.0, -422.3, -598.1, -425.1, -597.1, -427.9, -596.1, -430.7, -595.0, -433.4, -593.7, -436.1, -592.2, -438.6, -590.7, -441.1, -589.1, -443.6, -587.3, -446.0, -585.5, -448.3, -583.6, -450.6, -581.7, -452.8, -579.6, -454.9, -577.6, -457.1, -575.4, -459.1, -573.2, -461.1, -571.0, -463.1, -568.8, -465.0, -566.5, -466.9, -564.1, -468.8, -561.8, -470.6, -559.4, -472.4, -557.0, -474.1, -554.5, -475.9, -552.1, -477.5, -549.6, -479.1, -547.0, -480.5, -544.4, -482.1, -541.8, -483.8, -539.4, -485.7, -537.1, -487.7, -534.9, -489.8, -532.7, -491.9, -530.6, -494.1, -528.5, -496.3, -526.5, -498.6, -524.5, -500.9, -522.6, -503.2, -520.7, -505.6, -518.8, -508.0, -517.0, -510.4, -515.2, -512.8, -513.4, -515.2, -511.6, -517.6, -509.8, -520.0, -508.0, -522.4, -506.2, -524.8, -504.4, -527.2, -502.6, -529.6, -500.8, -532.0, -499.0, -534.4, -497.2, -536.8, -495.4, -539.2, -493.6, -541.6, -491.8, -544.0, -490.0, -546.4, -488.2, -548.8, -486.4, -551.1, -484.6, -553.4, -482.7, -555.6, -480.6, -557.7, -478.5, -559.6, -476.1, -561.0, -473.5, -562.3, -470.8, -563.7, -468.1, -565.0, -465.5, -566.4, -462.8, -567.9, -460.2, -569.4, -457.6, -571.0, -455.1, -572.6, -452.5, -574.3, -450.0, -575.7, -447.4, -576.9, -444.7, -577.8, -441.8, -578.0, -438.8, -577.5, -435.9, -576.4, -433.1, -575.1, -430.4, -573.5, -427.8, -571.9, -425.3, -570.2, -422.9, -568.5, -420.4, -566.7, -418.0, -565.0, -415.5, -563.2, -413.1, -561.4, -410.7, -559.6, -408.3, -557.8, -405.9, -556.0, -403.5, -554.3, -401.0, -552.5, -398.6, -550.8, -396.1, -549.1, -393.7, -547.4, -391.2, -545.8, -388.7, -544.1, -386.2, -542.5, -383.7, -540.8, -381.2, -539.1, -378.7, -537.5, -376.2, -535.8, -373.7, -534.1, -371.2, -532.5, -368.7, -530.8, -366.2, -529.1, -363.7, -527.5, -361.2, -525.8, -358.7, -524.1, -356.2, -522.5, -353.7, -520.8, -351.2, -519.2, -348.7, -517.5, -346.2, -515.8, -343.8, -514.1, -341.3, -512.4, -338.8, -510.6, -336.4, -508.8, -334.0, -507.1, -331.6, -505.3, -329.2, -503.5, -326.8, -501.6, -324.4, -499.7, -322.1, -497.8, -319.8, -495.8, -317.5, -493.8, -315.3, -491.7, -313.2, -489.6, -311.1, -487.4, -308.9, -485.3, -306.8, -483.2, -304.7, -481.1, -302.6, -479.0, -300.5, -476.9, -298.3, -474.9, -296.1, -472.9, -293.8, -471.0, -291.5, -469.1, -289.2, -467.2, -286.8, -465.4, -284.4, -463.6, -282.0, -461.9, -279.6, -460.2, -277.1, -458.5, -274.6, -456.9, -272.1, -455.5, -269.4, -454.1, -266.8, -452.8, -264.1, -451.5, -261.4, -450.1, -258.7, -448.8, -256.0, -447.6, -253.6] },
    { name: 'Cross Thread', newer: true, after: true, surface: 'dirt', half: 0.75, pts: [349.0, -428.0, 346.0, -428.0, 343.0, -428.0, 340.0, -428.0, 337.0, -428.0, 334.0, -428.0, 331.0, -428.0, 328.0, -428.0, 325.0, -428.0, 322.0, -428.0, 319.0, -428.0, 316.0, -428.0, 313.0, -428.0, 310.0, -428.0, 307.0, -428.0, 304.0, -428.0, 301.0, -428.0, 298.0, -428.0, 295.0, -428.0, 292.0, -428.0, 289.0, -428.0, 286.0, -428.0, 283.0, -428.0, 280.0, -428.0, 277.0, -428.0, 274.0, -427.9, 271.0, -427.6, 268.0, -427.2, 265.1, -426.7, 262.1, -426.2, 259.2, -425.6, 256.2, -425.0, 253.3, -424.5, 250.4, -423.9, 247.4, -423.3, 244.5, -422.7, 241.5, -422.1, 238.6, -421.5, 235.7, -420.9, 232.7, -420.3, 229.8, -419.7, 226.8, -419.1, 223.9, -418.5, 221.0, -417.9, 218.0, -417.2, 215.1, -416.5, 212.2, -415.8, 209.3, -415.1, 206.4, -414.4, 203.4, -413.8, 200.5, -413.3, 197.5, -413.0, 194.5, -413.0, 191.5, -412.7, 188.5, -412.3, 185.6, -411.8, 182.6, -411.3, 179.7, -410.7, 176.7, -410.1, 173.8, -409.6, 170.8, -409.0, 167.9, -408.4, 165.0, -407.8, 162.0, -407.2, 159.1, -406.6, 156.1, -406.0, 153.2, -405.4, 150.3, -404.9, 147.3, -404.3, 144.4, -403.7, 141.4, -403.1, 138.5, -402.5, 135.5, -401.9, 132.6, -401.3, 129.7, -400.7, 126.7, -400.1, 123.8, -399.5, 120.9, -398.9, 117.9, -398.2, 115.0, -397.4, 112.1, -396.6, 109.3, -395.8, 106.4, -394.8, 103.6, -393.9, 100.7, -392.9, 97.9, -392.0, 95.0, -391.0, 92.2, -390.1, 89.3, -389.2, 86.5, -388.3, 83.6, -387.5, 80.7, -386.7, 77.8, -385.9, 74.9, -385.2, 72.0, -384.5, 69.0, -383.8, 66.1, -383.0, 63.2, -382.3, 60.3, -381.6, 57.4, -380.9, 54.5, -380.1, 51.6, -379.5, 48.6, -379.0, 45.6, -378.7, 42.6, -378.3, 39.6, -378.2, 36.6, -378.0, 33.6, -378.0, 30.6, -378.0, 27.7, -378.2, 24.7, -378.3, 21.7, -378.7, 18.7, -379.2, 15.8, -379.8, 12.9, -380.7, 10.1, -381.6, 7.1, -382.3, 4.2, -382.8, 1.2, -383.0, -1.8, -382.8, -4.7, -382.2, -7.5, -381.2, -10.2, -379.9, -12.6, -378.1, -14.8, -376.0, -16.7, -373.7, -18.5, -371.3, -20.1, -368.8, -21.6, -366.2, -22.8, -363.4, -23.7, -360.6, -24.0, -357.6, -23.7, -354.6, -23.0, -351.7, -22.0, -348.9, -20.6, -346.2, -19.3, -343.5, -17.9, -340.9, -16.6, -338.2, -15.2, -335.5, -13.9, -332.8, -12.6, -330.1, -11.2, -327.4, -9.5, -325.0, -7.5, -322.8, -5.4, -320.7, -3.1, -318.7, -0.8, -316.8, 1.6, -315.0, 4.1, -313.2, 6.5, -311.5, 9.0, -309.8, 11.5, -308.1, 14.0, -306.6, 16.7, -305.2, 19.4, -304.0, 22.3, -303.0, 25.1, -302.1, 28.0, -301.3, 30.9, -300.5, 33.8, -299.8, 36.8, -299.4, 39.8, -299.3, 42.8, -299.3, 45.8, -299.7, 48.6, -300.5, 51.5, -301.5, 54.3, -302.4, 57.2, -303.4, 60.0, -304.3, 62.9, -305.3, 65.7, -306.2, 68.6, -307.2, 71.4, -308.1, 74.2, -309.1, 77.1, -310.0, 79.9, -311.0, 82.8, -311.9, 85.6, -312.9, 88.5, -313.8, 91.3, -314.8, 94.2, -315.7, 97.0, -316.6, 99.9, -317.5, 102.8, -318.3, 105.7, -319.1, 108.6, -319.9, 111.5, -320.6, 114.4, -321.2, 117.4, -321.6, 120.4, -321.8, 123.4, -321.6, 126.3, -321.2, 129.2, -320.3, 132.0, -319.3, 134.9, -318.4, 137.7, -317.4, 140.6, -316.5, 143.4, -315.5, 146.3, -314.6, 149.1, -313.5, 151.9, -312.4, 154.6, -311.2, 157.3, -309.9, 160.0, -308.5, 162.7, -307.2, 165.3, -305.8, 168.0, -304.5, 170.7, -303.1, 173.4, -301.8, 176.1, -300.5, 178.8, -299.1, 181.4, -297.8, 184.1, -296.4, 186.8, -295.1, 189.5, -293.8, 192.2, -292.4, 194.9, -291.1, 197.5, -289.7, 200.2, -288.3, 202.7, -286.7, 205.3, -285.1, 207.8, -283.5, 210.3, -281.8, 212.6, -279.9, 214.8, -277.9, 216.8, -275.7, 218.4, -273.2, 219.6, -270.4, 220.5, -267.5, 221.0, -264.6, 221.0, -261.6, 220.5, -258.6, 219.7, -255.8, 218.5, -253.0, 217.0, -250.4, 215.3, -247.9, 213.4, -245.6, 211.4, -243.4, 209.3, -241.3, 207.0, -239.3, 204.8, -237.3, 202.5, -235.3, 200.2, -233.4, 197.9, -231.5, 195.5, -229.6, 193.2, -227.8, 190.9, -225.9, 188.5, -224.0, 186.2, -222.1, 186.0, -222.0] },
  ],
  // Loch Ring's ways down from its lifts (Finn, 2026-12-27), routed by tools/latetrail.mjs with FROM and TO.
  highland: [
    { name: "The Long Dram", newer: true, surface: 'dirt', half: 0.75, pts: [375.0, 470.0, 372.7, 471.9, 370.4, 473.8, 368.1, 475.8, 365.8, 477.7, 363.4, 479.6, 360.8, 481.0, 358.2, 482.4, 355.3, 483.4, 352.5, 484.2, 349.5, 484.7, 346.5, 485.0, 343.5, 485.0, 340.5, 485.0, 337.5, 485.0, 334.5, 485.0, 331.5, 485.0, 328.5, 485.0, 325.5, 485.0, 322.5, 484.7, 319.6, 484.2, 316.6, 483.6, 313.7, 482.9, 310.8, 482.2, 307.9, 481.4, 305.0, 480.6, 302.2, 479.6, 299.4, 478.6, 296.7, 477.3, 294.1, 475.8, 291.6, 474.1, 289.3, 472.2, 287.1, 470.1, 285.1, 467.9, 283.5, 465.4, 282.4, 462.7, 282.0, 459.7, 282.5, 456.8, 283.7, 454.0, 285.5, 451.6, 287.6, 449.4, 289.7, 447.3, 291.8, 445.2, 293.9, 443.1, 296.0, 441.0, 298.2, 438.8, 300.2, 436.6, 302.1, 434.3, 304.1, 432.0, 305.9, 429.7, 307.8, 427.3, 309.6, 424.9, 311.4, 422.5, 313.1, 420.1, 314.8, 417.6, 316.5, 415.1, 318.1, 412.6, 319.5, 409.9, 320.8, 407.2, 322.0, 404.5, 323.0, 401.7, 324.1, 398.8, 325.0, 396.0, 325.9, 393.1, 326.7, 390.3, 327.6, 387.4, 328.3, 384.5, 329.1, 381.6, 329.8, 378.7, 330.8, 375.8, 331.9, 373.1, 333.5, 370.5, 335.5, 368.3, 338.2, 366.9, 341.1, 366.3, 344.1, 366.3, 347.0, 366.8, 349.9, 367.6, 352.7, 368.7, 355.5, 369.9, 358.2, 371.2, 360.8, 372.7, 363.3, 374.2, 365.8, 375.9, 368.3, 377.6, 370.8, 379.2, 373.3, 380.9, 375.8, 382.6, 378.3, 384.2, 380.8, 385.9, 383.2, 387.7, 385.4, 389.7, 387.6, 391.8, 389.5, 394.1, 391.3, 396.5, 393.0, 399.0, 394.6, 401.5, 396.3, 404.0, 398.0, 406.5, 399.6, 409.0, 401.3, 411.5, 403.0, 414.0, 404.5, 416.5, 406.0, 419.2, 407.3, 421.8, 408.5, 424.6, 409.5, 427.4, 410.4, 430.3, 411.4, 433.1, 412.3, 436.0, 413.3, 438.8, 414.2, 441.7, 415.2, 444.5, 415.8, 447.4, 416.3, 450.4, 416.6, 453.4, 416.8, 456.4, 417.0, 459.4, 417.0, 462.4, 417.0, 465.4, 416.8, 468.4, 416.7, 471.4, 416.3, 474.3, 415.8, 477.3, 415.2, 480.2, 414.3, 483.1, 413.2, 485.9, 411.9, 488.5, 410.3, 491.1, 408.5, 493.5, 406.4, 495.6, 404.2, 497.7, 401.9, 499.6, 399.5, 501.5, 397.1, 503.2, 394.6, 504.9, 392.1, 506.5, 389.5, 508.0, 386.7, 509.2, 384.0, 510.4, 381.1, 511.3, 378.3, 512.2, 375.3, 512.9, 372.4, 513.5, 369.5, 514.1, 366.5, 514.5, 363.5, 514.8, 360.5, 515.0, 357.5, 515.0, 354.5, 515.0, 351.5, 515.0, 348.5, 515.0, 345.5, 515.0, 342.5, 515.0, 339.5, 515.0, 336.5, 515.0, 333.5, 515.0, 330.5, 515.0, 327.5, 515.0, 324.5, 515.0, 321.5, 515.0, 318.5, 515.0, 315.5, 515.0, 312.5, 515.0, 309.5, 515.0, 306.5, 515.0, 303.5, 515.0, 300.5, 515.0, 297.5, 514.8, 294.5, 514.5, 291.6, 514.2, 288.6, 513.6, 285.7, 512.9, 282.9, 512.0, 280.1, 510.7, 277.5, 509.3, 275.0, 507.6, 272.7, 505.7, 270.6, 503.6, 268.5, 501.5, 266.3, 499.3, 264.2, 497.2, 262.1, 495.1, 260.0, 492.9, 258.0, 490.7, 256.1, 488.4, 254.2, 486.1, 252.3, 483.7, 250.5, 481.3, 248.7, 478.9, 247.0, 476.5, 245.3, 474.0, 243.7, 471.5, 242.2, 468.9, 240.9, 466.2, 239.8, 463.4, 238.9, 460.5, 238.3, 457.6, 238.3, 454.6, 238.8, 451.6, 240.0, 448.9, 241.9, 446.6, 244.3, 444.8, 247.0, 443.4, 249.8, 442.4, 252.6, 441.4, 255.4, 440.2, 258.1, 438.8, 260.7, 437.4, 263.2, 435.8, 265.7, 434.2, 268.2, 432.4, 270.5, 430.6, 272.9, 428.7, 275.1, 426.7, 277.3, 424.7, 279.5, 422.5, 281.6, 420.4, 283.6, 418.2, 285.6, 416.0, 287.5, 413.7, 289.3, 411.3, 291.1, 408.9, 292.8, 406.4, 294.4, 403.8, 296.0, 401.3, 297.5, 398.7, 299.0, 396.1, 300.3, 393.4, 301.4, 390.6, 302.3, 387.8, 303.2, 384.9, 304.0, 382.0, 304.7, 379.1, 305.4, 376.2, 305.9, 373.2, 306.3, 370.2, 306.5, 367.2, 306.6, 364.2, 306.7, 361.2, 306.6, 358.2, 306.4, 355.1, 306.1, 352.1, 305.8, 349.1, 305.5, 346.1, 305.2, 343.1, 305.0, 340.1, 304.9, 337.1, 305.0, 334.1, 305.1, 331.2, 305.7, 328.2, 306.3, 325.4, 307.4, 322.6, 308.5, 319.9, 309.9, 317.2, 311.3, 314.6, 313.0, 312.2, 314.7, 309.8, 316.7, 307.5, 318.7, 305.4, 320.9, 303.3, 323.1, 301.3, 325.4, 299.4, 327.9, 297.7, 330.3, 295.9, 332.8, 294.2, 335.3, 292.5, 337.7, 290.7, 340.1, 288.9, 342.5, 287.1, 344.8, 285.3, 347.1, 283.4, 349.4, 281.4, 351.5, 279.3, 353.6, 277.1, 355.6, 274.9, 357.5, 272.6, 359.3, 270.2, 361.1, 267.8, 362.8, 265.3, 364.5, 262.8, 366.0, 260.2, 367.4, 257.6, 368.7, 254.9, 369.7, 252.0, 370.8, 249.2, 372.0, 246.5, 373.5, 243.9, 375.1, 241.4, 376.7, 238.9, 378.4, 236.4, 380.2, 234.0, 382.1, 231.6, 384.0, 229.4, 386.1, 227.2, 388.2, 225.1, 390.6, 223.2, 393.3, 221.9, 396.1, 220.8, 398.9, 219.8, 401.8, 218.9, 404.6, 218.1, 407.6, 217.4, 410.5, 216.6, 413.4, 215.9, 416.3, 215.2, 419.2, 214.4, 422.1, 213.7, 425.0, 213.0, 427.9, 212.3, 430.8, 211.5, 433.8, 210.8, 436.7, 210.1, 439.6, 209.4, 442.5, 208.6, 445.4, 207.9, 448.3, 207.2, 451.2, 206.5, 454.2, 205.9, 457.1, 205.5, 460.1, 205.2, 463.1, 205.0, 466.1, 205.0, 469.1, 205.2, 472.1, 205.8, 474.9, 206.6, 477.7, 207.8, 480.3, 209.3, 482.8, 210.9, 485.3, 212.6, 487.7, 214.4, 490.2, 216.1, 492.6, 217.9, 494.9, 219.7, 497.2, 221.7, 499.4, 223.7, 501.6, 225.8, 503.7, 227.9, 505.6, 230.2, 507.6, 232.5, 509.4, 234.9, 511.2, 237.3, 512.8, 239.8, 514.4, 242.4, 515.8, 245.0, 517.1, 247.7, 518.1, 250.5, 519.1, 253.4, 519.8, 256.3, 520.5, 259.2, 521.3, 262.1, 522.0, 265.0, 522.7, 267.9, 523.5, 270.8, 524.2, 273.7, 524.9, 276.7, 525.6, 279.6, 526.4, 282.5, 527.1, 285.4, 527.8, 288.3, 528.6, 291.2, 529.3, 294.1, 530.0, 297.0, 530.6, 300.0, 531.1, 302.9, 531.4, 305.9, 531.7, 308.9, 531.9, 311.9, 532.0, 314.9, 532.0, 317.9, 532.0, 320.9, 532.0, 323.9, 532.0, 326.9, 532.0, 329.9, 532.0, 332.9, 532.0, 335.9, 532.0, 338.9, 532.0, 341.9, 532.0, 344.9, 532.1, 347.9, 532.3, 350.9, 532.5, 353.9, 532.8, 356.9, 533.2, 359.8, 533.6, 362.8, 534.2, 365.8, 534.7, 368.7, 535.3, 371.6, 535.9, 374.6, 536.5, 377.5, 537.1, 380.5, 537.7, 383.4, 538.3, 386.3, 538.9, 389.3, 539.4, 392.2, 540.0, 395.2, 540.5, 398.1, 540.9, 401.1, 541.3, 404.1, 541.6, 407.1, 541.8, 410.1, 541.9, 413.1, 542.0, 416.1, 542.0, 419.1, 542.0, 422.1, 542.0, 425.1, 542.0, 428.1, 542.0, 431.1, 542.0, 434.1, 542.0, 437.1, 542.0, 440.1, 542.0, 443.1, 542.0, 446.1, 542.0, 449.1, 542.0, 452.1, 542.0, 455.1, 542.0, 458.1, 542.0, 461.1, 542.0, 464.1, 542.0, 467.1, 542.0, 470.1, 542.0, 473.1, 542.0, 476.1, 542.0, 479.1, 542.0, 482.1, 542.0, 485.1, 542.0, 488.1, 542.0, 491.1, 542.0, 494.1, 542.0, 497.1, 542.0, 500.1, 542.0, 503.1, 542.0, 506.1, 542.0, 509.1, 541.9, 512.0, 541.6, 515.0, 541.1, 518.0, 540.5, 520.9, 539.8, 523.8, 539.1, 526.8, 538.3, 529.7, 537.5, 532.6, 536.7, 535.4, 535.8, 538.3, 534.9, 541.2, 534.0, 544.0, 533.0, 546.8, 531.9, 549.6, 530.7, 552.4, 529.4, 555.1, 528.1, 557.8, 526.8, 560.5, 525.4, 563.2, 524.1, 565.8, 522.6, 568.5, 521.1, 571.1, 519.5, 573.6, 517.9, 576.1, 516.2, 578.6, 514.5, 581.1, 512.7, 583.4, 510.7, 585.8, 508.8, 588.0, 506.7, 590.2, 504.6, 592.4, 502.5, 594.5, 500.5, 596.7, 498.5, 598.9, 496.5, 601.2, 494.6, 603.5, 492.7, 605.8, 490.9, 608.2, 489.1, 610.6, 487.3, 613.0, 485.5, 615.4, 483.7, 617.8, 482.0, 620.3, 480.3, 622.7, 478.6, 625.2, 476.9, 627.7, 475.2, 630.2, 473.6, 632.7, 472.1, 635.3, 470.6, 637.9, 469.2, 640.6, 467.9, 643.2, 466.5, 645.9, 465.2, 648.6, 463.8, 651.3, 462.4, 653.9, 460.9, 656.5, 459.3, 659.0, 457.6, 661.6, 456.0, 664.1, 454.2, 666.5, 452.4, 668.9, 450.5, 671.2, 448.5, 673.4, 446.4, 675.6, 444.2, 677.6, 442.0, 679.6, 439.7, 681.5, 437.3, 683.4, 435.0, 685.3, 432.6, 687.1, 430.2, 688.9, 427.7, 690.6, 425.3, 692.4, 422.8, 694.0, 420.3, 695.7, 417.7, 697.2, 415.0, 698.5, 412.3, 699.8, 409.6, 701.2, 407.0, 702.5, 404.2, 703.8, 401.5, 705.0, 398.7, 706.0, 395.8, 707.1, 393.0, 708.0, 390.2, 708.9, 387.3, 709.9, 384.5, 710.8, 381.6, 711.8, 378.8, 712.7, 375.9, 713.7, 373.1, 714.6, 370.2, 715.6, 367.4, 716.5, 364.5, 717.5, 361.7, 718.4, 358.8, 719.3, 355.9, 720.1, 353.0, 720.9, 350.1, 721.7, 347.2, 722.4, 344.3, 723.2, 341.4, 723.9, 338.5, 724.5, 335.6, 725.2, 332.6, 725.8, 329.7, 726.4, 326.8, 727.0, 323.8, 727.6, 320.9, 728.2, 317.9, 728.8, 315.0, 729.4, 312.0, 730.0, 309.1, 730.6, 306.2, 731.2, 303.2, 731.8, 300.3, 732.3, 297.3, 732.9, 294.4, 733.4, 291.4, 733.9, 288.4, 734.2, 285.4, 734.5, 282.5, 734.8, 279.5, 734.9, 276.5, 735.0, 273.5, 735.0, 270.5, 735.0, 267.5, 734.8, 264.5, 734.6, 261.5, 734.2, 258.5, 733.8, 255.6, 733.3, 252.6, 732.7, 249.7, 731.9, 246.8, 731.3, 243.9, 730.7, 240.9, 730.3, 237.9, 730.0, 234.9, 730.0, 231.9, 730.0, 228.9, 730.0, 225.9, 730.0, 222.9, 730.0, 219.9, 730.0, 216.9, 730.0, 213.9, 730.0, 210.9, 730.0, 207.9, 730.0, 204.9, 730.0, 201.9, 730.0, 198.9, 730.0, 195.9, 730.0, 192.9, 730.0, 189.9, 730.0, 186.9, 730.1, 183.9, 730.3, 180.9, 730.6, 178.0, 731.0, 175.0, 731.5, 172.0, 732.0, 169.1, 732.6, 166.2, 733.1, 163.2, 733.5, 160.2, 733.8, 157.2, 733.8, 154.2, 733.5, 151.2, 733.1, 148.4, 732.1, 145.6, 731.0, 142.9, 729.8, 140.2, 728.5, 137.6, 727.0, 135.1, 725.4, 132.6, 723.7, 130.1, 722.0, 127.6, 720.3, 125.2, 718.5, 122.8, 716.8, 120.3, 715.0, 117.9, 713.2, 115.5, 711.4, 113.2, 709.6, 110.8, 707.7, 108.5, 705.8, 106.2, 703.8, 104.0, 701.8, 101.8, 699.8, 99.7, 697.7, 97.6, 695.6, 95.4, 693.4, 93.3, 691.3, 91.2, 689.2, 89.1, 687.1, 86.4, 685.8, 83.5, 684.6, 80.2, 684.3, 77.0, 685.4, 73.9, 686.1, 70.9, 686.8, 67.9, 687.3, 64.9, 687.6, 61.9, 687.5, 58.9, 687.1, 56.0, 686.2, 53.4, 684.7, 51.2, 682.7, 49.4, 680.3, 48.1, 677.6, 47.4, 675.0] },
    { name: "Back to the Boats", newer: true, surface: 'dirt', half: 0.75, pts: [544.2, -68.9, 542.3, -66.8, 540.3, -64.7, 538.4, -62.6, 536.5, -60.5, 534.6, -58.4, 532.6, -56.3, 530.8, -54.1, 528.8, -52.1, 527.0, -49.8, 524.9, -47.9, 523.1, -45.6, 521.0, -43.7, 519.1, -41.6, 517.0, -39.6, 514.6, -37.8, 511.9, -36.6, 509.0, -35.8, 506.0, -35.2, 503.1, -35.0, 500.1, -35.0, 497.1, -35.2, 494.1, -35.7, 491.2, -36.5, 488.5, -37.8, 485.8, -39.1, 483.1, -40.4, 480.4, -41.8, 477.8, -43.1, 475.4, -45.0, 473.2, -47.0, 471.2, -49.2, 469.2, -51.5, 467.4, -53.8, 465.6, -56.2, 464.0, -58.8, 462.7, -61.5, 461.8, -64.3, 461.1, -67.3, 460.9, -70.2, 460.9, -73.2, 461.2, -76.2, 461.8, -79.1, 462.5, -82.1, 463.4, -84.9, 464.5, -87.7, 465.7, -90.5, 467.3, -93.0, 469.2, -95.2, 471.4, -97.3, 473.7, -99.3, 476.0, -101.2, 478.3, -103.1, 480.7, -105.0, 483.0, -106.8, 485.4, -108.6, 487.8, -110.4, 490.2, -112.3, 492.5, -114.2, 494.8, -116.1, 497.0, -118.1, 499.2, -120.2, 501.4, -122.2, 503.6, -124.2, 506.0, -126.1, 508.4, -127.9, 510.9, -129.6, 513.4, -131.2, 516.0, -132.6, 518.8, -133.8, 521.6, -134.9, 524.4, -135.8, 527.3, -136.6, 530.2, -137.2, 533.2, -137.8, 536.1, -138.4, 539.1, -138.8, 542.1, -139.2, 545.1, -139.5, 548.1, -139.7, 551.0, -139.9, 554.0, -140.0, 557.0, -140.0, 560.0, -140.0, 563.0, -139.9, 566.0, -139.7, 569.0, -139.4, 571.9, -139.0, 574.8, -138.4, 577.6, -137.5, 580.4, -136.2, 583.1, -134.7, 585.7, -133.2, 588.4, -131.7, 591.1, -130.4, 593.9, -129.1, 596.6, -128.0, 599.4, -126.8, 602.1, -125.6, 604.9, -124.4, 607.6, -123.2, 610.3, -121.9, 613.1, -120.7, 615.9, -119.8, 618.8, -118.9, 621.7, -118.1, 624.6, -117.4, 627.5, -116.5, 630.3, -115.5, 633.0, -114.2, 635.6, -112.7, 638.0, -111.0, 640.1, -108.9, 642.2, -106.6, 644.1, -104.4, 646.0, -102.1, 647.9, -99.7, 649.7, -97.3, 651.5, -94.9, 653.3, -92.5, 655.0, -90.0, 656.7, -87.5, 658.1, -84.9, 659.5, -82.3, 660.8, -79.6, 661.8, -76.7, 662.6, -73.8, 663.4, -71.0, 664.2, -68.0, 664.9, -65.1, 665.5, -62.2, 666.1, -59.3, 666.7, -56.3, 667.3, -53.4, 667.7, -50.4, 668.1, -47.4, 668.4, -44.4, 668.7, -41.5, 668.9, -38.5, 669.0, -35.5, 669.0, -32.5, 669.0, -29.5, 668.9, -26.5, 668.7, -23.5, 668.4, -20.5, 668.1, -17.5, 667.7, -14.5, 667.3, -11.6, 666.7, -8.6, 666.1, -5.7, 665.5, -2.7, 664.8, 0.2, 664.0, 3.1, 663.1, 5.9, 662.1, 8.8, 660.8, 11.4, 659.3, 14.1, 657.8, 16.6, 656.2, 19.2, 654.5, 21.7, 652.9, 24.2, 651.1, 26.6, 649.2, 29.0, 647.3, 31.3, 645.3, 33.5, 643.3, 35.7, 641.2, 37.8, 639.0, 39.9, 636.8, 42.0, 634.6, 44.0, 632.3, 45.9, 630.0, 47.8, 627.7, 49.7, 625.3, 51.5, 622.9, 53.3, 620.5, 55.1, 618.0, 56.9, 615.6, 58.5, 613.0, 60.2, 610.5, 61.7, 607.8, 63.1, 605.1, 64.4, 602.4, 65.8, 599.8, 67.1, 597.1, 68.5, 594.4, 69.8, 591.7, 71.1, 589.0, 72.5, 586.3, 73.8, 583.5, 74.9, 580.7, 76.0, 577.9, 77.0, 575.1, 78.0, 572.2, 78.9, 569.4, 79.9, 566.5, 80.8, 563.7, 81.8, 560.8, 82.7, 558.0, 83.7, 555.2, 84.6, 552.3, 85.6, 549.5, 86.5, 546.6, 87.5, 543.7, 88.3, 540.8, 89.1, 537.9, 89.6, 534.9, 89.9, 531.9, 90.0, 528.9, 90.1, 526.0, 90.7, 523.2, 91.8, 520.7, 93.5, 518.5, 95.5, 516.6, 97.8, 515.1, 100.4, 514.1, 103.2, 514.0, 106.2, 514.8, 109.1, 516.2, 111.7, 518.1, 114.1, 520.2, 116.2, 522.8, 117.6, 525.6, 118.7, 528.5, 119.4, 531.5, 119.8, 534.5, 120.0, 537.5, 120.0, 540.5, 120.0, 543.5, 120.0, 546.5, 120.0, 549.5, 120.0, 552.5, 120.0, 555.5, 120.0, 558.5, 119.7, 561.4, 119.3, 564.4, 118.8, 567.4, 118.3, 570.3, 117.7, 573.2, 117.2, 576.2, 116.6, 579.1, 116.0, 582.1, 115.4, 585.0, 114.8, 588.0, 114.2, 590.9, 113.6, 593.8, 113.0, 596.8, 112.4, 599.7, 111.9, 602.6, 111.2, 605.6, 110.4, 608.4, 109.6, 611.3, 108.7, 614.0, 107.5, 616.7, 106.1, 619.4, 104.8, 622.1, 103.5, 624.8, 102.1, 627.4, 100.8, 630.1, 99.4, 632.8, 98.1, 635.5, 96.8, 638.2, 95.6, 641.0, 94.4, 643.8, 93.4, 646.7, 92.4, 649.5, 91.5, 652.4, 90.7, 655.3, 90.0, 658.3, 89.3, 661.2, 88.6, 664.1, 88.0, 667.1, 87.4, 670.0, 86.8, 672.9, 86.1, 675.8, 85.5, 678.8, 84.7, 681.7, 84.0, 684.5, 83.1, 687.4, 82.2, 690.2, 81.2, 693.0, 80.1, 695.8, 79.0, 698.5, 77.7, 701.2, 76.4, 703.9, 75.1, 706.6, 73.8, 709.3, 72.4, 712.0, 71.1, 714.7, 69.7, 717.3, 68.2, 719.8, 66.6, 722.4, 64.9, 724.7, 63.0, 727.1, 61.1, 729.2, 59.0, 731.3, 56.9, 733.4, 54.7, 735.4, 52.5, 737.6, 50.4, 739.8, 48.3, 742.0, 46.3, 744.2, 44.3, 746.5, 42.3, 748.6, 40.3, 750.8, 38.2, 752.9, 36.1, 755.0, 34.0, 757.2, 31.8, 759.3, 29.7, 761.4, 27.6, 763.5, 25.5, 765.6, 23.3, 767.6, 21.1, 769.6, 18.9, 771.6, 16.6, 773.5, 14.3, 775.5, 12.0, 777.4, 9.7, 779.2, 7.3, 781.0, 4.9, 782.6, 2.4, 784.2, -0.1, 785.7, -2.8, 787.1, -5.4, 788.3, -8.1, 789.4, -10.9, 790.3, -13.8, 791.2, -16.7, 792.0, -19.5, 792.7, -22.5, 793.5, -25.4, 794.3, -28.3, 795.1, -31.2, 796.0, -34.1] },
    { name: "Fergie's Field", newer: true, surface: 'dirt', half: 0.75, pts: [444.8, -459.9, 442.2, -458.4, 439.6, -456.9, 437.0, -455.4, 434.4, -454.0, 431.8, -452.5, 429.2, -451.0, 426.6, -449.5, 424.0, -448.0, 424.1, -445.0, 424.3, -442.0, 424.4, -439.0, 424.5, -436.0, 424.7, -433.0, 425.0, -430.0, 425.4, -427.1, 426.0, -424.1, 426.9, -421.3, 428.2, -418.6, 430.1, -416.2, 432.2, -414.1, 434.5, -412.2, 436.9, -410.4, 439.4, -408.7, 442.2, -407.6, 445.0, -406.6, 447.9, -405.8, 450.9, -405.4, 453.8, -405.1, 456.8, -405.0, 459.8, -405.0, 462.8, -404.9, 465.8, -404.7, 468.8, -404.5, 471.8, -404.2, 474.8, -403.8, 477.7, -403.4, 480.7, -402.9, 483.6, -402.3, 486.6, -401.8, 489.6, -401.5, 492.6, -401.3, 495.6, -401.3, 498.6, -401.3, 501.6, -401.6, 504.5, -401.9, 507.5, -402.5, 510.4, -403.1, 513.3, -403.7, 516.3, -404.4, 519.2, -405.1, 522.1, -405.9, 525.0, -406.7, 527.8, -407.6, 530.6, -408.7, 533.4, -409.8, 536.1, -411.2, 538.7, -412.6, 541.3, -414.2, 543.8, -415.8, 546.2, -417.5, 548.7, -419.1, 551.2, -420.7, 553.8, -422.2, 556.3, -423.8, 558.9, -425.4, 561.3, -427.1, 563.7, -428.9, 566.0, -430.8, 568.3, -432.7, 570.5, -434.8, 572.6, -437.0, 574.6, -439.3, 576.5, -441.5, 578.4, -443.8, 580.2, -446.2, 581.9, -448.7, 583.5, -451.3, 585.0, -453.8, 586.3, -456.5, 587.6, -459.3, 588.7, -462.1, 589.7, -464.9, 590.4, -467.8, 591.1, -470.8, 591.7, -473.7, 592.3, -476.6, 592.9, -479.6, 593.5, -482.5, 594.0, -485.5, 594.4, -488.4, 594.8, -491.4, 595.0, -494.4, 594.9, -497.4, 594.6, -500.4, 594.2, -503.3, 593.7, -506.3, 593.1, -509.3, 592.6, -512.2, 592.0, -515.1, 591.3, -518.1, 590.6, -521.0, 589.8, -523.9, 588.9, -526.7, 587.7, -529.5, 586.2, -532.1, 584.3, -534.4, 582.2, -536.5, 580.0, -538.5, 577.7, -540.5, 575.3, -542.3, 572.9, -544.1, 570.3, -545.6, 567.8, -547.2, 565.1, -548.4, 562.3, -549.7, 559.5, -550.7, 556.6, -551.6, 553.7, -552.3, 550.8, -552.8, 547.8, -553.4, 544.9, -554.0, 541.9, -554.6, 539.0, -555.2, 536.1, -555.8, 533.1, -556.4, 530.2, -557.0, 527.2, -557.6, 524.3, -558.1, 521.4, -558.7, 518.4, -559.3, 515.5, -559.9, 512.5, -560.5, 509.6, -561.1, 506.6, -561.7, 503.7, -562.3, 500.8, -562.8, 497.8, -563.4, 494.9, -563.9, 491.9, -564.4, 488.9, -564.8, 485.9, -565.0, 482.9, -565.0, 479.9, -565.0, 476.9, -565.0, 473.9, -565.0, 470.9, -565.0, 467.9, -565.0, 464.9, -565.0, 461.9, -565.0, 458.9, -565.0, 455.9, -565.0, 452.9, -565.0, 449.9, -565.0, 446.9, -565.0, 443.9, -565.0, 440.9, -565.0, 437.9, -565.0, 434.9, -565.0, 431.9, -565.0, 428.9, -565.0, 425.9, -565.2, 422.9, -565.3, 420.0, -565.6, 417.0, -565.9, 414.0, -566.4, 411.0, -566.8, 408.1, -567.4, 405.1, -568.0, 402.2, -568.5, 399.2, -568.9, 396.2, -569.3, 393.3, -569.5, 390.3, -569.8, 387.3, -569.9, 384.3, -570.0, 381.3, -570.0, 378.3, -569.9, 375.3, -569.8, 372.3, -569.6, 369.3, -569.2, 366.3, -568.8, 363.4, -568.3, 360.5, -567.6, 357.5, -566.9, 354.6, -566.5, 351.6, -566.3, 348.6, -566.3, 345.6, -566.5, 342.6, -566.9, 339.7, -567.6, 336.8, -568.1, 333.8, -568.1, 330.8, -567.7, 327.9, -567.0, 325.2, -565.7, 322.5, -564.4, 320.1, -562.6, 317.7, -560.8, 315.2, -559.2, 312.6, -557.7, 309.8, -556.5, 307.1, -555.2, 304.3, -554.3, 301.4, -553.4, 298.5, -552.7, 295.5, -552.1, 292.6, -551.6, 289.6, -551.2, 286.6, -550.8, 283.7, -550.5, 280.7, -550.3, 277.7, -550.1, 274.7, -550.0, 271.7, -550.0, 268.7, -550.0, 265.7, -550.0, 262.7, -550.0, 259.7, -550.0, 256.7, -550.0, 253.7, -550.0, 250.7, -550.0, 247.7, -550.0, 244.7, -550.0, 241.7, -550.0, 238.7, -550.0, 235.7, -550.0, 232.7, -549.8, 229.7, -549.5, 226.7, -549.1, 223.8, -548.6, 220.8, -548.2, 217.9, -547.6, 214.9, -547.0, 212.0, -546.3, 209.1, -545.6, 206.2, -544.8, 203.3, -543.9, 200.6, -542.8, 198.0, -541.3, 195.6, -539.4, 193.5, -537.3, 191.5, -535.0, 189.6, -532.7, 187.8, -530.4, 186.0, -528.0, 184.3, -525.4, 182.7, -522.9, 181.4, -520.2, 180.0, -517.6, 179.0, -514.7, 178.0, -511.9, 177.3, -509.0, 176.4, -506.1, 175.4, -503.3, 174.1, -500.6, 172.5, -498.1, 170.7, -495.7, 168.5, -493.6, 166.2, -491.7, 163.6, -490.2, 160.9, -488.8, 158.2, -487.7, 155.3, -486.8, 152.5, -485.7, 149.7, -484.6, 147.0, -483.4, 144.3, -482.1, 141.6, -480.8, 139.0, -479.3, 136.3, -477.8, 133.8, -476.3, 131.2, -474.8, 129.8, -474.0] },
    { name: "The Red Thread", newer: true, surface: 'dirt', half: 0.75, pts: [515.6, -187.3, 518.2, -189.9, 521.2, -190.0, 524.2, -190.0, 527.2, -190.0, 530.2, -190.0, 533.2, -190.0, 536.2, -190.0, 539.2, -190.0, 542.2, -190.0, 545.2, -190.0, 548.2, -190.0, 551.2, -190.0, 554.2, -190.0, 557.2, -190.0, 560.2, -190.0, 563.2, -190.0, 566.2, -190.0, 569.2, -190.0, 572.1, -190.2, 575.1, -190.6, 578.1, -191.2, 581.0, -192.0, 583.8, -192.9, 586.6, -194.1, 589.2, -195.5, 591.7, -197.2, 594.0, -199.0, 596.2, -201.2, 597.9, -203.6, 599.4, -206.2, 600.6, -208.9, 601.6, -211.8, 602.4, -214.7, 603.1, -217.6, 603.8, -220.5, 604.3, -223.4, 604.8, -226.4, 605.0, -229.4, 604.8, -232.4, 603.9, -235.2, 602.7, -238.0, 601.3, -240.6, 599.6, -243.1, 597.8, -245.5, 595.9, -247.8, 593.8, -250.0, 591.6, -252.0, 589.2, -253.8, 586.7, -255.5, 584.2, -257.2, 581.7, -258.8, 579.2, -260.5, 576.7, -262.2, 574.2, -263.8, 571.8, -265.5, 569.2, -267.0, 566.5, -268.3, 563.7, -269.4, 560.9, -270.4, 558.0, -271.2, 555.1, -272.0, 552.1, -272.6, 549.2, -273.1, 546.2, -273.4, 543.2, -273.7, 540.2, -273.8, 537.2, -273.8, 534.2, -273.5, 531.2, -273.2, 528.3, -272.7, 525.3, -272.1, 522.4, -271.5, 519.5, -270.9, 516.5, -270.3, 513.6, -269.7, 510.6, -269.1, 507.7, -268.5, 504.7, -267.9, 501.8, -267.4, 498.9, -266.8, 495.9, -266.3, 492.9, -265.8, 490.0, -265.5, 487.0, -265.2, 484.0, -265.0, 481.0, -265.0, 478.0, -265.0, 475.0, -265.0, 472.0, -265.0, 469.0, -265.0, 466.0, -265.3, 463.0, -265.6, 460.1, -266.1, 457.1, -266.6, 454.2, -267.2, 451.2, -267.8, 448.3, -268.2, 445.3, -268.6, 442.3, -268.8, 439.3, -268.8, 436.3, -268.4, 433.4, -267.8, 430.5, -266.8, 427.8, -265.7, 425.1, -264.4, 422.4, -263.0, 419.8, -261.5, 417.3, -259.9, 414.8, -258.3, 412.1, -256.9, 409.4, -255.6, 406.6, -254.5, 403.8, -253.5, 400.9, -252.7, 398.0, -252.0, 395.1, -251.2, 392.2, -250.4, 389.3, -249.6, 386.4, -248.8, 383.5, -247.8, 380.7, -246.9, 378.0, -245.7, 375.3, -244.2, 372.9, -242.5, 370.6, -240.6, 368.5, -238.5, 366.5, -236.2, 364.6, -233.9, 362.8, -231.5, 361.0, -229.1, 359.4, -226.6, 357.7, -224.0, 356.1, -221.5, 354.6, -218.9, 353.2, -216.3, 351.8, -213.6, 350.5, -210.9, 349.1, -208.3, 347.8, -205.6, 346.5, -202.9, 345.4, -200.1, 344.5, -197.2, 343.6, -194.3, 342.9, -191.4, 342.1, -188.5, 341.4, -185.6, 340.6, -182.7, 339.8, -179.8, 338.9, -177.0, 338.0, -174.1, 337.1, -171.3, 336.1, -168.4, 335.0, -165.6, 333.8, -162.9, 332.6, -160.1, 331.2, -157.5, 329.9, -154.8, 328.5, -152.1, 327.2, -149.4, 325.9, -146.7, 324.5, -144.0, 323.2, -141.4, 321.8, -138.7, 320.5, -136.0, 319.2, -133.3, 317.8, -130.6, 316.5, -127.9, 315.1, -125.3, 313.8, -122.6, 312.4, -119.9, 311.1, -117.2, 309.8, -114.5, 308.4, -111.8, 307.1, -109.2, 305.7, -106.5, 304.4, -103.8, 303.1, -101.1, 301.7, -98.4, 300.5, -95.7, 299.4, -92.9, 298.4, -90.1, 297.4, -87.2, 296.4, -84.4, 295.4, -81.6, 294.3, -78.8, 293.0, -76.1, 291.7, -73.4, 290.3, -70.7, 289.0, -68.0, 287.7, -65.3, 286.3, -62.6, 285.0, -60.0, 283.6, -57.3, 282.3, -54.6, 281.0, -51.9, 279.6, -49.2, 278.3, -46.5, 276.9, -43.9, 275.6, -41.2, 274.2, -38.5, 272.9, -35.8, 271.5, -33.1, 270.1, -30.5, 268.5, -28.0, 266.9, -25.4, 265.3, -22.9, 263.6, -20.4, 261.8, -18.0, 259.9, -15.7, 258.0, -13.4, 256.0, -11.2, 254.0, -9.0, 251.8, -6.8, 249.7, -4.8, 247.5, -2.7, 245.2, -0.7, 242.9, 1.2, 240.6, 3.1, 238.3, 5.0, 235.9, 6.8, 233.5, 8.6, 231.1, 10.4, 228.7, 12.2, 226.2, 13.9, 223.8, 15.7, 221.3, 17.4, 218.9, 19.1, 216.4, 20.8, 213.8, 22.3, 211.2, 23.8, 208.5, 25.1, 205.8, 26.3, 202.9, 27.4, 200.1, 28.2, 197.1, 28.8, 194.1, 28.8, 191.2, 28.1, 188.5, 26.7, 186.2, 24.9, 184.2, 22.7, 182.6, 20.1, 181.6, 17.3, 181.3, 14.4, 181.5, 11.4, 182.2, 8.5, 183.1, 5.6, 184.3, 2.9, 185.5, 0.2, 186.9, -2.5, 188.4, -5.1, 190.1, -7.6, 191.7, -10.1, 193.4, -12.6, 195.1, -15.1, 196.7, -17.6, 198.4, -20.1, 200.1, -22.6, 201.7, -25.1, 203.3, -27.6, 204.9, -30.2, 206.3, -32.8, 207.7, -35.5, 209.1, -38.1, 210.4, -40.8, 211.8, -43.5, 213.1, -46.2, 214.4, -48.9, 215.8, -51.6, 217.1, -54.2, 218.5, -56.9, 219.8, -59.6, 221.1, -62.3, 222.5, -65.0, 223.8, -67.7, 225.2, -70.3, 226.5, -73.0, 227.9, -75.7, 229.1, -78.5, 230.1, -81.3, 231.1, -84.1, 232.0, -87.0, 232.8, -89.9, 233.6, -92.7, 234.4, -95.6, 234.5, -95.8] },
  ],
  fourwinds: [
    { name: 'Lantern Wood', newer: true, surface: 'dirt', half: 0.75, pts: [-895.0, -648.6, -892.0, -648.5, -889.1, -648.0, -886.4, -646.7, -883.9, -645.0, -881.6, -643.1, -879.4, -641.1, -877.1, -639.2, -874.7, -637.5, -872.1, -636.0, -869.2, -635.1, -866.3, -634.8, -863.3, -635.3, -860.5, -636.3, -857.8, -637.6, -855.2, -639.0, -852.6, -640.5, -850.0, -641.9, -847.1, -642.8, -844.2, -643.2, -841.2, -643.0, -838.3, -642.3, -835.6, -641.1, -833.1, -639.5, -830.8, -637.6, -828.6, -635.6, -826.4, -633.5, -824.3, -631.5, -821.9, -629.6, -819.4, -628.0, -816.7, -626.8, -813.9, -625.8, -811.1, -624.6, -808.6, -623.1, -806.3, -621.1, -804.4, -618.8, -802.8, -616.3, -801.3, -613.7, -799.8, -611.1, -798.1, -608.7, -796.1, -606.4, -794.0, -604.4, -791.6, -602.5, -789.1, -600.9, -786.4, -599.6, -783.7, -598.4, -781.0, -597.1, -778.4, -595.7, -775.8, -594.1, -773.5, -592.2, -771.7, -589.9, -770.5, -587.2, -769.7, -584.3, -769.1, -581.3, -768.4, -578.5, -767.1, -575.8, -765.3, -573.4, -763.0, -571.5, -760.4, -570.1, -757.6, -568.9, -754.8, -567.9, -752.0, -566.8, -749.3, -565.7, -746.6, -564.4, -743.8, -563.2, -741.1, -562.0, -738.3, -560.9, -735.6, -559.6, -733.0, -558.2, -730.4, -556.8, -727.7, -555.4, -725.0, -554.1, -722.2, -553.1, -719.3, -552.5, -716.3, -552.4, -713.5, -553.1, -710.7, -554.4, -708.1, -555.8, -705.5, -557.2, -702.8, -558.5, -700.0, -559.4, -697.0, -560.0, -694.1, -560.0, -691.2, -559.3, -688.5, -557.9, -686.3, -556.0, -684.2, -553.8, -682.2, -551.6, -680.0, -549.6, -677.7, -547.7, -675.1, -546.3, -672.2, -545.4, -669.3, -545.3, -666.4, -546.1, -663.7, -547.4, -661.3, -549.2, -659.1, -551.2, -657.1, -553.4, -655.3, -555.8, -653.3, -558.0, -650.7, -559.5, -648.0, -560.8, -645.2, -561.9, -642.5, -562.9, -639.8, -564.3, -637.5, -566.3, -635.8, -568.7, -634.6, -571.4, -633.8, -574.3, -633.3, -577.2, -632.8, -580.2, -632.4, -583.1, -632.0, -586.1] },
    { name: 'The Dawdle', newer: true, surface: 'dirt', half: 0.75, pts: [-867.7, 61.5, -864.8, 62.1, -861.8, 62.7, -858.8, 63.2, -855.9, 63.7, -853.1, 64.8, -850.6, 66.5, -848.3, 68.5, -845.9, 70.4, -843.5, 72.1, -840.8, 73.4, -837.9, 74.3, -834.9, 74.6, -831.9, 74.7, -828.9, 74.6, -825.9, 74.4, -822.8, 74.2, -819.8, 74.3, -816.8, 74.6, -813.9, 75.3, -811.1, 76.4, -808.4, 77.6, -805.6, 78.8, -802.7, 79.7, -799.7, 80.3, -796.8, 80.7, -793.8, 81.1, -790.8, 81.4, -787.8, 81.8, -784.8, 82.1, -781.8, 82.3, -778.8, 82.7, -775.9, 83.3, -773.0, 84.1, -770.2, 85.3, -767.6, 86.8, -765.2, 88.6, -763.0, 90.7, -761.0, 92.9, -759.0, 95.2, -756.9, 97.4, -754.8, 99.5, -752.5, 101.4, -750.1, 103.3, -747.6, 105.0, -745.2, 106.8, -742.9, 108.8, -740.7, 110.8, -738.6, 113.0, -736.6, 115.2, -734.6, 117.4, -732.4, 119.5, -730.1, 121.5, -727.7, 123.3, -725.2, 125.0, -722.6, 126.5, -720.0, 128.0, -717.4, 129.5, -714.8, 131.0, -712.2, 132.6, -709.6, 134.1, -706.9, 135.5, -704.2, 136.7, -701.3, 137.7, -698.4, 138.3, -695.4, 138.5, -692.4, 138.4, -689.4, 138.1, -686.4, 137.6, -683.4, 137.2, -680.4, 136.7, -677.4, 136.3, -674.5, 136.1, -671.4, 136.1, -668.5, 136.6, -665.6, 137.6, -663.1, 139.2, -660.9, 141.3, -659.0, 143.6, -657.3, 146.1, -655.6, 148.6, -653.7, 150.9, -651.5, 153.0, -648.9, 154.6, -646.1, 155.7, -643.2, 156.4, -640.3, 157.0, -637.3, 157.6, -634.4, 158.4, -631.6, 159.6, -629.1, 161.3, -627.0, 163.4, -625.2, 165.8, -623.7, 168.4, -622.3, 171.1, -621.1, 173.9, -619.7, 176.5, -618.0, 179.0, -615.9, 181.2, -613.4, 182.9, -610.7, 184.1, -607.7, 184.8, -604.8, 185.3, -601.8, 185.9, -598.9, 186.8, -596.2, 188.0, -593.6, 189.6, -591.2, 191.3, -588.8, 193.2] },
    { name: 'Saltgrass', newer: true, surface: 'dirt', half: 0.75, pts: [-970.5, -161.3, -972.7, -159.2, -975.0, -157.3, -977.3, -155.5, -979.6, -153.5, -981.7, -151.4, -983.6, -149.1, -985.4, -146.7, -987.1, -144.3, -988.8, -141.8, -990.4, -139.3, -992.0, -136.7, -993.4, -134.1, -994.8, -131.5, -996.0, -128.7, -997.0, -125.9, -997.7, -123.0, -998.2, -120.0, -998.2, -117.1, -997.9, -114.1, -997.0, -111.2, -995.8, -108.5, -994.3, -105.9, -992.6, -103.5, -990.6, -101.2, -988.6, -99.0, -986.7, -96.7, -984.8, -94.4, -982.9, -92.0, -981.2, -89.6, -979.6, -87.1, -978.1, -84.5, -976.7, -81.8, -975.4, -79.1, -974.2, -76.4, -973.2, -73.6, -972.2, -70.8, -971.4, -67.9, -970.7, -65.0, -970.1, -62.1, -969.7, -59.1, -969.3, -56.1, -969.0, -53.2, -968.6, -50.2, -968.0, -47.2, -967.4, -44.3, -966.6, -41.5, -965.4, -38.7, -963.9, -36.1, -962.0, -33.8, -959.8, -31.8, -957.5, -29.9, -955.3, -27.9, -953.3, -25.6, -951.6, -23.2, -950.2, -20.5, -948.9, -17.8, -947.7, -15.1, -946.3, -12.5, -944.6, -10.0, -942.7, -7.7, -940.6, -5.5, -938.6, -3.3, -936.7, -1.0, -935.1, 1.5, -933.9, 4.2, -933.0, 7.1, -932.3, 10.0, -931.8, 12.9, -931.2, 15.9, -930.8, 18.8, -930.4, 21.8, -930.4, 24.8, -930.7, 27.8, -931.3, 30.7, -932.4, 33.5, -933.8, 36.1, -935.6, 38.5, -937.8, 40.6, -940.1, 42.5, -942.2, 44.6, -944.0, 46.9, -945.4, 49.6, -946.4, 52.4, -947.4, 55.2, -948.6, 58.0, -950.1, 60.6, -951.8, 63.0, -953.7, 65.3, -955.5, 67.7, -957.0, 70.3, -957.8, 73.2, -958.1, 76.2, -957.7, 79.1, -956.8, 82.0, -955.6, 84.7, -954.4, 87.5, -953.0, 90.1, -951.5, 92.7, -950.0, 95.3, -948.8, 98.0, -947.8, 100.9, -947.3, 103.8, -947.3, 106.8, -947.8, 109.7, -948.6, 112.6, -949.0, 115.6, -949.2, 118.6, -949.1, 121.5, -948.4, 124.4, -947.0, 127.1, -944.9, 129.2, -942.4, 130.8, -939.6, 131.8, -936.7, 132.6, -933.8, 133.1, -930.8, 133.2, -927.8, 133.2, -924.8, 133.5, -921.9, 134.3, -919.4, 135.8, -917.1, 137.8, -914.9, 139.8, -912.5, 141.7, -910.0, 143.2, -907.2, 144.2, -904.2, 144.6, -901.2, 144.4, -898.3, 143.7, -895.7, 142.4, -893.2, 140.6, -891.1, 138.5, -889.3, 136.1, -887.6, 133.7, -885.5, 131.5, -883.1, 129.7, -880.4, 128.6, -877.4, 128.0, -874.4, 127.8, -871.4, 127.9, -868.5, 127.9, -865.5, 127.6, -862.5, 127.3] },
    { name: 'Last Light', newer: true, surface: 'dirt', half: 0.75, pts: [-935.8, -137.4, -937.8, -135.1, -939.5, -132.7, -941.0, -130.1, -942.2, -127.3, -943.1, -124.5, -944.0, -121.6, -944.6, -118.7, -945.0, -115.7, -945.1, -112.7, -944.8, -109.7, -944.0, -106.8, -943.0, -104.0, -941.9, -101.2, -940.6, -98.5, -939.3, -95.8, -938.1, -93.1, -937.1, -90.3, -936.4, -87.4, -936.1, -84.4, -935.8, -81.4, -935.3, -78.4, -934.6, -75.5, -933.6, -72.7, -932.0, -70.2, -930.0, -68.0, -927.7, -66.1, -925.2, -64.4, -922.8, -62.5, -920.7, -60.5, -918.9, -58.1, -917.4, -55.5, -916.0, -52.8, -914.4, -50.3, -912.5, -48.0, -910.3, -46.0, -907.8, -44.3, -905.2, -42.8, -902.5, -41.5, -899.8, -40.3, -897.0, -39.2, -894.2, -38.2, -891.5, -36.9, -888.9, -35.4, -886.5, -33.6, -884.3, -31.6, -882.2, -29.4, -880.1, -27.3, -877.8, -25.4, -875.4, -23.6, -872.7, -22.2, -869.9, -21.3, -866.9, -20.8, -863.9, -20.7, -860.9, -20.5, -858.0, -20.2, -855.1, -19.4, -852.4, -18.1, -849.9, -16.4, -847.7, -14.4, -845.7, -12.2, -843.8, -9.8, -842.1, -7.4, -840.5, -4.9, -838.8, -2.4, -837.1, 0.1, -835.1, 2.3, -832.8, 4.3, -830.3, 5.9, -827.7, 7.3, -824.9, 8.5, -822.1, 9.5, -819.2, 10.2, -816.3, 10.8, -813.3, 11.1, -810.3, 11.3, -807.3, 11.3, -804.3, 11.3, -801.3, 11.3, -798.3, 11.4, -795.4, 11.9, -792.8, 13.5, -790.5, 15.4, -788.5, 17.6, -787.0, 20.2, -786.5, 23.1, -787.0, 26.0, -788.2, 28.8, -789.8, 31.3, -792.0, 33.3, -794.7, 34.6, -797.6, 35.3, -800.6, 35.3, -803.6, 35.0, -806.5, 34.4, -809.4, 33.8, -812.3, 33.1, -815.3, 33.0, -818.2, 33.7, -820.8, 35.1, -823.4, 36.6, -826.0, 38.1, -828.7, 39.4, -831.6, 40.2, -834.5, 40.4, -837.5, 39.9, -840.2, 38.8, -842.9, 37.4, -845.5, 36.0, -848.2, 34.7, -851.1, 33.7, -854.0, 33.5, -857.0, 33.9, -859.9, 34.6, -862.7, 35.6, -865.5, 36.7, -868.3, 37.6, -871.3, 38.2, -874.3, 38.2, -877.2, 37.5, -880.0, 36.7, -883.0, 36.2, -886.0, 36.3, -888.9, 36.9, -891.8, 37.7, -894.7, 38.4, -897.7, 38.7, -900.6, 38.8, -903.6, 38.5, -906.5, 37.7, -909.2, 36.5, -911.6, 34.7, -913.5, 32.4, -914.9, 29.7, -915.8, 26.8, -916.5, 23.9, -917.1, 21.0, -917.9, 18.1, -919.2, 15.5, -921.1, 13.1, -923.2, 10.9, -925.3, 8.8, -927.5, 6.8, -929.6, 4.7, -931.8, 2.6, -934.0, 0.6, -936.2, -1.4, -938.4, -3.5, -940.6, -5.5] },
    { name: 'Lizard Line', newer: true, surface: 'rock', half: 1.1, pts: [513.9, 784.6, 514.0, 781.6, 514.6, 778.7, 515.5, 775.8, 516.8, 773.1, 518.0, 770.4, 518.6, 767.5, 518.8, 764.5, 518.6, 761.5, 518.3, 758.5, 518.1, 755.5, 518.1, 752.5, 518.3, 749.6, 518.5, 746.6, 518.7, 743.6, 518.8, 740.6, 518.7, 737.6, 518.5, 734.6, 518.1, 731.7, 517.8, 728.7, 517.5, 725.7, 517.4, 722.7, 517.7, 719.8, 518.6, 716.9, 520.1, 714.3, 522.0, 712.0, 524.2, 710.0, 526.7, 708.3, 529.3, 706.8, 531.9, 705.4, 534.5, 703.9, 537.0, 702.2, 539.1, 700.1, 541.1, 697.9, 542.9, 695.5, 544.8, 693.2, 546.9, 691.1, 549.3, 689.3, 552.0, 688.0, 555.0, 687.6, 557.9, 687.7, 560.9, 688.1, 563.9, 688.5, 566.8, 688.8, 569.8, 689.0, 572.8, 688.7, 575.7, 688.1, 578.7, 687.5, 581.6, 687.0, 584.6, 686.9, 587.6, 687.2, 590.5, 688.0, 593.2, 689.2, 595.9, 690.5, 598.7, 691.6, 601.6, 692.4, 604.5, 692.9, 607.5, 693.0, 610.5, 692.8, 613.4, 692.1, 616.2, 691.2, 619.1, 690.3, 622.0, 689.5, 625.0, 689.1, 627.9, 689.3, 630.8, 690.2, 633.4, 691.7, 635.6, 693.6, 637.7, 695.8, 639.8, 697.9, 642.0, 699.9, 644.5, 701.5, 647.3, 702.5, 650.3, 702.9, 653.3, 702.7, 656.2, 702.0, 659.0, 700.9, 661.6, 699.6, 664.3, 698.3, 667.0, 696.9, 669.7, 695.8, 672.6, 695.1, 675.6, 694.9, 678.6, 695.4, 681.4, 696.4, 684.1, 697.6, 686.9, 698.8, 689.7, 699.7, 692.7, 700.1, 695.6, 699.9, 698.5, 699.2, 701.3, 698.1, 704.0, 696.8, 706.8, 695.6, 709.6, 694.6, 712.5, 693.9, 715.5, 693.6, 718.4, 693.4, 721.4, 693.0, 724.3, 692.2, 727.0, 690.9, 729.4, 689.2, 731.8, 687.4, 734.3, 685.7, 736.9, 684.4, 739.8, 683.5, 742.8, 683.3, 745.8, 683.6, 748.6, 684.3, 751.5, 685.4, 754.3, 686.3, 757.2, 687.0, 760.2, 687.1, 763.1, 686.6, 766.0, 685.8, 768.8, 684.6, 771.5, 683.3, 774.1, 681.9, 776.8, 680.5, 779.5, 679.4, 782.4, 678.5, 785.3, 678.1, 788.3, 678.1, 791.3, 678.6, 794.1, 679.5, 796.9, 680.6, 799.6, 681.8, 802.5, 682.8, 805.4, 683.2, 808.4, 683.0, 811.3, 682.2, 814.2, 681.4, 817.1, 680.8, 820.1, 680.5, 823.1, 680.6, 826.0, 680.9, 829.0, 681.5, 831.9, 682.2, 834.7, 683.2, 837.4, 684.4, 840.0, 685.9, 842.7, 687.2, 845.5, 688.2, 848.5, 688.6, 851.5, 688.6] },
    { name: 'Desert Varnish', newer: true, surface: 'rock', half: 1.1, pts: [337.7, 886.1, 340.7, 886.6, 343.4, 887.7, 345.9, 889.5, 347.8, 891.7, 349.4, 894.3, 350.7, 897.0, 351.8, 899.8, 353.0, 902.5, 354.2, 905.3, 355.6, 907.9, 357.2, 910.4, 359.2, 912.7, 361.5, 914.6, 364.1, 916.1, 366.9, 917.0, 369.9, 917.4, 372.9, 917.4, 375.9, 917.0, 378.7, 916.2, 381.5, 915.0, 384.1, 913.6, 386.6, 911.8, 388.7, 909.7, 390.4, 907.3, 391.6, 904.6, 392.5, 901.7, 392.9, 898.7, 392.9, 895.7, 392.6, 892.7, 392.0, 889.8, 391.1, 887.0, 389.9, 884.2, 388.8, 881.4, 388.0, 878.5, 387.5, 875.6, 387.3, 872.6, 387.7, 869.6, 388.8, 866.8, 390.7, 864.5, 393.0, 862.6, 395.7, 861.2, 398.5, 860.2, 401.4, 859.4, 404.4, 859.2, 407.3, 859.7, 410.1, 860.8, 412.6, 862.3, 414.8, 864.4, 416.6, 866.8, 418.0, 869.4, 419.3, 872.1, 420.5, 874.9, 421.8, 877.6, 423.4, 880.1, 425.3, 882.4, 427.4, 884.5, 429.8, 886.3, 432.4, 887.8, 435.1, 889.1, 437.9, 890.2, 440.7, 891.2, 443.5, 892.3, 446.3, 893.4, 449.0, 894.7, 451.7, 896.0, 454.4, 897.4, 457.0, 898.8, 459.7, 900.3, 462.3, 901.8, 464.7, 903.4, 467.0, 905.4, 469.2, 907.4, 471.3, 909.6, 473.2, 911.9, 475.0, 914.3, 476.7, 916.7, 478.4, 919.3, 480.0, 921.8, 481.7, 924.2, 483.7, 926.5, 486.0, 928.4, 488.6, 929.9, 491.5, 930.8, 494.4, 931.1, 497.4, 931.2, 500.4, 931.1, 503.4, 931.2, 506.4, 931.4, 509.4, 931.8, 512.4, 932.2, 515.3, 932.5, 518.3, 932.7, 521.3, 932.7, 524.3, 932.5, 527.3, 931.9, 530.2, 931.1, 533.0, 930.1, 535.7, 928.9, 538.5, 927.7, 541.2, 926.4, 543.9, 925.2, 546.8, 924.3, 549.7, 923.6, 552.7, 923.3, 555.7, 923.6, 558.6, 924.4, 561.3, 925.5, 564.1, 926.6, 566.9, 927.7, 569.8, 928.6, 572.7, 929.3, 575.6, 929.9, 578.6, 930.1, 581.6, 929.7, 584.4, 928.6, 587.0, 927.3, 589.8, 926.1, 592.7, 925.4, 595.7, 925.2, 598.7, 925.5, 601.6, 926.2, 604.4, 927.4, 607.0, 928.8, 609.4, 930.7, 611.5, 932.7, 613.4, 935.0, 615.1, 937.6, 616.3, 940.3, 617.0, 943.2, 617.3, 946.2, 617.2, 949.2, 617.0, 952.2, 616.8, 955.2, 616.8, 958.2, 617.2, 961.2, 618.0, 964.0, 619.4, 966.7, 621.1, 969.2, 623.0, 971.5, 625.0, 973.7, 627.1, 975.8, 629.2, 978.0] },
    { name: 'Moonwalk', newer: true, surface: 'rock', half: 1.1, pts: [593.9, 815.4, 596.8, 814.7, 599.7, 814.0, 602.6, 813.4, 605.6, 812.9, 608.5, 812.2, 611.3, 811.2, 613.7, 809.4, 615.9, 807.4, 617.9, 805.2, 620.1, 803.1, 622.4, 801.3, 625.1, 800.0, 628.0, 799.4, 631.0, 799.4, 633.9, 800.0, 636.7, 801.0, 639.5, 802.2, 642.2, 803.4, 645.0, 804.5, 647.9, 805.0, 650.9, 805.0, 653.8, 804.3, 656.6, 803.2, 659.3, 802.0, 662.0, 800.8, 664.8, 799.8, 667.8, 799.2, 670.7, 799.2, 673.7, 799.8, 676.5, 800.8, 679.2, 802.0, 682.0, 803.2, 684.8, 804.1, 687.7, 804.6, 690.7, 804.5, 693.6, 803.8, 696.4, 802.6, 698.9, 801.1, 701.4, 799.4, 703.8, 797.7, 706.2, 795.9, 708.7, 794.3, 711.3, 792.8, 714.0, 791.5, 716.8, 790.5, 719.7, 789.8, 722.7, 789.4, 725.7, 789.4, 728.7, 789.7, 731.6, 790.3, 734.5, 791.0, 737.4, 791.8, 740.2, 792.6, 743.1, 793.4, 746.0, 794.1, 748.9, 794.8, 751.8, 795.6, 754.6, 796.7, 757.2, 798.2, 759.6, 799.9, 762.0, 801.7, 764.3, 803.7, 766.5, 805.6, 768.7, 807.6, 770.9, 809.6, 773.1, 811.7, 775.2, 813.9, 777.1, 816.1, 779.0, 818.4, 780.9, 820.7, 782.7, 823.1, 784.4, 825.6, 786.1, 828.0, 788.0, 830.4, 790.0, 832.6, 792.1, 834.6, 794.4, 836.6, 796.8, 838.4, 799.2, 840.1, 801.8, 841.7, 804.4, 843.0, 807.2, 844.1, 810.1, 844.8, 813.1, 845.2, 816.1, 845.3, 819.1, 845.2, 822.0, 845.4, 825.0, 846.0, 827.6, 847.5, 829.8, 849.4, 831.8, 851.7, 833.7, 854.0, 835.6, 856.3, 837.6, 858.5, 839.7, 860.6, 841.7, 862.8, 843.6, 865.1, 845.4, 867.5, 847.1, 870.0, 848.7, 872.5, 850.3, 875.0, 851.8, 877.6, 853.2, 880.2, 854.5, 882.9, 856.0, 885.5, 857.7, 888.0, 859.7, 890.2, 861.9, 892.2] },
    { name: 'Sidewinder', newer: true, surface: 'rock', half: 1.1, pts: [624.4, 1001.9, 625.6, 1004.7, 626.6, 1007.4, 627.7, 1010.3, 628.6, 1013.1, 629.1, 1016.0, 629.5, 1019.0, 629.6, 1022.0, 629.8, 1025.0, 630.6, 1027.9, 632.0, 1030.5, 634.0, 1032.7, 636.4, 1034.5, 638.9, 1036.1, 641.4, 1037.7, 643.9, 1039.4, 646.3, 1041.2, 648.2, 1043.5, 649.7, 1046.1, 650.6, 1048.9, 651.0, 1051.9, 650.9, 1054.9, 650.4, 1057.8, 649.7, 1060.7, 649.0, 1063.6, 648.4, 1066.6, 647.9, 1069.5, 647.2, 1072.4, 646.3, 1075.2, 644.9, 1077.9, 643.0, 1080.2, 640.8, 1082.2, 638.2, 1083.8, 635.6, 1085.2, 633.0, 1086.6, 630.5, 1088.3, 628.3, 1090.3, 626.4, 1092.6, 624.9, 1095.2, 623.8, 1098.0, 623.1, 1100.9, 622.4, 1103.8, 621.7, 1106.7, 620.9, 1109.6, 620.0, 1112.4, 619.1, 1115.3, 618.1, 1118.1, 616.8, 1120.8, 615.4, 1123.4, 614.0, 1126.1, 612.6, 1128.7, 611.0, 1131.3, 609.2, 1133.6, 607.1, 1135.7, 604.7, 1137.5, 602.0, 1138.8, 599.2, 1139.9, 596.3, 1140.7, 593.4, 1141.3, 590.4, 1141.8, 587.5, 1142.1, 584.5, 1142.6, 581.6, 1143.3, 578.9, 1144.5, 576.3, 1146.0, 574.0, 1147.9, 572.1, 1150.2, 570.6, 1152.8, 569.5, 1155.6, 568.6, 1158.4, 567.7, 1161.3, 566.6, 1164.1, 565.2, 1166.7, 563.3, 1169.0, 561.1, 1171.0, 558.6, 1172.7, 556.0, 1174.2, 553.3, 1175.5, 550.6, 1176.8, 547.9, 1178.1, 545.4, 1179.6, 542.9, 1181.3, 540.6, 1183.3, 538.6, 1185.5, 536.9, 1187.9, 535.6, 1190.6, 534.5, 1193.4, 533.7, 1196.3, 532.8, 1199.2, 532.0, 1202.0, 531.2, 1204.9, 530.2, 1207.7, 529.2, 1210.5, 528.3, 1213.4, 527.4, 1216.2, 526.8, 1219.2, 526.5, 1222.1, 526.5, 1225.1, 526.8, 1228.1, 527.3, 1231.0, 528.2, 1233.9, 529.5, 1236.6, 531.0, 1239.2, 532.7, 1241.6, 534.6, 1244.0, 536.5, 1246.2, 538.4, 1248.6, 540.2, 1250.9, 541.9, 1253.4] },
    { name: 'Fossil Alley', newer: true, surface: 'rock', half: 1.1, pts: [210.0, 1056.1, 209.8, 1059.1, 209.7, 1062.1, 209.8, 1065.1, 210.4, 1068.1, 211.0, 1071.0, 211.3, 1074.0, 211.3, 1077.0, 210.8, 1079.9, 210.0, 1082.8, 209.1, 1085.7, 208.5, 1088.6, 208.1, 1091.6, 208.3, 1094.6, 209.2, 1097.5, 210.7, 1100.0, 212.7, 1102.3, 215.1, 1104.1, 217.6, 1105.7, 220.2, 1107.2, 222.9, 1108.6, 225.4, 1110.2, 227.9, 1112.0, 230.2, 1113.9, 232.4, 1115.9, 234.6, 1118.0, 236.5, 1120.3, 238.3, 1122.7, 239.8, 1125.3, 241.1, 1128.0, 242.0, 1130.9, 242.6, 1133.8, 242.7, 1136.8, 242.4, 1139.8, 241.6, 1142.7, 240.4, 1145.4, 239.1, 1148.1, 237.7, 1150.8, 236.6, 1153.5, 235.8, 1156.4, 235.6, 1159.4, 236.1, 1162.4, 237.1, 1165.2, 238.6, 1167.8, 240.5, 1170.2, 242.5, 1172.3, 244.8, 1174.3, 247.1, 1176.2, 249.4, 1178.1, 251.8, 1180.0, 254.1, 1181.9, 256.3, 1183.9, 258.5, 1186.0, 260.6, 1188.2, 262.6, 1190.4, 264.5, 1192.7, 266.4, 1195.0, 268.4, 1197.3, 270.6, 1199.3, 273.1, 1201.0, 275.8, 1202.3, 278.6, 1203.5, 281.3, 1204.8, 283.8, 1206.4, 286.1, 1208.3, 288.1, 1210.5, 289.7, 1213.1, 291.0, 1215.8, 291.7, 1218.7, 292.1, 1221.7, 292.3, 1224.7, 292.4, 1227.7, 292.7, 1230.7, 293.0, 1233.6, 293.3, 1236.6, 293.7, 1239.6, 294.0, 1242.6, 294.4, 1245.6, 294.7, 1248.6, 295.2, 1251.5, 295.8, 1254.5, 296.4, 1257.4, 297.0, 1260.4, 297.4, 1263.4, 297.7, 1266.3, 297.9, 1269.3, 297.8, 1272.3, 297.6, 1275.3, 297.0, 1278.3, 296.1, 1281.1, 294.7, 1283.8, 293.0, 1286.3, 291.0, 1288.5, 289.0, 1290.7, 287.3, 1293.2, 285.8, 1295.8, 284.7, 1298.6, 284.1, 1301.6, 284.2, 1304.5, 285.0, 1307.4, 286.6, 1309.9, 288.7, 1312.1, 291.1, 1313.9, 293.7, 1315.4, 296.5, 1316.6, 299.4, 1317.3, 302.3, 1318.0, 305.2, 1318.8, 308.1, 1319.5, 311.1, 1320.2, 314.0, 1320.8, 316.9, 1321.5, 319.9, 1322.1, 322.8, 1322.6, 325.8, 1323.0, 328.8, 1323.2, 331.8, 1323.2, 334.8, 1323.0, 337.7, 1322.4, 340.6, 1321.6, 343.4, 1320.5, 346.2, 1319.3, 348.8, 1317.9, 351.5, 1316.6, 354.4, 1315.6, 357.3, 1314.7, 360.2, 1314.2, 363.2, 1314.2, 366.1, 1314.8, 368.8, 1316.2, 371.0, 1318.2, 372.9, 1320.6, 374.4, 1323.2, 375.9, 1325.8, 377.3, 1328.4, 379.0, 1330.9, 381.3, 1332.8, 384.0, 1334.1, 386.9, 1334.9, 389.8, 1335.5, 392.8, 1336.1, 395.7, 1336.7, 398.5, 1337.9, 400.9, 1339.6, 403.0, 1341.8, 404.8, 1344.2, 406.5, 1346.7, 408.1, 1349.2, 409.7, 1351.7, 411.5, 1354.2, 413.4, 1356.5, 415.4, 1358.7, 417.7, 1360.6, 420.1, 1362.4, 422.7, 1363.9, 425.4, 1365.2, 428.3, 1366.2, 431.1, 1367.0, 434.1, 1367.6, 437.1, 1367.9, 440.1, 1368.0, 443.1, 1367.8, 446.0, 1367.3, 448.9, 1366.4, 451.6, 1365.2, 454.1, 1363.5, 456.2, 1361.3, 457.8, 1358.8, 459.1, 1356.1, 460.2, 1353.3, 461.3, 1350.5, 462.4, 1347.7, 463.5, 1344.9, 464.5, 1342.1, 465.4, 1339.2, 465.9, 1336.3, 466.1, 1333.3, 466.2, 1330.3, 466.4, 1327.3, 466.9, 1324.3, 467.7, 1321.4, 469.0, 1318.7, 470.9, 1316.4, 473.3, 1314.7, 476.1, 1313.5, 479.0, 1312.8, 482.0, 1312.5, 485.0, 1312.6, 487.9, 1313.1, 490.7, 1314.2, 493.5, 1315.3, 496.3, 1316.4, 499.2, 1317.3, 502.1, 1318.0, 505.1, 1318.5, 508.1, 1318.6, 511.0, 1318.2, 513.8, 1317.2, 516.3, 1315.5, 518.3, 1313.2, 519.9, 1310.7, 521.3, 1308.0, 522.6, 1305.3, 523.9, 1302.6, 525.7, 1300.2, 528.0, 1298.3, 530.6, 1296.8, 533.4, 1295.7, 536.3, 1295.0, 539.2, 1294.4, 542.2, 1293.7, 545.0, 1292.8, 547.7, 1291.5, 550.0, 1289.6, 552.0, 1287.4, 553.8, 1284.9, 555.1, 1282.2, 555.9, 1279.4, 556.2, 1276.4, 555.7, 1273.4, 554.6, 1270.7, 552.9, 1268.2, 550.8, 1266.0, 548.4, 1264.2, 545.9, 1262.6, 543.1, 1261.5, 540.3, 1260.4, 537.6, 1259.0, 535.3, 1257.1, 533.3, 1254.9, 531.5, 1252.4, 530.0, 1249.9, 528.5, 1247.3, 527.1, 1244.6, 525.7, 1241.9, 524.3, 1239.3, 522.8, 1236.7, 521.1, 1234.2, 519.3, 1231.8, 517.5, 1229.4, 515.9, 1226.9, 514.4, 1224.2, 513.0, 1221.6, 511.7, 1218.9, 510.4, 1216.1, 509.2, 1213.4] },
    // Roads and trails that stopped just short of the next one on the redrawn land (2026-12-29): the last few metres of each, by hand.
    { name: 'Mesa Road', after: true, surface: 'gravel', half: 2.2, pts: [-682.0, 1069.0, -681.2, 1066.5, -680.1, 1062.9, -679.0, 1059.0, -678.2, 1056.1, -677.3, 1053.1, -676.4, 1050.0, -675.5, 1047.0, -674.7, 1044.1, -673.8, 1041.3, -673.0, 1038.6, -672.0, 1036.0, -670.5, 1032.8, -668.9, 1029.8, -667.0, 1027.5, -664.9, 1025.9, -662.6, 1024.9, -660.0, 1024.5, -656.8, 1024.9, -653.4, 1025.8, -651, 1026.5] },
    { name: 'Headlands Road', after: true, surface: 'road', half: 3, pts: [-1122.6, -331.0, -1124.5, -332.2, -1127.0, -333.6, -1129.3, -334.6, -1132.0, -335.4, -1134.7, -335.7, -1137.8, -335.9, -1140, -336] },
    { name: 'Creekside', after: true, surface: 'dirt', half: 1, pts: [-255.0, 290.0, -256.6, 292.6, -259.4, 295.6, -260, 299.6, -259, 303.4, -257.2, 306.8, -256.0, 310.0, -256.3, 313.7, -256.7, 317.4, -257, 320] },
    { name: 'Oak Hollow', after: true, surface: 'dirt', half: 1, pts: [-800.0, 170.0, -802.1, 171.2, -805.0, 172.9, -808.0, 175.0, -810.0, 176.8, -812.1, 178.9, -814.1, 181.0, -816.0, 183.0, -818.2, 185.5, -820.2, 187.9, -822.0, 190.0, -824.4, 192.9, -826, 195] },
    { name: 'Tea Garden Trail', after: true, surface: 'dirt', half: 1, pts: [1130, 652, 1129.9, 649.8, 1129.7, 646.8, 1129.4, 643.3, 1129.0, 640.0, 1128.4, 637.0, 1127.7, 634.0, 1126.9, 631.0, 1126.0, 628.0, 1125.1, 625.0, 1124.1, 621.9, 1123.1, 618.9, 1122.0, 616.0, 1120.9, 613.3, 1119.7, 610.6, 1118.4, 608.2, 1117.0, 606.0, 1114.6, 603.5, 1111.9, 601.4, 1110.0, 600.0] },
    { name: 'Maple Run', after: true, surface: 'dirt', half: 1, pts: [1307, 788, 1310, 787.7, 1312.8, 788.3, 1315.2, 789.9, 1318.1, 790.5, 1320.3, 792.4, 1322.4, 794.6, 1325.1, 795.5, 1329, 795] },
    { name: 'Sakura Riverwalk', after: true, surface: 'dirt', half: 1.2, pts: [1050.0, -320.0, 1051.4, -322.3, 1053.5, -325.5, 1056.0, -328.0, 1059.0, -329.4, 1062.4, -330.1, 1066.0, -330.0, 1068.6, -329.2, 1071.3, -327.9, 1074.1, -326.2, 1077.0, -324.0, 1079.1, -322.2, 1081.3, -320.0, 1083.6, -317.6, 1085.9, -315.2, 1088.0, -313.0, 1090.0, -311.0, 1092.6, -308.6, 1094.8, -306.6, 1096.9, -304.7, 1099.0, -303.0, 1102.0, -300.6, 1105.0, -297.6, 1107.8, -294.7] },
    // Down from the Fog Cove Chair's top, over Bald Knob, to Knob Road (Finn, 2026-12-30: "more chairlifts"), routed by tools/latetrail.mjs.
    { name: 'Halyard', newer: true, after: true, surface: 'dirt', half: 0.75, pts: [-817.1, 663.3, -814.1, 663.8, -811.2, 664.3, -808.3, 665.0, -805.4, 665.8, -802.5, 666.8, -799.8, 668.1, -797.4, 669.9, -795.3, 672.0, -793.4, 674.2, -791.6, 676.7, -789.9, 679.2, -788.7, 681.9, -787.6, 684.7, -786.9, 687.6, -786.4, 690.6, -786.1, 693.5, -786.0, 696.5, -786.0, 699.5, -786.1, 702.5, -786.3, 705.5, -786.7, 708.5, -787.2, 711.4, -788.1, 714.3, -789.6, 716.9, -791.5, 719.2, -793.6, 721.3, -796.0, 723.2, -798.4, 724.9, -800.9, 726.6, -803.6, 728.0, -806.3, 729.1, -809.2, 729.9, -812.2, 730.0, -815.2, 729.3, -817.9, 728.2, -820.6, 726.8, -823.1, 725.2, -825.6, 723.6, -827.9, 721.6, -830.1, 719.6, -832.3, 717.5, -834.3, 715.3, -836.2, 713.0, -838.0, 710.6, -839.8, 708.2, -841.7, 705.9, -843.7, 703.6, -845.8, 701.5, -847.9, 699.3, -850.2, 697.4, -852.6, 695.6, -855.1, 693.9, -857.7, 692.4, -860.3, 691.0, -863.0, 689.6, -865.8, 688.5, -868.6, 687.5, -871.3, 686.3, -874.0, 684.9, -876.3, 683.0, -878.4, 680.9, -880.3, 678.6, -882.0, 676.1, -883.6, 673.6, -885.3, 671.1, -887.0, 668.6, -888.6, 666.1, -890.3, 663.6, -891.9, 661.1, -893.2, 658.4, -894.3, 655.6, -895.0, 652.7, -895.5, 649.7, -895.9, 646.7, -896.0, 643.7, -896.0, 640.7, -895.9, 637.8, -895.7, 634.8, -895.4, 631.8, -894.8, 628.8, -894.0, 626.0, -892.6, 623.3, -891.2, 620.7, -889.6, 618.1, -888.0, 615.6, -886.4, 613.1, -884.7, 610.6, -883.0, 608.1, -881.4, 605.6, -879.7, 603.1, -878.0, 600.6, -876.4, 598.1, -874.7, 595.6, -873.0, 593.1, -871.3, 590.7, -869.5, 588.2, -867.8, 585.8, -866.0, 583.4, -864.2, 581.0, -862.4, 578.6, -860.5, 576.2, -858.6, 574.0, -856.5, 571.8, -854.4, 569.6, -851.5, 566.3] },
  ],
};
// Station yards (Finn, 2026-12-21, off the train at Alm Halt: "a little cluttered ... a little flat plateau there or something. Just
// paths that make sense when you get to the train station"). A halt the search left on a slope is given a better place by hand: the
// halt moves to { x, z, face } on a level square of gravel (`square`: a run of [x, z, metres]), its railway ends at `end` with the
// deck at the square's own level (railway.js, trains.js draw the station house at the buffers), and `ways` are new paths out of it,
// each cut to an even grade of its own; `level`: a round stand under the square, where no way levels it; `bare`: the gravel is laid over bare rock (level for `flat` metres at `from`, then down to `to`), whatever the ground about it does. Laid with the late trails, so nothing placed moves.
const YARDS = {
  fourwinds: [{
    halt: 'Alm Halt', x: 51.2, z: -911.6, face: 2.07, end: [52.5, -901.5], deck: 264.75,
    square: [[50.5, -908.5, 4.5], [50.5, -913.5, 4.5], [46.5, -911.5, 4.5], [53, -910, 3]],
    // The signpost where the ways part: what each arm says, and the spot its way sets off toward.
    signs: { at: [47.6, -917.4], arms: [['Hollis Square · down', 34, -905], ['Nordspitz · by the Spiegelsee Chair', 36, -913.5], ['Hut Road · west', 36, -911], ['Gondola · bike trails', 45.3, -900], ['Alm Launch', 64, -899]] },
    ways: [{ name: 'Stationsweg', surface: 'gravel', half: 1.5, flat: 6, from: 264.7, to: 262.4, pts: [46, -911, 40, -911, 34, -909.5, 28, -907, 22, -904.5, 16, -903, 10.5, -902, 5, -901.2] }],
  }, {
    // Hoodoo Halt (Finn, 2026-12-22: "when you get off the train in hoodoo, it's so empty"): out from between the viaduct's piers, on a level
    // yard beside them. The track still ends where it did (`track`), so nothing of the railway moved; no station house, but a shade roof
    // (`shelter`: its middle and the way it faces). Its apron runs down to Hoodoo Alley.
    halt: 'Hoodoo Halt', x: 438, z: 1352, face: Math.PI, track: [440, 1335], level: [433, 1353, 9.5], shelter: [433.5, 1360, Math.PI],
    square: [[433, 1353, 9], [440.5, 1344.5, 3], [438, 1340.5, 3], [435, 1337.5, 3], [430, 1340.5, 3], [426, 1337.5, 3], [421, 1337.5, 3], [417, 1333.5, 3], [416, 1329.5, 3], [412, 1326.5, 3], [410, 1321.5, 3], [407, 1317, 3], [407, 1312, 3]], bare: true,
    signs: { at: [434, 1343.2], arms: [['Hollis Square · north', 302, 965], ['The Committee', 814.9, 941.6], ['The Late Gerald', 236.8, 1288.1], ['The drive-in', -50.1, 1194]] },
    ways: [],
  }],
};
// Heights along a way: level, then down, eased in and out over 6 m.
function wayGrade(pts, { flat, from, to }) {
  const s = [0];
  for (let i = 2; i < pts.length; i += 2) s.push(s.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  const L = s.at(-1) - flat, E = 6;
  return s.map(m => { const d = m - flat; return from + (to - from) * (d < 0 ? 0 : d < E ? d * d / (2 * E) : d < L - E ? d - E / 2 : L - E - (L - d) * (L - d) / (2 * E)) / (L - E); });
}
function layYards() {
  const lines = [], gravel = NAMES.indexOf('gravel');
  for (const y of YARDS[MAP_ID] || []) {
    const h = LOOP.find(o => o.name === y.halt);
    if (!h) continue;
    Object.assign(h, { x: y.x, z: y.z, face: y.face, end: y.end, deck: y.deck, signs: y.signs, track: y.track, shelter: y.shelter, square: y.square });
    if (y.level) { const [x, z, r] = y.level; STANDS.push([x, z, r, height(x, z)]); }   // levelStands takes it up with the rest
    if (y.shelter) { const [x, z, a] = y.shelter, s = Math.sin(a), c = Math.cos(a); addSolid(x - s * 1.3, z - c * 1.3, s, c, 4, 0.15); }   // its back wall
    for (const t of y.ways) {
      const pts = curve(t.pts), p = { name: t.name, surface: t.surface, half: t.half, pts, late: true, grade: wayGrade(pts, t) };
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < pts.length; i += 2) {
        x0 = Math.min(x0, pts[i]); z0 = Math.min(z0, pts[i + 1]); x1 = Math.max(x1, pts[i]); z1 = Math.max(z1, pts[i + 1]);
        stamp(grid, pts[i], pts[i + 1], t.half, NAMES.indexOf(t.surface), true);
        if (i) lines.push([pts[i - 2], pts[i - 1], pts[i], pts[i + 1], t.half + 1.5]);
      }
      PATHS.push(p); BOXES.set(p, [x0, z0, x1, z1]); indexPath(p); YARD_WAYS.push(p);
    }
    for (const [x, z, r] of y.square) { stamp(grid, x, z, r, gravel, !y.bare); lines.push([x, z, x + 0.1, z, r + 1]); }
  }
  clearLines(lines);
}
// A smooth line through the points given (Catmull-Rom), a point a metre or so.
function curve(p) {
  const n = p.length / 2, at = i => { const k = Math.max(0, Math.min(n - 1, i)); return [p[2 * k], p[2 * k + 1]]; }, out = [];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]));
    for (let k = 0; k < m; k++) { const t = k / m; for (const j of [0, 1]) out.push(Math.round(5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) / 10); }
  }
  out.push(p[2 * n - 2], p[2 * n - 1]);
  return out;
}
export const LATE = [];
let lateLaid = false;
export function layLateTrails() {
  if (lateLaid) return LATE;
  lateLaid = true;
  const lines = [];
  for (const t of LATE_TRAILS[MAP_ID] || []) {
    const kind = NAMES.indexOf(t.surface);
    const p = { name: t.name, surface: t.surface, half: t.half, pts: t.pts.slice(), late: true, ...(t.newer && { newer: true }), ...(t.after && { after: true }) };
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < p.pts.length; i += 2) {
      const x = p.pts[i], z = p.pts[i + 1];
      x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
      if (!i) continue;
      const ax = p.pts[i - 2], az = p.pts[i - 1], len = Math.hypot(x - ax, z - az);
      for (let u = 0; u <= len; u += 0.5) stamp(grid, ax + (x - ax) * u / len, az + (z - az) * u / len, t.half, kind, true);
      lines.push([ax, az, x, z, t.half + 1.5]);
    }
    PATHS.push(p); BOXES.set(p, [x0, z0, x1, z1]); indexPath(p); LATE.push(p);
  }
  clearLines(lines);
  layYards();
  raiseSpans();
  if (MAP_ID === 'fourwinds') Object.assign(SIGHTS.find(s => s.n === 'The Hot Spring Tub'), { x: -207, z: 1091 });   // it stood under a cliff no trail goes down: now on the rim, by its own footpath (hikespots.js)
  return LATE;
}
// The bridges that leave from higher up their road than they did, and the stretches of road cut level (HIGHER, LEVELED in relaid.js). A road keeps as many points as it had, in order:
// what it lost off its end is spread back over the last REACH_BACK of them.
const REACH_BACK = 40;
function raiseSpans() {
  const road = NAMES.indexOf('road'), lines = [], box = p => { const xs = p.pts.filter((_, i) => !(i % 2)), zs = p.pts.filter((_, i) => i % 2); BOXES.set(p, [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]); };
  const by = (p, [x, z]) => { let best = Infinity, k = 0; for (let i = 0; i < p.pts.length; i += 2) { const d = Math.hypot(p.pts[i] - x, p.pts[i + 1] - z); if (d < best) { best = d; k = i / 2; } } return [k, best]; };
  const ends = (p, [x, z]) => [0, p.pts.length - 2].some(i => Math.hypot(p.pts[i] - x, p.pts[i + 1] - z) < 5), moved = HIGHER[MAP_ID] || [];
  for (const [a, b, A, B] of moved) {
    const br = BRIDGES.find(o => Math.hypot(o.a[0] - a[0], o.a[1] - a[1]) < 1 && Math.hypot(o.b[0] - b[0], o.b[1] - b[1]) < 1), deck = PATHS.find(p => p.surface === 'road' && ends(p, a) && ends(p, b));
    const to = [[a, A], [b, B]].map(([was, now]) => {
      const p = PATHS.filter(q => q !== deck && q.surface === 'road' && ends(q, was)).sort((q, r) => by(q, now)[1] - by(r, now)[1])[0], n = p.pts.length / 2, [k] = by(p, now), last = Math.hypot(p.pts[2 * n - 2] - was[0], p.pts[2 * n - 1] - was[1]) < 5;
      const at = [p.pts[2 * k], p.pts[2 * k + 1]], gone = last ? n - 1 - k : k, m = Math.min(n - 1, gone + REACH_BACK), i0 = last ? n - 1 - m : m, old = p.pts.slice();
      if (!gone) return at;
      for (let i = last ? k : 0; i < (last ? n - 1 : k); i++) { const [x, z, u, v] = old.slice(2 * i, 2 * i + 4), l = Math.hypot(u - x, v - z); for (let s = 0; s <= l; s += 0.5) { const X = x + (u - x) * s / l, Z = z + (v - z) * s / l; if (Math.hypot(X - at[0], Z - at[1]) > p.half + 1) stamp(grid, X, Z, p.half + 0.3, 0, false, WATER0); } }
      p.pts = old.slice();
      for (let i = 0; i <= m; i++) {                                         // from the point where nothing changes to the new end
        const t = Math.abs(k - i0) * i / m, f = Math.floor(t), g = Math.min(f + 1, Math.abs(k - i0)), dir = last ? 1 : -1, j = i0 + dir * i, q = i0 + dir * f, r = i0 + dir * g;
        for (const c of [0, 1]) p.pts[2 * j + c] = +(old[2 * q + c] + (old[2 * r + c] - old[2 * q + c]) * (t - f)).toFixed(2);
      }
      box(p); indexPath(p);
      return at;
    });
    const [p0, p1] = to, len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = deck.pts.length / 2, flip = Math.hypot(deck.pts[0] - a[0], deck.pts[1] - a[1]) > 5;
    Object.assign(br, { a: p0, b: p1, len, heading: Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), ya: height(...p0, false), yb: height(...p1, false), under: true }); byCount = -1;      // (bridgesBy: it has moved)
    deck.pts = Array.from({ length: n }, (_, i) => { const t = flip ? 1 - i / (n - 1) : i / (n - 1); return [0, 1].map(c => +(p0[c] + (p1[c] - p0[c]) * t).toFixed(2)); }).flat();
    for (let s = 0; s <= len; s += 0.5) stamp(grid, p0[0] + (p1[0] - p0[0]) * s / len, p0[1] + (p1[1] - p0[1]) * s / len, deck.half, road);
    box(deck); indexPath(deck); lines.push([...p0, ...p1, br.w / 2 + 1.6]);
    for (const s of SEGMENTS) {                                              // a sprint that began on what is a bridge now begins past it
      const on = i => { const dx = s.pts[i] - p0[0], dz = s.pts[i + 1] - p0[1], sx = Math.sin(br.heading), cz = Math.cos(br.heading), u = dx * sx + dz * cz; return u > -6 && u < len + 6 && Math.abs(dx * cz - dz * sx) < 30; };
      if (!/^The Big Ring/.test(s.name) || !on(0)) continue;
      let i = 0; while (i < s.pts.length - 100 && on(i)) i += 2;
      s.pts.splice(0, i); s.length = 0; for (let k = 2; k < s.pts.length; k += 2) s.length += Math.hypot(s.pts[k] - s.pts[k - 2], s.pts[k + 1] - s.pts[k - 1]);
    }
  }
  for (const [name, a, b] of LEVELED[MAP_ID] || []) {
    const p = PATHS.filter(q => q.name === name).sort((q, r) => by(q, a)[1] + by(q, b)[1] - by(r, a)[1] - by(r, b)[1])[0], [i0] = by(p, a), [i1] = by(p, b), pts = p.pts.slice(2 * Math.min(i0, i1), 2 * Math.max(i0, i1) + 2);
    const lip = moved.some(m => [m[2], m[3]].some(e => Math.hypot(e[0] - b[0], e[1] - b[1]) < 1)), run = [0];
    const back = lip && Math.hypot(pts[0] - b[0], pts[1] - b[1]) > 5;
    if (back) for (let i = 0, j = pts.length - 2; i < j; i += 2, j -= 2) [pts[i], pts[i + 1], pts[j], pts[j + 1]] = [pts[j], pts[j + 1], pts[i], pts[i + 1]];   // a way with a lip begins at it (wayGround)
    for (let i = 2; i < pts.length; i += 2) { run.push(run.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1])); lines.push([pts[i - 2], pts[i - 1], pts[i], pts[i + 1], p.half + 5]); }
    const y0 = height(pts[0], pts[1], false), y1 = height(pts.at(-2), pts.at(-1), false);
    const way = latePath(name, pts, { surface: p.surface, half: p.half, late: true, leveled: true, of: [p, Math.min(i0, i1), back], lip, grade: run.map(r => (lip ? y1 : y0) + (lip ? 0 : y1 - y0) * r / run.at(-1)) });   // (level from a lip)
    YARD_WAYS.push(way);
  }
  clearLines(lines);
  for (const [, , a, b] of moved) for (const br of BRIDGES) if (Math.hypot(br.a[0] - a[0], br.a[1] - a[1]) < 3) { br.ya = height(...br.a, false); br.yb = height(...br.b, false); }
}

// ---- Wider treads, opener corners (Finn, 2026-12-22: "The trails are like, honestly, somehow kind of small. Like they're all sort of
// narrow and the corners are like a little too sharp") ----
// Singletrack was 2 m wide and half its sharp bends turned on a radius of 2 m. Called once everything the modules place as they load stands
// where it stands (main.js and check.mjs, after layLateTrails and before benchTrails, so the new tread is what gets benched), with no dice:
//   every tread is wider (WIDER; not a road's), a little more again round its bends: p.half, and p.wide for each of the path's points;
//   the points round a bend tighter than TURN are eased apart (trailshape.js), at most SHIFT metres, and never nearer to anything
//   there is to find, do or ride than it was already allowed: each thing holds the line for some metres round it (`keep` adds the venues'
//   and the fills', trailkeep.js). Junctions, ends, bridges, jumps, sprint gates and lifts so stay where they are, and so does every find.
// Berms, puddles and sprints go with their trail's line. A bend stays as it was where opening it would take the trail into water or make it steeper.
const WIDER = { dirt: 0.5, groomed: 0.35, gravel: 0.3 }, INBEND = { dirt: 0.6, groomed: 0.6, gravel: 0.4 }, TURN = { dirt: 6.5, groomed: 9, gravel: 8, road: 9 }, SHIFT = 8;
const STEEPEST = { dirt: 0.17, gravel: 0.12, road: 0.09 };   // a moved stretch may be this steep, or as steep as it was
export const halfAt = (p, i) => p.wide ? Math.max(p.wide[i / 2], p.wide[Math.min(p.wide.length - 1, i / 2 + 1)]) : p.half;   // half the width of the piece on from corner i
const wideAt = (p, i) => { if (!p.wide) return p.half; const a = Math.floor(i); return p.wide[a] + (p.wide[Math.min(p.wide.length - 1, a + 1)] - p.wide[a]) * (i - a); };   // and at a point i of the way along its points
let opened = false;
export const LEFT_BEHIND = [];                // the stretches that were left where a trail moved over to another (relaid.js), [x, z, x, z, ...]: grass now, with their caps and finds still along them
// still: [x, z, metres] where nothing about a trail changes, for what is laid later at a stored spot and measures its gap to the treads.
export const STILL = [];                      // what openTrails was told to leave as it is, [x, z, metres]: herds.js keeps off it too
export function openTrails(keep = [], still = []) {
  if (opened) return;
  opened = true;
  STILL.push(...still);
  const kind = p => p.groomed && p.surface === 'dirt' ? 'groomed' : p.surface, SQ = 32, sq = (x, z) => Math.floor(x / SQ) * 65536 + Math.floor(z / SQ);
  const put = (map, x, z, r, v) => { for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) { const k = i * 65536 + j; map.has(k) ? map.get(k).push(v) : map.set(k, [v]); } };
  // The bike parks' dirt pads (a groomed piece with no name, under a berm) are no trails of their own: they go along with the line they lie by.
  const pads = new Set(PATHS.filter(p => p.groomed && !p.name && p.pts.length < 80 && p.pts.every((_, i) => i % 2 || nearestPath(p.pts[i], p.pts[i + 1], q => q.groomed && q.name)[0] < 4)));
  // Trails that ran through another's hairpins go along on its tread instead (relaid.js); the bike park's jumps and berms on what they leave go.
  const relaid = relay(PATHS, RELAID[MAP_ID] ?? []), first = new Map(), along = new Map();
  for (const { p, old, from, to, on } of relaid) {
    if (!first.has(p)) { first.set(p, old); along.set(p, new Uint8Array(old.length / 2)); }
    on.forEach((o, i) => { if (o) along.get(p)[from + i] = 1; });
    p.along = along.get(p);
    LEFT_BEHIND.push(old.slice(2 * Math.max(0, from - 5), 2 * to + 12));
  }
  if (relaid.length) {
    const lines = PATHS.filter(p => !pads.has(p)), left = (x, z) => relaid.some(({ old, from, to }) => lineGap({ pts: old.slice(2 * Math.max(0, from - 5), 2 * to + 12) }, x, z) < 4) && lines.every(p => boxGap(p, x, z) > 40 || lineGap(p, x, z) > 3);
    for (const p of first.keys()) boxOf(p);
    for (const list of [JUMPS, ROLLERS]) for (let i = list.length; i--;) if (left(list[i][0], list[i][1])) list.splice(i, 1);
    for (let i = BERMS_LAID; i--;) { const q = BERMS[i].p, m = 2 * Math.floor(q.length / 4); if (left(q[m], q[m + 1])) { BERMS.splice(i, 1); BERMS_LAID--; } }
    jumpsAgain();
  }
  // What holds the line, [x, z, metres].
  const at = (list, r) => list.map(o => [o.x ?? o[0], o.z ?? o[1], typeof r === 'function' ? r(o) : r]);
  const calm = [...still, ...(FLOW_SPOTS[MAP_ID] ?? []).map(f => [f[0], f[1], 62]),
    ...(PLACES.crossings ?? []).flatMap(c => [[...c.a, 10], [...c.b, 10]])];   // the lips of a map's own gaps: a wider tread would be cut into the deck's end
  const holds = [...keep, ...calm, ...at(CAPS, 1), ...at(STASHES, 4), ...at(PLATES, 3), ...at(LITTER, 1), ...at(DROP_SPOTS, 4), ...at(WEEDS, 3), ...at(MAILBOXES, 4), ...at(SIGHTS, 5), ...at(SUMMITS, 5),
    ...at(LOOP, 12), ...at(GLIDERS, 12), ...at([HELIPAD, RULER, STORE, POST, BAR].filter(Boolean), 14), ...at(WORKSHOPS, 10), ...at(BUILDINGS, b => Math.hypot(b.w, b.d) / 2 + 3), ...at(CANOES, 6),
    ...at(DEADFALL, 9), ...at(MUD_HOLES, m => m.r + 1.5), ...at(DIGS, 17), ...at([...BERM_SPOTS, ...ROLL_SPOTS], 17), ...at(JUMPS, j => j[3] / 2 + 4), ...at(ROLLERS, 5),
    ...SKINNIES.flatMap(s => [[...s.a, 6], [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, 6], [...s.b, 6]]), ...LIFTS.flatMap(l => [l.from, l.to, l.mid].filter(Boolean).map(q => [...q, 24])),
    ...BRIDGES.flatMap(b => [[...b.a, 12], [...b.b, 12]]), ...SEGMENTS.flatMap(s => [[s.pts[0], s.pts[1], 5], [s.pts.at(-2), s.pts.at(-1), 5]])].filter(h => isFinite(h[0]) && isFinite(h[1]));
  const held = new Map(), corners = new Map();
  for (const h of holds) put(held, h[0], h[1], h[2] + SHIFT, h);
  const runs = new Map(PATHS.map(p => { const s = [0]; for (let i = 2; i < p.pts.length; i += 2) s.push(s.at(-1) + Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1])); return [p, s]; }));
  const full = p => p.half + (WIDER[kind(p)] ?? 0), index = () => { corners.clear(); for (const p of PATHS) if (!pads.has(p)) for (let i = 0; i < p.pts.length / 2; i++) if (!p.along?.[i]) put(corners, p.pts[2 * i], p.pts[2 * i + 1], 0, [p, i]); };
  // The middle distance to the nearest other tread: another path's, or this one's own farther along than a hairpin's end.
  const LOCAL = 26, other = (p, i, reach, x = p.pts[2 * i], z = p.pts[2 * i + 1], own = true) => {
    const s = runs.get(p);
    let best = Infinity;
    for (let a = Math.floor((x - reach) / SQ); a <= Math.floor((x + reach) / SQ); a++) for (let b = Math.floor((z - reach) / SQ); b <= Math.floor((z + reach) / SQ); b++) for (const [q, j] of corners.get(a * 65536 + b) || NONE) {
      if (q === p && (!own || Math.abs(s[j] - s[i]) < LOCAL)) continue;
      best = Math.min(best, Math.hypot(q.pts[2 * j] - x, q.pts[2 * j + 1] - z) - full(q) - full(p));
    }
    return best;
  };
  // How far (hx, hz) is from the line either side of point i, not only from the point: corners can be far apart.
  const offLine = (P, i, hx, hz) => {
    const x = P[2 * i], z = P[2 * i + 1];
    let d = Math.hypot(hx - x, hz - z);
    for (const j of [i - 1, i + 1]) if (j >= 0 && 2 * j < P.length) { const dx = P[2 * j] - x, dz = P[2 * j + 1] - z, t = Math.max(0, Math.min(1, ((hx - x) * dx + (hz - z) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x + dx * t - hx, z + dz * t - hz)); }
    return d;
  };
  index();
  const moved = new Map(), was = new Map(), land = (x, z) => ground(x, z) + lumps(x, z), limits = new Map();
  // How far the line nearest (x, z), as it ran, has moved there: [x, z] metres, or null.
  const padWas = new Map(), shiftAt = (x, z) => {
    let best = 5, by = null;
    for (const [p, o] of was) {
      const b = BOXES.get(p);
      if (x < b[0] - 5 || x > b[2] + 5 || z < b[1] - 5 || z > b[3] + 5) continue;
      for (let i = 0; i < o.length - 2; i += 2) {
        const dx = o[i + 2] - o[i], dz = o[i + 3] - o[i + 1], t = Math.max(0, Math.min(1, ((x - o[i]) * dx + (z - o[i + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(o[i] + dx * t - x, o[i + 1] + dz * t - z);
        if (d < best) { best = d; by = [0, 1].map(k => (p.pts[i + k] - o[i + k]) * (1 - t) + (p.pts[i + 2 + k] - o[i + 2 + k]) * t); }
      }
    }
    return by;
  };
  for (const p of PATHS) if (TURN[kind(p)] && !pads.has(p) && !p.grade && !p.street) limits.set(p, Float32Array.from({ length: p.pts.length / 2 }, (_, i) => {
    const x = p.pts[2 * i], z = p.pts[2 * i + 1];
    if (i === 0 || i === p.pts.length / 2 - 1 || !inside(x, z) || p.along?.[i]) return 0;
    let room = other(p, i, 8) < 0.4 ? 0 : Math.min(SHIFT, runs.get(p)[i] / 2, (runs.get(p).at(-1) - runs.get(p)[i]) / 2);   // where treads meet they stay met
    for (const [hx, hz, r] of held.get(sq(x, z)) || NONE) room = Math.min(room, offLine(p.pts, i, hx, hz) - r);
    return Math.max(0, room);
  }));
  for (const [p, room] of limits) {
    const n = room.length, s = runs.get(p), old = p.pts;
    const h = P => { const y = new Float32Array(n), gaps = new Float32Array(n); for (let i = 0; i < n; i++) { y[i] = land(P[2 * i], P[2 * i + 1]); if (i) gaps[i] = Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1]); } return [y, gaps]; };
    const [y0, gaps0] = h(old), grade = (y, gaps, i) => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); return Math.abs(y[b] - y[a]) / Math.max(1, gaps[i] + (b > i ? gaps[b] : 0)); };
    // The gap from each point to the next tread, its own farther on included, must not close below a metre, nor at all where it is less.
    const legs = (P, i) => { let d = Infinity; const x = P[2 * i], z = P[2 * i + 1]; for (let j = 0; j < n; j++) if (Math.abs(s[j] - s[i]) >= LOCAL) d = Math.min(d, (P[2 * j] - x) ** 2 + (P[2 * j + 1] - z) ** 2); return Math.sqrt(d) - 2 * full(p); };
    const gap = (P, i) => Math.min(other(p, i, 8, P[2 * i], P[2 * i + 1], false), legs(P, i)), gap0 = [];
    let q = null, tried = null, again = null;
    for (let go = 0; go < 14; go++) {
      tried = easeLine(old, TURN[kind(p)], room, tried, again); q = tried.q;
      if (!tried.runs.length) break;
      const bad = [], shift = i => Math.hypot(q[2 * i] - old[2 * i], q[2 * i + 1] - old[2 * i + 1]);
      const [land1, gaps1] = h(q), y1 = graded(land1, gaps1, i => shift(i) > 0.3, EVEN, 40);
      for (const [a, b] of tried.done) for (let i = a; i <= b && i < n - 1; i++) if (shift(i) > 0.05) {
        const x = q[2 * i], z = q[2 * i + 1], w = full(p) + 1;
        let steep = STEEPEST[p.surface];
        for (let k = Math.max(1, i - 3); k <= Math.min(n - 2, i + 3); k++) steep = Math.max(steep, grade(y0, gaps0, k));
        if (!inside(x, z) || [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]].some(([ox, oz]) => inside(x + ox, z + oz) && grid[cell(x + ox, z + oz)] >= WATER0) || grade(y1, gaps1, i) > steep + 0.01 || gap(q, i) < Math.min(1, gap0[i] ??= gap(old, i)) - 0.05) bad.push(i);
      }
      for (const [a, b] of tried.done) for (let i = a; i <= b; i++) if (shift(i) > 0.05) { let j = i; while (j < n - 1 && s[j] - s[i] < 60) j++; const c = crossing(q, i, j); if (c >= 0 && crossing(old, i, j) < 0) bad.push(c, c + 3); i += Math.max(0, Math.floor((j - i) / 2)); }
      if (!bad.length) break;
      again = new Uint8Array(n);
      for (const b of bad) for (let k = 0; k < n; k++) if (!again[k] && Math.abs(s[k] - s[Math.min(b, n - 1)]) < 9) { again[k] = 1; room[k] = go > 9 || room[k] < 0.4 ? 0 : room[k] * 0.6; }
      q = null;
    }
    if (!q || !tried.runs.length) continue;                                   // nothing it tried would do: the line stays
    was.set(p, old);
    const pts = Array.from(q, (v, i) => Math.abs(v - old[i]) < 0.01 ? old[i] : Math.round(v * 100) / 100);
    for (let i = 0; i < n; i++) if (pts[2 * i] !== old[2 * i] || pts[2 * i + 1] !== old[2 * i + 1]) moved.set(`${old[2 * i]},${old[2 * i + 1]}`, [pts[2 * i], pts[2 * i + 1]]);
    p.eased = Uint8Array.from({ length: n }, (_, i) => Math.hypot(pts[2 * i] - old[2 * i], pts[2 * i + 1] - old[2 * i + 1]) > 0.3 ? 1 : 0);
    for (let i = 0; i < n; i++) if (pts[2 * i] !== old[2 * i] || pts[2 * i + 1] !== old[2 * i + 1]) {
      if (p.along?.[i]) continue;
      const a = corners.get(sq(old[2 * i], old[2 * i + 1])), k = a.findIndex(c => c[0] === p && c[1] === i);
      put(corners, pts[2 * i], pts[2 * i + 1], 0, a.splice(k, 1)[0]);
    }
    p.pts = pts;
  }
  follow(relaid);
  for (const [p, old] of first) {
    was.set(p, old); boxOf(p, old); p.eased ??= new Uint8Array(old.length / 2);
    for (let i = 0; i < old.length / 2; i++) if (old[2 * i] !== p.pts[2 * i] || old[2 * i + 1] !== p.pts[2 * i + 1]) { moved.set(`${old[2 * i]},${old[2 * i + 1]}`, [p.pts[2 * i], p.pts[2 * i + 1]]); p.eased[i] = 1; }
  }
  const finds = [...STASHES, ...DROP_SPOTS];
  for (const p of pads) {
    const pts = p.pts.slice(), on = (x, z) => finds.some(o => Math.hypot(o.x - x, o.z - z) < full(p) + 1);
    for (let i = 0; i < pts.length; i += 2) { const by = shiftAt(pts[i], pts[i + 1]); if (by && !on(pts[i] + by[0], pts[i + 1] + by[1])) { pts[i] = Math.round((pts[i] + by[0]) * 100) / 100; pts[i + 1] = Math.round((pts[i + 1] + by[1]) * 100) / 100; } }
    if (pts.some((v, i) => v !== p.pts[i])) { padWas.set(p, p.pts); p.pts = pts; }
  }
  // A bike park's pad that is left beside the way a trail took before goes under the trail where that now runs, a pace long and no wider than it.
  if (relaid.length) for (const p of PATHS) if (p.groomed && !p.name && p.pts.length < 80) {
    const m = 2 * Math.floor(p.pts.length / 4), x = p.pts[m], z = p.pts[m + 1];
    if (!relaid.some(({ old, from, to }) => lineGap({ pts: old.slice(2 * Math.max(0, from - 5), 2 * to + 12) }, x, z) < 4) || PATHS.some(q => q.name && lineGap(q, x, z) < 3)) continue;
    let best = Infinity, by = null;
    for (const q of first.keys()) for (let i = 0; i < q.pts.length - 2; i += 2) { const d = Math.hypot(q.pts[i] - x, q.pts[i + 1] - z); if (d < best) { best = d; by = [q, i]; } }
    if (!padWas.has(p)) padWas.set(p, p.pts);
    p.pts = by[0].pts.slice(by[1], by[1] + 4); p.half = by[0].half;
  }
  for (const [p, old] of padWas) was.set(p, old);
  // The widths: more round a bend, eased in along the trail, never into the next tread, a stash, a drop, a sight, a building, a race plate's tree or round the end of a fallen trunk.
  index();
  const tight = [...at([...PLATES, ...STASHES, ...DROP_SPOTS], 0.8), ...at(DEADFALL, 9), ...at(SIGHTS.filter(o => !o.on), 1.3), ...calm], thin = new Map(), walls = new Map();
  for (const b of BUILDINGS) put(walls, b.x, b.z, Math.max(b.w, b.d) / 2 + 5, b);
  for (const h of tight) put(thin, h[0], h[1], h[2] + 5, h);
  for (const p of PATHS) {
    const k = kind(p), n = p.pts.length / 2, half = p.half;
    if (!WIDER[k] || p.grade) continue;
    const R = radii(p.pts), more = new Float32Array(n);
    for (let i = 0; i < n; i++) more[i] = INBEND[k] * Math.max(0, Math.min(1, (14 - R[i]) / 7));
    for (let r = 0; r < 2; r++) { const b = more.slice(); for (let i = 0; i < n; i++) more[i] = Math.max(b[i], (b[Math.max(0, i - 1)] + b[Math.min(n - 1, i + 1)]) / 2 * 0.8); }
    p.wide = Float32Array.from({ length: n }, (_, i) => {
      let w = half + WIDER[k] + more[i];
      const x = p.pts[2 * i], z = p.pts[2 * i + 1], gap = other(p, i, 12) + 2 * full(p);
      if (gap < 2 * w) w = Math.min(w, Math.max(full(p), gap / 2));
      for (const [hx, hz, r] of thin.get(sq(x, z)) || NONE) {
        const d = offLine(p.pts, i, hx, hz);
        w = r > 5 ? (d < r ? half : w) : Math.min(w, d - r);
      }
      for (const b of walls.get(sq(x, z)) || NONE) w = Math.min(w, Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.d / 2)) - 1.8);
      return Math.max(half, w);
    });
    p.oldHalf = half;
  }
  for (const p of PATHS) if (p.wide) { p.laid = p.half; p.half += WIDER[kind(p)]; }
  // The ground where the old line ran goes back to what lay round it; then every tread is painted again, wider kinds over narrower ones.
  const left = new Uint8Array(grid.length), swept = [], strip = (P, half, each) => { for (let i = 0; i < P.length - 2; i += 2) { const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], m = Math.ceil(Math.hypot(dx, dz)) || 1; for (let s = 0; s <= m; s++) each(P[i] + dx * s / m, P[i + 1] + dz * s / m, half(i / 2 + s / m), i); } };
  const cells = (x, z, r, each) => { for (let cz = z - r; cz <= z + r; cz += 0.5) for (let cx = x - r; cx <= x + r; cx += 0.5) if ((cx - x) ** 2 + (cz - z) ** 2 <= r * r && inside(cx, cz)) each(cell(cx, cz), Math.hypot(cx - x, cz - z)); };
  const muddy = new Set(MUD_HOLES.flatMap(m => m.cells.map(([c]) => c)));
  for (const o of finds) cells(o.x, o.z, 0.8, c => { if (!grid[c]) muddy.add(c); });   // nor does the grass a stash or a drop lies on turn to tread
  const capped = new Set();
  for (const [x, z] of CAPS) cells(x, z, 0.5, c => { if (grid[c]) capped.add(c); });   // and a cap where a lane meets a road stays on the lane's own ground
  for (const [p, old] of was) strip(old, () => p.oldHalf ?? p.half, (x, z, r, i) => {
    if (old[i] === p.pts[i] && old[i + 1] === p.pts[i + 1] && old[i + 2] === p.pts[i + 2] && old[i + 3] === p.pts[i + 3]) return;
    cells(x, z, r + CLEAR[p.surface], (c, d) => { if (grid[c] >= WATER0 || muddy.has(c)) return; if (!left[c]) swept.push(c); left[c] |= d <= r + 0.5 ? 3 : 1; });   // 3: it was tread, not only cleared beside it
  });
  const lay = new Map();
  for (const o of MAP.open) { const as = { parking: 'road', plaza: 'road', slickrock: 'rock', marsh: 'mud', beach: 'gravel', sand: 'sand' }[o.t]; if (as) fill(o.p, c => { if (left[c]) lay.set(c, NAMES.indexOf(as)); }); }
  for (const c of swept) { if (left[c] === 3) grid[c] = lay.get(c) ?? 0; if (keepClear[c] === 1) keepClear[c] = 0; }
  BUILDINGS.forEach(b => stamp(keepClear, b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3, 1, !PLACES.pads));   // (over gardens and open ground too, where the houses came after them)
  for (const late of [false, true]) for (const surface of ['rock', 'dirt', 'gravel', 'road']) for (const p of PATHS) if (p.surface === surface && !p.late === !late) {
    const value = NAMES.indexOf(surface);
    strip(p.pts, i => wideAt(p, i), (x, z, r) => {
      const R = r + CLEAR[surface], r2 = r * r, R2 = R * R;           // one walk over the half-metre squares for both (110 km of trail: it is most of a second)
      for (let j = Math.max(0, Math.floor((z + HALF - R) * 2)), j1 = Math.min(N - 1, Math.floor((z + HALF + R) * 2)); j <= j1; j++) for (let i = Math.max(0, Math.floor((x + HALF - R) * 2)), i1 = Math.min(N - 1, Math.floor((x + HALF + R) * 2)); i <= i1; i++) {
        const dx = (i + 0.5) / 2 - HALF - x, dz = (j + 0.5) / 2 - HALF - z, d2 = dx * dx + dz * dz, c = j * N + i;
        if (d2 > R2) continue;
        if (!keepClear[c]) keepClear[c] = 1;
        if (d2 > r2) continue;
        const g = grid[c];
        if (g !== value && g < WATER0 && !(late && g) && !(surface === 'dirt' && g === SAND) && !muddy.has(c) && !(surface === 'road' && capped.has(c))) grid[c] = value;
      }
    });
  }
  puddleBuckets.clear();
  for (const pd of PUDDLES) {
    const by = shiftAt(pd.x, pd.z);
    if (by && Math.hypot(...by) <= SHIFT + 2) { pd.x += by[0]; pd.z += by[1]; }
  }
  if (MAP_ID === 'fourwinds') for (let i = PUDDLES.length; i--;) if (surfaceAt(PUDDLES[i].x, PUDDLES[i].z) === 'road') PUDDLES.splice(i, 1);   // a trail joined to a road late, over its puddle
  for (const pd of PUDDLES) {
    const k = bucket(pd.x, pd.z);
    puddleBuckets.has(k) ? puddleBuckets.get(k).push(pd) : puddleBuckets.set(k, [pd]);
  }
  // Paths are looked up where they are now.
  for (const p of was.keys()) boxOf(p);
  NEAR.clear(); ORDER.clear();
  for (const p of PATHS) indexPath(p);
  // What stands on the new tread goes: trees and boulders at its edge, and on a stretch that moved the rocks, logs and roots too.
  const treads = new Map(), T = 8, hit = [0, 0, 0];
  for (const p of PATHS) if (p.wide || was.has(p)) for (let i = 0; i < p.pts.length - 2; i += 2) {
    const old = was.get(p), off = old ? Math.max(Math.hypot(old[i] - p.pts[i], old[i + 1] - p.pts[i + 1]), Math.hypot(old[i + 2] - p.pts[i + 2], old[i + 3] - p.pts[i + 3])) > 0.5 : false;
    const s = [p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3], wideAt(p, i / 2), wideAt(p, i / 2 + 1), off, p.oldHalf ?? p.half], r = 5;
    for (let a = Math.floor((Math.min(s[0], s[2]) - r) / T); a <= Math.floor((Math.max(s[0], s[2]) + r) / T); a++) for (let b = Math.floor((Math.min(s[1], s[3]) - r) / T); b <= Math.floor((Math.max(s[1], s[3]) + r) / T); b++) { const k = a * 8192 + b; treads.has(k) ? treads.get(k).push(s) : treads.set(k, [s]); }
  }
  const from = (x, z) => {                              // [metres past the nearest tread's edge, whether it moved there, metres past the edge it had]
    hit[0] = Infinity;
    for (const [ax, az, bx, bz, h0, h1, off, h] of treads.get(Math.floor(x / T) * 8192 + Math.floor(z / T)) || NONE) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t), gap = d - h0 - (h1 - h0) * t;
      if (gap < hit[0]) { hit[0] = gap; hit[1] = off; hit[2] = d - h; }
    }
    return hit;
  };
  const sweep = (list, inTheWay) => { const gone = []; let k = 0; for (const o of list) if (inTheWay(o)) gone.push(o); else list[k++] = o; list.length = k; return gone; };
  dropTrees((x, z) => from(x, z)[0] < 1 && !PLATES.some(t => Math.abs(t.x - x) < 1.5 && Math.abs(t.z - z) < 1.5));
  const onRun = (x, z, r = 0) => PISTES.some(q => { for (let i = 0; i < q.pts.length; i += 2) if (Math.hypot(q.pts[i] - x, q.pts[i + 1] - z) < q.w + r) return true; return false; });
  if (PISTES.length) { dropTrees((x, z) => onRun(x, z)); const cleared = new Set(sweep(ROCKS, o => onRun(o[0], o[1], o[2])).map(o => `${o[0]},${o[1]}`)); for (const map of [buckets, rideBuckets, bumps]) for (const [k, list] of map) if (list.some(q => cleared.has(`${q[0]},${q[1]}`))) map.set(k, list.filter(q => !cleared.has(`${q[0]},${q[1]}`))); }
  if (PLACES.pads) dropTrees((x, z) => surfaceAt(x, z) === 'road');   // (a road there is painted a little wider at the end than the woods were kept off it)
  sweep(BUSHES, o => from(o[0], o[1])[0] < 0.6);
  sweep(PLANTS, o => from(o[0], o[1])[0] < 0.6 || ['road', 'gravel', 'dirt'].includes(surfaceAt(o[0], o[1])));
  const rocksGone = sweep(ROCKS, o => { const [gap, off, had] = from(o[0], o[1]); return gap < o[2] && (off || had > 0.1); });
  const logsGone = sweep(LOGS, o => { const [gap, off] = from(o[0], o[1]); return off && gap < o[3] / 2; }), rootsGone = sweep(ROOTS, o => { const [gap, off] = from((o[0] + o[2]) / 2, (o[1] + o[3]) / 2); return off && gap < 0.5; });
  const rockAt = new Set(rocksGone.map(o => `${o[0]},${o[1]}`)), mid = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`, ridges = new Set([...logsGone.map(o => mid(o[0], o[1])), ...rootsGone.map(o => mid((o[0] + o[2]) / 2, (o[1] + o[3]) / 2))]);
  const post = s => (s[3] === LOG_TALL) && logsGone.some(([x, z, a, len]) => Math.abs((s[0] - x) * Math.cos(a) - (s[1] - z) * Math.sin(a)) < 0.01 && Math.abs((s[0] - x) * Math.sin(a) + (s[1] - z) * Math.cos(a)) <= len / 2 + 0.01);
  for (const map of [buckets, rideBuckets, bumps]) for (const [k, list] of map) if (list.some(s => rockAt.has(`${s[0]},${s[1]}`) || post(s))) map.set(k, list.filter(s => !rockAt.has(`${s[0]},${s[1]}`) && !post(s)));
  for (const [k, list] of roots) if (list.some(q => ridges.has(mid((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)))) roots.set(k, list.filter(q => !ridges.has(mid((q[0] + q[2]) / 2, (q[1] + q[3]) / 2))));
  // What is laid on a trail's own line goes along with it.
  const shifted = P => {                                // points on a path's points go where those went, ones filled in between by their neighbours
    const n = P.length / 2, by = Array.from({ length: n }, (_, i) => { const t = moved.get(`${P[2 * i]},${P[2 * i + 1]}`); return t ? [t[0] - P[2 * i], t[1] - P[2 * i + 1]] : null; });
    return by.some(Boolean) ? P.map((v, i) => { const k = i >> 1, a = by[k]; if (a) return a[i % 2] + v; return onPath.has(`${P[2 * k]},${P[2 * k + 1]}`) ? v : v + ((by[k - 1]?.[i % 2] ?? 0) + (by[k + 1]?.[i % 2] ?? 0)) / 2; }) : null;
  };
  const onPath = new Set();
  for (const p of PATHS) { const o = was.get(p) ?? p.pts; for (let i = 0; i < o.length; i += 2) onPath.add(`${o[i]},${o[i + 1]}`); }
  for (const b of BERMS) {
    const p = shifted(b.p);
    if (!p) continue;
    b.p = p;
    const xs = p.filter((_, i) => i % 2 === 0), zs = p.filter((_, i) => i % 2);
    Object.assign(b, { x0: Math.min(...xs) - 3.5, x1: Math.max(...xs) + 3.5, z0: Math.min(...zs) - 3.5, z1: Math.max(...zs) + 3.5 });
  }
  bermTiles.clear();
  BERMS.slice(0, BERMS_LAID).forEach(addBerm);
  for (const s of SEGMENTS) {
    const pts = shifted(s.pts);
    if (!pts) continue;
    s.pts = pts; s.length = 0;
    for (let i = 2; i < pts.length; i += 2) s.length += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    if (!s.lap) s.par = parFor(pts);
  }
  for (const p of PATHS) delete p.oldHalf;
}

export function layFootbridges() {
  if (footLaid) return FOOTBRIDGES;
  footLaid = true;
  const dirt = NAMES.indexOf('dirt'), W = 2.6;
  const waterOn = (ax, az, bx, bz) => {                  // the water under a straight line: how many metres, from where to where, which body
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len * 2)), out = { wet: 0, u0: Infinity, u1: -Infinity, body: -1, len };
    for (let s = 0; s <= n; s++) {
      const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n, g = inside(x, z) ? grid[cell(x, z)] : 0;
      if (g >= WATER0) { out.wet += len / n; out.u0 = Math.min(out.u0, s * len / n); out.u1 = Math.max(out.u1, s * len / n); out.body = g - WATER0; }
    }
    return out;
  };
  const lines = [];                                      // [ax, az, bx, bz, r]: what stands within r of each new line goes, in one sweep at the end
  const clearLine = (ax, az, bx, bz, r) => lines.push([ax, az, bx, bz, r]);
  const sweep = () => clearLines(lines);
  const built = (x, z) => (housesAt(x, z) || NONE).some(h => Math.abs(x - h.x) < h.w / 2 + 1.5 && Math.abs(z - h.z) < h.d / 2 + 1.5);
  const path = sf => sf > 0 && sf < WATER0 && ['dirt', 'gravel', 'road', 'rock', 'mud', 'sparse'].includes(NAMES[sf]);
  // What a new line keeps off: trail work's deadfall, flagged spots and mud holes, things to find, skinnies.
  const off = (list, by) => list.filter(o => typeof o.x === 'number').map(o => [o.x, o.z, by + (o.r || 0)]);
  const kept = [...off(DEADFALL, 5), ...off([...DIGS, ...BERM_SPOTS, ...ROLL_SPOTS], 7), ...off(MUD, 2.5), ...off([...STASHES, ...PLATES, ...SIGHTS, ...WEEDS, ...DROP_SPOTS, ...MAILBOXES], 2.4),
    ...SKINNIES.flatMap(k => [[...k.a, 5], [...k.b, 5]])];
  const free = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    return !kept.some(([x, z, by]) => { const t = Math.max(0, Math.min(len, (x - a[0]) * ux + (z - a[1]) * uz)); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < by; });
  };
  const addPath = (name, half, a, b, more) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(len / 3)), pts = [];
    for (let s = 0; s <= n; s++) pts.push(+(a[0] + (b[0] - a[0]) * s / n).toFixed(2), +(a[1] + (b[1] - a[1]) * s / n).toFixed(2));
    const p = { name, surface: 'dirt', half, pts, ...more };
    PATHS.push(p);
    BOXES.set(p, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]);
    return p;
  };
  const same = (p, x, z) => Math.hypot(p[0] - x, p[1] - z) < 0.1, stays = (a, b) => SPANS[MAP_ID]?.some(([x, z, u, v]) => same(a, x, z) && same(b, u, v) || same(b, x, z) && same(a, u, v));   // where a bridge was before
  // The ends of the named trails, each with the points a few metres back along its trail.
  const ends = [];
  for (const p of PATHS) if (p.name && !p.flow && (p.surface === 'dirt' || p.surface === 'rock') && p.pts.length >= 8) {
    for (const first of [true, false]) {
      const back = [];
      for (let k = 0; k < 6; k++) { const i = first ? 2 * k : p.pts.length - 2 - 2 * k; back.push([p.pts[i], p.pts[i + 1]]); }
      if ((PLACES.crossings || []).some(c => [c.a, c.b].some(l => Math.hypot(l[0] - back[0][0], l[1] - back[0][1]) < 4))) continue;   // the lip of a gap: layCrossings bridges it
      if (inside(...back[0])) ends.push({ p, back, x: back[0][0], z: back[0][1], done: false });
    }
  }
  const onBoards = ([x, z]) => BOARDWALKS.some(b => { for (let i = 0; i < b.p.length; i += 3) if (Math.hypot(b.p[i] - x, b.p[i + 1] - z) < 5) return true; return false; });   // a bridge of boardwalks.js sets off there: its walls would shut that one
  for (const e of ends) {
    if (e.done) continue;
    let best = null;
    for (const o of ends) {
      const d = Math.hypot(o.x - e.x, o.z - e.z);
      if (o === e || o.done || d < 4 || d > 34 || (best && d >= best.d)) continue;
      if (waterOn(e.x, e.z, o.x, o.z).wet >= 1.5) best = { d, o, back: o.back };
    }
    if (!best) {
      const [d, q, k] = nearestPath(e.x, e.z, q => q !== e.p && !q.bridge);
      const w = q && d > 4 && d <= 36 && waterOn(e.x, e.z, q.pts[k], q.pts[k + 1]);
      if (w && w.wet >= 1.5) {                           // the far bank may be a way off the trail: the bridge spans the water, a link goes the rest
        const far = [q.pts[k], q.pts[k + 1]], t = Math.min(1, (w.u1 + 3) / d), land = d - w.u1 > 6 ? [e.x + (far[0] - e.x) * t, e.z + (far[1] - e.z) * t] : far;
        best = { d, back: [land], on: land === far ? null : far };
      }
    }
    if (!best || onBoards(best.back[0])) continue;
    const mid = [(e.x + best.back[0][0]) / 2, (e.z + best.back[0][1]) / 2];
    if (BRIDGES.some(b => Math.hypot(mid[0] - (b.a[0] + b.b[0]) / 2, mid[1] - (b.a[1] + b.b[1]) / 2) < b.len / 2 + 12)) continue;   // a bridge is here already
    // Which pair of points to span: the least steep deck that clears the ground and stands on nothing but water, grass and trail.
    let span = null;
    for (const a of e.back) for (const b of best.back) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ya = height(...a, false), yb = height(...b, false), grade = Math.abs(yb - ya) / len;
      if (len < 5 || len > 46 || !free(a, b)) continue;
      let ok = true, low = Infinity;                   // (low: the least the deck stands over the water)
      for (let u = 1; u < len - 0.5 && ok; u += 1) {
        const x = a[0] + (b[0] - a[0]) * u / len, z = a[1] + (b[1] - a[1]) * u / len, sf = inside(x, z) ? grid[cell(x, z)] : -1;
        if (sf >= WATER0) low = Math.min(low, ya + (yb - ya) * u / len - WATERS[sf - WATER0].y);
        ok = sf >= WATER0 ? low > 0.05
          : (sf === 0 || path(sf)) && height(x, z, false) < ya + (yb - ya) * u / len + 0.35 && !built(x, z)
            && !(['road', 'gravel'].includes(NAMES[sf]) && Math.abs(height(x, z, false) - ya - (yb - ya) * u / len) > 0.25);   // nor over a road, where its deck would be a wall across it
      }
        const cost = grade + len / 400 + Math.max(0, 0.5 - low) * 0.3 - (stays(a, b) ? 9 : 0);
      if (ok && (!span || cost < span.cost)) span = { a, b, len, ya, yb, grade, cost };
    }
    if (!span || span.grade > 0.3) continue;
    const { a, b, len, ya, yb } = span, w = waterOn(...a, ...b);
    if (w.body < 0) continue;
    const br = { name: 'Footbridge', a, b, w: W, style: 'foot', len, heading: Math.atan2(b[0] - a[0], b[1] - a[1]), ya, yb, wet: [w.u0 - 0.6, w.u1 + 0.6], bed: WATERS[w.body].y - 0.6, trail: e.p.name, over: WATERS[w.body].name || '' };
    BRIDGES.push(br); FOOTBRIDGES.push(br);
    e.done = true; if (best.o) best.o.done = true;
    for (let u = 0; u <= len; u += 0.5) stamp(grid, a[0] + (b[0] - a[0]) * u / len, a[1] + (b[1] - a[1]) * u / len, W / 2, dirt);
    clearLine(...a, ...b, W / 2 + 0.9);
    addPath(e.p.name, e.p.half, a, b, { bridge: true });
    if (best.on) {
      const d = Math.hypot(best.on[0] - b[0], best.on[1] - b[1]); if (d > 1) {
      for (let u = 0; u <= d; u += 0.5) { const x = b[0] + (best.on[0] - b[0]) * u / d, z = b[1] + (best.on[1] - b[1]) * u / d; if (inside(x, z) && grid[cell(x, z)] < WATER0) stamp(grid, x, z, 0.75, dirt); }
      clearLine(...b, ...best.on, 2.2);
      addPath(e.p.name, e.p.half, b, best.on, { link: true });
      LINKS.push({ a: b, b: best.on, len: d, trail: e.p.name, to: trailAt(...best.on, 3) });
      }
    }
  }
  // Trails that join nothing: paths that come within 4 m of each other are joined; a group apart from the biggest one, with
  // 150 m or more of named trail in it, gets one link by its shortest dry way to another group.
  const group = PATHS.map((_, i) => i), find = i => { while (group[i] !== i) i = group[i] = group[group[i]]; return i; };
  const cells = new Map(), key = (x, z) => Math.floor(x / 4) * 8192 + Math.floor(z / 4);
  PATHS.forEach((p, i) => {
    if (p.after) return;                                 // (a trail that came later joins nothing up: the links there were stay)
    for (let k = 0; k < p.pts.length - 2; k += 2) {
      const dx = p.pts[k + 2] - p.pts[k], dz = p.pts[k + 3] - p.pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 2));
      for (let s = 0; s <= n; s++) {
        const x = p.pts[k] + dx * s / n, z = p.pts[k + 1] + dz * s / n;
        for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) for (const [j, qx, qz] of cells.get(key(x + ox * 4, z + oz * 4)) || NONE) if (j !== i && Math.hypot(qx - x, qz - z) < 4) group[find(i)] = find(j);
        const c = key(x, z); cells.has(c) ? cells.get(c).push([i, x, z]) : cells.set(c, [[i, x, z]]);
      }
    }
  });
  const size = new Map(), index = new Map(PATHS.map((p, i) => [p, i]));
  PATHS.forEach((p, i) => { let m = 0; for (let k = 0; k < p.pts.length - 2; k += 2) m += Math.hypot(p.pts[k + 2] - p.pts[k], p.pts[k + 3] - p.pts[k + 1]); const g = find(i), t = size.get(g) || { all: 0, named: 0 }; t.all += m; if (p.name) t.named += m; size.set(g, t); });
  const main = [...size].sort((a, b) => b[1].all - a[1].all)[0]?.[0];
  for (const [g, t] of size) {
    if (g === main || t.named < 150 || PATHS[g].after) continue;
    let best = null;
    PATHS.forEach((p, i) => {
      if (find(i) !== g || !p.name) return;
      for (let k = 0; k < p.pts.length; k += 2) {
        const [d, q, m] = nearestPath(p.pts[k], p.pts[k + 1], q => !q.after && find(index.get(q)) !== g);
        if (!q || d > 60 || (best && d >= best.d)) continue;
        const a = [p.pts[k], p.pts[k + 1]], b = [q.pts[m], q.pts[m + 1]];
        let ok = waterOn(...a, ...b).wet === 0;
        for (let u = 1; u < d - 1 && ok; u += 1) { const x = a[0] + (b[0] - a[0]) * u / d, z = a[1] + (b[1] - a[1]) * u / d, sf = grid[cell(x, z)]; ok = inside(x, z) && (sf === 0 || sf === dirt || NAMES[sf] === 'sparse') && !built(x, z) && Math.abs(height(x + (b[0] - a[0]) / d, z + (b[1] - a[1]) / d) - height(x, z)) < (SMOOTHED ? 0.5 : 0.4); }   // (0.5: the smoothed Lily Pond Loop's bank is 0.46 where its link goes)
        if (ok && free(a, b)) best = { d, a, b, p, to: q };
      }
    });
    if (!best) continue;
    const { a, b, d, p } = best;
    for (let u = 0; u <= d; u += 0.5) { const x = a[0] + (b[0] - a[0]) * u / d, z = a[1] + (b[1] - a[1]) * u / d; if (inside(x, z) && grid[cell(x, z)] < WATER0) stamp(grid, x, z, 0.75, dirt); }
    clearLine(...a, ...b, 2.2);
    addPath(p.name, p.half, a, b, { link: true });
    LINKS.push({ a, b, len: d, trail: p.name, to: best.to.name || '' });
    group.push(PATHS.length - 1); group[PATHS.length - 1] = group[find(g)] = find(index.get(best.to));
  }
  sweep();
  // The decks' ends meet the ground as it is now: benching and pads after they were set had left steps of up to 22 cm there.
  for (const b of BRIDGES) { b.ya = height(...b.a, false); b.yb = height(...b.b, false); }
  settled = true;
  openTrusses();
  return FOOTBRIDGES;
}

// ---- Trail signs (same audit: the map is the game, so say what you are rolling onto) ----
// What a named path is like, worked out the first time it is asked for: { name, surface, length (m, every piece of that name),
// steep (the share of it steeper than 12% along, measured over about 12 m), jumps (built jumps on it), mark, grade }. Graded as a bike park grades its
// runs, by how much of it is steep: ● easy (roads, gravel, and trails under 10% steep), ■ intermediate, ◆ hard (over 30%), ◆◆ (over 50%).
const trailInfos = new Map();
export const TRAIL_GRADES = [['●', 'easy', '#4ade80'], ['■', 'intermediate', '#38bdf8'], ['◆', 'hard', '#e5e7eb'], ['◆◆', 'very hard', '#e5e7eb']];
export function trailInfo(name) {
  if (!name) return null;
  if (trailInfos.has(name)) return trailInfos.get(name);
  let length = 0, steep = 0, surface = '', jumps = 0;
  const seen = new Set();
  for (const p of PATHS) if (p.name === name) {
    surface ||= p.surface;
    for (let i = 0; i < p.pts.length - 2; i += 2) {
      const ax = p.pts[i], az = p.pts[i + 1], bx = p.pts[i + 2], bz = p.pts[i + 3], l = Math.hypot(bx - ax, bz - az);
      if (!l) continue;
      length += l;
      const k = Math.min(p.pts.length - 2, i + 8), far = Math.hypot(p.pts[k] - ax, p.pts[k + 1] - az);   // over 12 m or so, so a jump's face or a roller is not a climb
      if (far > 0 && Math.abs(height(p.pts[k], p.pts[k + 1]) - height(ax, az)) / far > 0.12) steep += l;
      for (const j of JUMP_TILES.get(tile(ax, az)) || NONE) if (!seen.has(j) && (j[5] === 'table' || j[5] === 'drop') && Math.hypot(j[0] - ax, j[1] - az) < 5) { seen.add(j); jumps++; }
    }
  }
  if (!length) return null;
  const share = steep / length, grade = surface === 'road' || surface === 'gravel' ? (share > 0.3 ? 1 : 0) : share > 0.5 ? 3 : share > 0.3 ? 2 : share > 0.1 ? 1 : 0;
  const info = { name, surface, length, steep: share, jumps, grade, mark: TRAIL_GRADES[grade][0], colour: TRAIL_GRADES[grade][2] };
  trailInfos.set(name, info);
  return info;
}

// Level stands (Finn, 2026-12-21: "some things are just not in, you know, flat places"): a small level spot cut into the slope under
// each thing named, [x, z, metres], that stands on ground steeper than about one in eight: a disc golf tee, a basket, a bench.
// The spot takes the height its middle had, and eases back into the hillside over HOLD_BLEND. Called once, late (main.js and
// check.mjs, after the footbridges), so nothing placed moved; a spot on or beside a path, a lift's pad, a bridge, a flow zone or
// water is left as it is. Returns the ones made.
export const STANDS = [];
// How much of a stand a point takes, by the trail treads [ax, az, bx, bz, half, ...] beside it: none on a tread or its 0.6 m
// shoulder (the benching's ground, left alone), all of it from 1.8 m off the tread's edge.
function offTread(treads, x, z) {
  let k = 1;
  for (let i = 0; i < treads.length && k > 0; i += 5) {
    const ax = treads[i], az = treads[i + 1], dx = treads[i + 2] - ax, dz = treads[i + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    k = Math.min(k, (Math.hypot(x - ax - dx * t, z - az - dz * t) - treads[i + 4] - 0.6) / 1.2);
  }
  return Math.max(0, k);
}
export function levelStands(list) {
  if (HOLD_TILES) return STANDS;
  for (const [x, z, r] of list) {
    if (!inside(x, z) || grid[cell(x, z)] >= WATER0) continue;
    const y = height(x, z);
    let tilt = 0;
    for (let i = 0; i < 8; i++) tilt = Math.max(tilt, Math.abs(height(x + r * Math.sin(i * 0.7854), z + r * Math.cos(i * 0.7854)) - y));
    if (tilt < r * 0.12 || tilt > r * 1.1) continue;   // level enough already, or a bank too steep to cut a stand into
    const reach = r + HOLD_BLEND, treads = [];
    let gap = Infinity;                                  // to the nearest tread's edge, by its line (a real trail's corners can be 30 m apart)
    for (const q of PATHS) {                             // beside a trail the stand stops short of every tread it would reach
      if (boxGap(q, x, z) > reach + 3) continue;
      for (let i = 0; i < q.pts.length - 2; i += 2) {
        const ax = q.pts[i], az = q.pts[i + 1], dx = q.pts[i + 2] - ax, dz = q.pts[i + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        const half = halfAt(q, i), d = Math.hypot(x - ax - dx * t, z - az - dz * t) - half;
        if (d < reach + 3) { treads.push(ax, az, ax + dx, az + dz, half); gap = Math.min(gap, d); }
      }
    }
    if (gap < 0.6) continue;                             // on a tread: the benching's ground
    if ((PAD_TILES && PAD_TILES.has(tile(x, z)) && Math.abs(padded(PAD_TILES.get(tile(x, z)), x, z, 1e6) - 1e6) > 1) || (BRIDGES.length && onBridge(x, z, r + HOLD_BLEND))) continue;
    if (flowRaster.length && Math.abs(flowGround(x, z, y) - y) > 0.01) continue;
    if (STANDS.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + r + 1)) continue;   // flats a metre apart at least; the ground between is shared (height)
    STANDS.push(treads.length ? [x, z, r, y, treads] : [x, z, r, y]);
  }
  HOLD_TILES = tiles(STANDS, s => s[2] + HOLD_BLEND + 1);
  return STANDS;
}
// A level stand of r metres at the height its middle had, stopping short of every tread it would reach.
function holdLevel(x, z, r) {
  const y = height(x, z), treads = [];
  for (const q of PATHS) {
    if (boxGap(q, x, z) > r + HOLD_BLEND + 3) continue;
    for (let i = 0; i < q.pts.length - 2; i += 2) treads.push(q.pts[i], q.pts[i + 1], q.pts[i + 2], q.pts[i + 3], halfAt(q, i));
  }
  STANDS.push([x, z, r, y, treads]);
  HOLD_TILES = tiles(STANDS, s => s[2] + HOLD_BLEND + 1);
}
// What fills a map's empty stretches (fills.js), added last of all so nothing placed moved: built jumps, berms, skinnies ({ kind, a, b, H,
// trail }), sprints ({ name, trail, at: [x, z], length }: `length` metres of that path on from the point nearest `at`) and sights.
export function addFills({ jumps = [], berms = [], skinnies = [], sprints = [], sights = [] }) {
  for (const j of jumps) {
    JUMPS.push(j);
    for (const [k, list] of tiles([j], o => o[3])) JUMP_TILES.has(k) ? JUMP_TILES.get(k).push(...list) : JUMP_TILES.set(k, list);
  }
  for (const [side, h, ...p] of berms) {
    const b = bank(side, h, p.filter((_, i) => i % 2 === 0).map((x, i) => [x, p[2 * i + 1]]));
    if (benched) gradeBerm(b);
    BERMS.push(b);
  }
  for (const { kind, a, b, H, trail } of skinnies) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), heading = Math.atan2(b[0] - a[0], b[1] - a[1]), ramp = kind === 'log' ? 1.6 : 2.4;
    const at = u => height(a[0] + Math.sin(heading) * u, a[1] + Math.cos(heading) * u, false);
    SKINNIES.push({ kind, a, b, w: kind === 'log' ? 0.4 : 0.5, len, heading, ramp, ya: at(ramp), yb: at(len - ramp), H, trail });
  }
  for (const { name, trail, at, length } of sprints) {
    const pts = [];
    let best = Infinity, from = null;
    for (const p of PATHS) if (p.name === trail) for (let i = 0; i < p.pts.length - 2; i += 2) { const d = Math.hypot(p.pts[i] - at[0], p.pts[i + 1] - at[1]); if (d < best) { best = d; from = [p, i]; } }
    if (!from) continue;
    for (let d = 0; d <= length; d += 4) { const q = along(...from, d + 0.01); if (q) pts.push(...q); }
    SEGMENTS.push({ name, pts, length: pts.length * 2 - 4, par: parFor(pts) });
  }
  for (const s of sights) {                              // `hold`: metres of level stand cut into the slope for it
    if (s.hold) holdLevel(s.x, s.z, s.hold);
    SIGHTS.push(s);
  }
  // No bush in front of what there is to see: clear round it, and a strip toward the trail.
  const hides = (x, z) => sights.some(s => { const dx = x - s.x, dz = z - s.z; if (Math.abs(dx) > 7 || Math.abs(dz) > 7) return false; const f = dx * Math.sin(s.a) + dz * Math.cos(s.a), c = Math.abs(dx * Math.cos(s.a) - dz * Math.sin(s.a)); return Math.hypot(dx, dz) < 2.5 || (f > 0 && f < 6 && c < 1.8); });
  for (const list of [BUSHES, PLANTS]) for (let i = list.length; i--;) if (hides(list[i][0], list[i][1])) list.splice(i, 1);
}
// The jumps down The Big Ring's trails, spaced (Finn, 2026-12-29: "you just often are cooking down a trail and get air into the next jump"). Last thing of
// all, on the trails as they are by then; spaced() in trailshape.js has the rules. Flat trails, pump tracks and carved lines keep what they have.
export function calmJumps() {
  if (!SMOOTHED) return;
  const gone = new Set(), done = new Set();
  for (const p of PATHS) {
    if (!p.name || p.surface === 'rock' || p.street || p.flow) continue;
    const near = JUMPS.filter(j => !done.has(j) && j[5] !== 'pump' && !SPARED[MAP_ID]?.some(o => Math.hypot(o[0] - j[0], o[1] - j[1]) < 1) && boxGap(p, j[0], j[1]) < 3), run = [0], P = p.pts;
    if (!near.length) continue;
    for (let i = 2; i < P.length; i += 2) run.push(run.at(-1) + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
    const spot = s => { s = Math.max(0, Math.min(run.at(-1) - 0.01, s)); let i = 0; while (run[i + 1] < s) i++; const t = (s - run[i]) / (run[i + 1] - run[i] || 1); return [P[2 * i] + (P[2 * i + 2] - P[2 * i]) * t, P[2 * i + 1] + (P[2 * i + 3] - P[2 * i + 1]) * t, i]; };
    const bare = s => { const [x, z] = spot(s); return height(x, z, false, null); };
    const all = (bare(0) - bare(run.at(-1))) / run.at(-1), list = [];          // a trail that goes down all in all is a descent from end to end
    for (const j of near) {
      let best = 3, at = null;
      for (let i = 0; i < P.length - 2; i += 2) { const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], L = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((j[0] - P[i]) * dx + (j[1] - P[i + 1]) * dz) / L / L)), d = Math.hypot(P[i] + dx * t - j[0], P[i + 1] + dz * t - j[1]); if (d < best) { best = d; at = run[i / 2] + t * L; } }
      if (at === null) continue;
      done.add(j);
      const a = Math.max(0, at - 30), b = Math.min(run.at(-1), at + 30), fall = Math.abs(all) > 0.03 ? all : (bare(a) - bare(b)) / (b - a);
      if (Math.abs(fall) < 0.025) continue;
      const cross = PATHS.some(q => { if (q === p || q.groomed && !q.name || boxGap(q, j[0], j[1]) > j[3]) return false; const Q = q.pts, r = j[3] / 2 + 3; for (let i = 0; i < Q.length - 2; i += 2) { if (Math.hypot(Q[i] - j[0], Q[i + 1] - j[1]) > r + 8) continue; const dx = Q[i + 2] - Q[i], dz = Q[i + 3] - Q[i + 1], L = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((j[0] - Q[i]) * dx + (j[1] - Q[i + 1]) * dz) / L / L)); if (Math.hypot(Q[i] + dx * t - j[0], Q[i + 1] + dz * t - j[1]) < r && Math.abs(dx * Math.cos(j[2]) - dz * Math.sin(j[2])) / L > 0.42) return true; } return false; });
      list.push({ j, s: at, len: j[3], roll: j[5] === 'roll' || j[5] === 'wave', down: Math.sign(fall), cross });
    }
    for (const [o, s, len] of spaced(list)) {
      if (s === null) { gone.add(o.j); continue; }
      if (s === o.s && len === o.len) continue;
      const [x, z] = spot(s), [ax, az] = spot(s - 3), [bx, bz] = spot(s + 3);
      o.j[0] = x; o.j[1] = z; o.j[2] = Math.atan2((bx - ax) * o.down, (bz - az) * o.down); o.j[3] = len; o.j[4] = Math.min(o.j[4], 0.5);
    }
    for (let i = ROLLERS.length; i--;) { const [x, z] = ROLLERS[i]; if (boxGap(p, x, z) < 1 && lineGap(p, x, z) < 1) ROLLERS.splice(i, 1); }
  }
  for (let i = JUMPS.length; i--;) if (gone.has(JUMPS[i])) JUMPS.splice(i, 1);
  jumpsAgain();
}
// ---- Lines carved in bare rock (swoops.js), and the same cut in dirt (`surface`, ways.js) ----
// Each line { name, pts: [[x, z]...] two metres apart, T: the height of each, from, to } is cut into the land: its tread level across at T,
// and round every bend the rock outside it swept up to the top of the bank and eased back into the hill from there, so a bank reads as a
// hollow in the slab and not a wall set on it; past the bank's shoulder it goes on up a little (SWEEP), so a bike that runs high is turned back. The bank you ride is a berm like any other (bermShape, bermLine). Nearer than 3 m to another
// tread the ground stays that trail's own. `path: false` carves the bends of a trail that is there already. Laid last, with no dice.
export const CARVED = [], CUTS = [];     // CUTS: the ones in rock, which show its layers
// How it looks at a spot (main.js): [metres from the nearest carved line, how high the bank stands on that side there], or null.
export function carvedAt(x, z) {
  let best = null;
  for (const g of CUTS) {
    if (x < g.x0 || x > g.x1 || z < g.z0 || z > g.z1) continue;
    const fx = x - g.x0, fz = z - g.z0, i = Math.min(g.nx - 2, Math.floor(fx)), j = Math.min(g.nz - 2, Math.floor(fz)), tx = fx - i, tz = fz - j, c = j * g.nx + i;
    const mix = a => (a[c] * (1 - tx) + a[c + 1] * tx) * (1 - tz) + (a[c + g.nx] * (1 - tx) + a[c + g.nx + 1] * tx) * tz, d = mix(g.d);
    if (d < 20 && (!best || d < best[0]) && mix(g.W) > 0.3) best = [d, mix(g.up)];
  }
  return best;
}
const CARVE_IN = 2.2, WIDE = 1.5, SWEEP = 0.6, BENDY = 1 / 34, BENT = 0.42;   // metres of level tread inside the line; how broad and tall its banks are beside a dirt one; how
// far the rock goes on up past them (times their height); what counts as a bend: its curve, and how far round in all (radians)
const CREST = BANK_IN + (BANK_TOP - BANK_IN) * WIDE;               // metres outside the line where the bank stops rising
export function carveRock(lines) {
  const clear = [], laid = [];
  for (const { name, pts, T, path = true, half = 1.6, surface = 'rock', keep = [] } of lines) {
    // (in rock the land goes on up past a bank; in dirt it is a heap somebody built, and the woods come close behind it)
    const kind = NAMES.indexOf(surface), heap = surface !== 'rock', sweep = heap ? 0 : SWEEP, broad = heap ? 3.4 : 5.5, felled = heap ? 6.4 : 8;
    const n = pts.length, head = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
    const curve = Array.from({ length: n }, (_, i) => wrapPi(head(Math.min(n - 1, i + 1)) - head(Math.max(0, i - 1))) / 4);
    // The treads it meets, and how near they are to each point of it.
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), box = [Math.min(...xs) - 21, Math.min(...zs) - 21, Math.max(...xs) + 21, Math.max(...zs) + 21];
    const kept = keep.filter(([x, z]) => x > box[0] - 5 && x < box[2] + 5 && z > box[1] - 5 && z < box[3] + 5);      // what is near it and stays on the ground it has
    const others = PATHS.filter(p => p.name !== name && !p.bridge && BOXES.has(p) && (([a, b, c, d]) => a < box[2] && c > box[0] && b < box[3] && d > box[1])(BOXES.get(p)));
    const beside = pts.map(([x, z]) => others.filter(p => boxGap(p, x, z) < 21 && lineGap(p, x, z) - p.half < 20));
    // (only the pieces of them that can count for ground within REACH of that point: all of a long road, asked at every metre, is slow)
    const parts = beside.map((list, i) => list.map(p => { const q = p.pts, segs = []; for (let k = 0; k < q.length - 2; k += 2) { const piece = { pts: [q[k], q[k + 1], q[k + 2], q[k + 3]] }; if (lineGap(piece, ...pts[i]) < p.half + 27) segs.push(piece); } return [segs, p.half]; }));
    const room = (i, x, z) => { let g = 3; for (const [segs, h] of parts[i]) for (const q of segs) { const [ax, az, bx, bz] = q.pts, far = 3.4 + h; if (x < Math.min(ax, bx) - far || x > Math.max(ax, bx) + far || z < Math.min(az, bz) - far || z > Math.max(az, bz) + far) continue; g = Math.min(g, lineGap(q, x, z) - h - 0.3); } return ease(Math.max(0, g) / 3); };
    // Its bends, each a berm on the outside; `up` is how high the rock stands outside each point, by side.
    const berms = [], up = [new Float32Array(n), new Float32Array(n)];
    for (let i = 0; i < n;) {
      const sg = Math.sign(curve[i]);
      if (Math.abs(curve[i]) < BENDY) { i++; continue; }
      let j = i, turn = 0;
      while (j < n && Math.sign(curve[j]) === sg && Math.abs(curve[j]) >= BENDY) turn += Math.abs(curve[j++]) * 2;
      let a = Math.max(0, i - 2), b = Math.min(n - 1, j + 1);
      i = j;
      while (a < b && room(a, ...pts[a]) < 0.6) a++;
      while (b > a && room(b, ...pts[b]) < 0.6) b--;
      if (turn < BENT || b - a < 5) continue;
      const berm = { ...bank(sg > 0 ? 1 : -1, turn > 0.8 ? 1.6 : 1.1, pts.slice(a, b + 1)), wide: WIDE };
      shape(berm);
      berm.swoop = name;
      const q = berm.line;                                // it stands on the line's own height, whatever the hill does beside it
      berm.base = Array.from({ length: q.length / 2 }, (_, k) => { const s = Math.min(b - a - 0.001, k * 2 * (b - a) / q.length), m = Math.floor(s); return T[a + m] + (T[a + m + 1] - T[a + m]) * (s - m); });
      const m = b - a, fade = Math.min(3, m / 3);
      for (let k = 0; k <= m; k++) up[sg > 0 ? 1 : 0][a + k] = Math.max(up[sg > 0 ? 1 : 0][a + k], berm.high * ease(Math.min(1, k / fade, (m - k) / fade)));
      berms.push(berm);
    }
    const g = { x0: Math.floor(box[0]), z0: Math.floor(box[1]), x1: Math.ceil(box[2]), z1: Math.ceil(box[3]), jumps: [] };
    g.nx = Math.round((g.x1 - g.x0) / FLOW_CELL) + 1; g.nz = Math.round((g.z1 - g.z0) / FLOW_CELL) + 1;
    g.W = new Float32Array(g.nx * g.nz); g.A = new Float32Array(g.nx * g.nz);
    const near = new Float32Array(g.nx * g.nz).fill(Infinity), piece = new Uint16Array(g.nx * g.nz), REACH = 20;
    g.up = new Float32Array(g.nx * g.nz); g.d = near;      // for the look of it: how high the bank stands out there, and how far off the line is
    const own = path ? null : pts.map((_, i) => Math.max(up[0][i], up[1][i]) > 0 ? 1 : 0);   // on a trail that is there, only its bends are touched
    for (let k = 0; k < n - 1; k++) {
      if (own && !own[k] && !own[k + 1]) continue;
      const [ax, az] = pts[k], dx = pts[k + 1][0] - ax, dz = pts[k + 1][1] - az, L2 = dx * dx + dz * dz || 1;
      for (let j = Math.max(0, Math.floor(Math.min(az, az + dz) - REACH - g.z0)); j <= Math.min(g.nz - 1, Math.max(az, az + dz) + REACH - g.z0); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, ax + dx) - REACH - g.x0)); i <= Math.min(g.nx - 1, Math.max(ax, ax + dx) + REACH - g.x0); i++) {
        const x = g.x0 + i, z = g.z0 + j, along = ((x - ax) * dx + (z - az) * dz) / L2, t = Math.max(0, Math.min(1, along)), d = Math.hypot(x - ax - dx * t, z - az - dz * t), c = j * g.nx + i;
        if (d >= near[c] || d > REACH || (along < 0 && !k) || (along > 1 && k === n - 2)) continue;
        near[c] = d; piece[c] = k + 1;
      }
    }
    // (each spot worked out once, from the piece of the line it is nearest to)
    for (let c = 0; c < piece.length; c++) {
      const k = piece[c] - 1; if (k < 0) continue;
      const [ax, az] = pts[k], dx = pts[k + 1][0] - ax, dz = pts[k + 1][1] - az, x = g.x0 + c % g.nx, z = g.z0 + Math.floor(c / g.nx), t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      const right = (x - ax) * -dz + (z - az) * dx > 0 ? 1 : 0, high = up[right][k] + (up[right][k + 1] - up[right][k]) * t;
      const h = T[k] + (T[k + 1] - T[k]) * t + high * (ease(Math.max(0, Math.min(1, (d - BANK_IN) / (CREST - BANK_IN)))) + sweep * ease(Math.max(0, Math.min(1, (d - CREST) / 4.5)))), flat = CARVE_IN + broad * Math.min(1, high * 2);
      // the more there is to cut or fill, the longer it takes to come back to the land: no steeper than about 1 in 2.5
      let w = 0;
      if (d < flat) w = 1; else { const back = Math.min(REACH - flat, 3 + 2.5 * Math.abs(h - height(x, z, false))); w = d < flat + back ? ease(1 - (d - flat) / back) : 0; }
      if (w > 0 && beside[k].length) w *= room(k, x, z);
      if (w > 0) for (const [kx, kz] of kept) { const e = Math.hypot(x - kx, z - kz); if (e < 5) w *= ease(Math.max(0, e - 1.8) / 3.2); }
      if (own) w *= ease(Math.min(1, (own[k] ? 1 : 0) * (1 - t) + (own[k + 1] ? 1 : 0) * t));
      g.W[c] = w; g.A[c] = w * h; g.up[c] = high * Math.min(1, w * 2);
    }
    laid.push([g, berms, surface]);
    if (path) {
      const flatPts = pts.flat();
      for (let k = 0; k < n - 1; k++) for (let s = 0; s < 4; s++) stamp(grid, pts[k][0] + (pts[k + 1][0] - pts[k][0]) * s / 4, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * s / 4, half, kind, true);
      latePath(name, flatPts, { surface, half, late: true, newer: true, swoop: true });
    }
    for (let k = 0; k < n - 1; k += 2) { const e = Math.min(n - 1, k + 2); if (!own || own[k] || own[e]) clear.push([...pts[k], ...pts[e], Math.max(up[0][k], up[1][k], up[0][e], up[1][e]) > 0.2 ? felled : 3.2]); }
    CARVED.push({ name, pts, T, berms, path });
  }
  // (worked out on the land as it was, then all switched on together)
  for (const [g, berms, surface] of laid) { flowRaster.push(g); if (surface === 'rock') CUTS.push(g); for (const b of berms) addBerm(b); }
  clearLines(clear);
  return CARVED;
}
// A building put up last of all, after everything on the map has been placed and laid (motels.js): the building itself, a level
// plot of [x, z, metres] under it at the height its middle had (eased back into the land over HOLD_BLEND, stopping short of any
// tread, as a level stand's is), and the trees, bushes and plants where `clear(x, z)` says taken out of what is drawn.
export function putUp(box, [x, z, r], clear) {
  holdLevel(x, z, r);
  BUILDINGS.push(box);
  dropTrees((px, pz) => Math.abs(px - x) < r + 2 && Math.abs(pz - z) < r + 2 && clear(px, pz));
  for (const list of [BUSHES, PLANTS]) for (let i = list.length; i--;) if (Math.abs(list[i][0] - x) < r + 2 && Math.abs(list[i][1] - z) < r + 2 && clear(list[i][0], list[i][1])) list.splice(i, 1);
}

// Ground cut or filled by hand, last of all (oldline.js): over the box from (x0, z0) to (x1, z1), f(x, z, h) says what a metre's corner becomes, [how much of it, the height], or nothing where it stays.
export function shapeLand(x0, z0, x1, z1, f) {
  x0 = Math.floor(x0); z0 = Math.floor(z0); const g = { x0, z0, nx: Math.ceil((x1 - x0) / FLOW_CELL) + 1, nz: Math.ceil((z1 - z0) / FLOW_CELL) + 1, jumps: [] };
  g.x1 = x0 + (g.nx - 1) * FLOW_CELL; g.z1 = z0 + (g.nz - 1) * FLOW_CELL; g.W = new Float32Array(g.nx * g.nz); g.A = new Float32Array(g.nx * g.nz);
  for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) {
    const x = x0 + i * FLOW_CELL, z = z0 + j * FLOW_CELL, q = f(x, z, height(x, z, false)); if (!q) continue;
    g.W[j * g.nx + i] = q[0]; g.A[j * g.nx + i] = q[0] * q[1];
  }
  flowRaster.push(g);
}
// A river's edge filled for a road to run along it (oldline.js): the water inside the box where on(x, z) says so is gravel from now on. shapeLand gives it its height.
export function fillBank(x0, z0, x1, z1, on) { const g = NAMES.indexOf('gravel'); for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) if (inside(x, z) && grid[cell(x, z)] >= WATER0 && on(x, z)) { const c = cell(x, z); grid[c] = g; TOUCHED.add(c); } }
// A trail that ran over a river on a dam of earth gets a bridge there instead, with the river open under it (oldline.js). br: { name, style, a, b, w, surface }, a and b on the trail. It is as the bridges over the
// gaps are: `feetAt` says whether you are up on it or down below. `low(x, z, h, deck)` is the ground under it, deck the height of the road there.
export function layOver(br, low) {
  const len = Math.hypot(br.b[0] - br.a[0], br.b[1] - br.a[1]), heading = Math.atan2(br.b[0] - br.a[0], br.b[1] - br.a[1]), s = Math.sin(heading), c = Math.cos(heading);
  Object.assign(br, { len, heading, high: true, sag: 0, ya: height(...br.a, false), yb: height(...br.b, false) });
  const m = br.room ?? br.w / 2 + 1.6, xs = [br.a[0], br.b[0]], zs = [br.a[1], br.b[1]];
  shapeLand(Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m, (x, z, h) => {
    const dx = x - br.a[0], dz = z - br.a[1], u = dx * s + dz * c, v = Math.abs(dx * c - dz * s); if (u < 0.6 || u > len - 0.6 || v > m) return null;
    const y = low(x, z, h, deckAt(br, u), u, v); return y < h ? [1, y] : null;
  });
  BRIDGES.push(br); return br;
}

// ---- Bridges over the gaps (Finn, 2026-12-22: "little rope bridges and various just cool types of bridges across any gap like this ... you should be
// able to repair bridges"). Laid the very last thing, from crossings.js and the map's own places.crossings, with no dice, so nothing placed moves: all
// that goes is the trees and plants in the way. A whole one is a bridge like any other to whoever rides it, but the ground beneath is still there
// (`feetAt`). A broken one is boarded off at both lips until it is mended (trailwork.js): then the boards go and it joins the trails. ----
export const CROSSINGS = [];
const DECK = { rope: 2.2, log: 2.2, trestle: 2.4, cable: 2.2, bow: 2.4 }, SAG = { rope: 0.035, cable: 0.015, bow: -0.035 };
// broke: the name of one a story order mends (repairs.js), laid broken whatever its line says, and not trail work.
export function layCrossings(list, broke = null) {
  if (CROSSINGS.length) return CROSSINGS;
  const lines = [], graded = [], dirt = NAMES.indexOf('dirt');
  for (const o of [...(PLACES.crossings || []), ...list]) {
    const { name, style, a, b } = o, len = Math.hypot(b[0] - a[0], b[1] - a[1]), sx = (b[0] - a[0]) / len, sz = (b[1] - a[1]) / len;
    const c = { name, style, a, b, w: o.w ?? DECK[style], trail: o.trail ?? name, broken: !!o.broken || name === broke, order: name === broke, high: true, open: false, len, heading: Math.atan2(sx, sz),
      ya: height(...a, false), yb: height(...b, false), sag: o.sag ?? len * (SAG[style] ?? 0), ...(o.k && { surface: o.k }), x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ways: [] };
    join(c, o);
    if (c.broken) for (const [x, z] of [a, b]) addSolid(x, z, sx, sz, c.w / 2 + 0.3, 0.12);
    CROSSINGS.push(c);
  }
  // And a bridge that raises and lowers built where there was none: a level road over the water from the start, not one of the ones to mend.
  for (const { br, to, bridge, k: surface = 'dirt', half = 0.7 } of DRAWBRIDGE_SPOTS) if (br) {
    br.ya = height(...br.a, false); br.yb = height(...br.b, false);
    join(Object.assign(br, { trail: bridge, ways: [] }), { to, surface, half });
    BRIDGES.push(br);
    for (let u = 0; u <= br.len; u++) stamp(grid, br.a[0] + (br.b[0] - br.a[0]) * u / br.len, br.a[1] + (br.b[1] - br.a[1]) * u / br.len, br.w / 2, NAMES.indexOf(surface));   // ridden dry
    latePath(bridge, deckLine(br), { bridge: true, gap: true, surface, half });
  }
  // The new bit of trail from each lip of a bridge, out in line with it and round to the trail it joins.
  function join(c, o) {
    const { a, b, len } = c, sx = (b[0] - a[0]) / len, sz = (b[1] - a[1]) / len;
    lines.push([...a, ...b, c.w / 2 + 1.6]);
    [a, b].forEach((lip, k) => {
      const to = o.to?.[k], d = to && Math.hypot(to[0] - lip[0], to[1] - lip[1]), out = k ? 1 : -1;
      if (!to || d < 1) return;
      const m = to[2] ?? Math.min(8, d / 2), q = [lip[0] + sx * out * m, lip[1] + sz * out * m], n = Math.max(3, Math.ceil((d + m) * 0.9)), pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n; for (const j of [0, 1]) pts.push(+(lip[j] * (1 - t) ** 2 + 2 * q[j] * t * (1 - t) + to[j] * t * t).toFixed(2)); }
      for (let i = 0; i < pts.length - 2; i += 2) {
        lines.push([pts[i], pts[i + 1], pts[i + 2], pts[i + 3], 1.5 + (o.half ?? 0.7)]);
        for (let u = 0; u < 1; u += 0.2) { const x = pts[i] + (pts[i + 2] - pts[i]) * u, z = pts[i + 1] + (pts[i + 3] - pts[i + 1]) * u; if (inside(x, z) && !grid[cell(x, z)]) stamp(grid, x, z, Math.max(0.75, o.half ?? 0), o.surface ? NAMES.indexOf(o.surface) : dirt); }
      }
      // Cut to one even grade from the lip to the trail, as a station yard's paths are (wayGround).
      const run = [0], y0 = k ? c.yb : c.ya, y1 = height(to[0], to[1], false);
      for (let i = 2; i < pts.length; i += 2) run.push(run.at(-1) + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
      const way = latePath(c.trail, pts, { link: true, lip: true, ...(o.surface && { surface: o.surface, half: o.half }), grade: run.map(r => y0 + (y1 - y0) * r / run.at(-1)) });
      c.ways.push(way);
      graded.push(way);
    });
  }
  YARD_WAYS.push(...graded);
  tileWays();
  clearLines(lines);
  CROSSINGS.forEach((c, i) => { if (!c.broken) mendCrossing(i); });
  return CROSSINGS;
}
function tileWays() {
  const round = YARD_WAYS.map(p => { const [x0, z0, x1, z1] = BOXES.get(p); return [(x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + p.half + 0.6 + WAY_BANK, p]; });
  WAY_TILES = new Map([...tiles(round, o => o[2])].map(([k, list]) => [k, list.map(o => o[3])]));
}
function latePath(name, pts, more) {
  const p = { name, surface: 'dirt', half: 0.7, pts, ...more }, xs = pts.filter((_, i) => !(i % 2)), zs = pts.filter((_, i) => i % 2);
  PATHS.push(p);
  BOXES.set(p, [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
  indexPath(p);
  return p;
}
const deckLine = ({ a, b, len }) => Array.from({ length: Math.ceil(len / 3) + 1 }, (_, k, n = Math.ceil(len / 3)) => [0, 1].map(j => +(a[j] + (b[j] - a[j]) * k / n).toFixed(2))).flat();   // points along a deck
// A bridge made whole: the boards across its ends gone, its deck there to ride, and the trail over it.
export function mendCrossing(i) {
  const c = CROSSINGS[i];
  if (!c || c.open) return;
  c.open = true;
  if (c.broken) for (const lip of [c.a, c.b]) dropSolid(...lip);
  BRIDGES.push(c);
  latePath(c.trail, deckLine(c), { bridge: true, gap: true, ...(c.surface && { surface: c.surface, half: c.w / 2 - 0.6 }) });
  trailInfos.delete(c.trail);
}
// Where the archipelago's new lanes, boards and water came over a few things laid by dice, those step aside: onto open ground near by, a race plate to the next tree along that can be got at.
if (MAP_ID === 'bridges') (() => {
  const open = (x, z) => (s => s === 'grass' || s === 'rock')(surfaceAt(x, z)) && !blocked(x, z);
  for (const s of STASHES) if (!open(s.x, s.z) || (([d, q]) => d < q.half + 0.7)(nearestPath(s.x, s.z))) out: for (let r = 1; r < 14; r += 0.5) for (let a = 0; a < 6.28; a += 0.4) { const x = s.x + r * Math.sin(a), z = s.z + r * Math.cos(a); if (open(x, z) && nearestPath(x, z)[0] > 3) { s.x = x; s.z = z; break out; } }
  const faced = p => [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const a = p.facing + k * 0.3 - 1, x = p.x + 1.8 * Math.sin(a), z = p.z + 1.8 * Math.cos(a); return !blocked(x, z) && surfaceAt(x, z) !== 'water'; });
  for (const p of PLATES) if (!faced(p)) for (const [tx, tz, size] of [...TREES].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z)).slice(0, 60)) {
    const [d, q, k] = nearestPath(tx, tz, o => o.surface !== 'road'); if (d < 3 || d > 8) continue;
    const dx = q.pts[k] - tx, dz = q.pts[k + 1] - tz, len = Math.hypot(dx, dz), r = treeRadius(size) + 0.05, to = { x: tx + dx / len * r, z: tz + dz / len * r, facing: Math.atan2(dx, dz) };
    if (faced(to)) { Object.assign(p, to); break; }
  }
  const meadow = (x, z) => ((x + 606) / 58) ** 2 + ((z + 16) / 27) ** 2 < 1 || ((x + 634) / 29) ** 2 + ((z - 8) / 14) ** 2 < 1;   // by the Wild Branch, where Seven Owners' apple tree stands
  dropTrees(meadow); for (let x = -666; x < -546; x += CELL / 2) for (let z = -44; z < 24; z += CELL / 2) if (meadow(x, z)) keepClear[cell(x, z)] = 3;
  for (let i = BUSHES.length; i--;) if (meadow(BUSHES[i][0], BUSHES[i][1])) BUSHES.splice(i, 1);
  for (const b of BUILDINGS) if (b.x === 551 && b.z === -201.2) b.z += 1.4;   // a hut, a step back from Lantern Lane
})();
