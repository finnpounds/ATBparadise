// The land under Homespoke's weather adventures (src/homeWeather.js has the rules, src/homeTide.js and its neighbours what is drawn): the lighthouse's
// own rock, the sandbar you ride to it at low tide, and the pieces that go with them. Called by build_homespoke.mjs; nothing here rolls the map's dice.
// Metres, x east, z south; heights over the sea at high water.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const TIDE = 1.5;                                  // how far the sea falls, twice a day
// ---------- the lighthouse's rock ----------
// A flat top for the house, and a road that winds up round it from the sand: from its foot in the south, by the east first (where the boat lands, low down), to the top.
export const ROCK = { x: -846, z: -170, top: 7.4, flat: 10.5, road: 15.4, half: 2.1, edge: 18.4, foot: 25 };
const A0 = 1.75, TURN = 5.1;                              // where the road leaves the sand (radians from east towards south) and how far round it goes
const wind = a => ((A0 - a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
const roadY = t => mix(-0.55, ROCK.top, cl(t / TURN, 0, 1));
const lump = (x, z) => Math.sin(x * 0.61 + z * 0.23) + Math.sin(z * 0.53 - x * 0.31 + 2);
function rock(x, z) {                                     // its height, or null well clear of it
  const dx = x - ROCK.x, dz = z - ROCK.z, r = Math.hypot(dx, dz); if (r > ROCK.foot + 14) return null;
  const t = wind(Math.atan2(dz, dx)), y = roadY(t), gate = ss((t - TURN) / 0.35) * ss((2 * Math.PI - t) / 0.2);   // between the road's end and its foot: rock, standing
  const inner = r < ROCK.flat ? ROCK.top : mix(ROCK.top, y, ss((r - ROCK.flat) / (ROCK.road - ROCK.half - ROCK.flat)));
  const out = r <= ROCK.edge ? inner : mix(y, -5, ((r - ROCK.edge) / (ROCK.foot - ROCK.edge)) ** 0.8) + (0.5 * lump(x, z)) * ss((r - ROCK.edge - 0.5) / 3);
  const wall = r <= ROCK.edge ? ROCK.top : mix(ROCK.top, -5, ss((r - ROCK.edge) / (ROCK.foot - ROCK.edge)));
  return r > ROCK.foot ? -5 : mix(out, wall, gate);
}
export const onRock = (x, z) => Math.hypot(x - ROCK.x, z - ROCK.z) < ROCK.foot + 3;
// ---------- the sandbar ----------
// From the south end of the Long Sand, out past the shallows and up the coast to the foot of the rock. [x, z, height of its crest, half width of the flat].
// Its middle is its lowest: that is where the sea comes over first.
export const BAR = [[-664, 300, -0.15, 5], [-684, 306, -0.6, 7], [-716, 306, -0.95, 7], [-752, 280, -1, 6.5], [-790, 236, -1, 6.5], [-818, 182, -1.05, 6.5], [-840, 124, -1.1, 6], [-856, 62, -1.12, 6], [-862, 0, -1.1, 6], [-860, -60, -1.05, 6], [-854, -108, -1, 6.5], [-850.5, -140, -0.85, 6], [-849, -154, -0.6, 4]];
export const LINE = (() => {                              // the same, a point every 4 m or so
  const o = [], v = BAR;
  for (let i = 0; i + 1 < v.length; i++) { const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4);
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2, 3].map(j => j > 1 ? mix(b[j], c[j], t) : 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  return [...o, v.at(-1)];
})();
function bar(x, z, h) {
  let d = 1e9, y = 0, w = 6;
  for (let i = 1; i < LINE.length; i++) {
    const A = LINE[i - 1], B = LINE[i], dx = B[0] - A[0], dz = B[1] - A[1], t = cl(((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz), 0, 1), q = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t);
    if (q < d) { d = q; y = mix(A[2], B[2], t); w = mix(A[3], B[3], t); }
  }
  if (d > w + 24) return h;
  return mix(y + 0.05 * Math.sin(x * 0.21 + z * 0.13), h, ss((d - w) / 22));     // a long soft shoulder: the sand goes under the water, it doesn't stop at it
}
// Works it into a square field of heights (n a side, `step` metres apart, its corner at -half): once on the coarse one, again on the fine.
export function shape(F, n, step, half) {
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * step - half, z = j * step - half; if (x > -600 || z > 345 || z < -215) continue;
    const k = j * n + i, r = rock(x, z); let h = F[k];
    if (h < 0) h = bar(x, z, h);
    if (r !== null) h = r <= -5 ? h : Math.max(h, r);
    F[k] = h;
  }
}
// The rock's shoreline, cut out of the sea by a seam of no width.
export function cut(sea) {
  const ring = []; for (let i = 0; i <= 40; i++) { const a = -i / 40 * 2 * Math.PI; let r = ROCK.foot + 1; while (r > 5 && (rock(ROCK.x + Math.cos(a) * r, ROCK.z + Math.sin(a) * r) ?? -5) < 0.15) r -= 0.25; ring.push([ROCK.x + Math.cos(a) * r, ROCK.z + Math.sin(a) * r]); }
  const at = ring[20], k = sea.length - 2;                  // the west side of the rock, straight out to the sea's own west edge
  const w = sea.findIndex((p, i) => i && p[0] === -902 && sea[i - 1][0] === -902 && (p[1] - at[1]) * (sea[i - 1][1] - at[1]) < 0);
  const spin = [...ring.slice(20, 40), ...ring.slice(0, 21)];
  return [...sea.slice(0, w), [-902, at[1]], ...spin, [-902, at[1] + 0.01], ...sea.slice(w)];
}
// ---------- the ways to it ----------
// The Slip: from the end of West Road down to the boat on its rope. Low Tide Road: off the Coast Path and over the dunes to where the sandbar starts.
export const SLIP = [-787, -152];
export const TRAILS = [
  { n: 'The Slip', k: 'gravel', w: 1.6, g: 0.105, x: 1, v: ['West Road', [-738, -140], [-745, -112], [-751, -86], [-760, -76], [-769, -88], [-771, -110], [-776, -132], SLIP] },
  { n: 'Low Tide Road', k: 'dirt', w: 1.7, g: 0.08, x: 1, v: ['Coast Path', [-566, 280], [-592, 290], [-622, 284], [-640, 292], [-662, 300], [-675, 305]] },
];
