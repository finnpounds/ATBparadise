// Builds src/fourwinds.js: Four Winds, a made-up 3 km square with a little college town in the middle and a
// different country off each side of it. Run from the game folder:  node tools/build_fourwinds.mjs  (about a minute)
// Same kind of data as tools/build_bridges.mjs writes, and the same machinery (copied from it: noise, shapes,
// the path router, covered bridges, jumps, rollers, gardens). Everything comes from fixed seeds, so a rerun
// gives the same world.
//
// The idea (Finn, 2026-12-20: "a charming little city in the middle ... Harvard Square ... to the north some cool
// mountains ... a gondola, some chairlifts, cool bike park, Whistler type stuff ... Innsbruck ... to the south really
// fun, flowy, undulating slick rock riding. To the east ... New England and Japan, chill, rolling ... covered bridges
// ... lakes ... to the west ... San Francisco ... coastal ... rolling hills with fire roads that go up ... the ocean and
// the shore. Bridge off to some chill little islands ... a little boat you can take out there ... high alpine lakes").
//   Hollis Square: brick shops round a crossroads, a college hall with a clock tower, a common.
//   North, the Nordkette: mountains straight up from the edge of town, 400 m and more. The Hollis Gondola goes up
//     from town to the Alm, two chairlifts go higher, the bike park comes down under the gondola, and two
//     alpine lakes (Grünsee and Blausee) sit in cirques up high. Obergrat is a village of chalets on a shelf.
//   South, the Slickrock: smooth domes and whalebacks of bare sandstone, rock trails painted with dashes,
//     junipers, and the Hidden Oasis, a spring-fed pool with cottonwoods. Redrock is its trading post.
//   East, Momiji: rolling hills, the Sakura River with covered bridges, Kasumi Lake and Lily Pond, cherry
//     trees along the water (they flower in spring, seasons.js), tea houses at Momiji Corners.
//   West, the Headlands: grassy coastal hills with fire roads up Fog Ridge and Bald Knob, oaks in the
//     hollows, bluffs and beaches along the ocean. The Headlands Bridge goes out to Mango Cay, an island of
//     palms; a ferry (MAP.places.ferries) runs from Driftwood harbour to Driftwood Cay.
//   The Sakura River comes down from the mountains in the north-east, swings west under the town (the
//     Charles of this place) and reaches the sea at Driftwood.
import { writeFileSync } from 'fs';
import { bikePark, zigzag, dice, openHairpins } from './bikepark.mjs';

const SIZE = 3000, HALF = SIZE / 2, CELL = 2, COLS = SIZE / CELL + 1, BASE = 20;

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
let seed = 2026;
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
  let s = 0, start = 0, k = 0;
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if ((s - from >= (k + 1) * POOL && s > from) || i === pts.length - 1) {
      if (s > from) out.push({ seg: pts.slice(start, i + 1), level: bed(s) + 0.7, s0: Math.max(from, s - POOL), s1: s });
      start = i; k++;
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
// Heights are metres above the sea. The town sits about 20 m up on the valley floor.
// Gentler than it was first made (Finn, 2026-12-20: "dial down the steepness overall of everything. Like, still have some fun, like,
// steep sections you can skid down ... but some of the hills are just too steep"; "the islands are also like way too steep"): the range
// is about three quarters as tall, the hills and the slickrock's domes about two thirds, the islands low with a level beach all round.
const SEA = 0.5;
// A line that runs north-south, read as its x at a given z.
const xLine = line => { const zs = line.map(p => p[1]), xs = line.map(p => p[0]); return z => { let k = 0; while (k < zs.length - 2 && zs[k + 1] < z) k++; const u = clamp((z - zs[k]) / (zs[k + 1] - zs[k])); return xs[k] + (xs[k + 1] - xs[k]) * u; }; };
// The coast, north to south: land east of it, the ocean west. A headland at the bridge, a harbour at Driftwood.
const COAST = meander([[-1190, -1510], [-1160, -1200], [-1120, -950], [-1150, -700], [-1130, -480], [-1185, -340], [-1120, -200], [-1080, -20],
  [-1060, 150], [-1020, 300], [-1000, 420], [-1050, 540], [-1120, 720], [-1100, 920], [-1150, 1150], [-1185, 1510]], 14, 81);
const COAST_X = xLine(COAST);
// Bluffs where this is high, beaches where it is low; none where the Headlands Bridge leaves the shore (it would start 50 m up).
const bluff = z => sstep((noise(0, z, 220, 82) - 0.5) / 0.14) * (1 - Math.exp(-(((z + 336) / 90) ** 2)));
const ridged = (x, z, scale, sd, oct = 4) => 1 - Math.abs(2 * fbm(x, z, scale, sd, oct) - 1);
// The Nordkette: [x, z, height, radius] peaks over a range that rises from the north edge of town.
const PEAKS = [[-80, -1270, 150, 300], [520, -1180, 120, 260], [-680, -1120, 110, 260], [1050, -1180, 90, 250], [-1080, -1150, 70, 230]];
const north = z => sstep((-z - 300) / 700);
const east = x => sstep((x - 300) / 350), west = x => sstep((-x - 300) / 380), south = z => sstep((z - 470) / 260);
// The Headlands' named hills: Fog Ridge, Bald Knob and a lesser one by town.
const WHILLS = [[-760, -270, 70, 260], [-800, 660, 60, 240]];
// The Nordkette climbs in rows (Finn, 2026-12-20: "rows of rolling building mountains, kind of like a big like ski hill almost, but
// with lifts connecting all the stuff"): east-west swells 300 m apart, each a pitch to climb (or take a chair up) and a bench or a
// hollow behind it, where the lakes, huts and balcony trails are. 0 in a hollow, 1 on a crest; the rows wander and come and go.
const rowsAt = (x, z) => (0.5 - 0.5 * Math.cos((-(z + 90 * (fbm(x, z, 520, 21, 2) - 0.5)) - 450) / 300 * 2 * Math.PI)) * (0.45 + 0.9 * noise(x, z, 430, 22));
// The Slickrock's mesas: flat tops with cliffs all round, standing over the trails. [x, z, rx, rz, metres over the land, seed]
const MESAS = [[420, 1235, 80, 55, 16, 84], [-60, 1130, 70, 48, 14, 85], [725, 940, 56, 42, 13, 86], [560, 1405, 62, 40, 17, 87], [-330, 1215, 54, 40, 12, 88]]
  .map(([x, z, rx, rz, up, sd]) => ({ c: [x, z], up, poly: blob(x, z, rx, rz, 0.18, sd, 40), r: Math.max(rx, rz) * 1.3 + 20 }));
function valley(x, z) {
  let h = 18 + 8 * (fbm(x, z, 300, 1) - 0.5) + 3 * (noise(x, z, 60, 2) - 0.5);
  const n = north(z), e = east(x) * (1 - n), w = west(x), s = south(z) * (1 - n);
  // The foothills, between the town's flat ground and each country: long easy swells (Finn: "more rolling and scenic and sort of
  // chill, almost kind of like the south of France").
  // Not along the Sakura or the Grünbach, whose banks they would make too steep for a road to come down to a bridge.
  h += 8 * (fbm(x, z, 230, 23, 2) - 0.5) * sstep((Math.hypot(x, z) - 190) / 160) * (1 - sstep((Math.hypot(x, z) - 520) / 200)) * sstep((Math.abs(z - 325) - 50) / 110) * sstep((Math.abs(x + 300) - 40) / 90);
  // North: a big range in rows, craggy along its ridges, with the peaks on top.
  if (n > 0) {
    let m = 105 + 70 * ridged(x, z, 360, 5) + 34 * rowsAt(x, z);
    for (const [px, pz, top, r] of PEAKS) m += 0.8 * top * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r));
    h += n * m + n * n * 10 * (ridged(x, z, 90, 6, 3) - 0.5);
  }
  // East: rolling hills.
  h += e * (10 + 20 * (fbm(x, z, 230, 7) - 0.5) + 5 * (noise(x, z, 80, 8) - 0.5));
  // South: smooth domes and whalebacks of sandstone (no small bumps: slickrock is smooth).
  h += s * (20 + 34 * (fbm(x, z, 380, 9, 3) - 0.35) + 9 * (noise(x, z, 95, 10) - 0.5) + 6 * ridged(x, z, 160, 11, 2));
  // West: grassy hills, rising to Fog Ridge and Bald Knob.
  if (w > 0) {
    let m = 20 + 30 * ridged(x, z, 280, 12, 3);
    for (const [hx, hz, top, r] of WHILLS) m += top * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (r * r));
    h += w * (1 - n * 0.5) * m;
  }
  // The mesas: the land inside one is lifted to a level top, the cliff 9 m wide.
  if (MESAS.on) for (const m of MESAS) if (Math.hypot(x - m.c[0], z - m.c[1]) < m.r && insidePoly(x, z, m.poly)) {
    const t = sstep(edgeDist(x, z, m.poly) / 9);
    h += t * (m.up + (m.base - h) * 0.85);
  }
  return h;
}
for (const m of MESAS) m.base = valley(...m.c);
MESAS.on = true;
// The lakes sit in basins: the land within 110 m of the shore is eased to just above the water.
const lake = (n, cx, cz, rx, rz, amp, sd) => {
  const poly = blob(cx, cz, rx, rz, amp, sd, 48), xs = poly.map(p => p[0]), zs = poly.map(p => p[1]);
  return { n, c: [cx, cz], poly, lo: [Math.min(...xs), Math.min(...zs)], hi: [Math.max(...xs), Math.max(...zs)], level: 0 };
};
const GRUEN = lake('Grünsee', -150, -1040, 72, 50, 0.2, 31);
const BLAU = lake('Blausee', 470, -1060, 56, 42, 0.2, 32);
const KASUMI = lake('Kasumi Lake', 690, -440, 135, 80, 0.2, 33);
const LILY = lake('Lily Pond', 1160, 720, 78, 58, 0.22, 34);
const OASIS = lake('Hidden Oasis', -520, 1160, 40, 30, 0.15, 35);
// Two more high lakes (Finn: "high alpine lakes"): Spiegelsee under the west end of the Grat, Murmelsee on a bench over Momiji.
const SPIEGEL = lake('Spiegelsee', -420, -1050, 46, 34, 0.2, 131);
const MURMEL = lake('Murmelsee', 1150, -1040, 50, 38, 0.2, 132);
const LAKES = [GRUEN, BLAU, KASUMI, LILY, OASIS, SPIEGEL, MURMEL];
for (const lk of LAKES) lk.level = valley(...lk.c) - (lk === OASIS ? 4 : 0.5);
function flatten(h, x, z, lk) {
  if (x < lk.lo[0] - 110 || x > lk.hi[0] + 110 || z < lk.lo[1] - 110 || z > lk.hi[1] + 110) return h;
  const t = insidePoly(x, z, lk.poly) ? 0 : sstep(edgeDist(x, z, lk.poly) / (lk === OASIS ? 45 : 110));
  return lk.level + 0.8 + (h - lk.level - 0.8) * t;
}
// The islands: Mango Cay (out over the Headlands Bridge) and Driftwood Cay (by the ferry).
const MANGO = blob(-1345, -335, 82, 112, 0.18, 36, 48), DRIFT = blob(-1355, 610, 72, 88, 0.2, 37, 48);
const ISLANDS = [MANGO, DRIFT];
// Shiosai Bay (Finn: "on the east coast ... more like the Japan shoreline, like with, you know, nice beaches"): the sea comes in
// at the east edge below Momiji. 30 m of level sand all round it, then the land rises easily over 190 m.
const BAY = blob(1500, 430, 150, 190, 0.12, 83, 48).map(([x, z]) => [Math.min(x, HALF + 2), z]);
function land(x, z) {
  let h = valley(x, z);
  if (x > 1080 && z > 0 && z < 880) {
    if (insidePoly(x, z, BAY)) h = SEA + 1.2;
    else { const e = edgeDist(x, z, BAY); if (e < 220) h = SEA + 1.2 + (h - SEA - 1.2) * sstep((e - 30) / 190); }
  }
  for (const lk of LAKES) h = flatten(h, x, z, lk);
  // Down to the sea: bluffs drop in 25 m, beaches shelve over 110.
  const d = x - COAST_X(z), b = bluff(z);
  if (d < 140) h = SEA + 1.2 + (h - SEA - 1.2) * sstep(d / (110 - 85 * b)) + (d < 0 ? d * 0.08 - 1.5 : 0);
  // A cove where the Headlands Bridge leaves the shore, so it starts 10 m over the sea, not 50.
  const cove = Math.exp(-(((z + 336) / 75) ** 2)) * (1 - sstep((d - 160) / 140));
  if (cove > 0.01) h += (Math.min(h, SEA + 9 + Math.max(0, d - 35) * 0.14) - h) * cove;
  for (const isle of ISLANDS) if (insidePoly(x, z, isle)) h = Math.max(h, SEA + 1.2 + 3.6 * sstep((edgeDist(x, z, isle) - 22) / 55) * (0.7 + 0.6 * noise(x, z, 40, 38)));   // 22 m of level beach, then a rise you hardly notice (Finn: "flatter, beachier, more chill")
  return h;
}

// ---------- water ----------
// The Sakura River: down from the mountains in the north-east, south through Momiji, then west under the town
// to the sea at Driftwood. Two mountain brooks feed it: the Grünbach from Grünsee, the Kasumi outlet.
const RIVER = meander([[960, -1080], [990, -820], [930, -560], [1010, -300], [1060, -60], [990, 170], [790, 290], [500, 330], [200, 318],
  [-100, 340], [-400, 328], [-700, 362], [-880, 400], [-990, 430], [-1060, 440]], 18, 70);
const GRUENBACH = meander([[-130, -985], [-90, -880], [-60, -720], [-120, -560], [-220, -420], [-300, -280], [-310, -100], [-300, 100], [-290, 324]], 8, 71);
const OUTLET = meander([[800, -385], [880, -330], [960, -300], [1008, -295]], 5, 72);
function bedOf(line, end) {
  const pts = resample(line, 4), out = [];
  const top = land(...pts[0]) - 2;
  let lo = Infinity;
  pts.forEach((p, i) => { const t = i / (pts.length - 1); lo = Math.min(lo, land(...p) - 2.5, top + (end - top) * t); out.push(Math.max(end, lo)); });
  return s => out[Math.min(out.length - 1, Math.max(0, Math.round(s / 4)))];
}
const riverBed = bedOf(RIVER, SEA - 0.6), riverLen = lengthOf(RIVER);
const riverAt = (x, z) => riverBed(polyDist(x, z, RIVER).s);
const NEAR = new Map([[RIVER, nearLine(RIVER, 115)], [GRUENBACH, nearLine(GRUENBACH, 40)], [OUTLET, nearLine(OUTLET, 32)]]);
const gruenBed = bedOf(GRUENBACH, riverAt(...GRUENBACH[GRUENBACH.length - 1]) + 0.2);
const outletBed = bedOf(OUTLET, riverAt(...OUTLET[OUTLET.length - 1]) + 0.2);

