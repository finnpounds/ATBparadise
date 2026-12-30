// Bikepacking overnighters (Finn, 2026-12-19: "bike packing overnighters ... packing a tent and making fires at night"):
// a shelter and a sleeping bag packed in the bags, a camp made anywhere flat and out of town, a fire if there is dead wood
// about (or the wood stacked at a campsite), and a night slept through to the morning. The campsites are found by searching
// each map, the same on every load: out past the far trails, on level ground a short push off a trail, with a view of the
// water or from high ground. Plain data and rules, no rendering, so check.mjs can check them; activities.js draws the camp.
import * as world from './world.js';
import { COURSES, RANGE, KENDAMA, TABLES, MINIGOLF, WILD_RANGES, LOST } from './venues.js';
import { MAPS, MAP_ID } from './maps.js';
import { slept } from './awards.js';
import { nightHours, CLIMATE } from './climate.js';
import { tempOf } from './fishing.js';
import * as US from './units.js';

const { HALF, SPAWN, SNUG, many, PATHS, BUILDINGS, SUMMITS, WORKSHOPS, height, surfaceAt, blocked, woodsAt } = world;

// Shelters, by id: room is how much of the bags it fills (a parcel's size is counted the same way); rest is how well you
// sleep in it on a dry night, wet how much of that a night of rain leaves you.
export const SHELTERS = {
  bivy: { name: 'Dew Point Chrysalis bivy', room: 1, price: 14, rest: 0.8, wet: 0.75, note: 'A waterproof sack round the sleeping bag. Small; a cramped night' },
  tarp: { name: 'Dew Point Lean-to tarp', room: 1, price: 12, rest: 0.9, wet: 0.6, note: 'A tarp pitched on the bike and a stick. Airy, but the rain blows in' },
  tent: { name: 'Dew Point Room for One tent', room: 2, price: 30, rest: 1, wet: 1, note: 'A one-person tent. Dry whatever the night does' },
  // Finn, 2026-12-20: "There should be hammocks and hammock camping as well. You should be able to pitch a hammock between two trees
  // of your choice from the walking position." Hung between two trunks HANG apart (see hangable), off the ground; no tarp over it.
  // Canvas, with a stove of its own (Finn, 2026-12-28, of the drawn page: "Snow is suddenly the best time to go"). warm: its stove is worth this many degrees C; snug: the better sleep on a night of frost. Guesses.
  hot: { name: 'Canvas hot tent', room: 3, price: 58, rest: 1, wet: 1, warm: 24, snug: 0.15, note: 'Heavy canvas with its own wood stove. No night is cold in it, and a freezing one is the best sleep of all' },
  hammock: { name: 'Slow Afternoon hammock and tree straps', room: 1, price: 20, rest: 0.95, wet: 0.65, hang: true, note: 'Hung between two trees 10 to 18 ft apart: on foot, the bag\'s Hang the hammock, then a strap round each tree you pick. Light; rain gets in' },
};
export const BAG = { name: 'Sleeping bag and pad', room: 1, price: 16 };
// Which bag (Finn, 2026-12-28, of the drawn review of the camping gear that opened with it never getting cold: "Continue just like cooking"). camp.bag is the one packed (true: the three season one
// every save had), camp.bags those you own. good: the coldest night it is warm on, °C; hot: above this it is too much; plus: a better sleep than any other. All of it is a guess.
export const SLEEPING = {
  three:   { ...BAG, good: -1, note: 'Down, with a foam pad. Good to about 30 °F: spring to fall' },
  quilt:   { name: 'Summer quilt', room: 0, price: 12, good: 7, note: 'Takes no room at all. Good to about 45 °F, so you notice in October' },
  winter:  { name: 'Winter down bag', room: 2, price: 34, good: -18, hot: 14, note: 'Good to about 0 °F. Bulky, and too hot for July' },
  flannel: { name: 'Flannel lined bag', room: 2, price: 60, good: 2, plus: 0.15, note: 'Heavy, for camps you ride to slowly. The best sleep there is' },
};
export const bagId = state => { const b = camp(state).bag; return !b ? null : SLEEPING[b] ? b : 'three'; };
export const bagOf = state => SLEEPING[bagId(state)] ?? null;
export const ownsBag = (state, id) => bagId(state) === id || !!camp(state).bags?.includes(id);
// One bought, or another of yours packed in its place.
export function takeBag(state, id) { const c = camp(state), had = bagId(state); c.bags = [...new Set([...(c.bags ?? []), ...(had ? [had] : []), id])]; c.bag = id; }
// No shelter at all (Finn, 2026-12-21: "anytime it's the night, you should be able to go into your inventory and ... sleep"): lying
// out by the fire in your clothes, a sleeping bag if you have one. A worse night than any shelter, and rain soaks you.
export const STARS = { name: 'Under the stars', room: 0, rest: 0.6, wet: 0.35, bagRest: 0.75 };
// A bothy (Highland Isle's world.BOTHIES; Finn, 2026-12-21: "a bothy to sleep in"): an old stone cottage left open for anyone. Four
// walls, a roof and a stove: a full night's sleep, rain or not, with or without your own kit.
export const BOTHY = { name: 'the bothy', room: 0, rest: 1, wet: 1, bagRest: 1 };
export const shelterOf = id => id === 'bothy' ? BOTHY : SHELTERS[id] ?? STARS;
// Packable chairs (Finn, 2026-12-20: "you should be able to just like sit. There should be packable chairs and stuff too"): sat
// in anywhere on foot (camp(state).chair). seat is its height off the ground, m; without one you sit on the ground. They pack
// small, so they take no room from parcels (packing.js packs them like the stove).
export const CHAIRS = {
  helinox:  { name: 'Sitzfleisch camp chair', seat: 0.34, kg: 0.9, price: 16, color: 0x1f2937, note: 'The packable camp chair: a sling on shock-corded poles, with a back' },
  flexlite: { name: 'Sitzfleisch Feather', seat: 0.3, kg: 0.45, price: 14, color: 0x3f6212, note: 'Half the weight of the camp chair and a little lower' },
  hex:      { name: 'Groundling folding seat', seat: 0.06, kg: 0.6, price: 9, color: 0x9a3412, note: 'A padded seat on the ground with a backrest; folds flat' },
  // It rocks (activities.js), slowly, for as long as you sit in it. Finn, 2026-12-28, of the drawn page. A guess, all of it.
  rocker:   { name: 'Porch Rocker', seat: 0.4, kg: 6, price: 44, color: 0x9c6b3f, rocks: true, note: 'Ash and woven cord. Silly to carry, and nobody has ever been sorry they did' },
};
export const SIT_GROUND = 0.1;                      // where the hips are sat on the ground, m
export const SITE_PAY = 5, FIRST_NIGHT_PAY = 3;     // caps: the first night at each campsite; the first night out of all
export const RESTED = 900;                          // seconds of riding the morning after a full night's sleep...
export const RESTED_POWER = 1.06;                   // ...with this much more power
export const RAIN_CHANCE = 0.25;                    // a dry evening still rains in the night this often

