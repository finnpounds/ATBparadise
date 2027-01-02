// Downhill longboarding, how the board rides (Finn, 2026-12-26, who was sponsored for it: "nice handling dynamics that let you express the satisfying
// sensations of the activity with intuitive controls"; "180's, glove down and hands up slides"; "checks and 180's"). Its own model: nothing here is the bike's.
// No rendering, nothing from the rest of the game: boardhill.js is the road, boarding.js draws it. docs/longboard.md says which numbers have a source.
//
// The board is a deck on two trucks. Leaning the deck steers both axles (tan steer = tan pivot angle x sin lean, the lean-steer law of a reverse kingpin
// truck). Each axle's wheels push only along the axle: rolling, that is the cornering force, up to what the urethane grips; dragged sideways past the peak,
// the push falls to what sliding urethane gives. So the one law makes a carve, a drift, a slide square across the road that only brakes, and the kick when
// it hooks back up. The rider adds a twist through the feet (the slide stick), a tuck, a foot on the road, and has to stay over the board.
// Metres, seconds, radians. A heading h points along (sin h, cos h) in x, z and grows to the left. + is left for lean, slide and side.
import { FALLS, bounceOff } from './tumble.js';
import { HALF, SHOULDER, START } from './boardhill.js';
import { changes } from './boardparts.js';

const SOFT = 1.06;   // the front wheels' peak slip over the rear's
const G = 9.81, RHO = 1.2, D = Math.PI / 180, H = 1 / 480;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// Two sets of wheels. What is from makers' and shops' guides: round lips and a stone-ground skin break away early and smoothly, square lips and a fresh
// skin hold more and let go late; softer holds more; a freeride wheel is about 70 mm and 80a, a downhill one 70 to 80 mm and 76a to 80a.
// Finn, 2026-12-26, after riding the first numbers (0.80 and 1.02 g): "more grip on the wheels". So 0.92 and 1.14.
// Finn, 2026-12-27, sent his feel dials from the Comet Cruiser: "Wheel grip 140%, Slide bite 130%, Bring-back 130%, Staying on 145%, Lean quickness 60%,
// Truck stability 135%". Those are the standard now, on every wheel and board: grip here is 1.4 times what it was, slide 1.3 times. (He rode only the
// cruiser's wheels with them; that the others want the same is a guess. 1.6 g on a race wheel is more than any real urethane holds.)
// The numbers are guesses fitted to that: grip and slide are g, peak is the slip angle where grip is all used, ease is how many m/s of sideways slip
// it takes to fall from grip to slide (small: it lets go, and hooks up, all at once).
// (every grip went up by 4% on 2026-12-31, Finn: "the wheels should have just a touch more grip", and of the throws that brought, "maybe then change the tolerance for getting thrown". What they hold sliding did not.)
export const WHEELS = {
  freeride: { name: 'Freeride', says: '70 mm, 80a, round lips, stone-ground. Lets go early and gently, slides far.', grip: 1.34, slide: 0.73, peak: 8 * D, ease: 2.4 },
  // The other boards' wheels. Sizes are the common ones; the numbers are guesses: a soft 78a cruiser wheel grips and drifts, a small hard park wheel
  // lets go easily on asphalt, rolls slower and rattles.
  cruiser: { name: 'Cruiser', says: '65 mm, 78a. Soft and grippy, rolls over anything, drifts more than it slides.', grip: 1.25, slide: 0.78, peak: 8 * D, ease: 1.7 },
  park: { name: 'Park', says: '54 mm, 99a. Small and hard: quick to push, easy to powerslide, slow on rough road.', grip: 0.90, slide: 0.52, peak: 9 * D, ease: 2.8, roll: 0.022 },
  mountain: { name: 'Mountain', says: '8 inch tires with air in them. Roll over anything, hold on dirt, drift on grass.', grip: 1.12, slide: 0.70, peak: 9 * D, ease: 2.6, roll: 0.017 },      // (all guesses)
  race: { name: 'Race', says: '73 mm, 76a, square lips, fresh skin. Holds hard, lets go late and all at once, stops you fast.', grip: 1.66, slide: 0.99, peak: 5.5 * D, ease: 0.9 },
};

export const BOARD = {
  mass: 84,                      // kg, rider and board
  wheelbase: 0.686,              // m: Finn, 2026-12-26, "probably 27\" wheelbase"
  front: 46 * D, rear: 46 * D,   // the trucks' pivot angles. Finn, 2026-12-26: "split angle but likely 46/46 split", Caliber 44s or Paris 50s. Both can be turned in the menu.
  leanMax: 0.40,                 // rad the deck tips before the bushings stop it (guess)
  yaw: 3.2,                      // kg m2: the board and the legs that turn with it (guess)
  roll: 0.010,                   // rolling drag of big soft urethane on asphalt (guess; a road bike tyre is about 0.005. It was 0.013 until Finn rode it: "it feels too slow")
  // Drag area, m2 (guesses between two figures: a skier upright in a race suit measured 0.41 in a wind tunnel, and the 91 mph record on an 18% hill needs under 0.2).
  // Finn, 2026-12-26, having ridden it: "it feels too slow". The tuck was 0.24 and standing 0.62; a good tuck in leathers is nearer the record's figure than the skier's.
  air: { tuck: 0.19, stand: 0.56, glove: 0.38 },
  twist: 170,                    // N m the rider can put through the feet (guess)
  reach: 96 * D,                 // the slide stick right over: square across the road, and a touch more
  foot: 0.27,                    // g a dragged sole takes off (guess)
  // m/s a push gives; the speed (28 mph) up to which it gives most of it, fading past that (pushed). 3.0 until Finn, 2026-12-31: "you should be able to push like way more"
  push: 3.4, pushTop: 12.5,       // (before that 2.18 and 17 mph until Finn, 2026-12-29: "make it so you can push even harder in the game, up to a much higher speed"; 1.5 in 0.62 s until 2026-12-28: the same speed held down, in longer pushes; 1.15 and 15 mph until Finn found it slow)
  wobble: 3.4,                   // Hz
  loose: 32.4, rear0: 46 * D,      // m/s where stood-up trucks begin to wobble (see LOOSE), with the rear truck at this angle
  pop: 0.2,                      // m an ollie lifts the wheels (Finn, 2026-12-28: "option to ollie and manual on longboard"; none until then). Off a flat deck with no tail: a guess
  tricks: false,                 // no flips or shove-its: it is not up long enough
  spin: 0,                       // rad/s you can turn in the air
  // rad/s: the fastest the lean stick right over will turn your way (60 degrees a second). The stick asks for a sideways g, which at low speed is a far
  // faster turn for the same thumb: measured 2026-12-28, the stick eight tenths over was 22 degrees a second at 29 mph and, held there through a slide,
  // 90 to 117 a second once the slide had you down to 9 mph, winding tighter as you slowed. Finn, a fourth time: "longboarding feels too twitchy". Under
  // about 18 mph the stick is now a rate of turn, the same thumb the same turn; over it nothing changes. (A guess: the tightest hairpin wants 44.)
  round: 1.2,                    // (1.05, 60 degrees a second, until Finn, 2026-12-31: "it should like turn you more")
  swing: 1.05,                   // rad/s: the fastest a hook-up may swing you (HOOK). It was `round` itself until that went up; hook-ups stay as calm as they were
};

