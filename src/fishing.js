// Fishing, with no drawing: rods, lures and flies, the fish of New England's ponds, lakes, brooks and shore, where each
// lives, what it bites, and the fight. angling.js draws it in first person; check.mjs fishes every map with it.
//
// A day out: hop off by the water, pick a rod and a lure, cast (hold to load the rod, let go), then fish it the way
// that lure wants: a worm sits still under a bobber, a spinner is reeled steadily, a dry fly drifts, a streamer is
// stripped in. A fish takes (the bobber goes under, the rod tip knocks, a ring where the fly was) and you set the
// hook. Then the fight: reel while the fish rests, ease off while it runs, lean the rod against the way it swims.
// Too much pull and the line parts; none at all and the hook falls out. Every fish goes back.
//
// The water: each lake, pond and stream on the map, its kind, its current, and where to stand on its bank (the end of
// this file). Real names, as text only. Sizes are inches (and weights pounds) because that is how a New England angler says them;
// weight is k x length^3, with k fitted to the usual length-weight tables for each fish (a 15" largemouth is about
// 1.6 lb, a 10" brook trout 0.4 lb, an 18" pickerel 1.5 lb). Where each fish lives and what it bites follows the
// Massachusetts and Vermont fish and wildlife guides; the numbers that turn that into a bite are the game's.
import * as world from './world.js';
import { MAPS, MAP_ID } from './maps.js';
import { CLIMATE } from './climate.js';

// ---- Rods. kind: spin (a reel and a drag), fly (a fly reel, a drag too), tenkara (no reel: a fixed line on a long
// rod, light and packable, as bikepackers carry). reach: the longest cast, metres. line: what the line holds, lb
// (a fly rod's is its tippet). reel: metres a second it winds in. soft: how much the rod bends and forgives (0..1). ----
export const RODS = {
  zebco33: { name: 'Dockside push-button spincast', kind: 'spin', reach: 24, line: 8, reel: 1.4, soft: 0.45, note: 'Push-button spincast, the rod everyone learned on' },
  featherlight: { name: 'Honeylight ultralight', kind: 'spin', reach: 20, line: 4, reel: 1.2, soft: 0.95, price: 16, note: 'Ultralight fibreglass: every bluegill feels big; a bass is a fight' },
  uglystik: { name: 'Blunt Instrument spinning rod', kind: 'spin', reach: 32, line: 12, reel: 1.6, soft: 0.4, price: 28, note: 'Medium spinning: long casts, heavy line, hard to break' },
  redington: { name: 'The Long Wait 4wt fly rod', kind: 'fly', reach: 18, line: 4.5, reel: 1.0, soft: 0.8, price: 40, note: 'Fly rod with a 5X tippet: dry flies and nymphs for trout' },
  surf: { name: 'Duck Weather surf rod', kind: 'spin', reach: 44, line: 20, reel: 1.9, soft: 0.5, price: 34, note: 'Eleven feet long: casts out past the waves, and holds a big striper. Too much rod for a pond' },
  fenglass: { name: 'The Long Wait Old Glass 7wt', kind: 'fly', reach: 23, line: 10, reel: 1.1, soft: 0.75, found: true, note: 'Old fibreglass fly rod: throws big streamers and poppers for bass' },
  tenkara: { name: 'Kogarashi tenkara rod', kind: 'tenkara', reach: 7, line: 5, reel: 0.55, soft: 1, found: true, note: 'Telescopic tenkara: no reel, a fixed line. Packs in a frame bag. For trout and sunfish: a big bass breaks it' },
};
export const START_ROD = 'zebco33';

// ---- Lures, bait and flies. on: which rods throw it (spin, or fly, which tenkara throws too). how: still (sits under
// a bobber), steady (reeled), twitch (reeled with jerks), drift (floats with the current), strip (pulled in by hand in
// short pulls). at: top (floats), mid, deep (runs near the bottom, so it snags in shallow water). speed: the retrieve it
// swims best at, m/s. big: how big a lure it is (big lures draw big fish and fewer small ones). pack: how many come in a
// purchase. likes: how much each fish wants it, 0..1 (all: anything not named). ----
export const LURES = {
  worm: { name: 'Nightcrawlers', on: 'spin', how: 'still', at: 'mid', big: 0.25, pack: 12, price: 1, bait: true, look: 'bobber', color: 0xb46a6a,
    note: 'Live bait under a bobber. Everything eats a worm, mostly little things', likes: { all: 0.7, bluegill: 1, pumpkinseed: 1, perch: 1, bullhead: 1, crappie: 0.7, carp: 0.5, pickerel: 0.25, largemouth: 0.45, smallmouth: 0.45, striper: 0.4, bluefish: 0.15, mackerel: 0.3, seabass: 0.6, scup: 0.9, fluke: 0.4 } },
  mepps: { name: 'Copper Wink spinner #2', on: 'spin', how: 'steady', at: 'mid', speed: 0.8, big: 0.4, pack: 2, price: 4, look: 'spinner', color: 0xd8d8d8,
    note: 'A spinning blade: trout, bass, perch and pickerel', likes: { brook: 0.9, brown: 0.8, rainbow: 0.9, smallmouth: 0.8, largemouth: 0.6, perch: 0.8, pickerel: 0.9, rockbass: 0.8, fallfish: 0.7, crappie: 0.5, bluegill: 0.25, mackerel: 0.5, bluefish: 0.4, striper: 0.3 } },
  rapala: { name: 'Little Splinter floating minnow', on: 'spin', how: 'twitch', at: 'top', speed: 0.7, big: 0.6, pack: 1, price: 6, look: 'minnow', color: 0x9aa6b4,
    note: 'Balsa minnow: twitch it on top for bass and pickerel', likes: { largemouth: 1, smallmouth: 0.8, pickerel: 1, brown: 0.6, rainbow: 0.4, perch: 0.3, striper: 0.6, bluefish: 0.6 } },
  trickworm: { name: 'Soft worm, wacky rigged', on: 'spin', how: 'still', at: 'deep', speed: 0.2, big: 0.55, weedless: true, pack: 5, price: 4, look: 'plastic', color: 0x3f2d6b,
    note: 'Soft plastic on a weedless hook: let it sink and wait, even in the weeds. Bass can\'t leave it alone', likes: { largemouth: 1, smallmouth: 0.9, rockbass: 0.4, pickerel: 0.3 } },
  dardevle: { name: 'Barber Pole spoon', on: 'spin', how: 'steady', at: 'deep', speed: 1.1, big: 0.75, pack: 1, price: 5, look: 'spoon', color: 0xd52b1e,
    note: 'Red and white wobbling spoon: big pickerel, lake trout water', likes: { pickerel: 1, smallmouth: 0.6, largemouth: 0.5, rainbow: 0.5, brown: 0.6, perch: 0.2, bluefish: 0.6, mackerel: 0.5, striper: 0.4, fluke: 0.2 } },
  frog: { name: 'Lily Walker frog', on: 'spin', how: 'twitch', at: 'top', speed: 0.35, big: 0.65, weedless: true, pack: 1, price: 6, look: 'frog', color: 0x4f7a2c,
    note: 'Hollow frog, weedless: walk it across the lily pads and wait for the blow-up', likes: { largemouth: 1, pickerel: 0.8, smallmouth: 0.35, bullhead: 0.1 } },
  hulapopper: { name: 'Grass Skirt popper', on: 'spin', how: 'twitch', at: 'top', speed: 0.3, big: 0.7, pack: 1, price: 5, look: 'popper', color: 0xf2d22e,
    note: 'Chugs on top. Best early and late, over weeds', likes: { largemouth: 1, smallmouth: 0.5, pickerel: 0.6, bluegill: 0.3 } },
  beetlespin: { name: 'June Bug spinner', on: 'spin', how: 'steady', at: 'mid', speed: 0.6, big: 0.3, pack: 3, price: 3, look: 'jig', color: 0xf4f4f4,
    note: 'Little grub on a safety-pin spinner: crappie, perch, sunfish', likes: { crappie: 1, perch: 0.9, bluegill: 0.7, pumpkinseed: 0.7, rockbass: 0.9, largemouth: 0.4, smallmouth: 0.4, fallfish: 0.5, scup: 0.4, mackerel: 0.4, seabass: 0.3 } },
  // For the ice (they work in open water too): a jigging spoon to lift and let flutter down, and shiners for a tip-up.
  jig: { name: 'Icicle jigging spoon', on: 'spin', how: 'jig', at: 'deep', speed: 0.3, big: 0.3, pack: 2, price: 3, look: 'spoon', color: 0xd8d8d8,
    note: 'Jigging spoon: lift it and let it flutter down. Perch, crappie and trout through the ice', likes: { perch: 1, crappie: 0.9, pickerel: 0.7, brook: 0.8, brown: 0.7, rainbow: 0.8, bluegill: 0.6, pumpkinseed: 0.5, rockbass: 0.6, smallmouth: 0.5, largemouth: 0.4, fallfish: 0.5, mackerel: 0.8, seabass: 0.7, scup: 0.5, fluke: 0.5 } },
  shiners: { name: 'Shiners', on: 'spin', how: 'still', at: 'mid', big: 0.5, pack: 12, price: 2, bait: true, look: 'bobber', color: 0xc8d0d8,
    note: 'Live minnows. On the ice they go under a tip-up: watch for the flag. Pickerel and bass', likes: { pickerel: 1, largemouth: 0.8, crappie: 0.8, smallmouth: 0.6, brown: 0.7, rainbow: 0.5, perch: 0.6, bullhead: 0.4, striper: 0.6, bluefish: 0.6, fluke: 0.8, seabass: 0.6, mackerel: 0.3, scup: 0.1 } },
  // Flies.
  adams: { name: 'Parachute Adams #14', on: 'fly', how: 'drift', at: 'top', big: 0.15, pack: 3, price: 2, look: 'dry', color: 0x8a8a8a,
    note: 'Dry fly: cast upstream, let it float down. Trout rise to it at dusk', likes: { brook: 1, brown: 0.8, rainbow: 1, fallfish: 0.6, bluegill: 0.5 } },
  caddis: { name: 'Elk Hair Caddis #14', on: 'fly', how: 'drift', at: 'top', big: 0.15, pack: 3, price: 2, look: 'dry', color: 0xb8925a,
    note: 'Dry fly that skitters: trout, and sunfish on still water', likes: { brook: 1, brown: 0.9, rainbow: 0.9, bluegill: 0.8, pumpkinseed: 0.8, fallfish: 0.7 } },
  pheasant: { name: 'Pheasant Tail Nymph #16', on: 'fly', how: 'drift', at: 'deep', big: 0.1, pack: 3, price: 2, look: 'nymph', color: 0x7a4a2a,
    note: 'Nymph under an indicator: dead-drifted along the bottom, where trout feed most of the day', likes: { brook: 1, brown: 1, rainbow: 1, fallfish: 0.8, perch: 0.4, bluegill: 0.4, bullhead: 0.2 } },
  woolly: { name: 'Woolly Bugger #8, olive', on: 'fly', how: 'strip', at: 'mid', speed: 0.5, big: 0.45, pack: 2, price: 3, look: 'streamer', color: 0x4b5a2a,
    note: 'Streamer: strip it in. Everything that swims eats one', likes: { all: 0.6, brown: 1, brook: 0.9, rainbow: 0.9, smallmouth: 0.9, largemouth: 0.8, pickerel: 0.8, crappie: 0.7, perch: 0.7, striper: 0.4, bluefish: 0.3, mackerel: 0.5, seabass: 0.4, scup: 0.3, fluke: 0.3 } },
  foamspider: { name: 'Foam spider', on: 'fly', how: 'twitch', at: 'top', speed: 0.15, big: 0.2, pack: 3, price: 2, look: 'spider', color: 0x2f9e44,
    note: 'Rubber legs on foam: twitch it and the sunfish can\'t stand it', likes: { bluegill: 1, pumpkinseed: 1, largemouth: 0.5, smallmouth: 0.4, rockbass: 0.6, crappie: 0.4 } },
  clouser: { name: 'Clouser Minnow, chartreuse', on: 'fly', how: 'strip', at: 'deep', speed: 0.6, big: 0.6, pack: 2, price: 3, look: 'streamer', color: 0xc6e32a,
    note: 'Weighted streamer: jigs along the bottom for bass and pickerel', likes: { smallmouth: 1, largemouth: 0.8, pickerel: 0.9, perch: 0.6, crappie: 0.5, brown: 0.6, rockbass: 0.6, striper: 0.8, bluefish: 0.6, mackerel: 0.6, fluke: 0.6, seabass: 0.5 } },
  // For the sea. cast: how much farther it flies than most. metal: a bluefish can't bite it off. night: made for the dark.
  bucktail: { name: 'Duck Weather bucktail jig', on: 'spin', how: 'twitch', at: 'deep', speed: 0.5, big: 0.5, pack: 2, price: 4, look: 'bucktail', color: 0xf4f4ee,
    note: 'White deer hair on a lead head: hop it along the bottom. Something is always willing', likes: { fluke: 1, striper: 0.7, seabass: 0.9, bluefish: 0.5, scup: 0.2, mackerel: 0.3, smallmouth: 0.4, largemouth: 0.3 } },
  tin: { name: 'Duck Weather Slab', on: 'spin', how: 'steady', at: 'mid', speed: 1.2, big: 0.35, cast: 1.25, metal: true, pack: 1, price: 5, look: 'tin', color: 0xd4dade,
    note: 'A slab of metal: flies a quarter farther than anything, and bluefish can\'t bite it off. Reel it fast', likes: { mackerel: 1, bluefish: 0.9, striper: 0.4, seabass: 0.2, rainbow: 0.5, brown: 0.4, pickerel: 0.4, smallmouth: 0.3, perch: 0.3 } },
  pencil: { name: 'Duck Weather pencil popper', on: 'spin', how: 'twitch', at: 'top', speed: 0.9, big: 0.8, cast: 1.1, pack: 1, price: 7, look: 'pencil', color: 0x2a7f8f,
    note: 'Walks along the top, thrashing. You see the whole hit', likes: { striper: 1, bluefish: 1 } },
  eel: { name: 'Rubber eel, black', on: 'spin', how: 'steady', at: 'mid', speed: 0.35, big: 0.85, night: true, pack: 2, price: 5, look: 'eel', color: 0x1f2a2a,
    note: 'Useless by day. After dark, reeled slowly, the best thing there is for a big striper', likes: { striper: 1, bluefish: 0.2, seabass: 0.2 } },
  clam: { name: 'Clam strips', on: 'spin', how: 'still', at: 'mid', big: 0.3, pack: 12, price: 2, bait: true, look: 'bobber', color: 0xe8d8b8,
    note: 'Salted clam under a bobber: scup, sea bass, and whatever else is about', likes: { scup: 1, seabass: 1, fluke: 0.6, striper: 0.5, bluefish: 0.2, mackerel: 0.2 } },
  deceiver: { name: 'Lefty\'s Deceiver, white', on: 'fly', how: 'strip', at: 'mid', speed: 0.7, big: 0.6, pack: 2, price: 3, look: 'streamer', color: 0xf0f0ea,
    note: 'Big white feathers, stripped fast: stripers, blues and mackerel off the beach', likes: { striper: 1, bluefish: 0.9, mackerel: 0.8, seabass: 0.4, fluke: 0.4, largemouth: 0.3, pickerel: 0.4 } },
};
// What a new save holds: the rod and lures it starts with, and what has been caught.
export const freshFishing = () => ({ rods: [START_ROD], rod: START_ROD, lures: { worm: 12, mepps: 2, beetlespin: 2 }, lure: 'worm', caught: {}, total: 0, log: [], lunkers: [] });
// Tackle is sold at every other workshop (the ones that don't sell discs and slingshots); nightcrawlers at every one.
// Tackle (rods, lures, flies, polarized glasses) at every other workshop, and at the co-op, the bike shop and any shop
// with bait in its name (Finn, 2026-12-20: "I can't buy fly rods": the town's two shops and Four Winds' bait shop had none).
export const sellsTackle = shop => shop % 2 === 1 || ['coop', 'shop'].includes(world.WORKSHOPS[shop]?.kind) || /bait|tackle/i.test(world.WORKSHOPS[shop]?.name ?? '');
// Lures that go on this rod.
export const fits = (rod, lure) => (RODS[rod].kind === 'spin') === (LURES[lure].on === 'spin');

