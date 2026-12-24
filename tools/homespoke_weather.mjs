// The land under Homespoke's weather adventures (src/homeWeather.js has the rules and the places): the lighthouse's
// own rock, the sandbar you ride to it at low tide, and the pieces that go with them. Called by build_homespoke.mjs; nothing here rolls the map's dice.
// Metres, x east, z south; heights over the sea at high water.
import { TIDE, ROCK, LINE, SLIP } from '../src/homeWeather.js';
export { TIDE, ROCK };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// ---------- the lighthouse's rock ----------
// A flat top for the house, and a road that winds up round it from the sand: from its foot in the south, by the east first (where the boat lands, low down), to the top.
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
// ---------- the sandbar (BAR and LINE in homeWeather.js) ----------
// The channel between the shore and all that, which never dries: round the landward side of the rock, where the boat goes, and down inside the sandbar.
const DEEP = [[-846, -204], [-826, -200], [-813, -182], [-814, -164], [-823, -146], [-836, -132], [-841, -100], [-845, -50], [-845, 10], [-842, 60], [-834, 105], [-822, 140]];
function inDeep(x, z) {
  let d = 1e9;
  for (let i = 1; i < DEEP.length; i++) { const [ax, az] = DEEP[i - 1], dx = DEEP[i][0] - ax, dz = DEEP[i][1] - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
  return d;
}
function bar(x, z, h, deep) {
  let d = 1e9, y = 0, w = 6;
  for (let i = 1; i < LINE.length; i++) {
    const A = LINE[i - 1], B = LINE[i], dx = B[0] - A[0], dz = B[1] - A[1], t = cl(((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz), 0, 1), q = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t);
    if (q < d) { d = q; y = mix(A[2], B[2], t); w = mix(A[3], B[3], t); }
  }
  if (d > w + 24) return h;
  return mix(y + 0.05 * Math.sin(x * 0.21 + z * 0.13), h, ss((d - w) / mix(8, 22, ss((deep - 8) / 16))));     // a long soft shoulder: the sand goes under the water, it doesn't stop at it (a short one by the channel)
}
// Works it into a square field of heights (n a side, `step` metres apart, its corner at -half): once on the coarse one, again on the fine.
export function shape(F, n, step, half) {
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * step - half, z = j * step - half; if (x > -600 || z > 345 || z < -215) continue;
    const k = j * n + i, r = rock(x, z); let h = F[k];
    const deep = inDeep(x, z); h = Math.min(h, -2.7 + Math.max(0, deep - 4.5) * 0.36);
    if (h < 0) h = bar(x, z, h, deep);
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
export const TRAILS = [
  { n: 'The Slip', k: 'gravel', w: 1.6, g: 0.105, x: 1, v: ['West Road', [-738, -140], [-745, -112], [-751, -86], [-760, -76], [-771, -90], [-778, -110], [-787, -130], [-794, -145], SLIP] },
  { n: 'Low Tide Road', k: 'dirt', w: 1.7, g: 0.08, x: 1, v: ['Coast Path', [-566, 280], [-592, 290], [-622, 284], [-640, 292], [-662, 300], [-675, 305]] },
];
