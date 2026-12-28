// What a pot of coffee is made with (Finn, 2026-12-28, of a drawn review of the coffee and camping gear that had this in it, "Continue just like cooking"): the beans, a hand mill
// and the mug it goes in. Plain rules, no drawing (brewing.js and handheld.js draw them; the brewers are BREWERS in snacks.js). Every number is a guess.
//
// `state.beans` counts every pot in the bag, as it always has, so a save from before has house blend. `state.pantry.roasts` says how many of them are something else, `roast` which
// goes in next, `mill` the mill you own, `mugs` and `mug` the mugs you have and the one you use.
import { MAPS } from './maps.js';

// long: how long a cup lasts, against the house blend's. power: how much of the lift you get, against a coffee's usual 12%.
export const ROASTS = {
  house: { name: 'House blend', long: 1, power: 1, note: 'A bit of everything' },
  dark:  { name: 'Dark roast', long: 1.8, power: 0.7, price: 6, note: 'A smaller lift that lasts nearly twice as long. For a long day out' },
  light: { name: 'Light roast', long: 0.6, power: 1.6, price: 7, note: 'A big lift, soon gone. Have it at the bottom of a climb' },
  decaf: { name: 'Decaf', long: 0, power: 1, price: 5, note: 'No lift at all. Just the cup' },
};
export const ROAST_POTS = 3, ISLAND_PRICE = 9;
// Each island's own, sold only at its workshops that make coffee: 'from.<map id>'.
export const roastOf = id => ROASTS[id] ?? (id?.startsWith('from.') && MAPS[id.slice(5)] ? { name: `${MAPS[id.slice(5)].name} roast`, long: 1.25, power: 1.2, note: 'Roasted here, and sold nowhere else' } : ROASTS.house);
const P = state => state.pantry ??= {};
const special = state => Object.entries(P(state).roasts ?? {}).filter(([, n]) => n > 0);
// What is in the bag: [[id, pots]], the house blend first.
export function beansIn(state) {
  const rest = special(state), n = Math.max(0, (state.beans || 0) - rest.reduce((a, [, k]) => a + k, 0));
  return [...(n ? [['house', n]] : []), ...rest];
}
export const roastNext = state => { const all = beansIn(state); return all.some(([id]) => id === P(state).roast) ? P(state).roast : all[0]?.[0] ?? 'house'; };
export function addBeans(state, id, n = ROAST_POTS) {
  state.beans = (state.beans || 0) + n;
  if (id !== 'house') { const r = P(state).roasts ??= {}; r[id] = (r[id] || 0) + n; }
}
// A pot's worth out of the bag: { roast, long, power }, a fresh grind making it last longer.
export const FRESH = 1.25;
export function useBeans(state) {
  const id = roastNext(state), R = roastOf(id);
  state.beans = Math.max(0, (state.beans || 0) - 1);
  if (id !== 'house') P(state).roasts[id]--;
  return { roast: id, long: R.long * (P(state).mill ? FRESH : 1), power: R.power };
}

// A mill you turn by hand before each pot: takes, seconds of turning.
export const MILLS = {
  mill:  { name: 'Hand mill', takes: 3.4, turns: 12, price: 9, color: 0x3a3f46, knob: 0x1b1c1f, note: 'Grind each pot fresh: a quarter longer in the legs' },
  brass: { name: 'Brass hand mill', takes: 1.6, turns: 5, price: 72, color: 0xb98a3a, knob: 0x4a2a18, note: 'The same fresh grind in five turns. Somebody made it once and did not write down how' },
};
export const millOf = state => MILLS[state.pantry?.mill] ?? null;

// Mugs: a look, and nothing else. `cafe.<sign>` is a cafe's own, in a color made from its name.
export const MUGS = {
  plain:  { name: 'Plain mug', color: 0xe8e2d4 },
  enamel: { name: 'Enamel mug', color: 0x24506e, rim: 0xf1eee6, price: 4, note: 'Blue, with a white rim. It will chip, and look better' },
  ti:     { name: 'Titanium mug', color: 0x8f959c, rim: 0xb4bac0, price: 14, note: 'Weighs nothing. Burns your lip' },
  diner:  { name: 'Diner mug', color: 0xf3efe4, rim: 0x8c2f2a, thick: true, price: 5, note: 'Heavy, with a red line round it. Not strictly for sale' },
  kuksa:  { name: 'Carved birch cup', color: 0xb98652, rim: 0xd2a56e, note: 'Never sold. A friend made it' },
};
const CAFE = [0xb3472e, 0x2f6b5a, 0xe0a63a, 0x3b5c8a, 0x7a4a6a, 0xd98a78, 0x5a6b3a, 0x2f2f33];
export const CAFE_PRICE = 4;
export const mugLook = id => MUGS[id] ?? (id?.startsWith('cafe.') ? { name: `Mug from ${id.slice(5)}`, color: CAFE[[...id].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261) % CAFE.length], rim: 0xf6f1e4 } : MUGS.plain);
export const mugsOf = state => ['plain', ...(P(state).mugs ?? [])];
export const mugNow = state => mugsOf(state).includes(P(state).mug) ? P(state).mug : 'plain';
export function giveMug(state, id) { const m = P(state).mugs ??= []; if (m.includes(id)) return false; m.push(id); P(state).mug = id; return true; }
