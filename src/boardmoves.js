// Finn's own slides, on the game's rider: which moment of the two tracked clips (boardclips.js) a slide stood up is at, from the board's own numbers. No drawing
// here; boardlook.js puts the pose on the rider. The clock is the board's, not the clip's: the kick-out comes on as the board comes round, the hold runs on at the
// clip's speed and then breathes, and the ride-out starts when the wheels hook up. (The moments and rates below are by eye: guesses till Finn has ridden them.)
import { KEYS, HEEL, TOE } from './boardclips.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Seconds into each clip: the kick from, to (the board round by `round`, radians), the hold's end, how far back it breathes from there, the ride-out from, to.
const HEELSIDE = { clip: HEEL, kick: [0.75, 1.35], round: 0.55, hold: 2.75, breath: 0.25, out: [2.9, 4.3] }, TOESIDE = { clip: TOE, kick: [0.95, 1.8], round: 0.6, hold: 2.4, breath: 0.35, out: [2.5, 3.1] };
const MOVES = { heel: HEELSIDE, toe: TOESIDE };

const row = (c, s) => { const x = clamp(s * c.fps, 0, c.frames.length - 1), i = Math.min(Math.floor(x), c.frames.length - 2), t = x - i, a = c.frames[i], b = c.frames[i + 1]; return a.map((v, k) => v + (b[k] - v) * t); };

// The state of it, one to a rider.
export const newMove = () => ({ w: 0, go: 0, side: null, s: 0, held: 0, out: -1, sw: 0, turn: 0, since: 0, last: null, from: null, back: null });

// One frame. q: on (sliding, well round), ang (how far round, radians, no sign), heel (heelside), sw (the tail leads), round (going on round to a 180), glove (0 to 1,
// a hand on the road), off (in the air, down, pushing, a foot out). Gives { pose, w, sw }, or null when there is nothing of it to see.
export function playMove(m, q, dt) {
  const side = q.heel ? 'heel' : 'toe';
  // A slide starts: from nothing, or out of the one before, whose body it takes over from.
  if (q.on && (!m.side || m.side !== side || m.out >= 0) && (!m.side || q.sw === m.sw)) Object.assign(m, { back: m.w > 0.05 ? m.last : null, side, s: MOVES[side].kick[0], held: 0, sw: q.sw, out: -1, since: 0 });
  if (!m.side) return null;
  const M = MOVES[m.side], [k0, k1] = M.kick;
  const cut = q.off || q.round || q.sw !== m.sw, go = !cut && (q.on || m.out < 0.45);
  // (coming in, it gathers way first: straight at it, the head dropped 11 inches in one frame of thirty a second)
  const rate = go ? 17 : cut ? 24 : 6.5, soft = 1 - Math.exp(-dt * rate); m.go += ((go ? 1 : 0) - m.go) * soft; m.w += (m.go - m.w) * soft;
  if (m.w < 0.01 && !go) { Object.assign(m, newMove()); return null; }
  if (!q.on && m.out < 0) { m.out = 0; m.from = m.last; }
  if (m.out < 0) {
    m.s = Math.max(m.s + dt, k0 + (k1 - k0) * smooth(0, M.round, q.ang));
    if (m.s >= M.hold) { m.s = M.hold; m.held += dt; }
  } else m.out += dt;
  m.since += dt;
  let f = m.out < 0 ? row(M.clip, M.hold <= m.s ? M.hold - M.breath * (0.5 - 0.5 * Math.cos(m.held * 1.6)) : m.s) : row(M.clip, Math.min(M.out[0] + m.out, M.out[1]));
  const over = (a, t) => { if (a && t < 1) f = f.map((v, i) => a[i] + (v - a[i]) * t); };
  if (m.out >= 0) over(m.from, smooth(0, 0.3, m.out)); else over(m.back, smooth(0, 0.25, m.since));
  m.last = f;
  // The board goes further round in the game than it did in the clips. The body above the hips keeps to the way they are going: it turns back by part of the difference.
  const n = KEYS.length * 3, d = clamp((q.ang - Math.max(0, f[n + 2])) * (m.out < 0 ? 1 : 0), -0.8, 0.8) * (m.side === 'heel' ? 1 : -1); m.turn += (d - m.turn) * (1 - Math.exp(-9 * dt));
  const T = m.turn, pose = { heelB: f[n], back: f[n + 1] };
  KEYS.forEach((k, i) => { pose[k] = [f[3 * i], f[3 * i + 1], f[3 * i + 2]]; });
  const spin = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]], about = (k, a) => { const p = pose.pelvis, v = spin([pose[k][0] - p[0], pose[k][1] - p[1], 0], a); pose[k] = [p[0] + v[0], p[1] + v[1], pose[k][2]]; };
  for (const k of ['neck', 'handF', 'handB']) about(k, 0.55 * T);
  for (const k of ['shoulders', 'eF', 'eB', 'head']) pose[k] = spin(pose[k], 0.55 * T);
  pose.hips = spin(pose.hips, 0.25 * T);
  return { pose, w: m.w * (1 - q.glove), sw: m.sw };
}
