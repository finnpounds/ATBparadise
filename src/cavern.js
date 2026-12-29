// A mountain with a cave in it, as rules only (caving.js draws it, cave.html opens it, tools/cavecheck.mjs rides it). A trial for The Big Ring's
// second draft (docs/four-winds.md): can this game have rock over the bike as well as under it? Everywhere else the land is one height a spot.
//   dens(x, y, z)  how deep in the rock a point is, in metres (below 0: in the open air). The hill, less whatever is carved out of it.
// It is worked out once on a grid (SHELL); the rock drawn, the walls ridden into, the daylight and the camera all read that one grid, so none of
// them can disagree. The trail is one line from the top of the hill to the sea, over and through itself, so "the ground at x, z" is asked with a
// height too: world.y, where the bike is. Every number here is a guess.
import { SURFACES } from './surfaces.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967295 * 2 - 1; };
export function noise(x, y, z) {                                            // -1 to 1, smooth
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - i), v = f(y - j), w = f(z - k), n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), u), lerp(n(0, 1, 0), n(1, 1, 0), u), v), lerp(lerp(n(0, 0, 1), n(1, 0, 1), u), lerp(n(0, 1, 1), n(1, 1, 1), u), v), w);
}

// ---- The hill, before anything is cut out of it: sheer to the sea on its south side ----
export const SEA = 0, BED = -5;
export function hill(x, z) {
  const r = Math.hypot(x * 0.96, z * 1.02), h = 68 * Math.exp(-((r / 105) ** 2.2)) + 3.2 * noise(x / 38, 0, z / 38) * smooth(18, 60, r) + 1.1 * noise(x / 13, 5, z / 13) * smooth(14, 40, r);
  const cliff = smooth(83, 78, z + 3.5 * noise(x / 26, 9, 2)), shore = smooth(172, 130, r);
  return lerp(BED, h, cliff * shore);
}

