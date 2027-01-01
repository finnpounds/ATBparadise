// Packing (Finn, 2026-12-20: "it's kind of annoying and not in the spirit of the best day ever to go out and find like 3 cranksets
// and then be like so weighed down ... it'd be kind of cool if like that was managed by the basket. And, you know, you got a little
// heavier when you had a bunch of stuff and you can kind of see it in the bike, like stack up ... pack things in little bags. Be like,
// okay, I want my tools on this handlebar stem bag ... or maybe on a seat bag of a certain size"). No rendering: bikeMesh.js draws
// what rides in the open racks and baskets, and the backpack.
//
// Five places on the bike take a rack or a bag (catalogue.js BAGS), each with so many whole spaces (`carry`). Trip gear goes into them, a thing in one bag; little things (a camera, a kendama, smokes)
// are in your pockets and take none (Finn, 2027-01-01, picked "See-through bags on the bike": "make a cool visual menu ... you should be able to equip them if they fit inside the certain like bags or racks").
// What doesn't fit is in the backpack, never a limit; in No Hurry a tent, a bed, a stove, a bottle and the big toys stay at your house instead (athome.js), so there bags and racks matter.
// The latest finds are seen on the bike too (`state.load`) until you stop at a workshop or your garage. That is looks only: they take no space and weigh nothing, since every part you own is in My parts
// wherever you are (Finn, 2027-01-01: "you just kind of have the parts in your inventory"). The rest weighs something: the bike gets a little slower to get going and up hills, and weight up front
// slows the steering.
import { PARTS, BAGS, placeOf, bagRoom, title } from './catalogue.js';
import { kitOf } from './breakdowns.js';
import { camp, bagId, bagOf, pushing, SHELTERS, CHAIRS } from './camp.js';
import { house } from './athome.js';
import { meals } from './snacks.js';
import { unlimited } from './unlimited.js';
import { CLOTH } from './apparel.js';
import { SLINGS, RIFLES, SHOTGUNS } from './gear.js';
import { yours, hasKendama } from './yours.js';
import { hasSkis, onNow } from './skishop.js';
import * as US from './units.js';
import { nameIt } from './freight.js';
import { oneFrame } from './spares.js';

// Places, and what to call each. strap: what rides strapped to the bars of a bike with no bag at all, in No Hurry. house: not with you.
export const PLACES = ['rack', 'cargo', 'seatbag', 'framebag', 'stembag', 'trailer', 'strap', 'pocket', 'back', 'house'];
const NAMES = { cargo: 'front', rack: 'rear', seatbag: 'under the saddle', framebag: 'frame bag', stembag: 'stem bag', pocket: 'pockets', trailer: 'trailer', strap: 'straps on the bars', back: 'backpack', house: 'house' };
const OPEN = ['porteur', 'basket', 'rear', 'panniers'];   // a rack or basket: what is on it shows, and a thing too big for a bag can be strapped on it
// Where a thing goes first when it has no place of its own yet: bulky things at the ends, heavy ones in the middle.
const NICE = { shelter: ['cargo', 'rack', 'seatbag'], bed: ['seatbag', 'rack', 'cargo'], coffee: ['framebag', 'stembag'], water: ['stembag', 'framebag'], food: ['framebag'], tools: ['stembag', 'seatbag', 'framebag'], parcel: ['cargo', 'rack', 'trailer'] };
const FIRST = ['shelter', 'bed', 'coffee', 'water'];      // a night out: packed before anything else