// ---- Fish. len: [smallest kept to hand, biggest], inches. k: pounds per inch cubed. fight: how hard it pulls for
// its weight. speed: m/s on a run. jumps: chance a run ends in a jump. top: how readily it comes up for something on
// the surface. hours: when it feeds most (day, dawn and dusk, night, dark: dusk to dawn). trophy: the length that counts as a trophy
// (about Massachusetts' Freshwater Sportfishing Awards' minimums). lives: how many of it there are in each kind of
// water, 0..1. Colours: back, side, belly; pattern: bars, spots, chain, plain, stripes. ----
export const FISH = {
  bluegill: { name: 'Bluegill', len: [4, 11], k: 0.00068, fight: 1.6, speed: 0.9, jumps: 0, top: 0.8, hours: 'day', trophy: 9, lives: { pond: 1, lake: 0.7, marsh: 0.6, quarry: 0.3 }, color: [0x2d4a3a, 0x6f8a5a, 0xe0a040], pattern: 'bars' },
  pumpkinseed: { name: 'Pumpkinseed', len: [4, 9], k: 0.00072, fight: 1.5, speed: 0.8, jumps: 0, top: 0.7, hours: 'day', trophy: 8, lives: { pond: 0.8, marsh: 0.9, lake: 0.4 }, color: [0x4a5a2a, 0x8aa050, 0xf0a030], pattern: 'spots' },
  perch: { name: 'Yellow perch', len: [5, 13], k: 0.00042, fight: 1.2, speed: 0.9, jumps: 0, top: 0.2, hours: 'day', trophy: 12, lives: { pond: 0.6, lake: 1, quarry: 0.7, marsh: 0.3 }, color: [0x4a5a20, 0xc8b040, 0xf0f0e0], pattern: 'bars' },
  crappie: { name: 'Black crappie', len: [6, 14], k: 0.00045, fight: 1.0, speed: 0.8, jumps: 0, top: 0.3, hours: 'dusk', trophy: 12, lives: { pond: 0.5, lake: 0.7, marsh: 0.4 }, color: [0x3a4a3a, 0xa0a890, 0xe8e8e0], pattern: 'spots' },
  rockbass: { name: 'Rock bass', len: [5, 11], k: 0.00075, fight: 1.4, speed: 0.9, jumps: 0, top: 0.4, hours: 'day', trophy: 10, lives: { river: 0.7, quarry: 0.6, lake: 0.3 }, color: [0x3a3a2a, 0x7a6a4a, 0xc8b890], pattern: 'spots' },
  largemouth: { name: 'Largemouth bass', len: [9, 24], k: 0.00047, fight: 1.3, speed: 1.6, jumps: 0.35, top: 0.9, hours: 'dusk', trophy: 20, lives: { pond: 0.7, lake: 0.6, marsh: 0.5, quarry: 0.2 }, color: [0x2f4a22, 0x7a9a50, 0xe8e8d0], pattern: 'stripe' },
  smallmouth: { name: 'Smallmouth bass', len: [8, 21], k: 0.00048, fight: 1.8, speed: 1.8, jumps: 0.5, top: 0.6, hours: 'day', trophy: 18, lives: { lake: 0.6, river: 0.8, quarry: 1 }, color: [0x4a3a20, 0x9a8050, 0xe0d8c0], pattern: 'bars' },
  pickerel: { name: 'Chain pickerel', len: [12, 26], k: 0.00025, fight: 1.4, speed: 2.0, jumps: 0.15, top: 0.6, hours: 'day', trophy: 22, lives: { pond: 0.6, marsh: 1, lake: 0.5 }, color: [0x2a4a2a, 0x7a9a40, 0xe8e8c8], pattern: 'chain' },
  bullhead: { name: 'Brown bullhead', len: [7, 15], k: 0.00055, fight: 1.1, speed: 0.7, jumps: 0, top: 0, hours: 'night', trophy: 14, lives: { pond: 0.6, marsh: 0.8, lake: 0.4 }, color: [0x3a2a1a, 0x6a5030, 0xd8c890], pattern: 'plain' },
  carp: { name: 'Common carp', len: [16, 34], k: 0.00052, fight: 1.6, speed: 1.4, jumps: 0, top: 0, hours: 'day', trophy: 30, lives: { lake: 0.25, pond: 0.15, river: 0.15 }, color: [0x5a4a20, 0xb09040, 0xe8d8a0], pattern: 'scales' },
  fallfish: { name: 'Fallfish', len: [5, 16], k: 0.00035, fight: 1.3, speed: 1.2, jumps: 0.05, top: 0.6, hours: 'day', trophy: 14, lives: { river: 0.8, brook: 0.5 }, color: [0x4a5a6a, 0xc0c8d0, 0xf0f0f0], pattern: 'plain' },
  brook: { name: 'Brook trout', len: [5, 15], k: 0.0004, fight: 1.5, speed: 1.5, jumps: 0.25, top: 0.9, hours: 'dusk', trophy: 14, lives: { brook: 1, river: 0.4 }, color: [0x2a3a2a, 0x6a7a4a, 0xe86030], pattern: 'brookie' },
  brown: { name: 'Brown trout', len: [7, 24], k: 0.0004, fight: 1.6, speed: 1.6, jumps: 0.35, top: 0.7, hours: 'dusk', trophy: 20, lives: { river: 0.8, brook: 0.5, quarry: 0.3, lake: 0.2 }, color: [0x5a4a2a, 0xb8984a, 0xf0e0b0], pattern: 'brownie' },
  rainbow: { name: 'Rainbow trout', len: [8, 22], k: 0.00042, fight: 1.7, speed: 1.7, jumps: 0.6, top: 0.8, hours: 'day', trophy: 20, lives: { river: 0.6, quarry: 0.8, lake: 0.3, brook: 0.3 }, color: [0x3a5a4a, 0xc8c8c0, 0xf0f0f0], pattern: 'rainbow' },
  // The sea's (2026-12-28). from: they keep to water this deep, metres, and hardly come shallower. pack: they come in packs, so one bite
  // means more. teeth: the chance one bites the line through, unless the lure is metal. Trophies about the size a shore angler brags of (guesses).
  striper: { name: 'Striped bass', len: [14, 42], k: 0.00039, fight: 1.1, speed: 2.0, jumps: 0, top: 0.9, hours: 'dark', trophy: 36, lives: { sea: 0.7 }, color: [0x35514f, 0xb9c6bf, 0xf6f6ee], pattern: 'lines' },
  bluefish: { name: 'Bluefish', len: [10, 32], k: 0.00037, fight: 1.6, speed: 2.2, jumps: 0.3, top: 0.9, hours: 'day', trophy: 28, pack: true, teeth: 0.2, lives: { sea: 0.6 }, color: [0x2c5a78, 0x8fb4c4, 0xeef4f4], pattern: 'plain' },
  mackerel: { name: 'Atlantic mackerel', len: [8, 18], k: 0.00036, fight: 1.7, speed: 2.0, jumps: 0, top: 0.6, hours: 'day', trophy: 16, pack: true, lives: { sea: 0.9 }, color: [0x1d7f86, 0xb8d4d4, 0xf6faf8], pattern: 'mack' },
  seabass: { name: 'Black sea bass', len: [7, 22], k: 0.0005, fight: 1.3, speed: 1.1, jumps: 0, top: 0.1, hours: 'day', trophy: 19, from: 2, lives: { sea: 0.6 }, color: [0x1c2430, 0x4a5a6c, 0x9fb0c0], pattern: 'scales' },
  scup: { name: 'Scup', len: [5, 16], k: 0.00062, fight: 1.6, speed: 1.0, jumps: 0, top: 0, hours: 'day', trophy: 14, lives: { sea: 0.9 }, color: [0x7a8a98, 0xc8ccd4, 0xf2f2f0], pattern: 'bars' },
  fluke: { name: 'Fluke', len: [10, 28], k: 0.00038, fight: 1.2, speed: 1.3, jumps: 0, top: 0, hours: 'day', trophy: 24, from: 1.2, lives: { sea: 0.5 }, color: [0x5a4426, 0x8a6c3e, 0xf0ece0], pattern: 'spots' },
};
// ---- Fish of some islands only (Finn, 2026-12-28: "more birds and fish if it makes sense"). Every island had New England's fourteen in its fresh water and the same six in its sea, Loch Ring and Braze Peak too. These live on
// the islands (`isles`) whose country they are really from, beside the rest, and are counted on a line of their own in the Book, so a finished list stays finished. run: the months (from March) they are in, coming up
// from the sea or in to spawn; the rest of the year there are none. temp and ice: as LIKES_TEMP and WINTER below. bites: what they take, as a lure's `likes`. The islands, sizes and trophies follow the state and
// national guides; bite rates and how they fight are guesses, set against the fish above. ----
const SOME = {
  laketrout: { isles: ['bridges', 'wheelhouse', 'paradise', 'homespoke'], name: 'Lake trout', len: [14, 38], k: 0.00037, fight: 1.2, speed: 1.4, jumps: 0, top: 0.1, hours: 'day', trophy: 30, from: 2, lives: { lake: 0.7, quarry: 0.4 }, color: [0x3a4a48, 0x7c8a80, 0xe8e4d4], pattern: 'pale', temp: [6, 12], ice: 1.3,
    bites: { dardevle: 1, jig: 1, shiners: 0.9, tin: 0.8, clouser: 0.8, mepps: 0.4, woolly: 0.5, worm: 0.2 } },
  salmon: { isles: ['highland', 'bridges'], name: 'Atlantic salmon', len: [18, 40], k: 0.00036, fight: 1.6, speed: 2.4, jumps: 0.8, top: 0.7, hours: 'dusk', trophy: 32, run: [3, 7], lives: { river: 0.7, lake: 0.25 }, color: [0x3a4c5a, 0xb8c2c8, 0xf6f6f2], pattern: 'flecks', temp: [8, 16], ice: 0.3,
    bites: { woolly: 1, deceiver: 0.8, clouser: 0.8, dardevle: 0.7, mepps: 0.7, caddis: 0.5, adams: 0.4, tin: 0.5, worm: 0.3 } },
  char: { isles: ['highland', 'wheelhouse'], name: 'Arctic char', len: [8, 24], k: 0.00039, fight: 1.6, speed: 1.6, jumps: 0.2, top: 0.4, hours: 'dusk', trophy: 19, lives: { lake: 0.9, pond: 0.7, quarry: 0.5 }, color: [0x2c4a4c, 0x6a8a80, 0xe85a26], pattern: 'pale', temp: [4, 12], ice: 1.4,
    bites: { jig: 0.8, mepps: 0.8, beetlespin: 0.7, dardevle: 0.6, pheasant: 0.9, woolly: 0.8, clouser: 0.6, adams: 0.6, worm: 0.7, shiners: 0.5 } },
  pike: { isles: ['highland', 'strade', 'wheelhouse', 'driftless'], name: 'Northern pike', len: [18, 44], k: 0.00025, fight: 1.4, speed: 2.4, jumps: 0.15, top: 0.6, hours: 'day', trophy: 36, lives: { lake: 0.6, pond: 0.5, marsh: 0.8, river: 0.25 }, color: [0x35482a, 0x74884a, 0xece8d0], pattern: 'pike', temp: [10, 20], ice: 1.2,
    bites: { dardevle: 1, shiners: 1, rapala: 0.8, frog: 0.6, beetlespin: 0.3, clouser: 0.8, deceiver: 0.9, mepps: 0.5, woolly: 0.4, tin: 0.6, jig: 0.5 } },
  walleye: { isles: ['driftless', 'wheelhouse', 'highflange'], name: 'Walleye', len: [10, 30], k: 0.00036, fight: 1.2, speed: 1.3, jumps: 0, top: 0.1, hours: 'dark', trophy: 25, lives: { river: 0.6, lake: 0.7, pond: 0.4 }, color: [0x4a4420, 0xa8964a, 0xf4f0dc], pattern: 'saddles', temp: [13, 21], ice: 1.3,
    bites: { jig: 1, shiners: 1, bucktail: 0.9, worm: 0.8, rapala: 0.6, beetlespin: 0.6, clouser: 0.9, woolly: 0.6, mepps: 0.5 } },
  catfish: { isles: ['driftless', 'fourwinds', 'harvard'], name: 'Channel catfish', len: [11, 34], k: 0.00039, fight: 1.5, speed: 1.2, jumps: 0, top: 0, hours: 'night', trophy: 28, lives: { river: 0.7, lake: 0.4, pond: 0.4 }, color: [0x4a5058, 0x8a929a, 0xeeeee8], pattern: 'dots', temp: [21, 29], ice: 0.1,
    bites: { worm: 0.9, clam: 0.9, shiners: 0.8, trickworm: 0.2, jig: 0.2, woolly: 0.2 } },
  cutthroat: { isles: ['paradise', 'redwood'], name: 'Cutthroat trout', len: [6, 21], k: 0.0004, fight: 1.5, speed: 1.6, jumps: 0.3, top: 0.8, hours: 'day', trophy: 18, lives: { brook: 0.35, river: 0.6, lake: 0.6, pond: 0.3 }, color: [0x5a5a30, 0xc8a45a, 0xf0dcb0], pattern: 'cutt', temp: [9, 16], ice: 1,
    bites: { adams: 0.8, caddis: 0.8, pheasant: 1, woolly: 0.8, mepps: 0.9, worm: 0.7, jig: 0.6, foamspider: 0.6 } },
  coho: { isles: ['redwood'], name: 'Coho salmon', len: [17, 33], k: 0.0004, fight: 1.6, speed: 2.3, jumps: 0.7, top: 0.4, hours: 'day', trophy: 29, run: [6, 10], lives: { river: 0.9, brook: 0.4 }, color: [0x2c4a44, 0xc03a34, 0x6a5a50], pattern: 'flecks', temp: [8, 15], ice: 0.3,
    bites: { mepps: 1, dardevle: 0.8, tin: 0.8, woolly: 0.8, clouser: 0.9, deceiver: 0.6, worm: 0.3 } },
  shad: { isles: ['harvard', 'ridgegap', 'fourwinds'], name: 'American shad', len: [13, 26], k: 0.00039, fight: 1.6, speed: 2.0, jumps: 0.6, top: 0.2, hours: 'dusk', trophy: 23, run: [1, 3], lives: { river: 1, lake: 0.6 }, color: [0x3f6f78, 0xccd6da, 0xfafafa], pattern: 'shoulder', temp: [12, 20], ice: 0,
    bites: { beetlespin: 1, jig: 0.9, clouser: 0.8, woolly: 0.6, mepps: 0.4, pheasant: 0.4 } },
  burbot: { isles: ['bridges', 'wheelhouse', 'paradise', 'driftless'], name: 'Burbot', len: [11, 32], k: 0.00026, fight: 0.9, speed: 0.8, jumps: 0, top: 0, hours: 'night', trophy: 26, lives: { lake: 0.6, river: 0.3, quarry: 0.4 }, color: [0x3a3420, 0x7a6a3a, 0xe4d8b0], pattern: 'spots', temp: [1, 7], ice: 2,
    bites: { shiners: 1, worm: 0.7, jig: 0.9, trickworm: 0.2 } },
  peacock: { isles: ['volcano', 'fattire'], name: 'Peacock bass', len: [9, 24], k: 0.00055, fight: 2.0, speed: 2.1, jumps: 0.6, top: 1, hours: 'day', trophy: 19, lives: { lake: 0.8, pond: 0.8 }, color: [0x4a6a2a, 0xd8b83a, 0xf0a040], pattern: 'peacock', temp: [22, 30], ice: 0,
    bites: { rapala: 1, hulapopper: 0.9, clouser: 1, shiners: 1, mepps: 0.6, deceiver: 0.8, frog: 0.4, dardevle: 0.5 } },
  // The sea's.
  tautog: { isles: ['tutorial', 'fellsisland', 'harvard', 'highflange'], name: 'Tautog', len: [9, 25], k: 0.00064, fight: 1.8, speed: 1.1, jumps: 0, top: 0, hours: 'day', trophy: 21, lives: { sea: 0.55 }, color: [0x26261f, 0x4c4a3e, 0x9a9686], pattern: 'mottle', temp: [9, 18], ice: 0.5,
    bites: { clam: 0.9, bucktail: 0.7, jig: 0.3, worm: 0.5, tin: 0.2 } },
  pollack: { isles: ['highland'], name: 'Pollack', len: [12, 34], k: 0.00036, fight: 1.6, speed: 1.8, jumps: 0, top: 0.4, hours: 'dark', trophy: 28, from: 1.2, lives: { sea: 0.5 }, color: [0x4a4a26, 0xb09a4a, 0xf2ecd8], pattern: 'plain', temp: [7, 15], ice: 0.8,
    bites: { eel: 1, bucktail: 0.5, tin: 0.7, clouser: 0.8, deceiver: 0.8, jig: 0.6, shiners: 0.5, pencil: 0.7 } },
  bream: { isles: ['strade'], name: 'Gilthead bream', len: [8, 25], k: 0.00056, fight: 1.8, speed: 1.6, jumps: 0, top: 0, hours: 'dusk', trophy: 20, lives: { sea: 0.6 }, color: [0x6a7880, 0xc8d0d4, 0xfafaf6], pattern: 'gilt', temp: [14, 24], ice: 0.3,
    bites: { clam: 0.5, worm: 0.7, bucktail: 0.4, clouser: 0.4, jig: 0.2, tin: 0.3, pencil: 0.2 } },
  surfperch: { isles: ['redwood', 'dropout'], name: 'Redtail surfperch', len: [6, 16], k: 0.00062, fight: 1.4, speed: 1.2, jumps: 0, top: 0, hours: 'day', trophy: 14, pack: true, lives: { sea: 0.6 }, color: [0x7a8a86, 0xd0d6ce, 0xf6f2ec], pattern: 'redfins', temp: [9, 17], ice: 0.6,
    bites: { clam: 0.5, worm: 0.7, clouser: 0.6, beetlespin: 0.6, jig: 0.3, bucktail: 0.3, tin: 0.3 } },
  bonefish: { isles: ['fattire', 'volcano'], name: 'Bonefish', len: [12, 30], k: 0.00036, fight: 2.2, speed: 3.0, jumps: 0, top: 0, hours: 'day', trophy: 26, lives: { sea: 0.7 }, color: [0x6a8478, 0xdce4e2, 0xffffff], pattern: 'plain', temp: [21, 29], ice: 0,
    bites: { clouser: 1, bucktail: 0.4, clam: 0.4, jig: 0.3, woolly: 0.5, deceiver: 0.3, tin: 0.3 } },
  trevally: { isles: ['volcano', 'fattire'], name: 'Bluefin trevally', len: [10, 34], k: 0.00054, fight: 2.1, speed: 2.7, jumps: 0, top: 0.9, hours: 'dusk', trophy: 28, pack: true, lives: { sea: 0.7 }, color: [0x2468b0, 0x66b4cc, 0xe8f0e8], pattern: 'dots', temp: [21, 29], ice: 0,
    bites: { pencil: 1, tin: 1, deceiver: 1, rapala: 0.6, shiners: 0.6, bucktail: 0.3, clouser: 0.6, eel: 0.7 } },
};
export const EVERYWHERE = Object.keys(FISH), SOME_IDS = Object.keys(SOME);          // the twenty on every island, and those that aren't
// here: whether it lives on this island. One that doesn't is still known (a friend's catch, the Book), and lives in none of this island's water.
for (const [id, { bites, ...f }] of Object.entries(SOME)) {
  FISH[id] = { ...f, here: f.isles.includes(MAP_ID), lives: f.isles.includes(MAP_ID) ? f.lives : {} };
  for (const l in LURES) LURES[l].likes[id] = bites[l] ?? 0;
}
// Whether a fish is in, for the month: all year, but for one that has a run.
export const isIn = (f, month) => !f.run || month == null || (m => f.run[0] <= f.run[1] ? m >= f.run[0] && m <= f.run[1] : m >= f.run[0] || m <= f.run[1])(((Math.floor(month) % 12) + 12) % 12);
export const weightOf = (id, inches) => FISH[id].k * inches ** 3;
export const sayLen = inches => `${Math.floor(inches)}${inches % 1 >= 0.5 ? '½' : ''}"`;
export const sayWeight = lb => lb < 1 ? `${Math.max(1, Math.round(lb * 16))} oz` : `${Math.floor(lb)} lb${Math.round(lb % 1 * 16) ? ` ${Math.round(lb % 1 * 16)} oz` : ''}`;

