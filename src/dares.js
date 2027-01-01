// Dares (Finn, 2026-12-22: "instead of things to look at I want things to do"): something to do at a landmark, with what the game already
// has: go past it fast, jump far by it, land a trick there, put a disc or a stone where it asks, race on to the next one. Always on, no menus:
// near one, a sign says what it wants and how close you are, and doing it is enough. One a landmark at most, each paid once.
// No rendering. main.js feeds it what happens (`tick`, `trick`, `jump`), activities.js what is thrown (`flew`, `rest`) and where you land
// (`touched`); `state.dares` (the map's save) holds what is done, by the landmark's name. tools/dareride.mjs proves each can be done (check.mjs).
import { ACT } from './awards.js';
import { which, lineNow } from './tricklist.js';
import * as US from './units.js';
import { quest } from './pay.js';

export const PAY = quest(3), SIDE_PAY = quest(15);            // caps for one; and for every one on a side of the map

// A dare: [the landmark, side, title, kind, { what it asks }, words when done]. The kinds:
//   pace { kmh }          past it (within PACE_R) at this speed or more, wheels on the ground
//   air { m }             a jump this far through the air, taking off within `r` (60) metres
//   trick { tricks }      that trick (tricklist.js ids, any one of them) landed within `r` (45)
//   line { n }            a line of n tricks, the last within `r` (60)
//   hit { at, r, from }   a thrown disc or a stone or BB into the ball of radius r at `at`; n: this many, inside `secs`
//   thru { at, r, from }  the same, but a disc, and through the ring
//   near { at, r, from }  a disc come to rest within r metres
//   dash { to, par }      ride to another landmark inside par seconds, any line you like
//   act { act }           that thing off awards.js's list done within `r` (30)
//   land { r }            a glider, paraglider or helicopter set down within r metres
// `at` is in the sight's own metres as sightMesh.js draws it: across, up, along the way it faces. `from`: thrown from at least this far.
export const PACE_R = 14;
const MPH = US.MI / 1000, FT = 1 / US.FT;       // the numbers below are what the signs say; kept in km/h and metres, as the riding is
export const DARES = {
  fourwinds: [
    // West: the Headlands.
    ['Whale Watch', 'W', 'Faster than a whale', 'pace', { kmh: 20 * MPH }, 'A humpback swims at 17. You had it easily.'],
    ['The Jawbones', 'W', 'Down the hatch', 'pace', { kmh: 22 * MPH }, 'In one end and out the other.'],
    ['The Knob Windpump', 'W', 'Make the vanes turn', 'pace', { kmh: 22 * MPH }, 'They creaked round half a turn after you.'],
    ['Sea Lion Bench', 'W', 'Wake the sea lions', 'pace', { kmh: 22 * MPH }, 'One of them barked.'],
    ['The Fire Road Pump', 'W', 'One tyre off the ground', 'trick', { tricks: ['manual', 'wheelie'] }, 'Half the tyres to pump.'],
    ['Coyote Cairn', 'W', 'Coyote air', 'trick', { tricks: ['180', '360', 'halfcab'] }, 'He would have hung there a second and looked down.'],
    ['The Mill Wheel Anchor', 'W', 'Weigh anchor', 'trick', { tricks: ['manual', 'wheelie'] }, 'Anchors aweigh.'],
    ["The Wood's Piano", 'W', 'Grace note', 'pace', { kmh: 22 * MPH }, 'Middle C is still missing. Nobody could have heard it anyway.'],
    ['The Fog Bell', 'W', 'Ring the fog bell', 'hit', { at: [0, 1.85, 0], r: 0.75, from: 65 * FT }, 'They heard that on Driftwood Cay.'],
    ['The Bottle Tree', 'W', 'Five green bottles', 'hit', { at: [0, 2.1, 0], r: 1.2, from: 35 * FT, n: 5, secs: 90 }, 'Hanging on the tree. They all still ring.'],
    ['The Other Bottle Tree', 'W', 'The long one', 'hit', { at: [0, 2.1, 0], r: 1.2, from: 115 * FT }, 'From there! It chimed.'],
    ['The Sun Gate', 'W', 'Thread the sun', 'thru', { at: [0, 2.95, 0], r: 2.2, from: 65 * FT }, 'Straight through the middle of the day.'],
    ['The Laundry Line', 'W', 'Clean and dry', 'trick', { tricks: ['manual', 'wheelie'] }, 'Not a drop of mud on the sheets.'],
    ["The Shepherd's Nap", 'W', 'Tiptoe past', 'pace', { kmh: 22 * MPH }, 'Gone before he could stir.'],
    ['The Long Lunch', 'W', 'Walk the plank', 'trick', { tricks: ['manual', 'wheelie'] }, 'All that, and nothing spilled. Back in time for the cheese.'],
    ["Land's End Post", 'W', 'Turn back here', 'trick', { tricks: ['180', 'halfcab'] }, 'Half of the way round. The road goes no farther anyway.'],
    ['Hubcap Corner', 'W', 'Lose a hubcap', 'trick', { tricks: ['skid'] }, 'That is how they all got here.'],
    ['Second Breakfast', 'W', 'Second breakfast', 'act', { act: 'coffee' }, 'And elevenses is only an hour off.'],
    ["The Queen's Anchor", 'W', 'Drop anchor', 'land', { r: 150 * FT }, 'Down from the sky, right on the anchorage.'],
    ['The Headlands Mill', 'W', 'Mill to balloon', 'dash', { to: 'The Marmalade', par: 95 }, 'The Marmalade was still on its ropes.'],
    ['The Marmalade', 'W', 'Balloon to wheel', 'dash', { to: 'The Big Wheel', par: 70 }, 'One wheel to another.'],
    ['The Big Wheel', 'W', 'Wheel to the stars', 'dash', { to: 'Fog Ridge Observatory', par: 95 }, 'All the way up, and before dark.'],
    ['Fog Ridge Observatory', 'W', 'Stars to the sea', 'dash', { to: 'The Oyster Shack', par: 48 }, 'Oysters are best eaten out of breath.'],
    ['The Harbour Phone', 'W', "It's for you", 'dash', { to: 'The Sun Gate', par: 125 }, '"Be at the ring before the light goes." You were.'],
    // South: the Slickrock.
    ['Delicate Arch', 'S', 'Hold your breath', 'pace', { kmh: 22 * MPH }, 'It is still standing.'],
    ['Longhorn Post', 'S', 'Run with it', 'pace', { kmh: 23 * MPH }, 'The longhorn never moved. You win.'],
    ['The Late Freight', 'S', 'On time for once', 'pace', { kmh: 22 * MPH }, 'Right through the yard without stopping.'],
    ['The Dry Pump', 'S', 'Raise some dust', 'pace', { kmh: 22 * MPH }, 'It is all there is to raise round here.'],
    ['The Pit Lane', 'S', 'Pit lane limit', 'pace', { kmh: 22 * MPH }, 'Over the limit. The stewards are looking into it.'],
    ["The Ram's Skull", 'S', 'Ramming speed', 'pace', { kmh: 20 * MPH }, 'He would have approved.'],
    ['The Sentinels', 'S', 'Past the guards', 'pace', { kmh: 17 * MPH }, 'They never turned their heads.'],
    ['The Permanent Camper', 'S', 'Temporary flyer', 'trick', { tricks: ['180', '360', 'halfcab'] }, 'The camper leaves for nobody, but that turned a mirror.'],
    ['The Dry Read', 'S', 'Skip a chapter', 'trick', { tricks: ['manual', 'wheelie'] }, 'You missed the slow bit in the middle.'],
    ['Newspaper Rock', 'S', 'Make the news', 'pace', { kmh: 22 * MPH }, 'Somebody ought to peck that into the rock.'],
    ['The Eye of the Whale', 'S', 'Blink', 'pace', { kmh: 22 * MPH }, 'It saw that.'],
    ['The Mushroom', 'S', 'Extra life', 'air', { m: 16 * FT }, 'One up.'],
    ['Keyhole Arch', 'S', 'Through the keyhole', 'thru', { at: [0, 2.1, 0], r: 2, from: 70 * FT }, 'Unlocked.'],
    ['The Weather Balloon', 'S', 'Take me to your thrower', 'hit', { at: [0, 1.9, 0], r: 2.6, from: 130 * FT }, 'Something inside knocked back.'],
    ['The Red Rock Drive-In', 'S', 'Hit the big screen', 'hit', { at: [0, 4.9, -1.2], r: 2.6, from: 150 * FT }, 'Rave reviews.'],
    ['Brenda', 'S', 'Boop', 'hit', { at: [0, 7.7, 3.7], r: 0.95, from: 50 * FT }, 'Right on the nose. She liked it.'],
    ['The Alley Court', 'S', 'Closest to the jack', 'near', { at: [0, 0, 0], r: 10 * FT, from: 80 * FT }, 'Nobody is measuring that. It is yours.'],
    ['The Turnaround', 'S', 'Three-point turn', 'trick', { tricks: ['180', '360', '540'] }, 'In one point.'],
    ['The Wrong Way Cairn', 'S', 'The wrong way round', 'trick', { tricks: ['fakie', 'turnout', 'halfcab'], r: 60 }, 'It was right all along.'],
    ['Rainbow Bridge', 'S', 'Colours in the air', 'trick', { tricks: ['whip', 'table'], r: 70 }, 'Out over the edge of the pipe and back in.'],
    ["The Lifeguard's Mistake", 'S', 'No running by the pool', 'trick', { tricks: ['wheelie', 'manual'] }, 'Nothing in the rules about one wheel.'],
    ['The Committee', 'S', 'Put it to the committee', 'line', { n: 4 }, 'Carried, five stones to none.'],
    ['The Collect Call', 'S', 'Will you accept the charges?', 'dash', { to: 'Brenda', par: 110 }, '"There is a pink dinosaur. Hurry." There was.'],
    ['The Undecided Rock', 'S', 'Rock to saucer', 'dash', { to: 'The Weather Balloon', par: 85 }, 'It never took off.'],
    ["Coyote's Window", 'S', 'Late for the film', 'dash', { to: 'The Red Rock Drive-In', par: 95 }, 'They were still on the trailers.'],
    ['The Hoodoo Tank', 'S', 'Ring the tank', 'hit', { at: [0, 8.85, 2.1], r: 1.4, from: 60 * FT }, 'You could hear how full it is. It is not very full.'],
    ['The Express', 'S', 'The Express, calling at Gerald', 'dash', { to: 'The Late Gerald', par: 48 }, 'Arrived. Mind the ribs.'],
    ['The Late Gerald', 'S', "Gerald's last run", 'dash', { to: 'The Bowling Pins', par: 17 }, 'Quicker than Gerald.'],
    // North: the Nordkette.
    ['Der Grosse Stuhl', 'N', 'No time to sit', 'pace', { kmh: 20 * MPH }, 'Nobody has sat still that fast.'],
    ["The Climbers' Flags", 'N', 'Make the flags fly', 'pace', { kmh: 21 * MPH }, 'Every one of them out straight.'],
    ['Nordspitz Gipfelkreuz', 'N', 'Off the top', 'trick', { tricks: ['skid'] }, 'Stopped just short of a very long way down. Sign the book.'],
    ['The Alm Cheese Fridge', 'N', 'Holey moly', 'air', { m: 10 * FT }, 'The cheese did not feel a thing.'],
    ['The Larch Honey Hives', 'N', 'Like a bee', 'trick', { tricks: ['180', '360', 'halfcab'] }, 'Turned on the spot, like a bee with news.'],
    ['Stadtblick', 'N', 'Over the rooftops', 'trick', { tricks: ['180', '360', 'halfcab'] }, 'For a moment the whole town was under you.'],
    ['The Big Bell', 'N', 'Ring the big bell', 'hit', { at: [0, 1.8, 0], r: 0.85, from: 80 * FT }, 'It will be going a while yet.'],
    ['Kehre Rest', 'N', 'Rest one wheel', 'trick', { tricks: ['manual', 'wheelie'] }, 'The other one says thank you.'],
    ['The Ski Fence', 'N', 'Snowplough', 'trick', { tricks: ['skid'] }, 'Tips together, just as they teach you.'],
    ['The West Cairn', 'N', 'Proof you were there', 'act', { act: 'photo' }, 'Nobody can say you made it up.'],
    ['Spiegelsee Cairn', 'N', 'Supper in the mirror', 'act', { act: 'fishing', r: 130 }, 'The lake gave one up.'],
    ['The Brotzeit Table', 'N', 'Drop in for lunch', 'land', { r: 150 * FT }, 'Straight down onto the bread and cheese.'],
    ['The Pump at Kehre Zwölf', 'N', 'Twelve down to nine', 'dash', { to: 'Kehre Neun', par: 170 }, 'Three bends, or none, by the look of your knees.'],
    ['Kehre Neun', 'N', 'The last bus', 'dash', { to: 'The Last Bus', par: 175 }, 'It left in 1974, but you would have made it.'],
    // East: Momiji and the bay, and the town in the middle.
    ["The Stonecutters' Winch", 'E', 'Let the brake off', 'pace', { kmh: 21 * MPH }, 'As fast as a block of granite with nobody on the winch.'],
    ['The Tea Terrace Stand', 'E', 'Before it steeps', 'pace', { kmh: 21 * MPH }, 'Three minutes, they said. You took three seconds.'],
    ['The Last Vending Machine', 'E', 'Shaken', 'pace', { kmh: 22 * MPH }, 'Do not open that can yet.'],
    ['The Rice Scarecrow', 'E', 'Hat trick', 'hit', { at: [0, 2.0, 0], r: 0.6, from: 50 * FT }, 'Hat off to you.'],
    ['The Orchard Scarecrow', 'E', "Be the crow", 'hit', { at: [0, 1.7, 0], r: 0.7, from: 30 }, 'The real crows were watching.'],
    ['The Floating Gate', 'E', 'Through the floating gate', 'thru', { at: [0, 1.9, 0], r: 2.2, from: 60 * FT }, 'A clean pass. The bay keeps the disc honest; you get yours back.'],
    ['The Boules Pitch', 'E', 'Kiss the jack', 'near', { at: [0, 0, 0], r: 10 * FT, from: 65 * FT }, 'Marcel put his glass down.'],
    ['Kasumi Gate', 'E', 'Mind your step', 'trick', { tricks: ['manual', 'wheelie'] }, 'Balance in all things.'],
    ['The Riverwalk Lantern', 'E', 'By lantern light', 'trick', { tricks: ['manual', 'wheelie'] }, 'The flame did not so much as flicker.'],
    ['Moon-viewing Bench', 'E', 'Ball and cup', 'act', { act: 'kendama' }, 'The moon is a big one of those.'],
    ['The Birch Library', 'E', 'Read a bird', 'act', { act: 'birds', r: 45 }, 'It was in the bird book on the second shelf.'],
    ['The Fox Shrine', 'E', 'The fox runs to the sea', 'dash', { to: 'The Beach Lantern', par: 125 }, 'Outfoxed.'],
    ['The Founder on his High Wheel', 'E', 'Beat the Founder', 'dash', { to: 'The Common Fountain', par: 45 }, 'He did it in 1887 with no brakes and no chain.'],
  ],
  // Loch Ring (2026-12-27, Finn: "There's not enough going on"): the lifts drop you at the top of most of them.
  highland: [
    // The west: Kilbrae, the machair and the moor.
    ['The Haar Bell', 'W', 'Ring in the haar', 'hit', { at: [0, 1.85, 0], r: 0.75, from: 60 * FT }, 'A boat answered. There was no boat.'],
    ['The Coast Road Monster', 'W', 'No photos', 'pace', { kmh: 23 * MPH }, 'She got a blurry picture of you.'],
    ['The Loneliest Postbox', 'W', 'Last collection', 'trick', { tricks: ['skid'] }, 'Stopped on the stroke of half past four.'],
    ['The Driftwood Stag', 'W', 'Stag night', 'air', { m: 14 * FT }, 'He did not turn his head. He noticed.'],
    ['The Games Field', 'W', 'Toss the caber', 'trick', { tricks: ['nosepivot', 'pivothop', '180'] }, 'End over end, and down at twelve o’clock. Nearly.'],
    ['The Bus Shelter', 'W', 'Beat the bus', 'pace', { kmh: 26 * MPH }, 'It is not Thursday, so it was close.'],
    ['Rubha Light', 'W', 'One flash', 'pace', { kmh: 20 * MPH }, 'Round again before it was.'],
    ['Dùn Ardmore', 'W', 'Two thousand years', 'trick', { tricks: ['manual', 'wheelie'] }, 'Nobody has done that here since the Picts.'],
    ['Machair Picnic Table', 'W', 'Table for one', 'air', { m: 18 * FT }, 'You were not asked to clear it. You cleared it.'],
    ["The Angels' Share", 'W', 'Two per cent', 'dash', { to: 'The Bus Shelter', par: 160 }, 'Nothing evaporated on the way.'],
    // The south: Balnain, the corrie, Sgùrr Mòr.
    ['The Top Shelf', 'S', 'Never mind the road', 'dash', { to: 'The Last Biscuit', par: 40 }, 'It was shortbread. It was worth it.'],
    ['The Halfway Seat', 'S', 'Not sitting down', 'pace', { kmh: 27 * MPH }, 'You did look, though.'],
    ['The Balnain Library', 'S', 'Overdue', 'air', { m: 18 * FT }, 'The fine is waived.'],
    ['The Passing Place', 'S', 'After you', 'air', { m: 18 * FT }, 'That is one way to let somebody by.'],
    ['The Last Biscuit', 'S', 'With a coffee', 'act', { act: 'coffee' }, 'Now it is a proper stop.'],
    // The red hill, and Camus under it.
    ['Beinn Ruadh', 'E', 'Down to the boats', 'dash', { to: 'Camus Anchor', par: 57 }, 'The tide was going to wait anyway.'],
    ['The Highest Creels', 'E', 'Higher than a creel', 'air', { m: 32 * FT }, 'The grouse gave you a nine.'],
    ['The Brake Stop', 'E', 'The brake stop', 'pace', { kmh: 33 * MPH }, 'That was not the idea of it at all.'],
    ["The Stalker's Post", 'E', 'Seen off the hill', 'air', { m: 26 * FT }, 'Every deer on the hill put its head up.'],
    ["The Giant's Chair", 'E', 'His other foot', 'air', { m: 15 * FT }, 'He would have done it in a step.'],
    ['Camus Anchor', 'E', 'Weigh it', 'hit', { at: [0, 0.9, 0], r: 0.9, from: 80 * FT }, 'It weighs a lot.'],
    // The north: the moor, and the tractor's hill.
    ['The Spare Tractor', 'N', 'Make hay', 'pace', { kmh: 26 * MPH }, 'The sun was out and everything.'],
    ['The Weather Glass', 'N', 'Before the rain', 'dash', { to: 'Achadh Fingerpost', par: 82 }, 'It started as you got there. It always does.'],
    ['Tobar na Cloiche', 'N', 'Make a wish', 'near', { at: [0, 0, 0], r: 10 * FT, from: 80 * FT }, 'If you say what it was it will not happen.'],
    ['The Peat Stack', 'N', 'A bit of smoke', 'trick', { tricks: ['manual', 'wheelie'] }, 'The peat has been drying since May and that was the best thing it saw.'],
  ],
};
export const SIDES = { fourwinds: { N: 'the north', E: 'the east', S: 'the Slickrock', W: 'the west' }, highland: { N: 'the moor', E: 'the red hill', S: 'the corrie and the south shore', W: 'Kilbrae and the coast' } };

