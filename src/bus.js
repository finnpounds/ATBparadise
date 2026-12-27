// The Thursday bus (Finn, 2026-12-27, of Loch Ring: "The map is kind of hard to traverse, but cool"): from any of its stops to any other, bike and all. Where
// the stops are, how it drives in and out, and its words; no rendering (busMesh.js draws it and rides it). The stops are found on the finished map and
// nothing else is told of them, so nothing placed moves. In a story game it runs once the island's bus has found its stop again (lochring.js, `bus`).
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { fixed, CHAPTER } from './repairs.js';

// Each stop by a road, near (x, z). `at` is what it is by, for the card.
const ROUTES = {
  highland: { name: 'Thursday bus', order: 'bus', stops: [
    { name: 'Kilbrae', x: -470, z: 56, at: 'The shops, the ferry, and the Cask Line just up the road' },
    { name: 'Ardmore', x: -608, z: 430, at: 'The beach, the broch and the standing stones' },
    { name: 'the Bus Shelter', x: -449, z: 705, at: 'The coast road, and the shelter it was looking for' },
    { name: 'Balnain', x: 40, z: 590, at: 'The south shore, and the way up into the corrie' },
    { name: 'Loch Tarsuinn', x: 180, z: -80, at: 'Halfway up the glen, a short ride from the Red Hill Railway' },
    { name: 'Achadh', x: -110, z: -412, at: 'The moor road and the peat' },
    { name: 'Fergie’s', x: 45, z: -419, at: 'The Tractor Tow goes from here' },
    { name: 'Camus', x: 770, z: -172, at: 'The far end of the glen: the Creel Chair goes from here' },
  ] },
};
const ROUTE = ROUTES[MAP_ID];
export const NAME = ROUTE?.name;
export const runs = s => !!ROUTE && (!CHAPTER || !s.work || fixed(s, ROUTE.order));

// A road's points with how far along it each is, and the place `s` metres along, `off` to the left of the way it runs.
const measured = path => { const P = path.pts, S = [0]; for (let i = 2; i < P.length; i += 2) S.push(S.at(-1) + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1])); return { path, P, S, len: S.at(-1) }; };
function onRoad({ P, S, len }, s, off = 0) {
  s = Math.max(0, Math.min(len, s));
  let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++;
  const t = (s - S[i]) / (S[i + 1] - S[i] || 1), dx = P[2 * i + 2] - P[2 * i], dz = P[2 * i + 3] - P[2 * i + 1], d = Math.hypot(dx, dz) || 1;
  return { x: P[2 * i] + dx * t + dz / d * off, z: P[2 * i + 1] + dz * t - dx / d * off, heading: Math.atan2(dx, dz) };
}
let found = null;
// The stops as they stand: { name, at, road, s (metres along it), way (1 or -1: which way the bus is going when its door is on the stop's side), x, z (the sign),
// wait: [x, z] (where you stand) }.
export function stops() {
  if (found || !ROUTE) return found ??= [];
  const roads = world.PATHS.filter(p => (p.surface === 'road' || p.surface === 'gravel') && p.half >= 1.9).map(measured).filter(r => r.len > 120);
  const clear = (x, z, r) => world.nearestPath(x, z)[0] > r && world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z) && !world.BUILDINGS.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.w, b.d) / 2 + 1.5)
    && !world.TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.2) && !world.STASHES.some(o => Math.hypot(o.x - x, o.z - z) < 3) && !world.SIGHTS.some(o => Math.hypot(o.x - x, o.z - z) < 4);
  return found = ROUTE.stops.map(q => {
    const near = roads.map(r => { let s = 0, d = Infinity; for (let m = 0; m <= r.len; m += 4) { const p = onRoad(r, m), e = Math.hypot(p.x - q.x, p.z - q.z); if (e < d) { d = e; s = m; } } return { r, s, d }; }).sort((a, b) => a.d - b.d)[0];
    const room = m => Math.min(m, near.r.len - m) > 24;
    for (let k = 0; k < 80; k++) for (const way of [1, -1]) {
      const s = near.s + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2, off = way * (near.r.path.half + 1.1), p = onRoad(near.r, s, off);
      if (!room(s) || !clear(p.x, p.z, near.r.path.half + 0.9)) continue;
      const [x, z] = [p.x, p.z], w = onRoad(near.r, s + way * 1.6, way * (near.r.path.half + 0.7));
      return { ...q, road: near.r, s, way, x, z, heading: p.heading + (way > 0 ? 0 : Math.PI), wait: [w.x, w.z] };
    }
    return null;
  }).filter(Boolean);
}
// Where the bus is, `m` metres short of a stop (or past it, below 0): on the left of the road, as they drive there.
export function busAt(stop, m) {
  const { road, s, way } = stop, side = way * Math.max(0, road.path.half - 1.2), at = s - way * (m + 2.6), p = onRoad(road, at, side);
  const a = onRoad(road, at - 2, side), b = onRoad(road, at + 2, side), up = way * (world.height(b.x, b.z) - world.height(a.x, a.z)), heading = Math.atan2((b.x - a.x) * way, (b.z - a.z) * way);
  return { x: p.x, z: p.z, y: (world.height(a.x, a.z) + world.height(b.x, b.z)) / 2, heading, pitch: -Math.atan2(up, Math.hypot(b.x - a.x, b.z - a.z) || 4) };
}
// How far it can drive in to a stop, and on from it, before its road ends.
export const runIn = q => Math.min(60, (q.way > 0 ? q.s : q.road.len - q.s) - 6), runOut = q => Math.min(60, (q.way > 0 ? q.road.len - q.s : q.s) - 6);
export const stopAt = (s, x, z, d = 6) => runs(s) ? stops().find(q => Math.hypot(q.x - x, q.z - z) < d || Math.hypot(q.wait[0] - x, q.wait[1] - z) < d) ?? null : null;

// On the way (all Claude's words).
export const SAYS = [
  'You nod off at the second passing place.',
  'The driver stops to talk to a sheep. It is a short talk.',
  'There is one other passenger. It is a parcel.',
  'The driver waves at everybody. Nobody is there.',
  'It is not Thursday. Nobody brings it up.',
  'Twice, the bus reverses for a tractor. Once, for a duck.',
];
