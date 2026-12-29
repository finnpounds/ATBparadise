// Horses and cows (Finn, 2026-12-20: "Add horses and cows"): where the herds graze on a made-up map. No rendering; livestock.js
// draws them. The places are searched for after everything else and with no dice of the world's, so nothing placed moves: a
// herd wants open grass (no woods), fairly level, a little way off a path so it is seen from the trail, clear of town, the
// lifts and anything a map marks. A map's four quarters take turns, so every country has some. The Fells, real land, has none.
import { MAP_ID } from './maps.js';

// A number from 0 to 1 out of two whole numbers, the same every load.
export const dice = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// Breeds: [name, coat, second colour, look]. look: 'patch' (blotches of the second colour), 'face' (a white face and socks),
// 'bell' (an alpine cow with horns and a bell), 'plain'; horses: 'blaze', 'paint', 'plain', with a mane and tail of the second colour.
export const COWS = {
  alpine: ['Braunvieh', 0x8a7660, 0xd9cdb8, 'bell'], holstein: ['Holstein', 0xf1efe8, 0x1d1b1a, 'patch'], hereford: ['Hereford', 0x8f3d22, 0xf1efe8, 'face'],
  jersey: ['Jersey', 0xb98a56, 0x6a4a30, 'plain'], angus: ['Angus', 0x1e1c1b, 0x1e1c1b, 'plain'], highland: ['Highland', 0xa5612d, 0xc98a4a, 'bell'],
  chianina: ['Chianina', 0xf0ede4, 0x2a2624, 'plain'],
};
export const HORSES = {
  bay: ['bay', 0x6e3b1f, 0x16120f, 'blaze'], chestnut: ['chestnut', 0x9a5226, 0xb0703a, 'plain'], grey: ['grey', 0xb9b6ae, 0x8a8780, 'plain'],
  flame: ['flaming steed', 0x1d1311, 0xff8a1e, 'fire'],       // in no field: earned (horsetree.js)
  black: ['black', 0x1c1a19, 0x100f0e, 'plain'], garron: ['Highland pony', 0x8d8676, 0x3a332c, 'plain'], palomino: ['palomino', 0xd0a45a, 0xf0e6cc, 'blaze'], paint: ['paint', 0x7a4424, 0xf1efe8, 'paint'], haflinger: ['Haflinger', 0xb5743a, 0xefe2c4, 'blaze'],
};
// Sheep (Highland Isle only): [name, fleece, face and legs, look]. 'horns': curled horns.
export const SHEEP = {
  blackface: ['Scottish Blackface', 0xe2dbc9, 0x1b1816, 'horns'], cheviot: ['Cheviot', 0xefebe1, 0xf3f0ea, 'plain'], hebridean: ['Hebridean', 0x23201d, 0x161412, 'horns'],
};
// Which breeds a country keeps, by its biome's name (Four Winds); anywhere else, New England's dairy cows and farm horses.
const COUNTRY = [
  [/Tuscan/, ['chianina', 'chianina', 'chianina'], ['grey', 'chestnut', 'bay']],   // Strade Bianche: the big white Chianina oxen
  [/Hochalm|Krummholz|Lärchenwald|Fichtenwald/, ['alpine', 'alpine', 'highland'], ['haflinger']],
  [/Golden|Bluff|Fog/, ['angus', 'hereford'], ['bay', 'palomino', 'chestnut']],
  [/Juniper|Cottonwood|Oasis/, ['hereford'], ['paint', 'paint', 'bay']],
  [/Momiji|Birch|Tea|Sugi|Pine/, ['angus', 'jersey'], ['chestnut', 'grey', 'black']],
  [/Vineyards|Lavender|Olive|Sunflowers|Orchards/, ['jersey', 'holstein'], ['grey', 'bay', 'chestnut']],
  [/Cay|Island jungle|Wet side|Dune scrub|Snowline firs/, ['jersey'], ['palomino', 'paint']],
  // Driftless: dairy country, Holsteins mostly, a few Jerseys and the odd draft-horse team.
  // Redwood Coast: Humboldt's Jerseys and beef cattle on the Bald Hills and the coastal prairie.
  [/Bald Hills|Coastal prairie|Alder|Fir and tanoak|Old-growth|Fern gully/, ['jersey', 'angus', 'jersey', 'hereford'], ['bay', 'chestnut']],
  [/Ridgetop|River bottoms|Maple slopes|Hemlock|Coon Prairie/, ['holstein', 'holstein', 'holstein', 'jersey'], ['chestnut', 'black']],
  // Highland Isle: shaggy Highland cattle and garrons (Highland ponies); the sheep are chosen below.
  [/Heather moor|Hill grass|pinewood|Birch burn|Machair/, ['highland'], ['garron', 'garron', 'grey']],
];
const SHEEP_MIX = ['blackface', 'blackface', 'blackface', 'cheviot', 'hebridean'];
export const BREEDS = { cow: COWS, horse: HORSES, sheep: SHEEP };
const ELSEWHERE = [null, ['holstein', 'hereford', 'jersey', 'holstein'], ['bay', 'chestnut', 'grey', 'black']];

