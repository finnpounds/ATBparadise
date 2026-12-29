// What of Second Best Day Ever has been seen, and how things stood at any point of it: every step in order, with a name for the ones that can
// be watched again (none for a stretch that is only riding about), and which small notes (save.js note) are left where. No browser in here:
// check.mjs holds both tables against the chapters' files, so a new step or a new note has to be put in them.
import { STORY_ID } from '../maps.js';
import { story, partOf } from './story.js';
import { OWNERS_STEPS, OWNERS_WRITES } from '../owners/story.js';
import { STUDY_STEPS, STUDY_WRITES } from '../study/story.js';
import { WATER_STEPS, WATER_WRITES } from '../water/story.js';
import { TRAIN_STEPS, TRAIN_WRITES } from '../train/story.js';
import { YEAR_STEPS, YEAR_WRITES, TRIP_STEPS } from '../year/story.js';

export const STEPS = {
  morning: [['wake', 'Waking up'], ['stand', 'The bike on the stand'], ['kendama', 'The porch'], ['gate', 'The gate']],
  day: [['town', 'Down the street'], ['disc', 'One disc'], ['kendama', 'The kid with the city bike'], ['bird', 'The bird'], ['fish', 'The pond'], ['cans', 'Cans on a log'], ['glide', 'The hang glider'], ['sandwich', 'The sandwich'],
    ['fire', 'The fire'], ['corner', 'The corner']],
  desk: [['snow', 'Six weeks'], ['left', 'Left-handed'], ['prompt', 'He types a line'], ['again', 'He types another']],
  hill: [['hand', 'The green square'], ['ride', 'The first bike in it'], ['end', 'Him and the cat']],
  pile: [['type', 'The fridge'], ['sky', 'It comes down'], ['first', 'It only has to roll'], ['second', 'The wheels that are too fat'], ['mine', 'His own'], ['wall', 'The one on the wall']],
  nobody: [['type', 'He asks for a town'], ['town', 'The town'], ['smoke', 'The step, at night'], ['line', 'He takes most of it back'], ['forty', 'Forty of the same man'], ['again', 'He tries again'], ['people', 'Murph']],
  light: [['sunset', 'An average sunset'], ['ask', 'He asks for it'], ['lift', 'The light comes on'], ['top'], ['look', 'From the top'], ['yours'], ['dinner', 'It got late']],
  wish: [['one'], ['two'], ['three'], ['smoke', 'A match on the back step'], ['four'], ['five'], ['over', 'The bench']],
  somebody: [['link', 'The link'], ['pond', 'Somebody by the pond'], ['three', 'Three of them'], ['trash', 'Trash night'], ['statues', 'Gone to dinner'], ['lanterns', 'Lantern Wood'], ['days'], ['picnic', 'The picnic'], ['sundown', 'Four minutes'],
    ['nextdoor', 'Next door'], ['drop', 'The kendama'], ['ten', 'Ten o’clock']],
  fine: [['limit', 'The limit'], ['broken', 'What he finds'], ...[1, 2, 3, 4, 5, 6, 7].flatMap(i => [[`out${i}`], [`mend${i}`]]), ['gate', 'The gate'], ['roof', 'The station roof'], ['trash', 'The real gate'], ['morning']],
  january: [['ask', 'He asks for the seasons back'], ['january', 'January, in shorts'], ['lifts'], ['up'], ['sunset', 'Dinner at the top hut']],
  cut: [['night'], ['cut', 'The power cut'], ['ride', 'The ride home'], ['window', 'The window'], ['wake', 'The keyboard'], ['smoke', 'Out for a smoke'], ['morning', 'The morning after']],
  nottoday: [['window', 'His window'], ['there'], ['top', 'The top of the corner'], ['first', 'That evening']],
  best: [['hand', 'The cast comes off'], ['street', 'Down the street'], ['lake', 'The lake'], ['disc', 'One disc, right-handed'], ['sky', 'The evening'], ['corner', 'The corner, again'], ['end', 'Who is still there'], ['next', 'The next morning'], ['out', 'Everybody'], ['still', 'Just standing here'], ['open']],
};
// Every step of the story being told (maps.js STORY_ID), in a row.
const stepsOf = () => ({ owners: OWNERS_STEPS, study: STUDY_STEPS, water: WATER_STEPS, train: TRAIN_STEPS, year: YEAR_STEPS })[STORY_ID] ?? STEPS, writesOf = () => ({ owners: OWNERS_WRITES, study: STUDY_WRITES, water: WATER_WRITES, train: TRAIN_WRITES, year: YEAR_WRITES })[STORY_ID] ?? WRITES;
const lines = {}, LINE = () => lines[STORY_ID] ??= story().flatMap(p => stepsOf()[p.id].map(([step, name]) => ({ part: p.id, step, name, chapter: p.name })));
export const stepIds = part => (stepsOf()[part] ?? (STORY_ID === 'year' && TRIP_STEPS[part] || [])).map(q => q[0]), firstStep = part => stepIds(part)[0];
// Where a step comes in the whole of it; a part with no step, or one that is not known, is its first.
export function place(part, step) {
  const i = LINE().findIndex(q => q.part === part && q.step === step);
  return i < 0 ? LINE().findIndex(q => q.part === part) : i;
}
// How far a save has got, at its furthest. Once it is over there is no part to it, only the last one it had.
export function furthest(s) {
  const over = s.part === 'done' || s.part === 'end', last = over && LINE().findLastIndex(q => q.part === (s.last ?? 'hill'));
  return Math.max(over ? last + 1 : place(s.part, s.step), s.far ? place(s.far.part, s.far.step) : -1);
}
export const at = i => LINE()[i] && { part: LINE()[i].part, step: LINE()[i].step };
// The scenes there are to watch again: the ones behind the furthest it has been.
export const scenes = s => LINE().slice(0, Math.max(0, furthest(s))).filter(q => q.name);
// The chapters a save can go back to, each at its first part. Not the first: that is starting again.
export const chapters = s => story().filter((p, i) => i && story()[i - 1].name !== p.name && p.name !== story()[0].name && place(p.id) <= furthest(s));

