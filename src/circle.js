// A kendama circle (Finn, 2026-12-24: "The kendama circle is really, really good"): start playing near people and one by one they join in. No rendering: what each of them plays and when. circling.js brings the
// people over, draws them and says who can come.
// Everybody keeps their own time (Finn, 2027-01-01: "the kendama players all bending their knees at the same time is weird, have them have different rhythms corresponding to different tricks they're doing. only
// have the sync for when people are filming doubles tricks"). Until then it was one beat for all of them, yours, and they all did at once what you had landed.
//
//   const C = createCircle({ where })        where(id): [x, z], so that two who stand together do the doubles; C.period, C.now: your own beat, by your catches
//   C.add(id, skill), C.remove(id)           somebody joins, or has had enough
//   C.you(dt, input, events, k)              your own game's frame: what you land one of them may try
//   C.step(dt, music)                        everyone else, a frame on: [{ id, e }...], { copy, who } and { copied, who, landed }, { doubles, who, landed }, { together }
//   C.doubles                                { a, b, by, going }: two doing one trick at once, and who films it, or null
//   knees(k, soon, deep)                     how far down somebody's knees are for what their kendama is doing; J.knees() for somebody in the circle
//
// How long each move takes from the press to the catch is known (`timed`: played through once by the same rules, kendama.js), so they press that much before they want to land it.
// What they copy is your own go played over again (what you pressed, as friends watch each other's, friendgames.js), so whatever you can do, they can.
import * as KD from './kendama.js';

export const BEAT = 0.52, SLOW = 0.82, QUICK = 0.42;     // seconds a beat: to begin with, and the ends it can be led to (guesses)
export const BAR = 4;                                    // beats
const TOGETHER = 0.13;                                   // seconds off the beat your catch may be, and still be together with them
const STEP = 1 / 60;
const WAY = { n: [0, 0], L: [-1, 0], R: [1, 0], F: [0, 1], B: [0, -1] };
const PRESS = { t: 'toss', f: 'flip', g: 'alt', s: 'stall', p: 'press' };
const PLAIN = new Set(['Big cup', 'Small cup', 'Base cup', 'Moshikame', 'Ken grip moshikame', 'Sara base cup']);   // not answered: it is what they are doing anyway

// What they play: where it starts from, then moves as filming.js writes them (t toss, f kenflip, g the grip button; the stick's way) and
// how many beats after the last one each lands. hard: 0 to 1. pace: seconds a beat of it, so that each has a rhythm of its own (guesses).
export const GROOVES = [
  { id: 'moshikame', from: 'on_base', moves: ['t n 1', 't F 1'], hard: 0, pace: 0.5 },
  { id: 'cups', from: 'on_small', moves: ['t n 1', 't L 1'], hard: 0, pace: 0.66 },
  { id: 'world', from: 'spiked', moves: ['t n 1', 't L 1', 't F 1', 't B 1'], hard: 0.1, pace: 0.74 },
  { id: 'earth turns', from: 'spiked', moves: ['t B 2'], hard: 0.2, pace: 0.58 },
  { id: 'kenflips', from: 'on_big', moves: ['f n 2'], hard: 0.35, pace: 0.5 },
  { id: 'lighthouse and in', from: 'planed', moves: ['t F 2', 't B 2'], hard: 0.4, pace: 0.7 },
  { id: 'whirlwinds', from: 'spiked', moves: ['f B 2'], hard: 0.5, pace: 0.62 },
  { id: 'juggles', from: 'on_big', moves: ['tgg n 4'], hard: 0.6, pace: 0.45 },
];
// What two of them do at once while somebody films it (Finn: "filming doubles tricks (they do the same trick at the same time)"). Which, how often and how long are guesses.
export const DOUBLES = [
  { name: 'earth turns and a whirlwind', from: 'spiked', moves: ['t B 2', 'f B 3', 't B 2'] },
  { name: 'lighthouse and in, twice', from: 'planed', moves: ['t F 3', 't B 2', 't F 3', 't B 2'] },
  { name: 'two kenflips and a juggle', from: 'on_big', moves: ['f n 3', 'f n 2', 'tgg n 4'] },
], PAIR = 0.5, FILM = { first: 16, every: [30, 50], up: 1.8 };      // seconds a beat; till the first, from one to the next, and for the phone to come up
// The knees: down before it is thrown, up with it, down again to meet it, and easy between. soon: seconds till it is thrown.
export function knees(k, soon = Infinity, deep = 0.4) { return k.phase === 'fly' ? k.due() < 0.2 ? deep : 0 : soon < 0.26 || k.sat < 0.1 ? deep : 0.1; }

