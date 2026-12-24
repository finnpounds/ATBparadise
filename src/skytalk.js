// The day after a big night (bigsky.js): people ask whether you saw it, and the ones who slept through it are sore about it (Finn,
// 2026-12-24: "love that idea"). Who slept is the same all that day. Everyone brings it up with you once, two of them stand outside the
// co-op having it out (main.js skyPair), and the shops say it over the counter (shopkeep.js hello). No rendering.
import { lastNight } from './bigsky.js';

export const SLEPT = 0.4;                // how many of them were in bed
// The night in a sentence, and what to call it.
const NIGHT = {
  winter: ['Green and purple, all the way up', 'the lights'],
  summer: ['One shooting star after another', 'the shooting stars'],
  autumn: ['That moon came up as big as a barn', 'the moon'],
  spring: ['A comet, with a tail and everything', 'the comet'],
};
const LINES = {   // [did they see it][did you]: S the sentence, IT the name
  beside: ["That was you on the trail last night, wasn't it? I didn't want to say anything. S.", "You stopped as well. Good. I'd have thought I dreamed it."],
  saw: { saw: ["Did you see it last night? You did. S. I just stood there.", "I'm no use today. I was up half the night looking at IT.", "I got off the bike and couldn't tell you how long I stood there. S."],
    missed: ["You didn't see it? Oh, no. S. Sorry. I'll stop.", 'Did you see it last night? No? Ah. It was only all right.', 'Did you see it? S. Next time I ring everybody.'] },
  slept: { saw: ["Don't tell me. Everyone's told me. I was asleep by nine.", 'You saw it too? That makes all of you. I had earplugs in.', 'I slept right through it. The dog saw it. The dog.'],
    missed: ['You missed it too? Good. Not good. You know what I mean.', 'They keep telling me about IT. You missed it as well? Then we can be sore together.', "Did you see it? Me neither. Nobody knocked. You'd think somebody would knock."] },
};
// Outside the co-op: A was up, B was not. [who, words], by turns.
const PAIR = {
  saw: [
    [['A', "You saw it. Look at that face, B. That's somebody who saw it."], ['B', 'Everybody saw it. I was asleep by nine.'], ['A', 'S.'], ['B', "I know. You've told me four times."]],
    [['B', "Don't you start as well."], ['A', 'B slept through it.'], ['B', "One knock. That's all I ask of anybody."], ['A', 'I did knock.']],
    [['A', 'Did you see it? Say you saw it.'], ['B', "I had my phone off. It's meant to be good for you."], ['A', 'S.'], ['B', 'I feel terrible.']],
  ],
  missed: [
    [['A', 'Did you see it last night?'], ['B', "See? I'm not the only one."], ['A', 'S. And the pair of you missed it.'], ['B', "We're starting a club."]],
    [['A', 'Did you see it? S.'], ['B', 'Look at that face. Missed it too.'], ['A', 'I stood out there an hour on my own.'], ['B', 'You could have knocked.']],
  ],
};
const roll = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (Math.imul(h, 2246822519) >>> 0) / 4294967296; };
const fill = (line, L) => line.replace(/\bIT\b/g, NIGHT[L.kind][1]).replace(/\bS\b/g, NIGHT[L.kind][0]);
const one = (list, s) => list[Math.floor(roll(s) * list.length)];
const you = L => L.saw ? 'saw' : 'missed';

// Whether this one was in bed. Nobody who stood looking up beside you was.
export const slept = (L, id) => !L.beside.includes(id) && roll(`${id} slept ${L.n}`) < SLEPT;
// What they say of last night, or null where there is nothing to say of it. id: a rider's, or a shop's.
export function ofLastNight(state, n, id) {
  const L = lastNight(state, n);
  if (!L) return null;
  return fill(one(L.beside.includes(id) ? LINES.beside : LINES[slept(L, id) ? 'slept' : 'saw'][you(L)], `${id} says ${L.n}`), L);
}
// The same, once from each of them.
export function bringUp(state, n, id) {
  const L = lastNight(state, n);
  if (!L || L.told.includes(id)) return null;
  L.told.push(id);
  return ofLastNight(state, n, id);
}
// The two outside the co-op, or null: [[name, words], ...]. a was up, b was not.
export function pairSays(state, n, a, b) {
  const L = lastNight(state, n);
  return L && one(PAIR[you(L)], `pair ${L.n}`).map(([who, w]) => [who === 'A' ? a : b, fill(w.replace(/\bB\b/g, b), L)]);
}
// Where they stand: clear of the door, the stand and where a group ride gathers. [a, b, a's bike, b's bike], each [x, z], or null.
export function pairSpot(world) {
  const W = world.WORKSHOPS[0], [fx, fz] = W.face, at = (out, side) => [W.door[0] + fx * out - fz * side, W.door[1] + fz * out + fx * side];
  for (const s of [-6, 6, -8, 8]) for (const out of [4, 5.5]) {
    const all = [at(out, s - 0.8), at(out, s + 0.8), at(out - 1.1, s - 1.4), at(out - 1.1, s + 1.4)];
    if (all.every(p => !world.blocked(...p) && world.surfaceAt(...p) !== 'water')) return all;
  }
  return null;
}
