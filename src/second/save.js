// How far the story Second Best Day Ever has got, in this browser: the step it is on, the furthest it has been, and small notes. There are three
// saves of it (Finn, 2026-12-24: "I want to be able to restart it later to show my parents"), each of them this and a save of the game's own
// under the same ending (maps.js storyTag), so no save of Explore's is touched. The first has the keys it had when there was only one.
// A scene watched again (Finn, the same day: "a cutscene replay feature in settings for ones you've seen") is played in a fourth, `again`: a copy
// of the save it is from, as things stood then, thrown away as the scene ends (goBack). So nothing done in one can reach the story.
import { TEST, STORY_ID, SLOTS, AGAIN, STORY_SLOT, STORY_NOW, VISIT, keepVisit, storyKey, storyTag, playSecond, useStory, playAgain, MAPS } from '../maps.js';
import { keyFor, riderKey, clearSave } from '../saves.js';
import { newRun, forgetRun } from '../storysaves.js';
import { copy as backup, settled } from '../backups.js';
import { keepSafe, held } from '../keeping.js';
import { story, partOf, after } from './story.js';
import { SHAPE, reshaped } from '../year/shape.js';
import { furthest, scenes, at, notesAt } from './seen.js';

const NOW = STORY_NOW, key = storyKey;   // which of the two stories: maps.js STORY_ID
// A story that is over is at DONE. It was 'over' until 2026-12-28, but Story mode has a part with that id (The second train), so whoever stopped on that train was told they were
// back at the start. An 'over' in a save from before is the end of the story where no part is called so, and in Story mode where it says which part was the last and names no step.
export const DONE = 'done';
// (and what Story mode's parts were before their new shape: year/shape.js)
const tidy = q => { const s = STORY_ID === 'year' ? reshaped(q) : q; return s.part === 'over' && (!partOf('over') || (s.last && !s.step)) ? { ...s, part: DONE } : s; };
export const load = (n = NOW) => { try { return tidy(JSON.parse(localStorage.getItem(key(n))) ?? {}); } catch { return {}; } };
// at and run: storysaves.js, which carries them between browsers.
const store = (s, n = NOW) => { if (s.part) s = { ...s, ...(STORY_ID === 'year' && { shape: SHAPE }), run: s.run ?? newRun(), at: Date.now() }; if (n !== NOW || held()) keepSafe(() => localStorage.setItem(key(n), JSON.stringify(s))); };
const far = s => at(furthest(s)) ?? s.far;                 // past the end of it all there is no step: `last` says so

export function keep(part, step) {
  if (AGAIN && (part !== AGAIN.part || (step !== undefined && step !== AGAIN.step))) return void goBack();   // the scene is over
  if (VISIT && !AGAIN && partOf(part)?.name !== partOf(VISIT.part).name) return void goHome(true);           // the chapter you came for is
  const s = load(); if (s.trip && part === s.trip.part) return void store({ ...s, trip: { ...s.trip, step } });      // beside the order of things: the story itself waits where it was
  const now = { ...s, part, step, trip: undefined, back: undefined };
  store({ ...now, far: far({ ...now, far: far(s) }) });
  if (NOW === STORY_SLOT && !AGAIN && !VISIT && (s.part !== part || s.step !== step)) backup(STORY_ID, NOW);      // a copy at every step
}
// Story mode, off somewhere beside its order and back (year/trips.js). trip: { part, step, map, month, hour, was: the trip it is taken on, if any, back: { map, x, z, face }, where you are set down when it is over }.
export const setOff = trip => store({ ...load(), trip, back: undefined });
export const comeBack = () => { const s = load(), t = s.trip; store({ ...s, trip: t.was, back: t.back, read: t.part === 'about' ? s.read : [...new Set([...s.read ?? [], t.part])] }); };
export const setDown = () => { const s = load(), at = s.back; if (at) store({ ...s, back: undefined }); return at; };
// notes: small things a later chapter wants to know (note('lighter', 'gone')); they outlive the step. A new one gets a line in seen.js.
export const note = (what, value = true) => { const s = load(); store({ ...s, notes: { ...s.notes, [what]: value } }); };
export const noted = what => load().notes?.[what];
export const forget = (n = NOW) => localStorage.removeItem(key(n));
// The end of what there is so far. `last` is the part it ended with, so that whoever comes back once there is more goes on from there.
export const finish = () => { if (AGAIN) return void goBack(); if (VISIT) return void goHome(true); const s = load(); store({ ...s, part: 'end', step: undefined, last: s.part }); };
export const more = (n = NOW) => { const s = load(n); return s.part === DONE ? after(s.last ?? 'hill') : null; };   // the first version out ended with chapter two and didn't say so
// What the menu calls where you are; null before it is begun and once it is over.
export const reached = (n = NOW) => { const s = load(n), m = more(n); if (m) return m.name; return partOf(s.part) && !(s.part === 'morning' && !s.step) ? partOf(s.part).name : null; };

