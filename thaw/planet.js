// The little planet as plain numbers: its heights, its rivers, what floats over it and what is in the way. No drawing, so tools/check.mjs can run it in node.
// North is -z. Metres. All water lies at height 0. Fly off one side and you come back on the other: ROUND metres is once round.
export const ROUND = 1400, CELL = 4, HALF = 640, N = HALF * 2 / CELL, W = N + 1, NONE = -1000, DEEP = -14;
const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function dice(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export function noise(x, z) {                                   // -1 to 1
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return 2 * mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) - 1;
}
// The same place, on the side of the planet nearest to `ref`.
export const nearer = (v, ref) => v - ROUND * Math.round((v - ref) / ROUND);
// How far the land has dropped away d metres off: the picture is bent this much (scenery.js), so anything that asks "what is under the ring" must be too.
export const BEND = { from: 110, k: 1 / 1500 };
export const drop = d => (d > BEND.from ? (d - BEND.from) ** 2 * BEND.k : 0);

// ---- The land ----
export const START = { x: 66, z: 286, yaw: Math.PI };
export const LAKE = { x: 0, z: 0, r: 108 };
export const TOWNS = [
  { id: 'middling', name: 'Middling', x: 0, z: 0, r: 40, y: 3.4 },
  { id: 'ossel', name: 'Ossel', x: 112, z: -262, r: 46, y: 40 },
  { id: 'vant', name: 'Vant', x: -292, z: 226, r: 42, y: 2.4 },
  { id: 'quorum', name: 'The Quorum', x: 306, z: -92, r: 46, y: 46 },
];
export const RIVERS = [
  { w: 14, at: [[0, -90], [-42, -165], [28, -238], [-22, -312]] },
  { w: 15, at: [[-90, 25], [-165, 62], [-212, 132], [-292, 226]] },
  { w: 16, at: [[90, 12], [168, 52], [240, 10], [306, 62], [384, 26], [470, 90], [640, 120]] },
  { w: 15, at: [[20, 98], [-24, 182], [36, 256], [6, 340], [60, 430], [50, 640]] },
];
export const POOLS = [{ x: -22, z: -318, r: 44 }, { x: -332, z: -62, r: 34 }, { x: 232, z: 246, r: 32 }];
export function toRiver(x, z) {                                 // metres to the nearest bank line; under 0 is in the water
  let best = 1e9;
  for (const r of RIVERS) for (let i = 1; i < r.at.length; i++) {
    const [ax, az] = r.at[i - 1], [bx, bz] = r.at[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t) - r.w);
  }
  for (const p of POOLS) best = Math.min(best, Math.hypot(x - p.x, z - p.z) - p.r);
  return best;
}
export const PATHS = [[[66, 292], [52, 210], [22, 150], [4, 108], [0, 30]], [[4, -36], [40, -120], [90, -170], [104, -222]], [[52, 210], [130, 150], [150, 96], [210, -40], [262, -78]], [[22, 150], [-60, 172], [-130, 160], [-190, 210], [-250, 222]]];
export function toPath(x, z) { let best = 1e9; for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return best; }
const coast = a => 492 + 46 * Math.sin(2 * a + 1) + 34 * Math.sin(3 * a + 2.1) + 20 * Math.sin(5 * a) + 12 * Math.sin(9 * a + 0.7);
function rawHeight(x, z) {
  const r = Math.hypot(x, z), R = coast(Math.atan2(z, x)), rough = noise(x / 13 + 9, z / 13), wob = noise(x / 34, z / 34 + 4);
  let h = 8 + 4.5 * noise(x / 74, z / 74) + 2.2 * noise(x / 27 + 3, z / 27) + 0.6 * rough;
  h += 26 * Math.exp(-(((x + 380) / 90) ** 2 + ((z + 60) / 110) ** 2)) + 16 * Math.exp(-(((x - 170) / 70) ** 2 + ((z - 330) / 60) ** 2));   // the west wood, the south downs
  // The mountains in the north, in steps, as the ice left them.
  let m = 128 * Math.exp(-(((x + 70) / 190) ** 2 + ((z + 400) / 105) ** 2)) + 74 * Math.exp(-(((x - 190) / 105) ** 2 + ((z + 330) / 80) ** 2)) + 9 * wob;
  if (m > 8) { const s = m / 15, i = Math.floor(s); m = 15 * (i + smooth(0.62, 0.98, s - i)) + 1.2 * rough; h = Math.max(h, h * 0.45 + m); }
  // Flat-topped hills in the east, and the river's canyon between them.
  const e = noise(x / 80 + 2.4, z / 80 + 7.7) + 0.9 * smooth(250, 90, Math.hypot(x - 330, z + 40)) - 0.25 + 0.1 * rough; h = mix(h, 27 + 1.4 * wob, smooth(0.28, 0.36, e) * smooth(140, 190, x)); h = mix(h, 46 + 1.2 * wob, smooth(0.62, 0.7, e) * smooth(170, 220, x));
  // The lagoon in the south-west: sand bars and blue water.
  const g = smooth(215, 140, Math.hypot(x + 320, z - 250) + 18 * wob); h = mix(h, 1.2 + 6.5 * noise(x / 38 + 11, z / 38) - 1.2, g);
  h = mix(h, DEEP, smooth(R - 34, R + 46, r + 14 * wob));
  for (const t of TOWNS) if (t.id !== 'middling') h = mix(h, t.y, smooth(t.r + 20, t.r, Math.hypot(x - t.x, z - t.z)));
  h = mix(h, 7.5, smooth(26, 14, Math.hypot(x - START.x, z - START.z)));
  const d = toRiver(x, z) + 3 * wob, steep = 9 + 5 * smooth(20, 6, h); h = mix(h, Math.min(h, -5.5), smooth(steep, -5, d) * smooth(TOWNS[2].r - 2, TOWNS[2].r + 14, Math.hypot(x - TOWNS[2].x, z - TOWNS[2].z)));
  h = mix(h, -8, smooth(LAKE.r + 14, LAKE.r - 14, r + 5 * wob)); h = mix(h, TOWNS[0].y, smooth(TOWNS[0].r + 9, TOWNS[0].r, r));
  return h;
}
export const H = new Float32Array(W * W);
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) H[j * W + i] = rawHeight(i * CELL - HALF, j * CELL - HALF);
export function terrain(x, z) {
  const u = (x + HALF) / CELL, v = (z + HALF) / CELL; if (!(u > 0 && v > 0 && u < N && v < N)) return DEEP;
  const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * W + i;
  return f + g < 1 ? H[k] + f * (H[k + 1] - H[k]) + g * (H[k + W] - H[k]) : H[k + W + 1] + (1 - f) * (H[k + W] - H[k + W + 1]) + (1 - g) * (H[k + 1] - H[k + W + 1]);
}
export const slopeAt = (x, z) => [(terrain(x + 1.5, z) - terrain(x - 1.5, z)) / 3, (terrain(x, z + 1.5) - terrain(x, z - 1.5)) / 3];
export const inWater = (x, z) => terrain(x, z) < -0.35;

