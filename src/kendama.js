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
//   forearm, like punching out, so the spike points left and the small cup is up. The right side is the stalls (Finn,
//   2026-12-21): right a bird, right and forward a handlestall, right and back a nightingale. While the tama sits in a cup
//   the ken holds still (the stick only picks); once it is in the air the ken turns.
// - Whatever is up when the tama comes down catches it, so long as the ken has finished turning (it takes
//   TURN seconds, and must be most of the way round). On the spike the hole has to be down: a tama pulled
//   up while still swinging comes in tipped. Tossed off the spike it spins once: an earth turn.
// - The kenflip button tosses high and flips the ken a full turn under the tama; pressed in the air it
//   adds one more, three at most: pressed on the way up it is thrown higher to make room for it. The flip has to be done before the
//   tama lands. A miss or a catch always leaves the ken square. A kenflip off the spike back onto it is a whirlwind.
// - Stuntplane grip, after tama grip: the tama held from above. The toss button brings the ken straight up and the hole is pressed onto
//   its spike; again, and it is all let go and caught by the ken.
// - How a change of hands goes, since 2026-12-26 (ask, change, below): it is asked for, and done when the hand is there for it.
// - The grip button in the air changes hands (Finn, 2026-12-23: "hit triangle, and that would be like just a single swap. And if
//   you hold triangle, it's a multi-turn swap. And then if you hit triangle again from there, that's like a juggle"). The same
//   everywhere, whichever part is in the hand and wherever it was thrown from: what you hold goes up, you catch the other, and the ken
//   turns once on the way. Held, it turns twice, then three times, and going up from your hand the kenflip button adds a turn too. Pressed again it goes back: that is a juggle (GROUND_TRUTH: "a
//   swap twice"), as many as you like in one go, each with its own turns, landing wherever the stick says. A juggle from sara grip comes back to it.
// - Which buttons those are, on a controller, keys and a screen: hands(), below.
// - The inward button, held as the ken is flipped, swapped or juggled, turns it the other way: a regular turn brings the spike over
//   toward you, an inward one sends it away.
// - The stall button (Finn, 2026-12-23: "for stalls, there should be something too. Maybe like another button even"): the stall
//   that goes with where you are, or with where the stick points (STALLED): big cup or spike a bird, small cup a nightingale, base cup a
//   handlestall, lighthouse an airplane, lunar a stilt, inward lunar an inward stilt. Pressed at rest it goes there; again, it comes back.
//   In the air it changes what is being landed; held through a toss, flip or swap it lands that in a stall.
// - Taps (same message: "start the jumping stick and literally just tap a button to do the taps"): in tama grip the pressure button (the toss button until 2026-12-29),
//   while the ken is up, asks for a tap: as the ken comes down the tama knocks it back up spinning the other way (tapOff). Six at most.
//   The same out of a swap or a juggle (Finn, 2026-12-24: "you should also be able to tap from juggle, or swap"): with the tama in the hand as
//   above, with the ken in the hand the ken knocks the tama back up.
// - It all chains, in the order pressed (same message: "hit square from the start and pullup kenflip into juggle"): a swap asked for during a
//   kenflip, a tap or the swap before it waits for that to come round (k.todo), and the name says each part in turn (k.did).
// - At rest: hanging, the grip button takes the other part (ken or sara grip to tama grip, and back to ken grip), the regrip button the other end of the
//   part you hold (ken and sara grip; tama and stuntplane grip), or with the stick over any grip (GRIP_WAY). Sara grip holds the sarado like a
//   pen, spike down, with the same map: centred the big cup, forward the base cup, left the small. Tapped on a cup it tosses the ken onto the
//   tama; tapped on a lighthouse, lunar or airplane it trades back to the ken (trade spike): the same swap, begun from rest.
//   Held on a cup or stall it puts it down and keeps the line's points.
// - In tama grip the ken flies, and the stick picks the cup that comes down on the tama, the same way it brings that cup up in ken grip (Finn,
//   2026-12-26: "make it so the stick maps to the cup"): centred the big cup, a lunar; forward the base cup, a lighthouse; left the small cup, an
//   inward lunar; back the spike, an airplane; right, where the bird is, a stilt. The same from one stall to another, so falling in is the stick back (centred was "in"
//   until 2026-12-29), and it may be moved while the ken is up (reaim). The kenflip button turns the ken: from hanging a 1 turn lighthouse and so on, from
//   a stall back onto it: centred a flip, to a side a flip to that cup (a barrel roll or a tre flip, barrel and shove-it at once, is asked for by itself: input.trick), back a
//   flip in. Pressed again in the air: two turns, three.
// - A stall sits by itself (Finn, 2026-12-21: "the whole lighthouse thing ... it's just not quite"; "have that be kind
//   of chill"): landed anywhere near straight it rocks once or twice and stands for as long as you like. Only one landed
//   well off tips, slowly, and the stick brings it back. A stick still held over from the landing counts as centred
//   until it moves, so the way you went into a stall never pushes it over. For the next throw it says what it says.
// - Pressure (Finn, 2026-12-29): one button, with something on it: all of it is let go of, turns half over as one, and the hand catches the other part (PRESSURES).
// - Swings (Finn, 2026-12-29: "I want to be able to do swing spike and swing airplane"; "and swing 1 turn airplane, stilt, lunar, etc"): hanging, the same
//   button swings what hangs out ahead (phase 'swing') and it comes up from there, over toward you. The stick picks the landing as from a toss, and every press
//   made while it swings waits its turn: a turn, a swap, a juggle, taps.
// - Instas (same day: "also lighthouse instas"): a throw, flip or trade asked for while a stall just landed is still rocking goes within INSTA of the catch.
// - Late kenflips (same day: "late kenflips should work"; "late kenflips out of late kenflips, so you can do juggle ken ken in a way that's distinct from doing
//   juggle double late kenflip"): with the ken in the hand and the tama up, quick presses are one flip with more turns; a press after the ken is caught is another flip.
// - One trick at a time is called out (CALLS) with how it's done; landing it pays three more points.
//
// Units: metres, seconds; turns of the flying part counted in whole turns. The hand's frame: R across
// (your right), U up, F forward (away from you), so U x R = F: a turn's axes x, y, z have x x y = -z written in it.
// It is your right hand, and it holds the ken's handle at 0.

import { TIE, SEATS, TAMA, BASE_RIM } from './kenShape.js';

export const STRING = 0.40;                       // from the tie on the ken to the tama
export { TIE, SEATS };                                 // the string is tied at the sarado, 5 cm up the ken
const G = 9.8;
export const TURN = 0.2;                          // seconds for the wrist to bring another cup up
const READY = 0.75;                               // how far round the ken has to be when the tama lands
// How fast it all goes, from Finn's video study of real kendama (2026-12-25, docs/kendama.md): change these to tune it.
export const TEMPO = {
  flip: [0, 0.19, 0.14, 0.115],                   // seconds a turn of the ken in a single, double and triple kenflip: the more, the faster
  swap: 0.15,                                     // seconds a turn of the ken needs in a double or triple swap; a single one's fills its flight
  lead: 0.07,                                     // a change of hands: what you hold is let go of this long before the other part is in the hand (the clips: 0.03 to 0.12)
  back: 0.08,                                     // and the tama is thrown back up this long before the ken is caught (the same)
  // These five are about an eighth longer than Finn's clips, for room (Finn, 2026-12-29: "like there was space in the juggles to do all the tricks, like the taps and the weights and the grip switches"; how much is a guess).
  juggle: [0, 0.41, 0.48, 0.54],                  // seconds the ken is out of the hand in a juggle of one, two and three turns (the clips: 0.32 to 0.39, 0.32 to 0.40, 0.45)
  toTama: 0.50, toLunar: 0.56, more: 0.06,        // seconds of a swap to a lighthouse or an inward lunar, to a lunar or a stilt, which are a third of a turn and more further round (0.43, and 0.56 to 0.64; that long the ken is out of the picture at the top, so it is cut short), and for each turn more
  thrown: 0.56,                                   // seconds the tama is up after it is thrown back (0.44 to 0.68)
  wrists: { 'big base': 0.12, 'base big': 0.12, 'big small': 0.14, 'small base': 0.21, 'base small': 0.21, 'small big': 0.22, 'sbig sbase': 0.24, 'sbase sbig': 0.24 },   // seconds from one cup to another, where the clips say; TURN for the rest
  early: 0.25,                                    // turns still to go when the hand has the ken again, after a flip or a swap: the wrist does the rest
  open: 0.11,                                     // seconds the wrist takes to straighten the ken from small cup before a kenflip (a guess)
  wrist: 0.10,                                    // seconds the wrist takes over that
  tap: 0.18,                                      // seconds from one tap to the next (0.17 to 0.19 in Finn's six taps out of a swing, from the side)
  press: 0.42,                                    // pressure: seconds all of it is in the air, turning half over (a guess: a fast kenflip's turn takes 0.19)
  stunt: 0.42,                                    // a stuntplane: seconds from the ken leaving to the hole being pressed onto it (0.49 in the clip, but a hand can't follow it that high here)
  fast: 0.13, regrip: 0.32,                       // fast hands: seconds from letting go with the spike in the hole to having the other grip (it was 0.22; Finn, 2026-12-31: "it's a quick little motion"); and the same off a cup, all of it thrown up a little further (guesses)
  ghost: 0.36, ghostOn: 0.44, ghostStunt: 0.36,   // a ghost: seconds the ken is out of the hand on its way back to it, to a lighthouse and to a stuntplane. Low and flat, so less than a swap's (guesses)
  stuntFlip: 0.46,                                // a stuntplane flip, one turn (a guess)
  downspike: 0.44,                                // a downspike pulled up from hanging: seconds till the spike goes in (as a stuntplane; a guess)
  lastTap: 0.38,                                  // and from the last one to the catch
  quick: 0.11,                                    // seconds a turn of a kenflip pressed late takes at the least: the tama is already on its way down
  swingTurn: 0.19,                                // and for each turn of the ken on top (0.23 a turn in Finn's triple jumping stick; that slow, three go out of sight)
  swingTap: 0.32,                                 // from the swing to its first tap (the same clip)
  pullTap: 0.5,                                   // from a pull up to its first tap (a guess, by the swing's)
  straight: 0.36,                                 // from a stall to its first tap (a guess, by the swing's)
  swing: 0.46,                                    // a swing: seconds from the tug to the catch, with no turns on top (a guess)
};
const STOCK = structuredClone(TEMPO);
const BUFFER = 0.15;                              // seconds: a toss pressed this early is kept for the landing
const SETTLE = 0.25;                              // seconds a stall has to sit before it counts
const LEAVES = 0.13;                              // s (a guess)
const CLEAR = 0.04;                               // seconds till the tama has left the cup, so the ken can be rolled over under it
const SEATED = 0.1;                               // seconds the tama sits in a cup or on the spike before it is thrown again, so it is seen to land there (Finn, 2026-12-31: "it doesn't settle"; Finn's own moshikame has it there for a third of a second)
const FASTS = 0.26;                               // seconds before the spike goes in that fast hands can be asked for, to go as it does
const SITS = 0.3, FALLS = 0.75;                   // radians off balance: inside the first a stall settles by itself, past the second it is off
const HOLD_DOWN = 0.45;                           // seconds the grip button is held on a cup or stall to put it down
const HOLD_TURN = 0.2;                            // seconds the grip button is held in the air for a second turn, and as long again, near enough, for a third: a tap is 0.07 to 0.15
const LATE = 0.06;                                // seconds before the catch a change of hands can still be asked for
const GAP = 0.15;                                 // seconds from one change of hands, or a tap, to the next
const CHAIN = 18;                                 // moves that can be waiting their turn (how many of each kind is what stops a mashed button: WAITING, and the swaps in step)
const WAITING = 6;                                // taps asked for and not done yet, the same
const LEAST = 0.6;                                // turns: a single swap turns the ken at least this far round to where it is going
// A swing (Finn, 2026-12-29: "I want to be able to do swing spike and swing airplane"): what hangs is drawn back a little, let swing out ahead, and tugged from there. Seconds back and out, radians back and out (guesses).
// off: how fast it leaves, against the swing's own mean speed.
export const SWING = { back: 0.13, out: 0.25, drawn: -0.35, far: 1.0, off: 1.3 };
const HOLD_MORE = 0.12;                           // and the kenflip button for a third (a guess: with 0.2 again a kenflip off a cup was on its way down by then)
const HOLD_SWING = 0.16;                          // seconds the swing's button is kept down after it leaves for a second turn, and as long again for a third (a guess)
const INSTA = 0.25, TOUCH = 0.05;                 // seconds a stall may be touched for and still be an insta (GROUND_TRUTH, the KWC's number), and at the least, so it is seen to land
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
// Base cup (Finn, 2026-12-25: "it's penguin base cup, not real base cup"; 2026-12-27, with a clip of it: "the big cup is facing away"): the forearm rolls the
// other way, palm up under the ken, spike down, the big cup away from you and the small one toward you. What makes a penguin is the hand over it, not the ken.
export const FOREARM = [-Math.SQRT1_2, 0, Math.SQRT1_2];   // the forearm's line in the hand's frame, the axis the fist rolls on
const ACROSS = Math.cos(0.45), BACKWARD = Math.sin(0.45);   // sara grip laid over: how far off straight across the spike points back to you (26 degrees, a guess)
const DOWN = 0.8;                                 // radians the spike of a downspike is off straight down: 44 degrees below level (a guess)
export const YAW = 1.05;                         // and how far left of straight ahead it points, as a pen does: 60 degrees (a guess). Straight ahead, your own hand hid the tama from you.
// A downspike is chopped down onto the tama (Finn, 2026-12-31: "you're chopping down into it. It doesn't just like lock on there"; IMG_0577, frames 7442 to 7520): met this far above where it is held after, m.
export const CHOP = 0.14;
// Before a juggle or a kenflip the ken is held flatter, its spike out ahead of you, and caught again so (Finn, the same day: "the spike points out a little bit, and you throw it like from there"): turns off standing up (a guess, by Finn's juggles from their own eyes).
export const LAID = 0.1;
const LEANT = 0.3;                                // radians a penguin spike leans away from you
export const POSES = {
  big:   { x: [0, -1, 0], y: [0, 0, 1], z: [1, 0, 0], local: SEATS.big, name: 'Big cup', grip: 'ken' },
  small: { x: [0, 1, 0], y: [-1, 0, 0], z: [0, 0, -1], local: SEATS.small, name: 'Small cup', grip: 'ken', roll: true },
  spike: { x: [0, 0, 1], y: [0, 1, 0], z: [1, 0, 0], local: SEATS.spike, name: 'Spike', grip: 'ken' },
  base:  { x: [0, 0, -1], y: [0, -1, 0], z: [1, 0, 0], local: SEATS.base, name: 'Base cup', grip: 'ken' },
  // Stalls in ken grip. Bird (GROUND_TRUTH: the hole's rim on the big cup's, the tama leaning on the spike, the cup
  // facing you). Nightingale (little bird, its other name, in the ids): the ken held the same way, the tama on the far side, on the small cup (Finn,
  // 2026-12-24). Handlestall: the ken level, the tama on top of the side of the base cup.
  bird:   { x: [0, -0.21, 0.978], y: [0, 0.978, 0.21], z: [1, 0, 0], local: SEATS.bird, name: 'Bird', grip: 'ken' },
  lbird:  { x: [0, 0.21, 0.978], y: [0, 0.978, -0.21], z: [1, 0, 0], local: SEATS.lbird, name: 'Nightingale', grip: 'ken' },
  handle: { x: [0, -1, 0], y: [0, 0, 1], z: [1, 0, 0], local: SEATS.handle, name: 'Handlestall', grip: 'ken', hold: [0, TIE, 0], reach: 0.1 },
  // Sara grip: the sarado held like a pen, spike down (GROUND_TRUTH), the base cup up. For the two outer cups the ken is laid over, spike to the left, base cup out to the
  // right and a little ahead (Finn, 2026-12-26: "the spike faces to the left if you are a righty kendama player in Sara Big Cup"; "the base cup should go to the side"), and the forearm rolls it from one to the other.
  sbase:  { x: [0, 0, 1], y: [0, -1, 0], z: [-1, 0, 0], local: SEATS.base, name: 'Sara base cup', grip: 'sara' },
  sbig:   { x: [0, -1, 0], y: [-ACROSS, 0, -BACKWARD], z: [-BACKWARD, 0, ACROSS], local: SEATS.big, name: 'Sara big cup', grip: 'sara' },
  // The small cup is with the spike straight away from you and the base cup toward you (Finn's clip IMG_0577; it was laid over like the big cup until 2026-12-29).
  ssmall: { x: [0, 1, 0], y: [0, 0, 1], z: [-1, 0, 0], local: SEATS.small, name: 'Sara small cup', grip: 'sara' },
  // The downspike (Finn, 2026-12-28: "sara grip is wrong, with no spike. there should be downspike from sara grips"): from the base cup up the ken is tipped on, spike down and away from you, and goes into a
  // hole that has come round to face it. The spike has to be below level as it goes in (the KWC's rule); how far below is a guess: DOWN.
  // The penguin spike: fast hands out of a stuntplane, the sarado held with the hand turned over, "so that the spike ends up pointing up the other way, pointing slightly forward" (GROUND_TRUTH). LEANT, how far forward, is a guess.
  pspike: { x: [0, -Math.sin(LEANT), Math.cos(LEANT)], y: [0, Math.cos(LEANT), Math.sin(LEANT)], z: [1, 0, 0], local: SEATS.spike, name: 'Penguin spike', grip: 'sara' },
  sspike: { x: [-Math.sin(YAW) * Math.cos(DOWN), Math.sin(DOWN), Math.cos(YAW) * Math.cos(DOWN)], y: [-Math.sin(YAW) * Math.sin(DOWN), -Math.cos(DOWN), Math.cos(YAW) * Math.sin(DOWN)], z: [-Math.cos(YAW), 0, -Math.sin(YAW)], local: SEATS.spike, name: 'Downspike', grip: 'sara' },
};
for (const p of Object.values(POSES)) {
  p.hold ??= p.grip === 'sara' ? [0, TIE, 0] : [0, 0, 0];
  p.tip = Math.atan2(-p.y[2], p.y[1]) / (2 * Math.PI);   // how far the ken is tipped over end to end, in turns: 0 spike up, a quarter spike toward you
  p.hole = p === POSES.sspike ? (1 - DOWN / Math.PI) / 2 : 0;           // the turns the tama is tipped over by when it sits there, its hole coming toward you: none, but for a downspike, whose hole faces up at the spike
  p.at = [0, 1, 2].map(i => p.x[i] * (p.local[0] - p.hold[0]) + p.y[i] * (p.local[1] - p.hold[1]) + p.z[i] * (p.local[2] - p.hold[2]));
}
// In tama grip the ken flies over the held tama. For each thing it can land on: hole, the turns it is tipped over by, spike coming toward you (0 spike
// up, a half spike down; a lunar's spike points down at an angle), tol how far off it may come in, local where the tama is against the ken, in the ken's own frame, and
// at, how far above the tama the ken's middle comes to rest.
// All on axis (Finn, 2026-12-26: "keep it on axis"; GROUND_TRUTH: "along the axis of the cups. Like we call that on axis"): the big cup is on your side of a spike-up ken and it only ever
// goes over end to end, so each is one tip of the same turn. Tipped toward you, it comes down on the big cup, a lunar; away from you, on the small cup, spike away: an inward lunar.
// (An inward lunar on the big cup, as it was, takes half a barrel roll or a shove-it on the way.) The stilts go the same: the regular on the big cup's rim, spike leaning toward you, the inward on the small one's.
export const KEN_SPOTS = {
  lighthouse: { hole: 0, tol: 0.13, local: SEATS.base },
  lunar:      { hole: 0.31, tol: 0.15, local: SEATS.big },
  stilt:      { hole: 0.47, tol: 0.15, local: SEATS.bird },
  airplane:   { hole: 0.5, tol: 0.16, local: SEATS.spike },
  instilt:    { hole: 0.53, tol: 0.15, local: SEATS.lbird },
  inward:     { hole: 0.69, tol: 0.15, local: SEATS.small },
  stunt:      { hole: 0, tol: 0.13, local: SEATS.spike },            // stuntplane: the ken stands under the tama, its spike up in the hole
};
for (const s of Object.values(KEN_SPOTS)) s.at = -(s.local[0] * Math.sin(2 * Math.PI * s.hole) + s.local[1] * Math.cos(2 * Math.PI * s.hole));
const RAISED = 0.2;                               // m: how much further up the hole is pressed on after a ghost or a stuntplane flip, near the top of the ken's way, before the hand sinks with it (a guess)
const MAX_FLIPS = 3;                              // turns a flight can hold: a triple (each swap has its own)
const TAPS = 6;                                   // taps in a row (six: Finn's clips, 2026-12-25)
const AIM_LATE = 0.12;                            // seconds before the catch in tama grip after which the stick no longer changes where the ken comes down
// A tap (GROUND_TRUTH: the tama hits the base cup, turning the ken back the way it came, "close, far, close, far"): the tip of the ken, in turns, as it is met, by the way it is turning. The base cup is on its way down, on your side
// of the tama when the spike comes toward you, on the far side when it goes away. From one to the other is six tenths of a turn. TAP_Y: how high the ken's origin is then, turning about its middle (COM).
// It is a touch past flat (Finn, 2026-12-29: "just wait until the Ken is a touch past flat and tap it"; IMG_0897), and what meets the tama is the rim of the base cup a little in from its corner, the tama looking into the cup
// (Finn, the same day: "not right on the corner of the base cup, but like sort of in a little bit"). flat: how far past flat, in turns; in: how far the tama's middle is off the line through the cup, m: 0 is dead centre, 0.0168 on the rim's crest, more on the corner (it was 0.022).
export const TAP = { flat: 0.075, in: 0.012, late: 0.08 };       // guesses, by Finn's six taps and Finn's words. late: seconds before what is up comes down a first tap can still be asked for in a juggle
export const TAP_AT = { 1: 0.75 + TAP.flat, '-1': 0.25 - TAP.flat }, COM = 0.028;   // COM: how far up from the bottom of the grip the ken turns about, its middle by weight (a guess)
// Where the ken's middle is then against the tama's: up, and ahead of it (or, turned the other way, nearer), m. TAP_Y: the same as the rules count, which turn it about the hand's end.
export const TAP_ON = { up: 0, ahead: 0 };
let TAP_Y = 0;
// With the ken in the hand it is the side of the base cup that knocks the tama up, where a handlestall sits (Finn, 2026-12-31: "it should clack off of the base cup, like where handle stall hits. Like, think of it as an insta handle stall pop").
export const KNOCKS = SEATS.handle;
// Every number that is tuned while you play (kenfeel.js), as shares of how it came: room, taps, first, flip: how long; into, past: the tap's in and flat; late. With none, all of it is as it came. For the whole game at once: a game with friends has to be as it came.
const TAP_STOCK = { ...TAP };
export function tune({ room = 1, taps = 1, first = 1, flip = 1, into = 1, past = 1, late = 1 } = {}) {
  const by = (share, ...ids) => { for (const id of ids) TEMPO[id] = Array.isArray(STOCK[id]) ? STOCK[id].map(v => v * share) : STOCK[id] * share; };
  by(room, 'juggle', 'toTama', 'toLunar', 'thrown', 'lastTap', 'ghost', 'ghostOn', 'ghostStunt'); by(taps, 'tap'); by(first, 'swingTap', 'pullTap', 'straight'); by(flip, 'flip', 'swap', 'quick');
  TAP.in = TAP_STOCK.in * into; TAP.flat = TAP_STOCK.flat * past; TAP.late = TAP_STOCK.late / late;
  TAP_AT[1] = 0.75 + TAP.flat; TAP_AT[-1] = 0.25 - TAP.flat;
  const a = 2 * Math.PI * TAP_AT[-1], c = Math.cos(a), s = Math.sin(a), along = -BASE_RIM[1] + Math.sqrt(TAMA ** 2 - (BASE_RIM[0] - TAP.in) ** 2) + COM;
  TAP_ON.up = along * c + TAP.in * s; TAP_ON.ahead = along * s - TAP.in * c; TAP_Y = TAP_ON.up - COM;
}
tune();
const TURN_TIME = 0.15;                           // seconds a turn of the ken over the held tama needs at the least