// The other boards (Finn, 2026-12-26: "having a comet cruiser and being able to ollie and stuff would be super chill"; "maybe a little park board and
// skate 3 esque controls for some bits"). Each is BOARD with these changed.
// Comet's page for the Cruiser: 33 inches, a wheelbase "six inches longer than common boards" (so about 20), split-angle wedges, a kicktail made for
// kick-turns: ollies and kickflips "have been done on it". The angles, and everything about how it rides, are guesses.
// The park board is the common popsicle: 32 inches, 14.25 inch wheelbase. Ollie heights: a simulated best ollie on a popsicle lifts the board 0.88 m and a
// longboard 31% less (Heinen and others, Sports Engineering 2023); what a good skater does every time is far under that, so 0.5 m and 0.3 m were the first guesses. Finn, 2026-12-27: "ollies should be higher on all boards too": 0.8 m and 0.5 m, with the stick pulled right back.
export const BOARDS = {
  downhill: { name: 'Downhill topmount', says: 'Finn\'s: 27 inch wheelbase, 46/46. Fast, steady, slides for ever. A low ollie, and a manual on either end.', wheels: ['freeride', 'race'] },
  cruiser: { name: 'Cruiser', says: '33 inches with a kicktail and soft wheels. Carves tight, pops a low ollie, steady into the 40s.', wheels: ['cruiser'],
    wheelbase: 0.51, front: 50 * D, rear: 35 * D, rear0: 35 * D, loose: 20.9, yaw: 2.3, twist: 150, tricks: true, pop: 0.50, spin: 5.2, pushTop: 11.6, round: 1.3, swing: 1.3 },
  park: { name: 'Park board', says: 'A 32 inch popsicle on small hard wheels. Pops highest, flips and spins easily, twitchy past 35 mph.', wheels: ['park'],
    wheelbase: 0.362, front: 48 * D, rear: 48 * D, rear0: 48 * D, leanMax: 0.30, loose: 16.2, yaw: 1.5, twist: 130, tricks: true, pop: 0.80, spin: 7.5, pushTop: 10.7, round: 2.4, swing: 2.4 },
  // The mountain board (Finn, 2026-12-31: "maybe put a mountain board in there or something"): `fat` tyres with air in them, so it rolls on anything but water
  // (boardground.js FAT), slower than the others on pavement and than a bike anywhere. Long and heavy, with straps. Every number a guess.
  mountain: { name: 'Mountain board', says: 'Air in its tires and straps for your feet: dirt, gravel and grass are all road to it. Slower than the others on pavement.', wheels: ['mountain'], fat: true,
    wheelbase: 0.94, front: 35 * D, rear: 35 * D, rear0: 35 * D, leanMax: 0.42, loose: 26, yaw: 4.2, twist: 210, tricks: false, pop: 0.45, spin: 4.2, slam: 8, push: 3.0, pushTop: 8.8, round: 1.5, swing: 1.2 },
};
// Off the pavement, to small hard wheels: [drag in m/s², more of it per m/s, the share of the wheels' grip left, the speed in m/s past which they stop dead
// and you do not]. Until 2026-12-31 everything was the grass's 4 + 0.3v with no pushing in it; Finn: "you should kind of like always be able to push". (Guesses.)
export const OFF = { grass: [2.4, 0.3, 0.35, 3.5], dirt: [1, 0.25, 0.5, 7], gravel: [1.7, 0.3, 0.4, 5], rock: [0.5, 0.1, 0.8, 9], wetsand: [1.5, 0.3, 0.4, 5], ice: [0.2, 0, 0.12, 9], sand: [3.2, 0.4, 0.35, 3.5], mud: [3.2, 0.4, 0.35, 3.5], water: [4, 0.3, 0.35, 3.5] };
const offAt = (b, hill) => OFF[hill.free && hill.surface?.(b.x, b.z)] ?? OFF.grass;
// What is left of a push at speed v, as a share: most of it up to pushTop, less and less past it, never nothing. In soft ground it fades out short of the
// speed that would throw you.
export const pushed = (v, top, off) => { const q = v / top; return (q < 1 ? 1 - 0.7 * q * q : 0.3 / q ** 4) * (off ? clamp((0.85 * off[3] - v) / 1.2, 0, 1) : 1); };
export const POP = { flip: 0.40, shove: 0.36 };   // s a kickflip or a shove-it takes to come round (guesses: a flip is caught at about the top of an ollie)

// One push, from stepping off the deck to stepping on again or swinging into the next, seconds. The foot is on the road from 0.14 s in (boardlook.js pushAt).
export const PUSH = 0.9;
// What the feel card turns: each a share of the standard, 1 as it came.
export const FEEL = { grip: 1, slide: 1, loose: 1, quick: 1, back: 1, catch: 1, drag: 1, pop: 1 };
// The slide stick as the thumb holds it: how far over it is, is how far round the board goes, a little under in the first half so a small move is a small
// drift (a third over, 20 degrees; half, 39; four fifths, 72; right over, square). Finn, 2026-12-27: "twitchy where it should be stable, and stable where
// I want it to be twitchy". Until then the first fifth of the stick was already a 30 degree slide at a full g, and the last two fifths all did the same
// thing. Returns `slide` for step(), which keeps its own curve for the keys and the computer rider. The power is a guess.
export const hips = stick => Math.sign(stick) * (1 - (1 - Math.min(1, Math.abs(stick)) ** 1.3) ** (1 / 1.6));
// R2 is the slide with no stick (Finn, 2026-12-27: "even a little r2 to slide could be nice, with slight presses working out to small slides"): how far
// it is pulled is how far round, the way you are leaning as it starts, or heelside if you are not. It stops short of square, so letting it snap back
// is never a 180: those are the stick's. st keeps the way it went ({ dir }) until the trigger is let go. Returns `slide` for step().
export function trigger(st, r2, lean, b) {
  const a = clamp((r2 - 0.06) / 0.94, 0, 1);
  if (!a) { st.dir = 0; return 0; }
  if (!st.dir) st.dir = Math.abs(lean) > 0.15 ? Math.sign(lean) : (b?.goofy ? -1 : 1) * (b && Math.cos(wrap(b.h - b.chi)) < 0 ? -1 : 1);
  return st.dir * (1 - (1 - (0.1 + 0.78 * a ** 1.2)) ** (1 / 1.6));      // from the first of its travel a drift of 12 degrees, 20 at a fifth, 42 at half, 84 right in (guesses)
}
// The right stick is your shoulders (Finn, 2026-12-31: "your left stick ... is kind of like your feet and hips. So you can sort of just like do chill little
// carves back and forth ... But then the right stick is like your shoulders ... you should be able to use the shoulders type stick to like, I don't know, do
// 180s"; of the stick and R2 both sliding, "a little bit of redundancy in the controls"). R2 is the slide. The shoulders, with it: turned the slide's way they
// bring the board on round, right over is a 180 you drive; turned back they hold it at less of an angle. Without it: turned the way you lean they wind you into
// the carve, which turns harder; thrown right over they still take the board round by themselves (the old flick 180), until the stick is nearly home again.
// st is trigger()'s. stick and r2s are in slide's sense. Returns { slide, round, shoulder } for step(). (THROWN and the sizes in step: guesses.)
const THROWN = 0.85;
export function shoulders(st, stick, r2s) {
  if (Math.abs(stick) > THROWN && !r2s) st.thrown = true; else if (Math.abs(stick) < 0.15 || r2s) st.thrown = false;
  if (r2s) return { slide: r2s, round: stick, shoulder: 0 };
  return st.thrown ? { slide: hips(stick), round: 0, shoulder: 0 } : { slide: 0, round: stick, shoulder: stick };      // (round with no slide: only read as R2 is let go, for whether a slide past square goes on round)
}
export const LOOSE = 32.4;       // m/s (72 mph: 24, times Finn's dial of 135%, 2026-12-27; it was 34 until Finn, 2026-12-26: "unstable at speed". A rider of his standing keeps the weight on the front truck, and what the shops say starts a wobble is weight too far back) where stood-up trucks begin to wobble; a full tuck is good for twice that (guess; 1.75 times until the hill was steepened). That is with a 46 degree rear truck: a lower one steers less for the same twitch of the deck, and the speed rises as the root of it (a guess at the size; the direction is what every downhill shop says of a split)

// A board of a kind with the parts on it that are yours (boardparts.js): { kit, W }, its numbers and its wheels'. As it came, they are the standard's own objects,
// so the menu's truck angles reach a board that is being ridden. Parts are shares of the standard: tune that, and they follow.
export function fitted(kind, setup, wheels) {
  const base = kind === 'downhill' ? BOARD : { ...BOARD, ...BOARDS[kind] }, c = changes(kind, setup), own = BOARDS[kind].wheels;
  const id = own.includes(wheels) ? wheels : own[0];
  if (!c) return { kit: base, W: WHEELS[id], id };
  const kit = { ...base, loose: base.loose * c.loose, snap: c.snap, pop: base.pop * c.pop, round: base.round * c.turn, swing: (base.swing ?? base.round) * Math.min(1, c.turn), wheelbase: c.wheelbase ?? base.wheelbase, front: c.front ? c.front * D : base.front, rear: c.rear ? c.rear * D : base.rear };
  const q = c.wheels, like = q ? q.like : id, S = WHEELS[like], roll = Math.max(0.0085, (S.roll ?? base.roll) * (q?.roll ?? 1) * c.roll);      // (nothing rolls for ever)
  return { kit, id: like, W: { ...S, ...(q && { name: `${q.brand} ${q.name}`, says: q.says, part: q.id }), grip: S.grip * (q?.grip ?? 1), slide: S.slide * (q?.slide ?? 1), ease: S.ease * (q?.ease ?? 1), roll } };
}

export function newBoard(hill, at = START - 14, v = 0, set = {}) {
  const p = hill.at(at), kind = BOARDS[set.board] ? set.board : 'downhill', F = fitted(kind, set.setup, set.wheels);
  return {
    x: p.x, z: p.z, y: p.y, h: p.h, vx: Math.sin(p.h) * v, vz: Math.cos(p.h) * v, r: 0, s: at, side: 0, v,
    lean: 0, leanV: 0, wob: 0, wobV: 0, tuck: 0, glove: 0, foot: 0, pushT: 0, unweight: 0, press: 0, pressT: 0, pressFar: 0,
    slideOn: false, out: false, most: 0, home: 0, round: false, stick: 0, dumped: 0, with: 0, base: 0, beta: 0, chi: p.h, turnRate: 0,
    ax: 0, az: 0, bx: 0, bz: 0, off: 0, shake: 0, grass: 0,
    axle: [{ a: 0, slip: 0, mu: 0, load: 0, steer: 0 }, { a: 0, slip: 0, mu: 0, load: 0, steer: 0 }],
    skid: null, fall: null, falls: 0, t: 0, clock: null, done: null, top: 0, slides: 0, longest: 0, steepest: 0, spins: 0,
    wheels: F.id, W: F.W, setup: set.setup ?? null, goofy: !!set.goofy, events: [],
    // Leaving the ground: how high the wheels are over the road, and what the board is doing up there.
    kind, kit: F.kit, alt: 0, vy: 0, air: false, crouch: 0, flip: 0, flipDir: 0, shove: 0, shoveDir: 0, tailFirst: false,
    airT: 0, peak: 0, turned: 0, trick: null, tricks: 0, landed: 0, knocked: new Set(), rail: null, across: false, acrossWay: 0, vyG: 0, gnd: 0,
  };
}
export const speed = b => Math.hypot(b.vx, b.vz);
// The deck's angle off the way it is going, taking whichever end leads: 0 rolling, 90 degrees square across. + is the leading end turned left.
export const angle = b => { const c = wrap(b.h - b.chi); return Math.cos(c) >= 0 ? c : wrap(c - Math.PI); };
export const switched = b => Math.cos(wrap(b.h - b.chi)) < 0;
// Heelside is the slide with your chest downhill: for a regular rider (left foot forward, facing right) that is the nose swung left.
export const heelside = b => (angle(b) > 0) !== (b.goofy !== switched(b));