// ---- The Long Drop ---- what the ice left when it went: a smooth trough from the top of the mountain down to the west wood, with a lip at the end to fly off. Cut out of the land, so that everything else knows it is there.
export const ICE = { w: 9, pts: [] };
function iceNear(x, z) { let best = 1e9, at = 0, over = 0; const P = ICE.pts; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], ux = b[0] - a[0], uz = b[2] - a[2], q = ((x - a[0]) * ux + (z - a[2]) * uz) / (ux * ux + uz * uz), t = clamp(q, 0, 1), d = Math.hypot(x - a[0] - ux * t, z - a[2] - uz * t); if (d < best) { best = d; at = i + t; over = i === 0 && q < 0 ? -1 : i === P.length - 2 && q > 1 ? 1 : 0; } } return { d: best, at, over }; }
{
  const K = [[-92, -398], [-140, -420], [-190, -395], [-200, -345], [-158, -318], [-108, -308], [-98, -264], [-146, -248], [-208, -266], [-262, -240], [-255, -190], [-300, -150]], at = i => K[clamp(i, 0, K.length - 1)], P = ICE.pts;
  for (let i = 0; i < K.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3.4); for (let k = 0; k < n; k++) { const t = k / n, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); P.push([q(0), 0, q(1)]); } } P.push([-300, 0, -150]);
  for (const p of P) p[1] = terrain(p[0], p[2]); for (let i = 1; i < P.length; i++) P[i][1] = Math.max(Math.min(P[i][1], P[i - 1][1] - 0.15), 7 + 26 * (1 - i / P.length)); for (let q = 0; q < 160; q++) for (let i = 1; i < P.length - 1; i++) P[i][1] += ((P[i - 1][1] + P[i + 1][1]) / 2 - P[i][1]) * 0.6;
  const n = P.length; P[0][1] = P[1][1] = P[2][1]; const foot = P[n - 8][1]; for (let i = n - 8; i < n; i++) P[i][1] = foot + 7.5 * ((i - n + 8) / 7) ** 1.7;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = i * CELL - HALF, z = j * CELL - HALF; if (x < -320 || x > -64 || z < -446 || z > -124) continue; const q = iceNear(x, z), k = j * W + i; if (q.d > 24) continue; const a = Math.floor(q.at), y = mix(P[a][1], P[Math.min(n - 1, a + 1)][1], q.at - a), end = smooth(n - 1, n - 9, q.at); H[k] = q.over ? mix(y, H[k], q.over > 0 ? smooth(1, 8, q.d) : smooth(9, 20, q.d)) : mix(y + (1.5 + 4 * end) * Math.min(1, q.d / ICE.w) ** 2 * smooth(0, 5, q.at), H[k], smooth(10, 21, q.d)); }
}
// How far along the ice you are (in points of it), or null off it.
export function onIce(x, z) { if (x < -312 || x > -72 || z < -438 || z > -138) return null; const q = iceNear(x, z); return q.d < ICE.w + 0.5 && !q.over && q.at > 4 ? q.at : null; }

// ---- The Kettle and the Salt ---- (Finn, 2027-01-02: "and more world variety still"). Cut out of the land here so that everything after knows; places.js says what they do, vistas.js draws them.
// The Kettle: a hollow mountain of white stone in the south-east, hot water running down the outside of it. gap: the way in, on the level, toward the springs.
export const KETTLE = { x: 405, z: 215, r: 86, rim: 42, high: 54, floor: 10, gap: Math.atan2(-170, 31) };
// The Salt: a sea that dried flat off the south-east shore.
export const SALT = { x: 322, z: 446, r: 100, y: 1.5 };
export const kettleAt = (x, z) => smooth(KETTLE.r + 4, KETTLE.r - 12, Math.hypot(x - KETTLE.x, z - KETTLE.z)), saltAt = (x, z) => smooth(SALT.r + 4, SALT.r - 2, Math.hypot(x - SALT.x, z - SALT.z));
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * W + i, K = KETTLE, r = Math.hypot(x - K.x, z - K.z) + 3 * noise(x / 15, z / 15), s = Math.hypot(x - SALT.x, z - SALT.z); if (s < SALT.r + 16) H[k] = mix(SALT.y, H[k], smooth(SALT.r - 2, SALT.r + 16, s)); if (r > K.r + 2) continue;
  const side = K.high * clamp((K.r - r) / (K.r - K.rim), 0, 1) ** 1.12, up = r > K.rim ? Math.max(H[k], H[k] * 0.4 + side) : mix(K.floor, Math.max(H[k], H[k] * 0.4 + K.high), smooth(K.rim - 13, K.rim, r)), off = Math.abs(wrap(Math.atan2(x - K.x, z - K.z) - K.gap)) * Math.max(r, 20), way = smooth(17, 8, off) * smooth(0, 20, r);
  H[k] = mix(mix(H[k], up, smooth(6, 20, toRiver(x, z))), mix(K.floor, Math.max(H[k], 2), smooth(K.rim, K.r, r)), way);
}