const H = new Float32Array(COLS * COLS);
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF;
  let h = land(x, z);
  for (const [line, bed, wide, power] of [[RIVER, riverBed, 70, 2], [GRUENBACH, gruenBed, 22, 1.3], [OUTLET, outletBed, 18, 1.5]]) {
    const c = NEAR.get(line)(x, z);
    if (c.d < wide * 1.6) {
      const floor = bed(c.s) + 1.1 + (c.d / wide) ** power * 6, head = line === RIVER ? sstep(c.s / 80) : 1;
      h = Math.min(h, h + (floor - h) * head * (1 - sstep(c.d / (wide * 1.6))));
    }
  }
  H[j * COLS + i] = h;
}
function carve(poly, depth, bank, bankMin) {
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const [x, z] of poly) { lo = [Math.min(lo[0], x), Math.min(lo[1], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], z)]; }
  for (let j = Math.max(0, Math.floor((lo[1] - bank - 2 + HALF) / CELL)); j <= Math.min(COLS - 1, Math.ceil((hi[1] + bank + 2 + HALF) / CELL)); j++) {
    for (let i = Math.max(0, Math.floor((lo[0] - bank - 2 + HALF) / CELL)); i <= Math.min(COLS - 1, Math.ceil((hi[0] + bank + 2 + HALF) / CELL)); i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
      if (insidePoly(x, z, poly)) H[k] = Math.min(H[k], depth(x, z));
      else if (bank && edgeDist(x, z, poly) < bank) H[k] = Math.max(H[k], bankMin);
    }
  }
}
const WATER = [];
// The ocean: from the coast out to the west edge, round the islands (each joined on by a seam of no width).
const OCEAN = (() => {
  const shore = resample(COAST, 12).map(([x, z]) => [x, clamp(z, -HALF - 2, HALF + 2)]);
  // Down the coast to the south-west corner, then back up the west edge, dipping round each island on the way.
  const visits = ISLANDS.map(isle => {
    const k = isle.reduce((b, p, i) => p[0] < isle[b][0] ? i : b, 0), e = [-HALF - 2, isle[k][1]];
    return [e, ...isle.slice(k), ...isle.slice(0, k + 1), e];
  }).sort((a, b) => b[0][1] - a[0][1]);
  return [[-HALF - 2, -HALF - 2], ...shore, [-HALF - 2, HALF + 2], ...visits.flat()];
})();
const OCEAN_LEVEL = SEA;
for (const [line, bed, len, name, half, from] of [[RIVER, riverBed, riverLen, 'Sakura River', 7, 0], [GRUENBACH, gruenBed, lengthOf(GRUENBACH), 'Grünbach', 2.4, 20], [OUTLET, outletBed, lengthOf(OUTLET), 'Kasumi Outlet', 2.2, 16]]) {
  for (const p of pools(line, bed, len, from)) {
    if (p.level < OCEAN_LEVEL + 0.3) continue;                // the last of the river is the sea's
    const poly = ribbon(p.seg, half);
    WATER.push({ n: name, y: +p.level.toFixed(2), poly, stream: true });
    carve(poly, () => p.level - 0.9, 1.5, p.level + 0.25);
  }
}
for (const lk of LAKES) {
  carve(lk.poly, (x, z) => lk.level - 0.5 - (lk === OASIS ? 2 : 3) * sstep(edgeDist(x, z, lk.poly) / 30), 3, lk.level + 0.3);
  WATER.push({ n: lk.n, y: +lk.level.toFixed(2), poly: lk.poly, deep: true });
}
carve(OCEAN, (x, z) => OCEAN_LEVEL - 0.6 - 7 * sstep((COAST_X(z) - x) / 90), 0, 0);
WATER.push({ n: 'the Bay', y: OCEAN_LEVEL, poly: OCEAN, deep: true });
carve(BAY, (x, z) => OCEAN_LEVEL - 0.6 - 5 * sstep(edgeDist(x, z, BAY) / 70), 0, 0);
WATER.push({ n: 'Shiosai Bay', y: OCEAN_LEVEL, poly: BAY, deep: true });
// Quarries (Finn: "Add some like quarries and stuff"), as Covered Bridge Country has them. Ishikiri Quarry: granite, flooded nine
// metres below its rim, with a ramp of spoil down to the water on its north side. The Bench Cut: dry, cut down in four benches
// 3.5 m high and 10 m deep; the Gooseneck rides down through it.
const QUARRY = [830, -690], QPIT = blob(...QUARRY, 55, 40, 0.15, 25, 48);
const QRIM = Math.min(...QPIT.map(p => land(...p))), QLEVEL = QRIM - 9;
carve(QPIT, () => QLEVEL - 1.5, 0, 0);
const BENCH = [1000, 930], BPIT = blob(...BENCH, 72, 52, 0.12, 26, 48);
const BRIM = Math.min(...BPIT.map(p => land(...p)));
for (let j = 0; j < COLS; j++) for (let i = 0; i < COLS; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * COLS + i;
  if (Math.abs(x - QUARRY[0]) < 130 && Math.abs(z - QUARRY[1]) < 130 && !insidePoly(x, z, QPIT)) {
    const e = edgeDist(x, z, QPIT);
    if (e < 14) H[k] = Math.max(H[k], QRIM + 0.5 - e * 0.05);
    const ramp = 1 - sstep((Math.abs(x - (QUARRY[0] - 8)) - 7) / 6);
    if (ramp > 0 && z < QUARRY[1] - 18 && e < 48) H[k] = H[k] + (QLEVEL + 0.4 + e * 0.2 - H[k]) * ramp;
  }
  if (Math.abs(x - BENCH[0]) < 120 && Math.abs(z - BENCH[1]) < 110) {
    const e = edgeDist(x, z, BPIT);
    if (insidePoly(x, z, BPIT)) H[k] = BRIM - 0.5 - 3.5 * Math.min(4, Math.floor(e / 10) + sstep((e % 10 - 8) / 2));
    else if (e < 12) H[k] = BRIM + 0.2 - e * 0.03;
  }
}
WATER.push({ n: 'Ishikiri Quarry', y: +QLEVEL.toFixed(2), poly: QPIT, deep: true });

const along2 = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const hAt = (x, z) => {
  const fx = clamp((x + HALF) / CELL, 0, COLS - 1.001), fz = clamp((z + HALF) / CELL, 0, COLS - 1.001), i = Math.floor(fx), j = Math.floor(fz), ax = fx - i, az = fz - j, k = j * COLS + i;
  return (H[k] * (1 - ax) + H[k + 1] * ax) * (1 - az) + (H[k + COLS] * (1 - ax) + H[k + COLS + 1] * ax) * az;
};
const WET = new Uint8Array(COLS * COLS);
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
const wetAt = (x, z) => WET[Math.round(clamp((z + HALF) / CELL, 0, COLS - 1)) * COLS + Math.round(clamp((x + HALF) / CELL, 0, COLS - 1))];

