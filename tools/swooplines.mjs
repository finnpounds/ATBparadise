// Draws Redrock's carved lines (src/swoopLines.js): `node tools/swooplines.mjs [name]`, about two minutes (LINE_MS=40000 looks longer at each).
// Each goes from trail to trail through ground with nothing on it. Thousands of random strings of linked bends are thrown along the corridor in
// WANT, and the one kept falls most evenly and keeps clear of everything placed, of other trails but for a crossing, and of itself. Prints
// { name, at, y } rows for swoopLines.js. It is dice, so a new run draws other lines: the ones in the game were picked on 2026-12-24, and a row
// is replaced only to change that line. The `on` rows (bends of the old rock trails turning 25 degrees or more, with everything placed at
// least 1.5 m clear of them), PLANTED and PILES came from the same clear ground by throwaway scripts.
process.env.MAP ??= 'fourwinds';
const world = await import('../src/world.js'), V = await import('../src/venues.js'), { CAMPSITES } = await import('../src/camp.js');
const { land } = await import('./quiet.mjs'), { clubGround } = await import('../src/clubs.js'), { RAIL } = await import('../src/railway.js');
const { paintKeep } = await import('../src/golfkeep.js');

// via: [x, z, how far it may stray] from trail to trail; cross: trails it may cross on the way; h0, h1: the way it sets off and comes in (heading);
// tail: [metres, degrees turned] pieces on from the end, drawn by hand (Slipstream's spiral under the railway).
const WANT = [
  { name: 'Slipstream', via: [[812, 962], [770, 1010, 8], [690, 1020, 10], [610, 1003, 6], [530, 968, 8], [430, 945, 8], [365, 935, 3], [300, 918, 1]], h1: -1.6, tail: [[8, 0], [86, 200], [36, -25]], cross: 2, close: 46 },
  { name: 'Coriolis', via: [[-157, 943], [-152, 985, 5], [-105, 1020, 8], [-50, 1040, 10], [60, 1060, 10], [130, 1040, 8], [195, 1035, 6], [262, 985, 3]], cross: 1, h0: 0.2, h1: 1.75 },
  { name: 'Roadrunner', via: [[200, 1100], [240, 1120, 8], [290, 1175, 8], [300, 1250, 8], [312, 1331]] },
  { name: 'Cinnamon Roll', via: [[552, 667], [500, 690, 3], [470, 735, 8], [452, 790, 8], [410, 840, 8], [348, 886, 2]], cross: 1 },
];
const STEP = 2, RADIUS = [12, 18], AIM = [0.7, 1.15];                 // metres between points; how a bend turns; how far off the way there it points (radians)
const X0 = -620, Z0 = 640, NX = 1581, NZ = 841, FAR = 60;            // the square of the map looked at, a metre a cell

await land();
const heights = new Float32Array(NX * NZ), wet = new Uint8Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { heights[j * NX + i] = world.height(X0 + i, Z0 + j); wet[j * NX + i] = world.surfaceAt(X0 + i, Z0 + j) === 'water' ? 1 : 0; }
// Metres from each cell to the nearest of a list of [x, z, radius].
function distances(list, reach) {
  const D = new Float32Array(NX * NZ).fill(FAR);
  for (const [x, z, r] of list) for (let j = Math.max(0, Math.floor(z - Z0 - r - reach)); j <= Math.min(NZ - 1, z - Z0 + r + reach); j++) for (let i = Math.max(0, Math.floor(x - X0 - r - reach)); i <= Math.min(NX - 1, x - X0 + r + reach); i++) {
    const d = Math.hypot(i + X0 - x, j + Z0 - z) - r;
    if (d < D[j * NX + i]) D[j * NX + i] = d;
  }
  return D;
}
const along = (a, b, r) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); return Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r]); };
const ground = new Set(clubGround().map(([x, z]) => `${x},${z}`));
const placed = distances([
  ...paintKeep().filter(([x, z, r]) => r < 20 && !ground.has(`${x},${z}`)).map(([x, z, r]) => [x, z, Math.min(r, 10)]), ...clubGround().map(([x, z]) => [x, z, 10]),
  ...world.JUMPS.map(j => [j[0], j[1], j[3] / 2 + 6]), ...world.BERMS.flatMap(b => b.p.flatMap((x, i) => i % 2 ? [] : [[x, b.p[i + 1], 7]])),
  ...V.COURSES.flatMap(c => c.holes.flatMap(h => along(h.tee, h.basket, 6))),
  ...RAIL.lines.flatMap(l => [...l.pts.filter(p => p.kind !== 'tun' && p.y - p.g < 5.5).map(p => [p.x, p.z, 9]), ...l.piers.map(p => [p.x ?? p[0], p.z ?? p[1], 3])]),
].filter(q => Number.isFinite(q[0]) && Number.isFinite(q[1])), 14);
const treads = distances(world.PATHS.flatMap(p => p.pts.flatMap((x, i) => i % 2 || i + 2 >= p.pts.length ? [] : along([x, p.pts[i + 1]], [p.pts[i + 2], p.pts[i + 3]], p.half))), 22);
const at = (A, x, z) => { const i = Math.round(x - X0), j = Math.round(z - Z0); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : A[j * NX + i]; };

