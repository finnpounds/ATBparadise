// How the bike feels in corners and at speed (Finn, 2026-12-25, of sliders to tune it while riding: "great calls"): the dials on the feel card
// (feelcard.js), what they come to, and the line that says how they are set. Each is a share of the standard feel (AS_IT_FEELS in physics.js for
// the riding, the numbers in riding.js's chase camera for the rest), so with every one at 100% nothing differs. riding.js sets them on your bike
// alone, as it does the rider's strength (strength.js). No rendering.
import { AS_IT_FEELS } from './physics.js';

// [id, name, least, most, what it does, the group it starts, where it stands as it came (1 if not said)]. In steps of STEP.
export const STEP = 0.1;
export const FEELS = [
  ['exit', 'Speed out of corners', 0, 2, 'The extra shove that gets you back up to speed after a bend.', 'Corners'],
  ['grip', 'Corner grip', 0.6, 1.6, 'How fast you can go round, and how tight, before the tires slide.'],
  ['tip', 'Lean quickness', 0.5, 2, 'How fast the bike tips into a turn and stands back up.'],
  ['set', 'Push back in turns', 0, 2, 'The front wheel resists as the bike leans deeper, more with long trail and weight forward.', '', 0],
  ['hold', 'Berm hold', 0.5, 1.6, 'How firmly a berm keeps you once it has you. Low lets the bike wander, and it can twitch.', 'Berms'],
  ['roam', 'Up and down the berm', 0, 1.6, 'How far the stick moves you up and down the bank.'],
  ['leave', 'Let go for the exit', 0, 2.5, 'How early, near the end of a berm, the stick steers you out.'],
  ['near', 'Camera drops in', 0, 1.6, 'How close and low the camera comes at speed. Third person only.', 'Speed camera'],
  ['wide', 'View opens out', 0, 2, 'How much wider the view gets at speed.'],
  ['soon', 'How soon it starts', 0.6, 2, 'Higher: the camera moves in at lower speeds.'],
];
const CAMERA = { near: 1, wide: 1, soon: 1 };
export const PLAIN = { ...AS_IT_FEELS, ...CAMERA };     // everything as it came
const dial = (v, least, most, came) => Number.isFinite(v) ? Math.max(least, Math.min(most, v)) : came;
// How far each dial is turned: 1 as it came.
export const dialsOf = settings => Object.fromEntries(FEELS.map(([id, , least, most, , , came = 1]) => [id, dial(settings?.feel?.[id], least, most, came)]));
// What they come to, for bike.feel and the camera.
export function feelOf(settings) {
  if (!settings?.feel) return PLAIN;
  const d = dialsOf(settings);
  return Object.fromEntries(FEELS.map(([id, , , , , , came = 1]) => [id, came ? PLAIN[id] * d[id] : PLAIN[id] + d[id]]));
}
// One line that says it all, to paste into a message.
export function feelLine(settings) {
  const d = dialsOf(settings), set = FEELS.filter(([id, , , , , , came = 1]) => d[id] !== came);
  return set.length ? `My AltBike feel: ${set.map(([id, name]) => `${name} ${Math.round(d[id] * 100)}%`).join(', ')}. The rest as it came.` : 'My AltBike feel: everything as it came.';
}
