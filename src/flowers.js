// Wildflowers (Finn, 2026-12-20: "flowers in the spring and summer, I like the little mini biomes a lot"). Looks only.
// From mid-April to early September the open grass (and, in spring, a little of the woods' floor) flowers in drifts, each
// drift one kind, the kinds changing from spring's to summer's in June and belonging to the country they grow in (a made-up
// map's biomes): gentians and alpenrose on the high alm, poppies and lupine on the golden hills, lavender spikes and
// sunflowers in their fields, desert marigold on the red sand, irises in Momiji. Anywhere else, New England's own: violets,
// bluets and dandelions, then daisies, black-eyed Susans, clover and chicory.
// Like the plants (plants.js), a near ground tile gets one mesh of all its flowers, made with the tile; where they grow is a
// pure function of the place, so it is the same every load and nothing else in the world knows of them.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { onGolf } from './venues.js';
import { onPlot } from './homePlots.js';
import { onTrack } from './stations.js';
import { MAP_ID, SECOND, STORY_ID } from './maps.js';

// A kind: [colour, shape, size m, height m, centre colour]. Shapes: 'dot' a small flat blossom, 'spike' an upright spire,
// 'cup' a bigger open flower, 'sun' a sunflower on a tall stem.
const F = (c, shape = 'dot', size = 0.09, tall = 0.22, eye = 0xf2c230) => ({ c: new THREE.Color(c), shape, size: shape === 'sun' ? size : size * 0.7, tall, eye: new THREE.Color(eye) });
const KINDS = {
  violet: F(0x7a52c7, 'dot', 0.07, 0.1), bluet: F(0xcfdcf7, 'dot', 0.06, 0.1), dandelion: F(0xf5d21f, 'dot', 0.09, 0.14, 0xf5d21f), trillium: F(0xf6f3ea, 'cup', 0.13, 0.28),
  daisy: F(0xf8f6ee, 'cup', 0.11, 0.42), susan: F(0xf2a516, 'cup', 0.12, 0.5, 0x3a2414), clover: F(0xd98bb5, 'dot', 0.08, 0.18, 0xd98bb5), chicory: F(0x7f9ff0, 'dot', 0.09, 0.6),
  buttercup: F(0xf7dc2a, 'dot', 0.07, 0.3, 0xf7dc2a), gentian: F(0x2743c9, 'cup', 0.09, 0.1, 0x2743c9), edelweiss: F(0xeef0e6, 'cup', 0.1, 0.14, 0xd8c860), alpenrose: F(0xd6387a, 'dot', 0.11, 0.38, 0xd6387a),
  arnica: F(0xf4b41a, 'cup', 0.11, 0.36, 0xd98a10), poppy: F(0xf2801a, 'cup', 0.12, 0.3, 0xf2801a), lupine: F(0x5a55d6, 'spike', 0.1, 0.62), mustard: F(0xf0dc3a, 'spike', 0.1, 0.8),
  redpoppy: F(0xd9261c, 'cup', 0.13, 0.5, 0x1c1614), lavender: F(0x8466cf, 'spike', 0.11, 0.55), sunflower: F(0xf4c20d, 'sun', 0.34, 1.6, 0x4a2c12), cornflower: F(0x3f63e0, 'dot', 0.09, 0.5, 0x3f63e0),
  marigold: F(0xf6cf1a, 'cup', 0.1, 0.3, 0xe0a010), mallow: F(0xf07a3c, 'dot', 0.08, 0.5, 0xf07a3c), verbena: F(0xb03fc4, 'dot', 0.1, 0.12, 0xb03fc4), primrose: F(0xf7f2df, 'cup', 0.13, 0.16),
  iris: F(0x6a45c4, 'spike', 0.13, 0.6), azalea: F(0xf06aa0, 'dot', 0.12, 0.55, 0xf06aa0), lily: F(0xf08a2a, 'cup', 0.14, 0.7, 0x7a2a10), cosmos: F(0xf4a8cc, 'cup', 0.12, 0.7),
  hibiscus: F(0xe0283c, 'cup', 0.16, 0.6), plumeria: F(0xfdf3d0, 'cup', 0.11, 0.4, 0xf5c020), seathrift: F(0xe68fc0, 'dot', 0.08, 0.2, 0xe68fc0), iceplant: F(0xd13fa8, 'cup', 0.1, 0.08, 0xf2e040),
};
// A country's flowers: [biome names, spring's kinds, summer's kinds, how thick (1 = as anywhere)].
const COUNTRY = [
  [/Hochalm|Krummholz/, ['gentian', 'edelweiss', 'buttercup'], ['alpenrose', 'arnica', 'gentian', 'edelweiss'], 1.2],
  [/Lärchenwald|Fichtenwald/, ['buttercup', 'bluet', 'violet'], ['daisy', 'arnica', 'clover'], 1],
  [/Golden|Fog/, ['poppy', 'lupine', 'mustard'], ['poppy', 'mustard', 'lupine'], 1.3],
  [/Bluff/, ['seathrift', 'iceplant', 'poppy'], ['iceplant', 'seathrift', 'daisy'], 1.1],
  [/Juniper|Cottonwood/, ['marigold', 'verbena', 'primrose'], ['mallow', 'marigold', 'lupine'], 0.7],
  [/Oasis/, ['primrose', 'verbena', 'marigold'], ['mallow', 'hibiscus', 'marigold'], 1.3],
  [/Momiji|Birch|Sugi|Pine/, ['azalea', 'iris', 'violet'], ['lily', 'iris', 'cosmos'], 1],
  [/Tea/, ['azalea', 'violet'], ['cosmos', 'lily'], 0.8],
  [/Vineyards|Olive/, ['redpoppy', 'daisy', 'cornflower'], ['redpoppy', 'cornflower', 'chicory'], 1.2],
  [/Lavender/, ['redpoppy', 'lavender'], ['lavender', 'lavender', 'lavender', 'redpoppy'], 2.2],
  [/Sunflowers/, ['redpoppy', 'cornflower', 'daisy'], ['sunflower', 'sunflower', 'sunflower', 'cornflower'], 1.6],
  [/Orchards/, ['dandelion', 'clover', 'bluet'], ['daisy', 'clover', 'susan'], 1.1],
  [/Cay/, ['plumeria', 'hibiscus'], ['hibiscus', 'plumeria'], 0.9],
  [/Coastal prairie|Bald Hills/, ['poppy', 'iris', 'lupine'], ['lupine', 'poppy', 'seathrift', 'daisy'], 1.3],   // Redwood Coast: California poppies, Douglas iris, lupine
  [/Coon Prairie|Ridgetop/, ['violet', 'dandelion', 'lupine'], ['susan', 'chicory', 'mustard', 'daisy'], 1.2],   // Driftless's prairie and field edges
  [/Tuscan/, ['redpoppy', 'daisy', 'mustard'], ['redpoppy', 'chicory', 'cornflower', 'lavender'], 1.1],   // Strade Bianche's macchia and verges (its fields match above)
  [/Island jungle|Wet side|Dune scrub|Snowline firs|The Keys/, ['plumeria', 'hibiscus'], ['hibiscus', 'plumeria', 'lily'], 0.9],   // Fat Tire Island
  [/Lowland|Rainforest|Dry lee|Black sand/, ['plumeria', 'hibiscus'], ['hibiscus', 'plumeria', 'lily'], 0.9],   // Volcano Isle, in flower all year
];
const ANYWHERE = [null, ['violet', 'bluet', 'dandelion'], ['daisy', 'susan', 'clover', 'chicory'], 1];
const WOODS = ['trillium', 'violet', 'bluet'];

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
// Smooth noise, 0 to 1, on a 1 m lattice of its inputs.
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const ramp = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
// How much is in flower at t (months from 1 March), 0 to 1, and how far spring's kinds have given way to summer's.
export const flowering = t => ({ much: ramp((t - 1.4) / 0.6) * (1 - ramp((t - 5.6) / 0.9)), summer: ramp((t - 3) / 0.8) });