// ---- The three saves ----
export const begun = n => !!load(n).part;
export const nameOf = n => load(n).name || `Save ${n}`;
export const rename = (n, name) => store({ ...load(n), name }, n);
export const empty = () => SLOTS.find(n => !begun(n));
export function remove(n) { backup(STORY_ID, n, 'deleted'); forgetRun(localStorage, load(n).run); forget(n); clearSave(localStorage, storyTag(n)); }
// A new start in save n. What has been seen in the one it takes the place of can still be watched.
export function restart(n) {
  const { name, notes, was, ...s } = load(n);
  backup(STORY_ID, n, 'replaced'); forgetRun(localStorage, s.run);
  clearSave(localStorage, storyTag(n));
  if (s.part || s.far) store({ ...(name ? { name } : {}), far: far(s), was: { ...was, ...notes } }, n); else forget(n);
}
// Save `from`, back at the start of a part, in save n: the bike, the caps and what is in the bags come along.
export function rewind(from, n, part) {
  const { notes, was, ...s } = load(from), all = { ...was, ...notes };
  backup(STORY_ID, n, 'replaced'); if (n !== from) { forgetRun(localStorage, load(n).run); copy(from, n); }
  store({ ...s, ...(n !== from ? { name: undefined, run: undefined } : {}), part, step: undefined, last: undefined, far: far(s), was: all, notes: notesAt(all, part) }, n);
}
function copy(from, to) {
  clearSave(localStorage, storyTag(to));
  for (const k of [riderKey, ...Object.keys(MAPS).map(id => tag => keyFor(id, tag))]) { const v = localStorage.getItem(k(storyTag(from))); if (v) localStorage.setItem(k(storyTag(to)), v); }
}
export function play(n) { useStory(n); playSecond(true); settled().then(() => location.reload()); return new Promise(() => {}); }

// ---- Watching a scene again ----
// The save that has seen the most, and the scenes in it: [{ part, step, name, chapter }].
const most = () => SLOTS.reduce((a, n) => furthest(load(n)) > furthest(load(a)) ? n : a, STORY_SLOT);
export const seen = () => scenes(load(most()));
// to: where it was picked from, and where you come out again: 'menu', 'story' or 'game' (Explore).
export function watch({ part, step }, to) {
  const from = most(), { notes, was } = load(from);
  try { copy(from, 'again'); } catch { /* no room for it: he has the bike he began with */ clearSave(localStorage, storyTag('again')); }
  store({ part, step, notes: notesAt({ ...was, ...notes }, part, step) }, 'again');
  playAgain({ part, step, to }); playSecond(true); location.reload();
  return new Promise(() => {});
}
let going = false;
// Out of it, to where it was picked. It is behind black already; this keeps it there until the page has gone.
export function goBack() {
  if (going) return new Promise(() => {});
  going = true;
  document.body.append(Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;z-index:99;background:#000' }));
  playAgain(null); clearAgain();
  if (AGAIN.to !== 'story') playSecond(false);
  if (AGAIN.to === 'menu') { sessionStorage.removeItem('altbike.menu'); sessionStorage.setItem('altbike.watched', `${STORY_ID}:${AGAIN.part}.${AGAIN.step}`); }   // menu.js opens the list again there
  location.reload();
  return new Promise(() => {});
}
// Home from a visit (maps.js VISIT) to your own game, where you left it. done: the chapter was played to its end; if not, it goes on from the same step next time.
// The game finds what to say about it in `altbike.home` (suitcase.js).
export function goHome(done) {
  if (going) return new Promise(() => {});
  going = true;
  document.body.append(Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;z-index:99;background:#000' }));
  const name = partOf(VISIT.part).name;
  if (done) { const s = load(); store({ ...s, part: undefined, step: undefined }); }
  sessionStorage.setItem('altbike.home' + (TEST && '?test'), JSON.stringify({ story: VISIT.story, thing: VISIT.thing, done: done ? story().filter(p => p.name === name).map(p => p.id) : null, over: done && !after(story().findLast(p => p.name === name).id) }));
  keepVisit(null); playSecond(false);
  setTimeout(() => { if (TEST) location.search = VISIT.from; else location.reload(); }, 60);   // after whoever called has done with the page
  return new Promise(() => {});
}
export const goingHome = () => going;
// The game has saved what you carry (game.js, every few seconds in a free stretch): so this save was last saved now.
export function touch() { const s = load(); if (s.part && !AGAIN) store(s); }
function clearAgain() { forget('again'); clearSave(localStorage, storyTag('again')); }
if (!AGAIN) clearAgain();                            // the game saves once more as the page goes, so the next page sweeps up as well

// Out of the story, to the main menu; or out of a scene being watched again.
export function leave() {
  if (AGAIN) return goBack();
  if (VISIT) return goHome(false);
  playSecond(false); sessionStorage.removeItem('altbike.menu');
  if (TEST && load().part === DONE) forget();        // a test tab has no menu to go to: it begins again once the story is over, and until then goes on from where it was
  if (TEST && !/[?&]test/.test(TEST)) { location.search = ''; return; }   // an address with a story in it, given to somebody: the menu is on the page without
  location.reload();
}