// ---- One move, by the rules ----
export const isDone = e => e.type === 'land' || e.type === 'reset' || e.type === 'grip';
// Its input, a frame at a time, until the ken or tama is on its way.
export function* pressing(m, k) {
  if (m.tape) { yield* m.tape.frames; return; }
  if (m.keys === 'down') { for (let i = 0; i < 40; i++) yield { alt: true }; return; }        // held: put down
  if (m.keys === 'grip') { yield KD.toGrip(m.way); yield {}; return; }
  const [x, y] = WAY[m.way], inAir = [...m.keys].slice(1);
  yield { x, y, [PRESS[m.keys[0]]]: true }; yield { x, y };
  for (const b of inAir) { for (let i = 0; i < (b === 'f' ? 2 : 7); i++) yield { x, y }; yield { x, y, [PRESS[b]]: true }; yield { x, y }; }
  while (k.phase === 'fly') yield { x, y };
}
export const frameOf = i => ({ x: 0, y: 0, toss: false, flip: false, alt: false, inward: false, stall: false, press: false, down: false, ...i });
// Before your own go is played over: the buttons as they were the frame before it.
export function wind(m, k) { if (m.tape) Object.assign(k, m.tape.was); }
// Nothing held down (kendama.js starts as if everything were, so a button still down from getting off the bike doesn't toss).
const fresh = rand => Object.assign(KD.createKendama({ rand }), { wasToss: false, wasFlip: false, wasAlt: false, wasStall: false, wasPress: false, wasDown: false });
// A game standing in a state, to try things from.
export function at(state) {
  const k = fresh(() => 0.5), s = KD.STATES[state];
  k.state = state; k.phase = 'rest';
  if (s.pose) { k.prev = k.pose = s.pose; k.y = KD.POSES[s.pose].at[1]; }
  else if (s.spot) { k.dest = state; k.y = KD.KEN_SPOTS[s.spot].at; k.tilt = KD.KEN_SPOTS[s.spot].hole; }
  else { k.y = KD.HANG[s.grip]; if (s.grip !== 'tama') k.prev = k.pose = s.grip === 'sara' ? 'sbase' : 'big'; }
  return k;
}
const known = new Map();
// How long a move takes from there to being landed (or put down), and what it ends on: { t, to }, or null if it can't be done.
export function timed(from, m) {
  const key = m.tape ? null : `${from} ${m.keys} ${m.way}`;
  if (key && known.has(key)) return known.get(key);
  const k = at(from);
  wind(m, k);
  let t = 0, out = null;
  const go = pressing(m, k);
  for (let i = 0; i < 400 && !out; i++) {
    const f = go.next().value ?? {}, dt = f.dt ?? STEP, ev = k.step(dt, frameOf(f));
    t += dt;
    if (ev.some(e => e.type === 'miss')) break;
    if (ev.some(isDone)) out = { t, to: k.state };
  }
  if (key) known.set(key, out);
  return out;
}
export const move = s => { const [keys, way, beats] = s.split(' '); return { keys, way, beats: +beats || 1 }; };
const WAYS_ON = ['t n', 't L', 't F', 't B', 't R', 'g n', 'g L', 'g F', 'g B', 's n', 's L', 's F', 'down n', 'p n'].map(move).concat(['ken', 'sara', 'tama', 'stunt'].map(way => ({ ...move('grip n'), way })));
const ways = new Map();
// The fewest moves from one state to another.
export function wayTo(from, to) {
  if (from === to) return [];
  const key = `${from}>${to}`;
  if (!ways.has(key)) {
    const seen = new Map([[from, null]]), queue = [from];
    while (queue.length && !seen.has(to)) {
      const s = queue.shift();
      for (const m of WAYS_ON) { const r = timed(s, m); if (r && !seen.has(r.to)) { seen.set(r.to, [s, m]); queue.push(r.to); } }
    }
    const out = [];
    for (let s = to; seen.get(s); s = seen.get(s)[0]) out.unshift(seen.get(s)[1]);
    ways.set(key, seen.has(to) ? out : null);
  }
  return ways.get(key);
}

