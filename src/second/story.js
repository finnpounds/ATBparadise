// The parts of Second Best Day Ever, in the order they are played. Each is a file of its own, fetched when it is reached.
//   kind 'set'    plays on a canvas of its own before any world is made (his room, the little world): play(how) returns a promise.
//   kind 'world'  plays in the island (outdoors.js): the file gives steps(D), a list of { id, *run() }, and may give start(D, step), where to be set down.
// ids are in people's saves: add parts, never rename one. A part on its way in has soon: true; the story stops before the first of those.
export const STORY = [
  { id: 'morning', name: 'Chapter 1: The day', kind: 'set', play: async how => (await import('./room.js')).playRoom('morning', how) },
  { id: 'day', name: 'Chapter 1: The day', kind: 'world', load: () => import('./day.js') },
  { id: 'desk', name: 'Chapter 2: Bloop', kind: 'set', play: async how => (await import('./room.js')).playRoom('desk', how) },
  { id: 'hill', name: 'Chapter 2: Bloop', kind: 'set', play: async how => (await import('./toy.js')).playToy(how) },
  { id: 'pile', name: 'Chapter 3: My bike', kind: 'set', play: async how => (await import('./ch3.js')).play(how) },
  { id: 'nobody', name: 'Chapter 4: Nobody home', kind: 'set', play: async how => (await import('./ch4.js')).play(how) },
  { id: 'light', name: 'Chapter 5: Let there be light', kind: 'world', soon: true, load: () => import('./ch5.js') },
  { id: 'wish', name: 'Chapter 6: I wish you could do this in the game', kind: 'world', soon: true, load: () => import('./ch6.js') },
  { id: 'somebody', name: 'Chapter 7: Somebody else', kind: 'world', soon: true, load: () => import('./ch7.js') },
  { id: 'fine', name: 'Chapter 8: It should just be fine', kind: 'world', soon: true, load: () => import('./ch8.js') },
  { id: 'january', name: 'Chapter 9: January', kind: 'world', soon: true, load: () => import('./ch9.js') },
  { id: 'cut', name: 'Chapter 10: The power cut', kind: 'world', soon: true, load: () => import('./ch10.js') },
  { id: 'nottoday', name: 'Chapter 11: Not today', kind: 'world', load: () => import('./ch11.js') },
  { id: 'best', name: 'Chapter 12: Best day ever', kind: 'world', soon: true, load: () => import('./ch12.js') },
];
// Whether part `now` comes after part `id`.
export const past = (id, now) => STORY.findIndex(p => p.id === now) > STORY.findIndex(p => p.id === id);
export const partOf = id => STORY.find(p => p.id === id);
// The part after one: null at the end of what there is.
export function after(id) { const p = STORY[STORY.findIndex(q => q.id === id) + 1]; return p && !p.soon ? p : null; }
