// Kendama by the water, played first person, as rules with no drawing (activities.js draws it; check.mjs plays it).
//
// It follows Trick Space's model: the kendama is always in a state (ken grip, tama on the big cup, on
// the spike...), a move goes from one state to another, and a line is a walk of moves. Named lines
// (Around Japan, Around the World) are called out when the walk matches them.
//
// The controls (Finn, 2026-12-18: "first-person kendama... a button for throwing the thing up... pull the
// stick back, it'll put spike up... push it forward, base cup up... to the left, small cup"; 2026-12-21: small cup
// is the fist rolled over like a punch, juggles, lunars, swaps, a grip button, "make it a little more seshable"):
// - One button tosses the tama up, from hanging or out of a cup. A press a moment before it lands is kept
//   and tosses it again as it lands, so moshikame is a steady rhythm.
// - The stick is the wrist. Centred (or right) the ken lies spike forward with the big cup up; back stands
//   the spike up; forward tips the spike down to bring the base cup up; left rolls the fist over about the
//   forearm, like punching out, so the spike points left and the small cup is up. While the tama sits in a cup
//   the ken holds still (the stick only picks); once it is in the air the ken turns.
// - Whatever is up when the tama comes down catches it, so long as the ken has finished turning (it takes
//   TURN seconds, and must be most of the way round). On the spike the hole has to be down: a tama pulled
//   up while still swinging comes in tipped. Tossed off the spike it spins once: an earth turn.
// - The kenflip button tosses high and flips the ken a full turn under the tama; pressed in the air it
//   adds one more (two at most, and only while there is time for it). The flip has to be done before the
//   tama lands. A miss or a catch always leaves the ken square. A kenflip off the spike back onto it is a
//   whirlwind. The toss button while the ken is turning is a juggle: the tama is caught and thrown up again
//   (GROUND_TRUTH: ken into a kenflip, tama caught and rethrown, ken caught), and the kenflip button can then
//   flip it again (juggle late kenflip).
// - The grip button: while it hangs, the next grip round (ken grip, sara grip, tama grip). Sara grip holds
//   the sarado like a pen, spike down: centred catches in the base cup, forward the big cup, back the small.
//   With something in the air it changes hands (a swap): let go of the ken and catch the tama, and the ken
//   lands on it by the stick (lighthouse, airplane, lunar), or let go of the tama and catch the ken. Tapped
//   on a cup it tosses the ken onto the tama; tapped on a lighthouse, lunar or airplane it trades back to
//   the ken (trade spike). Held on a cup or stall it puts it down and keeps the line's points.
// - In tama grip the ken flies: toss for a lighthouse (then hold it up with the stick), stick forward
//   for an airplane, and toss again from a lighthouse to fall in. Stick left or right pulls the ken up to
//   lunar (lying on its side across the tama, held up with the stick like a lighthouse); toss from lunar
//   and it turns in onto the spike. The kenflip button turns the ken a whole turn more: from hanging a
//   1 turn lighthouse or airplane, from a stall back onto it (lighthouse flip, lunar flip, jumping stick).
// - One trick at a time is called out (CALLS) with how it's done; landing it pays three more points.
//
// Units: metres, seconds; turns of the flying part counted in whole turns. The hand's frame: R across
// (your right), U up, F forward (away from you), so U x R = F: a turn's axes x, y, z have x x y = -z written in it.
// It is your right hand, and it holds the ken's handle at 0.

export const STRING = 0.40;                       // from the tie on the ken to the tama
export const TIE = 0.05;                          // the string is tied at the sarado, 5 cm up the ken
const G = 9.8;
export const TURN = 0.2;                          // seconds for the wrist to bring another cup up
const READY = 0.75;                               // how far round the ken has to be when the tama lands
export const FLIP = 0.25;                          // seconds for a kenflip
const FLIP_TOL = 0.12;                            // turns of flip still to go that a catch forgives
const BUFFER = 0.15;                              // seconds: a toss pressed this early is kept for the landing
const SETTLE = 0.9;                               // seconds a lighthouse has to stand before it counts
const HOLD_DOWN = 0.45;                           // seconds the grip button is held on a cup or stall to put it down
const JUGGLE = 0.2;                               // how far over the cup a juggle throws the tama again
const LIFT = 0.16, HIGH = 0.34;                   // how far above where it sits a toss, or a high toss, sends it
const HANG_TOP = 0.28, HANG_HIGH = 0.40;          // how high a toss from hanging goes, in the hand's frame

