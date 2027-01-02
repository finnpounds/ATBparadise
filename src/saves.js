// Saves as a file: every map's progress and the saved rigs, written out so they can be backed up or
// carried to another browser or computer, and read back in. No drawing here; the settings screen
// has the buttons. Saves are filed by map id, not by browser key, so a file from a ?test tab loads
// into a real one and back.
import { MAPS, SLOTS, slotTag, mapKey, caseOf, TOLD_IDS } from './maps.js';
import * as US from './units.js';

export const keyFor = (id, suffix) => 'altbike.save' + (id === 'fells' ? '' : '.' + id) + suffix;
const RIGS = 'altbike.rigs';

// ---- One bike across every map (Finn, 2026-12-19: "the one bike across all 4 maps idea. The train station in each
// town is a great call"). The save is in two parts: the rider's, kept once and carried from map to map by train (the
// bike, every part and its shape, the garage, caps, what is in the saddlebag that isn't a parcel, gear, records,
// settings), and each map's own (what has been found, discovered and ridden there: stashes, workshops, sprints,
// summits, the story, the people there, parcels for its workshops, which lost discs are picked up).
export const riderKey = suffix => 'altbike.rider' + suffix;
// A new field in the save that belongs to the bike, the parts or the rider (not to a place on one map) must be added here,
// or it stays behind on the map where it was written.
export const RIDER = ['build', 'hurry', 'owned', 'boxed', 'true', 'kits', 'free', 'caps', 'settings', 'clock', 'year', 'yearTo', 'odo', 'lube', 'lubed', 'boost', 'coffeeHad', 'stove', 'gear',   // coffeeHad: seconds of coffee ever drunk (snacks.js)
  'beans', 'beers', 'smokes', 'treats', 'sugar', 'empties', 'buzz', 'steady', 'lungs', 'book', 'journal', 'got', 'records', 'tricks', 'garage', 'off', 'stands', 'aside', 'bin', 'dupes', 'onCounter', 'papers', 'wall', 'weather', 'bigsky',   // bigsky: how near the next big night is, and tonight's (bigsky.js)
  'learn', 'learnOn', 'learnBase', 'learnSaid', 'knows', 'kendama', 'kendamaDone', 'kendamaTut', 'kendamaFP', 'kendamaBest', 'kenStats', 'tools',
  'wheelsets', 'toolkit', 'trouble', 'troubleAt', 'groupRides', 'groupIn', 'groupN', 'tubeless', 'helped', 'fixed', 'camp', 'rested', 'wood',   // camp: the overnighters' kit and nights (campsite keys carry their map)
  'guide', 'photoLook', 'photos', 'fishing', 'boats', 'birds',   // photo.js: the field guide, the film look last used, pictures taken; fishing; boats (boats.js: the Oru, metres paddled and sailed); the birds' life list (birds.js)
  'kit', 'closet', 'look', 'saddlesUp', 'dirt', 'outfits', 'bespoke',   // the rider's clothes and looks, and the outfits kept in the dresser (apparel.js), and what Matt is making you (bespoke.js)
  'art',   // the sculptures' plates you have read, and which of their makers you have met (artFolk.js)
  'sides', 'teachers', 'hands', 'heard',   // Story mode's things to do besides: which you have been told of, and how far each is (year/sidelist.js), who has said they'll teach you, and what you have heard of the other islands (year/gossip.js)
  'smokeTricks',   // smoke tricks done and the one last picked (smoketricks.js)
  'skills',   // the skill tree (skills.js)
  'things',   // the small trees of the things you use: which skills you have been told are lit (thingtrees.js)
  'roll', 'wants', 'eaten', 'wheelKnown', 'tonight',   // Story mode's tools, what has asked for one, what was in your pockets (year/tools.js), and whether you have taken something in hand with R1 yet (activities.js)
  'lampOff',   // the headlamp switched off by you (lamplight.js)
  'bounty', // the jobs off the towns' boards: on, done, boards read (bounties.js)
  'sized',  // the sizes your rims and tires are in (sizes.js)
  'stocked',  // what you had when the shops' last restock came in (economy.js had)
  'made',   // what was made for you in a maker's shed (making.js)
  'arcRun', // your quickest run through all of them, s (trickbook.js)
  'arc',    // the moves of the trick chapters you have done (chapters.js)
  'along',  // where people have asked you along to, and you went (comealong.js)
  'regular',  // how often the collector has seen you (economy.js `visit`)
  'knownWas',  // shops found, as numbers, from the day every island shared one list by mistake (ownShops)
  'gifts',  // what you gave whom, and what you know they like (likes.js)
  'days',   // whose days you have seen, and the ways walked together (goingabout.js)
  'crews',   // who you are in with on High Flange (crews.js)
  'gardens',   // the year ridden round, and the rain at eleven (gardensMesh.js)
  'trickList', 'trickLine',   // the trick list and the longest line (tricklist.js)
  'ruler',   // the maps the mysterious ruler was found on (world.RULER, activities.js)
  'suitcase',   // what fell off the 4:10, and which of it has been taken back (suitcase.js)
  'radio',   // the tiny radio: whether one is on your bars, and which of its lines you have heard (radio.js)
  'myFrames',   // frames built for you at a framebuilder (framebuild.js)
  'horse',   // horses ridden, how far, flips, the golden horseshoes found and the hoists set going (horseback.js; both by island)
  'ways',   // the short cuts you have found, by the cut's id (ways.js)
  'lights',   // the light rooms you have sat in, by island and name (lightworksMesh.js)
  'hikes',   // the footpaths' registers signed, stones put on cairns, slides ridden, by the walk's id (hiking.js)
  'ski',   // days on skis: runs, feet down, the fastest, the best time down each run (skiing.js)
  'lent',   // a kept bike out on loan (quests.js)
  'loot', 'myBars',   // how far a story game's good parts have come (loot.js), and bars you bent yourself (ownbars.js)
  'chapter', 'trade', 'late', 'lastIsle', 'wren', 'wing', 'farCups', 'cups', 'keys', 'supper',   // the story's chapter you are up to, once the first is done, the repair tech's tools, the fourth's islands told, the last of them, and Wren found (repairs.js, workorder.js, longway.js, wren.js), and whether Hal has written about the seven keys (keys.js)
  'pilot',   // Bunty the pilot: the hat, what you may do with the helicopter, your best at each job (helicall.js, skyjobs.js)
  'newfolk',   // the people behind the newest things: whose job is on, and whose is done (newfolk.js)
  'heliCall',   // a story game: some island's helicopter is mended, so it comes when called on any (helicall.js)
  'pass', 'isles',   // the islands open to you in a story game, and the rail pass off the starting island (isles.js)
  'load', 'pack',   // what rides on the bike and where it is packed (packing.js)
  'foraged', 'named', 'flora',   // handfuls picked of each kind, those the mushroom stranger has named (stranger.js), and the plants in the field guide (forage.js)
  'film',      // rolls of film, and which is in the camera (film.js)
  'matches',   // a matchbook from each bar and inn (matchbooks.js)
  'pantry', 'now', 'can', 'cig', 'bite', 'cup', 'high', 'trip', 'fed',
  'mates', 'legends',
  'club',   // best rounds at the shooting clubs (clubgames.js)
  'week', 'ribbons', 'swaps', 'digs',   // weekend.js: which weekend it is, bike show ribbons, parts swapped, crew digs
  'page', 'daybook',   // daybook.js: today's page as it is gathered, and the pages of days gone
  'savedAt',   // when it was last saved, ms: the menu's Continue (menu.js)
  'saveName',   // what the player calls this save on the main menu (menu.js)
  'day', 'trophies', 'done', 'passport',   // awards.js: today's sheet, the trophy case, and everything done by map (the passport reads it)   // sesh.js: how well you know each rider, and what they've handed over this restock   // snacks.js: kinds of beer and smokes, snacks, coffee to go, weed and the rolling kit; what is open; high and fed
  'wheels', 'mailorder',   // the phone: videos watched and liked (wheels.js), parts on their way by post (mailorder.js)
  'skate',   // the skateboard: which one you ride, and what you have done on it (skating.js)
  'boardParts'];   // decks, trucks and wheels for the boards: what is yours, and what is on which (boardparts.js)

