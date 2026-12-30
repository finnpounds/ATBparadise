// Filming friends on the kendama (Finn, 2026-12-22: "npc's filming eachother playing kendama, and filming is a small chill minigame with
// video camera options. consider cameras and lenses and focus"). No rendering: the video cameras and their lenses, what is sharp and how
// soft the rest is, autofocus and hands, a rider who plays kendama by the rules (kendama.js) and misses a few on the way, and the clip.
// filmgame.js draws and runs it. Nothing here is scored: a wobbly clip a bit out of focus is still a clip.
import * as KD from './kendama.js';

// ---- Cameras ----
// Real names, as text only; the numbers are rounded from memory. h: the height of the picture on the tape, film or sensor, mm.
// lenses: mm (two numbers: a zoom), f (the f-number at its widest), fish (a fisheye: degrees from the middle to the top of the frame).
// af: seconds the autofocus takes to come round (null: none, you turn the ring); hunt: how far it wanders past first; shake: what the
// hands do to it (a light one more, a steadied one less); shape: the frame, width over height; fps: film runs at its own speed.
export const VIDEO = {
  hi8: { name: 'Birthday Party Hi8', kind: 'camcorder, 10x zoom, slow autofocus, the date burnt in', h: 3.6, shape: 4 / 3, look: 'hi8', af: 0.9, hunt: 0.5, shake: 1, date: true, body: 'cam',
    lenses: [{ name: '10x zoom', mm: [4, 40], f: 1.6 }] },
  super8: { name: 'Ottway Home Movie', kind: 'Super 8 film, 18 frames a second, focus by hand', h: 4, shape: 4 / 3, look: 'super8', af: null, shake: 0.9, fps: 18, body: 'film', price: 20,
    lenses: [{ name: '9-45 mm zoom', mm: [9, 45], f: 1.4 }] },
  vx1000: { name: 'Curbside 1000', kind: 'the skate video camera, with a Porthole fisheye', h: 3.6, shape: 4 / 3, look: 'vx', af: 0.45, hunt: 0.25, shake: 0.6, body: 'vx', price: 35,
    lenses: [{ name: 'Porthole fisheye', mm: [2.6], f: 1.6, fish: 42 }, { name: '10x zoom', mm: [5.9, 59], f: 1.6 }] },
  gh5: { name: 'Curbside Digital', kind: 'digital, steadied, three lenses', h: 13, shape: 16 / 9, look: 'digital', af: 0.18, hunt: 0.06, shake: 0.3, body: 'slr', price: 50,
    lenses: [{ name: '42.5 mm f/1.2', mm: [42.5], f: 1.2 }, { name: '12-60 mm zoom', mm: [12, 60], f: 2.8 }, { name: '7.5 mm fisheye', mm: [7.5], f: 2, fish: 46 }] },
};
export const videosOf = state => (state.gear.vids ??= ['hi8']);     // everyone starts with the camcorder; the rest are sold where cameras are
export const videoOf = state => { const own = videosOf(state); return own.includes(state.gear.vid) ? state.gear.vid : own.at(-1); };
// The camera a rider carries (r.i, their place in the roster): theirs to lend when you film together.
export const theirVideo = i => ['super8', 'vx1000', 'hi8', 'gh5', 'vx1000'][(i ?? 0) % 5];

const DEG = 180 / Math.PI;
// How tall the view is, in degrees, at mm on camera C.
export const viewOf = (C, L, mm) => L.fish ? 106 : 2 * Math.atan(C.h / 2 / mm) * DEG;   // a fisheye is drawn wide and bent in filmgame.js
// How wide a point d metres off is smeared when the lens is focused at `at`: a share of the frame's height.
export const smear = (C, L, mm, at, d) => mm * mm / (L.f * C.h) * Math.abs(1 / (at * 1000) - 1 / (Math.max(0.2, d) * 1000));
export const NEAR = 0.6, FAR = 30;                 // metres: the ends of the focus ring
// The focus ring as 0..1, even in 1 / distance, as a real one's marks are.
export const ringOf = d => (1 / NEAR - 1 / Math.max(NEAR, Math.min(FAR, d))) / (1 / NEAR - 1 / FAR);
export const ringAt = u => 1 / (1 / NEAR - Math.max(0, Math.min(1, u)) * (1 / NEAR - 1 / FAR));

