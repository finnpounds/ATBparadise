// Songbirds (Finn, 2026-12-20: "various nice little birds flying around the game, chirping in various ways ... a little birding
// in the game as well"). Sixteen real New England birds: who lives where (woods, edges, meadows, water, the shore, high rock), which
// months they are about, how each looks (for birdMesh.js) and what each sings (sound.js `song`). A handful at a time live round the
// eye: perched on a real branch of a real tree (the same limbs main.js draws), hopping and pecking on the ground, flying off in
// bounding arcs when a bike comes at them, gulls and ravens wheeling overhead. The life list (`state.birds`, rider save): a bird
// is seen through binoculars or in a photo, or heard singing close by while you are stopped. No rendering.
import * as world from './world.js';
import { biomeOf } from './biomes.js';
import { did } from './awards.js';
import { hit as skill } from './skills.js';

// The year's months as seasons.js counts them: 0 March ... 11 February. [first, last] months a bird is about, wrapping.
const ALL = [0, 11];
// Each kind. len: real length (m; drawn 1.5x so it reads at a distance). where: how much it likes each habitat. months: when it is
// here. ground: share of the time it spends on the ground. shy: how close a moving bike may come (m). sings: songs a minute.
// look: back, belly, head, wings, tail, beak, and an extra mark (cheek, crest, cap, shoulder, nape). winter: its winter dress.
// marks: what a birder looks for. song: how a field guide writes it. pay: caps for the first sighting.
export const SPECIES = {
  chickadee: { name: 'Black-capped chickadee', len: 0.13, where: { woods: 3, edge: 3, town: 1 }, months: ALL, ground: 0.05, shy: 4, sings: 5, pay: 2,
    look: [0x8a8a84, 0xeee8dc, 0x161616, 0x6e6e6a, 0x5e5e5a, 0x222222, ['cheek', 0xffffff]],
    marks: 'Black cap and bib, white cheeks, a grey back', song: 'fee-bee, and chick-a-dee-dee-dee' },
  titmouse: { name: 'Tufted titmouse', len: 0.15, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0.05, shy: 5, sings: 4, pay: 2,
    look: [0x8e96a0, 0xeeeae4, 0x8e96a0, 0x7c848e, 0x7c848e, 0x2a2a2a, ['crest', 0x8e96a0]],
    marks: 'All grey above with a pointed crest and a big black eye', song: 'peter-peter-peter' },
  robin: { name: 'American robin', len: 0.25, where: { edge: 3, meadow: 3, town: 3, woods: 1 }, months: [0, 8], off: 0.25, ground: 0.65, shy: 7, sings: 4, pay: 2,
    look: [0x5a554e, 0xc8642c, 0x2a2a28, 0x55504a, 0x2e2c2a, 0xe0b030],
    marks: 'Brick-red breast, dark head, a yellow bill; runs and stops on the lawn', song: 'cheerily, cheer-up, cheerio' },
  cardinal: { name: 'Northern cardinal', len: 0.22, where: { edge: 3, town: 3, woods: 1 }, months: ALL, ground: 0.25, shy: 6, sings: 4, pay: 2,
    look: [0xb81c1c, 0xd42a24, 0xd42a24, 0xa81818, 0xa01616, 0xf08a4a, ['crest', 0xd42a24]],
    marks: 'All red with a crest and a thick orange bill', song: 'cheer, cheer, cheer, birdie-birdie-birdie' },
  bluejay: { name: 'Blue jay', len: 0.28, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0.15, shy: 9, sings: 3, pay: 2,
    look: [0x3f7fc8, 0xeef0f2, 0x4a86cc, 0x2f6fc0, 0x3366b8, 0x1a1a1a, ['crest', 0x4a86cc]],
    marks: 'Bright blue above, white below, a crest and a black necklace', song: 'a loud jay! jay!' },
  goldfinch: { name: 'American goldfinch', len: 0.12, where: { meadow: 3, edge: 2 }, months: ALL, ground: 0.15, shy: 6, sings: 4, pay: 2,
    look: [0xf2d21a, 0xf6dc2a, 0xf2d21a, 0x1a1a1a, 0x1a1a1a, 0xf0a060, ['cap', 0x161616]],
    winter: [0xa89a5a, 0xc8c08a, 0xa89a5a],
    marks: 'Lemon yellow with black wings and cap (olive-drab in winter); flies in bounding loops', song: 'po-ta-to-chip, in flight' },
  songsparrow: { name: 'Song sparrow', len: 0.15, where: { edge: 3, meadow: 2, water: 2 }, months: [0, 9], off: 0.3, ground: 0.45, shy: 5, sings: 6, pay: 2,
    look: [0x7a5a3e, 0xe4dccc, 0x6e5038, 0x6a4a30, 0x6a4a30, 0x8a7a6a],
    marks: 'Brown and streaky, a dark spot in the middle of the breast; pumps its tail as it flies', song: 'three sweet notes, then a buzz and a trill' },
  redwing: { name: 'Red-winged blackbird', len: 0.22, where: { water: 4, meadow: 1 }, months: [0, 6], ground: 0.2, shy: 8, sings: 6, pay: 2,
    look: [0x141414, 0x141414, 0x141414, 0x141414, 0x141414, 0x1a1a1a, ['shoulder', 0xd8261c]],
    marks: 'Glossy black with red and yellow shoulders; by cattails and ponds', song: 'conk-la-reee' },
  woodthrush: { name: 'Wood thrush', len: 0.2, where: { woods: 4 }, months: [2, 6], ground: 0.4, shy: 6, sings: 3, pay: 4, dusk: true,
    look: [0x9a6a3a, 0xf2ece0, 0xa86a34, 0x8a5e34, 0x8a5e34, 0xc0a080],
    marks: 'Cinnamon back, white breast with bold dark spots; deep woods', song: 'ee-oh-lay, a fluted song with a trill behind it' },
  downy: { name: 'Downy woodpecker', len: 0.16, where: { woods: 3, edge: 2, town: 1 }, months: ALL, ground: 0, shy: 4, sings: 3, pay: 3, trunk: true,
    look: [0x1e1e1e, 0xf2f2f0, 0x1e1e1e, 0x262626, 0x1e1e1e, 0x333333, ['nape', 0xd02020]],
    marks: 'Black and white, a small bill, a red patch on the back of the head; on the trunks', song: 'a sharp pik, and a fast drumming' },
  junco: { name: 'Dark-eyed junco', len: 0.15, where: { woods: 3, edge: 3 }, months: [8, 1], off: 0.05, ground: 0.7, shy: 5, sings: 3, pay: 2,
    look: [0x4e5258, 0xf0f0f0, 0x4a4e54, 0x4a4e54, 0x3e4248, 0xe8c0c0],
    marks: 'Slate grey with a white belly and white edges to the tail, a pink bill; on the ground in winter', song: 'a dry trill on one note' },
  phoebe: { name: 'Eastern phoebe', len: 0.17, where: { water: 3, edge: 2, town: 2 }, months: [0, 7], ground: 0, shy: 6, sings: 4, pay: 3,
    look: [0x6a6658, 0xeeeadc, 0x4a463e, 0x5e5a4e, 0x4e4a40, 0x1a1a1a],
    marks: 'Grey-brown, darker head, wags its tail; by water and under bridges', song: 'a raspy fee-bee' },
  dove: { name: 'Mourning dove', len: 0.3, where: { edge: 3, meadow: 2, town: 3 }, months: ALL, ground: 0.6, shy: 7, sings: 2, pay: 2,
    look: [0xb09a84, 0xd8c0a8, 0xb8a490, 0xa48c76, 0xa48c76, 0x2a2a2a],
    marks: 'Soft tan with a small head and a long pointed tail; wings whistle as it takes off', song: 'a low, mournful coo-OO-oo, oo, oo' },
  bluebird: { name: 'Eastern bluebird', len: 0.17, where: { meadow: 2, edge: 0.5 }, months: [0, 8], ground: 0.3, shy: 7, sings: 3, pay: 3,
    look: [0x2e6cd0, 0xc0703a, 0x2e6cd0, 0x2a62c4, 0x2a62c4, 0x1a1a1a],
    marks: 'Sky blue above, rusty orange breast; in open fields', song: 'a soft warbled chur-lee, chur-lee' },
  gull: { name: 'Herring gull', len: 0.6, where: { big: 3, water: 0.5 }, months: ALL, ground: 0, shy: 12, sings: 2, pay: 2, soar: true,
    look: [0xb8c0c8, 0xffffff, 0xffffff, 0xb0b8c0, 0xffffff, 0xf0c030],
    marks: 'Pale grey back, white head and body, a yellow bill; wheels over big water', song: 'a laughing kyow-kyow-kyow' },
  raven: { name: 'Common raven', len: 0.62, where: { high: 4, rock: 3 }, months: ALL, ground: 0, shy: 15, sings: 2, pay: 4, soar: true,
    look: [0x121216, 0x16161a, 0x121216, 0x101014, 0x101014, 0x18181c],
    marks: 'Big and all black, a heavy bill and a wedge-shaped tail; soars over high ground and rock', song: 'a deep, croaking gronk' },
  owl: { name: 'Barred owl', len: 0.5, where: { woods: 4 }, months: ALL, ground: 0, shy: 6, sings: 1.5, pay: 4, night: true,
    look: [0x8a7058, 0xd8cab4, 0x8a7058, 0x7a6048, 0x7a6048, 0xe0c050],
    marks: 'Big, round-headed and brown-barred with dark eyes; calls after dark', song: 'who cooks for you, who cooks for you-all' },
};
export const IDS = Object.keys(SPECIES);
export { aBird } from './lens.js';
export const LIST_SET = 15;       // caps for the whole life list
export const HEARD_PAY = 1;       // caps for the first of a kind heard (seen pays its own)
export const HEAR = 30;           // metres within which a song is close enough to put a bird on the list by ear