// A whole save in memory, cut into the rider's part and the map's. The lost discs picked up are the map's, though
// the disc bag they went into is the rider's.
export function splitState(state) {
  const rider = {}, map = {};
  for (const k in state) (RIDER.includes(k) ? rider : map)[k] = state[k];
  if (rider.gear) { const { lost, ...gear } = rider.gear; rider.gear = gear; map.gear = { lost: lost ?? [] }; }
  return { rider, map };
}
// And put back together: the map's part, with the rider's over it.
export const joinState = (map, rider) => ({ ...map, ...rider, ...(rider.gear || map.gear ? { gear: { ...rider.gear, lost: map.gear?.lost ?? [] } } : {}) });

// The first time a save from before the train is loaded, the bikes and parts of every map's save become the one rider:
// every part owned anywhere (the best copy of each), the caps, kits and supplies added up, every garage's bikes, the
// gear and records of all of them. The bike being ridden, and its wheels' trueness, come from the map ridden most;
// settings, the time and the weather from the map being loaded. saves: { mapId: save }.
export function mergeRiders(saves, here) {
  const list = Object.entries(saves).filter(([, s]) => s && typeof s === 'object');
  if (!list.length) return null;
  const most = list.reduce((a, b) => ((b[1].odo ?? 0) > (a[1].odo ?? 0) ? b : a))[1], now = saves[here] ?? most;
  const sum = k => list.reduce((n, [, s]) => n + (+s[k] || 0), 0), union = k => [...new Set(list.flatMap(([, s]) => s[k] ?? []))];
  const owned = {};
  for (const [, s] of list) for (const slot in s.owned ?? {}) for (const [id, c] of Object.entries(s.owned[slot] ?? {}))
    (owned[slot] ??= {})[id] = Math.max(owned[slot][id] ?? 0, c);
  const records = {};
  for (const [, s] of list) for (const [k, v] of Object.entries(s.records ?? {})) records[k] = Math.max(records[k] ?? 0, v);
  const best = list.map(([, s]) => s.kendamaBest).filter(Boolean);
  const odo = sum('odo');
  const rider = {
    build: most.build, true: most.true, owned, odo,
    kits: sum('kits'), caps: sum('caps'), lube: sum('lube'), beans: sum('beans'), beers: sum('beers'), empties: sum('empties'), smokes: sum('smokes'), tricks: sum('tricks'),
    stove: list.some(([, s]) => s.stove), free: now.free, settings: now.settings, clock: now.clock, weather: now.weather,
    lubed: most.lubed, boost: most.boost, buzz: most.buzz, steady: most.steady, lungs: most.lungs,
    book: union('book'), garage: list.flatMap(([, s]) => s.garage ?? []), records,
    papers: Object.assign({}, ...list.map(([, s]) => s.papers ?? {})), wall: list.flatMap(([, s]) => s.wall ?? []),
    journal: list.flatMap(([, s]) => s.journal ?? []).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 20),
    got: (most.got ?? []).map(g => ({ ...g, at: (g.at ?? 0) + odo - (most.odo ?? 0) })),   // kept as far back from the odometer as before
    gear: { discs: union2(list.map(([, s]) => s.gear?.discs)), slings: union2(list.map(([, s]) => s.gear?.slings)), disc: most.gear?.disc, ...(most.gear?.sling ? { sling: most.gear.sling } : {}) },
    kendama: Math.max(0, ...list.map(([, s]) => s.kendama ?? 0)), kendamaFP: Math.max(0, ...list.map(([, s]) => s.kendamaFP ?? 0)),
    kendamaTut: Math.max(0, ...list.map(([, s]) => s.kendamaTut ?? 0)),
    kendamaDone: list.some(([, s]) => s.kendamaDone) ? union('kendamaDone') : null,
    kendamaBest: best.length ? { line: Math.max(...best.map(b => b.line ?? 0)), mosh: Math.max(...best.map(b => b.mosh ?? 0)) } : null,
  };
  // The camp kit: the best shelter any map's rider had, a sleeping bag if any had one, the nights and campsites of all.
  const camps = list.map(([, s]) => s.camp).filter(Boolean);
  if (camps.length) rider.camp = { shelter: ['tent', 'tarp', 'bivy'].find(k => camps.some(c => c.shelter === k)) ?? null, bag: camps.some(c => c.bag),
    nights: camps.reduce((n, c) => n + (c.nights || 0), 0), sites: union2(camps.map(c => c.sites)), wild: camps.reduce((n, c) => n + (c.wild || 0), 0),
    ...(camps.find(c => c.pitched) ? { pitched: camps.find(c => c.pitched).pitched } : {}) };
  rider.rested = most.rested;
  if (!rider.gear.discs.length) delete rider.gear;
  for (const k in rider) if (rider[k] === undefined) delete rider[k];
  return rider;
}
const union2 = lists => [...new Set(lists.flatMap(l => l ?? []))];

