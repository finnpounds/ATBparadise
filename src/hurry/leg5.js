// No Hurry's last leg (docs/no-hurry.md, ?hurry only): a night on Loch Ring's high pass, down off Hogback Ridge into Clearanceville, and who has been leaving things on stumps. Who, where, what is said and the rules;
// shed.js draws and runs the end of it, play.js the night and the ride. Every name, line, place and number is Claude's.
import { PARTS, title, why, withPart } from '../catalogue.js';
import { kit, look, rig } from './kit.js';

export const FOLK5 = {
  Lyle: { kit: kit({ top: 'pocket-tee-navy', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 4, hairColor: 'grey', beard: 'full', height: 178 }) },
  Tilly: { kit: kit({ top: 'tee-mustard', bottoms: 'overalls', shoes: 'boots' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'black', height: 138 }) },
};

// ---- The pass, and the ridge over home ----
export const CAMP5 = { x: 341, z: 449, tents: [], seats: { Bix: [-1.9, 0.4], Hetty: [0.4, -1.9], Arvid: [-1.3, -1.7], Una: [1.7, 0.9] }, stump: [-2.6, 3.4], bikes: [[-4.4, -1.2, 1.2], [-4.6, 1.2, 1.5], [-3.2, -3.8, 0.9]], beds: [[4.6, -2.4, 0.5], [5.6, -0.6, 0.8]] };
export const MORNING5 = { x: -200, z: -490, start: { x: -205, z: -489, heading: 0.39 }, tents: [], beds: [[1.5, -4.6, 0.4], [3.4, -4.2, 0.7]], stand: { Bix: [-9.4, 2.4], Hetty: [-0.6, 3.6], Arvid: [2.4, 1.6] } };
export const DOWN5 = [[-205, -489], [-211.8, -277.7], [-66, -120]], ENDS5 = { x: -66, z: -120 }, ARRIVED5 = [[-70, -115.6], [-66.6, -115], [-73.4, -115.2]];
export const DOWN5_SAID = [
  ['Bix', 'It’s smaller.'], ['Hetty', 'You’re higher up.'], ['Bix', 'How many parts have you changed?'], ['Hetty', 'All of them.'], ['Bix', 'So is it the same bike?'], ['Hetty', 'Don’t.'],
  ['Arvid', 'Six shops? In one town?', 'arvid'], ['Bix', 'I can smell Wes’s shop. It’s leather and cat.'], ['Hetty', 'There’s somebody outside the store.'],
];
// The last stump has nothing on it.
export const STUMP5 = { note: 'your turn.' };

// ---- Who is outside the store, where the pile was ----
export const SHED = { Tilly: { x: -56.2, z: -116.4, a: 2.9 }, bike: { x: -54, z: -117.4, a: 1.35 }, Lyle: { x: -50.2, z: -115, a: -2.8 }, z: -120.2, lines: [-90, -36], fast: 10 / 2.23694, near: 4.5 };
// What Lyle rides: all the purple there is.
export const LYLES = rig({ frame: 'ritchey-commando-86', tyres: 'schwalbe-fat-frank', brakes: 'paul-motolite-purple', levers: 'paul-canti-lever-purple', bars: 'violet-dusk-bar', saddle: 'violet-dusk-saddle', cargo: 'none' });
export const WHERE = { 1: 'You left it at the fire tower', 2: 'You left it in the tunnel', 3: 'You left it by the fishing boat', 4: 'You left it at the lookout', 5: 'You left it up on the pass' };
// Tilly's bike: a frame you left in the pile on the first morning, and whatever you left on the stumps. { build, list: [{ s, id, note, on }] }. If you left nothing, some of it is Lyle's.
export function tillys(H, first, name) {
  const frame = H.pile?.[0] ?? 'w-porch-light', list = [{ s: 'frame', id: frame, note: 'You left it in the pile', on: true }]; let build = first(frame);
  const put = (s, id, note) => { const p = PARTS[s]?.find(q => q.id === id); if (!p || s === 'frame') return list.push({ s, id, note: `${note}. It’s for her next one`, on: false }); const on = !why(s, p, build); if (on) build = withPart(build, s, id); list.push({ s, id, note: on ? note : `${note}. She’s saving it`, on }); };
  for (const leg of [1, 2, 3, 4, 5]) { const g = H.past?.[leg]?.gave; if (g) put(g[0], g[1], WHERE[leg]); }
  if (list.length === 1) for (const [s, id] of [['saddle', 'violet-dusk-saddle'], ['pedals', 'violet-last-batch-pedals']]) put(s, id, 'It’s one of Lyle’s');
  return { build, list: list.map(q => ({ ...q, label: title(PARTS[q.s].find(p => p.id === q.id)) })) };
}
export const SAID = {
  Tilly: 'It was in bits! People leave them on stumps!',
  frame: 'That was under a pile. I pulled it out by the leg.', other: ['This was just sitting there!', 'I like this bit best. I like all the bits best.', 'Who’d leave this?', 'Lyle said it was my size. It isn’t anybody’s size.'], saved: 'It doesn’t fit. I’m keeping it under my bed.',
  reveal: [['Bix', 'You’re the one ahead of us!'], ['Lyle', 'Behind you. I put the purple ones out in spring. Then I come round after, and see what people leave.'], ['Hetty', 'You made Violet Hour.'], ['Lyle', 'Six years. Eleven recalls. I’m not allowed to sell them. Nobody said anything about stumps.'], ['Tilly', 'It goes really fast! I can’t stop it, though.'], ['Lyle', 'You’ve been round five islands. You’ll know how to stop.']],
  go: 'Get going, and stop right on the chalk. I’ll do what you do.', slow: 'You have to go faster than that, or it’s just standing!', past: 'That’s what I do!',
  tries: [['I’m stopping! I’m stopping! I’m stoooop', 'That was mostly stopping.'], ['I stopped!', 'You did. You could have got here first.'], ['DID YOU SEE THAT', 'Leave that mark there. I’m having it framed.']],
  gift: 'Here. That’s the last of the purple. I was saving it for somebody who’d wear it out.', last: [['Bix', 'So. Where next?'], ['Hetty', 'No hurry.']],
};
export const GIFT = { s: 'cranks', id: 'violet-dusk-cranks' }, TRIES = 3;
// Where the end of it wants you: { x, z, goal, progress }.
export const lineOf = n => ({ x: SHED.lines[n % 2], z: SHED.z });
export function aim(H) {
  if (H.lesson === undefined) return { ...SHED.Tilly, goal: 'See who’s outside the store' };
  if (H.lesson < TRIES) return { ...lineOf(H.lesson), goal: 'Show Tilly how to stop: fast, then on the chalk', progress: ` (${H.lesson}/${TRIES})` };
  return { ...SHED.Lyle, goal: 'Lyle has something for you' };
}
