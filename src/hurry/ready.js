// No Hurry's first mission: getting ready to sleep out (Finn, 2027-01-01: "you do chill little bike jobs and find things and whatever, and then you need to get a few items, some little sleeping setup ... And then you go and you camp").
// Three things, in any order and any of their kinds, read off the camp kit the whole game has (camp.js): a shelter, a bag, and room on the bike for both. Nothing is locked: turn up with none of it and Bix has half a tent.
// Kept in the save as hurry.ready, the things you have been told you have; a save from before this has none, and is never sent shopping. Rules and words only, no page. Every word is Claude's.
import { resolve, bagRoom } from '../catalogue.js';
import { camp, packed, SHELTERS } from '../camp.js';

export const NEEDS = [
  { id: 'under', what: 'something to sleep under', got: s => !!SHELTERS[camp(s).shelter], say: ['Bix', 'That’s a roof! Small one. Roofs are roofs.'] },
  { id: 'in', what: 'something to sleep in', got: s => !!camp(s).bag, say: ['Hetty', 'Ooh, that’s a warm one. I’m not jealous.'] },
  { id: 'room', what: 'room on the bike to carry it', got: s => packed(s, bagRoom(resolve(s.build))) === '', say: ['Hetty', 'It all fits! Look at you. You’re going somewhere.'] },
];
export const PITCH = [-3.6, 4.2, 2.45];      // where your own goes up, off the first camp's fire
export const LENT = ['Bix', 'No bed? Have half of my tent. It’s the damp half.'], ALL = ['Ready when you are', 'Bed, roof and a bike to carry them. The fire tower is up on Ledge Ridge. Stay in town as long as you like first.'];
export const on = H => Array.isArray(H.ready);
export const missing = state => NEEDS.filter(n => !state.hurry.ready.includes(n.id) && !n.got(state));      // once you have had it, you have: a parcel in the bags doesn't send you shopping again
// The line at the top while you are getting ready, or null. The first thing you haven't got is the one it names.
export function goal(state) {
  if (!on(state.hurry)) return null; const left = missing(state); if (!left.length) return null;
  return { goal: `Get ${left[0].what}`, progress: ` (${NEEDS.length - left.length}/${NEEDS.length})`, note: left[0].id === 'room' ? 'A basket, a rack or a bag. Any bike shop' : 'Any bike shop, under Camping' };
}
// What you have got since last asked. Each is said once.
export function news(state) {
  const H = state.hurry; if (!on(H)) return []; const now = NEEDS.filter(n => !H.ready.includes(n.id) && n.got(state) && (n.id !== 'room' || SHELTERS[camp(state).shelter])); H.ready.push(...now.map(n => n.id)); return now;
}