// The stick, as a wrist: which cup it brings up, in ken grip and in sara grip.
// The right side is the stalls: bird, and a nightingale or a handlestall on the slant.
export const poseOf = (x, y) => {
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.5) return 'big';
  if (x > 0) { const up = Math.atan2(y, x) * 180 / Math.PI; if (Math.abs(up) < 62) return up > 28 ? 'handle' : up < -28 ? 'lbird' : 'bird'; }
  return Math.abs(y) >= Math.abs(x) ? (y < 0 ? 'spike' : 'base') : 'small';
};
// Sara grip has the same map: centred the big cup, forward the base cup, left the small, back the spike, which is a downspike (Finn, 2026-12-26: "keep the mappings intuitive"; until then centred was the base cup).
export const saraPoseOf = (x, y) => y >= 0.5 && y >= Math.abs(x) ? 'sbase' : y <= -0.5 && -y >= Math.abs(x) ? 'sspike' : x <= -0.5 && -x > Math.abs(y) ? 'ssmall' : 'sbig';

export const STATES = {
  ken_grip:  { name: 'Ken grip', grip: 'ken' },
  on_big:    { name: 'Big cup', grip: 'ken', pose: 'big' },
  on_small:  { name: 'Small cup', grip: 'ken', pose: 'small' },
  on_base:   { name: 'Base cup', grip: 'ken', pose: 'base' },
  spiked:    { name: 'Spike', grip: 'ken', pose: 'spike' },
  on_bird:   { name: 'Bird', grip: 'ken', pose: 'bird', balance: true },
  on_lbird:  { name: 'Nightingale', grip: 'ken', pose: 'lbird', balance: true },
  on_handle: { name: 'Handlestall', grip: 'ken', pose: 'handle', balance: true },
  sara_grip: { name: 'Sara grip', grip: 'sara' },
  on_sbase:  { name: 'Sara base cup', grip: 'sara', pose: 'sbase' },
  on_sbig:   { name: 'Sara big cup', grip: 'sara', pose: 'sbig' },
  on_ssmall: { name: 'Sara small cup', grip: 'sara', pose: 'ssmall' },
  downspiked: { name: 'Downspike', grip: 'sara', pose: 'sspike' },
  tama_grip: { name: 'Tama grip', grip: 'tama' },
  lh_st:     { name: 'Lighthouse', grip: 'tama', spot: 'lighthouse', balance: true },
  planed:    { name: 'Airplane', grip: 'tama', spot: 'airplane' },
  lunar_st:  { name: 'Lunar', grip: 'tama', spot: 'lunar', balance: true },
  inward_st: { name: 'Inward lunar', grip: 'tama', spot: 'inward', balance: true },
  stilt_st:  { name: 'Stilt', grip: 'tama', spot: 'stilt', balance: true },
  instilt_st: { name: 'Inward stilt', grip: 'tama', spot: 'instilt', balance: true },
  // The tama held from above, its hole to the floor (Finn's clip, 2026-12-25: "Additional things you can do. Stuntplane").
  stunt_grip: { name: 'Stuntplane grip', grip: 'stunt' },
  stunted:   { name: 'Stuntplane', grip: 'stunt', spot: 'stunt' },
  penguined: { name: 'Penguin spike', grip: 'sara', pose: 'pspike' },
};
// The stall that goes with each position (the stall button), and the position each goes back to.
export const STALLED = { big: 'bird', small: 'lbird', base: 'handle', spike: 'bird', lh_st: 'planed', lunar_st: 'stilt_st', inward_st: 'instilt_st' };
export const UNSTALLED = { bird: 'big', lbird: 'small', handle: 'base', planed: 'lh_st', stilt_st: 'lunar_st', instilt_st: 'inward_st' };
const ON = { big: 'on_big', small: 'on_small', base: 'on_base', spike: 'spiked', bird: 'on_bird', lbird: 'on_lbird', handle: 'on_handle', sbase: 'on_sbase', sbig: 'on_sbig', ssmall: 'on_ssmall', sspike: 'downspiked', pspike: 'penguined' };
export const HANG = { ken: TIE - STRING, sara: -STRING, tama: -STRING - TIE, stunt: -STRING - TIE };   // where the hanging part sits in each grip
const HANGING = { ken: 'ken_grip', sara: 'sara_grip', tama: 'tama_grip', stunt: 'stunt_grip' };
// Hanging, the two buttons do what they do in the air (Finn, 2026-12-29: "swapping grip should make sense"): the grip button is the other part, the regrip button the other end of the part you have.
const OTHER_PART = { ken: 'tama', sara: 'tama', tama: 'ken', stunt: 'ken' }, OTHER_END = { ken: 'sara', sara: 'ken', tama: 'stunt', stunt: 'tama' };
export const GRIP_WAY = { forward: 'ken', back: 'sara', right: 'tama', left: 'stunt' };    // and with the stick held over: straight to that one. Up the spike is up, down it is down; the tama's two are to the sides
// What to press while it hangs to have a grip: the regrip button, with the stick over.
export const toGrip = grip => { const way = Object.keys(GRIP_WAY).find(w => GRIP_WAY[w] === grip); return { down: true, x: way === 'right' ? 1 : way === 'left' ? -1 : 0, y: way === 'forward' ? 1 : way === 'back' ? -1 : 0 }; };
// Regrips (Finn, 2026-12-28: "consider ways to switch between grips with good controls"; "maybe add fasthands too"): everything is let go of and caught again in another grip, and the kendama keeps the way
// up it was. With the spike in the hole they are fast hands (GROUND_TRUTH: a "change of grip while the spike is in the hole"). way: the stick that asks for it; the first of a state is the one a centred stick gets.
export const REGRIPS = [
  { id: 'fast_hand_stuntplane', name: 'Fast hands stuntplane', from: 'spiked', to: 'stunted', way: 'left' },
  { id: 'stunt_regrip', name: 'Fast hands ken grip', from: 'stunted', to: 'spiked', way: 'forward' },
  { id: 'fast_hand', name: 'Fast hands airplane', from: 'downspiked', to: 'planed', way: 'right' },
  { id: 'fast_hand_down', name: 'Fast hands downspike', from: 'planed', to: 'downspiked', way: 'back' },
  { id: 'fast_ken_down', name: 'Downspike, fast ken grip', from: 'downspiked', to: 'spiked', way: 'forward', up: true },   // up: the ken is on top as it is caught, and the wrist brings it round after
  { id: 'fast_ken_plane', name: 'Airplane, fast ken grip', from: 'planed', to: 'spiked', way: 'forward', up: true },
  ...['big', 'small', 'base'].flatMap(c => [{ id: `regrip_s${c}`, name: `Regrip sara ${c} cup`, from: `on_${c}`, to: `on_s${c}`, cup: true }, { id: `regrip_${c}`, name: `Regrip ${c} cup`, from: `on_s${c}`, to: `on_${c}`, cup: true }]),
  // Out of a stuntplane, or the flips back to one (Finn, 2026-12-31: "fast hand out of those to Ken grip, penguin grip, that kind of stuff").
  { id: 'fast_hand_penguin', name: 'Fast hands penguin grip', from: 'stunted', to: 'penguined', way: 'back' },
  { id: 'fast_penguin_ken', name: 'Penguin, fast hands ken grip', from: 'penguined', to: 'spiked', way: 'forward' },
  { id: 'fast_penguin_stunt', name: 'Penguin, fast hands stuntplane', from: 'penguined', to: 'stunted', way: 'left' },
];
// Pressure (Finn, 2026-12-29: "juggles ... kenflips, grip swaps, pressure, gravity, turnover things"): let go of as one, turned half over in the air, and the hand catches the other part. What touches
// what stays as it was, so big cup is a lunar and spike an airplane (GROUND_TRUTH, "Pressure"). way: as in REGRIPS; the first of a state is a centred stick's. Coming back, the stick held back asks for sara grip, as it does while it hangs.
export const PRESSURES = [
  ...[['big', 'lunar_st'], ['small', 'inward_st'], ['base', 'lh_st']].flatMap(([c, to]) => [
    { from: `on_${c}`, to }, { from: `on_s${c}`, to }, { from: to, to: `on_${c}`, way: 'forward' }, { from: to, to: `on_s${c}`, way: 'back' }]),
  { from: 'on_big', to: 'inward_st', way: 'left', side: true },            // over sideways, the spike still away from you (Finn, 2026-12-31: "You should be able to pressure inward lunar from big cup too ... a sideways pressure"; GROUND_TRUTH, section 5, 23)
  { from: 'on_bird', to: 'stilt_st' }, { from: 'stilt_st', to: 'on_bird' }, { from: 'on_lbird', to: 'instilt_st' }, { from: 'instilt_st', to: 'on_lbird' },
  { from: 'spiked', to: 'planed' }, { from: 'planed', to: 'spiked', way: 'forward' }, { from: 'planed', to: 'stunted', way: 'left' },
  { from: 'stunted', to: 'planed', way: 'right' }, { from: 'stunted', to: 'downspiked', way: 'back' }, { from: 'downspiked', to: 'stunted' },
].map(m => ({ ...m, id: `pressure_${m.from}_${m.to}`, name: '', press: true }));
const REST_POSE = { ken: 'big', sara: 'sbase' };

