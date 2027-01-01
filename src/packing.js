// Packing (Finn, 2026-12-20: "it's kind of annoying and not in the spirit of the best day ever to go out and find like 3 cranksets
// and then be like so weighed down ... it'd be kind of cool if like that was managed by the basket. And, you know, you got a little
// heavier when you had a bunch of stuff and you can kind of see it in the bike, like stack up ... pack things in little bags. Be like,
// okay, I want my tools on this handlebar stem bag ... or maybe on a seat bag of a certain size"). No rendering: bikeMesh.js draws
// what rides in the open racks and baskets, and the backpack.
//
// Five places on the bike take a rack or a bag (catalogue.js BAGS). Everything you carry is packed into one of them, into your
// pockets (small things) or into a backpack (anything else: never a limit). The latest finds are seen on the bike too
// (`state.load`) until you stop at a workshop or your garage. That is looks only, and they weigh nothing: every part you own is in My parts
// wherever you are (Finn, 2027-01-01: "you just kind of have the parts in your inventory"). The rest weighs something: the bike gets a little slower to get going and up hills, and weight up front
// slows the steering. Parcels and the camp kit still need room in the bags, as before (`room`).
import { PARTS, BAGS, placeOf, bagRoom, title } from './catalogue.js';
import { kitOf } from './breakdowns.js';
import { camp, kitRoom, SHELTERS, CHAIRS } from './camp.js';
import { unlimited } from './unlimited.js';
import { CLOTH } from './apparel.js';
import { DISCS, SLINGS, RIFLES, SHOTGUNS } from './gear.js';
import { yours, hasKendama, rule } from './yours.js';
import { hasSkis, onNow } from './skishop.js';
import * as US from './units.js';
import { nameIt } from './freight.js';

// Places, in the order things are packed when they have no place of their own, and what to call each.
export const PLACES = ['rack', 'cargo', 'seatbag', 'framebag', 'stembag', 'pocket', 'trailer', 'back'];
const NAMES = { cargo: 'front', rack: 'rear', seatbag: 'under the saddle', framebag: 'frame bag', stembag: 'stem bag', pocket: 'pockets', trailer: 'trailer', back: 'backpack' };
const SMALL_FIRST = ['stembag', 'seatbag', 'framebag', 'pocket', 'cargo', 'rack'];   // little things go in the little bags, if there are any
const POCKETS = 0.5;                 // room in a jersey's pockets, for little things only
const OPEN = ['porteur', 'basket', 'rear', 'panniers'];   // a rack or basket: what is on it shows, and a part too big for a bag can be strapped on it

// A found part's room and weight (kg) by slot; rough real weights. A frame or a rim is big: no bag takes it.
const SIZE = { frame: [2, 2.4, true], tyres: [1, 0.7], rims: [1, 0.5, true], spokes: [0.25, 0.3], hubs: [0.5, 0.4], bars: [1, 0.4, true], grips: [0.25, 0.1],
  cranks: [0.5, 0.8], frontMech: [0.25, 0.15], rearMech: [0.25, 0.25], cassette: [0.25, 0.3], chain: [0.25, 0.3], shifters: [0.25, 0.1], frontShifter: [0.25, 0.1], shiftHousing: [0.25, 0.1],
  brakeHousing: [0.25, 0.1], stem: [0.25, 0.3], headset: [0.25, 0.1], adapter: [0.25, 0.25], ringBolts: [0.1, 0.02], crankCaps: [0.1, 0.02], brakes: [0.5, 0.35], rotors: [0.25, 0.15],
  levers: [0.25, 0.2], saddle: [0.5, 0.4], pedals: [0.5, 0.35], cargo: [1, 1, true], kickstand: [0.5, 0.4], light: [0.25, 0.2], post: [0.5, 0.35], fenders: [1, 0.5, true], bottle: [0.25, 0.2], pump: [0.25, 0.25], trailer: [2, 7, true], fork: [1, 1.2, true], drivetrain: [1.5, 2.5] };
export const sizeOf = slot => SIZE[slot] ?? [0.5, 0.4];
// Clothes found by the trail ride along the same way (`{ slot: 'cloth', id }`): a coat takes a bag's half, a tee or a pair of socks next to nothing.
const CLOTH_SIZE = { over: [0.5, 0.6], bottoms: [0.25, 0.4], shoes: [0.5, 0.7], cleats: [0.5, 0.7], head: [0.25, 0.1] };
const clothSize = id => CLOTH_SIZE[CLOTH[id]?.slot] ?? [0.25, 0.2];

