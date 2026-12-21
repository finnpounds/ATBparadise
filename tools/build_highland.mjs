// Builds src/highland.js: Highland Isle, a made-up 2 km island off the west of Scotland.
// Run from the game folder:  node tools/build_highland.mjs  (about 30 s)
// Same kind of data as tools/build_driftless.mjs writes, and the same machinery (copied from it: noise, shapes, the path
// router, the stone bridges), with the sea all round as Starling Island has it. Everything comes from fixed seeds, so a rerun
// gives the same world.
//
// The idea (Finn, 2026-12-21, from the pitched islands: "Scotland-style heather moors, a bothy to sleep in, singletrack over
// passes, a distillery village, and sheep on the road"):
//   Loch Brae: a sea loch reaching in from the west. Kilbrae, the village at its head, whitewashed along Shore Street, with
//     the distillery's stillhouse, kiln and bonded warehouses by the river mouth.
//   Glen Brae: the River Brae down from Loch Tarsuinn to the loch's head, pinewoods on its south side, the Glen Road up it.
//   The Sgurr: a rocky ridge down the east side, Sgùrr Mòr at its south end over a corrie with a lochan and a bothy in it,
//     Beinn Ruadh in the middle; singletrack over its two passes (Bealach Dubh and the Lairig) to Camus on the east shore,
//     and a rock trail along the crest between them.
//   The north: open heather moor with lochans and bog, crofts at Achadh, the Shepherd's Bothy, cliffs and a lighthouse.
//   The south-west: machair (flat sandy grass behind white beaches), Ardmore, standing stones and a broch on the headland.
//   Single-track roads with passing places, sheep on them (herds.js), stone bridges over every burn.
import { writeFileSync } from 'fs';

const SIZE = 2000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 0;

// ---------- noise ----------
const lattice = (i, j, seed) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smax = (a, b, k) => (a + b + Math.sqrt((a - b) ** 2 + k * k)) / 2;   // the larger, with the join rounded
function noise(x, z, scale, seed = 0) {          // smooth, 0..1
  const fx = x / scale, fz = z / scale, i = Math.floor(fx), j = Math.floor(fz), ax = sstep(fx - i), az = sstep(fz - j);
  return (lattice(i, j, seed) * (1 - ax) + lattice(i + 1, j, seed) * ax) * (1 - az) + (lattice(i, j + 1, seed) * (1 - ax) + lattice(i + 1, j + 1, seed) * ax) * az;
}
const fbm = (x, z, scale, seed, oct = 4) => { let s = 0, a = 1, n = 0; for (let o = 0; o < oct; o++) { s += a * noise(x, z, scale, seed + o * 17); n += a; a *= 0.5; scale *= 0.5; } return s / n; };
let seed = 1707;
const rand = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- shapes ----------
// Distance from (x, z) to a polyline [[x, z], ...]: { d, s (metres along), t (0..1 along), side }.
function polyDist(x, z, line) {
  let best = { d: Infinity, s: 0 }, s0 = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    const u = clamp(((x - ax) * dx + (z - az) * dz) / (L * L)), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, s: s0 + u * L, i, u, side: Math.sign((x - ax) * dz - (z - az) * dx) };
    s0 += L;
  }
  best.length = s0;
  return best;
}
const lengthOf = line => line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
// A wobbly closed outline round (cx, cz): radii rx, rz, wobbling by `amp` of the radius.
function blob(cx, cz, rx, rz, amp, sd, n = 96) {
  const p = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, r = 1 + amp * (2 * fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + 10, 1.6, sd, 3) - 1);
    p.push([cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]);
  }
  return p;
}
function insidePoly(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// Distance from a point to a closed outline's edge.
const edgeDist = (x, z, poly) => polyDist(x, z, [...poly, poly[0]]).d;
// A band either side of a polyline, as a closed outline.
function ribbon(line, half, wobble = 0) {
  const L = [], R = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const l = half * (wobble ? 0.5 + fbm(i * 7, 0, 60, wobble) : 1), r = half * (wobble ? 0.5 + fbm(i * 7, 50, 60, wobble) : 1);
    L.push([line[i][0] - dz / len * l, line[i][1] + dx / len * l]);
    R.push([line[i][0] + dz / len * r, line[i][1] - dx / len * r]);
  }
  return [...L, ...R.reverse()];
}
// Points every `step` metres along a polyline.
function resample(line, step) {
  const out = [line[0]];
  let carry = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], L = Math.hypot(bx - ax, bz - az);
    let s = step - carry;
    while (s <= L) { out.push([ax + (bx - ax) * s / L, az + (bz - az) * s / L]); s += step; }
    carry = L - (s - step);
  }
  const last = line[line.length - 1];
  if (Math.hypot(out[out.length - 1][0] - last[0], out[out.length - 1][1] - last[1]) > step * 0.3) out.push(last);
  return out;
}
// Takes out a point where the line doubles back on itself (a route's last cell short of a via point, then on past it):
// a spike a bike can't ride and a berm can't follow. Again until none is left.
function despike(line, max = 2.5) {
  for (let again = true; again;) {
    again = false;
    for (let i = 1; i < line.length - 1; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], [cx, cz] = line[i + 1];
      const turn = Math.abs(Math.atan2((bx - ax) * (cz - bz) - (bz - az) * (cx - bx), (bx - ax) * (cx - bx) + (bz - az) * (cz - bz)));
      if (turn > max) { line.splice(i, 1); again = true; i--; }
    }
  }
  return line;
}
// Eases any kink tighter than a bike turns (over 0.8 rad between 3 m steps: a radius under about 4 m) toward its neighbours.
function unkink(line) {
  for (let round = 0; round < 4; round++) {
    let kinks = 0;
    for (let pass = 0; pass < 40; pass++) {
      kinks = 0;
      for (let i = 1; i < line.length - 1; i++) {
        const [ax, az] = line[i - 1], [bx, bz] = line[i], [cx, cz] = line[i + 1];
        const turn = Math.abs(Math.atan2((bx - ax) * (cz - bz) - (bz - az) * (cx - bx), (bx - ax) * (cx - bx) + (bz - az) * (cz - bz)));
        if (turn > 0.7) { line[i] = [(ax + 2 * bx + cx) / 4, (az + 2 * bz + cz) / 4]; kinks++; }
      }
      if (!kinks) break;
    }
    line = resample(line, 3);
  }
  return line;
}
function chaikin(line, rounds) {
  for (let r = 0; r < rounds; r++) {
    const out = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1];
      out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    out.push(line[line.length - 1]);
    line = out;
  }
  return line;
}

// Rivers meander: the plan line, with a slow sway either side added.
const meander = (line, amp, sd) => {
  const pts = resample(line, 6);
  let s = 0;
  return pts.map((p, i) => {
    if (i) s += 6;
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const off = amp * (2 * fbm(s, 0, 90, sd, 2) - 1) * sstep(Math.min(s, (pts.length - 1 - i) * 6) / 40);
    return [p[0] - dz / len * off, p[1] + dx / len * off];
  });
};
const POOL = 110;
function pools(line, bed, total, from = 0) {
  const out = [], pts = resample(line, 4);
  let s = 0, start = 0, s0 = 0;
  // A pool ends after POOL metres, or sooner where the burn falls more than a metre: a hill burn comes down in steps of
  // little pools, so none lies buried under the ground at its top end.
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if ((s > from && (s - Math.max(s0, from) >= POOL || bed(Math.max(s0, from)) - bed(s) > 1)) || i === pts.length - 1) {
      if (s > from) out.push({ seg: pts.slice(start, i + 1), level: bed(s) + 0.7, s0: Math.max(from, s0), s1: s });
      start = i; s0 = s;
    }
  }
  return out;
}


// Ridges run east-west, so the distance across one is near enough how far z is from the crest's z at this x.
const zLine = line => { const xs = line.map(p => p[0]), zs = line.map(p => p[1]); return x => { let k = 0; while (k < xs.length - 2 && xs[k + 1] < x) k++; const u = clamp((x - xs[k]) / (xs[k + 1] - xs[k])); return zs[k] + (zs[k + 1] - zs[k]) * u; }; };
// polyDist, quick: only the segments within R of the point are looked at; farther than R reads as Infinity.
function nearLine(line, R) {
  const B = 64, n = Math.ceil(SIZE / B) + 1, buckets = Array.from({ length: n * n }, () => []), cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    for (let bj = Math.max(0, Math.floor((Math.min(az, bz) - R + HALF) / B)); bj <= Math.min(n - 1, Math.floor((Math.max(az, bz) + R + HALF) / B)); bj++)
      for (let bi = Math.max(0, Math.floor((Math.min(ax, bx) - R + HALF) / B)); bi <= Math.min(n - 1, Math.floor((Math.max(ax, bx) + R + HALF) / B)); bi++) buckets[bj * n + bi].push(i);
  }
  return (x, z) => {
    const bi = clamp(Math.floor((x + HALF) / B), 0, n - 1), bj = clamp(Math.floor((z + HALF) / B), 0, n - 1);
    let best = { d: Infinity, s: 0 };
    for (const i of buckets[bj * n + bi]) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      const u = clamp(((x - ax) * dx + (z - az) * dz) / (L * L)), d = Math.hypot(x - ax - dx * u, z - az - dz * u);
      if (d < best.d) best = { d, s: cum[i] + u * L };
    }
    return best.d <= R ? best : { d: Infinity, s: 0 };
  };
}
// ---------- the land ----------
// The island's shore is a wobbly oval, notched on the west by Loch Brae, a sea loch 600 m long narrowing to its head.
const LOCH_LINE = meander([[-1010, 168], [-880, 176], [-760, 152], [-640, 134], [-540, 122], [-462, 112]], 10, 61);
const LOCH_LEN = lengthOf(LOCH_LINE);
const lochHalf = s => 30 + 50 * Math.pow(1 - clamp(s / LOCH_LEN), 1.2);
const ISLE = (() => {
  // Squared off a little (a superellipse), so the island fills more of the square: world.js lays out as many stashes, 90 m apart,
  // as on a 2 km square of land, and a round island leaves them no room.
  const ring = blob(20, -10, 885, 875, 0.1, 7, 240).map(([x, z]) => {
    const a = Math.atan2(z + 10, x - 20), sq = 1 / (Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3) ** (1 / 3);
    const k = Math.min(sq, (HALF - 28) / Math.max(Math.abs(20 + (x - 20) * sq), Math.abs(-10 + (z + 10) * sq)) * sq);
    return [20 + (x - 20) * k, -10 + (z + 10) * k];
  });
  const L = [], R = [], pts = resample(LOCH_LINE, 8);
  let s = 0;
  pts.forEach((p, i) => {
    if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1, h = lochHalf(s);
    L.push([p[0] - dz / len * h, p[1] + dx / len * h]);          // the south shore (the line runs east)
    R.push([p[0] + dz / len * h, p[1] - dx / len * h]);          // the north shore
  });
  // The head is rounded: a half circle from the south shore's end to the north shore's.
  const [hx, hz] = pts[pts.length - 1], hr = lochHalf(LOCH_LEN), head = [];
  for (let k = 1; k < 8; k++) { const a = Math.PI / 2 - k / 8 * Math.PI; head.push([hx + Math.cos(a) * hr, hz + Math.sin(a) * hr]); }
  const notch = [...L, ...head, ...R.reverse()].filter(q => insidePoly(...q, ring));
  const inLoch = q => { const c = polyDist(...q, LOCH_LINE); return c.d < lochHalf(c.s) + 6; };
  const k0 = ring.findIndex(inLoch), k1 = ring.length - 1 - [...ring].reverse().findIndex(inLoch);
  return [...ring.slice(0, k0), ...notch, ...ring.slice(k1 + 1)];
})();
const SHORE = nearLine([...ISLE, ISLE[0]], 260);
const coastE = (x, z) => Math.min(260, SHORE(x, z).d);           // metres in from the shore, up to 260
// A point on the shore in the direction `deg` (0 east, 90 south, 180 west, 270 north) from the middle, `inset` metres inland.
function coastAt(deg, inset) {
  const a = deg * Math.PI / 180;
  let r = 0;
  while (r < 1000 && insidePoly(20 + Math.cos(a) * (r + 4), -10 + Math.sin(a) * (r + 4), ISLE)) r += 4;
  return [Math.round(20 + Math.cos(a) * (r - inset)), Math.round(-10 + Math.sin(a) * (r - inset))];
}
// The north coast stands in cliffs from the lighthouse's point east to below the Sgurr's north end.
const cliffAt = (x, z) => sstep((-z - 430) / 160) * sstep((x + 700) / 120) * (1 - sstep((x - 360) / 140));