// ---- What stands on it, and floats over it ---- isle: a floating island (its top a floor); cyl: upright, round; box: turned by `rot`. top: may be stood on.
export const solids = [], grid = new Map(), BIN = 16;
export function addSolid(s) {
  solids.push(s); s.reach = s.k === 'box' ? Math.hypot(s.hw, s.hd) : s.r; s.cos = Math.cos(s.rot ?? 0); s.sin = Math.sin(s.rot ?? 0); s.top ??= true;
  for (let i = Math.floor((s.x - s.reach - 2) / BIN); i <= Math.floor((s.x + s.reach + 2) / BIN); i++) for (let j = Math.floor((s.z - s.reach - 2) / BIN); j <= Math.floor((s.z + s.reach + 2) / BIN); j++) { const key = i * 4096 + j; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(s); }
  return s;
}
export const movers = [];                                       // things that carry you as they go: the sky whales' backs. Same shape as an isle, with vx, vz.
const NOBODY = [], near = (x, z) => grid.get(Math.floor(x / BIN) * 4096 + Math.floor(z / BIN)) ?? NOBODY, way = [0, 0];
function depth(s, x, z, y) {                                     // how far (x, z) is inside it sideways (over 0: in), and in `way` the way out
  const dx = x - s.x, dz = z - s.z;
  if (s.k === 'box') {
    const a = dx * s.cos - dz * s.sin, b = dx * s.sin + dz * s.cos, pa = s.hw - Math.abs(a), pb = s.hd - Math.abs(b);
    if (pa < 0 && pb < 0) { const l = Math.hypot(pa, pb), na = -Math.sign(a) * pa / l, nb = -Math.sign(b) * pb / l; way[0] = na * s.cos + nb * s.sin; way[1] = -na * s.sin + nb * s.cos; return -l; }
    const na = pa < pb ? Math.sign(a) || 1 : 0, nb = pa < pb ? 0 : Math.sign(b) || 1; way[0] = na * s.cos + nb * s.sin; way[1] = -na * s.sin + nb * s.cos; return Math.min(pa, pb);
  }
  const d = Math.hypot(dx, dz) || 1e-6; way[0] = dx / d; way[1] = dz / d; return (s.k === 'isle' ? s.r * clamp((y - s.y0) / (s.y1 - s.y0), 0, 1) ** 0.6 : s.r) - d;
}
// The highest thing to stand on at (x, z) for feet at y; `on.what` is the mover it was, if it was one.
export const on = { what: null };
export function groundAt(x, z, y, step = 0.5) {
  let g = terrain(x, z); on.what = null; for (const s of near(x, z)) if (!s.off && s.top && s.y1 <= y + step && s.y1 > g && depth(s, x, z, s.y1) > 0) g = s.y1;
  for (const s of movers) if (s.y1 <= y + step + 0.6 && s.y1 > g && Math.hypot(x - s.x, z - s.z) < s.r) { g = s.y1; on.what = s; }
  return g;
}
export const floorAt = (x, z, y, step = 0.5) => Math.max(0, groundAt(x, z, y, step));   // the same, the water's top being a floor too
export function blocked(x, z, y0, y1, body) {                    // what a body of this radius is into: [nx, nz, how deep], the deepest; or null
  let best = 0, nx = 0, nz = 0; for (const s of near(x, z)) { if (s.off || s.y1 <= y0 || s.y0 >= y1) continue; const d = depth(s, x, z, y0) + body; if (d > best) { best = d; nx = way[0]; nz = way[1]; } }
  return best > 0 ? [nx, nz, best] : null;
}
export function inside(x, y, z, pad = 0) {
  if (terrain(x, z) > y) return true; if (y > 230) return false;
  for (const s of near(x, z)) if (!s.off && !s.thin && y < s.y1 + pad && y > s.y0 - pad && depth(s, x, z, y) > -pad) return true;
  for (const s of movers) if (y < s.y1 && y > s.y0 && Math.hypot(x - s.x, z - s.z) < s.r) return true;
  return false;
}
// Along a line until something is in the way: how far, or `far`. seen: the line is one on the screen, so it follows the planet round.
export function cast(ox, oy, oz, dx, dy, dz, far, step = 0.7, pad = 0, seen = false) {
  const flat = Math.hypot(dx, dz), hit = t => inside(ox + dx * t, oy + dy * t + (seen ? drop(t * flat) : 0), oz + dz * t, pad);
  for (let t = step; t < far; t += t > 90 ? step * 1.8 : step) if (hit(t)) { let a = Math.max(0, t - step * 1.8), b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (hit(m)) b = m; else a = m; } return a; }
  return far;
}
let feet = 0;                                                   // as the horse asks for it (robots/lib/horse.js)
export const horseWorld = { HALF: 1e6, GRINDS: [], feetAt(y) { feet = y; }, surfaceAt: (x, z) => (inWater(x, z) && groundAt(x, z, feet, 0.5) < -0.3 ? 'water' : 'grass'), height: (x, z) => { const g = groundAt(x, z, feet, 0.5); return g < -0.3 ? Math.max(g, -0.35) : g; }, blocked: (x, z, up, y, body) => blocked(x, z, y, y + 1.1, body) };

