// Gardens to go and see (Finn, 2026-12-28: "and a botanical garden or two"; "just stuff that artfully accentuates the world and builds it into this beautiful dream"; "lovely at any pace of traversal"; then, having
// seen the first two: "make once around somewhere besides the lavender field. also more stuff like that in the early maps in the story").
//   Perennial, on Loch Ring's west shore at Ardmore: a boat that was never launched, turned over and glazed, warm inside, planted by somebody from Braze Peak who came for two weeks and was cold for both. You
//     can ride in at the stern and out at the bow. After dark it is a lantern on the shore.
//   Once Around, on the edge of town on Little Ringham: a ring to ride with twelve beds along it, a month each, so that one of them is always out. Planted by whoever wrote the timetable for forty years.
//   Hoops, on Little Ringham's far side: a tunnel of old rims with creeper over it, red in October, with a bell on each hoop that rings as you go under: slowly it is a scale, fast it is a run.
//   First to Thaw, on Wrenchberg: half a round of wall with its back to the north and a seat along it, where the snow never lies, and round it all that looks its best against snow.
//   Blue Floor, on High Flange off Garden Path: white birches with a path winding through, and in April and May the floor of it is the sky.
// Here: where everything is, what is solid, what grows in which bed and what is said. No rendering, no dice. gardensMesh.js draws them and says what there is to do. docs/gardens.md.
// Laid last (main.js, check.mjs), on ground nothing has, so nothing placed before them moves. Metres; a way `a` looks along (sin a, cos a). The shapes, the planting, the people and the words are made up.
import { MAP_ID } from './maps.js';
import { LOW } from './flora.js';

const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const GARDENS = { hull: null, ring: null, hoops: null, thaw: null, wood: null };                                // what is laid on this map