// The Sgurr: a ridge down the east side. Its crest falls and rises along it: Sgùrr Mòr in the south, the Bealach Dubh, Beinn
// Ruadh, the Lairig, Sgùrr Dubh and the ridge's north end over the cliffs. [x, z, crest height].
const RIDGE = [[150, 735, 50], [260, 575, 130], [330, 440, 185], [415, 265, 130], [470, 95, 98], [525, -60, 170], [515, -200, 130], [480, -305, 95], [460, -455, 140], [400, -640, 60]];
const RIDGE_LINE = RIDGE.map(([x, z]) => [x, z]), RIDGE_NEAR = nearLine(RIDGE_LINE, 420);
const RIDGE_S = distAlongPts(RIDGE_LINE);
function distAlongPts(line) { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; }
const crestAt = s => { let k = 0; while (k < RIDGE_S.length - 2 && RIDGE_S[k + 1] < s) k++; const u = clamp((s - RIDGE_S[k]) / (RIDGE_S[k + 1] - RIDGE_S[k])); return RIDGE[k][2] + (RIDGE[k + 1][2] - RIDGE[k][2]) * (0.5 - 0.5 * Math.cos(Math.PI * u)); };
const CORRIE = [232, 362];            // Coire Mòr, scooped out of Sgùrr Mòr's north-west face
// Glen Brae: the River Brae's valley from Loch Tarsuinn to the head of Loch Brae, and the Allt Mòr's down from the corrie.
const GLEN_LINE = meander([[150, -150], [40, -96], [-90, -38], [-220, 38], [-330, 92], [-430, 114], [-470, 112]], 12, 63);
const BURN_LINE = meander([[CORRIE[0] - 22, CORRIE[1] - 32], [140, 250], [60, 150], [-20, 50], [-110, -12]], 14, 64);
const VALLEYS = [
  { n: 'Glen Brae', line: GLEN_LINE, half: 46, side: 190, top: 30, end: 0.6 },
  { n: 'Allt Mòr', line: BURN_LINE, half: 16, side: 120, top: 104, end: 14 },
];
for (const v of VALLEYS) { v.len = lengthOf(v.line); v.near = nearLine(v.line, v.half * 1.3 + v.side * 1.2 + 60); }
const floorOf = (v, s) => v.top + (v.end - v.top) * Math.pow(clamp(s / v.len), 0.8);
const sideOf = u => u <= 0 ? 0 : u >= 1 ? 1 : 0.6 * sstep(u / 0.8) + 0.4 * sstep((u - 0.45) / 0.55);
const TOWN = [-480, 30];
// The machair: flat sandy grassland behind the south-west beaches.
const machairAt = (x, z) => 1 - sstep((Math.hypot((x + 560) / 330, (z - 520) / 230) - 0.65) / 0.4);
// Gabbro: bare rock slabs on the Sgurr's crest and the corrie's back wall.
const slabAt = (x, z, h) => sstep((h - 100) / 30) * sstep((noise(x, z, 90, 9) - 0.3) / 0.2);
function land(x, z) {
  if (!insidePoly(x, z, ISLE)) return -1.5 - 7 * sstep(coastE(x, z) / 60);
  const e = coastE(x, z), k = cliffAt(x, z);
  // The moor: low rolling ground, rising to the north, knobbly with rock and peat hags.
  let h = 16 + 30 * fbm(x, z, 520, 1) + 14 * (fbm(x, z, 130, 2) - 0.5) + 3 * (noise(x, z, 38, 3) - 0.5) + 20 * sstep((-z - 80) / 520);
  // The ridge, rising off the moor, crags on it.
  const c = RIDGE_NEAR(x, z);
  if (Number.isFinite(c.d)) {
    const W = 360 + 60 * noise(x, z, 300, 4), u = clamp(c.d / W), prof = Math.pow((Math.cos(Math.PI * u) + 1) / 2, 1.15);
    const m = crestAt(c.s) * prof + 14 * (fbm(x, z, 55, 5) - 0.5) * prof;
    h = smax(h, h * (1 - prof) + m, 12);
  }
  // Coire Mòr: a bowl in the face, its floor about 112 m, the back wall steep.
  const rc = Math.hypot(x - CORRIE[0], z - CORRIE[1]);
  if (rc < 140) h = Math.min(h, 110 + 70 * Math.pow(sstep(rc / 140), 1.4) + (h - 110) * 0.15 * sstep(rc / 140));
  // The glens cut down through all of it.
  for (const v of VALLEYS) {
    const g = v.near(x, z);
    if (!Number.isFinite(g.d)) continue;
    const half = v.half * (0.75 + 0.5 * noise(x, z, 160, 31)), f = floorOf(v, g.s), t = sideOf((g.d - half) / (v.side * (0.8 + 0.4 * noise(x, z, 190, 32))));
    if (h > f) h = f + (h - f) * t;
  }
  // The machair, flat behind its dunes.
  const ma = machairAt(x, z);
  if (ma > 0) h = h * (1 - ma) + (2.4 + 0.018 * e + 2.2 * fbm(x, z, 70, 8)) * ma;
  // Kilbrae sits on easy ground at the loch's head.
  const tf = 1 - sstep((Math.hypot(x - TOWN[0], z - TOWN[1]) - 82) / 55);
  if (tf > 0) h = h * (1 - tf) + (1.4 + 2.6 * sstep(e / 40) + 0.006 * (TOWN[1] - z)) * tf;
  // The shore: a beach, then the land comes up; cliffs in the north, a lip on top.
  const rise = sstep(e / (140 - 110 * k));
  return (0.9 + 0.03 * e) * (1 - rise) + rise * (h + k * 10 * sstep(e / 16));
}

// ---------- water ----------
// The River Brae from Loch Tarsuinn down the glen to the head of the sea loch; the Allt Mòr from Lochan a' Choire down its
// own little glen to the river. Lochans lie in hollows of the moor.
function bedOf(line, end) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 1.2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 1.4, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const riverBed = bedOf(GLEN_LINE, 0.25);
const CREEKS = [[VALLEYS[0], GLEN_LINE, riverBed, 70, 4.2, 'River Brae']];
CREEKS.push([VALLEYS[1], BURN_LINE, bedOf(BURN_LINE, riverBed(polyDist(...BURN_LINE[BURN_LINE.length - 1], GLEN_LINE).s) + 0.15), 30, 1.8, 'Allt Mòr']);
const NEARC = new Map(CREEKS.map(([, line, , , half]) => [line, nearLine(line, half > 3 ? 40 : 22)]));
const pondAt = (n, c, rx, rz, amp, sd) => ({ n, c, poly: blob(...c, rx, rz, amp, sd, 48) });
const TARSUINN = pondAt('Loch Tarsuinn', [210, -176], 100, 58, 0.14, 81);
const LOCHANS = [TARSUINN, pondAt("Lochan a' Choire", [CORRIE[0] + 8, CORRIE[1] + 8], 38, 30, 0.18, 82), pondAt('Lochan Fraoch', [-262, -540], 44, 32, 0.22, 83),
  pondAt('Lochan Dubh', [52, -676], 34, 26, 0.2, 84), pondAt('Lochan nan Ròn', [-470, -330], 28, 22, 0.25, 85), pondAt('Lochan Glas', [700, 330], 26, 20, 0.2, 86)];
