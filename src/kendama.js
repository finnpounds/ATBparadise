// Kendama by the water, as rules with no drawing (activities.js draws it; check.mjs plays it).
//
// It follows Trick Space's model: the kendama is always in a state (ken grip, tama on the big cup, on
// the spike...), a move goes from one state to another, and a line is a walk of moves. Named lines
// (Around Japan, Around the World) are called out when the walk matches them.
//
// A move is one press: hold the button to bend the knees, let go to pull up (or pop). The stick, as it is
// let go, picks the move. The flying part really flies, straight up and down in the hand's frame; press
// again while it is within reach above the cup or spike to meet it and cushion it in. On the spike, and
// in tama grip, the hole has to be the right way round: the tama turns end over end as it flies, slowly
// when it was pulled with a swing still in it, fast when it is flicked for an earth turn.
//
// Units: metres, seconds; turns of the flying part counted in whole turns. The hand's frame: x across the
// screen, y up, the hand at 0.

export const STRING = 0.40;                       // from the tie on the ken to the tama
export const FULL = 0.8;                          // seconds of holding to bend the knees all the way
export const popHeight = knee => 0.04 + 0.96 * knee;   // how far above where it starts a pull or pop sends it
const G = 9.8;
const TIE = 0.05;                                 // the string is tied at the sarado, 5 cm above the hand
const RISING = 1.0;                               // m/s: meeting a part still rising this fast knocks it away
const EARLY = 0.12;                               // seconds: a press this much before it is in reach still meets it
const LATE = 0.04;                                // m: it can sink this far past the spot and still be met (the hand gives)
const SOFT = 1.4;                                 // m/s: falling slower than this, a cup catches it uncushioned
const TAP = 0.08;                                 // knees bent less than this when let go: no pull
const SETTLE = 2;                                 // seconds a lighthouse has to stand before it counts

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Where the flying part comes to rest. The ken is drawn spike up: the hand on the handle at 0, the
// sarado 5 cm up with the big cup on the left end and the small cup on the right, the spike tip 16 cm
// up, the base cup 8 cm down. `turn` is how far the ken is turned (anticlockwise, radians) to bring the
// spot on top; `reach` how far above the spot it can be met; `hole` which way round the flying part must
// be (turns, whole or half) and `tol` how far off that it may be.
export const SPOTS = {
  big:   { local: [-0.068, TIE], turn: -Math.PI / 2, reach: 0.22 },
  small: { local: [0.058, TIE], turn: Math.PI / 2, reach: 0.18 },
  base:  { local: [0, -0.10], turn: Math.PI, reach: 0.20 },
  spike: { local: [0, 0.15], turn: 0, reach: 0.18, hole: 0, tol: 0.13 },
  // In tama grip the ken flies; these are where the hand end of the ken comes to rest over the held tama.
  lighthouse: { local: [0, 0.11], turn: 0, reach: 0.18, hole: 0, tol: 0.12, ken: true },
  airplane:   { local: [0, 0.17], turn: 0, reach: 0.20, hole: 0.5, tol: 0.15, ken: true },
};
export const spotAt = name => { const s = SPOTS[name]; return s.ken ? s.local : rot(s.local, s.turn); };

// How each state holds the kendama: which grip, the ken's turn, and where the resting part sits.
export const STATES = {
  ken_grip:  { name: 'Ken grip', grip: 'ken' },
  on_big:    { name: 'Big cup', grip: 'ken', spot: 'big' },
  on_small:  { name: 'Small cup', grip: 'ken', spot: 'small' },
  on_base:   { name: 'Base cup', grip: 'ken', spot: 'base' },
  spiked:    { name: 'Spike', grip: 'ken', spot: 'spike' },
  tama_grip: { name: 'Tama grip', grip: 'tama' },
  lh_st:     { name: 'Lighthouse', grip: 'tama', spot: 'lighthouse', balance: true },
  planed:    { name: 'Airplane', grip: 'tama', spot: 'airplane' },
};
const HANG = { ken: TIE - STRING, tama: -STRING - TIE };   // where the hanging part sits in each grip
const LIMIT = { ken: TIE + STRING - 0.02, tama: STRING - TIE - 0.02 };   // higher than this the string snaps taut