// The racks and bags on a build (p from resolve()), by place: { slot, part, room, open }.
export function bagsOn(p) {
  const bags = BAGS.filter(s => p[s] && p[s].id !== 'none' && placeOf(p[s]) === s).map(s => ({ slot: s, part: p[s], room: p[s].carry, open: OPEN.includes(p[s].type) }));
  if (p.trailer?.carry) bags.push({ slot: 'trailer', part: p.trailer, room: p.trailer.carry, open: true });
  const { bed, brand } = p.frame;               // a cargo bike's load bed is part of the frame, in the front rack's place
  return bed ? [{ slot: 'cargo', part: { id: 'bed', brand, name: 'load bed', type: 'bed', carry: bed.carry }, room: bed.carry, open: true }, ...bags] : bags;
}
// Room for parcels and the camp kit: every bag's, or a pocket's worth with none.
export const room = (state, p) => unlimited(state) ? Infinity : bagRoom(p) + (p.trailer?.carry ?? 0);

// Everything carried, as things to pack: { key, name, size, kg, must (a parcel or the camp kit: never in a pocket),
// big (too big for a bag), small (fits a pocket), part (a found part: { slot, id }), kind (how bikeMesh draws it) }.
export function things(state) {
  const out = [], free = unlimited(state), n = x => free ? Math.min(x, 6) : x;
  const add = o => out.push({ must: false, big: false, small: o.size <= 0.25, ...o });
  const k = kitOf(state);
  if (k.roll || k.tubes) add({ key: 'tools', name: k.roll ? 'Tool roll' : 'Spare tubes', kind: 'roll', size: 0.25, kg: (k.roll ? 0.8 : 0) + 0.1 * Math.min(k.tubes, 6) });
  if (state.pantry?.cooler) add({ key: 'cooler', name: `Steel cooler${state.beers > 0 ? `, ${n(state.beers)} beer${state.beers === 1 ? '' : 's'} in it` : ''}`, kind: 'small', size: 0, kg: 2.5 + 0.37 * n(state.beers || 0) });
  else if (state.beers > 0) add({ key: 'beer', name: `Beer, ${n(state.beers)} can${state.beers === 1 ? '' : 's'}`, kind: 'beer', size: state.beers > 6 && !free ? 1 : 0.5, kg: 0.37 * n(state.beers) });
  if (state.smokes > 0) add({ key: 'smokes', name: 'Smokes', kind: 'small', size: 0.1, kg: 0.02 });
  if (state.beans > 0 || state.stove) add({ key: 'coffee', name: state.stove ? 'Coffee and the stove' : 'Coffee beans', kind: 'small', size: state.stove ? 0.5 : 0.25, kg: (state.stove ? 0.6 : 0.25) + 0.3 * (!!state.pantry?.aeropress + !!state.pantry?.pourover) });
  if (state.lube > 0) add({ key: 'lube', name: 'Chain lube', kind: 'small', size: 0.25, kg: 0.15 });
  const c = camp(state);
  if (kitRoom(state)) add({ key: 'camp', name: [SHELTERS[c.shelter]?.name, c.bag && 'sleeping bag and pad'].filter(Boolean).join(', '), kind: 'camp', size: kitRoom(state), kg: (c.shelter ? 1.2 : 0) + (c.bag ? 1.1 : 0), must: true });
  if (CHAIRS[c.chair]) add({ key: 'chair', name: CHAIRS[c.chair].name, kind: 'small', size: c.chair === 'hex' ? 0.5 : 0.25, kg: CHAIRS[c.chair].kg });
  for (const q of state.parcels ?? []) add({ key: `parcel:${q.key}`, name: nameIt(q)[0].toUpperCase() + nameIt(q).slice(1), kind: 'parcel', size: q.size, kg: 1.2 * q.size, must: true });
  if (state.boats?.oru && !state.boats.afloat) add({ key: 'oru', name: 'Crease kayak, folded', kind: 'oru', size: 1, kg: 9.1, big: true });   // boats.js
  if (state.boats?.raft) add({ key: 'raft', name: 'Packraft, rolled up', kind: 'small', size: 0.5, kg: 2.4 });
  // Hobby gear: in Story mode only what you were given or bought there (yours.js).
  const rods = yours(state, 'rods');
  if (rods.length) add({ key: 'rod', name: rods.length > 1 ? `${rods.length} rods and tackle` : 'Rod and tackle', kind: 'rod', size: 0.5, kg: 0.5 + 0.15 * rods.length });
  const g = { ...state.gear, discs: yours(state, 'discs'), slings: yours(state, 'slings') };
  if (g.discs?.length) add({ key: 'discs', name: `${g.discs.length} disc${g.discs.length > 1 ? 's' : ''}`, kind: 'discs', size: g.discs.length > 2 ? 0.5 : 0.25, kg: 0.17 * g.discs.length });
  if (g.slings?.length) add({ key: 'slings', name: g.slings.map(id => SLINGS[id]?.name).filter(Boolean).slice(0, 2).join(', ') + (g.slings.length > 2 ? ` and ${g.slings.length - 2} more` : ''),
    kind: 'small', size: g.slings.some(id => SLINGS[id]?.type && SLINGS[id].type !== 'sling') ? 1 : 0.25, kg: g.slings.reduce((s, id) => s + (SLINGS[id]?.type === 'sling' || !SLINGS[id]?.type ? 0.2 : SLINGS[id].type === 'crossbow' ? 2.9 : SLINGS[id].type === 'auto' ? 3.5 : SLINGS[id].type === 'blow' ? 0.4 : 1.1), 0), big: g.slings.some(id => ['lever', 'pump', 'auto', 'crossbow', 'blow'].includes(SLINGS[id]?.type)) });
  const long = [...(g.locker?.rifles ?? []).map(id => RIFLES[id]), ...(g.locker?.shotguns ?? []).map(id => SHOTGUNS[id])].filter(Boolean);
  if (long.length) add({ key: 'longguns', name: long.map(q => q.name).slice(0, 2).join(', ') + (long.length > 2 ? ` and ${long.length - 2} more` : ''), kind: 'small', size: 1, kg: long.reduce((s, q) => s + q.kg, 0), big: true });
  const cams = yours(state, 'cams');     // everyone starts with the disposable (gear.js camerasOf)
  if (cams.length) add({ key: 'camera', name: cams.length > 1 ? `${cams.length} cameras` : 'Camera', kind: 'small', size: cams.length > 1 ? 0.5 : 0.25, kg: 0.4 * cams.length });
  const vids = yours(state, 'vids');     // and with the camcorder (filming.js videosOf)
  if (vids.length) add({ key: 'video', name: vids.length > 1 ? `${vids.length} video cameras` : 'Camcorder', kind: 'small', size: vids.length > 1 ? 0.5 : 0.25, kg: 0.7 * vids.length });
  // Binoculars and the kendama everyone has (gear.js, activities.js); trail tools once bought (trailwork.js). Light, but they have a place too.
  const glass = yours(state, 'glass').length;
  if (glass) add({ key: 'glass', name: glass > 1 ? `${glass} pairs of binoculars` : 'Binoculars', kind: 'small', size: 0.25, kg: 0.6 * glass });
  if (hasKendama(state)) add({ key: 'kendama', name: 'Kendama', kind: 'small', size: 0.25, kg: 0.15 });
  const tools = Object.entries({ saw: 'Saw', mcleod: 'McLeod', hammer: 'Hammer', wrench: 'Wrench', axe: 'Axe', loppers: 'Loppers', spade: 'Spade' }).filter(([id]) => state.tools?.[id]);
  if (tools.length) add({ key: 'trailtools', name: tools.map(([, n]) => n).join(', '), kind: 'small',
    size: state.tools.mcleod ? 1 : 0.5, kg: (state.tools.saw ? 0.3 : 0) + (state.tools.axe ? 0.9 : 0) + (state.tools.hammer ? 0.7 : 0) + (state.tools.wrench ? 0.6 : 0) + (state.tools.mcleod ? 2.3 : 0), big: !!state.tools.mcleod });
  (state.load ?? []).forEach((f, i) => {
    if (f.slot === 'cloth') { const [size] = clothSize(f.id); return add({ key: `find:${i}:cloth:${f.id}`, name: CLOTH[f.id]?.name ?? 'Clothes', kind: 'cloth', size, kg: 0, part: f }); }
    const [size, , big] = sizeOf(f.slot), part = PARTS[f.slot]?.find(q => q.id === f.id);
    add({ key: `find:${i}:${f.slot}:${f.id}`, name: part ? title(part) : f.slot === 'drivetrain' ? 'A boxed groupset' : 'A part', kind: 'part', size, kg: 0, big: !!big, part: f });
  });
  return out;
}

