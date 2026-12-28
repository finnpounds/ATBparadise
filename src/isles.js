// The islands (Finn, 2026-12-21: the archipelago; "Four Winds should ultimately just like be an island ... the train is good ...
// public transport"). Every map there is to ride (maps.js OPEN) is an island of one archipelago, with Four Winds, the home island, in the middle. Going from one
// to another is still a page load (one island in memory at a time); the crossing is a ferry or a train over a causeway, and
// index.html draws it as the loading screen. On Four Winds every island also has a far station (Finn, 2026-12-21: "rough outer
// islands with the far train stations that go to the other islands"): the Loop Line halt out on the side it lies, whose trains or
// ferries go there and come back in there, as well as from the town's station; everywhere else the station serves both. No rendering.
import { MAPS } from './maps.js';

// by: how you get there ('ferry' or 'train', over a causeway). port: on Four Winds, the Loop Line halt (the far station) the train
// or ferry to this island leaves from, and where it comes back in. at: where the island lies on the world map, as a compass word.
export const ISLES = {
  fourwinds: { by: 'ferry', at: 'the middle', home: true },
  ridgegap: { by: 'train', at: 'the north', over: 'the long trestle', port: 'Alm Halt', via: 'tunnel' },
  paradise: { by: 'ferry', at: 'the west', port: 'Driftwood Halt' },
  bridges: { by: 'ferry', at: 'the east', port: 'Shiosai Halt' },
  tutorial: { by: 'train', at: 'the south', over: 'the causeway', port: 'Hoodoo Halt' },
  driftless: { by: 'train', at: 'the north-west', port: 'Steamboat Landing', via: 'steamer' },
  fellsisland: { by: 'ferry', at: 'the far west', port: 'Long Wharf', via: 'harbour' },
  highland: { by: 'ferry', at: 'the far north', port: 'Murmelsee Helipad', via: 'heli' },
  redwood: { by: 'ferry', at: 'the west, past Fog Ridge', port: 'Fog Cove Landing', via: 'trawler' },
  volcano: { by: 'ferry', at: 'the far east', port: 'Pine Beach Pier', via: 'launch' },
  strade: { by: 'train', at: 'the south-west', over: 'the causeway', port: 'Hoodoo Halt' },   // shares Hoodoo Halt's causeway train with Starling
  // Between Starling and Four Winds, but its train comes in the back way, through the Nordkette: the story gets off at the top of the hill, with
  // the whole of Four Winds below and the way down to town in front (Finn, 2026-12-22: "start in a place with a bigger hill, and you ride down it and see everything").
  wheelhouse: { by: 'train', at: 'the south-east, just past ' + MAPS.tutorial.name, over: 'the long trestle', port: 'Alm Halt', via: 'tunnel' },
  fattire: { by: 'ferry', at: 'the south-east', port: 'Pine Beach Pier', via: 'launch' },   // shares Pine Beach's launch with Volcano Isle
  // The second story's island. Where it lies is where it always lay for that story's horizon (farland.js place), so its skies are as they were.
  homespoke: { by: 'train', at: 'the far south-east', over: 'the causeway', port: 'Hoodoo Halt' },
  // The student's island. No two islands may share a place, or each stands in the middle of the other's sea (farland.js).
  harvard: { by: 'train', at: 'the far south', over: 'the causeway', port: 'Hoodoo Halt' },
  dropout: { by: 'ferry', at: 'the north-east', port: 'Shiosai Halt' },   // the skate island, by the same harbour as Hartwell's ferry
  highflange: { by: 'train', at: 'the far south-west', over: 'the causeway', port: 'Hoodoo Halt' },   // the hub of the big story
};
const isle = id => ISLES[id] ?? { by: 'ferry', at: 'the sea' };
// One way out per side of Four Winds (Finn, 2026-12-21: "a way to get to each of the other islands off of the ... north, south,
// east, west areas in 4 winds ... a ferry or a helicopter or a train across the water"). via: how that far station's crossing goes
// when it isn't the island's own train or ferry: 'tunnel' (the mountain railway, through the Nordkette and out over a trestle) or
// 'heli' (a helicopter off a pad of its own), 'steamer' (a sternwheeler off a landing stage, up the river to the Driftless) or
// 'harbour' (a harbour commuter ferry off a wharf, out to Fells Island) or 'trawler' (a fishing boat off a pier on the Headlands shore, out
// to the Redwood Coast) or 'launch' (an open island launch with an awning off a pier at Pine Beach, out to Volcano Isle and Fat Tire Island). FAR_PADS: far stations that are not Loop Line halts, found by world.js like the
// helipad (clear, fairly level ground by a path near `near`, no dice, after everything else).
export const FAR_PADS = { fourwinds: [
  { name: 'Murmelsee Helipad', area: 'the high hollow over Momiji', x: 1225, z: -1000 },
  { name: 'Steamboat Landing', area: 'the north shore of Mango Cay', x: -1330, z: -425, kind: 'dock' },
  { name: 'Pine Beach Pier', area: 'the south end of Pine Beach on Shiosai Bay', x: 1390, z: 570, kind: 'dock', boat: 'launch' },
  { name: 'Fog Cove Landing', area: 'the Headlands shore by Harbour Road', x: -1010, z: 460, kind: 'dock', boat: 'trawler' },
  { name: 'Long Wharf', area: 'the far shore of Driftwood Cay', x: -1385, z: 545, kind: 'dock', boat: 'ferry' },
] };
const VIA = { tunnel: 'The mountain railway', heli: 'The helicopter', steamer: 'The sternwheeler', harbour: 'The harbour ferry', trawler: 'The fishing boat', launch: 'The island launch' };

