// Your garage (Finn, 2026-12-18: "your own garage where you can work on bikes and store builds"): whole bikes kept in
// town, each with its parts. A part in a stored bike is out of your parts until the bike is ridden again or sold.
// Nothing here draws, so check.mjs runs it. state.garage = [{ name, build, parts: [[slot, id, condition]] }].
import { SLOTS, PARTS, BAGS, TWIN, placeOf, normalise, title, resolve } from './catalogue.js';
import { price } from './economy.js';

export const ROOM = 6;               // bikes the garage holds, besides the one being ridden
// The slots a bike takes parts from. Paint is not a part; cable housing (a coil, cut to length), chainring bolts and crank
// caps are small hardware you have plenty of once you have any, so they are shared by every bike and never stored; so are
// seatpost clamps, skewers, ferrules and spoke nipples (2026-12-20).
export const SHARED = ['brakeHousing', 'shiftHousing', 'ringBolts', 'crankCaps', 'collar', 'skewers', 'ferrules', 'nipples'];
const REAL = Object.keys(SLOTS).filter(s => s !== 'paint' && !SHARED.includes(s));
const partsOf = build => REAL.filter(s => build[s] && build[s] !== 'none').map(s => [s, build[s]]);
export const bikeName = build => { const f = resolve(build).frame; return [f.year, title(f)].filter(Boolean).join(' '); };

// What a bike is worth to someone who wants it: its parts at their shape, new price.
export const worth = bike => bike.parts.reduce((n, [s, , c]) => n + price(s, c), 0);

// The parts off the bike being ridden, taken out of your parts: [[slot, id, condition]].
function strip(state, build) {
  const out = partsOf(build).map(([s, id]) => [s, id, state.owned[s][id] ?? 1]);
  for (const [s, id] of out) delete state.owned[s][id];
  return out;
}
function putBack(state, bike) {
  for (const [s, id, c] of bike.parts) state.owned[s][id] = Math.max(state.owned[s][id] ?? 0, c);
}

// The bike your spare parts would make, with this one in the garage: the best-kept spare in each slot (or nothing,
// where nothing is a choice), put together as the rules allow. { build } or { lacking: [slots with no spare that fits] }.
export function spareBike(state) {
  const pile = s => TWIN[s] ?? s;   // the bags' places share one pile: a rack on the back is not a spare for the front
  const using = partsOf(state.build), spare = (s, id) => id === 'none' || (id in state.owned[s] && (SHARED.includes(s) || !using.some(([t, u]) => pile(t) === pile(s) && u === id)));
  const pick = {};
  for (const s of REAL) {
    const ids = PARTS[s].filter(p => !BAGS.includes(s) || placeOf(p) === s).map(p => p.id).filter(id => id !== 'none' && spare(s, id)).sort((a, b) => state.owned[s][b] - state.owned[s][a]);
    pick[s] = ids[0] ?? (PARTS[s].some(p => p.id === 'none') ? 'none' : null);
  }
  for (const s of SHARED) pick[s] = state.build[s];
  const build = normalise({ ...pick, paint: state.build.paint, fit: state.build.fit, lacing: state.build.lacing, cold: state.build.cold, mods: state.build.mods }, spare);   // frame work stays with its frame
  const lacking = Object.keys(SLOTS).filter(s => s !== 'paint' && !spare(s, build[s]));
  return lacking.length ? { lacking } : { build };
}

// Leave the bike being ridden in the garage and ride out on the spare parts' bike. Returns '' or why not.
export function store(state, name) {
  if (state.free) return 'Not in free build: every part is yours there, so there is nothing to keep apart.';
  if ((state.garage ??= []).length >= ROOM) return `The garage is full (${ROOM} bikes). Sell one, or ride one out.`;
  const next = spareBike(state);
  if (next.lacking) return `Your spare parts don't make a whole bike: no spare ${next.lacking.map(s => SLOTS[s].toLowerCase()).join(', ')}.`;
  state.garage.push({ name: name || bikeName(state.build), build: state.build, parts: strip(state, state.build) });
  state.build = next.build;
  return '';
}

// Ride a stored bike out; the one being ridden takes its place in the garage.
export function swap(state, i) {
  if (state.free) return 'Not in free build.';
  const out = state.garage[i];
  state.garage[i] = { name: bikeName(state.build), build: state.build, parts: strip(state, state.build) };
  putBack(state, out);
  state.build = normalise(out.build, (s, id) => id === 'none' || id in state.owned[s]);
  return '';
}

// A stored bike leaves for good (sold): its parts go with it. Returns the bike.
export const sell = (state, i) => state.garage.splice(i, 1)[0];

// The photo wall (Finn, 2026-12-19, frame provenance: "builds you finish appear in a garage photo wall"): a photo of a
// bike, pinned up when it goes in the build book, when it is sold, or whenever you hang one. state.wall, oldest first;
// past WALL photos the oldest comes down. The garage tab draws each photo as the bike, side on (thumbs.js).
export const WALL = 24;
export function hang(state, caption, build = state.build) {
  (state.wall ??= []).push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), build: JSON.parse(JSON.stringify(build)),
    name: bikeName(build), caption, date: new Date().toISOString().slice(0, 10), at: Math.round(state.odo ?? 0) });
  state.wall.splice(0, state.wall.length - WALL);
}
export const takeDown = (state, id) => { state.wall = (state.wall ?? []).filter(p => p.id !== id); };

// The parts bin in your shed (Finn, 2026-12-19: "a little home shed where you can dump parts"): spares put out of the way.
// A binned part is out of your parts (it stops cluttering the lists and can't be fitted out on the trail) until it is
// taken out again, at home. state.bin[slot][id] = condition. Hardware that is shared and the parts on the bike stay out.
export const bin = state => state.bin ??= {};
export const binnable = (state, s, id) => REAL.includes(s) && id !== 'none' && id in state.owned[s] && state.build[s] !== id;
export function toBin(state, s, id) {
  if (!binnable(state, s, id)) return false;
  (bin(state)[s] ??= {})[id] = Math.max(bin(state)[s][id] ?? 0, state.owned[s][id]);
  delete state.owned[s][id];
  return true;
}
export function fromBin(state, s, id) {
  const c = bin(state)[s]?.[id];
  if (c === undefined) return false;
  state.owned[s][id] = Math.max(state.owned[s][id] ?? 0, c);
  delete state.bin[s][id];
  if (!Object.keys(state.bin[s]).length) delete state.bin[s];
  return true;
}
// [[slot, id, condition]] in the bin, and the spares that could go in it.
export const binned = state => Object.entries(bin(state)).flatMap(([s, ids]) => Object.entries(ids).map(([id, c]) => [s, id, c]));
export const spares = state => REAL.flatMap(s => Object.keys(state.owned[s]).filter(id => binnable(state, s, id)).map(id => [s, id, state.owned[s][id]]));
