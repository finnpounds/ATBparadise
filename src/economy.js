// Shops, jobs and wear: what each workshop sells, gives away and asks for, what things cost, and
// how parts wear out. Everything here works on the save (see game.js) and nothing draws, so the
// check can run it without a browser.
import { BEERS, SMOKES, HOUSE_BEER, HOUSE_SMOKE, HIGH_LASTS, HIGH_MOST, pick, takeOne, wearOffMore, strainOf } from './snacks.js';
import { PARTS, slotsIn, colourway, BAGS } from './catalogue.js';
import { WORKSHOPS } from './world.js';
import { CLOTHES } from './apparel.js';

export const RESTOCK = 4000;        // metres ridden between restocks of every shelf, bin and notice board
export const KIT_PRICE = 8, LUBE_PRICE = 4;   // caps
export const LUBE_LASTS = 6000;     // metres one application of chain lube lasts

// What a part costs new, in caps, by slot.
const BASE = { frame: 40, hubs: 20, cranks: 14, bars: 15, tyres: 15, rims: 12, brakes: 12, rearMech: 12, saddle: 12, cargo: 12, shifters: 10,
  cassette: 9, frontMech: 7, levers: 7, pedals: 8, stem: 9, spokes: 6, chain: 4, grips: 5, brakeHousing: 3, shiftHousing: 3,
  rotors: 6, headset: 8, ringBolts: 2, crankCaps: 2, light: 10, kickstand: 5,
  rings: 5, tail: 4, bell: 3, collar: 3, skewers: 4, ferrules: 2, nipples: 3, headlamp: 10 };
export const COFFEE_PRICE = 3, MAP_PRICE = 10, PAINT_PRICE = 6, DECAL_PRICE = 2;   // a paint job is paid once a visit to a workshop; decals alone cost less
export const STOVE_PRICE = 18, BEANS_PRICE = 5, BEANS_POTS = 3;   // a camp stove, once; a bag of beans makes three pots
// The wheel builder: lacing a wheel (any change of rim, spokes, hub or lacing, or the wheel size), truing the wheels.
// The framebuilder (WORKSHOPS kind 'frames'): cold-setting a steel frame's rear end to a new width, brazing disc tabs on
// a steel frame and its fork, moving a steel frame's rim brake posts up 12.5 mm for 650b wheels.
export const BUILD_PRICE = 4, TRUE_PRICE = 1, COLDSET_PRICE = 5, BRAZE_PRICE = 15, POSTS_PRICE = 12;
export const COFFEE_LASTS = 180;    // seconds of extra power from one coffee