// The notes, each with where it is written, in order, and what is written if that is always the same.
export const WRITES = {
  lighter: [['nobody', 'smoke', 'step'], ['wish', 'smoke', 'gone']],
  apple: [['wish', 'one']], core: [['wish', 'one']], captain: [['wish', 'one']], crossed: [['wish', 'two']],
  cap: [['wish', 'three', 'pocket'], ['best', 'end', 'given back']],
  ida: [['somebody', 'three']], lanterns: [['somebody', 'lanterns']], hat: [['somebody', 'days']], bag: [['somebody', 'days']], picnic: [['somebody', 'picnic']], sundown: [['somebody', 'sundown']],
  kendama: [['somebody', 'drop']], chickadee: [['somebody', 'ten']],
  gate: [['fine', 'limit', 'squeaks'], ['fine', 'gate', 'quiet']], ch8: [['fine', 'limit', { done: [], at: null }], ['fine', 'out1']], baker: [['fine', 'roof']], murph: [['fine', 'morning']],
  coat: [['january', 'ask', null], ['january', 'lifts']], nine: [['january', 'ask', {}], ['january', 'lifts']], tea: [['january', 'up']],
  track: [['cut', 'ride']], cast: [['nottoday', 'window', 'thursday'], ['best', 'hand', 'off']], statue: [['nottoday', 'top']],
  corner: [['best', 'corner']], over: [['best', 'open']],
};
export const KEPT = ['bench', 'rounds'];      // who has been on the bench, the cat's day: these belong to no one place in it
// The five wishes of chapter six come in any order, so how many are done is all that a step says; the ones done first are the ones done.
const WISHES = { one: 0, two: 1, three: 2, smoke: 3, four: 3, five: 4 };
// The notes as they stood when that step began: nothing from it or from after it.
export function notesAt(notes, part, step) {
  const here = place(part, step), out = {}, wished = here < place('wish') ? 0 : partOf(part).id === 'wish' ? WISHES[LINE()[here].step] ?? 5 : 5;
  let n = 0;
  for (const [k, v] of Object.entries(notes)) {
    if (k.startsWith('did-')) { if (n++ < wished) out[k] = v; continue; }
    const w = writesOf()[k];
    if (!w) { out[k] = v; continue; }
    const been = w.filter(q => place(q[0], q[1]) < here);
    if (!been.length) continue;
    out[k] = been.length < w.length && been.at(-1).length > 2 ? been.at(-1)[2] : v;
  }
  return out;
}
