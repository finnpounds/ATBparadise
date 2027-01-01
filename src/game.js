// The player's progress: the build on the bike, the parts they own and how used each was when they got it,
// caps, and what has been found. Kept in the browser between visits.
import { freshGear } from './gear.js';
import { freshFishing } from './fishing.js';
import { STOCK, SLOTS, PARTS, BAGS, normalise, unpack, frontOf } from './catalogue.js';
import { MAP_ID, SAVE_TAG, JUST_KEN, KEN_HOME, SECOND, SLOT } from './maps.js';
import { claim, held, keepSafe } from './keeping.js';
import { copy, EXPLORE } from './backups.js';
import { touch as saved } from './second/save.js';
import { bring, send } from './justken.js';
import { keptOf } from './skishop.js';
import { loadSaves, writeSaves, riderKey, settleLegs, settleVolume, LEGS } from './saves.js';
import { kitOf, setPost, START_LOOK } from './apparel.js';
import { KIT_WORTH } from './economy.js';
import { note } from './provenance.js';
import { loadFrames } from './framebuild.js';
import { loadBars } from './ownbars.js';
import { gain, emptyBin, oneFrame } from './spares.js';
import { arrives } from './sizes.js';
import { renamed } from './brands.js';
import { bring as bringWith, settle } from './goeson.js';

const START = normalise(STOCK);   // the stock bike, with its front shifter named