// ---------- level ground for the town and the hamlets ----------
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
const TOWN = [0, 0];
const HAMLETS = [['Obergrat', -430, -800, 46], ['Momiji Corners', 860, 80, 44], ['Redrock', 130, 860, 42], ['Driftwood', -960, 250, 40], ['Mango Cay', -1345, -335, 26], ['Alm', 60, -925, 26], ['Shiosai', 1300, 250, 30]];
plot(...TOWN, 130);
for (const [, x, z, r] of HAMLETS) plot(x, z, r + 6);
// ---------- paths ----------
// Routed on a 4 m grid. A step costs its length, more the steeper it is past the path's grade,
// much more through water, and a little more right beside a path already laid (so paths don't
// double up). Sixteen directions, so lines aren't all at 45 degrees, and turning costs too: a
// hairpin is dear, so a path up a steep slope makes a few long switchbacks rather than many short zigzags.
const RC = 4, RN = SIZE / RC + 1;
const used = new Uint8Array(RN * RN);            // 1 within a few metres of a laid path
const MOVES = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if ((di || dj) && (Math.abs(di) < 2 && Math.abs(dj) < 2 || Math.abs(di) + Math.abs(dj) === 3)) MOVES.push([di, dj, Math.hypot(di, dj) * RC, Math.atan2(di, dj)]);
const D = MOVES.length;
const TURN = MOVES.map(a => MOVES.map(b => { const t = Math.abs(((a[3] - b[3] + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t < 0.01 ? 0 : t < 0.5 ? 0.6 : t < 0.9 ? 2.5 : t < 1.7 ? 9 : t < 2.4 ? 22 : Infinity; }));
// The river and the brooks are laid as pools end to end, and where two pools meet there is a sliver the water grid calls dry.
// Paths used to find those and cross there for nothing (the Canyon Road went 170 m out of its way to one). To the router a stream
// is wet all along its line.
const seam = (x, z) => NEAR.get(RIVER)(x, z).d < 7 || NEAR.get(GRUENBACH)(x, z).d < 2.4 || NEAR.get(OUTLET)(x, z).d < 2.2 ? 1 : 0;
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
        const wet = wetAt((x + nx) / 2, (z + nz) / 2) || wetAt(nx, nz) || seam(nx, nz);
        if (wet && !water) c += len * (ford && wet === 1 ? 12 : 400);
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
      const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, h = hAt(x, z), wet = wetAt(x, z) || seam(x, z);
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
// grade it tries to stay under; via: the places it must pass. wiggle: metres of sway either side for
// singletrack. pace: sprint par speed in m/s. rollers: pump rollers on its straight, level stretches.
// A loop round a lake or pit, `out` metres back from its edge.
const ringAround = (poly, c, out) => resample(chaikin([...poly, poly[0]].map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + out / d), c[1] + (z - c[1]) * (1 + out / d)]; }), 2), 3);
// The lifts. The Hollis Gondola goes from the north edge of town up to the Alm; from the Alm the Nordspitz Chair goes
// on up to the top of the range, and the Ostgrat Chair climbs from the Alm Road to the ridge over Blausee.
const GOND_BOTTOM = [70, -255], GOND_TOP = [62, -880];
const NORD_BOTTOM = [150, -960], NORD_TOP = [-40, -1270];
const OST_BOTTOM = [640, -720], OST_TOP = [560, -1130];
// More lifts (Finn, 2026-12-20: "add more like lifts and things, ski lifts with mid-load stations ... going up any big climb with
// switchbacks. Because like just climbing the switchbacks is not super fun gameplay"): a chair beside each long road or fire road
// climb. A `mid` station is a place on the line where you can also get on (the Höhenweg crosses both lines that have one).
const MORE_LIFTS = [
  { name: 'Obergrat Chair', from: [-300, -352], to: [-422, -776], mid: [-379, -622], top: 'Obergrat' },              // beside Alpine Road's hairpins
  { name: 'Kasumi Chair', from: [706, -552], to: [643.3, -711.6], top: 'the Ostgrat Chair' },                        // Momiji up the Alm Road, set down at the Ostgrat Chair
  { name: 'Fog Ridge Chair', from: [-472, 8], to: [-750, -262], top: 'Fog Ridge' },                                  // the Coast Road up to Fog Ridge
  { name: 'Bald Knob Chair', from: [-880, 345], to: [-803, 650], top: 'Bald Knob' },                                 // the Coast Road up to Bald Knob
  // Lifts that join the rows up (Finn, 2026-12-20: "lots of ski lifts ... lifts connecting all the stuff").
  { name: 'Spiegelsee Chair', from: [-455, -806], to: [-445, -984], top: 'Spiegelsee' },                          // Obergrat up to the lake
  { name: 'Westgrat Chair', from: [-478, -1088], to: [-585, -1200], top: 'the Grat' },            // the lake up to the Grat
  { name: 'Sakura Chair', from: [1215, -515], to: [1160, -976], top: 'Murmelsee' },                                  // Momiji's birch flats up to Murmelsee
  { name: 'Murmel Chair', from: [1096, -1086], to: [985, -1200], top: 'the east end of the Grat' },                 // Murmelsee up to the Grat
];
const GOND_MID = [66, -560];
// More lifts (Finn, 2026-12-20: "more chairlifts for hills, maybe chairlifts, gondolas, etc."), each from a path at the foot of a
// big climb to a path at its top. Kept out of MORE_LIFTS, whose ends the paths and rocks keep clear of. `late`: nothing else on the
// map is laid round them (no meadow ribbon here), so no stash, sprint or tree moved; world.js clears the trees under their lines
// once everything is placed (clearLiftLines).
const LATE_LIFTS = [
  { name: 'Coast Gondola', from: [-1081, -567], to: [-815, -1201], kind: 'gondola', top: 'Obergrat', late: true },   // the Coastal Trail up to the Obergrat Trail
  { name: 'Mesa Chair', from: [-1098, 849], to: [-712, 1175], top: 'the mesas', late: true },                       // the Bluff Trail up to Mesa Road
  // T-bars and bike lifts (Finn, 2026-12-20: "make more of them around hills, and things like them. bike elevators and stuff ...
  // short T-bars"). Found by a search for a path at the foot of a slope of 12 to 32% and a path 25 m or more above it, 110 to
  // 330 m off in a straight line over dry, steadily rising ground, the way round by the paths at least twice as long, away from
  // the other lifts, the bridges, halts, launches and sights. A T-bar pulls you up on the bike; a bike lift (after Trondheim's
  // Trampe) is a rail in a steep road with a foot plate that pushes you up it, found the same way on straight, steep roads.
  { name: 'Headlands T-bar', from: [-987, -327], to: [-956, -643], kind: 'tbar', top: 'the Coastal Trail', late: true },     // Headlands Road up to the Coastal Trail
  { name: 'Wasserfall T-bar', from: [1351, -448], to: [1319, -772], kind: 'tbar', top: 'the East Ridge Trail', late: true },  // the Wasserfall up to the East Ridge
  { name: 'Juniper T-bar', from: [-468, 605], to: [-784, 688], kind: 'tbar', top: 'the Knob Trail', late: true },             // Juniper Flow up to the Knob Trail
  { name: 'Tea Garden T-bar', from: [1429, 616], to: [1340, 829], kind: 'tbar', top: 'the Tea Garden Trail', late: true },    // Pine Beach up to the tea gardens
  { name: 'Sea Lion T-bar', from: [-1086, 1148], to: [-962, 1014], kind: 'tbar', top: 'the Bluff Trail', late: true },        // Sea Lion Point up to the Bluff Trail
  { name: 'Föhn T-bar', from: [-404, -202], to: [-698, -326], kind: 'tbar', top: 'Poppy Ridge', late: true },                 // the Föhn Trail up to Poppy Ridge
  { name: 'Bald Knob Bike Lift', from: [-919, 474], to: [-809, 472], kind: 'cable', top: 'the top of the steep bit', late: true },   // the steepest of the Bald Knob Fire Road, 18%
  { name: 'Headlands Bike Lift', from: [-1049, -144], to: [-1016, -73], kind: 'cable', top: 'the top of the hill', late: true },     // Headlands Road's steep pitch, 14%
];
// The Headlands Bridge: from the headland out to Mango Cay. The ferry: Driftwood harbour to Driftwood Cay.
const SPAN_A = [-1140, -336], SPAN_B = [-1272, -336];
const FERRY_A = [-1030, 552], FERRY_B = [-1290, 600];
const ringIn = (poly, c, inset) => resample(chaikin([...poly, poly[0]].map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 - inset / d), c[1] + (z - c[1]) * (1 - inset / d)]; }), 2), 3);
const centre = poly => [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
// The path along the back of Shiosai Bay's beach, 14 m up the sand from the water, and the rim of the flooded quarry (all but
// the north side, where the ramp goes down).
const BEACH_PATH = resample(chaikin(BAY.filter(([x]) => x < 1470).map(([x, z]) => { const d = Math.hypot(x - 1500, z - 430); return [1500 + (x - 1500) * (1 + 14 / d), 430 + (z - 430) * (1 + 14 / d)]; }).sort((a, b) => a[1] - b[1]), 2), 3);
const QUARRY_RIM = (() => {
  const c = QUARRY, ring = QPIT.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [c[0] + (x - c[0]) * (1 + 8 / d), c[1] + (z - c[1]) * (1 + 8 / d)]; });
  const a = p => (Math.atan2(p[1] - c[1], p[0] - c[0]) + 2 * Math.PI + Math.PI / 2) % (2 * Math.PI);   // 0 at due north, clockwise
  return resample(chaikin(ring.filter(p => a(p) > 0.55 && a(p) < 2 * Math.PI - 0.55).sort((p, q) => a(p) - a(q)), 2), 3);
})();
const PATHS_SPEC = [
  // Hollis Square: College Avenue east-west, Church Street north-south, two lanes off at angles.
  { n: 'College Avenue', k: 'road', w: 3.4, g: 0.06, via: [[-240, 0], [0, 0], [240, 0]], straight: true },
  { n: 'Church Street', k: 'road', w: 3.2, g: 0.06, via: [[0, -200], [0, 0], [0, 190]], straight: true },
  { n: 'Brattle Lane', k: 'road', w: 2.8, g: 0.06, via: [[-110, 0], [-230, -120]], straight: true },
  { n: 'Garden Street', k: 'road', w: 2.8, g: 0.06, via: [[110, 0], [230, -120]], straight: true },
  { n: 'Gondola Way', k: 'road', w: 2.8, g: 0.06, via: [[0, -200], [70, -248]] },
  // Out of town, a road to each country.
  { n: 'Alpine Road', k: 'road', w: 3.0, g: 0.085, via: [[-230, -120], [-260, -380], [-330, -620], [-430, -790]], pace: 6 },
  { n: 'East Road', k: 'road', w: 3.0, g: 0.07, via: [[240, 0], [550, 40], [860, 80], [1200, 60], [1480, 80]] },
  { n: 'Canyon Road', k: 'road', w: 3.0, g: 0.07, via: [[0, 190], [10, 430], [60, 650], [130, 850]] },
  { n: 'Coast Road', k: 'road', w: 3.0, g: 0.07, via: [[-240, 0], [-550, 60], [-800, 170], [-960, 250]] },
  { n: 'Headlands Road', k: 'road', w: 3.0, g: 0.08, via: [[-960, 250], [-1010, 60], [-1050, -150], [SPAN_A[0] + 30, SPAN_A[1]], SPAN_A] },
  { n: 'Harbour Road', k: 'road', w: 2.8, g: 0.07, via: [[-960, 250], [-990, 400], [-1010, 520], FERRY_A] },
  // North: the Nordkette.
  { n: 'Nordspitz Spur', k: 'gravel', w: 2.0, g: 0.12, via: [GOND_TOP, NORD_BOTTOM] },
  { n: 'Hut Road', k: 'gravel', w: 2.2, g: 0.1, via: [[-430, -790], [-330, -930], [-170, -960], GOND_TOP], pace: 6 },
  { n: 'Alm Road', k: 'gravel', w: 2.2, g: 0.1, via: [GOND_TOP, [300, -850], OST_BOTTOM, [700, -560]], pace: 7 },
  { n: 'Grat Trail', k: 'dirt', w: 1.0, g: 0.2, via: [[-860, -1215], [-570, -1205], NORD_TOP, [250, -1250], OST_TOP, [900, -1230]], wiggle: 2, pace: 7, gardens: true },
  { n: 'Summit Descent', steep: true, k: 'dirt', w: 1.0, g: 0.22, via: [NORD_TOP, [-180, -1160], [-150, -1110]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Grünsee Loop', k: 'dirt', w: 1.0, g: 0.2, line: ringAround(GRUEN.poly, GRUEN.c, 22), pace: 7 },
  { n: 'Blausee Loop', k: 'dirt', w: 1.0, g: 0.2, line: ringAround(BLAU.poly, BLAU.c, 20) },
  { n: 'Larch Trail', k: 'dirt', w: 1.0, g: 0.18, via: [OST_TOP, [500, -1000], [330, -880]], wiggle: 2, pace: 8 },
  { n: 'Obergrat Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[-430, -790], [-640, -960], [-860, -1215]], wiggle: 2, pace: 7.5, gardens: true },
  { n: 'Föhn Trail', k: 'dirt', w: 1.1, g: 0.16, via: [[-430, -790], [-560, -600], [-520, -400], [-380, -250], [-230, -120]], wiggle: 2.5, ford: true, pace: 8.5, rollers: true },
  { n: 'Grünbach Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[-170, -960], [-120, -800], [-150, -600], [-260, -420], [-310, -220], [-240, -125]], wiggle: 2, ford: true, pace: 8 },
  // East: Momiji.
  { n: 'Kasumi Lake Road', k: 'gravel', w: 2.2, g: 0.08, via: [[860, 80], [790, -150], [700, -330]] },
  { n: 'Kasumi Lake Loop', k: 'dirt', w: 1.0, g: 0.16, line: ringAround(KASUMI.poly, KASUMI.c, 26), pace: 8 },
  { n: 'Momiji Lane', k: 'gravel', w: 2.2, g: 0.08, via: [[860, 80], [1000, 300], [1110, 600], [1300, 900]] },
  { n: 'Lily Pond Loop', k: 'dirt', w: 1.0, g: 0.18, line: ringAround(LILY.poly, LILY.c, 20) },
  { n: 'Sakura Riverwalk', k: 'dirt', w: 1.2, g: 0.12, via: [[1050, -320], [1100, -60], [1040, 180], [820, 250], [520, 290], [240, 278], [0, 280]], wiggle: 2, ford: true, pace: 8.5, rollers: true },
  { n: 'Bamboo Loop', k: 'dirt', w: 1.0, g: 0.15, via: [[550, 40], [620, -140], [900, -200], [1250, -120], [1350, 200], [1200, 380], [1000, 300]], wiggle: 2.5, ford: true, pace: 8, rollers: true },
  { n: 'Tea Garden Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[1110, 600], [1350, 800], [1300, 1100], [1000, 1050], [880, 760], [1000, 300]], wiggle: 2.5, ford: true, pace: 7.5 },
  { n: 'East Ridge Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[1250, -120], [1230, -500], [1080, -800], [900, -1230]], wiggle: 2, ford: true, pace: 7, gardens: true },
  // South: the Slickrock.
  { n: 'Mesa Road', k: 'gravel', w: 2.2, g: 0.09, via: [[130, 850], [-150, 950], [-470, 1100], [-800, 1250]], pace: 9 },
  { n: 'Whaleback', k: 'rock', w: 1.4, g: 0.16, via: [[130, 850], [350, 960], [600, 1060], [850, 1160], [1100, 1320]], wiggle: 3, pace: 9, rollers: true },
  { n: 'Petrified Dunes', k: 'rock', w: 1.4, g: 0.16, via: [[60, 650], [350, 620], [600, 620], [800, 720], [850, 1160]], wiggle: 3, pace: 9, rollers: true },
  { n: 'Slickrock Loop', k: 'rock', w: 1.4, g: 0.18, via: [[60, 650], [-200, 690], [-420, 850], [-300, 1000], [-150, 950]], wiggle: 3, pace: 8.5, rollers: true },
  { n: 'Red Ledge', steep: true, k: 'rock', w: 1.3, g: 0.2, via: [[130, 850], [220, 1100], [0, 1320], [-300, 1360], [-480, 1200]], wiggle: 3, pace: 8, gardens: true },
  { n: 'Oasis Loop', k: 'dirt', w: 1.0, g: 0.18, line: ringAround(OASIS.poly, OASIS.c, 12) },
  { n: 'Juniper Flow', k: 'dirt', w: 1.3, g: 0.15, groomed: true, via: [[10, 430], [-250, 480], [-500, 560], [-700, 760], [-470, 1100]], wiggle: 2, pace: 9, jumps: true },
  // West: the Headlands.
  { n: 'Fog Ridge Fire Road', k: 'gravel', w: 2.0, g: 0.13, via: [[-550, 60], [-690, -110], [-760, -270], [-870, -470], [-760, -690], [-560, -600]], pace: 7 },
  { n: 'Bald Knob Fire Road', k: 'gravel', w: 2.0, g: 0.13, via: [[-800, 170], [-830, 470], [-800, 650], [-640, 820], [-470, 1100]], pace: 7 },
  { n: 'Coastal Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[-1050, -150], [-1080, -560], [-1060, -860], [-860, -960], [-640, -960]], wiggle: 2, ford: true, pace: 7.5 },
  { n: 'Stairsteps', steep: true, k: 'dirt', w: 1.0, g: 0.22, via: [[-760, -270], [-930, -240], [-1050, -150]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Oak Hollow', k: 'dirt', w: 1.0, g: 0.15, via: [[-300, 0], [-430, 180], [-650, 240], [-800, 170]], wiggle: 2.5, ford: true, pace: 8, rollers: true },
  { n: 'Bluff Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[-1010, 520], [-1060, 760], [-1050, 1020], [-800, 1250]], wiggle: 2, ford: true, pace: 8 },
  { n: 'Mango Cay Loop', k: 'dirt', w: 1.2, g: 0.25, line: ringIn(MANGO, centre(MANGO), 16) },
  { n: 'Driftwood Cay Loop', k: 'dirt', w: 1.2, g: 0.25, line: ringIn(DRIFT, centre(DRIFT), 14) },
  // The Nordkette Bike Park (tools/bikepark.mjs): from the Alm down under the gondola to town. Laid last, so every trail
  // before them keeps its line. Schnitzel is the jump line, Edelweiss the flow line, the Talabfahrt berms every turn.
  { n: 'Schnitzel', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag([GOND_TOP[0] - 20, GOND_TOP[1] + 30], [GOND_BOTTOM[0] - 30, GOND_BOTTOM[1] - 40], 130, 8, -70), wiggle: 1, pace: 9, park: 'jump' },
  { n: 'Edelweiss', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag([GOND_TOP[0] + 22, GOND_TOP[1] + 30], [GOND_BOTTOM[0] + 30, GOND_BOTTOM[1] - 40], 120, 9, 70), wiggle: 1, pace: 8.5, park: 'flow' },
  { n: 'Talabfahrt', k: 'dirt', w: 1.4, g: 0.17, groomed: true, via: zigzag([NORD_TOP[0] + 30, NORD_TOP[1] + 20], [NORD_BOTTOM[0] - 20, NORD_BOTTOM[1] - 20], 110, 6, 40), wiggle: 1, pace: 8.5, park: 'berms' },
  // ---- More to ride (Finn, 2026-12-20: "more trails ... on the ride there should be more little fun side single track things
  // to do"). Laid after everything above, so every older trail keeps its line. ----
  // Beside the roads out of town: a singletrack either side of each, so no ride between two countries is all road.
  { n: 'Mill Race', k: 'dirt', w: 1.1, g: 0.12, via: [[0, 280], [-150, 292], [-420, 285], [-650, 308], [-850, 340], [-960, 250]], wiggle: 2.5, ford: true, pace: 8.5, rollers: true },
  { n: 'Hedgerow', k: 'dirt', w: 1.0, g: 0.14, via: [[230, -120], [380, -70], [520, -110], [620, -140]], wiggle: 3, ford: true, pace: 8.5, rollers: true },
  { n: 'Orchard Line', k: 'dirt', w: 1.3, g: 0.12, groomed: true, via: [[250, 6], [400, 110], [560, 135], [720, 150], [850, 95]], wiggle: 2, pace: 9, jumps: true },
  { n: 'Apple Cut', k: 'dirt', w: 1.0, g: 0.14, via: [[560, 135], [540, 215], [520, 290]], wiggle: 2 },
  { n: 'Sawmill Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[380, -70], [340, -280], [470, -400], [545, -440]], wiggle: 2.5, ford: true, pace: 8, gardens: true },
  { n: 'Arroyo', k: 'dirt', w: 1.0, g: 0.15, via: [[40, 290], [150, 440], [190, 600], [230, 760], [215, 890]], wiggle: 3, ford: true, pace: 8.5, rollers: true },
  { n: 'Dry Wash', k: 'dirt', w: 1.0, g: 0.15, via: [[-40, 290], [-110, 440], [-100, 580], [-200, 690]], wiggle: 3, ford: true, pace: 8, gardens: true },
  { n: 'Poppy Line', k: 'dirt', w: 1.0, g: 0.14, via: [[-230, -120], [-400, -90], [-540, -40], [-690, -110]], wiggle: 3, ford: true, pace: 8.5, rollers: true },
  { n: 'Creekside', k: 'dirt', w: 1.0, g: 0.14, via: [[-240, -125], [-275, -20], [-270, 120], [-255, 290]], wiggle: 2, ford: true, rollers: true },
  { n: 'Back Forty', k: 'dirt', w: 1.0, g: 0.14, via: [[-240, 0], [-200, 130], [-90, 215], [0, 190]], wiggle: 2.5, rollers: true },
  { n: "Scholar's Walk", k: 'dirt', w: 1.0, g: 0.14, via: [[240, 0], [215, -150], [150, -230], [70, -248]], wiggle: 2.5 },
  // In town: a jump line and a pump track on the south side, between Church Street and the river.
  { n: 'Riverside Jumps', k: 'dirt', w: 1.6, g: 0.2, groomed: true, via: [[-160, 125], [0, 125]], straight: true },
  { n: 'Pump Track', k: 'dirt', w: 1.5, g: 0.2, groomed: true, loop: [120, 150, 30, 19] },
  { n: 'Pump Track', k: 'dirt', w: 1.2, g: 0.2, groomed: true, via: [[0, 150], [90, 150]], straight: true },
  // North: a balcony trail across the whole front of the range, more of the bike park, and ways down off the tops.
  { n: 'Höhenweg', k: 'dirt', w: 1.0, g: 0.14, via: [[-560, -600], [-330, -620], [-150, -600], [60, -560], [300, -600], [520, -660], [640, -720]], wiggle: 2, ford: true, pace: 8, gardens: true },
  { n: 'Wurzelweg', steep: true, k: 'dirt', w: 1.0, g: 0.2, via: [[130, -850], [270, -700], [230, -500], [170, -330], [70, -248]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Steinbock', steep: true, k: 'dirt', w: 1.0, g: 0.22, via: [[45, -1262], [120, -1200], [300, -1120], [410, -1090]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Seeblick', steep: true, k: 'dirt', w: 1.0, g: 0.2, via: [[-860, -1215], [-980, -1100], [-1000, -950], [-1060, -860]], wiggle: 2, pace: 7.5, gardens: true },
  { n: 'Wasserfall', k: 'dirt', w: 1.0, g: 0.2, via: [[900, -1230], [1200, -1150], [1380, -900], [1420, -600], [1380, -420]], wiggle: 2, ford: true, pace: 7.5, gardens: true },
  // East: Momiji.
  { n: 'Fox Shrine Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[1200, 60], [1330, -20], [1420, -200], [1380, -420], [1230, -500]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Maple Run', k: 'dirt', w: 1.0, g: 0.16, via: [[1350, 200], [1290, 330], [1270, 480], [1300, 660], [1350, 800]], wiggle: 3, pace: 8.5, rollers: true },
  { n: 'Paddy Dikes', k: 'dirt', w: 1.0, g: 0.12, via: [[850, 95], [900, 180], [820, 250]], wiggle: 2, rollers: true },
  { n: 'Kasumi Cutoff', k: 'dirt', w: 1.0, g: 0.16, via: [[620, -140], [560, -290], [545, -440]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Kasumi Portage', k: 'dirt', w: 1.0, g: 0.18, via: [[700, -560], [715, -535]] },
  { n: 'Firefly Lane', k: 'gravel', w: 1.8, g: 0.09, via: [[820, 250], [720, 420], [640, 540], [600, 620]] },
  { n: 'Lantern Path', k: 'dirt', w: 1.0, g: 0.16, via: [[1150, 1075], [1180, 1200], [1100, 1320]], wiggle: 2.5, rollers: true },
  { n: 'Far Corner', k: 'dirt', w: 1.0, g: 0.18, via: [[1300, 1100], [1420, 1250], [1300, 1400], [1100, 1320]], wiggle: 2.5, gardens: true },
  // South: the Slickrock.
  { n: 'Hoodoo Alley', k: 'rock', w: 1.3, g: 0.18, via: [[600, 1060], [560, 1250], [330, 1380], [0, 1320]], wiggle: 3, pace: 8.5, gardens: true },
  { n: 'Gooseneck', k: 'rock', w: 1.4, g: 0.16, via: [[850, 1160], [1000, 975], [1000, 930], [990, 885], [800, 720]], wiggle: 3, pace: 9, rollers: true, flow: true },
  { n: 'Sunset Rim', k: 'rock', w: 1.3, g: 0.18, via: [[1100, 1320], [820, 1400], [560, 1250]], wiggle: 3, rollers: true },
  { n: 'Pothole Point', k: 'rock', w: 1.3, g: 0.18, via: [[350, 620], [260, 720], [95, 750]], wiggle: 3, rollers: true, flow: true },
  { n: 'Tumbleweed', k: 'dirt', w: 1.3, g: 0.14, groomed: true, via: [[-420, 850], [-570, 960], [-540, 1120]], wiggle: 2, pace: 9, jumps: true },
  // West: the Headlands.
  { n: 'Poppy Ridge', k: 'dirt', w: 1.0, g: 0.16, via: [[-760, -270], [-640, -380], [-600, -520], [-560, -600]], wiggle: 2.5, pace: 8.5, gardens: true },
  { n: 'Cove Trail', k: 'dirt', w: 1.0, g: 0.16, via: [[-1010, 60], [-900, -60], [-930, -240]], wiggle: 2.5, rollers: true },
  { n: 'Knob Trail', k: 'dirt', w: 1.0, g: 0.18, via: [[-640, 820], [-800, 660], [-830, 470]], wiggle: 2.5, pace: 8, gardens: true },
  { n: 'Sea Lion Point', k: 'dirt', w: 1.0, g: 0.18, via: [[-800, 1250], [-1000, 1350], [-1090, 1200], [-1050, 1020]], wiggle: 2.5, ford: true, rollers: true },
  { n: 'Coconut Run', k: 'dirt', w: 1.2, g: 0.25, groomed: true, via: [[-1330, -430], [-1378, -340], [-1335, -245]], jumps: true },
  { n: 'Castaway', k: 'dirt', w: 1.1, g: 0.25, via: [[-1355, 540], [-1335, 610], [-1360, 680]], wiggle: 1.5 },
  // More bike park: two lines under the Ostgrat Chair, and one each off Fog Ridge and Bald Knob (no lift: you earn those).
  { n: 'Kaiserschmarrn', k: 'dirt', w: 1.5, g: 0.17, groomed: true, via: zigzag([OST_TOP[0] - 25, OST_TOP[1] + 25], [OST_BOTTOM[0] - 25, OST_BOTTOM[1] - 25], 130, 8, -70), wiggle: 1, pace: 9, park: 'jump' },
  { n: 'Apfelstrudel', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag([OST_TOP[0] + 25, OST_TOP[1] + 25], [OST_BOTTOM[0] + 25, OST_BOTTOM[1] - 25], 120, 9, 70), wiggle: 1, pace: 8.5, park: 'flow' },
  { n: 'Fog Chute', k: 'dirt', w: 1.5, g: 0.15, groomed: true, via: zigzag([-745, -255], [-570, 35], 90, 6), wiggle: 1, pace: 9, park: 'flow' },
  { n: 'Seaward', k: 'dirt', w: 1.5, g: 0.16, groomed: true, via: zigzag([-812, 655], [-1035, 745], 80, 5), wiggle: 1, pace: 9, park: 'jump' },
  // ---- Area by area (Finn, 2026-12-20). ----
  // North: a loop round each new lake, and a way to each from the trails already there.
  { n: 'Spiegelsee Loop', k: 'dirt', w: 1.0, g: 0.2, line: ringAround(SPIEGEL.poly, SPIEGEL.c, 18) },
  { n: 'Murmelsee Loop', k: 'dirt', w: 1.0, g: 0.2, line: ringAround(MURMEL.poly, MURMEL.c, 18) },
  { n: 'Spiegelweg', k: 'dirt', w: 1.0, g: 0.16, via: [[-330, -930], [-400, -990], [-445, -990]], wiggle: 1.5 },
  { n: 'Murmelweg', k: 'dirt', w: 1.0, g: 0.16, via: [[1080, -800], [1150, -900], [1160, -982]], wiggle: 2, gardens: true },
  { n: 'Birkenweg', k: 'dirt', w: 1.0, g: 0.16, via: [[1096, -1092], [1040, -1150], [985, -1207], [900, -1230]], wiggle: 2, pace: 8, gardens: true },
  { n: 'Westgratweg', k: 'dirt', w: 1.0, g: 0.16, via: [[-478, -1094], [-540, -1150], [-585, -1207]], wiggle: 2, pace: 8, gardens: true },
  // The foothills: a gravel road right round the town, a quarter at a time, through vines, lavender, olives and sunflowers
  // (Finn: "south of France ... make those like gravel roads pretty good"). The south-west quarter starts at the Canyon Road's bridge and keeps to the river's north bank.
  { n: 'Chemin des Vignes', k: 'gravel', w: 2.2, g: 0.07, via: [[-260, -380], [-80, -430], [130, -420], [330, -330], [470, -170], [550, 40]], pace: 9 },
  { n: 'Lavender Lane', k: 'gravel', w: 2.2, g: 0.07, via: [[550, 40], [545, 200], [470, 330], [400, 430], [220, 470], [10, 430]], pace: 9 },
  { n: 'Olive Road', k: 'gravel', w: 2.2, g: 0.07, via: [[-165, 322], [-258, 262]] },
  { n: 'Olive Road', k: 'gravel', w: 2.2, g: 0.07, via: [[-258, 262], [-340, 262]], straight: true },      // straight over the Grünbach: the router would go round its mouth
  { n: 'Olive Road', k: 'gravel', w: 2.2, g: 0.07, via: [[-340, 262], [-430, 220], [-450, 80], [-550, 60]], pace: 9 },
  { n: 'Sunflower Road', k: 'gravel', w: 2.2, g: 0.07, via: [[-550, 60], [-510, -150], [-400, -290], [-260, -380]], pace: 9 },
  // East: a lane down to the bay, a path along the back of the beach, and a road and a rim trail at the flooded quarry.
  { n: 'Shiosai Lane', k: 'gravel', w: 2.0, g: 0.08, via: [[1200, 60], [1262, 150], [1300, 250]] },
  { n: 'Pine Beach', k: 'gravel', w: 1.6, g: 0.2, line: BEACH_PATH },
  { n: 'Beach Steps', k: 'dirt', w: 1.0, g: 0.16, via: [[1300, 250], BEACH_PATH[2]] },
  { n: 'Beach Steps', k: 'dirt', w: 1.0, g: 0.16, via: [[1300, 660], BEACH_PATH[BEACH_PATH.length - 3]] },
  { n: 'Quarry Road', k: 'gravel', w: 2.0, g: 0.085, via: [[700, -560], [750, -640], [QUARRY[0] - 8, QUARRY[1] - 62]] },
  { n: 'Ishikiri Rim', k: 'rock', w: 1.3, g: 0.2, line: QUARRY_RIM },
  // South: the skate park in the rock (Finn: "a giant flow skate park just carved into the rock ... berms ... half pipey kind of
  // stuff"). Each of these runs in a half pipe worn into the sandstone (`pipe`: the walls' height), banked round its bends.
  { n: 'The Halfpipe', k: 'rock', w: 1.6, g: 0.12, via: [[350, 960], [330, 860], [410, 760], [350, 620]], wiggle: 4, pace: 9.5, pipe: 3.2, flow: true },
  { n: 'Snake Run', k: 'rock', w: 1.6, g: 0.12, via: [[600, 1060], [650, 930], [585, 800], [600, 620]], wiggle: 6, pace: 9.5, pipe: 2.6, flow: true },
  { n: 'Toilet Bowl', k: 'rock', w: 1.6, g: 0.12, via: [[-150, 950], [-40, 1010], [70, 960], [130, 850]], wiggle: 5, pace: 9, pipe: 2.8, flow: true },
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
// How steep a path may be, by kind, unless it is marked `steep` (one of the few left to skid down) or is a bike park line (ridden
// down from a lift). Lower than the grades written above, which were the first ones.
const GRADE = { road: 0.06, gravel: 0.085, dirt: 0.11, rock: 0.12 };
// A path is routed from each of its places to the next, and where a place lies off to one side (down a slope, out on a point) the
// way on used to come straight back up the way in: a trail laid twice over, a couple of metres apart, for up to 150 m (the Coastal
// Trail, the Bald Knob Fire Road, a dozen more). Joining the next leg on, the two are walked out from the join 4 m at a time, and
// for as long as the laid one keeps within 6 m of the new and at its height (16 m or more: a hairpin's legs part sooner) that stretch of both is left out
// (if it led down to a lift's station, it is laid once as a branch of its own).
function unspur(line, next) {
  const back = resample([...line].reverse(), 4), on = resample(next, 2);
  let k = 0, along = 0;                                          // metres back along the laid line, and along the new leg, that lie together
  for (let m = 1; m < back.length - 1; m++) {
    let best = Infinity, at = 0;
    for (let i = 0; i < on.length - 1 && i * 2 < m * 4 + 24; i++) { const d = Math.hypot(back[m][0] - on[i][0], back[m][1] - on[i][1]); if (d < best) { best = d; at = i * 2; } }
    if (best < 6 && at >= along - 4 && Math.abs(hAt(...back[m]) - hAt(...on[at / 2])) < 1.2) { k = m; along = Math.max(along, at); }
    else if (m - k > 12) break;                                  // the two may part for a few metres leaving the place and come together again
  }
  if (k < 4) return [...line, ...next.slice(1)];
  const cut = (pts, at) => {                                   // the corners of pts more than `at` metres along it, after the point there
    let s = 0;
    for (let i = 1; i < pts.length; i++) {
      const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (s + L > at) { const t = (at - s) / L; return [[pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t], ...pts.slice(i)]; }
      s += L;
    }
    return [pts[pts.length - 1]];
  };
  const kept = cut([...line].reverse(), k * 4).reverse(), spur = line.slice(kept.length - 1);
  if ([...MORE_LIFTS, ...LATE_LIFTS].some(l => [l.from, l.to, l.mid].some(e => e && spur.some(q => Math.hypot(q[0] - e[0], q[1] - e[1]) < 40)))) keptSpurs.push([kept[kept.length - 1], ...spur]);   // it goes down to a lift: laid once, as a branch
  spurs += k * 4;
  return [...kept, ...cut(next, along)];
}
let spurs = 0;
const keptSpurs = [];
for (const spec of PATHS_SPEC) {
  if (spec.g && !spec.steep && !spec.park) spec.g = Math.min(spec.g, GRADE[spec.k]);
  let line;
  if (spec.line) line = spec.line;
  else if (spec.loop) {
    const [cx, cz, rx, rz] = spec.loop;
    line = [];
    for (let a = 0; a <= 64; a++) line.push([cx + Math.cos(a / 64 * Math.PI * 2) * rx, cz + Math.sin(a / 64 * Math.PI * 2) * rz]);
    line = resample(line, 3);
  } else {
    const via = spec.via.map(p => [...p]);
    for (const end of [0, via.length - 1]) {                  // join a path already laid, if one is near
      const [d, q] = nearestLaid(...via[end]);
      if (d < 30) via[end] = [...q];
    }
    if (spec.straight) line = resample(via, 3);
    else {
      line = [via[0]];
      for (let v = 0; v < via.length - 1; v++) line = unspur(line, pull(route(via[v], via[v + 1], spec), spec));
      line = resample(chaikin(line, 3), 3);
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
  PATHS.push({ ...spec, line });
  markUsed(line);
  for (const spur of keptSpurs.splice(0)) { console.log(`  ${spec.n}: a branch of ${Math.round(lengthOf(spur))} m kept, down to a lift`); const branch = resample(chaikin(spur, 3), 3); PATHS.push({ ...spec, line: branch }); markUsed(branch); }
}

// A bike park trail's hairpins swing out wide enough to ride round at speed (not the Lift Line's, which keeps its line).
for (const p of PATHS.filter(p => p.park && p.park !== 'berms')) p.line = resample(chaikin(openHairpins(p.line, 6), 2), 3);

// Where a path runs through water: roads and the causeway are built up above it, the boardwalk

// ---------- covered bridges ----------
// Where a road or a gravel road crosses the river or a brook it goes straight over on a covered bridge,
// from dry ground at least 4 m back from the water on one side to the same on the other. The game rides
// the deck (a straight slope from end to end) instead of the ground, so the river runs on underneath.
// The ground at each end is built up to stand 1.6 m above the water.
const STREAMS = WATER.filter(w => w.stream);
const streamAt = (x, z) => STREAMS.find(w => insidePoly(x, z, w.poly));
const BRIDGES = [];
const bridgeName = (x, n, path) => path === 'Firefly Lane' ? 'Firefly Bridge' : path === 'Lavender Lane' ? 'Lavender Bridge' : path === 'Olive Road' ? 'Olive Mill Bridge' : path === 'Sunflower Road' ? 'Sunflower Bridge' : path === 'Chemin des Vignes' ? 'Vineyard Bridge' : n === 'Sakura River' ? (x > 600 ? 'Momiji Bridge' : x > 300 ? 'Cherry Bridge' : x > -200 ? 'Hollis Bridge' : x > -700 ? 'Mill Bridge' : 'Driftwood Bridge') : `${n} Bridge`;
function raiseTo([x, z], y) {
  for (let dj = -11; dj <= 11; dj++) for (let di = -11; di <= 11; di++) {
    const gi = Math.round((x + HALF) / CELL) + di, gj = Math.round((z + HALF) / CELL) + dj, r = Math.hypot(di, dj) * CELL;
    if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || r > 22 || WET[gj * COLS + gi]) continue;
    const k = gj * COLS + gi, t = r <= 5 ? 1 : 1 - sstep((r - 5) / 17);
    if (y > H[k]) H[k] += (y - H[k]) * t;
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
    for (const end of [A, B]) raiseTo(end, level + 2.6);
    out.splice(out.length - (i - s));                // back to the start of the bridge, then straight over
    out.push(...resample([A, B], 3));
    BRIDGES.push({ n: bridgeName((A[0] + B[0]) / 2, w.n, p.n), a: A, b: B, w: +(2 * p.w + 0.8).toFixed(1), path: p.n });
    i = e;
  }
  p.line = out;
}
// The Headlands Bridge: a long open span from the headland out to Mango Cay ('span': drawn with two towers and
// cables, not covered), its ends built up on abutments 10 m over the sea. Short landings join it, and the ferry
// docks, to the islands' loops.
{ const deck = Math.max(hAt(...SPAN_A), hAt(...SPAN_B), SEA + 10); for (const end of [SPAN_A, SPAN_B]) raiseTo(end, deck); }
BRIDGES.push({ n: 'Headlands Bridge', a: SPAN_A, b: SPAN_B, w: 7.6, path: 'Headlands Bridge', style: 'span' });
PATHS.push({ n: 'Headlands Bridge', k: 'road', w: 3.4, line: resample([SPAN_A, SPAN_B], 3) });
for (const [from, loop] of [[SPAN_B, 'Mango Cay Loop'], [FERRY_B, 'Driftwood Cay Loop']]) {
  const line = PATHS.find(p => p.n === loop).line, q = line.reduce((b, p) => Math.hypot(p[0] - from[0], p[1] - from[1]) < Math.hypot(b[0] - from[0], b[1] - from[1]) ? p : b);
  PATHS.push({ n: loop, k: 'dirt', w: 1.2, line: resample([from, q], 2) });
}
const onBridge = (x, z) => BRIDGES.some(({ a, b, w }) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = ((x - a[0]) * dx + (z - a[1]) * dz) / L, v = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L; return u > -1 && u < L + 1 && v < w / 2 + 3; });

// Where any other path runs through water: roads are built up above it (a causeway), and dirt trails
// stop at the bank so you wade the ford.
// In the water by its outline (the 2 m grid can miss a point right on the edge).
const inWater = (x, z) => WATER.some(w => { const b = w.box || (w.box = w.poly.reduce((m, [px, pz]) => [Math.min(m[0], px), Math.min(m[1], pz), Math.max(m[2], px), Math.max(m[3], pz)], [Infinity, Infinity, -Infinity, -Infinity])); return x > b[0] - 1 && x < b[2] + 1 && z > b[1] - 1 && z < b[3] + 1 && insidePoly(x, z, w.poly); });
const pieces = [];
for (const p of PATHS) {
  const wetPts = p.line.map(([x, z]) => wetAt(x, z) || (p.k === 'dirt' && inWater(x, z)));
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
          const k = gj * COLS + gi, want = d <= 13 ? lift : lift - (d - 13) * 0.5;
          H[k] = Math.max(H[k], want);
        }
      });
    }
  }
}

// Rock trails find a way down the quarry benches: the ground under them is eased into ramps (the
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

// Half pipes (Finn, 2026-12-20: "berms and like arches and half pipey kind of stuff ... a giant flow skate park just carved into
// the rock"): along a `pipe` trail the rock is worn into a U. The floor is the trail, 2.5 m either side; the walls rise `pipe`
// metres over the next 7.5 m and fall back to the land beyond. They follow the trail round its bends, so every bend is banked.
// Not within 45 m of the trail's ends, nor across another path or a mesa's cliff.
const PIPES = [];
for (const p of PATHS.filter(p => p.pipe)) {
  const pts = resample(p.line, 2), raw = pts.map(q => hAt(...q)), s = along2(pts), total = s[s.length - 1];
  const eased = raw.map((_, i) => { let t = 0, n = 0; for (let k = Math.max(0, i - 6); k <= Math.min(raw.length - 1, i + 6); k++) { t += raw[k]; n++; } return t / n; });
  const others = PATHS.filter(q => q !== p).flatMap(q => q.line);
  const want = new Map();
  pts.forEach(([x, z], i) => {
    const fade = sstep((Math.min(s[i], total - s[i]) - 45) / 30);
    if (fade <= 0 || wetAt(x, z)) return;
    const gi0 = Math.round((x + HALF) / CELL), gj0 = Math.round((z + HALF) / CELL);
    for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
      const gi = gi0 + di, gj = gj0 + dj, d = Math.hypot(gi * CELL - HALF - x, gj * CELL - HALF - z);
      if (gi < 0 || gj < 0 || gi >= COLS || gj >= COLS || d > 19) continue;
      const k = gj * COLS + gi, was = want.get(k);
      if (!was || d < was[0]) want.set(k, [d, eased[i], fade]);
    }
  });
  for (const [k, [d, y, fade]] of want) {
    const x = (k % COLS) * CELL - HALF, z = Math.floor(k / COLS) * CELL - HALF;
    if (WET[k] || others.some(q => Math.abs(q[0] - x) < 24 && Math.abs(q[1] - z) < 24) || MESAS.some(m => Math.hypot(x - m.c[0], z - m.c[1]) < m.r + 20)) continue;
    const wall = p.pipe * sstep((d - 2.5) / 7.5) ** 1.5 * fade, t = 1 - sstep((d - 11) / 8);
    H[k] += (y + wall - H[k]) * t * fade;
  }
  PIPES.push(pts);
}
const inPipe = (x, z) => PIPES.some(pts => pts.some(q => Math.abs(q[0] - x) < 22 && Math.abs(q[1] - z) < 22));

const JUMPS = [], ROCKS = [];
const along = line => { const out = [0]; for (let i = 1; i < line.length; i++) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return out; };
const headingAt = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
// How much the path turns over the `span` metres either side of point i, in radians.
const bend = (line, i, span) => { const n = Math.ceil(span / 3); let t = 0; for (let k = Math.max(2, i - n); k < Math.min(line.length - 2, i + n); k++) t += Math.abs(((headingAt(line, k + 1) - headingAt(line, k) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return t; };
// Riverside Jumps: three tables, each a bit bigger, then a drop to finish. Ridden west from Church Street (a touch downhill).
[[-32, 12, 0.9], [-66, 14, 1.15], [-104, 16, 1.4]].forEach(([x, len, h]) => JUMPS.push([x, 125, -Math.PI / 2, len, h, 'table']));
JUMPS.push([-140, 125, -Math.PI / 2, 9, 1.1, 'drop']);
// The pump track: a ring of rollers ('pump', so the game can tell the ring from the trails' rollers and time a lap).
{
  const pump = PATHS.find(p => p.n === 'Pump Track'), s = along(pump.line);
  for (let i = 0, next = 4; i < pump.line.length; i++) if (s[i] >= next) { JUMPS.push([...pump.line[i], headingAt(pump.line, i), 5, 0.55, 'pump']); next += 8; }
}
for (const p of PATHS.filter(p => p.jumps)) {        // tables on the straight, gently downhill bits
  const s = along(p.line);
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
  const s = along(p.line);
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
  const s = along(p.line);
  let next = 200;
  for (let i = 4; i < p.line.length - 4; i++) {
    if (s[i] < next) continue;
    if ([GOND_BOTTOM, GOND_TOP, GOND_MID, NORD_BOTTOM, NORD_TOP, OST_BOTTOM, OST_TOP, ...MORE_LIFTS.flatMap(l => [l.from, l.to, ...(l.mid ? [l.mid] : [])]), FERRY_A, FERRY_B, SPAN_A, SPAN_B].some(e => Math.hypot(e[0] - p.line[i][0], e[1] - p.line[i][1]) < 30)) continue;   // not where a lift sets you down
    for (let r = 0; r < 6; r++) {
      const k = Math.min(p.line.length - 1, i + r * 2), hd = headingAt(p.line, k), side = (r % 2 ? 1 : -1) * p.w * 0.75;
      if (r === 5) for (const off of [-0.9, 0, 0.9]) ROCKS.push([p.line[k][0] + Math.cos(hd) * off, p.line[k][1] - Math.sin(hd) * off, 0.22, 0.16]);
      else ROCKS.push([p.line[k][0] + Math.cos(hd) * side, p.line[k][1] - Math.sin(hd) * side, 0.3 + rand() * 0.15, 0.3 + rand() * 0.2]);
    }
    next = s[i] + 140 + rand() * 80;
  }
}
// The bike park's berms and jumps (tools/bikepark.mjs), from dice of their own.
const BERMS = [];
{
  const roll = dice(1918);
  for (const p of PATHS.filter(p => p.park)) {
    const { berms, jumps, pads } = bikePark(p.line, p.park, { hAt, wetAt, rand: roll });
    BERMS.push(...berms); JUMPS.push(...jumps);
    for (const line of pads) pieces.push({ k: 'dirt', w: 1.7, n: '', groomed: true, line });
  }
  // Rock trails marked `flow`: every bend banked in the sandstone, as a park trail's are in dirt (no jumps, no dirt pads).
  for (const p of PATHS.filter(p => p.flow)) BERMS.push(...bikePark(p.line, 'berms', { hAt, wetAt, rand: roll }).berms);
}
// Each jump sits on a patch of bare dirt as wide as it is (an unnamed path, so it shows and rides as dirt).
for (const [x, z, a, len] of JUMPS) pieces.push({ k: 'dirt', w: 2.6, n: '', groomed: true, line: [[x - Math.sin(a) * len / 2, z - Math.cos(a) * len / 2], [x + Math.sin(a) * len / 2, z + Math.cos(a) * len / 2]] });

const nearPath = (x, z, r) => pieces.some(p => p.line.some(q => Math.abs(q[0] - x) < r + p.w && Math.abs(q[1] - z) < r + p.w && Math.hypot(q[0] - x, q[1] - z) < r + p.w));
const pathGap = (x, z) => { let m = Infinity; for (const p of pieces) for (const q of p.line) { const d = Math.hypot(q[0] - x, q[1] - z) - p.w; if (d < m) m = d; } return m; };
// Talus: boulders lying on the high slopes of the Nordkette, thickest near the tops.
for (let n = 0; n < 2600; n++) {
  const x = (rand() * 2 - 1) * (HALF - 20), z = -HALF + 20 + rand() * 900, r = 0.5 + rand() ** 2 * 2.4;
  if (rand() > north(z) ** 2 || wetAt(x, z) || nearPath(x, z, r + 3) || Math.abs(x - GOND_BOTTOM[0]) < 60 && z > -900) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.6).toFixed(2)]);
}
// Old stone walls through the pastures of Momiji, gapped wherever a path goes through. Low enough to hop.
for (let n = 0, walls = 0; n < 300 && walls < 26; n++) {
  let x = 450 + rand() * 1000, z = -250 + rand() * 1100, a = rand() * Math.PI * 2;
  if (wetAt(x, z) || HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 40)) continue;
  walls++;
  const len = 80 + rand() * 140;
  let gap = 0;
  for (let s = 0; s < len; s += 0.8) {
    a += (noise(s, n, 40, 90) - 0.5) * 0.06;
    x += Math.sin(a) * 0.8; z += Math.cos(a) * 0.8;
    if (Math.abs(x) > HALF - 10 || Math.abs(z) > HALF - 10 || wetAt(x, z) || insidePoly(x, z, BPIT) || (x > 1200 && edgeDist(x, z, BAY) < 70) || HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 25)) break;
    if (gap > 0) { gap -= 0.8; continue; }
    if (noise(s, n, 30, 91) < 0.12) { gap = 3; continue; }
    if (nearPath(x, z, 2.5)) continue;
    ROCKS.push([+x.toFixed(2), +z.toFixed(2), 0.42, +(0.32 + rand() * 0.14).toFixed(2)]);
  }
}
// Sandstone boulders and fins scattered on the Slickrock, and rocks along the Headlands' bluffs.
for (let n = 0; n < 700; n++) {
  const x = -900 + rand() * 2300, z = 520 + rand() * 950, r = 0.6 + rand() ** 2 * 2;
  if (south(z) < 0.6 || wetAt(x, z) || nearPath(x, z, r + 4) || inPipe(x, z)) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.4).toFixed(2)]);
}
// The quarries' blocks: big squared stones left lying round the rims and on the spoil.
for (const [c, pit] of [[QUARRY, QPIT], [BENCH, BPIT]]) for (let n = 0; n < 110; n++) {
  const ang = rand() * Math.PI * 2, r = 70 + rand() * 45, x = c[0] + Math.cos(ang) * r, z = c[1] + Math.sin(ang) * r * 0.8;
  if (!wetAt(x, z) && !nearPath(x, z, 3.5) && !insidePoly(x, z, pit)) ROCKS.push([+x.toFixed(1), +z.toFixed(1), +(0.7 + rand() * 0.9).toFixed(2), +(0.6 + rand() * 0.9).toFixed(2)]);
}
for (let n = 0; n < 500; n++) {
  const z = -1400 + rand() * 2800, x = COAST_X(z) + 4 + rand() * 30, r = 0.5 + rand() ** 2 * 1.8;
  if (bluff(z) < 0.5 || wetAt(x, z) || nearPath(x, z, r + 3)) continue;
  ROCKS.push([+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +(0.5 + rand() * 1.2).toFixed(2)]);
}

// ---------- the town, the hamlets and the sheds ----------
const BRICK = 0x9a4a35, BRICK2 = 0x8b3a2a, CREAM = 0xe8dcc0, WHITE = 0xf2efe6, SHED = 0x7b6a55, LOG = 0x8a6a45;
const CHALET = 0xe9e2d0, TEA = 0x4a3a30, ADOBE = 0xc98b5e;
const HOUSE = [WHITE, CREAM, 0xb5533c, 0x6f8fa8, 0xd9c27a, 0x5f7f5a];
const PASTEL = [0xf2a65a, 0x5fb3a6, 0xf5d76e, 0xe98a8a, 0x7fb0d8, 0xb6d77a];
// Hollis Square: brick fronts along College Avenue either side of Church Street, the college hall and its clock tower,
// a white church, a newsstand on the corner. The first four are the co-op, the café, the bike shop and your garage.
const TOWN_BUILDINGS = [
  { x: -60, z: -18, w: 16, d: 12, h: 6, color: BRICK },              // the co-op, in an old brick storefront
  { x: -33, z: -17, w: 12, d: 10, h: 5, color: CREAM },              // the café
  { x: -60, z: 19, w: 14, d: 12, h: 7, color: BRICK2 },              // the bike shop
  { x: -32, z: 18, w: 10, d: 9, h: 4.5, color: 0x6f8fa8, roof: 'gable' },   // your garage
  { x: 62, z: -26, w: 26, d: 16, h: 10, color: BRICK },              // Hollis Hall
  { x: 62, z: -38, w: 5, d: 5, h: 22, color: WHITE },                // its clock tower
  { x: 31, z: -17, w: 10, d: 10, h: 7, color: 0x2f4f6f },            // the bookshop
  { x: 30, z: 18, w: 10, d: 10, h: 6, color: 0xd9c27a },
  { x: 62, z: 20, w: 16, d: 12, h: 8, color: 0xb5533c },
  { x: -95, z: -18, w: 12, d: 12, h: 9, color: BRICK2 },
  { x: -95, z: 19, w: 12, d: 12, h: 8, color: 0x8b5a3c },
  { x: 100, z: -18, w: 10, d: 12, h: 7, color: CREAM },
  { x: 100, z: 19, w: 12, d: 12, h: 8, color: BRICK },
  { x: -18, z: -62, w: 10, d: 16, h: 8, color: WHITE, roof: 'gable' },     // the church
  { x: -18, z: -75, w: 3.5, d: 3.5, h: 18, color: WHITE },          // its steeple
  { x: 14, z: -12, w: 3, d: 3, h: 3, color: 0x2f5d3a },              // the newsstand
  { x: 140, z: 22, w: 12, d: 10, h: 7, color: 0x6f8fa8, roof: 'gable' },
  { x: -135, z: 20, w: 12, d: 10, h: 7, color: 0xd9c27a, roof: 'gable' },
  { x: 35, z: 60, w: 14, d: 10, h: 6, color: BRICK2 },
  { x: -40, z: 62, w: 12, d: 10, h: 6, color: CREAM, roof: 'gable' },
];
const COOP = { name: 'Hollis Bike Co-op', x: -60, z: -10, door: [-60, -12], face: [0, 1], sells: ['frame', 'drivetrain', 'brakes', 'hubs'], coffee: true, maps: true };
const SHEDS = [
  ['Obergrat Alpine Hut', -400, -820, false, ['frame', 'tyres', 'brakes'], true, true],
  ['Grünsee Hut', -150, -965, true, ['hubs', 'drivetrain']],
  ['Alm Bike Station', 80, -900, false, ['tyres', 'bars', 'grips', 'pedals'], true, false],
  ['Momiji Corners Store', 870, 60, false, ['frame', 'cargo', 'drivetrain'], true, false],
  ['Kasumi Tea House', 700, -330, true, ['saddle', 'grips', 'cargo'], true, false],
  ['Redrock Trading Post', 140, 850, false, ['tyres', 'brakes', 'pedals'], false, true],
  ['Whaleback Shack', 600, 1060, true, ['frame', 'drivetrain', 'saddle']],
  ['Driftwood Bait & Bike', -1050, 700, false, ['tyres', 'saddle', 'hubs'], true, true],
  ['Fog Ridge Lookout', -760, -270, true, ['bars', 'frame']],
  ["Desmond's Beach Bar & Bikes", -1330, -300, false, ['pedals', 'grips', 'cargo', 'tyres', 'saddle'], true, true],   // was a hidden 'Rum Shack' (Finn, 2026-12-20: "You got to have a better one than that")
];
const LIFT_ENDS = [GOND_BOTTOM, GOND_TOP, GOND_MID, NORD_BOTTOM, NORD_TOP, OST_BOTTOM, OST_TOP, ...MORE_LIFTS.flatMap(l => [l.from, l.to, ...(l.mid ? [l.mid] : [])])];
function besideAt(x, z) {
  let best = [Infinity, null, 0];
  for (const p of pieces) if (p.k !== 'road') p.line.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < best[0]) best = [d, p, i]; });
  const [, p, i0] = best;
  // Either side of the trail there, then a little way along it each way: the first spot with dry ground and no path within 6 m of it.
  const grid = [-6, -3, 0, 3, 6].flatMap(ox => [-6, -3, 0, 3, 6].map(oz => [ox, oz]));
  for (const step of [0, 4, -4, 8, -8, 14, -14, 20, -20, 28, -28, 36, -36]) {
    const i = Math.max(0, Math.min(p.line.length - 1, i0 + step)), j = Math.min(i, p.line.length - 2), dx = p.line[j + 1][0] - p.line[j][0], dz = p.line[j + 1][1] - p.line[j][1], len = Math.hypot(dx, dz) || 1;
    for (const s of [1]) {                                 // the side world.js tries first, so it lands on this very spot
      const sx = p.line[i][0] - s * dz / len * 9, sz = p.line[i][1] + s * dx / len * 9;
      if (grid.every(([ox, oz]) => !wetAt(sx + ox, sz + oz) && pathGap(sx + ox, sz + oz) > 0.5) && LIFT_ENDS.every(e => Math.hypot(e[0] - sx, e[1] - sz) > 16)
        && [6, 10, 14, 17].every(r => [...Array(16).keys()].every(k => !wetAt(sx + r * Math.sin(k * Math.PI / 8), sz + r * Math.cos(k * Math.PI / 8))))) return [sx, sz, ...p.line[i]];
    }
  }
  return [p.line[i0][0] + 9, p.line[i0][1], ...p.line[i0]];
}
const SHED_AT = SHEDS.map(s => besideAt(s[1], s[2]));
// world.js puts each workshop beside the trail point nearest the place it is given: give it the point found here.
SHEDS.forEach((s, k) => { s[1] = SHED_AT[k][2]; s[2] = SHED_AT[k][3]; });
const BUILT = [...TOWN_BUILDINGS];
const fits = (x, z, w, d, room) => BUILT.every(b => Math.abs(b.x - x) > (b.w + w) / 2 + room || Math.abs(b.z - z) > (b.d + d) / 2 + room);
const dryAround = (x, z, r) => [...Array(12).keys()].every(a => !wetAt(x + r * Math.sin(a * 0.52), z + r * Math.cos(a * 0.52))) && !wetAt(x, z);
// Puts a building as near the middle of (cx, cz) as it will go: clear of paths, water, workshops and the
// other buildings, and inside `r` so it stands on the levelled ground.
function placeNear(cx, cz, r, b) {
  const hyp = Math.hypot(b.w, b.d) / 2, spots = [];
  for (let dx = -r; dx <= r; dx += 3) for (let dz = -r; dz <= r; dz += 3) if (Math.hypot(dx, dz) + hyp <= r) spots.push([Math.hypot(dx, dz), cx + dx, cz + dz]);
  spots.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of spots) {
    if (!fits(x, z, b.w, b.d, 4) || pathGap(x, z) < hyp + 4.5 || !dryAround(x, z, hyp + 10) || LIFT_ENDS.some(e => Math.hypot(e[0] - x, e[1] - z) < hyp + 14) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < hyp + 9)) continue;
    const out = { ...b, x, z };
    BUILT.push(out);
    return out;
  }
  return null;
}
const house = (i, more) => ({ w: 9, d: 7, h: 4.5, color: HOUSE[i % HOUSE.length], roof: 'gable', ...more });
const chalet = more => ({ w: 10, d: 8, h: 5, color: CHALET, roof: 'gable', ...more });
const KINDS = {
  'Obergrat': [chalet({ w: 13, d: 9, h: 6, table: 'Heidi' }), chalet({ color: 0x8a5a3a, hens: 3 }), chalet(), chalet({ w: 8, d: 7, color: 0x6e4a3a }), { w: 4, d: 3.5, h: 2.6, color: SHED, roof: 'gable' }],
  'Momiji Corners': [{ w: 12, d: 9, h: 5, color: TEA, roof: 'gable', table: 'Kenji' }, house(0, { hens: 4 }), { w: 9, d: 9, h: 4, color: 0x7a2e2a, roof: 'gable' }, { w: 13, d: 9, h: 6.5, color: 0x9b3b2c, roof: 'gable' }, { w: 6, d: 6, h: 3.4, color: TEA, roof: 'gable' }],
  'Redrock': [{ w: 12, d: 10, h: 4, color: ADOBE, table: 'Dolores' }, { w: 9, d: 8, h: 3.6, color: 0xb87a50, hens: 3 }, { w: 8, d: 8, h: 3.4, color: ADOBE }, { w: 5, d: 4, h: 2.8, color: SHED }],
  'Driftwood': [{ w: 12, d: 9, h: 5, color: 0x7fb0d8, roof: 'gable', table: 'Gus' }, house(1, { color: PASTEL[3], hens: 4 }), house(2, { color: PASTEL[1] }), { w: 10, d: 6, h: 3.5, color: 0x8a7a66, roof: 'gable' }],
  'Mango Cay': [{ w: 8, d: 6, h: 3.4, color: PASTEL[0], roof: 'gable', table: 'Desmond', hens: 3 }, { w: 6, d: 5, h: 3.2, color: PASTEL[2], roof: 'gable', hens: 5 }, { w: 6, d: 5, h: 3.2, color: PASTEL[4], roof: 'gable' }],
  'Alm': [chalet({ w: 14, d: 10, h: 6 }), { w: 6, d: 5, h: 3.2, color: LOG, roof: 'gable' }],
  'Shiosai': [{ w: 11, d: 8, h: 4.5, color: TEA, roof: 'gable' }, { w: 8, d: 6, h: 3.6, color: 0x5a6a72, roof: 'gable', hens: 3 }, { w: 7, d: 6, h: 3.4, color: 0x7a2e2a, roof: 'gable' }, { w: 5, d: 4, h: 2.8, color: SHED, roof: 'gable' }],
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
// Sheds by the trails: woodsheds, boathouses, hay barns, alpine huts, well apart, 7 to 10 m off a trail.
{
  const trails = pieces.filter(p => p.n && p.k !== 'road' && p.line.length > 30);
  let placed = 0;
  for (let n = 0; n < 1400 && placed < 36; n++) {
    const p = trails[Math.floor(rand() * trails.length)], i = 2 + Math.floor(rand() * (p.line.length - 4)), hd = headingAt(p.line, i), side = rand() < 0.5 ? 1 : -1, off = 7 + rand() * 3;
    const x = p.line[i][0] + Math.cos(hd) * side * off, z = p.line[i][1] - Math.sin(hd) * side * off;
    const w = 3.5 + rand() * 2, d = 3 + rand() * 1.5, hyp = Math.hypot(w, d) / 2;
    if (Math.abs(x) > HALF - 40 || Math.abs(z) > HALF - 40 || pathGap(x, z) < hyp + 4.5 || !dryAround(x, z, hyp + 10) || LIFT_ENDS.some(e => Math.hypot(e[0] - x, e[1] - z) < 20)) continue;
    if (BUILT.some(b => Math.hypot(b.x - x, b.z - z) < 90) || SHED_AT.some(s => Math.hypot(s[0] - x, s[1] - z) < 60) || Math.hypot(x - TOWN[0], z - TOWN[1]) < 200) continue;
    if (HAMLETS.some(([, hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + 70) || insidePoly(x, z, BPIT) || edgeDist(x, z, QPIT) < 30 || inPipe(x, z) || (x > 1200 && edgeDist(x, z, BAY) < 45)) continue;
    const hs = [[-6, 0], [6, 0], [0, -6], [0, 6]].map(([ox, oz]) => hAt(x + ox, z + oz));
    if (Math.max(...hs) - Math.min(...hs) > 2.5) continue;
    const color = south(z) > 0.5 ? [ADOBE, SHED][placed % 2] : north(z) > 0.5 ? [LOG, CHALET][placed % 2] : east(x) > 0.5 ? [TEA, 0x9b3b2c][placed % 2] : [SHED, 0x8a7a66, PASTEL[placed % 6]][placed % 3];
    BUILT.push({ x: +x.toFixed(1), z: +z.toFixed(1), w: +w.toFixed(1), d: +d.toFixed(1), h: +(2.4 + rand() * 0.8).toFixed(1), color, roof: south(z) > 0.5 ? undefined : 'gable' });
    placed++;
  }
}

// ---------- open land and planted trees ----------
const poly = pts => pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const pathLine = name => PATHS.find(p => p.n === name).line;
const mid = line => line[Math.floor(line.length / 2)].map(v => Math.round(v));
// The coast, split into beaches and bluffs: each beach a ribbon along the shore.
const SHORE = resample(COAST, 6).filter(([, z]) => Math.abs(z) < HALF - 10);
const BEACHES = [];
{
  let run = [];
  for (const [x, z] of SHORE) {
    if (bluff(z) < 0.35) run.push([x + 6, z]);
    else { if (run.length > 4) BEACHES.push(run); run = []; }
  }
  if (run.length > 4) BEACHES.push(run);
}
const GATE = (() => { const p = BAY.reduce((b, q) => q[0] < 1490 && Math.abs(q[1] - 430) < Math.abs(b[1] - 430) ? q : b, [0, 9999]); return [+(p[0] + 14).toFixed(1), +p[1].toFixed(1)]; })();
// Shiosai Bay's sand: a band 26 m wide round the water.
const BAY_SAND = (() => { const shore = BAY.filter(([x]) => x < HALF - 4).sort((a, b) => a[1] - b[1]); return ribbon(resample(shore.map(([x, z]) => { const d = Math.hypot(x - 1500, z - 430); return [1500 + (x - 1500) * (1 + 12 / d), 430 + (z - 430) * (1 + 12 / d)]; }), 6), 14, 0); })();
const OPEN = [
  { t: 'meadow', n: 'Hollis Common', p: blob(-150, -120, 95, 70, 0.2, 40) },
  { t: 'meadow', n: 'Hollis Square', p: blob(...TOWN, 170, 120, 0.15, 41) },
  { t: 'meadow', n: 'Riverside Park', p: blob(-10, 140, 200, 52, 0.15, 39) },   // the jump line and the pump track
  { t: 'meadow', n: 'Fog Ridge', p: blob(-760, -250, 270, 230, 0.25, 42) },
  { t: 'meadow', n: 'Bald Knob', p: blob(-800, 640, 230, 210, 0.25, 43) },
  { t: 'meadow', n: 'Headlands', p: blob(-560, 60, 160, 120, 0.25, 44) },
  { t: 'meadow', n: 'Headlands', p: blob(-930, -80, 120, 220, 0.25, 45) },
  { t: 'meadow', n: 'Momiji paddies', p: blob(900, 140, 170, 90, 0.25, 46) },
  { t: 'meadow', n: 'Sakura meadows', p: blob(560, 300, 220, 60, 0.25, 47) },
  { t: 'meadow', n: 'Tea gardens', p: blob(1200, 880, 130, 90, 0.25, 48) },
  { t: 'sparse', n: 'The Slickrock', p: blob(150, 1060, 1000, 440, 0.12, 49) },
  { t: 'slickrock', n: 'The Slickrock', p: blob(320, 1080, 560, 330, 0.25, 50) },
  { t: 'slickrock', n: 'The Slickrock', p: blob(-260, 900, 260, 200, 0.3, 51) },
  { t: 'slickrock', n: 'Red Ledge', p: blob(-80, 1330, 300, 110, 0.3, 52) },
  { t: 'meadow', n: 'Hollis Gondola', p: ribbon([GOND_BOTTOM, GOND_TOP], 9, 0) },
  { t: 'meadow', n: 'Nordspitz Chair', p: ribbon([NORD_BOTTOM, NORD_TOP], 8, 0) },
  { t: 'meadow', n: 'Ostgrat Chair', p: ribbon([OST_BOTTOM, OST_TOP], 8, 0) },
  ...MORE_LIFTS.map(l => ({ t: 'meadow', n: l.name, p: ribbon([l.from, l.to], 8, 0) })),
  { t: 'meadow', n: 'The Alm', p: blob(60, -930, 120, 80, 0.25, 53) },
  { t: 'sparse', n: 'Nordkette', p: blob(-100, -1310, 1300, 230, 0.15, 54) },
  ...PEAKS.map(([x, z], i) => ({ t: 'slickrock', n: 'Nordkette', p: blob(x, z, 70, 55, 0.3, 55 + i) })),
  { t: 'meadow', n: 'Grünsee', p: blob(...GRUEN.c, 140, 110, 0.25, 60) },
  { t: 'meadow', n: 'Blausee', p: blob(...BLAU.c, 120, 95, 0.25, 61) },
  ...ISLANDS.map((isle, i) => ({ t: 'sparse', n: i ? 'Driftwood Cay' : 'Mango Cay', p: isle })),
  ...ISLANDS.map((isle, i) => ({ t: 'beach', n: i ? 'Driftwood Cay' : 'Mango Cay', p: ribbon(resample([...isle, isle[0]], 4), 11, 0) })),
  ...BEACHES.map(b => ({ t: 'beach', n: 'the Headlands', p: ribbon(b, 9, 0) })),
  ...HAMLETS.map(([n, x, z, r], i) => ({ t: 'meadow', n, p: blob(x, z, r + 14, r + 10, 0.2, 70 + i) })),
  { t: 'meadow', n: 'Spiegelsee', p: blob(...SPIEGEL.c, 105, 85, 0.25, 100) },
  { t: 'meadow', n: 'Murmelsee', p: blob(...MURMEL.c, 110, 90, 0.25, 101) },
  { t: 'beach', n: 'Pine Beach', p: BAY_SAND },
  { t: 'slickrock', n: 'Ishikiri Quarry', p: blob(QUARRY[0] - 5, QUARRY[1] - 6, 82, 64, 0.15, 102) },
  { t: 'slickrock', n: 'The Bench Cut', p: blob(...BENCH, 90, 68, 0.12, 103) },
  ...MESAS.map((m, i) => ({ t: 'slickrock', n: ['Table Mesa', 'Anvil Mesa', 'Little Mesa', 'Sunset Mesa', 'Coyote Mesa'][i], p: m.poly })),
  // The foothills' fields, open either side of the gravel ring.
  { t: 'meadow', n: 'The Vineyards', p: blob(300, -330, 190, 95, 0.25, 104) },
  { t: 'meadow', n: 'Lavender Fields', p: blob(360, 440, 180, 80, 0.25, 105) },
  { t: 'meadow', n: 'Olive Groves', p: blob(-400, 185, 130, 110, 0.25, 106) },
  { t: 'meadow', n: 'Sunflower Fields', p: blob(-470, -200, 110, 150, 0.25, 107) },
];
// Planted trees: [x, z, size, leafy, cherry]. Leafy 2 is a palm; cherry 1 is a cherry tree (pink in spring, seasons.js).
const TREES = [];
const clearOf = (x, z, gap) => !wetAt(x, z) && !nearPath(x, z, gap) && BUILT.every(b => Math.abs(b.x - x) > b.w / 2 + 3 || Math.abs(b.z - z) > b.d / 2 + 3);
// Cherries along the Sakura River and round Kasumi Lake, and a few on the town common.
for (const line of [pathLine('Sakura Riverwalk'), pathLine('Kasumi Lake Loop')]) for (const [i, p] of resample(line, 11).entries()) {
  const hd = headingAt(resample(line, 11), i), side = i % 2 ? 1 : -1, x = p[0] + Math.cos(hd) * side * 5, z = p[1] - Math.sin(hd) * side * 5;
  if (clearOf(x, z, 2.5)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.4).toFixed(2), 1, 1]);
}
for (let n = 0; n < 40; n++) {
  const x = -150 + (rand() * 2 - 1) * 80, z = -120 + (rand() * 2 - 1) * 55;
  if (clearOf(x, z, 4)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.5).toFixed(2), 1, n % 3 ? 0 : 1]);
}
// Street trees along College Avenue.
for (let x = -230; x <= 230; x += 14) for (const z of [-8, 8]) if (clearOf(x, z, 1.5)) TREES.push([x, z, 0.75, 1]);
// Palms on the islands and above the beaches.
for (const isle of ISLANDS) for (let n = 0; n < 70; n++) {
  const [cx, cz] = centre(isle), x = cx + (rand() * 2 - 1) * 90, z = cz + (rand() * 2 - 1) * 110;
  if (insidePoly(x, z, isle) && edgeDist(x, z, isle) > 16 && clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.5).toFixed(2), 2]);
}
for (const b of BEACHES) for (const [x, z] of resample(b, 23)) if (rand() < 0.5 && clearOf(x + 24, z, 3)) TREES.push([+(x + 24).toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.4).toFixed(2), 2]);
// Oaks in the Headlands' hollows, cottonwoods round the Hidden Oasis, larches up at Grünsee.
for (let n = 0; n < 260; n++) {
  const x = -1050 + rand() * 650, z = -700 + rand() * 1500;
  if (x < COAST_X(z) + 30 || noise(x, z, 120, 92) < 0.55) continue;
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.1 + rand() * 0.7).toFixed(2), 1]);
}
for (let n = 0; n < 40; n++) {
  const a = rand() * Math.PI * 2, r = 48 + rand() * 35, x = OASIS.c[0] + Math.cos(a) * r, z = OASIS.c[1] + Math.sin(a) * r * 0.8;
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.5 + rand() * 0.6).toFixed(2), 1]);
}
for (let n = 0; n < 50; n++) {
  const a = rand() * Math.PI * 2, r = 95 + rand() * 60, x = GRUEN.c[0] + Math.cos(a) * r, z = GRUEN.c[1] + Math.sin(a) * r * 0.8;
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(1.1 + rand() * 0.5).toFixed(2), 0]);
}
// Saguaros on the Slickrock (Finn: "Maybe put a few cactuses down there"): leafy 3 is a cactus. Mostly near the rock trails,
// where you ride past them, and never in a half pipe.
for (let n = 0, put = 0; n < 4000 && put < 130; n++) {
  const x = -850 + rand() * 2250, z = 560 + rand() * 900;
  if (south(z) < 0.7 || inPipe(x, z) || !clearOf(x, z, 4) || MESAS.some(m => insidePoly(x, z, m.poly) && edgeDist(x, z, m.poly) < 12) || insidePoly(x, z, BPIT)) continue;
  if (pathGap(x, z) > 26 && rand() < 0.75) continue;
  TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.7 + rand() * 0.7).toFixed(2), 3]); put++;
}
// Cypresses along the gravel ring through the foothills, a pair every 22 m, and black pines along the back of Pine Beach.
for (const name of ['Chemin des Vignes', 'Lavender Lane', 'Olive Road', 'Sunflower Road']) { const line = resample(pathLine(name), 22); for (const [i, p] of line.entries()) {
  const hd = headingAt(line, i);
  for (const side of [-1, 1]) { const x = p[0] + Math.cos(hd) * side * 6.5, z = p[1] - Math.sin(hd) * side * 6.5; if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.9 + rand() * 0.3).toFixed(2), 0]); }
} }
for (const [i, p] of resample(BEACH_PATH, 13).entries()) {
  const d = Math.hypot(p[0] - 1500, p[1] - 430), out = 17 + (i % 3) * 5, x = 1500 + (p[0] - 1500) * (1 + out / d), z = 430 + (p[1] - 430) * (1 + out / d);
  if (clearOf(x, z, 3)) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.9 + rand() * 0.5).toFixed(2), 0]);
}
// Little stands of stone pine by the high trails and round the high lakes, three trees a hammock's length apart: the tops are
// open ground, and a hammock wants two trees (camp.js).
for (const line of [...['Grat Trail', 'Hut Road', 'Obergrat Trail', 'Wasserfall', 'Birkenweg', 'Westgratweg', 'Alm Road'].map(pathLine), ...[GRUEN, BLAU, SPIEGEL, MURMEL].map(lk => ringAround(lk.poly, lk.c, 44))]) {
  const pts = resample(line, 55);
  for (const [i, p] of pts.entries()) {
    const hd = headingAt(pts, i), side = i % 2 ? 1 : -1, cx = p[0] + Math.cos(hd) * side * 24, cz = p[1] - Math.sin(hd) * side * 24;
    const trio = [0, 1, 2].map(k => [cx + 2.5 * Math.sin(k * 2.094 + i), cz + 2.5 * Math.cos(k * 2.094 + i)]);
    if (north(cz) > 0.6 && trio.every(([x, z]) => clearOf(x, z, 6)) && pathGap(cx, cz) > 12) for (const [x, z] of trio) TREES.push([+x.toFixed(1), +z.toFixed(1), +(0.8 + rand() * 0.3).toFixed(2), 0]);
  }
}

