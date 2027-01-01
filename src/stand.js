// Building a bike piece by piece in the stand at home (Finn, 2026-12-21: "it starts with the blank frame and you put
// everything in it piece by piece ... an option to like take parts off and put them in your parts bin or something, or
// inventory"). No rendering; check.mjs runs it.
// state.build is the bike in the stand, and state.off lists the slots with nothing on them yet. An empty slot's name in
// state.build is only a stand-in, so that everything that reads a build still gets a whole one: it is never drawn, never
// counts as yours, and changes to suit whatever you fit. A part goes on if it goes with the parts already on, and some
// real part exists for every place still empty. A bike with an empty place can't be ridden: leave() sees to that. Between
// visits home state.off is empty.
import { SLOTS, PARTS, STOCK, BAGS, placeOf, normalise, why, resolve, gearing, title, reframed } from './catalogue.js';
import { SHARED, REAL, LIGHTS, pile, onBike, putAway, lightsOff, missing, whole, swap, takeOff, bikeName, framePile } from './garage.js';
import { gain } from './spares.js';
import { SIZED, wrongSize, misSized, wheelFor } from './sizes.js';

const partOf = (s, id) => PARTS[s].find(p => p.id === id);
export const say = s => s === 'bars' ? 'bars' : SLOTS[s].toLowerCase();   // the bars' slot is called Cockpit on its tab
// The places on a bike in the order they are usually filled, and what each part hangs on: that has to be on first, and
// when it comes off they come off with it.
export const ORDER = ['headset', 'stem', 'bars', 'grips', 'brakes', 'levers', 'hubs', 'spokes', 'rims', 'tyres', 'rotors', 'cranks', 'pedals', 'cassette', 'chain', 'frontMech', 'rearMech', 'shifters', 'frontShifter', 'saddle'];
const HANGS = { stem: ['headset'], bars: ['stem'], grips: ['bars'], levers: ['bars'], shifters: ['bars'], frontShifter: ['bars'], bell: ['bars'], spokes: ['hubs'], rims: ['spokes'], tyres: ['rims'], rotors: ['hubs'], cassette: ['hubs'],
  pedals: ['cranks'], rings: ['cranks'], chain: ['cranks', 'cassette'] };
// Down tube shifters are on the frame, not the bars.
const hangsOn = (s, id) => (s === 'shifters' || s === 'frontShifter') && PARTS[s].find(p => p.id === id)?.type === 'downtube' ? [] : HANGS[s] ?? [];
// Places you may leave empty for good, but are asked about: a single speed has no derailleurs or shifters.
export const WITHOUT = ['frontMech', 'rearMech', 'shifters', 'frontShifter'];
const OPTIONAL = REAL.filter(s => s !== 'frame' && !ORDER.includes(s));   // bags, lights, bell, kickstand, other chainrings
// Small hardware comes with the part it holds, and is drawn only with it.
const HARDWARE = { brakeHousing: ['brakes', 'levers'], shiftHousing: ['shifters', 'frontShifter', 'frontMech', 'rearMech'], ringBolts: ['cranks'], crankCaps: ['cranks'], collar: ['saddle'], skewers: ['hubs'], nipples: ['spokes'], adapter: ['stem'] };
export function hidden(off) {
  const out = new Set(off);
  for (const s in HARDWARE) if (HARDWARE[s].some(h => out.has(h))) out.add(s);
  if (out.has('brakeHousing') && out.has('shiftHousing')) out.add('ferrules');
  return out;
}

export const offOf = state => state.off ?? [];
// The places still to fill, in order. Rotors wait until there are brakes to say whether they are needed.
export const toFit = state => { const off = offOf(state); return ORDER.filter(s => off.includes(s) && !(s === 'rotors' && off.includes('brakes'))); };
export const isOn = (state, s, id) => state.build[s] === id && !offOf(state).includes(s);