// ---- What a gardener grows that nothing in the wild does: kinds as in flora.js, drawn by plants.js. Months from 1 March. ----
const G = (name, latin, shape, note, more) => ({ name, latin, shape, note, ...more });
export const GROWN = {
  snowdrop: G('Snowdrop', 'Galanthus nivalis', ['stalks', { n: 11, h: 0.17, leaf: 0, head: 'droop', hs: 0.065, base: 5 }], 'Comes up through snow as if nobody had mentioned it.', { c: [0x5f8f62, 0x6a9a6c], fl: [0xfafaf6], ft: [-2.2, 0.4], die: true, ever: true }),
  aconite: G('Winter aconite', 'Eranthis hyemalis', ['stalks', { n: 12, h: 0.13, leaf: 0, head: 'daisy', hs: 0.06, base: 4 }], 'A yellow button in a green ruff, open for about an hour of sun.', { c: [0x5f9444, 0x6a9e4e], fl: [0xf8d820], ft: [-2, 0.3], ever: true }),
  hellebore: G('Lenten rose', 'Helleborus orientalis', ['stalks', { n: 7, h: 0.42, leaf: 3, head: 'droop', hs: 0.12, base: 6, wide: 1.6 }], 'Hangs its head. Lift one up and look: freckles.', { c: [0x3f6a40, 0x4a764a], ever: true, fl: [0xc88aa4, 0xe8dcd4, 0x8a4668], ft: [-3, 1.2] }),
  crocus: G('Crocus', 'Crocus tommasinianus', ['stalks', { n: 13, h: 0.13, leaf: 0, head: 'ball', hs: 0.075, base: 4 }], 'Shut in the shade, wide open in the sun, like most of us.', { c: [0x6a9a54, 0x74a45e], fl: [0x9a6ad0, 0xb48ae0, 0xf4b428], ft: [-0.6, 0.9], die: true }),
  daffodil: G('Daffodil', 'Narcissus pseudonarcissus', ['stalks', { n: 8, h: 0.4, leaf: 0, head: 'daisy', hs: 0.105, base: 7 }], 'Every one of them facing the same way, like people at a bus stop.', { c: [0x5f9450, 0x6a9e5a], fl: [0xf8d428, 0xfae46a], ft: [0, 1.6], die: true }),
  tulip: G('Tulip', 'Tulipa gesneriana', ['stalks', { n: 8, h: 0.44, leaf: 0, head: 'ball', hs: 0.12, base: 5, wide: 1.5 }], 'Once worth more than a house, once.', { c: [0x6a9a64, 0x74a46e], fl: [0xe0402c, 0xf4a02c, 0xe87898, 0xf6ece0], ft: [1, 2.4], die: true }),
  peony: G('Peony', 'Paeonia lactiflora', ['shrub', { w: 0.6, h: 0.85, n: 5, dots: 8, big: 5, above: true }], 'All year getting ready, and then it rains.', { c: [0x3f7a3c, 0x4a8446], a: [0xa8603c], fl: [0xe87aa4, 0xf4c0d0, 0xd84878], ft: [2, 3.6], die: true, w: 0x8a4a44 }),
  allium: G('Allium', 'Allium hollandicum', ['stalks', { n: 5, h: 0.95, leaf: 0, head: 'ball', hs: 0.21, base: 5 }], 'An onion with ambitions.', { c: [0x6a9a58, 0x74a462], fl: [0x9a58c8, 0xa86ad4], ft: [2, 4], die: true, keep: true }),
  poppy: G('Field poppy', 'Papaver rhoeas', ['stalks', { n: 9, h: 0.55, leaf: 2, head: 'daisy', hs: 0.12 }], 'A red so thin you can see the weather through it.', { c: [0x6a9a50, 0x749e5a], fl: [0xe0301c, 0xec4428], ft: [2.6, 4.8], die: true }),
  rose: G('Shrub rose', 'Rosa ‘Old Ring’', ['shrub', { w: 0.8, h: 1.25, n: 5, stems: 4, dots: 16, big: 3.6 }], 'Smells like a rose, which is rarer than you would think.', { c: [0x3f7238, 0x4a7c42], a: [0xa8763c], w: 0x6a5a48, fl: [0xf0a0b0, 0xf6d0c4, 0xd83c50], ft: [2.8, 6.6] }),
  lavender: G('Lavender', 'Lavandula angustifolia', ['stalks', { n: 18, h: 0.55, leaf: 1, head: 'spire', hs: 0.16, base: 5, thin: true }], 'The rest of the field is what this one is a sample of.', { c: [0x8a9c7a, 0x94a684], ever: true, fl: [0x8a68c8, 0x9a7ad4], ft: [3, 6] }),
  sunflower: G('Sunflower', 'Helianthus annuus', ['stalks', { n: 3, h: 2.1, leaf: 7, head: 'daisy', hs: 0.3 }], 'Follows the sun all day, and at night turns back round to wait for it.', { c: [0x5f8f3c, 0x6a9a46], fl: [0xf8c81c, 0xf4b418], ft: [4, 6.6], a: [0x9a8248], die: true, keep: true }),
  dahlia: G('Dahlia', 'Dahlia pinnata', ['stalks', { n: 6, h: 0.95, leaf: 6, head: 'ball', hs: 0.2 }], 'As if somebody had folded it.', { c: [0x3f7238, 0x4a7c42], fl: [0xd83020, 0xf0782a, 0x8a2050, 0xf4c0a0], ft: [4.6, 7.9], die: true }),
  mum: G('Chrysanthemum', 'Chrysanthemum morifolium', ['shrub', { w: 0.55, h: 0.6, n: 5, dots: 30, big: 2.4, above: true }], 'Waits till everybody else has gone home.', { c: [0x4f7a44, 0x5a844e], fl: [0xd8722c, 0xf0b83a, 0xa83a34], ft: [6.4, 9.2], ever: true }),
  cyclamen: G('Ivy-leaved cyclamen', 'Cyclamen hederifolium', ['clover', { n: 9, r: 0.3, h: 0.12, dots: 9, big: 1.8 }], 'Pink moths under the trees, flying backward.', { c: [0x4a7a50, 0x6a9470], ever: true, fl: [0xe890b8, 0xf0b0cc], ft: [5.6, 8.6] }),
  heathwinter: G('Winter heath', 'Erica carnea', ['tufts', { n: 14, h: 0.34, r: 0.45 }], 'The bees’ January sale.', { c: [0x5a7a46, 0x64844e], ever: true, fl: [0xd8609a, 0xe884b4], ft: [-3.4, 1.4] }),
};

