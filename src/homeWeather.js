// Homespoke's weather adventures, the rules (Finn, 2026-12-24: "all of it. That's so good"): the tide that opens a road to the lighthouse, the lake that
// freezes, mornings above the clouds, the day it snows and the street belongs to the sleds. No rendering and no world: tools/homespoke_weather.mjs lays the
// land by the same numbers, check.mjs runs them, and homeDays.js, homeTide.js, homeLake.js and homeSnow.js make them happen.
//
// The story may hold all of it still: hold(true) and nothing here starts by itself (nobody on the ice, no soup, no snow day; the rope boat still goes), and the sea stands where the
// scene's hour has it. hold(false) gives it back. Never a word from anybody about why the weather does what it does.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
let still = false;
export const hold = (on = true) => { still = !!on; };
export const held = () => still;

// ---------- The tide: low at 7:00 and 19:00, high at 1:00 and 13:00 ----------
export const TIDE = 1.5;                                  // how far the sea falls (5 ft)
export const dropAt = h => TIDE * 0.5 * (1 - Math.cos(2 * Math.PI * (h - 1) / 12));
// A scene may set the sea itself: tide(1) as far out as it goes, tide(0) high water, tide(null) back to the hour.
let sea = null;
export const tide = (k = null) => { sea = k; };
export const dropNow = h => sea === null ? dropAt(h) : TIDE * sea;
export const ROAD_OPEN = 1.12;                            // the sea down by this and the whole sandbar is wet sand
export const OPEN_FOR = Math.acos(1 - 2 * ROAD_OPEN / TIDE) / Math.PI * 6;   // from high water, the hours till it opens
export const roadOpen = h => dropAt(h) >= ROAD_OPEN;
// Hours until the road next opens (0 while it is) and until it next goes under (0 while it has).
export const opensIn = h => { const p = ((h - 1) % 12 + 12) % 12; return roadOpen(h) ? 0 : p < OPEN_FOR ? OPEN_FOR - p : 12 - p + OPEN_FOR; };
export const shutsIn = h => { const p = ((h - 1) % 12 + 12) % 12; return roadOpen(h) ? 12 - OPEN_FOR - p : 0; };

// The lighthouse's rock: a flat top for the house, and a road that winds up round it from the sand. Metres, x east, z south, heights over the sea at high water.
export const ROCK = { x: -846, z: -170, top: 7.4, flat: 10.5, road: 15.4, half: 2.1, edge: 18.4, foot: 25 };
// The sandbar: from the south end of the Long Sand, out past the shallows and up the coast to the foot of the rock. [x, z, height of its crest, half width].
// Its middle is its lowest: that is where the sea comes over first.
export const BAR = [[-664, 300, -0.15, 5], [-684, 306, -0.6, 7], [-716, 306, -0.95, 7], [-752, 280, -1, 6.5], [-790, 236, -1, 6.5], [-818, 182, -1.05, 6.5], [-840, 124, -1.1, 6], [-856, 62, -1.12, 6], [-862, 0, -1.1, 6], [-860, -60, -1.05, 6], [-854, -108, -1, 6.5], [-850.5, -140, -0.85, 6], [-849, -154, -0.6, 4]];
export const LINE = (() => {                              // the same, a point every 4 m or so
  const o = [], v = BAR;
  for (let i = 0; i + 1 < v.length; i++) { const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4);
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2, 3].map(j => j > 1 ? mix(b[j], c[j], t) : 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  return [...o, v.at(-1)];
})();
// The boat on its rope: from the slip on the headland to the foot of the rock's road. Posts, and where the bow touches.
export const SLIP = [-799, -157];
export const FERRY = { from: { post: [-798, -161.5], bow: [-804.5, -159], stand: [-798.5, -156.5] }, to: { post: [-829.5, -168.5], bow: [-825, -165], stand: [-831.5, -164.5] } };
// How near the sandbar (x, z) is, in metres, and how far along it, 0 at the beach to 1 at the rock.
export function nearBar(x, z) { let d = Infinity, at = 0; for (let i = 0; i < LINE.length; i++) { const q = (LINE[i][0] - x) ** 2 + (LINE[i][1] - z) ** 2; if (q < d) { d = q; at = i; } } return { d: Math.sqrt(d), at: at / (LINE.length - 1) }; }
export const onTheRock = (x, z) => Math.hypot(x - ROCK.x, z - ROCK.z) < ROCK.foot;
export const TABLE = [-839.6, -163.2];                    // Ida's table, on the grass before the lighthouse

// ---------- The Long Look, frozen ----------
// Three fishing huts in the west half, a swept rink beside them, and the thin ice where Kettle Brook runs in under it.
export const HUTS = [{ x: 96, z: 216, yaw: 2.2, color: 0xb5412f, n: 'Second Breakfast' }, { x: 111, z: 236, yaw: 2.9, color: 0x2f6f7a, n: 'The Office' }, { x: 87, z: 240, yaw: 1.4, color: 0xe0a83a, n: 'Gone Fishing' }];
export const RINK = { x: 140, z: 238, a: 15, b: 8.5, yaw: 0.35 };
export const THIN = { x: 168, z: 143, r: 15 };
// How thin the ice is at (x, z), 0 sound to 1 at the brook's mouth.
export const thinAt = (x, z) => ss((1 - Math.hypot(x - THIN.x, z - THIN.z) / THIN.r) * 1.6);
// What it does under a bike: it groans and cracks the longer you are on it, much slower for somebody going fast. 1 and you are in.
export function strain(was, thin, v, dt) {
  if (thin <= 0.05) return Math.max(0, was - dt * 0.35);
  return Math.min(1, was + dt * thin * (v > 7 ? 0.16 : v > 4 ? 0.3 : 0.55));
}