const PIVOT = 0.07, ask0 = (i, sw) => clamp(i.lean, -1, 1) * (sw ? -1 : 1);   // how much of the feet's twist a press gives the lean stick (guess)
// How much of the slide stick has been let go of lately, counting this step.
const less0 = (b, i) => b.dumped + Math.max(0, b.stick - Math.abs(i.slide));

function fell(b, kind) {
  if (b.fall) return;
  b.fall = { kind, t: 0, v: speed(b) }; b.falls++;
  if (b.skid) b.skid = null;
  b.slideOn = b.out = b.round = false; b.bite = null; b.wob = b.wobV = 0; b.air = false; b.vy = 0; b.flipDir = b.shoveDir = 0; b.flip = b.shove = 0; b.trick = null;
  b.events.push({ fall: kind });
}

// i: { lean -1 to 1, tuck 0 to 1, slide -1 to 1, brake 0 to 1, push, press (-1 the tail, 1 the nose); and for boards with a tail: crouch 0 to 1, pop (the flick, once), flick and scoop -1 to 1 }. What happened this step is in b.events.
export function step(b, i, dt, hill, feel = FEEL) {
  b.events.length = 0;
  const n = Math.max(1, Math.ceil(dt / H - 1e-6));
  for (let k = 0; k < n; k++) sub(b, i, dt / n, hill, feel);
  b.t += dt;
  const v = speed(b);
  if (hill.free) {                                   // open ground (boardground.js): no road to be on or off, only what is hard enough to roll on
    b.v = v; if (!b.fall) b.top = Math.max(b.top, v);
    if (!b.air && !b.rail && !hill.hard(b.x, b.z)) { b.grass += dt; if (!b.fall && v > offAt(b, hill)[3] && b.grass > 0.12) fell(b, 'grass'); } else b.grass = 0;
    return b;
  }
  const f = hill.find(b.x, b.z, b.s), q = hill.at(f.s);
  const was = b.s;
  b.s = f.s; b.side = f.side; b.v = v;
  b.y = q.y - q.bank * clamp(f.side, -HALF - 2, HALF + 2);
  if (!b.fall) b.top = Math.max(b.top, v);
  // The clock runs from the start line to the finish line.
  if (b.clock === null && was < START && b.s >= START) { b.clock = 0; b.events.push({ go: true }); }
  else if (b.clock !== null && b.done === null) { b.clock += dt; if (b.s >= hill.finish) { b.done = b.clock; b.events.push({ finish: b.clock }); } }
  // Off the edge. Hay on the outside of the tight bends catches you; anywhere else it is grass, and wheels this small stop dead in grass.
  const edge = HALF + SHOULDER, hay = hill.haySide(b.s), rel = wrap(b.chi - q.h);
  if (hay && b.side * hay > edge + 0.5) {
    const square = v * Math.sin(rel) * hay;
    if (square > 2.6 && !b.fall) { fell(b, 'hay'); }
    const nudge = hay * (edge + 0.45) - b.side;                    // never through the bales
    b.x += Math.cos(q.h) * nudge; b.z -= Math.sin(q.h) * nudge; b.side += nudge;
    if (square > 0) { const nx = Math.cos(q.h) * hay, nz = -Math.sin(q.h) * hay, into = b.vx * nx + b.vz * nz; b.vx -= nx * into * 1.2; b.vz -= nz * into * 1.2; b.vx *= 0.9; b.vz *= 0.9; if (!b.fall) b.events.push({ bump: square }); }
  } else if (Math.abs(b.side) > edge) {
    if (!b.air) b.grass += dt;
    if (!b.fall && v > 3.5 && b.grass > 0.12) fell(b, 'grass');
    if (Math.abs(b.side) > edge + 7) { const nudge = Math.sign(b.side) * (edge + 7) - b.side; b.x += Math.cos(q.h) * nudge; b.z -= Math.sin(q.h) * nudge; b.side += nudge; }
  } else b.grass = 0;
  return b;
}

// Something solid in the way on open ground (a wall, a ledge's side): [nx, nz, how far in]. You are put outside it; hit hard enough, you are off.
export function bump(b, [nx, nz, deep]) {
  const into = -(b.vx * nx + b.vz * nz), was = [b.vx, b.vz];
  b.x += nx * deep; b.z += nz * deep;
  if (into <= 0) return;
  b.vx += nx * into; b.vz += nz * into;
  if (into > 2.2 && b.bounces && !b.fall) { [b.vx, b.vz] = bounceOff(was, [nx, nz], b.lean); b.chi = b.h = Math.atan2(b.vx, b.vz); b.r = 0; b.events.push({ bump: into, off: true }); }
  else if (into > 2.2 && !b.fall) { b.vx *= 0.4; b.vz *= 0.4; b.rail = null; fell(b, 'kerb'); } else b.events.push({ bump: into });
}

// How high the ground is over the road at a place on it: the top of whatever is built there (pads, blocks, kerbs: hill.things, each a box along the road).
export function under(hill, s, side) {
  let top = 0;
  if (hill.things) for (const t of hill.things) if (t.h > top && !t.cone && s > t.s0 && s < t.s1 && side > t.a && side < t.b) top = t.h;
  return top;
}