// ---- The water: what kind each body is. Streams come as many short pieces with the same name. ----
// brook: small cold stream; river: a bigger stream; pond; lake (and the reservoirs); marsh; quarry (deep, clear, steep).
export function kindOf(name = '', width = 30) {
  if (/marsh/i.test(name)) return 'marsh';
  if (/quarry|blue hole/i.test(name)) return 'quarry';
  if (/river|branch/i.test(name) || (/creek|brook|outlet|stream/i.test(name) && width > 9)) return 'river';
  if (/creek|brook|outlet|stream/i.test(name) || width < 9) return 'brook';
  if (/reservoir|lake/i.test(name) || width > 70) return 'lake';
  return 'pond';
}
// Salt water: a sea, a bay or a sound, by its name or just by its size. Boats, swimming and the shore's plants still ask for its `kind`, a
// lake's, as they were placed by it; what bites asks for `fish`, which is 'sea' (2026-12-28: until then the Pacific held largemouth bass).
export const isSea = b => b.area > 4e5 || /\b(bay|sea|sound|ocean)\b/i.test(b.name);
// How deep the water gets, and how fast it deepens from the bank (m of depth per m out), by kind; and its current.
export const WATER = {
  brook: { deep: 0.7, shelf: 0.35, flow: 0.55, name: 'brook' }, river: { deep: 1.8, shelf: 0.3, flow: 0.4, name: 'river' },
  pond: { deep: 3.5, shelf: 0.2, flow: 0, name: 'pond' }, lake: { deep: 9, shelf: 0.12, flow: 0, name: 'lake' },
  sea: { deep: 12, shelf: 0.14, flow: 0, name: 'sea' },
  marsh: { deep: 1.1, shelf: 0.15, flow: 0, weedy: true, name: 'marsh' }, quarry: { deep: 14, shelf: 1.2, flow: 0, name: 'quarry' },
};
export const depthAt = (kind, fromBank) => Math.min(WATER[kind].deep, 0.25 + fromBank * WATER[kind].shelf);