// Found parts too big to go in a bag: on an open rack, or strapped across the backpack.
const BIG = ['frame', 'rims', 'bars', 'cargo', 'fenders', 'trailer', 'fork'];
// The racks and bags on a build (p from resolve()), by place: { slot, part, room, open }.
export function bagsOn(p) {
  const bags = BAGS.filter(s => p[s] && p[s].id !== 'none' && placeOf(p[s]) === s).map(s => ({ slot: s, part: p[s], room: p[s].carry, open: OPEN.includes(p[s].type) }));
  if (p.trailer?.carry) bags.push({ slot: 'trailer', part: p.trailer, room: p.trailer.carry, open: true });
  const { bed, brand } = p.frame;               // a cargo bike's load bed is part of the frame, in the front rack's place
  return bed ? [{ slot: 'cargo', part: { id: 'bed', brand, name: 'load bed', type: 'bed', carry: bed.carry }, room: bed.carry, open: true }, ...bags] : bags;
}
// Is what doesn't fit left at the house? In No Hurry, but for unlimited inventory and free build.
export const strict = state => house.on && !unlimited(state) && !state.free;
const STRAP = { slot: 'strap', part: null, room: 1, open: false };
// Where things can go on the bike as it is now.
export const onTop = t => t.size !== 1 || t.key === 'bed' || t.big;      // with panniers: what lies on the rack between the two bags; the rest is inside them
export const placesOn = (state, p) => { const bags = bagsOn(p); return bags.length || !strict(state) ? bags : [STRAP]; };
// Room for parcels: every bag's, or a pocket's worth with none.
export const room = (state, p) => unlimited(state) ? Infinity : bagRoom(p) + (p.trailer?.carry ?? 0);

