// Gives every part its made-up maker, name and grade (makers.js, partnames.js). catalogue.js calls relabel() once, last of all.
// A part keeps its id, its numbers and its looks: only `brand` and `name` change, `real` keeps the maker it had (madeBy() reads it, for the rules that go by the
// maker), and `by` and `grade` are new. No imports of the catalogue: it imports this.
import { BRANDS, MAKERS, GRADES } from './makers.js';
import { lineOf, regroup, reword, PLAIN } from './partnames.js';
import { redraw } from './ownframes.js';

// A maker's name as it is said and as it is painted on a down tube: "RAE", not "RAE Machine Works".
const TAIL = / (& Daughters|Machine Works|Industries|Engineering|Bicycle Works|Bicycle Co\.|Cycle Works|Klunker Co\.|Hub Co\.|Grip Co\.|Rim Co\.|Cable Co\.|Tube & Wire|Works|Cycles|Rubber|Sewing|Bags|Racing|Titanium)$/;
export const short = by => MAKERS[by].name.replace(TAIL, '');

// Two makers on one part: a thing already in the catalogue in a colour nobody else gets, sold as itself. like: whose shape and numbers it has. All are heirlooms but the last few of something gone.
const COLLABS = [
  ['bars', 'nitto-b352-albatross', 'collab-pelican-smoke', ['redferrule', 'tsuru'], 'Pelican Bar, smoke chrome', { color: 0x3a3d42 }],
  ['bars', 'surly-moloko', 'collab-moose-splatter', ['grumble', 'bigtimber'], 'Moose Bar, spruce', { color: 0x2f5d4a }],
  ['hubs', 'chris-king-classic', 'collab-worker-persimmon', ['redferrule', 'apiary'], 'Worker, persimmon', { color: 0xe2622c }],
  ['hubs', 'hope-pro-4', 'collab-din-heather', ['nobbut', 'muckle'], 'Din 4, heather', { color: 0x9a7bb0 }],
  ['brakes', 'paul-motolite', 'collab-featherstop-matcha', ['redferrule', 'dottie'], 'Featherstop, matcha', { color: 0x9bb36a }],
  ['levers', 'paul-love-lever', 'collab-howdo-matcha', ['redferrule', 'dottie'], 'How-do lever, matcha', { color: 0x9bb36a }],
  ['collar', 'paul-qr-seat-collar', 'collab-collar-matcha', ['redferrule', 'dottie'], 'quick release seat collar, matcha', { color: 0x9bb36a }],
  ['stem', 'paul-boxcar', 'collab-caboose-toast', ['dottie', 'burnttoast'], 'Caboose, toast', { color: 0xa8683a }],
  ['saddle', 'brooks-b17', 'collab-curate-indigo', ['redferrule', 'birchall'], 'Curate, indigo', { color: 0x2b3a67 }],
  ['pedals', 'mks-lambda', 'collab-bigstep-gold', ['redferrule', 'fumi'], 'Big Step, gold', { color: 0xc9a24a }],
  ['cranks', 'sugino-xd2', 'collab-triple-smoke', ['thistledown', 'haguruma'], 'Triple Decker triple, smoke', { color: 0x4a4d52 }],
  ['cranks', 'cane-creek-eewings', 'collab-dragonfly-dusk', ['laurel', 'morgana'], 'Dragonfly titanium crankset, torched, 32', { color: 0x6a6fb8 }, 4],
  ['tyres', 'ultradynamico-rose', 'collab-spritz-sencha', ['supernormale', 'redferrule'], 'Spritz, sencha', { tread: 0x7d9a5a, wall: 'tan' }],
  ['grips', 'oury-black', 'collab-lifeline-transfer', ['palmreader', 'nightbus'], 'Life Line grips, transfer yellow', { color: 0xe3bf2e }],
  ['bell', 'spurcycle-bell', 'collab-longnote-blue', ['littletemple', 'whetstone'], 'Long Note, blued', { color: 0x32406b }],
  ['headset', 'chris-king-nothreadset', 'collab-queen-brown', ['apiary', 'grumble'], 'Queen, grumpy brown', { color: 0x6a4630 }],
  ['cargo', 'wald-137', 'collab-halfpeck-red', ['bushel', 'redferrule'], 'Half-Peck basket, red', { color: 0xc0392b }],
  ['rims', 'velocity-cliffhanger', 'collab-steepdrop-safety', ['roundabout', 'grumble'], 'Steep Drop, safety orange', { color: 0xf07a1e }],
  ['skewers', 'ringle-twister', 'collab-twizzle-team', ['violet', 'cousins'], 'Twizzle skewers, team purple', { color: 0x7a35b8 }, 4],
  ['rearMech', 'suntour-xc-pro-rd', 'collab-last-forty', ['harukaze', 'redferrule'], 'Backroad Pro rear derailleur, the last forty', { color: 0xc9a24a }, 4],
  ['frame', 'surly-cross-check', 'collab-potluck', ['grumble', 'hotdish'], 'Both Ways to the Potluck', { color: 0xd8b04a }],
  ['frame', 'crust-evasion', 'collab-alibi-persimmon', ['burnttoast', 'redferrule'], 'Alibi, persimmon', { color: 0xe2622c }],
  ['frame', 'all-city-space-horse', 'collab-moonpony-spritz', ['nightbus', 'supernormale'], 'Moon Pony, spritz', { color: 0xf08a5d }],
  ['frame', 'rivendell-sam-hillborne', 'collab-hollowell-loch', ['thistledown', 'birchall'], 'Ned Hollowell, loch green', { color: 0x2f5a50 }],
];

