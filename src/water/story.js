// The parts of Standing Water, in the order they are played: a job with Homespoke's road crew, and the other half of the year in the holes (docs/water-story.md).
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the chapters' files.
export const WATER = [
  { id: 'holes', name: 'Chapter 1: Eight potholes', kind: 'world', load: () => import('./holes.js'), fresh: true },
  { id: 'night', name: 'Chapter 2: Night shift', kind: 'world', load: () => import('./night.js'), fresh: true },
  { id: 'soup', name: 'Chapter 3: Soup', kind: 'world', load: () => import('./soup.js'), fresh: true },
  { id: 'asked', name: 'Chapter 4: Requests', kind: 'world', load: () => import('./asked.js'), fresh: true },
  { id: 'real', name: 'Chapter 5: A real one', kind: 'world', load: () => import('./real.js'), fresh: true },
  { id: 'twice', name: 'Chapter 6: Twice', kind: 'world', load: () => import('./twice.js'), fresh: true },
  { id: 'flat', name: 'Chapter 7: Fill', kind: 'world', load: () => import('./flat.js'), fresh: true },
  { id: 'eight', name: 'Chapter 8: Eight', kind: 'world', load: () => import('./eight.js'), fresh: true },
];
// Every step, with its name for watching it again, and which notes are left where (as src/second/seen.js has them for the second story).
export const WATER_STEPS = {
  holes: [['shed', 'The jacket'], ['splash', 'The first pothole'], ['fill', 'Gravel'], ['walt', 'The second pothole'], ['feel', 'Front and back'], ['three', 'The third pothole'], ['dee', 'Work order'], ['down', 'All the way down']],
  night: [['light', 'You’ll see it'], ['shift', 'The other shift'], ['dig', 'By the pine'], ['bucket', 'The bucket'], ['pour', 'Eight'], ['sunrise', 'Before the sun'], ['since', 'Since the fall']],
  soup: [['ask', 'Lunch'], ['ride', 'Emil on the back'], ['lake', 'Something about Emil'], ['window', 'Two bowls'], ['home', 'Once round']],
  asked: [['first', 'Since Christmas'], ['both', 'Whichever is open'], ['lunch', 'Shift meeting']],
  real: [['heat', 'Ninety-six'], ['up', 'Snow on the shore road'], ['cones', 'Her cones'], ['found', 'The jacket'], ['ice', 'Radio check'], ['july', 'Under the raft']],
  twice: [['dry', 'Same as two'], ['round', 'Out and back'], ['peas', 'Last August'], ['kettle', 'Keeping it wet'], ['rain', 'Weather']],
  flat: [['gravel', 'Gravel'], ['five', 'The one you hear'], ['three', 'The one with a foot in it'], ['four', 'The one you see'], ['mine', 'The one by the chair']],
  eight: [['hat', 'A hat'], ['last', 'The last one'], ['fill', 'Eight'], ['own', 'Seven']],
};
export const WATER_WRITES = {};