const isle = (x, z, y, r, more) => addSolid({ k: 'isle', x, z, r, y1: y, y0: y - r * 1.35 - 2, ...more }), box = (x, z, hw, hd, y0, y1, rot = 0, more) => addSolid({ k: 'box', x, z, hw, hd, y0, y1, rot, ...more }), cyl = (x, z, r, y0, y1, more) => addSolid({ k: 'cyl', x, z, r, y0, y1, ...more });
export const isles = [];
{
  const put = (x, z, y, r, more) => isles.push(isle(x, z, y, r, isles.length < 17 ? { lotus: true, ...more } : more)), rnd = dice(19);
  for (let i = 0; i < 17; i++) { const a = 0.4 + i * 0.52, r = 62 + 8 * Math.sin(i * 1.7); put(Math.cos(a) * r, Math.sin(a) * r, 9 + i * 5.4, 4.6 + 1.6 * Math.sin(i * 2.3)); }          // the stair over the lake, up to the garden
  put(-66, -72, 104, 42, { big: true, name: 'garden' }); put(-128, -98, 116, 13); put(-28, -128, 112, 10); put(-74, -84, 124, 11);
  for (const [x, z, y, r] of [[96, 268, 14, 6], [108, 252, 19, 5], [124, 244, 25, 7], [138, 258, 32, 5], [128, 274, 39, 6], [108, 280, 47, 11]]) put(x, z, y, r);              // a first few by the camp
  for (const [x, z, y, r] of [[254, -106, 54, 7], [246, -140, 62, 6], [222, -138, 70, 8], [172, -128, 82, 34, 1], [140, -170, 92, 9], [150, -92, 94, 8]]) put(x, z, y, r, { big: r > 30, name: r > 30 ? 'shelf' : undefined });
  for (const [x, z, y, r] of [[-236, 196, 16, 7], [-222, 222, 26, 6], [-240, 252, 36, 9], [-270, 276, 46, 7], [-304, 284, 56, 14], [-342, 262, 66, 8], [-356, 226, 78, 18]]) put(x, z, y, r);
  for (let n = 0; n < 400 && isles.length < 66; n++) { const a = rnd() * TAU, d = 150 + 390 * rnd(), x = Math.cos(a) * d, z = Math.sin(a) * d, r = 7 + 17 * rnd() ** 2, y = Math.max(terrain(x, z), 0) + r * 1.4 + 26 + 60 * rnd(); if (isles.every(s => Math.hypot(s.x - x, s.z - z) > s.r + r + 22) && TOWNS.every(t => Math.hypot(t.x - x, t.z - z) > t.r + r + 14)) put(x, z, y, r); }
}
// The bridge into Middling, and stone arches over the rivers to fly under.
export const bridge = []; for (let i = 0; i < 9; i++) { const z = 118 - i * 9.6; bridge.push(box(2, z, 2.6, 4.9, 2.6 + 1.7 * Math.sin((i + 0.5) / 9 * Math.PI), 3.3 + 1.7 * Math.sin((i + 0.5) / 9 * Math.PI))); }
export const arches = [[-8, 300, 0.2, 27], [204, 30, 1.0, 30], [345, 44, 1.2, 34], [-6, -205, 0.5, 26], [-190, 98, 1.1, 27], [430, 60, 0.7, 30], [-420, 60, 2.2, 30]].map(([x, z, rot, r]) => {
  const y = Math.min(terrain(x + Math.cos(rot) * r, z - Math.sin(rot) * r), terrain(x - Math.cos(rot) * r, z + Math.sin(rot) * r)) - 2, thick = r * 0.17;
  for (let i = 0; i < 15; i++) { const a = (i + 0.5) / 15 * Math.PI, u = Math.cos(a) * r, h = y + Math.sin(a) * r * 1.05, low = i === 0 || i === 14; box(x + Math.cos(rot) * u, z - Math.sin(rot) * u, r * 0.12, thick, low ? y - 8 : h - thick * (1 + 0.9 * Math.abs(Math.cos(a))), h + thick * (1 + 0.5 * Math.abs(Math.cos(a))), rot); }
  return { x, y, z, rot, r, thick };
});
// Heat spires: what kept them warm in the dark. Nobody needs them now; the hook likes them.
export const spires = [[150, 210, 58], [-120, 250, 64], [-240, -40, 72], [60, -150, 60], [250, 130, 66], [-120, -230, 78], [420, -60, 60], [330, 210, 62], [-420, 150, 58]].map(([x, z, h]) => { const y = Math.max(terrain(x, z), -4); cyl(x, z, 2.3, y - 3, y + h); return { x, y, z, h }; });

// The Thaw Tree: what came up the week the ice went, and has not stopped. Leaves to climb go round it, and there is a floor in the top that every long rail starts from (ways.js).
export const TREE = { x: -22, z: 268, r: 6.5, leaves: [] }; { const T = TREE; T.y = terrain(T.x, T.z); T.top = T.y + 118; cyl(T.x, T.z, T.r, T.y - 4, T.top - 2); cyl(T.x, T.z, 17, T.top - 3, T.top);
  for (let i = 0; i < 17; i++) { const a = 0.6 + i * 0.82, R = 13 + 2.4 * (i % 2), q = { x: T.x + Math.sin(a) * R, z: T.z + Math.cos(a) * R, y: T.y + 5 + i * 6.4, r: 4.6, a }; T.leaves.push(q); cyl(q.x, q.z, q.r, q.y - 0.8, q.y); } }

// ---- The three nations, and Middling, which is nobody's ----
export const houses = [];
{
  const rnd = dice(23);
  for (const t of TOWNS) for (let n = 0, tries = 0; n < (t.id === 'middling' ? 9 : 13) && tries < 500; tries++) {
    const a = rnd() * TAU, d = t.r * (0.42 + 0.5 * rnd()), x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, tall = t.id === 'quorum', r = tall ? 2.4 + 1.8 * rnd() : 3 + 2.2 * rnd(), h = tall ? 11 + 17 * rnd() : r * (1.1 + 0.7 * rnd());
    if (Math.abs(terrain(x, z) - t.y) > 0.6 || Math.abs(x - 2) < 6.5 && z > 0 && t.id === 'middling' || houses.some(q => Math.hypot(q.x - x, q.z - z) < q.r + r + 3)) continue;
    // A tower, or a stack of terraces, each set back from the one under it: you can climb them.
    const q = { town: t.id, x, z, y: t.y, r, h: h * (tall ? 1.25 : 1.6), turn: rnd() * TAU, pick: rnd(), tiers: [] }; houses.push(q); n++;
    if (tall) { cyl(x, z, r, t.y - 2, t.y + q.h); continue; } const m = q.h > 9 ? 4 : 3, lean = r * 0.09; for (let i = 0; i < m; i++) { const T = { r: r * (1 - 0.2 * i), x: x - Math.sin(q.turn) * lean * i, z: z - Math.cos(q.turn) * lean * i, y0: t.y + q.h * i / m, y1: t.y + q.h * (i + 1) / m }; q.tiers.push(T); cyl(T.x, T.z, T.r, T.y0 - (i ? 0 : 2), T.y1); }
  }
}
export const KEEPERS = [
  { id: 'pim', name: 'Pim', x: START.x - 7, z: START.z - 9 }, { id: 'office', name: 'Ondry', x: 4, z: -6 }, { id: 'ossel', name: 'Hask', x: 112, z: -256 }, { id: 'vant', name: 'Dabb', x: -288, z: 222 }, { id: 'quorum', name: 'Clerk Nine', x: 302, z: -90 },
];
for (const k of KEEPERS) { k.y = terrain(k.x, k.z); box(k.x, k.z - 1.5, 1.7, 0.5, k.y - 1, k.y + 1.05); }

