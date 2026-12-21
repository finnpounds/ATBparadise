// The worlds there are to ride, and which one this visit uses. The choice is kept in the browser
// (the settings screen sets it and reloads), or given in the address as ?map=paradise. In node,
// MAP=paradise picks it (check.mjs rides each map in turn).
export const MAPS = {
  fells: { name: 'Middlesex Fells', file: './fells.js', blurb: 'A real 2 km square of the Fells: reservoirs, ledges and old carriage roads.' },
  paradise: { name: 'Paradise Valley', file: './paradise.js', blurb: 'A made-up valley built for riding: a mountain, a mesa, a lake with an island, a jump park.' },
  ridgegap: { name: 'Ridge and Gap', file: './ridgegap.js', blurb: 'Made-up New England mill country: three ridges, a ski hill with a chairlift, a rail trail through the Water Gap, a flooded quarry.' },
  bridges: { name: 'Covered Bridge Country', file: './bridges.js', blurb: 'Made-up New England lake country: covered bridges over the Wild Branch, three lakes, two quarries, the Palisades cliffs, rolling singletrack and little hamlets.' },
  fourwinds: { name: 'Four Winds', file: './fourwinds.js', blurb: 'A made-up 3 km square: Hollis Square, a little college town, in the middle; mountains with a gondola, chairlifts and a bike park to the north, slickrock to the south, cherry trees and covered bridges to the east, coastal hills, beaches and two islands to the west.' },
};

const asked = globalThis.process?.env?.MAP
  || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('map'))
  || (typeof localStorage !== 'undefined' && localStorage.getItem('altbike.map'));
// With nothing asked for: Four Winds, the flagship, for everyone (Finn, 2026-12-20: "make Four Winds the default map in general when you
// open the thing"; 2026-12-21: "again make four winds the default map", so a browser holding an old Fells save opens on it too: the
// Fells and its save are still there on the settings screen and by train). A map picked on the settings screen is kept. Node
// (check.mjs, the tools) still starts with the Fells.
const first = typeof location !== 'undefined' ? 'fourwinds' : 'fells';
export const MAP_ID = asked in MAPS ? asked : first;

// Which save this visit uses: anything after a ? in the address (say ?test) gives a separate one, so testing never
// touches the real save. A ?map= names the map, not the save, so it is left out (?test&map=paradise is ?test's), but an
// address with nothing else still gets a save of its own.
const search = typeof location !== 'undefined' ? location.search ?? '' : '';
const unmapped = search.replace(/([?&])map=[^&]*&?/, '$1').replace(/[?&]$/, '');
export const SAVE_TAG = unmapped || (search ? '?map' : '');

// Remembers the choice and starts the game again in that world. A test tab (one with a save of its own) says the map
// in its address instead, so the real game's choice is left alone.
export function chooseMap(id) {
  if (SAVE_TAG) { location.search = (unmapped ? unmapped + '&' : '?') + 'map=' + id; return; }
  localStorage.setItem('altbike.map', id);
  location.search = '';
}
