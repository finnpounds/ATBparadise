// The parts of Story mode, in the order they are played (docs/story-mode.md): the train to a new job, a book read on it, and the first evening there.
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the files.
import { page } from './page.js';

const cover = (...words) => loading => page(loading, ...words);
export const YEAR = [
  { id: 'out', name: 'The train', kind: 'set', play: async how => (await import('./train.js')).playTrain('out', how) },
  { id: 'book', name: 'Standing Water, chapter one', kind: 'world', load: () => import('./book.js'), fresh: true, cover: cover('Wren’s book, chapter 1', 'Eight potholes') },
  { id: 'in', name: 'The last stop', kind: 'set', play: async how => (await import('./train.js')).playTrain('in', how) },
  { id: 'dusk', name: 'Little Ringham', kind: 'world', load: () => import('./dusk.js'), fresh: true, cover: cover('', '') },
  { id: 'day', name: 'The other side of the list', kind: 'world', load: () => import('./day.js'), cover: cover('', '') },
  { id: 'over', name: 'The second train', kind: 'set', play: async how => (await import('./train.js')).playTrain('over', how) },
  { id: 'nights', name: 'Standing Water, chapter two', kind: 'world', load: () => import('./nights.js'), cover: cover('Wren’s book, chapter 2', 'Night shift') },
  { id: 'arrive', name: 'December', kind: 'set', play: async how => (await import('./train.js')).playTrain('arrive', how) },
  { id: 'wren', name: 'Wrenchberg', kind: 'world', load: () => import('./wren.js'), cover: cover('', '') },
  { id: 'bridge', name: 'Midnight', kind: 'world', load: () => import('./bridge.js'), cover: cover('', '') },
  { id: 'slope', name: 'All the other ones', kind: 'world', load: () => import('./slope.js'), cover: cover('', '') },
  { id: 'thaw', name: 'The thaw', kind: 'world', load: () => import('./thaw.js'), cover: cover('', '') },
  { id: 'soup', name: 'Standing Water, chapter three', kind: 'world', load: () => import('./soup.js'), cover: cover('Wren’s book, chapter 3', 'Soup') },
  { id: 'mild', name: 'The last of the snow', kind: 'set', play: async how => (await import('./train.js')).playTrain('mild', how) },
  { id: 'march', name: 'Till ten past four', kind: 'world', load: () => import('./march.js'), cover: cover('', '') },
  { id: 'hole', name: 'Not yet', kind: 'world', load: () => import('./hole.js'), cover: cover('', '') },
  { id: 'april', name: 'April', kind: 'world', load: () => import('./april.js'), cover: cover('', '') },
  { id: 'fair', name: 'No ball, no fair', kind: 'world', load: () => import('./fair.js'), cover: cover('', '') },
  { id: 'real', name: 'Standing Water, chapter four', kind: 'world', load: () => import('./real.js'), cover: cover('Wren’s book, chapter 4', 'A real one') },
  { id: 'lake', name: 'The long rope', kind: 'world', load: () => import('./lake.js'), cover: cover('', '') },
  { id: 'ball', name: 'The fair', kind: 'world', load: () => import('./ball.js'), cover: cover('', '') },
  { id: 'july', name: 'Saturday', kind: 'set', play: async how => (await import('./train.js')).playTrain('july', how) },
  { id: 'low', name: 'Old Chainstay', kind: 'world', load: () => import('./low.js'), cover: cover('', '') },
  { id: 'flat', name: 'Standing Water, chapter five', kind: 'world', load: () => import('./flat.js'), cover: cover('Wren’s book, chapter 5', 'Fill') },
  { id: 'tank', name: 'The slow train', kind: 'set', play: async how => (await import('./train.js')).playTrain('tank', how) },
  { id: 'carry', name: 'Two buckets', kind: 'world', load: () => import('./carry.js'), cover: cover('', '') },
  { id: 'sept', name: 'Only us', kind: 'set', play: async how => (await import('./train.js')).playTrain('sept', how) },
  { id: 'winds', name: 'Four winds', kind: 'world', load: () => import('./winds.js'), cover: cover('', '') },
  { id: 'last', name: 'The last train', kind: 'set', play: async how => (await import('./train.js')).playTrain('last', how) },
  { id: 'before', name: 'The night before', kind: 'world', load: () => import('./before.js'), cover: cover('', '') },
  { id: 'first', name: 'The first train', kind: 'set', play: async how => (await import('./train.js')).playTrain('first', how) },
  { id: 'homeward', name: 'The first evening', kind: 'world', load: () => import('./homeward.js'), cover: cover('', '') },
];
// What is played beside that order, and brings you back to where you were (trips.js; docs/story-islands.md, "The new shape"): an island you go back to.
export const YEAR_TRIPS = [{ id: 'about', name: 'Back for a visit', kind: 'world', load: () => import('./about.js'), cover: cover('', '') }];
// Every step, with its name for watching it again.
export const YEAR_STEPS = {
  out: [['seat', 'The seat by the window']],
  book: [['road', 'The first day'], ['shed', 'The jacket'], ['splash', 'The first pothole'], ['fill', 'Gravel'], ['walt', 'The second pothole'], ['climb', 'Up the hill'], ['three', 'The third pothole'], ['meet', 'Whose jacket it is'], ['feel', 'Front and back'], ['down', 'All the way down']],
  in: [['stop', 'The last stop']],
  dusk: [['platform', 'Hal'], ['bike', 'Your bike'], ['lamps', 'The lamps'], ['table', 'Dominoes'], ['stand', 'Make it go'], ['tree', 'It comes with the job'], ['loose'], ['yours', 'The drawbridge'], ['wet', 'Rain'], ['street', 'April on the street'], ['after']],
  day: [['morning', 'The other side'], ['up'], ['lift', 'The little lift'], ['round'], ['signal', 'The station signal'], ['rest'], ['ask', 'Before the train']],
  over: [['late', 'A little behind']],
  nights: [['light', 'You’ll see it'], ['shift', 'The other shift'], ['dig', 'By the pine'], ['bucket', 'The bucket'], ['pour', 'Eight'], ['sunrise', 'Before the sun']],
  arrive: [['old', 'The old gap']],
  wren: [['rain', 'Summer'], ['snow', 'It snowed'], ['out'], ['hum', 'It hums'], ['carry'], ['fire', 'Good morning'], ['back'], ['ride', 'Over the lake'], ['end'], ['call', 'Half a year behind']],
  bridge: [['race', 'Nearly midnight'], ['deck', 'Half a bridge'], ['weld', 'Fireworks'], ['midnight', 'From ten'], ['over', 'First across'], ['after'], ['rang', 'Edie rang'], ['go']],
  slope: [['van', 'The bread van'], ['rope', 'It takes two'], ['lifts', 'All seven'], ['up', 'Wren’s skis'], ['down', 'Follow Frank'], ['fire', 'Last chair'], ['glove', 'Lost gloves'], ['rest'], ['ring', 'In July'], ['after'], ['sheet', 'Where am I?']],
  thaw: [['rain', 'Rain in the night'], ['out', 'Wheel to wheel'], ['two', 'The other glove'], ['lights', 'Nothing but water'], ['dry', 'They all saw'], ['rest'], ['ring', 'Nearly spring'], ['after']],
  soup: [['ask', 'Lunch'], ['ride', 'Emil on the back'], ['lake', 'Something about Emil'], ['window', 'Two bowls'], ['home', 'Once round']],
  mild: [['snow', 'The last of the snow']],
  march: [['change', 'You’re looking at it'], ['throws', 'It goes in'], ['sits', 'Sit down'], ['four', 'Four'], ['rest'], ['ring', 'No puddles'], ['after']],
  hole: [['home', 'There’s one left'], ['lane', 'That’s dry'], ['look', 'Not yet'], ['after']],
  april: [['light', 'Your light’s gone'], ['in', 'The night you came'], ['behind', 'Don’t let yourself see you'], ['street', 'Further back'], ['wren', 'Nice jacket'], ['back', 'Before it dries up'], ['jacket', 'Who bought it?'], ['after']],
  fair: [['axle', 'No fair'], ['towns', 'Three towns']],
  real: [['heat', 'Ninety-six'], ['up', 'Snow, coming up'], ['cones', 'Her cones'], ['found', 'Sitting down for a minute'], ['ice', 'Over the ice'], ['july', 'Late']],
  lake: [['full', 'To the brim'], ['rope', 'Out to the end of it'], ['after']],
  ball: [['ball', 'All together'], ['storm', 'The night it came down'], ['before', 'The whole fair'], ['home', 'Before they dry'], ['lift', 'The 4:10'], ['down', 'The long road'], ['after']],
  july: [['boat', 'Saturday']],
  low: [['stilts', 'Thirteen feet up'], ['jar', 'A jar on a brick'], ['jobs', 'Good plates'], ['fish', 'There goes the Fish'], ['pool', 'For Hal'], ['summer', 'Just tonight'], ['bag', 'The bottom of the bag'], ['quay'], ['call', 'A dinner plate'], ['buckets', 'Two buckets'], ['fill', 'Kettles, everybody'], ['after']],
  flat: [['gravel', 'Fill them in'], ['five', 'The loud one'], ['three', 'Just stood in it'], ['four', 'After dark'], ['mine', 'The middle of the road']],
  tank: [['night', 'Go easy']],
  carry: [['plate', 'A dinner plate'], ['finn', 'Two buckets of lake'], ['pour', 'From a plate to a tray'], ['race', 'It was Saturday'], ['nail', 'The bag'], ['stop', 'The curb'], ['after']],
  sept: [['pin', 'Only us']],
  winds: [['still', 'Not a breath'], ['four', 'Four winds'], ['tower', 'Which way it points'], ['rain', 'The rain'], ['after']],
  last: [['under', 'Does anybody mind?']],
  before: [['line', 'The night before you came'], ['ride', 'In no hurry'], ['window', 'It’s only the cat'], ['after']],
  first: [['papers', 'Two newspapers']],
  homeward: [['grass', 'From the grass'], ['through', 'Two on a bike'], ['two', 'You’re late'], ['pothole', 'One pothole'], ['ticket', 'Good any day'], ['after']],
};
// And of what is beside it.
export const TRIP_STEPS = {
  about: [['about']],
};
export const YEAR_WRITES = { page2: [['wren', 'call']], page3: [['bridge', 'over']], page4: [['slope', 'ring']], bars: [['dusk', 'bike']], rings: [['dusk', 'bike']], lever: [['dusk', 'bike']], danaTold: [['dusk', 'loose'], ['dusk', 'after'], ['day', 'round'], ['day', 'rest']], tree: [['dusk', 'tree']], lamps: [['dusk', 'lamps']], bridge: [['dusk', 'yours']], lift: [['day', 'lift']], signal: [['day', 'signal']], mo: [['day', 'round'], ['day', 'rest']], walt: [['day', 'round'], ['day', 'rest']], moTold: [['day', 'round'], ['day', 'rest']], waltTold: [['day', 'round'], ['day', 'rest']], gondola: [['wren', 'ride']], ferris: [['wren', 'fire']], drawn: [['bridge', 'midnight']], lifts: [['slope', 'lifts']] };
