// Smoke tricks (Finn, 2026-12-24: "it's like sick when the character does like blows little O's or does smoke tricks. Like, when does
// that happen? Is there a button for that?"). While a drag is held (L3, N), □ or R goes through them, the one done last first; letting go
// of the drag blows it. No rendering: smoke.js draws them, activities.js has you do them. The names on the meter and in the settings.
export const SMOKE_TRICKS = [
  { id: 'rings', name: 'Little O’s', note: 'One for each drag you held, up to five' },
  { id: 'hoop', name: 'The big O', note: 'It hangs in the air: throw a disc through it' },
  { id: 'double', name: 'O through an O', note: 'A slow one, and a quick little one through the middle' },
  { id: 'ghost', name: 'The ghost', note: 'Out it comes, and back in it goes' },
  { id: 'french', name: 'French inhale', note: 'Out of the mouth and up the nose' },
  { id: 'dragon', name: 'The dragon', note: 'Nose and both corners of the mouth at once' },
];
export const trickOf = id => SMOKE_TRICKS.find(t => t.id === id) ?? null;
const book = state => { const b = state.smokeTricks ??= {}; b.done ??= {}; return b; };
export const tricksDone = state => SMOKE_TRICKS.filter(t => book(state).done[t.id]).length;

export function createPicker(state) {
  let was = false, mine = false, held = false, turn = -1;
  // What the presses go through: the one done last, then the rest in order, then none again.
  const round = () => { const i = Math.max(0, SMOKE_TRICKS.findIndex(t => t.id === book(state).last)); return [...SMOKE_TRICKS.slice(i), ...SMOKE_TRICKS.slice(0, i)]; };
  let order = round();
  const P = {
    // The button, each frame, and whether a drag is held. True while the button is this one's: pressed during a drag, till it is let go,
    // so it is never also the bag, or the pedals' stand.
    step(down, drag) {
      if (drag && !held) { turn = -1; order = round(); }
      held = drag;
      if (down && !was && drag) { mine = true; P.next(); }
      if (!down) mine = false;
      was = down;
      return mine;
    },
    next() { turn = turn + 1 >= order.length ? -1 : turn + 1; },
    get pick() { return turn < 0 ? null : order[turn].id; },
    // The drag is let go: the trick picked, or null. first: never done before.
    blow() {
      const id = P.pick;
      turn = -1;
      if (!id) return null;
      const b = book(state), first = !b.done[id];
      b.done[id] = (b.done[id] || 0) + 1; b.last = id;
      return { id, first };
    },
  };
  return P;
}
