// What flies, floats and works on Story mode's islands beside its plot (Finn, 2026-12-30: "in story mode, they gotta have all the crazy aircraft and all this stuff that we've been adding ... If it doesn't affect
// the plot in any ways"): Explore's planes, drone lift, boats with engines and the people who go with them, each from when the story has no more need of its not being there. docs/story-islands.md, "What came over from Explore".
// No rendering and no save read in here: check.mjs goes through every step of the story with it. at: { map, part, step }, how far the story itself is (on a visit too); dry: the lake is down.
import { YEAR } from './story.js';

const nth = id => YEAR.findIndex(p => p.id === id), past = (id, now) => !!now && (nth(now) < 0 ? Infinity : nth(now)) > nth(id);      // (a part there is not: the story is over)
const since = (id, steps, at) => past(id, at.part) || at.part === id && steps.includes(at.step);
// Little Ringham is in two halves till New Year, and nothing may carry you over; the first plane anybody sees on Old Chainstay is the story's.
const OPENS = { tutorial: at => since('bridge', ['after', 'rang', 'go'], at), bridges: at => since('lake', ['after'], at) && !(at.part === 'sky' && at.step !== 'after') };
export const opened = at => OPENS[at.map]?.(at) ?? ['wheelhouse', 'highflange', 'fourwinds'].includes(at.map);
// Whether the town in the sky lets you in.
export const skyOpen = at => since('sky', ['after'], at);
// q: a mooring (planeland.js MOORINGS). dry(x, z): whether the water has gone from there.
// And whether you may fly in there: from the story's own flight up on, which has gates and wind of its own.
export const mayLand = at => since('sky', ['up', 'valve', 'down', 'full', 'after'], at);
export const flies = (q, at, dry = () => false) => opened(at) && !(q.n === 'Topcap' && !skyOpen(at)) && !(['sea', 'dropper'].includes(q.kind) && dry(q.x + Math.sin(q.heading) * 40, q.z + Math.cos(q.heading) * 40));
// The people with a job to do with them (newfolk.js), by id. Wrenchberg's want open water, so not before the thaw; whoever flies the mail has the story's own flight first.
export const works = (id, at) => id === 'linnet' ? past('sky', at.part) : at.map === 'wheelhouse' ? past('thaw', at.part) : at.map === 'bridges' ? past('lake', at.part) && at.part !== 'sky' : opened(at);
