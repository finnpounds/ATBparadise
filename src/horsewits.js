// How the riders you play horse paintball against think (Finn, 2026-12-29: "there needs to be horse paintball built in against other NPCs who ride around. I think
// that would just be so awesome"). No drawing, so check.mjs plays them. Each has somebody it is after and something it is doing about them: riding straight at them
// and past, coming up behind, going round them, or cutting away behind a tree; then it picks again. The way there is felt for ahead, so nobody rides into a trunk
// or another horse. They ride by the very rules you do (horse.js) and shoot like people: late on somebody crossing, and worse the faster it all goes.
// Every number here is a guess, to be put right by feel.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- The ground ----
import { openWay } from './horse.js';
export const R = 62, OPEN_AT_LEAST = 0.8;            // m from the middle that is played in; how much of it a horse has to be able to gallop over
// y: how high up they would be there, where it is somebody riding: the sides of floors and blocks count only then.
export const rideable = (world, x, z, body = 1.1, y) => world.surfaceAt(x, z) !== 'water' && Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 15 && !world.blocked(x, z, 0, y, body);
export function openness(world, x, z, step = 4) {
  let n = 0, ok = 0, wet = 0, low = Infinity, high = -Infinity; const d = 2;
  for (let u = -R; u <= R; u += step) for (let v = -R; v <= R; v += step) {
    if (u * u + v * v > R * R) continue; n++; const px = x + u, pz = z + v; if (world.surfaceAt(px, pz) === 'water') wet++; if (!rideable(world, px, pz)) continue;
    const y = world.height(px, pz); if (Math.hypot(world.height(px + d, pz) - y, world.height(px, pz + d) - y) / d < 0.42) ok++; low = Math.min(low, y); high = Math.max(high, y);
  }
  return { open: ok / n, wet: wet / n, rise: high - low, get trees() { return trunksIn(world, x, z).length; } };
}
export const trunksIn = (world, x, z, r = R) => world.TREES.filter(t => Math.abs(t[0] - x) < r && Math.abs(t[1] - z) < r).map(t => ({ x: t[0], z: t[1], r: 0.22 * t[2] }));

// ---- Who they are ---- how often each does what, how good a horse, how soon they shoot
export const STYLES = {
  charger: { charge: 5, chase: 2, circle: 1, cut: 0.6, top: 0.93, calm: 0.9 },     // comes straight at you
  hunter: { charge: 1.2, chase: 5, circle: 1.5, cut: 0.8, top: 0.9, calm: 1.05 },    // gets on your tail and stays there
  circler: { charge: 0.8, chase: 1, circle: 5, cut: 1, top: 0.86, calm: 1.2 },       // round and round, shooting across
  dodger: { charge: 1.5, chase: 1, circle: 1.4, cut: 4, top: 0.95, calm: 1 },        // never where you thought
};
export const KINDS = Object.keys(STYLES);
const LASTS = { charge: [3, 5], chase: [4, 7], circle: [3.5, 6], cut: [1.8, 3.2], away: [1.6, 2.8] };

