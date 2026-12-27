// The book, read on: chapter three of Standing Water as Story mode has it (docs/story-mode.md), as it stands there (src/water/soup.js) but for some of its words (PLAIN). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as SOUP from '../water/soup.js';
import { retold } from './retold.js';
import { PLAIN } from './words.js';

export const { rider, start } = SOUP;
export function steps(D) {
  const all = SOUP.steps(D), run = id => retold(D, PLAIN.soup, all.find(q => q.id === id).run), ask = run('ask'), ride = run('ride'), lake = run('lake'), window = run('window'), home = run('home');
  return [{ id: 'ask', run: ask }, { id: 'ride', run: ride }, { id: 'lake', run: lake }, { id: 'window', run: window }, { id: 'home', run: home }];
}
