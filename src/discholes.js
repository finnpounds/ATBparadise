// The disc golf courses drawn by hand, a hole at a time (Finn, 2026-12-28: "like are disc courses thought about?"). Until then every island but High Flange had six holes laid by one search
// (venues.js layCourse): 45 to 85 m, zigzag, over whatever field was open. No drawing here: discMesh.js draws them. docs/golf.md, "Courses drawn by hand".
//
// They are laid last of all (layDiscs), since much else on an island was placed clear of the holes the search found: those stay in COURSES until everything stands where it always has.
// A hole: n its name; tee, basket and via (where the fairway bends) as [x, z]; par; say, the one line its flyover shows. ways: the lines thrown down, each a list of points and half
// its width, kept clear of whatever grows (else tee to basket through via, 2.6). woods: what is planted to make the shape, [x, z, how far round, how many, kinds]. steps: terraces of stone
// the basket stands on. deck: a wooden tee. things: what is put in the way, with its own size.
import { MAP_ID } from './maps.js';
import { locals } from './locals.js';

export const DRAWN = {
  // Little Ringham: from the edge of town out through the Lean-to's woods and home along the water. Each hole wants one new thing of you.
  tutorial: { title: 'Six to the Pond', band: 0xd9603f, holes: [
    { n: 'Hello', tee: [-124, 52], basket: [-166, 38], par: 3, say: 'Wide open. Just throw it.' },
    { n: 'Lean', tee: [-183, 41], via: [[-198, 6]], basket: [-184, -20], par: 3, say: 'Bend it round the trees, or thread the gap.', ways: [[[[-183, 41], [-198, 6], [-184, -20]], 3.4], [[[-183, 41], [-184, -20]], 1.3]], woods: [[-179.5, 7, 7, 13, 'sugarmaple redoak'], [-188.5, 5, 4.6, 9, 'paperbirch']] },
    { n: 'Keyhole', tee: [-194, -27], basket: [-202, -82], par: 3, say: 'Low and straight, under the branches.', ways: [[[[-194, -27], [-202, -82]], 2.5]], woods: [[-205, -52, 6, 10, 'hemlock'], [-191, -56, 6, 10, 'hemlock']] },
    { n: 'Round the Corner', tee: [-190, -90], via: [[-164, -63]], basket: [-126, -62], par: 4, say: 'Two easy throws, or one clever one.', ways: [[[[-190, -90], [-164, -63], [-126, -62]], 3.6]], woods: [[-158, -80, 7, 14, 'whitepine redoak'], [-146, -71.5, 4.4, 8, 'redoak']] },
    { n: 'Goalposts', tee: [-111, -76], basket: [-52, -58], par: 3, say: 'Between the two pines.', woods: [[-84.4, -70.7, 0, 1, 'whitepine'], [-85.6, -65.4, 0, 1, 'whitepine'], [-83, -76.5, 3, 5, 'whitepine'], [-87, -59.6, 3, 5, 'whitepine']] },
    { n: 'Over the Pond', tee: [-33, -72], basket: [-15, -3], par: 3, say: 'Across the water. The beach is on your right if you lose your nerve.', deck: true },
  ] },
  // Wrenchberg: once round the lake under the ski town, from the disc shop's door and back to it.
  wheelhouse: { title: 'Once Round the Lake', band: 0x3f7fb0, holes: [
    { n: 'The Step', tee: [-212, -440], basket: [-187, -473], par: 3, say: 'Short, and all uphill.', steps: 2, things: [{ k: 'rock', x: -195, z: -464.5, r: 1.1 }, { k: 'rock', x: -192.2, z: -466.6, r: 0.8 }] },
    { n: 'The Drop', tee: [-179, -481], basket: [-146, -428], par: 3, say: 'It carries further than you think, and the lake is right behind.', deck: true, things: [{ k: 'rock', x: -157, z: -441, r: 1.3 }, { k: 'rock', x: -150, z: -443, r: 0.9 }] },
    { n: 'The Cove', tee: [-131, -438], basket: [-66, -464], par: 3, say: 'Over the water, or the long way up the shore.', ways: [[[[-131, -438], [-66, -464]], 3], [[[-131, -438], [-116, -462], [-90, -466], [-66, -464]], 2.6]] },
    { n: 'The Corner', tee: [-58, -470], via: [[-16, -470]], basket: [-2, -441], par: 4, steps: 1, say: 'Along the wood and down, or cut the corner over the lake.', woods: [[-19, -459, 4.6, 9, 'larch bluespruce'], [-1, -467, 4, 7, 'larch bluespruce']] },
    { n: 'The Outlet', tee: [-4, -414], basket: [-96, -384], par: 3, say: 'All downhill to the stream. Over it, or up to it?', deck: true },
    { n: 'Home', tee: [-104, -390], basket: [-204, -438], par: 4, say: 'Long. Stay high, there is a wall in front of the basket.', things: [{ k: 'wall', x: -187, z: -430, a: -2.02, len: 13 }] },
  ] },
  // Homespoke: round the hay field where people come to watch the sun go down, finishing with it in your eyes.
  homespoke: { title: 'The Sundown Six', band: 0xe88a2e, holes: [
    { n: 'Doorstep', tee: [-560.5, -51], basket: [-602, 0], par: 3, say: 'Off the porch and over the road.' },
    { n: 'Haystacks', tee: [-610, 4], basket: [-668, 28], par: 3, say: 'Between them, round them or over them.', things: [{ k: 'hay', x: -634, z: 12, a: -1.18, n: 5, up: 2 }, { k: 'hay', x: -636.5, z: 20.5, a: -1.18, n: 4, up: 2 }, { k: 'hay', x: -650, z: 17, a: -1.18, n: 3, up: 1 }] },
    { n: 'Over the Lip', tee: [-674, 36], basket: [-650, 80], par: 3, say: 'You will not see it land.', woods: [[-647, 91, 6, 9, 'beech hickory']] },
    { n: 'Hedgerow', tee: [-642, 84], basket: [-578, 92], par: 3, say: 'A tunnel. Keep it under the leaves.', ways: [[[[-642, 84], [-578, 92]], 2.5]], woods: [[-618, 81.6, 4, 7, 'beech redcedar'], [-601, 95.4, 4, 7, 'beech redcedar'], [-613, 93.5, 3.6, 6, 'beech redcedar']] },
    { n: 'The Big Oak', tee: [-566, 84], basket: [-507, 31], par: 3, say: 'Left or right of the oak. It never moves.', things: [{ k: 'oak', x: -538.5, z: 59.3 }] },
    { n: 'Last Light', tee: [-500, 22], basket: [-554, -13], par: 3, say: 'Straight at the sunset.', steps: 2, lamps: true },
  ] },
  // Old Chainstay: from the disc shop's porch over the field to Lakeview's, and back with the big lake all down one side.
  bridges: { at: 'Lakeview Links', title: 'Lakeview Links', band: 0x4f8f8a, holes: [
    { n: 'Front Porch', tee: [284, -670], basket: [316, -616], par: 3, say: 'Off the shop\'s porch and over the trail.' },
    { n: 'Dry Dock', tee: [320, -608], basket: [266, -606], par: 3, say: 'Four boats up for the winter. Through, or over.', things: [{ k: 'boat', x: 294, z: -611.6, a: 0.1 }, { k: 'boat', x: 291.5, z: -604.6, a: -0.15 }, { k: 'boat', x: 283, z: -608, a: 0.08 }, { k: 'boat', x: 280, z: -601, a: 0.2 }] },
    { n: 'Bait and Tackle', tee: [264, -592], basket: [316, -567], par: 3, say: 'Into the woods. Pick a gap and trust it.', ways: [[[[264, -592], [289, -585], [316, -567]], 2.2], [[[264, -592], [292, -571], [316, -567]], 1.8]], woods: [[286, -578.6, 3, 6, 'hemlock paperbirch']] },
    { n: 'Up the Bank', tee: [318, -588], basket: [356, -613], par: 3, say: 'All uphill, to the edge of town.', steps: 1 },
    { n: 'Off the Porch', tee: [362, -611], basket: [402, -624], par: 3, say: 'Short and downhill, with the lake waiting behind it.', deck: true },
    { n: 'Shoreline', tee: [397, -627], basket: [303, -675], par: 4, say: 'Water all the way down the right.', deck: true },
  ] },
  // The Big Ring: round the rock bowl below Redrock's trading post. Down in, across, and out again; what lands badly rolls to the middle.
  fourwinds: { at: 'Slickrock Holes', title: 'The Punchbowl', band: 0xc4552d, holes: [
    { n: 'Over the Rim', tee: [190, 934], basket: [240, 957], par: 3, say: 'Down into the bowl. It will run when it lands.' },
    { n: 'The Bottom', tee: [246, 950], basket: [289, 937], par: 3, say: 'Short. Everything rolls toward it, and then past it.', things: [{ k: 'hoodoo', x: 276.5, z: 943.6, r: 1.1, h: 5 }] },
    { n: 'The Needles', tee: [291, 945], basket: [280, 1001], par: 3, say: 'Up the far side, between the needles.', steps: 1, things: [{ k: 'hoodoo', x: 281.6, z: 978, r: 1, h: 6.5 }, { k: 'hoodoo', x: 288.4, z: 980, r: 1.2, h: 5.2 }, { k: 'hoodoo', x: 292.6, z: 975, r: 0.9, h: 4.4 }] },
    { n: 'The Long Way Over', tee: [274, 1008], basket: [226, 951], par: 3, say: 'Clean across the bowl.', deck: true },
    { n: 'Climb Out', tee: [220, 958], basket: [192, 1001], par: 3, say: 'Uphill all the way. Leave it below the basket, never above.', steps: 2, things: [{ k: 'hoodoo', x: 203, z: 986.5, r: 1.2, h: 4.6 }] },
    { n: 'Last Orders', tee: [181, 994], basket: [186, 934], par: 3, say: 'Along the rim to the trading post.', things: [{ k: 'hoodoo', x: 185.2, z: 958, r: 1.3, h: 6 }] },
  ] },
  // High Flange's nine were drawn with the island (tools/build_highflange.mjs): they stay where they are, each hung by the road from one place to the next. These are their names, honest pars and corners.
  highflange: { title: 'The Rim Nine', band: 0xf2c531, keep: true, holes: [
    { n: 'Under the Arches', par: 3, say: 'Under the railway. Mind the piers.' },
    { n: 'Paddock Bend', par: 3, say: 'Over the bend. Listen for bikes.', things: [{ k: 'wall', x: -290.5, z: -117, a: 2.28, len: 9 }] },
    { n: 'Corduroy', par: 3, say: 'Down the ski run.' },
    { n: 'Gondola', par: 3, say: 'Along under the cable.', woods: [[-60, -207, 3.4, 6, 'aspen'], [-52, -219.5, 3.4, 6, 'aspen']] },
    { n: 'The Edge', par: 3, say: 'Off the edge of the hill. Let it fly.', deck: true },
    { n: 'The Pinch', par: 3, say: 'Under the last bend of the long road.', things: [{ k: 'rock', x: 176, z: -86.5, r: 1.3 }, { k: 'rock', x: 180.5, z: -80.4, r: 1 }] },
    { n: 'Runaway', par: 3, say: 'Beside the long road. Skip it if you dare.' },
    { n: 'Allotments', par: 3, say: 'Round the end of the orchard.', woods: [[203, 314, 3.2, 5, 'shadtree']] },
    { n: 'Tension', par: 3, say: 'Across the pond. All of it.', deck: true },
  ] },
};
export const DISCS = { drawn: null, woods: [], things: [], steps: [], tees: [] };        // what was laid: [x, z, ...] of the trees, and what discMesh.js draws