// How a crossing between two islands goes: by train only when both ends have a line, else by boat.
export const crossingBy = (from, to) => (isle(from).by === 'train' || from === 'fourwinds') && (isle(to).by === 'train' || to === 'fourwinds') ? 'train' : 'ferry';

// The rail pass: a new rider earns it on the starting island; anyone who has ridden anywhere else already has it.
export const PASS_NEEDED = new Set(['tutorial']);
export function grantPass(s, here) {
  // A rider who has never been asked (a save from before the islands) gets one unless they are new here; after that,
  // only the starting island's story gives it (or loading any other island).
  if (s.pass == null) s.pass = !PASS_NEEDED.has(here) || (s.odo ?? 0) > 300;
  else if (!s.pass && !PASS_NEEDED.has(here)) s.pass = true;
  return !!s.pass;
}
// A new rider's first morning (Finn, 2026-12-21: "the day should start in the morning ... one of the first ones you should do should
// be like purchase a bike light ... and then day night can be turned on"): on the starting island the clock waits at MORNING until
// there is a light on the bike or on their head, or the pass in their pocket. s: the save; c: what the clock would say next.
export const MORNING = 7.75;
export const clockOn = (s, here, c) => PASS_NEEDED.has(here) && !s.pass && !s.free && ['light', 'headlamp'].every(k => (s.build[k] ?? 'none') === 'none')
  && s.clock <= MORNING && c > MORNING ? MORNING : c % 24;
export const mayLeave = (s, here) => !PASS_NEEDED.has(here) || !!s.pass;