// The dares on a map, joined to their landmarks: [{ id, side, title, kind, x, z, r, target, to, ... }].
export function layDares(world, map) {
  const by = Object.fromEntries(world.SIGHTS.map(s => [s.n, s]));
  return (DARES[map] ?? []).filter(([n, , , , o]) => by[n] && (!o.to || by[o.to])).map(([n, side, title, kind, o, won]) => {
    const s = by[n], k = s.size || 1, d = { id: n, side, title, kind, x: s.x, z: s.z, won, ...o };
    if (o.at) {
      const [x, y, z] = o.at, ca = Math.cos(s.a), sa = Math.sin(s.a);
      Object.assign(d, { at: [s.x + (x * ca + z * sa) * k, world.height(s.x, s.z) + y * k, s.z + (z * ca - x * sa) * k], r: o.r * (kind === 'near' ? 1 : k), face: [sa, ca] });
    }
    if (kind === 'dash') Object.assign(d, { to: { n: o.to, x: by[o.to].x, z: by[o.to].z, r: Math.max(12, by[o.to].r) } });
    // How near counts, and how near the sign comes up.
    d.reach = kind === 'pace' ? PACE_R : kind === 'dash' ? Math.max(12, s.r) : o.r && !o.at ? o.r : { air: 60, trick: 45, line: 60, act: 30, land: 45 }[kind] ?? 60;
    d.show = { pace: 70, dash: d.reach + 4, hit: 70, thru: 60, near: 60 }[kind] ?? Math.min(d.reach + 10, 60);
    return d;
  });
}