// Beer and cigarettes, sold at every workshop with the other supplies, used when stopped (Enter) or from the
// parts screen. Timers run only while riding, as coffee's does.
// A beer: tricks (wheelies, manuals, skids, tabletops, nose-pivots, big air) pay double while the buzz lasts,
// and a thrown disc or a slingshot's aim wobbles more. Each beer adds four minutes, up to ten.
// A cigarette: the aim is steadier for five minutes (half the slingshot's drift, less disc scatter, a slower
// mini golf meter), but each one takes a fifth off the legs' sprint reserve, up to half of it, and that comes
// back over five minutes of riding per cigarette.
export const BEER_PRICE = 7, BEERS_IN = 6, SMOKES_PRICE = 6, SMOKES_IN = 10;   // a six-pack, a pack of ten
export const BUZZ_LASTS = 240, BUZZ_MOST = 600, STEADY_LASTS = 300;
export const LUNGS_PER = 0.2, LUNGS_MOST = 0.5, LUNGS_BACK = LUNGS_PER / 300;   // share of the reserve lost per cigarette, at most, and won back each second
export function drink(state) {
  if (!(state.beers > 0)) return false;
  state.beers--;
  state.empties = (state.empties || 0) + 1;   // the can goes back in the bag: it can be set up and shot at, not left in the woods
  state.buzz = Math.min(BUZZ_MOST, (state.buzz || 0) + BUZZ_LASTS);
  return true;
}
export function smoke(state) {
  if (!(state.smokes > 0)) return false;
  state.smokes--;
  state.steady = STEADY_LASTS;
  state.lungs = Math.min(LUNGS_MOST, (state.lungs || 0) + LUNGS_PER);
  return true;
}
// A sip or a drag at a time (Finn, 2026-12-19: "a button where you take a drag or take a sip and a little capacity meter").
// A can is six sips and a cigarette eight drags, each worth its share of the whole one. What is left of an open can or a
// lit cigarette is kept (`state.can`, `state.cig`, 0 to 1) for the next break; a cigarette also burns down slowly
// while it is held, and that part does nothing.
export const SIPS = 6, DRAGS = 8, BURN = 1 / 120;   // a cigarette held and not smoked burns away in two minutes
export function open(state, what) {
  const k = what === 'beer' ? 'can' : 'cig';
  if (state[k] > 0) return true;
  if (!((what === 'beer' ? state.beers : state.smokes) > 0)) return false;
  const id = pick(state, what);                        // the kind picked in the bag, else the first there is (snacks.js)
  takeOne(state, what, id);
  state.now[what] = id;
  state[k] = 1;
  return true;
}
// One sip or drag (or n of their worth: a sip held at the lips goes on), true if there was any to have. A can's last sip puts the empty in the bag. A stronger beer buzzes more;
// a joint or a bowl gets you high instead of steady.
export function sip(state, n = 1) {
  if (!(state.can > 0)) return false;
  const part = Math.min(state.can, n / SIPS), abv = (BEERS[state.now?.beer] ?? BEERS[HOUSE_BEER]).abv;
  state.can = state.can - part < 1e-6 ? 0 : state.can - part;
  state.buzz = Math.min(BUZZ_MOST, (state.buzz || 0) + BUZZ_LASTS * part * abv / 5);
  if (!state.can) state.empties = (state.empties || 0) + 1;
  return true;
}
export const smokeKind = state => SMOKES[state.now?.smoke] ?? SMOKES[HOUSE_SMOKE];
export function drag(state, n = 1) {
  if (!(state.cig > 0)) return false;
  const K = smokeKind(state), part = Math.min(state.cig, n / K.drags);
  state.cig = state.cig - part < 1e-6 ? 0 : state.cig - part;
  state.steady = Math.min(STEADY_LASTS, (state.steady || 0) + STEADY_LASTS * part * 2 * K.steady);   // half a cigarette steadies you fully
  state.lungs = Math.min(LUNGS_MOST, (state.lungs || 0) + LUNGS_PER * part * K.lungs);
  if (K.high) state.high = Math.min(HIGH_MOST, (state.high || 0) + HIGH_LASTS * part * K.high * strainOf(state).kick);   // the strain: Mids half, Couch Lock 3000 near double
  return true;
}
export function burn(state, dt) { if (state.cig > 0) state.cig = Math.max(0, state.cig - BURN * smokeKind(state).burn * dt); }
// Seconds of riding go by: the buzz and the calm wear off, and the lungs come back.
export function wearOff(state, dt) {
  state.buzz = Math.max(0, (state.buzz || 0) - dt);
  state.steady = Math.max(0, (state.steady || 0) - dt);
  state.lungs = Math.max(0, (state.lungs || 0) - LUNGS_BACK * dt);
  wearOffMore(state, dt);                              // high and fed (snacks.js)
}
// How much the aim shakes (1 is sober and smoke-free), and what a trick pays.
export const shake = state => (state.steady > 0 ? 0.5 : 1) * (state.buzz > 0 ? 1.6 : 1);
export const trickPay = (state, caps) => Math.round(caps * (state.buzz > 0 ? 2 : 1) * (state.high > 0 ? 1.5 : 1));   // high, half as much again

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
// What a workshop sells: its specialties, with Drivetrain and Brakes meaning all of their parts.
export const sells = shop => WORKSHOPS[shop].sells.flatMap(slotsIn).filter(s => !BAGS.slice(1).includes(s));   // racks and bags are all one list, sold as cargo
export const price = (slot, condition) => Math.max(1, Math.round(BASE[slot] * (0.4 + 0.6 * condition)));
export const tradeIn = (slot, condition) => Math.max(1, Math.round(price(slot, condition) * 0.4));

