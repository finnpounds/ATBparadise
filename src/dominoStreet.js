// Domino Street (Finn, 2026-12-24: "Domino Street sounds cool"): one line of waist-high dominoes the length of a town's main street, and the last one
// rings the town's bell. No rendering, no sound: where they stand, how they fall, and what is missing. dominoStreetMesh.js draws it.
//
// Nothing on screen explains it. Bump the first one (on foot, on the bike, with a disc) and they go, about as fast as an easy pedal, so you can ride
// along. A few have been knocked flat beside the line: the run stops dead there until somebody stands them up again. Go away for a while and they are all up
// again, but for one or two others. Nobody ever says who does it.
import { height } from './world.js';
import { MAP_ID } from './maps.js';

export const H = 1, W = 0.5, T = 0.14, GAP = 0.55;                // metres: a domino, and from one to the next
const PACE = 5.2, HIT = Math.asin((GAP - T) / H), LEAN = Math.PI / 2 - Math.asin(T / GAP), SETTLE = 0.5;   // m/s down the line; the lean it meets the next at, and the one it comes to rest at on it
const AWAY = 130, WHILE = 45;                                     // this far from all of it for so many seconds, and they are stood up again
// Guesses, all but the leans, which are what the sizes make them: PACE is about right for real ones this size (1.6 times the root of g times H).

// A run: lines of points, each line smoothed and set with dominoes; `strip` is a rubber hose over the road from the end of a line to a foot at the start of the next,
// as traffic counters have, so nothing stands in the way of who crosses. The last strip goes to the bell. big: how the last few grow. at: where the bell hangs.
export const RUNS = {
  homespoke: {
    along: { path: 'Spoke Street', from: 100, to: -112, off: -2.75 },              // the street's north edge, on the asphalt, from by his house down to the square
    lines: [[[-116, -5.25], [-120, -5.6], [-123.6, -5.7]],
      [[-124.2, 1.2], [-124.2, 7], [-126.5, 13], [-132, 17.6], [-138.5, 17.4], [-144, 19.6], [-150, 19.8], [-155.5, 17.6], [-161, 18.6], [-164.5, 22], [-162, 25.8], [-157, 26.4], [-154.2, 28.6], [-156.6, 30.9], [-162, 31], [-173.4, 31]]],
    big: { n: 11, to: 2.5 }, bell: { x: -191, z: 38, up: 13.4 }, foot: [-185.2, 33.6],
  },
};
export const RUN = RUNS[MAP_ID] ?? null;

// Catmull-Rom through the points, then one domino every so far along it.
function smooth(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.25));
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); }
  }
  return [...out, pts.at(-1)];
}
// All of them, in the order they fall: { x, y, z, yaw (the way the line goes), h (metres tall), line }.
export function layRun(run, paths) {
  const lines = run.lines.map(l => l.map(p => [...p])), A = run.along;
  if (A) {
    const p = paths.find(q => q.name === A.path), edge = [], s = Math.sign(A.to - A.from);
    for (let i = 2; i < p.pts.length - 2; i += 2) {
      const x = p.pts[i], z = p.pts[i + 1], dx = p.pts[i + 2] - p.pts[i - 2], dz = p.pts[i + 3] - p.pts[i - 1], L = Math.hypot(dx, dz) * Math.sign(dx);
      if ((x - A.from) * s >= 0 && (A.to - x) * s >= 0) edge.push([x - dz / L * A.off, z + dx / L * A.off]);
    }
    if ((edge.at(-1)[0] - edge[0][0]) * s < 0) edge.reverse();
    lines[0].unshift(...edge);
  }
  const all = [];
  lines.forEach((l, line) => {
    const pts = smooth(l), mine = [];
    let left = 0;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; left <= L; left += GAP) { const k = left / (L || 1); mine.push({ x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), h: H, line }); }
      left -= L;
    }
    all.push(...mine);
  });
  const { n, to } = run.big;                                    // the last ones grow, and stand farther apart as they do
  const tail = all.splice(-Math.ceil(n * (1 + to) / 2 * 1.02)), a = tail[0], b = tail.at(-1), D = Math.hypot(b.x - a.x, b.z - a.z), size = i => H + (to - H) * (i + 1) / n;
  let whole = 0; for (let i = 0; i < n - 1; i++) whole += size(i);
  for (let i = 0, d = 0; i < n; d += size(i) / whole * D, i++) { const k = Math.min(1, d / D); all.push({ ...a, x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z), h: size(i) }); }
  for (const q of all) q.y = height(q.x, q.z);
  return all;
}