// Adding anything after a ? in the address (say ?test) gives a separate save, so testing never
// touches the real one (maps.js SAVE_TAG). The save is in two parts (saves.js): the rider's (the bike,
// parts, garage, caps and the rest you carry), one for every map, and each map's own (stashes and
// workshops are counted per map; the Fells keeps the original key).
const fresh = () => ({
  build: { ...START },
  // owned[slot][part id] = condition, 0 to 1: how used it was when you got it, which is only what it is worth. It never changes.
  owned: Object.fromEntries(Object.keys(SLOTS).map(slot =>
    [slot, { [START[slot]]: { chain: 0.55, cassette: 0.6, rearMech: 0.6, brakes: 0.5, shiftHousing: 0.7 }[slot] ?? 1 }])),
  true: 1,         // how true the wheels are, 0 to 1: landings knock them out, a workshop trues them
  found: [],       // stashes already emptied, by index
  known: [0],      // workshops discovered, by index
  seen: '',        // the full map's fog of war: squares the bike has been near, a bit each, as hex (fog.js)
  free: false,     // free build: every part unlocked and as new
  caps: 0,         // bottle caps: picked up on the trails, won on sprints, spent at the shops
  capsGot: [],     // caps already picked up, by index
  best: {},        // best time for each sprint, in seconds, by name
  runs: {},        // each named trail's and sprint's records, by name and way along it (runs.js remember)
  golds: [],       // sprints finished inside the par time
  summits: [],     // summits reached, by index
  plates: [],      // race plates taken off the trees, by index (world.PLATES)
  litter: [],      // litter picked up off the trails, by index (world.LITTER)
  empties: 0,      // empty beer cans in the bag: from beers drunk and cans picked up; set up as targets off the bike
  waypoint: null,  // { x, z } set on the full map
  settings: { rumble: true, volume: 0.6, volSquared: true, legs: LEGS, view: 'normal', ragdoll: true, fallAsked: true, daynight: true, dayAsked: true, discLine: false, seasons: 'turn' },   // seasons: 'turn' or a season to hold at (seasons.js HOLD); view: near, normal or far (main.js VIEWS); ragdoll: crashes throw the rider off (on by default since 2026-12-28, below); daynight: the day and night cycle (dayAsked: on by default since 2026-12-21, below); discLine: disc golf's far view with the flight line, instead of the close view with a target
  clock: 7,        // the time of day, in hours, when day and night is on (main.js); a new game starts a little after sunrise
  year: 7.5,       // the time of year, in months from 1 March (seasons.js); a new save starts in mid-October
  odo: 0,          // metres ridden; shops restock as it grows
  lube: 0,         // bottles of chain lube carried
  lubed: 0,        // metres left of the last application
  boost: 0,        // seconds of coffee left
  parcels: [],     // deliveries in the saddlebag: freight.js says what is in one
  bins: {},        // workshop index -> the restock whose free bin has been taken
  bought: [],      // shelf items already bought, by key
  jobsDone: [],    // deliveries made, by key
  revealed: [],    // stashes shown by a bought map, by index
  ghosts: {},      // the best run on each sprint, by name: { f: recorded positions } (ghost.js)
  discBest: null,  // fewest throws for a full round of disc golf
  biathlonBest: null,   // fastest biathlon, seconds, penalties included
  stove: false,    // a camp stove, for coffee outside
  camp: { shelter: null, bag: false, nights: 0, sites: [], wild: 0 },   // overnighters (camp.js): the shelter and bag, nights out, campsites slept at
  rested: 0,       // seconds of riding left of a night's sleep (a little more power)
  gear: freshGear(),  // discs and slingshots (gear.js)
  fishing: freshFishing(),   // rods, lures and bait, and what has been caught (fishing.js)
  beans: 0,        // pots of coffee left in the bag of beans
  beers: 0,        // cans of beer carried
  smokes: 0,       // cigarettes carried
  can: 0,          // what is left of an open can of beer, 0 to 1 (economy.js sip)
  cig: 0,          // what is left of a lit cigarette, 0 to 1 (economy.js drag)
  bite: 0,         // what is left of a snack being eaten, 0 to 1 (snacks.js)
  cup: 0,          // what is left of a coffee to go, 0 to 1 (snacks.js)
  high: 0,         // seconds of riding left high (a joint or a bowl)
  fed: 0,          // seconds of riding left fed (a snack)
  buzz: 0,         // seconds of riding left of the beer's buzz (the aim wobbles)
  steady: 0,       // seconds of riding left of a cigarette's calm (a steadier aim)
  lungs: 0,        // share of the sprint reserve the cigarettes have taken, 0 to 0.5; it comes back while riding
  brewedAt: [],    // summits where coffee has been made, by index
  kendama: 0,      // how many kendama goals are done (kendama.js GOALS); the first game counted its tricks in order
  kendamaDone: null,   // the kendama goals done, by id (made from the count above for old saves)
  kendamaTut: 0,       // the old kendama's first-visit cues (no longer used)
  kendamaFP: 0,        // passes landed with the first-person kendama's first-visit cues showing (they stop at 4)
  kendamaBest: null,   // { line, mosh }: the longest clean kendama line, the most moshikame in a row
  book: [],        // build book entries done, by id (buildbook.js)
  shooed: [],      // flocks of geese shooed, as "flock:restock", so each pays once a restock
  journal: [],     // past rides, newest first: { date, km, climb, top, mins, trails }
  got: [],        // the last parts taken in, oldest first: { slot, id, at } with at the odometer then, in metres
  story: null,     // where the story is: { step, base: the save's counts when the step began, said: the step last spoken } (story.js)
  challenges: [],  // challenges done, by id (story.js CHALLENGES)
  records: {},     // longest manual, wheelie and skid (m), longest air (s), top speed on the ground (km/h)
  tricks: 0,       // tricks landed, all told
  trickList: {},   // how many times each trick on the list was landed, by id (tricklist.js)
  trickLine: 0,    // the longest line of tricks
  garage: [],      // bikes kept in your garage: { name, build, parts: [[slot, id, condition]] } (garage.js)
  wheelsets: [],  // wheels kept whole off the bike, tyres on: { name, parts, lacing, wheel, true, tubeless } (garage.js)
  off: [],        // places still empty on the bike in the stand at home, only while the parts screen is open there (stand.js)
  bin: {},        // the parts bin there was at home until 2027-01-01: emptied into your parts on loading (spares.js emptyBin)
  sold: {},        // bikes sold to people by the trails, by person id: { name, build }
  pete: null,      // Pete's saddlebag: null on the trail, 'carried', then 'returned'
  tracked: null,   // the mission picked on the map's Missions list (main.js missions()): its id; the HUD and the pin follow it
  peteAsked: false, // Pete has asked you to find it: its stretch of trail lights up on the minimap
  alleycat: null,  // { won, rode, best (s), spare (s) }
  weather: { wet: 0, raining: false, next: 480 },   // how wet the trails are (0 to 1), whether it is raining, seconds until that changes
  wind: null,      // the breeze over the map (wind.js): where it is from, how hard, where it is heading; made on first ride
  toolkit: { roll: false, tubes: 0, patches: 0, links: 0, spokes: 0, plugs: 0 },   // the tool roll and what it is used up on (breakdowns.js)
  trouble: null,   // a breakdown on your bike: { kind: flat | chain | loose | spoke, where: rear | front, burp } (breakdowns.js)
  troubleAt: 0,    // the odometer at the last breakdown: never two within a few km
  tubeless: null,  // the wheels set up tubeless: { tyres, rims, kind: ready | split, sealant: metres left }
  helped: 0,       // riders helped by the trail
  fixed: 0,        // your own breakdowns fixed by the trail
  papers: {},      // each frame's papers, by id: { seed, how it came to you, date } (provenance.js makes its serial and history)
  wall: [],        // the photo wall in your garage, oldest first: { id, build, name, caption, date, at (odometer) }
  kit: null,       // what the rider wears, by apparel.js KIT slot (filled in by kitOf)
  closet: null,    // clothes owned, by id (apparel.js CLOTHES)
  look: null,      // the rider: { skin, hair, hairColor, beard, height in cm }
  dirt: 0,         // how muddy the clothes are, 0 to 1; a wash at a workshop cleans them
  load: [],        // the latest finds, strapped on the bike for looks until you next stop at a workshop or home: { slot, id } (packing.js)
  page: null,      // today's page as it is gathered (daybook.js)
  daybook: [],     // the pages of days gone, oldest first (daybook.js)
  pack: {},        // where you want each thing carried, by its key: a bag's slot, 'pocket' or 'back' (packing.js)
});

