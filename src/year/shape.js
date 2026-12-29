// Saves of Story mode from before its new shape (Finn, 2026-12-29: "I want it to be a bit simpler ... old chainstay opens up halfway through high flange, and then big ring opens up halfway through the old chainstay missions";
// docs/story-islands.md, "The new shape"): the parts that are gone, or have moved (three chapters of the book are in the order again, but later in it), and where that leaves you. A step is kept only where its part is. Rules only, and nothing imported: maps.js asks before there is a page.
export const SHAPE = 2;
export const MOVED = { home: 'bridge', soup: 'bridge', eve: 'bridge', again: 'slope', asked: 'slope', white: 'slope', real: 'mild', dry: 'mild', hole: 'mild', april: 'mild', may: 'fair', twice: 'fair', hub: 'fair', flat: 'low', halt: 'low' };
const SPLIT = ['ball', 'storm', 'before', 'home', 'lift', 'down', 'after'];      // what was the second half of `fair` is `ball`
const to = q => q.part === 'fair' && SPLIT.includes(q.step) ? { part: 'ball', step: q.step } : MOVED[q.part] ? { part: MOVED[q.part], step: undefined } : { part: q.part, step: q.step };
export const reshaped = s => !s?.part || s.shape === SHAPE ? s : { ...s, ...to(s), ...(s.far && { far: to(s.far) }), shape: SHAPE };