// The camp kit rides in the bags and takes their room, like a parcel, unless it has been left at a workshop (left: true)
// to make room; any workshop hands it back.
export const camp = state => state.camp ??= { shelter: null, bag: false, left: false, nights: 0, sites: [], wild: 0 };
// How much of the bags the camp kit fills: all of it, or none if it is left at a workshop.
export const kitSize = state => { const c = camp(state); return (SHELTERS[c.shelter]?.room ?? 0) + (bagOf(state)?.room ?? 0); };
export const kitRoom = state => camp(state).left || pushing(state) ? 0 : kitSize(state);
// A wheelbarrow (Finn, 2026-12-28, of the drawn page: "Silly to push, and it carries the whole camp"), pushed on foot: the camp kit rides in it, whatever your bags hold and wherever you left it, and three times the wood.
export const BARROW = { name: 'Wheelbarrow', price: 18, wood: 36, note: 'Pushed on foot. The whole camp goes in it whatever your bags hold, and 36 armfuls of wood' };
export const pushing = state => !!state.pantry?.pushing;
export const woodMax = state => pushing(state) ? BARROW.wood : WOOD_MAX;
export const hasKit = state => { const c = camp(state); return !!SHELTERS[c.shelter] && c.bag; };
// Why the kit can't go with you with these bags and these parcels, or ''.
export function packed(state, carry) {
  if (!hasKit(state)) return camp(state).shelter ? 'You need a sleeping bag and pad too.' : 'You need a shelter (a tent, tarp or bivy) and a sleeping bag.';
  if (pushing(state)) return '';
  if (camp(state).left) return 'Your camp kit is left at a workshop. Any workshop\'s Shop tab hands it back.';
  const parcels = state.parcels.reduce((n, q) => n + q.size, 0), room = kitRoom(state);
  if (room + parcels > carry) return `The camp kit takes ${room} of the bags' room and they hold ${carry}${parcels ? ` with ${parcels} taken by parcels` : ''}. Fit bikepacking bags or a rack.`;
  return '';
}
// How cold the night gets, °C: no thermometer is kept, so it goes by what the ponds are (climate.js), which every island has by month. It comes to 24 °F in a New England March, 62 in July, 41 in October and 13 in January.
export function nightLow(t, C = CLIMATE) {
  const m = (((t ?? 7.5) % 12) + 12) % 12 - 0.5, a = Math.floor(m), at = k => 1.05 * tempOf('lake', k, C.water) - 8.5 - (tempOf('lake', k, C.water) <= 2 ? 3 : 0);
  return at(a) + (at(a + 1) - at(a)) * (m - a);
}
// What the cold does, and it is never much (the rule: a smaller bonus in the morning, nothing lost and no meter): up to COLD_MOST of the night's rest. A fire, a tent round you and
// something under you each take the edge off. { low, warm: the coldest this is good for, off: what it costs }.
export const COLD_MOST = 0.25;
export function coldNight(state, { shelter, fire, t }) {
  const low = nightLow(t), B = bagOf(state), walls = SHELTERS[shelter]?.warm ? SHELTERS[shelter].warm : shelter === 'tent' ? 3 : shelter === 'bivy' ? 2 : shelter === 'hammock' ? -2 : 0;
  if (shelter === 'bothy') return { low, warm: -40, off: 0, hot: false };
  const warm = (B?.good ?? 8) - (fire ? 4 + (state.tools?.hatchet ? HATCHET.warm : 0) : 0) - walls, hot = !!B?.hot && low > B.hot;
  return { low, warm, off: hot ? 0.08 : Math.min(COLD_MOST, Math.max(0, warm - low) * 0.018), hot };
}
// Bed time? It goes by the sun: t is the time of year (climate.js nightHours). With day and night off it is always just after noon, and you can sleep whenever.
export const sleepy = (clock, daynight, t) => !daynight || clock >= nightHours(t).bed || clock < nightHours(t).up;
// Hours from now until you wake.
export const nightLength = (clock, t) => ((nightHours(t).wake - clock) % 24 + 24) % 24;

