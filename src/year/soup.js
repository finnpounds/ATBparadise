// The book, read on: chapter three of Standing Water as Story mode has it (docs/story-mode.md), just as it stands there (src/water/soup.js). Don't rename the ids: they are asked for by name (check.mjs looks).
import * as SOUP from '../water/soup.js';

export const { rider, start } = SOUP;
export function steps(D) {
  const all = SOUP.steps(D), run = id => all.find(q => q.id === id).run, ask = run('ask'), ride = run('ride'), lake = run('lake'), window = run('window'), home = run('home');
  return [{ id: 'ask', run: ask }, { id: 'ride', run: ride }, { id: 'lake', run: lake }, { id: 'window', run: window }, { id: 'home', run: home }];
}
