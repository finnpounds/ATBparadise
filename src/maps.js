// The worlds there are to ride, and which one this visit uses. The choice is kept in the browser
// (the settings screen sets it and reloads), or given in the address as ?map=paradise. In node,
// MAP=paradise picks it (check.mjs rides each map in turn).
// land: which drawing of the map this is (1 if unsaid). Put it up by one when a map is redrawn so that its places move: a save from the
// one before then lets go of what it kept by place (saves.js relaid).
export const MAPS = {
  fells: { name: 'Middlesex Fells', file: './fells.js', blurb: 'A real 2 km square of the Fells: reservoirs, ledges and old carriage roads.' },
  paradise: { name: 'Paradise Valley', file: './paradise.js', blurb: 'A made-up valley built for riding: a mountain, a mesa, a lake with an island, a jump park.' },
  ridgegap: { name: 'Ridge and Gap', file: './ridgegap.js', blurb: 'Made-up New England mill country: three ridges, a ski hill with a chairlift, a rail trail through the Water Gap, a flooded quarry.' },
  bridges: { name: 'Covered Bridge Country', file: './bridges.js', blurb: 'Made-up New England lake country: covered bridges over the Wild Branch, three lakes, two quarries, the Palisades cliffs, rolling singletrack and little hamlets.' },
  fourwinds: { name: 'Four Winds', file: './fourwinds.js', blurb: 'A made-up 3 km square: Hollis Square, a little college town, in the middle; mountains with a gondola, chairlifts and a bike park to the north, slickrock to the south, cherry trees and covered bridges to the east, coastal hills, beaches and two islands to the west.' },
  tutorial: { name: 'Starling Island', file: './tutorial.js', land: 2, blurb: 'A small island to start on: a harbour village, a road round the shore, a hill to climb and a trail down, a pond in the woods, a practice jump line.' },
  driftless: { name: 'Driftless', file: './driftless.js', blurb: 'Made-up Wisconsin coulee country: flat-topped ridges of farms, steep coulees with trout creeks, limestone bluffs, gravel roads everywhere, a rail trail through a tunnel, a cheese co-op and dairy cows.' },
  fellsisland: { name: 'Fells Island', file: './fellsisland.js', blurb: 'The Middlesex Fells made an island: its real trails, carriage roads and reservoirs, stood taller, with puddingstone ledges, the Rock Circuit, a fire tower on Bear Hill, sea bluffs all round and a harbour town with a quarry jump line.' },
  highland: { name: 'Highland Isle', file: './highland.js', blurb: 'A made-up Hebridean island: heather moors, a long ridge of crags with singletrack over its passes, bothies to sleep in, a distillery village at the head of a sea loch, stone bridges, a broch, standing stones and sheep on the roads.' },
  redwood: { name: 'Redwood Coast', file: './redwood.js', blurb: 'A made-up foggy Pacific island: old-growth redwood groves, fern gullies, gravel fire roads switchbacking up King Ridge to a fire lookout, a black sand beach on the Lost Coast with no road along it, elk on the Bald Hills, and Tanbark, a town of painted Victorians.' },
  volcano: { name: 'Volcano Isle', file: './volcano.js', blurb: 'A made-up volcanic island: Mount Ember with a crater lake in its caldera and a trail right round the rim, black lava flows ridden like slickrock down to a black sand beach, rainforest, cinder cones, hot springs to soak in and Port Ember on the shore.' },
  strade: { name: 'Strade Bianche', file: './strade.js', blurb: 'Made-up Tuscan hill country on the sea: white gravel roads with race sectors, cypress lanes to the farmhouses, a hill town with espresso stops, vineyards, olive groves, sunflowers, stone bridges, travertine and a beach.' },
  fattire: { name: 'Fat Tire Island', file: './fattire.js', blurb: 'A made-up snowy tropical island for plus and fat tyres: a glacier that never melts over palm forest, dune fields and a beach right round, four bridges out along the keys, sandbars you can ride when the tide is out, canoes for when it isn\'t, and shops that sell whole plus and fat bikes.' },
};

const asked = globalThis.process?.env?.MAP
  || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('map'))
  || (typeof localStorage !== 'undefined' && localStorage.getItem('altbike.map'));
// With nothing asked for: Four Winds, the flagship, for everyone (Finn, 2026-12-20: "make Four Winds the default map in general when you
// open the thing"; 2026-12-21: "again make four winds the default map", so a browser holding an old Fells save opens on it too: the
// Fells and its save are still there on the settings screen and by train). A map picked on the settings screen is kept. Node
// (check.mjs, the tools) still starts with the Fells.
// A browser with no save at all is a new rider: they start on Starling Island, the starting island, and earn the rail
// pass there (Finn, 2026-12-21; isles.js).
const stored = typeof location !== 'undefined' && typeof localStorage !== 'undefined' ? k => localStorage.getItem(k) : null;
const first = typeof location === 'undefined' ? 'fells' : stored && !stored('altbike.save') && !stored('altbike.rider') ? 'tutorial' : 'fourwinds';
export const MAP_ID = asked in MAPS ? asked : first;

// Which save this visit uses: anything after a ? in the address (say ?test) gives a separate one, so testing never
// touches the real save. A ?map= names the map, not the save, so it is left out (?test&map=paradise is ?test's), but an
// address with nothing else still gets a save of its own.
const search = typeof location !== 'undefined' ? location.search ?? '' : '';
const unmapped = search.replace(/([?&])map=[^&]*&?/, '$1').replace(/[?&]$/, '');
export const SAVE_TAG = unmapped || (search ? '?map' : '');
// A new rider's first island is kept as their pick, so their next visit comes back to it and not to Four Winds.
if (MAP_ID === 'tutorial' && !(asked in MAPS) && stored && !SAVE_TAG) localStorage.setItem('altbike.map', 'tutorial');

// Remembers the choice and starts the game again in that world. A test tab (one with a save of its own) says the map
// in its address instead, so the real game's choice is left alone.
export function chooseMap(id) {
  if (SAVE_TAG) { location.search = (unmapped ? unmapped + '&' : '?') + 'map=' + id; return; }
  localStorage.setItem('altbike.map', id);
  location.search = '';
}
