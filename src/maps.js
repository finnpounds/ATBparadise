// The worlds there are to ride, and which one this visit uses. The choice is kept in the browser
// (the settings screen sets it and reloads), or given in the address as ?map=paradise. In node,
// MAP=paradise picks it (check.mjs rides each map in turn).
// land: which drawing of the map this is (1 if unsaid). Put it up by one when a map is redrawn so that its places move: a save from the
// one before then lets go of what it kept by place (saves.js relaid).
// retired: nobody can go there any more (Finn, 2026-12-22: "The original Fells map can get cut"). It keeps its place in this list, since a
// map's number here seeds what is placed on it, and so that saves, day book pages and passport stamps from it can still be read. Whatever
// lists or counts the maps there are to ride uses OPEN, not MAPS.
// name: what players call the island (Finn, 2026-12-22, gave them bike names), said here and nowhere else: anything that shows an island's
// name reads MAPS[id].name, so a new name is one line. Ids and file names keep the old ones (fourwinds is The Big Ring), and so do the comments.
// alone: a map that is a small story's only, so far. No menu, station, map list or passport has it (it isn't in OPEN); it opens by its address, or by
// code (chooseMap). docs/islands.md has what it takes to open one to everybody.
import { reshaped } from './year/shape.js';
export const MAPS = {
  fells: { name: 'Middlesex Fells', retired: true, file: './fells.js', blurb: 'A real mile and a quarter square of the Fells: reservoirs, ledges and old carriage roads.' },
  paradise: { name: 'Paradise Valley', file: './paradise.js', land: 2, blurb: 'A made-up valley built for riding: a mountain, a mesa, a lake with an island, a jump park.' },
  ridgegap: { name: 'Clearanceville', file: './ridgegap.js', land: 2, blurb: 'Made-up New England mill country: three ridges, a ski hill with a chairlift, a rail trail through the Water Gap, a flooded quarry.' },
  bridges: { name: 'Old Chainstay', file: './bridges.js', land: 2, blurb: 'Made-up New England lake country that the sea came into: covered bridges, high lakes and the Palisades on the old island, and round it a steep one for going down, a brick town on canals, an airfield, and a town in the clouds.' },
  fourwinds: { name: 'The Big Ring', file: './fourwinds.js', land: 2, blurb: 'Made up, nearly two miles across: Hollis Square, a little college town, in the middle; mountains with a gondola, chairlifts and a bike park to the north, slickrock to the south, cherry trees and covered bridges to the east, coastal hills, beaches and two islands to the west.' },
  tutorial: { name: 'Little Ringham', file: './tutorial.js', land: 3, blurb: 'A small, easy island to start on: a harbour town with a square, a green to practise on, a pond with a footbridge, one hill with a short chairlift up and two easy ways down.' },
  driftless: { name: 'Spindle Creek', file: './driftless.js', blurb: 'Made-up Wisconsin coulee country: flat-topped ridges of farms, steep coulees with trout creeks, limestone bluffs, gravel roads everywhere, a rail trail through a tunnel, a cheese co-op and dairy cows.' },
  fellsisland: { name: 'Fells Island', file: './fellsisland.js', blurb: 'The Middlesex Fells made an island: its real trails, carriage roads and reservoirs, stood taller, with puddingstone ledges, the Rock Circuit, a fire tower on Bear Hill, sea bluffs all round and a harbour town with a quarry jump line.' },
  highland: { name: 'Loch Ring', file: './highland.js', blurb: 'A made-up Hebridean island: heather moors, a long ridge of crags with singletrack over its passes, bothies to sleep in, a distillery village at the head of a sea loch, stone bridges, a broch, standing stones and sheep on the roads.' },
  redwood: { name: 'Tallstem', file: './redwood.js', blurb: 'A made-up foggy Pacific island: old-growth redwood groves, fern gullies, gravel fire roads switchbacking up King Ridge to a fire lookout, a black sand beach on the Lost Coast with no road along it, elk on the Bald Hills, and Tanbark, a town of painted Victorians.' },
  volcano: { name: 'Braze Peak', file: './volcano.js', blurb: 'A made-up volcanic island: Mount Ember with a crater lake in its caldera and a trail right round the rim, black lava flows ridden like slickrock down to a black sand beach, rainforest, cinder cones, hot springs to soak in and Port Ember on the shore.' },
  strade: { name: 'Monte Cassetta', file: './strade.js', blurb: 'Made-up Tuscan hill country on the sea: white gravel roads with race sectors, cypress lanes to the farmhouses, a hill town with espresso stops, vineyards, olive groves, sunflowers, stone bridges, travertine and a beach.' },
  fattire: { name: 'Pinch Flats', file: './fattire.js', blurb: 'A made-up snowy tropical island for plus and fat tires: a glacier that never melts over palm forest, dune fields and a beach right round, four bridges out along the keys, sandbars you can ride when the tide is out, canoes for when it isn\'t, and shops that sell whole plus and fat bikes.' },
  wheelhouse: { name: 'Wrenchberg', file: './wheelhouse.js', land: 3, blurb: 'The bike town: a little downtown built round cycling on the shore of a big lake, flat flowing trails right round it, a small hill on an island with four ways down, seven lakes, ten waterfalls, and hills to the north and south with lifts that fork halfway up.' },
  // The second story's island, and since 2026-12-25 one to visit like the rest (Finn: "you can visit all the islands that you find in the small stories in the big Explore story").
  homespoke: { name: 'Homespoke', file: './homespoke.js', blurb: 'A small mountain town by a lake, all in one day\'s ride: Spoke Street, the hill over it, three lifts to the top, big trees, red slabs and a field for the evening.' },
  // Independent Study's island (docs/square-taper.md), to visit like the rest since 2026-12-26.
  harvard: { name: 'Square Taper', file: './harvard.js', blurb: 'The real Harvard Square at its real size, brick by brick from the city\'s own map, on an island where the streets run out into hills, woods and river fields.' },
  dropout: { name: 'Dropout', file: './dropout.js', blurb: 'Golden hills, a beach town and a lot of smooth concrete: a mile and a third of paved mountain road, skateparks, a ditch to the sea, pools with no water in them, and ski runs when it snows.' },
  highflange: { name: 'High Flange', file: './highflange.js', blurb: 'A round town with its lanes like spokes, under a railway on arches. One hill for the skis, the bike and the longboard, a gravel loop with nine holes of disc golf strung along it, and wherever something ends, something else begins.' },
  // The kendama mode's own island (docs/earth-turn.md): the menu's Kendama opens it (JUST_KEN below), and nothing else does.
  earthturn: { name: 'Earth Turn', alone: true, file: './earthturn.js', blurb: 'The kendama island, laid out like a kendama: Big Cup in the middle, the lighthouse ahead, the sunset to the left, a cliff of birds to the right and the spike behind you.' },
  // The best island, as far as it is land to ride (docs/echelon.md): on a branch, opened by ?test&map=echelon and by nothing else.
  echelon: { name: 'The Echelon', alone: true, file: './echelon.js', blurb: 'Four islands in the sea and forty hung over them.' },
};
export const OPEN = Object.keys(MAPS).filter(id => !MAPS[id].retired && !MAPS[id].alone);