// ---- Somebody in the circle ----
function createJammer({ id, skill, n, rand, C }) {
  const k = fresh(rand);
  // now, period: their own beats and how long one is. tempo: quicker or slower than most by nature. wait: nothing of their own for now (doubles).
  const J = { id, k, x: 0, n, skill, now: 4 * rand(), period: BEAT, tempo: 0.88 + 0.3 * rand(), groove: null, answering: null, wait: false, step, knees: () => knees(k, going && !act ? (going.at - J.now) * J.period - going.t : Infinity, 0.26 + 0.4 * Math.min(1, Math.max(0, ((going?.t ?? last2) - 0.35) / 0.55))) };
  let plan = [], going = null, act = null, last = -Infinity, last2 = 0.5, sit = 0, owed = 0, left = 0;
  function pick() {
    const can = GROOVES.filter(g => g !== J.groove && g.hard <= skill);
    return can[Math.floor(rand() * can.length)] ?? GROOVES[0];
  }
  const cycle = () => J.groove.moves.map(move);
  // What comes next: on with it for a few bars, then something else, got to by whatever moves lead there, beginning on a bar.
  function refill() {
    if (!J.groove || left <= 0) {
      J.groove = pick();
      left = 8 * (1 + Math.floor(rand() * 2)); J.period = (J.groove.pace ?? BEAT) * J.tempo; sit = 0.2 + 1.4 * rand();
      const on = cycle(); on[0].bar = true;
      plan = [...(wayTo(k.state, J.groove.from) ?? []), ...on];
    } else plan = k.state === J.groove.from ? cycle() : [...(wayTo(k.state, J.groove.from) ?? []), ...cycle()];
    left -= J.groove.moves.reduce((s, m) => s + move(m).beats, 0);
  }
  // Your go, to be landed at beat `on`: what they were about to play gives way to getting there.
  J.answer = tape => {
    const there = wayTo(going ? going.to : k.state, tape.from);
    if (!there) return false;
    plan = [...there, { tape, beats: 2 }];
    if (!going) act = null;
    J.answering = tape; J.groove = null;
    return true;
  };
  // For doubles: to where it starts, and no further; then these moves, on the one beat both of them have; and then back to their own.
  J.ready = from => { const there = from ? wayTo(going ? going.to : k.state, from) : []; if (!there) return false; J.wait = true; J.answering = J.groove = null; plan = [...there]; return true; };
  J.still = from => !going && k.phase === 'rest' && !plan.length && (!from || k.state === from);
  J.pair = moves => { J.now = 0; J.period = PAIR; last = 0; let on = 2; plan = moves.map(s => { const m = move(s); on += m.beats; return { ...m, on }; }); };
  J.free = () => { J.wait = false; J.groove = null; if (!going) plan = []; };
  function begin() {
    if (!plan.length && J.wait) return;
    if (!plan.length) { refill(); if (sit > 0) return; }
    const m = plan[0], r = timed(k.state, m);
    if (!r) { plan = []; J.answering = null; J.groove = null; return; }
    const soonest = J.now + (r.t + 0.012) / J.period;
    if (m.on != null) {
      if (soonest > m.on + 0.12) { plan = []; J.answering = null; return; }                       // not there in time: on with their own
      m.at = m.on;
    } else {
      const grid = m.bar ? BAR : 1, by = m.beats;
      m.at = Math.ceil(soonest / grid - 1e-6) * grid;
      if (!m.bar && last > J.now - 8) while (m.at < last + by - 0.3) m.at += 1;
    }
    going = { m, at: m.at, t: r.t, to: r.to };
    plan.shift();
  }
  function step(dt) {
    const out = []; J.now += dt / J.period;
    for (owed = Math.min(owed + dt, 0.25); owed > 1e-9;) {
      let f = null;
      if (sit > 0) sit -= STEP;
      else {
        if (!going && k.phase === 'rest') begin();
        // Pressed so long before the beat as the move takes. What is left of this frame is still to be played.
        if (going && !act && (going.at - J.now) * J.period <= going.t - (dt - owed)) {
          act = pressing(going.m, k); wind(going.m, k);
          going.slip = !going.m.tape && !J.wait && k.phase === 'rest' && rand() < 0.012 * (1.2 - skill);
        }
        f = act?.next().value ?? null;
        if (f && going.slip && k.phase === 'fly' && k.timeLeft() < 0.1 && KD.STATES[k.state].grip === 'ken') f = { x: 0, y: f.y ? 0 : 1 };   // the wrist goes the wrong way, now and then
      }
      const h = f?.dt ?? STEP;
      J.x = f?.x ?? 0;
      for (const e of k.step(h, frameOf(f))) {
        if (going && isDone(e)) {
          out.push(e.type === 'land' ? { ...e, off: (J.now - going.at) * J.period - (owed - h), answer: !!going.m.tape } : e);
          last = going.at; last2 = going.t; if (going.m.tape) J.answering = null;
          going = act = null;
        } else out.push(e);
        if (e.type === 'miss') { going = act = null; plan = []; J.groove = null; J.answering = null; sit = BAR * J.period; }   // a laugh, and in again
      }
      owed -= h;
    }
    return out;
  }
  return J;
}