const H = new Float32Array(COLS * COLS);
(() => {
  for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF;
    let h = land(x, z);
    for (const [, line, bed, from, half] of CREEKS) {
      const c = NEARC.get(line)(x, z), w = half * 3.2;
      if (c.d < w && c.s > from - 30) h = Math.min(h, bed(c.s) + 0.9 + 2.2 * sstep((c.d - half) / (w - half)));
    }
    H[j * COLS + i] = h;
  }
})();
function carve(poly, depth, bank, bankMin) {
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const [x, z] of poly) { lo = [Math.min(lo[0], x), Math.min(lo[1], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], z)]; }
  for (let j = Math.max(0, Math.floor((lo[1] - bank - 2 + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((hi[1] + bank + 2 + HALF) / CELL)); j++) {
    for (let i = Math.max(0, Math.floor((lo[0] - bank - 2 + HALF) / CELL)); i <= Math.min(COLS - 1, Math.ceil((hi[0] + bank + 2 + HALF) / CELL)); i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
      if (insidePoly(x, z, poly)) H[k] = Math.min(H[k], depth(x, z));
      else if (edgeDist(x, z, poly) < bank) H[k] = Math.max(H[k], bankMin);
    }
  }
}
const WATER = [];
for (const pd of LOCHANS) {
  // A lochan lies in its hollow: its level is the lowest of the ground round its shore, less a little.
  pd.level = Math.min(...pd.poly.map(q => { const i = Math.round((q[0] + HALF) / CELL), j = Math.round((q[1] + HALF) / CELL); return H[j * COLS + i]; })) - 0.3;
  carve(pd.poly, (x, z) => pd.level - 0.6 - 2.6 * sstep(edgeDist(x, z, pd.poly) / 18), 3, pd.level + 0.35);
  WATER.push({ n: pd.n, y: +pd.level.toFixed(2), poly: pd.poly, deep: true });
}
for (const [, line, bed, from, half, name] of CREEKS) {
  for (const p of pools(line, bed, lengthOf(line), from)) {
    const mid = p.seg[Math.floor(p.seg.length / 2)];
    if (LOCHANS.some(pd => insidePoly(...mid, pd.poly)) || !insidePoly(...mid, ISLE)) continue;
    const poly = ribbon(p.seg, half);
    WATER.push({ n: name, y: +p.level.toFixed(2), poly, stream: true });
    carve(poly, () => p.level - (half > 3 ? 1.2 : 0.7), 1.2, p.level + 0.25);
  }
}
// The sea: the whole square but the island (Loch Brae with it), joined to the shore by a seam of no width at its north point.
const SEA = 0;
const OCEAN = (() => {
  const k = ISLE.reduce((b, p, i) => p[1] < ISLE[b][1] ? i : b, 0), e = [ISLE[k][0], -HALF - 2];
  return [e, [HALF + 2, -HALF - 2], [HALF + 2, HALF + 2], [-HALF - 2, HALF + 2], [-HALF - 2, -HALF - 2], e, ...ISLE.slice(k), ...ISLE.slice(0, k + 1)];
})();
WATER.push({ n: 'the Minch', y: SEA, poly: OCEAN, deep: true, sea: true });

const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const WET = new Uint8Array(COLS * COLS);
function markWet() {
  WET.fill(0);
  WATER.forEach(w => {
    const zs = w.poly.map(p => p[1]);
    for (let j = Math.max(0, Math.floor((Math.min(...zs) + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((Math.max(...zs) + HALF) / CELL)); j++) {
      const z = j * CELL - HALF, xs = [];
      for (let i = 0, m = w.poly.length; i < m; i++) {
        const [x1, z1] = w.poly[i], [x2, z2] = w.poly[(i + 1) % m];
        if ((z1 <= z) !== (z2 <= z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] + HALF) / CELL)); i <= Math.min(COLS - 1, Math.floor((xs[q + 1] + HALF) / CELL)); i++) WET[j * COLS + i] = w.deep ? 2 : 1;
    }
  });
}
markWet();
const wetAt = (x, z) => WET[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))];

