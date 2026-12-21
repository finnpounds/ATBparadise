// How long Starling Island's main story takes, step by step:  MAP=tutorial node tools/storytime.mjs
// Each step's place is ridden to over the paths by a rider still learning: an easy effort (3 W/kg), never over 20 km/h, slower up
// hills (riders.js raceSpeed). HANDS is a guess at the seconds a step takes standing still: reading Hal, shopping, a fish. Compare two
// versions of the island by the riding, which is measured; the hands are the same on both.
import * as world from '../src/world.js';
import '../src/venues.js';
world.layFootbridges();        // the links between trails, which riders.js's paths go without in the game
const { routeBetween, raceSpeed } = await import('../src/riders.js'), { STORY } = await import('../src/story.js');

const { SPAWN, WORKSHOPS, SEGMENTS, STASHES, height } = world;
const HANDS = { hello: 10, chain: 40, back1: 10, light: 40, coffee: 60, cat: 15, stashes: 10, summits: 10, hut: 15, walt: 10, fish: 75, parcels: 30, hidden: 10, hang: 60, pass: 10, station: 5 };
const EASY = 3, TOP = 20 / 3.6;
let at = { x: SPAWN.x, z: SPAWN.z };
// Metres and seconds to a place: over the paths, then straight across to it at a walk through the trees (2 m/s).
function go(to) {
  const way = routeBetween(at.x, at.z, to.x, to.z, 200), out = { m: 0, s: 0 };
  if (!way) throw new Error(`no way to ${Math.round(to.x)}, ${Math.round(to.z)}`);
  for (let i = 1; i < way.length; i++) {
    const [ax, az] = way[i - 1], [bx, bz, sf] = way[i], d = Math.hypot(bx - ax, bz - az);
    if (d < 0.01) continue;
    out.m += d; out.s += d / Math.min(TOP, raceSpeed(EASY, (height(bx, bz) - height(ax, az)) / d, sf));
  }
  const [ex, ez] = way.at(-1), off = Math.hypot(to.x - ex, to.z - ez);
  at = { x: to.x, z: to.z };
  return { m: out.m + off, s: out.s + off / 2 };
}
const coop = WORKSHOPS[0], near = list => [...list].sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0];
const save = { found: [], known: [], summits: [], plates: [], done: {} };
let m = 0, s = 0, hands = 0;
const mmss = t => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
for (const q of STORY) {
  const legs = [];
  if (q.id === 'stashes') for (let k = 0; k < 2; k++) { const w = q.where(save); legs.push(go(w)); save.found.push(STASHES.findIndex(t => t.x === w.x && t.z === w.z)); }
  else if (q.id === 'parcels') { legs.push(go({ x: coop.keeper[0], z: coop.keeper[1] })); const w = near(WORKSHOPS.filter(w => !w.kind && !w.hidden)); legs.push(go({ x: w.keeper[0], z: w.keeper[1] })); }
  else if (q.id === 'hidden') { const k = WORKSHOPS.find(w => w.hidden); legs.push(go({ x: k.keeper[0], z: k.keeper[1] })); }
  else if (q.where?.(save)) legs.push(go(q.where(save)));
  if (q.id === 'sprint') { const g = SEGMENTS.reduce((b, t) => Math.hypot(t.pts[0] - at.x, t.pts[1] - at.z) < Math.hypot(b.pts[0] - at.x, b.pts[1] - at.z) ? t : b), e = g.pts.length; legs.push({ m: g.length, s: g.par * 1.3 }); at = { x: g.pts[e - 2], z: g.pts[e - 1] }; }
  const lm = legs.reduce((t, l) => t + l.m, 0), ls = legs.reduce((t, l) => t + l.s, 0);
  m += lm; s += ls; hands += HANDS[q.id] ?? 0;
  console.log(`${q.id.padEnd(9)} ${String(Math.round(lm)).padStart(5)} m  ${mmss(ls).padStart(5)} riding`);
}
console.log(`the whole story: ${(m / 1000).toFixed(1)} km, ${mmss(s)} of riding, about ${mmss(s + hands)} with the stops`);