// ---- What you did, kept ----
// Every go of yours, from the press to the catch, as something others can do again: feel() gives one for each landing of this frame, { from, frames, was, name, to }, or null.
export function recorder() {
  let rec = null, was = frameOf(), queued = -1, stale = null;
  function feel(dt, input, events, k) {
    const got = [];
    const f = frameOf({ x: input.x, y: input.y, toss: !!input.toss, flip: !!input.flip, alt: !!input.alt, inward: !!input.inward, trick: input.trick, stall: !!input.stall, down: !!input.down, press: !!input.press }), off = events.find(e => e.type === 'pop' || (e.type === 'swap' && e.atRest));
    if (off) {
      // It is on its way: from here on what you press is kept. A press held over from the landing before is written in as one now.
      const own = { toss: f.toss && !was.toss, flip: f.flip && !was.flip, stall: f.stall && !was.stall, down: f.down && !was.down, press: f.press && !was.press };
      const by = off.type === 'swap' ? null : own.flip ? 'flip' : own.toss ? 'toss' : own.stall ? 'stall' : own.down ? 'down' : own.press ? 'press' : ['toss', 'flip', 'stall', 'down', 'press'][queued] ?? 'toss';
      rec = { from: off.from, frames: [{ ...f, ...(by && { [by]: true }), dt }],
        was: { wasToss: by === 'toss' ? false : was.toss, wasFlip: by === 'flip' ? false : was.flip, wasStall: by === 'stall' ? false : f.stall, wasDown: by === 'down' ? false : !!was.down, wasPress: by === 'press' ? false : was.press, wasAlt: by ? was.alt : true, altArmed: true, altUsed: false, altT: 0.1, stale } };
      if (off.type === 'swap') rec.frames[0].alt = false;
    } else if (rec && dt > 0) rec.frames.push({ ...f, dt });
    for (const e of events) if (e.type === 'land') { got.push(rec && { ...rec, name: e.name, to: k.state }); rec = null; } else if (e.type === 'miss' || e.type === 'reset') rec = null;
    was = f; queued = k.queued; stale = k.stale;
    return got;
  }
  return { feel };
}

