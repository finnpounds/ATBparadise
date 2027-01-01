// Shops and jobs: what each workshop sells, gives away and asks for, what things cost, and
// what riding does to a bike. Everything here works on the save (see game.js) and nothing draws, so the
// check can run it without a browser.
import { BEERS, SMOKES, HOUSE_BEER, HOUSE_SMOKE, sipsOf, pourOf, HIGH_LASTS, HIGH_MOST, pick, takeOne, wearOffMore, strainOf } from './snacks.js';
import { PARTS, slotsIn, colourway, BAGS, TWIN, STOCK, why, WIDE_PART } from './catalogue.js';
import { kept } from './resting.js';
import { WORKSHOPS } from './world.js';
import { CLOTHES, clipless } from './apparel.js';
import { MAP_ID } from './maps.js';
import { LOCALS, inBack } from './localbook.js';
import { cut, cutBoxes, dealer, lean } from './loot.js';
import { madeBy } from './makers.js';
import { pairFor, chained } from './gearmatch.js';
import { dearer } from './brands.js';
import { MORE, keeps } from './shopkinds.js';

export const RESTOCK = 4000;        // metres ridden between restocks of every shelf, bin and notice board
export const LUBE_PRICE = 4, KIT_WORTH = 8;   // caps. KIT_WORTH: what a tune-up kit cost, while there were any: a toolbox found holds that for each it held
export const LUBE_LASTS = 6000;     // metres one application of chain lube lasts

// What a part costs new, in caps, by slot.
const BASE = { frame: 40, hubs: 20, cranks: 14, bars: 15, tyres: 15, rims: 12, brakes: 12, rearMech: 12, saddle: 12, cargo: 12, shifters: 6, frontShifter: 4,
  cassette: 9, frontMech: 7, levers: 7, pedals: 8, stem: 9, spokes: 6, chain: 4, grips: 5, brakeHousing: 3, shiftHousing: 3,
  rotors: 6, headset: 8, ringBolts: 2, crankCaps: 2, adapter: 3, light: 10, kickstand: 5,
  rings: 5, tail: 4, bell: 3, collar: 3, skewers: 4, ferrules: 2, nipples: 3, headlamp: 10, post: 9, fenders: 8, bottle: 3, pump: 4, trailer: 60, fork: 14 };
export const COFFEE_PRICE = 3, MAP_PRICE = 10, PAINT_PRICE = 6, DECAL_PRICE = 2;   // a paint job is paid once a visit to a workshop; decals alone cost less
export const STOVE_PRICE = 18, BEANS_PRICE = 5, BEANS_POTS = 3;   // a camp stove, once; a bag of beans makes three pots
// The wheel builder: lacing a wheel (any change of rim, spokes, hub or lacing, or the wheel size), truing the wheels.
// The framebuilder (WORKSHOPS kind 'frames'): cold-setting a steel frame's rear end to a new width, brazing disc tabs on
// a steel frame and its fork, moving a steel frame's rim brake posts up 12.5 mm for 650b wheels.
export const BUILD_PRICE = 4, TRUE_PRICE = 1, COLDSET_PRICE = 5, BRAZE_PRICE = 15, POSTS_PRICE = 12, DIMPLE_PRICE = 6;
export const COFFEE_LASTS = 180;    // seconds of extra power from one coffee

