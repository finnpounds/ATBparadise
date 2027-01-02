// Other riders out on the trails, doing their own thing (Finn, 2026-12-19: "other just like NPC riders whipping around in
// the game doing their own thing, and they should be able to like be broken down on the side of the trail, and you can
// like fix their stuff if you have the right materials"). Each rides a bike from the rigs, at their own pace, along the
// paths, choosing at each junction by the kind of trail they like. They say hello going by. Now and then one of them
// (never one you can see) breaks down and waits by the trail for a while: stop, and the action button offers what you
// can give (breakdowns.js NEEDS and helps). No rendering: main.js draws them.
import { DRAWS, severed, barred } from './drawbridges.js';
import { PATHS, height, HALF, SNUG, blocked, surfaceAt, nearestPath } from './world.js';
import { bikeBox, onBike, parkSpot, touching } from './elbows.js';
import { MAP_ID } from './maps.js';
import { heavyLegs, POWER, AS_IT_CAME } from './physics.js';
import { PRESETS, WIDE, resolve } from './catalogue.js';
import { NEED_KINDS, NEEDS } from './breakdowns.js';
import { COURSES, RANGE, KENDAMA, CAFE, GOLF_SITES } from './venues.js';
import { DAMA, ringSpot } from './damaspots.js';

const G = 9.8;
// look: shirt, shorts, skin, hair, cap (or null). pace: m/s on flat dirt. likes: how keen they are on each kind of path.
// does: the things off the bike they ride to (VENUES), and skill (0 to 1) how good they are at them, as a rival.
// has: what they'll share when you stop and hang out with them ('smoke', 'beer'); chat: what they talk about.
export const ROSTER = [
  { id: 'kai', name: 'Kai', rig: 'Summit race bike', skill: 0.8, does: ['disc', 'range'], pace: 7.6, likes: { dirt: 3, rock: 3, gravel: 1, road: 0.3 },
    look: [0x0ea5e9, 0x111827, 0xc68e62, 0x1a1a1a, null], says: ['On your left!', 'Rider back!', "Flow's good today."], has: [], chat: ['I do intervals on this loop. Yeah, I know.', 'Saw a deer on the ridge this morning. Big one.', 'You ever race? You should.'] },
  { id: 'june', name: 'June', rig: 'Basket bike', skill: 0.35, does: ['coffee', 'golf'], pace: 4.6, likes: { road: 2, gravel: 3, dirt: 1, rock: 0.2 },
    look: [0xfbbf24, 0x3b82f6, 0xf1c9a5, 0x7c2d12, 0xe11d48], says: ['Morning!', 'Lovely out, isn\'t it?', 'Mind the geese down by the water.'], has: ['beer'], chat: ['I only ride to the café and back, really. Best ride there is.', 'My basket has carried a whole watermelon.', 'The geese know me now. I bring them nothing and they still come.'] },
  { id: 'dez', name: 'Dez', rig: 'Freewheel klunker', skill: 0.55, does: ['range', 'kendama'], pace: 6, likes: { dirt: 3, rock: 2, gravel: 1, road: 0.5 },
    look: [0x7c3aed, 0x4b5563, 0x8d5a3b, 0x111111, 0xf97316], says: ['Coaster brakes, baby!', 'Nice rig.', 'Yeehaw.'], has: ['smoke', 'beer'], chat: ['Found this klunker in a barn. Forty bucks.', 'Coaster brake fades on the long ones. Part of the fun.', 'Somebody nailed a race plate to a tree out here. Ten of them, I heard.'] },
  { id: 'ola', name: 'Ola', rig: 'Drop-bar tourer', skill: 0.6, does: ['coffee', 'disc'], pace: 6.4, likes: { gravel: 3, road: 2, dirt: 1, rock: 0.3 },
    look: [0x16a34a, 0x1f2937, 0xe8bf9a, 0xd6b370, null], says: ['Hello there!', "Thirty miles in. Who's counting?", 'Beautiful light today.'], has: ['beer'], chat: ['Riding to the coast next week. Taking the long way.', 'Wool socks. That is the whole secret.', 'Slept out by the pond last month. Loons all night.'] },
  { id: 'remy', name: 'Remy', rig: 'Modern 1×12 ripper', skill: 0.75, does: ['range', 'disc'], pace: 7.2, likes: { rock: 3, dirt: 3, gravel: 0.6, road: 0.2 },
    look: [0xdc2626, 0x0f172a, 0xa86b45, 0x111111, null], says: ['Sick bike, dude.', 'Did you hit the drop back there?', 'Heads up!'], has: [], chat: ['I hit the big drop on the park line. Mostly landed it.', 'Tubeless, man. Never going back.', 'You should get a dropper. Kidding. Sort of.'] },
  { id: 'bea', name: 'Bea', rig: "Stock '92 Cordillera", skill: 0.65, does: ['kendama', 'golf', 'coffee'], pace: 5.6, likes: { dirt: 2, gravel: 2, road: 1, rock: 1 },
    look: [0xf472b6, 0x6b4f2e, 0xd9a47a, 0x9ca3af, 0x2f5d8a], says: ['Same bike!', 'Hiya.', "Don't tell anyone where the blueberries are."], has: ['smoke'], chat: ['Same bike since high school. Never letting it go.', 'Blueberries are up by the summit. Don\'t tell anyone.', 'Kendama by the water is my whole personality now.'] },
  { id: 'sam', name: 'Sam', rig: 'Disc 2× monstercross', skill: 0.7, does: ['disc', 'golf'], pace: 6.8, likes: { gravel: 3, dirt: 2, road: 1, rock: 1 },
    look: [0x65a30d, 0x57534e, 0xf0c8a0, 0xc08a3e, 0x111827], says: ['Morning.', 'Passing on your left.', 'Good day for it.'], has: ['beer'], chat: ['Monstercross is just a mountain bike that lies about it.', 'Found a frame in the woods once. Rusty, but real.', 'That gravel climb out of town gets me every time.'] },
];

// The crowd (2026-12-19, "draw far-away riders more simply so 20 to 30 can be out at once"): 21 more riders, made from these
// lists the same way every load, so the trails feel busy. Far off they are drawn as one simple shape (main.js); close up,
// like the seven above, as a whole bike and rider.
const CROWD = ['Ari', 'Moss', 'Tess', 'Cal', 'Nina', 'Otis', 'Pia', 'Rob', 'Lou', 'Vic', 'Ida', 'Gus', 'Wren', 'Hank', 'Suki', 'Nell', 'Bo', 'Fern', 'Jules', 'Mack', 'Rue'];
const CROWD_RIGS = MAP_ID === 'fattire' ? Object.keys(WIDE) : ['My Moondance', 'My Bedrock', 'My Flirtateür', "Stock '92 Cordillera", 'Basket bike', 'Freewheel klunker', 'Drop-bar tourer', 'Singlespeed One Thing', 'Disc 2× monstercross', 'Track fixie', 'Flatbed Grocer', 'Pip mini velo'];
const CROWD_SAYS = [['Hey!', 'Nice day for it.', 'Howdy.'], ['Morning!', 'On your left.', 'Good riding!'], ['Yo.', 'Cool bike.', 'Lovely out.']];
const CROWD_CHAT = [
  ['Just out for a spin. No plan.', 'I come out here to think. Mostly I think about snacks.', 'The light under the oaks this time of day, though.', 'Somebody stuck a ruler in the ground smack in the middle of everything. Who measures the woods?'],
  ['Built this one up from a free bin. Every part.', 'There are race plates nailed to trees, did you know?', 'Lunch by the water, then home. Perfect day.'],
  ['My knees say one more loop. My legs say no.', 'Saw a cat riding in somebody\'s basket. Living the dream.', 'Somebody sawed out that tree that was down. Hero.'],
];
const LIKES = [{ dirt: 3, rock: 2, gravel: 1, road: 0.5 }, { gravel: 3, road: 2, dirt: 1, rock: 0.3 }, { dirt: 2, gravel: 2, road: 1, rock: 1 }, { road: 2, gravel: 3, dirt: 1, rock: 0.2 }];
const DOES = [['coffee'], ['disc'], ['golf', 'coffee'], ['range'], ['kendama', 'coffee'], ['disc', 'golf']];
CROWD.forEach((name, i) => ROSTER.push({      // Wren is the last Chief's name now (firstday.js); and Hank is No Hurry’s (hurry/leg.js); the riders keep the ids, which saves hold
  id: name.toLowerCase(), name: { Wren: 'Wyn', Hank: 'Floyd' }[name] ?? name, rig: CROWD_RIGS[i % CROWD_RIGS.length], skill: 0.3 + ((i * 37) % 50) / 100, does: DOES[i % DOES.length],
  pace: 4.8 + ((i * 53) % 26) / 10, likes: LIKES[i % LIKES.length], says: CROWD_SAYS[i % 3], chat: CROWD_CHAT[(i + 1) % 3],
  has: [[], ['beer'], ['smoke'], ['beer', 'smoke']][i % 4], crowd: true,
}));