// Where the flowers of one tile grow and what they are: [x, z, kind name, a number 0-1 of its own, the ground's height], for drawing and for check.mjs.
export function flowersAt(tx, tz, size, t, biomeAt = () => [null, 0]) {
  const { much, summer } = flowering(t), out = [];
  if (much < 0.04) return out;
  const tries = Math.round(0.26 * size * size);
  for (let i = 0; i < tries; i++) {
    const x = tx + hash(tx + i * 0.37, tz - i * 0.11) * size, z = tz + hash(tz + i * 0.23, tx + i * 0.53) * size, own = hash(x, z);
    if (own > much) continue;                                              // they come out a few at a time
    const drift = noise(x / 23 + 40, z / 23 - 17) * 0.7 + noise(x / 7 - 5, z / 7 + 31) * 0.3;
    if (world.surfaceAt(x, z) !== 'grass' || world.underFloor(x, z) || onGolf(x, z, 1.5) || onPlot(x, z, 0.5) || onTrack(x, z)) continue;
    if (world.capAt(x, z) > 0.2) continue;                                 // nor on a glacier
    const woods = world.woodsAt(x, z);
    if (woods && (summer > 0.5 || own * 6 % 1 > 0.2)) continue;            // the woods' floor only in spring, and thinly
    if (drift < 0.33) continue;
    const y = world.height(x, z), [b] = woods ? [null] : biomeAt(x, z, y);
    const [, spring, later, thick] = COUNTRY.find(([re]) => b && re.test(b.n)) || ANYWHERE;
    if (drift < 0.56 - 0.1 * thick || own * 11 % 1 > 0.55 * thick) continue;   // in drifts, with bare grass between
    const list = woods ? WOODS : hash(Math.floor(x / 3), Math.floor(z / 3)) < summer ? later : spring;   // the change comes patch by patch
    out.push([x, z, list[Math.floor(noise(x / 11 + 9, z / 11 + 3) * 2.2 * list.length) % list.length], own, y]);
  }
  return out;
}

