// Saves of Story mode from before its new shape (Finn, 2026-12-29: "I want it to be a bit simpler ... old chainstay opens up halfway through high flange, and then big ring opens up halfway through the old chainstay missions";
// docs/story-islands.md, "The new shape"): the parts that are gone, or have moved (three chapters of the book are in the order again, but later in it), and where that leaves you. A step is kept only where its part is. Rules only, and nothing imported: maps.js asks before there is a page.
export const SHAPE = 3;
export const MOVED = { home: 'bridge', soup: 'bridge', eve: 'bridge', again: 'slope', asked: 'slope', white: 'slope', real: 'mild', dry: 'mild', hole: 'mild', april: 'mild', may: 'fair', twice: 'fair', hub: 'fair', flat: 'low', halt: 'low' };
const SPLIT = ['ball', 'storm', 'before', 'best', 'close', 'home', 'lift', 'down', 'after'];      // what was the second half of `fair` is `ball`
const to = q => q.part === 'fair' && SPLIT.includes(q.step) ? { part: 'ball', step: q.step } : MOVED[q.part] ? { part: MOVED[q.part], step: undefined } : { part: q.part, step: q.step };
// 3 (2026-12-29): the rain on The Big Ring is a part of its own, with the town in the sky before it. Who was in the rain already stays in it.
const RAIN = { rain: 'drop', after: 'after' }, wet = q => q.part === 'winds' && RAIN[q.step] ? { part: 'wet', step: RAIN[q.step] } : { part: q.part, step: q.step };
// (2026-12-31: how the rain goes was put in before `wet.after`. Who was there already is shown it once: `ebb` is noted as it is played.)
const dried = s => s.part === 'wet' && s.step === 'after' && s.notes && !s.notes.ebb ? { ...s, step: 'ebb' } : s;
export const reshaped = s => { if (!s?.part) return s; if (s.shape === SHAPE) return dried(s); const go = q => wet(s.shape === 2 ? q : to(q)); return { ...s, ...go(s), ...(s.far && { far: go(s.far) }), shape: SHAPE }; };
