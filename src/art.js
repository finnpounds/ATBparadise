// Sculptures out in the country, and the yards of the people who make them (Finn, 2026-12-28: "have cool sculptures throughout the landscape, like the decordova museum or the louisiana museum. artists in the game as npcs";
// "npcs who like art"; "take inspiration from the land and stylistic vibe of my whole thing here. love for light, and nice shapes"). Eight made-up makers with a way of working each. Every work, title and person is ours: nothing here copies a real one, and no real artist is named.
// Most is what light does to a plain form, and what the form does back: color thrown on the grass, mirrors that spill the sun, shadows that finish a drawing ("things that cast and catch light nicely").
// What there is of each kind and what of it is solid is here, where it all stands is artSpots.js (tools/artspots.mjs finds the places), artMesh.js draws it, artFolk.js has the people and what there is to do. No drawing here.
// Laid last (main.js, check.mjs), with no dice, so nothing placed moves.
import { MAP_ID } from './maps.js';
import { ARTSPOTS } from './artSpots.js';

// Each has a home, a second island or two, and one thing they are after there ("artists could have their territories somewhat", Finn, 2026-12-28); Magnus's stones go everywhere ("the especially good stuff is throughout").
export const ARTISTS = {
  Thora: { of: 'steel, and wind', yard: 'wheelhouse', isles: ['wheelhouse', 'highflange'] }, Florian: { of: 'the sun, going over', yard: 'strade', isles: ['strade', 'volcano'] }, Ndidi: { of: 'wood you want to lean on', yard: 'bridges', isles: ['bridges', 'driftless'] },
  Odette: { of: 'paint, and where you stand', yard: 'fourwinds', isles: ['fourwinds', 'harvard', 'dropout'] }, Magnus: { of: 'stone', yard: 'highland', isles: ['highland', 'ridgegap'] }, Saskia: { of: 'small bronzes', yard: 'tutorial', isles: ['tutorial', 'homespoke'] },
  Fen: { of: 'glass, and what it does to the ground', yard: 'fattire', isles: ['fattire', 'paradise'] }, Cyrus: { of: 'mirrors, in the woods', yard: 'redwood', isles: ['redwood', 'fellsisland'] },
};
// Each kind. by: whose; r: the ground it wants to itself, m; fall: how much that ground may drop, m; see: how far off its bench is; far: how far off it is drawn; site: where it belongs (the tool);
// best: the hour it was made for (dawn, morning, noon, afternoon, sunset, dusk, night, rain): all of them are meant to look well at any other too ("most should look nice all times of day but be especially good at some"). faces: which way its bench looks, for that light: 'sunset', 'sunrise', or none;
// solid: boxes [u, v, half width, half depth, turned by, how tall]: u to the right as it faces its bench, v toward the bench. seats: [u, v, height, turned by].
export const OFF_TRAIL = 1.15;                             // m: how far off the tread a sun of `day` stands
export const KIND = {
  grass: { by: 'Thora', best: 'sunset', faces: 'sunset', site: 'brow', what: 'Seven blades of steel', r: 2.6, fall: 1.8, see: 17, far: 900, push: 'give it a push', solid: () => [[0, 0, 0.8, 0.6, 0]] },
  day: { by: 'Florian', best: 'afternoon', site: 'trail', what: 'Twelve suns, a morning to an evening. Ride it either way', r: 2, fall: 99, far: 700, solid: s => sunsOf(s).map(q => [q.u, q.v, 0.12, 0.12, 0]) },
  ripple: { by: 'Florian', best: 'rain', near: 'water', site: 'open', what: 'Limestone, where a drop fell', r: 5.6, fall: 1.5, see: 11, far: 420, push: 'knock on the middle', solid: () => [[0, 0, 0.35, 0.35, 0]] },
  seeds: { by: 'Ndidi', best: 'afternoon', site: 'open', what: 'Cedar, oiled. Lean on it', r: 3.8, fall: 1.1, see: 11, far: 520, solid: () => [[-2.3, 0.2, 0.6, 0.6, 0], [2.1, 0.9, 1.1, 0.5, 0.5, 0.9], [0.1, -1.55, 0.9, 0.12, 0], [-0.75, -0.95, 0.12, 0.6, 0], [0.95, -0.95, 0.12, 0.6, 0]], seats: [[0.1, -0.95, 0.46, 0]] },
  stand: { by: 'Odette', best: 'noon', site: 'open', what: 'Fence boards and paint. Sit down and they agree', r: 5, fall: 1.4, see: 14, far: 700, solid: s => boardsOf(s.v).map(q => [q.u, q.d, q.w / 2, 0.05, 0]) },
  poise: { by: 'Magnus', best: 'morning', site: 'brow', what: 'Two stones. No pin, whatever they say', r: 3.2, fall: 1.4, see: 11, far: 700, solid: () => [[0, 0, 0.9, 0.8, 0]] },
  ember: { by: 'Magnus', best: 'dusk', site: 'open', what: 'Four stones, and something warm between them', r: 2.8, fall: 1.2, see: 10, far: 620, solid: () => [[0, 0, 1.05, 0.95, 0]] },
  skyline: { by: 'Magnus', best: 'sunset', site: 'open', what: 'Dry stone. The top is the hill behind it, from where you sit', r: 4.8, fall: 1.3, see: 9, far: 520, solid: () => [[0, 0, 4.4, 0.3, 0]] },
  jacket: { by: 'Saskia', best: 'afternoon', site: 'woods', what: 'Bronze. The thermos is still full', r: 1.8, fall: 0.6, see: 0, far: 150, solid: () => [], seats: [[0.45, 0.05, 0.45, 0]] },
  bather: { by: 'Saskia', best: 'morning', site: 'shore', what: 'Bronze, on a rock that was there', r: 1.6, fall: 1.2, see: 5, far: 170, solid: () => [[0, 0, 0.6, 0.5, 0]] },
  camp: { by: 'Saskia', best: 'dusk', site: 'woods', what: 'Bronze on granite. Somebody leaves the light on', r: 2.2, fall: 1, see: 4.5, far: 170, solid: () => [[0, 0, 1.05, 0.9, 0]] },
  climb: { by: 'Saskia', best: 'morning', site: 'woods', what: 'Nine bronzes going up a log', r: 2.8, fall: 0.9, see: 5, far: 170, solid: () => [[0, 0, 2.1, 0.28, 0, 0.8]] },
  floats: { by: 'Fen', best: 'morning', site: 'pond', what: 'Glass net floats. They came ashore and stayed', r: 6, fall: 99, see: 0, far: 520, solid: () => [] },
  moon: { by: 'Fen', best: 'night', site: 'open', what: 'Glass, one breath, a very large oven', r: 3, fall: 1.1, see: 11, far: 700, solid: () => [[0, 0, 1.2, 1.2, 0]] },
  bells: { by: 'Fen', best: 'afternoon', site: 'side', what: 'Eleven glass bells on a fence', r: 3.4, fall: 1.6, see: 8, far: 360, solid: () => [[0, 0, 2.8, 0.14, 0, 1.2]], ring: 'run a hand along the bells' },
  dew: { by: 'Cyrus', best: 'dawn', faces: 'sunrise', site: 'shore', what: 'Wire, two posts, one early morning in steel', r: 4.4, fall: 1.4, see: 10, far: 520, solid: () => [[-3.6, 0, 0.14, 0.14, 0], [3.6, 0, 0.14, 0.14, 0]] },
  gap: { by: 'Cyrus', best: 'noon', site: 'woods', what: 'A tree that came down in the wind, and a piece of steel', r: 4, fall: 0.9, see: 8, far: 420, solid: () => [[0, 0, 3.7, 0.4, 0, 0.9]] },
  native: { by: 'Magnus', best: 'rain', site: 'open', what: 'Cut from this hill, and the rest of the block', r: 3.4, fall: 1.3, see: 9, far: 620, solid: () => [[0, 0, 0.95, 0.75, 0], [-1.7, -2.2, 0.75, 0.6, 0.4, 0.9]] },
  lens: { by: 'Magnus', best: 'sunset', faces: 'sunset', site: 'brow', what: 'Alabaster, eleven inches thick. Be here when the sun goes down', r: 2.6, fall: 1.4, see: 10, far: 900, solid: () => [[0, 0, 1.4, 0.35, 0]] },
  shade: { by: 'Thora', best: 'noon', site: 'open', what: 'Copper leaves, for a hill with no tree', r: 3.6, fall: 1.1, see: 0, far: 800, solid: () => [[0, -0.9, 0.2, 0.2, 0], [0, 0.55, 0.85, 0.22, 0, 0.5]], seats: [[0, 0.55, 0.45, 0]] },
  nearly: { by: 'Florian', best: 'afternoon', site: 'open', what: 'Half a ring. The sun does the other half', r: 4.2, fall: 0.6, see: 10, far: 620, solid: () => [[-2.6, 0, 0.2, 0.2, 0], [2.6, 0, 0.2, 0.2, 0]] },
  both: { by: 'Odette', best: 'morning', site: 'side', what: 'Cedar and paint. Red going out, blue coming home', r: 4.6, fall: 1.5, see: 0, far: 620, solid: () => [[0, 0, 4.4, 0.2, 0]] },
  swell: { by: 'Ndidi', best: 'afternoon', site: 'open', what: 'Cedar slats. The stripes on the grass are part of it', r: 3.6, fall: 0.9, see: 0, far: 520, solid: () => [[0, 0, 2.5, 0.75, 0, 0.6]], seats: [[-0.7, 0.35, 0.47, 0]] },
  wash: { by: 'Fen', best: 'morning', through: 1, near: 'home', site: 'open', what: 'Glass, two posts and a line', r: 4.2, fall: 1.1, see: 10, far: 620, push: 'shake the line', solid: () => [[-3.3, 0, 0.12, 0.12, 0], [3.3, 0, 0.12, 0.12, 0]] },
  spill: { by: 'Cyrus', best: 'noon', site: 'open', what: 'Steel, cut flat sixty times. The rest of it is on the grass', r: 3.4, fall: 1.1, see: 9, far: 620, solid: () => [[0, 0, 1.05, 0.95, 0]] },
  prism: { by: 'Fen', best: 'noon', through: 1, site: 'open', what: 'Three glass bars. White goes in', r: 3.6, fall: 0.9, see: 9, far: 520, solid: () => [[-1.58, 0, 0.12, 0.14, 0], [1.58, 0, 0.12, 0.14, 0], [0, 0, 1.5, 0.12, 0]] },
  ruled: { by: 'Cyrus', best: 'morning', site: 'side', what: 'Steel, nine thousand lines to the inch. Go by it slowly', r: 2.6, fall: 1.1, see: 0, far: 620, solid: () => [[0, 0, 1.3, 0.14, 0]] },
  half: { by: 'Cyrus', best: 'morning', site: 'still', what: 'Half of it. The pond has the rest', r: 4, fall: 99, see: 16, far: 700, solid: () => [] },
  through: { by: 'Cyrus', best: 'noon', site: 'open', what: 'Oak, and two of everything', r: 3.4, fall: 0.7, see: 8, far: 420, solid: () => [[-1.35, 0, 0.1, 0.1, 0], [1.35, 0, 0.1, 0.1, 0], [0.75, 1.5, 0.3, 0.3, 0, 0.5], [0.75, -1.5, 0.3, 0.3, 0, 0.5], [-0.85, 1.6, 0.3, 0.3, 0], [-0.85, -1.6, 0.3, 0.3, 0]] },
  yard: { site: 'yard', what: '', r: 6.4, fall: 1.3, see: 0, far: 420, solid: () => [[-2.3, -3.15, 2.3, 0.12, 0], [-2.3, -2.35, 1.6, 0.42, 0], [3.7, -2.5, 1.1, 0.7, 0], [2.6, 0.4, 0.7, 0.6, 0]], seats: [[-0.6, 2.4, 0.42, 0]] },
};
const jig = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// A day beside a trail: its twelve suns, by where the tool found them (s.on: [x, z, the way the trail goes] each): u, v from the work's middle; up: how high the sun's middle is over the ground; k: 0 at sunrise, 1 at sunset.
export const SUN = 0.62, sunsOf = s => (s.on ?? []).map(([x, z, a], i, L) => { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.a), n = Math.sin(s.a), k = i / (L.length - 1); return { u: dx * c - dz * n, v: dx * n + dz * c, a: a - s.a, k, up: 0.12 + 2.35 * Math.sin(k * Math.PI) }; });
// Boards stood about at all distances, which close up into one picture from the bench (EYE high, `see` off): x: where each is in the picture; u, d, w: where it stands and how wide it has to be for that.
export const EYE = 1.2, boardsOf = v => Array.from({ length: 27 }, (_, i) => { const x = (i - 13) * 0.27, d = -4.2 + 7.4 * jig(i * 5.3 + v * 31), k = (14 - d) / 14; return { x, d, k, u: x * k, w: 0.275 * k }; });

