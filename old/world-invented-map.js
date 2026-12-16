// The world as data and maths: surfaces, paths, ground height, trees and buildings.
// No rendering here, so the physics check can run without a browser.

export const HALF = 500;   // the world spans -HALF..HALF metres; +x is east, +z is south
export const WATER = -6;   // lake level

// roll = rolling drag in m/s², grip = share of gravity the tyres can hold sideways
export const SURFACES = {
  grass:  { roll: 1.2,  grip: 0.5,  color: 0x6f9d4c },
  road:   { roll: 0.15, grip: 0.9,  color: 0x55555c },
  gravel: { roll: 0.5,  grip: 0.6,  color: 0xc2ad82 },
  dirt:   { roll: 0.4,  grip: 0.7,  color: 0x8f6b43 },
  mud:    { roll: 2.2,  grip: 0.35, color: 0x5c4230 },
  water:  { roll: 3.3,  grip: 0.4,  color: 0x6d8c7c },
};
const NAMES = Object.keys(SURFACES);

export const TOWN = [-100, 150], LAKE = [250, 250], HILL = [200, -250];
export const SPAWN = { x: -100, z: 135, heading: Math.PI };   // on Main Street, facing north

// A smooth curve through the given [x, z] points, as a point every half metre or so.
function smooth(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map(j => pts[Math.max(0, Math.min(pts.length - 1, j))]);
    const steps = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 0.5);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t
        + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// half = half the width in metres. `line` is the smoothed curve. Later paths paint over earlier ones; roads go last.
export const PATHS = [
  { name: 'County Road', surface: 'road', half: 3.5,
    pts: [[-498, 110], [-380, 140], [-250, 120], [-100, 150], [20, 170], [120, 130], [230, 120], [360, 150], [498, 90]] },
  { name: 'Main Street', surface: 'road', half: 3.5, pts: [[-100, 240], [-100, 150], [-100, 70]] },
  { name: 'Woods Loop', surface: 'dirt', half: 1.2,
    pts: [[-70, -40], [-180, -90], [-290, -160], [-400, -90], [-410, 30], [-330, 90], [-300, 128]] },
  { name: 'Summit Descent', surface: 'dirt', half: 1.2,
    pts: [[205, -245], [290, -170], [340, -60], [310, 40], [250, 118]] },
  { name: 'Fire Road', surface: 'gravel', half: 2.5,
    pts: [[-100, 70], [-70, -40], [10, -130], [60, -230], [120, -320], [220, -330], [260, -260], [205, -245]] },
  { name: 'Lake Path', surface: 'gravel', half: 1.8,
    pts: [[150, 128], [150, 230], [200, 330], [290, 345], [355, 280], [360, 150]] },
].map(p => ({ ...p, line: smooth(p.pts) }));

// The point a fraction f of the way along a named path.
const along = (name, f) => {
  const line = PATHS.find(p => p.name === name).line;
  return line[Math.round(f * (line.length - 1))];
};

const ROLLERS = [['Summit Descent', 0.3], ['Summit Descent', 0.5], ['Summit Descent', 0.68],
  ['Woods Loop', 0.33], ['Woods Loop', 0.37]].map(([name, f]) => along(name, f));
const MUD = [['Woods Loop', 0.6, 5], ['Woods Loop', 0.8, 4], ['Lake Path', 0.5, 5]]
  .map(([name, f, r]) => [...along(name, f), r]);                  // [x, z, radius]
export const roller = d2 => 1.2 * Math.exp(-d2 / 6);                // bump height at distance² from its top

// w runs east-west, d north-south, h is wall height.
export const BUILDINGS = [
  { x: -116, z: 131, w: 16, d: 12, h: 5,   color: 0xd9a441 },   // bike co-op
  { x: -86,  z: 136, w: 12, d: 10, h: 4.5, color: 0xc9d6d0 },   // café
  { x: -117, z: 163, w: 18, d: 12, h: 5,   color: 0xb5533c },   // general store
  { x: -87,  z: 172, w: 10, d: 10, h: 4.5, color: 0xe8dcc0 },
  { x: -113, z: 200, w: 10, d: 9,  h: 4.5, color: 0x8fa9b8 },
  { x: -87,  z: 204, w: 9,  d: 10, h: 4.5, color: 0xd8c38a },
  { x: -113, z: 100, w: 10, d: 10, h: 4.5, color: 0xa9b58c },
  { x: -87,  z: 104, w: 10, d: 9,  h: 4.5, color: 0xcf9a86 },
];

const bell = (x, z, [cx, cz], spread) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * spread * spread));
// Pull h to a set level: fully within `flat` metres of the centre, not at all beyond `out`.
const level = (h, x, z, [cx, cz], flat, out, to) => {
  const t = Math.min(1, Math.max(0, (out - Math.hypot(x - cx, z - cz)) / (out - flat)));
  return h + (to - h) * t * t * (3 - 2 * t);
};

