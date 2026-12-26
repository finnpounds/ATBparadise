// The parts of The 8:15, in the order they are played: the morning train is a horse, and you are the new conductor (docs/train.md).
// As src/second/story.js has it: ids are in people's saves, so add parts and never rename one. No browser in here: check.mjs holds the tables against the chapters' files.
export const TRAIN = [
  { id: 'ontime', name: 'Chapter 1: On time', kind: 'world', load: () => import('./ontime.js'), fresh: true },
  { id: 'obstruction', name: 'Chapter 2: Obstruction', kind: 'world', load: () => import('./obstruction.js'), fresh: true },
  { id: 'quiet', name: 'Chapter 3: The quiet car', kind: 'world', load: () => import('./quiet.js'), fresh: true },
  { id: 'turn', name: 'Chapter 4: His turn', kind: 'world', load: () => import('./turn.js'), fresh: true },
  { id: 'snow', name: 'Chapter 5: Snow on the line', kind: 'world', load: () => import('./snow.js'), fresh: true },
  { id: 'instead', name: 'Chapter 6: The replacement', kind: 'world', load: () => import('./instead.js'), fresh: true },
];
// Every step, with its name for watching it again, and which notes are left where (as src/second/seen.js has them for the second story).
export const TRAIN_STEPS = {
  ontime: [['cap', 'The new conductor'], ['run', 'The Shiosai line'], ['under', 'The tunnel'], ['shiosai', '8:17']],
  obstruction: [['tickets', 'Tickets, please'], ['line', 'Obstruction on the line'], ['early', '8:16']],
  quiet: [['board', 'One passenger'], ['hush', 'The quiet car'], ['driftwood', 'Driftwood']],
  turn: [['load', 'Eleven cheeses'], ['down', 'The brake'], ['mark', 'The mark']],
  snow: [['rope', 'Bread for Resi'], ['up', 'Snow on the line'], ['off', 'Off the rails'], ['map', 'The map']],
  instead: [['new', 'The new train'], ['home', 'Day off'], ['ride', 'The long way in'], ['late', '8:21']],
};
export const TRAIN_WRITES = { whistle: [['instead', 'late']] };
