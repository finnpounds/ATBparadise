// Where Wren left cups that only the paraglider and the kayak reach (src/farcups.js): prints an island's line for its table. MAP=highland node tools/cups.mjs
// A kite hangs where a wing opened at a named high place goes by, hands off in still air, 12 to 26 seconds out; a float sits as far from any bank as its water has.
import * as world from '../src/world.js';
import { MAP_ID } from '../src/maps.js';
import { layUndergrowth } from '../src/flora.js';
import { rangeGround } from '../src/venues.js'; import '../src/hangouts.js'; import '../src/people.js'; import { trailKeep } from '../src/trailkeep.js'; import { trailStill } from '../src/trailstill.js';
import { CAMPSITES } from '../src/camp.js';
layUndergrowth(); world.clearLiftLines(); world.layLateTrails(); world.openTrails(trailKeep(), trailStill()); world.benchTrails(rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); world.layFootbridges();
const { PARA, FLIES, createGlide, stepGlide, tryPara, paraKick } = await import('../src/flight.js'), { bankNear } = await import('../src/fishing.js'), { afloat } = await import('../src/boats.js'), { height, HALF } = world;
const say = (...a) => console.log(...a), r1 = v => Math.round(v * 10) / 10;
const high = [...world.LIFTS.map(l => ({ n: l.name, x: l.to[0], z: l.to[1] })), ...world.SUMMITS.map(s => ({ n: s.n ?? s.name, x: s.x, z: s.z })), ...world.SIGHTS.map(s => ({ n: s.n, x: s.x, z: s.z }))].filter(q => q.x != null);
const kites = [];
for (const q of high) for (let k = 0; k < 16; k++) {
  const a = k * Math.PI / 8, x = q.x + Math.sin(a) * 14, z = q.z + Math.cos(a) * 14;
  if (world.blocked(x, z) || ['water', 'ice'].includes(world.surfaceAt(x, z)) || Math.abs(x) > HALF - 60 || Math.abs(z) > HALF - 60) continue;
  const y = height(x, z), up = paraKick([0, 0], a); if (tryPara(x, z, y, a, [0, 0], height, { up, half: HALF }).t < FLIES) continue;
  const g = Object.assign(createGlide(x, z, y, a, PARA), { v: PARA.best, vy: up }); let best = null;
  while (!g.landed && g.t < 26) { stepGlide(g, 1 / 30, {}, [0, 0], height, HALF); const agl = g.y - height(g.x, g.z); if (g.t > 12 && Math.abs(g.x) < HALF - 80 && Math.abs(g.z) < HALF - 80 && agl > 14 && (!best || agl > best.agl)) best = { agl, x: g.x, y: g.y, z: g.z, t: g.t }; }
  if (best) kites.push({ ...best, q, a, from: [x, z], score: Math.min(best.agl, 45) - Math.max(0, best.agl - 60) });
}
kites.sort((a, b) => b.score - a.score);
const two = []; for (const k of kites) if (two.length < 2 && !two.some(o => Math.hypot(o.x - k.x, o.z - k.z) < 350 || o.q.n === k.q.n)) two.push(k);
const S = 12, wet = new Map(), at = (i, j) => { const key = i * 10000 + j; if (!wet.has(key)) wet.set(key, afloat(i * S, j * S)); return wet.get(key); }, N = Math.floor((HALF - 30) / S), floats = [];
for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) if (at(i, j)) {
  let far = 0; ring: for (let r = 1; r < 9; r++) { for (let k = 0; k < 8 * r; k++) { const t = k / (8 * r) * 6.2832; if (!at(i + Math.round(Math.sin(t) * r), j + Math.round(Math.cos(t) * r))) break ring; } far = r * S; }
  if (far) floats.push({ x: i * S, z: j * S, far });
}
const road = f => world.nearestPath(f.x, f.z)[0];
for (const f of floats) { f.path = road(f); f.score = Math.min(f.far, 60) - Math.max(0, f.path - 70) * 0.6; }
floats.sort((a, b) => b.score - a.score);
const rafts = []; for (const f of floats) if (rafts.length < 2 && f.path < 170 && !rafts.some(o => Math.hypot(o.x - f.x, o.z - f.z) < 400)) rafts.push(f);
say(`// ${two.map(k => `${k.q.n} ${Math.round(k.t)} s, ${Math.round(k.agl)} m up`).join('; ')}; ${rafts.map(f => `${f.far} m of water, ${Math.round(f.path)} m from a path`).join('; ')}`);
say(`  ${MAP_ID}: { kites: ${JSON.stringify(two.map(k => [r1(k.x), r1(k.y), r1(k.z), k.q.n, r1(k.from[0]), r1(k.from[1]), Math.round(k.a * 1000) / 1000]))}, floats: ${JSON.stringify(rafts.map(f => [f.x, f.z]))} },`);