// The half ring of `nearly`: R across the middle; its steel rises from the two ends, and at ONCE (an hour by the clock, a month from March: the middle of September, and again in the middle of March) its shadow is the other half.
export const RING = 2.6, ONCE = [15.2, 6.4];
export const ART = { works: [], yards: [], all: [], mown: [] };      // mown: [x, z, metres] where the long grass is kept down round them: room about each, and the light they throw has somewhere to land
// told: a told story, written without them. off: ids (map:title) a story wants away.
export function layArt(world, told = false, off = []) {
  const list = told || ART.all.length ? [] : (ARTSPOTS[MAP_ID] ?? []).filter(s => !off.includes(`${MAP_ID}:${s.n}`)); if (!list.length) return ART;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), clear = [];
  for (const s of list) {
    const K = KIND[s.k], sin = Math.sin(s.a), cos = Math.cos(s.a), at = (u, v) => [s.x + cos * u + sin * v, s.z - sin * u + cos * v], wet = s.k === 'floats' || s.k === 'half' ? world.waterAt(s.x, s.z) : -1;
    const o = { ...s, K, at, id: `${MAP_ID}:${s.n}`, by: s.by ?? K.by, y: wet >= 0 ? world.WATERS[wet].y : bare(s.x, s.z), bench: s.b && { x: s.b[0], z: s.b[1], a: s.b[2], y: bare(s.b[0], s.b[1]) + 0.45, n: s.n }, plate: s.p && { x: s.p[0], z: s.p[1], a: s.p[2], y: bare(s.p[0], s.p[1]) } };
    // The wall whose top is the hill behind it: how high the land stands over the sitter's eye, every 7 inches or so along it.
    if (s.k === 'skyline' && o.bench) { const X = o.bench.x, Z = o.bench.z, E = o.bench.y + 0.8; o.tops = Array.from({ length: 48 }, (_, i) => { const u = -4.4 + 8.8 * i / 47, [x, z] = at(u, 0), l = Math.hypot(x - X, z - Z), dx = (x - X) / l, dz = (z - Z) / l; let t = -1; for (let d = 30; d < 1500; d *= 1.04) t = Math.max(t, (bare(X + dx * d, Z + dz * d) - E) / d); return [u, Math.min(2.7, Math.max(0.45, E + t * l - o.y))]; }); }
    o.ground = (u, v) => bare(...at(u, v)) - o.y;
    for (const [u, v, hw, hd, t = 0, low] of K.solid(s)) world.addSolid(...at(u, v), Math.sin(s.a + t), Math.cos(s.a + t), hw, hd, low);
    o.seats = (K.seats ?? []).map(([u, v, h, t]) => { const [x, z] = at(u, v); return { x, z, a: s.a + t, y: bare(x, z) + h, n: s.k === 'yard' ? `${s.by}’s yard` : s.n }; }); if (o.bench) o.seats.push(o.bench);
    // Trees and bushes in it go, and in the way of the bench's view of it.
    if (K.site === 'trail') for (const [x, z] of s.on) clear.push([x, z, x, z, 1.1]); else if (K.site !== 'pond' && K.site !== 'still') clear.push([s.x, s.z, s.x, s.z, K.site === 'woods' ? Math.min(K.r, 4) : K.r]);
    if (o.bench) clear.push([s.x, s.z, o.bench.x, o.bench.z, 1.7]); if (o.plate) clear.push([o.plate.x, o.plate.z, o.plate.x, o.plate.z, 0.8]);
    if (s.on) for (const [x, z, r] of s.on) ART.mown.push([x, z, K.site === 'trail' ? 1 : r + 0.6]); else if (K.site !== 'still') ART.mown.push([s.x, s.z, K.r + 1.4]); if (o.bench) for (let d = 0; d <= 1; d += 0.25) ART.mown.push([s.x + (o.bench.x - s.x) * d, s.z + (o.bench.z - s.z) * d, 1.7]);
    ART.all.push(o); (s.k === 'yard' ? ART.yards : ART.works).push(o);
  }
  world.clearLanes(clear); world.feetAt(was);
  return ART;
}
// How many works there are in all, on every island, by maker: { Thora: 11, ... }, and by island.
export const WORKS = Object.entries(ARTSPOTS).flatMap(([map, L]) => L.filter(s => s.k !== 'yard').map(s => ({ map, n: s.n, by: KIND[s.k].by, id: `${map}:${s.n}` })));
