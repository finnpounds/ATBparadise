// Dee lends you a kendama, at the top of the little lift, ahead of the race down (sides.js record). SHUT until Finn is happy with how the kendama feels: "waits" on the page he agreed to (docs/story-arc.md, "Dee's kendama").
// To open it: OPEN = false, and see that check.mjs is still in order. The words are DEE.ken in words.js.
import { getKen } from '../kendamas.js';
import { hasKendama } from '../yours.js';
import { note, noted } from './kit.js';
import { DEE } from './words.js';

export const OPEN = false, WHICH = 'blue';          // one coat, plenty of chips: a spare
// F: Dee. spot(): where they stand while they can be spoken to. chat(F, lines), keep(), list(title, note): sides.js.
export function* lendKen(D, F, { spot, chat, keep, far, list }) {
  const { S, state, sound } = D, W = DEE.ken, some = () => (state.kendama ?? 0) > 0;
  if (!OPEN || noted('ken')) return;
  if (!noted('kenTold')) {
    list(W.title, W.note);
    yield* D.taken(spot, W.take, 3.4); const had = hasKendama(state); yield* chat(F, some() ? W.known : had ? W.has : W.hello);
    if (!had) { getKen(state, WHICH); sound.pickup(); } note(some() ? 'ken' : 'kenTold', had ? 'own' : 'lent'); keep(); if (some()) return; S.say(had ? W.go : W.how, 6);
  }
  // Nothing waits for it: the race is there meanwhile, and they only say so if you are still about.
  S.par((function* () { while (!some()) yield; note('ken'); keep(); yield* S.wait(1.6); if (far(F.want.x, F.want.z) < 25) yield* chat(F, noted('kenTold') === 'own' ? W.done.filter((w, i) => i !== 1) : W.done); })());
}