// ---- The circle ----
export function createCircle({ rand = Math.random, where = null } = {}) {
  const C = { period: BEAT, now: 0, members: new Map(), together: 0, most: 0, answer: null, doubles: null, add, remove, you, step };
  const mine = recorder();
  let n = 0, clock = 0, lastLand = null, gapWas = Infinity, restUntil = 0, out = [], music = null, filmed = FILM.first;
  function add(id, skill = 0.5) { const J = createJammer({ id, skill, n: n++, rand, C }); C.members.set(id, J); return J; }
  function remove(id) { C.members.delete(id); if (C.answer?.who === id) C.answer = null; const D = C.doubles; if (D && [D.a, D.b, D.by].includes(id)) part(); }

  // Your catch: how near the beat it was, and the beat eased toward you.
  function catchOf() {
    const e = C.now - Math.round(C.now), one = lastLand == null ? Infinity : clock - lastLand;
    // Up to the big cup takes a little longer than down to the base cup: two like gaps are taken as one and the same.
    const gap = Math.abs(one - gapWas) < 0.35 * one ? (one + gapWas) / 2 : one;
    lastLand = clock; gapWas = one;
    if (C.members.size) { if (Math.abs(e) * C.period < TOGETHER) { C.together++; C.most = Math.max(C.most, C.together); if (C.together % 8 === 0) out.push({ together: C.together }); } else C.together = 0; }
    if (music != null) return;                               // at a party the music keeps it
    if (!C.members.size) C.now -= e;                         // nobody else yet: it starts on you
    // The gap as one, two, three or four beats, whichever is nearest the time being kept.
    const fits = [1, 2, 3, 4].map(b => gap / b).filter(p => p > QUICK - 0.03 && p < SLOW + 0.03).sort((a, b) => Math.abs(a - C.period) - Math.abs(b - C.period)), near = Math.abs(fits[0] - C.period) / C.period;
    if (fits.length) C.period = Math.max(QUICK, Math.min(SLOW, C.period + (near < 0.12 ? 0.35 : 0.2) * (fits[0] - C.period)));
    if (C.members.size) C.now -= e * (near < 0.12 ? 0.5 : 0.2);
  }
  function you(dt, input, events, k) {
    clock += dt;
    const tapes = mine.feel(dt, input, events, k);
    for (const e of events) {
      if (e.type === 'land') {
        catchOf();
        const tape = tapes.shift();
        if (tape && !PLAIN.has(e.name) && C.members.size && !C.answer && C.now > restUntil) call(tape);
      } else if (e.type === 'miss') C.together = 0;
    }
  }
  // What you just landed, tried by one of them, when they get to it.
  function call(tape) {
    const r = timed(tape.from, { tape });
    if (!r || r.to !== tape.to || r.t > 2.6) return;
    const can = [...C.members.values()].filter(J => !J.wait), J = can[Math.floor(rand() * can.length)];
    if (!J?.answer(tape)) return;
    C.answer = { name: tape.name, tape, who: J.id };
    out.push({ copy: tape.name, who: J.id });
  }
  // Doubles: two who stand by each other, and a third across from them with a phone up. They get to where it starts, wait for each other, and go.
  function pair() {
    const free = [...C.members.values()].filter(J => !J.wait && !J.answering); if (free.length < 3) return;
    const at = J => where?.(J.id) ?? [J.n, 0], gap = (a, b) => Math.hypot(at(a)[0] - at(b)[0], at(a)[1] - at(b)[1]); let best = null;
    for (const a of free) for (const b of free) if (a.n < b.n) { const far = gap(a, b) * (0.5 + rand()); if (!best || far < best[2]) best = [a, b, far]; }
    const [a, b] = best, by = free.filter(J => J !== a && J !== b).sort((p, q) => gap(q, a) + gap(q, b) - gap(p, a) - gap(p, b))[0], what = DOUBLES[Math.floor(rand() * DOUBLES.length)];
    if (!a.ready(what.from) | !b.ready(what.from) | !by.ready(null)) { for (const J of [a, b, by]) J.free(); return; }
    C.doubles = { a: a.id, b: b.id, by: by.id, what, going: false, t: 0, n: 0 };
  }
  function part() { const D = C.doubles; C.doubles = null; filmed = FILM.every[0] + (FILM.every[1] - FILM.every[0]) * rand(); for (const id of [D.a, D.b, D.by]) C.members.get(id)?.free(); }
  function film(dt) {
    const D = C.doubles; if (!D) { if ((filmed -= dt) <= 0) { filmed = 5; pair(); } return; }
    const a = C.members.get(D.a), b = C.members.get(D.b); D.t += dt;
    if (!D.going) { if (D.t > FILM.up && a.still(D.what.from) && b.still(D.what.from)) { D.going = true; D.t = 0; a.pair(D.what.moves); b.pair(D.what.moves); } else if (D.t > 12) part(); return; }
    if (D.n >= 2 * D.what.moves.length) { if (D.over === undefined) { D.over = D.t; out.push({ doubles: D.what.name, who: [D.a, D.b], by: D.by, landed: true }); } if (D.t > D.over + 1) part(); } else if (D.t > 14) part();
  }
  // music: beats gone by of whatever is playing, and its seconds a beat, or null.
  function step(dt, tune = null) {
    music = tune;
    if (tune) { C.period = tune.period; C.now = tune.beats; } else C.now += dt / C.period;
    film(dt);
    const got = out; out = [];
    for (const J of [...C.members.values()]) for (const e of J.step(dt)) {
      got.push({ id: J.id, e });
      const D = C.doubles; if (D?.going && (J.id === D.a || J.id === D.b)) { if (e.type === 'land') D.n++; else if (e.type === 'miss') { got.push({ doubles: D.what.name, who: [D.a, D.b], by: D.by, landed: false }); part(); } }
      if (C.answer?.who === J.id && (e.answer || e.type === 'miss')) { got.push({ copied: C.answer.name, who: J.id, landed: !!e.answer }); C.answer = null; restUntil = C.now + 2 * BAR; }
    }
    if (C.answer && C.members.get(C.answer.who)?.answering !== C.answer.tape) C.answer = null;
    return got;
  }
  return C;
}