// ---- When fish feed. h: the hour (0-24). Dawn and dusk are best for most; bullhead feed at night. ----
export function hourFactor(hours, h) {
  const dawn = Math.exp(-((h - 6.5) ** 2) / 3), dusk = Math.exp(-((h - 19.5) ** 2) / 3), night = h < 5 || h > 21 ? 1 : 0;
  if (hours === 'night') return 0.35 + 1.4 * night + 0.6 * dusk;
  if (hours === 'dark') return 0.45 + 1.15 * (dawn + dusk) + 0.75 * night;        // both ends of the day, and on through the night
  if (hours === 'dusk') return 0.6 + 1.1 * (dawn + dusk) - 0.3 * night;
  return 0.85 + 0.5 * (dawn + dusk) - 0.45 * night;
}

// ---- The tide, for the sea's fish: high at 1 and 1 o'clock and low at 7 and 7, as main.js moves the water on the islands where you can see it.
// 1 at high water, 0 at low. They feed when it is up, round the two hours either side of high, and slack off at dead low. ----
export const tideAt = hour => 0.5 + 0.5 * Math.cos(2 * Math.PI * (hour - 1) / 12);
export const tideFactor = tide => tide == null ? 1 : 0.8 + 0.5 * tide;
export const tideWord = hour => { const t = tideAt(hour), up = Math.sin(2 * Math.PI * (hour - 1) / 12) < 0; return t > 0.85 ? 'high tide: they\'re in close' : t < 0.15 ? 'dead low tide: slow, till it turns' : up ? 'the tide\'s coming in, and the fish with it' : 'the tide\'s going out'; };

// How well a lure is being fished right now. v: how fast it is moving through the water (m/s); twitched: seconds since
// the last twitch; flow: the current (a dry fly or nymph drifts best at the current's own speed: no drag).
export function presentation(lure, v, { flow = 0, twitched = 9, settled = 9, ice = false } = {}) {
  const L = LURES[lure], how = ice ? (L.bait ? 'still' : 'jig') : L.how;   // through the ice: bait sits, anything else is jigged
  // A jig takes most fish as it flutters back down after a lift, and some just hanging there.
  if (how === 'jig') return v < 0.12 ? (twitched < 2.5 ? 1.5 : 0.35) : 0.25;
  if (how === 'still') return v < 0.12 ? Math.min(1, 0.35 + settled / 3) : v < 0.4 ? 0.3 : 0.05;
  if (how === 'drift') return flow > 0 ? Math.exp(-(((v - flow) / 0.25) ** 2)) : v < 0.1 ? 0.55 : Math.exp(-((v / 0.3) ** 2)) * 0.5;
  if (L.how === 'twitch') return (v < 0.05 ? 0.45 : Math.exp(-(((v - L.speed) / 0.45) ** 2))) * (twitched < 1.2 ? 1.6 : 0.8);
  if (L.how === 'strip') return v < 0.05 ? 0.15 : Math.exp(-(((v - L.speed) / 0.35) ** 2)) * (twitched < 0.8 ? 1.25 : 1);
  return v < 0.05 ? 0.15 : Math.exp(-(((v - L.speed) / 0.4) ** 2));
}
// ---- Each lure's day (Finn, 2026-12-28, of a drawn review of the fishing: "The fishing update seems really good. I like everything that I saw in that note"; it had counted, over 288 waters,
// months and hours, that ten of the sixteen fresh water lures were never the best one to have on). Each of those now has a time or a place that is its own, and there it gets `gain` times the bites; anywhere
// else it fishes as it always has. on: { kind, hour, month (from March), ice, rain, hatch, near: the cover it is lying by }. say: told in the tackle shop, and as you fish it when it is its day. check.mjs fishes
// every lure through everything and wants each to win somewhere. The gains are guesses, set so that each just comes out on top.
const early = h => h < 7, late = h => h >= 18, dim = h => early(h) || late(h), warm = m => m != null && m >= 2.5 && m < 6.5, still = k => k === 'pond' || k === 'lake' || k === 'quarry' || k === 'marsh';
export const DAYS = {
  rapala:     { say: 'Its day: rain on the water', gain: 2.9, on: c => c.rain > 0 && !c.ice && still(c.kind) },
  trickworm:  { say: 'Its day: the middle of a hot day, sunk deep', gain: 3.8, on: c => warm(c.month) && c.hour >= 10 && c.hour < 16 && !c.rain && still(c.kind) },
  dardevle:   { say: 'Its day: the cold end of autumn', gain: 2.6, on: c => c.month >= 7.5 && c.month < 10 && !c.ice && !c.rain && c.kind !== 'sea' },
  frog:       { say: 'Its day: any day, over lily pads or weeds', gain: 4.5, on: c => (c.near === 'pads' || c.near === 'weeds') && !c.ice && still(c.kind) },
  hulapopper: { say: 'Its day: warm evenings and first light', gain: 4.6, on: c => warm(c.month) && dim(c.hour) && !c.rain && still(c.kind) },
  beetlespin: { say: 'Its day: spring, when the crappie and perch come in close', gain: 2.3, on: c => c.month >= 1 && c.month < 2.5 && !c.rain && !c.ice && c.kind !== 'sea' },
  shiners:    { say: 'Its day: the first weeks of spring, for hungry pickerel', gain: 2, on: c => c.month != null && c.month < 1.2 && !c.ice && !c.rain && still(c.kind) },
  bucktail:   { say: 'Its day: any day, hopped along beside sunken rocks', gain: 1.9, on: c => c.kind === 'sea' && c.near === 'rock' },
  pencil:     { say: 'Its day: first light and dusk', gain: 2.6, on: c => c.kind === 'sea' && dim(c.hour) && c.hour < 21 },
  adams:      { say: 'Its day: a spring hatch', gain: 1.2, on: c => c.hatch > 0 && (c.month ?? 0) < 3 && !c.ice },
  caddis:     { say: 'Its day: a summer hatch', gain: 1.15, on: c => c.hatch > 0 && c.month >= 3 && !c.ice },
  foamspider: { say: 'Its day: summer afternoons, for the sunfish', gain: 2, on: c => warm(c.month) && c.hour >= 9 && c.hour < 18 && !c.rain && still(c.kind) },
  clouser:    { say: 'Its day: cold, clear water, before the leaves and after them', gain: 2, on: c => c.month != null && (c.month < 1.5 || c.month >= 8) && !c.ice && still(c.kind) },
};
for (const id in DAYS) LURES[id].note += `. ${DAYS[id].say}`;
export const ownDay = (lure, c) => DAYS[lure]?.on({ hour: 12.5, month: null, rain: 0, hatch: 0, ice: false, near: null, ...c }) ? DAYS[lure] : null;
// What would bite here, and how often: a list of [fish, bites per second], for this water, lure, depth, hour and weather.
export const BASE = 0.015;                        // bites a second with everything right for a fish that is everywhere
// Under the ice: how much each fish still feeds in the cold. Perch, pickerel, crappie and trout keep at it; the bass
// and the sunfish slow right down; carp and bullhead sit on the bottom.
export const WINTER = { perch: 1.3, pickerel: 1.2, crappie: 1.1, brook: 1, rainbow: 1, brown: 0.8, bluegill: 0.7, pumpkinseed: 0.5, fallfish: 0.4, rockbass: 0.3, largemouth: 0.3, smallmouth: 0.15, bullhead: 0.1, carp: 0.05,
  fluke: 0.9, seabass: 0.9, mackerel: 0.8, striper: 0.5, scup: 0.4, bluefish: 0.05 };
