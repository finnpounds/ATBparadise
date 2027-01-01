// What makes each camp on the story's six islands a place of its own (Finn, 2026-12-28: "details and hobbies and all that ... there are so many hobbies and that could add real richness to the game"). The
// search in camp.js picks good ground, by water or high up, and stays: a camp is meant to be a ride away. But every one was the same ring of stones and two logs. Each has a name now, and one thing somebody built
// there: a lean-to, a bench swing, stone chairs, a boat turned over for a roof, a canvas tent with a stove, a long table. All but the boat can be sat in or at. No drawing here: campMesh.js draws it.
import { MAP_ID } from './maps.js';
import { CAMPSITES, tentSpot } from './camp.js';
import { HUBS } from './hangouts.js';
import { HIKES } from './hikes.js';
import { SHORT, SPURS } from './ways.js';
import { HERE, SOLID, boxesOf, FENCES } from './lastchair.js';

const HAS = {                                                               // by the camp's name (camp.js NAMED)
  'Heron Camp': 'leanto', 'Starling Camp': 'swing', 'Tarn Camp': 'boat', 'Maple Lake Camp': 'leanto', 'Upper Lake Camp': 'swing', 'Three Cross Camp': 'thrones', 'Off Center Camp': 'wall', 'Ramp Camp': 'swing',
  'Big Lake Camp': 'leanto', 'Palisades Camp': 'boat', 'Barn Burner Camp': 'table', 'Wild Branch Camp': 'wall', 'Cloud Camp': 'thrones', 'Seeblick Camp': 'thrones', 'Riverwalk Camp': 'leanto', 'Bald Knob Camp': 'wall', 'Larch Camp': 'swing',
  'Kettle Tarn Camp': 'boat', 'Peepers Camp': 'leanto', 'Kite Hill Camp': 'thrones',
};
// [half width, half depth, where it looks: 'fire' or 'view', seats [u, v, height]]
export const KIND = {
  leanto: [1.75, 1.2, 'fire', [[-0.7, 0.75, 0.42], [0.7, 0.75, 0.42]]], wall: [1.3, 1.6, 'fire', []], boat: [1.1, 1.9, 'fire', []], table: [1.1, 0.9, 'fire', [[-0.5, -0.72, 0.42], [0.5, -0.72, 0.42]]],
  swing: [1.25, 0.6, 'view', [[-0.3, 0.05, 0.46], [0.3, 0.05, 0.46]]], thrones: [1.5, 0.6, 'view', [[-0.75, 0.05, 0.4], [0.75, 0.05, 0.4]]],
};
export const CAMPS = { list: [] };