const GRADE_OF = new Map(), OWN = new Set(), FRAIL = new Set();
// The parts that came with a made-up maker (makerparts.js): their grade counts whether the makers are on or not. catalogue.js calls it once every colour is there.
export function graded(PARTS) { for (const slot in PARTS) for (const p of PARTS[slot]) if (p.by && p.grade != null) { GRADE_OF.set(p.id, p.grade); OWN.add(p.id); if (p.drilled) FRAIL.add(p.id); } }
// How good a part is (an index into GRADES), by its id; everyday for anything that has no line.
export const gradeOf = id => GRADE_OF.get(id) ?? 1;
// What a part costs beside an everyday one, and how fast it wears: 1 while the makers are off.
export const dearer = id => id && (BRANDS || OWN.has(id)) ? GRADES[gradeOf(id)].cost : 1;
export const wears = id => id && (BRANDS || OWN.has(id)) ? GRADES[gradeOf(id)].wear * (FRAIL.has(id) ? 1.6 : 1) : 1;   // Mostly Air's: there is less of it to wear through (a guess)
// One of a list of parts: the grade first, by how often each turns up, then one of that grade. Where a list has none of a grade, the next one down is tried, then the next up.
export function turnsUp(list, roll) {
  let r = roll() * GRADES.reduce((n, g) => n + g.often, 0), g = 0;
  while (g < GRADES.length - 1 && r >= GRADES[g].often) r -= GRADES[g++].often;
  const at = k => list.filter(p => gradeOf(p.id) === k), order = [...GRADES.keys()].sort((a, b) => Math.abs(a - g) - Math.abs(b - g) || a - b);
  for (const k of order) { const some = at(k); if (some.length) return some[Math.floor(roll() * some.length)]; }
}

// A save, a saved build or a shared link from before the made-up names has the old ones written in it (a kept bike, a photo, a set of wheels): the same thing by its new name, however deep.
// What somebody typed themselves stays, unless it is a whole old name, maker and all. Finn, 2026-12-28: "No more real frame names in the game."
const WAS = new Map([['Dottie Rae Machine Works', 'RAE Machine Works'], ['Dottie Rae', 'RAE']]);      // the maker's own first name (Finn, 2026-12-30: "for dottie rae, change it to RAE")
let old = null;
export function renamed(v) {
  if (typeof v === 'string') return v.length > 300 || !/[A-Z0-9].* /.test(v) || !WAS.size ? v
    : v.replace(old ??= new RegExp(`(?<![\\w-])(${[...WAS.keys()].sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w])`, 'g'), s => WAS.get(s));
  if (v && typeof v === 'object') for (const k in v) { const n = v[k]; if (typeof n === 'string') { const m = renamed(n); if (m !== n) v[k] = m; } else if (n && typeof n === 'object') renamed(n); }
  return v;
}

export function relabel(PARTS, ...words) {
  const done = new Set();
  for (const slot in PARTS) for (const p of PARTS[slot]) {
    if (done.has(p) || slot === 'paint' || p.id === 'none') continue;
    done.add(p);
    const id = p.pair ?? p.base ?? p.id, line = lineOf(PARTS.shifters.find(q => q.id === id)?.base ?? id);
    p.real = p.brand;
    if (/ATAC|H\.O\./.test(p.name)) p.clip = true;       // clip-in pedals known only by their name (apparel.js clipless)
    if (!p.by) p.grade = line ? line.grade ?? MAKERS[line.by].tier : PLAIN[id] ?? 1;
    GRADE_OF.set(p.id, p.grade);
    if (p.by) { p.real = p.brand = short(p.by); GRADE_OF.set(p.id, p.grade); continue; }      // it came with a made-up maker (worldframes.js, makerparts.js)
    if (!line) continue;
    const was = `${p.brand} ${p.name}`;
    p.by = line.by;
    if (slot === 'frame') redraw(p);
    if (p.finish) p.finish = p.finish.replace('JFF', 'Soft').replace('Rozzo', 'Grezzo').replace('Robusto', 'Tosto');       // casings, by a maker's own words
    p.brand = short(line.by);
    p.name = line.name ? p.pair ? `${line.name.replace(/, rear$/, '')}, front` : line.name : regroup(p.name);
    WAS.set(was, `${p.brand} ${p.name}`);
  }
  for (const [slot, like, id, by, name, look, grade = 3] of COLLABS) {
    const p = PARTS[slot].find(q => q.id === like), { base, finish, ...rest } = p;
    PARTS[slot].push({ ...rest, ...look, id, looks: p.base ?? p.looks ?? p.id, by: by[0], with: by[1], brand: by.map(short).join(' × '), name, grade, late: true });
    GRADE_OF.set(id, grade);
  }
  for (const w of words) for (const k in w) w[k] = reword(w[k]);
}

