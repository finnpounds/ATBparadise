// Kendama by the water, played first person, as rules with no drawing (activities.js draws it; check.mjs plays it).
//
// It follows Trick Space's model: the kendama is always in a state (ken grip, tama on the big cup, on
// the spike...), a move goes from one state to another, and a line is a walk of moves. Named lines
// (Around Japan, Around the World) are called out when the walk matches them.
//
// The controls (Finn, 2026-12-18: "first-person kendama... a button for throwing the thing up... pull the
// stick back, it'll put spike up... push it forward, base cup up... to the left, small cup"):
// - One button tosses the tama up, from hanging or out of a cup. A press a moment before it lands is kept
//   and tosses it again as it lands, so moshikame is a steady rhythm.
// - The stick is the wrist. Centred (or right) the ken lies spike forward with the big cup up; back stands
//   the spike up; forward tips the spike down to bring the base cup up; left rolls the small cup up. While
//   the tama sits in a cup the ken holds still (the stick only picks); once it is in the air the ken turns.
// - Whatever is up when the tama comes down catches it, so long as the ken has finished turning (it takes
//   TURN seconds, and must be most of the way round). On the spike the hole has to be down: a tama pulled
//   up while still swinging comes in tipped. Tossed off the spike it spins once: an earth turn.
// - The kenflip button tosses high and flips the ken a full turn under the tama; pressed in the air it
//   adds one more (two at most, and only while there is time for it). The flip has to be done before the
//   tama lands. A miss or a catch always leaves the ken square: a half-done flip is not kept (it used to be,
//   and the ken stayed drawn sideways, flipping, until the next clean kenflip).
// - In tama grip the ken flies: toss for a lighthouse (then hold it up with the stick), stick forward
//   for an airplane, and toss again from a lighthouse to fall in. Stick left or right pulls the ken up to
//   lunar (lying on its side across the tama, held up with the stick like a lighthouse); toss from lunar
//   and it turns in onto the spike.
//
// Units: metres, seconds; turns of the flying part counted in whole turns. The hand's frame: R across
// (right), U up, F forward (away from you); the hand holds the ken's handle at 0.

export const STRING = 0.40;                       // from the tie on the ken to the tama
export const TIE = 0.05;                          // the string is tied at the sarado, 5 cm up the ken
const G = 9.8;
export const TURN = 0.2;                          // seconds for the wrist to bring another cup up
const READY = 0.75;                               // how far round the ken has to be when the tama lands
export const FLIP = 0.25;                          // seconds for a kenflip
const FLIP_TOL = 0.12;                            // turns of flip still to go that a catch forgives
const BUFFER = 0.15;                              // seconds: a toss pressed this early is kept for the landing
const SETTLE = 1.5;                               // seconds a lighthouse has to stand before it counts
const LIFT = 0.16, HIGH = 0.34;                   // how far above where it sits a toss, or a high toss, sends it
const HANG_TOP = 0.28, HANG_HIGH = 0.40;          // how high a toss from hanging goes, in the hand's frame

// The ken's poses in ken grip: where its own axes point in the hand's frame [R, U, F], and where the
// tama sits in that cup or on the spike, in the ken's own frame (x along the sarado, big cup at -x; y up
// the handle to the spike). `at` is that spot in the hand's frame, and its height is where it is caught.
export const POSES = {
  big:   { x: [0, -1, 0], y: [0, 0, 1], z: [-1, 0, 0], local: [-0.078, TIE, 0], name: 'Big cup' },
  small: { x: [0, 1, 0], y: [0, 0, 1], z: [1, 0, 0], local: [0.078, TIE, 0], name: 'Small cup' },
  spike: { x: [0, 0, 1], y: [0, 1, 0], z: [-1, 0, 0], local: [0, 0.15, 0], name: 'Spike' },
  base:  { x: [0, 0, -1], y: [0, -1, 0], z: [-1, 0, 0], local: [0, -0.124, 0], name: 'Base cup' },
};
for (const p of Object.values(POSES)) p.at = [0, 1, 2].map(i => p.x[i] * p.local[0] + p.y[i] * p.local[1] + p.z[i] * p.local[2]);
// In tama grip the ken flies over the held tama; these are how far above it the ken's hand end comes to
// rest (base cup on the tama for a lighthouse, spike in the hole, upside down, for an airplane), and the
// turns it has to have made.
export const KEN_SPOTS = {
  lighthouse: { at: 0.124, hole: 0, tol: 0.13 },
  airplane:   { at: 0.15, hole: 0.5, tol: 0.16 },
  lunar:      { at: 0.03, hole: 0.25, tol: 0.14 },
};
const MAX_FLIPS = 2;                              // turns a flight can hold: a double kenflip

