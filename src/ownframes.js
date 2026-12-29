// The frames that came from real bikes, drawn again as their made-up makers' own (Finn, 2026-12-28: "I think I want to go for the full parts and frames re-do"; docs/world-frames.md).
// Only while the made-up makers are on. What is said of each is in frametales.js. A frame keeps its id, wheel, brakes, spacing and the widest tire it took, so a bike somebody already owns still goes together. Its shape, paint and words are new.
import { clearances, lowestPost, room, RIM } from './geometry.js';
import { TALES } from './frametales.js';

const rad = d => d * Math.PI / 180, CREAM = 0xeee4c8, SILVER = 0xc9cdd2;

// How each maker builds. level: how nearly flat the top tube is (1 is flat; less slopes down to the seat). lift: metres of extra height at the bars. The rest are the frame's own numbers and look
// (catalogue.js, partMesh.js frameLook). All are guesses by eye, unfelt; a frame's line in OWN says where it differs.
const HOUSE = {
  threecorner: [{ level: 1, seatAngle: 72.5, chainstay: 0.436, rake: 0.052 }, { joins: 'lugs', slim: 0.88, lug: SILVER, sweptFork: true, nameAt: 0.5, more: [{ a: ['tt', 0.24], b: ['st', 0.7], r: 7.5, bend: 0.55 }], fork: 'sloping', oval: true }],
  particular: [{ level: 0.98, seatAngle: 72, chainstay: 0.436, rake: 0.046 }, { joins: 'tig', slim: 0.95, scheme: 'panels', band: null, uni: true }],
  archway: [{ level: 1, seatAngle: 72.5, chainstay: 0.428, rake: 0.05 }, { joins: 'lugs', slim: 0.9, arch: true, sweptFork: true, scheme: 'panels', second: CREAM, band: [0.62, 0.78], fork: 'flat', oval: true }],
  amble: [{ level: 0.97, seatAngle: 72, chainstay: 0.445, rake: 0.05 }, { joins: 'tig', slim: 0.95, scheme: 'twotone' }],
  lavalamp: [{ level: 0.9, seatAngle: 73, chainstay: 0.425, rake: 0.042 }, { joins: 'tig', slim: 0.92, scheme: 'fade', straightFork: true, uni: true }],
  longshot: [{ level: 0.98, seatAngle: 73, chainstay: 0.424, rake: 0.038 }, { joins: 'fillet', slim: 0.95, scheme: 'sweep', straightFork: true, fork: 'box' }],
  drainpipe: [{ level: 1, seatAngle: 72.5, chainstay: 0.436, rake: 0.052 }, { joins: 'fillet', slim: 0.88, scheme: 'panels', second: CREAM, band: [0.56, 0.74], sweptFork: true, fork: 'segmented' }],
  ferris: [{ level: 1, seatAngle: 72, chainstay: 0.45, rake: 0.055 }, { joins: 'fillet', slim: 0.9, scheme: 'bands', second: 0xe9c84a, sweptFork: true, fork: 'box' }],
  hibari: [{ level: 1, seatAngle: 72, chainstay: 0.45, rake: 0.055 }, { joins: 'lugs', slim: 0.9, lug: SILVER, sweptFork: true, fork: 'sloping', oval: true }],
  burnttoast: [{ level: 1, seatAngle: 72.5, chainstay: 0.445, rake: 0.058 }, { joins: 'fillet', slim: 0.88, sweptFork: true, arch: true, fork: 'biplane' }],
  grumble: [{ level: 0.96, seatAngle: 72.5, chainstay: 0.44, rake: 0.047 }, { joins: 'tig', slim: 0.92, straightFork: true, more: [{ a: ['ht', 0.96], b: ['dt', 0.86], r: 7 }], uni: true }],
  thistledown: [{ level: 1, lift: 0.02, seatAngle: 71.5, chainstay: 0.5, rake: 0.062 }, { joins: 'lugs', slim: 0.88, scheme: 'panels', second: CREAM, band: [0.5, 0.68], sweptFork: true }],
  fogline: [{ level: 0.97, seatAngle: 72, chainstay: 0.44, rake: 0.048 }, { joins: 'tig', slim: 0.94, scheme: 'fade', second: 0xdfe3e2, ink: 0x33434a, sweptFork: true, uni: true }],
  bigtimber: [{ level: 0.95, seatAngle: 72.5, chainstay: 0.435, rake: 0.044 }, { joins: 'tig', slim: 0.92, scheme: 'splatter', straightFork: true, fork: 'segmented' }],
  prairie: [{ level: 1, seatAngle: 71, chainstay: 0.46, rake: 0.06 }, { joins: 'lugs', slim: 0.95, scheme: 'panels', second: CREAM, band: null, sweptFork: true, fork: 'flat', oval: true }],
  rattletrap: [{ level: 0.95, seatAngle: 72, chainstay: 0.432, rake: 0.042 }, { joins: 'tig', slim: 0.92, scheme: 'bands', straightFork: true, more: [{ a: ['ht', 0.9], b: ['dt', 0.84], r: 7 }], uni: true }],
  larry: [{ level: 0.94, seatAngle: 73.5, chainstay: 0.426, rake: 0.046 }, { joins: 'tig', slim: 0.92, scheme: 'sweep', fork: 'segmented' }],
  gross: [{ level: 0.98, seatAngle: 72.5, chainstay: 0.426, rake: 0.042 }, { joins: 'smooth', slim: 0.92, scheme: 'sweep', straightFork: true, uni: true }],
  drywash: [{ level: 0.98, seatAngle: 72.5, chainstay: 0.455, rake: 0.055 }, { joins: 'tig', slim: 0.95, arc: 0.018, bosses: { down: 2, fork: 3 }, fork: 'biplane' }],
  kessler: [{ level: 0.92, seatAngle: 72.5, chainstay: 0.42, rake: 0.042 }, { joins: 'tig', slim: 0.92, straightFork: true, scheme: 'twotone', more: [{ a: ['ht', 0.94], b: ['dt', 0.87], r: 6 }], fork: 'box' }],
  cryptid: [{ level: 0.98, seatAngle: 73, chainstay: 0.42, rake: 0.04 }, { joins: 'tig', slim: 0.92, straightFork: true, fork: 'box' }],
  hotdish: [{ level: 0.97, seatAngle: 72.5, chainstay: 0.44, rake: 0.048 }, { joins: 'fillet', slim: 0.95, scheme: 'twotone', second: CREAM, fork: 'round' }],
  morgana: [{ level: 0.99, seatAngle: 72.5, chainstay: 0.43, rake: 0.046 }, { joins: 'tig', slim: 0.92, ink: 0x3c4046, uni: true }],
  egret: [{ level: 1, seatAngle: 72, chainstay: 0.44, rake: 0.055 }, { joins: 'fillet', slim: 0.88, arch: true, sweptFork: true, badge: 0xc9a24a, fork: 'twin' }],
  marblehill: [{ level: 1, seatAngle: 70.5, chainstay: 0.46, rake: 0.058 }, { joins: 'fillet', slim: 0.92, sweptFork: true, fork: 'twin' }],
  pample: [{ level: 0.98, seatAngle: 72.5, chainstay: 0.45, rake: 0.056 }, { joins: 'lugs', slim: 0.92, lug: SILVER, sweptFork: true, fork: 'biplane' }],
  nightbus: [{ level: 0.98, seatAngle: 73, chainstay: 0.432, rake: 0.05 }, { joins: 'lugs', slim: 0.92, scheme: 'panels', band: [0.5, 0.7], fork: 'flat' }],
  crouton: [{ level: 1, seatAngle: 72.5, chainstay: 0.445, rake: 0.052 }, { joins: 'fillet', slim: 0.88, edge: 0xc9a24a, arch: true, sweptFork: true, fork: 'round' }],
  rugbrod: [{ level: 0.99, seatAngle: 72.5, chainstay: 0.45, rake: 0.055 }, { joins: 'fillet', slim: 0.92, arc: 0.02, sweptFork: true, fork: 'segmented' }],
  sigil: [{ level: 1, seatAngle: 72.5, chainstay: 0.445, rake: 0.06 }, { joins: 'lugs', lugs: 'fancy', slim: 0.88, sweptFork: true, fork: 'flat', oval: true }],
  celestino: [{ level: 1, seatAngle: 74, chainstay: 0.392, rake: 0.038 }, { joins: 'lugs', slim: 0.9, lug: SILVER, scheme: 'panels', second: 0xf3efe2, band: [0.56, 0.72], fork: 'sloping', oval: true, hook: true }],
  oddduck: [{ level: 0.96, seatAngle: 72, chainstay: 0.47, rake: 0.066 }, { joins: 'tig', slim: 0.95, arch: true, arc: 0.016, uni: true }],
  twodoor: [{ level: 0.94, seatAngle: 73.5, chainstay: 0.436, rake: 0.05 }, { joins: 'smooth', slim: 0.92, scheme: 'twotone', straightFork: true, uni: true }],
  flatbed: [{ keep: true }, { joins: 'tig', slim: 0.92, scheme: 'twotone', drop: 0.09 }],
  pemberton: [{ level: 1, seatAngle: 72, chainstay: 0.44, rake: 0.062 }, { joins: 'lugs', slim: 0.92, lugs: 'fancy', lug: 0xc8b26a, scheme: 'panels', second: CREAM, band: [0.56, 0.72], fork: 'flat', oval: true, hook: true }],
  shed: [{ keep: true }, { joins: 'lugs', slim: 0.92, fork: 'sloping' }],
};

