// The book, read on: chapter seven of Standing Water as Story mode has it (docs/story-islands.md) (src/water/flat.js) but for some of its words (PLAIN). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as FLAT from '../water/flat.js';
import { retold } from './retold.js';
import { PLAIN } from './words.js';

export const { rider, start } = FLAT;
export function steps(D) {
  const all = FLAT.steps(D), of = id => retold(D, PLAIN.flat, all.find(q => q.id === id).run), gravel = of('gravel'), five = of('five'), three = of('three'), four = of('four'), mine = of('mine');
  return [{ id: 'gravel', run: gravel }, { id: 'five', run: five }, { id: 'three', run: three }, { id: 'four', run: four }, { id: 'mine', run: mine }];
}