// Everything carried, as things to pack: { key, name, size (spaces; 0 takes none), kg, leave (stays at the house in No Hurry when there is no room), big (too big for a bag), small (in a pocket, always),
// part (a found part: { slot, id }), kind (how bikeMesh draws it), look (how tripgear.js does) }.
export function things(state) {
  const out = [], free = unlimited(state), n = x => free ? Math.min(x, 6) : x;
  const add = o => out.push({ leave: false, big: false, small: o.size === 0, look: 'box', ...o }), pocket = o => add({ kind: 'small', ...o, size: 0 });
  const k = kitOf(state), c = camp(state), sh = SHELTERS[c.shelter], bed = bagOf(state), pots = state.pantry;
  // A night out. In the wheelbarrow, if you are pushing it, it is not on the bike.
  if (sh && !pushing(state)) add({ key: 'shelter', name: sh.name, kind: 'shelter', look: c.shelter, size: sh.room, kg: { hot: 4.5, tent: 1.4 }[c.shelter] ?? 0.6, leave: true });
  if (bed && !pushing(state)) add({ key: 'bed', name: bed.name, kind: 'bed', look: bagId(state), size: bed.room, small: false, kg: 1.1, leave: bed.room > 0 });
  if (state.stove) add({ key: 'coffee', name: state.beans > 0 ? 'Stove and coffee' : 'Camp stove', kind: 'small', look: 'stove', size: 1, kg: 0.6 + 0.3 * (!!pots?.aeropress + !!pots?.pourover), leave: true });
  else if (state.beans > 0) pocket({ key: 'coffee', name: 'Coffee beans', kg: 0.25 });
  const flask = spareBottle(state);
  if (flask) add({ key: 'water', name: title(flask), kind: 'bottle', look: 'bottle', size: 1, kg: 0.5, leave: true });
  if (k.roll || k.tubes) add({ key: 'tools', name: k.roll ? 'Tool roll' : 'Spare tubes', kind: 'roll', look: 'tools', size: 1, kg: (k.roll ? 0.8 : 0) + 0.1 * Math.min(k.tubes, 6) });
  const food = pots ? meals(state).reduce((t, [, m]) => t + m, 0) : 0;
  if (food) add({ key: 'food', name: food > 1 ? `Camp food, ${food} meals` : 'Camp food', kind: 'small', look: 'food', size: 1, kg: 0.2 * Math.min(food, 6) });
  for (const q of state.parcels ?? []) add({ key: `parcel:${q.key}`, name: nameIt(q)[0].toUpperCase() + nameIt(q).slice(1), kind: 'parcel', look: 'parcel', size: q.size, kg: 1.2 * q.size });
  if (pots?.cooler) add({ key: 'cooler', name: `Steel cooler${state.beers > 0 ? `, ${n(state.beers)} beer${state.beers === 1 ? '' : 's'} in it` : ''}`, kind: 'small', look: 'cooler', size: 1, kg: 2.5 + 0.37 * n(state.beers || 0) });
  else if (state.beers > 0) add({ key: 'beer', name: `Beer, ${n(state.beers)} can${state.beers === 1 ? '' : 's'}`, kind: 'beer', look: 'beer', size: 1, kg: 0.37 * n(state.beers) });
  if (CHAIRS[c.chair]) add({ key: 'chair', name: CHAIRS[c.chair].name, kind: 'small', look: 'chair', size: c.chair === 'rocker' ? 2 : 1, kg: CHAIRS[c.chair].kg, leave: true });
  if (state.boats?.oru && !state.boats.afloat) add({ key: 'oru', name: 'Crease kayak, folded', kind: 'oru', look: 'oru', size: 2, kg: 9.1, big: true, leave: true });   // boats.js
  if (state.boats?.raft) add({ key: 'raft', name: 'Packraft, rolled up', kind: 'small', look: 'raft', size: 1, kg: 2.4, leave: true });
  if (state.smokes > 0) pocket({ key: 'smokes', name: 'Smokes', kg: 0.02 });
  if (state.lube > 0) pocket({ key: 'lube', name: 'Chain lube', kg: 0.15 });
  // Hobby gear: in Story mode only what you were given or bought there (yours.js).
  const rods = yours(state, 'rods', true);
  if (rods.length) add({ key: 'rod', name: rods.length > 1 ? `${rods.length} rods and tackle` : 'Rod and tackle', kind: 'rod', look: 'rod', size: 1, kg: 0.5 + 0.15 * rods.length, leave: true });
  const g = { ...state.gear, discs: yours(state, 'discs'), slings: yours(state, 'slings') };
  if (g.discs?.length) add({ key: 'discs', name: `${g.discs.length} disc${g.discs.length > 1 ? 's' : ''}`, kind: 'discs', look: 'discs', size: g.discs.length > 2 ? 1 : 0, kg: 0.17 * g.discs.length });
  if (g.slings?.length) { const long = g.slings.some(id => ['lever', 'pump', 'auto', 'crossbow', 'blow'].includes(SLINGS[id]?.type)), more = long || g.slings.some(id => SLINGS[id]?.type && SLINGS[id].type !== 'sling');
    add({ key: 'slings', name: g.slings.map(id => SLINGS[id]?.name).filter(Boolean).slice(0, 2).join(', ') + (g.slings.length > 2 ? ` and ${g.slings.length - 2} more` : ''), kind: 'small', look: 'longgun',
      size: long ? 2 : more ? 1 : 0, kg: g.slings.reduce((s, id) => s + (SLINGS[id]?.type === 'sling' || !SLINGS[id]?.type ? 0.2 : SLINGS[id].type === 'crossbow' ? 2.9 : SLINGS[id].type === 'auto' ? 3.5 : SLINGS[id].type === 'blow' ? 0.4 : 1.1), 0), big: long }); }
  const long = [...(g.locker?.rifles ?? []).map(id => RIFLES[id]), ...(g.locker?.shotguns ?? []).map(id => SHOTGUNS[id])].filter(Boolean);
  if (long.length) add({ key: 'longguns', name: long.map(q => q.name).slice(0, 2).join(', ') + (long.length > 2 ? ` and ${long.length - 2} more` : ''), kind: 'small', look: 'longgun', size: 2, kg: long.reduce((s, q) => s + q.kg, 0), big: true });
  const cams = yours(state, 'cams');     // everyone starts with the disposable (gear.js camerasOf)
  if (cams.length) pocket({ key: 'camera', name: cams.length > 1 ? `${cams.length} cameras` : 'Camera', kg: 0.4 * cams.length });
  const vids = yours(state, 'vids');     // and with the camcorder (filming.js videosOf)
  if (vids.length) pocket({ key: 'video', name: vids.length > 1 ? `${vids.length} video cameras` : 'Camcorder', kg: 0.7 * vids.length });
  // Binoculars and the kendama everyone has (gear.js, activities.js); trail tools once bought (trailwork.js).
  const glass = yours(state, 'glass').length;
  if (glass) pocket({ key: 'glass', name: glass > 1 ? `${glass} pairs of binoculars` : 'Binoculars', kg: 0.6 * glass });
  if (hasKendama(state)) pocket({ key: 'kendama', name: 'Kendama', kg: 0.15 });
  const tools = Object.entries({ saw: 'Saw', mcleod: 'McLeod', hammer: 'Hammer', wrench: 'Wrench', axe: 'Axe', loppers: 'Loppers', spade: 'Spade' }).filter(([id]) => state.tools?.[id]);
  if (tools.length) add({ key: 'trailtools', name: tools.length > 2 ? `Trail tools, ${tools.length} of them` : tools.map(([, n]) => n).join(', '), kind: 'small', look: 'axe',
    size: state.tools.mcleod ? 2 : 1, kg: (state.tools.saw ? 0.3 : 0) + (state.tools.axe ? 0.9 : 0) + (state.tools.hammer ? 0.7 : 0) + (state.tools.wrench ? 0.6 : 0) + (state.tools.mcleod ? 2.3 : 0), big: !!state.tools.mcleod });
  (state.load ?? []).forEach((f, i) => {
    if (f.slot === 'cloth') return add({ key: `find:${i}:cloth:${f.id}`, name: CLOTH[f.id]?.name ?? 'Clothes', kind: 'cloth', size: 0, kg: 0, part: f });
    const part = PARTS[f.slot]?.find(q => q.id === f.id);
    add({ key: `find:${i}:${f.slot}:${f.id}`, name: part ? title(part) : f.slot === 'drivetrain' ? 'A boxed groupset' : 'A part', kind: 'part', size: 0, kg: 0, big: BIG.includes(f.slot), part: f });
  });
  return out;
}
// A bottle you own that isn't on the frame: it can ride in a bag, where a frame bag has taken its place.
const spareBottle = state => state.owned?.bottle && (state.build?.bottle ?? 'none') === 'none' ? PARTS.bottle.find(b => b.drink && b.id in state.owned.bottle) ?? null : null;
// What a bottle in a bag does for the legs (tune.js `drink`): as much as it does on the frame.
export const drinkIn = (state, p) => packed(state, p).some(t => t.key === 'water' && t.at !== 'house') ? spareBottle(state).drink : 0;