// Every frame's own line, by id: [color, second color or null for the maker's, its own numbers, its own look].
// Beside the frame's own numbers: slope and long (redraw), lift (m higher at the bars), longer (m of reach), calm (mm of trail over what the real one had: steadier, or quicker under 0).
const OWN = {
  'gt-karakoram-92': [0xb5562f], 'gt-zaskar-93': [0xb9bdc2, null, { slope: 3 }, { ink: 0xb5562f }],
  'specialized-stumpjumper-92': [0x24506b, 0xe8dcb8], 'specialized-hardrock': [0x6b6f3a, 0xe8dcb8, {}, { uni: false, fork: 'segmented', straightFork: true }], 'specialized-rockhopper-91': [0xd9b23c, 0x2a2a2e, { slope: 3, chainstay: 0.422, longer: -0.012, calm: -4, kg: 2.2 }, { ink: 0x2a2a2e, uni: false, fork: 'biplane' }],
  'bridgestone-mb1-93': [0x2f4f3a], 'bridgestone-mb0-91': [0xe6e0cc, 0x9a2f2a, {}, { ink: 0x9a2f2a, fork: 'sloping' }], 'bridgestone-mb2-91': [0x5a4a78], 'bridgestone-mb3-92': [0xb8643a], 'bridgestone-xo1-92': [0x86a9b8, null, { lift: 0.01, chainstay: 0.44 }, { fork: 'biplane' }],
  'trek-970-93': [0x8c2f2a, CREAM], 'trek-830-antelope-93': [0xc9a56a, 0x5a3a26, { chainstay: 0.462, longer: -0.018, lift: 0.025, calm: 5 }], 'trek-8000-93': [0xc3c7cc, 0x8c2f2a, { slope: 3.5 }, { ink: 0x8c2f2a }],
  'kona-explosif-93': [0xf0b03a, 0xc23a2a], 'kona-cinder-cone-93': [0x6a6a70, 0xe07a3a], 'kona-lava-dome-92': [0xd9482a, 0x3a2030], 'kona-fire-mountain-95': [0x3a3a44, 0xb84a36],
  'fat-chance-yo-eddy-91': [0x3f7fa8, 0xe9a0a8, { slope: 4 }],
  'cannondale-m800-92': [0xe0c23a, null, {}, { ink: 0x26304a }], 'cannondale-beast-of-the-east-91': [0x5a3a6a, 0xd8b06a, { slope: 4 }],
  'ritchey-p23-91': [0xe9e2cf, 0xb8432c, {}, { ink: 0xb8432c }], 'ritchey-outback-89': [0x4a6a3a], 'ritchey-commando-86': [0x3a4048, 0xc9a24a, { chainstay: 0.485, calm: 5, kg: 2.6 }, { more: [{ a: ['ht', 0.45], b: ['st', 0.66], r: 9, bend: 0.04 }], fork: 'twin' }], 'ritchey-outback-20': [0x9a4a30, CREAM, {}, { fork: 'biplane' }],
  'fuji-sundance': [0xc9b7a0, null, {}, { ink: 0x3a4a5a, fork: 'flat' }], 'miyata-ridge-runner-87': [0x3a6a7a], 'univega-alpina-pro-90': [0xb86a7a, null, {}, { fork: 'biplane' }],
  'crust-romanceur': [0xc97a5a], 'crust-evasion': [0x4a6b6a, null, {}, { doubled: true, nameAt: 0.24, fork: 'segmented' }], 'crust-lightning-bolt': [0xe3bf4a, null, {}, { ink: 0x3a3026, fork: 'sloping', lug: SILVER }], 'crust-bombora': [0x8fb0a0, null, {}, { fork: 'twin' }], 'crust-scapegoat': [0x7a5a3a, null, {}, { arc: 0.02, fork: 'round' }],
  'crust-wombat': [0xd8c8a8, null, {}, { ink: 0x6a3a26 }], 'crust-noreaster': [0xe0b23a, null, { longer: 0.02, calm: 32, slope: 4, kg: 2.6 }, { doubled: true, ink: 0x3a3026 }], 'crust-dreamer': [0x2f3a5a, null, {}, { ink: 0xe9cfa0, fork: 'sloping' }], 'crust-malocchio': [0x6a2430, null, {}, { fork: 'flat', oval: true, hook: true, sweptFork: false }], 'crust-feral': [0xa87a4a, 0x3a2a1a, {}, { scheme: 'crackle', fork: 'twin' }],
  'surly-long-haul-trucker': [0x6a7a5a, null, { chainstay: 0.462, level: 1 }, { uni: false, fork: 'sloping' }], 'surly-bridge-club': [0xc9683a], 'surly-ogre': [0x5a5348], 'surly-karate-monkey': [0xdad4c4, null, {}, { ink: 0x2a2a2e }], 'surly-troll': [0x7a8a3a], 'surly-krampus': [0x3a3244, null, {}, { uni: false, fork: 'segmented' }],
  'surly-cross-check': [0x4f6f86, null, { level: 1 }, { uni: false, fork: 'sloping' }], 'surly-pack-rat': [0x8a7a5a, null, { level: 1, chainstay: 0.456, calm: 18, kg: 2.5 }, { uni: false, fork: 'flat' }], 'surly-grappler': [0xa33a2c], 'surly-steamroller': [0xd9c9a4, null, { level: 1, chainstay: 0.405 }, { ink: 0x5a2a1e, uni: false, fork: 'twin' }], 'surly-1x1': [0x3f4a50, null, { chainstay: 0.41, calm: -2, kg: 2.1 }], 'surly-pugsley': [0xc9d3d6, null, { level: 1, long: 22 }, { ink: 0x2a3a48 }],
  'surly-ice-cream-truck': [0xf0c8c0, null, { slope: 11, long: 36 }, { ink: 0x6a3a3a }], 'surly-wednesday': [0x4a5a6a, null, { slope: 7, long: 30 }],
  'rivendell-clem-smith-jr': [0x8aa05a, null, {}, { step: 0.62, lowStays: 0.2, level: true }], 'rivendell-appaloosa': [0xc08a4a], 'rivendell-atlantis': [0x6f94a8], 'rivendell-atlantis-650b': [0x4f7a86], 'rivendell-sam-hillborne': [0x5a6b3a],
  'rivendell-gus-boots-willsen': [0x3f5a78, null, {}, { swoop: 0.71 }], 'rivendell-wolbis-slugstone': [0xb87a6a, null, {}, { more: [{ a: ['ht', 0.62], b: ['st', 0.78], r: 11 }] }],
  'rivendell-hunqapillar': [0x6a4a34, 0xd8b06a, {}, { more: [{ a: ['ht', 0.6], b: ['st', 0.6], r: 11.5 }] }], 'rivendell-platypus': [0xb04a3a, null, {}, { step: 0.5, lowStays: 0.16, mixte: true, level: true, band: null }],
  'black-mountain-monstercross': [0x7a5236, null, { chainstay: 0.445 }], 'marin-pine-mountain-90': [0x2f5a4a], 'marin-bear-valley-93': [0x8a4a3a, null, {}, { uni: false, fork: 'round' }], 'marin-eldridge-grade-93': [0x4a5a8a],
  'rocky-mountain-blizzard-92': [0xe6e6e0, 0x2f5d4a, { slope: 5, longer: 0.022, chainstay: 0.42, seatAngle: 74.5, calm: 3 }, { ink: 0x2f5d4a }], 'rocky-mountain-fusion-92': [0x2a4a3a, 0xe0b23a, { slope: 5 }],
  'schwinn-high-sierra-86': [0x7a2f34], 'ross-mt-hood-85': [0x4a6a86, null, {}, { fork: 'twin' }], 'schwinn-crisscross-94': [0x5a7a5a, null, {}, { fork: 'sloping' }],
  'diamondback-apex-89': [0xe8e4d8, 0xc23a2a, { slope: 4 }, { ink: 0xc23a2a }], 'diamondback-ascent-87': [0x2a3a5a, 0xe0b23a, {}, { uni: false, fork: 'box' }],
  'gary-fisher-hoo-koo-e-koo-92': [0xe58a4a, 0x4a2a6a, { slope: 5 }], 'gary-fisher-tassajara-95': [0x7a9a4a, 0x2a4a4a, {}, { fork: 'biplane' }],
  'klein-attitude-91': [0x2fa39a, 0xf07a5a, { slope: 4.5 }], 'klein-adroit-95': [0xe8b84a, 0xb83a7a, { slope: 5 }, { fork: 'round' }],
  'tumbleweed-stargazer': [0x3a3a5a], 'tumbleweed-prospector': [0xb8703a, null, {}, { fork: 'segmented' }], 'tumbleweed-sunliner': [0xe3c27a, null, {}, { ink: 0x7a3a2a }],
  'bontrager-privateer-93': [0x2a2a2e, 0xb8432c, { slope: 6 }], 'yeti-fro-91': [0xe85a3a, null, { slope: 3.5, longer: -0.008, chainstay: 0.41, calm: -5, kg: 1.85, spring: 0.9 }],
  'salsa-ala-carte-91': [0x2f6fa0, null, { slope: 3, chainstay: 0.466, calm: 5, kg: 2.4 }, { bosses: { down: 2, fork: 3 } }], 'salsa-mukluk': [0x9a2f34, null, { slope: 9, long: 34 }],
  'merlin-mountain-90': [0xaaaeb3], 'ibis-mojo-93': [0x7a9a8a, null, { slope: 4, chainstay: 0.43, calm: -3, kg: 1.95 }, { glide: 0.022, bow: 0.012, ink: 0xf3efe2 }],
  'breezer-lightning-91': [0xc9b04a, null, {}, { fork: 'segmented' }], 'breezer-series-1-77': [0x2f4f6a, null, {}, { more: [{ rail: ['ht', 0.45], to: 0.2, r: 7, bow: 0 }] }],
  'velo-orange-piolet': [0x3f5a4a], 'velo-orange-neutrino': [0xe58f6a, null, {}, { fork: null, uni: true }],
  'crumbworks-chunk': [0x8a8f94, null, {}, { step: 0.6, lowStays: 0.33, ink: 0xc9a24a, badge: 0xc9a24a }],
  'stridsland-beachcomber': [0x3f6f73, null, {}, { ink: 0xe9dcb8 }], 'stridsland-barge': [0x7a3a2a], 'stridsland-boom-boat': [0xe9e2cf, null, {}, { ink: 0x3f6f73 }],
  'all-city-space-horse': [0x2a3a4a, 0xf0a98a], 'all-city-gorilla-monsoon': [0x6a7f8a, 0xe8d24a, {}, { fork: 'sloping' }], 'all-city-log-lady': [0x4a5a3a, 0xe58fa8], 'all-city-macho-king': [0xe9c0c8, 0x7a2f4a, { chainstay: 0.42, bbDrop: 0.056, longer: -0.006, kg: 1.8 }, { ink: 0x7a2f4a }],
  'rune-knightwood': [0x7a1f2a, null, {}, { lug: 0xc8b26a, ink: 0xc8b26a }], 'bianchi-pista-10': [0x9fc4dc],
  'jones-plus-lwb': [0xe0a83a, null, {}, { ink: 0x3a2a1a }], 'hudski-dualist': [0xe9e2cf, 0x3f6f73, {}, { ink: 0x3f6f73 }],
  'omnium-cargo': [0xc23a2a, 0xe9e2cf], 'omnium-mini-max': [0x3f7a6a, 0xe9e2cf],
  'raleigh-super-course-74': [0x3a5a3a], 'iced-out-bust-down': [],
};

