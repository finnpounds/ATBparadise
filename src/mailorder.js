// Long Tail Parts, the parts shop on your phone (Finn, 2026-12-24: "or like order bike parts online and just like drink and smoke and chill"):
// what it has today, what it costs, and the post it comes in. No rendering: cell.js draws the shop, main.js counts the post on and hands the
// parcel over (`tick`). It sells a part at a time, used or new, and no better than a story game has reached (loot.js cut); dearer than the
// counter in town, as it comes to you. The list changes when every shop's shelf does (economy.js restock).
import { PARTS, colourway, title, why, slotFor } from './catalogue.js';
import { kept } from './resting.js';
import { dice, price, restock } from './economy.js';
import { clipless } from './apparel.js';
import { cut } from './loot.js';

export const POST_TIME = 240;        // seconds of playing until a parcel comes; a night's sleep brings it by morning. A guess, as the prices are
export const POSTAGE = 2, MARK = 1.15, MOST = 4;   // caps; over what the part is worth; parcels on their way at once
const SLOTS = ['saddle', 'bars', 'tyres', 'pedals', 'cranks', 'grips', 'stem', 'rearMech', 'brakes', 'cargo', 'bell', 'levers', 'rims', 'headset', 'frame'], SHOWN = 10;
const BLURB = {
  new: ['New in box. I sat on the box.', 'New. Never seen dirt. Show it some.', 'New old stock from my aunt’s loft.', 'Unused gift. We broke up.'],
  good: ['Ridden to the shops and back. Twice.', 'Good nick. One careful owner, one not.', 'Some shelf wear. It fell off the shelf.', 'Tested. By me. Going downhill.'],
  worn: ['Honest wear. It told me everything.', 'Patina included at no charge.', 'Was on my winter bike. All of them.', 'Works. Makes a noise. It’s a nice noise.'],
};
const post = state => state.mailorder ??= { on: [], got: 0 };

export function listing(state) {
  const roll = dice(restock(state) * 7477 + 4021), out = [], coming = post(state).on;
  const order = SLOTS.map(s => [roll(), s]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  for (const slot of order) {
    // The dice are rolled the same whatever you own, so buying one thing doesn't change the rest of the page.
    const all = PARTS[slot].filter(p => p.id !== 'none' && !p.base && !p.bling && !p.custom && kept(p) && !(slot === 'pedals' && clipless(p))), at = roll(), wear = roll(), shade = roll(), line = roll();
    const pool = cut(state, null, slot, all), part = pool[Math.floor(at * pool.length)];
    if (!part || out.length >= SHOWN) continue;
    const id = colourway(slot, part.id, shade * 97), condition = wear < 0.3 ? 1 : Math.round((0.45 + 0.5 * roll()) * 100) / 100, own = part.id in state.owned[slot] || id in state.owned[slot];
    if (own || coming.some(o => o.slot === slot && o.id === id)) continue;
    const p = PARTS[slot].find(q => q.id === id), kind = condition === 1 ? 'new' : condition > 0.7 ? 'good' : 'worn';
    out.push({ slot, id, condition, name: title(p), price: Math.max(1, Math.round(price(slot, condition, id) * MARK)) + POSTAGE, blurb: BLURB[kind][Math.floor(line * 4)], fits: why(slotFor(slot, id), p, state.build) });
  }
  return out;
}
// Order one: true, or why not.
export function order(state, item) {
  const P = post(state);
  if (P.on.length >= MOST) return `${MOST} parcels on the way already. Larry only has the one van.`;
  if (state.caps < item.price) return `${item.price} caps: you have ${state.caps}`;
  state.caps -= item.price;
  P.on.push({ slot: item.slot, id: item.id, condition: item.condition, left: POST_TIME });
  return true;
}
export const parcels = state => post(state).on.map(o => ({ ...o, name: title(PARTS[o.slot].find(p => p.id === o.id)), says: whereabouts(o.left) }));
export function whereabouts(left) {
  const u = 1 - left / POST_TIME;
  return u < 0.15 ? 'Larry is looking for a box' : u < 0.35 ? 'In a box' : u < 0.55 ? 'On the ferry. The box is seasick' : u < 0.75 ? 'At the sorting shed, being sorted' : u < 0.92 ? 'Out for delivery, by bike' : 'Nearly there. The dog is not helping';
}
// The time going by; what has come: [{ slot, id, condition, name }]. year is the save's calendar in months: a night slept through moves it on.
let was = null;
export function tick(state, dt) {
  const on = state.mailorder?.on, night = was != null && (state.year ?? 0) - was > 0.004;
  was = state.year ?? 0;
  if (!on?.length) return [];
  const here = [];
  for (const o of on) if ((o.left -= dt) <= 0 || night) here.push(o);
  if (!here.length) return here;
  state.mailorder.on = on.filter(o => !here.includes(o)); state.mailorder.got += here.length;
  return here.map(o => ({ ...o, name: title(PARTS[o.slot].find(p => p.id === o.id)) }));
}
