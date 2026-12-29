// Target runs on the move (Finn, 2026-12-26: "that could just like give so many good shooting-based challenges ... what about boat paintball, horse paintball,
// flying paintball, etc etc", "or target runs on skis, biathalon style challenges with more disciplines"). The rules, with no drawing, so check.mjs can lay
// every one of them on every map; mountgames.js draws and plays them.
// A course is found from what is already on the map, the same each time, and changes nothing on it: along a horse field, down the water from a canoe launch, down a
// ski run, out from a glider launch, along a sprint. Targets stand to its sides in turn; you ride it and shoot them as you go by, against the clock.
import * as world from './world.js';
import { launches, afloat } from './boats.js';
import { pieceAt } from './fishing.js';
import { spotOn } from './pistes.js';

// per: how fast somebody good goes along it, m/s; miss: seconds for each left standing; what: the targets; n: how many. Guesses, all of them.
export const KIND = {
  horse: { name: 'Balloon ride', on: 'on a horse', per: 10, miss: 5, n: 10, what: 'balloons', r: 0.42, icon: '🎈' },              // cowboy mounted shooting: ten balloons on poles, out and back, five seconds a miss
  boat: { name: 'Duck run', on: 'in a boat', per: 1.7, miss: 8, n: 8, what: 'ducks', r: 0.5, icon: '🦆' },
  ski: { name: 'Biathlon run', on: 'on skis', per: 11, miss: 6, n: 10, what: 'discs', r: 0.4, icon: '🎿' },
  air: { name: 'Sky balloons', on: 'under a wing', per: 10.5, miss: 6, n: 8, what: 'balloons', r: 1.3, icon: '🎈' },
  bike: { name: 'Pie tin sprint', on: 'on the bike', per: 6.5, miss: 5, n: 10, what: 'pie tins', r: 0.32, icon: '🥧' },
};
// What the first medal on each gives you (gear.js SLINGS), to go with it.
export const PRIZE = { horse: 'skb', boat: 'soaker', ski: 'snowblaster', air: 'flare', bike: 'strongarm' };
export const LEGS = ['bike', 'horse', 'boat', 'ski', 'air'];      // the order of the big one
// Which mounts (mountaim.js SEATS) go round which course.
export const RIDES = { horse: 'horse', boat: 'boat', motor: 'boat', ski: 'ski', glider: 'air', para: 'air', heli: 'air', bike: 'bike' };

const { height, surfaceAt, blocked, HALF } = world, wet = (x, z) => surfaceAt(x, z) === 'water', inside = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < HALF - 15;
const dry = (x, z, r = 0.6) => inside(x, z) && !wet(x, z) && !blocked(x, z, 0, undefined, r);

