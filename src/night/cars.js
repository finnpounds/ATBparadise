// The night train itself (docs/night-train.md), from the front: the van with the bikes in it, the sleeping car, the seats, the dining car, and an open platform at the very back. One straight train along z, going
// toward -z, its floor at 0; meters, sizes guessed from old American sleepers and made a little roomier. Each car is one mesh. Where you may walk is walk.js, what there is to do is train.js's.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { DOOR } from './outside.js';

const PI = Math.PI, W = 1.38, TOP = 2.42;                                       // half the width inside, and the ceiling
export const CARS = { van: [-46, -35], sleeper: [-34, -18], seats: [-17, -4], dining: [-3, 11], back: [11, 13] };
export const SEAT = 0.46;
const WOOD = 0x6b4329, DARK = 0x47301f, CREAM = 0xe2d3ae, GREEN = 0x45766a, DEEP = 0x375f57, BRASS = 0xc79a45, NAVY = 0x42608f, RUST = 0xb26248, FLOOR = 0x4a3426, LINEN = 0xf1ead8;
export const carAt = z => z < -34.5 ? 'van' : z < -17.5 ? 'sleeper' : z < -3.5 ? 'seats' : z < 11 ? 'dining' : 'back';
export const BAYS = [0, 1, 2, 3, 4].map(i => -15.1 + i * 2.05), TABLES = [0, 1, 2, 3].map(i => -1.55 + i * 2.05), BERTHS = [0, 1, 2, 3, 4, 5, 6].map(i => -32.3 + i * 2.15);
export const YOURS = { z: BERTHS[3], side: 1 }, MILOS = { z: BERTHS[4], side: -1 };
const LAMPS_AT = { van: [-43, -37.5], sleeper: [-31.2, -27, -22.6, -19], seats: [-15.1, -11, -6.9, -4.7], dining: [-1.55, 2.55, 6.4, 9.6], back: [11.7] };