// ---- Once Around: twelve beds from March, clockwise as seen from above. `low` grows inside the ring, `tall` outside it, the front row first. ----
const ROUND = { x: -220, z: 115 };
export const YEAR = [
  { low: ['daffodil', 'crocus', 'poppymat'], tall: ['daffodil', 'asphodel', 'hazelwood', 'tsubaki'] },
  { low: ['tulip', 'bluebell', 'wildgarlic'], tall: ['bluebell', 'tulip', 'redbud', 'shadbush'] },
  { low: ['allium', 'blueflag', 'tulip'], tall: ['allium', 'peony', 'yamatsutsuji', 'crabapple'] },
  { low: ['peony', 'columbine', 'poppy'], tall: ['poppy', 'foxglove', 'rose', 'ajisai'] },
  { low: ['poppy', 'lavender', 'milkweed'], tall: ['lavender', 'bergamot', 'fireweed', 'rose'] },
  { low: ['queenanne', 'blazingstar', 'coneflower'], tall: ['blazingstar', 'goldenrod', 'joepye', 'sunflower'] },
  { low: ['higanbana', 'aster', 'heather'], tall: ['aster', 'dahlia', 'susuki', 'sunflower'] },
  { low: ['mum', 'dahlia', 'cyclamen'], tall: ['dahlia', 'mum', 'bluestem', 'witchhazel'] },
  { low: ['mum', 'cyclamen', 'bluestem'], tall: ['mum', 'bluestem', 'murasaki', 'strawberrytree'] },
  { low: ['heathwinter', 'hellebore', 'christmasfern'], tall: ['heathwinter', 'christmasfern', 'winterberry', 'redosier'] },
  { low: ['snowdrop', 'heathwinter', 'hellebore'], tall: ['snowdrop', 'hellebore', 'redosier', 'tsubaki'] },
  { low: ['aconite', 'snowdrop', 'crocus'], tall: ['aconite', 'heathwinter', 'hazelwood', 'winterberry'] },
];
export const R = { hub: 4, in0: 4.7, in1: 9.1, path: 10.9, half: 1.55, out0: 12.7, out1: 18.2, edge: 19 };        // how far out each thing is
const COVER = ['wildginger', 'christmasfern', 'redwoodsorrel', 'cyclamen'];      // evergreen, all four
const SPOKE = 0.85, SEAM = 0.16;                                                  // half the width of a way through, and of the grass between two months
// Is there a way through at the start of month i? At the four corners of the year inside the ring, and at two of them outside it.
export const openAt = (i, outer) => outer ? i % 6 === 0 : i % 3 === 0;
export const monthAngle = i => GARDENS.ring.a0 + i * PI / 6;
// Where month i's bed starts and ends at radius r.
export function wedge(i, r, outer) { const g = k => (openAt(k % 12, outer) ? (outer ? R.half : SPOKE) : SEAM) / r; return [monthAngle(i) + g(i), monthAngle(i + 1) - g(i + 1)]; }
export const ringAt = (a, r) => [GARDENS.ring.x + Math.sin(a) * r, GARDENS.ring.z + Math.cos(a) * r];
// Everything planted in month i: [x, z, size, id]. In drifts, the low ones to the front.
export function planted(i) {
  const B = YEAR[i], out = [];
  const row = (r, ids, gap, outer, s) => { const [a, b] = wedge(i, r, outer), n = Math.max(1, Math.round((b - a) * r / gap)); for (let k = 0; k < n; k++) { const h = i * 91 + r * 17 + k * 3.1, t = (k + 0.5 + (hash(h) - 0.5) * 0.6) / n, id = ids[Math.floor(clamp(t + (hash(h + 1) - 0.5) * 0.34, 0, 0.999) * ids.length)]; out.push([...ringAt(a + (b - a) * t, r + (hash(h + 2) - 0.5) * 0.35), (0.9 + 0.25 * hash(h + 3)) * s, id]); } };
  const [l0, l1, l2] = B.low, [t0, t1, t2, t3] = B.tall;
  row(8.65, [l0, l0, l1], 0.42, false, 1); row(8.0, [l1, l0, l0], 0.46, false, 1); row(7.3, [l1, l1, l2], 0.5, false, 1); row(6.5, [l2, l1], 0.5, false, 1.05); row(5.7, [l2, l2, l0], 0.55, false, 1.05);
  // (a small tree, only at the back, and a few of them, so that you can see across)
  const small = id => (GROWN[id] ?? LOW[id]).shape[0] === 'small', trees = [t1, t2, t3].filter(small), rest = [t0, t1, t2, t3].filter(id => !small(id));
  row(13.15, [t0, t0, t1], 0.45, true, 1); row(13.85, [t1, t0], 0.5, true, 1); row(14.6, [t1, t1, t2].filter(id => !small(id)).concat(t0), 0.65, true, 1.05); row(15.5, rest.slice(1).length ? rest.slice(1) : rest, 0.85, true, 1.05); row(16.4, rest.slice(-1), 1.1, true, 1.05); if (trees.length) row(17.1, trees, 2.9, true, 1);
  // and between them all, what keeps the earth covered when nothing is out
  for (const [r, o] of [[8.3, false], [7.6, false], [6.9, false], [6.1, false], [5.3, false], [13.5, true], [14.3, true], [15.1, true], [16, true], [16.8, true], [17.6, true]]) row(r, [COVER[i % 4], COVER[(i + 1) % 4], COVER[i % 4]], 0.55, o, 0.95);
  return out;
}
export const MAPLE = ['vinemaple', 1.6];                                        // in the middle: every season has something for it to do
export const YEWS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];                             // clipped yews at the seams between months, out at the back
export const LANTERNS = [0, 3, 6, 9];                                             // at the four corners of the year

