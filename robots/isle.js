// The island as plain numbers: its heights, what stands on it, and what is in the way. No drawing, so tools/check.mjs can run it in node.
// North is -z. Metres.
export const CELL = 2, HALF = 216, N = HALF * 2 / CELL, W = N + 1, NONE = -1000;
const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function dice(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export function noise(x, z) {                                   // -1 to 1
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return 2 * mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) - 1;
}

// ---- The land ----
export const rimAt = a => 168 + 17 * Math.sin(2 * a + 1) + 11 * Math.sin(3 * a + 2.1) + 6 * Math.sin(5 * a) + 3.5 * Math.sin(9 * a + 0.7);
export const rimOf = (x, z) => rimAt(Math.atan2(z, x));
export const START = { x: 4, z: 128, yaw: 0 };                  // yaw 0 looks north
export const POND = { x: -72, z: 74, r: 21, y: 3.3 };
export const PEAK = { x: 18, z: -84 };
// The track up: start, meadow, up the west side of the mesa, across it, and round to the peak. [x, z, height]
export const TRACK = [[4, 140, 6], [8, 100, 6], [-18, 56, 6.5], [-38, 18, 9], [-36, -18, 17], [-10, -34, 25], [40, -14, 26], [86, -28, 27], [92, -66, 36], [70, -98, 46], [42, -94, 51], [18, -84, 51]];
export function toTrack(x, z) {
  let best = 1e9, y = 0;
  for (let i = 1; i < TRACK.length; i++) {
    const [ax, az, ay] = TRACK[i - 1], [bx, bz, by] = TRACK[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1), d = Math.hypot(x - ax - ux * t, z - az - uz * t);
    if (d < best) { best = d; y = mix(ay, by, t); }
  }
  return [best, y];
}
const STREAM = [POND.x, POND.z, -190, 118];                     // from the pond over the edge
export function toStream(x, z) { const [ax, az, bx, bz] = STREAM, ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - ax - ux * t, z - az - uz * t); }
function rawHeight(x, z) {
  const rough = noise(x / 13 + 9, z / 13), wob = 7 * noise(x / 22, z / 22 + 4);
  let h = 5.6 + 2 * noise(x / 46, z / 46) + 0.7 * noise(x / 16 + 3, z / 16);
  h += 15 * Math.exp(-(((x + 104) / 40) ** 2 + ((z + 30) / 46) ** 2));                          // the green hill in the west
  h = mix(h, 25.5 + 1.2 * rough, smooth(76, 69, Math.hypot(x - 55, (z + 22) * 1.05) + wob));    // the mesa
  h = mix(h, 51 + 0.4 * rough, smooth(55, 47, Math.hypot(x - PEAK.x, z - PEAK.z) + 0.7 * wob)); // the peak
  h = mix(h, 38 + rough, smooth(20, 14, Math.hypot(x + 46, z + 98) + 0.5 * wob));               // a stack beside it
  const [d, y] = toTrack(x, z); h = mix(h, y, smooth(13, 5, d));
  const p = Math.hypot(x - POND.x, z - POND.z) + 1.5 * rough; h = mix(h, POND.y - 2.4, smooth(POND.r + 4, POND.r - 7, p));
  h = mix(h, Math.min(h, POND.y - 0.8), smooth(6.5, 2.5, toStream(x, z)));
  const r = Math.hypot(x, z), R = rimOf(x, z); h -= 1.4 * smooth(R - 9, R, r);
  return Math.max(1.0, h);
}
export const H = new Float32Array(W * W);                       // as it is drawn: read over the same triangles, so feet meet the ground
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) H[j * W + i] = rawHeight(i * CELL - HALF, j * CELL - HALF);
export const onIsle = (x, z, less = 0) => { const r = Math.hypot(x, z); return r < 140 || r < rimOf(x, z) - less; };
export function terrain(x, z) {
  if (!onIsle(x, z)) return NONE;
  const u = (x + HALF) / CELL, v = (z + HALF) / CELL, i = clamp(Math.floor(u), 0, N - 1), j = clamp(Math.floor(v), 0, N - 1), f = u - i, g = v - j, k = j * W + i;
  return f + g < 1 ? H[k] + f * (H[k + 1] - H[k]) + g * (H[k + W] - H[k]) : H[k + W + 1] + (1 - f) * (H[k + W] - H[k + W + 1]) + (1 - g) * (H[k + 1] - H[k + W + 1]);
}
export const underside = (x, z) => { const k = clamp(1 - Math.hypot(x, z) / rimOf(x, z), 0, 1); return -5 - 125 * k ** 0.75; };
export const slopeAt = (x, z) => { const e = 1, a = terrain(x + e, z), b = terrain(x - e, z), c = terrain(x, z + e), d = terrain(x, z - e); return a === NONE || b === NONE || c === NONE || d === NONE ? [0, 0] : [(a - b) / 2, (c - d) / 2]; };