export const state = { ...fresh(), ...loadSaves(localStorage, MAP_ID, SAVE_TAG) };
if (JUST_KEN) bring(localStorage, state, KEN_HOME, !localStorage.getItem(riderKey(SAVE_TAG)));   // the kendama you know from Explore (justken.js)
state.gear = { ...freshGear(), ...state.gear };
// Day and night came on by default on 2026-12-21 (Finn). A save from before has it off only because that was the default, so it is
// turned on once; turned off again on the settings screen, it stays off.
export const dayTurnedOn = !state.settings.dayAsked && !state.settings.daynight;
settleVolume(state.settings);
settleLegs(state.settings);   // the standard rider changed: dials set before it are turned to the same legs
if (!state.settings.dayAsked) { state.settings.daynight = true; state.settings.dayAsked = true; }
// So did ragdoll crashes, on 2026-12-28 (Finn: "have ragdoll on by default"). No save says whether its off was chosen, so each is turned on once; off again stays off.
if (!state.settings.fallAsked) { state.settings.ragdoll = true; state.settings.fallAsked = true; }
loadBars(state);
loadFrames(state);   // frames built for you at a framebuilder join the catalogue before the build is checked
// Once a save file has been loaded in (settings), the game in memory must not write over it before
// the page reloads.
let frozen = false;
export const freeze = () => { frozen = true; };
claim(SAVE_TAG);
let copied = Date.now(), was = '';
// What has been done, without what goes by itself while nobody plays (the clock, the weather, the day’s minutes). A tab left open is not the one played last: neither the menu's Continue nor the account (storysaves.js `at`) may take it for that.
const done = () => { const { savedAt, clock, year, weather, journal, ...rest } = state; return JSON.stringify(rest); };
export const save = () => {
  if (frozen || !held()) return;
  const is = done(), moved = is !== was;
  if (moved || !state.savedAt) state.savedAt = Date.now();
  was = is;
  if (!keepSafe(() => writeSaves(localStorage, MAP_ID, keptOf(state), SAVE_TAG))) return;
  if (SECOND) { if (moved) saved(); } else if (state.savedAt - copied > 4 * 60e3) { copied = state.savedAt; copy(EXPLORE, SLOT); }      // stories: a copy at each step (second/save.js)
  if (JUST_KEN) send(localStorage, state, KEN_HOME);
};

export const owns = (slot, id) => state.free || slot === 'paint' || id === 'none' || id in state.owned[slot];

// Take a part into your parts, keeping the better copy if you already have one. A whole groupset
// (slot 'drivetrain') unpacks into its crankset, derailleurs, cassette, chain and shifters. Each one
// goes on the end of the recently acquired list (the last 30), unless remember is false. A frame's papers are
// drawn up the first time it comes to you; how says how it did ('found it by the water', 'bought it at ...').
// What a part comes with (goeson.js: a hydraulic brake's levers, a frame's headset, the small hardware) comes to you too; returned as [[slot, id]].
// size: the wheel size of a rim or tire bought in one (sizes.js).
export function take(slot, id, condition, remember = true, how, size) {
  if (slot === 'frame' && id !== 'none') note(state, id, how);
  const parts = slot === 'drivetrain' ? unpack(id) : { [slot]: id }, extra = [];
  for (const [s, part] of Object.entries(parts)) if (part !== 'none') {
    arrives(state, s, part, size);
    const fresh = part in (state.owned[s] ?? {}) ? state.got.find(g => g.slot === s && g.id === part)?.fresh : 2;   // one you hadn't got: 2 until the parts screen has shown you it, 1 until you have rested on it there
    gain(state, s, part, condition);       // a second copy goes to the duplicates (spares.js)
    if (remember) state.got = [...state.got.filter(g => g.slot !== s || g.id !== part), { slot: s, id: part, at: state.odo ?? 0, ...(fresh && { fresh }) }].slice(-30);
    extra.push(...bringWith(state, s, part, condition));
  }
  return extra;
}