// ---- The trail: [x, floor, z, width, kind]. sky: out on the hill. rock: a tunnel. hall: a shelf in the great chamber. ledge: out on the cliff. ----
const LINE = [
  [24, 64, -14, 5, 'sky'], [32, 61, -34, 4, 'sky'], [6, 54.5, -60, 3.6, 'sky'], [-42, 46.5, -60, 3.6, 'sky'], [-84, 36, -38, 3.6, 'sky'], [-101, 28.5, -8, 3.8, 'sky'],
  [-91, 25.2, 12, 5, 'rock'], [-73, 23.6, 26, 5.4, 'rock'], [-66, 22.4, 50, 5.6, 'rock'], [-48, 21.2, 68, 6, 'rock'], [-22, 20.2, 73.5, 6, 'rock'],
  [0, 19.4, 82, 4.4, 'ledge'], [20, 18.8, 80, 4.4, 'ledge'], [37, 18, 68, 5.4, 'rock'], [50, 16.8, 49, 5.4, 'rock'], [48, 15.6, 26, 5.6, 'rock'],
  [40.5, 14.4, 6, 5.2, 'hall'], [35.5, 12, -14, 4.6, 'hall'], [19, 9, -28.5, 4.6, 'hall'], [-5, 6.2, -33, 4.6, 'hall'], [-27, 3.6, -23, 5, 'hall'], [-36, 2, -4, 7, 'hall'], [-28, 1.4, 15, 9, 'hall'],
  [-15, 1.3, 36, 5, 'hall'], [-9, 1.4, 58, 5, 'hall'], [-10, 1.5, 78, 6, 'ledge'], [-24, 1.5, 93, 9, 'ledge'], [-44, 1.7, 97, 9, 'ledge'],
];
export const TRAIL = [];
{ // Catmull-Rom through them, a point every metre
  const P = i => LINE[clamp(i, 0, LINE.length - 1)], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  let last = null, s = 0;
  for (let i = 0; i < LINE.length - 1; i++) for (let k = 0; k < 400; k++) {
    const t = k / 400, q = n => cr(P(i - 1)[n], P(i)[n], P(i + 1)[n], P(i + 2)[n], t), x = q(0), z = q(2), d = last ? Math.hypot(x - last.x, z - last.z) : 1;
    if (d < 1) continue;
    s += last ? d : 0; TRAIL.push(last = { x, y: q(1), z, w: lerp(P(i)[3], P(i + 1)[3], t), kind: P(t < 0.5 ? i : i + 1)[4], s });
  }
  for (const [i, p] of TRAIL.entries()) { const a = TRAIL[Math.max(0, i - 1)], b = TRAIL[Math.min(TRAIL.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / d; p.tz = (b.z - a.z) / d; }
}
const BIN = 8, bins = new Map(), bin = (x, z) => Math.floor(x / BIN) * 4096 + Math.floor(z / BIN);
for (const p of TRAIL) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = bin(p.x + i * BIN, p.z + j * BIN); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(p); }
// The nearest bit of trail to a point, height and all, and how far off to its side. Shared answer: read it before asking again.
const near = { p: null, d: 99, y: 0 };
export function trailAt(x, y, z) {
  let best = 1e9, p = null;
  for (const q of bins.get(bin(x, z)) ?? []) { const dx = x - q.x, dz = z - q.z, dy = (y - q.y) * 0.8, e = dx * dx + dz * dz + dy * dy; if (e < best) { best = e; p = q; } }
  near.p = p;
  if (p) { const dx = x - p.x, dz = z - p.z, along = dx * p.tx + dz * p.tz, i = TRAIL.indexOf(p), n = TRAIL[clamp(i + (along > 0 ? 1 : -1), 0, TRAIL.length - 1)]; near.d = Math.hypot(dx - p.tx * clamp(along, -1, 1), dz - p.tz * clamp(along, -1, 1)); near.y = lerp(p.y, n.y, clamp(Math.abs(along), 0, 1)); }
  return near;
}
for (const [i, p] of TRAIL.entries()) p.i = i;
TRAIL.indexOf = p => p.i;                                                  // (asked two million times)
// How the trail's own floor lies, d to the side of its middle: a shallow gutter, with rolls and lumps along it.
const lumps = (x, z, s) => 0.16 * Math.sin(s / 4.6) * smooth(0.2, 1, Math.sin(s / 37)) + 0.05 * noise(x / 1.7, 3, z / 1.7) + 0.03 * noise(x / 0.7, 8, z / 0.7);
const trod = (n, x, z) => n.y + 0.5 * smooth(0.25, 0.62, n.d / n.p.w) + lumps(x, z, n.p.s);

// ---- What is carved out ----
export const HALL = { x: 0, y: 4, z: 0, rx: 48, ry: 50, rz: 40 };          // the great chamber: about 315 ft long, 265 wide, 175 high, with a lake at sea level
export const EYE = { x: 5, z: -5, r: 14 };                               // the hole in its roof
export const ARCH = { x: 2, r: 13, z0: 26, z1: 110 };                      // the way out to sea, at water level, under the trail on the cliff
const PORTS = [[-60, 26, 64, -66, 27, 100, 3.6], [-37, 24.6, 72, -40, 25, 104, 4.2], [-22, 23.8, 74, -20, 24, 104, 3.7],       // windows in the long gallery: from, to, radius
  [58, 21.5, 38, 78, 33, 60, 4.2], [-72, 27, 32, -84, 60, 40, 3.4], [48, 20, 20, 62, 62, 14, 3.6]];                            // a side window by the hall, and two chimneys to the top
const tube = (x, y, z, [ax, ay, az, bx, by, bz, r]) => { const ux = bx - ax, uy = by - ay, uz = bz - az, t = clamp(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return r - Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t); };

export function dens(x, y, z) {
  const n = trailAt(x, y, z), p = n.p, h = hill(x, z), rough = 1.5 * noise(x / 8, y / 6, z / 8) + 0.6 * noise(x / 3.4, y / 2.6, z / 3.4);
  let rock = (h - y) * 0.75;
  const up = p ? y - trod(n, x, z) : 9, half = p ? p.w / 2 : 0;
  if (p && p.kind === 'sky') {                                             // a bench cut in the hillside, banked up on its low side
    const e = n.d - half - 0.4, f = lerp(-up, rock, smooth(0, 5.5, e)); rock = Math.abs(up) < 14 ? f : rock;
  }
  let air = -99;
  const e = Math.hypot(x / HALL.rx, (y - HALL.y) / HALL.ry, z / HALL.rz);
  air = Math.max(air, (1 - e) * 41 + rough * 1.7);
  if (y > 30) air = Math.max(air, EYE.r + rough - Math.hypot(x - EYE.x, z - EYE.z));
  if (z > ARCH.z0 - 14) air = Math.max(air, Math.min(ARCH.r + rough - Math.hypot(x - ARCH.x - 3 * Math.sin(z / 17), Math.max(0, y) * 1.05), z - ARCH.z0 + 12));
  if (p && p.kind !== 'sky') {
    const H = p.kind === 'rock' ? 5.4 + 1.2 * noise(p.s / 21, 1, 0) : 6, R = half + 1.1;
    air = Math.max(air, Math.min(up + 0.01, R + rough * 0.7 - Math.hypot(n.d, Math.max(0, up - H * 0.45) * R / (H * 0.55))));
  }
  for (const w of PORTS) { let a = tube(x, y, z, w) + rough * 0.5; if (p && p.kind === 'rock' && n.d < half + 3) a = Math.min(a, up - 0.75); air = Math.max(air, a); }
  // Under the water, and the shelves the trail runs along: rock again, whatever was carved.
  rock = Math.min(rock, -air);
  rock = Math.max(rock, (BED + 1.6 * noise(x / 11, 2, z / 11) - y) * 0.9);
  if (p && (p.kind === 'hall' || p.kind === 'ledge') && up < 3) rock = Math.max(rock, Math.min(-up, half + 0.7 + rough * 0.45 - n.d + Math.max(0, -up) * 0.16, 1e3));
  return rock;
}

// ---- The grid ----
export const CELL = 2, X0 = -186, Y0 = -8, Z0 = -186, NX = 187, NY = 44, NZ = 155;
let G = null;
export const at = (i, j, k) => G[(k * NY + j) * NX + i];
export function carve() {
  if (G) return G;
  G = new Float32Array(NX * NY * NZ);
  for (let k = 0, n = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++, n++) {
    const x = X0 + i * CELL, y = Y0 + j * CELL, z = Z0 + k * CELL;
    G[n] = clamp(y > 74 ? -4 : dens(x, y, z), -9, 9);
  }
  return G;
}
// Between the grid's points. Off its edge there is only sky, and rock below.
export function rock(x, y, z) {
  const u = (x - X0) / CELL, v = (y - Y0) / CELL, w = (z - Z0) / CELL, i = Math.floor(u), j = Math.floor(v), k = Math.floor(w);
  if (i < 0 || k < 0 || j < 0 || i >= NX - 1 || j >= NY - 1 || k >= NZ - 1) return y < BED ? 5 : -5;
  const a = u - i, b = v - j, c = w - k, n = (k * NY + j) * NX + i, m = n + NX, o = n + NX * NY, p = o + NX;
  return lerp(lerp(lerp(G[n], G[n + 1], a), lerp(G[m], G[m + 1], a), b), lerp(lerp(G[o], G[o + 1], a), lerp(G[p], G[p + 1], a), b), c);
}
// The first floor under a point, going down through the air (or up out of the rock, if it is in it).
export function under(x, y, z) {
  let r = rock(x, y, z);
  if (r > 0) { for (let q = y; q < y + 6; q += 0.5) { const s = rock(x, q + 0.5, z); if (s <= 0) return q + 0.5 * r / (r - s); r = s; } return y; }
  for (let q = y; q > BED - 2.5; q -= 0.5) { const s = rock(x, q - 0.5, z); if (s > 0) return q - 0.5 * r / (r - s); r = s; }
  return BED;
}
// How far along from a to b there is air with room to spare (0 to 1): the camera is kept to it.
export function clearTo(a, b, room = 0.6) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz), n = Math.ceil(d / 0.25);
  for (let k = 1; k <= n; k++) if (rock(a.x + dx * k / n, a.y + dy * k / n, a.z + dz * k / n) > -Math.min(room, 0.15 + 0.12 * k)) return (k - 1) / n;
  return 1;
}

