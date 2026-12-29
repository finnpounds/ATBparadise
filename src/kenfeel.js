// How the kendama feels in the air (Finn, 2026-12-29, of taps and of "space in the juggles to do all the tricks"): the dials on its card while you play (feelcard.js, the same card as the bike's), and the line
// that says how they are set. Each is a share of how it came (tune() in kendama.js), so with every one at 100% nothing differs. No rendering.

// [id, name, least, most, what it does, the group it starts].
const FEELS = [
  ['room', 'Room in the juggles', 0.7, 1.6, 'How long things hang in a juggle or a swap: time to tap, wait or change grip.', 'Juggles'],
  ['late', 'Late taps', 0.5, 2, 'Higher: a tap can still be pressed closer to the catch.'],
  ['flip', 'Time a kenflip takes', 0.7, 1.5, 'Lower spins faster.'],
  ['into', 'Where the cup is hit', 0, 1.8, '0% is the middle of the base cup, 140% its rim, 180% the corner.', 'Taps'],
  ['past', 'How far past flat', 0, 1.6, 'How far the ken has tipped over when it is tapped.'],
  ['taps', 'Time between taps', 0.7, 1.8, 'Higher is slower, and each tap goes up further.'],
  ['first', 'Time up to the first tap', 0.7, 1.6, 'Out of a swing or a pull up.'],
];
const PLAIN = Object.fromEntries(FEELS.map(([id]) => [id, 1])), KEY = 'kenFeel';
const dialsOf = settings => Object.fromEntries(FEELS.map(([id, , least, most]) => { const v = settings?.[KEY]?.[id]; return [id, Number.isFinite(v) ? Math.max(least, Math.min(most, v)) : 1]; }));
// What feelcard.js needs to be this card and not the bike's.
export const KEN_CARD = { id: 'kencard', key: KEY, FEELS, PLAIN, dialsOf, feelOf: dialsOf, step: 0.05, words: { with: 'Playing with', back: 'Create, or \\, brings this back.', pad: 'D-pad ↑ ↓ picks, ← → changes. Create puts this away.', keys: '[ ] picks, - = changes, or drag. \\ puts this away.' } };
// One line that says it all, to paste into a message.
export function kenFeelLine(settings) {
  const d = dialsOf(settings), set = FEELS.filter(([id]) => d[id] !== 1);
  return set.length ? `My kendama feel: ${set.map(([id, name]) => `${name} ${Math.round(d[id] * 100)}%`).join(', ')}. The rest at 100%.` : 'My kendama feel: everything at 100%, as it came.';
}