// ---------- the game's places ----------
const PLACES = {
  town: TOWN, townFlat: 110,
  // Houses and shops (not halls, towers or sheds) get a porch on the side toward their street (main.js; looks only), and
  // some houses out of town keep hens (`hens`, chickens.js).
  buildings: BUILT.map(b => ({ ...b, x: +(+b.x).toFixed(1), z: +(+b.z).toFixed(1), ...(b.w >= 7 && b.d >= 6 && b.h >= 3.3 && b.h <= 8 && { porch: 1 }) })),
  coop: COOP,
  sheds: SHEDS,
  shopName: 'Hollis Square Cycles',
  lifts: [{ name: 'Hollis Gondola', from: GOND_BOTTOM, to: GOND_TOP, kind: 'gondola', mid: GOND_MID, top: 'the Alm' }, { name: 'Nordspitz Chair', from: NORD_BOTTOM, to: NORD_TOP, top: 'the Nordspitz' }, { name: 'Ostgrat Chair', from: OST_BOTTOM, to: OST_TOP, top: 'the Ostgrat' }, ...MORE_LIFTS, ...LATE_LIFTS],
  // The ferry: a boat between two docks, either way (Enter at either end).
  // The Loop Line (a railcar round the edge of the map; world.js moves each halt to clear ground beside its path) and the
  // tours somebody in town sends you on, one to each country (a step is a sight by name, or a place).
  loop: [
    { name: 'Alm Halt', area: 'the Nordkette', x: 80, z: -868 },
    { name: 'Shiosai Halt', area: 'Momiji', x: 1300, z: 272 },
    { name: 'Hoodoo Halt', area: 'the Slickrock', x: 440, z: 1335 },
    { name: 'Driftwood Halt', area: 'the Headlands', x: -1000, z: 590 },
  ],
  // Hang glider launches on the tops (the helicopter in town drops you at any of them), and the helipad.
  gliders: [
    { name: 'Nordspitz Launch', x: NORD_TOP[0] + 12, z: NORD_TOP[1] + 14 },
    { name: 'Ostgrat Launch', x: 548, z: -1118 },
    { name: 'Alm Launch', x: 98, z: -888 },
    { name: 'Murmelsee Launch', x: 990, z: -1188 },
    { name: 'Fog Ridge Launch', x: -742, z: -246 },
    { name: 'Bald Knob Launch', x: -722, z: 562 },
    { name: 'Mesa Launch', x: 420, z: 1235 },
  ],
  helipad: { name: 'Hollis Heliport', x: 70, z: 100 },
  tours: [
    { id: 'north', name: 'North: the Nordkette', from: 'Greta at the gondola station', steps: [
      { go: 'Ride the Hollis Gondola up to the Alm', x: GOND_TOP[0], z: GOND_TOP[1], r: 30, say: 'Greta was right: you can see the whole town from up here.' },
      { go: 'Find the cairn by the Spiegelsee', sight: 'Spiegelsee Cairn', say: 'The lake in the high hollow, flat as a mirror.' },
      { go: 'Stand at the cross on the Nordspitz', sight: 'Nordspitz Gipfelkreuz', say: 'The top of the map. Everything from here is downhill.' },
    ] },
    { id: 'east', name: 'East: Momiji', from: 'Mrs Tanaka at the café', steps: [
      { go: 'Ride out to the Momiji Corners Store', x: SHEDS[3][1], z: SHEDS[3][2], r: 25, say: 'Covered bridges all the way out. Mrs Tanaka says hello.' },
      { go: "Find the stonecutters' winch at Ishikiri Quarry", sight: "The Stonecutters' Winch", say: 'They cut the town hall out of this hole. Now it is full of sky.' },
      { go: 'See the Floating Gate from Pine Beach', sight: 'The Floating Gate', say: 'A red gate standing in the sea, and nobody else on the sand.' },
    ] },
    { id: 'south', name: 'South: the Slickrock', from: 'Ray at the co-op', steps: [
      { go: 'Ride down to the Redrock Trading Post', x: SHEDS[5][1], z: SHEDS[5][2], r: 25, say: 'Red dust on everything already. Ray said it would get in your teeth.' },
      { go: 'Go under Rainbow Bridge on The Halfpipe', sight: 'Rainbow Bridge', r: 14, say: 'In one wall and out the other, under thirty feet of rock.' },
      { go: 'Watch the rock turn from the Sunset Cairn', sight: 'Sunset Cairn', say: 'The rim. Sit a minute.' },
    ] },
    { id: 'west', name: 'West: the Headlands', from: 'Old Tom at the post office', steps: [
      { go: 'Climb to the cairn on Bald Knob', sight: 'Bald Knob Cairn', say: 'Grass, wind, and the sea on three sides.' },
      { go: 'Take the ferry and find the wreck of the Driftwood Queen', sight: 'The Driftwood Queen', r: 28, say: "Tom's father was her mate. He tells it differently every time." },
      { go: "Have one at Desmond's on Mango Cay", sight: "Desmond's Bar", r: 28, say: 'Over the red bridge to the end of the road. Desmond already knows your order.' },
    ] },
  ],
  ferries: [{ name: 'Driftwood Ferry', a: FERRY_A, b: FERRY_B, to: 'Driftwood Cay', back: 'Driftwood' }],
  bridges: BRIDGES.map(({ n, a, b, w, style }) => ({ n, a: a.map(v => +v.toFixed(1)), b: b.map(v => +v.toFixed(1)), w, ...(style && { style }) })),
  dominoes: TABLES,
  courses: [
    { name: 'Fog Ridge', at: [-640, -120], r: 140 },
    { name: 'Bald Knob', at: [-700, 620], r: 130 },
    { name: 'The Alm', at: [60, -960], r: 110 },
    { name: 'Tea Gardens', at: [1200, 880], r: 150 },
    { name: 'Slickrock Holes', at: [380, 1080], r: 140 },
  ],
  spawn: { x: -52, z: -5, heading: Math.PI / 2 },    // outside the co-op, facing east along College Avenue
  sprints: PATHS.filter(p => p.pace).map(p => [p.n, p.pace]),
  hides: [[-60, -26, 'behind the co-op'], [62, -42, 'under the clock tower'], [-18, -80, 'behind the steeple']],
};

