// The parts of Story mode, in the order they are played (docs/story-mode.md): the train to a new job, a book read on it, and the first evening there.
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the files.
import { page } from './page.js';

const cover = (...words) => loading => page(loading, ...words);
export const YEAR = [
  { id: 'out', name: 'The train', kind: 'set', play: async how => (await import('./train.js')).playTrain('out', how) },
  { id: 'book', name: 'Standing Water, chapter one', kind: 'world', load: () => import('./book.js'), fresh: true, cover: cover('1', 'Eight potholes') },
  { id: 'in', name: 'The last stop', kind: 'set', play: async how => (await import('./train.js')).playTrain('in', how) },
  { id: 'dusk', name: 'Little Ringham', kind: 'world', load: () => import('./dusk.js'), fresh: true, cover: cover('', '') },
  { id: 'day', name: 'The other side of the list', kind: 'world', load: () => import('./day.js'), cover: cover('', '') },
  { id: 'over', name: 'The second train', kind: 'set', play: async how => (await import('./train.js')).playTrain('over', how) },
  { id: 'nights', name: 'Standing Water, chapter two', kind: 'world', load: () => import('./nights.js'), cover: cover('2', 'Night shift') },
  { id: 'arrive', name: 'December', kind: 'set', play: async how => (await import('./train.js')).playTrain('arrive', how) },
  { id: 'wren', name: 'Wrenchberg', kind: 'world', load: () => import('./wren.js'), cover: cover('', '') },
  { id: 'home', name: 'The train back', kind: 'set', play: async how => (await import('./train.js')).playTrain('home', how) },
  { id: 'soup', name: 'Standing Water, chapter three', kind: 'world', load: () => import('./soup.js'), cover: cover('3', 'Soup') },
  { id: 'eve', name: 'The last day of the year', kind: 'set', play: async how => (await import('./train.js')).playTrain('eve', how) },
  { id: 'bridge', name: 'Midnight', kind: 'world', load: () => import('./bridge.js'), cover: cover('', '') },
  { id: 'again', name: 'The train in January', kind: 'set', play: async how => (await import('./train.js')).playTrain('again', how) },
  { id: 'asked', name: 'Standing Water, chapter four', kind: 'world', load: () => import('./asked.js'), cover: cover('4', 'Requests') },
  { id: 'white', name: 'One mitten', kind: 'set', play: async how => (await import('./train.js')).playTrain('white', how) },
  { id: 'slope', name: 'All the other ones', kind: 'world', load: () => import('./slope.js'), cover: cover('', '') },
  { id: 'thaw', name: 'The thaw', kind: 'world', load: () => import('./thaw.js'), cover: cover('', '') },
  { id: 'mild', name: 'The last of the snow', kind: 'set', play: async how => (await import('./train.js')).playTrain('mild', how) },
  { id: 'real', name: 'Standing Water, chapter five', kind: 'world', load: () => import('./real.js'), cover: cover('5', 'A real one') },
  { id: 'dry', name: 'Nothing falls out', kind: 'set', play: async how => (await import('./train.js')).playTrain('dry', how) },
  { id: 'hole', name: 'Not yet', kind: 'world', load: () => import('./hole.js'), cover: cover('', '') },
  { id: 'april', name: 'April', kind: 'world', load: () => import('./april.js'), cover: cover('', '') },
];
// Every step, with its name for watching it again.
export const YEAR_STEPS = {
  out: [['seat', 'The seat by the window']],
  book: [['road', 'The first day'], ['shed', 'The jacket'], ['splash', 'The first pothole'], ['fill', 'Gravel'], ['walt', 'The second pothole'], ['climb', 'Up the hill'], ['three', 'The third pothole'], ['feel', 'Front and back'], ['down', 'All the way down']],
  in: [['stop', 'The last stop']],
  dusk: [['platform', 'Hal'], ['lamps', 'The lamps'], ['table', 'Dominoes'], ['stand', 'Make it go'], ['tree', 'It comes with the job'], ['loose'], ['yours', 'The drawbridge'], ['street', 'April on the street'], ['after']],
  day: [['morning', 'The other side'], ['up'], ['lift', 'The little lift'], ['round'], ['signal', 'The station signal'], ['rest'], ['ask', 'Before the train']],
  over: [['late', 'A little behind']],
  nights: [['light', 'You’ll see it'], ['shift', 'The other shift'], ['dig', 'By the pine'], ['bucket', 'The bucket'], ['pour', 'Eight'], ['sunrise', 'Before the sun']],
  arrive: [['old', 'The old gap']],
  wren: [['rain', 'Summer'], ['snow', 'It snowed'], ['out'], ['hum', 'It hums'], ['carry'], ['fire', 'Good morning'], ['back'], ['ride', 'Over the lake'], ['end'], ['call', 'Half a year behind']],
  home: [['early', 'A little early']],
  soup: [['ask', 'Lunch'], ['ride', 'Walt on the back'], ['lake', 'Something about Walt'], ['window', 'Two bowls'], ['home', 'Once round']],
  eve: [['lamp', 'A stone comes back']],
  bridge: [['race', 'Nearly midnight'], ['deck', 'Half a bridge'], ['weld', 'Fireworks'], ['midnight', 'From ten'], ['over', 'First across'], ['after'], ['rang', 'Edie rang'], ['go']],
  again: [['ontime', 'On time']],
  asked: [['first', 'Since Christmas'], ['both', 'Whichever is open'], ['lunch', 'Shift meeting']],
  white: [['mitten', 'One mitten']],
  slope: [['van', 'The bread van'], ['rope', 'It takes two'], ['lifts', 'All seven'], ['up', 'Wren’s skis'], ['down', 'Follow Frank'], ['fire', 'Last chair'], ['glove', 'Lost gloves'], ['rest'], ['ring', 'In July'], ['after']],
  thaw: [['rain', 'Rain in the night'], ['out', 'Wheel to wheel'], ['two', 'The other glove'], ['lights', 'Nothing but water'], ['dry', 'They all saw'], ['rest'], ['ring', 'Nearly spring'], ['after']],
  mild: [['snow', 'The last of the snow']],
  real: [['heat', 'Ninety-six'], ['up', 'Snow, coming up'], ['cones', 'Her cones'], ['found', 'Sitting down for a minute'], ['ice', 'Over the ice'], ['july', 'Late']],
  dry: [['out', 'Nothing falls out']],
  hole: [['home', 'One left'], ['lane', 'That’s dry'], ['look', 'Not yet'], ['after']],
  april: [['light', 'Your light’s gone'], ['in', 'The night you came'], ['behind', 'Don’t let yourself see you'], ['street', 'Further back'], ['wren', 'Nice jacket'], ['back', 'Before it dries up'], ['jacket', 'Who bought it?'], ['after']],
};
export const YEAR_WRITES = { tree: [['dusk', 'tree']], lamps: [['dusk', 'lamps']], bridge: [['dusk', 'yours']], lift: [['day', 'lift']], signal: [['day', 'signal']], mo: [['day', 'round'], ['day', 'rest']], walt: [['day', 'round'], ['day', 'rest']], moTold: [['day', 'round'], ['day', 'rest']], waltTold: [['day', 'round'], ['day', 'rest']], gondola: [['wren', 'ride']], ferris: [['wren', 'fire']], drawn: [['bridge', 'midnight']], lifts: [['slope', 'lifts']] };