// ---- What they built before the sun came ---- great plain things of poured stone, and gardens all over them since.
// rings: stood on edge, to fly through; blocks: stepped terraces; halls: a round room with a hole in its roof; road: the one between Ossel and the Quorum, which each built half of.
const flatAt = (x, z, r) => { const y = terrain(x, z); let d = 0; for (let i = 0; i < 8; i++) d = Math.max(d, Math.abs(terrain(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r) - y)); return d; };
const far = [[240, 12], [-24, 182], [-212, 132], [-22, -314], [-332, -62], [232, 246], [462, 84], [172, -128]];
function spot(x, z, r, wide) {                                   // the flattest place near (x, z) with room for something r across
  let best = null, least = 1e9; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const a = x + i * wide / 6, b = z + j * wide / 6, y = terrain(a, b); if (y < 2.5 || toRiver(a, b) < r + 6 || toPath(a, b) < r + 3 || Math.hypot(a - START.x, b - START.z) < r + 24 || TOWNS.some(t => Math.hypot(a - t.x, b - t.z) < t.r + r + 8) || far.some(s => Math.hypot(a - s[0], b - s[1]) < 52 + r) || DRAFT_AT.some(d => Math.hypot(a - d[0], b - d[1]) < 12 + r) || blocked(a, b, y + 0.5, y + 24, r)) continue; const d = flatAt(a, b, r) + 0.02 * Math.hypot(a - x, b - z); if (d < least) { least = d; best = [a, b]; } } return best;
}
const DRAFT_AT = [[44, 236], [0, 62], [146, 40], [-150, 110], [70, -190], [-60, -260], [276, 20], [-260, -20], [-324, 190]];
export const rings = [[34, 174, 0.464, 27, 0.5], [-384, 306, 0.9, 50, 0.42], [120, -60, 2.3, 24, 0.55], [430, -190, 0.4, 40, 0.5]].map(([x, z, rot, R, up]) => {
  const y = Math.max(terrain(x, z), -3) + R * up, n = 28, parts = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, u = Math.cos(a) * R, h = y + Math.sin(a) * R, px = x + Math.cos(rot) * u, pz = z - Math.sin(rot) * u; if (h < terrain(px, pz) - 6) continue; parts.push(a); const c = Math.abs(Math.cos(a)), t = R * 0.075; box(px, pz, R * 0.115 * Math.abs(Math.sin(a)) + t * c, R * 0.13, h - t * (1 + 0.6 * c), h + t * (1 + 0.6 * c), rot); }
  return { x, y, z, rot, R, n, parts };
});
export const blocks = []; for (const [x, z, rot, w, d, n] of [[112, 206, 0.5, 30, 20, 4], [-90, 214, -0.4, 34, 22, 4], [-150, -20, 1.2, 38, 24, 5], [150, 130, 2.2, 30, 20, 3], [330, 150, -0.8, 40, 24, 5], [-60, 380, 0.2, 34, 22, 4], [220, -40, 0.9, 30, 20, 4]]) {
  const at = spot(x, z, w * 0.5, 44); if (!at) continue; const y = terrain(...at), q = { x: at[0], z: at[1], y, rot, tiers: [] }; for (let i = 0; i < n; i++) { const hw = w / 2 * (1 - 0.13 * i), hd = d / 2 * (1 - 0.17 * i), back = d * 0.085 * i, T = { x: q.x - Math.sin(rot) * back, z: q.z - Math.cos(rot) * back, hw, hd, y0: y + 4.6 * i, y1: y + 4.6 * (i + 1) }; q.tiers.push(T); box(T.x, T.z, hw, hd, T.y0 - (i ? 0 : 9), T.y1, rot); } blocks.push(q);
}
export const halls = []; for (const [x, z, name] of [[20, 300, 'The Slow Room'], [-120, 120, 'The Waiting Room'], [130, -190, 'The Adjourned Room'], [250, 170, 'The Second Waiting Room']]) {
  const at = spot(x, z, 10, 60); if (!at) continue; const y = terrain(...at) + 0.35, turn = Math.atan2(START.x - at[0], START.z - at[1]), n = 18; cyl(at[0], at[1], 9.6, y - 7, y);
  for (let i = 0; i < n; i++) { const a = turn + (i + 0.5) / n * TAU; if (i > 0 && i < n - 1) box(at[0] + Math.sin(a) * 8.6, at[1] + Math.cos(a) * 8.6, 1.62, 0.8, y - 2, y + 8, a); else box(at[0] + Math.sin(a) * 8.6, at[1] + Math.cos(a) * 8.6, 1.62, 0.8, y + 4.6, y + 8, a); box(at[0] + Math.sin(a) * 6.4, at[1] + Math.cos(a) * 6.4, 1.5, 2.6, y + 8, y + 9, a); }
  halls.push({ x: at[0], y, z: at[1], turn, n, name });
}
export const road = []; { const A = [145, 40.2, -233], B = [273, 46.2, -121], L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = 14, rot = Math.atan2(-(B[2] - A[2]), B[0] - A[0]); for (let i = 0; i < n; i++) { if (i === 7 || i === 8) continue; const t = (i + 0.5) / n, x = mix(A[0], B[0], t), z = mix(A[2], B[2], t), y = mix(A[1], B[1], t), g = terrain(x, z), post = i % 2 === 0 && y - g > 5; road.push({ x, y, z, rot, half: L / n / 2 + 0.1, post: post ? g : null, end: i === 6 || i === 9 }); box(x, z, L / n / 2 + 0.1, 3.4, y - 1.1, y, rot); if (post) box(x, z, 0.9, 2.2, Math.min(g, 0) - 6, y - 1.1, rot); } }

// ---- Where probes come down ---- in the water, for the water. y: what they stand on.
export const SITES = [
  { id: 'ford', name: 'the south ford', x: -24, z: 182 }, { id: 'canyon', name: 'the east canyon', x: 240, z: 12 }, { id: 'mouth', name: 'the lagoon mouth', x: -212, z: 132 }, { id: 'tarn', name: 'the glacier tarn', x: -22, z: -314 },
  { id: 'wood', name: 'the west wood pool', x: -332, z: -62 }, { id: 'springs', name: 'the warm springs', x: 232, z: 246 }, { id: 'delta', name: 'the east delta', x: 462, z: 84 }, { id: 'shelf', name: 'the high shelf', x: 172, z: -128, y: 82, r: 26 },
];
for (const s of SITES) { s.y ??= Math.max(terrain(s.x, s.z), -2.5); s.r ??= 74; }
export const DRAFTS = [{ x: 44, z: 236, r: 8, y: 4, top: 74 }, { x: 0, z: 62, r: 8, y: 0, top: 118 }, { x: 146, z: 40, r: 8, y: 4, top: 92 }, { x: -150, z: 110, r: 8, y: 2, top: 90 }, { x: 70, z: -190, r: 8, y: 10, top: 124 }, { x: -60, z: -260, r: 9, y: 4, top: 150 }, { x: 276, z: 20, r: 8, y: 0, top: 104 }, { x: -260, z: -20, r: 9, y: 6, top: 104 }, { x: -324, z: 190, r: 8, y: 0, top: 96 }];