// A night's sleep: how well it went (0 to 1) and what it did. fire: there was one; rain: it rained in the night.
export function sleep(state, { shelter, fire, rain, site, t = state.year }) {
  slept(shelter === 'bothy' ? 'the bothy' : site?.name ?? null);   // the day's awards close (awards.js), and its page (daybook.js)
  const s = shelterOf(shelter), c = camp(state);
  const cold = coldNight(state, { shelter, fire, t });
  const rest = Math.min(1, (SHELTERS[shelter] || shelter === 'bothy' ? s.rest : c.bag ? s.bagRest : s.rest) * (rain ? s.wet : 1) + (fire ? 0.1 : 0)) - cold.off + (shelter === 'bothy' || rain && s.wet < 1 ? 0 : bagOf(state)?.plus ?? 0) + (cold.low < 0 ? SHELTERS[shelter]?.snug ?? 0 : 0);
  const firstEver = c.nights === 0, firstHere = site && !c.sites.includes(site.key);
  c.nights++;
  if (site && firstHere) c.sites.push(site.key);
  if (!site) c.wild++;
  state.rested = Math.round(RESTED * rest);
  state.buzz = 0;                                    // slept off
  state.steady = 0;
  state.lungs = Math.max(0, (state.lungs || 0) - 0.2 * rest);
  return { rest, cold, pay: (firstHere ? SITE_PAY : 0) + (firstEver ? FIRST_NIGHT_PAY : 0), firstHere, firstEver };
}

