// The night train's line (Finn, 2026-12-28: "I like history and trains"; docs/night-train.md): which islands it calls at and in what order, where it runs on the chart, how fast, and what time it is as it goes.
// It is the same line as the day's trains, once round the whole archipelago between dusk and morning, so whoever stays aboard all night gets off about where they got on. No rendering; check.mjs runs it.
import { LAY } from '../chart.js';
import { ISLES } from '../isles.js';
import { MAPS } from '../maps.js';

// Once round, by the islands with a line of their own.
export const RING = ['fourwinds', 'ridgegap', 'driftless', 'strade', 'homespoke', 'tutorial', 'wheelhouse', 'highflange', 'harvard'];
export const SCALE = 330;                         // meters of track to a kilometer of chart: a guess at how long a leg should be to sit through
export const LEAVES = 21, ENDS = 6.5;   // o'clock. It goes no further than the first stop after ENDS
export const FAST = 19, STAND = 26;               // m/s, and seconds at a platform: time to walk there from the far end of the train
const UP = 0.8, DOWN = 0.75;                      // m/s2, gently
const HOURS = 9.6;                                // on the clock, once round

// The way the train is going as it stops at each, [east, south], which says which side of the island its station is on; and points between that keep the line over open water, [km east, km south].
const WAY = { fourwinds: [0, -1], ridgegap: [0, -1], driftless: [-1, 0], strade: [1, 0], homespoke: [1, 0], tutorial: [1, 0], wheelhouse: [0, -1], highflange: [0, -1], harvard: [0, -1] };
const BY = { ridgegap: [[-2.3, -4.75], [-2.85, -4.95], [-3.35, -4.4], [-3.4, -3.3], [-3.55, -2.4]], driftless: [[-5.2, -1.9], [-5.45, -0.6], [-5.4, 0.9], [-4.35, 2.2], [-4.1, 3.6], [-3.6, 5.1]], strade: [[-1.4, 5.3], [-0.9, 3.9]], homespoke: [[1.0, 3.9], [1.5, 4.9]],
  tutorial: [[3.1, 5.35]], highflange: [[3.85, 1.2], [4.5, 0.75], [5.05, 1.2], [5.2, 2.0], [5.4, 2.55], [5.95, 2.55], [6.12, 2.0]], harvard: [[5.6, 0.45], [4.6, 0.75], [2.5, 1.5], [0.4, 1.65], [-0.8, 1.4]] };
const SHORE = 0.62;                               // how much of its size on the chart an island is drawn at from the train

export const radius = id => LAY[id][2] * SHORE * SCALE;
const pt = ([x, z]) => [x * SCALE, z * SCALE];
const course = (() => {
  // The stop stands off its island's shore, to the left of it as the train goes.
  const nodes = RING.flatMap(id => {
    const [dx, dz] = WAY[id], off = radius(id) + 34, c = pt(LAY[id]), p = [c[0] + dz * off, c[1] - dx * off], along = d => ({ p: [p[0] + dx * d, p[1] + dz * d] });
    return [along(-75), { id, p }, along(75), ...(BY[id] ?? []).map(q => ({ p: pt(q) }))];
  });
  // Rounded off as a railway is: straight lines between the nodes, blurred till no curve is tight, and the nodes moved out by as much as the blurring brought them in.
  const N = nodes.length, want = nodes.map(q => q.p), aim = want.map(p => [...p]);
  let pts = [], ix = [];
  for (let round = 0; round < 7; round++) {
    pts = []; ix = [];
    for (let i = 0; i < N; i++) { const p = aim[i], q = aim[(i + 1) % N], k = Math.max(2, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 10)); ix.push(pts.length); for (let j = 0; j < k; j++) pts.push([p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); }
    const n = pts.length, SOFT = 11, kernel = Array.from({ length: SOFT * 6 + 1 }, (_, i) => Math.exp(-(((i - SOFT * 3) / SOFT) ** 2) / 2)), sum = kernel.reduce((t, v) => t + v, 0);
    pts = pts.map((_, i) => { let x = 0, z = 0; kernel.forEach((w, j) => { const p = pts[(i + j - SOFT * 3 + n * 9) % n]; x += p[0] * w; z += p[1] * w; }); return [x / sum, z / sum]; });
    if (round < 6) ix.forEach((k, i) => { aim[i][0] += (want[i][0] - pts[k][0]) * 0.7; aim[i][1] += (want[i][1] - pts[k][1]) * 0.7; });
  }
  const at = [0]; let len = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); at.push(len); }
  return { pts, at, len, stops: nodes.flatMap((q, i) => q.id ? [{ id: q.id, s: at[ix[i]] }] : []) };
})();
export const LENGTH = course.len, STOPS = course.stops;
export const nameOf = id => MAPS[id].name;
export const calls = id => RING.includes(id);
const mod = (a, b) => ((a % b) + b) % b;
// Where the line is s meters along: { x, z, yaw }, yaw the way it goes (0 is north, up the chart, and + is to the left, as three turns things).
export function placeAt(s, out = {}) {
  const { pts, at } = course; s = mod(s, LENGTH);
  let a = 0, b = pts.length; while (b - a > 1) { const m = (a + b) >> 1; at[m] <= s ? a = m : b = m; }
  const n = pts.length, p = pts[a], q = pts[(a + 1) % n], o = pts[(a + n - 1) % n], r = pts[(a + 2) % n], k = (s - at[a]) / (at[a + 1] - at[a]);
  const dx = (q[0] - o[0]) * (1 - k) + (r[0] - p[0]) * k, dz = (q[1] - o[1]) * (1 - k) + (r[1] - p[1]) * k;
  out.x = p[0] + (q[0] - p[0]) * k; out.z = p[1] + (q[1] - p[1]) * k; out.yaw = Math.atan2(-dx, -dz);
  return out;
}