// The moves, with Trick Space's ids. `spin` says how the flying part turns: 'pull' keeps whatever tilt it
// had, growing; 'flick' turns it at `rate` turns a second (an earth turn); 'swing' carries the ken half a
// turn over as it rises (airplane, fall in). `goal` is the goal it counts for, when not its own id.
export const MOVES = {
  big_cup:        { name: 'Big cup', from: 'ken_grip', to: 'on_big' },
  small_cup:      { name: 'Small cup', from: 'ken_grip', to: 'on_small' },
  base_cup:       { name: 'Base cup', from: 'ken_grip', to: 'on_base' },
  spike:          { name: 'Spike', from: 'ken_grip', to: 'spiked' },
  pass_bs:        { name: 'Small cup', from: 'on_big', to: 'on_small', goal: 'small_cup' },
  pass_sbase:     { name: 'Base cup', from: 'on_small', to: 'on_base', goal: 'base_cup' },
  moshikame:      { name: 'Moshikame', from: 'on_big', to: 'on_base' },
  moshikame_back: { name: 'Moshikame', from: 'on_base', to: 'on_big', goal: 'moshikame' },
  in_small:       { name: 'Spike', from: 'on_small', to: 'spiked', goal: 'spike' },
  in_base:        { name: 'Spike', from: 'on_base', to: 'spiked', goal: 'spike' },
  earth_turn:     { name: 'Earth turn', from: 'spiked', to: 'spiked', spin: 'flick', rate: 2.6 },
  lighthouse:     { name: 'Lighthouse', from: 'tama_grip', to: 'lh_st' },
  airplane:       { name: 'Airplane', from: 'tama_grip', to: 'planed', spin: 'swing' },
  fall_in:        { name: 'Fall in', from: 'lh_st', to: 'planed', spin: 'swing' },
};
for (const [id, m] of Object.entries(MOVES)) Object.assign(m, { id, spot: STATES[m.to].spot });

// Which move the stick picks from each state, as it is let go: n (centred), l, r, u, d.
// Left is the big cup, right the small cup, down the base cup, up the spike.
export const PICK = {
  ken_grip:  { n: 'big_cup', l: 'big_cup', r: 'small_cup', d: 'base_cup', u: 'spike' },
  on_big:    { n: 'moshikame', d: 'moshikame', r: 'pass_bs' },
  on_small:  { n: 'pass_sbase', d: 'pass_sbase', u: 'in_small' },
  on_base:   { n: 'moshikame_back', l: 'moshikame_back', u: 'in_base' },
  spiked:    { n: 'earth_turn', u: 'earth_turn' },
  tama_grip: { n: 'lighthouse', u: 'lighthouse', l: 'airplane', r: 'airplane', d: 'airplane' },
  lh_st:     { n: 'fall_in', l: 'fall_in', r: 'fall_in', u: 'fall_in', d: 'fall_in' },
  planed:    {},
};
export const dirOf = (x, y) => Math.abs(x) < 0.5 && Math.abs(y) < 0.5 ? 'n' : Math.abs(x) >= Math.abs(y) ? (x < 0 ? 'l' : 'r') : (y > 0 ? 'u' : 'd');
export const pick = (state, x, y) => PICK[state][dirOf(x, y)] ?? PICK[state].n ?? null;

// Named lines, from Trick Space's lines (GROUND_TRUTH: Around Japan is big cup, small cup, spike).
export const LINES = [
  { id: 'japan', name: 'Around Japan', steps: ['big_cup', 'pass_bs', 'in_small'] },
  { id: 'world', name: 'Around the World', steps: ['big_cup', 'pass_bs', 'pass_sbase', 'in_base'] },
];

// Things to learn, in Trick Space's prereq order. Each pays the first time.
export const GOALS = [
  ['big_cup', 'Big cup'], ['small_cup', 'Small cup'], ['base_cup', 'Base cup'], ['mosh10', 'Moshikame ×10'],
  ['spike', 'Spike'], ['japan', 'Around Japan'], ['world', 'Around the World'], ['lighthouse', 'Lighthouse'],
  ['airplane', 'Airplane'], ['earth_turn', 'Earth turn'], ['fall_in', 'Lighthouse, fall in'],
];
// The first kendama game's eight tricks, for saves that counted those in order.
export const OLD_TRICKS = ['big_cup', 'small_cup', 'base_cup', 'spike', 'airplane', 'lighthouse', 'world', null];

const wrap = t => t - Math.round(t);              // turns, to the nearest whole: -0.5 to 0.5

