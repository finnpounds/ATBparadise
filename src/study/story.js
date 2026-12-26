// The parts of Independent Study, in the order they are played: one school year at the university on the Harvard Square island, a problem set to each
// (docs/study.md). As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the
// tables against the chapters' files.
export const STUDY = [
  { id: 'sept', name: 'Problem Set 1: September', kind: 'world', load: () => import('./sept.js'), fresh: true },
  { id: 'oct', name: 'Problem Set 2: October', kind: 'world', load: () => import('./oct.js') },
  { id: 'race', name: 'Problem Set 3: Race day', kind: 'world', load: () => import('./race.js') },
  { id: 'nov', name: 'Problem Set 4: November', kind: 'world', load: () => import('./nov.js') },
  { id: 'dec', name: 'Problem Set 5: December', kind: 'world', load: () => import('./dec.js') },
  { id: 'jan', name: 'Problem Set 6: January', kind: 'world', load: () => import('./jan.js') },
  { id: 'april', name: 'Problem Set 7: April', kind: 'world', load: () => import('./april.js') },
  { id: 'final', name: 'The final', kind: 'world', load: () => import('./final.js') },
];
// Every step, with its name for watching it again, and which notes are left where (as src/second/seen.js has them for the second story).
export const STUDY_STEPS = {
  sept: [['arrive', 'To be announced'], ['window', 'Four minutes past ten'], ['stairs', 'Whose is it?'], ['fix', 'Make it go'], ['first', 'Across the Yard']],
  oct: [['card', 'Get lost'], ['out', 'I know where I am'], ['tour', 'Nine people'], ['home', 'At walking pace'], ['back', 'What did you bring?']],
  race: [['bed', 'Third seat'], ['fetch', 'On the back'], ['row', 'Keep up'], ['lawn', 'Ninth']],
  nov: [['room', 'Something bigger than you'], ['hill', 'The prelude'], ['hall', 'The back row']],
  dec: [['card', 'In the dark'], ['tunnel', 'Under the Yard'], ['valve', 'The heat'], ['scream', 'Midnight']],
  jan: [['alone', 'Nobody'], ['track', 'Somebody'], ['cheese', 'Incomplete']],
  april: [['ask', 'Three volumes'], ['hold', 'Holding on'], ['let', 'Letting go'], ['round', 'Volume four']],
  final: [['three', 'Three in the morning'], ['wild', 'The road'], ['end', 'The end of the road'], ['rush', 'Four minutes past ten'], ['chairs', 'Folding chairs'], ['staff', 'September']],
};
export const STUDY_WRITES = { bike: [['sept', 'stairs']] };