// Called once, after everything that is laid (main.js, check.mjs); no dice. told: a told story keeps the bare ring.
export function layCamps(world, told = false) {
  if (told || CAMPS.list.length) return CAMPS;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false);
  // The footpaths, a point every half metre: some come right up to a camp, and nothing stands on one.
  const trod = [...HIKES, ...SHORT, ...SPURS].flatMap(h => h.pts.slice(1).flatMap((q, i) => { const p = h.pts[i], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 2); return CAMPSITES.some(C => Math.hypot(C.x - q[0], C.z - q[1]) < 40) ? Array.from({ length: n + 1 }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]) : []; }));
  // Last Chair is laid after this (main.js), and Tarn Camp is right beside it.
  const town = HERE ? [...Object.keys(SOLID).flatMap(boxesOf).map(b => [b.x, b.z, Math.hypot(b.hw, b.hd) + 0.4]), ...FENCES.flatMap(([a, b, x, z]) => [[a, b, 0.6], [(a + x) / 2, (b + z) / 2, 0.6], [x, z, 0.6]])] : [];
  CAMPSITES.forEach((C, i) => {
    const k = HAS[C.name]; if (!k) return;
    const [hw, hd, looks, sit] = KIND[k], r = Math.hypot(hw, hd), H = HUBS.find(h => h.id === `camp${i}`), tent = tentSpot(C), pick = [];
    // Round the ring, clear of the logs, the woodpile, the tent's place, where people stand and their bikes: the levelest, a short step from the fire. What looks at the view goes toward it, what faces the fire behind or beside.
    for (const out of [4.4, 5.2, 6, 7, 8]) for (let q = 0; q < 24; q++) {
      const t = q * Math.PI / 12, off = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))), x = C.x + Math.sin(C.facing + t) * (out + (looks === 'fire' ? hd - 0.9 : 0)), z = C.z + Math.cos(C.facing + t) * (out + (looks === 'fire' ? hd - 0.9 : 0));
      const a = looks === 'fire' ? Math.atan2(C.x - x, C.z - z) : C.facing, s = Math.sin(a), c = Math.cos(a), spots = [-1, 0, 1].flatMap(u => [-1, 0, 1].map(v => [x + c * u * hw + s * v * hd, z - s * u * hw + c * v * hd])), ys = spots.map(p => bare(...p)), fall = Math.max(...ys) - Math.min(...ys);
      const [d, p] = world.nearestPath(x, z), at2 = (u, v) => [x + c * u + s * v, z - s * u + c * v];
      if (fall > 0.75 || d < p.half + r + 0.6 || spots.some(p => world.surfaceAt(...p) === 'water' || world.surfaceAt(...p) === 'ice') || Math.hypot(tent[0] - x, tent[1] - z) < r + 1.5) continue;
      if ([...world.SIGHTS.map(o => [o.x, o.z, (o.r ?? 2) + 0.4]), ...world.DROP_SPOTS.map(o => Array.isArray(o) ? [...o, 1.3] : [o.x, o.z, 1.3]), ...world.STASHES.map(o => [o.x, o.z, 1.6])].some(([X, Z, R]) => Math.hypot(X - x, Z - z) < R + r * 0.8)) continue;
      if (town.some(([X, Z, R]) => Math.hypot(X - x, Z - z) < R + r)) continue;
      if (trod.some(([X, Z]) => Math.hypot(X - x, Z - z) < r + 0.5)) continue;
      if (H?.bikes?.filter(b => Math.hypot(b[0] - x, b[1] - z) < r + 0.7).length > 2) continue;
      if ([...spots, at2(0, hd + 0.7), at2(-hw - 0.6, 0), at2(hw + 0.6, 0), at2(0, -hd - 0.6)].some(p => world.blocked(...p, 0) && !world.TREES.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 1.6))) continue;      // a house, a fence, a rock
      const trees = world.TREES.reduce((n, t) => Math.abs(t[0] - x) < r + 0.5 && Math.hypot(t[0] - x, t[1] - z) < r + 0.5 ? n + 1 : n, 0); if (trees > 1) continue;                                                          // (one tree may go for it, not a stand of them)
      pick.push({ x, z, a, y: Math.max(...ys), foot: Math.min(...ys), score: fall * 2 + trees * 1.5 + (out - 4.4) * 0.25 + (looks === 'view' ? off * 0.5 : Math.abs(off - 2.1) * 0.35) });
    }
    const P = pick.sort((p, q) => p.score - q.score)[0]; if (!P) return;
    const s = Math.sin(P.a), c = Math.cos(P.a), at = (u, v) => [P.x + c * u + s * v, P.z - s * u + c * v];
    world.clearLanes([[...at(-hw * 0.5, 0), ...at(hw * 0.5, 0), hd + 0.5], ...(looks === 'view' ? [[...at(0, 1), ...at(0, 5), 1.2]] : [])]);
    if (H) H.bikes = H.bikes.filter(b => Math.hypot(b[0] - P.x, b[1] - P.z) > r + 0.7);
    if (k === 'swing') for (const u of [-1.2, 1.2]) world.addSolid(...at(u, 0), s, c, 0.1, 0.5); else if (k === 'leanto') { world.addSolid(...at(0, -0.35), s, c, hw, hd - 0.35); } else if (k === 'thrones') for (const u of [-0.75, 0.75]) world.addSolid(...at(u, -0.25), s, c, 0.42, 0.3); else world.addSolid(P.x, P.z, s, c, hw - 0.1, hd - 0.1);
    CAMPS.list.push({ ...P, k, at, camp: C, n: C.name, seats: sit.map(([u, v, h]) => { const [x, z] = at(u, v); return { x, z, a: P.a, y: P.y + h, n: C.name }; }) });
  });
  world.feetAt(was);
  return CAMPS;
}