// ---------- level ground for the village, the hamlets and the crofts ----------
const PLOTS = [];
function plot(x, z, r) {
  const y = hAt(x, z);
  PLOTS.push([x, z, r]);
  for (let j = Math.floor((z - r - 20 + HALF) / CELL); j <= Math.ceil((z + r + 20 + HALF) / CELL); j++) for (let i = Math.floor((x - r - 20 + HALF) / CELL); i <= Math.ceil((x + r + 20 + HALF) / CELL); i++) {
    if (i < 0 || j < 0 || i >= COLS || j >= COLS || WET[j * COLS + i]) continue;
    const k = j * COLS + i, t = sstep((r + 20 - Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z)) / 20);
    H[k] += (y - H[k]) * t;
  }
}
// [name, x, z, radius]: the houses are put round the middle by placeNear, below.
const HAMLETS = [['Achadh', -130, -425, 40], ['Camus', 790, -150, 36], ['Ardmore', -610, 440, 40], ['Balnain', 40, 590, 34]];
// Crofts: a whitewashed cottage, a byre and a stack of peats, strung along the roads and tracks.
const CROFTS = [[-300, -300], [-430, -520], [80, -480], [-660, -300], [-700, 280], [-320, 330], [-200, 540], [200, 690], [-760, 600], [-560, -140], [700, -330], [-40, -260]];
plot(...TOWN, 66);
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);
for (const [x, z] of CROFTS) plot(x, z, 18);
const TUNNEL = null;
// hairpin is dear, so a path up a steep slope makes a few long switchbacks rather than many short zigzags.
const RC = 4, RN = SIZE / RC + 1;
const used = new Uint8Array(RN * RN);            // 1 within a few metres of a laid path
const MOVES = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if ((di || dj) && (Math.abs(di) < 2 && Math.abs(dj) < 2 || Math.abs(di) + Math.abs(dj) === 3)) MOVES.push([di, dj, Math.hypot(di, dj) * RC, Math.atan2(di, dj)]);
const D = MOVES.length;
const TURN = MOVES.map(a => MOVES.map(b => { const t = Math.abs(((a[3] - b[3] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t < 0.01 ? 0 : t < 0.5 ? 0.6 : t < 0.9 ? 2.5 : t < 1.7 ? 9 : t < 2.4 ? 22 : Infinity; }));
function route(from, to, { g, ford = false, water = false, box = 220 }) {
  const fi = Math.round((from[0] + HALF) / RC), fj = Math.round((from[1] + HALF) / RC), ti = Math.round((to[0] + HALF) / RC), tj = Math.round((to[1] + HALF) / RC);
  const i0 = Math.max(0, Math.min(fi, ti) - box / RC), i1 = Math.min(RN - 1, Math.max(fi, ti) + box / RC), j0 = Math.max(0, Math.min(fj, tj) - box / RC), j1 = Math.min(RN - 1, Math.max(fj, tj) + box / RC);
  const W = i1 - i0 + 1, Hh = j1 - j0 + 1, cells = W * Hh;
  const cost = new Float32Array(cells * D).fill(Infinity), prev = new Int32Array(cells * D).fill(-1), done = new Uint8Array(cells * D);
  const step = new Float32Array(cells * D).fill(NaN);          // the cost of the step into a cell in each direction, without turning
  const heap = [];
  const push = (c, n) => { heap.push([c, n]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const hx = (i, j) => Math.hypot(i - ti, j - tj) * RC;
  const start = ((fj - j0) * W + fi - i0);
  for (let d = 0; d < D; d++) { cost[start * D + d] = 0; push(hx(fi, fj), start * D + d); }
  let end = -1;
  while (heap.length) {
    const [, n] = pop();
    if (done[n]) continue;
    done[n] = 1;
    const c0 = Math.floor(n / D), d0 = n % D, i = c0 % W + i0, j = Math.floor(c0 / W) + j0;
    if (i === ti && j === tj) { end = n; break; }
    const x = i * RC - HALF, z = j * RC - HALF;
    for (let d = 0; d < D; d++) {
      const turn = TURN[d0][d];
      if (turn === Infinity) continue;
      const [di, dj, len] = MOVES[d], ni = i + di, nj = j + dj;
      if (ni < i0 || ni > i1 || nj < j0 || nj > j1 || Math.max(Math.abs(ni * RC - HALF), Math.abs(nj * RC - HALF)) > HALF - 8) continue;
      const m = ((nj - j0) * W + ni - i0) * D + d;
      if (done[m]) continue;
      let c = step[m];
      if (Number.isNaN(c)) {
        const nx = ni * RC - HALF, nz = nj * RC - HALF, grade = Math.abs(hAt(nx, nz) - hAt(x, z)) / len, r = grade / g;
        c = len * (1 + (r > 1 ? 1 + 25 * (r - 1) : 0.25 * r * r));
        const wet = wetAt((x + nx) / 2, (z + nz) / 2) || wetAt(nx, nz);
        if (wet && !water) c += len * (wet === 2 ? 4000 : ford ? 12 : 150);   // roads cross a burn on a bridge, never run along it
        if (used[nj * RN + ni] && hx(ni, nj) > 30 && Math.hypot(nx - from[0], nz - from[1]) > 30) c += len * 1.5;
        step[m] = c;
      }
      const total = cost[n] + c + turn;
      if (total < cost[m]) { cost[m] = total; prev[m] = n; push(total + hx(ni, nj), m); }
    }
  }
  const out = [];
  for (let n = end; n >= 0; n = prev[n]) { const c = Math.floor(n / D); out.push([(c % W + i0) * RC - HALF, (Math.floor(c / W) + j0) * RC - HALF]); }
  if (out.length < 2) throw new Error(`no route from ${from} to ${to}`);
  out.reverse();
  out[0] = [...from]; out[out.length - 1] = [...to];
  return out;
}

// The search's line wanders on its 4 m grid. Straighten it: from each corner, go straight to the
// farthest later corner whose straight line stays under the grade and out of the water. On a steep
// slope that leaves long legs across it joined by hairpins: switchbacks.
function pull(line, { g, ford, water }) {
  const ok = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 4));
    let h0 = hAt(...a);
    for (let k = 1; k <= n; k++) {
      const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, h = hAt(x, z), wet = wetAt(x, z);
      if (Math.abs(h - h0) / (L / n) > g * 1.15 || (wet && !water && !(ford && wet === 1))) return false;
      h0 = h;
    }
    return true;
  };
  const out = [line[0]];
  for (let i = 0; i < line.length - 1;) {
    let best = i + 1;
    for (let k = i + 2; k < line.length && Math.hypot(line[k][0] - line[i][0], line[k][1] - line[i][1]) < 140; k++) if (ok(line[i], line[k])) best = k;
    out.push(line[best]);
    i = best;
  }
  return out;
}



// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the
// The paths, in the order they are laid. k: road, gravel, dirt or rock; w: half width; g: the grade it tries to stay under;
// via: the places it must pass. wiggle: metres of sway either side for singletrack. pace: sprint par speed in m/s.
// Single-track roads (narrow, with passing places) up the glen and round the south; gravel estate tracks to the bothies,
// the lighthouse and along the east shore; singletrack over the passes, along the crest, round the lochans and the cliffs.
const LIGHT = coastAt(228, 34), BROCH = coastAt(146, 22);
const cliff = [237, 250, 262, 274, 286, 298].map(d => coastAt(d, 48));
const machair = [128, 118, 108, 99].map(d => coastAt(d, 46));
const PATHS_SPEC = [
  { n: 'Shore Street', k: 'road', w: 3.0, g: 0.06, via: [[-575, 56], [-390, 56]], straight: true },
  { n: 'Glen Road', k: 'road', w: 2.4, g: 0.06, via: [[-390, 56], [-300, 30], [-190, -16], [-70, -70], [60, -112], [150, -238], [300, -330], [380, -540], [500, -690], [640, -640], [740, -450], [790, -175]], pace: 7 },
  { n: 'Coast Road', k: 'road', w: 2.4, g: 0.06, via: [[-390, 56], [-405, 150], [-470, 200], [-600, 212], [-700, 260], [-690, 360], [-610, 452], [-430, 520], [-210, 560], [40, 612], [190, 660]], pace: 7 },
  { n: 'Moor Road', k: 'gravel', w: 2.1, g: 0.085, via: [[-575, 56], [-600, -60], [-470, -230], [-300, -330], [-150, -405]], pace: 8 },
  { n: 'Lighthouse Track', k: 'gravel', w: 2.0, g: 0.085, via: [[-150, -405], [-330, -500], [-480, -580], LIGHT], pace: 8.5 },
  { n: 'Bothy Track', k: 'gravel', w: 2.0, g: 0.085, via: [[-70, -70], [-30, -230], [40, -420], [100, -600]], pace: 8 },
  { n: 'Achadh Track', k: 'gravel', w: 2.0, g: 0.085, via: [[-150, -405], [-20, -440], [40, -420]] },
  { n: 'Camus Track', k: 'gravel', w: 2.0, g: 0.085, via: [[790, -175], [840, 0], [810, 160], [740, 300]], pace: 8.5 },
  { n: 'Corrie Track', k: 'gravel', w: 2.0, g: 0.09, via: [[40, 612], [80, 520], [130, 420], [175, 340]] },
  { n: 'Machair Track', k: 'gravel', w: 2.0, g: 0.08, via: [[-610, 452], [-720, 470], BROCH] },
  // Singletrack.
  { n: 'Bealach Dubh', k: 'dirt', w: 1.0, g: 0.15, via: [[-190, -16], [-60, 30], [120, 60], [320, 70], [400, 88], [470, 96], [590, 130], [700, 150], [810, 160]], wiggle: 2, ford: true, pace: 8, gardens: true },
  { n: 'The Lairig', k: 'dirt', w: 1.0, g: 0.15, via: [[300, -330], [400, -320], [480, -306], [600, -270], [770, -230]], wiggle: 2, pace: 8 },
  { n: 'Ruadh Ridge', k: 'rock', w: 1.3, g: 0.22, via: [[470, 96], [515, -40], [515, -190], [480, -306]], pace: 6.5 },
  { n: 'Sgùrr Mòr Ridge', k: 'dirt', w: 1.0, g: 0.2, via: [[175, 340], [260, 430], [330, 440], [405, 290], [470, 96]], wiggle: 1.5, pace: 7.5, gardens: true },
  { n: 'Corrie Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[175, 340], [100, 250], [20, 150], [-60, 70], [-150, 40]], wiggle: 2.5, ford: true, pace: 8.5, jumps: true },
  { n: 'Glen Brae Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[-405, 150], [-290, 120], [-160, 64], [-30, 10], [100, -60], [230, -110], [300, -150]], wiggle: 2.5, ford: true, pace: 8 },
  { n: 'Pinewood Trail', k: 'dirt', w: 1.0, g: 0.14, via: [[-470, 200], [-340, 220], [-220, 170], [-110, 120], [-30, 70]], wiggle: 2.5, pace: 8, rollers: true },
  { n: 'Heather Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [-262, -540, 105, 72] },
  { n: 'Moss Line', k: 'dirt', w: 1.0, g: 0.12, via: [[-470, -230], [-330, -400], [-180, -580], [-40, -640], [100, -600]], wiggle: 2.5, pace: 8 },
  { n: 'Cliff Path', k: 'dirt', w: 1.0, g: 0.13, via: [LIGHT, ...cliff], wiggle: 1.5, pace: 8, gardens: true },
  { n: 'Machair Trail', k: 'dirt', w: 1.0, g: 0.08, via: [BROCH, ...machair, [-210, 560]], wiggle: 2, pace: 8.5, rollers: true },
  { n: 'Balnain Woods', k: 'dirt', w: 1.0, g: 0.15, via: [[40, 612], [-80, 470], [-220, 380], [-340, 220]], wiggle: 2.5, pace: 8, jumps: true },
  { n: 'Tarsuinn Shore', k: 'dirt', w: 1.0, g: 0.1, via: [[150, -238], [90, -170], [140, -110], [260, -120], [320, -175], [300, -330]], wiggle: 2, ford: true },
  { n: 'West Shore Trail', k: 'dirt', w: 1.0, g: 0.12, via: [[-600, -60], [-720, -150], [-760, -300], [-700, -450], [-480, -580]], wiggle: 2, pace: 8.5, gardens: true },
  { n: 'Forestry Ride', k: 'dirt', w: 1.0, g: 0.13, via: [[-470, -230], [-420, -110], [-300, -140], [-190, -16]], wiggle: 2.5, pace: 8, rollers: true },
  { n: 'Camus Coast Path', k: 'dirt', w: 1.0, g: 0.13, via: [[740, 300], [720, 450], [600, 580], [440, 660], [190, 660]], wiggle: 2, pace: 8, gardens: true },
  { n: "Crofters' Way", k: 'dirt', w: 1.0, g: 0.12, via: [[-405, 150], [-320, 290], [-250, 440], [-120, 560]], wiggle: 2.5, pace: 8.5, rollers: true },
  { n: 'Bealach na Gaoithe', k: 'dirt', w: 1.0, g: 0.16, via: [[500, -690], [570, -520], [650, -390], [770, -230]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Peat Road', k: 'dirt', w: 1.1, g: 0.12, via: [[-300, -330], [-200, -210], [-80, -160], [40, -220]], wiggle: 2, pace: 8.5 },
  { n: 'Lochan Glas Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [700, 330, 80, 62] },
  { n: 'Lochan Dubh Loop', k: 'dirt', w: 1.0, g: 0.12, loop: [52, -676, 70, 58] },
  { n: 'Ardmore Moor', k: 'dirt', w: 1.0, g: 0.12, via: [[-690, 360], [-560, 330], [-470, 200]], wiggle: 2.5, pace: 8.5 },
  { n: 'Achadh Moor Path', k: 'dirt', w: 1.0, g: 0.13, via: [[45, -419], [200, -460], [300, -480], [380, -540]], wiggle: 2.5, pace: 8 },
  { n: 'Balnain Burn', k: 'dirt', w: 1.0, g: 0.15, via: [[190, 660], [320, 590], [470, 640], [600, 580]], wiggle: 2, pace: 8, jumps: true },
  { n: 'Sgùrr Beag', k: 'dirt', w: 1.0, g: 0.16, via: [[405, 290], [560, 400], [720, 450]], wiggle: 1.5, pace: 7.5, jumps: true },
];
const PATHS = [];
const allPts = () => PATHS.flatMap(p => p.line);
function nearestLaid(x, z) { let best = [Infinity, null]; for (const p of PATHS) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, q]; } return best; }
function markUsed(line, r = 6) {
  for (const [x, z] of resample(line, 2)) for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
    const i = Math.round((x + HALF) / RC) + di, j = Math.round((z + HALF) / RC) + dj;
    if (i >= 0 && j >= 0 && i < RN && j < RN && Math.hypot(di, dj) * RC <= r) used[j * RN + i] = 1;
  }
}
for (const spec of PATHS_SPEC) {
  let line;
  if (spec.loop) {
    const [cx, cz, rx, rz] = spec.loop;
    line = [];
    for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, k = 1 + 0.3 * (noise(Math.cos(t) * 40, Math.sin(t) * 40, 30, spec.n.length) - 0.5); line.push([cx + Math.cos(t) * rx * k, cz + Math.sin(t) * rz * k]); }   // a loop wanders in and out
    line = resample(line, 3);
  } else if (spec.rail) {
    line = resample(chaikin(spec.via, 3), 3);       // the old railway: long easy curves, whatever the ground (it is graded below)
  } else {
    const via = spec.via.map(p => [...p]);
    for (const end of [0, via.length - 1]) {                  // join a path already laid, if one is near
      const [d, q] = nearestLaid(...via[end]);
      if (d < 30) via[end] = [...q];
    }
    if (spec.straight) line = resample(via, 3);
    else {
      line = [via[0]];
      for (let v = 0; v < via.length - 1; v++) line.push(...pull(route(via[v], via[v + 1], spec), spec).slice(1));
      line = resample(chaikin(spec.k === 'dirt' || spec.k === 'rock' ? despike(line) : line, 3), 3);   // roads keep their line: their crossings are bridged where they meet the water
    }
    if (spec.wiggle) {                                          // singletrack sways about, less near its ends
      const total = lengthOf(line);
      let s = 0;
      line = line.map((p, i) => {
        if (i) s += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]);
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
        const off = spec.wiggle * (2 * noise(s, 0, 22, spec.n.length * 13) - 1) * sstep(Math.min(s, total - s) / 25);
        return [p[0] - dz / len * off, p[1] + dx / len * off];
      });
    }
  }
  if ((spec.k === 'dirt' || spec.k === 'rock') && !spec.straight) line = unkink(line);
  PATHS.push({ ...spec, line });
  markUsed(line);
}
for (const p of PATHS.filter(p => p.park)) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);
// ---------- stone bridges ----------
// Where a road or a gravel track crosses the river or a burn it goes straight over on a stone bridge (style 'stone', drawn by
// main.js: a slab deck, parapets and an arch), as every road in the Highlands does,
// from dry ground at least 4 m back from the water on one side to the same on the other. The game rides
// the deck (a straight slope from end to end) instead of the ground, so the river runs on underneath.
// The ground at each end is built up to stand 1.6 m above the water.
const STREAMS = WATER.filter(w => w.stream);
const streamAt = (x, z) => STREAMS.find(w => insidePoly(x, z, w.poly));
const BRIDGES = [];
const bridgeName = (p, w) => `${p.n.replace(/ (Road|Street|Trail)$/, '')} Bridge`;
// The ground under the deck itself is left alone (a short bridge's two ramps would otherwise meet under it and bury the creek).
function raiseTo([x, z], y, [A, B]) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L;
  for (let dj = -11; dj <= 11; dj++) for (let di = -11; di <= 11; di++) {
    const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, r = Math.hypot(di, dj) * CELL;
    if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || r > 22 || WET[gj * COLS + gi]) continue;
    const px = gi * CELL - HALF - A[0], pz = gj * CELL - HALF - A[1], u = px * ux + pz * uz;
    if (u > 3 && u < L - 3 && Math.abs(px * uz - pz * ux) < 7) continue;
    const k = gj * COLS + gi, t = r <= 5 ? 1 : 1 - sstep((r - 5) / 17);
    if (y > H[k]) H[k] += (y - H[k]) * t;
    // and a cutting through a bank that rises past the end, so the deck's line runs on off it no steeper than one in seven
    const beyond = x === A[0] && z === A[1] ? -u : u - L, v = Math.abs(px * uz - pz * ux);
    if (beyond > 0 && beyond < 18 && v < 6) {
      const cut = y + beyond / 7, w = v < 3 ? 1 : 1 - sstep((v - 3) / 3);
      if (H[k] > cut) H[k] -= (H[k] - cut) * w;
    }
  }
}
for (const p of PATHS) if (p.k === 'road' || p.k === 'gravel') {
  const L = p.line, out = [];
  for (let i = 0; i < L.length; i++) {
    if (!(wetAt(...L[i]) && streamAt(...L[i]))) { out.push(L[i]); continue; }
    let a = i, b = i;
    while (b < L.length - 1 && wetAt(...L[b + 1])) b++;
    let s = a, e = b;
    while (s > 0 && Math.hypot(L[s][0] - L[a][0], L[s][1] - L[a][1]) < 6) s--;
    while (e < L.length - 1 && Math.hypot(L[e][0] - L[b][0], L[e][1] - L[b][1]) < 6) e++;
    const A = L[s], B = L[e], w = streamAt(...L[i]);
    const level = Math.max(...L.slice(a, b + 1).map(q => streamAt(...q)?.y ?? -Infinity));
    // Only a real crossing: water on both flanks of the deck's middle, and a span the deck can take.
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / len, uz = (B[1] - A[1]) / len, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], side = p.w + 2.3;
    if (len > 40 || !wetAt(m[0] + uz * side, m[1] - ux * side) && !wetAt(m[0] - uz * side, m[1] + ux * side)) { out.push(L[i]); continue; }
    // Not where a bridge is already (a road that hairpins across a creek crosses it twice, the second time on a culvert), and
    // not where the creek lies in a slot so deep that a deck 3 m over the water is no higher than the banks.
    // A burn on the glen's flat floor has its banks as high as the deck would be: the deck then stands 1.2 m over the middle.
    const top = Math.max(level + 3, hAt(...m) + 1.2), deck = (Math.max(hAt(...A), top) + Math.max(hAt(...B), top)) / 2;
    if (deck - hAt(...m) < 0.8 || BRIDGES.some(o => Math.hypot(m[0] - (o.a[0] + o.b[0]) / 2, m[1] - (o.a[1] + o.b[1]) / 2) < len / 2 + Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) / 2 + 12)) { out.push(L[i]); continue; }
    for (const end of [A, B]) raiseTo(end, top, [A, B]);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName(p, w), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n, style: 'stone' });
    i = e;
  }
  p.line = out;
}
const onBridge = (x, z) => BRIDGES.some(({ a, b, w }) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = ((x - a[0]) * dx + (z - a[1]) * dz) / L, v = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L; return u > -1 && u < L + 1 && v < w / 2 + 3; });

