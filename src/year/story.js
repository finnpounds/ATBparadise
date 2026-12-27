// The parts of Story mode, in the order they are played (docs/story-mode.md): the train to a new job, a book read on it, and the first evening there.
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the files.
import { page } from './page.js';

const cover = (...words) => loading => page(loading, ...words);
export const YEAR = [
  { id: 'out', name: 'The train', kind: 'set', play: async how => (await import('./train.js')).playTrain('out', how) },
  { id: 'book', name: 'Standing Water, chapter one', kind: 'world', load: () => import('./book.js'), fresh: true, cover: cover('1', 'Eight holes') },
  { id: 'in', name: 'The last stop', kind: 'set', play: async how => (await import('./train.js')).playTrain('in', how) },
  { id: 'dusk', name: 'Little Ringham', kind: 'world', load: () => import('./dusk.js'), fresh: true, cover: cover('', '') },
  { id: 'day', name: 'The other side of the list', kind: 'world', load: () => import('./day.js'), cover: cover('', '') },
];
// Every step, with its name for watching it again.
export const YEAR_STEPS = {
  out: [['seat', 'The seat by the window']],
  book: [['road', 'The first day'], ['shed', 'The jacket'], ['splash', 'Hole one'], ['fill', 'Gravel'], ['walt', 'Hole two'], ['climb', 'Up the hill'], ['three', 'Hole three'], ['down', 'All the way down']],
  in: [['stop', 'The last stop']],
  dusk: [['platform', 'Hal'], ['lamps', 'The lamps'], ['table', 'Dominoes'], ['stand', 'Make it go'], ['yours', 'The drawbridge'], ['after']],
  day: [['morning', 'The other side'], ['up'], ['lift', 'The little lift'], ['round'], ['signal', 'The station signal'], ['rest']],
};
export const YEAR_WRITES = { lamps: [['dusk', 'lamps']], bridge: [['dusk', 'yours']], lift: [['day', 'lift']], signal: [['day', 'signal']], mo: [['day', 'round'], ['day', 'rest']], walt: [['day', 'round'], ['day', 'rest']] };
