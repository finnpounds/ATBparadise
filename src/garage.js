// Your garage (Finn, 2026-12-18: "your own garage where you can work on bikes and store builds"): whole bikes kept in
// town, each with its parts. A part in a stored bike is out of your parts until the bike is ridden again or sold.
// Nothing here draws, so check.mjs runs it. state.garage = [{ name, build, parts: [[slot, id, condition]] }].
import { SLOTS, PARTS, STOCK, BAGS, TWIN, placeOf, normalise, title, resolve, why, reframed } from './catalogue.js';
import { price } from './economy.js';
import { gain, lose } from './spares.js';
import { wrongSize, wheelFor } from './sizes.js';

export const ROOM = Infinity;        // bikes the garage holds, besides the one being ridden: no limit (Finn, 2026-12-20: "unlimited inventory for the workshop garage"; it was 6)
// The slots a bike takes parts from. Paint is not a part; cable housing (a coil, cut to length), chainring bolts and crank
// caps are small hardware you have plenty of once you have any, so they are shared by every bike and never stored; so are
// seatpost clamps, skewers, ferrules and spoke nipples (2026-12-20).
export const SHARED = ['brakeHousing', 'shiftHousing', 'ringBolts', 'crankCaps', 'collar', 'skewers', 'ferrules', 'nipples', 'headlamp', 'adapter'];
// A duplicate of a part at home (spares.js) is a spare too: it takes your copy's place the moment that goes onto a kept bike.
const dupe = (state, s, id) => (state.dupes ?? []).some(([t, u]) => t === (TWIN[s] ?? s) && u === id);
export const REAL = Object.keys(SLOTS).filter(s => s !== 'paint' && !SHARED.includes(s));
const partsOf = build => REAL.filter(s => build[s] && build[s] !== 'none').map(s => [s, build[s]]);
// The parts on the bike you ride, or in the stand: not the places still empty on one being built (state.off, stand.js).
export const onBike = state => partsOf(state.build).filter(([s]) => !state.off?.includes(s));
export const bikeName = build => { const f = resolve(build).frame; return [f.year, title(f)].filter(Boolean).join(' '); };

// What a bike is worth to someone who wants it: its parts at their shape, new price.
export const worth = bike => bike.parts.reduce((n, [s, id, c]) => n + price(s, c, id), 0);

// The parts off the bike being ridden, taken out of your parts: [[slot, id, condition]].
export function strip(state, build) {
  const out = (build === state.build ? onBike(state) : partsOf(build)).map(([s, id]) => [s, id, state.owned[s][id] ?? 1]);
  for (const [s, id] of out) lose(state, s, id);   // a duplicate of it at home becomes the spare
  return out;
}
// Lights come off a bike left at home (Finn, 2026-12-20: "You should default take your lights off of it, like the rear light
// and the front light"): the kept bike's light and tail light go back into My parts (it is kept without, not with a gap),
// and onto the bike ridden out where that has none and they go on.
export const LIGHTS = ['light', 'tail'];
export function lightsOff(state, kept, next) {
  const out = { ...next };
  for (const s of LIGHTS) {
    const k = kept.parts.findIndex(([t]) => t === s);
    if (k < 0) continue;
    const [, id, c] = kept.parts.splice(k, 1)[0];
    kept.build = { ...kept.build, [s]: 'none' };
    gain(state, s, id, c);
    if ((out[s] ?? 'none') === 'none' && !why(s, PARTS[s].find(p => p.id === id), { ...out, [s]: id })) out[s] = id;
  }
  return out;
}
// The bike being ridden, or in the stand, as a kept one. With places still empty it is a build going on a stand of its own
// (stand.js): the last one worked on has the highest number.
export function putAway(state, name) {
  const going = !!state.off?.length, bike = { name: name || bikeName(state.build), build: state.build, parts: strip(state, state.build) };
  if (going) bike.stand = 1 + Math.max(0, ...(state.garage ?? []).map(b => +(b.stand ?? 0)));
  return bike;
}
function putBack(state, bike) {
  for (const [s, id, c] of bike.parts) gain(state, s, id, c);
}

// A build with a threadless stem and no quill adapter of yours to put it on: a quill stem instead, if you have a spare one that goes on.
function heldUp(build, spare) {
  if (spare('adapter', build.adapter)) return build;
  const quill = PARTS.stem.find(p => p.kind === 'quill' && spare('stem', p.id) && !why('stem', p, build));
  return quill ? normalise({ ...build, stem: quill.id }, spare) : build;
}