// ---- What stands on it ---- isle: a little floating island (its top a floor); cyl: upright, round; box: turned by `rot`. top: may be stood on.
export const solids = [], grid = new Map(), BIN = 12;
export function addSolid(s) {
  solids.push(s);
  s.reach = s.k === 'box' ? Math.hypot(s.hw, s.hd) : s.r; s.cos = Math.cos(s.rot ?? 0); s.sin = Math.sin(s.rot ?? 0); s.top ??= true;
  for (let i = Math.floor((s.x - s.reach - 2) / BIN); i <= Math.floor((s.x + s.reach + 2) / BIN); i++) for (let j = Math.floor((s.z - s.reach - 2) / BIN); j <= Math.floor((s.z + s.reach + 2) / BIN); j++) {
    const key = i * 4096 + j; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(s);
  }
  return s;
}
const NOBODY = [];
export const near = (x, z) => grid.get(Math.floor(x / BIN) * 4096 + Math.floor(z / BIN)) ?? NOBODY;
// How far (x, z) is inside it sideways (over 0: in), and the way out.
const way = [0, 0];
function depth(s, x, z, y) {
  const dx = x - s.x, dz = z - s.z;
  if (s.k === 'box') {
    const a = dx * s.cos - dz * s.sin, b = dx * s.sin + dz * s.cos, pa = s.hw - Math.abs(a), pb = s.hd - Math.abs(b);
    if (pa < 0 && pb < 0) { const l = Math.hypot(pa, pb), na = -Math.sign(a) * pa / l, nb = -Math.sign(b) * pb / l; way[0] = na * s.cos + nb * s.sin; way[1] = -na * s.sin + nb * s.cos; return -l; }
    const na = pa < pb ? Math.sign(a) || 1 : 0, nb = pa < pb ? 0 : Math.sign(b) || 1; way[0] = na * s.cos + nb * s.sin; way[1] = -na * s.sin + nb * s.cos;
    return Math.min(pa, pb);
  }
  const d = Math.hypot(dx, dz) || 1e-6; way[0] = dx / d; way[1] = dz / d;
  return (s.k === 'isle' ? s.r * clamp((y - s.y0) / (s.y1 - s.y0), 0, 1) ** 0.6 : s.r) - d;
}
// The highest thing to stand on at (x, z) for feet at y.
export function groundAt(x, z, y, step = 0.5) {
  let g = y > -1 ? terrain(x, z) : NONE;
  for (const s of near(x, z)) if (!s.off && s.top && s.y1 <= y + step && s.y1 > g && depth(s, x, z, s.y1) > 0) g = s.y1;
  return g;
}
// What a body of this radius from y0 to y1 is into: [nx, nz, how deep], the deepest; or null.
export function blocked(x, z, y0, y1, body) {
  let best = 0, nx = 0, nz = 0;
  for (const s of near(x, z)) {
    if (s.off || s.y1 <= y0 || s.y0 >= y1) continue;
    const d = depth(s, x, z, y0) + body; if (d > best) { best = d; nx = way[0]; nz = way[1]; }
  }
  return best > 0 ? [nx, nz, best] : null;
}
export function inside(x, y, z, pad = 0) {
  if (y > -1 ? terrain(x, z) > y : onIsle(x, z) && y > underside(x, z)) return true;
  for (const s of near(x, z)) if (!s.off && !s.thin && y < s.y1 + pad && y > s.y0 - pad && depth(s, x, z, y) > -pad) return true;
  return false;
}
// Along a line until something is in the way: how far, or `far`.
export function cast(ox, oy, oz, dx, dy, dz, far, step = 0.7, pad = 0) {
  for (let t = step; t < far; t += step) if (inside(ox + dx * t, oy + dy * t, oz + dz * t, pad)) {
    let a = t - step, b = t; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (inside(ox + dx * m, oy + dy * m, oz + dz * m, pad)) b = m; else a = m; }
    return a;
  }
  return far;
}
// The same, as the horse asks for it (lib/horse.js).
let feet = 0;
export const horseWorld = {
  HALF: 420, GRINDS: [], feetAt(y) { feet = y; }, surfaceAt: (x, z) => (inPond(x, z) ? 'water' : 'grass'),
  height: (x, z) => { const g = groundAt(x, z, feet, 0.5); return inPond(x, z) && feet > POND.y - 1 ? Math.max(g, POND.y - 0.35) : g; },
  blocked: (x, z, up, y, body) => blocked(x, z, y, y + 1.1, body),
};
export const inPond = (x, z) => terrain(x, z) < POND.y - 0.3 && (Math.hypot(x - POND.x, z - POND.z) < POND.r + 8 || toStream(x, z) < 8) && onIsle(x, z);