// Off the top of a steep wall you go up, not out: what was carrying you out over the deck goes into height, and you drift back in to come down on the
// wall you left. On a real vert ramp that is the ramp's doing; on these walls (about 50 degrees at the top) it is help, the kind Skate gives. Along the lip you keep.
const SMOOTH = 0.45;                                 // a park's concrete against a street, for rolling drag (guess)
const TURN = 9;                                      // 1/s, how fast your weight goes over into a turn (guess; see where it is used)
const MID = 0.7;                                     // how much of a turn the first of the stick asks for: near even, now that right over is a turn the wheels hold (0.45 while right over was past their grip, and 0.55 before Finn's "too snappy in turns")
// Right over, the lean stick asks for this much of what the wheels hold: a hard carve with room in hand, less of one the faster you go, because your
// own weight cannot be thrown over as far at 40 mph as at 10. Finn, 2026-12-27, a third time: "the boards feel like twitchy and weird and kind of out
// of control". Measured then: half the stick was 0.36 g and took 0.7 to 1 s to come; right over asked 1.1 times the grip at every speed, so from
// 25 mph up the wheels let go, the board went 20 degrees sideways and you left the road. All of that lay in the outer half of the stick. Now the lean
// stick alone never breaks the wheels loose on a dry road: that is the slide stick's doing. 0.9 of the grip up to 10 mph, 0.55 from 40 (guesses).
const HAND = 0.25;                                   // how much more of the wheels' grip the stick asks for with a glove on the road (guess)
const hold = v => 0.92 - 0.32 * clamp((v - 4.5) / 13.5, 0, 1);      // (0.9 falling to 0.55 until Finn, 2026-12-31: "it should like turn you more")
const shape = (x, v) => { const m = MID - CALM * clamp((v - 9) / 14, 0, 1); return x * (m + (1 - m) * x * x); };      // the stick's curve: at speed its middle asks for less
const AUTO = 1.1;
const WET = 0.38;                 // how much of their hold the wheels lose on a wet patch (guess: wet urethane on asphalt loses a third to a half)
const HOOK = 1;                    // (a guess)
// Finn, 2026-12-28: "the hookups out of slides should chill out a bit, they change your direction too much a little". A bite took your way all the way round
// to the nose (32 degrees of deck was a 50 degree change of direction at 107 degrees a second): now NOSE of the way. And with the lean stick centred a slide keeps
// 0.15 of its own turning, not 0.3: let go, it swung you 11 to 16 degrees.
const NOSE = 0.4, SETTLE = 0.35;
const STAYS = 0.44;               // how much of a sudden push you ride out stood up (0.38 until the wheels' grip went up, 2026-12-31; a guess)
const STAND = 9;                  // 1/s: how fast the last 5 mph of a held slide goes
// A pendy (Finn, 2027-01-02: "you should be able to do a pendy. So you should be able to slide like over 90 degrees and start sort of like sliding back the
// other way"): the shoulders take a slide past square, and brought back (or let go) before it is PENDY round, the board swings back the way it went.
const PENDY = 150 * D;            // (a guess. Past square a slide let go used to go on round whatever you did)
const BACK = 0.6;                 // how much of a slide's angle the shoulders turned back take off (guess)
const WIND = 0.2, WOUND = 0.3, ALONE = 0.35;      // shoulders wound into a carve: how much more of the wheels' grip the stick asks for, how much faster the fastest turn, and what they turn you by themselves, as a share of the lean stick (guesses)
const SCRUB = 0.45;
const KEEP = 0.15, INTO = -1;     // a slide's own turning with the lean stick centred; which way the lean stick counts as into it                                    // the computer rider reckons its line as it did when right over was 1.1 times the grip
const BITE = 42 * D;                                 // the steepest a slide can be and still be carved out of by letting go (guess)
const CALM = 0.27;                                   // how much of the stick's middle is taken away by 50 mph (guess)
const PUMP = 0.8;                                    // how much of that work reaches the wheels (guess)
const ROLL_IN = 7, WALL = 0.9, DRIFT = 0.7, IN = 0.3;          // m/s under which you can roll in over a coping; the slope that counts as a wall; how fast you come back in (guesses)
function wallAir(b, hill) {
  const v = Math.hypot(b.vx, b.vz); if (b.vy <= 0 || v < 0.2 || b.vy < WALL * v * 0.7) return;
  // (the slope is read from the wall just behind you: at the lip itself there is half a wall and half a deck)
  const x = b.x - b.vx / v * 0.25, z = b.z - b.vz / v * 0.25, e = 0.05, fx = (hill.height(x + e, z) - hill.height(x - e, z)) / (2 * e), fz = (hill.height(x, z + e) - hill.height(x, z - e)) / (2 * e);
  const g = Math.hypot(fx, fz); if (g < WALL) return;
  const nx = fx / g, nz = fz / g, out = b.vx * nx + b.vz * nz; if (out <= 0) return;
  const up = Math.hypot(b.vy, out), drift = Math.min(DRIFT, IN * G / (2 * up));      // back in by a foot, however long you are up there
  b.vy = Math.sqrt(Math.max(0, up * up - drift * drift));
  b.vx -= (out + drift) * nx; b.vz -= (out + drift) * nz;
  if (b.trick) b.trick.wall = true;
}
// Leaving the ground and coming back to it. An ollie: crouch (the right stick pulled back), then the flick forward pops the tail; how far the stick was back
// is how high. Flicked off to one side the board flips; scooped (pulled back to one side) it turns round under you. In the air the lean stick turns you and
// the board together. What happens on landing is the wheels' business: come down across the way you are going and they bite, or slide, as they would.
// Pressed onto one truck as the ground ends, the board springs you up off it (Finn, 2026-12-27: "if you nose butter off things you should catch air").
// Half an ollie's worth on a board with a tail, and a little on one without (guesses).
const BUTTER = 0.55;
function butter(b, feel) {
  if (Math.abs(b.press) < 0.5) return;
  b.vy += Math.sqrt(2 * G * Math.max(b.kit.pop, 0.25) * BUTTER * feel.pop); b.trick = { ...b.trick, pop: true, butter: Math.sign(b.press) };
  b.events.push({ pop: BUTTER, flip: 0, shove: 0, butter: Math.sign(b.press) });
}
function lift(b, i, dt, hill, feel, v) {
  const B = b.kit, free = hill.free, ground = free ? hill.height(b.x, b.z) : hill.things ? under(hill, b.s, b.side) : 0;
  b.crouch = near(b.crouch, b.air ? 0 : clamp(i.crouch || 0, 0, 1), 12, dt);
  if (hill.things && b.alt < 0.3) for (let n = 0; n < hill.things.length; n++) {     // a cone goes over; it costs a little speed and nothing else
    const t = hill.things[n];
    if (t.cone && !b.knocked.has(n) && Math.abs(t.s - b.s) < 0.3 && Math.abs(t.side - b.side) < 0.3) { b.knocked.add(n); b.vx *= 0.97; b.vz *= 0.97; b.events.push({ cone: n }); }
  }
  if (!b.air && free) {
    // Open ground rises and falls under you, so a step is told from a slope by how steep the next hand's width is, and a lip or a drop by the ground
    // falling away faster than it was: you leave it going up as fast as you were being carried up.
    const P = hill.at(), rate = (ground - b.alt) / dt;
    if (P.ahead > 2.1 && v > 0.3) { if (v > 1.6) { b.vx *= 0.25; b.vz *= 0.25; fell(b, 'kerb'); return true; } b.x -= b.vx * dt; b.z -= b.vz * dt; b.vx = b.vz = 0; return false; }
    const pressed = Math.abs(b.press) > 0.5;      // (in a press any edge will do: a kerb is enough, and you do not roll in over a coping)
    if (hill.height(b.x + b.vx * 0.1, b.z + b.vz * 0.1) < b.alt + b.vyG * 0.1 - 0.049 - (pressed ? 0.035 + 0.003 * v : 0.12 + 0.012 * v) && rate < b.vyG - 0.5 && !(!pressed && b.vyG < 0.5 && v < ROLL_IN && P.ahead > -2.1)) { b.air = true;   /* a tenth of a second on, the ground is well under where you will be */ b.vy = clamp(b.vyG, -12, 12); b.airT = 0; b.peak = b.alt; b.turned = 0; b.trick = { drop: 0, from: b.alt }; butter(b, feel); wallAir(b, hill); }
    else { b.alt = ground; b.vyG = P.climb; }
    b.gnd = ground;
  } else if (!b.air) {
    if (ground > b.alt + 0.035) {                                  // a step up, taken without the height for it: the board stops and you do not
      if (v > 1.6) { b.vx *= 0.25; b.vz *= 0.25; fell(b, 'kerb'); return true; }
      b.vx = b.vz = 0;
    } else if (ground < b.alt - 0.03) { b.air = true; b.vy = 0; b.airT = 0; b.peak = b.alt; b.turned = 0; b.trick = { drop: b.alt - ground, from: b.alt }; butter(b, feel); }   // rolled off the end
    else b.alt = ground;
    b.gnd = ground;
  }
  if (!b.air) {
    if (i.pop && !b.air && B.pop > 0 && !b.out && !b.fall && b.foot < 0.2) {
      const power = 0.5 + 0.5 * Math.max(b.crouch, clamp(i.crouch || 0, 0, 1));
      b.air = true; b.vy = Math.sqrt(2 * G * B.pop * power * feel.pop) + (free ? Math.max(0, b.vyG) : 0); b.airT = 0; b.peak = b.alt; b.turned = 0; b.unweight = 0;
      b.flipDir = B.tricks !== false && Math.abs(i.flick || 0) > 0.4 ? Math.sign(i.flick) : 0; b.shoveDir = B.tricks !== false && Math.abs(i.scoop || 0) > 0.4 ? Math.sign(i.scoop) : 0; b.flip = b.shove = 0;
      b.trick = { pop: true, flip: b.flipDir, shove: b.shoveDir, from: b.alt };
      if (free) wallAir(b, hill);
      b.events.push({ pop: power, flip: b.flipDir, shove: b.shoveDir });
    }
    return false;
  }
  // In the air.
  b.airT += dt; b.vy -= G * dt; b.alt += b.vy * dt; b.peak = Math.max(b.peak, b.alt);
  b.r = near(b.r, clamp(i.lean, -1, 1) * B.spin, 9, dt); b.turned += b.r * dt;
  if (b.flipDir) b.flip = Math.min(1, b.flip + dt / POP.flip);
  if (b.shoveDir) b.shove = Math.min(1, b.shove + dt / POP.shove);
  if (free && hill.railUnder && b.airT > 0.08) {                    // a rail or a ledge to come down on (the game's own: railslide.js)
    const r = hill.railUnder(b, i);
    if (r) { b.rail = r; b.air = false; b.across = Math.abs(Math.sin(wrap(b.h - Math.atan2(b.vx, b.vz)))) > 0.6; b.r = 0; b.events.push({ rail: r.g.kind, across: b.across }); return false; }
  }
  if (!free && ground > b.gnd + 0.035 && b.alt < ground - 0.035) { b.gnd = ground; b.vx *= 0.25; b.vz *= 0.25; b.alt = ground; fell(b, 'kerb'); return true; }   // not high enough: its edge takes the wheels
  b.gnd = ground;
  if (b.alt > ground || b.vy > 0) return false;
  // Down. Onto something from the side of it, too low: that is its edge.
  const fellFrom = b.peak - ground, T = b.trick || {};
  b.alt = ground; b.air = false;
  const P = free ? hill.at(b.x, b.z, b) : null, vyIn = b.vy, down = free ? Math.max(0, (-b.vy + P.climb) / Math.hypot(1, P.steep)) : -b.vy; b.vy = 0;   // on a slope, how hard you meet it
  if (free) {                                                       // what you had along the ground you keep: come down on a wall and you roll away down it
    const s1 = 1 + P.steep * P.steep, vn = (vyIn - P.fx * b.vx - P.fz * b.vz) / s1;
    b.vx += vn * P.fx; b.vz += vn * P.fz;
    b.vyG = P.fx * b.vx + P.fz * b.vz; b.with = Math.max(b.with, 0.3);
  }                     // (you are ready for the ground you come down on)
  if (b.sure && ((b.flipDir && b.flip < 0.86) || (b.shoveDir && b.shove < 0.86))) { b.flipDir = b.shoveDir = 0; b.trick = null; b.vx *= b.sure.flat; b.vz *= b.sure.flat; }        // (b.sure: the skill called Rubber bones, tumble.js; no trick for it, and some speed gone)
  if ((b.flipDir && b.flip < 0.86) || (b.shoveDir && b.shove < 0.86)) { b.flipDir = b.shoveDir = 0; fell(b, 'flip'); return true; }   // the board was not round yet
  if (b.soft) { const v = Math.hypot(b.vx, b.vz) || 1, k = b.soft === 'plain' ? 1 : 1 + 0.5 * down / v; b.vx *= k; b.vz *= k; b.soft = false; }      // the board that comes under you as you fall (skating.js catch): the drop is not a slam, half of it is speed (plain: switched to in the air, hotswap.js, it is only not a slam)
  else if (!b.sure && (free ? down > (B.slam ?? 5.6) : fellFrom > 1.5)) { fell(b, 'slam'); return true; }
  if (b.shoveDir) b.tailFirst = !b.tailFirst;
  const spun = Math.round(Math.abs(b.turned) / Math.PI) * 180;
  const name = [spun ? `${spun}` : '', T.flip ? ((T.flip > 0) !== b.goofy ? 'kickflip' : 'heelflip') : T.shove ? 'shove-it' : T.butter ? (T.butter > 0 ? 'nose butter' : 'tail butter') : T.pop ? 'ollie' : 'drop'].filter(Boolean).join(' ');
  b.flipDir = b.shoveDir = 0; b.flip = b.shove = 0; b.trick = null; b.tricks++; b.landed = down;
  b.events.push({ land: { name, high: (b.peak - (T.from ?? ground)) * 39.37, drop: fellFrom, secs: b.airT, down, popped: !!T.pop } });
  return false;
}