// A map's save from before the map was redrawn (maps.js land): what was kept by place, or by its number on the old drawing, is let go,
// since it would point at something else now. The story and side quests stay where they were and count from now; parts, caps
// and everything the rider has done are the rider's, and are not touched.
const PLACED = ['found', 'seen', 'capsGot', 'summits', 'plates', 'litter', 'revealed', 'trail', 'weedPicked', 'picked', 'core', 'brewedAt', 'drops', 'sights', 'dares', 'trials', 'glides',
  'best', 'golds', 'ghosts', 'runs', 'waypoint', 'tracked', 'tips', 'anglerTips', 'quests', 'wild', 'groupRiding', 'parcels', 'gear', 'unlocked', 'keysGot', 'tried', 'brought'];
function relaid(map, land) {
  const kept = Object.fromEntries(Object.entries(map).filter(([k]) => !PLACED.includes(k)));
  if (kept.story) kept.story = { ...kept.story, base: {} };
  if (kept.side) kept.side = { ...kept.side, on: {} };
  return { ...kept, land };
}

// `known`, the shops found on an island, is that island's: numbers in its WORKSHOPS. From 2026-12-28 10:02 UTC to 12-29 it was in RIDER too, so
// the numbers went along to islands with fewer shops, and the game did not start there. Such a list is taken off the rider and set aside
// (knownWas). An island saved in that time lost its own list: `shopsLost` says so, and settleShops finds what it can of it.
function ownShops(map, rider) {
  if ('known' in rider) {
    if (Array.isArray(rider.known)) rider.knownWas = [...new Set([...rider.knownWas ?? [], ...rider.known])];
    delete rider.known;
  }
  if (rider.knownWas && Object.keys(map).length && !map.known) map.shopsLost = true;
}
// Once the island is up: a lost list is made again from the numbers set aside whose shops stand where you have been (seen: the map's fog), and a
// number with no shop to it is let go, whatever wrote it.
export function settleShops(state, shops, seen) {
  if (state.shopsLost) state.known = [...new Set([...state.known, ...(state.knownWas ?? []).filter(i => shops[i] && seen(shops[i].x, shops[i].z))])];
  delete state.shopsLost;
  state.known = state.known.filter(i => shops[i]);
}