export function createCars(scene) {
  const glass = [], spill = [], doors = [], lampMats = {}, L = [], cars = {};
  const car = () => { const g = solid(L.splice(0), false); scene.add(g); return g; };
  // A side of a car: solid but for the windows, [z, width, [[y0, y1], ...]], paneled below and plain above, with a frame, a sill and a pair of curtains to each.
  const wall = (side, z0, z1, wins, { low = WOOD, high = CREAM, curtain = null, panel = true, frame = DARK } = {}) => {
    const x = side * (W + 0.04), put = (a, b, y0, y1) => { if (b - a < 0.004 || y1 - y0 < 0.004) return; const cut = 0.86; if (y0 < cut && y1 > cut) { put(a, b, y0, cut); put(a, b, cut, y1); return; } L.push([B(0.08, y1 - y0, b - a), y1 <= cut + 1e-6 ? low : high, x, (y0 + y1) / 2, (a + b) / 2]); };
    let at = z0;
    for (const [z, w, rows] of [...wins].sort((p, q) => p[0] - q[0])) {
      put(at, z - w / 2, 0, TOP); at = z + w / 2; let y = 0;
      for (const [y0, y1, open] of rows) {
        put(z - w / 2, z + w / 2, y, y0); y = y1; if (open) continue; const xi = side * (W - 0.012), h = y1 - y0, ym = (y0 + y1) / 2;
        for (const e of [-1, 1]) L.push([B(0.05, h + 0.1, 0.05), frame, xi, ym, z + e * (w / 2 + 0.015)]); L.push([B(0.05, 0.05, w + 0.08), frame, xi, y1 + 0.02, z], [B(0.13, 0.035, w + 0.12), frame, side * (W - 0.05), y0 - 0.02, z], [B(0.02, 0.02, w), frame, side * W, y1 - h * 0.24, z]);
        glass.push([side, z, w, y0, y1]); if (h > 0.4) spill.push([side, z - w / 2, z + w / 2]);
        if (curtain) { for (const e of [-1, 1]) for (let i = 0; i < 4; i++) L.push([C(0.024, 0.03, h + 0.12, 6), i % 2 ? curtain[0] : curtain[1], side * (W - 0.06), ym + 0.01, z + e * (w / 2 + 0.01 + i * 0.038)]); L.push([C(0.01, 0.01, w + 0.42, 6).rotateX(PI / 2), BRASS, side * (W - 0.06), y1 + 0.09, z]); }
      }
      put(z - w / 2, z + w / 2, y, TOP);
    }
    put(at, z1, 0, TOP);
    if (panel) { for (let z = z0 + 0.24; z < z1; z += 0.41) if (!wins.some(q => q[2][0][0] < 0.5 && Math.abs(q[0] - z) < q[1] / 2 + 0.06)) L.push([B(0.02, 0.66, 0.025), DARK, side * (W - 0.005), 0.45, z]); }
    L.push(...split(z0, z1, wins).map(([a, b]) => [B(0.03, 0.12, b - a), DARK, side * (W - 0.01), 0.06, (a + b) / 2]));
  };
  const split = (z0, z1, wins) => { const out = []; let at = z0; for (const [z, w, rows] of wins) if (rows[0][0] < 0.12) { out.push([at, z - w / 2]); at = z + w / 2; } out.push([at, z1]); return out; };
  // Its floor, its bowed ceiling and its two ends, each with a sliding door you don't have to touch.
  const shell = (name, { floor = FLOOR, runner = null, ceiling = CREAM, ends = [1, 1] } = {}) => {
    const [z0, z1] = CARS[name], z = (z0 + z1) / 2, l = z1 - z0; L.push([B(W * 2 + 0.16, 0.1, l), floor, 0, -0.05, z]);
    if (runner) L.push([B(0.66, 0.012, l - 0.1), runner, 0, 0.006, z], ...[-0.3, 0.3].map(x => [B(0.025, 0.014, l - 0.1), BRASS, x, 0.007, z]));
    L.push([B(1.5, 0.06, l), ceiling, 0, TOP + 0.13, z], ...[-1, 1].map(s => [B(0.78, 0.06, l), ceiling, s * 1.08, TOP + 0.04, z, 0, 0, -s * 0.27]), ...[-1, 1].map(s => [B(0.05, 0.07, l), WOOD, s * 0.74, TOP + 0.1, z]));
    [[z0, 1], [z1, -1]].forEach(([e, s], i) => { if (!ends[i]) return; for (const x of [-1, 1]) L.push([B(W - 0.42, TOP + 0.2, 0.08), WOOD, x * (0.42 + (W - 0.42) / 2), TOP / 2 + 0.05, e + s * 0.04], [B(0.07, 2.08, 0.12), DARK, x * 0.44, 1.04, e + s * 0.04]); L.push([B(0.86, 0.45, 0.08), WOOD, 0, 2.29, e + s * 0.04], [B(0.95, 0.08, 0.12), DARK, 0, 2.08, e + s * 0.04]); door(e + s * 0.04); });
  };
  function door(z) {
    const g = solid([[B(0.84, 0.92, 0.035), GREEN, 0, 0.46, 0], [B(0.84, 0.24, 0.035), GREEN, 0, 1.93, 0], [B(0.14, 0.9, 0.035), GREEN, -0.35, 1.37, 0], [B(0.14, 0.9, 0.035), GREEN, 0.35, 1.37, 0], [B(0.6, 0.6, 0.045), DEEP, 0, 0.46, 0], [B(0.03, 0.16, 0.08), BRASS, 0.33, 1.05, 0], [B(0.58, 0.03, 0.045), BRASS, 0, 0.94, 0]], false); g.position.z = z; scene.add(g); doors.push({ g, z, k: 0 });
  }
  const lampOver = (name, color = 0xffd9a0) => { const m = lampMats[name] = new THREE.MeshBasicMaterial({ color }), base = m.color.clone(); m.userData = { base }; return m; };
  const shades = (name, list) => { const m = lampOver(name), g = new THREE.Group(); for (const [geo, x, y, z] of list) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); } scene.add(g); };
  // Between two cars: a plate over the couplings, and the pleats.
  for (const [a, b] of [[-35, -34], [-18, -17], [-4, -3]]) { L.push([B(1.1, 0.06, b - a + 0.1), 0x565a5e, 0, -0.03, (a + b) / 2], [B(1.3, 0.08, b - a + 0.1), 0x23262a, 0, 2.18, (a + b) / 2]); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) L.push([B(0.1 + 0.06 * (i % 2), 2.2, 0.17), i % 2 ? 0x2b2f34 : 0x1e2125, s * 0.62, 1.1, a + (i + 0.5) * (b - a) / 6]); }

  // ---- The seats: five bays, a pair of benches face to face at every window, a flap table between them, racks over them ----
  const big = [[0.87, 1.92]], seats = side => wall(side, ...CARS.seats, [...BAYS.map(z => [z, 1.42, big]), side > 0 ? [DOOR, 0.92, [[0, 2.08, true]]] : [DOOR + 0.05, 0.7, big]], { curtain: [RUST, 0x9c523b] });
  shell('seats', { runner: 0x94504a }); seats(-1); seats(1);
  for (const z of BAYS) for (const s of [-1, 1]) {
    for (const [zz, e] of [[z + 0.72, 1], [z - 0.72, -1]]) L.push([B(0.96, 0.15, 0.5), GREEN, s * 0.88, SEAT - 0.075, zz], [B(0.96, 0.3, 0.44), DARK, s * 0.88, 0.16, zz], [B(0.96, 0.72, 0.11), GREEN, s * 0.88, SEAT + 0.35, zz + e * 0.25, e * 0.09], [B(0.98, 0.06, 0.13), WOOD, s * 0.88, SEAT + 0.73, zz + e * 0.29], [B(0.05, 0.95, 0.5), WOOD, s * 0.4, 0.62, zz + e * 0.06], [C(0.02, 0.02, 0.1, 6), BRASS, s * 0.4, 1.14, zz + e * 0.29], [B(0.3, 0.16, 0.012), LINEN, s * 0.98, SEAT + 0.61, zz + e * 0.21, e * 0.09]);
    L.push([B(0.44, 0.026, 0.42), WOOD, s * (W - 0.24), 0.76, z], [B(0.03, 0.18, 0.03), BRASS, s * (W - 0.05), 0.66, z]);
    for (let i = 0; i < 5; i++) L.push([C(0.008, 0.008, 1.9, 5).rotateX(PI / 2), BRASS, s * (W - 0.05 - i * 0.075), 2.05 + i * 0.004, z]);
  }
  L.push([B(0.42, 0.22, 0.6), 0x8a5a34, 1.12, 2.18, BAYS[1] + 0.2], [B(0.44, 0.03, 0.05), 0xd2b070, 1.12, 2.2, BAYS[1] + 0.05], [C(0.15, 0.15, 0.18, 14), 0xb5563c, -1.14, 2.16, BAYS[3]], [C(0.24, 0.24, 0.012, 14), 0xb5563c, -1.14, 2.07, BAYS[3]], [B(0.4, 0.2, 0.5), 0x3f5a6b, -1.14, 2.17, BAYS[0] - 0.1]);   // what people have put up there
  shades('seats', [...BAYS, DOOR].map(z => [new THREE.ConeGeometry(0.13, 0.13, 14, 1, true).translate(0, 0.02, 0), 0, 2.36, z])); lampMats.seats.side = THREE.DoubleSide; cars.seats = car();
  // The way off, in the end by the dining car: a leaf that slides back when the train stands.
  const way = solid([[B(0.05, 1.0, 0.92), DEEP, 0, 0.5, 0], [B(0.05, 0.2, 0.92), DEEP, 0, 1.98, 0], [B(0.05, 0.9, 0.16), DEEP, 0, 1.43, -0.38], [B(0.05, 0.9, 0.16), DEEP, 0, 1.43, 0.38], [B(0.06, 0.03, 0.62), BRASS, -0.01, 1.02, 0], [B(0.08, 0.2, 0.03), BRASS, -0.03, 1.15, 0.36]], false); way.position.set(W + 0.03, 0, DOOR); scene.add(way);

  // ---- The dining car: a table at every window, laid; the galley; a corner with a chair in it ----
  const tableWin = [[0.84, 1.95]]; shell('dining', { floor: 0x54301f, runner: 0x2c4a6b });
  wall(-1, ...CARS.dining, [...TABLES.map(z => [z, 1.55, tableWin])], { low: 0x7a4c2e, curtain: [0xcbb27a, 0xb89c62] }); wall(1, ...CARS.dining, [...TABLES.map(z => [z, 1.55, tableWin]), [8.75, 1.9, tableWin]], { low: 0x7a4c2e, curtain: [0xcbb27a, 0xb89c62] });
  for (const z of TABLES) for (const s of [-1, 1]) {
    L.push([B(0.82, 0.03, 0.74), LINEN, s * 0.96, 0.745, z], [B(0.84, 0.2, 0.012), 0xe6dcc6, s * 0.96, 0.65, z - 0.375], [B(0.84, 0.2, 0.012), 0xe6dcc6, s * 0.96, 0.65, z + 0.375], [B(0.012, 0.2, 0.75), 0xe6dcc6, s * 0.545, 0.65, z], [B(0.08, 0.7, 0.08), DARK, s * 0.96, 0.36, z]);
    L.push([C(0.045, 0.055, 0.02, 12), BRASS, s * 1.24, 0.77, z + 0.2], [C(0.01, 0.01, 0.2, 6), BRASS, s * 1.24, 0.87, z + 0.2], [C(0.028, 0.02, 0.1, 10), 0x6f93a8, s * 1.24, 0.81, z - 0.18], ...[[0, 0xe8b03a], [0.02, 0xf4ead0], [-0.025, 0xd8604a]].map(([o, c], i) => [new THREE.IcosahedronGeometry(0.022, 0), c, s * 1.24 + o, 0.9 + 0.025 * i, z - 0.18 + o]));
    for (const e of [-1, 1]) L.push([C(0.105, 0.09, 0.012, 16), 0xf8f3e6, s * 0.9, 0.768, z + e * 0.2], [C(0.07, 0.07, 0.004, 16), 0xdfe6ea, s * 0.9, 0.776, z + e * 0.2], [B(0.012, 0.005, 0.15), 0xc8ccd0, s * 0.72, 0.764, z + e * 0.2], [B(0.1, 0.05, 0.05), LINEN, s * 0.9, 0.8, z + e * 0.2, 0, 0.3]);
    for (const e of [-1, 1]) { const q = z + e * 0.66; L.push([B(0.5, 0.07, 0.4), RUST, s * 0.9, SEAT - 0.03, q], [B(0.5, 0.06, 0.04), WOOD, s * 0.9, 1.0, q + e * 0.2], [B(0.36, 0.34, 0.03), RUST, s * 0.9, 0.78, q + e * 0.195], ...[-1, 1].flatMap(o => [[B(0.04, 1.0, 0.04), WOOD, s * 0.9 + o * 0.22, 0.5, q + e * 0.2], [B(0.04, 0.44, 0.04), WOOD, s * 0.9 + o * 0.22, 0.22, q - e * 0.17]])); }
  }
  // The galley, on the left: a counter with things under glass, a stove, shelves, copper pans.
  L.push([B(0.42, 0.95, 2.9), 0x7a4c2e, -0.62, 0.475, 7.95], [B(0.5, 0.05, 3.0), 0xd8cdb4, -0.6, 0.97, 7.95], ...[0, 1, 2, 3, 4].map(i => [B(0.02, 0.6, 0.42), 0x8e5d3a, -0.405, 0.48, 6.85 + i * 0.55]), [B(0.06, 0.95, 0.9), 0x7a4c2e, -0.62, 0.475, 6.2, 0, PI / 2]);
  L.push([B(0.1, 0.03, 2.8), WOOD, -1.3, 1.6, 8], [B(0.1, 0.03, 2.8), WOOD, -1.3, 1.95, 8], ...Array.from({ length: 13 }, (_, i) => [C(0.045, 0.045, 0.14, 8), [0xc9853a, 0xb0402c, 0x5f7a4c, 0xe0c890][i % 4], -1.3, 1.69, 6.75 + i * 0.2]), ...Array.from({ length: 9 }, (_, i) => [C(0.055, 0.042, 0.08, 10), i % 2 ? 0xf4ecd8 : 0x6f93a8, -1.3, 2.01, 6.8 + i * 0.28]));
  L.push([B(0.42, 0.9, 0.7), 0x26282b, -1.16, 0.45, 9.0], [B(0.44, 0.04, 0.72), 0x3a3d42, -1.16, 0.92, 9.0], [C(0.13, 0.13, 0.18, 14), 0xb86a3a, -1.16, 1.03, 9.12], [C(0.08, 0.1, 0.15, 12), 0x3a6a9a, -1.14, 1.02, 8.8], [C(0.06, 0.06, 1.4, 8), 0x26282b, -1.28, 1.65, 9.25], ...[0, 1, 2].map(i => [C(0.09 - i * 0.015, 0.08 - i * 0.015, 0.05, 12).rotateZ(PI / 2), 0xc07a44, -1.32, 1.35, 7.0 + i * 0.32]));
  L.push([B(0.4, 0.02, 0.5), 0xf8f3e6, -0.6, 1.005, 8.7], ...[0, 1, 2, 3, 4].map(i => [C(0.05, 0.055, 0.045, 9), 0xc98a4a, -0.68 + (i % 2) * 0.15, 1.04, 8.52 + (i >> 1) * 0.15]), [B(0.06, 0.42, 1.1), 0x7a4c2e, 0.72, 0.21, 10.55, 0, PI / 2]);
  shades('dining', [...TABLES.flatMap(z => [-1, 1].map(s => [C(0.045, 0.085, 0.1, 12), s * 1.24, 0.99, z + 0.2])), ...[6.6, 8, 9.6].map(z => [new THREE.SphereGeometry(0.09, 12, 8), -0.2, 2.34, z]), [C(0.045, 0.085, 0.1, 12), -0.62, 1.2, 6.65]]);
  L.push([C(0.045, 0.055, 0.02, 12), BRASS, -0.62, 1.0, 6.65], [C(0.01, 0.01, 0.2, 6), BRASS, -0.62, 1.08, 6.65]); cars.dining = car();

  // ---- The platform at the back: a roof, an iron rail, a red lamp each side ----
  L.push([B(2.7, 0.08, 2.1), 0x5a4434, 0, -0.04, 12.0], [B(2.9, 0.08, 2.2), 0x2c3a4c, 0, 2.62, 12.0], [B(2.7, 0.05, 2.0), 0xcdbb94, 0, 2.56, 12.0], ...[-1, 1].map(s => [B(0.09, 2.62, 0.09), 0x1f2a38, s * 1.27, 1.28, 12.88]));
  for (const y of [1.06, 0.16]) L.push([B(2.6, 0.06, 0.07), y > 1 ? BRASS : 0x1f2a38, 0, y, 12.92], ...[-1, 1].map(s => [B(0.07, 0.06, 1.7), y > 1 ? BRASS : 0x1f2a38, s * 1.28, y, 12.08])); for (let i = 0; i < 15; i++) L.push([B(0.028, 0.9, 0.028), 0x1f2a38, -1.19 + i * 0.17, 0.6, 12.92]); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) L.push([B(0.028, 0.9, 0.028), 0x1f2a38, s * 1.28, 0.6, 11.32 + i * 0.18]);
  for (const s of [-1, 1]) L.push([B(0.16, 0.24, 0.12), 0x23262a, s * 1.2, 1.55, 12.92], [B(1.0, 2.6, 0.06), 0x2c3a4c, s * 0.93, 1.3, 11.03]);
  { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xff3a24 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(C(0.055, 0.055, 0.04, 12).rotateX(PI / 2), m); o.position.set(s * 1.2, 1.55, 12.99); g.add(o); const i = new THREE.Mesh(C(0.02, 0.02, 0.02, 8).rotateX(PI / 2), m); i.position.set(s * 1.2, 1.55, 12.85); g.add(i); } scene.add(g); }
  shades('back', [[new THREE.SphereGeometry(0.075, 10, 8), 0, 2.44, 11.7]]); cars.back = car();

  // ---- The sleeping car: a bunk over a bunk along each side, curtained from the aisle, a window to every pillow ----
  shell('sleeper', { floor: 0x3e2d28, runner: 0x33476b, ceiling: 0xd8c9a8 }); const bunk = [[0.68, 1.22], [1.66, 2.0]];
  for (const s of [-1, 1]) wall(s, ...CARS.sleeper, BERTHS.map(z => [z, 1.5, bunk]), { high: 0xcfb98c, panel: false });
  const drape = (s, z, a, b, y0, y1, c = NAVY) => { const n = Math.max(2, Math.round((b - a) / 0.085)); for (let i = 0; i < n; i++) L.push([C(0.045, 0.05, y1 - y0, 6), i % 2 ? c : new THREE.Color(c).multiplyScalar(0.8).getHex(), s * (0.5 + 0.018 * (i % 2)), (y0 + y1) / 2, z + a + (i + 0.5) * (b - a) / n]); };
  for (const z of BERTHS) for (const s of [-1, 1]) {
    const mine = z === YOURS.z && s === YOURS.side, his = z === MILOS.z && s === MILOS.side;
    L.push([B(0.86, 0.3, 2.0), WOOD, s * 0.95, 0.15, z], [B(0.84, 0.17, 1.96), LINEN, s * 0.95, 0.4, z], [B(0.86, 0.07, 2.0), WOOD, s * 0.95, 1.38, z], [B(0.82, 0.13, 1.96), LINEN, s * 0.95, 1.47, z], [B(0.88, TOP, 0.06), WOOD, s * 0.94, TOP / 2, z + 1.075], [B(0.02, 0.05, 2.1), BRASS, s * 0.5, 2.22, z], [B(0.04, 0.12, 2.0), WOOD, s * 0.53, 1.45, z]);
    L.push([B(0.5, 0.1, 0.34), 0xfaf6ea, s * 1.0, 0.53, z + 0.76, 0.12], [B(0.84, 0.06, 1.2), mine ? 0x9a4a35 : 0x4b6a8a, s * 0.95, 0.5, z - 0.38], [B(0.85, 0.064, 0.16), 0xe8d9b0, s * 0.95, 0.502, z + 0.12], [B(0.5, 0.1, 0.3), 0xfaf6ea, s * 1.0, 1.58, z + 0.78]);
    if (mine) { drape(s, z, -1.0, -0.72, 0.12, 1.36); drape(s, z, 0.86, 1.02, 0.12, 1.36); drape(s, z, -1.02, 1.02, 1.5, 2.2); } else if (his) { drape(s, z, -1.02, 1.02, 0.12, 1.34); drape(s, z, -1.02, -0.62, 1.5, 2.2); drape(s, z, 0.72, 1.02, 1.5, 2.2); L.push([B(0.8, 0.09, 0.8), 0xb5803a, s * 0.95, 1.56, z - 0.5]); } else { drape(s, z, -1.02, 1.02, 0.12, 1.34); drape(s, z, -1.02, 1.02, 1.5, 2.2); }
    const i = BERTHS.indexOf(z); if (!mine && (i + (s > 0)) % 3 === 0) for (const e of [0, 0.13]) L.push([B(0.09, 0.08, 0.25), 0x4a3224, s * 0.37, 0.05, z + 0.3 + e, 0, 0.15], [C(0.05, 0.055, 0.16, 8), 0x5a3d2a, s * 0.37, 0.14, z + 0.37 + e]);   // boots left out
  }
  { const { z, side: s } = MILOS; for (let i = 0; i < 6; i++) L.push([B(0.03, 0.035, 0.36), WOOD, s * 0.45, 0.28 + i * 0.22, z + 0.52]); for (const e of [-0.18, 0.18]) L.push([B(0.035, 1.45, 0.035), WOOD, s * 0.45, 0.73, z + 0.52 + e]); }   // his ladder
  shades('sleeper', [...LAMPS_AT.sleeper.map(z => [new THREE.SphereGeometry(0.07, 10, 8), 0, 2.42, z]), [C(0.035, 0.06, 0.08, 10), 1.27, 1.29, YOURS.z + 0.85], [C(0.035, 0.06, 0.08, 10), -1.27, 2.12, MILOS.z + 0.85]]); cars.sleeper = car();

  // ---- The van: bikes hung by the front wheel, the mail, flowers for the morning, one big door left open with a bar across it ----
  shell('van', { floor: 0x5a4735, ceiling: 0x8a7a5c, ends: [0, 1] }); L.push([B(W * 2 + 0.16, TOP + 0.3, 0.08), 0x6a5138, 0, 1.3, -45.96]); wall(-1, ...CARS.van, [], { low: 0x6a5138, high: 0x7a6044 }); wall(1, ...CARS.van, [[-41, 2.3, [[0, 2.12, true]]]], { low: 0x6a5138, high: 0x7a6044 });
  for (let i = 0; i < 26; i++) L.push([B(0.03, TOP, 0.05), 0x594329, -(W - 0.01), TOP / 2, -45.8 + i * 0.42]); L.push([C(0.03, 0.03, 2.4, 8).rotateX(PI / 2), 0xc8a040, W - 0.02, 1.02, -41], [B(0.1, 2.2, 0.1), DARK, W, 1.1, -42.2], [B(0.1, 2.2, 0.1), DARK, W, 1.1, -39.8], [C(0.03, 0.03, 7, 8).rotateX(PI / 2), 0x3a3f44, -1.1, 2.3, -40.5]);
  for (const [x, y, z, w, h, l, c] of [[-1.05, 0.28, -45.2, 0.55, 0.55, 0.8, 0x9a7448], [-0.98, 0.76, -45.25, 0.45, 0.4, 0.6, 0x8a6640], [1.05, 0.22, -45.3, 0.6, 0.44, 0.9, 0xa07b50], [1.08, 0.2, -38.7, 0.5, 0.4, 0.7, 0x8a6640], [1.1, 0.55, -38.75, 0.42, 0.3, 0.5, 0x2f5d7a]]) L.push([B(w, h, l), c, x, y, z], [B(w + 0.02, 0.05, l + 0.02), DARK, x, y - h * 0.3, z], [B(w + 0.02, 0.05, l + 0.02), DARK, x, y + h * 0.3, z]);
  for (const [x, z, r] of [[1.0, -44.1, 0.28], [0.95, -43.55, 0.24], [1.08, -37.8, 0.26]]) L.push([new THREE.IcosahedronGeometry(r, 1).scale(1, 1.15, 1), 0xb9a878, x, r * 1.0, z], [C(0.06, 0.11, 0.12, 8), 0xa8966a, x, r * 2.15, z]);
  for (const [x, z, n] of [[1.12, -37.0, 0], [0.84, -36.75, 1], [1.14, -36.45, 2], [0.86, -36.15, 3]]) { L.push([C(0.14, 0.11, 0.3, 12), 0x9fa8ac, x, 0.15, z]); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.035 * Math.sqrt(i) * 1.1, y = 0.55 + 0.05 * Math.cos(i * 3) - r * 0.7; L.push([C(0.005, 0.005, 0.3, 4), 0x4f7a3a, x + Math.cos(a) * r * 0.7, y - 0.13, z + Math.sin(a) * r * 0.7], [new THREE.IcosahedronGeometry(0.042, 0), [[0xf0b83a, 0xf6d870], [0xe86a5a, 0xf6b0a0], [0xf4f0e6, 0xe8d8f0], [0x7a6ac8, 0xb0a4e8]][n][i % 2], x + Math.cos(a) * r, y + 0.04, z + Math.sin(a) * r]); } }
  shades('van', LAMPS_AT.van.map(z => [new THREE.SphereGeometry(0.08, 10, 8), 0, 2.38, z])); cars.van = car();

  // The glass: what it gives back of the inside, a warm haze and the lamps in it, gone when the lamps are down.
  const pane = (() => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 128; c.height = 96; const a = g.createLinearGradient(0, 0, 0, 96); a.addColorStop(0, '#3a2814'); a.addColorStop(0.5, '#1c130a'); a.addColorStop(1, '#0a0704'); g.fillStyle = a; g.fillRect(0, 0, 128, 96); for (const [x, y, r] of [[34, 15, 15], [98, 13, 12]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#e0a860'); q.addColorStop(0.3, '#6a4a24'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const panes = {}; for (const [s, z, w, y0, y1] of glass) { const name = carAt(z); panes[name] ??= { p: [], u: [] }; const x = s * (W + 0.03), q = [[z - w / 2, y0, 0, 0], [z + w / 2, y0, 1, 0], [z + w / 2, y1, 1, 1], [z - w / 2, y1, 0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { panes[name].p.push(x, q[i][1], q[i][0]); panes[name].u.push(q[i][2], q[i][3]); } }
  for (const n in panes) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(panes[n].p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(panes[n].u, 2)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: pane, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); scene.add(m); panes[n] = m; }

  // ---- Light: a soft one all round, and the four lamps nearest you ----
  const air = new THREE.HemisphereLight(0xfff0e0, 0x94806e, 1), dawn = new THREE.DirectionalLight(0xffc48a, 0), near = Array.from({ length: 5 }, () => new THREE.PointLight(0xffd6ac, 0, 5.2, 1.5)); scene.add(air, dawn, dawn.target, ...near);
  const all = Object.entries(LAMPS_AT).flatMap(([name, zs]) => zs.map(z => ({ name, z, x: 0, y: 2.05 })));
  all.push({ name: 'sleeper', x: 0.95, y: 1.18, z: YOURS.z + 0.7, own: true });
  const level = { van: 1, sleeper: 1, seats: 1, dining: 1, back: 1 }, want = { van: 0.8, sleeper: 0.62, seats: 1, dining: 1, back: 0.3 }, full = { ...want };
  return {
    cars, doors, way, spill, level, want, full,
    down: name => want[name] < full[name] * 0.6, dim(name) { want[name] = want[name] < full[name] * 0.6 ? full[name] : full[name] * 0.07; },
    // eye: yours. day: how light it has got, 0 to 1, and which way the sun is. open: the way off, 0 to 1. Says when a door has begun to slide.
    frame(dt, eye, { day = 0, sun = null, open = 0, flicker = 1 }) {
      const here = carAt(eye.z); let slid = false;
      for (const k in level) { level[k] += (want[k] - level[k]) * (1 - Math.exp(-dt * 3.2)); lampMats[k].color.copy(lampMats[k].userData.base).multiplyScalar(0.12 + 1.1 * level[k] * (1 - day * 0.45)); if (panes[k]) panes[k].material.opacity = 0.62 * level[k] * (1 - day); }
      const l = level[here]; air.intensity = (0.22 + 1.9 * l) * (1 - 0.35 * day) + 1.5 * day; air.color.setHex(0xfff0e0).lerp(sky, clamp(1 - l) * 0.75 * (1 - day)).lerp(noon, day * 0.6); air.groundColor.setHex(0x94806e).lerp(deep, clamp(1 - l) * 0.7 * (1 - day)); dawn.intensity = day * 1.5; if (sun) dawn.position.copy(sun).multiplyScalar(20);
      const by = all.map(q => [Math.abs(q.z - eye.z) + (q.own ? 0.8 : 0), q]).sort((a, b) => a[0] - b[0]); near.forEach((p, i) => { const [d, q] = by[i]; p.position.set(q.x, q.y, q.z); p.intensity = (q.own ? 1.4 : 3.2) * level[q.name] * clamp((7.5 - d) / 3) * flicker * (1 - day * 0.6); });
      for (const d of doors) { const w = Math.abs(eye.z - d.z) < 1.25 && Math.abs(eye.x) < 0.8 ? 1 : 0; if (w && d.k === 0) slid = true; d.k += clamp(w - d.k, -dt * 2.2, dt * 2.8); d.g.position.x = -0.8 * d.k * d.k * (3 - 2 * d.k); d.g.visible = d.k < 0.999 || true; }
      way.position.z = DOOR - 0.86 * open * open * (3 - 2 * open); way.position.x = W + 0.03 + 0.07 * Math.min(1, open * 8);
      return slid;
    },
  };
}
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sky = new THREE.Color(0x7f98d8), deep = new THREE.Color(0x1c2440), noon = new THREE.Color(0xfff2e0);