// Beer and cigarettes, sold with the other supplies at the co-op and the sheds (shopkeep.js fridge), used when stopped (Enter) or from the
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
// One sip or drag (or n of their worth: a sip held at the lips goes on), true if there was any to have. A can's last sip puts the empty in the bag. A stronger beer buzzes more, and
// some do a thing of their own (`pour`, snacks.js): at says where you are, { fire, sun, company }, and what comes back is the share of the sprint legs it gives. A joint or a bowl gets you high instead of steady.
export function sip(state, n = 1, at = {}) {
  if (!(state.can > 0)) return false;
  const part = Math.min(state.can, n / sipsOf(state.now?.beer)), B = pourOf(state), P = B.pour ?? {}, k = part * (at[P.best] ? 2 : 1);
  state.can = state.can - part < 1e-6 ? 0 : state.can - part;
  state.buzz = Math.min(BUZZ_MOST, Math.max(0, (state.buzz || 0) - (P.clear ?? 0) * part) + BUZZ_LASTS * k * B.abv / 5);
  if (P.steady) state.steady = Math.max(state.steady || 0, Math.min(STEADY_LASTS, (state.steady || 0) + P.steady * k));
  if (P.boost) state.boost = Math.max(state.boost || 0, Math.min(COFFEE_LASTS * 2, (state.boost || 0) + P.boost * k));
  if (P.fed) state.fed = Math.min(900, (state.fed || 0) + P.fed * k);
  if (!state.can && !B.flask) state.empties = (state.empties || 0) + 1;
  return { legs: (P.legs ?? 0) * k };
}
export const smokeKind = state => SMOKES[state.now?.smoke] ?? SMOKES[HOUSE_SMOKE];
export function drag(state, n = 1) {
  if (!(state.cig > 0)) return false;
  const K = smokeKind(state), part = Math.min(state.cig, n / K.drags);
  state.cig = state.cig - part < 1e-6 ? 0 : state.cig - part;
  state.steady = Math.max(state.steady || 0, Math.min(STEADY_LASTS * (K.calm ?? 1), (state.steady || 0) + STEADY_LASTS * part * 2 * K.steady));   // half a cigarette steadies you fully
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
export function dice(seed) {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const from = (list, roll) => list[Math.floor(roll() * list.length)];

export const restock = state => Math.floor(state.odo / RESTOCK);   // how many restocks there have been
// Shops deal their shelves from what you didn't have when this restock came in, and leave out what you have got since. So what you buy leaves a gap until the next one, and nothing else moves
// (Finn, 2026-12-31: "they only show 5, and when you buy something, a new one appears. Is that a glitch?"). state.stocked = { turn, has: { slot: [ids] } }, noted the first time any shop is asked.
export function had(state, slot, id) {
  const turn = restock(state);
  if (state.stocked?.turn !== turn) {
    const now = (state.bought ?? []).filter(k => k.startsWith(`${turn}-`)), fresh = (s, q) => now.some(k => k.endsWith(`-${s}-${q}`));   // bought since it came in, by a save from before this was noted
    state.stocked = { turn, has: { ...Object.fromEntries(Object.entries(state.owned ?? {}).map(([s, q]) => [s, Object.keys(q ?? {}).filter(i => !fresh(s, i) && !(now.length && fresh(s, PARTS[s]?.find(p => p.id === i)?.base)))])), closet: (state.closet ?? []).filter(i => !fresh('cloth', i)) } };
  }
  return state.stocked.has[slot]?.includes(id) ?? false;
}
export const gone = (state, o) => state.bought.includes(o.key) || (o.slot ? o.id in (state.owned[o.slot] ?? {}) : !!state.closet?.includes(o.id));
// What a workshop sells: its specialties, with Drivetrain and Brakes meaning all of their parts.
export const sells = shop => WORKSHOPS[shop].sells.flatMap(slotsIn).filter(s => !BAGS.slice(1).includes(s) && s !== 'fork');   // racks and bags are all one list, sold as cargo; forks hang on a rack of their own (forkRack), so no shelf's dice changed
// (racks and bags in the other places cost as cargo does)
// id: the part, for its grade (brands.js).
export const price = (slot, condition, id) => Math.max(1, Math.round((BASE[slot] ?? BASE[TWIN[slot]]) * dearer(id) * (0.4 + 0.6 * condition)));
export const tradeIn = (slot, condition, id) => Math.max(1, Math.round(price(slot, condition, id) * 0.4));

// The co-op and the bike shop (Finn, 2026-12-18): the co-op in town sells used parts from before 2000 (and the undated
// odds and ends), worn and cheap; the bike shop across the street sells new parts from 2005 on, and the classics that
// never went out of production (the undated parts: Nitto, Brooks, MKS, Jagwire...), at full condition and half as much
// again, and boxed groupsets.
// Both are laid out by department with enough on the floor to build a whole bike (Finn, 2026-12-20: "pretty much
// everything you need there to build a bike in different various categories"): FLOOR says how many of each part.
export const OLD_BEFORE = 2000, NEW_FROM = 2005;
// Fat Tire Island (Finn, 2026-12-21: "all the shops pretty much sell like super plus size tire builds ... the stores in the town ...
// sell relevant bikes and parts"): every shop there stocks only plus and fat frames, tyres, rims and hubs, and disc brakes (WIDE_PART);
// its co-op sells them used, of any year; and the complete bikes there are the wide ones (completes.js).
export const WIDE_SHOPS = MAP_ID === 'fattire';
const here = (slot, p) => !WIDE_SHOPS || !WIDE_PART[slot] || WIDE_PART[slot](p);
export const KINDS = {
  coop: { fits: p => WIDE_SHOPS || !(p.year >= OLD_BEFORE), condition: roll => 0.35 + roll() * 0.45, mark: 0.7,
    blurb: WIDE_SHOPS ? 'Used parts for plus and fat bikes, cheap' : `Used parts from before ${OLD_BEFORE}, cheap` },
  shop: { fits: p => p.year == null || p.year >= NEW_FROM, condition: () => 1, mark: 1.5, blurb: WIDE_SHOPS ? 'New parts for plus and fat bikes, and boxed groupsets' : `New parts, and boxed groupsets` },
  frames: { shelf: 4, fits: p => p.metal === 'steel', condition: roll => 0.6 + roll() * 0.35, mark: 1.2, blurb: 'Steel frames, stripped and checked over' },
  ...MORE,   // the touring shop, the race shop, the collector's room and the rest (shopkinds.js)
};
// A shop floor's departments, in the order the shelf is shown (the light rack and the brake counter are their own).
export const DEPTS = [
  ['Frames', ['frame', 'fork']],
  ['Wheels and tyres', ['tyres', 'rims', 'hubs', 'spokes', 'nipples', 'skewers']],
  ['Drivetrain', ['cranks', 'rings', 'frontMech', 'rearMech', 'cassette', 'chain', 'shifters', 'frontShifter', 'ringBolts', 'crankCaps']],
  ['Brakes', ['brakes', 'levers', 'rotors', 'ferrules']],
  ['Cockpit', ['bars', 'stem', 'adapter', 'headset', 'grips', 'bell', 'tail']],
  ['Saddles and pedals', ['saddle', 'post', 'collar', 'pedals']],
  ['Bags and racks', ['cargo', 'trailer', 'fenders', 'bottle', 'pump', 'kickstand']],
];
export const deptOf = slot => DEPTS.find(([, slots]) => slots.includes(slot))?.[0] ?? 'Other';
const deptRank = slot => { const d = DEPTS.findIndex(([, slots]) => slots.includes(slot)); return d < 0 ? 99 * 100 : d * 100 + DEPTS[d][1].indexOf(slot); };
// [slot, how many], in the order they are chosen: a slot's first part is picked to go on a house bike built from the
// ones before it (the frame's wheel size, brake mounts and steerer, the rim's drilling, the hub's body, the bar's clamp), and
// its second on a second house bike round the second frame, so the floor holds a whole bike, often two (chainrings and rotors
// only where one goes on). Fuller since 2026-12-31 (Finn: "they only show 5"); how many of each is a guess. Each house bike's drivetrain comes out of one groupset where it can.
export const FLOOR = {
  shop: [['frame', 4], ['bars', 6], ['brakes', 7], ['levers', 7], ['rims', 6], ['hubs', 5], ['tyres', 8], ['rotors', 4], ['spokes', 2],
    ['skewers', 1], ['cassette', 5], ['rearMech', 5], ['frontMech', 3], ['cranks', 5], ['rings', 1], ['crankCaps', 1], ['chain', 3],
    ['shifters', 5], ['frontShifter', 3], ['ferrules', 1], ['stem', 5], ['headset', 4], ['grips', 6], ['bell', 3],
    ['tail', 3], ['saddle', 6], ['collar', 1], ['pedals', 6], ['cargo', 5], ['kickstand', 1], ['post', 4], ['fenders', 3], ['bottle', 3], ['pump', 2], ['trailer', 1]],
  coop: [['frame', 3], ['bars', 4], ['brakes', 5], ['levers', 5], ['rims', 4], ['hubs', 4], ['tyres', 6], ...(WIDE_SHOPS ? [['rotors', 1]] : []), ['spokes', 1], ['cassette', 3],
    ['rearMech', 4], ['frontMech', 3], ['cranks', 4], ['chain', 2], ['shifters', 4], ['frontShifter', 3], ['stem', 4], ['headset', 2],
    ['grips', 4], ['saddle', 5], ['pedals', 4], ['cargo', 3], ['kickstand', 1], ['post', 2], ['fenders', 2], ['bottle', 2], ['pump', 1], ['trailer', 1]],
};
// The sheds in the woods each have a bent (Finn, 2026-12-20: "more fleshed out inventory" at the other shops): what most of
// their shelf is, how worn and how dear, picked from the shed's name so it is the same every visit. A bent with too little in a
// shed's specialties falls back to a bit of everything. A hidden shed keeps its things a little better and has one more.
export const BENTS = {
  vintage: { fits: p => p.year < 1995, condition: roll => 0.3 + roll() * 0.45, mark: 0.85, blurb: 'mostly 80s and early-90s stock, well used' },
  nineties: { fits: p => p.year >= 1993 && p.year < NEW_FROM, condition: roll => 0.5 + roll() * 0.4, mark: 1, blurb: 'late-90s race kit' },
  classic: { fits: p => p.year == null, condition: roll => 0.6 + roll() * 0.4, mark: 1.1, blurb: 'classics that never went out of production' },
  modern: { fits: p => p.year >= NEW_FROM, condition: roll => 0.8 + roll() * 0.2, mark: 1.25, blurb: 'newer parts, barely ridden' },
  mixed: { fits: () => true, condition: roll => 0.55 + roll() * 0.45, mark: 1, blurb: 'a bit of everything' },
};
const MINOR = ['ringBolts', 'crankCaps', 'adapter', 'ferrules', 'nipples', 'skewers', 'collar', 'bell', 'tail', 'light', 'headlamp'];   // small hardware, stocked less
const kindOf = shop => KINDS[keeps(WORKSHOPS[shop])];
// The slots a workshop has something for, and the parts it can stock in one.
// A part in several colours is stocked as one part, in a colour picked when it goes on the shelf (colourway).
// Housing is sold off the spool and clip-in pedals from their own corner (shopkeep.js), so neither is on a shelf.
const suits = (slot, p) => !(slot === 'pedals' && clipless(p));
const stock = (shop, slot) => PARTS[slot].filter(p => p.id !== 'none' && !p.base && !p.bling && !p.custom && kept(p) && suits(slot, p) && here(slot, p) && (!kindOf(shop) || kindOf(shop).fits(p, slot)));
// Everything a workshop could have on its shelves in one slot: what the parcels between shops go by (freight.js).
export const stocks = (shop, slot) => WORKSHOPS[shop].kind === 'maker' || !sells(shop).includes(slot) ? [] : stock(shop, slot);
const plain = slot => PARTS[slot].filter(p => !p.base && !p.bling && !p.custom && kept(p) && suits(slot, p) && (p.id === 'none' || here(slot, p)));   // the iced-out frame is never sold
export const charge = (shop, slot, condition, mark = kindOf(shop)?.mark ?? 1, id) => Math.max(1, Math.round(price(slot, condition, id) * mark));
const shedSlots = shop => sells(shop).filter(slot => !['light', 'headlamp', 'brakeHousing', 'shiftHousing'].includes(slot) && plain(slot).some(p => p.id !== 'none'));   // lights are on their own rack, housing on its spools
export const bentOf = shop => {
  const W = WORKSHOPS[shop];
  if (keeps(W)) return null;
  let h = 7; for (const c of W.name) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const names = Object.keys(BENTS), tabs = shedTabs(shop);
  // the first bent, from the name on, with three or more parts in each of the shed's specialties
  for (let k = 0; k < names.length; k++) {
    const name = names[(h + k) % names.length];
    if (tabs.every(slots => slots.flatMap(slot => inBent(slot, name)).length >= 3)) return name;
  }
  return 'mixed';
};
const shedTabs = shop => WORKSHOPS[shop].sells.map(tab => slotsIn(tab).filter(s => shedSlots(shop).includes(s))).filter(s => s.length);
const inBent = (slot, bent) => plain(slot).filter(p => p.id !== 'none' && BENTS[bent].fits(p));

// The parts on a workshop's shelf, from what it sells that you don't own and haven't bought from this shelf, shown by
// department: the town's co-op and bike shop by FLOOR, a shed seven (eight hidden) round its specialties in its bent, the
// framebuilder four steel frames. [{ key, slot, id, condition, price, dept }]
export function shelf(shop, state) {
  const roll = dice(shop * 7919 + restock(state) * 104729 + 13), out = [], K = kindOf(shop), W = WORKSHOPS[shop];
  const offer = (slot, part, condition, mark, want) => {   // want: the wheel size it must be in stock in, for the house bike it goes on (sizes.js)
    if (!part) return false;                               // a story game's shop may have none of these yet (loot.js)
    const id = colourway(slot, part.id, roll() * 97), key = `${restock(state)}-${shop}-${slot}-${part.id}`;
    if (part.id === 'none' || had(state, slot, part.id) || had(state, slot, id) || out.some(o => o.key === key)) return false;
    condition = Math.round(Math.min(1, condition) * 100) / 100;
    out.push({ key, slot, id, condition, price: charge(shop, slot, condition, mark, id), dept: deptOf(slot), ...(want && { want }), ...(part.id in state.owned[slot] && { sold: true }) });
    return true;
  };
  if (!W.stock && FLOOR[W.kind]) {
    // A house bike's frame must take some rim and tyre this shop stocks (a track frame clears 33 mm, and the shop may have no tyre that slim).
    const wheels = ['rims', 'tyres'].map(slot => cut(state, shop, slot, stock(shop, slot)).filter(p => !had(state, slot, p.id)));
    const disc = WIDE_SHOPS && { brakes: PARTS.brakes.find(p => p.type === 'disc').id };   // the wide rims there are disc only, and the house bike still has its rim brakes when the frame is picked
    const shod = (r, b) => wheels[1].some(t => !why('tyres', t, { ...b, rims: r.id }));   // and its rim some tyre here
    const rolls = (f, build) => { const b = { ...build, frame: f.id, ...disc }; return wheels[0].some(r => !why('rims', r, b) && shod(r, b)); };
    const groups = cutBoxes(state, PARTS.drivetrain.filter(g => K.fits(g))), houses = [0, 1].map(() => ({ build: { ...STOCK }, group: groups.length ? from(groups, roll).parts : {} }));
    for (const [slot, n] of FLOOR[W.kind]) {
      const pool = cut(state, shop, slot, stock(shop, slot)).filter(p => !had(state, slot, p.id));
      for (let i = 0, tries = 0; i < n && tries < 20 + n * 10 && pool.length; tries++) {
        const house = houses[i];   // the first two of a slot go on the two house bikes, which take gears: the groupset's part if it goes on, else any that does
        const fit = house && pool.filter(p => !why(slot, p, house.build) && !(slot === 'frame' && (p.fatTyres && !WIDE_SHOPS || p.hanger === false || !rolls(p, house.build))) && !(slot === 'rims' && !shod(p, house.build)));
        const part = fit?.length ? fit.find(p => p.id === house.group[slot]) ?? from(fit, roll) : from(pool, roll);
        if (!offer(slot, part, K.condition(roll), undefined, house && (slot === 'rims' || slot === 'tyres') ? PARTS.frame.find(f => f.id === house.build.frame).wheel : undefined)) continue;
        if (house) house.build[slot] = part.id;
        i++;
      }
    }
  } else if (K?.floor) {   // a shop with a character of its own (shopkinds.js): so many of each, first of what it would rather have
    for (const [slot, n, rather] of K.floor) {
      const pool = cut(state, shop, slot, stock(shop, slot)).filter(p => !had(state, slot, p.id)), best = rather ? pool.filter(p => rather(p)) : pool;
      const deck = l => l.map(p => [roll(), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]), line = [...deck(best), ...(rather ? deck(pool.filter(p => !rather(p))) : [])];
      for (let i = 0, had = 0; i < line.length && had < n; i++) if (offer(slot, line[i], K.condition(roll))) had++;
    }
  } else if (K) {   // the framebuilder
    for (let tries = 0; out.length < K.shelf && tries < 160; tries++) { const slot = from(sells(shop), roll); offer(slot, from(cut(state, shop, slot, stock(shop, slot)), roll), K.condition(roll)); }
  } else {          // a shed: round its specialties in turn, the big parts more than the small hardware, four in five in its bent
    const name = bentOf(shop), B = BENTS[name], size = W.hidden ? 8 : 7, own = lean(state, shop);
    const tabs = own ? own.tabs : shedTabs(shop).map(slots => slots.filter(slot => inBent(slot, name).length).length ? slots.filter(slot => inBent(slot, name).length) : slots);   // the slots it has its bent in
    let strays = 0;                                        // never more than half the shelf, however the dice fall
    for (let tries = 0, k = 0; out.length < size && tries < 200; tries++) {
      const slots = tabs[k % tabs.length];
      let slot = from(slots, roll);
      if (MINOR.includes(slot) && roll() < 0.7) slot = from(slots, roll);
      const all = cut(state, shop, slot, plain(slot).filter(p => p.id !== 'none')), bent = own ? all.filter(p => own.fits(p, slot)) : cut(state, shop, slot, inBent(slot, name));
      const part = from(bent.length && (roll() < 0.8 || strays >= Math.floor(size / 2)) ? bent : all, roll);
      if (offer(slot, part, (B.condition(roll) + (W.hidden ? 0.1 : 0)), B.mark)) { k++; if (!bent.includes(part)) strays++; }
    }
  }
  // A cassette is finished where it is sold (Finn, 2026-12-31: "a lot of 12-speed cassettes, and then not a lot of derailleurs that fit them"): a shop that keeps derailleurs and shifters puts out a pair that clicks with each of
  // its cassettes, and a chain narrow enough, out of what it would ever stock. By feel will do where nothing it keeps clicks. Not the sheds in the woods, which are seven odd things. Last, so the rest of the shelf is as it was.
  const keepsSlots = (!W.stock && FLOOR[W.kind] || K?.floor || []).map(([slot]) => slot);
  if (keepsSlots.includes('cassette') && keepsSlots.includes('rearMech') && keepsSlots.includes('shifters')) {
    const all = Object.fromEntries(['rearMech', 'shifters', 'chain'].map(slot => [slot, keepsSlots.includes(slot) ? cut(state, shop, slot, stock(shop, slot)).filter(p => p.id !== 'none' && !had(state, slot, p.id)) : []]));
    const isOut = (slot, p) => out.some(o => o.key === `${restock(state)}-${shop}-${slot}-${p.id}`), add = (slot, p) => { if (p && !isOut(slot, p)) offer(slot, p, K.condition(roll)); };
    const turned = l => { const n = l.length ? (shop + restock(state) * 7) % l.length : 0; return [...l.slice(n), ...l.slice(0, n)]; };   // not the same pair every time
    for (const { id } of out.filter(o => o.slot === 'cassette')) {
      const cs = PARTS.cassette.find(p => p.id === id); if (cs.cogs.length < 2) continue;
      const pair = pairFor(cs, turned(all.rearMech), turned(all.shifters), isOut); if (!pair) continue;
      add('rearMech', pair[0]); add('shifters', pair[1]);
      if (!all.chain.some(c => chained(cs, c) && isOut('chain', c))) add('chain', turned(all.chain).find(c => chained(cs, c)));
    }
  }
  return out.filter(o => !o.sold && !gone(state, o)).sort((a, b) => deptRank(a.slot) - deptRank(b.slot));
}

// A story game's dealer (loot.js): one maker's frames, three at a time of those you don't have, new, and sold nowhere else. Always in
// once the shop has them, so none is missed. [{ key, slot: 'frame', id, condition: 1, price }]
export function dealt(shop, state) {
  const D = dealer(state, shop);
  if (!D?.open(state)) return [];
  const turn = restock(state), all = PARTS.frame.filter(p => madeBy(p) === D.brand && !p.base && kept(p) && !had(state, 'frame', p.id));
  return all.map((p, i) => all[(i + turn) % all.length]).map(p => ({ key: `${turn}-${shop}-dealt-${p.id}`, slot: 'frame', id: p.id, condition: 1, price: charge(shop, 'frame', 1, undefined, p.id) })).slice(0, 3).filter(o => !gone(state, o));
}

// The co-op's bins (Finn, 2026-12-28: "some had more of this, more of that"): two dozen loose parts, any age, none of them clean, at a third of what they would be on the shelf. [{ key, slot, id, condition, price }]
const BINNED = 24;
export function bins(shop, state) {
  if (WORKSHOPS[shop].kind !== 'coop') return [];
  const roll = dice(shop * 947 + restock(state) * 5471 + 23), slots = Object.keys(PARTS).filter(s => !['frame', 'cargo', 'paint', 'drivetrain', 'light', 'headlamp', 'brakeHousing', 'shiftHousing'].includes(s) && plain(s).some(p => p.id !== 'none')), out = [];
  for (let tries = 0; out.length < BINNED && tries < BINNED * 6; tries++) {
    const slot = from(slots, roll), pool = cut(state, shop, slot, plain(slot).filter(p => p.id !== 'none')), condition = Math.round((0.25 + roll() * 0.5) * 100) / 100, n = roll(); if (!pool.length) continue;
    const p = pool[Math.floor(n * pool.length)], key = `${restock(state)}-${shop}-loose-${slot}-${p.id}`; if (out.some(o => o.key === key) || had(state, slot, p.id)) continue;
    out.push({ key, slot, id: p.id, condition, price: charge(shop, slot, condition, 0.35, p.id) });
  }
  return out.filter(o => !gone(state, o));
}

// The collector's (shopkinds.js `shy`): this share of what he has isn't for sale until you have been in on three deliveries. state.regular: { shop's name: [visits, the last delivery seen] }, which goes with the rider.
export const KNOWN = 3;
export const known = (shop, state) => state.regular?.[WORKSHOPS[shop].name]?.[0] ?? 0;
export function visit(shop, state) { const W = WORKSHOPS[shop]; if (!MORE[W?.kind]?.shy) return; const k = (state.regular ??= {})[W.name] ??= [0, -1], n = restock(state); if (k[1] !== n) { k[0]++; k[1] = n; } }
export const shy = (shop, state, o) => { const S = MORE[WORKSHOPS[shop]?.kind]?.shy; if (!S || known(shop, state) >= KNOWN) return false; let h = 7; for (const c of o.key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return dice(h)() < S; };

// Boxed groupsets at the bike shop: two new ones a restock, of those you don't already have every part of. A box
// costs what its six parts would, new, less a fifth. [{ key, slot: 'drivetrain', id, condition: 1, price }]
export function groupsets(shop, state) {
  const most = MORE[keeps(WORKSHOPS[shop])]?.boxes ?? (keeps(WORKSHOPS[shop]) === 'shop' ? 2 : 0);
  if (!most) return [];
  const roll = dice(shop * 211 + restock(state) * 7717 + 3), out = [];
  const boxes = cutBoxes(state, PARTS.drivetrain.filter(g => g.year >= (MORE[keeps(WORKSHOPS[shop])]?.since ?? (most > 2 ? 2014 : NEW_FROM)) && !Object.entries(g.parts).every(([slot, id]) => had(state, slot, id))));
  for (let tries = 0; out.length < most && tries < most * 10 && boxes.length; tries++) {
    const g = from(boxes, roll), key = `${restock(state)}-${shop}-drivetrain-${g.id}`;
    if (out.some(o => o.key === key)) continue;
    out.push({ key, slot: 'drivetrain', id: g.id, condition: 1, price: Math.round(0.8 * Object.entries(g.parts).reduce((n, [slot, id]) => n + charge(shop, slot, 1, undefined, id), 0)) });
  }
  return out.filter(o => !state.bought.includes(o.key) && !Object.entries(PARTS.drivetrain.find(g => g.id === o.id).parts).every(([slot, id]) => id in state.owned[slot]));
}

// Clothes (apparel.js): a thrift rack at the co-op, used and cheap (pieces from before 2000, or undated), and a rack
// of new things at the bike shop (the dearer pieces: helmets, gloves, clipless shoes, technical tops). Eight of
// what you don't own, new each restock. What only this island has hangs there too until you own it: its tee at the bike shop, the rest at the co-op. [{ key, id, price }]
export const RACKS = {
  coop: { fits: c => !(c.year >= 2000), price: c => Math.max(1, Math.round(c.price * 0.6)), blurb: 'Thrift rack' },
  shop: { fits: c => c.price >= 6, price: c => Math.round(c.price * 1.3), blurb: 'Clothes' },
};
export function rack(shop, state) {
  const R = RACKS[WORKSHOPS[shop].kind];
  if (!R) return [];
  const roll = dice(shop * 389 + restock(state) * 3253 + 11), out = [], stock = CLOTHES.filter(c => !c.bling && !c.tackle && !c.stock && !c.isle && c.slot !== 'cleats' && R.fits(c));   // clip-in shoes: shopkeep.js
  for (const c of CLOTHES) if ((c.stock === WORKSHOPS[shop].kind || (c.isle === MAP_ID && (c.id.startsWith('isle-') ? 'shop' : 'coop') === WORKSHOPS[shop].kind)) && !had(state, 'closet', c.id)) out.push({ key: `${restock(state)}-${shop}-cloth-${c.id}`, id: c.id, price: R.price(c) });   // always in, besides the eight
  const full = out.length + 8;
  for (let tries = 0; out.length < full && tries < 160; tries++) {
    const c = from(stock, roll), key = `${restock(state)}-${shop}-cloth-${c.id}`;
    if (had(state, 'closet', c.id) || out.some(o => o.key === key)) continue;
    out.push({ key, id: c.id, price: R.price(c) });
  }
  return out.filter(o => !gone(state, o));
}

// Lights (Finn, 2026-12-19: "most shops should sell lights ... certain shops should sell brighter lights than others"):
// every workshop keeps a rack of two a restock, beside its shelf, of lights you don't own. How bright depends on the
// shop: the co-op has the old halogens and dynamos (up to 250 lumens), the sheds up to 700, the hidden sheds up to 1100,
// and the bike shop the new bright ones (from 2005), the 3000-lumen Lupine only there. [{ key, slot: 'light', id, condition, price }]
export const LIGHT_TIERS = { coop: 250, shed: 700, hidden: 1100, shop: Infinity };
export const lightTier = shop => { const W = WORKSHOPS[shop]; return W.kind === 'coop' ? 'coop' : W.kind === 'shop' ? 'shop' : W.hidden ? 'hidden' : 'shed'; };
export function lightRack(shop, state) {
  if (WORKSHOPS[shop].kind === 'frames' || MORE[keeps(WORKSHOPS[shop])]) return [];   // the framebuilder sells frames, not lights; the shops of shopkinds.js have theirs on the shelf
  const tier = lightTier(shop), K = kindOf(shop), roll = dice(shop * 389 + restock(state) * 6007 + 11), out = [];
  const lamps = ['light', 'headlamp'].flatMap(slot => PARTS[slot].filter(p => p.id !== 'none' && !had(state, slot, p.id)).map(p => [slot, p]));   // bike lights and headlamps
  const rack = lamps.filter(([, p]) => p.lumens <= LIGHT_TIERS[tier] && (!K || K.fits(p)));
  for (let tries = 0; out.length < 2 && tries < 20 && rack.length; tries++) {
    const [slot, p] = from(rack, roll), key = `${restock(state)}-${shop}-${slot}-${p.id}`;
    if (out.some(o => o.key === key)) continue;
    const condition = Math.round((K ? K.condition(roll) : 0.7 + roll() * 0.3) * 100) / 100;
    out.push({ key, slot, id: p.id, condition, price: charge(shop, slot, condition, undefined, p.id) });
  }
  // And always one to wear (Finn, 2026-12-29: "Needs to be way easier to find headlamps"), beside the two: the simplest if you have none, else each shop a different one. No dice, so what else it sells is as it was.
  const worn = out.some(o => o.slot === 'headlamp') ? [] : lamps.filter(([slot, p]) => slot === 'headlamp' && p.lumens <= LIGHT_TIERS[tier]).map(([, p]) => p).sort((a, b) => a.lumens - b.lumens);
  const one = PARTS.headlamp.some(p => p.id !== 'none' && had(state, 'headlamp', p.id)) ? worn[(shop + restock(state)) % worn.length] : worn[0], tag = one && `${restock(state)}-${shop}-headlamp-${one.id}`;
  if (one) out.push({ key: tag, slot: 'headlamp', id: one.id, condition: 0.9, price: charge(shop, 'headlamp', 0.9, undefined, one.id) });
  return out.filter(o => !gone(state, o));
}

// The bike shop's brake counter (Finn, 2026-12-20: "at the new shop, you should be able to buy the hydraulic brakes"): two new
// hydraulic disc brakes a restock, each beside its maker's levers (the hose must match). [{ key, slot, id, condition: 1, price }]
export function brakeRack(shop, state) {
  if (keeps(WORKSHOPS[shop]) !== 'shop') return [];
  const roll = dice(shop * 541 + restock(state) * 8231 + 17), out = [];
  const pool = cut(state, shop, 'brakes', PARTS.brakes.filter(p => p.hydraulic && !p.base && p.year >= NEW_FROM && !had(state, 'brakes', p.id)));
  for (let tries = 0; out.filter(o => o.slot === 'brakes').length < 2 && tries < 20 && pool.length; tries++) {
    const b = from(pool, roll), id = colourway('brakes', b.id, roll() * 97), key = `${restock(state)}-${shop}-brakes-${id}`;
    if (out.some(o => o.key === key)) continue;
    out.push({ key, slot: 'brakes', id, condition: 1, price: charge(shop, 'brakes', 1, undefined, id) });
    const lever = cut(state, shop, 'levers', PARTS.levers.filter(q => q.hose === b.hose && !q.base && !had(state, 'levers', q.id))).sort((a, c) => (c.year ?? 0) - (a.year ?? 0))[0];
    const lkey = lever && `${restock(state)}-${shop}-levers-${lever.id}`;
    if (lever && !out.some(o => o.key === lkey)) out.push({ key: lkey, slot: 'levers', id: lever.id, condition: 1, price: charge(shop, 'levers', 1, undefined, lever.id) });
  }
  return out.filter(o => !gone(state, o));
}

// Forks on a rack (forks.js; Finn, 2026-12-28: "make a fork shop? or have forks in the shops maybe"; "fork racks?" and "yeah", 2026-12-29): [how many a restock, which ones], by kind of shop. The framebuilder has some
// of everything, Red Ferrule nearly the lot, the others a few of the kind they'd have. Taken in turn from the different steerer and wheel sizes, so there is something for most bikes. The town shops that go deep on one
// thing have none; a maker's shed has its own maker's (making.js). Dice of its own: no shelf changed. One bought today is still dealt and then left out, so the rest stay where they hang. [{ key, slot, id, condition, price }]
export const FORK_RACK = 9;
const FORKS_AT = { frames: [FORK_RACK], colours: [18], touring: [6, p => p.look.bosses || p.plus || p.give > 1], collector: [5, p => p.year < OLD_BEFORE], race: [3, p => p.year >= 2012], shop: [4, p => p.year >= NEW_FROM], coop: [3, p => WIDE_SHOPS || p.year < OLD_BEFORE] };
export function forkRack(shop, state) {
  const kind = keeps(WORKSHOPS[shop]), [most, fits] = FORKS_AT[kind] ?? MORE[kind]?.forks ?? [0], K = kind !== 'frames' && kindOf(shop); if (!most) return [];
  const roll = dice(shop * 613 + restock(state) * 9043 + 29), out = [], kinds = new Map(), key = id => `${restock(state)}-${shop}-fork-${id}`;
  for (const p of cut(state, shop, 'fork', PARTS.fork.filter(p => p.id !== 'none' && !had(state, 'fork', p.id) && (!fits || fits(p)) && (!K || !WIDE_SHOPS || p.fat || p.plus)))) { const k = `${p.wheel}|${p.steerer}`; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push([roll(), p]); }
  const decks = [...kinds.values()].map(l => l.sort((a, b) => a[0] - b[0]).map(q => q[1])).sort((a, b) => b.length - a.length);
  for (let i = 0; out.length < most && decks.some(d => d.length); i++) {
    const p = decks[i % decks.length].shift(); if (!p) continue;
    const condition = Math.round((K ? K.condition(roll) : 0.85 + roll() * 0.15) * 100) / 100;
    out.push({ key: key(p.id), slot: 'fork', id: p.id, condition, price: charge(shop, 'fork', condition, undefined, p.id) });
  }
  return out.filter(o => !gone(state, o));
}

// The back room (localbook.js BACKROOMS): a shed whose keeper a local has sent you to (state.backs) has a speciality out the back,
// six pieces a restock, looked after, a little dearer than the shelf, kinds of part mixed as evenly as there are.
export const backOf = shop => (LOCALS[MAP_ID] ?? []).flatMap(a => a.leads).find(l => l.back && l.at === `shop:${WORKSHOPS[shop].name}`)?.back ?? null;
export const BACK_ROOM = 6;
export function backRoom(shop, state) {
  const id = backOf(shop);
  if (!id || !state.backs?.includes(shop)) return [];
  const roll = dice(shop * 677 + restock(state) * 9973 + 23), out = [], pool = inBack(id, PARTS).filter(([slot, p]) => !had(state, slot, p.id) && cut(state, shop, slot, [p]).length);
  const slots = [...new Set(pool.map(([slot]) => slot))];
  for (let tries = 0; out.length < BACK_ROOM && tries < 80 && slots.length; tries++) {
    const slot = slots[tries % slots.length], p = from(pool.filter(q => q[0] === slot), roll)[1], key = `${restock(state)}-${shop}-back-${slot}-${p.id}`;
    if (out.some(o => o.key === key)) continue;
    const condition = Math.round((0.75 + roll() * 0.25) * 100) / 100;
    out.push({ key, slot, id: p.id, condition, price: charge(shop, slot, condition, 1.2, p.id) });
  }
  return out.filter(o => !gone(state, o));
}

// The free bin: one tired part per workshop per restock, or null once it has been taken.
export function freeBin(shop, state) {
  if (state.bins[shop] === restock(state)) return null;
  const roll = dice(shop * 31 + restock(state) * 977 + 5);
  let slot, part;
  do { slot = from(['tyres', 'bars', 'grips', 'saddle', 'pedals', 'brakes', 'levers', 'hubs', 'chain', 'shifters', 'frontMech', 'rims', 'spokes', 'stem', 'rotors', 'headset', 'ringBolts', 'crankCaps'], roll); part = from(cut(state, shop, slot, plain(slot)), roll); } while (part.id === 'none');
  return { slot, id: colourway(slot, part.id, roll() * 97), condition: Math.round((0.25 + roll() * 0.25) * 100) / 100 };
}

// Riding along: the odometer, and the oil on the chain going. Parts don't wear (Finn, 2026-12-29: "cutting the whole tune-up feature").
export function rolled(state, metres) {
  state.odo += metres;
  if (!state.free) state.lubed = Math.max(0, (state.lubed || 0) - metres);
}
export const LUBED_POWER = 1.02;       // what an oiled chain gives, beside any other (a guess): a bottle has to do something

// A landing knocks the wheels out of true: nothing under 4.5 m/s, and a big drop takes a few percent (about 2% at 7 m/s
// off a sound wheel), and no more than KNOCK_MOST's however far the fall (Finn, 2026-12-26: "fall damage is 0": a big one is not to bend a wheel by itself). strength is wheelStrength() of the build; true never drops below 30%.
export const KNOCK_MOST = 8;           // m/s
export function knock(state, impact, strength) {
  if (state.free || impact < 4.5) return 0;
  const loss = 0.006 * (Math.min(impact, KNOCK_MOST) - 4.5) ** 1.5 / strength;
  state.true = Math.max(0.3, (state.true ?? 1) - loss);
  return loss;
}