// The save this visit plays: the rider (merged from the old saves the first time) joined to this map's own.
export function loadSaves(storage, here, suffix = '') {
  const mine = JSON.parse(storage.getItem(keyFor(here, suffix)) || '{}');
  let rider = JSON.parse(storage.getItem(riderKey(suffix)) || 'null');
  if (!rider) {
    const saves = {};
    for (const id in MAPS) { const raw = storage.getItem(keyFor(id, suffix)); if (raw) saves[id] = JSON.parse(raw); }
    rider = mergeRiders(saves, here) ?? {};
  }
  const { map } = splitState(mine), land = MAPS[here].land ?? 1;
  ownShops(map, rider);
  return joinState((map.land ?? 1) === land ? map : relaid(map, land), rider);
}
// Writes the save back: the rider's part once, the map's part under this map.
export function writeSaves(storage, here, state, suffix = '') {
  const { rider, map } = splitState(state);
  storage.setItem(riderKey(suffix), JSON.stringify(rider));
  storage.setItem(keyFor(here, suffix), JSON.stringify(map));
}

// The file's contents for the saves in this storage (suffix: location.search, which names the save).
export function exportSaves(storage, suffix = '') {
  const saves = {};
  for (const id in MAPS) {
    const raw = storage.getItem(keyFor(id, suffix));
    if (raw) saves[id] = JSON.parse(raw);
  }
  const rigs = JSON.parse(storage.getItem(RIGS) || 'null'), rider = JSON.parse(storage.getItem(riderKey(suffix)) || 'null'), map = storage.getItem(mapKey(suffix));
  return { game: 'altbike', version: 2, exported: new Date().toISOString(), saves, ...(rider ? { rider } : {}), ...(rigs ? { rigs } : {}), ...(map ? { map } : {}) };
}