// The junctions: path points within 2 m of a point on another path. key(path, point index) -> [[path, point index], ...]
const key = (p, k) => p * 65536 + k;
const LINKS = new Map(), RIDDEN = PATHS.length;      // (the trails laid later, footpaths among them, are nobody's way)
function link() {
  LINKS.clear();
  const cells = new Map(), cell = (x, z) => `${Math.floor(x / 3)},${Math.floor(z / 3)}`;
  const all = PATHS.slice(0, RIDDEN); all.forEach((p, i) => { for (let k = 0; k < p.pts.length; k += 2) { const c = cell(p.pts[k], p.pts[k + 1]); (cells.get(c) ?? cells.set(c, []).get(c)).push([i, k]); } });
  all.forEach((p, i) => {
    for (let k = 0; k < p.pts.length; k += 2) {
      const x = p.pts[k], z = p.pts[k + 1], cx = Math.floor(x / 3), cz = Math.floor(z / 3), out = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [q, m] of cells.get(`${cx + a},${cz + b}`) ?? [])
        if (q !== i && Math.hypot(PATHS[q].pts[m] - x, PATHS[q].pts[m + 1] - z) < 2 && !out.some(o => o[0] === q)) out.push([q, m]);
      if (out.length) LINKS.set(key(i, k), out);
    }
  });
}
link();
export const JUNCTIONS = LINKS.size;
const MET = [...LINKS].flatMap(([n, to]) => to.map(([q]) => { const i = Math.floor(n / 65536), k = n % 65536; return [i, q, PATHS[i].pts[k], PATHS[i].pts[k + 1]]; })).filter(([i, q]) => i < q);      // which met which, and where, as the map has it

// Places riders go to off the bike (Finn, 2026-12-19: "other riders in the map riding around, like doing these basic
// activities ... you could like play with them in mini games and like join up"): the first disc golf course's tees, the
// mini golf, the slingshot range, the kendama bench and the café. spots: where they stand, in turn (a tee each hole).
export const VENUES = {};
{
  const c = COURSES[0]?.holes;
  if (c?.length) VENUES.disc = { name: 'disc golf', get spots() { return COURSES[0].holes.map(h => h.tee); }, each: 45 };   // (asked each time: discholes.js redraws the holes)
  const [golf] = GOLF_SITES;                             // the map's own course; nobody rides out to the others
  if (golf) VENUES.golf = { name: 'mini golf', spots: golf.course.holes.map((h, i) => golf.toWorld(i, h.tee[0], -1.2)), each: 25 };
  if (RANGE) VENUES.range = { name: 'the range', spots: [RANGE.mat], each: 200 };
  if (KENDAMA) VENUES.kendama = { name: 'kendama', get spots() { return [[KENDAMA.x, KENDAMA.z]]; }, each: 200, get room() { return DAMA.spot ? 3 : 1; } };   // (three in the ring where there is one: damaspots.js)
  if (CAFE) VENUES.coffee = { name: 'coffee', spots: [[CAFE.x, CAFE.z]], each: 220 };
}
// The way to each venue from anywhere on the paths: for every path point, the next point to ride to (a Dijkstra search
// out from the venue's nearest point, over the paths and their junctions), worked out once. node = key(path, point).
const NEXT = {};
const nodes = [];
PATHS.forEach((p, i) => { for (let k = 0; k < p.pts.length; k += 2) nodes.push(key(i, k)); });
const xz = n => { const P = PATHS[Math.floor(n / 65536)].pts, k = n % 65536; return [P[k], P[k + 1]]; };
const around = n => {
  const i = Math.floor(n / 65536), k = n % 65536, P = PATHS[i].pts, out = [];
  for (const d of [-2, 2]) if (k + d >= 0 && k + d <= P.length - 2) out.push([key(i, k + d), Math.hypot(P[k + d] - P[k], P[k + d + 1] - P[k + 1])]);
  for (const [q, m] of LINKS.get(n) ?? []) out.push([key(q, m), 0.5]);
  return DRAWS.some(D => D.br.cut) ? out.filter(([m]) => !severed(P[k], P[k + 1], ...xz(m))) : out;   // no way over a drawbridge stuck open
};
const nearestNode = (x, z) => { let best = Infinity, out = null; for (const n of nodes) { const [a, b] = xz(n), d = Math.hypot(a - x, b - z); if (d < best) { best = d; out = n; } } return [out, best]; };
// A small binary heap for the searches below: [cost, node] pairs, cheapest first.
function heap() {
  const h = [];
  return {
    get size() { return h.length; },
    push(e) { h.push(e); let i = h.length - 1; while (i) { const j = (i - 1) >> 1; if (h[j][0] <= h[i][0]) break; [h[i], h[j]] = [h[j], h[i]]; i = j; } },
    pop() { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; },
  };
}
// Cheapest way over the paths from node a to every node (cost: metres, times `weigh` for a stretch), as a map of the node
// each was reached from. weigh(n, m, surface) scales a step.
function search(a, weigh = () => 1) {
  const dist = new Map([[a, 0]]), from = new Map(), q = heap();
  q.push([0, a]);
  while (q.size) {
    const [d, n] = q.pop();
    if (d > dist.get(n)) continue;
    for (const [m, w] of around(n)) { const c = d + w * weigh(n, m); if (c < (dist.get(m) ?? Infinity)) { dist.set(m, c); from.set(m, n); q.push([c, m]); } }
  }
  return { dist, from };
}
const walkBack = (from, a, b) => { const out = [b]; while (out[out.length - 1] !== a) { const n = from.get(out[out.length - 1]); if (n == null) return null; out.push(n); } return out.reverse(); };

