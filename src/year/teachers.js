// The story's people as teachers in the yard (school.js asks): how each looks and what they ride, whether they teach yet, and what you mended between them (learn.js has the rules).
import { PEOPLE } from './kit.js';
import { teacher, recast, shut } from './learn.js';
import { buildFor } from '../completes.js';
import { normalise } from '../catalogue.js';
import { noted, load } from '../second/save.js';
import { strung } from './shelf.js';

recast();
const bikes = {}, bike = T => bikes[T.who] ??= T.rig && normalise({ ...buildFor(T.rig), cargo: 'none', bars: 'nitto-b352-albatross' });
// The tree is yours once Pim has shown you it: from the end of the first evening's mending on. A game that was past that already has it.
const part = () => load().part;
export const told = {
  actor: id => { const T = teacher(id); return { name: T.who, who: PEOPLE[T.who], build: bike(T), k: T.small ? 0.78 : 1 }; },
  strung,                        // what hangs along the top of it: what you have done for people (shelf.js)
  why: q => shut(q, noted, part()),
  on: () => !!noted('tree') || !['out', 'book', 'in', 'dusk'].includes(part()),
};