// ---- Perennial. In its own frame v runs from the stern (-L / 2) to the bow, u to the right of that. ----
const SHORE = { x: -683, z: 640, a: 0.52 };
export const HULL = { L: 24, way: 1.35, door: [1.35, 2.7], bed: 0.5, bay: 1.75 };   // way: half the width of the aisle; bed: how high the beds are; bay: half the length of the open place amidships
export const widthAt = t => t < 0.45 ? 3.7 + Math.sin(t / 0.45 * PI / 2) : 1.6 + 3.1 * Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.55) ** 2.2));      // from the middle to the rail, t from stern to bow
export const highAt = t => 4.7 + 0.7 * Math.sin(PI * t) - (t > 0.78 ? 1.2 * ((t - 0.78) / 0.22) ** 2 : 0);
export const skin = (t, k, s) => { const a = k * PI / 2; return [s * widthAt(t) * Math.cos(a) ** 0.72, highAt(t) * Math.sin(a) ** 0.86, -HULL.L / 2 + HULL.L * t]; };      // k from the rail (0) to the keel (1)
export const hullAt = (u, v) => { const { x, z, a } = GARDENS.hull, s = Math.sin(a), c = Math.cos(a); return [x + c * u + s * v, z - s * u + c * v]; };
export const hullIn = (X, Z) => { const { x, z, a } = GARDENS.hull, s = Math.sin(a), c = Math.cos(a); return [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c]; };
const inHull = v => widthAt((v + HULL.L / 2) / HULL.L);
// The beds: which island each is from, the side it is on, from v0 to v1, and what grows in it, [kind, how many, size], the tall ones first; soil is its colour.
export const BEDS = [
  { from: 'fattire', what: 'the cays', s: -1, v0: -11.3, v1: -6.7, soil: 0xd8c49a, grow: [['screwpine', 1, 0.95], ['fanpalm', 1, 0.8], ['bougainvillea', 3, 0.85], ['palmetto', 3, 1], ['beachmorning', 6, 0.8]] },
  { from: 'homespoke', what: 'the slabs', s: 1, v0: -11.3, v1: -6.7, soil: 0xc07a4c, grow: [['organpipe', 2, 1], ['ocotillo', 1, 0.8], ['silvercholla', 2, 0.8], ['agave', 2, 0.75], ['barrelcactus', 4, 0.9], ['pricklypear', 3, 1], ['hedgehog', 5, 1.1]] },
  { from: 'volcano', what: 'the wet side', s: -1, v0: -6.4, v1: -1.9, soil: 0x3a2c24, grow: [['hapuu', 2, 1.05], ['banana', 1, 1], ['ginger', 5, 0.95], ['birdsnest', 5, 0.95], ['uluhe', 5, 0.8]] },
  { from: 'volcano', what: 'the gully', s: 1, v0: -6.4, v1: -1.9, soil: 0x3a2c24, grow: [['banana', 2, 1.1], ['heliconia', 4, 1], ['taro', 6, 0.9], ['ti', 3, 1], ['birdsnest', 3, 0.8]] },
  { from: 'volcano', what: 'the gardens', s: -1, v0: 1.9, v1: 6.3, soil: 0x3a2c24, grow: [['hapuu', 1, 1.1], ['hibiscusbush', 3, 0.9], ['heliconia', 3, 0.95], ['ti', 4, 1], ['taro', 5, 0.8]] },
  { from: 'fattire', what: 'the wet end', s: 1, v0: 1.9, v1: 6.3, soil: 0x4a3828, grow: [['banana', 1, 1.05], ['fanpalm', 1, 0.75], ['bougainvillea', 2, 0.85], ['ginger', 4, 0.9], ['birdsnest', 4, 0.9], ['palmetto', 2, 1]] },
  { from: 'strade', what: 'the walls', s: -1, v0: 6.6, v1: 10.6, soil: 0xb8a07c, grow: [['fig', 1, 0.75], ['strawberrytree', 1, 0.6], ['acanthus', 3, 0.9], ['rosemary', 5, 0.9], ['lavender', 4, 0.8]] },
  { from: 'volcano', what: 'the cinders', s: 1, v0: 6.6, v1: 10.6, soil: 0x2a2628, grow: [['silversword', 7, 1.15], ['ohelo', 5, 0.9], ['pili', 4, 0.8]] },
];
// Everything planted in it, in its own frame: [u, v, size, id]. The tall ones to the back, under the high part of the roof.
export function potted(i) {
  const B = BEDS[i], out = [], n = B.grow.length;
  B.grow.forEach(([id, many, size], q) => { for (let k = 0; k < many; k++) { const h = i * 53 + q * 17 + k * 5.3, v = B.v0 + 0.45 + (B.v1 - B.v0 - 0.9) * (k + 0.5 + (hash(h) - 0.5) * 0.5 + (q % 2 ? 0.18 : -0.12)) / many, deep = inHull(v) - HULL.way - 0.75, back = n < 2 ? 0.5 : 1 - q / (n - 1); out.push([B.s * (HULL.way + 0.35 + deep * clamp(0.62 * back + 0.3 * hash(h + 1), 0.02, 0.72)), clamp(v, B.v0 + 0.35, B.v1 - 0.35), size * (0.92 + 0.16 * hash(h + 2)), id]); } });
  return out;
}