const isle = (x, z, y, r, more) => addSolid({ k: 'isle', x, z, r, y1: y, y0: y - r * 1.35 - 2, ...more });
const box = (x, z, hw, hd, y0, y1, rot = 0, more) => addSolid({ k: 'box', x, z, hw, hd, y0, y1, rot, ...more });
const cyl = (x, z, r, y0, y1, more) => addSolid({ k: 'cyl', x, z, r, y0, y1, ...more });

export const isles = [
  isle(30, 112, 10.5, 4), isle(44, 103, 15.5, 3.4), isle(57, 92, 21, 4.6),                       // stepping stones by the start, up to the mesa's edge
  isle(-176, 8, 22, 5.5), isle(-196, -12, 29, 4.6), isle(-226, -46, 36, 25, { big: true }),      // out to the second mixer
  isle(222, 26, 34, 19, { big: true }), isle(194, 8, 30, 4.5),                                   // the ruin in the east
  isle(64, -176, 60, 5), isle(98, -196, 68, 14, { big: true }), isle(-14, -168, 58, 4),          // behind the peak
  isle(-60, -20, 38, 4.5), isle(-20, 24, 34, 4), isle(-88, 26, 30, 5),                           // above the west side
];
// The ruin by the start: two long walls to run along on the horse, and an arch.
export const ruins = [];
const ruin = (...a) => { const s = box(...a); ruins.push(s); return s; };
{
  const y = (x, z) => terrain(x, z) - 1;
  ruin(38, 66, 0.6, 15, y(38, 66), y(38, 66) + 7.5, 0.25); ruin(47, 64, 0.6, 15, y(47, 64), y(47, 64) + 7.5, 0.25);
  ruin(-52, 112, 1, 1, y(-52, 112), y(-52, 112) + 8, 0.4); ruin(-45, 109, 1, 1, y(-45, 109), y(-45, 109) + 8, 0.4); ruin(-48.5, 110.5, 5, 1.1, y(-48, 110) + 8, y(-48, 110) + 9.4, 0.4);
  for (const [x, z, h] of [[214, 22, 7], [230, 22, 9], [214, 34, 4], [230, 34, 8]]) ruin(x, z, 1.1, 1.1, 33.5, 34 + h, 0);
  ruin(222, 22, 9, 1.2, 43, 44.4, 0); ruin(222, 28, 3, 2, 33.5, 35.2, 0);
}
export const CAMP = { x: 14, z: 122 };                          // Juniper's fire
// The machines to break. The fourth is the Works on the peak, shut until the other three are gone.
export const MIXERS = [
  { id: 'meadow', name: 'the meadow mixer', x: 84, z: 74, r: 30, wave: 52 }, { id: 'isle', name: 'the mixer on the far isle', x: -226, z: -46, r: 0, wave: 40 }, { id: 'mesa', name: 'the mesa mixer', x: 74, z: 6, r: 24, wave: 50 },
];
for (const m of MIXERS) { m.y = groundAt(m.x, m.z, 100); m.solid = cyl(m.x, m.z, 3, m.y - 1, m.y + 6.5); }
export const WORKS = { x: PEAK.x - 8, z: PEAK.z - 20, y: 51, r: 44, wave: 420 };
export const works = [];
{
  const { x, z } = WORKS, b = (dx, dz, hw, hd, h, tint, y0 = 49) => { const s = box(x + dx, z + dz, hw, hd, y0, 51 + h); s.tint = tint; works.push(s); return s; };
  b(0, 0, 13, 6, 9, 0); b(-9, -1, 4, 5, 15, 1); b(9, -2, 3.4, 4, 12, 1); b(0, 7.4, 5, 1.8, 3.2, 2); b(18, 6, 3, 3, 3.4, 2); b(-19, 5, 3, 4, 3.4, 2); b(22, 14, 1.6, 1.6, 2.2, 2); b(-16, 16, 2.2, 1.6, 1.8, 2);
  WORKS.stacks = [[-10, -2, 1.5, 26], [-6.5, -3, 1.2, 22], [9, -3, 1.4, 20]].map(([dx, dz, r, h]) => cyl(x + dx, z + dz, r, 51, 51 + h));
  WORKS.core = { x, y: 51 + 6, z: z + 7.6 };
}
// Air going up: ride it on the wing or under the canopy.
export const DRAFTS = [{ x: -20, z: 84, r: 6, y: 6, top: 48 }, { x: -140, z: 20, r: 7, y: 4, top: 55 }, { x: 118, z: 44, r: 7, y: 6, top: 60 }, { x: -46, z: -60, r: 6, y: 5, top: 66 }, { x: 160, z: 20, r: 8, y: -40, top: 62 }];