// A save from before the drivetrain was split owned whole groupsets: unpack them. Any slot the save
// doesn't know gets its stock part, and if the old build can't go together under the new rules, the
// part it is missing is given (worn), so nobody loses their bike.
{
  renamed(state);
  try {   // the saved builds are kept by name
    const rigs = JSON.parse(localStorage.getItem('altbike.rigs') || '{}'), now = Object.fromEntries(Object.entries(rigs).map(([n, b]) => [renamed(n), b]));
    if (Object.keys(now).join() !== Object.keys(rigs).join() && Object.keys(now).length === Object.keys(rigs).length) localStorage.setItem('altbike.rigs', JSON.stringify(now));
  } catch {}
  // Shifters came as a pair until 2026-12-23: with each rear one you have comes the front one that was its other half.
  if (!state.owned.frontShifter && state.owned.shifters) {
    const halves = o => Object.fromEntries(Object.entries(o).filter(([id]) => frontOf(id) !== 'none').map(([id, c]) => [frontOf(id), c])), more = [];
    state.owned.frontShifter = halves(state.owned.shifters);
    if (state.bin?.shifters) state.bin.frontShifter = halves(state.bin.shifters);
    for (const [s, id, c] of state.dupes ?? []) if (s === 'shifters') more.push([frontOf(id), c]);
    for (const b of [...(state.garage ?? []), state.lent?.bike].filter(Boolean)) {
      const front = frontOf(b.build.shifters), pair = b.parts.find(([s]) => s === 'shifters');
      b.build.frontShifter = b.build.frontMech === 'none' ? 'none' : front;
      if (pair && front !== 'none') b.build.frontShifter === front ? b.parts.push(['frontShifter', front, pair[2]]) : more.push([front, pair[2]]);
    }
    for (const [id, c] of more) if (id !== 'none') gain(state, 'frontShifter', id, c);
    if (state.off?.includes('shifters')) state.off.push('frontShifter');
  }
  for (const slot in SLOTS) state.owned[slot] ??= {};
  // Parts whose id changed when a spec was corrected (2026-12-17: 105 R7000 is made up to 11-32, not 11-34;
  // 2026-12-19: the grey-tread Ultradynamicos are the Race casing, and the old red Mars was in sizes it is not made in, so it is one too).
  for (const [slot, from, to] of [['cassette', 'shimano-105-r7000-11-34', 'shimano-105-r7000-11-32'], ['tyres', 'ultradynamico-rose-grey', 'ultradynamico-rose-race'],
    ['tyres', 'ultradynamico-mars-red', 'ultradynamico-mars-race']]) {
    if (from in state.owned[slot]) { state.owned[slot][to] = state.owned[slot][from]; delete state.owned[slot][from]; }
    if (state.build?.[slot] === from) state.build[slot] = to;
    for (const g of state.got ?? []) if (g.slot === slot && g.id === from) g.id = to;
  }
  // Headlamps got a slot of their own (2026-12-20): one owned or worn as the bike light moves over (garage bikes, rigs and the
  // build go through normalise, which moves a headlamp named as the light).
  for (const id of Object.keys(state.owned.light)) if (PARTS.headlamp.some(p => p.id === id)) { state.owned.headlamp[id] = state.owned.light[id]; delete state.owned.light[id]; }
  if (state.build && PARTS.headlamp.some(p => p.id === state.build.light)) { state.build.headlamp ??= state.build.light; state.build.light = 'none'; }
  for (const g of state.got ?? []) if (g.slot === 'light' && PARTS.headlamp.some(p => p.id === g.id)) g.slot = 'headlamp';
  if (state.tubeless?.kind === 'ghetto') state.tubeless.kind = 'split';   // the split-tube setup's old name (renamed 2026-12-20)
  const groups = state.owned.drivetrain;
  delete state.owned.drivetrain;
  for (const id in groups ?? {}) take('drivetrain', id, groups[id], false);
  // (Left mid-build at home, state.off: the empty places are main.js's to sort out with stand.js heal(), not filled here.)
  for (const slot in SLOTS) if (!state.off?.length && !Object.keys(state.owned[slot]).length) state.owned[slot][START[slot]] = 1;
  // Cable housing is one pile for both cable slots: a length found or bought can go on the brakes or
  // the gears. The two slots share one object (saved twice, joined again here).
  state.owned.brakeHousing = { ...state.owned.shiftHousing, ...state.owned.brakeHousing };
  state.owned.shiftHousing = state.owned.brakeHousing;
  // Racks and bags are one pile for their five places on the bike (catalogue.js BAGS), joined the same way.
  state.owned.cargo = Object.assign({}, ...BAGS.map(s => state.owned[s] ?? {}));
  for (const s of BAGS) state.owned[s] = state.owned.cargo;
  emptyBin(state);     // (after the piles above are joined, so a copy of one you have is seen)
  state.load = oneFrame(state.load ?? []);   // the latest finds, seen on the bike (packing.js)
  state.pack ??= {};   // which bag each thing you carry goes in, by your choice (packing.js)
  // Hubs and cassettes didn't have to match before. If the old group's cassette doesn't go on the
  // old hub, fit a hub that takes it: one you own if there is one, otherwise a worn one, given.
  const cassette = PARTS.cassette.find(c => c.id === unpack(state.build?.drivetrain).cassette);
  const takes = h => cassette && h && cassette.fits.some(b => h.body.includes(b));
  if (cassette && !state.build.cassette && !takes(PARTS.hubs.find(h => h.id === state.build.hubs))) {
    const hub = PARTS.hubs.find(h => takes(h) && owns('hubs', h.id)) ?? PARTS.hubs.find(takes);
    state.owned.hubs[hub.id] ??= 0.5;
    state.build.hubs = hub.id;
  }
  state.build = normalise(state.build, owns);
  for (const slot in SLOTS) if (!state.off?.includes(slot) && !owns(slot, state.build[slot])) state.owned[slot][state.build[slot]] = 0.5;
  // Papers for frames that came before papers did (and for the first bike, in a new save).
  for (const id of [...Object.keys(state.owned.frame), ...(state.garage ?? []).map(b => b.build.frame)])
    note(state, id, id === STOCK.frame ? 'your old bike, the one you learned on. It has seen some winters' : undefined);
  settle(state);   // the hardware that parts now come with, for saves from before they did
  kitOf(state);    // clothes and looks, for saves from before them
  // Tune-up kits are gone (2026-12-29): any in the bag are paid back in caps, once. With unlimited inventory on, the ones that were really yours.
  const kits = state.settings?.stockWas ? state.settings.stockWas.kits : state.kits;
  if (kits > 0) state.caps = (state.caps || 0) + kits * KIT_WORTH;
  delete state.kits; delete state.settings?.stockWas?.kits;
  if (state.story?.id === 'chain' && !(state.lubed > 0 || state.lube > 0)) state.lube = 1;   // Hal's first job was a tune-up, and is a bottle of oil now
  // Once, for saves from before 2026-12-29: a rider left at the old 178 cm is as tall as a new one, and saddles nobody had moved go up a little.
  if (!state.saddlesUp) {
    if (state.look.height === 178) state.look.height = START_LOOK.height;
    for (const b of [state.build, ...(state.garage ?? []).map(g => g.build)]) if (b?.fit?.post === 0) b.fit.post = setPost(PARTS.frame.find(f => f.id === b.frame), state.look.height);
  }
  state.saddlesUp = 1;
}

// What tells on how the bike rides, for tune.js: only how true the wheels are. A used part rides as well as a new one.
export const conditions = () => ({ true: state.free ? 1 : state.true ?? 1 });

// Leaving free build: any fitted part that isn't owned goes back to one that is.
export function keepToOwned() {
  for (const slot in SLOTS) if (!owns(slot, state.build[slot])) state.build[slot] = BAGS.includes(slot) ? 'none' : Object.keys(state.owned[slot])[0] ?? 'none';
  state.build = normalise(state.build, owns);
  for (const slot in SLOTS) if (!owns(slot, state.build[slot])) state.owned[slot][state.build[slot]] = 0.5;   // nothing owned fits: the bike keeps what it needs
}
