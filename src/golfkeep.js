// What a mini golf course laid after everything else (layGolf in venues.js) has to keep clear of: [x, z, metres] for everything there is
// to find, play, ride or stop at on the map. Read once the railway, the motels and the clubs are laid. No rendering.
import * as world from './world.js';
import { COURSES, RANGE, WILD_RANGES, KENDAMA, TABLES, LOST, DEER, STATION, GOLF_SITES } from './venues.js';
import { VIEWS } from './viewpoints.js';
import { CAMPSITES } from './camp.js';
import { HUBS, WOODS } from './hangouts.js';
import { PEOPLE } from './people.js';
import { RAIL } from './railway.js';
import { launches } from './boats.js';
import { MOTELS } from './motels.js';
import { clubGround } from './clubs.js';
import { locals } from './locals.js';
import { anglers } from './fishing.js';
import { holes as swimHoles } from './swim.js';

export function golfKeep() {
  const spot = r => p => Array.isArray(p) ? [p[0], p[1], r] : [p.x, p.z, r];
  const along = (a, b, n, r) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r]);
  return [
    ...clubGround().map(([x, z, r]) => [x, z, r + 8]),
    ...COURSES.flatMap(c => c.holes.flatMap(h => along(h.tee, h.basket, 6, 14))),
    ...(RANGE ? [[...RANGE.mat, 40], [...RANGE.turn, 15]] : []), ...WILD_RANGES.map(r => [...r.mat, 35]),
    ...[KENDAMA, STATION, world.HELIPAD, world.BAR, world.STORE, world.POST, ...TABLES, ...DEER, ...HUBS, ...WOODS, ...CAMPSITES, ...PEOPLE, ...launches(), ...anglers(), ...swimHoles(), ...MOTELS, ...locals(), ...locals().flatMap(a => [a.board, ...a.leads.map(l => l.curio)]),
      ...world.SIGHTS, ...world.GLIDERS, ...world.LOOP, ...world.FAR, ...world.WORKSHOPS].filter(Boolean).map(spot(16)),
    ...[...LOST, ...world.STASHES, ...world.CAPS, ...world.PLATES, ...world.LITTER, ...world.DROP_SPOTS, ...world.WEEDS, ...world.MAILBOXES, ...world.DEADFALL].map(spot(2)),
    ...world.liftsWere().flatMap(l => [...along(l.from, l.to, 30, 7), [...l.from, 24], [...l.to, 24]]), ...world.FLOW.map(f => [f.x, f.z, 45]),
    ...world.BRIDGES.flatMap(b => [[...b.a, 8], [...b.b, 8]]), ...RAIL.lines.flatMap(l => l.pts.map(p => [p.x, p.z, 8])),
  ].filter(k => Number.isFinite(k[0]) && Number.isFinite(k[1]));
}

// And the paintball field (paintball.js), laid after the golf and the viewpoints, keeps off those, the buildings and the herds too.
export function paintKeep(herds = []) {
  const at = o => Array.isArray(o) ? o : [o.x, o.z];
  return [...golfKeep(), ...world.HUSHED, ...GOLF_SITES.map(s => [s.x, s.z, 26]), ...VIEWS.map(v => [v.x, v.z, 14]), ...herds.map(h => [...at(h).slice(0, 2), 40]),
    ...world.BUILDINGS.map(b => [b.x, b.z, Math.hypot(b.w, b.d) / 2 + 5]), ...world.PUDDLES.map(p => [p[0] ?? p.x, p[1] ?? p.z, 1]), ...(world.GARAGE ? [[world.GARAGE.x, world.GARAGE.z, 26]] : [])]
    .filter(k => Number.isFinite(k[0]) && Number.isFinite(k[1]));
}

// The bigger courses, laid after the legends (lairs) and what fills the empty stretches, keep off those as well.
export function bigKeep(herds, lairs) {
  return [...paintKeep(herds), ...lairs.map(l => [l.x, l.z, 30]), ...world.JUMPS.map(j => [j[0], j[1], 8]), ...world.SKINNIES.flatMap(s => [[...s.a, 3], [...s.b, 3]])]
    .filter(k => Number.isFinite(k[0]) && Number.isFinite(k[1]));
}