// A group ride's route (2026-12-19, "riders who invite you on a Sunday loop at a set time, with a coffee or beer stop"): out
// from (x, z) over the paths to a spot `len` metres off (within a fifth), as far as the paths allow from the start in a
// straight line, then back by the cheapest other way (the stretches ridden out cost four times as much coming back), so it is
// a loop where the paths make one. seed picks among the spots that fit. Returns { pts: [[x, z]...], stop: index of the
// stop in pts, length } or null.
export function groupRoute(x, z, len, seed = 0, likes = { dirt: 2, gravel: 2, road: 1, rock: 1 }) {
  len *= SNUG;                           // a small map has no room for a long one
  const [a, off] = nearestNode(x, z);
  if (a == null || off > 60) return null;
  const pref = (n, m) => 1 / Math.max(0.3, likes[PATHS[Math.floor(m / 65536)].surface] ?? 1) ** 0.5;
  const out = search(a, pref), fits = [];
  for (const [n, d] of out.dist) { const [px, pz] = xz(n); if (d > len * 0.8 && d < len * 1.2) fits.push([Math.hypot(px - x, pz - z), n]); }
  if (!fits.length) return null;
  fits.sort((p, q) => q[0] - p[0]);
  const pick = fits[Math.floor(Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1 * Math.min(12, fits.length))][1];
  const there = walkBack(out.from, a, pick);
  const used = new Set(there);
  const home = search(pick, (n, m) => pref(n, m) * (used.has(n) && used.has(m) ? 4 : 1));
  const back = walkBack(home.from, pick, a);
  if (!there || !back) return null;
  const pts = [...there, ...back.slice(1)].map(xz);
  let length = 0;
  for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { pts, stop: there.length - 1, length };
}
// Which stretch of the network each node is on (a few paths join up with nothing), and whether the trail nearest a spot is on the biggest, where the riders are. The first call walks
// it all, a bit at a time: ask with yield*. (rounds.js: a place for somebody to ride to has to be one they can.)
let BIGGEST = null;
export function* onTheNetwork(x, z) {
  if (!BIGGEST) {
    const seen = new Set(); let most = new Set(), k = 0;
    for (const n of nodes) if (!seen.has(n)) {
      const part = new Set([n]), next = [n]; seen.add(n);
      while (next.length) { for (const [m] of around(next.pop())) if (!seen.has(m)) { seen.add(m); part.add(m); next.push(m); } if (++k % 300 === 0) yield; }
      if (part.size > most.size) most = part;
    }
    BIGGEST = most;
  }
  let n = null, off = Infinity, k = 0;
  for (const m of nodes) { const P = PATHS[Math.floor(m / 65536)].pts, i = m % 65536, d = Math.hypot(P[i] - x, P[i + 1] - z); if (d < off) { off = d; n = m; } if (++k % 4000 === 0) yield; }
  return off < 110 && BIGGEST.has(n);
}
// A rider on a stretch that joins up with nothing (known once onTheNetwork has been asked).
export const cutOff = r => !!BIGGEST && !BIGGEST.has(key(r.p, r.k));
// The way to each venue: worked out at load for the games, and the first time anyone heads for a hub (hangouts.js).
// All of it at once, or a bit at a time for somebody who has the time (finding: yield* it).
// For check.mjs: how many junctions, the most ground between the two sides of one, and how much of it all is one network.
export function widest() {
  let gap = 0; for (const [n, to] of LINKS) for (const [q, m] of to) { const [a, b] = xz(n), [x, z] = xz(key(q, m)); gap = Math.max(gap, Math.hypot(a - x, b - z)); }
  const seen = new Set(); let most = 0; for (const s of nodes) if (!seen.has(s)) { let c = 0; const next = [s]; seen.add(s); while (next.length) { c++; for (const [m] of around(next.pop())) if (!seen.has(m)) { seen.add(m); next.push(m); } } most = Math.max(most, c); }
  return { n: LINKS.size, gap, whole: most / nodes.length };
}
// How far it is there from (x, z), m along the trails; Infinity if none go.
export function wayLong(id, { x, z }) { const next = NEXT[id], to = VENUES[id]?.from; let [n] = nearestNode(x, z), long = 0; while (n !== to) { const m = next?.get(n); if (m == null) return Infinity; const a = xz(n), b = xz(m); long += Math.hypot(a[0] - b[0], a[1] - b[1]); n = m; } return long; }
function routeTo(id) { const g = finding(id); for (;;) { const n = g.next(); if (n.done) return n.value; } }
function* finding(id) {
  {
    let turns = 0;
    const v = VENUES[id];
    const [vx, vz] = v.spots[0];
    let start = null, best = Infinity;
    for (const n of nodes) { const [x, z] = xz(n), d = Math.hypot(x - vx, z - vz); if (d < best) { best = d; start = n; } }
    if (best > 120) { delete VENUES[id]; return false; }      // too far off any path to ride to
    v.from = start;
    const dist = new Map([[start, 0]]), next = new Map(), heap = [[0, start]];
    const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const j = (i - 1) >> 1; if (heap[j][0] <= heap[i][0]) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
    while (heap.length) {
      const [d, n] = pop();
      if (d > dist.get(n)) continue;
      if (++turns % 200 === 0) yield;
      for (const [m, w] of around(n)) if (d + w < (dist.get(m) ?? Infinity)) { dist.set(m, d + w); next.set(m, n); push([d + w, m]); }
    }
    NEXT[id] = next;
  }
  return true;
}
for (const id of Object.keys(VENUES)) routeTo(id);
// The way to a spot, got ready ahead of whoever is going to be sent there (headFor), a bit at a time: on a big map it is 50 ms of looking.
export function* readyWay(id, at) { VENUES[id] ??= { name: 'hanging out', spots: [at], each: Infinity, hub: true }; if (!NEXT[id]) yield* finding(id); }
// A stuck drawbridge has been freed: every way is worked out again, when next wanted, with the road over it.
export function replan() { for (const id in NEXT) delete NEXT[id]; }
// Once the trails lie where they are to lie (main.js): a trail that was opened out or went another way has its points in other places under the same numbers, so what met it is looked for again.
// Till 2027-01-02 it was not, and on Clearanceville a rider turned from one trail on to another up to 600 ft away.
export function relink() {
  link();
  const near = (i, x, z) => { const P = PATHS[i].pts; let best = 144, k = -1; for (let n = 0; n < P.length; n += 2) { const d = (P[n] - x) ** 2 + (P[n + 1] - z) ** 2; if (d < best) { best = d; k = n; } } return k; },
    join = (i, k, q, m) => { const l = LINKS.get(key(i, k)) ?? []; if (!l.some(o => o[0] === q)) LINKS.set(key(i, k), [...l, [q, m]]); };
  const done = new Set(); for (const [i, q, x, z] of MET) { const c = `${i},${q},${Math.round(x / 8)},${Math.round(z / 8)}`; if (done.has(c)) continue; done.add(c);      // opened out, two that met may have no points within 2 m of each other now: they meet still
    const k = near(i, x, z); if (k < 0) continue; const m = near(q, PATHS[i].pts[k], PATHS[i].pts[k + 1]); if (m < 0) continue; join(i, k, q, m); join(q, m, i, k); }
  for (let i = 0; i < RIDDEN; i++) { const P = PATHS[i].pts; for (const k of [0, P.length - 2]) {      // and a trail that stops a few yards short of another comes out on it
    if ([-4, -2, 0, 2, 4].some(o => LINKS.has(key(i, k + o)))) continue;
    let best = 81, to = null; for (let q = 0; q < RIDDEN; q++) if (q !== i) { const Q = PATHS[q].pts; for (let m = 0; m < Q.length; m += 2) { const d = (Q[m] - P[k]) ** 2 + (Q[m + 1] - P[k + 1]) ** 2; if (d < best) { best = d; to = [q, m]; } } }
    if (to) { join(i, k, ...to); join(...to, i, k); } } }
  BIGGEST = null; replan();
}
// The way over the paths from near (ax, az) to near (bx, bz): [[x, z, surface]...] from the path point nearest a to the one
// nearest b, or null if either is more than `off` metres from a path or the paths don't join (quests.js: Kai's hill climb).
export function routeBetween(ax, az, bx, bz, off = 80) {
  const [a, da] = nearestNode(ax, az), [b, db] = nearestNode(bx, bz);
  if (a == null || b == null || da > off || db > off) return null;
  const out = search(a), way = walkBack(out.from, a, b);
  return way && way.map(n => [...xz(n), PATHS[Math.floor(n / 65536)].surface]);
}
// The same for somebody walking (routines.js), a bit at a time so no frame waits on it: a generator, that gives [[x, z, half the trail's width]...] in the end, or null.
export function* walkOver(ax, az, bx, bz, off = 90) {
  const [a, da] = nearestNode(ax, az), [b, db] = nearestNode(bx, bz);
  if (a == null || b == null || da > off || db > off) return null;
  const [tx, tz] = xz(b), left = n => { const [x, z] = xz(n); return Math.hypot(x - tx, z - tz); }, dist = new Map([[a, 0]]), from = new Map(), q = heap(), done = new Set();
  q.push([left(a), a]);
  for (let turns = 1; q.size; turns++) {
    const n = q.pop()[1];
    if (n === b) return walkBack(from, a, b).map(m => [...xz(m), PATHS[Math.floor(m / 65536)].half]);
    if (done.has(n)) continue;
    done.add(n);
    const d = dist.get(n);
    for (const [m, w] of around(n)) if (d + w < (dist.get(m) ?? Infinity)) { dist.set(m, d + w); from.set(m, n); q.push([d + w + left(m), m]); }
    if (turns % 60 === 0) yield;
  }
  return null;
}
// The ways between every two of some places ([[x, z]...]), one search a place: ways(places)[i][j] is as routeBetween gives (weekend.js's alleycat).
export function ways(places, off = 80) {
  const at = places.map(p => nearestNode(...p));
  return at.map(([a, da], i) => {
    const out = a != null && da <= off && search(a);
    return at.map(([b, db], j) => { const way = i !== j && out && db <= off ? walkBack(out.from, a, b) : null; return way && way.map(n => [...xz(n), PATHS[Math.floor(n / 65536)].surface]); });
  });
}
const ROLLING = { road: 0.006, gravel: 0.028, dirt: 0.02, rock: 0.015, grass: 0.05, sand: 0.06, wetsand: 0.02 };
// The speed a rider makes at `wkg` up or down a grade on a surface: power against gravity and rolling (and the air, roughly),
// capped where riders would be braking for bends.
const RACE_LEGS = POWER * AS_IT_CAME.power / 5.8;   // 5.8: your power when the riders' watts were picked
// You are quicker back up to speed after a bend since 2026-12-25 (LIVELY in physics.js): 5 to 9% on real trails, all of it off the climbs. So are they, up to the same caps.
const LIVELIER = 1.07;
export const raceSpeed = (wkg, grade, surface) => {
  const roll = G * (ROLLING[surface] ?? 0.02), a = G * grade + roll, k = 0.0045;          // k: the air's drag on a kilo, per (m/s)²
  wkg *= RACE_LEGS * heavyLegs(Math.max(0, G * grade) + roll, AS_IT_CAME.climb);              // as strong as your legs got (physics.js), and digging in as they do, so a race is as close as it was
  let lo = 0, hi = 30;
  for (let i = 0; i < 30; i++) { const v = (lo + hi) / 2; if (v * (a + k * v * v) < wkg) lo = v; else hi = v; }   // power = force × speed
  return Math.min(grade < 0.05 ? lo * LIVELIER : lo, grade < -0.02 ? 12.8 : 12.3);   // the flat cap goes with the standard rider's own pace there (28 mph)
};
const SPEEDS = { road: 1.15, gravel: 1.05, dirt: 1, rock: 0.85 };
const BREAK_EVERY = [240, 540];   // seconds of riding between one rider breaking down and the next (only one at a time)
const ROLLS = 40;                 // metres they ride across the grass between a trail and where they leave the bike (it was 15, and a jump past that)
export const WAITS = 540;         // seconds a broken-down rider waits for help before sorting it out themselves
const pts = r => PATHS[r.p].pts;
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const dirOf = (q, m, d) => Math.atan2(PATHS[q].pts[m + 2 * d] - PATHS[q].pts[m], PATHS[q].pts[m + 2 * d + 1] - PATHS[q].pts[m + 1]);