// Where everything goes: [{ ...thing, at }] with at a bag's slot, 'pocket', 'back' or, in No Hurry, 'house'. What you chose (state.pack) is kept while it fits. The rest goes where such a thing
// usually does, a night out's four things first; if that leaves something out, the snuggest bag for each, if that leaves out less.
const wish = (state, t) => state.pack?.[t.part ? 'finds' : t.key];      // a bag's slot; 'back' or 'house' (taken off by you); 'wait' (there was no room: it comes along when the bags change)
const holds = (b, t) => !t.big || b.open;
export function packed(state, p) {
  const bags = placesOn(state, p), list = things(state), home = strict(state), rank = t => t.leave && FIRST.includes(t.key) ? 0 : t.kind === 'parcel' ? 1 : 2;
  const order = list.filter(t => t.size).map(t => ({ t, want: wish(state, t) })).sort((a, b) => (!!b.want - !!a.want) || rank(a.t) - rank(b.t) || b.t.size - a.t.size);
  const lay = nice => {
    const left = Object.fromEntries(bags.map(b => [b.slot, b.room])), at = new Map(); let out = 0;
    for (const { t, want } of order) {
      const fits = bags.filter(b => holds(b, t) && left[b.slot] >= t.size).map(b => b.slot), off = home && t.leave ? 'house' : 'back';
      let to = want === 'house' || want === 'wait' || want === 'back' && off === 'back' ? off : fits.includes(want) ? want : null;
      if (!to) { to = (nice ? NICE[t.kind === 'parcel' ? 'parcel' : t.key]?.find(s => fits.includes(s)) : null) ?? fits.sort((a, b) => left[a] - left[b])[0] ?? off; if (to === off) out += t.size * (rank(t) ? 1 : 10); }
      if (to !== off) left[to] -= t.size;
      at.set(t, to);
    }
    return { at, out };
  };
  let best = lay(true); if (best.out) { const snug = lay(false); if (snug.out < best.out) best = snug; }
  const deck = (b => b.some(q => q.slot === state.pack?.finds) ? state.pack.finds : b[0]?.slot ?? 'back')(bags.filter(b => b.open));
  for (const t of list) t.at = best.at.get(t) ?? (t.part ? deck : 'pocket');
  return list;
}
// What is not with you, kept for the rest of the game to ask (athome.js). Called whenever the load may have changed.
export function stow(state, p) {
  const bags = bagsOn(p).map(b => b.part.id).join(), had = state.pack ??= {};
  for (const k of Object.keys(had)) if (had[k] === 'wait' && had.bags !== bags || k.startsWith('parcel:') && !state.parcels?.some(q => k === `parcel:${q.key}`)) delete had[k];
  had.bags = bags;
  const list = packed(state, p);
  house.away.clear();
  for (const t of list) if (t.at === 'house') house.away.add(t.key);
  return list;
}