// The month (0 March ... 11 February) from state.year.
export const monthOf = year => ((Math.floor(year ?? 7.5) % 12) + 12) % 12;
// How much a bird is about in a month: 1 in its months, its `off` share outside them.
export function about(sp, month) {
  const [a, b] = sp.months, inside = a <= b ? month >= a && month <= b : month >= a || month <= b;
  return inside ? 1 : sp.off ?? 0;
}

// ---- Where: what kind of country a spot is, each habitat 0 to 1 ----
let lowHigh = null;   // the map's lowest and highest ground, for "high"
function heights() {
  if (lowHigh) return lowHigh;
  let lo = Infinity, hi = -Infinity;
  for (let x = -world.HALF; x < world.HALF; x += 100) for (let z = -world.HALF; z < world.HALF; z += 100) {
    if (world.surfaceAt(x, z) === 'water') continue;
    const h = world.height(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  return lowHigh = [lo, hi];
}
const water = s => s === 'water' || s === 'ice';
export function habitat(x, z) {
  const [lo, hi] = heights(), h = world.height(x, z);
  let wet = 0, big = 0, trees = 0;
  for (let a = 0; a < 8; a++) {
    const c = Math.cos(a * 0.785), s = Math.sin(a * 0.785);
    if (water(world.surfaceAt(x + c * 14, z + s * 14))) wet++;
    if (water(world.surfaceAt(x + c * 45, z + s * 45))) big++;
    if (world.woodsAt(x + c * 22, z + s * 22)) trees++;
  }
  const woods = world.woodsAt(x, z) ? 1 : 0, open = world.openAt(x, z) ? 1 : 0, surface = world.surfaceAt(x, z);
  return {
    woods: woods * (0.4 + 0.6 * trees / 8),
    edge: woods ? (trees < 6 ? 0.8 : 0.2) : trees ? Math.min(1, 0.3 + trees / 6) : 0,
    meadow: open && !woods ? 1 - trees / 10 : surface === 'grass' ? 0.6 : 0,
    town: surface === 'road' || surface === 'paved' ? 0.6 : 0,
    water: Math.min(1, wet / 3),
    big: big >= 5 ? 1 : 0,
    high: hi - lo > 60 ? Math.max(0, (h - lo) / (hi - lo) - 0.6) * 2.5 : 0,
    rock: surface === 'rock' ? 1 : 0,
  };
}
// Which kinds are about at a spot now: [[id, weight]], best first. hour: 0-24; dark: 0 day to 1 night.
export function kindsAt(x, z, month, dark = 0, hab = habitat(x, z)) {
  const out = [];
  for (const id of IDS) {
    const sp = SPECIES[id];
    let w = 0;
    for (const k in sp.where) w += sp.where[k] * (hab[k] ?? 0);
    w *= about(sp, month) * (sp.night ? (dark > 0.6 ? 3 : 0) : Math.max(0, 1 - 1.15 * dark));
    if (w > 0.05) out.push([id, w]);
  }
  return out.sort((a, b) => b[1] - a[1]);
}
const pick = (list, r) => { let t = r * list.reduce((n, [, w]) => n + w, 0); for (const [id, w] of list) if ((t -= w) <= 0) return id; return list.at(-1)?.[0]; };

// ---- Perches: a real limb of a broadleaf tree (main.js's five bare limbs), the outside of a pine, or a trunk ----
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };   // as main.js
const CELL = 24;
let treeGrid = null;
function trees() {
  if (treeGrid) return treeGrid;
  treeGrid = new Map();
  world.TREES.forEach((t, i) => {
    if (t[3] === 2 || t[3] === 4) return;   // no songbirds in the palms or the cypresses
    const k = `${Math.floor(t[0] / CELL)},${Math.floor(t[1] / CELL)}`;
    (treeGrid.get(k) ?? treeGrid.set(k, []).get(k)).push(i);
  });
  return treeGrid;
}
// Trees within r of (x, z): their indices in world.TREES.
export function treesNear(x, z, r) {
  const g = trees(), out = [];
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++)
    for (const n of g.get(`${i},${j}`) ?? []) { const t = world.TREES[n]; if (Math.hypot(t[0] - x, t[1] - z) <= r) out.push(n); }
  return out;
}
// Where on tree n a bird sits: { x, y, z, yaw (facing out) }. limb: which of the five limbs (or round the pine, or trunk side).
export function perchOn(n, limb, trunk = false) {
  const [x, z, size, kind] = world.TREES[n], y0 = world.height(x, z), bio = biomeOf(x, z, y0);
  const wide = size * (bio?.wide ?? 1), tall = size * (0.85 + 0.4 * speckle(z, x)) * (bio?.tall ?? 1), turn = x + z;
  let lx, ly, lz, out;
  if (trunk) {                                  // clinging to the trunk, 1.5 to 4 m up
    const a = limb * 1.9, r = world.treeRadius(size) * 0.8 + 0.04;   // the trunk tapers a little by then
    return { x: x + Math.sin(a) * r, y: y0 - 0.15 + 1.5 + (limb % 4) * 0.7, z: z + Math.cos(a) * r, yaw: a + Math.PI };
  }
  if (kind) {                                   // broadleaf: two metres out along one of the low limbs, as main.js lays them
    const k = limb % 3, a = k * 1.257 + 0.3, tilt = 0.75 + 0.12 * (k % 3), d = 1.9;
    lx = -Math.sin(tilt) * d * Math.cos(a); lz = Math.sin(tilt) * d * Math.sin(a); ly = 4.6 + 0.35 * k + Math.cos(tilt) * d + 0.03;
    out = Math.atan2(lx, lz);
  } else {                                      // a pine: on the outside of the cone, a third of the way up
    const a = limb * 2.4, ly0 = 3.6 + (limb % 3) * 0.6, r = 1.5 * (9.1 - ly0) / 6.4;
    lx = Math.sin(a) * r; lz = Math.cos(a) * r; ly = ly0; out = a;
  }
  const c = Math.cos(turn), s = Math.sin(turn);   // the tree's own turn (main.js: rotation.y = x + z)
  const wx = (lx * c + lz * s) * wide, wz = (-lx * s + lz * c) * wide;
  return { x: x + wx, y: y0 - 0.15 + ly * tall, z: z + wz, yaw: out + turn };
}