// ---- Who keeps them, and what they say. ----
export const NOE = { n: 'Noe', u: -2.35, v: -0.5, kit: { head: 'bucket', top: 'pocket-tee-brown', bottoms: 'trunks', socks: 'none', shoes: 'docs' }, look: { skin: 4, hair: 'long', hairColor: 'black', beard: 'none', height: 168 } };
export const LORNE = { n: 'Lorne', kit: { head: 'mill-cap', top: 'thermal', over: 'cardigan', bottoms: 'work-pants', socks: 'crew-white', shoes: 'docs', eyes: 'wire-specs' }, look: { skin: 2, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 174 } };
export const SAYS = {
  noe: home => [`I came over from ${home} for two weeks. I was cold for two weeks.`, 'Someone had ribs and no order for a boat. I had seeds and no roof.', 'It always rains at eleven, at home. Pull the cord.', 'Nothing in here has ever seen a scarf.'],
  night: 'The boats steer in by it now. Nobody asked me.',
  lorne: ['Forty years I wrote the timetable. Nothing ran to it. So I planted one.', 'It goes round once a year. You may go faster.', 'The bluebells have never once been late. Or early.', 'There’s always something in.'],
  loop: ['It goes round once a year. You may go faster.', 'There’s always something in.'],      // Lorne's in Story mode, where being late is somebody else's subject
};

// ---- The three small ones. In each one's own frame v runs along the way it faces and u to the right of that. ----
const frame = o => { const s = Math.sin(o.a), c = Math.cos(o.a); return (u, v) => [o.x + c * u + s * v, o.z - s * u + c * v]; };
export const HOOPS = { n: 13, gap: 1.75, w: 1.75, h: 3.1 };                       // how many, how far apart, half their width, how high
export const THAW = { r: 6.6, floor: 5, wide: 1.72, high: 2.2 };                  // the wall's radius, the paving's, how far round to each side it goes from the middle of its back (radians)
export const WOOD = { r: 17 };
export const windAt = v => 3.4 * Math.sin(v / WOOD.r * PI * 0.95);                // how far the path through the birches is from straight
export const birches = o => { const out = [], at = frame(o); for (let i = 0; i < 240 && out.length < 24; i++) { const a = hash(i + 0.7) * TAU, r = Math.sqrt(hash(i * 1.9 + 3)) * WOOD.r, u = Math.sin(a) * r, v = Math.cos(a) * r; if (Math.abs(u - windAt(v)) < 2.3 || out.some(q => Math.hypot(q.u - u, q.v - v) < 3.7)) continue; const [x, z] = at(u, v); out.push({ u, v, x, z, size: 0.72 + 0.3 * hash(i * 3.3) }); } return out; };
// What grows in each: [x, z, size, id].
export function smallPlants(k) {
  const o = GARDENS[k], at = o.at, out = [];
  if (k === 'hoops') { for (let i = 0; i < 46; i++) for (const e of [-1, 1]) { const v = (i / 45 - 0.5) * HOOPS.n * HOOPS.gap, h = i * 2.3 + e; out.push([...at(e * (HOOPS.w + 0.35 + 0.5 * hash(h)), v), 0.85 + 0.3 * hash(h + 1), ['christmasfern', 'cyclamen', 'wildginger', 'aster', 'bluebell'][Math.floor(hash(h + 2) * 5)]]); } }
  if (k === 'thaw') {
    for (let i = 0; i < 25; i++) { const a = PI + (i / 24 - 0.5) * 2 * (THAW.wide + 0.12), h = i * 3.7; out.push([...at(Math.sin(a) * (THAW.r + 1.25 + 0.4 * hash(h)), Math.cos(a) * (THAW.r + 1.25 + 0.4 * hash(h))), 1.05 + 0.25 * hash(h + 1), ['redosier', 'winterberry', 'witchhazel', 'redosier', 'winterberry'][i % 5]]); }
    for (const e of [-1, 1]) for (let i = 0; i < 44; i++) { const a = e * (0.32 + 0.98 * hash(i * 1.7 + e)), q = 5.3 + 1.7 * hash(i * 2.9 + e), id = ['snowdrop', 'heathwinter', 'hellebore', 'aconite', 'heathwinter', 'crocus', 'cyclamen'][Math.floor(clamp((q - 5.3) / 1.7 * 0.6 + 0.4 * hash(i * 4.1), 0, 0.99) * 7)]; out.push([...at(Math.sin(a) * q, Math.cos(a) * q), 1 + 0.3 * hash(i), id]); }
  }
  if (k === 'wood') for (let i = 0; i < 1500; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 1500) * (WOOD.r + 0.6), u = Math.sin(a) * r + (hash(i) - 0.5) * 0.7, v = Math.cos(a) * r + (hash(i + 0.5) - 0.5) * 0.7, d = Math.abs(u - windAt(v)); if (d < 1.15) continue; const n = hash(i * 1.3); out.push([...at(u, v), 1.05 + 0.45 * hash(i * 2.1), d < 1.9 && n < 0.5 ? 'wildgarlic' : n < 0.8 ? 'bluebell' : n < 0.86 ? 'christmasfern' : n < 0.91 ? 'wildginger' : n < 0.95 ? 'snowdrop' : 'cyclamen']); }
  return out;
}
GROWN.creeper = G('Virginia creeper', 'Parthenocissus quinquefolia', ['shrub', { w: 0.62, h: 0.75, n: 5, dots: 9 }], 'Goes up anything. In October it goes off like a fire bell.', { c: [0x4f8a3c, 0x5a9446], a: [0xc8281c, 0xe04424, 0xa81e2c], w: 0x6a5040, fr: [0x2c3258], fm: [6, 10] });
// The creeper over the hoops: [x, z, size, height over the ground].
export const creeper = () => { const o = GARDENS.hoops, out = []; for (let i = 0; i < HOOPS.n * 21; i++) { const k = (i % 21 + 0.5) / 21, v = (Math.floor(i / 21) + hash(i) - HOOPS.n / 2 + 0.05) * HOOPS.gap * 0.96, a = PI * k; if (hash(i * 2.7) < 0.12) continue; out.push([...o.at(-Math.cos(a) * (HOOPS.w + 0.2), v), 0.85 + 0.35 * hash(i * 1.9), HOOPS.h * Math.sin(a) ** 0.7 - 0.18]); } return out; };

