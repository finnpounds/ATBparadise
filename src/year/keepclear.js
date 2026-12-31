// Where nobody out on a round of their own (routines.js) stops in Story mode: every spot its chapters and side jobs use (places.js, sidelist.js), so that nobody is stood in the way of
// somebody the story puts there, or of what you have come to do. [x, z, metres]. No browser in here: check.mjs looks that they keep to it.
import { YEAR_PLACES } from './places.js';
import * as list from './sidelist.js';

const ROOM = 5, LINE = 4, FALL = 15;       // (a heap is ridden into and fallen in)
export function keepClear(map) {
  const out = [], pair = p => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number', add = (x, z, r = ROOM) => out.push([x, z, r]);
  const way = pts => pts.forEach(([x, z], i) => { const [X, Z] = pts[i + 1] ?? [x, z], n = Math.ceil(Math.hypot(X - x, Z - z) / 4) || 1; for (let k = 0; k < n; k++) add(x + (X - x) * k / n, z + (Z - z) * k / n, LINE); });
  const look = (v, key, room) => {
    if (key === 'step' || key === 'drift') return;                                             // (the cones': how far apart, not where)
    if (pair(v)) add(v[0], v[1], key === 'heap' ? FALL : room);
    else if (Array.isArray(v)) { if (key === 'route') way(v); else for (const q of v) look(q, key, room); }
    else if (v && typeof v === 'object') { if (typeof v.x === 'number' && typeof v.z === 'number') add(v.x, v.z, v.r ?? room); for (const [k, q] of Object.entries(v)) look(q, k, v.r ?? room); }
  };
  look(YEAR_PLACES[map]); look(list.SIDES[map]); look(list.KEEPERS?.[map]); look(list.DRILLS?.[map]);
  return out;
}
