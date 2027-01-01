// What a maker's shed (trade.js) makes, sells and spoils (Finn, 2026-12-28: "the actual bike factories in the game"; the list Finn said yes to: "you see a part being made, a bin of seconds by the door, now and then one
// with your name on it, and the maker's lore in a line or two at the place"). No rendering; the shed's counter is workshop.js, its machines tradeMesh.js, who works there trading.js. docs/trade.md.
import { PARTS, TWIN, coloursOf } from './catalogue.js';
import { kept } from './resting.js';
import { WORKSHOPS } from './world.js';
import { MAKERS } from './makers.js';
import { charge, dice, restock, had } from './economy.js';

// Dottie's eleven colors.
export const DYES = [['persimmon', 0xe8642c], ['butter', 0xf0c648], ['pickle', 0x7d9b3a], ['spruce', 0x2f6b4f], ['lake', 0x2f8fa3], ['ink', 0x2c4c8c], ['plum', 0x7a4a86], ['beet', 0xb03a62], ['rose', 0xe39aa0], ['toast', 0x9a6a44], ['plain', 0xc9cdd0]].map(([name, color]) => ({ name, color }));

// Each shed: who is in it, what they say, and what happens to a thing being made, in order.
export const SHEDS = {
  dottie: { who: 'Dottie', steps: ['on the lathe', 'on the mill', 'on the wheel', 'in the dye', 'on the line to dry'],
    says: ['I wanted a brake that didn’t howl. Nobody sold one. So.', 'Eleven colors. There was a twelfth. We don’t discuss the twelfth.', 'It was a boathouse. The boats left, the light stayed.', 'You can hear when a part’s right. It goes quiet.', 'People ask which color’s fastest. Pickle.'] },
  birchall: { who: 'Orla', steps: ['in to soak', 'in the press', 'under the hammer', 'stiff as a board'], turns: 1,
    says: ['It hurts for four hundred miles. Then it knows you.', 'There hasn’t been a Mr. Birchall since 1901. We kept the ampersand.', 'The hides go out in the wind. The wind’s free.', 'My grandmother’s is on its ninth bike.', 'Don’t leave it out in the rain. You will. Come back after.'] },
  whetstone: { who: 'Al', steps: ['out of the fire', 'on the coarse wheel', 'on the fine wheel', 'on the wheel nobody else touches', 'done'], turns: 3,
    says: ['See your face in it? That’s the inspection.', 'I took a vacation once. You can tell which ones.', 'It was a button mill. Then buttons got cheap.', 'Somebody asked for matte. I went for a walk.'] },
  apiary: { who: 'Bertil', steps: ['on the little lathe', 'spun, and listened to', 'in its cell', 'done'], turns: 1,
    says: ['Hear that? That’s a good one. That one’s a bee.', 'The queen’s from 1978. The headset, not the bee.', 'Tighten it till it stops complaining. Then back a quarter.', 'They were here first. We asked.'] },
  littletemple: { who: 'Kiku', steps: ['in the sand', 'bronze, about two thousand degrees', 'left alone', 'struck once'], turns: 2,
    says: ['Wait. ... There. It’s finished.', 'Ring it before the corner. Not at the person.', 'One note. The rest is you, listening.', 'Small ones are harder. Most things.'] },
  grumble: { who: 'Magda', steps: ['cut', 'in the jig', 'welded', 'painted whatever was on sale', 'out the door'], turns: 3,
    says: ['Yes, that tire fits.', 'It’s heavy because it’s still here.', 'Somebody dropped one off the roof. The driveway lost.', 'We don’t do light. There are places for that.'] },
  kitamori: { who: 'Osamu', steps: ['pressed', 'pressed again', 'cut', 'counted', 'counted again'], turns: 2,
    says: ['It clicks. That’s all we ever wanted.', 'The first lathe’s outside. It still works. So do I.', 'Nobody writes to us when it works. So, no letters.', 'The rice is better than the derailleurs. Don’t tell anyone.'] },
};
const shedOf = shop => { const W = WORKSHOPS[shop]; return W?.kind === 'maker' ? { ...SHEDS[W.by], maker: MAKERS[W.by], by: W.by } : null; };
export const madeIn = shedOf;
const ALL = {};                                              // each maker's parts: [[slot, part]]
const parts = by => ALL[by] ??= Object.keys(PARTS).filter(s => !TWIN[s] && s !== 'paint' && s !== 'drivetrain').flatMap(s => PARTS[s].filter(p => p.by === by && !p.base && !p.custom && !p.bling && kept(p)).map(p => [s, p]));