// Which save this visit uses: anything after a ? in the address (say ?test) gives a separate one, so testing never
// touches the real save. A ?map= names the map, not the save, so it is left out (?test&map=paradise is ?test's), but an
// address with nothing else still gets a save of its own.
const page = typeof location !== 'undefined', search = page ? location.search ?? '' : '';
const unmapped = search.replace(/([?&])map=[^&]*&?/, '$1').replace(/[?&]$/, '');
export const TEST = unmapped || (search ? '?map' : '');   // '' in the real game
// The real game has three saves (Finn, 2026-12-22: the main menu, menu.js). The first keeps the keys the game always had; the others
// have ~2 or ~3 on the end of theirs. The one being played is this tab's own (sessionStorage), so two tabs can play two saves, and
// the one played last is where the menu starts. A test tab has only its own save.
export const SLOTS = [1, 2, 3];
export const slotTag = n => n > 1 ? '~' + n : '';
const local = page && typeof localStorage !== 'undefined' ? localStorage : null, tab = local && typeof sessionStorage !== 'undefined' ? sessionStorage : null;
const SLOT_KEY = 'altbike.slot', lastSlot = +(tab?.getItem(SLOT_KEY) ?? local?.getItem(SLOT_KEY) ?? 1);
export const SLOT = !TEST && SLOTS.includes(lastSlot) ? lastSlot : 1;
// The story Second Best Day Ever (src/second/), picked under Stories on the main menu, is played in this tab until it is left: it has a save
// of its own, so nothing in it can touch the game's. Its island is Homespoke, or The Big Ring as a stand-in till that is in MAPS. It is on the menu only once
// SECOND_OUT is true, when its scenes have been looked at on Homespoke; until then a test tab asks for it with &second in the address.
const SECOND_KEY = 'altbike.second.on';
const SECOND_OUT = true, SECOND_MAP = 'homespoke' in MAPS ? 'homespoke' : 'fourwinds';
export const SECOND_ON = SECOND_OUT;
// Seven Owners (src/owners/, docs/owners.md) is told by the same machinery, so SECOND is true in it too: STORY_ID says which of them it is. Its keys are its own.
// Each of its parts is on an island of its own: OWNERS_MAPS, by the part's id. A test tab asks for it with &owners (?test&owners=jo.shop). On the menu since chapter one was whole: OWNERS_ON.
export const OWNERS_ON = true, OWNERS_MAPS = { jo: 'bridges', dez: 'fourwinds', len: 'fellsisland', tess: 'fellsisland', arlo: 'wheelhouse', hills: 'bridges', robin: 'bridges', you: 'bridges' };
// Independent Study (src/study/, docs/study.md) is the third told so: all of it is on the Harvard Square island. A test tab asks for it with &study (?test&study=list.window). On the menu: STUDY_ON.
export const STUDY_ON = true, STUDY_MAP = 'harvard' in MAPS ? 'harvard' : 'fourwinds';
// Standing Water (src/water/, docs/water-story.md) is the fourth: on Homespoke. &water (?test&water=holes.walt). On the menu: WATER_ON.
export const WATER_ON = true;
// The 8:15 (src/train/, docs/train.md) is the fifth: on The Big Ring. &train (?test&train=ontime.cap). On the menu: TRAIN_ON.
export const TRAIN_ON = true, TRAIN_MAP = 'fourwinds';
// Story mode (src/year/, docs/story-mode.md): not one of the Stories but a row of its own on the main menu, told by the same machinery. Each of its parts has an island: a part with no world of its own
// (the train) has the one that comes after it, so that the page is ready for it. &year (?test&year=dusk.platform). Never played as a visit, so it isn't in TOLD_IDS.
export const YEAR_ON = 'homespoke' in MAPS, YEAR_MAPS = { out: 'homespoke', book: 'homespoke', in: 'tutorial', dusk: 'tutorial', day: 'tutorial', over: 'homespoke', nights: 'homespoke', arrive: 'wheelhouse', wren: 'wheelhouse', bridge: 'tutorial', slope: 'wheelhouse', thaw: 'wheelhouse', mild: 'highflange', march: 'highflange', hole: 'tutorial', april: 'tutorial', fair: 'highflange', lake: 'bridges', ball: 'highflange', july: 'bridges', low: 'bridges', tank: 'tutorial', carry: 'tutorial', sept: 'fourwinds', winds: 'fourwinds', sky: 'bridges', wet: 'fourwinds', last: 'homespoke', before: 'homespoke', first: 'tutorial', homeward: 'tutorial', aboard3: 'homespoke', aboard4: 'homespoke', aboard5: 'homespoke', soup: 'homespoke', real: 'homespoke', flat: 'homespoke' };
export const TOLD_IDS = ['second', 'owners', 'study', 'water', 'train'];
const query = new URLSearchParams(search), TOLD = ['owners', 'study', 'water', 'train', 'year'];                 // the stories beside the second one, by the word that asks for them
export let STORY_ID = TOLD.find(id => query.has(id)) || (!query.has('second') && !TEST && TOLD.find(id => tab?.getItem(SECOND_KEY) === id)) || 'second';
export const SECOND = page && (query.has('second') || TOLD.some(id => query.has(id)) || (!TEST && !!tab?.getItem(SECOND_KEY)));
export function playSecond(on) { if (on) tab?.setItem(SECOND_KEY, STORY_ID === 'second' ? '1' : STORY_ID); else tab?.removeItem(SECOND_KEY); }
// It has three saves of its own (src/second/save.js), the one played last kept as SLOT is; and `again`, a copy that a scene watched again is
// played in: AGAIN is which scene, { part, step, to: where it was picked }, or null.
const slotKey = () => `altbike.${STORY_ID}.slot${TEST}`, againKey = () => `altbike.${STORY_ID}.again${TEST}`;
const lastStory = () => { const n = +(tab?.getItem(slotKey()) ?? local?.getItem(slotKey()) ?? 1); return SLOTS.includes(n) ? n : 1; };
export let STORY_SLOT = lastStory();
// Story mode (docs/story-mode.md): you come with nothing but what it has given you, and none of the older story's errands are on. No other told story is so.
// Whether the map jumps you to a place. In Story mode only once it is switched on in Settings (Finn, 2026-12-28: "fast travel should also be off by default", "in story", "not explore").
export const mayTravel = settings => !BARE || !!settings?.storyTravel;
export const BARE = SECOND && STORY_ID === 'year';
export const AGAIN = SECOND ? JSON.parse(tab.getItem(againKey())) : null;
// A visit: a chapter of a told story played from the middle of your own game (suitcase.js), { story, part, thing, from: a test tab's address }, or null. It has a save of its own, `case`,
// beside the three, so a story you are halfway through from the menu is left where it was; and it ends back where you stood (second/save.js goHome).
const visitKey = `altbike.visit${TEST && '?test'}`, visiting = SECOND && JSON.parse(tab.getItem(visitKey) || 'null');
export const VISIT = visiting?.story === STORY_ID ? visiting : null;
export function keepVisit(v) { if (v) tab?.setItem(visitKey, JSON.stringify(v)); else tab?.removeItem(visitKey); }
// Off on one, from your own game. A test tab says which story in its address, as ever, and comes back to the address it had.
export function goVisit(v) { keepVisit(v); STORY_ID = v.story; if (TEST) location.search = `?test&${v.story}=1`; else { playSecond(true); location.reload(); } }
// (each of your own three saves has a `case` of its own: two people's suitcases don't share a place in a chapter.)
export const caseOf = n => 'case' + (n > 1 ? n : '');
export const STORY_NOW = AGAIN ? 'again' : VISIT ? caseOf(SLOT) : STORY_SLOT;      // which save of it is being played
export const storyKey = n => `altbike.${STORY_ID}${TEST}` + (typeof n === 'string' ? '~' + n : slotTag(n));   // where that save of the story keeps how far it has got (second/save.js)
export const storyTag = n => TEST + '~' + STORY_ID + (typeof n === 'string' ? '~' + n : slotTag(n));
export function useStory(n) { tab?.setItem(slotKey(), n); local?.setItem(slotKey(), n); }
export function playAgain(it) { if (it) tab?.setItem(againKey(), JSON.stringify(it)); else tab?.removeItem(againKey()); }
// The menu, which is in no story, speaks of one at a time: which one its saves, scenes and names are of from here on.
export function tellStory(id) { STORY_ID = id; STORY_SLOT = lastStory(); }
// The island a part of the story is on.
export const mapOfPart = part => STORY_ID === 'owners' ? OWNERS_MAPS[part] ?? Object.values(OWNERS_MAPS)[0] : STORY_ID === 'study' ? STUDY_MAP : STORY_ID === 'train' ? TRAIN_MAP : STORY_ID === 'year' ? YEAR_MAPS[part] ?? YEAR_MAPS.out : SECOND_MAP;
// Story mode can be somewhere beside its order for a while (year/trips.js): `trip`, with a map of its own.
const saveNow = () => { try { const s = JSON.parse(local?.getItem(storyKey(STORY_NOW))); return STORY_ID === 'year' ? reshaped(s) : s; } catch { return null; } }, partNow = () => saveNow()?.part;
export const SAVE_TAG = SECOND ? storyTag(STORY_NOW) : TEST || slotTag(SLOT);
// ?kendama (the start menu's "Kendama", justken.js): nothing but kendama, on a save of its own. KEN_HOME: the ending of the Explore save's keys its tricks go home to (?test&kendama has ?test's).
export const JUST_KEN = /[?&]kendama\b/.test(search);
export const KEN_HOME = JUST_KEN && unmapped.replace(/([?&])kendama\b[^&]*&?/, '$1').replace(/[?&]$/, '') || slotTag(SLOTS.includes(lastSlot) ? lastSlot : 1);
// ?hurry: No Hurry, the story that is all bikes, as far as it is built (src/hurry/, docs/no-hurry.md). A preview: nothing in the game leads to it, and the address gives it a save of its own. Node: HURRY=1.
export const HURRY = /[?&]hurry\b/.test(search) || !page && !!globalThis.process?.env?.HURRY;
export function useSlot(n) { tab?.setItem(SLOT_KEY, n); local?.setItem(SLOT_KEY, n); }

