// What you find: guns of a better make, and shields. Numbers only; loot.js puts them in the world. You wear one make a gun, and one shield; the rest go in the bag (bag.js is its screen).
import { clamp } from './planet.js';
import { GUN, RACK } from './guns.js';
import { buff } from './classes.js';

export const QUALITY = [{ name: 'Plain', tint: 0xf4efe6, k: 1 }, { name: 'Good', tint: 0x7be05a, k: 1.7 }, { name: 'Rare', tint: 0x58b4ff, k: 2.6 }, { name: 'Royal', tint: 0xc07bff, k: 3.7 }, { name: 'Storied', tint: 0xff9a2e, k: 5 }];
export const ELEMENT = { burn: ['Burns', 0xff7a3c], shock: ['Shocks', 0x8ff0ff], frost: ['Freezes', 0xa9d8ff] };
// What only a storied one does.
export const STORY = { boom: ['Confetti', 'Whatever it scraps blows up'], leech: ['Borrower', 'A little of every hit comes back to you as health'], echo: ['Parrot', 'Every fourth hit is said again, harder'], gold: ['Taxman', 'Robots scrapped with it drop twice the embers'], chain: ['Gossip', 'Every crit jumps to three more robots'] };
export const SHIELDS = { nova: ['Huff', 'When it breaks, it goes off'], quick: ['Early Riser', 'Starts to fill in half the time'], spike: ['Hedgehog', 'Whoever touches you is hurt for it'], feed: ['Lunchbox', 'Scrapping a robot fills some of it'] };
const MAKES = ['Ossel', 'Vant', 'Quorum', 'Joint', 'Lost Property'], rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)];
export const worn = { guns: {}, shield: null }, of = n => worn.guns[n] ?? NOTHING, NOTHING = { dmg: 0, rate: 0, crit: 0 };
export function rollQuality(luck = 1, least = 0) { const r = Math.random() / luck; return Math.max(least, r < 0.02 ? 4 : r < 0.085 ? 3 : r < 0.25 ? 2 : r < 0.58 ? 1 : 0); }
// level: yours. shield: true, false, or left to chance.
export function roll(level, q = rollQuality(buff.luck), shield = Math.random() < 0.24, n = one(RACK)) {
  const Q = QUALITY[q], lv = 1 + 0.07 * (level - 1);
  if (shield) { const sp = q === 4 ? one(Object.keys(SHIELDS)) : null; return { shield: true, q, level, cap: Math.round((22 + 11 * Q.k) * lv * rnd(0.9, 1.12) / 5) * 5, wait: +(rnd(3.4, 4.2) - 0.25 * Q.k).toFixed(1), sp, name: sp ? SHIELDS[sp][0] : `${one(MAKES)} shield` }; }
  // Each leans to one of three: hits, speed, or crits.
  const lean = Math.floor(Math.random() * 3), b = (i, x) => +(x * Q.k * lv * (i === lean ? rnd(1.3, 1.7) : rnd(0.25, 0.7))).toFixed(2), sp = q === 4 ? one(Object.keys(STORY)) : null;
  return { n, q, level, dmg: b(0, 0.07), rate: Math.min(0.7, b(1, 0.045)), crit: b(2, 0.1), el: q > 1 && Math.random() < 0.3 + 0.17 * q || q > 1 && n === 13 ? one(Object.keys(ELEMENT)) : null, sp, name: sp ? `${STORY[sp][0]} ${GUN[n].name}` : `${one(MAKES)} ${GUN[n].name}` };
}
// What a gun does in real numbers, at level L of its own (the shops), with everything you have learnt: how hard one round hits, how many go at a pull, pulls a second, and what a crit is worth. Full charge for those that charge.
// A new gun with more than one round a pull, or that gets harder or faster with its level, needs a line here.
const ROUNDS = { 0: [1, 2, 3], 1: [12, 18, 36], 3: [12, 18, 28], 9: [3, 3, 5], 10: [2, 3, 3], 15: [1, 2, 2], 16: [1, 1, 2] }, HARDER = { 2: [4.4, 4.4, 4.4], 3: [1, 1.1, 1.2], 5: [1, 1.2, 1.4], 8: [2.75, 2.75, 2.75], 12: [1, 1.35, 1.35], 15: [1.7, 1.7, 1.7] }, GAPS = { 0: [0.7, 0.7, 0.7], 13: [1, 0.714, 0.714], 14: [1, 0.67, 0.67] }, CHARGE = { 2: [0.85, 0.45, 0.45], 8: [0.75, 0.42, 0.42] };
export function facts(g, L = 1, power = 1) { const G = GUN[g.n], of = (t, none) => t[g.n]?.[L - 1] ?? none, hit = G.dmg * of(HARDER, 1) * (1 + g.dmg) * power * buff.power, rounds = of(ROUNDS, 1), rate = 1 / (G.gap * of(GAPS, 1) / ((1 + g.rate) * buff.rate * (g.n === 14 ? buff.charge : 1)) + of(CHARGE, 0) / buff.charge); return { hit, rounds, rate, crit: 1.5 * (1 + buff.crit + g.crit), all: hit * rounds * rate }; }
export const score = g => !g ? 0 : g.shield ? g.cap * (1.5 - g.wait * 0.1) * (g.sp ? 1.3 : 1) : (1 + g.dmg) * (1 + g.rate) * (1 + 0.35 * g.crit) * (g.el ? 1.15 : 1) * (g.sp ? 1.3 : 1);
export const worth = g => Math.round((8 + 9 * QUALITY[g.q].k) * (1 + 0.06 * (g.level - 1))), cost = g => Math.round(worth(g) * 6.5 / 5) * 5;
export const current = g => (g.shield ? worn.shield : worn.guns[g.n]) ?? null;
// What you have found and do not wear, oldest first. g.keep: never scrapped by mistake; g.fresh: not looked at yet.
export const ROOM = 30, bag = [];
// What becomes of a find when you take it: 'wear' it, 'swap' it for what you wear, into the 'bag', or the bag is 'full'.
export const fate = g => !current(g) ? 'wear' : bag.length >= ROOM ? 'full' : score(g) > score(current(g)) ? 'swap' : 'bag';
// Puts it on. The one before it takes its place in the bag.
export function wear(g) { const was = current(g), i = bag.indexOf(g); delete g.fresh; if (g.shield) worn.shield = g; else worn.guns[g.n] = g; if (i >= 0) bag.splice(i, 1, ...(was ? [was] : [])); else if (was) bag.push(was); return was; }
// Takes them out of the bag for good; returns what they are worth.
export function scrap(list) { let n = 0; for (const g of list) { const i = bag.indexOf(g); if (i >= 0) { bag.splice(i, 1); n += worth(g); } } return n; }
// What a shop gives for one, and what Sixpence allows for it against something on the rug.
export const sells = g => worth(g) * 2, trades = g => Math.round(worth(g) * 3.5 / 5) * 5;
// The best of all you have, on. Returns how many changed.
export const betters = () => { const top = new Map(); for (const g of bag) { const k = g.shield ? 'shield' : g.n, t = top.get(k) ?? current(g); if (!t || score(g) > score(t)) top.set(k, g); } return [...top.values()]; };
// No better than what you wear. Storied ones and the ones you said to keep are never called that.
export const spare = () => bag.filter(g => !g.keep && g.q < 4 && current(g) && score(g) <= score(current(g)));
const pc = v => `+${Math.round(v * 100)}%`;
// Its lines, each with whether it is better or worse than what you wear: [text, better: 1, 0 or -1]
export function lines(g, was = current(g)) {
  if (g.shield) return [[`${g.cap} shield`, Math.sign(g.cap - (was?.cap ?? 0))], [`fills after ${g.wait} s`, was ? Math.sign(was.wait - g.wait) : 1], ...(g.sp ? [[SHIELDS[g.sp][1], 1]] : [])];
  const L = [['harder', g.dmg, was?.dmg], ['faster', g.rate, was?.rate], ['crits', g.crit, was?.crit]].filter(([, v]) => v >= 0.01).map(([t, v, w = 0]) => [`${pc(v)} ${t}`, Math.abs(v - w) < 0.005 ? 0 : Math.sign(v - w)]); if (g.el) L.push([ELEMENT[g.el][0], 1]); if (g.sp) L.push([STORY[g.sp][1], 1]); return L;
}
// From a save: only what still makes sense.
export function unpack(s) { const ok = g => g && typeof g === 'object' && QUALITY[g.q] && typeof g.name === 'string' && Number.isFinite(g.level), gun = (g, n) => ok(g) && GUN[n] && !GUN[n].gone && [g.dmg, g.rate, g.crit].every(Number.isFinite), shield = g => ok(g) && Number.isFinite(g.cap) && Number.isFinite(g.wait); worn.guns = {}; for (const [n, g] of Object.entries(s?.guns ?? {})) if (gun(g, n)) worn.guns[n] = { ...g, n: +n, rate: clamp(g.rate, 0, 0.7) }; worn.shield = shield(s?.shield) ? s.shield : null;
  bag.length = 0; for (const g of Array.isArray(s?.bag) ? s.bag : []) if (bag.length < ROOM && (g?.shield ? shield(g) : gun(g, g?.n))) bag.push(g.shield ? g : { ...g, rate: clamp(g.rate, 0, 0.7) }); }