// ---- The time of year: the water's temperature and what each fish makes of it. Surface temperatures for a New England pond
// by month (from March), °C; a stream runs cooler in summer (springs and shade). Each fish feeds best in its own band
// (the state guides' preferred temperatures): trout in cold water, so spring and autumn, and in high summer only at
// the ends of the day; the bass, sunfish, bullhead and carp in warm water, so June to September. ----
// (Another island's climate can have its own: climate.js.)
export const WATER_TEMP = [4, 9, 15, 20, 24, 23, 19, 13, 7, 3, 1, 1];
export const tempOf = (kind, month, water = CLIMATE.water ?? WATER_TEMP) => { const t = water[((Math.floor(month) % 12) + 12) % 12]; 
  // The sea warms and cools half as much as a pond.
  if (kind === 'sea') return t + (water.reduce((s, q) => s + q, 0) / 12 - t) * 0.5;
  return WATER[kind]?.flow && t > 14 ? t - (t - 14) * 0.4 : t; };
export const LIKES_TEMP = { bluegill: [20, 27], pumpkinseed: [19, 26], perch: [15, 22], crappie: [15, 23], rockbass: [18, 25], largemouth: [20, 28], smallmouth: [18, 24],
  pickerel: [12, 24], bullhead: [18, 28], carp: [19, 28], fallfish: [13, 22], brook: [9, 16], brown: [11, 19], rainbow: [11, 18],
  striper: [9, 18], bluefish: [14, 24], mackerel: [7, 16], seabass: [10, 20], scup: [13, 22], fluke: [11, 20] };
for (const id in SOME) { WINTER[id] = SOME[id].ice; LIKES_TEMP[id] = SOME[id].temp; }
export function seasonFactor(id, kind, month, water) {
  if (month == null) return 1;
  const t = tempOf(kind, month, water), [lo, hi] = LIKES_TEMP[id], off = t < lo ? lo - t : t > hi ? t - hi : 0;
  return 0.35 + 0.9 * Math.exp(-((off / 4) ** 2));   // 1.25 in its band, down to about a third far outside it
}
// What a fish of the water makes of the season, in words, for the start of a day out and the anglers' tips.
export function seasonWord(kind, month) {
  const t = tempOf(kind, month);
  if (kind === 'sea') return t < 9 ? 'cold water: mackerel, if anything' : t < 14 ? 'cool water: the stripers are running' : t < 18 ? 'warm water: everything\'s in, blues and all' : 'high summer: blues by day, stripers after dark';
  return t < 8 ? 'cold water: slow fishing, the trout and perch first' : t < 14 ? 'cool water: the trout are on' : t < 19 ? 'the water\'s warming: everything\'s feeding' : t < 23 ? 'warm water: bass and sunfish weather' : 'high summer: fish the ends of the day';
}

// ---- Hatches: on a warm enough day bugs come off the water (mayflies, caddis), the trout and sunfish come up to them, and a
// dry fly is what they want. How likely one is, 0..1, by the water, the month (from March) and the hour; angling.js rolls for one
// now and then and keeps it a few minutes. Spring's mayflies hatch in the early afternoon, summer's bugs at dusk. ----
export const HATCHES = [
  { name: 'Hendrickson mayflies', months: [1.3, 2.6], hours: [12.5, 16], look: 0x9a8a6a },
  { name: 'caddis', months: [2, 5.5], hours: [18, 21.5], look: 0x8a6a3a },
  { name: 'sulphur mayflies', months: [3, 4.6], hours: [19, 21], look: 0xe8d070 },
  { name: 'tiny Trico spinners', months: [4.8, 6.8], hours: [7, 10.5], look: 0xe8e8e8 },
];
export function hatchOdds(kind, month, hour) {
  if (month == null) return 0;
  const water = { brook: 1, river: 1, pond: 0.7, lake: 0.5, marsh: 0.6, quarry: 0.25, sea: 0 }[kind] ?? 0.5;
  let best = null, odds = 0;
  for (const h of HATCHES) {
    const inM = month >= h.months[0] && month <= h.months[1], inH = hour >= h.hours[0] - 0.75 && hour <= h.hours[1] + 0.75;
    if (!inM || !inH) continue;
    const mid = Math.min(1, Math.min(hour - h.hours[0] + 0.75, h.hours[1] + 0.75 - hour) / 1.2);
    if (mid > odds) { odds = mid; best = h; }
  }
  return best ? { odds: odds * water, hatch: best } : { odds: 0, hatch: null };
}
// How a hatch changes what bites: a fly on top is what they want (the fish that look up), anything else less.
export const isDry = lure => LURES[lure].on !== 'spin' && LURES[lure].at === 'top';
export function hatchFactor(id, lure, hatch) {
  if (!hatch) return 1;
  const f = FISH[id];
  if (f.top < 0.55) return 1;
  return isDry(lure) ? 1 + 2.2 * hatch * f.top : LURES[lure].at === 'top' ? 1 + 0.6 * hatch : 1 - 0.45 * hatch;
}

export function biters({ kind, lure, depth, how = 1, hour = 12.5, rain = 0, spooked = 0, ice = false, month = null, hatch = 0, tide = null, near = null }) {
  const L = LURES[lure], W = WATER[kind], day = ownDay(lure, { kind, hour, rain, ice, month, hatch, near })?.gain ?? 1;
  return Object.entries(FISH).map(([id, f]) => {
    const n = f.lives[kind] ?? 0;
    if (!n || !isIn(f, month)) return [id, 0];
    let like = L.likes[id] ?? L.likes.all ?? 0;
    if (ice) like *= (L.at === 'top' && !L.bait ? 0 : 1) * (WINTER[id] ?? 0.3);   // nothing floats under the ice; the cold slows most fish
    else if (L.at === 'top') like *= f.top;               // something on the surface: only fish that look up
    if (L.at === 'deep' && f.top > 0.85) like *= 0.8;
    if (depth < 0.6 && (f.len[1] > 18)) like *= 0.5;      // big fish keep off the shallows
    if (depth < f.from) like *= 0.35;
    if (L.night && !ice) like *= hour < 5 || hour > 20 ? 1.6 : hour < 6.5 || hour > 18.5 ? 0.9 : 0.25;
    // Big lures put the small fish off; tiny ones get past the big fish.
    like *= 1 - Math.max(0, L.big - 0.35) * (f.len[1] < 12 ? 1.4 : 0);
    return [id, BASE * n * like * day * how * hourFactor(f.hours, hour) * (1 + 0.4 * rain) * (W.weedy ? 1.1 : 1) * (1 - spooked) * (ice ? 1 : seasonFactor(id, kind, month)) * hatchFactor(id, lure, hatch) * (kind === 'sea' ? tideFactor(tide) : 1)];
  }).filter(([, r]) => r > 0);
}
// Which fish and how long, from a roll. big: the lure's size, which tips it toward the bigger end.
export function pickFish(list, lure, rnd, bigger = 0) {
  const total = list.reduce((s, [, r]) => s + r, 0);
  let u = rnd() * total, id = list[0][0];
  for (const [f, r] of list) { if ((u -= r) <= 0) { id = f; break; } }
  const f = FISH[id], big = Math.min(1, LURES[lure].big + bigger), shape = 2.4 - 1.4 * big;   // bigger: cover holds the bigger fish
  const inches = f.len[0] + (f.len[1] - f.len[0]) * rnd() ** shape;
  return { id, inches: Math.round(inches * 4) / 4, lb: weightOf(id, inches) };
}

// ---- The take: what the hook-set button has to catch. Returns { nibbles: [times], window: [from, to] } in seconds
// from the first sign. A worm: a few nibbles, then the bobber goes under. Anything else: the hit, or the rise, and it is on.
// The prompt to set the hook (angling.js) is up for exactly the window, and a press before it does nothing (Finn,
// 2026-12-21: "The timing on fishing is brutal ... Just have square come up and you can press square"). Let go by, a lure
// being reeled hooks the fish by itself now and then (`self`). ----
export const HOOK_TIME = 2.5;
export function take(lure, id, rnd, ice = false) {
  const L = LURES[lure];
  if (L.how === 'still' && L.bait) {
    const n = Math.floor(rnd() * 3), nibbles = Array.from({ length: n }, (_, i) => 0.4 + i * (0.5 + rnd() * 0.6));
    const under = (nibbles.at(-1) ?? 0) + 0.7 + rnd() * 0.8;
    return { nibbles, under, window: [under, under + HOOK_TIME], self: 0 };
  }
  const self = ice ? 0.15 : L.at === 'top' ? 0.05 : L.how === 'still' ? 0.1 : L.how === 'drift' ? 0.05 : 0.35;
  return { nibbles: [], under: 0, window: [0, HOOK_TIME], self, rise: !ice && L.at === 'top' };
}