// The ken's poses: where its own axes point in the hand's frame [R, U, F], where the tama sits in that cup or on
// the spike, in the ken's own frame (x along the sarado, big cup at -x; y up the handle to the spike), and `hold`,
// the point of the ken in the hand (the handle's end in ken grip, the sarado's middle in sara grip). `at` is that
// spot in the hand's frame, and its height is where it is caught.
// Small cup (Finn, 2026-12-21: "keep the same grip on it, same as base cup, and turn the wrist around, kind of like
// you're punching out a fist"): the forearm rolls the fist half a turn from big cup, about the forearm's own line
// (forward and to the left, from a right hand), so the spike ends up pointing left (GROUND_TRUTH: small cup's spike
// points to the left) with the small cup up. It used to roll about the ken's own barrel, spike still forward.
export const FOREARM = [-Math.SQRT1_2, 0, Math.SQRT1_2];   // the forearm's line in the hand's frame, the axis the fist rolls on
export const POSES = {
  big:   { x: [0, -1, 0], y: [0, 0, 1], z: [1, 0, 0], local: [-0.078, TIE, 0], name: 'Big cup', grip: 'ken' },
  small: { x: [0, 1, 0], y: [-1, 0, 0], z: [0, 0, -1], local: [0.078, TIE, 0], name: 'Small cup', grip: 'ken', roll: true },
  spike: { x: [0, 0, 1], y: [0, 1, 0], z: [1, 0, 0], local: [0, 0.15, 0], name: 'Spike', grip: 'ken' },
  base:  { x: [0, 0, -1], y: [0, -1, 0], z: [1, 0, 0], local: [0, -0.124, 0], name: 'Base cup', grip: 'ken' },
  // Sara grip: the sarado held like a pen, spike down (GROUND_TRUTH), the base cup up; the wrist tips forward for
  // the big cup and back for the small one.
  sbase:  { x: [0, 0, 1], y: [0, -1, 0], z: [-1, 0, 0], local: [0, -0.124, 0], name: 'Sara base cup', grip: 'sara' },
  sbig:   { x: [0, -1, 0], y: [0, 0, -1], z: [-1, 0, 0], local: [-0.078, TIE, 0], name: 'Sara big cup', grip: 'sara' },
  ssmall: { x: [0, 1, 0], y: [0, 0, 1], z: [-1, 0, 0], local: [0.078, TIE, 0], name: 'Sara small cup', grip: 'sara' },
};
for (const p of Object.values(POSES)) {
  p.hold = p.grip === 'sara' ? [0, TIE, 0] : [0, 0, 0];
  p.at = [0, 1, 2].map(i => p.x[i] * (p.local[0] - p.hold[0]) + p.y[i] * (p.local[1] - p.hold[1]) + p.z[i] * (p.local[2] - p.hold[2]));
}
// In tama grip the ken flies over the held tama; these are how far above it the ken's hand end comes to
// rest (base cup on the tama for a lighthouse, spike in the hole, upside down, for an airplane), and the
// turns it has to have made.
export const KEN_SPOTS = {
  lighthouse: { at: 0.124, hole: 0, tol: 0.13 },
  airplane:   { at: 0.15, hole: 0.5, tol: 0.16 },
  lunar:      { at: 0.03, hole: 0.25, tol: 0.14 },
};
const MAX_FLIPS = 2;                              // turns a flight can hold: a double kenflip (more after a juggle)

// The stick, as a wrist: which cup it brings up, in ken grip and in sara grip.
export const poseOf = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? 'big'
  : Math.abs(y) >= Math.abs(x) ? (y < 0 ? 'spike' : 'base') : (x < 0 ? 'small' : 'big');