// Where everything goes: [{ ...thing, at }] with at a bag's slot, 'pocket' or 'back'. What you chose (state.pack) is kept while
// it fits; the rest is packed biggest first into the place with most room left, little
// things into the pockets, anything left into the backpack.
export function packed(state, p) {
  const bags = bagsOn(p), left = Object.fromEntries(bags.map(b => [b.slot, b.room])), list = things(state);
  left.pocket = POCKETS;
  const ok = (t, at) => at === 'back' || (at === 'pocket' ? t.small && !t.must : at in left && (!t.big || bags.find(b => b.slot === at)?.open)) && (at === 'back' || left[at] >= t.size - 1e-9);
  const order = [...list].sort((a, b) => (b.must - a.must) || (b.size - a.size));
  const want = t => state.pack?.[t.part ? 'finds' : t.key.startsWith('parcel:') ? 'parcels' : t.key];
  for (const t of order) {
    const pref = want(t);
    // Little things into the first little bag with room; the rest into whichever bag has the most room left, so the load spreads
    // over the racks and basket (racks first on a tie).
    const fits = (t.small && !t.part ? SMALL_FIRST : PLACES).filter(at => at !== 'back' && (at !== 'pocket' || !t.part) && ok(t, at));
    t.at = pref && ok(t, pref) ? pref : (t.small && !t.part ? fits[0] : fits.reduce((a, b) => (a === undefined || left[b] > left[a] + 1e-9 ? b : a), undefined)) ?? 'back';
    if (t.at !== 'back') left[t.at] -= t.size;
  }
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

// Every place that takes a thing as things are packed now (the others where they are), in PLACES order.
export function placesFor(state, p, key) {
  const list = packed(state, p), t = list.find(q => q.key === key);
  if (!t) return [];
  const bags = bagsOn(p), used = {};
  for (const q of list) if (q !== t) used[q.at] = (used[q.at] ?? 0) + q.size;
  const fits = at => at === 'back' || (at === 'pocket' ? t.small && !t.must && (used.pocket ?? 0) + t.size <= POCKETS + 1e-9
    : bags.some(b => b.slot === at && (!t.big || b.open) && (used[at] ?? 0) + t.size <= b.room + 1e-9));
  return PLACES.filter(fits);
}
// Where else a thing could go, after where it is now: the next place along that takes it (for the Move button).
export function nextPlace(state, p, key) {
  const t = packed(state, p).find(q => q.key === key);
  if (!t) return null;
  const ok = placesFor(state, p, key), from = PLACES.indexOf(t.at);
  for (let i = 1; i <= PLACES.length; i++) { const at = PLACES[(from + i) % PLACES.length]; if (ok.includes(at)) return at; }
  return t.at;
}
// On you (pockets, backpack) or on the bike (a rack or bag).
export const onYou = at => at === 'pocket' || at === 'back';
// The other side: a thing on the bike comes onto you (a pocket if it is little and there is room, else the backpack); a thing on you
// goes into the bag on the bike with most room for it (little things into the little bags first). null if no bag on the bike takes it.
export function otherSide(state, p, key) {
  const t = packed(state, p).find(q => q.key === key);
  if (!t) return null;
  const ok = placesFor(state, p, key);
  if (!onYou(t.at)) return ok.includes('pocket') ? 'pocket' : 'back';
  const bike = (t.small && !t.part ? SMALL_FIRST : PLACES).filter(at => !onYou(at) && ok.includes(at));
  return bike[0] ?? null;
}
// Keep a thing in a place from now on. Finds and parcels are chosen for as a group: the next one goes there too.
export function packAt(state, key, at) {
  const group = key.startsWith('find:') ? 'finds' : key.startsWith('parcel:') ? 'parcels' : key;
  (state.pack ??= {})[group] = at;
}
export const placeName = at => NAMES[at] ?? at;

// What it all weighs, and how much is up front: { kg, front, back (on the rider) }. Nothing, with unlimited inventory or in free build.
export function weight(state, p) {
  if (unlimited(state) || state.free) return { kg: 0, front: 0, back: 0 };
  const list = packed(state, p), sum = f => list.filter(f).reduce((n, t) => n + t.kg, 0);
  return { kg: sum(() => true), front: sum(t => t.at === 'cargo') * (p.frame.bed ? 0.4 : 1) + sum(t => t.at === 'stembag'),   // a load bed is fixed to the frame, low, and doesn't turn with the bars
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
  (state.load ??= []).push({ slot, id });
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