// Reads a save file's text. Returns { saves, rider, rigs, map (the island it was on), summary } or throws an Error saying what is wrong
// with it, in words for the player.
export function readSaveFile(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('That file is not an AltBike save (it is not JSON).'); }
  if (file?.game !== 'altbike' || typeof file.saves !== 'object' || !file.saves) throw new Error('That file is not an AltBike save.');
  if (file.version > 2) throw new Error('That save is from a newer version of the game. Reload the page to get it, then try again.');
  const saves = {};
  const rider = file.rider && typeof file.rider === 'object' ? file.rider : null;
  if (rider && (typeof rider.build !== 'object' || typeof rider.owned !== 'object')) throw new Error('The bike and parts in that file are damaged.');
  for (const [id, s] of Object.entries(file.saves)) {
    if (!(id in MAPS)) continue;   // a map this version doesn't have: leave it out
    // A map's save from version 2 on holds no bike: that is the rider's.
    if (typeof s !== 'object' || !s || (!rider && (typeof s.build !== 'object' || typeof s.owned !== 'object'))) throw new Error(`The ${MAPS[id].name} save in that file is damaged.`);
    saves[id] = s;
  }
  if (!Object.keys(saves).length) throw new Error('That file holds no saves for any map in this game.');
  const rigs = file.rigs && typeof file.rigs === 'object' ? file.rigs : null;
  const summary = rider
    ? [`Your bike and parts: ${rider.caps ?? 0} caps, ${rider.garage?.length ?? 0} bikes in the garage, ${US.miles(rider.odo ?? 0)} miles ridden`,
      ...Object.entries(saves).map(([id, s]) => `${MAPS[id].name}: ${s.found?.length ?? 0} stashes found`)]
    : Object.entries(saves).map(([id, s]) =>
      `${MAPS[id].name}: ${s.caps ?? 0} caps, ${s.found?.length ?? 0} stashes found, ${US.miles(s.odo ?? 0)} miles ridden`);
  return { saves, rider, rigs, map: file.map in MAPS ? file.map : null, summary };
}

// Writes what readSaveFile returned. Only the maps in the file are replaced; others are kept. A file from before the
// train (version 1) has a bike in each map's save: the rider is dropped, to be put together from them again on load.
export function importSaves(storage, { saves, rider, rigs, map }, suffix = '') {
  for (const [id, s] of Object.entries(saves)) storage.setItem(keyFor(id, suffix), JSON.stringify(s));
  if (rider) storage.setItem(riderKey(suffix), JSON.stringify(rider));
  else storage.removeItem(riderKey(suffix));
  if (rigs) storage.setItem(RIGS, JSON.stringify(rigs));
  if (map) storage.setItem(mapKey(suffix), map);
}