export const saraPoseOf = (x, y) => Math.abs(y) < 0.5 || Math.abs(x) > Math.abs(y) ? 'sbase' : y > 0 ? 'sbig' : 'ssmall';

export const STATES = {
  ken_grip:  { name: 'Ken grip', grip: 'ken' },
  on_big:    { name: 'Big cup', grip: 'ken', pose: 'big' },
  on_small:  { name: 'Small cup', grip: 'ken', pose: 'small' },
  on_base:   { name: 'Base cup', grip: 'ken', pose: 'base' },
  spiked:    { name: 'Spike', grip: 'ken', pose: 'spike' },
  sara_grip: { name: 'Sara grip', grip: 'sara' },
  on_sbase:  { name: 'Sara base cup', grip: 'sara', pose: 'sbase' },
  on_sbig:   { name: 'Sara big cup', grip: 'sara', pose: 'sbig' },
  on_ssmall: { name: 'Sara small cup', grip: 'sara', pose: 'ssmall' },
  tama_grip: { name: 'Tama grip', grip: 'tama' },
  lh_st:     { name: 'Lighthouse', grip: 'tama', spot: 'lighthouse', balance: true },
  planed:    { name: 'Airplane', grip: 'tama', spot: 'airplane' },
  lunar_st:  { name: 'Lunar', grip: 'tama', spot: 'lunar', balance: true },
};
const ON = { big: 'on_big', small: 'on_small', base: 'on_base', spike: 'spiked', sbase: 'on_sbase', sbig: 'on_sbig', ssmall: 'on_ssmall' };
export const HANG = { ken: TIE - STRING, sara: -STRING, tama: -STRING - TIE };   // where the hanging part sits in each grip
const HANGING = { ken: 'ken_grip', sara: 'sara_grip', tama: 'tama_grip' };
const NEXT_GRIP = { ken: 'sara', sara: 'tama', tama: 'ken' };        // △ while it hangs: the next grip round
const REST_POSE = { ken: 'big', sara: 'sbase' };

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
  // Flips of the ken over the held tama, back to the stall they started from (the kenflip button in tama grip).
  lh_flip:        { name: 'Lighthouse flip', from: 'lh_st', to: 'lh_st' },
  lunar_flip:     { name: 'Lunar flip', from: 'lunar_st', to: 'lunar_st' },
  jumping_stick:  { name: 'Jumping stick', from: 'planed', to: 'planed' },
};
for (const [id, m] of Object.entries(MOVES)) m.id = id;
const GOAL_OF = { on_big: 'big_cup', on_small: 'small_cup', on_base: 'base_cup', spiked: 'spike', on_sbase: 'sara', on_sbig: 'sara', on_ssmall: 'sara' };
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
  ['sara', 'A catch in sara grip'], ['swap', 'Swap (let go of the ken, catch the tama)'], ['trade', 'Trade spike'],
  ['juggle', 'Juggle'], ['juggle2', 'Two juggles in one go'], ['whirlwind', 'Whirlwind'], ['lunar_flip', 'Lunar flip'],
  ['jumping_stick', 'Jumping stick'],
];
// The first kendama game's eight tricks, for saves that counted those in order.
export const OLD_TRICKS = ['big_cup', 'small_cup', 'base_cup', 'spike', 'airplane', 'lighthouse', 'world', null];