// ---- The fight. Tension is the line's pull as a part of what it holds: over 1 for a quarter second and it parts.
// The fish runs (pulling hard, away and to one side), then rests. Reeling while it rests gains line; reeling into a
// run piles on tension, but the reel's drag slips and gives line at 0.7 of the line's strength, so the line only parts
// on the head-shakes and jumps on top of that. A tenkara rod has no drag: its fixed line stops a fish dead, and only
// the soft rod saves it. Leaning the rod against the way the fish swims turns it and tires it twice as fast. With no
// pull at all for two seconds, the hook falls out; reeling through a jump (instead of bowing to the fish) often throws
// it. Landed when it is to hand (two metres out).
export const DRAGS = [0.5, 0.6, 0.7, 0.8, 0.9];          // the drag's settings, as a part of what the line holds (0.7 as it always was)
// sure: the first fish of all, which can't be lost: long runs and longer rests, so there is time to read what to do, and
// the line never parts, the hook never falls out, it takes little line and tires three times as fast.
export function createFight(fish, rod, out, rnd, { drag = 0.7, sure = false } = {}) {
  const f = FISH[fish.id], R = RODS[rod], max = R.kind === 'tenkara' ? R.reach + 0.5 : Infinity;
  const pull = Math.max(0.35, fish.lb * f.fight * 1.3) + 0.25;   // lb, flat out on a run, fresh
  const s = { d: Math.min(out, max - 0.5), stamina: 1, run: 0, rest: 0.6 + rnd() * 0.8, side: 0, tension: 0.3, over: 0, slack: 0, jump: 0, jumped: 0, t: 0, shake: 0, giving: false, end: null, dragAt: drag };
  const fishSpeed = () => f.speed * (0.35 + 0.65 * s.stamina) * Math.min(1.5, 0.3 + fish.lb * 0.5);
  s.step = (dt, { reel = false, lean = 0 } = {}) => {
    const ev = [];
    if (s.end) return ev;
    s.t += dt;
    // The fish: runs and rests, tiring.
    if (s.run > 0) {
      s.run -= dt;
      if (s.run <= 0) {
        s.rest = (sure ? 2 : 0.8) + rnd() * 1.6 * (0.5 + s.stamina);
        if (rnd() < f.jumps * (0.4 + 0.6 * s.stamina)) { s.jump = 0.8; s.jumped++; ev.push({ type: 'jump' }); }
      }
    } else if ((s.rest -= dt) <= 0) {
      s.run = sure ? 1.3 + rnd() * 0.7 : (0.8 + rnd() * 2.2) * (0.3 + 0.7 * s.stamina);
      s.side = rnd() < 0.5 ? -1 : 1;                 // which way it swims, as you look: +1 right, -1 left (lean is the same way)
      ev.push({ type: 'run', side: s.side });
    }
    if (s.jump > 0) s.jump -= dt;
    const running = s.run > 0;
    // Pulls, in lb. The rod's bend is a spring: a soft rod soaks up the shakes.
    const shake = running ? (Math.sin(s.t * 23) * 0.5 + 0.5) * 0.35 * pull * (1.2 - R.soft) : 0;
    const against = running && lean * s.side < -0.3;                  // rod leaned the other way from the run
    const fishPull = (pull * (0.25 + 0.75 * s.stamina) * (running ? 1 : 0.3) + shake) * (against ? 0.85 : 1);
    const reelPull = reel ? R.line * 0.38 * (1.1 - 0.4 * R.soft) : 0;
    let T = fishPull + reelPull;
    const speed = fishSpeed() * (against ? 0.55 : 1);
    let dd = running ? speed * (reel ? 0.5 : 1) - (reel && fishPull < reelPull ? R.reel * (1 - fishPull / reelPull) : 0) : reel ? -R.reel : 0;
    const drag = R.kind === 'tenkara' ? Infinity : R.line * s.dragAt;
    s.giving = T > drag;
    if (s.giving) {                                   // the drag slips and gives line; reeling against it still loads the line
      T = drag + Math.min((fishPull - drag) * 0.5, R.line * 0.22) + reelPull * 0.8;
      dd = Math.max(dd, speed * 0.5);
    }
    if (s.d + dd * dt > max) { dd = 0; T += fishPull * (1 - 0.6 * R.soft); }             // tenkara: all the line is out
    if (sure && dd > 0) dd *= s.stamina > 0 ? 0.4 : 0;         // and worn out it takes none: however little you reel, it comes in (one in ten took over two minutes)
    s.d = Math.max(0, s.d + dd * dt);
    if (sure) s.d = Math.min(s.d, out + 5);
    s.tension = T / R.line;
    // Tiring: the more the rod and line work on it, the faster; side pressure doubles it.
    s.stamina = Math.max(0, s.stamina - dt * (0.02 + 0.09 * Math.min(1.2, T / pull)) * (against ? 2 : 1) * (sure ? 3 : 1) / Math.max(0.6, Math.sqrt(fish.lb)));
    // Endings.
    if (sure) s.tension = Math.min(s.tension, 0.98);
    else if (s.tension > 1) { s.over += dt * (s.tension > 1.05 ? 1.6 : 1); if (s.over > 0.25) { s.end = 'snapped'; ev.push({ type: 'snapped' }); } } else s.over = Math.max(0, s.over - dt * 2);
    if (T < 0.12 && !running && !sure) {   // under two ounces of pull: slack
      s.slack += dt; if (s.slack > 2) { s.end = 'unhooked'; ev.push({ type: 'unhooked', why: 'slack' }); } } else s.slack = 0;
    if (s.jump > 0 && s.jump < 0.6 && reel && !s.jumpRoll && !sure) { s.jumpRoll = true; if (rnd() < 0.45) { s.end = 'unhooked'; ev.push({ type: 'unhooked', why: 'jump' }); } }
    if (s.jump <= 0) s.jumpRoll = false;
    if (s.d < 2) { s.end = 'landed'; ev.push({ type: 'landed' }); }
    return ev;
  };
  return s;
}

// ---- Learning (Finn, 2026-12-25: "on your first cast, like no matter what, you should catch a fish. Or like those first few ...
// should always bite. And then it walks you through how to reel the fish in"). Your first LESSONS fish bite a few seconds after any
// cast, whatever is tied on, and the first can't be lost (createFight's `sure`); angling.js shows each step as it comes.
// lessonFish: a middling one of what lives here, never too much for the rod. ----
export const LESSONS = 3, LESSON_WAIT = 2.5;
export function lessonFish(kind, list, rod, rnd) {
  const here = Object.entries(FISH).filter(([id, f]) => f.lives[kind] && !f.run && id !== 'carp'), able = list.filter(([id]) => id !== 'carp');
  const pool = able.length ? able : here.map(([id, f]) => [id, f.lives[kind]]);
  let u = rnd() * pool.reduce((s, [, r]) => s + r, 0), id = pool[0][0];
  for (const [f, r] of pool) if ((u -= r) <= 0) { id = f; break; }
  const f = FISH[id], most = Math.cbrt(RODS[rod].line * 0.25 / f.k);
  const inches = Math.round(Math.max(f.len[0], Math.min(most, f.len[0] + (f.len[1] - f.len[0]) * (0.35 + 0.2 * rnd()))) * 4) / 4;
  return { id, inches, lb: weightOf(id, inches) };
}

// ---- The book: a catch goes in the log. Pays a cap or two: 2 for a fish never caught before, 1 for beating your best
// of it, 3 for a trophy (first of each kind). Returns the caps and what to say. ----
export const LOG_KEEP = 12;
export function record(fishing, fish, where) {
  const f = FISH[fish.id], c = fishing.caught[fish.id] ??= { n: 0, best: 0, lb: 0, trophy: false };
  let caps = 0; const said = [];
  if (!c.n) { caps += 2; said.push(`first ${f.name.toLowerCase()}`); }
  else if (fish.inches > c.best) { caps += 1; said.push(`your best ${f.name.toLowerCase()} (was ${sayLen(c.best)})`); }
  if (fish.inches >= f.trophy && !c.trophy) { c.trophy = true; caps += 3; said.push('a trophy'); }
  if (fish.lunker && !fishing.lunkers.includes(fish.lunker)) { fishing.lunkers.push(fish.lunker); caps += 10; said.push(`${fish.lunker}, the fish everyone talks about`); }
  c.n++; fishing.total++;
  if (fish.inches > c.best) { c.best = fish.inches; c.lb = fish.lb; }
  fishing.log.unshift({ id: fish.id, inches: fish.inches, lb: Math.round(fish.lb * 100) / 100, where });
  fishing.log.length = Math.min(fishing.log.length, LOG_KEEP);
  return { caps, said };
}

// ---- Lunkers: on each map one fish everyone talks about, in its biggest water that holds the right fish: much
// bigger than the rest, and rare (one bite in forty of its kind there). ----
export const LUNKER_NAMES = ['Old Mossback', 'Big Bertha', 'the General', 'Old Silver'];
export const LUNKER_ODDS = 1 / 40;
export function lunkerFor(bodies, mapNo) {
  const order = ['striper', 'largemouth', 'brown', 'pickerel', 'smallmouth', 'rainbow'];
  const best = [...bodies].filter(b => b.name).sort((a, b) => b.area - a.area);
  for (const b of best) {
    const id = order.find(s => FISH[s].lives[b.fish] >= 0.5);
    if (id) return { id, body: b.name, name: LUNKER_NAMES[mapNo % LUNKER_NAMES.length], inches: FISH[id].len[1] * 1.12 };
  }
  return null;
}