// ---- Poisoned ground ---- 1 where a probe has turned it black, 0 where it is well. The land, the grass and the water all read it.
export const black = new Float32Array(W * W);
export const cellAt = (x, z) => { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return i < 0 || j < 0 || i >= W || j >= W ? -1 : j * W + i; };
export const blackAt = (x, z) => { const k = cellAt(x, z); return k < 0 ? 0 : black[k]; };
// How black a probe at `s` makes the place d metres off, `river` metres from the bank: all round it, and a long way down the water.
export const taint = (s, x, z) => { const d = Math.hypot(x - s.x, z - s.z) + 9 * noise(x / 16, z / 16); return Math.max(smooth(s.r, s.r - 14, d), smooth(s.r * 3.1, s.r * 2, d) * smooth(4, -1, toRiver(x, z) + 2.5 * noise(x / 7, z / 7))); };

// ---- Countries with rules of their own ---- (Finn, 2027-01-02: "more variety, the map's motifs and mechanics are a touch repetitive"). lands.js says what each does to you, wonders.js draws them.
// The Hush: nothing weighs much there, the stones least of all. weight() is how much of your weight you keep.
export const HUSH = { x: 300, z: -240, r: 96, stones: [] }, hushAt = (x, y, z) => smooth(HUSH.r, HUSH.r - 14, Math.hypot(x - HUSH.x, z - HUSH.z)) * smooth(165, 140, y), weight = (x, y, z) => 1 - 0.76 * hushAt(x, y, z);
{ const rnd = dice(57), S = HUSH.stones, add = (x, z, y1, r, h, more) => { S.push({ x, z, y1, y0: y1 - h, r, h, turn: rnd() * TAU, ...more }); cyl(x, z, r * 0.93, y1 - h, y1); }; add(HUSH.x, HUSH.z, 96, 10, 54, { great: true });
  for (let n = 0; n < 3000 && S.length < 30; n++) { const a = rnd() * TAU, d = 18 + 70 * rnd(), x = HUSH.x + Math.sin(a) * d, z = HUSH.z + Math.cos(a) * d, r = 2.6 + 4 * rnd() ** 1.5, h = 3 + 12 * rnd(), y1 = Math.max(terrain(x, z), 0) + h + 3 + 70 * rnd() ** 1.4; if (S.some(s => Math.hypot(s.x - x, s.z - z) < s.r + r + 3) || blocked(x, z, y1 - h - 3, y1 + 6, r + 2)) continue; add(x, z, y1, r, h); }
  for (let n = 0; n < 900 && S.length < 62; n++) { const a = rnd() * TAU, d = 20 + 74 * rnd(), x = HUSH.x + Math.sin(a) * d, z = HUSH.z + Math.cos(a) * d, r = 1 + 1.3 * rnd(), y = terrain(x, z); if (y < 1 || blocked(x, z, y, y + 9, r + 1.5)) continue; add(x, z, y + 0.6 + 5 * rnd() ** 2, r, 7, { low: true }); } }
// The Drops: balls of water that came up off the sea and have not come down. In one you swim, any way you like.
export const DROPS = [[-112, 384, 17, 11], [-142, 402, 32, 8], [-118, 424, 48, 9.5], [-82, 436, 64, 8], [-52, 458, 80, 11], [-88, 484, 98, 9], [-130, 470, 116, 13], [-170, 446, 100, 8], [-196, 414, 80, 9], [-178, 378, 58, 8], [-214, 372, 40, 10], [-28, 420, 50, 7]].map(([x, z, y, r]) => ({ x, y, z, r }));
export const dropAt = (x, y, z) => { if (z < 355 || z > 500 || x < -230 || x > -10) return null; for (const d of DROPS) if ((x - d.x) ** 2 + (y - d.y) ** 2 + (z - d.z) ** 2 < d.r * d.r) return d; return null; };
// The Reeds: grass, but tall. Each bends under you, and straightens.
export const REEDS = { x: -400, z: -190, r: 84, all: [] };
{ const rnd = dice(91); for (let n = 0; n < 4000 && REEDS.all.length < 26; n++) { const a = rnd() * TAU, d = 80 * Math.sqrt(rnd()), x = REEDS.x + Math.sin(a) * d, z = REEDS.z + Math.cos(a) * d, y = terrain(x, z), h = 15 + 21 * rnd(); if (y < 1 || REEDS.all.some(s => Math.hypot(s.x - x, s.z - z) < 17) || blocked(x, z, y, y + h + 8, 4)) continue; REEDS.all.push({ x, z, y, h, top: y + h, bx: 0, bz: 0, vx: 0, vz: 0, n: REEDS.all.length }); cyl(x, z, 0.34, y - 1, y + h - 0.6, { top: false }); } }
// The Kettle's basins, one under another all down the outside, and its vents: six up the side and the great one in the middle. The side ones go off one after another, each in time for whoever the last one threw.
export const BASINS = [], VENTS = []; {
  const K = KETTLE, rnd = dice(77), ring = (a, r) => [K.x + Math.sin(a) * r, K.z + Math.cos(a) * r]; for (let i = 0; i < 6; i++) { const [x, z] = ring(K.gap + 0.55 + i * 0.36, 82 - i * 7.2); VENTS.push({ x, z, y: terrain(x, z), r: 2.6, n: i }); } VENTS.push({ x: K.x, z: K.z, y: K.floor, r: 7, n: 6, great: true });
  for (let n = 0; n < 5000 && BASINS.length < 96; n++) { const a = rnd() * TAU, d = K.rim + 3 + 36 * rnd(), [x, z] = ring(a, d), r = 3 + 3.8 * rnd(), y = terrain(x, z); if (y < 2.5 || Math.abs(wrap(a - K.gap)) * d < 15 + r || VENTS.some((v, i) => { const q = VENTS[i + 1] ?? v; return [0, 0.25, 0.5, 0.75].some(t => Math.hypot(mix(v.x, q.x, q.great ? t / 2 : t) - x, mix(v.z, q.z, q.great ? t / 2 : t) - z) < r + 3); }) || BASINS.some(b => Math.hypot(b.x - x, b.z - z) < (b.r + r) * 0.86) || toRiver(x, z) < 12) continue; const b = { x, z, r, y: y + 0.4 + 0.66 * r, turn: rnd() * TAU }; BASINS.push(b); cyl(x, z, r, b.y - r * 1.7 - 8, b.y); } }