// Along a horse field: a straight lane, up and back. 10 balloons, five to a side of it.
function horseCourse(h) {
  const G = 13, len = 6 * G, clear = (x, z, a) => {
    let y0 = height(x, z); const sx = Math.sin(a), cz = Math.cos(a);
    for (let s = -4; s <= len + 6; s += 3) { for (const v of [-5, 0, 5]) if (!dry(x + sx * s + cz * v, z + cz * s - sx * v, v ? 0.4 : 1.2)) return false; const y = height(x + sx * s, z + cz * s); if (Math.abs(y - y0) > 1.1) return false; y0 = y; }
    for (let n = 1; n <= 5; n++) for (const v of [-4.5, 4.5]) if (!dry(x + sx * G * n + cz * v, z + cz * G * n - sx * v, 0.4)) return false;   // and each balloon's own place
    return true;
  };
  for (let r = 0; r <= 70; r += 10) for (let i = 0; i < (r ? 12 : 1); i++) { const x = h.x + r * Math.sin(i * 0.5236), z = h.z + r * Math.cos(i * 0.5236);
    if (dry(x, z, 1.2)) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (!clear(x, z, a)) continue;
      const sx = Math.sin(a), cz = Math.cos(a), marks = [];
      for (let n = 0; n < 10; n++) { const s = G * (1 + n % 5), v = (n < 5 ? 1 : -1) * 4.5, px = x + sx * s + cz * v, pz = z + cz * s - sx * v; marks.push({ x: px, z: pz, y: height(px, pz) + 1.7, foot: height(px, pz) }); }
      return { kind: 'horse', x, z, heading: a, marks: [...marks.slice(0, 5), ...marks.slice(5).reverse()], end: [x, z], back: G * 5, len: 2 * len, by: h.name };
    } }
  return null;
}
// Down the water from a launch: each duck a little further on, always onto water not been over yet.
function boatCourse(l) {
  const way = [], G = 15; let [x, z, a] = l.put; const open = (px, pz) => afloat(px, pz) && [0, 1.6, 3.2, 4.8].every(t => afloat(px + 1.5 * Math.sin(t), pz + 1.5 * Math.cos(t)));
  for (let n = 0; n <= KIND.boat.n; n++) {
    let best = null; way.push([x, z, a]);
    for (let k = -8; k <= 8; k++) { const b = a + k * 0.22; let s = 0; while (s < G && open(x + (s + 1) * Math.sin(b), z + (s + 1) * Math.cos(b))) s++; if (s < G) continue;
      const q = [x + G * Math.sin(b), z + G * Math.cos(b)], far = Math.min(99, ...way.map(o => Math.hypot(o[0] - q[0], o[1] - q[1]))), score = Math.min(far, G) * 3 - Math.abs(k); if (!best || score > best[3]) best = [...q, b, score]; }
    if (!best) break; [x, z, a] = best;
  }
  if (way.length < 7) return null;
  const marks = way.slice(1, -1).map(([px, pz, b], i) => { const q = (i % 2 ? 1 : -1); let v = 7; while (v > 2 && !afloat(px + q * v * Math.cos(b), pz - q * v * Math.sin(b))) v -= 1; const mx = px + q * v * Math.cos(b), mz = pz - q * v * Math.sin(b), y = pieceAt(mx, mz)?.y ?? l.y; return { x: mx, z: mz, y: y + 0.42, foot: y, yaw: b + 1.57 }; });
  const [ex, ez] = way.at(-1);
  return { kind: 'boat', x: l.put[0], z: l.put[1], heading: l.put[2], launch: l, marks, end: [ex, ez], len: (way.length - 1) * G, by: l.name, way };
}
function skiCourse(p) {
  const n = KIND.ski.n, from = 14, gap = Math.min(42, (p.len - from - 30) / n); if (gap < 18) return null;
  const a = spotOn(p, 4), marks = [];
  for (let i = 0; i < n; i++) { const s = from + gap * (i + 1), o = spotOn(p, s), q = i % 2 ? 1 : -1; let v = (q > 0 ? o.r : o.l) + 1.5; v = Math.min(9, v); while (v > 2 && !dry(o.x - o.uz * q * v, o.z + o.ux * q * v, 0.35)) v -= 0.5; const x = o.x - o.uz * q * v, z = o.z + o.ux * q * v; marks.push({ x, z, y: height(x, z) + 1.35, foot: height(x, z), yaw: Math.atan2(-o.ux, -o.uz) }); }
  const e = spotOn(p, from + gap * n + 16);
  return { kind: 'ski', x: a.x, z: a.z, heading: Math.atan2(a.ux, a.uz), marks, end: [e.x, e.z], wide: Math.max(12, p.half + 4), len: from + gap * n + 12, by: p.name, piste: p };
}
// Out from a launch, down the way the wing sinks (about 1 in 9), swinging gently from side to side; none nearer the ground than 12 m.
function airCourse(l, G = 34) {
  const y0 = (l.y ?? height(l.x, l.z)) + 4, sx = Math.sin(l.out), cz = Math.cos(l.out), marks = [];
  for (let n = 0; n < KIND.air.n; n++) { const s = 60 + G * n, v = (n % 2 ? 1 : -1) * 15, x = l.x + sx * s + cz * v, z = l.z + cz * s - sx * v, y = y0 - s / 9 + 2 * Math.sin(n * 2.1); if (inside(x, z)) marks.push({ x, z, y: Math.max(y, height(x, z) + 12), foot: null }); }
  if (marks.length < 6 && G > 24) return airCourse(l, 24);   // near the edge of the map they hang closer together
  if (marks.length < 6) return null;                        // (too few to be a run: Earth Turn has room for five)
  const s = 60 + G * marks.length;
  return { kind: 'air', x: l.x, z: l.z, y: y0, heading: l.out, marks, end: [l.x + sx * s, l.z + cz * s], wide: 60, len: s, by: l.name, launch: l };
}
// Along a sprint (world.SEGMENTS): on posts at the edge of the trail.
function bikeCourse(g) {
  const pts = []; for (let i = 0; i < g.pts.length; i += 2) pts.push([g.pts[i], g.pts[i + 1]]);
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = s => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; };
  const n = KIND.bike.n, gap = 27, marks = []; if (S.at(-1) < gap * (n + 1) + 12) return null;
  for (let i = 0; i < n; i++) { const o = at(gap * (i + 1)); let put = null;
    for (const q of i % 2 ? [1, -1] : [-1, 1]) for (const v of [5, 4, 6, 3]) { const x = o.x - o.uz * q * v, z = o.z + o.ux * q * v; if (!put && dry(x, z, 0.3) && Math.abs(height(x, z) - height(o.x, o.z)) < 2.2) put = { x, z, y: height(x, z) + 1.45, foot: height(x, z), yaw: Math.atan2(-o.ux, -o.uz) }; }
    if (put) marks.push(put); }
  if (marks.length < 7) return null;
  const a = at(2), e = at(gap * (n + 1) + 4);
  return { kind: 'bike', x: a.x, z: a.z, heading: Math.atan2(a.ux, a.uz), marks, end: [e.x, e.z], wide: 7, len: gap * (n + 1) + 4, by: g.name.replace(/ sprint$/, ''), pts };
}