export const onTrail = (x, y, z, more = 0) => { const n = trailAt(x, y, z); return n.p && n.d < n.p.w / 2 + more && Math.abs(y - n.y) < 3.2 ? n : null; };
export const TREES = [];
export function plant() {
  if (TREES.length) return TREES;
  for (let i = 0; i < 1500 && TREES.length < 230; i++) {
    const x = hash(i, 1, 7) * 165, z = hash(i, 2, 7) * 165, y = under(x, 78, z), s = hill(x, z);
    if (y < 3 || Math.abs(y - s) > 1.2 || Math.abs(hill(x + 2, z) - s) + Math.abs(hill(x, z + 2) - s) > 3.2 || onTrail(x, y, z, 3.4) || Math.hypot(x - EYE.x, z - EYE.z) < 24 || noise(x / 30, 4, z / 30) < -0.25 || TREES.some(t => Math.hypot(t.x - x, t.z - z) < 4.5)) continue;
    TREES.push({ x, y, z, s: 1 + 0.35 * hash(i, 3, 7), k: i % 3 });
  }
  return TREES;
}

// Where a shelf has a drop beside it there is a rail: rails() says so on each point of the trail (left -1, right 1), and gives the posts.
export const RAILS = [];
export function rails() {
  if (RAILS.length) return RAILS;
  const side = (p, e, k) => [p.x - p.tz * e * k, p.z + p.tx * e * k];
  for (const k of [-1, 1]) for (const p of TRAIL) {
    if (p.kind !== 'ledge' && p.kind !== 'hall' || p.y < 4) continue;
    const e = p.w / 2 + 0.25, [x, z] = side(p, e, k), [fx, fz] = side(p, e + 2.4, k); if (rock(fx, p.y - 1.6, fz) > -0.3) continue;
    const y = under(x, p.y + 1.5, z); if (Math.abs(y - p.y) > 1.2) continue;
    (p.rail ??= {})[k] = true; RAILS.push({ x, y, z, k, i: p.i });
  }
  return RAILS;
}