// The bike your spare parts would make, with this one in the garage: the best-kept spare in each slot (or nothing,
// where nothing is a choice), put together as the rules allow. { build } or { lacking: [slots with no spare that fits] }.
export function spareBike(state) {
  const pile = s => TWIN[s] ?? s;   // the bags' places share one pile: a rack on the back is not a spare for the front
  const using = onBike(state), spare = (s, id) => id === 'none' || (id in state.owned[s] && (SHARED.includes(s) || dupe(state, s, id) || !using.some(([t, u]) => pile(t) === pile(s) && u === id)));
  const pick = {};
  for (const s of REAL) {
    const ids = PARTS[s].filter(p => !BAGS.includes(s) || placeOf(p) === s).map(p => p.id).filter(id => id !== 'none' && spare(s, id)).sort((a, b) => state.owned[s][b] - state.owned[s][a]);
    pick[s] = ids[0] ?? (PARTS[s].some(p => p.id === 'none') ? 'none' : null);
  }
  for (const s of SHARED) pick[s] = state.build[s];
  const build = heldUp(normalise({ ...pick, paint: state.build.paint, fit: reframed(state.build, pick.frame).fit, lacing: state.build.lacing, cold: state.build.cold, mods: state.build.mods }, spare), spare);   // frame work stays with its frame
  const lacking = Object.keys(SLOTS).filter(s => s !== 'paint' && !spare(s, build[s]));
  return lacking.length ? { lacking } : { build };
}

// Leave the bike being ridden in the garage and ride out on the spare parts' bike. Returns '' or why not.
export function store(state, name) {
  if (state.free) return 'Not in free build: every part is yours there, so there is nothing to keep apart.';
  state.garage ??= [];
  const next = spareBike(state);
  if (next.lacking) return `Your spare parts don't make a whole bike: no spare ${next.lacking.map(s => SLOTS[s].toLowerCase()).join(', ')}.`;
  const kept = putAway(state, name);
  state.garage.push(kept);
  state.off = [];
  state.build = lightsOff(state, kept, next.build);
  return '';
}

// Ride a stored bike out; the one being ridden takes its place in the garage. A part taken off the stored bike is
// made up from your spares (the best kept one that goes on), or left off where the slot can be empty, or, with no
// spare, taken off the bike going in (which then has the gap).
export function swap(state, i) {
  if (state.free) return 'Not in free build.';
  const out = state.garage[i], gaps = missing(out);
  const plan = gaps.length && fillGaps(state, out);
  if (plan?.lacking) return `The ${out.name} is missing its ${plan.lacking.map(s => SLOTS[s].toLowerCase()).join(', ')}, and you have no spare that goes on.`;
  const kept = state.garage[i] = putAway(state);
  state.off = [];
  putBack(state, out);
  if (plan) for (const s of gaps) {               // a gap made up with a part off the bike going in: that one has the gap now
    const id = plan.build[s], k = id in state.owned[s] ? -1 : kept.parts.findIndex(([t, u]) => pile(t) === pile(s) && u === id);
    if (k >= 0) { const [t, u, c] = kept.parts.splice(k, 1)[0]; gain(state, t, u, c); }
  }
  state.build = lightsOff(state, kept, normalise(plan ? plan.build : out.build, (s, id) => id === 'none' || id in state.owned[s]));
  return '';
}

// A stored bike leaves for good (sold): its parts go with it. Returns the bike.
export const sell = (state, i) => state.garage.splice(i, 1)[0];

// Parts off a stored bike (Finn, 2026-12-20: "I left this bike light on this one bike. I need to grab it off that bike"):
// a part taken off goes into My parts; the stored bike keeps a gap there (its build still names the part, so it can go
// back on). missing(bike): the slots it has a gap in. A bike with a gap is not whole, so nobody buys it.
export const missing = bike => partsOf(bike.build).filter(([s]) => !bike.parts.some(([t]) => t === s)).map(([s]) => s);
export const whole = bike => !missing(bike).length;
export function takeOff(state, i, s) {
  const bike = state.garage?.[i], k = bike ? bike.parts.findIndex(([t]) => t === s) : -1;
  if (k < 0 || s === 'frame') return false;        // the frame is the bike
  const [, id, c] = bike.parts.splice(k, 1)[0];
  gain(state, s, id, c);
  return true;
}
// Put a spare from My parts into a stored bike's gap: the part it had, or another spare that goes on it as it is.
export const pile = s => TWIN[s] ?? s;   // slots that share one pile of parts (the bags' places, the housings)
const riding = (state, s, id) => Object.keys(state.build).some(t => !state.off?.includes(t) && pile(t) === pile(s) && state.build[t] === id);
export const fitsGap = (state, bike, s, id) => missing(bike).includes(s) && id !== 'none' && id in state.owned[s] && !riding(state, s, id)
  && !why(s, PARTS[s].find(p => p.id === id), { ...bike.build, [s]: id }) && !wrongSize(state, s, id, wheelFor(bike.build));