// ---------- The first big snow ----------
// Once a winter, on the first morning with deep snow lying. S is state.homeDays; snow how deep it lies in town (0 to 1); h the hour, day the light (0 to 1).
export const SNOW = { deep: 0.55, from: 7.5, to: 21 };
export function snowDay(S, snow, h, daynight = true) {
  if (snow < 0.1) S.snow = null;                          // next winter's is still to come
  if (still) return false;
  if (!S.snow && snow >= SNOW.deep) S.snow = 'due';
  const hours = !daynight || h >= SNOW.from && h < SNOW.to;
  if (S.snow === 'due' && hours && (!daynight || h < 15)) S.snow = 'on';
  if (S.snow === 'on' && !hours) S.snow = 'done';
  return S.snow === 'on';
}
// The run: off the top of the hill behind the houses, through the gap between them, round onto Spoke Street and down to where the lane turns for the square.
const RUN_PTS = [[-45.5, -118], [-46, -104], [-46, -84], [-46.2, -60], [-46.5, -40], [-49, -26], [-57, -16.5], [-69, -9.8], [-84, -6.6], [-100, -4.5], [-110, -1], [-116, 7], [-117.4, 20], [-117.2, 36], [-116.8, 52]];
export const RUN = (() => {
  const v = RUN_PTS, o = [];
  for (let i = 0; i + 1 < v.length; i++) { const [a, b, c, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.5);
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  o.push(v.at(-1));
  let s = 0; return o.map((p, i) => { if (i) s += Math.hypot(p[0] - o[i - 1][0], p[1] - o[i - 1][1]); const q = o[Math.min(o.length - 1, i + 1)], r = o[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return { x: p[0], z: p[1], s, ux: (q[0] - r[0]) / l, uz: (q[1] - r[1]) / l }; });
})();
export const RUN_LONG = RUN.at(-1).s, RUN_HALF = 2.7;
// Where s metres down the run is, and u to the left of its middle: { x, z, face, bend } (bend: how it turns there, radians a metre, plus to the left).
export function runAt(s, u = 0) {
  s = cl(s, 0, RUN_LONG - 0.01); let i = Math.min(RUN.length - 2, Math.floor(s / RUN_LONG * (RUN.length - 1)));
  while (i > 0 && RUN[i].s > s) i--; while (i < RUN.length - 2 && RUN[i + 1].s <= s) i++;
  const a = RUN[i], b = RUN[i + 1], t = (s - a.s) / (b.s - a.s), ux = mix(a.ux, b.ux, t), uz = mix(a.uz, b.uz, t), l = Math.hypot(ux, uz) || 1;
  const turn = Math.atan2(b.ux, b.uz) - Math.atan2(a.ux, a.uz);
  return { x: mix(a.x, b.x, t) + uz / l * u, z: mix(a.z, b.z, t) - ux / l * u, face: Math.atan2(ux, uz), bend: Math.atan2(Math.sin(turn), Math.cos(turn)) / (b.s - a.s) };
}
// A sled on it: b is { s, u, v, w (sideways), hop }. grade is the fall of the land ahead (up is plus), steer -1 to 1 (left is plus), drag a share more or less for a
// heavier or a slower sled. The banks are soft: they turn you and take a little speed.
export const SLEDS = { slide: 0.034, air: 0.0028, steer: 5.2, push: 2.6 };        // guesses, tuned so a good run just reaches the lane by the square
export function stepSled(b, { steer = 0, brake = 0, grade = 0, bend = 0 }, dt, drag = 1) {
  const g = 9.81; b.puff = 0;
  b.v = Math.max(0, b.v + dt * (-g * grade / Math.hypot(1, grade) - (b.v > 0.02 ? g * SLEDS.slide * drag * (1 + 2.6 * brake) : 0) - SLEDS.air * b.v * b.v - 0.35 * Math.abs(steer) * (b.v > 1 ? 1 : 0)));
  const grip = Math.min(1, b.v / 3);
  b.w += dt * (steer * SLEDS.steer * grip - b.v * b.v * bend * 0.8 - b.w * 1.5);     // thrown to the outside of a bend
  b.u += b.w * dt; b.s += b.v * dt;
  const wall = RUN_HALF - 0.45;
  if (Math.abs(b.u) > wall) { const e = Math.sign(b.u), hit = Math.abs(b.w); b.u = e * wall; b.w = -e * hit * 0.35; b.v *= 1 - Math.min(0.3, hit * 0.06); b.puff = Math.min(1, hit / 4); }
  return b;
}

// ---------- Above the clouds ----------
// Where the top of the sea of cloud lies on this map (world metres): up to the eaves round the square, under the town hall's clock, so the clock, the ridges and the peaks stand out.
export const CLOUD_TOP = 31.5;

// ---------- The pools in the slickrock ----------
// How full the slickrock pools are, 0 to 1 (homePools.js draws them). raining 0 to 1, day the light 0 to 1: the sun does most of the drying.
const FILLS = 200, DRIES = 2600;            // s of real rain to the brim, s of dry day to the bottom (guesses)
export const poolsNow = (was, raining, day, dt) => Math.max(0, Math.min(1, was + dt * (raining > 0.05 ? raining / FILLS : -(0.25 + 0.75 * day) / DRIES)));
