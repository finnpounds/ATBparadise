// Skis and skateboards got out of your own bag, wherever you are (Finn, 2026-12-28: "you should be able to equip skis from inventory once you ski for the first time, same as the board"). Rules only: main.js
// says how things are and does what is picked; R1's wheel, the bag on foot (activities.js) and the parts screen's Carried tab (workshop.js) show the rows.
import { hasSkis, skisName, lent } from './skishop.js';

export const BOARD_NOTE = { downhill: 'Long, low and steady: for the paved hills', cruiser: 'Small, with a tail: it ollies, and it carves', park: 'For the parks: pops highest, turns quickest', mountain: 'Air in its tires: rolls on dirt, gravel and grass too' };

// Your first boards, given at the board shop. `fresh` till you have been on one, so that how to ride is still said then. True if they were given just now.
export function firstBoards(state) { if (lent.delete('skate')) delete state.skate; if (state.skate) return false; state.skate = { board: 'cruiser', tricks: 0, slides: 0, grinds: 0, top: 0, fresh: 1 }; return true; }
// One board of your own, given to you in Story mode (year/dayoff.js): that one is in the bag from then on, whatever its tree says, and the others come with the tree (mineOnly).
export function yourBoard(state, kind) { if (lent.delete('skate')) delete state.skate; state.skate ??= { board: kind, tricks: 0, slides: 0, grinds: 0, top: 0 }; state.skate.mine ??= []; if (!state.skate.mine.includes(kind)) state.skate.mine.push(kind); state.skate.board = kind; delete state.skate.fresh; }
export const mineOnly = (state, rows) => rows.filter(o => o.id !== 'skate' || state.skate?.mine?.includes(o.kind));

// A button that does one thing tapped and another held (◯ on foot: back on the board, or held the bike). Asked every frame while `live`; gives 'tap' as it is let go, 'hold' as it has been down for HELD, else null.
// Already down when it went live, it is nothing till it is let go.
export const HELD = 0.4;                             // s (a guess)
export function createPress() {
  let t = -1;
  return (dt, down, live) => {
    if (!live) { t = down ? -1 : 0; return null; }
    if (!down) { const was = t; t = 0; return was > 0 ? 'tap' : null; }
    if (t < 0) return null;
    if ((t += dt) < HELD) return null;
    t = -1; return 'hold';
  };
}

// Yours from the first time you were on either, or were at the shop for them (skishop.js; firstBoards here), and then on every island (state.ski and state.skate go with the rider). A tin of wax alone (lastchair.js) is not having skied.
//   at: { on: 'ski', 'skate' or null, board: the kind under you, still, busy, snow, paved, lend: both shown, yours or not }
// Returns [{ id, kind, icon, name, note, why, on, can }]: where `can` is false the note says why, and `why` says it alone and short.
export function gearOut(state, at, boards, name) {
  const out = [], first = at.on && !at.still ? 'Stop first' : at.busy ? 'Finish what you are doing first' : '';
  const add = (o, on, lies, missing, about, why) => out.push({ ...o, on, can: !first && (on || lies), why: first || (on || lies ? '' : why),
    note: on ? first ? 'Under your feet. Stop first to take them off' : 'Under your feet. Take them off and walk about' : first || (lies ? about : missing) });
  if (hasSkis(state) || at.lend) add({ id: 'ski', icon: '⛷️', name: skisName(state) }, at.on === 'ski', at.snow, 'No snow here now. They work anywhere it lies: in winter, and all year on a glacier', 'Put them on right here', 'No snow here now');
  if (state.skate || at.lend) for (const kind of boards) { const fat = kind === 'mountain'; add({ id: 'skate', kind, icon: '🛹', name: name(kind) }, at.on === 'skate' && at.board === kind, typeof at.paved === 'function' ? at.paved(kind) : at.paved, fat ? `${BOARD_NOTE[kind]}, but not on water` : `${BOARD_NOTE[kind]}. It needs firm ground under it, till it hovers (its skill tree), and this is too soft`, BOARD_NOTE[kind], fat ? 'Not on water' : 'Too soft here'); }
  return out.map(o => o.id === 'skate' ? { ...o, note: o.note.replace('take them off', 'get off').replace('Take them off', 'Get off') } : o);
}