// The stick, as a wrist: which cup it brings up.
export const poseOf = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? 'big'
  : Math.abs(y) >= Math.abs(x) ? (y < 0 ? 'spike' : 'base') : (x < 0 ? 'small' : 'big');

export const STATES = {
  ken_grip:  { name: 'Ken grip', grip: 'ken' },
  on_big:    { name: 'Big cup', grip: 'ken', pose: 'big' },
  on_small:  { name: 'Small cup', grip: 'ken', pose: 'small' },
  on_base:   { name: 'Base cup', grip: 'ken', pose: 'base' },
  spiked:    { name: 'Spike', grip: 'ken', pose: 'spike' },
  tama_grip: { name: 'Tama grip', grip: 'tama' },
  lh_st:     { name: 'Lighthouse', grip: 'tama', spot: 'lighthouse', balance: true },
  planed:    { name: 'Airplane', grip: 'tama', spot: 'airplane' },
  lunar_st:  { name: 'Lunar', grip: 'tama', spot: 'lunar', balance: true },
};
const ON = { big: 'on_big', small: 'on_small', base: 'on_base', spike: 'spiked' };
export const HANG = { ken: TIE - STRING, tama: -STRING - TIE };   // where the hanging part sits in each grip

// The moves, with Trick Space's ids, by where they go from and to. `goal` is the goal one counts for,
// when not its own id. A catch between two states with no move here is named after where it landed.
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
  earth_turn:     { name: 'Earth turn', from: 'spiked', to: 'spiked' },
  lighthouse:     { name: 'Lighthouse', from: 'tama_grip', to: 'lh_st' },
  airplane:       { name: 'Airplane', from: 'tama_grip', to: 'planed' },
  fall_in:        { name: 'Fall in', from: 'lh_st', to: 'planed' },
  lunar:          { name: 'Lunar', from: 'tama_grip', to: 'lunar_st' },
  lunar_in:       { name: 'Lunar, in', from: 'lunar_st', to: 'planed' },
};
for (const [id, m] of Object.entries(MOVES)) m.id = id;
const GOAL_OF = { on_big: 'big_cup', on_small: 'small_cup', on_base: 'base_cup', spiked: 'spike' };
export function moveFor(from, to) {
  return Object.values(MOVES).find(m => m.from === from && m.to === to)
    ?? { id: `${from}>${to}`, name: STATES[to].name, from, to, goal: GOAL_OF[to] };
}

// Named lines, from Trick Space's lines (GROUND_TRUTH: Around Japan is big cup, small cup, spike).
export const LINES = [
  { id: 'japan', name: 'Around Japan', steps: ['big_cup', 'pass_bs', 'in_small'] },
  { id: 'world', name: 'Around the World', steps: ['big_cup', 'pass_bs', 'pass_sbase', 'in_base'] },
];

