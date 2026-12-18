// The worlds there are to ride, and which one this visit uses. The choice is kept in the browser
// (the settings screen sets it and reloads), or given in the address as ?map=paradise. In node,
// MAP=paradise picks it (check.mjs rides each map in turn).
export const MAPS = {
  fells: { name: 'Middlesex Fells', file: './fells.js', blurb: 'A real 2 km square of the Fells: reservoirs, ledges and old carriage roads.' },
  paradise: { name: 'Paradise Valley', file: './paradise.js', blurb: 'A made-up valley built for riding: a mountain, a mesa, a lake with an island, a jump park.' },
  ridgegap: { name: 'Ridge and Gap', file: './ridgegap.js', blurb: 'Made-up New England mill country: three ridges, a ski hill with a chairlift, a rail trail through the Water Gap, a flooded quarry.' },
  bridges: { name: 'Covered Bridge Country', file: './bridges.js', blurb: 'Made-up New England lake country: covered bridges over the Wild Branch, three lakes, two quarries, the Palisades cliffs, rolling singletrack and little hamlets.' },
};

const asked = globalThis.process?.env?.MAP
  || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('map'))
  || (typeof localStorage !== 'undefined' && localStorage.getItem('altbike.map'));
export const MAP_ID = asked in MAPS ? asked : 'fells';

// Remembers the choice and starts the game again in that world.
export function chooseMap(id) {
  localStorage.setItem('altbike.map', id);
  // Drop a ?map= from the address but keep the rest exactly, since it names the save (?test stays ?test).
  location.search = location.search.replace(/([?&])map=[^&]*&?/, '$1').replace(/[?&]$/, '');
}
