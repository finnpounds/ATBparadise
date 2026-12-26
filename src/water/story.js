// The parts of Standing Water, in the order they are played: a job with Homespoke's road crew, and the other half of the year in the holes (docs/water-story.md).
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the chapters' files.
export const WATER = [
  { id: 'holes', name: 'Chapter 1: Eight holes', kind: 'world', load: () => import('./holes.js'), fresh: true },
];
// Every step, with its name for watching it again, and which notes are left where (as src/second/seen.js has them for the second story).
export const WATER_STEPS = {
  holes: [['shed', 'The jacket'], ['splash', 'Hole one'], ['fill', 'Gravel'], ['walt', 'Hole two'], ['three', 'Hole three'], ['dee', 'Work order'], ['down', 'All the way down']],
};
export const WATER_WRITES = {};
