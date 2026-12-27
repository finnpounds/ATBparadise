// What is on Story mode's one screen besides the tool roll (bag.js): your pockets, then a row for each kind of thing you have, and your bike. What is in the game's own bag (activities.js bagPages) is
// shown here as it is there, so what you can do with a disc, a sandwich or a tent is the same in both. A row with nothing in it isn't there.
import { things } from '../packing.js';
import { PARTS, title } from '../catalogue.js';

const OFF = 'Hop off to use it.', NAMES = [null, 'Food', 'Discs', 'Shooting', 'Camp'];   // the bag's pages by their place in it; the first is the pockets
export function rows({ state, tiles, onFoot, bike }) {
  const foot = onFoot();
  const as = o => ({ icon: o.icon, name: o.name, note: foot || !o.hand && !o.go ? o.note : `${o.note}. ${OFF}`, off: !foot, go: o.go && (() => { o.hand?.(); o.go(); }), carry: o.hand, on: o.on });
  return [
    { name: 'Pockets', things: window.yearPockets?.() ?? [] },
    ...tiles().map((page, i) => ({ name: NAMES[i], things: page.filter(o => o.go || o.hand).map(as) })).slice(1),
    { name: 'Parts', things: things(state).filter(t => t.part).map(t => ({ icon: '⚙️', name: t.name, note: 'Found on the way. A workbench or your shed is where it goes on.' })) },
    { name: 'Your bike', things: [{ icon: '🚲', name: title(PARTS.frame.find(f => f.id === state.build.frame)), note: 'Everything on it, and how it rides.', use: 'Look it over', go: bike }] },
  ];
}