// What stands on the Salt: ships from when it was a sea of ice and they went over it on runners, and salt raked up in heaps.
export const SHIPS = [[0, -8, 0.5, 1.25], [-36, 30, 2.3, 0.9], [42, 18, -0.9, 1], [8, 50, 1.5, 0.8]].map(([x, z, rot, k]) => { const s = { x: SALT.x + x, z: SALT.z + z, y: SALT.y, rot, k }; box(s.x, s.z, 2.6 * k, 8 * k, s.y - 1, s.y + 3.6 * k, rot); cyl(s.x + Math.sin(rot) * -5.6 * k, s.z + Math.cos(rot) * -5.6 * k, 2.3 * k, s.y, s.y + 5.6 * k); return s; }), HEAPS = [];
{ const rnd = dice(88); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = SALT.x - 30 + i * 8.5 + rnd(), z = SALT.z - 44 + j * 7.5 + rnd(), r = 1.9 + rnd(); HEAPS.push({ x, z, r, y: SALT.y }); cyl(x, z, r * 0.6, SALT.y - 1, SALT.y + r * 0.8); } }
// The Sun Machine: in the years with no sun they built one, to remember how it went. In the sea to the north-west. orbits: how far out, how high, how big the two little worlds on it are. places.js turns it.
export const SUN = { x: -490, z: -410, top: 82, deck: 8.5, orbits: [[21, 13, 4.6], [31, 21, 5.4], [43, 30, 6.4], [55, 39, 7.4], [43, 48, 6], [31, 57, 5.2], [22, 66, 4.6], [14, 74.5, 3.8]] };
for (const [r, y] of [[30, 2], [21, 4.4], [12, 6.8]]) cyl(SUN.x, SUN.z, r, -18, y); cyl(SUN.x, SUN.z, 2.4, 0, SUN.top - 1); cyl(SUN.x, SUN.z, SUN.deck, SUN.top - 1.6, SUN.top);
// The Upstairs: clouds you can stand on, for a little. All the letters nobody could deliver in the dark went up there, and there is a house for them.
export const UPSTAIRS = { x: -465, z: 440, r: 125, y: 186, house: 19, clouds: [] }; {
  const U = UPSTAIRS, rnd = dice(66), C = U.clouds, add = (x, z, y, r) => C.push({ x, z, home: y, y1: y, y0: y - 2.5, r, full: r, vx: 0, vz: 0, soft: true, sink: 0, v: 0, gone: 0, turn: rnd() * TAU }); cyl(U.x, U.z, U.house, U.y - 9, U.y); cyl(U.x - 8, U.z - 6, 3.6, U.y, U.y + 27); cyl(U.x - 8, U.z - 6, 5, U.y + 26, U.y + 27);
  for (let i = 0; i < 15; i++) { const a = 0.6 + i * 0.5, r = 112 - i * 5.4; add(U.x + Math.sin(a) * r, U.z + Math.cos(a) * r, 128 + i * 4, 9 + 4 * rnd()); }
  for (let n = 0; n < 2000 && C.length < 44; n++) { const a = rnd() * TAU, d = 34 + 88 * rnd(), x = U.x + Math.sin(a) * d, z = U.z + Math.cos(a) * d, r = 6 + 10 * rnd() ** 1.6, y = 140 + 62 * rnd(); if (C.some(c => Math.hypot(c.x - x, c.z - z) < c.r + r + (Math.abs(c.home - y) < 16 ? 3 : -4))) continue; add(x, z, y, r); } }
// Something to find in each of them, for loot.js.
export const PRIZES = [[KETTLE.x + Math.sin(KETTLE.gap + Math.PI) * 25, KETTLE.floor, KETTLE.z + Math.cos(KETTLE.gap + Math.PI) * 25], [SHIPS[0].x, SHIPS[0].y + 4.5, SHIPS[0].z], [SUN.x - 5, SUN.top, SUN.z - 4], [UPSTAIRS.x - 8, UPSTAIRS.y + 27, UPSTAIRS.z - 9.7]];
DRAFTS.push({ x: -392, z: 372, r: 9, y: 0, top: 176 });
// The Doors: eight of them by the camp, and where each comes out. a: the way it faces.
export const DOORS = []; { const ice = ICE.pts[2], ice2 = ICE.pts[5], put = (name, tint, near, there, a, high) => { const mk = (x, z, a, home) => { const y = home ? terrain(x, z) : high ?? terrain(x, z), d = { x, y, z, a, name, tint, home }; for (const s of [-1, 1]) cyl(x + Math.cos(a) * s * 2.5, z - Math.sin(a) * s * 2.5, 0.38, y - 1, y + 5.6); DOORS.push(d); return d; }; const p = mk(...near, Math.atan2(START.x - near[0], START.z - near[1]), true), q = mk(...there, a, false); p.to = q; q.to = p; };
  const flat = (x, z) => { let best = null, least = 1e9; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const a = x + i * 2.5, b = z + j * 2.5, y = terrain(a, b), d = Math.hypot(...slopeAt(a, b)) * 20 + Math.hypot(i, j) * 0.5; if (y > 1.5 && d < least && !blocked(a, b, y + 0.3, y + 9, 5)) { least = d; best = [a, b]; } } return best ?? [x, z]; }, face = (p, q) => Math.atan2(q.x - p[0], q.z - p[1]);
  const at = ice, h = flat(HUSH.x - 52, HUSH.z + 62), r = flat(REEDS.x + 58, REEDS.z + 36), d = flat(-96, 356);
  put('The Long Drop', 0x8fd8f0, [79, 262], [at[0], at[2]], Math.atan2(ice2[0] - at[0], ice2[2] - at[2])); put('The Drops', 0x3fb6a8, [87, 266], d, face(d, DROPS[0])); put('The Hush', 0x9a7fe0, [94, 272], h, face(h, HUSH)); put('The Reeds', 0xe0b040, [99, 280], r, face(r, REEDS));
  const K = KETTLE, k = [K.x + Math.sin(K.gap) * 62, K.z + Math.cos(K.gap) * 62], n = flat(SALT.x - 30, SALT.z - 82); put('The Kettle', 0xf08a5a, [102, 290], k, face(k, K)); put('The Salt', 0xf3a0b8, [99, 300], n, face(n, SALT)); put('The Sun Machine', 0xe8b83c, [92, 308], [SUN.x + 18, SUN.z + 18], Math.PI * 1.25, 2); put('The Upstairs', 0xdfe8ff, [82, 313], [UPSTAIRS.x + 11, UPSTAIRS.z + 9], Math.atan2(-19, -15), UPSTAIRS.y); }