// ---- Which stand-ins go with the parts that are on ----
// What catalogue.js's why() reads of each part, so that parts alike to the rules are tried once.
const KEYS = { stem: p => [p.kind, p.steerer, p.clamp], bars: p => [p.type === 'drop', p.type === 'bullmoose', p.clamp], brakes: p => [p.id === 'none', p.type, p.hydraulic, p.hose], rims: p => [p.sizes, p.holes, !!p.fat, p.inner, p.track],
  hubs: p => [p.holes, p.disc, p.width, p.body, p.eccentric], cassette: p => [p.fits, p.kind, p.cogs.length > 1], rearMech: p => [p.id === 'none'], cranks: p => [p.bcd, p.arms, p.inner, p.direct, p.spline, p.spindle] };
const keyed = new Map(), keyOf = (s, p) => { if (!keyed.has(p)) keyed.set(p, JSON.stringify(KEYS[s](p))); return keyed.get(p); };
// Three groups that have nothing to do with each other. In each, a slot comes after the ones why() reads for it.
const GROUPS = [['cranks', 'crankCaps', 'rings'], ['headset'], ['bars', 'stem', 'adapter', 'shifters', 'frontShifter', 'brakes', 'fork', 'levers', 'brakeHousing', 'rims', 'tyres', 'hubs', 'rotors', 'rearMech', 'cassette']];
// The build with its loose slots filled by parts that go with the rest, the rest untouched, or null if there are none.
// allowed(slot, id): only these; first(slot, id): try higher ones sooner.
export function complete(build, loose, allowed = () => true, first = () => 0) {
  const b = { ...build };
  const fine = s => s === 'rearMech' ? b.rearMech === 'none' || partOf('frame', b.frame).hanger !== false : s === 'brakes' && b.brakes === 'none' ? true   // both depend on the cassette, which comes later
    : !why(s, partOf(s, b[s]), b) && (s !== 'cassette' || !why('brakes', partOf('brakes', b.brakes), b));
  // The one the bike has comes first, and mostly goes on: only when it won't are all the others put in order.
  const tries = function* (s) {
    const own = PARTS[s].find(p => p.id === build[s] && allowed(s, p.id));
    if (own) yield own.id;
    yield* others(s, own);
  };
  const others = (s, own) => {
    const seen = new Set(own && KEYS[s] ? [keyOf(s, own)] : []), rank = p => (p.id === build[s] ? 1e6 : p.id === 'none' ? -1e6 : first(s, p.id));
    return PARTS[s].filter(p => p !== own && allowed(s, p.id)).sort((x, y) => rank(y) - rank(x)).filter(p => { if (!KEYS[s]) return true; const k = keyOf(s, p); return !seen.has(k) && seen.add(k); }).map(p => p.id);
  };
  const solve = (list, i) => {
    const s = list[i];
    if (!s) return true;
    for (const id of loose.has(s) ? tries(s) : [b[s]]) {
      b[s] = id;
      if (!fine(s)) continue;
      if (solve(list, i + 1)) return true;
      if (!KEYS[s]) return false;                  // nothing else depends on this one: another of its kind won't help
    }
    return false;
  };
  if (!GROUPS.every(list => solve(list, 0))) return null;
  for (const s of loose) if (!GROUPS.some(l => l.includes(s)) && !allowed(s, b[s])) {
    const p = PARTS[s].filter(q => q.id !== 'none' && allowed(s, q.id)).sort((x, y) => first(s, y.id) - first(s, x.id))[0];
    if (!p) return null;
    b[s] = p.id;
  }
  const out = normalise(b);
  return Object.keys(SLOTS).every(s => out[s] === b[s]) ? out : null;
}
// The build with one more part on it, the loose slots made to go with it, or null. A stem bag straps to any bar and nothing hangs on it, so it goes on whatever else on the bike doesn't go together (a
// bike kept from before a rule changed).
const withOne = (b, s, id, loose, allowed) => complete(b, loose, allowed) ?? (s === 'stembag' && !why(s, partOf(s, id), b) ? b : null);
// Slots free to change: the empty ones, the small hardware, and levers or rotors that aren't there because the brakes had no use for them.
const looseOf = state => new Set([...offOf(state), ...SHARED.filter(s => s !== 'headlamp'), ...['levers', 'rotors'].filter(s => state.build[s] === 'none')]);

