// Shops, jobs and wear: what each workshop sells, gives away and asks for, what things cost, and
// how parts wear out. Everything here works on the save (see game.js) and nothing draws, so the
// check can run it without a browser.
import { PARTS } from './catalogue.js';
import { WORKSHOPS } from './world.js';

export const RESTOCK = 4000;        // metres ridden between restocks of every shelf, bin and notice board
export const KIT_PRICE = 8, LUBE_PRICE = 4;   // caps
export const LUBE_LASTS = 6000;     // metres one application of chain lube lasts

// What a part costs new, in caps, by slot.
const BASE = { frame: 40, drivetrain: 25, hubs: 20, bars: 15, tyres: 15, brakes: 15, saddle: 12, cargo: 12, pedals: 8, grips: 5 };
export const COFFEE_PRICE = 3, MAP_PRICE = 10, PAINT_PRICE = 6;
export const COFFEE_LASTS = 180;    // seconds of extra power from one coffee

// A repeatable run of "random" numbers from a seed, so a shelf is the same every time you look at it.
function dice(seed) {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const from = (list, roll) => list[Math.floor(roll() * list.length)];

export const restock = state => Math.floor(state.odo / RESTOCK);   // how many restocks there have been
export const price = (slot, condition) => Math.max(1, Math.round(BASE[slot] * (0.4 + 0.6 * condition)));
export const tradeIn = (slot, condition) => Math.max(1, Math.round(price(slot, condition) * 0.4));

// The parts on a workshop's shelf: up to five from its specialty that you don't own and haven't
// bought from this shelf. [{ key, slot, id, condition, price }]
export function shelf(shop, state) {
  const roll = dice(shop * 7919 + restock(state) * 104729 + 13), out = [];
  for (let tries = 0; out.length < 5 && tries < 80; tries++) {
    const slot = from(WORKSHOPS[shop].sells, roll), part = from(PARTS[slot], roll), condition = Math.round((0.55 + roll() * 0.45) * 100) / 100;
    const key = `${restock(state)}-${shop}-${slot}-${part.id}`;
    if (part.id === 'none' || part.id in state.owned[slot] || state.bought.includes(key) || out.some(o => o.key === key)) continue;
    out.push({ key, slot, id: part.id, condition, price: price(slot, condition) });
  }
  return out;
}

// The free bin: one tired part per workshop per restock, or null once it has been taken.
export function freeBin(shop, state) {
  if (state.bins[shop] === restock(state)) return null;
  const roll = dice(shop * 31 + restock(state) * 977 + 5);
  const slot = from(['tyres', 'bars', 'grips', 'saddle', 'pedals', 'brakes', 'hubs'], roll), part = from(PARTS[slot], roll);
  return { slot, id: part.id, condition: Math.round((0.25 + roll() * 0.25) * 100) / 100 };
}

// The notice board: parcels wanting carrying to other workshops. size is how much saddlebag room a
// parcel takes; pay grows with the distance and the size. [{ key, from, to, size, pay, metres }]
export function jobs(shop, state) {
  const roll = dice(shop * 613 + restock(state) * 4099 + 1), out = [];
  for (let n = 0; n < 2; n++) {
    let to = Math.floor(roll() * WORKSHOPS.length);
    if (to === shop) to = (to + 1) % WORKSHOPS.length;
    const size = 1 + Math.floor(roll() * 3), key = `${restock(state)}-${shop}-${n}`;
    const metres = Math.hypot(WORKSHOPS[to].x - WORKSHOPS[shop].x, WORKSHOPS[to].z - WORKSHOPS[shop].z);
    if (state.jobsDone.includes(key) || state.parcels.some(p => p.key === key)) continue;
    out.push({ key, from: shop, to, size, metres, pay: Math.round((5 + metres / 90) * (0.7 + 0.3 * size)) });
  }
  return out;
}

// Riding wears the fitted parts. The chain wears with every metre, faster in mud and water and
// much slower when lubed; brakes only while they are on; tyres barely, unless skidding.
// braking is 0 to 1. Nothing wears in free build, and nothing drops below 15%.
export function wear(state, metres, { braking = 0, skidding = false, surface = 'dirt' } = {}) {
  state.odo += metres;
  if (state.free) return;
  const rub = (slot, perKm) => {
    const id = state.build[slot];
    if (id in state.owned[slot]) state.owned[slot][id] = Math.max(0.15, state.owned[slot][id] - perKm * metres / 1000);
  };
  const grit = surface === 'mud' || surface === 'water' ? 3 : surface === 'road' ? 0.7 : 1;
  rub('drivetrain', 0.02 * grit * (state.lubed > 0 ? 0.3 : 1));
  rub('brakes', 0.25 * braking);
  rub('tyres', skidding ? 0.4 : 0.006);
  state.lubed = Math.max(0, state.lubed - metres);
}