// One flight: where the part is t seconds after it left, and which way round.
export function flight(move, y0, knee, tilt0 = 0) {
  const v0 = Math.sqrt(2 * G * popHeight(knee)), up = v0 / G;
  return {
    v0, up, apex: y0 + popHeight(knee),
    y: t => y0 + v0 * t - G * t * t / 2,
    vy: t => v0 - G * t,
    tilt: t => move.spin === 'flick' ? tilt0 + move.rate * t
      : move.spin === 'swing' ? tilt0 * (1 + 2 * t) + 0.5 * Math.min(1, t / up)
      : tilt0 * (1 + 2.5 * t),
  };
}

// What meeting the part at time t would do: null if it is out of reach, else { ok, why }.
export function meet(move, f, t) {
  const s = SPOTS[move.spot], at = spotAt(move.spot)[1], rel = f.y(t) - at, vy = f.vy(t);
  if (rel > s.reach || rel < -LATE) return null;
  if (vy > RISING) return { ok: false, why: 'knocked it, still rising' };
  if (move.spin === 'flick' && Math.round(f.tilt(t)) < 1) return { ok: false, why: 'no turn in it' };
  if (s.hole != null && Math.abs(wrap(f.tilt(t) - s.hole)) > s.tol) return { ok: false, why: s.ken ? 'came in crooked' : 'hole not round' };
  return { ok: true };
}

// The knee bends (0 to 1) that can be caught, with a perfect catch: a list of [from, to].
export function windows(state, moveId, start, tilt0 = 0) {
  const move = MOVES[moveId], grip = STATES[move.from].grip, out = [];
  let open = null;
  for (let k = TAP; k <= 1.0001; k += 0.0025) {
    const f = flight(move, start, k, tilt0);
    let ok = false;
    for (let t = 0; t < 2 * f.up + 0.5 && !ok; t += 0.002) {
      if (f.y(t) > LIMIT[grip]) break;              // the string snaps taut first
      if (f.vy(t) < 0 && f.y(t) < spotAt(move.spot)[1] - LATE) break;
      ok = meet(move, f, t)?.ok;
    }
    if (ok && open == null) open = k;
    if (!ok && open != null) { out.push([open, k - 0.0025]); open = null; }
  }
  if (open != null) out.push([open, 1]);
  return out;
}

// Where the resting part sits in a state.
export const restY = state => STATES[state].spot ? spotAt(STATES[state].spot)[1] : HANG[STATES[state].grip];

