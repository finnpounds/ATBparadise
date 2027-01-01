// Levels (Finn, 2026-12-31: "skill trees", "hit rates that build", levels in kinds of tricks). Land a kind of trick a lot and that kind gets easier to catch: a little late is still caught, and a stall leans more slowly.
// Never dice, and level one is the kendama as it is (../kendama.js). Every number there is to tune is in the next few lines. Rules only: check.mjs runs them.
//
//   const T = createLevels(saved)        T.saved goes in the save; T.watch(k): this kendama is yours from now on; T.step(k, dt, events): [{ up: kind, level }]
//   T.list()                             [{ id, name, level, most, landed, next, rate }]: rate, the share of your last LAST goes that you landed, or null
//   lenient(k, when)                     somebody doing what you just did: caught as you caught it, while when() says so
import * as KD from '../kendama.js';

export const UP = [0, 5, 15, 35, 70];             // how many landed for each level
// What one level more allows: turn, how much less of the way round the wrist has to be (1 is all of it, 0.07 takes about 0.01 s); flip, turns the ken can still be short; tilt, turns the hole can be off. aim: seconds nearer the catch that the stick can still change where the ken comes down on the ball. steady: how much slower a stall leans, a second.
export const EACH = { turn: 0.07, flip: 0.07, tilt: 0.015, aim: 0.012, steady: 0.2 };
export const LAST = 20;
export const KINDS = { cups: 'Cups', spikes: 'Spikes', flips: 'Kenflips', ball: 'Lighthouses and airplanes', hands: 'Swaps and juggles', stalls: 'Stalls' };

const STALLED = new Set(['bird', 'lbird', 'handle']), STILTS = new Set(['stilt_st', 'instilt_st']), holdsBall = k => ['tama', 'stunt'].includes(KD.STATES[k.state].grip);
// Which kind it is, in the air, by where it is going, or (e) once it has landed.
export function kindOf(k, e) {
  if (e ? e.juggles || e.swap : k.hands.length || k.next) return 'hands';
  if (holdsBall(k)) return STILTS.has(e ? k.state : k.dest) ? 'stalls' : 'ball';
  const pose = e ? KD.STATES[k.state].pose : k.pose;
  return STALLED.has(pose) ? 'stalls' : (e ? e.flips : k.flips + k.asked) ? 'flips' : /spike/.test(pose) ? 'spikes' : 'cups';
}
// Judged as if the wrist, the flip and the hole were that much further on. What is left of them is done in the hand.
function ease(k, slack) {
  const judge = k.judge, timeLeft = k.timeLeft, go = k.step;
  let was = null;                                  // where the ken was going, a frame ago
  k.step = (dt, input) => { const ev = go(dt, input); was = k.phase === 'fly' && holdsBall(k) ? k.dest : null; return ev; };
  k.timeLeft = () => timeLeft() + (was && k.dest !== was ? slack() * EACH.aim : 0);
  k.judge = () => {
    const n = slack();
    if (!n) return judge();
    const { poseT, flip, tilt, spun } = k, near = (v, to, by) => v + Math.sign(to - v) * Math.min(Math.abs(to - v), by), hole = holdsBall(k) ? KD.KEN_SPOTS[KD.STATES[k.dest].spot].hole : k.hands.length ? 0 : KD.POSES[k.pose].hole ?? 0;
    k.poseT = poseT + n * EACH.turn; k.flip = Math.max(0, flip - n * EACH.flip); k.spun = near(spun, k.spinTo, n * EACH.flip); { const off = ((tilt - hole + 0.5) % 1 + 1) % 1 - 0.5; k.tilt = tilt - Math.sign(off) * Math.min(Math.abs(off), n * EACH.tilt); }
    try { return judge(); } finally { Object.assign(k, { poseT, flip, tilt, spun }); }
  };
  return k;
}
export const lenient = (k, when) => ease(k, () => when() ? UP.length - 1 : 0);

export function createLevels(saved = {}) {
  const T = { saved, watch, step, list, level };
  for (const id in KINDS) { const s = saved[id]; saved[id] = { n: Math.max(0, s?.n | 0), last: typeof s?.last === 'string' ? s.last.slice(-LAST) : '' }; }
  let going = 'cups';
  function level(id) { let n = 1; while (n < UP.length && saved[id].n >= UP[n]) n++; return n; }
  function watch(k) { return ease(k, () => level(kindOf(k)) - 1); }
  function step(k, dt, events) {
    const out = [], note = (id, hit) => { const s = saved[id], was = level(id); s.last = (s.last + (hit ? 1 : 0)).slice(-LAST); if (hit) { s.n++; if (level(id) > was) out.push({ up: id, level: level(id) }); } };
    for (const e of events) {
      if (e.type === 'land') note(kindOf(k, e), true);
      else if (e.type === 'miss') note(going, false);
    }
    if (k.phase === 'fly') going = kindOf(k); else if (KD.STATES[k.state].balance) { going = holdsBall(k) && !STILTS.has(k.state) ? 'ball' : 'stalls'; k.lean *= Math.exp(-EACH.steady * (level(going) - 1) * dt); }
    return out;
  }
  function list() { return Object.entries(KINDS).map(([id, name]) => { const s = saved[id], l = level(id); return { id, name, level: l, most: UP.length, landed: s.n, next: UP[l] ?? null, rate: s.last ? [...s.last].filter(c => c === '1').length / s.last.length : null }; }); }
  return T;
}