// ---- What is paved: 1 where they have been, 0 where it still grows ----
export const paved = new Float32Array(W * W);
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, w = 5 * noise(x / 9, z / 9); let p = 0;
  for (const m of MIXERS) if (m.r) p = Math.max(p, smooth(m.r + 2, m.r - 2, Math.hypot(x - m.x, z - m.z) + w));
  p = Math.max(p, smooth(WORKS.r + 6, WORKS.r, Math.hypot(x - PEAK.x, z - PEAK.z) + 0.6 * w));
  const [d, y] = toTrack(x, z); if (y > 24) p = Math.max(p, smooth(7, 5, d));
  paved[j * W + i] = p;
}
export const pavedAt = (x, z) => { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return i < 0 || j < 0 || i >= W || j >= W ? 0 : paved[j * W + i]; };

// ---- Trees and rocks ---- late: under the paving now; it comes up when the ground does.
export const trees = [], rocks = [];
{
  const rnd = dice(41), clear = (x, z, r) => trees.every(t => (t.x - x) ** 2 + (t.z - z) ** 2 > r * r) && !blocked(x, z, terrain(x, z), terrain(x, z) + 6, 3);
  const put = (x, z, y, kind, k, late) => { const t = { x, z, y, kind, k, turn: rnd() * TAU, late, hue: rnd() }; t.solid = cyl(x, z, 0.32 * k, y - 1, y + 5 * k, { top: false, off: late }); trees.push(t); };
  for (let n = 0; n < 5200 && trees.length < 250; n++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 200, x = Math.cos(a) * r, z = Math.sin(a) * r, wood = noise(x / 34 + 7, z / 34 + 2); if (!onIsle(x, z, 7)) continue;
    const y = terrain(x, z), [sx, sz] = slopeAt(x, z), p = pavedAt(x, z), late = p > 0.4; if (Math.hypot(sx, sz) > 0.55 || y < POND.y + 0.7 || toTrack(x, z)[0] < 7) continue;
    if (Math.hypot(x - START.x, z - START.z) < 16 || Math.hypot(x - CAMP.x, z - CAMP.z) < 9 || MIXERS.some(m => Math.hypot(x - m.x, z - m.z) < 9) || Math.hypot(x - PEAK.x, z - PEAK.z) < 30 && Math.hypot(x - WORKS.x, z - WORKS.z) < 24) continue;
    if (Math.abs(x - 42.5) < 16 && Math.abs(z - 65) < 24) continue;
    if (!late && wood < (rnd() < 0.12 ? -1 : 0.12) || !clear(x, z, late ? 9 : 4.6)) continue;
    put(x, z, y, y > 20 || wood > 0.62 ? 'spruce0' : noise(x / 50, z / 50 + 30) > 0.25 ? 'birch' : ['round0', 'oak', 'round1'][Math.floor(rnd() * 3)], 0.8 + 0.55 * rnd(), late);
  }
  for (const s of isles) if (s.r > 4.2) for (let n = 0, m = s.big ? 6 : 1; n < m; n++) { const a = rnd() * TAU, r = s.r * (0.55 + 0.25 * rnd()), x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (!blocked(x, z, s.y1 + 0.1, s.y1 + 3, 2)) put(x, z, s.y1, rnd() < 0.5 ? 'round1' : 'birch', 0.55 + 0.25 * rnd(), false); }
  for (let n = 0; n < 900 && rocks.length < 90; n++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 195, x = Math.cos(a) * r, z = Math.sin(a) * r, k = 0.5 + 2.1 * rnd() ** 2; if (!onIsle(x, z, 5) || toTrack(x, z)[0] < 6 + k || pavedAt(x, z) > 0.3 || !clear(x, z, 3 + k) || Math.hypot(x - CAMP.x, z - CAMP.z) < 8) continue;
    const y = terrain(x, z); rocks.push({ x, z, y, k, turn: rnd() * TAU }); if (k > 0.8) cyl(x, z, k * 0.85, y - 1, y + k * 0.62);
  }
}
