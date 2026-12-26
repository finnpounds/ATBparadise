// The parts of Seven Owners, in the order they are played: one bike, from 1974 to now, a chapter for each of the people who had it (docs/owners.md).
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. Which island each is on: OWNERS_MAPS in src/maps.js.
// No browser in here: check.mjs holds the tables against the chapters' files.
export const OWNERS = [
  { id: 'jo', name: 'Chapter 1: Jo, 1974', kind: 'world', load: () => import('./jo.js'), fresh: true },
  { id: 'dez', name: 'Chapter 2: Dez, 1983', kind: 'world', load: () => import('./dez.js') },
  { id: 'len', name: 'Chapter 3: Len, 1986 to 1997', kind: 'world', load: () => import('./len.js') },
  { id: 'tess', name: 'Chapter 4: Tess, 1999', kind: 'world', load: () => import('./tess.js') },
  { id: 'arlo', name: 'Chapter 5: Arlo, 2007', kind: 'world', load: () => import('./arlo.js') },
  { id: 'hills', name: 'Chapter 5: Arlo, 2007', kind: 'world', load: () => import('./hills.js') },
  { id: 'robin', name: 'Chapter 6: 2015', kind: 'world', load: () => import('./robin.js') },
  { id: 'you', name: 'Chapter 7: 2026', kind: 'world', load: () => import('./you.js') },
];
// Every step, with a name for the ones that can be watched again, and which notes are left where (as src/second/seen.js has them for the other story).
export const OWNERS_STEPS = {
  jo: [['window', 'Four dollars short'], ['first', 'Twenty minutes'], ['pack', 'The wagon'], ['race', 'As far as the last mailbox'], ['rain', 'Somebody else in the bridge'], ['climb', 'The hill'], ['camp', 'The radio'], ['down', 'All the way down'], ['dock', 'The dock'],
    ['letter', 'A letter'], ['card', 'Rides good']],
  dez: [['phone', 'By the newsstand'], ['envelope', 'Do not bend'], ['cake', 'Six all day'], ['curb', 'Off a tandem'], ['fish', 'They came with it'], ['ring', 'The bells'], ['aisle', 'Not yet'], ['wagon', 'Nothing in the bag'], ['bars', 'Somebody’s aunt'],
    ['jam', 'Tuesday'], ['rent', 'What it says on the slip']],
  len: [['sale', 'Twenty dollars'], ['spin', 'This weekend'], ['dust', 'It’s resting'], ['drip', 'How tall?'], ['dark', 'The fair'], ['boxes', 'Not for sale'], ['night', 'Nearly'], ['down', 'The hook'], ['lap', 'Once around'], ['line', 'Close enough']],
  tess: [['bench', 'Four millimeters'], ['log', 'Is that a ten-speed?'], ['follow', 'Up'], ['night', 'A bad light'], ['line', 'Off the front of Boojum'], ['mud', 'J, D, L'], ['known', 'Two minutes'], ['hook', 'The light in the garage']],
  arlo: [['buy', 'Eighty dollars'], ['strip', 'Less'], ['paint', 'Flat black'], ['learn', 'It will not coast'], ['race', 'Five stops, any order'], ['lake', 'Across the lake'], ['letters', 'J, D, L, T, A']],
  hills: [['up', 'It is supposed to be pretty'], ['down', 'It will not stop'], ['tree', 'Free']],
  robin: [['tree', 'April'], ['grass', 'Dry grass'], ['tape', 'Something yellow'], ['mud', 'The river'], ['storm', 'Three'], ['worm', 'Hungry'], ['fledge', 'One, two'], ['river', 'Four'], ['empty', 'October']],
  you: [['find', 'Free'], ['stand', 'Under the black'], ['build', 'Whatever you like'], ['lean', 'The rail'], ['jo', 'She turns it over'], ['bridge', 'Plenty of dry in here'], ['sign', 'The seventh'], ['home', 'The long way home']],
};
export const OWNERS_WRITES = { packed: [['jo', 'pack']], built: [['you', 'build']], mine: [['you', 'sign']] };
