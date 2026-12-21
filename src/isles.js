// The islands (Finn, 2026-12-21: the archipelago; "Four Winds should ultimately just like be an island ... the train is good ...
// public transport"). Every map is an island of one archipelago, with Four Winds, the home island, in the middle. Going from one
// to another is still a page load (one island in memory at a time); the crossing is a ferry or a train over a causeway, and
// index.html draws it as the loading screen. On Four Winds every island also has a far station (Finn, 2026-12-21: "rough outer
// islands with the far train stations that go to the other islands"): the Loop Line halt out on the side it lies, whose trains or
// ferries go there and come back in there, as well as from the town's station; everywhere else the station serves both. No rendering.
import { MAPS } from './maps.js';

// by: how you get there ('ferry' or 'train', over a causeway). port: on Four Winds, the Loop Line halt (the far station) the train
// or ferry to this island leaves from, and where it comes back in. at: where the island lies on the world map, as a compass word.
export const ISLES = {
  fourwinds: { by: 'ferry', at: 'the middle', home: true },
  fells: { by: 'train', at: 'the north-west', over: 'the causeway', port: 'Alm Halt' },
  ridgegap: { by: 'train', at: 'the north-east', over: 'the long trestle', port: 'Shiosai Halt' },
  paradise: { by: 'ferry', at: 'the south-west', port: 'Driftwood Halt' },
  bridges: { by: 'ferry', at: 'the south-east', port: 'Shiosai Halt' },
  tutorial: { by: 'train', at: 'the far south-west', over: 'the causeway', port: 'Hoodoo Halt' },
};
const isle = id => ISLES[id] ?? { by: 'ferry', at: 'the sea' };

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
export const mayLeave = (s, here) => !PASS_NEEDED.has(here) || !!s.pass;

// The lines on a departure card at a place: the station (port null) or, on Four Winds, a harbour halt by its name.
// Each is { id, by, label, note }.
export function departures(here, port = null) {
  const order = Object.keys(MAPS).sort((a, b) => !!ISLES[b]?.home - !!ISLES[a]?.home);   // the home island first
  return order.filter(id => id !== here && id in ISLES).filter(id => {
    if (here !== 'fourwinds' || !port) return true;
    return ISLES[id].port === port;
  }).map(id => {
    const by = crossingBy(here, id), i = isle(id), m = MAPS[id];
    const from = here === 'fourwinds' && i.port && !port ? `, also from the far station at ${i.port.replace(' Halt', '')}` : '';
    return {
      id, by,
      label: by === 'train' ? `The train to ${m.name}` : `The ferry to ${m.name}`,
      note: `${by === 'train' && i.over ? `Over ${i.over}` : by === 'ferry' ? 'Across the sea' : 'Along the line'} to ${i.home ? 'the home island' : `the island off ${i.at}`}${from}. ${m.blurb}`,
    };
  });
}

// What a page load after a crossing says to the next one (sessionStorage 'altbike.train'): where from, how, and the port to
// come in at. Old saves wrote just the map id.
export const ticket = (from, to, port) => JSON.stringify({ from, to, name: MAPS[to]?.name, by: crossingBy(from, to), port: port ?? (to === 'fourwinds' ? ISLES[from]?.port : null) ?? null });
export function readTicket(raw) {
  if (!raw) return null;
  try { const t = JSON.parse(raw); if (t && typeof t === 'object') return t; } catch {}
  return { from: raw, by: 'train', port: null };
}
