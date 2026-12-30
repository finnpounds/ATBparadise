// The apple tree in Story mode (docs/story-mode.md, "The tree comes with the job"): the game's own skill tree (skills.js, school.js), taught by the people of the story, and only by those you have helped. Finn, 2026-12-27:
// "the world doesn't open up fast enough with skill tree exploration". No browser in here.
import { BOUGHS, SKILL, TEACHER } from '../skills.js';
import { LESSON, TREE } from './words.js';

// Who has each branch, and what has to be noted before they teach it (null: from the first evening). rig: the bike they show it on; small: they are eight.
export const TEACH = {
  riding: { who: 'Pim', after: null, rig: 'antelope', small: true }, tricks: { who: 'Dot', after: null, rig: 'antelope' }, bikes: { who: 'Hal', after: null },
  camp: { who: 'Dee', after: 'lift' }, aim: { who: 'Mo', after: 'mo' }, air: { who: 'Walt', after: 'walt' }, slow: { who: 'Ines', after: 'signal' }, kendama: { who: 'Dee', after: 'never' },
};
const byWho = Object.fromEntries(BOUGHS.map(b => [b.who, TEACH[b.id]]));
export const teacher = id => byWho[id];                          // by the id Explore has for whoever teaches it there
// The branches told by the story's people, in their words. Once, as the game is made.
export function recast() {
  for (const b of BOUGHS) TEACHER[b.who] = TEACH[b.id].who;
  for (const id in LESSON) [SKILL[id].ask, SKILL[id].keep] = LESSON[id];
}
// Why it can't be learned now, in the words of its card, or ''. at sea: Walt has gone off on the boat, after New Year.
export function shut(q, noted, part) {
  const T = TEACH[q.bough.id];
  if (q.bough.id === 'kendama') return noted('cups') ? TREE.later : TREE.kendama;      // (Dee's spare is yours: dayoff.js; nobody teaches it here yet)
  if (T.after && !noted(T.after)) return TREE.shut[T.who];
  if (T.who === 'Walt' && part === 'bridge' && noted('drawn')) return TREE.sea;
  return LESSON[q.id] ? '' : TREE.later;
}
export const teaching = noted => [...new Set(Object.values(TEACH).filter(T => T.after !== 'never' && (!T.after || noted(T.after))).map(T => T.who))];