const odd = (x, z, pad = 0) => Math.hypot(x - HUSH.x, z - HUSH.z) < HUSH.r - 8 + pad || Math.hypot(x - REEDS.x, z - REEDS.z) < REEDS.r - 6 + pad || Math.hypot(x - KETTLE.x, z - KETTLE.z) < KETTLE.r + pad || Math.hypot(x - SALT.x, z - SALT.z) < SALT.r + 8 + pad || x < -60 && z < -120 && iceNear(x, z).d < 15 || DOORS.some(d => Math.hypot(x - d.x, z - d.z) < 8);   // where the wood keeps out

// ---- Trees, rocks, mushrooms ----
export const trees = [], rocks = [], shrooms = [];
export const clear = (x, z, y, r) => !blocked(x, z, y + 0.2, y + 5, r);
{
  const rnd = dice(41), bins = new Map(), key = (x, z) => Math.floor(x / 12) * 999 + Math.floor(z / 12);
  const free = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of bins.get(key(x + i * 12, z + j * 12)) ?? []) if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) return false; return true; };
  const put = (x, z, y, kind, k, land) => { const t = { x, z, y, kind, k, turn: rnd() * TAU, hue: rnd(), land }; cyl(x, z, 0.32 * k, y - 1, y + 5 * k, { top: false }); trees.push(t); const q = key(x, z); if (!bins.has(q)) bins.set(q, []); bins.get(q).push(t); };
  for (const [x, z, k] of [[-300, -140, 5], [-392, -20, 5.6], [-270, 40, 4.6], [150, 356, 4.4], [-120, 330, 4.8]]) { const y = terrain(x, z); if (y > 1) { put(x, z, y - 0.6, 'umbrella', k, 'great'); cyl(x, z, 2.4 * k, y + 7.4 * k, y + 8.6 * k); } }
  for (let n = 0; n < 16000 && trees.length < 1020; n++) {
    const x = (rnd() * 2 - 1) * 540, z = (rnd() * 2 - 1) * 540, y = terrain(x, z); if (y < 1.6 || y > 92) continue; const [sx, sz] = slopeAt(x, z); if (Math.hypot(sx, sz) > 0.6) continue;
    const west = smooth(-150, -230, x) * smooth(150, 60, z), wood = noise(x / 46 + 7, z / 46 + 2) + 0.55 * west; if (wood < (rnd() < 0.1 ? -1 : 0.16) || odd(x, z) || !free(x, z, 5.4) || toPath(x, z) < 5) continue;
    if (Math.hypot(x - START.x, z - START.z) < 24 || TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.r + 3) || SITES.some(s => Math.hypot(x - s.x, z - s.z) < 34) || !clear(x, z, y, 3)) continue;
    const land = west > 0.4 ? 'bloom' : z < -190 || y > 40 ? 'cold' : x < -190 && z > 90 ? 'lagoon' : x > 190 ? 'east' : 'meadow';
    put(x, z, y, { bloom: ['round0', 'round1', 'oak'], cold: ['spruce0', 'spruce0', 'birch'], lagoon: ['umbrella', 'willow'], east: ['umbrella', 'clouds'], meadow: ['round0', 'oak', 'birch', 'round1'] }[land][Math.floor(rnd() * 9) % { bloom: 3, cold: 3, lagoon: 2, east: 2, meadow: 4 }[land]], 0.85 + 0.65 * rnd(), land);
  }
  for (const s of isles) if (s.r > 6) for (let n = 0, m = s.big ? 9 : s.r > 12 ? 3 : 1; n < m; n++) { const a = rnd() * TAU, r = s.r * (0.5 + 0.32 * rnd()), x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (clear(x, z, s.y1, 2) && !SITES.some(q => Math.hypot(q.x - x, q.z - z) < 14)) put(x, z, s.y1, rnd() < 0.5 ? 'round1' : 'birch', 0.55 + 0.4 * rnd(), rnd() < 0.5 ? 'bloom' : 'meadow'); }
  for (let n = 0; n < 4000 && rocks.length < 210; n++) { const x = (rnd() * 2 - 1) * 530, z = (rnd() * 2 - 1) * 530, y = terrain(x, z), k = 0.5 + 2.6 * rnd() ** 2; if (y < -3 || odd(x, z) || !free(x, z, 3 + k) || toPath(x, z) < 5 || TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.r) || !clear(x, z, y, k) || Math.hypot(x - START.x, z - START.z) < 14) continue; rocks.push({ x, z, y, k, turn: rnd() * TAU }); if (k > 0.8) cyl(x, z, k * 0.85, y - 1, y + k * 0.62); }
  for (let n = 0; n < 4000 && shrooms.length < 34; n++) { const a = rnd() * TAU, d = 120 + 380 * rnd(), x = n < 6 ? [90, 44, 78, 20, 118, 62][n] : Math.cos(a) * d, z = n < 6 ? [278, 268, 246, 206, 232, 196][n] : Math.sin(a) * d, y = terrain(x, z), [sx, sz] = slopeAt(x, z); if (y < 1.4 || y > 70 || odd(x, z) || Math.hypot(sx, sz) > 0.3 || !clear(x, z, y, 2) || !free(x, z, 4) || shrooms.some(s => Math.hypot(s.x - x, s.z - z) < 16)) continue; shrooms.push({ x, y, z }); }
}