// ---- The three saves (maps.js SLOTS, menu.js) ----
// Whether a save has been played: a rider with only settings and a name (left by a new game) hasn't.
export function played(storage, suffix = '') {
  let r;
  try { r = JSON.parse(storage.getItem(riderKey(suffix)) || 'null'); } catch { r = { damaged: 1 }; }
  return (!!r && Object.keys(r).some(k => k !== 'settings' && k !== 'saveName')) || Object.keys(MAPS).some(id => storage.getItem(keyFor(id, suffix)));
}
export function clearSave(storage, suffix = '') {
  for (const id in MAPS) storage.removeItem(keyFor(id, suffix));
  storage.removeItem(riderKey(suffix));
  storage.removeItem(mapKey(suffix));
}
// A save that starts over or goes takes its visits with it: where its suitcase had got to in each told story (maps.js caseOf).
export function clearVisits(storage, suffix = '') {
  const n = SLOTS.find(n => slotTag(n) === suffix);
  if (n) for (const id of TOLD_IDS) { storage.removeItem(`altbike.${id}~${caseOf(n)}`); clearSave(storage, `~${id}~${caseOf(n)}`); }
}

// Every save in one, for the account (cloud.js): the first as Export writes it, which is all an account held before there were three,
// and the others under slots, null where there is none.
export function exportAll(storage) {
  const slots = {};
  for (const n of SLOTS.slice(1)) {
    if (!played(storage, slotTag(n))) { slots[n] = null; continue; }
    const { exported, rigs, ...one } = exportSaves(storage, slotTag(n));   // the rigs are shared, and go with the first
    slots[n] = one;
  }
  return { ...exportSaves(storage, ''), slots };
}
// Reads what exportAll wrote: { whole, rigs, slots: { n: what readSaveFile returns, or null }, summary }. An account last written before
// there were three saves (whole: false) says nothing about the others.
export function readAll(all) {
  const whole = !!all?.slots, slots = {}, summary = [];
  for (const n of whole ? SLOTS : [1]) {
    const one = n === 1 ? all : all.slots[n];
    slots[n] = whole && !Object.keys(one?.saves ?? {}).length ? null : readSaveFile(JSON.stringify(one));
    if (slots[n]) summary.push(...(whole ? [`${slots[n].rider?.saveName || `Save ${n}`}:`] : []), ...slots[n].summary);
  }
  return { whole, rigs: all.rigs ?? null, slots, summary };
}
// Puts them in this browser in place of what is here, keeping each save's settings here (they suit the device, not the player).
export function importAll(storage, { whole, rigs, slots }) {
  if (rigs) storage.setItem(RIGS, JSON.stringify(rigs));
  for (const [n, one] of Object.entries(slots)) {
    const tag = slotTag(+n), mine = JSON.parse(storage.getItem(riderKey(tag)) || 'null');
    if (whole) clearSave(storage, tag);
    if (!one) continue;
    importSaves(storage, one.rider && mine?.settings ? { ...one, rider: { ...one.rider, settings: mine.settings } } : one, tag);
  }
}

// The Rider strength dials (strength.js). A save from before 2026-12-23 has its dials as shares of the rider before. What was set keeps the legs it had, as a share of the
// standard rider now; what was left alone, or put back to 100%, is the standard rider. Once a save (`legs` says which rider it goes by). The
// numbers are written out here because they are that one change's: the standard rider may change again.
const FIRST = { power: 1.3, climb: 1.2, torque: 1.4, sprint: 1.3, stamina: 0.8, recover: 1.6, hop: 0.9, pump: 1 };
export const LEGS = 2;
export function settleLegs(settings) {
  if (settings.legs >= LEGS) return;
  settings.legs = LEGS;
  const was = settings.strength, now = {};
  for (const id of Object.keys(FIRST)) if (Number.isFinite(was?.[id]) && was[id] !== 1 && was[id] !== FIRST[id]) now[id] = was[id] / FIRST[id];
  if (Object.keys(now).length) settings.strength = now; else delete settings.strength;
}

// The volume, 0 to 1. It is squared now (sound.js loudness): one set before that stays as far under the usual as it was, once a save. One that is missing or no
// number is the usual: the stories read it so, and Explore was silent at every load with such a save, or couldn't start its sound at all (2026-12-27).
const VOLUME = 0.6;
export function settleVolume(settings) {
  const v = Number.isFinite(settings.volume) ? settings.volume : null;
  settings.volume = v === null ? VOLUME : settings.volSquared ? v : Math.round(Math.sqrt(0.6 * v) * 100) / 100;
  settings.volSquared = true;
}
