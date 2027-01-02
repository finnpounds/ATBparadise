// No Hurry's last leg (docs/no-hurry.md, ?hurry only): a night on Loch Ring's high pass, down off Hogback Ridge into Clearanceville, and a kid with a bike made of what you left in the pile. Who, where, what is said and the rules;
// shed.js draws and runs the end of it, play.js the night and the ride. Every name, line, place and number is Claude's.
import { PARTS, title, why, withPart } from '../catalogue.js';
import { kit, look, rig } from './kit.js';

export const FOLK5 = {
  Tilly: { kit: kit({ top: 'tee-mustard', bottoms: 'overalls', shoes: 'boots' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'black', height: 138 }) },
};

// ---- The pass, and the ridge over home ----
export const CAMP5 = { x: 341, z: 449, tents: [], seats: { Hank: [-1.9, 0.4], Pinion: [0.4, -1.9], Arvid: [-1.3, -1.7], Una: [1.7, 0.9] }, bikes: [[-4.4, -1.2, 1.2], [-4.6, 1.2, 1.5], [-3.2, -3.8, 0.9]], beds: [[4.6, -2.4, 0.5], [5.6, -0.6, 0.8]] };
export const MORNING5 = { x: -200, z: -490, start: { x: -205, z: -489, heading: 0.39 }, tents: [], beds: [[1.5, -4.6, 0.4], [3.4, -4.2, 0.7]], stand: { Hank: [-9.4, 2.4], Pinion: [-0.6, 3.6], Arvid: [2.4, 1.6] } };
export const DOWN5 = [[-205, -489], [-211.8, -277.7], [-66, -120]], ENDS5 = { x: -66, z: -120 }, ARRIVED5 = [[-70, -115.6], [-66.6, -115], [-73.4, -115.2]];
export const DOWN5_SAID = [
  ['Hank', 'First tracks! Should we leave them nice?'], ['Pinion', 'First sliding.'], ['Arvid', 'I’m not steering this. It’s just going.', 'arvid'], ['Hank', 'It’s smaller.'], ['Pinion', 'You’re higher up.'], ['Hank', 'How many parts have you changed?'], ['Pinion', 'All of them.'], ['Hank', 'So is it the same bike?'], ['Pinion', 'Yes.'],
  ['Arvid', 'Six shops? In one town?', 'arvid'], ['Hank', 'I can smell Wes’s shop. It’s leather and cat.'], ['Pinion', 'Somebody’s outside the store.'],
];

// ---- Who is outside the store, where the pile was ----
export const SHED = { Tilly: { x: -56.2, z: -116.4, a: 2.9 }, bike: { x: -54, z: -117.4, a: 1.35 }, z: -120.2, lines: [-90, -36], fast: 10 / 2.23694, near: 4.5 };
// Tilly's bike: a frame you left in the pile on the first morning, and everything else you left in it. { build, list: [{ s, id, note, on }] }.
export function tillys(H, first, pile) {
  const frame = H.pile?.[0] ?? 'w-porch-light', list = [{ s: 'frame', id: frame, note: 'You left it in the pile', on: true }]; let build = first(frame);
  pile.forEach(({ s, id }, i) => { if (H.picks.includes(i)) return; const on = !why(s, PARTS[s].find(q => q.id === id), build); if (on) build = withPart(build, s, id); list.push({ s, id, note: on ? 'You left that, too' : 'You left that, too. She’s saving it', on }); });
  return { build, list: list.map(q => ({ ...q, label: title(PARTS[q.s].find(p => p.id === q.id)) })) };
}
export const SAID = {
  Tilly: 'You left all the good bits!',
  frame: 'That was under everything. I pulled it out by the leg.', other: ['This was just sitting there!', 'I like this bit best. I like all the bits best.', 'Who’d leave this?', 'It isn’t my size. It isn’t anybody’s size.'], saved: 'It doesn’t fit. I’m keeping it under my bed.',
  reveal: [['Tilly', 'It goes really fast! I can’t stop it, though.'], ['Pinion', 'You’ve been round five islands. You know how to stop.'], ['Hank', 'You’ve even done it on purpose. Twice, I think.']],
  go: 'Get going, and stop right on the chalk. I’ll do what you do.', slow: 'You have to go faster than that, or it’s just standing!', past: 'That’s what I do!',
  tries: [['I’m stopping! I’m stopping! I’m stoooop', ['Pinion', 'That was mostly stopping.']], ['I stopped!', ['Hank', 'You did! Just not here!']], ['DID YOU SEE THAT', ['Pinion', 'Nobody sweep that up.']]],
  last: [['Tilly', 'Where are you going next?'], ['Hank', 'We just got back.'], ['Tilly', 'So where are you going next?'], ['Pinion', 'No hurry.']],
};
export const TRIES = 3;
// Where the end of it wants you: { x, z, goal, progress }.
export const lineOf = n => ({ x: SHED.lines[n % 2], z: SHED.z });
export function aim(H) {
  if (H.lesson === undefined) return { ...SHED.Tilly, goal: 'See who’s outside the store' };
  if (H.lesson < TRIES) return { ...lineOf(H.lesson), goal: 'Show Tilly how to stop: fast, then on the chalk', progress: ` (${H.lesson}/${TRIES})` };
  return { ...SHED.Tilly, goal: 'See what Tilly wants to know' };
}