// A perch a songbird would use and you could see it on: over dry ground, above it, and no more than 20 m up (Redwood Coast's
// giants reach far higher, and a limb on a steep bank or out over a creek can hang below the ground or the water beside it).
const perchable = p => { const g = world.height(p.x, p.z); return p.y > g - 0.1 && p.y < g + 20 && !water(world.surfaceAt(p.x, p.z)); };

// ---- The birds round the eye ----
// A few at a time (N), within ROOM metres of where you are; one that falls behind is moved ahead to somewhere that suits its kind.
// step() returns what happened this frame: [{ sing: bird }, { flush: bird }].
export const N = 12, ROOM = 75;
export function createBirds({ rnd = Math.random, n = N } = {}) {
  const birds = [];
  let wait = 0;
  // A spot for a new bird 20-60 m from (x, z), ahead more often than behind: its kind, how it sits and where.
  function place(b, x, z, heading, month, dark, far = true) {
    for (let tries = 0; tries < 6; tries++) {
      const a = heading + (rnd() - 0.5) * (rnd() < 0.7 ? 2.4 : 6.28), r = far ? 20 + rnd() * 40 : 6 + rnd() * 30;
      const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      if (Math.abs(px) > world.HALF - 5 || Math.abs(pz) > world.HALF - 5) continue;
      const soaring = birds.filter(q => q.on && q !== b && q.sp?.soar).length;   // three wheeling overhead at most
      const kinds = kindsAt(px, pz, month, dark).filter(([id]) => soaring < 3 || !SPECIES[id].soar);
      if (!kinds.length) continue;
      const id = pick(kinds, rnd()), sp = SPECIES[id];
      Object.assign(b, { id, sp, on: true, t: rnd() * 5, sing: 2 + rnd() * 60 / sp.sings, move: 8 + rnd() * 30, fly: null, hop: 0, peck: 0, look: 0, flap: 0 });
      if (sp.soar) {
        const over = water(world.surfaceAt(px, pz)) ? 18 : 25;
        return Object.assign(b, { state: 'soar', cx: px, cz: pz, r: 18 + rnd() * 25, a: rnd() * 6.28, dir: rnd() < 0.5 ? 1 : -1, x: px, z: pz, y: world.height(px, pz) + over + rnd() * 20 });
      }
      if (rnd() < sp.ground && !water(world.surfaceAt(px, pz))) {
        return Object.assign(b, { state: 'ground', x: px, z: pz, y: world.height(px, pz), yaw: rnd() * 6.28 });
      }
      const near = treesNear(px, pz, 14);
      if (!near.length) {
        if (water(world.surfaceAt(px, pz)) || !sp.ground) continue;
        return Object.assign(b, { state: 'ground', x: px, z: pz, y: world.height(px, pz), yaw: rnd() * 6.28 });
      }
      const p = perchOn(near[Math.floor(rnd() * near.length)], Math.floor(rnd() * 6), !!sp.trunk);
      if (!perchable(p)) continue;
      return Object.assign(b, { state: 'perch', ...p });
    }
    b.on = false;
    return b;
  }
  // Off to somewhere new: a perch 12-40 m away, away from what scared it (ax, az), or down onto the ground.
  function flyOff(b, ax, az, month) {
    const away = ax == null ? b.yaw ?? 0 : Math.atan2(b.x - ax, b.z - az);
    let to = null;
    for (let tries = 0; tries < 5 && !to; tries++) {
      const a = away + (rnd() - 0.5) * 1.8, r = 12 + rnd() * 28, px = b.x + Math.sin(a) * r, pz = b.z + Math.cos(a) * r;
      if (Math.abs(px) > world.HALF - 5 || Math.abs(pz) > world.HALF - 5) continue;
      if (ax == null && b.sp.ground > rnd() && !water(world.surfaceAt(px, pz))) { to = { x: px, y: world.height(px, pz), z: pz, yaw: a, state: 'ground' }; break; }
      const near = treesNear(px, pz, 10);
      const p = near.length && perchOn(near[Math.floor(rnd() * near.length)], Math.floor(rnd() * 6), !!b.sp.trunk);
      if (p && perchable(p)) to = { ...p, state: 'perch' };
    }
    if (!to) { const a = away, px = b.x + Math.sin(a) * 50, pz = b.z + Math.cos(a) * 50; to = { x: px, y: world.height(px, pz) + 25, z: pz, yaw: a, state: 'gone' }; }
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    b.fly = { from: [b.x, b.y, b.z], to, t: 0, len: Math.max(0.6, d / (b.sp.len > 0.4 ? 9 : 7.5)), arc: 1.5 + d * 0.12 };
    b.state = 'fly';
    b.yaw = Math.atan2(to.x - b.x, to.z - b.z);
  }
  return {
    birds,
    // eye: { x, z, heading } where the view is; threats: [{ x, z, v }] (the bike, you on foot); month; dark 0-1; hush 0-1 (fewer songs).
    step(dt, { eye, threats = [], month = 7, dark = 0 }) {
      const ev = [];
      while (birds.length < n) birds.push({ on: false });
      // Fill one gap at a time, a few times a second, so a new map's first frame does no searching.
      if ((wait -= dt) <= 0) {
        wait = 0.25;
        const b = birds.find(q => !q.on || Math.hypot(q.x - eye.x, q.z - eye.z) > ROOM || (q.sp.night ? dark < 0.5 : dark > 0.85 && !q.sp.soar));
        if (b) place(b, eye.x, eye.z, eye.heading ?? 0, month, dark, b.on);
      }
      for (const b of birds) {
        if (!b.on) continue;
        b.t += dt;
        if (b.state === 'soar') {                // wheeling: a slow circle, drifting
          b.a += b.dir * dt * 9 / b.r;
          b.x = b.cx + Math.sin(b.a) * b.r; b.z = b.cz + Math.cos(b.a) * b.r;
          b.yaw = b.a + b.dir * Math.PI / 2; b.bank = b.dir * 0.35; b.flap = (b.t % 6) < 1.2 ? b.t * 14 : 0.4;
        } else if (b.state === 'fly') {           // a bounding arc: flaps in bursts, the wings folded between
          const f = b.fly, k = Math.min(1, (f.t += dt) / f.len), e = k * k * (3 - 2 * k);
          b.x = f.from[0] + (f.to.x - f.from[0]) * e; b.z = f.from[2] + (f.to.z - f.from[2]) * e;
          const small = b.sp.len < 0.2, bound = small ? Math.abs(Math.sin(b.t * 9)) * 0.25 : 0;
          b.y = Math.max(f.from[1] + (f.to.y - f.from[1]) * e + Math.sin(k * Math.PI) * f.arc + bound, k < 0.97 ? world.height(b.x, b.z) + 0.4 : -Infinity);
          b.flap = small && Math.sin(b.t * 4.5) < 0 ? 0.4 : b.t * (small ? 26 : 13);
          b.bank = 0;
          if (k >= 1) {
            if (f.to.state === 'gone') { b.on = false; continue; }
            Object.assign(b, { x: f.to.x, y: f.to.y, z: f.to.z, yaw: f.to.yaw ?? b.yaw, state: f.to.state, fly: null, flap: 0, move: 6 + rnd() * 25, sing: 1 + rnd() * 30 / b.sp.sings });
          }
        } else {                                  // perched or on the ground: looks about, hops and pecks, sings, moves on
          b.flap = 0; b.bank = 0;
          if ((b.look -= dt) <= 0) { b.look = 0.4 + rnd() * 1.8; b.turn = (rnd() - 0.5) * 1.6; }
          if (b.state === 'ground') {
            if ((b.hop -= dt) <= 0) {
              b.hop = 0.3 + rnd() * 1.2;
              if (rnd() < 0.6) {
                const a = b.yaw + (rnd() - 0.5) * 1.5, s = b.sp.len * (b.id === 'robin' || b.id === 'dove' ? 2.2 : 1.4);
                const nx = b.x + Math.sin(a) * s, nz = b.z + Math.cos(a) * s;
                if (!water(world.surfaceAt(nx, nz))) { b.x = nx; b.z = nz; b.yaw = a; b.y = world.height(nx, nz); b.hopT = 0.15; }
              } else b.peck = 0.35;
            }
            b.peck = Math.max(0, b.peck - dt); b.hopT = Math.max(0, (b.hopT ?? 0) - dt);
          }
          if ((b.sing -= dt) <= 0) {
            const dawn = b.sp.dusk ? 1 + 2 * Math.max(0, 1 - Math.abs(dark - 0.4) * 3) : 1;
            b.sing = (8 + rnd() * 50) / b.sp.sings / dawn;
            ev.push({ sing: b });
          }
          if ((b.move -= dt) <= 0 && !b.sp.night) { b.move = 10 + rnd() * 35; flyOff(b, null, null, month); }
        }
        // Flushed: something coming at it (a moving bike within its distance, someone walking right up).
        if (b.state === 'perch' || b.state === 'ground') {
          for (const t of threats) {
            const d = Math.hypot(t.x - b.x, t.z - b.z, (t.y ?? b.y) - b.y);
            if (d < (t.v > 1.5 ? b.sp.shy : t.v > 0.4 ? b.sp.shy * 0.45 : b.sp.shy * 0.2)) { flyOff(b, t.x, t.z, month); ev.push({ flush: b }); break; }
          }
        }
      }
      return ev;
    },
    // A bird to the eye, for checks: drop it right here (id, state).
    put(id, x, z, state = 'ground', i = 0) {
      while (birds.length < n) birds.push({ on: false });
      const b = birds[i], sp = SPECIES[id];
      Object.assign(b, { id, sp, on: true, t: 0, sing: 99, move: 99, hop: 99, peck: 0, look: 0, flap: 0, state, x, z, y: world.height(x, z), yaw: 0, fly: null });
      return b;
    },
  };
}

// ---- The life list: state.birds = { [id]: { seen?: { t, map }, heard?: { t, map } } } ----
export const lifeList = state => (state.birds ??= {});
// A bird put on the list (how: 'seen' or 'heard'): the caps it pays (0 if it was already there that way) and whether the list is done.
export function logBird(state, id, how, map) {
  if (how === 'seen') { did('birds', 1, id); skill('name'); }         // awards.js: naming one counts every time, new or not
  const list = lifeList(state), e = list[id] ??= {};
  if (e[how] || !SPECIES[id]) return { pay: 0 };
  const first = !e.seen && !e.heard;
  e[how] = { t: Math.round(state.odo ?? 0), map };
  let pay = how === 'seen' ? SPECIES[id].pay : first ? HEARD_PAY : 0;
  const done = IDS.every(k => list[k]?.seen || list[k]?.heard) && first;
  if (done) pay += LIST_SET;
  return { pay, first, done };
}
export const listCount = state => IDS.filter(k => lifeList(state)[k]?.seen || lifeList(state)[k]?.heard).length;