export function createRiders(rand = Math.random) {
  // Paths worth starting on: joined to others, long enough, and not right at the map's edge.
  const joined = new Set([...LINKS.keys()].map(k => Math.floor(k / 65536)));   // paths that meet another: none starts on an island
  const usable = PATHS.map((p, i) => i).filter(i => joined.has(i) && PATHS[i].pts.length >= 4 && Math.abs(PATHS[i].pts[0]) < HALF - 10 && Math.abs(PATHS[i].pts[1]) < HALF - 10);
  const riders = ROSTER.map((who, ri) => {
    const liked = usable.filter(i => (who.likes[PATHS[i].surface] ?? 1) >= 1);
    const p = (liked.length ? liked : usable)[Math.floor(rand() * (liked.length || usable.length))];
    const k = 2 * Math.floor(rand() * (PATHS[p].pts.length / 2 - 1));
    const r = { ...who, wheel: resolve(PRESETS[who.rig]).frame.wheel, p, k, dir: 1, t: 0, v: who.pace * 0.6, x: 0, z: 0, y: 0, heading: 0, lean: 0, pitch: 0,
      crank: rand() * 6, steer: 0, pedalling: true, broken: null, swerve: 0, goal: null, at: null, outing: 120 + rand() * 300, metres: 0, paths: new Set([p]), saidAt: -1e9, called: false, i: ri };   // i: their place in ROSTER (sesh.js's profiles)
    place(r, 0);
    r.heading = dirOf(r.p, r.k, r.dir);
    return r;
  });
  // None starts on top of another: on along the same path till clear.
  riders.forEach((r, i) => { for (let n = 0; n < 40 && riders.slice(0, i).some(o => Math.hypot(o.x - r.x, o.z - r.z) < 4); n++) { r.k = (r.k + 2) % (pts(r).length - 2); place(r, 0); r.heading = dirOf(r.p, r.k, r.dir); } });
  let clock = 0, nextBreak = BREAK_EVERY[0] + rand() * (BREAK_EVERY[1] - BREAK_EVERY[0]), lastSaid = -1e9;

  // A group ride: some of the riders ride the route together, nose to tail 4 m apart, at an easy pace. Nobody is dropped:
  // they ease off when you fall back and wait for you when you're far behind; at the stop they pull over until groupGo().
  let group = null;
  function startGroup(route, members, pace = 5.4) {
    const cum = [0];
    for (let i = 1; i < route.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(route.pts[i][0] - route.pts[i - 1][0], route.pts[i][1] - route.pts[i - 1][1]));
    group = { ...route, cum, s: 4 * members.length, ps: 0, v: 0, pace, members, stopped: false, halt: false, lost: false };
    members.forEach((r, i) => { r.group = { i }; r.at = null; r.goal = null; r.broken = null; r.v = 0; });
    stepGroup(0, null);
    return group;
  }
  const along = s => {                                   // [x, z, heading] at s metres along the group's route
    const c = group.cum, P = group.pts;
    s = Math.max(0, Math.min(c[c.length - 1] - 0.01, s));
    let lo = 0, hi = c.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    const u = (s - c[lo]) / Math.max(0.01, c[hi] - c[lo]), a = P[lo], b = P[hi];
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])];
  };
  function stepGroup(dt, player) {
    const g = group, events = [], end = g.cum[g.cum.length - 1], tail = g.s - 4 * (g.members.length - 1);
    if (player) {                                        // how far along the route you are: the nearest point near where you were
      // Searched near the back of the group (the route can come back past itself), nearest first, and among about equally
      // near spots the one nearest the back of the group.
      let best = Infinity;
      for (let s = Math.max(0, tail - 160); s < Math.min(end, g.s + 60); s += 2) {
        const [x, z] = along(s), d = Math.hypot(x - player.x, z - player.z), cost = d + 0.05 * Math.abs(s - tail);
        if (cost < best) { best = cost; g.ps = s; g.off = d; }
      }
    }
    const lost = player && (g.off > 80 || tail - g.ps > 140);
    if (lost && !g.lost) events.push({ kind: 'group-lost' });
    g.lost = lost;
    const atStop = !g.stopped && g.s >= g.cum[g.stop] + 4 * (g.members.length - 1);
    if (atStop) { g.stopped = g.halt = true; events.push({ kind: 'group-stop' }); }
    const [lx, lz] = along(g.s), [nx, nz] = along(g.s + 6), grade = (height(nx, nz) - height(lx, lz)) / 6;
    let want = g.pace * (grade > 0 ? Math.max(0.6, 1 - 3.2 * grade) : Math.min(1.35, 1 - 2.5 * grade));   // up 10% about 13 km/h (it was 10, and you had to crawl)
    if (player) {
      if (g.ps < tail - 25) want *= 0.35;                // you've dropped back: they soft-pedal
      if (g.ps < tail - 60 || lost) want = 0;            // well back: they wait
      if (g.ps > g.s + 3) want = Math.max(want, Math.min(8, player.v + 0.5));   // you're on the front: they come with you
    }
    if (g.halt || barred(lx, lz, Math.atan2(nx - lx, nz - lz), 9)) want = 0;   // a drawbridge going up: they wait at the barrier
    g.v += Math.max(-3 * dt, Math.min(1.2 * dt, want - g.v));
    g.s = Math.min(end, g.s + g.v * dt);
    g.members.forEach((r, i) => {
      const s = g.s - 4 * i, [x, z, head] = along(s), side = i % 2 ? 0.35 : 0.8;   // to the right, as everyone rides, a little out of line
      const was = r.heading, yaw = dt ? angle(head - was) / dt : 0;
      r.heading = dt ? was + angle(head - was) * Math.min(1, dt * 5) : head;
      r.x = x - Math.cos(r.heading) * side; r.z = z + Math.sin(r.heading) * side; r.y = height(r.x, r.z);
      r.v = g.v;
      r.lean += (Math.max(-0.5, Math.min(0.5, Math.atan(-r.v * yaw / G))) - r.lean) * Math.min(1, dt * 6);
      r.steer = r.v > 0.5 ? Math.max(-0.5, Math.min(0.5, -yaw * 1.07 / r.v)) : 0;
      const [fx, fz] = along(s + 1.5);
      r.pitch = Math.atan((height(fx, fz) - r.y) / 1.5);
      r.pedalling = r.v > 0.3 && grade > -0.03;
      if (r.pedalling) r.crank += r.v / 0.335 / 2.2 * dt;
      r.metres += r.v * dt;
    });
    if (g.s >= end - 0.5 && g.stopped) { events.push({ kind: 'group-home' }); endGroup(); }
    return events;
  }
  function endGroup() {                                  // back on the paths where they are, riding on as before
    if (!group) return;
    for (const r of group.members) {
      r.group = null;
      const on = onto(r.x, r.z, r.heading);              // each where they are, or all six would be put at the same corner of the trail
      if (on) { Object.assign(r, on); r.swerve = Math.max(-2, Math.min(2, on.lat - keepRight(r))); r.outing = 200 + rand() * 300; }
      place(r, 0);
    }
    group = null;
  }

  // ---- Room for everyone (elbows.js; Finn, 2026-12-25: "make sure they have their space").
  // The point of the paths nearest (x, z), as { p, k, dir, t, lat }: the segment, how far along it, and how far right of its middle;
  // along the way `heading` points, or the way the path was drawn.
  function onto(x, z, heading) {
    const [n] = nearestNode(x, z);
    if (n == null) return null;
    const p = Math.floor(n / 65536), k = n % 65536, P = PATHS[p].pts;
    let best = null, near = Infinity;
    for (const a of [k - 2, k]) {
      if (a < 0 || a > P.length - 4) continue;
      const len = Math.hypot(P[a + 2] - P[a], P[a + 3] - P[a + 1]) || 1, dx = (P[a + 2] - P[a]) / len, dz = (P[a + 3] - P[a + 1]) / len;
      const t = Math.max(0, Math.min(len - 0.01, (x - P[a]) * dx + (z - P[a + 1]) * dz)), d = Math.hypot(P[a] + dx * t - x, P[a + 1] + dz * t - z);
      if (d >= near) continue;
      const lat = (z - P[a + 1]) * dx - (x - P[a]) * dz, back = heading != null && Math.sin(heading) * dx + Math.cos(heading) * dz < 0;
      near = d;
      best = back ? { p, k: a + 2, dir: -1, t: len - t, lat: -lat } : { p, k: a, dir: 1, t, lat };
    }
    return best;
  }
  function keepRight(r) { return Math.min(0.7, PATHS[r.p].half * 0.4); }          // metres right of the middle they ride with the trail to themselves
  // What stands about besides the riders: () => { bikes: [elbows.js boxes], people: [[x, z]] }. main.js says (yours, the shops', people's by the trails).
  let about = () => ({ bikes: [], people: [] });
  const brokenBox = o => bikeBox(o.x, o.z, o.heading, true), byBroken = o => { const s = Math.sin(o.heading), c = Math.cos(o.heading); return [o.x + c * 0.9 + s * 0.4, o.z - s * 0.9 + c * 0.4]; };   // as main.js draws them
  const standing = o => o.at.stand ?? VENUES[o.at.venue]?.spots[o.at.spot] ?? o.at.walk;
  // Every bike left standing within d of (x, z) but r's own, and everyone on foot.
  function left(r, x, z, d) {
    const A = about(), bikes = A.bikes.filter(b => Math.abs(b.x - x) < d && Math.abs(b.z - z) < d), people = A.people.filter(p => Math.abs(p[0] - x) < d && Math.abs(p[1] - z) < d);
    for (const o of riders) {
      if (o === r || (!o.at && !o.broken) || Math.abs(o.x - x) > d + 40 || Math.abs(o.z - z) > d + 40) continue;
      if (o.broken && !o.at) { bikes.push(brokenBox(o)); people.push(byBroken(o)); continue; }
      if (!o.at.to && o.school !== 'foot') bikes.push(bikeBox(o.at.bike[0], o.at.bike[1], o.at.heading, o.at.lie));   // the spot of one still rolling up is taken too
      if (!o.at.roll) people.push(o.at.walk);
      if (!o.at.leaving) people.push(standing(o));
    }
    return { bikes, people };
  }
  // Where r leaves the bike, asked to at (x, z): there, or the nearest place clear of the others, on level dry ground. off: not on a trail either.
  function parking(r, x, z, heading, { lie = false, off = false, keep = [], reach = 9 } = {}) {
    const { bikes, people } = left(r, x, z, reach + 3), y = height(x, z);
    const ok = (px, pz) => {
      if (Math.abs(height(px, pz) - y) > 1 || blocked(px, pz) || surfaceAt(px, pz) === 'water') return false;
      const [d, p] = off ? nearestPath(px, pz) : [Infinity];
      return !off || d > p.half + 0.7;
    };
    const free = (px, pz) => (px === x && pz === z && !off) || ok(px, pz);   // a spot somebody picked is good ground already
    return parkSpot(x, z, heading, { lie, bikes, people: [...people, ...keep], ok: free, reach });
  }
  // One step of `go` metres from (x, z) towards (tx, tz) on foot or rolling, round the bikes and people in the way rather than through
  // them. m keeps which way round they went, and gives up after a while and goes straight.
  function stepTo(r, m, x, z, tx, tz, go, wide = 0) {
    const d = Math.hypot(tx - x, tz - z), a = Math.atan2(tx - x, tz - z);
    if (d < 1e-6) return [tx, tz, a];
    const { bikes, people } = left(r, x, z, 4), own = wide || !r.at || r.at.leaving ? null : bikeBox(r.at.bike[0], r.at.bike[1], r.at.heading, r.at.lie);
    if (own) bikes.push(own);
    const B = bikes.filter(b => !onBike(b, tx, tz, wide)), F = people.filter(p => Math.hypot(p[0] - tx, p[1] - tz) >= 0.5 + wide);   // what is right where they are going can't be gone round
    const hits = (px, pz) => B.some(b => onBike(b, px, pz, wide)) || F.some(p => Math.hypot(p[0] - px, p[1] - pz) < 0.5 + wide) || (wide && blocked(px, pz)), reach = Math.min(d, 0.6);
    const now = hits(x, z);                              // already in something (just off the bike): straight out of it
    let turn = 0;
    if (!now && (m.lost ?? 0) < 12) for (const by of [0, 0.5, 1, 1.5, 2, 2.5]) {
      const side = m.side ?? 1, clear = s => !hits(x + Math.sin(a + by * s) * reach, z + Math.cos(a + by * s) * reach);
      if (clear(side)) { turn = by * side; break; }
      if (clear(-side)) { turn = -by * side; if (by) m.side = -side; break; }
    }
    if (turn) m.lost = (m.lost ?? 0) + go;               // metres walked round things
    const s = Math.min(d, go);
    return [x + Math.sin(a + turn) * s, z + Math.cos(a + turn) * s, a + turn];
  }
  // Where (x, z) is from r along the way they are going: { s: metres ahead, lat: metres right of the trail's middle, h: the trail's heading there }.
  function fromTrail(r, x, z, far) {
    const P = pts(r);
    let best = null, near = Infinity, s0 = -r.t;
    for (let k = r.k, n = 0; s0 < far && n < 12; k += 2 * r.dir, n++) {
      const b = k + 2 * r.dir;
      if (b < 0 || b > P.length - 2) break;
      const len = Math.hypot(P[b] - P[k], P[b + 1] - P[k + 1]) || 1, dx = (P[b] - P[k]) / len, dz = (P[b + 1] - P[k + 1]) / len;
      const t = (x - P[k]) * dx + (z - P[k + 1]) * dz, u = n ? Math.max(0, Math.min(len, t)) : Math.min(len, t), d = Math.hypot(P[k] + dx * u - x, P[k + 1] + dz * u - z);   // the first may be behind
      if (d < near) { near = d; best = { s: s0 + t, lat: (z - P[k + 1]) * dx - (x - P[k]) * dz, h: Math.atan2(dx, dz) }; }
      s0 += len;
    }
    return best;
  }
  // How r rides among the others: `side`, how far right of the trail's middle to be, and `cap`, the fastest to go. Bikes and people
  // stood in the way are ridden round; someone coming the other way, both keep to their right; someone slower is passed on the clear
  // side if there is one and followed if not; where ways cross, whoever is there first goes first.
  function among(r, want, player) {
    const base = keepRight(r), now = base + r.swerve, half = PATHS[r.p].half, look = 4 + r.v * 1.6, no = [], slow = [];
    let cap = Infinity;
    const block = (list, lat, room) => list.push([lat - room, lat + room]);
    const thing = (x, z, long, wide, turn) => {         // something stood there, `long` and `wide` half its size, turned `turn` from the trail
      const q = fromTrail(r, x, z, look + 3);
      if (!q) return;
      const s = Math.abs(Math.sin(turn - q.h)), c = Math.abs(Math.cos(turn - q.h));
      if (q.s > -1 - long * c - wide * s && q.s < look + long * c) block(no, q.lat, long * s + wide * c + 0.45);
    };
    const L = left(r, r.x, r.z, look + 4);
    for (const b of L.bikes) thing(b.x, b.z, b.hl, b.hw, Math.atan2(b.s, b.c));
    for (const [x, z] of L.people) thing(x, z, 0.25, 0.25, 0);
    if (Math.hypot(player.x - r.x, player.z - r.z) < 9) { const q = fromTrail(r, player.x, player.z, 12); if (q && q.s > 0 && q.s < 8) { block(no, q.lat, 1.5); if (Math.abs(q.lat - now) < 1.5) cap = Math.max(3, player.v * 0.9); } }   // you: eased off for and swung wide round, not waited for behind a stopped bike
    for (const o of riders) {
      if (o === r || o.broken || (o.at && !o.at.roll)) continue;
      const dx = o.x - r.x, dz = o.z - r.z;
      if (Math.abs(dx) > 26 || Math.abs(dz) > 26) continue;
      if (o.at && o.v < 0.3) { thing(o.x, o.z, 0.87, 0.3, o.heading); continue; }   // waiting by the trail to join it
      const q = fromTrail(r, o.x, o.z, 28);
      if (!q) continue;
      const same = Math.cos(o.heading - q.h), first = q.s > 0.05 || (q.s > -0.05 && o.i < r.i);
      if (Math.abs(same) > 0.6 && Math.abs(q.lat) < half + 2) {
        if (same < 0) { if (q.s > -1.5 && q.s < 3 + (r.v + o.v) * 2.5) no.push([-Infinity, 0.5]); continue; }
        const beside = Math.abs(q.lat - now) > 0.65;
        if (!first) { if (q.s > -2.2 && beside) block(no, q.lat, 0.9); continue; }
        if (q.s > 10) continue;
        if (want > o.v + 0.4 || (beside && q.s < 2.2)) block(q.s < 2.2 && beside ? no : slow, q.lat, 0.95);
        if (Math.abs(q.lat - now) < 0.75) cap = Math.min(cap, Math.max(0, o.v + (q.s - 3) * 0.8));
        continue;
      }
      // Ways that cross: s and u, how far each has to go to where they do.
      const fx = Math.sin(r.heading), fz = Math.cos(r.heading), gx = Math.sin(o.heading), gz = Math.cos(o.heading), det = fz * gx - fx * gz;
      if (Math.abs(det) < 0.3) continue;
      const s = (gx * dz - gz * dx) / det, u = (fx * dz - fz * dx) / det;
      if (s < -0.5 || s > 3 + r.v * 2 || u < -1.8 || u > 3 + o.v * 2) continue;
      const mine = s / Math.max(1, r.v), theirs = u / Math.max(1, o.v);
      if (u < 0.5 ? s > 1 : Math.abs(mine - theirs) < 1.5 && (mine > theirs + 0.05 || (mine > theirs - 0.05 && o.i < r.i))) cap = Math.min(cap, Math.max(0, (s - 2.2) * 0.8));
    }
    const P = pts(r), n = r.k + 2 * r.dir, len = Math.hypot(P[n] - P[r.k], P[n + 1] - P[r.k + 1]) || 1, ux = (P[n] - P[r.k]) / len, uz = (P[n + 1] - P[r.k + 1]) / len;
    const good = c => [1, 3].every(d => {                // ground to ride on, that far out: not a tree, the water or the drop off a bridge
      if (Math.abs(c) < half * 0.8) return true;
      const t = r.t + d, x = P[r.k] + ux * t, z = P[r.k + 1] + uz * t, X = x - uz * c, Z = z + ux * c;
      return !blocked(X, Z) && surfaceAt(X, Z) !== 'water' && Math.abs(height(X, Z) - height(x, z)) < 0.8;
    });
    const pick = (bars, limit) => {
      const out = [base, now, ...bars.flatMap(([a, b]) => [a - 0.01, b + 0.01])].filter(c => Math.abs(c) <= limit && !bars.some(([a, b]) => c > a && c < b));
      return out.sort((a, b) => Math.abs(a - base) + Math.abs(a - now) * 0.3 - Math.abs(b - base) - Math.abs(b - now) * 0.3).find(good);
    };
    const wide = Math.max(half + 1, 2.6), side = (slow.length ? pick([...no, ...slow], half + 0.7) : undefined) ?? pick(no, wide);
    return side == null ? { side: now, cap: Math.min(cap, 0.8) } : { side, cap };
  }
  // Where along its segment a rider is: on the right of the trail's middle, as people keep right.
  function place(r, dt) {
    const P = pts(r), n = r.k + 2 * r.dir, len = Math.hypot(P[n] - P[r.k], P[n + 1] - P[r.k + 1]) || 1, u = Math.min(1, r.t / len);
    const dx = (P[n] - P[r.k]) / len, dz = (P[n + 1] - P[r.k + 1]) / len, side = r.broken ? 2.3 : keepRight(r) + r.swerve;
    const x = P[r.k] + (P[n] - P[r.k]) * u - dz * side, z = P[r.k + 1] + (P[n + 1] - P[r.k + 1]) * u + dx * side;
    const was = r.heading, want = Math.atan2(dx, dz);
    r.heading = dt ? was + angle(want - was) * Math.min(1, dt * 5) : want;
    const yaw = dt ? angle(r.heading - was) / dt : 0;
    r.lean += (Math.max(-0.6, Math.min(0.6, Math.atan(-r.v * yaw / G))) - r.lean) * Math.min(1, dt * 6);
    r.steer = r.v > 0.5 ? Math.max(-0.5, Math.min(0.5, -yaw * 1.07 / r.v)) : 0;
    r.x = x; r.z = z; r.y = height(x, z);
    r.pitch = Math.atan((height(P[n], P[n + 1]) - height(P[r.k], P[r.k + 1])) / len);
    return len;
  }
  // At a point: carry on along this path, or turn onto another one here; at a dead end, turn round.
  function choose(r) {
    if (r.goal && follow(r)) return;
    const P = pts(r), last = P.length - 2, comingFrom = r.heading, options = [];
    const add = (q, m, d) => {
      const n = m + 2 * d;
      if (n < 0 || n > PATHS[q].pts.length - 2) return;
      const turn = Math.abs(angle(dirOf(q, m, d) - comingFrom));
      if (turn > 2.4) return;                                   // not straight back the way they came
      options.push({ q, m, d, w: (r.likes[PATHS[q].surface] ?? 1) * (turn < 0.8 ? 1.5 : 0.6) * (q === r.p ? 2 : 1) + 0.05 });
    };
    add(r.p, r.k, r.dir);
    for (const [q, m] of LINKS.get(key(r.p, r.k)) ?? []) { add(q, m, 1); add(q, m, -1); }
    if (!options.length) { r.dir = -r.dir; if (r.k + 2 * r.dir < 0 || r.k + 2 * r.dir > last) r.dir = -r.dir; return; }
    let pick = rand() * options.reduce((s, o) => s + o.w, 0), o = options[0];
    for (o of options) if ((pick -= o.w) <= 0) break;
    r.p = o.q; r.k = o.m; r.dir = o.d;
    r.paths.add(o.q);
  }

  // Heading for a venue: take the next step on the way there. At a junction the next point is on another path at the same
  // place, so hop onto that path and look again. False if lost (not on the way), and they pick a way as usual.
  function follow(r) {
    if (!NEXT[r.goal] && !routeTo(r.goal)) return false;
    const next = NEXT[r.goal];
    for (let hop = 0; hop < 4; hop++) {
      const here = key(r.p, r.k);
      if (here === VENUES[r.goal].from) return arrive(r), true;
      const n = next.get(here);
      if (n == null) return false;
      const q = Math.floor(n / 65536), m = n % 65536;
      if (q === r.p) { r.dir = m > r.k ? 1 : -1; return true; }
      r.p = q; r.k = m; r.paths.add(q);
    }
    return false;
  }
  // At the venue's path point: off the bike, and walk over to the first spot.
  function arrive(r) {
    const v = VENUES[r.goal];
    if (r.k + 2 * r.dir < 0 || r.k + 2 * r.dir > pts(r).length - 2) r.dir = -r.dir;   // the venue's point is a path's end: ride off back along it after
    if (v.hub) { const id = r.goal; r.goal = null; if (!onHub.some(f => f(r, id))) r.outing = 60; return; }   // hangouts.js finds them a spot
    r.at = { venue: r.goal, spot: 0, t: 0, left: v.each * v.spots.length * (0.8 + 0.4 * rand()), walk: [r.x, r.z], bike: parking(r, r.x, r.z, r.heading, { off: true, keep: v.spots }), roll: true, heading: r.heading, facing: r.heading, off: 0 };
    if (r.at.venue === 'kendama' && DAMA.spot) { const taken = riders.filter(o => o !== r && o.at?.ring != null).map(o => o.at.ring); r.at.ring = [0, 1, 2, 3].find(k => !taken.includes(k)); }   // rolled off the trail, not left standing on it
    r.goal = null; r.v = 0;
    r.visits = (r.visits || 0) + 1;
  }

  // dt seconds go by. player: { x, z, v (m/s), heading }. Returns what was said or happened, for main.js to show.
  function step(dt, player = { x: 1e9, z: 1e9, v: 0, heading: 0 }) {
    clock += dt;
    const events = [];
    if (!riders.some(r => r.broken) && (nextBreak -= dt) <= 0) {
      // Someone breaks down where you can't see it happen, so they're come across rather than watched.
      // Out of sight: 150 to 600 m away if anyone is, otherwise the nearest one past 150 m.
      const far = r => Math.hypot(r.x - player.x, r.z - player.z), out = riders.filter(r => !r.at && !r.group && !r.race && !r.trip && far(r) > 150 && far(r) < 600);
      const r = out.length ? out[Math.floor(rand() * out.length)] : riders.filter(r => !r.at && !r.group && !r.race && !r.trip && far(r) > 150).sort((a, b) => far(a) - far(b))[0];
      if (r) { r.broken = { need: NEED_KINDS[Math.floor(rand() * NEED_KINDS.length)], left: WAITS }; r.v = 0; r.called = false; place(r, 0); nextBreak = BREAK_EVERY[0] + rand() * (BREAK_EVERY[1] - BREAK_EVERY[0]); if ([[r.x, r.z], byBroken(r)].some(q => surfaceAt(...q) === 'water')) { r.broken = null; place(r, 0); nextBreak = 2; } }      // (beside a boardwalk there may be a pool: a little further on, then)
      else nextBreak = 30;
    }
    if (group) events.push(...stepGroup(dt, player));
    for (const r of riders) {
      const gap = Math.hypot(r.x - player.x, r.z - player.z);
      if (r.group) continue;
      if (r.race) { if (stepRace(r, dt)) events.push({ kind: 'race-done', r }); continue; }
      if (r.at) { atVenue(r, dt); continue; }
      if (r.goal && (r.goalFor += dt) > (r.trip ? 900 : 500)) r.goal = null;    // couldn't find the way (a venue off this part of the paths): another time
      if (!r.goal && !r.broken && (r.outing -= dt) <= 0) {     // time for something off the bike
        const can = r.does.filter(d => VENUES[d] && riders.filter(o => o !== r && (o.at?.venue === d || o.goal === d)).length < (VENUES[d].room ?? 1));
        r.goal = can.length ? can[Math.floor(rand() * can.length)] : null;
        r.goalFor = 0;
        r.outing = 240 + rand() * 360;
      }
      if (r.broken) {
        r.pedalling = false;
        if (!r.called && gap < 50) { r.called = true; events.push({ kind: 'calls', r, text: NEEDS[r.broken.need].says }); }
        if ((r.broken.left -= dt) <= 0) { r.broken = null; if (gap < 200) events.push({ kind: 'gone', r }); }
        continue;
      }
      // Speed: their pace, slower up hill and on rough ground, faster down (to a point), slowing for a sharp bend
      // ahead and for you on the trail in front of them.
      const P = pts(r), n = r.k + 2 * r.dir, len = Math.hypot(P[n] - P[r.k], P[n + 1] - P[r.k + 1]) || 1;
      const grade = (height(P[n], P[n + 1]) - height(P[r.k], P[r.k + 1])) / len;
      let want = r.pace * (SPEEDS[PATHS[r.p].surface] ?? 1) * (grade > 0 ? Math.max(0.35, 1 - 6 * grade) : Math.min(1.5, 1 - 3 * grade));
      const nn = n + 2 * r.dir;
      if (nn >= 0 && nn <= P.length - 2 && len - r.t < 10 && Math.abs(angle(dirOf(r.p, n, r.dir) - dirOf(r.p, r.k, r.dir))) > 0.7) want = Math.min(want, 4);
      const way = among(r, want, player);
      want = Math.min(want, way.cap);
      // A drawbridge's barrier ahead: wait for it to go up, or turn round at one that is stuck.
      const bar = barred(r.x, r.z, Math.atan2(P[n] - P[r.k], P[n + 1] - P[r.k + 1]), 9);
      if (bar) want = 0;
      if (bar === 'cut' && r.v < 0.5) { r.k = n; r.dir = -r.dir; r.t = Math.max(0, len - r.t); place(r, dt); continue; }
      r.swerve += (way.side - keepRight(r) - r.swerve) * Math.min(1, dt * 3);
      r.v += Math.max(-4 * dt, Math.min(1.5 * dt, want - r.v));
      r.pedalling = grade > -0.03 && r.v < want + 0.3 && r.v > 0.3;
      if (r.pedalling) r.crank += r.v / 0.335 / 2.2 * dt;
      r.t += r.v * dt;
      r.metres += r.v * dt;
      let segLen = len;
      while (r.t >= segLen) { r.t -= segLen; r.k += 2 * r.dir; choose(r); segLen = Math.hypot(pts(r)[r.k + 2 * r.dir] - pts(r)[r.k], pts(r)[r.k + 2 * r.dir + 1] - pts(r)[r.k + 1]) || 1; }
      place(r, dt);
      // Going by, they say something: one rider every half minute at most, each one no more than every two minutes.
      if (gap < 8 && r.v > 1 && clock - lastSaid > 30 && clock - r.saidAt > 120) {
        lastSaid = r.saidAt = clock;
        events.push({ kind: 'say', r, text: r.says[Math.floor(rand() * r.says.length)] });
      }
    }
    return events;
  }
  // At a venue: walk to the spot, play there a while (each disc golf tee or mini golf hole in turn), then walk back to the
  // bike and ride on. joined: you're playing with them, so they wait for you.
  function atVenue(r, dt) {
    const a = r.at, v = VENUES[a.venue] ?? { spots: [a.stand], each: Infinity }, at = v.spots[a.spot];
    // Playing with you, they stand a couple of metres off your spot and keep up with you from hole to hole.
    // Two of them at one spot stand side by side.
    const same = a.venue === 'hang' ? 0 : riders.filter(o => o.i < r.i && o.at?.venue === a.venue && o.at.spot === a.spot && !o.at.leaving).length;
    const spot = a.ring != null ? ringSpot(a.ring) : a.joined && a.venue !== 'hang' ? [at[0] + 2.2, at[1] + 1.2 + same * 1.2] : same ? [at[0] - same * 1.2, at[1]] : at, pace = a.joined && !a.hub ? 3 : 1.4;
    r.pedalling = false;
    // The last few metres to where the bike goes are ridden (settle), then they swing a leg over and step off it, and back on when they go.
    const beside = [a.bike[0] + Math.cos(a.heading) * 0.5, a.bike[1] - Math.sin(a.heading) * 0.5];
    if (a.roll) {
      // (or, when they go, from there to the trail, waiting by it for a gap)
      const [tx, tz] = a.to ? [a.to.x, a.to.z] : a.bike, d = Math.hypot(tx - r.x, tz - r.z);
const sin = Math.sin(r.heading), cos = Math.cos(r.heading);
      const inWay = o => {
        if (o === r || o.broken || (o.at && !o.at.roll)) return false;
        const dx = o.x - r.x, dz = o.z - r.z, gap = Math.hypot(dx, dz), behind = -(dx * Math.sin(o.heading) + dz * Math.cos(o.heading)) < 0;   // behind: they have r in front of them too
        if (!a.to && !o.at) return false;                    // turning in off the trail: out of the way of whoever is on it, they see to the rest
        if (gap < 2.6 && !touching(bikeBox(r.x, r.z, r.heading), bikeBox(o.x, o.z, o.heading)) && dx * sin + dz * cos > 0.5 * gap && (!behind || o.i < r.i)) return true;                  // right in front: wait for them to go on
        return !!a.to && d < 4 && d > 1 && !o.at && Math.hypot(o.x - tx, o.z - tz) < 3 + o.v;                        // going by where the trail is joined
      };
      if ((a.held ?? 0) < 25 && riders.some(inWay)) { a.held = (a.held ?? 0) + dt; r.v = 0; return; }
      r.v = Math.min(3.5, 0.6 + d);
      const [x, z, turn] = stepTo(r, a, r.x, r.z, tx, tz, r.v * dt, 0.15);
      r.x = x; r.z = z; r.y = height(x, z);
      r.heading += angle((d > 1 ? turn : a.to ? a.to.h : a.heading) - r.heading) * Math.min(1, dt * 6);
      r.lean = r.steer = 0; a.walk = [r.x, r.z];
      if (a.to ? d < 0.3 : d < 0.05) { if (a.to) return ride(r); a.roll = false; r.v = 0; r.heading = a.heading; }
      return;
    }
    if (a.off < 1) { a.off = Math.min(1, a.off + dt / 0.8); if (a.off === 1) a.walk = beside; return; }
    const walkTo = ([tx, tz], near = 0.3) => {
      const dx = tx - a.walk[0], dz = tz - a.walk[1], d = Math.hypot(dx, dz);
      if (d < near) return true;
      if (a.joined && d > 40) { a.walk = [tx, tz]; return true; }   // you were put at the next tee: so are they
      const [x, z, turn] = stepTo(r, a, a.walk[0], a.walk[1], tx, tz, pace * dt);
      a.walk = [x, z];
      a.facing = turn;
      return false;
    };
    if (a.leaving) {
      if (a.out) { if (!walkTo(a.via)) return; a.out = false; }                          // back along the dock first
      if (!a.mount && !walkTo(beside, 0.03)) return;   // right up to it, or getting on starts with a jump
      a.mount = (a.mount ?? 0) + dt / 0.7;
      if (a.mount < 1) return;
      // Back to the trail: where they left it, or (put somewhere off its path: a hub, a gathering) the nearest point of one.
      const [x, z] = a.bike;
      r.swerve = 0;
      if (a.snap) snap(r, a.bike);
      if (a.snap && a.next && headFor(r, a.next.id, a.next.at)) {   // facing the way they are going, not turning round in front of whoever comes next
        a.next = null;
        const n = (NEXT[r.goal] ?? (routeTo(r.goal), NEXT[r.goal]))?.get(key(r.p, r.k)), len = Math.hypot(pts(r)[r.k + 2] - pts(r)[r.k], pts(r)[r.k + 3] - pts(r)[r.k + 1]);
        if (r.dir > 0 && n != null && Math.floor(n / 65536) === r.p && n % 65536 < r.k) Object.assign(r, { k: r.k + 2, dir: -1, t: Math.max(0, len - r.t) });
      }
      place(r, 0);
      a.to = { x: r.x, z: r.z, h: dirOf(r.p, r.k, r.dir) };
      if (Math.hypot(x - r.x, z - r.z) > ROLLS || !clearWay(x, z, r.x, r.z)) return ride(r);
      Object.assign(r, { x, z, y: height(x, z), heading: a.heading });   // ridden over to it from where the bike stood
      a.roll = true; a.lost = 0;
      return;
    }
    if (a.via && !a.out) { if (!walkTo(a.via)) return; a.out = true; }                   // out on a dock: by its foot, not over the water (beachspots.js)
    if (!walkTo(spot)) return;
    const aim = a.venue === 'disc' ? COURSES[0].holes[a.spot].basket : a.venue === 'range' ? [RANGE.cans[0][0], RANGE.cans[0][2]]
      : a.ring != null ? [DAMA.spot.x, DAMA.spot.z] : a.venue === 'kendama' ? [KENDAMA.x + Math.sin(KENDAMA.facing), KENDAMA.z + Math.cos(KENDAMA.facing)] : null;
    if (aim) a.facing = Math.atan2(aim[0] - spot[0], aim[1] - spot[1]);
    if (a.face != null) a.facing = a.face;  // at a hub: facing the fire, the table, the music
    if (a.joined) return;
    a.t += dt; a.left -= dt;
    if (a.t > v.each && a.spot < v.spots.length - 1) { a.spot++; a.t = 0; }
    else if (a.left <= 0 || (a.t > v.each && a.spot === v.spots.length - 1)) a.leaving = true;
  }
  // On the trail again.
  function ride(r) {
    const a = r.at, h = r.heading;
    r.at = null;
    place(r, 0);
    if (a.roll) r.heading = h;
    if (a.next) headFor(r, a.next.id, a.next.at);
  }
  // You join in (they wait for you), and when you're done they head off.
  // hole: the disc golf or mini golf hole you're on, which they walk to with you.
  const join = (r, on, hole = -1) => { if (r.at) { r.at.joined = on; if (!on) r.at.leaving = true; else if (hole >= 0) r.at.spot = Math.min(hole, VENUES[r.at.venue].spots.length - 1); } };
  // Helped, or given up on: they get going again.
  // Stopped beside you on the trail to hang out (a smoke, a beer, a chat): they lean the bike where they are and stand at `stand`.
  const hang = (r, stand) => { r.at = { venue: 'hang', spot: 0, t: 0, left: Infinity, walk: [r.x, r.z], bike: parking(r, r.x, r.z, r.heading, { off: true, keep: [stand], reach: 5 }), roll: true, heading: r.heading, facing: r.heading, stand, joined: true, off: 0 }; r.v = 0; r.goal = null; };
  const mend = r => { r.broken = null; r.v = 0; place(r, 0); };
  // Waiting for a group ride: the bike leant where it was put (x, z), the rider standing at `stand` facing the others.
  const gather = (r, x, z, heading, stand) => {
    r.at = null; [x, z] = parking(r, x, z, heading, { keep: [stand] });
    Object.assign(r, { x, z, y: height(x, z), heading, v: 0, lean: 0, goal: null, broken: null, group: null });
    r.at = { venue: 'hang', spot: 0, t: 0, left: Infinity, walk: [...stand], bike: [x, z], heading, facing: heading + Math.PI, stand, joined: false, snap: true };   // not `joined`: main.js sends joined riders off when no game is on
  };
  // Back on the paths at the point nearest (x, z), heading along it.
  // (they can ride straight to, with no wall between, and nobody else is making for; failing that the nearest)
  const clearWay = (x, z, X, Z) => { const n = Math.ceil(Math.hypot(X - x, Z - z)); for (let i = 1; i < n; i++) if (blocked(x + (X - x) * i / n, z + (Z - z) * i / n)) return false; return true; };
  function snap(r, [x, z]) {
    const by = nodes.map(n => [...xz(n), n]).filter(([a, b]) => Math.hypot(a - x, b - z) < ROLLS).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z));
    const open = by.filter(([a, b]) => clearWay(x, z, a, b)), way = open.find(([a, b]) => !riders.some(o => o !== r && o.at?.to && Math.hypot(o.at.to.x - a, o.at.to.z - b) < 5)) ?? open[0];
    const on = way ? onto(way[0], way[1]) : onto(x, z);
    if (on) Object.assign(r, { p: on.p, k: on.k, dir: on.dir, t: on.t, v: 0 });
  }
  // Hubs (hangouts.js): head for one over the paths (its way worked out the first time), stay at a spot there, leave for the next.
  const onHub = [];                                // who finds them a spot there, asked in turn: hangouts.js, and rounds.js for the hours they keep
  function headFor(r, id, at) {
    if (!VENUES[id]) { VENUES[id] = { name: 'hanging out', spots: [at], each: Infinity, hub: true }; if (!routeTo(id)) { VENUES[id] = { name: 'hanging out', spots: [at], hub: true, lost: true }; return false; } }
    if (VENUES[id].lost) return false;
    r.goal = id; r.goalFor = 0;
    return true;
  }
  // At a hub at once, as if they'd been there a while: the bike leant or laid at spot.bike, the rider walking from it to their stand.
  // The bike goes to spot.bike, or as near as there is room clear of the others' and of spot.keep ([[x, z]...], where people stand there).
  function settle(r, spot) {
    spot = { ...spot, bike: parking(r, spot.bike[0], spot.bike[1], spot.heading, { lie: spot.lie, keep: [spot.stand, ...(spot.keep ?? [])] }) };
    const roll = !r.at && !r.broken && (d => d < 15 || (d < ROLLS && clearWay(r.x, r.z, ...spot.bike)))(Math.hypot(spot.bike[0] - r.x, spot.bike[1] - r.z));   // just ridden up: the last of it is ridden too
    Object.assign(r, roll ? {} : { x: spot.bike[0], z: spot.bike[1], y: height(...spot.bike), heading: spot.heading });
    Object.assign(r, { v: 0, lean: 0, goal: null, broken: null, pedalling: false });
    // Not `joined` (that is for a game with you, and ends with it): hangouts.js says when they go (leave).
    r.at = { venue: 'hang', hub: spot.hub, standI: spot.standI, bikeI: spot.bikeI, spot: 0, t: 0, left: Infinity, walk: roll ? [r.x, r.z] : [...spot.bike], bike: [...spot.bike], roll, off: 0,
      heading: spot.heading, facing: spot.facing, face: spot.facing, stand: spot.stand, via: spot.via, joined: false, snap: true, lie: spot.lie, dance: spot.dance };
  }
  // A race (quests.js, Kai's hill climb): r rides pts ([[x, z, surface]...]) flat out on `wkg` watts a kilo, with no thought for you;
  // side: metres to the left of the path's middle, from: the same as they line up, before they close in. Waits at the start until go(). At the end they stop there, off the bike, and wait (at), till let go with leave().
  function race(r, pts, wkg, side = 0.6, from = side) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    Object.assign(r, { at: null, goal: null, broken: null, group: null, v: 0, x: pts[0][0], z: pts[0][1], y: height(pts[0][0], pts[0][1]) });
    r.race = { pts, cum, s: 0, wkg, side: from, lane: side, going: false, t: 0 };
    r.heading = Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    r.x += Math.cos(r.heading) * from; r.z -= Math.sin(r.heading) * from; r.y = height(r.x, r.z);   // lined up side by side, not all on the one spot
    return cum[cum.length - 1];
  }
  function stepRace(r, dt) {
    const R = r.race, P = R.pts, c = R.cum, end = c[c.length - 1];
    if (!R.going) { r.v = 0; r.pedalling = false; return false; }
    R.t += dt; R.side += (R.lane - R.side) * Math.min(1, dt * 0.4);
    let i = 0;
    while (i < c.length - 2 && c[i + 1] <= R.s) i++;
    const len = Math.max(0.5, c[i + 1] - c[i]), grade = (height(P[i + 1][0], P[i + 1][1]) - height(P[i][0], P[i][1])) / len;
    const want = barred(r.x, r.z, Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), 9) ? 0 : raceSpeed(R.wkg, grade, P[i][2]);
    // Right behind another racer: held to their speed, not ridden through them.
    const wheel = riders.find(o => { if (o === r || !o.race?.going) return false; const dx = o.x - r.x, dz = o.z - r.z, s = dx * Math.sin(r.heading) + dz * Math.cos(r.heading); return s > 0 && s < 2.1 && Math.abs(dx * Math.cos(r.heading) - dz * Math.sin(r.heading)) < 0.65 && Math.cos(o.heading - r.heading) > 0.5; });
    r.v += Math.max(-4 * dt, Math.min(2 * dt, (wheel ? Math.min(want, wheel.v - 0.2) : want) - r.v));
    R.s = Math.min(end, R.s + r.v * dt);
    while (i < c.length - 2 && c[i + 1] <= R.s) i++;
    const u = (R.s - c[i]) / Math.max(0.01, c[i + 1] - c[i]), a = P[i], b = P[i + 1];
    const was = r.heading, head = Math.atan2(b[0] - a[0], b[1] - a[1]);
    r.heading = was + angle(head - was) * Math.min(1, dt * 5);
    const yaw = dt ? angle(r.heading - was) / dt : 0;
    r.lean += (Math.max(-0.5, Math.min(0.5, Math.atan(-r.v * yaw / G))) - r.lean) * Math.min(1, dt * 6);
    r.steer = r.v > 0.5 ? Math.max(-0.5, Math.min(0.5, -yaw * 1.07 / r.v)) : 0;
    r.x = a[0] + (b[0] - a[0]) * u + Math.cos(r.heading) * R.side; r.z = a[1] + (b[1] - a[1]) * u - Math.sin(r.heading) * R.side; r.y = height(r.x, r.z);
    r.pitch = Math.atan(grade);
    r.pedalling = grade > -0.03; if (r.pedalling) r.crank += r.v / 0.335 / 2.2 * dt;
    r.metres += r.v * dt;
    if (R.s < end - 0.3) return false;
    const t = R.t;
    r.race = null;
    const stand = [r.x + Math.sin(r.heading) * 1.5, r.z + Math.cos(r.heading) * 1.5];
    r.at = { venue: 'hang', spot: 0, t: 0, left: Infinity, walk: [r.x, r.z], bike: parking(r, r.x, r.z, r.heading, { keep: [stand] }), roll: true, heading: r.heading, facing: r.heading + Math.PI, stand, joined: false, snap: true, raced: t, off: 0 };
    r.v = 0;
    return true;
  }
  // At one of the games at once, for somebody late for it whom nobody can see (comealong.js).
  function toGame(r, id) { const [x, z] = VENUES[id].spots[0], on = onto(x, z); if (on) Object.assign(r, { p: on.p, k: on.k, dir: on.dir, t: on.t, v: 0, broken: null }); place(r, 0); r.goal = id; arrive(r); r.at.roll = false; [r.x, r.z] = r.at.bike; r.y = height(r.x, r.z); r.at.off = 1; r.at.walk = [r.x + Math.cos(r.heading) * 0.5, r.z - Math.sin(r.heading) * 0.5]; }
  // Riding on another part of the island, m or more from at, with nobody by to see it: whoever is on a horse in the paint match (comealong.js) isn't on the trail as well.
  function elsewhere(r, at, you, m = 450) {
    const ends = PATHS.flatMap(p => [0, p.pts.length - 2].map(k => [p.pts[k], p.pts[k + 1]])).filter(([x, z]) => Math.hypot(x - at.x, z - at.z) > m && Math.hypot(x - you.x, z - you.z) > 260), on = ends.length && onto(...ends[Math.floor(rand() * ends.length)]);
    r.goal = null; r.outing = 240; if (on) { r.at = null; Object.assign(r, { p: on.p, k: on.k, dir: on.dir, t: on.t, v: 0 }); place(r, 0); }
  }
  function leave(r, next) { if (!r.at) return; r.at.leaving = true; r.at.next = next ? { id: next.id, at: [next.x, next.z] } : null; }
  // A big night (bigsky.js): riders near you pull over, get off and stand looking up, three at most and never two together, till it is over (on: false)
  // or you have gone on well past them. face: the way the best of it is. Ask every second or so.
  function gaze(on, you, face = 0) {
    const away = (r, p) => Math.hypot(r.x - p.x, r.z - p.z), up = riders.filter(r => r.at?.gaze && !r.at.leaving);
    for (const r of up) if (!on || away(r, you) > 250) leave(r);
    if (!on || up.length > 2) return;
    const r = riders.find(r => !r.at && !r.broken && !r.group && !r.goal && !r.race && !r.quest && away(r, you) > 25 && away(r, you) < 110 && r.metres > (r.gazed ?? -1e4) + 400 && !up.some(o => away(r, o) < 40));
    if (!r) return;
    const off = d => [r.x + Math.sin(r.heading) * 3 + Math.cos(r.heading) * d, r.z + Math.cos(r.heading) * 3 - Math.sin(r.heading) * d];   // rolled to the side of the trail, the rider beyond it
    r.at = { venue: 'hang', gaze: true, spot: 0, t: 0, left: Infinity, walk: [r.x, r.z], bike: parking(r, ...off(1.7), r.heading, { keep: [off(2.8)] }), roll: true, heading: r.heading, facing: face, face, stand: off(2.8), joined: false, snap: true, off: 0 };
    r.gazed = r.metres;
  }
  return { riders, step, mend, join, hang, gaze, settle, leave, toGame, elsewhere, headFor, race, go: r => { if (r.race) r.race.going = true; },
    stopRace: r => { r.race = null; snap(r, [r.x, r.z]); place(r, 0); }, onHub: f => { onHub.push(f); }, about: f => { about = f; },
    // At a hub, not leaving: one you can walk or ride up to and hang out with.
    chilling: (x, z, d) => riders.find(r => r.at?.hub && !r.at.leaving && Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < d),
    startGroup, endGroup, gather, group: () => group, groupGo: () => { if (group) group.halt = false; },
    // Riding by within d of you, not stopped for anything: one you could call over.
    passing: (x, z, d, ok = () => true) => riders.find(r => !r.at && !r.broken && !r.group && !r.race && Math.hypot(r.x - x, r.z - z) < d && ok(r)), near: (x, z, d) => riders.find(r => r.broken && Math.hypot(r.x - x, r.z - z) < d),
    playing: (x, z, d) => riders.find(r => r.at && !r.at.leaving && r.at.venue !== 'hang' && Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < d) };
}