// Things to learn, in Trick Space's prereq order. Each pays the first time.
export const GOALS = [
  ['big_cup', 'Big cup'], ['small_cup', 'Small cup'], ['base_cup', 'Base cup'], ['mosh10', 'Moshikame ×10'],
  ['spike', 'Spike'], ['japan', 'Around Japan'], ['world', 'Around the World'], ['lighthouse', 'Lighthouse'],
  ['airplane', 'Airplane'], ['earth_turn', 'Earth turn'], ['fall_in', 'Lighthouse, fall in'], ['kenflip', 'Kenflip'],
  ['lunar', 'Lunar'], ['lunar_in', 'Lunar, in'], ['double', 'Double kenflip'], ['free5', 'Five different moves in one line'],
];
// The first kendama game's eight tricks, for saves that counted those in order.
export const OLD_TRICKS = ['big_cup', 'small_cup', 'base_cup', 'spike', 'airplane', 'lighthouse', 'world', null];

const wrap = t => t - Math.round(t);              // turns, to the nearest whole: -0.5 to 0.5

export function createKendama({ rand = Math.random } = {}) {
  const k = {
    state: 'ken_grip', phase: 'rest',             // rest | fly | drop
    t: 0, swing: 0.25, swingV: 0,                 // swing: the hanging part's pendulum angle, radians
    y: HANG.ken, vy: 0, tilt: 0, spin: 0, tilt0: 0, // the part that flies: height in the hand's frame, turns
    pose: 'big', prev: 'big', poseT: 1,           // ken grip: the cup up, the one before, how far round (0 to 1)
    flip: 0, flipT: 0, flips: 0,                  // kenflips: turns still to go, turns done this flight
    base: 0, turnBy: 0,                           // tama grip: the turns the ken starts from, and turns over in the air
    score: 0,                                     // the line's points: a move each, more for kenflips and new moves
    from: null, kenMove: null, queued: -1,
    lean: 0, leanV: 0, steady: 0,                 // lighthouse balance
    line: [], mosh: 0, wasToss: true, wasFlip: true, wasAlt: true,
  };
  const grip = () => STATES[k.state].grip;
  const hanging = () => k.state === 'ken_grip' || k.state === 'tama_grip';
  // Where the flying part is caught: the cup up now, or in tama grip the spot the move goes to.
  k.contact = () => grip() === 'ken' ? POSES[k.pose].at[1] : KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].at;
  // Seconds until the flying part comes down to where it is caught.
  k.timeLeft = () => (k.vy + Math.sqrt(Math.max(0, k.vy * k.vy + 2 * G * (k.y - k.contact())))) / G;
  // What would happen if it landed now: { ok, why }.
  k.judge = () => {
    if (grip() === 'tama') {
      const s = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot];
      return Math.abs(wrap(k.tilt - s.hole)) > s.tol ? { ok: false, why: 'came in crooked' } : { ok: true };
    }
    if (k.poseT < READY) return { ok: false, why: 'the ken was still turning' };
    if (k.flip > FLIP_TOL) return { ok: false, why: 'the flip was not round' };
    if (k.pose === 'spike' && Math.abs(wrap(k.tilt)) > 0.13) return { ok: false, why: k.spin ? 'the hole was not round' : 'it was still swinging' };
    return { ok: true };
  };

  function setPose(p) {
    if (p === k.pose) return;
    k.poseT = p === k.prev ? 1 - k.poseT : 0;     // turning back the way it came is quicker
    k.prev = k.pose; k.pose = p;
  }
  function endLine(ev, clean) {
    if (k.line.length) ev.push({ type: 'lineEnd', moves: k.line.length, clean, line: k.line.slice(), score: k.score, kinds: new Set(k.line).size });
    k.line = []; k.mosh = 0; k.score = 0;
  }
  function drop(ev, why) {
    ev.push({ type: 'miss', why });
    endLine(ev, false);
    k.phase = 'drop'; k.t = 0; k.flip = 0; k.flipT = 0; k.flips = 0; k.queued = -1;
    k.state = grip() === 'ken' ? 'ken_grip' : 'tama_grip';
    k.y = HANG[grip()];
    k.swing = 0.35 * (rand() < 0.5 ? -1 : 1); k.swingV = 0;
    k.lean = k.leanV = 0;
  }
  function land(ev) {
    const to = grip() === 'ken' ? ON[k.pose] : MOVES[k.kenMove].to, m = moveFor(k.from, to);
    k.state = to; k.phase = 'rest'; k.y = k.contact(); k.vy = 0; k.tilt = Math.round(k.tilt - (KEN_SPOTS[STATES[to].spot]?.hole ?? 0)) + (KEN_SPOTS[STATES[to].spot]?.hole ?? 0);
    k.flip = 0; k.flipT = 0;
    // Freestyle: a point a move, two more for each kenflip, and one more for a move not yet in this line.
    k.score += 1 + 2 * k.flips + (k.line.includes(m.id) ? 0 : 1);
    k.line.push(m.id);
    const flips = k.flips, name = flips ? `${flips > 1 ? 'Double kenflip' : 'Kenflip'} ${m.name.toLowerCase()}` : m.name;
    if (STATES[to].balance) { k.queued = -1; k.steady = 0; k.lean = (rand() - 0.5) * 0.08; k.leanV = 0; k.held = m; }
    else ev.push({ type: 'land', move: m.id, name, goal: m.goal ?? m.id, flips, spot: k.pose, score: k.score, kinds: new Set(k.line).size });
    if (m.id === 'moshikame' || m.id === 'moshikame_back') { k.mosh++; ev.push({ type: 'mosh', n: k.mosh }); } else k.mosh = 0;
    for (const l of LINES) if (k.line.length >= l.steps.length && l.steps.every((s, i) => k.line[k.line.length - l.steps.length + i] === s)) ev.push({ type: 'line', id: l.id, name: l.name });
  }
  // Sends the flying part up. high: the kenflip button (a kenflip in ken grip).
  function toss(ev, input, high) {
    const g = grip();
    k.from = k.state; k.flips = 0; k.flip = 0; k.flipT = 0; k.queued = -1; k.base = 0; k.turnBy = 0;
    let apex;
    if (g === 'ken') {
      apex = hanging() ? (high ? HANG_HIGH : HANG_TOP) : Math.min(0.42, k.y + (high ? HIGH : LIFT));
      k.tilt0 = hanging() ? k.swing / Math.PI : (rand() - 0.5) * 0.03;
      if (high) k.flip = 1;
    } else {
      k.kenMove = tamaMove(input);
      apex = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].at + 0.10;
      k.tilt0 = STATES[k.state].balance ? k.lean / (2 * Math.PI) : k.swing / Math.PI;
      // Where the ken's turn starts (a quarter for lunar, its side down), and how far it turns over in the air.
      k.base = KEN_SPOTS[STATES[k.state].spot]?.hole ?? 0;
      k.turnBy = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].hole - k.base;
    }
    k.vy = Math.sqrt(2 * G * Math.max(0.02, apex - k.y));
    k.up = k.vy / G;
    // Off the spike the tama spins once, timed to come round as it comes back down: an earth turn.
    k.spin = k.state === 'spiked' ? G / (2 * k.vy) : 0;
    k.tilt = k.tilt0;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'pop', from: k.state, high });
  }

  // In tama grip, what a toss does: from a lighthouse it falls in, from lunar it turns in; from hanging,
  // stick forward is an airplane, left or right a pull-up to lunar, else a lighthouse.
  function tamaMove(input) {
    if (k.state === 'lh_st') return 'fall_in';
    if (k.state === 'lunar_st') return 'lunar_in';
    return input.y > 0.5 ? 'airplane' : Math.abs(input.x) > 0.5 ? 'lunar' : 'lighthouse';
  }
  // One frame. input: { x, y: the stick, -1..1; toss, flip, alt: the three buttons, held }.
  k.step = (dt, input) => {
    const ev = [], pressT = input.toss && !k.wasToss, pressF = input.flip && !k.wasFlip, alt = input.alt && !k.wasAlt;
    k.wasToss = input.toss; k.wasFlip = input.flip; k.wasAlt = input.alt;
    k.t += dt;
    const want = poseOf(input.x, input.y);
    k.aim = grip() === 'ken' ? want : hanging() ? { airplane: 'airplane', lunar: 'lunar', lighthouse: 'lighthouse' }[tamaMove(input)] : null;
    // The wrist: turns the ken whenever the tama is not sitting on it.
    if (grip() === 'ken' && (hanging() || k.phase === 'fly')) setPose(want);
    k.poseT = Math.min(1, k.poseT + dt / TURN);

    // The hanging part swings, and settles.
    if (hanging() && k.phase !== 'fly') {
      k.swingV += (-G / STRING * Math.sin(k.swing) - 1.2 * k.swingV) * dt;
      k.swing += k.swingV * dt;
    }
    // A lighthouse falls over unless the stick keeps it up.
    if (STATES[k.state].balance && k.phase === 'rest') {
      k.leanV += (3 * k.lean - 6 * input.x - 1.6 * k.leanV + (rand() - 0.5) * 1.5) * dt;
      k.lean += k.leanV * dt;
      if (Math.abs(k.lean) > 0.7) { drop(ev, 'it fell off'); return ev; }
      if (k.steady < SETTLE) {
        k.steady += dt;
        if (k.steady >= SETTLE) { const m = k.held ?? MOVES.lighthouse; ev.push({ type: 'land', move: m.id, name: m.name, goal: m.goal ?? m.id, flips: 0, score: k.score, kinds: new Set(k.line).size }); }
        return ev;                                 // nothing more until it stands
      }
    }

    if (k.phase === 'drop') {
      if (k.t > 0.5) k.phase = 'rest';
      return ev;
    }
    if (k.phase === 'rest') {
      if (alt) {
        if (hanging()) { k.state = k.state === 'ken_grip' ? 'tama_grip' : 'ken_grip'; k.swing = 0.12; k.swingV = 0; ev.push({ type: 'grip', state: k.state }); }
        else { endLine(ev, true); k.state = grip() === 'ken' ? 'ken_grip' : 'tama_grip'; k.swing = 0.08; k.swingV = 0; ev.push({ type: 'reset', state: k.state }); }
        k.y = hanging() ? HANG[grip()] : k.y;
        return ev;
      }
      if (pressT || pressF || k.queued >= 0) { const high = pressF || k.queued === 1; toss(ev, input, high); }
      return ev;
    }
    // In the air.
    // Another flip only while the flight holds it: no more than two, and time to get round before the catch.
    if (pressF && grip() === 'ken' && k.flips + Math.ceil(k.flip - 1e-6) < MAX_FLIPS && k.timeLeft() > (k.flip + 1 - FLIP_TOL) * FLIP) k.flip += 1;
    if ((pressT || pressF) && k.timeLeft() < BUFFER) k.queued = pressF ? 1 : 0;
    if (k.flip > 0) { const d = Math.min(k.flip, dt / FLIP); k.flip -= d; k.flipT += d; if (k.flipT >= 1 - 1e-9) { k.flipT = 0; k.flips++; } }
    const y0 = k.y;
    k.vy -= G * dt; k.y += k.vy * dt;
    k.tilt = k.spin ? k.tilt0 + k.spin * k.t : k.base + k.tilt0 * (1 + 1.5 * k.t) + (grip() === 'tama' ? k.turnBy * Math.min(1, k.t / k.up) : 0);
    const c = k.contact();
    if (k.vy < 0 && y0 >= c && k.y < c) {
      if (k.flip > 0 && k.flip <= FLIP_TOL) { k.flip = 0; k.flipT = 0; k.flips++; }   // the last of a flip, snapped round
      const j = k.judge();
      if (j.ok) land(ev); else drop(ev, j.why);
      if (!j.ok) k.queued = -1;
    }
    return ev;
  };
  return k;
}