// Where any other path runs through water: roads are built up above it (a causeway), and dirt trails
// stop at the bank so you wade the ford.
const pieces = [];
for (const p of PATHS) {
  const wetPts = p.line.map(([x, z]) => wetAt(x, z));
  if (p.k === 'dirt' && wetPts.some(Boolean)) {
    let cur = [];
    p.line.forEach((q, i) => { if (wetPts[i]) { if (cur.length > 1) pieces.push({ ...p, line: cur }); cur = []; } else cur.push(q); });
    if (cur.length > 1) pieces.push({ ...p, line: cur });
  } else {
    pieces.push(p);
    if (wetPts.some(Boolean)) {
      p.line.forEach(([x, z], i) => {
        if (!wetPts[i] && !wetPts[i - 1] && !wetPts[i + 1]) return;
        if (onBridge(x, z)) return;
        const top = WATER.filter(w => insidePoly(x, z, w.poly)).reduce((m, w) => Math.max(m, w.y), -Infinity);
        const lift = (Number.isFinite(top) ? top : hAt(x, z)) + 0.5;
        for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
          const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
          if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 20) continue;
          if (onBridge(gi * CELL - HALF, gj * CELL - HALF)) continue;   // a bridge's deck stays over its water
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}

// Castle Rock's trail finds a way round the ledges: the ground under them is eased into ramps (the
// height along the trail averaged over 20 m).
for (const p of PATHS.filter(p => p.k === 'rock')) {
  const pts = resample(p.line, 2), raw = pts.map(q => hAt(...q));
  const eased = raw.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 5); k <= Math.min(raw.length - 1, i + 5); k++) { s += raw[k]; n++; } return s / n; });
  pts.forEach(([x, z], i) => {
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, d = Math.hypot(di, dj) * CELL;
      if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 6) continue;
      const k = gj * COLS + gi, t = sstep((6 - d) / 3);
      H[k] = H[k] + (eased[i] - H[k]) * t;
    }
  });
}

const JUMPS = [], ROCKS = [];
const distAlong = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = distAlong(p.line);
  let next = 60;
  for (let i = 4; i < p.line.length - 15; i++) {
    if (s[i] < next || bend(p.line, i, 14) > 0.3) continue;
    const a = p.line[i - 3], b = p.line[i + 3], grade = (hAt(...b) - hAt(...a)) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (grade > 0.02 || grade < -0.16 || wetAt(...p.line[i])) continue;
    JUMPS.push([...p.line[i], headingAt(p.line, i), 16, 0.9 + rand() * 0.4, 'table']);
    next = s[i] + 70 + rand() * 50;
  }
}
// Pump rollers: sets of five, 9 m apart, on the straight and level stretches of a rolling trail.
for (const p of PATHS.filter(p => p.rollers)) {
  const s = distAlong(p.line);
  let next = 80;
  for (let i = 4; i < p.line.length - 20; i++) {
    if (s[i] < next || bend(p.line, i + 6, 24) > 0.35) continue;
    const a = p.line[i], b = p.line[i + 12];
    if (Math.abs(hAt(...b) - hAt(...a)) / 36 > 0.06 || p.line.slice(i, i + 13).some(q => wetAt(...q))) continue;
    for (let r = 0; r < 5; r++) JUMPS.push([...p.line[i + r * 3], headingAt(p.line, i + r * 3), 5, 0.5, 'roll']);
    next = s[i] + 100 + rand() * 60;
  }
}
for (const p of PATHS.filter(p => p.gardens)) {      // rock gardens: a slalom of low rocks, then a row to hop
  const s = distAlong(p.line);
  let next = 200;
  for (let i = 4; i < p.line.length - 4; i++) {
    if (s[i] < next) continue;
    for (let r = 0; r < 6; r++) {
      const k = Math.min(p.line.length - 1, i + r * 2), hd = headingAt(p.line, k), side = (r % 2 ? 1 : -1) * p.w * 0.75;
      if (r === 5) for (const off of [-0.9, 0, 0.9]) ROCKS.push([p.line[k][0] + Math.cos(hd) * off, p.line[k][1] - Math.sin(hd) * off, 0.22, 0.16]);
      else ROCKS.push([p.line[k][0] + Math.cos(hd) * side, p.line[k][1] - Math.sin(hd) * side, 0.3 + rand() * 0.15, 0.3 + rand() * 0.2]);
    }
    next = s[i] + 140 + rand() * 80;
  }
}
const BERMS = [];   // no bike park here
// Each jump sits on a patch of bare dirt as wide as it is (an unnamed path, so it shows and rides as dirt).
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });

const nearPath = (x, z, r) => pieces.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
const pathGap = (x, z) => { let m = Infinity; for (const p of pieces) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z) - p.w; if (d < m) m = d; } return m; };   // to the nearest path's edge
// Boulders: glacial erratics dropped about the moor, scree under the Sgurr's crags, and rocks along the shore.
(() => {
  const steep = (x, z) => Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
  for (let n = 0; n < 6000; n++) {
    const x = -980 + rand() * 1960, z = -980 + rand() * 1960, h = hAt(x, z);
    if (wetAt(x, z) || h < 1.5) continue;
    const g = steep(x, z), crag = h > 80 && g > 0.42, moor = h < 90 && rand() < 0.05, r = crag ? 0.5 + rand() ** 2 * 1.8 : 0.7 + rand() ** 2 * 1.6;
    if (!crag && !moor) continue;
    if (nearPath(x, z, r + 3) || Math.hypot(x - TOWN[0], z - TOWN[1]) < 110 || machairAt(x, z) > 0.4) continue;
    ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(crag ? 0.5 + rand() * 1.2 : 0.7 + rand() * 1.1).toFixed(2)]);
  }
})();