// The co-op and the bike shop (Finn, 2026-12-18): the co-op in town sells used parts from before 2000 (and the undated
// odds and ends), worn and cheap, eight at a time; the bike shop across the street sells new parts from 2005 on, at
// full condition and half as much again, and boxed groupsets. The sheds sell their specialty as before.
export const OLD_BEFORE = 2000, NEW_FROM = 2005;
export const KINDS = {
  coop: { shelf: 8, fits: p => !(p.year >= OLD_BEFORE), condition: roll => 0.35 + roll() * 0.45, mark: 0.7,
    blurb: `Used parts from before ${OLD_BEFORE}, cheap` },
  shop: { shelf: 6, fits: p => p.year >= NEW_FROM, condition: () => 1, mark: 1.5, blurb: `New parts from ${NEW_FROM} on, and boxed groupsets` },
  frames: { shelf: 4, fits: p => p.metal === 'steel', condition: roll => 0.6 + roll() * 0.35, mark: 1.2, blurb: 'Steel frames, stripped and checked over' },
};
const kindOf = shop => KINDS[WORKSHOPS[shop].kind];
// The slots a workshop has something for, and the parts it can stock in one.
// A part in several colours is stocked as one part, in a colour picked when it goes on the shelf (colourway).
const stock = (shop, slot) => PARTS[slot].filter(p => p.id !== 'none' && !p.base && !p.bling && !p.custom && (!kindOf(shop) || kindOf(shop).fits(p)));
const plain = slot => PARTS[slot].filter(p => !p.base && !p.bling && !p.custom);   // the iced-out frame is never sold
const charge = (shop, slot, condition) => Math.max(1, Math.round(price(slot, condition) * (kindOf(shop)?.mark ?? 1)));

// The parts on a workshop's shelf: up to five (eight at the co-op, six at the bike shop) from what it sells that you
// don't own and haven't bought from this shelf. [{ key, slot, id, condition, price }]
export function shelf(shop, state) {
  const roll = dice(shop * 7919 + restock(state) * 104729 + 13), out = [], K = kindOf(shop);
  const slots = sells(shop).filter(slot => stock(shop, slot).length);
  for (let tries = 0; out.length < (K?.shelf ?? 5) && tries < 160; tries++) {
    const slot = from(slots, roll), id = colourway(slot, from(K ? stock(shop, slot) : plain(slot), roll).id, roll() * 97), part = PARTS[slot].find(q => q.id === id);
    const condition = Math.round((K ? K.condition(roll) : 0.55 + roll() * 0.45) * 100) / 100;
    const key = `${restock(state)}-${shop}-${slot}-${part.id}`;
    if (part.id === 'none' || part.id in state.owned[slot] || state.bought.includes(key) || out.some(o => o.key === key)) continue;
    out.push({ key, slot, id: part.id, condition, price: charge(shop, slot, condition) });
  }
  return out;
}

// Boxed groupsets at the bike shop: two new ones a restock, of those you don't already have every part of. A box
// costs what its six parts would, new, less a fifth. [{ key, slot: 'drivetrain', id, condition: 1, price }]
export function groupsets(shop, state) {
  if (WORKSHOPS[shop].kind !== 'shop') return [];
  const roll = dice(shop * 211 + restock(state) * 7717 + 3), out = [];
  const boxes = PARTS.drivetrain.filter(g => g.year >= NEW_FROM && !Object.entries(g.parts).every(([slot, id]) => id in state.owned[slot]));
  for (let tries = 0; out.length < 2 && tries < 20 && boxes.length; tries++) {
    const g = from(boxes, roll), key = `${restock(state)}-${shop}-drivetrain-${g.id}`;
    if (state.bought.includes(key) || out.some(o => o.key === key)) continue;
    out.push({ key, slot: 'drivetrain', id: g.id, condition: 1, price: Math.round(0.8 * Object.entries(g.parts).reduce((n, [slot]) => n + charge(shop, slot, 1), 0)) });
  }
  return out;
}

// Clothes (apparel.js): a thrift rack at the co-op, used and cheap (pieces from before 2000, or undated), and a rack
// of new things at the bike shop (the dearer pieces: helmets, gloves, clipless shoes, technical tops). Four of
// what you don't own, new each restock. [{ key, id, price }]
export const RACKS = {
  coop: { fits: c => !(c.year >= 2000), price: c => Math.max(1, Math.round(c.price * 0.6)), blurb: 'Thrift rack' },
  shop: { fits: c => c.price >= 6, price: c => Math.round(c.price * 1.3), blurb: 'Clothes' },
};
export function rack(shop, state) {
  const R = RACKS[WORKSHOPS[shop].kind];
  if (!R) return [];
  const roll = dice(shop * 389 + restock(state) * 3253 + 11), out = [], stock = CLOTHES.filter(c => !c.bling && !c.tackle && R.fits(c));
  for (let tries = 0; out.length < 4 && tries < 60; tries++) {
    const c = from(stock, roll), key = `${restock(state)}-${shop}-cloth-${c.id}`;
    if (state.closet?.includes(c.id) || state.bought.includes(key) || out.some(o => o.key === key)) continue;
    out.push({ key, id: c.id, price: R.price(c) });
  }
  return out;
}