export function height(x, z) {
  let h = 6 * Math.sin(x * 0.009 + 0.5) * Math.cos(z * 0.008)       // rolling country
        + 2.2 * Math.sin(x * 0.031 + 1.3) * Math.sin(z * 0.027)
        + 45 * bell(x, z, HILL, 150);
  h = level(h, x, z, TOWN, 80, 150, 3);
  h = level(h, x, z, LAKE, 110, 180, -2) - 10 * bell(x, z, LAKE, 55);   // a round basin in level ground
  for (const [rx, rz] of ROLLERS) h += roller((x - rx) ** 2 + (z - rz) ** 2);
  return Math.max(h, WATER - 0.6);                                   // the lake is wading depth
}

// Surfaces are painted once into a grid of half-metre cells; later paint covers earlier paint.
const N = 4 * HALF;
const cell = (x, z) => Math.floor((z + HALF) * 2) * N + Math.floor((x + HALF) * 2);
const inside = (x, z) => Math.abs(x) < HALF && Math.abs(z) < HALF;
const grid = new Uint8Array(N * N);        // index into NAMES; 0 is grass
const keepClear = new Uint8Array(N * N);   // 1 where no tree may stand

function stamp(into, x, z, r, value) {
  for (let cz = z - r; cz <= z + r; cz += 0.5) {
    for (let cx = x - r; cx <= x + r; cx += 0.5) {
      if (Math.hypot(cx - x, cz - z) <= r && inside(cx, cz)) into[cell(cx, cz)] = value;
    }
  }
}
const paint = (x, z, r, surface, margin) => {
  stamp(grid, x, z, r, NAMES.indexOf(surface));
  stamp(keepClear, x, z, r + margin, 1);
};

for (let z = LAKE[1] - 100; z < LAKE[1] + 100; z += 0.5) {
  for (let x = LAKE[0] - 100; x < LAKE[0] + 100; x += 0.5) {
    if (height(x, z) < WATER) grid[cell(x, z)] = keepClear[cell(x, z)] = NAMES.indexOf('water');
  }
}
const paintPaths = only => PATHS.filter(only).forEach(p => p.line.forEach(([x, z]) => paint(x, z, p.half, p.surface, 2.5)));
paintPaths(p => p.surface !== 'road');
MUD.forEach(([x, z, r]) => paint(x, z, r, 'mud', 2));
paintPaths(p => p.surface === 'road');
BUILDINGS.forEach(b => stamp(keepClear, b.x, b.z, Math.hypot(b.w, b.d) / 2 + 3, 1));

export const surfaceAt = (x, z) => NAMES[inside(x, z) ? grid[cell(x, z)] : 0];

// Same "random" numbers on every load, so the world never changes between visits.
let seed = 1993;
const rand = () => {
  let t = seed += 0x6D2B79F5;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

// Trees: woods nearly everywhere, broken by meadows; only a few around town, the lake shore
// and the bare hilltop. [x, z, size]
export const TREES = [];
const far = (x, z, [cx, cz], r) => Math.hypot(x - cx, z - cz) > r;
for (let i = 0; i < 16000; i++) {
  const x = (rand() * 2 - 1) * HALF, z = (rand() * 2 - 1) * HALF;
  const woods = Math.sin(x * 0.011 + 1) + Math.cos(z * 0.013) + 0.6 * Math.sin((x + z) * 0.02) > -1.1
    && far(x, z, TOWN, 120) && far(x, z, LAKE, 105) && far(x, z, HILL, 45);
  if (!keepClear[cell(x, z)] && (woods || rand() < 0.04)) TREES.push([x, z, 0.9 + rand() * 0.7]);
}

export const treeRadius = size => 0.3 * size;   // trunk radius in metres
const BIKE = 0.55;                              // how much room the bike needs around its centre

// If (x, z) is inside a tree or building, returns [nx, nz, depth]: the direction out and how far.
export function blocked(x, z) {
  for (const [tx, tz, size] of TREES) {
    const dx = x - tx, dz = z - tz, r = treeRadius(size) + BIKE;
    if (Math.abs(dx) < r && Math.abs(dz) < r) {
      const d = Math.hypot(dx, dz);
      if (d < r && d > 0) return [dx / d, dz / d, r - d];
    }
  }
  for (const b of BUILDINGS) {
    const dx = x - b.x, dz = z - b.z;
    const px = b.w / 2 + BIKE - Math.abs(dx), pz = b.d / 2 + BIKE - Math.abs(dz);
    if (px > 0 && pz > 0) return px < pz ? [Math.sign(dx) || 1, 0, px] : [0, Math.sign(dz) || 1, pz];
  }
  return null;
}