export function createKendama({ rand = Math.random } = {}) {
  const k = {
    state: 'ken_grip', phase: 'rest',             // rest | bend | fly | drop
    knee: 0, t: 0, swing: 0.25, swingV: 0,         // swing: the hanging part's pendulum angle, radians
    y: restY('ken_grip'), tilt: 0,                 // the part that flies: height in the hand's frame, turns
    move: null, f: null, pressed: false, fate: null,
    lean: 0, leanV: 0, steady: 0,                 // lighthouse balance
    line: [], mosh: 0, wasHeld: true, wasAlt: true,
  };
  const grip = () => STATES[k.state].grip;
  const hanging = () => !STATES[k.state].spot;

  function endLine(ev, clean) {
    if (k.line.length) ev.push({ type: 'lineEnd', moves: k.line.length, clean, line: k.line.slice() });
    k.line = []; k.mosh = 0;
  }
  function drop(ev, why) {
    ev.push({ type: 'miss', why, move: k.move?.id });
    endLine(ev, false);
    k.phase = 'drop'; k.t = 0;
    k.state = grip() === 'ken' ? 'ken_grip' : 'tama_grip';
    k.swing = 0.35 * (rand() < 0.5 ? -1 : 1); k.swingV = 0;
    k.lean = k.leanV = 0;
  }
  function land(ev, soft) {
    const m = k.move;
    k.state = m.to; k.phase = 'rest'; k.y = restY(m.to); k.tilt = Math.round(k.tilt - (SPOTS[m.spot].hole ?? 0)) + (SPOTS[m.spot].hole ?? 0);
    k.line.push(m.id);
    if (STATES[m.to].balance) { k.steady = 0; k.lean = (rand() - 0.5) * 0.1; k.leanV = 0; }
    else ev.push({ type: 'land', move: m.id, name: m.name, goal: m.goal ?? m.id, soft, turns: m.spin === 'flick' ? Math.round(k.tilt) : 0 });
    if (m.id === 'moshikame' || m.id === 'moshikame_back') { k.mosh++; ev.push({ type: 'mosh', n: k.mosh }); } else k.mosh = 0;
    for (const l of LINES) if (k.line.length >= l.steps.length && l.steps.every((s, i) => k.line[k.line.length - l.steps.length + i] === s)) ev.push({ type: 'line', id: l.id, name: l.name });
  }

  // One frame. input: { x, y: the stick, -1..1; held: the button; alt: swap grip, or put it back to the grip }.
  k.step = (dt, input) => {
    const ev = [], press = input.held && !k.wasHeld, alt = input.alt && !k.wasAlt;
    k.wasHeld = input.held; k.wasAlt = input.alt;
    k.t += dt;

    // The hanging part swings, and settles.
    if (hanging() && k.phase !== 'fly') {
      k.swingV += (-G / STRING * Math.sin(k.swing) - 0.9 * k.swingV) * dt;
      k.swing += k.swingV * dt;
      k.tilt = k.swing / Math.PI;                 // a swinging tama is tipped, so it goes up turning
    }
    // A lighthouse falls over unless the stick keeps it up.
    if (STATES[k.state].balance && k.phase !== 'fly') {
      k.leanV += (4 * k.lean - 7 * input.x - 1.5 * k.leanV + (rand() - 0.5) * 2) * dt;
      k.lean += k.leanV * dt;
      if (Math.abs(k.lean) > 0.6) { k.move = MOVES.lighthouse; drop(ev, 'fell off'); return ev; }
      if (k.steady < SETTLE) {
        k.steady += dt;
        if (k.steady >= SETTLE) ev.push({ type: 'land', move: k.line.at(-1), name: STATES[k.state].name, goal: k.line.at(-1) });
        return ev;                                 // no moves out until it stands
      }
    }

    if (k.phase === 'drop') {
      k.y = HANG[grip()];
      if (k.t > 0.5) { k.phase = 'rest'; k.wasHeld = input.held || k.wasHeld; }
      return ev;
    }
    if (k.phase === 'rest') {
      if (alt) {
        if (hanging()) { k.state = k.state === 'ken_grip' ? 'tama_grip' : 'ken_grip'; k.swing = 0.12; k.swingV = 0; ev.push({ type: 'grip', state: k.state }); }
        else { endLine(ev, true); k.state = grip() === 'ken' ? 'ken_grip' : 'tama_grip'; k.swing = 0.08; k.swingV = 0; ev.push({ type: 'reset', state: k.state }); }
        k.y = restY(k.state);
        return ev;
      }
      if (press) { k.phase = 'bend'; k.knee = 0; }
    }
    if (k.phase === 'bend') {
      k.knee = Math.min(1, k.knee + dt / FULL);
      if (!input.held) {
        const id = pick(k.state, input.x, input.y);   // a tap (a catch let go at once) is not a pull
        if (!id || k.knee < TAP) { k.phase = 'rest'; k.knee = 0; return ev; }
        k.move = MOVES[id];
        const tilt0 = hanging() ? k.tilt : (rand() - 0.5) * 0.03;
        k.f = flight(k.move, k.y, k.knee, tilt0);
        k.from = k.state; k.phase = 'fly'; k.t = 0; k.pressed = false; k.fate = null;
        ev.push({ type: 'pop', move: id, knee: k.knee });
        k.knee = 0;
      }
      return ev;
    }
    if (k.phase === 'fly') {
      const f = k.f, t = k.t, m = k.move, limit = LIMIT[STATES[m.from].grip];
      k.y = f.y(t); k.tilt = f.tilt(t);
      if (k.y > limit && !k.fate) { k.fate = 'string'; ev.push({ type: 'taut' }); }
      if (k.fate) { if (t > 2 * f.up) drop(ev, k.fate === 'string' ? 'string snapped taut' : k.fate); return ev; }
      if (press && !k.pressed) {
        k.pressed = true;
        let r = null;                              // a hair early still meets it: the cup comes up to it
        for (let e = 0; e <= EARLY + 1e-9 && !r?.ok; e += 0.01) { const x = meet(m, f, t + e); if (x?.ok || !r) r = x; }
        if (!r) { k.fate = 'too early'; return ev; }   // met it above its reach: it carries on and is lost
        if (!r.ok) { drop(ev, r.why); return ev; }
        land(ev, false);                           // the button has to come up before the next bend
        return ev;
      }
      // Not met: past the spot it either settles in (a soft drop into a cup) or is gone.
      if (f.vy(t) < 0 && k.y < spotAt(m.spot)[1] - LATE) {
        const s = SPOTS[m.spot];
        if (s.hole == null && -f.vy(t) < SOFT && f.apex >= spotAt(m.spot)[1]) land(ev, true);
        else drop(ev, f.apex < spotAt(m.spot)[1] ? 'too short' : 'not met');
      }
    }
    return ev;
  };
  return k;
}
