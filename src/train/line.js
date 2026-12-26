// The rules of The 8:15 (docs/train.md): a horse who is a train. A line of points with a rail either side of its middle, and him on one of them. No rendering and no page: kit.js reads the hands
// and draws, check.mjs runs this as it is. He can't come off it and nothing on it can be failed: what isn't jumped he hops by himself, slower, and what isn't bridged he clears.
//
//   T = track(points)            points: [{ x, y, z }], the way he goes. T.at(s, u, up): the spot s meters along, u to the right of the middle, up over the rails; past either end, straight on and level.
//   r = newRun({ s, v, lane })   lane -1 the left rail, 1 the right one
//   stepRun(r, want, dt, T, items) → events
//     want: { x (the stick, -1 to 1), jump (held), v (how fast he means to go), low (no room over him) }
//     items, all by s: { s, lane: -1, 1 or 0 (both), tall, long }                    in the way: jumped, or the other rail taken
//                      { s, lane, take: true }                                       held out to him: had by being on that rail as he passes
//                      { s, long, gap: true }                                        no rails at all
//                      { s, long, wall: -1 or 1 }                                    a wall beside that rail, to be run along: jump on to it by steering at it
// Jumps go up and come down as the horse's own do (horse.js JUMP). Everything else here is a guess, to be put right by feel.
import { JUMP } from '../horse.js';

export const RAILS = 0.72, SWAP = 0.24, FRONT = 1.1, WALL = { u: 1.72, up: 0.5, most: 99 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);

export function track(pts) {
  const n = pts.length, S = [0], head = [], rise = [];
  for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], d = Math.hypot(c.x - a.x, c.z - a.z) || 1; head.push(Math.atan2(c.x - a.x, c.z - a.z)); rise.push(Math.atan2(c.y - a.y, d)); }
  let k = 0;
  const find = s => { if (!(S[k] <= s && s <= S[k + 1])) { let lo = 0, hi = n - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m] <= s) lo = m; else hi = m - 1; } k = lo; } return k; };
  const T = { pts, len: S[n - 1], S,
    at(s, u = 0, up = 0) {
      const past = s < 0 ? s : Math.max(0, s - T.len); s = clamp(s, 0, T.len); const i = find(s), f = (s - S[i]) / (S[i + 1] - S[i] || 1), a = pts[i], b = pts[i + 1], h = head[i] + wrap(head[i + 1] - head[i]) * f;
      return { x: a.x + (b.x - a.x) * f - Math.cos(h) * u + Math.sin(h) * past, y: a.y + (b.y - a.y) * f + up, z: a.z + (b.z - a.z) * f + Math.sin(h) * u + Math.cos(h) * past, h, p: rise[i] + (rise[i + 1] - rise[i]) * f };
    } };
  return T;
}

export const newRun = ({ s = 0, v = 0, lane = -1 } = {}) => ({ s, v, lane, u: lane * RAILS, u0: lane * RAILS, k: 1, arc: 0, h: 0, vy: 0, on: true, off: 0, jumps: 0, held: false, asked: 9, was: 0, wall: 0, wallK: 0, flip: 0, flipT: 0, flipWay: [1, 0], flips: 0, land: 0, slow: 0, lean: 0, events: [] });
const upFor = secs => secs / (1 / JUMP.up + Math.sqrt(1 / (JUMP.up * JUMP.down)));      // how hard to leave a rail to be so long off it
export const airOf = up => up * (1 / JUMP.up + Math.sqrt(1 / (JUMP.up * JUMP.down)));

export function stepRun(r, want, dt, T, items = []) {
  r.events.length = 0; r.asked = want.jump && !r.held ? 0 : r.asked + dt; r.held = !!want.jump;
  for (let left = dt; left > 1e-6;) { const d = Math.min(left, 1 / 120); one(r, want, d, T, items); left -= d; }
  return r.events;
}
const say = (r, kind, more) => r.events.push({ kind, ...more });
function leap(r, up, kind, more) { r.vy = up; r.on = false; r.off = 0; r.asked = 9; r.wall = 0; r.jumps = kind === 'flip' ? 2 : 1; r.self = kind !== 'jump' && kind !== 'flip'; if (kind === 'flip') { r.flipT = JUMP.spin; r.flips++; } say(r, kind, more); }
function over(r, lane) { r.lane = lane; r.u0 = r.u; r.k = 0; }