// ---------- sights ----------
// Things to come across (Finn, 2026-12-20: "a little more just like density of cool stuff going on ... think about the areas of the
// map a little bit more"): each country's own landmarks, named, found once by riding or walking up to them (world.SIGHTS,
// sightMesh.js draws them). `on` sights stand over a trail (a gate you ride through: a is the trail's heading, w the gap between
// its posts); the others stand `off` metres to one side of a trail, and world.js moves each to the nearest clear spot.
{
  const spot = (name, f) => { const line = pathLine(name), i = Math.max(2, Math.min(line.length - 3, Math.round(f * (line.length - 1)))); return { line, i, p: line[i], hd: headingAt(line, i), half: PATHS.find(q => q.n === name).w }; };
  const on = (k, n, trail, f, say, more = {}) => { const { p, hd, half } = spot(trail, f); return { k, n, x: +p[0].toFixed(1), z: +p[1].toFixed(1), a: +hd.toFixed(3), w: +(2 * half + 1.6).toFixed(1), on: 1, say, ...more }; };
  const off = (k, n, trail, f, side, out, say, more = {}) => { const { p, hd } = spot(trail, f); return { k, n, x: +(p[0] + Math.cos(hd) * side * out).toFixed(1), z: +(p[1] - Math.sin(hd) * side * out).toFixed(1), a: +(hd + (side > 0 ? -1 : 1) * Math.PI / 2).toFixed(3), say, ...more }; };
  const put = (k, n, x, z, a, say, more = {}) => ({ k, n, x, z, a, say, ...more });
  // A row of gates along a trail, 5 m apart: one sight, found at its first gate.
  const row = (n, trail, f, count, say) => { const { line, i, half } = spot(trail, f); return { k: 'torii', n, x: +line[i][0].toFixed(1), z: +line[i][1].toFixed(1), a: +headingAt(line, i).toFixed(3), w: +(2 * half + 1.6).toFixed(1), on: 1, say,
    more: [...Array(count - 1).keys()].map(c => { const j = Math.min(line.length - 3, i + Math.round((c + 1) * 5 / 3)); return [+line[j][0].toFixed(1), +line[j][1].toFixed(1), +headingAt(line, j).toFixed(3)]; }) }; };
  PLACES.sights = [
    // Hollis Square
    put('statue', 'The Founder on his High Wheel', 15, 13, 0, 'Ezra Hollis, bronze, on the penny-farthing he rode in from the coast in 1884. Somebody has left a bottle cap on the plinth.'),
    put('fountain', 'The Common Fountain', -150, -112, 0, 'Three tiers of green copper on Hollis Common. Students wash their chains in it. The college asks them not to.'),
    off('bench', 'The Reading Bench', "Scholar's Walk", 0.5, 1, 3, 'A bench with a brass plate: "Sit. The reading will keep."'),
    off('anchor', 'The Mill Wheel Anchor', 'Mill Race', 0.78, -1, 4, 'An anchor a long way from any ship, left where the old mill stood. Nobody remembers who dragged it up the river.'),
    // The Nordkette
    put('cross', 'Nordspitz Gipfelkreuz', NORD_TOP[0] - 14, NORD_TOP[1] - 10, 0.4, 'The summit cross on the Nordspitz, with a tin box bolted to it. The book inside is mostly complaints about the wind.'),
    put('cross', 'Ostgrat Gipfelkreuz', OST_TOP[0] + 12, OST_TOP[1] - 12, -0.3, 'A larch-wood cross over Blausee. On a clear day you can see the sea from here, and the islands.'),
    off('cairn', 'The West Cairn', 'Grat Trail', 0.02, 1, 4, 'A cairn as tall as you at the west end of the Grat. Everyone who passes adds a stone. You add a stone.'),
    off('bench', 'Stadtblick', 'Höhenweg', 0.5, 1, 3, 'The town-view bench on the Höhenweg: the whole of Hollis Square under your feet, and the river going off to the sea.'),
    off('cairn', 'Steinmann', 'Seeblick', 0.4, -1, 4, 'A stone man on the way down to the coast, built where the path is hardest to find in fog.'),
    off('lantern', 'The Alm Wayside Shrine', 'Hut Road', 0.85, 1, 3.5, 'A little wayside shrine below the Alm. Somebody keeps the candle lit; nobody has seen who.'),
    // Momiji
    row('Senbon Torii', 'Fox Shrine Trail', 0.42, 9, 'Nine red gates in a row up the hill, each paid for by somebody whose bike was stolen and came back.'),
    off('shrine', 'The Fox Shrine', 'Fox Shrine Trail', 0.58, 1, 4.5, 'A small red shrine with two stone foxes. One holds a key in its mouth, the other a spoke.'),
    on('torii', 'Kasumi Gate', 'Kasumi Lake Loop', 0.5, 'A single gate on the lake shore. In the morning mist it seems to stand on the water.'),
    off('lantern', 'The Lily Pond Lantern', 'Lily Pond Loop', 0.3, 1, 3, 'A stone lantern green with moss. Frogs sit in the window of it as if it were theirs.'),
    off('lantern', 'The Riverwalk Lantern', 'Sakura Riverwalk', 0.35, -1, 3.5, 'A stone lantern under the cherries on the Sakura. Petals collect in its roof in spring.'),
    on('torii', 'Tea Garden Gate', 'Tea Garden Trail', 0.3, 'The gate to the tea gardens. The rows beyond it are older than the town.'),
    off('bench', 'Moon-viewing Bench', 'Maple Run', 0.2, 1, 3, 'A bench facing east over nothing in particular, for the moon to come up over.'),
    // The Slickrock
    on('arch', 'Keyhole Arch', 'Hoodoo Alley', 0.35, 'A sandstone arch right over the trail. You duck, though there is room for three of you.'),
    on('arch', 'The Eye of the Whale', 'Whaleback', 0.55, 'A hole worn clean through a fin of rock, and the trail goes through it.'),
    off('hoodoo', 'The Chess Pieces', 'Petrified Dunes', 0.5, 1, 7, 'Five hoodoos in a huddle, capped with harder stone: a king, a queen and three that might be pawns.'),
    off('hoodoo', 'Teetering Rock', 'Red Ledge', 0.5, -1, 6, 'A boulder the size of a shed on a neck of rock the size of a bucket. It has been about to fall for ten thousand years.'),
    off('cairn', 'Sunset Cairn', 'Sunset Rim', 0.5, 1, 4, 'A cairn on the rim, where people sit to watch the rock go from red to purple.'),
    off('hoodoo', 'The Sentinels', 'Gooseneck', 0.5, 1, 6, 'Three tall hoodoos keeping watch over the Gooseneck.'),
    // The Headlands and the islands
    off('lighthouse', 'Point Hollis Light', 'Coastal Trail', 0.3, 1, 9, 'The lighthouse on the point: white with a red band, built after the Driftwood Queen went down. It still turns.', { r: 30 }),
    off('bench', 'Whale Watch', 'Bluff Trail', 0.45, 1, 3, 'A bench on the bluff. Carved in the back: "saw one, March 9th. Then nothing for six years. Worth it."'),
    off('cairn', 'Bald Knob Cairn', 'Knob Trail', 0.5, 1, 4, 'The top of Bald Knob, marked with a heap of stones and one bicycle bell that rings when it blows.'),
    off('anchor', "The Queen's Anchor", 'Harbour Road', 0.8, 1, 5, 'The anchor of the Driftwood Queen, brought up in a net. The harbour paints it every spring.'),
    off('wreck', 'The Driftwood Queen', 'Driftwood Cay Loop', 0.5, 1, 6, 'The ribs of the ferry before this one, on the beach where she came ashore. Gulls nest in the bow.'),
    put('beachbar', "Desmond's Bar", -1322, -292, 2.4, 'A palm-thatch bar on the sand beside the bike shed: four stools, a shelf of bottles, a blender that runs off a bicycle, and two surfboards nobody has seen move. Desmond will true your wheel between rounds.'),
    off('lantern', 'The Rum Lantern', 'Mango Cay Loop', 0.5, -1, 3.5, 'A ship\'s lantern on a post at the far end of Mango Cay. Desmond lights it when the bar is open, which is always.'),
    // Area by area (Finn, 2026-12-20): more arches, the gate in the bay, the quarry crane.
    on('arch', 'Rainbow Bridge', 'The Halfpipe', 0.5, 'A span of red rock right over the half pipe, thirty feet up. You go under it leaning one way and come out leaning the other.', { big: 2.1, w: 15 }),
    on('arch', 'Double Arch', 'Snake Run', 0.45, 'Two arches off one buttress, one behind the other, and the Snake Run goes under both.', { big: 1.8, w: 14 }),
    on('arch', 'Delicate Arch', 'Sunset Rim', 0.25, 'It stands by itself on the bare rim like a doorway somebody forgot to build the house round.', { big: 1.6 }),
    on('arch', "Coyote's Window", 'Toilet Bowl', 0.5, 'A window in the wall of the bowl. Something watches from it at dusk; it has never been the same something twice.', { big: 1.6, w: 14 }),
    put('torii', 'The Floating Gate', GATE[0], GATE[1], Math.PI / 2, 'A red gate standing in the bay, a stone\'s throw off Pine Beach. At high tide it floats. At low tide people walk out and leave coins in the cracks.', { on: 1, w: 5, r: 34, afloat: 1 }),
    off('lantern', 'The Beach Lantern', 'Pine Beach', 0.5, 1, 4, 'A stone lantern under the black pines at the back of the beach, lit for the boats that don\'t come in any more.'),
    off('anchor', "The Stonecutters' Winch", 'Ishikiri Rim', 0.5, 1, 4, 'What is left of the winch that lifted the college out of this hole, block by block. The water came up the winter they stopped.'),
    off('cairn', 'Spiegelsee Cairn', 'Spiegelsee Loop', 0.5, 1, 4, 'A cairn on the far shore. On a still morning there are two of it.'),
    off('bench', 'Murmelbank', 'Murmelsee Loop', 0.5, 1, 3, 'A bench by the lake the marmots whistle over. They whistle at you. It is not a compliment.'),
    off('bench', 'The Lavender Bench', 'Lavender Lane', 0.6, 1, 4, 'A bench in the middle of the purple, humming with bees. Somebody has scratched a boules score into the arm.'),
    off('bench', 'Sea Lion Bench', 'Sea Lion Point', 0.5, 1, 3, 'A bench above the rocks where the sea lions haul out and argue.'),
    // Map pass two (Finn, 2026-12-21: "almost just a little bit too much like empty space ... variety should be kind of key"): the emptiest
    // stretches of named trail (190 to 280 m from anything to see) each get something of their country's, in eleven new kinds.
    put("hives", "The Larch Honey Hives", 818.8, -941.5, 0.449, "Six painted hives under the larches. The honey is dark and tastes of resin. A note says: take a jar, leave a tube."),
    put("skull", "Longhorn Post", -258.6, 1365.8, -2.851, "A steer's skull wired to a fence post with nothing left of the fence. Someone has hung a derailleur from one horn."),
    put("signpost", "The Five-Way Fingerpost", -584.5, -567.3, 1.099, "Five arms, five places, five distances in a unit nobody uses any more. One arm just says ONWARD."),
    put("tub", "The Hot Spring Tub", -228.6, 964.3, 0.329, "A stock tank plumbed to a warm seep in the rock. The water is the colour of tea and exactly right."),
    put("jizo", "Six Jizo", 953.5, -219.8, 0.309, "Six small stone figures in red bibs by the trail, for travellers. One wears a cycling cap. Nobody has taken it off him."),
    put("wagon", "The Borax Wagon", -405.3, 832.4, -2.321, "A freight wagon with wheels taller than you, left where the mules gave up. The rock has not rusted it in a hundred years."),
    put("trough", "Wurzelbrunnen", 293.9, -711.9, -2.241, "A spring piped into a hollowed log. The water is so cold it hurts your teeth. Fill your bottle."),
    put("table", "The Brotzeit Table", -93.3, -674.6, -2.311, "A plank table by the brook, with a bread knife chained to it. The chain is long enough for bread and no longer."),
    put("cairn", "Coyote Cairn", -752.8, 910.7, -2.131, "A cairn where the flow trail tips over the edge. The top stone is always a different stone."),
    put("hoodoo", "The Bowling Pins", 214.3, 1374.0, -3.091, "A rack of hoodoos at the end of the alley. Nobody has bowled a strike. People have tried."),
    put("tub", "The Cedar Bath", 1351.3, 4.4, -1.031, "A cedar soaking tub fed by a bamboo pipe, at the far end of the loop. There is a rule about washing first. Follow it."),
    put("signpost", "The Ledge Warning", 155.1, 1169.9, -2.461, "A post with one board: STEEP. And under it, in another hand: TOLD YOU."),
    put("hayhut", "The Heustadl", -268.3, -1160.4, -0.831, "A hay hut of grey larch boards on the high meadow, older than the lifts. It smells of last summer."),
    put("windpump", "Cottonwood Windpump", 79.1, 642.1, 0.189, "A windpump creaking round over a dry tank. When it blows from the south it brings up a cupful."),
    put("table", "The Marmots' Table", 999.5, -849.2, -3.451, "A picnic table the marmots have claimed. They leave when you sit down and come back when you open anything."),
    put("scarecrow", "The Rice Scarecrow", 1004.0, 397.2, -1.621, "A scarecrow in a straw hat and somebody's old club jersey, guarding the paddies. The crows sit on its arms."),
    put("signpost", "Kehre Neun", -334.1, -595.0, -3.161, "Hairpin nine of Alpine Road, numbered like the ones on a famous pass. Painted on the tarmac under it: a name, and ALLEZ."),
    put("lantern", "The East Ridge Lantern", 1015.2, -532.1, -3.311, "A stone lantern among the birches, a long way from any shrine. It marks nothing anyone can remember."),
    put("signpost", "Land's End Post", -858.6, 1305.8, -2.851, "A signpost on the last of the land. Every arm points out to sea. The distances are very large."),
    put("skull", "The Ram's Skull", 810.3, 756.3, -3.981, "A bighorn skull set on a rock where the Gooseneck doubles back, horns curled right round. It faces the trail."),
    put("hives", "The Root Trail Hives", 302.3, -527.8, -0.721, "A row of hives in a clearing off the Wurzelweg, humming. The bees work the vineyards below and come home uphill."),
    put("trough", "Gratbrunnen", 747.7, -1236.6, 1.019, "The highest water on the range, a trickle into a log trough. It runs all summer, from somewhere above that has no above."),
    put("table", "Kehre Rest", -523.0, -383.6, -4.631, "A table and benches where Alpine Road first lets up. Carved in it: every rider who stopped here on the way up, and not one on the way down."),
    put("wagon", "The Ore Cart", 832.1, 1146.1, -0.671, "A mine cart on six feet of rail going nowhere, on the back of the Whaleback. It rolls if you push it. It rolls back."),
    put("scarecrow", "The Orchard Scarecrow", 573.1, -31.8, 1.419, "A scarecrow among the apple trees in a helmet that failed inspection. It keeps the birds off better than it kept the rider."),
    put("hoodoo", "The Mushroom", 473.2, 614.0, -0.031, "One fat hoodoo with a cap twice its width. People eat lunch in its shade and move round it with the sun."),
    put("signpost", "The Far Corner Post", 1361.1, 1179.1, -0.961, "The post at the far corner of everything. One board: YOU ARE HERE. NOTHING ELSE IS."),
    put("hives", "Cottonwood Hives", -18.6, 437.0, -3.071, "White hives in the shade of the cottonwoods, the only cool place for a mile. The bees know it too."),
  ];
}

