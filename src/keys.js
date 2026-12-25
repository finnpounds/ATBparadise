// The Seven Keys: the outer islands' part of the long story (Finn, 2026-12-25: "Continue full speed with the Explore story. More islands, more quests, more detail"). Six islands
// had a boat or a train since The Big Ring's repairs and nothing to mend on them. Each has a small chapter now, a file like the long way round's (longway.js), run by repairs.js.
// It begins the first time you get off there once its line runs (isles.js OPENS), in any order, and none of them is needed to find Wren (wren.js): they are something to go on to.
//
// The thread through them: Hal finds a ring of seven keys in the drawer under the drawer, a paper tag on each. An island's last step is the door its key fits, and behind every
// one is somewhere to sit. Whatever it is comes home, to a table in your yard on Little Ringham. There is one chair over, always, and nobody says whose: not here, not in a card.
// What is said is each island's own; the shape of it is Claude's, and Finn has not played it. No rendering (keysMesh.js).
import * as world from './world.js';
import { MAP_ID, MAPS } from './maps.js';
import { near } from './longway.js';

// The islands of it, and what stands behind each one's door: `what` as it is said, the rest is for the drawing. `file` is the chapter's; add an island when it has one.
export const CHAIRS = {
  volcano: { what: 'a bar stool' }, driftless: { what: 'a milking stool' }, fattire: { what: 'a deckchair with runners' },
  ridgegap: { what: 'one chair off a chairlift' }, paradise: { what: 'a rocking chair' }, fellsisland: { what: 'a lookout’s stool, with glass feet' },
};
export const SHARE = { n: 4, at: 3, outer: true, name: 'The Seven Keys' };   // spread into an island's chapter, with its own `map`

// The last step of an island: the door opens. `text` is what is behind it, up to the chair, which goes home by itself.
export const door = (head, text) => (s, ev) => {
  s.late = { ...s.late, [MAP_ID]: true };
  ev.push({ kind: 'clunk' }, { kind: 'paper', head: 'A brown paper tag, off a key', goal: head, text });
};
export const sat = s => Object.keys(CHAIRS).filter(id => s.late?.[id]);        // the islands whose chair is at the table, always in this order

// Hal's letter about them: once, the first time a line runs to one of the islands that has a chapter (`open`: which those are). For a game past all that already, it is on the next load.
export function found(s, open) {
  if (s.keys || !(s.chapter >= 3) || !open.length) return null;
  s.keys = true;
  return { who: 'A letter from Hal', head: 'Seven keys', text: `“Dear ${s.chapter >= 4 ? 'Chief' : 'Tech'}. There's a drawer under the drawer. I've sat at that desk for thirty years. It had a ring in it with seven keys on, and a paper tag on every one. Six of them have the name of an island. I've put them in your bag. I don't know what they open. It can't be much, they're very small. No hurry. Hal.”` };
}

// Where the table stands: in the yard, off the paths, in front of the shed. Little Ringham only.
export const TABLE = MAP_ID !== 'tutorial' ? null : near('longtable', () => { const G = world.GARAGE; return { x: G.x + G.face[0] * 9 - 6, z: G.z + G.face[1] * 9 }; }, 0, 16, (x, z) => world.nearestPath(x, z)[0] > 3.4 && !world.blocked(x, z, 2.4));
const WORDS = [
  n => `${['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n]} ${n === 1 ? 'chair' : 'chairs'}, and one more. You count again. It’s still one more.`,
  () => 'Somebody has wiped the table. There’s a ring on it, still wet, from a cup.',
  () => 'You sit in each of them, to be fair. They’re all better than you’d think.',
  () => 'Hal has been by. There’s a coaster. It has the Authority’s stamp on it.',
];
export const SMALL = MAP_ID !== 'tutorial' ? [] : [{ id: 'longtable', label: 'count the chairs', r: 2.6, ok: s => sat(s).length > 0, where: () => { const q = TABLE(); return { x: q.x, z: q.z }; }, say: (n, s) => ['The table in the yard', WORDS[n % WORDS.length](sat(s).length)] }];
export const HOME = MAPS.tutorial.name;