// One name for all the parts of a slot that are alike to the rules (a brake in eleven colors), so that what goes on is asked once for them.
export const alike = (s, id) => `${s}|${KEYS[s] ? keyOf(s, partOf(s, id)) : id}`;
// Why a part can't go on the bike in the stand as it is, or ''. Kept until the bike changes: parts alike to the rules get one answer.
let told = { bike: '', of: new Map() };
export function stops(state, s, id) {
  const size = s === 'frame' ? misSized(state, { ...state.build, frame: id }, offOf(state))?.join(': ') : id !== 'none' && wrongSize(state, s, id, wheelFor(state.build));
  if (size) return size;
  const bike = JSON.stringify([state.build, offOf(state)]), k = alike(s, id);
  if (told.bike !== bike) told = { bike, of: new Map() };
  if (!told.of.has(k)) told.of.set(k, stopped(state, s, id));
  return told.of.get(k);
}
function stopped(state, s, id) {
  const off = offOf(state), part = partOf(s, id);
  const on = id === 'none' ? null : hangsOn(s, id).find(h => off.includes(h));
  if (on) return `goes on the ${say(on)}: fit ${/s$/.test(on) && on !== 'chain' ? 'those' : 'that'} first`;
  return withOne({ ...state.build, [s]: id }, s, id, new Set([...looseOf(state)].filter(q => q !== s))) ? '' : clash(state, s, part);
}
// The same questions of a bike that isn't in the stand (a shop asks them of the one you left there, partsrun.js). at is
// { build, off }, as state is. goesOn: whether a part goes with the ones on it, whatever has to go on first; clashes: why not;
// put: the bike with it on.
export const goesOn = (at, s, id) => !!withOne({ ...at.build, [s]: id }, s, id, new Set([...looseOf(at)].filter(q => q !== s)));
export const clashes = (at, s, id) => goesOn(at, s, id) ? '' : clash(at, s, partOf(s, id)).replace(/ \([^()]* off first\)$/, '');
export function put(at, s, id) {
  const next = withOne({ ...at.build, [s]: id }, s, id, new Set([...looseOf(at)].filter(q => q !== s)));
  if (!next) return null;
  const out = { build: at.build, off: at.off };
  settle(out, next, offOf(at).filter(q => q !== s));
  return out;
}
// A kept bike with gaps as { build, off }.
export function bench(bike) {
  const gaps = missing(bike), next = { ...bike.build };
  for (const s of gaps) if (OPTIONAL.includes(s)) next[s] = 'none';
  const out = { build: next, off: [] };
  settle(out, next, gaps.filter(s => !OPTIONAL.includes(s)));
  return out;
}
// ---- Several builds at once ----
// (Finn, 2026-12-23: "you should totally be able to have several builds going at once"; "have multiple stands ... buy them".)
// Every kept bike with gaps, the last one worked on first: the shops have parts for all of them. One left half built stands on
// a repair stand of its own (b.stand, a number that rises); you have state.stands of those, one to start with, and only a new
// frame needs a free one.
export const builds = state => state.free ? [] : (state.garage ?? []).filter(b => !b.rode && !whole(b)).reverse().sort((a, b) => +(b.stand ?? 0) - +(a.stand ?? 0));
export const waiting = state => builds(state)[0] ?? null;
export const STAND_PRICE = 15;
export const stands = state => state.stands ?? 1;
export const standsUsed = state => builds(state).filter(b => b.stand).length + (offOf(state).length ? 1 : 0);
// Why another frame can't be started, or ''. A frame in the stand with nothing on it yet makes way for it.
const only = state => onBike(state).length === 1;
export const noStand = state => state.free || standsUsed(state) - (only(state) ? 1 : 0) < stands(state) ? ''
  : `${stands(state) === 1 ? 'Your repair stand has a build on it' : `All ${stands(state)} of your repair stands have a build on them`}. Finish one, take one apart, or buy another stand at a bike shop in town.`;