// The islands open as the story is played (Finn, 2026-12-22: "trains and locations should unlock as you play the story"). Story games
// only: everywhere else every island is open. chapter: the story's chapter an island opens with. order: the repair on Four Winds that
// opens it, for an island with no chapter of its own: the one that gets its boat or train going. when: what it waits for, in words.
// An island once open, or once been to, stays open (state.isles, the rider's save), so the way back is never shut.
const CLOCK = `Opens when the town clock on ${MAPS.fourwinds.name} is going again`;
const AFTER = `Opens when the work on ${MAPS.wheelhouse.name} is done`;   // the first fork, either first (longway.js FORK)
// The islands with the most on them, and where Explore sends you first (Claude's pick, 2026-12-28, of Finn's "focus on best islands"); the others are as open, after these.
export const BEST = ['fourwinds', 'wheelhouse', 'highflange', 'homespoke', 'tutorial', 'dropout'];
export const bestFirst = ids => [...BEST.filter(id => ids.includes(id)), ...ids.filter(id => !BEST.includes(id))];
export const OPENS = {
  tutorial: { chapter: 1 },
  wheelhouse: { chapter: 2, when: `Opens when the work on ${MAPS.tutorial.name} is done` },
  fourwinds: { chapter: 3, when: `Opens when the work on ${MAPS.highland.name} and ${MAPS.bridges.name} is done` },
  ridgegap: { chapter: 3, order: 'rack', when: `Opens when the Nordkette Rack Railway runs again on ${MAPS.fourwinds.name}` },
  volcano: { chapter: 3, order: 'tunnel', when: `Opens when the Shiosai Line runs again on ${MAPS.fourwinds.name}` },
  fattire: { chapter: 3, order: 'tunnel', when: `Opens when the Shiosai Line runs again on ${MAPS.fourwinds.name}` },
  paradise: { chapter: 3, order: 'light', when: `Opens when the Headlands Rack Railway runs again on ${MAPS.fourwinds.name}` },
  driftless: { chapter: 3, order: 'bay', when: `Opens when the Headlands Bridge lifts for boats again on ${MAPS.fourwinds.name}` },
  fellsisland: { chapter: 3, order: 'ferry', when: `Opens when the Driftwood Ferry runs again on ${MAPS.fourwinds.name}` },
  // No chapter and no repairs there: the line comes back with the board that lists it, and nobody says why.
  homespoke: { chapter: 3, order: 'board', when: `Opens when the departures board on ${MAPS.fourwinds.name} says something other than SOON` },
  harvard: { chapter: 3, order: 'trestle', when: `Opens when the Hoodoo Line runs all the way over again on ${MAPS.fourwinds.name}` },   // none there either
  dropout: { chapter: 3, order: 'tea', when: `Opens when the Kasumi Chair runs again on ${MAPS.fourwinds.name}` },   // nor there: it is all chairlifts, and somebody had the spare chairs
  // Straight after the first island (Finn, 2026-12-26: "2 yes"): it is where the hobbies are, and the platform the 4:10 goes past (crews.js).
  highflange: { chapter: 2, when: `Opens when the work on ${MAPS.tutorial.name} is done` },
  highland: { chapter: 2.5, when: AFTER }, bridges: { chapter: 2.5, when: AFTER }, strade: { chapter: 4, when: CLOCK }, redwood: { chapter: 4, when: CLOCK },
};
const chapterOf = s => Math.max(1, s.chapter || 1);
// story: is this a story game (loot.js story). done: the repairs done on Four Winds.
export const isOpen = (s, id, story, done = []) => !story || !!s.isles?.includes(id) || (OPENS[id].order ? done.includes(OPENS[id].order) : chapterOf(s) >= OPENS[id].chapter);
// Writes down the islands open by now, and says which have only just opened. been: the islands this save has been to, for a save from before this.
export function openIsles(s, here, story, done = [], been = []) {
  const first = !s.isles;
  s.isles ??= been.filter(id => id in OPENS);
  if (!s.isles.includes(here)) s.isles.push(here);
  const now = story ? Object.keys(OPENS).filter(id => !s.isles.includes(id) && isOpen(s, id, story, done)) : [];
  s.isles.push(...now);
  return first ? [] : now;
}
export const list = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
// The shut ones among these, as lines for a card: { label, note }, one for all that wait on the same thing, and those
// further on in the story than the next chapter in one line of their own.
export function shutLines(s, ids) {
  const by = new Map();
  for (const id of ids) {
    const o = OPENS[id], when = o.chapter > chapterOf(s) + (o.order ? 0 : 1) ? 'Later in the story' : o.when;
    by.set(when, [...by.get(when) ?? [], MAPS[id].name]);
  }
  return [...by].map(([when, names]) => ({ label: `🔒 ${when === 'Later in the story' && names.length > 1 ? `${names.length} more islands` : list(names)}`, note: when }));
}
// What is said when islands open: where the line goes from.
export function openedWords(ids, here) {
  const ports = [...new Set(ids.map(id => ISLES[id].port))];
  return { head: `${list(ids.map(id => MAPS[id].name))} ${ids.length > 1 ? 'are' : 'is'} open`,
    text: here === 'fourwinds' && ids.length < 3 ? `${ids.length > 1 ? 'Boats and trains go' : (d => d.charAt(0).toUpperCase() + d.slice(1))(`${VIA[ISLES[ids[0]].via] ?? `the ${ISLES[ids[0]].by}`} goes`)} from ${list(ports)}, and from the station in town.` : 'You can get there from the station.' };
}