// A night at home, in your own bed: always a full night, rain or not, and no campsite or night out counted.
export function sleepHome(state) {
  slept('home');
  state.rested = RESTED;
  state.buzz = 0;
  state.steady = 0;
  state.lungs = Math.max(0, (state.lungs || 0) - 0.2);
  return { rest: 1, pay: 0 };
}
// A room at an inn or a motel (motels.js): a full night's sleep as at home, and a hot shower, the kit washed and dry by morning.
export function sleepRoom(state, place = null) {
  state.dirt = 0;
  const r = sleepHome(state);
  slept(place);                                      // the day's page says which one
  return r;
}

// Can a camp go here? '' if so, or why not. Flat (under 0.9 m of rise across the tent and fire), not water, a path or a
// road, clear of trees and rocks, and out of town.
const FLAT = 0.9;
export function campable(x, z) {
  const s = surfaceAt(x, z);
  if (s === 'water') return 'Not in the water.';
  if (s === 'road' || s === 'gravel' || s === 'dirt' || s === 'boardwalk') return 'Get off the trail first: camp on the grass beside it.';
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 180 * SNUG || BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) / 2 + 25)) return 'Not in town: ride out a way.';
  if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 15) return 'Too near the edge of the map.';
  const hs = [];
  for (let a = 0; a < 8; a++) for (const r of [2, 4]) {
    const px = x + Math.sin(a * 0.785) * r, pz = z + Math.cos(a * 0.785) * r;
    if (surfaceAt(px, pz) === 'water') return 'Too near the water.';
    hs.push(height(px, pz));
  }
  if (Math.max(...hs) - Math.min(...hs) > FLAT) return 'Too steep to pitch a tent. Find flatter ground.';
  return '';
}
// Where a hammock can hang: between two trunks HANG[0] to HANG[1] apart (centre to centre), out of town, not over water or a trail.
// a and b are trees as world.TREES has them ([x, z, size, kind]). '' if it can go there, or why not.
export const HANG = [3, 5.5], HANG_FT = '10 to 18 ft';
export function hangable(a, b) {
  if (!a || !b || a === b) return 'Pick a second tree.';
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  if (d < HANG[0]) return `Those trees are ${US.feet(d, 1)} apart: too close for the hammock to hang. Pick one ${HANG_FT} from the first.`;
  if (d > HANG[1]) return `Those trees are ${US.feet(d, 1)} apart: the straps don't reach. Pick one ${HANG_FT} from the first.`;
  const s = surfaceAt(mx, mz);
  if (s === 'water') return 'Not over the water.';
  if (s === 'road' || s === 'gravel' || s === 'dirt' || s === 'boardwalk') return 'Not across the trail: pick two trees off it.';
  if (Math.hypot(mx - SPAWN.x, mz - SPAWN.z) < 180 * SNUG || BUILDINGS.some(b => Math.hypot(b.x - mx, b.z - mz) < Math.max(b.w, b.d) / 2 + 25)) return 'Not in town: ride out a way.';
  return '';
}
// Pairs of trees within r of (x, z) a hammock could hang between, nearest first.
export function treePairs(x, z, r = 15) {
  const near = world.TREES.filter(t => Math.abs(t[0] - x) < r && Math.abs(t[1] - z) < r && Math.hypot(t[0] - x, t[1] - z) < r);
  const out = [];
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) if (!hangable(near[i], near[j])) out.push([near[i], near[j]]);
  const far = ([a, b]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z);
  return out.sort((p, q) => far(p) - far(q));
}
// ---- A fire of your own, anywhere out of town (Finn, 2026-12-21: "You can like make a fire. There could be an axe where you could
// like get down a tree or something, like find firewood to make fires. Maybe even like cook some fish"). Wood is carried in the bag
// (state.wood, armfuls): picked up by hand under the trees, or chopped from a tree felled with the axe. ----
export const WOOD_MAX = 12;                         // armfuls the bag holds
export const FIRE_WOOD = 3;                         // armfuls to light a fire
export const BURN = 80;                             // seconds of fire an armful gives
// A hatchet (state.tools.hatchet): the same dead wood split, so a bigger fire that lasts till morning. burnOf: seconds an armful gives; one more armful each time you stoop for sticks. Guesses.
export const HATCHET = { burn: 1.6, wood: 1, warm: 4 };
export const burnOf = state => BURN * (state.tools?.hatchet ? HATCHET.burn : 1);
export const gathered = state => GATHER.wood + (state.tools?.hatchet ? HATCHET.wood : 0);
export const GATHER = { strokes: 6, wood: 2 };      // picking up dead sticks under the trees: stoops, and what it gives
// Felling a tree with the axe: strokes and armfuls by the tree's size (world.TREES' third number, about 0.6 to 1.6).
export const fellStrokes = size => Math.round(5 + 7 * size);
export const fellWood = size => Math.round(3 + 4 * size);
// A tree the axe may take: a pine or a broadleaf, not a planted one (an orchard, the cherries), not in town.
export const fellable = t => t && (t[3] === 0 || t[3] === 1) && !t[4] && !inTown(t[0], t[1]);
const inTown = (x, z) => Math.hypot(x - SPAWN.x, z - SPAWN.z) < 180 * SNUG || BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) / 2 + 25);
// Can a fire be lit here? '' if so, or why not: not in the water, on a road, in town, or in a trunk or a rock.
export function fireable(x, z) {
  const s = surfaceAt(x, z);
  if (s === 'water' || s === 'ice') return 'Not on the water.';
  if (s === 'road' || s === 'boardwalk') return 'Not on the road: step off it.';
  if (inTown(x, z)) return 'Not in town: walk out a way.';
  if (blocked(x, z, 0)) return 'No room for a fire here.';
  return '';
}
// Dead wood for a fire: under the trees, or nearly (at a campsite it is stacked by the ring).
export const firewood = (x, z) => [...Array(12).keys()].filter(a => woodsAt(x + Math.sin(a * 0.524) * 14, z + Math.cos(a * 0.524) * 14)).length >= 3;