export function putOn(state, i, s, id) {
  const bike = state.garage?.[i];
  if (!bike || !fitsGap(state, bike, s, id)) return false;
  bike.parts.push([s, id, state.owned[s][id]]);
  bike.build = { ...bike.build, [s]: id };
  lose(state, s, id);
  if (whole(bike)) delete bike.stand;
  return true;
}
// The stored bike with its gaps made up from spares (not the bike being ridden, which goes into the garage in its place):
// { build } or { lacking }.
function fillGaps(state, bike, mine = false) {
  const using = onBike(state), has = (s, id) => (mine && s !== 'frame' && id in state.owned[s]) || id === 'none' || bike.parts.some(([t, u]) => t === s && u === id)
    || (id in state.owned[s] && (dupe(state, s, id) || !using.some(([t, u]) => pile(t) === pile(s) && u === id)));
  const build = { ...bike.build }, lacking = [];
  for (const s of missing(bike)) {
    if (has(s, build[s])) continue;                // the part it had is a spare again: it goes back on
    const fit = PARTS[s].filter(p => p.id !== 'none' && has(s, p.id) && !why(s, p, build) && !wrongSize(state, s, p.id, wheelFor(build))).sort((a, b) => state.owned[s][b.id] - state.owned[s][a.id])[0];
    if (fit) build[s] = fit.id;
    else if (PARTS[s].some(p => p.id === 'none')) build[s] = 'none';
    else lacking.push(s);
  }
  const made = normalise(build, has);             // a part made up may ask for others: hydraulic brakes their own levers
  for (const s of REAL) if (!lacking.includes(s) && !has(s, made[s])) lacking.push(s);
  if (lacking.length && !mine) return fillGaps(state, bike, true);   // no spare: the part comes off the bike you rode in on
  return lacking.length ? { lacking } : { build: made };
}