// ---------- Kilbrae, the hamlets, the crofts, the bothies and the sheds ----------
const WHITE = 0xf2efe6, CREAM = 0xe8dcc0, STONE = 0x8c877c, DARK = 0x5b5650, TAR = 0x2f2f2f, SHED = 0x7b6a55, TIN = 0x8a3a2a;
const HOUSE = [WHITE, WHITE, CREAM, 0xd8d2c4, 0x6f8fa8, 0xd9c27a, 0xc9b8a0];
const [TX, TZ] = TOWN;
// Shore Street runs east-west at z 56 with the loch's shore 30 m south of it; the village is a row of whitewashed houses on
// its north side, the distillery at the east end by the river, a second row behind, and the church at the west end.
const TOWN_BUILDINGS = [
  { x: -530, z: 42, w: 14, d: 10, h: 5, color: WHITE, roof: 'gable', porch: 1 },           // the bike co-op, in the old herring store
  { x: -510, z: 42, w: 10, d: 9, h: 4.5, color: CREAM, roof: 'gable', porch: 1 },          // the café
  { x: -491, z: 42, w: 12, d: 10, h: 5, color: 0x4f6f8f, roof: 'gable', porch: 1 },        // the bike shop
  { x: -472, z: 42, w: 10, d: 9, h: 4.5, color: WHITE, roof: 'gable' },                    // your garage
  { x: -446, z: 40, w: 16, d: 12, h: 7, color: WHITE, roof: 'gable' },                     // Kilbrae Distillery's stillhouse
  { x: -428, z: 30, w: 6, d: 6, h: 12, color: WHITE },                                     // the malt kiln's tower
  { x: -470, z: 16, w: 26, d: 9, h: 5.5, color: WHITE, roof: 'gable' },                    // No. 1 bonded warehouse
  { x: -437, z: 13, w: 20, d: 9, h: 5.5, color: TAR, roof: 'gable' },                      // No. 2, tarred
  { x: -549, z: 22, w: 9, d: 13, h: 6, color: STONE, roof: 'gable' },                      // the Church of Scotland
  { x: -549, z: 11.5, w: 3.2, d: 3.2, h: 12, color: STONE },                               // its bell tower
  { x: -527, z: 20, w: 9, d: 7, h: 4.5, color: WHITE, roof: 'gable', porch: 1 },
  { x: -509, z: 20, w: 9, d: 7, h: 4.5, color: 0xd9c27a, roof: 'gable', porch: 1 },
  { x: -553, z: 44, w: 9, d: 8, h: 4.5, color: 0x8fb0a0, roof: 'gable', porch: 1 },
  { x: -541, z: 67, w: 10, d: 7, h: 4, color: STONE, roof: 'gable' },                      // the net loft on the shore
];
const COOP = { name: 'Kilbrae Bike Co-op', x: -530, z: 52, door: [-530, 47], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
const SHEDS = [
  ['Achadh Croft Cycles', -130, -405, false, ['frame', 'drivetrain', 'tyres'], false, true],
  ['Camus Boat Shed', 790, -130, false, ['hubs', 'brakes', 'drivetrain'], true, false],
  ['Ardmore Machair Store', -560, 540, false, ['saddle', 'pedals', 'tyres', 'grips'], true, false],
  ['Balnain Smiddy', 40, 610, false, ['frame', 'saddle', 'cargo'], false, true],
  ['Tarsuinn Lodge', 120, -200, false, ['bars', 'pedals', 'grips', 'tyres'], true, false],
  ['Rubha Keeper\'s Store', LIGHT[0] + 60, LIGHT[1] + 40, false, ['bars', 'grips', 'cargo'], false, true],
  ['Bealach Howff', 400, 92, true, ['tyres', 'brakes', 'frame']],
  ['The Corrie Doss', 300, 560, true, ['hubs', 'grips', 'cargo']],
  ['Broch Hideout', BROCH[0] + 40, BROCH[1] - 20, true, ['frame', 'drivetrain', 'saddle']],
  ['The Smugglers\' Still', -20, -620, true, ['drivetrain', 'brakes', 'hubs']],
];
function besideAt(x, z) {
  let best = [Infinity, null, 0];
  for (const p of pieces) if (p.k !== 'road') p.line.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, p, i]; });
  const [, p, i] = best, j = Math.min(i, p.line.length - 2), dx = p.line[j + 1][0] - p.line[j][0], dz = p.line[j + 1][1] - p.line[j][1], len = Math.hypot(dx, dz) || 1;
  for (const s of [1, -1]) {
    const sx = p.line[i][0] - s * dz / len * 9, sz = p.line[i][1] + s * dx / len * 9;
    if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz) && pathGap(sx + ox, sz + oz) > 0)
      && [[12, 0], [-12, 0], [0, 12], [0, -12]].every(([ox, oz]) => !wetAt(sx + ox, sz + oz))) return [sx, sz];
  }
  return [p.line[i][0] + 9, p.line[i][1]];
}
// A workshop wants dry ground all round its yard (check.mjs: no water within 14 m), and the coulees' floors are narrow with a
// creek down each: where the trail beside the spot asked for runs by the water, the spot moves up to 150 m to one that doesn't.
const yardDry = ([x, z]) => [...Array(16).keys()].every(a => [6, 10, 14].every(r => !wetAt(x + r * Math.sin(a * Math.PI / 8), z + r * Math.cos(a * Math.PI / 8))));
for (const s of SHEDS) {
  search: for (let r = 0; r <= 150; r += 10) for (let a = 0; a < Math.max(1, r / 5); a++) {
    const x = Math.round(s[1] + r * Math.sin(a / Math.max(1, r / 5) * Math.PI * 2)), z = Math.round(s[2] + r * Math.cos(a / Math.max(1, r / 5) * Math.PI * 2));
    const at = besideAt(x, z), road = pieces.filter(p => p.k === 'road').reduce((m, p) => Math.min(m, ...p.line.map(q => Math.hypot(q[0] - at[0], q[1] - at[1]) - p.w)), Infinity);
    if (yardDry(at) && road > 14 && pathGap(...at) > 6.5) { s[1] = x; s[2] = z; break search; }   // its yard well off the single-track road, and off any other path
    if (r === 150 && a + 1 >= r / 5) console.log(`  no good yard for ${s[0]}`);
  }
}
const SHED_AT = SHEDS.map(s => besideAt(s[1], s[2]));
const BUILT = [...TOWN_BUILDINGS];
const fits = (x, z, w, d, room) => BUILT.every(b => Math.abs(b.x - x) > (b.w + w) / 2 + room || Math.abs(b.z - z) > (b.d + d) / 2 + room);
// Dry within r of the middle (every 2 m: a creek is narrower than the gaps a ring of points leaves), and level enough to build on.
const dryAround = (x, z, r) => {
  let lo = Infinity, hi = -Infinity;
  for (let dz = -r; dz <= r; dz += 2) for (let dx = -r; dx <= r; dx += 2) {
    if (dx * dx + dz * dz > r * r) continue;
    if (wetAt(x + dx, z + dz)) return false;
    if (dx * dx + dz * dz < (r - 8) ** 2) { const h = hAt(x + dx, z + dz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  }
  return hi - lo < 1.2;
};
const TUNNEL_CLEAR = (x, z) => !TUNNEL || Math.hypot(x - TUNNEL.x, z - TUNNEL.z) > TUNNEL.len / 2 + 30;
function placeNear(cx, cz, r, b) {
  const hyp = Math.hypot(b.w, b.d) / 2, spots = [];
  for (let dx = -r; dx <= r; dx += 3) for (let dz = -r; dz <= r; dz += 3) if (Math.hypot(dx, dz) + hyp <= r) spots.push([Math.hypot(dx, dz), cx + dx, cz + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) {
    if (!fits(x, z, b.w, b.d, b.round ? 1.5 : 4) || pathGap(x, z) < hyp + (b.porch ? 7 : 4) || !dryAround(x, z, hyp + 10) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < hyp + 9)
      || BRIDGES.some(o => [o.a, o.b].some(e => Math.hypot(e[0] - x, e[1] - z) < hyp + 30))) continue;   // a building's level plot (world.js, 25 m of blend) would tip a bridge's end
    const out = { ...b, x, z };
    BUILT.push(out);
    return out;
  }
  return null;
}
const house = (i, more) => ({ w: 9, d: 6.5, h: 4.2, color: HOUSE[i % HOUSE.length], roof: 'gable', ...more });
const byre = more => ({ w: 8, d: 5, h: 3.2, color: STONE, roof: 'gable', ...more });
const KINDS = {
  'Achadh': [{ w: 11, d: 8, h: 4.5, color: WHITE, roof: 'gable', table: 'Morag', porch: 1 }, house(2), byre(), house(3), { w: 7, d: 5, h: 3.5, color: TIN, roof: 'gable' }],
  'Camus': [{ w: 11, d: 8, h: 4.5, color: WHITE, roof: 'gable', table: 'Hamish', porch: 1 }, house(4), byre({ color: DARK }), { w: 9, d: 5, h: 3.5, color: TAR, roof: 'gable' }],
  'Ardmore': [{ w: 11, d: 8, h: 4.5, color: CREAM, roof: 'gable', table: 'Kirsty', porch: 1 }, house(0), house(5), byre(), { w: 7, d: 11, h: 5.5, color: STONE, roof: 'gable' }],
  'Balnain': [{ w: 10, d: 8, h: 4.5, color: WHITE, roof: 'gable', table: 'Iain', porch: 1 }, house(6), byre(), { w: 6, d: 4, h: 3, color: TIN, roof: 'gable' }],
};
const TABLES = [];
for (const [name, cx, cz, r] of HAMLETS) for (const kind of KINDS[name]) {
  const b = placeNear(cx, cz, r, kind);
  if (!b) { console.log(`  no room in ${name} for a ${kind.w} x ${kind.d} building`); continue; }
  if (!kind.table) continue;
  const sides = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([fx, fz]) => { const out = (fx ? b.w : b.d) / 2 + 2.8, x = b.x + fx * out, z = b.z + fz * out; return { x, z, fx, fz, gap: pathGap(x, z) }; })
    .filter(s => fits(s.x, s.z, 2.2, 2.2, 0.5) && !wetAt(s.x, s.z)).sort((a, c) => c.gap - a.gap);
  if (sides.length && sides[0].gap > 2.5) TABLES.push({ x: +sides[0].x.toFixed(1), z: +sides[0].z.toFixed(1), facing: +Math.atan2(sides[0].fz, -sides[0].fx).toFixed(4), name, rival: kind.table });
}
for (const b of BUILT) delete b.table;
// The crofts: a whitewashed cottage, a stone byre, and now and then a tin-roofed shed, each on its strip of ground.
let CROFTED = 0;
for (const [i, [cx, cz]] of CROFTS.entries()) {
  const set = [house(i, { porch: i % 2 }), byre(i % 3 === 0 ? { color: DARK } : {})];
  if (i % 3 === 1) set.push({ w: 5, d: 4, h: 2.8, color: TIN, roof: 'gable' });
  let n = 0;
  for (const b of set) if (placeNear(cx, cz, 24, b)) n++;
  if (n >= 2) CROFTED++;
}
// The bothies (Finn, 2026-12-21: "a bothy to sleep in"): two old stone cottages left open for anyone, at the ends of the
// estate tracks. Walked or ridden up to, their door offers the night (activities.js). [name, x, z, say]
const BOTHY_SPOTS = [
  ["Shepherd's Bothy", 100, -600, 'An old shepherd\'s cottage on the moor, kept open by the Mountain Bothies Association: a sleeping platform, a stove, a shovel and a logbook.'],
  ['Corrie Bothy', 170, 330, 'A stone howff at the mouth of Coire Mòr, the lochan below it and Sgùrr Mòr over it. Two bunks, a stove, and a candle stub on the windowsill.'],
];
const BOTHIES = [];
for (const [n, cx, cz, say] of BOTHY_SPOTS) {
  const b = placeNear(cx, cz, 40, { w: 7.5, d: 5.5, h: 3.4, color: STONE, roof: 'gable' }) ?? placeNear(cx, cz, 110, { w: 7.5, d: 5.5, h: 3.4, color: STONE, roof: 'gable' });
  if (!b) { console.log(`  no room for ${n}`); continue; }
  // The door on the side toward the nearest path.
  const sides = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([fx, fz]) => { const out = (fx ? b.w : b.d) / 2, x = b.x + fx * out, z = b.z + fz * out; return { x, z, fx, fz, gap: pathGap(x + fx * 2, z + fz * 2) }; })
    .sort((a, c) => a.gap - c.gap);
  const s = sides[0];
  BOTHIES.push({ n, x: +(s.x + s.fx * 2.2).toFixed(1), z: +(s.z + s.fz * 2.2).toFixed(1), door: [+s.x.toFixed(1), +s.z.toFixed(1)], face: [s.fx, s.fz], say, house: BUILT.indexOf(b) });
}
// Sheds by the trails: peat sheds, fank huts (where the sheep are gathered) and stalkers' huts, well apart.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && !p.park && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 600 && placed < 14; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const big = placed % 4 === 0, w = big ? 9 + rand() * 3 : 3.5 + rand() * 2, d = big ? 5 : 3 + rand() * 1.5, hyp = Math.hypot(w, d) / 2;
    if (Math.abs(x) > HALF - 40 || Math.abs(z) > HALF - 40 || pathGap(x, z) < hyp + 5 || !dryAround(x, z, hyp + 10) || !insidePoly(x, z, ISLE) || coastE(x, z) < 30) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TX, z - TZ) < 160) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70)) continue;
    const hs = [[-w / 2 - 1, 0], [w / 2 + 1, 0], [0, -4], [0, 4]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(big ? 4 : 2.4 + rand() * 0.8).toFixed(1), color: big ? STONE : [SHED, TIN, DARK, 0x5f5a50][placed % 4], roof: big || placed % 3 ? 'gable' : undefined });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const pathLine = name => PATHS.find(p => p.n === name).line;
