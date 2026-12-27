// The book, read on: chapter four of Standing Water as Story mode has it (docs/story-mode.md) (src/water/asked.js) but for some of its words (PLAIN). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as ASKED from '../water/asked.js';

export const { rider, start } = ASKED;
export function steps(D) {
  const all = ASKED.steps(D), run = id => all.find(q => q.id === id).run, first = run('first'), both = run('both'), lunch = run('lunch');
  return [{ id: 'first', run: first }, { id: 'both', run: both }, { id: 'lunch', run: lunch }];
}
