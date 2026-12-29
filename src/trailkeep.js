// What holds the trails' lines where they are when their corners are opened (openTrails in world.js), besides what world.js knows of itself:
// [x, z, metres] for the games, camps, hangouts and people, and for what fills.js lays on the trails later at stored places. Only what stands
// when the modules have loaded: nothing here may set off a search (golfkeep.js, read at the end, does). No rendering.
import { COURSES, RANGE, WILD_RANGES, KENDAMA, TABLES, LOST, DEER, STATION, GOLF_SITES } from './venues.js';
import { CAMPSITES } from './camp.js';
import { HUBS, WOODS } from './hangouts.js';
import { PEOPLE, BAG } from './people.js';
import { FILLS } from './fills.js';
import { SPOTS } from './crossings.js';
import { BOARDWALKS } from './world.js';
import { MAP_ID } from './maps.js';

export function trailKeep() {
  const spot = r => o => Array.isArray(o) ? [o[0], o[1], r] : [o.x, o.z, r], f = FILLS[MAP_ID] ?? {};
  const line = (a, b, r) => [0, 0.25, 0.5, 0.75, 1].map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r]);
  return [
    ...BOARDWALKS.flatMap(b => b.p.flatMap((x, i) => i % 3 ? [] : [[x, b.p[i + 1], 5]])),
    ...COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 6], [...h.basket, 6]])),
    ...[RANGE, ...WILD_RANGES].filter(Boolean).flatMap(R => [[...R.mat, 6], ...R.cans.flatMap(c => line(R.mat, [c[0], c[2]], 4))]), ...(RANGE ? [[...RANGE.turn, 10]] : []),
    ...[KENDAMA, STATION, ...TABLES, ...HUBS, ...WOODS].filter(Boolean).map(spot(8)), ...CAMPSITES.map(spot(11)), ...PEOPLE.map(spot(5)), ...[...LOST, ...DEER, BAG].filter(Boolean).map(spot(2)), ...GOLF_SITES.map(spot(24)),
    ...(SPOTS[MAP_ID] ?? []).flatMap(c => [[...c.a, 5], [...c.b, 5], ...(c.to ?? []).filter(Boolean).map(t => [t[0], t[1], 5])]),   // where the bridges over the gaps come out on the trails
    ...(f.jumps ?? []).map(j => [j[0], j[1], j[3] / 2 + 4]), ...(f.berms ?? []).flatMap(([, , ...p]) => p.filter((_, i) => i % 2 === 0).map((x, i) => [x, p[2 * i + 1], 5])),
    ...(f.skinnies ?? []).flatMap(s => line(s.a, s.b, 5)), ...(f.sights ?? []).map(spot(5)), ...(f.sprints ?? []).map(s => [...s.at, 6]),
  ].filter(k => Number.isFinite(k[0]) && Number.isFinite(k[1]));
}