// ---- The water, as fishing sees it: each named lake, pond or stream (streams come in pieces), its kind and level. ----
const area = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a / 2); };
const perimeter = p => { let s = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; s += Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]); } return s; };
const PIECES = world.WATERS.map((w, i) => {
  const p = w.p; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, cx = 0, cz = 0;
  for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); cx += p[k]; cz += p[k + 1]; }
  const n = p.length / 2, a = area(p);
  return { i, name: w.name || '', get y() { return w.y; }, p, box: [x0, x1, z0, z1], cx: cx / n, cz: cz / n, area: a, width: 2 * a / perimeter(p) };
});
// Each body: the pieces with one name (a nameless one on its own), its kind from its name and how wide it is.
export const BODIES = [];
for (const piece of PIECES) {
  let b = piece.name && BODIES.find(q => q.name === piece.name);
  if (!b) BODIES.push(b = { name: piece.name, pieces: [], area: 0, width: 0 });
  b.pieces.push(piece); b.area += piece.area; b.width = Math.max(b.width, piece.width);
  piece.body = b;
}
for (const b of BODIES) { b.kind = kindOf(b.name, b.width); b.fish = isSea(b) ? 'sea' : b.kind; }
// A stream piece's current: along its long axis, toward the next piece downhill (lower water).
for (const piece of PIECES) {
  if (!WATER[piece.body.kind].flow) continue;
  let sxx = 0, szz = 0, sxz = 0;
  for (let k = 0; k < piece.p.length; k += 2) { const dx = piece.p[k] - piece.cx, dz = piece.p[k + 1] - piece.cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  let fx = Math.cos(ang), fz = Math.sin(ang);
  // The nearest piece at another level says which way is downhill (a neighbour at the same level would say nothing:
  // the top piece of a stream and the next often share one, and the top one's current ran uphill).
  const next = piece.body.pieces.filter(q => q !== piece && q.y !== piece.y).sort((a, b) => Math.hypot(a.cx - piece.cx, a.cz - piece.cz) - Math.hypot(b.cx - piece.cx, b.cz - piece.cz))[0];
  if (next && (next.y < piece.y) !== ((next.cx - piece.cx) * fx + (next.cz - piece.cz) * fz > 0)) { fx = -fx; fz = -fz; }
  piece.flow = [fx, fz];
}
export const LUNKER = lunkerFor(BODIES, Object.keys(MAPS).indexOf(MAP_ID));
const inPoly = (p, x, z) => { let inside = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const xi = p[i], zi = p[i + 1], xj = p[j], zj = p[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; } return inside; };
export const pieceAt = (x, z) => PIECES.find(q => x >= q.box[0] && x <= q.box[1] && z >= q.box[2] && z <= q.box[3] && inPoly(q.p, x, z)) ?? null;
const wet = (x, z) => world.surfaceAt(x, z) === 'water';
const water = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice'; };   // frozen or not
// How far a point in the water is from the nearest bank, looking out to 40 m.
export function fromBank(x, z) {
  for (let r = 0.5; r < 40; r += r < 6 ? 0.5 : 1.5) for (let a = 0; a < 12; a++) if (!water(x + r * Math.cos(a * 0.5236), z + r * Math.sin(a * 0.5236))) return r;
  return 40;
}
// Where to stand to fish from here: the nearest water within reach, and the bank just short of it, facing out. You walk
// there from where you stand: down a bank only where it is walkable (no step down steeper than about 40 degrees), so on a
// cliff or a steep coast you stop at its edge rather than drop down the face; and only where your head is in the open
// (no ground within half a metre of the eyes, as it is under an overhang or against a steep face).
export const STEEP = 0.2;                          // the most a 0.25 m step may drop
export const HIGH = 6;                             // the highest a bank may stand over the water
export const headClear = (x, z) => {
  const eye = world.height(x, z) + 1.62;
  for (let r = 0.2; r <= 0.6; r += 0.2) for (let a = 0; a < 8; a++) if (world.height(x + r * Math.cos(a * 0.785), z + r * Math.sin(a * 0.785)) > eye - 0.1) return false;
  return true;
};
// Asked on the move, so each of the 32 ways is walked once, however many bits of water lie along it, and only as far as it goes: up on a
// bridge, water all round and a drop at its edge, a walk for each took a third of a second (Finn, 2026-12-30: "framerate lag on big spoke bridge").
export function bankNear(x, z, reach = 14) {
  const ways = [], h0 = world.height(x, z), shut0 = world.blocked(x, z);
  let open0 = null;                                // whether the head is clear where you stand
  for (let r = 1; r <= reach; r += 0.5) for (let a = 0; a < 32; a++) {
    const w = ways[a] ??= { dx: Math.sin(a / 32 * Math.PI * 2), dz: Math.cos(a / 32 * Math.PI * 2), hs: [h0], wets: [], stop: 0, edge: false }, { dx, dz, hs, wets } = w, wx = x + r * dx, wz = z + r * dz;
    if (w.edge && r - w.stop / 4 > 4.25) continue;   // over the edge, and the water too far out from it
    if (!wet(wx, wz)) continue;
    const piece = pieceAt(wx, wz);
    if (!piece) continue;
    // Walk out toward the water, a quarter metre at a time, as far as the first water, the top of a drop too steep to walk down, a trunk or a rock.
    if (!w.stop) for (let i = 1; ; i++) {
      const px = x + i / 4 * dx, pz = z + i / 4 * dz;
      if (wet(px, pz)) { w.stop = i; break; }
      const ph = world.height(px, pz);
      if (ph < hs[i - 1] - STEEP || world.blocked(px, pz)) { w.stop = i; w.edge = true; break; }
      hs[i] = ph;
    }
    // The last good place to stand: half a metre short of the water's edge, or the top of the drop.
    let i = w.stop - 1;
    for (; i > 0; i--) { const k = i / 4; if (k <= r - 0.6 || !(wets[i] ??= wet(x + k * dx + 0.6 * dx, z + k * dz + 0.6 * dz))) break; }
    const sx = i ? x + i / 4 * dx : x, sz = i ? z + i / 4 * dz : z;
    // From the top of a drop the water has to be just below: a few metres out and not far down.
    if (w.edge && Math.hypot(wx - sx, wz - sz) > 4) continue;
    if (hs[i] - piece.y > HIGH || (i ? false : shut0) || !(i ? headClear(sx, sz) : open0 ??= headClear(sx, sz))) continue;
    return { x: sx, z: sz, yaw: a / 32 * Math.PI * 2, piece, body: piece.body };
  }
  return null;
}

// Water a lure can go in: not the water under a quay, a dock or a bridge's boards (floors.js). The piece of water, or null.
// Where the tide comes in, the land under the boards is drawn well below low water (world.js height), so there the boards are what stands above the water itself: measured from that bed, the whole sea counted as a quay and no cast went in (2026-12-28).
const decked = (x, z) => { if (world.TIDE && wet(x, z)) { const q = pieceAt(x, z); if (q && world.WATERS[q.i].tidal) return world.height(x, z) > q.y + 0.05; } return world.height(x, z) - world.height(x, z, false) > 0.05; };
export const castable = (x, z) => (wet(x, z) && !decked(x, z) ? pieceAt(x, z) : null);
// Where to stand and face, from the bank bankNear found. It looks at the nearest water, which at the corner of a quay can be two metres
// of it with the shore behind: every cast landed on the bank (Finn, 2026-12-25, Homespoke's harbor: "it's really hard to catch fish by
// that pier"). With little water that way and more another, turn to the most there is, and step out to the edge.
const OUT = 6;                                     // m: how far off the water may start
export function openWater(spot, yaw, reach) {
  const dx = Math.sin(yaw), dz = Math.cos(yaw); let n = 0;
  for (let d = 1; d <= reach; d++) { if (castable(spot.x + dx * d, spot.z + dz * d)) n++; else if (n || d > OUT) break; }
  return n;
}
export function faceWater(spot, reach) {
  const wide = yaw => (openWater(spot, yaw - 0.3, reach) + openWater(spot, yaw, reach) + openWater(spot, yaw + 0.3, reach)) / 3;   // room either side too, so that you look at water and not along the shore
  const now = Math.min(openWater(spot, spot.yaw, reach), wide(spot.yaw));
  let best = null, most = 0;
  for (let i = 0; i < 48; i++) {
    const t = (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 48 * Math.PI * 2, n = wide(spot.yaw + t), score = n - Math.abs(t) * 0.8;
    if (score > most) { most = score; best = { yaw: spot.yaw + t, n }; }
  }
  if (!best || now >= Math.min(14, best.n * 0.85)) return spot;
  const dx = Math.sin(best.yaw), dz = Math.cos(best.yaw); let { x, z } = spot, h = world.height(x, z), piece = null;
  for (let k = 0.25; k <= OUT + 1; k += 0.25) {
    const px = spot.x + k * dx, pz = spot.z + k * dz;
    if ((piece = castable(px, pz))) break;
    const ph = world.height(px, pz);
    if (ph < h - STEEP || world.blocked(px, pz) || (wet(px, pz) && !decked(px, pz))) continue;
    if (Math.hypot(px - x, pz - z) > 0.3 || castable(px + 0.35 * dx, pz + 0.35 * dz)) continue;   // no stepping over what is in the way, nor right to the lip
    x = px; z = pz; h = ph;
  }
  // Still a bank: the water that way neither far below nor over your head, or no more so than where you were.
  const over = (px, pz, w) => world.height(px, pz) - w.y, to = piece ?? spot.piece, was = over(spot.x, spot.z, spot.piece);
  const good = (px, pz) => { const o = over(px, pz, to); return o <= Math.max(HIGH, was) && o >= Math.min(-0.3, was - 0.2) && !world.blocked(px, pz) && headClear(px, pz); };
  if (!good(x, z)) { x = spot.x; z = spot.z; if (!good(x, z)) return spot; }
  return { ...spot, x, z, yaw: best.yaw, piece: piece ?? spot.piece, body: piece?.body ?? spot.body };
}

// Ice fishing: standing on frozen water (seasons.js freezes it all in winter), where a hole can be drilled. Not right
// at the edge, where the ice is thin and the water a few inches deep.
export function iceAt(x, z) {
  if (!world.isFrozen() || world.surfaceAt(x, z) !== 'ice') return null;
  const piece = pieceAt(x, z);
  if (!piece) return null;
  const bank = fromBank(x, z);
  return { x, z, piece, body: piece.body, ice: true, bank, depth: depthAt(piece.body.fish, bank) };
}

// ---- Fish you can see (Finn, 2026-12-20: "when you reel in ... you try to roughly intersect them and they get attracted
// to your lure if it's the right one"). A school: a few fish of the water's kinds cruising in front of where you stand.
// A lure fished right that passes within NOTICE of one may draw it: it turns and follows, and takes once it catches up
// (a lure that stops, or the wrong one, and it loses interest). How keen a fish is is its bite rate from biters() over
// the rate for a fish that is everywhere, so the lure, how it is fished, the hour and the weather all count. Polarized
// glasses let you see them (angling.js); without, they still follow and take, unseen. No drawing here. ----
export const NOTICE = 3.5;                         // m: how near a lure has to pass to be seen
export const SCHOOL = { brook: 4, river: 6, pond: 7, lake: 8, marsh: 6, quarry: 6, sea: 9 };
function newFish(kind, x0, z0, yaw, near, far, rnd, cover = null, month = null) {
  const pool = Object.entries(FISH).filter(([, f]) => f.lives[kind] && isIn(f, month)), total = pool.reduce((s, [, f]) => s + f.lives[kind], 0);
  const home = cover?.length && rnd() < 0.6 ? cover[Math.floor(rnd() * cover.length)] : null;   // most of them hold by some cover
  for (let tries = 0; tries < 24; tries++) {
    const a = yaw + (rnd() - 0.5) * 1.8, d = near + rnd() * (far - near);
    let x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d;
    if (home && tries < 12) { const b = rnd() * Math.PI * 2, e = home.r + 0.5 + rnd() * 1.5; x = home.x + Math.sin(b) * e; z = home.z + Math.cos(b) * e; }
    if (!wet(x, z) || fromBank(x, z) < 1) continue;
    let u = rnd() * total, id = pool[0][0];
    for (const [k, f] of pool) if ((u -= f.lives[kind]) <= 0) { id = k; break; }
    const f = FISH[id], inches = Math.round((f.len[0] + (f.len[1] - f.len[0]) * rnd() ** 1.8) * 4) / 4;
    return { id, inches, lb: weightOf(id, inches), x, z, h: rnd() * Math.PI * 2, mode: 'cruise', t: 0, cool: 0, want: 0, swim: 0.12 + rnd() * 0.12, down: 0.3 + rnd() * 0.6, home: home && tries < 12 ? home : null, rose: -9 };
  }
  return null;
}
export function createSchool(spot, reach, rnd, cover = null, month = null) {
  const kind = spot.body.fish, fish = [];
  for (let k = 0; k < SCHOOL[kind]; k++) { const f = newFish(kind, spot.x, spot.z, spot.yaw, 3, reach + 4, rnd, cover, month); if (f) fish.push(f); }
  return { kind, x: spot.x, z: spot.z, yaw: spot.yaw, reach, fish, cover, month };
}
// keen: fish id -> how keen it is on the lure as fished just now (0 none, 1 everything right; from keenness()), or null
// while the lure is still sinking (followers keep on, none new). lure: {x, z} of a lure in the water, or null. Returns
// the fish that has caught up with it, or null.
export function keenness(list, kind) { const out = {}; for (const [id, r] of list) out[id] = r / (BASE * FISH[id].lives[kind]); return out; }
export function stepSchool(S, dt, lure, keen, rnd) {
  let took = null;
  for (const f of S.fish) {
    f.cool -= dt;
    const d = lure ? Math.hypot(lure.x - f.x, lure.z - f.z) : Infinity, want = keen ? Math.min(1.5, keen[f.id] ?? 0) : f.want;
    if (f.mode === 'follow') {
      if (!lure || d > NOTICE * 2 || rnd() < (0.25 + 0.5 * Math.max(0, 1 - want)) * dt) { f.mode = 'cruise'; f.cool = 6; f.t = 0; continue; }
      f.h = Math.atan2(lure.x - f.x, lure.z - f.z);
      const sp = d < 1 ? 2.5 : FISH[f.id].speed * (1 + 0.5 * want);   // closes in, then a burst to hit it
      const step = Math.min(sp * dt, d);
      f.x += Math.sin(f.h) * step; f.z += Math.cos(f.h) * step;
      f.down = Math.max(0.15, f.down - dt * 0.3);
      if (d < 0.35 && !took) { took = f; }
      continue;
    }
    // Cruising: a slow wander that turns back from the bank and from too far off.
    if ((f.t -= dt) <= 0) {
      f.t = 2 + rnd() * 3; f.h += (rnd() - 0.5) * 2;
      if (f.home && Math.hypot(f.home.x - f.x, f.home.z - f.z) > f.home.r + 3) f.h = Math.atan2(f.home.x - f.x, f.home.z - f.z) + (rnd() - 0.5) * 0.8;   // back to its cover
    }
    const nx = f.x + Math.sin(f.h) * f.swim * dt, nz = f.z + Math.cos(f.h) * f.swim * dt;
    if (!wet(nx, nz) || Math.hypot(nx - S.x, nz - S.z) > S.reach + 8) { f.h += Math.PI * (0.6 + rnd() * 0.8); f.t = 1.5; }
    else { f.x = nx; f.z = nz; }
    if (lure && keen && f.cool <= 0 && d < NOTICE && want > 0 && rnd() < 0.5 * want * dt) { f.mode = 'follow'; f.want = want; }
  }
  return took;
}
// A fish taken (or one that goes off spooked) is replaced by another coming in from farther out.
export function restock(S, gone, rnd) {
  S.fish = S.fish.filter(f => f !== gone);
  const f = newFish(S.kind, S.x, S.z, S.yaw, S.reach * 0.7, S.reach + 6, rnd, S.cover, S.month);
  if (f) S.fish.push(f);
}
// ---- Cover (Finn, 2026-12-21: "put some real work into the fishing simulator"): what lies in the water in front of a bank,
// and where the fish hold. Lily pads and weed beds in ponds and marshes, a tree fallen in (a laydown), boulders in a stream
// or a quarry. Made from the bank's own place (a hash, no dice from the world's), so the same bank always has the same
// cover, and drawn only while you fish (angling.js), so nothing on the map moved. Fish are drawn to it: the school holds
// round it, a lure fished past it gets more bites and the bigger fish, and a hooked fish heads for it: let it get there and
// it wraps the line round the stems or the branches. A lure dragged through weeds or pads snags unless it rides on top or is
// weedless; a deep lure snags on a log's branches. patch: { kind, x, z, r } (a log also has yaw and len). ----
export const COVER_KINDS = { pond: ['pads', 'weeds', 'log', 'pads'], marsh: ['pads', 'weeds', 'weeds', 'log'], sea: ['rock', 'weeds', 'rock'], lake: ['weeds', 'log', 'rock', 'weeds'],
  quarry: ['rock', 'log', 'rock'], river: ['rock', 'log', 'rock', 'weeds'], brook: ['rock', 'log', 'rock'] };
const hashRnd = (x, z) => { let k = (Math.floor(x * 3.1) * 73856093) ^ (Math.floor(z * 3.1) * 19349663); k = (k >>> 0) % 2147483646 + 1; return () => (k = (k * 16807) % 2147483647) / 2147483647; };
export function coverFor(spot, reach) {
  const kind = spot.body.fish, kinds = COVER_KINDS[kind] ?? ['weeds'], rnd = hashRnd(Math.round(spot.x / 4) * 4, Math.round(spot.z / 4) * 4), out = [];
  const n = 2 + Math.floor(rnd() * 3);
  for (let tries = 0; tries < 40 && out.length < n; tries++) {
    const k = kinds[Math.floor(rnd() * kinds.length)], a = spot.yaw + (rnd() - 0.5) * 2.2, d = 4 + rnd() * Math.max(4, Math.min(reach, 26) - 3);
    const x = spot.x + Math.sin(a) * d, z = spot.z + Math.cos(a) * d;
    if (!wet(x, z)) continue;
    const bank = fromBank(x, z), r = k === 'pads' ? 1.6 + rnd() * 1.8 : k === 'weeds' ? 1.4 + rnd() * 1.6 : k === 'log' ? 1.2 : 0.5 + rnd() * 0.5;
    if (k === 'pads' && bank > 9) continue;                                   // pads grow in the shallows
    if (k === 'log' && bank > 6) continue;                                    // a tree falls in from the bank
    if (out.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + 1)) continue;
    const p = { kind: k, x, z, r };
    if (k === 'log') { p.yaw = a + (rnd() - 0.5) * 1.2; p.len = 3 + rnd() * 3; }   // lying out from the bank, roughly toward you
    out.push(p);
  }
  return out;
}
// The nearest cover to (x, z) and how far from its edge (0 inside). A log is its line.
export function coverNear(cover, x, z) {
  let best = null, d = Infinity;
  for (const p of cover ?? []) {
    let e;
    if (p.kind === 'log') { const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), u = Math.max(0, Math.min(p.len, (x - p.x) * dx + (z - p.z) * dz)); e = Math.hypot(x - p.x - dx * u, z - p.z - dz * u) - 0.6; }
    else e = Math.hypot(x - p.x, z - p.z) - p.r;
    if (e < d) { d = e; best = p; }
  }
  return { patch: best, d: Math.max(0, d) };
}
// How much more a lure gets bitten fished here: up to 1.8x right against cover, fading out over 3 m.
export const coverBoost = (cover, x, z) => { const { patch, d } = coverNear(cover, x, z); return patch ? 1 + 0.8 * Math.exp(-((d / 2.2) ** 2)) : 1; };
// Snags a second, for a lure moving through cover: weeds and pads catch anything under the top that isn't weedless; a log's
// branches catch what runs deep; a boulder only a deep lure dragged slow.
export function coverSnag(cover, x, z, lure) {
  const { patch, d } = coverNear(cover, x, z), L = LURES[lure];
  if (!patch || d > 0.2 || L.at === 'top' || L.weedless) return 0;
  return patch.kind === 'log' ? (L.at === 'deep' ? 0.9 : 0.35) : patch.kind === 'rock' ? (L.at === 'deep' ? 0.25 : 0) : L.bait ? 0.12 : 0.55;
}