const trickName = id => ({ manual: 'manual', wheelie: 'wheelie', skid: 'skid 30 ft', 180: '180', halfcab: 'half cab', 360: '360', 540: '540', skinny: 'ladder ridden end to end', logride: 'log ridden end to end', fakie: 'roll backwards 30 ft after a 180', turnout: 'fakie turnout', whip: 'whip', table: 'tabletop' }[id] ?? id);
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// What it asks, in a line.
export function asks(d) {
  const by = d.id.replace(/^The /, 'the ');
  switch (d.kind) {
    case 'pace': return `Pass ${by} at ${US.kmhToMph(d.kmh)} mph`;
    case 'air': return `Jump ${US.feet(d.m)} near ${by}`;
    case 'line': return `A line of ${d.n} tricks by ${by}`;
    case 'trick': { const ids = d.tricks; return `${ids[0] === 'skid' ? 'Skid 30 ft' : ids[0] === 'fakie' ? 'Roll backwards 30 ft after a 180' : `Land a ${ids.slice(0, 2).map(trickName).join(' or a ')}`} by ${by}`; }
    case 'hit': return `${d.n > 1 ? `Hit ${by} ${d.n} times in ${d.secs} s` : `Hit ${by}`} with a disc or a slingshot, from ${US.feet(d.from)} or more`;
    case 'thru': return `Throw a disc through ${by} from ${US.feet(d.from)} or more`;
    case 'near': return `Stop a disc within ${US.feet(d.r)} of ${by}, from ${US.feet(d.from)} or more`;
    case 'dash': return `Reach ${d.to.n.replace(/^The /, 'the ')} in ${time(d.par)}, any way you like`;
    case 'act': return `${{ coffee: 'Have a coffee', photo: 'Take a photo', fishing: 'Land a fish', kendama: 'Land a kendama trick', birds: 'Name a bird' }[d.act] ?? ACT[d.act].name} by ${by}`;
    case 'land': return `Land a glider or the helicopter within ${US.feet(d.r)} of ${by}`;
  }
}

