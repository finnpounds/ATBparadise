// The book, read on: chapter six of Standing Water as Story mode has it (docs/story-mode.md) (src/water/twice.js) but for some of its words (PLAIN). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as TWICE from '../water/twice.js';
import { retold } from './retold.js';
import { PLAIN } from './words.js';

export const { rider, start } = TWICE;
export function steps(D) {
  const all = TWICE.steps(D), of = id => retold(D, PLAIN.twice, all.find(q => q.id === id).run), dry = of('dry'), round = of('round'), peas = of('peas'), kettle = of('kettle');
  return [{ id: 'dry', run: dry }, { id: 'round', run: round }, { id: 'peas', run: peas }, { id: 'kettle', run: kettle }];
}
