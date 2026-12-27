// Finn's own slides, on the game's rider: which moment of the two tracked clips (boardclips.js) a slide stood up is at, from the board's own numbers. No drawing
// here; boardlook.js puts the pose on the rider. The clock is the board's, not the clip's: the kick-out comes on as the board comes round, the hold runs on at the
// clip's speed and then breathes, and the ride-out starts when the wheels hook up. (The moments and rates below are by eye: guesses till Finn has ridden them.)
import { KEYS, HEEL, TOE } from './boardclips.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Seconds into each clip: the kick from, to (the board round by `round`, radians), the hold's end, how far back it breathes from there, the ride-out from, to.
const HEELSIDE = { clip: HEEL, kick: [0.75, 1.35], round: 0.55, hold: 2.75, breath: 0.25, out: [2.9, 4.3] }, TOESIDE = { clip: TOE, kick: [0.95, 1.8], round: 0.6, hold: 2.4, breath: 0.35, out: [2.5, 3.1] };
// Heelside with the front hand down (Finn, 2026-12-27: "imagine I just put my front hand down with a puck on the ground and kick out with that rear leg and knee
// cocked forward", "both knees are very much bent, but you're down in the turn very much in a way that is represented in some of that Opus ascertainment").
// Finn's clip goes down as deep as that at 2.4 s, the front hand a foot off the road: so it is that moment, let down on to the hand. What differs is set by eye:
const HEELDOWN = { clip: HEEL, kick: [1.95, 2.4], round: 0.6, hold: 2.5, breath: 0.15, out: [2.8, 4.3], turn: 0.3,
  down: { pelvis: [-0.02, -0.31, 0.14], neck: [0.1, -0.5, 0.44], shoulders: [0.58, -0.72, -0.38], hips: [0.66, -0.74, -0.06], handF: [0.36, -0.86, -0.075], handB: [-0.38, -0.1, 0.36], kF: [0.3, 0.45, 0.84], kB: [0.62, 0.76, 0.18], eF: [-0.5, -0.6, 0.4], eB: [-0.7, -0.3, 0.6], head: [0.2, 0.18, 0.95] } };
// Toeside with a hand down: the crouch at the end of Finn's own toeside, let down on to the hand that is over the toes there, the back one, from two of the photos
// Finn sent (2026-12-27): the chest low out over the toes on one straight arm, hips as high as the shoulders, the back knee dropped, the front hand on the deck by its foot.
const TOEDOWN = { clip: TOE, kick: [2.45, 2.8], round: 0.6, hold: 2.95, breath: 0.15, out: [2.8, 3.1], turn: 0.3,
  hand: 'handB', down: { pelvis: [-0.2, 0.17, 0.41], neck: [0.2, 0.43, 0.46], shoulders: [-0.05, -0.97, 0.22], hips: [-0.2, -0.93, 0.3], handB: [0.3, 0.85, -0.075], handF: [0.33, -0.05, 0.06], eB: [-0.6, 0.2, 0.5], head: [0.6, 0.3, 0.62] } };
// Started out of a hard carve or a tuck you are down in the turn already, and stay down: the board breaks loose under you (Finn, 2026-12-27: "That's good for popping
// it out straight to 90 degrees, but you want to be able to do it from that compacted stance in the turn"). These are the low part of each clip only.
const HEELLOW = { ...HEELSIDE, kick: [2.05, 2.35], hold: 2.55, breath: 0.15 }, TOELOW = { ...TOESIDE, kick: [2.5, 2.75], hold: 2.95, breath: 0.2, out: [2.8, 3.1] };
const MOVES = { heel: HEELSIDE, toe: TOESIDE, heelLow: HEELLOW, toeLow: TOELOW, heelDown: HEELDOWN, toeDown: TOEDOWN };
for (const M of [HEELDOWN, TOEDOWN]) M.put = Object.entries(M.down).map(([k, v]) => [3 * KEYS.indexOf(k), v]);

const row = (c, s) => { const x = clamp(s * c.fps, 0, c.frames.length - 1), i = Math.min(Math.floor(x), c.frames.length - 2), t = x - i, a = c.frames[i], b = c.frames[i + 1]; return a.map((v, k) => v + (b[k] - v) * t); };

// The state of it, one to a rider.
export const newMove = () => ({ w: 0, go: 0, side: null, s: 0, held: 0, out: -1, sw: 0, turn: 0, since: 0, down: 0, last: null, from: null, back: null });