export const mapKey = tag => 'altbike.map' + tag;
// The map a save opens on. With nothing picked: Four Winds, the flagship, for everyone (Finn, 2026-12-20: "make Four Winds the default map in general when you
// open the thing"; 2026-12-21: "again make four winds the default map"). A map picked on the settings screen is kept, unless it has
// been retired. Node (check.mjs, the tools) starts with Four Winds too, and can still load a retired map by name (MAP=fells).
// A save with nothing in it is a new rider: they start on Starling Island, the starting island, and earn the rail
// pass there (Finn, 2026-12-21; isles.js).
export function mapOf(tag) {
  if (!local) return 'fourwinds';
  const picked = local.getItem(mapKey(tag));
  return OPEN.includes(picked) || MAPS[picked]?.alone ? picked : !local.getItem('altbike.save' + tag) && !local.getItem('altbike.rider' + tag) ? 'tutorial' : 'fourwinds';
}
const wanted = globalThis.process?.env?.MAP || (page && (new URLSearchParams(search).get('map') || (/[?&]ski\b/.test(search) ? 'fourwinds' : JUST_KEN ? 'earthturn' : HURRY ? local?.getItem(mapKey(TEST)) ?? 'ridgegap' : null)));   // ?ski: straight onto skis, in winter; ?kendama: into the kendama town (main.js)
const asked = OPEN.includes(wanted) || MAPS[wanted]?.alone || (!page && wanted in MAPS) ? wanted : null;
export const MAP_ID = asked ?? (SECOND ? saveNow()?.trip?.map ?? mapOfPart(VISIT && !AGAIN ? partNow() ?? VISIT.part : partNow() ?? (query.get('owners') ?? query.get('year'))?.split('.')[0]) : mapOf(slotTag(SLOT)));
if (HURRY && page) local?.setItem(mapKey(TEST), MAP_ID);      // ?hurry alone comes back to the island you were on
// The retired map this save was last on, if it was: main.js says where they have come to instead.
const last = local?.getItem(mapKey(slotTag(SLOT)));
export const CAME_FROM = !TEST && !SECOND && MAPS[last]?.retired ? last : null;
// A new rider's first island is kept as their pick, so their next visit comes back to it and not to Four Winds.
if (MAP_ID === 'tutorial' && !asked && !TEST && !SECOND) local?.setItem(mapKey(SAVE_TAG), 'tutorial');

// Remembers the choice and starts the game again in that world. A test tab (one with a save of its own) says the map
// in its address instead, so the real game's choice is left alone.
export function chooseMap(id) {
  if (TEST) { location.search = (unmapped ? unmapped + '&' : '?') + 'map=' + id; return; }
  localStorage.setItem(mapKey(SAVE_TAG), id);
  location.search = '';
}