// ---------- write ----------
let lo = Infinity;
for (const v of H) lo = Math.min(lo, v);
const dm = new Int16Array(H.length);
H.forEach((v, k) => { dm[k] = Math.round((v - lo) * 10); });
const shift = lo;
// Biomes (src/biomes.js; looks only, so nothing placed in the world moves): each country's own trees and ground, and the little
// countries inside them. Heights (lo, hi) are above the lowest ground. Big ones first: where two overlap the stronger wins, the later on a tie.
const BIOMES = [
  // North. Dark spruce on the lower slopes, a belt of larch above it (gold in autumn, bare in winter), then stunted pines and tundra.
  { n: 'Fichtenwald', x: 0, z: -620, rx: 1700, rz: 330, edge: 0.25, hi: 200, needles: [0x1f4f33, 0x24573a, 0x1b4a30], tall: 1.25, wide: 1.05, floor: 0x5b4a33, summer: [0x3f6e35, 0x467538], bush: 0x3f6a3a },
  { n: 'Lärchenwald', x: 0, z: -1000, rx: 1700, rz: 560, edge: 0.2, lo: 200, hi: 285, larch: true, needles: [0x5f9a48, 0x6aa550, 0x57903f], tall: 1.1, wide: 0.85, floor: 0x8a7a45, grass: 0x7fa850, autumn: [0xe0b040, 0xd9772b, 0xe8c050] },
  { n: 'Krummholz', x: 0, z: -1150, rx: 1700, rz: 520, edge: 0.2, lo: 255, hi: 315, evergreen: true, needles: [0x2f5a35, 0x35603a, 0x29522f], summer: [0x4a6a3a, 0x55703c], tall: 0.22, wide: 0.9, floor: 0x7f8658, grass: 0x8f9f60, bush: 0x355f38 },
  { n: 'Hochalm', x: 0, z: -1150, rx: 1700, rz: 520, edge: 0.2, lo: 315, needles: [0x3a5f3a, 0x44663c], tall: 0.5, wide: 0.75, floor: 0x8f9366, grass: 0x9aa565, summer: [0x6f8a45], autumn: [0xb5622a, 0xc98a2e], bush: 0x8a5a35 },
  // East. Maple hills in scarlet, birches along the upper Sakura, tea-green terraces, and tall dark cedars round the Fox Shrine.
  { n: 'Momiji hills', x: 1000, z: 150, rx: 520, rz: 520, edge: 0.35, summer: [0x4f8a3a, 0x5a9440, 0x6a9a3a], autumn: [0xc8322a, 0xd9482b, 0xb5282e, 0xe0672b, 0xd8a03a, 0xc8322a], floor: 0x8a4a32, grass: 0x6fa548, bush: 0x9a3a2e },
  { n: 'Birch flats', x: 1120, z: -420, rx: 300, rz: 260, edge: 0.35, summer: [0x7fae4a, 0x8ab852], autumn: [0xf0cf45, 0xe8c23a, 0xf5d95a], tall: 1.2, wide: 0.7, floor: 0xb39a52, grass: 0x8ab04c },
  { n: 'Tea terraces', x: 1200, z: 880, rx: 240, rz: 200, edge: 0.35, evergreen: true, summer: [0x3f7a3a, 0x4a8540], tall: 0.6, wide: 1.1, grass: 0x6fb44a, floor: 0x5f7a3a, bush: 0x3f7a3a },
  { n: 'Sugi grove', x: 1450, z: -290, rx: 150, rz: 170, edge: 0.4, needles: [0x1d4a35, 0x22523a], tall: 1.7, wide: 0.9, evergreen: true, summer: [0x2f5f3a], floor: 0x6a4030, grass: 0x4f8a45, bush: 0x2f5f3a },
  // South. Juniper and sage on red sand, gold cottonwoods down the washes on the way there, and the oasis, green all year.
  { n: 'Cottonwood wash', x: -60, z: 520, rx: 420, rz: 190, edge: 0.4, summer: [0x6f9a3f, 0x7aa545], autumn: [0xf0c63a, 0xe8b830, 0xf5d24a], tall: 1.15, grass: 0xa9a55a, floor: 0xa58a55, bush: 0x8a8a4a },
  { n: 'Juniper flats', x: 150, z: 1080, rx: 1150, rz: 470, edge: 0.3, evergreen: true, needles: [0x5a7048, 0x657a4f, 0x4f6642], summer: [0x6a7a4a, 0x73824f, 0x5f7044], tall: 0.55, wide: 0.9, grass: 0xb5a068, floor: 0xb07f58, bush: 0x8a8f66, strata: [0xb5522f, 0xd08a5e, 0xa8432a, 0xe2b48c, 0xbf6540, 0xc98f7c, 0x9c3f2a, 0xdca67c] },
  { n: 'Hidden Oasis', x: OASIS.c[0], z: OASIS.c[1], rx: 120, rz: 105, edge: 0.45, evergreen: true, summer: [0x3f9a3a, 0x4aa844, 0x35903a], needles: [0x3f8a3f], tall: 1.25, wide: 1.1, grass: 0x55b04a, floor: 0x4f8a3f, bush: 0x3f9a3a },
  // West. Golden grass and wide, dark live oaks; redwoods in the fog on the ridge; wind-bent grey scrub along the bluffs.
  { n: 'Golden hills', x: -820, z: 120, rx: 430, rz: 900, edge: 0.3, evergreen: true, summer: [0x45602f, 0x4f6a33, 0x3f5a2c], needles: [0x3f6238, 0x466a3c], tall: 0.75, wide: 1.3, grass: 0xc9b25a, floor: 0xa99a58, bush: 0x6a7a45 },
  { n: 'Fog forest', x: -740, z: -250, rx: 190, rz: 220, edge: 0.4, needles: [0x1f4a33, 0x245238, 0x1a4430], tall: 1.8, wide: 1.15, evergreen: true, summer: [0x2f5a35], floor: 0x7a4a36, grass: 0x5f9248, bush: 0x2f6a3a },
  { n: 'Bluff scrub', x: -1060, z: 200, rx: 130, rz: 880, edge: 0.4, evergreen: true, summer: [0x7a8a62, 0x86956a], needles: [0x66785a], tall: 0.5, wide: 1.2, grass: 0xb7b57a, floor: 0xa7a070, bush: 0x8a9a72 },
  // The islands: green all year.
  { n: 'Mango Cay', x: -1345, z: -335, rx: 130, rz: 160, edge: 0.3, evergreen: true, summer: [0x3fa040, 0x4aae48, 0x58b83f], needles: [0x3f9040], grass: 0x74bf52, floor: 0x5fa548, bush: 0x3fa040 },
  { n: 'Driftwood Cay', x: -1355, z: 610, rx: 120, rz: 135, edge: 0.3, evergreen: true, summer: [0x4f9a45, 0x5aa54a], needles: [0x4a8a45], tall: 0.8, grass: 0x9ab85a, floor: 0x8aa558, bush: 0x6a9a55 },
  // The foothills: cypress and vines, lavender, silver olives, sunflowers; and black pines over the sand at Shiosai Bay.
  { n: 'Vineyards', x: 300, z: -330, rx: 230, rz: 125, edge: 0.4, evergreen: true, needles: [0x1f3f2c, 0x244532], tall: 1.7, wide: 0.42, summer: [0x6a8f3a, 0x74993f], autumn: [0xc9a227, 0xb5482a, 0xd8b23a], grass: 0x8fa84a, floor: 0x8a7a4a, bush: 0x5f8a3a },
  { n: 'Lavender', x: 360, z: 440, rx: 215, rz: 110, edge: 0.4, evergreen: true, needles: [0x1f3f2c, 0x244532], tall: 1.7, wide: 0.42, summer: [0x6f8a55, 0x7a9460], grass: 0x9a86c8, floor: 0x8a7ab0, bush: 0x8a74c0 },
  { n: 'Olive groves', x: -400, z: 185, rx: 165, rz: 140, edge: 0.4, evergreen: true, needles: [0x1f3f2c, 0x244532], tall: 1.7, wide: 0.42, summer: [0x8a9a78, 0x94a482, 0x7f9070], grass: 0xb8ad68, floor: 0xa89a62, bush: 0x8a9a78 },
  { n: 'Sunflowers', x: -470, z: -200, rx: 140, rz: 180, edge: 0.4, evergreen: true, needles: [0x1f3f2c, 0x244532], tall: 1.7, wide: 0.42, summer: [0x5f8a3a, 0x699440], grass: 0xe0c040, floor: 0xb8a040, bush: 0xe0b830 },
  { n: 'Pine Beach', x: 1330, z: 430, rx: 110, rz: 260, edge: 0.4, evergreen: true, needles: [0x24452f, 0x2a4c34], tall: 0.85, wide: 1.5, summer: [0x4f7a3a], grass: 0xd8cfa0, floor: 0xcfc493, bush: 0x5a7a45 },
  // Between town and Momiji: apple orchards, small round trees that go red and yellow.
  { n: 'Orchards', x: 470, z: 130, rx: 200, rz: 130, edge: 0.45, summer: [0x5a8f3a, 0x64993f], autumn: [0xd9482b, 0xe8b830, 0xc8322a, 0xa8b03a], tall: 0.65, wide: 0.95, grass: 0x74a84a },
];
const out = {
  name: 'Four Winds', size: SIZE, cell: CELL, base: BASE + +shift.toFixed(1), steeper: 1,
  height: Buffer.from(dm.buffer).toString('base64'),
  paths: pieces.map(p => ({ k: p.k, w: p.w, n: p.n, p: poly(p.line), ...(p.groomed && { c: 1 }) })),
  water: WATER.map(w => ({ n: w.n, y: +(w.y - shift).toFixed(2), p: poly(w.poly) })),
  open: OPEN.map(o => ({ t: o.t, n: o.n, p: poly(o.p) })),
  jumps: JUMPS.map(([x, z, a, len, h, kind]) => [+(+x).toFixed(1), +(+z).toFixed(1), +a.toFixed(3), len, +h.toFixed(2), kind]),
  berms: BERMS,
  rocks: ROCKS.map(r => r.map(v => +(+v).toFixed(2))),
  trees: TREES,
  biomes: BIOMES,
  places: PLACES,
  credit: 'Four Winds: made up.',
};
writeFileSync(new URL('../src/fourwinds.js', import.meta.url), '// Generated by tools/build_fourwinds.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(out) + ';\n');
const km = k => (pieces.filter(p => p.k === k).reduce((s, p) => s + lengthOf(p.line), 0) / 1000).toFixed(1);
console.log(`wrote src/fourwinds.js: ${pieces.length} path pieces (road ${km('road')} km, gravel ${km('gravel')} km, dirt ${km('dirt')} km, rock ${km('rock')} km), ${WATER.length} water bodies, ${BRIDGES.length} bridges (${BRIDGES.map(b => `${b.n} ${Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]).toFixed(0)} m`).join(', ')}), ${JUMPS.length} jumps, ${BERMS.length} berms, ${ROCKS.length} rocks, ${TREES.length} planted trees, ${BUILT.length} buildings, ${TABLES.length} dominoes tables. Ground ${(H.reduce((a, b) => Math.max(a, b), 0) - lo).toFixed(0)} m from lowest to highest.`);
// How steep it is: the share of each kind of path's length steeper than 8, 12 and 18% (over 12 m of path), and of the land itself.
{
  const share = ps => { let n = 0, a = 0, b = 0, c = 0; for (const p of ps) { const L = resample(p.line, 3); for (let i = 4; i < L.length; i++) { const g = Math.abs(hAt(...L[i]) - hAt(...L[i - 4])) / 12; n++; a += g > 0.08; b += g > 0.12; c += g > 0.18; } } return n ? `${(a / n * 100).toFixed(0)}/${(b / n * 100).toFixed(0)}/${(c / n * 100).toFixed(0)}%` : '-'; };
  const named = pieces.filter(p => p.n);
  let n = 0, a = 0, b = 0, c = 0;
  for (let x = -HALF + 20; x < HALF - 20; x += 12) for (let z = -HALF + 20; z < HALF - 20; z += 12) if (!wetAt(x, z)) { const g = Math.hypot(hAt(x + 6, z) - hAt(x - 6, z), hAt(x, z + 6) - hAt(x, z - 6)) / 12; n++; a += g > 0.15; b += g > 0.3; c += g > 0.5; }
  console.log(`${spurs} m of trail that doubled back on itself left out`);
  console.log(`steeper than 8/12/18%: road ${share(named.filter(p => p.k === 'road'))}, gravel ${share(named.filter(p => p.k === 'gravel'))}, dirt ${share(named.filter(p => p.k === 'dirt' && !p.park))}, park ${share(named.filter(p => p.park))}, rock ${share(named.filter(p => p.k === 'rock'))}; land steeper than 15/30/50%: ${(a / n * 100).toFixed(0)}/${(b / n * 100).toFixed(0)}/${(c / n * 100).toFixed(0)}%; islands: ${['Mango Cay Loop', 'Driftwood Cay Loop', 'Coconut Run', 'Castaway'].map(k => k + ' ' + share(named.filter(p => p.n === k))).join(', ')}`);
}
console.log('lifts', PLACES.lifts.map(l => `${l.name} ${(hAt(...l.to) - hAt(...l.from)).toFixed(0)} m up`).join(', '));