// Autofocus: comes round to what is in the middle (`d`, metres), overshooting a little on an old camera. F: { at, v }.
export function autofocus(F, C, d, dt) {
  if (C.af == null) return;
  const w = 3 / C.af, damp = 1 - 0.75 * Math.min(1, C.hunt), u = ringOf(F.at), to = ringOf(d);
  F.v ??= 0;
  for (let left = Math.min(dt, 0.1), x = u; left > 1e-6; left -= 1 / 120) {
    const h = Math.min(left, 1 / 120);
    F.v += (w * w * (to - x) - 2 * damp * w * F.v) * h;
    x = Math.max(0, Math.min(1, x + F.v * h));
    F.at = ringAt(x);
  }
}
// The hands: a small drift of [yaw, pitch, roll] radians at t seconds, more on the move.
export function hands(C, t, moving = 0) {
  const a = C.shake * (0.0045 + 0.012 * moving), s = (f, p) => Math.sin(t * f + p);
  return [a * (s(1.1, 0) + 0.6 * s(2.7, 1.3) + 0.25 * s(7.9, 2)), a * (s(1.4, 4) + 0.6 * s(3.1, 0.7) + 0.35 * s(8.7 + 3 * moving, 1)), a * 0.7 * s(0.9, 2.2)];
}

