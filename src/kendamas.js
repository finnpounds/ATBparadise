// The kendamas there are to own besides your first (Finn, 2026-12-28, of a review of the hobby gear: "I like everything that I saw in that note"). They differ in LOOKS only, and all play
// the same: what a different one should feel like in the hand is Finn's to say. No drawing here: kenModel.js paints one from its look.
//
//   c the tama's paint, fade a second colour it goes over to at the top, wood the ken's (WOODS; maple if none), glow: it gives light of its own at night
//   tier as the bike parts' (GRADES in makers.js); where: who sells it: all of them the Kendama Depot, and 'turner' or 'paint' too; 'store' every corner store.
//   won: never sold. Wim hands it over (hobbyTown.js) for a line he thinks that much of.
import { tamaColour } from './bespoke.js';

export const WOODS = { beech: [1, 1, 1], cherry: [0.5, 0.24, 0.15], walnut: [0.16, 0.09, 0.065], rose: [0.85, 0.5, 0.42] };   // what the maple's own picture is multiplied by
export const KENS = {
  bare:   { name: 'Bare beech', c: 0xd8b98a, wood: 'beech', tier: 1, price: 5, where: ['turner', 'store'], note: 'No paint at all. It darkens where you hold it' },
  blue:   { name: 'One coat, blue', c: 0x2f7fd0, tier: 2, price: 8, where: ['paint', 'store'], note: 'One color, one coat, plenty of chips to come' },
  fade:   { name: 'Sticky fade', c: 0xf07a2a, fade: 0xffe04a, tier: 2, price: 9, where: ['paint'], note: 'Orange going to yellow' },
  cherry: { name: 'Cherry ken, green', c: 0x244a36, wood: 'cherry', tier: 3, price: 16, where: ['turner'], note: 'The ken turned from one piece of cherry' },
  second: { name: 'Second coat fade', c: 0x7a2fd0, fade: 0xff5aa8, wood: 'rose', tier: 3, price: 18, where: ['paint'], note: 'Purple to pink. They argue about it in the shop' },
  walnut: { name: 'Black walnut', c: 0x16181c, wood: 'walnut', tier: 4, price: 36, where: ['turner'], note: 'Dark all the way through. One a month, if the wood is good' },
  glow:   { name: 'The one that glows', c: 0xe8f7c0, fade: 0x8af0c0, glow: 0x3f8f6a, tier: 5, won: true, where: [], note: 'Wim gave it to you. He did not say why' },
};
export const WIN = 9;                                      // the card out of ten that has him reach under the chair

export const owned = s => (s.gear?.kens ?? []).filter(id => KENS[id]);
// The one in your hands: { c, fade, wood, glow }. Your first, or the one PDOX made you (bespoke.js), if you haven't picked another. The kendama mode's own colors (state.kenTama) come before both.
export const kenLook = s => !s.kenTama && owned(s).includes(s.gear?.ken) ? KENS[s.gear.ken] : { c: tamaColour(s) };
export function getKen(s, id) { const g = s.gear; g.kens = [...new Set([...(g.kens ?? []), id])]; g.ken = id; }
// A shop's shelf of them, as mainstreet.js's counters are: [{ name, note, price, give(state) }].
export const kenRack = (s, at) => Object.entries(KENS).filter(([id, k]) => !k.won && (at === 'depot' || k.where.includes(at)) && !owned(s).includes(id))
  .map(([id, k]) => ({ name: k.name, note: `${k.note} · plays like yours`, price: k.price, done: `${k.name}. In your hand from now on; the bag has your others.`, give: q => getKen(q, id) }));
// Big Cup's three counters, by the house (hobbyTowns.js CUPS k).
export const COUNTERS = {
  depot: { sign: 'Kendama Depot', say: 'All of them, on pegs, to try' },
  turner: { sign: 'Turned here', say: 'Mind the shavings' },
  paint: { sign: 'Second coat', say: 'That one is still wet' },
};