// A splash near a fish (a piled-up cast) sends it off.
export function spook(S, x, z, r = 2.5) { for (const f of S.fish) if (Math.hypot(f.x - x, f.z - z) < r) { f.mode = 'cruise'; f.cool = 8; f.h = Math.atan2(f.x - x, f.z - z); f.t = 2; f.swim = 0.6; } }

// ---- Anglers by the water (Finn, 2026-12-20: "NPCs tell you advice on like what lures to use by the river"): on each
// map someone fishing from the bank of the rivers and brooks first, then the biggest ponds and lakes, three at most.
// Placed by search with no dice, after everything else, so nothing moved. Talk to one (the action button) for a tip:
// what is biting in that water and what to throw at it, for spin and fly, as fished right, at this hour and season. ----
const ANGLER_NAMES = [['Walt', 'Fly guy since the Carter years.'], ['Dee', 'Out here most evenings.'], ['Sully', 'Caught my first bass off this bank.']];
const ANGLER_LOOKS = [[0x6b7a4a, 0x3f3f46, 0xe0b090, 0x9ca3af, 0x2f4f2f], [0xb45309, 0x1e3a8a, 0x8d5a3b, 0x1a1a1a, null], [0x1f2937, 0x57534e, 0xf1c9a5, 0xc08a3e, 0xdc2626]];
let anglersMade = null;
export function anglers() {
  if (anglersMade) return anglersMade;
  const order = { river: 0, brook: 1, lake: 2, pond: 3, quarry: 4, marsh: 5 };
  const bodies = BODIES.filter(b => b.name && !/bay|ocean|sea\b|sound|harbo/i.test(b.name)).sort((a, b) => order[a.kind] - order[b.kind] || b.area - a.area);
  const out = [];
  for (const b of bodies) {
    if (out.length >= 3) break;
    if (out.length === 2 && WATER[b.kind].flow && bodies.some(q => !WATER[q.kind].flow)) continue;   // two streams, then still water
    const piece = [...b.pieces].sort((p, q) => q.area - p.area)[0];
    let spot = null;
    // Out from the middle of its biggest piece to the shore, then a few metres up the bank, and back down to stand.
    for (let a = 0; a < 16 && !spot; a++) {
      const ang = a / 16 * Math.PI * 2, dx = Math.sin(ang), dz = Math.cos(ang);
      let r = 0;
      while (r < 400 && water(piece.cx + r * dx, piece.cz + r * dz)) r += 1;
      if (r >= 400) continue;
      const x = piece.cx + (r + 4) * dx, z = piece.cz + (r + 4) * dz;
      if (water(x, z) || world.blocked(x, z) || world.surfaceAt(x, z) === 'road' || out.some(o => Math.hypot(o.x - x, o.z - z) < 60)) continue;
      const bank = bankNear(x, z, 8);
      if (!bank || bank.body !== b || water(bank.x, bank.z) || Math.abs(world.height(bank.x, bank.z) - world.height(x, z)) > 3) continue;
      spot = bank;
    }
    if (!spot) continue;
    const k = out.length, [name, line] = ANGLER_NAMES[k];
    out.push({ name, line, look: ANGLER_LOOKS[k], x: spot.x, z: spot.z, facing: spot.yaw, body: b });
  }
  return anglersMade = out;
}
const HOW = { still: 'under a bobber, and leave it', steady: 'reeled in steady', twitch: 'twitched, with pauses', drift: 'drifted with the current', strip: 'stripped in short pulls', jig: 'lifted and let flutter' };
// What to say: the fish most about in this water now, and a good spin lure and fly for them (the best the first time,
// the next best the time after, and round again). polar: the glasses worn, so the tip about them is said only without.
const called = name => /^the /i.test(name) || !/river|outlet|branch/i.test(name) ? name : `the ${name}`;
const a = l => LURES[l].bait ? LURES[l].name.toLowerCase() : `a ${LURES[l].name}`;
export function advice(body, { hour = 12.5, rain = 0, ice = false, n = 0, polar = 0, month = null } = {}) {
  const kind = body.fish, sum = lure => biters({ kind, lure, depth: 1.5, hour, rain, ice, month }).reduce((s, [, r]) => s + r, 0);
  const pick = on => { const l = Object.keys(LURES).filter(l => (LURES[l].on === 'spin') === (on === 'spin') && sum(l) > 0).sort((a, b) => sum(b) - sum(a)); return l[n % Math.min(3, l.length)]; };
  const spin = pick('spin'), fly = pick('fly');
  const fish = Object.entries(FISH).filter(([, f]) => f.lives[kind] >= 0.5 && isIn(f, month)).sort((a, b) => b[1].lives[kind] * hourFactor(b[1].hours, hour) - a[1].lives[kind] * hourFactor(a[1].hours, hour)).slice(0, 2).map(([, f]) => f.name.toLowerCase());
  const where = body.name ? called(body.name) : `this ${WATER[kind].name}`;
  const top = spin && biters({ kind, lure: spin, depth: 1.5, hour, rain, ice, month }).sort((a, b) => b[1] - a[1])[0]?.[0];
  const lines = [`${fish.length ? `Mostly ${fish.join(' and ')} in ${where}.` : `${where}'s quiet.`} ${ice ? `Through the ice, try ${a(spin)}, ${HOW.jig}.` : `On a spinning rod, ${a(spin)}, ${HOW[LURES[spin].how]}${top ? `: the ${FISH[top].name.toLowerCase()} love it` : ''}.`}`];
  if (!ice && fly) lines.push(`Fly rod? ${a(fly).replace(/^a/, 'A')}, ${HOW[LURES[fly].how]}.`);
  const dusk = hour > 17 && hour < 21, dawn = hour > 5 && hour < 8;
  if (!ice && month != null) lines.push(`${seasonWord(kind, month).replace(/^./, c => c.toUpperCase())}.`);
  if (!ice && n % 2 === 1) lines.push(kind === 'pond' || kind === 'marsh' ? 'Fish the cover: the edge of the lily pads, the weed beds, any tree down in the water. A frog over the pads, if you\'ve got one.' : WATER[kind].flow ? 'They sit behind the boulders and under the logs, out of the current.' : 'Fish the cover: weed edges, logs, the rocks. That\'s where the big ones sit.');
  const hatch = !ice && month != null && hatchOdds(kind, month, hour);
  if (hatch?.odds > 0.3) lines.push(`Good chance of ${hatch.hatch.name} coming off about now: tie on a dry fly.`);
  lines.push(dusk || dawn ? 'Good time to be out: they feed at this end of the day.' : 'Come back at dusk or first light: that\'s when they really feed.');
  if (LUNKER && LUNKER.body === body.name) lines.push(`And there's one in here they call ${LUNKER.name}. A ${FISH[LUNKER.id].name.toLowerCase()} the size of your leg.`);
  lines.push('Get yourself polarized glasses and you can watch them come to the lure. Cross in front of one, don\'t drag it into its face.');
  return lines.join(' ');
}
