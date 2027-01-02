// Where and when you are, said once each time you get on a train or arrive somewhere, and as you go through a puddle; then gone. Drawn, with no box (docs/story-arc.md, "Where and when").
// Finn, 2026-12-28, of the month that stayed at the foot of the screen: "maybe just like every time you pop on a train or arrive somewhere, it just like tells you the time of day and the year."
// The story has no numbered year, and the two that get mixed up are hers and yours: so it is "Wren's year" until the October you come, and "your year" from then on.
import { MONTHS } from '../seasons.js';
import { MAPS, MAP_ID, BARE, mapOfPart } from '../maps.js';
import { load } from '../second/save.js';
import { SEASONS } from './words.js';

const HERS = 'Wren’s year', MINE = 'Your year', CAME = 7;      // CAME: October, as the game counts its months (0 is March)
// Trains have no clock of their own: the month, and the time of day that is out of the window. (Not the last ones, which say it themselves: nor are they here, so nothing is said over them.)
const TRAINS = { out: ['October', 'afternoon'], in: ['October', 'evening'], over: ['November', 'evening'], arrive: ['December', 'night'],
  aboard3: ['February', 'morning'], aboard4: ['May', 'morning'], aboard5: ['July', 'evening'], mild: ['March', 'morning'], july: ['July', 'morning'], tank: ['July', 'night'], sept: ['September', 'morning'] };
const NAMED = { bridge: 'December 31', thaw: 'February' };      // where the snow or the light wanted another month than the day it is
export const TAKEN_OUT = ['aboard3', 'aboard4', 'aboard5'], BOOK_PARTS = ['book', 'nights', 'soup', 'real', 'flat'], ITSELF = ['last', 'before', 'first', 'homeward'];
export const timeOf = h => h < 5 || h >= 21 ? 'night' : h < 8 ? 'early morning' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
const nth = name => (MONTHS.indexOf(name) - CAME + 12) % 12;      // months since the October you came
// part: which; now: { hour, month } of the world as it stands, where there is one. [where, when, whose] or null.
export function whereWhen(part, now) {
  if (ITSELF.includes(part)) return null;
  if (TRAINS[part]) return ['On the train', ...TRAINS[part], MINE];
  const month = NAMED[part] ?? MONTHS[Math.floor(((now.month % 12) + 12) % 12)];      // (in the book, only the season)
  return [MAPS[part === 'about' ? MAP_ID : mapOfPart(part)].name, BOOK_PARTS.includes(part) ? SEASONS[month] : month, timeOf(now.hour), BOOK_PARTS.includes(part) ? HERS : MINE];
}
// Whose year a month in a puddle is in, seen from a part of the story in month `now`: back from there, never more than a year. On the way home it is the other way: up into your own April, and your own October.
export const whose = (part, name, now) => part !== 'homeward' && (BOOK_PARTS.includes(part) || nth(now) < (nth(now) - nth(name) + 12) % 12) ? HERS : MINE;

const line = (S, big, small) => { const o = document.createElement('div'); o.className = 'whenwhere'; o.style.cssText = 'position:absolute;left:5vw;top:12vh;font-size:clamp(24px,4.6vh,48px);font-weight:700;line-height:1.2;text-align:left;text-shadow:0 1px 3px #000a,0 2px 18px #000a;opacity:0;pointer-events:none';
  const s = document.createElement('div'); o.textContent = big; s.textContent = small; s.style.cssText = 'font-size:.62em;font-weight:600'; o.append(s); S.root.append(o); S.later(() => o.remove()); return o; };
// Up as the black goes (and what is held up in front of you with it: clear), for five seconds. The part's own title, if it opens on one (the month, mostly), is left out: this says it.
export function* arrive(S, part, now = () => null, clear = () => true) {
  if (!BARE || ITSELF.includes(part)) return;
  const was = S.title, back = () => { S.title = was; }; S.title = text => { if (text) back(); else was(text); }; S.later(back);
  while (S.dark > 0.6 || !clear()) yield; yield; const [where, month, hour, year] = whereWhen(part, now()), o = line(S, where, `${month}, ${hour} · ${year}`);
  for (let t = 0; t < 5;) { t += yield; o.style.opacity = Math.max(0, Math.min(1, t / 0.7, (5 - t) / 0.9)); } o.remove(); back();
}
// Under the month a puddle has taken you to (water/kit.js month()): what time it is in there, and whose year. Not where the words are the scene's own ("April, last year").
export function through(o, words, hour, now) {
  if (!BARE || !MONTHS.includes(words)) return;
  const { part } = load(); if (BOOK_PARTS.includes(part)) o.textContent = SEASONS[words];
  const s = document.createElement('div'), t = timeOf(hour); s.textContent = `${t[0].toUpperCase()}${t.slice(1)} · ${whose(part, words, MONTHS[Math.floor(((now % 12) + 12) % 12)])}`; s.style.cssText = 'font-size:.55em;font-weight:600'; o.append(s);
}