// A build taken apart: every part and the frame back in the garage, its stand free.
export function apart(state, i) {
  const bike = state.garage?.[i];
  if (state.free || !bike) return false;
  state.garage.splice(i, 1);
  for (const [s, id, c] of bike.parts) gain(state, s, id, c);
  state.aside = (state.aside ?? []).filter(([f]) => f !== bike.build.frame);
  return true;
}
// Parts bought for a build stay set aside for it, so two builds never count on the same one: state.aside = [[frame, slot, id]],
// for as long as that place on it is empty. First come, first served.
export const asideOf = (state, frame) => {
  const bike = state.build.frame === frame && offOf(state).length ? null : builds(state).find(b => b.build.frame === frame);
  const off = bike ? missing(bike) : state.build.frame === frame ? offOf(state) : [];
  return (state.aside ?? []).filter(([f, s]) => f === frame && off.includes(s));
};
// The name of the build a spare of yours is set aside for, if every copy you have is spoken for by others than the one on this frame.
export function asideFor(state, s, id, frame) {
  const p = pile(s), going = [...new Set((state.aside ?? []).map(([f]) => f))].flatMap(f => asideOf(state, f));
  const all = (state.aside ?? []).filter(a => going.includes(a) && pile(a[1]) === p && a[2] === id), own = all.findIndex(([f]) => f === frame);
  const others = (own < 0 ? all : all.slice(0, own)).filter(([f]) => f !== frame);
  if (!others.length) return '';
  const copies = (id in state.owned[s] ? 1 : 0) + (state.dupes ?? []).filter(([t, u]) => t === p && u === id).length
    - onBike(state).filter(([t, u]) => pile(t) === p && u === id).length;
  return copies > others.length ? '' : bikeName(builds(state).find(b => b.build.frame === others[0][0])?.build ?? state.build);
}
// Duplicates at home that no build is counting on: what Sell all sells.
export const toSell = state => {
  const left = { ...state, dupes: [...(state.dupes ?? [])] }, out = [];
  for (const q of state.dupes ?? []) if (!asideFor(left, q[0], q[1], '')) { out.push(q); left.dupes.splice(left.dupes.indexOf(q), 1); }
  return out;
};
// A save from before there were stands: one for each build it has going.
export function countStands(state) {
  if (state.stands) return;
  const half = (state.garage ?? []).filter(b => !b.rode && !whole(b));
  for (const b of half) { b.stand ||= 1; for (const s of b.got ?? []) (state.aside ??= []).push([b.build.frame, s, b.build[s]]); delete b.got; }
  state.stands = Math.max(1, half.length);
}

// What it clashes with: the frame, or the first part on the bike that it can't be on a bike with.
function clash(state, s, part) {
  const build = { ...state.build, [s]: part.id }, all = Object.keys(SLOTS).filter(q => q !== 'paint' && q !== 'headlamp' && !BAGS.includes(q) && q !== s);
  const alone = (...kept) => complete(build, new Set(all.filter(q => !kept.includes(q))));
  // The rule it breaks: a bike it does go on, with the one part it can't be with put on that.
  const rule = (bike, t) => { const b = { ...bike, [t]: build[t] }; return bike && (why(s, part, b) || why(t, partOf(t, build[t]), b)); };
  const frames = s === 'frame' ? null : alone('frame');
  if (s !== 'frame' && !frames) return rule(alone(), 'frame') || why(s, part, build) || `doesn't go on the ${partOf('frame', build.frame).name}`;
  for (const t of REAL) if (all.includes(t) && t !== 'frame' && !offOf(state).includes(t) && !alone(t, 'frame')) {
    const other = partOf(t, build[t]);
    return `${rule(frames ?? alone(), t) || `doesn't go with the ${title(other)}`} (${other.id === 'none' ? `you chose no ${say(t)}` : `take the ${say(t)} off first`})`;
  }
  return why(s, part, build) || 'doesn\'t go with the parts that are on';
}

