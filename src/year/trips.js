// Beside Story mode's order (docs/story-islands.md, "The new shape"): an island, once the story has taken you there, stays open, and the train asks where to.
// Finn, 2026-12-29: "the story pulls you through but there are more and more side quests"; of the shape that says so, "proposal sounds great". A visit is a trip in the save (second/save.js setOff): the story waits where it was, and so does its month.
import { MAPS, MAP_ID, mapOfPart } from '../maps.js';
import { choose } from '../cloud.js';
import { load, noted, setOff } from '../second/save.js';
import { after, past } from '../second/story.js';
import { BOOK_PARTS, TAKEN_OUT } from './when.js';
import { TRIP as W } from './words.js';
import { WINDS } from './fallwords.js';

// The part each island opens with, in the order of the line; and from when there is any going back at all: with the bridge up and the book's first two chapters behind you.
export const OPENS = { tutorial: 'dusk', highflange: 'march', bridges: 'lake', wheelhouse: 'wren', fourwinds: 'winds' }, ROAM = 'slope';
// And sooner than its part: The Big Ring, once both of July's first jobs on Old Chainstay are done, before the story sends you (Finn, 2026-12-29: "then big ring opens up halfway through the old chainstay missions"). It is as still as they say it is (about.js).
const SOONER = { fourwinds: now => past('low', now) || now === 'low' && !!noted('low-leg') && !!noted('low-pump') };
export const early = (id, now) => !from(OPENS[id], now) && !!SOONER[id]?.(now);
const from = (id, now) => id === now || past(id, now), NOT = ['before'];      // (the night before is somebody else's time)
export const islands = now => from(ROAM, now) && !NOT.includes(now) ? Object.keys(OPENS).filter(id => from(OPENS[id], now) || early(id, now)) : [];

const away = (D, trip) => { D.host.save(); setOff(trip); D.leaving = true; location.reload(); };
// The Loop Line, where the island has one: out to its four halts from the town, the ones with a wind still to be mended first and each saying which (Finn, 2026-12-30: "how do you take the trains to the north south east west?").
const wind = name => { if (load().part !== 'winds') return null; const k = Object.keys(WINDS.halts).find(q => WINDS.halts[q] === name); return !k ? null : noted('winds')?.includes(k) ? { done: true, say: WINDS.blows[k] } : { say: WINDS.goals[k] }; };
export const loop = D => { D.host.loop.says(n => wind(n)?.say ?? null); const all = D.host.loop.stops(), done = l => !!wind(l.label.replace(/^.* to /, ''))?.done; return [...all.filter(l => !done(l)), ...all.filter(done)]; };
// Where to? on: where the story goes from here, if this train is the story's. Answers true for that, false for staying; anywhere else and the page goes there.
export function* whereTo(D, on = null) {
  const s = load(), main = s.trip ? mapOfPart(s.part) : on, all = islands(s.part).filter(id => id !== MAP_ID && id !== main && MAPS[id]), line = loop(D), first = main ? 1 : 0; if (on && !all.length && !line.length) return true;
  const rows = [...main ? [[MAPS[main].name, s.trip ? W.story : W.on]] : [], ...line.map(l => [l.label, l.note]), ...all.map(id => [MAPS[id].name, early(id, s.part) ? W.early : W.visit]), [W.stay]]; let got = null;
  D.S.say(''); choose(W.title, '', rows, '', { back: rows.length - 1 }).then(i => { got = i; D.input.done?.(); }); while (got === null) yield;
  if (got === rows.length - 1) return false; if (main && got === 0) return true;
  if (got - first < line.length) { D.host.loop.go(line[got - first]); do yield; while (D.host.trains.on()); return false; }
  const to = all[got - first - line.length], back = s.trip?.back ?? { map: MAP_ID, ...platformOf(D) };
  away(D, { part: 'about', map: to, month: D.now.month, hour: D.host.hour(), back }); for (;;) yield;
}
const platformOf = D => { const q = D.me(); return { x: q.x, z: q.z, face: D.b.heading }; };
// The next island of the story, from the part you are at: a chapter of the book is read on the way there.
export const nextStop = () => { let p = after(load().part); while (p && (BOOK_PARTS.includes(p.id) || TAKEN_OUT.includes(p.id))) p = after(p.id); return p ? mapOfPart(p.id) : null; };