const HOPS = {};
// The moves, with Trick Space's ids, by where they go from and to. `goal` is the goal one counts for,
// when not its own id. A catch between two states with no move here is named after where it landed.
export const MOVES = {
  big_cup:        { name: 'Big cup', from: 'ken_grip', to: 'on_big' },
  small_cup:      { name: 'Small cup', from: 'ken_grip', to: 'on_small' },
  base_cup:       { name: 'Base cup', from: 'ken_grip', to: 'on_base' },
  spike:          { name: 'Spike', from: 'ken_grip', to: 'spiked' },
  pass_bs:        { name: 'Small cup', from: 'on_big', to: 'on_small', goal: 'small_cup' },
  pass_sbase:     { name: 'Base cup', from: 'on_small', to: 'on_base', goal: 'base_cup' },
  moshikame:      { name: 'Ken grip moshikame', from: 'on_big', to: 'on_base' },
  moshikame_back: { name: 'Ken grip moshikame', from: 'on_base', to: 'on_big', goal: 'moshikame' },
  in_small:       { name: 'Spike', from: 'on_small', to: 'spiked', goal: 'spike' },
  in_base:        { name: 'Spike', from: 'on_base', to: 'spiked', goal: 'spike' },
  earth_turn:     { name: 'Earth turn', from: 'spiked', to: 'spiked' },
  lighthouse:     { name: 'Lighthouse', from: 'tama_grip', to: 'lh_st' },
  airplane:       { name: 'Airplane', from: 'tama_grip', to: 'planed' },
  fall_in:        { name: 'Fall in', from: 'lh_st', to: 'planed' },
  lunar:          { name: 'Lunar', from: 'tama_grip', to: 'lunar_st' },
  lunar_in:       { name: 'Lunar, in', from: 'lunar_st', to: 'planed' },
  inward_in:      { name: 'Inward lunar, in', from: 'inward_st', to: 'planed' },
  stilt_in:       { name: 'Stilt, in', from: 'stilt_st', to: 'planed' },
  instilt_in:     { name: 'Inward stilt, in', from: 'instilt_st', to: 'planed', goal: 'stilt_in' },
  // Half a flip, big cup to small cup (GROUND_TRUTH, 14 Dec: "it lands small cup inward lunar"). A shove-it, until 2026-12-26: the ids are the saves'.
  shove:          { name: 'Half flip inward lunar', from: 'lunar_st', to: 'inward_st' },
  shove_back:     { name: 'Half flip lunar', from: 'inward_st', to: 'lunar_st', goal: 'shove' },
  bird_in:        { name: 'Bird, in', from: 'on_bird', to: 'spiked' },
  lbird_in:       { name: 'Nightingale, in', from: 'on_lbird', to: 'spiked', goal: 'bird_in' },
  bird_flip:      { name: 'Bird flip', from: 'on_bird', to: 'on_bird' },
  lbird_flip:     { name: 'Nightingale flip', from: 'on_lbird', to: 'on_lbird', goal: 'bird_flip' },
  valley:         { name: 'Over the valley', from: 'on_bird', to: 'on_lbird' },
  valley_back:    { name: 'Over the valley', from: 'on_lbird', to: 'on_bird', goal: 'valley' },
  // Flips of the ken over the held tama, back to the stall they started from (the kenflip button in tama grip).
  lh_flip:        { name: 'Lighthouse flip', from: 'lh_st', to: 'lh_st' },
  stilt_flip:     { name: 'Stilt flip', from: 'stilt_st', to: 'stilt_st' },
  instilt_flip:   { name: 'Inward stilt flip', from: 'instilt_st', to: 'instilt_st', goal: 'stilt_flip' },
  inward_flip:    { name: 'Inward lunar flip', from: 'inward_st', to: 'inward_st', goal: 'lunar_flip' },
  lunar_flip:     { name: 'Lunar flip', from: 'lunar_st', to: 'lunar_st' },
  jumping_stick:  { name: 'Jumping stick', from: 'planed', to: 'planed' },
  stuntplane:     { name: 'Stuntplane', from: 'stunt_grip', to: 'stunted' },
  // The downspike, with Trick Space's ids where it has them.
  downspike:      { name: 'Downspike', from: 'sara_grip', to: 'downspiked' },
  in_base_down:   { name: 'Downspike', from: 'on_sbase', to: 'downspiked', goal: 'downspike' },
  in_big_down:    { name: 'Downspike', from: 'on_sbig', to: 'downspiked', goal: 'downspike' },
  in_small_down:  { name: 'Downspike', from: 'on_ssmall', to: 'downspiked', goal: 'downspike' },
  down_earth:     { name: 'Downspike earth turn', from: 'downspiked', to: 'downspiked', goal: 'earth_turn' },
  sara_moshikame: { name: 'Moshikame', from: 'on_sbig', to: 'on_sbase', goal: 'moshikame' },
  sara_mosh_back: { name: 'Moshikame', from: 'on_sbase', to: 'on_sbig', goal: 'moshikame' },
  stunt_flip:     { name: 'Stuntplane flip', from: 'stunted', to: 'stunted' },
};
// Straight up and back down onto where it was, no turn in it (Finn's word for one off a stall is not known: "hop" is a guess).
for (const [s, name] of [['lh_st', 'Lighthouse'], ['lunar_st', 'Lunar'], ['inward_st', 'Inward lunar'], ['stilt_st', 'Stilt'], ['instilt_st', 'Inward stilt']]) HOPS[s] = `${name} hop`;
for (const m of PRESSURES) m.name = `Pressure ${STATES[m.to].name.toLowerCase()}`;
for (const [id, m] of Object.entries(MOVES)) m.id = id;
const GOAL_OF = { on_big: 'big_cup', on_small: 'small_cup', on_base: 'base_cup', spiked: 'spike', on_sbase: 'sara', on_sbig: 'sara', on_ssmall: 'sara', downspiked: 'downspike',
  on_bird: 'bird', on_lbird: 'little_bird', on_handle: 'handlestall', planed: 'airplane', lh_st: 'lighthouse', lunar_st: 'lunar', inward_st: 'inward_lunar', stilt_st: 'stilt', instilt_st: 'inward_stilt' };
export function moveFor(from, to) {
  return Object.values(MOVES).find(m => m.from === from && m.to === to)
    ?? { id: `${from}>${to}`, name: STATES[to].name, from, to, goal: GOAL_OF[to] };
}

// Named lines, from Trick Space's: what was landed, one after another (GROUND_TRUTH: "around" anything is each cup in turn,
// big, small and base, each followed by it). A state, or off the spike and back onto it 'earth' or 'ww1' to 'ww3' (whirlwinds).
const around = (...x) => ['on_big', 'on_small', 'on_base'].flatMap((cup, i) => [cup, ...x.map(s => typeof s === 'string' ? s : s[i])]);
export const LINES = [
  { id: 'japan', name: 'Around Japan', steps: ['on_big', 'on_small', 'spiked'] },
  { id: 'world', name: 'Around the World', steps: ['on_big', 'on_small', 'on_base', 'spiked'] },
  { id: 'europe', name: 'Around Europe', steps: around('spiked') },
  { id: 'usa', name: 'Around the USA', steps: around('spiked', 'earth') },
  { id: 'around_whirlwind', name: 'Around Whirlwind', steps: around('spiked', ['ww1', 'ww2', 'ww3']) },
  { id: 'around_bird', name: 'Around Bird', steps: around('on_bird') },
  { id: 'around_lbird', name: 'Around Nightingale', steps: around('on_lbird') },
  { id: 'around_handlestall', name: 'Around Handlestall', steps: around('on_handle') },
  { id: 'around_lighthouse', name: 'Around Lighthouse', steps: around('lh_st') },
  { id: 'around_airplane', name: 'Around Airplane', steps: around('planed') },
  { id: 'around_lunar', name: 'Around Lunar', steps: around('lunar_st') },
  { id: 'around_inward', name: 'Around Inward Lunar', steps: around('inward_st') },
  { id: 'around_stilt', name: 'Around Stilt', steps: around('stilt_st') },
];
const LINE_PTS = 5;                               // what a named line, or a 1-2-3, adds to the score

// Things to learn, in Trick Space's prereq order. Each pays the first time.
export const GOALS = [
  ['big_cup', 'Big cup'], ['small_cup', 'Small cup'], ['base_cup', 'Base cup'], ['mosh10', 'Moshikame ×10'],
  ['spike', 'Spike'], ['japan', 'Around Japan'], ['world', 'Around the World'], ['lighthouse', 'Lighthouse'],
  ['airplane', 'Airplane'], ['earth_turn', 'Earth turn'], ['fall_in', 'Lighthouse, fall in'], ['kenflip', 'Kenflip'],
  ['lunar', 'Lunar'], ['lunar_in', 'Lunar, in'], ['double', 'Double kenflip'], ['free5', 'Five different moves in one line'],
  ['sara', 'A catch in sara grip'], ['swap', 'Swap (let go of the ken, catch the tama)'], ['trade', 'Trade spike'],
  ['juggle', 'Juggle (swap, and swap back)'], ['juggle2', 'Two juggles in one go'], ['whirlwind', 'Whirlwind'], ['lunar_flip', 'Lunar flip'],
  ['jumping_stick', 'Jumping stick'],
  ['bird', 'Bird'], ['bird_in', 'Bird, in'], ['little_bird', 'Nightingale'], ['handlestall', 'Handlestall'],
  ['stilt', 'Stilt'], ['inward_lunar', 'Inward lunar'], ['shove', 'Half flip, lunar to inward lunar'], ['barrel', 'Barrel roll'],
  ['tre', 'Tre flip'], ['triple', 'A triple'], ['one_two_three', '1-2-3 flips'], ['valley', 'Over the valley'],
  ['europe', 'Around Europe'], ['around_bird', 'Around Bird'], ['around_lunar', 'Around Lunar'], ['around_whirlwind', 'Around Whirlwind'],
  ['multi_swap', 'Double swap'], ['inward', 'An inward flip'], ['inward_swap', 'Inward swap'], ['inward_juggle', 'Inward juggle'],
  ['inward_stilt', 'Inward stilt'], ['tap', 'A tap'], ['tap3', 'Triple tap'],
  ['flip_juggle', 'Kenflip into a juggle'], ['swap_tap', 'A tap out of a swap or a juggle'], ['tap6', 'Six taps in a row'],
  ['stuntplane', 'Stuntplane'], ['stunt_regrip', 'Stuntplane, fast hands to ken grip'],
  ['downspike', 'Downspike'], ['fast_hands', 'Fast hands'], ['fast_three', 'Three fast hands in a row'], ['regrip', 'Let go, and caught in another grip'], ['half_flip', 'A kenflip caught at the other end'], ['double_earth', 'Double earth turn'], ['pressure', 'Pressure (turn it all over, catch the other part)'], ['pressure3', 'Three pressures in a row'],
  ['swing', 'Something out of a swing'], ['swing_spike', 'Swing spike'], ['swing_turn', 'A swing with a turn on top'], ['late_kenflip', 'Late kenflip'], ['ken_ken', 'Juggle, late kenflip, late kenflip'], ['insta', 'An insta'], ['insta3', 'Three instas in a row'],
  ['ghost', 'A ghost out of a juggle'], ['ghost_juggle', 'Ghost juggle'], ['ghost_stunt', 'Juggle, ghost, stuntplane'], ['stunt_flip', 'Stuntplane flip'],
];
// The first kendama game's eight tricks, for saves that counted those in order.
export const OLD_TRICKS = ['big_cup', 'small_cup', 'base_cup', 'spike', 'airplane', 'lighthouse', 'world', null];

