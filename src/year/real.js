// The book, read on: chapter five of Standing Water as Story mode has it (docs/story-mode.md) (src/water/real.js) but for some of its words (PLAIN). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as REAL from '../water/real.js';
import { retold } from './retold.js';
import { PLAIN } from './words.js';

export const { rider, start } = REAL;
export function steps(D) {
  const all = REAL.steps(D), of = id => retold(D, PLAIN.real, all.find(q => q.id === id).run), heat = of('heat'), up = of('up'), cones = of('cones'), found = of('found'), ice = of('ice'), july = of('july');
  return [{ id: 'heat', run: heat }, { id: 'up', run: up }, { id: 'cones', run: cones }, { id: 'found', run: found }, { id: 'ice', run: ice }, { id: 'july', run: july }];
}