// What is painted along a frame: [the maker, the model], without what is only for the tile.
export const painted = f => [f.by ? short(f.by) : f.brand, f.name.replace(/ \(.*\)| 26"$|,.*$/g, '')];

// The complete bikes (completes.js), by id: [name, what the shop says].
const BIKES = {
  rockhopper: ['Weekday Pebblehopper'], stumpy: ['Harukaze Loghopper', 'Backroad Pro all over: Compact rings, grease ports, and the frame cold-set to suit the hub.'], klunker: ['Mt. Nowhere klunker', 'Runder Ralfs, a six-speed freewheel and a sprung saddle.'],
  antelope: ['Pronghorn errand bike', 'Swept bars, a Bushel basket and Dicke Birnes. Fetches groceries.'], xo1: ['Hugs all-rounder', 'Skinny 26s and Grove Low bars: quick about town, happy on gravel.'],
  pinemtn: ['Cedar Ridge ninety', 'Ridge 90, Ember and Arrowhead. A trail bike from when that was all there was.'], zaskar: ['Quartzite with long brakes', 'A ball-burnished race hardtail on Alpine, stopped by linear-pull brakes.'], ridgerunner: ['Goat Runner commuter'],
  crisscross: ['Crosswalk town bike'], beast: ['Brute of the Basement', 'The Drainpipe, on Pincushions and twist shifters.'], sundance: ['Drop-bar Moondance'], yoeddy: ['Attaboy Murray! race build', 'Summit, radial front wheel, Fencepost. Somebody\'s whole 1996 pay packet.'],
  merlin: ['Morgana titanium', 'Bare titanium, Whetstone hubs and the first Summit.'], p23: ['Fillet 19, RAE and Apiary', 'Cousin E cranks, RAE brakes, purple Apiary hubs.'], bridgeclub: ['Bingo Night, ready to go'], steamroller: ['Rolling Pin fixed gear'], onebyone: ['One Thing single speed'],
  spacehorse: ['Moon Pony gravel bike', 'Gravelway, drops and hydraulic-over-cable discs. The quick one.'], clem: ['Walter Plum Jr. with a basket', 'Grove bars, a big basket, a sprung saddle. There is no hurry.'], crosscheck: ['Both Ways commuter'], stargazer: ['Moonwatcher, bags and all'],
  piolet: ['Edelweiss porteur'], krampus: ['Bogeyman trail bike', 'Big wheels, one ring, Nobbut brakes. Point it down something.'], pugsley: ['Snowplow for the snow', 'Four-inch Petes on Wanda Lites. January\'s answer.'], 'omnium-cargo': ['Flatbed Grocer'], 'omnium-mini-max': ['Flatbed Half Grocer'],
  'boom-boat': ['Dinghy mini velo'], neutrino: ['Pip mini velo', 'Dicke Birnes, a basket and swept bars on 20-inch wheels. The best thing to park in a kitchen.'], romanceur: ['Flirtateür randonneur', 'Mitten Pass tires, RAE brakes, Whetstone cranks and hubs, a Mirabelle saddle.'],
  appaloosa: ['Palomino, the works', 'Nickel shifters, Pelican bars, RAE brakes, a leather saddle and racks at both ends. A bike to keep.'], chunk: ['Crouton Lump, dream build', 'Apiary hubs, Dragonflies, Clampdowns, a Caboose stem. The one in the window.'],
  loglady: ['Lumber Queen, turquoise and Apiary', 'Apiary hubs, Dragonflies, Nobbut brakes. Climbs quietly, comes down fast.'],
  'wide-beach-29-': ['Beach 29+', 'Three-inch Gnocchis on big wheels. Rolls the flats all day.'], 'wide-snow-pugsley': ['Winter Snowplow', 'Petes and a big front rack. The old hand on the glacier.'], 'wide-glacier-mukluk': ['Glacier Long Johns', 'Light and quick for a fat bike, on Bandits.'], 'wide-ice-cream-truck': ['Popsicle Van'],
};
export const rebadge = bikes => { for (const c of BRANDS ? bikes : []) { const [name, blurb] = BIKES[c.id] ?? []; if (name) c.name = name; if (blurb) c.blurb = blurb; } };
// How good a part is in words, '' while the makers are off: plain for a card, a toast or speech (they show what they are given as it is), and coloured, as HTML, for the workshop's rows.
export const gradeName = id => BRANDS && GRADE_OF.has(id) ? GRADES[gradeOf(id)].name : '';
export const gradeWord = id => { const name = gradeName(id); return name && `<span style="color:${GRADES[gradeOf(id)].colour}">${name}</span>`; };