const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const STEM = new THREE.Color(0x4f7d35), c = new THREE.Color();
// None come up through the floor of Len's garage, which only Seven Owners has (owners/garage.js, places.js): x from and to, z from and to.
const FLOOR = SECOND && STORY_ID === 'owners' && MAP_ID === 'fellsisland' ? [-380.2, -375, 130.5, 139] : null;
// One mesh of the tile's flowers, or null. season: seasons.js's look (its t, and no flowers under snow).
export function flowersFor(tx, tz, size, season, biomeAt) {
  if (!season || season.snow > 0.2) return null;
  const list = flowersAt(tx, tz, size, season.life ?? season.t, biomeAt).filter(([x, z]) => !FLOOR || x < FLOOR[0] || x > FLOOR[1] || z < FLOOR[2] || z > FLOOR[3]);
  return list.length ? blooms(list) : null;
}
// A mesh of these flowers, as flowersAt() lists them.
export function blooms(list) {
  const pos = [], col = [];
  const tri = (a, b, d, colour, k = 1) => { pos.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) col.push(colour.r * k, colour.g * k, colour.b * k); };
  for (const [x, z, name, own, y] of list) {
    const f = KINDS[name], heads = f.shape === 'sun' ? 1 : f.shape === 'spike' ? 2 + Math.floor(own * 13 % 1 * 2) : 2 + Math.floor(own * 13 % 1 * 3);
    for (let j = 0; j < heads; j++) {
      const a = (own * 7 + j * 2.4) % 1 * 6.283, r = heads === 1 ? 0 : 0.08 + ((own * 17 + j * 0.31) % 1) * 0.32, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      const s = f.size * (0.8 + ((own * 23 + j * 0.47) % 1) * 0.45), h = y + f.tall * (0.7 + ((own * 29 + j * 0.61) % 1) * 0.5), k = 0.88 + ((own * 31 + j * 0.7) % 1) * 0.24;
      const sx = Math.sin(a) * s, sz = Math.cos(a) * s;
      if (f.shape === 'spike') {                                            // a spire: two upright leaves of colour, crossed
        tri([px - sx * 0.3, h - s * 2.2, pz - sz * 0.3], [px + sx * 0.3, h - s * 2.2, pz + sz * 0.3], [px, h, pz], f.c, k);
        tri([px - sz * 0.3, h - s * 2.2, pz + sx * 0.3], [px + sz * 0.3, h - s * 2.2, pz - sx * 0.3], [px, h, pz], f.c, k * 0.9);
        tri([px - sx * 0.08, y, pz - sz * 0.08], [px + sx * 0.08, y, pz + sz * 0.08], [px, h - s * 2.2, pz], STEM);
      } else if (f.shape === 'sun') {                                       // a stalk, two leaves, a face turned south-east
        const fx = 0.5, fz = 0.6, top = [px, h, pz];
        tri([px - 0.03, y, pz], [px + 0.03, y, pz], top, STEM); tri([px, y, pz - 0.03], [px, y, pz + 0.03], top, STEM, 0.9);
        tri([px, h * 0.5 + y * 0.5, pz], [px + 0.3, h * 0.55 + y * 0.45, pz + 0.05], [px + 0.14, h * 0.5 + y * 0.5 - 0.06, pz - 0.1], STEM, 1.1);
        tri([px, h * 0.65 + y * 0.35, pz], [px - 0.28, h * 0.7 + y * 0.3, pz - 0.06], [px - 0.13, h * 0.64 + y * 0.36, pz + 0.1], STEM, 1.1);
        const ux = fz, uz = -fx, R = f.size / 2, cx = px + fx * 0.04, cz = pz + fz * 0.04, cy = h + 0.02;
        for (let q = 0; q < 6; q++) {                                       // six petals round a dark eye
          const a0 = q * 1.0472, a1 = a0 + 1.0472, p0 = [cx + ux * Math.cos(a0) * R, cy + Math.sin(a0) * R, cz + uz * Math.cos(a0) * R], p1 = [cx + ux * Math.cos(a1) * R, cy + Math.sin(a1) * R, cz + uz * Math.cos(a1) * R];
          tri(p0, p1, [cx, cy, cz], f.c, q % 2 ? 1 : 0.9);
        }
        const e = R * 0.45, ex = cx + fx * 0.015, ez = cz + fz * 0.015;
        tri([ex - ux * e, cy - e, ez - uz * e], [ex + ux * e, cy - e, ez + uz * e], [ex, cy + e, ez], f.eye);
        tri([ex - ux * e, cy + e * 0.4, ez - uz * e], [ex + ux * e, cy + e * 0.4, ez + uz * e], [ex, cy - e, ez], f.eye);
      } else {                                                              // a blossom: four petals round an eye, opening upward
        const lift = s * (f.shape === 'cup' ? 0.45 : 0.2), mid = [px, h, pz], p = [[px - sx, h + lift, pz - sz], [px + sz, h + lift, pz - sx], [px + sx, h + lift, pz + sz], [px - sz, h + lift, pz + sx]];
        for (let q = 0; q < 4; q++) {
          pos.push(...p[q], ...p[(q + 1) % 4], ...mid);
          const kk = k * (q % 2 ? 1 : 0.9);
          col.push(f.c.r * kk, f.c.g * kk, f.c.b * kk, f.c.r * kk, f.c.g * kk, f.c.b * kk, f.eye.r, f.eye.g, f.eye.b);
        }
        if (f.tall > 0.25) tri([px - 0.012, y, pz], [px + 0.012, y, pz], mid, STEM);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return new THREE.Mesh(geo, material);
}