// Wheelsets (Finn, 2026-12-20: "build wheel sets just like independently and have them lying around"): the wheels off
// the bike, kept whole, tyres on: rims, spokes, hubs, tyres, their lacing, how true they are, the wheel size and any
// tubeless setup. state.wheelsets = [{ name, parts: [[slot, id, condition]], lacing, wheel, true, tubeless }]. Its parts
// are out of My parts while it is kept. Build wheels on the Wheels tab, keep them, and the bike rides on spare wheels.
export const WHEELSET = ['rims', 'spokes', 'hubs', 'tyres'];
export const WHEELSETS = Infinity;   // no limit on the rack either (it was 8)
export const partIn = (set, s) => PARTS[s].find(q => q.id === set.parts.find(([t]) => t === s)?.[1]);
export const wheelsetName = set => `${title(partIn(set, 'rims'))} on ${title(partIn(set, 'hubs'))}`;
const owned = state => (s, id) => id === 'none' || id in state.owned[s];
// The bike with other wheels in: the four parts as given, the rest as the rules allow from what you own. '' or why not.
function withWheels(state, wheels, extra, has) {
  const next = normalise({ ...state.build, ...wheels, ...extra }, has);
  if (WHEELSET.some(s => next[s] !== wheels[s])) return { no: `They don't go on the ${bikeName(state.build)}: ${WHEELSET.filter(s => next[s] !== wheels[s]).map(s => why(s, PARTS[s].find(p => p.id === wheels[s]), next) || SLOTS[s].toLowerCase()).join('; ')}.` };
  const lacking = Object.keys(SLOTS).filter(s => s !== 'paint' && next[s] !== state.build[s] && !WHEELSET.includes(s) && !has(s, next[s]));
  return lacking.length ? { no: `They'd need ${lacking.map(s => SLOTS[s].toLowerCase()).join(' and ')} you haven't found.` } : { build: next };
}
// Spare wheels to ride on once these are kept: the best-kept spare hub that a spare rim, spokes and tyre go with.
export function spareWheels(state) {
  const using = state.build, spare = (s, id) => id === 'none' || (id in state.owned[s] && (!WHEELSET.includes(s) || using[s] !== id));
  const best = s => PARTS[s].filter(p => p.id !== 'none' && p.id in state.owned[s] && using[s] !== p.id).sort((a, b) => state.owned[s][b.id] - state.owned[s][a.id]);
  for (const hub of best('hubs')) {
    const pick = { hubs: hub.id };
    for (const s of ['spokes', 'rims', 'tyres']) pick[s] = best(s).find(p => !why(s, p, { ...using, ...pick, [s]: p.id }))?.id;
    if (WHEELSET.some(s => !pick[s])) continue;
    const r = withWheels(state, pick, {}, spare);
    if (r.build) return r;
  }
  const short = WHEELSET.filter(s => !best(s).length);
  return { no: short.length ? `No spare ${short.map(s => SLOTS[s].toLowerCase()).join(', ')} to ride on while these are kept.` : 'Your spare rims, spokes, hubs and tyres don\'t make a pair of wheels that go on this bike.' };
}
export function keepWheels(state) {
  if (state.free) return 'Not in free build.';
  state.wheelsets ??= [];
  const next = spareWheels(state);
  if (next.no) return next.no;
  const b = state.build, set = { parts: WHEELSET.map(s => [s, b[s], state.owned[s][b[s]] ?? 1]), lacing: b.lacing, wheel: b.wheel, true: state.true ?? 1, tubeless: tubelessHere(state) };
  for (const s of WHEELSET) lose(state, s, b[s]);
  set.name = wheelsetName(set);
  state.wheelsets.push(set);
  state.build = next.build;
  state.true = 1;           // the spare wheels go on true: they're built for the job
  state.tubeless = null;
  return '';
}
// The tubeless setup goes with the wheels it is in (breakdowns.js keeps it in state.tubeless, tied to the rims and tyres).
const tubelessHere = state => state.tubeless && state.tubeless.rims === state.build.rims && state.tubeless.tyres === state.build.tyres ? state.tubeless : null;
// Put a kept wheelset on; the wheels on the bike are kept in its place.
export function wheelsOn(state, i) {
  if (state.free) return 'Not in free build.';
  const set = state.wheelsets?.[i];
  if (!set) return 'No such wheels.';
  const wheels = Object.fromEntries(set.parts.map(([s, id]) => [s, id])), inSet = (s, id) => wheels[s] === id || owned(state)(s, id);
  const r = withWheels(state, wheels, { lacing: set.lacing, wheel: set.wheel }, inSet);
  if (r.no) return r.no;
  const b = state.build, off = { parts: WHEELSET.map(s => [s, b[s], state.owned[s][b[s]] ?? 1]), lacing: b.lacing, wheel: b.wheel, true: state.true ?? 1, tubeless: tubelessHere(state) };
  off.name = wheelsetName(off);
  for (const s of WHEELSET) lose(state, s, b[s]);
  for (const [s, id, c] of set.parts) gain(state, s, id, c);
  state.wheelsets[i] = off;
  state.build = r.build;
  state.true = set.true ?? 1;
  state.tubeless = set.tubeless ?? null;
  return '';
}
// Take a kept wheelset apart: its rims, spokes, hubs and tyres back into My parts (a tubeless setup's valves to the roll).
export function wheelsApart(state, i) {
  const set = state.wheelsets?.splice(i, 1)[0];
  if (!set) return false;
  for (const [s, id, c] of set.parts) gain(state, s, id, c);
  if (set.tubeless?.kind === 'ready' && state.toolkit) state.toolkit.valves = (state.toolkit.valves || 0) + 1;
  return true;
}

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
export const binnable = (state, s, id) => REAL.includes(s) && id !== 'none' && id in state.owned[s] && (state.build[s] !== id || !!state.off?.includes(s));
export function toBin(state, s, id) {
  if (!binnable(state, s, id)) return false;
  const there = (bin(state)[s] ??= {})[id], mine = state.owned[s][id];
  if (there !== undefined) (state.dupes ??= []).push([s, id, Math.min(there, mine)]);   // one of each in the bin: the worse copy joins the duplicates
  bin(state)[s][id] = Math.max(there ?? 0, mine);
  lose(state, s, id);
  return true;
}
export function fromBin(state, s, id) {
  const c = bin(state)[s]?.[id];
  if (c === undefined) return false;
  gain(state, s, id, c);
  delete state.bin[s][id];
  if (!Object.keys(state.bin[s]).length) delete state.bin[s];
  return true;
}
// [[slot, id, condition]] in the bin, and the spares that could go in it.
export const binned = state => Object.entries(bin(state)).flatMap(([s, ids]) => Object.entries(ids).map(([id, c]) => [s, id, c]));
export const spares = state => REAL.flatMap(s => Object.keys(state.owned[s]).filter(id => binnable(state, s, id)).map(id => [s, id, state.owned[s][id]]));

