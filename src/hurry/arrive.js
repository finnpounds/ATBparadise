// How No Hurry begins (docs/no-hurry.md, "The stolen plane"): off the plane under a wing, then into the first town three on one borrowed bike.
// Finn, 2027-01-02: "you still start on the airplane, which you all stole. it crashes, and you're all totally fine because you paraglide off the plane. you land and make your way to the first town ... you ride someone else's bike with your other friend on the bars or the back."
// Places, words and rules only, no page: check.mjs reads it. arriving.js draws it. Kept in the save as hurry.air: 'tow' once somebody has lent you a bike, 'in' once you are in town; before that there is none, and the scene on the plane comes again. Every word, place and number but Finn's above is Claude's.
import { rig } from './kit.js';
import { track } from '../rides.js';

export const DROP = { x: 600, z: -60, up: 62 };      // where you come out from under the plane, and how far over the ground there
export const STOP = { x: 230.6, z: 8.6, a: 3.05, line: [262, 140] };      // Mr. Purcell's bus stop, on the road before the river bridge; line: where the way through it is worked out from
export const WHOSE = 'Mr. Purcell';
export const LENT = { build: rig({ frame: 'ross-mt-hood-85', bars: 'swann-promenade-bar', saddle: 'brooks-b17-brown', cargo: 'none' }), say: '', lend: '', note: 'Mr. Purcell’s. He’s on the bus' };
export const NEAR = 13;      // m from the pile: you are there
// Hung under the wing: [seconds after you let go, who, what].
export const DOWN_SAID = [[1.5, 'Hank', 'Is everybody all right? Am I all right?'], [9, 'Pinion', 'That’s the plane tried.'], [18, 'Hank', 'There’s a road. Or there’s a field. The field’s softer. The road’s closer to lunch.'], [24, 'Pinion', 'Road.']];
// On the bike: [how much of the way is behind you, who, what].
export const SAID = [[0.03, 'Hank', 'Go left. Or right. Left’s prettier.'], [0.2, 'Pinion', 'I can see everything. You can’t.'], [0.38, 'Hank', 'Should we have waited for the bus?'], [0.56, 'Pinion', 'Hill. Pedal.'], [0.74, 'Hank', 'Should I get off and walk? I feel like I should offer.'], [0.9, 'Pinion', 'Town. Look normal.']];
// What is said next of a list, with n said already and this much behind you; or null.
export const next = (list, n, at) => list[n] && at >= list[n][0] ? list[n] : null;
// Where your two friends sit on the bike: m ahead of its middle, and how high.
export const SEATS = { Pinion: { on: 0.5, up: 0.5, feet: [0.14, 0.34] }, Hank: { on: -0.72, up: 0.35, feet: [0.3, 0.2] } };
// Where they fly, by you: m to the left and ahead, and how much higher.
export const WINGS = { Hank: { side: 11, on: 15, up: 2.5, cloth: [0xd8432c, 0xf1dfa8, 0xe98a24, 0xf1dfa8, 0x1f5c6b] }, Pinion: { side: -12, on: 11, up: -1.5, cloth: [0xe9b949, 0xf4efe0, 0x7b3f61, 0xf4efe0, 0x2f7f86] } };
export const GOAL = { down: 'Glide down. Anywhere you can ride is fine', tow: 'Ride everybody into town' };
// The way from the bus stop to the pile of frames (P).
export function wayIn(P) {
  const all = track({ x: STOP.line[0], z: STOP.line[1] }, { x: P.x, z: P.z - 5.4 }), off = u => { const q = all.at(u); return Math.hypot(q.x - STOP.x, q.z - STOP.z); };
  let from = 0; for (let u = 1; u < 250; u++) if (off(u) < off(from)) from = u;
  return { long: all.long - from, at: u => all.at(from + u) };
}