// Where a part you could fit is: { from: 'mine' | 'bike', i, slot }, or null. In the garage the
// bikes kept there are in reach too (Finn, 2026-12-23: "make it easy to grab parts off other bikes"): whole ones first, then
// other builds, and last the bike you came on, which gets its part back, or a spare, if you leave on it (2026-12-22: "put a
// few parts on it and pause and still ride your same normal bike out of there").
export function source(state, s, id) {
  const p = pile(s);
  if (id === 'none' || (id in state.owned[s] && !onBike(state).some(([t, u]) => t !== s && pile(t) === p && u === id))) return { from: 'mine' };
  const last = bike => bike.rode ? 2 : whole(bike) ? 0 : 1;
  return (state.garage ?? []).map((bike, i) => ({ from: 'bike', i, slot: bike.parts.find(([t, u]) => t !== 'frame' && pile(t) === p && u === id)?.[0], n: last(bike) }))
    .filter(q => q.slot).sort((a, b) => a.n - b.n)[0] ?? null;
}
// The bike you came on, kept while another is in the stand.
export const came = state => (state.garage ?? []).find(b => b.rode);
export function fetch(state, s, id) {
  const at = source(state, s, id);
  if (at?.from === 'bike') takeOff(state, at.i, at.slot);
  return !!at;
}

// What the parts now on settle about the empty places: no brakes or rim brakes need no rotors, one cog needs no derailleur.
function settle(state, next, off) {
  const set = new Set(off);
  for (const s of ['levers', 'rotors']) {
    if (next[s] === 'none') set.has('brakes') ? set.add(s) : set.delete(s);
    else if (state.build[s] === 'none') set.add(s);
  }
  const drop = s => { if (set.delete(s)) next[s] = 'none'; };
  const cog = !set.has('cassette') && partOf('cassette', next.cassette).cogs.length === 1, ring = !set.has('cranks') && partOf('cranks', next.cranks).rings.length === 1;
  if (cog && (ring || partOf('cassette', next.cassette).kind === 'fixed') || partOf('frame', next.frame).hanger === false) drop('rearMech');   // one cog behind two rings still wants a tensioner
  if (ring) drop('frontMech');
  if (cog) drop('shifters');
  if (ring || (next.frontMech === 'none' && !set.has('frontMech'))) drop('frontShifter');
  state.build = next;
  state.off = [...set];
}

// Fit one part. '' or why not.
export function fit(state, s, id) {
  const no = stops(state, s, id);
  if (no) return no;
  if (!source(state, s, id)) return 'not found yet';
  const has = (q, u) => u === 'none' || u in state.owned[q];
  const loose = new Set([...looseOf(state)].filter(q => q !== s)), next = withOne(s === 'frame' ? reframed(state.build, id) : { ...state.build, [s]: id }, s, id, loose, (q, u) => !SHARED.includes(q) || has(q, u));
  if (!next) return `needs ${s === 'cranks' ? 'crank caps' : s === 'stem' ? 'a stem adapter' : 'small hardware'} you haven't found`;
  fetch(state, s, id);
  settle(state, next, offOf(state).filter(q => q !== s));
  return '';
}

// Take a part off, and whatever hangs on it. They are in My parts from then on. Returns the slots emptied.
export function unfit(state, s) {
  if (s === 'frame' || !REAL.includes(s) || state.build[s] === 'none' || offOf(state).includes(s)) return [];
  const out = [s], next = { ...state.build }, off = new Set(offOf(state));
  for (const q of out) for (const t in HANGS) if (hangsOn(t, next[t]).includes(q) && !out.includes(t) && next[t] !== 'none' && !off.has(t)) out.push(t);
  for (const q of out) OPTIONAL.includes(q) ? next[q] = 'none' : off.add(q);
  settle(state, next, off);
  return out;
}