// Called once, after everything that is laid; no dice. told: a told story was written without them.
export function layGardens(world, told = false) {
  if (told || Object.values(GARDENS).some(Boolean)) return GARDENS;
  const was = world.feetAt(null), g = (x, z) => world.height(x, z, false);
  // From (x, z), leaving along `a`, to the nearest trail: a point every metre or so.
  const lane = (x, z, a) => { let best = null; for (const p of world.PATHS) if (!p.gap && !p.bridge) for (let i = 0; i + 1 < p.pts.length; i += 2) { const d = Math.hypot(p.pts[i] - x - Math.sin(a) * 5, p.pts[i + 1] - z - Math.cos(a) * 5); if (!best || d < best[0]) best = [d, p.pts[i], p.pts[i + 1]]; }
    const [, X, Z] = best, l = Math.hypot(X - x, Z - z), cx = x + Math.sin(a) * l * 0.5, cz = z + Math.cos(a) * l * 0.5, out = [], n = Math.ceil(l); for (let i = 0; i <= n; i++) { const t = i / n; out.push((1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * X, (1 - t) ** 2 * z + 2 * t * (1 - t) * cz + t * t * Z); } return out; };
  const along = (pts, r) => { const L = []; for (let i = 0; i + 3 < pts.length; i += 2) L.push([...pts.slice(i, i + 4), r]); return L; };
  if (MAP_ID === 'highland') {
    const H = GARDENS.hull = { ...SHORE }, L = HULL.L, s = Math.sin(H.a), c = Math.cos(H.a), at = hullAt; let top = -Infinity; for (let v = -L / 2; v <= L / 2; v += 1) for (const u of [-1.3, 0, 1.3]) top = Math.max(top, g(...at(u, v))); for (const e of [-1, 1]) top = Math.max(top, g(...at(e * 3.5, 0)));
    H.y = top + 0.04; const box = (u, v, turn, w, d, high) => world.addSolid(...at(u, v), Math.sin(H.a + turn), Math.cos(H.a + turn), w / 2, d / 2, high, high === undefined ? undefined : H.y + high);
    H.ramps = [-1, 1].map(e => { const down = Math.max(0.05, H.y - Math.min(...[1, 2.5, 4].map(q => g(...at(0, e * (L / 2 + q)))))), l = Math.max(1.4, down / 0.13), [x, z] = at(0, e * (L / 2 + l / 2)); return { e, l, down, x, z }; });
    world.clearLanes([[...at(0, -L / 2 - 3), ...at(0, L / 2 + 3), 6.2]]);
    H.ways = H.ramps.map(r => lane(...at(0, r.e * (L / 2 + r.l * 0.6)), r.e > 0 ? H.a : H.a + PI)); world.clearLanes(H.ways.flatMap(p => along(p, 2)));
    for (let i = 0; i < 12; i++) for (const e of [-1, 1]) { const [u0, , v0] = skin(i / 12, 0, e), [u1, , v1] = skin((i + 1) / 12, 0, e); box((u0 + u1) / 2, (v0 + v1) / 2, Math.atan2(u1 - u0, v1 - v0), 0.24, Math.hypot(u1 - u0, v1 - v0) + 0.1); }
    for (const e of [-1, 1]) { const w = widthAt(0) - HULL.door[0], b = widthAt(1) - HULL.door[0]; box(e * (HULL.door[0] + w / 2), -L / 2, 0, w, 0.24); if (b > 0.1) box(e * (HULL.door[0] + b / 2), L / 2, 0, b, 0.24); }
    for (const B of BEDS) { const w = Math.min(inHull(B.v0), inHull(B.v1)) - HULL.way - 0.1; box(B.s * (HULL.way + 0.06 + w / 2), (B.v0 + B.v1) / 2, 0, w, B.v1 - B.v0, HULL.bed); }
    world.setFloors([{ k: 'hobby', x: H.x, z: H.z, s, c, hw: HULL.way, hd: L / 2, y: H.y, fall: 0 }, { k: 'hobby', x: H.x, z: H.z, s, c, hw: 4.3, hd: HULL.bay, y: H.y, fall: 0 },
      ...H.ramps.map(r => ({ k: 'hobby', x: r.x, z: r.z, s: s * r.e, c: c * r.e, hw: HULL.way, hd: r.l / 2, y: H.y - r.down / 2, fall: r.down / r.l }))]);
    { const [x, z] = at(3.55, 0); H.seats = [-0.55, 0.55].map(v => { const [X, Z] = at(3.5, v); return { x: X, z: Z, a: Math.atan2(-c, s), y: H.y + 0.45, n: 'Perennial' }; }); world.addSolid(x, z, s, c, 0.22, 0.95, 0.45, H.y + 0.45); }
  }
  if (MAP_ID === 'tutorial') {
    const O = GARDENS.ring = { ...ROUND, a0: 0 }, [d, p] = world.nearestPath(O.x, O.z); let best = null; for (let i = 0; i + 1 < p.pts.length; i += 2) { const q = Math.hypot(p.pts[i] - O.x, p.pts[i + 1] - O.z); if (!best || q < best[0]) best = [q, p.pts[i], p.pts[i + 1]]; }
    O.a0 = Math.atan2(best[1] - O.x, best[2] - O.z); O.d = d; O.y = g(O.x, O.z);
    world.clearLanes([[O.x - 0.5, O.z, O.x + 0.5, O.z, R.edge]]); O.ways = [0, 6].map(i => lane(...ringAt(monthAngle(i), R.edge - 0.4), monthAngle(i))); O.ways.length = 1; world.clearLanes(O.ways.flatMap(q => along(q, 2)));
    world.addSolid(O.x, O.z, 0, 1, 0.3, 0.3);                                     // the maple in the middle (MAPLE)
    O.seats = [0, 1, 2, 3, 4, 5].map(k => { const a = O.a0 + PI / 6 + k * PI / 3, [x, z] = ringAt(a, 1.75); return { x, z, a, y: g(x, z) + 0.45, n: 'Once Around' }; }); for (const q of O.seats) world.addSolid(q.x, q.z, Math.sin(q.a), Math.cos(q.a), 0.75, 0.22, 0.46, q.y);
    O.board = (() => { const a = O.a0 - 0.5, [x, z] = ringAt(a, 3.5); return { x, z, a, y: g(x, z) }; })(); world.addSolid(O.board.x, O.board.z, Math.sin(O.board.a), Math.cos(O.board.a), 1.35, 0.1);
    for (const i of YEWS) { const [x, z] = ringAt(monthAngle(i), 17.2); world.addSolid(x, z, 0, 1, 0.4, 0.4); }
    for (const i of LANTERNS) { const [x, z] = lanternAt(i); world.addSolid(x, z, 0, 1, 0.09, 0.09); }
    { const [x, z] = ringAt(O.a0 + 0.42, 3.6); O.lorne = [x, z, O.a0 + 0.42]; }
  }
  const small = (k, o) => { GARDENS[k] = o; o.at = frame(o); o.y = g(o.x, o.z); return o; };
  if (MAP_ID === 'tutorial') {
    const o = small('hoops', { x: 123, z: 233, a: 0 }), [, p, i] = world.nearestPath(o.x, o.z), j = clamp(i, 2, p.pts.length - 6); o.a = Math.atan2(p.pts[j + 4] - p.pts[j - 2], p.pts[j + 5] - p.pts[j - 1]); o.at = frame(o); const L = HOOPS.n * HOOPS.gap / 2 + 0.6;
    world.clearLanes([[...o.at(0, -L), ...o.at(0, L), 3.6]]); o.ways = [-1, 1].map(e => lane(...o.at(0, e * L), e > 0 ? o.a : o.a + PI)); for (let i = 0; i < HOOPS.n; i++) for (const e of [-1, 1]) world.addSolid(...o.at(e * HOOPS.w, (i - (HOOPS.n - 1) / 2) * HOOPS.gap), Math.sin(o.a), Math.cos(o.a), 0.05, 0.05);
  }
  if (MAP_ID === 'wheelhouse') {
    const o = small('thaw', { x: -326, z: -52, a: 0 }); world.clearLanes([[o.x - 0.5, o.z, o.x + 0.5, o.z, 9]]); o.ways = [lane(...o.at(0, 5), o.a)];      // (0 is south: the sun is on it all day)
    const n = 14; for (let i = 0; i < n; i++) { const a = PI + ((i + 0.5) / n - 0.5) * 2 * THAW.wide; world.addSolid(...o.at(Math.sin(a) * THAW.r, Math.cos(a) * THAW.r), Math.sin(o.a + a), Math.cos(o.a + a), THAW.r * THAW.wide / n + 0.06, 0.3, THAW.high, o.y + THAW.high); }
    o.seats = [-2, -1, 0, 1, 2].map(k => { const a = PI + k * 0.33, [x, z] = o.at(Math.sin(a) * 5.75, Math.cos(a) * 5.75); return { x, z, a: o.a + a - PI, y: g(x, z) + 0.45, n: 'First to Thaw' }; }); for (const q of o.seats) world.addSolid(q.x, q.z, Math.sin(q.a), Math.cos(q.a), 0.95, 0.24, 0.45, q.y);
  }
  if (MAP_ID === 'highflange') {
    const o = small('wood', { x: 120, z: 235, a: 0 }), [, p, i] = world.nearestPath(o.x, o.z), j = clamp(i, 2, p.pts.length - 6); o.a = Math.atan2(p.pts[j + 4] - p.pts[j - 2], p.pts[j + 5] - p.pts[j - 1]); o.at = frame(o);
    world.clearLanes([[o.x - 0.5, o.z, o.x + 0.5, o.z, WOOD.r]]); o.path = Array.from({ length: 35 }, (_, i) => o.at(windAt(i - 17), i - 17)); o.ways = [-1, 1].map(e => { const q = o.at(windAt(e * WOOD.r), e * WOOD.r), b = o.at(windAt(e * (WOOD.r - 1)), e * (WOOD.r - 1)); return lane(...q, Math.atan2(q[0] - b[0], q[1] - b[1])); });
    world.plantTrees(birches(o).map(t => [t.x, t.z, t.size, 1, 'silverbirch'])); { const u = windAt(3) - 2.6, [x, z] = o.at(u, 3); o.seats = [{ x, z, a: o.a + PI / 2, y: g(x, z) + 0.45, n: 'Blue Floor' }]; world.addSolid(x, z, Math.sin(o.a + PI / 2), Math.cos(o.a + PI / 2), 0.8, 0.22, 0.45, g(x, z) + 0.45); }
  }
  for (const k of ['hoops', 'thaw', 'wood']) if (GARDENS[k]) world.clearLanes(GARDENS[k].ways.flatMap(p => along(p, 1.8)));
  world.treadWays(gardenWays()); world.feetAt(was);
  return GARDENS;
}
export const lanternAt = i => ringAt(monthAngle(i) + 1.3 / 8.6, 8.6);
// The ways to them and round them, as the ground is told of them; the beds are bare earth, and no grass or lavender comes up in them.
export function gardenWays() {
  const out = [], { hull: H, ring: O, hoops, thaw, wood } = GARDENS, round = (r, half, surface, C = O) => { const pts = []; for (let i = 0; i <= 60; i++) pts.push(C.x + Math.sin(i / 60 * TAU) * r, C.z + Math.cos(i / 60 * TAU) * r); out.push({ surface, half, pts }); };
  if (H) { out.push({ surface: 'gravel', half: 3.6, pts: [...hullAt(0, -HULL.L / 2 + 3), ...hullAt(0, HULL.L / 2 - 5)] }); for (const pts of H.ways) out.push({ surface: 'gravel', half: 1.15, pts }); }
  if (O) { for (const r of [13.6, 15.6, 17.2]) round(r, 1, 'dirt'); for (const r of [5.6, 7.2, 8.2]) round(r, 0.95, 'dirt'); round(R.path, R.half, 'gravel'); round(2.2, 2.3, 'gravel'); for (const i of [0, 3, 6, 9]) out.push({ surface: 'gravel', half: SPOKE, pts: [...ringAt(monthAngle(i), 3), ...ringAt(monthAngle(i), R.path)] }); for (const i of [0, 6]) out.push({ surface: 'gravel', half: R.half - 0.1, pts: [...ringAt(monthAngle(i), R.path), ...ringAt(monthAngle(i), R.edge)] }); for (const pts of O.ways) out.push({ surface: 'gravel', half: 1.4, pts }); }
  if (hoops) { const L = HOOPS.n * HOOPS.gap / 2 + 0.6; out.push({ surface: 'dirt', half: 2.7, pts: [...hoops.at(0, -L + 1.5), ...hoops.at(0, L - 1.5)] }, { surface: 'gravel', half: 1.1, pts: [...hoops.at(0, -L), ...hoops.at(0, L)] }); for (const pts of hoops.ways) out.push({ surface: 'gravel', half: 1.1, pts }); }
  if (thaw) { for (const r of [2, 5, 7.2]) round(r, r === 2 ? 2.4 : 1.6, r > 7 ? 'dirt' : 'gravel', thaw); for (const pts of thaw.ways) out.push({ surface: 'gravel', half: 1.2, pts }); }
  if (wood) { for (const r of [1.5, 4.5, 7.5, 10.5, 13.5, 16]) round(r, 1.6, 'dirt', wood); out.push({ surface: 'gravel', half: 1, pts: wood.path.flat() }); for (const pts of wood.ways) out.push({ surface: 'gravel', half: 1, pts }); }
  return out;
}