// ---- A rider playing ----
export function dice(seed) {                       // their own dice, so a clip or a check can be made again
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const WAY = { n: [0, 0], L: [-1, 0], R: [1, 0], F: [0, 1], B: [0, -1], RF: [0.71, 0.71], RB: [0.71, -0.71] };
// What they go for: [name, grip, moves, how hard 0..1]. A move is the buttons pressed (t toss, f flip, g the grip button) and which way
// the stick is held, as check.mjs plays them.
export const TRIES = [
  ['Spike', 'ken', 't B', 0], ['Around Japan', 'ken', 't n|t L|t B', 0.1], ['Around the World', 'ken', 't n|t L|t F|t B', 0.2], ['Earth turn', 'ken', 't B|t B', 0.2],
  ['Lighthouse', 'tama', 't F', 0.2], ['Airplane', 'tama', 't B', 0.25], ['Bird, in', 'ken', 't R|t B', 0.35], ['Around Europe', 'ken', 't n|t B|t L|t B|t F|t B', 0.35],
  ['Kenflip spike', 'ken', 'f B', 0.4], ['Lunar', 'tama', 't n', 0.4], ['Fall in', 'tama', 't F|t B', 0.4], ['Whirlwind', 'ken', 't B|f B', 0.5], ['Lunar, in', 'tama', 't n|t B', 0.5],
  ['Jumping stick', 'tama', 't B|f n', 0.6], ['Juggle spike', 'ken', 'tgg B', 0.6], ['Lunar flip', 'tama', 't n|f n', 0.7], ['Swap lighthouse', 'ken', 'tg F', 0.75], ['Around Bird', 'ken', 't n|t R|t L|t R|t F|t R', 0.8],
  ['Nightingale', 'ken', 't L|s n', 0.4], ['Stilt', 'tama', 't n|s n', 0.5], ['Inward kenflip spike', 'ken', 'If B', 0.6], ['Juggle bird', 'ken', 'tggs n', 0.7],
  ['Double tap jumping stick', 'tama', 't B|fpp n', 0.8], ['Inward juggle spike', 'ken', 'tIgg B', 0.85], ['Juggle lunar', 'tama', 'tgg n', 0.85],
];
const STEP = 1 / 60;
// They pick something, miss it a few times and get it. player.step(dt) gives kendama.js's events and their own: { type: 'try', name, n },
// { type: 'bail', name, n, close (missed on the last move) }, { type: 'landed', name, n }. player.k is the game (kenMesh.js draws it);
// player.x the stick. again() picks the next one; go() has another try. They do both by themselves unless `wait`.
export function createPlayer({ seed = 1, skill = 0.5, wait = false } = {}) {
  const rand = dice(seed), k = KD.createKendama({ rand });
  const P = { k, x: 0, trick: null, n: 0, misses: 0, resting: 0, step, again, landed: false, wait, ready: true };
  let act = null, over = 0, last = null, spoil = false, out = [], tell = null;
  function again() {
    const can = TRIES.filter(t => t !== last && t[3] <= skill + 0.15 && t[3] >= skill - 0.55);
    P.trick = last = can[Math.floor(rand() * can.length)] ?? TRIES[0];
    P.n = 0; P.landed = false; P.ready = true;
    P.misses = Math.floor(rand() * 2.4 + 0.6 * (1 - skill) + P.trick[3]);        // none to three
    act = null; P.resting = 1.2 + rand();
  }
  // One frame's input at a time.
  function* rest(s) { for (let t = 0; t < s; t += STEP) yield {}; }
  function* go() {
    const [name, grip, moves] = P.trick, steps = moves.split('|').map(m => m.split(' '));
    P.n++;
    if (!k.state.startsWith(grip) || KD.STATES[k.state].pose || KD.STATES[k.state].spot) {
      if (k.state !== `${grip}_grip`) { yield {}; yield KD.toGrip(grip); yield {}; yield* rest(0.45); }     // the first empty one: a button down as it begins is not a press
    }
    yield* rest(0.5 + 0.5 * rand());
    tell = { type: 'try', name, n: P.n };
    const miss = P.misses >= P.n ? Math.floor(steps.length * Math.pow(rand(), 0.6)) : -1;    // mostly on a later move
    for (let i = 0; i < steps.length; i++) {
      const [keys, way] = steps[i], what = keys.replace('I', ''), [x, y] = WAY[way], inward = keys.includes('I'), press = { t: { toss: true, inward }, f: { flip: true, inward }, g: { alt: true, inward }, s: { stall: true }, p: { press: true } };
      spoil = i === miss;
      yield { x, y, ...press[what[0]] }; yield { x, y };
      for (const b of what.slice(1)) { for (let j = 0; j < (b === 'f' ? 2 : 7); j++) yield { x, y }; yield { x, y, ...press[b] }; yield { x, y }; }
      for (let j = 0; j < 400 && k.phase === 'fly'; j++) {
        if (spoil && !k.taps && k.timeLeft() < 0.1) {
          if (KD.STATES[k.state].grip === 'tama') { k.tilt0 += 0.2; spoil = false; }        // the ken comes in crooked
          else { const [a, b] = way === 'n' || way === 'F' ? WAY.B : WAY.F; yield { x: a, y: b }; continue; }   // the wrist goes the wrong way
        }
        yield { x, y };
      }
      if (over) { tell = { type: 'bail', name, n: P.n, close: i === steps.length - 1 }; return; }
      yield* rest(0.32 + 0.3 * rand());
      if (over) { tell = { type: 'bail', name, n: P.n, close: i === steps.length - 1 }; return; }
    }
    P.landed = true;
    tell = { type: 'landed', name, n: P.n };
    yield* rest(1.6);                                     // held there, for the camera
    if (KD.STATES[k.state].pose || KD.STATES[k.state].spot) { for (let t = 0; t < 0.55; t += STEP) yield { alt: true }; yield {}; }   // and put down
  }
  let owed = 0;
  function step(dt) {
    out = [];
    if (!P.trick) again();
    for (owed = Math.min(owed + dt, 0.25); owed >= STEP; owed -= STEP) {
      if (!act && P.ready && (P.resting -= STEP) <= 0) { over = 0; act = go(); }
      const r = act?.next(), i = r?.value ?? {};
      if (tell) { out.push(tell); tell = null; }
      if (act && r.done) {
        act = null; P.resting = 1.5 + 1.3 * rand();
        if (P.landed) { if (P.wait) P.ready = false; else again(); }
      }
      P.x = i.x ?? 0;
      for (const e of k.step(STEP, { x: 0, y: 0, toss: false, flip: false, alt: false, ...i })) { if (e.type === 'miss') over = 1; out.push(e); }
    }
    return out;
  }
  return P;
}

// ---- The clip ----
// What was seen, not a video: 30 times a second where the ken, the tama, the hand and the camera were, and how it was focused. It is
// played back by drawing it all again, so half a minute is about 100 kB. In memory, for this visit.
export const RATE = 30, KEEP = 30;                 // samples a second; seconds kept (the last of them)
const QUATS = [[3, 7], [10, 14], [23, 27]];        // where in a sample the turnings are: ken, tama, camera
// info.spot: where the one who plays stood ([x, z]).
export const createClip = info => ({ ...info, at: [], marks: [], t: 0, owed: 0 });
// ken, tama, cam: { p, q } (three.js's or plain x y z w); fist, tie: points; more: [fov, focused at, how far they were, zoom mm, the way they faced].
export function shoot(clip, dt, { ken, tama, fist, tie, cam, more }) {
  clip.t += dt; clip.owed += dt;
  const n = clip.at.length ? Math.floor(clip.owed * RATE + 1e-6) : 1, was = clip.at.at(-1);
  if (!n) return;
  clip.owed = was ? Math.max(0, clip.owed - n / RATE) : 0;
  const a = new Float32Array(32), v = (i, p) => { a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; }, w = (i, q) => { v(i, q); a[i + 3] = q.w; };
  v(0, ken.p); w(3, ken.q); v(7, tama.p); w(10, tama.q); v(14, fist); v(17, tie); v(20, cam.p); w(23, cam.q); a.set(more, 27);
  for (let i = 1; i <= n; i++) clip.at.push(i === n ? a : between(was, a, i / n));      // a slow frame is filled in, so a clip runs as long as it took
  while (clip.at.length > RATE * KEEP) { clip.at.shift(); for (const m of clip.marks) m.t -= 1 / RATE; clip.marks = clip.marks.filter(m => m.t >= 0); }
}
export const lengthOf = clip => Math.max(0, clip.at.length - 1) / RATE;
// Something that happened as it ran (a catch, a miss, the landing), to be heard and acted again.
export const mark = (clip, what) => clip.marks.push({ ...what, t: lengthOf(clip) });
function between(A, B, u) {
  const a = new Float32Array(32);
  for (let j = 0; j < 32; j++) a[j] = A[j] + (B[j] - A[j]) * u;
  for (const [s, e] of QUATS) {
    let dot = 0, len = 0;
    for (let j = s; j < e; j++) dot += A[j] * B[j];
    for (let j = s; j < e; j++) { a[j] = A[j] * (1 - u) + (dot < 0 ? -B[j] : B[j]) * u; len += a[j] * a[j]; }
    for (let j = s; j < e; j++) a[j] /= Math.sqrt(len) || 1;
  }
  return a;
}
// The clip at t seconds in: { ken: { p, q }, ... } as plain numbers, eased between samples.
export function clipAt(clip, t) {
  const f = Math.max(0, Math.min(clip.at.length - 1, t * RATE)), i = Math.floor(f), u = f - i, A = clip.at[i];
  return between(A, clip.at[i + 1] ?? A, u);
}
// How it came out, in a word or two for whoever is in it. seen: seconds the tama was in the picture; sharp: seconds it was; all: seconds.
export function verdict({ seen, sharp, all, fish, near }) {
  const s = seen / Math.max(all, 0.1), f = sharp / Math.max(all, 0.1);
  return s < 0.5 ? 'You got a lot of trees. I love the trees.' : f < 0.45 ? 'All soft and dreamy. That is a look.' : fish && near > 2.4 ? 'Next one, come right in. The fisheye wants to be in my face.'
    : fish ? 'That fisheye is unreal. It looks like a tape from 1998.' : s > 0.95 && f > 0.85 ? 'Oh, you never lost it. That is so clean.' : 'Yes! That is going in the video.';
}