// ---- The night, from the stop it is boarded at ----
export const boardsAt = clock => clock >= LEAVES || clock < 4 ? clock : LEAVES;      // by day you wait for it
const since = h => mod(h - 12, 24);                                                  // hours from noon, so that midnight is no edge
export const over = clock => since(clock) >= since(ENDS) && since(clock) < 23.9 && clock < 12;
export const begin = (id, clock) => ({ at: RING.indexOf(id), s: STOPS[RING.indexOf(id)].s, v: 0, phase: 'stand', left: STAND, clock: boardsAt(clock), run: 0 });
export const nextOf = T => (T.at + 1) % RING.length;
const legOf = i => mod(STOPS[(i + 1) % STOPS.length].s - STOPS[i].s, LENGTH) || LENGTH;
export const toGo = T => T.phase === 'stand' ? 0 : legOf(T.at) - T.run;
export const legTime = i => { const d = legOf(i); return d / FAST + FAST / 2 / UP + FAST / 2 / DOWN; };
const RATE = HOURS / 3600 / (RING.reduce((t, _, i) => t + legTime(i) + STAND, 0) / 3600);                      // hours on the clock a second
// One frame. Says 'left' as it starts and 'stopped' as it comes to a stand; at the end of the night it stands for good.
export function step(T, dt) {
  T.clock = (T.clock + dt * RATE) % 24;
  if (T.phase === 'stand') {
    if (T.last || (T.left -= dt) > 0) return null;
    T.phase = 'go'; T.run = 0; return 'left';
  }
  const left = legOf(T.at) - T.run, may = Math.sqrt(2 * DOWN * Math.max(0, left));
  T.v = Math.min(FAST, T.v + UP * dt, may + 0.02); T.run += T.v * dt; T.s = STOPS[T.at].s + T.run;
  if (left - T.v * dt > 0.03) return null;
  T.at = nextOf(T); T.s = STOPS[T.at].s; T.v = 0; T.phase = 'stand'; T.left = STAND; T.run = 0; T.last = over(T.clock);
  return 'stopped';
}
// The stops still to come tonight, with the time it gets to each: [{ id, clock, secs }]. The first is the next one.
export function ahead(T) {
  const out = []; let i = T.at, secs = T.phase === 'stand' ? T.left : 0, clock = T.clock;
  if (T.last) return out;
  for (;;) {
    const t = legTime(i) * (out.length || T.phase === 'stand' ? 1 : Math.max(0.05, 1 - T.run / legOf(i))); secs += t; i = (i + 1) % RING.length; clock = (T.clock + secs * RATE) % 24;
    out.push({ id: RING[i], clock, secs }); if (over(clock) || out.length > RING.length * 2) return out; secs += STAND;
  }
}
// Slept through to a stop: the train as it comes to a stand there.
export function sleepTo(T, stop) { T.at = RING.indexOf(stop.id); T.s = STOPS[T.at].s; T.v = 0; T.run = 0; T.phase = 'stand'; T.left = STAND; T.clock = stop.clock; T.last = over(stop.clock); return T; }
export const oclock = h => { const m = Math.floor(mod(h, 24) * 60 + 0.5) % 1440, H = Math.floor(m / 60); return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; };
// The one tunnel, through the hill between The Big Ring and the north: from and to, meters along.
export const TUNNEL = (() => { const a = STOPS[0].s, d = legOf(0); return [a + d * 0.5, a + d * 0.5 + 170]; })();
export const hasLine = RING.every(id => ISLES[id].by === 'train' || ISLES[id].home);