// One frame. q: on (sliding, well round), ang (how far round, radians, no sign), heel (heelside), sw (the tail leads), round (going on round to a 180), glove (0 to 1,
// a hand on the road), low (down in a carve or a tuck as it starts), off (in the air, down, pushing, a foot out). Gives { pose, w, sw, down (how far a hand is on the road), hand (which) }, or null when there is nothing of it to see.
export function playMove(m, q, dt) {
  const way = q.heel ? 'heel' : 'toe', wasDown = !!MOVES[m.side]?.down, isDown = q.glove > (wasDown ? 0.2 : 0.4), fresh = !m.side || !m.side.startsWith(way) || wasDown !== isDown || m.out >= 0, side = way + (isDown ? 'Down' : q.low ? 'Low' : '');
  // A slide starts: from nothing, or out of the one before, whose body it takes over from.
  if (q.on && fresh && (!m.side || q.sw === m.sw)) Object.assign(m, { back: m.w > 0.05 ? m.last : null, side, s: MOVES[side].kick[0], held: 0, sw: q.sw, out: -1, since: 0 });
  if (!m.side) return null;
  const M = MOVES[m.side], [k0, k1] = M.kick;
  const cut = q.off || q.round || q.sw !== m.sw, go = !cut && (q.on || m.out < 0.45);
  // (coming in, it gathers way first: straight at it, the head dropped 11 inches in one frame of thirty a second)
  const rate = go ? (M.down ? 12 : 17) : cut ? 24 : 6.5, soft = 1 - Math.exp(-dt * rate); m.go += ((go ? 1 : 0) - m.go) * soft; m.w += (m.go - m.w) * soft;
  if (m.w < 0.01 && !go) { Object.assign(m, newMove()); return null; }
  if (!q.on && m.out < 0) { m.out = 0; m.from = m.last; }
  if (m.out < 0) {
    m.s = Math.max(m.s + dt, k0 + (k1 - k0) * smooth(0, M.round, q.ang));
    if (m.s >= M.hold) { m.s = M.hold; m.held += dt; }
  } else m.out += dt;
  m.since += dt;
  let f = m.out < 0 ? row(M.clip, M.hold <= m.s ? M.hold - M.breath * (0.5 - 0.5 * Math.cos(m.held * 1.6)) : m.s) : row(M.clip, Math.min(M.out[0] + m.out, M.out[1]));
  const down = M.down && m.out < 0 ? smooth(k0, k1, m.s) : 0;
  if (down) for (const [at, v] of M.put) for (let i = 0; i < 3; i++) f[at + i] += (v[i] - f[at + i]) * down;
  m.down += (down - m.down) * (1 - Math.exp(-12 * dt));
  const over = (a, t) => { if (a && t < 1) f = f.map((v, i) => a[i] + (v - a[i]) * t); };
  if (m.out >= 0) over(m.from, smooth(0, 0.3, m.out)); else over(m.back, smooth(0, 0.25, m.since));
  m.last = f;
  // The board goes further round in the game than it did in the clips. The body above the hips keeps to the way they are going: it turns back by part of the difference.
  const n = KEYS.length * 3, d = clamp((q.ang - Math.max(0, f[n + 2])) * (m.out < 0 ? M.turn ?? 1 : 0), -0.8, 0.8) * (m.side.startsWith('toe') ? -1 : 1); m.turn += (d - m.turn) * (1 - Math.exp(-9 * dt));
  const T = m.turn, pose = { heelB: f[n], back: f[n + 1] };
  KEYS.forEach((k, i) => { pose[k] = [f[3 * i], f[3 * i + 1], f[3 * i + 2]]; });
  const spin = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]], about = (k, a) => { const p = pose.pelvis, v = spin([pose[k][0] - p[0], pose[k][1] - p[1], 0], a); pose[k] = [p[0] + v[0], p[1] + v[1], pose[k][2]]; };
  for (const k of ['neck', 'handF', 'handB']) about(k, 0.55 * T);
  for (const k of ['shoulders', 'eF', 'eB', 'head']) pose[k] = spin(pose[k], 0.55 * T);
  pose.hips = spin(pose.hips, 0.25 * T);
  return { pose, w: m.w, sw: m.sw, down: m.down * m.w, hand: M.hand ?? 'handF' };
}