// What goes on a trailer by itself, when you own it: your skis and your board, lashed on top. They come out of your bag as ever, trailer or no trailer (gearout.js), so they weigh nothing here: looks only.
export function lashed(state, p) {
  if (!p.trailer?.carry) return [];
  const skis = hasSkis(state) && onNow(state), out = [];
  if (hasSkis(state)) out.push({ key: `skis:${skis?.id ?? ''}`, kind: 'skis', at: 'trailer', size: 0, kg: 0, long: skis?.long ?? 1.65, top: skis?.top ?? 0xc8443a, tip: skis?.tip ?? 0x22262c });
  if (state.skate) out.push({ key: 'board', kind: 'board', at: 'trailer', size: 0, kg: 0 });
  return out;
}

// How a thing would go in each place on the bike, the others as they are: [{ slot, part, room, used, ok, short (spaces too few), say }].
export function fitting(state, p, key) {
  const list = packed(state, p), t = list.find(q => q.key === key);
  return placesOn(state, p).map(b => {
    const used = list.reduce((n, q) => n + (q.at === b.slot && q !== t ? q.size : 0), 0), short = t ? Math.max(0, t.size - (b.room - used)) : 0, ok = !!t && !short && holds(b, t);
    return { ...b, used, ok, short, say: !t ? '' : !holds(b, t) ? 'Needs an open rack' : b.room < t.size ? 'Too small' : !short ? b.room - used === t.size ? 'Fits just right' : 'Fits' : used >= b.room || !strict(state) ? 'Full' : `${short} space${short > 1 ? 's' : ''} short` };
  });
}
// Keep a thing in a place from now on. Finds are chosen for as a group: the next one goes there too.
export function packAt(state, key, at) { (state.pack ??= {})[key.startsWith('find:') ? 'finds' : key] = at; }
// On you (pockets, backpack) rather than on the bike.
export const onYou = at => at === 'pocket' || at === 'back';
// Where a thing goes when it comes off the bike.
export const offAt = (state, t) => strict(state) && t.leave ? 'house' : 'back';
// Put a thing in a place by hand. All else stays where it is: nothing hops to another bag on its own.
export function put(state, p, key, at) {
  for (const t of packed(state, p)) if (t.size) packAt(state, t.key, ['back', 'house'].includes(t.at) ? ['back', 'house'].includes(wish(state, t)) ? wish(state, t) : 'wait' : t.at);
  packAt(state, key, at);
}
// Everything where it goes best. home: at your house or a shop, where what you left behind can come along again.
export function packAll(state, home) {
  for (const [k, at] of Object.entries(state.pack ?? {})) if (k !== 'finds' && k !== 'bags' && (home || at !== 'house')) delete state.pack[k];
}
// The least to take out for a thing to go in: { slot, out: [things], to: [where each goes] }, or null. home: as in packAll; out on the trail nothing can be sent to the house.
export function makeRoom(state, p, key, home) {
  const list = packed(state, p), t = list.find(q => q.key === key), all = fitting(state, p, key); let best = null;
  for (const b of all) {
    if (!t || b.room < t.size || !holds(b, t)) continue;
    const spare = Object.fromEntries(all.map(q => [q.slot, q.room - q.used])), out = [], to = []; let need = b.short;
    for (const q of list.filter(q => q.at === b.slot && q !== t && q.size).sort((x, y) => FIRST.includes(x.key) - FIRST.includes(y.key) || x.size - y.size)) {
      if (need <= 0) break;
      const other = all.find(o => o.slot !== b.slot && holds(o, q) && spare[o.slot] >= q.size)?.slot, at = other ?? offAt(state, q);
      if (at === 'house' && !home) continue;
      if (other) spare[other] -= q.size;
      out.push(q); to.push(at); need -= q.size;
    }
    const cost = out.reduce((n, q, i) => n + q.size * (['house', 'back'].includes(to[i]) ? FIRST.includes(q.key) ? 9 : 3 : 1), 0);
    if (need <= 0 && (!best || cost < best.cost)) best = { slot: b.slot, out, to, cost };
  }
  return best;
}
// What a night out takes, and whether you have it: [{ id, name, key, got (owned), on (with you) }].
export function nightOut(state, p, list = packed(state, p)) {
  const with_ = key => { const t = list.find(q => q.key === key); return { got: !!t, on: !!t && t.at !== 'house' }; }, c = camp(state), barrow = pushing(state);
  const stove = state.stove ? with_('coffee') : { got: false, on: false }, water = (p.bottle?.drink ?? 0) > 0 ? { got: true, on: true, frame: true } : with_('water');
  return [['shelter', 'Shelter', barrow && c.shelter ? { got: true, on: true } : with_('shelter')], ['bed', 'Bed', barrow && c.bag ? { got: true, on: true } : with_('bed')], ['coffee', 'Stove', stove], ['water', 'Water', water]].map(([key, name, o]) => ({ key, name, ...o }));
}
export const placeName = at => NAMES[at] ?? at;

