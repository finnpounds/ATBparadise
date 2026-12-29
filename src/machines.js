// The machines of Wrenchberg: what can be stopped and set going again (Finn, 2026-12-22: "fixing lifts over verticality is really
// fun"; "Windmills would be an amazing addition"; "you only have to do the climb once"). The rules and the places, nothing drawn
// (machineMesh.js draws the boxes, hubs and lamps you work at; main.js, activities.js and townMesh.js stop what is stopped).
//
// MACHINES: { id, kind: 'lift' | 'mill' | 'station' | 'clock' | 'brewery' | 'ironworks' | 'farm' | 'lighthouse', name, x, z, spots }.
// A spot is { x, z, yaw, at: [x, z] }: the thing itself, the way it faces, and where you stand to work on it, which is always dry,
// clear of anything solid and off the trail. What each kind has:
//   lift       breaker (the box by the bottom hut), gear (the drive wheel), tower (a post up the line), top (the far wheel), after
//   mill       gear (at its door), vane (round the back), after
//   the rest   door, one or two parts of its own, after
// `after` is a level place to gather, for whoever turns up once the thing runs.
//
// Everything runs unless someone says not. The story does (repairs.js): it calls ask(id => is it mended) once, and what is asked
// here follows from then on by itself. Out of the story, and on every other island, nothing is ever stopped.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { METRO } from './metro.js';

export const MACHINES = [];
export const PLACES = {};      // orders, hardware: spots as above that belong to no machine
let mended = () => true;
export function ask(f) { mended = f ?? (() => true); }
export const works = id => mended(id) !== false;
export const machine = id => MACHINES.find(m => m.id === id) ?? null;
const slug = name => name.toLowerCase().replace(/^the /, '').replace(/[^a-z]+/g, '-');
export const liftId = l => slug(l.name);
export const millId = s => slug(s.n);
// The first eight lifts are the ones the story stops and mends (repairs.js); those that came with the lakes (2026-12-29) always run, and have no box to open.
export const told = l => world.LIFTS.indexOf(l) < 8;
export const liftWorks = l => MAP_ID !== 'wheelhouse' || !told(l) || works(liftId(l));
export const millWorks = s => MAP_ID !== 'wheelhouse' || works(millId(s));

const taken = [];          // [x, z, r] of the spots there are, so no two share a place
const free = (x, z, r, off) => {
  const y = world.height(x, z), [d, p] = world.nearestPath(x, z);
  if (d < p.half + off || taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)) return false;
  for (let i = 0; i <= 8; i++) {
    const a = i * Math.PI / 4, q = i ? r : 0, px = x + q * Math.cos(a), pz = z + q * Math.sin(a);
    if (world.surfaceAt(px, pz) === 'water' || world.walkBlocked(px, pz, world.height(px, pz)) || Math.abs(world.height(px, pz) - y) > 0.18 * r + 0.25) return false;
  }
  return true;
};
// The nearest free place to (x, z), r metres clear all round and `off` past the edge of any trail.
export function place(x, z, r = 1.5, off = 0.3, reach = 30) {
  for (let q = 0; q <= reach; q += 0.75) for (let i = 0, n = Math.max(1, Math.round(q * 3)); i < n; i++) {
    const a = i / n * Math.PI * 2, px = x + q * Math.cos(a), pz = z + q * Math.sin(a);
    if (free(px, pz, r, off)) { taken.push([px, pz, r]); return [px, pz]; }
  }
  return null;
}
// Something to work at that stands free, wanted by (x, z): you stand at the free place, it is a metre on toward (x, z).
function stood(x, z, off, reach) {
  const at = place(x, z, 1.5, off, reach);
  if (!at) return null;
  const yaw = Math.hypot(x - at[0], z - at[1]) < 0.3 ? 0 : Math.atan2(x - at[0], z - at[1]);
  return { x: at[0] + Math.sin(yaw) * 0.95, z: at[1] + Math.cos(yaw) * 0.95, yaw: yaw + Math.PI, at };
}
// Something that is part of what is already there (a wheel, a post, a door): stand by it, facing it.
function by(x, z, off = 0, reach = 14) {
  const at = place(x, z, 0.9, off, reach);
  return at && { x, z, yaw: Math.atan2(at[0] - x, at[1] - z), at };
}
const after = (x, z) => { const at = place(x, z, 3, 0.5, 45); return at && { x: at[0], z: at[1], yaw: Math.atan2(x - at[0], z - at[1]), at }; };
// The middle of a building's front, the side toward the nearest trail (as townMesh.js), `out` metres off the wall, `along` it.
export function front(b, out, along = 0) {
  const [alongX, s] = world.facing(b);
  return alongX ? [b.x + along, b.z + s * (b.d / 2 + out)] : [b.x + s * (b.w / 2 + out), b.z + along];
}
const signed = name => world.BUILDINGS.find(b => b.front?.sign === name);