// Lights (Finn, 2026-12-19: "most shops should sell lights ... certain shops should sell brighter lights than others"):
// every workshop keeps a rack of two a restock, beside its shelf, of lights you don't own. How bright depends on the
// shop: the co-op has the old halogens and dynamos (up to 250 lumens), the sheds up to 700, the hidden sheds up to 1100,
// and the bike shop the new bright ones (from 2005), the 3000-lumen Lupine only there. [{ key, slot: 'light', id, condition, price }]
export const LIGHT_TIERS = { coop: 250, shed: 700, hidden: 1100, shop: Infinity };
export const lightTier = shop => { const W = WORKSHOPS[shop]; return W.kind === 'coop' ? 'coop' : W.kind === 'shop' ? 'shop' : W.hidden ? 'hidden' : 'shed'; };
export function lightRack(shop, state) {
  if (WORKSHOPS[shop].kind === 'frames') return [];   // the framebuilder sells frames, not lights
  const tier = lightTier(shop), K = kindOf(shop), roll = dice(shop * 389 + restock(state) * 6007 + 11), out = [];
  const lamps = ['light', 'headlamp'].flatMap(slot => PARTS[slot].filter(p => p.id !== 'none' && !(p.id in (state.owned[slot] ?? {}))).map(p => [slot, p]));   // bike lights and headlamps
  const rack = lamps.filter(([, p]) => p.lumens <= LIGHT_TIERS[tier] && (!K || K.fits(p)));
  for (let tries = 0; out.length < 2 && tries < 20 && rack.length; tries++) {
    const [slot, p] = from(rack, roll), key = `${restock(state)}-${shop}-${slot}-${p.id}`;
    if (state.bought.includes(key) || out.some(o => o.key === key)) continue;
    const condition = Math.round((K ? K.condition(roll) : 0.7 + roll() * 0.3) * 100) / 100;
    out.push({ key, slot, id: p.id, condition, price: charge(shop, slot, condition) });
  }
  return out;
}

// The bike shop's brake counter (Finn, 2026-12-20: "at the new shop, you should be able to buy the hydraulic brakes"): two new
// hydraulic disc brakes a restock, each beside its maker's levers (the hose must match). [{ key, slot, id, condition: 1, price }]
export function brakeRack(shop, state) {
  if (WORKSHOPS[shop].kind !== 'shop') return [];
  const roll = dice(shop * 541 + restock(state) * 8231 + 17), out = [];
  const pool = PARTS.brakes.filter(p => p.hydraulic && !p.base && p.year >= NEW_FROM && !(p.id in state.owned.brakes));
  for (let tries = 0; out.filter(o => o.slot === 'brakes').length < 2 && tries < 20 && pool.length; tries++) {
    const b = from(pool, roll), id = colourway('brakes', b.id, roll() * 97), key = `${restock(state)}-${shop}-brakes-${id}`;
    if (state.bought.includes(key) || out.some(o => o.key === key)) continue;
    out.push({ key, slot: 'brakes', id, condition: 1, price: charge(shop, 'brakes', 1) });
    const lever = PARTS.levers.filter(q => q.hose === b.hose && !q.base && !(q.id in state.owned.levers)).sort((a, c) => (c.year ?? 0) - (a.year ?? 0))[0];
    const lkey = lever && `${restock(state)}-${shop}-levers-${lever.id}`;
    if (lever && !state.bought.includes(lkey) && !out.some(o => o.key === lkey)) out.push({ key: lkey, slot: 'levers', id: lever.id, condition: 1, price: charge(shop, 'levers', 1) });
  }
  return out;
}

