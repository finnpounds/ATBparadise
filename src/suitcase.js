// The suitcase that slides off the back of the 4:10 (docs/four-ten.md): what is in it, where each thing goes, and what comes of taking it there. In a story game only: Explore has no case.
// Nine things, each with a tag that has a place on it and no name. Take one back and you play a chapter of a story told on its own (maps.js VISIT), then you are home again where you stood.
// No drawing in here, and no browser: caseMoment.js has the evening it falls, main.js the button at the station. state.suitcase = { got, done: { story: [part, ...] }, whole: [story, ...], song }.
//
// story: which told story it belongs to. Without one, the 4:10 does not go there yet, and it says so. Things are in the save by id: add, never rename.
export const THINGS = [
  { id: 'badge', name: 'A badge off a green Pemberton', tag: 'The Bike Barn, Old Chainstay', story: 'owners' },
  { id: 'whistle', name: 'A guard’s whistle', tag: 'Platform 1, Hollis. Early', story: 'train' },
  { id: 'jacket', name: 'A yellow jacket', tag: 'The corner, Homespoke', story: 'second' },
  { id: 'card', name: 'An index card. It says “Make it go.”', tag: 'The Yard, Square Taper', story: 'study' },
  { id: 'jar', name: 'A jar of rain that won’t settle', tag: 'The low end of the street, Homespoke', story: 'water' },
  { id: 'sneaker', name: 'One sneaker, worn through on one side', tag: 'The top of the hill, Dropout' },
  { id: 'kendama', name: 'A kendama with its string cut', tag: 'Cup and Cone' },
  { id: 'mitten', name: 'One mitten', tag: 'Crown Race' },
  { id: 'envelope', name: 'An envelope with nothing in it', tag: 'Everywhere' },
];
export const thing = id => THINGS.find(t => t.id === id);
export const has = s => !!s.suitcase?.got;
const kept = s => { const c = s.suitcase ??= {}; c.done ??= {}; c.whole ??= []; return c; };
export function pickUp(s) { kept(s).got = true; }

// The chapter a thing takes you to next: the first of its story's parts not played from the case yet. parts: that story's list (second/story.js); a chapter can be several parts of one name.
export function next(s, t, parts) {
  const been = s.suitcase?.done?.[t.story] ?? [];
  return parts?.find(p => !p.soon && !been.includes(p.id)) ?? null;
}
// Home again (second/save.js goHome): what it says about it. { story, thing, done: [parts] or null if you came away early, over }.
export function cameHome(s, h) {
  const c = kept(s), t = thing(h.thing);
  if (!t) return null;
  if (!h.done) return { head: 'The 4:10', text: 'You got off early. It will go on from there, any time.' };
  c.done[t.story] = [...new Set([...c.done[t.story] ?? [], ...h.done])];
  if (h.done.includes('jo')) c.song = true;
  if (h.over && !c.whole.includes(t.story)) { c.whole.push(t.story); return { head: 'Taken back', text: `${t.name.replace(/\. It says.*/, '')}. It’s in the case again when you look. The tag has gone.` }; }
  return h.done.includes('jo') ? { head: 'From 1974', text: 'There’s a song in the radio that wasn’t there this morning. You can put it on from the case.' } : { head: 'The 4:10', text: 'Same platform, same evening. The tag has a new line on it.' };
}
export const returned = (s, t) => !!s.suitcase?.whole?.includes(t.story);

// What you can do with the case open, for the card at a station: [{ id, label, note, part }]. part: the chapter it goes to; none, and it stays shut. partsOf(story): its list, or null where the game has no such story yet.
export function inside(s, partsOf) {
  const rows = THINGS.map(t => {
    const parts = t.story && partsOf(t.story), p = parts && next(s, t, parts);
    return returned(s, t) || (parts && !p) ? { id: t.id, label: t.name, note: 'Taken back. Yours, now', yours: true } : { id: t.id, label: t.name, note: p ? `${t.tag}. ${p.name}` : `${t.tag}. The 4:10 doesn’t stop there yet`, part: p?.id ?? null, story: t.story };
  });
  return [...rows.filter(r => r.part), ...rows.filter(r => !r.part)];
}

// The song Jo finds on her radio (owners/jo.js), as [beat, hertz], 33 beats of BEAT seconds. One list for her chapter and for your own radio after it.
export const BEAT = 0.62, SONG = [[0, 392], [1, 440], [2, 523], [3.5, 494], [4, 440], [6, 392], [7, 330], [8, 349], [9, 392], [10, 440], [11.5, 392], [12, 330], [14, 294], [15, 330], [16, 392], [17, 440], [18, 523], [19.5, 587], [20, 659], [22, 587], [23, 523], [24, 494], [25, 440], [26, 392], [27.5, 440], [28, 392], [30, 262]];