// The frame pile and the stand (Finn, 2026-12-20: "go to your pile of frames, pick out a frame, put the frame in the stand,
// and fully build the bike at your stand, with all the parts in your garage workshop"). Any frame you own that isn't on the
// bike you ride is in the pile (binned frames too). Building one up keeps the bike you rode in the garage and puts the
// frame in the stand as the bike you ride, made up from your spare parts and the parts bin (the best-kept one that goes
// on in each place). Where the spares run out, the part comes off the bike just kept, which is left with a gap there
// (as when a part is taken off a kept bike). Then every tab changes it as usual.
export const framePile = state => [...new Set([...Object.keys(state.owned.frame), ...Object.keys(bin(state).frame ?? {})])].filter(id => id !== state.build.frame && id !== 'own-draft' && PARTS.frame.some(p => p.id === id));
// { build, borrowed: [slots off the bike you ride], binned: [[slot, id]] } or { no: why not }.
export function buildPlan(state, frame) {
  if (state.free) return { no: 'Not in free build: every part is yours there, so there is nothing to keep apart.' };
  if (!framePile(state).includes(frame)) return { no: 'That frame is not in your pile.' };
  const old = state.build, using = onBike(state), onOld = (s, id) => using.some(([t, u]) => pile(t) === pile(s) && u === id);
  const inBin = (s, id) => bin(state)[s]?.[id] !== undefined, shape = (s, id) => Math.max(state.owned[s][id] ?? 0, bin(state)[s]?.[id] ?? 0);
  const spare = (s, id) => id === 'none' || inBin(s, id) || (id in state.owned[s] && (SHARED.includes(s) || dupe(state, s, id) || !onOld(s, id)));
  const pick = { frame };
  for (const s of REAL) if (s !== 'frame') {
    const ids = PARTS[s].filter(p => !BAGS.includes(s) || placeOf(p) === s).map(p => p.id).filter(id => id !== 'none' && spare(s, id)).sort((a, b) => shape(s, b) - shape(s, a));
    pick[s] = ids.find(id => !why(s, PARTS[s].find(p => p.id === id), { ...old, ...pick, [s]: id })) ?? ids[0] ?? (PARTS[s].some(p => p.id === 'none') ? 'none' : null);
  }
  for (const s of SHARED) pick[s] = old[s];
  const seed = { ...pick, paint: STOCK.paint, cold: old.cold, mods: old.mods };
  let build = heldUp(normalise(seed, spare), spare);
  const short = Object.keys(SLOTS).filter(s => s !== 'paint' && !spare(s, build[s]));
  if (short.length) {                              // finish it with parts off the bike being kept
    const either = (s, id) => spare(s, id) || (id in state.owned[s] && s !== 'frame');
    for (const s of short) seed[s] = old[s];
    build = normalise(seed, either);
    const lacking = Object.keys(SLOTS).filter(s => s !== 'paint' && !either(s, build[s]));
    if (lacking.length) return { no: `Not enough parts to finish it: no ${lacking.map(s => SLOTS[s].toLowerCase()).join(', ')} that goes on. Find or buy one, or take one off a kept bike.` };
  }
  const borrowed = REAL.filter(s => build[s] !== 'none' && !spare(s, build[s]));
  const binned = REAL.filter(s => build[s] !== 'none' && !(build[s] in state.owned[s] && (dupe(state, s, build[s]) || !onOld(s, build[s]))) && inBin(s, build[s])).map(s => [s, build[s]]);
  return { build, borrowed, binned };
}
// Returns '' or why not.
export function buildUp(state, frame) {
  const plan = buildPlan(state, frame);
  if (plan.no) return plan.no;
  const kept = putAway(state);
  for (const s of plan.borrowed) {                 // off the kept bike, onto the new one: the kept bike has a gap there
    const k = kept.parts.findIndex(([t, id]) => pile(t) === pile(s) && id === plan.build[s]);
    if (k >= 0) { const [t, id, c] = kept.parts.splice(k, 1)[0]; gain(state, t, id, c); }
  }
  for (const [s, id] of plan.binned) fromBin(state, s, id);
  (state.garage ??= []).push(kept);
  state.off = [];
  state.build = lightsOff(state, kept, plan.build);
  return '';
}
