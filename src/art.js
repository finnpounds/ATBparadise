// Sculptures out in the country, and the yards of the people who make them (Finn, 2026-12-28: "have cool sculptures throughout the landscape, like the decordova museum or the louisiana museum. artists in the game as npcs";
// "calder inspirations for mobiles etc"; "npcs who like art"). Eight made-up makers with a way of working each. Every work, title and person is ours: nothing here copies a real one, and no real artist is named.
// What there is of each kind and what of it is solid is here, where it all stands is artSpots.js (tools/artspots.mjs finds the places), artMesh.js draws it, artFolk.js has the people and what there is to do. No drawing here.
// Laid last (main.js, check.mjs), with no dice, so nothing placed moves.
import { MAP_ID } from './maps.js';
import { ARTSPOTS } from './artSpots.js';

export const ARTISTS = {
  Thora: { of: 'rusted steel', yard: 'wheelhouse' }, Florian: { of: 'things the wind turns', yard: 'strade' }, Ndidi: { of: 'sticks', yard: 'bridges' }, Odette: { of: 'painted steel', yard: 'fourwinds' },
  Magnus: { of: 'stone', yard: 'highland' }, Saskia: { of: 'small bronzes', yard: 'tutorial' }, Fen: { of: 'things that ring', yard: 'fattire' }, Cyrus: { of: 'polished steel', yard: 'redwood' },
};
// Each kind. by: whose; r: the ground it wants to itself, m; fall: how much that ground may drop, m; see: how far off its bench is; far: how far off it is drawn; site: where it belongs (the tool);
// solid: boxes [u, v, half width, half depth, turned by, how tall]: u to the right as it faces its bench, v toward the bench. seats: [u, v, height, turned by].
const ring = (r, n, gap = 0, low) => Array.from({ length: n }, (_, i) => (i + 0.5) * Math.PI * 2 / n).filter(t => Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) > gap).map(t => [Math.sin(t) * r, Math.cos(t) * r, Math.PI * r / n, 0.14, t, low]);
export const LONG = 13, GAP = 1.25;                       // a pair of plates beside a trail: how long, and how far clear of the tread
export const KIND = {
  bend: { by: 'Thora', site: 'trail', what: 'Two plates of rusted steel', r: 7, fall: 9, far: 520, solid: s => [-1, 1].flatMap(e => [-1, 0, 1].map(i => [e * (s.half + GAP + 0.1), i * LONG / 3, 0.16, LONG / 6, 0])) },
  fold: { by: 'Thora', site: 'open', what: 'One sheet of steel, folded twice', r: 4.4, fall: 1.6, see: 13, far: 620, solid: () => [[-0.2, 0.9, 2.3, 0.18, 0.05], [-0.9, -1.75, 2.1, 0.18, 0.2]] },
  stack: { by: 'Thora', site: 'brow', what: 'Five girders, leaning', r: 4.6, fall: 1.8, see: 17, far: 900, solid: () => [[-2.6, 1.4, 0.35, 0.35, 0], [2.5, 1.6, 0.35, 0.35, 0], [2.2, -1.9, 0.35, 0.35, 0], [-2.1, -2, 0.35, 0.35, 0]] },
  arch: { by: 'Florian', site: 'trail', what: 'Painted steel, bolted', r: 6, fall: 9, far: 700, solid: s => [-1, 1].flatMap(e => [[e * (s.half + 1.75), 1.5, 0.45, 0.3, 0], [e * (s.half + 1.75), -1.5, 0.45, 0.3, 0]]) },
  mobile: { by: 'Florian', site: 'shore', what: 'Sheet steel, rod, and whatever wind there is', r: 3.6, fall: 1.5, see: 11, far: 520, solid: () => [[-2.5, 0, 0.5, 0.5, 0]], push: 'give it a push' },
  vanes: { by: 'Florian', site: 'brow', what: 'Three long blades on one mast', r: 3.6, fall: 1.8, see: 16, far: 800, solid: () => [[0, 0, 0.4, 0.4, 0]], push: 'give a blade a push' },
  flock: { by: 'Florian', site: 'brow', what: 'Forty leaves of tin', r: 6, fall: 3.5, see: 13, far: 420, solid: () => [] },
  nest: { by: 'Ndidi', site: 'open', what: 'Willow, and nothing holding it', r: 3.8, fall: 1, see: 10, far: 420, solid: () => ring(2.55, 14, 0.42, 1.6), seats: [[0, -1.25, 0.34, 0], [-1.1, -0.5, 0.34, 0.9]] },
  spires: { by: 'Ndidi', site: 'woods', what: 'Maple saplings, wound', r: 4, fall: 1.4, see: 11, far: 420, solid: () => [[-1.9, -0.5], [1.9, -0.2], [0.1, -2.1]].flatMap(([x, z]) => ring(1.15, 8, 0.5).map(b => [b[0] + x, b[1] + z, ...b.slice(2)])) },
  swirl: { by: 'Ndidi', site: 'woods', what: 'Hazel, two weeks and a lot of tea', r: 5.6, fall: 2.4, see: 11, far: 360, solid: () => [-4, -2, 0, 2, 4].map(u => [u, -0.55, 1, 0.45, 0]) },
  ribbon: { by: 'Odette', site: 'open', what: 'Painted steel tube', r: 3.4, fall: 1.2, see: 13, far: 700, solid: () => [[0, 0, 1.5, 1, 0]] },
  sticks: { by: 'Odette', site: 'open', what: 'Nine poles, nine colors', r: 4.2, fall: 1.4, see: 14, far: 700, solid: () => [[0, 0, 1.2, 1.2, 0.4]] },
  noodle: { by: 'Odette', site: 'open', what: 'One yellow pipe', r: 7, fall: 3.4, see: 15, far: 620, solid: () => [-7, -3.8, -0.6, 2.6, 5.4, 7.4].map(u => [u, 0, 0.3, 0.25, 0]) },
  poise: { by: 'Magnus', site: 'brow', what: 'Two stones. No pin, whatever they say', r: 3.2, fall: 1.4, see: 11, far: 700, solid: () => [[0, 0, 0.9, 0.8, 0]] },
  split: { by: 'Magnus', site: 'open', what: 'One stone, cut and polished', r: 3.6, fall: 1.2, see: 10, far: 480, solid: () => [[-1.65, 0, 1.05, 1.25, 0], [1.65, 0, 1.05, 1.25, 0]] },
  coil: { by: 'Magnus', site: 'open', what: 'Dry stone, one winter', r: 5.2, fall: 1.2, see: 13, far: 420, solid: () => coilOf().filter((_, i) => i % 2 === 0).map(q => [q.u, q.v, 0.62, 0.24, q.t, q.h]) },
  hare: { by: 'Saskia', site: 'woods', what: 'Bronze', r: 1.8, fall: 0.6, see: 0, far: 150, solid: () => [], seats: [[0.45, 0.05, 0.45, 0]] },
  bather: { by: 'Saskia', site: 'shore', what: 'Bronze, on a rock that was there', r: 1.6, fall: 1.2, see: 5, far: 170, solid: () => [[0, 0, 0.6, 0.5, 0]] },
  stair: { by: 'Saskia', site: 'woods', what: 'Bronze on granite', r: 2.2, fall: 1, see: 4.5, far: 170, solid: () => [[0, 0, 1.05, 0.9, 0]] },
  queue: { by: 'Saskia', site: 'woods', what: 'Nine bronzes, one log', r: 2.8, fall: 0.8, see: 5, far: 170, solid: () => [[0, 0, 2, 0.28, 0, 0.8]] },
  pipes: { by: 'Fen', site: 'side', what: 'Eleven pipes, tuned by ear', r: 3.4, fall: 1.6, see: 8, far: 420, solid: () => [[0, 0, 2.7, 0.22, 0]], ring: 'run a hand along the pipes' },
  bowls: { by: 'Fen', site: 'woods', what: 'Three bronze bowls and an oak beam', r: 2.8, fall: 0.9, see: 8, far: 420, solid: () => [[-1.9, 0, 0.2, 0.6, 0], [1.9, 0, 0.2, 0.6, 0]], ring: 'ring a bowl' },
  horn: { by: 'Fen', site: 'shore', what: 'Copper. Put your ear to the small end', r: 3, fall: 1.2, see: 8, far: 520, solid: () => [[0.3, 0, 1.9, 0.5, 0]], ring: 'listen at the horn' },
  posts: { by: 'Cyrus', site: 'woods', what: 'Twenty-six posts, polished', r: 4.2, fall: 1.6, see: 11, far: 380, solid: () => postsOf().map(([u, v]) => [u, v, 0.1, 0.1, 0]) },
  drop: { by: 'Cyrus', site: 'shore', what: 'Polished steel, one piece', r: 2.6, fall: 1, see: 11, far: 620, solid: () => [[0, 0, 0.95, 0.95, 0]] },
  float: { by: 'Cyrus', site: 'pond', what: 'Seven steel balls and a pond', r: 6, fall: 99, see: 0, far: 420, solid: () => [] },
  dish: { by: 'Cyrus', site: 'brow', what: 'Steel, polished till it filled up', r: 3, fall: 1.3, see: 10, far: 620, solid: () => [[0, -0.4, 1.6, 0.9, 0]] },
  blades: { by: 'Cyrus', site: 'woods', what: 'Eleven strips of mirror, and whatever’s behind you', r: 4, fall: 1.6, see: 11, far: 420, solid: () => bladesOf().map(([u, v, a, w]) => [u, v, w / 2, 0.06, a]) },
  willow: { by: 'Cyrus', site: 'shore', what: 'Steel, wire, a hundred small mirrors', r: 3.4, fall: 1.2, see: 10, far: 420, solid: () => [[0, 0, 0.18, 0.18, 0]] },
  yard: { site: 'yard', what: '', r: 6.4, fall: 1.3, see: 0, far: 420, solid: () => [[-2.3, -3.15, 2.3, 0.12, 0], [-2.3, -2.35, 1.6, 0.42, 0], [3.7, -2.5, 1.1, 0.7, 0], [2.6, 0.4, 0.7, 0.6, 0]], seats: [[-0.6, 2.4, 0.42, 0]] },
};
// A wall that winds in on itself, low outside and high in the middle: its blocks, [u, v, turned by, height].
export function coilOf() { const out = []; for (let t = 0.9, i = 0; t < 14.2; i++) { const r = 0.55 + 0.29 * t; out.push({ u: Math.sin(t) * r, v: Math.cos(t) * r, t, h: 1.35 - 0.075 * t, r }); t += 0.62 / r; } return out; }
// The polished posts: scattered as trees are, none closer than an arm's length to the next.
export function postsOf() { const out = []; for (let i = 0; i < 26; i++) { const t = i * 2.39996, r = 0.68 * Math.sqrt(i + 0.7); out.push([Math.sin(t) * r + 0.13 * Math.sin(i * 7.1), Math.cos(t) * r + 0.13 * Math.cos(i * 5.3), 2.3 + 0.9 * Math.abs(Math.sin(i * 3.7))]); } return out; }