function sub(b, i, dt, hill, feel) {
  const B = b.kit, W = b.W, v = speed(b), free = hill.free, p = free ? hill.at(b.x, b.z, b) : hill.at(b.s);
  if (v > 0.6) b.chi = Math.atan2(b.vx, b.vz);
  const tx = Math.sin(p.h), tz = Math.cos(p.h), offRoad = free ? !hill.hard(b.x, b.z) : Math.abs(b.side) > HALF + SHOULDER, off = offRoad ? offAt(b, hill) : null, pull = free && b.air ? 0 : G * (p.pull ?? 1);     // (in the air over open ground, the ground under you is not pulling you anywhere)

  // On a rail or a ledge: along it till it ends, you step off it, or you pop off it.
  if (b.rail && !b.fall) {
    const how = hill.railStep(b, b.rail, dt, i), r = b.rail;
    b.h = wrap((b.across ? r.travel + Math.PI / 2 * (b.acrossWay ||= Math.sign(wrap(b.h - r.travel)) || 1) : Math.cos(wrap(b.h - r.travel)) < 0 ? r.travel + Math.PI : r.travel));
    b.crouch = near(b.crouch, clamp(i.crouch || 0, 0, 1), 12, dt); b.lean = near(b.lean, 0, 8, dt); b.leanV = 0;
    const pop = i.pop && B.pop > 0;
    if (how || pop) {
      b.rail = null; b.acrossWay = 0; b.air = true; b.airT = 0; b.peak = b.alt; b.turned = 0; b.vyG = 0;
      b.vy = (r.rise ?? 0) * r.v + (pop ? Math.sqrt(2 * G * B.pop * 0.6 * feel.pop) : 0); b.trick = { pop, from: b.alt, rail: { kind: r.g.kind, run: r.run, across: b.across } }; if (!pop) { b.press = near(b.press, clamp(i.press || 0, -1, 1), 1e3, dt); butter(b, feel); }
      b.events.push({ railEnd: { kind: r.g.kind, run: r.run, across: b.across, popped: !!pop } });
    }
    return;
  }

  // Down: lying on the road, sliding on gloves and shorts till it is slow, then up and rolling.
  if (b.fall) {
    const F = b.fall, drop = (F.kind === 'grass' ? 9 : 5.5) * dt;
    F.t += dt;
    if (v > drop) { b.vx -= b.vx / v * drop; b.vz -= b.vz / v * drop; } else b.vx = b.vz = 0;
    b.vx += pull * (p.g * tx + (free ? p.bank * tz : 0)) * dt * 0.3; b.vz += pull * (p.g * tz - (free ? p.bank * tx : 0)) * dt * 0.3;
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (free) { b.alt = Math.max(hill.height(b.x, b.z), b.alt - 6 * dt); b.air = false; b.rail = null; b.vy = b.vyG = 0; }
    b.h += b.r * dt; b.r *= 1 - 3 * dt;
    const now = free && b.upNow && F.t > FALLS.up;                    // straight back up (tumble.js)
    if (now || free && F.t > 1.1 && (v < 4.5 || F.t > 2.4)) {              // up again where you stopped, the way you were going
      const go = now ? Math.max(FALLS.least, F.v * FALLS.keep) : Math.min(v, 2);
      Object.assign(b, { alt: hill.height(b.x, b.z), h: b.chi, vx: Math.sin(b.chi) * go, vz: Math.cos(b.chi) * go, r: 0, lean: 0, leanV: 0, wob: 0, wobV: 0, tuck: 0, glove: 0, fall: null, off: 0, ax: 0, az: 0, bx: 0, bz: 0, grass: 0, out: false, slideOn: false });
      b.events.push({ up: true });
    } else if (F.t > 1.1 && (v < 4.5 || F.t > 2.4)) {
      // Up again, on the road, pointing down it.
      const back = clamp(b.side, -HALF + 1, HALF - 1) - b.side;
      b.x += Math.cos(p.h) * back; b.z -= Math.sin(p.h) * back;
      if (F.kind === 'kerb') { b.x += tx * 0.9; b.z += tz * 0.9; b.s += 0.9; }        // up on the far side of what tripped you
      const go = Math.min(v, 4);
      Object.assign(b, { alt: under(hill, b.s, clamp(b.side, -HALF + 1, HALF - 1)), gnd: under(hill, b.s, clamp(b.side, -HALF + 1, HALF - 1)), h: p.h, chi: p.h, vx: tx * go, vz: tz * go, r: 0, lean: 0, leanV: 0, wob: 0, wobV: 0, tuck: 0, glove: 0, fall: null, off: 0, ax: 0, az: 0, bx: 0, bz: 0, grass: 0 });
      b.events.push({ up: true });
    }
    return;
  }

  const fx = Math.sin(b.h), fz = Math.cos(b.h), lx = fz, lz = -fx;
  const u = b.vx * fx + b.vz * fz, w = b.vx * lx + b.vz * lz;
  const beta = wrap(b.h - b.chi), sw = Math.cos(beta) < 0, lead = sw ? wrap(beta - Math.PI) : beta;
  b.beta = beta;

  // The slide stick: a twist through the feet, toward an angle off the way you are going. Let go and the deck is brought back to whichever end is nearer
  // to leading, which is how a slide taken past square comes out as a 180.
  // A slide held is held to a standstill (Finn, 2026-12-31: "slide to a stop"). It used to let go at 5 mph, so down anything steep the board rolled off again,
  // slid again, and hung between 1 and 5 mph for as long as you held it. Now, once sliding, it goes on down to nothing and stands you there across the hill;
  // let go and you step the board round to the way you were going. Starting one still needs 5 mph. (STAND: a guess.)
  const want = Math.abs(i.slide) > 0.1 && (v > 2.2 || b.slideOn && b.out) && !offRoad && !b.air;
  if (v > 2.2 && !b.out) b.way = b.chi;
  if (want && v < 2.2) { const k = v < 0.4 ? 0.02 / Math.max(v, 0.02) : Math.max(0, 1 - STAND * dt); b.vx *= k; b.vz *= k; b.r *= Math.max(0, 1 - STAND * dt); }
  else if (!want && b.out && v < 1 && !b.air && b.way != null) { b.h = wrap(b.way + (b.base ? Math.PI : 0)); b.chi = b.way; b.vx = Math.sin(b.way) * 0.3; b.vz = Math.cos(b.way) * 0.3; b.r = 0; b.out = b.round = b.slideOn = false; b.bite = null; }
  if (want) b.bite = null;
  if (want && !b.slideOn) {
    b.base = sw ? Math.PI : 0; b.out = true; b.most = 0; b.home = b.base; b.round = false;
    if (Math.max(b.axle[0].a, b.axle[1].a) < W.peak) b.unweight = 0.17;      // the pop that breaks them loose: up off the board for a moment
    b.events.push({ kick: Math.sign(i.slide) });
  }
  // Letting go. Flicked right over and let go at once, or already past square, it goes on round: a 180, which you drive all the way (Finn, 2026-12-26:
  // "make 180's a little easier"; before, the deck itself had to be past square when you let go, which a quick flick never managed). Otherwise it comes back.
  if (want) b.most = Math.max(b.most, Math.abs(i.slide));
  // Let go while you are still steering the way the nose points, and the wheels bite: the slide ends there and the board carries you off along its
  // nose, a carve out of it. (The skis do the same; Finn, 2026-12-27: "sliding control and grip/slip stuff being fun and intuitive is crucial".) Only
  // from a drift's angle: let go square across and steering does not save you from having to bring it back.
  else if (b.slideOn && b.out && Math.abs(i.lean) > 0.35 && Math.sign(i.lean) * (sw ? -1 : 1) === Math.sign(wrap(beta - b.base)) && Math.abs(wrap(beta - b.base)) > 8 * D && Math.abs(wrap(beta - b.base)) < BITE) { b.bite = b.h - (1 - NOSE) * wrap(beta - b.base); b.round = false; b.home = b.base; b.with = 0.7; b.events.push({ bite: true }); }
  else if (b.slideOn && b.out) { const past = wrap(beta - b.base); b.round = Math.abs(past) > 90 * D && ((i.round || 0) * Math.sign(past) > 0.3 || Math.abs(past) > PENDY) || (b.most > 0.9 && less0(b, i) > 0.5); b.home = b.round ? wrap(b.base + Math.PI) : b.base; b.with = less0(b, i) > 0.5 && !b.round ? 0 : 0.4; }
  b.slideOn = want;
  // Bringing it back is the half that takes learning. Ease the stick home and you are with the board all the way to where it hooks up; let it snap
  // home from far over and the board comes back by itself, with you a moment behind it (`with`, the seconds you are still driving it).
  const less = b.stick - Math.abs(i.slide);
  b.dumped = Math.max(0, b.dumped - 2.2 * dt) + Math.max(0, less);     // how much stick has been let go of lately: easing it home takes over 0.3 s
  b.stick = Math.abs(i.slide);
  if (want || (b.out && b.round)) b.with = b.dumped > 0.5 && !b.round ? 0 : 0.4; else if (!(b.out && b.with > 0)) b.with = Math.max(0, b.with - dt);   // (eased home, you are with it until it is straight, and a moment more)
  // Toeside, your back is to the hill: less to push with, not so far round (guesses, for the two to differ as they do).
  const toe = b.out && (wrap(beta - b.base) > 0) === (b.goofy !== (b.base !== 0)) ? 1 : 0, heelish = b.out ? 1 - 0.16 * toe : 1;
  let twist = 0;
  if (b.out && v > 1) {
    // (the stick is not the angle: the first half of it is most of the way round, so a slide is held with the stick well over and trimmed at its end)
    const far = 1 - (1 - Math.abs(i.slide)) ** 1.6, sh = want ? clamp((i.round || 0) * Math.sign(i.slide), -1, 1) : 0, on = clamp((Math.abs(sh) - 0.15) / 0.85, 0, 1), a0 = far * B.reach * (1 - 0.08 * toe), angle = sh > 0 ? a0 + on * (Math.PI - a0) : a0 * (1 - BACK * on), target = want ? b.base + Math.sign(i.slide) * angle : b.home, biting = !want && b.bite != null, err = biting ? wrap(b.bite - b.h) : wrap(target - beta), drive = want || b.round || biting;   // (biting: the feet hold the board where it points, and the wheels bring the way you are going round to it)
    const snap = want ? B.snap ?? 1 : 1;     // (a deck's own: how readily it is thrown into a slide. Never how it comes home)
    const kp = B.yaw * 150 * snap * (drive ? heelish : 0.546 * feel.back), kd = B.yaw * 22 * Math.sqrt(snap) * (drive ? 1 : 0.8 * Math.sqrt(feel.back));   // (0.42 and 0.7 until Finn's dial: bring-back 130%)
    twist = clamp(kp * err - kd * (b.r - b.turnRate), -B.twist * heelish, B.twist * heelish);
    if (biting) { b.with = 0.7; if (Math.abs(wrap(beta - b.base)) < 0.05 || v < 2) { b.out = false; b.bite = null; } }
    else if (!want && Math.abs(err) < 0.035 && Math.abs(b.r - b.turnRate) < 0.35) b.out = b.round = false;
  }
  b.unweight = Math.max(0, b.unweight - dt);
  if (Math.abs(b.press) > 0.3 && !b.out && v > 1) twist += ask0(i, sw) * B.twist * PIVOT * Math.abs(b.press) * clamp((11 - v) / 4, 0, 1);   // (under 16 mph in full, none from 25: fast, a manual is steered like any carve)     // in a press the feet turn the board on the one truck: a butter

  // How you stand. The tuck comes up for a slide; low in a slide is a glove on the road.
  b.tuck = near(b.tuck, b.out || i.brake > 0.3 || b.pushT > 0 ? 0 : i.tuck, 5.5, dt);      // up out of it to push, or to put a foot down
  // A glove down in a carve (Finn, 2026-12-29: "a button to put a glove down. so you can be in a tuck, and then press a button to put a glove down, and
  // then that makes you corner harder"; "and you can kick out a little from there if needed"): the push button, when you are low (L2) or leaning with more
  // speed on than a push is made for (pushTop); stood up straight it is a push at any speed. The hand on the road lets you hang further inside: the stick's turn goes up by HAND of the wheels' grip, so right over is close to all of it.
  b.hand = !!(i.glove || i.push && v > 4 && (i.tuck > 0.3 || Math.abs(i.lean) > (b.hand ? 0.2 : 0.4) && Math.abs(b.vx * Math.sin(b.h) + b.vz * Math.cos(b.h)) >= B.pushTop)) && !b.air && b.foot < 0.2 && !(b.pushT > 0) && !offRoad;
  b.glove = near(b.glove, b.out && i.tuck > 0.4 || b.hand ? 1 : 0, 7, dt);
  // A press: your weight on one truck and the other end of the board up off the road. On the tail it is a manual, on the nose a nose manual; turned
  // while you hold it, a butter. The truck in the air steers nothing, so the board comes round easily under you.
  b.press = near(b.press, b.air || v < 0.8 || b.foot > 0.2 || b.pushT > 0 ? 0 : clamp(i.press || 0, -1, 1), 11, dt);
  if (Math.abs(b.press) > 0.5 && !b.air) { b.pressT += dt; b.pressFar += v * dt; b.pressSide = Math.sign(b.press); }
  else if (b.pressT) { if (b.pressT > 0.5 && !b.air) b.events.push({ press: { nose: b.pressSide > 0, secs: b.pressT, feet: b.pressFar * 3.28084 } }); if (!b.air) b.pressT = b.pressFar = 0; }
  // Pumping. Stand up while the ground is pressing you into a curve and your legs do work against more than your weight: it comes out as speed. Crouch
  // there and it takes speed; over a crest it is the other way round. Your middle moves about 35 cm between a tuck and standing (guess).
  const legs = 1 - Math.max(b.tuck, b.crouch), rose = (legs - (b.legs ?? legs)) * 0.35; b.legs = legs;
  if (free && !b.air && v > 1.5 && p.c) { const gain = clamp(PUMP * p.c * rose / v, -0.5, 0.5); b.vx += b.vx / v * gain; b.vz += b.vz / v * gain; if (gain > 0) b.pumped = (b.pumped || 0) + gain; }
  b.foot = near(b.foot, !b.out && !b.air && v > 0.5 ? i.brake : 0, 9, dt);

  // The lean stick asks for a sideways g, not an angle: the deck tips less for the same stick as you go faster, so it is quick when slow and calm when fast.
  // Right over asks for more than the wheels hold.
  const T = Math.tan(B.front) + Math.tan(B.rear), sinMax = Math.sin(B.leanMax), per = B.wheelbase / (Math.max(v, 0.5) ** 2 * T);   // the sine of lean that makes 1 m/s2
  const lean0 = clamp(i.lean, -1, 1) * (sw ? -1 : 1), turned = b.out ? 0 : clamp(i.shoulder || 0, -1, 1) * (sw ? -1 : 1), ask = clamp(lean0 + ALONE * turned, -1, 1), wound = Math.max(0, turned * Math.sign(lean0)) * Math.abs(lean0), curve   /* riding switch, your left is the board's right. At speed the middle of the stick asks for less, so a small hand is a small line change (Finn: "unstable at speed") */ = shape(ask, v), gMax = Math.min(Math.min(0.97, hold(v) + HAND * (b.hand ? b.glove : 0) + WIND * wound) * W.grip * feel.grip * G * (b.foot > 0.3 ? 0.5 : 1), B.round * (1 + HAND * (b.hand ? b.glove : 0) + WOUND * wound) * Math.max(v, 0.5));      // (never a faster turn than B.round, however slow you are)
  // (the front wheels run at a little more slip than the rear, which the lean has to make up: at speed that is most of the lean there is)
  const makeUp = 2 / Math.PI * Math.asin(clamp(curve * gMax / (W.grip * feel.grip * G), -1, 1)) * W.peak * (SOFT - 1) / T;
  const leanTo = Math.asin(clamp(curve * gMax * per + makeUp, -sinMax, sinMax));
  const wasLean = b.lean;
  // The deck does not jump to where the stick asks: your weight has to go over first. So the lean has a speed of its own, which builds and then eases
  // off as it arrives (a spring with just enough damping not to overshoot). Finn, 2026-12-27, with lean quickness turned down to 60%: "too snappy in
  // turns". Before, the deck set off at its fastest the moment the stick moved; turning the dial down made that slower and no less sudden.
  // TURN is how fast: the lean is nine tenths there in 3.9 / TURN seconds, half a second stood up and slow, most of a second in a tuck at 50 mph (guesses).
  const om2 = (TURN - 1.5 * b.tuck) * (1 - 0.3 * clamp((v - 9) / 14, 0, 1)) * feel.quick;
  b.leanV += (om2 * om2 * (leanTo - b.lean) - 2 * om2 * b.leanV) * dt; b.lean += b.leanV * dt;

  // Speed wobbles. The trucks are steady up to a speed, further in a tuck with your weight forward on the front truck; past it, a shake builds by itself,
  // and snatching at the lean stick starts one early. Tucking, slowing, a held carve or a slide calms it. Never dice: the same ride wobbles the same.
  const one = Math.min(sinMax, G * per);                                                    // the sine of lean that makes 1 g
  const steady = B.loose * Math.sqrt(Math.tan(B.rear0) / Math.tan(B.rear)) * feel.loose * (1 + 1.0 * b.tuck) * (1 - 0.25 * b.foot) * (sw ? 0.85 : 1), over = v / steady;
  const om = 2 * Math.PI * B.wobble, snatch = (b.lean - wasLean) / dt / Math.max(one, 1e-4);   // g a second
  const held = Math.min(1, Math.abs(Math.sin(b.lean)) / Math.max(one, 1e-4) / 0.45);
  const damp = 0.22 * (1 - over * over) + 0.25 * held + (b.out ? 0.7 : 0) + 0.5 * b.wob * b.wob;
  b.wobV += (-om * om * b.wob - 2 * damp * om * b.wobV + om * om * (0.012 * clamp(over, 0.25, 1) * Math.sin(b.t * 11.3 + b.s * 0.7) - 0.0035 * snatch * Math.min(1, over))) * dt;
  b.wob += b.wobV * dt;
  if (v < 3) { b.wob *= 1 - 6 * dt; b.wobV *= 1 - 6 * dt; }
  b.shake = Math.max(Math.abs(b.wob), b.shake * (1 - 5 * dt));
  if (b.shake > 0.82) return fell(b, 'wobble');
  const sinLean = clamp(Math.sin(b.lean) + b.wob * one, -sinMax, sinMax);

  // The wheels. Each axle is steered by the lean, and pushes along itself against being dragged that way. Your weight sits between the trucks by its share
  // on each, and the front wheels take a touch more slip to give their all, so the board pushes wide before it spins: it is steady by itself.
  let Fx = 0, Fz = 0, torque = 0, slipping = 0;
  const dry = 1 - WET * (b.wet = !free && hill.wetAt && !b.air ? hill.wetAt(b.s, b.side) : 0), keeps = free && p.hold || 1;
  const weight = B.mass * G * (b.unweight > 0 ? 0.45 : 1) * (free && b.air ? 0 : p.load ?? 1), share0 = 0.5 + 0.08 * b.tuck, share = share0 + (1 - share0) * Math.max(0, b.press) - share0 * Math.max(0, -b.press);
  for (let k = 0; k < 2; k++) {
    const at = (k ? -share : 1 - share) * B.wheelbase, peak = W.peak * (k ? 1 : SOFT), steer = (k ? -1 : 1) * Math.atan(Math.tan(k ? B.rear : B.front) * sinLean);
    const cs = Math.cos(steer), sn = Math.sin(steer), wl = w + b.r * at;
    const rolling = Math.abs(u * cs + wl * sn) + 0.6, slip = -u * sn + wl * cs, a = Math.atan2(Math.abs(slip), rolling);
    const beyond = Math.max(0, Math.abs(slip) - rolling * Math.tan(peak));
    const mu = (W.slide * feel.slide + (W.grip * feel.grip - W.slide * feel.slide) * Math.exp(-beyond / W.ease)) * dry * keeps;
    const used = a < peak ? Math.sin(Math.PI / 2 * a / peak) : 1, load = weight * (k ? 1 - share : share);
    const F = -Math.sign(slip) * mu * used * load, nx = -fx * sn + lx * cs, nz = -fz * sn + lz * cs;
    Fx += F * nx; Fz += F * nz; torque += at * F * cs;
    const A = b.axle[k]; A.a = a; A.slip = slip; A.mu = mu * used; A.load = load; A.steer = steer;
    if (a > W.peak * 1.25 && Math.abs(slip) > 1) slipping = Math.max(slipping, a);
  }
  // A slide you asked for goes where you lean (Finn, 2026-12-27: "sliding control and grip/slip stuff being fun and intuitive is crucial"; "even a little r2 to
  // slide could be nice"). Left to the wheels alone, a board held 20 degrees out is a 1 g corner: it left a 20 ft road within a second of the lightest squeeze.
  // A rider on a straight pushes the board out and keeps their line; into a corner they lean on it and it carves as it drifts. So the part of the wheels' push
  // that turns your way is kept by how far you lean into the slide: KEEP of it with the lean stick centred, all of it at six tenths over. (A game's rule: guess.)
  // What throws you (below) is still judged on all of the wheels' push.
  let lineX = 0, lineZ = 0;
  // (the limit on the swing holds for SETTLE seconds after the wheels grip as well: on race wheels the frame they gripped in swung you at up to 435 degrees a second)
  b.settle = b.out ? SETTLE : Math.max(0, (b.settle || 0) - dt);
  if ((b.out || b.settle > 0) && v > 2 && !b.air && !offRoad) {
    const nx = -b.vz / v, nz = b.vx / v, across = Fx * nx + Fz * nz, drop = b.bite != null || !b.out ? 0 : 1 - (KEEP + (1 - KEEP) * clamp(INTO * Math.sign(across) * i.lean / 0.6, 0, 1));   // (a bite keeps all of it, up to the limit below)
    // And a slide never swings your way round faster than HOOK times the lean stick's fastest turn (2026-12-28): slowed to 10 mph, the wheels coming back
    // into line threw the path round at 129 degrees a second for a third of a second, every hook-up out of a hairpin slide.
    const kept = Math.abs(across) * (1 - drop) / B.mass, most = HOOK * (B.swing ?? B.round) * v, cut = kept > most ? 1 - (1 - drop) * most / kept : drop;
    lineX = across * nx * cut / B.mass; lineZ = across * nz * cut / B.mass;
    // What a slide takes off your speed, by how far round the deck is (Finn, 2026-12-28: "the slides feel like they slow you down too much"): SCRUB of the
    // wheels' drag with the deck barely out, all of it from 75 degrees, so a drift is a line change and square across is still the brake. (A game's rule: guess.)
    const along = (Fx * b.vx + Fz * b.vz) / v, off = Math.abs(Math.sin(wrap(b.h - b.chi))), less = along < 0 && b.out ? (1 - SCRUB) * (1 - clamp(off / Math.sin(75 * D), 0, 1) ** 2) : 0;
    lineX += along * b.vx / v * less / B.mass; lineZ += along * b.vz / v * less / B.mass;
  }
  if (offRoad) { Fx *= off[2]; Fz *= off[2]; torque *= off[2]; }
  if (b.air) Fx = Fz = torque = 0;                                 // nothing to push on
  if (v < 0.4) torque = 0;

  // Everything else that pushes: the hill, the air, the wheels' rolling drag, a foot on the road, a push.
  const area = (b.out ? B.air.stand + (B.air.glove - B.air.stand) * b.glove : B.air.stand + (B.air.tuck - B.air.stand) * b.tuck) * feel.drag;
  let ax = Fx / B.mass + pull * (p.g * tx + p.bank * tz), az = Fz / B.mass + pull * (p.g * tz - p.bank * tx);
  ax -= lineX; az -= lineZ;
  const air = 0.5 * RHO * area * v / B.mass;
  ax -= air * b.vx; az -= air * b.vz;
  if (v > 0.05) {
    const drag = b.air ? 0 : (W.roll ?? B.roll) * (p.smooth ? SMOOTH : 1) * G * Math.abs(Math.cos(lead)) + B.foot * G * b.foot * Math.min(1, v / 1.5) + (offRoad ? off[0] + off[1] * v : 0) + (free && p.drag || 0) + 0.04 * G * b.glove;
    const take = Math.min(drag, v / dt);
    ax -= b.vx / v * take; az -= b.vz / v * take;
  }
  b.pushAgain = !!i.push;                              // (for the drawing: the foot swings on into the next push, or back to the deck)
  if (b.pushT > 0) b.pushT -= dt;
  else if (i.push && !b.hand && !b.out && b.foot < 0.2 && !b.air && !(i.crouch > 0.3)) { b.pushT = PUSH; b.events.push({ push: true }); }
  if (b.pushT > PUSH - 0.42 && b.pushT < PUSH - 0.1) { const a = B.push * (b.strong?.[0] ?? 1) / 0.32 * pushed(v, B.pushTop * (b.strong?.[1] ?? 1) * (free && p.hold || 1), off) * (sw ? -1 : 1);   /* (strong: how strong your legs have got, skating.js) */ ax += fx * a; az += fz * a; }

  b.turnRate = v > 1 ? (b.vx * az - b.vz * ax) / (v * v) * -1 : 0;        // how fast the way it is going is turning (+ left)
  b.vx += ax * dt; b.vz += az * dt;
  if (speed(b) < 0.06 && Math.hypot(ax, az) < 0.5) b.vx = b.vz = 0;
  b.x += b.vx * dt; b.z += b.vz * dt;
  b.r += (torque + twist) / B.yaw * dt;
  if (v < 0.4 && !b.air) b.r = near(b.r, 0, 8, dt);
  if (lift(b, i, dt, hill, feel, v)) return;
  // Stopped across the hill, a board stays put: you step it round to point down the road again.
  if (free) { if (v < 1.2 && !want && !b.air && b.pushT <= 0) b.h = wrap(b.h + clamp(i.lean, -1, 1) * 2.4 * dt); }   // stood still on open ground, the lean stick steps the board round
  else if (v < 1.2 && !want && !b.air && Math.abs(wrap(p.h - b.h)) > 0.05) { b.h = wrap(b.h + clamp(wrap(p.h - b.h), -3 * dt, 3 * dt)); b.out = false; }
  b.h = wrap(b.h + b.r * dt);

  // Staying on. Your body is set against the push it expects, and follows a change a moment late; quicker when the change is your own doing (the slide
  // stick held). A push that changes faster than you can follow throws you: the hook-up that comes all at once, the snap the other way.
  const gx = Fx / B.mass, gz = Fz / B.mass, follow = want || b.with > 0 ? 16 : 5;
  b.ax = gx; b.az = gz;
  b.bx = near(b.bx, gx, follow, dt); b.bz = near(b.bz, gz, follow, dt);
  b.off = near(b.off, Math.hypot(gx - b.bx, gz - b.bz) / G / Math.max(1, p.load ?? 1), 14, dt);    // pressed into a transition, you are braced by as much more
  // A glove on the road is a third leg; toeside standing up there is less to lean on; slow, you can step out of anything.
  const stays = 1.45 * (STAYS + 0.30 * b.glove + 0.2 * b.tuck - 0.03 * toe * (1 - b.glove) + 0.3 * clamp((11 - v) / 7, 0, 1)) * feel.catch;   // (1.45: Finn's dial, staying on 145%)
  if (b.air) { b.bx = gx; b.bz = gz; b.off = 0; }
  if (b.off > stays && v > 3.5) return fell(b, b.out || slipping || b.skid ? 'hook' : 'slip');

  // What the slide was, for the card: how far, how steep, how much speed it took, and what to call it.
  if (b.air) slipping = 0;
  if (slipping && v > 2 && !b.skid) { b.skid = { v0: v, far: 0, t: 0, steep: 0, glove: 0, n: 0, calm: 0, sw0: sw, heel: heelside(b), x: b.x, z: b.z }; b.events.push({ loose: true }); }
  if (b.skid) {
    const S = b.skid;
    S.t += dt; S.far += v * dt; S.steep = Math.max(S.steep, Math.abs(lead)); S.glove += b.glove; S.press = (S.press || 0) + b.press; S.n++; if (b.out) S.past = Math.max(S.past || 0, Math.abs(wrap(beta - b.base)));
    S.calm = slipping || b.out ? 0 : S.calm + dt; S.meant ||= b.out;
    if (S.calm > 0.16 || v < 1.2) {
      const kind = sw !== S.sw0 ? '180' : S.past > 100 * D ? 'pendy' : S.t - S.calm < 1.3 && S.steep < 65 * D ? 'check' : 'slide';
      const done = { kind, feet: (S.far - S.calm * v) * 3.28084, shed: (S.v0 - v) * 2.236936, steep: S.steep / D, glove: S.glove / S.n > 0.5, blunt: Math.abs(S.press || 0) / S.n > 0.5 ? (S.press > 0 ? 'nose' : 'tail') : null   /* a press held through it (Finn, 2026-12-29: "you should also be able to bluntslide, like manual and slide at the same time"): one truck slides, the other end is up */, heel: S.heel, secs: S.t - S.calm, meant: !!S.meant };   // meant: the slide stick was in it (wheels also let go by themselves, on a wall or a bad landing)
      b.skid = null;
      if (done.secs > 0.12) { b.slides++; b.longest = Math.max(b.longest, done.feet); b.steepest = Math.max(b.steepest, done.steep); if (kind === '180') b.spins++; b.events.push({ hooked: done }); }
    }
  }
}

