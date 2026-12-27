// Ride-feel and map numbers from the physics and world alone. Run: node check.mjs
import { layCozy } from './src/cozyPlots.js';
import * as world from './src/world.js';
import { createBike, stepBike, NEUTRAL, cruisePedal, WHIP_AIR } from './src/physics.js';
import { MAPS, OPEN, MAP_ID } from './src/maps.js';
const SMALL = MAPS[MAP_ID].alone || ['homespoke', 'harvard', 'dropout', 'highflange'].includes(MAP_ID);   // an island made for a small story: fewer puddles and inns than one made for Explore, its station further out, canoes of its own
import { layUndergrowth } from './src/flora.js';
import { slamBerms, lightBerms, calmBerms, skidBerms, lineBerms, leaveBerms, flow } from './tools/slam.mjs';
import * as U from './src/unlimited.js';
import { freshWind, stepWind, windAt, exposure, fromWord } from './src/wind.js';
import { stepWeather, forecast } from './src/weather.js';
import { rangeGround } from './src/venues.js'; import './src/hangouts.js'; import './src/camp.js'; import './src/people.js'; import { trailKeep } from './src/trailkeep.js'; import { trailStill } from './src/trailstill.js';   // the modules that place things as they load, as main.js has them all loaded
// The same dice every time (2026-12-26): with real ones a line could fail by luck, and a publish with it (the tyres' about once in 6,000 runs, and it is run for every map).
{ let a = 20261226; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const { SURFACES, PATHS, BUILDINGS, TREES, SPAWN, height, surfaceAt, blocked, roller, treeRadius } = world;
const { SNUG, many } = world;         // a small map carries fewer things, nearer together: what is expected of it is scaled the same (1 on the rest)
const DT = 1 / 60;
// Benched trails (Finn, 2026-12-20: "if a trail (like a fire road) is along a semi steep hill, level it somewhat so it's not at a
// crazy slant"): how far the tread tips across, on the land as it was and once world.benchTrails() has cut every trail into its
// hillside. Everything below is checked on the benched land, as the game is played.
const OLD = [];                                          // each path as its map drew it: { pts, half }
const benching = (() => {
  const slant = () => {
    const by = {};
    for (const p of PATHS) for (let i = 1, e = Math.max(0.6, p.half); i < p.pts.length / 2 - 1; i++) {
      const x = p.pts[2 * i], z = p.pts[2 * i + 1], dx = p.pts[2 * i + 2] - p.pts[2 * i - 2], dz = p.pts[2 * i + 3] - p.pts[2 * i - 1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * e, nz = dx / L * e;
      if (surfaceAt(x, z) === 'water' || world.bermLift(x + nx, z + nz) + world.bermLift(x - nx, z - nz) > 0) continue;
      const c = Math.abs(height(x + nx, z + nz) - height(x - nx, z - nz)) / (2 * e), b = by[p.surface] ||= { n: 0, sum: 0, over: 0 };
      b.n++; b.sum += c; if (c > 0.15) b.over++;
    }
    return by;
  };
  const line = () => {                                   // the ground, berms aside (they get gentler), every 2 m or so along every trail's own line, but in the bends opened out, which are cut and filled to an even climb,
    const hs = [];                                       // and the bike parks' nameless dirt pads, which lie across a trail and take its ground
    for (const p of PATHS) if (!p.groomed || p.name) for (let i = 0; i < p.pts.length - 2; i += 2) for (let k = 0, m = Math.ceil(Math.hypot(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]) / 2); k < m && !p.eased?.[i / 2] && !p.eased?.[i / 2 + 1]; k++) hs.push(height(p.pts[i] + (p.pts[i + 2] - p.pts[i]) * k / m, p.pts[i + 1] + (p.pts[i + 3] - p.pts[i + 1]) * k / m, true, false));
    return hs;
  };
  layUndergrowth();          // more low growth beside what there is, before anything is laid (main.js does this first too)
  world.clearLiftLines();    // the lifts at the stations they have now, the trees under their lines gone (main.js does this first too)
  world.layLateTrails();    // trails routed after the map was made (the way down from the Kasumi Chair), before the benching so they get it too
  for (const p of PATHS) OLD.push({ pts: p.pts, half: p.half });
  world.openTrails(trailKeep(), trailStill());   // every tread wider, the sharp corners opened out
  const before = slant(), was = line();
  world.benchTrails(rangeGround());   // as main.js: the ranges' lines of fire keep their ground
  const after = slant(), now = line();
  let moved = 0, far = 0;                                // a trail's own line stays put, but for a trail that runs on a road's bench
  for (let i = 0; i < was.length; i++) { moved = Math.max(moved, Math.abs(now[i] - was[i])); if (Math.abs(now[i] - was[i]) > 0.35) far++; }
  return { before, after, moved, far: far / was.length };
})();
const flat = name => ({ SURFACES, HALF: Infinity, height: () => 0, surfaceAt: () => name, blocked: () => null });
const kmh = b => Math.hypot(b.vx, b.vz) * 3.6;
const run = (b, input, seconds, w, each) => {
  for (let t = 0; t < seconds; t += DT) { stepBike(b, input, DT, w); each?.(t); }
};
const fail = [];
const plain = s => s === 'grass' || s === 'rock';   // open ground, or bare slickrock
const expect = (ok, what) => { if (!ok) fail.push(what); };

// A small edge in the ground is rolled over, not launched off (lipOf in physics.js); a real lip still throws.
for (const [h, v] of [[0.05, 30], [0.13, 30], [0.13, 45], [0.22, 45]]) {
  const w = { ...flat('road'), height: (x, z) => z > 10 ? h : 0 }, b = createBike(0, 5, 0, w);
  b.vz = v / 3.6;
  let up = 0;
  run(b, { pedal: 0, brake: 0, steer: 0 }, 2, w, () => { up = Math.max(up, b.y - w.height(b.x, b.z)); });
  expect(up < 0.3, `a ${h * 100} cm edge at ${v} km/h throws the bike ${up.toFixed(2)} m up`);
}

// Opened trails (Finn, 2026-12-22: "all sort of narrow and the corners are like a little too sharp ... kind of like lumpy"): every dirt and
// gravel tread is wider than its map drew it, no path has more points or fewer, no point went farther than 8 m, no bend got tighter,
// and the ground runs smooth through the bends.
{
  const { radii } = await import('./src/trailshape.js'), sharp = { was: 0, now: 0 };
  let wider = 0, narrow = 0, far = 0, tighter = 0, lump = [], n = 0;
  OLD.forEach((o, k) => {
    const p = PATHS[k], a = radii(o.pts), b = radii(p.pts);
    expect(p.pts.length === o.pts.length, `${p.name || 'a path'} has lost or gained points where it was opened`);
    if (p.wide) for (const w of p.wide) w < o.half - 0.01 ? narrow++ : w > o.half + 0.2 ? wider++ : 0;
    for (let i = 1; i < b.length - 1; i++) {
      far = Math.max(far, Math.hypot(p.pts[2 * i] - o.pts[2 * i], p.pts[2 * i + 1] - o.pts[2 * i + 1]));
      if (p.surface === 'rock' || p.grade) continue;
      if (a[i] < 4) sharp.was++;
      if (b[i] < 4) sharp.now++;
      if (b[i] < 2 && b[i] < a[i] * 0.7) tighter++;
      if (b[i] > 14 || i < 2 || i > b.length - 3) continue;            // a lump: how far the ground stands off the line between the points before and after (a berm's own bank left out: the bike park check looks at those)
      const [y0, y, y1] = [-1, 0, 1].map(d => height(p.pts[2 * i + 2 * d], p.pts[2 * i + 1 + 2 * d]) - world.bermLift(p.pts[2 * i + 2 * d], p.pts[2 * i + 1 + 2 * d]));
      if (surfaceAt(p.pts[2 * i], p.pts[2 * i + 1]) !== 'water' && !world.JUMPS.some(j => Math.hypot(j[0] - p.pts[2 * i], j[1] - p.pts[2 * i + 1]) < 12)) { lump.push(Math.abs(y - (y0 + y1) / 2)); n++; }
    }
  });
  lump.sort((a, b) => a - b);
  console.log(`Opened trails: points turning tighter than 4 m ${sharp.was} before, ${sharp.now} now; moved ${far.toFixed(1)} m at most; lumps through bends ${(lump[n >> 1] * 100 || 0).toFixed(1)} cm typical, ${(lump[Math.floor(n * 0.95)] * 100 || 0).toFixed(0)} cm at worst of 95%`);
  expect(wider > 0 && !narrow, `${narrow} points of trail are narrower than the map drew them, ${wider} wider`);
  expect(far <= 8.01, `a trail moved ${far.toFixed(1)} m where its corner was opened`);
  expect(sharp.now <= sharp.was * (sharp.was < 40 ? 1 : 0.75), `${sharp.now} points still turn tighter than 4 m, of ${sharp.was}`);
  expect(tighter <= 2, `${tighter} points turn tighter than they did`);
  expect(!n || lump[Math.floor(n * 0.95)] < 0.3, 'the ground is lumpy through the bends');
}

console.log('Flat ground, one surface at a time:');
console.log('surface   top km/h   0-15 km/h s   stop from top m   slip in hard turn m/s');
for (const name of Object.keys(SURFACES)) {
  const w = flat(name), b = createBike(0, 0, 0, w);
  let t15 = NaN;
  run(b, { pedal: 1, brake: 0, steer: 0 }, 40, w, t => { if (isNaN(t15) && kmh(b) >= 15) t15 = t; });
  const top = kmh(b);

  const turn = { ...b };
  let slip = 0;
  run(turn, { pedal: 1, brake: 0, steer: 1 }, 2, w, () => {
    slip = Math.max(slip, Math.abs(-turn.vx * Math.cos(turn.heading) + turn.vz * Math.sin(turn.heading)));
  });

  const z0 = b.z;
  while (b.vz > 0) stepBike(b, { pedal: 0, brake: 1, steer: 0 }, DT, w);
  console.log(name.padEnd(9), top.toFixed(1).padStart(8), t15.toFixed(1).padStart(13),
    (b.z - z0).toFixed(1).padStart(17), slip.toFixed(2).padStart(23));
}

console.log('\nOne trail roller on flat gravel, entered 8 m out at different speeds:');
const bump = { ...flat('gravel'), height: (x, z) => roller(x * x + (z - 30) ** 2) };
for (const v of [4, 6, 8, 12]) {
  const b = createBike(0, 22, 0, bump);
  b.vz = v;
  let air = 0, peak = 0;
  run(b, { pedal: 1, brake: 0, steer: 0 }, 4, bump, () => {
    if (!b.grounded) { air += DT; peak = Math.max(peak, b.y - bump.height(b.x, b.z)); }
  });
  console.log(`  ${v} m/s (${(v * 3.6).toFixed(0)} km/h): ${air.toFixed(2)} s in the air, ${peak.toFixed(2)} m clear of the ground`);
}

// The map (MAP=paradise for the made-up one): its trails, plus the game's buildings, workshops and stashes.
const { WATERS, WORKSHOPS, STASHES, HALF, trailAt, CREDIT } = world;
{
  const pc = b => b ? `${(100 * b.sum / b.n).toFixed(1)}% (${(100 * b.over / b.n).toFixed(0)}% of it over 15%)` : 'none';
  console.log(`Benched trails: how far the tread tips across, before and after. ${Object.keys(benching.before).map(k => `${k} ${pc(benching.before[k])} to ${pc(benching.after[k])}`).join('; ')}. A trail's own line moved at most ${(benching.moved * 100).toFixed(0)} cm, ${(benching.far * 100).toFixed(1)}% of it more than 35 cm (where a trail shares a road's bench).`);
  for (const k of Object.keys(benching.before)) {
    const was = benching.before[k].sum / benching.before[k].n, now = benching.after[k].sum / benching.after[k].n;
    expect(now < 0.09 && (was < 0.06 || now < was * 0.6), `${k} trails should be benched: they tip ${(now * 100).toFixed(1)}% across (${(was * 100).toFixed(1)}% unbenched)`);
  }
  expect(benching.far < 0.03 && benching.moved < 2.9, `benching should leave a trail's own line where it was: ${(benching.far * 100).toFixed(1)}% of it moved over 35 cm, at most ${(benching.moved * 100).toFixed(0)} cm`);
}
console.log(`\nThe map: ${MAPS[MAP_ID].name}, ${2 * HALF} m square. ${CREDIT}`);
console.log('kind      paths   length km   steepest 10 m   named');
for (const kind of ['road', 'gravel', 'dirt', 'rock']) {
  let km = 0, steep = 0, count = 0;
  const names = new Set();
  for (const p of PATHS) if (p.surface === kind) {
    count++;
    if (p.name) names.add(p.name);
    let back = 0, run = 0;                        // the grade over each 10 m (or longer) stretch of path
    const s = [0];
    for (let i = 0; i < p.pts.length - 2; i += 2) {
      const [x1, z1, x2, z2] = p.pts.slice(i, i + 4), len = Math.hypot(x2 - x1, z2 - z1);
      km += len / 1000;
      s.push(run += len);
      while (s[back + 1] !== undefined && run - s[back + 1] >= 10) back++;
      const [x0, z0] = p.pts.slice(2 * back, 2 * back + 2);
      if (run - s[back] >= 10 && Math.max(Math.abs(x0), Math.abs(z0), Math.abs(x2), Math.abs(z2)) < HALF) steep = Math.max(steep, Math.abs(height(x2, z2) - height(x0, z0)) / (run - s[back]));
    }
  }
  console.log(kind.padEnd(8), String(count).padStart(6), km.toFixed(1).padStart(11), ((steep * 100).toFixed(0) + '%').padStart(15), String(names.size).padStart(7));
}
let lowest = Infinity, highest = -Infinity;
for (let x = -HALF; x <= HALF; x += 10) for (let z = -HALF; z <= HALF; z += 10) { lowest = Math.min(lowest, height(x, z)); highest = Math.max(highest, height(x, z)); }
console.log(`Ground runs from ${lowest.toFixed(1)} to ${highest.toFixed(1)} m above the lowest point. Water: ${WATERS.map(w => `${w.name || 'pond'} at ${w.y} m`).join(', ')}`);

// Buildings sit on level dry ground, clear of every path.
for (const b of BUILDINGS) {
  let lo = Infinity, hi = -Infinity;
  for (let x = b.x - b.w / 2 - 1; x <= b.x + b.w / 2 + 1; x += 0.5) {
    for (let z = b.z - b.d / 2 - 1; z <= b.z + b.d / 2 + 1; z += 0.5) {
      expect(b.wet || b.city || plain(surfaceAt(x, z)) || surfaceAt(x, z) === 'sand', `building at ${b.x.toFixed(0)}, ${b.z.toFixed(0)} touches ${surfaceAt(x, z)}`);
      lo = Math.min(lo, height(x, z)); hi = Math.max(hi, height(x, z));
    }
  }
  // Our own buildings (ownBuildings.js) have a stone foot down into the land, so theirs may fall a little.
  expect(b.wet || b.city || hi - lo < (b.own ? (hi - lo < 0.9 && ['boathouse', 'bothy', 'tophut', 'landing', 'barn', 'lighthouse', 'sunshack', 'farmhouse'].includes(b.own) ? 1 : 0.5) : 0.15), `ground under building at ${b.x.toFixed(0)}, ${b.z.toFixed(0)} varies by ${(hi - lo).toFixed(2)} m`);
}
// Trees stand on plain ground (palms on the beach too), outside buildings; workshops and stashes can be reached.
for (const [x, z] of TREES) {
  expect(plain(surfaceAt(x, z)) || surfaceAt(x, z) === 'sand' || (world.CITY && ![0, 2].includes(world.CITY.kindAt(x, z))), `tree on ${surfaceAt(x, z)} at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  expect(!BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 1 && Math.abs(z - b.z) < b.d / 2 + 1), `tree in a building at ${x.toFixed(0)}, ${z.toFixed(0)}`);
}
for (const w of WORKSHOPS) expect(surfaceAt(w.x, w.z) !== 'water', `${w.name} is in the water`);
const { PARTS: ALL } = await import('./src/catalogue.js');
for (const s of STASHES) {
  expect(plain(surfaceAt(s.x, s.z)) && !blocked(s.x, s.z), `stash at ${s.x.toFixed(0)}, ${s.z.toFixed(0)} is not on open ground`);
  if (s.slot) expect(ALL[s.slot]?.some(p => p.id === s.id), `stash holds an unknown part: ${s.slot} ${s.id}`);
}
expect(STASHES.length >= 60 * SNUG, `only ${STASHES.length} stashes could be placed`);
// Stashes can be found from the trails: riding them brings every scattered one within minimap range
// (the placed ones in deep woods and at giant trees are meant to be hunted for) (Finn, 2026-12-17: "I don't see parts and
// frames lying around anywhere").
{
  const { STASH_SEEN } = world, trailPts = PATHS.filter(p => p.surface !== 'road').flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [x, p.pts[2 * i + 1]]));
  let farthest = 0;
  for (const s of STASHES) if (!s.spot) farthest = Math.max(farthest, Math.min(...trailPts.map(([x, z]) => Math.hypot(x - s.x, z - s.z))));
  console.log(`Stashes: the farthest scattered one is ${farthest.toFixed(0)} m from a trail; the minimap shows them within ${STASH_SEEN} m.`);
  expect(farthest < STASH_SEEN, 'a stash is out of minimap range of every trail');
  // While you roll the minimap shows only what is close (quiet.js), so that has to take in every stash you pass; what you are heading for stays; and all of it is back when you stop, not at each slow moment.
  const Q = await import('./src/quiet.js'), q = Q.freshQuiet(), ride = (v, s, afoot = false) => { for (let i = 0; i < s * 60; i++) Q.stepQuiet(q, v, afoot, 1 / 60); return q.k; };
  expect(farthest < Q.NEAR, 'rolling past on the trail, a stash would not show on the quiet minimap');
  expect(ride(1.5, 3) === 0 && ride(5, 2) === 1 && ride(1.3, 5) === 1 && ride(0, 0.3) === 1 && ride(0, 2) === 0 && ride(5, 2) === 1 && ride(1.5, 2, true) === 0, 'the minimap goes quiet, or comes back, at the wrong time');
  expect(Q.showing({}, 100, 1) === 0 && Q.showing({}, 100, 0) === 1 && Q.showing({}, 30, 1) === 1 && Q.showing({ guide: true }, 900, 1) === 1 && Q.showing({ keep: true }, 100, 1) === 1, 'the quiet minimap hides the wrong marks');
}
// The gears seen from above (geardial.js): the chain on the picture lands when the physics' own shift does, is between two rings meanwhile, and stays put
// for a shift asked for while coasting, with the ring it is waiting to go to lit. Its arrow points the way to shift, never past the last cog.
{
  const D = await import('./src/geardial.js'), P = await import('./src/physics.js'), tune = { ...P.NEUTRAL, rings: [24, 36, 46], cogs: [28, 24, 20, 17, 15, 13, 12], shiftTime: 0.5 };
  const flat = { SURFACES: world.SURFACES, HALF: 9999, height: () => 0, surfaceAt: () => 'road', blocked: () => null }, b = P.createBike(0, 0, 0, flat, tune), c = D.freshChain(), none = { steer: 0, lean: 0, front: 0, rear: 0, brake: 0, stand: 0, hop: 0, hopHeld: 0, walk: 0, shift: 0, shiftFront: 0 };
  const ride = (n, i) => { for (let k = 0; k < n; k++) { P.stepBike(b, { ...none, ...i, shift: k ? 0 : i.shift ?? 0, shiftFront: k ? 0 : i.shiftFront ?? 0 }, 1 / 60, flat); D.stepChain(c, b, 1 / 60); } };
  b.auto = false; b.ring = 1; b.cog = 3; b.vz = 7; ride(60, { pedal: 1 });
  expect(c.ring === 1 && c.cog === 3, 'the gear picture does not show the gear you are in');
  ride(6, { pedal: 1, shift: 1 }); expect(b.cog === 4 && c.cog > 3 && c.cog < 4, 'the chain on the gear picture jumps instead of crossing');
  while (b.shifting > 0) ride(1, { pedal: 1 }); expect(c.cog === 4, 'the chain on the gear picture lands after the real one');
  ride(30, { pedal: 0, shiftFront: 1 }); expect(b.ring === 1 && c.ring === 1 && D.asked(b)[0] === 2, 'a shift asked for while coasting is not shown waiting');
  ride(90, { pedal: 1 }); expect(b.ring === 2 && c.ring === 2 && D.asked(b)[0] === 2, 'the shift that waited never landed on the gear picture');
  const at = o => D.hint({ tune, vx: 0, vz: 6, ratio: 36 / 17, rpm: 90, gearPower: 1, pedalling: true, ...o });
  expect(at({}) === 0 && at({ rpm: 125 }) === 1 && at({ gearPower: 0.5 }) === -1 && at({ rpm: 125, ratio: 46 / 12 }) === 0 && at({ gearPower: 0.5, walking: true }) === 0, 'the arrow on the gear picture points the wrong way');
}
// Fresh drops (Finn, 2026-12-20: "duplicate parts ... some kind of like randomized rotation for where stuff drops"): a pool
// of spots on open ground near the trails, clear of the stashes; DROPS lie out at once, one moves every EVERY / DROPS m
// ridden, never two together, never back where it just was; parts turn up more than once; taken ones stay taken until moved.
{
  const { DROP_SPOTS, STASH_SEEN, rarity } = world, D = await import('./src/drops.js');
  const trailPts = PATHS.filter(p => p.surface !== 'road').flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [x, p.pts[2 * i + 1]]));
  const toTrail = (x, z) => Math.min(...trailPts.map(([a, b]) => Math.hypot(a - x, b - z)));
  expect(DROP_SPOTS.length >= 4 * D.DROPS, `only ${DROP_SPOTS.length} drop spots could be placed`);
  for (const d of DROP_SPOTS) {
    expect(plain(surfaceAt(d.x, d.z)) && !blocked(d.x, d.z), `drop spot at ${d.x.toFixed(0)}, ${d.z.toFixed(0)} is not on open ground`);
    expect(toTrail(d.x, d.z) < 20 && STASHES.every(s => Math.hypot(s.x - d.x, s.z - d.z) >= 20), `drop spot at ${d.x.toFixed(0)}, ${d.z.toFixed(0)} is far from a trail or on a stash`);
  }
  const seen = new Map(), spots = new Set(), tiers = {}, { CLOTH } = await import('./src/apparel.js');
  let clothes = 0, moves = 0, last = D.live(0).map(d => d.key).join();
  for (let odo = 0; odo <= 60000; odo += 50) {
    const now = D.live(odo);
    expect(now.length === D.DROPS, `${now.length} drops lying out at ${odo} m`);
    for (const a of now) for (const b of now) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z) > 40 * SNUG, `two drops together at ${odo} m`);
    for (const d of now) {
      const prev = D.drop(d.k, d.g - 1);
      expect(!prev || prev.x !== d.x || prev.z !== d.z, `drop ${d.key} lies where it lay before`);
      if (d.slot) expect(ALL[d.slot]?.some(p => p.id === d.id) && d.condition > 0 && d.condition <= 1, `drop ${d.key} holds an unknown part: ${d.slot} ${d.id}`);
      if (d.cloth) { clothes++; const c = CLOTH[d.cloth]; expect(c && !c.bling && !c.stock && (!c.isle || c.isle === MAP_ID), `drop ${d.key} holds ${d.cloth}, which should not lie about here`); }
      if (!seen.has(d.key)) { seen.set(d.key, d.slot ? `${d.slot}:${d.id.replace(/-[a-z]+$/, '')}` : d.cloth ? `cloth:${d.cloth}` : d.kits ? 'kits' : d.supply); tiers[rarity(d)] = (tiers[rarity(d)] ?? 0) + 1; }
      spots.add(`${d.x},${d.z}`);
    }
    const keys = now.map(d => d.key).join();
    if (keys !== last) { moves++; last = keys; }
  }
  const held = [...seen.values()], twice = held.length - new Set(held).size;
  console.log(`Fresh drops: ${DROP_SPOTS.length} spots (${['in the woods', 'by the trail', 'by the water'].map(k => `${DROP_SPOTS.filter(d => d.spot === k).length} ${k}`).join(', ')}); over 60 km, ${seen.size} drops at ${spots.size} spots, moving ${moves} times (${Object.entries(tiers).map(([t, n]) => `${n} ${t}`).join(', ')}), ${twice} of them something that dropped before`);
  expect(moves >= 60000 / (D.EVERY / D.DROPS) - 2 && spots.size >= DROP_SPOTS.length * 0.6 && twice > 0 && tiers.rare > 0 && tiers.kit > 0, 'the drops do not rotate round the map, or never repeat a part');
  expect(clothes > 0, 'no clothes among the drops in 60 km');
  const one = D.live(10000)[0], after = D.live(10000, [one.key]);
  expect(after.length === D.DROPS - 1 && !after.some(d => d.key === one.key) && D.prune(10000 + D.EVERY, [one.key]).length === 0, 'a taken drop comes back, or its key is never let go');
}
// Finds (Finn, 2026-12-17: "more of all of that"): more stashes in rarity tiers, grail frames far from town, lost
// gear, and race plates on the trees. Every new find is near enough a trail to show on the minimap; each tier is there;
// gear is real gear; no part is in two stashes; every plate is on a tree by a trail, with clear ground to ride up to it.
{
  const { rarity, PLATES, STASH_SEEN, GRAILS } = world, { DISCS, SLINGS } = await import('./src/gear.js');
  const trailPts = PATHS.filter(p => p.surface !== 'road').flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [x, p.pts[2 * i + 1]]));
  const toTrail = (x, z) => Math.min(...trailPts.map(([a, b]) => Math.hypot(a - x, b - z)));
  const fresh = STASHES.filter(s => ['trail end', 'by the water', 'in the woods', 'far from town'].includes(s.spot));
  const tiers = {};
  for (const s of STASHES) tiers[rarity(s)] = (tiers[rarity(s)] ?? 0) + 1;
  const gear = STASHES.filter(s => s.gear && s.gear !== 'rod'), ids = STASHES.filter(s => s.slot).map(s => s.id);
  console.log(`Finds: ${STASHES.length} stashes (${fresh.length} new): ${Object.entries(tiers).map(([t, n]) => `${n} ${t}`).join(', ')}; gear ${gear.map(s => s.id).join(', ')}; farthest new one ${Math.max(...fresh.map(s => toTrail(s.x, s.z))).toFixed(0)} m from a trail.`);
  expect(fresh.length >= 35 * SNUG, `only ${fresh.length} new finds could be placed`);
  expect(fresh.every(s => toTrail(s.x, s.z) < STASH_SEEN), 'a new find is out of minimap range of every trail');
  expect(tiers.legendary >= 4 * SNUG && tiers.rare >= 15 * SNUG && STASHES.filter(s => s.grail).length === 3, 'a rarity tier is thin, or the grails are missing');
  expect(STASHES.filter(s => s.grail).every(s => GRAILS.includes(s.id)), 'a grail stash holds a frame that is not a grail');
  expect(gear.length === 6 && ['buck', 'xt15'].every(id => gear.some(s => s.id === id)) && gear.every(s => (s.gear === 'disc' ? DISCS : SLINGS)[s.id]?.found), 'lost gear is missing or unknown');
  expect(new Set(ids).size === ids.length, 'a part is in two stashes');
  const near = PLATES.map(p => toTrail(p.x, p.z)), open = p => [0, 1, 2, 3, 4, 5, 6, 7].some(a => { const x = p.x + 1.8 * Math.sin(p.facing + a * 0.3 - 1), z = p.z + 1.8 * Math.cos(p.facing + a * 0.3 - 1); return !blocked(x, z) && surfaceAt(x, z) !== 'water'; });
  console.log(`Race plates: ${PLATES.length}, ${Math.min(...near).toFixed(1)} to ${Math.max(...near).toFixed(1)} m from a trail. ${PLATES.slice(0, 2).map(p => `#${p.n} ${p.race}`).join('; ')}`);
  expect(PLATES.length === many(12) && Math.max(...near) < 10 && PLATES.every(open), 'race plates are missing, far from the trails, or boxed in');
  // Litter: 60 pieces just off the trails, on dry open ground, each reachable from the trail (picked up within 1.6 m).
  const { LITTER } = world, allPts = PATHS.flatMap(p => p.pts.filter((_, i) => i % 2 === 0).map((x, i) => [x, p.pts[2 * i + 1]])), offTrail = LITTER.map(l => Math.min(...allPts.map(([a, b]) => Math.hypot(a - l.x, b - l.z))));
  console.log(`Litter: ${LITTER.length} pieces (${['can', 'soda', 'bottle', 'gel', 'bar'].map(k => `${LITTER.filter(l => l.kind === k).length} ${k}`).join(', ')}), ${Math.min(...offTrail).toFixed(1)} to ${Math.max(...offTrail).toFixed(1)} m from a trail's middle`);
  expect(LITTER.length === many(60) && Math.max(...offTrail) < 8 && LITTER.every(l => !blocked(l.x, l.z) && surfaceAt(l.x, l.z) !== 'water'), 'litter is missing, far from the trails, or in a tree or the water');
}
expect(!blocked(SPAWN.x, SPAWN.z) && surfaceAt(SPAWN.x, SPAWN.z) !== 'water', 'spawn is blocked or wet');
// Rocks and logs: a log stops a bike that rides into it, and a bunny hop clears it.
const { ROCKS, LOGS } = world;
{
  // The log with the levellest run-up: this tests the log, not a climb to it (a steep one can stall a hop).
  const climb = ([x, z, a]) => Math.abs(height(x + Math.cos(a) * 3, z - Math.sin(a) * 3) - height(x - Math.cos(a) * 9, z + Math.sin(a) * 9));
  const [lx, lz, angle] = LOGS.reduce((best, l) => climb(l) < climb(best) ? l : best), ax = Math.cos(angle), az = -Math.sin(angle);     // the way the trail runs across the log
  const cross = hop => {
    const b = createBike(lx - ax * 9, lz - az * 9, Math.atan2(ax, az), world);
    b.vx = ax * 7; b.vz = az * 7;
    let t = 0, past = false;
    for (; t < 3; t += DT) {
      const along = (b.x - lx) * ax + (b.z - lz) * az;
      stepBike(b, { pedal: 1, brake: 0, steer: 0, hopHeld: 1, hop: hop && along > -2.4 && b.grounded && !past ? 1 : 0 }, DT, world);
      if (along > 1.5) past = true;
    }
    return past;
  };
  const ridden = cross(false), hopped = cross(true);
  // Logs are ridden over front wheel first, like a big rock (Finn, 2026-12-20): a tap of a hop is enough, and from a stop
  // against one, pedalling with the weight back lifts the front onto it; pedalling alone does not.
  const logRun = (back, v0, input) => { const b = createBike(lx - ax * back, lz - az * back, Math.atan2(ax, az), world); b.vx = ax * v0; b.vz = az * v0; let along = 0, hopDone = false;
    for (let t = 0; t < 4; t += DT) { along = (b.x - lx) * ax + (b.z - lz) * az; if (along > 1.5) return kmh(b); const i = input(along, t, b); if (i.hop && (hopDone || !b.grounded)) i.hop = 0; if (i.hop) hopDone = true; stepBike(b, { pedal: 1, brake: 0, steer: 0, ...i }, DT, world); } return 0; };
  const tapped = logRun(9, 4, along => ({ hop: along > -1.5 ? 1 : 0, hopHeld: 0 })), plain = logRun(9, 7, () => ({}));
  const fromStop = logRun(0.6, 0, (along, t) => ({ lean: t > 0.5 && t < 1.2 ? 1 : 0 })), pushing = logRun(0.6, 0, () => ({}));
  console.log(`  a log: ridden into seated at 25 km/h the bike bounces over it at ${plain.toFixed(0)} km/h; a tapped hop at 14 km/h ${tapped ? 'clears it' : 'does not clear it'}; stopped against it, pedalling with the weight back ${fromStop ? 'gets over' : 'does not get over'}, pedalling alone ${pushing ? 'gets over' : 'does not'}`);
  expect(plain > 5 && plain < 24 && tapped && fromStop && !pushing, 'a log should be ridden over front wheel first or with a small hop, and stop a bike just pushed against it');
  const walker = createBike(lx - ax * 4, lz - az * 4, Math.atan2(ax, az), world);
  run(walker, { pedal: 0, brake: 0, steer: 0, walk: 1 }, 5, world);
  const walked = (walker.x - lx) * ax + (walker.z - lz) * az;
  // Past means clear of the log (1.5 m, as for the hop): mud just beyond some logs halves walking pace.
  console.log(`${ROCKS.length} rocks and boulders, ${LOGS.length} logs. Riding at a log at 25 km/h: ${ridden ? 'rides through' : 'stopped by it'}; with a bunny hop: ${hopped ? 'clears it' : 'stopped by it'}; walking the bike for 5 s ends ${walked.toFixed(1)} m past it`);
  expect(ridden && hopped && walked > 1.5, 'logs do not behave: riding in fast, a hop or walking should get past');
}
// Small rocks: ridden up and over (cheaper with the front lifted just before), weaved past (only the tyres
// need room by a low rock), and in gardens of three along the trails with open trail between.
{
  const { ROLLABLE, rockUnder, bikeBlocked } = world;
  const small = ROCKS.filter(r => r[3] <= ROLLABLE).length;
  // On flat dirt, one rock in the middle of the way, 10 m ahead, ridden at with the real rockUnder's shape.
  const over = (h, speed, input = {}, pressAt = -1, start = 0) => {
    const rock = [0, 10, 0.3, h], reach = rock[2] + 0.25;
    const w = { ...flat('dirt'), rockUnder: (x, z) => { const d = Math.hypot(x, z - 10); return d < reach && h <= ROLLABLE ? [h, h * 1.2 * (1 - (d / reach) ** 2)] : [0, 0]; },
      bikeBlocked: (x, z, up) => h > ROLLABLE && Math.hypot(x, z - 10) < 0.3 + 0.22 && up < h ? [0, -1, 0.1] : null };
    const b = createBike(0, start, 0, w); b.vz = speed / 3.6;
    for (let t = 0; t < 4 && b.z < 12; t += DT) stepBike(b, { pedal: 0, brake: 0, steer: 0, ...input, stand: pressAt >= 0 && b.z > pressAt && b.z < pressAt + 0.6 ? 1 : input.stand || 0 }, DT, w);
    return [b.z > 10.6, kmh(b)];
  };
  const [, seated] = over(0.18, 15), [, timed] = over(0.18, 15, {}, 9.1), [, standing] = over(0.18, 15, { stand: 1 }), [crawl] = over(0.22, 5, {}, -1, 9.2), [crawlLight] = over(0.22, 5, {}, 9.3, 9.2), [, none] = over(0, 15), [big] = over(0.4, 15);
  console.log(`  ${small} rocks low enough to roll over (up to ${Math.round(ROLLABLE * 100)} cm); an 18 cm rock at 15 km/h (coasting, no rock: ${none.toFixed(1)} km/h): seated leaves ${seated.toFixed(1)} km/h, standing ${standing.toFixed(1)}, front lifted on time ${timed.toFixed(1)}; a 22 cm rock at walking pace ${crawl ? 'rolls over' : 'stops the front wheel'}, ${crawlLight ? 'unless the front is lifted' : 'even lifted'}; a 40 cm one ${big ? 'is ridden over' : 'stops the bike'}`);
  expect(small > 30 * SNUG && seated < standing && standing < timed && timed < 15 && !crawl && crawlLight && !big, 'small rocks should roll over (cheaper unweighted), and big ones block');
  // Big rocks (28-50 cm): ride up them front wheel first (Finn, 2026-12-19: "monster truck up over rocks"), pedalling at 15 km/h
  // towards one 10 m ahead; the front lifted with a manual from 7 m, and stand pressed (or a hop) as the back wheel meets it.
  {
    const { CLIMBABLE } = world;
    const climb = (h, speed, inp) => {
      const reach = 0.55, w = { ...flat('dirt'), ROLLABLE, rockUnder: (x, z) => { const d = Math.hypot(x, z - 10); return d < reach ? [h, h * 1.2 * (1 - (d / reach) ** 2)] : [0, 0]; },
        bikeBlocked: (x, z, up, y, climbing) => !(climbing && h <= CLIMBABLE) && Math.hypot(x, z - 10) < 0.52 && up < h ? [0, -1, 0.1] : null };
      const b = createBike(0, 0, 0, w); b.vz = speed / 3.6;
      for (let t = 0; t < 5 && b.z < 12; t += DT) stepBike(b, { pedal: 0, brake: 0, steer: 0, ...inp(b, t) }, DT, w);
      return [b.z > 10.6, kmh(b), b.looped];
    };
    const manual = (b, rear = {}) => ({ pedal: b.z < 7 ? 1 : 0, lean: b.z > 7 && b.z < 9.6 ? 1 : 0, ...(b.z > 9.9 && b.z < 10.5 ? rear : {}) });
    const [stuffed] = climb(0.4, 15, () => ({ pedal: 1 })), [bounced, bounceV] = climb(0.32, 15, () => ({ pedal: 1 }));
    const [, seatedV] = climb(0.45, 10, b => manual(b)), [up45, standV] = climb(0.45, 10, b => manual(b, { stand: 1 }));
    const [fromStill] = climb(0.45, 6, (b, t) => t < 2 ? {} : t < 2.6 ? { pedal: 1, lean: 1 } : { pedal: 1 });
    console.log(`  big rocks: a 40 cm one ridden into pedalling ${stuffed ? 'is ridden over' : 'stops the front wheel'}; a 32 cm one hit square at 15 km/h ${bounced ? `bounces up it (${bounceV.toFixed(0)} km/h after)` : 'stops it'}; 45 cm with the front up in a manual at 10 km/h: over at ${seatedV.toFixed(0)} km/h seated, ${standV.toFixed(0)} with stand pressed as the back wheel meets it; from a standstill against it, a wheelie and pedalling ${fromStill ? 'gets up it' : 'does not'}`);
    expect(!stuffed && bounced && up45 && standV > seatedV && fromStill, 'big rocks should need the front lifted, with the back wheel easier unweighted');
  }
  // Roots: a cluster of four 8 cm roots across the way, 0.8 m apart, at 20 km/h.
  const rootsRun = (input, n = 4) => { const w = { ...flat('dirt'), rockUnder: (x, z) => { for (let k = 0; k < n; k++) { const d = Math.abs(z - 10 - k * 0.8); if (d < 0.19) return [0.08, 0.08 * (1 - (d / 0.19) ** 2)]; } return [0, 0]; } };
    const b = createBike(0, 0, 0, w); b.vz = 20 / 3.6; let hits = 0; for (let t = 0; t < 3 && b.z < 14; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0, ...input }, DT, w); if (b.rockHit) { hits++; b.rockHit = 0; } } return [kmh(b), hits]; };
  const [rootSeat, rootHits] = rootsRun({}), [rootStand] = rootsRun({ stand: 1 }), [rootNone] = rootsRun({}, 0), clusters = new Set(world.ROOTS.map(r => Math.round(r[0] / 6) + ',' + Math.round(r[1] / 6))).size;
  console.log(`  ${world.ROOTS.length} roots in about ${clusters} clusters by the wooded trails; four 8 cm roots at 20 km/h: ${rootHits} knocks, ${rootSeat.toFixed(1)} km/h seated, ${rootStand.toFixed(1)} standing (${rootNone.toFixed(1)} with no roots)`);
  expect(world.ROOTS.length > 40 * SNUG && rootHits === 4 && rootSeat < rootStand && rootStand < rootNone && rootSeat > rootNone * 0.8, 'roots should knock the bike a little, less standing');
  // Weaving: beside a low rock only the tyre needs room; beside a boulder, the whole bike.
  const lowRock = ROCKS.find(r => r[3] > ROLLABLE && r[3] < 0.5), boulder = ROCKS.find(r => r[3] > 0.8);
  expect(!bikeBlocked(lowRock[0] + lowRock[2] + 0.3, lowRock[1]) && blocked(lowRock[0] + lowRock[2] + 0.3, lowRock[1]) !== undefined
    && bikeBlocked(boulder[0] + boulder[2] + 0.3, boulder[1]), 'the bike should pass close by a low rock but not a boulder');
  console.log(`  weaving: the bike's middle can pass ${(0.22 * 100).toFixed(0)} cm from a low rock's edge (a boulder's ${(world.BIKE * 100).toFixed(0)} cm); rockUnder on top of a small rock lifts ${(rockUnder(...ROCKS.find(r => r[3] <= ROLLABLE)).slice(0, 2)[1] * 100).toFixed(0)} cm`);
}
// Things to do: caps on the trails, sprints along named trails, summits to reach.
const { CAPS, SEGMENTS, SUMMITS, BASE } = world;
for (const [x, z] of CAPS) expect(!blocked(x, z) && !['grass', 'water', 'road'].includes(surfaceAt(x, z)), `cap off the trail at ${x.toFixed(0)}, ${z.toFixed(0)}`);
for (const s of SEGMENTS) {
  let gap = 0;
  for (let i = 0; i < s.pts.length - 2; i += 2) gap = Math.max(gap, Math.hypot(s.pts[i + 2] - s.pts[i], s.pts[i + 3] - s.pts[i + 1]));
  expect(s.length >= (s.lap ? 100 : 195) && gap < 6 && !blocked(s.pts[0], s.pts[1]) && surfaceAt(s.pts[0], s.pts[1]) !== 'water', `${s.name} is not rideable as a sprint`);
}
for (const s of SUMMITS) expect(plain(surfaceAt(s.x, s.z)) && !blocked(s.x, s.z), `summit at ${s.x}, ${s.z} cannot be reached`);
let mud = 0;
for (let x = -HALF; x < HALF; x++) for (let z = -HALF; z < HALF; z++) mud += surfaceAt(x, z) === 'mud';
console.log(`${CAPS.length} caps; ${SEGMENTS.length} sprints from ${Math.round(Math.min(...SEGMENTS.map(s => s.length)))} to ${Math.round(Math.max(...SEGMENTS.map(s => s.length)))} m; summits at ${SUMMITS.map(s => s.asl).join(', ')} m above sea level (lowest ground ${BASE} m); ${mud} m² of mud`);
// Lifts (world.js layLifts, called here as main.js calls it once everything is placed): each station stands on a level pad, its
// deck flat and clear to ride across with only its hut, roof posts and walls in the way; you get on at the bottom (or a mid station)
// and are set down at the top on dry, clear ground; towers stand off the paths.
// Each station's trail, as ridden through it: where the ground's crest would throw a bike off it (the speed at which g no longer
// holds it down over 3 m), before the stations were levelled and after. A station joins its trail flush, so it mustn't add a kicker.
const stationTrails = world.LIFTS.flatMap(l => [['from', l.from], ['to', l.to], ['mid', l.mid]].filter(([, p]) => p).map(([at, p0]) => {
  const [, p] = world.nearestPath(...p0), pts = [], s = [];
  for (let j = 0; j < p.pts.length; j += 2) if (Math.hypot(p.pts[j] - p0[0], p.pts[j + 1] - p0[1]) < 30) pts.push([p.pts[j], p.pts[j + 1]]);
  for (let k = 1; k < pts.length; k++) { const [a, b] = [pts[k - 1], pts[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < L; d += 0.5) s.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]); }
  return { l, at, s };
}));
const kicker = s => { let v = Infinity; for (let i = 3; i < s.length - 3; i++) { const k = (height(...s[i + 3]) - 2 * height(...s[i]) + height(...s[i - 3])) / 2.25; if (k < 0) v = Math.min(v, Math.sqrt(9.8 / -k)); } return v; };
const kickBefore = stationTrails.map(t => kicker(t.s));
world.layLifts((await import('./src/camp.js')).CAMPSITES.map(c => [c.x, c.z, 9]));   // as main.js does: a campsite by a station keeps its flat ground
stationTrails.forEach((t, i) => { const v = kicker(t.s); expect(v >= Math.min(kickBefore[i], 5.5) - 0.3, `${t.l.name}: levelling the ${t.at} station made a crest on its trail that throws a bike at ${(v * 3.6).toFixed(0)} km/h (${(kickBefore[i] * 3.6).toFixed(0)} before)`); });
{
  const rows = [];
  for (const l of world.LIFTS) {
    const kind = world.liftKind(l), side = world.lookOf(l).across, top = l.stops[l.stops.length - 1];
    for (const q of [l.exit.up, l.exit.down, ...l.boards]) expect(surfaceAt(q.x, q.z) !== 'water' && !blocked(q.x, q.z), `${l.name}: you get on or off at ${q.x.toFixed(0)}, ${q.z.toFixed(0)}, which is wet or blocked`);
    if (l.mid) expect(Math.abs((l.mid[0] - l.from[0]) * (l.to[1] - l.from[1]) - (l.mid[1] - l.from[1]) * (l.to[0] - l.from[0])) / l.len < 8 && (height(...l.to) - height(...l.mid) > 17 || world.LOW_LIFTS), `${l.name}: the mid station is off the line or too near the top`);
    expect(height(top.x, top.z) - height(l.stops[0].x, l.stops[0].z) > (world.LOW_LIFTS ? 12 : kind === 'cable' ? 8 : kind === 'tbar' ? 25 : MAP_ID === 'tutorial' ? 18 : 40), `${l.name} does not climb much`);
    let rough = 0;
    for (const s of l.stops) {
      expect(!world.BUILDINGS.some(b => Math.abs(b.x - s.x) < b.w / 2 + 8 && Math.abs(b.z - s.z) < b.d / 2 + 8), `${l.name}: the station at ${s.x.toFixed(0)}, ${s.z.toFixed(0)} runs into a building`);
      if (kind === 'cable') continue;
      // The deck is level, and the way across it on the chairs' side (where you wait and where you get off) is clear.
      const hs = [];
      for (let u = -4; u <= 4; u += 1) for (let v = -3; v <= 3; v += 1) { const x = s.x + l.ux * u + l.uz * v, z = s.z + l.uz * u - l.ux * v; if (surfaceAt(x, z) !== 'water') hs.push(height(x, z)); }
      rough = Math.max(rough, Math.max(...hs) - Math.min(...hs));
      for (let u = -4; u <= 4; u += 1) { const x = s.x + l.ux * u + l.uz * side, z = s.z + l.uz * u - l.ux * side; expect(!blocked(x, z), `${l.name}: the deck at ${s.at} is blocked ${u} m along`); }
    }
    expect(rough < 0.05, `${l.name}: a station's deck is not level (${rough.toFixed(2)} m)`);
    for (const t of l.towers) if (!t.station) expect(world.nearestPath(t.x, t.z)[0] - world.nearestPath(t.x, t.z)[1].half > 0.9, `${l.name}: a tower at ${t.x.toFixed(0)}, ${t.z.toFixed(0)} stands on a path`);
    rows.push(`${l.name} (${kind}${l.autoMid ? ', mid station where a trail crosses' : l.mid ? ', mid station' : ''}), ${(height(top.x, top.z) - height(l.stops[0].x, l.stops[0].z)).toFixed(0)} m up in ${l.len.toFixed(0)} m`);
  }
  if (rows.length) console.log(`Lifts: ${rows.join('; ')}`);
}
// Ferries: a dock at each end, dry and clear, with the bike set down 6 m on past the far one; the line between is over water.
for (const { name, a: fa, b: fb } of world.FERRIES) {
  for (const [from, to] of [[fa, fb], [fb, fa]]) {
    const h = Math.atan2(to[0] - from[0], to[1] - from[1]), off = [to[0] + Math.sin(h) * 6, to[1] + Math.cos(h) * 6];
    for (const [x, z] of [from, off]) expect(surfaceAt(x, z) !== 'water' && !blocked(x, z), `${name}: a dock at ${x.toFixed(0)}, ${z.toFixed(0)} is wet or blocked`);
  }
  expect(surfaceAt((fa[0] + fb[0]) / 2, (fa[1] + fb[1]) / 2) === 'water', `${name} does not cross water`);
  console.log(`Ferry: ${name}, ${Math.hypot(fb[0] - fa[0], fb[1] - fa[1]).toFixed(0)} m across the water`);
}
expect(CAPS.length > (MAP_ID === 'highflange' ? 130 : 200) * SNUG && SEGMENTS.length >= 6 && SUMMITS.length >= 4 * SNUG, 'too few caps, sprints or summits');
// Riding out of a reservoir: the bank is a sudden step up, and must not launch the bike.
{
  const w0 = WATERS[0];
  let start = null;
  for (let x = -HALF + 50; x < HALF - 50 && !start; x += 5) for (let z = -HALF + 50; z < HALF - 50; z += 5) {
    if (surfaceAt(x, z) === 'water' && surfaceAt(x + 15, z) !== 'water' && !blocked(x + 15, z)) { start = [x, z]; break; }
  }
  const b = createBike(start[0], start[1], Math.PI / 2, world), level = b.y;
  let highest = 0;                                                       // over the ground, or over the water where the shore dips below it (a dip is ridden down into, not a launch)
  run(b, { pedal: 1, brake: 0, steer: 0 }, 6, world, () => { highest = Math.max(highest, b.y - Math.max(level, height(b.x, b.z))); });
  console.log(`Riding out of the water up the bank: the bike gets at most ${highest.toFixed(2)} m up off it`);
  expect(highest < 6 && w0, 'riding out of the water launches the bike');   // a steep bank is a fair ramp; the old bug was 150 m
}
// Bridges, causeways and boardwalks: a named path over water stays above it.
{
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
  let over = 0;
  for (const p of PATHS) if (p.name) for (let i = 0; i < p.pts.length; i += 2) {
    const [x, z] = [p.pts[i], p.pts[i + 1]], w = WATERS.find(w => inPoly(x, z, w.p));
    if (!w) continue;
    over++;
    expect(height(x, z) >= w.y && surfaceAt(x, z) !== 'water', `${p.name} sinks into ${w.name || 'the water'} at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  if (over) console.log(`${over} points of named paths cross water on bridges, causeways or boardwalks, all above it`);
}
// Covered bridges: the deck stands above the water; a bike pedalled on from 15 m back rides straight across
// and off the far end without dropping off the deck; and riding into a wall from inside stops at it.
for (const br of world.BRIDGES) {
  const sx = Math.sin(br.heading), cz = Math.cos(br.heading), mid = [br.a[0] + sx * br.len / 2, br.a[1] + cz * br.len / 2];
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
  const under = WATERS.filter(w => [1, -1].some(s => inPoly(mid[0] + s * cz * (br.w / 2 + 1.5), mid[1] - s * sx * (br.w / 2 + 1.5), w.p)));
  const over = height(...mid) - Math.max(...under.map(w => w.y));
  // The run-up is the deck's line carried back, which is not always the road: start as far back (15 m at most) as it is clear.
  let back = 15;
  for (let u = 0.5; u <= 15; u += 0.5) if (blocked(br.a[0] - sx * u, br.a[1] - cz * u)) { back = u - 1.5; break; }
  expect(back >= 5, `${br.name}: something stands in the way within ${back.toFixed(0)} m of its end`);
  const b = createBike(br.a[0] - sx * back, br.a[1] - cz * back, br.heading, world);
  let low = Infinity, across = false;
  run(b, { pedal: 1, brake: 0, steer: 0 }, Math.max(9, (back + br.len + 3) / 5), world, () => {
    const u = (b.x - br.a[0]) * sx + (b.z - br.a[1]) * cz;
    if (u > 0.5 && u < br.len - 0.5) low = Math.min(low, b.y - height(b.x, b.z));
    if (u > br.len + 3) across = true;
  });
  const wall = createBike(...mid, br.heading + Math.PI / 2, world);
  run(wall, { pedal: 1, brake: 0, steer: 0 }, 3, world);
  const out = Math.abs((wall.x - mid[0]) * cz - (wall.z - mid[1]) * sx);
  console.log(`${br.name}: ${br.len.toFixed(0)} m, deck ${over.toFixed(1)} m over ${under[0]?.name ?? 'dry ground'}; ridden across: ${across}; a bike ridden at the wall stops ${out.toFixed(2)} m from the middle`);
  expect(across && low > -0.3 && out < br.w / 2 && height(...mid) > height(...mid, false) + 0.5, `${br.name} cannot be ridden across, or lets the bike through its wall`);
  expect(under.length && over > 1 && surfaceAt(...mid) !== 'water', `${br.name}: the deck is not over the water, or not well above it`);
}
// Built jumps (a made-up map's tables, drops and pump-track rollers): ride each one straight on at a few
// speeds, pedalling up to that speed, and time the longest spell in the air.
const { JUMPS } = world;
if (JUMPS.length) {
  const airOff = ([x, z, a, len], speed) => {
    const fx = Math.sin(a), fz = Math.cos(a), b = createBike(x - fx * (len / 2 + 10), z - fz * (len / 2 + 10), a, world);
    b.vx = fx * speed; b.vz = fz * speed;
    let air = 0, longest = 0;
    for (let t = 0; t < 5 && (b.x - x) * fx + (b.z - z) * fz < len / 2 + 8; t += DT) {
      stepBike(b, { pedal: kmh(b) < speed * 3.6 ? 1 : 0, brake: 0, steer: 0 }, DT, world);
      air = b.grounded ? 0 : air + DT;
      longest = Math.max(longest, air);
    }
    return longest;
  };
  for (const kind of ['table', 'drop', 'roll']) {
    const list = JUMPS.filter(j => j[5] === kind);
    if (!list.length) continue;
    const row = [5, 7, 9, 11].map(v => { const air = list.map(j => airOff(j, v)).sort((a, b) => a - b); return `${v} m/s ${air[0].toFixed(2)}-${air[air.length - 1].toFixed(2)} s`; });
    console.log(`${list.length} ${kind === 'roll' ? 'pump-track rollers' : kind + (list.length > 1 ? 's' : '')} (${list.map(j => j[4]).sort()[0]}-${list.map(j => j[4]).sort().pop()} m high), air time from the slowest to the biggest: ${row.join(', ')}`);
    if (kind !== 'roll') expect(list.every(j => airOff(j, 9) > 0.25), `a ${kind} gives no air at 9 m/s`);
  }
}
// Bike parks (Finn, 2026-12-19: "like Whistler Mountain Bike Park with some big berms and jumps"): on a map with a
// chairlift, trails from its top berm their turns and carry jumps. A berm stands up round the outside of its turn,
// and the bank lets a bike leaning into it at 8 m/s turn harder than full steering on flat dirt can.
const { BERMS, SKINNIES } = world;
if (world.LIFTS.some(l => !l.newer)) {                    // (Loch Ring got its lifts long after, and is no bike park)
  const parks = PATHS.filter(p => p.name && p.surface === 'dirt' && world.LIFTS.some(l => Math.hypot(p.pts[0] - l.to[0], p.pts[1] - l.to[1]) < 40) && BERMS.some(b => Math.hypot(b.p[0] - p.pts[0], b.p[1] - p.pts[1]) < 1500 && p.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - b.p[0], p.pts[i + 1] - b.p[1]) < 2)));
  const count = (p, list, at) => list.filter(f => p.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - at(f)[0], p.pts[i + 1] - at(f)[1]) < 2)).length;
  const rows = parks.map(p => [p.name, Math.round(p.pts.length / 2 * 3), count(p, BERMS, b => b.p), count(p, JUMPS, j => j)]);
  console.log(`Bike park trails from the top of the lift: ${rows.map(([n, m, b, j]) => `${n} ${m} m, ${b} berms, ${j} jumps`).join('; ')}`);
  expect(rows.some(r => r[2] >= 6 * SNUG && r[3] >= 3), 'no bike park trail with berms and jumps from the top of a lift');
  const banks = [];
  for (const b of BERMS) {
    const k = 2 * Math.floor(b.p.length / 4), x = b.p[k], z = b.p[k + 1], heading = Math.atan2(b.p[k + 2] - b.p[k - 2], b.p[k + 3] - b.p[k - 1]);
    const rx = -Math.cos(heading) * b.side, rz = Math.sin(heading) * b.side;   // toward the outside
    // (one whose middle is by a road has less bank or none there: it stops short of the tread, offRoad in world.js)
    if (![0, 1, 2, 3, 4, 5, 6, 7].some(a => [0, 2, 4].some(r => ['road', 'gravel'].includes(surfaceAt(x + r * Math.sin(a * 0.785), z + r * Math.cos(a * 0.785))))))
      banks.push(height(x + rx * 0.5, z + rz * 0.5) - height(x - rx * 0.5, z - rz * 0.5));
  }
  banks.sort((a, b) => a - b);
  const deg = k => Math.round(Math.atan(banks[Math.floor((banks.length - 1) * k)]) * 57.3), high = BERMS.map(b => b.high / (b.wide ?? 1)).sort((a, b) => a - b);
  console.log(`${BERMS.length} berms, ${high[0].toFixed(1)}-${high[high.length - 1].toFixed(1)} m high, banked ${deg(0.5)} degrees where the bike rides (${deg(0.1)} to ${deg(0.9)} for eight in ten)`);
  // Gentle, not walls (Finn, 2026-12-22: "berms in general should just be like more chill"); that they hold the bike is under Cornering.
  expect(deg(0.5) >= 13 && deg(0.9) <= 25 && high[high.length - 1] <= 1, 'berms are not banked, or are too steep or tall');
}
// Cornering (Finn, 2026-12-22: "slam sideways on the stick and almost always kind of get around it"). Berms ridden as a player does,
// the stick thrown right over 2, 4 or 6 m after the berm starts and held until the bike points out of it, coasting and with the back wheel
// locked (tools/slam.mjs): nearly all are got round on the trail. On the flat, a held stick turns the bike round soon; one thrown side to side stays calm.
{
  const P = { createBike, stepBike }, curves = r => r.kink < 0.8;   // (a berm on a line that turns 46 degrees or more at one point is not counted)
  for (const [v, skid, need] of [[7, 0, 0.75], [10, 0, 0.75], [8, 1, 0.65]]) {
    const all = slamBerms(world, P, v, skid, 2).filter(curves), ok = all.filter(r => r.ok).length;
    if (all.length < 12) continue;
    console.log(`Berms with the stick slammed over at ${Math.round(v * 3.6)} km/h${skid ? ', skidding' : ''}: ${ok} of ${all.length} got round`);
    expect(ok >= all.length * need, `only ${ok} of ${all.length} berms can be got round with the stick slammed over at ${v} m/s${skid ? ', skidding' : ''}`);
  }
  // Come in light on the stick, or with none, a berm holds the bike too (Finn, 2026-12-22: it "launched me over the edge in a crazy sort of way").
  for (const stick of [0.3, 0]) {
    const all = lightBerms(world, P, 10, stick).filter(curves), thrown = all.filter(r => r.air > 0.4).length;
    if (all.length < 12) continue;
    console.log(`Berms at 36 km/h with ${stick ? 'a light touch on' : 'nothing on'} the stick: ${thrown} of ${all.length} throw the bike off the top`);
    expect(thrown <= all.length * 0.15, `${thrown} of ${all.length} berms throw a bike off their top at 36 km/h, stick ${stick}`);
  }
  // A hop onto a berm and nothing on the stick: the hold neither lets go and grabs again nor flickers (Finn, 2026-12-23: "you just like waddle side to side ... very quickly").
  {
    const all = calmBerms(world, P, 6), twitchy = all.filter(k => k >= 5).length;
    if (all.length) console.log(`Hopped onto a berm with nothing on the stick: ${twitchy} of ${all.length} rides twitch the bars five times or more in a second`);
    expect(twitchy <= Math.max(1, all.length * 0.05), `${twitchy} of ${all.length} rides hopped onto a berm twitch from side to side`);
  }
  // A little skid kicked out in a berm (Finn, the same day: "kick out a little skid ... and then proceed with the speed").
  {
    const all = skidBerms(world, P, 8).filter(curves), mid = k => all.map(r => r[k]).sort((x, y) => x - y)[all.length >> 1];
    if (all.length >= 12) {
      console.log(`A half-second skid in a berm at 29 km/h: kicks out ${mid('kick').toFixed(0)} degrees, back in line ${mid('back').toFixed(2)} s after, keeps ${Math.round(mid('keeps') * 100)}% of the speed`);
      expect(mid('keeps') > 0.85 && mid('kick') > 25 && mid('back') < 0.5, 'a little skid in a berm should kick the back out, come back in line and keep the speed');
    }
  }
  // Steering in one and out of one (Finn, 2026-12-25: "it's like hard to turn in the direction that you want to go"; in it "you should be able to steer up and down like a little bit ... but it should hold you").
  if (BERMS.filter(b => b.p.length >= 12).length >= 12) {
    const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], low = lineBerms(world, P, 8, 1), high = lineBerms(world, P, 8, -0.5), up = a => mid(a.filter(r => r.up !== null).map(r => r.up)), kept = a => a.filter(r => r.held).length / a.length;
    const tight = mid(leaveBerms(world, P, 8, 0.6, 1, 4)), away = mid(leaveBerms(world, P, 8, 1, -1, 4));
    console.log(`In a berm at 29 km/h the stick moves the bike ${(up(high) - up(low)).toFixed(1)} m up and down the bank, held on ${Math.round(100 * Math.min(kept(low), kept(high)))}% of them; leaving one, 0.6 s after the stick moves it has turned ${tight.toFixed(0)} degrees tighter or ${away.toFixed(0)} away`);
    expect(up(high) - up(low) > 0.8 && Math.min(kept(low), kept(high)) > 0.8, 'a berm does not let the bike be steered up and down it, or does not hold it');
    expect(tight > 20 && away > 15, 'leaving a berm the bike does not go where it is steered');
    // The feel card's berm dials (feel.js), at both ends: how far the stick moves you up and down, and how low a firmer hold keeps a bike with nothing on the stick.
    const { feelOf } = await import('./src/feel.js'), felt = feel => ({ stepBike, createBike: (...a) => Object.assign(createBike(...a), { feel: feelOf({ feel }) }) }), at = (feel, stick) => up(lineBerms(world, felt(feel), 8, stick));
    const roams = [0, 1.6].map(roam => at({ roam }, -0.5) - at({ roam }, 1)), holds = [0.5, 1.6].map(hold => at({ hold }, 0));
    console.log(`  feel card: up and down the berm ${roams[0].toFixed(1)} m at its least, ${roams[1].toFixed(1)} at its most; with nothing on the stick the least hold lets the bike ${holds[0].toFixed(1)} m up the bank, the most ${holds[1].toFixed(1)}`);
    expect(roams[0] < up(high) - up(low) && roams[1] > up(high) - up(low) && holds[1] < holds[0], 'a berm dial on the feel card does not do what it says');
  }
  // Linked banks (Finn, 2026-12-24, of the desert: "super like swoopy ... with the banking mechanics just absolutely perfectly dialed"): whole lines from end to end, no
  // brakes, eyes on the line or the stick right over in every bend: nobody comes off, stops, crashes or hits a thing, and the speed carries.
  const linked = PATHS.filter(p => p.name && BERMS.some(b => b.wide && p.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - b.p[0], p.pts[i + 1] - b.p[1]) < 1.5)));
  if (linked.length) {
    const rides = linked.flatMap(p => ['eyes', 'slam'].flatMap(hand => [5, 11].map(v => ({ ...flow(world, P, p.pts, v, hand), n: `${p.name} (${hand}, ${v} m/s)` })))), bad = rides.filter(r => r.end !== 'through' || r.hit > 1.5 || r.air > 0.6);
    console.log(`Linked banks: ${linked.map(p => p.name).join(', ')}: ${rides.length - bad.length} of ${rides.length} rides flow from top to bottom, ${(rides.reduce((a, r) => a + r.mean, 0) / rides.length * 2.237).toFixed(0)} mph on average, slowest ${(Math.min(...rides.map(r => r.least)) * 2.237).toFixed(0)}`);
    expect(!bad.length, `linked banks lose a rider: ${bad.map(r => `${r.n} ${r.end}, hit ${r.hit.toFixed(1)}, air ${r.air.toFixed(1)}`).join('; ')}`);
  }
  const w = flat('dirt'), b = createBike(0, 0, 0, w), c = createBike(0, 0, 0, w);
  b.vz = 8; c.vz = 7;
  let t90 = 0, rock = 0;
  run(b, { pedal: 0, brake: 0, steer: 1 }, 3, w, t => { if (!t90 && b.vz <= 0) t90 = t; });
  for (let t = 0; t < 3; t += DT) { stepBike(c, { pedal: 0, brake: 0, steer: Math.floor(t / 0.15) % 2 ? -1 : 1 }, DT, w); if (t > 1) rock = Math.max(rock, Math.abs(c.lean) * 57.3); }
  console.log(`A held stick at 29 km/h on dirt turns the bike 90 degrees in ${t90.toFixed(2)} s; thrown side to side every 0.15 s it rocks ${rock.toFixed(0)} degrees`);
  expect(t90 > 1 && t90 < 1.6 && rock < 10, 'a held stick does not turn the bike in time, or a flicked one is twitchy');
}
// Skinnies (Finn, 2026-12-19: "in the forest, add a few little like skinny sections"): on every map, in the trees by
// woodland trails. A bike rolled straight on from 6 m back at about 11 km/h rides up the ramp, along the whole deck and off the far
// end; one ridden at the side from the ground is stopped, not lifted on.
{
  let clean = 0, side = 0;
  for (const s of SKINNIES) {
    const sx = Math.sin(s.heading), cz = Math.cos(s.heading), b = createBike(s.a[0] - sx * 6, s.a[1] - cz * 6, s.heading, world);
    b.vx = sx * 3; b.vz = cz * 3;
    let most = 0, off = false;
    for (let t = 0; t < 12; t += DT) {
      stepBike(b, { pedal: kmh(b) < 11 ? 1 : 0, brake: 0, steer: 0 }, DT, world);
      const on = world.onSkinny(b.x, b.z);
      if (on && on.u > s.ramp && on.u < s.len - s.ramp) most = Math.max(most, on.u);
      const u = (b.x - s.a[0]) * sx + (b.z - s.a[1]) * cz;
      if (u > s.ramp && u < s.len - s.ramp && !on) off = true;
    }
    if (!off && most > s.len - s.ramp - 1) clean++;
    const mid = [s.a[0] + sx * s.len / 2, s.a[1] + cz * s.len / 2], w = createBike(mid[0] + cz * 3, mid[1] - sx * 3, s.heading - Math.PI / 2, world);
    run(w, { pedal: 1, brake: 0, steer: 0 }, 2, world);
    if (Math.abs((w.x - mid[0]) * cz - (w.z - mid[1]) * sx) > s.w / 2) side++;
  }
  console.log(`${SKINNIES.length} skinnies (${SKINNIES.filter(s => s.kind === 'log').length} logs, ${SKINNIES.filter(s => s.kind === 'ladder').length} ladders), ${Math.min(...SKINNIES.map(s => s.len)).toFixed(0)}-${Math.max(...SKINNIES.map(s => s.len)).toFixed(0)} m long, decks ${Math.min(...SKINNIES.map(s => s.H))}-${Math.max(...SKINNIES.map(s => s.H))} m up; ridden straight end to end: ${clean}; side ridden into and stopped: ${side}`);
  expect(SKINNIES.length >= 6 * SNUG && clean === SKINNIES.length && side === SKINNIES.length, 'skinnies missing, or one cannot be ridden along, or can be ridden onto from the side');
}
console.log(`${TREES.length} trees, ${BUILDINGS.length} buildings, ${WORKSHOPS.length} workshops (${WORKSHOPS.filter(w => w.hidden).map(w => `${w.name} near ${trailAt(w.x, w.z) || 'an unnamed trail'}`).join('; ')}), ${STASHES.length} stashes`);

// Collisions on the real map: ride straight at a tree and at the co-op wall at 6 m/s.
console.log('\nCollisions at 6 m/s (22 km/h), pedalling the whole time:');
const tree = TREES.find(([x, z]) => Math.abs(height(x, z + 10) - height(x, z)) < 2 && !TREES.some(([ox, oz]) => (ox !== x || oz !== z) && Math.abs(ox - x) < 2.5 && oz > z && oz < z + 12));   // a lone tree with a fairly level run at it
const crash = (label, x, z, gap, way = Math.PI) => {
  const b = createBike(x, z, way, world);
  b.vx = Math.sin(way) * 6; b.vz = Math.cos(way) * 6;
  let closest = Infinity;
  run(b, { pedal: 1, brake: 0, steer: 0 }, 4, world, () => { closest = Math.min(closest, gap(b)); });
  const stopped = kmh(b);
  let freed = 0;                             // a rider would try turning either way
  for (const steer of [1, -1]) {
    const c = { ...b };
    run(c, { pedal: 1, brake: 0, steer }, 3, world, () => { closest = Math.min(closest, gap(c)); freed = Math.max(freed, kmh(c)); });
  }
  console.log(`  ${label}: closest ${closest.toFixed(2)} m, speed after 4 s ${stopped.toFixed(1)} km/h, then steering away it reaches ${freed.toFixed(1)} km/h`);
  expect(closest > 0 && stopped < 0.5, `${label}: bike got through or kept moving`);
  expect(freed > 5, `${label}: bike stayed stuck when steering away`);
};
crash('tree trunk', tree[0], tree[1] + 10, b => Math.hypot(b.x - tree[0], b.z - tree[1]) - treeRadius(tree[2]));
const coop = BUILDINGS[0];
if (coop.city) { const [fx, fz] = coop.face, [dx, dz] = coop.door; const u = [0, 3, -3, 5, -5].find(u => [2, 3, 4, 5, 6, 7, 8, 9, 10].every(v => !world.blocked(dx + fx * v + fz * u, dz + fz * v - fx * u, 0.5))) ?? 0; crash('co-op wall', dx + fx * 10 + fz * u, dz + fz * 10 - fx * u, b => (b.x - dx) * fx + (b.z - dz) * fz, Math.atan2(-fx, -fz)); }   // the wall of a real house, straight on, past what stands by its door
else crash('co-op wall', coop.x, coop.z + coop.d / 2 + 10, b => b.z - (coop.z + coop.d / 2));

// Ragdoll crashes (a setting): physics.js says how hard the bike went into the trunk; a fast hit throws
// the rider, who tumbles and slides to a stop on the ground, outside the trunk, every bone its own length.
{
  const R = await import('./src/ragdoll.js'), { layout } = await import('./src/geometry.js'), { resolve, STOCK } = await import('./src/catalogue.js');
  // A lone tree well inside the map with a clear, dry, gentle run-in of 8 m from the north.
  const tree = TREES.find(([x, z, size]) => Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 40 && [1.2, 2, 3, 4, 5, 6, 7, 8].every(d => !blocked(x, z + treeRadius(size) + d) && surfaceAt(x, z + treeRadius(size) + d) !== 'water')
    && Math.abs(height(x, z + 8) - height(x, z)) < 0.8 && !TREES.some(o => (o[0] !== x || o[1] !== z) && Math.hypot(o[0] - x, o[1] - z) < 4));      // no neighbour to glance off
  const L = layout(resolve(STOCK)), trunk = treeRadius(tree[2]);
  const into = kph => {
    const b = createBike(tree[0], tree[1] + trunk + 2.5, Math.PI, world); b.vz = -kph / 3.6;
    let v0 = null;
    for (let t = 0; t < 3 && !v0; t += DT) { const was = [b.vx, b.vy, b.vz]; stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, world); if (b.hit) v0 = was; }
    return [b, v0];
  };
  const [slow] = into(12), [fast, v0] = into(30);
  const c = R.startCrash(fast, v0, L, 'hit', { n: fast.hitN, random: () => 0.5, world });
  let worst = 0, under = 0, inTree = 0, t = 0;
  for (let done = false; !done; t += DT) {
    done = R.stepCrash(c, DT, world);
    worst = Math.max(worst, R.strain(c));
    for (const pt of c.rider.pts) {
      under = Math.max(under, height(pt.p[0], pt.p[2]) - pt.p[1]);
      if (pt.p[1] - height(pt.p[0], pt.p[2]) < 3) inTree = Math.max(inTree, trunk + pt.r - 0.02 - Math.hypot(pt.p[0] - tree[0], pt.p[2] - tree[1]));
    }
  }
  const pelvis = R.joint(c, 'pelvis');
  console.log(`  ragdoll: into the trunk at 12 km/h ${slow.hit.toFixed(1)} m/s (no crash), at 30 km/h ${fast.hit.toFixed(1)} m/s (crash); the rider lies still after ${t.toFixed(1)} s, ${Math.hypot(pelvis[0] - tree[0], pelvis[2] - tree[1]).toFixed(1)} m from the trunk; bones stretch at most ${(worst * 100).toFixed(1)}%, ${(under * 100).toFixed(0)} cm under ground, ${(Math.max(0, inTree) * 100).toFixed(0)} cm into the trunk`);
  expect(!R.thrown(slow) && R.thrown(fast), 'a slow bump into a tree should not be a crash and a fast one should');
  expect(t < 4.6 && worst < 0.06 && under < 0.03 && inTree < 0.05, 'a ragdoll crash stretched the rider, sank into the ground or the trunk, or never came to rest');
  // A clipped tree is ridden off (Finn, 2026-12-26: "if you like just clip a tree a little bit, it should be fine"): on flat dirt at 25 and 47 km/h, the bike's middle
  // passing at each distance from the middle of a 30 cm trunk. And no landing throws the rider, however far down it was.
  const past = (v, off) => {
    const r = 0.3 + world.TRUNK_ROOM, w = { ...flat('dirt'), bikeBlocked: (x, z) => { const d = Math.hypot(x, z); return d < r && d > 0 ? [x / d, z / d, r - d, true] : null; } };
    const b = createBike(off, -4, 0, w); b.vz = v; let threw = false, kept = 0;
    for (let t = 0; t < 2.5; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, w); threw ||= R.thrown(b); if (!kept && b.z > 1.2) kept = Math.hypot(b.vx, b.vz) / v; }
    return { threw, kept };
  };
  const clips = [7, 13].flatMap(v => [0.5, 0.6, 0.7].map(off => past(v, off))), square = [0, 0.2, 0.35].map(off => past(13, off));
  const drop = createBike(0, -4, 0, flat('dirt')); let felt = 0, off = false;
  { const w = { ...flat('dirt'), height: (x, z) => z < 0 ? 12 : 0 }; drop.y = 12; drop.vz = 12; run(drop, { pedal: 0, brake: 0, steer: 0 }, 3, w, () => { felt = Math.max(felt, drop.impact); off ||= R.thrown(drop) || drop.looped > 0; }); }
  console.log(`  clipping a 30 cm trunk with the bike's middle 50, 60 and 70 cm off its own keeps ${clips.map(c => Math.round(c.kept * 100) + '%').join(', ')} of the speed (25 km/h, then 47); a 12 m drop lands at ${felt.toFixed(1)} m/s and is ridden out`);
  expect(clips.every(c => !c.threw && c.kept > 0.5) && square.every(c => c.threw) && felt > 12 && !off, 'a clipped tree or a big landing throws the rider, or a tree hit square on does not');
  // Every other kind of crash, on flat dirt from 30 km/h, comes to rest too.
  const w = flat('dirt'), kinds = ['over the bars!', 'looped out!', 'washed out!', 'landed sideways!'].map(kind => {
    const b = createBike(0, 0, 0, w); b.vz = 30 / 3.6; b.lean = 0.3;
    const k = R.startCrash(b, [0, 0, b.vz], L, kind, { random: () => 0.3 });
    let s = 0, low = 0;
    for (let done = false; !done; s += DT) { done = R.stepCrash(k, DT, w); for (const pt of [...k.rider.pts, ...k.bike.pts]) low = Math.min(low, pt.p[1]); }
    return [kind, s, low, R.strain(k)];
  });
  console.log(`  ragdoll on flat dirt from 30 km/h, seconds to lie still: ${kinds.map(([k, s]) => `${k.replace('!', '')} ${s.toFixed(1)}`).join(', ')}`);
  expect(kinds.every(([, s, low, st]) => s < 4.6 && low > -0.01 && st < 0.06), 'a ragdoll crash on the flat never came to rest, or sank, or stretched');
}

// Parts: every part must fit into a build, and every frame with every bar must give a sane bike.
const { PARTS, PRESETS, STOCK, SLOTS, options, normalise, resolve, withPart, title, unpack, gearing, why } = await import('./src/catalogue.js');
const STOCKED = normalise(STOCK);   // the stock bike with every place named, the front shifter that comes with its rear one too
const { layout } = await import('./src/geometry.js');
const { tuneFor, rideStats } = await import('./src/tune.js');
let builds = 0;
for (const slot in SLOTS) for (const part of PARTS[slot]) {
  if (part.base) continue;                 // a colourway rides as its part does (checked below)
  for (const frame of PARTS.frame) {
    const build = withPart(withPart(STOCK, 'frame', frame.id), slot, part.id);
    const L = layout(resolve(build)), nums = [...Object.values(tuneFor(build)).flat().filter(v => typeof v === 'number'), L.R, L.lean, ...L.front, ...L.hand, ...L.cluster, ...L.bar.line.flat()];
    expect(nums.every(Number.isFinite), `${title(part)} on ${title(frame)} gives a broken bike`);
    expect(L.saddle[1] > L.cluster[1] + 0.03, `${title(frame)}: saddle sits below the frame`);
    builds++;
  }
}
for (const frame of PARTS.frame) expect(options('tyres', normalise({ frame: frame.id })).length > 0, `no tyre fits ${title(frame)}`);
{ // Tyre clearance (Finn, 2026-12-20: a fat tyre drawn through an Appaloosa's fork crown and down tube): every tyre a frame
  // allows, on every rim width, clears the crown's underside and the down tube by 6 mm and the seat tube by 3, measured on the
  // drawn layout; every frame takes some tyre in its own size; and so do the framebuilder's frames in every size and head angle.
  const { CROWN, room, spread, stayLine, stayOut, stayHalf, STAY_R, BLADE_R } = await import('./src/geometry.js'), FB = await import('./src/framebuild.js');
  const P = p => [p[1], p[2]], off = (a, b, p) => {
    const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
    return Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1]);
  };
  const gaps = (frame, width) => {
    const L = layout({ frame, tyres: { width }, bars: PARTS.bars[0], stem: null }), k = frame.fat ?? 1, s = L.steerer;
    const crown = [L.headBot[1] + s[1] * CROWN, L.headBot[2] + s[2] * CROWN], dtTop = [L.headBot[1] - s[1] * 0.02, L.headBot[2] - s[2] * 0.02];
    if (L.cargo) {                          // the little wheel under a load bed: its own crown, and the bed's cross tubes over it instead of a down tube behind
      const { bot, bed } = L.cargo;
      return { crown: Math.hypot(bot[1] + s[1] * CROWN - L.front[1], bot[2] + s[2] * CROWN - L.front[2]) - L.Rf, down: bed.y - 0.032 - L.front[1] - L.Rf, seat: off(P(L.bb), P(L.cluster), P(L.rear)) - 0.016 * k - L.R };
    }
    return { crown: Math.hypot(crown[0] - L.front[1], crown[1] - L.front[2]) - L.R, down: off(dtTop, P(L.bb), P(L.front)) - 0.018 * k - L.R,
      seat: off(P(L.bb), P(L.cluster), P(L.rear)) - 0.016 * k - L.R };
  };
  // Sideways: the air between the tyre (its casing and 2 mm of knob) and the stays, as bikeMesh.js bends them, the fork's blades and the chain.
  const beside = (frame, width) => {
    const L = layout({ frame, tyres: { width }, bars: PARTS.bars[0], stem: null }), k = frame.fat ?? 1, s = spread(frame), w = width / 2000, c = L.R - w;
    const top = frame.triple ? L.cluster.map((x, i) => x + (L.headTop[i] - x) * 0.17) : L.cluster, far = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
    let air = s.blade - BLADE_R - w - 0.002;
    for (const [which, to, end] of [['chain', L.bb, s.shell - 0.014], ['seat', top, 0.02]]) {
      const len = far(to, L.rear), line = stayLine(frame, which, len, end);
      for (let d = 0; d <= Math.min(len, L.R + 0.02); d += 0.004) air = Math.min(air, Math.hypot(d - c, stayOut(line, d)) - w - 0.002 - (which === 'chain' ? stayHalf(frame, len - d) : STAY_R.seat * k));   // a chain stay is squeezed flat beside the tyre
    }
    // the chain runs from a ring no farther in than 45 mm to a cog no farther in than its place on the hub: 1x on plus and fat frames
    if (frame.fatTyres || frame.plus) air = Math.min(air, s.wide + 0.045 - 0.004 - (L.R - Math.abs(L.bb[2] - L.rear[2]) + 0.06 > 0 ? Math.sqrt(Math.max(0, w * w - (Math.hypot(L.bb[1] - L.rear[1], L.bb[2] - L.rear[2]) - 0.075 - c) ** 2)) : 0));
    return air;
  };
  const frames = [...PARTS.frame.filter(f => !f.custom)];
  const { tire: _, ...draft } = FB.DRAFT;       // the kinds older frames were drawn from, by a link
  for (const kind in FB.KINDS) for (const size in FB.SIZES) for (const head of ['slack', 'mid', 'steep'])
    frames.push({ ...FB.makeFrame({ ...draft, kind, size, head }), id: `fb-${kind}-${size}-${head}`, dropout: 'vertical' });
  // Drawn up by the widest tyre (Finn, 2026-12-22): whatever else is picked, it takes that tyre and nothing wider. These are in the catalogue while they are tried.
  const drawn = [];
  for (const tire in FB.TIRES) for (const size in FB.SIZES) for (const head in FB.OPTIONS.head) for (const stays in FB.OPTIONS.stays) for (const tubing of ['light', 'stout'])
    drawn.push(FB.makeFrame({ tire, size, head, stays, tubing }, { id: `own-tire-${tire}-${size}-${head}-${stays}-${tubing}` }));
  (await import('./src/catalogue.js')).addFrames(drawn);
  for (const f of drawn) {
    const w = f.wheel, { most, tire } = FB.TIRES[f.design.tire], sold = PARTS.tyres.filter(t => t.fit[w] && !t.base);
    const goes = t => PARTS.rims.some(r => { const b = { ...STOCK, frame: f.id, rims: r.id }; return !why('rims', r, b) && !why('tyres', t, b); });
    const [lets, not] = [sold.filter(t => t.fit[w][1] <= most && t.fit[w][1] > most - 12), sold.filter(t => t.fit[w][1] > most)];
    expect(lets.some(t => t.fit[w][1] === most) && lets.every(goes) && !not.some(goes), `${f.id} is drawn for ${tire}: refuses ${lets.filter(t => !goes(t)).map(title)}, takes ${not.filter(goes).map(title)}`);
    if (f.design.stays === 'short' && f.design.tubing === 'stout') frames.push(PARTS.frame.find(q => q.id === f.id));   // the tightest, to be measured too
  }
  const inners = [...new Set(PARTS.rims.map(r => r.inner))], catalogued = new Set(PARTS.frame);
  let tried = 0, worst = Infinity, tight = Infinity;
  for (const frame of frames) {
    const wheels = frame.wheel === '26' && !frame.fatTyres ? ['26', '650b'] : [frame.wheel];
    for (const wheel of wheels) {
      const rim = PARTS.rims.find(r => r.sizes.includes(wheel) && !r.fat) ?? PARTS.rims[0];
      const build = { ...STOCK, frame: frame.id, rims: rim.id, ...(wheel !== frame.wheel ? { wheel } : {}) };
      const ok = [];
      for (const t of PARTS.tyres) for (const inner of inners) {
        if (!(wheel in t.fit)) continue;
        const r = PARTS.rims.find(x => x.inner === inner && x.sizes.includes(wheel));
        if (!r) continue;
        const b = { ...build, rims: r.id }, width = t.fit[wheel][1] + 0.4 * (inner - 19);
        // why() finds a frame by id, so the framebuilder's drawings (not in the catalogue) go by room() and the fat tyre and rim rules
        if (catalogued.has(frame) ? why('tyres', t, b) || why('rims', r, b) : width > room(frame, wheel) || t.fit[wheel][1] > 65 || r.fat) continue;
        const g = gaps({ ...frame, wheel }, width);
        expect(g.crown >= 0.0059 && g.down >= 0.0059 && g.seat >= 0.0029,
          `${title(frame)} with the ${title(t)} (${width.toFixed(1)} mm on a ${inner} mm rim) clips: crown ${(g.crown * 1000).toFixed(1)}, down tube ${(g.down * 1000).toFixed(1)}, seat tube ${(g.seat * 1000).toFixed(1)} mm`);
        const air = beside({ ...frame, wheel }, width);
        expect(air >= 0, `${title(frame)} with the ${title(t)} (${width.toFixed(1)} mm) rubs a stay, a fork blade or the chain by ${(-air * 1000).toFixed(1)} mm`);
        worst = Math.min(worst, g.crown, g.down, g.seat); tight = Math.min(tight, air);
        ok.push(t.id); tried++;
      }
      if (wheel === frame.wheel) expect(ok.length > 0, `no tyre clears ${title(frame)}`);
    }
  }
  for (const f of drawn) PARTS.frame.splice(PARTS.frame.findIndex(q => q.id === f.id), 1);
  // Makers' figures (TAKES in catalogue.js): the frames sold for 2.8s take the Ranger 2.8 on a 25 mm rim, the others don't, and nothing goes past a figure.
  const ranger = (id, wheel) => !why('tyres', PARTS.tyres.find(t => t.id === 'wtb-ranger-28'), { ...STOCK, frame: id, rims: 'velocity-cliffhanger', ...(wheel ? { wheel } : {}) });
  for (const id of ['crust-noreaster', 'crust-evasion', 'crust-scapegoat', 'crust-wombat', 'crust-feral', 'stridsland-beachcomber', 'stridsland-barge']) expect(ranger(id), `the ${id} does not take a Ranger 2.8`);
  expect(ranger('crust-evasion', '650b') && !ranger('stridsland-beachcomber', '650b'), 'the Evasion takes 27.5 x 2.8, the Beachcomber only 27.5 x 2.6');
  for (const id of ['crust-romanceur', 'crust-bombora', 'crust-lightning-bolt', 'crust-malocchio', 'crust-dreamer']) expect(!ranger(id), `the ${id} takes a Ranger 2.8, which its maker does not allow`);
  console.log(`Tyre clearance: ${tried} frame, tyre and rim width pairs allowed, all clear (closest ${(worst * 1000).toFixed(1)} mm, beside the stays and blades ${(tight * 1000).toFixed(1)} mm past the knobs)`);
}
// Colourways: each is its part with only the id, colour (a tyre's tread and wall) and finish changed, rides the same, and is drawn by the same
// builder; stashes and shelves hold a part's colours no more often than a part in one colour.
{
  const { coloursOf, colourway } = await import('./src/catalogue.js');
  let ways = 0, families = 0;
  for (const slot in SLOTS) for (const part of PARTS[slot]) {
    if (!part.base) { if (part.finish) families++; continue; }
    ways++;
    const base = PARTS[slot].find(q => q.id === part.base), { id, color, tread, stripe, wall, accent, end, skin, finish, base: b, late, ...rest } = part, { id: i0, color: c0, tread: t0, stripe: st0, wall: w0, accent: a0, end: e0, skin: s0, finish: f0, late: l0, ...rest0 } = base;   // stripe: a tread's black middle; accent: a two-tone's second colour; end: a ferrule set's cable ends; skin: a housing's jacket; late: a colour added later
    expect(JSON.stringify(rest) === JSON.stringify(rest0) && (Number.isInteger(color) || ['tan', 'grey', 'black'].includes(wall)) && finish && finish !== f0, `${title(part)} differs from ${title(base)} in more than its colour`);
    expect(new Set(coloursOf(slot, part).map(q => q.id)).size === coloursOf(slot, part).length && colourway(slot, base.id, 3) === coloursOf(slot, base)[3 % coloursOf(slot, base).length].id, `${title(base)}'s colours are muddled`);
  }
  const s0 = withPart(STOCK, 'hubs', 'chris-king-classic'), s1 = withPart(STOCK, 'hubs', 'chris-king-classic-matte-mango');
  expect(JSON.stringify(rideStats(s0)) === JSON.stringify(rideStats(s1)), 'a hub rides differently in another colour');
  const stashed = world.STASHES.filter(s => s.slot).map(s => PARTS[s.slot].find(q => q.id === s.id));
  expect(stashed.every(Boolean), 'a stash holds a part that does not exist');
  expect(stashed.every(q => !q?.late), 'a stash holds a colour added later (late): the stashes must hold what they always held');
  console.log(`  colourways: ${families} parts in ${families + ways} colours; ${stashed.filter(q => q.finish).length} of ${stashed.length} stashed parts come in colours, ${stashed.filter(q => q.base).length} not in their first`);
  expect(families >= 15 && PARTS.brakeHousing === PARTS.shiftHousing, 'colourways missing, or the housing slots no longer share one list');
}
expect(JSON.stringify(normalise({ frame: 'nope', tyres: 'rene-herse-barlow-pass' })) === JSON.stringify(normalise(STOCK)), 'normalise does not repair a bad build');

// Drillium: parts drilled out for lightness. Each stays out of the old stashes, says what it saves, borrows its looks only
// from a part there is, and makes the bike lighter by just that much.
{
  const drilled = Object.entries(PARTS).flatMap(([slot, list]) => list.filter(p => p.drilled).map(p => [slot, p]));
  for (const [slot, p] of drilled) {
    expect(p.late && p.saves > 0 && p.saves <= 100, `${p.id}: a drilled part must be late and save up to 100 g`);
    expect(!p.looks || PARTS[slot].some(q => q.id === p.looks), `${p.id} looks like ${p.looks}, which is not a part`);
  }
  const cranks = PARTS.cranks.find(p => p.id === 'shimano-xt-m730-drilled-cranks'), light = tuneFor({ ...STOCK, cranks: cranks.id });
  const plain = tuneFor({ ...STOCK, cranks: cranks.looks });
  console.log(`Drillium: ${drilled.length} drilled parts in ${new Set(drilled.map(d => d[0])).size} slots; drilled XT cranks take ${((plain.mass - light.mass) * 90000).toFixed(0)} g off the bike.`);
  expect(drilled.length >= 18 && Math.abs((plain.mass - light.mass) * 90000 - cranks.saves) < 1e-6, 'drilled cranks should be lighter by what they save');
}

const row = (name, build) => {
  const r = rideStats(build), t = tuneFor(build);
  console.log(name.padEnd(34), r.road.toFixed(1).padStart(6), r.dirt.toFixed(1).padStart(6), r.mud.toFixed(1).padStart(6),
    (r.climb.toFixed(0) + '%').padStart(8), r.grip.toFixed(2).padStart(6), r.stop.toFixed(1).padStart(7), r.shift.toFixed(2).padStart(7), String(layout(resolve(build)).lean).padStart(6), String(r.comfort).padStart(8), String(r.carry).padStart(6));
  expect(Object.values(r).every(Number.isFinite), `${name}: ride stats are not numbers`);
};
console.log(`\n${builds} part-on-frame combinations checked. How builds ride (km/h flat out; climb is the steepest rideable dirt slope; grip is sideways g on dirt; stop is metres from 30 km/h; shift is seconds per rear shift; lean is the rider's back in degrees):`);
console.log('build'.padEnd(34), '  road   dirt    mud    climb   grip    stop  shift   lean  comfort  carry');
for (const name in PRESETS) row(name, PRESETS[name]);
const worn = { chain: 0.2, cassette: 0.2, rearMech: 0.2, brakes: 0.3, tyres: 0.4 }, wornStats = rideStats(STOCK, worn), fresh = rideStats(STOCK);
console.log(`Stock Karakoram, worn out (chain, cogs and derailleur 20%, brakes 30%, tyres 40%): road ${wornStats.road.toFixed(1)} km/h, stop ${wornStats.stop.toFixed(1)} m, shift ${wornStats.shift.toFixed(2)} s, squeal ${tuneFor(STOCK, worn).squeal}`);
expect(wornStats.road < fresh.road && wornStats.stop > fresh.stop && wornStats.shift > fresh.shift, 'worn parts do not ride worse');
{ // Tyre pressure: firm is quicker on pavement, soft quicker and grippier on dirt and comfier.
  const at = psi => ({ ...rideStats({ ...STOCK, fit: { psi } }), ...tuneFor({ ...STOCK, fit: { psi } }) }), soft = at(-10), mid = at(0), firm = at(10);
  const row = r => `road ${r.road.toFixed(1)} km/h, dirt ${r.dirt.toFixed(1)} km/h, grip ${r.grip.toFixed(2)} g, comfort ${r.comfort}, rim bottoms out landing at ${r.rimHit.toFixed(1)} m/s`;
  console.log(`Tyre pressure on the stock bike:\n  soft: ${row(soft)}\n  middle: ${row(mid)}\n  firm: ${row(firm)}`);
  expect(firm.road > soft.road && soft.dirt > firm.dirt && soft.grip > firm.grip && soft.comfort > firm.comfort && soft.rimHit < firm.rimHit, 'tyre pressure does not trade road speed against dirt grip and comfort');
}
{ // Saddle tilt and brake lever angle are looks only: kept within their limits, and the ride is the same.
  const set = { ...STOCK, fit: { tilt: 40, lever: -90 } }, f = normalise(set).fit, same = JSON.stringify(rideStats(set)) === JSON.stringify(rideStats(STOCK));
  expect(f.tilt === 15 && f.lever === -20 && same, `saddle tilt or lever angle not clamped (${f.tilt}, ${f.lever}) or changes the ride`);
}
console.log('Stock Karakoram with one part changed:');
for (const [slot, id] of [['tyres', 'rene-herse-rat-trap-pass'], ['tyres', 'schwalbe-big-apple'], ['bars', 'nitto-b353-bosco'], ['bars', 'nitto-noodle'], ['brakes', 'shimano-xtr-m950-v']]) {
  row('  ' + title(PARTS[slot].find(p => p.id === id)), withPart(STOCK, slot, id));
}
// A whole groupset on the stock bike, with a rear hub its cassette fits.
const hubFor = cassette => PARTS.hubs.find(h => PARTS.cassette.find(c => c.id === cassette).fits.some(b => h.body.includes(b))).id;
// A fixed-gear group goes on a track frame: there is no tensioning its chain in the stock bike's vertical dropouts.
const grouped = id => PARTS.cassette.find(c => c.id === unpack(id).cassette).kind === 'fixed'
  ? { ...STOCK, ...unpack(id), frame: 'surly-steamroller', hubs: hubFor(unpack(id).cassette), rims: 'velocity-deep-v', tyres: 'continental-gatorskin' }
  : { ...STOCK, ...unpack(id), hubs: hubFor(unpack(id).cassette), rims: 'mavic-m231', cold: { [STOCK.frame]: PARTS.hubs.find(h => h.id === hubFor(unpack(id).cassette)).width } };
for (const id of ['shimano-xtr-m952', 'shimano-xt-m730', 'suntour-xc-pro', 'shimano-deore-m6100', 'single-speed', 'track-fixed']) row('  ' + title(PARTS.drivetrain.find(p => p.id === id)) + ' group', grouped(id));

// Compatibility. Every part can go on some bike, every groupset works on its own, the rigs go
// together as written, and parts that fit but don't suit each other ride worse.
{
  for (const c of PARTS.cassette) expect(PARTS.hubs.some(h => c.fits.some(b => h.body.includes(b))), `no hub takes the ${title(c)}`);
  for (const h of PARTS.hubs) expect(PARTS.cassette.some(c => c.fits.some(b => h.body.includes(b))), `no cassette fits the ${title(h)}`);
  for (const slot of ['levers', 'shifters', 'frontShifter']) for (const bars of PARTS.bars) expect(options(slot, { ...STOCK, bars: bars.id }).length > 0, `no ${slot} fit the ${title(bars)}`);
  for (const g of PARTS.drivetrain) {
    for (const [slot, id] of Object.entries(g.parts)) expect(PARTS[slot].some(p => p.id === id), `${title(g)} lists an unknown ${slot}: ${id}`);
    // The 1992 XTR group was sold past its rear derailleur's 33T capacity: the chain sags in small-small.
    const notes = gearing(resolve(grouped(g.id))).notes.filter(n => !(g.id === 'shimano-xtr-m900' && n.startsWith('More slack')) && !n.startsWith('Fixed gear: no coasting'));
    expect(!notes.length, `${title(g)} doesn't work as a group: ${notes.join('; ')}`);
  }
  for (const name in PRESETS) {
    const rig = normalise(PRESETS[name]);
    for (const slot in PRESETS[name]) if (slot in SLOTS) expect(rig[slot] === PRESETS[name][slot], `${name}: the ${slot} doesn't go on`);
    for (const note of gearing(resolve(rig)).notes) console.log(`  ${name}: ${note}`);
  }
  const ride = (label, change) => {
    const build = { ...STOCK, ...change }, g = gearing(resolve(build)), r = rideStats(build);
    console.log(`  ${label.padEnd(44)} ${String(g.rings.length * g.cogs.length).padStart(2)} gears, shift ${r.shift.toFixed(2)} s, stop ${r.stop.toFixed(1)} m${g.notes.length ? ' · ' + g.notes.join('; ') : ''}`);
    return { ...r, gears: g.rings.length * g.cogs.length };
  };
  console.log('Mismatched parts on the stock bike (3 × 7, LX thumb shifters, cantilevers):');
  const base = ride('as it comes', {});
  const ninespeed = ride('XTR M952 Rapidfire (9-speed, no friction)', { shifters: 'shimano-xtr-m952-shifters' });
  const thumbs = ride('XT M730 thumbies (6-speed, friction mode)', { shifters: 'shimano-xt-m730-shifters' });
  const silver = ride('Silver2 friction shifters', { shifters: 'rivendell-silver2-thumb' });
  const sram = ride('SRAM ESP Grip Shift (1:1 pull)', { shifters: 'sram-esp-9-shifters' });
  const noFront = ride('front derailleur taken off', { frontMech: 'none' });
  const noRear = ride('rear derailleur taken off', { rearMech: 'none' });
  const ss = ride('single-speed chain', { chain: 'kmc-z1' });
  const shortRd = ride('MegaRange 14–34 on a 28-tooth derailleur', { hubs: 'shimano-deore-freewheel-hub', cassette: 'shimano-megarange-7', cold: { [STOCK.frame]: 126 } });
  const vShort = ride('V-brakes on the short-pull levers', { brakes: 'shimano-xtr-m950-v' });
  const vLong = ride('V-brakes with long-pull levers', { brakes: 'shimano-xtr-m950-v', levers: 'shimano-xtr-m950-levers' });
  expect(base.gears === 21 && ninespeed.shift > thumbs.shift && thumbs.shift > base.shift && silver.shift > base.shift && sram.shift > base.shift, 'mismatched shifters do not shift worse');
  expect(noFront.gears === 7 && noRear.gears === 1 && ss.shift > base.shift && shortRd.gears === 18, 'missing or mismatched drivetrain parts do not lose gears');
  const cues = ride('CUES on a double', { hubs: 'shimano-fh-m950', cranks: 'shimano-deore-m6000-2x-cranks', frontMech: 'shimano-deore-m6025-fd', rearMech: 'shimano-cues-u6000-rd',
    cassette: 'shimano-cues-lg400-11-50', chain: 'shimano-linkglide-chain', shifters: 'shimano-cues-u6000-shifter' });
  expect(cues.gears === 22, 'CUES shifters do not shift a double in front (Finn, 2026-12-23)');
  expect(vShort.stop > vLong.stop + 1, 'V-brakes on short-pull levers should stop worse');
  expect(why('cassette', PARTS.cassette.find(c => c.id === 'shimano-deore-m6100-10-51'), STOCK) && why('levers', PARTS.levers.find(l => l.id === 'tektro-rl340'), STOCK)
    && why('tyres', PARTS.tyres.find(t => t.id === 'rene-herse-barlow-pass'), STOCK), 'parts that cannot go on are not locked');
  // Front and rear shifters are parts of their own (Finn, 2026-12-23), and each says what it can't do.
  {
    const gears = change => { const g = gearing(resolve(normalise({ ...STOCKED, ...change }))); return { ...g, gears: g.rings.length * g.cogs.length }; }, says = (change, re) => gears(change).notes.some(n => re.test(n)), no = (slot, id, build) => why(slot, PARTS[slot].find(p => p.id === id), { ...STOCKED, ...build });
    const eleven = { hubs: 'shimano-fh-m950', cassette: 'shimano-xt-m8000-11-40', chain: 'kmc-x11', rearMech: 'shimano-xt-m8000-rd', shifters: 'shimano-xt-m8000-shifters' };
    const mixed = gears({ ...eleven, frontShifter: 'shimano-xt-m735-shifters-front' });
    expect(mixed.gears === 33 && !mixed.notes.some(n => /shifter|click/.test(n)), `an 11-speed rear shifter with a triple's front one: ${mixed.gears} gears, shift ${mixed.shift}, ${mixed.notes}`);
    expect(gears({ frontShifter: 'none' }).gears === 7 && gears({ shifters: 'none' }).gears === 3, 'a bike with one shifter taken off should lose only that end\'s gears');
    const lone = { cassette: 'single-cog-18', shifters: 'none', chain: 'kmc-z1' };
    expect(gears(lone).gears === 3 && gears({ ...lone, frontMech: 'shimano-deore-m6025-fd', cranks: 'shimano-deore-m6000-2x-cranks' }).gears === 2, `3x1 and 2x1 with a derailleur for the slack: ${gears(lone).gears}, ${gears(lone).notes}`);
    expect(gears({ ...lone, rearMech: 'surly-singleator' }).gears === 1 && gears({ ...lone, rearMech: 'paul-melvin' }).gears >= 2, 'a one-ring tensioner takes up a triple, or the Melvin none');
    expect(says({ ...eleven, shifters: 'shimano-deore-m6000-shifters' }, /10-speed|clicks between cogs/) && says({ ...eleven, rearMech: 'shimano-105-r7000-rd', shifters: 'shimano-xt-m8000-shifters' }, /./), 'the wrong clicks go unsaid');
    expect(says({ shifters: 'shimano-xt-m737-shifters' }, /nearly the same/) && gears({ shifters: 'shimano-xt-m737-shifters' }).shift < gears({ shifters: 'shimano-xt-m735-shifters' }).shift, '8-speed clicks on 7 cogs should nearly work');
    expect(no('cassette', 'shimano-105-r7000-11-30', { hubs: 'shimano-fh-m950' }) && !no('cassette', 'shimano-105-r7000-11-32', { hubs: 'shimano-fh-m950' }) && !no('cassette', 'shimano-105-r7000-11-30', { hubs: 'shimano-fh-cx75' }), 'road 11-speed cassettes and the hubs they go on');
    expect(no('rearMech', 'shimano-lx-m550-rd', { frame: 'surly-steamroller' }) && normalise({ ...STOCK, frame: 'surly-steamroller' }).rearMech === 'none', 'a track frame took a rear derailleur');
    const tubes = PARTS.shifters.filter(p => p.type === 'downtube'), alloy = PARTS.frame.find(f => f.metal === 'aluminium').id;
    expect(tubes.length >= 4 && tubes.every(p => !no('shifters', p.id, {}) && !no('shifters', p.id, { bars: 'nitto-noodle' }) && no('shifters', p.id, { frame: alloy }) && !no('frontShifter', `${p.id}-front`, {})), 'down tube shifters go on slim steel tubes, whatever the bars');
    expect(PARTS.shifters.every(p => p.id === 'none' || !p.front || PARTS.frontShifter.some(q => q.pair === p.id)), 'a pair of shifters has no front one');
    console.log(`  Shifters: ${PARTS.shifters.length - 1} rear, ${PARTS.frontShifter.length - 1} front, ${tubes.length} pairs on the down tube; 3 × 11 with a mixed pair ${mixed.gears} gears, 3 × 1 ${gears(lone).gears}.`);
  }
  const drops = withPart(STOCK, 'bars', 'nitto-noodle', (slot, id) => slot !== 'levers' || id === 'cane-creek-scr5');
  expect(drops.levers === 'cane-creek-scr5' && drops.shifters === 'rivendell-silver2-barend', 'drop bars should bring road levers (an owned pair first) and bar-end shifters');
}

// Wheels and cables. Rims fit the frame's wheel size and need a braking surface; a hub needs a rim
// with its drilling and must fit the frame's rear spacing; tyres suit a range of rim widths; shift
// housing is locked off the brakes; brake housing on the gears and gummed cables shift worse; a bent
// wheel rubs, a workshop-built wheel of better parts holds true longer; mud wears rims and cables.
{
  const { holesOf, tyreRange, wheelStrength, WHEEL } = await import('./src/catalogue.js');
  const { knock, wear } = await import('./src/economy.js');
  const part = (slot, id) => PARTS[slot].find(p => p.id === id);
  for (const frame of PARTS.frame) expect(options('rims', { frame: frame.id }).length > 0, `no rim fits ${title(frame)}`);
  for (const h of PARTS.hubs) expect(PARTS.rims.some(r => r.track !== false && holesOf(r, h)), `no rim is drilled for the ${title(h)}`);
  for (const r of PARTS.rims) if (r.track !== false) expect(PARTS.frame.some(f => r.sizes.includes(f.wheel)), `no frame takes the ${title(r)}`);
  for (const t of PARTS.tyres) for (const [wheel, [, w]] of Object.entries(t.fit))
    expect(PARTS.rims.some(r => (r.track !== false || w > 65) && r.sizes.includes(wheel) && w >= tyreRange(r.inner)[0] && w <= tyreRange(r.inner)[1]), `no rim takes the ${title(t)} in ${wheel}`);
  const locked = [
    ['rims', 'velocity-dyad', STOCK, 'a 700c rim on a 26" frame'],
    ['rims', 'stans-flow-mk3', STOCK, 'a disc-only rim'],
    ['hubs', 'white-industries-mi5', STOCK, 'a 28/32-hole hub on a 36-hole rim'],
    ['hubs', 'shimano-deore-freewheel-hub', STOCK, 'a 126 mm hub in a 135 mm frame'],
    ['hubs', 'shimano-fh-m730', { ...STOCK, frame: 'cannondale-m800-92' }, 'a 130 mm hub in a 135 mm aluminium frame'],
    ['tyres', 'surly-extraterrestrial', { ...STOCK, rims: 'mavic-m231' }, 'a 63 mm tyre on a 17 mm rim'],
    ['tyres', 'rene-herse-barlow-pass', { ...STOCK, frame: 'black-mountain-monstercross', rims: 'wtb-kom-light-i25' }, 'a 38 mm tyre on a 25 mm rim'],
    ['brakeHousing', 'shimano-sis-sp', STOCK, 'shift housing on the brakes'],
  ];
  for (const [slot, id, build, what] of locked) expect(why(slot, part(slot, id), build), `not locked: ${what}`);
  console.log('\nLocked, as they should be:\n' + locked.map(([slot, id, build, what]) => `  ${what}: ${why(slot, part(slot, id), build)}`).join('\n'));
  const sprung = gearing(resolve({ ...STOCK, hubs: 'shimano-fh-m730', cassette: 'shimano-uniglide-6-13-30' })).notes.find(n => n.includes('mm hub'));
  const coldSet = withPart({ ...STOCK, cold: { [STOCK.frame]: 126 } }, 'hubs', 'shimano-deore-freewheel-hub');
  console.log(`  a 130 mm hub in the 135 mm Karakoram goes in: "${sprung}"; cold-set to 126 mm, the frame takes the freewheel hub (${coldSet.hubs === 'shimano-deore-freewheel-hub' ? 'yes' : 'no'})`);
  expect(sprung && coldSet.hubs === 'shimano-deore-freewheel-hub', 'hub spacing: a 5 mm difference should go in with a note, and a cold-set frame should take the hub');
  // 650b conversions and the framebuilder (Finn, 2026-12-19): a 26" frame on 650b wheels takes tyres up to 43 mm; cantilevers
  // reach (a little weaker), V-brakes need the posts moved; brazed disc tabs let a rim-brake frame take discs.
  {
    const conv = normalise({ ...STOCK, wheel: '650b' }), cp = resolve(conv);
    const vOn = normalise({ ...conv, brakes: 'shimano-xtr-m950-v' }), vPosts = normalise({ ...conv, brakes: 'shimano-xtr-m950-v', mods: { [STOCK.frame]: { posts: true } } });
    const vBack = normalise({ ...vPosts, wheel: undefined }), disc = normalise({ ...STOCK, brakes: 'avid-bb7-mtb', mods: { [STOCK.frame]: { disc: true } } });
    const weak = gearing(cp).brake < gearing(resolve(STOCK)).brake;
    console.log(`  650b conversion of the Karakoram: ${cp.rims.brand} ${cp.rims.name}, ${cp.tyres.size}, ${cp.brakes.name}${weak ? ' (cantis set high: weaker)' : ''}; V-brakes ${vOn.brakes === 'shimano-xtr-m950-v' ? 'fit' : 'swapped out'}, with the posts moved ${vPosts.brakes === 'shimano-xtr-m950-v' ? 'fit' : 'swapped out'}, back on 26" ${vBack.brakes === 'shimano-xtr-m950-v' ? 'fit' : 'swapped out'}; brazed tabs take ${disc.brakes} with ${disc.hubs} and ${disc.rotors}`);
    expect(cp.frame.wheel === '650b' && cp.rims.sizes.includes('650b') && cp.tyres.fit['650b'] && cp.tyres.fit['650b'][1] <= 43, '650b conversion: 650b rim and a tyre that clears');
    expect(why('tyres', part('tyres', 'panaracer-gravelking-sk'), conv), '650b conversion: a 48 mm tyre should not clear a 26" frame');
    expect(weak && vOn.brakes !== 'shimano-xtr-m950-v' && vPosts.brakes === 'shimano-xtr-m950-v' && vBack.brakes !== 'shimano-xtr-m950-v', '650b conversion: brake reach rules');
    expect(disc.brakes === 'avid-bb7-mtb' && part('hubs', disc.hubs).disc && disc.rotors !== 'none', 'brazed disc tabs: disc brakes with a disc hub and rotor');
    expect(!normalise({ ...STOCK, frame: 'crust-romanceur', wheel: '650b' }).wheel && normalise({ ...STOCK, frame: 'surly-ogre', wheel: '650b' }).rims !== undefined, 'only 26" frames convert');
    expect(world.WORKSHOPS.filter(w => w.kind === 'frames').length === 1 && world.WORKSHOPS.at(-1).kind === 'frames', 'one framebuilder, last of the workshops');
  }
  const swap = withPart(STOCK, 'rims', 'ritchey-vantage-comp', (s, id) => s !== 'hubs' || id === 'shimano-fh-m950');
  expect(swap.rims === 'ritchey-vantage-comp' && holesOf(part('rims', swap.rims), part('hubs', swap.hubs)), 'a new rim should keep a hub it fits');

  const shiftOn = h => rideStats({ ...STOCK, shiftHousing: h }).shift;
  const sis = shiftOn('shimano-sis-sp'), coiled = shiftOn('shimano-brake-housing'), gore = shiftOn('gore-ride-on-shift');
  const stopOn = (h, c = {}) => rideStats({ ...STOCK, brakeHousing: h }, c).stop;
  console.log(`  rear shift: ${gore.toFixed(2)} s on Gore Ride-On, ${sis.toFixed(2)} s on SIS-SP, ${coiled.toFixed(2)} s through coiled brake housing; stop from 30: ${stopOn('jagwire-keb-red').toFixed(1)} m (Jagwire), ${stopOn('hardware-store').toFixed(1)} m (hardware store), ${stopOn('shimano-brake-housing', { brakeHousing: 0.2 }).toFixed(1)} m (gummed up)`);
  expect(gore < sis && sis < coiled && stopOn('hardware-store') > stopOn('jagwire-keb-red') && stopOn('shimano-brake-housing', { brakeHousing: 0.2 }) > stopOn('shimano-brake-housing'), 'cables do not change how the bike shifts and stops');

  const strong = wheelStrength(resolve({ ...STOCK, rims: 'bontrager-clyde', spokes: 'dt-swiss-competition' }));
  const weak = wheelStrength(resolve({ ...PRESETS['XTR race bike'], rims: 'ritchey-vantage-comp', spokes: 'zinc-plated', hubs: 'white-industries-mi5', cassette: 'shimano-hg-8-11-30' }));
  const drops = (strength, impact) => { const st = { true: 1 }; for (let i = 0; i < 10; i++) knock(st, impact, strength); return st.true; };
  const rubbing = tuneFor(STOCK, { true: 0.5 }), trueT = tuneFor(STOCK);
  console.log(`  wheel strength: stock ${wheelStrength(resolve(STOCK)).toFixed(2)}, Clyde rims on Competition spokes ${strong.toFixed(2)}, 32-hole Vantage Comp on zinc spokes with a radial front ${weak.toFixed(2)}`);
  console.log(`  ten 7 m/s landings leave the stock wheels ${Math.round(drops(1, 7) * 100)}% true, the strong ones ${Math.round(drops(strong, 7) * 100)}%, the weak ones ${Math.round(drops(weak, 7) * 100)}%; ten 4 m/s ones ${Math.round(drops(1, 4) * 100)}%`);
  console.log(`  wheels 50% true: road ${rideStats(STOCK, { true: 0.5 }).road.toFixed(1)} km/h (true ${rideStats(STOCK).road.toFixed(1)}), stop ${rideStats(STOCK, { true: 0.5 }).stop.toFixed(1)} m (${rideStats(STOCK).stop.toFixed(1)}), squeal ${rubbing.squeal}`);
  expect(strong > 1.2 && weak < 0.8 && drops(strong, 7) > drops(1, 7) && drops(1, 7) > drops(weak, 7) && drops(1, 4) === 1, 'wheels do not hold true by their parts');
  expect(rubbing.rub > 0 && rubbing.squeal && !trueT.squeal && rideStats(STOCK, { true: 0.5 }).road < rideStats(STOCK).road, 'a bent wheel does not rub');

  const fresh = () => ({ build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])), free: false, odo: 0, lubed: 0 });
  const dry = fresh(), muddy = fresh(), sealedMud = fresh();
  sealedMud.build.shiftHousing = 'gore-ride-on-shift'; sealedMud.owned.shiftHousing['gore-ride-on-shift'] = 1;
  for (const [st, surface] of [[dry, 'dirt'], [muddy, 'mud'], [sealedMud, 'mud']]) for (let i = 0; i < 100; i++) wear(st, 100, { surface, braking: 0.2 });
  const pc = (st, slot) => Math.round(st.owned[slot][st.build[slot]] * 100);
  console.log(`  10 km with the brakes on a fifth of the time: rims ${pc(dry, 'rims')}% after dirt, ${pc(muddy, 'rims')}% after mud; shift cable ${pc(dry, 'shiftHousing')}% after dirt, ${pc(muddy, 'shiftHousing')}% after mud, ${pc(sealedMud, 'shiftHousing')}% sealed in mud`);
  expect(pc(muddy, 'rims') < pc(dry, 'rims') && pc(muddy, 'shiftHousing') < pc(dry, 'shiftHousing') && pc(sealedMud, 'shiftHousing') > pc(muddy, 'shiftHousing'), 'mud does not wear rims and cables, or sealed cables wear as fast');
  expect(WHEEL.every(s => s in SLOTS), 'the wheel builder slots are not slots');
}

// Stems: a quill needs a threaded steerer of its own size, a threadless stem clamps round a threadless
// one (or a threaded one, on an adapter), and the bar must not be fatter than the clamp. A short stem
// pulls the bars back and quickens the steering.
{
  const part = (slot, id) => PARTS[slot].find(p => p.id === id);
  for (const frame of PARTS.frame) for (const bars of PARTS.bars) expect(options('stem', { ...STOCK, frame: frame.id, bars: bars.id }).length > 0, `no stem fits ${title(frame)} with the ${title(bars)}`);
  const locked = [
    ['kalloy-quill', { ...STOCK, frame: 'surly-karate-monkey' }, 'a quill stem on a threadless fork'],
    ['kalloy-quill-1', STOCK, 'a 1" quill in a 1⅛" steerer'],
    ['velo-orange-threadless-1', { ...STOCK, frame: 'surly-karate-monkey' }, 'a 1" threadless stem on a 1⅛" steerer'],
    ['kalloy-quill', { ...STOCK, bars: 'jones-h-bar' }, 'a 31.8 mm bar in a 25.4 mm stem'],
  ];
  for (const [id, build, what] of locked) expect(why('stem', part('stem', id), build), `not locked: ${what}`);
  console.log('\nStems locked, as they should be:\n' + locked.map(([id, build, what]) => `  ${what}: ${why('stem', part('stem', id), build)}`).join('\n'));
  const adapted = gearing(resolve({ ...STOCK, stem: 'thomson-elite-x4' })).notes.filter(n => /adapter|shim/.test(n));
  console.log(`  a 31.8 threadless stem on the Karakoram's threaded steerer with a 25.4 bar: ${adapted.join('; ')}`);
  expect(adapted.length === 2, 'a threadless stem on a quill adapter, with a shimmed bar, should say so');
  const short = { ...STOCK, frame: 'surly-karate-monkey', stem: 'thomson-elite-x4-short', bars: 'jones-h-bar' }, long = { ...short, stem: 'thomson-elite-x4' };
  const [s, l] = [short, long].map(b => ({ quick: tuneFor(b).quick, lean: layout(resolve(b)).lean, hand: layout(resolve(b)).hand[2] }));
  console.log(`  50 mm stem vs 90 mm on a Karate Monkey: steering ${s.quick.toFixed(2)} vs ${l.quick.toFixed(2)}, grips ${((l.hand - s.hand) * 1000).toFixed(0)} mm further back, back ${s.lean}° vs ${l.lean}° from upright`);
  expect(s.quick > l.quick && s.hand < l.hand - 0.03, 'stem length does not change the reach and steering');
  // A threadless stem's angles, and flipped or not (2026-12-22): each moves the grips; a quill has neither.
  for (const p of PARTS.stem) expect(p.kind === 'quill' ? !p.angles : p.angles?.includes(p.rise) && (p.rise === 0 || !p.angles.includes(0)), `${title(p)}: its angles are wrong`);
  const vo = { ...STOCK, frame: 'surly-karate-monkey', stem: 'velo-orange-threadless', bars: STOCK.bars }, up = (b, fit) => layout(resolve({ ...b, fit })).hand[1] * 1000;
  const h = [up(vo, { angle: 17 }), up(vo, {}), up(vo, { flip: 1 }), up(vo, { angle: 17, flip: 1 })];
  console.log(`  the Velo Orange threadless on a Karate Monkey, grips against its 6°: 17° ${(h[0] - h[1]).toFixed(0)} mm, 6° flipped ${(h[2] - h[1]).toFixed(0)}, 17° flipped ${(h[3] - h[1]).toFixed(0)}`);
  expect(h[0] > h[1] + 10 && h[1] > h[2] + 10 && h[2] > h[3] + 10, 'a stem\'s angle or flipping it does not move the grips');
  expect(up(STOCK, { angle: 17, flip: 1 }) === up(STOCK, {}), 'a quill stem was flipped');
  expect(up(vo, { angle: 25 }) === h[1], 'a stem took an angle it was not made in');
  // The quill adapter: needed for a threadless stem on a threaded steerer, of the steerer's size, and nowhere else. You have to have one.
  const { needs, normalise } = await import('./src/catalogue.js'), S = await import('./src/stand.js'), R = await import('./src/partsrun.js');
  const x4 = normalise({ ...STOCK, stem: 'thomson-elite-x4' }), ad = id => part('adapter', id);
  for (const frame of PARTS.frame) for (const stem of PARTS.stem) { const b = normalise({ ...STOCK, frame: frame.id, stem: stem.id }), on = frame.threaded && part('stem', b.stem).kind === 'threadless'; expect((b.adapter !== 'none') === on && !why('adapter', ad(b.adapter), b), `${title(frame)} with the ${title(stem)}: wrong adapter`); }
  for (const [id, b] of [['none', x4], ['velo-orange-stem-adapter', x4], ['origin8-adapter-118', STOCK], ['origin8-adapter-118', vo]]) expect(why('adapter', ad(id), b), `not locked: the ${id} adapter on a ${b.frame}`);
  expect(needs(STOCK, 'stem', 'thomson-elite-x4', (s, id) => s !== 'adapter' || id === 'none').join() === 'adapter' && !needs(STOCK, 'stem', 'thomson-elite-x4', () => true).length, 'a threadless stem should want an adapter you have');
  const old = { ...STOCK, frame: PARTS.frame.find(f => f.threaded && f.steerer === 1).id, stem: 'velo-orange-threadless' }, shims = a => gearing(resolve({ ...old, adapter: a })).notes.filter(n => /on a 1" steerer/.test(n)).length;
  expect(shims('origin8-adapter-1') === 1 && shims('velo-orange-stem-adapter') === 0, 'a 1⅛" stem wants a shim on a 1" adapter only');
  for (const kind of ['coop', 'shop']) { const sold = R.staples(WORKSHOPS.findIndex(w => w.kind === kind)).filter(o => o.slot === 'adapter').map(o => ad(o.id)); expect([1, 1.125].every(q => sold.some(p => p.quill === q)), `the ${kind} has no adapter for every steerer`); }
  const owned = Object.fromEntries(Object.keys(SLOTS).map(q => [q, { [STOCK[q]]: 1 }])); owned.stem['thomson-elite-x4'] = 1;
  const state = { build: normalise(STOCK), owned, off: ['stem'], garage: [], bin: {} };
  expect(/adapter/.test(S.fit(state, 'stem', 'thomson-elite-x4')), 'in the stand a threadless stem went on with no adapter');
  owned.adapter['profile-design-adapter'] = 1;
  expect(S.fit(state, 'stem', 'thomson-elite-x4') === '' && state.build.adapter === 'profile-design-adapter', 'in the stand the adapter you have was not used');
}
{ // Riding with friends (net.js): a rider's state goes over the wire and back within a centimetre; room codes read back
  // from a link; things dropped go to the first to ask for them and nobody else.
  const N = await import('./src/net.js');
  const b = createBike(world.SPAWN.x, world.SPAWN.z, world.SPAWN.heading, world, tuneFor(STOCK));
  for (let i = 0; i < 60; i++) stepBike(b, { pedal: 1, brake: 0, steer: i > 30 ? 0.5 : 0 }, 1 / 60, world);
  b.skid = true;
  const { b: o, foot } = N.unpack(JSON.parse(JSON.stringify(N.pack(b, { x: 1.234, z: 5.678, yaw: 0.5 }))));
  const close = ['x', 'y', 'z', 'heading', 'lean', 'steer', 'vx', 'vz'].every(k => Math.abs(o[k] - b[k]) < 0.01) && o.skid && o.grounded === !!b.grounded && Math.abs(foot.x - 1.23) < 0.01;
  const code = N.roomCode(), g = N.createGround(), it = g.drop({ slot: 'pedals', id: 'x' }, 'a');
  const first = g.grab(it.key), second = g.grab(it.key);
  console.log(`Riding with friends: ${N.pack(b).length} numbers a state, ${JSON.stringify(N.pack(b)).length} bytes; up to ${N.MAX} riders`);
  expect(close && N.fromLink('#ride=' + code) === code && !N.fromLink('#ride=hello') && first?.slot === 'pedals' && !second && !g.list().length,
    'riding with friends: a state should come back the same, a room code from its link, a dropped part go to one rider only');
}
{ // What friends see you do (showing.js, Finn 2026-12-26): a thing's looks go over the wire and back; what is named and seen is sent, and nothing
  // else; what has come is drawn part way between; and what isn't what it says it is goes no further.
  const W = await import('./src/showing.js'), THREE = await import('./vendor/three.module.js');
  const scene = new THREE.Scene(), hold = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.3), new THREE.MeshLambertMaterial({ color: 0xcc3311 }));
  hold.position.set(10, 2, -5); hold.scale.x = -1; box.position.x = 1; hold.add(box); scene.add(hold);
  const hid = new THREE.Mesh(box.geometry, box.material); hid.visible = false; scene.add(W.shown(hid), new THREE.Mesh(box.geometry, box.material));
  W.shown(box); const never = W.shown(new THREE.Mesh(box.geometry, box.material), { when: () => false }); scene.add(never); scene.updateMatrixWorld(true);
  const S = W.createShowing(scene), body = { eyes: true, at: [10, 0, -5], yaw: 0, pitch: 0 }, look = t => JSON.parse(JSON.stringify(S.look(t, { body, bike: Object.assign(new THREE.Group(), { visible: false }) })));
  const one = look(1000), bits = S.next(9), far = W.createProps(new THREE.Scene()); for (const p of bits) far.piece('a', p);
  const g = far.shapes.get(one.t?.[0][1]), B = g && new THREE.Box3().setFromBufferAttribute(g.attributes.position), c = g && new THREE.Color().fromBufferAttribute(g.attributes.color, 0);
  hold.position.x = 11; scene.updateMatrixWorld(true); const two = look(1100), T = W.createTrack(); T.push(one, 0); T.push(two, 100);
  const mid = T.at(50 + W.BEHIND), bytes = JSON.stringify(two).length;
  console.log(`What friends see you do: a box is ${bits.reduce((n, p) => n + p.d.length, 0)} characters once, then ${bytes} bytes a message, ${W.HZ} a second`);
  expect(one.t?.length === 1 && one.k === 0 && W.sane(one) && Math.abs(B.max.z - 0.15) < 0.001 && Math.abs(c.r - box.material.color.r) < 0.02 && !S.next(9).length, 'a thing in your hands should be sent once, and what is hidden or not named not at all');
  expect(Math.abs(mid.t[0][2] / 1000 - (one.t[0][2] + two.t[0][2]) / 2000) < 0.01 && T.at(5000) === null, 'half way between two messages it should be half way, and gone when nothing more comes');
  { const ride = (x, turn, more = {}) => ({ m: x, o: [0, 1, x * 10, 0, 0, turn, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, x, 7000, 3, 8, 0, 0, 0, 0], ...more }), T = W.createTrack(); T.push(ride(0, 3100), 0); T.push(ride(100, -3100), 100); const o = T.at(50 + W.BEHIND).o;
    expect(W.sane(ride(0, 0)) && !W.sane({ m: 1, o: [1, 2] }) && o[2] === 500 && Math.abs(Math.abs(o[5]) - 3142) < 3 && o[18] === 3, `a friend's horse, half way: ${o}`); }
  expect(![null, {}, { m: 1, b: [1] }, { m: 1, t: [[1, 2]] }, { m: 1, t: 'x' }, { m: 1, l: [[1, 2, null, 4, 5, 6, 7, 8]] }, { m: 'x' }].some(W.sane) && far.piece('a', { k: 'bad', i: 0, n: 1, d: '@@' }) === undefined && !far.shapes.has('bad'), 'a message that is not one was taken');
}
{ // Games with the friends on the ride (friendgames.js, Finn 2026-12-21: "play the games with friends"): the referee played through
  // each game, and a kendama go watched from another device lands just what the player's did.
  const F = await import('./src/friendgames.js'), KD = await import('./src/kendama.js');
  const holes = [[0, 60], [100, 40], [200, 80]].map(([x, z]) => ({ tee: [x, 0], basket: [x, z], par: 3 }));
  const table = names => { const said = []; let n = 0; const ref = F.createReferee({ tell: S => said.push(structuredClone(S)), name: id => names[id], riders: () => Object.keys(names).length, holes: () => holes, rand: F.seeded(++n) });
    return { ref, said, last: () => said.at(-1), hear: (id, m) => ref.hear(id, { id: ref.S?.id, seq: ref.S?.seq, ...m }) }; };
  const start = (t, m) => { t.hear('h', { a: 'open', ...m }); for (const id of ['b', 'c']) t.hear(id, { a: 'join' }); };
  const three = { h: 'Ann', b: '<b>Bo', c: 'Cy' };

  // Disc golf: out of turn is refused, farthest out goes next, honours, picked up, a player leaving in the middle.
  const d = table(three); start(d, { game: 'disc', course: 0, count: 3 });
  const S1 = d.last(), order = S1.phase === 'play' && S1.turn === 'h' && !d.hear('b', { a: 'in', n: 1 });
  d.hear('h', { a: 'lie', x: 0, z: 40, n: 1 }); d.hear('b', { a: 'lie', x: 0, z: 10, n: 1 }); d.hear('c', { a: 'lie', x: 0, z: 30, n: 1 });
  const far = d.last().turn === 'b';
  d.hear('b', { a: 'in', n: 2 });
  const then = d.last().turn === 'c';
  d.hear('c', { a: 'in', n: 2 }); d.hear('h', { a: 'in', n: 2 });
  const honours = d.last().hole === 1 && d.last().turn === 'h';
  d.hear('h', { a: 'in', n: 3 }); d.hear('b', { a: 'in', n: 1 }); d.hear('c', { a: 'lie', x: 100, z: 20, n: 7 });
  const upped = d.last().hole === 2 && d.last().turn === 'b' && d.last().score.c[1] === 7;
  d.hear('b', { a: 'leave' });
  const goesOn = d.last().turn === 'h' && d.last().players.length === 2;
  d.hear('h', { a: 'in', n: 3 }); d.hear('c', { a: 'in', n: 3 });
  expect(order && far && then && honours && upped && goesOn && d.last().phase === 'over' && d.last().winners.join() === 'h' && !d.ref.S && S1.players[1].name === 'bBo', 'disc golf with friends: turns, honours, pick-ups or the winner are wrong');
  // Nobody at the controls: turns go by, then they are out, and the game ends by itself.
  const z = table(three); start(z, { game: 'disc', course: 0, count: 3 });
  for (let i = 0; i < 1500 && z.ref.S; i++) z.ref.tick(1);
  expect(!z.ref.S && z.last().phase === 'over', 'a game with friends nobody plays never ends');
  const alone = table(three); alone.hear('h', { a: 'open', game: 'dama', word: 'KEN', at: [0, 0, 0] });
  for (let i = 0; i < 60; i++) alone.ref.tick(1);
  expect(alone.last().why === 'nobody', 'a game nobody joined should be called off');

  // Kendama, like HORSE: set, matched, missed, the last letter's second try, out, no line twice, the winner.
  const k = table(three); start(k, { game: 'dama', word: 'KEN', at: [0, 0, 0] });
  k.hear('h', { a: 'set', names: ['Big cup'] });
  k.hear('b', { a: 'made' }); k.hear('c', { a: 'miss' });
  const keeps = k.last().turn === 'h' && k.last().letters.c === 1 && !k.hear('h', { a: 'set', names: ['Big cup'] });
  k.hear('h', { a: 'set', names: ['Big cup', 'Small cup'] }); k.hear('b', { a: 'made' }); k.hear('c', { a: 'made' });
  const round = k.last().turn === 'b' && !k.last().set;
  k.hear('b', { a: 'miss' });
  const passed = k.last().turn === 'c';
  k.hear('c', { a: 'set', names: ['Spike'] });
  let turns = 0;
  while (k.ref.S && turns++ < 60) { const S = k.ref.S, id = S.turn; k.hear(id, S.set ? { a: id === 'c' ? 'made' : 'miss' } : id === 'c' ? { a: 'set', names: [`Line ${turns}`] } : { a: 'miss' }); }
  const twice = k.said.filter(S => S.did?.what === 'again').length === 2, outs = k.said.filter(S => S.did?.what === 'out').length;
  expect(keeps && round && passed && twice && outs >= 1 && k.last().winners.join() === 'c', 'kendama with friends: letters, the set going round, the second try or the winner are wrong');

  // Watched from another device: the player's frames, rounded and sent, with the same seed, land the same moves.
  const play = (kd, f) => kd.step(f[0] / 1e4, { x: f[2] / 20, y: f[3] / 20, toss: !!(f[1] & 1), flip: !!(f[1] & 2), alt: !!(f[1] & 4), inward: !!(f[1] & 16), stall: !!(f[1] & 32) });
  const mine = KD.createKendama({ rand: F.seeded(77) }), theirs = KD.createKendama({ rand: F.seeded(77) }), dice = F.seeded(5), frames = [], a = [], b = [];
  for (let i = 0, x = 0, y = 0, on = 0; i < 24000; i++) {
    if (i % 9 === 0) { on = (dice() < 0.3 ? 1 : 0) | (dice() < 0.06 ? 2 : 0) | (dice() < 0.12 ? 4 : 0) | (dice() < 0.15 ? 16 : 0) | (dice() < 0.06 ? 32 : 0); }
    if (i % 25 === 0) { x = Math.round((dice() * 2 - 1) * 20); y = Math.round((dice() * 2 - 1) * 20); if (dice() < 0.4) x = y = 0; }
    const f = [Math.round(140 + dice() * 60), on, x, y]; frames.push(f); a.push(...play(mine, f));
  }
  for (const f of JSON.parse(JSON.stringify(frames))) b.push(...play(theirs, f));
  const landed = a.filter(e => e.type === 'land').length;
  expect(landed > 20 && JSON.stringify(a) === JSON.stringify(b), 'a kendama go watched by a friend does not land what the player landed');
  // What a go comes to: a line put down is a set, a match is made on its last move, a wrong move or a drop is a miss.
  const J = (set, names, ev, used = []) => F.judgeLine({ set, used }, names, ev), land = { type: 'land' };
  expect(J(null, [], [{ type: 'lineEnd', clean: true, names: ['A', 'B'] }]).a === 'set' && J(null, [], [{ type: 'lineEnd', clean: true, names: ['A'] }], ['A']).used
    && J(['A', 'B'], ['A'], [land]).busy && J(['A', 'B'], ['A', 'B'], [land]).a === 'made' && J(['A', 'B'], ['A', 'C'], [land]).a === 'miss' && J(null, ['A'], [{ type: 'miss' }]).a === 'miss', 'a kendama line set or matched with friends is judged wrong');

  // Cans: the first stone in takes the can, they stand back up when all are down, nothing counts before the count or after time.
  const c = table(three), range = { cans: [[0, 1, 10], [1, 1, 14]] }; start(c, { game: 'cans', range, sling: 'fork' });
  const early = !c.hear('h', { a: 'hit', i: 0, wave: 0 });
  c.ref.tick(F.COUNT + 0.1);
  const took = c.hear('h', { a: 'hit', i: 0, wave: 0 }) && !c.hear('b', { a: 'hit', i: 0, wave: 0 }) && c.hear('b', { a: 'hit', i: 1, wave: 0 });
  c.ref.tick(F.RESTAND + 0.1);
  const again = c.last().wave === 1 && !c.hear('c', { a: 'hit', i: 0, wave: 0 }) && c.hear('b', { a: 'hit', i: 0, wave: 1 });
  c.ref.tick(F.ROUND + 1);
  expect(early && took && again && c.last().phase === 'over' && c.last().winners.join() === 'b', 'shooting cans with friends: whose can, standing them back up or the winner is wrong');
  console.log(`Games with friends: disc golf, kendama (${landed} landings watched the same, ${(JSON.stringify(frames).length / frames.length * 60 / 1024).toFixed(1)} KB a second) and cans played through by the referee`);
}
{ // Shared builds (share.js): every preset goes into a link and comes back the same; a broken code loads nothing.
  const S = await import('./src/share.js');
  const back = Object.entries(PRESETS).map(([n, b]) => [n, S.decode(S.fromHash('#bike=' + S.encode(b, n)))]);
  const same = back.filter(([n, d]) => d && d.name === n.slice(0, 40) && JSON.stringify(d.build) === JSON.stringify(normalise(PRESETS[n])));
  console.log(`Shared builds: ${same.length}/${back.length} presets back the same from a link, ${Math.max(...Object.values(PRESETS).map(b => S.encode(b).length))} characters at most`);
  expect(same.length === back.length && !S.decode('nonsense') && !S.decode(S.encode(STOCK).slice(0, 20)), 'a shared build link does not load back the same build, or a broken one loads');
}
{ // Each frame rides its own way (2026-12-19): flex, weight, manners at speed and climbing, and the test loop that compares two.
  const { testLoop, LOOP } = await import('./src/tune.js');
  const on = f => ({ ...STOCK, frame: f }), steel = on('gt-karakoram-92'), alu = on('klein-attitude-91'), riv = on('rivendell-atlantis');
  const [a, b, c] = [steel, alu, riv].map(x => testLoop(x)), [ts, ta] = [steel, alu].map(x => tuneFor(x));
  console.log(`Test loop, Karakoram / Klein Attitude / Atlantis: ` + LOOP.map(L => `${L.name.toLowerCase()} ${[a, b, c].map(r => r[L.id].t.toFixed(2)).join('/')} s`).join(', '));
  console.log(`  flex ${ts.flex.toFixed(2)} vs ${ta.flex.toFixed(2)}, frame ${ts.frameKg.toFixed(1)} vs ${ta.frameKg.toFixed(1)} kg, descent shake ${a.descent.shake.toFixed(2)} vs ${b.descent.shake.toFixed(2)}`);
  expect(ta.flex < ts.flex && ta.frameKg < ts.frameKg, 'an aluminium frame is not stiffer and lighter than steel');
  expect(b.sprint.t < a.sprint.t && b.climb.t < a.climb.t, 'a stiff, light frame does not sprint and climb quicker');
  expect(b.descent.shake > a.descent.shake, 'a stiff frame does not shake the rider more than springy steel');
  expect(c.flick.t < a.flick.t - 0.03, 'a quick-steering frame does not flick over sooner than a calm one');
  expect(LOOP.every(L => [a, b, c].every(r => r[L.id].t > 0.1 && r[L.id].t < 80)), 'a test loop section was not finished');
  expect(normalise(PRESETS['Freewheel klunker']).stem === 'tioga-t-bone' && normalise({ ...STOCK, frame: 'ross-mt-hood-85' }).stem === 'kalloy-quill-1', 'a 1" frame should get a 1" quill');
}
{ // Frame building at the framebuilder and paint jobs (Finn, 2026-12-20): each kind of frame drawn up there goes together
  // with the stock parts and rides the test loop; the choices change how it rides; a paint job is looks only.
  const FB = await import('./src/framebuild.js'), { testLoop } = await import('./src/tune.js'), C = await import('./src/catalogue.js');
  const made = [...Object.keys(FB.KINDS).map(kind => ({ kind })), ...Object.keys(FB.TIRES).map(tire => ({ tire }))].map((of, i) => FB.makeFrame({ ...of, size: ['S', 'M', 'L', 'XL'][i % 4], joins: ['tig', 'fillet', 'lugs', 'tig'][i % 4], mounts: ['rim', 'disc', 'both', 'rim'][i % 4] },
    { id: `own-check-${of.kind ?? of.tire}`, builder: 'Check Frameworks' }));
  const variants = [['steep', 'short', 'light'], ['slack', 'long', 'stout']].map(([head, stays, tubing]) => FB.makeFrame({ tire: '26x2.35', head, stays, tubing }, { id: `own-check-${head}`, builder: 'Check Frameworks' }));
  C.addFrames([...made, ...variants]);
  const rides = made.map(f => { const b = normalise({ ...STOCK, frame: f.id }); return [f, b, resolve(b), testLoop(b)]; });
  console.log('Frames built at the framebuilder: ' + rides.map(([f, b, p, L]) => `${f.name} ${f.size} (${p.tyres.size}, ${p.brakes.name}) loop ${Object.values(L).reduce((n, x) => n + x.t, 0).toFixed(1)} s`).join('; '));
  expect(rides.every(([f, b, p, L]) => b.frame === f.id && p.frame.custom && Object.values(L).every(x => x.t > 0.1 && x.t < 80)), 'a frame built at the framebuilder does not go together and ride the loop');
  const old = FB.makeFrame({ kind: 'niner' });    // a frame from before (its drawing goes in a link) comes out as it was
  expect(old.wheel === '700c' && old.chainstay === 0.44 && old.stack === 0.6 && !old.takes && old.design.kind === 'niner' && !('tire' in old.design), 'an older drawing no longer makes the same frame');
  expect(rides.every(([f, b, p]) => !why('brakes', p.brakes, b) && !why('tyres', p.tyres, b)), 'a built frame gets brakes or tyres that do not fit');
  const [quick, calm] = variants.map(f => [tuneFor({ ...STOCK, frame: f.id }), testLoop({ ...STOCK, frame: f.id })]);
  console.log(`  steep head, short stays, thin-wall: quick ${quick[0].quick.toFixed(2)}, flex ${quick[0].flex.toFixed(2)}, flick ${quick[1].flick.t.toFixed(2)} s; slack, long, oversize: quick ${calm[0].quick.toFixed(2)}, flex ${calm[0].flex.toFixed(2)}, flick ${calm[1].flick.t.toFixed(2)} s`);
  expect(quick[0].quick > calm[0].quick && quick[0].flex > calm[0].flex, 'the framebuilder\'s choices do not change how the frame rides');
  // Bent tubes and lug styles (Finn, 2026-12-22): looks only, for a few caps more; a drawing from before them comes out straight.
  const plain = FB.makeFrame({ joins: 'lugs' }), bent = FB.makeFrame({ joins: 'lugs', top: 'arch', down: 'arch', back: 'bow', fork: 'sweep', lugs: 'fancy' }), ride = f => (C.addFrames([f]), JSON.stringify([rideStats({ ...STOCK, frame: f.id }), tuneFor({ ...STOCK, frame: f.id })]));
  expect(ride(plain) === ride(bent), 'bent tubes or lugs change how a built frame rides');
  PARTS.frame.splice(PARTS.frame.findIndex(q => q.id === plain.id), 1);
  expect(FB.priceOf(plain.design) < FB.priceOf(bent.design) && FB.priceOf({ joins: 'tig' }) === FB.FRAME_PRICE && Object.keys(FB.OPTIONS).every(k => FB.LABELS[k] && FB.DRAFT[k] in FB.OPTIONS[k]), 'a bend or a lug has no price, name or plain choice');
  expect(['hump', 'swoop', 'step', 'arc', 'bow', 'sweptFork', 'straightFork'].every(k => !(k in FB.makeFrame({ kind: 'niner', top: 'nonsense' }).look)), 'a plain frame comes out bent');
  const job = { scheme: 'sweep', second: 'teal', accent: 'cream', decals: 'own', ink: 'black', text: 'Best <day> ever!' }, painted = normalise({ ...STOCK, coat: job });
  console.log(`  paint job kept as ${JSON.stringify(painted.coat)}`);
  expect(painted.coat?.scheme === 'sweep' && painted.coat.text === 'Best day ever!' && !normalise(STOCK).coat && !normalise({ ...STOCK, coat: C.COAT }).coat, 'a paint job is not kept, or not cleaned up');
  expect(JSON.stringify(rideStats(painted)) === JSON.stringify(rideStats(STOCK)), 'a paint job changes how the bike rides');
  for (const f of [...made, ...variants]) PARTS.frame.splice(PARTS.frame.indexOf(PARTS.frame.find(q => q.id === f.id)), 1);   // the rest of the checks see the catalogue's own frames
}

// Disc brakes, doubles and hardware (Finn, 2026-12-17: "Add disc brakes ... I want also like a 2x situation to
// be possible ... extractor caps and chainring bolts"). Disc brakes need disc mounts, a hub with a rotor mount and
// a rotor it takes; hydraulic ones need their own maker's levers; rim brakes need bosses. Every frame with every
// bar still makes a whole bike. A disc keeps its bite in the rain, a rim brake doesn't. Headsets match the
// steerer and crank caps the crank. A 2x group shifts both rings.
{
  const { createBike, stepBike } = await import('./src/physics.js');
  const { holesOf } = await import('./src/catalogue.js');
  const part = (slot, id) => PARTS[slot].find(p => p.id === id);
  for (const frame of PARTS.frame) for (const bars of PARTS.bars) {
    const b = normalise({ ...STOCK, frame: frame.id, bars: bars.id });
    for (const slot in SLOTS) expect(!why(slot, part(slot, b[slot]), b), `${title(frame)} with the ${title(bars)}: the ${slot} can't go on (${why(slot, part(slot, b[slot]), b)})`);
  }
  for (const frame of PARTS.frame) expect(options('brakes', { ...STOCK, frame: frame.id }).length > 0, `no brakes fit ${title(frame)}`);
  for (const r of PARTS.rims) expect(PARTS.hubs.some(h => h.disc && holesOf(r, h)), `no disc hub is drilled for the ${title(r)}`);
  const KM = 'surly-karate-monkey', disc = { ...STOCK, frame: KM, brakes: 'shimano-xt-m8000-disc', levers: 'shimano-xt-m8000-levers', hubs: 'hope-pro-4', rotors: 'avid-g2-cleansweep-160' };
  const locked = [
    ['brakes', 'avid-bb7-mtb', STOCK, 'a disc brake on a frame without disc mounts'],
    ['brakes', 'paul-neo-retro', { ...STOCK, frame: 'surly-krampus' }, 'a cantilever on a disc-only frame'],
    ['brakes', 'hope-tech-3-e4', { ...STOCK, frame: KM, bars: 'nitto-noodle' }, 'hydraulic brakes on drop bars'],
    ['levers', 'hayes-mag-levers', disc, 'Hayes levers on Shimano hydraulic brakes'],
    ['levers', 'shimano-xtr-m950-levers', disc, 'cable levers on hydraulic brakes'],
    ['hubs', 'chris-king-classic', disc, 'a hub with no rotor mount under disc brakes'],
    ['rotors', 'shimano-sm-rt64-160', disc, 'a Center Lock rotor on a 6-bolt hub'],
    ['rotors', 'avid-g2-cleansweep-160', STOCK, 'a rotor on a bike with cantilevers'],
    ['headset', 'cane-creek-40', STOCK, 'a threadless headset on a threaded steerer'],
    ['headset', 'tange-levin', STOCK, 'a 1" headset on a 1⅛" steerer'],
    ['crankCaps', 'shimano-dust-caps', { ...STOCK, cranks: 'shimano-xt-m8000-2x-cranks' }, 'square-taper dust caps on an external-bearing crank'],
  ];
  for (const [slot, id, build, what] of locked) expect(why(slot, part(slot, id), build), `not locked: ${what}`);
  console.log('\nDisc brakes and hardware locked, as they should be:\n' + locked.map(([slot, id, build, what]) => `  ${what}: ${why(slot, part(slot, id), build)}`).join('\n'));
  const onDisc = withPart({ ...STOCK, frame: KM }, 'brakes', 'hope-tech-3-e4');
  console.log(`  Hope Tech 3 brakes put on a Karate Monkey bring: ${['hubs', 'rotors', 'levers'].map(s => `${s} ${onDisc[s]}`).join(', ')}`);
  expect(part('hubs', onDisc.hubs).disc && onDisc.rotors !== 'none' && onDisc.levers === 'hope-tech-3-levers', 'disc brakes do not bring a disc hub, a rotor and their levers');
  const wetStop = build => {
    const road = flat('road'), b = createBike(0, 0, 0, road, tuneFor(build));
    b.wet = 1; b.vz = 30 / 3.6;
    while (b.vz > 0) stepBike(b, { pedal: 0, brake: 1, steer: 0 }, 1 / 60, road);
    return b.z;
  };
  const rimRig = { ...STOCK, frame: KM, brakes: 'shimano-xt-m739-v', levers: 'shimano-lx-m570-levers' }, rim = [rideStats(rimRig).stop, wetStop(rimRig)], dsc = [rideStats(disc).stop, wetStop(disc)];
  const big = rideStats({ ...disc, rotors: 'sram-centerline-203' }).stop;
  console.log(`  stop from 30 on a Karate Monkey, dry / soaked: XT V-brakes ${rim[0].toFixed(1)} / ${rim[1].toFixed(1)} m, XT M8000 discs ${dsc[0].toFixed(1)} / ${dsc[1].toFixed(1)} m (203 mm rotors ${big.toFixed(1)} m dry)`);
  expect(rim[1] - rim[0] > 2 * (dsc[1] - dsc[0]) && dsc[1] < rim[1], 'disc brakes should keep their bite in the wet and rim brakes lose it');
  const bent = tuneFor(disc, { true: 0.5 });
  expect(bent.rub === 0 && !bent.squeal, 'a wheel out of true should not rub a disc brake');
  const twoBy = gearing(resolve({ ...STOCK, ...unpack('shimano-xt-m8000-2x'), hubs: 'shimano-fh-m950' }));
  console.log(`  Deore XT M8000 2×11 on the stock bike: ${twoBy.rings.join('/')} × ${twoBy.cogs.length} cogs; on 3× thumb shifters: ${gearing(resolve({ ...STOCK, cranks: 'sugino-ox601d' })).rings.join('/')}`);
  expect(twoBy.rings.length === 2 && twoBy.cogs.length === 11 && !twoBy.notes.length, 'a 2x group does not shift both rings');
  // Chainrings (Finn, 2026-12-20): a ring swaps on when the bolt circle and arms match, and goes back to the crank's own when not.
  const rs7 = { ...STOCK, cranks: 'middleburn-rs7' }, nw = part('rings', 'stridsland-nw-104-32');
  expect(!why('rings', nw, rs7), `a Stridsland 104 ring should go on a Middleburn RS7 (${why('rings', nw, rs7)})`);
  expect(why('rings', nw, { ...STOCK, cranks: 'sugino-ox601d' }), 'a 104 ring should not go on a 110 crank');
  expect(resolve(normalise({ ...rs7, rings: nw.id })).cranks.rings.join() === '32', 'a swapped ring does not change the gearing');
  expect(normalise({ ...rs7, rings: nw.id, cranks: 'sugino-ox601d' }).rings === 'none', 'a ring that no longer fits should come off with a new crank');
  for (const r of PARTS.rings) if (r.id !== 'none' && !r.base) expect(PARTS.cranks.some(c => !why('rings', r, { ...STOCK, cranks: c.id })), `no crank takes the ${title(r)}`);
}

// Fit: the seatpost, stem spacers and bar roll move the saddle and the grips, and stay inside their limits.
{
  const { layout } = await import('./src/geometry.js');
  const { resolve, normalise, fitOf, FIT, SPACER_COLOURS } = await import('./src/catalogue.js');
  const at = fit => layout(resolve({ ...STOCK, fit })), base = at({}), up = at({ post: 40, stem: 60, bars: 30 }), wild = fitOf({ fit: { post: 999, stem: -999, bars: 'x' } });
  console.log(`\nFit: seatpost +40 mm lifts the saddle ${((up.saddle[1] - base.saddle[1]) * 1000).toFixed(0)} mm; stem +60 mm and bars rolled 30 degrees lift the grips ${((up.hand[1] - base.hand[1]) * 1000).toFixed(0)} mm and bring them back ${((base.hand[2] - up.hand[2]) * 1000).toFixed(0)} mm; rider's back ${base.lean} to ${up.lean} degrees.`);
  expect(up.saddle[1] > base.saddle[1] + 0.03 && up.hand[1] > base.hand[1] + 0.04 && wild.post === FIT.post[1] && wild.stem === FIT.stem[0] && wild.bars === 0, 'fit settings do not move the bike, or are not limited');
  // Headset spacers (2026-12-20): a threadless stem on a threadless fork stands on its spacer stack, which the stem height
  // sets (none at its lowest); quill stems have none. The stack sits on the headset's top cup and cover.
  {
    const { PRESETS } = await import('./src/catalogue.js'), { SPACERS_AT } = await import('./src/geometry.js');
    const rip = b => layout(resolve({ ...PRESETS['Modern 1×12 ripper'], ...b })), lo = rip({ fit: { stem: FIT.stem[0] } }), mid = rip({}), hi = rip({ fit: { stem: FIT.stem[1] } });
    console.log(`  headset spacers on a threadless stem: ${lo.spacers} to ${hi.spacers} mm (${mid.spacers} as set up); a quill stem: ${base.spacers}`);
    expect(SPACER_COLOURS.length === FIT.spacer[1] + 1, 'a spacer colour cannot be picked, or there is one too few');
    expect(lo.spacers === 0 && mid.spacers === SPACERS_AT && hi.spacers === SPACERS_AT + FIT.stem[1] && base.spacers === 0 && hi.hand[1] > lo.hand[1] + 0.05, 'headset spacers do not follow the stem height');
  }
  expect(JSON.stringify(normalise({ ...STOCK, fit: { post: 20 } }).fit) === JSON.stringify({ post: 20, stem: 0, bars: 0, tilt: 0, lever: 0, psi: 0, spacer: 0, slack: 0, straddle: 0, angle: 0, flip: 0 }), 'a build should keep its fit');
  // The seatpost goes up to +200 mm, and down only until it meets the frame: on every frame, the
  // lowest it goes leaves the saddle clear of the seat collar.
  const { lowestPost } = await import('./src/geometry.js');
  const high = at({ post: FIT.post[1] }), tall = PARTS.frame.reduce((a, b) => b.seatTube > a.seatTube ? b : a), short = PARTS.frame.reduce((a, b) => b.seatTube < a.seatTube ? b : a);
  for (const frame of PARTS.frame) {
    const L = layout(resolve({ ...withPart(STOCK, 'frame', frame.id), fit: { post: FIT.post[0] } }));
    expect(Math.hypot(L.saddle[1] - L.cluster[1], L.saddle[2] - L.cluster[2]) > 0.11, `${title(frame)}: a slammed seatpost sinks into the frame`);
  }
  console.log(`Seatpost: up to +${FIT.post[1]} mm lifts the saddle ${((high.saddle[1] - base.saddle[1]) * 1000).toFixed(0)} mm; down, it stops at ${lowestPost(short)} mm on the ${title(short)} and ${lowestPost(tall)} mm on the ${title(tall)}, where it meets the frame.`);
  expect(FIT.post[1] >= 200 && high.saddle[1] > base.saddle[1] + 0.18, 'the seatpost does not go up far enough');
}

// Backing up: from a standstill the stick pulled back (or a held brake) waddles the bike backwards.
{
  const world = flat('road'), stick = createBike(0, 0, 0, world), brake = createBike(0, 0, 0, world), rolling = createBike(0, 0, 0, world);
  rolling.vz = 4;
  for (let i = 0; i < 240; i++) { stepBike(stick, { pedal: 0, brake: 0, steer: 0, back: 1 }, 1 / 60, world); stepBike(brake, { pedal: 0, brake: 1, steer: 0 }, 1 / 60, world); stepBike(rolling, { pedal: 0, brake: 0, steer: 0, back: 1 }, 1 / 60, world); }
  console.log(`\nBacking up for 4 s: stick back ${(-stick.z).toFixed(1)} m (waddling: ${stick.backing}), brake held ${(-brake.z).toFixed(1)} m. At 14 km/h the stick pulled back does not reverse the bike: it rolled ${rolling.z.toFixed(1)} m on.`);
  expect(stick.z < -3 && stick.z > -4.2 && stick.backing && brake.z < -3 && rolling.z > 8 && !rolling.backing, 'backing up is wrong');
}

// Shops: every workshop has a shelf in its specialty, a free bin and jobs; wear and lube behave.
{
  const { shelf, freeBin, jobs, wear, price, tradeIn, RESTOCK, sells, lightRack, lightTier, LIGHT_TIERS, brakeRack } = await import('./src/economy.js');
  const save = () => ({ build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])), free: false, odo: 0, lubed: 0,
    parcels: [], bins: {}, bought: [], jobsDone: [], known: [0] });
  const state = save();
  let items = 0, posted = 0;
  WORKSHOPS.forEach((w, i) => {
    const sale = shelf(i, state), bin = freeBin(i, state), board = jobs(i, state);
    items += sale.length; posted += board.length;
    expect(sale.length >= 2 && sale.every(o => sells(i).includes(o.slot) && o.price > 0 && ALL[o.slot].some(q => q.id === o.id)), `${w.name} has a bad shelf`);
    expect(bin && ALL[bin.slot].some(q => q.id === bin.id), `${w.name} has no free bin`);
    for (let a = 0; a < 16; a++) for (const r of [6, 10, 14]) expect(surfaceAt(w.x + r * Math.sin(a * Math.PI / 8), w.z + r * Math.cos(a * Math.PI / 8)) !== 'water', `${w.name} is on the water's edge`);
    expect(board.every(j => j.to !== i && WORKSHOPS[j.to] && j.pay > 0 && j.size >= 1 && j.size <= 3), `${w.name} has a bad job`);
  });
  // Lights (Finn, 2026-12-18: "night mode also with flashlight on the bike. You can get different bike lights"): every
  // light is drawn with a lens and a beam, some workshop sells them, and five are lost in the woods on every map.
  {
    const lights = [...ALL.light, ...ALL.headlamp].filter(p => p.id !== 'none'), lost = STASHES.filter(s => s.slot === 'light' || s.slot === 'headlamp');
    const shops = WORKSHOPS.filter((w, i) => sells(i).includes('light')).map(w => w.name);
    console.log(`Lights: ${lights.length} (${lights.map(p => `${p.name} ${p.lumens} lm`).join(', ')}); on the shelf at ${shops.join(', ')}; ${lost.length} lost in the woods.`);
    // Finn, 2026-12-19: "most shops should sell lights ... certain shops should sell brighter lights": every workshop has a
    // rack of two, never brighter than its tier allows; over 12 restocks the co-op stays dim and the bike shop has the brightest.
    const fresh = { ...save(), owned: { ...save().owned, light: { none: 1 }, headlamp: { none: 1 } } }, brightest = {};
    WORKSHOPS.forEach((w, i) => {
      for (let r = 0; r < 12; r++) for (const o of lightRack(i, { ...fresh, odo: r * RESTOCK })) {
        const lm = ALL[o.slot].find(p => p.id === o.id).lumens;
        expect(lm <= LIGHT_TIERS[lightTier(i)] && o.price > 0, `${w.name} sells a light brighter than its tier`);
        brightest[w.name] = Math.max(brightest[w.name] ?? 0, lm);
      }
      expect(lightRack(i, fresh).length === (w.kind === 'frames' ? 0 : 2), `${w.name} has no lights on its rack`);   // the framebuilder sells none
    });
    WORKSHOPS.forEach((w, i) => {   // the bike shop's brake counter: two hydraulic disc brakes, each with levers of its own hose
      const rack = brakeRack(i, fresh), brakes = rack.filter(o => o.slot === 'brakes');
      expect(w.kind === 'shop' ? brakes.length === 2 && brakes.every(o => ALL.brakes.find(p => p.id === o.id).hydraulic) : !rack.length, `${w.name}'s brake counter is wrong`);
      for (const o of brakes) { const h = ALL.brakes.find(p => p.id === o.id).hose; expect(rack.some(l => l.slot === 'levers' && ALL.levers.find(p => p.id === l.id).hose === h), `${w.name} sells ${o.id} without its levers`); }
    });
    console.log(`Light racks (brightest over 12 restocks): ${Object.entries(brightest).map(([n, lm]) => `${n} ${lm}`).join(', ')}.`);
    expect(lights.every(p => p.lumens > 0 && p.beam > 0 && p.tint != null && ['bar', 'head', 'crown'].includes(p.mount) && ['battery', 'dynamo'].includes(p.power)), 'a light is missing its beam numbers');
    expect(shops.length > 0, 'no workshop sells lights');
    expect(lost.length === many(5), `only ${lost.length} lights could be hidden`);
    // Headlamps are worn, a slot of their own (Finn, 2026-12-20): a bike light and a headlamp at once, and an old build with a headlamp
    // as its light moves it over.
    const both = normalise({ ...STOCK, light: 'cateye-hl-500', headlamp: 'petzl-tikka' }), old = normalise({ ...STOCK, light: 'petzl-tikka' });
    expect(both.light === 'cateye-hl-500' && both.headlamp === 'petzl-tikka', 'a bike light and a headlamp should go on together');
    expect(old.headlamp === 'petzl-tikka' && old.light === 'none', 'an old build with a headlamp as its light should wear it');
    expect(ALL.light.every(p => p.mount !== 'head') && ALL.headlamp.every(p => p.id === 'none' || p.mount === 'head'), 'a headlamp in the bike lights');
  }
  // Plants (2026-12-18, "research local shrubs and plants"): looks only, so none may stand in water or on a path,
  // and every kind grows somewhere on every map.
  {
    const n = world.PLANT_KINDS.map((_, k) => world.PLANTS.filter(p => p[3] === k).length);
    console.log(`Plants: ${world.PLANTS.length} (${world.PLANT_KINDS.map((k, i) => `${k} ${n[i]}`).join(', ')}).`);
    expect(world.PLANTS.every(([x, z]) => ['grass', 'mud', 'rock'].includes(world.surfaceAt(x, z))), 'a plant grows in water or on a path');
    expect(n.every(c => c > 50 * SNUG), 'a kind of plant grows almost nowhere');
  }
  const later = { ...save(), odo: RESTOCK + 1 };
  expect(JSON.stringify(shelf(0, later)) !== JSON.stringify(shelf(0, state)) && JSON.stringify(shelf(0, state)) === JSON.stringify(shelf(0, save())), 'shelves should hold still, then change at a restock');
  const dry = save(), oiled = { ...save(), lubed: 1e9 }, muddy = save();
  wear(dry, 10000, { surface: 'dirt' }); wear(oiled, 10000, { surface: 'dirt' }); wear(muddy, 10000, { surface: 'mud' });
  const chain = s => Math.round(s.owned.chain[STOCK.chain] * 100);
  const stopper = save(); wear(stopper, 1000, { braking: 1 });
  console.log(`\nShops: ${WORKSHOPS.length} workshops, ${items} parts on their shelves, ${posted} delivery jobs posted. A new frame costs ${price('frame', 1)} caps and trades in for ${tradeIn('frame', 1)}; grips ${price('grips', 1)} and ${tradeIn('grips', 1)}.`);
  console.log(`Wear after 10 km: the chain is at ${chain(dry)}% dry, ${chain(oiled)}% lubed, ${chain(muddy)}% after 10 km of mud. 1 km of solid braking leaves the brakes at ${Math.round(stopper.owned.brakes[STOCK.brakes] * 100)}%.`);
  expect(chain(oiled) > chain(dry) && chain(dry) > chain(muddy) && dry.odo === 10000, 'wear and lube do not behave');
}

// Riding moves, on flat pavement with the neutral bike.
console.log('\nRiding moves on flat pavement:');
{
  const w = flat('road'), go = (extra = {}) => ({ pedal: 1, brake: 0, steer: 0, ...extra });
  const upTo = (kmhTarget, input, setup) => {            // seconds to reach a speed from rest
    const b = createBike(0, 0, 0, w); setup?.(b);
    let t = 0;
    while (kmh(b) < kmhTarget && t < 60) { stepBike(b, input, DT, w); t += DT; }
    return t;
  };
  const sit = upTo(25, go()), stand = upTo(25, go({ stand: 1 }));
  console.log(`  0-25 km/h: seated ${sit.toFixed(2)} s, standing ${stand.toFixed(2)} s`);
  expect(stand < sit, 'standing is not quicker off the line');

  const top = createBike(0, 0, 0, w); run(top, go({ shift: 1 }), 0.2, w);     // shift up to top gear by hand
  const inTop = upTo(25, go(), b => { b.auto = false; b.cog = 6; }), low = createBike(0, 0, 0, w);
  low.auto = false; run(low, go(), 20, w);
  console.log(`  gears by hand: 0-25 km/h stuck in top gear ${inTop.toFixed(2)} s (auto ${sit.toFixed(2)} s); lowest gear spins out at ${kmh(low).toFixed(1)} km/h`);
  expect(top.cog === 6 && !top.auto && inTop > sit * 1.1 && kmh(low) < 20, 'manual gears do not behave like gears');

  const hop = createBike(0, 0, 0, w); run(hop, go(), 4, w);
  let air = 0, peak = 0;
  stepBike(hop, go({ hop: 1, hopHeld: 1 }), DT, w);
  run(hop, go({ hopHeld: 1 }), 2, w, () => { if (!hop.grounded) { air += DT; peak = Math.max(peak, hop.y); } });
  console.log(`  bunny hop at ${kmh(hop).toFixed(0)} km/h: ${air.toFixed(2)} s in the air, ${peak.toFixed(2)} m high`);
  expect(air > 0.5 && peak > 0.4 && hop.grounded, 'bunny hop did not leave the ground and land');

  const jump = held => {                       // press hop, hold it for `held` seconds, and see how high it goes
    const b = createBike(0, 0, 0, w); run(b, go(), 3, w);
    stepBike(b, go({ hop: 1, hopHeld: 1 }), DT, w);
    const leftGroundAtOnce = b.vy > 3;
    let top = 0;
    run(b, go({ hopHeld: 1 }), held, w, () => { top = Math.max(top, b.y); });
    run(b, go(), 1.5, w, () => { top = Math.max(top, b.y); });
    return [top, leftGroundAtOnce];
  };
  console.log(`  hop: it leaves the ground on the press (${jump(1)[1] ? 'yes' : 'no'}); a tap goes ${jump(0.03)[0].toFixed(2)} m high, a held press ${jump(1)[0].toFixed(2)} m`);
  expect(jump(1)[1] && jump(1)[0] > jump(0.03)[0] * 1.5, 'the hop should be instant, and higher when held');
  const shiftTakes = pedal => {                // seconds for a rear shift to finish on the stock bike at 20 km/h
    const b = createBike(0, 0, 0, w, tuneFor(STOCK)); b.vz = 20 / 3.6; b.auto = false; b.cog = 3;
    stepBike(b, { pedal, brake: 0, steer: 0, shift: 1 }, DT, w);
    let t = 0;
    while (b.shifting > 0 && t < 5) { stepBike(b, { pedal, brake: 0, steer: 0 }, DT, w); t += DT; }
    return t;
  };
  const coast = createBike(0, 0, 0, w, tuneFor(STOCK)); coast.vz = 20 / 3.6; coast.auto = false; coast.cog = 3; coast.ring = 1;
  stepBike(coast, { pedal: 0, brake: 0, steer: 0, shift: 1 }, DT, w);
  stepBike(coast, { pedal: 0, brake: 0, steer: 0, shiftFront: -1 }, DT, w);
  run(coast, { pedal: 0, brake: 0, steer: 0 }, 1, w);
  const waited = coast.cog === 3 && coast.ring === 1;
  run(coast, { pedal: 1, brake: 0, steer: 0 }, 0.1, w);
  const stuck = createBike(0, 0, 0, flat('grass'), tuneFor(STOCK)); stuck.auto = false; stuck.ring = 2; stuck.cog = 6;   // stopped in top gear
  const hard = `${stuck.tune.rings[stuck.ring]}x${stuck.tune.cogs[stuck.cog]}`;
  run(stuck, go(), 4, flat('grass'));
  console.log(`  a rear shift on the stock bike takes ${shiftTakes(1).toFixed(2)} s while pedalling; clicked while coasting (one rear, one front) it ${waited ? 'waits' : 'does not wait'}, then lands on the next pedal stroke: ${coast.tune.rings[coast.ring]}x${coast.tune.cogs[coast.cog]}. Setting off stalled in ${hard}, the bike is in ${stuck.tune.rings[stuck.ring]}x${stuck.tune.cogs[stuck.cog]} after 4 s, at ${kmh(stuck).toFixed(0)} km/h`);
  expect(waited && coast.cog === 4 && coast.ring === 0 && coast.missed === 2 && stuck.cog < 6, 'a shift should wait for the cranks to turn, then happen; a stalled bike should shift down');
  const stopFrom30 = input => { const b = createBike(0, 0, 0, w); b.vz = 30 / 3.6; while (b.vz > 0.1) stepBike(b, input, DT, w); return b.z; };
  const sk = createBike(0, 0, 0, w); sk.vz = 30 / 3.6;
  let slide = 0;
  run(sk, { pedal: 0, brake: 0, steer: 1, skid: 1 }, 1, w, () => { slide = Math.max(slide, Math.abs(-sk.vx * Math.cos(sk.heading) + sk.vz * Math.sin(sk.heading))); });
  const seated = stopFrom30({ pedal: 0, brake: 0, steer: 0, skid: 1 }), standing = stopFrom30({ pedal: 0, brake: 0, steer: 0, skid: 1, stand: 1 });
  console.log(`  skid from 30 km/h: stops in ${seated.toFixed(1)} m seated, ${standing.toFixed(1)} m standing (brakes ${stopFrom30({ pedal: 0, brake: 1, steer: 0 }).toFixed(1)} m); skid-turning slides sideways at up to ${slide.toFixed(1)} m/s`);
  expect(slide > 1 && standing > seated * 1.3, 'a skid turn does not slide, or a standing skid is not longer');
  // Skids that bite by how they're ridden (2026-12-21): weight back (stick a little back, short of a manual) and kicked out sideways stop sooner.
  const weightBack = stopFrom30({ pedal: 0, brake: 0, steer: 0, skid: 1, lean: 0.45 });
  const kicked = (() => { const b = createBike(0, 0, 0, w); b.vz = 30 / 3.6; let d = 0, x = 0, z = 0; while (Math.hypot(b.vx, b.vz) > 0.1) { stepBike(b, { pedal: 0, brake: 0, steer: 1, skid: 1 }, DT, w); d += Math.hypot(b.x - x, b.z - z); x = b.x; z = b.z; } return d; })();
  console.log(`  skid from 30 km/h with the weight back: ${weightBack.toFixed(1)} m; kicked out sideways: ${kicked.toFixed(1)} m along the slide`);
  expect(weightBack < seated - 0.5 && kicked < seated - 1, 'a skid with the weight back or kicked out sideways should stop sooner than a straight one');
  // Off the trail in the woods (2026-12-21): leaf litter and hidden roots slow a bike at speed, a thin hard tyre most.
  {
    const woods = { ...flat('grass'), woodsAt: () => true }, top = (wd, T) => { const b = createBike(0, 0, 0, wd, T); run(b, { pedal: 1, brake: 0, steer: 0 }, 60, wd); return kmh(b); };
    const meadow = top(flat('grass')), floor = top(woods), thin = top(woods, { ...createBike(0, 0, 0, woods).tune, soft: 1.3 });
    console.log(`  flat out off the trail: ${meadow.toFixed(0)} km/h on open grass, ${floor.toFixed(0)} on the woods' floor (${thin.toFixed(0)} on thin hard tyres)`);
    expect(floor < meadow - 4 && floor > 12 && thin < floor, 'the woods floor should slow a bike, thin tyres most, but stay rideable');
  }
  // A skid turn is a drift: the back steps out as far as the hips kick it (about 37 degrees seated, 46 standing), not sideways, and the front still turns the bike.
  const drift = (steer, stand = 0) => {
    const d = createBike(0, 0, 0, w); d.vz = 25 / 3.6; let most = 0, way = 0;
    run(d, { pedal: 0, brake: 0, steer, skid: 1, stand }, 1.5, w, () => { const v = Math.hypot(d.vx, d.vz); if (v > 1) way = Math.abs(Math.atan2(d.vx, d.vz)) * 57.3; if (v > 1) most = Math.max(most, Math.abs(Math.atan2(-d.vx * Math.cos(d.heading) + d.vz * Math.sin(d.heading), d.vx * Math.sin(d.heading) + d.vz * Math.cos(d.heading)))); });
    return [most * 57.3, way];   // the way it was going while it still slid (it can stop inside 1.5 s)
  };
  const [seatedAngle, turned] = drift(1), [standAngle] = drift(1, 1), [straightAngle] = drift(0);
  console.log(`  skid turn from 25 km/h: the back steps out ${seatedAngle.toFixed(0)}° seated, ${standAngle.toFixed(0)}° standing, ${straightAngle.toFixed(0)}° skidding straight; the path turns ${turned.toFixed(0)}° before it stops or 1.5 s`);
  expect(seatedAngle > 28 && seatedAngle < 42 && standAngle > seatedAngle && standAngle < 52 && straightAngle < 2 && turned > 45, 'a skid turn should be a controlled drift, not a spin');
  // Kicked out and caught (Finn, 2026-12-19: "kick a skid out a little bit more... counter steer, but make it feel nice"): stick
  // centred, the slide holds a moment and drags in; countersteered, it comes in briskly without flipping far the other way;
  // brake let go crossed up, the back swings in line in about a quarter second instead of washing out.
  {
    const slip = d => Math.atan2(-d.vx * Math.cos(d.heading) + d.vz * Math.sin(d.heading), d.vx * Math.sin(d.heading) + d.vz * Math.cos(d.heading)) * 57.3;
    const kick = plan => { const d = createBike(0, 0, 0, w); d.vz = 25 / 3.6; let at = 0, past = 0, t = 0;
      for (; t < 1.6; t += DT) { stepBike(d, { pedal: 0, brake: 0, steer: 0, ...plan(t) }, DT, w); if (Math.abs(t - 1.05) < DT / 2) at = slip(d); if (t > 0.7) past = Math.max(past, slip(d)); }
      return [at, past, d.crash || '', kmh(d)]; };
    const [held] = kick(t => ({ skid: 1, steer: t > 0.2 && t < 0.7 ? 1 : 0 })), [caught, flipped] = kick(t => ({ skid: 1, steer: t > 0.2 && t < 0.7 ? 1 : t > 0.7 ? -0.6 : 0 }));
    const [inLine, , crash, after] = kick(t => ({ skid: t < 0.8 ? 1 : 0, steer: t > 0.2 && t < 0.8 ? 1 : 0, ...(t > 1.1 ? { pedal: 0 } : {}) }));
    console.log(`  kicked out to the left, 0.35 s after letting go of the stick it is still ${Math.abs(held).toFixed(0)}° out; countersteered, ${Math.abs(caught).toFixed(0)}° (and ${flipped.toFixed(0)}° the other way at most); brake let go crossed up: ${Math.abs(inLine).toFixed(0)}° out 0.25 s later${crash ? ', ' + crash : ''}, rolling on at ${after.toFixed(0)} km/h`);
    expect(Math.abs(held) > 15 && Math.abs(caught) < 8 && flipped < 12 && Math.abs(inLine) < 20 && !crash && after > 4, 'a skid should hold when let be, come in when countersteered, and straighten when the brake is let go');
  }
  // Pedalling does nothing while the rear wheel is locked: the skid is the same length and the cranks stay still.
  const pedalled = stopFrom30({ pedal: 1, brake: 0, steer: 0, skid: 1 }), still = createBike(0, 0, 0, w);
  still.vz = 30 / 3.6;
  const crank0 = still.crank;
  run(still, { pedal: 1, brake: 0, steer: 0, skid: 1 }, 0.5, w);
  console.log(`  skidding with the pedal held: stops in ${pedalled.toFixed(1)} m, cranks turned ${(still.crank - crank0).toFixed(2)} rad, pedalling ${still.pedalling}`);
  run(still, { pedal: 1, brake: 0, steer: 0, skid: 1 }, 5, w);        // ...and once stopped it stays put, it does not back up
  const xOnly = createBike(0, 0, 0, w);
  run(xOnly, { pedal: 0, brake: 0, steer: 0, rear: 1 }, 2, w);        // rear brake alone at a standstill holds it still, a foot down, and is not a skid
  expect(Math.abs(pedalled - seated) < 0.05 && still.crank === crank0 && !still.pedalling && Math.hypot(still.vx, still.vz) < 0.01 && !still.backing, 'pedalling while skidding should do nothing');
  expect(!xOnly.backing && !xOnly.skid && xOnly.foot && Math.hypot(xOnly.x, xOnly.z) < 0.01, 'the rear brake held at a standstill should hold the bike, a foot down, not skid or back up');

  const wh = createBike(0, 0, 0, w); run(wh, go(), 3, w);
  run(wh, go({ wheelie: 1 }), 0.5, w);
  const lifted = wh.wheelie;
  run(wh, go({ wheelie: 1 }), 0.6, w);
  // Balancing: a simple rider who pedals when the front is low and dabs the rear brake when it is high.
  const bal = createBike(0, 0, 0, w); run(bal, go(), 3, w);
  let lowest = 9, highest = 0;
  for (let t = 0; t < 8; t += DT) {
    stepBike(bal, go({ lean: 1, pedal: bal.wheelie < 0.7 ? 1 : 0, rear: bal.wheelie > 0.85 ? 0.25 : 0 }), DT, w);
    if (t > 2) { lowest = Math.min(lowest, bal.wheelie); highest = Math.max(highest, bal.wheelie); }
  }
  console.log(`  wheelie balance: feathering pedal and rear brake holds the front between ${(lowest * 57.3).toFixed(0)}° and ${(highest * 57.3).toFixed(0)}° for 6 s (looped out: ${bal.looped > 0 ? 'yes' : 'no'})`);
  expect(lowest > 0.3 && highest < 1.25 && !bal.looped, 'a wheelie cannot be balanced');
  const rearOnly = stopFrom30({ pedal: 0, steer: 0, rear: 0.8 }), frontOnly = stopFrom30({ pedal: 0, steer: 0, front: 1 });
  console.log(`  brakes from 30 km/h: front alone ${frontOnly.toFixed(1)} m, rear alone (not locked) ${rearOnly.toFixed(1)} m`);
  // The lever bites early: half a pull is well over half the brake, and a quarter checks the speed.
  const halfFront = stopFrom30({ pedal: 0, steer: 0, front: 0.5 }), quarterFront = stopFrom30({ pedal: 0, steer: 0, front: 0.25 });
  console.log(`  front lever from 30 km/h: a quarter pull ${quarterFront.toFixed(1)} m, half ${halfFront.toFixed(1)} m, all of it ${frontOnly.toFixed(1)} m`);
  expect(halfFront < frontOnly * 1.75 && quarterFront < frontOnly * 3 && quarterFront > halfFront * 1.4, 'the front brake lever does not bite early and progressively');
  // Stopped in top gear with the gears shifted by hand, one sweep of the lever finds a gear that gets going.
  { const g = createBike(0, 0, 0, w); g.auto = false; g.cog = g.tune.cogs.length - 1; g.ring = g.tune.rings.length - 1; let t = 0;
    while (kmh(g) < 10 && t < 9) { stepBike(g, go(), DT, w); t += DT; }
    console.log(`  stopped in top gear, gears by hand: 10 km/h in ${t.toFixed(2)} s, after ${g.shifts} shift${g.shifts === 1 ? '' : 's'}`);
    expect(t < 1.25 && g.shifts <= 2 && !g.auto, 'a rider stopped in top gear is slow to get going'); }
  expect(rearOnly > frontOnly * 1.5, 'the rear brake should stop the bike more slowly than the front');
  console.log(`  wheelie: front is up ${(lifted * 57.3).toFixed(0)}° after holding 0.5 s; holding 1.1 s loops out (${wh.looped > 0 ? 'yes' : 'no'}), speed drops to ${kmh(wh).toFixed(0)} km/h`);
  expect(lifted > 0.25 && wh.looped > 0, 'wheelie did not lift and loop out');
}

// Off the bike: the disc golf course can be played in par or close to it by someone who picks the
// best of a spread of throws each time, and a stone from the range's mat can knock down every can.
{
  const { COURSES, RANGE } = await import('./src/venues.js'), RANGE_ = RANGE;
  const { launch, fly, step, passBy, basket } = await import('./src/throws.js');
  console.log(`\nOff the bike: disc golf, ${COURSES.length} course${COURSES.length > 1 ? 's' : ''}`);
  // Every course the map asks for is laid out, with at least three holes, and well apart from the others.
  expect(COURSES[0].holes.length >= 3 && COURSES.filter(c => !c.wild).length === 1 + world.COURSE_SPOTS.length, 'a disc golf course is missing or has fewer than three holes');
  const cleanAt = ([x, z]) => !blocked(x, z) && surfaceAt(x, z) !== 'water';
  for (const [ci, { name, holes: HOLES, par: COURSE_PAR }] of COURSES.entries()) {
  if (ci) {
    const others = COURSES.filter((_, k) => k !== ci).flatMap(c => c.holes.flatMap(h => [h.tee, h.basket]));
    expect(HOLES.every(h => others.every(o => Math.hypot(o[0] - h.basket[0], o[1] - h.basket[1]) > 25)), `the ${name} course runs into another`);
  }
  console.log(`  ${name || 'the course by town'}: ${HOLES.length} holes, par ${COURSE_PAR}`);
  let total = 0;
  HOLES.forEach((h, i) => {
    expect(cleanAt(h.tee) && cleanAt(h.basket), `disc golf hole ${i + 1}: tee or basket in a tree or the water`);
    let lie = h.tee, n = 0, done = false;
    while (!done && n < 6) {
      n++;
      const toward = Math.atan2(h.basket[0] - lie[0], h.basket[1] - lie[1]);
      let best = null;
      for (let dy = -0.3; dy <= 0.3; dy += 0.075) for (const pitch of [0, 0.1, 0.2, 0.3, 0.45]) for (let power = 0.04; power <= 1; power += 0.08) {
        const d = launch('disc', lie[0], height(...lie) + 1.25, lie[1], toward + dy, pitch, power);
        let inChains = false, was = [d.x, d.y, d.z], end;
        while (!(end = step(d, 1 / 60, world)) && !inChains) { if (!d.slide && basket(d, was, h.basket[0], height(...h.basket), h.basket[1]) === 'chains') inChains = true; was = [d.x, d.y, d.z]; }
        const left = inChains ? 0 : end === 'water' || end === 'gone' ? Infinity : Math.hypot(d.x - h.basket[0], d.z - h.basket[1]);
        if (!best || left < best[0]) best = [left, [d.x, d.z]];
      }
      if (best[0] === 0) done = true;
      else if (best[0] < 1.5) { n++; done = true; }    // tapped in
      else lie = best[1];
    }
    total += n;
    console.log(`    hole ${i + 1}: ${h.length.toFixed(0)} m, par ${h.par}, played in ${n}`);
    expect(done && n <= h.par + 1, `disc golf ${name} hole ${i + 1} cannot be played near par`);
  });
  console.log(`    a round by the best of 175 throws each time: ${total} (par ${COURSE_PAR})`);
  }
  expect(!!RANGE, 'no biathlon range on this map');
  const { KENDAMA, GEESE } = await import('./src/venues.js');
  console.log(`  kendama bench ${KENDAMA ? `${Math.round(Math.hypot(KENDAMA.x - SPAWN.x, KENDAMA.z - SPAWN.z))} m from the start` : 'missing'}; ${GEESE.length} flocks of geese`);
  expect(KENDAMA && cleanAt([KENDAMA.x, KENDAMA.z]) && GEESE.length >= 2, 'no kendama bench by the water, or too few geese');
  // Deer herds on dry meadow edges, and a cat by each building but the little sheds (outside it, on dry ground).
  const { DEER, CATS } = await import('./src/venues.js');
  console.log(`  ${DEER.length} herds of deer (${DEER.reduce((n, d) => n + d.size, 0)} deer), nearest ${Math.round(Math.min(...DEER.map(d => Math.hypot(d.x - SPAWN.x, d.z - SPAWN.z))))} m from the start; ${CATS.length} cats for ${BUILDINGS.length} buildings`);
  expect(DEER.length >= 4 * SNUG && DEER.every(d => cleanAt([d.x, d.z])), 'too few deer herds, or one in water or a tree');
  const homes = BUILDINGS.filter(b => !(b.h <= 3.2 && b.w * b.d < 30)).length;   // the little trailside sheds have none
  expect(CATS.length >= homes - 2 && CATS.every(c => cleanAt([c.x, c.z])), 'a building with no cat, or a cat inside something');
  // Out in the woods: lone holes (played above with the courses) and shooting stands, each with a part left at it.
  const { WILD_RANGES } = await import('./src/venues.js'), wildHoles = COURSES.filter(c => c.wild);
  console.log(`  in the woods: ${wildHoles.length} lone holes, ${WILD_RANGES.length} shooting stands, prizes ${[...wildHoles, ...WILD_RANGES].filter(w => w.prize).length}`);
  expect(wildHoles.length >= 4 * SNUG && WILD_RANGES.length >= 4 * SNUG && [...wildHoles, ...WILD_RANGES].every(w => w.prize && PARTS[w.prize.slot].some(q => q.id === w.prize.id)),
    'too few lone holes or shooting stands in the woods, or one with no part left at it');
  expect(new Set([...wildHoles, ...WILD_RANGES].map(w => w.key)).size === wildHoles.length + WILD_RANGES.length, 'two wild spots share a save key');
  // Cans set up anywhere off the bike (setUpCans): from most trail corners a layout fits, and a sample of them must be
  // shootable like the ranges are.
  const { setUpCans } = await import('./src/venues.js'), FREE = [];
  let tried = 0;
  for (const p of world.PATHS) for (let i = 0; i < p.pts.length - 2; i += 40) {
    tried++;
    const r = setUpCans(p.pts[i], p.pts[i + 1], Math.atan2(p.pts[i + 2] - p.pts[i], p.pts[i + 3] - p.pts[i + 1]));
    if (r) FREE.push(Object.assign(r, { name: `cans set up on ${p.name || 'a trail'}` }));
  }
  console.log(`  cans set up off the bike: room at ${FREE.length} of ${tried} trail corners (${(FREE.length / tried * 100).toFixed(0)}%)`);
  expect(FREE.length >= tried * 0.6, 'too few places to set up cans off the bike');
  for (const RANGE of [RANGE_, ...WILD_RANGES, ...FREE.filter((r, k) => k % Math.ceil(FREE.length / 8) === 0)].filter(Boolean)) {
    const ZERO = RANGE_ ? RANGE_.dist[0] : 10;
    const eye = [RANGE.mat[0], height(...RANGE.mat) + 1.55, RANGE.mat[1]];
    const { TARGETS } = await import('./src/venues.js'), hitR = i => TARGETS[RANGE.kind[i]].hit;
    const down = RANGE.cans.map((c, i) => {
      const yaw = Math.atan2(c[0] - eye[0], c[2] - eye[2]);
      for (let pitch = -0.25; pitch <= 0.25; pitch += 0.0025) {
        const s = launch('stone', ...eye, yaw, pitch, 1);
        let hit = false, a = [s.x, s.y, s.z];
        while (!step(s, 1 / 240, world) && !hit) { if (passBy(a, [s.x, s.y, s.z], c) < hitR(i)) hit = true; a = [s.x, s.y, s.z]; }
        if (hit) return pitch;
      }
      return null;
    });
    if (RANGE.wild || RANGE.free) console.log(`  ${RANGE.name}: targets at ${RANGE.dist.map((d, i) => `${d} m (${RANGE.kind[i]})`).join(', ')}, ${RANGE.free ? 'as many shots as you like' : `${RANGE.stones} stones`}`);
    else console.log(`  biathlon range by ${RANGE.trail}: targets at ${RANGE.dist.map((d, i) => `${d} m (${RANGE.kind[i]})`).join(', ')}, hit at full draw aiming ${down.map(p => p == null ? 'never' : (p * 57.3).toFixed(1) + '°').join(', ')} up; flag ${Math.hypot(RANGE.turn[0] - RANGE.mat[0], RANGE.turn[1] - RANGE.mat[1]).toFixed(0)} m away`);
    expect(down.every(p => p != null), `a target on ${RANGE.wild || RANGE.free ? RANGE.name : 'the biathlon range'} cannot be hit`);
    expect(RANGE.free || RANGE.dist[RANGE.dist.length - 1] >= RANGE.dist[0] * 2, 'the targets are not at a spread of distances');
    // Sighted in for the nearest target, with a holdover mark for each farther one: with every slingshot, a
    // full-draw stone with the right mark dead on each target hits it.
    const { sightIn, holdover } = await import('./src/throws.js'), { SLINGS } = await import('./src/gear.js');
    const dead = Object.values(SLINGS).map(g => RANGE.cans.filter((c, i) => {
      const flat = Math.hypot(c[0] - eye[0], c[2] - eye[2]), yaw = Math.atan2(c[0] - eye[0], c[2] - eye[2]);
      const pitch = Math.atan2(c[1] - eye[1], flat) + (RANGE.dist[i] !== ZERO ? holdover(g, ZERO, RANGE.dist[i]) : 0);
      const s = launch('stone', ...eye, yaw, sightIn(pitch, g, ZERO), 1, g);
      let a = [s.x, s.y, s.z], best = 9;
      while (!step(s, 1 / 240, world)) { best = Math.min(best, passBy(a, [s.x, s.y, s.z], c)); a = [s.x, s.y, s.z]; }
      return best < hitR(i) / 2;
    }).length);
    if (!RANGE.wild) console.log(`  the reticle's mark dead on each target at full draw: ${dead.join(', ')} of 5 hit, by slingshot`);
    expect(dead.every(n => n === RANGE.cans.length), `the slingshot is not sighted in on the targets at ${RANGE.wild || RANGE.free ? RANGE.name : 'the range'}`);
  }
  // Gear: each better disc flies farther than the last at full power on flat ground, and each better
  // slingshot drops less over the 18 m to the cans. Two lost discs lie on clear ground by the course.
  const { DISCS, SLINGS } = await import('./src/gear.js'), { LOST } = await import('./src/venues.js');
  {                                              // every disc and everything to shoot with is in one group of the inventory, and one only
    const G = await import('./src/gear.js'), arms = Object.keys({ ...SLINGS, ...G.RIFLES, ...G.SHOTGUNS });
    const lost = [...Object.keys(DISCS).filter(id => G.DISC_GROUPS.filter(([, has]) => has(id)).length !== 1), ...arms.filter(id => G.ARM_GROUPS.filter(([, has]) => has(id)).length !== 1)];
    const say = (groups, ids) => G.grouped(groups, ids).map(([n, l]) => `${l.length} ${n.toLowerCase()}`).join(', ');
    console.log(`Inventory groups: ${say(G.DISC_GROUPS, Object.keys(DISCS))}; ${say(G.ARM_GROUPS, arms)}.`);
    expect(!lost.length, `every disc and gun is in one inventory group (not: ${lost.join(', ')})`);
  }
  const flat = { height: () => 0, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e4 };
  // The discs found in the woods are sideways steps (a stable putter, an overstable mid, a glidy fairway), not
  // rungs on the ladder, so only the ladder must fly farther each time; slingshots are all one ladder.
  const far = Object.values(DISCS).filter(g => !g.found && !g.shop).map(g => { const p = launch('disc', 0, 1.25, 0, 0, 0.12, 1, g); fly(p, flat); return Math.hypot(p.x, p.z); });
  const drop = Object.values(SLINGS).filter(g => g.type === 'sling').map(g => { const p = launch('stone', 0, 1.5, 0, 0, 0, 1, g); let d = null; fly(p, flat, q => { if (d == null && q.z >= 18) d = 1.5 - q.y; }); return d; });
  const side = Object.values(DISCS).filter(g => g.found).map(g => { const p = launch('disc', 0, 1.25, 0, 0, 0.12, 1, g); fly(p, flat); return `${g.name} ${Math.hypot(p.x, p.z).toFixed(0)}`; });
  console.log(`  discs fly ${far.map(d => d.toFixed(0)).join(', ')} m (found ones: ${side.join(', ')} m); slingshots drop ${drop.map(d => (d * 100).toFixed(0)).join(', ')} cm at 18 m; ${LOST.length} lost discs by holes ${LOST.map(l => l.hole + 1).join(', ')}`);
  expect(far.every((d, i) => !i || d > far[i - 1]) && drop.every((d, i) => !i || d < drop[i - 1]), 'better gear does not do better');
  expect(LOST.length === 2 && LOST.every(l => cleanAt([l.x, l.z])), 'the lost discs are missing or not on clear ground');
  // BB guns: every one drops less over 18 m than the best slingshot, and a pump gun pumped three times drops more
  // than at ten (it is sighted in at ten, so a short-pumped shot hits low).
  const dropAt = (g, power = 1) => { const p = launch('stone', 0, 1.5, 0, 0, 0, power, g); let d = null; fly(p, flat, q => { if (d == null && q.z >= 18) d = 1.5 - q.y; }); return d; };
  const guns = Object.entries(SLINGS).filter(([, g]) => g.type !== 'sling' && g.type !== 'bow'), pump = guns.find(([, g]) => g.type === 'pump')[1];
  console.log(`  BB guns drop ${guns.map(([id, g]) => `${id} ${(dropAt(g) * 100).toFixed(0)}`).join(', ')} cm at 18 m; the pump gun at 3 pumps ${(dropAt(pump, 0.3) * 100).toFixed(0)} cm`);
  expect(guns.length >= 4 && guns.every(([, g]) => dropAt(g) < Math.min(...drop) && g.scatter > 0) && dropAt(pump, 0.3) > dropAt(pump) * 1.5, 'BB guns do not shoot flatter than a stone, or pumping does nothing');
  // Flight: the disc's numbers shape the flight. On flat calm ground at full power, hyzer finishes left of
  // flat and flat left of anhyzer (backhand); a forehand is the mirror; a headwind turns an understable disc
  // over more than still air; the overstable driver finishes left soft or hard, while the understable fairway
  // turns over when thrown hard and flies straight when soft. The basket catches a
  // slow putt in the middle and spits out a fast throw that clips the edge of the chains.
  const ends = (g, o, power = 1) => { const p = launch('disc', 0, 1.25, 0, 0, 0.12, power, g, o); fly(p, flat); return p.landed[0]; };   // where it comes down
  const [hy, fl, an] = [0.3, 0, -0.3].map(bank => ends(DISCS.destroyer, { bank }));
  const fh = ends(DISCS.destroyer, { bank: 0.3, hand: -1 });
  // Lining up round a tree (Finn, 2026-12-21): a backhand leaves the hand on your left and a forehand on your right (+x is left, facing
  // +z), a putt from the middle. A trunk just off the line blocks one hand and not the other, a disc passes a trunk it clears by
  // 10 cm, and the arm never reaches through one.
  {
    const { release, DISC_R } = await import('./src/throws.js');
    const trunk = (tx, tz, r) => ({ ...flat, blocked: (x, z, up, y, body = 0.55) => { const d = Math.hypot(x - tx, z - tz); return d < r + body ? [1, 0, r + body - d] : null; } });
    const hits = (w, hand, side = 0) => { const [x, z, up] = release(side, 0, 0, hand, false, w), p = launch('disc', x, up, z, 0, 0.12, 1, DISCS.aviar, { hand }); while (p.z < 10 && !p.hitTree && !step(p, 1 / 120, w)); return p.hitTree; };
    const [bx, , bu] = release(0, 0, 0, 1, false, flat), [fx, , fu] = release(0, 0, 0, -1, false, flat), [px] = release(0, 0, 0, 1, true, flat);
    expect(bx > 0.4 && fx < -0.4 && fu < bu && px === 0, 'backhand, forehand and putt do not leave the hand where they should');
    const left = trunk(0.5, 6, 0.2);
    expect(hits(left, 1) && !hits(left, -1) && !hits(left, 1, -0.6) && !hits(trunk(0.45 + 0.2 + DISC_R + 0.1, 6, 0.2), 1), 'changing hands or a step aside does not clear a trunk, or a disc hits one it clears');
    const by = trunk(0.45, 0.2, 0.15);
    expect(release(0, 0, 0, 1, false, by)[0] < 0.45 - 0.15 - DISC_R + 1e-6, 'the arm reaches through a trunk');
  }
  // A wall or a rail has a top (floors.js gives it, `low`): a disc goes over it, or hits it lower down; a bike is stopped whatever.
  {
    const { DISC_R } = await import('./src/throws.js'), x = world.HALF + 60, z = world.HALF + 60;
    world.addSolid(x, z, 1, 0, 6, 0.1, 1.15);
    expect(!world.blocked(x, z, 1.3, undefined, DISC_R) && world.blocked(x, z, 0.8, undefined, DISC_R) && world.blocked(x, z) && world.blocked(x, z, Infinity), 'a disc does not go over a low rail, or a bike goes through one');
    world.dropSolid(x, z);
  }
  const calm = ends(DISCS.leopard, {}), head = ends(DISCS.leopard, { wind: [0, -4] });
  const softD = ends(DISCS.destroyer, {}, 0.6), softL = ends(DISCS.leopard, {}, 0.6);
  console.log(`  Destroyer at full power finishes ${[hy, fl, an].map(x => `${Math.abs(x).toFixed(0)} m ${x >= 0 ? 'left' : 'right'}`).join(', ')} (hyzer, flat, anhyzer); forehand hyzer ${Math.abs(fh).toFixed(0)} m ${fh >= 0 ? 'left' : 'right'}; Leopard ${(-calm).toFixed(0)} m right in still air, ${(-head).toFixed(0)} m into a 4 m/s headwind; at 60% power Destroyer ${softD.toFixed(1)} m left, Leopard ${(-softL).toFixed(1)} m right`);
  expect(hy > fl && fl > an, 'hyzer, flat and anhyzer do not curve in order');
  expect(Math.abs(fh + hy) < 0.5, 'a forehand is not the mirror of a backhand');
  expect(head < calm, 'a headwind does not turn a disc over');
  expect(softD > 1 && fl > 1 && calm < -5 && Math.abs(softL) < 2, 'the overstable driver does not fade, or the understable one does not turn over only when thrown hard');
  // Each disc's flat full throw has the shape of its flight chart (2026-12-18, "refine disc golf more"): it slows
  // by about a third, so an understable fairway turns right and comes back (an S), a disc with no turn never goes
  // right, more fade hooks further left at the end (Zone past Aviar, Roc3 past Buzzz), and the Destroyer hooks hard.
  const shape = g => { const p = launch('disc', 0, 1.25, 0, 0, 0.12, 1, g); let right = 0, v0 = Math.hypot(p.vx, p.vz), v1 = v0; fly(p, flat, q => { right = Math.min(right, q.x); if (!q.landed) v1 = Math.hypot(q.vx, q.vz); }); return { right: -right, end: p.landed[0], slow: 1 - v1 / v0 }; };
  const S = Object.fromEntries(Object.keys(DISCS).map(k => [k, shape(DISCS[k])]));
  console.log(`  flight shapes (flat, full power, backhand): ${Object.entries(S).map(([k, s]) => `${DISCS[k].name.split(' ').pop()} ${s.right >= 0.5 ? `${s.right.toFixed(0)} m right then ` : ''}ends ${Math.abs(s.end).toFixed(1)} m ${s.end >= 0 ? 'left' : 'right'}`).join(', ')}; slows by ${Math.round(Math.min(...Object.values(S).map(s => s.slow)) * 100)}-${Math.round(Math.max(...Object.values(S).map(s => s.slow)) * 100)}%`);
  expect(S.leopard.right > 4 && S.leopard.end > -S.leopard.right + 0.5, 'the Leopard does not turn and come back');
  expect(['aviar', 'zone', 'roc3', 'destroyer'].every(k => S[k].right < 0.5 && S[k].end > 1), 'a disc with no turn goes right, or does not finish left');
  expect(S.zone.end > S.aviar.end && S.roc3.end > S.buzzz.end && S.destroyer.end > 10, 'more fade does not hook further');
  expect(Object.values(S).every(s => s.slow > 0.2), 'a disc does not slow down enough to fade');
  // On the ground (Finn, 2026-12-23: discs should bounce, "and sometimes like struggle to come to a stop on steep things. Not too crazy"): every
  // disc bounces, runs on a little on level grass, farther on rock and farther still down a steep hill, and always comes to rest.
  {
    const downhill = (fall, surf) => ({ ...flat, height: (x, z) => -z * fall, surfaceAt: () => surf });
    const lands = (w, power, bank = 0) => Object.values(DISCS).map(g => { const p = launch('disc', 0, 1.25, 0, 0, 0.12, power, g, { bank }); let down = 0; fly(p, w, q => { if (q.landed && !down) down = q.t; }, 1 / 240); return { on: Math.hypot(p.x - p.landed[0], p.z - p.landed[1]), rest: p.t - down, hits: p.hits, rolled: !!p.rolled, end: p.done }; });
    const mean = l => l.reduce((a, r) => a + r.on, 0) / l.length, most = (l, k) => Math.max(...l.map(r => r[k]));
    const level = lands(flat, 1), rock = lands(downhill(0, 'rock'), 1), hill = [0.4, 0.8].flatMap(f => [0.4, 1].flatMap(pw => [0, 0.5].flatMap(b => lands(downhill(f, 'grass'), pw, b)))), cliff = lands(downhill(1, 'rock'), 1);
    console.log(`  on the ground: level grass runs on ${mean(level).toFixed(1)} m (${most(level, 'on').toFixed(0)} at most), rock ${mean(rock).toFixed(1)}, steep grass ${mean(hill).toFixed(1)} (${most(hill, 'on').toFixed(0)}), a rock face ${mean(cliff).toFixed(0)} (${most(cliff, 'on').toFixed(0)}); still within ${Math.max(...[level, rock, hill, cliff].map(l => most(l, 'rest'))).toFixed(1)} s; ${hill.filter(r => r.rolled).length} of ${hill.length} roll on steep grass`);
    expect(level.every(r => r.hits > 1 && r.on > 1 && r.on < 10 && !r.rolled) && mean(rock) > mean(level) * 1.3 && rock.every(r => r.on < 20), 'a disc does not bounce on level ground, or runs on too far');
    expect(mean(hill) > mean(level) * 1.5 && hill.some(r => r.rolled) && !hill.every(r => r.rolled) && most(hill, 'on') < 45 && most(cliff, 'on') < 90, 'a disc down a steep hill does not run on, or runs away');
    expect([level, rock, hill, cliff].flat().every(r => r.end === 'ground' && r.rest < 9), 'a disc on the ground does not come to rest');
  }
  const at = (vx, vz, x, z, y = 1.05) => ({ x, y, z, vx, vy: 0, vz, bank: 0 });
  const putt = at(0, 5, 0, 0), wide = at(0, 20, 0.25, 0), clip = at(0, 11, 0.22, 0);
  const caught = [basket(putt, [0, 1.05, -0.04], 0, 0, 0), basket(wide, [0.25, 1.05, -0.1], 0, 0, 0), basket(clip, [0.22, 1.05, -0.05], 0, 0, 0)];
  console.log(`  basket: a 5 m/s putt in the middle ${caught[0]}, 20 m/s off-centre ${caught[1]}, 11 m/s clipping the edge ${caught[2]}`);
  expect(caught[0] === 'chains' && caught[1] === 'through' && caught[2] === 'spit', 'the basket does not catch and spit out as it should');
}

// Mini golf: this map's own course (golfcourses.js; Four Winds' four small ones too) is played here. The plot near town is clear
// of trees, water, paths and buildings; no shot from a tee leaves the felt, few random shots go in, and someone who picks the
// best of about 700 shots each time (judged by how far is left to roll round the rails to the cup) holes every hole within par.
// The four small plots are laid last of all, so they are checked after the railway.
const golfPlot = (site, G) => {
  let clear = true;
  site.course.holes.forEach((h, i) => {
    for (let u = h.min[0]; u <= h.max[0]; u += 0.5) for (let v = h.min[1]; v <= h.max[1]; v += 0.5) {
      const [x, z] = site.toWorld(i, u, v);
      if (!G.inside(h, u, v)) continue;
      const [d, path] = world.nearestPath(x, z);
      if (blocked(x, z) || !plain(surfaceAt(x, z)) || path && d < path.half) clear = false;
    }
  });
  return { clear, lift: Math.max(...site.holes.map(h => h.y - h.low)) };
};
{
  const { GOLF_SITES } = await import('./src/venues.js'), { GOLF_COURSES, CLASSIC } = await import('./src/golfcourses.js');
  const G = await import('./src/minigolf.js'), { perfect, spray, longestWait } = await import('./tools/golfplay.mjs');
  const site = GOLF_SITES[0], { clear, lift } = golfPlot(site, G);
  console.log(`\nMini golf: ${site.course.name}, ${Math.round(Math.hypot(site.x - SPAWN.x, site.z - SPAWN.z))} m from the start, decks up to ${lift.toFixed(2)} m above the ground`);
  expect(clear && lift < 1.5, 'the mini golf course sits on a tree, water, a path or a building, or too high off the ground');
  const here = Object.values(GOLF_COURSES).filter(c => c.id === MAP_ID || c.map === MAP_ID);
  expect(here[0]?.id === site.course.id, 'the map does not have its own mini golf course');
  for (const c of here) {
    let aces = 0, wet = 0, lost = 0, shots = 0, total = 0, wait = 0;
    const line = c.holes.map((h, i) => {
      const s = spray(h), { n, done } = perfect(h, h.par);
      aces += s.aces; wet += s.wet; lost += s.lost; shots += s.shots; total += n;
      const w = longestWait(h, 120);          // Finn, 2026-12-22: "Mini golf froze near the hole on hoodoo putt, hole 3"
      wait = Math.max(wait, w);
      expect(w < 4, `mini golf: a ball stands still ${w.toFixed(0)} s before it counts as at rest at ${c.name} hole ${i + 1} (${h.name})`);
      expect(done, `mini golf: ${c.name} hole ${i + 1} (${h.name}) cannot be holed within par`);
      return `${h.name} ${n} (par ${h.par})`;
    });
    console.log(`  ${c.name}, the best shot each time: ${line.join(', ')}; ${total} against par ${c.par}`);
    console.log(`    ${shots} shots from the tees: ${(aces / shots * 100).toFixed(1)}% go in, ${(wet / shots * 100).toFixed(0)}% in the water, ${lost} off the felt; the longest a ball stood still before the next shot ${wait.toFixed(1)} s`);
    expect(lost === 0, `a mini golf ball got off the felt at ${c.name}`);
    expect(aces / shots < 0.1, `too many random mini golf shots go in at ${c.name}`);
  }
  if (!process.env.MAP) {
    // A full meter leaves hard and the felt slows it (Finn, 2026-12-23: "harder shot and slower greens"): 24 m on flat felt in 6.7 s; the cup takes it at any speed.
    const flatH = { ...CLASSIC[0], hills: [], outline: [[-50, -50], [50, -50], [50, 50], [-50, 50]], cup: [99, 99] };
    const felt = o => G.prep({ ...flatH, ...o });
    const { ball: { v: full }, t: took } = G.play(felt({}), [0, 0], 0, 1);
    const drop = s => { const h = felt({ cup: [0, 0.3] }), b = G.ballAt(h, [0, 0]); b.state = 'roll'; b.vv = s; for (let k = 0; k < 400 && b.state === 'roll'; k++) G.roll(b, h, 1 / 120); return b.state; };
    console.log(`  a full meter rolls ${full.toFixed(1)} m on flat felt in ${took.toFixed(1)} s; over the cup at 1 m/s the ball is ${drop(1)}, flat out ${drop(G.MAX_SPEED)}`);
    expect(full > 23 && full < 25 && took > 6.2 && took < 7.2 && drop(1) === 'holed' && drop(G.MAX_SPEED) === 'holed', 'the mini golf ball rolls too far or too short, or the cup lets one go over it');
  }
}

// Dominoes at the café (BoneSim's rules): the table stands clear outside the café; games always end, no
// tile is lost or doubled, and Dot (playing out 50 random games per move, without seeing your hand) beats
// someone who lays a random legal tile well over half the time.
{
  const { TABLES } = await import('./src/venues.js');
  const D = await import('./src/dominoes.js');
  expect(TABLES.length === 1 + world.DOMINO_SPOTS.length, 'a dominoes table the map asks for is missing');
  let tilt = 0;
  for (const t of TABLES) {
    const seats = [-0.8, 0, 0.8].map(k => [t.x + Math.sin(t.facing) * k, t.z + Math.cos(t.facing) * k]);
    tilt = Math.max(tilt, ...seats.map(p => Math.abs(height(...p) - height(t.x, t.z))));
    expect(seats.every(([x, z]) => !blocked(x, z) && surfaceAt(x, z) !== 'water') && tilt < 0.15, `the dominoes table at ${t.name} or a chair is in a wall, a tree or the water, or on a slope`);
  }
  if (TABLES.length > 1) console.log(`\nDominoes tables: ${TABLES.map(t => `${t.rival} at ${t.name}`).join(', ')}`);
  let r = 0, n = 200, ok = true;
  const key = t => Math.min(...t) * 7 + Math.max(...t);
  for (let i = 0; i < n; i++) {
    const g = D.deal();
    for (let k = 0; k < 300 && !g.over; k++) {
      if (g.turn === 1) D.theirTurn(g, 50);
      else { const ms = D.moves(g.you, g.line); ms.length ? D.yourMove(g, ms[Math.floor(Math.random() * ms.length)]) : D.yourDraw(g); }
      for (let j = 1; j < g.line.length; j++) if (g.line[j - 1][1] !== g.line[j][0]) ok = false;
    }
    const all = new Set([...g.line, ...g.you, ...g.them, ...g.yard].map(key));
    if (!g.over || all.size !== 28 || g.line.length + g.you.length + g.them.length + g.yard.length !== 28) ok = false;
    if (g.winner === 'them') r++;
  }
  console.log(`\nDominoes: ${TABLES.length > 1 ? `${TABLES.length} tables, the worst` : 'table outside the café,'} ${tilt.toFixed(2)} m out of level; Dot beats random play in ${Math.round(r / n * 100)}% of ${n} games`);
  expect(ok, 'a dominoes game lost or doubled a tile, broke the line, or never ended');
  expect(r / n > 0.55, 'Dot should beat random play more often than not');
}

// Kendama, first person: a player who tosses and has the stick where it should be by the time the tama
// comes down lands every move, the named lines are called out, moshikame keeps going on presses made just
// before each landing, a kenflip and an earth turn land, a lighthouse stands by itself, every trick the panel calls out can be done as it says, and
// a turn left too late, a spike pulled with the tama swinging and an unfinished flip are missed.
if (!process.env.MAP) {
  const K = await import('./src/kendama.js');
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const k = K.createKendama({ rand }), events = [];
  const tick = input => { const ev = k.step(DT, { x: 0, y: 0, toss: false, flip: false, alt: false, ...input }); events.push(...ev); return ev; };
  const balance = () => ({ x: Math.sign(k.lean + 0.35 * k.leanV) * (Math.abs(k.lean + 0.35 * k.leanV) > 0.02 ? 1 : 0) });
  const wait = s => { for (let t = 0; t < s; t += DT) tick(balance()); };
  // The grip button: tapped while it hangs it goes to the next grip (ken, sara, tama); held on a cup or stall it puts it down.
  const putDown = () => { for (let t = 0; t < 0.55; t += DT) tick({ alt: true }); tick({}); };
  const nextGrip = () => { tick({ alt: true }); tick({}); };
  const hangIn = g => { if (!k.state.endsWith('_grip')) putDown(); wait(1.5); for (let i = 0; i < 3 && k.state !== g; i++) nextGrip(); wait(1.5); };
  const STICK = { n: [0, 0], l: [-1, 0], r: [1, 0], fwd: [0, 1], back: [0, -1] };
  const last = () => { const e = events.filter(e => e.type === 'land' || e.type === 'miss').at(-1); return e?.type === 'land' ? e.name : `missed (${e?.why})`; };
  // One move: toss (or kenflip) with the stick where it goes; `late` keeps the stick centred until that many seconds before the catch.
  function play(dir, { flip = false, late = null, flipIn = false } = {}) {
    const [x, y] = STICK[dir], n = events.length;
    tick({ toss: !flip, flip, x: late == null ? x : 0, y: late == null ? y : 0 });
    for (let i = 0; i < 400 && k.phase === 'fly'; i++) {
      const tLeft = k.timeLeft();
      const on = late == null || tLeft < late;
      tick({ x: on ? x : 0, y: on ? y : 0, flip: flipIn && i === 3 });
    }
    tick({ x, y });
    return events.length > n ? last() : 'nothing';
  }
  wait(4);
  const said = [], say = (what, got) => said.push(`${what}: ${got}`);
  say('big cup', play('n')); say('small cup', play('l')); say('spike', play('back'));
  putDown();
  const at0 = events.length;
  say('Around the World', [play('n'), play('l'), play('fwd'), play('back')].join(' › '));
  const atw = events.slice(at0).some(e => e.type === 'line' && e.id === 'world');
  putDown();
  // Moshikame on a rhythm: each toss pressed 0.1 s before the landing it follows, kept until it lands.
  const before = events.length;
  play('n');
  for (let i = 0; i < 12; i++) {
    const [x, y] = STICK[i % 2 ? 'n' : 'fwd'];
    if (i === 0) tick({ toss: true, x, y });
    let pressed = false;
    for (let j = 0; j < 400 && k.phase === 'fly'; j++) {
      const tLeft = k.timeLeft(), go = !pressed && i < 11 && tLeft < 0.1;
      pressed ||= go;
      tick({ x, y, toss: go });
    }
    if (i < 11) { tick({ x, y }); if (k.phase !== 'fly') break; }   // only the kept press can toss it again
  }
  const mosh = Math.max(...events.slice(before).filter(e => e.type === 'mosh').map(e => e.n), 0);
  while (k.phase === 'fly') tick({});
  hangIn('ken_grip');
  play('n'); play('l'); const japan = play('back'), aj = events.slice(-4).some(e => e.type === 'line' && e.id === 'japan');
  const earth = play('back');
  hangIn('ken_grip');
  const flip = play('n', { flip: true });
  const flip2 = play('n', { flip: true, flipIn: true });
  hangIn('tama_grip');
  const gripNow = k.state;
  play('fwd'); wait(2);
  const house = events.filter(e => e.type === 'land').at(-1)?.name;
  const fall = play('n');
  hangIn('tama_grip');
  const plane = play('back');
  hangIn('ken_grip');
  play('n');
  const tooLate = play('l', { late: 0.05 });
  wait(3); k.swing = 0.6; k.swingV = 0;
  const swung = play('back');
  wait(3); k.swing = 0; k.swingV = 0; play('n');
  // A second flip pressed too close to the catch cannot finish.
  tick({ flip: true }); for (let i = 0; i < 400 && k.phase === 'fly'; i++) { const tLeft = k.timeLeft(); tick({ flip: tLeft < 0.12 && k.flips === 1 && !k.f2 && (k.f2 = true) }); }
  const halfFlip = last();
  // Kenflip mashed in the air (Finn, 2026-12-20: "it can get stuck doing 10 flips like totally sideways"): three at most, and the ken is square after.
  wait(1); tick({ flip: true }); let mashMost = 0;
  for (let i = 0; i < 400 && k.phase === 'fly'; i++) { tick({ flip: i % 2 === 0 }); mashMost = Math.max(mashMost, k.flips + Math.ceil(k.flip - 1e-6)); }
  const mashed = last(), squareAfter = k.flip === 0;
  // Lunar: tama grip, the stick left alone pulls the ken up onto its big cup; it sits by itself, then tossed in onto the spike.
  wait(1); hangIn('tama_grip');
  play('n'); wait(2);
  const lunar = events.filter(e => e.type === 'land').at(-1)?.name, lunarIn = play('n');
  // Lunar flip: from lunar, the kenflip button flips the ken a turn back onto it.
  wait(1); let lunarFlip = 'nothing';
  if (k.state === 'planed') { hangIn('tama_grip'); play('n'); wait(2); }
  if (k.state === 'lunar_st') { play('n', { flip: true }); wait(1.2); lunarFlip = last(); }
  // Sara grip: the same map as ken grip, base cup with the stick forward, big cup centred.
  hangIn('sara_grip');
  const saraBase = play('fwd'), saraBig = play('n');
  // A juggle: tossed, the grip button and the grip button again (Finn, 2026-12-23: "juggle is kind of like triangle, triangle"); then swap to the tama in the air, the stick forward for a lighthouse, and trade back onto the spike.
  hangIn('ken_grip'); play('n');
  tick({ toss: true }); for (let j = 0; j < 2; j++) { for (let i = 0; i < 6; i++) tick({}); tick({ alt: true }); }
  for (let i = 0; i < 400 && k.phase === 'fly'; i++) tick({});
  const juggle = last();
  tick({ toss: true }); for (let i = 0; i < 6; i++) tick({}); tick({ alt: true, y: 1 }); tick({ y: 1 });
  for (let i = 0; i < 400 && k.phase === 'fly'; i++) tick({ y: 1 });
  wait(2); const swapLH = events.filter(e => e.type === 'land').at(-1)?.name;
  tick({ alt: true, ...balance() }); tick({ x: 0, y: -1 });
  for (let i = 0; i < 400 && k.phase === 'fly'; i++) tick({ x: 0, y: -1 });
  const trade = last();
  // Whirlwind: a kenflip off the spike back onto it.
  const whirl = play('back', { flip: true });
  console.log(`  ${lunarFlip}; ${saraBase}, ${saraBig}; ${juggle}; ${swapLH}, then ${trade}; ${whirl}; small cup's spike points ${K.POSES.small.y[0] < 0 ? 'left' : 'not left'}`);
  expect(lunarFlip === 'Lunar flip' && saraBase === 'Sara base cup' && saraBig === 'Sara big cup' && juggle === 'Juggle big cup' && swapLH === 'Swap lighthouse'
    && trade === 'Trade spike' && whirl === 'Whirlwind' && K.POSES.small.y[0] < 0 && K.CALLS.every(c => K.CALLS.filter(d => d.name === c.name).length === 1),
    'kendama: a lunar flip, a sara grip catch, a juggle, a swap, a trade or a whirlwind cannot be landed, or small cup is not the fist rolled over');
  console.log(`\nKendama: ${said.join('; ')}; moshikame on a kept press ${mosh}; Around Japan ending ${japan}${aj ? ' (called)' : ''}; then ${earth}; ${flip}; ${flip2};`
    + ` ${gripNow.replace('_', ' ')}: ${house}, then ${fall}; ${plane}; turned 50 ms before the catch ${tooLate}; tama swinging ${swung}; flip pressed late ${halfFlip};`
    + ` kenflip mashed in the air: ${mashMost} turns at most, ${mashed}, ken ${squareAfter ? 'square' : 'left turned'} after; ${lunar}, then ${lunarIn}.`);
  // How late the stick can move and still land a pass, big cup to small cup (Finn, 2026-12-18: "landing the tricks with timing, not super hard").
  const lateness = () => {
    let ok = 0;
    for (let ms = 400; ms >= 0; ms -= 5) {
      const g = K.createKendama({ rand: () => 0.5 });
      Object.assign(g, { state: 'on_big', pose: 'big', prev: 'big', poseT: 1, y: K.POSES.big.at[1], wasToss: false });
      g.step(DT, { x: 0, y: 0, toss: true });
      let landed = false;
      for (let i = 0; i < 400 && g.phase === 'fly'; i++) {
        const tLeft = g.timeLeft(), on = tLeft < ms / 1000;
        landed = g.step(DT, { x: on ? -1 : 0, y: 0 }).some(e => e.type === 'land' && g.state === 'on_small') || landed;
      }
      if (landed) ok = ms; else break;
    }
    return ok;
  };
  const lateMs = lateness();
  const flightMs = (() => { const g = K.createKendama({ rand: () => 0.5 }); Object.assign(g, { state: 'on_big', y: K.POSES.big.at[1], wasToss: false }); g.step(DT, { toss: true, x: 0, y: 0 }); let n = 0; while (g.phase === 'fly' && n < 400) { g.step(DT, { x: -1, y: 0 }); n++; } return Math.round(n * DT * 1000); })();
  console.log(`  a pass is in the air ${flightMs} ms; the stick can move as late as ${lateMs} ms before the catch and still have the ken round`);
  expect(lateMs <= 200 && flightMs - (lateMs ? lateMs : 0) >= 150, 'kendama: a pass leaves less than 150 ms to get the stick over, or a turn finishes instantly');
  expect(said.every(s => !s.includes('missed')) && atw && mosh >= 10 && aj && earth === 'Earth turn' && flip === 'Kenflip big cup' && flip2 === 'Double kenflip big cup'
    && gripNow === 'tama_grip' && house === 'Lighthouse' && fall === 'Fall in' && plane === 'Airplane'
    && tooLate.includes('turning') && swung.includes('missed') && halfFlip.includes('flip'), 'kendama: a move cannot be landed, a line is not called, or a bad move lands');
  expect(mashMost === 3 && mashed === 'Triple kenflip big cup' && squareAfter && lunar === 'Lunar' && lunarIn === 'Lunar, in', 'kendama: mashing kenflip runs past a triple or leaves the ken turned, or lunar cannot be landed');
  // Every trick called out (CALLS), done the way it says with a calm hand: from the cup or stall it starts on, the buttons pressed,
  // the stick held over and then let go. Stalls are left alone: nobody balances anything (Finn, 2026-12-21: "have that be kind of chill").
  const GO = { n: [0, 0], L: [-1, 0], R: [1, 0], F: [0, 1], B: [0, -1], RF: [0.71, 0.71], RB: [0.71, -0.71] };
  let g, seen;
  const st = i => { const ev = g.step(DT, { x: 0, y: 0, toss: false, flip: false, alt: false, ...i }); seen.push(...ev); return ev; };
  const rest = s => { for (let t = 0; t < s; t += DT) st({}); };
  // act: 't' toss, 'f' 'ff' 'fff' kenflips, 'g' the grip button ('H' held a moment, 'K' kept held), 's' the stall button, 'I' inward held from there on:
  // 'tg' is a toss and a swap, 'tgg' a juggle, 'ftt' a kenflip and two taps.
  const act = (what, way = 'n') => {
    const [x, y] = GO[way], press = { t: { toss: true }, f: { flip: true }, g: { alt: true }, H: { alt: true }, K: { alt: true }, s: { stall: true }, b: { flip: true, trick: 'barrel' }, r: { flip: true, trick: 'tre' } }, long = { H: 0.24, K: 0.5 };
    let inward = false, first = true;
    for (const b of what) {
      if (b === 'I') { inward = true; continue; }
      if (!first) for (let i = 0; i < (b === 'f' ? 2 : 7); i++) st({ x, y, inward });
      for (let t = 0; t < (long[b] ?? DT); t += DT) st({ x, y, inward, ...press[b] });
      st({ x, y, inward }); first = false;
    }
    for (let i = 0; i < 400 && g.phase === 'fly'; i++) st({ x, y });
    rest(0.8);
  };
  const HOW = { 'Kenflip juggle big cup': 'fgg n', 'Kenflip juggle spike': 'fgg B', 'Kenflip swap lighthouse': 'fg F', 'Kenflip juggle kenflip juggle big cup': 'fggfgg n', 'Swap single tap lighthouse': 'tgt F',
    'Swap double tap airplane': 'tgtt B', 'Juggle single tap big cup': 'tggt n', 'Juggle single tap lighthouse': 'tggt F', 'Single tap juggle lighthouse': 'ttgg F', 'Single tap swap spike': 'ttg B',
    'Small cup': 't L', 'Base cup': 't F', Spike: 't B', Moshikame: 't n|t F', 'Kenflip big cup': 'f n', 'Kenflip spike': 'f B', 'Juggle big cup': 'tgg n', 'Juggle spike': 'tgg B',
    'Juggle bird': 'tggs n', 'Double flip juggle spike': 'tgfg B', 'Juggle swap lighthouse': 'tggg F', 'Double swap lighthouse': 'tgf F', 'Triple swap lighthouse': 'tK F', 'Double swap airplane': 'tgf B',
    'Inward kenflip big cup': 'If n', 'Inward kenflip spike': 'If B', 'Inward whirlwind': 't B|If B', 'Inward swap lighthouse': 'tIg F', 'Inward swap lunar': 'tIg n', 'Inward juggle spike': 'tIgg B',
    'Regular-inward juggle spike': 'tgIg B', 'Juggle sara base cup': 'tgg F', 'Inward stilt': 't L|s n', 'Single tap jumping stick': 't B|ft n', 'Double tap jumping stick': 't B|ftt n',
    'Triple tap jumping stick': 't B|fttt n', '6 tap jumping stick': 't B|ftttttt n', '6 tap juggle lighthouse': 'tttttttgg F', 'Single tap lighthouse flip': 't F|ft n', 'Single tap lighthouse': 'tt F', 'Double swap spike': 'tH B', 'Inward swap spike': 'tIg B', 'Juggle lighthouse': 'tgg F',
    'Juggle lunar': 'tgg n', 'Inward juggle airplane': 'tIgg B', 'Inward 1 turn lighthouse': 'If F', 'Lunar inward flip': 't n|If n', 'Lighthouse inward flip': 't F|If n',
    'Earth turn': 't B|t B', Whirlwind: 't B|f B', 'Triple kenflip big cup': 'fff n', Bird: 's n', 'Bird, in': 't R|t B', 'Bird flip': 't R|t R', Handlestall: 't F|s n', Nightingale: 't L|s n',
    'Over the valley': 't R|t RB', 'Kenflip bird': 'fs n', 'Toss lunar': 't n|g n', 'Swap stilt': 'tgs n', 'Around Bird': 't n|t R|t L|t R|t F|t R', 'Around Lunar': 't n|g n|g L|g n|g F|g n',
    'Swap lighthouse': 'tg F', 'Swap airplane': 'tg B', 'Toss lighthouse': 't n|g F', 'Sara base cup': 't F', 'Sara big cup': 't n', 'Sara small cup': 't L', 'Kenflip sara base cup': 'f F',
    Lighthouse: 't F', Airplane: 't B', Lunar: 't n', 'Fall in': 't F|t n', 'Lunar, in': 't n|t n', '1 turn lighthouse': 'f F', '1 turn airplane': 'f B', 'Lunar flip': 't n|f n', 'Lighthouse flip': 't F|f n',
    'Inward lunar': 't L', 'Half flip inward lunar': 't n|t L', Stilt: 't n|s n', 'Stilt, in': 't R|t n', 'Lunar barrel': 't n|b n', 'Lunar tre flip': 't n|r n', 'Stilt barrel': 't R|b n', 'Lunar flip, inward lunar': 't n|f L', 'Juggle inward lunar': 'tgg L', 'Inward juggle inward lunar': 'Itgg L', 'Double lunar flip': 't n|ff n',
    'Triple lunar flip': 't n|fff n', '1-2-3 lunar flips': 't n|f n|ff n|fff n', 'Lunar flip, in': 't n|f B', 'Jumping stick': 't B|f n', 'Trade spike': 't F|g B', 'Swap spike': 'tg B', 'Juggle small cup': 'tgg L', 'Inward juggle small cup': 'tIgg L', 'Double flip juggle base cup': 'tgfg F', 'Triple flip juggle small cup': 'tgffg L', 'Swap lunar': 'tg n',
    Stuntplane: 't n', 'Stuntplane regrip': 't n|t n' };
  const cant = [], paid = new Set();
  const run = (grip, how, r) => {
    g = K.createKendama({ rand: r }); seen = [];
    rest(3); for (let i = 0; i < 3 && !g.state.startsWith(grip); i++) { st({ alt: true }); st({}); }
    rest(3);
    for (const s of how.split('|')) act(...s.split(' '));
    for (const e of seen) { if (e.type === 'land') { paid.add(e.goal); e.goals.forEach(x => paid.add(x)); } if (e.type === 'line') paid.add(e.id); }
    return seen.filter(e => e.type === 'land' || e.type === 'line' || e.type === 'miss').map(e => e.name ?? e.why);
  };
  for (const c of K.CALLS) for (let n = 0; n < 5; n++) { const got = HOW[c.name] ? run(c.grip, HOW[c.name], rand) : ['no way written']; if (!got.slice(-2).includes(c.name)) { cant.push(`${c.name} (${got.slice(-3).join(' › ')})`); break; } }
  // The same by a person's hands, through the controls themselves (hands() in kendama.js): a thumb that takes 0.15 s from one button to the next, 0.21 across the pad, 0.17 to press one again, a finger 0.125, give or take, and presses
  // of 0.05 to 0.2 s (guesses, not measured on anybody). as: tossing with ✕, the thumb doing it all, or with R2. Six dozen goes a trick would be steadier; this many is enough to see one that can't be done.
  const person = as => {
    const BTN = { t: as, f: 'style', g: 'b', H: 'b', K: 'b', s: 'stall', b: 'left', r: 'right' }, HELD = { H: 270, K: 480 }, about = (m, d) => m + d * (rand() + rand() + rand() - 1.5) * 2, thumb = b => b !== 'r2' && b !== 'stall', low = [];
    let all = 0;
    for (const c of K.CALLS) {
      let ok = 0; const goes = 12;
      for (let n = 0; n < goes; n++) {
        const k = K.createKendama({ rand }), h = K.newHands(), names = [], frame = i => { for (const e of k.step(1 / 120, K.hands(h, { x: 0, y: 0, ...i }, k, 1 / 120))) if (e.name) names.push(e.name); }, sit = s => { for (let t = 0; t < s; t += 1 / 120) frame(); };
        sit(2.5); for (let i = 0; i < 3 && !k.state.startsWith(c.grip); i++) { frame({ b: true }); frame(); } sit(2.5);
        for (const step of HOW[c.name].split('|')) {
          const [what, way] = step.split(' '), [x, y] = GO[way], turn = what.indexOf('I'), P = [];
          let t = 0;
          for (const key of what.replace('I', '')) {
            const b = BTN[key], p = P.at(-1), across = p && ((p.b === 'held' && b === 'b') || (p.b === 'b' && b === 'held'));
            if (p) t = Math.max(t + (p.b === b ? about(170, 25) : !thumb(p.b) || !thumb(b) ? about(125, 30) : across ? about(210, 40) : about(150, 30)), p.held ? p.off + 50 : 0, p.b === b ? p.off + 35 : 0);
            P.push({ b, on: t, off: t + (HELD[key] ? about(HELD[key], 45) : Math.max(45, about(105, 30))), held: !!HELD[key] });
          }
          P.forEach((p, i) => { const q = P[i + 1]; if (q && thumb(p.b) && thumb(q.b)) p.off = Math.min(p.off, q.on - 10); });
          for (let q = 0; q < P.at(-1).off + 40 || (k.phase === 'fly' && q < 5000); q += 1000 / 120) { const i = { x, y, inward: turn >= 0 && q >= P[turn].on - 40 }; for (const p of P) if (q >= p.on && q < p.off) i[p.b] = true; i.rx = i.left ? -1 : i.right ? 1 : 0; frame(i); }
          sit(0.8);
        }
        if (names.slice(-2).includes(c.name)) ok++;
      }
      all += ok / goes; if (ok / goes < 0.75) low.push(`${c.name} ${Math.round(100 * ok / goes)}%`);
    }
    return { all: all / K.CALLS.length, low };
  };
  const people = ['held', 'r2'].map(person);
  // The right stick flicked, inward tapped first, and the button that puts it down.
  const play1 = (state, frames) => { const k = K.createKendama({ rand }), h = K.newHands(), out = [], s = K.STATES[state]; Object.assign(k, { state, y: s.pose ? K.POSES[s.pose].at[1] : s.spot ? K.KEN_SPOTS[s.spot].at : K.HANG[s.grip], swing: 0 });
    for (const [i, t] of [[{}, 0.3], ...frames, [{}, 1.6]]) for (let u = 0; u < t; u += DT) out.push(...k.step(DT, K.hands(h, { x: 0, y: 0, ...i }, k, DT)).map(e => e.name ?? e.state).filter(Boolean)); return out[0]; };
  const crouch = [{ ry: 1 }, 0.08], flick = (rx = 0, t = 0.06) => [{ ry: -0.9, rx }, t], still = [{}, 0.05];
  const stick = [[crouch, flick()], [crouch, flick(0.7)], [crouch, flick(-0.7)], [crouch, flick(), still, crouch, flick()], [crouch, flick(), still, crouch, flick(0.7)], [crouch, flick(), still, crouch, flick(-0.7)], [crouch, flick(), still, crouch, flick(0, 0.8)], [crouch, flick(0.7), still, crouch, flick()], [crouch], [flick()]].map(f => play1('on_big', f) ?? 'nothing').join(', ');
  console.log(`  the right stick, pulled back and flicked up: ${stick}`);
  expect(stick === 'Big cup, Kenflip big cup, Inward kenflip big cup, Juggle big cup, Double flip juggle big cup, Inward juggle big cup, Swap lunar, Kenflip juggle big cup, nothing, nothing', 'kendama: the right stick does not throw what it says');
  const does = [ play1('lunar_st', [[{ rx: -1 }, 0.15]]), play1('lunar_st', [[{ rx: 1 }, 0.15]]), play1('on_big', [[{ inward: true }, 0.1], [{}, 0.3], [{ style: true }, 0.1]]),
    play1('on_big', [[{ inward: true }, 0.1], [{}, 1.5], [{ style: true }, 0.1]]), play1('on_big', [[{ l2: true }, 0.1]]), play1('ken_grip', [[{ l2: true }, 0.1]]), play1('on_big', [[{ rx: 1 }, 0.15]])].map(x => x ?? 'nothing').join(', ');
  console.log(`  by a person's hands: ${people.map((p, i) => `${(p.all * 100).toFixed(0)}% tossing with ${['✕', 'R2'][i]} (hardest: ${p.low.join(', ') || 'none under 75%'})`).join('; ')}; flicks, inward and L2: ${does}`);
  expect(people.every(p => p.all > 0.95 && p.low.length < 6), 'kendama: the tricks ask for faster or neater thumbs than people have');
  expect(does === 'Lunar barrel, Lunar tre flip, Inward kenflip big cup, Kenflip big cup, ken_grip, sara_grip, nothing', 'kendama: the right stick, a tap of inward or L2 does not do what it says');
  // The lines nobody calls out, by the same player.
  const LINE = { europe: ['ken', 't n|t B|t L|t B|t F|t B'], usa: ['ken', 't n|t B|t B|t L|t B|t B|t F|t B|t B'], around_whirlwind: ['ken', 't n|t B|f B|t L|t B|ff B|t F|t B|fff B'], around_lbird: ['ken', 't n|t RB|t L|t RB|t F|t RB'],
    around_handlestall: ['ken', 't n|t RF|t L|t RF|t F|t RF'], around_lighthouse: ['ken', 't n|g F|g L|g F|g F|g F'], around_airplane: ['ken', 't n|g B|g L|g B|g F|g B'], around_inward: ['ken', 't n|g L|g L|g L|g F|g L'],
    around_stilt: ['ken', 't n|g R|g L|g R|g F|g R'], japan: ['ken', 't n|t L|t B'], world: ['ken', 't n|t L|t F|t B'] };
  for (const l of K.LINES) if (LINE[l.id] && !run(...LINE[l.id], rand).includes(l.name)) cant.push(`${l.name} (${seen.filter(e => e.name || e.why).map(e => e.name ?? e.why).join(' › ')})`);
  run('ken', 'ff n|tgg n|t RB', rand); run('tama', 't F|b n|r n', rand);
  const extra = ['mosh10', 'free5', 'juggle2'], unpaid = K.GOALS.map(x => x[0]).filter(x => !paid.has(x) && !extra.includes(x));
  // A stall landed crooked tips slowly: left alone it goes, a stick toward the lean saves it; one that sits stays put for a minute, the stick held over or not.
  const tipped = (lean, stick) => { g = K.createKendama({ rand }); seen = []; Object.assign(g, { state: 'lunar_st', phase: 'rest', lean, leanV: 0, pending: null }); let t = 0; for (; t < 60 && g.state === 'lunar_st'; t += DT) st({ x: stick ? Math.sign(g.lean) * (Math.abs(g.lean) > 0.1) : 0 }); return t; };
  const fell = tipped(0.4, false), saved = tipped(0.4, true), sat = tipped(0.1, false), leant = (() => { g = K.createKendama({ rand }); seen = []; Object.assign(g, { state: 'lh_st', phase: 'rest' }); let t = 0; for (; t < 20 && g.state === 'lh_st'; t += DT) st({ x: 1 }); return t; })();
  console.log(`  ${K.CALLS.length} tricks called out, ${K.LINES.length} named lines and a 1-2-3, ${K.GOALS.length} goals; not done as written: ${cant.join('; ') || 'none'}; goals nothing pays: ${unpaid.join(', ') || 'none'}; a stall landed 23 degrees off falls in ${fell.toFixed(1)} s, or is saved with the stick; one near straight sits`);
  expect(!cant.length && !unpaid.length, 'kendama: a trick called out, or a named line, cannot be done the way it says, or a goal never pays');
  expect(fell > 0.5 && fell < 6 && saved >= 59 && sat >= 59 && leant >= 19, 'kendama: a stall does not sit by itself, cannot be saved, or never falls');
  // Filming kendama (filming.js): a rider gets every trick they go for, after a miss or two; the four cameras focus, slowly or not at all;
  // and a clip plays back what happened, for as long as it took, however slow the frames were.
  const V = await import('./src/filming.js');
  const got = new Set(); let tries = 0, bails = 0, stuck = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const P = V.createPlayer({ seed, skill: (seed % 10) / 9 });
    let since = 0;
    for (let i = 0; i < 60 * 90; i++) for (const e of (since++, P.step(1 / 60))) if (e.type === 'try') tries++; else if (e.type === 'bail') bails++; else if (e.type === 'landed') { got.add(e.name); stuck = Math.max(stuck, since / 60); since = 0; }
  }
  const never = V.TRIES.filter(t => !got.has(t[0])).map(t => t[0]);
  const pull = Object.entries(V.VIDEO).map(([id, C]) => { const F = { at: 8 }, L = C.lenses.reduce((a, b) => b.mm.at(-1) > a.mm.at(-1) ? b : a); let t = 0, sharp = 0; for (; t < 6; t += 1 / 60) { V.autofocus(F, C, 1.5, 1 / 60); if (V.smear(C, L, L.mm.at(-1), F.at, 1.5) > 0.004) sharp = t; } return [id, sharp]; });
  const clips = [120, 60, 24, 9].map(fps => {
    const c = V.createClip({}), at = t => ({ x: t, y: Math.sin(t), z: 0 }), turn = t => ({ x: 0, y: Math.sin(t / 2), z: 0, w: Math.cos(t / 2) });
    for (let i = 0; i <= fps * 5; i++) { const t = i / fps; if (i === fps * 2) V.mark(c, { s: 'clack' }); V.shoot(c, 1 / fps, { ken: { p: at(t), q: turn(t) }, tama: { p: at(t), q: turn(t) }, fist: at(t), tie: at(t), cam: { p: at(t), q: turn(t) }, more: [40, 2, 2, 10] }); }
    const a = V.clipAt(c, 2.51), b = V.clipAt(c, 1.51);
    return { fps, long: V.lengthOf(c), sped: a[0] - b[0], turned: 2 * Math.acos(Math.min(1, a[4] * b[4] + a[6] * b[6])), marked: c.marks[0].t };
  });
  console.log(`  filming: ${got.size} of ${V.TRIES.length} tricks landed by riders in ${tries} goes (${bails} missed), ${stuck.toFixed(0)} s at most between two; in focus from 8 m to 1.5 m after ${pull.map(([id, t]) => `${id} ${t > 5.9 ? 'by hand' : `${t.toFixed(1)} s`}`).join(', ')}; 5 s filmed at 120 to 9 frames a second is ${clips.map(c => c.long.toFixed(2)).join(', ')} s`);
  expect(!never.length && bails > tries * 0.3 && bails < tries * 0.75 && stuck < 60, `filming: riders never land ${never}, or miss too much or too little`);
  expect(pull.every(([id, t]) => V.VIDEO[id].af == null ? t > 5.9 : t > 0.05 && t < 3), 'filming: a camera does not come into focus, or does so by itself when it has to be done by hand');
  expect(clips.every(c => Math.abs(c.long - 5) < 0.15 && Math.abs(c.sped - 1) < 0.05 && Math.abs(c.turned - 1) < 0.05 && Math.abs(c.marked - 2) < 0.15), 'filming: a clip does not play back what was filmed, at the speed it happened');
  // The kendama circle (circle.js): what they play can be played, they can get from anything to anything, the beat finds your own, their
  // catches land on it however slow the frames, and what you land they land with you.
  const X = await import('./src/circle.js'), { dice: rolls } = await import('./src/filming.js');
  const cannot = X.GROOVES.filter(o => o.moves.reduce((s, m) => { const [keys, way] = m.split(' '); return s && X.timed(s, { keys, way })?.to; }, o.from) !== o.from).map(o => o.id);
  const noWay = Object.keys(K.STATES).filter(a => Object.keys(K.STATES).some(b => !X.wayTo(a, b)));
  const jams = [[0.5, 60], [0.62, 60], [0.75, 60], [0.5, 25], [0.5, 144]].map(([gap, fps]) => {
    const C = X.createCircle({ rand: rolls(3) }), k = K.createKendama({ rand: rolls(9) }), off = [];
    for (let i = 0; i < 6; i++) C.add(i, 0.2 + 0.15 * i);
    let next = 0, n = 0, way = 0, landed = 0, asked = 0, answers = 0, mine = [], slips = 0;
    for (let t = 0; t < 60; t += 1 / fps) {
      const f = { x: 0, y: way };
      if (k.phase === 'rest' && t >= next) { const flip = ++n % 25 === 0; way = k.state === 'on_big' && !flip ? 1 : 0; Object.assign(f, { y: way, [flip ? 'flip' : 'toss']: true }); next = t + gap; }
      const ev = k.step(1 / fps, f);
      for (const e of ev) if (e.type === 'land') mine.push(t);
      C.you(1 / fps, f, ev, k);
      for (const o of C.step(1 / fps)) if (o.answer) { answers++; landed += o.landed; asked += o.of; } else if (o.e?.type === 'miss') slips++; else if (o.e?.type === 'land' && t > 10) off.push(Math.abs(o.e.off));
    }
    off.sort((a, b) => a - b);
    const each = (mine.at(-1) - mine.at(-21)) / 20;
    return { gap, fps, each, period: C.period, late: off[Math.floor(off.length * 0.95)], most: C.most, answers, share: landed / asked, slips };
  });
  console.log(`  kendama circle: ${X.GROOVES.length} things to play; ${jams.map(j => `your catches every ${j.each.toFixed(2)} s at ${j.fps} fps: a beat of ${j.period.toFixed(2)}, theirs within ${(j.late * 1000).toFixed(0)} ms, ${j.most} together, ${j.answers} answers ${(j.share * 100).toFixed(0)}% landed`).join('; ')}`);
  expect(!cannot.length && !noWay.length, `kendama circle: cannot play ${cannot}, or get on from ${noWay}`);
  expect(jams.every(j => Math.abs(j.each / j.period - 1) < 0.08 && j.late < 0.09 && j.most >= 12), 'kendama circle: the beat does not find yours, or they are off it');
  // One jam is a dozen catches or so, and over 24 throws of the dice the slowest beat lands 80 to 84% of them, one jam in three under 75%: so all five are taken together.
  expect(jams.every(j => j.answers >= 1 && j.share > 0.6 && j.slips < 15) && jams.reduce((s, j) => s + j.share, 0) / jams.length > 0.85, 'kendama circle: what you land is not answered, or they drop it too much');
}

// Handling: steering is leaning, one grip budget for braking and turning, pumping, landings, frames.
console.log('\nHandling:');
{
  const at = (surface, kph) => { const w = flat(surface), b = createBike(0, 0, 0, w); b.vz = kph / 3.6; return [b, w]; };
  const turnRate = b => -b.vx * Math.cos(b.heading) + b.vz * Math.sin(b.heading);
  // How long a full turn takes to build at 25 km/h, and how tight it gets.
  const [tb, tw] = at('road', 25);
  const yaws = [];
  for (let t = 0; t < 1; t += DT) { const was = tb.heading; stepBike(tb, { pedal: 1, brake: 0, steer: 1 }, DT, tw); yaws.push(Math.abs(tb.heading - was) / DT); }
  const yawMax = yaws[yaws.length - 1], t90 = yaws.findIndex(y => y >= 0.9 * yawMax) * DT;
  const radius = kmh(tb) / 3.6 / yawMax;
  console.log(`  full steer at 25 km/h on pavement: the turn builds to 90% in ${t90.toFixed(2)} s, ${(tb.lean * 57.3).toFixed(0)}° of lean, a ${radius.toFixed(1)} m radius`);
  expect(t90 > 0.08 && t90 < 0.45 && radius > 5 && radius < 13, 'a full turn should build in about a third of a second');
  // Flicking from a full right lean to a left one takes longer at speed: the spinning wheels hold the bike up.
  const flick = kph => { const [f, fw] = at('road', kph); run(f, { pedal: 1, brake: 0, steer: 1 }, 0.6, fw); let t = 0; while (f.lean > -0.45 && t < 2) { stepBike(f, { pedal: 1, brake: 0, steer: -1 }, DT, fw); t += DT; } return t; };
  console.log(`  flicking from full right lean to left: ${flick(10).toFixed(2)} s at 10 km/h, ${flick(40).toFixed(2)} s at 40 km/h`);
  expect(flick(40) > flick(10) * 1.1 && flick(40) < 0.8, 'the bike should be slower to flick over at speed, but not sluggish');
  // Progressive lean: the stick thrown from side to side five times a second rocks the bike only a little, and the
  // tipping builds and dies away (no jump in how fast it tips from one frame to the next).
  {
    const [f, fw] = at('dirt', 25); let lo = 9, hi = -9, jerk = 0, rate = 0, was = 0;
    for (let i = 0; i < 180; i++) { stepBike(f, { pedal: 1, brake: 0, steer: Math.floor((i + 3) / 6) % 2 ? -1 : 1 }, 1 / 60, fw);
      const r = (f.lean - was) * 60; if (i > 30) { lo = Math.min(lo, f.lean); hi = Math.max(hi, f.lean); jerk = Math.max(jerk, Math.abs(r - rate)); } was = f.lean; rate = r; }
    const rock = (hi - lo) / 2;
    console.log(`  the stick thrown side to side 5 times a second at 25 km/h rocks the bike ${(rock * 57.3).toFixed(1)}° either way; the tipping changes by at most ${(jerk * 57.3).toFixed(0)}°/s in a frame`);
    expect(rock < 0.1 && jerk < 0.6, 'throwing the stick side to side should rock the bike a little, smoothly');
  }
  // Pedal strike: pedalling round a flat-out pavement corner clips the inside pedal now and then; coasting never does.
  const strikes = pedal => { const [p, pw] = at('road', 25); let n = 0; run(p, { pedal, brake: 0, steer: 1 }, 3, pw, () => { if (p.pedalStrike > 0.39) n++; }); return n; };
  const bbs = PARTS.frame.map(f => tuneFor(withPart(STOCK, 'frame', f.id)).bbHeight).sort((a, b) => a - b);
  console.log(`  flat-out pavement corner for 3 s: ${strikes(1)} pedal strikes pedalling, ${strikes(0)} coasting (bottom brackets ${(bbs[0] * 1000).toFixed(0)}-${(bbs[bbs.length - 1] * 1000).toFixed(0)} mm high)`);
  expect(strikes(1) >= 1 && strikes(0) === 0, 'pedalling through a deep corner should strike a pedal, coasting should not');

  // Fixed gears and single speeds (2026-12-19, Finn: "Add like fixies and single speeds and stuff"). A fixed cog turns the
  // cranks whenever the wheel turns: no coasting, pedals strike coasting through corners, back-pressure slows it, the legs cap
  // it downhill, and the stick back pedals it backwards. A single speed in vertical dropouts needs a tensioner (or an eccentric
  // hub), or its slack chain comes off on a hard landing.
  console.log('Fixed gear and single speed:');
  {
  const fixT = tuneFor(PRESETS['Track fixie']), ssT = tuneFor(PRESETS['Singlespeed 1x1']), freeT = { ...fixT, fixed: false };
  const go = (tune, surface, kph, slope = 0) => { const w = { ...flat(surface), height: (x, z) => -slope * z }, b = createBike(0, 0, 0, w, tune); b.vz = kph / 3.6; return [b, w]; };
  const coastCrank = tune => { const [b, w] = go(tune, 'road', 25); const c0 = b.crank; run(b, { pedal: 0, brake: 0, steer: 0 }, 1, w); return b.crank - c0; };
  const top = tune => { const [b, w] = go(tune, 'road', 20, 0.1); run(b, { pedal: 0, brake: 0, steer: 0 }, 40, w); return kmh(b); };
  const stop = tune => { const [b, w] = go(tune, 'road', 30); let t = 0; while (b.vz > 0.05 && t < 30) { stepBike(b, { pedal: 0, brake: 0, rear: 0.6, steer: 0 }, DT, w); t += DT; } return b.z; };
  const backs = tune => { const [b, w] = go(tune, 'road', 0); run(b, { pedal: 0, brake: 0, steer: 0, back: 1 }, 2, w); return b.vz; };
  const strikes = tune => { const [b, w] = go(tune, 'road', 25); let n = 0; run(b, { pedal: 0, brake: 0, steer: 1 }, 3, w, () => { if (b.pedalStrike > 0.39) n++; }); return n; };
  const fixC = coastCrank(fixT), freeC = coastCrank(freeT), fixTop = top(fixT), freeTop = top(freeT), fixStop = stop(fixT), freeStop = stop(freeT);
  console.log(`  Track fixie (${fixT.rings[0]}×${fixT.cogs[0]}): cranks turn ${fixC.toFixed(1)} rad coasting 1 s (freewheel ${freeC.toFixed(1)}); coasting down 10% tops out at ${fixTop.toFixed(0)} km/h (freewheel ${freeTop.toFixed(0)});`
    + ` 60% rear brake stops from 30 km/h in ${fixStop.toFixed(1)} m (freewheel ${freeStop.toFixed(1)}); stick back from a stop ${(-backs(fixT) * 3.6).toFixed(1)} km/h backwards (freewheel ${(-backs(freeT) * 3.6).toFixed(1)});`
    + ` ${strikes(fixT)} pedal strikes coasting a flat-out corner (freewheel ${strikes(freeT)})`);
  expect(fixT.fixed && !ssT.fixed && fixT.hub.loud === 0 && ssT.hub.points === 36, 'the fixie should be fixed and silent, the single speed should click with its freewheel');
  expect(fixC > 5 && freeC === 0 && fixTop < freeTop - 5 && fixStop < freeStop - 3 && backs(fixT) < -1.8 && backs(freeT) > -1.1 && strikes(fixT) >= 1 && strikes(freeT) === 0,
    'a fixed gear should turn its cranks coasting, be held back downhill and by back-pressure, pedal backwards, and strike its pedals coasting');
  const part = (slot, id) => PARTS[slot].find(p => p.id === id);
  const fixie = normalise(PRESETS['Track fixie']);
  expect(why('cassette', part('cassette', 'surly-track-cog-17'), { ...fixie, rearMech: 'surly-singleator' }) && why('rearMech', part('rearMech', 'shimano-lx-m550-rd'), fixie)
    && why('cassette', part('cassette', 'surly-track-cog-17'), { ...STOCK, rearMech: 'none', hubs: 'shimano-deore-freewheel-hub' }) && !why('cassette', part('cassette', 'surly-track-cog-17'), fixie),
    'a fixed cog should lock out derailleurs and tensioners, and need a track hub');
  const slackOf = change => tuneFor({ ...STOCK, ...unpack('single-speed'), ...change }).slack;
  expect(slackOf({ rearMech: 'none' }) && !slackOf({}) && !slackOf({ rearMech: 'none', hubs: 'white-industries-eno-eccentric', cassette: 'white-industries-eno-freewheel-18' })
    && !tuneFor(PRESETS['Singlespeed 1x1']).slack && !fixT.slack, 'only a single speed in vertical dropouts with nothing to tension it should run a slack chain');
  // Off a 1.2 m drop with a slack chain: it comes off, and pedalling does nothing until it's back on.
  const slackT = tuneFor({ ...STOCK, ...unpack('single-speed'), rearMech: 'none' }), [d, dw] = go(slackT, 'dirt', 15);
  d.y = 1.2; d.grounded = false;
  run(d, { pedal: 0, brake: 0, steer: 0 }, 0.6, dw);
  const off = d.dropped, v0 = kmh(d);
  run(d, { pedal: 1, brake: 0, steer: 0 }, 1, dw);
  console.log(`  slack chain off a 1.2 m drop: off for ${off.toFixed(1)} s; pedalling 1 s meanwhile ${v0.toFixed(1)} -> ${kmh(d).toFixed(1)} km/h`);
  expect(off > 1 && kmh(d) <= v0, 'a slack chain should come off on a hard landing and give no drive while it is off');
  // Brakeless (Finn, 2026-12-19): only on a fixed gear, with no levers. The rear brake input pedals, the front pushes back; pushed
  // back hard it skids, but only once the pedals have come round level. At a stop, pushing back pedals it backwards.
  const bl = normalise(PRESETS['Brakeless fixie']), blT = tuneFor(bl);
  const freed = normalise({ ...bl, cassette: 'white-industries-eno-freewheel-18' });
  expect(bl.brakes === 'none' && bl.levers === 'none' && blT.brakeless && why('brakes', part('brakes', 'none'), STOCK) && why('levers', part('levers', 'none'), STOCK)
    && freed.brakes !== 'none' && freed.levers !== 'none', 'no brakes should go only on a fixed gear, with no levers, and a freewheel should bring brakes back');
  const blStop = (() => { const [b, w] = go(blT, 'road', 30); let t = 0; while (b.vz > 0.05 && t < 30) { stepBike(b, { pedal: 0, brake: 0, front: 0.6, steer: 0 }, DT, w); t += DT; } return b.z; })();
  const blGo = (() => { const [b, w] = go(blT, 'road', 0); run(b, { pedal: 0, brake: 0, rear: 1, steer: 0 }, 6, w); return kmh(b); })();
  const lockAt = (() => { const [b, w] = go(blT, 'road', 20); b.crank = 0; let t = 0; while (!b.skidLock && t < 2) { stepBike(b, { pedal: 0, brake: 0, front: 1, steer: 0 }, DT, w); t += DT; }
    const level = Math.abs(Math.cos(b.crank)); run(b, { pedal: 0, brake: 0, front: 1, steer: 0 }, 0.3, w); return [t, level, b.skid]; })();
  const blBack = (() => { const [b, w] = go(blT, 'road', 0); run(b, { pedal: 0, brake: 0, front: 0.5, steer: 0 }, 2, w); return b.vz * 3.6; })();
  console.log(`  Brakeless fixie (${blT.rings[0]}×${blT.cogs[0]}): back-pressure (60% L2) stops from 30 km/h in ${blStop.toFixed(1)} m; R2 alone pedals it to ${blGo.toFixed(0)} km/h in 6 s;`
    + ` L2 slammed with the pedals up and down locks after ${(lockAt[0] * 1000).toFixed(0)} ms, cranks ${(90 - Math.acos(Math.min(1, lockAt[1])) * 57.3).toFixed(0)}° off level, ${lockAt[2] ? 'skidding' : 'not skidding'}; half L2 at a stop rolls it ${blBack.toFixed(1)} km/h`);
  expect(blStop < 30 && blGo > 15 && lockAt[0] > 0.03 && lockAt[0] < 0.5 && lockAt[1] < 0.27 && lockAt[2] && blBack < -2,
    'a brakeless fixie should slow on back-pressure, pedal on the rear button, skid only with level pedals, and back-pedal from a stop');
}
  // Weight transfer: down a 15% slope the rear brake stops less and locks with a lighter pull.
  const slopeW = slope => ({ ...flat('dirt'), height: (x, z) => -z * slope });
  const rearOn = (slope, pull) => { const w = slopeW(slope), r = createBike(0, 0, 0, w); r.vz = 20 / 3.6; r.pitch = Math.atan(-slope); let skid = false; run(r, { pedal: 0, brake: 0, steer: 0, rear: pull }, 0.5, w, () => { skid ||= r.skid; }); return skid; };
  console.log(`  rear brake at 65%: ${rearOn(0, 0.65) ? 'skids' : 'grips'} on the flat, ${rearOn(0.15, 0.65) ? 'skids' : 'grips'} down a 15% slope`);
  expect(!rearOn(0, 0.65) && rearOn(0.15, 0.65), 'the rear wheel should lock more easily downhill');
  // Hills: a strong amateur's power and a sitting-up rider's air drag. Climbs grind, descents are the reward,
  // and a sprint reserve makes short efforts punchy and long climbs settle.
  {
    const ride = (grade, pedal, secs, stand = 0) => { const w = slopeW(-grade), b = createBike(0, 0, 0, w); run(b, { pedal, brake: 0, steer: 0, stand }, secs, w); return [kmh(b), b.reserve]; };
    // Seated the legs draw on the reserve a quarter as fast; standing is the sprint, and empties it in about 20 s.
    const [, seatedLeft] = ride(0, 1, 30), [, standLeft] = ride(0, 1, 30, 1), [c10stand] = ride(0.1, 1, 15, 1);
    console.log(`  after 30 s flat out the reserve has ${seatedLeft.toFixed(0)} J/kg left seated, ${standLeft.toFixed(0)} standing; standing up 10% for 15 s: ${c10stand.toFixed(0)} km/h`);
    expect(seatedLeft > 60 && standLeft < 20 && c10stand > 21, 'seated riding should drain the legs slowly, a standing sprint fast');
    // Easy pedalling holds a quick, all-day pace (Finn, 2026-12-21: "like 25 miles an hour" on the flat, "faster than the group"):
    // never into the reserve, easing off up hills.
    const cruiseAt = grade => { const w = slopeW(-grade), b = createBike(0, 0, 0, w); run(b, { pedal: 0, brake: 0, steer: 0 }, 0, w);
      for (let t = 0; t < 60; t += DT) stepBike(b, { pedal: cruisePedal(b, DT), brake: 0, steer: 0 }, DT, w); return [kmh(b), b.reserve]; };
    const [[cr0, crLegs], [cr10]] = [cruiseAt(0), cruiseAt(0.1)];
    console.log(`  easy pedalling holds ${cr0.toFixed(1)} km/h on flat dirt, ${cr10.toFixed(1)} up 10%, the legs at ${crLegs.toFixed(0)} of 100`);
    expect(cr0 > 38 && cr0 < 43 && cr10 > 23 && cr10 < 28 && crLegs > 99, 'easy pedalling should hold a quick pace on the flat, ease off up a climb, and never spend the reserve');
    // The Rider strength settings (strength.js): with nothing set, or everything at 100%, the ride is the very same; each dial moves what
    // it names and leaves the rest; easy pedalling goes along with them; and a rider with all of it, or none, still rides, hops and lands.
    {
      const { DIALS, LEAST, strengthOf, measure } = await import('./src/strength.js'), { AS_IT_CAME } = await import('./src/physics.js');
      const { tuneFor } = await import('./src/tune.js'), { STOCK } = await import('./src/catalogue.js'), T = tuneFor(STOCK);
      // The standard rider is Finn's own numbers since 2026-12-23. His save, with those dials set, rides exactly as before with none set; a dial set
      // to something else keeps its legs; one never touched is the standard rider; and it is done once.
      {
        const { settleLegs, LEGS } = await import('./src/saves.js'), settled = (strength, legs) => { const s = { strength, legs }; settleLegs(s); return s; };
        const finn = { power: 1.3, climb: 1.2, torque: 1.4, sprint: 1.3, stamina: 0.8, recover: 1.6, hop: 0.9, pump: 1 };
        const his = settled({ ...finn }), some = settled({ power: 2, hop: 0.5, sprint: 1 }), again = { ...some, strength: { ...some.strength } }; settleLegs(again);
        expect(!his.strength && his.legs === LEGS && strengthOf(his) === AS_IT_CAME && JSON.stringify(finn) === JSON.stringify(AS_IT_CAME), "Finn's own save should ride exactly as it did");
        expect(Math.abs(strengthOf(some).power - 2) < 1e-9 && Math.abs(strengthOf(some).hop - 0.5) < 1e-9 && strengthOf(some).sprint === AS_IT_CAME.sprint && strengthOf(some).climb === AS_IT_CAME.climb, 'a dial set before the standard rider changed should keep the legs it gave');
        expect(JSON.stringify(again) === JSON.stringify(some) && settled({ power: 1.3 }, LEGS).strength.power === 1.3 && !settled(undefined).strength, 'old dials should be turned once only');
        for (const [id, , most] of DIALS) for (const v of [0.5, 0.7, 1.5, id === 'climb' || id === 'stamina' || id === 'recover' ? 3 : 2]) expect(Math.abs(strengthOf(settled({ [id]: v }))[id] - v) < 1e-9, `the ${id} dial at ${v} should still be in reach`);
      }
      const own = k => strengthOf({ strength: k }), base = measure(AS_IT_CAME, T), near = (a, b) => Math.abs(a - b) < 0.03 * Math.abs(b);
      expect(strengthOf({}) === AS_IT_CAME && DIALS.every(([id]) => AS_IT_CAME[id] > 0 && own({ [id]: 1 })[id] === AS_IT_CAME[id]) && Object.keys(AS_IT_CAME).length === DIALS.length, 'every strength dial should start at what the rider came with');
      expect(JSON.stringify(measure(own({ power: 1 }), T)) === JSON.stringify(base), 'dials at 100% should ride exactly as with none set');
      expect(Object.values(own({ power: 99, hop: -3, climb: 'x', sprint: NaN })).every(Number.isFinite) && own({ power: 99 }).power === 2 * AS_IT_CAME.power && own({ hop: -3 }).hop === LEAST * AS_IT_CAME.hop && own({ climb: 'x' }).climb === AS_IT_CAME.climb, 'a strength out of range should be brought back into it');
      const up = Object.fromEntries(DIALS.map(([id, , most]) => [id, measure(own({ [id]: most }), T)])), down = Object.fromEntries(DIALS.map(([id]) => [id, measure(own({ [id]: LEAST }), T)]));
      expect(up.power.flat > base.flat * 1.2 && down.power.flat < base.flat * 0.85, 'power should change the pace on the flat');
      expect(up.climb.hill > base.hill * 1.1 && down.climb.hill < base.hill && near(up.climb.flat, base.flat), 'climbing should change a hill and not the flat');
      expect(down.torque.hill < base.hill * 0.8 && near(up.torque.flat, base.flat), 'half the torque should tell on a hill');
      expect(up.sprint.top > base.top * 1.1 && up.sprint.flat < base.flat * 1.05, 'sprint should change the sprint and hardly the cruise');
      expect((up.stamina.lasts ?? 999) > base.lasts * 2 && down.stamina.lasts < base.lasts * 0.7 && near(up.stamina.flat, base.flat), 'stamina should be how long the legs last');
      expect(up.recover.back < base.back * 0.4 && down.recover.back > base.back * 1.8, 'recovery should be how fast the legs come back');
      expect(Math.abs(up.hop.high / base.high - 2.3) < 0.12 && Math.abs(down.hop.high / base.high - LEAST) < 0.05, 'hop height should be a height');
      // Pumped through rollers, each push timed into the dip.
      const rolls = { ...flat('dirt'), height: (x, z) => z < 0 ? 0 : 0.2 * Math.cos(z / 6 * 2 * Math.PI) - 0.2 };
      const pumped = k => { const b = createBike(0, 0, 0, rolls); b.strength = k; b.vz = 6; for (let t = 0; t < 8; t += DT) stepBike(b, { pedal: 0, brake: 0, steer: 0, stand: (((b.z % 6) + 6) % 6) > 2 && (((b.z % 6) + 6) % 6) < 5 }, DT, rolls); return b.z; };
      const [pLess, pSame, pMore] = [own({ pump: LEAST }), AS_IT_CAME, own({ pump: 2 })].map(pumped);
      expect(pMore > pSame * 1.02 && pLess < pSame * 0.98, 'pumping should be worth more with a stronger push');
      const easy = k => [0, 0.1].map(grade => { const w = slopeW(-grade), b = createBike(0, 0, 0, w); b.strength = k; for (let t = 0; t < 60; t += DT) stepBike(b, { pedal: cruisePedal(b, DT), brake: 0, steer: 0 }, DT, w); return [kmh(b), b.reserve]; });
      const [e0, e10] = easy(AS_IT_CAME), [p0, p10] = easy(own({ power: 1.5 })), [, k10] = easy(own({ climb: 3 }));
      expect(p0[0] > e0[0] * 1.08 && p10[0] > e10[0] * 1.15 && k10[0] > e10[0] * 1.08 && Math.min(p0[1], p10[1], k10[1]) > 99, 'easy pedalling should go along with the legs you set, and still never spend the reserve');
      const all = Object.fromEntries(DIALS.map(([id, , most]) => [id, most])), none = Object.fromEntries(DIALS.map(([id]) => [id, LEAST]));
      const landed = k => { const w = flat('dirt'), b = createBike(0, 0, 0, w); b.strength = k; b.vz = 6; let hit = 0; for (let t = 0; t < 4; t += DT) { stepBike(b, { pedal: 1, brake: 0, steer: 0, hop: t === 0, hopHeld: true }, DT, w); hit = Math.max(hit, b.impact); } return [hit, b.crash, b.y]; };
      const [strongLand, stockLand] = [landed(all), landed(AS_IT_CAME)];
      const steep = own(all), wallW = slopeW(-0.25), sb = createBike(0, 0, 0, wallW); sb.strength = steep; run(sb, { pedal: 1, brake: 0, steer: 0 }, 30, wallW); const shiftsWere = sb.shifts; run(sb, { pedal: 1, brake: 0, steer: 0 }, 30, wallW);
      const weak = measure(own(none), T);
      console.log(`  rider strength, as it came, everything up, everything down: flat ${[base, measure(own(all), T), weak].map(m => (m.flat * 3.6).toFixed(0)).join(', ')} km/h, up 10% ${[base, measure(own(all), T), weak].map(m => (m.hill * 3.6).toFixed(0)).join(', ')}; the legs burn after ${base.lasts.toFixed(0)} s of sprint, back in ${base.back.toFixed(0)}`);
      console.log(`    easy pedalling ${e0[0].toFixed(1)}, ${e10[0].toFixed(1)} up 10%; with half as much power again ${p0[0].toFixed(1)}, ${p10[0].toFixed(1)}; with all the climbing ${k10[0].toFixed(1)}; a hop twice as high lands at ${strongLand[0].toFixed(1)} m/s (${stockLand[0].toFixed(1)} as it came); pumped 8 s: ${[pLess, pSame, pMore].map(v => v.toFixed(0)).join(', ')} m`);
      expect(strongLand[0] < 4.5 && !strongLand[1] && Math.abs(strongLand[2]) < 0.05 && weak.flat > 4 && weak.hill > 1.5 && sb.vz > 2 && sb.shifts - shiftsWere < 4, 'the strongest and the weakest rider should still ride, land a hop and hold a gear');
    }
    // The feel card (feel.js): with every dial at 100% the ride is the very same, to the last digit; each corner dial does what it says; the maps' own rider hears nothing of it; a silly save is brought into range.
    {
      const { FEELS, PLAIN, feelOf, feelLine } = await import('./src/feel.js'), { AS_IT_FEELS, LAID_WITH } = await import('./src/physics.js');
      const T = (await import('./src/tune.js')).tuneFor((await import('./src/catalogue.js')).STOCK), one = (id, v) => feelOf({ feel: { [id]: v } }), hundred = feelOf({ feel: Object.fromEntries(FEELS.map(f => [f[0], 1])) });
      const ride = (feel, rider) => {                    // up to 20 mph, then the stick right over for a second
        const w = flat('dirt'), b = createBike(0, 0, 0, w, T); if (feel) b.feel = feel; if (rider) b.strength = rider;
        let up = 0, leant = null; while (b.vz < 8.94 && up < 40) { stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, w); up += DT; }
        for (let i = 0; i < 60; i++) { stepBike(b, { pedal: 1, brake: 0, steer: 1 }, DT, w); if (leant === null && Math.abs(b.lean) > 0.4) leant = i * DT; }
        return { up, leant, turned: Math.abs(b.heading), end: [b.x, b.z, b.lean, b.heading, b.vx, b.vz].join(), crashed: b.looped > 0 };
      };
      const base = ride(), [e0, e2] = [ride(one('exit', 0)), ride(one('exit', 2))], [g0, g2] = [ride(one('grip', 0.6)), ride(one('grip', 1.6))], [t0, t2] = [ride(one('tip', 0.5)), ride(one('tip', 2))];
      expect(ride(hundred).end === base.end && feelOf({}) === PLAIN && Object.keys(AS_IT_FEELS).every(k => PLAIN[k] === AS_IT_FEELS[k]), 'the feel dials at 100% should ride exactly as with none set');
      expect(ride(one('grip', 1.6), LAID_WITH).end === ride(null, LAID_WITH).end, 'the feel dials should not touch the rider the maps were laid out with');
      expect(e0.up > base.up * 1.4 && e2.up < base.up * 0.9 && g0.turned < base.turned * 0.75 && g2.turned > base.turned * 1.25 && t0.leant > base.leant * 1.4 && t2.leant < base.leant * 0.75, 'a corner dial on the feel card does not do what it says');
      expect(![e0, e2, g0, g2, t0, t2].some(r => r.crashed), 'a corner dial turned all the way crashes a plain turn');
      const wild = feelOf({ feel: { exit: 99, hold: -4, roam: 'x', near: NaN } });
      expect(wild.exit === 2 && wild.hold === 0.5 && wild.roam === 1 && wild.near === 1 && /Berm hold 120%/.test(feelLine({ feel: { hold: 1.2, tip: 1 } })) && !/Lean/.test(feelLine({ feel: { hold: 1.2, tip: 1 } })), 'feel dials out of range should be brought back, and the line should name only what was changed');
      console.log(`  feel card, all the way down, as it came, all the way up: 20 mph in ${[e0, base, e2].map(r => r.up.toFixed(1)).join(', ')} s; a second of full stick turns ${[g0, base, g2].map(r => (r.turned * 57.3).toFixed(0)).join(', ')} degrees; leant over in ${[t0, base, t2].map(r => r.leant.toFixed(2)).join(', ')} s`);
    }
    // The heavier the going the harder the legs dig (heavyLegs), and the automatic picks a gear up a wall and stays in it. The bigger and
    // softer the tyre, the less a rock costs, and the more the bike bounces (tyrespring.js), and it always settles.
    {
      const { stepTyres } = await import('./src/tyrespring.js'), { ROLLABLE, CLIMBABLE } = world, { tuneFor } = await import('./src/tune.js'), { STOCK, WIDE, PRESETS } = await import('./src/catalogue.js');
      const wall = slopeW(-0.25), w1 = createBike(0, 0, 0, wall); run(w1, { pedal: 1, brake: 0, steer: 0 }, 30, wall);
      const was = w1.shifts; run(w1, { pedal: 1, brake: 0, steer: 0 }, 30, wall);
      const LOG = { ...flat('dirt'), ROLLABLE, CLIMBABLE, rockUnder: (x, z) => { const d = Math.abs(z - 6); return d < 0.3 ? [0.34, 0.34 * (1 - (d / 0.3) ** 2)] : [0, 0]; } };
      const ROCK = { ...flat('dirt'), ROLLABLE, CLIMBABLE, rockUnder: (x, z) => { const d = Math.abs(z - 6); return d < 0.5 ? [0.18, 0.216 * (1 - (d / 0.5) ** 2)] : [0, 0]; } };
      const over = (build, w) => {                     // [speed lost, highest rebound past it, seconds to settle]
        const b = createBike(0, 0, 0, w, tuneFor(build)); b.vz = 5.5;
        let up = 0, calm = 0, sane = true, past = 0, before = 0, after = 0;
        for (let t = 0; t < 5; t += DT) {
          stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, w); stepTyres(b, DT, w);
          if (b.z < 5.3) before = b.vz; else if (b.z < 6.8) after = b.vz;
          sane &&= Number.isFinite(b.bob + b.nod + b.perch) && Math.abs(b.bob) < 0.46 && Math.abs(b.nod) < 0.51;
          if (b.z > 7.2 && b.grounded) { past ||= t; up = Math.max(up, b.bob); if (Math.abs(b.bob) > 0.015) calm = t - past; }
        }
        return [before - after, up, calm, sane];
      };
      const fat = WIDE['Ice Cream Truck'] ?? Object.values(WIDE).at(-1), thin = PRESETS['My Crust Romanceür'];
      const [nl, sl, fl] = [thin, STOCK, fat].map(x => over(x, LOG)), [nr, sr, fr] = [thin, STOCK, fat].map(x => over(x, ROCK));
      const still = createBike(0, 0, 0, LOG); for (let t = 0; t < 2; t += DT) { stepBike(still, { pedal: 0, brake: 0, steer: 0 }, DT, LOG); stepTyres(still, DT, LOG); }
      console.log(`  tyres (narrow, stock, fat): over an 18 cm rock at 20 km/h lose ${[nr, sr, fr].map(v => (v[0] * 3.6).toFixed(1)).join(', ')} km/h; past a log they bounce ${[nl, sl, fl].map(v => (v[1] * 100).toFixed(1)).join(', ')} cm and settle in ${[nl, sl, fl].map(v => v[2].toFixed(1)).join(', ')} s; up 25% for a minute, ${w1.shifts - was} shifts in the second half`);
      expect([nl, sl, fl, nr, sr, fr].every(v => v[3] && v[2] < 1.8) && Math.abs(still.bob) < 0.002 && Math.abs(still.nod) < 0.002, 'the bike should bounce on its tyres and settle, and stand still at a stop');
      expect(fr[0] < nr[0] * 0.8 && fl[1] > nl[1], 'a fat tyre should lose less over a rock than a narrow one, and bounce more');
      expect(w1.shifts - was < 4, 'the automatic should settle on a gear up a steep climb');
    }
    const [c10short] = ride(0.1, 1, 15), [c10, left] = ride(0.1, 1, 150), [c5] = ride(0.05, 1, 90), [d10] = ride(-0.1, 0, 60), [flatTop] = ride(0, 1, 90);
    console.log(`  on dirt: flat out ${flatTop.toFixed(0)} km/h; up 5% ${c5.toFixed(0)}, up 10% ${c10short.toFixed(0)} for the first 15 s then ${c10.toFixed(0)} (reserve ${left.toFixed(0)} J/kg left); coasting down 10% ${d10.toFixed(0)}`);
    expect(c10 > 20 && c10 < 30 && d10 > c10 * 1.7 && c10stand > c10 + 3 && c10short > c10 && flatTop > 38 && flatTop < 46, 'climbs should be slower than flats and descents, with a short-effort surge');
    const pars = SEGMENTS.map(s => s.length / s.par * 3.6);
    console.log(`  sprint pars from the physics: ${Math.min(...pars).toFixed(0)} to ${Math.max(...pars).toFixed(0)} km/h on average`);
    expect(pars.every(v => v > 10 && v < 50), 'a sprint par is out of reach or far too easy');
  }
  // The power bar (b.gearPower): full in a gear that suits the speed, low in one too hard, empty spun out.
  {
    const w = slopeW(0), inGear = (kph, cog) => { const b = createBike(0, 0, 0, w); b.vz = kph / 3.6; b.auto = false; b.cog = cog; run(b, { pedal: 1, brake: 0, steer: 0 }, 0.05, w); return b; };
    const last = NEUTRAL.cogs.length - 1, hard = inGear(6, last), easy = inGear(28, 0), auto = createBike(0, 0, 0, w);
    run(auto, { pedal: 1, brake: 0, steer: 0 }, 30, w);
    console.log(`  power bar: ${Math.round(hard.gearPower * 100)}% in top gear at 6 km/h (${hard.rpm.toFixed(0)} rpm), ${Math.round(easy.gearPower * 100)}% in the lowest at 28 km/h (${easy.rpm.toFixed(0)} rpm), ${Math.round(auto.gearPower * 100)}% on auto at ${kmh(auto).toFixed(0)} km/h (${auto.rpm.toFixed(0)} rpm)`);
    expect(hard.gearPower < 0.5 && easy.gearPower === 0 && auto.gearPower > 0.95, 'the power bar should be full in a gear that suits the speed, low in one too hard, empty spun out');
    // Spinning fast: past 95 rpm the legs make less, so shifting up pays before the spin-out. Flat out for 20 s held in one gear.
    const held = cog => { const b = createBike(0, 0, 0, w); b.auto = false; b.cog = cog; b.vz = 3; run(b, { pedal: 1, brake: 0, steer: 0 }, 20, w); return b; };
    const second = held(1), third = held(2);
    console.log(`  held in the second cog: ${kmh(second).toFixed(1)} km/h at ${second.rpm.toFixed(0)} rpm (${Math.round(second.gearPower * 100)}% power); the third: ${kmh(third).toFixed(1)} km/h at ${third.rpm.toFixed(0)} rpm`);
    expect(second.rpm > 100 && second.rpm < 138 && kmh(third) > kmh(second) + 1, 'spinning fast should lose power, so shifting up before the spin-out pays');
  }
  // Beer and cigarettes (economy.js): a beer doubles trick pay and shakes the aim; a cigarette steadies the aim and
  // takes a fifth of the sprint reserve, which comes back while riding. Smoked down, the legs fade sooner on a climb.
  {
    const E = await import('./src/economy.js');
    const st = { beers: 6, smokes: 2, buzz: 0, steady: 0, lungs: 0 };
    E.drink(st); E.drink(st); E.drink(st);
    const sober = E.shake({}), buzzed = E.shake(st), pay = E.trickPay(st, 2);
    E.smoke(st); E.smoke(st); const smoked = st.lungs, steadyBuzzed = E.shake(st), noMore = E.smoke(st);
    const calm = E.shake({ steady: 1 });
    E.wearOff(st, 300);
    console.log(`  beer: three cans buzz for ${E.BUZZ_MOST / 60} min at most (${(st.buzz + 300) / 60} here), tricks pay ${pay} for 2, aim shake x${buzzed}; a cigarette: aim shake x${calm} (x${steadyBuzzed.toFixed(1)} with beer), two take ${Math.round(smoked * 100)}% of the reserve, ${Math.round(st.lungs * 100)}% after 5 min riding`);
    expect(sober === 1 && buzzed > 1 && calm < 1 && pay === 4 && E.trickPay({}, 2) === 2 && st.buzz === E.BUZZ_MOST - 300 && Math.abs(smoked - 0.4) < 1e-9 && Math.abs(st.lungs - 0.2) < 1e-9 && !noMore,
      'beer and cigarettes should do what the shop says');
    // A sip or a drag at a time: a whole can's sips are worth one can, a whole cigarette's drags one cigarette; a half is kept.
    const sp = { beers: 1, smokes: 1 };
    E.open(sp, 'beer'); E.sip(sp); E.sip(sp); E.sip(sp);
    const halfCan = sp.can, halfBuzz = sp.buzz; let sips = 3; while (E.sip(sp)) sips++;
    E.open(sp, 'smoke'); let drags = 0; while (E.drag(sp)) drags++;
    const held = { cig: 1 }; E.burn(held, 60);
    console.log(`  sips and drags: ${sips} sips a can (half a can left after 3, ${halfBuzz / 60} min buzz), ${drags} drags a cigarette (${sp.steady / 60} min steady, ${Math.round(sp.lungs * 100)}% of the legs); a held cigarette burns ${Math.round((1 - held.cig) * 100)}% a minute`);
    expect(sips === E.SIPS && Math.abs(halfCan - 0.5) < 1e-9 && sp.buzz === E.BUZZ_LASTS && sp.empties === 1 && drags === E.DRAGS && sp.steady === E.STEADY_LASTS
      && Math.abs(sp.lungs - E.LUNGS_PER) < 1e-9 && !E.open(sp, 'beer') && held.cig > 0.4 && held.cig < 0.6, 'sips and drags should add up to the whole one');
    // Held (Finn, 2026-12-20): a sip or drag goes on as long as the button is held, in sips' worth; a whole can in one long pull,
    // a whole cigarette in one long drag, add up the same as tapping through them.
    const chug = { beers: 1, smokes: 1 }; E.open(chug, 'beer'); E.open(chug, 'smoke');
    let pulls = 0; while (E.sip(chug, 1 / 30)) pulls++; let draws = 0; while (E.drag(chug, 1 / 30)) draws++;
    console.log(`  held: a whole can in one pull (${pulls} frames of a 30th of a sip), ${(chug.buzz / 60).toFixed(1)} min buzz; a whole cigarette in one drag, ${chug.steady / 60} min steady`);
    expect(Math.abs(chug.buzz - sp.buzz) < 1e-6 && chug.empties === 1 && Math.abs(chug.steady - sp.steady) < 1e-6 && Math.abs(chug.lungs - sp.lungs) < 1e-9, 'a held sip or drag should add up like the taps');
    const w = slopeW(-0.1), climb = lungs => { const b = createBike(0, 0, 0, w); b.lungs = lungs; let most = 0; run(b, { pedal: 1, brake: 0, steer: 0, stand: 1 }, 15, w, () => { most = Math.max(most, b.reserve); }); return [kmh(b), most]; };
    const [fresh] = climb(1), [smokedUp, top] = climb(0.6);
    console.log(`  standing up 10% for 15 s: ${fresh.toFixed(1)} km/h with fresh legs, ${smokedUp.toFixed(1)} smoked down to 60% (reserve never over ${top.toFixed(0)} J/kg)`);
    expect(smokedUp < fresh - 0.5 && top <= 60 + 1e-9, 'cigarettes should shrink the sprint reserve');
    // Kinds (snacks.js; Finn, 2026-12-20: "different kinds of beer ... cigarettes ... a convenience store ... snacks and coffee ... weed ...
    // roll your own"): the house kind is whatever of the total isn't a named kind; the one picked opens; a stronger beer buzzes more;
    // a joint gets you high, not steady; a snack gives legs back (twice when high); rolling uses a paper and tobacco or weed.
    const SN = await import('./src/snacks.js');
    const kd = { beers: 6, smokes: 0 };
    SN.addBeer(kd, 'heady', 2); SN.addBeer(kd, 'highlife', 6);
    const list = SN.kinds(kd, 'beer').map(([id, n]) => `${n} ${id}`).join(', ');
    kd.now.want = { beer: 'heady' }; E.open(kd, 'beer'); while (E.sip(kd)); const heady = kd.buzz;
    const plain = { beers: 1 }; E.open(plain, 'beer'); while (E.sip(plain));
    const rl = { pantry: { papers: 2, tobacco: 1, weed: 0.6, tips: 1 } };
    const why = SN.canRoll(rl, 'bowl'), rolled = SN.roll(rl, 'rollie') && SN.roll(rl, 'joint'), cantMore = !SN.roll(rl, 'joint');
    rl.now.want = { smoke: 'joint' }; E.open(rl, 'smoke'); while (E.drag(rl));
    // A spliff (Finn, 2026-12-20: "tobacco ... a grinder and papers and tips ... roll a spliff" "And weed, of course"): weed and the pouch's
    // tobacco, or with no pouch one of your cigarettes split open; high and steady both, half as much as a joint and a cigarette.
    const sp2 = { smokes: 2, pantry: { papers: 3, weed: 0.6, tips: 1, grinder: true } };
    const split = SN.spliffTobacco(sp2), rolledSp = SN.roll(sp2, 'spliff'), afterSmokes = sp2.smokes;
    sp2.now.want = { smoke: 'spliff' }; E.open(sp2, 'smoke'); while (E.drag(sp2));
    const noTob = SN.canRoll({ pantry: { papers: 1, weed: 1 } }, 'spliff');
    console.log(`  a spliff: tobacco from ${split === 'pouch' ? 'the pouch' : `a ${split} split open`} (${afterSmokes - 1} cigarette left besides it), ${(sp2.high / 60).toFixed(1)} min high, ${(sp2.steady / 60).toFixed(1)} min steady; with no tobacco: "${noTob}"`);
    expect(rolledSp && split === SN.HOUSE_SMOKE && afterSmokes === 2 && sp2.smokes === 1 && SN.pantry(sp2).tips === 0 && Math.abs(SN.pantry(sp2).weed - 0.35) < 1e-9
      && sp2.high > 0 && sp2.high < rl.high && sp2.steady > rl.steady && noTob, 'a spliff should take weed, a paper and tobacco (or a cigarette), and do half of each');
    // Too little left says how little, not that there is none (the bag's weed card, 2026-12-23), and what is there can be rolled.
    const dregs = { pantry: { papers: 1, weed: 0.25, pipe: true } }, tooLittle = SN.canRoll(dregs, 'joint');
    expect(/0\.25 g left/.test(tooLittle) && !SN.canRoll(dregs, 'bowl') && /No weed/.test(SN.canRoll({ pantry: { papers: 1, pipe: true } }, 'joint')), `a joint from 0.25 g should say what is left: "${tooLittle}"`);
    // Papers by size (Finn, 2026-12-23: "Add different sizes of papers for the spliffs"): a longer one takes more, lasts longer and does more.
    const sized = Object.keys(SN.PAPERS).map(z => {
      const st = { smokes: 2, pantry: { weed: 2, grinder: true } }; SN.STORE.find(o => o.key === (z === 'single' ? 'papers' : `papers.${z}`)).give(st);
      const had = SN.papersOf(st, z), other = Object.keys(SN.PAPERS).find(y => y !== z), refused = SN.canRoll(st, 'spliff', other), ok = SN.roll(st, 'spliff', z), id = SN.rolledAs('spliff', z);
      const left = st.smokes - 1, used = 2 - SN.pantry(st).weed; st.now.want = { smoke: id }; E.open(st, 'smoke'); let n = 1; while (E.drag(st)) n++;
      return { z, ok: ok && !!refused && SN.papersOf(st, z) === had - 1 && Math.abs(used - SN.weedFor('spliff', z)) < 1e-9 && left === 2 - SN.PAPERS[z].tobacco && SN.SMOKES[SN.rolledAs('joint', z)].weed, used, n: SN.SMOKES[id].drags, high: st.high };
    });
    const oneCig = SN.canRoll({ smokes: 1, pantry: { papersKing: 1, weed: 1 } }, 'spliff', 'king');
    console.log(`  spliffs by paper: ${sized.map(o => `${SN.PAPERS[o.z].name} ${o.used.toFixed(2)} g, ${o.n} drags, ${(o.high / 60).toFixed(1)} min high`).join('; ')}`);
    expect(sized.length === 3 && sized.every((o, i) => o.ok && (!i || o.n > sized[i - 1].n && o.high > sized[i - 1].high)) && oneCig, 'each size of paper should roll a bigger spliff out of more');
    // Strains (Finn's names and more): the weed in the bag is the strain got last, and its kick scales how high a joint gets you.
    const highOn = name => { const st = { pantry: { papers: 1 } }; SN.addWeed(st, 1, SN.STRAINS.findIndex(t => t.name === name)); SN.roll(st, 'joint'); st.now.want = { smoke: 'joint' }; E.open(st, 'smoke'); while (E.drag(st)); return [st.high, SN.pantry(st).strain]; };
    const [mids] = highOn('Mids'), [lock, lockName] = highOn('Couch Lock 3000'), [grandpa] = highOn("Grandpa's Foot");
    console.log(`  strains: ${SN.STRAINS.length} (${SN.STRAINS.slice(0, 3).map(t => t.name).join(', ')}, ...); a joint of Mids ${(mids / 60).toFixed(1)} min high, Grandpa's Foot ${(grandpa / 60).toFixed(1)}, ${lockName} ${(lock / 60).toFixed(1)}`);
    expect(SN.STRAINS.length >= 30 && SN.STRAINS.some(t => t.name === 'Wheelchair') && lockName === 'Couch Lock 3000' && mids < grandpa && grandpa < lock, 'weed strains should differ in how high they get you');
    const bag = { pantry: { snack: { clif: 1 } } }; SN.openSnack(bag); let legs = 0, b; while ((b = SN.bite(bag)) > 0) legs += b;
    const highBag = { high: 60, pantry: { snack: { clif: 1 } } }; SN.openSnack(highBag); let legsHigh = 0; while ((b = SN.bite(highBag)) > 0) legsHigh += b;
    const cup = { pantry: { coffee: { dunkin: 1 } } }; SN.openCoffee(cup); let cupSips = 0; while (SN.sipCoffee(cup, 180)) cupSips++;
    console.log(`  kinds: a bag of ${list}; a can of Heady Topper buzzes ${(heady / 60).toFixed(1)} min against ${(plain.buzz / 60).toFixed(1)} for the house beer;`
      + ` rolled a cigarette and a joint (${SN.pantry(rl).papers} papers, ${SN.grams(SN.pantry(rl).weed)} left; no pipe: "${why}"), the joint: ${(rl.high / 60).toFixed(1)} min high, ${(rl.steady / 60).toFixed(1)} min steady;`
      + ` a Clif bar gives back ${Math.round(legs * 100)}% of the legs (${Math.round(legsHigh * 100)}% high), ${Math.round(bag.fed / 60)} min fed; an iced coffee is ${cupSips} sips, ${Math.round(cup.boost / 60)} min of boost`);
    expect(list === '6 gansett, 2 heady, 6 highlife' && heady > plain.buzz * 1.4 && rolled && cantMore && why && SN.pantry(rl).papers === 0 && SN.pantry(rl).tips === 0
      && rl.high > 0 && rl.steady < E.STEADY_LASTS && legs > 0 && Math.abs(legsHigh - 2 * legs) < 1e-9 && bag.fed > 0 && cupSips === SN.COFFEES.dunkin.sips && cup.boost > 0,
      'beer, smoke, snack and coffee kinds, and rolling, should do what the store says');
    // Bubbly and vapes (Finn, 2026-12-21: "add new beverages, like champagne etc ... and vapes lol, like a geek bar and a crave"):
    // a sparkling wine is one bottle of 12 sips that buzzes more than a can; a vape is a smoke kind that never burns away held,
    // steadies a little and costs the legs less than a cigarette; the store sells both, never splits a vape for a spliff.
    const fz = { beers: 0, smokes: 0 }; SN.addBeer(fz, 'veuve', 1); E.open(fz, 'beer'); let fzSips = 0; while (E.sip(fz)) fzSips++;
    const vp = { beers: 0, smokes: 0 }; SN.addSmoke(vp, 'geekbar', 10); E.open(vp, 'smoke'); E.burn(vp, 300); const vpHeld = vp.cig; let hits = 0; while (E.drag(vp)) hits++;
    const cg = { smokes: 1 }; E.open(cg, 'smoke'); while (E.drag(cg));
    const fzSold = SN.STORE.filter(o => o.group === 'Bubbly').length, vpSold = SN.STORE.filter(o => o.group === 'Vapes').length;
    const noSplit = SN.spliffTobacco({ smokes: 10, pantry: { smoke: { geekbar: 10 } } });
    console.log(`  bubbly and vapes: ${fzSold} sparkling wines and ${vpSold} vapes at the store; a bottle of Veuve is ${fzSips} sips, ${(fz.buzz / 60).toFixed(1)} min of buzz (a can of Gansett ${(plain.buzz / 60).toFixed(1)});`
      + ` the Geek Bar held 5 min: ${vpHeld} left, ${hits} hits, legs down ${Math.round(vp.lungs * 100)}% (a Marlboro ${Math.round(cg.lungs * 100)}%); a vape split for a spliff: ${noSplit ?? 'no'}`);
    expect(fzSips === 12 && fz.buzz > plain.buzz * 2 && fz.empties === 1 && vpHeld === 1 && hits === SN.SMOKES.geekbar.drags && vp.lungs < cg.lungs && vp.steady > 0
      && fzSold >= 3 && vpSold >= 4 && !noSplit && Object.values(SN.SMOKES).filter(k => k.vape).every(k => k.burn === 0 && k.pack > 0 && k.shape), 'bubbly and vapes should do what the store says');
    // The store's aisles (Finn, 2026-12-21: "categories, so it's not just like all the items at once"): every thing on the counter
    // is in exactly one aisle, and no aisle is empty (but Fishing, whose lures activities.js adds).
    const inAisles = SN.STORE.map(o => SN.AISLES.filter(a => a.groups.includes(o.group)).length);
    console.log(`  store aisles: ${SN.AISLES.map(a => `${a.name} ${SN.STORE.filter(o => a.groups.includes(o.group)).length}`).join(', ')}`);
    expect(inAisles.every(n => n === 1) && SN.AISLES.every(a => a.tackle || SN.STORE.some(o => a.groups.includes(o.group))), 'every store item should be in one aisle');
    // Sitting (Finn, 2026-12-20): packable chairs, and the camp stove sat down: a meal cooked and eaten in bites, a pot of coffee
    // into a mug and sipped. The corner store sells the food and the stove.
    const CA = await import('./src/camp.js'), PK = await import('./src/packing.js');
    const camper = { stove: true, beans: 1, pantry: { meal: { ramen: 1 } }, camp: { chair: 'helinox' } };
    const noStove = SN.canCook({ pantry: {} }, 'coffee'), cooked = SN.cook(camper, 'ramen'), again = SN.canCook(camper, 'ramen');
    let mealLegs = 0; while ((b = SN.bite(camper)) > 0) mealLegs += b;
    const brewed = SN.cook(camper, 'coffee'); let mugSips = 0; while (SN.sipCoffee(camper, 180)) mugSips++;
    const outOf = SN.canCook(camper, 'coffee'), sold = ['meal.ramen', 'meal.chili', 'stove'].every(k => SN.STORE.some(o => o.key === k)) && !SN.STORE.some(o => o.key === 'snack.ramen' || o.key === 'coffee.stove');
    const chairPacked = PK.things(camper).some(t => t.key === 'chair');
    console.log(`  sitting: ${Object.keys(CA.CHAIRS).length} chairs (${Object.values(CA.CHAIRS).map(c => `${c.name} ${Math.round(c.seat * 100)} cm`).join(', ')}); ramen gives back ${Math.round(mealLegs * 100)}% of the legs and ${Math.round(camper.fed / 60)} min fed (a Clif bar ${Math.round(legs * 100)}%);`
      + ` stove coffee is ${mugSips} sips, ${Math.round(camper.boost / 60)} min of boost; no stove: "${noStove}"; out of beans: "${outOf}"`);
    expect(cooked && brewed && noStove && outOf && !SN.pantry(camper).meal.ramen && again && mealLegs > legs && mugSips === SN.COFFEES.stove.sips && camper.boost > 0 && sold && chairPacked
      && Object.values(CA.CHAIRS).every(c => c.seat > 0 && c.seat < 0.5), 'sitting: chairs, cooking and brewing on the stove should work');
    // Coffee by hand (Finn, 2026-12-24): an AeroPress and a pour over, each bought once, a pot of beans into a mug of its own.
    const brews = Object.entries(SN.BREWERS).map(([id, B]) => {
      const st = { stove: true, beans: 1, pantry: {} }, offer = SN.STORE.find(o => o.key === `brewer.${id}`), without = SN.canCook(st, id);
      offer?.give(st);
      const made = SN.cook(st, id); let n = 0; while (SN.sipCoffee(st, 180)) n++;
      expect(made && st.beans === 0 && n === SN.COFFEES[B.makes].sips && (id === 'coffee' ? !offer && !without : offer.once(st) && without) && Math.abs(B.steps.reduce((a, q) => a + q[1], 0) - 1) < 1e-9
        && B.steps.every(q => q[2]) && SN.brewStep(id, 1)[0] === B.steps.at(-1)[0] && SN.kindNumber('coffee', B.makes) < 128, `making coffee with the ${B.name} should work`);
      return `${B.name} ${B.time} s, ${n} sips, ${(st.boost / 60).toFixed(1)} min`;
    });
    console.log(`  coffee: ${brews.join('; ')}`);
  }
  // Progressive steering: a gentle weave (a third of the stick) is bars first. The turn starts at once while
  // the lean takes over half a second to come in, at less than half the speed it does for full steer (which goes on leaning as the
  // rider commits to the corner, so the two are compared by how fast, not by how long).
  {
    const lag = steer => { const [b, w] = at('dirt', 25); let lean = -1, t = 0;
      run(b, { pedal: 1, brake: 0, steer }, 1.5, w); const goal = Math.abs(b.lean);
      const [c, cw] = at('dirt', 25);
      for (; t < 1.5 && lean < 0; t += DT) { stepBike(c, { pedal: 1, brake: 0, steer }, DT, cw); if (Math.abs(c.lean) >= 0.9 * goal) lean = t; }
      return [goal, lean]; };
    const [g1, l1] = lag(0.3), [g2, l2] = lag(1);
    const [w0, ww] = at('dirt', 25); stepBike(w0, { pedal: 1, brake: 0, steer: 0.3 }, DT, ww); stepBike(w0, { pedal: 1, brake: 0, steer: 0.3 }, DT, ww);
    const early = Math.abs(w0.heading) / (2 * DT), leanEarly = Math.abs(w0.lean);
    console.log(`  a gentle weave (30% steer) at 25 km/h: ${(g1 * 57.3).toFixed(0)}° of lean, 90% of it in ${l1.toFixed(2)} s (full steer ${(g2 * 57.3).toFixed(0)}° in ${l2.toFixed(2)} s); the bars turn it ${(early * 57.3).toFixed(0)}°/s in the first 2 frames with ${(leanEarly * 57.3).toFixed(1)}° of lean`);
    expect(l1 > 0.5 && g1 / l1 < g2 / l2 / 2 && early > 0.05, 'small steering should start with the bars and lean in gently');
  }
  // Hops: from a standstill the bike goes up and comes down level; at speed on flat it lands near level.
  {
    const hopAt = speed => { const w = flat('dirt'), b = createBike(0, 0, 0, w); b.vz = speed; let most = 0, landing = 0, up = false;
      stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: 1, hopHeld: 1 }, DT, w);
      for (let t = 0; t < 2; t += DT) { const air = !b.grounded; stepBike(b, { pedal: 0, brake: 0, steer: 0, hopHeld: 1 }, DT, w);
        if (air) { up = true; most = Math.max(most, Math.abs(b.pitch)); if (b.grounded) landing = b.pitch; } }
      return [most, landing, up]; };
    const [still, stillLand, flew] = hopAt(0), [, runLand] = hopAt(5.5);
    console.log(`  hop from a standstill: pitched at most ${(still * 57.3).toFixed(0)}°, lands at ${(stillLand * 57.3).toFixed(0)}°; hop at 20 km/h lands at ${(runLand * 57.3).toFixed(0)}° (minus is nose down)`);
    expect(flew && still < 0.3 && Math.abs(stillLand) < 0.1 && runLand > -0.15, 'a hop should come down level, not nose first');
  }
  // Weight at the pop and in the air (2026-12-20): the stick back makes it a bunny hop (higher) that lands in a manual, forward in
  // the air lands on the front wheel and rolls a nose manual; pedalling with the stick forward over the hop changes nothing.
  {
    const hopWith = (lean0, leanAir, pedal = 0) => { const w = flat('road'), b = createBike(0, 0, 0, w); b.vz = 6; let top = 0, landed = null, nose = 0, trick = '';
      run(b, { pedal: 0, brake: 0, steer: 0, lean: lean0 }, 0.3, w);
      stepBike(b, { pedal, brake: 0, steer: 0, lean: lean0, hop: 1, hopHeld: 1 }, DT, w);
      for (let t = 0; t < 4; t += DT) { const air = !b.grounded, mid = t < 0.1 && leanAir < 0 && !pedal ? 0 : leanAir;
        stepBike(b, { pedal, brake: 0, steer: 0, lean: mid, hopHeld: 1 }, DT, w);
        top = Math.max(top, b.y); if (air && b.grounded && !landed) landed = { wheelie: b.wheelie, nose: b.nose };
        if (landed) nose = Math.max(nose, b.noseRun); if (b.trick) { trick = b.trick; b.trick = ''; } }
      return { top, ...landed, run: nose, trick, down: b.looped }; };
    const level = hopWith(0, 0), bunny = hopWith(1, 1), nosed = hopWith(0, -1), stickPedal = hopWith(-1, -1, 1);
    console.log(`  hop ${level.top.toFixed(2)} m, bunny hop (stick back first) ${bunny.top.toFixed(2)} m, landing front up ${(bunny.wheelie * 57.3).toFixed(0)}°; stick forward in the air lands back wheel up ${(nosed.nose * 57.3).toFixed(0)}° and rolls ${nosed.run.toFixed(0)} m on the front wheel (${nosed.trick || 'no trick'}); pedalled with the stick over the same hop: back wheel up ${(stickPedal.nose * 57.3).toFixed(0)}°`);
    expect(bunny.top > level.top * 1.15 && bunny.top < level.top * 1.4 && bunny.wheelie > 0.15 && !level.wheelie && !level.nose, 'a hop with the stick back should go higher and land front up; a level hop should not change');
    expect(nosed.nose > 0.15 && nosed.run > 8 && nosed.trick === 'Nose manual!' && !nosed.down && !stickPedal.nose && !stickPedal.down, 'stick forward in the air should land and roll on the front wheel, but not for a rider pedalling with the stick');
    // Rear pivot: front up at a walk, steering swings the bike round its back wheel.
    const w = flat('road'), b = createBike(0, 0, 0, w); b.vz = 1.5; b.wheelie = 0.6; const h0 = b.heading; let got = '';
    for (let t = 0; t < 1.2; t += DT) { b.wheelie = Math.max(b.wheelie, 0.6); stepBike(b, { pedal: 0, brake: 0, steer: 1, lean: 1 }, DT, w); }
    for (let t = 0; t < 2; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0, rear: 1 }, DT, w); if (b.trick) got = b.trick; }
    console.log(`  rear pivot: front up at a walk, full steer for 1.2 s swings it ${(Math.abs(b.heading - h0) * 57.3).toFixed(0)}° (${got || 'no trick'})`);
    expect(Math.abs(b.heading - h0) > 1.4 && got === 'Rear pivot!', 'steering with the front wheel up at a walk should pivot the bike on its back wheel');
    // Spins and fakie (2026-12-20): the hop held with the stick hard over is a 180 that lands rolling backwards; a tapped hop with
    // the same stick is still a whip; a second one (a half cab) lands forwards again; a turnout or running out of speed ends it.
    const spin = (held, steer, secs = 3) => { const w = flat('road'), b = createBike(0, 0, 0, w); b.vz = 6; const tricks = [];
      const one = input => { stepBike(b, { pedal: 0, brake: 0, steer: 0, ...input }, DT, w); if (b.trick) { tricks.push(b.trick); b.trick = ''; } };
      const go = (input, t) => { for (let i = 0; i < t / DT; i++) one(input); };
      const hop = () => { one({ steer, hop: 1, hopHeld: 1 }); let flew = false; for (let i = 0; i < 200 && !(flew && b.grounded); i++) { one({ steer, hopHeld: held }); flew ||= !b.grounded; } };
      const face = () => { const a = b.heading + b.flip, v = Math.hypot(b.vx, b.vz); return (Math.sin(a) * b.vx + Math.cos(a) * b.vz) / v; };   // 1 pointing the way it rolls, -1 backwards
      hop(); go({}, secs); return { b, tricks, go, hop, face }; };
    const one = spin(1, 1), whip = spin(0, 1);
    const faceOne = one.face(), rolling = Math.hypot(one.b.vx, one.b.vz), ran = one.b.fakieRun;
    one.hop(); one.go({}, 1); const cab = one.tricks.join(' '), faceCab = one.face(), fakieCab = one.b.fakie;
    const out = spin(1, 1, 1); out.go({ lean: 1, steer: 1 }, 0.1); out.go({}, 0.6); const outFace = out.face();
    const stop = spin(1, 1, 1), drawn = stop.b.heading + stop.b.flip; stop.go({ rear: 0.8 }, 6); const stopTurn = Math.cos(stop.b.heading + stop.b.flip - drawn);
    console.log(`  180: hop held, stick over at 22 km/h: ${cab}; rolled ${ran.toFixed(0)} m backwards, still doing ${(rolling * 3.6).toFixed(0)} km/h after 3 s; tapped hop with the same stick: ${whip.tricks.join(' ') || 'nothing'}, ${whip.b.fakie ? 'fakie' : 'forwards'}${whip.b.looped ? ', down' : ''}; turnout: ${out.tricks.join(' ')}; braked to a stop in fakie it ${stop.b.fakie ? 'is still fakie' : 'ends, facing as it was'}`);
    expect(cab === '180! Fakie! Half cab!' && faceOne < -0.9 && faceCab > 0.9 && !fakieCab && rolling > 3 && !one.b.looped, 'a held hop with the stick over should land a 180 rolling backwards, and a second one should land forwards');
    expect(!whip.b.fakie && !whip.tricks.includes('180!') && whip.face() > 0.9 && !whip.b.looped, 'a tapped hop with the stick over should stay a whip');
    expect(out.tricks.includes('Fakie turnout!') && !out.b.fakie && outFace > 0.9 && !stop.b.fakie && stopTurn > 0.9 && Math.hypot(stop.b.vx, stop.b.vz) < 1, 'fakie should end with a turnout (facing forwards) or at a stop (still facing back)');
    // Stalls (2026-12-20): hopped onto a log with both brakes held the bike stops on it and balances; a hop pops off, with the
    // stick back into fakie; without the brakes the same hop rides on over.
    const logAt = 10, logWorld = { ...flat('dirt'), rockUnder: (x, z) => { const d = Math.abs(z - logAt); return d < 0.3 ? [0.34, 0.34 * (1 - (d / 0.3) ** 2)] : [0, 0]; } };
    const stallFrom = (z0, brakes, air = {}) => { const b = createBike(0, z0, 0, logWorld); b.vz = 4; let name = '';
      stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: 1, hopHeld: 1 }, DT, logWorld);
      for (let t = 0; t < 1.6; t += DT) { stepBike(b, { pedal: 0, steer: 0, hopHeld: 1, front: brakes, rear: brakes, ...air }, DT, logWorld); if (b.trick) { name = b.trick; b.trick = ''; } }
      return { b, name }; };
    const names = []; let first = null;
    for (let z0 = 5.6; z0 < 8.05; z0 += 0.1) { const r = stallFrom(z0, 1); names.push(r.b.stall ? r.name : ''); if (r.b.stall) first ??= z0; }
    const window = names.filter(Boolean).length / 10, kinds = [...new Set(names.filter(Boolean))];
    const free = stallFrom(first, 0), sat = stallFrom(first, 1); let held = 0;
    for (let t = 0; t < 12 && sat.b.stall; t += DT, held = t) stepBike(sat.b, { pedal: 0, steer: Math.max(-1, Math.min(1, -sat.b.stallLean * 4 - sat.b.stallRate)), front: 1, rear: 1 }, DT, logWorld);
    const handsOff = stallFrom(first, 1); let fellAt = handsOff.b.stallT;
    for (let t = 0; t < 12 && handsOff.b.stall; t += DT, fellAt += DT) stepBike(handsOff.b, { pedal: 0, steer: 0, front: 1, rear: 1 }, DT, logWorld);
    const drop = stallFrom(first, 1); stepBike(drop.b, { pedal: 0, steer: 0, hop: 1, hopHeld: 1, lean: 1, front: 1, rear: 1 }, DT, logWorld); const dropTrick = drop.b.trick;
    run(drop.b, { pedal: 0, brake: 0, steer: 0 }, 1.2, logWorld);
    run(handsOff.b, { pedal: 0, brake: 0, steer: 0 }, 0.5, logWorld);
    console.log(`  stall: a held hop at 14 km/h with both brakes lands a stall from ${window.toFixed(1)} m of take-off spots (${kinds.join(', ')}); without brakes it ${free.b.stall ? 'stalls' : 'rides on'}; balanced with the stick it holds ${held >= 11.9 ? 'for 12 s and more' : `${held.toFixed(1)} s`}, hands off a foot is down after ${fellAt.toFixed(1)} s; hop with the stick back: ${dropTrick}, ${drop.b.fakie ? 'rolling fakie' : 'not fakie'}`);
    expect(window >= 0.8 && kinds.includes('Stall!') && kinds.includes('Front wheel stall!') && kinds.includes('Rear wheel stall!') && !free.b.stall && free.b.z > logAt + 0.5, 'a hop onto a log with both brakes held should stall on it, and ride on without them');
    expect(held >= 11.9 && fellAt > 1 && fellAt < 11 && !handsOff.b.stall && handsOff.b.foot && dropTrick === 'Fakie drop!' && drop.b.fakie && Math.hypot(drop.b.vx, drop.b.vz) > 1.5, 'a stall should balance with the stick, tip over left alone, and pop off backwards into fakie');
    // Flips (2026-12-22): the hop held with the stick right back or forward, off something with the air for it. An ordinary hop, a
    // tapped one, a stick already forward from pedalling, and a spin never go over; let go early it comes level, half way round it is a crash.
    const flip = (vy, input, { hop = 1, pushed = null } = {}) => { const w = flat('dirt'), b = createBike(0, 0, 0, w), stick = pushed === null ? {} : input; let trick = '', most = 0, crash = '', air = 0;
      for (let t = 0; t < pushed; t += DT) stepBike(b, { pedal: 0, brake: 0, steer: 0, ...input }, DT, w);   // pushed: s the stick has been held so on the ground before the hop
      b.vz = 8;
      stepBike(b, { pedal: 0, brake: 0, steer: 0, ...stick, hop: 1, hopHeld: 1 }, DT, w); if (vy) b.vy = vy;
      for (let t = 0; t < 4 && !(air && b.grounded); t += DT) { const on = air > 0.05 || pushed !== null;   // else the stick is centred for a moment after take-off
        stepBike(b, { pedal: 0, brake: 0, steer: 0, hopHeld: hop, ...(on ? typeof input === 'function' ? input(air) : input : {}) }, DT, w);
        if (!b.grounded) air += DT; most = Math.max(most, Math.abs(b.flipOver)); if (b.trick) { trick = b.trick; b.trick = ''; } if (b.crash) crash ||= b.crash; }
      return { trick, crash: b.looped ? crash : '', most, air, face: b.flipOver, b }; };
    const back = flip(6.3, { lean: 1 }), front = flip(6.3, { lean: -1 }), keys = flip(6.3, { over: true }), two = flip(10.5, { lean: 1 }), twoF = flip(10.5, { lean: -1 });
    const never = [flip(0, { lean: 1 }), flip(0, { lean: -1 }), flip(0, { over: true }), flip(6.3, { lean: 1 }, { hop: 0 }), flip(6.3, { lean: -1 }, { pushed: 1 }), flip(6.3, { over: true }, { pushed: 1 }), flip(6.3, { lean: 0.6 }), flip(6.3, { steer: 1, lean: 1 }), flip(6.3, a => ({ lean: a > 0.6 ? 1 : 0 }))];
    const lip = [0, 0.2, 0.4].flatMap(s => [flip(6.3, { lean: -1 }, { pushed: s }), flip(6.3, { over: true }, { pushed: s })]);   // pushed at the lip, or just before it (Finn, 2026-12-23: "front flips don't seem to work")
    expect(lip.every(f => f.trick === 'Front flip!' && !f.crash), 'the stick pushed forward at the lip, or just before it, should front flip');
    const early = flip(6.3, a => ({ lean: a < 0.28 ? 1 : 0 })), half = flip(6.3, a => ({ lean: a < 0.6 ? 1 : 0 }));
    console.log(`  flips: ${back.air.toFixed(2)} s of air, hop held: stick back ${back.trick || back.crash}, forward ${front.trick || front.crash}, W ${keys.trick || keys.crash}; ${two.air.toFixed(1)} s: ${two.trick || two.crash}, ${twoF.trick || twoF.crash}; let go early it turned ${(early.most * 57.3).toFixed(0)}° and came down ${early.crash || 'level'}, half way round ${half.crash || half.trick || 'level'}; hops, taps, spins and a stick still forward from pedalling turn it at most ${(Math.max(...never.map(n => n.most)) * 57.3).toFixed(0)}°`);
    expect(back.trick === 'Backflip!' && front.trick === 'Front flip!' && keys.trick === 'Front flip!' && two.trick === 'Double backflip!' && twoF.trick === 'Double front flip!' && ![back, front, keys, two, twoF].some(f => f.crash), 'a held hop with the stick back or forward and the air for it should flip, land and pay');
    expect(never.every(n => n.most === 0 && !/flip/.test(n.trick)), 'an ordinary hop, a tapped one, a spin or a stick still forward from pedalling should never flip the bike');
    expect(early.most > 0.1 && !early.crash && !early.trick && half.crash && !half.trick, 'a flip let go early should come back level, and one let go half way should not be landed');
    const wire = await import('./src/net.js'), flown = wire.unpack(wire.pack({ ...back.b, flipOver: -4 })).b; expect(Math.abs(flown.flipOver + 4) < 0.03, 'a friend should see how far round your flip is');
    // Foot off (2026-12-20): the walk button in the air takes a foot off; back on before the landing it is a trick, still off it is a foot down.
    const footOff = keep => { const w = flat('road'), b = createBike(0, 0, 0, w); b.vz = 6; let name = '', t = 0, dabbed = false;
      stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: 1, hopHeld: 1 }, DT, w);
      for (; t < 2; t += DT) { stepBike(b, { pedal: 0, brake: 0, steer: 0, hopHeld: 1, walk: !b.grounded && t > 0.1 && t < 0.4 || keep ? 1 : 0 }, DT, w); if (b.trick) { name = b.trick; b.trick = ''; } dabbed ||= b.dab; }
      return { name, dabbed }; };
    const offOn = footOff(false), offStill = footOff(true);
    const { TRICKS: LIST, which, landed: listLanded, tick: listTick } = await import('./src/tricklist.js');
    const paid = ['Wingover!', 'Barrel roll!', 'Loop!', 'Wheelie, 30 m!', 'Manual, 20 m!', 'Skid, 12 m!', 'Big air, 1.0 s!', 'Tabletop!', 'Whip!', 'Nose-pivot!', 'Backwards, 12 m!', 'Skinny!', 'Log ride!', 'Pedal grind!', 'Chainring slide!', 'Long grind!', 'Fakie grind!', 'Rail stall!', 'Chainring stall!',
      ...[...(await import('node:fs')).readFileSync(new URL('./src/physics.js', import.meta.url), 'utf8').matchAll(/'([A-Z0-9][^']*!)'/g)].map(m => m[1])];
    const unlisted = paid.filter(w => !which(w)), unpaid = LIST.filter(t => !paid.some(w => which(w) === t)).map(t => t[1]);
    const save0 = {}, a1 = listLanded(save0, '180!'), a2 = listLanded(save0, 'Fakie!'), a3 = listLanded(save0, 'Half cab!'), a4 = (listTick(1, true, false), listTick(1, false, false), listLanded(save0, '180!')), ended = listTick(1, false, true);
    console.log(`  foot off: off and back on in the air: ${offOn.name || 'nothing'}; still off at the landing: ${offStill.name || 'no trick'}, ${offStill.dabbed ? 'a foot down' : 'no foot down'}. Trick list: ${LIST.length} tricks, every paid trick on it${unlisted.length ? ' but ' + unlisted.join(', ') : ''}; a first 180 pays ${a1.extra} more, the third move of a line ${a3.extra} more, a repeat ${a4.extra}; the line ends at ${ended} with a foot down, best ${save0.trickLine}`);
    expect(offOn.name === 'Foot off!' && !offStill.name && offStill.dabbed, 'a foot off in the air should pay when it is back on before the landing, and be a foot down when it is not');
    expect(!unlisted.length && !unpaid.length && a1.extra === 2 && a2.extra === 2 && a3.extra === 3 && a4.extra === 0 && ended === 4 && save0.trickLine === 4 && which('Fakie turnout!')[0] === 'turnout', `the trick list should hold every paid trick${unpaid.length ? ' (never paid: ' + unpaid.join(', ') + ')' : ''}, pay a first time and count lines`);
    // Livelier (Finn, 2026-12-25: "still feels a little slow. and more tricks and better handling ... more jibs and stuff"). Quick back up to speed, no faster flat out;
    // the bumpers in the air, the poses, several tricks in a jump, pushing off a trunk, a slash; a hop just after the lip, out of squashed legs, and out of fakie on the pedals.
    {
      const { LAID_WITH } = await import('./src/physics.js'), get = (rider, stand) => { const w = flat('dirt'), b = createBike(0, 0, 0, w); if (rider) b.strength = rider; let t = 0; while (kmh(b) < 32 && t < 40) { stepBike(b, { pedal: 1, brake: 0, steer: 0, stand }, DT, w); t += DT; } return t; };
      const quick = get(null, 0), laid = get(LAID_WITH, 0);
      const road = flat('road'), drop = { ...flat('road'), height: (x, z) => z < 0 ? 0 : z < 6 ? z / 3 : -3 };   // the second a lip with a long way down
      const at = (t, when) => Math.abs(t - when) < DT / 2;
      const jump = (w, v, ask, secs = 3, z = 0) => { const b = createBike(0, z, 0, w); b.vz = v; const got = []; let air = 0, off = 0, down = false;
        for (let t = 0; t < secs; t += DT) { if (b.grounded) off = 0; else { off += DT; air += DT; } stepBike(b, { pedal: 0, brake: 0, steer: 0, ...ask(t, b, off) }, DT, w); down ||= !!b.looped;
          if (b.trick) { got.push([...b.combo, b.trick].join(' + ')); b.trick = ''; b.combo = []; } }
        return { b, air, down, got: got.join(' | ') }; };
      const flatHop = extra => jump(road, 7, t => ({ hop: t < DT, hopHeld: 1, ...extra(t) }), 2);
      const lip = extra => { let from = -1; return jump(drop, 8, (t, b) => { const now = from < 0 && b.z > 5.6; if (now) from = t; return { hop: now, hopHeld: from >= 0, ...(from >= 0 && !now ? extra(t - from) : {}) }; }, 3, -3); };
      const bar = flatHop(t => ({ shift: at(t, 0.05) ? 1 : 0 })), tail = flatHop(t => ({ shift: at(t, 0.05) ? -1 : 0 })), gear = bar.b.queued.rear;
      const pose = stick => jump(drop, 8, (t, b, off) => off > 0.1 && off < 0.7 ? { walk: 1, ...stick } : {}, 3, -3);
      const poses = [pose({ lean: 1 }), pose({ lean: -1 }), pose({ steer: 1 })];
      const both = lip(t => ({ shift: at(t, 0.1) || at(t, 0.3) ? 1 : 0, ...(t > 0.95 && t < 1.25 ? { walk: 1, lean: 1 } : {}) }));
      const settled = jump(road, 7, t => ({ hop: t < DT, hopHeld: 1, steer: t < 1 ? 1 : 0 }), 1.6);
      const pedalled = jump(road, 7, t => ({ hop: t < DT, hopHeld: 1, steer: t < 0.75 ? 1 : 0, pedal: t > 1 ? 1 : 0 }));
      const tree = { ...flat('road'), blocked: (x, z) => z > 4 ? [0, -1, z - 4] : null }, bonk = jump(tree, 6, t => ({ hop: at(t, 0.35), hopHeld: t > 0.35 && t < 1.5 }), 2);
      const slash = jump(road, 8, t => t > 0.2 && t < 0.75 ? { rear: 1, steer: 1 } : {});
      const rolledOff = jump(drop, 8, () => ({}), 3, -3), hopAt = z => { let done = false; return jump(drop, 8, (t, b) => { const now = !done && b.z > z; done ||= now; return { hop: now, hopHeld: done }; }, 3, -3); }, late = hopAt(6.4), tooLate = hopAt(7.6);
      const plain = flatHop(() => ({})), squashed = jump(road, 7, t => ({ stand: t < 0.12, hop: at(t, 0.1), hopHeld: t > 0.1 }), 2);
      console.log(`  livelier: 0 to 32 km/h on dirt in ${quick.toFixed(1)} s (${laid.toFixed(1)} for the rider the maps were laid with); in a flat hop ${bar.got || 'no barspin'} ${tail.got || 'no tailwhip'}, gears moved ${gear}; poses ${poses.map(q => q.got || 'none').join(' / ')}; off a lip ${both.got || 'nothing'}`);
      console.log(`    a 180 held too long lands ${settled.got || 'nothing'}, ${settled.down ? 'down' : 'up'}; pedalled out of fakie: ${pedalled.b.fakie ? 'still backwards' : 'forwards'} at ${kmh(pedalled.b).toFixed(0)} km/h; ${bonk.got || 'no bonk'} ${slash.got || 'no slash'}; off a lip ${rolledOff.air.toFixed(2)} s in the air, hopped just after it ${late.air.toFixed(2)}, too late ${tooLate.air.toFixed(2)}; hop out of squashed legs ${squashed.air.toFixed(2)} s against ${plain.air.toFixed(2)}`);
      expect(quick < 5 && quick < laid * 0.6, 'the bike should be quick back up to a trail pace');
      expect(bar.got.includes('Barspin!') && tail.got.includes('Tailwhip!') && !bar.down && !tail.down && !gear && !bar.b.queued.front, 'the bumpers in the air should be a barspin and a tailwhip, both landed in a held flat hop, and change no gear');
      expect(['No-hander!', 'Superman!', 'Can-can!'].every((n, i) => poses[i].got.includes(n) && !poses[i].down), 'the walk button and the stick in the air should be a no-hander, a superman and a can-can');
      expect(both.got.includes('Double barspin!') && both.got.includes('No-hander!') && both.got.includes(' + ') && !both.down, 'a jump with several tricks in it should land all of them');
      expect(settled.got.includes('180!') && !settled.down && !pedalled.b.fakie && kmh(pedalled.b) > 8, 'a spin held too long should settle at the half turn, and a push on the pedals ride out of fakie');
      expect(bonk.got.includes('Bonk!') && !bonk.down && slash.got.includes('Slash!') && !slash.down, 'pushing off a trunk in the air is a bonk, and a short kicked skid a slash');
      const { ready } = await import('./src/grind.js'), rail = { ...road, GRINDS: [ready({ kind: 'rail', solid: true, pts: [[0, 0.42, 3.6], [0, 0.42, 20]] })] }, onto = jump(rail, 7, t => ({ hop: t < DT, hopHeld: t < 0.7, shift: at(t, 0.05) ? 1 : 0 }), 4);
      console.log(`    a barspin onto a rail: ${onto.got || 'nothing'}`);
      expect(/grind!/.test(onto.got) && onto.got.includes('Barspin!') && !onto.down, 'a barspin onto a rail should pay for both');
      expect(late.air > rolledOff.air + 0.2 && Math.abs(tooLate.air - rolledOff.air) < 0.05 && squashed.air > plain.air + 0.03, 'a hop just after a lip should still go, a late one not, and one out of squashed legs go higher');
    }
    // Rollback: a stoppie held to a stop, then the brake let go with the weight back, rolls away backwards.
    const rw = flat('road'), rb = createBike(0, 0, 0, rw); rb.vz = 15 / 3.6; run(rb, { pedal: 0, brake: 0, steer: 0, front: 1, lean: -1 }, 0.9, rw); const noseAt = rb.nose;
    run(rb, { pedal: 0, brake: 0, steer: 0, front: 0, lean: 1 }, 0.3, rw);
    console.log(`  rollback: from a stoppie (back wheel up ${(noseAt * 57.3).toFixed(0)}°), brake off and weight back: ${rb.fakie ? `rolling backwards at ${(Math.hypot(rb.vx, rb.vz) * 3.6).toFixed(0)} km/h` : 'nothing'}`);
    expect(rb.fakie && rb.trick === 'Rollback!' && Math.hypot(rb.vx, rb.vz) > 1.2, 'letting a stoppie go with the weight back should roll the bike backwards');
  }
  // A tap of the key (0.1 s) turns the bike a little, not a lot.
  const [tap, tapW] = at('dirt', 25);
  run(tap, { pedal: 1, brake: 0, steer: 1 }, 0.1, tapW); run(tap, { pedal: 1, brake: 0, steer: 0 }, 1, tapW);
  console.log(`  a 0.1 s tap of steer at 25 km/h turns the bike ${(-(tap.heading) * 57.3).toFixed(0)}°`);
  expect(Math.abs(tap.heading) > 0.05 && Math.abs(tap.heading) < 0.5, 'a tap of steer should be a small correction');
  // Grass: full steer asks only a little past what the tyres hold, so it slides a little instead of spinning out.
  const slide = surface => { const [b, w] = at(surface, 25); let most = 0; run(b, { pedal: 1, brake: 0, steer: 1 }, 1.5, w, () => { most = Math.max(most, Math.abs(turnRate(b))); }); return most; };
  console.log(`  full steer at 25 km/h slides sideways at most ${slide('road').toFixed(2)} m/s on pavement, ${slide('dirt').toFixed(2)} on dirt, ${slide('grass').toFixed(2)} on grass`);
  // Grip budget: braking hard in the middle of a dirt corner washes it wide.
  const corner = brake => { const [b, w] = at('dirt', 25); run(b, { pedal: 0, brake: 0, steer: 1 }, 0.4, w); let most = 0; run(b, { pedal: 0, brake, steer: 1 }, 0.5, w, () => { most = Math.max(most, Math.abs(turnRate(b))); }); return most; };
  console.log(`  mid-corner on dirt at 25 km/h: sliding ${corner(0).toFixed(2)} m/s off the brakes, ${corner(1).toFixed(2)} m/s with both brakes hard on`);
  expect(corner(1) > corner(0) + 0.5, 'braking in a corner should cost grip');
  // Pumping a row of rollers (0.55 m high, 5 m long, like the pump track) without pedalling.
  const rollers = { ...flat('dirt'), height: (x, z) => z > 0 && z < 60 ? 0.275 * (1 - Math.cos(2 * Math.PI * z / 5)) : 0 };
  const pumpRun = pump => {
    const b = createBike(0, -3, 0, rollers); b.vz = 6;
    let stand = 0;
    for (let t = 0; b.z < 60 && t < 30; t += DT) {
      const z = ((b.z % 5) + 5) % 5;
      if (pump) stand = z > 3.7 && z < 4.2 ? 1 : 0;        // push as the back of each roller bottoms out into the dip
      stepBike(b, { pedal: 0, brake: 0, steer: 0, stand }, DT, rollers);
    }
    return Math.hypot(b.vx, b.vz);
  };
  const coasted = pumpRun(false), pumped = pumpRun(true);
  console.log(`  12 rollers entered at 6.0 m/s, no pedalling: coasting leaves ${coasted.toFixed(1)} m/s, pumping each one leaves ${pumped.toFixed(1)} m/s`);
  expect(pumped > coasted + 2 && pumped > 4.5, 'pumping rollers should keep the speed up');
  const held = createBike(0, -3, 0, rollers); held.vz = 6; for (let t = 0; held.z < 60 && t < 30; t += DT) stepBike(held, { pedal: 0, brake: 0, steer: 0, stand: 1 }, DT, rollers);
  expect(Math.hypot(held.vx, held.vz) < pumped - 0.5, 'just holding stand should not pump');
  // The button is the legs both ways (2026-12-20): pressed into each dip and let go over each crest keeps the speed; held, soft
  // legs keep some of it; a manual carries through; and tapping in no rhythm at all still beats sitting.
  const legs = how => { const b = createBike(0, -3, 0, rollers); b.vz = 6; let up = 0;
    for (let t = 0; b.z < 60 && t < 30; t += DT) { const ph = ((b.z % 5) + 5) % 5 / 5; stepBike(b, { pedal: 0, brake: 0, steer: 0, ...how(ph, t) }, DT, rollers); if (b.wheelie > 0.15) up += DT; }
    return [Math.hypot(b.vx, b.vz), up]; };
  const [rhythm] = legs(ph => ({ stand: ph > 0.75 || ph < 0.25 ? 1 : 0 })), [late] = legs(ph => ({ stand: ph > 0.9 || ph < 0.4 ? 1 : 0 })), [blind] = legs((ph, t) => ({ stand: (t * 1.2) % 1 < 0.5 ? 1 : 0 }));
  const [heldV] = legs(() => ({ stand: 1 })), [manualV, manualUp] = legs(() => ({ lean: 1 }));
  console.log(`  the same rollers: in rhythm ${rhythm.toFixed(1)} m/s, 0.15 of a roller late ${late.toFixed(1)}, tapped blind ${blind.toFixed(1)}, standing held ${heldV.toFixed(1)}, a manual ${manualV.toFixed(1)} (front up ${manualUp.toFixed(1)} s), seated ${coasted.toFixed(1)}`);
  expect(rhythm > 5.5 && late > 5 && blind > coasted + 2 && heldV > coasted + 2 && heldV < rhythm - 0.5 && manualV > 4.5 && manualUp > 5, 'standing up and sitting down should pump rollers, held should pump some, and a manual should carry through');
  // Landings: off a 1.5 m ledge at 8 m/s, onto flat ground and onto a 35% landing ramp.
  const land = slope => {
    const w = { ...flat('dirt'), height: (x, z) => z < 0 ? 1.5 : z < 3 ? 0 : -(z - 3) * slope };
    const b = createBike(0, -4, 0, w); b.vz = 8;
    let impact = 0;
    run(b, { pedal: 0, brake: 0, steer: 0 }, 1.6, w, () => { impact = Math.max(impact, b.impact); });
    return [Math.hypot(b.vx, b.vz), impact];
  };
  const w0 = { ...flat('dirt'), height: (x, z) => z < 0 ? 1.5 : 0 }, ref = createBike(0, -4, 0, w0); ref.vz = 8;
  const [flatV, flatHit] = land(0), [rampV, rampHit] = land(0.35);
  { // standing, the legs soak up a third of the landing
    const w = { ...flat('dirt'), height: (x, z) => z < 0 ? 1.5 : 0 }, b = createBike(0, -4, 0, w); b.vz = 8; let hit = 0;
    run(b, { pedal: 0, brake: 0, steer: 0, stand: 1 }, 1.6, w, () => { hit = Math.max(hit, b.impact); });
    console.log(`  the same flat landing standing: ${hit.toFixed(1)} m/s into the ground (seated ${flatHit.toFixed(1)})`);
    expect(hit < flatHit * 0.8, 'standing should soften a landing');
  }
  console.log(`  off a 1.5 m ledge at 8 m/s: onto flat ground it lands at ${flatHit.toFixed(1)} m/s into the ground and rolls on at ${flatV.toFixed(1)}; onto a 35% ramp ${rampHit.toFixed(1)} m/s and ${rampV.toFixed(1)}`);
  expect(rampHit < flatHit * 0.75 && rampV > flatV + 1, 'landing on a downslope should be softer and faster than landing flat');
  // Frames: how quickly each one steers, from its head angle, trail and wheelbase.
  const quick = PARTS.frame.map(f => { const t = tuneFor(withPart(STOCK, "frame", f.id)); return [f.name, t.quick, t.trail, t.wheelbase, t.lift]; }).sort((a, b) => b[1] - a[1]);
  const row = ([n, q, tr, wb, l]) => `${n} (steering ${q.toFixed(2)}, trail ${(tr * 1000).toFixed(0)} mm, wheelbase ${(wb * 1000).toFixed(0)} mm, front lifts ${l.toFixed(2)})`;
  console.log(`  quickest-steering frame: ${row(quick[0])}\n  calmest: ${row(quick[quick.length - 1])}`);
  expect(quick.every(([, q, tr]) => q >= 0.7 && q <= 1.4 && tr > 0.02 && tr < 0.12), 'a frame has odd steering numbers');
  // The two wheels track apart: in a steady turn the back tyre runs inside the front's line. And each frame
  // answers a gentle weave its own way: the quickest turns more in the first fifth of a second than the calmest.
  {
    const circle = frame => { const t = frame ? tuneFor(withPart(STOCK, 'frame', frame)) : undefined, w = flat('road'), b = createBike(0, 0, 0, w, t); b.vz = 15 / 3.6;
      const fr = [], rr = []; run(b, { pedal: 0.3, brake: 0, steer: 0.6 }, 12, w, tt => { if (tt > 4) { const h = (b.tune.wheelbase) / 2; fr.push([b.x + Math.sin(b.heading) * h, b.z + Math.cos(b.heading) * h]); rr.push([b.x - Math.sin(b.heading) * h, b.z - Math.cos(b.heading) * h]); } });
      const radius = pts => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.reduce((a, p) => a + Math.hypot(p[0] - cx, p[1] - cz), 0) / pts.length; };
      return [radius(fr), radius(rr)]; };
    const [front, rear] = circle();
    const early = id => { const w = flat('dirt'), b = createBike(0, 0, 0, w, tuneFor(withPart(STOCK, 'frame', id))); b.vz = 20 / 3.6; run(b, { pedal: 1, brake: 0, steer: 0.4 }, 0.2, w); return Math.abs(b.heading) * 57.3; };
    const qId = PARTS.frame.find(f => f.name === quick[0][0]).id, cId = PARTS.frame.find(f => f.name === quick[quick.length - 1][0]).id;
    console.log(`  a steady turn at 15 km/h: the front tyre runs a ${front.toFixed(2)} m circle, the back ${rear.toFixed(2)} m, ${((front - rear) * 100).toFixed(0)} cm inside; a 40% weave at 20 km/h turns the ${quick[0][0]} ${early(qId).toFixed(1)}° in 0.2 s, the ${quick[quick.length - 1][0]} ${early(cId).toFixed(1)}°`);
    expect(front - rear > 0.03 && early(qId) > early(cId) * 1.15, 'the back wheel should track inside the front, and frames should answer the bars differently');
  }
  // Manual: coasting from 25 km/h with the weight back, the front comes up with no pedalling and stays up until the speed runs out.
  const [mb, mw] = at('road', 25);
  let manualled = 0, manualTop = 0; const mz = mb.z;
  run(mb, { pedal: 0, brake: 0, steer: 0, lean: 1 }, 15, mw, () => { if (mb.wheelie > 0.15) manualled = mb.z - mz; manualTop = Math.max(manualTop, mb.wheelie); });
  const [nb, nw] = at('road', 25); run(nb, { pedal: 0, brake: 0, steer: 0, lean: 0 }, 1, nw);
  console.log(`  manual from 25 km/h, coasting with the weight back: front up to ${(manualTop * 57.3).toFixed(0)}°, held for ${manualled.toFixed(0)} m${mb.looped ? ', looped out' : ''}`);
  expect(manualTop > 0.3 && manualTop < 0.7 && manualled > 15 && !mb.looped && nb.wheelie === 0, 'a manual should lift the front with no pedalling and hold it a while');
  // Stoppie and nose-pivot: front brake hard from 15 km/h, then steer once stopped.
  const [sb, sw] = at('road', 15); let noseTop = 0;
  run(sb, { pedal: 0, brake: 0, steer: 0, front: 1, lean: -1 }, 0.9, sw, () => { noseTop = Math.max(noseTop, sb.nose); });
  const h0 = sb.heading; let pivotTrick = '';
  run(sb, { pedal: 0, brake: 0, steer: 1, front: 1, lean: -1 }, 1, sw, () => { pivotTrick ||= sb.trick; });
  run(sb, { pedal: 0, brake: 0, steer: 0 }, 0.6, sw, () => { pivotTrick ||= sb.trick; });
  console.log(`  stoppie from 15 km/h, front brake and weight forward: back wheel up ${(noseTop * 57.3).toFixed(0)}°; steering pivots it ${(Math.abs(sb.heading - h0) * 57.3).toFixed(0)}° round the front wheel (${pivotTrick || 'no trick'})`);
  expect(noseTop > 0.15 && Math.abs(sb.heading - h0) > 1.4 && pivotTrick === 'nose-pivot' && !sb.looped, 'a stoppie should lift the back wheel and pivot on the front');
  // Stopped: a foot goes down and the bike stays put, whatever the brakes and the stick do (it used to back up and swing round
  // its back wheel with R2 held); stand held instead is a track stand, kept up by moving the stick against the tip.
  {
    const [fb, fw] = at('road', 4);
    run(fb, { pedal: 0, brake: 0, steer: 0, front: 0.6, rear: 0.6 }, 2, fw);
    const x0 = fb.x, z0 = fb.z, footed = fb.foot;
    run(fb, { pedal: 0, brake: 0, steer: 1, front: 0, rear: 1 }, 2, fw);
    run(fb, { pedal: 0, brake: 0, steer: -1, front: 1, rear: 0 }, 2, fw);
    const crept = Math.hypot(fb.x - x0, fb.z - z0);
    run(fb, { pedal: 0, brake: 0, steer: 0, back: 1 }, 1.5, fw);
    const backed = Math.hypot(fb.x - x0, fb.z - z0) - crept;
    const stand = (gain, lag) => {
      const [tb, tw] = at('road', 0); run(tb, { pedal: 0, brake: 0, steer: 0 }, 0.5, tw);
      const seen = []; let held = 0, paid = '';
      stepBike(tb, { pedal: 0, brake: 0, steer: 0, stand: 1 }, DT, tw);   // up off the planted foot
      for (let t = 0; t < 20 && !tb.foot; t += DT, held = t) {
        seen.push([tb.trackLean, tb.trackRate]); const [l, r] = seen[Math.max(0, seen.length - lag)];
        stepBike(tb, { pedal: 0, brake: 0, steer: Math.max(-1, Math.min(1, -gain * (l + 0.25 * r))), stand: 1 }, DT, tw); paid ||= tb.trick;
      }
      return [held, paid];
    };
    const [alone] = stand(0, 1), [kept, paid] = stand(2.5, 12);
    console.log(`  stopped: foot ${footed < 0 ? 'left' : 'right'} down; brakes and stick held 4 s moved it ${crept.toFixed(2)} m; stick back walks it back ${backed.toFixed(1)} m`);
    console.log(`  track stand: left alone a foot comes down after ${alone.toFixed(1)} s; balanced with 0.2 s reactions it stays up ${kept.toFixed(0)} s (${paid || 'no trick'})`);
    expect(footed && crept < 0.05 && backed > 1, 'stopped, a foot should go down and the bike stay put unless backed up with the stick');
    expect(alone > 0.4 && alone < 2 && kept >= 19.9 && paid === 'Track stand!', 'a track stand should fall without balancing and hold with it');
  }
  const [bb, bw] = at('road', 30); run(bb, { pedal: 0, brake: 1, steer: 0 }, 3, bw);
  expect(!bb.looped, 'an ordinary hard stop on the flat should not throw the rider over the bars');
  // Tabletop: off a 1.5 m ledge at 8 m/s, lay it over with stand and steer, then straighten it before landing (or don't).
  const table = straighten => {
    const w = { ...flat('dirt'), height: (x, z) => z < 0 ? 1.5 : -(z) * 0.35 };
    const b = createBike(0, -4, 0, w); b.vz = 8; let trick = '', most = 0;
    for (let t = 0; t < 1.6; t += DT) {
      const air = !b.grounded && t > 0.3, lateAir = air && b.y - w.height(b.x, b.z) < 1.1;
      stepBike(b, { pedal: 0, brake: 0, steer: air && !(straighten && lateAir) ? 1 : 0, stand: air ? 1 : 0 }, DT, w);
      trick ||= b.trick; most = Math.max(most, b.tableMost);
    }
    return [trick, b.looped > 0, most];
  };
  const [clean, , tableMost] = table(true), [, sideways] = table(false);
  console.log(`  tabletop off a 1.5 m ledge: laid over ${(tableMost * 57.3).toFixed(0)}°; straightened in time it lands as a ${clean || 'nothing'}, left laid over it ${sideways ? 'washes out' : 'lands fine'}`);
  expect(clean === 'tabletop' && sideways, 'tabletops should land straight or wash out');
  // Whip: off the same ledge, steer in the air to kick the bike sideways. Let go in time and it lines up for a
  // clean landing (a trick); hold it to the ground and it drifts out of the landing, scrubbing straight.
  const whip = (hold, ledge = 1.5) => {
    const w = { ...flat('dirt'), height: (x, z) => z < 0 ? ledge : -(z) * 0.35 };
    const b = createBike(0, -4, 0, w); b.vz = 8; let trick = '', most = 0, landed = -1, straight = -1, t = 0, flew = false, up = 0;
    for (; t < 2.5; t += DT) {
      const air = !b.grounded && t > 0.3, lateAir = air && b.y - w.height(b.x, b.z) < 1.1;
      stepBike(b, { pedal: 0, brake: 0, steer: air && (hold || !lateAir) ? hold || 1 : 0 }, DT, w);
      trick ||= b.trick; most = Math.max(most, Math.abs(b.drift));
      flew ||= !b.grounded; if (landed < 0 && !b.grounded) up += DT;
      if (flew && b.grounded && landed < 0) landed = t;
      if (landed >= 0 && straight < 0 && !b.landDrift) straight = t - landed;
    }
    return { trick, most, up, crashed: b.looped > 0, straight, kmh: kmh(b) };
  };
  const cleanWhip = whip(0), heldWhip = whip(0.75), fullWhip = whip(1.2);
  console.log(`  whip off a 1.5 m ledge: kicked out ${(cleanWhip.most * 57.3).toFixed(0)}°, let go in time it lands ${cleanWhip.crashed ? 'in a crash' : 'clean'}; held to the ground at ${(heldWhip.most * 57.3).toFixed(0)}° it drifts out straight in ${heldWhip.straight.toFixed(2)} s (${heldWhip.crashed ? 'crashed' : 'rides away'} at ${heldWhip.kmh.toFixed(0)} km/h, clean ${cleanWhip.kmh.toFixed(0)}); held further it ${fullWhip.crashed ? 'goes down' : 'lands'}`);
  console.log(`  whips by air: ${[0.5, 1.5, 3].map(h => { const w = whip(0, h); return `${w.up.toFixed(2)} s ${w.trick || 'nothing'}`; }).join(', ')} (paid from ${WHIP_AIR} s)`);
  expect([0.5, 1.5, 3].every(h => { const w = whip(0, h); return (w.trick === 'whip') === (w.up >= WHIP_AIR); }) && whip(0, 0.5).trick !== 'whip', 'a whip should count only with enough air');
  expect(whip(0, 3).trick === 'whip' && !cleanWhip.crashed && !heldWhip.crashed && heldWhip.straight > 0.2 && heldWhip.straight < 1 && heldWhip.kmh < cleanWhip.kmh && fullWhip.crashed, 'a whip should line up when let go, drift out of a crossed-up landing, and crash when landed too far across');
  // Skid on a descent: the hips go out quickly once the back locks.
  { const w = slopeW(0.15), b = createBike(0, 0, 0, w); b.vz = 35 / 3.6; b.pitch = Math.atan(-0.15); let t = 0;
    while (Math.abs(b.drift) < 0.8 * 0.42 && t < 2) { stepBike(b, { pedal: 0, brake: 0, steer: 1, rear: 0.7 }, DT, w); t += DT; }
    console.log(`  skid down a 15% slope from 35 km/h, rear brake at 70% and full steer: the back is most of the way out in ${t.toFixed(2)} s`);
    expect(t < 0.4, 'a skid on a descent should kick the back out quickly'); }
  // Dab: hard braking mid-corner on dirt slides; holding it washes out, a foot down saves it.
  const slideOut = dabIt => { const [b, w] = at('dirt', 40); run(b, { pedal: 0, brake: 0, steer: 1 }, 0.4, w); run(b, { pedal: 0, brake: 1, steer: 1, walk: dabIt ? 1 : 0 }, 1.5, w); return b; };
  const washed = slideOut(false), saved = slideOut(true);
  console.log(`  braking hard mid-corner on dirt from 40 km/h: held on, ${washed.looped ? washed.crash : 'it holds'}; with a foot dabbed, ${saved.looped ? saved.crash : 'saved'}`);
  expect(washed.looped && !saved.looped, 'a long slide should wash out and a dab should save it');
  {   // The DualSense trigger reports (triggers.js): the checksum, the zones packed and read back, and each transport's size.
    const T = await import('./src/triggers.js');
    expect(T.crc32(new TextEncoder().encode('123456789')) === 0xcbf43926, 'the CRC-32 should match the standard check value');
    const e = T.effect('lever'), on = e[1] | e[2] << 8, bits = e[3] + e[4] * 256 + e[5] * 65536 + e[6] * 16777216;
    expect(e[0] === 0x21 && T.LEVER.every((s, i) => (on >> i & 1 ? (Math.floor(bits / 2 ** (3 * i)) & 7) + 1 : 0) === s), 'the lever feel should unpack to the strengths it was made from');
    const usb = T.report(T.effect('lever'), T.effect('off'), false), bt = T.report(T.effect('buzz'), T.effect('lever'), true, 1);
    expect(usb.id === 0x02 && usb.data.length === 62 && usb.data[0] === 0x0c && usb.data[10] === 0x21 && usb.data[21] === 0x05, 'the USB trigger report should be 62 bytes with only the trigger flags set');
    expect(bt.id === 0x31 && bt.data.length === 77 && bt.data[1] === 0x10 && bt.data[12] === 0x26 && bt.data[23] === 0x21, 'the Bluetooth trigger report should be 77 bytes, tagged, effects two bytes on');
    console.log('  DualSense trigger reports: checksum, zones and sizes as the controller wants them');
  }
  // Wet trails: less grip on dirt, more drag in mud; knobby tyres keep more of it.
  const wetGrip = (wet, knob) => { const w = flat('dirt'), b = createBike(0, 0, 0, w, { ...createBike(0, 0, 0, w).tune, knob }); b.wet = wet; b.vz = 25 / 3.6; let most = 0, h = Math.atan2(b.vx, b.vz); run(b, { pedal: 0, brake: 0, steer: 1 }, 1, w, () => { const d = Math.atan2(b.vx, b.vz); most = Math.max(most, Math.hypot(b.vx, b.vz) * Math.abs(d - h) / DT); h = d; }); return most / 9.8; };   // how hard the path actually bends
  console.log(`  wet dirt, full steer at 25 km/h: corners at up to ${wetGrip(0, 0.8).toFixed(2)} g dry, ${wetGrip(1, 0.95).toFixed(2)} g soaked on knobbies, ${wetGrip(1, 0.1).toFixed(2)} g soaked on slicks`);
  expect(wetGrip(1, 0.1) < wetGrip(1, 0.95) && wetGrip(1, 0.95) < wetGrip(0, 0.8) - 0.1, 'wet trails should cost grip, slicks most');
  // Seasons: snow drags narrow tyres and a fat tyre floats; packed snow on pavement and a frozen pond are slick
  // unless the tyres are studded.
  {
    const { tuneFor } = await import('./src/tune.js'), { STOCK } = await import('./src/catalogue.js');
    const fatRig = { ...STOCK, frame: 'surly-pugsley', brakes: 'hope-tech-3-e4', rims: 'surly-marge-lite', tyres: 'surly-nate' }, studRig = { ...STOCK, tyres: 'nokian-extreme-294' };
    const ride = (build, surface, snow) => { const w = flat(surface), b = createBike(0, 0, 0, w, tuneFor(build)); b.snow = snow; run(b, { pedal: 1, brake: 0, steer: 0 }, 40, w); const top = kmh(b), z0 = b.z; while (b.vz > 0) stepBike(b, { pedal: 0, brake: 1, steer: 0 }, DT, w); return [top, b.z - z0]; };
    const [stockSnow] = ride(STOCK, 'dirt', 0.6), [fatSnow] = ride(fatRig, 'dirt', 0.6), [stockDry] = ride(STOCK, 'dirt', 0), [fatDry] = ride(fatRig, 'dirt', 0);
    const [, iceStop] = ride(STOCK, 'ice', 0), [, studIce] = ride(studRig, 'ice', 0), [, glaze] = ride(STOCK, 'road', 1), [, studGlaze] = ride(studRig, 'road', 1);
    console.log(`  snow on a dirt trail (0.6 deep): stock bike ${stockSnow.toFixed(1)} km/h flat out, Pugsley on Nates ${fatSnow.toFixed(1)} (dry: ${stockDry.toFixed(1)} and ${fatDry.toFixed(1)}); stop on a frozen pond: ${iceStop.toFixed(1)} m, on studs ${studIce.toFixed(1)} m; on snowy pavement ${glaze.toFixed(1)} m, on studs ${studGlaze.toFixed(1)} m`);
    expect(fatSnow > stockSnow * 1.2 && fatDry < stockDry && stockSnow < stockDry * 0.8, 'snow should slow a narrow tyre and a fat one float, and a fat one should be slower on dry dirt');
    expect(studIce < iceStop / 2.5 && studGlaze < glaze * 0.75, 'studded tyres should stop far shorter on ice and packed snow');
    const { seasonAt, HOLD } = await import('./src/seasons.js');
    const L = Object.fromEntries(Object.entries(HOLD).filter(([, t]) => t != null).map(([k, t]) => [k, seasonAt(t)]));
    console.log(`  the year: ${Object.entries(L).map(([k, y]) => `${k} snow ${y.snow.toFixed(2)}, mud ${y.mud.toFixed(2)}, leaves ${y.leaves.toFixed(2)}${y.frozen ? ', ponds frozen' : ''}`).join('; ')}`);
    expect(L.winter.frozen && L.winter.snow > 0.8 && L.spring.mud > 0.6 && !L.summer.frozen && L.summer.leaves === 1 && L.autumn.turn === 1 && L.autumn.leaves === 1 && L.autumn.snow === 0, 'the year should hold snow and ice in winter, mud in spring, and autumn should look as it always did');
    // Climates (climate.js): each island reads the same calendar its own way.
    const { CLIMATES, climateOf, auroraAt } = await import('./src/climate.js'), { MAPS } = await import('./src/maps.js'), { SKIES } = await import('./src/weather.js');
    const days = C => { const o = { snow: 0, ice: 0, mud: 0 }; for (let t = 0; t < 12; t += 0.02) { const y = seasonAt(t, C); if (y.snow > 0.3) o.snow += 0.02; if (y.frozen) o.ice += 0.02; if (y.mud > 0.6) o.mud += 0.02; } return o; };
    const NE = days(null), by = Object.fromEntries(Object.entries(CLIMATES).map(([id, C]) => [id, days(C)]));
    console.log(`  months of lying snow, ice and mud: New England ${NE.snow.toFixed(1)}, ${NE.ice.toFixed(1)}, ${NE.mud.toFixed(1)}; ${Object.entries(by).map(([id, o]) => `${id} ${o.snow.toFixed(1)}, ${o.ice.toFixed(1)}, ${o.mud.toFixed(1)}`).join('; ')}`);
    for (const [id, C] of Object.entries(CLIMATES)) {
      const K = C.keys, first = seasonAt(0, C), last = seasonAt(11.9999, C);
      expect(id in MAPS && K[0].t === 0 && K.at(-1).t === 12 && K.every((k, i) => !i || k.t > K[i - 1].t), `${id}'s climate: its months run 0 to 12 in order, on a real map`);
      expect(['snow', 'mud', 'leaves', 'turn', 'fresh', 'fall', 'showers'].every(k => K.every(q => q[k] >= 0 && (k === 'showers' ? q[k] < 2 : q[k] <= 1)) && (k === 'turn' || k === 'fresh' || Math.abs(first[k] - last[k]) < 0.01)), `${id}'s climate: numbers in range, and the year joins up`);
      expect(C.water.length === 12 && (!C.odds || Math.abs(Object.keys(SKIES).reduce((n, k) => n + (C.odds[k] ?? 0), 0) - 1) < 1e-9), `${id}'s climate: twelve water temperatures and skies that add up to one`);
    }
    expect(by.driftless.snow > NE.snow && by.driftless.ice > NE.ice && by.highland.snow > 0.5 && by.highland.snow < NE.snow && !by.highland.ice && !by.redwood.snow && !by.strade.snow && !by.volcano.snow && !by.volcano.ice && !by.strade.ice && by.fattire.snow > 2.5 && !by.fattire.ice && !by.tutorial.snow && !by.tutorial.ice && !by.tutorial.mud && CLIMATES.fattire.keys.every(k => k.leaves === 1),
      'climates: the Driftless should have more winter than New England, Highland Isle less and no ice, the warm islands none, and Fat Tire Island a snowy winter under green palms');
    expect(seasonAt(4, CLIMATES.volcano).leaves === 1 && seasonAt(10.5, CLIMATES.volcano).leaves === 1 && auroraAt(10, climateOf('fells')) === 1 && auroraAt(0.2, climateOf('highland')) > 0.1 && !auroraAt(10, CLIMATES.volcano), 'climates: the tropics are green all year, and the northern lights keep to the north');
    // The sun: 12 hours at the equinox everywhere, long summer days in the north and short winter ones, hardly any change in the
    // tropics; it rises east and sets west, is south at noon outside the tropics, and the sun's own hours join up over a day.
    const { sunAt, sunTimes, sunHour, nightHours, lightAt } = await import('./src/climate.js');
    for (const id of ['fells', ...Object.keys(CLIMATES)]) {
      const C = climateOf(id), len = t => { const { rise, set } = sunTimes(t, C); return set - rise; };
      if (MAP_ID === 'fourwinds') console.log(`  sun, ${C.name}: ${len(3.63).toFixed(1)} h in June, ${len(9.63).toFixed(1)} h in December; noon ${Math.round(sunAt(12, 3.63, C).up * 180 / Math.PI)}\u00b0 and ${Math.round(sunAt(12, 9.63, C).up * 180 / Math.PI)}\u00b0 up`);
      expect(Math.abs(len(0.63) - 12) < 0.01 && len(3.63) > 12.9 && len(9.63) < 11.2 && len(9.63) > 7.5, `climates: ${C.name}'s days are the wrong length`);
      for (let t = 0; t < 12; t += 0.5) {
        const { rise, set } = sunTimes(t, C), { bed, up, wake } = nightHours(t, C);
        expect(Math.abs(sunAt(rise, t, C).up) < 1e-6 && Math.abs(sunAt(set, t, C).up) < 1e-6 && sunAt(rise, t, C).east > 0 && sunAt(set, t, C).east < 0 && lightAt(sunAt(12, t, C).up) > 0.99, `climates: ${C.name}'s sun is wrong at ${t}`);
        expect(Math.abs(sunHour(rise, t, C) - 6) < 1e-6 && Math.abs(sunHour(set, t, C) - 18) < 1e-6 && Math.abs(sunHour(12, t, C) - 12) < 1e-6 && Math.abs(sunHour(23.9999, t, C) - sunHour(0, t, C) - 24) < 0.01, `climates: ${C.name}'s hours by the sun don't join up at ${t}`);
        expect(bed >= 18 && bed <= 21 && up > 2 && wake >= 5 && wake < 9 && lightAt(sunAt(wake, t, C).up) > 0.5, `climates: bed time or waking is wrong in ${C.name} at ${t}`);
      }
    }
    // How the day goes by (clock.js): always the settings' length, most of it daylight and little of it dark; a frame's step and the
    // minutes to an hour agree; and the year moves one stop a night, only at night.
    {
      const { hoursIn, minutesTo, turnYear, nextStop, wakeYear, monthSays, TURN } = await import('./src/clock.js'), { MONTHS } = await import('./src/seasons.js');
      const split = (t, C) => { const o = { day: 0, gold: 0, dark: 0 }; for (let h = 0; h < 24; h += 0.05) { const up = sunAt(h + 0.025, t, C).up * 180 / Math.PI; o[up > 8 ? 'day' : up > -6 ? 'gold' : 'dark'] += minutesTo(h, h + 0.05, t, {}, C); } return o; };
      for (const id of ['fourwinds', ...Object.keys(CLIMATES)]) {
        const C = climateOf(id), S = [0.5, 3.5, 9.5].map(t => split(t, C));
        if (MAP_ID === 'fourwinds') console.log(`  a day in ${C.name}, minutes of daylight, low sun and dark: ${S.map((o, i) => `${['March', 'June', 'December'][i]} ${o.day.toFixed(1)}, ${o.gold.toFixed(1)}, ${o.dark.toFixed(1)}`).join('; ')}`);
        expect(S.every(o => Math.abs(o.day + o.gold + o.dark - 30) < 0.1 && o.dark < 9.5 && o.day + o.gold > 20) && S[0].dark < 6, `clock: ${C.name}'s day is the wrong shape`);
      }
      const s = { clock: 7, year: 7.5, settings: { daynight: true } }, seenAt = [], turns = [];
      let secs = 0, moved = 0;
      for (let d = 0; d < 12; ) {
        const was = s.year, h0 = s.clock;
        s.clock = (s.clock + hoursIn(0.05, s.clock, s.year, s.settings)) % 24; secs += 0.05;
        if (turnYear(s)) turns.push(s.year);
        if (s.year !== was && (s.clock < TURN[0] || s.clock > TURN[1] + 0.05)) moved++;
        if (s.clock < h0) d++;
        if (h0 < 12 && s.clock >= 12) seenAt.push(MONTHS[Math.floor(s.year)]);
      }
      console.log(`  a year at the default pace: ${(secs / 60).toFixed(0)} min for 12 midnights; at noon: ${seenAt.join(', ')}`);
      expect(new Set(seenAt).size === 12 && seenAt[0] === 'October' && !moved && turns.length >= 11 && turns.every(t => Math.abs(t % 1 - 0.5) < 1e-9) && Math.abs(secs / 60 - 353) < 8, 'clock: a year should be twelve days, a month each, turning only at night');
      for (const id of ['fourwinds', ...Object.keys(CLIMATES)]) if (MAP_ID === 'fourwinds') console.log(`  mornings, ${climateOf(id).name}: ${MONTHS.map((m, i) => monthSays((i + 11.5) % 12, i + 0.5, climateOf(id))).join(' / ')}`);
      const night = { clock: 21, year: 7.5, settings: { daynight: true } }, late = { ...night, clock: 5, year: 8.5 };
      expect(wakeYear(night) === 8.5 && wakeYear(late) === 8.5 && nextStop(7.93, {}) === 8.5 && nextStop(11.5, {}) === 0.5 && nextStop(7.5, { monthDays: 2 }) === 8 && wakeYear({ ...night, settings: { daynight: true, seasons: 'winter' } }) === 7.5, 'clock: the next month, or the held one, is not what it should be');
      expect(NE.snow > 1.7 && NE.snow < 2.5, 'seasons: two of New England\'s twelve days should be winter');
    }
    const pond = WATERS[0], [px, pz] = [pond.p[0], pond.p[1]];
    let wx = null, wz = null;
    for (let r = 1; r < 200 && wx === null; r++) for (let a = 0; a < 16; a++) { const x = px + r * Math.cos(a * 0.39), z = pz + r * Math.sin(a * 0.39); if (surfaceAt(x, z) === 'water') { wx = x; wz = z; break; } }
    const wading = height(wx, wz);
    world.setFrozen(true);
    const iceAt = [surfaceAt(wx, wz), height(wx, wz)];
    world.setFrozen(false);
    console.log(`  a frozen ${pond.name ?? 'pond'}: the surface is ${iceAt[0]}, ${(iceAt[1] - wading).toFixed(2)} m above wading depth`);
    expect(iceAt[0] === 'ice' && Math.abs(iceAt[1] - (pond.y - 0.05)) < 0.01 && surfaceAt(wx, wz) === 'water', 'a frozen pond should be ice at the water level, and open again after');
    // Seasons inside one map (zones.js, 2026-12-22): longer snow at its cold end and little at its warm one, the middle keeping the
    // island's own year, no step between neighbours, and each water frozen or open by itself. Every other map has one season all over.
    {
      const Z = await import('./src/zones.js'), { CLIMATE } = await import('./src/climate.js');
      const winter = (x, z) => { let n = 0; for (let t = 0; t < 12; t += 0.02) if (Z.seasonHere(t, x, z).snow > 0.3) n += 0.02; return n; };
      const H = world.HALF, spots = [];
      let step = 0;
      for (let x = -H + 50; x < H; x += 100) for (let z = -H + 50; z < H; z += 100) { spots.push([Z.chillAt(x, z), x, z]); step = Math.max(step, Math.abs(Z.chillAt(x + 25, z) - Z.chillAt(x, z)), Math.abs(Z.chillAt(x, z + 25) - Z.chillAt(x, z))); }
      spots.sort((a, b) => a[0] - b[0]);
      const warm = spots[0], cold = spots.at(-1), [w, m, c] = [winter(warm[1], warm[2]), winter(world.SPAWN.x, world.SPAWN.z), winter(cold[1], cold[2])];
      if (!Z.ZONE) expect(!warm[0] && !cold[0] && Z.LEVELS === 1 && [0, 3.3, 7.5, 10.5].every(t => JSON.stringify(Z.seasonHere(t, 500, -500)) === JSON.stringify(seasonAt(t, CLIMATE)) && Z.frozenNow(Z.seasonsAt(t)) === seasonAt(t, CLIMATE).frozen) && !Z.endsSay(0.5), 'zones: a map with one season should have it all over');
      else {
        const slight = MAP_ID === 'wheelhouse', say = Array.from({ length: 12 }, (_, i) => Z.endsSay(i + 0.5));
        console.log(`  seasons by place: snow lies ${c.toFixed(1)} months at the cold end, ${m.toFixed(1)} at the start, ${w.toFixed(1)} at the warm end; chill changes at most ${step.toFixed(2)} in 25 m; ${say.filter(Boolean).length} mornings say so`);
        expect(c > m + (slight ? 0.2 : 1.5) && w < m - (slight ? 0.05 : 1), 'zones: the cold end should have more winter than the start, and the warm end less');
        expect(slight ? c - w < 1.6 : w < 0.1, 'zones: ' + (slight ? 'the ends should differ only slightly' : 'the warm end should have next to no snow'));
        expect(step < 0.3, 'zones: the season jumps from one place to the next');
        for (const t of [9.5, 10.5, 0.5]) {
          const ice = Z.frozenNow(Z.seasonsAt(t));
          world.setFrozen(ice);
          let wrong = 0, n = 0;
          for (let x = -H + 7; x < H; x += 23) for (let z = -H + 7; z < H; z += 23) { const s = surfaceAt(x, z), i = s === 'ice' || s === 'water' ? world.WATERS.findIndex(q => Math.abs(height(x, z, false) - (q.y - (s === 'ice' ? 0.05 : 0.6))) < 1e-6 && ice[world.WATERS.indexOf(q)] === (s === 'ice')) : 0; if (s === 'ice' || s === 'water') n++; if (i < 0) wrong++; }
          expect(!wrong && n > 20 && world.WATERS.every((q, i) => !ice[i] || !Z.ZONE.open?.includes(q.name)), `zones: ${wrong} of ${n} wet spots at month ${t} are neither ice nor water at their own level, or the sea froze`);
          world.setFrozen(false);
        }
        expect(!world.isFrozen() && say.filter(Boolean).length >= (slight ? 1 : 4), 'zones: the water should be open again after, and the mornings say where it differs');
      }
    }
    const part = (slot, id) => PARTS[slot].find(p => p.id === id);
    expect(why('tyres', part('tyres', 'surly-nate'), STOCK) && why('rims', part('rims', 'surly-marge-lite'), STOCK) && !why('rims', part('rims', 'surly-marge-lite'), fatRig) && !why('tyres', part('tyres', 'surly-nate'), fatRig),
      'fat tyres and rims should go on a fat bike and nothing else');
  }
}

console.log('\nWind (wind.js; the game sets b.wind where the bike is):');
{
  const cruise = wind => { const w = flat('dirt'), b = createBike(0, 0, 0, w); b.wind = wind; run(b, { pedal: 1, brake: 0, steer: 0 }, 40, w); return kmh(b); };
  const still = cruise(null), head = cruise([0, -5]), tail = cruise([0, 5]), cross = cruise([5, 0]);
  console.log(`  flat out on flat dirt: still air ${still.toFixed(1)} km/h; into a 5 m/s headwind ${head.toFixed(1)}, with it behind ${tail.toFixed(1)}, across ${cross.toFixed(1)}`);
  expect(head < still - 4 && tail > still + 3 && cross < still && cross > head, 'a headwind should slow the bike, a tailwind speed it up, a crosswind cost a little');
  const coast = wind => { const w = flat('road'), b = createBike(0, 0, 0, w); b.vz = 5; b.wind = wind; run(b, { pedal: 0, brake: 0, steer: 0 }, 60, w); return b.z; };
  const coastStill = coast(null), coastTail = coast([0, 8]);
  const parked = (() => { const w = flat('road'), b = createBike(0, 0, 0, w); b.wind = [0, 8]; run(b, { pedal: 0, brake: 0, steer: 0 }, 10, w); return b.z; })();
  console.log(`  coasting on pavement from 18 km/h: ${coastStill.toFixed(0)} m in still air, ${coastTail.toFixed(0)} m with an 8 m/s wind behind; standing still in it the bike moves ${parked.toFixed(2)} m`);
  expect(coastTail > coastStill * 1.3 && parked === 0, 'a tailwind should carry a rolling bike further, but not blow away a stopped one');
  // In the air: a crosswind drifts a jump a little.
  const drift = (() => { const w = flat('dirt'), b = createBike(0, 0, 0, w); b.vz = 8; b.y = 2; b.vy = 2; b.grounded = false; b.wind = [8, 0];
    while (!b.grounded || b.y > 0.5) { stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, w); if (b.grounded) break; } return b.x; })();
  console.log(`  a 1 s jump at 29 km/h in an 8 m/s crosswind lands ${(drift * 100).toFixed(0)} cm downwind`);
  expect(drift > 0.03 && drift < 0.5, 'a crosswind should drift a jump a little, not blow it off line');
  // The breeze over the map: mostly light, sheltered in the woods, stronger on high ground.
  const W = freshWind(); W.next = 0;
  let most = 0, sum = 0, n = 0;
  for (let t = 0; t < 4 * 3600; t += 1) { stepWind(W, 1, false); most = Math.max(most, W.speed); sum += W.speed; n++; }
  let woodsE = 0, woodsN = 0, openE = 0, openN = 0;
  for (let i = 0; i < 4000; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5) * 2 * world.HALF * 0.9, z = (Math.sin(i * 78.233) * 0.5) * 2 * world.HALF * 0.9, e = exposure(world, x, z);
    if (world.woodsAt(x, z)) { woodsE += e; woodsN++; } else if (world.openAt(x, z)) { openE += e; openN++; }
  }
  let lo = Infinity, hi = 0;
  for (let t = 0; t < 600; t += 0.5) { W.t = t; const g = Math.hypot(...windAt(W, 0, 0, 1)) / W.speed; lo = Math.min(lo, g); hi = Math.max(hi, g); }
  console.log(`  four hours of breeze over open ground: averages ${(sum / n).toFixed(1)} m/s, strongest ${most.toFixed(1)}; gusts run ${lo.toFixed(2)}-${hi.toFixed(2)} times the mean. Share of it reaching the woods ${(woodsE / woodsN).toFixed(2)}, open ground ${(openE / openN).toFixed(2)}`);
  expect(sum / n > 1 && sum / n < 4.5 && most < 8 && woodsE / woodsN < 0.6 * openE / openN && lo > 0.5 && hi < 1.6, 'the wind should be mostly light, gusty, and sheltered in the woods');
}

console.log('\nRain (weather.js): spells of six kinds, planned ahead so the workshops can forecast them:');
{
  const { CLIMATE } = await import('./src/climate.js');
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const W = { wet: 0, raining: false, next: 480 }, spells = { passing: [], shower: [], steady: [], drizzle: [], sun: [], thunder: [] }, gaps = [];
  let wetTime = 0, total = 10 * 3600, since = 0, told = null, right = 0, checked = 0, kind = null;
  for (let t = 0; t < total; t += 1) {
    if (!told) { const f = forecast(W); told = { at: t + W.next, line: f[1] }; }
    const turned = stepWeather(W, 1, { r });
    since += 1; if (W.raining) wetTime += 1;
    if (turned) {
      checked++; if (Math.abs(t + 1 - told.at) <= 1) right++;
      if (turned === 'start') { gaps.push(since); kind = W.kind; } else spells[kind].push(since);
      since = 0; told = null;
    }
  }
  const n = k => spells[k].length, span = a => a.length ? `${Math.round(Math.min(...a))}-${Math.round(Math.max(...a))} s` : 'none';
  console.log(`  ten hours: ${n('passing')} passing showers (${span(spells.passing)}), ${n('shower')} showers (${span(spells.shower)}), ${n('steady')} spells of steady rain (${span(spells.steady)}); dry spells ${span(gaps)}; raining ${(100 * wetTime / total).toFixed(0)}% of the time. The forecast named the next change to the second ${right} times of ${checked}.`);
  console.log(`  a forecast: ${forecast({ wet: 0.3, raining: false, next: 400, plan: [{ rain: true, kind: 'passing', len: 60 }, { rain: false, len: 700 }, { rain: true, kind: 'steady', len: 500 }] }, { speed: 4, goal: 6, from: Math.PI * 1.5 }, fromWord).join(' ')}`);
  expect(n('passing') >= 3 && n('shower') >= 3 && (CLIMATE.brief ? !n('steady') : n('steady') >= 1) && wetTime / total > (CLIMATE.brief ? 0.03 : 0.08) && wetTime / total < 0.35 && right === checked, 'rain should come in short and long spells, about a fifth of the time, as forecast');
}

// The skies (evening.js, bigsky.js, outlook.js): what comes before what, a forecast that is right, sunsets that differ, and the big nights: rare, dry and called off by nobody.
if (MAP_ID === 'fourwinds') console.log('\nSkies: kinds of weather by the year, the forecast, sunsets and the big nights:');
if (MAP_ID === 'fourwinds') {
  const { ahead, SKIES, KINDS: RAINS } = await import('./src/weather.js'), { when, outlook } = await import('./src/outlook.js'), Big = await import('./src/bigsky.js');
  const { SUNSETS, sunsetFor, phaseAt, litOf, MOON } = await import('./src/evening.js'), { hoursIn, turnYear } = await import('./src/clock.js'), { sunTimes, CLIMATE } = await import('./src/climate.js'), { seasonAt } = await import('./src/seasons.js');
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const s = { clock: 8, year: 7.5, settings: { daynight: true }, weather: { wet: 0, raining: false, next: 300 } }, skies = {}, rains = {}, eves = {}, nights = [];
  let n = 0, secs = 0, wet = 0, told = null, wrong = 0, asked = 0, off = 0, spoiled = 0, warmThunder = 0, coldThunder = 0, seenEve = false;
  const YEARS = 6, dt = 1;
  while (n < 12 * YEARS) {
    const h0 = s.clock, showers = seasonAt(s.year, CLIMATE).showers, W = s.weather;
    s.clock = (h0 + hoursIn(dt, h0, s.year, s.settings, { grand: Big.amount(s, n) })) % 24; secs += dt; if (s.clock < h0) { n++; seenEve = false; } turnYear(s);
    const turned = stepWeather(W, W.raining ? dt : dt * showers, { r, when: when(s) });
    if (W.raining) wet += dt;
    if (turned === 'start') { rains[W.kind] = (rains[W.kind] ?? 0) + 1; if (W.kind === 'thunder') s.year > 2 && s.year < 7 ? warmThunder++ : coldThunder++; } if (turned === 'stop') skies[W.sky] = (skies[W.sky] ?? 0) + 1;
    if (turned) { if (told) { asked++; if (told.rain !== W.raining || (told.rain ? told.kind !== W.kind : told.sky !== W.sky)) wrong++; } const next = ahead(W, W.next + 1, { r, when: when(s) })[1]; told = next; }
    Big.earn(s, dt, dt * 0.12);                                     // some 7 m of climbing a minute: an ordinary ride
    if (secs % 2 < dt) { const d = Big.decide(s, n, showers); if (d === 'on') nights.push([n, s.bigsky.kind]); if (d === 'off') off++; }
    const { set } = sunTimes(s.year, CLIMATE);
    if (!seenEve && s.clock > set) { seenEve = true; const k = s.bigsky.night === n ? 'grand' : sunsetFor(n, W.raining ? 'rain' : W.sky ?? 'fair'); eves[k] = (eves[k] ?? 0) + 1; if (k === 'grand' && W.raining) spoiled++; }
  }
  const per = 12 * YEARS / Math.max(1, nights.length - off), say = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
  console.log(`  ${YEARS} years: raining ${(100 * wet / secs).toFixed(0)}% of the time (${say(rains)}); skies between: ${say(skies)}`);
  console.log(`  sunsets: ${say(eves)}; big nights: one in ${per.toFixed(1)} days, ${off} called off (${nights.map(([d, k]) => `${k} ${d}`).join(', ')})`);
  console.log(`  a shop's word: ${outlook(s).join(' ')}`);
  expect(!wrong && asked > 100, `the forecast was wrong ${wrong} times of ${asked}`);
  expect(wet / secs > 0.1 && wet / secs < 0.3 && Object.keys(SKIES).every(k => k in skies) && Object.keys(RAINS).every(k => k in rains || k === 'thunder') && warmThunder >= coldThunder * 3, 'weather: every kind should come round, thunder in the warm months, rain about a fifth of the time');
  expect(!spoiled && per > 4.5 && per < 10 && new Set(nights.map(k => k[1])).size >= 3 && nights.every(([d], i) => !i || d - nights[i - 1][0] > 1), 'big nights: rare, dry and of different kinds');
  expect((eves.plain ?? 0) > 12 * YEARS * 0.2 && Object.keys(eves).length >= 6, 'sunsets: some evenings plain, the rest different');
  expect(Object.keys(SUNSETS).every(k => SUNSETS[k].fire >= 0) && Math.abs(phaseAt(3, 12) - phaseAt(3 + MOON, 12)) < 1e-6 && litOf(0.5) > 0.99 && litOf(0) < 0.01, 'the moon goes round in its days');
  // A rider stops for a look, off the bike, and rides on after.
  const { createRiders } = await import('./src/riders.js'), R = createRiders(r), who = R.riders.find(q => !q.at && !q.broken), me = { x: who.x + 40, z: who.z, v: 0, heading: 0 };
  R.gaze(true, me, 1); const up = R.riders.find(q => q.at?.gaze); for (let i = 0; i < 300; i++) R.step(0.05, me); const looking = up?.at?.gaze && Math.abs(up.at.facing - 1) < 1e-6 && Math.hypot(up.at.walk[0] - up.x, up.at.walk[1] - up.z) > 0.7;   // stood beside the bike, which is rolled to the side of the trail
  R.gaze(false, me); for (let i = 0; i < 300; i++) R.step(0.05, me);
  expect(looking && !up.at, 'riders should get off and look up on a big night, and go on after');
}

console.log('\nPuddles (world.PUDDLES, filled by the rain):');
{
  const { PUDDLES, puddleAt } = world;
  const offTrail = PUDDLES.filter(p => !['dirt', 'gravel', 'mud', 'grass'].includes(surfaceAt(p.x, p.z))).length;
  const fill = (kind, len) => { const W = { wet: 0, raining: true, kind, next: len, plan: [{ rain: false, len: 9999 }, { rain: true, kind: 'shower', len: 1 }, { rain: false, len: 9999 }] }; let t = 0; for (; t < len; t++) stepWeather(W, 1); const full = W.puddles; let dryT = 0; while (W.puddles > 0.02) { stepWeather(W, 1); dryT++; } return [full, dryT]; };
  const [afterPassing] = fill('passing', 60), [afterShower, dries] = fill('shower', 180);
  const through = (full, kph) => { const w = { ...flat('dirt'), puddleAt: (x, z) => Math.max(0, 1 - ((z - 10) / 2) ** 2 - (x / 0.9) ** 2) }, b = createBike(0, 6, 0, w); b.vz = kph / 3.6; b.puddles = full;
    let wet = 0; for (let t = 0; b.z < 13 && t < 10; t += DT) stepBike(b, { pedal: 0, brake: 0, steer: 0 }, DT, w), wet = Math.max(wet, b.inPuddle); return [kmh(b), wet]; };
  const [dryK] = through(0, 25), [fullK, deepest] = through(1, 25), [slowDry] = through(0, 15), [slowFull] = through(1, 15);
  console.log(`  ${PUDDLES.length} puddles in the trails' low spots (${offTrail} off a trail); a passing shower fills them to ${(afterPassing * 100).toFixed(0)}%, a 3-minute shower to ${(afterShower * 100).toFixed(0)}%, and they dry in ${(dries / 60).toFixed(0)} minutes`);
  console.log(`  coasting through a full 4 m puddle: from 25 km/h it comes out at ${fullK.toFixed(1)} (${dryK.toFixed(1)} when dry), from 15 km/h at ${slowFull.toFixed(1)} (${slowDry.toFixed(1)})`);
  expect(PUDDLES.length > (SMALL ? 25 : 40) * SNUG && offTrail === 0 && afterPassing < 0.5 && afterShower > 0.95 && dries > 600 && dryK - fullK > 2 && dryK - fullK < 9 && slowDry - slowFull > 0.5 && deepest > 0.9,
    'puddles should sit on the trails, fill in the rain, dry slowly and slow a bike riding through');
  // Frozen over in deep winter (seasons.js): no drag and no splash, but braking on one is braking on ice.
  const { tuneFor: tuneIce } = await import('./src/tune.js'), { STOCK: STOCK_ICE } = await import('./src/catalogue.js');
  const iced = (kph, brake, tyres) => { const w = { ...flat('dirt'), puddleAt: (x, z) => Math.max(0, 1 - ((z - 12) / 5) ** 2 - (x / 1.2) ** 2) },
    b = createBike(0, brake ? 9 : 5, 0, w, tuneIce(tyres ? { ...STOCK_ICE, tyres } : STOCK_ICE));
    b.vz = kph / 3.6; b.puddles = brake === null ? 0 : 0.7; b.puddleIce = brake !== null; const z0 = b.z;
    let wet = 0; for (let t = 0; b.z < 18 && t < 10 && b.vz > 0; t += DT) stepBike(b, { pedal: 0, brake: brake ?? 1, steer: 0 }, DT, w), wet = Math.max(wet, b.inPuddle); return [kmh(b), b.z - z0, wet]; };
  const [icedK, , icedWet] = iced(25, 0), [, dryStop] = iced(12, null), [, iceStop] = iced(12, 1), [, studStop] = iced(12, 1, 'nokian-extreme-294');
  console.log(`  frozen over: coasting through at 25 km/h comes out at ${icedK.toFixed(1)}; braking from 12 km/h stops in ${iceStop.toFixed(1)} m (${studStop.toFixed(1)} m on studs, ${dryStop.toFixed(1)} m in a dry dip)`);
  expect(icedWet === 0 && icedK > fullK + 1 && iceStop > dryStop + 0.5 && studStop < iceStop, 'a frozen puddle should not drag or splash, but be slick unless studded');
}

console.log('\nWalking the bike, and carrying it on the shoulder (stand pressed while walking):');
{
  const slopeW = slope => ({ ...flat('dirt'), height: (x, z) => z * slope });   // forward (+z) is uphill
  const pace = (w, carry, t = 6) => {
    const b = createBike(0, 0, 0, w);
    run(b, { pedal: 0, brake: 0, steer: 0, walk: 1, stand: carry ? 1 : 0 }, DT, w);
    run(b, { pedal: 0, brake: 0, steer: 0, walk: 1 }, t, w);
    return { v: b.z / t, carry: b.carry };
  };
  const rows = [0, 0.1, 0.25, 0.4].map(g => [g, pace(slopeW(g), false), pace(slopeW(g), true)]);
  console.log('  ' + rows.map(([g, p, c]) => `${(g * 100).toFixed(0)}% up: pushed ${p.v.toFixed(2)} m/s, carried ${c.v.toFixed(2)}`).join('; '));
  const mudP = pace(flat('mud'), false), mudC = pace(flat('mud'), true), wetP = pace(flat('water'), false), wetC = pace(flat('water'), true);
  console.log(`  in mud: pushed ${mudP.v.toFixed(2)} m/s, carried ${mudC.v.toFixed(2)}; wading: pushed ${wetP.v.toFixed(2)}, carried ${wetC.v.toFixed(2)}`);
  expect(rows[0][2].carry && !rows[0][1].carry && rows[0][1].v > rows[0][2].v && rows[2][2].v > rows[2][1].v && rows[3][2].v > rows[3][1].v && mudC.v > mudP.v && wetC.v > wetP.v,
    'pushing should be quicker on the flat, carrying quicker up steep banks and through mud and water');
  // A waist-high boulder on the way: pushing stops at it, the bike on the shoulder steps over.
  const boulder = { ...flat('dirt'), blocked: (x, z, up = 0) => { const d = Math.hypot(x, z - 3); return d < 0.9 + 0.55 && d > 0 && 0.95 > up ? [x / d, (z - 3) / d, 0.9 + 0.55 - d] : null; } };
  const past = pace(boulder, false), over = pace(boulder, true);
  console.log(`  a 0.95 m boulder on the way: walking for 6 s the bike gets ${(past.v * 6).toFixed(1)} m, carried ${(over.v * 6).toFixed(1)} m`);
  expect(past.v * 6 < 2.5 && over.v * 6 > 5, 'a carried bike should get over a boulder that stops a pushed one');
  // Another press of stand puts it down; letting go of walk does too.
  const b = createBike(0, 0, 0, flat('dirt'));
  run(b, { walk: 1, stand: 1, pedal: 0, brake: 0, steer: 0 }, DT, flat('dirt')); const up = b.carry;
  run(b, { walk: 1, pedal: 0, brake: 0, steer: 0 }, 0.5, flat('dirt'));
  run(b, { walk: 1, stand: 1, pedal: 0, brake: 0, steer: 0 }, DT, flat('dirt')); const down = !b.carry;
  run(b, { walk: 1, stand: 0, pedal: 0, brake: 0, steer: 0 }, 0.2, flat('dirt')); run(b, { walk: 1, stand: 1, pedal: 0, brake: 0, steer: 0 }, DT, flat('dirt'));
  run(b, { walk: 0, pedal: 0, brake: 0, steer: 0 }, DT, flat('dirt'));
  expect(up && down && !b.carry, 'stand while walking should shoulder the bike, and again, or getting back on, put it down');
}

// Getting unstuck: from anywhere in the water, and from random spots in the woods, the rescue spot is
// dry, clear, on a path, and the bike can ride off from it.
{
  const from = [];
  for (let x = -HALF + 5; x < HALF && from.length < 40; x += 37) for (let z = -HALF + 5; z < HALF && from.length < 40; z += 41) if (surfaceAt(x, z) === 'water') from.push([x, z]);
  for (let k = 0; k < 20; k++) from.push([Math.sin(k * 12.9898) * HALF * 0.9, Math.cos(k * 78.233) * HALF * 0.9]);
  let worst = 0, stuck = 0;
  for (const [x, z] of from) {
    const r = world.rescue(x, z);
    if (!r || surfaceAt(r.x, r.z) === 'water' || blocked(r.x, r.z)) { stuck++; continue; }
    worst = Math.max(worst, Math.hypot(r.x - x, r.z - z));
    const b = createBike(r.x, r.z, r.heading, world);
    run(b, { pedal: 1, brake: 0, steer: 0 }, 4, world);
    if (Math.hypot(b.x - r.x, b.z - r.z) < 4) stuck++;
  }
  console.log(`\nGetting unstuck: from ${from.length} spots (${from.length - 20} in water), the furthest rescue is ${worst.toFixed(0)} m away; ${stuck} left the bike unable to ride off.`);
  expect(stuck === 0, 'a rescue spot is wet, blocked, or the bike cannot ride off from it');
}

// The build book: each entry's example build goes together and fits it; the stock bike fits none.
{
  const { BOOK } = await import('./src/buildbook.js');
  const bad = BOOK.filter(e => { const b = normalise({ ...STOCK, ...e.example }); return Object.entries(e.example).some(([s, id]) => b[s] !== id) || !e.test(resolve(b)); });
  const free = BOOK.filter(e => e.test(resolve(STOCK)));
  console.log(`\nBuild book: ${BOOK.length} entries; ${BOOK.length - bad.length} example builds fit their entry; the stock bike fits ${free.length}`);
  expect(!bad.length && !free.length, `build book: ${[...bad, ...free].map(e => e.id).join(', ')} wrong`);
}

// An old save, from before the drivetrain was split: its groupsets unpack into parts, and its bike
// (XTR on a 7-speed hub, which can't take an 8-speed cassette) still goes together.
{
  const old = { build: { ...STOCK, drivetrain: 'shimano-xtr-m950', cranks: undefined, frontMech: undefined, rearMech: undefined, cassette: undefined, chain: undefined, shifters: undefined, levers: undefined },
    owned: { frame: { [STOCK.frame]: 1 }, drivetrain: { 'shimano-deore-lx-m550': 0.55, 'shimano-xtr-m950': 0.4 }, hubs: { [STOCK.hubs]: 1 } } };
  globalThis.location = { search: '?check' };
  globalThis.localStorage = { getItem: () => JSON.stringify(old), setItem() {} };
  const { state } = await import('./src/game.js');
  const b = state.build;
  console.log(`\nAn old save: XTR M950 group unpacked into ${Object.keys(state.owned).filter(s => Object.keys(state.owned[s]).some(id => id.startsWith('shimano-xtr-m950'))).join(', ')}; its bike now runs the ${b.cassette} cassette on the ${b.hubs} hub.`);
  expect(!state.owned.drivetrain && state.owned.rearMech['shimano-xtr-m950-rd'] === 0.4 && state.owned.chain['shimano-hg-chain'] === 0.55 && b.rearMech === 'shimano-xtr-m950-rd' && b.cassette === 'shimano-hg-8-11-30'
    && Object.keys(SLOTS).every(s => s === 'paint' || b[s] === 'none' || b[s] in state.owned[s]) && !why('cassette', PARTS.cassette.find(c => c.id === b.cassette), b), 'an old save does not carry over');
  // A save from when shifters came as a pair: the front one comes with it, on the bike, on a kept one, spare and in the bin.
  const G = await import('./src/garage.js'), pairs = structuredClone(state), kept = normalise({ ...STOCK, shifters: 'shimano-xt-m735-shifters' });
  for (const o of [pairs.owned, pairs.build, kept]) delete o.frontShifter;
  Object.assign(pairs, { off: undefined, dupes: [['shifters', 'shimano-xt-m735-shifters', 0.3]], bin: { shifters: { 'sram-esp-9-shifters': 0.6 } },
    garage: [{ name: 'kept', build: kept, parts: Object.entries(kept).filter(([s, id]) => SLOTS[s] && id !== 'none' && !['paint', ...G.SHARED].includes(s)).map(([s, id]) => [s, id, 0.8]) }] });
  globalThis.localStorage = { getItem: () => JSON.stringify(pairs), setItem() {} };
  const { state: now } = await import('./src/game.js?pairs');
  expect(now.build.frontShifter === `${now.build.shifters}-front` && now.owned.frontShifter[now.build.frontShifter] === now.owned.shifters[now.build.shifters] && G.whole(now.garage[0]) && now.garage[0].build.frontShifter === 'shimano-xt-m735-shifters-front'
    && now.owned.frontShifter['shimano-xt-m735-shifters-front'] && now.bin.frontShifter?.['sram-esp-9-shifters-front'] === 0.6, 'an old save\'s shifters lose their front ones');
}

// Recently acquired: each part taken in goes on the end of the list once, a groupset as its parts,
// and an old save's unpacked groupsets are not counted as new.
{
  const { state, take } = await import('./src/game.js');
  const before = state.got.length;
  take('pedals', PARTS.pedals[1].id, 0.8); take('saddle', PARTS.saddle[1].id, 0.5); take('pedals', PARTS.pedals[1].id, 0.9); take('drivetrain', 'shimano-xt-m730', 0.6);
  const last = state.got.at(-1), pedals = state.got.filter(g => g.slot === 'pedals');
  console.log(`\nRecently acquired: an old save starts with ${before}; after taking pedals, a saddle, the pedals again and an XT group, the list holds ${state.got.length}, newest ${last.slot} ${last.id}.`);
  expect(before === 0 && pedals.length === 1 && state.got.indexOf(pedals[0]) > state.got.findIndex(g => g.slot === 'saddle') && state.got.length > 3, 'the recently acquired list is wrong');
}

// Complete bikes for sale (completes.js; Finn, 2026-12-21): every one is the build it says it is with nothing locked and nothing
// wrong about its gears or brakes, every shop that sells them has some each restock at a price over what its parts trade in
// for and under what they cost loose there, and buying one leaves a whole bike under you and the old one whole at home.
{
  const C = await import('./src/completes.js'), E = await import('./src/economy.js'), { why, unpack, gearing, resolve, STOCK } = await import('./src/catalogue.js');
  const { REAL, whole } = await import('./src/garage.js');
  const wrong = [], FINE = /^(Friction shifting|Fixed gear)/, sold = new Set();
  for (const c of C.COMPLETES) {
    const b = C.buildFor(c.id), { drivetrain, ...rest } = c.parts;
    for (const [s, id] of Object.entries({ ...unpack(drivetrain), frontShifter: undefined, ...rest })) if (id !== undefined && b[s] !== id) wrong.push(`${c.id}: ${s} ${id} became ${b[s]}`);
    for (const s of REAL) { const no = b[s] !== 'none' && why(s, PARTS[s].find(p => p.id === b[s]), b); if (no) wrong.push(`${c.id}: ${s} ${no}`); }
    for (const n of gearing(resolve(b)).notes) if (!FINE.test(n)) wrong.push(`${c.id}: ${n}`);
  }
  const fresh = odo => { const owned = Object.fromEntries(Object.keys(SLOTS).map(s => [s, {}])); owned.shiftHousing = owned.brakeHousing;
    for (const s in SLOTS) if (STOCKED[s] !== 'none') owned[s][STOCKED[s]] = 0.5;
    return { odo, caps: 1000, bought: [], owned, build: { ...STOCKED }, garage: [], true: 0.7 }; };
  let priced = true, bought = 0, bad = [], n = 0;
  WORKSHOPS.forEach((W, i) => {
    if (!C.stockOf(i).length) return;
    n++;
    for (let r = 0; r < 12; r++) {
      const list = C.bikes(i, fresh(r * 4000 + 1));
      if (!list.length) bad.push(`${W.name} has none at restock ${r}`);
      for (const [k, o] of list.entries()) {
        sold.add(o.id);
        const mark = (E.KINDS[W.kind] ?? E.BENTS[E.bentOf(i)]).mark, sum = f => o.parts.reduce((t, [s, , c]) => t + f(s, c), 0);
        priced &&= o.price > sum(E.tradeIn) && o.price < sum(E.price) * mark;
        const st = fresh(r * 4000 + 1), ride = k % 2 === 0, no = C.buyBike(st, o, ride, 'bought it');
        const mine = st.garage[0], held = REAL.filter(s => st.build[s] !== 'none').every(s => st.build[s] in st.owned[s]);
        if (no || st.caps !== 1000 - o.price || st.garage.length !== 1 || !whole(mine) || !held || (ride ? st.build : mine.build).frame !== o.build.frame
          || !st.papers[o.build.frame] || C.bikes(i, st).some(q => q.id === o.id) || !C.buyBike(st, o, ride, '')) bad.push(`${o.id} at ${W.name}: ${no || 'not left right'}`);
        else bought++;
      }
    }
    const poor = { ...fresh(1), caps: 3 };
    if (!C.buyBike(poor, C.bikes(i, poor)[0], true, '') || poor.garage.length) bad.push(`${W.name} gave one away`);
  });
  console.log(`\nComplete bikes: ${C.COMPLETES.length} builds, sold at ${n} shops here; ${bought} bought over 12 restocks (${sold.size} different), the old bike whole at home each time.${wrong.length ? '\n  ' + wrong.join('\n  ') : ''}${bad.length ? '\n  ' + bad.slice(0, 8).join('\n  ') : ''}`);
  expect(!wrong.length, 'a complete bike for sale does not go together');
  expect(priced && !bad.length && n >= 3, 'complete bikes are priced or sold wrongly');
}

// The co-op and the bike shop (Finn, 2026-12-18): the co-op's shelf is all old and used, the bike shop's all new (2005 on, or the
// undated classics still made), with boxed
// groupsets that unpack into their parts.
{
  const { shelf, groupsets, OLD_BEFORE, NEW_FROM } = await import('./src/economy.js');
  const empty = () => ({ odo: 0, bought: [], owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, {}])) });
  const shopNo = WORKSHOPS.findIndex(w => w.kind === 'shop'), part = o => PARTS[o.slot].find(q => q.id === o.id);
  let coopOk = true, shopOk = true, boxes = 0, seen = new Set();
  for (let r = 0; r < 12; r++) {
    const st = { ...empty(), odo: r * 4000 + 1 };
    const c = shelf(0, st), n = shelf(shopNo, st), g = groupsets(shopNo, st);
    coopOk &&= c.length >= 6 && c.every(o => (MAP_ID === 'fattire' || !(part(o).year >= OLD_BEFORE)) && o.condition < 0.81);   // Fat Tire Island's co-op sells used fat bikes of any year
    shopOk &&= n.length >= 4 && n.every(o => (part(o).year == null || part(o).year >= NEW_FROM) && o.condition === 1) && g.length === 2 && g.every(o => part(o).year >= NEW_FROM && o.price > 0);
    boxes += g.length; g.forEach(o => seen.add(o.id));
  }
  console.log(`\nCo-op and bike shop: ${WORKSHOPS[0].name} sells old parts (${shelf(0, empty()).map(o => `${part(o).year ?? 'undated'} ${o.id} ${o.price}c`).slice(0, 3).join(', ')}...); ${WORKSHOPS[shopNo].name} sells new (${shelf(shopNo, empty()).map(o => `${part(o).year} ${o.id} ${o.price}c`).slice(0, 3).join(', ')}...) and ${seen.size} groupsets over 12 restocks (${groupsets(shopNo, empty()).map(o => `${o.id} ${o.price}c`).join(', ')}).`);
  expect(coopOk && shopOk && shopNo === WORKSHOPS.length - 2, 'the co-op or the bike shop stocks the wrong parts');   // the framebuilder comes after the shop
  // Both are laid out to build a bike from (Finn, 2026-12-20: "pretty much everything you need there to build a bike"): every
  // department is on the floor, and the first of each part on it goes on one bike with nothing locked (chainrings, and rotors on
  // rim brakes, are extras). Sheds stock round each of their specialties, in the bent their name gives them.
  {
    const E = await import('./src/economy.js'), { why, STOCK, slotsIn } = await import('./src/catalogue.js');
    let locked = [], depts = true, sheds = true;
    for (const kind of ['coop', 'shop']) {
      const at = WORKSHOPS.findIndex(w => w.kind === kind);
      for (let r = 0; r < 12; r++) {
        const s = shelf(at, { ...empty(), odo: r * 4000 + 1 }), bike = { ...STOCK };
        depts &&= E.DEPTS.every(([name]) => s.some(o => o.dept === name));
        for (const [slot] of E.FLOOR[kind]) { const o = s.find(q => q.slot === slot); if (o && slot !== 'rings') bike[slot] = part(o).base ?? o.id; }
        for (const [slot] of E.FLOOR[kind]) {
          const p = PARTS[slot].find(q => q.id === bike[slot]), no = p && why(slot, p, bike);
          if (no && !(slot === 'rotors' && PARTS.brakes.find(q => q.id === bike.brakes).type !== 'disc')) locked.push(`${kind} ${slot} ${p.id}: ${no}`);
        }
      }
    }
    const bents = {};
    WORKSHOPS.forEach((w, i) => {
      if (w.kind) return;
      const s = shelf(i, empty()), b = E.bentOf(i);
      bents[b] = (bents[b] ?? 0) + 1;
      sheds &&= s.length === (w.hidden ? 8 : 7) && w.sells.every(tab => !slotsIn(tab).some(q => E.sells(i).includes(q)) || s.some(o => slotsIn(tab).includes(o.slot)))
        && s.filter(o => E.BENTS[b].fits(part(o))).length >= s.length / 2;
    });
    const n = shelf(shopNo, empty()).length, c = shelf(0, empty()).length;
    console.log(`Shop floors: ${WORKSHOPS[shopNo].name} ${n} parts, ${WORKSHOPS[0].name} ${c}, by department; sheds' bents: ${Object.entries(bents).map(([b, k]) => `${b} ${k}`).join(', ')}.`);
    expect(!locked.length, `a town shop's floor doesn't make a bike: ${locked.slice(0, 3).join('; ')}`);
    expect(depts, 'a town shop is missing a department');
    expect(sheds, 'a shed has a thin shelf, misses a specialty, or strays from its bent');
  }
  const framer = WORKSHOPS.length - 1, steel = shelf(framer, empty());
  console.log(`Framebuilder: ${WORKSHOPS[framer].name}, ${Math.round(Math.hypot(WORKSHOPS[framer].x - WORKSHOPS[0].x, WORKSHOPS[framer].z - WORKSHOPS[0].z))} m from the co-op, by ${world.trailAt(WORKSHOPS[framer].x, WORKSHOPS[framer].z) || 'an unnamed path'}; shelf: ${steel.map(o => `${o.id} ${o.price}c`).join(', ')}`);
  expect(WORKSHOPS[framer].kind === 'frames' && steel.length && steel.every(o => o.slot === 'frame' && part(o).metal === 'steel'), 'the framebuilder sells steel frames');
}

// Shops as shops (Finn, 2026-12-22): housing is replaced, not tuned up: every shop recables the bike with new housing off its own spools,
// never the wrong kind, in several colours; clip-in pedals and shoes are at every shop but the framebuilder's, not on the shelves
// or the clothes racks too; a service puts right what it says; every shop has something to say.
{
  const K = await import('./src/shopkeep.js'), E = await import('./src/economy.js'), A = await import('./src/apparel.js'), { why, STOCK, PRESETS } = await import('./src/catalogue.js');
  const save = (more = {}, c = 0.4) => { const build = normalise({ ...STOCK, ...more }), owned = Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [build[s]]: c }]));
    owned.shiftHousing = owned.brakeHousing = { ...owned.brakeHousing, ...owned.shiftHousing };
    return { build, owned, free: false, odo: 0, lubed: 0, true: 0.7, caps: 100, bought: [], closet: [] }; };
  const colours = new Set(), wrong = [], few = [], quiet = [];
  WORKSHOPS.forEach((w, i) => {
    for (let r = 0; r < 12; r++) {
      const st = { ...save(), odo: r * E.RESTOCK + 1 }, list = K.spools(i, st), c = K.clipIns(i, st);
      if (list.some(o => !o.ids.brakeHousing || !o.ids.shiftHousing)) wrong.push(`${w.name} sells half a set of housing`);
      if (list.length < 4 || !list[0].again || new Set(list.map(o => o.key)).size !== list.length) few.push(w.name);
      for (const o of list) {
        for (const [slot, id] of Object.entries(o.ids)) { colours.add(id); const q = PARTS[slot].find(x => x.id === id), no = !q ? 'no such part' : slot === 'shiftHousing' && q.kind === 'brake' ? 'brake housing on the gears' : why(slot, q, st.build); if (no) wrong.push(`${w.name} ${id}: ${no}`); }
        if (!(o.price > o.loose && o.loose > 0)) wrong.push(`${w.name} ${o.name} costs ${o.price}`);
      }
      if (w.kind === 'frames' ? c.pedals.length + c.shoes.length : !c.pedals.length || !c.shoes.length || !c.pedals.every(o => A.clipless(PARTS.pedals.find(q => q.id === o.id)))) few.push(`${w.name}'s clip-in corner`);
      if (E.shelf(i, st).some(o => !K.tunable(o.slot) || (o.slot === 'pedals' && A.clipless(PARTS.pedals.find(q => q.id === o.id)))) || E.rack(i, st).some(o => A.CLOTH[o.id].slot === 'cleats')) wrong.push(`${w.name} shelves what has a place of its own`);
      if (!K.hello(i, st) || !K.hello(i, { ...save({}, 1), true: 1, odo: st.odo })) quiet.push(w.name);
    }
  });
  const st = save(), o = K.spools(0, st).find(q => /jagwire/.test(q.ids.brakeHousing)), old = st.build.brakeHousing;
  K.recable(st, o, (slot, id) => id in st.owned[slot]);
  const done = Object.entries(o.ids).every(([slot, id]) => st.build[slot] === id && st.owned[slot][id] === 1) && st.owned.brakeHousing[old] === 0.4 && st.caps === 100 - o.price;
  const same = save(); K.recable(same, K.spools(0, same)[0], (slot, id) => id in same.owned[slot]);
  const renewed = K.cabled(resolve(same.build)).every(slot => same.owned[slot][same.build[slot]] === 1) && same.build.brakeHousing === old && !K.spools(0, same).some(q => q.again);
  const hydro = PARTS.brakes.find(q => q.hydraulic), only = K.cabled({ brakes: hydro, shifters: { id: 'x' }, frontShifter: { id: 'none' } }).join(), none = K.cabled({ brakes: { id: 'none' }, shifters: { id: 'none' }, frontShifter: { id: 'none' } }).length;
  // Housing is sold in full sets, brake and shift (Finn, 2026-12-22): hydraulic brakes, no gears or neither, you still get both halves.
  const kinds = new Set(), halves = Object.values(PRESETS).map(preset => {
    const s = save(preset), on = K.cabled(resolve(s.build)), q = K.spools(0, s).find(x => /jagwire/.test(x.ids.brakeHousing) && !x.again), before = { ...s.build };
    if (on.length > 1 || kinds.has(on.join())) return true;
    kinds.add(on.join());
    K.recable(s, q, (slot, id) => id in s.owned[slot]);
    return ['brakeHousing', 'shiftHousing'].every(slot => s.owned.brakeHousing[q.ids[slot]] === 1 && s.build[slot] === (on.includes(slot) ? q.ids[slot] : before[slot]));
  });
  const lone = PARTS.brakeHousing.filter(q => !(s => s && (s.brake === q.id || s.shift === q.id))(K.housingSet(q.id))).map(q => q.id);
  expect(kinds.size > 1 && halves.every(Boolean) && !lone.length, `housing is not sold in full sets: ${[...kinds].join('; ')} ${halves.join()} ${lone.slice(0, 5).join()}`);
  const sv = save(), job = K.service(0, sv); K.serviced(sv, job);
  const well = sv.true === 1 && sv.lubed > 0 && job.parts.every(slot => sv.owned[slot][sv.build[slot]] === 1) && sv.owned.brakeHousing[old] === 0.4 && K.service(0, sv) === null;
  console.log(`Shop counters: ${colours.size} kinds and colours of housing over 12 restocks at ${WORKSHOPS.length} shops; a recabling is ${K.spools(0, save())[0].price} caps at the co-op, a full service of a worn-out bike ${job.price}.`);
  expect(!wrong.length, `a shop's counter is wrong: ${wrong.slice(0, 3).join('; ')}`);
  expect(!few.length, `a shop has too little: ${[...new Set(few)].slice(0, 3).join('; ')}`);
  expect(!quiet.length && colours.size >= 20, 'a shopkeeper has nothing to say, or the shops have few colours of housing');
  expect(done && renewed && only === 'shiftHousing' && none === 0, 'recabling does not put new housing on, loses the old, or cables a bike that has none');
  expect(well && !K.tunable('brakeHousing') && !K.tunable('shiftHousing') && K.tunable('chain'), 'a full service leaves something out, or housing can be tuned up');
}

// Clothes and the rider (Finn, 2026-12-19: "t-shirts and jean shorts ... jorts ... Patagonia baggies"; "hair, beard, skin tone ...
// height correlating with frame size"): every piece is whole and in a real slot; the start kit is real; cleated shoes go on only
// with clipless pedals; eight pieces lie in the woods; the co-op's thrift rack is old and used, the bike shop's rack the dearer
// pieces; mud dirties and rain rinses; height moves the seatpost the legs want, and changes nothing about the ride.
{
  const A = await import('./src/apparel.js'), { rack } = await import('./src/economy.js'), { layout, lowestPost } = await import('./src/geometry.js');
  const ids = A.CLOTHES.map(c => c.id), bad = A.CLOTHES.filter(c => !(c.slot in A.KIT) || !c.name || !c.brand || !(c.price > 0) || typeof c.color !== 'number'
    || (c.slot === 'top' && !(c.sleeve >= 0)) || (c.slot === 'bottoms' && !(c.len > 0)));
  expect(new Set(ids).size === ids.length && !bad.length, `clothes with a missing field or a repeated id: ${bad.map(c => c.id).join(', ')}`);
  expect(Object.entries(A.START).every(([slot, id]) => id === 'none' ? slot in A.NONE : A.CLOTH[id]?.slot === slot), 'the start kit has a piece in the wrong slot');
  const spd = PARTS.pedals.find(p => p.id === 'shimano-pd-m737'), flat = PARTS.pedals.find(p => p.id === 'mks-lambda');
  const kit = { ...A.START, cleats: 'spd-shoes' };
  expect(A.wearing(kit, spd).shoes === 'spd-shoes' && A.wearing(kit, flat).shoes === A.START.shoes && A.wearing(A.START, spd).shoes === A.START.shoes,
    'the rider wears the wrong shoes for the pedals');
  const clip = PARTS.pedals.filter(A.clipless).map(p => p.name);
  expect(PARTS.pedals.every(p => !p.clip || A.clipless(p)) && ['mks-xc-iii', 'oneup-aluminum'].every(id => !A.clipless(PARTS.pedals.find(p => p.id === id))), 'a clip pedal is not ridden in cleats, or a flat one is');
  const lost = STASHES.filter(s => s.cloth && !s.bling);
  expect(lost.every(s => !A.CLOTH[s.cloth].late), 'clothes added later (late) lie in the woods: the stashes must hold what they always held');
  expect(lost.length === many(8) && lost.every(s => A.CLOTH[s.cloth] && !Object.values(A.START).includes(s.cloth)) && new Set(lost.map(s => s.cloth)).size === many(8), `${lost.length} pieces of clothing lie in the woods, not ${many(8)} different ones`);
  const coop = WORKSHOPS.findIndex(w => w.kind === 'coop'), shopNo = WORKSHOPS.findIndex(w => w.kind === 'shop');
  let racksOk = true;
  for (let r = 0; r < 8; r++) {
    const st = { odo: r * 4000 + 1, bought: [], closet: [...Object.values(A.START)] }, c = rack(coop, st), n = rack(shopNo, st);
    // This island's own: its tee at the bike shop, the rest at the co-op, always, until owned; no other island's anywhere.
    const own = A.CLOTHES.filter(q => q.isle === MAP_ID), tee = own.filter(q => q.id === `isle-${MAP_ID}`), loose = l => l.map(o => A.CLOTH[o.id]).filter(q => !q.isle && !q.stock);
    if (MAPS[MAP_ID].alone) break;   // a map of its own story has no shirt of its own
    racksOk &&= own.length > 1 && tee.length === 1 && loose(c).length === 8 && loose(c).every(q => !(q.year >= 2000)) && [...c, ...n].every(o => !st.closet.includes(o.id) && (!A.CLOTH[o.id].isle || A.CLOTH[o.id].isle === MAP_ID))
      && own.every(q => (q === tee[0] ? n : c).some(o => o.id === q.id)) && loose(n).length === 8 && n.some(o => o.id === 'skoll') && loose(n).every(q => q.price >= 6) && n.every(o => o.price > A.CLOTH[o.id].price);
    racksOk &&= !rack(shopNo, { ...st, closet: [...st.closet, tee[0].id] }).some(o => o.id === tee[0].id);
    racksOk &&= !rack(shopNo, { ...st, closet: [...st.closet, 'skoll'] }).some(o => o.id === 'skoll');   // the Sköll jacket hangs there until you own it
    racksOk &&= rack(1, st).length === 0 || WORKSHOPS[1].kind != null;
  }
  expect(racksOk, 'a clothes rack stocks the wrong things, or a shed sells clothes');
  // The dresser (Finn, 2026-12-22): outfits kept by name and worn again, a layer over the top on you, round your waist or on the bike,
  // clothes found riding home with the parts, and people saying something about what you have on.
  {
    const P = await import('./src/packing.js'), me = { kit: { ...A.START }, closet: [...new Set(Object.values(A.START))], load: [], owned: {}, build: { ...Object.values(PRESETS)[0] } };
    const first = A.saveOutfit(me), hoodie = A.CLOTHES.find(q => q.slot === 'over');
    me.closet.push(hoodie.id);
    P.carryHome(me, 'cloth', hoodie.id);
    expect(P.loadWords(me) === 'a piece of clothing' && P.things(me).some(t => t.kind === 'cloth'), `a hoodie found does not ride home: ${P.loadWords(me)}`);
    me.kit = { ...me.kit, over: hoodie.id, layer: 'bike' };
    P.settle(me);
    expect(!me.load.length, 'a hoodie you have put on is still being carried home');
    const second = A.saveOutfit(me);
    expect(me.outfits.length === 2 && first.name !== second.name && !A.sameOutfit(first.kit, second.kit), `two outfits are kept as one, or under one name: ${first.name}, ${second.name}`);
    A.wearOutfit(me, first);
    expect(A.sameOutfit(me.kit, first.kit) && A.kitOf(me).over === 'none', 'an outfit put on is not the one kept');
    for (let k = 0; k < 40; k++) { A.surprise(me, Math.random); expect(Object.entries(A.kitOf(me)).every(([s, id]) => s === 'layer' || id === 'none' || (A.CLOTH[id]?.slot === s && me.closet.includes(id))), 'Surprise me puts on something you do not own, or in the wrong place'); }
    const says = CLOTH => { const kit = { ...A.START, top: CLOTH, over: 'none' }; return A.remarkOn({ kit, closet: [CLOTH] }, 0); };
    expect(OPEN.every(id => A.CLOTH[`isle-${id}`] && says(`isle-${id}`)) , 'an island has no shirt of its own, or nobody says anything about it');
    expect(/Shorts/.test(A.remarkOn({ kit: { ...A.START, bottoms: A.CLOTHES.find(q => q.slot === 'bottoms' && q.len < 0.6).id } }, 0, true) ?? ''), 'nobody respects shorts in the snow');
  }
  const st = { dirt: 0 };
  A.soil(st, 1000, 'mud', 0, false);
  const muddy = st.dirt;
  A.soil(st, 2000, 'dirt', 0.5, true);
  expect(muddy === 1 && st.dirt <= 0.33 && st.dirt > 0, `a kilometre of mud leaves the clothes ${muddy.toFixed(2)} dirty; riding on in the rain ${st.dirt.toFixed(2)}`);
  // Height: the seatpost the legs want, and whether each frame lets the saddle get there.
  const base = Object.values(PRESETS)[0], big = [], small = [];
  for (const f of PARTS.frame) { if (A.postFor(A.HEIGHT[0]) < lowestPost(f)) big.push(f.id); if (A.postFor(A.HEIGHT[1]) > 200) small.push(f.id); }
  const p = resolve(normalise({ ...base, frame: 'gt-karakoram-92' })), leans = [A.HEIGHT[0], 178, A.HEIGHT[1]].map(h => layout(p, A.riderScale(h)).lean);
  console.log(`\nClothes: ${A.CLOTHES.length} pieces in ${Object.keys(A.KIT).length} places; clipless pedals ${clip.join(', ')}; ${lost.length} lost in the woods here (${lost.map(s => s.cloth).join(', ')}). `
    + `Seatpost for ${A.HEIGHT[0]}/178/${A.HEIGHT[1]} cm: ${[A.HEIGHT[0], 178, A.HEIGHT[1]].map(A.postFor).join('/')} mm; ${big.length} frames too tall for a ${A.HEIGHT[0]} cm rider (${big.join(', ')}), ${small.length} too small at ${A.HEIGHT[1]} cm. `
    + `On the Karakoram the back leans ${leans.join('°/')}° from upright.`);
  expect(A.postFor(178) === 60 && leans[0] > leans[1] && leans[1] > leans[2] && JSON.stringify(layout(p)) === JSON.stringify(layout(p, 1)), 'rider height does not set the seatpost and lean as it should');
}

// Iced out (Finn, 2026-12-19: "rare challenge items ... straight diamonds and gold"): the frame, the grill, the Rolex and the
// diamond socks, each hidden once on every map, on open dry ground, far from each other, last of all the stashes; never on a
// rack, a shelf, another rider or an ordinary stash; the frame takes a full build like any other; the challenge counts them.
{
  const A = await import('./src/apparel.js'), E = await import('./src/economy.js'), S = await import('./src/story.js');
  const iced = STASHES.filter(s => s.bling), at = STASHES.findIndex(s => s.bling);
  expect(iced.length === 4 && world.ICED.every(([k, id]) => iced.some(s => (k === 'cloth' ? s.cloth : s.id) === id)), `${iced.length} iced-out pieces hidden here, not the four`);
  // The tubeless supplies (2026-12-19) came after them: every stash before the iced-out pieces keeps its number.
  const later = STASHES.length - STASHES.findIndex(s => s.supply);
  expect(at === STASHES.length - 4 - later && STASHES.slice(-later).every(s => s.supply), 'the iced-out pieces are not the last stashes before the tubeless supplies, so stash numbers would move');
  expect(iced.every(s => !blocked(s.x, s.z) && surfaceAt(s.x, s.z) !== 'water' && world.rarity(s) === 'iced'), 'an iced-out piece sits in water, in a trunk or rock, or is not iced');
  expect(iced.every((s, i) => iced.every((t, j) => i === j || Math.hypot(s.x - t.x, s.z - t.z) > 120 * SNUG)), 'two iced-out pieces are too near each other');
  expect(STASHES.filter(s => !s.bling).every(s => !(s.slot && PARTS[s.slot].find(q => q.id === s.id)?.bling) && !A.CLOTH[s.cloth]?.bling), 'an ordinary stash holds an iced-out piece');
  let sold = false;
  for (let r = 0; r < 12; r++) for (let w = 0; w < WORKSHOPS.length; w++) {
    const st = { odo: r * 4000 + 1, bought: [], closet: [...Object.values(A.START)], owned: { frame: {} } };
    sold ||= E.rack(w, st).some(o => A.CLOTH[o.id].bling);
  }
  for (let n = 0; n < 200; n++) sold ||= Object.values(A.someone(n).kit).some(id => A.CLOTH[id]?.bling);
  expect(!sold, 'an iced-out piece is on a rack or another rider');
  const p = resolve(normalise({ ...Object.values(PRESETS)[0], frame: 'iced-out-bust-down' })), t = tuneFor(normalise({ ...Object.values(PRESETS)[0], frame: 'iced-out-bust-down' }));
  const c = S.CHALLENGES.find(q => q.id === 'iced'), all = { owned: { frame: { 'iced-out-bust-down': 1 } }, closet: ['grill', 'rolex', 'diamond-socks'] };
  expect(p.frame.bling && t.wheelbase > 1 && c.test(all) && !c.test({ ...all, closet: ['grill', 'rolex'] }), 'the iced-out frame does not build, or the challenge counts wrong');
  console.log(`\nIced out: ${iced.map(s => `${s.cloth ?? s.id} ${s.spot} (${Math.round(s.x)}, ${Math.round(s.z)}), ${Math.round(world.nearestPath(s.x, s.z)[0])} m from a path`).join('; ')}.`);
}

// Your garage, the people who want bikes, the story, the challenges and the alleycat (2026-12-18).
{
  const G = await import('./src/garage.js'), P = await import('./src/people.js'), S = await import('./src/story.js'), { BOOK } = await import('./src/buildbook.js');
  // A save with the stock bike and one spare of every part: it can keep the stock bike in the garage and ride out on the spares.
  // With the parts of the drop-bar tourer rig as well, it can keep the stock bike in the garage and ride out on the tourer.
  const st = { free: false, caps: 0, kits: 0, build: normalise(STOCK), garage: [], owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])) };
  st.owned.shiftHousing = st.owned.brakeHousing = { ...st.owned.brakeHousing, ...st.owned.shiftHousing };
  const lone = G.spareBike(st).lacking?.length, tourer = normalise(PRESETS['Drop-bar tourer']);
  for (const s of Object.keys(SLOTS)) if (tourer[s] !== 'none') st.owned[s][tourer[s]] ??= 0.7;
  const before = JSON.stringify(st.owned), stockName = G.bikeName(st.build);
  const no = G.store(st), out = st.build, storedParts = st.garage[0]?.parts.length, kept = JSON.stringify(st.owned);
  const unowned = Object.keys(SLOTS).filter(s => s !== 'paint' && out[s] !== 'none' && !(out[s] in st.owned[s])), sameAsRig = out.frame === tourer.frame && out.bars === tourer.bars;
  G.swap(st, 0);
  const back = st.build.frame === STOCK.frame && st.garage[0]?.build.frame === out.frame;
  G.swap(st, 0);
  console.log(`\nGarage: the stock bike alone can't leave a spare bike (${lone} slots lacking); with a spare of everything, the ${stockName} is kept (${storedParts} parts) and the ${G.bikeName(out)} rides out, worth ${G.worth(st.garage[0])} caps stored. Swapping round and back leaves the parts as they were: ${JSON.stringify(st.owned) === kept ? 'yes' : 'no'}.`);
  expect(lone > 0 && !no && !unowned.length && sameAsRig && back && JSON.stringify(st.owned) === kept && kept !== before && G.worth(st.garage[0]) > 0, `the garage does not keep bikes right ${no} ${unowned}`);
  G.swap(st, 0);

  // The shed's parts bin: every spare goes in and comes back out as it was; the parts on the bike and shared hardware stay out.
  for (const s of ['frame', 'tyres', 'saddle']) { const other = PARTS[s].find(q => q.id !== st.build[s] && q.id !== 'none'); st.owned[s][other.id] = 0.6; }
  const owned0 = JSON.stringify(st.owned), spareN = G.spares(st).length;
  for (const [s, id] of G.spares(st)) G.toBin(st, s, id);
  const binnedN = G.binned(st).length, onBike = Object.keys(SLOTS).every(s => s === 'paint' || st.build[s] === 'none' || st.build[s] in st.owned[s]);
  const refused = G.toBin(st, 'frame', st.build.frame) || G.toBin(st, 'ringBolts', st.build.ringBolts);
  for (const [s, id] of G.binned(st)) G.fromBin(st, s, id);
  const sameBack = JSON.stringify(st.owned) === owned0 && !G.binned(st).length;
  const camp = await import('./src/camp.js'), night = { buzz: 3, steady: 2, lungs: 0.5 }, slept = camp.sleepHome(night);
  const SH = world.GARAGE.shed, wet = Object.entries(SH).filter(([k, p]) => Array.isArray(p) && world.surfaceAt(...p) === 'water').map(([k]) => k);
  for (let k = 0; k < 8; k++) { const q = SH.park(k); if (world.blocked(...q) || world.surfaceAt(...q) === 'water' || Math.abs(world.height(...q) - world.height(...SH.bench)) > 0.4) wet.push(`park ${k}`); }   // the row of kept bikes stands on clear, level ground
  console.log(`Shed: ${spareN} spares into the parts bin (${binnedN} in it), the bike's own parts kept: ${onBike ? 'yes' : 'no'}; the frame on the bike refused: ${refused ? 'no' : 'yes'}; all back out as they were: ${sameBack ? 'yes' : 'no'}. A night at home: ${Math.round(slept.rest * 100)}% rested, ${night.rested} s of riding.${wet.length ? ` In the water: ${wet}` : ''}`);
  expect(spareN > 0 && binnedN === spareN && onBike && !refused && sameBack && slept.rest === 1 && night.rested === camp.RESTED && !night.buzz && !wet.length, 'the shed\'s parts bin or bed is wrong');

  // Duplicates and the frame pile (2026-12-20): a second copy of a part is kept, not sold on the spot; when yours goes onto a
  // kept bike the duplicate takes its place; a frame from the pile is built up from spares, the bin, and where they run out
  // the bike being kept, which is left with gaps; no copy of any part is lost or made on the way.
  {
    const D = await import('./src/spares.js');
    const s2 = { free: false, caps: 0, build: normalise(STOCK), garage: [], owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])) };
    s2.owned.shiftHousing = s2.owned.brakeHousing = { ...s2.owned.brakeHousing, ...s2.owned.shiftHousing };
    const copies = () => { let n = 0; for (const s in s2.owned) if (!G.SHARED.includes(s) && s !== 'paint') n += Object.keys(s2.owned[s]).filter(id => id !== 'none').length;
      for (const b of s2.garage) n += b.parts.length; for (const q of Object.values(s2.bin ?? {})) n += Object.keys(q).length; return n + (s2.dupes ?? []).length; };
    const went = D.gain(s2, 'grips', STOCK.grips, 0.6), kept1 = s2.owned.grips[STOCK.grips] === 1 && s2.dupes.length === 1;
    const rig = normalise(PRESETS['Drop-bar tourer']);
    for (const s of Object.keys(SLOTS)) if (rig[s] !== 'none' && s !== 'saddle' && s !== 'paint') s2.owned[s][rig[s]] ??= 0.7;
    G.toBin(s2, 'bars', rig.bars);
    const pile = G.framePile(s2), n0 = copies(), plan = G.buildPlan(s2, rig.frame), no = G.buildUp(s2, rig.frame), kept = s2.garage[0];
    const owned = Object.keys(SLOTS).filter(s => s !== 'paint' && s2.build[s] !== 'none' && !(s2.build[s] in s2.owned[s]));
    const gaps = kept ? G.missing(kept) : [], promoted = s2.owned.grips[STOCK.grips] === 0.6 && !s2.dupes.length, built = s2.build, n2 = copies();
    const lone = { free: false, build: normalise(STOCK), garage: [], owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])) };
    const refused = G.buildPlan(lone, rig.frame).no && G.buildPlan({ ...lone, free: true }, STOCK.frame).no;
    console.log(`Duplicates and the frame pile: a second pair of grips is kept as a duplicate (${went}), and takes their place once they are on a kept bike: ${promoted ? 'yes' : 'no'}; pile ${pile.length} frame${pile.length === 1 ? '' : 's'}; the ${G.bikeName(built)} built up in the stand${no ? ` NOT: ${no}` : ''}`
      + ` with ${plan.binned?.map(q => q[0]).join(', ') || 'nothing'} from the bin and ${plan.borrowed?.join(', ') || 'nothing'} off the kept bike (its gaps: ${gaps.join(', ') || 'none'}); copies of parts ${n0} before, ${n2} after.`);
    expect(went === 0.6 && kept1 && pile.length === 1 && !no && built.frame === rig.frame && built.bars === rig.bars && !owned.length && promoted && kept && n0 === n2
      && plan.binned.some(q => q[0] === 'bars') && plan.borrowed.join() === gaps.join() && refused, `duplicates or the frame pile are wrong ${no} ${owned}`);
    // Lights come off a bike left at home and go onto the one ridden out.
    const lampId = PARTS.light.find(q => q.id !== 'none').id, tailId = PARTS.tail.find(q => q.id !== 'none').id, n1 = copies();
    s2.owned.light[lampId] = 0.9; s2.owned.tail[tailId] = 0.8; s2.build = { ...s2.build, light: lampId, tail: tailId };
    const swapNo = G.swap(s2, 0), left = s2.garage[0];
    const lightsMoved = !swapNo && left.build.light === 'none' && left.build.tail === 'none' && !left.parts.some(([t]) => t === 'light' || t === 'tail') && lampId in s2.owned.light && s2.build.light === lampId && s2.build.tail === tailId && copies() === n1 + 2;
    console.log(`Lights off a kept bike: the ${left.name} is kept without its lights, and the ${G.bikeName(s2.build)} rides out with them: ${lightsMoved ? 'yes' : `no ${swapNo}`}.`);
    expect(lightsMoved, 'lights did not come off the kept bike');
  }

  // Parts off a stored bike (2026-12-20): one taken off goes into My parts and leaves a gap; put back, the bike is whole
  // again; ridden out with a gap, the gap is made up from spares; and every part is still somewhere, once.
  {
    const everywhere = () => { const n = {}; const add = (s, id) => { n[`${s}|${id}`] = (n[`${s}|${id}`] ?? 0) + 1; };
      for (const s in st.owned) if (!G.SHARED.includes(s)) for (const id in st.owned[s]) add(s, id);
      for (const b of st.garage) for (const [s, id] of b.parts) add(s, id);
      for (const w of st.wheelsets ?? []) for (const [s, id] of w.parts) add(s, id);
      return Object.fromEntries(Object.entries(n).sort()); };
    const all0 = JSON.stringify(everywhere()), kept = st.garage[0], saddle = kept.build.saddle;
    const off = G.takeOff(st, 0, 'saddle'), gap = G.missing(kept).join(), inMine = saddle in st.owned.saddle, frameStays = !G.takeOff(st, 0, 'frame');
    const back = G.putOn(st, 0, 'saddle', saddle) && G.whole(kept) && !(saddle in st.owned.saddle);
    G.takeOff(st, 0, 'saddle');
    const was = st.build.frame, no = G.swap(st, 0), filled = !no && st.build.saddle && st.build.saddle !== 'none' && st.build.saddle in st.owned.saddle;
    G.swap(st, 0);
    const same = JSON.stringify(everywhere()) === all0;
    console.log(`Garage parts: took the saddle off the kept bike (gap: ${gap}, in My parts: ${inMine ? 'yes' : 'no'}), the frame stays on: ${frameStays ? 'yes' : 'no'}; put back whole: ${back ? 'yes' : 'no'}; ridden out with a gap, the saddle came from spares: ${filled ? 'yes' : `no ${no}`}; every part still somewhere once: ${same ? 'yes' : 'no'}.`);
    expect(off && gap === 'saddle' && inMine && frameStays && back && filled && st.build.frame === was && same, 'parts off a stored bike are wrong');

    // Wheelsets: keep the wheels (the bike gets spare ones), put them back on, take a set apart; nothing lost or doubled.
    for (const s of G.WHEELSET) for (const q of PARTS[s]) if (q.id !== 'none' && !(q.id in st.owned[s]) && Object.keys(st.owned[s]).length < 6) st.owned[s][q.id] = 0.8;
    const w0 = JSON.stringify(everywhere()), rims0 = st.build.rims, tyres0 = st.build.tyres;
    const kNo = G.keepWheels(st), kept1 = st.wheelsets?.length === 1 && st.build.rims !== rims0 && !(rims0 in st.owned.rims) && st.build.rims in st.owned.rims;
    const oNo = G.wheelsOn(st, 0), on1 = st.build.rims === rims0 && st.build.tyres === tyres0 && st.wheelsets.length === 1 && !(st.wheelsets[0].parts[0][1] in st.owned.rims);
    const sameW = JSON.stringify(everywhere()) === w0, apart = G.wheelsApart(st, 0) && !st.wheelsets.length && JSON.stringify(everywhere()) === w0;
    console.log(`Wheelsets: kept the ${G.wheelsetName({ parts: [['rims', rims0], ['hubs', st.build.hubs]] })} ${kNo || 'and rode on spares'}; put back on ${oNo || 'with the spares kept in their place'}; nothing lost or doubled: ${sameW ? 'yes' : 'no'}; taken apart: ${apart ? 'yes' : 'no'}.`);
    expect(!kNo && kept1 && !oNo && on1 && sameW && apart, 'wheelsets are wrong');
  }

  // Piece by piece (stand.js, 2026-12-21): a frame off the pile stands bare; every other place is filled one part at a time,
  // nothing already on changing; left half built it waits and you ride the bike you came on; parts come off into My parts or
  // the bin; never ridden unfinished; and every part is somewhere, once, all the way.
  {
    const S = await import('./src/stand.js');
    const mine = () => { const s = { free: false, off: [], build: normalise(STOCK), garage: [], owned: Object.fromEntries(Object.keys(SLOTS).map(q => [q, { [STOCKED[q]]: 1 }])) };
      s.owned.shiftHousing = s.owned.brakeHousing = { ...s.owned.brakeHousing, ...s.owned.shiftHousing }; return s; };
    const count = s => { const n = {}, add = (q, id) => { const k = `${G.pile(q)}|${id}`; n[k] = (n[k] ?? 0) + 1; };
      for (const q in s.owned) if (!G.SHARED.includes(q) && q !== 'paint' && G.pile(q) === q) for (const id in s.owned[q]) if (id !== 'none') add(q, id);
      for (const b of s.garage) for (const [q, id] of b.parts) add(q, id);
      for (const q in s.bin ?? {}) for (const id in s.bin[q]) add(q, id);
      return JSON.stringify(Object.entries(n).sort()); };
    let built = 0, halves = 0, lent = 0, wrong = [];
    for (const [name, raw] of Object.entries(PRESETS)) {
      const rig = normalise(raw), s = mine();
      if (rig.frame === STOCK.frame) continue;
      for (const q of Object.keys(SLOTS)) if (rig[q] !== 'none' && q !== 'paint') s.owned[q][rig[q]] ??= 0.7;
      const n0 = count(s), no = S.startBare(s, rig.frame), all = S.toFit(s).length;
      let halved = false;
      if (no || G.onBike(s).filter(([q]) => S.ORDER.includes(q)).length) wrong.push(`${name}: not bare ${no}`);
      while (S.toFit(s).length) {
        const q = S.toFit(s).find(q => !S.stops(s, q, rig[q])), on = G.onBike(s);
        const bad = q ? S.fit(s, q, rig[q]) : `nothing goes on of ${S.toFit(s)}`;
        if (bad || on.some(([o, id]) => s.build[o] !== id)) { wrong.push(`${name}: ${q} ${bad}`); break; }
        if (S.toFit(s).length === all - 4 && !halved) {   // stopped part way, out on the whole bike you came on, whatever you took off it, and back to it
          halves++; halved = true;
          const gave = !G.whole(s.garage.find(b => b.rode)); if (gave) lent++;
          const r = S.leave(s), i = s.garage.findIndex(b => b.parts.some(([o, id]) => o === 'frame' && id === rig.frame));
          if (!r.ok || s.build.frame !== STOCK.frame || s.off.length || !G.whole({ build: s.build, parts: G.onBike(s) }) || (i < 0 ? !G.framePile(s).includes(rig.frame) || S.startBare(s, rig.frame) : G.whole(s.garage[i]) || (!gave && r.back.length) || S.toStand(s, i)) || (S.toFit(s).length !== all - 4 && !gave)) wrong.push(`${name}: half built not kept`);
        }
      }
      if (S.ORDER.some(q => s.build[q] !== rig[q]) || count(s) !== n0 || !S.leave(s).ok || s.build.frame !== rig.frame) wrong.push(`${name}: not the rig, or parts lost`);
      built++;
    }
    const s = mine(), n0 = count(s), early = (S.unfit(s, 'stem'), S.stops(s, 'grips', STOCK.grips)), gone = [...s.off];
    G.toBin(s, 'stem', STOCK.stem);
    const stuck = S.leave(s).no, fetched = !S.fit(s, 'stem', STOCK.stem) && !s.bin.stem?.[STOCK.stem], rest = !S.fitRest(s) && !s.off.length;
    const frameStays = !S.unfit(s, 'frame').length;
    S.unfit(s, 'cranks'); S.heal(s);
    const healed = !s.off.length && G.onBike(s).every(([q, id]) => id in s.owned[q]);
    console.log(`Piece by piece: ${built} rigs built from the bare frame, ${halves} of them left half built and gone back to (${lent} after taking parts off the bike you came on): ${wrong.length ? wrong.join('; ') : 'yes'}. Stem off takes ${gone.join(', ')} with it; grips first: "${early}"; not ridden like that: "${stuck}"`);
    expect(!wrong.length && built > 5 && halves === built && lent && early && gone.includes('bars') && gone.includes('grips') && stuck && fetched && rest && frameStays && healed && count(s) === n0, `building piece by piece is wrong ${[fetched, rest, frameStays, healed]}`);
  }

  // Several builds at once (2026-12-23): one on each repair stand, more stands bought; each shopped for by itself, no spare
  // counted on by two of them; parts come straight off any other bike at home, the one you came on last; a build taken apart
  // gives everything back; and a save from before there were stands keeps every build it had, with a stand for each.
  {
    const S = await import('./src/stand.js'), R = await import('./src/partsrun.js'), { gain } = await import('./src/spares.js'), wrong = [];
    const [A, B, C] = PARTS.frame.filter(f => !f.base && !f.custom && !f.bling && f.id !== STOCK.frame && f.wheel === PARTS.frame.find(q => q.id === STOCK.frame).wheel && !f.mounts?.includes?.('disc')).map(f => f.id);
    const mine = () => { const s = { free: false, off: [], build: normalise(STOCK), garage: [], bin: {}, dupes: [], bought: [], odo: 0, caps: 99, owned: Object.fromEntries(Object.keys(SLOTS).map(q => [q, { [STOCKED[q]]: 1 }])) };
      s.owned.shiftHousing = s.owned.brakeHousing = { ...s.owned.brakeHousing, ...s.owned.shiftHousing }; for (const f of [A, B, C]) s.owned.frame[f] = 1; return s; };
    const count = s => { const n = [], add = (q, id) => n.push(`${G.pile(q)}|${id}`);
      for (const q in s.owned) if (!G.SHARED.includes(q) && q !== 'paint' && G.pile(q) === q) for (const id in s.owned[q]) if (id !== 'none') add(q, id);
      for (const b of s.garage) for (const [q, id] of b.parts) add(q, id);
      for (const q in s.bin) for (const id in s.bin[q]) add(q, id);
      for (const [q, id] of s.dupes) add(q, id);
      return n.sort().join(); };
    const test = (ok, what) => ok || wrong.push(what), frames = s => S.builds(s).map(b => b.build.frame).join();
    const s = mine(), n0 = count(s);
    test(!S.startBare(s, A) && S.leave(s).ok && S.startBare(s, B) && !s.off.length, 'a second frame went up on one stand');
    s.stands = S.stands(s) + 1;
    test(!S.startBare(s, B) && S.leave(s).ok && frames(s) === `${B},${A}` && s.build.frame === STOCK.frame, 'two stands, not two builds');
    test(S.startBare(s, C) && !S.toStand(s, s.garage.findIndex(b => b.build.frame === A)) && s.build.frame === A && S.leave(s).ok && frames(s) === `${A},${B}` && count(s) === n0, 'going back to one of them');
    // The same common saddle bought once, for the one, is not there for the other.
    const at = f => S.builds(s).find(b => b.build.frame === f), offer = R.plan(s, R.runFor(s, at(B)).at).find(q => q.slot === 'saddle').offer;
    gain(s, 'saddle', offer.id, 1);
    test(R.buyFor(s, 'saddle', offer.id, at(B)) && !R.runFor(s, at(B)).at.off.includes('saddle') && R.runFor(s, at(A)).at.off.includes('saddle') && !R.plan(s, R.runFor(s, at(A)).at).find(q => q.slot === 'saddle').have && S.asideFor(s, 'saddle', offer.id, A) && !S.asideFor(s, 'saddle', offer.id, B), 'one saddle counted on twice');
    gain(s, 'saddle', offer.id, 1);
    test(!S.asideFor(s, 'saddle', offer.id, A) && S.toSell(s).length === 1, 'a second saddle is not free');
    // Off the bike you came on, onto the one in the stand; then off that build onto the other; the ride whole again on leaving.
    s.owned.saddle[PARTS.saddle.find(p => p.id !== 'none' && !(p.id in s.owned.saddle)).id] = 1;
    const n1 = count(s);
    S.toStand(s, s.garage.indexOf(at(A)));
    const from = S.source(s, 'headset', STOCK.headset);
    test(from?.from === 'bike' && s.garage[from.i].rode && !S.fit(s, 'headset', STOCK.headset) && !G.whole(S.came(s)), 'no part off the bike you came on');
    const left = S.leave(s);
    test(left.ok && s.build.frame === STOCK.frame && G.whole({ build: s.build, parts: G.onBike(s) }) && left.back.includes('headset') && count(s) === n1, 'the bike you came on did not get its part back');
    const spare = PARTS.headset.find(p => p.id !== STOCK.headset && p.id !== 'none' && !p.base && S.goesOn(S.bench(at(A)), 'headset', p.id) && S.goesOn(S.bench(at(B)), 'headset', p.id));
    if (spare) {
      s.owned.headset[spare.id] = 1;
      S.toStand(s, s.garage.indexOf(at(A))); S.fit(s, 'headset', spare.id); S.leave(s); S.toStand(s, s.garage.indexOf(at(B)));
      const n2 = count(s), q = S.source(s, 'headset', spare.id);
      test(q?.from === 'bike' && s.garage[q.i].build.frame === A && !S.fit(s, 'headset', spare.id) && S.isOn(s, 'headset', spare.id) && count(s) === n2, 'no part off another build');
      S.leave(s);
    } else wrong.push('no headset for both frames');
    const n3 = count(s), i = s.garage.indexOf(at(B));
    test(S.apart(s, i) && frames(s) === A && G.framePile(s).includes(B) && count(s) === n3 && !s.aside.some(([f]) => f === B) && !S.noStand(s), 'a build taken apart');
    // An old save: three half built, no stands counted, the parts bought for one noted on it.
    const old = mine(); old.stands = 3;
    for (const f of [A, B, C]) if (S.startBare(old, f) || !S.leave(old).ok) wrong.push('three builds');
    delete old.stands; for (const b of old.garage) { b.stand = true; b.got = ['saddle']; }
    old.garage[0].build.saddle = offer.id; old.owned.saddle[offer.id] = 1;
    const n4 = count(old);
    S.countStands(old); S.heal(old);
    test(S.stands(old) === 3 && S.builds(old).length === 3 && S.noStand(old) && count(old) === n4 && !R.runFor(old, S.builds(old).find(b => b.build.frame === old.garage[0].build.frame)).at.off.includes('saddle'), 'an old save with three builds');
    const fresh = mine(); S.countStands(fresh);
    test(S.stands(fresh) === 1 && !S.noStand(fresh), 'a new save has one stand');
    console.log(`Several builds: ${wrong.length ? wrong.join('; ') : 'yes'}: two on two stands, none on a third; a spare is set aside for one of them; parts come off the bike you came on and off another build; an old save keeps its three.`);
    expect(!wrong.length, `several builds at once are wrong: ${wrong.join('; ')}`);
  }

  // Parts runs (partsrun.js): the town's common items are real, suit their shop (the bike shop's are parts still made, a few from before 2005); every slot has an aisle and its plain
  // words; and any frame left bare in the stand can be made whole from what the town has, bought in one go and all of it used.
  {
    const S = await import('./src/stand.js'), R = await import('./src/partsrun.js'), E = await import('./src/economy.js'), { gain } = await import('./src/spares.js');
    const town = ['coop', 'shop'].map(kind => WORKSHOPS.findIndex(w => w.kind === kind)), wrong = [];
    const slots = [...Object.keys(SLOTS).filter(q => q !== 'paint'), 'drivetrain'], walked = R.AISLES.flatMap(([, , q]) => q);
    for (const q of slots) { if (!R.PLAIN[q]) wrong.push(`no plain words for ${q}`); if (walked.filter(o => o === q).length !== (/Housing$/.test(q) ? 0 : 1)) wrong.push(`${q} is not in one aisle`); }
    for (const i of town) for (const o of R.staples(i)) { const p = PARTS[o.slot].find(q => q.id === o.id); if (!p || !(o.price > 0) || !(WORKSHOPS[i].kind === 'shop' ? p.year == null || p.year >= 1999 : E.KINDS.coop.fits(p))) wrong.push(`${WORKSHOPS[i].kind} can't have ${o.slot} ${o.id}`); }
    // The two racks sold in a front and a rear version: each goes on at its own end only, both at once, and the bike shop always has all four (in a story game, once its turn comes).
    for (const id of ['tumbleweed-t-rack', 'omm-elkhorn']) {
      const [front, rear] = [id, `${id}-rear`].map(q => PARTS.cargo.find(p => p.id === q)), both = normalise({ ...STOCK, cargo: id, rack: `${id}-rear` });
      if (why('cargo', front, STOCK) || why('rack', rear, STOCK) || !why('rack', front, STOCK) || !why('cargo', rear, STOCK) || both.cargo !== id || both.rack !== rear.id) wrong.push(`${id} and its rear rack don't go on together`);
      const sold = s => R.staples(town[1], s).filter(o => o.id.startsWith(id)).map(o => o.slot).sort().join();
      if (sold() !== 'cargo,rack' || sold({}) !== 'cargo,rack') wrong.push(`the bike shop's ${id} racks: ${sold()}`);
    }
    const caps = []; let ordered = 0, frames = 0;
    for (const f of PARTS.frame.filter(q => !q.base && !q.custom && !q.bling && q.id !== STOCK.frame)) {
      const s = { free: false, off: [], build: normalise(STOCK), garage: [], bought: [], bin: {}, dupes: [], odo: 0, caps: 999, ...(['tutorial', 'wheelhouse'].includes(MAP_ID) && { chapter: 2 }), owned: Object.fromEntries(Object.keys(SLOTS).map(q => [q, { [STOCKED[q]]: 1 }])) };   // on the story's two islands, in a story game (loot.js)
      s.owned.shiftHousing = s.owned.brakeHousing = { ...s.owned.brakeHousing, ...s.owned.shiftHousing };
      // What the frame needs, asked before it is in the stand (frameNeeds): the same places and parts as the stand then asks for, the bike left alone, and what it says of sizes true of them.
      const before = JSON.stringify(s), needs = R.frameNeeds(s, f.id), of = slot => needs.find(q => q.slot === slot), got = slot => PARTS[slot].find(p => p.id === (of(slot).have ?? of(slot).on?.id ?? of(slot).offer?.id));
      const most = +of('tyres').takes.match(/up to (\d+) mm/)?.[1], tyre = got('tyres')?.fit, inch = got('headset')?.size === 1 ? '1"' : '1⅛"';
      if (JSON.stringify(s) !== before) wrong.push(`${f.id}: asking what it needs changed the bike`);
      if (needs.some(q => !q.have && !q.on && !q.offer)) wrong.push(`${f.id}: nothing found for the ${needs.find(q => !q.have && !q.on && !q.offer).slot}`);
      else if (!(Object.entries(tyre).filter(([w]) => of('tyres').takes.includes(w === '26' || w === '20' ? `${w}"` : w)).some(([, [, w]]) => w <= most)) || of('headset').takes !== `${inch} ${got('headset').cups}`
        || Math.abs(got('hubs').width - +of('hubs').takes.match(/^(\d+) mm/)[1]) > 5 || (of('brakes').takes === 'Disc brakes') !== (f.mounts === 'disc')) wrong.push(`${f.id}: what it needs is said wrong`);
      s.owned.frame[f.id] = 1; frames++;
      const no = S.startBare(s, f.id) || S.leave(s).no, run = R.runFor(s);
      if (no || run?.bike.build.frame !== f.id) { wrong.push(`${f.id}: does not wait in the stand ${no}`); continue; }
      const list = R.plan(s, run.at, town[frames % 2]);
      for (const q of list) {
        if (!q.offer) { if (!q.have) wrong.push(`${f.id}: no ${q.slot} in town`); continue; }
        gain(s, q.slot, q.offer.id, 1);
        if (q.offer.gotIn) ordered++;
        if (!R.buyFor(s, q.slot, q.offer.id)) wrong.push(`${f.id}: the ${q.offer.id} does not go on`);
      }
      const left = R.plan(s, R.runFor(s).at).filter(q => !q.have).length, back = S.toStand(s, s.garage.indexOf(S.waiting(s))), rest = S.fitRest(s);
      if (left || back || rest || s.off.length || list.some(q => q.offer && s.build[q.slot] !== q.offer.id)) wrong.push(`${f.id}: not built from what was bought ${back || rest || ''}`);
      caps.push(list.reduce((n, q) => n + (q.offer?.price ?? 0), 0));
    }
    console.log(`Parts runs: ${R.staples(town[0]).length} common items at the co-op, ${R.staples(town[1]).length} at the bike shop; ${frames} bare frames built whole from the two for ${Math.min(...caps)} to ${Math.max(...caps)} caps (${ordered} parts got in specially): ${wrong.length ? wrong.slice(0, 8).join('; ') : 'yes'}.`);
    expect(!wrong.length && frames > 50, `parts runs are wrong: ${wrong.length}`);
  }

  // People: eight on every map, clear of the trees and the water, every buyer's kind in the build book.
  const { PEOPLE, BAG } = P;
  console.log(`People: ${PEOPLE.map(p => `${p.name}${p.kind ? ` (${p.kind.name})` : ''} by the ${p.segment}`).join('; ')}. Pete's bag ${BAG ? Math.round(Math.hypot(BAG.x - P.person('pete').x, BAG.z - P.person('pete').z)) + ' m from him' : 'nowhere'}.`);
  expect(PEOPLE.length === 8 && PEOPLE.every(p => !blocked(p.x, p.z) && surfaceAt(p.x, p.z) !== 'water' && (p.role !== 'buyer' || BOOK.includes(p.kind))) && BAG && !blocked(BAG.x, BAG.z), 'the people are not all placed');

  // The first ride's lessons (story.js LESSONS): a new rider gets them before the story, each passed by what main.js watches
  // for; a rider with miles on the clock skips them.
  {
    const blank = more => ({ odo: 0, caps: 0, jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], sold: {}, ...more });
    const play = (fresh, pad) => {                         // the goals done in order, on a controller or the keys
      const ev = { stood: 0, kept: 0, pumps: 0, hops: 0, stops: 0, off: 0, on: 0 }, done = [];
      const make = { ride: () => { fresh.odo += 110; }, keep: () => { ev.kept = 5; }, stand: () => { ev.stood = 5; }, pump: () => { ev.pumps = 3; }, hop: () => { ev.hops = 2; }, stop: () => { ev.stops = 1; }, off: () => { ev.off = ev.on = 1; } };
      for (let guard = 0; guard < 20 && S.learning(fresh); guard++) {
        S.tick(fresh, { x: 0, z: 0 }, {}, ev, pad).forEach(e => e.kind === 'done' && done.push(e.goal));
        const g = S.current(fresh);
        if (g?.chapter === 'First ride') { expect(g.progress === ` (${done.length + 1}/${pad ? 7 : 6})` || fresh.from, `the lessons count wrong: ${g.id}${g.progress}`); make[g.id](); }
      }
      return done;
    };
    const fresh = blank(), done = play(fresh, true), keys = blank(), onKeys = play(keys, false), noEasy = play(blank({ settings: { easyPedal: false } , from: 1 }), true);
    const old = { odo: 5000 }, skipped = !S.learning(old);
    console.log(`First ride: ${done.length} lessons (${done.join(', ')}), then the story's first step: ${S.current(fresh)?.id}; ${onKeys.length} on the keys; a rider with 5 km ridden skips them: ${skipped ? 'yes' : 'no'}`);
    expect(done.length === S.LESSONS.length && onKeys.length === 6 && noEasy.length === 6 && ![...onKeys, ...noEasy].some(g => /Cross/.test(g)) && S.current(fresh)?.id === S.STORY[0].id && skipped && fresh.caps === S.LESSONS.reduce((n, l) => n + (l.pay ?? 0), 0), 'the first-ride lessons can not be played through');
    // Saves from before the double tap was taught: done stays done, and half way through goes on from the same lesson.
    expect(!S.learning({ learn: 6, odo: 50 }) && !S.learning({ learn: 99 }) && S.current(blank({ learn: 3 }))?.id === 'hop' && S.current(blank({ learn: 5 }))?.id === 'off', 'an old save loses its place in the lessons');
    const put = blank({ learnOn: 'keep' }); for (let i = 0; i < 15; i++) S.tick(put, { x: 0, z: 0 }, {}, {}, i < 2);
    expect(put.learnOn === 'stand', 'with the controller put down, its lesson should give way to the next');

    // The moves to learn (moves.js): each has words for a controller, a screen and the keys, is a trick there is, and goes once done.
    const M = await import('./src/moves.js'), { TRICKS: LIST } = await import('./src/tricklist.js'), learnt = { settings: {} };
    for (const m of M.MOVES) {
      for (const [pad, touch] of [[true, false], [false, true], [false, false]]) { if (m.when && !m.when(pad, touch, learnt)) continue; const t = m.say(pad, touch, learnt); expect(t.length > 40 && !/undefined|null/.test(t) && (pad || !/Cross|Circle|Triangle/.test(t)), `how to: ${m.id}: ${t}`); }
      expect((m.tricks ?? []).every(t => LIST.some(q => q[0] === t)), `${m.id} is not on the trick list`);
    }
    const count = M.toLearn(learnt, true, false).length;
    learnt.trickList = { doubleback: 1, wheelie: 2 }; learnt.knows = { keep: 1 };
    const later = M.toLearn(learnt, true, false).map(m => m.id);
    expect(count === M.MOVES.length && later.length === count - 3 && !['backflip', 'wheelie', 'keep'].some(id => later.includes(id)) && !M.toLearn({}, false, false).some(m => m.id === 'keep'), 'the moves to learn do not follow what has been done');
    // The jumps its star can pick: there is one on every island, and a flip goes round off nearly all of them at 16 to 18 mph.
    const { createBike, stepBike } = await import('./src/physics.js'), STEP = 1 / 60, spots = M.tables(world.JUMPS);
    const tried = [...spots].sort((a, b) => a[0] - b[0]).filter((_, i, l) => i % Math.ceil(l.length / 8) === 0), land = lean => tried.filter(([x, z, a, len]) => {
      const fx = Math.sin(a), fz = Math.cos(a), b = createBike(x - fx * (len / 2 + 10), z - fz * (len / 2 + 10), a, world); b.vx = fx * 7.6; b.vz = fz * 7.6;
      let up = -1;
      for (let t = 0; t < 5; t += STEP) {
        const s = (b.x - x) * fx + (b.z - z) * fz, go = up < 0 && s >= -0.21 * len; if (go) up = 0;
        stepBike(b, { pedal: Math.hypot(b.vx, b.vz) < 7.6 ? 1 : 0, brake: 0, steer: 0, hop: go ? 1 : 0, hopHeld: up >= 0 ? 1 : 0, lean: up >= 0 ? lean : 0 }, STEP, world);
        if (up >= 0) up += STEP; if (/flip/.test(b.trick || '')) return !b.looped; if (up > 0.3 && b.grounded) return false; b.trick = '';
      }
      return false;
    }).length, b1 = land(1), f1 = land(-1);
    console.log(`Moves to learn: ${count} with a controller; ${spots.length} tabletops for the star, ${tried.length} tried at 17 mph: ${b1} backflips, ${f1} front flips`);
    expect(spots.length > 0 && Math.min(b1, f1) >= tried.length * 0.7, 'the tabletops the star picks should flip a bike');
  }

  // The story, played through by making each step's goal come true; every challenge's test runs.
  const save = { learn: S.LESSONS.length, free: false, caps: 0, kits: 0, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(s => [s, { [STOCKED[s]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [],
    plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, tricks: 0 };
  save.owned.chain[STOCK.chain] = 0.5;
  const ride = { km: 1, climb: 0 }, said = [];
  let at = { x: 0, z: 0 }, steps = 0;
  const L = await import('./src/locals.js');
  for (let guard = 0; guard < 80 && S.current(save); guard++) {
    const out = S.tick(save, at, ride);
    said.push(...out.filter(e => e.kind === 'say' && e.chapter !== 'Side quest'));
    steps += out.filter(e => e.kind === 'done').length;
    const g = S.current(save);
    if (!g) break;
    at = g.near ? g.near() : { x: 0, z: 0 };
    ({ chain: () => { save.owned.chain[STOCK.chain] = 1; }, sprint: () => { save.best.x = 60; }, parcels: () => save.jobsDone.push('a', 'b'),
      hidden: () => save.known.push(WORKSHOPS.findIndex(w => w.hidden)), modern: () => { const l = PARTS.light.find(q => q.year >= 2005); save.build.light = l.id; save.owned.light[l.id] = 1; },
      book: () => save.book.push('x'), garage: () => save.garage.push({}), sell: () => { save.sold.x = {}; }, stashes: () => save.found.push(1, 2, 3), summits: () => save.summits.push(0, 1),
      gold: () => save.golds.push(P.person('mo').segment), tricks: () => { save.tricks += 10; }, alleycat: () => { save.alleycat = { won: 1 }; },
      ...Object.fromEntries(['meet', 'stamp1', 'stamp2', 'stamp4', 'first', 'half', 'all'].map(step => [step, () => {      // the passport's steps: talk to locals, their leads marked done
        const a = L.locals().find(q => !L.stamped(save, q)); L.talk(save, a); if (step !== 'meet') { save.areas[a.id].n = a.leads.length; L.talk(save, a); } }])),
      ...Object.fromEntries([['coffee', 'coffee'], ['cat', 'cat'], ['hang', 'hangout']].map(([step, id]) => [step, () => { const d = ((save.done ??= {})[MAP_ID] ??= {})[id] ??= { n: 0 }; d.n++; }])),
      light: () => { const l = PARTS.light.find(q => q.id !== 'none'); save.build.light = l.id; save.owned.light[l.id] = 1; } })[g.id]?.();
  }
  const challenges = S.CHALLENGES.filter(c => { try { c.test(save, {}, ride); return false; } catch { return true; } });
  console.log(`Story: ${S.STORY.length} steps in ${S.STORY.filter(q => q.chapter).length} chapters, ${said.length} lines said, played through to the end: ${!S.current(save) ? 'yes' : 'no, stuck at ' + S.current(save).id}, paying ${save.caps} caps and ${save.kits} kits. ${S.CHALLENGES.length} challenges.`);
  expect(!S.current(save) && steps === S.STORY.length && said.length === S.STORY.length + 1 && !challenges.length, 'the story can not be played through');

  // The alleycat: four checkpoints, a time allowed between 3 and 15 minutes, won when they're all taken and you're back.
  const race = S.planAlleycat({ known: [0] }, () => 0.3), cat = { alleycat: null };
  let end = '';
  for (const i of race.stops) end = S.alleycatFrame(cat, race, WORKSHOPS[i], 30);
  end = S.alleycatFrame(cat, race, WORKSHOPS[0], 1);
  console.log(`Alleycat: ${race.stops.map(i => WORKSHOPS[i].name).join(', ')}; ${Math.round(S.tour(race.stops))} m round in straight lines, ${Math.floor(race.par / 60)}:${String(race.par % 60).padStart(2, '0')} allowed; ridden in ${race.t} s: ${end}.`);
  expect(race.stops.length === 4 && race.par > 180 && race.par < 1500 && end === 'won' && cat.alleycat.won === 1, 'the alleycat is wrong');
}

// Fishing (fishing.js): every map has water to fish with fish in it, a bank to stand on, bites at a sensible pace for a lure
// fished right, and fights a careful angler wins and a careless one mostly loses.
{
  const Fi = await import('./src/fishing.js');
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const kinds = [...new Set(Fi.BODIES.map(b => b.kind))];
  const species = k => Object.entries(Fi.FISH).filter(([, f]) => f.lives[k]).map(([id]) => id);
  // A bank for each body: from a point 5 m off its shore, the bank search finds water of that body.
  const banks = Fi.BODIES.filter(b => b.area > 300).map(b => {
    const q = b.pieces[0], p = q.p;
    for (let k = 0; k < p.length; k += 2) for (let a = 0; a < 8; a++) {
      const x = p[k] + 5 * Math.cos(a * 0.785), z = p[k + 1] + 5 * Math.sin(a * 0.785);
      if (surfaceAt(x, z) === 'water' || blocked(x, z)) continue;
      const s = Fi.bankNear(x, z);
      if (s) return s;
    }
    return null;
  });
  const reachable = banks.filter(Boolean).length;
  // Never into the rock (Finn, 2026-12-20: on a steep coast it put him inside the rock, below where he stood): from points all
  // round every shore, the bank found is walked to without a drop steeper than STEEP, with the head in the open, at most HIGH over the water.
  let banked = 0, badBank = 0;
  for (const w of world.WATERS) for (let k = 0; k < w.p.length; k += 10) for (const off of [5, 10]) for (let a = 0; a < 4; a++) {
    const x = w.p[k] + off * Math.cos(a * 1.57), z = w.p[k + 1] + off * Math.sin(a * 1.57);
    if (surfaceAt(x, z) === 'water' || blocked(x, z)) continue;
    const s = Fi.bankNear(x, z);
    if (!s) continue;
    banked++;
    const n = Math.ceil(Math.hypot(s.x - x, s.z - z) / 0.25);
    let walk = true;
    for (let i = 1; i <= n; i++) if (height(x + (s.x - x) * i / n, z + (s.z - z) * i / n) < height(x + (s.x - x) * (i - 1) / n, z + (s.z - z) * (i - 1) / n) - Fi.STEEP - 0.02) walk = false;
    if (!walk || !Fi.headClear(s.x, s.z) || height(s.x, s.z) - s.piece.y > Fi.HIGH) badBank++;
  }
  console.log(`  banks from ${banked} spots round the shores: ${badBank} down a drop, in the ground or too high`);
  // Which way you face (Finn, 2026-12-25: "really hard to catch fish by that pier": beside the Captain it was the corner of the quay, and casts hit the shore).
  { const met = banks.filter(Boolean), over = b => height(b.x, b.z) - b.piece.y; let wet0 = 0, wet1 = 0, off = 0;
    for (const b of met) { const f = Fi.faceWater(b, 24); if (Fi.openWater(b, b.yaw, 24) >= 7) wet0++; if (Fi.openWater(f, f.yaw, 24) >= 7) wet1++;
      if (f !== b && (over(f) > Math.max(Fi.HIGH, over(b)) || over(f) < Math.min(-0.3, over(b) - 0.2) || blocked(f.x, f.z) || !Fi.headClear(f.x, f.z))) off++; }
    console.log(`  room to cast in front of you: ${wet0} of ${met.length} banks as found, ${wet1} once you turn to the water`);
    expect(wet1 >= wet0 && !off, 'fishing: turning to the water leaves less room to cast, or puts you down a drop, under water or in a tree'); }
  expect(!badBank, 'fishing: a bank puts you down a cliff, inside the ground, or too high over the water');
  // Bites: seconds to a bite for the best and the worst thing to fish in each kind of water, at noon and at dusk.
  const rate = (kind, lure, how, hour = 12.5) => Fi.biters({ kind, lure, depth: Fi.depthAt(kind, 12), how, hour }).reduce((s, [, r]) => s + r, 0);
  const rows = kinds.map(k => {
    const all = Object.keys(Fi.LURES).map(l => [l, rate(k, l, 1)]).sort((a, b) => b[1] - a[1]);
    return [k, species(k), all[0], all.at(-1), rate(k, 'worm', 1), rate(k, all[0][0], 1, 19.5)];
  });
  console.log(`\nFishing: ${Fi.BODIES.length} bodies of water (${kinds.join(', ')}); a bank found at ${reachable} of ${banks.length}; ${Fi.LUNKER ? `${Fi.LUNKER.name}, a ${Fi.LUNKER.inches.toFixed(0)}" ${Fi.FISH[Fi.LUNKER.id].name.toLowerCase()} in ${Fi.LUNKER.body}` : 'no lunker'}.`);
  for (const [k, sp, best, worst, worm, dusk] of rows)
    console.log(`  ${k.padEnd(7)} ${sp.length} kinds of fish · best ${Fi.LURES[best[0]].name} a bite in ${(1 / best[1]).toFixed(0)} s (${(1 / dusk).toFixed(0)} s at dusk) · worm ${(1 / worm).toFixed(0)} s · worst ${Fi.LURES[worst[0]].name} ${worst[1] ? (1 / worst[1]).toFixed(0) + ' s' : 'never'}`);
  expect(Fi.BODIES.length && reachable >= banks.length * 0.8, 'fishing: there is no water, or no bank to stand on beside most of it');
  expect(rows.every(([, sp, best, , worm, dusk]) => sp.length >= 3 && 1 / best[1] > 6 && 1 / best[1] < 60 && 1 / worm < 150 && dusk >= best[1] * 0.95), 'fishing: a kind of water has too few fish, or bites come too fast or too slow');
  // Presentation: a worm left still beats one dragged; a spinner reeled at its speed beats one left; a dry fly drifting with the current beats one dragging.
  expect(Fi.presentation('worm', 0, { settled: 4 }) > 3 * Fi.presentation('worm', 0.8) && Fi.presentation('mepps', 0.8) > 3 * Fi.presentation('mepps', 0)
    && Fi.presentation('adams', 0.55, { flow: 0.55 }) > 3 * Fi.presentation('adams', 1.2, { flow: 0.55 }), 'fishing: fishing a lure the right way is no better than the wrong way');
  // Fights: careful (reel only while it rests, lean against the run, ease off on jumps), steady (reel unless the line is near its limit), careless (reel through everything).
  const fight = (id, inches, rod, how) => {
    const s = Fi.createFight({ id, inches, lb: Fi.weightOf(id, inches) }, rod, 18, rnd);
    for (let t = 0; t < 240; t += DT) {
      const inp = how === 'careful' ? { reel: s.run <= 0 && s.tension < 0.8 && s.jump <= 0, lean: -s.side } : how === 'steady' ? { reel: s.tension < 0.85 && s.jump <= 0 } : { reel: true };
      for (const e of s.step(DT, inp)) if (e.type === 'landed' || e.type === 'snapped' || e.type === 'unhooked') return [e.type, t];
    }
    return ['timeout', 240];
  };
  const tally = (id, inches, rod, how, n = 20) => { let won = 0, secs = 0; for (let i = 0; i < n; i++) { const [e, t] = fight(id, inches, rod, how); if (e === 'landed') { won++; secs += t; } } return [won / n, won ? secs / won : 0]; };
  const cases = [['bluegill', 8, 'zebco33'], ['brook', 10, 'tenkara'], ['largemouth', 15, 'zebco33'], ['largemouth', 22, 'zebco33'], ['smallmouth', 18, 'featherlight'], ['rainbow', 20, 'redington'], ['carp', 30, 'uglystik']];
  const results = cases.map(([id, inch, rod]) => [id, inch, rod, tally(id, inch, rod, 'careful'), tally(id, inch, rod, 'careless')]);
  for (const [id, inch, rod, [cw, ct], [xw]] of results) console.log(`  a ${inch}" ${Fi.FISH[id].name.toLowerCase()} (${Fi.sayWeight(Fi.weightOf(id, inch))}) on the ${Fi.RODS[rod].name}: careful lands ${Math.round(cw * 100)}% in ${ct.toFixed(0)} s, careless ${Math.round(xw * 100)}%`);
  const big = results.filter(([id, inch]) => Fi.weightOf(id, inch) > 2.5);
  expect(results.every(([, , , [cw, ct]]) => cw >= 0.9 && ct < 160) && big.every(([, , , , [xw]]) => xw <= 0.4) && tally('largemouth', 22, 'tenkara', 'careful')[0] < 0.2,
    'fishing: a careful angler loses fish, a fight drags on, reeling through everything lands the big ones, or a tenkara rod lands a big bass');
  // The log: a first fish pays 2, a trophy 3 more, a lunker 10.
  const fs = Fi.freshFishing(), first = Fi.record(fs, { id: 'pickerel', inches: 23, lb: 3 }, 'x'), again = Fi.record(fs, { id: 'pickerel', inches: 12, lb: 0.5 }, 'x');
  expect(first.caps === 5 && again.caps === 0 && fs.caught.pickerel.n === 2 && fs.caught.pickerel.best === 23 && fs.log.length === 2, 'fishing: the catch log or its caps are wrong');
  // The two rods left by the water.
  const rods = world.STASHES.filter(t => t.gear === 'rod');
  expect(rods.length === 2 && rods.every(t => [0, 1, 2, 3, 4, 5, 6, 7].some(a => surfaceAt(t.x + 6 * Math.cos(a * 0.785), t.z + 6 * Math.sin(a * 0.785)) === 'water')), 'fishing: the rods left by the water are missing or not by water');
  // Ice fishing (2026-12-19, with seasons): frozen water can be fished through a hole wherever it is deep enough. Under
  // the ice perch, pickerel, crappie and trout feed, the bass hardly; a jig fished with lifts beats one left hanging.
  world.setFrozen(true);
  const iceSpots = Fi.BODIES.filter(b => b.area > 300).map(b => {
    const p = b.pieces[0].p;
    let cx = 0, cz = 0; for (let k = 0; k < p.length; k += 2) { cx += p[k]; cz += p[k + 1]; } cx /= p.length / 2; cz /= p.length / 2;
    for (let k = 0; k < p.length; k += 2) for (const t of [0.5, 0.3, 0.7, 0.15]) { const s = Fi.iceAt(p[k] + (cx - p[k]) * t, p[k + 1] + (cz - p[k + 1]) * t); if (s && s.depth >= 0.7) return s; }
    return null;
  });
  const onIce = iceSpots.filter(Boolean).length, openBank = Fi.bankNear(...(() => { const b = Fi.BODIES[0].pieces[0].p; return [b[0] + 3, b[1] + 3]; })());
  world.setFrozen(false);
  const iceKinds = kinds.filter(k => k !== 'brook' && k !== 'marsh');
  const iceRows = iceKinds.map(k => {
    const list = Fi.biters({ kind: k, lure: 'jig', depth: Fi.depthAt(k, 15), how: Fi.presentation('jig', 0, { twitched: 1, ice: true }), ice: true });
    const hung = Fi.biters({ kind: k, lure: 'jig', depth: Fi.depthAt(k, 15), how: Fi.presentation('jig', 0, { twitched: 9, ice: true }), ice: true });
    const tip = Fi.biters({ kind: k, lure: 'shiners', depth: Fi.depthAt(k, 15), how: Fi.presentation('shiners', 0, { settled: 5, ice: true }), ice: true });
    const sum = l => l.reduce((s, [, r]) => s + r, 0), top = [...list].sort((a, b) => b[1] - a[1])[0];
    return [k, sum(list), sum(hung), sum(tip), top?.[0], list];
  });
  console.log(`  ice: a hole can be drilled in ${onIce} of ${iceSpots.length} frozen bodies; ${iceRows.map(([k, j, h, t, top]) => `${k} jigged a bite in ${(1 / j).toFixed(0)} s (hung still ${(1 / h).toFixed(0)} s), tip-up ${(1 / t).toFixed(0)} s, mostly ${top}`).join('; ')}`);
  const bassShare = iceRows.map(([, j, , , , list]) => (list.find(([id]) => id === 'largemouth')?.[1] ?? 0) / j);
  expect(onIce >= iceSpots.length * 0.6 && iceRows.every(([, j, h, t]) => 1 / j > 8 && 1 / j < 90 && j > 2 * h && 1 / t < 150) && bassShare.every(b => b < 0.15)
    && Fi.biters({ kind: 'pond', lure: 'hulapopper', depth: 2, ice: true }).length === 0,
    'ice fishing: no hole to be had on frozen water, bites too fast or slow through the ice, a jig left hanging does as well as one jigged, bass bite well, or a popper works under the ice');
  // Fish you can see (Finn, 2026-12-20): a school cruises in front of the bank; the right lure fished right and brought across
  // in front of them draws them in, the wrong one (a dry fly dragged across a pond) hardly ever does. Casts straight out
  // from the bank's spot, retrieved at the lure's own speed; seconds of retrieving per fish that comes to it.
  const still = Fi.BODIES.filter(b => b.name && ['pond', 'lake'].includes(b.kind)).sort((a, b) => b.area - a.area)[0];
  const school = (lure, speed, casts = 60) => {
    if (!still) return null;
    let took = 0, secs = 0, follows = 0;
    const p = still.pieces[0];
    for (let c = 0; c < casts; c++) {
      let spot = null;
      for (let k = c; k < c + p.p.length / 2 && !spot; k++) { const i = (k * 2) % p.p.length; spot = Fi.bankNear(p.p[i] + (p.p[i] - p.cx) * 0.02, p.p[i + 1] + (p.p[i + 1] - p.cz) * 0.02, 10); }
      if (!spot) continue;
      const S = Fi.createSchool(spot, 22, rnd), keen = Fi.keenness(Fi.biters({ kind: still.kind, lure, depth: 2, how: Fi.presentation(lure, speed, { twitched: 0.5 }) }), still.kind);
      const yaw = spot.yaw + (rnd() - 0.5) * 0.6;
      let lx = spot.x + Math.sin(yaw) * 18, lz = spot.z + Math.cos(yaw) * 18;
      if (surfaceAt(lx, lz) !== 'water') continue;
      for (let t = 0; t < 60; t += 0.05) {
        const d = Math.hypot(lx - spot.x, lz - spot.z);
        if (d < 2.2 || surfaceAt(lx, lz) !== 'water') break;
        lx += (spot.x - lx) / d * speed * 0.05; lz += (spot.z - lz) / d * speed * 0.05; secs += 0.05;
        const f = Fi.stepSchool(S, 0.05, { x: lx, z: lz }, keen, rnd);
        follows += S.fish.filter(q => q.mode === 'follow').length * 0.05;
        if (f) { took++; break; }
      }
    }
    return { took, secs, follows };
  };
  const right = school('mepps', 0.8), wrong = school('adams', 0.8);
  if (right) console.log(`  fish you can see, ${still.name}: a Mepps reeled in comes back with a fish ${right.took} casts in 60 (one a ${(right.secs / Math.max(1, right.took)).toFixed(0)} s of reeling); a dry fly dragged in, ${wrong.took}`);
  expect(!right || (right.took >= 8 && right.took >= 3 * Math.max(1, wrong.took) && right.secs / right.took < 120), 'fishing: fish in the school hardly come to the right lure, or come to the wrong one as well');
  // Cover (2026-12-21): most banks have cover in front of them, on the water and clear of the bank, the same each visit;
  // a lure by it gets more bites and the bigger fish; weeds snag a spinner but not a weedless worm or a frog on top.
  const covered = banks.filter(Boolean).map(b => [b, Fi.coverFor(b, 24)]);
  const coverOK = covered.every(([b, c]) => c.every(p => surfaceAt(p.x, p.z) === 'water') && JSON.stringify(Fi.coverFor(b, 24)) === JSON.stringify(c));
  const withCover = covered.filter(([, c]) => c.length).length, pc = covered.flatMap(([, c]) => c);
  console.log(`  cover: in front of ${withCover} of ${covered.length} banks (${['pads', 'weeds', 'log', 'rock'].map(k => `${pc.filter(p => p.kind === k).length} ${k}`).join(', ')}); a lure right by it gets ${Fi.coverBoost([{ kind: 'weeds', x: 0, z: 0, r: 2 }], 2, 0).toFixed(1)}x the bites`);
  const weeds = [{ kind: 'weeds', x: 0, z: 0, r: 2 }];
  expect(coverOK && withCover >= covered.length * 0.6 && Fi.coverBoost(weeds, 2, 0) > 1.6 && Fi.coverBoost(weeds, 9, 0) < 1.05
    && Fi.coverSnag(weeds, 0, 0, 'mepps') > 0.3 && Fi.coverSnag(weeds, 0, 0, 'trickworm') === 0 && Fi.coverSnag(weeds, 0, 0, 'frog') === 0,
    'fishing: cover lies on dry land, moves between visits, is rare, makes no difference, or snags weedless lures');
  // The season: trout bite best in the cool months, bass in the warm (rates at noon in a river and a pond, May against July).
  // In New England's water, whatever island this is: a cold loch keeps its trout biting all summer (climate.js).
  const per = (kind, lure, month, id) => Fi.biters({ kind, lure, depth: 2, month }).filter(([f]) => f === id).reduce((s, [, r]) => s + r, 0) / Fi.seasonFactor(id, kind, month) * Fi.seasonFactor(id, kind, month, Fi.WATER_TEMP);
  const troutMay = per('brook', 'pheasant', 2.5, 'brook'), troutJul = per('brook', 'pheasant', 4.5, 'brook'), bassMar = per('pond', 'trickworm', 0.5, 'largemouth'), bassJul = per('pond', 'trickworm', 4.5, 'largemouth');
  console.log(`  seasons in New England's water: a nymph in a brook, a brook trout in ${(1 / troutMay).toFixed(0)} s in May, ${(1 / troutJul).toFixed(0)} s in July; a trick worm in a pond, a largemouth in ${(1 / bassMar).toFixed(0)} s in March, ${(1 / bassJul).toFixed(0)} s in July`);
  // Hatches: none in winter, likely on a brook in May's afternoon or a June evening; in one, a dry fly out-fishes a nymph.
  const hatchMay = Fi.hatchOdds('brook', 2.2, 14), hatchJan = Fi.hatchOdds('brook', 10.5, 14);
  const dryIn = Fi.biters({ kind: 'brook', lure: 'adams', depth: 1, hatch: 1 }).reduce((s, [, r]) => s + r, 0), nymphIn = Fi.biters({ kind: 'brook', lure: 'pheasant', depth: 1, hatch: 1 }).reduce((s, [, r]) => s + r, 0);
  console.log(`  hatches: on a brook mid-May at 2 pm ${Math.round(hatchMay.odds * 100)}% (${hatchMay.hatch?.name}), January ${Math.round(hatchJan.odds * 100)}%; in a hatch a dry fly gets ${(dryIn / nymphIn).toFixed(1)}x a nymph's bites`);
  expect(troutMay > 1.5 * troutJul && bassJul > 2 * bassMar && hatchMay.odds > 0.4 && !hatchJan.odds && dryIn > 1.5 * nymphIn, 'fishing: the seasons or hatches make no difference');
  // The drag: tight turns a fish quicker but the head shakes can part the line; light is safe and slow.
  const dragFight = drag => { let won = 0, snapped = 0, secs = 0; for (let i = 0; i < 30; i++) { const s = Fi.createFight({ id: 'largemouth', inches: 23, lb: Fi.weightOf('largemouth', 23) }, 'zebco33', 18, rnd, { drag });
    for (let t = 0; t < 240; t += DT) { const ev = s.step(DT, { reel: s.run <= 0 && s.tension < 0.8 && s.jump <= 0, lean: -s.side }); if (ev.some(e => e.type === 'landed')) { won++; secs += t; break; } if (ev.some(e => e.type === 'snapped')) { snapped++; break; } if (s.end) break; } }
    return [won, snapped, won ? secs / won : 0]; };
  const [lw, ls, lt] = dragFight(0.5), [mw, , mt] = dragFight(0.7), [tw, ts, tt] = dragFight(0.9);
  console.log(`  drag on a 23" largemouth, careful: light lands ${lw}/30 in ${lt.toFixed(0)} s (${ls} snapped), middling ${mw}/30 in ${mt.toFixed(0)} s, tight ${tw}/30 in ${tt.toFixed(0)} s (${ts} snapped)`);
  expect(lw >= 25 && mw >= 25 && ts > ls + 3 && lt > mt, 'fishing: the drag setting makes no difference (tight should snap big fish more, light take longer), or a light drag loses fish');
  // The hook (Finn, 2026-12-21: "The timing on fishing is brutal"): with every lure, on every fish, open water and ice, there are
  // at least two seconds to press it, and a bobber's nibbles are all over before the prompt comes up.
  let shortest = Infinity, early = 0;
  for (const l of Object.keys(Fi.LURES)) for (const id of Object.keys(Fi.FISH)) for (const ice of [false, true]) for (let i = 0; i < 20; i++) {
    const t = Fi.take(l, id, rnd, ice); shortest = Math.min(shortest, t.window[1] - t.window[0]); if (t.nibbles.some(n => n >= t.window[0]) || t.window[0] < t.under) early++;
  }
  console.log(`  setting the hook: at least ${shortest.toFixed(1)} s to press it, whatever took what`);
  expect(shortest >= 2 && !early, 'fishing: too little time to set the hook, or the prompt comes up before the bobber goes under');
  // Tackle where the town's riders shop, and someone on the bank of the water to say what to throw.
  expect(Fi.sellsTackle(0) && WORKSHOPS.some((w, i) => w.kind === 'shop' && Fi.sellsTackle(i)), 'fishing: the co-op or the bike shop sells no rods');
  const A = Fi.anglers();
  console.log(`  anglers: ${A.map(a => `${a.name} on ${a.body.name}`).join(', ') || 'none'}`);
  expect(A.length >= 1 && A.every(a => !blocked(a.x, a.z) && surfaceAt(a.x, a.z) !== 'water' && Fi.advice(a.body).length > 40), 'fishing: no angler on any bank, or one stands in the water or a tree');
}

// Wren's far cups (farcups.js), in a story game: a wing opened where the table says goes by each kite's with your hands off; each float is on open water a kayak can be put in on; the wing itself is
// in the bag only once it is given, and always outside the story.
if (OPEN.includes(MAP_ID)) {
  const Fc = await import('./src/farcups.js'), { PARA, FLIES, createGlide, stepGlide, tryPara, paraKick } = await import('./src/flight.js'), { afloat } = await import('./src/boats.js'), { bankNear } = await import('./src/fishing.js');
  const list = Fc.cups(), told = { chapter: 2.5, work: { on: true, done: [] }, caps: 0 }, away = [];
  for (const c of list.filter(q => q.kite)) {
    const [x, z, a] = c.from, y = height(x, z), up = paraKick([0, 0], a), g = Object.assign(createGlide(x, z, y, a, PARA), { v: PARA.best, vy: up }); let near = Infinity;
    while (!g.landed && g.t < 40) { stepGlide(g, 1 / 30, {}, [0, 0], height, world.HALF); near = Math.min(near, Math.hypot(g.x - c.x, g.z - c.z, g.y - c.y)); }
    if (blocked(x, z) || near > 5 || tryPara(x, z, y, a, [0, 0], height, { up, half: world.HALF }).t < FLIES) away.push(`${c.id} (${near.toFixed(1)} m)`);
  }
  for (const c of list.filter(q => !q.kite)) {
    let bank = false; for (let r = 8; r < 320 && !bank; r += 8) for (let k = 0; k < 24 && !bank; k++) bank = !!bankNear(c.x + Math.sin(k / 3.82) * r, c.z + Math.cos(k / 3.82) * r, 14);
    if (!afloat(c.x, c.z) || !afloat(c.x + 3, c.z) || !afloat(c.x, c.z + 3) || !bank) away.push(c.id);
  }
  expect(list.length >= 3 && !away.length, `far cups out of reach: ${list.length} of them, ${away.join(', ')}`);
  const k = list.find(q => q.kite), f = list.find(q => !q.kite), at = (c, y = 0) => ({ x: c.x + 2, y: c.y ?? y, z: c.z });
  expect(!Fc.reach({}, at(k), 'wing') && !Fc.reach(told, { ...at(k), y: 0 }, '') && Fc.reach(told, at(k), 'wing')?.cup === k && !Fc.reach(told, at(k), 'wing') && Fc.reach(told, at(f), 'boat')?.cup === f && told.farCups.length === 2 && told.caps > 0, 'a far cup is not had once, by the wing or the boat');
  expect(Fc.hasWing({}) && !Fc.hasWing(told) && Fc.hasWing({ ...told, wing: true }) && Fc.hasWing({ ...told, chapter: 3 }) && Fc.hasWing({ ...told, glides: { para: 1 } }), 'who has the paraglider');
}
// Boats (Finn, 2026-12-20: "hop in a canoe with your bike ... take it downstream ... boats sailing around ... a folding kayak").
// Every canoe launch is stood at on dry, clear ground with room to put in; a canoe paddles each river from its upper put-in to
// its lower one (by a route kept 1.6 m off the banks, steered at it); the Oru puts in from the bank by every launch; a boat
// lands from where it put in; each sailboat's marks are joined by open water, and sailing goes nowhere head to wind and
// fastest across it.
{
  const Bo = await import('./src/boats.js'), Fi = await import('./src/fishing.js');
  const L = Bo.launches(), S = Bo.fleet();
  console.log(`  boats: ${L.length} canoe launches (${L.map(l => l.name).join(', ') || 'none'}); ${S.length} sailboats (${S.map(n => `${n.name} on ${n.body.name}`).join(', ') || 'none'})`);
  for (const l of L) {
    { const w = Fi.pieceAt(l.put[0], l.put[1])?.y; expect(w === undefined || Math.abs(l.y - w) < 0.5, `boats: the canoe on ${l.name} is put in at ${l.y.toFixed(1)} m, over water at ${w?.toFixed(1)}`); }
    expect(!Bo.afloat(l.x, l.z) && !blocked(l.x, l.z) && Bo.room(l.put[0], l.put[1], l.put[2], Bo.BOATS.canoe.len, Bo.BOATS.canoe.beam), `boats: the launch on ${l.name} is in the water or a tree, or has no room to put in`);
    let wx = l.x, wz = l.z;                           // a boat's length out from the bank, then back to land
    for (let r = 1; r < 14 && !Bo.afloat(wx, wz); r += 0.5) { wx = l.x + Math.sin(l.yaw) * (r + 2); wz = l.z + Math.cos(l.yaw) * (r + 2); }
    expect(!!Bo.landing(wx, wz, l.y), `boats: no landing back by the launch on ${l.name}`);
    const bank = Fi.bankNear(l.x, l.z, 14);
    expect(!!(bank && Bo.putIn(bank, 'oru')), `boats: the Oru can't put in by the launch on ${l.name}`);
  }
  for (const up of L.filter(l => /upper/.test(l.name))) {
    const down = L.find(l => l.body === up.body && /lower/.test(l.name));
    if (!down) continue;
    const G = 2, key = (i, j) => i * 100000 + j, from = [Math.round(up.put[0] / G), Math.round(up.put[1] / G)];
    const ok = (i, j) => { const x = i * G, z = j * G; if (!Bo.afloat(x, z)) return false; for (let a = 0; a < 8; a++) if (!Bo.afloat(x + 1.6 * Math.cos(a * 0.785), z + 1.6 * Math.sin(a * 0.785))) return false; return true; };
    const prev = new Map([[key(...from), null]]), q = [from];
    let end = null;
    for (let h = 0; h < q.length && !end && h < 400000; h++) {
      const [i, j] = q[h];
      if (Math.hypot(i * G - down.put[0], j * G - down.put[1]) < 5) { end = [i, j]; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = key(i + di, j + dj); if (!prev.has(k) && ok(i + di, j + dj)) { prev.set(k, [i, j]); q.push([i + di, j + dj]); } }
    }
    expect(!!end, `boats: no way by water down ${up.body.name} from its upper put-in to its lower one`);
    if (!end) continue;
    const path = [];
    for (let c = end; c; c = prev.get(key(...c))) path.unshift([c[0] * G, c[1] * G]);
    const b = { kind: 'canoe', x: up.put[0], z: up.put[1], heading: up.put[2], u: 0, y: 0 };
    let k = 0, t = 0;
    for (; t < 60 * 1800 && k < path.length - 1; t++) {
      while (k < path.length - 1 && Math.hypot(path[k][0] - b.x, path[k][1] - b.z) < 6) k++;
      let d = Math.atan2(path[k][0] - b.x, path[k][1] - b.z) - b.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      Bo.stepBoat(b, { fwd: Math.abs(d) > 1 ? 0.2 : 0.8, steer: Math.max(-1, Math.min(1, -d * 2.5)) }, 1 / 60, [0, 0]);
    }
    console.log(`  boats: a canoe down ${up.body.name}, ${(path.length * G / 1000).toFixed(1)} km by water, in ${(t / 60 / 60).toFixed(1)} min`);
    expect(k >= path.length - 1, `boats: a canoe gets stuck going down ${up.body.name}`);
  }
  for (const n of S) {
    const clearLeg = (p, r) => { const m = Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]) / 6); for (let i = 0; i <= m; i++) if (!Bo.afloat(p[0] + (r[0] - p[0]) * i / m, p[1] + (r[1] - p[1]) * i / m)) return false; return true; };
    expect(n.marks.length >= 4 && n.marks.every((m, i) => clearLeg(m, n.marks[(i + 1) % n.marks.length])), `boats: the ${n.name}'s round on ${n.body.name} crosses land`);
  }
  const wind = [4, 0], at = h => Bo.sailing(h, wind).speed;    // a 4 m/s wind blowing east (from the west)
  expect(at(-Math.PI / 2) === 0 && at(0) > at(Math.PI / 2) && at(0) > 1.5 && at(Math.PI / 2) > 1, 'boats: a sailboat sails head to wind, or hardly sails across it');
}

// Breakdowns and other riders (Finn, 2026-12-19: breakdowns "possible, but also kind of a sparse occurrence", other riders
// "doing their own thing" who break down and can be helped, and tubeless). A cared-for bike goes tens of km between
// troubles and never has two within GAP; a worn chain stood on snaps far sooner; a rim strike pinches a tube about a quarter
// of the time and a tubeless tyre only burps now and then; every trouble has a fix in a stocked tool roll and none without
// one; a snapped chain only scoots at a walk and a flat drags. The riders keep moving along the paths, out of the water,
// through junctions, and one of them breaks down and can be helped.
{
  const B = await import('./src/breakdowns.js'), { createRiders, JUNCTIONS } = await import('./src/riders.js');
  const { tuneFor } = await import('./src/tune.js'), { STOCK, normalise, SLOTS } = await import('./src/catalogue.js');
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rider = (extra = {}) => ({ free: false, settings: {}, odo: B.GRACE, troubleAt: -1e9, trouble: null, caps: 0, true: 1, build: normalise(STOCK),
    owned: Object.fromEntries(Object.keys(SLOTS).map(q => [q, { [STOCKED[q]]: 1 }])), ...extra });
  const between = (how, km) => {         // km per breakdown over `km` of riding, and the shortest gap seen
    const st = rider(); let n = 0, last = -Infinity, gap = Infinity;
    for (let m = 0; m < km * 1000; m += 10) {
      st.odo += 10;
      if (B.rideOn(st, 10, how, rand)?.kind) { n++; gap = Math.min(gap, st.odo - last); last = st.odo; st.trouble = null; }
    }
    return [km / Math.max(1, n), gap];
  };
  const [good, gap] = between({ surface: 'dirt', pedal: 0.6, chatter: 1 }, 4000), [rough] = between({ surface: 'gravel', pedal: 0.6, chatter: 6 }, 4000);
  const [worn] = between({ surface: 'dirt', pedal: 1, stand: 1, chain: 0.3 }, 1000);
  const strikes = (st, n, over = 2) => { let flats = 0; for (let i = 0; i < n; i++) { st.troubleAt = -1e9; st.trouble = null; if (B.landed(st, { impact: 6.4 + over, rimStrike: true, rimHit: 6.4 }, rand)?.kind === 'flat') flats++; } return flats / n; };
  const tubed = strikes(rider(), 8000), light = strikes(rider(), 2000, 1), tl = rider(); B.setTubeless(tl, 'ready');
  const burps = strikes(tl, 8000), gh = rider(); B.setTubeless(gh, 'split');
  const ghBurps = strikes(gh, 8000);
  // The metres to the next breakdown count from the fix: a flat ridden on for 20 km doesn't use them up.
  const late = rider({ trouble: { kind: 'flat', where: 'rear' }, toolkit: { roll: true, tubes: 1 }, odo: 40000, troubleAt: 20000 });
  B.fix(late, 'tube');
  const rested = !late.trouble && late.troubleAt === 40000;
  const sealedSt = rider(); B.setTubeless(sealedSt, 'ready');
  let sealed = 0, flatted = 0;
  for (let i = 0; i < 40000 && sealed + flatted < 200; i++) { sealedSt.troubleAt = -1e9; sealedSt.trouble = null; sealedSt.tubeless.sealant = B.SEALANT_LASTS; const r = B.rideOn(sealedSt, 1000, { surface: 'gravel' }, rand); if (r?.sealed) sealed++; else if (r?.kind === 'flat') flatted++; }
  console.log(`\nBreakdowns: one every ${good.toFixed(0)} km on a cared-for bike on dirt (never two within ${(gap / 1000).toFixed(1)} km), ${rough.toFixed(0)} km on rough gravel, ${worn.toFixed(1)} km stamping on a 30% chain; a rim strike flats a tube ${(tubed * 100).toFixed(1)}% of the time when it is well past the tyre's limit (${(light * 100).toFixed(1)}% when it isn't), burps tubeless ${(burps * 100).toFixed(1)}% (split tube ${(ghBurps * 100).toFixed(1)}%); sealant seals ${Math.round(sealed / Math.max(1, sealed + flatted) * 100)}% of punctures`);
  expect(good > 100 && good < 350 && gap >= B.GAP && rested && worn < 15 && tubed > 0.02 && tubed < 0.06 && !light && burps < 0.02 && ghBurps > burps && sealed > flatted * 3, 'breakdowns are too common, too rare or ignore their rules');
  { // a huge landing is no likelier to break a wheel than a big one, and it doesn't bend one by itself
    const st = rider(); let gone = 0; const n = 8000;
    for (let i = 0; i < n; i++) { st.troubleAt = -1e9; st.trouble = null; if (B.landed(st, { impact: 14, rimStrike: false, strength: 1 }, rand)) gone++; }
    const one = { true: 1 }; (await import('./src/economy.js')).knock(one, 14, 1);
    console.log(`  a 14 m/s landing snaps a spoke ${(gone / n * 100).toFixed(1)}% of the time and leaves a sound wheel ${Math.round(one.true * 100)}% true`);
    expect(gone / n > 0.02 && gone / n < 0.06 && one.true > 0.93, 'big landings break wheels too often, or never');
  }
  const fresh = rider({ odo: 2000, troubleAt: 0 }), off = rider({ settings: { breakdowns: false } }), free = rider({ free: true });
  let none = 0;
  for (const st of [fresh, off, free]) for (let i = 0; i < 200; i++) if (B.rideOn(st, 1000, { surface: 'gravel', chain: 0.1, pedal: 1, stand: 1, chatter: 9, tyres: 0.1 }, rand) || B.landed(st, { impact: 9, rimStrike: true }, rand)) none++;
  expect(!none, 'a breakdown came in a new save\'s first km, with breakdowns off, or in free build');
  // Every trouble: no fix without a tool roll; with a stocked one, the first fix clears it.
  const fixed = [['flat', 'rear'], ['chain'], ['loose'], ['spoke', 'front'], ['flat', 'front', true]].map(([kind, where, burp]) => {
    const bare = rider({ trouble: { kind, where, burp } }), kit = rider({ trouble: { kind, where, burp }, toolkit: { roll: true, tubes: 1, patches: 6, links: 2, spokes: 3, plugs: 0 } });
    const f = B.fixes(kit)[0], said = B.fix(kit, f.id);
    return { kind: burp ? 'burp' : kind, bare: B.fixes(bare).some(o => o.ok), ok: !!said && !kit.trouble, f };
  });
  console.log(`  fixes with a tool roll: ${fixed.map(f => `${f.kind} → ${f.f.label.toLowerCase()} (${f.f.minutes} min)`).join(', ')}; without one: ${fixed.some(f => f.bare) ? 'some' : 'none'}`);
  expect(fixed.every(f => f.ok && !f.bare), 'a breakdown has no fix, or can be fixed without a tool roll');
  // Tubeless needs what you bring (Finn, 2026-12-19: "you gotta get sealant or find it. same with stems"): tubeless-ready is the
  // rim's and tyre's own word; a setup takes a bottle of sealant, and valves on a ready pair; the valves come back when it goes.
  {
    const { PARTS } = await import('./src/catalogue.js'), part = (of, id) => PARTS[of].find(q => q.id === id);
    const rim = part('rims', 'wtb-kom-light-i25'), tyre = part('tyres', 'vittoria-mezcal'), old = part('tyres', 'panaracer-smoke'), oldRim = part('rims', 'mavic-m231');
    const ready = B.tubelessKind(rim, tyre), mixed = B.tubelessKind(rim, old), classic = B.tubelessKind(oldRim, old);
    const bare = rider(), noValves = rider({ toolkit: { ...B.freshKit(), sealant: 1 } }), both = rider({ toolkit: { ...B.freshKit(), sealant: 2, valves: 1 } });
    const got = [B.setUp(bare, rim, tyre), B.setUp(noValves, rim, tyre), B.setUp(noValves, oldRim, old), B.setUp(both, rim, tyre)];
    const used = both.toolkit.sealant === 1 && both.toolkit.valves === 0 && noValves.toolkit.sealant === 0;
    both.tubeless.sealant = 100; const topped = B.topUp(both) && both.tubeless.sealant === B.SEALANT_LASTS && both.toolkit.sealant === 0 && !B.topUp(both);
    both.build = { ...both.build, tyres: both.build.tyres === 'maxxis-ardent' ? 'wtb-nano' : 'maxxis-ardent' }; const back = !B.tubeless(both) && both.toolkit.valves === 1;
    const tl = PARTS.tyres.filter(q => q.tubeless && !q.base), tr = PARTS.rims.filter(q => q.tubeless);
    console.log(`  tubeless: ${tr.length} rims and ${tl.length} tyres tubeless-ready; a ready pair ${ready}, ready rim with a 1990 tyre ${mixed}, 90s pair ${classic}; set up with nothing: ${got[0] ?? 'no'}, sealant but no valves: ${got[1] ?? 'no'} (split tube: ${got[2]}), both: ${got[3]}; top-up ${topped ? 'uses a bottle' : 'broken'}; valves back on a tyre swap: ${back ? 'yes' : 'no'}`);
    expect(ready === 'ready' && mixed === 'split' && classic === 'split' && !got[0] && !got[1] && got[2] === 'split' && got[3] === 'ready' && used && topped && back
      && tl.every(q => !(q.year < 2000)) && tr.every(q => PARTS.rims.includes(q)), 'tubeless setups don\'t take sealant and valves as they should');
  }
  // How a broken bike rides: pedalled flat out on flat dirt for 30 s.
  const flatTop = trouble => { const w = flat('dirt'), b = createBike(0, 0, 0, w, B.troubled(tuneFor(STOCK), trouble)); run(b, { pedal: 1, brake: 0, steer: 0 }, 30, w); return kmh(b); };
  const ok = flatTop(null), rear = flatTop({ kind: 'flat', where: 'rear' }), snapped = flatTop({ kind: 'chain' });
  console.log(`  flat out on dirt: ${ok.toFixed(1)} km/h, on a rear flat ${rear.toFixed(1)}, with a snapped chain ${snapped.toFixed(1)} (scooting it along)`);
  expect(rear < ok * 0.85 && rear > 8 && snapped < 4.5 && snapped > 3, 'a flat or a snapped chain rides wrong');
  // Unlimited inventory (a setting): an empty tool roll fixes everything, fixing takes nothing away, and off again gives back what you had.
  {
    const st = rider({ trouble: { kind: 'flat', where: 'rear' }, beers: 2, smokes: 0, beans: 0, kits: 1, lube: 0, fishing: { lures: { worm: 3 }, lure: 'worm' } });
    const was = JSON.stringify(st.toolkit);
    U.setUnlimited(st, true);
    const f = B.fixes(st)[0]; B.fix(st, f.id); U.stockUp(st);
    const full = !st.trouble && st.toolkit.tubes >= 99 && st.beers >= 99 && st.treats >= 99 && st.fishing.lures.worm >= 99 && U.roomOf(st, 2) === Infinity;
    U.setUnlimited(st, false);
    console.log(`  unlimited inventory: ${f.label.toLowerCase()} with an empty roll ${full ? 'works, stays stocked' : 'FAILS'}; off again: ${st.beers} beers, worms ${st.fishing.lures.worm}`);
    expect(full && st.beers === 2 && st.fishing.lures.worm === 3 && JSON.stringify(st.toolkit) === was && U.roomOf(st, 2) === 2, 'unlimited inventory runs out, or turning it off does not give back what you had');
    // Cat treats: a bag at the corner store, kept in the rider's save, topped up with unlimited inventory (above).
    const SN = await import('./src/snacks.js'), { RIDER } = await import('./src/saves.js');
    const bag = SN.STORE.find(o => o.key === 'treats'), cat = { treats: 0 }; bag?.give(cat);
    console.log(`  cat treats: ${bag ? `${bag.name} at the corner store, ${bag.price} caps for ${cat.treats}` : 'NOT SOLD'}; one gets a cat in the basket or on your shoulders`);
    expect(bag && cat.treats === SN.TREATS.n && RIDER.includes('treats') && st.treats === 0, 'cat treats are not sold, not in the rider save, or left behind by unlimited inventory');
  }
  // Racks and bags (packing.js): five places at once, an old save's rear rack moved to the back, a bikepacking set's own frame bag;
  // found parts ride along and weigh, little things go in the little bags, a chosen place is kept, and the pile is left at a workshop.
  {
    const K = await import('./src/packing.js');
    const all = normalise({ ...STOCK, cargo: 'wald-137', rack: 'tubus-cargo', seatbag: 'jandd-mountain-wedge', framebag: 'revelate-tangle', stembag: 'swift-sidekick' });
    const five = ['cargo', 'rack', 'seatbag', 'framebag', 'stembag'].every(s => all[s] !== 'none' && !why(s, PARTS[s].find(q => q.id === all[s]), all));
    const old = normalise({ ...STOCK, cargo: 'tubus-cargo' }), moved = old.cargo === 'none' && old.rack === 'tubus-cargo';
    const set = normalise({ ...all, seatbag: 'apidura-expedition' }), own = set.framebag === 'none' && set.seatbag === 'apidura-expedition';
    const st = rider({ build: all, beers: 6, smokes: 0, beans: 0, kits: 0, lube: 0, load: [], pack: {}, parcels: [] });
    st.toolkit = { roll: true, tubes: 0, patches: 0, links: 0, spokes: 0, plugs: 0 };
    const p = resolve(all), toolsAt = K.packed(st, p).find(t => t.key === 'tools').at, light = K.weight(st, p).kg;
    K.carryHome(st, 'frame', 'gt-karakoram-92'); K.carryHome(st, 'cranks', STOCK.cranks); K.carryHome(st, 'cranks', STOCK.cranks);
    const heavy = K.weight(st, p), tune = K.laden(tuneFor(all), heavy), m0 = tuneFor(all).mass;
    K.packAt(st, 'tools', 'framebag'); const kept = K.packed(st, p).find(t => t.key === 'tools').at;
    const frameAt = K.packed(st, p).find(t => t.part?.slot === 'frame').at, n = K.dropOff(st);
    console.log(`  racks and bags: all five places at once ${five ? 'yes' : 'NO'}; an old rear rack as cargo moves to the back ${moved ? 'yes' : 'no'}; a bikepacking set's own frame bag ${own ? 'yes' : 'no'}; tool roll packed in the ${K.placeName(toolsAt)}, then kept in the ${K.placeName(kept)}; a frame and two cranksets add ${(heavy.kg - light).toFixed(1)} kg (mass ${m0.toFixed(3)} to ${tune.mass.toFixed(3)}), the frame in the ${K.placeName(frameAt)}; ${n} left at a workshop`);
    expect(five && moved && own && toolsAt === 'stembag' && kept === 'framebag' && heavy.kg - light > 3.5 && tune.mass > m0 + 0.015 && K.laden(tuneFor(all), { kg: 60, front: 30, back: 0 }).mass < m0 + 0.09 && ['rack', 'cargo', 'back'].includes(frameAt) && n === 3 && !st.load.length,
      'racks and bags do not go on together, or packing, the weight of found parts or dropping them off is wrong');
    // On you or on the bike (the Carried tab): the camera swaps from a bag onto you and back, and with no bags it can't go on the bike.
    const camAt = () => K.packed(st, p).find(t => t.key === 'camera').at, was = camAt();
    K.packAt(st, 'camera', K.otherSide(st, p, 'camera')); const worn = camAt();
    K.packAt(st, 'camera', K.otherSide(st, p, 'camera')); const back = camAt();
    const bare = K.otherSide(st, resolve(STOCK), 'camera'), them = K.packed(st, p).filter(t => ['camera', 'glass', 'kendama'].includes(t.key)).length;
    console.log(`  on you or the bike: camera in the ${K.placeName(was)}, then ${K.placeName(worn)}, then ${K.placeName(back)}; with no bags it goes ${bare === null ? 'nowhere else' : bare}; camera, binoculars and kendama ${them === 3 ? 'all have a place' : 'NOT all packed'}`);
    expect(!K.onYou(was) && K.onYou(worn) && !K.onYou(back) && them === 3, 'the Carried tab cannot swap gear between you and the bike');
  }
  // Winter crews (plows.js): roads salted, gravel plowed, nearly every trail groomed, so the stock bike gets around in deep winter; a few
  // are left deep for fat tyres. Fresh snow is off the crews' ways long before it packs down elsewhere, at once behind the machine.
  {
    const { KEEP, ways, keptAt, snowAt, stepFresh, createCrews, powder } = await import('./src/plows.js'), { tuneFor } = await import('./src/tune.js'), { STOCK } = await import('./src/catalogue.js');
    const km = { road: 0, gravel: 0, trail: 0, left: 0, powder: 0 }, care = ways();
    let off = 0, corners = 0;
    for (const p of PATHS) {
      const k = care.get(p) ?? (powder(p) ? 'powder' : 'left');
      for (let i = 2; i < p.pts.length; i += 2) km[k] += Math.hypot(p.pts[i] - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]) / 1000;
      if (k !== 'left' && k !== 'powder') for (let i = 0; i < p.pts.length; i += 2) if (!['water', 'ice'].includes(surfaceAt(p.pts[i], p.pts[i + 1]))) { corners++; if (!keptAt(p.pts[i], p.pts[i + 1])) off++; }
    }
    const W = { powder: 0, fresh: 0 }, lies = 0.93, fatRig = { ...STOCK, frame: 'surly-pugsley', brakes: 'hope-tech-3-e4', rims: 'surly-marge-lite', tyres: 'surly-nate' };
    const top = (build, surface, snow, grade = 0) => {
      const w = { ...flat(surface), height: (x, z) => z * grade }, b = createBike(0, 0, 0, w, tuneFor(build));
      b.snow = snow;
      for (let t = 0; t < 60; t += DT) stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, w);
      return Math.hypot(b.vx, b.vz) * 3.6;
    };
    const depth = k => snowAt(0, 0, lies, W, k), row = [['salted road', 'road', 'road'], ['plowed gravel', 'gravel', 'gravel'], ['groomed trail', 'dirt', 'trail'], ['untouched trail', 'dirt', null]].map(([n, s, k]) => [n, top(STOCK, s, 0), top(STOCK, s, depth(k)), top(fatRig, s, depth(k)), top(STOCK, s, 0, 0.1), top(STOCK, s, depth(k), 0.1)]);
    console.log(`  winter crews: ${km.road.toFixed(1)} km of road salted, ${km.gravel.toFixed(1)} km of gravel plowed, ${km.trail.toFixed(1)} km of trail groomed, ${km.left.toFixed(1)} km left deep${km.powder ? `, ${km.powder.toFixed(1)} km of powder tracks on the glacier` : ''}`);
    console.log(`    flat out in mid-January, km/h (stock dry, stock now, Pugsley now; stock up 10% dry, now): ${row.map(([n, ...v]) => `${n} ${v.slice(0, 3).map(x => x.toFixed(0)).join(', ')}; ${v.slice(3).map(x => x.toFixed(0)).join(', ')}`).join(' | ')}`);
    expect(km.left <= (km.trail + km.left) * 0.12, `${km.left.toFixed(1)} km of trail left deep: nearly all should be groomed`);
    expect(off <= corners * 0.01, `${off} of ${corners} corners of the crews' ways are not kept`);
    expect(row[0][2] > row[0][1] * 0.95 && row[1][2] > row[1][1] * 0.92 && row[2][2] > row[2][1] * 0.92, 'the stock bike should get along the crews\' ways in winter nearly as in the dry');
    expect(row[3][2] < row[2][2] * 0.8 && row[3][3] > row[3][2] * 1.2, 'the untouched trails should still be deep, and a fat bike the one for them');
    // A snowfall, then the crews; and each machine sent along the way you stand on comes by and leaves it clear.
    for (let t = 0; t < 180; t += 1) { stepFresh(W, 1, true); W.powder = Math.min(1, W.powder + 1 / 120); }
    const storm = depth('gravel');
    const sent = {};
    for (const [kind, on] of [['plow', ['road', 'gravel']], ['groomer', ['trail']]]) {
      const you = [...care].filter(([p, k]) => on.includes(k)).map(([p]) => ({ p, l: p.pts.reduce((s, v, i) => i < 2 || i % 2 ? s : s + Math.hypot(v - p.pts[i - 2], p.pts[i + 1] - p.pts[i - 1]), 0) })).sort((a, b) => b.l - a.l)[0]?.p;
      if (!you) continue;
      const crews = createCrews(() => 0.3);
      let x, z, m = null;                                    // a spot or two on it (about one in a hundred, at a tangle of ways, has nowhere out of sight to come from)
      for (const k of [0.5, 0.35, 0.65]) if (!m) { const i = Math.floor(you.pts.length / 2 * k) * 2; x = you.pts[i]; z = you.pts[i + 1]; m = crews.send(kind, x, z); }
      if (!m) { sent[kind] = 'could not set out'; continue; }
      const from = Math.hypot(m.x - x, m.z - z);
      let met = 0, t = 0, bad = false;
      const at = { x: x + 400, z };                         // stood off the way first, so it drives on through
      while (crews.out.includes(m) && t < 400) { t += DT; if (crews.step(DT, t < 120 ? { x, z } : at, lies, W) === m) met = t; bad ||= !Number.isFinite(m.x + m.y + m.z + m.heading); }
      sent[kind] = `from ${from.toFixed(0)} m, by in ${met.toFixed(0)} s, gone at ${t.toFixed(0)} s`;
      expect(met && !bad && t < 400 && from > 100, `the ${kind} did not come by and go: ${sent[kind]}`);
      expect(snowAt(x, z, lies, W) < snowAt(x, z, lies, W, null) * 0.5, `the ${kind} left the snow lying`);
    }
    expect(!Object.values(sent).includes('could not set out'), 'a winter crew has no way to come by the longest way it keeps');
    for (let t = 0; t < 60; t++) { stepFresh(W, 1, false); W.powder = Math.max(0, W.powder - 1 / 600); }
    expect(storm > KEEP.gravel && depth('gravel') < storm * 0.45 && depth(null) > lies * 0.85, 'the crews should have the fresh snow off in a minute');
    console.log(`    fresh snow on gravel ${storm.toFixed(2)} deep as it stops, ${depth('gravel').toFixed(2)} a minute on (untouched ${depth(null).toFixed(2)}); ${Object.entries(sent).map(([k, v]) => `the ${k} ${v}`).join('; ')}`);
  }
  // Sending finds home (mail.js): a post office in town and ten boxes by the trails; a messenger called from a trail rides in
  // over the paths, takes the load and rides off; a box charges its cap, and nothing is charged with nothing to send.
  {
    const M = await import('./src/mail.js'), K = await import('./src/packing.js');
    const st = rider({ caps: 10, load: [], pack: {}, parcels: [] });
    const P = world.POST, offPath = !!P && !world.blocked(P.x, P.z);
    const boxes = world.MAILBOXES.length, near = !!P && M.mailAt(P.x, P.z)?.kind === 'post';
    const nothing = M.post(st, 'box') === 0 && st.caps === 10;
    K.carryHome(st, 'cranks', STOCK.cranks); K.carryHome(st, 'pedals', STOCK.pedals);
    const posted = M.post(st, 'box'), paidBox = st.caps === 9 && !st.load.length;
    K.carryHome(st, 'cranks', STOCK.cranks); K.carryHome(st, 'pedals', STOCK.pedals); K.carryHome(st, 'tyres', STOCK.tyres);
    const seg = world.SEGMENTS[1] ?? world.SEGMENTS[0], cx = seg.pts[0], cz = seg.pts[1];
    const m = M.call(st, cx, cz);
    let t = 0, took = 0, came = 0, gone = false;
    for (; m && t < 300; t += 0.1) {
      const ev = m.tick(0.1, { x: cx, z: cz });
      if (ev === 'here') came = t;
      if (ev === 'took') took = m.took;
      if (ev === 'gone') { gone = true; break; }
      if (!Number.isFinite(m.x + m.z + m.y + m.heading)) break;
    }
    console.log(`  mail home: ${P ? P.name : 'NO post office'}${offPath ? '' : ' (BLOCKED)'}, ${boxes} mailboxes; nothing to send costs nothing ${nothing ? 'yes' : 'NO'}; a box sent ${posted} for 1 cap ${paidBox ? 'yes' : 'NO'}; the messenger rode ${m ? Math.round(m.total) : 0} m in ${came.toFixed(0)} s, took ${took}, ${gone ? 'rode off' : 'STAYED'} (${st.caps} caps left)`);
    expect(P && offPath && near && boxes >= 6 * SNUG && nothing && posted === 2 && paidBox && m && came > 5 && came < 90 && took === 3 && gone && st.caps === 6 && !st.load.length,
      'the post office, mailboxes or the messenger do not send found parts home, or charge wrong');
  }
  // Other riders: fifteen minutes of them riding about, with you standing in the middle of the map.
  const R = createRiders(rand), me = { x: world.SPAWN.x, z: world.SPAWN.z, v: 0 };
  let wet = 0, steps = 0, broke = 0, bad = 0;
  for (let i = 0; i < 9000; i++) {
    R.step(0.1, me);
    for (const r of R.riders) { steps++; if (surfaceAt(r.x, r.z) === 'water' && !blocked(r.x, r.z)) wet++; if (!Number.isFinite(r.x + r.z + r.y + r.heading + r.lean)) bad++; }
    for (const r of R.riders) if (r.broken && !r.broken.counted) { r.broken.counted = true; broke++; }
  }
  const down = R.riders.find(r => r.broken) ?? Object.assign(R.riders[0], { broken: { need: 'flat', left: 60 } });
  const helper = rider({ toolkit: { roll: false, tubes: 1, patches: 0, links: 0, spokes: 0, plugs: 0 } }), h = B.helps(helper, 'flat', down.wheel)[0], paid = h && B.help(helper, h, rand).pay;
  R.mend(down);
  { // Group rides (groupride.js, riders.js): a loop from the co-op on every map, ridden with you on the tail, stopping halfway.
    const { groupRoute } = await import('./src/riders.js'), GR = await import('./src/groupride.js'), W0 = world.WORKSHOPS[0];
    const rides = GR.RIDES.map((ride, n) => {
      const route = groupRoute(W0.door[0] + W0.face[0] * 9, W0.door[1] + W0.face[1] * 9, ride.len, n);
      if (!route) return { ride, route };
      const Q = createRiders(rand);
      Q.startGroup(route, Q.riders.filter(r => r.crowd).slice(0, GR.RIDERS));
      const seen = [], you = { x: 0, z: 0, v: 0 };
      let t = 0;
      for (; t < 3000 && Q.group(); t += 0.1) {
        const last = Q.group().members.at(-1);
        Object.assign(you, { x: last.x - Math.sin(last.heading) * 5, z: last.z - Math.cos(last.heading) * 5, v: last.v });
        for (const e of Q.step(0.1, you)) if (e.kind.startsWith('group')) { seen.push(e.kind); if (e.kind === 'group-stop') Q.groupGo(); }
      }
      return { ride, route, t, seen };
    });
    console.log(`Group rides from ${W0.name}: ` + rides.map(r => r.route ? `${r.ride.name} ${(r.route.length / 1000).toFixed(1)} km, ridden in ${(r.t / 60).toFixed(0)} min (${r.seen.join(', ')})` : `${r.ride.name}: no route`).join('; '));
    expect(rides.every(r => r.route && r.route.length > 1500 * SNUG && r.seen.join() === 'group-stop,group-home'), 'a group ride has no loop from the co-op, or does not stop halfway and get home');
    const st = { settings: {}, groupIn: 1 };
    GR.tick(st, 2); const open = GR.gathering(st); GR.tick(st, GR.OPEN + 1);
    expect(open && !GR.gathering(st) && st.groupN === 1 && GR.finish(st) === GR.PAY + GR.FIRST && GR.finish(st) === GR.PAY, 'group rides are not called, or not paid, as they should be');
  }
  console.log(`Other riders: ${R.riders.length}, ${JUNCTIONS} junctions; in 15 minutes ${R.riders.map(r => `${r.name} ${(r.metres / 1000).toFixed(1)} km on ${r.paths.size} paths`).join(', ')}; ${(wet / steps * 100).toFixed(1)}% of the time in water; ${broke} broke down; a tube helps one with a flat for ${paid} caps`);
  // With the crowd (28 riders) some spend most of the quarter hour at a game, so nine in ten riding about is the test.
  expect(!bad && R.riders.filter(r => r.metres > 1500 && r.paths.size >= 2).length >= R.riders.length * 0.9 && wet / steps < 0.01 && broke >= 1 && paid > 0 && !down.broken && !helper.toolkit.tubes, 'the other riders don\'t ride about, break down or get helped properly');
  // ... and go to the games (Finn, 2026-12-19: "doing these basic activities? And you could like play with them"): another 30
  // minutes, counting who got off at a venue, and one joined game where they wait for you, then head off.
  const { VENUES } = await import('./src/riders.js');
  const went = {};
  let joined = null, waited = true, left = false;
  for (let i = 0; i < 18000; i++) {
    R.step(0.1, me);
    for (const r of R.riders) {
      if (!Number.isFinite(r.x + r.z + r.y + r.heading)) bad++;
      if (r.at && !r.at.leaving) went[r.at.venue] = (went[r.at.venue] || 0) + 1;
      if (!joined && r.at && !r.at.leaving && r.at.spot === 0 && !['disc', 'golf'].includes(r.at.venue)) { joined = { r, at: [...r.at.walk], t: 0 }; R.join(r, true); }
    }
    if (joined && joined.t >= 0 && (joined.t += 0.1) > 400) {
      waited = !!joined.r.at && !joined.r.at.leaving; R.join(joined.r, false); joined.t = -1e9;
    }
    if (joined?.t < 0 && !joined.r.at) left = true;
  }
  console.log(`Riders at the games: ${Object.entries(went).map(([k, n]) => `${VENUES[k].name} ${Math.round(n / 10)} s`).join(', ') || 'none'} (of ${Object.keys(VENUES).join(', ')}); ${joined ? `${joined.r.name} played with you at ${VENUES[joined.r.at?.venue]?.name ?? 'a venue'}, ${waited ? 'waited' : 'did not wait'}, ${left ? 'then rode on' : 'and stayed'}` : 'nobody to play with'}`);
  expect(!bad && Object.keys(went).length >= 2 && joined && waited && left, 'the other riders don\'t go to the games, or wait for you there');
  // Stopped, you call over a rider going by to hang out (Finn, 2026-12-19: "smoke a cig with them, have a beer"): they pull
  // over, walk to beside you and stay until you're done, then get back on and ride on. Some have a smoke or a beer to share.
  const by = R.riders.find(r => !r.at && !r.broken), st = [by.x + 2, by.z + 1];
  R.hang(by, st);
  for (let i = 0; i < 600; i++) R.step(0.1, me);
  const stood = by.at && Math.hypot(by.at.walk[0] - st[0], by.at.walk[1] - st[1]) < 0.5 && !R.passing(by.x, by.z, 1, r => r === by);   // someone else may ride by just then
  R.join(by, false);
  let gone = false;
  for (let i = 0; i < 300 && !gone; i++) { R.step(0.1, me); gone = !by.at && Number.isFinite(by.x + by.z); }
  const sharers = R.riders.filter(r => r.has.length).map(r => `${r.name} (${r.has.join(', ')})`);
  console.log(`Hanging out: ${by.name} ${stood ? 'stood with you a minute' : 'did not stay'}, ${gone ? 'then rode on' : 'and never left'}; ${sharers.join(', ')} have something to share`);
  expect(stood && gone && sharers.length >= 3 && R.riders.every(r => r.chat.length >= 3), 'a rider called over to hang out doesn\'t stop, stay or ride on');
}

// Overnighters (Finn, 2026-12-19): campsites far out on flat, clear ground off a trail, apart from each other; the kit
// takes the bags' room; you sleep only at night (or any time with day and night off), wake half an hour after sunrise, and a tent
// sleeps a rainy night better than a tarp or bivy.
{
  const C = await import('./src/camp.js'), { PARTS: P } = await import('./src/catalogue.js');
  const sites = C.CAMPSITES;
  const kept = world.STASHES.filter(q => q.supply), kinds = ['sealant', 'valves', 'tubes'].map(k => kept.filter(q => q.supply === k).length);
  console.log(`Tubeless supplies by the trails: ${kinds[0]} sealant, ${kinds[1]} valve pairs, ${kinds[2]} tubes, ${Math.max(...kept.map(q => world.nearestPath(q.x, q.z)[0])).toFixed(0)} m from a path at most`);
  expect(kinds.every(n => n >= 2) && kept.every(q => world.nearestPath(q.x, q.z)[0] < 20 && sites.every(c => Math.hypot(c.x - q.x, c.z - q.z) > 15)), 'tubeless supplies are missing, far from the trails or in a campsite');
  console.log(`\nCampsites: ${sites.map(c => `${c.name} (${Math.round(Math.hypot(c.x - SPAWN.x, c.z - SPAWN.z))} m out)`).join('; ')}`);
  expect(sites.length >= 3 * SNUG, 'too few campsites');
  expect(sites.every(c => !C.campable(c.x, c.z) && !C.campable(...C.tentSpot(c)) && !blocked(c.x, c.z, 0) && !blocked(...C.tentSpot(c), 0)), 'a campsite or its tent spot is not flat, clear, dry ground');
  expect(sites.every((c, i) => sites.every((d, j) => i === j || Math.hypot(c.x - d.x, c.z - d.z) >= 400 * SNUG)) && new Set(sites.map(c => c.key)).size === sites.length, 'two campsites are too close, or share a key');
  expect(sites.every(c => PATHS.some(p => { for (let j = 0; j < p.pts.length; j += 2) if (Math.hypot(p.pts[j] - c.x, p.pts[j + 1] - c.z) < 60) return true; return false; })), 'a campsite is not within 60 m of a path');
  expect(C.campable(SPAWN.x, SPAWN.z) !== '', 'you can camp in town');
  // Hammocks: somewhere in the woods by each campsite there are two trees to hang one between, and the rules hold.
  {
    const pairs = sites.map(c => C.treePairs(c.x, c.z, 40).length), T = world.TREES.find(t => Math.hypot(t[0] - SPAWN.x, t[1] - SPAWN.z) > 300);
    console.log(`  hammocks: trees to hang one between within 40 m of ${pairs.filter(n => n).length} of ${sites.length} campsites (${pairs.join(', ')} pairs)`);
    expect(pairs.some(n => n) && C.hangable(T, [T[0] + 2, T[1], 1]) && C.hangable(T, [T[0] + 7, T[1], 1]) && C.SHELTERS.hammock.hang, 'nowhere to hang a hammock, or trees too close or too far apart pass');
  }
  // A fire of your own and a night under the stars (Finn, 2026-12-21): the axe takes wild trees only, out of town; a fire can't
  // be lit on water, a road or in town; sleeping out is worse than any shelter, better with a bag; a kept fish is cooked on a fire.
  {
    const S = await import('./src/snacks.js'), wild = world.TREES.filter(C.fellable), planted = world.TREES.filter(t => t[4]);
    const out = wild.find(t => !C.fireable(t[0] + 2, t[1]) && !blocked(t[0] + 2, t[1], 0));
    const bare = b => C.sleep({ camp: { shelter: null, bag: b, left: false, nights: 1, sites: [] } }, { shelter: null, fire: false, rain: false, site: null }).rest;
    const st = { pantry: { meal: { fish: 1 } }, stove: false, bite: 0, now: {} };
    console.log(`  fires: ${wild.length} of ${world.TREES.length} trees can be felled (${C.fellStrokes(1)} swings, ${C.fellWood(1)} armfuls for a middling one); under the stars ${bare(false).toFixed(2)}, with a bag ${bare(true).toFixed(2)}`);
    expect(wild.length > 100 && planted.every(t => !C.fellable(t)) && wild.every(t => Math.hypot(t[0] - SPAWN.x, t[1] - SPAWN.z) >= 180 * SNUG) && out
      && C.fireable(SPAWN.x, SPAWN.z) !== ''
      && bare(false) < bare(true) && bare(true) < C.sleep({ camp: { shelter: 'bivy', bag: true, left: false, nights: 1, sites: [] } }, { shelter: 'bivy', fire: false, rain: false, site: null }).rest
      && S.canCook(st, 'fish', { fire: true }) === '' && S.canCook(st, 'fish') !== '' && S.CREEL >= 1 && S.SNACKS.fish.wild,
      'felling, where a fire may go, sleeping out, or cooking a fish is wrong');
  }
  const s = { parcels: [], camp: { shelter: 'tent', bag: true, left: false, nights: 0, sites: [], wild: 0 }, lungs: 0.4, buzz: 100 };
  const bags = P.cargo.filter(q => q.type === 'bikepacking');
  expect(C.packed(s, 1) !== '' && C.packed(s, 3) === '' && bags.every(b => C.packed(s, b.carry) === '') && C.packed({ ...s, camp: { ...s.camp, left: true } }, 6) !== '', 'the camp kit does not take the bags\' room');
  expect(C.sleepy(22, true, 9) && C.sleepy(2, true, 3.6) && !C.sleepy(15, true, 9.6) && C.sleepy(15, false) && Math.abs(C.nightLength(22, 0.63) - 8.5) < 0.01 && Math.abs(C.nightLength(1, 0.63) - 5.5) < 0.01, 'bed time or the length of the night is wrong');
  const rest = (shelter, rain) => C.sleep({ ...s, camp: { ...s.camp, nights: 1, sites: [] } }, { shelter, fire: false, rain, site: null }).rest;
  const night = C.sleep(s, { shelter: 'tent', fire: true, rain: false, site: sites[0] }), again = C.sleep(s, { shelter: 'tent', fire: true, rain: false, site: sites[0] });
  console.log(`  a night: tent ${rest("tent", false).toFixed(2)}/${rest("tent", true).toFixed(2)} dry/rain, tarp ${rest("tarp", false).toFixed(2)}/${rest("tarp", true).toFixed(2)}, bivy ${rest("bivy", false).toFixed(2)}/${rest("bivy", true).toFixed(2)}; first night at a site pays ${night.pay}, the next ${again.pay}`);
  expect(rest('tent', true) > rest('tarp', true) && rest('tent', true) > rest('bivy', true) && night.pay === C.SITE_PAY + C.FIRST_NIGHT_PAY && again.pay === 0 && s.camp.nights === 2 && s.buzz === 0 && s.rested > 0, 'a night\'s sleep is scored wrong');
}

// Frame papers (provenance.js): every frame, many saves. Owners in order, inside the frame's years; no event outside the
// years it ran or the frame it suits; grail stories only on grails; none before you for a frame bought new; the photo wall
// keeps its last WALL photos.
{
  const P = await import('./src/provenance.js'), { GRAILS } = world, { hang, WALL } = await import('./src/garage.js');
  const { PARTS } = await import('./src/catalogue.js');
  const hows = ['found it in the deep woods near Cross Fells Trail', 'bought it at the co-op', 'bought it new at Main Street Cycles', 'took it from the free bin at a shed', undefined];
  let made = 0, bad = [], owners = 0, grailLines = 0, serials = new Set();
  for (const f of PARTS.frame) for (let seed = 1; seed <= 40; seed++) {
    const how = hows[seed % hows.length], grail = GRAILS.includes(f.id), p = P.papers(f, { seed, how, date: '2026-12-19' }, grail, seed % 3 ? 1 : 0.4);
    made++; owners += p.owners; serials.add(p.serial);
    const spans = p.lines.slice(0, -1).map(l => l.match(/^(\d{4})(?:–(\d{4}))? · /)).map(m => m && [+m[1], +(m[2] ?? m[1])]);
    const year = f.year ?? 2000;
    if (p.lines.length !== p.owners + 1 || spans.some(s => !s) || /undefined|NaN/.test(p.lines.join() + p.short + p.marks.join())) bad.push(`${f.id}: malformed`);
    else if (spans.some(([a, b], k) => a < year || b > 2026 || a > b || (k && a !== spans[k - 1][1]))) bad.push(`${f.id}: years out of order ${JSON.stringify(spans)}`);
    if (/^bought it new/.test(how ?? '') && p.owners) bad.push(`${f.id}: bought new, but ${p.owners} owners before`);
    p.lines.slice(0, -1).forEach((l, k) => {
      if (/Repack|world championships|Kamikaze|team, expert/.test(l)) { grailLines++; if (!grail) bad.push(`${f.id}: a grail story on a plain frame`); }
      for (const [re, from, to] of [[/Repack/, 1976, 1979], [/world championships/, 1990, 1990], [/Kamikaze/, 1985, 1999], [/Canaan/, 1992, 2026], [/Kingdom Trails/, 1994, 2026], [/D2R2/, 2005, 2026], [/Tour Divide/, 2008, 2026], [/Rasputitsa/, 2013, 2026]])
        if (re.test(l) && (spans[k][1] < from || spans[k][0] > to)) bad.push(`${f.id}: ${re.source} in ${spans[k].join('-')}`);
    });
  }
  const st = { odo: 0, build: { frame: PARTS.frame[0].id } };
  for (let k = 0; k < WALL + 5; k++) hang(st, `photo ${k}`);
  console.log(`\nFrame papers: ${made} drawn up (${PARTS.frame.length} frames x 40 saves), ${(owners / made).toFixed(1)} owners before you on average, ${grailLines} grail stories, ${serials.size} serials; the wall keeps ${st.wall.length} of ${WALL + 5}, newest ${st.wall.at(-1).caption}.`);
  expect(!bad.length, `frame papers are wrong: ${bad.slice(0, 3).join('; ')}`);
  expect(grailLines > 0 && serials.size > made * 0.95, 'frame papers: no grail stories, or serials repeat');
  expect(st.wall.length === WALL && st.wall[0].caption === 'photo 5', 'the photo wall does not keep its newest photos');
}

// A save file: what one browser exports, another reads back the same, and bad files are refused.
{
  const { exportSaves, readSaveFile, importSaves } = await import('./src/saves.js');
  const store = m => ({ m, getItem: k => m[k] ?? null, setItem(k, v) { m[k] = v; }, removeItem(k) { delete m[k]; } });
  const a = store({ 'altbike.save?x': JSON.stringify({ build: { frame: 'f' }, owned: {}, caps: 7, found: [1, 2], odo: 3200 }),
    'altbike.save.paradise?x': JSON.stringify({ build: {}, owned: {}, caps: 2 }), 'altbike.save': '{"build":{},"owned":{},"caps":99}', 'altbike.rigs': '{"Mine":{}}' });
  const text = JSON.stringify(exportSaves(a, '?x')), read = readSaveFile(text), b = store({ 'altbike.save.ridgegap': '{"build":{},"owned":{},"caps":5}' });
  importSaves(b, read, '');
  const refused = ['nope', '{"game":"other","saves":{}}', '{"game":"altbike","saves":{"fells":{"caps":1}}}', '{"game":"altbike","saves":{}}'].filter(t => { try { readSaveFile(t); } catch { return true; } });
  console.log(`\nA save file: ${Object.keys(read.saves).join(', ')} exported; ${read.summary[0]}; ${refused.length} of 4 bad files refused.`);
  expect(JSON.parse(b.m['altbike.save']).caps === 7 && JSON.parse(b.m['altbike.save.paradise']).caps === 2 && JSON.parse(b.m['altbike.save.ridgegap']).caps === 5
    && b.m['altbike.rigs'] === '{"Mine":{}}' && !('ridgegap' in read.saves) && refused.length === 4, 'a save file does not carry progress across, or a bad one is let in');
}

// The three saves (menu.js): each keeps to itself, the account carries all of them and back, one deleted on another device goes here too,
// and an account from before there were three leaves the other two alone.
{
  const S = await import('./src/saves.js');
  const store = m => ({ m, getItem: k => m[k] ?? null, setItem(k, v) { m[k] = v; }, removeItem(k) { delete m[k]; } });
  const rider = (caps, more) => JSON.stringify({ build: {}, owned: {}, caps, ...more });
  const a = store({ 'altbike.rider': rider(1, { settings: { view: 'far' } }), 'altbike.save': '{"found":[1]}', 'altbike.map': 'fells', 'altbike.rigs': '{"Mine":{}}',
    'altbike.rider~3': rider(3, { saveName: 'Sam' }), 'altbike.save.volcano~3': '{"found":[7]}', 'altbike.map~3': 'volcano' });
  const all = JSON.parse(JSON.stringify(S.exportAll(a)));
  const b = store({ 'altbike.rider': rider(9, { settings: { view: 'near' } }), 'altbike.save.paradise': '{}', 'altbike.rider~2': rider(2), 'altbike.save~2': '{}' });
  const old = store({ ...b.m });
  S.importAll(b, S.readAll(all));
  const { slots, ...before } = all;
  S.importAll(old, S.readAll(before));
  const one = JSON.parse(b.m['altbike.rider']), three = S.loadSaves(b, 'volcano', '~3'), empty = store({ 'altbike.rider~2': '{"settings":{}}' });
  const bare = S.readAll(JSON.parse(JSON.stringify(S.exportAll(store({ 'altbike.rider~2': rider(2), 'altbike.save~2': '{}' })))));
  console.log(`\nThree saves: the account carries ${Object.values(S.readAll(all).slots).filter(Boolean).length} of 3; ${three.saveName} has ${three.caps} caps on ${b.m['altbike.map~3']}.`);
  expect(one.caps === 1 && one.settings.view === 'near' && three.caps === 3 && String(three.found) === '7' && b.m['altbike.map~3'] === 'volcano' && b.m['altbike.rigs'] === '{"Mine":{}}'
    && !b.m['altbike.rider~2'] && !b.m['altbike.save.paradise'] && old.m['altbike.rider~2'] && old.m['altbike.save.paradise'] && !S.played(empty, '~2') && S.played(a, '~3') && !bare.slots[1] && bare.slots[2],
    'the three saves run into each other, or the account loses one');
}

// Photos (lens.js): what a camera sees and what a picture is of, the replay's last half minute, and room on the garage wall.
{
  const L = await import('./src/lens.js');
  const cam = (mm, at = [0, 1.6, 0]) => ({ at, fwd: [0, 0, 1], up: [0, 1, 0], fov: L.fovFor(mm), aspect: 1.5 });
  const deer = z => [{ kind: 'doe', at: [0.5, 0.8, z], h: 1.4 }];
  const at20 = L.framed(cam(50), deer(20)), at120 = L.framed(cam(50), deer(120)), zoomed = L.framed(cam(210), deer(120)), behind = L.framed(cam(50), deer(-20));
  // A tree on this map with the camera 6 m one side and the subject 6 m the other: hidden.
  const [tx, tz] = TREES.find(([x, z]) => Math.abs(x) < HALF - 50 && Math.abs(z) < HALF - 50), ty = height(tx, tz);
  const hid = !L.lineClear(world, [tx - 6, ty + 1.2, tz], [tx + 6, ty + 1.2, tz]);
  const herd = [{ kind: 'buck', at: [0, 1, 15], h: 1.7 }, { kind: 'doe', at: [1, 1, 16], h: 1.4 }, { kind: 'doe', at: [-1, 1, 16], h: 1.4 }, { kind: 'cat', name: 'Pepper', at: [0.3, 1.3, 2.5], h: 0.35 }];
  const seen = L.framed(cam(35), herd), words = L.caption(seen), news = L.newEntries(seen, { doe: 1 });
  const r = L.createReplay(30), b = createBike(SPAWN.x, SPAWN.z, SPAWN.heading, world);
  for (let t = 0; t < 40; t += DT) { stepBike(b, { pedal: 1, brake: 0, steer: 0.1 }, DT, world); r.push(t, b, true); }
  const len = r.length(), first = r.at(0), plain = Object.values(first).every(v => typeof v !== 'object');
  r.cut();
  const g = world.GARAGE, gb = BUILDINGS[3], wall = (g.face[0] ? gb.d : gb.w) / 2;
  console.log(`\nPhotos: a doe at 20 m fills ${(at20[0]?.fill * 100 || 0).toFixed(0)}% of a 50 mm frame, at 120 m ${at120.length ? 'still counts' : 'is too small'} (${(zoomed[0]?.fill * 100 || 0).toFixed(0)}% at 210 mm);`
    + ` "${words}" adds ${news.map(e => e.name).join(', ')}; replay keeps ${len.toFixed(1)} s from ${first.t.toFixed(1)} s; garage wall ${(2 * wall).toFixed(1)} m wide.`);
  expect(at20.length === 1 && !at120.length && zoomed.length === 1 && !behind.length && hid, 'photos: the frame or line of sight is wrong');
  expect(words === 'Pepper the cat, a buck and two does, 8 ft.' && news.map(e => e.key).join() === 'cat:Pepper,buck', `photos: caption or field guide wrong: "${words}"`);
  expect(len > 29.9 && len <= 30.1 && first.t > 9.9 && plain && r.length() === 0, 'photos: the replay does not keep the last 30 s');
  expect(wall - 0.55 >= 2.2, 'photos: the garage wall is too narrow for four pictures each side of the door');
}

// One bike across every map: old saves (a bike on each map) become one rider the first time, which then rides from map to
// map while each map keeps what was found on it. And the train stop on this map is somewhere a bike can get to.
{
  const { loadSaves, writeSaves } = await import('./src/saves.js');
  const store = m => ({ m, getItem: k => m[k] ?? null, setItem(k, v) { m[k] = v; }, removeItem(k) { delete m[k]; } });
  const st = store({
    'altbike.save?t': JSON.stringify({ build: { frame: 'a' }, owned: { frame: { a: 0.9, b: 0.2 } }, caps: 7, found: [1, 2], odo: 5000, garage: [{ name: 'One' }], gear: { discs: ['aviar', 'buzzz'], slings: ['fork'], disc: 'buzzz', lost: [0] }, camp: { shelter: 'bivy', bag: true, left: true, nights: 2, sites: ['fells:site0'], wild: 1 } }),
    'altbike.save.paradise?t': JSON.stringify({ land: MAPS.paradise.land, build: { frame: 'b' }, owned: { frame: { b: 0.8 } }, caps: 3, found: [9], odo: 1000, garage: [{ name: 'Two' }], gear: { discs: ['aviar'], slings: ['fork', 'b52'], disc: 'aviar', lost: [] }, camp: { shelter: 'tent', bag: false, nights: 1, sites: ['paradise:site2'], wild: 0 } }),
  });
  const p = loadSaves(st, 'paradise', '?t');
  p.caps += 1; p.found.push(10);
  writeSaves(st, 'paradise', p, '?t');
  const f = loadSaves(st, 'fells', '?t'), pm = JSON.parse(st.m['altbike.save.paradise?t']);
  console.log(`\nOne bike on every map: old saves merged into ${p.caps - 1} caps, frames ${Object.keys(p.owned.frame).join(' and ')}, ${p.garage.length} bikes in the garage, riding frame ${p.build.frame}; on to the Fells with ${f.caps} caps and its own ${f.found.length} stashes found.`);
  expect(p.caps === 11 && p.owned.frame.a === 0.9 && p.owned.frame.b === 0.8 && p.build.frame === 'a' && p.garage.length === 2 && p.odo === 6000
    && p.gear.discs.length === 2 && p.gear.slings.includes('b52')
    && p.camp.shelter === 'tent' && p.camp.bag && p.camp.nights === 3 && p.camp.sites.length === 2 && !('camp' in pm) && f.camp.nights === 3 && p.gear.lost.length === 0 && String(p.found) === '9,10'
    && !('build' in pm) && !('caps' in pm) && String(pm.found) === '9,10' && f.caps === 11 && String(f.found) === '1,2' && String(f.gear.lost) === '0' && f.build.frame === 'a',
    'the bike, parts and caps are not carried from map to map, or a map loses what was found on it');
  // A save file carries the rider too, and an old file (a bike on each map) has the rider put together again from it.
  const { exportSaves, readSaveFile, importSaves } = await import('./src/saves.js');
  const two = store({ 'altbike.rider': '{"build":{},"owned":{},"caps":99}' }), one = store({ 'altbike.rider': '{"build":{},"owned":{},"caps":99}' });
  importSaves(two, readSaveFile(JSON.stringify(exportSaves(st, '?t'))), '');
  importSaves(one, readSaveFile(JSON.stringify({ game: 'altbike', version: 1, saves: { fells: { build: {}, owned: {}, caps: 4 } } })), '');
  expect(JSON.parse(two.m['altbike.rider']).caps === 11 && !one.m['altbike.rider'] && loadSaves(one, 'fells').caps === 4, 'a save file loses the rider, or an old one keeps the bike it replaced');
  // A save from before an island was redrawn (maps.js land) lets go of what it kept by place, and keeps the story and the rider.
  const old = store({ 'altbike.save.tutorial': JSON.stringify({ found: [130], plates: [11], best: { 'Kettle sprint': 40 }, story: { step: 5, id: 'cat', base: { stashes: 9 }, said: 5 }, side: { on: { a: {} }, done: ['b'] } }), 'altbike.rider': '{"build":{},"owned":{},"caps":12}' });
  const now = loadSaves(old, 'tutorial');
  writeSaves(old, 'tutorial', { ...now, found: [3] });
  const again = loadSaves(old, 'tutorial');
  expect(!now.found && !now.plates && !now.best && now.story.id === 'cat' && !('stashes' in now.story.base) && now.side.done[0] === 'b' && !Object.keys(now.side.on).length && now.caps === 12
    && String(again.found) === '3', 'a save from before Starling Island was redrawn keeps places that have moved, or loses the story');
  for (const id of ['paradise', 'ridgegap']) {   // the same for the two drawn in to 1.5 km, whose saves have no story to keep, and only for them
    const was = JSON.stringify({ found: [3], sights: ['a'], plates: [2] }), s = store({ [`altbike.save.${id}`]: was, 'altbike.save.bridges': was, 'altbike.rider': '{"build":{},"owned":{"frame":{"a":1}},"caps":12,"garage":[{"name":"One"}]}' });
    const here = loadSaves(s, id), there = loadSaves(s, 'bridges');
    expect(!here.found && !here.plates && here.caps === 12 && here.owned.frame.a === 1 && here.garage.length === 1 && String(there.found) === '3', `an old save of ${MAPS[id].name} keeps finds that have moved, or loses the rider's things, or touches another map`);
  }
  const { STATION } = await import('./src/venues.js');
  const back = STATION?.arrive;
  const far = STATION ? Math.hypot(STATION.x - SPAWN.x, STATION.z - SPAWN.z) : Infinity, path = STATION ? world.nearestPath(STATION.x, STATION.z)[0] : Infinity;
  console.log(`The train: ${STATION ? `${STATION.name}, ${Math.round(far)} m from the start, ${path.toFixed(0)} m from a path` : 'no station'}.`);
  expect(STATION && far < (SMALL ? 500 : 250) && path < 20 && [[STATION.x, STATION.z], back].every(([x, z]) => !blocked(x, z) && surfaceAt(x, z) !== 'water'), 'the train station is missing, far from town or a path, or where a bike cannot stand');
}

// Trail work (Finn, 2026-12-19: "Trail work is phenomenal"): deadfall stops a bike ridden into it, but can be walked over,
// and once sawn out the trail rides straight through; an armoured mud hole is stone where the tread was; a dug jump gives air
// and has no tree, cap or stash in its footprint. None is on a sprint's timed stretch. A job pays once and stays done
// through a save. (Last in this file: it changes the world.)
{
  const tw = await import('./src/trailwork.js');
  const { DEADFALL, MUD, DIGS, clearDeadfall, armourMud, digJump } = world;
  const nearSprint = (x, z, r) => SEGMENTS.some(s => { for (let i = 0; i < s.pts.length; i += 2) if (Math.hypot(s.pts[i] - x, s.pts[i + 1] - z) < r) return true; return false; });
  expect(DEADFALL.length >= 6 * SNUG && MUD.length >= 8 * SNUG && DIGS.length >= (MAP_ID === 'tutorial' ? 1 : 3 * SNUG), `too little trail work: ${DEADFALL.length} deadfall, ${MUD.length} mud holes, ${DIGS.length} jump spots`);
  for (const j of [...DEADFALL, ...MUD, ...DIGS]) expect(!nearSprint(j.x, j.z, 8), `trail work on a sprint at ${j.x.toFixed(0)}, ${j.z.toFixed(0)}`);
  // From `back` metres back along the trail: how far past the trunk's line the bike ends (negative: still in front of it).
  const across = (d, speed, input, seconds, back = 8) => {
    const ax = Math.sin(d.along), az = Math.cos(d.along), b = createBike(d.x - ax * back, d.z - az * back, d.along, world);
    const past = () => -((b.x - d.x) * Math.cos(d.angle) - (b.z - d.z) * Math.sin(d.angle)) * Math.sign(-ax * Math.cos(d.angle) + az * Math.sin(d.angle));
    b.vx = ax * speed; b.vz = az * speed;
    run(b, input, seconds, world);
    return past();
  };
  const stopped = DEADFALL.filter(d => across(d, 7, { pedal: 1, brake: 0, steer: 0 }, 3) < 0).length;
  const walked = DEADFALL.filter(d => across(d, 0, { pedal: 0, brake: 0, steer: 0, walk: 1 }, 6, 3) > 1.5).length;
  DEADFALL.forEach((d, i) => clearDeadfall(i));
  const through = DEADFALL.filter(d => across(d, 7, { pedal: 1, brake: 0, steer: 0 }, 3) > 4).length;
  console.log(`\nTrail work: ${DEADFALL.length} deadfall (${stopped} stop a bike at 25 km/h, ${walked} walked over, ${through} ridden through once sawn), ${MUD.length} mud holes, ${DIGS.length} jump spots`);
  expect(stopped === DEADFALL.length && walked === DEADFALL.length && through === DEADFALL.length, 'deadfall does not behave: it should stop a bike, be walked over, and be ridden through once sawn');
  let tread = 0, stone = 0;
  MUD.forEach((m, i) => {
    const was = m.cells.filter(([, w]) => w).length;
    armourMud(i);
    tread += was;
    stone += m.cells.filter(([c, w]) => w && surfaceAt(((c % (4 * HALF)) / 2 - HALF + 0.25), Math.floor(c / (4 * HALF)) / 2 - HALF + 0.25) === 'rock').length;
  });
  expect(stone === tread && tread > 0, `armoured mud holes are not stone where the trail was (${stone} of ${tread} cells)`);
  const footprint = d => { const fx = Math.sin(d.angle), fz = Math.cos(d.angle); return (x, z) => Math.abs((x - d.x) * fx + (z - d.z) * fz) < d.len / 2 + 0.5 && Math.abs((x - d.x) * fz - (z - d.z) * fx) < 2.8 * d.wide; };
  const airs = DIGS.map((d, i) => {
    const inside = footprint(d);
    expect(!TREES.some(([x, z]) => inside(x, z)) && !CAPS.some(([x, z]) => inside(x, z)) && !STASHES.some(s => inside(s.x, s.z)), `something stands where the jump on ${d.trail || 'a trail'} would be dug`);
    const before = height(d.x, d.z);
    digJump(i);
    expect(Math.abs(height(d.x, d.z) - before - d.h) < 0.05, `the jump on ${d.trail || 'a trail'} did not rise when dug`);
    const fx = Math.sin(d.angle), fz = Math.cos(d.angle), b = createBike(d.x - fx * (d.len / 2 + 14), d.z - fz * (d.len / 2 + 14), d.angle, world);
    b.vx = fx * 7; b.vz = fz * 7;
    let air = 0, longest = 0;
    for (let t = 0; t < 6 && (b.x - d.x) * fx + (b.z - d.z) * fz < d.len / 2 + 6; t += DT) {
      stepBike(b, { pedal: kmh(b) < 30 ? 1 : 0, brake: 0, steer: 0 }, DT, world);
      air = b.grounded ? 0 : air + DT; longest = Math.max(longest, air);
    }
    return longest;
  });
  console.log(`Dug jumps, rolled in at 25 km/h and pedalled up to 30 from the top of the run-in: ${airs.map(a => a.toFixed(2) + ' s').join(', ')} in the air`);
  expect(airs.every(a => a > 0.25), 'a dug jump gives no air');
  // More digging: bends flagged for a berm and straights flagged for rollers. A built berm stands up on the outside of
  // its bend and leaves the inside alone; dug rollers pumped (press into each dip, let go over the top) keep more speed than coasted.
  const { BERM_SPOTS, ROLL_SPOTS, buildBerm, digRollers, bermLift, BERMS } = world;
  expect(BERM_SPOTS.length >= 3 * SNUG && ROLL_SPOTS.length >= 2 * SNUG, `too little to dig: ${BERM_SPOTS.length} berm spots, ${ROLL_SPOTS.length} roller spots`);
  const out = (d, k, far) => { const [x, z] = d.pts[k], [ax, az] = d.pts[k - 1], [bx, bz] = d.pts[k + 1], L = Math.hypot(bx - ax, bz - az) || 1; return [x - (bz - az) / L * d.side * far, z + (bx - ax) / L * d.side * far]; };
  const banks = BERM_SPOTS.map((d, i) => {
    const before = bermLift(...out(d, 3, 1.8));
    buildBerm(i);
    expect(!TREES.some(([x, z]) => Math.hypot(x - d.x, z - d.z) < 14 && world.bermLine(x, z)?.d > -1 && world.bermLine(x, z).d < 2.4), `a tree stands where the bike rides the berm on ${d.trail || 'a trail'}`);
    return [bermLift(...out(d, 3, 1.8)) - before, bermLift(...out(d, 3, -2))];
  });
  console.log(`Berms to build: ${BERM_SPOTS.length} (${banks.map(([up]) => up.toFixed(1)).join(', ')} m of bank on the outside once built), on ${[...new Set(BERM_SPOTS.map(d => d.trail || 'a trail'))].join(', ')}`);
  expect(banks.every(([up, inside]) => up > 0.6 && inside < 0.1), 'a built berm does not stand on the outside of its bend');
  const rolled = ROLL_SPOTS.map((d, i) => {
    digRollers(i);
    const fx = Math.sin(d.angle), fz = Math.cos(d.angle), ride = pump => {
      const b = createBike(d.x - fx * 14, d.z - fz * 14, d.angle, world); b.vx = fx * 6; b.vz = fz * 6;
      let stand = 0;
      for (let t = 0; t < 8; t += DT) {
        const u = (b.x - d.x) * fx + (b.z - d.z) * fz, ph = ((u + d.gap * 1.5) % d.gap + d.gap) % d.gap - (d.gap - d.len) / 2;   // metres onto this roller
        if (u > d.gap + d.len / 2 + 3) break;
        if (pump && Math.abs(u) < d.gap * 1.5) { if (ph > d.len * 0.75 || ph < 0) stand = 1; else if (ph > d.len * 0.25) stand = 0; }
        stepBike(b, { pedal: 0, brake: 0, steer: 0, stand }, DT, world);
      }
      return Math.hypot(b.vx, b.vz);
    };
    return [ride(false), ride(true)];
  });
  console.log(`Rollers to dig: ${ROLL_SPOTS.length}; entered at 6 m/s, coasting leaves ${rolled.map(r => r[0].toFixed(1)).join(', ')} m/s, pumping ${rolled.map(r => r[1].toFixed(1)).join(', ')} m/s`);
  expect(rolled.every(([coast, pumped]) => pumped > coast + 0.3), 'dug rollers cannot be pumped');
  if (BERM_SPOTS.length && ROLL_SPOTS.length) { const st2 = {}, jb = tw.jobHere(st2, BERM_SPOTS[0].x, BERM_SPOTS[0].z), jr = tw.jobHere(st2, ROLL_SPOTS[0].x, ROLL_SPOTS[0].z);
    expect(jb && jr && tw.finishJob(st2, jb) === tw.JOBS[jb.kind].pay && tw.finishJob(st2, jr) === tw.JOBS[jr.kind].pay && tw.finishJob(st2, jb) === 0
      && tw.trailState({ trail: { cleared: [], armoured: [], dug: [] } }).bermed.length === 0, 'berm and roller jobs: found, paid once, and an old save takes them'); }
  // The pump track's tight ends are bermed (maps with a pump track), and the way in is left open.
  const ringPath = world.PATHS.filter(p => p.name === 'Pump Track').sort((a, b) => b.pts.length - a.pts.length)[0];
  if (ringPath) {
    let banked = 0, n = ringPath.pts.length / 2;
    for (let i = 0; i < n; i++) if (bermLift(ringPath.pts[2 * i], ringPath.pts[2 * i + 1]) > 0.12) banked++;
    console.log(`Pump track: ${banked} of ${n} points of the ring ride a berm`);
    expect(banked >= 6 && banked < n * 0.7, 'the pump track has no berms, or is bermed all the way round');
  }
  // The rules: each job is found where it is, pays once, and a save brings it back.
  const st = {};
  const j = tw.jobHere(st, DEADFALL[0].x, DEADFALL[0].z);
  const pay1 = j && tw.finishJob(st, j), pay2 = j && tw.finishJob(st, j);
  const bought = tw.buyTool(Object.assign(st, { caps: 20 }), 'saw') && !tw.buyTool(st, 'saw') && st.caps === 20 - tw.TOOLS.saw.price;
  expect(j?.kind === 'deadfall' && pay1 === tw.JOBS.deadfall.pay && pay2 === 0 && !tw.jobHere(st, DEADFALL[0].x, DEADFALL[0].z) && tw.hasTool(st, 'deadfall') && !tw.hasTool(st, 'dig') && bought,
    'trail work rules: a job should be found, pay once, and a tool be bought once');
  expect(JSON.parse(JSON.stringify(st)).trail.cleared[0] === 0, 'trail work is not kept in the save');
}

// The corner store (Finn, 2026-12-20: "a convenience store ... beer and cigs and snacks and coffee") and weed growing wild: a store
// in every town, on dry level ground by a path, clear of the other buildings and workshops; six plants far out, on dry open ground.
{
  const S = world.STORE, W = world.WEEDS;
  const clear = S && world.BUILDINGS.filter(b => b !== S.box).every(b => Math.abs(b.x - S.box.x) > (b.w + S.box.w) / 2 + 3 || Math.abs(b.z - S.box.z) > (b.d + S.box.d) / 2 + 3);
  const door = S && world.surfaceAt(S.x, S.z) !== 'water' && !world.blocked(S.x, S.z);
  const town = world.BUILDINGS[0];
  console.log(`\nCorner store: ${S ? `${S.name}, ${Math.round(Math.hypot(S.box.x - town.x, S.box.z - town.z))} m from the town's first building` : 'none'}; weed: ${W.length} plants, nearest town ${Math.round(Math.min(...W.map(([x, z]) => Math.hypot(x - town.x, z - town.z))))} m`);
  expect(S && clear && door, 'the corner store is missing, crowds another building, or its door is blocked');
  expect(W.length === many(6) && W.every(([x, z]) => world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z)), 'weed should grow in dry, open spots');
}

// The mysterious ruler (Finn, 2026-12-20): stood at the middle of every map, on dry, open ground off the paths.
{
  const R = world.RULER;
  console.log(`\nMysterious ruler: ${R ? `${Math.round(Math.hypot(R.x, R.z))} m from the middle, on ${world.surfaceAt(R.x, R.z)}` : 'none'}`);
  // Sights: each inside the map on dry ground; one that is not a gate over a trail stands clear of the paths, and no two share a name.
  const SG = world.SIGHTS;
  if (SG.length) {
    console.log(`Sights: ${SG.length} (${[...new Set(SG.map(s => s.k))].join(', ')}), ${SG.filter(s => s.on).length} over a trail`);
    for (const s of SG) {
      expect(Math.max(Math.abs(s.x), Math.abs(s.z)) < HALF - 10 && (world.surfaceAt(s.x, s.z) !== 'water' || s.afloat), `sight ${s.n} is in the water or off the map`);
      if (!s.on) expect(!world.blocked(s.x, s.z) && (([d, p, i]) => d - world.halfAt(p, i))(world.nearestPath(s.x, s.z)) > 1.2, `sight ${s.n} is on a path or in a tree`);
      expect(world.nearestPath(s.x, s.z)[0] < 60 || s.low, `sight ${s.n} is nowhere near a path`);   // low: on a key only the low tide joins on (ridden to, below)
    }
    expect(new Set(SG.map(s => s.n)).size === SG.length, 'two sights share a name');
  }
  // The Loop Line and the tours: every halt the map asked for stands on dry, clear ground beside a path, away from the others;
  // every tour step is a place inside the map, on dry ground or within its reach of some, near a path.
  if (world.LOOP_ASKED) {
    console.log(`Loop Line: ${world.LOOP.map(h => `${h.name} (${Math.round(h.x)}, ${Math.round(h.z)})`).join(', ')}`);
    expect(world.LOOP.length === world.LOOP_ASKED, 'a Loop Line halt found no place to stand');
    for (const h of world.LOOP) {
      expect(world.surfaceAt(h.x, h.z) !== 'water' && !world.blocked(h.x, h.z), `${h.name} is in the water or in a tree`);
      const [d, p] = world.nearestPath(h.x, h.z);
      expect(d - p.half > 2 && d - p.half < (h.shelter ? 25 : 15), `${h.name} should be beside a path, not on it`);
      expect(world.LOOP.every(o => o === h || Math.hypot(o.x - h.x, o.z - h.z) > 300), `${h.name} is too near another halt`);
    }
  }
  // The helicopter called on the phone (helicall.js), from the trails and from all over, thick woods and shores too: it always finds somewhere dry and
  // clear, near, not on you or your bike; it flies in without touching the hills, sits down there, and goes away again.
  {
    const C = await import('./src/helicall.js'), { createHeli } = await import('./src/flight.js'), { grounded, fix } = await import('./src/helifix.js');
    let seed = 7; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647, from = [], far = [], waits = [], lean = [];
    for (let n = 0; from.length < 50 && n < 4000; n++) { const x = (dice() - 0.5) * 2 * (HALF - 90), z = (dice() - 0.5) * 2 * (HALF - 90); if (world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z)) from.push([x, z]); }
    const t0 = performance.now(), spots = from.map(p => C.landing(...p, [p])), ms = (performance.now() - t0) / from.length;
    spots.forEach((q, i) => {
      const [x, z] = from[i], at = `called to ${x.toFixed(0)}, ${z.toFixed(0)}`;
      if (!q) return expect(false, `the helicopter ${at} found nowhere to land`);
      far.push(Math.hypot(q.x - x, q.z - z)); lean.push(C.lie(q.x, q.z, q.heading).rise);
      expect(world.surfaceAt(q.x, q.z) !== 'water' && !world.blocked(q.x, q.z) && far.at(-1) >= C.CALL.room - 0.01, `the helicopter ${at} would land in something`);
      if (i % 3) return;
      const h = C.setOff(world.HELIPAD ? { ...world.HELIPAD, y: world.height(world.HELIPAD.x, world.HELIPAD.z), heading: 0 } : null, q), said = C.eta(h, q), sky = !h.onGround;
      let t = 0, there = false, low = 99, jump = 0;
      for (; !there && t < 150; t += 1 / 60) {
        const was = [h.x, h.y, h.z]; there = C.flyIn(h, 1 / 60, q, [[x, z]]); jump = Math.max(jump, Math.hypot(h.x - was[0], h.y - was[1], h.z - was[2]));
        if (Math.hypot(h.x - q.x, h.z - q.z) > 25 && (sky || t > 12)) low = Math.min(low, h.y - world.height(h.x, h.z));
      }
      waits.push([t, said]);
      expect(there && low > 4 && jump < 1.5, `the helicopter ${at} ${there ? `came in ${low.toFixed(1)} m over the ground, ${jump.toFixed(2)} m in a frame` : 'never got there'}`);
      const e = world.HELIPAD ? null : C.edgeFrom(q.x, q.z);
      if (e) { const o = createHeli(q.x, q.z, q.y, q.heading); let s = 0; while (!C.flyOff(o, 1 / 60, e, x, z) && s < 90) s += 1 / 60; expect(s < 90, `the helicopter ${at} never got off the island`); }
    });
    far.sort((a, b) => a - b); const off = waits.map(([t, said]) => Math.abs(t - said));
    console.log(`Helicopter called ${from.length} times: down ${far[25]?.toFixed(0)} m off as a rule, ${far.at(-1)?.toFixed(0)} m at most, in ${Math.min(...waits.map(w => w[0])).toFixed(0)}-${Math.max(...waits.map(w => w[0])).toFixed(0)} s (said to within ${Math.max(...off).toFixed(0)} s); ground uneven by ${Math.max(...lean).toFixed(1)} m at most; ${ms.toFixed(0)} ms to pick`);
    expect(far[25] < 45 && Math.max(...off) < 5, 'the helicopter lands too far off, or not when it says');
    // Somebody stood on the spot: it waits over them, and comes down once they are off it.
    const q = spots.find(Boolean), h = createHeli(q.x + 60, q.z, world.height(q.x + 60, q.z) + 60, 0); h.onGround = false;
    for (let i = 0; i < 60 * 60; i++) C.flyIn(h, 1 / 60, q, [[q.x, q.z]]);
    expect(h.waits && Math.abs(h.y - q.y - C.HOLD) < 1.5, 'the helicopter should wait over whoever is stood where it lands');
    let i = 0; while (!C.flyIn(h, 1 / 60, q, []) && i < 3600) i++;
    expect(i < 1800, 'the helicopter should come down once they step away');
    // Whose it comes to: anyone out of a story game; in one, not till an island's has been mended, then on every island but one whose own is still broken.
    const told = more => ({ chapter: 2, work: { on: true, done: [] }, ...more }), s = told();
    expect(C.callable({}) && !C.callable(s), 'the helicopter should come in Explore, and not in a story game that has none yet');
    { const was = told(), none = told(); C.flownElsewhere(was, () => [null, { glides: { fixed: 1 } }]); C.flownElsewhere(none, () => [null, {}, { glides: { n: 2 } }]); expect(was.heliCall && !none.heliCall, 'a helicopter already mended on another island should come when called'); }
    C.unlock(s); expect(!s.heliCall || !grounded(s), 'a grounded helicopter should not unlock the call');
    if (world.HELIPAD) { fix(s); C.unlock(s); expect(s.heliCall && C.callable(s) && !grounded(s), 'mended, the helicopter should come when called'); } else expect(C.callable(told({ heliCall: 1 })), 'unlocked on another island, the helicopter should come here too');
  }
  // Hang gliders and the helicopter: every launch asked for stands on dry, clear ground on a brink; flown hands off in still
  // air from each, the glider comes down a fair way off at about 11 to 1; the helipad is on dry, clear ground.
  if (world.GLIDERS_ASKED) {
    const { createGlide, stepGlide, sinkAt, ridgeLift, GLIDER } = await import('./src/flight.js');
    expect(world.GLIDERS.length === world.GLIDERS_ASKED, 'a glider launch found no place to stand');
    const flown = [];
    for (const l of world.GLIDERS) {
      expect(world.surfaceAt(l.x, l.z) !== 'water' && !world.blocked(l.x, l.z), `${l.name} is in the water or in a tree`);
      const g = createGlide(l.x + Math.sin(l.out) * 5, l.z + Math.cos(l.out) * 5, world.height(l.x, l.z) + 2.2, l.out);
      while (!g.landed && g.t < 1200) stepGlide(g, 1 / 60, {}, [0, 0], world.height, HALF);
      flown.push(`${l.name} ${Math.round(g.dist)} m in ${Math.round(g.t)} s`);
      expect(g.landed && g.dist > 150, `the glider off the ${l.name} should fly at least 150 m hands off (${Math.round(g.dist)} m)`);
      expect(Math.max(Math.abs(g.x), Math.abs(g.z)) < HALF, `the glider off the ${l.name} left the map`);
    }
    console.log(`Hang gliders: ${flown.join(', ')}`);
    // How it looks (pilotpose.js), for a short, a middling and a tall pilot off every launch, drawn frame by frame as flying.js does: a foot on the ground stays
    // where it is, no foot goes through the ramp, no leg is stretched, nothing jumps, both feet are off soon after the last step, and what is drawn is the flight
    // itself by CATCH. Coming down on the level they are upright, then in the saddle, by the time the wheels touch.
    const pp = await import('./src/pilotpose.js'), worst = { slide: 0, under: 0, stretch: 0, jump: 0, low: 9 };
    for (const l of world.GLIDERS) for (const k of [0.86, 1, 1.12]) {
      const s = Math.sin(l.out), c = Math.cos(l.out), ground = d => world.height(l.x + s * (d - 0.5), l.z + c * (d - 0.5)), run = pp.planRun(ground, k), B = pp.BODY;
      const f = createGlide(l.x + s * 5, l.z + c * 5, world.height(l.x, l.z) + 2.2, l.out), over = run.y(run.T) - (f.y + 1.2), ahead = run.s(run.T) - 5.5, quick = run.top - f.v * Math.cos(f.path ?? 0);
      let was = null, step = null;
      for (let i = 0; i < 60 * (run.T + 3); i++) {
        const t = i / 60, air = t - run.T;
        let along, y, P;
        if (air <= 0) { along = run.s(t); y = run.y(t); P = run.pose(t); }
        else {
          stepGlide(f, Math.min(1 / 60, air), {}, [0, 0], world.height, HALF);
          along = (f.x - l.x) * s + (f.z - l.z) * c + 0.5 + pp.gap(ahead, quick, air); y = f.y + 1.2 + pp.gap(over, run.slope + 1, air); P = pp.takeOff(run, air, k, pp.prone(k, { t: f.t, v: f.v }));
          worst.low = Math.min(worst.low, y - ground(along));
        }
        const at = [along, y, ...[P.hip, ...P.feet].flatMap(q => [q[2] + along, q[1] + y, q[0]])];
        P.feet.forEach((q, j) => {
          const reach = Math.hypot(q[0] - P.hip[0] - (j ? 1 : -1) * B.hips * k, q[1] - P.hip[1], q[2] - P.hip[2]) - (B.thigh + B.shin) * k;
          if (air <= 0 && P.down[j]) worst.stretch = Math.max(worst.stretch, reach);
          if (air <= 0 && P.down[j] && was?.down[j]) worst.slide = Math.max(worst.slide, Math.abs(q[2] + along - was.at[5 + j * 3]));
          if (air <= 0) worst.under = Math.max(worst.under, ground(q[2] + along) + 0.05 - (q[1] + y));
          if (air > 0.35 && air < 1 && q[1] + y - ground(q[2] + along) < 0.1) expect(false, `off the ${l.name} a foot is still on the ground ${air.toFixed(2)} s after the last step`);
        });
        if (was) { const now = at.map((v, j) => v - was.at[j]); if (step) for (const j of [0, 1, 2, 3]) if (Math.abs(now[j] - step[j]) > worst.jump) { worst.jump = Math.abs(now[j] - step[j]); worst.where = `${l.name} ${air.toFixed(2)} s, ${j}`; } step = now; }
        was = { at, down: P.down ?? [false, false] };
      }
      expect(pp.gap(ahead, quick, pp.CATCH) === 0 && pp.takeOff(run, 3, k, 'flying') === 'flying', 'the glider as drawn should end up where the flight is');
    }
    const lf = createGlide(0, 0, 5, 0), F = { up: 0, down: 0 };
    while (!lf.landed) { stepGlide(lf, 1 / 60, {}, [0, 0], () => 0, Infinity); pp.stepFlare(F, 1 / 60, pp.touchIn(lf, () => 0, GLIDER.clear)); }
    console.log(`  run off, drawn: feet slide ${(worst.slide * 1000).toFixed(1)} mm, sink ${(worst.under * 1000).toFixed(0)} mm, legs over-reach ${(worst.stretch * 1000).toFixed(0)} mm, biggest change in a frame's step ${(worst.jump * 1000).toFixed(0)} mm (${worst.where}), wing never under ${worst.low.toFixed(1)} m; flare ${F.up.toFixed(2)}, seated ${F.down.toFixed(2)}`);
    expect(worst.slide < 0.002 && worst.under < 0.04 && worst.stretch < 0.03 && worst.jump < 0.03 && worst.low > 1.5, 'the run off the ramp: feet stay planted and on top, legs their own length, nothing jumps');
    expect(F.up > 0.99 && F.down > 0.99, 'coming in to land they should be upright and in the saddle as the wheels touch');
    expect(Math.abs(GLIDER.trim / sinkAt(GLIDER.trim) - 10.8) < 1 && sinkAt(GLIDER.fast) > 3 && sinkAt(GLIDER.slow) < 1.1, 'the glider polar: about 11 to 1 at trim, over 3 m/s down flat out');
    const hill = (x, z) => 100 - 0.2 * x;                               // a slope falling east at 20%: a west wind sinks on it, an east wind lifts
    expect(Math.abs(ridgeLift([-5, 0], 0, 0, 110, hill) - 1 * (1 - 10 / 90)) < 0.02 && ridgeLift([5, 0], 0, 0, 110, hill) < 0 && ridgeLift([-5, 0], 0, 0, 300, hill) === 0, 'ridge lift: 5 m/s up a 20% slope is 1 m/s near the ground, none high up, sink in the lee');
    // Thermals: one starts a short way ahead of the launch; circled in the core at a 26 degree bank, a 3 m/s one climbs;
    // none at night or in the rain.
    const { createThermals, thermalSun } = await import('./src/flight.js');
    let ts = 11; const tr = () => (ts = (ts * 16807) % 2147483647) / 2147483647;
    const L0 = world.GLIDERS[0], T = createThermals((x, z) => ({ height: world.height(x, z), surface: world.surfaceAt(x, z), woods: world.woodsAt(x, z) }), HALF, tr);
    T.start(L0.x, L0.z, L0.out, 1, world.height(L0.x, L0.z) + 2.2);
    const t0 = T.list[0], ahead = t0 && Math.cos(Math.atan2(t0.x - L0.x, t0.z - L0.z) - L0.out);
    expect(T.list.length >= 4 && t0 && Math.hypot(t0.x - L0.x, t0.z - L0.z) < 520 && ahead > 0.7, `thermals: ${T.list.length} round the ${L0.name}, the first should be a short way ahead`);
    const nT = T.list.length;
    Object.assign(t0, { s: 3, r: 80, age: 100, life: 1e9 }); T.list.length = 1;
    const R = GLIDER.trim ** 2 / (9.81 * Math.tan(0.6 * GLIDER.bank)), circ = createGlide(t0.x + R, t0.z, t0.top - 120, 0);
    for (let i = 0; i < 3600; i++) stepGlide(circ, 1 / 60, { roll: 0.6 }, [0, 0], () => t0.base, Infinity, T.lift);
    console.log(`  thermals: ${nT} near the ${L0.name}; circling a 3 m/s core climbs ${Math.round(circ.y - t0.top + 120)} m a minute`);
    expect(circ.y - t0.top + 120 > 40, 'circling in a thermal should climb');
    expect(thermalSun(12.5) === 1 && thermalSun(3) === 0 && thermalSun(12.5, 'rain') === 0 && thermalSun(12.5, 'grey') < 0.5, 'thermals: strongest midday under fair skies, none at night or in rain');
    const P = world.HELIPAD;
    expect(P && world.surfaceAt(P.x, P.z) !== 'water' && !world.blocked(P.x, P.z) && Math.hypot(P.x, P.z) < (world.CITY ? 600 : 400), 'the helipad should stand on dry, clear ground by town');
    // The vario: notes well apart in a thermal, and none for a swoop in still air.
    {
      const { varioDue } = await import('./src/flight.js'), notes = (input, air) => { const g = createGlide(0, 0, 900, 0), b = {}, at = []; for (let i = 0; i < 60 * 20; i++) { stepGlide(g, 1 / 60, { pitch: input(i / 60) }, [0, 0], () => 0, Infinity, air); if (varioDue(b, g, 1 / 60)) at.push(i / 60); } return at; };
      const swoops = notes(t => t % 6 < 3 ? 1 : -1, null), warm = notes(() => 0, () => 4), apart = Math.min(...warm.slice(1).map((t, i) => t - warm[i]));
      expect(!swoops.length && warm.length > 15 && apart > 0.5, `the vario: ${swoops.length} notes in still air, ${warm.length} in 20 s of lift, ${apart.toFixed(2)} s apart at least`);
    }
    // The glider banks into its turn: the stick right (roll +) banks it right (bank +, drawn as the right wing down in flying.js)
    // and turns it right (heading falls). On touching down it has a ground speed along its nose for the bike to roll on with.
    const bk = createGlide(0, 0, 500, 0);
    for (let i = 0; i < 120; i++) stepGlide(bk, 1 / 60, { roll: 1 }, [0, 0], () => 0, Infinity);
    expect(bk.bank > 0.5 && bk.heading < -0.3 && bk.x < 0, 'the glider with the stick right should bank right and turn right');
    const lg = createGlide(0, 0, 3, 0);
    while (!lg.landed) stepGlide(lg, 1 / 60, {}, [0, 0], () => 0, Infinity);
    expect(lg.gz > 9, `the glider should touch down still going about 40 km/h (${Math.round(lg.gz * 3.6)})`);
    // The helicopter flown by hand (Finn, 2026-12-21): climbs off the pad, flies forward fast, turns the way it is steered,
    // hovers when let go, and comes down onto its skids and stops.
    const { createHeli, stepHeli, flyHome, HELI } = await import('./src/flight.js');
    const hy = world.height(P.x, P.z), hc = createHeli(P.x, P.z, hy, 0), fly = (s, input) => { for (let i = 0; i < s * 60; i++) stepHeli(hc, 1 / 60, input, world.height, HALF); };
    fly(0.5, { pitch: 1 });
    expect(hc.onGround && Math.hypot(hc.x - P.x, hc.z - P.z) < 0.1, 'the helicopter should stay put on the pad until it climbs');
    fly(8, { up: 1 });
    const up8 = hc.y - hy;
    fly(10, { pitch: 1 });
    const fast = hc.v;
    fly(2, { pitch: 1, roll: 1 });
    const turned = hc.heading;
    fly(12, {});
    const hoverV = Math.abs(hc.v), hoverY = hc.y; fly(3, {});
    expect(up8 > 35 && fast > 0.9 * HELI.fast && turned < -1.5 && hoverV < 1 && Math.abs(hc.y - hoverY) < 0.5, `the helicopter: ${Math.round(up8)} m up in 8 s, ${Math.round(fast * 3.6)} km/h, turned ${turned.toFixed(2)} rad, hovers at ${hoverV.toFixed(1)} m/s`);
    for (let i = 0; i < 120 * 60 && !hc.onGround; i++) stepHeli(hc, 1 / 60, { up: -1 }, world.height, HALF);
    fly(2, {});
    expect(hc.onGround && Math.abs(hc.v) < 0.5, 'the helicopter should come down onto its skids and stop');
    // Sent home by itself from all over the island (the tops, the far trails), it gets to its pad and never flies through a hill on the way.
    const spot = { x: P.x - 8 * Math.sin(P.face), z: P.z - 8 * Math.cos(P.face), y: hy, heading: 1 }, from = [...world.SUMMITS, ...world.PATHS.filter(p => p.name).map(p => ({ x: p.pts[0], z: p.pts[1] }))];
    let slowest = 0;
    for (const q of from) {
      const h = createHeli(q.x, q.z, world.height(q.x, q.z), 2);
      let t = 0, home = false, scraped = false;
      while (!home && t < 240) { home = flyHome(h, 1 / 30, spot, world.height, HALF); t += 1 / 30; if (h.v > 15 && h.y < world.height(h.x, h.z) + 5) scraped = true; }
      slowest = Math.max(slowest, t);
      expect(home && !scraped, `the helicopter sent home from ${Math.round(q.x)}, ${Math.round(q.z)} ${home ? 'flew into the ground on the way' : 'never got there'}`);
    }
    console.log(`  sent home by itself from ${from.length} places, ${Math.round(slowest)} s at most`);
    // In a story game it is grounded until enough of the island has been seen, then mended once (helifix.js); in Explore, and where it has
    // already been flown, it is as it always was. Riding the named trails has to be plenty to get there.
    const HF = await import('./src/helifix.js'), { createFog } = await import('./src/fog.js'), told = more => ({ chapter: 2, work: { on: true, done: [] }, ...more });
    expect(!HF.grounded({}) && !HF.grounded({ chapter: 1 }) && !HF.grounded(told({ free: true })) && !HF.grounded(told({ glides: { heli: 1 } })) && HF.grounded(told({ glides: { n: 3 } })), 'the helicopter should be grounded in a story game that has not flown it, and nowhere else');
    const hs = told(), chart = createFog(world, hs);
    chart.reveal(world.SPAWN.x, world.SPAWN.z, 260);
    const start = chart.share();
    expect(HF.grounded(hs) && !HF.ready(hs, start) && HF.percent(start) < HF.needed, `the helicopter should not be ready to mend as you set out (${HF.percent(start)}% seen)`);
    for (const p of world.PATHS) if (p.name) for (let i = 0; i < p.pts.length; i += 2) chart.reveal(p.pts[i], p.pts[i + 1]);
    const ridden = chart.share(), [sx, sz] = HF.standBy({ x: P.x - 8 * Math.sin(P.face), z: P.z - 8 * Math.cos(P.face), heading: P.face + Math.PI + 0.5 });
    expect(HF.ready(hs, ridden) && ridden > 1.5 * HF.NEED && Math.abs(createFog(world, hs).share() - ridden) < 1e-9, `the named trails show ${HF.percent(ridden)}% of the island, and the helicopter needs ${HF.needed}%`);
    expect(!world.blocked(sx, sz) && world.surfaceAt(sx, sz) !== 'water', 'no room to stand and mend the helicopter');
    // An island been to before the rule keeps it; a new arrival doesn't, however often the page is loaded after.
    const been = told({ seen: 'ff' }), fresh = told();
    HF.settle(been); HF.settle(fresh); fresh.seen = 'ff'; HF.settle(fresh);
    expect(!HF.grounded(been) && HF.grounded(fresh), 'an island been to before the helicopter needed fixing should keep it flying, and a new one should not');
    HF.fix(hs);
    expect(!HF.grounded(hs), 'mended, the helicopter should fly');
    console.log(`  in a story game: ${HF.percent(start)}% of the island seen at the start, ${HF.needed}% to mend it, ${HF.percent(ridden)}% along the named trails`);
    console.log(`  helicopter: ${Math.round(up8)} m up in 8 s, ${Math.round(fast * 3.6)} km/h flat out, down again in ${Math.round(hc.t)} s all told`);
  }
  if (world.TOURS.length) {
    console.log(`Tours: ${world.TOURS.map(t => `${t.name} (${t.steps.length})`).join(', ')}`);
    for (const t of world.TOURS) for (const s of t.steps) {
      expect(Number.isFinite(s.x) && Number.isFinite(s.z) && Math.max(Math.abs(s.x), Math.abs(s.z)) < HALF - 10, `tour ${t.id}: "${s.go}" has no place on the map`);
      let reach = false;
      for (let a = 0; a < 16 && !reach; a++) for (const r of [0, s.r * 0.5, s.r * 0.9]) { const x = s.x + r * Math.cos(a / 16 * 6.283), z = s.z + r * Math.sin(a / 16 * 6.283); if (world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z)) reach = true; }
      expect(reach, `tour ${t.id}: "${s.go}" can't be reached`);
      expect(world.nearestPath(s.x, s.z)[0] < 60, `tour ${t.id}: "${s.go}" is nowhere near a path`);
    }
    const st = { caps: 0 }, { open, reach } = await import('./src/tours.js');
    for (const t of world.TOURS) for (const s of t.steps) reach(st, world.TOURS, s.x, s.z);
    expect(open(st, world.TOURS).length === 0 && st.caps > 15, 'riding to every tour step should finish every tour and pay');
  }
  expect(R && Math.hypot(R.x, R.z) < 400 && world.surfaceAt(R.x, R.z) !== 'water' && !world.blocked(R.x, R.z), 'the mysterious ruler should stand near the middle of the map, on dry, open ground');
}

// The hang glider folded in the air and opened again (freefall.js; Finn, 2026-12-24: "cancel the hang glide at any point and then pop the glider back up"): from
// any height, whatever the stick is doing, it is open again before the ground and comes down as softly as a glide does, here and over this map's own hills; the button
// says no only near the ground; folding and opening it over and over never goes farther or stays up longer than gliding; nothing jumps as it folds or opens.
{
  const { FALL, createFall, foldWing, stepFall, openWing, stepOpen, mustOpen, mayFold } = await import('./src/freefall.js'), { createGlide, stepGlide } = await import('./src/flight.js'), pp = await import('./src/pilotpose.js');
  const still = [0, 0], flat = () => 0, room = g => g.y - 0.9;
  // Dropped and left to open by itself: { at (m over the ground when it did), low (the least before it was flying level), g }.
  const drop = (g, input, wind = still, height = flat, half = Infinity) => {
    let at = null, low = Infinity, jolt = 0, was = null;
    for (let i = 0; !g.landed && i < 60 * 1500; i++) {
      if (g.fall && mustOpen(g, wind, height)) { at = g.y - height(g.x, g.z); openWing(g, true); }
      if (g.fall) stepFall(g, 1 / 60, input, wind, height, half); else stepOpen(g, 1 / 60, input, wind, height, half);
      if (g.opening) low = Math.min(low, g.y - 0.9 - height(g.x, g.z));
      const now = [g.gx, g.vy, g.gz]; if (was && !g.landed) jolt = Math.max(jolt, Math.hypot(...now.map((v, j) => v - was[j]))); was = now;
    }
    return { at, low, jolt, g };
  };
  const drops = []; let fastest = 0, softest = 0, close = Infinity, jolt = 0;
  for (const y of [25, 60, 150, 400, 1500]) for (const pitch of [-1, 0, 1]) for (const roll of [0, 1]) {
    const g = createFall({ x: 0, y, z: 0, heading: 0, vz: 3 }), q = g.fall, d = drop(g, { pitch, roll });
    drops.push(d); fastest = Math.max(fastest, q.top); softest = Math.min(softest, g.vy); close = Math.min(close, d.low); jolt = Math.max(jolt, d.jolt);
    expect(d.at != null && d.low > 3 && g.vy > -4.5, `dropped from ${y} m with the stick at ${pitch}, ${roll}, the glider opened ${d.at?.toFixed(0)} m up, got down to ${d.low.toFixed(1)} m and landed at ${(-g.vy).toFixed(1)} m/s`);
  }
  expect(jolt < 1.6, `opening the glider changes your speed by ${jolt.toFixed(2)} m/s in one frame`);
  // Over the real hills.
  let over = 0, folded = 0;
  for (let i = 0; i < 60; i++) {
    const x = Math.sin(i * 2.4) * HALF * 0.8 * Math.sqrt(i / 60), z = Math.cos(i * 2.4) * HALF * 0.8 * Math.sqrt(i / 60), g = createFall({ x, z, y: world.height(x, z) + 40 + i * 6, heading: i, vz: 4 }, [3, 2]);
    while (g.fall && !g.landed) { if (mustOpen(g, [3, 2], world.height)) openWing(g, true); else stepFall(g, 1 / 60, { pitch: i % 3 - 1 }, [3, 2], world.height, HALF); }
    over++; if (g.landed) folded++;
  }
  expect(!folded, `${folded} of ${over} falls over this map met the ground with the glider still folded`);
  let lowest = 0; for (let y = 1; y < 60 && !lowest; y++) { const g = createGlide(0, 0, y, 0); for (let i = 0; i < 30; i++) stepGlide(g, 1 / 60, {}, still, flat); if (!g.landed && mayFold(g, still, flat)) lowest = room(g); }
  expect(lowest > 0 && lowest < 20, `the glider should fold from 20 m up (${lowest.toFixed(0)} m)`);
  const level = createGlide(0, 0, 300, 0); while (!level.landed) stepGlide(level, 1 / 60, {}, still, flat);
  for (const shut of [0.5, 1, 3]) for (const out of [0.4, 1, 2.5, 6]) for (const pitch of [-1, 0, 1]) {
    const g = createGlide(0, 0, 300, 0); let t = 0;
    stepGlide(g, 1 / 60, {}, still, flat);
    while (!g.landed && g.t < 900) {
      t += 1 / 60;
      if (g.fall ? t >= shut || mustOpen(g, still, flat) : t >= out && mayFold(g, still, flat)) { t = 0; if (g.fall) openWing(g); else foldWing(g, still); }
      if (g.fall) stepFall(g, 1 / 60, { pitch: 1 }, still, flat); else stepOpen(g, 1 / 60, { pitch }, still, flat);
    }
    expect(g.dist < level.dist && g.t < level.t, `folding the glider ${shut} s in every ${out} beats gliding (${Math.round(g.dist)} m, ${Math.round(g.t)} s)`);
  }
  // As drawn: arms and legs their own length, and no jump from frame to frame, jumping off, falling and turning about.
  const B = pp.BODY; let reach = -1, step = 0;
  for (const k of [0.86, 1, 1.12]) {
    let was = null;
    for (let i = 0; i < 60 * 8; i++) {
      const t = i / 60, dive = pp.smooth(Math.sin(t * 1.3)), wide = pp.smooth(Math.sin(t * 1.3 + 3)), fly = pp.falling(k, { dive, wide, roll: Math.sin(t * 2), t, v: 50 }), P = t < 1.2 ? pp.between(pp.leaping(k, t), fly, pp.smooth(t, 0.35, 1.2)) : fly, now = [...P.hands, ...P.feet].flat();
      P.feet.forEach((q, j) => reach = Math.max(reach, Math.hypot(q[0] - P.hip[0] - (j ? 1 : -1) * B.hips * k, q[1] - P.hip[1], q[2] - P.hip[2]) - (B.thigh + B.shin) * k));
      P.hands.forEach((q, j) => reach = Math.max(reach, Math.hypot(q[0] - P.hip[0] - (j ? 1 : -1) * B.shoulders * k, q[1] - P.hip[1] - B.torso * k * Math.cos(P.lean), q[2] - P.hip[2] - B.torso * k * Math.sin(P.lean)) - (B.upper + B.fore) * k));
      if (was) step = Math.max(step, ...now.map((v, j) => Math.abs(v - was[j]))); was = now;
    }
  }
  console.log(`The glider folded: up to ${Math.round(fastest * 3.6)} km/h down, opens by itself ${Math.round(Math.min(...drops.map(d => d.at)))}-${Math.round(Math.max(...drops.map(d => d.at)))} m up, never under ${close.toFixed(1)} m before it is flying, lands at ${(-softest).toFixed(1)} m/s at most; folds from ${Math.round(lowest)} m up; limbs over-reach ${(reach * 1000).toFixed(0)} mm, ${(step * 100).toFixed(0)} cm in a frame at most`);
  expect(reach < 0.03 && step < 0.085, 'falling, the arms and legs should keep their length and not jump');
}

// The paraglider (Finn, 2026-12-21: "jump off something and paraglide ... maybe it has something to do with wind"): it opens where it
// would fly and says no on the flat; a headwind helps; it turns the way it is steered; the brakes soften the landing; and off every
// map's tops, on foot with a light wind up the slope, it flies somewhere and comes down on the map.
{
  const { PARA, FLIES, createGlide, stepGlide, sinkAt, tryPara, paraKick } = await import('./src/flight.js');
  const slope = k => (x, z) => -k * z, off = (wind, h, v = {}) => tryPara(0, 0, h(0, 0), 0, wind, h, { up: paraKick(wind, 0), ...v }).t;
  const down = pitch => { const g = createGlide(0, 0, 40, 0, PARA); while (!g.landed) stepGlide(g, 1 / 60, { pitch: g.y < 4 ? pitch : 0 }, [0, 0], () => 0); return g; };
  const free = down(0), soft = down(-1), turn = createGlide(0, 0, 500, 0, PARA);
  for (let i = 0; i < 90; i++) stepGlide(turn, 1 / 60, { roll: 1 }, [0, 0], () => 0);
  const steep = k => off([0, 0], slope(k)) >= FLIES, windy = k => off([0, -5], slope(k)) >= FLIES, need = f => [0.02, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3].find(f) ?? 9;
  const calm = need(steep), into = need(windy), ratio = PARA.trim / sinkAt(PARA.trim, PARA);
  console.log(`Paraglider: ${ratio.toFixed(1)} to 1 at ${Math.round(PARA.trim * 3.6)} km/h; opens on a ${Math.round(calm * 100)}% slope in still air, ${Math.round(into * 100)}% into 5 m/s; touches down at ${(-free.vy).toFixed(1)} m/s, ${(-soft.vy).toFixed(1)} on the brakes`);
  expect(ratio > 7 && ratio < 11, 'the paraglider should glide about 9 to 1');
  expect(off([0, 0], () => 0) < FLIES && off([0, -5], () => 0) < FLIES, 'the paraglider should not open on the flat');
  expect(calm <= 0.3 && into < calm, 'the paraglider should open on a hillside, and on a gentler one into the wind');
  expect(tryPara(0, 0, 12, 0, [0, 0], (x, z) => z < 1 ? 12 : 0, { up: -2, v: 5 }).t >= FLIES && tryPara(0, 0, 1.2, 0, [0, 0], () => 0, { up: 0, v: 5 }).t < FLIES, 'off a 12 m edge it should open, off a hop on the flat not');
  expect(turn.bank > 0.4 && turn.heading < -0.4 && turn.x < 0, 'the paraglider with the stick right should turn right');
  expect(-soft.vy < 0.75 && -soft.vy < -free.vy - 0.3, 'the brakes should soften the landing');
  // Diving and swooping (Finn, 2026-12-23: "You should be able to dive and swoop back up"): a dive gathers real speed, pulling up gives most
  // of the height back but never all of it, letting go swoops some of the way by itself, and no way of diving and swooping over and over
  // sinks slower than the wing at its floatiest. A dive into the ground costs the speed you roll on with.
  const { GLIDER, rollOn, createHeli, stepHeli, HELI } = await import('./src/flight.js');
  for (const [name, W, part] of [['hang glider', GLIDER, 0.55], ['paraglider', PARA, 0.4]]) {
    const swoop = back => { const g = createGlide(0, 0, 500, 0, W); let fast = 0, low = 500, high = 0; for (let i = 0; i < 60 * 12; i++) { stepGlide(g, 1 / 60, { pitch: i < 240 ? 1 : back }, [0, 0], () => 0); fast = Math.max(fast, g.v); if (i < 420 && g.y < low) { low = g.y; high = 0; } high = Math.max(high, g.y); } return { fast, down: 500 - low, up: high - low }; };
    const pull = swoop(-1), free = swoop(0), after = f => { const g = createGlide(0, 0, 900, 0, W); for (let i = 0; i < 60 * 96; i++) stepGlide(g, 1 / 60, { pitch: f(i / 60) }, [0, 0], () => 0); return g.y; };
    console.log(`Dive and swoop, ${name}: four seconds down ${Math.round(pull.down)} m to ${Math.round(pull.fast * 3.6)} km/h, back up ${Math.round(pull.up)} m pulling, ${Math.round(free.up)} m let go`);
    expect(pull.fast > W.fast * 1.4 && pull.up > part * pull.down && pull.up < 0.9 * pull.down && free.up > 1 && free.up < pull.up, `the ${name} should dive fast and swoop most of the way back, never all of it`);
    const best = 900 - 96 * W.sink * 0.97;
    for (const T of [1, 2, 3, 4, 6, 9, 14]) for (const k of [0.3, 0.5, 0.7]) expect(after(t => t % T < T * k ? 1 : -1) < best, `the ${name} gains by pumping dives (${T} s)`);
    const hit = createGlide(0, 0, 60, 0, W), soft = createGlide(0, 0, 5, 0, W);
    while (!hit.landed) stepGlide(hit, 1 / 60, { pitch: 1 }, [0, 0], () => 0);
    while (!soft.landed) stepGlide(soft, 1 / 60, {}, [0, 0], () => 0);
    expect(rollOn(hit) < 0.6 * hit.v && rollOn(soft) > 0.9 * soft.v, `the ${name}: a dive into the ground should cost speed (${rollOn(hit).toFixed(1)} of ${hit.v.toFixed(1)} m/s), a landing not`);
  }
  {
    const h = createHeli(0, 0, 300, 0), go = (s, input) => { for (let i = 0; i < s * 60; i++) stepHeli(h, 1 / 60, input, () => 0); };
    h.onGround = false; h.v = HELI.fast;
    go(5, { pitch: 1, up: -1 });
    const v = h.v, y = h.y; let top = 0;
    for (let i = 0; i < 360; i++) { stepHeli(h, 1 / 60, { pitch: -1, up: 1 }, () => 0); top = Math.max(top, h.y); }
    console.log(`  the helicopter: five seconds down ${Math.round(300 - y)} m to ${Math.round(v * 3.6)} km/h, then up ${Math.round(top - y)} m in six`);
    expect(v > HELI.fast * 1.15 && 300 - y > 70 && top - y > 70, 'the helicopter should dive and swoop back up');
    go(20, {});
    expect(Math.abs(h.v) < 1 && Math.abs(h.vy) < 0.1, 'after a swoop, let go, the helicopter should hover');
    const low = createHeli(0, 0, 200, 0); low.onGround = false; low.v = HELI.fast;
    while (!low.onGround) stepHeli(low, 1 / 60, { pitch: 1, up: -1 }, () => 0);
    expect(low.t > 9 && low.t < 40, 'a helicopter held in a dive should round out and settle');
  }
  // Going over (Finn, 2026-12-27: "those swoopy barrel roll things ... that professional paragliders do"; acro.js): a roll and a loop each go right round, over the wing and
  // back the way they were, and close at the height they began; held on, they go again; let go part way, they still come round; none begins without the height for it;
  // the stick thrown from side to side swings higher; and no way of doing any of it over and over beats gliding.
  {
    const { stepAcro } = await import('./src/acro.js'), DT = 1 / 60, still = [0, 0], flat = () => 0, ROLL = { trick: true, roll: 1 }, LOOP = { trick: true, pitch: -1 };
    const fly = (ask, secs, y, each = () => {}) => { const g = createGlide(0, 0, y, 0, PARA); for (let t = 0; t < secs && !g.landed; t += DT) { stepAcro(g, DT, ask(t, g), still, flat); each(g, t); } return g; };
    const told = [];
    for (const [name, ask] of [['roll', ROLL], ['loop', LOOP], ['roll', { trick: true, roll: -1 }]]) {
      let from = null, over = 1, slow = 99, jump = 0, was = null, n = 0, shut = 0, once = 0;
      fly(() => ask, 14, 600, (g, t) => {
        if (g.turn) { from ??= { t, y: g.y, h: g.heading }; over = Math.min(over, g.turn.u[1]); slow = Math.min(slow, g.v); if (was) jump = Math.max(jump, Math.hypot(...g.turn.u.map((q, i) => q - was[i]))); was = [...g.turn.u]; } else was = null;
        if (g.done) { n++; once ||= t - from.t; shut = Math.max(shut, Math.abs(g.y - from.y)); expect(Math.abs(g.heading - from.h) < 0.05 && g.done.row === n, `a ${name} should end the way it began`); g.done = null; from = null; was = null; }
      });
      told.push(`${name} ${once.toFixed(1)} s, ${n} in 14 s`);
      expect(n >= 3 && over < -0.6 && slow > 5 && jump < 0.08 && shut < 1.5, `held on, a ${name} should go right over, again and again (${n}; ${over.toFixed(2)}; ${slow.toFixed(1)} m/s; ${jump.toFixed(2)}; ${shut.toFixed(1)} m)`);
      let went = false, came = false;
      const g = fly((t, w) => w.turn || went ? (went = true, {}) : ask, 12, 600, w => came ||= !!w.done);
      expect(went && came && !g.turn && Math.abs(g.path) < 0.4, `a ${name} let go of should come round and fly on`);
      const least = [10, 15, 20, 25, 30, 40, 50, 60].find(y => { let on = false; const w = fly(() => ask, 9, y, q => { on ||= !!q.turn; expect(!q.landed || !q.turn, `a ${name} from ${y} m went into the ground`); }); return on && w.t > 3; });
      told.push(`from ${least} m up`);
      expect(least >= 15 && least <= 60, `a ${name} should want some height, not a mountain (${least} m)`);
    }
    let lean = 0; const swing = fly(t => ({ roll: Math.floor(t / 1.3) % 2 ? 1 : -1 }), 12, 600, g => lean = Math.max(lean, Math.abs(g.bank)));
    expect(lean > 1 && swing.done?.kind === 'wingover', `wingovers should build (${lean.toFixed(2)} rad)`);
    let one = 0; fly(() => ({ roll: 1 }), 12, 600, g => one = Math.max(one, Math.abs(g.bank))); expect(one <= PARA.bank, 'a plain turn should lean no further than it did');
    let top = 0; for (const T of [1, 2, 3, 4, 6, 9]) for (const ask of [ROLL, LOOP]) for (const pitch of [0, -1, 1]) top = Math.max(top, fly(t => t % T < T / 2 ? ask : { pitch }, 96, 900).y);
    for (const T of [0.6, 0.9, 1.3, 1.8]) for (const pitch of [0, -1]) top = Math.max(top, fly(t => ({ pitch, roll: t % (2 * T) < T ? 1 : -1 }), 96, 900).y);
    expect(top < 900 - 96 * PARA.sink * 0.97, `going over gains height (${top.toFixed(0)} m)`);
    console.log(`  going over: ${told.join(', ')}; wingovers lean to ${Math.round(lean * 57.3)} degrees; the best of 44 ways of doing it for 96 s loses ${Math.round(900 - top)} m, gliding ${Math.round(96 * PARA.sink)}`);
  }
  let flew = 0, longest = 0;
  for (const s of world.SUMMITS) {
    let best = { t: 0 }, wind;
    for (let k = 0; k < 8 && best.t < FLIES; k++) {
      const a = k * Math.PI / 4, w = [-3 * Math.sin(a), -3 * Math.cos(a)], y = world.height(s.x, s.z), r = tryPara(s.x, s.z, y, a, w, world.height, { up: paraKick(w, a), half: HALF });
      if (r.t > best.t) { best = r; wind = w; }
    }
    if (best.t < FLIES) continue;
    flew++;
    const g = createGlide(s.x, s.z, world.height(s.x, s.z), best.heading, PARA);
    g.vy = paraKick(wind, best.heading);
    while (!g.landed && g.t < 900) stepGlide(g, 1 / 30, {}, [0, 0], world.height, HALF);
    expect(g.landed && Number.isFinite(g.y) && Math.max(Math.abs(g.x), Math.abs(g.z)) < HALF, `the paraglider off ${s.name ?? 'a top'} never came down on the map`);
    longest = Math.max(longest, Math.hypot(g.x - s.x, g.z - s.z));
  }
  console.log(`  it flies off ${flew} of ${world.SUMMITS.length} tops, hands off ${Math.round(longest)} m at best`);
  expect(!world.SUMMITS.length || flew >= Math.min(1, world.SUMMITS.length), 'the paraglider flies off none of the tops');
}

// Room for everyone (Finn, 2026-12-25: "make sure they have their space"): twelve minutes of the riders by day, then a party and home from
// it, counting every pair of bikes or people inside one another (tools/elbows.mjs). It was 20 to 35 minutes of pairs touching in an hour.
// No two bikes left standing touch at all; riders brush by one another now and then, most as a whole party leaves at once.
{
  const E = await import('./tools/elbows.mjs'), day = E.tally(), night = E.tally();
  await E.run({ minutes: 12, dt: 0.1, sums: day }); await E.run({ minutes: 12, dt: 0.1, hour: 23, party: true, sums: night });
  const all = o => Object.values(o.by).reduce((n, e) => n + e.s, 0), parked = o => Object.entries(o.by).filter(([k]) => /^bikes: (hub|game|stopped) \+ (hub|stopped|game)$/.test(k)).reduce((n, [, e]) => n + e.s, 0);
  console.log(`\nElbow room: ${all(day).toFixed(1)} s of pairs touching in 12 minutes by day, ${all(night).toFixed(1)} s in 12 with a party and home from it; bikes left standing ${(parked(day) + parked(night)).toFixed(1)} s`);
  expect(all(day) < 20 && all(night) < 60 && parked(day) + parked(night) < 0.5, 'riders or their bikes are inside one another: node tools/elbows.mjs -w says who and where');
}

// Hangouts (Finn, 2026-12-20: a bar in town, places riders chill, parties at night): the bar stands on level, dry ground clear of the
// paths with its yard; every hub's stands and the woods' fires are on dry ground off the paths; an hour of the crowd going hub to
// hub leaves people at some, and a party fills its floor.
{
  const H = await import('./src/hangouts.js'), { createRiders } = await import('./src/riders.js'), B = world.BAR;
  expect(B, 'no bar was found a place in town');
  if (B) {
    const b = B.box, hs = [];
    for (let u = -b.w / 2 - 1; u <= b.w / 2 + 1; u += 0.5) for (let v = -b.d / 2 - 1; v <= b.d / 2 + 1; v += 0.5) hs.push(world.height(b.x + u, b.z + v));
    expect(Math.max(...hs) - Math.min(...hs) <= 0.15, `the bar's ground is ${(Math.max(...hs) - Math.min(...hs)).toFixed(2)} m out of level`);
    expect(world.surfaceAt(...B.yard) !== 'water' && !world.blocked(...B.yard), "the bar's yard is wet or blocked");
  }
  for (const h of H.HUBS) for (const [x, z] of h.stands) expect(world.surfaceAt(x, z) !== 'water', `a place to stand at ${h.name} is in the water`);
  for (const h of H.HUBS) if (h.kind !== 'party' && h.kind !== 'meet') {      // room for you to stand in among them, with every place taken
    const at = H.beside(h, h.stands, [h.x + 6, h.z]);
    expect(at && h.stands.every(([x, z]) => Math.hypot(at[0] - x, at[1] - z) > 0.8) && h.stands.some(([x, z]) => Math.hypot(at[0] - x, at[1] - z) < 2.5), `no room to stand with the others at ${h.name}`);
  }
  for (const w of H.WOODS) expect(world.woodsAt(w.x, w.z) && world.nearestPath(w.x, w.z)[0] - world.nearestPath(w.x, w.z)[1].half > 4, `${w.name} is out of the woods or on a path`);
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = createRiders(rand), hang = H.createHangouts(R, rand), far = { x: 1e5, z: 1e5, v: 0, heading: 0 };
  // (the mean over the last ten minutes: at any one moment it wanders between 3 and 12 with nothing changed)
  let day = 0;
  for (let s = 0; s < 1800; s++) { for (let k = 0; k < 4; k++) R.step(0.25, far); hang.step(1, 15, false, far); if (s >= 1200 && s % 60 === 59) day += H.HUBS.reduce((n, h) => n + hang.members(h).length, 0) / 10; }
  for (let s = 0; s < 300; s++) { for (let k = 0; k < 4; k++) R.step(0.25, far); hang.step(1, 22, true, far); }
  const P = H.hub('party'), party = P ? hang.members(P) : [];
  console.log(`Hangouts: ${B ? `${B.name}, ${Math.round(Math.hypot(B.x - world.BUILDINGS[0].x, B.z - world.BUILDINGS[0].z))} m from town` : 'no bar'}; ${H.HUBS.length} hubs, ${H.WOODS.length} fires in the woods; ${day.toFixed(1)} at hubs on an afternoon, ${party.length} at a party (${party.filter(r => r.at.dance).length} dancing)`);
  expect(day >= 4, 'hardly anyone goes to the hangouts');
  expect(!P || party.length >= 10, 'the party never fills');
  // Their fires cook a fish as your own does (Finn, 2026-12-23): any that is going, from where you stand in with them, and none that is out.
  const nobody = { riders: [], onHub() {} }, none = H.createHangouts(nobody);
  for (const h of H.HUBS.filter(h => h.fire)) {
    const here = H.createHangouts({ ...nobody, riders: [{ at: { hub: h.id } }] }), [x, z] = H.beside(h, h.stands, [h.x + 6, h.z]) ?? h.fire;
    expect((h.kind === 'party' ? none.fireBy(...h.fire, 3.2, true) : here.fireBy(x, z, 3.2, false)) && !none.fireBy(x, z, 3.2, false), `the fire at ${h.name} can't be cooked at with people round it, or can with nobody there`);
  }
}

// The weekend's meets (weekend.js; Finn, 2026-12-21: "Add the Sunday swap meet. More to do with people"): the days come round with
// day and night on or off; the stalls' parts are real and a swap costs what it should and no caps; every theme can be won and lost;
// a dig crew stands clear; the riders' alleycat is joined up, a sane length, and ridden in the time planned; the locals have trails.

{
  const W = await import('./src/weekend.js'), H = await import('./src/hangouts.js'), Rd = await import('./src/riders.js');
  const { PARTS, PRESETS, STOCK, resolve } = await import('./src/catalogue.js');
  let seed = 23; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = Rd.createRiders(rand), hang = H.createHangouts(R, rand), far = { x: 1e5, z: 1e5, v: 0, heading: 0 };
  const fresh = more => ({ settings: { daynight: true }, clock: 9, known: [0], owned: Object.fromEntries(Object.keys(PARTS).map(s => [s, {}])), build: { ...STOCK }, dupes: [], garage: [], mates: {}, caps: 7, ...more });
  // The calendar: two weeks of days, then half a day's riding with day and night off.
  for (const daynight of [true, false]) {
    const s = fresh({ settings: { daynight } }), seen = {};
    let was = null;
    for (let t = 0; t < (daynight ? 6 * 24 : 6 * (W.EVERY + W.OPEN) / 20); t++) { if (daynight) s.clock = (s.clock + 1) % 24; W.tick(s, daynight ? 1 : 20); const e = W.onNow(s); if (e && e.n !== was) { seen[e.id] = (seen[e.id] ?? 0) + 1; was = e.n; } }
    expect(W.EVENTS.every(e => seen[e.id] >= 1 && seen[e.id] <= 3), `the weekend's meets with day and night ${daynight ? 'on' : 'off'}: ${JSON.stringify(seen)}`);
    expect(W.ahead(s).length === W.EVENTS.length, "the notice board doesn't have all the meets");
  }
  // The swap meet.
  const s = fresh(), all = ['tyres', 'cranks', 'hubs', 'saddle', 'bars', 'brakes', 'pedals', 'stem'];
  for (const slot of all) s.dupes.push([slot, PARTS[slot].find(p => p.id !== 'none' && p.id !== STOCK[slot]).id, 0.8]);
  let offers = 0, made = 0;
  for (const r of R.riders.slice(0, W.SELLERS)) for (const o of [...W.stallOf(s, 2, r, r === R.riders[0])]) {
    expect(PARTS[o.slot].some(p => p.id === o.id && !p.bling && !p.custom), `${r.name} has a part at the swap meet that isn't one`);
    offers++;
    const d = W.deals(s, 2, r, o)[0], n = s.dupes.length;
    if (!d) continue;
    expect(d.give.reduce((v, g) => v + W.worth(g.slot, g.id, g.c) * W.WANT, 0) >= W.worth(o.slot, o.id, o.c) * 0.6, `a swap for ${W.named(o)} is a steal`);
    if (made < 3) { expect(W.handOver(s, 2, r, o, d.give) && s.dupes.length === n - d.give.length && !W.stallOf(s, 2, r).includes(o), 'a swap did not take what was given'); made++; }
  }
  expect(offers >= 18 && made === 3 && s.caps === 7, `the swap meet: ${offers} parts out, ${made} swaps made`);
  expect(!W.handOver(s, 2, R.riders[0], { slot: 'bars', id: 'none' }, []), 'a part not on the blanket was swapped for');
  // The show: each theme sorts the bikes there are (nobody's rig is matchy, so one dressed in gold is among them).
  const gold = { ...STOCK };
  for (const slot of ['hubs', 'headset', 'ringBolts', 'crankCaps', 'ferrules', 'nipples']) gold[slot] = PARTS[slot].find(q => W.hue(q.color) === 'gold')?.id ?? gold[slot];
  const rigs = [STOCK, gold, ...Object.values(PRESETS)];
  for (const th of W.THEMES) {
    const f = rigs.map(b => th.fit(resolve(b)));
    expect(f.every(v => v >= 0 && v <= 1) && Math.max(...f) > 0.5 && Math.max(...f) - Math.min(...f) > 0.3, `the ${th.name} show can't tell bikes apart (${Math.min(...f).toFixed(2)} to ${Math.max(...f).toFixed(2)})`);
    expect(W.judge(0, resolve(rigs[f.indexOf(Math.max(...f))]), th, 1).mark <= 10, 'a judge gave more than ten');
  }
  expect(new Set([...Array(W.THEMES.length).keys()].map(k => W.theme(1 + 3 * k).id)).size === W.THEMES.length, 'some themes never come up');
  // Both meets fill the yard while on, and empty after.
  const crowd = {};
  if (world.BAR) for (const id of ['swap', 'show']) {
    const h = H.hub(id);
    for (const [x, z] of [...h.stands, ...h.bikes.slice(0, 5), ...(h.slot ? [h.slot] : [])]) expect(world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0), `a place at ${h.name} is in the water or in something`);
    H.MEET.on = id;
    for (let t = 0; t < 60; t++) { R.step(0.5, far); hang.step(0.5, 13, false, far); }
    crowd[id] = hang.members(h).length;
    expect(hang.members(h).filter(r => r.at.standI < 8).length >= 8, `${h.name} has only ${crowd[id]} people at it`);
    H.MEET.on = null;
    for (let t = 0; t < 120; t++) { R.step(0.5, far); hang.step(0.5, 13, false, far); }
    expect(!hang.members(h).length, `${h.name} never packs up`);
  }
  // The dig.
  const dig = W.digSpot(s, 0), stands = dig ? W.crewStands(dig.at) : [];
  expect(!dig || stands.length >= 2, `no room for a crew at the ${dig?.kind} on ${dig?.trail}`);
  for (const [x, z] of stands) expect(!world.blocked(x, z) && world.surfaceAt(x, z) !== 'water', 'one of the dig crew stands in something');
  // The alleycat against riders: planned, then the quickest one's way really ridden.
  const times = [];
  for (let k = 0; k < 3; k++) {
    const p = W.planField(R.riders.slice(k * 5, k * 5 + W.FIELD), Rd.ways, W.places(s), rand);
    expect(p, 'the riders have no alleycat to race');
    if (!p) continue;
    expect(p.stops.length === 3 && p.length < 7000, `an alleycat ${Math.round(p.length)} m round`);
    for (const f of p.field) for (const [i, m] of f.marks.entries()) { const [x, z] = f.pts[m], to = i < 3 ? p.stops.map(q => Math.hypot(q.x - x, q.z - z)) : [Math.hypot(world.WORKSHOPS[0].x - x, world.WORKSHOPS[0].z - z)]; expect(Math.min(...to) < 45, `${f.r.name}'s way misses a checkpoint by ${Math.round(Math.min(...to))} m`); }
    const f = [...p.field].sort((a, b) => a.time - b.time)[0];
    times.push(f.time);
    if (k) continue;
    R.race(f.r, f.pts, f.wkg, 0); R.go(f.r);
    let t = 0, done = false;
    while (!done && t < 2 * f.time) { t += 0.1; done = R.step(0.1, far).some(e => e.kind === 'race-done' && e.r === f.r); }
    expect(done && Math.abs(t - f.time) < 0.15 * f.time, `${f.r.name} was to ride the alleycat in ${Math.round(f.time)} s and took ${Math.round(t)}`);
    // and you: every checkpoint and home, in any order
    for (const at of [...p.stops].reverse()) expect(typeof W.raceFrame(p, at, 1) === 'number', 'a checkpoint did not count');
    expect(W.raceFrame(p, world.WORKSHOPS[0], 1) === 'home', 'the alleycat does not end at the co-op');
  }
  // A local's favourite, ridden behind them: they stop at its top, go on when told to, and get to the end.
  const from = [world.WORKSHOPS[0].x, world.WORKSHOPS[0].z], favs = R.riders.map(r => [r, W.favourite(r, ...from)]).filter(([, t]) => t), names = new Set(favs.map(([, t]) => t.name));
  expect(favs.length >= R.riders.length * 0.8 && names.size >= 2, `only ${favs.length} riders have a favourite trail near town, ${names.size} trails between them`);
  if (favs.length) {
    const [r, t] = favs[0]; let stop = false, home = false;
    R.startGroup({ pts: t.pts, stop: t.stop, length: t.away + t.length }, [r], 6);
    for (let k = 0; k < 4 * 1800 && !home; k++) for (const e of R.step(0.25, { x: r.x, z: r.z, v: 5, heading: 0 })) { if (e.kind === 'group-stop') { stop = true; R.groupGo(); } if (e.kind === 'group-home') home = true; }
    expect(stop && home, `${r.name} never got you down ${t.name}`);
  }
  console.log(`Weekend: ${crowd.swap ?? 0} at the swap meet, ${crowd.show ?? 0} at the show; dig ${dig ? `${dig.kind} on ${dig.trail}` : 'none'}, crew of ${stands.length}; alleycat's quickest rivals ${times.map(t => Math.round(t)).join(', ')} s; ${favs.length} locals' favourites on ${names.size} trails`);
}

// Songbirds (birds.js): birds turn up along the trails in every season, sit on a real branch or the ground (never inside it or
// in the water), fly off from a bike coming at them, and the life list pays once a kind.
{
  const Bd = await import('./src/birds.js');
  let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const flock = Bd.createBirds({ rnd: rand }), seen = new Set(), stops = world.PATHS.filter((_, i) => i % 3 === 0).slice(0, 30);
  let placed = 0, bad = 0, sang = 0, flushed = 0;
  for (const month of [1, 4, 7, 10]) for (const p of stops) {
    const x = p.pts[0], z = p.pts[1];
    for (let s = 0; s < 120; s++) for (const ev of flock.step(1 / 10, { eye: { x, z, heading: 0 }, month, dark: 0 })) if (ev.sing) sang++;
    for (const b of flock.birds) if (b.on) {
      placed++; seen.add(b.id);
      const g = world.height(b.x, b.z);
      if (!Number.isFinite(b.x + b.y + b.z) || (b.state !== 'soar' && b.state !== 'fly' && (b.y < g - 0.25 || b.y > g + 22)) || (b.state === 'ground' && /water|ice/.test(world.surfaceAt(b.x, b.z)))) { bad++; if (process.env.BIRDS) console.log(b.id, b.state, b.y - g, world.surfaceAt(b.x, b.z)); }
      if (b.state === 'perch' || b.state === 'ground') {   // ride at it
        const ev = flock.step(1 / 10, { eye: { x, z, heading: 0 }, threats: [{ x: b.x + 2, z: b.z, y: b.y, v: 6 }], month, dark: 0 });
        if (ev.some(e => e.flush === b)) flushed++;
      }
    }
  }
  const night = Bd.kindsAt(stops[0].pts[0], stops[0].pts[1], 4, 1).map(([id]) => id);
  const st = {}, a = Bd.logBird(st, 'robin', 'heard', 'x'), b2 = Bd.logBird(st, 'robin', 'seen', 'x'), c = Bd.logBird(st, 'robin', 'seen', 'x');
  console.log(`Songbirds: ${placed} placed round ${stops.length} trail spots in four seasons, ${seen.size}/${Bd.IDS.length} kinds, ${sang} songs, ${flushed} flushed by a bike`);
  expect(placed >= stops.length * 4 * 4 && !bad, `songbirds: ${placed} placed, ${bad} inside the ground, floating or on the water`);
  expect(seen.size >= 8 && sang > placed * 0.3 && flushed > placed * 0.3, 'songbirds: too few kinds, songs or flushes');
  expect(night.every(id => Bd.SPECIES[id].night), 'songbirds: a day bird about after dark');
  expect(a.pay === Bd.HEARD_PAY && b2.pay === Bd.SPECIES.robin.pay && c.pay === 0, 'songbirds: the life list pays wrong');
}

// Favours (quests.js; Finn, 2026-12-20): the bartender has a rumour, a part can be asked for and named, lost things lie off a trail on
// dry clear ground, there are summits to bonk on and watch the sunset from, Kai's hill climb has a route he rides (riders.js race)
// in about the time the card works out, the party run's places exist, and a lent bike comes back worn with a gift.
{
  const Q = await import('./src/quests.js'), { createRiders } = await import('./src/riders.js'), { PARTS } = await import('./src/catalogue.js');
  const st = { found: [], revealed: [], owned: Object.fromEntries(Object.keys(PARTS).map(k => [k, {}])), build: {}, odo: 0, caps: 0, garage: [] };
  expect(Q.rumour(st) >= 0, 'the bartender has no rumour');
  for (let k = 0; k < 6; k++) { const w = Q.wantedPart(st, k); expect(PARTS[w.slot].some(p => p.id === w.id) && w.pay > 3, `a part asked for (${w.slot} ${w.id}) is not a real part`); }
  let lost = 0;
  for (let k = 0; k < 8; k++) { const l = Q.lostSpot(k); if (!l) continue; lost++; expect(world.surfaceAt(l.x, l.z) !== 'water' && !world.blocked(l.x, l.z) && Q.LOST[l.what], `a lost ${l.what} by the ${l.trail} is in the water or blocked`); }
  expect(lost >= 6, `only ${lost} of 8 lost things found a place`);
  expect(Q.TOPS.length >= 2 && Q.bonkTop(world.SPAWN.x, world.SPAWN.z, 1), 'no summits to bonk on');
  expect(Q.sunsetTop(3000), 'no summit near enough the bar for the sunset ride');
  expect(Q.RUNS.ice.from() && Q.RUNS.speaker.from(), 'the party run has no store or post office');
  const c = Q.climb();
  expect(c, 'no hill climb for Kai');
  if (c) {
    let seed = 3; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const R = createRiders(rand), kai = R.riders.find(r => r.id === 'kai'), far = { x: 1e5, z: 1e5, v: 0, heading: 0 };
    R.race(kai, c.pts, Q.KAI_WKG[0]); R.go(kai);
    let t = 0, done = false;
    while (!done && t < 3000) { t += 0.1; done = R.step(0.1, far).some(e => e.kind === 'race-done'); }
    const guess = Q.kaiTime(c, Q.KAI_WKG[0]), end = c.pts[c.pts.length - 1];
    console.log(`Favours: ${Q.TOPS.length} summits; Kai's hill climb ${Math.round(c.len)} m, ${Math.round(c.gain)} m up, ridden in ${t.toFixed(0)} s (${(c.len / t * 3.6).toFixed(1)} km/h; card says ${guess.toFixed(0)} s); ${lost} of 8 lost things placed`);
    expect(done && Math.abs(t - guess) < 0.25 * guess, `Kai's race took ${t.toFixed(0)} s against ${guess.toFixed(0)} worked out`);
    expect(kai.at && Math.hypot(kai.x - end[0], kai.z - end[1]) < 3, 'Kai did not stop at the top');
  }
  expect(Q.photoMatches('deer', [{ kind: 'doe', fill: 0.2 }]) && !Q.photoMatches('deer', [{ kind: 'goose', fill: 0.3 }]) && !Q.photoMatches('cat', [{ kind: 'cat', fill: 0.01 }]), 'photo requests take the wrong pictures');
  st.garage.push({ name: 'Test bike', build: {}, parts: [['saddle', 'x', 1], ['pedals', 'y', 0.5]] });
  Q.lend(st, 0, 'Moss');
  expect(!st.garage.length && !Q.lentBack(st), 'a lent bike stayed in the garage or came back at once');
  st.odo = Q.LEND_KM;
  const back = Q.lentBack(st);
  expect(back && st.garage.length === 1 && st.garage[0].parts[0][2] < 1 && st.garage[0].parts[1][2] >= 0.15, 'a lent bike did not come back, worn');
}

// Flow zones (Finn, 2026-12-20: "little fun lappable jib sections ... some berms, some little jumps and rollers, things that are
// predictable, nothing too spammy ... a nice kind of variety"): on Four Winds, short groomed loops by the northern lifts, laid after
// everything else (world.layFlow) so nothing placed moved. Each is ridden round on the physics at four paces from a walk to flat out,
// clean and close to its line; it has its four berms, at least two kinds of feature, air off its jumps, ground level across and no
// steeper than 15% over any 2 m along, dirt underfoot, no trunk or rock on it, a way in from a trail, and a timed lap.
{
  await Promise.all([import('./src/venues.js'), import('./src/camp.js'), import('./src/hangouts.js')]);
  const before = TREES.length, zones = await world.layFlow();
  if (MAP_ID === 'fourwinds') {
    const rows = [];
    for (const f of zones) {
      const n = f.loop.length, rides = [4, 5.5, 7.6, 9.5].map(p => world.rideFlow(f.loop, 1, p));
      expect(rides.every(r => r.laps === 1 && !r.crash && r.worst < 2.5), `${f.name}: a lap at some pace crashed or ran off the line`);
      expect(rides[2].air > 0.3, `${f.name}: no air off its jumps at 27 km/h`);
      expect(f.berms.length === 4 && new Set(f.kit).size >= 2, `${f.name}: ${f.berms.length} berms, features ${f.kit.join(', ')}`);
      let steep = 0, tilt = 0, dirt = 0, blockedAt = 0;
      for (let i = 0; i < n; i++) {
        const [x, z] = f.loop[i], [nx, nz] = f.loop[(i + 1) % n], dx = nx - x, dz = nz - z, l = Math.hypot(dx, dz);
        if (!f.jumps.some(j => Math.hypot(j[0] - x, j[1] - z) < j[3] / 2 + 1)) steep = Math.max(steep, Math.abs(height(nx, nz) - height(x, z)) / l);
        if (!f.berms.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) && !f.jumps.some(j => Math.hypot(j[0] - x, j[1] - z) < j[3] / 2 + 2)) tilt = Math.max(tilt, Math.abs(height(x - dz / l * 0.8, z + dx / l * 0.8) - height(x + dz / l * 0.8, z - dx / l * 0.8)) / 1.6);
        if (surfaceAt(x, z) === 'dirt') dirt++;
        if (blocked(x, z)) blockedAt++;
      }
      expect(steep < 0.15 && tilt < 0.06, `${f.name}: ${Math.round(steep * 100)}% along, ${Math.round(tilt * 100)}% across`);
      expect(dirt === n && blockedAt === 0 && !TREES.some(t => f.loop.some(([x, z]) => Math.hypot(t[0] - x, t[1] - z) < 2.5)), `${f.name}: not all dirt, or something stands on it`);
      expect((f.spur || world.trailAt(...f.loop[0], 200)) && f.trail && world.SEGMENTS.some(s => s.name === f.lap.name && s.lap), `${f.name}: no way in, or no lap`);
      rows.push(`${f.name} ${n * 2} m off ${f.trail} (${f.kit.join(', ')}; lap ${rides[2].time.toFixed(1)} s at 27 km/h, ${rides[0].time.toFixed(1)} s at a walk; ${Math.round(steep * 100)}% at most)`);
    }
    console.log(`\nFlow zones by the lifts: ${rows.join('; ')}; ${before - TREES.length} trees taken out`);
    expect(zones.length >= 5, `only ${zones.length} flow zones`);
  } else expect(zones.length === 0, 'flow zones on a map that has none');
}

// The islands (isles.js): every island has a way off to every other, a ticket says where it comes in, and only the starting
// island asks for the rail pass.
{
  const I = await import('./src/isles.js');
  const out = I.departures(MAP_ID);
  expect(OPEN.every(id => id in I.ISLES) && Object.keys(I.ISLES).every(id => OPEN.includes(id)), 'the islands and the maps there are to ride differ');
  expect(out.length === OPEN.filter(id => id !== MAP_ID).length && out.every(d => d.label && d.note && ['train', 'ferry', 'tunnel', 'heli', 'steamer', 'harbour', 'trawler', 'launch'].includes(d.by)), `${MAPS[MAP_ID].name}: a missing crossing`);
  for (const d of out) { const t = I.readTicket(I.ticket(MAP_ID, d.id)); expect(t.from === MAP_ID && t.to === d.id && t.by === d.by && t.name === MAPS[d.id].name, `ticket to ${d.id}`); }
  if (MAP_ID === 'fourwinds') for (const id in I.ISLES) if (I.ISLES[id].port) expect([...world.LOOP, ...world.FAR].some(h => h.name === I.ISLES[id].port) && I.departures(MAP_ID, I.ISLES[id].port).some(d => d.id === id), `no far station at ${I.ISLES[id].port} for ${id}`);
  expect(I.readTicket('paradise').from === 'paradise', 'an old ticket');
  // The islands open with the story (OPENS): never the way back, never the island the story is on, and nothing shut outside it.
  const { CHAPTERS } = await import('./src/repairs.js'), clockOrders = Object.values(I.OPENS).flatMap(o => o.order ?? []), open = (s, done) => OPEN.filter(id => I.isOpen(s, id, true, done));
  expect(OPEN.every(id => I.OPENS[id]), 'an island nothing opens');
  if (MAP_ID === 'fourwinds') for (const id of clockOrders) expect(CHAPTERS.find(c => c.map === MAP_ID).orders.some(o => o.id === id), `an island waits on ${id}, which is no repair`);   // a chapter's orders are only there on its own map
  expect(OPEN.every(id => I.isOpen({}, id, false)), 'an island shut outside the story');
  for (const c of CHAPTERS) expect(I.isOpen({ chapter: c.at ?? c.n }, c.map, true, c.outer ? [I.OPENS[c.map].order] : []),   // an outer island waits on a repair on Four Winds
    `${c.map} is shut in its own chapter`);
  expect(open({}).join() === 'tutorial' && open({ chapter: 2 }).length === 3 && open({ chapter: 2.5 }).length === 5 && open({ chapter: 3 }).length === 6 && open({ chapter: 4 }).length === 8 && open({ chapter: 4 }, clockOrders).length === OPEN.length, 'how many islands are open by chapter');
  const s = { chapter: 2 };   // a save from before, that has been to Four Winds early and to Paradise Valley
  expect(I.openIsles(s, 'wheelhouse', true, [], ['tutorial', 'fourwinds', 'paradise', 'fells']).length === 0 && I.isOpen(s, 'fourwinds', true) && I.isOpen(s, 'paradise', true) && !I.isOpen(s, 'highland', true), 'a place a save has been to is shut');
  s.chapter = 3; I.openIsles(s, 'fourwinds', true, []);
  expect(I.openIsles(s, 'fourwinds', true, ['tunnel']).join() === 'volcano,fattire' && I.openIsles(s, 'fourwinds', true, ['tunnel']).length === 0 && I.isOpen(s, 'volcano', true), 'the Shiosai Line opens its islands once, and for good');
  s.chapter = 4;
  expect(I.openIsles(s, 'fourwinds', true, ['tunnel']).length === 2 && OPEN.filter(id => !I.isOpen(s, id, true)).join() === 'ridgegap,driftless,fellsisland,homespoke,harvard,dropout', 'chapter four opens its last two');
  for (const n of [1, 2, 2.5, 3, 4]) { const lines = I.shutLines({ chapter: n }, OPEN.filter(id => !I.isOpen({ chapter: n }, id, true))); expect(lines.length && lines.every(q => q.label && q.note && !/undefined/.test(q.label + q.note)), `what is shut in chapter ${n}`); }
  // One way out per side (Finn, 2026-12-21): the way home lands you where you left Four Winds from, the far station by default.
  const home = (from, back) => I.readTicket(I.ticket(from, 'fourwinds', null, back));
  expect(home('highland').port === 'Murmelsee Helipad' && home('highland').by === 'heli' && home('strade').port === 'Hoodoo Halt' && home('strade', { isle: 'strade', port: null }).port === null
    && home('strade', { isle: 'strade', port: null }).by === 'train' && home('ridgegap').by === 'tunnel' && home('paradise', { isle: 'strade', port: null }).port === 'Driftwood Halt', 'the way home');
  // Wrenchberg's line comes in high up now: a note from when it went from Hoodoo Halt no longer holds.
  for (const back of [null, { isle: 'wheelhouse', port: 'Hoodoo Halt' }, { isle: 'wheelhouse', port: 'Alm Halt' }]) expect(home('wheelhouse', back).port === 'Alm Halt' && home('wheelhouse', back).by === 'tunnel', 'the train from Wrenchberg does not come in at Alm Halt');
  if (MAP_ID === 'fourwinds') for (const h of world.FAR) expect(world.surfaceAt(h.x, h.z) !== 'water' && !world.blocked(h.x, h.z), `${h.name} is in the way of something`);
  if (MAP_ID === 'fourwinds') for (const h of world.FAR.filter(q => q.kind === 'dock')) expect(Array.from({ length: 32 }, (_, k) => k * Math.PI / 16).some(t => world.surfaceAt(h.x + Math.sin(t) * 40, h.z + Math.cos(t) * 40) === 'water'), `${h.name} has no water within 40 m for its landing stage`);
  expect(I.grantPass({ odo: 0 }, MAP_ID) === !I.PASS_NEEDED.has(MAP_ID) && I.grantPass({ odo: 400 }, 'tutorial') && !I.grantPass({ odo: 0 }, 'tutorial')
    && !I.grantPass({ pass: false, odo: 900 }, 'tutorial') && I.grantPass({ pass: false }, 'paradise'), 'the rail pass');
  if (MAP_ID === 'tutorial') {   // the starting island's story ends in the rail pass and a ride to the station
    const { STORY } = await import('./src/story.js'), st = { pass: false }, pass = STORY.find(q => q.id === 'pass');
    pass?.then(st);
    expect(st.pass && STORY.at(-1).id === 'station' && STORY.at(-1).where().x != null, 'the starting island story does not give the rail pass');
    console.log(`Starting island story: ${STORY.map(q => q.id).join(', ')}`);
    // The first morning waits for a light, then the day goes round; a light is always there to buy with what the story has paid by then.
    const bare = { build: { light: 'none', headlamp: 'none' }, clock: 6.5 };
    for (let c = 0; c < 100; c++) bare.clock = I.clockOn(bare, MAP_ID, bare.clock + 0.1);
    const lit = I.clockOn({ ...bare, build: { ...bare.build, headlamp: 'petzl-tikka' } }, MAP_ID, bare.clock + 0.1), dark = I.clockOn({ ...bare, clock: 23.95 }, MAP_ID, 24.05);
    expect(bare.clock === I.MORNING && lit > I.MORNING && dark < 1 && I.clockOn(bare, 'fourwinds', 9) === 9, 'the first morning on the starting island does not wait for a light, or never ends');
    const { lightRack } = await import('./src/economy.js'), { LESSONS } = await import('./src/story.js'), cost = [0, 1, 2].map(n => Math.min(...lightRack(0, { odo: n * 4000, bought: [], owned: {} }).map(o => o.price)));
    const purse = [...LESSONS, ...STORY.slice(0, STORY.findIndex(q => q.id === 'light'))].reduce((n, q) => n + (q.pay ?? 0), 0);
    console.log(`The first light: ${cost.join(', ')} caps at the co-op, with ${purse} paid by then`);
    expect(Math.max(...cost) <= purse && STORY.findIndex(q => q.id === 'light') === 4, 'a new rider can not buy the first light');
    // Its side quests: each opens once the story has got past the step it waits on, and each is done by doing its thing.
    const S2 = await import('./src/story.js'), sv = { learn: 99, free: false, caps: 0, kits: 0, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])),
      jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, tricks: 0, litter: [], done: { [MAP_ID]: {} },
      story: { step: STORY.length, id: '#done', base: {}, said: STORY.length } };
    const bump = (id, n = 1) => { const d = sv.done[MAP_ID][id] ??= { n: 0 }; d.n += n; };
    const makeSide = { tricks: () => bump('tricks', 5), modern: () => { const l = PARTS.light.find(q => q.year >= 2005); sv.build.light = l.id; sv.owned.light[l.id] = 1; }, dominoes: () => bump('dominoes'),
      minigolf: () => bump('minigolf'), discgolf: () => bump('discgolf'), range: () => bump('shooting'), biathlon: () => bump('biathlon'), pump: () => bump('sprint:Pump track lap'),
      plate: () => sv.plates.push(0), kendama: () => bump('kendama'), canoe: () => bump('boat', 200), litter: () => sv.litter.push(1, 2, 3, 4, 5), birds: () => bump('birds'),
      photo: () => bump('photo'), fish: () => bump('fishing'), trail: () => bump('trailwork'), camp: () => bump('camp'), school: () => S2.bench(sv) };
    const sideSaid = [], sideDone = [];
    for (let k = 0; k < 4000 && sideDone.length < S2.SIDE.length; k++) {
      for (const e of S2.tick(sv, { x: 0, z: 0 }, { km: 0, climb: 0 })) { if (e.kind === 'say' && e.chapter === 'Side quest') sideSaid.push(e.goal); if (e.kind === 'side') sideDone.push(e.goal); }
      for (const m of S2.sideQuests(sv)) makeSide[m.id.slice(5)]?.();
    }
    console.log(`Starting island side quests: ${S2.SIDE.length} (${S2.SIDE.map(q => q.id).join(', ')}), ${sideSaid.length} said, ${sideDone.length} done, paying ${sv.caps} caps`);
    expect(S2.SIDE.length >= 12 && sideSaid.length === S2.SIDE.length && sideDone.length === S2.SIDE.length && S2.SIDE.every(q => makeSide[q.id]), 'the starting island side quests can not all be done');
    // Dana's bench (lessons.js): each question has one right answer by the game's own rules and a reason for each wrong one; each job is
    // done by doing it, in the older story and on the work orders; none opens by itself.
    const L = await import('./src/lessons.js'), D = await import('./src/stand.js'), Bk = await import('./src/breakdowns.js');
    for (const l of L.LESSONS.filter(q => q.q)) { const a = L.answers(l); expect(a.length === 3 && a.filter(q => q.right).length === 1 && a.every(q => q.right || q.no.length > 5), `Dana's bench: ${l.id}: ${a.map(q => `${q.label}: ${q.no || 'goes on'}`).join('; ')}`); }
    for (const orders of [false, true, 'new']) {   // new: the first ride's lessons still going
      const Rp = await import('./src/repairs.js'), s = { ...structuredClone(sv), side: undefined, caps: 0, kits: 0, odo: 5000, settings: {}, toolkit: undefined, lubed: 500, build: normalise(STOCK), bin: {}, ...(orders ? { story: undefined, work: { on: true, met: true, done: ['shed'], part: {}, said: null, end: 0 } } : {}), ...(orders === 'new' ? { learn: 0 } : {}) };
      const go = () => S2.tick(s, { x: 0, z: 0 }, { km: 0, climb: 0 }), said = [], isDone = id => s.side.done.includes(id);
      if (orders) expect(Rp.on(s), 'Dana\'s bench was not tried on the work orders');
      const doIt = { 'school-air': () => { s.build.fit = { ...s.build.fit, psi: -4 }; go(); expect(!isDone('school-air'), 'air learnt without riding on it'); s.odo += 100; }, 'school-oil': () => { s.lube--; s.lubed = 6000; },
        'school-flat': () => { expect(s.trouble?.kind === 'flat', 'no flat to fix'); Bk.fix(s, 'tube'); },
        'school-apart': () => { for (const q of ['pedals', 'saddle', 'grips']) { D.unfit(s, q); S2.watchBench(s); } expect(D.offOf(s).length >= 3 && !isDone('school-apart'), 'taken apart is not put together'); for (const q of ['pedals', 'saddle', 'grips']) D.fit(s, q, STOCK[q]); } };
      for (let k = 0; k < 600; k++) go();
      expect(!Object.keys(s.side.on).some(id => /^school-/.test(id)), 'a lesson opened by itself');
      for (const l of S2.bench(s)) {
        expect(!l.no && l.learn && l.name && !/undefined/.test(JSON.stringify(l)), `Dana's bench: ${l.id} can't be started: ${l.no}`);
        if (l.q) { said.push(...S2.answered(s, l.id)); expect(!S2.answered(s, l.id).length, 'paid twice'); }
        else { S2.startJob(s, l.id, true, false); go(); expect(!isDone(l.id) && S2.sideQuests(s).some(m => m.id === `side:${l.id}`), `${l.id} is done before it is begun, or no mission`); doIt[l.id](); said.push(...go()); }
        expect(isDone(l.id), `Dana's bench: ${l.id} can't be done`);
      }
      expect(said.filter(e => /That’s the lot/.test(e.goal)).length === 1, 'nothing said for learning it all');
      const shut = S2.bench({ ...s, side: undefined, free: true });
      expect(shut.filter(l => l.no).length === 2, 'what can not be learnt in free build');
    }
    console.log(`Dana's bench: ${L.LESSONS.length} lessons (${L.LESSONS.map(l => l.id.slice(7)).join(', ')}), all done both ways`);
    // Fishing left the story for a side quest (2026-12-21). A save on one of its two steps goes on to the parcel, which can still be
    // done; one past them, or at the end, keeps its step and is not asked to fish again; one before them still gets the side quest.
    const older = (id, step) => { const s = { ...structuredClone(sv), jobsDone: ['old'], side: undefined, story: { step, id, base: {}, said: step } }, said = S2.tick(s, { x: 0, z: 0 }, { km: 0, climb: 0 }); return { s, said, at: S2.current(s)?.id ?? null, skip: !!s.side?.done.includes('fish') }; };
    const k = STORY.findIndex(q => q.id === 'parcels'), onWalt = older('walt', k), onFish = older('fish', k + 1), after = older('hang', k + 4), over = older('#done', STORY.length + 2), before = older('cat', STORY.findIndex(q => q.id === 'cat'));
    const told = onWalt.said.some(e => e.kind === 'say' && e.goal === STORY[k].goal);
    onFish.s.jobsDone.push('new'); S2.tick(onFish.s, { x: 0, z: 0 }, { km: 0, climb: 0 });
    const on = S2.current(onFish.s)?.id;
    console.log(`  a save from when the story had fishing in it: on Walt goes to ${onWalt.at}, on the fish ${onFish.at} then ${on}, past them stays on ${after.at}, finished stays ${over.at ?? 'finished'}`);
    expect(!STORY.some(q => q.id === 'walt' || q.id === 'fish') && onWalt.at === 'parcels' && told && !onWalt.skip && onFish.at === 'parcels' && on === STORY[k + 1].id
      && after.at === 'hang' && after.skip && over.at === null && over.skip && before.at === 'cat' && !before.skip, 'a save from when the island story had fishing in it is stuck, sent back, or asked to fish again');
  }
  console.log(`\nIslands: ${out.map(d => `${d.by} to ${MAPS[d.id].name}`).join(', ')}`);
}

// Late trails (world.layLateTrails, laid before the benching once everything was placed, so nothing placed moved): the way down
// from the Kasumi Chair, which had only the gravel road. Each is dry dirt with nothing standing on it, clear of lift towers, joins
// a path (or a lift's top) at both ends, never climbs much on the way down (the west's winding ones, `newer`, may roll), is no steeper than 22% over any 12 m, and is ridden down and back up on
// the physics at 29 km/h asked for, within 3.5 m of its line, with no crash.
{
  const { createBike: mk, stepBike: go } = await import('./src/physics.js'), rows = [];
  // And the ways out of a station yard (world.js YARDS): the same, each cut to its own even grade. The yard itself is level and clear.
  for (const h of world.LOOP) if (h.end) {
    const y = []; for (let a = 0; a < 6.28; a += 0.4) for (const r of [1.5, 3.5]) { const x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; y.push(height(x, z)); expect(!blocked(x, z), `${h.name}: something stands in its square`); }
    expect(Math.max(...y) - Math.min(...y) < 0.35 && Math.abs(h.deck - y[0]) < 0.35, `${h.name}: its square is not level with the station (${Math.min(...y).toFixed(1)} to ${Math.max(...y).toFixed(1)} m, the deck ${h.deck})`);
    expect(world.nearestPath(...h.signs.at)[0] - world.nearestPath(...h.signs.at)[1].half > 1, `${h.name}: its signpost stands on a path`);
  }
  for (const p of [...world.LATE, ...world.YARD_WAYS]) {
    const L = []; for (let i = 0; i < p.pts.length; i += p.grade ? 6 : 2) L.push([p.pts[i], p.pts[i + 1]]);   // a way's line is a point a metre: every third
    let len = 0, up = 0, worst = 0, ok = true;
    for (let i = 1; i < L.length; i++) {
      const [ax, az] = L[i - 1], [x, z] = L[i]; len += Math.hypot(x - ax, z - az); up += Math.max(0, height(x, z) - height(ax, az));
      if (i >= 4) worst = Math.max(worst, Math.abs(height(x, z) - height(...L[i - 4])) / Math.hypot(x - L[i - 4][0], z - L[i - 4][1]));
      ok &&= !blocked(x, z) && surfaceAt(x, z) !== 'water' && !world.LIFTS.some(l => l.towers.some(t => Math.hypot(t.x - x, t.z - z) < 3));
    }
    const drop = height(...L[0]) - height(...L.at(-1)), joins = [L[0], L.at(-1)].every(e => PATHS.some(q => q !== p && world.nearestPath(e[0], e[1], o => o === q)[0] < q.half + 3) || p.newer && world.LIFTS.some(l => l.stops.some(s => Math.hypot(s.x - e[0], s.z - e[1]) < 16)));   // (or it begins where a lift sets you down)
    expect(ok && joins && (p.newer || up < 8) && worst < 0.22 && PATHS.includes(p) && world.trailInfo(p.name)?.length > (p.grade ? 30 : 100), `${p.name}: ${ok ? '' : 'wet, blocked or on a tower, '}${joins ? '' : 'an end joins nothing, '}${up.toFixed(1)} m of climbing on the way down, ${Math.round(worst * 100)}% at its steepest`);
    const times = [];
    for (const dir of [1, -1]) {
      const P = dir > 0 ? L : L.slice().reverse(), hd = Math.atan2(P[2][0] - P[0][0], P[2][1] - P[0][1]), b = mk(P[0][0], P[0][1], hd, world);
      b.vx = Math.sin(hd) * 3; b.vz = Math.cos(hd) * 3;
      let at = 0, t = 0, off = 0, crash = null;
      while (at < P.length - 3 && t < 600) {
        let best = Infinity, k = at;
        for (let d = 0; d < 12 && at + d < P.length; d++) { const e = Math.hypot(P[at + d][0] - b.x, P[at + d][1] - b.z); if (e < best) { best = e; k = at + d; } }
        at = k; off = Math.max(off, best);
        const a = P[Math.min(P.length - 1, at + 2)], err = Math.atan2(Math.sin(Math.atan2(a[0] - b.x, a[1] - b.z) - b.heading), Math.cos(Math.atan2(a[0] - b.x, a[1] - b.z) - b.heading)), v = Math.hypot(b.vx, b.vz);
        go(b, { pedal: v < 8 ? 1 : 0, brake: v > 9 ? 0.6 : 0, frontBrake: v > 9 ? 0.5 : 0, steer: Math.max(-1, Math.min(1, -err * 2.5)) }, 1 / 60, world);
        crash ||= b.crash; t += 1 / 60;
      }
      expect(at >= P.length - 3 && !crash && off < 3.5, `${p.name} ${dir > 0 ? 'down' : 'up'}: ${at >= P.length - 3 ? '' : `stopped ${Math.round(at * 3)} m along, `}${crash || ''} ${off.toFixed(1)} m off its line`);
      times.push(t);
    }
    rows.push(`${p.name} ${Math.round(len)} m, ${Math.round(drop)} m down (${Math.round(worst * 100)}% at its steepest, ${up.toFixed(1)} m of climbing; down in ${times[0].toFixed(0)} s, up in ${times[1].toFixed(0)} s)`);
  }
  expect(MAP_ID !== 'fourwinds' || world.LATE.some(p => p.name === 'Tanuki Trail' && height(p.pts[0], p.pts[1]) - height(p.pts.at(-2), p.pts.at(-1)) > 60), 'Four Winds: no trail down from the Kasumi Chair');
  if (rows.length) console.log(`\nLate trails: ${rows.join('; ')}`);
}

// Footbridges and links (world.layFootbridges, last of all so nothing placed moved): where a made-up map's trail stopped at a
// stream and began again on the far bank, a footbridge now carries it over; a trail that joined nothing has a link. Each bridge is
// ridden across both ways on the physics from a roll, dry all the way, its deck no steeper than 30% and clear of the water, with
// dirt (not water) underfoot and nothing standing on it; each link is dry trail from end to end.
{
  const bridges = world.layFootbridges(), rows = [];
  for (const br of world.BRIDGES) if (br.style !== 'foot') {
    const sx = Math.sin(br.heading), cz = Math.cos(br.heading);
    // And ridden through both ways at 30 and 45 km/h it stays on the deck (Finn, 2026-12-22: "getting thrown in the air off the
    // covered bridges, just going through them": 13 cm of step at the end sent it 2 m up).
    for (const dir of [1, -1]) for (const v of [30, 45]) {
      const from = dir > 0 ? br.a : br.b, over = createBike(from[0] - sx * dir * 0.6, from[1] - cz * dir * 0.6, br.heading + (dir > 0 ? 0 : Math.PI), world);
      over.vx = sx * dir * v / 3.6; over.vz = cz * dir * v / 3.6;
      let up = 0;
      run(over, { pedal: 0, brake: 0, steer: 0 }, (br.len - 1) / (v / 3.6), world, () => { up = Math.max(up, over.y - height(over.x, over.z)); });
      expect(up < 0.5, `${br.name} at ${v} km/h throws the bike ${up.toFixed(2)} m up`);
    }
  }
  for (const br of bridges) {
    const at = u => [br.a[0] + (br.b[0] - br.a[0]) * u / br.len, br.a[1] + (br.b[1] - br.a[1]) * u / br.len], grade = Math.abs(br.yb - br.ya) / br.len;
    let dry = true, clear = true, over = Infinity;
    for (let u = 0.5; u < br.len; u += 0.5) { const [x, z] = at(u); dry &&= surfaceAt(x, z) !== 'water'; clear &&= !blocked(x, z); if (u > br.wet[0] + 0.6 && u < br.wet[1] - 0.6) over = Math.min(over, height(x, z) - height(x, z, false) - 0.6); }
    expect(dry && clear && grade <= 0.3 && over > 0, `footbridge on ${br.trail} at ${br.a.map(Math.round)}: ${dry ? '' : 'water on the deck, '}${clear ? '' : 'something stands on it, '}${Math.round(grade * 100)}% deck, ${over.toFixed(1)} m over the water`);
    for (const dir of [1, -1]) {
      const from = at(dir > 0 ? 0.3 : br.len - 0.3), to = at(dir > 0 ? br.len : 0), heading = dir > 0 ? br.heading : br.heading + Math.PI;
      const b = createBike(from[0], from[1], heading, world);
      b.vx = Math.sin(heading) * 4; b.vz = Math.cos(heading) * 4;
      let t = 0, wet = false;
      for (; t < br.len / 2 + 6 && Math.hypot(b.x - to[0], b.z - to[1]) > 1.5; t += 1 / 60) { stepBike(b, { pedal: 0.6, brake: 0, steer: 0 }, 1 / 60, world); wet ||= b.surface === 'water'; }
      expect(Math.hypot(b.x - to[0], b.z - to[1]) <= 1.5 && !wet && !b.crash, `footbridge on ${br.trail} at ${br.a.map(Math.round)}: not ridden across ${dir > 0 ? 'a to b' : 'b to a'} (${wet ? 'in the water' : b.crash || `${Math.hypot(b.x - to[0], b.z - to[1]).toFixed(1)} m short`})`);
    }
    rows.push(`${br.trail} over ${br.over || 'a brook'} (${br.len.toFixed(0)} m)`);
  }
  for (const l of world.LINKS) {
    let dry = true;
    for (let u = 0; u <= l.len; u += 0.5) dry &&= surfaceAt(l.a[0] + (l.b[0] - l.a[0]) * u / l.len, l.a[1] + (l.b[1] - l.a[1]) * u / l.len) !== 'water';
    expect(dry && l.len <= 60, `link from ${l.trail} at ${l.a.map(Math.round)}: ${dry ? '' : 'wet, '}${l.len.toFixed(0)} m`);
  }
  expect(MAP_ID !== 'fourwinds' || (bridges.length >= 10 && world.LINKS.some(l => l.trail === 'Lily Pond Loop')), `Four Winds: ${bridges.length} footbridges, Lily Pond Loop ${world.LINKS.some(l => l.trail === 'Lily Pond Loop') ? 'joined' : 'still joins nothing'}`);
  console.log(`\nFootbridges: ${rows.join('; ') || 'none'}. Links: ${world.LINKS.map(l => `${l.trail} to ${l.to || 'a path'} (${l.len.toFixed(0)} m)`).join('; ') || 'none'}`);
}

// Level ground under things (Finn, 2026-12-21: "some things are just not in, you know, flat places"): a lift station's easing
// leaves the buildings, halts and launches near it on their own ground (within 0.3 m across each, as before the lifts); a disc
// golf tee, a basket or a sight left on a slope stands on a small level stand (world.levelStands, as main.js calls it), which
// touches no path's tread; and four sights in five now stand on ground no steeper than one in four. One beside a trail has a
// stand that stops short of the tread, and a tee by the last hole's basket shares the ground between with it: the height along
// every tread near a stand, centre and both edges, is to the millimetre what it was.
{
  const V = await import('./src/venues.js');
  const treadNear = list => { const hs = []; for (const p of PATHS) for (let i = 0; i < p.pts.length - 2; i += 2) { const ax = p.pts[i], az = p.pts[i + 1], bx = p.pts[i + 2], bz = p.pts[i + 3], l = Math.hypot(bx - ax, bz - az) || 1; if (!list.some(([x, z]) => Math.abs(x - ax) < 16 && Math.abs(z - az) < 16)) continue; const h = world.halfAt(p, i); for (let u = 0; u < l; u += 0.5) for (const o of [-h - 0.5, -h, 0, h, h + 0.5]) hs.push(world.height(ax + (bx - ax) * u / l - (bz - az) / l * o, az + (bz - az) * u / l + (bx - ax) / l * o)); } return hs; };
  const things = [...V.COURSES.flatMap(c => c.holes.flatMap(h => [h.tee, h.basket])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z])], treadWas = treadNear(things);
  const stands = world.levelStands([...V.COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.2], [...h.basket, 1.6]])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2])]);
  // A yard with no station house (Hoodoo Halt, `shelter`): level and clear to the edge of the square, and the gravel leads out to a trail, easy all the way.
  for (const h of world.LOOP) if (h.shelter) {
    const y = [], out = h.square.slice(1);
    for (let a = 0; a < 6.28; a += 0.4) for (const r of [1.5, 3.5]) { const x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; y.push(height(x, z)); expect(!blocked(x, z) && surfaceAt(x, z) === 'gravel', `${h.name}: its yard is blocked, or not gravel`); }
    expect(Math.max(...y) - Math.min(...y) < 0.35, `${h.name}: its yard is not level`);
    for (let i = 1; i < out.length; i++) { const [[ax, az], [x, z]] = [out[i - 1], out[i]]; expect(!blocked(x, z) && Math.abs(height(x, z) - height(ax, az)) / Math.hypot(x - ax, z - az) < 0.12, `${h.name}: the way out of its yard is blocked or steep`); }
    expect(PATHS.some(p => world.nearestPath(out.at(-1)[0], out.at(-1)[1], q => q === p)[0] < p.half + out.at(-1)[2] + 3.5), `${h.name}: its yard joins no trail`);
    expect(world.nearestPath(...h.signs.at)[0] - world.nearestPath(...h.signs.at)[1].half > 1, `${h.name}: its signpost stands on a path`);
  }
  const tilt = (x, z, r) => { const hs = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]].map(([a, b]) => world.height(x + a, z + b)); return Math.max(...hs) - Math.min(...hs); };
  const lone = s => !s[4] && !stands.some(o => o !== s && Math.hypot(o[0] - s[0], o[1] - s[1]) < o[2] + s[2] + 7);
  for (const s of stands) if (lone(s)) expect(tilt(s[0], s[1], s[2] * 0.95) < 0.05, `the stand at ${Math.round(s[0])}, ${Math.round(s[1])} is not level`);
  else if (!s[4]) expect(tilt(s[0], s[1], 0.4) < 0.05, `the stand at ${Math.round(s[0])}, ${Math.round(s[1])} is not level at its middle`);
  const treadNow = treadNear(things);
  let moved = 0; for (let i = 0; i < treadWas.length; i++) moved = Math.max(moved, Math.abs(treadNow[i] - treadWas[i]));
  expect(treadNow.length === treadWas.length && moved < 0.001, `level stands moved a trail's tread by ${moved.toFixed(3)} m`);
  const off = world.SIGHTS.filter(s => !s.on && !s.afloat), flat = off.filter(s => tilt(s.x, s.z, 1.5) < 0.75).length;
  expect(!off.length || flat >= off.length * 0.8, `only ${flat} of ${off.length} sights stand on fairly level ground`);
  let worst = 0, which = '';
  for (const b of world.BUILDINGS) if (world.LIFTS.some(l => [l.from, l.to, l.mid].filter(Boolean).some(p => Math.hypot(p[0] - b.x, p[1] - b.z) < 45))) { const t = tilt(b.x, b.z, Math.min(b.w, b.d) / 2); if (t > worst) { worst = t; which = b.name || `the building at ${Math.round(b.x)}, ${Math.round(b.z)}`; } }
  expect(worst < 0.9, `${which} by a lift station stands on ground that falls ${worst.toFixed(1)} m across it`);
  console.log(`Level stands: ${stands.length} (${stands.filter(s => s[4]).length} beside a trail, stopping short of ${treadWas.length} points of tread that did not move); ${flat} of ${off.length} sights on fairly level ground; buildings by lift stations fall at most ${worst.toFixed(1)} m across`);
}

// The Loop Line's railway (railway.js; Finn, 2026-12-21: "trains all going into the center ... stops here and there"): laid last,
// as main.js lays it, from Hollis Central over the town's station out to each halt. Its profile keeps a line's ruling grade (8% for
// a train, up to 48% for a rack railway), clears every roof by 3.5 m and the ground by 6 m on its viaducts, crosses a trail only
// over it or under it in a tunnel, and keeps off the water but on a viaduct; the piers stand off the trails and are solid; nothing
// found lies under a low stretch; and the ride from any stop to any other has its legs.
{
  const { STATION } = await import('./src/venues.js'), { layRail, legs } = await import('./src/railway.js');
  const R = layRail(STATION);
  expect(R.lines.length === world.LOOP.length, `the railway reaches ${R.lines.length} of ${world.LOOP.length} halts`);
  const roof = (x, z) => world.BUILDINGS.filter(b => Math.abs(b.x - x) < b.w / 2 + 1 && Math.abs(b.z - z) < b.d / 2 + 1).reduce((t, b) => Math.max(t, world.height(b.x, b.z) + (b.h || 5)), -Infinity);
  const things = [...world.STASHES, ...world.SIGHTS, ...world.DROP_SPOTS];
  for (const l of R.lines) {
    const step = l.len / (l.pts.length - 1);
    for (let k = 0; k < l.pts.length; k++) {
      const p = l.pts[k], at = `${l.name} ${Math.round(p.s)} m out`;
      if (k) expect(Math.abs(p.y - l.pts[k - 1].y) / step <= (l.rack ? 0.481 : 0.0801), `${at} is steeper than its ruling grade`);
      expect(p.y >= roof(p.x, p.z) + 3, `${at} goes through a roof`);
      const [d, path] = world.nearestPath(p.x, p.z);
      if (path && d - path.half < 2) expect(p.c >= 5 || p.c <= -4.5, `${at} crosses ${path.name || 'a path'} ${p.c.toFixed(1)} m over it`);
      if (world.surfaceAt(p.x, p.z) === 'water') expect(p.c >= 6, `${at} is under the water`);
      if (p.kind === 'low') for (const t of things) expect(Math.hypot(t.x - p.x, t.z - p.z) > 4, `${at} runs low over something found`);
    }
    for (const q of l.piers) {
      const [d, path] = world.nearestPath(q.x, q.z);
      expect(!path || d - path.half > 1.3, `a pier of the ${l.name} stands on ${path?.name || 'a path'}`);
      if (world.surfaceAt(q.x, q.z) !== 'water') expect(world.blocked(q.x, q.z, 0), `a pier of the ${l.name} is not solid`);
    }
    expect(legs(-1, l.i).length === 1 && R.lines.every(o => o === l || legs(o.i, l.i).length === 2), `no ride to ${l.halt}`);
  }
  // Where a lift's cable crosses a line, how far apart the two are (looks only: reported, not a failure).
  const near = [];
  for (const lift of world.LIFTS) for (const l of R.lines) {
    const [ax, az] = lift.from, [bx, bz] = lift.to, ex = l.pts[l.pts.length - 1];
    const den = (bx - ax) * (ex.z - R.hub.z) - (bz - az) * (ex.x - R.hub.x); if (!den) continue;
    const t = ((R.hub.x - ax) * (ex.z - R.hub.z) - (R.hub.z - az) * (ex.x - R.hub.x)) / den, u = ((R.hub.x - ax) * (bz - az) - (R.hub.z - az) * (bx - ax)) / den;
    if (t > 0 && t < 1 && u > 0 && u < 1) near.push(`${lift.name} over the ${l.name}`);
  }
  if (R.lines.length) console.log(`The railway: ${R.lines.map(l => `${l.name} to ${l.halt}, ${Math.round(l.len)} m, ${l.rack ? 'rack ' : ''}${(l.grade * 100).toFixed(0)}% at most, ${l.pts.filter(p => p.kind === 'tun').length * Math.round(step0(l))} m in tunnel, ${l.piers.length} piers up to ${Math.round(Math.max(0, ...l.piers.map(p => p.y - p.g)))} m`).join('; ')}${near.length ? `; lift lines crossing: ${near.join(', ')}` : ''}`);
  else console.log('The railway: none (no Loop Line here)');
  function step0(l) { return l.len / (l.pts.length - 1); }
}

// Inns and motels (motels.js; Finn, 2026-12-21: "little like motels ... sleep through the night for ... some caps, and it also like
// washes you off"): put up last of all, so nothing found, no tread of a trail and no herd moves. An inn by every town and motels
// out along the roads (none but the inn on the little starting island), each on level ground off the paths and out of the water,
// with a clear way from its door to the lot; a room rests you in full and leaves you clean.
{
  const { layMotels, motelAt, ROOM_PRICE } = await import('./src/motels.js'), { findHerds, herdsKeepOff } = await import('./src/herds.js'), { biomeAt } = await import('./src/biomes.js'), { CAMPSITES, sleepRoom, RESTED } = await import('./src/camp.js');
  const off = herdsKeepOff(await import('./src/venues.js'), CAMPSITES), herds = findHerds(world, biomeAt, off);   // as the game does
  const tread = () => world.PATHS.flatMap(p => Array.from({ length: p.pts.length / 2 }, (_, i) => world.height(p.pts[i * 2], p.pts[i * 2 + 1])));
  const things = [...world.STASHES, ...world.CAPS, ...world.SIGHTS, ...world.PLATES, ...world.DROP_SPOTS, ...world.WEEDS].map(t => [t.x ?? t[0], t.z ?? t[1]]).filter(t => isFinite(t[0]));
  const was = tread(), stood = things.map(t => world.height(...t)), M = layMotels(herds);
  expect(tread().every((y, i) => Math.abs(y - was[i]) < 1e-6), 'a motel moved a trail');
  expect(things.every((t, i) => Math.abs(world.height(...t) - stood[i]) < 0.05), 'a motel moved the ground under something to find');
  expect(JSON.stringify(findHerds(world, biomeAt, off)) === JSON.stringify(herds), 'a motel moved a herd');
  expect(M.filter(m => m.kind === 'inn').length === 1, 'no inn by the town');
  expect(M.length >= (MAP_ID === 'tutorial' ? 1 : SMALL ? 3 : 4), `only ${M.length} places to stay`);
  for (const m of M) {
    const lot = [];
    for (let v = 0.8; v <= m.lot; v += 0.9) for (let u = -m.w / 2 + 0.5; u < m.w / 2; u += 1) lot.push(m.at(u, v));
    const hs = lot.map(p => world.height(...p));
    expect(Math.max(...hs) - Math.min(...hs) < 0.35, `${m.name}'s lot falls ${(Math.max(...hs) - Math.min(...hs)).toFixed(2)} m`);
    expect(lot.every(p => world.surfaceAt(...p) !== 'water' && !world.blocked(...p, 0)), `something stands in ${m.name}'s lot`);
    expect(world.blocked(m.box.x, m.box.z, 0) && motelAt(m.x, m.z) === m && m.price === ROOM_PRICE[m.kind], `${m.name} is not there to walk up to`);
    expect(things.every(t => Math.abs(t[0] - m.box.x) > m.box.w / 2 + 0.3 || Math.abs(t[1] - m.box.z) > m.box.d / 2 + 0.3), `${m.name} stands on something to find`);
  }
  const s = { dirt: 0.8, buzz: 60, steady: 60, lungs: 0.4 };
  sleepRoom(s);
  expect(s.dirt === 0 && s.rested === RESTED && s.buzz === 0, 'a night in a room leaves you tired or muddy');
  console.log(`Places to stay: ${M.map(m => `${m.name} (${m.price} caps)`).join(', ')}`);
}

// The disc shop and the shooting club (clubs.js), laid last of all: every map but the starting island has both. Level ground clear of
// paths and water, nothing of the map's under them, nothing in the lanes; with every rifle the scope's mark dead on a plate rings it,
// with every bow each butt, with everything you can own each pop-up; and at every skeet station a clay led right breaks, one aimed at dead on
// mostly doesn't (the lead is real), whichever shotgun.
{
  const C = await import('./src/clubs.js'), { findHerds, herdsKeepOff } = await import('./src/herds.js'), { biomeAt } = await import('./src/biomes.js'), { CAMPSITES } = await import('./src/camp.js');
  const { SLINGS, RIFLES, SHOTGUNS } = await import('./src/gear.js'), { launch, step, sightIn, holdover, passBy } = await import('./src/throws.js'), venues = await import('./src/venues.js');
  const built = world.BUILDINGS.length, trees = world.TREES.length, herds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES)), t0 = performance.now();
  const { disc, shop, long, near, skeet } = C.layClubs(herds), ms = performance.now() - t0;
  if (MAP_ID === 'tutorial') expect(!disc && !shop, 'the starting island has a club');
  else if (!expect2(disc && shop && long && near && skeet, 'no room found for the disc shop or the shooting club')) {
    expect(world.BUILDINGS.length === built + 2, 'the two shops are not in BUILDINGS');
    const off = (x, z) => { const [d, p] = world.nearestPath(x, z); return d - p.half; };
    for (const s of [disc, shop]) {
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [s.box.x + i * s.box.w / 2, s.box.z + j * s.box.d / 2]), ys = c.map(q => world.height(...q));
      expect(Math.max(...ys) - Math.min(...ys) < 1 && c.every(q => off(...q) > 2 && world.surfaceAt(...q) !== 'water'), `${s.name} is on a slope, a path or water`);
      expect(!world.blocked(s.x, s.z) && off(s.x, s.z) < 16, `${s.name}'s door can't be reached`);
    }
    // Things to find keep clear of the shops, the mats and the skeet field.
    const spots = [[disc.box.x, disc.box.z, 5], [shop.box.x, shop.box.z, 5], [...long.mat, 2], [...near.mat, 2], ...skeet.stations.map(s => [...s, 2])];
    for (const o of [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.DROP_SPOTS, ...world.WEEDS, ...world.MAILBOXES]) {
      const [x, z] = Array.isArray(o) ? o : [o.x, o.z];
      expect(!spots.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2]), `something to find lies in the way of a club at ${x.toFixed(0)}, ${z.toFixed(0)}`);
    }
    for (const [x, z] of [long.mat, near.mat, ...skeet.stations]) expect(!world.blocked(x, z) && world.surfaceAt(x, z) !== 'water', 'a place to shoot from is in something');
    // A shot from the mat, aimed with the mark for the distance: how near its middle it goes.
    const shoot = (mat, g, zero, o) => {
      const ey = world.height(...mat) + C.EYE, flat = Math.hypot(o.x - mat[0], o.z - mat[1]), up = Math.atan2(o.y - ey, flat) + (o.dist === zero ? 0 : holdover(g, zero, o.dist));
      const s = launch('stone', mat[0], ey, mat[1], Math.atan2(o.x - mat[0], o.z - mat[1]), sightIn(up, g, zero), 1, g);
      let best = 9;
      for (let k = 0; k < 9000 && !s.done; k++) { const a = [s.x, s.y, s.z]; step(s, 0.4 / Math.hypot(s.vx, s.vy, s.vz), world); best = Math.min(best, passBy(a, [s.x, s.y, s.z], [o.x, o.y, o.z])); }
      return best;
    };
    const missed = [];
    for (const [id, g] of Object.entries(RIFLES)) for (const o of long.gongs) if (shoot(long.mat, g, g.zero, o) > o.r * 0.6) missed.push(`${id} at the ${o.dist} m plate`);
    for (const [id, g] of Object.entries(SLINGS)) {
      if (g.type === 'bow') for (const o of near.butts) if (shoot(near.mat, g, 18, o) > C.BUTT[o.dist] * 0.3) missed.push(`${id} at the ${o.dist} m butt`);
      for (const o of near.pops) if (shoot(near.mat, g, 15, o) > C.POP_R[0] * 0.8) missed.push(`${id} at the ${o.dist} m pop-up`);
    }
    expect(!missed.length, `the club's sights are off: ${missed.join(', ')}`);
    expect(long.gongs.length >= 5 && long.gongs.at(-1).dist >= 190, `the long range is short (${long.gongs.map(g => g.dist).join(', ')} m)`);
    expect([12, 25].every(n => C.ROUNDS[n].reduce((s, [, o]) => s + o.length, 0) === n), 'a skeet round has the wrong number of clays');
    // Skeet: called, tracked for a while, then shot at where the clay will be when the shot gets there, or at where it is.
    const clay = (st, house, gun, wait, lead) => {
      const [x, z] = skeet.stations[st - 1], c = C.throwClay(house, 0, skeet), e = [x, world.height(x, z) + C.EYE, z];
      for (let t = 0; t < wait; t += 1 / 60) C.stepSkeet([c], [], gun, 1 / 60);
      let p = C.clayAt(c);
      for (let k = 0; k < 4 && lead; k++) { const d = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]), t = (Math.exp(0.012 * d) - 1) / (0.012 * 365); p = C.clayAt({ ...c, s: c.s + 20 * t }); }
      const s = C.shell(x, z, Math.atan2(p[0] - e[0], p[2] - e[2]), Math.atan2(p[1] - e[1], Math.hypot(p[0] - e[0], p[2] - e[2])));
      for (let k = 0; k < 60 && !s.done; k++) C.stepSkeet([c], [s], gun, 1 / 60);
      return c.out === 'hit';
    };
    const lost = [];
    let led = 0, dead = 0, all = 0;
    for (const gun of Object.values(SHOTGUNS)) for (let st = 1; st <= 8; st++) for (const h of 'HL') { const wait = st === 8 ? 0.35 : 0.75, ok = clay(st, h, gun, wait, true); all++; led += ok; if (!ok) lost.push(`${gun.name} ${st}${h}`); dead += clay(st, h, gun, wait, false); }
    expect(led === all, `skeet: ${all - led} of ${all} clays led right are missed (${lost.join(', ')})`);
    expect(dead < all * 0.6, `skeet: ${dead} of ${all} clays break with no lead`);
    console.log(`\nClubs (laid in ${ms.toFixed(0)} ms, ${trees - world.TREES.length} trees out of the lanes): ${disc.name} by ${disc.course || 'the first course'}; ${shop.name}, steel at ${long.gongs.map(g => g.dist).join(', ')} m, butts at 18, 30 and 45 m, ${near.pops.length} pop-ups; `
      + `skeet: ${led}/${all} led clays broken, ${dead}/${all} shot at dead on`);
  }
  // Your own shotgun at trail corners all over: a trap with open sky, whose clays, led right, break.
  {
    const spots = [], t1 = performance.now();
    for (const p of world.PATHS) for (let i = 0; i < p.pts.length - 1; i += 2) spots.push([p.pts[i], p.pts[i + 1]]);
    const some = [...Array(40)].map((_, i) => spots[Math.floor((i + 0.5) * spots.length / 40)]), gun = Object.values(SHOTGUNS)[0];
    let traps = 0, flown = 0, broke = 0, worst = 0;
    some.forEach(([x, z], i) => {
      const t = performance.now(), trap = C.setUpTrap(x, z, i);
      worst = Math.max(worst, performance.now() - t);
      if (!trap) return;
      traps++;
      for (const w of [-0.35, 0, 0.35]) {
        const c = C.fieldClay(trap, w, 4.6), e = [x, world.height(x, z) + C.EYE, z];
        for (let k = 0; k < 48; k++) C.stepSkeet([c], [], gun, 1 / 60);
        let p = C.clayAt(c);
        for (let k = 0; k < 4; k++) { const d = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); p = C.clayAt({ ...c, s: c.s + 20 * (Math.exp(0.012 * d) - 1) / (0.012 * 365) }); }
        const q = C.shell(x, z, Math.atan2(p[0] - e[0], p[2] - e[2]), Math.atan2(p[1] - e[1], Math.hypot(p[0] - e[0], p[2] - e[2])));
        for (let k = 0; k < 60 && !q.done; k++) C.stepSkeet([c], [q], gun, 1 / 60);
        flown++; broke += c.out === 'hit';
      }
    });
    console.log(`  your own shotgun at ${some.length} trail corners: room for clays at ${traps}, ${broke}/${flown} led clays broken; at most ${worst.toFixed(0)} ms to set up`);
    expect(traps >= 8, `too few places to shoot your own shotgun (${traps} of ${some.length})`);
    expect(broke >= flown * 0.98, `${flown - broke} of ${flown} clays off your own trap are missed when led right`);
  }
  // Scoring: ten rings, a plate by its distance and half when rung again, both kinds of trigger.
  expect(C.ringScore(0, 0.3) === 10 && C.ringScore(0.29, 0.3) === 1 && C.ringScore(0.31, 0.3) === 0 && C.plateScore(200) === 80 && C.plateScore(200, 1) === 40, 'the club keeps the wrong score');
  function expect2(ok, msg) { expect(ok, msg); return !ok; }
}

// The locals and the passport (localbook.js, locals.js; Finn, 2026-12-21: "a structure that sends you kind of like around the map").
// On every island but the first: everyone in the book is placed, by a trail, on clear dry ground, each lead has its place, and the
// hidden things are off the trails and out of everything's way; each area played through from the first hello to its stamp, by going
// where the star says; the back rooms open only for someone sent, and are stocked; the collections are real parts; a full page and
// a full book pay once. A save from before the passport carries on where it was.
{
  const L = await import('./src/locals.js'), { LOCALS, BACKROOMS, INK, inBack } = await import('./src/localbook.js'), E = await import('./src/economy.js');
  const { MAPS } = await import('./src/maps.js'), { ACTS } = await import('./src/awards.js'), { ROSTER } = await import('./src/riders.js'), { PEOPLE } = await import('./src/people.js');
  const S = await import('./src/story.js'), { RIDER } = await import('./src/saves.js');
  const book = LOCALS[MAP_ID] ?? [], all = L.locals(), off = (x, z) => { const [d, p] = world.nearestPath(x, z); return d - p.half; };
  const bad = [], open = (x, z) => !world.blocked(x, z) && world.surfaceAt(x, z) !== 'water';
  const lanes = (await import('./src/clubs.js')).clubGround();
  for (const [who, q] of all.flatMap(a => [[a.who, a], [`${a.who}'s board`, a.board], ...a.leads.map(l => [`${a.who}'s ${l.hide}`, l.curio])])) if (q && lanes.some(([x, z, r]) => Math.hypot(x - q.x, z - q.z) < r)) bad.push(`${who} is on the shooting club's ground`);
  if (MAP_ID !== 'tutorial' && !MAPS[MAP_ID].alone) expect(all.length === book.length && all.length >= 4, `only ${all.length} of ${book.length} locals have somewhere to stand`);
  const taken = new Set([...ROSTER, ...PEOPLE].map(p => p.name));
  for (const a of all) {
    if (!open(a.x, a.z) || off(a.x, a.z) < 0.9 || off(a.x, a.z) > 41) bad.push(`${a.who} stands badly`);
    if (taken.has(a.who)) bad.push(`there are two people called ${a.who}`);
    if (a.show && (!a.board || !open(a.board.x, a.board.z) || off(a.board.x, a.board.z) < 0.6)) bad.push(`${a.who}'s board stands badly`);
    if (a.show) for (const id of a.show.ids) if (!PARTS[a.show.slot].some(p => p.id === id)) bad.push(`${a.who}'s ${id} is no part`);
    if (a.leads.length !== 3) bad.push(`${a.who} has ${a.leads.length} leads`);
    for (const l of a.leads) {
      if (!l.spot && !(l.act && !l.at)) bad.push(`${a.who}: "${l.go}" is nowhere`);
      if (l.act && !ACTS.some(q => q.id === l.act)) bad.push(`${a.who}: no such thing to do as ${l.act}`);
      if (l.back && (l.spot?.shop === undefined || !BACKROOMS[l.back])) bad.push(`${a.who}: "${l.go}" has no back room`);
      if (l.curio && (!open(l.curio.x, l.curio.z) || off(l.curio.x, l.curio.z) < 8)) bad.push(`${a.who}: the ${l.hide} is not hidden well`);
    }
  }
  expect(!bad.length, bad.join('; '));
  // Played through: each area by doing what it says next, and nothing done from across the map.
  const s = { caps: 0 }, far = { x: world.HALF * 4, z: world.HALF * 4 };
  let leads = 0, warm = 0, rooms = 0;
  for (const a of all) {
    const was = s.caps;
    expect(L.tick(s, a.x + 20, a.z).some(e => e.kind === 'hello' && e.area === a) || s.areas?.[a.id]?.seen, `nobody says ${a.who} is near`);
    expect(!L.talk(s, a).stamp, `${a.who} stamps a stranger's passport`);
    for (const l of a.leads) {
      const w = L.want(s, a), id = l.spot?.shop, shut = l.back && !(s.backs ?? []).includes(id);
      expect(w.lead === l && !L.tick(s, far.x, far.z).some(e => e.kind === 'lead'), `${a.who}: "${l.go}" is not the next thing, or is done from anywhere`);
      if (l.act) for (let i = 0; i < (l.n ?? 1); i++) { const d = ((s.done ??= {})[MAP_ID] ??= {})[l.act] ??= { n: 0 }; d.n++; }
      const at = l.curio ?? l.spot ?? far;
      if (l.curio) warm += L.tick(s, at.x + 10, at.z).some(e => e.kind === 'warm');
      const got = L.tick(s, at.x, at.z).find(e => e.kind === 'lead' && e.area === a);
      expect(got, `${a.who}: "${l.go}" can't be done`);
      leads += !!got;
      if (l.back) {
        const room = E.backRoom(id, { odo: 0, bought: [], owned: {}, backs: s.backs }), fits = inBack(l.back, PARTS);
        expect(shut !== false && s.backs.includes(id) && room.length >= 4 && room.every(q => fits.some(([slot, p]) => slot === q.slot && p.id === q.id)), `the back room at ${WORKSHOPS[id].name} is wrong`);
        rooms++;
      }
    }
    const end = L.talk(s, a);
    expect(end.stamp === a.name && L.stamped(s, a) && !L.want(s, a) && !L.talk(s, a).stamp && s.caps > was, `${a.who} won't stamp`);
  }
  for (const a of ACTS) ((s.done ??= {})[MAP_ID] ??= {})[a.id] ??= { n: 1 };
  L.tick(s, far.x, far.z);
  const page = L.pages(s).find(p => p.map === MAP_ID), again = L.tick(s, far.x, far.z).length;
  if (all.length) expect(page.full && !again, `the ${MAPS[MAP_ID].name} page can't be filled`);
  // The whole book, from a rail pass and a stamp at a time.
  const b = { caps: 0, pass: true };
  L.passStamp(b);
  let last = null;
  for (const p of L.pages(b)) for (const q of p.stamps) if (!q.at) last = L.stamp(b, p.map, q.id);
  const t = L.total(b);
  expect(last.book && last.pay >= L.BOOK_PAY && t.got === t.of && t.pages === t.all && !L.passStamp(b) && L.pages(b).every(p => INK[p.map]), 'the passport can not be filled');
  // The retired Fells: no page to fill, but stamps got there stay in, and the book fills without the rest.
  L.stamp(b, 'fells', LOCALS.fells[0].id);
  const kept = L.pages(b).find(p => p.map === 'fells'), t2 = L.total(b);
  expect(MAPS.fells.retired && !OPEN.includes('fells') && kept?.full && kept.stamps.length === 1 && t2.got === t2.of && t2.all === t.all + 1, 'the retired map is still in the passport, or its stamps are lost');
  expect(RIDER.includes('passport'), 'the passport is not the rider\'s');
  // Old saves: with no step's name, on a step an island no longer has, and with the story finished.
  const from = story => { const v = { learn: 99, caps: 0, jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, owned: {}, build: {}, story }; try { return S.current(v)?.id ?? 'done'; } catch (e) { return e.message; } };
  const olds = [from({ step: 3, base: {} }), from({ step: 3, id: 'parcels', base: {} }), from({ step: 99, id: '#done', base: {} })];
  if (all.length) expect(olds.slice(0, 2).every(id => id === 'done' || S.STORY.some(q => q.id === id)) && olds[2] === 'done', `an old save's story lands on ${olds.join(', ')}`);
  console.log(`Locals: ${all.map(a => `${a.who} (${a.name})`).join(', ') || 'none here'}; ${leads} leads played, ${warm} hidden things, ${rooms} back rooms; passport ${t.of} stamps on ${t.all} pages; old saves land on ${olds.join(', ')}.`);
}

// Mini golf's small courses out on the map (Four Winds), laid last of all: each on its stored plot, clear and near a path, with no
// herd grazing on it.
{
  const { layGolf } = await import('./src/venues.js'), { golfKeep } = await import('./src/golfkeep.js'), { GOLF_COURSES } = await import('./src/golfcourses.js');
  const G = await import('./src/minigolf.js'), sites = layGolf(golfKeep()).slice(1);
  expect(sites.length === Object.values(GOLF_COURSES).filter(c => c.at && c.map === MAP_ID).length, 'a small mini golf course has no plot');
  for (const s of sites) {
    const { clear, lift } = golfPlot(s, G), [d, path] = world.nearestPath(s.x, s.z);
    expect(clear && lift < 1.5, `the mini golf course ${s.course.name} is not on clear, level ground`);
    expect(s.x === s.course.at[0] && s.z === s.course.at[1], `${s.course.name} no longer fits its stored plot: run tools/golfspots.mjs`);
    console.log(`Mini golf: ${s.course.name}, ${Math.round(d)} m from ${path.name || 'a path'}, decks up to ${lift.toFixed(2)} m above the ground`);
  }
}

// Nothing grows on any mini golf course: no meadow grass (meadow.js), flowers, ferns or bushes on a deck or round its edge.
{
  const { GOLF_SITES } = await import('./src/venues.js'), { createMeadow } = await import('./src/meadow.js'), { flowersAt } = await import('./src/flowers.js');
  for (const s of GOLF_SITES) {
    const sin = Math.sin(s.yaw), cos = Math.cos(s.yaw), L = s.length, W = s.width, mx = s.x + sin * L / 2, mz = s.z + cos * L / 2, meshes = [];
    const on = (x, z, m) => { const a = (x - s.x) * cos - (z - s.z) * sin, b = (x - s.x) * sin + (z - s.z) * cos; return Math.abs(a) < W / 2 + m && b > -m && b < L + m; };
    const meadow = createMeadow({ add: m => meshes.push(m), remove() {} }, { keep: [], gap: () => 9, tint: (x, z, y, c) => c.set(0x88aa55) });
    for (let i = 0; i < 90; i++) meadow.frame({ x: mx, y: world.height(mx, mz) + 2, z: mz }, { snow: 0 }, 'check');
    let blades = 0, bad = 0;
    for (const m of meshes) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { blades++; if (on(p.getX(i), p.getZ(i), 1)) bad++; } }
    const flowers = [2.5, 4.5].flatMap(t => flowersAt(mx - 32, mz - 32, 64, t)).filter(f => on(f[0], f[1], 1)).length;
    const low = [...world.PLANTS, ...world.BUSHES].filter(p => on(p[0], p[1], 0.5)).length;
    expect(!bad && !flowers && !low, `${s.course.name}: ${bad} corners of meadow grass, ${flowers} flowers, ${low} ferns or bushes on the course`);
    console.log(`Mini golf: nothing grows on ${s.course.name} (${blades / 9 | 0} tufts of grass round it)`);
  }
}

// Horses and cows (herds.js) and wildflowers (flowers.js): looks only, found last from the finished world with no dice of its own.
// Every animal stands on open dry grass off the paths and clear of buildings; a made-up map has herds, Four Winds both kinds
// in at least three of its quarters, the Fells none. Flowers grow only on grass, never in winter, and Four Winds' countries each
// flower with kinds of their own in spring and in summer.
{
  const { findHerds, dice: rnd } = await import('./src/herds.js'), { CAMPSITES } = await import('./src/camp.js'), { flowersAt, flowering } = await import('./src/flowers.js'), { biomeAt } = await import('./src/biomes.js');
  const herds = findHerds(world, biomeAt, CAMPSITES.map(c => [c.x, c.z, 30]));
  // Highland Isle's road flocks (h.road) stand on the single-track roads and tracks and their verges, as sheep there do.
  for (const h of herds) for (const [x, z] of h.animals) {
    const ground = h.road ? ['grass', 'road', 'gravel'] : ['grass'];
    expect(ground.includes(world.surfaceAt(x, z)) && !world.woodsAt(x, z) && !world.blocked(x, z, 0), `a ${h.name} ${h.kind} of the herd at ${Math.round(h.x)}, ${Math.round(h.z)} is not on open grass`);
    const [d, p] = world.nearestPath(x, z);
    expect(h.road ? ['road', 'gravel'].includes(p.surface) || d - p.half > 2.5 : d - p.half > 2.5, `a ${h.name} ${h.kind} stands on ${p.name || 'a path'}`);
  }
  if (MAP_ID === 'highland') expect(herds.filter(h => h.kind === 'sheep').length >= 8 && herds.some(h => h.road), `Highland Isle wants sheep on the hill and on the road (${herds.filter(h => h.kind === 'sheep').length} flocks)`);
  if (MAP_ID === 'fells') expect(herds.length === 0, 'herds on the Fells');
  else expect(herds.length >= 3 * SNUG && herds.every(h => h.animals.length >= 2), `only ${herds.length} herds`);
  if (MAP_ID === 'fourwinds') {
    const quarter = h => Math.abs(h.x) > Math.abs(h.z) ? (h.x > 0 ? 'E' : 'W') : (h.z < 0 ? 'N' : 'S');
    expect(herds.length >= 10 && new Set(herds.map(quarter)).size >= 3 && herds.some(h => h.kind === 'cow') && herds.some(h => h.kind === 'horse'), 'Four Winds wants ten herds, cows and horses, in three quarters');
  }
  expect(flowering(10.5).much === 0 && flowering(0.5).much === 0 && flowering(2.5).much > 0.9 && flowering(4.5).much > 0.9, 'flowers out of season');
  const kinds = [new Set(), new Set()];
  let n = 0;
  for (let i = 0; i < 40; i++) {
    const tx = Math.floor((rnd(i, 71) * 2 - 1) * (world.HALF - 100) / 100) * 100, tz = Math.floor((rnd(i, 72) * 2 - 1) * (world.HALF - 100) / 100) * 100;
    for (const [s, t] of [[0, 2.5], [1, 4.8]]) for (const [x, z, kind] of flowersAt(tx, tz, 100, t, biomeAt)) {
      n++; kinds[s].add(kind);
      if (world.surfaceAt(x, z) !== 'grass') { expect(false, `a ${kind} grows on ${world.surfaceAt(x, z)}`); break; }
    }
    expect(flowersAt(tx, tz, 100, 10.5, biomeAt).length === 0, 'flowers in January');
  }
  if (MAP_ID === 'fourwinds') expect(kinds[0].size >= 8 && kinds[1].size >= 8, `Four Winds flowers in only ${kinds[0].size} spring and ${kinds[1].size} summer kinds`);
  console.log(`Herds: ${herds.length} (${herds.filter(h => h.kind === 'cow').length} of cows, ${herds.filter(h => h.kind === 'horse').length} of horses${herds.some(h => h.kind === 'sheep') ? `, ${herds.filter(h => h.kind === 'sheep').length} of sheep (${herds.filter(h => h.road).length} on the road)` : ''}, ${herds.reduce((s, h) => s + h.animals.length, 0)} animals: ${[...new Set(herds.map(h => h.name))].join(', ') || 'none'}). Flowers in 40 tiles: ${n} clumps, ${kinds[0].size} kinds in spring, ${kinds[1].size} in summer`);
}

// Seshing (sesh.js; Finn, 2026-12-21): every rider's profile names real kinds and their keepsake is a real part; offering, asking and
// swapping move the right things and count towards being mates; what a rider carries runs out and comes back each restock; a rider
// having theirs lifts it every few seconds and finishes it.
{
  const S = await import('./src/sesh.js'), SN = await import('./src/snacks.js'), { ROSTER } = await import('./src/riders.js'), { PARTS } = await import('./src/catalogue.js');
  const bad = [];
  ROSTER.forEach((r, i) => {
    const P = S.profile(r, i);
    if (P.beer && !SN.BEERS[P.beer]) bad.push(`${r.name}'s beer`);
    if (P.smoke && !SN.SMOKES[P.smoke]) bad.push(`${r.name}'s smoke`);
    if (!SN.SNACKS[P.snack]) bad.push(`${r.name}'s snack`);
    if (P.keep && !PARTS[P.keep[0]]?.some(q => q.id === P.keep[1])) bad.push(`${r.name}'s keepsake`);
    if ((P.carry.includes('weed') && !P.weed) || (P.carry.includes('beer') && !P.beer) || (P.carry.includes('smoke') && !P.smoke)) bad.push(`${r.name} carries what they don't have`);
  });
  const st = { beers: 0, smokes: 0, pantry: {}, mates: {} }, idx = id => ROSTER.findIndex(r => r.id === id), dez = ROSTER[idx('dez')], kai = ROSTER[idx('kai')];
  // Talking: a stranger says who they are first, everyone has plenty to say, and more by a fire at night.
  for (const [i, r] of ROSTER.entries()) {
    const day = S.talk(st, r, i), night = S.talk(st, r, i, { fire: true, night: true });
    expect(day[0].startsWith(`I'm ${r.name}.`) && day.length >= 4 && night.length > day.length && night.every(l => typeof l === 'string' && !/undefined/.test(l)), `sesh: ${r.name} has nothing to say`);
  }
  SN.addBeer(st, 'pbr', 2); SN.addSmoke(st, 'joint', 1); SN.addWeed(st, 1, 3);
  const fave = S.offer(st, dez, { what: 'beer', id: 'pbr', n: 1 }, idx('dez')), no = S.offer(st, kai, { what: 'beer', id: 'pbr', n: 1 }, idx('kai'));
  const beersLeft = st.beers, smoke0 = st.smokes, asked = S.ask(st, dez, 'smoke', 0, idx('dez'));
  let got = 0; while (S.ask(st, dez, 'beer', 0, idx('dez')).ok) got++;
  const full = S.stock({ mates: {} }, dez, 0, idx('dez')).beer, again = S.ask(st, dez, 'beer', 1, idx('dez')).ok;
  const deals = S.trades(st, dez, 1, idx('dez')), weedWas = SN.pantry(st).weed;
  if (deals[0]) S.trade(st, dez, deals[0], idx('dez'));
  for (let k = 0; k < 20; k++) S.bond(st, 'dez', 2);
  const h = S.having(S.profile(dez, idx('dez')), { beer: true });
  let lifts = 0, was = 0; for (let t = 0; t < 120 && h.left > 0; t += 0.05) { const u = S.sip(h, 0.05, () => 0.5); if (u > 0.9 && was <= 0.9) lifts++; was = u; }
  console.log(`\nSeshing: ${ROSTER.length} riders with profiles; Dez took his PBR ("${fave.line}"), Kai turned one down ("${no.line}"); Dez handed over a ${SN.SMOKES[asked.t?.id]?.name ?? '?'}, `
    + `then ${got} beers before he was out (carries ${full}), more after a restock: ${again}; a swap: your ${deals[0] ? S.word(deals[0].give) : 'nothing'} for his ${deals[0] ? S.word(deals[0].get) : 'nothing'}; `
    + `mates: ${S.levelName(st, 'dez')}; a beer of his own is lifted ${lifts} times and finished`);
  // The crowd: some vape, some drink seltzer, hard tea or cider; anyone who drinks takes bubbly as their favourite.
  const vapers = ROSTER.filter((r, i) => SN.SMOKES[S.profile(r, i)?.smoke]?.vape).length, bubbly = S.keen(S.profile(dez, idx('dez')), { what: 'beer', id: 'veuve', n: 1 });
  console.log(`  ${vapers} of the crowd vape; Dez on a bottle of Veuve: ${bubbly === 2 ? 'his favourite' : 'meh'} ("${S.word({ what: 'beer', id: 'veuve', n: 1 })}")`);
  expect(vapers > 0 && bubbly === 2, 'sesh: some riders should vape and everyone who drinks should love bubbly');
  expect(!bad.length, `sesh profiles: ${bad.join(', ')}`);
  expect(fave.ok && fave.k === 2 && !no.ok && beersLeft === 1 && asked.ok && asked.t.id === 'camel' && st.smokes === smoke0 + 1, 'sesh: offering or asking moved the wrong things');
  expect(got === full && again && deals.length > 0 && S.level(st, 'dez') === 4 && lifts >= 6 && h.left <= 0, 'sesh: stock, swaps, levels or a rider having theirs are wrong');
}

// Daily awards and trophies (awards.js): a day's sheet from did() and from the save changing, the steps, the Matt Clifford
// Award at bedtime (not with a beer in the day), the daily extras, trophies paid once, an old save's case opened quietly,
// and the record by map that the passport reads.
{
  const A = await import('./src/awards.js');
  const fresh = () => ({ caps: 0, odo: 0, tricks: 40, fishing: { total: 2 }, boost: 0, buzz: 0, steady: 0, high: 0, lungs: 0, mates: {}, litter: [], best: {} });
  A.reset();
  const s = fresh(), can = { lifts: true, gliders: true, jobs: true };
  const opened = A.tick(s, 0.5, can);                         // the first tick reads the save: 40 tricks and 2 fish are a bronze each
  const quiet = opened.length === 1 && opened[0].kind === 'case' && s.trophies.got.includes('tricks:0') && s.trophies.got.includes('fishing:0');
  const capsAfterCase = s.caps, out = [];
  for (const id of ['discgolf', 'minigolf', 'kendama']) A.did(id, 1, id === 'discgolf' ? 'Hollis Course' : null);
  s.tricks += 5; s.fishing.total++; s.boost += 300; s.photos = 1; s.odo += 16200; s.litter = [1, 2, 3, 4, 5];
  s.mates = { a: { met: 1 }, b: { met: 1 }, c: { met: 2 } };
  out.push(...A.tick(s, 1500, can));                          // 25 minutes, 16 km: eight things (disc golf, mini golf, kendama, tricks, a fish, coffee, a photo, hanging out)
  const d = A.summary(s, can), steps = out.filter(e => e.kind === 'step').map(e => e.step.id), daily = out.filter(e => e.kind === 'daily').map(e => e.award.id);
  A.slept();
  const end = A.tick(s, 1, can).find(e => e.kind === 'day');
  // Day two: a beer, then bed: no Clifford.
  s.buzz += 240; A.tick(s, 1300, can); s.odo += 4000; A.tick(s, 10, can); A.slept();
  const end2 = A.tick(s, 1, can).find(e => e.kind === 'day');
  // Every thing in one day: the diamond.
  A.reset(); const t = fresh(); A.tick(t, 0.5, can);
  for (const a of A.ACTS) A.did(a.id, a.need ?? 1);
  const all = A.tick(t, 5, can), diamond = all.some(e => e.kind === 'step' && e.step.id === 'true');
  const noLifts = A.summary(t, { lifts: false }).all === A.ACTS.length - 1;
  const rec = A.doneOn(s, MAP_ID, 'discgolf:Hollis Course'), recAll = A.doneOn(s, MAP_ID, 'tricks');
  console.log(`\nAwards: ${A.ACTS.length} things to do a day, ${A.TROPHY_COUNT} trophies; an old save's case opened with ${capsAfterCase} caps; day one ${d.n}/${d.all} (${steps.join(', ')}; ${daily.join(', ')}), `
    + `Clifford at bedtime ${end?.clifford}, after a beer ${end2?.clifford}; every thing at once: ${diamond ? 'True Best Day Ever' : 'no diamond'}; by map: disc golf at Hollis ${rec?.n}, tricks ${recAll?.n}`);
  expect(quiet && capsAfterCase > 0, 'awards: an old save\'s trophies should open as one quiet case');
  expect(d.n === 8 && steps.join() === 'good,great' && daily.includes('far') && daily.includes('social') && daily.includes('litter'), `awards: day one's sheet is wrong (${d.n}, ${steps}, ${daily})`);
  expect(end?.clifford === true && end2?.clifford === false && s.trophies.clifford === 1 && s.day.k === 3, 'awards: the Matt Clifford Award or the day turning over is wrong');
  expect(diamond && noLifts && rec?.n === 1 && recAll?.n === 5, 'awards: the True Best Day Ever, a map without lifts or the record by map is wrong');
  expect(new Set(A.trophyList().map(x => x.id)).size === A.TROPHY_COUNT, 'awards: trophy ids must be unique');
  A.reset();
}

// The day book (daybook.js): a day's page from what was ridden, found and photographed; its line thinned, written and read back
// close to where it was; an empty day leaves no page; the book holds PAGES of them.
{
  const B = await import('./src/daybook.js'), A = await import('./src/awards.js');
  const s = { odo: 0, clock: 9, settings: { daynight: true }, got: [] }, rode = [];
  B.gathered(s);
  for (let i = 0; i < 4000; i++) { const x = i * 3 - 600, z = 200 * Math.sin(i / 60); rode.push([x, z]); B.mark(s, MAP_ID, x % 1200, z); }
  B.rode(s, { m: 900, climb: 120, kmh: 31, trail: 'Loop', rain: true }); s.odo = 12000; s.clock = 21;
  s.got = [{ slot: 'frame', id: 'x' }]; B.gathered(s); B.gathered(s);
  B.photographed(s, 7, 'A deer', MAP_ID, 1, 2);
  const sheet = { k: 3, did: { cat: 2, fishing: 1 }, got: ['good'], mates: ['a'], t: 1500, odo: 0 }, page = B.closePage(s, sheet, { map: MAP_ID, who: () => 'Kai', place: 'home' });
  const line = page ? B.read(page.legs[0][1]) : [], pts = line.reduce((a, p) => a + p.length / 2, 0), size = JSON.stringify(page).length;
  const curve = []; for (let i = 0; i < 200; i++) curve.push(i * 10, Math.round(80 * Math.sin(i / 9)));
  const back = B.read(B.write([B.thin(curve, 3)]))[0]; let off = 0;
  for (let i = 0; i < 200; i++) { let d = 1e9; for (let j = 0; j + 3 < back.length; j += 2) { const [ax, az, bx, bz] = back.slice(j, j + 4), dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((curve[i * 2] - ax) * dx + (curve[i * 2 + 1] - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(curve[i * 2] - ax - t * dx, curve[i * 2 + 1] - az - t * dz)); } off = Math.max(off, d); }
  const said = page ? B.words(page).join(' ') : '';
  const none = B.closePage(s, { k: 4, did: {}, got: [], mates: [], t: 10, odo: 12000 }, { map: MAP_ID });
  for (let i = 0; i < B.PAGES + 5; i++) { s.odo += 1000; B.closePage(s, { ...sheet, k: 5 + i, odo: s.odo - 1000 }, { map: MAP_ID }); }
  console.log(`\nDay book: a 12 km day is ${pts} points and ${size} bytes ("${B.nameOf(page)}"), the line back within ${off.toFixed(1)} m; ${s.daybook.length} pages kept. ${said}`);
  expect(page && pts > 40 && pts <= 330 && size < 6000 && off < 6, `day book: the line should be small and true (${pts} points, ${size} bytes, ${off.toFixed(1)} m off)`);
  expect(page?.km === 12 && page.finds.length === 1 && page.photos.length === 1 && page.with[0] === 'Kai' && page.rain && /Kai/.test(said) && /own bed/.test(said), 'day book: the page has lost something of the day');
  expect(none === null && s.daybook.length === B.PAGES && s.daybook.at(-1).k === 4 + B.PAGES + 5, 'day book: an empty day should leave no page, and the oldest go first');
  expect(A.ACTS.every(a => B.deeds({ did: { [a.id]: 2 } })[0]?.[1]), 'day book: a thing to do has no words');
}

// The bell that answers (bells.js; Finn, 2026-12-24): on any street of any town, never somewhere you can see; stroke for stroke; and never found.
{
  const B = await import('./src/bells.js'), bad = new Set();
  let dice = 7, streets = 0, blind = 0, seen = 0, moved = 0;
  const roll = () => (dice = dice * 16807 % 2147483647) / 2147483647;
  const answer = (bells, t, x, z, rings, quiet = true) => { for (const r of rings) bells.ring(t + r, x, z, 2500, quiet); const out = []; for (let s = t + rings.at(-1); s < t + rings.at(-1) + 9; s += DT) out.push(...bells.step(s, x, z)); return out; };
  for (const b of BUILDINGS) {
    const line = world.nearestPath(b.x, b.z), [x, z] = [b.x + b.w / 2 + 2.5, b.z + b.d / 2 + 2.5];
    if (line[0] > 30 || blocked(x, z) || !B.onStreet(x, z)) continue;
    streets++;
    const bells = B.createBells({ roll }), near = BUILDINGS.filter(q => Math.hypot(q.x - x, q.z - z) < 130);
    let got = answer(bells, 0, x, z, [0, 0.5, 1.5]);
    if (!got.length) got = answer(bells, 40, x, z, [0, 0.5, 1.5]);   // nobody in the first time: never twice running
    if (!got.length) { blind++; continue; }
    if (got.length !== 3 || Math.abs(got[1].t - got[0].t - 0.5) > 0.02 || Math.abs(got[2].t - got[1].t - 1) > 0.02) bad.add('it does not give back what was rung');
    if (!B.unseen(near, x, z, got[0]) || blocked(got[0].x, got[0].z, 0)?.kind === 'building') seen++;
    const next = answer(bells, 52, got[0].x, got[0].z, [0]);          // ridden straight to where it was: it is somewhere else by then
    if (next.length && Math.hypot(next[0].x - got[0].x, next[0].z - got[0].z) < 26) moved++;
  }
  if (seen) bad.add(`${seen} answers from in plain sight`);
  if (moved) bad.add(`${moved} times it was still there when looked for`);
  if (blind > streets * 0.1) bad.add(`no hidden corner on ${blind} of ${streets} streets`);
  if (!B.shave([0, 0.6, 0.9, 1.2, 1.8]) || B.shave([0, 0.5, 1, 1.5, 2]) || B.shave([0, 0.6, 0.9, 1.2])) bad.add('shave and a haircut is not known, or everything is');
  if (streets) {
    const b = BUILDINGS.find(q => B.onStreet(q.x + q.w / 2 + 2.5, q.z + q.d / 2 + 2.5) && B.corner(q.x + q.w / 2 + 2.5, q.z + q.d / 2 + 2.5, roll)), x = b.x + b.w / 2 + 2.5, z = b.z + b.d / 2 + 2.5, bells = B.createBells({ roll });
    if (answer(bells, 0, x, z, [0], false).length) bad.add('it answers in a race');
    let n = 0, t = 50; for (let i = 0; i < 12; i++, t += 9) n += answer(bells, t, x, z, [0]).length > 0;
    if (n < 6 || n > 8) bad.add(`it answers ${n} times of 12 before it says good night`);
  }
  if (bad.size) fail.push(`bells: ${[...bad].join('; ')}`);
  console.log(`\nBells: ${streets} spots on streets, an answer from out of sight on ${streets - blind}`);
}
// More life in the world (Finn, 2026-12-21): a swing off every rope lands you in deep water, further out from higher up, with time
// for a flip; let go too soon and you are back on the bank; every turtle's log lies in the water clear of the trails; and what is
// heard and seen keeps to its month and hour.
{
  const S = await import('./src/swim.js'), Sh = await import('./src/shore.js'), Am = await import('./src/ambience.js'), H = S.holes(), L = Sh.logs();
  const off = (h, at, turn) => { const s = S.grab(h); let low = 9, air = 0; for (let i = 0; i < 1500; i++) { const e = S.swing(s, { y: s.phase === 'air' ? turn : 1, go: s.phase === 'rope' && s.th > at }, 1 / 60); if (s.phase === 'rope') low = Math.min(low, s.y - h.wy); else air += 1 / 60; if (e === 'splash' || e === 'bank') return { e, air, low, flip: Math.abs(s.flip) / (2 * Math.PI), out: Math.hypot(s.x - h.x, s.z - h.z), deep: S.deep(s.x, s.z) }; } return { e: 'never' }; };
  for (const h of H) {
    const a = off(h, 0, 0), b = off(h, 0.6, 1);
    expect(a.e === 'splash' && a.deep && a.low > 0, `swim: the ${h.name} does not swing out over deep water (${JSON.stringify(a)})`);
    expect(b.e === 'splash' && b.deep && b.out > a.out - 1 && b.flip > 0.75, `swim: no room for a flip off the ${h.name} (${JSON.stringify(b)})`);
    expect(!blocked(h.x, h.z), `swim: the bank at the ${h.name} is in a tree or a wall`);
  }
  for (const l of L) expect(['water', 'ice'].includes(surfaceAt(l.x + l.dx * l.len * 0.7, l.z + l.dz * l.len * 0.7)) && world.nearestPath(l.x, l.z)[0] >= 5, 'pond life: a turtle log is out of the water or on a trail');
  const quiet = { woods: 1, pine: 0.3, leaves: 0, wind: 0, still: 1, stream: 0, sea: 0, rain: 0, snowing: false, frozen: true, speed: 0 };
  const jan = Am.mix({ ...quiet, t: 10.5, h: 22, dark: 1 }), jul = Am.mix({ ...quiet, leaves: 1, frozen: false, t: 5.4, h: 22, dark: 1 }), apr = Am.mix({ ...quiet, frozen: false, t: 1.5, h: 21, dark: 1 });
  expect(jan.crickets + jan.katydids + jan.peepers + jan.lap === 0 && jul.crickets > 0.5 && jul.katydids > 0.2 && jul.peepers === 0 && apr.peepers > 0.8 && apr.crickets === 0, 'ambience: crickets, katydids or peepers out of season');
  expect(Am.fireflies(3.8, 21.5, 1) > 0.8 && !Am.fireflies(3.8, 12, 0) && !Am.fireflies(7, 21, 1) && !Am.fireflies(3.8, 21.5, 1, 1) && Am.turtlesOut(4, 0) > 0.9 && !Am.turtlesOut(4, 1) && !Am.frogsOut(10), 'ambience: fireflies, turtles or frogs out at the wrong time');
  console.log(`\nBy the water: ${H.length} rope swings (${H.map(h => h.name).join(', ') || 'none'}), ${L.length} logs for turtles`);
}

// Fat Tire Island: plus and fat bikes float on loose sand where a 2.1" tyre sinks; the tide goes out from round the keys and leaves
// firm sand to ride, over to the two keys with no bridge; the glacier keeps its snow all summer; the town's shops sell whole bikes
// that fit together; and there is a canoe on every key. On the older maps there is no tide, no ice cap and none of its bikes for sale.
{
  const { WIDE, STOCK, PARTS, SLOTS, normalise, why } = await import('./src/catalogue.js'), { tuneFor } = await import('./src/tune.js'), E = await import('./src/economy.js'), C = await import('./src/completes.js');
  const { snowAt } = await import('./src/plows.js'), sands = {};
  for (const [name, build] of [['stock', STOCK], ...Object.entries(WIDE)]) {
    const whole = normalise(build);
    for (const slot in SLOTS) if (build[slot]) expect(whole[slot] === build[slot], `${name}: its ${slot} ${build[slot]} doesn't go on (${why(slot, PARTS[slot].find(p => p.id === build[slot]), build)})`);
    const top = (surface, snow = 0) => { const w = flat(surface), b = createBike(0, 0, 0, w, tuneFor(whole)); b.snow = snow; for (let t = 0; t < 40; t += DT) stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, w); return kmh(b); };
    sands[name] = [top('sand'), top('wetsand'), top('grass', 0.9)];
  }
  console.log(`\nPlus and fat, flat out in km/h on loose sand, tide flats, deep snow: ${Object.entries(sands).map(([n, v]) => `${n} ${v.map(x => x.toFixed(0)).join(', ')}`).join(' | ')}`);
  for (const n in WIDE) expect(sands[n][0] > sands.stock[0] + 3 && sands[n][2] > sands.stock[2] + 3, `the ${n} floats no better than the stock bike on sand or snow`);
  const fresh = r => ({ odo: r * 4000 + 1, bought: [], owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, {}])) });
  const wides = new Set(C.COMPLETES.filter(c => c.wide).map(c => c.id)), forSale = Array.from({ length: 12 }, (_, r) => WORKSHOPS.flatMap((w, i) => C.bikes(i, fresh(r))));
  if (MAP_ID !== 'fattire') expect((!world.TIDE || MAP_ID === 'homespoke') && (!world.CANOES.length || SMALL) && forSale.every(l => l.every(o => !wides.has(o.id))) && world.capAt(0, 0) === 0, 'an older map has a tide, an ice cap or the island\'s wide bikes for sale');
  else {
    expect(forSale.every(l => l.length >= 4 && l.every(o => wides.has(o.id))), 'the island should always have four wide bikes for sale');
    const wide = WORKSHOPS.flatMap((w, i) => E.shelf(i, fresh(0))).filter(o => o.slot === 'tyres').map(o => PARTS.tyres.find(p => p.id === o.id));
    expect(wide.length >= 4 && wide.every(t => Object.values(t.fit).some(([, w]) => w > 65)), 'a shop here sells a narrow tyre');
    // everywhere a bike can roll to from the town, on a 4 m grid, dry-tyred: at high water, then at low
    const reach = () => {
      const S = 4, N = Math.floor(HALF / S), id = (i, j) => (i + N) * (2 * N + 1) + j + N, seen = new Set(), at = [[Math.round(SPAWN.x / S), Math.round(SPAWN.z / S)]];
      seen.add(id(...at[0]));
      while (at.length) {
        const [i, j] = at.pop();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const u = i + a, v = j + b;
          if (Math.abs(u) > N || Math.abs(v) > N || seen.has(id(u, v))) continue;
          const mid = [(i + u) * S / 2, (j + v) * S / 2], to = [u * S, v * S];
          if ([mid, to].some(q => surfaceAt(...q) === 'water') || Math.abs(height(...to) - height(i * S, j * S)) > S * 0.6) continue;
          seen.add(id(u, v)); at.push([u, v]);
        }
      }
      return (x, z) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (seen.has(id(Math.round(x / S) + a, Math.round(z / S) + b))) return true; return false; };
    };
    const low = world.SIGHTS.filter(s => s.low), high = reach();
    const cut = low.filter(s => !high(s.x, s.z)).length;
    world.setTide(world.TIDE);
    const out = reach(), joined = low.filter(s => out(s.x, s.z)).length;
    let bare = 0, sheet = 0;
    for (let x = -HALF; x < HALF; x += 8) for (let z = -HALF; z < HALF; z += 8) { const on = surfaceAt(x, z); if (on === 'wetsand') bare++; if (on === 'water') sheet++; }
    world.setTide(0);
    let still = 0; for (let x = -HALF; x < HALF; x += 8) for (let z = -HALF; z < HALF; z += 8) if (surfaceAt(x, z) === 'wetsand') still++;
    console.log(`Tide: ${world.TIDE} m; ${(bare * 64 / 10000).toFixed(0)} ha of flats at low water (${(still * 64 / 10000).toFixed(0)} at high); ${low.length} keys with no bridge, cut off at high water ${cut}, ridden to at low ${joined}`);
    expect(low.length === 2 && cut === 2 && joined === 2, 'the tide should cut the two outer keys off and join them on again');
    expect(bare * 64 > 200000 && still === 0 && sheet > 0, 'the tide lays too little sand bare, or leaves some bare at high water');
    const boats = (await import('./src/boats.js')).launches();
    for (const c of world.CANOES) expect(boats.some(l => l.name === c.n && Math.hypot(l.x - c.x, l.z - c.z) < 100), `no canoe on ${c.n}`);
    let ice = 0, snow = 0, green = 0;
    for (let x = -HALF; x < HALF; x += 16) for (let z = -HALF; z < HALF; z += 16) if (world.capAt(x, z) > 0.8) { ice++; if (snowAt(x, z, world.capAt(x, z), { powder: 0, fresh: 0 }) > 0.5) snow++; if (TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 3)) green++; }
    console.log(`Glacier: ${(ice * 256 / 10000).toFixed(0)} ha of ice cap, deep in snow in summer on ${(100 * snow / ice).toFixed(0)}% of it`);
    expect(ice > 300 && snow > ice * 0.8 && green < ice * 0.02, 'the glacier is small, bare in summer or has trees on it');
  }
}

// The slickrock pools (world.POOLS, homePools.js): dry they are only rock; full, there is water in the middle and none past the rim, and it slows you like a puddle.
// A spell of rain fills them, they last the night and most of the next day.
if (world.POOLS?.length) {
  const { poolsNow } = await import('./src/homeWeather.js'), P = world.POOLS, over = (rain, day, s) => { let f = rain ? 0 : 1; for (let t = 0; t < s; t += 1) f = poolsNow(f, rain, day, 1); return f; };
  world.fillPools(0); expect(P.every(p => world.poolAt(p.x, p.z) === 0), 'a dry pool is wet');
  world.fillPools(1); for (const [i, p] of P.entries()) {
    expect(p.y != null && world.poolAt(p.x, p.z) > 0.5, `pool ${i} is ${world.poolAt(p.x, p.z).toFixed(2)} deep when full`);
    expect(world.poolAt(p.x + p.a * 1.05, p.z) === 0 && world.poolAt(p.x, p.z + p.a * 1.05) === 0, `pool ${i} runs over its rim`);
    expect(p.y - height(p.x, p.z, false) > p.deep * 0.5, `pool ${i} has no hollow: ${(p.y - height(p.x, p.z, false)).toFixed(2)} m`);
  }
  world.fillPools(0); expect(over(1, 1, 240) > 0.99 && over(0, 0, 900) > 0.8 && over(0, 1, 2700) === 0, 'the pools fill or dry at the wrong pace');
  console.log(`\nSlickrock pools: ${P.length}, ${Math.min(...P.map(p => p.a * 2)).toFixed(1)} to ${Math.max(...P.map(p => p.a * 2)).toFixed(1)} m long`);
}

// Homespoke's weather (homeWeather.js): the sandbar to the lighthouse is sand at low water and sea at high, twice a day; the boat's rope reaches both shores; thin
// ice lets a fast rider by and not a slow one; the first big snow comes once a winter; a sled steered down the run gets to the square and one let go of does not stop dead.
if (MAP_ID === 'homespoke') {
  const W = await import('./src/homeWeather.js'), Am = await import('./src/ambience.js'), wet = () => W.LINE.filter(([x, z]) => surfaceAt(x, z) === 'water').length, high = wet();
  world.setTide(world.TIDE); const low = wet(), round = Array.from({ length: 72 }, (_, i) => [W.ROCK.x + Math.cos(i * Math.PI / 36) * 31, W.ROCK.z + Math.sin(i * Math.PI / 36) * 31]).filter(([x, z]) => surfaceAt(x, z) !== 'water');
  const slow = W.LINE.filter(([x, z]) => !['wetsand', 'sand'].includes(surfaceAt(x, z)) && W.nearBar(x, z).at > 0.07 && W.nearBar(x, z).at < 0.94).length; world.setTide(0);
  expect(world.TIDE === W.TIDE && high > W.LINE.length * 0.6 && low === 0 && slow === 0, `the low tide road: ${high} of ${W.LINE.length} points under water at high tide, ${low} at low, ${slow} not sand`);
  expect(round.every(([x, z]) => W.nearBar(x, z).d < 16), 'the lighthouse\'s rock can be reached round the back at low tide');
  let open = 0, turns = 0; for (let h = 0; h < 24; h += 0.05) { if (W.roadOpen(h)) open += 0.05; if (W.roadOpen(h) !== W.roadOpen(h + 0.05)) turns++; }
  expect(turns === 4 && open > 5 && open < 14, `the road opens ${turns / 2} times a day for ${open.toFixed(1)} h in all`);
  for (const h of [0.5, 6, 11, 17.3]) { const o = W.opensIn(h), g = W.shutsIn(h); expect(o ? W.roadOpen((h + o + 0.02) % 24) && !g : g > 0 && !W.roadOpen((h + g + 0.02) % 24), `the road's hours are wrong at ${h}`); }
  for (const e of [W.FERRY.from, W.FERRY.to]) expect(surfaceAt(...e.stand) !== 'water' && !world.blocked(...e.stand, 0) && surfaceAt(...e.bow) === 'water', `the rope boat at ${e.stand}: no dry place to stand, or no water to float in`);
  const over = v => { let s = 0; for (let x = -W.THIN.r; x < W.THIN.r; x += v * DT) s = W.strain(s, W.thinAt(W.THIN.x + x, W.THIN.z), v, DT); return s; };
  let stood = 0; for (let t = 0; t < 3; t += DT) stood = W.strain(stood, W.thinAt(W.THIN.x, W.THIN.z), 0, DT);
  expect(over(8) < 0.6 && over(3) < 1 && stood >= 1, `thin ice: ${over(8).toFixed(2)} at speed, ${over(3).toFixed(2)} at a crawl, ${stood.toFixed(2)} stood on for 3 s`);
  world.setFrozen(true); for (const q of [...W.HUTS, W.RINK, W.THIN]) expect(surfaceAt(q.x, q.z) === 'ice', `not on the ice: ${q.n ?? 'the rink or the thin ice'}`); world.setFrozen(false);
  const S = {}; let days = 0, was = false; for (const snow of [0, 0.3, 0.7, 0.8, 0.9, 0.7, 0, 0, 0.8]) for (let h = 0; h < 24; h += 0.25) { const on = W.snowDay(S, snow, h); if (on && !was) days++; was = on; }
  expect(days === 2, `${days} snow days in two winters`);
  const run = pilot => { const b = { s: 1.2, u: 0, v: W.SLEDS.push, w: 0 }; let top = 0, t = 0; for (; t < 90 && b.v > 0.2 && b.s < W.RUN_LONG - 5; t += DT) { const at = W.runAt(b.s), on = W.runAt(b.s + 1); W.stepSled(b, { steer: pilot ? Math.max(-1, Math.min(1, -b.u * 1.2 - b.w * 0.5 + at.bend * b.v * b.v * 0.16)) : 0, grade: height(on.x, on.z, false) - height(at.x, at.z, false), bend: at.bend }, DT, 0.8); top = Math.max(top, b.v); } return { ...b, top, t }; };
  const good = run(true), lazy = run(false);
  expect(good.s >= W.RUN_LONG - 5 && good.top < 18 && lazy.s > 60, `the sled run: ${good.s.toFixed(0)} of ${W.RUN_LONG.toFixed(0)} m steered, ${lazy.s.toFixed(0)} not, ${good.top.toFixed(1)} m/s`);
  expect(Am.fireflies(6, 21, 1, 0, true) > 0.8 && !Am.fireflies(9, 21, 1, 0, true), 'Homespoke\'s fireflies: every warm night, and no cold one');
  console.log(`\nHomespoke's weather: the tide road ${open.toFixed(1)} h a day in two goes, the sled run ${W.RUN_LONG.toFixed(0)} m in ${good.t.toFixed(0)} s, ${good.top.toFixed(1)} m/s at most (${lazy.s.toFixed(0)} m with nobody steering)`);
}

// Viewpoints (viewpoints.js), opened last of all as the game does: a bench at most tops, dry, level and off the trail, its way of
// looking open, and no tree taken that a race plate is nailed to. Only trees, bushes and plants change.
{
  const { openViews, seen } = await import('./src/viewpoints.js'), { golfKeep } = await import('./src/golfkeep.js');
  const plated = () => world.PLATES.filter(p => world.TREES.some(t => Math.hypot(t[0] - p.x, t[1] - p.z) < 1.5)).length;
  const trees = world.TREES.length, had = plated(), views = openViews(golfKeep());
  expect(views.length >= Math.min(2, world.SUMMITS.length), `only ${views.length} viewpoints`);
  expect(plated() === had, 'a viewpoint felled a race plate\'s tree');
  for (const v of views) {
    const at = `the viewpoint bench at ${Math.round(v.x)}, ${Math.round(v.z)}`, y = world.height(v.x, v.z), [d, path] = world.nearestPath(v.x, v.z);
    expect(['grass', 'rock'].includes(world.surfaceAt(v.x, v.z)) && !world.blocked(v.x, v.z, 0), `${at} is in water or in the way of something`);
    expect(d > path.half + 1.5, `${at} is on ${path.name || 'a path'}`);
    expect([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => Math.abs(world.height(v.x + i, v.z + j) - y) < 0.25), `${at} is on a slope`);
    expect(seen(v.x, v.z, v.a) > 10, `${at} looks at nothing`);
  }
  console.log(`Viewpoints: ${views.length} of ${world.SUMMITS.length} tops have one; ${trees - world.TREES.length} trees thinned (${views.map(v => v.cut).join(', ')})`);
}

// Waterfalls (falls.js): found on the finished world, each from its upper water down into its lower one, never climbing.
{
  const { falls } = await import('./src/falls.js'), F = falls(), wet = (x, z) => ['water', 'ice'].includes(world.surfaceAt(x, z));
  if (['fourwinds', 'paradise', 'bridges', 'driftless', 'highland'].includes(MAP_ID)) expect(F.length >= 5, `only ${F.length} waterfalls`);
  for (const f of F) {
    const at = `the fall on ${f.name || 'a stream'} at ${Math.round(f.x)}, ${Math.round(f.z)}`;
    expect(f.drop >= 1.2 && f.threads.length > 1, `${at} hardly falls`);
    expect(f.threads.every(([, p]) => p.every((q, i) => q.every(Number.isFinite) && (!i || q[1] <= p[i - 1][1] + 1e-6))), `${at} runs uphill`);
    expect(f.threads.every(([, p]) => Math.abs(p.at(-1)[1] - f.foot) < 0.01), `${at} stops short of its pool`);
    expect([0, 0.4].some(s => wet(f.x + f.dx * s, f.z + f.dz * s)) && [0, 0.35, 0.7, 1, 1.35, 2].some(s => wet(f.end[0] + f.dx * s, f.end[2] + f.dz * s)), `${at} does not go from water to water`);
  }
  console.log(`Waterfalls: ${F.length}${F.length ? `, the tallest ${Math.max(...F.map(f => f.drop)).toFixed(1)} m` : ''}`);
}

// No two of sound.js's sounds share a name: the later one would quietly win (the BB guns once made the champagne cork's pop).
{
  const names = [...(await import('node:fs')).readFileSync(new URL('./src/sound.js', import.meta.url), 'utf8').matchAll(/^    (\w+)\([^)]*\) \{/gm)].map(m => m[1]).filter(n => !['if', 'for', 'while', 'switch'].includes(n));
  const twice = names.filter((n, i) => names.indexOf(n) !== i);
  expect(names.length > 40 && !twice.length, `sound.js: ${names.length} sounds found, named twice: ${twice.join(', ')}`);
}
// A material with a shader of its own still has to be handed the island's light (sky.js), or no mist or haze reaches it (Finn, 2026-12-25: stone walls and fences "look like they're floating").
{
  const fs = await import('node:fs'), src = new URL('./src/', import.meta.url), dark = [];
  for (const f of fs.readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js'))) {
    const lines = fs.readFileSync(new URL(f, src), 'utf8').split('\n');
    lines.forEach((l, i) => { if (/\.onBeforeCompile = (function|\(?\w+(, \w+)*\)? =>)/.test(l) && !/LIGHT|prototype\.onBeforeCompile\.call|patch\?*\.?\(?/.test(lines.slice(i, i + 4).join(' ').replace(/.*?onBeforeCompile = /, ''))) dark.push(`${f}:${i + 1}`); });
  }
  expect(!dark.length, `a shader without the island's light, so no mist on it: ${dark.join(', ')}`);
}
// An emoji is written once and then copied (drawIcon in minimap.js): Safari unpacks its picture each time, and the minimap doing that every frame made the page, and its sound, late (Finn, 2026-12-25).
{
  const fs = await import('node:fs'), wrote = ['minimap.js', 'bigmap.js'].flatMap(f => fs.readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8').match(/fillText\(\w*\.?icon\b/g) ?? []);
  expect(wrote.length === 1, `the maps write their icons out in ${wrote.length} places: only drawIcon may, and once each`);
}
// One riding for the whole game (riding.js; Finn, 2026-12-26: "bike changes in main game should be consistent throughout the other stories"): only it steps a bike a
// player rides, and only ridehands.js says what the hands ask. The rest of these ride a bike to measure something. And a story lends Explore's own.
{
  const fs = await import('node:fs'), src = new URL('./src/', import.meta.url), text = f => fs.readFileSync(new URL(f, src), 'utf8'), measures = ['physics.js', 'tyrespring.js', 'riding.js', 'ridehands.js', 'railbike.js', 'strength.js', 'tune.js', 'world.js'];
  const own = fs.readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js') && !measures.includes(f) && /\b(stepBike|stepTyres|cruisePedal)\b *[(}]|import .*\b(stepBike|stepTyres|cruisePedal)\b/.test(text(f).replace(/\/\/.*/g, '')));
  expect(!own.length, `${own.join(', ')} rides a bike by itself: go through riding.js, or it won't feel as Explore does`);
  expect(/host\.riding\.step\(/.test(text('second/outdoors.js')) && /riding: \{ step: yourRide,/.test(text('main.js')) && /= yourRide\(/.test(text('main.js')), "Explore and the stories no longer ride by the same step");
  // A hop asked for just before the wheels touch down goes as they do; asked for sooner, it is let go.
  const { createRiding } = await import('./src/riding.js'), { feelOf } = await import('./src/feel.js'), { createBike: made } = await import('./src/physics.js'), { SURFACES: grounds } = await import('./src/surfaces.js');
  const flat = { SURFACES: grounds, HALF: Infinity, height: () => 0, surfaceAt: () => 'dirt', blocked: () => null }, quiet = new Proxy({}, { get: () => () => {} });
  const again = early => {
    const b = made(0, 0, 0, flat, tuneFor(STOCK)), R = createRiding({ bike: b, world: flat, sound: quiet, settings: () => ({}), feel: () => feelOf({}), rumble: () => {} }), at = [];
    Object.assign(b, { y: 1, vy: 0, vz: 5, grounded: false });
    let down = 0; for (let t = 0; t < 1.2; t += 1 / 60) { at.push(b.grounded); R.step({ pedal: 0, brake: 0, steer: 0, hop: early !== null && down === 0 && Math.abs(b.y - early) < 0.045 && b.vy < 0 ? 1 : 0 }, 1 / 60); if (b.grounded) down++; }
    return at.slice(at.indexOf(true)).some(g => !g);
  };
  expect(!again(null) && again(0.25) && !again(0.9), `a hop kept for the landing: none asked ${again(null)}, just before ${again(0.25)}, long before ${again(0.9)}`);
}
// One audio context for the whole page (soundwake.js): Safari keeps each new one silent until a key or a click, and a controller's buttons are neither.
{
  const fs = await import('node:fs'), src = new URL('./src/', import.meta.url), made = fs.readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js') && /new (window\.)?AudioContext\b/.test(fs.readFileSync(new URL(f, src), 'utf8')));
  expect(made.join() === 'soundwake.js', `an audio context is made in ${made.join(', ')}: only soundwake.js makes one, use its context()`);
  // A long sound has to be asked for every frame, or it fades by itself (Finn, 2026-12-24: a skid went on into a cutscene). tools/soundstop.mjs listens for it.
  const { fed } = await import('./src/soundwake.js'), told = [], wrote = fs.readFileSync(new URL('sound.js', src), 'utf8');
  fed({ cancelScheduledValues: t => told.push(['cancel', t]), setTargetAtTime: (v, t) => told.push([v, t]) }, 0.4, 10);
  expect(told.length === 3 && told[0][0] === 'cancel' && told[1].join() === '0.4,10' && told[2][0] === 0 && told[2][1] > 10.3 && told[2][1] < 11.5, 'a long sound does not fade by itself when nobody asks for it');
  expect(/function bed\([^)]*to = ride\)/.test(wrote) && /fed\(ride\.gain, 1, now/.test(wrote), 'the sounds of riding do not go through the one volume that update() keeps open');
}

// The freehub (freehub.js): a louder hub is louder whatever its points and speed, none fades as you speed up, Onyx's is silent, and a click keeps its energy at any pitch.
{
  const { clickGain, teeth, voiced, ringOf, shimmer } = await import('./src/freehub.js');
  const level = (h, v) => clickGain(h, v) * Math.sqrt(v / 2.1 * teeth(h));
  const lx = { points: 16, pitch: 3000, loud: 0.7 }, hope = { points: 44, pitch: 4600, loud: 1.5 }, king = { points: 72, pitch: 5200, loud: 1.2 };
  expect([4, 8, 12].every(v => level(hope, v) > level(king, v) && level(king, v) > level(lx, v)), 'the freehubs are not as loud as each other\'s `loud` says');
  expect([lx, hope, king].every(h => level(h, 12) > level(h, 6) && level(h, 6) > level(h, 3)), 'a freehub gets quieter as you go faster');
  expect(ringOf(king, 24).length === 72 && ringOf(king, 24).every(([i]) => i >= 0 && i < 24), 'a freehub has not a click for each of its teeth');
  const x = Float32Array.from({ length: 1058 }, (_, i) => Math.exp(-i / 100) * Math.sin(i)), energy = y => y.reduce((a, v) => a + v * v, 0) / 44100;
  expect([0.6, 0.9, 1.1].every(r => Math.abs(energy(voiced(x, 44100, r, 5000)) - 1) < 0.01), 'a freehub click changes loudness with its pitch');
  expect(Math.abs(energy(shimmer(voiced(x, 44100, 0.7, 4000), 44100, 3000)) - 1) < 0.01, 'the shimmer makes a basic hub louder');
  expect(level(hope, 6) > 2 * level(lx, 6), 'a basic hub is not well under a loud one');
}
// Tyres (tyres.js): a minute of pieces out of a 27 s recording, none starting within a second of one just played, all inside it; and the cracks
// cut out of a hiss with six in it are those six.
{
  const { pickStart, pops } = await import('./src/tyres.js'), recent = [];
  let near = Infinity, last = 0;
  for (let i = 0; i < 110; i++) {
    const at = pickStart(27.6, 2.2, recent);
    near = Math.min(near, ...recent.map(r => Math.abs(r - at))); last = Math.max(last, at + 2.2);
    recent.push(at); if (recent.length > 8) recent.shift();
  }
  expect(near > 0.5 && last <= 27.6, `the tyres play a stretch again too soon (${near.toFixed(2)} s from one just played), or run off the end (${last.toFixed(1)} s)`);
  const sr = 8000, x = Float32Array.from({ length: sr * 4 }, () => 0.05 * (Math.random() - 0.5)), at = [0.5, 1.1, 1.7, 2.3, 2.9, 3.5];
  for (const t of at) for (let k = 0; k < 40; k++) x[t * sr + k] += Math.exp(-k / 10) * (k % 2 ? -0.8 : 0.8);
  const got = pops(x, sr, 6);
  expect(got.length === 6 && got.every(y => Math.abs(Math.max(...y.map(Math.abs)) - 1) < 1e-5 && y.findIndex(v => Math.abs(v) > 0.5) < sr * 0.02), 'the cracks cut out of a recording do not start with the crack');
}

let paintHerds, paintLairs;
// Paintball (paintball.js), laid after everything else as the game does: at its stored spot, dry and fairly level, off the paths, its
// sign walked up to; every cover solid, every corner of the field reached; matches the riders play out end in good time with nobody
// stuck; and a beer, a cigarette or a spliff picked up does nothing until it is drunk or smoked.
{
  const B = await import('./src/paintball.js'), { paintKeep } = await import('./src/golfkeep.js'), { ROSTER } = await import('./src/riders.js');
  const venues = await import('./src/venues.js'), { findHerds, herdsKeepOff } = await import('./src/herds.js'), { biomeAt } = await import('./src/biomes.js'), { CAMPSITES } = await import('./src/camp.js');
  const herds = paintHerds = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES)), F = B.layField(paintKeep(herds));
  if (MAP_ID === 'tutorial') expect(!F, 'paintball: Starling Island should have no field');
  else {
    expect(F, 'paintball: the field no longer fits its stored spot: run tools/paintspots.mjs');
    if (F) {
      paintField(B, F, ROSTER);
      expect(B.FIELDS.every(q => { const p = B.spotOf(q); return [p.x, p.z, p.heading].every(Number.isFinite); }), 'paintball: the full map would put you down at a field facing nowhere');
      // Walk over everything lying about without touching it: no faster, no steadier. Then take it.
      const ground = B.groundOf(F), rand = dice(11), M = B.createMatch({ riders: ROSTER.slice(0, 5), ground, rand }), me = M.players[0], quick = M.quick(me), loose = M.loose(me); let got = 0;
      while (M.count > 0) M.frame(1 / 60);
      for (let i = 0; i < 60 * 40 && !M.over; i++) { const it = M.items[0]; me.shield = 9; if (it) { me.x = it.x; me.z = it.z; } M.frame(1 / 60, {}); got += M.events.filter(e => e.k === 'grab' && e.p === me).length; }
      expect(got > 2 && me.fx.beer === 0 && me.fx.smoke === 0 && M.quick(me) === quick, `paintball: picking things up (${got}) should do nothing by itself`);
      M.took(me, 'beer', 6); const drunk = [M.quick(me), M.loose(me)];
      expect(drunk[0] > quick && drunk[1] > loose, 'paintball: a beer should make you faster and your aim looser');
      const legs = M.legsMax(me); M.took(me, 'smoke', 8);
      expect(M.loose(me) < drunk[1] && M.legsMax(me) < legs, 'paintball: a cigarette should steady your aim and shorten your sprint');
      let caps = 0; const fx = JSON.stringify(me.fx); for (let i = 0; i < 40; i++) caps += M.took(me, 'smoke', 1, true);
      expect(caps === B.HIT_CAPS && JSON.stringify(me.fx) === fx, `paintball: spliffs paid ${caps} caps, or did something else`);
    }
  }
}
// One paintball course: dry and fairly level, off the paths, every cover solid but what is overhead, everything on it reached, and the
// riders' own matches there ending in good time with nobody stuck.
function dice(seed) { return () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }; }
function paintField(B, F, ROSTER) {
  const c = F.c, low = c.cover.filter(q => !q.y), len = {}, rand = dice(11);
  let lo = 1e9, hi = -1e9, off = 1e9, stuck = 0;
  for (let u = -c.hx - 1; u <= c.hx + 1; u++) for (let v = -c.hz - 1; v <= c.hz + 1; v++) {
    const [x, z] = B.toWorld(F, u, v), y = world.height(x, z), [d, path] = world.nearestPath(x, z);
    lo = Math.min(lo, y); hi = Math.max(hi, y); off = Math.min(off, d - path.half);
    if (['water', 'ice'].includes(surfaceAt(x, z))) expect(false, `${F.name}: water on the field`);
    if (!low.some(q => Math.abs(u - q.x) < q.w / 2 + 0.9 && Math.abs(v - q.z) < q.d / 2 + 0.9) && Math.abs(u) <= c.hx && Math.abs(v) <= c.hz) expect(!blocked(x, z), `${F.name}: something stands in the field at ${u}, ${v}`);
  }
  expect(hi - lo < c.fall + 0.6 && off > 1.5, `${F.name}: falls ${(hi - lo).toFixed(1)} m, or is ${off.toFixed(1)} m from a trail`);
  for (const q of low) expect(blocked(...B.toWorld(F, q.x, q.z)), `${F.name}: the ${q.k} at ${q.x}, ${q.z} is not solid`);
  for (const [x, z] of [...c.starts, ...c.items.filter(([x, z]) => x || z)]) expect(!low.some(q => Math.abs(x - q.x) < q.w / 2 + 0.3 && Math.abs(z - q.z) < q.d / 2 + 0.3), `${F.name}: ${x}, ${z} is inside something`);
  expect(c.starts.length >= c.n && F.sign && !blocked(F.sign.x, F.sign.z), `${F.name}: too few places to start, or no way up to its sign`);
  const N = B.navCheck(c), ground = B.groundOf(F);
  expect(N.cut === 0, `${F.name}: ${N.cut} places to hide can't be run to`);
  for (const mode of ['ffa', 'team']) for (let k = 0; k < (c.id === 'yard' ? 3 : 1); k++) {
    const M = B.createMatch({ course: c, mode, riders: [...ROSTER].sort(() => rand() - 0.5).slice(0, c.n - 1), ground, rand, skill: 0.4, auto: true }), was = M.players.map(() => [0, 0, 0]);
    while (!M.over) { M.frame(1 / 60); M.players.forEach((p, i) => { const w = was[i]; if (p.out > 0 || M.count > 0 || Math.hypot(p.x - w[0], p.z - w[1]) > 1.2) was[i] = [p.x, p.z, 0]; else if ((w[2] += 1 / 60) > 35) { stuck++; w[2] = 0; } }); }
    (len[mode] ??= []).push(Math.round(M.t));
    expect(M.t > 40 && M.t <= c.time[mode] + 5, `${F.name}: a ${mode} match took ${M.t.toFixed(0)} s`);
  }
  expect(!stuck, `${F.name}: a rider stood in one place for 35 s, ${stuck} times`);
  console.log(`Paintball: ${F.name}, ${c.hx * 2} by ${c.hz * 2} m, falls ${(hi - lo).toFixed(1)} m across, ${off.toFixed(0)} m off a trail; matches of ${len.ffa.join(', ')} s and, in teams, ${len.team.join(', ')} s`);
}

// The legends (legends.js), laid last of all as the game does: every island has one at least, each on dry, clear, fairly level ground near
// a trail and apart from the others, the same on every load, moving nothing. Then one is seen, photographed (too small in the picture is
// refused) and hung once; the set pays its lump; the trophies follow.
{
  const { PAINT } = await import('./src/paintball.js');
  const L = await import('./src/legends.js'), { biomeAt } = await import('./src/biomes.js'), { findHerds, herdsKeepOff } = await import('./src/herds.js'), { golfKeep } = await import('./src/golfkeep.js');
  const { RIDER } = await import('./src/saves.js'), { caption, GOOD_FILL } = await import('./src/lens.js'), venues = await import('./src/venues.js'), { CAMPSITES } = await import('./src/camp.js');
  const keep = [...golfKeep(), ...findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES)).map(h => [h.x, h.z, 40]), ...(PAINT ? [[PAINT.x, PAINT.z, 40]] : [])];
  const count = () => [world.TREES, world.ROCKS, world.STASHES, world.PLANTS].map(q => q.length).join(), had = count(), here = paintLairs = L.layLegends(world, biomeAt, keep);
  expect(L.HERE.length > 0 || MAPS[MAP_ID].alone, `no legendary animal lives on ${MAPS[MAP_ID].name}: add one to LEGENDS (legends.js)`);
  expect(here.length === L.HERE.length, `${L.HERE.length - here.length} of the legends found nowhere to live`);
  expect(count() === had && JSON.stringify(L.layLegends(world, biomeAt, keep)) === JSON.stringify(here), 'the legends moved something, or live somewhere else each time');
  for (const l of here) {
    const at = `${l.name} at ${Math.round(l.x)}, ${Math.round(l.z)}`, y = world.height(l.x, l.z), [d, p] = world.nearestPath(l.x, l.z);
    expect(!['water', 'ice', 'road'].includes(world.surfaceAt(l.x, l.z)) && !world.blocked(l.x, l.z, 0), `${at} is in water, on a road or in the way of something`);
    expect(d - p.half > 3 && d - p.half < 36, `${at} is ${(d - p.half).toFixed(0)} m off a trail`);
    expect([[2, 0], [-2, 0], [0, 2], [0, -2]].every(([i, j]) => Math.abs(world.height(l.x + i, l.z + j) - y) < 0.9), `${at} is on a slope`);
    expect(!here.some(o => o !== l && Math.hypot(o.x - l.x, o.z - l.z) < 30), `${at} stands on another`);
  }
  const s = {}, id = L.LEGENDS[0].id, pic = fill => [{ kind: 'legend', id, name: L.LEGENDS[0].name, fill, dist: 9 }], shut = L.LEGEND_TROPHIES.filter(t => t.test({}, s)).length;
  const once = L.see(s, id) && !L.see(s, id), far = L.snap(s, pic(GOOD_FILL / 2), 'T', '1', GOOD_FILL).length, got = L.snap(s, pic(GOOD_FILL * 2), 'T', '2', GOOD_FILL).length, again = L.snap(s, pic(GOOD_FILL * 2), 'U', '3', GOOD_FILL).length;
  expect(once && !far && got === 1 && !again && s.legends[id].photo === '3', 'a legend is seen once, photographed close, and its latest picture kept');
  const one = L.hang(s), none = L.hang(s);
  expect(one.pay === L.HANG_PAY && one.list.length === 1 && none.pay === 0 && L.stage(s, id) === 'hung', 'a legend is hung once and paid once');
  expect(!shut && L.LEGEND_TROPHIES.filter(t => t.test({}, s)).length === 2, 'the first legend hung should win its own trophy and the first of the set\'s');
  for (const l of L.LEGENDS) L.snap(s, [{ kind: 'legend', id: l.id, name: l.name, fill: 1 }], 'T', l.id, GOOD_FILL);
  expect(L.hang(s).pay === (L.LEGENDS.length - 1) * L.HANG_PAY + L.SET_PAY && L.LEGEND_TROPHIES.every(t => t.test({}, s)), 'every legend hung should pay the set and win every trophy');
  expect(RIDER.includes('legends') && caption(pic(0.5)).startsWith(L.LEGENDS[0].name) && new Set(L.LEGENDS.map(l => l.id)).size === L.LEGENDS.length, 'the legends belong in the rider\'s save, and a picture of one says its name');
  console.log(`Legends: ${here.map(l => `${l.name} (${l.what}) near ${l.near}`).join('; ')}`);
}

// What fills the empty stretches (fills.js, laid last of all as main.js does): every hump, table and drop ridden through on the physics the way
// it is meant and back, off every sprint's timed stretch; skinnies ridden end to end; sights dry, clear and level; and the stops give and mend.
{
  const F = await import('./src/fills.js'), SN = await import('./src/snacks.js'), { createBike, stepBike } = await import('./src/physics.js'), mine = F.FILLS[MAP_ID];
  const paths = world.PATHS.length, was = { jumps: world.JUMPS.length, sights: world.SIGHTS.length, segs: world.SEGMENTS.length }, timed = world.SEGMENTS.slice();
  F.layFills();
  if (mine) {
    const run = (x, z, a, back, speed, past) => {
      const fx = Math.sin(a), fz = Math.cos(a), b = createBike(x - fx * back, z - fz * back, a, world); b.vx = fx * speed; b.vz = fz * speed;
      let crash = null, air = 0, most = 0;
      for (let t = 0; t < 12 && (b.x - x) * fx + (b.z - z) * fz < past; t += 1 / 60) { stepBike(b, { pedal: Math.hypot(b.vx, b.vz) < speed ? 1 : 0, steer: 0 }, 1 / 60, world); air = b.grounded ? 0 : air + 1 / 60; most = Math.max(most, air); crash ||= b.crash; }
      return { ok: (b.x - x) * fx + (b.z - z) * fz >= past && !crash, air: most };
    };
    let airs = 0;
    for (const [x, z, a, len, , kind] of mine.jumps) {
      const there = [5, 9].map(v => run(x, z, a, len / 2 + 2, v, len / 2 + 1)), back = run(x, z, a + Math.PI, len / 2 + 2, 5, len / 2 + 1);
      expect(there.every(r => r.ok) && back.ok, `a filled ${kind} at ${x}, ${z} can't be ridden`);
      if (there[1].air > 0.1) airs++;
      expect(timed.every(s => s.pts.every((v, i) => i % 2 || Math.hypot(v - x, s.pts[i + 1] - z) > 8)), `a filled ${kind} at ${x}, ${z} is on a sprint`);
    }
    for (const s of mine.skinnies) {
      const a = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), mid = world.onSkinny((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2);
      expect(mid && mid.y > world.height((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, false) + 0.1 && run(...s.a, a, 3, 4, L + 1).ok, `the skinny at ${s.a} can't be ridden`);
    }
    for (const s of world.SEGMENTS.slice(was.segs)) expect(s.par > 15 && s.length > 200 && s.pts.length > 100 && !world.blocked(s.pts[0], s.pts[1]), `${s.name} is no good`);
    let tilt = 0;
    for (const s of mine.sights) {
      const y = world.height(s.x, s.z), lean = Math.max(...[0, 1, 2, 3, 4, 5].map(i => Math.abs(world.height(s.x + Math.sin(i) * 1.1, s.z + Math.cos(i) * 1.1) - y))) / 1.1, [d, p] = world.nearestPath(s.x, s.z);
      if (s.on) {                                                     // ridden through: on the trail's line (nearestPath only measures to its corners), and square to it
        let off = Infinity, turn = 0;
        for (let i = 0; i + 3 < p.pts.length; i += 2) {
          const [ax, az, bx, bz] = p.pts.slice(i, i + 4), L2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((s.x - ax) * (bx - ax) + (s.z - az) * (bz - az)) / L2)), o = Math.hypot(ax + (bx - ax) * t - s.x, az + (bz - az) * t - s.z);
          if (o < off) { off = o; turn = Math.abs(Math.sin(Math.atan2(bx - ax, bz - az) - s.a)); }
        }
        expect(off < 0.5 && turn < 0.35 && s.w > 2 * p.half + 1, `${s.n} isn't square over its trail (${off.toFixed(2)} m off, ${turn.toFixed(2)} round)`);
        continue;
      }
      tilt = Math.max(tilt, lean);
      expect(world.surfaceAt(s.x, s.z) !== 'water' && !world.blocked(s.x, s.z) && d - p.half > 1.2 && (d < 25 || world.LOOP.some(h => h.shelter && Math.hypot(h.x - s.x, h.z - s.z) < 40)) && lean < 0.3, `${s.n} is in the way, wet or on a slope (${lean.toFixed(2)})`);
    }
    const { PAINT } = await import('./src/paintball.js'), field = (x, z) => PAINT && Math.hypot(x - PAINT.x, z - PAINT.z) < Math.hypot(PAINT.c.hx, PAINT.c.hz) + 5;
    expect(![...mine.sights.map(s => [s.x, s.z]), ...mine.jumps, ...mine.skinnies.map(s => s.a), ...mine.berms.map(b => b.slice(2))].some(([x, z]) => field(x, z)), 'something that fills a stretch is on the paintball field');
    expect(new Set(world.SIGHTS.map(s => s.n)).size === world.SIGHTS.length, 'a filled sight has a name already taken');
    // The stops: one each a restock, back after the next; the stands mend a breakdown and lube the chain, and say nothing when there is nothing to do.
    const st = { odo: 100, lubed: 0, trouble: { kind: 'flat', where: 'rear' }, true: 1 }, stops = mine.sights.filter(s => s.gives), stands = mine.sights.filter(s => s.fix);
    SN.pantry(st);
    const once = stops.map(s => !!F.useStop(st, s) && !F.useStop(st, s)); st.odo += 4000;
    expect(once.every(Boolean) && stops.every(s => F.treat(s) && F.stopOffer(st, s) && F.stopAt(s.x + 2, s.z) === s), 'a help-yourself stop gives twice, or never again');
    expect(!!F.useStop(st, stands[0]) && !st.trouble && st.lubed > 0 && !F.stopOffer(st, stands[0]), "a repair stand doesn't mend the bike");
    expect(!SN.STORE.some(o => /^(snack\.(peach|cheese|oysters|popsicle|bun|melon|pie|salmon|maple|focaccia|shortbread)|coffee\.(hotcan|espresso))$/.test(o.key)), 'the corner store sells what only the stands have');
    console.log(`\nFills: ${mine.jumps.length} humps, tables and drops (${airs} give air at 32 km/h), ${mine.berms.length} berm, ${mine.skinnies.length} skinnies, ${mine.sprints.length} sprints, ${mine.sights.length} sights, ${stops.length + stands.length} of them stops; steepest ground under one ${(tilt * 100).toFixed(0)}%`);
  } else expect(world.JUMPS.length === was.jumps && world.SIGHTS.length === was.sights && world.SEGMENTS.length === was.segs && world.PATHS.length === paths, 'fills on a map that has none');
}

// The dares: every landmark one hangs on is there, each can be done (ridden and thrown on the game's own rules, tools/dareride.mjs), and doing it is seen and paid once.
{
  const D = await import('./src/dares.js'), P = await import('./tools/dareride.mjs'), { routeBetween } = await import('./src/riders.js'), { DISCS, SLINGS } = await import('./src/gear.js'), { ACT } = await import('./src/awards.js'), { TRICKS } = await import('./src/tricklist.js');
  const list = D.layDares(world, MAP_ID);
  expect(list.length === (D.DARES[MAP_ID] ?? []).length && new Set(list.map(d => d.id)).size === list.length, 'a dare hangs on a landmark that is not on the map, or two on one');
  expect(list.every(d => D.asks(d) && !/undefined|NaN/.test(D.asks(d)) && (!d.act || ACT[d.act]) && (d.tricks ?? []).every(t => TRICKS.some(q => q[0] === t))), 'a dare asks for something the game does not know');
  if (list.length) {
    for (const { d, ok, say } of P.prove(world, list, { struck: D.struck, routeBetween, tools: [['disc', DISCS.buzzz], ['stone', SLINGS.stick]] })) expect(ok, `the dare "${d.title}" at ${d.id} can't be done as it stands: ${say}`);
    if (['pace', 'air', 'hit', 'near', 'land', 'act', 'dash'].every(k => list.some(d => d.kind === k))) {   // (the rules are the same everywhere: tried where there is one of every kind)
      const state = { caps: 0, done: {} }, won = [], of = k => list.find(d => d.kind === k), T = D.createDares({ world, map: MAP_ID, state, won: d => won.push(d.id) }), bike = (d, v) => ({ x: d.x, z: d.z, vx: v / 3.6, vz: 0, grounded: true });
      const pace = of('pace'), air = of('air'), hit = list.find(d => d.kind === 'hit' && !d.n), dash = of('dash'), near = of('near'), land = of('land'), act = of('act');
      const by = (d, v) => { T.tick(0.3, d, bike(d, v)); T.tick(0.3, d, bike(d, v)); };
      by(pace, pace.kmh - 3); expect(!won.length, 'a dare is won too slowly');
      by(pace, pace.kmh + 1); by(pace, pace.kmh + 1);
      T.jump(air.x, air.z, air.x + air.m - 0.5, air.z); T.jump(air.x, air.z, air.x + air.m + 0.5, air.z);
      const over = dy => [[hit.at[0] - 3, hit.at[1] + dy, hit.at[2]], [hit.at[0] + 3, hit.at[1] + dy, hit.at[2]]];
      T.flew({}, ...over(0), [hit.x + hit.from - 5, hit.z], false); T.flew({}, ...over(hit.r + 0.3), [hit.x + hit.from + 5, hit.z], false);
      expect(won.length === 2, 'a target counts from too near, or missed');
      T.flew({}, ...over(0), [hit.x + hit.from + 5, hit.z], false);
      T.rest(near.x + 1, near.z, [near.x + near.from + 2, near.z]);
      T.touched(land.x + 5, land.z);
      T.tick(0.3, act, null); T.tick(0.3, act, null); state.done[MAP_ID] = { [act.act]: { n: 1 } }; T.tick(0.3, act, null);
      T.tick(0.3, dash, null); T.start(dash); const n = 40; for (let i = 0; i <= n; i++) { const at = { x: dash.x + (dash.to.x - dash.x) * i / n, z: dash.z + (dash.to.z - dash.z) * i / n }; T.tick(dash.par * 0.9 / n, at, null); }
      expect(!T.run() && won.join() === [pace, air, hit, near, land, act, dash].map(d => d.id).join() && state.caps === 7 * D.PAY && T.count() === 7, `dares done are not seen or paid once: ${won.join(', ')}, ${state.caps} caps`);
      T.start(dash); T.tick(1, dash, null); T.tick(1, { x: dash.x + 200, z: dash.z }, null); expect(!T.run(), 'fast travel goes on with a race between landmarks');
    }
    console.log(`\nDares: ${list.length} at the landmarks, each one possible (${Object.entries(list.reduce((o, d) => (o[d.kind] = (o[d.kind] ?? 0) + 1, o), {})).map(([k, n]) => `${n} ${k}`).join(', ')}).`);
  }
}

// Loch Ring's sheepdog trials (sheepdog.js): the field is clear of everything, the hurdles stop a bike, the thing can be done (a computer dog, tools/dogbot.mjs), and it pays the once.
if (MAP_ID !== 'tutorial') {
  const D = await import('./src/sheepdog.js');
  if (D.FIELD) {
    const inIt = (x, z, m = 3) => { const dx = x - D.FIELD.x, dz = z - D.FIELD.z; return Math.abs(dx) < D.HALF + m && dz > -m && dz < D.DEEP + m; };   // (its heading is 0)
    const over = [world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.DROP_SPOTS, world.MAILBOXES, world.BUILDINGS, world.TREES, world.ROCKS].flatMap(l => l.map(o => Array.isArray(o) ? o : [o.x, o.z])).filter(([x, z]) => inIt(x, z));
    expect(!over.length && world.PATHS.every(p => p.pts.every((x, i) => i % 2 || !inIt(x, p.pts[i + 1], p.half))), `something stands on the sheepdog trials' field: ${over.slice(0, 3).join(' | ')}`);
    D.layTrials();
    const [ha, hb] = D.HURDLES[0], [hx, hz] = D.toWorld((ha + D.HURDLES[0][2]) / 2, hb), [ex, ez] = D.toWorld(D.SHEPHERD.a, D.SHEPHERD.b);
    expect(world.blocked(hx, hz) && !world.blocked(...D.toWorld(D.GATES[0].a, D.GATES[0].b)) && !world.blocked(ex, ez), 'a hurdle at the trials lets a bike through, or a gate does not');
    const { runDog } = await import('./tools/dogbot.mjs'), runs = Array.from({ length: 12 }, (_, i) => runDog(i + 50, { top: 4 })), ok = runs.filter(r => r.t);
    expect(ok.length >= 10 && ok.some(r => r.t < D.FLY), `the sheep can hardly be penned: ${ok.length} of 12, ${ok.map(r => r.t.toFixed(0)).join(' ')} s`);
    const state = { caps: 0, trials: { n: 1, best: 300 } }, T = D.createTrials({ state }); T.start(); T.flock.forEach(q => { q.pen = true; }); T.tick(0.1, ...D.toWorld(0, 60), 0);
    expect(T.run() && T.flock.every(q => !q.pen), 'the trials are won without going through the gates');
    T.run().gate = 2; T.flock.forEach(q => { q.pen = true; }); T.tick(0.1, ...D.toWorld(0, 60), 0); expect(!T.run() && state.caps === D.BEAT && state.trials.n === 2 && state.trials.best < 1, `the trials pay ${state.caps} caps the second time`);
    T.start(); T.tick(0.1, D.FIELD.x + 130, D.FIELD.z, 5); expect(!T.run(), 'the trials go on after you have ridden off');
    console.log(`\nSheepdog trials: penned by a careful computer dog ${ok.length} times in 12, in ${Math.min(...ok.map(r => r.t)).toFixed(0)} to ${Math.max(...ok.map(r => r.t)).toFixed(0)} s (Fly ${D.FLY}).`);
  }
}

// The Thursday bus (bus.js): every stop found, by its road and clear, the bus with room to drive in and out, and in a story game only once it has found its own stop.
if (MAP_ID !== 'tutorial') {
  const B = await import('./src/bus.js'), stops = B.stops();
  if (B.NAME) {
    const near = { Kilbrae: [-470, 56], Camus: [782, -190], Balnain: [45, 592] };
    expect(stops.length === 8, `only ${stops.length} bus stops found a place`);
    for (const q of stops) {
      expect(!world.blocked(...q.wait) && !world.blocked(q.x, q.z) && B.runIn(q) > 15 && B.runOut(q) > 15 && (!near[q.name] || Math.hypot(q.x - near[q.name][0], q.z - near[q.name][1]) < 40), `the bus stop at ${q.name} is blocked, short of road or not in its place`);
      const p = B.busAt(q, 0); expect(Math.hypot(p.x - q.x, p.z - q.z) < 6 && Math.cos(p.heading - q.heading) > 0.9 && (q.x - p.x) * -Math.cos(p.heading) + (q.z - p.z) * Math.sin(p.heading) < 0 === ((q.x - p.x) * Math.cos(p.heading) - (q.z - p.z) * Math.sin(p.heading) > 0), `the bus stops the wrong way round at ${q.name}`);
      for (let m = 0; m < B.runIn(q); m += 3) { const c = B.busAt(q, m); expect(!world.blocked(c.x, c.z) || world.nearestPath(c.x, c.z)[0] < 3, `the bus drives through something on its way in to ${q.name}`); }
      expect(B.stopAt({}, ...q.wait) === q, `the bus can't be taken at ${q.name}`);
    }
    expect(B.runs({}) && !B.runs({ work: { on: true, done: [] } }) && B.runs({ work: { on: true, done: ['bus'] } }), 'the bus runs in a story game before it has found its stop, or not after');
    console.log(`\nThe ${B.NAME}: ${stops.length} stops.`);
  }
}

// And the two bigger paintball courses, the very last thing laid: nothing that was there has moved, and nothing to find, do or meet is on them.
if (MAP_ID !== 'tutorial') {
  const B = await import('./src/paintball.js'), { bigKeep } = await import('./src/golfkeep.js'), { ROSTER } = await import('./src/riders.js');
  const venues = await import('./src/venues.js'), { CAMPSITES } = await import('./src/camp.js');
  const things = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.DROP_SPOTS, world.PATHS.length, world.BUILDINGS.length, world.JUMPS, venues.COURSES]), had = things(), t0 = performance.now();
  B.layBig(bigKeep(paintHerds, paintLairs)); const ms = performance.now() - t0;
  expect(things() === had, 'the bigger paintball courses moved something');
  expect(B.FIELDS.length === 3, `only ${B.FIELDS.length} paintball courses fit: run tools/paintspots.mjs`);
  for (const F of B.FIELDS.slice(1)) {
    paintField(B, F, ROSTER);
    for (const o of [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.DROP_SPOTS, ...world.MAILBOXES, ...CAMPSITES]) { const [x, z] = Array.isArray(o) ? o : [o.x, o.z], [u, v] = B.toField(F, x, z); expect(Math.abs(u) > F.c.hx || Math.abs(v) > F.c.hz, `${F.name}: something to find is inside it at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
  }
  console.log(`  the bigger two laid in ${ms.toFixed(0)} ms`);
}

// Bridges over the gaps (crossings.js, laid as main.js does, after the bigger paintball courses; Finn, 2026-12-22: "little rope bridges and various just
// cool types of bridges across any gap like this"; "you should be able to repair bridges"): nothing placed moves; a broken one stops a bike at both
// ends until it is mended, by the trail work's own job; then every one is ridden both ways, from its own bit of trail on to the other, dry, clear, on the
// deck and never thrown up; its deck is over the ground all the way; and the ground under a high one is still there to whoever is down there.
{
  const { layCrossings } = await import('./src/crossings.js'), tw = await import('./src/trailwork.js');
  const keep = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.DROP_SPOTS, world.BUILDINGS, world.JUMPS, world.MAILBOXES]), had = keep(), t0 = performance.now(), all = layCrossings(), ms = performance.now() - t0;
  expect(keep() === had, 'the bridges over the gaps moved something');
  expect(all.length >= 1 && (MAP_ID === 'tutorial' || world.CITY || all.some(c => c.broken)) && new Set(all.map(c => c.name)).size === all.length, `${all.length} bridges over gaps, ${all.filter(c => c.broken).length} broken`);
  const st = { tools: {} }, on = (c, u, v = 0) => [c.a[0] + Math.sin(c.heading) * u + Math.cos(c.heading) * v, c.a[1] + Math.cos(c.heading) * u - Math.sin(c.heading) * v];
  // Rolled at an end from 4 m out: how far along the deck it gets (beside the deck is not on it).
  const roll = (c, dir) => { const [x, z] = on(c, dir > 0 ? -4 : c.len + 4), h = c.heading + (dir > 0 ? 0 : Math.PI), b = createBike(x, z, h, world); b.vx = Math.sin(h) * 5; b.vz = Math.cos(h) * 5; run(b, { pedal: 0.5, brake: 0, steer: 0 }, 4, world); const u = (b.x - c.a[0]) * Math.sin(c.heading) + (b.z - c.a[1]) * Math.cos(c.heading), v = (b.x - c.a[0]) * Math.cos(c.heading) - (b.z - c.a[1]) * Math.sin(c.heading); return Math.abs(v) < c.w / 2 ? u : dir > 0 ? -1 : c.len + 1; };
  for (const [i, c] of all.entries()) if (c.broken) {
    const at = roll(c, 1), back = roll(c, -1);
    expect(at < 0.5 && back > c.len - 0.5, `${c.name}, broken, let a bike on: ${at.toFixed(1)} m and ${(c.len - back).toFixed(1)} m along it`);
    for (const lip of [c.a, c.b]) { const j = tw.jobHere(st, ...lip); expect(j?.kind === 'bridge' && j.i === i, `${c.name}: no repair to do at its end (${j?.kind})`); }
    const pay = tw.finishJob(st, { kind: 'bridge', i }), again = tw.finishJob(st, { kind: 'bridge', i });
    expect(c.open && pay === tw.JOBS.bridge.pay && again === 0 && tw.jobHere(st, ...c.a)?.kind !== 'bridge', `${c.name}: mended, it paid ${pay} then ${again}`);
  }
  for (const c of all) {
    let dry = true, clear = true, low = Infinity, deep = 0, steep = 0;
    for (let u = 1; u < c.len; u += 0.5) { const [x, z] = on(c, u), d = height(x, z) - height(x, z, false); world.feetAt(height(x, z)); dry &&= surfaceAt(x, z) !== 'water'; clear &&= !blocked(x, z); world.feetAt(null); if (u > 3 && u < c.len - 3) low = Math.min(low, d); deep = Math.max(deep, d); }
    for (const p of c.ways) for (let i = 0; i + 3 < p.pts.length; i += 2) {
      const [x, z] = p.pts.slice(i, i + 2); dry &&= surfaceAt(x, z) !== 'water'; clear &&= !blocked(x, z);
      if (i + 7 < p.pts.length) { let run = 0; for (let k = i; k < i + 6; k += 2) run += Math.hypot(p.pts[k + 2] - p.pts[k], p.pts[k + 3] - p.pts[k + 1]); steep = Math.max(steep, Math.abs(height(p.pts[i + 6], p.pts[i + 7], false) - height(x, z, false)) / run); }   // over three lengths of it, about 3 m
    }
    expect(dry && clear, `${c.name}: ${dry ? '' : 'water on it or its trail, '}${clear ? '' : 'something stands on it or its trail'}`);
    expect(low > -0.1 && deep > 2, `${c.name}: its deck is ${low.toFixed(2)} m over the ground at the least, ${deep.toFixed(1)} at the most`);
    expect(steep < 0.3, `${c.name}: its trail is ${Math.round(steep * 100)}% steep`);
    for (const dir of [1, -1]) for (const v of [10, 25]) {
      const [x, z] = on(c, dir > 0 ? 0 : c.len), h = c.heading + (dir > 0 ? 0 : Math.PI), b = createBike(x, z, h, world), done = () => { const u = (b.x - c.a[0]) * Math.sin(c.heading) + (b.z - c.a[1]) * Math.cos(c.heading); return dir > 0 ? u > c.len : u < 0; };
      b.vx = Math.sin(h) * v / 3.6; b.vz = Math.cos(h) * v / 3.6;
      let up = 0, wet = false, t = 0;
      for (; t < c.len / 1.5 + 5 && !done(); t += 1 / 60) { world.feetAt(b.y); stepBike(b, { pedal: v > 20 ? 1 : 0.5, brake: 0, steer: 0 }, 1 / 60, world); up = Math.max(up, b.y - height(b.x, b.z)); wet ||= b.surface === 'water'; }
      world.feetAt(null);
      expect(done() && !wet && !b.crash && up < 0.5, `${c.name} at ${v} km/h ${dir > 0 ? 'out' : 'back'}: ${done() ? 'across' : 'not across'}${wet ? ', wet' : ''}${b.crash ? `, ${b.crash}` : ''}, ${up.toFixed(2)} m up`);
    }
    // Down under the middle, the ground is the ground; up on it, the deck.
    const [x, z] = on(c, c.len / 2), bed = height(x, z, false);
    if (world.deckAt(c, c.len / 2) - bed > 2.5) { world.feetAt(bed); expect(Math.abs(height(x, z) - bed) < 0.01, `${c.name}: under it you stand on its deck`); world.feetAt(world.deckAt(c, c.len / 2)); expect(height(x, z) - bed > 2, `${c.name}: on it you stand on the ground below`); world.feetAt(null); }
  }
  const kinds = [...new Set(all.map(c => c.style))];
  console.log(`\nBridges over gaps: ${all.map(c => `${c.name} (${c.len.toFixed(0)} m${c.broken ? ', to mend' : ''})`).join('; ')}. Kinds: ${kinds.join(', ')}; laid in ${ms.toFixed(0)} ms`);
}

// The bridges that raise and lower (drawbridges.js, put to work after the ones over the gaps, as main.js does; Finn, 2026-12-22: "bridges that raise and
// lower"): nothing placed moves. Each is ridden both ways shut; opens for its boats, never with anyone on it, lets them through and shuts again; up, its
// barriers stop a bike from either side and nobody is over the gap. A stuck one does nothing until it is repaired, by the trail work's own job. You can sail
// at one and have it open. A story can hold its own ones stuck (`ask`), and there is always a way round one that cuts a road.
{
  const D_ = await import('./src/drawbridges.js'), tw = await import('./src/trailwork.js'), boats = await import('./src/boats.js'), R_ = await import('./src/riders.js');
  const keep = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.DROP_SPOTS, world.BUILDINGS, world.JUMPS, world.MAILBOXES, world.PATHS.length]), had = keep(), all = D_.layDraws(), said = [];
  expect(keep() === had, 'the bridges that raise and lower moved something');
  const on = (D, u, v = 0) => D_.along(D, u, v), uOf = (D, b) => (b.x - D.br.a[0]) * Math.sin(D.br.heading) + (b.z - D.br.a[1]) * Math.cos(D.br.heading);
  // Ridden at it from one end: how far along it gets.
  const ride = (D, dir, v = 7, t = D.br.len / 3 + 8) => {
    const [x, z] = on(D, dir > 0 ? 2 : D.br.len - 2), h = D.br.heading + (dir > 0 ? 0 : Math.PI), b = createBike(x, z, h, world); b.vx = Math.sin(h) * v; b.vz = Math.cos(h) * v;
    let up = 0; for (let k = 0; k < t * 60 && uOf(D, b) > 1 && uOf(D, b) < D.br.len - 1; k++) { stepBike(b, { pedal: 0.7, brake: 0, steer: 0 }, 1 / 60, world); up = Math.max(up, b.y - height(b.x, b.z)); }
    return { u: uOf(D, b), wet: b.surface === 'water', up };
  };
  const step = (o = {}) => D_.stepDraws(1 / 20, o), hold = { hush: true };
  for (const [i, D] of all.entries()) {
    const V = D_.VESSELS[D.boat], st = { tools: {} }, bad = [];
    expect(D.reach[1] > 45 && D.reach[0] < -45, `${D.name}: its boats have ${D.reach.map(r => r.toFixed(0))} m of open water either side`);
    expect(D.benches.length === 2 && D.benches.every(b => ![...world.STASHES, ...world.SIGHTS].some(s => Math.hypot(s.x - b.x, s.z - b.z) < 2.5)), `${D.name}: ${D.benches.length} benches to wait on, or one on top of something`);
    const over = () => { const f = D.fleet.find(b => Math.abs(b.s) < V.len / 2 + D.br.w / 2); return f && D.rise < 1; };
    const show = (secs, body, until) => { const seen = []; for (let t = 0; t < secs; t += 1 / 20) { for (const e of step({ bodies: body ? [body] : [] })) if (e.D === D) seen.push([e.kind, t]); if (over()) bad.push('a boat under it before it was up'); if (until && seen.some(([k]) => k === until)) break; } return seen; };
    if (D.stuck) {
      const seen = show(400), j = tw.jobHere(st, ...on(D, D.gates[0] - 2)), was = D.stuck;
      expect(!seen.length, `${D.name}, stuck, did ${seen.map(([k]) => k)}`);
      expect(j?.kind === 'draw' && j.i === i && tw.jobHere(st, ...on(D, D.gates[1] + 2))?.kind === 'draw', `${D.name}: no repair to do at its barriers`);
      const pay = tw.finishJob(st, { kind: 'draw', i }), then = show(200, null, 'shut');
      expect(pay === tw.JOBS.draw.pay && !tw.finishJob(st, { kind: 'draw', i }) && !D.stuck && then.some(([k]) => k === 'shut'), `${D.name}: repaired, it paid ${pay} and did ${then.map(([k]) => k)}`);
      if (was === 'shut') expect(then.some(([k]) => k === 'open'), `${D.name}: repaired, it didn't let its boats through there and then`);
    }
    for (const dir of [1, -1]) { const r = ride(D, dir); expect((dir > 0 ? r.u >= D.br.len - 1.1 : r.u <= 1.1) && !r.wet && r.up < 0.5, `${D.name}, shut, ridden ${dir > 0 ? 'out' : 'back'}: got ${r.u.toFixed(0)} of ${D.br.len.toFixed(0)} m${r.wet ? ', wet' : ''}, ${r.up.toFixed(2)} m up`); }
    // Someone stands on it: the bell rings and it waits for them. They go: it opens.
    const [mx, mz] = on(D, (D.u0 + D.u1) / 2), wait = show(420, [mx, mz]);
    expect(wait.length === 1 && wait[0][0] === 'bell' && !D.br.hole && !D.br.shut, `${D.name} with someone on it: ${wait.map(([k]) => k)}`);
    const [far] = [on(D, -30)], go = show(60, far, 'open');
    expect(go.at(-1)?.[0] === 'open' && D.br.hole && D.br.shut, `${D.name} never opened: ${go.map(([k]) => k)}`);
    const [hx, hz] = on(D, D.lane);
    expect(surfaceAt(hx, hz) === 'water', `${D.name}, open, still has a deck over the gap`);
    for (const dir of [1, -1]) { const r = ride(D, dir, 9, 25); expect(dir > 0 ? r.u < D.u0 : r.u > D.u1, `${D.name}, open: a bike got past its barrier to ${r.u.toFixed(1)} m (the span is ${D.u0.toFixed(1)} to ${D.u1.toFixed(1)})`); }
    const back = show(90, far, 'shut');
    expect(back.at(-1)?.[0] === 'shut' && !D.br.hole && !D.br.shut && D.fleet.every(b => b.s * D.dir > 0 || Math.sign(b.s) !== 0), `${D.name} never shut again: ${back.map(([k]) => k)}`);
    show(300);                                            // the boats go on and turn
    // Racing, it stays shut; and frozen in.
    for (let t = 0; t < 600; t += 1 / 20) step(hold);
    expect(D.phase === 'rest', `${D.name} opened during a race`);
    // You, in a sailboat: too tall for it shut, and it opens for you.
    const [sx, sz] = D.at(20);
    if (boats.lowDeck(...D.at(0))) { D.br.hole = [D.u0, D.u1]; expect(!boats.lowDeck(...D.at(0)), `${D.name}: no room for your mast with it up`); D.br.hole = null; }
    let opened = false; for (let t = 0; t < 30 && !opened; t += 1 / 20) opened = step({ you: { x: sx, z: sz, sail: true } }).some(e => e.D === D && e.kind === 'open');
    expect(opened, `${D.name} didn't open for you in a sailboat`);
    for (let t = 0; t < 120; t += 1 / 20) step({ hush: true });
    expect(!D.br.hole && !D.br.shut, `${D.name} stayed up after you`);
    expect(!bad.length, `${D.name}: ${bad[0]}`);
    said.push(`${D.name} (${D.kind}, ${D.span} m${D.broken ? ', to repair' : ''}${D.id ? ', the story\'s' : ''})`);
  }
  // The story's own: held stuck they are stuck, never two that cut a road at once, and no trail work; let go, they work.
  if (D_.STORY_DRAWS.length) {
    D_.ask(() => false); step();
    const mine = all.filter(D => D.id), cut = mine.filter(D => D.br.cut);
    expect(mine.every(D => D.stuck === D.story) && cut.length <= 1 && mine.every(D => tw.jobHere({ tools: {} }, ...on(D, D.gates[0] - 2))?.kind !== 'draw'), `the story's bridges: ${mine.map(D => `${D.name} ${D.stuck}`)}`);
    for (const D of cut) expect(ride(D, 1, 9, 25).u < D.u0, `${D.name}, stuck open, let a bike by`);
    // One stuck part way up keeps its boat in as well, and lets it through once it is mended, before it comes down.
    const part = cut.find(D => D.up < 1), side = part && Math.sign(part.fleet[0].s), out = [];
    for (let t = 0; t < 200; t += 1 / 20) step();
    if (part) {
      expect(part.rise === part.up && Math.sign(part.fleet[0].s) === side && !part.fleet[0].v, `${part.name}, stuck part way, let its boat by`);
      const [x, z] = part.crank ? [part.crank.x, part.crank.z] : on(part, 0);
      expect(uOf(part, { x, z }) < part.gates[0] && surfaceAt(x, z) !== 'water' && !blocked(x, z), `${part.name}: no standing at its crank`);
      if (part.dry) expect(surfaceAt(part.dry[0], part.dry[1]) !== 'water' && !blocked(part.dry[0], part.dry[1]), `${part.name}: its skipper has nowhere dry to stand`);
    }
    D_.ask(null); for (let t = 0; t < (part ? 90 : 20); t += 1 / 20) for (const e of step({ hush: true })) if (e.D === part) out.push(e.kind);
    if (part) expect(Math.sign(part.fleet[0].s) !== side && out.at(-1) === 'shut', `${part.name}, mended, didn't let its boat through and come down: ${out}`);
    expect(mine.every(D => !D.stuck && !D.br.cut && !D.br.hole), `the story's bridges didn't come right: ${mine.map(D => `${D.name} ${D.stuck} ${D.phase}`)}`);
    for (const D of mine) { const r = ride(D, 1); expect(r.u >= D.br.len - 1.1, `${D.name}, mended: got ${r.u.toFixed(0)} m along`); }
  }
  R_.replan();
  if (all.length) console.log(`\nBridges that raise and lower: ${said.join('; ')}`);
}

// The lifts' lines (liftlines.js, fitted last of all as main.js does; Finn, 2026-12-22: a chair went "straight through a mountain"): nowhere does
// a chair, its bike or a cabin touch the ground, a roof, a train or a rider on a trail under it, and no tower stands on a trail or in water.
// And every lift is got on at either end, going up or down, and at a mid station either way, dry and clear on the finished ground.
if (world.LIFTS.length) {
  const { fitLifts, floorOf, cableY, ropeOf } = await import('./src/liftlines.js');
  const keep = () => JSON.stringify([world.STASHES, world.CAPS, world.SIGHTS, world.PATHS.length, world.BUILDINGS, world.PLATES, world.ROCKS]), before = keep(), t0 = performance.now(), { added, gone, felled } = fitLifts(), ms = performance.now() - t0;
  expect(keep() === before, 'fitting the lifts moved something placed');
  let high = 0, steep = 0, stopsTo = 0;
  for (const l of world.LIFTS) {
    const kind = world.liftKind(l), T = l.towers;
    for (const [up, at] of [[true, 'from'], [false, 'to'], ...(l.mid ? [[true, 'mid'], [false, 'mid']] : [])]) expect(l.boards.some(b => b.up === up && b.at === at), `${l.name}: you can't get on at ${at} going ${up ? 'up' : 'down'}`);
    for (const q of [l.exit.up, l.exit.down, ...l.boards]) expect(surfaceAt(q.x, q.z) !== 'water' && !blocked(q.x, q.z), `${l.name}: on the finished ground you get on or off at ${q.x.toFixed(0)}, ${q.z.toFixed(0)}, which is wet or blocked`);
    // From every board you can pick any station ahead, and each sets you down on dry, clear ground inside or just out of it.
    for (const b of l.boards) {
      const to = world.stopsFrom(l, b);
      expect(to.length === (b.at === 'mid' ? 1 : l.stops.length - 1) && to[0] === l.stops[b.up ? l.stops.length - 1 : 0], `${l.name}: from ${b.at} going ${b.up ? 'up' : 'down'} you can pick ${to.map(s => s.at).join(', ') || 'nothing'}`);
      for (const s of to) { const e = s.off[b.up ? 'up' : 'down']; stopsTo++; expect(surfaceAt(e.x, e.z) !== 'water' && !blocked(e.x, e.z) && Math.hypot(e.x - s.x, e.z - s.z) < 8, `${l.name}: getting off at ${s.at} going ${b.up ? 'up' : 'down'} sets you down at ${e.x.toFixed(0)}, ${e.z.toFixed(0)}, which is wet, blocked or out of the station`); }
    }
    if (kind === 'cable') continue;
    const floor = floorOf(l);
    let low = 0, where = 0;
    // Round the whole rope, stations and all, the hung bike (the longest, on a chair's hook or a cabin's rack) and the cabin stay off the ground
    // (Finn, 2026-12-22: the chairlifts "drag the bike in the ground"): [behind, beside, under the cable] of the lowest bits.
    if (kind !== 'tbar') {
      const rope = ropeOf(l), bits = kind === 'chair' ? [[-0.6, 0.32, 2.5], [-1.1, 0.32, 2.5], [-1.5, 0.32, 2.3], [0.3, 0, 2.5]] : [[0.1, 1.25, 3.6], [0.7, 1.25, 3.2], [-0.95, 0.95, 3.75], [0.95, 0.95, 3.75], [-0.95, -0.95, 3.75], [0.95, -0.95, 3.75]];
      let room = Infinity, spot = 0;
      for (let s = 0; s < rope.total; s += 0.5) { const p = rope.at(s), sh = Math.sin(p.heading), ch = Math.cos(p.heading); for (const [u, v, d] of bits) { const c = p.y - d - height(p.x + sh * u + ch * v, p.z + ch * u - sh * v); if (c < room) { room = c; spot = s; } } }
      expect(room > 0.04, `${l.name}: ${spot.toFixed(0)} m round its rope what hangs there is ${room.toFixed(2)} m off the ground`);
    }
    for (const b of l.boards) expect(world.atStop(l, b.stop, b.x, b.z), `${l.name}: the place to get on at ${b.at} is outside its station`);
    floor.forEach((f, m) => { const y = cableY(l, m / l.len), [x, z] = [l.from[0] + l.ux * m, l.from[1] + l.uz * m]; if (f - y > low) { low = f - y; where = m; } high = Math.max(high, y - height(x, z)); });
    expect(low < 0.05, `${l.name}: ${where} m up its line the cable is ${low.toFixed(1)} m too low for what hangs from it`);
    T.forEach((t, i) => {
      if (i) steep = Math.max(steep, Math.abs(t.y + t.tall - T[i - 1].y - T[i - 1].tall) / (t.t - T[i - 1].t) / l.len);
      if (t.station) return;
      const [gap, p] = world.nearestPath(t.x, t.z);
      expect(gap - p.half > 0.9 && surfaceAt(t.x, t.z) !== 'water' && Math.abs(height(t.x, t.z) - t.y) < 0.3, `${l.name}: a tower at ${t.x.toFixed(0)}, ${t.z.toFixed(0)} stands on a path, in water or off the ground`);
      expect(t.tall < 45, `${l.name}: a tower ${t.tall.toFixed(0)} m tall`);
    });
  }
  expect(steep < 1.3, `a lift's cable climbs at ${(steep * 100).toFixed(0)}%`);
  console.log(`Lift lines: ${added} towers put in, ${gone} taken out, ${felled} trees felled; clear all the way, at most ${high.toFixed(0)} m up and ${(steep * 100).toFixed(0)}% steep; every lift ridden from either end, ${stopsTo} rides to pick from (${ms.toFixed(0)} ms)`);
  // Every station sits on ground near enough level to hold it (Finn, 2026-12-22: "make sure. It's on a flat section that actually makes sense"):
  // how far its deck was cut into or built up over the land, worst corner. Over the limit: MAP=... node tools/liftspots.mjs finds it a better spot.
  const dug = world.LIFTS.filter(l => world.liftKind(l) !== 'cable').flatMap(l => l.stops.map(s => {
    const [w, d] = world.lookOf(l).pad;
    return { by: Math.max(...[[0, 0], [w, d], [w, -d], [-w, d], [-w, -d]].map(([v, u]) => Math.abs(world.landUnder(s.x + l.ux * u + l.uz * v, s.z + l.uz * u - l.ux * v) - s.y))), name: `${l.name} ${s.at}` };
  })).sort((a, b) => b.by - a.by);
  expect(dug[0].by < 7, `${dug[0].name}: its station is dug ${dug[0].by.toFixed(1)} m into the hillside`);
  console.log(`  stations cut into or raised over the land by ${dug[dug.length >> 1].by.toFixed(1)} m in the middle of the list; most: ${dug.slice(0, 3).map(s => `${s.name} ${s.by.toFixed(1)} m`).join(', ')}`);
  if (MAP_ID === 'fourwinds') expect(world.FLOW.length === 5, `${world.FLOW.length} flow zones laid, not 5: a lift station is on one`);
  // A sprint that started in a station starts down its trail instead (Finn, 2026-12-22: "I just want to do the gondola"): no start line
  // within reach of a lift, what is left is a sprint still, and only crossing the line the sprint's way starts it.
  const moved = world.sprintsOffLifts();
  for (const s of world.SEGMENTS) {
    const [x, z, x2, z2] = s.pts, n = Math.hypot(x2 - x, z2 - z), ux = (x2 - x) / n, uz = (z2 - z) / n, at = (u, v) => ({ x: x + ux * u + uz * v, z: z + uz * u - ux * v });
    if (!s.lap) for (const l of world.LIFTS) for (const q of [...l.stops, ...l.boards]) expect(Math.hypot(q.x - x, q.z - z) > world.OFF_LIFT, `${s.name} starts ${Math.hypot(q.x - x, q.z - z).toFixed(1)} m from the ${l.name}`);
    expect(world.crossesStart(s, at(-0.1, 1), at(0.1, 1)) && !world.crossesStart(s, at(0.1, 0), at(-0.1, 0)) && !world.crossesStart(s, at(-0.1, 4), at(0.1, 4)) && !world.crossesStart(s, at(-3, 0), at(-2.8, 0)), `${s.name}: its start line starts it from somewhere it should not`);
  }
  for (const m of moved) { const s = world.SEGMENTS.find(q => q.name === m.name); expect(s.length >= 150 && s.par > 8 && !blocked(s.pts[0], s.pts[1]), `${s.name} is no good with its start moved`); }
  if (moved.length) console.log(`  sprint starts moved out of lift stations: ${moved.map(m => `${m.name} ${m.cut.toFixed(0)} m`).join(', ')}`);
}

{   // Timed as you ride (runs.js; Finn, 2026-12-25, "all. great calls"): every named trail, each way, and every sprint, with nothing asked and nothing started by
    // hanging about at a gate. A bike is carried along each line at 6 m/s; the fastest and the cleanest are kept apart.
  const R = await import('./src/runs.js'), list = R.courses(), bad = [], dt = 1 / 30, V = 6;
  // Carries a bike along pts, metre by metre, the levers as input(metres so far) says; what the watch gave back.
  const carry = (pts, { watch = R.createWatch(), input = () => ({}), off = 0, stop = Infinity, more = {} } = {}) => {
    const out = [], b = { x: pts[0], z: pts[1], vx: 0, vz: 0, heading: 0, ...more };
    let far = 0;
    for (let i = 0; i < pts.length - 2 && far < stop; i += 2) {
      const dx = pts[i + 2] - pts[i], dz = pts[i + 3] - pts[i + 1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / (V * dt)));
      if (!l) continue;
      for (let k = 1; k <= n && far < stop; k++) {
        Object.assign(b, { x: pts[i] + dx * k / n - dz / l * off, z: pts[i + 1] + dz * k / n + dx / l * off, vx: dx / l * V, vz: dz / l * V, heading: Math.atan2(dx, dz) });
        far += l / n;
        out.push(...watch.frame(b, input(far), dt));
      }
    }
    return { out, b, watch, far };
  };
  const back = pts => { const q = []; for (let i = pts.length - 2; i >= 0; i -= 2) q.push(pts[i], pts[i + 1]); return q; };
  const lead = (pts, m = 12) => { const dx = pts[2] - pts[0], dz = pts[3] - pts[1], l = Math.hypot(dx, dz) || 1; return [pts[0] - dx / l * m, pts[1] - dz / l * m, ...pts]; };   // rolling up to it from before its end
  for (const off of [0, 0.8]) for (const c of list) for (const way of ['a', 'b']) {      // down the middle, and to one side, where the legs of a hairpin all but touch
    const pts = way === 'a' ? c.pts : back(c.pts), got = carry(c.loop ? pts : lead(pts), { off }).out.filter(r => r.kind === 'trail' && r.c === c);
    if (c.gated && way === 'a') { if (got.length) bad.push(`${c.name} is timed twice, by its sprint too`); continue; }
    if (got.length !== 1 || got[0].way !== way) { bad.push(`${c.name}, ${R.wayWord(c, way)}: timed ${got.length} times end to end`); continue; }
    const want = (c.length - (c.loop ? R.INSET : 2 * R.INSET)) / V;
    if (Math.abs(got[0].t - want) > want * 0.12 + 1) bad.push(`${c.name}: ${got[0].t.toFixed(1)} s, not ${want.toFixed(1)}`);
  }
  for (const s of world.SEGMENTS) {
    const got = carry(lead(s.pts), { off: 0.5 }).out.filter(r => r.kind === 'sprint' && r.run.s === s);
    if (got.length !== 1 || got[0].run.cut) bad.push(`${s.name}: ${got.length} runs ridden quietly gate to gate`);
    const [x, z, x2, z2] = s.pts, l = Math.hypot(x2 - x, z2 - z), at = u => ({ x: x + (x2 - x) / l * u, z: z + (z2 - z) / l * u });
    const gate = u => R.gatesHere(at(u)).find(g => g.s === s);
    if (gate(-8)?.past !== false || !gate(1)?.past || gate(-20)) bad.push(`${s.name}: the race is not offered at its gate`);
  }
  const c = list.filter(q => !q.loop && !q.gated).sort((a, b) => b.length - a.length)[0], on = lead(c.pts), only = r => r.out.filter(q => q.c === c);
  // Clean, or not: held is one, let go and pulled again is two, a dab is a foot down; and the save keeps the quick and the clean apart.
  const f = r => [only(r)[0]?.f.brakes, only(r)[0]?.f.feet].join();
  if (f(carry(on)) !== '0,0' || f(carry(on, { input: m => ({ rear: m > 40 && m < 60 ? 0.6 : 0 }) })) !== '1,0' || f(carry(on, { input: m => ({ front: m > 40 && m < 50 || m > 60 && m < 70 ? 1 : 0.05 }) })) !== '2,0' || f(carry(on, { more: { dab: true } })) !== '0,1') bad.push('pulls on the brakes or feet down are miscounted');
  const save = {}, q = (t, brakes, feet = 0) => R.remember(save, c.name, 'a', t, { brakes, feet });
  const one = q(60, 3), two = q(50, 5), three = q(70, 0), four = q(65, 0), five = q(80, 1), kept = save.runs[c.name].a;
  if (!one.first || !two.fastest || two.cleanest || three.fastest || !three.cleanest || !three.perfect || !four.cleanest || five.cleanest || kept.t !== 50 || kept.c.join() !== '0,0,65') bad.push('the fastest and the cleanest are not kept apart');
  // No run of it: joined part way, left for the woods, put down somewhere else, stood about on, or got off.
  if (only(carry(c.pts.slice(2 * Math.ceil(c.at.findIndex(a => a > 40))))).length) bad.push('a trail joined part way was timed');
  if (only(carry(on, { off: 14 })).length) bad.push('a trail was timed from the woods beside it');
  const half = () => carry(on, { stop: c.length / 2 }), rest = from => [from.x, from.z, ...c.pts.slice(2 * c.at.findIndex(a => a > R.along(c, from.x, from.z)[0]))];
  const whole = half();
  if (only(carry(rest(whole.b), { watch: whole.watch })).length !== 1) bad.push('the second half of a run did not finish it');
  for (const [how, meddle] of [['got off the bike', w => w.watch.drop()], ['stood a while', w => { for (let t = 0; t < 21; t += dt) w.watch.frame({ ...w.b, vx: 0, vz: 0 }, {}, dt); }], ['went by lift', w => w.watch.frame({ ...w.b, x: w.b.x + 40 }, {}, dt)]]) {
    const w = half(); meddle(w); if (only(carry(rest(w.b), { watch: w.watch })).length) bad.push(`a run went on after you ${how}`);
  }
  // The quickest of five goes: a machine that stops to do something else for a moment made one go look slow, and the check fail now and then.
  let cost = Infinity;
  for (let go = 0; go < 5; go++) {
    const w = R.createWatch(), t0 = performance.now(); let n = 0;
    for (let i = 0; i < c.pts.length - 2; i += 2) for (let k = 0; k < 4; k++, n++) w.frame({ x: c.pts[i], z: c.pts[i + 1], vx: 3, vz: 0 }, {}, dt);
    cost = Math.min(cost, (performance.now() - t0) / n);
  }
  expect(!bad.length, `timed runs: ${bad.slice(0, 6).join('; ')}`);
  expect(cost < 0.2, `timed runs: ${cost.toFixed(3)} ms a frame`);
  console.log(`  timed as you ride: ${list.length} trails of ${Math.round(Math.min(...list.map(q => q.length)))} to ${Math.round(c.length)} m each way, ${list.filter(q => q.loop).length} of them loops, ${list.filter(q => q.gated).length} by their own sprint one way; ${cost.toFixed(3)} ms a frame`);
}

{   // The rail bike and the echo (railbike.js): the cart is ridden on your own gears, stays where it is left, and a bell in the quarry comes back twice; on a map that has the
    // railway, the rails lie on the ground or over it, the trestle keeps its legs out of the stream and nothing stands on the line.
  const { createRail, createEcho, lineOf, facesOf, layRailbike } = await import('./src/railbike.js'), bad = [], D = world.RAILBIKE;
  const made = { line: Array.from({ length: 201 }, (_, i) => [0, i * 2, 60 - i * 0.02]), trestle: [150, 250], canyon: [[0, 330, 9], [0, 350, 7], [0, 370, 7], [0, 390, 11]] };
  const { NEUTRAL } = await import('./src/physics.js'), w = { SURFACES, HALF: Infinity, height: () => 60, surfaceAt: () => 'road', blocked: () => null }, dt = 1 / 60;
  const go = (cog, back) => {                             // out from a stop in one gear: the speed after 4 s and at the end, and the trip's time
    const r = createRail(made), b = createBike(2, 5, 1, w, NEUTRAL); if (back) Object.assign(r.cart, { s: r.line.len - 6, dir: -1 });
    b.auto = cog === undefined; if (cog !== undefined) b.cog = cog;
    r.board(b); while (r.cart.mode !== 'ride') r.step(b, {}, dt, SURFACES);
    let t = 0, v4 = 0; while (r.room() > 0.01 && t < 300) { r.step(b, { pedal: 1 }, dt, SURFACES); t += dt; if (t < 4) v4 = r.cart.v; if (r.room() > 5) b.top = r.cart.v; }
    return { v4, top: b.top, t, r, b };
  };
  const auto = go(), low = go(0), high = go(NEUTRAL.cogs.length - 1);
  if (!(low.top < auto.top * 0.75)) bad.push(`your lowest gear rolls it at ${low.top.toFixed(1)} m/s, the best at ${auto.top.toFixed(1)}`);
  if (!(high.v4 < auto.v4)) bad.push('starting in the tallest gear is no harder');
  if (!(auto.top > 5 && auto.top < 9.5)) bad.push(`it rolls at ${auto.top.toFixed(1)} m/s`);
  const { r, b } = auto; for (let i = 0; i < 30; i++) r.step(b, { pedal: 1 }, dt, SURFACES);
  if (r.cart.v !== 0 || r.room() < 0 || !Number.isFinite(b.x + b.y + b.z)) bad.push('the buffers do not stop it');
  if (!r.turn()) bad.push('it cannot be turned round'); for (let i = 0; i < 200; i++) r.step(b, {}, dt, SURFACES);
  if (r.cart.dir !== -1 || r.cart.mode !== 'ride') bad.push('turned round, it does not point back');
  r.cart.s = 200; if (r.leave(b, () => 60)) bad.push('you can step off the trestle');
  r.cart.s = 100; if (!r.leave(b, () => 58)) bad.push('you cannot get off beside the line'); for (let i = 0; i < 90 && r.on(); i++) r.step(b, {}, dt, SURFACES);
  if (r.on() || Math.abs(b.x) < 1.5) bad.push('you are left on the rails');
  r.wait(0, 120); if (r.cart.s !== 100) bad.push('the cart moved with you beside it');
  r.wait(0, -300); if (r.cart.s > 10 || r.cart.dir !== 1) bad.push('it does not wait at your end of the line');
  const e = createEcho(made.canyon); let first = 0;
  if (e.ring(0, 100).length || e.ring(0, 370).length !== 2) bad.push('a bell comes back where it should not, or does not where it should');
  e.step(0, 0, 0, 0, 12, dt);
  for (let day = 0; day < 400; day++) { e.step(0, 0, 0, day, 19, 1); let n = 0; for (let t = 0; t < 40; t++) n += e.step(0, 370, 0, day, 19, 1); if (n > 1) bad.push('it rings by itself twice in an evening'); if (n) { first++; if (e.ring(0, 370).length || e.ring(0, 370).length !== 2) bad.push('the ring it answered is answered again'); } for (let t = 0; t < 40; t++) if (e.step(0, 370, 0, day, 12, 1)) bad.push('it rings by itself in broad day'); }
  if (first < 80 || first > 200) bad.push(`${first} evenings in 400 it rings first`);
  if (D) {
    layRailbike(world); const L = lineOf(D.line), [t0, t1] = D.trestle; let low2 = 9, steep = 0, bend = 1e9, high2 = 0;
    for (let s = 0; s < L.len; s += 1) { const p = L.at(s), q = L.at(s + 4), g = world.height(p.x, p.z, false); if (s < t0 || s > t1) { low2 = Math.min(low2, p.y - g); high2 = Math.max(high2, p.y - g); if (world.waterAt(p.x, p.z) >= 0) bad.push(`the rails are in water at ${s} m`); } steep = Math.max(steep, Math.abs(p.up)); if (s < L.len - 5) bend = Math.min(bend, 4 / Math.max(1e-6, Math.abs(Math.atan2(Math.sin(q.a - p.a), Math.cos(q.a - p.a))))); }
    if (low2 < 0.02 || high2 > 1.6) bad.push(`the rails lie ${low2.toFixed(2)} to ${high2.toFixed(2)} m over the ground`);
    if (steep > 0.1 || bend < 16) bad.push(`the line's steepest is ${(steep * 100).toFixed(0)}% and its tightest bend ${bend.toFixed(0)} m`);
    for (const t of world.TREES) { const { d } = L.near(t.x, t.z); if (d < 3) bad.push(`a tree on the line at ${Math.round(t.x)}, ${Math.round(t.z)}`); }
    for (const f of facesOf(D.canyon)) if (!world.blocked(f.x + f.ox * 1.5, f.z + f.oz * 1.5)) bad.push('you can ride into the quarry wall');
    console.log(`The quarry railway: ${Math.round(L.len)} m, trestle ${Math.round(t1 - t0)} m, steepest ${(steep * 100).toFixed(1)}%, tightest bend ${bend.toFixed(0)} m, rails ${low2.toFixed(2)} to ${high2.toFixed(2)} m over the ground`);
  }
  if (bad.length) fail.push(`rail bike: ${[...new Set(bad)].slice(0, 5).join('; ')}`);
  console.log(`Rail bike: ${auto.top.toFixed(1)} m/s all day, ${low.top.toFixed(1)} in the lowest gear, after 4 s ${auto.v4.toFixed(1)} and in the tallest ${high.v4.toFixed(1)}; the quarry rings first ${first} evenings in 400`);
}
// The metro and the machines (metro.js, machines.js): on Wrenchberg every station has a way down you can stand at, each line runs
// under the land with ground over it and over the trails with room under it; every machine has all its places to work at, each dry and
// clear of anything solid; nothing that was there moves for them, and what is stopped is stopped till it is mended.
{
  const { layMetro, METRO, legs, along, open } = await import('./src/metro.js'), M = await import('./src/machines.js');
  const keep = () => JSON.stringify([world.STASHES, world.CAPS, world.SIGHTS, world.PATHS.length, world.BUILDINGS, world.PLATES, world.ROCKS]), had = keep();
  layMetro(); M.layMachines();
  expect(keep() === had, 'the metro or the machines moved something');
  if (MAP_ID !== 'wheelhouse') expect(!METRO.stations.length && !M.MACHINES.length && M.works('anything'), 'a metro or a machine on another island');
  else {
    expect(METRO.stations.length === 5 && METRO.lines.length === 4, `${METRO.stations.length} metro stations and ${METRO.lines.length} lines`);
    for (const s of METRO.stations) expect(!world.walkBlocked(...s.stand, height(...s.stand)) && surfaceAt(...s.stand) !== 'water', `${s.name} metro station: nowhere to stand at its stairs`);
    for (const l of METRO.lines) {
      l.pts.forEach((p, i) => {
        const where = `${l.name}, ${p.s.toFixed(0)} m out`, [d, q] = world.nearestPath(p.x, p.z);
        if (p.kind !== 'open' && p.kind !== 'mouth') expect(p.wet || p.ground - p.y > 5, `${where}: only ${(p.ground - p.y).toFixed(1)} m under the ground`);
        else if (d < q.half + 2.4) expect(p.y - p.ground > 4.5, `${where}: ${(p.y - p.ground).toFixed(1)} m over ${q.name}`);
        if (i) expect(Math.abs(p.y - l.pts[i - 1].y) / (p.s - l.pts[i - 1].s) < 0.08, `${where}: too steep for a train`);
      });
      for (let s = 1; s <= l.len; s++) { const a = along(l, s - 1), b = along(l, s); expect(Math.abs(Math.atan2(Math.sin(a.heading - b.heading), Math.cos(a.heading - b.heading))) < 0.05, `${l.name}: a kink ${s} m out`); }
    }
    for (const a of METRO.stations) for (const b of METRO.stations) if (a !== b) expect(legs(a.id, b.id).length === (a.id === 'central' || b.id === 'central' ? 1 : 2), `${a.name} to ${b.name}: no way`);
    const has = { lift: ['breaker', 'gear', 'tower', 'top', 'after'], mill: ['gear', 'vane', 'after'], station: ['door', 'breaker', 'after'], clock: ['door', 'gear', 'after'], brewery: ['door', 'chain', 'pump', 'after'], ironworks: ['door', 'bellows', 'hammer', 'after'], farm: ['door', 'pump', 'after'], lighthouse: ['door', 'lamp', 'after'] };
    for (const m of [...M.MACHINES, { id: 'the town', kind: 'town', spots: M.PLACES }]) for (const k of has[m.kind] ?? ['orders', 'hardware']) {
      const s = m.spots[k];
      expect(s && surfaceAt(...s.at) !== 'water' && !world.walkBlocked(...s.at, height(...s.at)), `${m.id}: nowhere to stand for its ${k}`);
    }
    expect(M.MACHINES.length === 23 && new Set(M.MACHINES.map(m => m.id)).size === 23, `${M.MACHINES.length} machines`);
    const lift = world.LIFTS[0], mill = world.SIGHTS.find(s => s.k === 'mill');
    M.ask(id => id !== M.liftId(lift) && id !== M.millId(mill) && !/station/.test(id));
    expect(!M.liftWorks(lift) && M.liftWorks(world.LIFTS[1]) && !M.millWorks(mill) && !open('central', M.works), 'a stopped machine runs');
    M.ask(null);
    expect(M.liftWorks(lift) && M.millWorks(mill) && open('central', M.works), 'a mended machine stands still');
    const { S, doors, wares } = await counters();
    M.ask(id => id !== 'brewery');
    expect(doors.filter(d => !S.isOpen(d)).map(d => d.sign).join() === 'Drop Bar Brewing', 'the wrong doors are shut when the brewery stops');
    M.ask(null);
    console.log(`Main Street: ${doors.length} counters, ${wares} things on them in three visits.`);
    console.log(`Metro: ${METRO.lines.map(l => `${l.name} ${l.len.toFixed(0)} m`).join(', ')}; ${METRO.lines[3].pts.filter(p => p.kind === 'open').length * 4} m in the open. ${M.MACHINES.length} machines to mend, ${M.MACHINES.reduce((n, m) => n + Object.keys(m.spots).length, 0)} places to work at.`);
  }
}

// A town's small shops (mainstreet.js): a door to stand at for each, and something with a name and a price on every shelf, bought out and stocked again.
async function counters() {
  const S = await import('./src/mainstreet.js'), doors = S.layMainStreet(), shops = { wheelhouse: S.SHOPS, fourwinds: S.BIG_RING, harvard: S.SQUARE }[MAP_ID], shopper = { owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, {}])), bought: [], odo: 5000, caps: 9999, gear: { discs: [] }, found: [], revealed: [], parcels: [], look: { hair: 'short', beard: 'none', hairColor: 'brown' }, closet: [], kit: {}, build: STOCK, true: 0.8, settings: {} };
  let wares = 0;
  expect(doors.length === Object.keys(shops).length, `${doors.length} doors for ${Object.keys(shops).length} shops`);
  for (const d of doors) {
    expect(!world.walkBlocked(d.x, d.z, height(d.x, d.z)) && surfaceAt(d.x, d.z) !== 'water' && S.doorAt(d.x, d.z) === d, `${d.sign}: no way to its door`);
    for (let round = 0; round < 3; round++) for (const o of d.shop.stock(shopper).flatMap(q => q.more ? q.more().slice(0, 1) : [q])) {
      wares++;
      expect(o.price > 0 && o.name && !/undefined|NaN/.test(o.name + o.note), `${d.sign} sells ${o.name} for ${o.price}: ${o.note}`);
      if (o.part) { expect(PARTS[o.part[0]]?.some(q => q.id === o.part[1]), `${d.sign}: no such part as ${o.part}`); shopper.bought.push(o.key); } else o.give?.(shopper);
    }
  }
  return { S, doors, wares };
}

// Square Taper: the tobacconist's stands at 1316 Massachusetts Avenue, across from the Yard, and sells Gold Shag (Finn, 2026-12-25).
if (MAP_ID === 'harvard') {
  const { doors } = await counters(), d = doors.find(q => q.sign === 'Leavitt & Peirce'), buyer = { pantry: {} };
  expect(d && Math.hypot(d.b.door[0] - 114.1, d.b.door[1] - 72.2) < 2, "Leavitt & Peirce is not at its address");
  d?.shop.stock(buyer).find(o => /Gold Shag/.test(o.name))?.give(buyer);
  expect(buyer.pantry.tobacco > 0 && buyer.pantry.shag, 'no Gold Shag at Leavitt & Peirce');
}

// The students about the Square (students.js): there to be seen, walking, never in a wall, and out of the way of a bike.
if (world.CITY) {
  // What stands along the kerbs keeps out of the student's story's ways and off the streets, and can't be ridden through.
  const things = world.CITY.C.things, { THINGS } = await import('./src/city.js'), ways = Object.values(JSON.parse((await import('node:fs')).readFileSync(new URL('./tools/harvard_study.json', import.meta.url)))).flatMap(s => s.route ?? [[s.x, s.z]]);
  for (const [kind, x, z] of things) { expect(THINGS[kind] && world.CITY.blocked(x + 0.01, z, 0.3), `the ${kind} at ${x}, ${z} is not solid`); expect(world.CITY.kindAt(x, z) !== 2, `the ${kind} at ${x}, ${z} stands in the street`); expect(ways.every(([a, b]) => Math.hypot(a - x, b - z) > THINGS[kind][0] / 2 + 1.5), `the ${kind} at ${x}, ${z} is in a way of the story`); }
  expect(things.length > 50, `${things.length} things along the kerbs`);
  // Nothing floats (Finn, 2026-12-26: "There's a floating building in the square"): the walls of every house go down into the ground all the way round,
  // and what is built by hand has its foot in the ground. And the river's bridges have a deck to be seen from above ("bridge is wrong").
  const { standing, cityRing, LEFT_OUT } = await import('./src/city.js'), { landmarks } = await import('./src/squareLandmarks.js'), { deckAt, CROSSINGS } = world, C = world.CITY.C, high = (x, z) => height(x, z, false) - world.CITY.lie(x, z);
  for (const b of C.buildings) {
    if (LEFT_OUT(b)) continue;
    const r = cityRing(b.p), { foot } = standing(b, high); let gap = -Infinity;
    for (let i = 0; i < r.length; i += 2) {
      const x = r[i], z = r[i + 1], dx = r[(i + 2) % r.length] - x, dz = r[(i + 3) % r.length] - z, n = Math.ceil(Math.hypot(dx, dz)) || 1;
      for (let k = 0; k < n; k++) gap = Math.max(gap, foot - high(x + dx * k / n, z + dz * k / n));
    }
    expect(gap < -0.05, `the building ${b.id} at ${r[0].toFixed(0)}, ${r[1].toFixed(0)} floats ${gap.toFixed(2)} m over the ground`);
  }
  const pieces = [], faces = [], gather = () => ({ house: { tri: (...p) => { faces.push(p.slice(0, 3)); }, quad: (...p) => { faces.push(p.slice(0, 3), [p[0], p[2], p[3]]); }, box: (x, y, z, w, h, d) => { pieces.push([x, y, z, w, h, d]); } } }), draw = crossings => landmarks({ C, CITY: world.CITY, of: gather, high, land: (x, z) => height(x, z, false), BUILDINGS, CROSSINGS: crossings, deckAt });
  draw([]);
  for (const [x, y, z, w, h, d] of pieces) { const gap = y - high(x, z), on = pieces.some(q => Math.hypot(q[0] - x, q[2] - z) < 1 && q[1] < y && q[1] + q[4] > y - 0.02); expect(on || !(w > 1.6 && d > 1.6 && h > 1 && gap > 0.05 && gap < 1.4), `something ${w.toFixed(1)} by ${d.toFixed(1)} m built at ${x.toFixed(0)}, ${z.toFixed(0)} stands ${gap.toFixed(2)} m over the ground`); }
  faces.length = 0; draw(CROSSINGS);
  for (const c of CROSSINGS.filter(q => q.style === 'river')) for (let u = 1; u < c.len; u += 3) for (const v of [-0.35, 0, 0.35]) {
    const s = Math.sin(c.heading), k = Math.cos(c.heading), x = c.a[0] + s * u + k * v * c.w, z = c.a[1] + k * u - s * v * c.w;
    const over = faces.some(([a, b, e]) => { const D = (p, q) => (q[2] - p[2]) * (x - p[0]) - (q[0] - p[0]) * (z - p[2]), up = (b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]); return up > 1e-6 && D(a, b) >= 0 && D(b, e) >= 0 && D(e, a) >= 0 && Math.abs((a[1] + b[1] + e[1]) / 3 - deckAt(c, u)) < 0.2; });
    expect(over, `${c.name}: no deck to be seen ${u} m along`);
    expect(Math.abs(height(x, z) - deckAt(c, u)) < 0.1, `${c.name}: what is ridden is ${(height(x, z) - deckAt(c, u)).toFixed(2)} m off the deck ${u} m along`);
  }
  const { createStudents, MANY, WALK } = await import('./src/students.js'); let seed = 5; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647, said = [];
  for (const [x, z] of [[0, 14], [100, -100], [-60, 100], [215, -60]]) {
    const S = createStudents({ CITY: world.CITY, blocked: world.blocked, rand }), you = { x, z, vx: 0, vz: 0 }; let walls = 0, went = 0;
    for (let i = 0; i < 1800; i++) { const was = S.all.map(s => [s.x, s.z]); S.step(1 / 60, you, 12, true); S.all.forEach((s, k) => { if (!s.placed) return; if (world.CITY.blocked(s.x, s.z, 0.2)) walls++; const d = Math.hypot(s.x - was[k][0], s.z - was[k][1]); if (d < 0.2) went += d; }); }
    const here = S.all.filter(s => s.placed).length, pace = went / 30 / WALK; said.push(here);
    expect(here > MANY * 0.7 && !walls && pace > 0.8, `students at ${x}, ${z}: ${here} of ${MANY}, ${walls} times in a wall, ${pace.toFixed(2)} m/s`);
    S.step(1 / 60, you, 2, true); you.x = 900; you.z = 900; S.step(1 / 60, you, 12, true); expect(!S.all.some(s => s.placed), 'students out in the country');
  }
  console.log(`Students on foot: ${said.join(', ')} of ${MANY} round four places.`);
}

// Hollis filled in (towns.js; Finn, 2026-12-23: "downtown Hollis ... needs to be brought up to the standard of Wrenchburg"): laid late, it moves
// nothing, blocks no road and nobody's place to stand, and its streets are ridden from end to end. The island's seven smaller towns the same.
if (MAP_ID === 'fourwinds') {
  const COUNTRIES = { chalet: 1, machiya: 1, adobe: 1, shingle: 1, cay: 1 };        // these are drawn on a foot that goes down to the ground
  const { layTowns, STREET, TOWNS } = await import('./src/towns.js'), { locals } = await import('./src/locals.js');
  const held = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.TREES.length, world.ROCKS, world.WORKSHOPS, world.DROP_SPOTS, world.LITTER, world.WEEDS, locals().map(a => [a.x, a.z])]);
  const was = held(), n = world.BUILDINGS.length;
  layTowns();
  const infill = world.BUILDINGS.slice(n), first = world.BUILDINGS.slice(0, n);
  expect(held() === was, "filling the towns in moved something");
  const near = (b, x, z, by) => Math.abs(x - b.x) < b.w / 2 + by && Math.abs(z - b.z) < b.d / 2 + by;
  for (const b of infill) {
    expect(!first.some(q => Math.abs(q.x - b.x) < (q.w + b.w) / 2 && Math.abs(q.z - b.z) < (q.d + b.d) / 2), `a new building at ${b.x}, ${b.z} stands in an old one`);
    for (const [k, list] of Object.entries({ stash: world.STASHES, cap: world.CAPS, plate: world.PLATES, sight: world.SIGHTS, litter: world.LITTER, drop: world.DROP_SPOTS, workshop: world.WORKSHOPS, local: locals() }))
      for (const o of list) { const [x, z] = Array.isArray(o) ? o : [o.x, o.z]; expect(!near(b, x, z, 0.8), `a ${k} at ${x}, ${z} is inside the new building at ${b.x}, ${b.z}`); }
    const hs = [-1, 1].flatMap(i => [-1, 1].map(j => height(b.x + i * b.w / 2, b.z + j * b.d / 2)));
    expect(Math.max(...hs) - Math.min(...hs) < (b.front.kind in COUNTRIES ? 0.7 : 0.4), `the new building at ${b.x}, ${b.z} stands on a slope`);
  }
  for (const [x0, z0, x1, z1] of [[-106, 0, 106, 0], [-104, -6.4, 104, -6.4], [-104, 6.6, -15, 6.6], [6, 6.6, 104, 6.6], [0, -66, 0, 46],
    [-437, -796.6, -382, -801.6], [56.4, -930, 56.4, -919], [879, 81.4, 891, 81.4], [1286, 250, 1306, 250], [122.8, 840, 122.8, 867], [-952, 250.6, -941, 250.6], [-972.6, 233, -970.4, 253], [-1361, -341, -1361, -328]]) {      // the roads, and a line along each sidewalk with room to swing round a tree
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; let stuck = null;
    for (let t = 0; t < L; t += 0.5) if (![0, -1, 1, -2, 2].some(o => { const x = x0 + ux * t - uz * o, z = z0 + uz * t + ux * o; return !world.blocked(x, z, 0.5, height(x, z)); })) stuck ??= t;
    expect(stuck === null, `Towns: no way along the street from ${x0}, ${z0} at ${stuck} m`);
  }
  const seats = STREET.benches.filter(([x, z, a]) => world.walkBlocked(x + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8, height(x, z)));
  expect(!seats.length, `town benches with no room in front: ${seats}`);
  const { S, doors, wares } = await counters();
  // Matt (bespoke.js; Finn, 2026-12-24): a cut and a cloth, half down, a ride, and it is yours; one thing at a time; nobody else sells it.
  {
    const B = await import('./src/bespoke.js'), A = await import('./src/apparel.js'), E = await import('./src/economy.js'), { RIDER } = await import('./src/saves.js'), d = doors.find(q => q.sign === B.MATT.brand);
    const s = { odo: 100, bought: [], closet: [...Object.values(A.START)], kit: { ...A.START } }, all = B.PIECES.length, look = () => d.shop.stock(s), got = [];
    expect(d && Math.hypot(B.MATT.x - d.x, B.MATT.z - d.z) < 3 && !world.walkBlocked(B.MATT.x, B.MATT.z, height(B.MATT.x, B.MATT.z)) && [B.MATT.table, B.MATT.rail].every(([x, z]) => world.walkBlocked(x, z, height(x, z))), 'Matt does not stand by his door, or his table is not solid');
    expect(new Set(B.PIECES.map(p => p.id)).size === all && [...B.SHIRTS, ...B.PIECES].every(p => A.CLOTH[p.id] === p && p.late && p.stock === 'maker' && p.slot in A.KIT) && Object.values(B.MATT.who.kit).every(id => id === 'none' || A.CLOTH[id]) && RIDER.includes('bespoke'), 'what Matt makes is not among the clothes, or his orders not the rider\'s');
    const hi = d.shop.hello(s), made = look().filter(o => o.more && /^Have/.test(o.name));
    expect(hi.includes(B.MATT.name) && d.shop.hello(s) !== hi && made.length === Object.keys(B.CUTS).length && look().filter(o => o.key).length === 2 && B.SHIRTS.every(p => look().some(o => o.name === `${p.brand} ${p.name}`)), 'Matt does not say who he is once, offer every cut, or have two things on the rail');
    made[0].more()[1].give(s);
    expect(s.bespoke.id && !look().some(o => /^Have/.test(o.name)) && look()[0].wait && !look()[0].give && !B.ready(s), 'Matt takes a second order, or has the first done at once');
    s.odo += B.WAIT; look()[0].give(s); got.push(s.closet.at(-1));
    expect(s.bespoke.id === null && s.bespoke.n === 1 && s.kit[A.CLOTH[got[0]].slot] === got[0] && look().some(o => /^Have/.test(o.name)) && B.ADMIRED.includes(A.remarkOn(s, 0)), 'what Matt made is not yours, on you and remarked on');
    for (let k = 0; k < 3; k++) for (const shop of [0, 1, 2]) expect(!E.rack(shop, { ...s, odo: k * 4000 }).some(o => A.CLOTH[o.id].stock === 'maker'), 'another shop sells what Matt makes');
    s.closet = [...s.closet, ...B.SHIRTS.map(p => p.id), ...B.PIECES.map(p => p.id)]; look()[0].more()[0].give(s); expect(look().length === 1 && B.tamaColour(s) === B.TAMAS.black[1] && look()[0].more().length === 2, 'Matt sells you what you have');
    console.log(`Matt: ${B.SHIRTS.length} PDOX shirts and ${all} pieces, ${Object.keys(B.CUTS).length} cuts in ${Object.keys(B.CLOTHS).length} cloths, each ${(B.WAIT / 1609.344).toFixed(1)} miles of riding to make.`);
  }
  for (const b of infill) if (b.front.sign) expect(doors.some(d => d.b === b), `${b.front.sign} has a sign and no counter`);
  for (const d of doors) expect(!world.walkBlocked(d.x, d.z, height(d.x, d.z)), `nobody can stand at the door of ${d.b.front.sign}`);
  for (const t of TOWNS) for (const b of t.buildings) if (b.front?.kind in COUNTRIES) for (const q of world.BUILDINGS) if (q !== b) expect(Math.abs(q.x - b.x) > (q.w + b.w) / 2 || Math.abs(q.z - b.z) > (q.d + b.d) / 2, `${t.name}: two buildings in one place at ${b.x}, ${b.z}`);
  console.log(`Towns: ${TOWNS.map(t => `${t.name} ${t.buildings.filter(b => b.front?.sign).length}`).join(', ')} shops; ${infill.length} buildings put up in the gaps, ${doors.length} counters with ${wares} things on them in three visits, ${STREET.benches.length} benches.`);
}

// Redrock's carved lines (swoops.js; Finn, 2026-12-24: "super like swoopy and fun with lots of banked turns"): laid late, they move nothing and leave the
// ground of every other trail and find as it was; each is ridden end to end at 11 to 25 mph without a brake, a crash, a hop or leaving the line.
{
  const { laySwoops, PILES } = await import('./src/swoops.js'), { lightBerms } = await import('./tools/slam.mjs'), { rideLine } = await import('./tools/swoopride.mjs'), P = await import('./src/physics.js');
  world.layTowers();
  const things = [...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.SIGHTS, ...world.WORKSHOPS, ...world.BUILDINGS, ...world.DROP_SPOTS, ...world.WEEDS].map(o => [o.x ?? o[0], o.z ?? o[1]]), was = things.map(q => height(...q));
  const held = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.WORKSHOPS, world.DROP_SPOTS, world.LITTER, world.WEEDS, world.BUILDINGS, world.BERMS.length]), had = held(), paths = PATHS.map(p => [p, p.pts.join()]), rode = [];
  const segments = world.SEGMENTS.length, lines = laySwoops().filter(l => l.path), banks = world.CARVED.flatMap(l => l.berms);
  expect(held() === had && paths.every(([p, s], i) => PATHS[i] === p && p.pts.join() === s), 'carving the lines moved something');
  things.forEach((q, i) => expect(Math.abs(height(...q) - was[i]) < 0.3, `the ground under something at ${q} went ${(height(...q) - was[i]).toFixed(2)} m`));
  expect(world.SEGMENTS.length === segments + lines.length, 'a carved line has no sprint');
  for (const l of lines) for (const pace of [5, 7, 9, 11]) {
    const r = rideLine(world, P, l, pace);
    rode.push(r);
    expect(!r.crash && r.worst < 3 && r.air < 0.4 && r.braked < 0.03, `${l.name} at ${pace} m/s: ${r.crash ?? ''} ${r.worst.toFixed(1)} m off, ${r.air.toFixed(2)} s in the air, ${Math.round(r.braked * 100)}% braked`);
  }
  // Come into any of its banks at 20 mph with the stick held right over, or a third over, and you stay on it; and none of the boulders stands in a trail.
  const over = lines.length ? [1, 0.3].flatMap(stick => lightBerms({ ...world, BERMS: banks }, P, 9, stick)).filter(r => r.over).length : 0;
  expect(!over, `${over} times a carved bank let a bike slide off its top at 9 m/s`);
  for (const [x, z, w, d] of PILES.flatMap(p => p.boxes)) { const gap = world.nearestPath(x, z)[0] - Math.hypot(w, d) / 2; expect(gap > 2.5, `a boulder at ${x}, ${z} is ${gap.toFixed(1)} m from a trail`); }
  if (lines.length) console.log(`\nCarved lines: ${lines.map(l => `${l.name} ${l.pts.length * 2} m`).join(', ')}; ${banks.length} banks; at 5 to 11 m/s at most ${Math.max(...rode.map(r => r.worst)).toFixed(1)} m off the line, ${Math.max(...rode.map(r => r.air)).toFixed(2)} s in the air`);
}

// Water lies in its banks (sinkwater.js; Finn, 2026-12-25: "Ponds also seem to like float out of the water. Same with rivers"): it goes down, never up,
// moves nothing, leaves every trail's own ground, and hardly any bank is left under the surface but at a fall's lip.
{
  world.layTowers();                                     // (as main.js does just before)
  const S = await import('./src/sinkwater.js'), Bo = await import('./src/boats.js'), Sw = await import('./src/swim.js'), { falls } = await import('./src/falls.js');
  const still = () => world.WATERS.filter(w => !w.tidal), under = list => S.banks(list).filter(h => h < 0).length / Math.max(1, S.banks(list).length);
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, world.TREES.length, PATHS.map(p => p.pts), Bo.launches().map(l => [l.x, l.z]), Sw.holes().map(h => [h.x, h.z])]);
  const tread = () => PATHS.flatMap(p => p.pts.filter((_, i) => i % 6 === 0).map((x, i) => [x, p.pts[i * 6 + 1]])).filter(([x, z]) => surfaceAt(x, z) !== 'water').map(q => height(...q));
  const had = all(), trod = tread(), levels = world.WATERS.map(w => w.y), F = falls().map(f => [f.x, f.z]), before = under(still()), t0 = performance.now(), sunk = S.sinkWaters(), ms = performance.now() - t0, after = under(still());
  expect(all() === had && S.sinkWaters() === sunk, 'sinking the water moved something');
  expect(sunk.every((d, i) => d >= 0 && d <= 1.2 + 1e-6 && Math.abs(levels[i] - d - world.WATERS[i].y) < 1e-9), 'a water rose, or went down too far');
  const now = tread(), worst = Math.max(...trod.map((h, i) => Math.abs(h - now[i])));
  expect(worst < 0.05, `the banks changed a trail's own ground by ${worst.toFixed(2)} m`);
  expect(falls().length >= F.length && F.every(([x, z]) => falls().some(f => Math.hypot(f.x - x, f.z - z) < 1)), `${F.length} waterfalls, ${falls().length} once the water had sunk`);
  expect(after < 0.12 && after <= before, `${(after * 100).toFixed(0)}% of the banks are still under the water beside them`);
  for (const l of Bo.launches()) expect(world.WATERS.some(w => w.y === l.y), `the launch on ${l.name} is not at the water's level`);
  for (const h of Sw.holes()) expect(world.WATERS.some(w => w.y === h.wy) && h.y >= h.wy + 1.7, `${h.name} is not hung for the water's level`);
  console.log(`Water in its banks: ${sunk.filter(d => d > 0).length} of ${sunk.length} waters went down, at most ${Math.max(0, ...sunk).toFixed(2)} m; ${(before * 100).toFixed(0)}% of the banks were under the surface beside them, ${(after * 100).toFixed(0)}% are now; ${ms.toFixed(0)} ms.`);
}

// Nothing grows through what is built (clearance.js; Finn, 2026-12-22: "some trees are growing through buildings and stations"): once it has been
// over the map no tree's trunk or crown reaches into a building, station, viaduct, bridge, sight or gate, but one a race plate is nailed to;
// nothing else is gone or moved, and only a handful of trees are. Since 2026-12-25 (Finn: "a light or something being covered by a tree") also the street lights and
// their wires, lanterns, walls and rails, street furniture, chairlift lines, the rail bike's line, waterfalls, finds, race plates and boulders.
{
  const { built, clearThings, grownIn, treeIn, plateAt } = await import('./src/clearance.js'), { locals } = await import('./src/locals.js');
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, locals().map(a => [a.x, a.z])]);
  const plated = () => world.PLATES.filter(p => world.TREES.some(t => Math.hypot(t[0] - p.x, t[1] - p.z) < 1.5)).length;
  world.layTowers(); layCozy();
  (await import('./src/treespot.js')).layTree();
  const had = all(), n = world.TREES.length, nailed = plated(), t0 = performance.now(), gone = clearThings(paintLairs), ms = performance.now() - t0, left = grownIn();
  expect(all() === had && plated() === nailed, 'clearing the trees off what is built took or moved something else');
  expect(!left.length, `${left.length} trees grow through something: ${left.slice(0, 5).map(([t, b]) => `a ${b.k} at ${t[0].toFixed(0)}, ${t[1].toFixed(0)}`).join('; ')}`);
  expect(n - world.TREES.length < Math.max(40, n * 0.01), `${n - world.TREES.length} of ${n} trees taken off what is built`);
  const by = (x, z, r) => world.TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < r);
  for (const [k, x, z] of world.PIECES) if (k === 'lamppost') expect(!by(x, z, 0.8), `a tree stands in the street light at ${x}, ${z}`);
  for (const s of world.STASHES) expect(!by(s.x, s.z, 0.8), `a tree stands in the stash at ${s.x}, ${s.z}`);
  for (const p of world.PLATES) { const [up, out] = plateAt(p); expect(up > 0.5 && up <= 1.5 && out < 2.5, `a race plate hangs ${up} m up and ${out} m out`); }
  { const R = await import('./src/railbike.js'), D = world.RAILBIKE; if (D) { const line = R.lineOf(D.line); for (const o of world.SIGHTS) if (!o.on) { const { d } = line.near(o.x, o.z), y = height(o.x, o.z); expect(d > 3.4 && (d > 6 || [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([i, j]) => Math.abs(height(o.x + i, o.z + j) - y) < 0.5)), `${o.name} stands on the rail bike's line, or on the edge of a drop`); } } }
  if (MAP_ID === 'homespoke') { const W = await import('./src/homeWeather.js'); for (let s = 0; s < W.RUN_LONG; s += 2) { const p = W.runAt(s); expect(!world.TREES.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < W.RUN_HALF), `a tree in the sled run, ${s} m down`); } }
  // The rule itself: a big broadleaf 3 m from a wall reaches over it (trees are narrower in some country), one 9 m off does not, and a house in the way of nothing but its trunk is hit too.
  const flat = { k: 'wall', x: 0, z: 0, s: 0, c: 1, hw: 2, hd: 2, y0: height(5, 0) - 1, y1: height(5, 0) + 14 };
  expect(treeIn([5, 0, 2, 1], [flat]) && !treeIn([11, 0, 2, 1], [flat]) && treeIn([2.2, 0, 1, 1], [{ ...flat, y1: height(2.2, 0) + 2 }]) && !treeIn([4, 0, 1, 1], [{ ...flat, y1: height(4, 0) + 2 }]), 'a crown is not measured right');
  console.log(`\nNothing grows through what is built: ${built().length} boxes, ${n - world.TREES.length} of ${n} trees out (${Object.entries(gone.felled).map(([k, c]) => `${k} ${c}`).join(', ')}), ${gone.bushes} bushes and ${gone.plants} plants, in ${ms.toFixed(0)} ms.`);
}

// What is built over the ground to stand on (floors.js): the top of its boards is the ground there, for a bike, for feet and for who stands about, on
// every porch, platform, dock, pad and deck; you get up onto it, off it and under it without a jolt; and no trail is in its way.
{
  const F = await import('./src/floors.js'), { stepWalker, createWalker } = await import('./src/footwork.js'), { PEOPLE } = await import('./src/people.js'), { STATION } = await import('./src/venues.js');
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, world.TREES.length, PATHS.map(p => p.pts)]), had = all(), t0 = performance.now();
  const floors = F.layFloors(), ms = performance.now() - t0, at = f => `${f.k} at ${f.x.toFixed(0)}, ${f.z.toFixed(0)}`, count = k => floors.filter(f => f.k === k).length, bad = { off: [], ride: [], foot: [], trail: [] };
  expect(all() === had && F.layFloors() === floors, 'laying the floors moved something');
  if (process.env.MAP === 'homespoke') {           // the Captain's quay in the second story, now that there are boards to stand on
    const Fi = await import('./src/fishing.js');
    for (const [x, z] of [[-384, 440], [-386, 440], [-382, 440], [-384, 445], [-380, 440], [-378, 436]]) { const c = Fi.bankNear(x, z), f = c && Fi.faceWater(c, 24); expect(f && Fi.openWater(f, f.yaw, 24) >= 14, `fishing: from ${x}, ${z}, by the Captain at the harbor, there is no room to cast`); }
  }
  (await import('./src/bogland.js')).layBogs(); (await import('./src/forage.js')).layForage(); (await import('./src/secrets.js')).layRing(); (await import('./src/brass.js')).layBrass(); (await import('./src/sightlines.js')).clearSights(MAP_ID);   // and what there is to pick, on what is left open (main.js does this last too)
  // The brass out in the country (brass.js): as many plates as were found, each on dry open ground off the trails and out of people's way, seen from the
  // trail it was hung for, and rung from there by every rifle with the mark for the distance on its middle.
  {
    const { BRASS, SPOTS, shotAtPlate, inSight } = await import('./src/brass.js'), { RIFLES } = await import('./src/gear.js'), bad = [];
    for (const b of BRASS) {
      const [d, p] = world.nearestPath(b.x, b.z), at = `the brass at ${b.x}, ${b.z}`;
      if (world.surfaceAt(b.x, b.z) === 'water' || world.blocked(b.x, b.z, 0, undefined, 0.5)) bad.push(`${at} is in something`);
      if (d - p.half < 5) bad.push(`${at} is on a trail`);
      if (!inSight(...b.from, b)) bad.push(`${at} can't be seen from its trail`);
      for (const [id, g] of Object.entries(RIFLES)) if (shotAtPlate(b, ...b.from, g) > b.r) bad.push(`${id} misses ${at}`);
    }
    expect(BRASS.length >= 10 && BRASS.length === SPOTS[MAP_ID].length, `only ${BRASS.length} brass targets on ${MAP_ID}`);
    expect(!bad.length, bad.join('; '));
    console.log(`Brass out in the country: ${BRASS.length} plates, ${Math.round(Math.min(...BRASS.map(b => Math.hypot(b.x - b.from[0], b.z - b.from[1]))))} to ${Math.round(Math.max(...BRASS.map(b => Math.hypot(b.x - b.from[0], b.z - b.from[1]))))} m from their trails`);
  }
  expect(count('porch') === 2 * world.BUILDINGS.filter(b => b.porch).length && count('ramp') === world.GLIDERS.length && count('helipad') === (world.HELIPAD ? 1 : 0) + world.FAR.filter(h => h.kind !== 'dock').length
    && count('lift') === world.LIFTS.filter(l => world.liftKind(l) !== 'cable').reduce((n, l) => n + (l.stops?.length ?? 0), 0) && (!STATION || STATION.depot || count('station') > 4), 'a porch, ramp, pad, lift station or platform has no floor');
  const top = f => Math.max(...floors.filter(g => !g.over && Math.hypot(...[g.x - f.x, g.z - f.z]) < 14 && world.onFloor(f.x, f.z) && inFloor(g, f.x, f.z)).map(g => g.y)), tried = {};
  for (const f of floors) {
    if (f.over) continue;                            // a railway's deck, high over everything: it has a check of its own, below
    const y = height(f.x, f.z), ground = height(f.x, f.z, false);
    if (!world.onDeck(f.x, f.z) && y > Math.max(ground, top(f)) + 0.12 || y < f.y - 0.02 && !world.BRIDGES.some(b => Math.hypot(b.a[0] - f.x, b.a[1] - f.z) < b.len)) bad.off.push(`${at(f)} ${(y - f.y).toFixed(2)}`);
    if (y - ground > 3) { const was = world.feetAt(ground); if (height(f.x, f.z) > Math.max(ground, ...floors.filter(g => g.y < ground + 3 && inFloor(g, f.x, f.z)).map(g => g.y)) + 0.05) bad.off.push(`${at(f)}: lifted from under it`); world.feetAt(was); }
    if ((tried[f.k] = (tried[f.k] ?? 0) + 1) > 8) continue;
    // Ridden at from both ends and both sides, at a walk and at 25 km/h: on top of it, or stopped by its side, never in it or thrown off it.
    for (const side of [0, 1, 2, 3]) for (const v of [3, 7]) {
      const a = Math.atan2(f.s, f.c) + side * Math.PI / 2, far = (f.r ?? (side % 2 ? f.hw : f.hd)) + 3, x = f.x - Math.sin(a) * far, z = f.z - Math.cos(a) * far;
      if (blocked(x, z, 0, height(x, z)) || surfaceAt(x, z) === 'water') continue;
      const b = createBike(x, z, a, world); b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
      let up = 0, sunk = 0;
      for (let t = 0; t < 2 * far / v; t += DT) { stepBike(b, { ...NEUTRAL }, DT, world); const g = height(b.x, b.z); if (world.onFloor(b.x, b.z)) { up = Math.max(up, b.y - g); sunk = Math.max(sunk, g - b.y); } }
      if (up > 0.35 || sunk > 0.05 || b.crashed) bad.ride.push(`${at(f)} at ${v} m/s: ${up.toFixed(2)} up, ${sunk.toFixed(2)} down`);
    }
    // And walked up onto, from whichever side lets you.
    let best = Infinity;
    for (let i = 0; i < 8 && best > 0.03; i++) {
      const a = i * Math.PI / 4, far = Math.max(f.r ?? 0, f.r ? 0 : Math.hypot(f.hw, f.hd)) + 1.5, me = createWalker(f.x - Math.sin(a) * far, height(f.x - Math.sin(a) * far, f.z - Math.cos(a) * far), f.z - Math.cos(a) * far);
      for (let t = 0; t < far / 2 && Math.hypot(me.x - f.x, me.z - f.z) > 0.3; t += DT) stepWalker(me, { dx: Math.sin(a), dz: Math.cos(a), m: 1, run: false, jump: false }, DT, { stand: world.standOn, blocked: world.walkBlocked });
      if (Math.hypot(me.x - f.x, me.z - f.z) < 0.4) best = Math.min(best, Math.abs(me.y - height(me.x, me.z)) + (world.onFloor(me.x, me.z) ? 0 : 1));
    }
    if (best > 0.03 && best < Infinity) bad.foot.push(`${at(f)} ${best.toFixed(2)}`);
  }
  // The middle of every trail is left as it was, but for a launch or a pad that lies across it.
  for (const p of PATHS) for (let i = 0; i < p.pts.length; i += 2) { const [x, z] = [p.pts[i], p.pts[i + 1]], f = world.onFloor(x, z, 0.4), up = f && height(x, z) - height(x, z, false); if (up > 0.2 && f.k !== 'ramp') bad.trail.push(`${at(f)} ${up.toFixed(2)} over ${p.name}`); }
  for (const p of PEOPLE) if (Math.abs(p.y - height(p.x, p.z)) > 0.01) bad.off.push(p.name);
  expect(!bad.off.length, `not stood on top of: ${bad.off.slice(0, 6).join('; ')}`); expect(!bad.ride.length, `ridden badly over: ${bad.ride.slice(0, 6).join('; ')}`);
  expect(!bad.foot.length, `walked into, not onto: ${bad.foot.slice(0, 6).join('; ')}`); expect(!bad.trail.length, `in a trail's way: ${bad.trail.slice(0, 6).join('; ')}`);
  console.log(`\nFloors to stand on: ${Object.keys(tried).map(k => `${count(k)} ${k}`).join(', ')}, laid in ${ms.toFixed(0)} ms.`);
}

// High Flange's railway on its arches (viaduct.js): over every way and roof with room under it, no pier in anything; to whoever is under it, it isn't there, up on it, it is what you
// ride on; and hopped onto at the top, its rail carries you the whole of it.
if (world.VIADUCT) {
  const { VIA, alongVia, alongside, GAUGE, SINK } = await import('./src/viaduct.js'), { layGrinds } = await import('./src/grindspots.js'), { bigKeep } = await import('./src/golfkeep.js'); layGrinds(bigKeep(paintHerds, paintLairs));
  let room = Infinity, over = '', lifted = 0;
  for (const p of PATHS) for (let i = 0; i < p.pts.length; i += 2) { const q = alongside(p.pts[i], p.pts[i + 1], p.half + 3); if (!q || q.s < 60 || q.s > VIA.len - 60) continue; const y = alongVia(q.s)[2] - SINK - 0.75 - height(p.pts[i], p.pts[i + 1]); if (y < room) { room = y; over = p.name; } }
  for (let s = 40; s < VIA.len - 40; s += 9) { const [x, z, y] = alongVia(s), g = height(x, z, false), was = world.feetAt(g, x, z); if (Math.abs(height(x, z) - g) > 0.6) lifted++; world.feetAt(y, x, z); if (Math.abs(height(x, z) - y + SINK) > 0.03) lifted++; world.feetAt(null); if (height(x, z) > g + 0.6) lifted++; world.feetAt(was); }
  const shut = VIA.piers.filter(p => { const [d, q] = world.nearestPath(p.x, p.z); return d - q.half < 1.2 || world.surfaceAt(p.x, p.z) === 'water'; }), roofs = world.BUILDINGS.filter(b => { const q = alongside(b.x, b.z, 3 + Math.hypot(b.w, b.d) / 2); return q && alongVia(q.s)[2] - 2 < height(b.x, b.z, false) + (b.h || 5) + 1; });
  expect(room > 3, `only ${room.toFixed(1)} m under the railway over ${over}`); expect(!lifted, `the railway's deck is there from below, or not from above, at ${lifted} places`);
  expect(!shut.length && !roofs.length, `the railway stands in a way (${shut.length} piers) or on a roof (${roofs.length})`);
  const [x, z, , ux, uz] = alongVia(4), b = createBike(x - uz * GAUGE, z + ux * GAUGE, Math.atan2(ux, uz), world); b.y = alongVia(4)[2] - SINK; b.vx = ux * 6; b.vz = uz * 6;
  let far = 0, slow = 99, fast = 0, t = 0;
  for (; t < 240 && !(far && !b.grind); t += DT) { world.feetAt(b.y, b.x, b.z); stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: t >= 0.5 && t < 0.5 + DT ? 1 : 0, hopHeld: b.vy > 0 ? 1 : 0 }, DT, world); if (b.grind) { far = b.grind.run; slow = Math.min(slow, b.grind.v); fast = Math.max(fast, b.grind.v); } }
  world.feetAt(null);
  expect(far > VIA.len - 30 && !b.crashed, `the railway's rail let go after ${far.toFixed(0)} of ${VIA.len.toFixed(0)} m`);
  console.log(`\nThe railway: ${VIA.len.toFixed(0)} m on ${VIA.piers.length} piers, at least ${room.toFixed(1)} m of room under it (${over}); its rail slid end to end in ${t.toFixed(0)} s, ${(slow * 2.237).toFixed(0)} to ${(fast * 2.237).toFixed(0)} mph.`);
}
// The crews of High Flange (crews.js, docs/crews.md): their missions run in order and count once, skipped ones too; the last hangs a lamp, and three lamps stop the 4:10; where they wait can be ridden to; the
// platform the lamps hang on can be walked up to and is not there for whoever is under it; and a board in a story game is only yours once somebody has held one out.
{
  const C = await import('./src/crews.js'), { RIDER } = await import('./src/saves.js'), s = {}; let ins = 0;
  for (const c of C.CREWS) { expect(!C.did(s, c.id, c.missions[1].id) && !C.done(s, c.id), `${c.name}: its second mission counted before its first`); for (const m of c.missions) { expect(C.goal(s, c.map)?.mission === m && (m.road || m.offer), `${c.name}: "${m.id}" has no way in`); if (C.did(s, c.id, m.id)) ins++; expect(!C.did(s, c.id, m.id) || C.isIn(s, c.id), `${c.name}: "${m.id}" counted twice`); } }
  expect(ins === C.CREWS.length && C.lamps(s).length === ins && !C.goal(s, 'highflange') && RIDER.includes('crews') && RIDER.includes('skate'), 'getting in with a crew'); expect(new Set(C.CREWS.map(c => c.hook)).size === C.CREWS.length && C.CREWS.every(c => c.hook >= 0 && c.hook < C.HOOKS), 'two lamps on one hook');
  expect(C.past(0) === 1 && C.past(1) < 1 && C.past(2) < C.past(1) && C.past(C.STOPS) === 0, 'how the lamps slow the 4:10');
  expect(C.mayBoard({}, false, 'dropout', true) && !C.mayBoard({}, false, 'fourwinds', false) && !C.mayBoard({}, true, 'highflange', true) && C.mayBoard({ crews: { road: { n: 1 } } }, true, 'highflange', true) && !C.mayBoard({ crews: { road: { n: 4 } } }, true, 'fourwinds', false) && C.mayBoard(s, true, 'fourwinds', false), 'who may get a board out');
  if (MAP_ID === 'highflange') {
    const { DEAD, beside } = await import('./src/viaduct.js'), road = PATHS.find(p => p.name === 'Long Spoke Road');
    for (const c of C.CREWS) for (const m of c.missions) { const [x, z] = m.at, [d, p] = world.nearestPath(x, z); expect(!world.blocked(x, z) && world.surfaceAt(x, z) !== 'water' && (d < p.half + 9 || STAGES_NEAR(x, z)), `${c.name}: "${m.name}" starts at ${x}, ${z}, where nobody can get to`); }
    expect(road && road.half > 3.5, 'the crew has no road'); let y = null, up = 0, gaps = 0;
    for (let q = DEAD.foot + 2; q > DEAD.from + 1; q -= 0.25) { const [x, , z] = beside(q, DEAD.in + DEAD.wide / 2), was = y ?? height(x, z, false); world.feetAt(was, x, z); const now = height(x, z); if (y !== null && Math.abs(now - y) > 0.45) gaps++; y = now; up = Math.max(up, now - height(x, z, false)); world.feetAt(null); }
    expect(!gaps && up > 2, `the platform with no number: ${gaps} steps too high on the way up, ${up.toFixed(1)} m at the top`);
    const [x, , z] = beside(DEAD.mid, (DEAD.in + DEAD.out) / 2); world.feetAt(height(x, z, false), x, z); expect(height(x, z) < height(x, z, false) + 0.3, 'the platform is there from under it'); world.feetAt(null);
    console.log(`The crews: ${C.CREWS.map(c => `${c.name}, ${c.missions.length} missions`).join('; ')}; the platform is ${up.toFixed(1)} m up and walked to from the grass.`);
  }
}
function STAGES_NEAR(x, z) { return world.STAGES.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 12); }
// Ground and views kept for cutscenes (places.stages, sightlines.js; Finn, 2026-12-26: "make sure nothing overlaps for cutscenes"): after everything is laid, nothing stands on one or in front of it.
if (world.STAGES.length) {
  const { stageOf } = await import('./src/sightlines.js'), V = await import('./src/venues.js'), { MOTELS } = await import('./src/motels.js'), { FIELDS } = await import('./src/paintball.js'), { CAMPSITES } = await import('./src/camp.js'), { CLUB } = await import('./src/clubs.js'), bad = [];
  const look = (what, x, z, pad = 0) => { const s = Number.isFinite(x + z) && stageOf(x, z, pad); if (s) bad.push(`${what} at ${x.toFixed(0)}, ${z.toFixed(0)} is in ${s.n}`); };
  for (const t of world.TREES) look('a tree', t[0], t[1], 1); for (const b of world.BUILDINGS) look('a building', b.x, b.z, Math.min(b.w, b.d) / 2); for (const r of world.ROCKS) if (r[3] > 1.2 || (r[2] > 0.6 && world.STAGES.some(s => Math.hypot(r[0] - s.x, r[1] - s.z) < s.r))) look('a rock', r[0], r[1]);   // a view goes over a low one
  for (const l of world.LOGS) if (world.STAGES.some(s => Math.hypot(l[0] - s.x, l[1] - s.z) < s.r + 2)) look('a log', l[0], l[1]); for (const j of world.JUMPS) look('a jump', j[0], j[1], j[3] / 2); for (const c of V.COURSES) for (const h of c.holes) { look('a tee', ...h.tee, 1); look('a basket', ...h.basket, 1); }
  for (const R of [V.RANGE, ...V.WILD_RANGES].filter(Boolean)) for (const c of R.cans) look('a target', c[0], c[2]); for (const m of MOTELS) look('an inn', m.x, m.z, 9); for (const f of FIELDS) look('a paintball field', f.x, f.z, 16); for (const c of CAMPSITES) look('a campsite', c.x, c.z, 4);
  for (const l of world.LIFTS) for (const e of [l.from, l.to]) { const s = stageOf(e[0], e[1], 5); if (s && Math.hypot(e[0] - s.x, e[1] - s.z) < 60) look('a lift station', e[0], e[1], 5); } for (const g of world.GRINDS) if (g.laid) look(`a ${g.kind}`, ...[0, 2].map(k => g.pts[0][k])); if (CLUB.shop) look('the club', CLUB.shop.x ?? CLUB.shop.box.x, CLUB.shop.z ?? CLUB.shop.box.z, 6);
  expect(!bad.length, `${bad.length} things stand where a cutscene plays: ${bad.slice(0, 8).join('; ')}`);
  console.log(`Cutscenes: ${world.STAGES.length} places kept clear, with the view from each (${world.STAGES.map(s => s.n).join(', ')}).`);
}
function inFloor(g, x, z) { const dx = x - g.x, dz = z - g.z; return g.r ? Math.hypot(dx, dz) <= g.r : Math.abs(dx * g.c - dz * g.s) <= g.hw && Math.abs(dx * g.s + dz * g.c) <= g.hd; }

// Grinding (grind.js, grindspots.js; Finn, 2026-12-25: "you should probably also be able to grind rails", "more jibs and stuff"): laying what there is to
// grind moves nothing; ridden past or hopped past, a rail is not there; hopped onto, every one that was put in is slid along, from either end; and the ways off.
{
  const { layGrinds } = await import('./src/grindspots.js'), { nearest, at: spot, ready, DRAG } = await import('./src/grind.js'), { bigKeep } = await import('./src/golfkeep.js'), { TRICKS } = await import('./src/tricklist.js');
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, world.TREES, world.BUSHES.length, PATHS.map(p => p.pts), world.PLANTS.length]), had = all(), t0 = performance.now();
  const list = layGrinds(bigKeep(paintHerds, paintLairs)), ms = performance.now() - t0, laid = list.filter(g => g.laid), count = k => list.filter(g => g.kind === k).length;
  expect(all() === had && layGrinds() === list, 'laying the rails moved something');
  // On flat ground, by hand: a rail 20 m long and 42 cm up along z, the bike coming at 6 m/s.
  const rail = ready({ kind: 'rail', solid: true, pts: [[0, 0.42, 10], [0, 0.42, 30]] }), W = { ...flat('dirt'), GRINDS: [rail] }, hopAt = (x, inp = {}, after = {}, v = 6, w = W, still = {}) => {
    const b = createBike(x, 5, 0, w); b.vz = v; let on = 0, kind = '', trick = '', most = 0, crash = '';
    for (let t = 0; t < 7; t += DT) {
      const up = b.z > 9 - v * 0.12 && b.z < 9 - v * 0.12 + v * DT * 1.01 && !on && b.grounded;
      stepBike(b, { pedal: 0, brake: 0, steer: 0, hop: up ? 1 : 0, hopHeld: b.vy > 0 ? 1 : 0, ...(b.z > 8 && !on ? inp : on ? after(b) ?? {} : still) }, DT, w);
      if (b.grind) { on += DT; kind = b.grind.kind + (b.grind.back ? ', fakie' : ''); most = b.grind.run; }
      if (b.trick) { trick += b.trick; b.trick = ''; } if (b.crash && b.looped) crash = b.crash;
    }
    return { b, on, kind, trick, most, crash };
  }, none = () => ({});
  const straight = hopAt(0.1, {}, none), beside = hopAt(0.9, {}, none), toward = hopAt(0.9, { steer: 0.75 }, b => ({ steer: b.grind?.t < 0.3 ? 0.75 : 0 })), low = hopAt(0.9, { hop: 0, steer: 0 }, none);
  const popped = hopAt(0.1, {}, b => ({ hop: b.grind?.run > 8 ? 1 : 0, steer: b.grind?.run > 7.9 || !b.grind && !b.grounded ? 1 : 0 })), off = hopAt(0.1, {}, b => ({ steer: b.grind?.run > 5 || !b.grind && !b.grounded ? -1 : 0 })), stall = hopAt(0.1, {}, b => (b.stallT > 1 ? {} : { front: 1, rear: 1 }));
  expect(straight.on > 1 && straight.most > 15 && straight.trick === 'Long grind!' && !straight.crash, `a rail hopped straight onto: ${straight.most.toFixed(1)} m, ${straight.trick}`);
  expect(!beside.on && !low.on, 'a hop beside a rail with the stick centred was pulled onto it');
  expect(toward.on > 1 && /Chainring/.test(toward.kind) && !toward.crash, `steered onto a rail from 0.9 m: ${toward.kind} for ${toward.on.toFixed(1)} s ${toward.crash}`);
  expect(popped.most > 7.9 && popped.most < 9 && popped.b.x < -0.5 && !popped.crash, `popped off to the right: ${popped.b.x.toFixed(2)}, ${popped.crash}`);
  expect(off.most > 5 && off.most < 7 && off.b.x > 0.5 && !off.crash, `stepped off to the left: ${off.b.x.toFixed(2)}, ${off.crash}`);
  expect(/Rail stall!/.test(stall.trick), `both brakes on a rail: ${stall.trick || 'no stall'}`);
  for (const k of ['Pedal grind!', 'Chainring slide!', 'Long grind!', 'Fakie grind!', 'Rail stall!', 'Chainring stall!']) expect(TRICKS.some(t => k.startsWith(t[3])), `${k} is not on the trick list`);
  // Without a rail near, no number of the ride may change: a world that has some rides like one that hasn't.
  { const go = w => { const b = createBike(3, 0, 0.1, w); for (let i = 0; i < 900; i++) stepBike(b, { pedal: 1, brake: 0, steer: Math.sin(i / 40), hop: i % 97 === 0 ? 1 : 0, hopHeld: 1 }, DT, w); return [b.x, b.y, b.z, b.vx, b.vz, b.heading].join(); }; expect(go(W) === go(flat('dirt')) , 'a rail far off changes the ride'); }
  // The real ones. Hopped onto from both ends as a rider would, a bike length out; and past each along the trail at 25 km/h without touching it.
  const bad = [], runs = [];
  for (const g of laid) for (const way of [1, -1]) {
    const [x, y, z, ux, uz] = spot(g, way > 0 ? 0 : g.len), dx = ux * way, dz = uz * way, b = createBike(x - dx * 6, z - dz * 6, Math.atan2(dx, dz), world); b.vx = dx * 6; b.vz = dz * 6;
    let most = 0, hopped = false, hit = 0;
    for (let t = 0; t < 6; t += DT) {
      const u = (b.x - x) * dx + (b.z - z) * dz, go = !hopped && u > -1.6; hopped ||= go;
      stepBike(b, { pedal: !hopped ? 0.6 : 0, brake: 0, steer: 0, hop: go ? 1 : 0, hopHeld: 1 }, DT, world);
      if (b.grind) most = b.grind.run; if (u > g.len + 5) break;   // on past it nobody is steering
      if (u < g.len + 3) hit = Math.max(hit, b.hit); if (b.looped) { bad.push(`${g.kind} by ${g.trail}: ${b.crash}`); break; }
    }
    runs.push(most / g.len);
    if (most < g.len - 3.8 || hit > 2) bad.push(`${g.kind} by ${g.trail} at ${x.toFixed(0)}, ${z.toFixed(0)}, way ${way}: ${most.toFixed(1)} of ${g.len.toFixed(1)} m, hit ${hit.toFixed(1)}`);
  }
  expect(!bad.length, `rails that don't grind: ${bad.slice(0, 5).join('; ')}`);
  for (const p of PATHS) for (let i = 0; i < p.pts.length; i += 2) { const q = nearest(laid, p.pts[i], p.pts[i + 1], 1.2); if (q && p.name) { expect(false, `a ${q.g.kind} stands in ${p.name}`); break; } }
  // The ones that were there: got onto from the side you ride on, and off again to that side only.
  const there = list.filter(g => !g.laid), rode = {};
  for (const g of there) {
    const s = Math.min(g.len / 2, 8), [x, y, z, ux, uz] = spot(g, s);
    for (const side of g.inner ? [g.inner] : [1, -1]) {
      const v = 5, px = x - uz * side * 0.8 - ux * v * 0.3, pz = z + ux * side * 0.8 - uz * v * 0.3;
      if (world.blocked(px, pz, 0, height(px, pz))) continue;
      const b = createBike(px, pz, Math.atan2(ux, uz), world); b.vx = ux * v; b.vz = uz * v; let on = false, w = null;
      for (let i = 0; i < 200; i++) { stepBike(b, { pedal: 0, brake: 0, steer: b.grind?.t > 0.5 ? side : on ? 0 : -side * 0.5, lean: 1, hop: i === 2 ? 1 : 0, hopHeld: 1 }, DT, world); on ||= !!b.grind; }
      w = nearest([g], b.x, b.z, 9); (rode[g.kind] ??= [0, 0])[1]++; if (on) rode[g.kind][0]++;
      expect(!on || !g.inner || !w || w.v * g.inner > 0 || w.s <= 0.5 || w.s >= g.len - 0.5, `came off a ${g.kind} at ${x.toFixed(0)}, ${z.toFixed(0)} on the wrong side`);
    }
  }
  expect(laid.length >= 5 * SNUG, `only ${laid.length} rails, logs and ledges`);
  console.log(`\nTo grind: ${['rail', 'log', 'ledge', 'handrail', 'wall'].map(k => `${count(k)} ${k}`).join(', ')}, laid in ${ms.toFixed(0)} ms; hopped onto at 6 m/s, ${(runs.reduce((a, r) => a + r, 0) / (runs.length || 1) * 100).toFixed(0)}% of each slid; from the side: ${Object.entries(rode).map(([k, [a, n]]) => `${k} ${a} of ${n}`).join(', ') || 'none there'}. On the flat a rail takes ${(DRAG.rail * 9.8).toFixed(2)} m/s²: ${straight.most.toFixed(0)} m from 6 m/s.`);
}

// Skateparks, a ditch, paved downhills and ski runs (Dropout; parks.js, tools/build_dropout.mjs): you ride onto a park from the grass anywhere without a kerb,
// through and out of everything in it, the roads are as steep as they were meant to be and no steeper, and the ski runs are open from top to bottom.
if (world.PARKS) {
  const { stepBike, createBike } = await import('./src/physics.js'), { PARKS } = world;
  let kerb = 0, where = '', rides = 0, stuck = [], fastest = 0;
  for (const p of PARKS.parks) {
    for (const [along, half, across] of [[p.w, p.d / 2, 0], [p.d, p.w / 2, 1]]) for (let t = -along / 2 + 3; t <= along / 2 - 3; t += 1) for (const e of [-1, 1]) {
      const at = o => { const q = across ? [e * (half + o), t] : [t, e * (half + o)]; return height(...PARKS.world(p, ...q)); };
      for (let o = -0.4; o < 0.3; o += 0.2) { const step = Math.abs(at(o + 0.2) - at(o)); if (step > kerb) { kerb = step; where = `${p.n} ${across ? 'side' : 'end'} ${t.toFixed(0)}`; } }
    }
    // Rolled in from each side at 7 m/s and pedalled across, straight: still going, or out again, ten seconds on.
    for (const yaw of [0, 1, 2, 3]) for (const lane of [-0.25, 0, 0.25]) {
      const R = (yaw % 2 ? p.w : p.d) / 2 + 4, a = p.yaw + yaw * Math.PI / 2, side = lane * (yaw % 2 ? p.d : p.w), x = p.x - Math.sin(a) * R + Math.cos(a) * side, z = p.z - Math.cos(a) * R - Math.sin(a) * side;
      if (blocked(x, z)) continue;
      const b = createBike(x, z, a, world); b.vx = Math.sin(a) * 7; b.vz = Math.cos(a) * 7;
      let far = 0, still = 0, worst = 0;
      for (let t = 0; t < 10; t += DT) { const ox = b.x, oz = b.z; stepBike(b, { pedal: 1, brake: 0, steer: 0 }, DT, world); far += Math.hypot(b.x - ox, b.z - oz); fastest = Math.max(fastest, Math.hypot(b.vx, b.vz)); }
      rides++; if (far < 14 && !(isFinite(far) && blocked(b.x + Math.sin(a) * 1.2, b.z + Math.cos(a) * 1.2, 0.3))) stuck.push(`${p.n} ${yaw}/${lane} (${far.toFixed(0)} m)`);
      expect(isFinite(b.x + b.y + b.z) && b.y > height(b.x, b.z) - 0.6, `${p.n}: a bike ridden across it falls through`);
    }
  }
  const roads = PARKS.ways.filter(w => w.kind === 'road').map(w => { let top = 0, lie = 0; for (let i = 5; i < w.P.length; i++) top = Math.max(top, (w.P[i - 5][2] - w.P[i][2]) / (w.S[i] - w.S[i - 5])); for (const q of w.P) lie = Math.max(lie, Math.abs(height(q[0], q[1], false) - q[2])); return { n: w.n, top, lie, mean: (w.P[0][2] - w.P.at(-1)[2]) / w.S.at(-1), long: w.S.at(-1) }; });
  const runs = world.PISTES.map(({ n, w, pts }) => {
    const P = []; for (let i = 0; i < pts.length; i += 2) P.push([pts[i], pts[i + 1]]);
    let steep = 0, long = 0, trees = [...world.TREES, ...world.ROCKS].filter(t => P.some(q => Math.hypot(q[0] - t[0], q[1] - t[1]) < w - 2)).length, road = 0, up = 0;
    for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); long += L; if (surfaceAt(...P[i]) === 'road') road++; }
    for (let i = 5; i < P.length; i++) { let L = 0; for (let k = i - 4; k <= i; k++) L += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); const g = (world.landUnder(...P[i - 5]) - world.landUnder(...P[i])) / L; steep = Math.max(steep, g); up = Math.max(up, -g); }
    return { n, long, drop: height(...P[0]) - height(...P.at(-1)), steep, trees, road, up };
  });
  console.log(`\nSkateparks: ${PARKS.parks.length}, ${PARKS.grinds.length} edges and rails to grind; the worst step at an edge ${(kerb * 100).toFixed(0)} cm in 20 (${where}); ${rides} rides across, ${fastest.toFixed(0)} m/s at most, stopped: ${stuck.join(', ') || 'none'}`);
  for (const r of roads) console.log(`  ${r.n}: ${r.long.toFixed(0)} m at ${(r.mean * 100).toFixed(0)}%, ${(r.top * 100).toFixed(0)}% at the steepest; the ground is within ${(r.lie * 100).toFixed(0)} cm of the road as drawn`);
  for (const r of runs) console.log(`  ski run ${r.n}: ${r.long.toFixed(0)} m, down ${r.drop.toFixed(0)} m, ${(r.steep * 100).toFixed(0)}% at the steepest, climbs ${(r.up * 100).toFixed(0)}% at most, ${r.trees} trees or rocks in it, ${r.road} points on a road`);
  expect(kerb < 0.16, `a skatepark has a step ${(kerb * 100).toFixed(0)} cm high at its edge: ${where}`);
  expect(stuck.length <= rides * 0.1, `bikes stop in the skateparks: ${stuck.join(', ')}`);
  expect(roads.every(r => r.top < 0.2 && r.lie < 0.3), 'a paved downhill is too steep, or the ground is not where its road is drawn');
  expect(runs.length >= (world.VIADUCT ? 3 : 4) && runs.every(r => r.steep < 0.52 && !r.trees && r.road <= (world.VIADUCT ? 3 : 0) && r.up < 0.1), 'a ski run is too steep, climbs, or has trees or a road in it');
}
// Skateboards on an island's own ground (boardground.js, skating.js): down its first paved hill by the middle of the road with the wheels on it all the
// way, and an ollie on to each rail and ledge of its parks, which are the game's own rails.
if (world.PARKS) {
  const { makeGround, boardAt } = await import('./src/boardground.js'), { step, speed } = await import('./src/board.js'), { at: railAt } = await import('./src/grind.js');
  const g = makeGround(world), w = world.PARKS.ways.find(w => w.kind === 'road'), NONE = { lean: 0, tuck: 0, slide: 0, brake: 0 };
  if (w) {
    const b = boardAt(g, w.P[3][0], w.P[3][1], Math.atan2(w.P[4][0] - w.P[3][0], w.P[4][1] - w.P[3][1]), 3, { board: 'downhill' }), wrong = [];
    let i0 = 3, top = 0;
    for (let t = 0; t < 30; t += 1 / 60) {
      let best = 1e9; for (let k = Math.max(0, i0 - 2); k < Math.min(w.P.length, i0 + 30); k++) { const d = Math.hypot(w.P[k][0] - b.x, w.P[k][1] - b.z); if (d < best) { best = d; i0 = k; } }
      const v = speed(b), look = Math.min(w.P.length - 1, i0 + 3 + Math.round(v * 0.5)), want = Math.atan2(w.P[look][0] - b.x, w.P[look][1] - b.z), err = Math.atan2(Math.sin(want - b.chi), Math.cos(want - b.chi));
      step(b, { ...NONE, lean: Math.max(-1, Math.min(1, err * 2.2)), tuck: v < 16 ? 1 : 0, brake: v > 18 ? 1 : 0 }, 1 / 60, g); top = Math.max(top, speed(b));
      for (const e of b.events) if (e.fall || e.land) wrong.push(e.fall ?? 'left the ground');
    }
    expect(!wrong.length && i0 > 60 && top > 12, `a longboard down ${w.n} for half a minute: ${wrong.join(', ') || 'stayed on'}, ${Math.round(w.S[i0])} m down it, ${(top * 2.237).toFixed(0)} mph at the fastest`);
    console.log(`  a longboard rides ${w.n} on the island's own ground: ${Math.round(w.S[i0])} m in half a minute, ${(top * 2.237).toFixed(0)} mph at the fastest, wheels down all the way`);
  }
  const rails = world.GRINDS.filter(r => r.park && world.PARKS.parks.some(p => p.n === r.park)); let slid = 0; const not = [];
  for (const r of rails) {
    let did = false;
    for (const end of [0, 1]) {
      const [x0, , z0, ax, az] = railAt(r, end ? r.len - 0.3 : 0.3), ux = end ? -ax : ax, uz = end ? -az : az, sx = x0 - ux * 7 - uz * 0.5, sz = z0 - uz * 7 + ux * 0.5;
      if (world.surfaceAt(sx, sz) !== 'road') continue;
      const b = boardAt(g, sx, sz, Math.atan2(ux, uz), 5.5, { board: 'park' }); let popped = false;
      for (let t = 0; t < 2.5 && !did; t += 1 / 60) { const d = (x0 - b.x) * ux + (z0 - b.z) * uz, pop = !popped && d < 1.6; if (pop) popped = true; step(b, { ...NONE, crouch: d < 3.5 && !popped ? 1 : 0, pop }, 1 / 60, g); if (b.rail && b.rail.run > 1) did = true; }
      if (did) break;
    }
    did ? slid++ : not.push(`${r.park}'s ${r.kind}`);
  }
  expect(slid >= rails.length * 0.7, `a park board gets on to ${slid} of the parks' ${rails.length} rails and ledges with an ollie from the flat beside them (not ${not.join(', ')})`);
  console.log(`  a park board ollies on to ${slid} of the parks' ${rails.length} rails and ledges from the flat beside them${not.length ? ` (the rest start up steps or over a bowl: ${not.join(', ')})` : ''}`);
}

// Skiing (ski.js, pistes.js, railslide.js; Finn, 2026-12-26: "it becomes winter and the trails look perfect ... rails should work for everything"): cutting the runs
// moves nothing, and takes only trees and shrubs; on made-up hills a carve holds its line, the shape of the turns is what keeps the speed down, a hockey stop stops, and pops, spins, flips
// and falls do as they say; every run on the map can be skied from top to bottom; and every rail the bike has is slid on skis.
{
  const { newSkier, stepSki } = await import('./src/ski.js'), { cutRuns, pistes, pisteAt, spotOn } = await import('./src/pistes.js'), { at: spot } = await import('./src/grind.js');
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, PATHS.map(p => p.pts), world.GRINDS.length]), had = all(), stood = TREES.length, t0 = performance.now(), cut = cutRuns(world), runs = pistes(world), ms = performance.now() - t0;
  expect(all() === had && cut === stood - TREES.length && cut < stood * 0.03, `cutting the ski runs moved something, or felled too much: ${cut} of ${stood}`);
  const hill = (f, blockedAt = () => null) => ({ height: f, surfaceAt: () => 'dirt', blocked: blockedAt, HALF: 1e5, GRINDS: [] }), slope = p => hill((x, z) => -p * z), speed = s => Math.hypot(s.vx, s.vz);
  const go = (w, v, T, inp) => { const s = newSkier(0, 0, 0, w), ev = []; s.vz = v; s.still = false; for (let t = 0; t < T; t += DT) ev.push(...stepSki(s, inp(t, s) ?? {}, DT, w).map(e => ({ ...e }))); return { s, ev, has: k => ev.some(e => e.kind === k) }; };
  { const { s } = go(hill(() => 0), 10, 1.5, () => ({ steer: 0.5 })), R = 10 / Math.abs(s.heading / 1.5); expect(s.heading < -0.5 && R > 9 && R < 30 && s.skid < 0.25, `half the stick at 22 mph: a carve of ${R.toFixed(1)} m, skid ${s.skid.toFixed(2)}`); }
  const fast = speed(go(slope(0.3), 5, 12, () => ({})).s), turns = speed(go(slope(0.3), 5, 24, t => ({ steer: Math.sign(Math.sin(t * 1.75)) })).s), tucked = speed(go(slope(0.3), 5, 12, () => ({ tuck: 1 })).s);
  expect(turns < fast * 0.65 && tucked > fast * 1.1, `on a 30% hill: ${fast.toFixed(1)} m/s straight, ${turns.toFixed(1)} linking turns, ${tucked.toFixed(1)} tucked`);
  { const { s } = go(slope(0.3), 12, 5, () => ({ brake: 1 })); expect(speed(s) < 0.6 && s.z < 28, `a hockey stop from 27 mph on 30%: ${s.z.toFixed(1)} m, still at ${speed(s).toFixed(1)}`); }
  const flat = hill(() => 0), skated = T => speed(go(flat, 0, T, () => ({ tuck: 1 })).s); expect(skated(4) > 5.5 && skated(12) > 8 && skated(12) < 11, `skating on the flat: ${skated(4).toFixed(1)} m/s after 4 s, ${skated(12).toFixed(1)} after 12`);
  // Butters: held and steered it goes round, let go of it comes down forward or switch, never over, and barely slower; popped, it goes on in the air; the stick drawn back is the tail, but not in a turn.
  for (const press of [1, -1]) for (const T of [0.3, 0.55, 0.8, 1.1, 1.6]) { const { s, ev, has } = go(slope(0.2), 8, 5, t => (t < T ? { press, steer: 1 } : {})), name = ev.find(e => e.kind === 'trick')?.name ?? ''; expect(!has('fall') && !s.press && !s.spun && (T < 0.5 || /butter \d{3}/.test(name)) && speed(s) > 7, `a butter ${press} held ${T} s: ${name || 'nothing'}, ${speed(s).toFixed(1)} m/s`); }
  { const { ev } = go(slope(0.2), 9, 4, t => (t < 0.6 ? { press: 1, steer: 1, hop: t > 0.2 } : { steer: t < 0.9 ? 1 : 0 })), name = ev.find(e => e.kind === 'trick')?.name ?? ''; expect(/Nose butter/.test(name) && ev.some(e => e.kind === 'pop'), `popped out of a butter: ${name}`); }
  // Finn, 2026-12-26: "butters need work ... nose butter, tail butter, 360's": half of it on the snow, then popped with everything let go of, comes all the way round; a full hop on the flat has room for a 360; and the
  // nose asked for as the snow comes up is a press to land in, not a flip.
  { const name = ev => ev.find(e => e.kind === 'trick')?.name ?? 'nothing';
    for (const press of [1, -1]) for (const T of [0.5, 0.65, 0.8]) { const { ev } = go(slope(0.15), 9, 3, t => ({ press: t < T ? press : 0, hop: t > T - 0.2 && t < T, steer: t < T ? 1 : 0 })); expect(/butter 360/.test(name(ev)), `a butter ${press} popped at ${T} s: ${name(ev)}`); }
    const hop = go(flat, 9, 3, (t, s) => ({ hop: t < 0.5, steer: t < 0.5 || s.grounded ? 0 : 1 })); expect(/360/.test(name(hop.ev)), `spun off a full hop on the flat: ${name(hop.ev)}`);
    const into = go(flat, 9, 3, (t, s) => ({ hop: t < 0.5, press: t > 0.6 && (s.grounded || s.left < 0.25) ? 1 : 0 })); expect(into.s.press && !into.has('fall') && !into.ev.some(e => /flip/.test(e.name ?? '')), `the nose asked for on the way down: ${name(into.ev)}`); }
  { const drawn = go(flat, 9, 1, () => ({ pitch: 1 })), turning = go(flat, 9, 1, () => ({ pitch: 1, steer: 0.8 })), flat2 = go(flat, 9, 1, () => ({})); expect(drawn.s.press?.end === -1 && !turning.has('press') && !flat2.has('press'), 'the stick drawn back is not the tail, or is in a turn'); }
  // Trees: clipped at speed you go on past; square on you are down. And no landing puts you down on your own feet.
  for (const [off, down] of [[0.45, false], [0.35, false], [0, true]]) { const R = 0.55, { s, has } = go(hill(() => 0, (x, z) => { const dx = x - off, dz = z - 12, d = Math.hypot(dx, dz); return d < R ? [dx / (d || 1), dz / (d || 1), R - d] : null; }), 12, 2, () => ({})); expect(has('fall') === down && (down || speed(s) > (off > 0.4 ? 6.5 : 3.5)), `a tree met ${off} m off the middle: ${has('fall') ? 'down' : 'up'}, ${speed(s).toFixed(1)} m/s after`); }
  { const { s, has } = go(hill((x, z) => (z < 20 ? 12 : 0)), 12, 5, () => ({})); expect(has('land') && !has('fall') && speed(s) > 4, `off a 40 ft drop to the flat: ${has('fall') ? 'down' : 'up'}, ${speed(s).toFixed(1)} m/s`); }
  { const { s } = go(flat, 0, 2, () => ({ back: 1 })); expect(s.z < -1.2 && s.z > -2.5, `shuffled back ${s.z.toFixed(2)} m`); }
  { const lip = hill((x, z) => -0.25 * z + (z > 40 && z < 46 ? 1.5 * ((z - 40) / 6) ** 2 : 0)), jump = air => go(lip, 13, 6, (t, s) => ({ hop: s.z > 38 && s.z < 45.3, ...(s.grounded ? {} : air(s)) }));
    const plain = jump(() => ({})), spun = jump(s => ({ steer: s.left > 0.5 ? 1 : 0 })), stuck = jump(s => (s.air > 0.1 ? { hop: true, pitch: 1 } : { hop: false }));
    expect(plain.has('pop') && plain.has('land') && !plain.has('fall'), 'a plain jump off a kicker did not land'); expect(spun.ev.some(e => e.kind === 'trick' && /\d{3}/.test(e.name)) && !spun.has('fall'), `a spin off a kicker: ${spun.ev.map(e => e.name ?? e.why ?? e.kind).join(', ')}`); expect(stuck.has('trick') || stuck.has('fall'), 'a flip held all the way round is neither landed nor fallen'); }
  { const w = hill((x, z) => -0.25 * z + (z > 40 && z < 46 ? 0.9 * ((z - 40) / 6) ** 2 : 0)), { ev } = go(w, 13, 5, (t, s) => ({ steer: s.z > 36 ? 0.8 : 0 })); expect(ev.some(e => e.kind === 'land') && !ev.some(e => e.kind === 'trick' || e.kind === 'fall'), `a bump met in mid-turn: ${ev.map(e => e.name ?? e.why ?? e.kind).join(', ')}`); }
  // What is built on the runs, for skis only: laying it moves nothing and is not there for the bike. Every jump and side hit throws you and lets you down on your feet, every rail is come onto from its ramp with no hop,
  // and the tree runs can be skied by somebody who looks for the gaps.
  const { powder, spotOnLine } = await import('./src/powder.js'), { createPark } = await import('./src/snowpark.js'), { glades, gladeAt } = await import('./src/glades.js'), t1 = performance.now(), pow = powder(world), powMs = performance.now() - t1;
  const t2 = performance.now(), park = createPark(pow.world, () => runs); park.lay(); const parkMs = performance.now() - t2; expect(all() === had && park.world.GRINDS.length === world.GRINDS.length + park.rails.length, 'the park moved something');
  if (runs.some(p => p.len > 250)) expect(park.parks.length > 0, `no park on an island with ${runs.length} runs`);
  { const poor = [], airs = [], slidOn = [];
    for (const f of park.list) for (const v of f.rail ? [6, 10] : [8, 12]) {
      const back = f.up + 2, s = newSkier(f.x - f.ux * back, f.z - f.uz * back, Math.atan2(f.ux, f.uz), park.world), what = `${(f.h * 3.28).toFixed(0)} ft ${f.kind} at ${f.x.toFixed(0)}, ${f.z.toFixed(0)}, ${v} m/s`; s.vx = f.ux * v; s.vz = f.uz * v; s.still = false; s.snow = 1; let air = 0, run = 0, bad = '';
      for (let t = 0; t < 4 && !bad; t += DT) { for (const e of stepSki(s, {}, DT, park.world)) { if (e.kind === 'land') air = Math.max(air, e.air); if (e.kind === 'fall' || e.kind === 'bump' && !air && !run) bad = e.why ?? e.kind; } if (s.rail) run = Math.max(run, s.rail.run); if (!s.rail && s.grounded && (air && t > 1.6 || run)) break; }
      if (f.rail) { slidOn.push(run / f.rail.len); if (bad || run < f.rail.len * 0.7) poor.push(`${f.rail.kind} ${what}: ${run.toFixed(1)} of ${f.rail.len.toFixed(1)} m ${bad}`); } else { airs.push(air); if (bad || air < (v > 10 ? 0.5 : 0.28)) poor.push(`${what}: ${air.toFixed(2)} s ${bad}`); }
    }
    expect(poor.length <= park.list.length * 2 * 0.04, `the parks and side hits: ${poor.length} of ${park.list.length * 2}: ${poor.slice(0, 8).join('; ')}`);
    const lost = [], woods = [];
    for (const p of glades()) {
      const a = spotOnLine(p, 3), s = newSkier(a.x, a.z, Math.atan2(a.ux, a.uz), park.world); let on = null, t = 0, hits = 0, falls = 0, knock = -9;
      for (; t < 150; t += DT) {
        on = gladeAt(s.x, s.z); if (!on) break; if (on.s > p.len - 8) break;
        const v = speed(s), q = spotOnLine(p, on.s + 9), aim = Math.atan2(q.x - s.x, q.z - s.z), near = world.TREES.filter(o => Math.abs(o[0] - s.x) < 14 && Math.abs(o[1] - s.z) < 14); let best = 0, least = 1e9;
        for (let k = -9; k <= 9; k++) { const h = aim + k * 0.11, ux = Math.sin(h), uz = Math.cos(h); let c = Math.abs(k) * 0.35 + 1.2 * Math.abs(Math.atan2(Math.sin(h - s.heading), Math.cos(h - s.heading))); for (const o of near) { const dx = o[0] - s.x, dz = o[1] - s.z, u = dx * ux + dz * uz; if (u > 0 && u < 13) c += Math.max(0, 1.7 - Math.abs(dx * uz - dz * ux)) * 9 / (2 + u); } if (c < least) { least = c; best = h; } }
        const turn = Math.atan2(Math.sin(best - s.heading), Math.cos(best - s.heading));
        for (const e of stepSki(s, { steer: Math.max(-1, Math.min(1, -turn * 2.4)), tuck: v < 3 ? 1 : 0, brake: v > 7 ? 0.6 : 0 }, DT, park.world)) if ((e.kind === 'bump' || e.kind === 'fall') && on.s > knock + 6) { knock = on.s; e.kind === 'fall' ? falls++ : hits++; }
      }
      woods.push(p.trees / p.len * 100); if (!on || on.s <= p.len - 8 || falls > 1 || hits > 1 + p.len / 50) lost.push(`${p.name}: ${on ? on.s.toFixed(0) : 'off it, not'} of ${p.len.toFixed(0)} m, ${hits} clipped, ${falls} falls, at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}`);
    }
    expect(!lost.length, `tree runs: ${lost.join('; ')}`);
    if (runs.length) console.log(`\nSki parks: ${park.parks.map(a => `${a.p.name} (${a.jumps} jumps, ${a.rails} rails)`).join(', ') || 'none'}, ${park.list.filter(f => f.kind === 'side').length} side hits, laid in ${parkMs.toFixed(0)} ms; ${(airs.reduce((a, b) => a + b, 0) / (airs.length || 1)).toFixed(2)} s in the air without a hop, ${(slidOn.reduce((a, b) => a + b, 0) / (slidOn.length || 1) * 100).toFixed(0)}% of each rail; ${glades().length} tree runs, ${(woods.reduce((a, b) => a + b, 0) / (woods.length || 1)).toFixed(0)} trees to 330 ft of one`); }
  // Every run, ridden down the middle in easy turns by somebody who looks about 10 m ahead and brakes over 27 mph.
  const bad = [], times = [];
  for (const p of runs) {
    const a = spotOn(p, 14), s = newSkier(a.x, a.z, Math.atan2(a.ux, a.uz), park.world); let hits = 0, falls = 0, t = 0, on = null, most = 0, knock = -9;
    for (; t < 240; t += DT) {
      on = pisteAt(s.x, s.z, [p], 30); if (!on || on.s > p.len - 14) break;
      const v = speed(s), q = spotOn(p, on.s + 6 + v * 0.8), side = Math.min(q.l, q.r) * 0.45 * Math.sin(on.s / 9), dx = q.x - q.uz * side - s.x, dz = q.z + q.ux * side - s.z, turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - s.heading), Math.cos(Math.atan2(dx, dz) - s.heading));
      for (const e of stepSki(s, { steer: Math.max(-1, Math.min(1, -turn * 2.2)), tuck: v < 4 ? 1 : 0, brake: v > 12 ? 0.6 : 0 }, DT, park.world)) if ((e.kind === 'bump' || e.kind === 'fall') && on.s > knock + 8) { knock = on.s; e.kind === 'bump' ? hits++ : falls++; }   // getting going again beside what you hit is not another
      most = Math.max(most, v);
    }
    times.push(t); if (!on || on.s <= p.len - 14 || hits + falls > 2) bad.push(`${p.name}: ${on ? on.s.toFixed(0) : 'off it, not'} of ${p.len.toFixed(0)} m, ${hits} bumps, ${falls} falls`);
    const pinch = Math.min(...p.wide.slice(4, -4).map(w => w[0] + w[1])); if (pinch < 4.5) bad.push(`${p.name} is only ${pinch.toFixed(1)} m wide somewhere: run tools/skiruns.mjs again`);
  }
  expect(!bad.length, `ski runs: ${bad.slice(0, 6).join('; ')}`);
  // Every run and line has snow to be skied on some time of the year.
  { const { seasonHere } = await import('./src/zones.js'), { RUNS, LINES } = await import('./src/skiruns.js'), { MAP_ID } = await import('./src/maps.js'); for (const l of [...RUNS[MAP_ID] ?? [], ...LINES[MAP_ID] ?? []]) { const i = (l.pts.length >> 2) * 2; let m = 0; for (let t = 0; t < 12; t += 0.25) m = Math.max(m, seasonHere(t, l.pts[i], l.pts[i + 1]).snow); expect(m >= 0.38, `${l.n} never has snow: ${m.toFixed(2)}`); } }
  // Powder: weight back floats and is quicker, weight on the tips digs in and turns quicker; legs pushed in time bounce you along; and every pillow line goes from top to bottom.
  const deepGo = (inp, T = 8) => { const w = slope(0.3), s = newSkier(0, 0, 0, w), ev = []; s.vz = 5; s.still = false; s.snow = 1; s.deep = 1; for (let t = 0; t < T; t += DT) ev.push(...stepSki(s, inp(t), DT, w).map(e => ({ ...e }))); return { s, ev }; };
  const backed = speed(deepGo(() => ({ fore: -1 })).s), level = speed(deepGo(() => ({})).s), dug = speed(deepGo(() => ({ fore: 1 })).s), weave = t => Math.sign(Math.sin(t * 2.6)) * 0.6, still = deepGo(t => ({ steer: weave(t) })), bounced = deepGo(t => ({ steer: weave(t), legs: Math.sin(t * 5.2 + 1) > 0.2 ? 1 : 0 }));
  expect(backed > level && level > dug + 1 && dug > 5, `deep snow on 30%: ${backed.toFixed(1)} m/s weight back, ${level.toFixed(1)} level, ${dug.toFixed(1)} on the tips`);
  expect(bounced.ev.some(e => e.kind === 'bottom') && !bounced.ev.some(e => e.kind === 'fall') && speed(bounced.s) > speed(still.s), `bouncing in deep snow: ${speed(bounced.s).toFixed(1)} m/s with the legs, ${speed(still.s).toFixed(1)} without`);
  const stuckOn = [], hops = [], tall = []; let pillows = 0;
  for (const p of pow.list) for (const [side, name] of [[-2, 'left'], [0, 'middle'], [2, 'right']]) {
    const a = spotOnLine(p, 4), s = newSkier(a.x, a.z, Math.atan2(a.ux, a.uz), pow.world); let t = 0, on = null, falls = 0, hits = 0, off = 0, gone = false, struck = ''; if (!side) { pillows += p.pillows.length; for (const o of p.pillows) tall.push(pow.over(o.x + o.ux * o.r * 0.85, o.z + o.uz * o.r * 0.85, world.height(o.x + o.ux * o.r * 0.85, o.z + o.uz * o.r * 0.85))); }
    for (; t < 90; t += DT) {
      on = pow.on(s.x, s.z); if (!on) { gone = true; break; } if (on.s > p.len - 8) break;
      const v = speed(s), q = spotOnLine(p, on.s + 4 + v * 0.7), dx = q.x - q.uz * side - s.x, dz = q.z + q.ux * side - s.z, turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - s.heading), Math.cos(Math.atan2(dx, dz) - s.heading));
      s.snow = 1; s.deep = 1; for (const e of stepSki(s, { steer: Math.max(-1, Math.min(1, -turn * 2.2)), tuck: v < 3 ? 1 : 0, brake: v > 8 ? 0.7 : 0 }, DT, pow.world)) { if (e.kind === 'fall') falls++; if (e.kind === 'bump') hits++; if (e.kind === 'land' && e.air > 0.25) off++; }
    }
    hops.push(off); if (falls) struck = ` (fell at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}: ${[...world.ROCKS.filter(o => Math.hypot(o[0] - s.x, o[1] - s.z) < 5).map(() => 'a rock'), ...world.TREES.filter(o => Math.hypot(o[0] - s.x, o[1] - s.z) < 3).map(() => 'a tree'), ...world.LOGS.filter(o => Math.hypot((o.x ?? o[0]) - s.x, (o.z ?? o[1]) - s.z) < 6).map(() => 'a log'), ...world.GRINDS.filter(g => { for (let u = 0; u <= g.len; u += 1) { const q = spot(g, u); if (Math.hypot(q[0] - s.x, q[2] - s.z) < 3) return true; } }).map(g => `a ${g.kind}${g.laid ? ', laid' : ''}`)].join(', ')})`; if (gone || !on || on.s <= p.len - 8 || falls > 1) stuckOn.push(`${p.name} ${name}: ${gone ? 'off it' : on.s.toFixed(0) + ' m'} of ${p.len.toFixed(0)}, ${hits} bumps, ${falls} falls${struck}, ${t.toFixed(0)} s`);
  }
  expect(!stuckOn.length, `powder lines: ${stuckOn.slice(0, 6).join('; ')}`);
  expect(!pow.list.length || pillows >= pow.list.length * 6 && Math.max(...hops) > 1, `powder lines have too little on them: ${pillows} pillows on ${pow.list.length}, at most ${Math.max(...hops)} hops`);
  if (pow.list.length) console.log(`\nPowder: ${pow.list.length} lines, ${pillows} pillows (${(tall.reduce((a, b) => a + b, 0) / tall.length * 3.28).toFixed(1)} ft over the slope below on average, ${(Math.max(...tall) * 3.28).toFixed(1)} at most), ${(hops.reduce((a, b) => a + b, 0) / hops.length).toFixed(1)} hops a run down one, laid in ${powMs.toFixed(0)} ms; deep snow on 30%: ${(backed * 2.237).toFixed(0)} mph weight back, ${(level * 2.237).toFixed(0)} level, ${(dug * 2.237).toFixed(0)} on the tips.`);
  // The rails that were laid, from both ends, hopped onto from the snow.
  const slid = [], poor = [];
  for (const g of world.GRINDS.filter(g => g.laid)) for (const way of [1, -1]) {
    const [x, , z, ux, uz] = spot(g, way > 0 ? 0 : g.len), dx = ux * way, dz = uz * way, s = newSkier(x - dx * 8, z - dz * 8, Math.atan2(dx, dz), world); s.vx = dx * 7; s.vz = dz * 7; s.still = false; let run = 0, end = '';
    for (let t = 0; t < 6; t += DT) { const u = (s.x - x) * dx + (s.z - z) * dz; for (const e of stepSki(s, { hop: u < -1.9 }, DT, world)) if (e.kind === 'fall' || e.kind === 'bump') end = e.why ?? e.kind; if (s.rail) run = s.rail.run; if (u > g.len || end) break; }
    slid.push(run / g.len); if (run < g.len - 4 || end) poor.push(`${g.kind} by ${g.trail} way ${way}: ${run.toFixed(1)} of ${g.len.toFixed(1)} m ${end}`);
  }
  expect(poor.length <= slid.length * 0.1, `rails that skis don't slide: ${poor.length} of ${slid.length}: ${poor.slice(0, 8).join('; ')}`);
  console.log(`\nSkiing: ${runs.length} runs (${['green', 'blue', 'black'].map(m => `${runs.filter(p => p.mark === m).length} ${m}`).join(', ')}), ${cut} trees cut for them, in ${ms.toFixed(0)} ms${runs.length ? `; ridden down in ${Math.min(...times).toFixed(0)} to ${Math.max(...times).toFixed(0)} s` : ''}; ${(slid.reduce((a, r) => a + r, 0) / (slid.length || 1) * 100).toFixed(0)}% of each rail slid; on a 30% hill ${(fast * 2.237).toFixed(0)} mph straight, ${(turns * 2.237).toFixed(0)} in turns, ${(tucked * 2.237).toFixed(0)} tucked.`);
}

// Riding a horse (horse.js, horsecourse.js; Finn, 2026-12-26: "you can jump and wall run and like flip", "use them to like get up to some like crazy thing"): the gaits, a jump, a flip, a wall
// run and a log hopped do as they say; laying the places moves nothing; each place is ridden to its top by a horse, and can't be walked up; and its hoist takes a bike up, and the ramp down.
{
  const { newHorse, stepHorse, PACE } = await import('./src/horse.js'), { layHorsePlaces, stepLift, onLift } = await import('./src/horsecourse.js'), { climb } = await import('./tools/horseclimb.mjs');
  const flat = (extra = {}) => ({ height: () => 0, onFloor: () => null, feetAt: () => null, surfaceAt: () => 'grass', blocked: () => null, HALF: 1e5, inTowerSolid: () => false, SOLIDS: [], LOGS: [], ...extra });
  const go = (w, T, inp) => { const h = newHorse(0, 0, 0, w, 0), ev = []; let top = 0; for (let t = 0; t < T; t += DT) { ev.push(...stepHorse(h, { dx: 0, dz: 1, m: 1, run: true, jump: false, ...inp(t, h) }, DT, w).map(e => ({ ...e }))); top = Math.max(top, h.y); } return { h, ev, top, has: k => ev.some(e => e.kind === k) }; };
  { const w = flat(), run = go(w, 5, () => ({})), walk = go(w, 5, () => ({ m: 0.3, run: false })), stop = go(w, 8, t => ({ m: t < 4 ? 1 : 0 }));
    expect(run.h.speed > PACE.gallop * 0.93 && walk.h.speed < 2.5 && walk.h.speed > 0.8 && stop.h.speed < 0.1, `a horse gallops at ${run.h.speed.toFixed(1)} m/s, walks at ${walk.h.speed.toFixed(1)}, and stopped is still doing ${stop.h.speed.toFixed(2)}`); }
  { const w = flat(), tap = go(w, 5, t => ({ jump: t > 2 && t < 2.05 })), held = go(w, 5, t => ({ jump: t > 2 && t < 2.8 })), flip = go(w, 5, t => ({ jump: t > 2 && t < 2.3 || t > 2.5 && t < 3 }));
    expect(tap.top > 0.5 && tap.top < held.top - 1 && held.top > 2.4 && flip.top > held.top + 1 && flip.has('flip') && flip.ev.some(e => e.kind === 'land' && e.flips === 1), `a horse's jump: ${tap.top.toFixed(2)} m tapped, ${held.top.toFixed(2)} held, ${flip.top.toFixed(2)} with a flip`); }
  // Drifting and the other moves (Finn, 2026-12-26: "you got to be able to drift on the horse ... maybe like some other moves").
  { const w = flat(), quick = (r, from) => Math.max(...r.v.slice(from)), ride = (T, inp) => { const v = [], r = go(w, T, (t, h) => { v.push(h.speed); return inp(t, h); }); return { ...r, v }; };
    const round = { dx: 0, dz: -1 }, long = ride(7, t => t > 3 ? { ...round, drift: t < 4.6 } : {}), short = ride(7, t => t > 3 ? { ...round, drift: t < 3.3 } : {}), plain = ride(7, t => t > 3 ? round : {}), slowest = r => Math.min(...r.v.slice(181, 300));
    expect(long.has('drift') && long.has('boost') && !short.has('boost') && quick(long, 270) > PACE.gallop * 1.15 && slowest(long) > 12 && slowest(long) > slowest(plain) + 3 && Math.abs(Math.abs(long.h.heading) - Math.PI) < 0.1 && !long.h.drift, `a horse's drift right round: ${slowest(long).toFixed(1)} m/s at its slowest (${slowest(plain).toFixed(1)} without), then ${quick(long, 270).toFixed(1)}`);
    const off = ride(9, t => ({ drift: t > 3 && t < 4, dx: t > 3 ? 1 : 0, dz: t > 3 ? 0 : 1, m: t < 4 ? 1 : 0 })); expect(off.h.speed < 0.1, `let go of after a drift a horse still does ${off.h.speed.toFixed(1)} m/s`);
    const jump = go(w, 6, t => ({ jump: t > 3 && t < 3.8 })), reared = go(w, 6, t => ({ move: t > 2 && t < 3.1, jump: t > 3 && t < 3.8 })), stomp = go(w, 7, t => ({ jump: t > 3 && t < 3.5 || t > 3.95 && t < 4.7, stomp: t > 3.7 && t < 3.8 })), spin = go(w, 6, t => ({ jump: t > 3 && t < 3.6, move: t > 3.4 && t < 3.5 }));
    expect(reared.has('rear') && reared.has('reared') && reared.top > jump.top + 1 && stomp.has('stomp') && stomp.top > reared.top && stomp.top < 7 && spin.ev.some(e => e.kind === 'land' && e.spins === 1) && spin.top < jump.top + 0.6 && !spin.h.spin, `a horse's jump ${jump.top.toFixed(1)} m, off its hind legs ${reared.top.toFixed(1)}, off a stomp ${stomp.top.toFixed(1)}, with a spin ${spin.top.toFixed(1)}`);
    const none = go(flat({ surfaceAt: () => 'water' }), 4, t => ({ drift: true, move: true })); expect(!none.has('drift') && !none.has('rear'), 'a horse drifts or rears in the water'); }
  // The rails that were laid, from both ends, at a canter with a held jump 4.5 m before it (Finn, 2026-12-26: "you should be able to grind rails on the horse somehow").
  const { at: spot } = await import('./src/grind.js'), slid = [], poor = [];
  for (const g of world.GRINDS.filter(g => g.laid)) for (const way of [1, -1]) {
    const [x, , z, ux, uz] = spot(g, way > 0 ? 0 : g.len), dx = ux * way, dz = uz * way, h = newHorse(x - dx * 14, z - dz * 14, Math.atan2(dx, dz), world); let run = 0;
    for (let t = 0; t < 6; t += DT) { const u = (h.x - x) * dx + (h.z - z) * dz, ax = x + dx * (u + 6) - h.x, az = z + dz * (u + 6) - h.z, l = Math.hypot(ax, az) || 1; stepHorse(h, { dx: ax / l, dz: az / l, m: 1, run: false, jump: u > -5.5 && u < -3.5 }, DT, world); if (h.rail) run = h.rail.run; if (u > g.len + 3) break; }
    slid.push(run / g.len); if (run < g.len * 0.4) poor.push(`${g.kind} by ${g.trail} way ${way}: ${run.toFixed(1)} of ${g.len.toFixed(1)} m`);
  }
  expect(poor.length <= slid.length * 0.15, `rails a horse doesn't slide: ${poor.length} of ${slid.length}: ${poor.slice(0, 8).join('; ')}`);
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, PATHS.map(p => p.pts), world.GRINDS.length]), had = all(), stood = TREES.length, t0 = performance.now(), laid = layHorsePlaces(world), ms = performance.now() - t0;
  expect(all() === had && stood - TREES.length < stood * 0.015, `laying the horses' places moved something, or felled too much: ${stood - TREES.length} of ${stood}`);
  const bad = [], times = [];
  for (const c of laid) {
    const r = climb(c, world, { dt: DT }); times.push(r.t); if (!r.ok) bad.push(`${c.name} at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}: ${r.why} at deck ${r.deck}`);
    const near = Math.min(...paintHerds.filter(h => h.kind === 'horse').map(h => Math.hypot(h.x - c.x, h.z - c.z))); if (near > 260) bad.push(`${c.name} is ${near.toFixed(0)} m from the nearest horses`);
    if (!c.lift) continue;
    // A bike stood on the platform is taken to the top, rolls off it, and rides the ramp to the ground.
    const start = c.lift.y, [lx, lz] = c.F.at(c.K.lift.u, c.K.lift.v); let t = 0, y = start; expect(onLift(c, lx, lz, start), `nobody can stand on the platform of ${c.name}`);
    for (; t < 40 && y < c.high - 0.02; t += DT) { stepLift(c, true, DT, false); world.feetAt(y + 0.4); y = height(lx, lz); }
    if (y < c.high - 0.05) bad.push(`the hoist of ${c.name} stopped at ${y.toFixed(1)} of ${c.high.toFixed(1)} m`);
    for (; t < 90 && c.lift.y > c.low + 0.02; t += DT) stepLift(c, false, DT, true);
    if (c.lift.y > c.low + 0.05) bad.push(`the hoist of ${c.name} does not come down again`);
    const [ax, az] = c.F.at(...c.K.down[0]), [bx, bz] = c.F.at(...c.K.down[1]); world.feetAt(c.high + 0.4); const b = createBike(ax, az, Math.atan2(bx - ax, bz - az), world); let off = 0, hit = 0;
    for (let i = 0; i < 30 / DT; i++) { const d = Math.hypot(bx - b.x, bz - b.z); if (d < 3) break; const turn = Math.atan2(Math.sin(Math.atan2(bx - b.x, bz - b.z) - b.heading), Math.cos(Math.atan2(bx - b.x, bz - b.z) - b.heading)); world.feetAt(b.y); const v = Math.hypot(b.vx, b.vz); stepBike(b, { pedal: v < 5 ? 1 : 0, brake: v > 7 ? 0.6 : 0, steer: Math.max(-1, Math.min(1, -turn * 2)), lean: 0, hop: 0 }, DT, world); if (!b.grounded) off += DT; if (b.crash || b.hit > 3) hit++; }
    if (Math.hypot(bx - b.x, bz - b.z) >= 3 || hit || off > 1.2) bad.push(`the ramp of ${c.name}: ${Math.hypot(bx - b.x, bz - b.z).toFixed(0)} m short, ${hit} knocks, ${off.toFixed(1)} s in the air`);
  }
  world.feetAt(null); expect(!bad.length, `horse places: ${bad.join('; ')}`);
  // The horse missions and the finder (horsejobs.js; Finn, 2026-12-27: "you should be able to get a horse locator if you do a few horse missions"): on every island with horses there is a lost one to bring home and a post round, clear of what is there; three done earn the finder, two don't.
  { const J = await import('./src/horsejobs.js'), pals = new Set(), c = { x: 0, z: 0 }, got = [], state = { horse: { rides: 1, far: 0, flips: 3, wall: 0, shoes: {}, hoists: {} } }, t0 = performance.now();
    const jobs = J.createHorseJobs({ world, herds: paintHerds, courses: laid, state, done: (j, n, f) => got.push([j.id, n, f]), stock: { nameOf: () => 'Banjo', isPal: q => pals.has(q), found() {}, lose: (hi, i, p) => Object.assign(c, { x: p.x, z: p.z }) } }), at = { x: 0, z: 0 };
    const list = jobs.missions(at, false), took = performance.now() - t0, ids = list.map(m => m.id.slice(6)), lost = jobs.lost(); let now = 0; const tick = (H, on) => jobs.tick(H, on ? H : null, now += 10000);
    if (!jobs.fields.length) expect(!list.length, 'horse missions where there are no horses');
    else {
      const spots = [lost, ...jobs.fields.flatMap(f => J.letterRound(world, f, f.hi) ?? [])].filter(Boolean);
      expect(['friend', 'lost', 'post', 'show'].every(id => ids.includes(id)) && ids.includes('shoe') === !!laid.length && spots.every(p => !world.blocked(p.x, p.z) && world.surfaceAt(p.x, p.z) === 'grass'), `horse missions here: ${ids.join(', ')}`);
      tick(lost); const out = Math.hypot(c.x - lost.f.x, c.z - lost.f.z); pals.add(c); tick(at); Object.assign(c, { x: lost.f.x + 5, z: lost.f.z }); tick(at);
      state.tracked = 'horse:post'; for (let i = 0; i < J.LETTERS; i++) tick({ ...jobs.box() }, true); const two = jobs.finder(), flips = !!state.horse.jobs.show.flip;
      state.horse.far = J.RIDE; tick(at, true);
      expect(out > 150 && !two && !flips && jobs.finder() && !jobs.box() && got.map(g => g.join()).join(' ') === 'lost,1,false post,2,false friend,3,true', `the horse finder: ${got.join(' ')}, had after two: ${two}`);
      tick(at, true); state.horse.flips++; tick(at, true); state.horse.spins = 1; tick(at, true); state.horse.drift = 9; tick(at, true); expect(state.horse.jobs.done.show === 1, 'a flip, a 360 and a drift are not showing off');
      console.log(`Horse missions: ${ids.join(', ')}; the lost horse ${out.toFixed(0)} m from its field; worked out in ${took.toFixed(0)} ms`);
    } }
  console.log(`\nHorses: ${laid.length ? laid.map(c => c.name).join(', ') : 'nowhere only a horse gets up'}${laid.length ? `, laid in ${ms.toFixed(0)} ms, ${stood - TREES.length} trees cleared, ridden up in ${times.map(t => t.toFixed(0)).join(', ')} s` : ''}; rails slid ${slid.length - poor.length} of ${slid.length}.`);
}

// How the body goes on foot (bodywork.js): nothing jumps from one frame to the next, the legs reach where the feet are put, and getting
// on or off, bending down and standing about all end where the next thing starts.
{
  const B = await import('./src/bodywork.js'), said = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const smooth = (name, at, T, most) => { let last = at(0), worst = 0; for (let t = 1 / 60; t <= T + 1e-6; t += 1 / 60) { const p = at(t); if (p.some(v => !Number.isFinite(v))) said.push(`${name} is not a number at ${t.toFixed(2)} s`); worst = Math.max(worst, far(p, last)); last = p; } if (worst > most) said.push(`${name} jumps ${(worst * 100).toFixed(0)} cm in a frame`); };
  for (const s of [1, -1]) {
    for (const side of [1, -1]) {
      smooth(`foot ${s} getting off side ${side}`, t => B.swing(t / 0.42, side, 0.9 * (1 - Math.min(1, t / 0.42)) ** 2).feet[s], 0.42, 0.16);
      smooth(`hand ${s} getting off side ${side}`, t => B.swing(t / 0.42, side, 0.9 * (1 - Math.min(1, t / 0.42)) ** 2).hands(s).at, 0.42, 0.1);
      const end = B.swing(1, side, 0);
      if (end.w !== 0 || Math.abs(end.lean) > 1e-6) said.push(`getting off side ${side} does not end standing`);
      if (B.swing(0, side, 0).feet[s][0] * s < 0) said.push(`foot ${s} starts across the bike`);
    }
    smooth(`foot ${s} in a jump`, t => B.inAir(s, 4.3 - 9.8 * t).foot, 0.9, 0.05);
    smooth(`foot ${s} throwing`, t => B.thrower(s, 1, Math.max(0, 1 - t * 4), Math.min(1, t * 4), -0.9 + 5 * Math.min(0.25, t)).foot, 0.4, 0.05);
  }
  smooth('standing about', t => { const I = B.idle(t); return [I.x, I.y, I.roll]; }, 60, 0.002);
  smooth('bending down', t => [B.stoop(t), 0, 0], B.STOOP.T, 0.12);
  if (B.stoop(0) || B.stoop(B.STOOP.T) || B.stoop(B.STOOP.touch) !== 1) said.push('bending down does not start and end standing');
  for (const tool of ['saw', 'mcleod', 'hammer', 'axe', 'wrench', 'hand']) for (const n of [1, 2]) smooth(`the body at the ${tool}`, t => { const W = B.working(tool, t / 0.3, n); return [W.lean, W.drop, W.turn]; }, 0.3, 0.16);
  // Down on a knee to light a fire, lying back, a bite and the chewing after it, a log thrown on sat down.
  const run = Math.max(B.KNEEL.T, B.FLING.T, B.CHEW) + 0.2;
  smooth('kneeling', t => [B.kneel(t), 0, 0], run, 0.12); smooth('a fire catching', t => [B.catching(t), 0, 0], 6, 0.05);
  smooth('biting', t => [B.biting(t), 0, 0], 1, 0.02); smooth('chewing', t => [B.chewing(t), 0, 0], run, 0.04);
  smooth('the hand throwing a log on', t => { const F = B.flinging(t); return F.at.map(v => v * F.w); }, run, 0.13);
  for (const s of [1, -1]) smooth(`lying back, side ${s}`, t => [...Object.values(B.lying(s, t))].flat().filter(v => typeof v === 'number').slice(0, 3), 1, 0.12);
  if (B.kneel(0) || B.kneel(B.KNEEL.T) || B.chewing(B.CHEW) || B.flinging(0).w || B.flinging(B.FLING.T).w) said.push('kneeling, chewing or throwing a log does not start and end still');
  expect(!said.length, `on foot, the body: ${said.join('; ')}`);
  console.log('\nYour body on foot: off and on the bike either side, a jump, a throw, bending down, kneeling, lying back, eating, a log on the fire, six tools and a minute of standing about, no jumps.');
}

// On foot (footwork.js): the walk, the jog, the run and the jump on the flat, then real walking on this map: along its trails, up
// onto its rocks and logs, straight at trunks and walls, and the camera behind you kept out of the ground and out of buildings.
{
  const F = await import('./src/footwork.js'), level = { stand: () => 0, blocked: () => null }, land = { stand: world.standOn, blocked: world.walkBlocked };
  const go = (w, want, s, g, each) => { for (let t = 0; t < s; t += DT) { F.stepWalker(w, { dx: 0, dz: 1, m: 0, run: false, jump: t === 0 && want.hold !== undefined, ...want }, DT, g); each?.(t); } return w; };
  const speeds = [[{ m: 1 }, F.PACE.jog], [{ m: 1, run: true }, F.PACE.run], [{ m: 0.3 }, F.PACE.stroll]].map(([want, v]) => { const got = go(F.createWalker(), want, 1, level).speed; expect(Math.abs(got - v) < 0.2, `on foot: ${got.toFixed(1)} m/s where ${v} was asked`); return got; });
  const leap = hold => { let top = 0, air = 0; go(F.createWalker(), { hold }, 1.2, { ...level }, () => {}); const w = F.createWalker(); go(w, { hold }, 1.2, level, () => { top = Math.max(top, w.y); if (w.air) air += DT; }); return [top, air]; };
  const big = leap(true), small = leap(false), w = go(F.createWalker(), { m: 1, run: true }, 1, level), z0 = w.z; go(w, {}, 1, level);
  expect(big[0] > 0.9 && big[0] < 1.15 && big[1] < 0.8 && small[0] < big[0] * 0.6, `on foot: a jump of ${big[0].toFixed(2)} m, tapped ${small[0].toFixed(2)}`);
  expect(w.speed < 0.01 && w.z - z0 < 1, `on foot: ${(w.z - z0).toFixed(2)} m to stop from a run`);
  // Along the trails, a corner at a time: never stuck for long (a tree down is jumped, a bridge's corner stepped round), never under the ground.
  let walked = 0, under = 0, near = 0, inside = 0; const stuck = [];
  for (const p of PATHS.filter(p => p.name).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 24)) === 0)) {
    const at = i => [p.pts[2 * i], p.pts[2 * i + 1]], n = p.pts.length / 2, [x, z] = at(0), me = F.createWalker(x, height(x, z), z);
    let i = 1, still = 0, left = 60 * 40, best = Infinity;
    while (i < Math.min(n, 60) && left-- > 0) {
      const [tx, tz] = at(i), dx = tx - me.x, dz = tz - me.z, d = Math.hypot(dx, dz) || 1;
      if (d < 1.5) { i++; best = Infinity; still = 0; continue; }
      if (d < best - 0.01) { best = d; still = 0; } else still++;
      const a = Math.atan2(dx, dz) + (still > 60 ? (still < 130 ? 1 : still < 200 ? 0 : still < 340 ? -1 : 0) : 0);   // square to a wall: a step to one side, as anyone would, then the other
      F.stepWalker(me, { dx: Math.sin(a), dz: Math.cos(a), m: 1, run: true, jump: still % 40 === 20, hold: true }, DT, land);
      walked += me.speed * DT;
      if (me.y < height(me.x, me.z) - 0.05) under++;
      if (still > 400) { stuck.push(`${p.name} ${me.x.toFixed(0)}, ${me.z.toFixed(0)}`); i++; best = Infinity; still = 0; const [nx, nz] = at(Math.min(n - 1, i - 1)); Object.assign(me, F.createWalker(nx, height(nx, nz), nz)); }
      if (left % 30 === 0) {                              // the camera behind, looking along the trail
        const free = (x, y, z) => y > height(x, z) + 0.3 && !blocked(x, z, Infinity, undefined, 0.25), c = F.behind({ x: me.x, y: me.y + 1.5, z: me.z }, Math.atan2(dx, dz), -0.16, 3.5, free);
        near++; if (c.far > 0.6 && !free(c.x, c.y, c.z)) inside++;
      }
    }
  }
  expect(!stuck.length, `on foot: stuck along the trails: ${stuck.join('; ')}`); expect(!under, `on foot: under the ground ${under} frames`); expect(!inside, `on foot: the camera inside something ${inside} times of ${near}`);
  // Straight at trunks and buildings, running: never in them. And up onto rocks and logs you can stand on.
  let through = 0, up = 0; const into = [];             // squeezed between a trunk and a rock you may be pressed a foot into one of them, never further
  const trunks = TREES.filter((_, i) => i % Math.ceil(TREES.length / 60) === 0), charge = (x, z, h, far, s) => { const px = x - Math.sin(h) * far, pz = z - Math.cos(h) * far; if (world.walkBlocked(px, pz, height(px, pz)) || surfaceAt(px, pz) === 'water') return null; const me = F.createWalker(px, height(px, pz), pz); let deep = 0;
    for (let t = 0; t < s; t += DT) { F.stepWalker(me, { dx: Math.sin(h), dz: Math.cos(h), m: 1, run: true, jump: Math.round(t * 60) % 50 === 30, hold: true }, DT, land); const hit = world.walkBlocked(me.x, me.z, me.y); deep = Math.max(deep, hit?.[2] ?? 0); } me.deep = deep; return me; };
  trunks.forEach((t, k) => { const me = charge(t[0], t[1], k, 4, 1.5); if (me && me.deep > 0.35) { through++; into.push(`a tree at ${t[0].toFixed(1)}, ${t[1].toFixed(1)}, ${me.deep.toFixed(2)} m deep at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}`); } });
  for (const b of BUILDINGS) { const me = charge(b.x, b.z, (b.rot || 0) + 0.3, Math.hypot(b.w, b.d) / 2 + 3, 2.5); if (me && (b.own ? me.deep > 0.35 : Math.hypot(me.x - b.x, me.z - b.z) < Math.min(b.w, b.d) / 2 - 0.3)) { through++; into.push(`${b.name ?? b.kind ?? 'a building'} at ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`); } }   // one of our own has porches and corners to run into
  const stones = world.ROCKS.filter(r => r[3] > 0.3 && r[3] < 0.9).slice(0, 40);
  for (const r of stones) if (world.standOn(r[0], r[1], height(r[0], r[1]) + 1) > height(r[0], r[1]) + 0.2) up++;
  expect(!through, `on foot: ran into ${through} trunks or walls: ${into.join('; ')}`); expect(!stones.length || up > stones.length * 0.9, `on foot: only ${up} of ${stones.length} rocks can be stood on`);
  console.log(`On foot: ${speeds.map(v => v.toFixed(1)).join(', ')} m/s jogging, running, strolling; a jump of ${big[0].toFixed(2)} m held (${big[1].toFixed(2)} s), ${small[0].toFixed(2)} tapped; ${(walked / 1000).toFixed(1)} km of trail run without a snag; ${up} of ${stones.length} rocks to stand on`);
}

// The lookout towers (towers.js; Finn, 2026-12-23: "get off your bike and walk up the lookout tower"): each one is walked up from the grass to
// the top and down again, jogging and running; the rails hold whoever walks at them, a jump goes over; the camera finds room behind you.
if (world.TOWERS.length) {
  const F = await import('./src/footwork.js'), land = { stand: world.standOn, blocked: world.walkBlocked }, said = [];
  for (const t of world.TOWERS) {
    const T = t.T, polar = (r, a) => [r * Math.sin(a), r * Math.cos(a)], way = [T.start];
    if (T.shape === 'round') { const r = (T.r + T.w) / 2, end = (T.wound + T.end) / 2; for (let a = 0.2; a < T.wound; a += 0.2) way.push(polar(r, a)); way.push(polar(r, end), polar(T.r - 0.8, end)); }
    else { let q = [(T.i + T.w) / 2, (T.i + T.w) / 2]; for (let k = 0; k < T.n; k++) way.push(q = [q[1], -q[0]]); way.push([q[1], -q[0]]); }
    const base = height(t.x, t.z), [fx, fz] = t.foot, free = (x, y, z) => y > height(x, z) + 0.3 && !blocked(x, z, Infinity, undefined, 0.25) && !world.inTowerSolid(x, y, z);
    let tight = 0, looks = 0, took = 0, mid = null;
    const go = (me, list, run) => {
      for (const q of list) { if (list[(list.length >> 1) + 1] === q) mid ??= { x: me.x, y: me.y, z: me.z }; const [x, z] = t.at(...q); let left = 480, d; while ((d = Math.hypot(x - me.x, z - me.z)) > 0.25) { if (!left--) return false; F.stepWalker(me, { dx: (x - me.x) / d, dz: (z - me.z) / d, m: 1, run }, DT, land); took += DT;
        if (left % 20 === 0) { looks++; const c = F.behind({ x: me.x, y: me.y + 1.5, z: me.z }, Math.atan2(x - me.x, z - me.z), -0.16, 3.5, free); if (c.far > 0.6 && !free(c.x, c.y, c.z)) tight++; } } }
      return true;
    };
    for (const run of [false, true]) {
      const me = F.createWalker(fx, height(fx, fz), fz); took = 0;
      const up = go(me, way, run), top = me.y - base; if (!run) said.push(`${t.n} ${top.toFixed(1)} m up in ${took.toFixed(0)} s`);
      expect(up && Math.abs(top - T.top) < 0.05, `${t.n}: ${run ? 'running' : 'jogging'} up its stairs came to ${top.toFixed(2)} m, not ${T.top}`);
      expect(go(me, [...way].reverse().concat([T.foot]), run) && Math.abs(me.y - height(me.x, me.z)) < 0.05, `${t.n}: no way back down it ${run ? 'running' : 'jogging'}`);
    }
    let fell = 0, over = 0;
    const deck = t.at(...way.at(-1));
    for (const p of [{ x: deck[0], y: base + T.top, z: deck[1] }, mid]) for (let k = 0; k < 24; k++) for (const jump of [false, true]) {
      const me = F.createWalker(p.x, p.y, p.z), a = k / 24 * 2 * Math.PI;
      for (let s = 0; s < 2; s += DT) F.stepWalker(me, { dx: Math.sin(a), dz: Math.cos(a), m: 1, run: true, jump: jump && Math.round(s * 60) % 30 === 10, hold: true }, DT, land);
      if (world.towerFloor(me.x, me.z, me.y, 0.6) === null && Math.hypot(me.x - t.x, me.z - t.z) > (T.i ?? T.r)) jump ? over++ : fell++;
    }
    expect(!fell, `${t.n}: ran through its rails ${fell} times`); expect(over > 0, `${t.n}: its rails can't be jumped`); expect(!tight, `${t.n}: the camera inside it ${tight} times of ${looks}`);
  }
  console.log(`Lookout towers climbed on foot and back down: ${said.join(', ')}.`);
}

// The teleport disc (teleport.js): thrown on foot from along this map's trails in every direction, wherever it stops there is somewhere
// to stand, inside the map, in nothing, from which you can walk off; and a teleport down the scout's line stops where the scout did.
{
  const { landAt, onLine, FLIES } = await import('./src/teleport.js'), F = await import('./src/footwork.js'), { DISCS } = await import('./src/gear.js'), { launch, step } = await import('./src/throws.js');
  const land = { stand: world.standOn, blocked: world.walkBlocked }, edge = world.HALF - 3;
  const fly = (x, z, yaw, id, power) => { const d = launch('disc', x, height(x, z) + 1.25, z, yaw, 0.2, power, DISCS[id], { wind: [2, 1] }); d.last = FLIES; for (let t = 0; t < FLIES + 10 && !d.done; t += DT) step(d, DT, world); return d; };
  let thrown = 0, off = 0, wet = 0, moved = 0, most = 0, far = 0; const bad = [];
  const spots = PATHS.filter(p => p.name).flatMap(p => [[p.pts[0], p.pts[1]], [p.pts[p.pts.length - 2], p.pts[p.pts.length - 1]]]);
  const land1 = (d, from) => {
    if (d.done === 'gone') { off++; return; }
    const to = landAt(world, d.x, d.z), where = `${from}, stopped ${d.x.toFixed(0)}, ${d.z.toFixed(0)} (${d.done})`;
    if (!d.done || !to) { bad.push(`${where}: nowhere to stand`); return; }
    thrown++; if (d.done === 'water') wet++;
    const y = height(to.x, to.z), away = Math.hypot(to.x - d.x, to.z - d.z);
    if (away > 0) moved++; most = Math.max(most, away);
    if (world.walkBlocked(to.x, to.z, y) || Math.abs(to.x) > edge || Math.abs(to.z) > edge) bad.push(`${where}: put inside something`);
    if (d.done !== 'water' && surfaceAt(to.x, to.z) === 'water') bad.push(`${where}: put in the water`);
    let free = 0;
    for (let k = 0; k < 8 && free < 2; k++) { const w = F.createWalker(to.x, y, to.z), h = k * Math.PI / 4; for (let t = 0; t < 1.2; t += DT) F.stepWalker(w, { dx: Math.sin(h), dz: Math.cos(h), m: 1, run: false, jump: Math.abs(t - 0.5) < DT / 2, hold: true }, DT, land); free = Math.max(free, Math.hypot(w.x - to.x, w.z - to.z)); }
    if (free < 2) bad.push(`${where}: shut in, ${free.toFixed(1)} m to walk`);
  };
  spots.filter((_, i) => i % Math.max(1, Math.floor(spots.length / 60)) === 0).forEach(([x, z], i) => { for (let k = 0; k < 8; k++) { const d = fly(x, z, k * Math.PI / 4 + i, 'aviar', k % 2 ? 1 : 0.6); far = Math.max(far, Math.hypot(d.x - x, d.z - z)); land1(d, `from ${x.toFixed(0)}, ${z.toFixed(0)}`); } });
  for (const b of BUILDINGS) land1({ x: b.x, z: b.z, done: 'tree' }, `onto the building at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}`);
  expect(!bad.length, `teleport disc: ${bad.length} bad landings: ${bad.slice(0, 6).join('; ')}`);
  const [sx, sz] = spots[0], a = fly(sx, sz, 1, 'aviar', 0.8), b = fly(sx, sz, 1, 'aviar', 0.8), line = { from: [sx, sz], view: [1, 0.1], disc: 'aviar' };
  expect(a.x === b.x && a.z === b.z, 'teleport disc: the same line stopped somewhere else');
  expect(onLine(line, sx + 1, sz, 1.05 + 2 * Math.PI, 0.1, 'aviar') && !onLine(line, sx + 4, sz, 1, 0.1, 'aviar') && !onLine(line, sx, sz, 1.3, 0.1, 'aviar') && !onLine(line, sx, sz, 1, 0.1, 'buzzz') && !onLine(null, sx, sz, 1, 0, 'aviar'), 'teleport disc: the scout\'s line is kept or let go wrongly');
  console.log(`Teleport disc: ${thrown} landings with room to walk off (${wet} in water, ${off} off the map), up to ${far.toFixed(0)} m; ${moved} moved clear, ${most.toFixed(1)} m at most`);
}

// What turns up when, in a story game (loot.js; Finn, 2026-12-22: "loot progression through the game is key"): outside one nothing is touched;
// in one, whatever is sold or lies about is within what the place has yet, by every shop and restock; Rivendell and Crust frames come from
// their one dealer; tools open the benches; every prize is a real part; and home-bent bars go on, ride and come back from a save.
{
  const L = await import('./src/loot.js'), E = await import('./src/economy.js'), C = await import('./src/completes.js'), OB = await import('./src/ownbars.js'), wrong = [];
  const save = more => ({ odo: 0, caps: 99, bins: {}, known: [0], found: [], revealed: [], bought: [], jobsDone: [], garage: [], build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), ...more });
  const list = PARTS.bars, lie = JSON.stringify(world.STASHES), copy = () => JSON.parse(lie), at = l => l.map(q => [q.x, q.z, q.gear, q.kits, q.cloth, q.supply].join());
  for (const s of [save(), save({ chapter: 2, free: true }), save({ pass: true, story: { id: 'x' } })]) {
    const l = copy(); L.dress(s, l);
    if (L.story(s) || L.cut(s, 0, 'bars', list) !== list || L.cutBoxes(s, list) !== list || L.cutBikes(s, 0, list) !== list || JSON.stringify(l) !== lie || L.can(s, 'frames') || L.can(s, 'bars') || !L.can(s, 'wheels') || !L.can(s, 'draw')) wrong.push('something changes outside a story game');
  }
  const names = [...L.TIERS], told = MAP_ID === 'tutorial' ? [{ work: { on: true, done: [] } }] : MAP_ID === 'wheelhouse' ? [{ chapter: 2, work: { on: true, done: [] } }, { chapter: 2, loot: { blue: true }, work: { on: true, done: ['gondola'] } }, { chapter: 3, loot: { blue: true }, work: { on: true, done: ['gondola'] } }] : [{ chapter: 2 }, { chapter: 3 }];
  const seen = [];
  for (const stage of told) {
    const count = names.map(() => 0), most = L.cap(save(stage));
    for (let r = 0; r < 6; r++) {
      const s = save({ ...stage, odo: r * 4000 + 1 });
      for (const i of WORKSHOPS.keys()) {
        const shelf = E.shelf(i, s), D = L.dealer(s, i), dealt = E.dealt(i, s), W = WORKSHOPS[i].name;
        if (shelf.length < 4 && WORKSHOPS[i].kind !== 'frames') wrong.push(`${W} has ${shelf.length} things for sale`);
        if (!!dealt.length !== !!D?.open(s) || dealt.some(o => PARTS.frame.find(p => p.id === o.id).brand !== D.brand)) wrong.push(`${W} deals ${dealt.length} frames`);
        for (const o of [...shelf, ...E.brakeRack(i, s), ...E.backRoom(i, s), E.freeBin(i, s)].filter(o => o?.id && PARTS[o.slot] && o.slot !== 'drivetrain')) {
          const p = PARTS[o.slot].find(q => q.id === o.id), t = L.baseTier(o.slot, p);
          count[L.tierOf(o.slot, o.id, o.condition)]++;
          if (t > most || o.slot === 'frame' && (MAP_ID === 'tutorial' || ['Rivendell', 'Crust'].includes(p.brand))) wrong.push(`${W} has the ${o.id} too soon`);
        }
      }
    }
    const l = copy(); L.dress(save(stage), l);
    if (at(l).join('|') !== at(copy()).join('|')) wrong.push('a stash moved');
    for (const q of l.filter(q => q.slot && !q.gear && !q.cloth && !q.kits && !q.supply)) if (!PARTS[q.slot]?.some(p => p.id === q.id)) wrong.push(`a stash holds no such part: ${q.slot} ${q.id}`);
    if (MAP_ID === 'tutorial' && l.some(q => q.slot && PARTS[q.slot] && !q.bling && !['light', 'headlamp'].includes(q.slot) && L.tierOf(q.slot, q.id) > 1)) wrong.push('a stash on the first island is better than white');
    seen.push(`up to ${names[most]}: ${names.map((n, i) => count[i] && `${count[i]} ${n.toLowerCase()}`).filter(Boolean).join(', ')}`);
  }
  for (const l of Object.values(L.PRIZES)) for (const [id, [slot, part]] of Object.entries(l)) if (!PARTS[slot]?.some(p => p.id === part)) wrong.push(`the prize for ${id}, ${part}, is no part`);
  const chapter = (await import('./src/repairs.js')).CHAPTER;                     // the island's own chapter: nothing in it goes without, but the three that give a tool, or whose part comes with Hal's badge
  if (chapter) for (const id of [...chapter.orders.map(o => o.id), ...chapter.moves.map(m => m.ask?.id)]) if (id && !L.PRIZES[chapter.outer ? 5 : chapter.n ?? 1]?.[id] && !['1 signal', '2 works', '2 light'].includes(`${chapter.n ?? 1} ${id}`)) wrong.push(`${id} gives no part`);
  const opens = (...t) => ['wheels', 'draw', 'frames', 'bars'].filter(k => L.can(save({ chapter: 3, trade: Object.fromEntries(t.map(k => [k, 1])) }), k)).join();
  if (opens() || opens('truing') !== 'wheels' || opens('grinder') !== 'draw' || opens('welder') || opens('grinder', 'welder') !== 'draw,frames' || opens('bender') !== 'bars') wrong.push('the tools do not open what they should');
  // Bars: every one that can be bent.
  const s = save(), rides = new Set(), before = PARTS.bars.length, O = OB.BAR_OPTIONS;
  for (const width of Object.keys(O.width)) for (const rise of Object.keys(O.rise)) for (const sweep of Object.keys(O.sweep)) {
    const b = OB.makeBars({ width, rise, sweep }, { id: 'own-bars-check' });
    const { addBars } = await import('./src/catalogue.js'); addBars([b]);
    const on = normalise({ ...STOCK, bars: b.id }), Y = layout(resolve(on)), nums = [...Object.values(tuneFor(on)).flat().filter(v => typeof v === 'number'), Y.lean, ...Y.hand, ...Y.bar.line.flat()];
    if (on.bars !== b.id || nums.some(v => !Number.isFinite(v))) wrong.push(`bars ${width}/${rise}/${sweep} do not go on`);
    rides.add(JSON.stringify(rideStats(on)));
  }
  const one = OB.bend(s, { width: '800' }), two = OB.bend(s, {});
  PARTS.bars.splice(before);
  OB.loadBars(JSON.parse(JSON.stringify(s)));
  if (one.id === two.id || PARTS.bars.length !== before + 2 || L.tierOf('bars', one.id) !== 4 || rides.size < 10) wrong.push('home-bent bars are lost, or all ride alike');
  PARTS.bars.splice(before);
  expect(!wrong.length, `story loot: ${[...new Set(wrong)].slice(0, 8).join('; ')}`);
  console.log(`Story loot: ${seen.join(' | ')}; ${Object.values(O).slice(0, 3).reduce((n, o) => n * Object.keys(o).length, 1)} shapes of home-bent bars go on.`);
}

if (!process.env.MAP) { // A horse given a sugar cube (Finn, 2026-12-26: "then they're like your friend", "at least for a little bit"): it comes along beside the bike, stands when you do, and has had enough in the end.
  await drawn(); const T = await import('./vendor/three.module.js'), { createLivestock } = await import('./src/livestock.js'), { PAL, SUGAR } = await import('./src/snacks.js');
  const flat = { height: () => 0, onFloor: () => null, feetAt: () => null, surfaceAt: () => 'grass', blocked: () => null, HALF: 1e5, inTowerSolid: () => false, SOLIDS: [], LOGS: [] }, b = { x: 0, z: 0, vx: 0, vz: 0 }, gone = [];
  const L = createLivestock({ scene: new T.Scene(), world: flat, bike: b, herds: [{ kind: 'horse', breed: 0, name: 'bay', x: 0, z: 0, animals: [[2, 0], [30, 30]] }], bye: c => gone.push(c) });
  const run = (sec, v) => { for (let t = 0; t < sec; t += 1 / 30) { b.vz = v; b.z += v / 30; L.frame(1 / 30, t * 1000); } };
  run(1, 0); const c = L.horseNear(0, 0, 0), before = !!c && !L.isPal(c); L.befriend(c); run(3, 0); run(20, 9);
  const beside = [c.x - b.x, c.z - b.z]; run(6, 0); const stood = [c.x, c.z], at = Math.hypot(c.x - b.x, c.z - b.z); run(5, 0); const still = Math.hypot(c.x - stood[0], c.z - stood[1]);
  expect(before && Math.abs(Math.abs(beside[0]) - 3.4) < 1.2 && Math.abs(beside[1]) < 3 && at < 9 && still < 0.1 && L.isPal(c) && !gone.length, `a horse that is your friend, at 20 mph: ${beside.map(v => v.toFixed(1))} from the bike; ${at.toFixed(1)} m off when you stop, and it moves ${still.toFixed(2)}`);
  run(PAL, 0); expect(SUGAR.first > 0 && !L.isPal(c) && gone.length === 1, 'a sugar cube should be a friend for a while, not for good'); }
// For checks that build what the game draws: three.js for node, and a canvas that draws nothing in place of the browser's.
async function drawn() {
  const { registerHooks } = await import('node:module');
  registerHooks({ resolve: (s, c, next) => s === 'three' ? { url: new URL('./vendor/three.module.js', import.meta.url).href, shortCircuit: true } : next(s, c) });
  const pen = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 100 }) : () => new Proxy({}, { get: () => () => {} }), set: (t, k, x) => (t[k] = x, true) });
  globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => pen }) };
}
// Quick hands (quickhands.js): on foot, with the crosshair on a can, a full shot from each slingshot, gun and bow goes to that can, seen
// from behind the shoulder, down the sights or from your own eyes; the wheel's slots are where they are drawn; a throw is harder the longer
// it is held. The same on every map.
if (!process.env.MAP) {
  const H = await import('./src/quickhands.js'), { SLINGS } = await import('./src/gear.js'), { launch, step, passBy } = await import('./src/throws.js'), { TARGETS } = await import('./src/venues.js');
  const flat = { ...world, height: () => 0, surfaceAt: () => 'grass', blocked: () => null }, eye = [0, 1.55, 0], cams = { shoulder: [-0.42, 1.9, -3.5], sights: [-0.55, 1.7, -1.75], eyes: [0, 1.64, 0.12] }, wide = [];
  let shot = 0;
  for (const [id, g] of Object.entries(SLINGS)) for (const [from, cam] of Object.entries(cams)) for (const far of [4, 8, 15, 25]) for (const side of [-3, 0, 2]) {
    const can = [side, 0.065, far], d = can.map((v, i) => v - cam[i]), L = Math.hypot(...d), dir = d.map(v => v / L);
    const to = H.crosshairOn(cam, dir, 0.6 + Math.max(0, -cam[2]), (x, y) => y > 0.02, [[...can, 0.15]]), at = H.shotAt(eye, to, g), s = launch('stone', ...eye, at.yaw, at.pitch, 1, g);
    let near = Infinity;
    for (let t = 0; t < 4 && !s.done; t += 1 / 240) { const a = [s.x, s.y, s.z]; step(s, 1 / 240, flat); near = Math.min(near, passBy(a, [s.x, s.y, s.z], can)); }
    shot++; if (!(near < TARGETS.can.hit)) wide.push(`${id} from the ${from} at ${far} m: ${near.toFixed(2)} m off`);
  }
  expect(!wide.length, `quick hands: ${wide.length} of ${shot} shots miss what the crosshair is on: ${wide.slice(0, 5).join('; ')}`);
  for (let n = 3; n <= 16; n++) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; expect(H.slotAt(n, Math.sin(a), -Math.cos(a)) === i, `quick hands: slot ${i} of ${n} on the wheel is picked wrong`); }
  expect(H.slotAt(8, 0.1, 0.1) === -1 && H.powerAt(0) === H.TAP && H.powerAt(H.FULL) === 1 && H.powerAt(9) === 1 && H.powerAt(0.3) < H.powerAt(0.5), 'quick hands: the throw or the wheel at rest is wrong');
  console.log(`Quick hands: ${shot} shots on foot all go where the crosshair is.`);
}
// His hands in the scenes of Second Best Day Ever (src/second/props.js createArm): the back of a hand turned outward is on its own side whichever way he faces,
// a thumb is never on the wrong side of a left hand, no hold bends the wrist further than a wrist goes, and the forearm ends at the heel of the hand.
if (!process.env.MAP) {
  await drawn();
  const was = globalThis.localStorage; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };   // the story's save tidies up as it loads
  const T = await import('three'), { createArm } = await import('./src/second/props.js').finally(() => { globalThis.localStorage = was; }), V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), bad = new Set(), X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0);
  let holds = 0, worst = 0;
  for (const s of [1, -1]) {
    const arm = createArm(new T.Group(), { s }), axes = () => arm.hand.matrix.extractBasis(X, Y, Z), mirrored = () => { axes(); if (X.dot(Y.clone().cross(Z)) * -s < 0.99) bad.add('a hand with its thumb on the wrong side'); };
    for (let i = 0; i < 16; i++) {
      const turn = v => v.applyAxisAngle(UP, i / 16 * 2 * Math.PI), on = turn(V(s * 0.15, 1.2, 0.45)), elbow = turn(V(s * 0.35, 0.95, 0.12));
      arm.set(on, elbow, 0.3, 0.2); mirrored();
      if (Y.dot(turn(V(s, 0, 0))) < 0.5) bad.add('a hand turned over, facing some ways');
      for (let a = 0; a < 12; a++) for (let e = -2; e <= 2; e++) {
        const h = a / 12 * 2 * Math.PI, v = e * 0.6, axis = V(Math.cos(h) * Math.cos(v), Math.sin(v), Math.sin(h) * Math.cos(v));
        arm.hide(); arm.grip(on, elbow, axis, 0.03); mirrored(); holds++;
        const way = on.clone().sub(elbow).normalize(), side = X.clone().addScaledVector(way, -X.dot(way)).normalize(); if (Math.abs(way.dot(axis)) < 0.97 && UP.clone().addScaledVector(way, -way.y).normalize().dot(side) < (way.clone().cross(UP).dot(side) * s > 0 ? -0.9 : -0.55)) bad.add('a thumb turned round underneath');
        worst = Math.max(worst, Math.abs(Math.asin(Math.max(-1, Math.min(1, on.clone().sub(elbow).normalize().dot(X))))));
        if (arm.at.heel.distanceTo(V(0, 0, 0).setFromMatrixPosition(arm.hand.matrix).addScaledVector(Z, -0.05)) > 0.045) bad.add('a forearm that misses its hand');
      }
    }
  }
  if (worst > 0.9) bad.add(`a wrist bent ${Math.round(worst * 57.3)} degrees sideways`);
  // From your own eyes (src/ownarm.js; Finn, 2026-12-26: "no floating arms, no nonsense ... look at this long tube arm"): wherever a hand is, the bones keep their length,
  // the arm starts at a shoulder by the eyes, a hand in easy reach leaves the elbow bent, and one out of all reach is not out there without an arm.
  const { eyes, UPPER, FORE, REACH, MOST } = await import('./src/ownarm.js'); let looks = 0;
  for (const s of [1, -1]) for (let i = 0; i < 12; i++) for (const far of [0.3, 0.45, 0.7, 1, 1.4, 3]) for (const low of [-0.1, -0.5, -1]) {
    const arm = createArm(new T.Group(), { s }), f = V(Math.sin(i), 0, Math.cos(i)), r = V(-f.z, 0, f.x), eye = V(5 * i, 1.6, 3), on = eye.clone().addScaledVector(f, far).addScaledVector(r, -s * 0.12).add(V(0, low, 0)), hint = eye.clone().addScaledVector(f, 0.1).addScaledVector(r, -s * 0.36).add(V(0, -0.45, 0));
    eyes.rest(); eyes.look(eye, on);
    for (let n = 0; n < 90; n++) { arm.grip(on, hint, UP, 0.03); eyes.step(1 / 60); }
    arm.grip(on, hint, UP, 0.03); looks++;
    const { shoulder, elbow, heel } = arm.at, up = shoulder.distanceTo(elbow), fore = elbow.distanceTo(heel), off = shoulder.distanceTo(eyes.shoulder(s, V(0, 0, 0)).add(eyes.lean)), away = eyes.shoulder(s, V(0, 0, 0)).distanceTo(on);
    if (Math.abs(up - UPPER) > 0.004 || Math.abs(fore - FORE) > 0.004) bad.add(`an arm of ${up.toFixed(2)} and ${fore.toFixed(2)} m, ${far} m ahead`);
    if (away < REACH + MOST - 0.1 && off > 0.09) bad.add(`a shoulder ${off.toFixed(2)} m from where it should be, ${far} m ahead`);
    if (eyes.lean.length() > MOST + 0.001) bad.add('leaning further than a step');
    if (away > 2 && V(0, 0, 0).setFromMatrixPosition(arm.hand.matrix).distanceTo(eye) > 1.6) bad.add('a hand far out by itself');
    if (away < 0.5 && shoulder.distanceTo(heel) > 0.97 * (UPPER + FORE)) bad.add('a straight arm for something near');
  }
  eyes.rest();
  expect(!bad.size, `his hands: ${[...bad].join('; ')}`);
  console.log(`\nHis hands: ${holds} holds, the wrist never over ${Math.round(worst * 57.3)} degrees to the side; ${looks} seen from your own eyes, no bone stretched`);
}
// The kendama in the hand: every change of the wrist goes one way round whichever way you face (a half turn left to a slerp does not), without a jump, and base
// cup is palm up (Finn, 2026-12-25: "it's penguin base cup, not real base cup").
if (!process.env.MAP) {
  const T = await import('three'), { turned, kenPose, poseKen } = await import('./src/kenMesh.js'), KD = await import('./src/kendama.js'), ways = [], jumps = [], q = new T.Quaternion();
  for (const a in KD.POSES) for (const b in KD.POSES) if (a < b && KD.POSES[a].grip === KD.POSES[b].grip) {
    const seen = [];
    for (let i = 0; i < 24; i++) {
      const f = i * Math.PI / 12, back = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -f);
      let last = null;
      for (let n = 0; n <= 40; n++) { turned(a, b, n / 40, f, q); if (last && last.angleTo(q) > 0.35) jumps.push(`${a} to ${b}`); last = q.clone(); if (n === 20) seen.push(back.clone().multiply(q)); }
    }
    if (seen.some(s => s.angleTo(seen[0]) > 0.01)) ways.push(`${a} to ${b}`);
  }
  const k = KD.createKendama({ rand: () => 0.5 }), S = kenPose(), at = new T.Vector3(); let K;
  for (let i = 0; i < 180; i++) { k.step(1 / 60, { x: 0, y: 1, toss: i === 60, flip: false, alt: false }); K = poseKen(k, S, at, 0.7, 1 / 60); }
  // The hand gives with a catch, the same at any frame rate, and never jumps, in a long moshikame too.
  const { kenEvent } = await import('./src/kenMesh.js'), gives = [30, 60, 120].map(fps => {
    const g = KD.createKendama({ rand: () => 0.5 }), G = kenPose(); let low = 0, last = null, fast = 0;
    for (let i = 0; i < fps * 6; i++) {
      for (const e of g.step(1 / fps, { x: 0, y: g.state === 'on_big' ? 1 : 0, toss: i > fps && g.phase === 'rest', flip: false, alt: false })) kenEvent(e, g, G);
      const P = poseKen(g, G, at, 0, 1 / fps), y = P.H.y - P.H0.y; if (last !== null) fast = Math.max(fast, Math.abs(y - last) * fps); last = y; low = Math.min(low, y);
    }
    return { low, fast };
  });
  console.log(`  a catch: the hand sinks ${gives.map(g => (g.low * -39.37).toFixed(1)).join(', ')} in at 30, 60 and 120 frames a second, ${Math.max(...gives.map(g => g.fast)).toFixed(1)} m/s at most`);
  expect(gives.every(g => g.low < -0.03 && g.low > -0.15 && g.fast < 2), 'kendama: the hand does not give with a catch, or jumps');
  // Stuntplane (Finn's clip, 2026-12-25): the hand waits above the ken's spike and presses down on it, then lets the locked pair go and has it by the ken; nothing jumps.
  const stunt = [30, 60, 120].map(fps => {
    const g = KD.createKendama({ rand: () => 0.5 }), G = kenPose(), out = { clear: 9, up: 0, fast: 0, apart: 0, names: [], t: 0 }; let last = null, wait = 0;
    Object.assign(g, { state: 'stunt_grip', y: KD.HANG.stunt, swing: 0 });
    for (let i = 0; i < fps * 4; i++) {
      wait = g.phase === 'rest' ? wait + 1 / fps : 0;
      const was = g.state, ev = g.step(1 / fps, { x: 0, y: 0, toss: wait > 0.8 && was !== 'spiked', flip: false, alt: false });
      for (const e of ev) { kenEvent(e, g, G); if (e.type === 'land' || e.type === 'miss') out.names.push(e.name ?? e.why); }
      const P = poseKen(g, G, at, 0.7, 1 / fps), tip = new T.Vector3(...KD.SEATS.spike).applyQuaternion(P.kenQ).add(P.kenAt), up = P.tamaAt.y - tip.y;
      if (g.state === 'stunt_grip' && g.phase === 'fly') { out.t += 1 / fps; out.up = Math.max(out.up, P.tamaAt.y - P.H.y); if (g.timeLeft() > 0.03) out.clear = Math.min(out.clear, up); }
      if (g.locked || g.state === 'spiked') out.apart = Math.max(out.apart, tip.distanceTo(P.tamaAt));
      const now = [P.tamaAt.clone(), P.kenAt.clone(), P.palm.at.clone()]; if (last) out.fast = Math.max(out.fast, ...now.map((p, j) => p.distanceTo(last[j]) * fps)); last = now;
    }
    return out;
  });
  console.log(`  stuntplane: ${stunt[1].names.join(', ')}; ${stunt.map(s => `${(s.t * 1000).toFixed(0)} ms, the hand up ${(s.up * 39.37).toFixed(1)} in, the spike ${(s.clear * 39.37).toFixed(1)} in short of it at the closest, ${s.fast.toFixed(1)} m/s at most`).join('; ')}`);
  expect(stunt.every(s => s.names.join() === 'Stuntplane,Stuntplane regrip' && s.clear > -0.012 && s.up > 0.05 && s.fast < 4.5 && s.apart < 0.01), 'kendama: a stuntplane goes through the tama, jumps, or comes apart as it is let go');
  // Nothing jumps in a juggle, a swap or a flip (Finn, 2026-12-26: "very jerky"): how much the speed of the hand and of the two parts changes from one frame to the next, m/s, and how far the ken's turning does, degrees a frame.
  const jerks = [['juggle', 'tgg', 0, 0], ['juggle to spike', 'tgg', 0, -1], ['juggle to small cup', 'tgg', -1, 0], ['swap', 'tg', 0, 0], ['swap to lighthouse', 'tg', 0, 1], ['swap to inward lunar', 'tg', -1, 0], ['kenflip juggle', 'fgg', 0, 0]].map(([name, keys, x, y]) => {
    const g = KD.createKendama({ rand: () => 0.5 }), G = kenPose(), P = [], most = { hand: 0, part: 0, turn: 0 }, names = [], w = new T.Quaternion();
    Object.assign(g, { state: 'on_big', y: KD.POSES.big.at[1], swing: 0 });
    for (let i = 0; i < 150; i++) {
      const b = i >= 30 && (i - 30) % 9 === 0 ? keys[(i - 30) / 9] : null;
      for (const e of g.step(1 / 60, { x: i < 30 ? 0 : x, y: i < 30 ? 0 : y, toss: b === 't', flip: b === 'f', alt: b === 'g' })) { kenEvent(e, g, G); if (e.type === 'land' || e.type === 'miss') names.push(e.name ?? e.why); }
      const p = poseKen(g, G, at, 0.7, 1 / 60); P.push([p.palm.at.clone(), p.kenAt.clone(), p.tamaAt.clone(), p.kenQ.clone()]);
      if (i < 2) continue;
      const [a, b1, c] = P.slice(-3), jerk = n => a[n].clone().add(c[n]).addScaledVector(b1[n], -2).length() * 60, turn = (q, r) => w.copy(q).invert().premultiply(r).clone();
      most.hand = Math.max(most.hand, jerk(0)); most.part = Math.max(most.part, jerk(1), jerk(2)); most.turn = Math.max(most.turn, turn(a[3], b1[3]).angleTo(turn(b1[3], c[3])) * 57.3);
    }
    return { name, most, names };
  });
  console.log(`  frame to frame, the hand / a part (m/s) / the ken's turning (degrees): ${jerks.map(j => `${j.name} ${j.most.hand.toFixed(1)} / ${j.most.part.toFixed(1)} / ${j.most.turn.toFixed(0)}`).join('; ')}`);
  expect(jerks.every(j => j.names.length === 1 && /juggle|swap/i.test(j.names[0]) && j.most.hand < 3 && j.most.part < 3 && j.most.turn < 25), 'kendama: the hand, the ken or the tama jumps in a juggle or a swap');
  // A juggle as Finn's clips have it (2026-12-26: "the juggles looked kind of crazy": the ken went up through the tama, and the tama was thrown back without ever being in the hand). Metres between the two while they
  // change places, under nothing being one inside the other; seconds the tama lies in the hand; how far the hand sinks before it throws; how long the ken is up.
  const { KEN, SARADO, TAMA } = await import('./src/kenShape.js'), loose = new T.Vector3();
  const between = p => { loose.copy(p.tamaAt).sub(p.kenAt).applyQuaternion(p.kenQ.clone().invert()); const near = (prof, along, off) => Math.min(...prof.map(([r, h]) => Math.hypot(Math.max(0, off - r), along - h))) - TAMA; return Math.min(near(KEN, loose.y, Math.hypot(loose.x, loose.z)), near(SARADO, loose.x, Math.hypot(loose.y - KD.TIE, loose.z))); };
  const real = [['juggle', 'tgg', 0, 1], ['to small cup', 'tgg', -1, 1], ['inward', 'tgg', 0, -1], ['double', 'tgfg', 0, 1], ['from a lighthouse', 'tgg', 0, 1, 'lh_st']].flatMap(([name, keys, x, dir, from = 'on_big']) => [30, 60, 144].map(fps => {
    const g = KD.createKendama({ rand: () => 0.5 }), G = kenPose(), o = { name, fps, clear: 9, held: 0, dip: 0, up: 0, lands: '' }, tama = from !== 'on_big'; let on = null, t = 0, n = 0, thrown = 0, taken = null;
    Object.assign(g, { state: from, dest: from, y: tama ? KD.KEN_SPOTS.lighthouse.at : KD.POSES.big.at[1], swing: 0 });
    for (; t < 3; t += 1 / fps) {
      const due = t > 0.5 && n < keys.length && t - 0.5 >= n * 0.1, b = due ? keys[n++] : null;
      for (const e of g.step(1 / fps, { x: t < 0.5 ? 0 : x, y: 0, toss: b === 't', flip: b === 'f', alt: b === 'g', inward: dir < 0 && t > 0.5 })) { kenEvent(e, g, G); if (e.type === 'swap') { if (e.to === 'tama') { thrown = t; on = 'tama'; } else if (on) { o.up = t + g.other.left - thrown; on = null; } } if (e.type === 'land' || e.type === 'miss') o.lands = e.name ?? e.why; }
      const P = poseKen(g, G, at, 0.7, 1 / fps);
      if (g.next || g.other || g.tight) o.clear = Math.min(o.clear, taken === null && g.hands.length === 0 && t < 0.6 ? 9 : between(P));
      if (on && !g.other) { o.held += 1 / fps; o.dip = Math.min(o.dip, P.H.y - P.H0.y); }
      taken = g.other;
    }
    return o;
  }));
  console.log(`  a juggle: ${real.filter(o => o.fps === 60 && o.up).map(o => `${o.name}: ${(o.clear * 39.37).toFixed(1)} in between them at the closest, the tama ${(o.held * 1000).toFixed(0)} ms in the hand, which sinks ${(-o.dip * 39.37).toFixed(1)} in, the ken up ${(o.up * 1000).toFixed(0)} ms`).join('; ')}`);
  expect(real.every(o => /juggle/i.test(o.lands) && o.clear > 0 && (o.name === 'from a lighthouse' || (o.held > 0.14 && o.held < 0.45 && o.dip < -0.03 && o.dip > -0.16 && o.up > 0.3 && o.up < 0.56))), `kendama: in a juggle the ken and the tama go through each other, or the tama is not caught and thrown: ${JSON.stringify(real.filter(o => !(o.clear > 0)).map(o => [o.name, o.fps, +o.clear.toFixed(3), o.lands]))}`);
  // Thrown onto the tama it keeps on axis, over end to end and never round or sideways, whatever it came out of and whichever way it is turning, and the stick picks the cup that comes
  // down (Finn, 2026-12-26: "keep it on axis and make it so the stick maps to the cup"; 2026-12-27: "flips to inward lunar should never do a half barrel in the air. just straight flip").
  // [from, the buttons (t toss, f flip, g grip, I inward held), the stick, what it is called, the way the cup that is down points on the ken]
  const small = [1, 0, 0], big0 = [-1, 0, 0], tip = [0, 1, 0], base0 = [0, -1, 0];
  const axis = [['on_big', 'tggg', 0, 0, 'Juggle swap lunar', big0], ['on_big', 'tggg', 0, 1, 'Juggle swap lighthouse', base0], ['on_big', 'tggg', -1, 0, 'Juggle swap inward lunar', small], ['on_big', 'tggg', 0, -1, 'Juggle swap airplane', tip], ['on_big', 'tggg', 1, 0, 'Juggle swap stilt', tip],
    ['on_big', 'Itggg', -1, 0, 'Inward juggle swap inward lunar', small], ['on_big', 'tg', -1, 0, 'Swap inward lunar', small], ['on_big', 'Itg', -1, 0, 'Inward swap inward lunar', small], ['on_big', 'tgg', 0, 0, 'Juggle big cup', null], ['on_big', 'tgf', -1, 0, 'Double swap inward lunar', small],
    ['on_sbase', 'tg', -1, 0, 'Swap inward lunar', small], ['on_sbase', 'tggg', -1, 0, 'Juggle swap inward lunar', small], ['tama_grip', 't', -1, 0, 'Inward lunar', small], ['tama_grip', 'f', -1, 0, '1 turn inward lunar', small], ['tama_grip', 'tgg', -1, 0, 'Juggle inward lunar', small], ['tama_grip', 'Itgg', -1, 0, 'Inward juggle inward lunar', small],
    ['lunar_st', 't', -1, 0, 'Half flip inward lunar', small], ['lunar_st', 'f', -1, 0, 'Lunar flip, inward lunar', small], ['lunar_st', 'If', -1, 0, 'Lunar inward flip, inward lunar', small], ['inward_st', 'f', -1, 0, 'Inward lunar flip', small], ['planed', 'f', -1, 0, null, small], ['lh_st', 'f', -1, 0, null, small], ['stilt_st', 'f', -1, 0, null, small]].map(([from, what, x, y, says, cup]) => {
    const inward = what[0] === 'I', keys = what.replace('I', ''), g = KD.createKendama({ rand: () => 0.5 }), G = kenPose(), st = KD.STATES[from], o = { from, what, says, off: 0, lands: '', down: 1 }; let n = 0, P;
    Object.assign(g, { state: from, y: st.pose ? KD.POSES[st.pose].at[1] : st.spot ? KD.KEN_SPOTS[st.spot].at : KD.HANG[st.grip], swing: 0 });
    for (let t = 0; t < 4; t += 1 / 60) {
      const b = t > 0.5 && n < keys.length && t - 0.5 >= n * 0.1 ? keys[n++] : null, on = t > 0.5 && t < 2;
      for (const e of g.step(1 / 60, { x: on ? x : 0, y: on ? y : 0, toss: b === 't', flip: b === 'f', alt: b === 'g', inward: on && inward })) { kenEvent(e, g, G); if (e.type === 'land' || e.type === 'miss') o.lands ||= e.name ?? e.why; }
      P = poseKen(g, G, at, 0.7, 1 / 60);
      if (P.tamaHeld && g.phase === 'fly') o.off = Math.max(o.off, Math.asin(Math.min(1, Math.abs(new T.Vector3(1, 0, 0).applyQuaternion(P.kenQ).dot(P.R)))) * 57.3);
    }
    if (cup) o.down = -new T.Vector3(...cup).applyQuaternion(P.kenQ).y;
    o.ok = (says ? o.lands === says : /inward lunar/.test(o.lands)) && o.off < 12 && o.down > 0.85; return o;
  });
  console.log(`  onto the tama ${axis.length} ways, how far the ken leaves its axis: ${Math.max(...axis.map(o => o.off)).toFixed(1)} degrees at most (${axis.reduce((a, b) => a.off > b.off ? a : b).lands})`);
  expect(axis.every(o => o.ok), `kendama: thrown onto the tama the ken twists, or the stick does not pick the cup: ${JSON.stringify(axis.filter(o => !o.ok))}`);
  { const s = KD.POSES.sbig, l = KD.POSES.ssmall; expect(s.y[0] < -0.8 && l.y[0] < -0.8 && s.x[1] < -0.99 && l.x[1] > 0.99, 'kendama: in sara grip the spike is not to the left, base cup out to the right, under big cup and small cup'); }
  const spike = new T.Vector3(0, 1, 0).applyQuaternion(K.kenQ), big = new T.Vector3(-1, 0, 0).applyQuaternion(K.kenQ).dot(K.F);
  console.log(`  the wrist: ${ways.length} changes go either way round, ${jumps.length} jump; base cup has its spike ${spike.y < -0.99 ? 'down' : 'up'}, the big cup ${big > 0.9 ? 'away from you' : 'elsewhere'}, the palm ${K.palm.y.y < 0 ? 'up' : 'down'}, the thumb ${[K.R, K.U, K.F].map(a => K.palm.x.dot(a).toFixed(1)).join(' ')} (right, up, away)`);
  expect(!ways.length && !jumps.length, `kendama: the ken goes round as you happen to face, or jumps: ${[...ways, ...new Set(jumps)]}`);
  expect(k.state === 'on_base' && spike.y < -0.99 && big > 0.9 && K.palm.y.y < 0 && K.palm.x.dot(K.R) > 0.2 && K.palm.x.dot(K.F) > 0.2, 'kendama: a base cup is not held palm up, spike down, the big cup away from you');
}

// The kendama's shape (kenShape.js): the makers' size, and the tama touching what it sits on, at every seat the rules play by, and going into none of it.
{
  const { KEN, SARADO, TIE, TAMA, BEVEL, DEEP, SEATS } = await import('./src/kenShape.js'), pts = [], span = (a, k) => Math.max(...a.map(p => p[k])) - Math.min(...a.map(p => p[k]));
  for (const [prof, sar] of [[KEN, 0], [SARADO, 1]]) for (let i = 1; i < prof.length; i++) for (let u = 0; u < 1; u += 0.2) for (let j = 0; j < 72; j++) {
    const r = prof[i - 1][0] + (prof[i][0] - prof[i - 1][0]) * u, y = prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * u, c = r * Math.cos(j * Math.PI / 36), z = r * Math.sin(j * Math.PI / 36);
    pts.push(sar ? [y, TIE + c, z] : [c, y, z]);
  }
  // Not what is inside the hole or its bevel: on the spike that is down the ken; in a bird and the like, down as the tama is held.
  const tips = { bird: [-0.21, 0.978], lbird: [0.21, 0.978], handle: [-1, 0], spike: [0, 1] }, off = Object.entries(SEATS).map(([id, [x, y, z]]) => {
    const up = tips[id], near = Math.min(...pts.map(p => { const d = [p[0] - x, p[1] - y, p[2] - z], down = up ? -(d[0] * up[0] + d[1] * up[1]) : 0, l = Math.hypot(...d); return up && down > (id === 'spike' ? -0.02 : 0) && Math.sqrt(Math.max(0, l * l - down * down)) < BEVEL ? 9 : l; }));
    return [id, (near - TAMA) * 1000];
  }), room = (TAMA - Math.sqrt(TAMA ** 2 - BEVEL ** 2) + DEEP - (KEN.at(-1)[1] - SEATS.spike[1] + TAMA)) * 1000;
  console.log(`  the kendama: ${(span(KEN, 1) * 1000).toFixed(0)} mm tall, ${(span(SARADO, 1) * 1000).toFixed(0)} across, a ${TAMA * 2000} mm tama; from the wood at rest, mm: ${off.map(([id, d]) => `${id} ${d.toFixed(1)}`).join(', ')}; ${room.toFixed(1)} mm of hole left over the spike`);
  expect(Math.abs(span(KEN, 1) - 0.169) < 0.001 && span(SARADO, 1) <= 0.075 && room > 0 && off.every(([, d]) => d > -0.8 && d < 2.5), 'kendama: not a real one\'s size, or the tama sits in the wood or off it');
}

// Your hands on what you aim (aimhands.js), here since it needs three: nothing jumps through the draw, the reload, the lever and the
// pump, and what shows of each arm is no longer than an arm (a bow is held out on a straight one). Same on every map.
if (!process.env.MAP) {
  await drawn();
  const A = await import('./src/aimhands.js'), { SLINGS } = await import('./src/gear.js'), said = [], far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const smooth = (name, at, T, most) => { let last = at(0), worst = 0; for (let t = 1 / 60; t <= T; t += 1 / 60) { const p = at(t); worst = Math.max(worst, far(p, last)); last = p; } if (!(worst < most)) said.push(`${name} jumps ${worst.toFixed(3)}`); };
  const kinds = [...new Set([...Object.values(SLINGS).map(g => g.type), 'revolver'])];
  for (const kind of kinds) for (const does of ['drawn', 'load', 'work', 'pump']) for (const side of ['left', 'right']) {
    const at = t => A.aimGrip(kind, { [does]: t })[side];
    smooth(`the ${side} hand on a ${kind}, ${does}`, t => at(t).at, 1, 0.06);
    for (const t of [0, 0.5, 1]) { const arm = far(at(t).at, at(t).elbow); if (!(arm > 0.1 && arm < 0.8)) said.push(`the ${side} forearm on a ${kind}, ${does}, is ${arm.toFixed(2)} m`); }
  }
  smooth('raising it', t => [A.raise(t / 0.3)], 0.4, 0.12); smooth('the kick', t => A.kick(t), 1, 0.05); smooth('the bands', t => [A.flick(t)], 0.6, 0.12);
  if (A.raise(1)) said.push('raised, it is not level');
  expect(!said.length, `aiming, your hands: ${said.join('; ')}`);
  console.log(`\nYour hands on ${kinds.length} kinds of thing to aim: both stay on it, no jumps.`);
}

// Coffee made by hand (brewing.js): from one frame to the next neither the kettle, the plunger nor a hand at work jumps, nothing goes into the
// ground, and each hand is let go by the end.
if (!process.env.MAP) {
  await drawn();
  const { makeBrewKit } = await import('./src/brewing.js'), { BREWERS } = await import('./src/snacks.js'), { Group, Box3 } = await import('./vendor/three.module.js'), said = new Set();
  for (const [id, B] of Object.entries(BREWERS)) {
    const g = new Group(), kit = makeBrewKit(g), was = {}, N = B.time * 60;
    kit.show(id);
    const low = new Box3(); g.updateMatrixWorld(true); g.traverseVisible(m => { if (m.isMesh) low.union(new Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld)); });
    expect(low.min.y > -0.001, `${B.name}: something is in the ground`);
    if (!B.hands) continue;
    for (let i = 0; i <= N; i++) {
      const o = kit.pose(id, i / N, i / 60), now = { };
      for (const h of [1, -1]) if (o[h].w > 0.02) now[`hand ${h}`] = o[h].at.clone();
      g.traverse(m => { if (m.isMesh && m.visible && m.scale.y === 1) now[m.id] = m.position.clone(); });
      for (const k in now) if (was[k] && was[k].distanceTo(now[k]) > 0.05) said.add(`${B.name}: ${k} jumps ${(100 * was[k].distanceTo(now[k])).toFixed(0)} cm at ${(i / 60).toFixed(1)} s`);
      for (const h of [1, -1]) if (o[h].at.y < 0.1 && o[h].w > 0.02) said.add(`${B.name}: a hand in the ground`);
      for (const k in was) delete was[k];
      Object.assign(was, now);
    }
    if (kit.out[1].w > 0.01 || kit.out[-1].w > 0.01) said.add(`${B.name}: a hand is still at it at the end`);
  }
  expect(!said.size, `making coffee: ${[...said].join('; ')}`);
  console.log(`\nCoffee by hand: ${Object.values(BREWERS).filter(B => B.hands).map(B => B.name).join(' and ')}, no jumps.`);
}

// Smoke tricks (smoketricks.js, smoke.js): the button picks one only during a drag and is nobody else's till it is let go; every trick ends; a
// big O hangs long enough to throw at, a disc through its middle or its edge breaks it up once, one that misses doesn't.
if (!process.env.MAP) {
  await drawn();
  const { createSmoke } = await import('./src/smoke.js'), { SMOKE_TRICKS, createPicker } = await import('./src/smoketricks.js'), { Scene } = await import('./vendor/three.module.js');
  const s = {}, P = createPicker(s), tap = () => { const mine = P.step(true, true); P.step(false, true); return mine; };
  expect(!P.step(true, false), 'smoke tricks: the button is taken with no drag held'); P.step(true, true);
  expect(P.pick === null, 'smoke tricks: a button held from before the drag picks one'); P.step(false, true);
  expect(tap() && P.pick === SMOKE_TRICKS[0].id, 'smoke tricks: the first tap picks nothing'); tap();
  expect(P.step(true, true) && P.step(true, false) && !P.step(false, false), 'smoke tricks: the button is let go of too soon, or never');
  const did = P.blow(); expect(did?.first && did.id === SMOKE_TRICKS[2].id && P.blow() === null, 'smoke tricks: the one picked is not the one blown');
  P.step(false, true); tap(); expect(P.pick === did.id, 'smoke tricks: the last one done is not the first offered');
  for (let i = 1; i < SMOKE_TRICKS.length; i++) tap();
  tap(); expect(P.pick === null, 'smoke tricks: no way back to none');
  const still = () => [0, 0], blow = (trick, secs, wind = still) => { const m = createSmoke(new Scene()); m.breathe(b => { b.at.set(0, 1.5, 0); b.dir.set(0, 0, 1); }, { wait: 0, trick, n: 5 }); let most = 0; for (let t = 0; t < secs; t += 1 / 60) { m.frame(1 / 60, wind); most = Math.max(most, m.count); } return { m, most }; };
  for (const { id } of SMOKE_TRICKS) { const { m, most } = blow(id, 14); expect(most > 15 && most < 400 && m.count === 0, `smoke tricks: ${id} has ${most} puffs at most and ${m.count} left`); }
  for (const [secs, x, want] of [[2, 0, 'through'], [6, 0, 'through'], [3, 0.42, 'clip'], [3, 0.9, null]]) {
    const { m } = blow('hoop', secs, () => [1.5, 0]); let got = null, again = null;
    for (let z = 0; z < 4; z += 0.1) { const h = m.through([x + 0.06 * secs * 1.5, 1.6, z], [x + 0.06 * secs * 1.5, 1.6, z + 0.1]); if (h) { again = got; got = h; } }
    expect(got === want && !again, `a disc ${x} m off the middle of a big O ${secs} s old: ${got}, not ${want}`);
  }
  const { m: hung } = blow('hoop', 2), eye = [0, 1.64, 0], on = hung.ringOn(eye, [0, 0, 1]);      // thrown walking, from the hand, at where you look through it
  expect(on && hung.through([0.45, 1.26, 0.4], on.map((v, i) => v + 0.1 * (v - [0.45, 1.26, 0.4][i]))) === 'through', 'a disc thrown at a big O you look through misses it');
  expect(!hung.ringOn(eye, [0, 0, 1]) && !blow('hoop', 2).m.ringOn(eye, [0.6, 0, 0.8]), 'a disc is aimed at a ring that is broken, or not looked at');
  console.log(`\nSmoke tricks: ${SMOKE_TRICKS.length}, each one blown and gone; a disc breaks a big O once`);
}

// Cable housing, on every bike there is a rig for and every frame with each kind of brake it takes: no sharp bend, and nothing run
// through a tube. The bike is really built, so three.js and a canvas that draws nothing stand in for the browser. Same on every map.
if (!process.env.MAP) {
  await drawn();
  const { buildBike, fuse } = await import('./src/bikeMesh.js'), { still } = await import('./src/partMesh.js'), { Line3, Vector3 } = await import('./vendor/three.module.js');
  const rigs = Object.entries(PRESETS), brake = type => PARTS.brakes.find(b => b.type === type).id;
  for (const f of PARTS.frame) for (const type of f.mounts === 'disc' ? ['disc'] : f.mounts === 'both' ? ['canti', 'disc'] : ['canti']) rigs.push([`${f.id} (${type})`, normalise({ ...STOCK, frame: f.id, brakes: brake(type) })]);
  // The framebuilder's bends, each with each, on every kind of frame, small and extra large.
  const FB = await import('./src/framebuild.js'), { addFrames } = await import('./src/catalogue.js'), bends = [];
  let n = 0;
  for (const tire of Object.keys(FB.TIRES)) for (const top of Object.keys(FB.OPTIONS.top)) for (const down of Object.keys(FB.OPTIONS.down)) for (const type of ['canti', 'v', 'disc']) {
    const f = FB.makeFrame({ tire, top, down, back: n % 2 ? 'bow' : 'straight', fork: ['raked', 'sweep', 'straight'][n % 3], size: n % 4 < 2 ? 'S' : 'XL', tubing: n % 5 ? 'stout' : 'light', joins: 'lugs', lugs: Object.keys(FB.OPTIONS.lugs)[n % 5], mounts: type === 'disc' ? 'disc' : 'rim' }, { id: `own-check-${n++}` });
    bends.push(f); rigs.push([`a built ${tire} ${f.design.size}, top ${top}, down ${down} (${type})`, null, f, type]);
  }
  // Bars bent at home (ownbars.js), the widest and narrowest, flat and tall, straight and swept.
  const OB = await import('./src/ownbars.js'), { addBars } = await import('./src/catalogue.js'), own = [];
  for (const width of ['600', '800']) for (const rise of ['0', '90']) for (const sweep of ['8', '35', '65']) own.push(OB.makeBars({ width, rise, sweep }, { id: `own-bars-${width}-${rise}-${sweep}` }));
  addBars(own);
  for (const b of own) rigs.push([`home-bent bars ${b.width}/${b.rise}/${b.sweep}`, normalise({ ...STOCK, bars: b.id })]);
  addFrames(bends);
  for (const r of rigs) if (r[2]) r[1] = normalise({ ...STOCK, frame: r[2].id, brakes: brake(r[3]) });
  // Chainrings and chain stays (Finn, 2026-12-22: "sometimes the front chainrings intersect the chainstays ... make this not happen"):
  // as drawn, nothing that turns with the cranks (teeth, bolts, arms) touches the frame or a run of housing on it, on every bike built
  // here and with every crankset and swapped set of rings each frame takes. Both are cut into rings 2 mm wide round the bottom bracket:
  // how far in the cranks come on each side there, and how far out the frame does.
  const { crankset } = await import('./src/partMesh.js'), { crankOut, spread, ARM_X } = await import('./src/geometry.js'), { MeshBasicMaterial } = await import('./vendor/three.module.js');
  const BINS = 100, binOf = r => Math.floor(r * 500), bare = new MeshBasicMaterial();
  const each = (obj, on) => { obj.updateWorldMatrix(true, true); obj.traverse(o => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, at = i => new Vector3().fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld);
    for (let i = 0; i < n; i += 3) on(at(i), at(i + 1), at(i + 2));
  }); };
  // The inner face of what turns: [right, left], each the least distance out in each bin. A face covers every bin between its corners.
  const inward = (obj, y, z) => {
    const near = [0, 1].map(() => new Float32Array(BINS).fill(9));
    each(obj, (...t) => {
      const r = t.map(q => binOf(Math.hypot(q.y - y, q.z - z))), x = t.map(q => q.x), s = x[0] + x[1] + x[2] < 0 ? 0 : 1, least = Math.max(0, Math.min(...x.map(q => s ? q : -q)));
      for (let b = Math.min(...r); b <= Math.max(...r) && b < BINS; b++) near[s][b] = Math.min(near[s][b], least);
    });
    return near;
  };
  const outward = (bike, y, z) => {
    const far = [0, 1].map(() => new Float32Array(BINS).fill(-9)), put = q => { const b = binOf(Math.hypot(q.y - y, q.z - z)), s = q.x < 0 ? 0 : 1; if (b < BINS) far[s][b] = Math.max(far[s][b], Math.abs(q.x)); }, q = new Vector3();
    for (const g of bike.userData.slots.frame) each(g, (a, b, c) => { for (const [m, n] of [[a, b], [b, c], [c, a]]) for (let i = 0, k = Math.ceil(m.distanceTo(n) / 0.002); i <= k; i++) put(q.lerpVectors(m, n, k ? i / k : 0)); });
    for (const { r, pts } of bike.userData.housed.runs) for (let i = 1; i < pts.length; i++) for (let j = 0; j < 8; j++) { q.lerpVectors(pts[i - 1], pts[i], j / 8); q.x += Math.sign(q.x) * r; put(q); }
    return far;
  };
  const air = (near, far, by = 0) => { let least = 9; for (const s of [0, 1]) for (let b = 16; b < BINS; b++) least = Math.min(least, near[s][b] + by - far[s][b]); return least; };   // from 32 mm out: nearer in, the arms' bosses are over the shell
  const cranksets = new Map(), turning = (c, set) => {
    const key = `${c.base ?? c.id} ${set?.id ?? ''}`;
    if (!cranksets.has(key)) cranksets.set(key, inward(crankset(set ? { ...c, rings: set.teeth, ringColor: set.color, ringDrilled: !!set.drilled, guard: false } : c, () => bare), 0, 0));
    return cranksets.get(key);
  };
  let cranked = 0, rub = [Infinity];
  const swept = new Set(), crankCheck = (name, build, bike) => {
    const L = bike.userData.L, [, y, z] = L.bb, far = outward(bike, y, z), own = air(inward(bike.userData.crank, y, z), far), say = (d, what) => { cranked++; if (d < rub[0]) rub = [d, `${name}, ${what}`]; };
    say(own, 'as built');
    const f = resolve(build).frame, key = `${f.id} ${f.wheel}`;
    if (swept.has(key) || f.custom) return;
    swept.add(key);
    const len = Math.hypot(y - L.rear[1], z - L.rear[2]);
    for (const c of PARTS.cranks) {
      if (c.base && c.base !== c.id || why('cranks', c, build)) continue;
      const on = { ...build, cranks: c.id };
      for (const set of [null, ...PARTS.rings.filter(r => r.id !== 'none' && !(r.base && r.base !== r.id) && !why('rings', r, on))]) {
        const by = spread(f).wide + crankOut(f, len, set?.teeth ?? c.rings);
        say(air(turning(c, set), far, by), `${title(c)}${set ? ` with ${title(set)}` : ''}`);
      }
    }
  };
  // Pedals (Finn, 2026-12-24: "The pedals sit kind of like in the cranks. Make sure they come out of the cranks properly"): every pedal on
  // every crank, as drawn, is clear of the arm it screws into. The arm is measured round the pedal's eye, the pedal at its innermost.
  const { pedal, eyeFace, pedalOut } = await import('./src/partMesh.js'), inner = new Map();
  for (const p of PARTS.pedals) if (!p.base || p.base === p.id) for (const s of [-1, 1]) {
    let least = 9;
    each(pedal(p, () => bare, s), (...t) => { for (const q of t) least = Math.min(least, s * q.x); });
    inner.set(p, Math.min(inner.get(p) ?? 9, pedalOut(p) + least));
  }
  let bite = [Infinity], screwed = 0;
  for (const c of PARTS.cranks) if (!c.base || c.base === c.id) {
    let eye = 0;
    each(crankset(c, () => bare), (...t) => { for (const q of t) if (Math.hypot(Math.abs(q.y) - 0.17, q.z) < 0.02) eye = Math.max(eye, Math.abs(q.x)); });
    for (const [p, least] of inner) { const d = ARM_X + eyeFace(c) + least - eye; screwed++; if (d < bite[0]) bite = [d, `${title(p)} on ${title(c)}`]; }
  }
  expect(bite[0] > 0.003, `a pedal sits ${bite[0] > 0 ? 'against' : 'in'} its crank (${(bite[0] * 1000).toFixed(1)} mm): ${bite[1]}`);
  console.log(`Pedals: ${screwed} pairs of pedal and crank, every pedal out past the arm (closest ${(bite[0] * 1000).toFixed(1)} mm, ${bite[1]})`);
  // Crank caps (Finn, 2026-12-22: "some extractor caps are not showing with White Industries cranks"): every cap that goes on a crank stands
  // proud of the arm it is in, on both arms; a preload cap is on the left one only, but on White Industries' both are bolted.
  let capped = 0;
  for (const c of PARTS.cranks) for (const cap of PARTS.crankCaps) {
    if (c.base && c.base !== c.id || cap.base && cap.base !== cap.id || cap.spindle !== c.spindle) continue;
    const CAP = new MeshBasicMaterial(), ARM = new MeshBasicMaterial(), out = new Map([[CAP, [0, 0]], [ARM, [0, 0]]]);
    crankset({ ...c, color: -2 }, k => k === -1 ? CAP : k === -2 ? ARM : bare, { caps: { ...cap, color: -1 } }).traverse(o => {
      if (o.isMesh && out.has(o.material)) each(o, (...t) => { for (const q of t) if (Math.hypot(q.y, q.z) < 0.024) { const far = out.get(o.material), s = q.x < 0 ? 0 : 1; far[s] = Math.max(far[s], Math.abs(q.x)); } });
    });
    capped++;
    for (const s of c.spindle === 'external' && cap.style !== 'extractor' && c.brand !== 'White Industries' ? [1] : [0, 1])
      expect(out.get(CAP)[s] > out.get(ARM)[s] + 0.0005, `${title(cap)} can't be seen on the ${s ? 'left' : 'right'} arm of the ${title(c)}`);
  }
  console.log(`Crank caps: ${capped} pairs of crank and cap, each cap out where it shows.`);
  const tube = new Line3(), near = new Vector3();
  let runs = 0, tight = [Infinity], deep = [0], low = [Infinity], lows = 0, forks = 0, away = [0];
  for (const [name, build] of rigs) {
    const bike = buildBike(build, { rider: false, lite: true }), { housed, L } = bike.userData;
    crankCheck(name, build, bike);
    // A step-through's top tube runs on past the seat tube as two thin stays: the air between them and the widest tyre the frame takes.
    if (housed.low.length) {
      const tyre = spread(resolve(build).frame).tyre; lows++;
      for (const { r, pts } of housed.low) for (const p of pts) {
        const air = Math.hypot(Math.hypot(p.y - L.rear[1], p.z - L.rear[2]) - L.rim - tyre, p.x) - tyre - 0.002 - r;
        if (air < low[0]) low = [air, name];
      }
    }
    // A front disc's line goes down the fork leg (Finn, 2026-12-22): never in the leg, and beside it from under the crown to where it leaves for the caliper.
    if (housed.fork) {
      const { r, pts, leg } = housed.fork, gap = p => Math.min(...leg.map(s => { tube.set(s.a, s.b).closestPointToPoint(p, true, near); return near.distanceTo(p) - s.r - r; }));
      const foot = leg.at(-1).b, long = leg[0].a.distanceTo(foot); forks++;
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i].clone().sub(pts[i - 1]), b = pts[i + 1].clone().sub(pts[i]), bend = a.dot(b) < 0 ? 0 : pts[i - 1].distanceTo(pts[i + 1]) / 2 / Math.max(1e-6, Math.sin(a.angleTo(b))), up = pts[i].distanceTo(foot), d = gap(pts[i]);
        if (bend < tight[0]) tight = [bend, `${name}, front disc`];
        if (-d > deep[0]) deep = [-d, `${name}, front disc`];
        if (up < long - 0.08 && up > long * 0.55 && d > away[0]) away = [d, name];
      }
    }
    for (const { of, r, pts } of housed.runs) {
      runs++;
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i].clone().sub(pts[i - 1]), b = pts[i + 1].clone().sub(pts[i]);
        const bend = a.dot(b) < 0 ? 0 : pts[i - 1].distanceTo(pts[i + 1]) / 2 / Math.max(1e-6, Math.sin(a.angleTo(b)));
        if (bend < tight[0]) tight = [bend, `${name}, ${of}`];
        if (pts[0].distanceTo(pts[i]) < 0.012 || pts.at(-1).distanceTo(pts[i]) < 0.012) continue;      // by its stop, which sits on the tube
        for (const s of housed.solid) {
          tube.set(s.a, s.b).closestPointToPoint(pts[i], true, near);
          const d = s.r + r - near.distanceTo(pts[i]);
          if (d > deep[0]) deep = [d, `${name}, ${of}`];
        }
      }
    }
  }
  for (const f of PARTS.frame) if (f.wheel === '26' && !f.fatTyres && !f.custom) { const build = normalise({ ...STOCK, frame: f.id, wheel: '650b' }); crankCheck(`${f.id} on 650b`, build, buildBike(build, { rider: false, lite: true })); }
  expect(rub[0] > 0.0004, `the cranks or chainrings ${rub[0] > 0 ? 'nearly touch' : 'cut into'} the frame (${(rub[0] * 1000).toFixed(1)} mm): ${rub[1]}`);
  console.log(`Chainrings: ${cranked} bikes, cranksets and sets of rings, none touching a chain stay (closest ${(rub[0] * 1000).toFixed(1)} mm, ${rub[1]})`);
  // Every bag goes through what a bike ridden and a bike on show do (a stem bag's can holder, with no can in it, once stopped the game).
  for (const bag of PARTS.stembag) for (const done of [fuse, still]) try { done(buildBike(normalise({ ...STOCK, stembag: bag.id }), { rider: false, lite: true })); } catch (e) { expect(false, `a bike with ${bag.name} can not be drawn: ${e.message}`); }
  for (const f of bends) PARTS.frame.splice(PARTS.frame.findIndex(q => q.id === f.id), 1);
  expect(lows > 1 && low[0] > 0.002, `a step-through's low stays: ${lows} tried, ${(low[0] * 1000).toFixed(1)} mm off the widest tyre: ${low[1]}`);
  expect(tight[0] > 0.018, `housing bent to ${(tight[0] * 1000).toFixed(0)} mm: ${tight[1]}`);
  expect(forks > 30 && away[0] < 0.006, `a front disc's housing ${(away[0] * 1000).toFixed(1)} mm off the fork leg: ${away[1]} (${forks} tried)`);
  expect(deep[0] < 0.002, `housing ${(deep[0] * 1000).toFixed(1)} mm into a tube: ${deep[1]}`);
  console.log(`Cable housing: ${runs} runs on ${rigs.length} bikes, the tightest bend ${(tight[0] * 1000).toFixed(0)} mm (${tight[1]}), at most ${(deep[0] * 1000).toFixed(1)} mm into a tube; ${forks} front disc lines down the fork leg, at most ${(away[0] * 1000).toFixed(1)} mm off it`);
}

// Nobody comes apart (Finn, 2026-12-25: "joints come disconnected"): in every top, coat and pair of trousers the arm starts closed and round, the body reaches out
// over it, and the two sides of an elbow or a knee share one ring of corners however far it bends. The same on every map.
if (!process.env.MAP) {
  await drawn();
  const { dressRider, bone, bone2 } = await import('./src/riderMesh.js'), { CLOTHES } = await import('./src/apparel.js'), THREE = await import('three'), bad = [];
  const V = (...p) => new THREE.Vector3(...p), worn = CLOTHES.filter(c => ['top', 'over', 'bottoms'].includes(c.slot));
  for (const c of worn) {
    const g = new THREE.Group(), r = dressRider(g, { hip: [0, 0.94, 0], shoulder: [0.19, 1.42, 0] }, { kit: { [c.slot]: c.id } }, null, 1);
    let side = 0; for (const o of r.body.children) if (o.isMesh) { o.updateMatrix(); const b = new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrix); if (b.max.y > 1.38 && b.max.y < 1.6) side = Math.max(side, b.max.x); }
    if (side < 0.19) bad.push(`${c.id}: the body stops at ${side.toFixed(3)} m, short of the shoulder`);
    // Its ring at the joint, in the world: the widest of the pieces that come to it from one side.
    const ring = (list, joint, end) => {                  // joint: how far along the list's own bone it is; end: the pieces that stop there, or the ones that start
      let best = [], most = 0;
      for (const m of list) {
        const w = m.userData.bend?.knee ?? m.userData.weld;
        if (!w || Math.abs(m.userData.t[end ? 1 : 0] - joint) > 1e-9) continue;
        m.updateMatrix(); const P = Array.from({ length: w.n }, (_, i) => V().fromBufferAttribute(m.geometry.attributes.position, w.first + i).applyMatrix4(m.matrix));
        const c = P.reduce((q, x) => q.add(x), V()).divideScalar(P.length), wide = Math.max(...P.map(x => x.distanceTo(c)));
        if (wide > most) most = wide, best = P;
      }
      return best;
    };
    const open = (A, B) => !A.length || !B.length ? Infinity : Math.max(...A.map(p => Math.min(...B.map(q => p.distanceTo(q)))));
    r.limbs.forEach((L, i) => {
      const s = i ? 1 : -1, first = L.arm.filter(m => m.userData.t[0] < 0.05);
      if (!first.some(m => { const q = m.geometry.attributes.position; let top = 1, at = 1; for (let n = 0; n < q.count; n++) if (q.getY(n) < top) top = q.getY(n), at = Math.hypot(q.getX(n), q.getZ(n)); return at < 0.02; })) bad.push(`${c.id}: the top of an arm is open`);
      for (const [elbow, wrist, knee, ankle] of [[[0.25, 1.15, 0], [0.27, 0.9, 0.05], [0.1, 0.5, 0], [0.1, 0.06, 0]], [[0.3, 1.2, 0.2], [0.05, 1.35, 0.3], [0.12, 0.95, 0.44], [0.12, 0.5, 0.4]], [[0.45, 1.5, -0.1], [0.3, 1.7, 0.05], [0.3, 1.1, 0.35], [0.1, 0.8, 0.05]]]) {
        const at = q => V(s * q[0], q[1], q[2]);
        bone2(L.arm, V(s * 0.19, 1.42, 0), at(elbow), at(wrist)); bone(L.thigh, V(s * 0.09, 0.94, 0), at(knee)); bone(L.shin, at(knee), at(ankle));
        const E = open(ring(L.arm, 0.5, false), ring(L.arm, 0.5, true)), K = open(ring(L.shin, 0, false), ring(L.thigh, 1, true));
        if (!(E < 1e-4)) bad.push(`${c.id}: an elbow open by ${E} m`);
        if (!(K < 1e-4)) bad.push(`${c.id}: a knee open by ${K} m`);
      }
    });
    // The hips (Finn, 2026-12-26: "the hip region of the new characters looks a little weird"): shorts are one skin a leg, and the two meet down the middle however the legs go.
    const [a, b] = r.limbs.map(L => L.seat), B = a.userData.bend;
    for (const knees of [[[-0.1, 0.5, 0], [0.1, 0.5, 0]], [[-0.1, 0.52, -0.15], [0.12, 0.75, 0.4]], [[-0.4, 1.1, 0.2], [0.15, 1.3, 0.25]], [[-0.1, 0.95, 0.44], [0.1, 0.6, -0.3]]]) {
      r.limbs.forEach((L, i) => bone(L.thigh, V(i ? 0.09 : -0.09, 0.94, 0), V(...knees[i])));
      let apart = 0, middle = 0;
      for (let i = 0; i < B.level.length; i++) if (Math.abs(B.rest[i * 3] - 0.09) < 1e-6 && !B.level[i]) { middle++; apart = Math.max(apart, V().fromBufferAttribute(a.geometry.attributes.position, i).add(a.position).distanceTo(V().fromBufferAttribute(b.geometry.attributes.position, i).add(b.position))); }
      if (middle < (c.kind === 'kilt' ? 9 : 12) || !(apart < 1e-5)) bad.push(`${c.id}: the two halves of the seat come apart by ${apart} m (${middle} corners)`);
    }
  }
  console.log(`Joints: ${worn.length} tops, coats and trousers, every joint closed.`);
  expect(!bad.length, `joints left open: ${bad.slice(0, 6).join('; ')}`);
}
// People you meet (Finn, 2026-12-22: "solid animations"): a rider's last metres to a hangout, off the bike, back on and away, with no
// jumps; and the figure they are drawn as poses with real numbers through every gesture. The same on every map.
if (!process.env.MAP) {
  let seed = 31; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { createRiders } = await import('./src/riders.js'), P = await import('./src/peopleMesh.js'), { someone } = await import('./src/apparel.js'), { HUBS } = await import('./src/hangouts.js');
  const R = createRiders(rand), r = R.riders[8], h = HUBS.find(h => h.kind !== 'party' && h.kind !== 'meet' && h.stands.length && h.bikes.length), far = { x: 1e5, z: 1e5, v: 0, heading: 0 }, dt = 1 / 60;
  const [bx, bz, bh] = h.bikes[0], [sx, sz, sf] = h.stands[0];
  Object.assign(r, { x: bx + 5, z: bz + 5 });
  R.settle(r, { hub: h.id, standI: 0, bikeI: 0, bike: [bx, bz], heading: bh, facing: sf, stand: [sx, sz] });
  const me = P.person(someone(9)), seen = { roll: 0, off: 0, mount: 0 };
  let step = 0, turn = 0, was = null, yaw = 0, t = 0, gone = false;
  for (; t < 90 && !gone; t += dt) {
    R.step(dt, far);
    if (!r.at) { gone = true; break; }
    const a = r.at;
    if (a.roll) seen.roll++; else if (a.off < 1) seen.off++; else if (a.mount) seen.mount++;
    if (!a.roll) {
      const o = a.off < 1 ? a.off : a.mount ? 1 - Math.min(1, a.mount) : 1;
      P.live(me, dt, { x: a.walk[0], y: 0, z: a.walk[1], face: a.facing, look: null, sesh: null, lift: 0, talk: t % 6 < 2, off: o < 1 ? { x: bx, z: bz, heading: bh, t: o } : null });
      const S = me.userData.life;
      if (was) step = Math.max(step, Math.hypot(me.position.x - was[0], me.position.z - was[1]));   // as drawn: the step to the bike's side is made there
      was = [me.position.x, me.position.z];
      if (yaw != null && seen.off > 1) turn = Math.max(turn, Math.abs(S.yaw - yaw) / dt);
      yaw = S.yaw;
    }
    if (t > 30 && !a.leaving) R.leave(r, null);
  }
  for (const g of ['wave', 'nod', 'laugh', 'shrug', 'cheer', 'offer', 'give', 'take']) { P.act(me, g, [0, 0, 1]); for (let k = 0; k < 20; k++) P.live(me, dt, { x: sx, y: 0, z: sz, face: 0, look: [0, 1, 0], sesh: { hold: 'beer', id: 'house', left: 1 }, lift: k / 20 }); }
  // Sitting (Finn, 2026-12-24: picnics): on the ground, an edge or a seat, the hips are as high as what they are on, and they get up again.
  const hips = () => me.skeleton.boneMatrices[13], sat = [['cross', 0.12], ['out', 0.115], ['knees', 0.115], ['side', 0.12], ['edge', 0.105], [1, 0.55]].map(([sit, high]) => { for (let k = 0; k < 180; k++) P.live(me, dt, { x: sx, y: 0, z: sz, face: 0, look: null, sit }); return Math.abs(hips() - high); }), low = Math.max(...sat);
  for (let k = 0; k < 180; k++) P.live(me, dt, { x: sx, y: 0, z: sz, face: 0, look: null });
  expect(low < 0.03 && hips() > 0.8, `people should sit down on what they sit on and get up again: ${low.toFixed(3)} m out, ${hips().toFixed(2)} m standing`);
  // Picnics (picnics.js): two riders are found a place on grass and sit; yours gets company, and everybody is up and away again when it is packed.
  {
    const { createPicnics, WORDS } = await import('./src/picnics.js'), RR = createRiders(rand), said = [];
    const Q = createPicnics({ scene: { add() {} }, world, riders: RR, say: (r, line) => said.push(line), toast() {} }), far = world.PATHS.filter(p => p.surface !== 'road'), at = { x: 0, z: 0, look: 0 };
    let tries = 0, own = null;
    for (; tries < 60 && !Q.theirs(); tries++) { const p = far[Math.floor(rand() * far.length)]; at.x = p.pts[0]; at.z = p.pts[1]; Q.soon(); Q.step(dt, at, true); }
    const T = Q.theirs(), seat = r => Math.hypot(r.at.walk[0] - r.at.stand[0], r.at.walk[1] - r.at.stand[1]), run = n => { for (let k = 0; k < n; k++) { RR.step(dt, { x: 1e5, z: 1e5, v: 0, heading: 0 }); Q.step(dt, at, true); } };
    if (T) { at.x = T.P.x; at.z = T.P.z; run(600); }
    const pair = T ? T.at.filter(r => r?.at?.picnic?.down && seat(r) < 0.05).length : 0, talked = said.length;
    if (T) for (let k = 0; k < 400 && !own; k++) { const a = k * 2.4, x = T.P.x + Math.sin(a) * (6 + k * 0.4), z = T.P.z + Math.cos(a) * (6 + k * 0.4); if (!Q.layOut(x, z, 0)) own = Q.mine(); }
    if (own) { at.x = own.P.x; at.z = own.P.z; Q.sitDown(Q.near(at.x, at.z)); run(3600); }
    const guests = own ? own.at.filter(r => r?.at?.picnic?.down) : []; Q.getUp(); Q.pack(); const off = () => guests.every(r => !r.at?.picnic); for (let k = 0; k < 40 && !off(); k++) run(90);   // up and away within a minute; by then one may be at something else
    expect(T && pair === 2 && talked >= 1 && guests.length >= 1 && off() && WORDS.every(w => w.length > 1), `picnics: ${tries} tries for a place, ${pair} of 2 sat, ${talked} lines, ${guests.length} came to yours, ${guests.filter(r => r.at?.picnic).length} never left`);
  }
  let bones = 0, bad = 0;
  me.traverse(o => o.isSkinnedMesh && o.skeleton.boneMatrices.forEach(v => { bones++; if (!Number.isFinite(v)) bad++; }));
  console.log(`Meeting people: a rider rides up ${(seen.roll * dt).toFixed(1)} s, off the bike in ${(seen.off * dt).toFixed(1)} s, back on in ${(seen.mount * dt).toFixed(1)} s; never moves more than ${(step * 100).toFixed(0)} cm or turns over ${turn.toFixed(1)} rad/s in a frame; ${bones / 16} bones`);
  expect(gone && seen.roll && seen.off && seen.mount && step < 0.12 && turn < 4.4, 'riders should ride up, step off, walk over and get back on without a jump');
  expect(bones > 0 && !bad, 'the figures people are drawn as should pose with real numbers');
  // Every kind of drink, smoke, vape, snack and coffee (handheld.js): up to the lips, never jumping, and over the wire to a friend (net.js).
  const { kindAt } = await import('./src/snacks.js'), N = await import('./src/net.js'), v = me.position.clone(), prev = v.clone(), at = v.clone();
  let far1 = [0, ''], jump = [0, ''], n = 1, lost = [];
  for (let q; (q = kindAt(n)); n++) {
    const has = N.unpack(JSON.parse(JSON.stringify(N.pack({ x: 0, y: 0, z: 0 }, null, { ...q, lift: 0.4, left: 0.6 })))).has;
    if (has?.what !== q.what || has.id !== q.id || Math.abs(has.lift - 0.4) > 0.04 || Math.abs(has.left - 0.6) > 0.04) lost.push(q.id);
    const { held } = me.userData; let near = Infinity;
    for (let k = 0; k < 240; k++) {
      P.live(me, dt, { x: sx, y: 0, z: sz, face: 0, look: null, sesh: { hold: q.what, id: q.id, left: 0.6 }, lift: Math.min(1, Math.max(0, k < 180 ? (k - 90) / 30 : (240 - k) / 30)) });
      held.tip(v);
      if (k > 60 && v.distanceTo(prev) > jump[0]) jump = [v.distanceTo(prev), q.id];
      prev.copy(v);
      if (k > 120 && k < 180) near = Math.min(near, at.setFromMatrixPosition(held.mesh.matrix).distanceTo(me.userData.life.mouthAt));
    }
    if (!(near < far1[0])) far1 = [near, q.id];
  }
  console.log(`In the hand: ${n - 1} kinds of drink, smoke and snack, all up to the lips (the farthest held ${(far1[0] * 100).toFixed(0)} cm off, ${far1[1]}), never moving more than ${(jump[0] * 100).toFixed(1)} cm a frame (${jump[1]})`);
  expect(n > 30 && n < 128 && !lost.length && far1[0] < 0.25 && jump[0] < 0.08, `every drink, smoke and snack should come up to the lips without a jump and read back for a friend: ${lost}`);

  // The same on a longboard (sidehand.js, which skis use too): regular and goofy, stood up and in a tuck, a sip and a drag come up to the lips, the hand never jumps, and a fall puts it all away.
  {
    const { createBoardHand } = await import('./src/boardhand.js'), L = await import('./src/boardlook.js'), B = await import('./src/board.js'), { makeHill } = await import('./src/boardhill.js'), T = await import('./vendor/three.module.js');
    const hill = makeHill(), bad = []; let far = 0, most = 0;
    for (const goofy of [false, true]) for (const tuck of [0, 1]) for (const what of ['beer', 'smoke']) {
      const scene = new T.Scene(), rider = L.buildRider({}), board = L.buildBoard('downhill'), hand = createBoardHand(scene), b = B.newBoard(hill, 20, 8, { goofy }), u = rider.userData, wrist = u.limbs[1].hand.position, was = new T.Vector3(), now = new T.Vector3(), name = `${goofy ? 'goofy' : 'regular'}, ${tuck ? 'tucked' : 'stood up'}, ${what}`;
      const frame = (held, i) => { B.step(b, { lean: 0, tuck, slide: 0, brake: 0, push: false }, 1 / 60, hill); hand.frame(1 / 60, held, rider, b, L.poseAll(rider, board, b, hill, 1 / 60)); now.copy(wrist).sub(u.body.position); if (i) most = Math.max(most, now.distanceTo(was)); was.copy(now); };
      for (let i = 0; i < 90; i++) frame(null, 0);
      let near = 9;
      for (let i = 0; i < 200; i++) { frame(i < 50 ? what : null, 1); const lips = u.mouth.clone().setY(u.mouth.y - u.high).applyQuaternion(u.head.quaternion); lips.y += u.high; near = Math.min(near, wrist.distanceTo(lips.applyMatrix4(u.body.matrix))); }
      far = Math.max(far, near); if (near > 0.3) bad.push(`${name}: the hand stops ${(near * 100).toFixed(0)} cm from the lips`);
      if (what === 'smoke' && !hand.side.smokeAt()) bad.push(`${name}: a lit smoke does not stay in the hand`);
      b.fall = { kind: 'slip', t: 0 }; for (let i = 0; i < 40; i++) hand.frame(1 / 60, what, rider, b, L.poseAll(rider, board, b, hill, 1 / 60));
      if (hand.side.raise > 0 || hand.side.smokeAt()) bad.push(`${name}: still held on the way down`);
    }
    console.log(`On a board: a sip and a drag come up to the lips each way round (the wrist within ${(far * 100).toFixed(0)} cm), the hand never moving more than ${(most * 100).toFixed(1)} cm a frame, and a fall puts them away`);   // (the most is a smoke fetched from behind the back in a tuck: a swing over ten frames; a jump would be half a metre)
    expect(!bad.length && most < 0.17, `on a board: ${bad.join("; ")}${most < 0.17 ? '' : ` the hand jumps ${(most * 100).toFixed(1)} cm`}`);
  }
}

// Cargo bikes and mini velos (Finn, 2026-12-22: "some playable omniums in the game"): an Omnium's bed is a place to pack things, and takes a
// lot; its fork turns with its bars, the rod between keeping its length; the bike shop always has one for sale; and a 20" bike rides at a bike's pace.
if (!process.env.MAP) {
  const { STOCK, resolve, why } = await import('./src/catalogue.js'), C = await import('./src/completes.js'), K = await import('./src/packing.js'), { tuneFor, rideStats } = await import('./src/tune.js');
  const { buildBike, turnBars } = await import('./src/bikeMesh.js'), { Vector3 } = await import('./vendor/three.module.js'), stock = rideStats(STOCK);
  const speeds = ['omnium-cargo', 'omnium-mini-max', 'boom-boat', 'neutrino'].map(id => [id, rideStats(C.buildFor(id)), tuneFor(C.buildFor(id))]);
  for (const [id, r] of speeds) expect(Math.abs(r.road - stock.road) < 5 && r.dirt > stock.dirt - 6, `${id}: ${r.road.toFixed(1)} km/h on the road where the stock bike does ${stock.road.toFixed(1)}`);
  for (const id of ['omnium-cargo', 'omnium-mini-max']) {
    const p = resolve(C.buildFor(id)), st = { build: C.buildFor(id), parcels: [1, 2, 3].map(key => ({ key, size: 2 })), load: [{ slot: 'frame', id: 'crust-evasion' }], owned: {} };
    const on = K.packed(st, p).filter(t => /^(parcel|find)/.test(t.key));
    expect(K.room(st, p) >= 7 && on.filter(t => t.at === 'cargo').length >= 3, `${id}: parcels go ${on.map(t => t.at)} with ${K.room(st, p)} of room`);
    expect(why('cargo', PARTS.cargo.find(q => q.id === 'wald-137'), C.buildFor(id)), `${id}: a basket goes on where the load bed is`);
    const bike = buildBike(C.buildFor(id), { rider: false, lite: true }), u = bike.userData, hub = () => { bike.updateMatrixWorld(true); return u.frontWheel.getWorldPosition(new Vector3()); };
    const straight = hub(); turnBars(u, 0.4);
    const turned = hub(), { on: [bars, fork], reach } = u.rod.userData, arm = ([g, q, at]) => q.clone().setX(reach).sub(at).applyMatrix4(g.matrix);
    expect(turned.distanceTo(straight) < 0.05 && u.steerF.quaternion.angleTo(u.steer.quaternion) < 1e-6 && Math.abs(turned.x - straight.x) > 0.005, `${id}: the front wheel doesn't turn with the bars`);
    for (const e of [bars, fork]) expect(arm(e).distanceTo(e[1].clone().add(u.rod.position)) < 1e-6, `${id}: the steering rod comes off an arm`);
  }
  const shop = WORKSHOPS.findIndex(W => W.kind === 'shop'), owned = Object.fromEntries(Object.keys(SLOTS).map(s => [s, {}]));
  for (let r = 0; r < 12; r++) expect(C.bikes(shop, { odo: r * 4000 + 1, bought: [], owned, build: STOCK, garage: [] }).some(b => b.id === 'omnium-cargo'), `no Omnium at the bike shop at restock ${r}`);
  console.log(`Cargo bikes and mini velos: ${speeds.map(([id, r, t]) => `${id} ${r.road.toFixed(0)} km/h road, ${r.dirt.toFixed(0)} dirt, quick ${t.quick.toFixed(2)}`).join('; ')} (stock ${stock.road.toFixed(0)}, ${stock.dirt.toFixed(0)}, ${tuneFor(STOCK).quick.toFixed(2)})`);

  // A kickstand folds up when you ride off (2026-12-24: its leg was being baked into the frame as built, so it stayed down on every bike).
  {
    const { fuse, poseBike } = await import('./src/bikeMesh.js'), { Box3 } = await import('./vendor/three.module.js'), flat = { height: () => 0, surfaceAt: () => 'road' };
    for (const { id } of PARTS.kickstand.filter(k => k.id !== 'none')) for (const mesh of [buildBike({ ...STOCK, kickstand: id }, { rider: false }), fuse(buildBike({ ...STOCK, kickstand: id }, { rider: false }))]) {
      const foot = onStand => {   // how high the lowest bit of the leg is off the ground
        poseBike(mesh, Object.assign(createBike(0, 0, 0, flat), { onStand }), false, 0.02); mesh.updateMatrixWorld(true);
        const box = new Box3(); for (const pivot of mesh.userData.kick) mesh.getObjectById(pivot.id) && box.expandByObject(pivot, true);
        return box.min.y;
      };
      const down = foot(true), up = foot(false);
      expect(Math.abs(down) < 0.06 && up > 0.2 && up < 1, `${id}: its leg is ${down.toFixed(2)} m off the ground parked and ${up.toFixed(2)} m riding`);
    }
  }

  // Fishing, as it is drawn (2026-12-24, on Finn's "an upgrade in ... the animations and doing things in the game"): a whole
  // outing with every rod, off the bank and cast, a take, a fight with a jump in it, the fish held up and let go. Nothing in it
  // may jump from one frame to the next: not the hands, the rod's tip, nor the fish. The rules are fishing.js's own.
  {
    const kept = { document: globalThis.document, random: Math.random }; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const el = () => ({ style: {}, dataset: {}, append() {}, classList: { contains: () => false }, width: 1, height: 1, getContext: kept.document.createElement().getContext });
    globalThis.document = { createElement: el, body: el() };
    const { createFishing } = await import('./src/angling.js'), F = await import('./src/fishing.js'), { Scene, PerspectiveCamera } = await import('./vendor/three.module.js');
    const spot = world.PATHS.flatMap(p => Array.from({ length: p.pts.length / 2 }, (_, i) => F.bankNear(p.pts[2 * i], p.pts[2 * i + 1], 14))).find(p => p && [-0.06, 0, 0.06].every(o => Array.from({ length: 15 }, (_, i) => 3 + i * 3).every(d => surfaceAt(p.x + Math.sin(p.yaw + o) * d, p.z + Math.cos(p.yaw + o) * d) === 'water')));
    expect(spot, 'fishing: no bank with room for the longest cast');
    const said = [], heard = new Set();
    for (const id of spot ? Object.keys(F.RODS) : []) {
      const kind = F.RODS[id].kind, fly = kind !== 'spin', lure = fly ? 'adams' : 'mepps', camera = new PerspectiveCamera(60, 16 / 9, 0.1, 500);
      const sound = new Proxy({}, { get: (t, k) => () => { heard.add(k); } }), state = { fishing: { ...F.freshFishing(), rods: [id], rod: id, lures: { [lure]: 9 }, lure, total: 9 } };   // past the lessons
      const g = createFishing({ scene: new Scene(), camera, state, save() {}, earn() {}, toast() {}, sound, panel: el() });
      const aim = { x: 0, y: 0, held: false, a: false, b: false, style: false, tilt: 0, pad: true }, at = {}, most = { hands: 0, tip: 0, fish: 0 }, where = {};
      let went = '';
      const see = (k, p, on = true) => {
        if (!on) { at[k] = null; return; }
        const v = p.clone(); if (at[k]) { const d = v.distanceTo(at[k]); const w = k.startsWith('hand') ? 'hands' : k; if (d > most[w]) { most[w] = d; where[w] = `${g.phase} at ${g.now.t.toFixed(2)} s`; } } at[k] = v;
      };
      const run = (secs, o = {}) => {
        for (let i = 0, n = Math.round(secs * 60); i < n; i++) {
          g.frame(1 / 60, Object.assign(aim, o)); if (!went.endsWith(g.phase)) went += ' ' + g.phase;
          const w = g.shown; w.body.updateMatrixWorld(true); w.rod.root?.updateMatrixWorld?.(true);
          const inBody = q => w.body.worldToLocal(q);
          w.arms.wrists.forEach((f, k) => see('hand' + k, inBody(f.getWorldPosition(new Vector3()))));
          see('tip', inBody(w.rod.end.getWorldPosition(new Vector3())));
          see('fish', w.fish?.position ?? new Vector3(), !!w.fish?.visible);
        }
      };
      g.start(spot); run(0.6);
      run(fly ? 2.55 : 0.85, { held: true, a: true }); run(0.1, { held: false, a: false });
      for (let i = 0; i < 300 && g.phase !== 'fish'; i++) run(1 / 60);
      expect(g.phase === 'fish', `fishing with the ${id}: the cast came to '${g.phase}'`); if (g.phase !== 'fish') continue;
      run(0.5); const m = g.now;
      m.fish = { id: 'rainbow', inches: 14, lb: F.weightOf('rainbow', 14) }; m.take = F.take(lure, 'rainbow', Math.random); m.phase = 'take'; m.t = 0; m.nib = 0;
      run(0.3); run(1 / 60, { style: true }); run(0.6, { style: false }); expect(g.phase === 'fight', `fishing with the ${id}: the hook set, but it is '${g.phase}'`); if (g.phase !== 'fight') continue;
      m.jumpT = 0.8; run(0.9);
      for (let i = 0; i < 3600 && g.phase === 'fight'; i++) { const f = m.fight; f.stamina = 0; f.run = 0; f.rest = 1; run(1 / 60, { held: true }); }
      expect(g.phase === 'landed', `fishing with the ${id}: a tired fish came to '${g.phase}'`); if (g.phase !== 'landed') continue;
      run(2, { held: false }); run(1 / 60, { a: true }); run(1.5, { a: false });
      said.push(`${id} ${(most.hands * 100).toFixed(0)}/${(most.tip * 100).toFixed(0)}/${(most.fish * 100).toFixed(0)}`);
      if (process.env.SHOW) console.log(id, most, where, went);
      expect(most.hands < 0.12 && most.tip < 0.25 * g.shown.rod.len && most.fish < 0.35, `fishing with the ${id}: something jumps, ${JSON.stringify(most)} ${JSON.stringify(where)}`);
      g.stop();
    }
    console.log(`Fishing, as drawn: the most the hands, the rod's tip and the fish move in a frame, cm: ${said.join(', ')}`);
    for (const k of ['tackle', 'castLine', 'lureIn', 'fishOut', 'fishIn', 'reel']) expect(heard.has(k), `fishing: a whole outing never asks for ${k}`);
    // The lesson (Finn, 2026-12-25: "on your first cast, like no matter what, you should catch a fish"): with every rod and lure a beginner's first three casts all
    // get a fish in a few seconds, the first is landed even reeling through everything or hardly at all, and each step is told. teach() does it again.
    let worst = 0, casts = 0; const steps = new Set();
    for (const id of spot ? Object.keys(F.RODS) : []) for (const lure of Object.keys(F.LURES).filter(l => F.fits(id, l))) for (const way of ['told', 'always', 'hardly']) {
      const made = [], doc = globalThis.document; globalThis.document = { ...doc, createElement: () => { const e = el(); made.push(e); return e; } };
      const state = { fishing: { ...F.freshFishing(), rods: [id], rod: id, lures: { [lure]: 9 }, lure } }, aim = { x: 0, y: 0, tilt: 0, pad: true };
      const g = createFishing({ scene: new Scene(), camera: new PerspectiveCamera(60, 16 / 9, 0.1, 500), state, save() {}, earn() {}, toast() {}, sound: new Proxy({}, { get: () => () => {} }), panel: el() });
      globalThis.document = doc;
      const run = (secs, o = {}) => { for (let i = 0, n = Math.max(1, Math.round(secs * 30)); i < n; i++) { g.frame(1 / 30, Object.assign(aim, o)); if (way === 'told') for (const e of made) if (e.textContent) steps.add(e.textContent); } };
      g.start({ ...spot, yaw: spot.yaw + 0.8 });
      for (let k = 0; k < (way === 'told' ? 4 : 1); k++) {
        if (k === 3) { state.fishing.total = 50; g.teach(); }
        run(0.4, { held: false, a: false, style: false }); run(0.1 + 0.4 * k, { held: true, a: true }); run(1 / 30, { held: false, a: false }); casts++;
        let t = 0; for (; t < 20 && g.phase !== 'take'; t += 1 / 30) run(1 / 30);
        worst = Math.max(worst, t); if (g.phase !== 'take') { expect(false, `fishing lesson: ${id}, ${lure}: cast ${k + 1} got no bite (${g.phase})`); break; }
        run(6); expect(g.phase === 'take', `fishing lesson: ${id}, ${lure}: the fish didn't wait to be hooked`); run(1 / 30, { style: true }); run(1 / 30, { style: false });
        let f = 0; for (; f < 120 && g.phase === 'fight'; f += 1 / 30) run(1 / 30, { held: way === 'always' ? true : way === 'hardly' ? f % 4 < 1.5 : !(g.now.fight.run > 0) });
        if (k === 0 || k === 3) expect(g.phase === 'landed', `fishing lesson: ${id}, ${lure}, reeling ${way}: the fish that can't be lost came to '${g.phase}'`);
        if (g.phase !== 'landed') break;
        run(1, { held: false }); run(1 / 30, { a: true }); run(1 / 30, { a: false });
      }
      g.stop();
    }
    const missing = ['Hold to pull the rod back', 'Let go to cast', 'Wait for a bite', 'A nibble. Not yet', 'Let go!', 'Hold to reel it in', 'Let it go'].filter(w => !steps.has(w));
    console.log(`Fishing lesson: ${casts} beginner's casts, every rod and lure, the slowest bite ${worst.toFixed(1)} s after letting go`);
    expect(worst < 8 && !missing.length, `fishing lesson: a bite took ${worst.toFixed(1)} s, or these steps were never said: ${missing}`);
    globalThis.document = kept.document; Math.random = kept.random;
  }
  delete globalThis.document;
}

// The mission book (Finn, 2026-12-22: "a better mission UI"): every group a mission can be in has a tab of its own choosing, every challenge says
// how it is done, and what is finished reads back off a save, a new one and one with everything done.
{
  const J = await import('./src/jobs.js'), S = await import('./src/story.js'), { readFileSync } = await import('fs'), tabs = J.TABS.flatMap(t => t[2]);
  const groups = ['main', 'meetups', 'story', 'legends'].flatMap(f => [...readFileSync(new URL(`./src/${f}.js`, import.meta.url), 'utf8').matchAll(/group: ['"]([^'"]+)['"]/g)].map(m => m[1]));
  for (const g of groups) expect(tabs.includes(g), `the mission book has no tab for "${g}"`);
  const fresh = { golds: [], summits: [], found: [], plates: [], jobsDone: [], book: [], garage: [], records: {}, areas: {}, story: { step: 0 } };
  for (const c of S.CHALLENGES) {
    const e = J.entry({ id: `challenge:${c.id}`, group: 'Challenges', title: c.name, note: `${c.pay} caps`, at: null }, { state: fresh });
    expect(e.tab === 'challenges' && e.say, `the challenge "${c.name}" doesn't say how it is done`);
  }
  const all = J.finished({ ...fresh, story: { step: S.STORY.length }, challenges: S.CHALLENGES.map(c => c.id), side: { done: S.SIDES.map(q => q.id) } });
  expect(!J.finished(fresh).length && all.filter(m => m.group === 'Challenges').length === S.CHALLENGES.length && all.filter(m => m.group === 'Story').flatMap(m => m.steps).length === S.STORY.length,
    'the mission book\'s Done tab does not match the save');
  // The waypoint after a mission: on to the nearest other, a repair to another repair, and one put down by hand left alone.
  const M = (id, x, more) => ({ id, at: x === null ? null : { x, z: 0 }, ...more }), at = { x: 0, z: 0 };
  const goes = (why, w, tracked, was, list, to, star) => {
    const a = J.carryOn(w, tracked, was, was, at), b = J.carryOn(a.waypoint, a.tracked, list, was, at);
    expect((b.waypoint?.x ?? null) === to && b.tracked === star, `the waypoint, ${why}: at ${b.waypoint?.x ?? 'nowhere'}, following ${b.tracked}`);
  };
  const A = M('tip:1', 50), B = M('mo', 200), D = M('tour:a', -90), wants = M('buyer:x', 10, { later: true }), any = M('challenge:air', null), P = (x, name) => ({ x, z: 0, for: name });
  goes('its mission done', P(50), 'tip:1', [A, B, D], [any, wants, B, D], -90, 'tour:a');
  goes('the last mission done', P(50), 'tip:1', [A], [any, wants], null, null);
  goes('its mission gone on to another place', P(50), 'tip:1', [A, B], [M('tip:1', 70), B], 70, 'tip:1');
  goes('put down by hand', P(33), 'tip:1', [A, B], [B], 33, null);
  goes('set to a mission not followed', P(50, 'tip:1'), null, [A, B], [B], 200, null);
  goes('another mission done', P(200), 'mo', [A, B], [B], 200, 'mo');
  const S1 = M('story', 40, { repair: 'lamps' }), S2 = M('story', 300, { repair: 'signs' }), W2 = M('work:signs', 300), W3 = M('work:lift', 120);
  goes('a repair done', P(40), 'story', [S1, W2, W3, A], [S2, W3, A], 120, 'work:lift');
  goes('a repair that comes onto the objective line', P(300), 'work:signs', [S1, W2, W3], [S2, W3], 300, 'story');
  goes('the last repair done', P(40), 'story', [S1, A], [M('story', 500), A], 500, 'story');
  goes('a meet on meanwhile', P(50, 'tip:1'), 'meet', [A, B, M('meet', 5)], [B, M('meet', 5)], 5, 'meet');
  expect(J.carryOn(P(50, 'tip:1'), 'tip:1', [B], [], at).waypoint.x === 50, 'the waypoint goes before its mission has been heard of');
  console.log(`Mission book: ${new Set(groups).size} groups under ${J.TABS.length} tabs, ${all.length} lines on the Done tab with everything done`);
}

// Work done by riding (rides.js), in the story of the repairs: whatever ride an order or a favor is on is ridden here along the paths, by somebody at 25 km/h who never turns wide, and has to come to its end.
// What has no button is then done, as main.js does it. A ride is ridden once and after that taken as ridden: the chapters are played several times over.
const RIDES = await import('./src/rides.js'), RIDDEN = new Map();
function rideIt(R, s, key) {
  const on = R.ridesOn(s).find(q => q.key === key); if (!on) return;
  const { q, p, k } = on, K = q.ride, id = `${key}:${k}`;
  if (!RIDDEN.has(id)) {
    const from = on.from(), to = on.to(), was = structuredClone(p), L = RIDES.begin(q, p, k, from, to), way = RIDES.track(from, to), at = { ...from, vx: 0, vz: 0, vy: 0, bike: true }, seen = {}, dt = 1 / 30;
    RIDES.LIVE.set(key, L);
    let t = 0, u = 0, got = false;
    for (; t < 900 && !got; t += dt) {
      let g = RIDES.star(L, at) ?? L.to, v = K.kind === 'chase' ? 8 : 7;
      if (K.kind === 'round') { const r = Math.min(30, (K.r[0] + K.r[1]) / 2), a = Math.atan2(at.x - L.c.x, at.z - L.c.z) + 0.3; g = { x: L.c.x + Math.sin(a) * r, z: L.c.z + Math.cos(a) * r }; }
      else if (!RIDES.whole(q)) { u += v * dt; g = K.kind === 'loose' && L.bits.find(b => !b.got && Math.hypot(b.x - at.x, b.z - at.z) < 12) || way.at(u + 4); got = u > way.long; }
      const x = g.x - at.x, z = g.z - at.z, d = Math.hypot(x, z) || 1; v = Math.min(v, d / dt);
      if (K.kind === 'after' && !K.race && d < 5) v = Math.min(v, L.v);
      at.vx = x / d * v; at.vz = z / d * v; at.x += at.vx * dt; at.z += at.vz * dt;
      const ev = []; RIDES.step(L, at, dt, ev); for (const e of ev) seen[e.kind] = (seen[e.kind] ?? 0) + 1;
      got ||= !!p.ride.over;
      if (!RIDES.words(L)) expect(false, `${id}: a ride with no words`);
    }
    const end = RIDES.star(L) ?? L.to, dry = (x, z) => !blocked(x, z) && (surfaceAt(x, z) !== 'water' || world.onDeck(x, z)), wet = ![0, 1, 2, 3, 4, 5, 6, 7].some(i => dry(end.x + Math.sin(i * 0.785) * 2.6, end.z + Math.cos(i * 0.785) * 2.6));   // somewhere to be that is near enough to have it
    expect(got, `${id}: the ride (${K.kind}) has no end: ${JSON.stringify(p.ride)}`);
    expect(K.kind === 'round' || !wet, `${id}: the ride ends in the water or a wall`);
    if (K.kind === 'after') expect((seen.line ?? 0) === (K.lines?.length ?? 0), `${id}: ${seen.line ?? 0} of ${K.lines?.length ?? 0} lines are said on the way`);
    if (K.kind === 'loose') expect(p.ride.got.length > K.n / 2, `${id}: only ${p.ride.got.length} of ${K.n} caught by riding past`);
    if (K.kind === 'full') expect(p.ride.left >= RIDES.LEAST, `${id}: nothing left in the bowl`);
    RIDDEN.set(id, structuredClone(p.ride)); RIDES.LIVE.delete(key);
    console.log(`Ridden: ${id}, ${K.kind}${K.thing ? ` (${K.thing})` : ''}, ${Math.round((L.way ?? way).long)} m, ${Math.round(t)} s`);
    for (const f of Object.keys(p)) delete p[f]; Object.assign(p, was);
  }
  p.ride = structuredClone(RIDDEN.get(id));
  if (key.startsWith('ask:')) R.rideOver(s, key);
}
// The story's first chapter (Finn, 2026-12-22: "it should start for everyone with a new account on starling with the initial missions";
// "fixing things lets people do things, and changes the world ... new side quests when people move as well"): only a game with nothing in it
// begins it; its orders can be done in any order, a light always within what you've earned; whoever a mended thing lets move stands
// somewhere clear, and what they ask can be done; and a spot left tidy pays. This moves people, so it is the last thing done here.
if (MAP_ID === 'tutorial') {
  const R = await import('./src/repairs.js'), S = await import('./src/story.js'), E = await import('./src/economy.js'), { anglers } = await import('./src/fishing.js'), { PEOPLE } = await import('./src/people.js');
  const { ROSTER } = await import('./src/riders.js'), C = R.CHAPTER, orders = C?.orders.filter(o => !o.extra) ?? [], here = PEOPLE.length;
  const fresh = () => ({ learn: S.LESSONS.length, odo: 0, caps: 3, kits: 0, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0 });
  expect(orders.length === 8 && !!R.PLACES, `the first chapter has ${orders.length} work orders`);
  // A scene for each (moments.js, which needs a browser: read as text), and a cup on the shelf for each and one over, whatever order they were done in.
  { const { readFileSync } = await import('node:fs'), src = f => readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8'), { CUPS, shelf, EXTRA } = await import('./src/cups.js');
    const has = src('moments.js').match(/tutorial: .*has: \[([^\]]*)/)[1].match(/\w+/g), written = [...src('ringhamMoments.js').split('export const MOMENTS')[1].matchAll(/^  (\w+): \{/gm)].map(m => m[1]), ids = orders.map(o => o.id);
    expect(ids.every(id => has.includes(id) && written.includes(id) && CUPS[id]) && has.length === 8 && written.length === 8, `the first chapter's scenes: ${has} asked for, ${written} written`);
    // Supper at the table (keys.js): once a chair from each of the six is home and not before, said once, at the table itself, and never again after.
    { const K = await import('./src/keys.js'), all = Object.keys(K.CHAIRS), s = { chapter: 4, keys: true, late: {} }, at = K.TABLE(), here = R.smalls().find(q => q.id === 'supper'), offered = () => R.smallAt(s, at.x + 1, at.z)?.id;
      const early = all.slice(0, -1).some(id => { s.late[id] = true; return K.supper(s) || offered() === 'supper'; }) || K.found(s, all); s.late[all.at(-1)] = true;
      const say = K.found(s, all), twice = K.found(s, all), goal = K.supper(s), was = offered(); if (here) R.doSmall(s, here);
      expect(all.length === 6 && !early && say && !twice && goal?.at.x === at.x && was === 'supper' && here.scene === 'table' && s.supper && !K.supper(s) && offered() === 'longtable' && /^  table: \{/m.test(src('tableMoment.js')), `supper at the table: early ${early}, said ${!!say}, twice ${!!twice}, offered ${was}, after ${offered()}`);
      const seats = [...src('tableMoment.js').matchAll(/chair: '(\w+)'/g)].map(m => m[1]); expect(new Set(seats).size === 6 && seats.every(id => K.CHAIRS[id]), `supper's chairs: ${seats}`); }
    expect(!shelf([], false).length && ids.every((id, n) => { const c = shelf(ids.slice(0, n + 1), n % 2 > 0); return c.length === n + 2 && c[0] === EXTRA; }), 'the shed has one cup over'); }
  for (const [why, old] of [['a story begun', { story: { id: 'cat' } }], ['a rail pass', { pass: true }], ['400 m ridden', { odo: 400 }]]) {
    const s = { ...fresh(), ...old };
    expect(!R.begin(s) && s.work === undefined && orders.every(o => R.fixed(s, o.id)), `a save with ${why} is put on the first chapter`);
  }
  const play = list => {      // the whole chapter with the orders taken as listed: the caps left, or what went wrong
    const s = fresh(), at = { x: 0, z: 0 }, go = q => Object.assign(at, { x: q.x, z: q.z }), tick = () => S.tick(s, at, { km: 0 }, {}, true, false);
    R.begin(s); tick(); go(C.meet.where()); tick();
    if (!s.work.met) return 'Hal can not be met';
    for (const id of list) {
      const o = orders.find(q => q.id === id), p = R.partOf(s, id);
      for (let n = 0; n < 40 && !s.work.done.includes(id); n++) {
        rideIt(R, s, id); tick(); if (s.work.done.includes(id)) break;
        if (!R.isOpen(s, id)) return `${id} is not open`;
        const to = o.where(s, p, at);
        if (/light/i.test(o.goal(s, p, at)) && ['light', 'headlamp'].every(k => (s.build[k] ?? 'none') === 'none')) {      // bought off the co-op's rack
          const l = E.lightRack(0, s).sort((a, b) => a.price - b.price)[0];
          if (!l || l.price > s.caps) return `no light to be had for ${s.caps} caps`;
          s.caps -= l.price; s.build[l.slot] = l.id; (s.owned[l.slot] ??= {})[l.id] = l.condition;
          continue;
        }
        if (id === 'stand' && p.up) s.build.pedals = 'mks-sylvan-touring';
        go(id === 'lift' && p.step === 3 ? { x: world.LIFTS[0].to[0], z: world.LIFTS[0].to[1] } : to);      // the lift's last step is the ride up
        const q = o.spots(s, p).map(k => ({ ...k, order: id })).sort((a, b) => Math.hypot(a.x - to.x, a.z - to.z) - Math.hypot(b.x - to.x, b.z - to.z))[0];
        if (q) { if (Math.hypot(q.x - to.x, q.z - to.z) > (q.r ?? 3.6)) return `${id}: the star is not on "${q.label}"`; R.act(s, q); }
        tick();
      }
      if (!s.work.done.includes(id)) return `${id} can not be finished`;
    }
    for (let n = 0; n < 8 && !R.over(s); n++) { const g = R.current(s, at); if (g?.target) go(g.target); tick(); }
    return R.over(s) && s.pass ? s : 'the end is not reached';
  };
  const first = orders.filter(o => !o.last).map(o => o.id), last = orders.filter(o => o.last).map(o => o.id), roll = dice(1510), runs = [first];
  for (let n = 0; n < 7; n++) runs.push([first[n], ...first.filter((_, k) => k !== n).map(id => [roll(), id]).sort((a, b) => a[0] - b[0]).map(q => q[1])]);
  const ends = runs.map(l => [l, play([...l, ...last])]), stuck = ends.filter(([, e]) => typeof e === 'string');
  const { PRIZES } = await import('./src/loot.js'), given = (ids, e) => ids.filter(id => PRIZES[1][id] && !((e.owned[PRIZES[1][id][0]] ?? {})[PRIZES[1][id][1]] > 0));
  for (const [, e] of ends) if (typeof e === 'object') expect(!given([...orders.map(o => o.id), 'badge'], e).length, `not handed over: ${given([...orders.map(o => o.id), 'badge'], e).join(', ')}`);
  expect(!stuck.length, `the first chapter: ${stuck[0]?.[1]} (taken ${stuck[0]?.[0].join(', ')})`);

  expect(ends.every(([, e]) => typeof e === 'string' || R.orderBook(e).filter(o => orders.some(q => q.id === o.id)).every(o => o.state === 'done' && (!o.count || o.count[0] === o.count[1]))), 'the order book does not add up');
  // The logbook's pages, found one at a time in the things mended; an order nobody lists (the drawbridge's, in its drawer) can be come across and done; Murph gets round to every theory; and
  // there is always something new to say.
  if (typeof ends[0][1] === 'object') {
    const s = structuredClone(ends[0][1]);
    theirPages(R, s, orders);
    for (const f of C.finds) { const w = f.where(), q = R.spotAt(s, w.x, w.z); expect(q?.find?.id === f.id, `${f.label}: not to be got at`); if (q) R.act(s, q); }
    const extra = C.orders.filter(o => o.extra);
    for (const o of extra) {
      s.lube = 1;
      for (let n = 0; n < 6 && !s.work.done.includes(o.id); n++) { const to = o.where(s, R.partOf(s, o.id)), q = R.spotAt(s, to.x, to.z); if (q) R.act(s, q); }
      expect(s.work.done.includes(o.id), `${o.name} can not be finished`);
    }
    const got = theirWords(R, s, S);
    console.log(`First Day: ${orders.length} pages found, ${got} theories of Murph's heard, ${C.finds.length} other finds, ${extra.length} orders nobody lists.`);
  }
  const s = ends[0][1], away = { x: 9999, z: 9999 }, tick = at => S.tick(s, at, { km: 0 }, {}, true, false), asked = [];
  if (typeof s === 'object') {
    for (const o of C.orders) if (o.extra) { s.work.drawer = true; s.work.done.push(o.id); s.work.at[o.id] = [0, 0]; }
    s.odo += 400; tick(away); tick(away); s.odo += 400; tick(away);
    const messy = R.rubbish(s), caps = s.caps;
    for (const m of C.moves) {
      const p = PEOPLE.find(q => q.id === m.who) ?? anglers().find(a => a.name === m.who), ok = p?.moved && !blocked(p.x, p.z) && !['water', 'ice'].includes(surfaceAt(p.x, p.z));
      expect(ok, `${m.who} has nowhere to go once ${m.order} is mended`);
      const id = ok && R.wants(s, p);
      if (!id) { expect(!ok || !m.ask, `${m.who} has nothing to ask`); continue; }
      S.ask(s, id, true, false);
      for (let n = 0; n < 5 && !s.side.done.includes(id); n++) {
        rideIt(R, s, `ask:${id}`); if (s.side.done.includes(id)) { tick(away); break; }
        const q = S.sideQuests(s).find(k => k.id === `side:${id}`), spot = q?.at && R.spotAt(s, q.at.x, q.at.z);
        if (spot) R.act(s, spot); else if (q?.at) R.sat(s, q.at.x, q.at.z);
        if (m.ask.count) (((s.done ??= {})[MAP_ID] ??= {}).sprint ??= { n: 0 }).n++;
        tick(away);
      }
      expect(s.side.done.includes(id), `${m.who}'s side quest (${m.ask.goal}) can not be done`);
      asked.push(p.name);
    }
    const before = s.caps, tidied = messy.filter(l => R.pickUp(s, l)).length;
    expect(messy.length > 6 && tidied > 3 && s.caps - before === tidied && !R.rubbish(s).length && caps <= before, `rubbish left behind: ${messy.length} pieces, ${tidied} spots tidied`);
    const kept = await theirHours(R, s, away);
    const riders = ROSTER.map(r => r.name), clash = PEOPLE.slice(here).filter(p => riders.includes(p.name));
    expect(!clash.length, `${clash[0]?.name} is already a rider`);
    const next = (await import('./src/thetech.js')).THE_TECH.pages;
    expect(((R.CHAPTER.pages ?? 0) + orders.length <= next && next - orders.length - (R.CHAPTER.pages ?? 0) <= 1), `the next chapter's logbook starts after page ${next}, and this one ends on ${(R.CHAPTER.pages ?? 0) + orders.length}`);
    console.log(`First Day: ${orders.length} work orders played through in ${runs.length} orders, ${ends.map(([, e]) => e.caps)} caps at the end; ${asked.join(', ')} moved (${PEOPLE.length - here} new) and what they ask can be done; ${messy.length} bits of rubbish in ${tidied} spots; they keep ${kept} places between them by the hour and weather; ${C.small.length} small things to do.`);
  }
}

// The logbook's pages, each found in the thing it is about once that works and not before, on a finished save.
function theirPages(R, s, orders) {
  expect(orders.every(o => R.orderBook(s).find(b => b.id === o.id).page === null), 'a page of the logbook is read before it is found');
  for (const o of orders) { const w = o.leaf.where(), q = R.spotAt(s, w.x, w.z); expect(o.wall && q?.find && R.act(s, q).some(e => e.kind === 'leaf' && e.text), `the page about ${o.name.toLowerCase()} can not be found, or its card is short of words`); }
  expect(R.orderBook(s).every(o => o.page), 'a page found is not in the order book');
}
// What they say, on a finished save: Murph gets round to every theory, and everyone always has something new to say, however their lines are reached.
function theirWords(R, s, S) {
  const C = R.CHAPTER, got = [], ids = C.orders.map(o => o.id), far = { x: 9999, z: 9999 };
  for (let n = 0; n < 3 * ids.length; n++) { S.tick(s, far, { km: 0 }, {}, true, false); if (R.murph(s)) got.push(R.murphSays(s)); }
  expect(got.length === ids.length && new Set(got).size === got.length, `Murph tells ${got.length} theories of ${ids.length}`);
  s.settings = { daynight: true }; s.clock = 9; s.day = { k: 1 };
  for (const [who, L] of Object.entries(C.lines)) {
    const said = Array.from({ length: 12 }, () => R.chat(s, who)), about = [...(L.hint ? [L.hint[0]] : []), ...(L.after ?? []).map(q => q[0]), ...Object.keys(L.before ?? {})].find(id => !ids.includes(id));
    expect(said.every((l, i) => l && l !== said[i - 1]), `${who} repeats a line, or runs out`);
    expect(!about, `${who} talks about ${about}, which is no order`);
  }
  return got.length;
}

// Their hours: at every time of day, dry and wet, each is somewhere clear and not on top of another, with something to say; and the small things are where you can get at them.
async function theirHours(R, s, away) {
  const { locals } = await import('./src/locals.js'), { PEOPLE } = await import('./src/people.js'), { anglers } = await import('./src/fishing.js');
  const seen = new Set(), heard = new Set(), C = R.CHAPTER, pairs = (C.pairs ?? []).filter(q => q.now !== false);      // now: false waits on Murph instead of the hour
  for (const m of C.moves) for (const [kind] of m.litter ?? []) expect(world.LITTER_KINDS[kind], `${m.who}'s litter has no name: ${kind}`);
  for (const [who, [id, open, done]] of Object.entries(C.hints ?? {})) expect(C.moves.some(m => m.who === who && m.order !== id) && C.orders.some(o => o.id === id) && open && done, `${who}'s word about ${id} is about nothing, or their own`);
  s.settings = { daynight: true }; s.year ??= 3;
  for (const wet of [false, true]) for (const hour of [2, 7, 12, 18.5, 21]) {
    s.clock = hour; s.weather = { raining: wet }; s.day = { k: hour + (wet ? 100 : 0) };
    R.tick(s, away); R.tick(s, away);
    const all = C.moves.map(m => PEOPLE.find(q => q.id === m.who) ?? anglers().find(a => a.name === m.who) ?? locals().find(a => a.id === m.who)), when = `at ${hour}:00${wet ? ' in the rain' : ''}`;
    for (const [k, m] of C.moves.entries()) {
      const p = all[k], want = R.placeFor(s, m)?.id ?? 'home', now = s.work.now?.[m.who]?.id ?? 'home', near = all.find((q, i) => i > k && Math.hypot(q.x - p.x, q.z - p.z) < 1.1);
      expect(want === now && !blocked(p.x, p.z) && surfaceAt(p.x, p.z) !== 'water', `${p.name} can not get to "${want}" ${when}`);
      expect(!near, `${p.name} stands on ${near?.name} ${when}`);
      const more = R.remark(s, p) && R.remark(s, p), hint = C.hints?.[m.who];   // the day's line, then once their word about somebody else's order
      expect(more === null || (hint && hint.includes(more, 1) && R.remark(s, p) === null), `${p.name} has nothing new to say ${when}, or says it twice`);
      seen.add(m.who + now);
    }
    for (const q of pairs) {          // two people overheard are both there (Dot always is, at the café's table: dominoTable.js)
      const w = q.at(s), off = w && q.who.split(' and ').find(n => n !== 'Dot' && ![...PEOPLE, ...anglers(), ...locals()].some(p => (p.who ?? p.name) === n && Math.hypot(p.x - w.x, p.z - w.z) < 12));
      expect(!off, `${off} is overheard ${when} and is not there`);
      if (w) heard.add(q.id);
    }
  }
  for (const q of pairs) expect(heard.has(q.id), `${q.who} are never where they can be overheard`);
  delete s.work.rolled;             // Monte Cassetta's line of riders is stood in the road only until it rolls
  for (const q of C.small) {
    const t = R.smalls().find(k => k.id === q.id)?.at, n = t && R.smallAt(s, t.x, t.z);
    expect(n, `nowhere to ${q.label}`);
    if (n) for (let i = 0; i < 6; i++) expect(R.doSmall(s, n).every(w => typeof w === 'string' && w), `${q.id} says nothing`);
  }
  return seen.size;
}

// The story's second chapter, The Tech (thetech.js), on Wrenchberg: it begins only for a game with the first chapter done; whichever open
// order is taken next, there is always another and none is ever stuck, with the lighthouse done as soon as it can be or left till the
// end; every place to stand is dry, clear and off the rest; the lifts and mills are still until mended; and whoever moves, and what they ask, as above.
if (MAP_ID === 'wheelhouse') {
  const R = await import('./src/repairs.js'), S = await import('./src/story.js'), { PEOPLE } = await import('./src/people.js'), { ROSTER } = await import('./src/riders.js'), { MACHINES } = await import('./src/machines.js'), F = await import('./src/fills.js');
  const C = R.CHAPTER, orders = C?.orders ?? [], here = PEOPLE.length;
  const fresh = more => ({ learn: S.LESSONS.length, odo: 9000, caps: 3, kits: 0, pass: true, chapter: 2, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0, ...more });
  expect(orders.length >= 12, `the second chapter has ${orders.length} work orders`);
  // A scene and a cup for each here too, and the cups go home to the shed: in the order they were earned, once each, over the ones from there.
  { const { readFileSync } = await import('node:fs'), src = f => readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8'), { CUPS, cupOf, shelf, bringCups } = await import('./src/cups.js'), { RIDER } = await import('./src/saves.js');
    const lists = [...src('moments.js').matchAll(/^  (\w+): \{ load: .*?import\('\.\/(\w+\.js)'\), has: \[([^\]]*)/gm)].map(m => [m[1], m[2], m[3].match(/\w+/g) ?? []]), all = lists.flatMap(l => l[2].map(id => cupOf(l[0], id))), mine = lists.find(l => l[0] === 'wheelhouse')[2];
    for (const [map, file, has] of lists.filter(l => l[2].length)) { const more = src(file).match(/MOMENTS as REST \} from '\.\/(\w+\.js)'/)?.[1], written = [file, ...more ? [more] : []].flatMap(f => [...src(f).split('export const MOMENTS')[1].matchAll(/^  (\w+): \{/gm)].map(m => m[1])); expect(has.join() === written.join() && has.every(id => CUPS[cupOf(map, id)]), `${map}'s scenes: ${has} asked for, ${written} written, or one has no cup`); }
    { const at = [new URL('./src/repairMesh.js', import.meta.url)], met = new Set(at.map(String)); for (const u of at) for (const [, to] of readFileSync(u, 'utf8').matchAll(/^(?:import|export)\b[^;]*?from '(\.[^']+)'/gm)) { const v = new URL(to, u); if (!met.has(String(v))) { met.add(String(v)); at.push(v); } }
      const heavy = at.filter(u => /second\/(save|stage)\.js$/.test(u)); expect(at.length > 40 && !heavy.length, `what the islands draw brings the other stories' ${heavy.map(u => u.pathname.split('/').pop())} into every Explore game (use momentBits.js)`); }
    expect(new Set(all).size === all.length, 'two islands have an order of the same name, so one cup for both'); expect(orders.every(o => mine.includes(o.id)), `the second chapter's orders with no scene: ${orders.filter(o => !mine.includes(o.id)).map(o => o.id)}`);
    const s = { work: { done: ['canal', 'mill'] } }; bringCups(s, id => mine.includes(id)); s.work.done.push('spring'); bringCups(s, id => mine.includes(id)); expect(s.cups.join() === 'canal,mill,spring' && shelf(['shed'], false, s.cups).length === 5 && RIDER.includes('cups'), 'the cups from the second chapter do not come home'); }
  for (const [why, old] of [['no chapter begun', { chapter: undefined }], ['its story here begun', { story: { id: 'x' } }]]) { const s = fresh(old); expect(!R.begin(s) && MACHINES.every(m => R.machineWorks(s, m.id)), `a save with ${why} is put on the second chapter, or finds something stopped`); }
  const bad = new Set(), wet = q => blocked(q.x, q.z) || ['water', 'ice'].includes(surfaceAt(q.x, q.z));
  const play = pick => {
    const s = fresh(), at = { x: 9999, z: 9999 }, go = q => Object.assign(at, { x: q.x, z: q.z }), tick = () => S.tick(s, at, { km: 0 }, {}, true, false), took = [];
    let far = 0, was = null;
    R.begin(s); R.settle(s); tick(); go(C.meet.where()); tick();
    if (!s.work.met) return 'Wendell can not be met';
    for (let k = 0; k < orders.length + 1; k++) {
      const open = orders.filter(o => R.isOpen(s, o.id));
      if (!open.length) break;
      const o = pick(open, s), p = R.partOf(s, o.id);
      took.push(o.id);
      for (let n = 0; n < 16 && !s.work.done.includes(o.id); n++) {
        rideIt(R, s, o.id); tick(); if (s.work.done.includes(o.id)) break;
        const to = o.where(s, p, at), goal = o.goal(s, p, at);
        if (!to || !goal) return `${o.id} has no place or no words at step ${p.step}`;
        if (wet(to)) bad.add(`${o.id}: ${goal}`);
        if (was) far += Math.hypot(to.x - was.x, to.z - was.z);
        was = { x: to.x, z: to.z };
        go(to);
        const q = R.spotAt(s, to.x, to.z);
        if (q && q.order !== o.id && !o.spots(s, p).some(k => Math.hypot(k.x - q.x, k.z - q.z) < 0.5)) bad.add(`${o.id}: at its star, ${q.order ?? 'a side quest'} is offered`);   // two orders at one bench are done one after the other
        if (q) R.act(s, q);
        tick();
      }
      if (!s.work.done.includes(o.id)) return `${o.id} can not be finished (after ${took.join(', ')})`;
      if (o.last) for (let n = 0; n < 6 && s.work.end < C.after.length; n++) { const g = R.current(s, at); if (!g?.target) return 'the way on is not on the objective line'; go(g.target); tick(); }
    }
    return s.work.done.length === orders.length && R.over(s) && s.chapter === 2.5 ? Object.assign(s, { far, took }) : `the end is not reached: ${s.work.done.length} done`;
  };
  const roll = dice(1610), runs = [open => open[0], open => open.at(-1), open => open.find(o => o.last) ?? open[0], ...Array.from({ length: 12 }, () => open => open[Math.floor(roll() * open.length)])];
  const ends = runs.map(play), stuck = ends.find(e => typeof e === 'string');
  expect(!stuck, `the second chapter: ${stuck}`);
  expect(!bad.size, `the second chapter's places: ${[...bad].join('; ')}`);
  // Whatever the order, all the same parts and tools are yours at the end (loot.js), and the good stuff has begun.
  const { PRIZES } = await import('./src/loot.js'), short = e => orders.map(o => PRIZES[2][o.id]).filter(q => q && !(e.owned[q[0]]?.[q[1]] > 0)).map(q => q[1]);
  for (const e of ends) if (typeof e === 'object') expect(!short(e).length && e.loot?.blue && e.trade.grinder && e.trade.bender, `the second chapter leaves you without: ${short(e).join(', ')}`);
  const s0 = fresh(); R.begin(s0);
  const still = MACHINES.filter(m => !R.machineWorks(s0, m.id)).map(m => m.id);
  expect(world.LIFTS.every(l => R.liftStopped(s0, l)) && ['river-mill', 'brewery', 'ironworks', 'weed-farm', 'lighthouse'].every(id => still.includes(id)), `stopped at the start: ${still.join(', ')}`);
  if (typeof ends[2] === 'object') { const s = structuredClone(ends[2]); theirPages(R, s, orders); console.log(`The Tech: ${orders.length} pages found, ${theirWords(R, s, S)} theories of Murph's heard, ${Object.keys(C.lines).length} people with something to say.`); }
  const s = ends[2], away = { x: 9999, z: 9999 }, tick = at => S.tick(s, at, { km: 0 }, {}, true, false), asked = [];
  if (typeof s === 'object') {
    expect(MACHINES.every(m => R.machineWorks(s, m.id)), 'something is still stopped at the end');
    for (const q of C.stops) { const w = q.where(), t = R.stopNear(s, w.x, w.z); expect(!wet(w) && t && F.treat(t) && F.stopOffer(s, t), `${q.n} has nothing to give`); }
    s.odo += 400; tick(away); tick(away); s.odo += 400; tick(away);
    const messy = R.rubbish(s), before = s.caps, tidied = messy.filter(l => R.pickUp(s, l)).length;
    expect(messy.length > 12 && tidied > 6 && s.caps - before === tidied && !R.rubbish(s).length, `rubbish left behind: ${messy.length} pieces, ${tidied} spots tidied`);
    for (const m of C.moves) {
      const p = PEOPLE.find(q => q.id === m.who), ok = p?.moved && !wet(p);
      expect(ok, `${m.who} has nowhere to go once ${m.order} is mended`);
      const id = ok && R.wants(s, p);
      if (!id) { expect(!ok, `${m.who} has nothing to ask`); continue; }
      S.ask(s, id, true, false);
      for (let n = 0; n < 6 && !s.side.done.includes(id); n++) {
        rideIt(R, s, `ask:${id}`); if (s.side.done.includes(id)) { tick(away); break; }
        const q = S.sideQuests(s).find(k => k.id === `side:${id}`), spot = q?.at && R.spotAt(s, q.at.x, q.at.z);
        if (q?.at && wet(q.at)) expect(false, `${m.who}'s side quest leads into the water or a wall`);
        if (spot) R.act(s, spot);
        if (m.ask.count) (((s.done ??= {})[MAP_ID] ??= {})[m.ask.count] ??= { n: 0 }).n++;
        tick(away);
      }
      expect(s.side.done.includes(id), `${m.who}'s side quest (${m.ask.goal}) can not be done`);
      asked.push(p.name);
    }
    const kept = await theirHours(R, s, away);
    expect(['spanners', 'pipe', 'press', 'grinder', 'welder', 'bender', 'truing'].every(k => s.trade[k]), `tools at the end: ${Object.keys(s.trade ?? {}).join(', ')}`);
    const people = PEOPLE.slice(here), names = [...ROSTER.map(r => r.name), ...PEOPLE.slice(0, here).map(p => p.name)], clash = people.find((p, i) => names.includes(p.name) || people.some((q, j) => j !== i && q.name === p.name));
    expect(!clash, `${clash?.name} is on the island twice`);
    const dist = people.flatMap((p, i) => people.slice(i + 1).filter(q => Math.hypot(p.x - q.x, p.z - q.z) < 0.9).map(q => `${p.name} and ${q.name}`));
    expect(!dist.length, `standing in each other: ${dist.join(', ')}`);
    const next = (await import('./src/theclock.js')).THE_CLOCK.pages;
    expect(((R.CHAPTER.pages ?? 0) + orders.length <= next && next - orders.length - (R.CHAPTER.pages ?? 0) <= 0), `the next chapter's logbook starts after page ${next}, and this one ends on ${(R.CHAPTER.pages ?? 0) + orders.length}`);
    console.log(`The Tech: ${orders.length} work orders played through in ${runs.length} orders, ${ends.map(e => e.caps)} caps; star to star ${ends.map(e => (e.far / 1000).toFixed(1))} km in a straight line; ${asked.join(', ')} moved and what they ask can be done; ${messy.length} bits of rubbish in ${tidied} spots; they keep ${kept} places between them by the hour and weather; ${C.small.length} small things to do.`);
  }
}

// The story's third chapter, The Clock (theclock.js): it begins only for a game with the second done, so Explore and older saves find every
// lift, line and clock face as they always were; whichever open order is taken next there is always another and none is ever stuck, the clock's
// own done as soon as it can be; every place to stand is dry, clear and near a path; and whoever moves, and what they ask, as above.
if (MAP_ID === 'fourwinds') {
  const R = await import('./src/repairs.js'), S = await import('./src/story.js'), { PEOPLE } = await import('./src/people.js'), { anglers } = await import('./src/fishing.js'), { locals } = await import('./src/locals.js'), { ROSTER } = await import('./src/riders.js'), F = await import('./src/fills.js'), { RAIL } = await import('./src/railway.js');
  const C = R.CHAPTER, orders = C?.orders ?? [], here = PEOPLE.length, folk = m => PEOPLE.find(p => p.id === m.who) ?? anglers().find(a => a.name === m.who) ?? locals().find(a => a.id === m.who);
  const homes = C.moves.map(m => folk(m) && [folk(m), { ...folk(m) }]).filter(Boolean), reset = () => { for (const [p, was] of homes) { for (const k of Object.keys(p)) if (!(k in was)) delete p[k]; Object.assign(p, was); } };
  const fresh = more => ({ learn: S.LESSONS.length, odo: 9000, caps: 3, kits: 0, pass: true, chapter: 3, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0, ...more });
  const running = s => world.LIFTS.every(l => !R.liftStopped(s, l) && !R.middleShut(s, l)) && RAIL.lines.every(l => !R.lineStopped(s, l));
  for (const [why, old] of [['no chapter begun', { chapter: undefined }], ['the first chapter going', { chapter: 1 }], ['the second chapter going', { chapter: 2 }], ['its story here begun', { story: { id: 'x' } }], ['the third chapter over elsewhere', { chapter: 4 }]]) {
    const s = fresh(old);
    expect(!R.begin(s) && !s.work && running(s), `a save with ${why} is put on the third chapter, or finds something stopped`);
    if (s.early) { s.story = { id: 'x' }; s.chapter = 3; expect(R.begin(s), 'come early, the third chapter never begins'); }
  }
  for (const [what, names, all] of [['lifts', C.lifts, world.LIFTS], ['lifts', C.middle, world.LIFTS], ['railways', C.rails, RAIL.lines]]) for (const [n, id] of Object.entries(names)) expect(all.some(l => l.name === n) && orders.some(o => o.id === id), `no such ${what}, or order: ${n}, ${id}`);
  expect(world.BUILDINGS.some(b => b.x === C.tower[0] && b.z === C.tower[1]), 'the clock tower has gone');
  const bad = new Set(), wet = q => blocked(q.x, q.z) || ['water', 'ice'].includes(surfaceAt(q.x, q.z)), far = q => world.nearestPath(q.x, q.z)[0] > 55;
  const play = pick => {
    const s = fresh(), at = { x: 9999, z: 9999 }, go = q => Object.assign(at, { x: q.x, z: q.z }), tick = () => S.tick(s, at, { km: 0 }, {}, true, false), took = [];
    let km = 0, was = null;
    R.begin(s); R.settle(s); tick(); go(C.meet.where()); tick();
    if (!s.work.met) return 'Professor Lim can not be met';
    for (let k = 0; k < orders.length + 1; k++) {
      const open = orders.filter(o => R.isOpen(s, o.id));
      if (!open.length) break;
      const o = pick(open, s), p = R.partOf(s, o.id);
      took.push(o.id);
      for (let n = 0; n < 16 && !s.work.done.includes(o.id); n++) {
        rideIt(R, s, o.id); tick(); if (s.work.done.includes(o.id)) break;
        const to = o.where(s, p, at), goal = o.goal(s, p, at);
        if (!to || !goal) return `${o.id} has no place or no words at step ${p.step}`;
        if (wet(to)) bad.add(`${o.id}: ${goal} (wet or blocked at ${to.x.toFixed(0)}, ${to.z.toFixed(0)})`);
        if (far(to)) bad.add(`${o.id}: ${goal} (${world.nearestPath(to.x, to.z)[0].toFixed(0)} m from a path)`);
        if (was) km += Math.hypot(to.x - was.x, to.z - was.z) / 1000;
        was = { x: to.x, z: to.z };
        go(to);
        const q = R.spotAt(s, to.x, to.z);
        if (q && q.order !== o.id && !o.spots(s, p).some(k => Math.hypot(k.x - q.x, k.z - q.z) < 0.5)) bad.add(`${o.id}: at its star, ${q.order ?? 'a side quest'} is offered`);
        if (q) R.act(s, q);
        tick();
      }
      if (!s.work.done.includes(o.id)) return `${o.id} can not be finished (after ${took.join(', ')}): ${o.goal(s, p, at)}`;
      if (o.last) for (let n = 0; n < 6 && s.work.end < C.after.length; n++) { const g = R.current(s, at); if (!g?.target) return 'the way on is not on the objective line'; go(g.target); tick(); }
    }
    if (!C.train.due(s)) return 'the 4:10 never comes';
    const hush = s.work.said; tick(); if (s.work.said === 'over') return `the last words do not wait for the train (${hush})`;
    s.work.train = true; tick();
    return s.work.done.length === orders.length && R.over(s) && s.work.said === 'over' && s.chapter === 4 ? Object.assign(s, { km, took }) : `the end is not reached: ${s.work.done.length} done`;
  };
  const roll = dice(410), runs = [open => open[0], open => open.at(-1), open => open.find(o => o.last || C.faces.includes(o.id) || o.id === 'gnome') ?? open[0], ...Array.from({ length: 12 }, () => open => open[Math.floor(roll() * open.length)])];
  const ends = runs.map(pick => { reset(); return play(pick); }), stuck = ends.find(e => typeof e === 'string');
  expect(!stuck, `the third chapter: ${stuck}`);
  expect(!bad.size, `the third chapter's places: ${[...bad].join('; ')}`);
  const s0 = fresh(); R.begin(s0);
  expect(Object.keys(C.lifts).every(n => R.liftStopped(s0, { name: n })) && Object.keys(C.middle).every(n => R.middleShut(s0, { name: n })) && Object.keys(C.rails).every(n => R.lineStopped(s0, { name: n })), 'something runs before it is mended');
  reset();
  const s = play(runs[2]);
  if (typeof s === 'object') { const t = structuredClone(s); theirPages(R, t, orders); console.log(`The Clock: ${orders.length} pages found, ${theirWords(R, t, S)} theories of Murph's heard, ${Object.keys(C.lines).length} people with something to say.`); }
  const away = { x: 9999, z: 9999 }, tick = at => S.tick(s, at, { km: 0 }, {}, true, false), asked = [];
  if (typeof s === 'object') {
    expect(running(s), 'something is still stopped at the end');
    for (const q of C.stops) { const w = q.where(), t = w && R.stopNear(s, w.x, w.z); expect(t && !wet(w) && F.treat(t) && F.stopOffer(s, t), `${q.n} has nothing to give`); }
    s.odo += 400; tick(away); tick(away); s.odo += 400; tick(away);
    const messy = R.rubbish(s), before = s.caps, tidied = messy.filter(l => R.pickUp(s, l)).length;
    expect(messy.length > 12 && tidied > 6 && s.caps - before === tidied && !R.rubbish(s).length, `rubbish left behind: ${messy.length} pieces, ${tidied} spots tidied`);
    for (const m of C.moves) {
      const p = folk(m), ok = p?.moved && !wet(p);
      expect(ok, `${m.who} has nowhere to go once ${m.order} is mended`);
      const id = ok && R.wants(s, p);
      if (!id) { expect(!ok, `${m.who} has nothing to ask`); continue; }
      S.ask(s, id, true, false);
      for (let n = 0; n < 6 && !s.side.done.includes(id); n++) {
        rideIt(R, s, `ask:${id}`); if (s.side.done.includes(id)) { tick(away); break; }
        const q = S.sideQuests(s).find(k => k.id === `side:${id}`), spot = q?.at && R.spotAt(s, q.at.x, q.at.z);
        if (q?.at && wet(q.at)) expect(false, `${m.who}'s side quest leads into the water or a wall`);
        if (spot) R.act(s, spot); else if (q?.at) R.sat(s, q.at.x, q.at.z);
        if (m.ask.count) (((s.done ??= {})[MAP_ID] ??= {})[m.ask.count] ??= { n: 0 }).n++;
        tick(away);
      }
      expect(s.side.done.includes(id), `${m.who}'s side quest (${m.ask.goal}) can not be done`);
      asked.push(p.who ?? p.name);
    }
    const { PRIZES } = await import('./src/loot.js'), short = [...orders.map(o => o.id), ...C.moves.map(m => m.ask.id)].map(id => PRIZES[3][id]).filter(q => q && !(s.owned[q[0]]?.[q[1]] > 0)).map(q => q[1]);
    expect(!short.length, `the third chapter leaves you without: ${short.join(', ')}`);
    const kept = await theirHours(R, s, away);
    const people = [...PEOPLE.slice(here), ...C.moves.map(folk)].filter((p, i, all) => all.indexOf(p) === i), names = [...ROSTER.map(r => r.name), ...PEOPLE.slice(0, here).map(p => p.name)], clash = PEOPLE.slice(here).find((p, i, all) => names.includes(p.name) || locals().some(l => l.who === p.name) || all.some((q, j) => j !== i && q.name === p.name));
    expect(!clash, `${clash?.name} is on the island twice`);
    const dist = people.flatMap((p, i) => people.slice(i + 1).filter(q => Math.hypot(p.x - q.x, p.z - q.z) < 0.9).map(q => `${p.name} and ${q.name}`));
    expect(!dist.length, `standing in each other: ${dist.join(', ')}`);
    const all = ends.filter(e => typeof e === 'object');
    console.log(`The Clock: ${orders.length} work orders played through in ${runs.length} orders, ${all.map(e => e.caps)} caps; star to star ${all.map(e => e.km.toFixed(1))} km in a straight line; ${asked.join(', ')} moved and what they ask can be done; ${messy.length} bits of rubbish in ${tidied} spots; they keep ${kept} places between them by the hour and weather; ${C.small.length} small things to do.`);
  }
  reset();
}

// The riding back cut out (docs/story.md, 2026-12-25): one lender's bag once, Bev's van where an order sends you back far, the nearest order next, the work
// itself, and the Best Day Ever ride at the end of it, for both kinds of game.
if (MAP_ID === 'fourwinds') {
  const R = await import('./src/repairs.js'), S = await import('./src/story.js'), B = await import('./src/bestride.js'), G = await import('./src/groupride.js'), { workFeel, WORK_GOLD } = await import('./src/workfeel.js'), C = R.CHAPTER;
  const s = { learn: S.LESSONS.length, odo: 9000, caps: 3, kits: 0, pass: true, chapter: 3, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0 };
  const at = { x: 0, z: 0 }, go = q => { Object.assign(at, { x: q.x, z: q.z }); S.tick(s, at, { km: 0 }, {}, true, false); }, o = C.orders.find(q => q.id === 'light'), p = () => R.partOf(s, 'light');
  R.begin(s); R.settle(s); go(at); go(C.meet.where());
  s.work.said = s.work.next = 'light';                 // the one on the objective line
  let asks = 0, vans = 0, legs = 0;
  for (let n = 0; n < 12 && !s.work.done.includes('light'); n++) {
    const to = o.where(s, p(), at); if (Math.hypot(to.x - at.x, to.z - at.z) > 100) legs++;
    go(to); const q = R.spotAt(s, at.x, at.z); if (/^ask .* for a/.test(q?.label ?? '')) asks++; if (q) R.act(s, q);
    const v = R.vanAt(s, at.x, at.z); if (v) { vans++; const [head, words] = v.go(); expect(head && words && !R.vanAt(s, at.x, at.z), 'Bev says nothing, or comes twice'); go(v); }
  }
  expect(s.work.done.includes('light') && vans === 1 && asks === 1 && legs === 2 && s.trade.torch && s.trade.spanners, `the lighthouse takes ${legs} rides, ${vans} lifts back and ${asks} times of asking for a tool`);
  go(at); const next = R.current(s, at).id, d = q => { const w = q.where(s, R.partOf(s, q.id), at); return Math.hypot(w.x - at.x, w.z - at.z); };
  const near = C.orders.filter(q => R.isOpen(s, q.id)).sort((a, b) => d(a) - d(b))[0].id; go({ x: 0, z: 0 });
  expect(next === near && R.current(s, at).id === next, `after the lighthouse the star goes to ${next}, not ${near} which is nearest, or changes its mind on the way`);
  // The work: tapped any old how, held, or done well, it always ends, and well is quicker.
  const time = (tool, hand) => { const m = { swing: 0, gap: 0, t: 0, pull: 0, at: 0 }; let got = 0, t = 0, was = false; for (; got < 12 && t < 60; t += 1 / 60) { const held = hand(m, t); m.t += 1 / 60; m.gap -= 1 / 60; const n = workFeel(tool, m, 1 / 60, held && !was, held); if (n) { got += n; m.swing = 0.3; m.gap = 0.45; } was = held; m.swing = Math.max(0, m.swing - 1 / 60); } return t; };
  const gold = k => m => m.at >= WORK_GOLD[k][0] + 0.03 && m.at <= WORK_GOLD[k][1] - 0.03;
  const T = { hammerTap: time('hammer', (m, t) => t % 0.4 < 0.1), hammerHeld: time('hammer', () => true), hammerWell: time('hammer', m => m.swing <= 0 && gold('swing')(m)), wrenchHeld: time('wrench', () => true), wrenchWell: time('wrench', m => !gold('pull')(m)), wrenchTap: time('wrench', (m, t) => t % 0.4 < 0.1) };
  expect(Object.values(T).every(t => t < 20) && T.hammerWell < T.hammerHeld && T.wrenchWell < T.wrenchHeld * 0.6, `twelve strokes take: ${Object.entries(T).map(([k, t]) => `${k} ${t.toFixed(1)} s`).join(', ')}`);
  // The ride: called once at the end of either story, and once more for each island finished after; not before, and never in a game with neither.
  const mended = { work: { on: true, done: C.orders.map(q => q.id) }, chapter: 4 }, town = { story: { id: '#done' } }, seen = [];
  for (const g of [{}, { ...mended, chapter: 3 }, { story: { id: 'end' } }]) expect(!B.due(g), 'the Best Day Ever ride is called before the story is over');
  { const g = { ...mended, wren: true, late: { highland: true, bridges: true, strade: true, redwood: true }, bestDay: { n: 5, rides: 5 } }, words = [B.due(g), B.call(g).text, B.stopWords(g)]; B.done(g); expect(words[0] && /handwriting/.test(words[1]) && /warm/.test(words[2]) && !B.due(g), 'the ride is not called once more with Wren found'); }
  for (const g of [mended, town]) {
    for (let k = 0; k <= 4; k++) {
      expect(B.due(g) && G.gathering(g)?.ride.id === 'best' && B.call(g).text && B.saidOnTheWay(g).length >= 3, `the ride is not called after ${k} islands`);
      const guests = B.guests(g).length, end = B.done(g); seen.push(end.pay);
      expect(guests === k && end.pay > 0 && end.photo.name && !B.due(g), `${guests} guests after ${k} islands, or it is called again at once`);
      const id = ['highland', 'bridges', 'strade', 'redwood'][k]; if (id) { if (g === mended) g.late = { ...g.late, [id]: true }; else (g.passport ??= {})[id] = { a: 1, b: 1, c: 1, d: 1 }; }
    }
  }
  // Hal's story: saves on a step that has gone go on to the next, and every step that is anywhere has a star.
  for (const [id, to] of [['back1', 'stamp1'], ['back2', 'stamp2']]) { const old = { ...structuredClone(s), work: undefined, story: { step: 4, id, base: {}, said: 4 } }; expect(S.current(old).id === to, `a save on ${id} goes to ${S.current(old).id}`); }
  const h = { ...structuredClone(s), work: undefined, parcels: [], story: undefined };
  for (const q of S.STORY.filter(q => !['chain', 'modern', 'tricks'].includes(q.id))) { const w = q.where?.(h, { x: 0, z: 0 }); expect(w && Number.isFinite(w.x + w.z), `${q.id} has no star`); }
  console.log(`The way back: the lighthouse in ${legs} rides and a lift; twelve strokes ${Object.entries(T).map(([k, t]) => `${k} ${t.toFixed(1)} s`).join(', ')}; the Best Day Ever ride pays ${seen.join(', ')}.`);
}

// The story's fourth chapter, The Long Way Round (longway.js), an island at a time: a small chapter each, all numbered 4. It begins only for a game
// with the third done, on whichever island is come to first; its orders can be done in any order; the last step leaves a postcard and notes the
// island in s.late, and the stations stop pointing there; every place to stand is dry, clear and near a path; and whoever moves, as above.
if ((await import('./src/repairs.js')).CHAPTER?.n === 4) {
  const R = await import('./src/repairs.js'), S = await import('./src/story.js'), { PEOPLE } = await import('./src/people.js'), { anglers } = await import('./src/fishing.js'), { locals } = await import('./src/locals.js'), { ROSTER } = await import('./src/riders.js'), F = await import('./src/fills.js'), { PRIZES } = await import('./src/loot.js');
  const C = R.CHAPTER, orders = C.orders, here = PEOPLE.length, folk = m => PEOPLE.find(p => p.id === m.who) ?? anglers().find(a => a.name === m.who) ?? locals().find(a => a.id === m.who);
  const all0 = [...PEOPLE, ...locals()].map(p => [p, { ...p }]), reset = () => { PEOPLE.length = here; for (const [p, was] of all0) { for (const k of Object.keys(p)) if (!(k in was)) delete p[k]; Object.assign(p, was); } };
  const fresh = more => ({ learn: S.LESSONS.length, odo: 9000, caps: 3, kits: 0, pass: true, chapter: 4, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0, ...more });
  for (const [why, old] of [['no chapter begun', { chapter: undefined }], ['the first chapter going', { chapter: 1 }], ['the one before it going', { chapter: C.at ? 2 : 3 }], ['its story here begun', { story: { id: 'x' } }]]) {
    const s = fresh(old);
    expect(!R.begin(s) && !s.work && orders.every(o => R.fixed(s, o.id)) && !C.small.some(q => R.smallAt(s, q.where().x, q.where().z)), `a save with ${why} is put on the fourth chapter, or finds something of it`);
    if (s.early) { s.story = { id: 'x' }; s.chapter = 4; expect(R.begin(s), 'come early, the fourth chapter never begins'); }
  }
  if (C.slow) {   // a bridge that turns a fast bike round at its middle, from either end, until it is seen to (repairs.js sentBack)
    const br = world.BRIDGES.find(b => b.name === C.slow.bridge), c = Math.sin(br.heading), d = Math.cos(br.heading), [x, z] = [(br.a[0] + br.b[0]) / 2, (br.a[1] + br.b[1]) / 2], s = fresh(), old = fresh({ chapter: undefined });
    const cross = (s, v, k = 1) => R.sentBack(s, x - c * v * k / 120, z - d * v * k / 120, { x: x + c * v * k / 120, z: z + d * v * k / 120, vx: c * v * k, vz: d * v * k });
    const before = cross(old, 8);
    R.begin(s);
    const said = [cross(s, 8), cross(s, 8, -1), cross(s, 2), R.sentBack(s, x + c * 5, z + d * 5, { x: x + c * 5.1, z: z + d * 5.1, vx: c * 8, vz: d * 8 })];
    s.work.done.push(C.slow.order);
    expect(before === null && said[0] && said[1] && said[0] !== said[1] && said[2] === null && said[3] === null && cross(s, 8) === null, `${C.slow.bridge} turns the wrong ones round: ${JSON.stringify([before, ...said, cross(s, 8)])}`);
    reset();
  }
  const bad = new Set(), wet = q => blocked(q.x, q.z) || ['water', 'ice'].includes(surfaceAt(q.x, q.z)), far = q => world.nearestPath(q.x, q.z)[0] > 55;
  const play = (pick, more) => {
    const s = fresh(more), at = { x: 9999, z: 9999 }, go = q => Object.assign(at, { x: q.x, z: q.z }), papers = [], tick = () => papers.push(...S.tick(s, at, { km: 0 }, {}, true, false).filter(e => e.kind === 'paper')), took = [];
    let km = 0, was = null;
    R.begin(s); R.settle(s); tick(); go(C.meet.where()); tick();
    if (!s.work.met) return 'whoever has the board can not be met';
    for (const c of C.cast) if (wet(PEOPLE.find(p => p.id === c.id))) bad.add(`${c.name} stands in the wet or a wall`);
    while (orders.some(o => R.isOpen(s, o.id))) {
      const o = pick(orders.filter(o => R.isOpen(s, o.id)), s), p = R.partOf(s, o.id);
      took.push(o.id);
      for (let n = 0; n < 16 && !s.work.done.includes(o.id); n++) {
        rideIt(R, s, o.id); tick(); if (s.work.done.includes(o.id)) break;
        const to = o.where(s, p, at), goal = o.goal(s, p, at);
        if (!to || !goal) return `${o.id} has no place or no words at step ${p.step}`;
        if (wet(to)) bad.add(`${o.id}: ${goal} (wet or blocked at ${to.x.toFixed(0)}, ${to.z.toFixed(0)})`);
        if (far(to)) bad.add(`${o.id}: ${goal} (${world.nearestPath(to.x, to.z)[0].toFixed(0)} m from a path)`);
        if (was) km += Math.hypot(to.x - was.x, to.z - was.z) / 1000;
        was = { x: to.x, z: to.z };
        go(to);
        const q = R.spotAt(s, to.x, to.z);
        if (q && q.order !== o.id) bad.add(`${o.id}: at its star, ${q.order ?? 'a side quest'} is offered`);
        if (q) R.act(s, q);
        tick();
      }
      if (!s.work.done.includes(o.id)) return `${o.id} can not be finished (after ${took.join(', ')}): ${o.goal(s, p, at)}`;
    }
    for (let n = 0; n < 6 && s.work.end < C.after.length; n++) { const g = R.current(s, at); if (!g?.target) return 'the way on is not on the objective line'; if (wet(g.target)) bad.add(`${g.goal} (wet or blocked)`); go(g.target); tick(); }
    tick();
    return s.work.done.length === orders.length && R.over(s) && s.work.said === 'over' && s.chapter === (more?.goes ?? 4) && s.late?.[MAP_ID] && papers.length === 1 ? Object.assign(s, { km, took }) : `the end is not reached: ${s.work.done.length} done, ${papers.length} postcards`;
  };
  const roll = dice(411), runs = [open => open[0], open => open.at(-1), ...Array.from({ length: 10 }, () => open => open[Math.floor(roll() * open.length)])];
  const ends = runs.map(pick => { reset(); return play(pick); }), stuck = ends.find(e => typeof e === 'string');
  expect(!stuck, `the fourth chapter here: ${stuck}`);
  if (C.at && !C.outer) {   // the first fork: this one and its sister in either order, then The Big Ring; and still to be done in a game that was past it
    const sister = { highland: 'bridges', bridges: 'highland' }[MAP_ID], ways = [[{ chapter: 2.5, goes: 2.5 }, [sister]], [{ chapter: 2.5, late: { [sister]: true }, goes: 3 }, ['fourwinds']], [{ chapter: 3, goes: 3 }, ['fourwinds', sister]]];
    for (const [more, next] of ways) { reset(); const s = play(open => open[0], more); expect(typeof s === 'object' && R.headedFor(s).join() === next.join() && !!s.work.turned === (more.goes > more.chapter), `the first fork: ${typeof s === 'string' ? s : R.headedFor(s)}`); }
  }
  expect(!bad.size, `the fourth chapter's places: ${[...bad].join('; ')}`);
  reset();
  const s = play(runs[2]), away = { x: 9999, z: 9999 }, tick = at => S.tick(s, at, { km: 0 }, {}, true, false), asked = [];
  if (typeof s === 'object') {
    for (const q of C.stops) { const w = q.where(), t = w && R.stopNear(s, w.x, w.z); expect(t && !wet(w) && F.treat(t) && F.stopOffer(s, t), `${q.n} has nothing to give`); }
    s.odo += 400; tick(away); tick(away); s.odo += 400; tick(away);
    const messy = R.rubbish(s), before = s.caps, tidied = messy.filter(l => R.pickUp(s, l)).length;
    expect(messy.length > 5 && tidied === C.moves.filter(m => m.litter).length && s.caps - before === tidied && !R.rubbish(s).length, `rubbish left behind: ${messy.length} pieces, ${tidied} spots tidied`);
    for (const m of C.moves) {
      const p = folk(m), ok = p?.moved && !wet(p);
      expect(ok, `${m.who} has nowhere to go once ${m.order} is mended`);
      const id = ok && R.wants(s, p);
      if (!id) { expect(!ok, `${m.who} has nothing to ask`); continue; }
      S.ask(s, id, true, false);
      for (let n = 0; n < 6 && !s.side.done.includes(id); n++) {
        rideIt(R, s, `ask:${id}`); if (s.side.done.includes(id)) { tick(away); break; }
        const q = S.sideQuests(s).find(k => k.id === `side:${id}`), spot = q?.at && R.spotAt(s, q.at.x, q.at.z);
        if (q?.at && wet(q.at)) expect(false, `${m.who}'s side quest leads into the water or a wall`);
        if (spot) R.act(s, spot); else if (q?.at) R.sat(s, q.at.x, q.at.z);
        if (m.ask.count) (((s.done ??= {})[MAP_ID] ??= {})[m.ask.count] ??= { n: 0 }).n++;
        tick(away);
      }
      expect(s.side.done.includes(id), `${m.who}'s side quest (${m.ask.goal}) can not be done`);
      asked.push(p.who ?? p.name);
    }
    const short = [...orders.map(o => o.id), ...C.moves.map(m => m.ask.id)].map(id => PRIZES[C.outer ? 5 : 4][id]).filter(q => q && !(s.owned[q[0]]?.[q[1]] > 0)).map(q => q[1]);
    expect(!short.length, `the fourth chapter leaves you without: ${short.join(', ')}`);
    const kept = await theirHours(R, s, away);
    const people = [...PEOPLE.slice(here), ...C.moves.map(folk), ...locals()].filter((p, i, all) => all.indexOf(p) === i), names = [...ROSTER.map(r => r.name), ...PEOPLE.slice(0, here).map(p => p.name)], clash = PEOPLE.slice(here).find((p, i, all) => names.includes(p.name) || locals().some(l => l.who === p.name) || all.some((q, j) => j !== i && q.name === p.name));
    expect(!clash, `${clash?.name} is on the island twice`);
    const dist = people.flatMap((p, i) => people.slice(i + 1).filter(q => Math.hypot(p.x - q.x, p.z - q.z) < 0.9).map(q => `${p.name} and ${q.name}`));
    expect(!dist.length, `standing in each other: ${dist.join(', ')}`);
    const all = ends.filter(e => typeof e === 'object');
    console.log(`The Long Way Round, here: ${orders.length} work orders played through in ${runs.length} orders, ${all[0]?.caps} caps; star to star ${all.map(e => e.km.toFixed(1))} km in a straight line; ${asked.join(', ')} moved and what they ask can be done; ${messy.length} bits of rubbish in ${tidied} spots; they keep ${kept} places between them by the hour and weather; ${C.small.length} small things to do.`);
  }
  // Wren (wren.js): fishing on whichever of the four is told last, and nowhere before; found by sitting down in the second chair; one letter more, once.
  reset();
  if (!C.outer) {
    const W = await import('./src/wren.js'), { SCENES, clear } = await import('./src/scenes.js'), { openWater } = await import('./src/fishing.js'), others = ['highland', 'bridges', 'strade', 'redwood'].filter(id => id !== MAP_ID), late = ids => Object.fromEntries(ids.map(id => [id, true]));
    expect(ends.every(e => typeof e === 'string' || !W.here(e) && R.current(e, away) === null), 'Wren is here before the other islands are told');
    expect(!W.here({ late: late([MAP_ID, ...others]) }) && W.elsewhere({ late: late([MAP_ID, ...others]) }) === others.at(-1) && W.elsewhere({ late: late(others) }) === null, 'Wren is not on the island told last');
    for (const q of [W.HERS, W.YOURS, W.SPOT]) expect(!wet(q) && !far(q), `Wren's place is in the wet or a wall, or far from a path: ${q.x.toFixed(0)}, ${q.z.toFixed(0)}`);
    expect(openWater(W.SPOT, W.SPOT.yaw, 30) > 9, `Wren has ${openWater(W.SPOT, W.SPOT.yaw, 30)} m of water to fish in`);
    const sit = async s => { R.sat(s, W.YOURS.x, W.YOURS.z); await new Promise(r => setTimeout(r, 1150)); return tick2(s, W.YOURS); }, tick2 = (s, at) => S.tick(s, { ...at }, { km: 0 }, {}, true, false);
    for (const old of [false, true]) {                   // told just now; and a game that had told all four before she was there
      const s = fresh({ late: late(others) });
      R.begin(s); Object.assign(s.work, { met: true, letter: true, done: orders.map(o => o.id), end: C.after.length, said: old ? 'over' : null }); s.late[MAP_ID] = true;
      const told = tick2(s, away).filter(e => e.kind === 'say' && /two chairs/.test(e.text)), g = R.current(s, away);
      expect(told.length === 1 && told[0].text.includes(C.last.say.slice(0, 40)) === !old && g?.id === 'wren' && g.target === W.YOURS && !tick2(s, away).some(e => e.kind === 'say'), 'the way to Wren is not told, once');
      s.late = late(['strade', 'bridges', 'redwood', 'highland']);         // a save back from the cloud has its keys sorted
      expect(s.lastIsle === MAP_ID && W.here(s), 'Wren moves when a save has been to the cloud and back');
      const got = await sit(s), kinds = got.map(e => e.kind).join(' ');
      expect(s.wren && /quiet scene done say say find/.test(kinds) && s.owned.bell?.['crane-suzu-riten'] > 0 && R.current(s, away) === null, `sitting down by Wren gives: ${kinds}`);
      const last = tick2(s, away).filter(e => e.kind === 'say');
      expect(last.length === 1 && last[0].text === W.LAST.text && !tick2(s, away).some(e => e.kind === 'say') && !(await sit(s)).some(e => e.kind === 'scene') && R.sat(s, W.YOURS.x, W.YOURS.z)[0]?.text, 'Hal’s last letter does not come once, or she is found twice');
    }
    const show = {}, mix = (a, b = a, k) => a.map((v, i) => v + (b[i] - v) * k);
    SCENES.wren({ show }).shots.forEach((q, n) => { for (let k = 0; k <= 1; k += 0.1) { q.frame(k * q.s); const at = mix(q.from, q.to, k); expect(at[1] - height(at[0], at[2]) > 0.4 && !blocked(at[0], at[2]) && clear(at, q.look, q.near), `Wren's scene, shot ${n + 1}: the camera is in something, or something is in its way, at ${at.map(v => v.toFixed(1))}`); } });
    console.log(`Wren: by the water at ${W.SPOT.x}, ${W.SPOT.z}, once the other three are told; found, and one letter after.`);
  }
  reset();
}

// The story's cutscenes (Finn, 2026-12-22: "make little cutscenes for it"): each played with nothing drawn. The camera is never in the ground or
// a wall and sees what it looks at, people walk on dry land, and none goes on too long. The mended things are built and moved all along, as a scene turns them, so one that throws is caught. Every work order but the lift's plays one when it is done.
if (world.REPAIRS || ['wheelhouse', 'fourwinds'].includes(MAP_ID)) {
  const first = !!world.REPAIRS, { SCENES, playable, clear, LANDING } = await import('./src/scenes.js'), { FIRST_DAY } = await import('./src/firstday.js'), long = [];
  if (first) for (const o of FIRST_DAY.orders.filter(o => !o.extra)) expect(SCENES[o.id], `"${o.name}" has no cutscene`);
  await drawn();
  const { createRepairMesh } = await import('./src/repairMesh.js'), { Group } = await import('./vendor/three.module.js'), game = (await import('./src/saves.js')).loadSaves({ getItem: () => null }, MAP_ID);
  game.build ??= normalise(STOCK); game.owned ??= {};
  game.work = { on: true, met: true, done: [], part: {}, said: null, end: 0 };
  const mended = createRepairMesh({ scene: new Group(), state: game, litterMesh: () => new Group() }), { show } = mended;
  for (const [id, scene] of Object.entries(SCENES).filter(([id]) => playable(id))) {
    let wet = 0, you = null;
    const land = (x, z) => { if (surfaceAt(x, z) === 'water' && !world.CROSSINGS.some(c => Math.hypot(c.x - x, c.z - z) < 40)) wet++; }, nothing = () => {};
    const someone = () => ({ along(path, d) { const [x, z] = path.at(d); land(x, z); }, stand: (x, z) => land(x, z), hide: nothing, act: nothing });
    const thing = () => ({ at: nothing, rock: nothing, ramp: nothing, pull: nothing, lift: nothing, sweep: nothing, walk: nothing });
    const def = scene({ show, done: 1, here: world.SPAWN, sound: nothing, you: q => { you = q; }, train: nothing, ghost: nothing, draw: nothing, rail: nothing, person: someone, prop: thing }), sum = def?.shots.reduce((a, q) => a + q.s, 0);
    expect(def, `the cutscene "${id}" can not be set`);
    if (!def) continue;
    long.push(`${id} ${sum.toFixed(0)}`);
    expect(sum >= 5 && sum <= (id === 'train' ? 20 : 17.5), `the cutscene "${id}" is ${sum} s`);
    def.shots.forEach((q, n) => {
      q.start?.();
      for (let t = 0; t <= q.s; t += 0.1) {
        q.frame?.(t, 0.1);
        try { mended.frame(t, 0.5, null, { x: q.from[0], y: q.from[1], z: q.from[2] }); } catch (e) { expect(false, `"${id}" shot ${n + 1} throws: ${e.message} (${/src\/[^\s)]+/.exec(e.stack)?.[0]})`); }
        const k = t / q.s, e = k * k * (3 - 2 * k), mix = (a, b = a) => a.map((v, i) => v + (b[i] - v) * e), at = mix(q.from, q.to), look = mix(q.look, q.lookTo), up = at[1] - height(at[0], at[2]);
        expect([...at, ...look].every(Number.isFinite), `"${id}" shot ${n + 1} looks nowhere`);
        expect(up > 0.4 && (up > 6 || !blocked(at[0], at[2])), `"${id}" shot ${n + 1}: the camera is in ${up > 0.4 ? blocked(at[0], at[2]) : 'the ground'} at ${at.map(v => v.toFixed(1))}`);
        if (Math.hypot(at[0] - look[0], at[2] - look[2]) < 18) expect(clear(at, look, q.near), `"${id}" shot ${n + 1}: something is in the way at ${t.toFixed(1)} s`);
      }
    });
    for (const k in show) delete show[k];
    expect(!wet, `"${id}" has someone walk on water`);
    const start = first ? world.SPAWN : (await import('./src/repairs.js')).CHAPTER?.arrive;
    if (id === 'arrive') expect(Math.hypot(you.x - start.x, you.z - start.z) < 0.5, 'you do not roll up to where the game begins');
  }
  if (first) for (let d = 0; d <= LANDING.ferry.len; d++) { const [x, z] = LANDING.ferry.at(d); expect(surfaceAt(x, z) === 'water', `the ferry is aground at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
  if (first) for (let d = 0; d <= LANDING.ashore.len; d += 0.5) { const [x, z] = LANDING.ashore.at(d); expect(!blocked(x, z), `${blocked(x, z)} in the way off the ferry at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
  delete globalThis.document;
  console.log(`Cutscenes: ${long.join(' s, ')} s`);
}

// A phone held upright (upright.js; Finn, 2026-12-25): sees more across than its shape alone gives, never less up and down, never past 100° unless asked for; and a wide screen is left alone. Nothing holds the screen sideways.
{
  const { zoomFor } = await import('./src/upright.js'), { readFileSync } = await import('node:fs');
  for (const fov of [7, 30, 58, 90, 104]) {
    expect(zoomFor(fov, 1) === 1 && zoomFor(fov, 16 / 9) === 1, `a wide screen's view is changed at ${fov}°`);
    let was = 1;
    for (const shape of [0.9, 0.75, 0.6, 0.46]) {
      const k = zoomFor(fov, shape), up = 2 * Math.atan(Math.tan(fov * Math.PI / 360) / k) * 180 / Math.PI;
      expect(k <= was + 1e-9 && up >= fov - 1e-9 && up <= Math.max(100, fov) + 1e-6, `an upright view of ${fov}° at ${shape} comes to ${up}°`); was = k;
    }
  }
  expect(JSON.parse(readFileSync('src/manifest.webmanifest')).orientation === 'any' && !/lock\?*\.?\(/.test(readFileSync('src/screen.js', 'utf8')), 'the screen is held one way');
}
// Everything the game says is imperial (Finn, 2026-12-22: "All units imperial"), through units.js; bike parts keep the sizes they are sold in (mm, a frame's cm). Lines a player could read are looked at, comments left out.
if (MAP_ID === 'fourwinds') {
  const { readdirSync, readFileSync } = await import('node:fs'), at = [];
  for (const f of readdirSync(new URL('./src/', import.meta.url)).filter(f => f.endsWith('.js') && !['fells.js', 'fellsisland.js', 'sky.js'].includes(f))) {
    const lines = readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8').split('\n');
    lines.forEach((l, i) => { const said = l.replace(/^\s*(\/\/|\*).*|\s\/\/ .*/, '').match(/.{0,30}([}\d] ?(km|km\/h|m\/s|kph|kg)\b|\} m\b|\d m(?=[ .,'"`])|(?<=[a-z}\d] )met(re|er)s\b(?! *[,=*+)>-])|\b(centimetres?|kilometres?|kilos?|litres?|celsius)\b).{0,20}/i); if (said && !/ m off`|metres in focus|M triangles/.test(said[0])) at.push(`${f}:${i + 1} ${said[0].trim()}`); });
  }
  expect(!at.length, `said in metric (use units.js): ${at.join(' | ')}`);
}

// What people say, as subtitles (subtitles.js): speech told from the rest, nothing lost where it is cut, no piece too long to read at a glance.
if (MAP_ID === 'fourwinds') {
  const { parts, heard, pieces, readFor } = await import('./src/subtitles.js'), bad = [], same = (what, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${what}: ${JSON.stringify(a)}`); };
  same('one speech', parts('Hal', '“Morning.”'), { say: [['Hal', 'Morning.']], rest: '' });
  same('speech and a note', parts('Kai', '“Coffee?” Pull up by them.'), { say: [['Kai', 'Coffee?']], rest: 'Pull up by them.' });
  same('two people', parts('', 'Priya: “In.” Resi: “Out.”', true), { say: [['Priya', 'In.'], ['Resi', 'Out.']], rest: '' });
  same('nobody', parts('You found', 'Brakes · 80%'), { say: [], rest: 'Brakes · 80%' });
  same('a toast', heard('Dez holds out a beer: “Cold.” · △ takes it', ['Dez']), { who: 'Dez', words: 'Cold.', rest: 'Dez holds out a beer · △ takes it' });
  same('a toast in passing', heard('Swapped. Dez: “Pleasure.”', ['Dez']), { who: 'Dez', words: 'Pleasure.', rest: 'Swapped.' });
  same('no one speaking', heard('Options, then “Back to a path”', ['Dez']), null);
  const { LOCALS } = await import('./src/localbook.js'), words = [];
  const dig = o => { if (typeof o === 'string') words.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(dig); };
  dig(LOCALS);
  let longest = 0;
  for (const w of words.filter(q => q.trim())) {
    const cut = pieces(w);
    longest = Math.max(longest, ...cut.map(c => c.length));
    if (cut.join(' ').replace(/\s+/g, ' ') !== w.trim().replace(/\s+/g, ' ')) bad.push(`words lost: ${w.slice(0, 50)}`);
  }
  if (longest > 135 || readFor('x'.repeat(longest)) > 8) bad.push(`a piece of ${longest} letters`);
  if (bad.length) fail.push(`subtitles: ${bad.slice(0, 4).join('; ')}`);
  console.log(`Subtitles: ${words.length} lines of the locals cut to pieces of at most ${longest} letters`);
}
if (!process.env.MAP) {   // How far you can see (reach.js): out when all is well, in for a crowd or slow frames, never past the ground that is made
  const { createReach, VIEWS, BASE, UNIT } = await import('./src/reach.js'), bad = [];
  const run = (r, s, ms, o = {}) => { let k; for (let t = 0; t < s; t += ms / 1000) { r.took(ms); k = r.frame(ms / 1000, { setting: 'farthest', crowd: false, ready: Infinity, ...o }); } return k; };
  const r = createReach(VIEWS.normal), out = run(r, 60, 16.7);
  if (out !== VIEWS.farthest) bad.push(`only out to ${out}`);
  if (run(r, 12, 16.7, { crowd: true }) !== BASE) bad.push('a crowd does not bring it in');
  if (run(r, 5, 16.7) !== BASE) bad.push('it goes straight out again after a crowd');
  run(r, 60, 16.7);
  if (run(r, 1, 16.7, { ready: 300 }) * UNIT > 300.001) bad.push('it shows ground that is not made');
  if (run(r, 60, 30) !== BASE) bad.push('slow frames do not bring it in');
  if (run(r, 20, 16.7) !== BASE) bad.push('it goes straight out again after slow frames');
  if (!(run(r, 1800, 16.7) > 4)) bad.push('it never comes back after slow frames');
  if (run(createReach(VIEWS.near), 60, 30, { setting: 'near', crowd: true }) !== VIEWS.near) bad.push('Near is not left alone');
  const w = createReach(VIEWS.normal); w.wish(5);
  if (run(w, 60, 16.7, { setting: 'normal' }) !== 5) bad.push("the story's wish is not kept"); w.wish(null);
  if (run(w, 60, 16.7, { setting: 'normal' }) !== VIEWS.normal) bad.push("the story's wish is not let go");
  if (bad.length) fail.push(`view distance: ${bad.join('; ')}`);
  console.log('View distance: out, in for a crowd and for slow frames, and back');
}
// The phone (wheels.js, wheelsMesh.js, mailorder.js): every video plays through twice with nothing going missing, its words fit in it, the feed shows
// each once before any again; the shop sells nothing you own or that a story game holds back, and what is ordered is paid for and comes.
if (!process.env.MAP) {
  await drawn();
  const W = await import('./src/wheels.js'), { SCENES, playReel } = await import('./src/wheelsMesh.js'), M = await import('./src/mailorder.js'), { someone } = await import('./src/apparel.js'), L = await import('./src/loot.js'), bad = [];
  const state = { caps: 500, build: PRESETS['Basket bike'], owned: Object.fromEntries(Object.keys(PARTS).map(k => [k, {}])), settings: {}, odo: 0, year: 1 }, ctx = { who: () => someone(3), build: () => state.build, sfx() {} };
  const ad = W.advert(M.listing(state)[0]), all = [...W.REELS, W.LOOKUP, ad];
  for (const r of all) {
    if (!(r.id in SCENES)) { bad.push(`${r.id} has no scene`); continue; }
    if (!(r.song in W.SONGS) || !(r.T >= 8 && r.T <= 20) || !r.comments.length) bad.push(`${r.id}: song, length or comments`);
    const words = r.id === 'rig' ? W.rigWords(state.build) : r.words;
    if (words[0][0] !== 0 || words.some(([t], i) => t >= r.T - 0.8 || (i && t <= words[i - 1][0]))) bad.push(`${r.id}: words out of order or past the end`);
    const p = playReel(r, ctx); p.on = true;
    for (let t = 0; t < r.T * 2; t += 0.1) p.step(0.1);
    p.scene.updateMatrixWorld(true);
    p.scene.traverse(o => { if (!o.matrixWorld.elements.every(Number.isFinite)) bad.push(`${r.id}: something nowhere`); });
    if (!p.camera.position.toArray().every(Number.isFinite)) bad.push(`${r.id}: the camera is nowhere`);
    p.drop();
  }
  if (Object.keys(SCENES).length !== all.length || new Set(all.map(r => r.id)).size !== all.length) bad.push('a scene with no video, or two of one name');
  for (let n = 0; n < 20; n++) {
    const f = W.createFeed(state, { ad: () => M.listing(state)[0], dusk: () => n % 2 > 0 }), seen = [];
    for (let i = 0; i < 90; i++) { const r = f.next(); if (r.tags.length) seen.push(r.id); if (i % 9 === 4) f.like(); }
    for (let k = 0; k + W.REELS.length <= seen.length; k += W.REELS.length) if (new Set(seen.slice(k, k + W.REELS.length)).size !== W.REELS.length) bad.push('a video comes round again before the rest');
    if (seen.some((id, i) => i && id === seen[i - 1])) bad.push('the same video twice running');
  }
  let sold = 0;
  for (let day = 0; day < 120; day++) {
    state.odo = day * 5000;
    const list = M.listing(state);
    if (list.length < 5 || JSON.stringify(list) !== JSON.stringify(M.listing(state))) bad.push('the shop is bare, or changes as you look');
    for (const o of list) { sold++; const p = PARTS[o.slot].find(q => q.id === o.id); if (!p || p.bling || p.custom || o.id === 'none' || o.id in state.owned[o.slot] || !(o.price >= 3)) bad.push(`it sells ${o.slot} ${o.id} for ${o.price}`); }
    const caps = state.caps = 500, o = list[day % list.length];
    if (M.order(state, o) !== true || state.caps !== caps - o.price || M.listing(state).some(q => q.slot === o.slot && q.id === o.id)) bad.push('an order goes wrong');
    let came = []; for (let t = 0; t <= M.POST_TIME + 1 && !came.length; t++) came = M.tick(state, 1);
    if (came.length !== 1 || came[0].id !== o.id || state.mailorder.on.length) bad.push('a parcel never comes');
    state.owned[o.slot][o.id] = o.condition;
  }
  state.caps = 1; if (M.order(state, { slot: 'bell', id: 'x', price: 9 }) === true) bad.push('it gives credit');
  const story = { ...state, work: { on: true }, chapter: 1, owned: Object.fromEntries(Object.keys(PARTS).map(k => [k, {}])), mailorder: undefined };
  for (let day = 0; day < 60; day++) { story.odo = day * 5000; for (const o of M.listing(story)) if (L.tierOf(o.slot, o.id) > L.cap(story)) bad.push(`in chapter one it sells ${o.slot} ${o.id}`); }
  expect(!bad.length, `the phone: ${[...new Set(bad)].slice(0, 8).join('; ')}`);
  console.log(`The phone: ${all.length} videos play through, ${sold} parts offered by post over 120 days, every order comes.`);
}
if (MAP_ID === 'homespoke') {   // the cat's rounds: every stop got to, by a way somebody can follow; a day led by the cat, and a day left alone (catround.js)
  const C = await import('./src/catround.js'), { hoursIn } = await import('./src/clock.js'), W = await import('./src/world.js'), R = C.round(), bad = [...R.lost.map(id => `no way to ${id}`)], day = n => Math.round(n / 60);
  if (new Set(C.STOPS.map(q => q.id)).size < C.STOPS.length) bad.push('two stops of one name');
  for (const q of R.stops) if (Math.hypot(q.x - q.see[0], q.z - q.see[1]) > (q.id === 'home' ? 12 : (q.r ?? 2.5) + 0.8)) bad.push(`${q.id} is out of its sight`);
  R.pts.forEach(p => { if (W.surfaceAt(p[0], p[1]) === 'water' || W.blocked(p[0], p[1], 0, undefined, 0)) bad.push(`something in its way at ${p[0].toFixed(0)}, ${p[1].toFixed(0)}`); });
  for (let i = 1; i < R.stops.length; i++) if (!(R.stops[i].hour > R.stops[i - 1].hour)) bad.push(`${R.stops[i].id} is due before the stop ahead of it`);
  // Somebody following at 6.5 m/s, who dawdles once; then nobody at all, watched from a long way off.
  const led = C.createCat(), you = { x: 84, z: -37, v: 0 }, met = []; let h = 6.2, at = 0, T = 0, backs = 0, over = false;
  for (; T < 3600 && !over; T += 0.05) {
    h = (h + hoursIn(0.05, h, 4.5, {})) % 24;
    const ev = C.step(led, R, 0.05, you, h); if (ev === 'there') met.push(R.stops[led.k].id); if (ev === 'back') backs++; over = ev === 'home';
    const d = Math.hypot(led.x - you.x, led.z - you.z), v = T > 40 && T < 55 ? 0 : d > 5 ? 6.5 : 0, was = [you.x, you.z];
    at = Math.min(led.s, at + v * 0.05); const p = C.along(R, at); you.x = p.x; you.z = p.z; you.v = Math.hypot(p.x - was[0], p.z - was[1]) / 0.05;
  }
  if (!over || !C.shown(led, R) || met.join() !== R.stops.slice(0, -1).map(q => q.id).join()) bad.push(`followed, it went to ${met.join(', ') || 'nothing'} and ${over ? 'home' : 'never home'}`);
  if (!backs) bad.push('it never waited for somebody who stopped');
  const alone = C.createCat(), far = { x: 5000, z: 0, v: 0 }, seen = new Set(); let late = 0;
  C.goTo(alone, R, 0);
  for (let k = 0.01; k < 24; k += 0.002) { C.step(alone, R, 0.25, far, k); if (alone.how === 'there') { const q = R.stops[alone.k]; if (!seen.has(q.id)) { seen.add(q.id); late = Math.max(late, Math.abs(k - q.hour)); } } }
  if (seen.size < R.stops.length - 1 || alone.how !== 'home' || late > 1.2) bad.push(`left alone it got to ${seen.size} of ${R.stops.length - 1}, ${late.toFixed(1)} h off, and was ${alone.how} at midnight`);
  if (bad.length) fail.push(`the cat's rounds: ${bad.slice(0, 5).join('; ')}`);
  console.log(`The cat's rounds: ${R.stops.length - 1} stops in ${Math.round(R.long)} m; followed on a bike it is home in ${day(T)} minutes at ${Math.floor(h)}:00, waiting ${backs} time(s); left alone it is at every one within ${(late * 60).toFixed(0)} min of its hour`);
}
{   // The day after a big night (skytalk.js): the two outside the co-op have room, some saw it and some slept, and each says it once, all of the next day and no longer
  const T = await import('./src/skytalk.js'), Big = await import('./src/bigsky.js'), W = await import('./src/world.js'), { createRiders } = await import('./src/riders.js');
  const folk = createRiders(() => 0.5).riders.filter(r => r.crowd).map(r => r.id), bad = [];
  if (!T.pairSpot(W)) bad.push('no room outside the co-op');
  for (const kind of Object.keys(Big.KINDS)) for (const out of [0, 60]) for (let n = 0; n < 12; n++) {
    const s = { clock: 2, year: 7.5, settings: { daynight: true }, weather: { raining: false, next: 9e3 }, bigsky: { luck: 0, night: n, kind, seen: 0 } };
    if (out) Big.watch(s, out, [folk[0]]);
    Big.decide(s, n + 1); if (T.ofLastNight(s, n + 1, folk[1])) bad.push('said while it is still on');
    s.clock = 6; Big.decide(s, n + 1);
    const L = Big.lastNight(s, n + 1), asleep = folk.filter(id => T.slept(L, id)).length, words = [...folk.map(id => T.bringUp(s, n + 1, id)), T.ofLastNight(s, n + 1, 'shop 0'), ...T.pairSays(s, n + 1, 'Ari', 'Moss').map(q => q[1])];
    if (L?.saw !== !!out || !asleep || asleep === folk.length || out && T.slept(L, folk[0])) bad.push(`${kind} ${n}: ${asleep} of ${folk.length} slept`);
    if (words.some(w => !w || /undefined|\b(IT|S|B)\b/.test(w))) bad.push(`words: ${words.find(w => !w || /undefined|\b(IT|S|B)\b/.test(w))}`);
    if (T.bringUp(s, n + 1, folk[1]) || T.ofLastNight(s, n + 2, folk[1])) bad.push('said twice, or a day late');
  }
  if (bad.length) fail.push(`the day after a big night: ${[...new Set(bad)].slice(0, 4).join('; ')}`);
  console.log(`The day after a big night: ${folk.length} riders with something to say of it, and room for two outside the co-op`);
}
{   // Second Best Day Ever: every place its day asks for is on its island, on land, with nothing solid on it
  const { PLACES } = await import('./src/second/places.js'), W = await import('./src/world.js'), P = PLACES[MAP_ID], bad = [];
  if (P) {
    for (const k of ['home', 'gate', 'busstop', 'sweeper', 'lasthouse', 'disc', 'kendama', 'bird', 'pond', 'cans', 'launch', 'sandwich', 'fire', 'morning', 'letout', 'corner']) if (!Number.isFinite(P[k]?.x + P[k]?.z)) bad.push(`${k} is missing`);
    for (const k of ['kendama', 'cans', 'launch', 'sandwich', 'fire', 'morning', 'corner']) if (P[k] && (W.surfaceAt(P[k].x, P[k].z) === 'water' || W.blocked(P[k].x, P[k].z))) bad.push(`${k} is in water or something solid`);
    if (!(P.street?.route.length > 1)) bad.push('street has no route');
    if (bad.length) fail.push(`Second Best Day Ever: ${bad.join(', ')}`);
    console.log('Second Best Day Ever: its day looked over, place by place');
  }
}
{   // The skill tree (skills.js): its 64 skills whole, what is counted, a lesson from end to end; the tree's place (treespot.js) and every lesson's, and what the teachers show ridden (schoolrides.js)
  const S = await import('./src/skills.js'), { TREE, TALL, placeFor, has } = await import('./src/treespot.js'), { createRide } = await import('./src/schoolrides.js'), { TRIES, createPlayer } = await import('./src/filming.js');
  const KD = await import('./src/kendama.js'), { PRESETS } = await import('./src/catalogue.js'), { LESSONS } = await import('./src/lessons.js'), { RIDER } = await import('./src/saves.js'), G = world.GARAGE;
  const save = () => ({ build: { ...PRESETS['My Hardrock'] }, caps: 0, odo: 0, true: 1, lubed: 0, boost: 0, settings: {}, gear: {}, camp: { kit: [] }, owned: [], garage: [] });
  expect(S.BOUGHS.length === 8 && S.BOUGHS.every(b => b.skills.length === 8 && S.TEACHER[b.who]) && new Set(S.SKILLS.map(q => q.id)).size === 64, 'the skill tree is not eight branches of eight');
  for (const q of S.SKILLS) {
    for (const [p, t] of [[1, 0], [0, 1], [0, 0]]) { const w = S.howTo(q, p, t, save()); expect(/^[A-Z].*[^.]\.$/s.test(w) && !/undefined|null|\[object/.test(w), `${q.name}: how it is done reads “${w}”`); }
    expect(q.ask && q.keep && q.task[0] > 0 && /^[A-Z]/.test(q.task[1]) && q.enough > 0, `${q.name} has something missing`);
    for (const id of q.quiz ?? []) expect(LESSONS.some(l => l.id === id && (l.q)), `${q.name} asks ${id}, which is no question`);
  }
  expect(RIDER.includes('skills'), 'the skill tree does not go with the rider from island to island');
  // An old save starts with what it can show; nothing is paid for that, and a new one starts bare.
  const old = { ...save(), trickList: { wheelie: 30, manual: 2 }, kendamaDone: ['spike'] };
  expect(S.looks(old, S.SKILL.wheelie) === 2 && S.looks(old, S.SKILL.manual) === 1 && S.looks(old, S.SKILL.spike) === 1 && !old.caps && S.count(save(), S.BOUGHS[0]) === 0, 'an old save does not start with what it has done');
  // A lesson: taken, watched, handed over, done, paid once. Doing it before it is handed over does not end it.
  const s = save(), at = [];
  S.reset(); S.tick(s, 0.5); S.begin(s, 'log'); S.hit('log'); S.tick(s, 0.5);
  expect(S.learning(s)?.step === 'go', 'a lesson went by before it was given');
  S.letGo(s); expect(S.learning(s)?.id === 'log', 'a lesson just taken is let go');
  const trailing = { skills: { ...S.tree(save()), on: { id: 'keep', step: 'go', got: 0, from: ['fattire', 0, 0] } } };
  S.letGo(trailing); expect(!S.learning(trailing), 'a lesson that came along from another island is still on');
  S.watch(s); S.handOver(s); S.hit('log'); at.push(...S.tick(s, 0.5)); S.hit('log'); at.push(...S.tick(s, 0.5));
  expect(at.map(e => e.kind).join() === 'step,learnt' && s.caps === S.PAY && S.looks(s, S.SKILL.log) === 2 && !S.learning(s), `a lesson went ${at.map(e => e.kind)} for ${s.caps} caps`);
  S.begin(s, 'log'); S.watch(s); S.handOver(s); S.hit('log', 2); S.tick(s, 0.5);
  expect(s.caps === S.PAY, 'going over a lesson again pays again');
  for (const id of ['oil', 'true', 'flat']) { S.begin(s, id); S.handOver(s); }
  expect(s.true < 0.97 && s.trouble?.kind === 'flat', 'Dana sets nothing up to mend'); s.trouble = null; S.drop(s);
  for (const q of S.SKILLS) S.hit(q.id, q.enough);
  const all = S.tick(s, 0.5).concat(S.tick(s, 0.5));
  expect(all.filter(e => e.kind === 'bough').length === 8 && all.at(-1).kind === 'all' && S.tick(s, 0.5).length === 0, 'the whole tree red is not said, or said twice');
  expect(S.eat(s, 'log') && !S.eat(s, 'log') && (s.day = { k: 1 }) && S.eat(s, 'log'), 'an apple is not there once a day');
  // The kendama as they show it lands, and what lands is counted.
  const own = { Moshikame: ['', 'ken', 't n|t F|t n|t F|t n|t F', 0], Bird: ['', 'ken', 't n|s n', 0] };
  for (const q of S.BOUGHS[2].skills) {
    const name = q.show.slice(4), P = createPlayer({ wait: true, seed: 7 }), heard = [];
    P.trick = own[name] ?? TRIES.find(t => t[0] === name); P.misses = 0;
    for (let t = 0; t < 16 && !P.landed; t += 1 / 60) for (const e of P.step(1 / 60)) heard.push(...S.kenHits(e, KD.STATES[P.k.state].spot ?? KD.STATES[P.k.state].pose));
    expect(P.trick && P.landed && (['mosh', 'world'].includes(q.id) || heard.includes(q.id)), `Bea shows ${q.name} and it ${P.landed ? `counts as ${heard}` : 'does not land'}`);
  }
  if (G) {
    expect(TREE && Math.hypot(TREE.x - G.x, TREE.z - G.z) < 45 && !world.blocked(...TREE.front, 0, height(...TREE.front), 0.3), 'no room for the skill tree at home');
    let shown = 0, none = [];
    for (const q of S.SKILLS) {
      const p = placeFor(q, G.x, G.z, {});
      if (!p) { none.push(q.id); if (has(q, {})) none.push(`${q.id}!`); continue; }
      expect(world.surfaceAt(p.x, p.z) !== 'water' && !world.blocked(p.x, p.z, 0, height(p.x, p.z), 0.3), `${S.TEACHER[q.bough.who]} teaches ${q.name} in the water or a wall`);
      if (!p.run && !p.line) continue;
      const R = createRide(q.show, p, height); let o = null, t = 0, wrong = 0, into = 0;
      for (; t < 60 && !o?.done; t += 1 / 60) { o = R.step(1 / 60); const b = o.pose; if (![b.x, b.y, b.z, b.heading, b.pitch, b.lean].every(Number.isFinite)) wrong++; if (world.blocked(b.x, b.z, 0.35 + b.y - height(b.x, b.z))) into++; }
      expect(o.done && !wrong && into < 12, `${q.name} as shown: ${o.done ? '' : 'never ends '}${wrong ? 'goes nowhere ' : ''}${into ? `through something ${into}, near ${p.x.toFixed(0)}, ${p.z.toFixed(0)}` : ''}`);
      shown++;
    }
    const lost = none.filter(id => id.endsWith('!'));
    expect(!lost.length, `on the island, but nowhere to be taught: ${lost.join(' ')}`);
    console.log(`\nSkill tree: ${Math.round(Math.hypot(TREE.x - G.x, TREE.z - G.z))} m from the door, ${64 - none.filter(id => !id.endsWith('!')).length} of 64 taught here, ${shown} of them shown on a bike${none.length ? ` (not here: ${none.join(' ')})` : ''}`);
  }
}
{   // Homespoke's cozy places (cozyPlots.js): where they stand, the balloon up and down, the phone's words, the bar's records
  const C = await import('./src/cozyPlots.js'), { RECORDS, bar } = await import('./src/cozySound.js'), W = await import('./src/world.js'), bad = [];
  if (MAP_ID !== 'homespoke') { if (C.COZY.on || C.COZY.boxes.length || C.COZY.floors.length || C.COZY.piles.length) bad.push('something of them is laid on this map'); }
  else {
    const h = (P, u, v) => W.height(...C.at(P, u, v)), S = C.SAUNA, B = C.BALLOON;
    if (C.COZY.piles.length < 5) bad.push(`only ${C.COZY.piles.length} leaf piles`);
    if (W.surfaceAt(...C.at(S, 0, 27)) !== 'water') bad.push('no water to jump in off the dock');
    if (!(S.dockY > S.water + 0.2)) bad.push('the dock is under water');
    for (let v = S.steps.to + 1; v < S.dock.to; v += 2) if (!W.onFloor(...C.at(S, 0, v))) bad.push(`no floor on the dock at ${v}`);
    for (let k = 0; k < 8; k++) if (Math.abs(h(B, 6 * Math.cos(k), 6 * Math.sin(k)) - B.y) > 1.6) bad.push('the balloon stands on a slope');
    for (const [P, u, v, name] of [[C.BAR, 0, 3.3, 'the bar steps'], [C.PHONE, 0, 1.3, 'the phone box'], [C.MARKET, 0, -3, 'the market'], [S, 2.9, 1.4, 'the sauna door']]) if (W.surfaceAt(...C.at(P, u, v)) === 'water' || W.walkBlocked(...C.at(P, u, v), h(P, u, v), 0.28)) bad.push(`nowhere to stand by ${name}`);
  }
  const b = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, heat: 0.12 }, dt = 1 / 60; let t = 0, top = 0;
  for (; t < 40; t += dt) C.stepBalloon(b, 1, dt, 0, 1); top = b.y; for (; b.y > 0.02 && t < 400; t += dt) C.stepBalloon(b, 0, dt, 0, 1);
  if (!(top > 60 && b.y < 0.05 && Math.abs(b.vy) < 1.2)) bad.push(`the balloon went ${top.toFixed(0)} m up and did not come down softly`);
  const say = C.reading([{ from: 0, to: 9, rain: false, sky: 'clear' }, { from: 9, to: 11, rain: true, kind: 'shower' }, { from: 11, to: 24, rain: false, sky: 'fair' }]).join(' ');
  if (!/^This is the weather for tomorrow\..*nine.*a shower.*That is all\.$/.test(say)) bad.push(`the phone says: ${say}`);
  const rung = Array.from({ length: 200 }, (_, i) => +C.rings(i)).reduce((p, q) => p + q); if (rung < 60 || rung > 140) bad.push(`the phone rings ${rung} days in 200`);
  for (const R of RECORDS) for (let n = 0; n < 32; n++) if (!bar(R, n).length || JSON.stringify(bar(R, n)).includes('null')) { bad.push(`${R.name}: a bad bar`); break; }
  if (bad.length) fail.push(`cozy places: ${bad.slice(0, 5).join('; ')}`);
  console.log(`Cozy places: the balloon ${top.toFixed(0)} m up in 40 s and down softly, the phone ${rung} days in 200${C.COZY.on ? `, ${C.COZY.piles.length} leaf piles` : ''}`);
}
// Plants and foraging (flora.js, forage.js, bogland.js): every kind named is there, nothing sown stands on a path or in water, the patches to pick are
// clear of trails and can be reached, there is something to pick in every month, and a handful, a recipe and the field guide do their sums.
{
  const L = await import('./src/flora.js'), F = await import('./src/forage.js'), SN = await import('./src/snacks.js'), bad = [], n = {};
  for (const [c, C] of Object.entries(L.COUNTRIES)) {
    for (const t of [...C.pines, ...C.leafy, ...C.wet]) if (!L.TREES[t]?.form) bad.push(`${c} wants a tree ${t}`);
    for (const [list, need] of [[C.pines, 'needles'], [C.leafy, 'summer'], [C.wet, 'summer']]) for (const t of list) if (!L.TREES[t]?.[need]) bad.push(`${c}: a ${t} has no ${need} colours, and the far trees need them`);   // main.js stops loading otherwise
    for (const r of L.ROLES) if (!C.low[r]?.length) bad.push(`${c} has no ${r}`); else for (const k of C.low[r]) if (!L.LOW[k]) bad.push(`${c} wants a plant ${k}`);
    if (!F.HERE_TO_PICK[c]?.length) bad.push(`nothing to pick in ${c}`); else for (const k of F.HERE_TO_PICK[c]) if (!F.EDIBLE[k]) bad.push(`${c} wants to pick ${k}`);
  }
  for (const [id, E] of Object.entries(F.EDIBLE)) if (!E.when || !E.name || !F.plantFor(id) || (E.eat && !E.as && !SN.SNACKS[id])) bad.push(`${id} can't be picked`); else if (F.plantFor(id).poison) bad.push(`${id} is poisonous`);
  for (const k of F.GUIDE_KEYS) if (!F.entry(k)?.name) bad.push(`the guide has no ${k}`);
  for (const [k, r] of Object.entries({ ...F.RECIPES, ...F.TEAS })) for (const [w] of r.needs) if (!w.startsWith('meal.') && !Object.keys(F.EDIBLE).some(id => F.recipesWith(id).includes(r))) bad.push(`nothing goes in ${k}`);
  expect(!bad.length, `plants: ${bad.slice(0, 6).join('; ')}`);
  const wet = world.PLANTS.filter(p => p[3] > 9 && ['water', 'dirt', 'gravel', 'road'].includes(world.surfaceAt(p[0], p[1]))).length;
  expect(wet < world.PLANTS.length * 0.002, `${wet} of the plants sown stand on a path or in water`);
  const off = F.PATCHES.filter(p => world.surfaceAt(p.x, p.z) !== 'grass' || world.blocked(p.x, p.z)), months = [...Array(12)].map((_, m) => F.PATCHES.filter(p => F.inSeason(p, m + 0.5)).length);
  expect(!off.length, `${off.length} patches to pick are on a path or in something: ${off.slice(0, 3).map(p => `${p.id} ${p.x}, ${p.z}`).join('; ')}`);
  expect(F.PATCHES.length > 30 && Math.min(...months) > 4, `something to pick in every month: ${months.join(' ')}`);
  expect(new Set(F.PATCHES.map(p => p.key)).size === F.PATCHES.length, 'two patches share a place');
  // One picked bare, and grown back; eaten; cooked; written in the guide.
  const p = F.PATCHES.find(q => F.EDIBLE[q.id].n > 1), t = F.EDIBLE[p.id].when[0] + 0.1, st = { odo: 100, caps: 0, stove: true }, id = F.EDIBLE[p.id].as ?? p.id, N = F.EDIBLE[p.id].n;
  let took = 0; while (F.pickFrom(st, p, t)) took++;
  const bare = F.leftAt(st, p); st.odo += F.REGROW;
  expect(took === N && bare === 0 && F.leftAt(st, p) === N && F.have(st, id) === N && st.foraged[id] === N, `a patch of ${N} gave ${took}, left ${bare}, bag ${F.have(st, id)}`);
  const cook = { odo: 0, stove: true }; SN.pantry(cook); cook.pantry.forage = { chanterelle: 2, ramps: 1 }; cook.pantry.snack = { blueberry: 3 };
  const can = F.cookable(cook).map(([k]) => k), did = SN.cook(cook, 'chanterelleeggs');
  expect(can.includes('chanterelleeggs') && can.includes('pancakes') && !can.includes('risotto') && did && cook.bite === 1 && cook.now.snack === 'chanterelleeggs' && !cook.pantry.forage.chanterelle && !cook.pantry.forage.ramps && cook.pantry.snack.blueberry === 3 && /porcini/i.test(SN.canCook({ ...cook, bite: 0 }, 'risotto')), 'chanterelles and eggs did not cook');
  const tea = { stove: true }; SN.pantry(tea); tea.pantry.forage = { beachrose: 1 };
  expect(SN.cook(tea, 'hiptea') && tea.cup === 1 && tea.now.coffee === 'hiptea' && SN.canCook(tea, 'hiptea') !== '', 'the rose hip tea did not brew');
  const g = { caps: 0 }; let pays = 0; for (const k of F.GUIDE_KEYS.slice(0, F.GUIDE_STEP)) pays += F.learn(g, k, 'x').pay;
  expect(pays === F.GUIDE_PAY && g.caps === pays && F.learn(g, F.GUIDE_KEYS[0], 'x') === null, 'the field guide paid wrong');
  for (const q of F.PATCHES) n[q.id] = (n[q.id] ?? 0) + 1;
  console.log(`\nTo pick: ${F.PATCHES.length} patches of ${Object.keys(n).length} kinds; by month from March ${months.join(' ')}; ${world.PLANTS.length} low plants, ${world.BOGS.length} cranberry beds`);
}
// The quiet things (secrets.js, stranger.js): the fairy ring's ground is bare and its hush comes and goes; a core takes root on clear grass, once a map, and is a
// tree after enough riding; the mushroom stranger stands clear by something to pick, has a word for every kind, and says one they have not said if you have one.
{
  const Q = await import('./src/secrets.js'), S = await import('./src/stranger.js'), F = await import('./src/forage.js');
  if (Q.RING) {
    const R = Q.RING, near = (x, z, r) => Math.hypot(x - R.x, z - R.z) < r;
    expect(Q.toadstools(R).every(([x, z]) => surfaceAt(x, z) === 'grass' && !blocked(x, z)) && !TREES.some(t => near(t[0], t[1], R.r + 0.7)), 'the fairy ring has something in it');
    let k = 1, n = 0; while (k > 0 && n < 9999) { k = Q.hushed(k, Q.within(R.x, R.z), DT); n++; }
    let m = 0; while (k < 1 && m < 9999) { k = Q.hushed(k, Q.within(R.x + R.r, R.z), DT); m++; }
    expect(n * DT > 2 && n * DT < 6 && m * DT < 2, `the ring takes ${(n * DT).toFixed(1)} s to go quiet and ${(m * DT).toFixed(1)} s to come back`);
  }
  let rooted = 0, tried = 0;
  for (const p of PATHS) if (p.surface !== 'road' && tried < 60) { const i = 2 * Math.floor(p.pts.length / 4), at = Q.rootAt(p.pts[i] + 5, p.pts[i + 1] + 4); tried++; if (at) { rooted++; expect(surfaceAt(at.x, at.z) === 'grass' && !blocked(at.x, at.z), `an apple tree in the way at ${at.x}, ${at.z}`); } }
  expect(rooted > tried * 0.5, `only ${rooted} of ${tried} cores thrown by a trail take root`);
  const st = { odo: 500 }; Q.plant(st, { x: 1, z: 2, bare: true }); const none = !st.core; Q.plant(st, { x: 1, z: 2 }); const again = Q.plant(st, { x: 9, z: 9 }), young = Q.grown(st); st.odo += Q.GROWN;
  expect(none && !again && !young && Q.grown(st)?.x === 1, 'the apple tree came up wrong');
  const o = S.stranger();
  expect(o && !blocked(o.x, o.z) && surfaceAt(o.x, o.z) === 'grass', 'no mushroom stranger, or stood in something');
  const dumb = Object.keys(F.EDIBLE).filter(id => !F.EDIBLE[id].as && !/^\S+$/.test(S.WORD[id] ?? '')), bag = {}; F.have(bag, 'morel');
  expect(!dumb.length, `the stranger has no one word for ${dumb}`);
  expect(S.shown(bag) === null, 'the stranger named nothing at all');
  for (const id of ['morel', 'ramps']) for (const q of F.PATCHES.filter(q => q.id === id).slice(0, 1)) F.pickFrom(bag, q, F.EDIBLE[id].when[0] + 0.1);
  const said = [0, 1, 2].map(() => S.shown(bag)?.word), had = ['morel', 'ramps'].filter(id => F.have(bag, id)).length;
  expect(new Set(said.filter(Boolean)).size === had, `the stranger said ${said} to ${had} kinds`);
  console.log(`Quiet things: ${Q.RING ? 'a fairy ring, ' : ''}cores root ${rooted} of ${tried} times, the mushroom stranger at ${o?.x.toFixed()}, ${o?.z.toFixed()}`);
}
if (!process.env.MAP) {
  await drawn();
  const L = await import('./src/flora.js'), F = await import('./src/forage.js'), P = await import('./src/plants.js'), { FORMS, PARASOL } = await import('./src/treeshapes.js'), bad = [];
  for (const [id, k] of [...Object.entries(L.LOW), ...Object.entries(F.WILD)]) { const s = P.shapeOf(id, k), tri = s.parts.reduce((a, q) => a + (q ? q.pos.length / 9 : 0), 0); if (!(tri > 3 && tri < 700) || s.parts.some(q => q?.pos.some(Number.isNaN))) bad.push(`${id}: ${tri} triangles`); if (k.fr && !s.parts[3]) bad.push(`${id} has no fruit drawn`); }
  for (const [id, t] of Object.entries(L.TREES)) if (t.form && !FORMS[t.form]) bad.push(`${id} has no form ${t.form}`);
  // No form reaches outside what clearance.js keeps off the houses.
  for (const [f, R] of Object.entries(L.REACH)) for (const geo of [FORMS[f]()].flat().filter(g => g?.attributes)) { const q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), r = Math.hypot(q.getX(i), q.getZ(i)); if (y < 0) continue; let far = 0; for (let j = 1; j < R.length; j++) if (y >= R[j - 1][0] - 0.3 && y <= R[j][0] + 0.3) far = Math.max(far, R[j - 1][1], R[j][1]); if (r > far + 0.35) { bad.push(`${f} reaches ${r.toFixed(2)} at ${y.toFixed(1)}`); break; } } }
  const { pressing } = await import('./src/pressed.js');
  for (const key of [...Object.keys(F.EDIBLE).filter(id => !F.EDIBLE[id].as).map(id => [`p.${F.EDIBLE[id].plant}`, id]), ...Object.keys(L.FLOWERS).map(id => [`f.${id}`])]) if (!pressing({ key: key[0], id: key[1] })) bad.push(`${key[0]} pressed is an empty page`);
  expect(!bad.length, `plants as drawn: ${bad.slice(0, 8).join('; ')}`);
  console.log(`Plants as drawn: ${Object.keys(L.TREES).length} trees in ${Object.keys(FORMS).length} forms, ${Object.keys(L.LOW).length + Object.keys(F.WILD).length} low kinds`);
}
{   // The small places (smallPlaces.js): the swing gets high enough to leap to its peg on its own slope, a kite climbs and loops, the bells ring in order, the tunes come out even
  const S = await import('./src/smallPlaces.js'), W = await import('./src/world.js'), bad = [], put = k => W.PIECES.find(p => p[0] === k), dt = 1 / 60;
  const piece = put('bigSwing'), slope = piece ? v => W.height(piece[1] + v * Math.sin(piece[3]), piece[2] + v * Math.cos(piece[3]), false) - W.height(piece[1], piece[2], false) : v => -0.3 * Math.max(0, v);
  const leap = at => { const s = S.swingOn(); for (let t = 0; t < 90; t += dt) if (S.swingStep(s, { y: Math.sign(s.om) || 1, go: t > 40 && s.om > 0 && s.th > at }, dt, slope) === 'down') return s.z; return 0; };
  const far = Math.max(...[0.35, 0.45, 0.55, 0.65].map(leap)); if (!(far > S.SWING.far)) bad.push(`the farthest leap off the swing is ${far.toFixed(1)} m, short of its peg at ${S.SWING.far}`);
  const k = S.kiteUp('koi'), got = new Set(); for (let t = 0; t < 50; t += dt) got.add(S.kiteStep(k, { x: t > 25 ? 1 : 0, y: t < 20 ? 1 : 0 }, 5, dt)); for (const q of ['out', 'loop']) if (!got.has(q)) bad.push(`a kite never says ${q}`);
  const row = put('bellFence'), spots = row ? S.bellsAlong(W, row[4].along, row[4]) : S.bellSpots(Array.from({ length: 400 }, (_, i) => i % 2 ? 0 : i / 2)), path = [...spots];
  if (spots.length !== S.DAISY.length) bad.push(`${spots.length} bells for ${S.DAISY.length} notes`);
  for (const back of [false, true]) {
    const R = S.bellRider(spots), P = back ? [...path].reverse() : path; let t = 0, rung = 0, done = null;
    for (let i = 0; i < P.length; i++) { const A = P[Math.max(0, i - 1)], B = P[i], u = i ? 0 : 1, l = Math.max(0.1, Math.hypot(B.cx - A.cx, B.cz - A.cz)), n = Math.ceil(l / 0.1); if (u) { const N = P[1], q = Math.hypot(N.cx - B.cx, N.cz - B.cz); for (let j = 20; j >= 0; j--) { const e = R.pass(B.cx - (N.cx - B.cx) / q * j * 0.1, B.cz - (N.cz - B.cz) / q * j * 0.1, t += 0.015); rung += e?.rung.length ?? 0; } continue; } for (let j = 1; j <= n; j++) { const e = R.pass(A.cx + (B.cx - A.cx) * j / n, A.cz + (B.cz - A.cz) * j / n, t += l / n / 6.7); rung += e?.rung.length ?? 0; done = e?.done ?? done; } }
    { const A = P.at(-2), B = P.at(-1), l = Math.hypot(B.cx - A.cx, B.cz - A.cz); for (let j = 1; j < 10; j++) { const e = R.pass(B.cx + (B.cx - A.cx) / l * j * 0.1, B.cz + (B.cz - A.cz) / l * j * 0.1, t += 0.015); rung += e?.rung.length ?? 0; done = e?.done ?? done; } }
    if (rung !== spots.length || !done || !!done.back !== back || done.even < 0.9) bad.push(`ridden ${back ? 'back' : 'by'}, ${rung} of ${spots.length} bells rang${done ? `, evenness ${done.even.toFixed(2)}` : ', and it was never finished'}`);
  }
  for (const D of S.DRUMS) { const L = q => q.reduce((n, a) => n + a[1], 0); if (Math.abs(L(D.tune) - L(D.low)) > 1e-6) bad.push(`${D.name}: the tune and the bass are not the same length`); }
  for (const [name, x, z] of W.PIECES.filter(p => S.SMALL[p[0]] && p[0] !== 'bellFence')) if (W.surfaceAt(x, z) === 'water') bad.push(`${name} stands in water`);
  if (bad.length) fail.push(`small places: ${bad.join('; ')}`);
  console.log(`Small places: the swing leaps ${far.toFixed(1)} m, ${spots.length} bells ring both ways${row ? '' : ' (none on this map)'}`);
}
if (world.BUILDINGS.some(b => b.own === 'library')) {   // the tiny radio and the outdoor movie: every song fits its bars, nothing said that must not be, a film for any day, and room for it behind the Rialto
  const { SONGS, FILM, BUSK, read } = await import('./src/radiomusic.js'), R = await import('./src/radio.js'), F = await import('./src/filmnight.js'), { today } = await import('./src/awards.js'), bad = [];
  for (const s of [...SONGS, FILM, ...BUSK]) { const r = read(s); if (r.beats !== r.tuneBeats) bad.push(`${s.name}: the tune is ${r.tuneBeats} beats of ${r.beats}`); }
  const never = /\b(casts?|corner|wrists?|gloves?|librarians?|hospitals?|statues?|real life|the game|players?|you fell|he|she)\b/i;   // the host names nobody and knows nothing of the other world
  for (const l of [...R.everyLine(), ...Object.values(F.DEEDS).flatMap(d => d[1]), ...F.SHORTS.flatMap(s => s.scenes.map(q => q[1] ?? ''))]) { if (never.test(l)) bad.push(`"${l}" says ${never.exec(l)[0]}`); if (/ \d|—/.test(l)) bad.push(`"${l}" is not as it is spoken`); }
  // Two hours beside a set: what was done is told once and soon, and they are never at it for long.
  const st = { odo: 0, settings: {} }, S = R.createStation(st, { roll: () => 0.4 }); let talks = 0, cat = 0, last = -1e9, close = 0;
  for (let t = 0; t < 7200; t += 0.5) { if (t === 600) today(st).did.cat = 1; S.see({ hour: 12, riding: true, speed: 4, miles: 0 }, 0.5); const e = S.step(0.5, true); if (e?.chime) { talks++; if (t - last < 55) close++; last = t; } if (e?.say && /cat/i.test(e.say)) cat++; }
  if (cat !== 1) bad.push(`a cat was told of ${cat} times`); if (talks < 8 || talks > 40 || close) bad.push(`${talks} talks in two hours, ${close} of them hard on the last`);
  const days = [{}, { did: { fishing: 1 } }, { did: Object.fromEntries(Object.keys(F.DEEDS).map(k => [k, 99])) }, { photos: [['a', '', 'x', 0, 0]] }, { photos: Array.from({ length: 24 }, (_, i) => [`p${i}`, '', 'x', 0, 0]), did: { cat: 1, coffee: 2 } }];
  for (const [i, d] of days.entries()) for (const reel of [0, 1]) { const s = { odo: 0, settings: {}, page: { photos: d.photos ?? [], legs: {} } }; Object.assign(today(s).did, d.did); const f = F.script(s, { map: 'x', reel }), secs = f.reduce((a, q) => a + q.secs, 0);
    if (Math.abs(secs - F.LENGTH) > 0.01 || f[0].kind !== 'title' || f.at(-1).kind !== 'end' || f.some(q => q.secs < 1.8) || !reel && d.photos && !f.some(q => q.kind === 'photo')) bad.push(`the film of day ${i} is ${secs.toFixed(1)} s, ${f.length} shots`); }
  if (F.evening({ year: 4.5, hour: 21, sky: 'clear' }) !== 'on' || F.evening({ year: 9, hour: 21, sky: 'clear' }) || F.evening({ year: 4.5, hour: 21, sky: 'clear', raining: true }) || F.evening({ year: 4.5, hour: 14, sky: 'clear' })) bad.push('the film is on when it should not be');
  const b = world.BUILDINGS.find(q => q.sign === 'The Rialto'); if (b) { const [fx, fz] = b.face, d = (Math.abs(fx) > 0.5 ? b.w : b.d) / 2, hs = []; for (let z = 1; z <= 14; z += 1) for (let x = -6; x <= 6; x += 1) { const X = b.x - fx * (d + z) - fz * x, Z = b.z - fz * (d + z) + fx * x; if (world.blocked(X, Z) || world.surfaceAt(X, Z) === 'water') bad.push(`something stands on the movie lot at ${X.toFixed(0)}, ${Z.toFixed(0)}`); hs.push(world.height(X, Z, false)); } if (Math.max(...hs) - Math.min(...hs) > 0.5) bad.push('the movie lot is not level'); }
  if (bad.length) fail.push(`the radio and the movie: ${bad.slice(0, 5).join('; ')}`);
  console.log(`The tiny radio: ${SONGS.length} songs, ${R.everyLine().length} lines, ${talks} talks in two hours; the movie: a film for ${days.length} kinds of day`);
}
{   // The glowcap (Finn, 2026-12-24): it grows somewhere that can be walked to on every island, eaten it slows the kendama and wears off, and the picture never folds
  const G = await import('./src/glowcap.js'), SN = await import('./src/snacks.js'), W = await import('./src/world.js'), bad = [];
  const spot = G.findGlowcap(W, G.BESIDE[MAP_ID]);
  if (!spot || W.blocked(spot.x, spot.z) || /water|ice|road/.test(W.surfaceAt(spot.x, spot.z))) bad.push('nowhere to grow');
  const st = { pantry: { snack: { glowcap: 1, clif: 1 } } }, T = G.createTrip(), run = (s, fly) => { for (let i = 0; i < s * 20; i++) { T.step(st, 0.05); T.pace(0.05, fly); } };
  if (SN.pick(st, 'snack') !== 'clif') bad.push('eaten by mistake for lunch');
  (st.now ??= {}).want = { snack: 'glowcap' }; SN.openSnack(st); while (SN.bite(st) > 0);
  const lasts = st.trip; run(30, true); const air = T.slow, hand = (run(1, false), T.slow); run(lasts + G.TRIP.fade + 5, true);
  if (Math.abs(lasts - G.TRIP.lasts) > 0.01 || air > 0.45 || hand < 0.8 || T.slow < 0.999 || T.bend || T.sky) bad.push(`lasts ${lasts}, pace ${air} and ${hand}, then ${T.slow}`);
  st.high = 420; run(30, true); const weed = { slow: T.slow, bend: T.bend };
  if (weed.slow < 0.9 || weed.slow > 0.95 || weed.bend > 0.2 || !(weed.bend > 0.1)) bad.push(`a spliff's worth is ${weed.slow}, ${weed.bend}`);
  // The bending is a diffeomorphism: its Jacobian stays well over nothing all over the screen, and the edges stay put.
  let least = 9, edge = 0, most = 0;
  for (const aspect of [0.5, 16 / 9, 2.4]) for (const wide of [0.52, 0.9]) for (let t = 0; t < 60; t += 7.3) {
    const look = (u, v) => { const x = (u * 2 - 1) * wide * aspect, y = (v * 2 - 1) * wide, l = Math.hypot(x, y, 1), a = t * 1.7; return [(x * Math.cos(a) - Math.sin(a)) / l, y / l, (-x * Math.sin(a) - Math.cos(a)) / l]; };
    const at = (u, v) => G.warp(u, v, t, 1, aspect, look), e = 1e-4;
    for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) {
      const u = i / 24, v = j / 24, p = at(u, v), q = at(u + e, v), r = at(u, v + e);
      if (i % 24 === 0 || j % 24 === 0) edge = Math.max(edge, Math.hypot(p[0] - u, p[1] - v));
      else { least = Math.min(least, ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / e / e); most = Math.max(most, Math.hypot((p[0] - u) * aspect, p[1] - v)); }
    }
  }
  if (least < 0.25 || edge > 1e-9) bad.push(`the picture folds or comes off its edges (${least.toFixed(2)}, ${edge})`);
  if (bad.length) fail.push(`glowcap: ${bad.join('; ')}`);
  console.log(`Glowcap: by ${spot?.near} at ${spot?.x}, ${spot?.z}; ${lasts} s, the kendama at ${Math.round(air * 100)}% in the air (${Math.round(weed.slow * 100)}% high); the picture moves ${(most * 100).toFixed(1)}% of its height at most, Jacobian ${least.toFixed(2)} at least`);
}
// Domino Street (dominoStreet.js; Finn, 2026-12-24), where a map has one: every domino on open, near level ground with nothing solid in it, each able to reach the
// next; pushed at the head it stops at the first one missing, and with those stood up it goes to the bell, all of it; and it stands again once you have been away.
{
  const { RUN, layRun, createRun, DOWN, UP } = await import('./src/dominoStreet.js'), bad = new Set();
  if (RUN) {
    const all = layRun(RUN, PATHS), N = all.length, head = all[0], push = r => r.push(head.x - Math.sin(head.yaw), head.z - Math.cos(head.yaw), head.x, head.z, 0.3);
    all.forEach((q, i) => {
      const p = all[i + 1], at = `${q.x.toFixed(0)}, ${q.z.toFixed(0)}`;
      if (blocked(q.x, q.z, 0, undefined, 0.3) || surfaceAt(q.x, q.z) === 'water') bad.add(`one in something solid at ${at}`);
      if (p?.line === q.line && Math.hypot(p.x - q.x, p.z - q.z) > q.h * 0.96) bad.add(`too far to the next at ${at}`);
      if (p?.line === q.line && Math.abs(height(p.x, p.z) - height(q.x, q.z)) > 0.12) bad.add(`a step at ${at}`);
    });
    let dice = 5; const run = createRun(all, { roll: () => (dice = dice * 16807 % 2147483647) / 2147483647 });
    const play = (dt = 1 / 40) => { const got = []; let t = 0; while (t < 200 && (got.push(...run.step(dt, head.x, head.z)), run.busy)) t += dt; return { got, t }; };
    const first = Math.min(...run.flat), n = run.flat.length;
    push(run); let r = play();
    if (n !== 3 || !r.got.some(e => e.kind === 'stop' && e.i === first - 1) || run.st[first + 1] !== UP || r.got.some(e => e.kind === 'bell')) bad.add('a missing one does not stop it');
    let secs = 0;
    for (const dt of [1 / 40, 1 / 9]) {                       // and at nine frames a second
      run.reset(3); for (const i of [...run.flat]) run.stand(i); play(); push(run); r = play(dt); secs = r.t;
      if (!r.got.some(e => e.kind === 'bell' && e.whole) || run.st.some(s => s !== DOWN)) bad.add('it does not reach the bell');
    }
    for (let i = 0; i < 50 * 10; i++) run.step(0.1, head.x + 900, head.z);
    if (run.st.some(s => s === DOWN)) bad.add('nobody stands them up again');
    if (bad.size) fail.push(`Domino Street: ${[...bad].slice(0, 5).join('; ')}`);
    console.log(`\nDomino Street: ${N} of them, ${secs.toFixed(0)} s from the first to the bell`);
  }
}
if (!process.env.MAP) { // The saves of Second Best Day Ever, and its scenes watched again (src/second/seen.js, save.js): every step and every note a chapter's
  // file has is in the tables, in the file's order where it is a plain list; a save goes back to a chapter with the notes it had then; and none of it touches another save.
  const { STEPS, WRITES, KEPT, notesAt, scenes, chapters } = await import('./src/second/seen.js'), { STORY } = await import('./src/second/story.js'), { readFileSync, readdirSync } = await import('fs');
  const files = Object.fromEntries(readdirSync('src/second').map(f => [f, readFileSync(`src/second/${f}`, 'utf8')])), all = Object.values(files).join('\n'), bad = [];
  const IN = { morning: 'room', day: 'day', desk: 'room', hill: 'toy', pile: 'ch3', nobody: 'ch4', light: 'ch5', wish: 'ch6', somebody: 'ch7', fine: 'ch8', january: 'ch9', cut: 'ch10', nottoday: 'ch11', best: 'ch12' };
  for (const p of STORY) {
    const mine = Object.entries(files).filter(([f]) => f.replace(/\.js$/, '').match(new RegExp(`^${IN[p.id]}(?![0-9])`))).map(([, t]) => t).join('\n'), had = new Set((STEPS[p.id] ?? []).map(q => q[0]));
    if (!had.size) bad.push(`${p.id} is not in STEPS`);
    for (const id of had) if (!/^(out|mend)\d$/.test(id) && !mine.includes(`'${id}'`)) bad.push(`${p.id}.${id} is in STEPS and not in its chapter`);
    if (p.id !== 'morning' && p.id !== 'desk') for (const [, id] of mine.matchAll(/\{ id: '(\w+)', (?:\*?run\b)/g)) if (!had.has(id)) bad.push(`${p.id} has a step ${id} that is not in STEPS (seen.js)`);
  }
  for (const [, k] of all.matchAll(/\bnote\('([\w-]+)'/g)) if (!WRITES[k] && !KEPT.includes(k)) bad.push(`the note ${k} is not in WRITES (seen.js)`);
  const notes = { lighter: 'gone', 'did-disc': true, 'did-tent': true, 'did-lure': true, 'did-camera': true, 'did-glider': true, cap: 'pocket', core: { x: 1, z: 2 }, bench: 4, gate: 'quiet', ch8: { done: ['sky'], at: null } };
  const five = notesAt(notes, 'light'), smoke = notesAt(notes, 'wish', 'smoke'), nine = notesAt(notes, 'january');
  if (JSON.stringify(five) !== '{"lighter":"step","bench":4}') bad.push(`back to chapter five the notes are ${JSON.stringify(five)}`);
  if (Object.keys(smoke).filter(k => k.startsWith('did-')).length !== 3 || smoke.lighter !== 'step' || !smoke.core) bad.push('the match on the back step comes after three wishes');
  if (Object.keys(nine).length !== Object.keys(notes).length || nine.lighter !== 'gone') bad.push('chapter nine should have every note from before it');
  const was = globalThis.localStorage, kept = new Map();
  globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); }, removeItem: k => { kept.delete(k); } };
  try {
    const S = await import('./src/second/save.js'), old = JSON.stringify({ part: 'fine', step: 'roof', notes });
    kept.set('altbike.second', old); kept.set('altbike.rider~second', '{"caps":7}'); kept.set('altbike.rider', '{"caps":99}');
    S.rewind(1, 2, 'light');
    if (kept.get('altbike.second') !== old || kept.get('altbike.rider~second~2') !== '{"caps":7}' || S.load(2).part !== 'light' || S.empty() !== 3) bad.push('going back to a chapter in a save of its own');
    if (scenes(S.load(2)).length !== scenes(S.load(1)).length || !scenes(S.load(1)).some(q => q.step === 'broken') || scenes(S.load(1)).some(q => q.step === 'roof')) bad.push('what has been seen should stay seen, and nothing ahead be offered');
    if (chapters(S.load(1)).length !== 7) bad.push('chapters two to eight should be there to go back to');
    S.restart(1);
    if (S.begun(1) || kept.has('altbike.rider~second') || kept.get('altbike.rider') !== '{"caps":99}' || !scenes(S.load(1)).length) bad.push('starting again should clear that save alone, and keep what was seen');
    S.keep('morning', 'wake'); S.keep('morning', 'stand');
    if (S.load(1).part !== 'morning' || S.load(1).notes || !scenes(S.load(1)).some(q => q.step === 'broken')) bad.push('the new start');
    S.forget(1); S.keep('best', 'open'); if (!scenes(S.load(1)).some(q => q.part === 'best' && q.step === 'end')) bad.push('the end of it should be there to watch');
    S.finish(); if (S.reached(1) || !scenes(S.load(1)).some(q => q.part === 'best' && q.step === 'end')) bad.push('once it is over every scene is there');
  } finally { globalThis.localStorage = was; }
  if (bad.length) fail.push(`The second story's saves: ${bad.slice(0, 6).join('; ')}`);
  console.log(`\nThe second story: ${Object.values(STEPS).flat().filter(q => q[1]).length} scenes to watch again, of ${Object.values(STEPS).flat().length} steps`);
}
if (!process.env.MAP) { // The suitcase (docs/four-ten.md): every thing with a story takes you through its chapters in order and says when it is back; one without stays shut; and what there is to hold up has a model.
  const C = await import('./src/suitcase.js'), { told } = await import('./src/second/story.js'), { RIDER } = await import('./src/saves.js'), { readFileSync } = await import('fs'), bad = []; let chapters = 0;
  const s = {}, models = readFileSync('src/caseThings.js', 'utf8').split('MAKE = {')[1] ?? '';
  if (!RIDER.includes('suitcase')) bad.push('it stays behind when you change islands');
  if (C.has(s)) bad.push('you have it before it falls'); C.pickUp(s); if (!C.has(s)) bad.push('it is not picked up');
  if (new Set(C.THINGS.map(t => t.id)).size !== C.THINGS.length) bad.push('two things of one id');
  for (const t of C.THINGS) {
    if (!new RegExp(`^  ${t.id}:`, 'm').test(models)) bad.push(`nothing to see for ${t.id}`);
    const parts = t.story ? told(t.story) : null, row = () => C.inside(s, told).find(r => r.id === t.id);
    if (!parts) { if (row().part) bad.push(`${t.id} goes nowhere`); continue; }
    const names = [...new Set(parts.filter(p => !p.soon).map(p => p.name))], left = C.cameHome(s, { story: t.story, thing: t.id, done: null });
    if (!left || row().part !== parts[0].id) bad.push(`${t.id}: early off the train should leave it as it was`);
    for (const [i, name] of names.entries()) {   // as goHome in second/save.js reports it
      const p = parts.find(q => q.id === row().part); if (p?.name !== name) { bad.push(`${t.id}: ${p?.name ?? 'nothing'} where ${name} is next`); break; }
      if (!C.cameHome(s, { story: t.story, thing: t.id, done: parts.filter(q => q.name === name).map(q => q.id), over: i === names.length - 1 })?.text) bad.push(`${t.id}: nothing said after ${name}`);
      chapters++;
    }
    if (!row().yours || row().part) bad.push(`${t.id} is not yours once its story is over`);
  }
  if (!s.suitcase.song) bad.push('the song did not come home'); if (C.SONG.some(([b], i) => i && b <= C.SONG[i - 1][0])) bad.push('the song is out of order');
  const { clearVisits } = await import('./src/saves.js'), M = await import('./src/maps.js'), box = {}, storage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; }, removeItem: k => { delete box[k]; } };
  const keys = n => M.TOLD_IDS.flatMap(id => [`altbike.${id}~${M.caseOf(n)}`, `altbike.rider~${id}~${M.caseOf(n)}`]), of = n => keys(n).filter(k => box[k]).length;   // each of your own saves has its own place in the stories, and a save thrown away takes only its own
  for (const n of M.SLOTS) for (const k of keys(n)) box[k] = '{"part":"x"}'; box['altbike.rider~2'] = box['altbike.owners'] = '{"part":"x"}'; clearVisits(storage, M.slotTag(2));
  if (C.THINGS.some(t => t.story && !M.TOLD_IDS.includes(t.story)) || of(1) !== 10 || of(2) || of(3) !== 10 || !box['altbike.rider~2'] || !box['altbike.owners']) bad.push('the three saves do not keep their visits apart');
  if (bad.length) fail.push(`The suitcase: ${bad.slice(0, 6).join('; ')}`);
  console.log(`\nThe suitcase: ${C.THINGS.length} things, ${chapters} chapters to be had from it`);
}
{ // Seven Owners (docs/owners.md): its tables hold what its chapters have; its bikes are built of what they say; and on each island a chapter is on, its ways can be ridden.
  const { OWNERS, OWNERS_STEPS, OWNERS_WRITES } = await import('./src/owners/story.js'), { OWNERS_PLACES } = await import('./src/owners/places.js'), { NEW, BIKES } = await import('./src/owners/bike.js');
  const { OWNERS_MAPS } = await import('./src/maps.js'), { readFileSync } = await import('fs'), W = await import('./src/world.js'), bad = []; let ways = 0, far = 0;
  if (!process.env.MAP) {
    for (const p of OWNERS) {
      const src = readFileSync(`src/owners/${p.id}.js`, 'utf8'), has = [...src.matchAll(/\{ id: '(\w+)', run\b/g)].map(m => m[1]), said = (OWNERS_STEPS[p.id] ?? []).map(q => q[0]);
      if (!has.length || has.join() !== said.join()) bad.push(`${p.id}: steps ${has.join()} against ${said.join()} in story.js`);
      if (!MAPS[OWNERS_MAPS[p.id]]) bad.push(`${p.id} is on no island (OWNERS_MAPS)`);
      for (const [, k] of src.matchAll(/\bnote\('([\w-]+)'/g)) if (!OWNERS_WRITES[k]) bad.push(`the note ${k} is not in OWNERS_WRITES`);
    }
    for (const [who, build] of Object.entries(BIKES)) for (const [slot, id] of Object.entries(NEW)) if (typeof id === 'string' && build[slot] !== id && who === 'shop') bad.push(`${who}: ${slot} is ${build[slot]}, not ${id}`);
    const b = resolve(BIKES.shop);
    if (b.frame.year > 1974 || b.rearMech.year > 1974) bad.push('something on it is newer than 1974');
  }
  { const f = OWNERS_PLACES[MAP_ID]?.fountain, there = f && W.SIGHTS.find(q => q.k === 'fountain' && Math.hypot(q.x - f.x, q.z - f.z) < 1); if (f && !there) bad.push('the alleycat ends at a fountain that is not there'); }
  for (const [name, p] of Object.entries(OWNERS_PLACES[MAP_ID] ?? {})) {
    if (Array.isArray(p)) continue;   // up in the air
    if (!p.route) { if (W.surfaceAt(p.x, p.z) === 'water') bad.push(`${name} is in the water`); continue; }
    ways++;
    p.route.forEach(([x, z], i) => {
      if (W.surfaceAt(x, z) === 'water') bad.push(`${name} goes into the water at ${x}, ${z}`);
      if (!i) return;
      const [u, v] = p.route[i - 1], d = Math.hypot(x - u, z - v), up = W.height(x, z) - W.height(u, v), rise = p.drop && up < 0 ? -up / 3 : Math.abs(up); far += d;   // drop: a line down a rock face, meant to be steep, 42 degrees at most
      if (d > 60) bad.push(`${name} jumps ${d.toFixed(0)} m`);
      if (rise > 0.3 * d + 0.3) bad.push(`${name} is a wall at ${x}, ${z}`);
    });
  }
  if (bad.length) fail.push(`Seven Owners: ${bad.slice(0, 6).join('; ')}`);
  if (ways || !process.env.MAP) console.log(`\nSeven Owners: ${OWNERS.length} chapter, ${Object.values(OWNERS_STEPS).flat().length} steps${ways ? `; ${ways} ways here, ${(far / 1000).toFixed(1)} km` : ''}`);
}
{ // Independent Study (docs/study.md): its tables hold what its chapters have, and on its island its ways can be ridden.
  const { STUDY, STUDY_STEPS, STUDY_WRITES } = await import('./src/study/story.js'), { STUDY_PLACES } = await import('./src/study/places.js'), { STUDY_MAP } = await import('./src/maps.js'), { readFileSync } = await import('fs'), W = await import('./src/world.js'), bad = []; let far = 0;
  if (!process.env.MAP) for (const p of STUDY) {
    const src = readFileSync(`src/study/${p.id}.js`, 'utf8'), has = [...src.matchAll(/\{ id: '(\w+)', run\b/g)].map(m => m[1]), said = (STUDY_STEPS[p.id] ?? []).map(q => q[0]);
    if (!has.length || has.join() !== said.join()) bad.push(`${p.id}: steps ${has.join()} against ${said.join()} in story.js`);
    for (const [, k] of src.matchAll(/\bnote\('([\w-]+)'/g)) if (!STUDY_WRITES[k]) bad.push(`the note ${k} is not in STUDY_WRITES`);
  }
  if (MAP_ID === STUDY_MAP) for (const [name, p] of Object.entries(STUDY_PLACES[MAP_ID])) {
    if (p && MAP_ID !== 'fourwinds' && !W.STUDY?.[name] && !['gate', 'green', 'round', 'pit'].includes(name)) bad.push(`${name} has no place on its island`);
    if (!p) continue;   // rowing: found from the river's own bank
    if (!p.route) { if (W.surfaceAt(p.x, p.z) === 'water') bad.push(`${name} is in the water`); continue; }
    p.route.forEach(([x, z], i) => { if (W.surfaceAt(x, z) === 'water') bad.push(`${name} goes into the water at ${x}, ${z}`); if (!i) return; const [u, v] = p.route[i - 1], d = Math.hypot(x - u, z - v), up = Math.abs(W.height(x, z) - W.height(u, v)); far += d; if (d > 60) bad.push(`${name} jumps ${d.toFixed(0)} m`); if (up > 0.3 * d + 0.3) bad.push(`${name} is a wall at ${x}, ${z}`); for (let k = 0; k < d; k += 0.4) { const a = u + (x - u) * k / d, c = v + (z - v) * k / d; if (W.bikeBlocked(a, c, 0)) { bad.push(`${name} goes through something at ${a.toFixed(0)}, ${c.toFixed(0)}`); break; } } });
  }
  if (bad.length) fail.push(`Independent Study: ${bad.slice(0, 6).join('; ')}`);
  if (!process.env.MAP || far) console.log(`\nIndependent Study: ${STUDY.length} chapters, ${Object.values(STUDY_STEPS).flat().length} steps${far ? `, ${(far / 1000).toFixed(1)} km of ways` : ''}`);
}
{ // Standing Water (docs/water-story.md): its table holds what its chapters have; on Homespoke its ways can be ridden and its holes lie where they are met.
  const { WATER, WATER_STEPS } = await import('./src/water/story.js'), { WATER_PLACES } = await import('./src/water/places.js'), { readFileSync } = await import('fs'), W = await import('./src/world.js'), bad = [], here = WATER_PLACES[MAP_ID], sawn = []; let far = 0, ways = 0;
  if (!process.env.MAP) for (const p of WATER) {
    const has = [...readFileSync(`src/water/${p.id}.js`, 'utf8').matchAll(/\{ id: '(\w+)', run\b/g)].map(m => m[1]), said = (WATER_STEPS[p.id] ?? []).map(q => q[0]);
    if (!has.length || has.join() !== said.join()) bad.push(`${p.id}: steps ${has.join()} against ${said.join()} in story.js`);
  }
  if (here) {
    for (const [name, p] of Object.entries(here)) if (p.route) { ways++; W.setFrozen(name === 'ice'); for (const d of name === 'dusk' ? W.DEADFALL : []) if (!d.cleared && p.route.some(q => Math.hypot(q[0] - d.x, q[1] - d.z) < 5)) { d.cleared = true; sawn.push(d); } p.route.forEach(([x, z], i) => { if (W.surfaceAt(x, z) === 'water') bad.push(`${name} goes into the water at ${x}, ${z}`); if (!i) return; const [u, v] = p.route[i - 1], d = Math.hypot(x - u, z - v); far += d; if (d > 60) bad.push(`${name} jumps ${d.toFixed(0)} m`); if (Math.abs(W.height(x, z) - W.height(u, v)) > 0.3 * d + 0.3) bad.push(`${name} is a wall at ${x}, ${z}`); for (let k = 0; k < d; k += 0.4) if (W.bikeBlocked(u + (x - u) * k / d, v + (z - v) * k / d, 0)) { bad.push(`${name} goes through something near ${x}, ${z}`); break; } }); }
    W.setFrozen(false); for (const d of sawn) d.cleared = false;   // `ice` crosses the lake in January, and `dusk` has its fallen tree sawn out (soup.js)
    // Every hole on the way down lies across it: a rider on the line goes through its middle. Going through turns the year over, so an odd number of them with Walt's.
    const line = here.down.route, near = (r, h) => { let m = 1e9; for (let i = 1; i < r.length; i++) { const [a, c] = r[i - 1], [e, g] = r[i], l = (e - a) ** 2 + (g - c) ** 2, k = Math.max(0, Math.min(1, ((h.x - a) * (e - a) + (h.z - c) * (g - c)) / l)); m = Math.min(m, Math.hypot(a + (e - a) * k - h.x, c + (g - c) * k - h.z)); } return m; }, off = h => near(line, h);
    for (const h of [...here.holes, here.two, here.spare]) if (off(h) > 1) bad.push(`the hole at ${h.x}, ${h.z} is ${off(h).toFixed(1)} m off the way down`);
    // The later chapters' holes, each on the way that goes through it.
    for (const [way, h] of [['sunrise', 'four'], ['aboard', 'pond'], ['shoreway', 'five'], ['ice', 'under'], ['twiceOut', 'two'], ['twiceBack', 'two'], ['last', 'eight'], ['last', 'one']]) { const d = near(here[way].route, here[h]); if (d > 1.6) bad.push(`${h} is ${d.toFixed(1)} m off ${way}`); }
    if (here.holes.length % 2) bad.push('the way down ends on the wrong side');
    const p = here.one, was = W.puddleAt(p.x, p.z), take = W.lendPuddle(p), full = W.puddleAt(p.x, p.z); take(); if (!(full > 0.8) || W.puddleAt(p.x, p.z) !== was) bad.push('a lent puddle does not come and go');
  }
  if (bad.length) fail.push(`Standing Water: ${bad.slice(0, 6).join('; ')}`);
  if (!process.env.MAP || here) console.log(`\nStanding Water: ${WATER.length} chapters, ${Object.values(WATER_STEPS).flat().length} steps${here ? `; ${ways} ways, ${(far / 1000).toFixed(1)} km` : ''}`);
}
if (!process.env.MAP) { // The 8:15 (docs/train.md): its table holds what its chapters have, and the horse on the rails can't come off them, get stuck or be failed.
  const { TRAIN, TRAIN_STEPS, TRAIN_WRITES } = await import('./src/train/story.js'), { track, newRun, stepRun, RAILS } = await import('./src/train/line.js'), { readFileSync } = await import('fs'), bad = [];
  for (const p of TRAIN) { const has = [...readFileSync(`src/train/${p.id}.js`, 'utf8').matchAll(/\{ id: '(\w+)', run\b/g)].map(m => m[1]), said = (TRAIN_STEPS[p.id] ?? []).map(q => q[0]); if (!has.length || has.join() !== said.join()) bad.push(`${p.id}: steps ${has.join()} against ${said.join()} in story.js`); }
  for (const [n, at] of Object.entries(TRAIN_WRITES)) for (const [p, q] of at) if (!TRAIN_STEPS[p]?.some(x => x[0] === q)) bad.push(`${n} is written in ${p}.${q}, which is not there`);
  const T = track(Array.from({ length: 101 }, (_, i) => ({ x: 0, y: 0, z: i * 4 }))), ride = (items, want, secs = 40) => { const r = newRun({ s: 2, v: 13, lane: -1 }), seen = []; let top = 0; for (let q = 0; q < secs && r.s < T.len - 1; q += 1 / 60) { for (const e of stepRun(r, { x: 0, jump: false, v: 13, ...want(r) }, 1 / 60, T, items)) seen.push({ ...e, s: r.s }); top = Math.max(top, r.h); if (!Number.isFinite(r.s + r.h + r.u)) { bad.push('he comes to nothing on the rails'); break; } } return { r, seen, top, n: k => seen.filter(e => e.kind === k).length }; }, still = () => ({});
  { const g = { s: 100, long: 20, gap: true }, o = ride([g], still), l = o.seen.find(e => e.kind === 'land'); if (!l || l.s < 110) bad.push(`a gap of 20 m is not cleared: down at ${l?.s.toFixed(1)}`); if (o.r.s < T.len - 2) bad.push('a gap stops him'); }
  { const o = ride([{ s: 100, lane: 0, tall: 1, long: 0.6 }], still); if (o.n('trip') !== 1 || o.r.s < T.len - 2) bad.push('what is not jumped is not hopped over'); }
  { const o = ride([{ s: 100, lane: 0, tall: 1, long: 0.6 }], r => ({ jump: r.s > 94 && r.s < 99 })); if (o.n('trip') || !o.n('jump')) bad.push('a thing in the way cannot be jumped'); }
  { const o = ride([{ s: 100, lane: -1, tall: 1, long: 0.6 }, { s: 130, lane: 1, take: true }], r => ({ x: r.s > 80 ? 1 : 0 })); if (o.n('trip') || o.n('take') !== 1 || Math.abs(o.r.u - RAILS) > 0.01) bad.push('the other rail is not taken'); }
  { const o = ride([{ s: 100, long: 40, wall: 1 }], r => ({ x: r.s < 60 && r.s > 50 || r.s > 84 && r.s < 200 ? 1 : 0 })); if (!o.n('wall') || !o.r.on || o.r.s < T.len - 2) bad.push('the wall cannot be run and left'); }
  { const o = ride([], r => ({ jump: r.on ? r.s > 50 && r.s < 60 : r.off > 0.25 && r.off < 0.4 })); if (!o.n('flip') || !o.seen.some(e => e.kind === 'land' && e.flips)) bad.push('he cannot go over in the air'); }
  if (bad.length) fail.push(`The 8:15: ${bad.slice(0, 6).join('; ')}`);
  console.log(`\nThe 8:15: ${TRAIN.length} chapters, ${Object.values(TRAIN_STEPS).flat().length} steps`);
}
{ // Story mode (docs/story-mode.md): its table holds what its parts have, and the ways on this map can be ridden.
  const { YEAR, YEAR_STEPS, YEAR_WRITES } = await import('./src/year/story.js'), { YEAR_PLACES } = await import('./src/year/places.js'), { WATER_PLACES } = await import('./src/water/places.js'), { YEAR_MAPS } = await import('./src/maps.js'), { readFileSync } = await import('fs'), W = await import('./src/world.js'), bad = [], here = YEAR_PLACES[MAP_ID]; let far = 0, ways = 0;
  if (!process.env.MAP) {
    const file = { out: 'train', in: 'train' };
    for (const p of YEAR) { if (!YEAR_MAPS[p.id]) bad.push(`${p.id} is on no map`); const src = readFileSync(`src/year/${file[p.id] ?? p.id}.js`, 'utf8'), said = (YEAR_STEPS[p.id] ?? []).map(q => q[0]); if (file[p.id]) { for (const q of said) if (!src.includes(`'${q}'`)) bad.push(`${p.id}.${q} is not in ${file[p.id]}.js`); continue; } const has = [...src.matchAll(/\{ id: '(\w+)', run\b/g)].map(m => m[1]); if (!has.length || has.join() !== said.join()) bad.push(`${p.id}: steps ${has.join()} against ${said.join()} in story.js`); }
    // The tool roll: every tool but the first says who hands it over and where, every job that turns you away names a tool there is, and being given it opens that job.
    const T = await import('./src/year/tools.js'), { MAPS } = await import('./src/maps.js'), { RIDER } = await import('./src/saves.js'), st = {};
    for (const t of T.TOOLS.slice(1)) if (!t.a || !t.by || !t.does || !MAPS[t.map]?.name) bad.push(`nobody says where the ${t.id} comes from`);
    for (const [id, l] of Object.entries(T.LOCKS)) { if (!T.tool(l.tool)?.by) { bad.push(`${id} wants a tool there isn't`); continue; } const r = T.turnedAway(st, id); T.turnedAway(st, id); if (!/^Requires an? .+\.$|^Requires the .+\.$/.test(r.needs) || !r.how || !T.shut(st, id)) bad.push(`${id} doesn't say what it needs`); if (T.loop(st, T.tool(l.tool)).needs !== r.needs) bad.push(`the roll says nothing of ${id}`); const opens = T.give(st, l.tool); if (!opens.includes(l.name) || T.shut(st, id)) bad.push(`${l.tool} doesn't open ${id}`); }
    if (st.wants.length !== Object.keys(T.LOCKS).length) bad.push('a job is written down twice');
    for (const k of ['roll', 'wants', 'eaten']) if (!RIDER.includes(k)) bad.push(`${k} stays on the island it was saved on`);
    for (const [n, at] of Object.entries(YEAR_WRITES)) for (const [p, q] of at) if (!YEAR_STEPS[p]?.some(x => x[0] === q)) bad.push(`${n} is written in ${p}.${q}, which is not there`);
  }
  if (here) {
    for (const [name, p] of Object.entries(here)) if (p.route && !Object.values(WATER_PLACES[MAP_ID] ?? {}).includes(p)) { ways++; p.route.forEach(([x, z], i) => { if (W.surfaceAt(x, z) === 'water') bad.push(`${name} goes into the water at ${x}, ${z}`); if (!i) return; const [u, v] = p.route[i - 1], d = Math.hypot(x - u, z - v); far += d; if (d > 60) bad.push(`${name} jumps ${d.toFixed(0)} m`); if (Math.abs(W.height(x, z) - W.height(u, v)) > 0.3 * d + 0.3) bad.push(`${name} is a wall at ${x}, ${z}`); for (let k = 0; k < d; k += 0.4) if (W.bikeBlocked(u + (x - u) * k / d, v + (z - v) * k / d, 0)) { bad.push(`${name} goes through something near ${x}, ${z}`); break; } }); }
    if (here.puddle && Math.min(...here.lamps.route.map(q => Math.hypot(q[0] - here.puddle.x, q[1] - here.puddle.z))) > 6) bad.push('nobody rides past the puddle');
  }
  if (bad.length) fail.push(`Story mode: ${bad.slice(0, 6).join('; ')}`);
  if (!process.env.MAP || here) console.log(`\nStory mode: ${YEAR.length} parts, ${Object.values(YEAR_STEPS).flat().length} steps${here ? `; ${ways} ways, ${(far / 1000).toFixed(1)} km` : ''}`);
}
// Nothing below a deck is in the way on top of it (Finn's bridge on Homespoke, 2026-12-26: a river's boulders stopped the bike, measured as if they stood on the boards):
// every bridge there is by now, over its whole width but for the bike's own room by the walls. A rock up through the boards is seen, and still counts.
{
  const bad = [];
  for (const br of world.BRIDGES) {
    const sx = Math.sin(br.heading), cz = Math.cos(br.heading), m = Math.max(0, br.w / 2 - world.BIKE - 0.01); let caught = '';
    for (let u = 0.3; u < br.len - 0.3 && !caught; u += 0.25) for (const v of [-m, 0, m]) {
      const x = br.a[0] + sx * u + cz * v, z = br.a[1] + cz * u - sx * v, y = height(x, z);
      if (y < height(x, z, false) + 0.3 || world.ROCKS.some(r => Math.hypot(r[0] - x, r[1] - z) < r[2] + 0.6 && height(r[0], r[1], false) + r[3] > y)) continue;
      if (world.bikeBlocked(x, z, 0, y) || world.rockUnder(x, z)[1] > 0 || world.walkBlocked(x, z, y) || world.standOn(x, z, y) > y + 0.01) { caught = `${br.name ?? 'a bridge'} at ${u.toFixed(1)} m`; break; }
    }
    if (caught) bad.push(caught);
  }
  console.log(`\nDecks: ${world.BRIDGES.length} bridges, ${bad.length} with something under them that is in the way on top`);
  expect(!bad.length, `something below the deck is in the way on it: ${bad.join('; ')}`);
}
// The boats with engines (marinas.js, motors.js; Finn, 2026-12-27): laid last of all and the same whenever the game is opened, a way down to each dock,
// every boat out to open water and back to its berth, a bank or a dock to get off at, a way out of the water, and a lobster boat's deck to walk about on.
{
  const Mo = await import('./src/motors.js'), Ma = await import('./src/marinas.js'), { holes, deep } = await import('./src/swim.js'), Bo = await import('./src/boats.js'), bad = [], { MOTORS } = Mo;
  const all = () => JSON.stringify([world.STASHES, world.CAPS, world.PLATES, world.SIGHTS, world.ROCKS, world.LOGS, world.BUILDINGS, world.TREES.length, PATHS.map(p => p.pts), Bo.launches().map(l => [l.x, l.z]), holes().map(h => [h.x, h.z])]), had = all();
  world.setFrozen(true); if (world.TIDE) world.setTide(world.TIDE); Ma.layMarinas(); expect(world.isFrozen(), 'laying the marinas thawed the ice'); world.setFrozen(false); if (world.TIDE) world.setTide(0);
  expect(all() === had, 'laying the marinas moved something');
  const seen = [], hulls = m => Ma.MOORED.filter(o => o !== m).map(o => ({ ...o, len: MOTORS[o.kind].len, beam: MOTORS[o.kind].beam }));
  expect(Ma.MARINAS.length === (Ma.PLACES[MAP_ID] ?? []).length, `${(Ma.PLACES[MAP_ID] ?? []).length} marinas asked for, ${Ma.MARINAS.length} laid`);
  for (const M of Ma.MARINAS) {
    const say = s => bad.push(`${M.n}: ${s}`); let was = null;
    for (let v = M.foot - 1.5; v < M.long - 0.3; v += 0.25) for (const u of [-0.7, 0, 0.7]) {
      const [x, z] = M.at(u, v), y = height(x, z);
      if (world.blocked(x, z) || world.walkBlocked(x, z, y)) say(`something is in the way ${v.toFixed(1)} m along`);
      if (surfaceAt(x, z) === 'water') say(`wet ${v.toFixed(1)} m along`);
      if (u === 0) { if (was !== null && Math.abs(y - was) > 0.2) say(`a step of ${(y - was).toFixed(2)} m ${v.toFixed(1)} m along`); was = y; }
    }
    // Off its end you are swimming, and there is a way back up.
    const [ex, ez] = M.at(0, M.long + 1.2); if (!deep(ex, ez)) say('its end is not over swimming water'); if (!Mo.upOnto(ex, ez, M.wy)) say('no way up onto it out of the water');
    for (const [list, r, what] of [[Bo.launches(), 5, 'a canoe'], [world.STASHES, 3, 'a stash'], [world.CAPS, 1.5, 'a cap']]) for (const q of list) { const x = q.x ?? q[0], z = q.z ?? q[1], d = [x - M.x, z - M.z], v = d[0] * Math.sin(M.h) + d[1] * Math.cos(M.h), u = d[0] * Math.cos(M.h) - d[1] * Math.sin(M.h); if (v > M.foot - 1 && v < M.long + 1 && Math.abs(u) < Ma.WIDE / 2 + r) say(`${what} is in its way`); }
  }
  for (const b of Ma.MOORED) {
    const m = Mo.newMotor(b.kind, b.x, b.z, b.heading, b.y), K = MOTORS[b.kind], say = s => bad.push(`the ${b.name ?? K.n ?? b.kind} at ${b.marina.n}: ${s}`), others = hulls(b);
    if (!Mo.fits(b.kind, b.x, b.z, b.heading, b.y, others)) { say('does not fit its berth'); continue; }
    const off = (b.x - b.marina.x) * Math.cos(b.marina.h) - (b.z - b.marina.z) * Math.sin(b.marina.h), out = b.tied ? -Math.sign(off) : 0;       // steered off the dock, as there may be another moored ahead
    let top = 0; for (let i = 0; i < 60 * 14; i++) { Mo.stepMotor(m, { throttle: i < 90 ? 0.6 : 1, steer: i < 90 ? out : i < 150 ? -out * 0.6 : 0 }, 1 / 60, { others }); top = Math.max(top, Math.hypot(m.vx, m.vz)); }
    const far = Math.hypot(m.x - b.x, m.z - b.z); if (far < 25) say(`only got ${far.toFixed(0)} m out`); if (!Number.isFinite(m.x + m.z + m.heading)) say('came to nothing');
    if (top > K.top * 1.12) say(`does ${top.toFixed(1)} m/s`);
    if (far < 60) { m.vx = m.vz = 0; }        // a small pond: it has run up to the far bank by now
    for (let i = 0; i < 60 * 12; i++) Mo.stepMotor(m, { throttle: 0, steer: 0 }, 1 / 60, { others }); if (!Mo.canLeave(m)) say(`still doing ${Math.hypot(m.vx, m.vz).toFixed(1)} m/s with the throttle shut`);
    if (!Mo.overboard(m) && !Mo.ashore(m)) say('no way off it where it stopped');
    if (b.tied && !Mo.ashore({ ...m, x: b.x, z: b.z, heading: b.heading, y: b.y })) say('you cannot step off it at its own dock');
    seen.push(`${b.kind} ${(top * 2.237).toFixed(0)} mph`);
    if (b.kind === 'lobster') {
      // From the wheel to the seats, the crew and the stern, over the deck: a flood of 10 cm steps.
      const at = { ...b }, got = new Set(), q = [[Math.round(Mo.LOBSTER.helm.u * 10), Math.round(Mo.LOBSTER.helm.v * 10)]], ok = (u, v) => { const [x, z] = Mo.outOf(at, u, v), y = b.y + Mo.SOLE; return Mo.deckTop(at, x, z, y, 0.1) !== null && !Mo.deckHit(at, x, z, y, world.BODY, world.STEP_UP); };
      if (!ok(Mo.LOBSTER.helm.u, Mo.LOBSTER.helm.v)) say('nowhere to stand at the wheel');
      while (q.length) { const [u, v] = q.pop(), k = `${u},${v}`; if (got.has(k) || !ok(u / 10, v / 10)) continue; got.add(k); q.push([u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]); }
      const near = (p, r = 0.9) => [...got].some(k => { const [u, v] = k.split(',').map(n => n / 10); return Math.hypot(u - p.u, v - p.v) < r; });
      for (const p of [...Mo.LOBSTER.seats, ...Mo.LOBSTER.crew, { u: -0.35, v: -3.6 }]) if (!near(p)) say(`cannot walk to ${p.n ?? `${p.u}, ${p.v}`} on its deck`);
      if (got.size < 250 || got.size > 2500) say(`${got.size} squares of deck to walk on`);
    }
  }
  // The same with the tide out, and you down on the water: the dock stands far over your head and is still there to climb, to step onto and to bump into.
  if (world.TIDE) {
    world.setTide(world.TIDE);
    for (const M of Ma.MARINAS) {
      const [ex, ez] = M.at(0, M.long + 1.2), wy = M.tide, say = s => bad.push(`${M.n} at low tide: ${s}`); world.feetAt(wy - 0.6);
      if (!Mo.upOnto(ex, ez, wy)) say('no way up onto it out of the water');
      for (const b of Ma.MOORED) if (b.marina === M && b.tied) { const m = { ...Mo.newMotor(b.kind, b.x, b.z, b.heading, wy) }; if (!Mo.ashore(m)) say(`you cannot step off the ${b.kind}`); if (Mo.fits(b.kind, ...M.at(0, M.long - 2), b.heading, wy)) say(`the ${b.kind} goes under it`); }
    }
    world.feetAt(null); world.setTide(0);
  }
  for (const k of new Set(Ma.MOORED.filter(b => b.kind === 'lobster').map(b => b.marina))) if (Ma.TRAPS.filter(t => t.marina === k).length < 3) bad.push(`${k.n}: fewer than three traps`);
  for (const t of Ma.TRAPS) if (!Bo.afloat(t.x, t.z) || !world.alwaysWet(t.x, t.z)) bad.push(`a trap at ${t.x.toFixed(0)}, ${t.z.toFixed(0)} is not on the water`);
  console.log(`\nBoats with engines: ${Ma.MARINAS.map(M => M.n).join(', ') || 'none here'}; ${seen.join(', ') || 'no boats'}; ${Ma.TRAPS.length} traps`);
  if (bad.length) fail.push(`the boats with engines: ${[...new Set(bad)].slice(0, 10).join('; ')}`);
}
console.log(fail.length ? `\nFAILED on ${MAPS[MAP_ID].name} (${fail.length}):\n  ` + [...new Set(fail)].slice(0, +(process.env.FAILS || 12)).join('\n  ') : `\nAll map and collision checks passed on ${MAPS[MAP_ID].name}.`);
// Run on its own, the check covers every map there is to ride: Four Winds here, then each other in a fresh process (the second story's own island too).
let failed = fail.length > 0;
if (!process.env.MAP) {
  const { spawnSync } = await import('child_process');
  if (!process.env.ALONE) for (const id of Object.keys(MAPS).filter(id => !MAPS[id].retired)) if (id !== MAP_ID) {   // ALONE: pages.yml has each map on a machine of its own
    console.log(`\n======== ${MAPS[id].name} (MAP=${id}) ========`);
    failed = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, MAP: id }, stdio: 'inherit' }).status !== 0 || failed;
  }
  {                           // the small sounds of things (foley.js), made whole
    const { PROPS, make } = await import('./src/foley.js'), bad = [];
    for (const k in PROPS) { const x = make(k, 44100, 7); if (x.some(v => !Number.isFinite(v)) || !x.some(v => Math.abs(v) > 0.9) || Math.abs(x.at(-1)) > 0.01) bad.push(`${k} is broken, silent or cut off`); }
    console.log(bad.length ? `\nFAILED, the sounds:\n  ${bad.join('\n  ')}` : `\n${Object.keys(PROPS).length} small sounds made`);
    failed ||= bad.length > 0;
  }
  {                           // the downhill longboard (board.js), which has a hill of its own and no map
    const { checkBoard } = await import('./tools/boardcheck.mjs'), bad = checkBoard();
    console.log(bad.length ? `\nFAILED, the longboard:\n  ${bad.join('\n  ')}` : '\nThe longboard rides as it is meant to (node tools/boardcheck.mjs prints its numbers)');
    failed ||= bad.length > 0;
  }
  if (!process.env.CI) {      // the notes: CLAUDE.md short, everything in docs/ findable; never a reason not to publish the game
    const { checkNotes } = await import('./tools/notes.mjs'), bad = checkNotes();
    console.log(bad.length ? `\nFAILED, the notes:\n  ${bad.join('\n  ')}` : '\nNotes in order');
    failed ||= bad.length > 0;
  }
}
process.exit(failed ? 1 : 0);
