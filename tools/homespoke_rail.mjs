// Homespoke's old quarry railway and the quarry it went to (Finn, 2026-12-24: "the rail bike is super fun. The Echo is wonderful"): the lie of the land for both.
// Used by tools/build_homespoke.mjs, which owns the island's ground: `shape` cuts the quarry into the hillside before anything is fitted, `held` keeps the track's
// bed at its height, TRAIL is the one path up to it, KEEP says where the range's rock faces stay out, and `rail()` is what goes in the map as places.railbike, which
// src/railbike.js reads. Metres, x east, z south. The places and the numbers are Claude's.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

// The line, from the stop by the lift's clearing to the buffers in the quarry: [x, z, the rail's height].
const LINE = [[-28, -262, 56.2], [-6, -267, 56], [20, -268.5, 55.4], [44, -268, 54.4], [70, -273, 53.6], [98, -285, 53.2], [126, -291, 52.8], [150, -289, 52.4], [176, -275, 51.9], [206, -266, 51.5], [237, -272, 51.3], [262, -289, 51.2],
  [286, -304, 50.7], [308, -313, 50.1], [326, -322, 49.8], [336, -338, 49.7], [337, -356, 49.7], [333.5, -376, 49.7]];
// The quarry's middle, mouth to head, with half the floor's width: [x, z, half].
const CUT = [[331, -314, 10], [338, -330, 8.5], [340, -346, 6.5], [339, -360, 6.5], [337, -376, 11], [337, -386, 12]];
const FLOOR = 49.5, WALL = 8, RISE = 21;
export const TRAIL = { n: 'Quarry Path', k: 'dirt', w: 1.3, g: 0.115, x: 1, v: ['Birch Way', [352, -206], [382, -221], [408, -242], [402, -262], [380, -266], [356, -262], [338, -268], [334, -284], [343, -300], [345, -312], [343, -326], [343.2, -338], [343.6, -350], [341.6, -362]], yAt: ([, z]) => (z < -310 ? FLOOR : undefined) };
export const KEEP = [[300, -330], [318, -345], [318, -372], [322, -396], [337, -402], [354, -396], [358, -372], [360, -345], [337, -350], [337, -372], [352, -318]];

const through = (P, step) => {                             // a smooth line through its points
  const o = [], k = P[0].length;
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step);
    for (let j = 0; j < n; j++) { const t = j / n; o.push(Array.from({ length: k }, (_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  }
  return [...o, P.at(-1)];
};
let track = through(LINE, 2);
for (let it = 0; it < 12; it++) track = track.map((p, i) => i && i < track.length - 1 ? p.map((v, q) => (track[i - 1][q] + 2 * v + track[i + 1][q]) / 4) : p);
for (let it = 0; it < 150; it++) track = track.map((p, i) => i && i < track.length - 1 ? [p[0], p[1], (track[i - 1][2] + 2 * p[2] + track[i + 1][2]) / 4] : p);   // an even grade: loaded wagons came down it
const cut = through(CUT, 2);

const near = (l, x, z) => { let d = 1e9, k = 0; l.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - z); if (e < d) [d, k] = [e, i]; }); return [d, k]; };
// The land at (x, z), h as it was: the floor level, the walls straight up to a rim that stands well over the woods outside, and the spoil the old hands tipped out of the mouth.
export function shape(x, z, h) {
  if (x < 262 || x > 412 || z < -428 || z > -272) return h;
  const [d, k] = near(cut, x, z), [, , half] = cut[k], along = k / (cut.length - 1), out = d - half;
  const up = ss((along - 0.16) / 0.3), rim = Math.max(h, FLOOR + RISE * up);
  // Off the end of the mouth the floor runs out as a tip, a slope a cart could be emptied down.
  const beyond = k === 0 ? d - half : -1;
  if (beyond > 0) return Math.max(h, FLOOR - 0.34 * beyond);
  if (out <= 0) return FLOOR;
  const wall = mix(FLOOR, rim, ss(out / mix(16, WALL, up)));
  return out < WALL ? wall : mix(Math.max(wall, h), h, ss((out - WALL - 6) / 34));
}
// Where the bed lies on the ground (not the trestle): cells to hold, { x, z, y }.
const onTrestle = ([x]) => x > 158 && x < 276;
export function held(cell) {
  const out = new Map();
  for (const p of track) if (!onTrestle(p)) for (let a = -4; a <= 4; a += cell / 2) for (let b = -4; b <= 4; b += cell / 2) {
    const x = Math.round((p[0] + a) / cell) * cell, z = Math.round((p[1] + b) / cell) * cell, [d, k] = near(track, x, z);
    if (d < 3.6 && !onTrestle(track[k])) out.set(x + ',' + z, { x, z, y: track[k][2] - 0.22 });
  }
  return [...out.values()];
}
export const quiet = () => track.filter((_, i) => i % 4 === 0).map(p => [+p[0].toFixed(1), +p[1].toFixed(1), 5]).concat(cut.filter((_, i) => i % 4 === 0).map(([x, z, h]) => [+x.toFixed(1), +z.toFixed(1), +(h + 6).toFixed(1)]));
// `trestle` is how far along the line it leaves the ground and comes back to it, a few metres onto the held bed at each end.
const span = (() => { let s = 0, a = 0, b = 0; track.forEach((p, i) => { if (i) s += Math.hypot(p[0] - track[i - 1][0], p[1] - track[i - 1][1]); if (p[0] > 151 && p[0] < 282) { a ||= s; b = s; } }); return [+a.toFixed(1), +b.toFixed(1)]; })();
export const rail = lo => ({ trestle: span, line: track.map(p => [+p[0].toFixed(2), +p[1].toFixed(2), +(p[2] - lo).toFixed(2)]), canyon: cut.map(p => p.map(v => +v.toFixed(1))), floor: +(FLOOR - lo).toFixed(2) });   // lo: the lowest of the map, which it is all measured up from