// The woods: Caledonian pinewood on the glen's south side and round Balnain, birch down the Allt Mòr and by Loch Tarsuinn.
// Everywhere else is open: heather moor, hill grass and the machair.
// Woods: the old Caledonian pinewood up the glen and round Balnain, birch along the burns, and the Forestry's spruce
// plantations in blocks on the moor (as on every Highland estate), and oak and birch in the sheltered east coves.
const WOODS = [[-250, 175, 190, 85], [-130, 450, 170, 110], [210, -95, 90, 40], [30, 330, 90, 60],
  [-380, -230, 190, 110], [-560, -120, 90, 120], [-20, -280, 130, 80], [690, 120, 90, 170], [640, -330, 80, 110], [300, -470, 100, 70], [-330, 330, 110, 70]];
const GLEN_NEAR = nearLine(GLEN_LINE, 160);
const BURN_NEAR = nearLine(BURN_LINE, 60);
// Birch and pine shaws along three of the low trails, in patches: the moor's trails dip in and out of the trees.
const SHAWS = ['West Shore Trail', 'Moss Line', 'Achadh Moor Path'].map(n => nearLine(pathLine(n), 40));
const shaw = (x, z) => noise(x, z, 140, 74) > 0.42 && SHAWS.some(f => f(x, z).d < 28 + 14 * noise(x, z, 40, 75));
const wooded = (x, z) => shaw(x, z) || WOODS.some(([cx, cz, rx, rz]) => Math.hypot((x - cx) / rx, (z - cz) / rz) < 1 + 0.25 * (noise(x, z, 60, 71) - 0.5)) || BURN_NEAR(x, z).d < 34 + 20 * noise(x, z, 50, 72) || GLEN_NEAR(x, z).d < 70 + 60 * noise(x, z, 80, 73) && Math.hypot(x - TOWN[0], z - TOWN[1]) > 200;
const OPEN = [
  { t: 'meadow', n: 'Kilbrae', p: blob(...TOWN, 120, 70, 0.2, 40) },
  { t: 'meadow', n: 'the machair', p: blob(-560, 520, 300, 200, 0.15, 41) },
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 14, r + 10, 0.2, 60 + i) })),
  ...CROFTS.map(([x, z], i) => ({ t: 'meadow', n: 'croft', p: blob(x, z, 34, 28, 0.2, 90 + i) })),
];
(() => {
  // The moor and the hill: blobs over everything that isn't wood, the sea or the village. A few scattered pines where it meets
  // the woods (sparse), bare heather elsewhere.
  for (let gx = -HALF + 50; gx < HALF - 30; gx += 90) for (let gz = -HALF + 50; gz < HALF - 30; gz += 90) {
    const x = gx + (noise(gx, gz, 1, 91) - 0.5) * 40, z = gz + (noise(gz, gx, 1, 92) - 0.5) * 40;
    if (!insidePoly(x, z, ISLE) || wooded(x, z) || machairAt(x, z) > 0.6) continue;
    const edge = [[60, 0], [-60, 0], [0, 60], [0, -60]].some(([ox, oz]) => wooded(x + ox, z + oz));
    OPEN.push({ t: edge ? 'sparse' : 'meadow', n: hAt(x, z) > 100 ? 'the hill' : 'heather moor', p: blob(x, z, 66, 66, 0.25, 120 + OPEN.length, 12) });
  }
  // Bog: wet flats on the low moor in the north, never on a path.
  let bogs = 0;
  for (let n = 0; n < 400 && bogs < 10; n++) {
    const x = -700 + rand() * 1000, z = -720 + rand() * 520, h = hAt(x, z), g = Math.hypot(hAt(x + 10, z) - hAt(x - 10, z), hAt(x, z + 10) - hAt(x, z - 10)) / 20;
    if (g > 0.04 || wetAt(x, z) || nearPath(x, z, 30) || BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 75) || !insidePoly(x, z, ISLE) || coastE(x, z) < 60 || h < 20) continue;
    OPEN.push({ t: 'marsh', n: 'peat bog', p: blob(x, z, 18 + rand() * 14, 14 + rand() * 10, 0.3, 300 + bogs, 12) });
    bogs++;
  }
  // Gabbro: bare slabs high on the Sgurr.
  for (let x = -HALF + 6; x < HALF - 6; x += 10) for (let z = -HALF + 6; z < HALF - 6; z += 10) {
    const h = hAt(x, z), g = Math.hypot(hAt(x + 3, z) - hAt(x - 3, z), hAt(x, z + 3) - hAt(x, z - 3)) / 6;
    if (slabAt(x, z, h) > 0.5 && g < 0.9 && !wetAt(x, z)) OPEN.push({ t: 'slickrock', n: 'gabbro', p: blob(x, z, 8, 8, 0.25, OPEN.length, 8) });
  }
  // The shore: a beach of sand and shingle all round but under the cliffs.
  const ring = [...ISLE, ISLE[0]], runs = [[]];
  for (const q of resample(ring, 8)) { if (cliffAt(...q) < 0.35 && Math.hypot(q[0] - TX, q[1] - TZ) > 90) runs[runs.length - 1].push(q); else if (runs[runs.length - 1].length) runs.push([]); }
  for (const r of runs.filter(r => r.length > 4)) OPEN.push({ t: 'beach', n: machairAt(...r[Math.floor(r.length / 2)]) > 0.2 ? 'Tràigh Mhòr' : 'the shore', p: ribbon(r, 16, 0) });
})();
const TREES = [];
const BOGS = () => OPEN.filter(o => o.t === 'marsh');
const clearOf = (x, z, gap) => !wetAt(x, z) && !BOGS().some(o => insidePoly(x, z, o.p)) && !nearPath(x, z, gap) && Math.hypot(x - TX, z - TZ) > 60 && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// Granny pines: old Scots pines left standing alone on the moor's edge and in the glen; a shelter belt of sycamore by some crofts.
for (let n = 0; n < 900 && TREES.length < 140; n++) {
  const x = -900 + rand() * 1800, z = -900 + rand() * 1800;
  if (!insidePoly(x, z, ISLE) || coastE(x, z) < 50 || hAt(x, z) > 110 || machairAt(x, z) > 0.3) continue;
  const g = VALLEYS[0].near(x, z);
  if (!(g.d < 200 || wooded(x + 80, z) || wooded(x - 80, z)) || !clearOf(x, z, 5)) continue;
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.5 + rand() * 0.8).toFixed(2), 0]);
}
// A stand of old pines by each lochan, as the moor's lochans have on their islands and shores, 3 to 5 m apart.
// The stand grows out from one pine 14 to 28 m off the shore, each next one 3.5 to 5 m from one already standing.
for (const pd of LOCHANS) for (let k = 0, got = 0, stand = []; k < 80 && got < 7; k++) {
  let x, z;
  if (!stand.length) { const q = pd.poly[Math.floor(rand() * pd.poly.length)], a = rand() * 6.283, r = 14 + rand() * 14; x = q[0] + Math.cos(a) * r; z = q[1] + Math.sin(a) * r; }
  else { const t = stand[Math.floor(rand() * stand.length)], a = rand() * 6.283, r = 3.5 + rand() * 1.5; x = t[0] + Math.cos(a) * r; z = t[1] + Math.sin(a) * r; }
  if (insidePoly(x, z, pd.poly) || !clearOf(x, z, 4) || TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 3)) continue;
  stand.push([x, z]);
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.4 + rand() * 0.7).toFixed(2), 0]);
  got++;
}
// Clumps of old Scots pine out on the open moor, four to six together, 3.5 to 5 m apart: the moor's landmarks, and a hammock's two trees.
for (let n = 0, clumps = 0; n < 600 && clumps < 60; n++) {
  const x = -900 + rand() * 1800, z = -900 + rand() * 1800;
  if (!insidePoly(x, z, ISLE) || coastE(x, z) < 40 || hAt(x, z) > 170 || Math.hypot(x - TOWN[0], z - TOWN[1]) < 260 || !clearOf(x, z, 8) || wetAt(x, z)
    || TREES.some(t => Math.abs(t[0] - x) < 120 && Math.abs(t[1] - z) < 120 && Math.hypot(t[0] - x, t[1] - z) < 120)) continue;
  const stand = [[x, z]], want = 4 + Math.floor(rand() * 3);
  for (let k = 0; k < 40 && stand.length < want; k++) {
    const t = stand[Math.floor(rand() * stand.length)], a = rand() * 6.283, r = 3.5 + rand() * 1.5, q = [t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r];
    if (clearOf(...q, 4) && !wetAt(...q) && stand.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 3)) stand.push(q);
  }
  if (stand.length < 3) continue;
  for (const [tx, tz] of stand) TREES.push([+tx.toFixed(1), +tz.toFixed(1), +(1.3 + rand() * 0.8).toFixed(2), 0]);
  clumps++;
}
for (const [i, [cx, cz]] of CROFTS.entries()) if (i % 2 === 0) for (let k = -3; k <= 3; k++) {
  const x = cx - 26 + rand(), z = cz + k * 6;
  if (clearOf(x, z, 7) && !wetAt(x, z) && coastE(x, z) > 30) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.0 + rand() * 0.4).toFixed(2), 1]);
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 82,
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1) })),
  coop: COOP,
  sheds: SHEDS,
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, style })),
  bothies: BOTHIES,
  dominoes: TABLES,
  courses: [
    { name: 'Machair Links', at: [-470, 610], r: 130 },
    { name: 'Achadh Moor', at: [-250, -460], r: 120 },
  ],
  spawn: { x: -515, z: 56, heading: Math.PI / 2 },     // outside the co-op, facing east along Shore Street
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[-530, 35.5, 'behind the co-op'], [-549, 13, 'behind the church'], [-470, 10, 'behind the bonded warehouse']],
};
// ---------- sights ----------
// Things to come across, each found once by riding or walking up to it (world.SIGHTS, sightMesh.js draws them). `on` sights
// stand over a trail (a is the trail's heading, w the gap); the others stand `out` metres to one side and world.js moves each
// to the nearest clear spot.
{
  const spot = (name, f) => { const line = pathLine(name), i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { line, i, p: line[i], hd: headingAt(line, i), half: PATHS.find(q => q.n === name).w }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x: +x.toFixed(1), z: +z.toFixed(1), a, say, ...more });
  // The summits: the highest point within reach of each ridge trail.
  const top = name => { const line = pathLine(name); let best = 0; line.forEach((q, i) => { if (hAt(...q) > hAt(...line[best])) best = i; }); return best / (line.length - 1); };
  PLACES.sights = [
    put('lighthouse', 'Rubha Light', LIGHT[0], LIGHT[1], 0, 'A Stevenson lighthouse on the island\'s north-west point, 1872, white with a yellow lamp room. Automatic since 1998; the keepers\' cottages are let to birdwatchers.'),
    put('broch', 'Dùn Ardmore', BROCH[0], BROCH[1], 0, 'A broch: a round dry-stone tower two thousand years old, its double wall with a stair inside it. Half of it still stands; the other half is in the croft dykes round about.'),
    off('stones', 'Clach an Tursa', 'Machair Trail', 0.35, -1, 14, 'A ring of standing stones on the machair, eleven of them, the tallest twice your height. Nobody knows what they were for. The sheep use them for scratching.'),
    put('phonebox', 'The Kilbrae Phone Box', -500, 63, Math.PI, 'A red phone box on Shore Street, the only place in Kilbrae with a signal, for reasons no engineer has explained.'),
    off('cairn', 'Sgùrr Mòr', 'Sgùrr Mòr Ridge', top('Sgùrr Mòr Ridge'), 1, 4, 'The summit cairn of Sgùrr Mòr. On a clear day: every island in the Minch, Skye\'s Cuillin, and the ferry from Kilbrae a white speck on the sea.'),
    off('cairn', 'Beinn Ruadh', 'Ruadh Ridge', top('Ruadh Ridge'), 1, 4, 'The red hill\'s top: gabbro, rough as sandpaper, grippy as anything. The Lairig on one side, the Bealach Dubh on the other.'),
    off('signpost', 'Bealach Dubh', 'Bealach Dubh', 0.7, 1, 5, 'A fingerpost at the black pass: Kilbrae 3, Camus 1, Sgùrr Mòr by the ridge. Someone has added, in marker, "midges: yes".'),
    off('skull', 'The Stalker\'s Post', 'The Lairig', 0.45, -1, 6, 'A stag\'s skull and antlers on a post at the Lairig, put up by a stalker in 1911 and never taken down.'),
    off('wreck', 'The Morag Rose', 'Machair Trail', 0.7, 1, 30, 'A herring drifter driven ashore in the gale of 1953. The crew walked up to Ardmore for tea. Her ribs come out of the sand at low tide.'),
    off('bench', 'Tarsuinn Bench', 'Tarsuinn Shore', 0.4, -1, 5, 'A bench by Loch Tarsuinn in memory of "Hughie, who fished here and caught nothing, happily, for sixty years".'),
    off('trough', 'Tobar na Cloiche', 'Moss Line', 0.55, 1, 5, 'The well of the stone: a spring coming out of the moor into a stone trough, cold and a little peaty. Drink it.'),
    off('anchor', 'Camus Anchor', 'Camus Track', 0.12, 1, 7, 'An Admiralty anchor painted black, from a ship nobody in Camus remembers, set up by the jetty.'),
    off('table', 'Machair Picnic Table', 'Machair Trail', 0.2, -1, 6, 'A picnic table in the dunes, out of the wind if the wind is from the east, which it never is.'),
    off('signpost', 'Achadh Fingerpost', 'Achadh Track', 0.3, 1, 5, 'Kilbrae 4, the Lighthouse 3, the Shepherd\'s Bothy 2, and on the back: "Please close the gate".'),
    off('cross', 'Clach Ùrnaigh', 'Glen Brae Trail', 0.6, -1, 6, 'A cross cut in a boulder by the river, where the funerals rested on the way down the glen to the church.'),
    off('hayhut', 'The Peat Stack', 'Moor Road', 0.55, 1, 9, 'Peats cut from the bank behind it and stacked to dry, herringbone, under a tarpaulin and three tyres. They\'ll burn all winter.'),
  ];
}

