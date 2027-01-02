// What lies about on Little Ringham in Story mode (docs/first-bike.md, "Nothing better first"). Finn, 2027-01-01, to a review of the loot, chose "no loose frames or top grades on Little Ringham, so Dana's bike is the first that matters".
// The boxes, where they are and how many things are in them stay; a frame is some plainer thing now, and a part of the top two grades a good one of its own kind. The other islands are as they were. No drawing.
import { PARTS } from '../catalogue.js';
import { gradeOf } from '../brands.js';
import { kept } from '../resting.js';

export const MOST = 2;      // the best grade there is there: the good stuff (makers.js GRADES)
const INSTEAD = ['bell', 'saddle', 'grips', 'bottle', 'pedals', 'cargo', 'bars', 'tyres', 'kickstand', 'stem'];      // for a frame: things a person leaves on a shelf. Which is a guess
const some = (s, n) => { const l = PARTS[s].filter(p => p.id !== 'none' && !p.base && !p.winter && !p.bling && !p.custom && kept(p) && gradeOf(p.id) <= MOST); return l.length ? l[(n * 7 + 3) % l.length].id : null; };
// One thing, as it is here: itself if there is nothing wrong with it. n: its number.
export function plain(q, n) {
  if (!q.slot || q.gear || q.cloth || !(q.slot === 'frame' || q.slot === 'fork' || gradeOf(q.id) > MOST || q.bling)) return q;
  let slot = q.slot === 'frame' || q.slot === 'fork' ? INSTEAD[n % INSTEAD.length] : q.slot, id = some(slot, n); if (!id) id = some(slot = INSTEAD[n % INSTEAD.length], n);
  const { grail, bling, ...rest } = q; return { ...rest, slot, id };
}
export function calm(stashes) { stashes.forEach((q, i) => { const p = plain(q, i); if (p === q) return; delete q.grail; delete q.bling; Object.assign(q, p); }); }