// ---- The campsites: four per map (fewer on a map with less room), far out, a fire ring and log benches on level
// ground 20 to 45 m off a trail, each a long way from the others and from the places to play. ----
export const CAMPSITES = [];
// Where a map's camps are kept as the game has them. Browsers and node round Math.sin differently in its last digit, and on High Flange that one digit sent the search elsewhere: check.mjs, in node, checked two camps
// that were not the game's (found 2026-12-28; the other story islands agree). These are Chromium's.
const KEPT = { highflange: [{ x: -22.7, z: -494.1, top: true, trail: 'Three Cross' }, { x: 548.8, z: 34.7, top: true, trail: 'Off Center' }, { x: -417.7, z: 83.4, top: true, trail: 'The Ramp' }],
  // The four Old Chainstay had, where they were or by the same water, since the sea came in, and one up on Topcap.
  bridges: [{ x: 534.5, z: -845.8, wet: true, trail: 'Big Lake Loop' }, { x: 422.7, z: -451.3, trail: 'Palisades Trail' }, { x: 68.2, z: -829.7, trail: 'Barn Burner' }, { x: -658.8, z: -126.5, trail: 'Gap Road' }, { x: 1052, z: -862, trail: 'Cloud Walk' }],
  // Wrenchberg's three, on the same lakes since the new water.
  wheelhouse: [{ x: 6.4, z: -416.8, wet: true, trail: 'Home Run' }, { x: 674, z: 178, wet: true, trail: 'Tailwind' }, { x: 685, z: -285, trail: 'Headwind' }] };
