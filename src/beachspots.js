// A swimming beach on each of the story's six islands (Finn, 2026-12-28: "details and hobbies and all that ... there are so many hobbies and that could add real richness to the game"). The rope swings and the
// canoes were looked for on their own, each at the best bank there is, and most ended up side by side on the same water with nothing else there. One of those a map is a place to spend the afternoon now: a dock to
// walk out on and step off, a changing hut, chairs and towels, a line to dry them on, and people. The swing and the canoe stay where they were. No drawing here: beachMesh.js draws it.
// near: the swing it is at (swim.js finds them). dock: how far along the bank from the rope (m, + to your left as you look out; at least 8, for that is where the swing comes down).
import { MAP_ID } from './maps.js';
import { holes } from './swim.js';
import { launches } from './boats.js';
import { HUBS } from './hangouts.js';

const BEACHES = {
  tutorial: { title: 'Heron Pond Beach', near: [-87, -234], dock: -11, hut: 0xd9603f },
  wheelhouse: { title: 'The Swimming Hole', near: [-354, 346], dock: -10, hut: 0x3f7fb0 },
  highflange: { title: 'Tension Pond Beach', near: [-352, 293], dock: 10, hut: 0xe0a526 },
  bridges: { title: 'Mirror Lake Beach', near: [-377, -248], dock: 11, hut: 0x3f8f5a },
  fourwinds: { title: 'Spiegelsee Lido', near: [-377, -1057], dock: 10, hut: 0xb5382e },
  homespoke: { title: 'Long Look Beach', near: [324, 291], dock: 11, hut: 0x1f8a70 },
};
export const BEACH = { spot: null };
export const DOCK = { half: 1.05, long: 8.5, head: 2.3, deep: 2.6, up: 0.5 };   // m: half its width, how far out it goes, half its head and how deep that is, how high over the water