let made = null;
// Every course on this map: at most two of a kind, well apart. herds: herds.js; runs: pistes.js, the ski runs.
export function courses(herds = [], runs = []) {
  if (made) return made;
  const out = [], some = (list, make, most = 2) => { let n = 0; for (const o of list) { if (n >= most) break; const c = make(o); if (c && !out.some(q => q.kind === c.kind && Math.hypot(q.x - c.x, q.z - c.z) < 200)) { out.push(c); n++; } } };
  some(world.SEGMENTS ?? [], bikeCourse);
  some(herds.filter(h => h.kind === 'horse'), horseCourse);
  some(launches(), boatCourse);
  some([...runs].sort((a, b) => b.len - a.len), skiCourse);
  some((world.GLIDERS ?? []).map(l => ({ ...l, y: world.floorAt?.(l.x, l.z) ?? height(l.x, l.z) })), airCourse);
  out.forEach(c => { c.id = `${c.kind}${out.filter(q => q.kind === c.kind).indexOf(c)}`; c.n = c.marks.length; });
  return made = out;
}

// What a run comes to: seconds, and a medal. rate: of how fast it goes on this mount against KIND.per (a jet ski is not a canoe).
const RATE = { oru: 1.1, sail: 1.3, motor: 4, heli: 2 };
export const parOf = (c, how) => c.len / (KIND[c.kind].per * (RATE[how] ?? 1)) + 2;
export function result(c, how, secs, hit) {
  const missed = c.n - hit, total = Math.round((secs + missed * KIND[c.kind].miss) * 10) / 10, par = parOf(c, how);
  return { total, missed, medal: hit < c.n / 2 ? '' : total < par * 1.12 ? 'gold' : total < par * 1.45 ? 'silver' : total < par * 2 ? 'bronze' : '' };
}
// Over the line? p: { x, z }, was: where a frame ago; far: the furthest from the start so far.
export function over(c, p, was, far) {
  const [ex, ez] = c.end, d = Math.hypot(p.x - ex, p.z - ez);
  if (c.kind === 'horse') return far > c.back - 4 && d < 9;
  if (c.kind === 'boat') return d < 9;
  // Across a line square to the way in, as wide as the course is.
  const l = c.marks.at(-1), a = c.kind === 'air' ? c.heading : Math.atan2(ex - l.x, ez - l.z), s = q => (q.x - ex) * Math.sin(a) + (q.z - ez) * Math.cos(a);
  return d < c.wide || (s(p) > 0 && s(was) <= 0 && d < c.wide * 3);
}