// The story's islands' camps by name, by the trail each is off (campspots.js has what stands at them). Claude's names. The key a night there is kept by is not the name.
const NAMED = {
  tutorial: { 'Signpost Trail': 'Heron Camp', 'Lift Lane': 'Starling Camp' },
  wheelhouse: { 'Home Run': 'Tarn Camp', Tailwind: 'Maple Lake Camp', Headwind: 'Upper Lake Camp' },
  highflange: { 'Three Cross': 'Three Cross Camp', 'Off Center': 'Off Center Camp', 'The Ramp': 'Ramp Camp' },
  bridges: { 'Big Lake Loop': 'Big Lake Camp', 'Palisades Trail': 'Palisades Camp', 'Barn Burner': 'Barn Burner Camp', 'Gap Road': 'Wild Branch Camp', 'Cloud Walk': 'Cloud Camp' },
  fourwinds: { 'Quarry Road': 'Larch Camp', 'Fog Ridge Fire Road': 'Seeblick Camp', 'Bald Knob Fire Road': 'Bald Knob Camp', 'Sakura Riverwalk': 'Riverwalk Camp' },
  homespoke: { 'Best Day': 'Kettle Tarn Camp', 'Coast Path': 'Peepers Camp', 'Kite Hill Road': 'Kite Hill Camp' },
};
{
  const mapNo = Object.keys(MAPS).indexOf(MAP_ID);
  let seed = 7300 + Math.max(0, mapNo) * 131;
  const dice = () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const used = [...COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...(RANGE ? [RANGE.mat, RANGE.turn] : []), ...WILD_RANGES.map(r => r.mat),
    ...(KENDAMA ? [[KENDAMA.x, KENDAMA.z]] : []), ...TABLES.map(t => [t.x, t.z]), ...(MINIGOLF ? [[MINIGOLF.x, MINIGOLF.z]] : []), ...LOST.map(l => [l.x, l.z]),
    ...WORKSHOPS.map(w => [w.x, w.z]), ...world.STASHES.filter(s => !s.supply).map(s => [s.x, s.z])];   // not the tubeless supplies, placed later: campsites stay put
  const wetAround = (x, z, r) => { let k = 0; for (let a = 0; a < 16; a++) if (surfaceAt(x + r * Math.cos(a * 0.3927), z + r * Math.sin(a * 0.3927)) === 'water') k++; return k / 16; };
  // The spot must be clear for the whole camp: ring, benches, tent and the bike, 8 m round.
  const roomy = (x, z) => [...Array(12).keys()].every(a => { const px = x + Math.sin(a * 0.524) * 7, pz = z + Math.cos(a * 0.524) * 7; return !blocked(px, pz, 0) && surfaceAt(px, pz) !== 'water'; }) && !blocked(x, z, 0);
  const far = Math.min(650, HALF * 0.5);
  // Every path's points in 25 m cells, to find quickly whether a spot is within 12 m of one.
  const cells = new Map(), key = (x, z) => `${Math.floor(x / 25)},${Math.floor(z / 25)}`;
  for (const q of PATHS) for (let j = 0; j < q.pts.length; j += 2) { const k = key(q.pts[j], q.pts[j + 1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([q.pts[j], q.pts[j + 1], q.half]); }
  const nearPath = (x, z) => { for (const ox of [-25, 0, 25]) for (const oz of [-25, 0, 25]) for (const [px, pz, h] of cells.get(key(x + ox, z + oz)) ?? []) if (Math.hypot(px - x, pz - z) < 12 + h) return true; return false; };
  const found = [];
  for (const p of PATHS) {
    if (p.surface !== 'dirt' && p.surface !== 'gravel') continue;
    for (let i = 0; i < p.pts.length - 2; i += 10) {
      const x0 = p.pts[i], z0 = p.pts[i + 1], dx = p.pts[i + 2] - x0, dz = p.pts[i + 3] - z0, len = Math.hypot(dx, dz) || 1;
      if (Math.hypot(x0 - SPAWN.x, z0 - SPAWN.z) < far) continue;
      for (const s of [1, -1]) for (const off of [20, 30, 45]) {
        const x = x0 + s * dz / len * off, z = z0 - s * dx / len * off;
        // Nearer than 12 m to any path, the trail runs through camp.
        if (used.some(([ux, uz]) => Math.hypot(ux - x, uz - z) < 60 * SNUG) || nearPath(x, z) || campable(x, z) || !roomy(x, z)) continue;
        const wet = wetAround(x, z, 30), top = SUMMITS.some(t => Math.hypot(t.x - x, t.z - z) < 120);
        const score = (wet > 0.05 && wet < 0.6 ? 3 : 0) + (top ? 2 : 0) + height(x, z) / 60 + dice() * 1.5;
        found.push({ x, z, score, wet: wet > 0.05, top, trail: p.name });
        break;
      }
    }
  }
  found.sort((a, b) => b.score - a.score);
  const names = new Set();
  for (const f of KEPT[MAP_ID] ?? found) {
    if (CAMPSITES.length >= (KEPT[MAP_ID]?.length ?? many(4))) break;
    if (CAMPSITES.some(c => Math.hypot(c.x - f.x, c.z - f.z) < 400 * SNUG)) continue;
    // Not on a lift station's doorstep: its level ground and the way across to its trail would run through camp.
    if (world.LIFTS.some(l => [l.from, l.to, l.mid].some(e => e && Math.hypot(e[0] - f.x, e[1] - f.z) < 18))) continue;
    // The fire ring faces the best of the view: the water if there is some, otherwise downhill.
    let face = 0, most = -Infinity;
    for (let k = 0; k < 16; k++) {
      const ang = k * Math.PI / 8; let v = 0;
      for (const r of [15, 30, 50]) { const px = f.x + Math.sin(ang) * r, pz = f.z + Math.cos(ang) * r; v += (surfaceAt(px, pz) === 'water' ? 3 : 0) + (height(f.x, f.z) - height(px, pz)) * 0.2; }
      if (v > most) { most = v; face = ang; }
    }
    const [tx, tz] = tentSpot({ x: f.x, z: f.z, facing: face });
    if (campable(tx, tz) || blocked(tx, tz, 0)) continue;
    const rx = Math.round(f.x * 10) / 10, rz = Math.round(f.z * 10) / 10;
    if (blocked(rx, rz, 0)) continue;   // the spot is kept to a tenth of a metre, which can put it just inside a trunk
    const a = Math.atan2(f.x, -f.z), dir = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'][Math.round(a / 0.785 + 8) % 8];
    let name = `${dir} ${f.wet ? 'water' : f.top ? 'summit' : 'woods'} camp`;
    if (f.trail && !names.has(`${f.trail}`)) name = `${f.wet ? 'Waterside' : f.top ? 'Hilltop' : 'Woods'} camp off ${f.trail}`;
    names.add(f.trail);
    name = NAMED[MAP_ID]?.[f.trail] ?? name;
    CAMPSITES.push({ name, x: rx, z: rz, facing: face, key: `${MAP_ID}:site${CAMPSITES.length}` });   // keyed by map, so the camp record can be the rider's across maps
  }
}
// The campsite at (x, z), within r metres, or null.
export const siteAt = (x, z, r = 10) => CAMPSITES.find(c => Math.hypot(c.x - x, c.z - z) < r) ?? null;
// Where the tent goes at a campsite: behind the ring, away from the view.
export function tentSpot(c) { return [c.x - Math.sin(c.facing) * 4.5, c.z - Math.cos(c.facing) * 4.5]; }