// p: a rider in the match, p.h its horse. M: the match (players, area { x, z, r }, trunks, rand).
export function newWits(p, i, rand) {
  p.style = KINDS[i % KINDS.length]; p.W = STYLES[p.style]; p.mood = 'away'; p.moodT = 1 + rand(); p.side = rand() < 0.5 ? 1 : -1; p.think = i * 0.03; p.way = p.heading; p.run = false; p.drift = false; p.spook = 0; p.h.top = p.W.top;
  p.lead = 0.55 + 0.35 * rand();                      // how far ahead of somebody crossing they aim, of what they should
}
const alive = q => !(q.out > 0) && q.in !== false;
// Somebody to go after: near, in front rather than behind, and never more than two on you at once.
function pickFoe(p, M) {
  let best = null, low = Infinity; const onMe = M.players.filter(q => q !== p && !q.me && q.foe === M.me).length;
  for (const q of M.players) {
    if (q === p || !alive(q)) continue; const d = Math.hypot(q.x - p.x, q.z - p.z), off = Math.abs(wrap(Math.atan2(q.x - p.x, q.z - p.z) - p.h.heading));
    const cost = d * (0.75 + 0.5 * M.rand()) + off * 5 + (q.me ? onMe >= 2 ? 90 : onMe ? 4 : -10 : 0) - q.score * 3; if (cost < low) { low = cost; best = q; }
  }
  return best;
}
export function pickMood(p, M, mood = null) {
  p.foe = pickFoe(p, M); const d = p.foe ? Math.hypot(p.foe.x - p.x, p.foe.z - p.z) : 0, W = p.W;
  if (!mood) {
    const w = { charge: W.charge * (d > 14 ? 1.3 : 0.4), chase: W.chase * (d > 40 ? 1.4 : 1), circle: W.circle * (d < 32 ? 1.2 : 0.3), cut: M.trunks.length ? W.cut : W.cut * 0.4 }; let r = M.rand() * (w.charge + w.chase + w.circle + w.cut);
    mood = Object.keys(w).find(k => (r -= w[k]) <= 0) ?? 'charge';
  }
  p.mood = mood; const [a, b] = LASTS[mood]; p.moodT = a + (b - a) * M.rand(); if (M.rand() < 0.5) p.side = -p.side; p.passed = false; p.tree = null;
  if (mood === 'cut' && p.foe) {                       // the tree to put between them: near, on ahead, away from whoever it is
    let low = Infinity; for (const t of M.trunks) { const dx = t.x - p.x, dz = t.z - p.z, far = Math.hypot(dx, dz); if (far < 7 || far > 32 || Math.hypot(t.x - M.area.x, t.z - M.area.z) > M.area.r - 6) continue; const c = far + 9 * Math.abs(wrap(Math.atan2(dx, dz) - p.h.heading)) + 5 * Math.max(0, Math.cos(wrap(Math.atan2(dx, dz) - Math.atan2(p.foe.x - p.x, p.foe.z - p.z)))); if (c < low) { low = c; p.tree = t; } }
  }
}
// Where it wants to be going: { a: the way, run }.
function wish(p, M) {
  const q = p.foe, h = p.h; if (!q) return { a: Math.atan2(M.area.x - h.x, M.area.z - h.z), run: false };
  const dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(dx, dz), v = Math.hypot(q.vx, q.vz), soon = clamp(d / 22, 0, 1.6), px = q.x + q.vx * soon, pz = q.z + q.vz * soon;
  if (p.mood === 'charge') {                           // at them, to go by a horse's length or two to one side, and on
    const a = Math.atan2(px - h.x, pz - h.z), by = 5.5 * p.side; if (d < 9) p.passed = true; if (p.passed && d > 17) p.moodT = 0;
    if (p.passed) return { a: h.heading, run: true };
    return { a: Math.atan2(px + Math.cos(a) * by - h.x, pz - Math.sin(a) * by - h.z), run: true };
  }
  if (p.mood === 'chase') {                            // on their tail, a little to one side of it, going as they go
    const b = v > 2 ? Math.atan2(q.vx, q.vz) : to, tx = q.x - Math.sin(b) * 10 + Math.cos(b) * 4 * p.side, tz = q.z - Math.cos(b) * 10 - Math.sin(b) * 4 * p.side, far = Math.hypot(tx - h.x, tz - h.z);
    if (far < 5) return { a: v > 2 ? b : to + 1.2 * p.side, run: v > 8 }; return { a: Math.atan2(tx - h.x, tz - h.z), run: far > 9 || v > 8 };
  }
  if (p.mood === 'circle') return { a: to + p.side * clamp(Math.PI / 2 - (d - 17) * 0.09, 0.35, 2.3), run: d > 24 || v > 9 };
  if (p.mood === 'cut' && p.tree) { const t = p.tree, b = Math.atan2(t.x - q.x, t.z - q.z), tx = t.x + Math.sin(b) * 4.5, tz = t.z + Math.cos(b) * 4.5; if (Math.hypot(tx - h.x, tz - h.z) < 4) { p.moodT = Math.min(p.moodT, 0.5); return { a: h.heading, run: true }; } return { a: Math.atan2(tx - h.x, tz - h.z), run: true }; }
  return { a: to + p.side * (p.mood === 'cut' ? 1.7 : 2.4), run: true };                       // away, or off to the side of them
}
// The way nearest to the one wanted that is clear: of trunks, water, walls and steep banks, of where the others will be, and of the edge.
const FAN = [0, 0.22, -0.22, 0.45, -0.45, 0.75, -0.75, 1.1, -1.1, 1.55, -1.55, 2.1, -2.1, 2.8];
export function clearWay(p, M, world, a, v) {
  const h = p.h, A = M.area, feel = v > 12 ? [3, 7, 12, 17] : v > 6 ? [3, 6.5, 11] : [2.5, 5]; let best = a, low = Infinity;
  for (const f of FAN) {
    const b = a + f, s = Math.sin(b), c = Math.cos(b); let cost = Math.abs(f) + 0.35 * Math.abs(wrap(b - h.heading)); if (cost >= low) continue;
    let y = h.y; for (let i = 0, was = 0; i < feel.length; i++) { const r = feel[i], x = h.x + s * r, z = h.z + c * r, g = world.height(x, z); if (!rideable(world, x, z, 1.1, g + 0.45)) { cost += 7 / (i + 1); break; } if (Math.abs(g - y) / (r - was) > 0.6) cost += 4 / (i + 1); y = g; was = r; }
    const out = Math.hypot(h.x + s * 14 - A.x, h.z + c * 14 - A.z) - A.r; if (out > 0) cost += out / 5;
    for (const q of M.players) {
      if (q === p || q.in === false && !q.near) continue; const rx = q.x - h.x, rz = q.z - h.z; if (Math.abs(rx) > 24 || Math.abs(rz) > 24) continue;
      const ux = q.vx - s * v, uz = q.vz - c * v, t = clamp(-(rx * ux + rz * uz) / (ux * ux + uz * uz || 1), 0, 1.3), gap = Math.hypot(rx + ux * t, rz + uz * t); if (gap < 3.4) cost += (3.4 - gap) * (1.5 - t);
    }
    if (cost < low) { low = cost; best = b; }
  }
  return best;
}
// One frame of it: what the horse is asked for (stepHorse's want). calm: between rounds, everybody comes in and stands about in a loose ring, looking in.
export function ask(p, M, world, dt, calm = false) {
  const h = p.h, going = Math.hypot(h.vx, h.vz); p.spook = Math.max(0, p.spook - dt);
  if (h.water) { const a = Math.atan2(M.area.x - h.x, M.area.z - h.z); p.dip = (p.dip ?? 0) + dt; return { dx: Math.sin(a), dz: Math.cos(a), m: 1, run: true, jump: p.dip % 0.8 > 0.4, drift: false, move: false, stomp: false }; }        // in over a bank: straight out again
  if ((p.moodT -= dt) <= 0 || p.foe && !alive(p.foe) && p.mood !== 'cut') pickMood(p, M, !calm && p.mood === 'charge' && M.rand() < 0.45 ? 'away' : null);
  if ((p.think -= dt) <= 0) {
    p.think = 0.09 + 0.02 * M.rand();
    if (calm) { const a = p.i / Math.max(1, M.players.length - 1) * 6.283, tx = M.area.x + 6 * Math.sin(a), tz = M.area.z + 6 * Math.cos(a), far = Math.hypot(tx - h.x, tz - h.z); p.still = far < (p.still ? 5 : 2.5); p.run = far > 30; p.way = p.still ? Math.atan2(M.area.x - h.x, M.area.z - h.z) : clearWay(p, M, world, Math.atan2(tx - h.x, tz - h.z), going); p.pace = p.still ? 0 : far > 12 ? 1 : far > 5 ? 0.7 : 0.4; }
    else {
      const w = p.out > 0 ? { a: Math.atan2(h.x - M.area.x, h.z - M.area.z) + p.side * 1.5, run: false } : wish(p, M); p.still = false; p.way = clearWay(p, M, world, w.a, Math.max(5, going)); p.run = w.run; p.pace = p.out > 0 ? 0.75 : 1;
      const off = Math.abs(wrap(p.way - h.heading)); if (off > 1.4 && going > 9 && p.mood !== 'cut') p.run = false;             // gathers itself for a hard turn
      p.drift = !p.out && going > 9 && (p.drift ? Math.abs(h.slip) > 0.16 || off > 0.3 : off > 0.85 && (p.mood === 'cut' || p.mood === 'away' || p.spook > 0));
    }
  }
  if (!going && p.still && Math.abs(wrap(p.way - h.heading)) < 0.3) return { dx: 0, dz: 1, m: 0, run: false, jump: false, drift: false, move: p.cheer > 0, stomp: false };
  // Nose to a trunk: it picks one open way, and keeps to it till it is past.
  if (p.round > 0) { p.round -= dt; p.way = p.past; }
  else if (going < 3 && !p.still) { if ((p.jam = (p.jam ?? 0) + dt) > 0.4) { p.past = openWay(h, p.way, world); p.round = 1.1; p.jam = 0; } } else p.jam = 0;
  return { dx: Math.sin(p.way), dz: Math.cos(p.way), m: p.still ? Math.abs(wrap(p.way - h.heading)) > 0.3 ? 0.1 : 0 : p.pace, run: p.run && !p.still, jump: false, drift: p.drift && !calm, move: p.cheer > 0 && p.still, stomp: false };
}
// A shot has gone by close: nobody rides on the same way after that.
export function startle(p, M) { if (p.out > 0 || p.spook > 0 || M.rand() < 0.55) return; p.spook = 4; pickMood(p, M, 'cut'); p.think = 0; }
// How far wrong somebody shoots, rad: worse the faster they and whoever it is go, and across rather than along; and
// worse at one another than at you, or a round would be over before you had found your feet.
export function wild(p, q, d, skill) { const own = Math.hypot(p.vx, p.vz), a = Math.atan2(q.x - p.x, q.z - p.z), cross = Math.abs(q.vx * Math.cos(a) - q.vz * Math.sin(a)); return (0.05 - 0.024 * skill) * (q.me ? 1 : 1.75) * (1 + own / 26 + cross / 20) * (d < 9 ? 0.8 : 1); }
// Whether a trunk is in the way between two places.
export const behindTree = (M, x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1; return M.trunks.some(t => { const u = ((t.x - x0) * dx + (t.z - z0) * dz) / l; return u > 0.03 && u < 0.97 && Math.hypot(x0 + dx * u - t.x, z0 + dz * u - t.z) < t.r + 0.08; }); };
