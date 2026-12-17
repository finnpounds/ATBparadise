// The player's progress: the build on the bike, the parts they own and what shape each is in,
// tune-up kits, caps, and what has been found. Kept in the browser between visits.
import { STOCK, SLOTS, normalise } from './catalogue.js';
import { MAP_ID } from './maps.js';

// Adding anything after a ? in the address (say ?test) gives a separate save, so testing never
// touches the real one. Each map has its own save (stashes and workshops are counted per map);
// the Fells keeps the original key.
const KEY = 'altbike.save' + (MAP_ID === 'fells' ? '' : '.' + MAP_ID) + location.search;
const fresh = () => ({
  build: normalise(STOCK),
  // owned[slot][part id] = condition, 0 to 1. Your old Karakoram has seen some winters: the
  // drivetrain and brakes want a tune-up.
  owned: Object.fromEntries(Object.keys(SLOTS).map(slot =>
    [slot, { [STOCK[slot]]: slot === 'drivetrain' ? 0.55 : slot === 'brakes' ? 0.5 : 1 }])),
  kits: 1,         // tune-up kits; one makes one part as new
  found: [],       // stashes already emptied, by index
  known: [0],      // workshops discovered, by index
  free: false,     // free build: every part unlocked and as new
  caps: 0,         // bottle caps: picked up on the trails, won on sprints, spent on tune-up kits
  capsGot: [],     // caps already picked up, by index
  best: {},        // best time for each sprint, in seconds, by name
  golds: [],       // sprints finished inside the par time
  summits: [],     // summits reached, by index
  waypoint: null,  // { x, z } set on the full map
  settings: { rumble: true, volume: 0.6 },
  odo: 0,          // metres ridden; shops restock as it grows
  lube: 0,         // bottles of chain lube carried
  lubed: 0,        // metres of protection left from the last application
  boost: 0,        // seconds of coffee left
  parcels: [],     // deliveries in the saddlebag: { key, to, size, pay }
  bins: {},        // workshop index -> the restock whose free bin has been taken
  bought: [],      // shelf items already bought, by key
  jobsDone: [],    // deliveries made, by key
  revealed: [],    // stashes shown by a bought map, by index
});

export const state = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
for (const slot in SLOTS) state.owned[slot] ??= { [STOCK[slot]]: 1 };   // a save from before a slot existed gets its stock part
state.build = normalise(state.build);
export const save = () => localStorage.setItem(KEY, JSON.stringify(state));

export const owns = (slot, id) => state.free || slot === 'paint' || id in state.owned[slot];

// How good the fitted part in each slot is, 0 to 1.
export const conditions = () => Object.fromEntries(Object.keys(SLOTS).map(slot =>
  [slot, state.free ? 1 : state.owned[slot][state.build[slot]] ?? 1]));

// Leaving free build: any fitted part that isn't owned goes back to one that is.
export function keepToOwned() {
  for (const slot in SLOTS) if (!owns(slot, state.build[slot])) state.build[slot] = Object.keys(state.owned[slot])[0];
  state.build = normalise(state.build);
}