// No fat tubes on any of them (Finn, 2026-12-28, of the first pictures of the fat aluminum ones: "these all look really ugly to me, I think the big tubes just aren't my thing").
const THIN = 1.05;
// A little more room for tires than the real ones had, in mm (Finn, 2026-12-28: "a little more clearance on old frames (or have the option to bend frame/dimple chainstays)"; the option is DIMPLED in catalogue.js).
const MORE = 5;
// Air between the widest tire a fat or plus frame takes and its seat tube, over the 3 mm every frame has, in mm (Finn, 2026-12-28: "fat bike rear tire clearance is too tight"; it was 3 to 12).
const BEHIND = 16;
// How far up the saddle sits, at its lowest, over where a post is drawn (mm, geometry.js lowestPost). A flat top tube makes a tall frame: past this one slopes a little, so that a rider of 5'7" still gets the saddle where the legs want it.
const LOWEST = 25;

// Each keeps the trail it had, so it steers as it did: the feel of every frame was tuned (docs/riding.md). The head angle follows from that and the new fork.
// The top tube's height at the seat tube follows from how flat it is; the fork is as short as the widest tire it already took allows (Finn, of the Open Face: "Just make the fork less long").
export function redraw(f) {
  const own = OWN[f.id]; if (!own) return;
  const [color, second, mine = {}, look = {}] = own, [house, style] = HOUSE[f.by] ?? [{ keep: true }, {}], { keep, level, slope, long = 0, lift = 0, calm = 0, longer = 0, ...n } = { ...house, ...mine };
  const front = q => (clearances(q).front - RIM[q.wheel]) * 1000, had = f.plus || f.fatTyres ? room(f) + 0.5 : Math.min(room(f) + 0.5 + MORE, 76);   // (76: a 2.8" tire on a 30 mm rim, once a framebuilder has dimpled the chainstays)
  if (color != null) f.color = color;
  f.fat = Math.min(f.fat, THIN); delete f.triple; delete f.forkColor; delete f.above;
  if (!keep && f.wheel !== '20') {
    const R = RIM[f.wheel] + 0.05, trail = (R * Math.cos(rad(f.headAngle)) - f.rake) / Math.sin(rad(f.headAngle)) + calm / 1000, most = f.by === 'thistledown' ? n.rake : f.rake + 0.01;
    Object.assign(f, n); f.stack += lift; f.reach += longer; f.rake = Math.min(f.rake, most);
    for (f.headAngle = 63; f.headAngle < 74.5 && (R * Math.cos(rad(f.headAngle)) - f.rake) / Math.sin(rad(f.headAngle)) > trail;) f.headAngle += 0.05;
    f.drop = 0.034; f.headTube = 0.28;
    while (front(f) < had + long && f.headTube > 0.08) f.headTube -= 0.0004;
    f.seatTube = (f.stack - f.drop * Math.sin(rad(f.headAngle))) / Math.sin(rad(f.seatAngle)) * level;
    if (slope) { const t = Math.tan(rad(slope)), a = rad(f.headAngle), b = rad(f.seatAngle); f.seatTube = (f.stack - f.drop * Math.sin(a) - t * (f.reach + f.drop * Math.cos(a))) / (Math.sin(b) + t * Math.cos(b)); }
    while (lowestPost(f) > LOWEST && f.seatTube > 0.4) f.seatTube -= 0.004;
    if (f.takes && !f.plus) f.takes = Object.fromEntries(Object.entries(f.takes).map(([w, mm]) => [w, mm + MORE]));
    while (room(f) < Math.floor(had) && f.chainstay < 0.52 && room({ ...f, chainstay: f.chainstay + 0.004 }) > room(f)) f.chainstay += 0.002;   // only where the seat tube is what's in the way
    if (f.fatTyres || f.plus) while (f.chainstay < 0.52 && (c => c.rear + c.slot)(clearances(f)) < RIM[f.wheel] + (Math.floor(had) + BEHIND) / 1000) f.chainstay += 0.002;
    if (long) f.widest = Math.floor(had);   // the longer fork is air over the tire, not room for a wider one
  }
  const [says, ...lore] = TALES[f.id]; f.says = says; f.lore = lore;
  f.look = { fresh: true, ...style, ...(second != null && { second }), ...look };
}