// A computer rider, for the check and for measuring: tucks, looks ahead for the next bend, slides before it if it is coming too fast, holds the inside.
// skill 0 to 1: how near the wheels' grip it will corner.
const AMP = 0.9, EASE = 2.2;   // how far over the computer rider puts the slide stick (a touch short of square: with the grip Finn set, past square carries it off its line), and how fast it eases it home
// The computer rider's line (2026-12-27, for a 20 ft road; all found by running it, on roads down to 17 ft): it moves out wide as soon as a bend ahead will want any slowing
// (WIDE_AT of a slide's worth; it was 0.12 and left under two seconds to cross the road, so it went into its slide still heading for the grass), to WIDE_IN of the white line;
// it slides for anything over ST of what a slide takes off (0.45 let it into the hairpins 4 mph too fast on race wheels); in a bend it pulls KP m/s2 back for each metre it is outside its line.
const WIDE_AT = 0.04, WIDE_IN = 1.8, ST = 0.28, KP = 2, SL = 0.9, SG = 2.5;
export function autopilot(b, hill, skill = 0.7) {
  const W = b.W, v = speed(b), damp = hill.wetAt ? 1 - WET * Math.max(hill.wetAt(b.s + v * 0.3, b.side), hill.wetAt(b.s + v * 0.9, b.side)) : 1, gripAt = u => W.grip * G * damp * Math.min(0.55 + 0.3 * skill, 0.8 * hold(u)), grip = gripAt(v);   // (no more than the lean stick can ask for at that speed)
  // The speed each stretch ahead can be taken at, and the hardest slowing that asks of us now.
  let need = 0, tight = 0, bend = 0;
  for (let d = 4; d < 30 + v * 3.2; d += 4) {
    const q = hill.at(b.s + d), at = g => Math.sqrt((g + G * Math.abs(q.bank)) / Math.max(1e-4, Math.abs(q.k))), ok = at(gripAt(Math.min(v, at(grip))));
    const slow = (v * v - ok * ok) / (2 * Math.max(3, d - 4 - v * 0.3)) + (v > ok ? (q.fall ?? 0) * G : 0);     // (fall: how steep the road is there, where the hill says: on a steep one it takes that much more to slow at all)
    if (slow > need) { need = slow; bend = Math.sign(q.k); }
    if (d < 26 && Math.abs(q.k) > Math.abs(tight)) tight = q.k;
  }
  // Aim at a point ahead on the inside of the bend that is coming, out wide before it.
  const look = 7 + v * 0.5, q = hill.at(b.s + look);
  const to = need > W.slide * G * WIDE_AT && Math.abs(hill.at(b.s).k) < 0.01 ? -bend * (HALF - WIDE_IN) : clamp(q.k * 70, -1, 1) * (HALF - 2.3);   // out wide before a bend that needs a slide: the slide carries you in, toward the side the nose points
  const px = q.x + Math.cos(q.h) * to, pz = q.z - Math.sin(q.h) * to;
  const bearing = Math.atan2(px - b.x, pz - b.z), err = wrap(bearing - b.chi - ((b.turnRate || 0) - v * q.k) * 0.2), pull0   /* (less whatever turning it already has that the road is not asking for: the lean takes its time now, and steering on the bearing alone it weaves) */ = 2 * v * v * Math.sin(err) / look;
  const here = hill.at(b.s), wide = Math.abs(here.k) > 0.02 ? (b.side - clamp(here.k * 70, -1, 1) * (HALF - 2.3)) * -Math.sign(here.k) : 0, pull = pull0 + Math.sign(here.k) * KP * Math.max(0, wide);
  const out = { lean: clamp(pull / (AUTO * W.grip * G), -1, 1), tuck: 0, slide: 0, brake: 0, push: v < 4 };
  { // (the stick's middle asks for less at speed: push it as much further as gets the same line)
    const a = Math.abs(out.lean), was = a * (0.55 + 0.45 * a * a) * AUTO / hold(v); let lo = 0, hi = 1;      // the push it wants, as a share of what right over gives now
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (shape(m, v) < was) lo = m; else hi = m; }
    const x = (lo + hi) / 2;
    out.lean = Math.sign(out.lean) * x;
  }
  // Slide if the air alone will not get the speed off in time, glove down; then ease the stick home, as it has to be.
  const sliding = W.slide * G * 0.7   /* (0.8 until small slides scrubbed less, 2026-12-28) */, was = b.ai || 0;
  let slide = 0;
  if (Math.abs(was) > 0.02 ? need > 0.8 : need > sliding * ST && v > 6.5) slide = (Math.sign(was) || bend || Math.sign(tight) || 1) * Math.min(AMP, Math.abs(was) + 5 / 60);
  else if (Math.abs(was) > 0.02) slide = Math.sign(was) * Math.max(0, Math.abs(was) - EASE / 60);
  else out.tuck = need > 0.5 && v < 13.5 ? 0 : 1;       // stood up, the air does it; never stood up at wobbling speed
  b.ai = out.slide = slide;
  if (out.push) out.tuck = 0;
  if (slide || b.out) { out.tuck = skill < 0.8 ? 1 : 0; out.lean = clamp(SG * pull / (W.slide * G), -SL, SL); /* a slide turns as far as it is leaned into: it leans by the turn it needs, up to SL */ if (!slide) out.lean = clamp(pull / (1.6 * W.grip * G), -0.8, 0.8); }   // and steers to stay on the road as it hooks up   // a glove down, till it is good enough to stand
  if (b.slideOn && Math.abs(slide) < 0.12) out.lean = 0;          // (it brings every slide back straight: steering as it lets go would carve it out along the nose)
  return out;
}