const plain = s => s !== 'water' && s !== 'road' && s !== 'gravel' && s !== 'dirt' && s !== 'mud' && s !== 'marsh';
const segment = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const waysOf = h => h.ways ?? [[[h.tee, ...(h.via ?? []), h.basket], 2.6]];
export const offLine = (h, x, z) => Math.min(...waysOf(h).map(([pts, half]) => Math.min(...pts.slice(1).map((b, i) => segment(x, z, pts[i], b))) - half));

// Every tee's floor, the drawn courses' and the others': a pad flush with the highest ground under it.
const frame = (x, z, a) => (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];
export const TEE = { hw: 0.65, hd: 1.3 };

// Called once, after everything (main.js, check.mjs); no dice. told: a told story keeps the course its scenes were walked on.
export function layDiscs(world, venues, told = false) {
  const D = DRAWN[MAP_ID], nth = D?.at ? venues.COURSES.findIndex(c => c.name === D.at) : 0, C = venues.COURSES[nth];
  if (!D || told || DISCS.drawn || !C?.holes.length) return DISCS;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), floors = [], clear = [];
  const old = C.holes.map(h => h.tee.join());
  const holes = D.holes.map((o, i) => { const at = D.keep ? C.holes[i] : o; return { ...o, tee: at.tee, basket: at.basket, length: [at.tee, ...(o.via ?? []), at.basket].reduce((n, p, k, l) => k ? n + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0) }; });
  world.dropFloors(f => f.k === 'tee' && old.includes([f.x, f.z].join()));
  for (const h of holes) {
    for (const [pts, half] of waysOf(h)) for (let i = 1; i < pts.length; i++) clear.push([...pts[i - 1], ...pts[i], half]);
    clear.push([...h.basket, ...h.basket, 4.5], [...h.tee, ...h.tee, 3]);
    for (const [pts, half] of waysOf(h)) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let k = 0; k <= n; k++) world.MOWN.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, half + 1.6]); }
  }
  for (const h of holes) for (const t of h.things ?? []) clear.push([t.x, t.z, t.x, t.z, t.k === 'oak' ? 7 : 2.4]);
  world.clearLanes(clear);

  for (const h of holes) {
    const [x, z] = h.tee, to = h.via?.[0] ?? h.basket, a = Math.atan2(to[0] - x, to[1] - z), at = frame(x, z, a), { hw, hd } = TEE, corners = [-1, 0, 1].flatMap(u => [-1, 0, 1].map(v => bare(...at(u * hw, v * hd))));
    const y = Math.max(...corners) + (h.deck ? 0.16 : 0.06), foot = Math.min(...corners);
    floors.push({ k: 'tee', x, z, s: Math.sin(a), c: Math.cos(a), hw, hd, y, fall: 0 });
    h.aim = a; DISCS.tees.push({ x, z, a, y, foot, deck: !!h.deck });
    if (h.steps) { const [bx, bz] = h.basket, y0 = bare(bx, bz), rings = Array.from({ length: h.steps }, (_, k) => ({ r: 1.05 + 0.6 * (h.steps - 1 - k), y: y0 + 0.42 * (k + 1) })); for (const q of rings) floors.push({ k: 'tee', x: bx, z: bz, r: q.r, y: q.y, fall: 0, stone: true }); DISCS.steps.push({ x: bx, z: bz, y: y0, rings }); }
  }
  // What stands in the way.
  for (const h of holes) for (const t of h.things ?? []) {
    const y = bare(t.x, t.z), a = t.a ?? 0, s = Math.sin(a), c = Math.cos(a);
    if (t.k === 'hay') world.addSolid(t.x, t.z, s, c, t.n * 0.62, 0.62, t.up > 1 ? 2.2 : 1.2);
    if (t.k === 'wall') world.addSolid(t.x, t.z, s, c, t.len / 2, 0.26, 0.92);
    if (t.k === 'rock') world.addSolid(t.x, t.z, 0, 1, t.r * 0.78, t.r * 0.78, t.r * 0.95);
    if (t.k === 'boat') world.addSolid(t.x, t.z, s, c, 0.72, 2.1, 1.25);
    if (t.k === 'hoodoo') world.addSolid(t.x, t.z, 0, 1, t.r * 0.72, t.r * 0.72, t.h * 0.95);
    if (t.k === 'oak') { world.addSolid(t.x, t.z, 0, 1, 0.62, 0.62); world.addSolid(t.x, t.z, 0, 1, 1.4, 1.4, 0.46); }
    DISCS.things.push({ ...t, y, a });
  }
  // The woods: a sunflower's spiral, so they stand evenly and none in a line; none on a trail, in a fairway or against something.
  const plant = [];
  for (const h of holes) for (const [cx, cz, r, n, kinds] of h.woods ?? []) for (let i = 0, k = kinds.split(' '); i < n; i++) {
    const m = r * Math.sqrt((i + 0.5) / n), t = i * 2.39996 + cx, x = Math.round((cx + Math.sin(t) * m) * 10) / 10, z = Math.round((cz + Math.cos(t) * m) * 10) / 10;
    if (holes.some(q => offLine(q, x, z) < 0.4 || Math.hypot(q.tee[0] - x, q.tee[1] - z) < 4 || Math.hypot(q.basket[0] - x, q.basket[1] - z) < 5) || world.blocked(x, z, 0) || [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([u, v]) => !plain(world.surfaceAt(x + u, z + v)))) continue;
    const kind = k[i % k.length];
    plant.push([x, z, Math.round((1.15 + 0.5 * ((i * 0.618) % 1)) * 100) / 100, CONES.has(kind) ? 0 : 1, kind]);
  }
  world.plantTrees(plant); DISCS.woods = plant;
  world.setFloors(floors); world.feetAt(was);
  C.holes.splice(0, C.holes.length, ...holes);                                // the same list: HOLES is it too
  C.par = holes.reduce((n, h) => n + h.par, 0); C.title = D.title; C.band = D.band; C.drawn = D.keep ? 'kept' : 'new'; venues.useCourse(0);
  for (const who of locals()) for (const l of who.leads) if (l.spot && l.at === `course:${C.name}`) [l.spot.x, l.spot.z] = holes[0].tee;     // whoever sends you there
  DISCS.drawn = C;
  return DISCS;
}
const CONES = new Set(['hemlock', 'whitepine', 'larch', 'bluespruce', 'redcedar']);