// Tricks to call out while you sesh (Finn, 2026-12-21: "make it a little more seshable"): one at a time, from
// the grip you're in, with how it's done. {toss} {flip} {grip} {in} {stall} are the buttons and {L} {R} {F} {B} the stick's
// ways, which activities.js names for keys, a pad or a touch screen. Landing the one called pays 3 more points.
export const CALLS = [
  { name: 'Small cup', grip: 'ken', how: '{toss} and stick {L}' },
  { name: 'Base cup', grip: 'ken', how: '{toss} and stick {F}' },
  { name: 'Spike', grip: 'ken', how: '{toss} and stick {B}' },
  { name: 'Ken grip moshikame', grip: 'ken', how: 'big cup, then base cup, then big cup... {toss} as each lands' },
  { name: 'Kenflip big cup', grip: 'ken', how: '{flip}' },
  { name: 'Kenflip spike', grip: 'ken', how: '{flip} and stick {B}' },
  { name: 'Juggle big cup', grip: 'ken', how: '{toss}, then {grip} {grip} in the air' },
  { name: 'Juggle spike', grip: 'ken', how: '{toss}, {grip} {grip} in the air, stick {B}' },
  { name: 'Juggle small cup', grip: 'ken', how: '{toss}, {grip} {grip} in the air, stick {L}' },
  { name: 'Inward juggle small cup', grip: 'ken', how: '{toss}, {grip} {grip} with {in} held, stick {L}' },
  { name: 'Double flip juggle base cup', grip: 'ken', how: '{toss}, {grip} {flip}, then {grip} again, stick {F}' },
  { name: 'Triple flip juggle small cup', grip: 'ken', how: '{toss}, {grip} {flip} {flip}, then {grip} again, stick {L}' },
  { name: 'Swap lunar', grip: 'ken', how: '{toss}, then {grip} while it is up' },
  { name: 'Kenflip juggle big cup', grip: 'ken', how: '{flip}, then {grip} {grip} in the air' },
  { name: 'Kenflip juggle spike', grip: 'ken', how: '{flip}, then {grip} {grip} in the air, stick {B}' },
  { name: 'Kenflip swap lighthouse', grip: 'ken', how: '{flip}, then {grip} in the air, stick {F}' },
  { name: 'Kenflip juggle late kenflip juggle big cup', grip: 'ken', how: '{flip} {grip} {grip} {flip} {grip} {grip}' },
  { name: 'Swap single tap lighthouse', grip: 'ken', how: '{toss}, {grip}, then {press} while the ken is up, stick {F}' },
  { name: 'Swap double tap airplane', grip: 'ken', how: '{toss}, {grip}, then {press} {press}, stick {B}' },
  { name: 'Juggle single tap big cup', grip: 'ken', how: '{toss}, {grip} {grip}, then {press} while it is up' },
  { name: 'Juggle bird', grip: 'ken', how: '{toss}, then {grip} {grip} {stall} in the air' },
  { name: 'Double flip juggle spike', grip: 'ken', how: '{toss}, {grip} {flip}, then {grip} again, stick {B}' },
  { name: 'Juggle swap lighthouse', grip: 'ken', how: '{toss}, then {grip} {grip} {grip} in the air, stick {F}' },
  { name: 'Double swap lighthouse', grip: 'ken', how: '{toss}, then {grip} {flip}, stick {F}' },
  { name: 'Triple swap lighthouse', grip: 'ken', how: '{toss}, then keep {grip} held, stick {F}' },
  { name: 'Double swap airplane', grip: 'ken', how: '{toss}, then {grip} {flip}, stick {B}' },
  { name: 'Inward kenflip big cup', grip: 'ken', how: 'hold {in} and {flip}' },
  { name: 'Inward kenflip spike', grip: 'ken', how: 'hold {in} and {flip}, stick {B}' },
  { name: 'Inward whirlwind', grip: 'ken', how: 'on the spike, hold {in} and {flip}, stick {B}' },
  { name: 'Inward swap lighthouse', grip: 'ken', how: '{toss}, then {grip} with {in} held, stick {F}' },
  { name: 'Inward swap lunar', grip: 'ken', how: '{toss}, then {grip} with {in} held' },
  { name: 'Inward juggle spike', grip: 'ken', how: '{toss}, {grip} {grip} with {in} held, stick {B}' },
  { name: 'Earth turn', grip: 'ken', how: 'on the spike, {toss}' },
  { name: 'Whirlwind', grip: 'ken', how: 'on the spike, {flip} with the stick {B}' },
  { name: 'Triple kenflip big cup', grip: 'ken', how: '{flip} three times on the way up' },
  { name: 'Bird', grip: 'ken', how: '{stall}' },
  { name: 'Bird, in', grip: 'ken', how: 'from a bird, {toss} and stick {B}' },
  { name: 'Bird flip', grip: 'ken', how: 'from a bird, {toss} and stick {R}' },
  { name: 'Handlestall', grip: 'ken', how: 'from a base cup, {stall}' },
  { name: 'Nightingale', grip: 'ken', how: 'from a small cup, {stall}' },
  { name: 'Over the valley', grip: 'ken', how: 'bird to nightingale, {toss} and slant the stick {R} {B}' },
  { name: 'Kenflip bird', grip: 'ken', how: '{flip}, then {stall} while it is up' },
  { name: 'Toss lunar', grip: 'ken', how: 'from a cup, tap {grip}' },
  { name: 'Swap stilt', grip: 'ken', how: '{toss}, then {grip} {stall} while it is up' },
  { name: 'Around Bird', grip: 'ken', how: 'big cup, bird, small cup, bird, base cup, bird' },
  { name: 'Around Lunar', grip: 'ken', how: 'a lunar after each cup: tap {grip} to go there and back' },
  { name: 'Swap lighthouse', grip: 'ken', how: '{toss}, then {grip} while it is up, stick {F}' },
  { name: 'Swap airplane', grip: 'ken', how: '{toss}, then {grip} while it is up, stick {B}' },
  { name: 'Toss lighthouse', grip: 'ken', how: 'from a cup, tap {grip} with the stick {F}' },
  { name: 'Sara base cup', grip: 'sara', how: '{toss} and stick {F}' },
  { name: 'Sara big cup', grip: 'sara', how: '{toss}' },
  { name: 'Sara small cup', grip: 'sara', how: '{toss} and stick {L}' },
  { name: 'Kenflip sara base cup', grip: 'sara', how: '{flip} and stick {F}' },
  { name: 'Juggle sara base cup', grip: 'sara', how: '{toss}, then {grip} {grip} in the air, stick {F}' },
  { name: 'Lighthouse', grip: 'tama', how: '{toss} and stick {F}' },
  { name: 'Airplane', grip: 'tama', how: '{toss} and stick {B}' },
  { name: 'Lunar', grip: 'tama', how: '{toss}' },
  { name: 'Fall in', grip: 'tama', how: 'from a lighthouse, {toss} and stick {B}' },
  { name: 'Lunar, in', grip: 'tama', how: 'from a lunar, {toss} and stick {B}' },
  { name: '1 turn lighthouse', grip: 'tama', how: '{flip} and stick {F}' },
  { name: '1 turn airplane', grip: 'tama', how: '{flip} and stick {B}' },
  { name: 'Lunar flip', grip: 'tama', how: 'from a lunar, {flip}' },
  { name: 'Lighthouse flip', grip: 'tama', how: 'from a lighthouse, {flip}' },
  { name: 'Inward lunar', grip: 'tama', how: '{toss} and stick {L}' },
  { name: 'Half flip inward lunar', grip: 'tama', how: 'from a lunar, {toss} and stick {L}' },
  { name: 'Stilt', grip: 'tama', how: 'from a lunar, {stall}' },
  { name: 'Inward stilt', grip: 'tama', how: 'from an inward lunar, {stall}' },
  { name: 'Stilt, in', grip: 'tama', how: 'from a stilt, {toss} and stick {B}' },
  { name: 'Lunar barrel', grip: 'tama', how: 'from a lunar, {barrel}' },
  { name: 'Lunar tre flip', grip: 'tama', how: 'from a lunar, {tre}' },
  { name: 'Stilt barrel', grip: 'tama', how: 'from a stilt, {barrel}' },
  { name: 'Lunar flip, inward lunar', grip: 'tama', how: 'from a lunar, {flip} with the stick {L}' },
  { name: 'Juggle inward lunar', grip: 'tama', how: '{toss}, {grip} {grip} in the air, stick {L}' },
  { name: 'Inward juggle inward lunar', grip: 'tama', how: '{toss}, {grip} {grip} with {in} held, stick {L}' },
  { name: 'Double lunar flip', grip: 'tama', how: 'from a lunar, {flip} {flip}' },
  { name: 'Triple lunar flip', grip: 'tama', how: 'from a lunar, {flip} {flip} {flip}' },
  { name: '1-2-3 lunar flips', grip: 'tama', how: 'on a lunar: one flip, then two, then three' },
  { name: 'Lunar flip, in', grip: 'tama', how: 'from a lunar, {flip} with the stick {B}' },
  { name: 'Jumping stick', grip: 'tama', how: 'from an airplane, {flip}' },
  { name: 'Single tap jumping stick', grip: 'tama', how: 'from an airplane, {flip}, then {press} while it is up' },
  { name: 'Double tap jumping stick', grip: 'tama', how: 'from an airplane, {flip}, then {press} {press}' },
  { name: 'Triple tap jumping stick', grip: 'tama', how: 'from an airplane, {flip}, then {press} {press} {press}' },
  { name: '6 tap jumping stick', grip: 'tama', how: 'from an airplane, {flip}, then {press} six times' },
  { name: '6 tap juggle lighthouse', grip: 'tama', how: '{toss}, {press} six times, then {grip} {grip}, stick {F}' },
  { name: 'Single tap lighthouse flip', grip: 'tama', how: 'from a lighthouse, {flip}, then {press} while it is up' },
  { name: 'Single tap lighthouse', grip: 'tama', how: '{toss}, then {press} while it is up, stick {F}' },
  { name: 'Trade spike', grip: 'tama', how: 'from a lighthouse, tap {grip} with the stick {B}' },
  { name: 'Swap spike', grip: 'tama', how: '{toss}, then {grip} while the ken is up, stick {B}' },
  { name: 'Double swap spike', grip: 'tama', how: '{toss}, then hold {grip} a moment, stick {B}' },
  { name: 'Inward swap spike', grip: 'tama', how: '{toss}, then {grip} with {in} held, stick {B}' },
  { name: 'Juggle lighthouse', grip: 'tama', how: '{toss}, then {grip} {grip} in the air, stick {F}' },
  { name: 'Juggle single tap lighthouse', grip: 'tama', how: '{toss}, {grip} {grip}, then {press} while the ken is up, stick {F}' },
  { name: 'Single tap juggle lighthouse', grip: 'tama', how: '{toss} {press}, then {grip} {grip}, stick {F}' },
  { name: 'Single tap swap spike', grip: 'tama', how: '{toss} {press}, then {grip}, stick {B}' },
  { name: 'Juggle lunar', grip: 'tama', how: '{toss}, {grip} {grip} in the air' },
  { name: 'Inward juggle airplane', grip: 'tama', how: '{toss}, {grip} {grip} with {in} held, stick {B}' },
  { name: 'Inward 1 turn lighthouse', grip: 'tama', how: 'hold {in} and {flip}, stick {F}' },
  { name: 'Lunar inward flip', grip: 'tama', how: 'from a lunar, hold {in} and {flip}' },
  { name: 'Stuntplane', grip: 'stunt', how: '{toss}: the ken comes straight up, and you press the hole down on it' },
  { name: 'Fast hands ken grip', grip: 'stunt', how: 'from a stuntplane, {regrip}: let it all go and catch the ken' },
  { name: 'Lighthouse inward flip', grip: 'tama', how: 'from a lighthouse, hold {in} and {flip}' },
  { name: 'Downspike', grip: 'sara', how: '{toss} and stick {B}' },
  { name: 'Downspike earth turn', grip: 'sara', how: 'on a downspike, {toss} with the stick {B}' },
  { name: 'Downspike whirlwind', grip: 'sara', how: 'on a downspike, {flip} with the stick {B}' },
  { name: 'Kenflip downspike', grip: 'sara', how: '{flip} and stick {B}' },
  { name: 'Juggle downspike', grip: 'sara', how: '{toss}, {grip} {grip} in the air, stick {B}' },
  { name: '1.5 kenflip big cup', grip: 'sara', how: '{flip}, then {regrip} while it is up' },
  { name: 'Regrip big cup', grip: 'sara', how: 'from a sara big cup, {regrip}' },
  { name: 'Regrip sara big cup', grip: 'ken', how: 'from a big cup, {regrip}' },
  { name: 'Regrip sara base cup', grip: 'ken', how: 'from a base cup, {regrip}' },
  { name: '1.5 kenflip downspike', grip: 'ken', how: '{flip}, then {regrip} while it is up, stick {B}' },
  { name: '1.5 juggle downspike', grip: 'ken', how: '{toss}, {grip} {grip}, then {regrip} while it is up, stick {B}' },
  { name: 'Double earth turn', grip: 'ken', how: 'on the spike, {toss} {toss}' },
  { name: 'Inward earth turn', grip: 'ken', how: 'on the spike, hold {in} and {toss}' },
  { name: 'Fast hands stuntplane', grip: 'ken', how: 'on the spike, {regrip}' },
  { name: 'Fast hands airplane', grip: 'sara', how: 'on a downspike, {regrip}' },
  { name: 'Downspike, fast ken grip', grip: 'sara', how: 'on a downspike, {regrip} with the stick {F}' },
  { name: 'Fast hands downspike', grip: 'tama', how: 'on an airplane, {regrip}' },
  { name: 'Airplane, fast ken grip', grip: 'tama', how: 'on an airplane, {regrip} with the stick {F}' },
  { name: 'Swap downspike', grip: 'tama', how: '{toss}, {regrip}, then {grip} while the ken is up, stick {B}' },
  { name: 'Pressure lunar', grip: 'ken', how: 'from a big cup, {press}: it all turns over, and you catch the tama' },
  { name: 'Pressure inward lunar', grip: 'ken', how: 'from a small cup, {press}' },
  { name: 'Pressure lighthouse', grip: 'ken', how: 'from a base cup, {press}' },
  { name: 'Pressure airplane', grip: 'ken', how: 'on the spike, {press}' },
  { name: 'Pressure stilt', grip: 'ken', how: 'from a bird, {press}' },
  { name: 'Pressure stuntplane', grip: 'sara', how: 'on a downspike, {press}' },
  { name: 'Pressure big cup', grip: 'tama', how: 'from a lunar, {press}' },
  { name: 'Pressure sara big cup', grip: 'tama', how: 'from a lunar, {press} with the stick {B}' },
  { name: 'Pressure base cup', grip: 'tama', how: 'from a lighthouse, {press}' },
  { name: 'Pressure spike', grip: 'tama', how: 'on an airplane, {press}' },
  { name: 'Pressure downspike', grip: 'stunt', how: 'from a stuntplane, {press} with the stick {B}' },
  { name: 'Swing spike', grip: 'ken', how: 'hanging, {press} and stick {B}' },
  { name: 'Swing big cup', grip: 'ken', how: 'hanging, {press}' },
  { name: 'Swing airplane', grip: 'tama', how: 'hanging, {press} and stick {B}' },
  { name: 'Swing lunar', grip: 'tama', how: 'hanging, {press}' },
  { name: 'Swing stilt', grip: 'tama', how: 'hanging, {press} and stick {R}' },
  { name: 'Swing inward lunar', grip: 'tama', how: 'hanging, {press} and stick {L}' },
  { name: 'Swing 1 turn lighthouse', grip: 'tama', how: 'hanging, {press} and stick {F}' },
  { name: 'Swing 1 turn airplane', grip: 'tama', how: 'hanging, hold {press} till it goes, stick {B}' },
  { name: 'Swing 1 turn stilt', grip: 'tama', how: 'hanging, hold {press} till it goes, stick {R}' },
  { name: 'Swing 1 turn lunar', grip: 'tama', how: 'hanging, hold {press} till it goes' },
  { name: 'Swing 2 turn lighthouse', grip: 'tama', how: 'hanging, hold {press} till it goes, stick {F}' },
  { name: 'Swing swap spike', grip: 'tama', how: 'hanging, {press} {grip}, stick {B}' },
  { name: 'Swing juggle lunar', grip: 'tama', how: 'hanging, {press} {grip} {grip}' },
  { name: 'Swing triple tap airplane', grip: 'tama', how: 'hanging, {press}, then {press} {press} {press}, stick {B}' },
  { name: 'Swing juggle spike', grip: 'ken', how: 'hanging, {press} {grip} {grip}, stick {B}' },
  { name: 'Swing downspike', grip: 'sara', how: 'hanging, {press} and stick {B}' },
  { name: 'Insta lighthouse flip', grip: 'tama', how: 'a lighthouse, and {flip} the moment it lands' },
  { name: 'Insta lunar flip', grip: 'tama', how: 'a lunar, and {flip} the moment it lands' },
  { name: 'Insta fall in', grip: 'tama', how: 'a lighthouse, and {toss} with the stick {B} the moment it lands' },
  { name: 'Insta trade spike', grip: 'tama', how: 'a lighthouse, and {grip} with the stick {B} the moment it lands' },
  { name: 'Kenflip late kenflip spike', grip: 'ken', how: '{flip}, and {flip} again once you have caught the ken, stick {B}' },
  { name: 'Juggle late kenflip spike', grip: 'ken', how: '{toss}, {grip} {grip} {flip}, stick {B}' },
  { name: 'Juggle double late kenflip spike', grip: 'ken', how: '{toss}, {grip} {grip}, then {flip} {flip} quickly, stick {B}' },
  { name: 'Juggle triple late kenflip spike', grip: 'ken', how: '{toss}, {grip} {grip}, then {flip} {flip} {flip} quickly, stick {B}' },
  { name: 'Juggle late kenflip late kenflip spike', grip: 'ken', how: '{toss}, {grip} {grip} {flip}, catch the ken, {flip} again, stick {B}' },
  { name: 'Swing triple tap swap juggle triple late kenflip juggle swap triple tap swap juggle handlestall', grip: 'tama', how: '{press}, {press} three times, {grip} three times, {flip} three times, and the {grip} three, {press} three, {grip} three again, with {stall} and the stick {F}' },
  { name: 'Swing 2 turn airplane', grip: 'tama', how: 'hanging, keep {press} held a little after it goes, stick {B}' },
  { name: 'Swing 3 turn airplane', grip: 'tama', how: 'hanging, keep {press} held all the way up, stick {B}' },
  { name: 'Swing 2 turn lunar', grip: 'tama', how: 'hanging, keep {press} held a little after it goes' },
  { name: 'Swing 2 turn spike', grip: 'ken', how: 'hanging, hold {press} till it goes, stick {B}' },
  { name: 'Juggle ghost lighthouse', grip: 'ken', how: '{toss}, {grip} {grip}, then {toss} with the ken in your hand, stick {F}' },
  { name: 'Juggle ghost juggle spike', grip: 'ken', how: '{toss}, {grip} {grip}, then {toss} {grip}, stick {B}' },
  { name: 'Juggle ghost stuntplane', grip: 'ken', how: '{toss}, {grip} {grip}, then {toss} with the stick {L}' },
  { name: 'Moshikame', grip: 'sara', how: 'sara big cup, then base cup, then big cup... {toss} as each lands' },
  { name: 'Stuntplane flip', grip: 'stunt', how: 'from a stuntplane, {flip}' },
  { name: 'Double stuntplane flip', grip: 'stunt', how: 'from a stuntplane, {flip} {flip}' },
  { name: 'Fast hands penguin grip', grip: 'stunt', how: 'from a stuntplane, {regrip} with the stick {B}' },
  { name: 'Penguin, fast hands ken grip', grip: 'stunt', how: 'from a stuntplane, {regrip} with the stick {B}, and {regrip} again' },
];

// ---- The controls, as thumbs and fingers have them (Finn, 2026-12-25: "fully optimize controls for kendama play. look at ergonomics etc.") ----
// What activities.js reads off the controller, keys and screen, made into step()'s input, kept from frame to frame in h (newHands()).
// aim: { x, y, held (toss), style (kenflip), b (grip), inward, stall } as they always were, and
//   r2: tosses too, so the thumb can stay on the kenflip and grip buttons all through a juggle; l2, put: down;
//   rx, ry: the right stick is the hand (Finn, 2026-12-26: "Skate 3 for kendama"): pulled back it sinks, flicked up from there it throws, as the park board pops (boarding.js).
//     With a part sitting: straight up a toss, off to the right a kenflip, to the left an inward one. With one in the air: a juggle, off to the right a double, to the left an inward one;
//     held up there and not let go, you keep what you catch, and it is a swap. The other stick is the wrist, as ever: where it all lands.
//     On a stall, pushed straight to a side: left a barrel roll, right a tre flip (on keys Z and C: tricks). Only there: a flip with the other stick to a side goes to that cup, straight (Finn, 2026-12-27).
//   keys: [J, K, L]: grip, kenflip and stall for the right hand, the left being on W A S D.
// The inward button may be let go before the flip or swap it is for: a tap of it lasts ARMED seconds, or until it is used.
const PULLED = 0.6, FLICKED = 0.5, SIDE = 0.4, BACK = 0.4, IN_TIME = 0.3, ARMED = 1.2;   // guesses: how far back the right stick is a pull, how far up a flick and how far off to the side counts, how near home is let go, and seconds from the one to the other
export const newHands = () => ({ side: 0, sided: false, pulled: false, since: 9, up: false, send: [], keep: false, in: false, armed: 0, wasIn: false, using: false, wasGo: false });
export function hands(h, aim, k, dt) {
  const rx = aim.rx || 0, ry = aim.ry || 0, out = Math.hypot(rx, ry), [j, kk, l] = aim.keys ?? [], [z, c] = aim.tricks ?? [], s = STATES[k.state];
  if (out < BACK) { h.sided = false; h.side = 0; h.up = false; }
  if (ry > PULLED) { h.pulled = true; h.since = 0; h.up = false; } else h.since += dt;
  if (h.pulled && h.since > IN_TIME) h.pulled = false;
  // A tre flip off a stall is flicked up and to the right, straight from the middle (Finn, 2026-12-31: "the flick is up and to the right").
  if (!h.pulled && !h.sided && !h.up && rx > 0.5 && ry < -0.5 && h.since > IN_TIME && k.phase === 'rest' && s.spot && s.grip === 'tama') { h.sided = true; h.side = 1; }
  if (h.pulled && ry < -FLICKED) {
    const way = Math.abs(rx) > SIDE ? Math.sign(rx) : 0;
    h.pulled = false; h.up = h.sided = true; h.in = way < 0;
    // Each is a button pressed and let go, a frame each. The second change of hands of a juggle waits to see whether the stick is let go.
    if (k.phase === 'rest') h.send.push(way ? 'flip' : 'toss', null);
    else if (!h.send.length && !h.keep) { h.send.push('alt', null); if (way > 0) h.send.push('flip', null); h.keep = true; }
  } else if (!h.pulled && !h.sided && Math.abs(rx) > 0.75 && Math.abs(rx) > Math.abs(ry)) { h.sided = true; if (k.phase === 'rest' && s.spot && s.grip === 'tama') h.side = Math.sign(rx); }
  // Let go: thrown back too. Still held up when that throw is due: kept.
  if (h.keep && !h.send.length) { if (!h.up) { h.send.push('alt', null); h.keep = false; } else if (k.phase !== 'fly') h.keep = false; }
  const now = h.send.length ? h.send.shift() : null;
  const trick = h.side < 0 || z ? 'barrel' : h.side > 0 || c ? 'tre' : null;
  const flip = !!aim.style || !!kk || now === 'flip' || !!trick, alt = !!aim.b || !!j || now === 'alt', go = flip || alt;
  if (aim.inward && !h.wasIn) h.armed = ARMED; else if (!aim.inward) h.armed = Math.max(0, h.armed - dt);
  h.wasIn = !!aim.inward;
  if (go && !h.wasGo) h.using = h.armed > 0 || !!aim.inward;
  else if (!go) { if (h.using) h.armed = 0; h.using = false; }
  h.wasGo = go;
  return { x: aim.x, y: aim.y, trick, toss: !!aim.held || !!aim.r2 || now === 'toss', flip, alt, inward: !!aim.inward || h.using || (h.in && !!now), stall: !!aim.stall || !!l, down: !!aim.l2 || !!aim.put, press: !!aim.press };
}

// Seconds a kenflip needs for the turns it has left, when `n` were asked for.
const flipNeeds = (left, n) => Math.max(0, left - TEMPO.early) * TEMPO.flip[n] + Math.min(1, left / TEMPO.early) * TEMPO.wrist;
const wrap = t => t - Math.round(t);              // turns, to the nearest whole: -0.5 to 0.5