// The herds: [{ x, z, kind: 'cow' | 'horse', breed, name, animals: [[x, z], ...] }]. `avoid`: [x, z, r] to keep off.
export function findHerds(world, biomeAt = () => [null, 0], avoid = []) {
  if (MAP_ID === 'fells') return [];
  const { HALF } = world, keep = [...avoid];
  for (const l of (world.liftsWere?.() ?? world.LIFTS)) for (const p of [l.from, l.to, l.mid].filter(Boolean)) keep.push([p[0], p[1], 40]);
  for (const f of world.FLOW || []) keep.push([f.x, f.z, 70]);
  for (const s of world.SIGHTS || []) keep.push([s.x, s.z, 12]);
  for (const s of [...(world.LOOP || []), ...(world.GLIDERS || []), world.HELIPAD, world.RULER].filter(Boolean)) keep.push([s.x, s.z, 25]);
  for (const s of world.STASHES) keep.push([s.x, s.z, 6]);
  for (const [x, z, r] of world.STILL) keep.push([x, z, r + 34]);      // the spots stored for what is laid after the herds
  keep.push([world.SPAWN.x ?? world.SPAWN[0], world.SPAWN.z ?? world.SPAWN[1], 170]);
  const gap = (x, z) => { const [d, p, i] = world.nearestPath(x, z, p => !p.newer); return d - world.halfAt(p, i); };
  // Loch Ring's trails came after its flocks: their ground still counts as the grass it was, so every flock keeps its place.
  const grass = (x, z) => { if (world.surfaceAt(x, z) === 'grass') return true; if (MAP_ID !== 'highland') return false; const [d, p, i] = world.nearestPath(x, z); return !!p?.newer && d < world.halfAt(p, i) + 0.5 && gap(x, z) > 0; };
  const ok = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < HALF - 20 && grass(x, z) && !world.capAt(x, z) && !world.woodsAt(x, z) && !world.blocked(x, z, 0);
  const off = (x, z) => { if (MAP_ID !== 'highland' && MAP_ID !== 'fourwinds') return true; const [d, p, i] = world.nearestPath(x, z, p => p.newer); return !p || d - world.halfAt(p, i) > 3; };   // (but none of them stands on one)
  const ring = (x, z, r, n, test) => { let k = 0; for (let i = 0; i < n; i++) if (test(x + r * Math.sin(i / n * 6.2832), z + r * Math.cos(i / n * 6.2832))) k++; return k; };
  const quarters = [[], [], [], []];                                   // north, east, south, west
  for (let gx = -HALF + 40; gx < HALF - 40; gx += 30) for (let gz = -HALF + 40; gz < HALF - 40; gz += 30) {
    const x = gx + (dice(gx, gz) - 0.5) * 20, z = gz + (dice(gz, gx + 7) - 0.5) * 20;
    if (!ok(x, z) || ring(x, z, 9, 10, ok) < 10 || ring(x, z, 17, 12, ok) < 10) continue;
    const g = gap(x, z);
    if (g < 7 || g > 70 || keep.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2])) continue;
    const h = world.height(x, z);
    let tilt = 0;
    for (let i = 0; i < 8; i++) tilt = Math.max(tilt, Math.abs(world.height(x + 12 * Math.sin(i * 0.7854), z + 12 * Math.cos(i * 0.7854)) - h));
    if (tilt > 2.6) continue;                                           // no steeper than about one in five
    const score = ring(x, z, 30, 12, ok) + ring(x, z, 45, 12, ok) - tilt - g / 20 + dice(gx + 3, gz) * 2;
    quarters[Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : (z < 0 ? 0 : 2)].push({ x, z, h, score });
  }
  for (const q of quarters) q.sort((a, b) => b.score - a.score);
  // Driftless is dairy country (Finn, 2026-12-21: "dairy cows everywhere"): about twice the herds, closer together, nearly all cows.
  // Highland Isle is sheep country (Finn, 2026-12-21: "sheep on the road"): as many herds again as Driftless, most of them sheep.
  const dairy = MAP_ID === 'driftless', hill = MAP_ID === 'highland', want = Math.round(14 * (HALF / 1500) ** 2 * (dairy || hill ? 2.2 : 1)), apart = dairy || hill ? 150 : 230, herds = [];
  for (let turn = 0, idle = 0; herds.length < want && idle < 4; turn++) {
    const q = quarters[turn % 4], c = q.find(c => !c.used && herds.every(h => Math.hypot(h.x - c.x, h.z - c.z) > apart));
    if (!c) { idle++; continue; }
    idle = 0; c.used = true;
    const n = herds.length, [b] = biomeAt(c.x, c.z, c.h), [, cows, horses] = COUNTRY.find(([re]) => b && re.test(b.n)) || ELSEWHERE;
    const r = dice(n, 11), kind = hill ? (r < 0.7 ? 'sheep' : r < 0.9 ? 'cow' : 'horse') : r < (dairy ? 0.12 : b && /Juniper|Cottonwood|Oasis/.test(b.n) ? 0.8 : 0.42) ? 'horse' : 'cow';
    const list = kind === 'sheep' ? SHEEP_MIX : kind === 'cow' ? cows : horses;
    const breed = list[Math.floor(dice(n, 12) * list.length)], many = kind === 'sheep' ? 6 + Math.floor(dice(n, 13) * 6) : kind === 'cow' ? 4 + Math.floor(dice(n, 13) * 4) : 2 + Math.floor(dice(n, 13) * 3);
    const animals = [];
    for (let t = 0; t < 80 && animals.length < many; t++) {
      const a = dice(n * 100 + t, 1) * 6.2832, r = 2 + dice(n * 100 + t, 2) * 13, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
      if (ok(x, z) && gap(x, z) > 3 && off(x, z) && animals.every(p => Math.hypot(p[0] - x, p[1] - z) > 2.8)) animals.push([x, z]);
    }
    if (animals.length >= 2) herds.push({ x: c.x, z: c.z, kind, breed, name: BREEDS[kind][breed][0], animals });
  }
  if (hill) herds.push(...roadFlocks(world, keep, herds, off));
  for (const [i, [x, z, breed, many]] of world.PADDOCKS.entries()) {
    const animals = [];
    for (let t = 0; t < 120 && animals.length < many; t++) { const a = dice(9000 + i * 200 + t, 1) * 6.2832, r = 1 + dice(9000 + i * 200 + t, 2) * 11, ax = x + Math.sin(a) * r, az = z + Math.cos(a) * r; if (ok(ax, az) && gap(ax, az) > 2 && animals.every(p => Math.hypot(p[0] - ax, p[1] - az) > 2.8)) animals.push([ax, az]); }
    if (animals.length) herds.push({ x, z, kind: 'horse', breed, name: HORSES[breed][0], animals });
  }
  return herds;
}