// A maker of nearly everything has some of it in at a time: thirty, others the next delivery.
const today = (by, shop, state) => { const all = parts(by); if (all.length <= 40) return all; const roll = dice(shop * 311 + restock(state) * 2857 + 7); return all.map(q => [roll(), q]).sort((a, b) => a[0] - b[0]).slice(0, 30).map(q => q[1]).sort((a, b) => a[0].localeCompare(b[0])); };

// The colors a maker dyes its parts, and the three it is doing this delivery: every dyed part is out in those as well as its first, so a set can match.
export const dyesOf = by => { const out = new Map(); for (const [s, p] of parts(by)) for (const q of coloursOf(s, p)) if (q.base && q.color != null && !out.has(q.finish)) out.set(q.finish, q.color); return out; };
const inColour = (slot, p, finish) => coloursOf(slot, p).find(q => q.finish === finish);
export function dipped(shop, state) {
  const S = shedOf(shop), all = S ? [...dyesOf(S.by).keys()] : [], roll = dice(shop * 431 + restock(state) * 3511 + 19), out = [];
  while (all.length && out.length < 3) out.push(...all.splice(Math.floor(roll() * all.length), 1));
  return out;
}

// On the shelf behind the counter: all of what they make that you don't have, new.
export function madeHere(shop, state) {
  const S = shedOf(shop); if (!S) return [];
  const run = dipped(shop, state);
  return today(S.by, shop, state).flatMap(([s, p]) => [p, ...run.map(f => inColour(s, p, f)).filter(q => q?.base)].map(q => [s, q])).filter(([s, p]) => !(p.id in state.owned[s])).map(([slot, p]) => ({ key: `made-${shop}-${slot}-${p.id}`, slot, id: p.id, condition: 1, price: charge(shop, slot, 1, undefined, p.id) })).filter(o => !state.bought.includes(o.key));
}
// The bin by the door: as good as new but for one thing, at under half. Four a delivery.
export const FLAWS = ['A scratch. You’d have done it by Friday.', 'Finished on a humid day.', 'The name’s on upside down.', 'Stamped L. It’s an R.', 'Fell off the bench. Once.', 'Two shades of the same color.', 'Four grams over the brochure.', 'Went in the lake. Came out of the lake.', 'Somebody sneezed.', 'Perfect. It’s only here because the others were lonely.'];
export function seconds(shop, state) {
  const S = shedOf(shop); if (!S) return [];
  const roll = dice(shop * 827 + restock(state) * 4463 + 41), pool = parts(S.by), out = [];
  for (let tries = 0; out.length < Math.min(4, pool.length) && tries < 40; tries++) {
    const [slot, p] = pool[Math.floor(roll() * pool.length)], key = `${restock(state)}-${shop}-second-${slot}-${p.id}`; if (out.some(o => o.key === key)) continue;
    const condition = Math.round((0.72 + roll() * 0.2) * 100) / 100, left = FLAWS.filter(f => !out.some(o => o.flaw === f)), flaw = left[Math.floor(roll() * left.length)];
    out.push({ key, slot, id: p.id, condition, flaw, price: Math.max(1, Math.round(charge(shop, slot, condition, 0.45, p.id))) });
  }
  return out.filter(o => !state.bought.includes(o.key));
}
// Every third delivery there is one in the bin with your name on it: they made one too many and thought of you. Free.
export function tagged(shop, state) {
  const S = shedOf(shop), n = restock(state), key = `${n}-${shop}-tagged`; if (!S || (n + shop) % 3 || state.bought.includes(key)) return null;
  const pool = parts(S.by).filter(([s, p]) => !had(state, s, p.id)), roll = dice(shop * 59 + n * 7121 + 3); if (!pool.length) return null;
  const [slot, p] = pool[Math.floor(roll() * pool.length)];
  return { key, slot, id: p.id, condition: 1, price: 0 };
}
// Have one made: any of what they make, in any color they do it in (finish; what doesn't come in that one is in its first), while you watch, with your initials under it. Half as much again.
export const orders = (shop, state, finish = null) => { const S = shedOf(shop); return S ? today(S.by, shop, state).map(([slot, p]) => [slot, finish && inColour(slot, p, finish) || p]).map(([slot, p]) => ({ key: `order-${shop}-${slot}-${p.id}`, slot, id: p.id, condition: 1, price: Math.round(charge(shop, slot, 1, undefined, p.id) * 1.5) })) : []; };
// What is remembered of a part that was made for you, or was a second: state.made['slot|id'] = words. Goes with the rider (saves.js).
export const mark = (state, slot, id, words) => { (state.made ??= {})[`${slot}|${id}`] = words; };
export const markOf = (state, slot, id) => state.made?.[`${slot}|${id}`] ?? null;