// The one tracker a visit has. won(d, { pay, side, all, best }) is called as each is done; say(words) for a try that fell short.
export function createDares({ world, map, state, won, say = () => {} }) {
  const list = layDares(world, map);
  const got = () => (state.dares ??= {}), open = d => !got()[d.id];
  let near = [], since = 1, note = null, run = null, base = null, was = null;
  const far = (d, x, z) => Math.hypot(d.x - x, d.z - z);
  const tell = (d, words, secs = 3) => { note = { d, words, t: secs }; };
  function done(d, more = {}) {
    if (!open(d)) return;
    got()[d.id] = more.t ? +more.t.toFixed(1) : 1;
    const side = list.filter(q => q.side === d.side).every(q => !open(q)), pay = PAY + (side ? SIDE_PAY : 0);
    state.caps += pay;
    note = null; since = 1;
    won(d, { pay, side: side && SIDES[map][d.side], n: count(), of: list.length, ...more });
  }
  const count = () => list.filter(d => !open(d)).length;
  const each = (kind, f) => { for (const d of list) if (d.kind === kind && open(d)) f(d); };
  return {
    list, count, open, run: () => run,
    // Every frame, wherever you are: at { x, z }, the bike if you are riding it (else null).
    tick(dt, at, bike) {
      if (!list.length) return;
      if ((since += dt) > 0.25) { since = 0; near = list.filter(d => far(d, at.x, at.z) < d.show && (open(d) || d.kind === 'dash')).sort((a, b) => far(a, at.x, at.z) - far(b, at.x, at.z)); }
      if (note && (note.t -= dt) <= 0) note = null;
      const jumped = was && Math.hypot(at.x - was[0], at.z - was[1]) > 25;   // fast travel, a train: no ride
      was = [at.x, at.z];
      for (const d of near) if (d.kind === 'pace' && open(d)) {
        const r = far(d, at.x, at.z), v = bike && !jumped ? Math.hypot(bike.vx, bike.vz) * 3.6 : 0;
        if (bike && r < PACE_R && bike.grounded && !bike.walking) {
          d.top = Math.max(d.top || 0, v);
          if (v >= d.kmh) { d.top = 0; done(d, { said: `${Math.floor(v / MPH)} mph` }); }
        } else if (d.top) { if (d.top > d.kmh * 0.5) tell(d, `${Math.floor(d.top / MPH)} mph${d.top > d.kmh * 0.88 ? '. So close' : ''}`); d.top = 0; }
      }
      // Something off the day's list: what the map's record (awards.js) had when you came, against now.
      const a = near.find(d => d.kind === 'act' && open(d) && far(d, at.x, at.z) < d.reach), n = a && (state.done?.[map]?.[a.act]?.n ?? 0);
      if (!a) base = null;
      else if (base?.d !== a) base = { d: a, n };
      else if (n > base.n) done(a);
      if (run) {
        run.t += dt;
        const left = Math.hypot(run.d.to.x - at.x, run.d.to.z - at.z);
        run.left = left;
        if (jumped || run.t > run.d.par * 2.5 + 30) { say(`${run.d.title}: called off.`); run = null; }
        else if (left < run.d.to.r) {
          const { d, t } = run, best = got()[d.id], beat = t <= d.par;
          run = null; since = 1;
          if (beat && !best) done(d, { t, said: time(t) });
          else { if (best && t < best) got()[d.id] = +t.toFixed(1); say(`${d.title}: ${t.toFixed(1)} s${beat ? best && t < best ? `, your best by ${(best - t).toFixed(1)}` : `. Your best is ${best} s` : `. It wants ${time(d.par)}: go back and try another line`}.`); }
        }
      }
    },
    start(d) { run = { d, t: 0, left: 0 }; note = null; },
    stop() { run = null; },
    // The dash that starts where the bike is, if one does (done ones can be raced again).
    dashAt: (x, z) => run ? null : list.find(d => d.kind === 'dash' && far(d, x, z) < d.reach) ?? null,
    // A trick landed at (x, z), by the words it was paid with.
    trick(why, x, z) {
      const id = which(why)?.[0];
      each('trick', d => { if (far(d, x, z) < d.reach && d.tricks.includes(id)) done(d); });
      each('line', d => { if (far(d, x, z) < d.reach) { if (lineNow() >= d.n) done(d); else if (lineNow() > 1) tell(d, `${lineNow()} of ${d.n}`); } });
    },
    // A jump: taken off at (ax, az), landed at (bx, bz) with nobody hurt.
    jump(ax, az, bx, bz) {
      const m = Math.hypot(bx - ax, bz - az);
      each('air', d => { if (far(d, ax, az) < d.reach) { if (m >= d.m) done(d, { said: US.feet(m) }); else if (m > 1.5) tell(d, `${US.feet(m)}${m > d.m * 0.85 ? '. So close' : ''}`); } });
    },
    // A thrown thing went from a to b ([x, y, z]) in a step, let go of at from [x, z]; p is its own object. The dare whose thing it struck (it drops there), or false.
    flew(p, a, b, from, disc) {
      for (const d of list) {
        if (!(d.kind === 'hit' || d.kind === 'thru' && disc && open(d)) || Math.abs(d.at[0] - b[0]) > 20 || Math.abs(d.at[2] - b[2]) > 20) continue;
        const off = Math.hypot(d.x - from[0], d.z - from[1]), clear = off >= d.from - 0.5;
        if (struck(d, a, b)) {
          if (p.dared === d) continue;
          p.dared = d;
          if (!open(d)) return d;                        // done, and still good to hit
          if (!clear) { tell(d, `From ${US.feet(off)}. Back up to ${US.ft(d.from)}`); return d.kind === 'hit' && d; }
          if ((d.n ?? 1) > 1) {
            const now = performance.now();
            d.hits = (d.hits ?? []).filter(t => now - t < d.secs * 1000); d.hits.push(now);
            if (d.hits.length < d.n) { tell(d, `${d.hits.length} of ${d.n}`, 6); return d; }
          }
          done(d, { said: US.feet(off), rings: true });
          return d.kind === 'hit' && d;
        }
      }
      return false;
    },
    // A disc came to rest at (x, z), let go of at from.
    rest(x, z, from) {
      each('near', d => {
        const m = Math.hypot(d.at[0] - x, d.at[2] - z), off = far(d, ...from);
        if (off > 120 || m > 30) return;
        if (off < d.from - 0.5) tell(d, `From ${US.feet(off)}. Back up to ${US.ft(d.from)}`);
        else if (m <= d.r) done(d, { said: `${US.feet(m)} off, from ${US.feet(off)}` });
        else tell(d, `${US.feet(m)} off`);
      });
    },
    // Down out of the sky at (x, z).
    touched(x, z) { each('land', d => { const m = far(d, x, z); if (m <= d.r) done(d, { said: `${US.feet(m)} off` }); else if (m < 200) say(`${US.feet(m)} from ${d.id.replace(/^The /, 'the ')}: ${US.feet(d.r)} does it.`); }); },
    // What the sign says here: { title, text, now } or null. The dash being ridden comes first.
    sign(at, bike) {
      if (run) return { title: run.d.title, text: `${run.d.to.n} · ${US.far(run.left)}`, now: `${time(run.t)} / ${time(run.d.par)}`, late: run.t > run.d.par };
      const d = note?.d ?? near.find(open);
      if (!d || !open(d)) return null;
      return { title: d.title, text: asks(d), now: note?.words ?? (d.kind === 'pace' && bike && !bike.walking ? `${Math.floor(Math.hypot(bike.vx, bike.vz) * 3.6 / MPH)} mph`
        : d.at && !bike ? US.feet(far(d, at.x, at.z)) : '') };
    },
    // The nearest not yet done, for the Missions tab.
    nearest(x, z, n = 5) { return list.filter(open).map(d => [far(d, x, z), d]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]); },
  };
}
// Whether the step from a to b touches the ball (hit), or crosses the ring's plane inside it (thru).
export function struck(d, a, b) {
  const [cx, cy, cz] = d.at;
  if (d.kind === 'thru') {
    const side = p => (p[0] - cx) * d.face[0] + (p[2] - cz) * d.face[1], s = side(a), e = side(b);
    if (s * e > 0 || s === e) return false;
    const t = s / (s - e);
    return Math.hypot(a[0] + (b[0] - a[0]) * t - cx, a[1] + (b[1] - a[1]) * t - cy, a[2] + (b[2] - a[2]) * t - cz) < d.r;
  }
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((cx - a[0]) * dx + (cy - a[1]) * dy + (cz - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
  return Math.hypot(a[0] + dx * t - cx, a[1] + dy * t - cy, a[2] + dz * t - cz) < d.r;
}