// Called once the ground is finished and everything else stands (main.js, check.mjs): no dice, and nothing moves for it.
export function layMachines() {
  MACHINES.length = taken.length = 0;
  if (MAP_ID !== 'wheelhouse') return MACHINES;
  const add = (kind, id, name, x, z, spots) => MACHINES.push({ id, kind, name, x, z, spots });
  for (const l of world.LIFTS.filter(told)) {
    const [a, b] = [l.stops[0], l.stops.at(-1)], side = v => [l.uz * v, -l.ux * v];
    const posts = l.towers.filter(t => !t.station), post = posts[Math.min(posts.length - 1, 1)];
    const [hx, hz] = side(a.hut?.[1] ?? 6), [ox, oz] = side((a.hut?.[1] ?? 6) + 4);
    add('lift', liftId(l), l.name, a.x, a.z, {
      breaker: stood(a.x + ox + l.ux * (a.hut?.[0] ?? 0), a.z + oz + l.uz * (a.hut?.[0] ?? 0), 0.3, 25), gear: by(a.x - l.ux * 3 - hx * 0.2, a.z - l.uz * 3 - hz * 0.2),
      tower: post && by(post.x, post.z), top: by(b.x + l.ux * 3, b.z + l.uz * 3), after: after(b.x + l.ux * 16, b.z + l.uz * 16),
    });
  }
  for (const s of world.SIGHTS.filter(s => (s.k) === 'mill')) {
    const a = s.a ?? 0, fx = Math.sin(a), fz = Math.cos(a);
    add('mill', millId(s), s.n, s.x, s.z, { gear: by(s.x + fx * 3, s.z + fz * 3), vane: by(s.x - fx * 3, s.z - fz * 3), after: after(s.x + fx * 11, s.z + fz * 11) });
  }
  for (const s of METRO.stations) add('station', s.id, s.name, s.x, s.z, { door: by(...s.door), breaker: stood(s.x + 6, s.z + 3, 0.3, 25), after: after(s.x + 9, s.z + 6) });
  const [clock, brew, iron, farm] = [world.BUILDINGS.find(b => b.front?.clock), signed('Drop Bar Brewing'), signed('Wrenchberg Ironworks'), signed('High Gear Farm')];
  const light = world.SIGHTS.find(s => (s.k) === 'lighthouse');
  const house = (kind, id, name, b, parts) => b && add(kind, id, name, b.x, b.z, { door: by(...front(b, 0.4), 0), ...Object.fromEntries(Object.entries(parts).map(([k, [out, along]]) => [k, stood(...front(b, out, along), 0.3, 25)])), after: after(...front(b, 9, -4)) });
  house('clock', 'town-clock', 'The town clock', clock, { gear: [2, 3] });
  house('brewery', 'brewery', 'Drop Bar Brewing', brew, { chain: [2.5, 8], pump: [2.5, -9] });
  house('ironworks', 'ironworks', 'Wrenchberg Ironworks', iron, { bellows: [2.5, 7], hammer: [2.5, -7] });
  house('farm', 'weed-farm', 'High Gear Farm', farm, { pump: [3, 8] });
  if (light) add('lighthouse', 'lighthouse', light.n, light.x, light.z, { door: by(light.x, light.z), lamp: stood(light.x - 6, light.z + 3, 0.3, 25), after: after(light.x - 12, light.z) });
  // The work's own places in town, which never break: the wall by your garage where the orders hang, and the hardware store's door.
  const G = world.GARAGE, shop = signed('Loose Screw Depot');
  if (G) PLACES.orders = stood(G.x + 6, G.z + 3, 0.3, 25);
  if (shop) PLACES.hardware = by(...front(shop, 0.4));
  return MACHINES;
}