// Up front counts in No Hurry only, where you choose what goes in which bag: elsewhere the bags are for looks (Finn, 2027-01-01, yes to it), and a full front bag steers as an empty one.
// What it all weighs, and how much is up front: { kg, front, back (on the rider) }. Nothing, with unlimited inventory or in free build.
export function weight(state, p) {
  if (unlimited(state) || state.free) return { kg: 0, front: 0, back: 0 };
  const list = packed(state, p).filter(t => t.at !== 'house'), sum = f => list.filter(f).reduce((n, t) => n + t.kg, 0);
  return { kg: sum(() => true), front: !strict(state) ? 0 : sum(t => t.at === 'cargo') * (p.frame.bed ? 0.4 : 1) + sum(t => t.at === 'stembag'),   // a load bed is fixed to the frame, low, and doesn't turn with the bars
    back: sum(t => t.at === 'back') };
}
// The ride with it all on: heavier to get going and up hills, and slower to steer with weight on the front.
export const felt = kg => 8 * (1 - Math.exp(-Math.max(0, kg) / 16));
export function laden(tune, w) {
  if (!w.kg) return tune;
  // Felt, not punishing (Finn, 2026-12-20, with a full load: "going a little too slow climbing up the gravel"): the first few
  // kilos count nearly whole, and however much is piled on it rides like 8 kg at most (`felt`).
  tune.mass = (tune.mass ?? 1) + felt(w.kg) / 90;
  tune.quick = (tune.quick ?? 1) / (1 + 0.015 * felt(w.front));
  return tune;
}

// A part found out on the trails: seen on the bike until you next stop somewhere. Not in free build.
export function carryHome(state, slot, id) {
  if (state.free || slot === 'paint') return;
  state.load = oneFrame([...state.load ?? [], { slot, id }]);
}
// The finds off the racks, at a workshop or home: returns how many there were.
export function dropOff(state) {
  const n = (state.load ?? []).length;
  state.load = [];
  return n;
}
// A part fitted to the bike is off the pile, and so is a shirt put on; a part no longer owned (sold, stored on a garage bike) too.
export function settle(state) {
  const before = (state.load ?? []).length;
  state.load = (state.load ?? []).filter(f => f.slot === 'cloth' ? state.closet?.includes(f.id) && !Object.values(state.kit ?? {}).includes(f.id) : f.slot === 'drivetrain' || (state.build[f.slot] !== f.id && f.id in (state.owned[f.slot] ?? {})));
  return before !== state.load.length;
}
// What is riding along, in words: "3 found parts", "a found part and 2 pieces of clothing". "" with nothing.
export function loadWords(state) {
  const all = state.load ?? [], c = all.filter(f => f.slot === 'cloth').length, n = all.length - c;
  return [n && (n > 1 ? `${n} found parts` : 'a found part'), c && (c > 1 ? `${c} pieces of clothing` : 'a piece of clothing')].filter(Boolean).join(' and ');
}
// For the HUD and the Cargo tab: "4.2 kg on the bike · 3 found parts".
export function summary(state, p) {
  const w = weight(state, p), n = loadWords(state);
  return [w.kg >= 0.05 ? `${US.pounds(w.kg, 1)} on the bike` : null, n ? `${n} riding along` : null].filter(Boolean).join(' · ');
}