// The bike in the stand with 26" or 650b wheels, or null when the parts on it don't allow it.
export const resize = (state, want) => { const next = complete({ ...state.build, wheel: want === '650b' ? '650b' : undefined }, looseOf(state)); return next && misSized(state, next, offOf(state)) ? null : next; };

// A wheelset off the rack, onto a bike with no wheels in it yet. '' or why not.
export function wheelsIn(state, i) {
  const set = state.wheelsets?.[i], wheels = Object.fromEntries(set.parts.map(([s, id]) => [s, id])), four = Object.keys(wheels);
  const on = four.filter(s => !offOf(state).includes(s));
  if (on.length) return `Take the ${on.map(say).join(', ')} off first.`;
  const next = complete({ ...state.build, ...wheels, lacing: set.lacing, wheel: set.wheel }, new Set([...looseOf(state)].filter(s => !four.includes(s))));
  if (!next) return 'They don\'t go with the parts that are on.';
  for (const [s, id, c] of set.parts) gain(state, s, id, c);
  state.wheelsets.splice(i, 1);
  settle(state, next, offOf(state).filter(s => !four.includes(s)));
  state.true = set.true ?? 1;
  state.tubeless = set.tubeless ?? null;
  return '';
}

// Fill every empty place from My parts: the part that was there if you still have it, or else the best
// kept ones that all go together. '' or why not.
export function fitRest(state) {
  const off = offOf(state), at = (s, id) => source(state, s, id), has = (s, id) => at(s, id)?.from === 'mine' && !asideFor(state, s, id, state.build.frame) && !(SIZED.includes(s) && wrongSize(state, s, id, wheelFor(state.build)));
  const shape = (s, id) => state.owned[s][id] ?? 0;
  const allowed = (s, id) => SHARED.includes(s) ? id === 'none' || id in state.owned[s] : WITHOUT.includes(s) || !off.includes(s) || (s === 'brakes' && id === 'none' ? state.build.brakes === 'none' : has(s, id));
  const loose = looseOf(state), next = complete(state.build, loose, allowed, shape);
  if (!next) {
    const none = toFit(state).filter(s => !WITHOUT.includes(s) && !PARTS[s].some(p => p.id !== 'none' && has(s, p.id)));
    return none.length ? `You have no spare ${none.map(say).join(', ')}.` : 'The spares you have don\'t all go together on it. Swap a part that is on, or take one off a kept bike.';
  }
  for (const s of ORDER) if (off.includes(s) && !WITHOUT.includes(s) && next[s] !== 'none') fetch(state, s, next[s]);
  settle(state, next, off.filter(s => WITHOUT.includes(s)));
  // Derailleurs and shifters: the ones that leave the least to complain about with the rest.
  const left = WITHOUT.filter(s => offOf(state).includes(s)), notes = b => gearing(resolve(b)).notes.length;
  let best = { ...state.build };
  for (const s of left) if (!has(s, best[s]) || why(s, partOf(s, best[s]), best)) best[s] = 'none';
  for (let round = 0; round < 2; round++) for (const s of left) {
    const list = PARTS[s].filter(p => p.id !== 'none' && has(s, p.id) && !why(s, p, best)).map(p => ({ id: p.id, n: notes({ ...best, [s]: p.id }) - (p.id === best[s] ? 0.5 : 0), c: shape(s, p.id) })).sort((x, y) => x.n - y.n || y.c - x.c);
    if (list.length) best[s] = list[0].id;
  }
  for (const s of left) if (best[s] !== 'none') fetch(state, s, best[s]);
  state.build = normalise(best);
  state.off = [];
  return '';
}