// The lines on a departure card at a place: the station (port null) or, on Four Winds, a harbour halt by its name.
// Each is { id, by, label, note }.
// back: as for ticket, so the line home says how it goes.
export function departures(here, port = null, back = null) {
  const order = Object.keys(MAPS).sort((a, b) => !!ISLES[b]?.home - !!ISLES[a]?.home);   // the home island first
  return order.filter(id => id !== here && id in ISLES).filter(id => {
    if (here !== 'fourwinds' || !port) return true;
    return ISLES[id].port === port;
  }).map(id => {
    const i = isle(id), m = MAPS[id], h = isle(here);
    const home = id === 'fourwinds' && h.port && (back = landing(here, back), !back || back.port === h.port);
    const via = (here === 'fourwinds' && port && i.via) || (home && h.via), by = via || crossingBy(here, id);
    const from = here === 'fourwinds' && i.port && !port ? `, also ${i.via === 'heli' ? `by helicopter from the ${i.port}` : i.via === 'steamer' ? `by sternwheeler from the ${i.port} on Mango Cay` : i.via === 'harbour' ? `by the harbour ferry from ${i.port} on Driftwood Cay` : i.via === 'trawler' ? `by fishing boat from ${i.port} on the Headlands shore` : i.via === 'launch' ? `by the island launch from ${i.port} on Shiosai Bay` : `from the far station at ${i.port.replace(' Halt', '')}`}` : '';
    return {
      id, by,
      label: via ? `${VIA[via]} to ${m.name}` : by === 'train' ? `The train to ${m.name}` : `The ferry to ${m.name}`,
      note: `${via === 'tunnel' ? (here === 'fourwinds' ? 'Through the Nordkette and out over the water' : 'Over the water and in through the Nordkette') : via === 'heli' ? 'Over the sea, the bike on the skid rack,' : via === 'steamer' ? (here === 'fourwinds' ? 'Up the river on the paddle steamer, the bike on the foredeck,' : 'Down the river on the paddle steamer, the bike on the foredeck,') : via === 'harbour' ? 'Out past the lighthouse on the commuter ferry, the bike in the rack astern,' : via === 'trawler' ? 'Out through the fog on a crab boat, the bike lashed among the pots,' : via === 'launch' ? `Across the bay under the launch's awning${[here, id].includes('volcano') ? ' toward the smoke on the horizon' : ''}, the bike on the stern,` : by === 'train' && i.over ? `Over ${i.over}` : by === 'ferry' ? 'Across the sea' : 'Along the line'} to ${i.home ? `the home island${home ? `, in at ${h.port}` : ''}` : `the island off ${i.at}`}${from}. ${m.blurb}`,
    };
  });
}

// The note of where a trip off Four Winds began, if it still holds: for this island, and from the town's station or from the far station its line
// goes from now (a note kept from before a line was moved would set you down at the old one).
const landing = (from, back) => back?.isle === from && (!back.port || back.port === ISLES[from]?.port) ? { port: back.port ?? null } : null;

// What a page load after a crossing says to the next one (sessionStorage 'altbike.train'): where from, how, and the port to
// come in at. Old saves wrote just the map id.
// back: where on Four Winds this trip off it began ({ isle, port }, sessionStorage 'altbike.back'), so coming back lands you there.
export function ticket(from, to, port = null, back = null) {
  let by = crossingBy(from, to), at = null;
  if (from === 'fourwinds' && port && ISLES[to]?.port === port) by = ISLES[to].via ?? by;
  if (to === 'fourwinds') {
    back = landing(from, back);
    at = back ? back.port : ISLES[from]?.port ?? null;
    if (at && at === ISLES[from]?.port) by = ISLES[from].via ?? by;
  }
  return JSON.stringify({ from, to, name: MAPS[to]?.name, by, port: at });
}
export function readTicket(raw) {
  if (!raw) return null;
  try { const t = JSON.parse(raw); if (t && typeof t === 'object') return t; } catch {}
  return { from: raw, by: 'train', port: null };
}