// Tricks to call out while you sesh (Finn, 2026-12-21: "make it a little more seshable"): one at a time, from
// the grip you're in, with how it's done. {toss} {flip} {grip} are the buttons and {L} {R} {F} {B} the stick's
// ways, which activities.js names for keys, a pad or a touch screen. Landing the one called pays 3 more points.
export const CALLS = [
  { name: 'Small cup', grip: 'ken', how: '{toss} and stick {L}' },
  { name: 'Base cup', grip: 'ken', how: '{toss} and stick {F}' },
  { name: 'Spike', grip: 'ken', how: '{toss} and stick {B}' },
  { name: 'Moshikame', grip: 'ken', how: 'big cup, then base cup, then big cup... {toss} as each lands' },
  { name: 'Kenflip big cup', grip: 'ken', how: '{flip}' },
  { name: 'Kenflip spike', grip: 'ken', how: '{flip} and stick {B}' },
  { name: 'Juggle big cup', grip: 'ken', how: '{flip}, then {toss} while the ken turns' },
  { name: 'Juggle spike', grip: 'ken', how: '{flip}, {toss} while the ken turns, stick {B}' },
  { name: 'Earth turn', grip: 'ken', how: 'on the spike, {toss}' },
  { name: 'Whirlwind', grip: 'ken', how: 'on the spike, {flip} with the stick {B}' },
  { name: 'Swap lighthouse', grip: 'ken', how: '{toss}, then {grip} while it is up' },
  { name: 'Swap airplane', grip: 'ken', how: '{toss}, then {grip} while it is up, stick {F}' },
  { name: 'Toss lighthouse', grip: 'ken', how: 'from a cup, tap {grip}' },
  { name: 'Sara base cup', grip: 'sara', how: '{toss}' },
  { name: 'Sara big cup', grip: 'sara', how: '{toss} and stick {F}' },
  { name: 'Sara small cup', grip: 'sara', how: '{toss} and stick {B}' },
  { name: 'Kenflip sara base cup', grip: 'sara', how: '{flip}' },
  { name: 'Lighthouse', grip: 'tama', how: '{toss}, then hold it up with the stick' },
  { name: 'Airplane', grip: 'tama', how: '{toss} and stick {F}' },
  { name: 'Lunar', grip: 'tama', how: '{toss} and stick {L} or {R}' },
  { name: 'Fall in', grip: 'tama', how: 'from a lighthouse, {toss}' },
  { name: 'Lunar, in', grip: 'tama', how: 'from a lunar, {toss}' },
  { name: '1 turn lighthouse', grip: 'tama', how: '{flip}' },
  { name: '1 turn airplane', grip: 'tama', how: '{flip} and stick {F}' },
  { name: 'Lunar flip', grip: 'tama', how: 'from a lunar, {flip}' },
  { name: 'Lighthouse flip', grip: 'tama', how: 'from a lighthouse, {flip}' },
  { name: 'Jumping stick', grip: 'tama', how: 'from an airplane, {flip}' },
  { name: 'Trade spike', grip: 'tama', how: 'from a lighthouse, tap {grip} with the stick {B}' },
  { name: 'Swap spike', grip: 'tama', how: '{toss}, then {grip} while the ken is up, stick {B}' },
];

const wrap = t => t - Math.round(t);              // turns, to the nearest whole: -0.5 to 0.5