function one(r, want, dt, T, items) {
  // How fast. Whatever has just tripped him wears off.
  r.slow = Math.max(0, r.slow - 0.7 * dt); const v = want.v * (1 - 0.55 * r.slow); r.v += clamp(v - r.v, -9 * dt, 5 * dt); const s0 = r.s; r.s = Math.min(T.len, r.s + r.v * dt);
  // The other rail, where the stick says: once for each push of it. Pushed at a wall from the rail beside it, he goes up on that.
  const side = Math.abs(want.x) > 0.5 ? Math.sign(want.x) : 0, pushed = side && side !== r.was; if (side || Math.abs(want.x) < 0.3) r.was = side;
  const wall = items.find(i => i.wall && r.s > i.s - i.long / 2 && r.s < i.s + i.long / 2);
  if (r.wall) {
    if (!wall || pushed && side !== r.wall || r.asked < JUMP.early) { const w = r.wall; r.wall = 0; over(r, w); leap(r, r.asked < JUMP.early ? 6.5 : 3, r.asked < JUMP.early ? 'jump' : 'kick'); }
  } else if (pushed && r.k > 0.5) {
    if (wall && wall.wall === side && (r.lane === side || !r.on)) { r.lane = side; r.wall = side; r.on = false; r.h = Math.max(r.h, 0.05); r.vy = 0; r.u0 = r.u; r.k = 0; r.flip = r.flipT = 0; r.jumps = 0; say(r, 'wall'); }
    else if (r.lane !== side) { over(r, side); say(r, 'swap'); }
  }
  r.k = Math.min(1, r.k + dt / SWAP); const to = r.wall ? r.wall * WALL.u : r.lane * RAILS, u1 = r.u; r.u = r.u0 + (to - r.u0) * ease(r.k); r.arc = r.on ? 0.22 * Math.sin(Math.PI * r.k) : r.arc * Math.exp(-9 * dt);
  r.lean += (clamp((r.u - u1) / dt / 14, -0.35, 0.35) - r.lean) * Math.min(1, 12 * dt); r.wallK += ((r.wall ? 1 : 0) - r.wallK) * Math.min(1, 12 * dt); r.land *= Math.exp(-6 * dt);
  // Up: jumped, jumped again (over he goes), or off the end of the rails.
  const most = want.low ? 3.6 : Infinity, hole = items.find(i => i.gap && r.s > i.s - i.long / 2 - 0.4 && r.s < i.s + i.long / 2);
  if (r.asked < JUMP.early && r.on) leap(r, Math.min(most, JUMP.first), 'jump');
  else if (r.asked < JUMP.early && !r.on && !r.wall && r.jumps < 2 && r.off > 0.12 && !want.low) leap(r, JUMP.flip, 'flip');
  if (hole && (r.on || r.h < 0.05 && r.vy < 0 && !r.wall)) { r.on = true; leap(r, Math.min(12, Math.max(4, upFor((hole.s + hole.long / 2 - r.s + 1.6) / Math.max(4, r.v)))), 'self', { of: hole }); }
  if (r.flipT > 0) { r.flipT = Math.max(0, r.flipT - dt); const t = 1 - r.flipT / JUMP.spin; r.flip = r.flipT ? t * t * (3 - 2 * t) * 2 * Math.PI : 0; }
  if (r.wall) { r.h += (WALL.up - r.h) * Math.min(1, 9 * dt); r.off = 0; }
  else if (!r.on) {
    r.off += dt; if (r.jumps === 1 && !r.self && !r.held && r.vy > JUMP.first * 0.42) r.vy = JUMP.first * 0.42;              // let go early it is a small one
    r.vy -= (r.vy > 0 ? JUMP.up : JUMP.down) * dt; r.h += r.vy * dt;
    if (r.h <= 0 && r.vy <= 0 && !hole) { const hard = clamp(-r.vy / 14, 0, 1); r.h = 0; r.on = true; r.land = hard; r.flip = r.flipT = 0; say(r, 'land', { hard, flips: r.flips, self: r.self }); r.flips = 0; r.jumps = 0; r.vy = 0; }
  }
  // What is on the line. In his way and not jumped, he hops it by himself and is slower for it.
  for (const i of items) {
    if (i.done || i.gap || i.wall) continue;
    if (i.take) { if (s0 < i.s && r.s >= i.s) { i.done = true; const had = i.lane === 0 || i.lane === r.lane; say(r, had ? 'take' : 'missed', { of: i }); } continue; }
    const half = (i.long ?? 0.6) / 2; if (r.s - FRONT > i.s + half) { i.done = true; say(r, 'past', { of: i, over: i.lane === 0 || i.lane === r.lane }); continue; }
    if (r.wall || i.lane && i.lane !== r.lane || r.s + FRONT + 0.05 * r.v < i.s - half || r.h + r.arc > i.tall) continue;
    if (r.vy > 0 && r.h + r.vy * r.vy / (2 * JUMP.up) > i.tall) continue;                                                       // on his way over it
    i.done = true; r.h = Math.max(r.h, 0.01); leap(r, Math.sqrt(2 * JUMP.up * (i.tall + 0.3)), 'trip', { of: i }); r.slow = 1; r.v *= 0.62;
  }
}
// How fast to go to be somewhere on time: the way left over the time left, and no slower or faster than he goes. He is never late.
export const onTime = (left, secs, lo = 5, hi = 17) => clamp(left / Math.max(0.4, secs), lo, hi);