// The free bin: one tired part per workshop per restock, or null once it has been taken.
export function freeBin(shop, state) {
  if (state.bins[shop] === restock(state)) return null;
  const roll = dice(shop * 31 + restock(state) * 977 + 5);
  let slot, part;
  do { slot = from(['tyres', 'bars', 'grips', 'saddle', 'pedals', 'brakes', 'levers', 'hubs', 'chain', 'shifters', 'frontMech', 'rims', 'spokes', 'brakeHousing', 'stem', 'rotors', 'headset', 'ringBolts', 'crankCaps'], roll); part = from(plain(slot), roll); } while (part.id === 'none');
  return { slot, id: colourway(slot, part.id, roll() * 97), condition: Math.round((0.25 + roll() * 0.25) * 100) / 100 };
}

// The notice board: parcels wanting carrying to other workshops. size is how much saddlebag room a
// parcel takes; pay grows with the distance and the size. [{ key, from, to, size, pay, metres }]
export function jobs(shop, state) {
  const roll = dice(shop * 613 + restock(state) * 4099 + 1), out = [];
  // Only to workshops you have found (Finn, 2026-12-20: "It should not be like to something you haven't discovered yet"), and never
  // the framebuilder, last of all, which takes no parcels.
  const N = WORKSHOPS.filter(w => w.kind !== 'frames').length, known = [...Array(N).keys()].filter(i => i !== shop && (!WORKSHOPS[i].hidden || state.known?.includes(i)));
  for (let n = 0; n < 2; n++) {
    let to = Math.floor(roll() * N);
    if (!known.length) break;
    to = known[to % known.length];
    const size = 1 + Math.floor(roll() * 3), key = `${restock(state)}-${shop}-${n}`;
    const metres = Math.hypot(WORKSHOPS[to].x - WORKSHOPS[shop].x, WORKSHOPS[to].z - WORKSHOPS[shop].z);
    if (state.jobsDone.includes(key) || state.parcels.some(p => p.key === key)) continue;
    out.push({ key, from: shop, to, size, metres, pay: Math.round((5 + metres / 90) * (0.7 + 0.3 * size)) });
  }
  return out;
}

// Riding wears the fitted parts. The chain wears with every metre, faster in mud and water and
// much slower when lubed, and takes the cogs, chainrings and rear derailleur with it, slowly;
// brakes only while they are on, and the pads grind the rims' braking surface too, much faster with
// grit on it; tyres barely, unless skidding. Grit gets into cables unless they are sealed.
// braking is 0 to 1. Nothing wears in free build, and nothing drops below 15%.
export function wear(state, metres, { braking = 0, skidding = false, surface = 'dirt' } = {}) {
  state.odo += metres;
  if (state.free) return;
  const rub = (slot, perKm) => {
    const id = state.build[slot];
    if (id in state.owned[slot]) state.owned[slot][id] = Math.max(0.15, state.owned[slot][id] - perKm * metres / 1000);
  };
  const grit = surface === 'mud' || surface === 'water' ? 3 : surface === 'road' ? 0.7 : 1;
  const oil = state.lubed > 0 ? 0.3 : 1;
  rub('chain', 0.02 * grit * oil);
  rub('cassette', 0.006 * grit * oil);
  rub('cranks', 0.003 * grit * oil);
  rub('rearMech', 0.004 * grit);
  rub('brakes', 0.25 * braking);
  // Rim brake pads grind the rims; disc pads grind the rotors instead, and grit hurts them less.
  if (PARTS.brakes.find(p => p.id === state.build.brakes)?.type === 'disc') rub('rotors', 0.01 * braking * grit);
  else rub('rims', 0.02 * braking * grit * grit);
  rub('tyres', skidding ? 0.4 : 0.006);
  const sealed = slot => PARTS[slot].find(p => p.id === state.build[slot])?.sealed ? 0.15 : 1;
  rub('shiftHousing', 0.008 * grit * grit * sealed('shiftHousing'));
  rub('brakeHousing', 0.008 * grit * grit * sealed('brakeHousing'));
  state.lubed = Math.max(0, state.lubed - metres);
}

// A landing knocks the wheels out of true: nothing under 4.5 m/s, and a big drop takes a few percent (about 2% at 7 m/s)
// off a sound wheel. strength is wheelStrength() of the build; true never drops below 30%.
export function knock(state, impact, strength) {
  if (state.free || impact < 4.5) return 0;
  const loss = 0.006 * (impact - 4.5) ** 1.5 / strength;
  state.true = Math.max(0.3, (state.true ?? 1) - loss);
  return loss;
}