// ---- Bikes in and out of the stand ----
// The bike you came on is marked (rode), so you can leave on it if the one in the stand isn't finished.
function keep(state, mark = true) {
  const bike = putAway(state);
  if (mark && !came(state)) bike.rode = true;
  (state.garage ??= []).push(bike);
}
// A kept bike with nothing left on it is a frame again: back on the pile. Not one on a stand: that waits for its parts.
function tidy(state) {
  state.garage = (state.garage ?? []).filter(b => {
    if (b.stand || b.parts.length !== 1 || b.parts[0][0] !== 'frame') return true;
    gain(state, ...b.parts[0]);
    return false;
  });
}
// A frame with nothing on it, as the stand would have it: { build, off }.
export function bare(state, frame) {
  const old = state.build, hardware = Object.fromEntries(SHARED.map(s => [s, old[s]]));
  return { off: [...ORDER], build: complete({ ...normalise({ ...STOCK, cold: old.cold, mods: old.mods }), ...hardware, frame }, new Set([...ORDER, 'brakeHousing', 'crankCaps', 'adapter'])) };
}
// A frame off the pile, bare, into the stand; the bike there goes into the garage as it is. '' or why not.
export function startBare(state, frame) {
  if (state.free) return 'Not in free build: every part is yours there, so there is nothing to keep apart.';
  if (!framePile(state).includes(frame)) return 'That frame is not in your pile.';
  const no = noStand(state);
  if (no) return no;
  const at = bare(state, frame), full = standsUsed(state) >= stands(state);
  keep(state);
  if (full) delete state.garage.at(-1).stand;       // no stand to spare: the bare frame there goes back on the pile
  Object.assign(state, at);
  tidy(state);
  return '';
}
// A kept bike with gaps, into the stand, its gaps still empty.
export function toStand(state, i) {
  if (state.free) return 'Not in free build.';
  const [bike] = state.garage.splice(i, 1), gaps = missing(bike), at = bench(bike);
  keep(state, !bike.rode);                          // the bike you came on itself, to mend it: the one it takes the place of is no bike to ride out
  for (const [s, id, c] of bike.parts) gain(state, s, id, c);
  state.build = at.build;
  state.off = at.off;
  for (const s in HANGS) if (hangsOn(s, state.build[s]).some(h => gaps.includes(h))) unfit(state, s);   // a stem taken off it since: its bars come off too
  tidy(state);
  return '';
}
// Going out of the garage (or a save loaded that was left mid-build). { ok } to ride the bike in the stand; { ok, left, back }
// when it isn't finished, is kept as it is, and you ride the bike you came on. If you took parts off that one, they go back
// on, or a spare does; back: the places on the one in the stand they had to come from. { no } when there is no bike to go on.
export function leave(state) {
  const on = toFit(state);
  let left = null, back = [];
  if (on.length) {
    const bike = came(state), i = (state.garage ?? []).indexOf(bike);
    if (!bike) return { no: `The ${bikeName(state.build)} has no ${on.map(say).join(', ')}.`, on };
    const had = onBike(state), name = bikeName(state.build);
    let no = swap(state, i);
    if (no) {                                      // no spare: its own part back from the bin or another kept bike
      for (const s of missing(bike)) if (!OPTIONAL.includes(s)) fetch(state, s, bike.build[s]);
      no = swap(state, i);
    }
    if (no) return { no, on };
    left = name;
    back = had.map(([s]) => s).filter(s => !LIGHTS.includes(s) && !state.garage[i].parts.some(([t]) => t === s));
  }
  state.off = [];
  for (const b of state.garage ?? []) if (b.rode) { delete b.rode; state.build = lightsOff(state, b, state.build); }
  tidy(state);
  if (state.aside) state.aside = state.aside.filter(a => asideOf(state, a[0]).includes(a));
  return { ok: true, left, back };
}
// A save loaded with a bike still in bits: out on the bike you came on, or put it together from what there is; as a last
// resort a worn part turns up for each gap, as for any save that names parts you don't have.
export function heal(state) {
  if (!leave(state).no) return;
  if (!fitRest(state)) return void leave(state);
  for (const s of offOf(state)) if (!fetch(state, s, state.build[s])) gain(state, s, state.build[s], 0.5);
  state.off = [];
  leave(state);
}
