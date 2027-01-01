// The sizes rims and tires are sold in (Finn, 2027-01-01: "different shops should have them in like different sizes, you know. So you should be able to select it and like look through what sizes they got").
// A rim or a tire is made in up to four wheel sizes (rims: `sizes`, tires: the keys of `fit`, with the width each is sold as). A shop has some of them, and the one you buy is the one you have:
// state.sized['slot|id'] = the wheel sizes your copies are in. No entry means any size, so what was yours before this, what you find and what is swapped or posted to you go on whatever they went on before.
// That is also the way any place that doesn't ask fails: it lets you fit it. No rendering; the shops' dice are untouched, as these are of their own.
import { PARTS, wheelOf, why } from './catalogue.js';

export const SIZED = ['rims', 'tyres'];
const ORDER = ['20', '26', '650b', '700c'], NAME = { 20: '20"', 26: '26"' };
export const sizeName = w => NAME[w] ?? w;
const partOf = (slot, id) => PARTS[slot].find(p => p.id === id), key = (slot, id) => `${slot}|${id}`;
// Every size a part is made in, smallest first, and how one is written: a tire as it is sold (26 × 2.1), a rim by its wheel.
export const comesIn = (slot, p) => !SIZED.includes(slot) ? [] : ORDER.filter(w => slot === 'tyres' ? w in p.fit : p.sizes.includes(w));
export const sizeWord = (slot, p, w) => slot === 'tyres' ? p.fit[w][0] : sizeName(w);

// ---- What a shop has ----
const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; };
// The sizes an offer { key, slot, id } comes in at the shop of this name. What is always in stock, got in for your bike or made to order comes in all; one lying loose (one: a bin, a second) in one. For the rest each shop
// leans to one wheel size, which it nearly always has (LEAN), and has each other about half the time (HALF); never none. o.want: a size it must have, for the whole bike on a shop's floor. The shares are guesses.
const LEAN = 0.9, HALF = 0.45;
export function sizesAt(o, shop, one = false) {
  const p = partOf(o.slot, o.id), all = comesIn(o.slot, p);
  if (all.length < 2 || o.always || o.gotIn) return all;
  const most = all[Math.floor(hash(`${o.key}|any`) * all.length)];
  if (one) return [most];
  const lean = ORDER[1 + Math.floor(hash(shop) * 3)], some = all.filter(w => w === o.want || hash(`${o.key}|${w}`) < (w === lean ? LEAN : HALF));
  return some.length ? some : [most];
}

// ---- What you have ----
const copies = (state, slot, id) => id in (state.owned[slot] ?? {}) || (state.dupes ?? []).some(([s, q]) => s === slot && q === id) || id in (state.bin?.[slot] ?? {})
  || [...(state.garage ?? []), ...(state.wheelsets ?? [])].some(b => b.parts.some(([s, q]) => s === slot && q === id));
// A copy is about to come to you, in one size, or (none given) in whatever size you need. Called before it is counted as yours.
export function arrives(state, slot, id, size) {
  if (!SIZED.includes(slot)) return;
  const k = key(slot, id), had = copies(state, slot, id), was = state.sized?.[k];
  if (!size) { if (was) delete state.sized[k]; }
  else if (!had) (state.sized ??= {})[k] = [size];
  else if (was && !was.includes(size)) was.push(size);
}
// The sizes yours is in, or null for any.
export const sizedAs = (state, slot, id) => !state.free && SIZED.includes(slot) && state.sized?.[key(slot, id)] || null;
// Why yours won't go on a bike with this wheel, or ''.
export function wrongSize(state, slot, id, wheel) {
  const mine = sizedAs(state, slot, id);
  return !mine || mine.includes(wheel) ? '' : `yours is ${mine.map(w => sizeWord(slot, partOf(slot, id), w)).join(' and ')}, and this bike takes ${sizeName(wheel)}`;
}
export const wheelFor = build => wheelOf(partOf('frame', build.frame), build);
// The first of your own rims and tires on a build that is the wrong size for it: [slot, why], or null. off: places with nothing on them.
export function misSized(state, build, off = []) {
  for (const s of SIZED) if (!off.includes(s)) { const no = wrongSize(state, s, build[s], wheelFor(build)); if (no) return [s, no]; }
  return null;
}
// A build with any of your rims and tires that are the wrong size for it changed for others of yours that are right, as far as you have them (misSized says what is left).
export function reSized(state, build) {
  const wheel = wheelFor(build), b = { ...build };
  for (const s of SIZED) if (wrongSize(state, s, b[s], wheel)) b[s] = PARTS[s].find(p => p.id in state.owned[s] && !wrongSize(state, s, p.id, wheel) && !why(s, p, b))?.id ?? b[s];
  return b;
}
// Whatever is on a bike of yours is the size it takes: so a part that got there some way that never asked can come off and go back on.
export function settleSizes(state) {
  if (!state.sized) return;
  const on = (b, has) => { for (const s of SIZED) { const mine = has(s) && state.sized[key(s, b.build[s])], w = wheelFor(b.build); if (mine && !mine.includes(w)) mine.push(w); } };
  on(state, s => !(state.off ?? []).includes(s));
  for (const b of state.garage ?? []) on(b, s => b.parts.some(([t, id]) => t === s && id === b.build[s]));
}