// ---------- biomes ----------
// Looks only (src/biomes.js): heather moor over most of it, the pinewoods, birch down the burns, the machair's bright grass,
// and the hill grass high on the Sgurr.
const BIOMES = [
  { n: 'Heather moor', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.2, summer: [0x4f7a3a, 0x5a8040], autumn: [0xc9a030, 0xb8862a, 0xa05a2a], needles: [0x2a4a35, 0x30553a], grass: 0x7a6a50, floor: 0x5f4f38, bush: 0x6a4f5a },
  { n: 'Hill grass', x: 0, z: 0, rx: 1600, rz: 1600, edge: 0.15, lo: 105, summer: [0x4f7a3a], autumn: [0xb08a3a], grass: 0x8a8a62, floor: 0x6a6450, bush: 0x6a6a4a, tall: 0.7 },
  { n: 'Caledonian pinewood', x: -250, z: 175, rx: 240, rz: 120, edge: 0.35, needles: [0x24452f, 0x2a4f35, 0x1f3f2a], tall: 1.25, wide: 1.2, evergreen: true, summer: [0x3f6a35], floor: 0x5a4a32, grass: 0x6a7a45, bush: 0x3f5a35 },
  { n: 'Balnain pinewood', x: -130, z: 450, rx: 200, rz: 140, edge: 0.35, needles: [0x24452f, 0x2a4f35], tall: 1.2, evergreen: true, summer: [0x3f6a35], floor: 0x5a4a32, grass: 0x6a7a45, bush: 0x3f5a35 },
  { n: 'Birch burn', x: 60, z: 160, rx: 260, rz: 220, edge: 0.4, hi: 95, summer: [0x6f9a45, 0x7aa54a], autumn: [0xe0b830, 0xd8a028, 0xc89a2a], tall: 0.85, wide: 0.85, floor: 0x5f5030, grass: 0x6f8a45, bush: 0x5a7a3a },
  { n: 'Machair', x: -560, z: 520, rx: 320, rz: 220, edge: 0.3, summer: [0x5a8a3a], grass: 0x8fbf5a, floor: 0x9aa060, bush: 0x7a9a4a },
];

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const out = {
  name: 'Highland Isle', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: [...WATER.filter(w => !w.stream), ...WATER.filter(w => w.stream)].map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),   // the lochs first
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Highland Isle: made up.',
};
writeFileSync(new URL('../src/highland.js', import.meta.url), '// Generated by tools/build_highland.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/highland.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} stone bridges, ${BUILT.length} buildings (${CROFTED} crofts), ${BOTHIES.length} bothies, ${TABLES.length} dominoes tables, ${ROCKS.length} rocks, ${TREES.length} trees, ${OPEN.length} open patches`);
console.log(`highest ${(H.reduce((m, v) => Math.max(m, v), -Infinity) - shift).toFixed(0)} m over the lowest; summits: ${RIDGE.filter(r => r[2] > 180).map(r => hAt(r[0], r[1]).toFixed(0)).join(', ')} m`);
