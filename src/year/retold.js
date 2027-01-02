import { SEASONS } from './words.js';

// The book as Story mode tells it: Standing Water's own scenes (src/water/), with some of what is said put more plainly or left out. That story keeps its own words; the changes are in words.js (docs/story-mode.md).
// words: { a line as the scene says it: another in its place, a few of them, or null for none }; one of the few can be something to see instead (soup.js). What a button does can be changed too. A month on a title is its season (Finn, 2027-01-02). Only while the step is running: the stage is the same one for everybody.
export function retold(D, more, run) {
  const words = { ...SEASONS, ...more };
  const { S } = D;
  return function* () {
    const { line, say, btn, title } = S, up = l => 1.35 + l.replace(/^\w+: /, '').length * 0.05;
    S.line = function* (l, secs) { const w = words[l]; if (w === undefined) return yield* line(l, secs); for (const q of [w ?? []].flat()) yield* typeof q === 'function' ? q() : line(q, up(q)); };
    S.say = (l, secs) => { const w = words[l]; if (w === undefined) say(l, secs); else if (w) say([w].flat().find(q => typeof q !== 'function'), secs); };
    S.btn = (what, l) => btn(what, words[l] ?? l);
    S.title = t => title(words[t] ?? t);
    try { yield* run(); } finally { S.line = line; S.say = say; S.btn = btn; S.title = title; }
  };
}
