// The parts of Seven Owners, in the order they are played: one bike, from 1974 to now, a chapter for each of the people who had it (docs/owners.md).
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. Which island each is on: OWNERS_MAPS in src/maps.js.
// No browser in here: check.mjs holds the tables against the chapters' files.
export const OWNERS = [
  { id: 'jo', name: 'Chapter 1: Jo, 1974', kind: 'world', load: () => import('./jo.js'), fresh: true },
  { id: 'robin', name: 'Chapter 6', kind: 'world', load: () => import('./robin.js'), soon: true },
];
// Every step, with a name for the ones that can be watched again, and which notes are left where (as src/second/seen.js has them for the other story).
export const OWNERS_STEPS = {
  jo: [['window', 'Four dollars short'], ['first', 'Twenty minutes'], ['pack', 'The wagon'], ['race', 'As far as the last mailbox'], ['rain', 'Somebody else in the bridge'], ['climb', 'The hill'], ['camp', 'The radio'], ['down', 'All the way down'], ['dock', 'The dock'],
    ['letter', 'A letter'], ['card', 'Rides good']],
  robin: [['tree', 'April'], ['grass', 'Dry grass'], ['tape', 'Something yellow'], ['mud', 'The river'], ['storm', 'Three'], ['worm', 'Hungry'], ['fledge', 'One, two'], ['river', 'Four'], ['empty', 'October']],
};
export const OWNERS_WRITES = {};