export function createKendama({ rand = Math.random } = {}) {
  const k = {
    state: 'ken_grip', phase: 'rest',             // rest | fly | drop
    t: 0, swing: 0.25, swingV: 0,                 // swing: the hanging part's pendulum angle, radians
    y: HANG.ken, vy: 0, tilt: 0, spin: 0, tilt0: 0, // the part that flies: height in the hand's frame, turns
    pose: 'big', prev: 'big', poseT: 1,           // ken or sara grip: the cup up, the one before, how far round (0 to 1)
    flip: 0, flipT: 0, flips: 0, flipsSince: 0,   // kenflips: turns still to go, turns done this flight, since the last juggle
    juggles: 0,                                   // juggles this flight: the tama caught and thrown again while the ken turns
    swap: null,                                   // this flight changed hands: 'swap' or 'toss' (to the tama), 'catch' or 'trade' (to the ken)
    base: 0, turnBy: 0, turned: 0, turns: 0,      // tama grip: the turns the ken starts from, turns over in the air, done so far, extra whole turns
    score: 0,                                     // the line's points: a move each, more for flips, juggles, swaps and new moves
    from: null, kenMove: null, queued: -1,
    lean: 0, leanV: 0, steady: 0,                 // lighthouse balance
    altT: 0, altArmed: false, altUsed: false,     // the grip button: how long it has been held, and what a release would do
    line: [], names: [], mosh: 0, wasToss: true, wasFlip: true, wasAlt: true, call: null,
  };
  const grip = () => STATES[k.state].grip;
  const held = () => grip() === 'tama' ? 'tama' : 'ken';   // which part is in the hand
  const hanging = () => k.state === HANGING[grip()];
  // Where the flying part is caught: the cup up now, or in tama grip the spot the move goes to.
  k.contact = () => held() === 'ken' ? POSES[k.pose].at[1] : KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].at;
  // Seconds until the flying part comes down to where it is caught.
  k.timeLeft = () => (k.vy + Math.sqrt(Math.max(0, k.vy * k.vy + 2 * G * (k.y - k.contact())))) / G;
  // What would happen if it landed now: { ok, why }.
  k.judge = () => {
    if (held() === 'tama') {
      const s = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot];
      return Math.abs(wrap(k.tilt - s.hole)) > s.tol ? { ok: false, why: 'came in crooked' } : { ok: true };
    }
    if (k.poseT < READY) return { ok: false, why: 'the ken was still turning' };
    if (k.flip > FLIP_TOL) return { ok: false, why: 'the flip was not round' };
    if (k.pose === 'spike' && Math.abs(wrap(k.tilt)) > 0.13) return { ok: false, why: k.spin ? 'the hole was not round' : 'it was still swinging' };
    return { ok: true };
  };
  // The trick to try next: one for the grip you're in, not the one just called.
  k.nextCall = () => {
    const pool = CALLS.filter(c => c.grip === grip() && c.name !== k.call?.name);
    k.call = pool[Math.floor(rand() * pool.length)] ?? null;
  };
  k.nextCall();

  function setPose(p) {
    if (p === k.pose) return;
    k.poseT = p === k.prev ? 1 - k.poseT : 0;     // turning back the way it came is quicker
    k.prev = k.pose; k.pose = p;
  }
  function endLine(ev, clean) {
    if (k.line.length) ev.push({ type: 'lineEnd', moves: k.line.length, clean, line: k.line.slice(), names: k.names.slice(), score: k.score, kinds: new Set(k.line).size });
    k.line = []; k.names = []; k.mosh = 0; k.score = 0;
  }
  function clearFlight() {
    k.flip = 0; k.flipT = 0; k.flips = 0; k.flipsSince = 0; k.juggles = 0; k.swap = null;
    k.base = 0; k.turnBy = 0; k.turned = 0; k.turns = 0; k.queued = -1;
  }
  function drop(ev, why) {
    ev.push({ type: 'miss', why });
    endLine(ev, false);
    k.phase = 'drop'; k.t = 0;
    clearFlight();
    k.state = HANGING[grip()];
    k.y = HANG[grip()];
    k.swing = 0.35 * (rand() < 0.5 ? -1 : 1); k.swingV = 0;
    k.lean = k.leanV = 0;
  }
  const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  function land(ev) {
    const to = held() === 'ken' ? ON[k.pose] : MOVES[k.kenMove].to, m = moveFor(k.from, to), dest = STATES[to].name.toLowerCase();
    const hole = KEN_SPOTS[STATES[to].spot]?.hole ?? 0;
    k.state = to; k.phase = 'rest'; k.y = k.contact(); k.vy = 0; k.tilt = Math.round(k.tilt - hole) + hole;
    k.flip = 0; k.flipT = 0;
    // The name: what changed hands, juggles, kenflips (from the spike back onto it, a whirlwind), turns of the ken in tama grip.
    let name = m.name, id = m.id, goal = m.goal ?? m.id;
    const goals = [];
    if (k.swap) {
      name = `${{ swap: 'Swap', toss: 'Toss', catch: 'Swap', trade: 'Trade' }[k.swap]} ${dest}`; id = slug(name);
      if (held() === 'tama') goals.push('swap'); else if (to === 'spiked') goals.push('trade');
    } else if (k.juggles) {
      name = `${k.juggles > 1 ? `${k.juggles} juggle` : 'Juggle'} ${dest}`; id = slug(name);
      goals.push('juggle'); if (k.juggles > 1) goals.push('juggle2');
    } else if (k.flips && k.from === 'spiked' && to === 'spiked') {
      name = k.flips > 1 ? 'Double whirlwind' : 'Whirlwind'; id = 'whirlwind'; goal = 'whirlwind';
    } else if (k.flips) name = `${k.flips > 1 ? 'Double kenflip' : 'Kenflip'} ${m.name.toLowerCase()}`;
    else if (k.turns) {
      name = m.from === m.to ? (k.turns > 1 ? `Double ${m.name.toLowerCase()}` : m.name) : `${k.turns} turn ${m.name.toLowerCase()}`;
      if (k.turns > 1 || m.from !== m.to) id = slug(name);
    }
    if (k.flips) goals.push('kenflip');
    if (k.flips > 1) goals.push('double');
    // Freestyle: a point a move, two more for each kenflip or turn, three a juggle, two a swap, one more for a move not yet in this line.
    let pts = 1 + 2 * (k.flips + k.turns) + 3 * k.juggles + (k.swap ? 2 : 0) + (k.line.includes(id) ? 0 : 1);
    const called = k.call && k.call.name === name;
    if (called) pts += 3;
    k.score += pts;
    k.line.push(id); k.names.push(name);
    const e = { type: 'land', move: id, name, goal, goals, flips: k.flips, juggles: k.juggles, swap: k.swap, spot: k.pose, score: k.score, pts, kinds: new Set(k.line).size, called };
    if (called || (k.call && k.call.grip !== grip())) k.nextCall();
    if (STATES[to].balance) { k.queued = -1; k.steady = 0; k.lean = (rand() - 0.5) * 0.08; k.leanV = 0; k.pending = e; }
    else ev.push(e);
    if (m.id === 'moshikame' || m.id === 'moshikame_back') { if (id === m.id) { k.mosh++; ev.push({ type: 'mosh', n: k.mosh }); } else k.mosh = 0; } else k.mosh = 0;
    for (const l of LINES) if (k.line.length >= l.steps.length && l.steps.every((s, i) => k.line[k.line.length - l.steps.length + i] === s)) ev.push({ type: 'line', id: l.id, name: l.name });
    k.flips = 0; k.juggles = 0; k.swap = null; k.turns = 0;
  }
  // Sends the flying part up. high: the kenflip button (a kenflip in ken or sara grip, a turn of the ken in tama grip).
  function toss(ev, input, high) {
    k.from = k.state;
    clearFlight();
    let apex;
    if (held() === 'ken') {
      apex = hanging() ? (high ? HANG_HIGH : HANG_TOP) : Math.min(0.42, k.y + (high ? HIGH : LIFT));
      k.tilt0 = hanging() ? k.swing / Math.PI : (rand() - 0.5) * 0.03;
      if (high) k.flip = 1;
    } else {
      k.kenMove = tamaMove(input, high);
      apex = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].at + (high ? 0.22 : 0.10);
      k.tilt0 = STATES[k.state].balance ? k.lean / (2 * Math.PI) : k.swing / Math.PI;
      // Where the ken's turn starts (a quarter for lunar, its side down), and how far it turns over in the air.
      k.base = KEN_SPOTS[STATES[k.state].spot]?.hole ?? 0;
      k.turns = high ? 1 : 0;
      k.turnBy = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot].hole - k.base + k.turns;
    }
    k.vy = Math.sqrt(2 * G * Math.max(0.02, apex - k.y));
    k.up = k.vy / G;
    // Off the spike the tama spins once, timed to come round as it comes back down: an earth turn.
    k.spin = k.state === 'spiked' ? G / (2 * k.vy) : 0;
    k.tilt = k.base + k.tilt0;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'pop', from: k.state, high });
  }
  // The grip button with something in the air, or tapped on a stall: let go of what's held and catch the other part.
  // Ken to tama (a swap; from a cup at rest, a toss): the ken goes up and comes down on the tama by the stick, as a
  // toss from tama grip does. Tama to ken (a swap; from a stall at rest, a trade): the tama goes up off the ken
  // and comes down on whatever the wrist brings up. The hand moves to the part it catches (activities.js eases it).
  function swapHands(ev, input, atRest) {
    const was = k.state, wasY = k.y, toTama = held() === 'ken';
    if (atRest) { k.from = was; clearFlight(); }
    k.flip = 0; k.flipT = 0; k.flips = 0; k.flipsSince = 0; k.juggles = 0; k.spin = 0; k.queued = -1;
    let apex;
    if (toTama) {
      k.swap = atRest ? 'toss' : 'swap';
      k.state = 'tama_grip';
      k.kenMove = tamaMove(input, false);
      const s = KEN_SPOTS[STATES[MOVES[k.kenMove].to].spot];
      k.y = -Math.max(0.04, wasY); apex = s.at + 0.12;   // the ken starts where it was, below the tama now in hand
      k.base = 0; k.turnBy = s.hole; k.turned = 0; k.turns = 0;
    } else {
      k.swap = atRest ? 'trade' : 'catch';
      k.state = 'ken_grip';
      const want = poseOf(input.x, input.y);
      k.prev = 'big'; k.pose = want; k.poseT = want === 'big' ? 1 : 0.4;
      k.y = -Math.max(0.06, wasY); apex = 0.27;
      k.base = 0; k.turnBy = 0; k.turned = 0; k.turns = 0;
    }
    k.tilt0 = (rand() - 0.5) * 0.03; k.tilt = k.tilt0;
    k.vy = Math.sqrt(2 * G * Math.max(0.02, apex - k.y));
    k.up = k.vy / G;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'swap', to: toTama ? 'tama' : 'ken', from: was, held: wasY, atRest });
  }

  // In tama grip, what a toss does: from a lighthouse it falls in, from lunar it turns in; from hanging,
  // stick forward is an airplane, left or right a pull-up to lunar, else a lighthouse. The kenflip button
  // flips the ken a whole turn back onto the stall it is on (lighthouse flip, lunar flip, jumping stick),
  // or from hanging adds a turn to the pull-up.
  function tamaMove(input, high) {
    const flipOf = { lh_st: 'lh_flip', lunar_st: 'lunar_flip', planed: 'jumping_stick' };
    if (high && flipOf[k.state]) return flipOf[k.state];
    if (k.state === 'lh_st') return 'fall_in';
    if (k.state === 'lunar_st') return 'lunar_in';
    return input.y > 0.5 ? 'airplane' : Math.abs(input.x) > 0.5 ? 'lunar' : 'lighthouse';
  }
  // One frame. input: { x, y: the stick, -1..1; toss, flip, alt: the three buttons, held }.
  k.step = (dt, input) => {
    const ev = [], pressT = input.toss && !k.wasToss, pressF = input.flip && !k.wasFlip, alt = input.alt && !k.wasAlt, altUp = !input.alt && k.wasAlt;
    k.wasToss = input.toss; k.wasFlip = input.flip; k.wasAlt = input.alt;
    if (alt) { k.altT = 0; k.altUsed = false; k.altArmed = false; }
    if (input.alt) k.altT += dt;
    k.t += dt;
    const g = grip(), want = g === 'sara' ? saraPoseOf(input.x, input.y) : poseOf(input.x, input.y);
    k.aim = g !== 'tama' ? want : hanging() ? { airplane: 'airplane', lunar: 'lunar', lighthouse: 'lighthouse' }[tamaMove(input, false)] : null;
    // The wrist: turns the ken whenever the tama is not sitting on it.
    if (g !== 'tama' && (hanging() || k.phase === 'fly')) setPose(want);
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
        if (k.steady >= SETTLE) { const e = k.pending ?? { type: 'land', move: 'lighthouse', name: 'Lighthouse', goal: 'lighthouse', goals: [], flips: 0, score: k.score, kinds: new Set(k.line).size }; k.pending = null; ev.push(e); }
        return ev;                                 // nothing more until it stands
      }
    }

    if (k.phase === 'drop') {
      if (k.t > 0.5) k.phase = 'rest';
      return ev;
    }
    if (k.phase === 'rest') {
      if (hanging()) {
        // The grip button while it hangs: the next grip round (ken, sara, tama).
        if (alt) {
          const ng = NEXT_GRIP[g];
          k.state = HANGING[ng]; k.swing = 0.12; k.swingV = 0; k.y = HANG[ng];
          if (ng !== 'tama') { k.prev = k.pose; k.pose = REST_POSE[ng]; k.poseT = 0; }
          k.altUsed = true; k.nextCall();
          ev.push({ type: 'grip', state: k.state });
          return ev;
        }
      } else {
        // On a cup, the spike or a stall: tapped, it changes hands; held, it puts it down and keeps the line.
        if (alt) k.altArmed = true;
        if (input.alt && k.altArmed && !k.altUsed && k.altT >= HOLD_DOWN) {
          k.altUsed = true;
          endLine(ev, true); k.state = HANGING[grip()]; k.swing = 0.08; k.swingV = 0; k.y = HANG[grip()];
          ev.push({ type: 'reset', state: k.state });
          return ev;
        }
        if (altUp && k.altArmed && !k.altUsed) { k.altUsed = true; swapHands(ev, input, true); return ev; }
        if (input.alt) return ev;                  // waiting to see whether it's a tap or a hold
      }
      if (pressT || pressF || k.queued >= 0) { const high = pressF || k.queued === 1; toss(ev, input, high); }
      return ev;
    }
    // In the air.
    const left = k.timeLeft();
    // The grip button: change hands.
    if (alt && left > 0.12) { k.altUsed = true; swapHands(ev, input, false); return ev; }
    if (held() === 'ken') {
      // A juggle: with the ken turning (a kenflip since the last juggle), the toss button catches the tama and throws it up again.
      if (pressT && (k.flip > 0 || k.flipsSince > 0) && left > BUFFER) {
        k.juggles++; k.flipsSince = 0;
        const apex = Math.max(k.y, k.contact()) + JUGGLE;
        k.vy = Math.sqrt(2 * G * Math.max(0.02, apex - k.y)); k.up = k.vy / G;
        k.t = 0; k.tilt0 = (rand() - 0.5) * 0.03; k.spin = 0;
        ev.push({ type: 'juggle', n: k.juggles });
      } else {
        // Another flip only while the flight holds it: two at most (two more after each juggle), and time to get round before the catch.
        if (pressF && k.flips + Math.ceil(k.flip - 1e-6) < MAX_FLIPS * (1 + k.juggles) && left > (k.flip + 1 - FLIP_TOL) * FLIP) k.flip += 1;
        if ((pressT || pressF) && left < BUFFER) k.queued = pressF ? 1 : 0;
      }
    } else {
      // Tama grip: the kenflip button adds a turn of the ken while there's time to get it round.
      if (pressF && k.turns < 2 && left > 0.3) { k.turns++; k.turnBy++; }
      else if ((pressT || pressF) && left < BUFFER) k.queued = pressF ? 1 : 0;
      const rem = k.turnBy - k.turned;
      if (rem) { const rate = Math.max(Math.abs(k.turnBy) / Math.max(0.05, k.up), Math.abs(rem) / Math.max(0.05, left - 0.08)); k.turned += Math.sign(rem) * Math.min(Math.abs(rem), rate * dt); }
    }
    if (k.flip > 0) { const d = Math.min(k.flip, dt / FLIP); k.flip -= d; k.flipT += d; if (k.flipT >= 1 - 1e-9) { k.flipT = 0; k.flips++; k.flipsSince++; } }
    const y0 = k.y;
    k.vy -= G * dt; k.y += k.vy * dt;
    k.tilt = k.spin ? k.tilt0 + k.spin * k.t : k.base + k.tilt0 * (1 + 1.5 * k.t) + (held() === 'tama' ? k.turned : 0);
    const c = k.contact();
    if (k.vy < 0 && y0 >= c && k.y < c) {
      if (k.flip > 0 && k.flip <= FLIP_TOL) { k.flip = 0; k.flipT = 0; k.flips++; k.flipsSince++; }   // the last of a flip, snapped round
      const j = k.judge();
      if (j.ok) land(ev); else drop(ev, j.why);
      if (!j.ok) k.queued = -1;
    }
    return ev;
  };
  return k;
}