// The mirror blades: [u, v, the way it faces, wide, tall]: a loose row, each turned a little from the next, so the woods come apart into strips as you go by.
export function bladesOf() { return Array.from({ length: 11 }, (_, i) => [(i - 5) * 0.66, 0.5 * Math.sin(i * 1.7), 0.42 * Math.sin(i * 2.3 + 0.6), 0.34, 2.1 + 0.8 * Math.abs(Math.sin(i * 1.9 + 0.5))]); }

export const ART = { works: [], yards: [], all: [] };
// told: a told story, written without them. off: ids (map:title) a story wants away.
export function layArt(world, told = false, off = []) {
  const list = told || ART.all.length ? [] : (ARTSPOTS[MAP_ID] ?? []).filter(s => !off.includes(`${MAP_ID}:${s.n}`)); if (!list.length) return ART;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), clear = [];
  for (const s of list) {
    const K = KIND[s.k], sin = Math.sin(s.a), cos = Math.cos(s.a), at = (u, v) => [s.x + cos * u + sin * v, s.z - sin * u + cos * v], wet = s.k === 'float' ? world.waterAt(s.x, s.z) : -1;
    const o = { ...s, K, at, id: `${MAP_ID}:${s.n}`, by: s.by ?? K.by, y: wet >= 0 ? world.WATERS[wet].y : bare(s.x, s.z), bench: s.b && { x: s.b[0], z: s.b[1], a: s.b[2], y: bare(s.b[0], s.b[1]) + 0.45, n: s.n }, plate: s.p && { x: s.p[0], z: s.p[1], a: s.p[2], y: bare(s.p[0], s.p[1]) } };
    o.ground = (u, v) => bare(...at(u, v)) - o.y;
    for (const [u, v, hw, hd, t = 0, low] of K.solid(s)) world.addSolid(...at(u, v), Math.sin(s.a + t), Math.cos(s.a + t), hw, hd, low);
    o.seats = (K.seats ?? []).map(([u, v, h, t]) => { const [x, z] = at(u, v); return { x, z, a: s.a + t, y: bare(x, z) + h, n: s.k === 'yard' ? `${s.by}’s yard` : s.n }; }); if (o.bench) o.seats.push(o.bench);
    // Trees and bushes in it go, and in the way of the bench's view of it.
    if (K.site === 'trail') for (const e of [-1, 1]) clear.push([...at(e * (s.half + 1.5), -LONG / 2), ...at(e * (s.half + 1.5), LONG / 2), 1.7]); else if (K.site !== 'pond') clear.push([s.x, s.z, s.x, s.z, K.site === 'woods' ? Math.min(K.r, 4) : K.r]);
    if (o.bench) clear.push([s.x, s.z, o.bench.x, o.bench.z, 1.7]); if (o.plate) clear.push([o.plate.x, o.plate.z, o.plate.x, o.plate.z, 0.8]);
    ART.all.push(o); (s.k === 'yard' ? ART.yards : ART.works).push(o);
  }
  world.clearLanes(clear); world.feetAt(was);
  return ART;
}
// How many works there are in all, on every island, by maker: { Thora: 11, ... }, and by island.
export const WORKS = Object.entries(ARTSPOTS).flatMap(([map, L]) => L.filter(s => s.k !== 'yard').map(s => ({ map, n: s.n, by: KIND[s.k].by, id: `${map}:${s.n}` })));