// ---- As the bike's own physics asks for it (physics.js). Set y to the bike's height before each step. ----
export const world = {
  HALF: 400, ROLLABLE: 0.28, SURFACES, y: 70,
  height(x, z) { const y = world.y, n = onTrail(x, y, z); return n ? trod(n, x, z) : under(x, y + 1.3, z); },
  surfaceAt(x, z) { const n = onTrail(x, world.y, z); return n ? n.p.kind === 'sky' ? 'dirt' : n.p.kind === 'hall' && n.y < 2.2 ? 'gravel' : 'rock' : world.y > 3 && Math.abs(hill(x, z) - world.y) < 2.5 ? 'grass' : 'rock'; },
  blocked(x, z, up = 0, y = world.y) {
    for (const t of TREES) { const dx = x - t.x, dz = z - t.z, d = Math.hypot(dx, dz), R = 0.22 * t.s + 0.35; if (d < R && Math.abs(y - t.y) < 4) return d > 1e-3 ? [dx / d, dz / d, R - d] : [1, 0, R]; }
    const n = onTrail(x, y, z, 0.9);
    if (n?.p.rail && y - n.y < 1.1) { const p = n.p, k = (x - p.x) * -p.tz + (z - p.z) * p.tx > 0 ? 1 : -1, deep = n.d - (p.w / 2 - 0.1); if (p.rail[k] && deep > 0) return [p.tz * k, -p.tx * k, Math.min(deep, 0.6)]; }
    const h = y + 1.1, r = rock(x, h, z); if (r < -2.5) return null;
    const e = 0.6, gx = (rock(x + e, h, z) - rock(x - e, h, z)) / (2 * e), gz = (rock(x, h, z + e) - rock(x, h, z - e)) / (2 * e), g = Math.hypot(gx, gz);
    if (g < 0.35) return null;                                             // a slope or a floor, not a wall
    const deep = 0.45 + r / g; return deep > 0 ? [-gx / g, -gz / g, Math.min(deep, 0.6)] : null;
  },
};

// The lift out of the lake: from the beach in the hall, up through the hole in the roof, to the top of the hill.
export const LIFT = { from: [-27, 4.4, 8], to: [23, 72, -21] };