export const UP = 0, FALLING = 1, DOWN = 2, FLAT = 3, RISING = 4;   // FLAT: knocked over beside the line, one of the missing
export function createRun(all, { roll = Math.random, missing = 3 } = {}) {
  const N = all.length, st = new Uint8Array(N), t = new Float32Array(N), dir = new Int8Array(N).fill(1), moving = new Set();
  const reach = i => all[i].h * 0.96, apart = (i, j) => Math.hypot(all[i].x - all[j].x, all[i].z - all[j].z);
  let away = 0, links = [], events = [], changed = true;
  const flat = [];
  const strew = n => {                                          // n of them flat, spread down the line, never near the end of a line
    flat.length = 0;
    for (let k = 0; k < n; k++) {
      let i = Math.floor(N * (0.08 + 0.72 * (k + 0.15 + 0.7 * roll()) / n));
      while (i < N - 1 && (all[i].line !== all[Math.min(N - 1, i + 4)].line || all[i].line !== all[Math.max(0, i - 4)].line)) i += 5;
      if (all[i].h === H && !flat.some(f => Math.abs(f - i) < 8)) { flat.push(i); st[i] = FLAT; }
    }
  };
  const reset = n => { st.fill(UP); t.fill(0); dir.fill(1); moving.clear(); links = []; changed = true; strew(n); };
  const knock = (i, d, late = 0) => { st[i] = FALLING; dir[i] = d; t[i] = late; moving.add(i); };
  reset(missing);
  const near = (x, z) => { let b = -1, m = Infinity; for (let i = 0; i < N; i++) { const d = (all[i].x - x) ** 2 + (all[i].z - z) ** 2; if (d < m) { m = d; b = i; } } return [b, Math.sqrt(m)]; };
  // How far over domino i is, in radians, 0 upright.
  const lean = i => {
    if (st[i] === UP) return 0;
    const k = all[i].h, hit = GAP / PACE * Math.sqrt(k), rest = i + dir[i] >= 0 && i + dir[i] < N && all[i + dir[i]].line === all[i].line && st[i + dir[i]] !== FLAT ? LEAN : Math.PI / 2;
    if (st[i] === DOWN) return rest;
    if (st[i] !== FALLING) return st[i] === FLAT ? Math.PI / 2 : Math.PI / 2 * (1 - Math.min(1, t[i] / 0.6)) ** 2;
    if (t[i] < hit) return HIT * (t[i] / hit) ** 1.4;
    const u = Math.min(1, (t[i] - hit) / (SETTLE * Math.sqrt(k)));
    return HIT + (rest - HIT) * u ** 1.7;
  };
  return {
    all, st, dir, flat, lean, near, moving, reset,
    get busy() { return moving.size > 0 || links.length > 0; },
    get fresh() { const c = changed; changed = false; return c; },   // set out anew since last asked
    // Somebody or something goes from a to b, and is r across: the first standing one it meets goes over, the way it was pushed.
    push(ax, az, bx, bz, r) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 1e-4) return -1;
      for (let i = 0; i < N; i++) {
        const q = all[i];
        if (st[i] !== UP || Math.abs(q.x - bx) > L + r + 1 || Math.abs(q.z - bz) > L + r + 1) continue;
        const k = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.z - az) * dz) / (L * L))), ex = ax + dx * k - q.x, ez = az + dz * k - q.z, s = Math.sin(q.yaw), c = Math.cos(q.yaw);
        if (Math.abs(ex * s + ez * c) > T / 2 + r || Math.abs(ex * c - ez * s) > W * q.h / 2 + r) continue;
            knock(i, dx * s + dz * c >= 0 ? 1 : -1);
        events.push({ kind: 'push', i });
        return i;
      }
      return -1;
    },
    // One of the missing within r of here, to be stood up; and standing it up.
    lying(x, z, r = 1.8) { return flat.find(i => st[i] === FLAT && Math.hypot(all[i].x - x, all[i].z - z) < r) ?? -1; },
    stand(i) { if (st[i] === FLAT) { st[i] = RISING; t[i] = 0; moving.add(i); flat.splice(flat.indexOf(i), 1); } },
    // dt seconds on; (x, z) is you. What happened: push, click (one meets the next), stop (nothing in reach), strip, bell ({ whole: every one of them is down }), again (stood up).
    step(dt, x, z) {
      const out = events; events = [];
      for (const i of [...moving]) {
        t[i] += dt;
        if (st[i] === RISING) { if (t[i] >= 0.6) { st[i] = UP; moving.delete(i); out.push({ kind: 'up', i }); } continue; }
        const hit = GAP / PACE * Math.sqrt(all[i].h);
        if (t[i] - dt < hit && t[i] >= hit) {
          for (let a = i, late = t[i] - hit; ; ) {               // a slow frame may take several with it
            const b = a + dir[a];
            if (b < 0 || b >= N || all[b].line !== all[a].line) { if (dir[a] > 0) links.push({ i: b, t: 0.55 }), out.push({ kind: 'strip', i: a }); else out.push({ kind: 'stop', i: a }); break; }
            if (st[b] !== UP || apart(a, b) > reach(a)) { out.push({ kind: 'stop', i: a }); break; }
            knock(b, dir[a], late); out.push({ kind: 'click', i: b });
            const next = GAP / PACE * Math.sqrt(all[b].h);
            if (late < next) break;
            late -= next; a = b;
          }
        }
        if (t[i] > hit + SETTLE * Math.sqrt(all[i].h)) { st[i] = DOWN; moving.delete(i); out.push({ kind: 'down', i }); }
      }
      for (const l of links) if ((l.t -= dt) <= 0) {
        if (l.i >= N) out.push({ kind: 'bell', whole: !st.some(s => s !== DOWN && s !== FALLING) });
        else if (st[l.i] === UP) { knock(l.i, 1); out.push({ kind: 'click', i: l.i }); }
      }
      links = links.filter(l => l.t > 0);
      if (st.some(s => s === DOWN) && !moving.size && !links.length) {
        away = near(x, z)[1] > AWAY ? away + dt : 0;
        if (away > WHILE) { away = 0; reset(1 + Math.floor(roll() * 2)); out.push({ kind: 'again' }); }
      } else away = 0;
      return out;
    },
  };
}