// Sheep on the road (Highland Isle): flocks standing about on the single-track roads and tracks out of town, as they do on
// every Hebridean road. A point every 30 m along each road and gravel track, the best one in each 220 m stretch that is
// open ground either side, well off town and the other herds; the sheep stand on the tread and the verges.
function roadFlocks(world, keep, herds, off) {
  const out = [], ok = (x, z) => ['grass', 'road', 'gravel'].includes(world.surfaceAt(x, z)) && !world.woodsAt(x, z) && !world.blocked(x, z, 0);
  for (const p of world.PATHS) {
    if (p.surface !== 'road' && p.surface !== 'gravel') continue;
    const q = p.pts;
    let run = 0;
    for (let i = 2; i < q.length - 2; i += 2) {
      run += Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]);
      if (run < 30) continue;
      run = 0;
      const x = q[i], z = q[i + 1];
      if (out.length >= 9 || !ok(x, z) || world.surfaceAt(x, z) === 'grass') continue;
      if (keep.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2]) || [...herds, ...out].some(h => Math.hypot(h.x - x, h.z - z) < 220)) continue;
      let open = 0;
      for (let k = 0; k < 12; k++) if (ok(x + 14 * Math.sin(k * 0.5236), z + 14 * Math.cos(k * 0.5236))) open++;
      if (open < 11) continue;
      const n = 100 + out.length, animals = [];
      for (let t = 0; t < 60 && animals.length < 3 + Math.floor(dice(n, 13) * 4); t++) {
        const a = dice(n * 100 + t, 1) * 6.2832, r = dice(n * 100 + t, 2) * 9, ax = x + Math.sin(a) * r, az = z + Math.cos(a) * r;
        const [d, q] = world.nearestPath(ax, az);                      // on the road or its verge, not on a trail beside it
        if (ok(ax, az) && off(ax, az) && (q.surface === 'road' || q.surface === 'gravel' || d - q.half > 2.5) && animals.every(p => Math.hypot(p[0] - ax, p[1] - az) > 1.6)) animals.push([ax, az]);
      }
      const breed = SHEEP_MIX[Math.floor(dice(n, 12) * SHEEP_MIX.length)];
      if (animals.length >= 2) out.push({ x, z, kind: 'sheep', breed, name: SHEEP[breed][0], animals, road: true });
    }
  }
  return out;
}

// What a herd keeps off besides the world's own places: the games, the deer and the campsites, [x, z, metres].
export function herdsKeepOff(venues, CAMPSITES) {
  const off = [[venues.KENDAMA.x, venues.KENDAMA.z, 25], [venues.MINIGOLF.x, venues.MINIGOLF.z, 45], [...venues.RANGE.mat, 60], [venues.STATION.x, venues.STATION.z, 40]];
  for (const c of venues.COURSES) for (const h of c.holes) off.push([(h.tee[0] + h.basket[0]) / 2, (h.tee[1] + h.basket[1]) / 2, h.length / 2 + 25]);
  for (const r of venues.WILD_RANGES) off.push([...r.mat, 45]);
  for (const d of venues.DEER) off.push([d.x, d.z, 60]);
  for (const c of CAMPSITES) off.push([c.x, c.z, 30]);
  return off;
}