let seed = 7;
const roll = () => { seed = Math.imul(seed ^ seed >>> 15, seed | 1); seed ^= seed + Math.imul(seed ^ seed >>> 7, seed | 61); return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
const between = (a, b) => a + (b - a) * roll(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function smooth(a, reach, rounds, pinned) {
  let out = a;
  for (let r = 0; r < rounds; r++) out = out.map((v, i) => { if (pinned?.[i]) return v; let s = 0; for (let d = -reach; d <= reach; d++) s += out[Math.min(out.length - 1, Math.max(0, i + d))]; return s / (2 * reach + 1); });
  return out;
}
// One throw: bends to either side by turns along the corridor, an easy curve home, and the tail; in even steps.
function draw(L) {
  const via = L.via.map(([x, z, stray = 0]) => [x + between(-stray, stray), z + between(-stray, stray)]), end = via.at(-1), pts = [via[0]];
  let [x, z] = via[0], h = L.h0 ?? Math.atan2(via[1][0] - x, via[1][1] - z), leg = 0, side = roll() < 0.5 ? 1 : -1;
  const go = () => { x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; pts.push([x, z]); };
  for (let bend = 0; bend < 40 && Math.hypot(end[0] - x, end[1] - z) > (L.close ?? 42); bend++) {
    let ux, uz, off;
    for (;; leg++) {
      const [ax, az] = via[leg], [bx, bz] = via[leg + 1], len = Math.hypot(bx - ax, bz - az);
      ux = (bx - ax) / len; uz = (bz - az) / len; off = (x - ax) * uz - (z - az) * ux;
      if (leg >= via.length - 2 || (x - ax) * ux + (z - az) * uz < len - 16) break;
    }
    const to = Math.atan2(ux, uz) + side * Math.max(0.25, Math.min(1.4, between(...AIM) - side * off * 0.03)), turn = wrap(to - h), n = Math.max(2, Math.round(Math.abs(turn) * between(...RADIUS) / 0.8 / STEP));
    const bent = Array.from({ length: n }, (_, i) => Math.min(1, (i + 0.5) / n / 0.2, (1 - (i + 0.5) / n) / 0.2)), sum = bent.reduce((a, b) => a + b);   // eased in and out over a fifth of it
    for (const k of bent) { h += turn * k / sum; go(); }
    for (let i = Math.round(between(0, 5)); i > 0; i--) go();
    side = -side;
  }
  const h1 = L.h1 ?? Math.atan2(end[0] - x, end[1] - z), m = Math.hypot(end[0] - x, end[1] - z) * 1.1, n = Math.round(m / STEP), from = [x, z];
  for (let i = 1; i <= n; i++) {
    const t = i / n, a = 2 * t ** 3 - 3 * t * t + 1, b = (t ** 3 - 2 * t * t + t) * m, c = 3 * t * t - 2 * t ** 3, d = (t ** 3 - t * t) * m;
    pts.push([a * from[0] + b * Math.sin(h) + c * end[0] + d * Math.sin(h1), a * from[1] + b * Math.cos(h) + c * end[1] + d * Math.cos(h1)]);
  }
  [x, z] = end; h = h1;
  for (const [len, deg] of L.tail ?? []) for (let i = 0, n = Math.round(len / STEP); i < n; i++) { const t = (i + 0.5) / n; h += deg / 57.3 * Math.min(1, t / 0.15, (1 - t) / 0.15) / 0.85 / n; go(); }
  const out = [pts[0]];
  for (let i = 1, need = STEP; i < pts.length; i++) {
    let [px, pz] = pts[i - 1], left = Math.hypot(pts[i][0] - px, pts[i][1] - pz);
    while (left >= need) { px += (pts[i][0] - px) * need / left; pz += (pts[i][1] - pz) * need / left; out.push([px, pz]); left -= need; need = STEP; }
    need -= left;
  }
  return out;
}
// What is wrong with a line, summed; and its heights: the land's, smoothed, but held where another trail is.
function judge(P, L) {
  const n = P.length, head = P.map((_, i) => Math.atan2(P[Math.min(n - 1, i + 1)][0] - P[Math.max(0, i - 1)][0], P[Math.min(n - 1, i + 1)][1] - P[Math.max(0, i - 1)][1]));
  const curve = smooth(head.map((_, i) => wrap(head[Math.min(n - 1, i + 1)] - head[Math.max(0, i - 1)]) / (2 * STEP)), 1, 1);
  const gap = P.map(p => at(treads, ...p)), near = gap.map(d => d < 7), raw = P.map(([x, z]) => at(heights, x, z));
  let cost = 0, crossed = 0, turned = 0;
  for (let i = 0; i < n; i++) {
    const clear = at(placed, ...P[i]);
    if (clear < 3) cost += (3 - clear) * 2 + 4;
    if (at(wet, ...P[i])) cost += 50;
    if (Math.abs(curve[i]) > 1 / 10.5) cost += 3;                                       // tighter than a bank can carry
    if (near[i] && Math.abs(curve[i]) > 1 / 45 && i > 8 && i < n - 8) cost += 2.5;      // no bank where it crosses a trail
    turned += Math.abs(curve[i]) * STEP;
  }
  for (let i = 0; i < n; i++) if (near[i]) {
    const from = i; let hit = false;
    for (; i < n && near[i]; i++) hit ||= gap[i] < 1.2;
    const len = (i - from) * STEP;
    if (from < 3 || i > n - 4) cost += Math.max(0, len - 34) * 2; else if (!hit) cost += len; else { crossed++; cost += Math.max(0, len - 24) * 2; }
  }
  cost += Math.max(0, crossed - (L.cross ?? 0)) * 60;
  for (let i = 0; i < n; i += 2) for (let j = i + 14; j < n; j += 2) cost += Math.max(0, 15 - Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])) * 1.2;
  if (cost > 900) return { cost };
  const pinned = gap.map((d, i) => d < 1.2 || i === 0 || i === n - 1), y = smooth(smooth(raw, 7, 3, pinned), 2, 2, pinned);
  for (let i = 1; i < n; i++) {
    const rise = y[i] - y[i - 1];
    cost += Math.max(0, rise) * 6 + Math.max(0, Math.abs(rise) / STEP - 0.105) * 60 + Math.max(0, Math.abs(y[i] - raw[i]) - 1.2) * 1.5;
    if (i > 1 && i < n - 2) cost += Math.max(0, Math.abs(y[i + 2] - 2 * y[i] + y[i - 2]) / 16 - 0.018) * 300;
  }
  return { cost: cost + Math.max(0, 1.6 - turned / (n * STEP / 28)) * 60, y, turned };
}
for (const L of WANT) {
  if (process.argv[2] && L.name !== process.argv[2]) continue;
  let best = null;
  for (const until = Date.now() + +(process.env.LINE_MS || 20000); Date.now() < until;) { const P = draw(L), r = judge(P, L); if (!best || r.cost < best.cost) best = { ...r, P }; }
  if (!best.y) { console.log(`// ${L.name}: nothing would do`); continue; }
  console.log(`// ${L.name}: ${best.P.length * STEP} m, ${(best.y[0] - best.y.at(-1)).toFixed(0)} m down, ${Math.round(best.turned * 57.3)} degrees of bends, cost ${Math.round(best.cost)}`);
  console.log(`    { name: '${L.name}', at: ${JSON.stringify(best.P.flat().map(v => Math.round(v * 10)))},\n      y: ${JSON.stringify(best.y.map(v => Math.round(v * 100)))} },`);
}