export function createKendama({ rand = Math.random } = {}) {
  const k = {
    state: 'ken_grip', phase: 'rest',             // rest | fly | drop
    t: 0, swing: 0.25, swingV: 0,                 // swing: the hanging part's pendulum angle, radians
    y: HANG.ken, vy: 0, tilt: 0, spin: 0, tilt0: 0, // the part that flies: height in the hand's frame, turns
    pose: 'big', prev: 'big', poseT: 1,           // ken or sara grip: the cup up, the one before, how far round (0 to 1)
    flip: 0, asked: 0, flips: 0,                  // the ken in the hand: turns still to go; kenflips being turned, and done, this flight
    dir: 1,                                       // which way the ken turns: 1 regular, -1 inward
    rolls: 1,                                     // -1: what is left of its turn in k.flip goes the other way than dir, as an odd tap sent it
    hands: [], home: 'ken',                       // each change of hands this flight, { atRest, turns, dir }; the grip a juggle comes back to
    base: 0, turnBy: 0, turned: 0, turns: 0,      // tama grip: the turns the ken starts from, the part turn over to where it lands, done so far; whole turns on top
    trick: 'flip', spun: 0, spinTo: 0,            // what the whole turns are (flip, barrel or tre), how much of them is done, and where this stretch of the flight takes it
    taps: 0, tapped: 0, hit: 0, way: 1,                   // tama grip: taps asked for, and done, this flight; which way it spins, 1 as thrown, each tap turning it round; hit: how far round the last one met it
    did: [], todo: [],                            // this flight so far, in order: { flip: n, dir }, { tap: n } or a change of hands; and what was pressed and waits its turn
    stall: false, stay: null,                     // the stall button's say in this flight, and the position a centred stick stands for in it
    score: 0,                                     // the line's points: a move each, more for flips, juggles, swaps and new moves
    from: null, dest: null, queued: -1,             // dest: the state a flying ken is going to land in
    lean: 0, leanV: 0, steady: 0, pending: null,  // a stall's balance, how long it has sat, what it counts for once it has
    stale: null,                                  // the stick as it was held at the landing, until it moves
    altT: 0, altArmed: false, altUsed: false,     // the grip button: how long it has been held, and what a release would do
    line: [], names: [], landed: [], mosh: 0, wasToss: true, wasFlip: true, wasAlt: true, wasStall: true, wasDown: true, wasPress: true, call: null,
    rate: 0,                                      // how fast the ken comes round to the hand in a juggle, turns a second
    next: null,                                   // a change of hands asked for, till what you hold is thrown: { dir, turns, atRest }
    other: null,                                  // the part on its way into the hand just after that: { what, y, vy, left: seconds }
    tight: false,                                 // thrown to be caught again: a juggle, known before the ken left
    stallToo: false,                              // the stall button pressed while a change of hands was still to come
    locked: false,                                // let go of all at once: ken and tama fly as one, to be caught in another grip: { ...REGRIPS, T: seconds }
    pressed: 0,                                   // pressures one after another
    fast: 0,                                      // fast hands one after another
    roll: 0, earths: 1, over: -1,                           // ken held: how far the tama has turned over in this flight, to have its hole where the spike will be; and the turns asked of an earth turn
    out: 0, out0: 0,                              // how far ahead what hangs is swung, radians, and where the swing began
    aimed: null,                                  // the stick as a button was pressed on a stall still rocking
    open: 0,                                      // seconds till a kenflip from small cup is thrown, the ken being straightened
    flipRate: 0,                                  // turns a second a kenflip is going at, for what draws it
    holding: false, turnsHeld: 0,                 // the button that swung it is still down; and the turns that has asked for
    swung: false,                                 // this flight began as a swing
    insta: false, instas: 0, sat: 9,              // thrown again off a stall with no pause; how many in a row; seconds since the last landing
    folded: null,                                    // tama grip: turns the first tap took from the tip over into the whole ones (kenMesh.js)
    half: false,                                  // the ken goes half a turn further, to be caught at its other end: ken grip to sara grip or back
    flipT: -1, flipHeld: 0,                       // seconds the kenflip button has been down, and the turns that has asked for, 0 if it was not what threw it
    altHeld: false,                               // the grip button still down from the swap in the air
  };
  const grip = () => STATES[k.state].grip;
  const held = () => grip() === 'tama' || grip() === 'stunt' ? 'tama' : 'ken';   // which part is in the hand
  const hanging = () => k.state === HANGING[grip()];
  // Where the flying part is caught: the cup up now, or in tama grip the spot the move goes to.
  k.contact = () => held() === 'ken' ? (k.taps ? -KNOCKS[0] : POSES[k.pose].at[1] + (k.pose === 'sspike' && k.phase === 'fly' && !k.locked ? CHOP * k.poseT : 0)) : k.taps ? TAP_Y : KEN_SPOTS[STATES[k.dest].spot].at + (k.dest === 'stunted' && (k.turns || k.hands.length) ? RAISED : 0);
  // Seconds until the flying part comes down to where it is caught.
  k.timeLeft = () => k.locked ? Math.max(0, k.locked.T - k.t) : (k.vy + Math.sqrt(Math.max(0, k.vy * k.vy + 2 * G * (k.y - k.contact())))) / G;
  // A change of hands meets it in the hand, not on the cup or the held tama. The ken is let go of and caught standing spike up (sara grip: spike down, by the sarado).
  const homePose = () => k.home === 'sara' ? 'sbase' : 'spike';
  const level = what => what === 'tama' ? 0 : -POSES[homePose()].hold[1] * POSES[homePose()].y[1];
  const handLevel = () => level(held() === 'ken' ? 'tama' : 'ken');
  k.handIn = () => (k.vy + Math.sqrt(Math.max(0, k.vy * k.vy + 2 * G * (k.y - handLevel())))) / G;
  k.due = () => k.next ? k.handIn() : k.timeLeft();
  // Seconds till what you hold is thrown, for a change of hands that is coming.
  k.throwIn = () => k.handIn() - (held() === 'ken' ? TEMPO.lead : TEMPO.back);
  // How fast it will be thrown (m/s): the hand is going that fast as it lets go.
  k.throwAt = () => held() === 'ken' ? (k.next?.ghost ? G * TEMPO[ghostTo()] / 2 : k.todo[0]?.do === 'swap' ? G * TEMPO.juggle[k.next?.turns ?? 1] / 2 : 0.1 / TEMPO.toTama + G * TEMPO.toTama / 2) : 0.08 / TEMPO.thrown + G * TEMPO.thrown / 2;
  // A ghost, and where to: back to the hand (the next change is asked for already), a stuntplane with the stick to the left, or a lighthouse.
  const ghosting = () => held() === 'tama' && !!k.hands.at(-1)?.ghost, ghostTo = () => k.todo[0]?.do === 'swap' ? 'ghost' : k.next.stunt ? 'ghostStunt' : 'ghostOn';
  // What would happen if it landed now: { ok, why }.
  k.judge = () => {
    if (k.locked) return { ok: true };
    if (held() === 'tama') {
      const s = KEN_SPOTS[STATES[k.dest].spot];
      if (Math.abs(k.spinTo - k.spun) > 0.12) return { ok: false, why: `the ${{ flip: 'flip', barrel: 'barrel roll', tre: 'tre flip' }[k.trick]} was not round` };
      return Math.abs(wrap(k.tilt - s.hole)) > s.tol ? { ok: false, why: 'came in crooked' } : { ok: true };
    }
    if (k.poseT < READY) return { ok: false, why: 'the ken was still turning' };
    if (k.flip > TEMPO.early) return { ok: false, why: 'the flip was not round' };
    if ((k.pose === 'spike' || k.pose === 'sspike') && Math.abs(wrap(k.tilt - (k.hands.length ? 0 : POSES[k.pose].hole))) > 0.13) return { ok: false, why: k.spin || k.pose === 'sspike' ? 'the hole was not round' : 'it was still swinging' };
    if (STATES[ON[k.pose]].balance && Math.abs(wrap(k.tilt)) > 0.2) return { ok: false, why: 'the hole was not down' };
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
    k.line = []; k.names = []; k.landed = []; k.mosh = 0; k.score = 0;
  }
  function clearFlight() {
    k.flip = 0; k.rolls = 1; k.asked = 0; k.flips = 0; k.dir = 1; k.hands = []; k.altHeld = false;
    k.base = 0; k.turnBy = 0; k.turned = 0; k.turns = 0; k.trick = 'flip'; k.spun = 0; k.spinTo = 0; k.queued = -1;
    k.taps = 0; k.tapped = 0; k.way = 1; k.stall = false; k.stay = null; k.did = []; k.todo = []; k.locked = false; k.next = k.other = null; k.tight = k.stallToo = false;
    k.roll = 0; k.earths = 1; k.half = false; k.swung = false; k.turnsHeld = 0; k.insta = false; k.folded = null;
  }
  // The cup or stall the wrist brings up: the stick's, or with the stall button that position's stall.
  function wantPose(input, own) {
    if (grip() === 'sara') return saraPoseOf(input.x, input.y);
    const s = k.stay ? own : input, p = k.stay && stickWay(s) === 'centre' ? k.stay : poseOf(s.x, s.y);
    return k.stall ? STALLED[p] ?? p : p;
  }
  const unstale = input => k.stale ? { x: 0, y: 0 } : input;
  function drop(ev, why) {
    ev.push({ type: 'miss', why });
    endLine(ev, false);
    k.phase = 'drop'; k.t = 0;
    clearFlight();
    k.state = HANGING[grip()];
    k.y = HANG[grip()];
    k.swing = 0.35 * (rand() < 0.5 ? -1 : 1); k.swingV = 0;
    k.lean = k.leanV = 0; k.pending = null; k.out = 0; k.instas = 0;
  }
  // A flight with changes of hands, said in the order it went: 'kenflip juggle', 'swap double tap'. Changes one after another are said together.
  function chain() {
    const TIMES = ['', '', 'double', 'triple'], out = [];
    for (let i = 0; i < k.did.length; i++) {
      const d = k.did[i];
      if (d.flip) out.push(d.dir < 0 ? 'inward' : '', d.half ? d.flip < 1 ? 'half' : `${d.flip}.5` : TIMES[d.flip], i ? 'late' : '', 'kenflip');   // late: gone again before the tama is down (GROUND_TRUTH)
      else if (d.tap) out.push(tapWord(d.tap), 'tap');
      else if (d.ghost) { out.push('ghost'); if (k.did[i + 1]?.turns) { i++; out.push('juggle'); } }
      else {
        const run = [d]; while (k.did[i + 1]?.turns && !k.did[i + 1].ghost) run.push(k.did[++i]);
        const half = run.some(h => h.half), most = Math.max(...run.map(h => h.turns)), ways = run.map(h => h.dir < 0 ? 'inward' : 'regular'), same = ways.every(w => w === ways[0]), juggles = run.length >> 1;
        out.push(same ? (ways[0] === 'inward' ? 'inward' : '') : run.length === 2 ? ways.join('-') : 'mixed', half && juggles ? `${most}.5` : TIMES[most], most > 1 && juggles && !half ? 'flip' : '',
          ...(a => run.length > 2 && run[0].to === 'ken' ? a.reverse() : a)([juggles > 1 ? `${juggles} juggle` : juggles ? 'juggle' : '', !(run.length % 2) ? '' : juggles || !d.atRest ? 'swap' : d.to === 'tama' ? 'toss' : 'trade']));   // out of tama grip the swap comes first, to have the ken
      }
    }
    return out.filter(Boolean).join(' ');
  }
  // A kenflip has come round.
  // How far the ken is rolled over to small cup, 0 to 1.
  const smallness = k.smallness = () => k.pose === 'small' ? k.poseT : k.prev === 'small' ? 1 - k.poseT : 0;
  const unroll = left => { k.open = Math.max(0, Math.min(k.open, (TEMPO.open + Math.max(0, CLEAR - k.t)) * smallness(), left - 0.05 - (k.flip - TEMPO.early) * TEMPO.flip[k.asked])); };   // before it is flipped, if there is time
  function flipDone() {
    k.flip = 0; k.open = 0; k.rolls = 1;
    const half = k.half && held() === 'ken' && k.hands.length > 0;     // its other end, in a swap or a juggle: done with, so there can be another
    if (!k.asked && !half) return;
    if (half) k.half = false;
    k.flips += k.asked;
    k.did.push({ flip: k.asked || 0.5, half, dir: k.dir });     // caught: one more after this is a late one, a flip of its own (Finn, 2026-12-29: "juggle ken ken in a way that's distinct from ... double late kenflip")
    k.asked = 0;
  }
  const tapWord = n => ['', 'single', 'double', 'triple'][n] ?? `${n}`;
  const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const hands0 = () => k.did.filter(d => d.flip);
  // early: turns the ken still had to go, which kenMesh.js lets the wrist finish.
  function land(ev, input, early = 0) {
    const to = held() === 'ken' ? ON[k.pose] : k.dest, m = moveFor(k.from, to), dest = STATES[to].name.toLowerCase();
    const hole = KEN_SPOTS[STATES[to].spot]?.hole ?? (k.hands.length ? 0 : POSES[STATES[to].pose].hole), lock = k.locked, half = k.half && held() === 'ken' && !k.hands.length;
    const off = wrap(k.tilt - hole), kens = hands0(), n = kens[0]?.flip || k.turns, times = ['', '', 'Double ', 'Triple '][n] ?? `${n} `;
    k.state = to; k.phase = 'rest'; k.y = held() === 'ken' ? k.contact() : KEN_SPOTS[STATES[to].spot].at; k.vy = 0; k.tilt = Math.round(k.tilt - hole) + hole;
    k.flip = 0; k.rolls = 1; k.asked = 0;
    // The name: what changed hands, kenflips (from the spike back onto it, a whirlwind), turns of the ken in tama grip.
    let name = m.name, id = m.id, goal = m.goal ?? m.id;
    const goals = [], hands = k.hands, juggles = hands.length >> 1, odd = hands.length % 2, inward = (kens[0]?.dir ?? k.dir) < 0, late = kens.slice(1).map(d => `${['', '', 'double ', 'triple '][d.flip]}late ${d.dir < 0 ? 'inward ' : ''}kenflip `).join('');
    const taps = k.did.reduce((sum, d) => sum + (d.tap ?? 0), 0), tapMost = Math.max(0, ...k.did.map(d => d.tap ?? 0));
    if (half || k.did.some(d => d.half)) goals.push('half_flip');
    k.fast = lock && !lock.cup && !lock.press ? k.fast + 1 : 0;
    if (lock?.press) { ({ name, id } = lock); goal = 'pressure'; k.pressed++; if (k.pressed >= 3) goals.push('pressure3'); }
    else if (lock) { ({ name, id } = lock); goal = id === 'stunt_regrip' ? id : lock.cup ? 'regrip' : 'fast_hands'; if (!lock.cup) goals.push('fast_hands'); if (k.fast >= 3) goals.push('fast_three'); }
    else if (hands.length) {
      const most = Math.max(...hands.map(h => h.turns)), same = hands.every(h => h.dir === hands[0].dir);
      name = `${chain()} ${dest}`;
      name = name[0].toUpperCase() + name.slice(1); id = slug(name);
      if (id === 'trade_bird' && k.from === 'planed') name = '1.5 swap bird';     // Finn's name for it (2026-12-31): "1.5 means like the rotations of the ken". Its id stays, for what is saved
      if (juggles && k.did[0].flip) goals.push('flip_juggle');
      if (k.did.some((d, i) => d.tap && k.did[i - 1]?.turns)) goals.push('swap_tap');
      if (juggles) goals.push('juggle'); if (juggles > 1) goals.push('juggle2');
      if (odd) { if (held() === 'tama') goals.push('swap'); else if (to === 'spiked') goals.push('trade'); }
      if (hands.some(h => h.ghost)) goals.push('ghost'); if (hands.some((h, i) => h.ghost && hands[i + 1])) goals.push('ghost_juggle'); if (to === 'stunted') goals.push('ghost_stunt');
      if (most > 1) goals.push('multi_swap');
      if (same && hands[0].dir < 0) goals.push(juggles ? 'inward_juggle' : 'inward_swap');
    } else if (k.flips && !half && k.from === to && (to === 'spiked' || to === 'downspiked')) {
      const down = to === 'downspiked' ? 'downspike ' : '';
      name = `${inward ? 'inward ' : ''}${times.toLowerCase()}${down}whirlwind${late && ` ${late.trim()}`}`; name = name[0].toUpperCase() + name.slice(1); id = late ? slug(name) : down ? 'down_whirlwind' : 'whirlwind'; goal = 'whirlwind';
    } else if (half) { name = `${inward ? 'inward ' : ''}${k.flips ? `${k.flips}.5` : 'half'} kenflip ${dest}`; name = name[0].toUpperCase() + name.slice(1); id = slug(name); goal = GOAL_OF[to]; }
    else if (k.flips) { name = `${inward ? `Inward ${times.toLowerCase()}kenflip` : times ? `${times}kenflip` : 'Kenflip'} ${late}${m.name.toLowerCase()}`; if (late) id = slug(name); }
    else if (k.turns && m.from === m.to) {
      const what = { flip: 'flip', barrel: 'barrel', tre: 'tre flip' }[k.trick];
      if (k.trick !== 'flip') { name = `${STATES[to].name} ${what}`; goal = k.trick; }
      if (inward) name = to === 'planed' && k.trick === 'flip' ? 'Inward jumping stick' : `${STATES[to].name} inward ${what}`;   // an inward lunar is a stall: the way it turned goes by the flip
      if (times) name = times + name.toLowerCase();
      if (times || k.trick !== 'flip') id = slug(name);
    } else if (k.turns) {
      name = STATES[m.from].spot ? `${times}${times ? STATES[m.from].name.toLowerCase() : STATES[m.from].name} ${inward ? 'inward ' : ''}flip, ${to === 'planed' ? 'in' : dest}` : `${inward ? 'Inward ' : ''}${k.turns} turn ${dest}`;
      id = slug(name);
    }
    else if (HOPS[to] && k.from === to) { name = HOPS[to]; id = slug(name); goal = GOAL_OF[to]; }
    if (!lock?.press) k.pressed = 0;
    if (k.earths > 1 && k.from === to) { name = `${['', '', 'Double', 'Triple'][k.earths]} ${m.name.toLowerCase()}`; id = slug(name); goals.push('double_earth'); }
    if (k.over > 0 && !k.swung && k.from === to && !hands.length && !k.flips && !half && !lock && held() === 'ken' && (to === 'spiked' || to === 'downspiked' || STATES[to].balance)) { name = `Inward ${name[0].toLowerCase()}${name.slice(1)}`; id = slug(name); }
    if (k.tapped && !hands.length) {
      name = `${tapWord(k.tapped)} tap ${name[0].toLowerCase()}${name.slice(1)}`; name = name[0].toUpperCase() + name.slice(1); id = slug(name);
    }
    if (k.swung) {
      // How many whole turns are on top of what the landing needs: a 1 turn lighthouse is the least a swing can do there, a 1 turn airplane one and a half (GROUND_TRUTH).
      const whole = hands.length || k.tapped || k.flips ? 0 : held() === 'tama' ? k.turns + (Math.abs(k.base + k.turnBy) > 0.99) : k.earths > 1 ? k.earths : 0;
      name = hands.length || k.tapped || k.flips ? `Swing ${name[0].toLowerCase()}${name.slice(1)}` : `${k.dir < 0 && held() === 'tama' ? 'Inward swing' : 'Swing'} ${whole ? `${whole} turn ` : ''}${dest}`;
      id = slug(name); goals.push('swing'); if (to === 'spiked' && !hands.length) goals.push('swing_spike'); if (whole && held() === 'tama') goals.push('swing_turn');
    }
    if (kens.length > 1 || (kens.length && k.did[0].turns)) goals.push('late_kenflip'); if (k.did.some((d, i) => d.flip && k.did[i - 1]?.flip && k.did[i - 2]?.turns)) goals.push('ken_ken');
    k.instas = k.insta ? k.instas + 1 : 0;
    const plain = name;
    if (k.insta && !(HOPS[to] && k.from === to && name === HOPS[to])) { name = `Insta ${name[0].toLowerCase()}${name.slice(1)}`; id = slug(name); goals.push('insta'); if (k.instas >= 3) goals.push('insta3'); }
    if (taps) goals.push('tap'); if (tapMost >= 3) goals.push('tap3'); if (tapMost >= 6) goals.push('tap6');
    if (k.flips) goals.push('kenflip');
    if (k.did.some(d => d.flip > 1)) goals.push('double');
    if ((n > 2 && !hands.length) || kens.some(d => d.flip > 2)) goals.push('triple');
    if (inward && n && !hands.length) { goals.push('inward'); id = slug(name); }
    // Freestyle: a point a move, two more for each kenflip or turn, three a juggle, two a swap and two each turn past its first, two a tap, one for inward, one for a move not yet in this line.
    let pts = 1 + 2 * (k.flips + k.turns) + (k.trick === 'tre' ? k.turns : 0) + 3 * juggles + 2 * odd + 2 * taps + (inward && (n || hands.length) ? 1 : 0) + (k.line.includes(id) ? 0 : 1);
    if (held() === 'ken') pts += 2 * ((hands.at(-1)?.turns ?? 1) - 1);     // caught in the hand, the last swap's turns are not in k.turns
    pts += 2 * hands.slice(0, -1).reduce((sum, h) => sum + h.turns - 1, 0);
    const called = k.call && (k.call.name === name || k.call.name === plain);
    if (lock) pts += lock.press ? 2 : lock.cup ? 1 : 2 + Math.min(3, k.fast - 1);
    pts += 2 * (k.earths - 1) + (half ? 2 : 0) + (k.swung ? 1 : 0) + (k.insta ? 2 : 0) + 2 * Math.max(0, kens.length - 1);
    if (called) pts += 3;
    // What this landing is to the named lines, and to a 1-2-3 (the same trick once, twice, three times).
    k.landed.push({ to: hands.length || lock || half || k.from !== 'spiked' || to !== 'spiked' ? to : k.flips ? `ww${k.flips}` : 'earth', n,
      same: n && !hands.length && !k.tapped && !half && (k.from === to || k.flips) ? `${to} ${k.turns ? k.trick : 'kenflip'} ${k.dir} ${k.flips && k.from === 'spiked'}` : null });
    const lines = LINES.filter(l => k.landed.length >= l.steps.length && l.steps.every((s, i) => k.landed[k.landed.length - l.steps.length + i].to === s)).map(({ id, name }) => ({ id, name }));
    const [one, two, three] = k.landed.slice(-3);
    if (three?.n === 3 && two.n === 2 && one.n === 1 && three.same && one.same === three.same && two.same === three.same) lines.push({ id: 'one_two_three', name: `1-2-3 ${k.turns ? m.name.toLowerCase().replace('flip', k.trick === 'flip' ? 'flip' : k.trick === 'tre' ? 'tre flip' : 'barrel') : k.from === 'spiked' ? 'whirlwind' : 'kenflip'}s` });
    k.score += pts + LINE_PTS * lines.length;
    k.line.push(id); k.names.push(name);
    const e = { type: 'land', move: id, name, goal, goals, flips: k.flips, juggles, swap: odd === 1, inward: inward && !!(n || hands.length), taps, spot: k.pose, score: k.score, pts, kinds: new Set(k.line).size, called, early };
    const lineCalled = lines.some(l => l.name === k.call?.name);
    if (lineCalled) k.score += 3;
    if (called || lineCalled || (k.call && k.call.grip !== grip() && !k.call.name.startsWith('Around'))) k.nextCall();
    const out = [e, ...lines.map(l => ({ type: 'line', ...l }))];
    // A stall starts as far off balance as it came in, and counts once it sits.
    k.stale = Math.max(Math.abs(input.x), Math.abs(input.y)) > 0.35 ? { x: input.x, y: input.y } : null;
    if (lock?.up) { k.prev = 'sspike'; k.poseT = 0; }   // caught with the ken on top: the wrist brings it round
    if (STATES[to].balance) { k.steady = 0; k.lean = 3 * off + (rand() - 0.5) * 0.08; k.leanV = (rand() - 0.5) * 1.2; k.pending = out; }
    else ev.push(...out);
    if (m.name.endsWith('oshikame')) { if (id === m.id) { k.mosh++; ev.push({ type: 'mosh', n: k.mosh }); } else k.mosh = 0; } else k.mosh = 0;
    k.flips = 0; k.hands = []; k.altHeld = false; k.turns = 0; k.spun = 0; k.spinTo = 0; k.taps = 0; k.tapped = 0; k.stall = false; k.stay = null; k.did = []; k.todo = []; k.locked = false; k.next = k.other = null; k.tight = k.stallToo = false;
    k.roll = 0; k.earths = 1; k.half = false; k.swung = false; k.turnsHeld = 0; k.insta = false; k.folded = null; k.sat = 0;
  }
  // Sends the flying part up. high: the kenflip button (a kenflip in ken or sara grip, a turn of the ken in tama grip).
  // stall: the stall button sent it, to the stall of where it is or where the stick points, or back from there.
  // swung: out of a swing, with whatever was pressed on the way out still waiting its turn.
  function toss(ev, input, high, stall, swung) {
    const todo = swung ? k.todo : [], insta = !hanging() && held() === 'tama' && k.sat < INSTA;
    k.from = k.state;
    clearFlight(); k.todo = todo; k.swung = !!swung; k.insta = insta;
    if (grip() === 'stunt') { if (hanging()) stunt(ev); else if (high) stuntFlip(ev); else regrip(ev, input); return; }
    const own = unstale(input);
    if (grip() !== 'sara') k.stall = !!(stall || input.stall);
    if (stall) {
      const here = hanging() ? null : STATES[k.state].pose ?? k.state, aim = held() === 'tama' ? stickSpot(own) : poseOf(own.x, own.y);
      if (stickWay(own) === 'centre' || (STALLED[aim] ?? aim) === here) k.stay = here ?? (held() === 'tama' ? 'lunar_st' : 'big');
      if (UNSTALLED[k.stay]) { k.stay = UNSTALLED[k.stay]; k.stall = false; }
    }
    k.home = grip() === 'sara' ? 'sara' : 'ken';
    if ((high || swung) && input.inward) k.dir = -1;
    let apex;
    if (held() === 'ken') {
      apex = hanging() ? (high ? HANG_HIGH : HANG_TOP) : Math.min(0.42, k.y + (high ? HIGH : LIFT));
      k.tilt0 = hanging() ? k.swing / Math.PI : STATES[k.state].balance ? k.lean / 6 : (rand() - 0.5) * 0.03;
      if (high) { k.flip = k.asked = 1; k.open = 1; unroll(0.5); }
      k.base = hanging() ? 0 : POSES[STATES[k.state].pose].hole;
    } else {
      k.dest = tamaDest({ ...(k.stay ? own : input), trick: input.trick }, high);
      if (k.state === 'planed' && k.dest === 'planed') high = true;      // in and out of the same hole: a jumping stick, as a toss off the spike is an earth turn
      apex = KEN_SPOTS[STATES[k.dest].spot].at + (high ? 0.20 : 0.10);
      apex = Math.max(apex, k.y + (high ? 0.16 : 0.07));
      k.tilt0 = STATES[k.state].balance ? k.lean / 8 : k.swing / 5;
      // Where the ken's turn starts, how far it tips over to where it lands, and the whole turns on top.
      k.base = KEN_SPOTS[STATES[k.state].spot]?.hole ?? 0;
      k.turns = k.spinTo = high ? 1 : 0;
      k.trick = high && !hanging() ? input.trick ?? 'flip' : 'flip';
      k.turnBy = over(k.base, KEN_SPOTS[STATES[k.dest].spot].hole);
      if (k.dir < 0 && k.turnBy > 0 && hanging()) k.turnBy -= 1;       // inward from hanging: over the other way
    }
    if (swung) {
      // From out ahead, already on its way over: the tama with its hole swinging up and away from you, the ken with its spike coming toward you. The tug takes it on the same way.
      const lie = k.out / (2 * Math.PI);
      k.y = held() === 'ken' ? TIE - Math.cos(k.out) * STRING : -Math.cos(k.out) * (STRING + TIE);
      k.tilt0 = 0; k.base = held() === 'ken' ? -lie : lie;
      if (held() === 'tama') k.turnBy = swungBy(k.dest);
      apex = 0;
    }
    k.vy = Math.sqrt(2 * G * Math.max(0.02, apex - k.y));
    if (swung) { const T = TEMPO.swing + (held() === 'tama' ? 0.12 * Math.max(0, Math.abs(k.turnBy) - 0.6) + (k.dest === 'planed' || k.dest === 'stilt_st' ? 0.07 : 0) : 0.04); k.vy = (k.contact() - k.y) / T + G * T / 2; }
    if (k.state === 'sara_grip' && !high && wantPose(input, own) === 'sspike') k.vy = (POSES.sspike.at[1] + CHOP - k.y) / TEMPO.downspike + G * TEMPO.downspike / 2;   // up in front of you, and hardly down again before the spike comes to it from above
    k.up = k.vy / G;
    // Which way the tama turns over: away from you, and toward you with the inward button held (Finn, 2026-12-31, of the bird flip: "have it flip the opposite way"; and of the earth turn: "it does an inward earth turn still ... do the inward one when you hold L1").
    k.over = input.inward ? 1 : -1;
    // Off the spike the tama spins once, timed to come round as it comes back down: an earth turn.
    // The same off a bird with the stick held for another: a bird flip.
    k.spin = swung ? 0 : k.state === 'spiked' || (STATES[k.state].balance && held() === 'ken' && ON[wantPose(input, own)] === k.state) ? k.over * G / (2 * k.vy) : 0;
    k.tilt = k.base + k.tilt0;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'pop', from: k.state, high, swung: !!swung, insta });
    k.out = swung ? k.out : 0;
  }
  // Stuntplane: the ken is lifted straight up under the tama, no turn in it, and the hole pressed down on its spike (the hand goes up after it:
  // kenMesh.js). On it, the same button lets the locked kendama go, rising a little, and the hand catches it again by the ken, on the spike.
  function stunt(ev) {
    const T = TEMPO.stunt;
    k.dest = 'stunted'; k.base = 0; k.tilt0 = k.swing / 5;
    k.vy = (k.contact() - k.y) / T + G * T / 2; k.up = k.vy / G; k.spin = 0; k.tilt = k.tilt0;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'pop', from: k.from, high: false });
  }
  // Off a stuntplane the ken is thrown up in front of the hand, once round, and the hole pressed down on it again (Finn, 2026-12-31: "stunt plane like flips back to stunt plane").
  function stuntFlip(ev) {
    const T = TEMPO.stuntFlip;
    k.dest = 'stunted'; k.home = 'ken'; k.base = 0; k.tilt0 = 0; k.turns = k.spinTo = 1; k.y = KEN_SPOTS.stunt.at;
    k.vy = (k.contact() - k.y) / T + G * T / 2; k.up = k.vy / G; k.spin = 0; k.tilt = 0;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'pop', from: k.from, high: true });
  }
  // Let go of all of it and catch it again in another grip (REGRIPS): it rises a little, as one, and nothing about it turns. False if there is no such grip from here.
  function regrip(ev, input, list = REGRIPS) {
    const from = k.state, all = list.filter(m => m.from === from), way = stickWay(input), m = all.find(m => m.way === way) ?? all[0];
    if (!m) return false;
    clearFlight(); k.stale = null; k.from = from;
    const to = STATES[m.to];
    k.locked = { ...m, T: m.press ? TEMPO.press : m.cup ? TEMPO.regrip : TEMPO.fast };
    k.home = to.grip === 'sara' || STATES[from].grip === 'sara' ? 'sara' : 'ken';
    k.state = HANGING[to.grip];
    if (to.pose) { k.prev = k.pose = to.pose; k.poseT = 1; k.tilt = POSES[to.pose].hole; } else { k.dest = m.to; k.tilt = KEN_SPOTS[to.spot].hole; }
    if (m.press && input.inward) k.dir = -1;         // over the other way
    k.phase = 'fly'; k.t = 0; k.y = k.contact(); k.up = k.locked.T / 2; k.vy = G * k.up; k.spin = 0;
    ev.push({ type: 'pop', from, high: false, locked: true });
    return true;
  }
  // The regrip button with the ken in the air: it goes half a turn further and is caught at its other end, by the sarado out of ken grip and by the handle out of sara grip
  // (GROUND_TRUTH: "each half turn brings the other end to the hand"). Out of a kenflip, or a plain toss, at once, and with the ken caught again and the tama up; in a swap or a juggle, when the ken is caught.
  function otherEnd(ev, input) {
    const to = k.home === 'sara' ? 'ken' : 'sara';
    if (held() === 'tama') { k.home = to; k.half = !k.half; if (k.next) { if (k.tapped) k.spinTo += k.way * (k.way * (k.spinTo - k.spun) > 0.6 ? -0.5 : 0.5); else k.turnBy += k.dir * 0.5; } }
    else if (k.next || k.todo.some(a => a.do === 'swap')) { k.home = to; k.half = !k.half; return; }
    else if (k.half || k.stall || !roomFor(flipNeeds(k.flip + 0.5, k.asked || 1), TEMPO.wrist / 2)) return;
    else { k.half = true; k.home = to; k.flip += 0.5; k.state = HANGING[to]; k.prev = k.pose = wantPose(input, unstale(input)); k.poseT = 1; }
    ev.push({ type: 'end', to });
  }
  // The short way from one tip of the ken to another, either way over.
  const over = (from, to) => to - from > 0.5 ? to - from - 1 : to - from < -0.5 ? to - from + 1 : to - from;
  // The turns from one tip of the ken round to another, the way it is turning: a whole turn, near enough.
  const round = (from, to, dir, least = LEAST) => { const part = ((dir * (to - from)) % 1 + 1) % 1; return part < least ? part + 1 : part; };
  // A change of hands (Finn, 2026-12-26: "the juggles looked kind of crazy"; then "good animations for juggling and kenflips and swaps ... it all kind of builds on the same stuff").
  // Asked for, it is not done at once: the hand has to be there. As in Finn's clips, the ken is stood spike up while the hand dips, let go of just before the
  // tama is down (TEMPO.lead), and the tama caught in the hand beside it. A juggle throws the tama back up just before the ken is down (TEMPO.back), and catches the ken by the handle.
  // Tapped on a cup or a stall, what sits there is popped up first. The ken comes down on the tama by the stick, as a toss in tama grip does, or the tama on whatever the wrist brings up.
  // A ghost (Finn, 2026-12-31: "you kind of throw it like flat, and it just pops up that just tiny little quarter turn ... it's not doing a flip"): the same change of hands, but the ken is let go of lying flat, spike away
  // from you, and only comes up a quarter of a turn, to stand on the tama, be pressed onto (a stuntplane) or be caught by the handle again.
  function ask(input, atRest, ghost = false) {
    k.next = { dir: input.inward && !ghost ? -1 : 1, turns: 1, atRest, ...(ghost && { ghost }) };
    // Asked for just after a high throw (to a lunar): it does not go so high after all, or a juggle to small cup would be up there for ever.
    if (held() === 'tama' && k.hands.length && !k.tapped && k.t < 0.25 && k.t + k.handIn() > TEMPO.juggle[1] + 0.1 + TEMPO.more * k.turns) { const T = TEMPO.juggle[1] + 0.1 + TEMPO.more * k.turns - k.t; k.vy = (level('ken') - k.y) / T + G * T / 2; }
    if (held() === 'ken') { if (!k.swung && (k.spin || k.base)) { k.spin = k.base = k.roll = 0; k.tilt = k.tilt0 = 0; } return; }
    // Off a tap it goes on the way that knocked it, and only as far as it takes to stand up for the hand: 297 degrees from the tap (Finn, 2026-12-31: "it should rotate off that 3rd tap ... maybe a little more than 270 degrees and then be caught roughly back in Ken grip").
    // It went by k.dir alone, which is the other way after an odd tap, and a turn too many after an even one.
    if (k.tapped) { const way = k.way * k.dir, by = round(k.base + k.turned + k.dir * k.spun, POSES[homePose()].tip, way, 0); k.turnBy = k.turned; k.spinTo = k.spun + k.way * (by > 0.98 ? 0 : by); return; }
    // The ken now has to come round standing up for the hand: on the way it is turning, half a turn or more from here.
    if (ghosting()) { k.turnBy = over(k.base, 0); return; }
    const now = k.base + k.turned, tip = POSES[homePose()].tip - (k.tapped ? 0 : LAID), by = round(now, tip, k.dir, k.hands.length ? 0.1 : 0.45);
    k.turnBy = k.turned + k.dir * by;
  }
  function change(ev, input) {
    const { turns, atRest, ghost, stunt: under } = k.next, was = k.state, toTama = held() === 'ken', left = Math.max(0, k.handIn()), y = k.y, vy = k.vy;
    // A juggle's ken goes one way, inward if either half of it was asked for so (Finn, 2026-12-31, of a regular-inward juggle: "the ken should just rotate inward").
    const dir = toTama ? !ghost && k.todo[0]?.do === 'swap' && k.todo[0].inward ? -1 : k.next.dir : k.hands.length && !k.hands.at(-1).ghost ? k.dir : k.next.dir;
    const late = Math.min(0.03, Math.max(0, -k.throwIn()));   // it was due part of a frame ago
    k.next = null;
    k.other = { what: toTama ? 'tama' : 'ken', y, vy, left };
    k.hands.push({ atRest, turns, dir, to: toTama ? 'tama' : 'ken', half: !toTama && k.half, ...(ghost && { ghost }) }); if (!toTama) k.half = false;
    k.roll = 0; k.did.push(k.hands.at(-1));
    k.stall = (!!input.stall || k.stallToo) && k.home !== 'sara'; k.stay = null; k.queued = -1; k.spin = 0;
    const lying = ghost && k.prev === 'spike' ? POSES.big.tip * k.poseT : POSES[k.poseT < 0.5 ? k.prev : k.pose].tip;
    const lay = ghost || k.tapped ? 0 : LAID, tip = toTama ? lying - lay - k.dir * k.rolls * k.flip : 0;
    const rolls = !toTama && k.tapped ? k.way : 1, rest = toTama ? 0 : Math.max(0, rolls * (k.dir * (k.turnBy - k.turned) + (k.trick === 'flip' ? k.spinTo - k.spun : 0)));
    k.asked = 0; k.flip = 0; k.rolls = 1; k.turned = 0; k.trick = 'flip'; k.spun = 0; k.taps = 0; k.tapped = 0; k.way = 1; k.hit = 0;
    k.tilt0 = (rand() - 0.5) * 0.03;
    let T;
    if (toTama) {
      k.dir = dir;
      k.state = 'tama_grip';
      k.tight = k.todo[0]?.do === 'swap';
      if (ghost) { k.stall = false; k.dest = under ? 'stunted' : 'lh_st'; if (under) k.state = 'stunt_grip'; } else k.dest = tamaDest(input, false);
      const s = KEN_SPOTS[STATES[k.dest].spot];
      k.y = level('ken'); k.base = tip; k.turns = k.spinTo = turns - 1;
      if (ghost) { k.turnBy = over(tip, 0); T = TEMPO[k.tight ? 'ghost' : under ? 'ghostStunt' : 'ghostOn']; k.vy = ((k.tight ? 0 : k.contact()) - k.y) / T + G * T / 2; if (k.tight) k.tilt0 = 0; }
      else if (k.tight) { T = TEMPO.juggle[turns]; k.turnBy = dir * round(tip, POSES[homePose()].tip - lay, dir); k.vy = G * T / 2; k.tilt0 = 0; }
      else { k.turnBy = dir * round(tip + lay, s.hole, dir) + lay; T = (Math.abs(k.turnBy) > 1.2 ? TEMPO.toLunar : TEMPO.toTama) + TEMPO.more * (turns - 1); k.vy = (s.at - k.y) / T + G * T / 2; }
    } else {
      k.state = HANGING[k.home]; k.prev = k.pose = homePose(); k.poseT = 1; k.tight = false;
      k.base = 0; k.turnBy = 0; k.turns = k.spinTo = 0;
      k.flip = rest; k.rolls = rolls; k.rate = rest / Math.max(0.03, left);
      const flips = k.todo.findIndex(a => a.do !== 'flip'), kens = flips < 0 ? k.todo.length : flips;     // late kenflips already asked for: it is thrown as high as they need
      T = Math.max(TEMPO.thrown, kens ? 0.3 + 0.13 * kens : 0); k.y = 0; k.vy = POSES[wantPose(input, input)].at[1] / T + G * T / 2;
    }
    k.tilt = k.base + k.tilt0; k.up = k.vy / G;
    k.y += k.vy * late; k.vy -= G * late;
    k.phase = 'fly'; k.t = 0;
    ev.push({ type: 'swap', to: toTama ? 'tama' : 'ken', from: was, atRest, n: k.hands.length, inward: dir < 0 });
  }
  // Out of a swing the ken goes the way it is already turning: half round and a bit less or more to an airplane, a stilt or a lunar, and never less than all the way to a lighthouse (GROUND_TRUTH: whole turns land spike up, half turns spike down).
  const swungBy = to => { const h = ((k.dir * KEN_SPOTS[STATES[to].spot].hole) % 1 + 1) % 1; return k.dir * (h < 0.05 ? 1 : h) - k.base; };
  // Another turn of the ken in this swap: the grip button held, or the kenflip button. It is thrown higher to make room, with some to spare for a third.
  const turning = () => k.next && (held() === 'ken' || !k.hands.length) ? k.next : k.hands.at(-1);   // the change of hands the ken is turning for
  function swapTurn(ev) {
    if (k.next && held() === 'ken') { if (k.next.turns < MAX_FLIPS) ev.push({ type: 'turn', n: ++k.next.turns }); return; }   // not thrown yet: it is thrown that much higher
    const h = turning(), left = (held() === 'tama' ? Math.abs(k.spinTo - k.spun) + Math.abs(k.turnBy - k.turned) : k.flip) + (h.turns < MAX_FLIPS - 1 ? 2 : 1);
    const juggle = held() === 'tama' && (k.next || k.tight);      // caught in the hand, not balanced: no time to spare, or it goes out of sight
    if (h.turns >= MAX_FLIPS || !roomFor(juggle ? (left - (h.turns < MAX_FLIPS - 1 ? 1 : 0)) * TEMPO.swap : left * TEMPO.swap + 0.08, juggle ? 0.05 : 0)) return;
    h.turns++;
    if (held() === 'tama') { k.turns++; k.spinTo += k.way; } else k.flip += 1;
    ev.push({ type: 'turn', n: h.turns });
  }

  // Another turn out of a swing, of whichever part is up: three at most, and only while it is still rising far enough to have them.
  function swingTurn(ev) {
    k.turnsHeld++;
    if (k.hands.length || k.next || k.taps || k.tapped || k.todo.length) return;
    if (held() === 'ken') { if (k.earths >= MAX_FLIPS || !roomFor((k.earths + 1 + k.base + k.roll) * 0.17 + 0.05, 0)) return; ev.push({ type: 'turn', n: ++k.earths }); }
    else { if (k.turns >= MAX_FLIPS || !roomFor((k.spinTo - k.spun + 1 + Math.abs(k.turnBy - k.turned)) * TEMPO.swingTurn + 0.08, 0)) return; k.spinTo++; ev.push({ type: 'turn', n: ++k.turns }); }
  }

  // In tama grip, where the ken goes: by the stick (see the top). A flip off a stall with the stick let go comes back to it, and so does a barrel or a tre flip.
  const stickWay = ({ x, y }) => Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? 'centre' : Math.abs(y) >= Math.abs(x) ? (y > 0 ? 'forward' : 'back') : x < 0 ? 'left' : 'right';
  const stickSpot = input => ({ centre: 'lunar_st', forward: 'lh_st', left: 'inward_st', back: 'planed', right: 'stilt_st' })[stickWay(input)];
  function tamaDest(input, high) {
    const way = stickWay(input), there = stickSpot(input), again = !!input.trick || way === 'centre', at = !hanging() && STATES[k.state].spot ? k.state : null;
    if (k.stall) { const p = high && at && again ? at : k.stay && way === 'centre' ? k.stay : there; return STALLED[p] ?? p; }
    if (k.stay) return way === 'centre' ? k.stay : there;
    if (!at) return there;
    if (high) return again ? k.state : there;
    return there;
  }
  // Aimed somewhere else in the air: only if it is not down there already, and the ken can still be round (it turns no faster than a kenflip).
  function reaim(input) {
    const to = tamaDest(k.stay ? unstale(input) : input, false), was = k.dest, hole = KEN_SPOTS[STATES[to].spot].hole;
    if (to === was) return;
    const by = k.hands.length ? k.dir * round(k.base, hole, k.dir) : k.swung ? swungBy(to) : over(k.base, hole);
    k.dest = to;
    const T = k.y > k.contact() + 0.03 || k.vy > 0 ? k.timeLeft() : 0;
    if (T > AIM_LATE && Number.isFinite(T) && Math.abs(by - k.turned) + Math.abs(k.spinTo - k.spun) < (T - 0.08) / TURN_TIME) k.turnBy = by; else k.dest = was;
  }
  // The stall button in the air: what is being landed becomes its stall, or goes back. The ken tips on, the short way.
  function restall() {
    k.stall = !k.stall;
    if (held() !== 'tama') return;
    const to = STALLED[k.dest] ?? UNSTALLED[k.dest], by = wrap(KEN_SPOTS[STATES[to].spot].hole - KEN_SPOTS[STATES[k.dest].spot].hole);
    k.dest = to; k.turnBy += Math.abs(by) > 0.49 ? k.dir * (k.tapped ? k.way : 1) * 0.5 : by;
  }
  // A tap asked for while the ken is up: this stretch now ends with the base cup coming down on the tama (TAP_AT), and not where it was going to land.
  const nextTap = (from, way, least) => { const goal = (TAP_AT[way * k.dir] - k.base) * k.dir, part = ((way * (goal - from)) % 1 + 1) % 1; return from + way * (part < least ? part + 1 : part); };
  function askTap() {
    if (k.trick !== 'flip' || k.taps >= WAITING || k.taps + k.tapped >= TAPS || (!k.taps && k.timeLeft() < 0.03)) return;
    if (k.taps++) return;
    if (!k.tapped) {
      // All the turning as one, from the way up it will land: the tip over is no longer a thing of its own.
      const left = k.dir * k.spun + k.turned - k.turnBy;
      k.folded = { by: k.turnBy, dir: k.dir };
      if (!k.turns && !k.hands.length && !k.swung && k.turnBy < 0) k.dir = -1;   // it was going over the other way
      k.base += k.turnBy; k.turnBy = k.turned = 0; k.spun = k.dir * left;
    }
    // Asked for as it leaves a stall, it taps straight away: the first time the base cup comes round, with no turn more, and thrown no higher than that takes (Finn, 2026-12-31: "it's doing an extra turn into the tap. Have it just tap like straight away").
    const straight = !k.tapped && !k.hands.length && !k.swung && k.t < 0.2 && !!KEN_SPOTS[STATES[k.from].spot];
    k.spinTo = nextTap(k.spun, k.tapped ? k.way : 1, straight ? 0.03 : 0.12);
    if (straight) { const T = Math.max(TEMPO.straight - k.t, Math.abs(k.spinTo - k.spun) * TEMPO.swingTurn * 1.6, 0.2), vy = (k.contact() - k.y) / T + G * T / 2; if (vy < k.vy) { k.vy = vy; k.up = k.t + k.vy / G; } }
    else
    // Straight out of a swing it comes up into the first tap, and not up over the hand and down on it (Finn's swing 6 tap, IMG_0897: a third of a second from the swing to the tap).
    if (k.swung && !k.tapped && !k.hands.length && k.t < 0.06) { const T = Math.max(TEMPO.swingTap, Math.abs(k.spinTo - k.spun) * TEMPO.swingTurn * 1.6); k.vy = (k.contact() - k.y) / T + G * T / 2; k.up = k.vy / G; }
    // Pulled up from hanging, the same: round in one arc and into it.
    else if (!k.tapped && !k.hands.length && !k.turns && k.vy > 0 && k.from === 'tama_grip') { const T = Math.max(TEMPO.pullTap - k.t, Math.abs(k.spinTo - k.spun) * TEMPO.swingTurn * 1.6, 0.24), vy = (k.contact() - k.y) / T + G * T / 2; if (vy < k.vy) { k.vy = vy; k.up = k.t + k.vy / G; } }
    else if (k.vy > 0) roomFor(Math.abs(k.spinTo - k.spun) * TURN_TIME + 0.06, 0);
  }
  // The ken comes down on a tap: knocked up again, spinning the other way (GROUND_TRUTH), to the next one on the other side, or on round to where it lands.
  function tapOff(ev) {
    const way = k.way = -k.way;
    tapped();
    k.spun = k.hit = k.spinTo;
    if (k.taps) k.spinTo = nextTap(k.spun, way, 0.3);
    else { const to = way > 0 ? Math.ceil(k.spun - 1e-6) : Math.floor(k.spun + 1e-6); k.spinTo = Math.abs(to - k.spun) < 0.45 ? to + way : to; }
    k.tilt0 *= 0.5;
    knock(ev);
  }
  function tapped() {
    k.taps--; k.tapped++;
    if (k.did.at(-1)?.tap) k.did.at(-1).tap++; else k.did.push({ tap: 1 });
  }
  function knock(ev) {
    k.y = held() === 'tama' ? TAP_Y : k.contact(); { const T = k.taps ? TEMPO.tap : TEMPO.lastTap; k.vy = (k.contact() - k.y) / T + G * T / 2; } k.up = k.vy / G; k.t = 0;
    ev.push({ type: 'tap', n: k.tapped });
  }
  // Whether the flight has `need` seconds left in it (give or take): still rising, it is sent up enough to have them.
  function roomFor(need, give) {
    if (k.due() > need - give) return true;
    if (k.vy <= 0) return false;
    const T = need + 0.05;
    k.vy = ((k.next ? handLevel() : k.contact()) - k.y) / T + G * T / 2;
    if (k.spin) { k.spin = (k.over * k.earths - k.tilt) / (T - 0.05); k.tilt0 = k.tilt - k.spin * k.t; }   // and the tama's own turn still comes round just before the catch, however few frames there are
    return true;
  }
  // What flies, a frame on, and whether it has come down.
  function fly(ev, input, dt) {
    k.vy -= G * dt; k.y += k.vy * dt;
    if (k.locked) { if (k.t >= k.locked.T) land(ev, input); return; }
    // Out of a swing the tama goes once over, hole away from you and up and round, to have it down again (or where a downspike wants it) as it lands.
    if (k.swung && held() === 'ken' && !k.hands.length) {
      const hole = k.next ? 0 : POSES[k.pose].hole, rem = hole - k.earths - k.base - k.roll, T = Math.max(0.02, (k.next ? k.handIn() : k.timeLeft()) - 0.04);
      k.roll += Math.sign(rem) * Math.min(Math.abs(rem), Math.max(Math.abs(rem) / T, 0.2) * dt);
    } else
    // The tama turned over on its way, so that its hole faces a spike that points down: once round from one downspike to the next, and upright again for anything else.
    if (held() === 'ken' && !k.hands.length && !k.next) {
      const to = POSES[k.pose].hole - k.base, all = k.base && k.pose === 'sspike' ? to + k.over : to < -1e-6 ? to + 1 : to, rem = all - k.roll;
      k.roll += Math.sign(rem) * Math.min(Math.abs(rem), Math.min(4.5, Math.max(Math.abs(rem) / Math.max(0.02, k.timeLeft() - 0.05), 0.2)) * dt);
    }
    k.tilt = k.spin ? k.over * Math.min(k.earths, k.over * (k.tilt0 + k.spin * k.t)) : k.base + k.tilt0 * (1 + 1.5 * k.t) + (held() === 'ken' ? k.roll : k.turned + (k.trick === 'flip' ? k.dir * k.spun : 0));
    if (k.next) { if (k.vy < 0 && k.throwIn() <= 0 && !k.other) change(ev, input); return; }
    const c = k.contact();
    if (k.vy < 0 && k.y < c) {
      if (k.taps) { if (held() === 'tama') tapOff(ev); else { tapped(); k.tilt0 *= 0.5; knock(ev); } return; }
      const early = k.flip, j = k.judge();
      if (j.ok) { if (early > 0) flipDone(); land(ev, input, early); } else drop(ev, j.why);
      if (!j.ok) k.queued = -1;
    }
  }
  // Thrown off a stall in a flip, the push that sends it round takes a moment: it is up to speed after LEAVES seconds, and till about then a tap can still have it before it is a turn round.
  const leaves = k.leaves = () => k.t < LEAVES && k.trick === 'flip' && k.turns > 0 && !k.hands.length && !k.swung && !k.taps && !k.tapped && !!KEN_SPOTS[STATES[k.from]?.spot];
  // What flies over the held tama turns.
  function turn(dt) {
    // Both the tip over and the whole turns are spread over the flight, done just before it lands.
    const go = (done, all) => { const rem = all - done; return done + Math.sign(rem) * Math.min(Math.abs(rem), Math.max(k.tapped || k.next || k.tight ? 0 : Math.abs(all) / Math.max(0.05, 1.7 * k.up), Math.abs(rem) / Math.max(0.02, k.next || k.tight ? k.handIn() : k.timeLeft() - 0.06)) * dt); };
    if (leaves()) dt *= 0.3 + 0.7 * k.t / LEAVES;
    k.turned = go(k.turned, k.turnBy); k.spun = go(k.spun, k.spinTo);
  }
  // One frame. input: { x, y: the stick, -1..1; toss, flip, alt: the three buttons, inward: the one that turns the ken the other way, held; stall: the stall button;
  // down: puts it down, or hanging takes the next grip }.
  k.step = (dt, input) => {
    k.flipT = input.flip ? (k.wasFlip ? k.flipT + dt : 0) : -1; if (!input.flip) k.flipHeld = 0;
    // The kenflip button kept down is another turn, and another HOLD_MORE after, and let go of to catch it (Finn, 2026-12-31: "hold it for like the triple and then like release to catch").
    const kept = k.flipHeld > 0 && k.phase === 'fly' && !k.locked && !k.hands.length && !k.next && !k.taps && !k.tapped && !k.todo.length && k.flipHeld < MAX_FLIPS && k.flipT >= HOLD_TURN + HOLD_MORE * (k.flipHeld - 1) && k.timeLeft() > BUFFER; if (kept) k.flipHeld++;
    const ev = [], pressT = input.toss && !k.wasToss, pressF = input.flip && !k.wasFlip || kept, alt = input.alt && !k.wasAlt, altUp = !input.alt && k.wasAlt, down = !!input.down && !k.wasDown, press = !!input.press && !k.wasPress, pressS = input.stall && !k.wasStall && grip() !== 'sara';
    k.wasToss = input.toss; if (input.flip && !k.wasFlip && k.phase !== 'fly') k.flipHeld = 1; k.wasFlip = input.flip; k.wasAlt = input.alt; k.wasStall = input.stall; k.wasDown = !!input.down; k.wasPress = !!input.press;
    if (alt) { k.altT = 0; k.altUsed = false; k.altArmed = false; }
    if (input.alt) k.altT += dt; else k.altHeld = false;
    k.t += dt; k.sat += dt;
    if (k.stale && Math.hypot(input.x - k.stale.x, input.y - k.stale.y) > 0.4) k.stale = null;
    const own = unstale(input);   // the stick, but for one still held over from the landing
    const g = grip(), want = wantPose(input, own);
    k.aim = held() === 'ken' ? want : g === 'stunt' ? 'stunt' : hanging() ? STATES[tamaDest(input, false)].spot : null;
    // The wrist: turns the ken whenever the tama is not sitting on it.
    if (k.other) { k.other.vy -= G * dt; k.other.y += k.other.vy * dt; k.other.left -= dt; if (k.other.left <= 0) k.other = null; }
    if (held() === 'ken' && !k.locked && (hanging() || k.phase === 'fly' || k.phase === 'swing') && k.other?.what !== 'ken') setPose(k.next?.ghost ? 'big' : k.next ? homePose() : k.taps ? k.home === 'sara' ? 'sbig' : 'handle' : want);   // stood up to be thrown, or laid flat for a ghost
    k.poseT = Math.min(1, k.poseT + dt / (TEMPO.wrists[`${k.prev} ${k.pose}`] ?? TURN));

    // The hanging part swings, and settles.
    if (hanging() && k.phase !== 'fly') {
      k.swingV += (-G / STRING * Math.sin(k.swing) - 1.2 * k.swingV) * dt;
      k.swing += k.swingV * dt;
    }
    // A stall sits by itself if it landed near enough straight, rocking a little with the stick. Past that it tips,
    // slowly, and the stick toward the way it leans (your hand back under it) brings it in.
    if (STATES[k.state].balance && k.phase === 'rest') {
      const over = Math.abs(k.lean) - SITS;
      k.leanV += over > 0 ? (2.5 * Math.sign(k.lean) * (0.1 + over) - 8 * own.x - 1.5 * k.leanV) * dt : (-45 * k.lean - 7 * own.x - 5 * k.leanV) * dt;
      k.lean += k.leanV * dt;
      if (Math.abs(k.lean) > FALLS) { drop(ev, 'it fell off'); return ev; }
      if (k.pending) {
        if (over < 0) k.steady += dt;
        if (pressT || pressF || pressS || down || press || alt) k.queued = alt ? 5 : press ? 4 : down ? 3 : pressF ? 1 : pressS ? 2 : 0, k.aimed = { x: input.x, y: input.y };
        // Thrown again straight out of it: it counts, and the next one is an insta (Finn, 2026-12-29: "also lighthouse instas"). Too far over for that, it has to stop rocking first.
        const now = k.queued >= 0 && k.sat >= TOUCH && over < 0.2;
        if (k.steady < SETTLE && !now) return ev;
        if (k.queued >= 0 && k.aimed && stickWay(input) === 'centre') input = { ...input, ...k.aimed };   // where the stick was as it was pressed
        k.aimed = null;
        ev.push(...k.pending); k.pending = null;
      }
    }

    if (k.phase === 'drop') {
      if (k.t > 0.5) k.phase = 'rest';
      return ev;
    }
    if (k.phase === 'swing') {
      // Drawn back, and out ahead: slow, quick through the bottom, slow again. What is pressed meanwhile is for when it is up.
      // Drawn back slow, and then quicker all the way out, so that it leaves the swing as fast as it is going (Finn, 2026-12-29: "the swing airplane is not smooth").
      const { back, out, drawn, far, off } = SWING, u = Math.min(1, (k.t - back) / out);
      k.out = k.t < back ? drawn * (1 - Math.cos(Math.PI * k.t / back)) / 2 : drawn + (far - drawn) * u * u * (3 - off + (off - 2) * u);
      if (!input.press) k.holding = false;
      k.swing *= Math.exp(-12 * dt);
      const last = k.todo.at(-1), same = k.todo.length - 1 - k.todo.findLastIndex(a => a.do !== last?.do), add = (what, most) => { if (k.todo.length < CHAIN && (last?.do !== what || same < most)) k.todo.push({ do: what, inward: input.inward }); };
      if (press) add('tap', WAITING); if (pressF) add('flip', MAX_FLIPS); if (alt) { k.altUsed = true; add('swap', 3); }
      if (pressT && held() === 'ken' && k.earths < MAX_FLIPS) k.earths++;
      if (u >= 1) { const earths = k.earths; toss(ev, input, false, !!input.stall && g !== 'sara', true); k.earths = earths; if (earths > 1) roomFor(earths * 0.2 + 0.1, 0); if (k.holding) swingTurn(ev); }
      return ev;
    }
    if (k.phase === 'rest') {
      if (hanging()) {
        // The pressure button swings it out ahead; the grip button takes the other part, and the regrip button the other end, or with the stick over any grip.
        if (press && g !== 'stunt') { k.phase = 'swing'; k.t = 0; k.holding = true; k.out0 = 0; k.todo = []; k.earths = 1; ev.push({ type: 'swing', state: k.state }); return ev; }
        if (alt || down) {
          const way = down && GRIP_WAY[stickWay(input)], ng = way && way !== g ? way : (down ? OTHER_END : OTHER_PART)[g];
          k.state = HANGING[ng]; k.swing = 0.12; k.swingV = 0; k.y = HANG[ng];
          if (REST_POSE[ng]) { k.prev = k.pose; k.pose = REST_POSE[ng]; k.poseT = 0; }
          k.altUsed = true; k.nextCall();
          ev.push({ type: 'grip', state: k.state });
          return ev;
        }
      } else {
        // On a cup, the spike or a stall: tapped, it changes hands; held, it puts it down and keeps the line.
        if (alt) k.altArmed = true;
        if ((down || k.queued === 3) && regrip(ev, input)) return ev;
        if ((press || k.queued === 4) && regrip(ev, input, PRESSURES)) return ev;
        if (k.queued === 5) { k.queued = -1; k.altUsed = true; toss(ev, { ...input, inward: false }, false); ask(input, true); return ev; }   // an insta trade
        if (k.queued > 2) k.queued = -1;
        if (down || (input.alt && k.altArmed && !k.altUsed && k.altT >= HOLD_DOWN)) {
          k.altUsed = true;
          endLine(ev, true); k.state = HANGING[grip()]; k.swing = 0.08; k.swingV = 0; k.y = HANG[grip()];
          ev.push({ type: 'reset', state: k.state });
          return ev;
        }
        if (k.sat < SEATED && STATES[k.state].pose && !STATES[k.state].balance) { if (pressT || pressF || pressS) k.queued = pressF ? 1 : pressS ? 2 : 0; if (k.queued >= 0 && !altUp) return ev; }
        if (altUp && k.altArmed && !k.altUsed) { k.altUsed = true; if (g === 'stunt') toss(ev, input); else { toss(ev, { ...input, inward: false }, false); ask(input, true); } return ev; }
        if (input.alt) return ev;                  // waiting to see whether it's a tap or a hold
      }
      if (k.queued > 2) k.queued = -1;
      if (pressT || pressF || pressS || k.queued >= 0) toss(ev, input, pressF || (!pressT && !pressS && k.queued === 1), pressS || (!pressT && !pressF && k.queued === 2));
      return ev;
    }
    // In the air.
    const left = k.timeLeft(), ghosted = ghosting(), plain = (g === 'stunt' && !ghosted && !k.turns) || k.locked;   // a stuntplane: nothing to add on the way
    if (plain) { if ((pressT || pressF || down || press) && left < BUFFER) k.queued = press ? 4 : down ? 3 : pressF ? 1 : 0; fly(ev, input, dt); return ev; }
    // Under a tama held hole down: another turn while there is room, and the fast hands that come after it, asked for early.
    if (g === 'stunt') {
      if (down) k.queued = left < 2 * BUFFER ? 3 : k.queued; else if (press && left < BUFFER) k.queued = 4;
      else if (pressF) { if (!ghosted && k.turns < 2 && roomFor((k.spinTo - k.spun + 1) * 0.26 + 0.05, 0)) { k.turns++; k.spinTo++; } else if (left < BUFFER) k.queued = 1; }
      turn(dt); fly(ev, input, dt); return ev;
    }
    // The grip button: change hands. Kept down, more turns.
    // What is still going has to come round first: a kenflip, a tap, the change before.
    const waiting = k.todo.length > 0, room = k.todo.length < CHAIN, mine = held() === 'ken', later = waiting || !!k.next || (mine && !!k.other);
    // The swing's button kept down is a turn as it leaves, and another each HOLD_SWING it stays down (Finn, 2026-12-29: "there is not good multi turn option").
    if (!input.press) k.holding = false;
    if (k.holding && k.swung && k.t >= HOLD_SWING * k.turnsHeld) swingTurn(ev);
    // The toss button in a juggle, with the ken in the hand (or to be there by then): a ghost. Not from a plain toss, where it is for the next one.
    const changes = k.todo.filter(a => a.do === 'swap' || a.do === 'ghost').length + !!k.next, there = mine === (changes % 2 === 0);
    const ghost = pressT && there && k.home === 'ken' && !k.half && (k.hands.length + changes) >= 2 && (left > BUFFER || later) && room && k.todo.at(-1)?.do !== 'ghost' && k.todo.filter(a => a.do === 'ghost').length < 2;
    if (ghost) k.todo.push({ do: 'ghost' });
    if (k.next?.ghost) k.next.stunt = k.todo[0]?.do !== 'swap' && stickWay(input) === 'left';
    if (ghost) ; else if (pressT && k.swung && held() === 'ken') swingTurn(ev);
    else if (pressT && k.spin && k.from === 'spiked' && k.earths < MAX_FLIPS) { k.earths++; if (!roomFor((k.earths - k.over * k.tilt) * 0.17 + 0.05, 0) && k.due() < (k.earths - k.over * k.tilt) * 0.1) k.earths--; else { k.spin = (k.over * k.earths - k.tilt) / Math.max(0.03, k.timeLeft() - 0.05); k.tilt0 = k.tilt - k.spin * k.t; ev.push({ type: 'turn', n: k.earths }); } }   // another turn of an earth turn
    const run = what => k.todo.length - 1 - k.todo.findLastIndex(a => a.do !== what), swaps = run('swap');   // a juggle waiting is as many as are kept: mashed, it stops when the thumb does. Three (a swap and a juggle) after something else
    if (alt && (left > LATE || later || k.taps) && room && swaps < (k.todo.length > swaps || !(k.next || k.other || k.did.at(-1)?.turns) ? 3 : 2)) { k.altUsed = true; k.todo.push({ do: 'swap', inward: input.inward }); }
    if (down) { if (left < ((mine ? k.pose === 'spike' || k.pose === 'sspike' : k.dest === 'planed') && !k.flip && !k.hands.length ? FASTS : BUFFER) && !later && !alt) k.queued = 3; else if (!ghosted && !k.next?.ghost) otherEnd(ev, input); }
    if (later && room) {
      if (press && run('tap') < WAITING) k.todo.push({ do: 'tap' });
      if (pressF && k.next && !k.next.ghost && !waiting && !ghosted && (mine || !k.hands.length)) { if (mine && input.inward) k.next.dir = -1; swapTurn(ev); }
      else if (pressF && run('flip') < MAX_FLIPS) k.todo.push({ do: 'flip', inward: input.inward });
    }
    const next = k.next || k.other ? null : k.todo[0], caught = k.flip <= TEMPO.early, ready = !k.taps && (left < 0.13 || ((!k.asked || caught) && (!k.tapped || k.t >= GAP)));
    if ((next?.do === 'swap' || next?.do === 'ghost') && ready) {
      k.todo.shift();
      if (caught) { const { flip, rolls } = k; flipDone(); k.flip = flip; k.rolls = rolls; }   // the hand has it: the flip counts, and it goes on from however it is turned
      ask({ ...input, inward: next.inward }, false, next.do === 'ghost'); k.altHeld = !!input.alt && !k.todo.some(a => a.do === 'swap');
    }
    const doTap = next?.do === 'tap' || (press && !later && (k.taps || k.tapped || left >= (k.hands.length ? TAP.late : BUFFER))), doFlip = next?.do === 'flip' || (pressF && !later);
    if (left < BUFFER && !later) { if (pressT && !(k.earths > 1)) k.queued = 0; else if (press && !doTap) k.queued = 4; }   // what the next throw is
    if (next && next.do !== 'swap' && next.do !== 'ghost') k.todo.shift();
    if (k.altHeld && !ghosted && !k.next?.ghost && k.altT >= HOLD_TURN * turning().turns) swapTurn(ev);
    if (pressS) { if (later) k.stallToo = !k.stallToo; else if (left >= BUFFER) { if (!ghosted) restall(); } else k.queued = 2; }
    const more = doFlip && left >= BUFFER && !ghosted, away = next?.do === 'flip' ? next.inward : input.inward;
    if (more && k.hands.length && held() === 'tama') swapTurn(ev);
    else if (more && away && k.hands.length && !k.flip) k.dir = -1;
    else if (more && away && !k.hands.length && !k.asked && !k.flips && !k.turns) k.dir = -1;   // the first flip says which way
    if (held() === 'ken') {
      // Another flip only while the flight holds it: three at most, and time to get round before the catch.
      // On the way up it goes a little higher to fit it in.
      // One pressed with the last one caught is a late kenflip, by itself and either way over; on the way up there is made room to see it caught and go again, and on the way down it turns as fast as it has to (TEMPO.quick).
      if (more && k.asked < MAX_FLIPS) {
        const again = k.did.length > 0, spare = again && k.vy > 0 && !k.todo.length && k.asked < MAX_FLIPS - 1, need = n => k.hands.length || again ? n * TEMPO.swap + 0.05 : flipNeeds(n, k.asked + 1);
        if ((spare && roomFor(need(k.flip + 1) + 0.32, 0)) || roomFor(need(k.flip + 1), TEMPO.wrist / 2) || left >= (k.flip + 1 - TEMPO.early) * TEMPO.quick + 0.05) { if (again && !k.asked && k.flip <= 0) k.dir = away ? -1 : 1; if (k.rolls < 0) { k.flip = -k.flip; k.rolls = 1; } if (k.flip <= 0) k.open = 1; k.flip += 1; k.asked++; if (k.open > 0) unroll(left); }      // caught with a little to go the other way (off a tap): flipped again, it goes this way from there
      }
      // After a change of hands, the toss button is a tap here too: the ken knocks the tama back up.
      if (doTap && k.hands.length && k.taps < WAITING && k.taps + k.tapped < TAPS && (k.taps || left >= (k.tapped ? 0.03 : TAP.late))) k.taps++;
      else if (doFlip && left < BUFFER) k.queued = 1;
    } else {
      // Tama grip: the kenflip button adds a turn of the ken while there's time to get it round.
      if (more && !k.hands.length && !k.taps && !k.tapped && k.turns < MAX_FLIPS && roomFor((k.spinTo - k.spun + (k.turns < MAX_FLIPS - 1 ? 2 : 1)) * TURN_TIME + 0.08, 0)) {   // and room for a third, so it can be asked for at the pace a thumb goes
        k.turns++; k.spinTo++; }
      else if (doFlip && left < BUFFER) k.queued = 1;
      if (doTap && !ghosted) askTap();
      // The stick can still say where the ken comes down, while there is time to bring it round (let go, it goes where it was going).
      if (!k.next && !k.tight && !ghosted && !k.taps && !k.tapped && k.trick === 'flip' && stickWay(input) !== 'centre') reaim(input);
      turn(dt);
    }
    // From small cup the ken is straightened first, and flipped from there.
    if (k.open > 0) k.open = k.flip > 0 ? Math.max(0, k.open - dt) : 0;
    else if (k.flip > 0) {
      // Spinning free, and then in the hand again with the wrist bringing it square. In a swap it is hurried to be caught before the tama is down.
      const free = k.flip - TEMPO.early, rate = k.other ? k.rate : free <= 0 ? TEMPO.early / TEMPO.wrist : k.hands.length ? Math.max(k.rate, 1 / (k.asked ? TEMPO.flip[k.asked] : TEMPO.swap), free / Math.max(0.05, k.timeLeft() - TEMPO.wrist)) : Math.max(1 / TEMPO.flip[k.asked || 1], free / Math.max(0.05, k.timeLeft() - 0.05));
      k.flip -= Math.min(k.flip, dt * rate); k.flipRate = rate;
      if (k.flip < 1e-9) flipDone();
    }
    fly(ev, input, dt);
    return ev;
  };
  return k;
}