// Called once, after everything that is laid (main.js, check.mjs); no dice. told: a told story keeps the bare bank.
export function layBeach(world, told = false) {
  const B = BEACHES[MAP_ID]; if (!B || told || BEACH.spot) return BEACH;
  const h = holes().find(o => Math.hypot(o.x - B.near[0], o.z - B.near[1]) < 6); if (!h) return BEACH;
  const was = world.feetAt(null), s = Math.sin(h.yaw), c = Math.cos(h.yaw), bare = (x, z) => world.height(x, z, false), wet = (x, z) => ['water', 'ice'].includes(world.surfaceAt(x, z));
  const at = (u, v) => [h.x + s * v + c * u, h.z + c * v - s * u], edge = u => { let v = 14; while (v > -14 && wet(...at(u, v))) v -= 0.25; return v; };   // u along the bank, v out over the water; the last dry ground there
  const deck = h.wy + DOCK.up, bank = edge(B.dock);
  let from = bank + 0.5; while (from > bank - 5 && bare(...at(B.dock, from)) < deck - 0.12) from -= 0.25;                                      // the dock starts where the bank is as high as it is
  const mid = v => at(B.dock, v), out = bank + DOCK.long, end = out + DOCK.deep / 2;
  const floor = (v0, v1, half, k = 'dock') => { const [x, z] = mid((v0 + v1) / 2); return { k, x, z, s, c, hw: half, hd: (v1 - v0) / 2, y: deck, fall: 0, marina: true }; };
  // What stands on the bank goes in the first place there is room for it, near the dock first.
  const taken = [[h.x, h.z, 2.6], [...h.trunk, 1.6], ...launches().flatMap(l => [[l.x, l.z, 2.4], [...l.canoe, 2.8]]), ...world.SIGHTS.map(o => [o.x, o.z, (o.r ?? 2) + 0.5]), ...world.DROP_SPOTS.map(q => Array.isArray(q) ? [q[0], q[1], 1.5] : [q.x, q.z, 1.5]), ...world.STASHES.map(o => [o.x, o.z, 2])];
  const side = Math.sign(B.dock), place = (r, us, back, level = 0.5) => {
    for (const b of back) for (const u of us) {
      const du = B.dock + side * u, v = edge(du) - b, [x, z] = at(du, v), ring = [...Array(8).keys()].map(k => [x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r]), ys = [[x, z], ...ring].map(q => bare(...q)), [d, p] = world.nearestPath(x, z);
      if (d < p.half + r + 0.4 || Math.abs(du - B.dock) < DOCK.half + r + 0.2 || Math.max(...ys) - Math.min(...ys) > level || ring.some(q => wet(...q)) || world.blocked(x, z, 0) || ring.some(q => world.blocked(...q, 0) && !world.TREES.some(t => Math.hypot(t[0] - q[0], t[1] - q[1]) < 1.6)) || taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r) || world.BUILDINGS.some(q => Math.hypot(q.x - x, q.z - z) < Math.hypot(q.w, q.d) / 2 + r)) continue;
      taken.push([x, z, r]); return { x, z, a: h.yaw, y: bare(x, z), foot: Math.min(...ys), top: Math.max(...ys) };
    }
    return null;
  };
  const near = [2.4, -2.4, 3.4, -3.4, 4.6, -4.6, 5.8, 7, 8.2, 9.4, 11, 12.6, 14], things = [];
  const put = (k, r, us, back, level, more) => { const p = place(r, us, back, level); if (p) things.push({ k, ...p, ...more }); return p; };
  put('sign', 0.5, [-1.8, 1.8, -2.4, 2.4], [Math.max(0.6, bank - from + 0.6), 2, 3, 4], 0.9);
  const hut = put('hut', 1.3, near, [5.5, 6.5, 7.5, 4.5, 8.5], 0.8);
  put('chairs', 1.25, near, [2.6, 3.2, 4], 0.6); put('line', 1.5, [6.4, 7.6, -7, 8.8, 5.2, 10, 4.2, 12, 14], [4.5, 5.5, 3.6, 6.5, 2.8], 0.9);
  for (let i = 0; i < 3; i++) put('towel', 0.95, near, [2, 2.6, 3.4, 4.2], 0.55, { n: i });
  world.setFloors([floor(from, out, DOCK.half), floor(out, out + DOCK.deep, DOCK.head)]);      // (once all that has looked for where the water starts)
  world.clearLanes([[...mid(from - 1.5), ...mid(bank), DOCK.half + 0.4], ...things.map(t => [t.x, t.z, t.x, t.z, t.k === 'sign' ? 1.1 : t.k === 'towel' ? 1.5 : 2.3])]);
  if (hut) world.addSolid(hut.x, hut.z, s, c, 0.95, 0.95);
  for (const t of things) if (t.k === 'chairs') world.addSolid(t.x, t.z, s, c, 1, 0.42, 0.9); else if (t.k === 'line') for (const u of [-1.4, 1.4]) world.addSolid(t.x + c * u, t.z - s * u, s, c, 0.06, 0.06);
  // Who comes, by day and in the warm (hangouts.js `wanted`): two out on the dock's head, the rest among the chairs and towels.
  const by = things.filter(t => t.k === 'towel' || t.k === 'chairs'), stands = [[...at(B.dock - 1.1, end), h.yaw + 0.9, mid(from)], [...at(B.dock + 1.1, end + 0.4), h.yaw - 0.5, mid(from)], ...by.map((t, i) => { const v = t.k === 'chairs' ? 1.1 : 1.3; return [t.x + s * v * (i % 2 ? 1 : -1), t.z + c * v * (i % 2 ? 1 : -1), h.yaw + (i % 2 ? Math.PI : 0) + 0.4 - i * 0.3]; })].filter(([x, z], i) => i < 2 || !wet(x, z) && !world.blocked(x, z, 0));
  const bikes = []; for (const b of [6, 8, 10, 4, 12]) for (const u of [0, 2.2, -2.2, 4.4, -4.4, 6.6, -6.6, 8.8]) { const [x, z] = at(B.dock + u, bank - b), [d, p] = world.nearestPath(x, z); if (bikes.length < 5 && !wet(x, z) && !world.blocked(x, z, 0) && d > p.half + 0.8 && !taken.some(([a, q, r]) => Math.hypot(a - x, q - z) < r + 0.8)) bikes.push([x, z, h.yaw + 1.57 + u * 0.1]); }
  const [hx, hz] = at(B.dock, bank - 1.5), H = { id: 'beach', name: B.title, kind: 'beach', x: hx, z: hz, fire: null, stands, bikes, day: 3, night: 0, warm: () => true }; HUBS.push(H);
  const seats = things.filter(t => t.k === 'chairs').flatMap(t => [-1, 1].map(e => ({ x: t.x + c * 0.66 * e, z: t.z - s * 0.66 * e, a: h.yaw - e * 0.16, y: t.y + 0.28 })));      // to sit in (activities.js BENCHES)
  world.feetAt(was);
  BEACH.spot = { ...B, x: h.x, z: h.z, a: h.yaw, wy: h.wy, deck, from, bank, out, end, things, seats, hub: H, at, hole: h };
  return BEACH;
}
