// Where the skill tree stands on each island, and where each thing on it is taught (skills.js `at`). No rendering, no dice: nothing already
// placed moves for it, and it looks only at the finished land. The tree is an apple trained flat on wires (an espalier), so it wants a
// strip of yard no deeper than a bike and room in front to stand back and look.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import * as venues from './venues.js';
import { CLUB } from './clubs.js';
import { launches, fleet, afloat } from './boats.js';
import { holes } from './swim.js';
import { bankNear } from './fishing.js';
import { tables } from './moves.js';
import { wayBack, createRide } from './schoolrides.js';

export const WIDE = 5.6, TALL = 2.4, VIEW = 5.3;        // the wires from post to post, their top, and how far back you stand to see all of it
// Set by hand where the yard was looked at: [x, z, which way it faces].
const BY_HAND = { homespoke: [113, -19.5, -0.25] };

// x, z: the middle of its trunk. face: which way it looks. front: where you stand to look at it.
export let TREE = null;
const out = (x, z, a, u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];   // u to its left as you look at it from the front, v toward you
const free = (x, z, room = 0.35) => !world.blocked(x, z, 0, world.height(x, z), room) && !afloat(x, z);
export function layTree() {
  const G = world.GARAGE;
  if (TREE || !G) return TREE;
  const { height } = world, surfaceAt = (x, z) => [1, 3, 4].includes(world.CITY?.kindAt(x, z)) ? 'grass' : world.surfaceAt(x, z), home = Math.atan2(G.face[0], G.face[1]);
  const shed = Object.values(G.shed ?? {}).filter(Array.isArray), hand = BY_HAND[MAP_ID];
  // How good a spot is: Infinity where it can't go, else how much earth would show under one end, and how far off home it is.
  const cost = (x, z, a, strict) => {
    const h = height(x, z), ends = [-2.8, -1.4, 1.4, 2.8].map(u => out(x, z, a, u, 0));
    const tip = Math.max(...ends.map(p => Math.abs(height(...p) - h)));
    if (tip > (strict ? 0.45 : 0.9)) return Infinity;
    for (let u = -3; u <= 3; u += 0.75) for (const v of [-0.7, 0, 0.7]) if (!free(...out(x, z, a, u, v), 0.5)) return Infinity;
    for (let u = -2.6; u <= 2.6; u += 1.3) for (const v of [-0.6, 0, 1, 2]) if (['road', 'water'].includes(surfaceAt(...out(x, z, a, u, v)))) return Infinity;
    const [d, p] = world.nearestPath(x, z);
    if (d < (p?.half ?? 1) + 3.2) return Infinity;
    if (shed.some(s => Math.hypot(s[0] - x, s[1] - z) < 4)) return Infinity;
    let shut = 0;                                                // things between you and it, once you stand back
    for (let v = 1.4; v <= VIEW + 0.6; v += 0.7) for (const u of [-1.6, 0, 1.6]) if (!free(...out(x, z, a, u, v), 0.3)) shut++;
    if (strict && shut) return Infinity;
    const eye = out(x, z, a, 0, VIEW);
    if (!free(...eye, 0.3) || height(...eye) - h > 0.9 || h - height(...eye) > 1.6) return Infinity;
    return tip * 14 + shut * 5 + Math.hypot(x - G.x, z - G.z);
  };
  let best = hand && cost(...hand, false) < Infinity ? { x: hand[0], z: hand[1], face: hand[2], c: 0 } : null;
  for (const strict of [true, false]) for (const far of [16, 26, 40]) {
    if (best) break;
    for (let r = 7; r <= far; r += 1) for (let k = 0; k < 40; k++) {
      const t = k * Math.PI / 20, x = G.x + Math.sin(t) * r, z = G.z + Math.cos(t) * r;
      if (!free(x, z)) continue;
      const toG = Math.atan2(G.x - x, G.z - z);
      for (const a of [toG, home, home + Math.PI / 2, home - Math.PI / 2, home + Math.PI]) {
        const off = Math.abs(Math.atan2(Math.sin(a - toG), Math.cos(a - toG)));         // better to be faced by it as you come from the door
        const c = cost(x, z, a, strict) + off * 3;
        if (c < (best?.c ?? Infinity)) best = { x, z, face: a, c };
      }
    }
  }
  if (!best) return null;
  const { x, z, face } = best;
  TREE = { x, z, face, y: height(x, z), front: out(x, z, face, 0, VIEW), at: (u, v) => out(x, z, face, u, v) };
  world.addSolid(x, z, Math.sin(face), Math.cos(face), WIDE / 2 + 0.1, 0.22);
  return TREE;
}

// ---- Where a lesson is given ----
// x, z: where the teacher stands, `face`: which way they look. A thing you ride has `run`: [x, z, heading, metres], the line they show you.
// `spot`: the thing itself, where the star goes. Null: this island has none of it. The nearest to (x, z), so you are not sent across the map.
const near = (list, x, z) => list.map(o => ({ o, d: Math.hypot((o.x ?? o[0]) - x, (o.z ?? o[1]) - z) })).sort((a, b) => a.d - b.d).map(q => q.o);
// Beside (x, z), the first clear ground at one of these distances, looking at (lx, lz).
function beside(x, z, lx, lz, rs = [2.6, 3.4, 4.5, 6, 8, 11], from = 0) {
  for (const r of rs) for (let k = 0; k < 16; k++) {
    const a = from + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (free(px, pz, 0.6) && Math.abs(world.height(px, pz) - world.height(x, z)) < 0.6 * r) return { x: px, z: pz, face: Math.atan2(lx - px, lz - pz) };
  }
  return null;
}
// A line to ride past them on: clear, dry and near enough flat, for a demonstration.
function open(x, z, h, len, wide = 0.5) {
  for (let d = 0; d <= len; d += 1) { const px = x + Math.sin(h) * d, pz = z + Math.cos(h) * d; if (world.surfaceAt(px, pz) === 'water' || !free(px, pz, wide)) return false; }
  return true;
}
// The whole of what they ride, out over the thing itself (from `a` to `b` metres along, which is theirs to clear), round and back: as long as fits,
// never under `least`. Null: something is in the way.
const dry = (x, z) => !world.blocked(x, z, 0.2) && world.surfaceAt(x, z) !== 'water';
function lane(x, z, h, len, least, a = Infinity, b = a) {
  for (let L = len; L >= least; L -= 1.5) {
    let ok = true;
    for (let d = 0; d <= L && ok; d += 0.5) ok = (d > a && d < b) || dry(x + Math.sin(h) * d, z + Math.cos(h) * d);
    if (ok) for (const k of [1, -1]) if (wayBack([x, z, h, L], k).every(q => dry(...q))) return [x, z, h, L, k];
  }
  return null;
}
const ridden = (o, x, z, h, back, on, side = 2.4, half = 1.2) => {       // o: the thing; (x, z) its middle, h along it, `back` metres of run up and `on` past it
  for (const [dir, b] of [[h, back], [h + Math.PI, back], [h, back * 0.6], [h + Math.PI, back * 0.6]]) {
    const sx = x - Math.sin(dir) * b, sz = z - Math.cos(dir) * b;
    if (!open(sx, sz, dir, Math.max(1, b - 3))) continue;
    const run = lane(sx, sz, dir, b + on, b + half + 4, b - half, b + half); if (!run) continue;
    const at = beside(x, z, x, z, [side, side + 1, side + 2.2, side + 4], dir + Math.PI / 2);
    if (at) return { ...at, spot: [x, z], run };
  }
  return null;
};
const first = (list, fn, most = 30) => { for (const o of list.slice(0, most)) { const r = fn(o); if (r) return r; } return null; };
const venue = v => v && (at => at && { ...at, spot: [v.x, v.z] })(beside(v.x, v.z, v.x, v.z, [2.2, 3, 4, 6, 9], v.facing ?? 0));

// Whether what they show, and the way round and back, keeps out of the trees all but for a brush (check.mjs asks the same).
function clearRide(show, place) {
  const ride = createRide(show, place, world.height);
  for (let t = 0, into = 0; t < 60; t += 1 / 60) { const o = ride.step(1 / 60), b = o.pose; if (o.done) return true; if (world.blocked(b.x, b.z, 0.35 + b.y - world.height(b.x, b.z)) && ++into > 11) return false; }
  return false;
}

const HOW = {
  yard: () => TREE && (at => at && { ...at, spot: TREE.front })(beside(...TREE.at(2.1, 1.7), ...TREE.at(0.4, 4.6), [0.01, 0.8, 1.6, 2.6, 4, 7])),
  // A straight, gentle 40 m of trail or lane, not in anybody's way.
  path: (x, z) => {
    const found = [];
    for (const p of world.PATHS) if (p.pts.length > 40 && p.surface !== 'water') for (let i = 0; i < p.pts.length - 34; i += 6) {
      const ax = p.pts[i], az = p.pts[i + 1], d = Math.hypot(ax - x, az - z);
      if (d > 25 && d < 900) found.push([d, p, i]);
    }
    found.sort((a, b) => a[0] - b[0]);
    return first(found, ([, p, i]) => {
      const ax = p.pts[i], az = p.pts[i + 1];
      let j = i; while (j < p.pts.length - 2 && Math.hypot(p.pts[j] - ax, p.pts[j + 1] - az) < 34) j += 2;
      const bx = p.pts[j], bz = p.pts[j + 1], len = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az);
      if (len < 30) return null;
      for (let k = i; k < j; k += 2) if (Math.abs((p.pts[k] - ax) * Math.cos(h) - (p.pts[k + 1] - az) * Math.sin(h)) > 0.9) return null;
      if (Math.abs(world.height(ax, az) - world.height(bx, bz)) / len > 0.05 || !open(ax, az, h, len, 0.7)) return null;
      if (world.JUMPS.some(q => Math.hypot(q[0] - (ax + bx) / 2, q[1] - (az + bz) / 2) < len / 2 + q[3])) return null;
      const mx = ax + Math.sin(h) * 17, mz = az + Math.cos(h) * 17, s = p.half + 1;
      const run = lane(ax, az, h, len, 28), at = run && beside(mx, mz, mx, mz, [s, s + 1, s + 2.5], h + Math.PI / 2);
      return at && { ...at, spot: [mx, mz], run };
    }, 4000);
  },
  roll: (x, z) => first(near(world.JUMPS.filter(j => ['roll', 'pump', 'wave'].includes(j[5])), x, z), j => ridden(j, j[0], j[1], j[2], 9, 12)),
  log: (x, z) => first(near(world.LOGS, x, z), l => ridden(l, l[0], l[1], l[2] + Math.PI / 2, 12, 9, 3) ?? ridden(l, l[0], l[1], l[2], 12, 9, 3)),
  berm: (x, z) => {
    const banks = near(world.BERMS.filter(b => { let l = 0; for (let i = 2; i < b.p.length; i += 2) l += Math.hypot(b.p[i] - b.p[i - 2], b.p[i + 1] - b.p[i - 1]); return l > 16; }).map(b => ({ b, x: b.p[(b.p.length >> 2) * 2], z: b.p[(b.p.length >> 2) * 2 + 1] })), x, z);
    const at = q => { const at = beside(q.x, q.z, q.x, q.z, [4, 5, 6.5, 8, 11]); return at && { ...at, spot: [q.x, q.z], line: q.b.p }; };
    return first(banks, q => { const p = at(q); return p && clearRide('berm', p) ? p : null; }) ?? first(banks, at);
  },
  skinny: (x, z) => first(near(world.SKINNIES.map(s => ({ s, x: s.a[0], z: s.a[1] })), x, z), q => {
    const run = lane(q.x - Math.sin(q.s.heading) * 5, q.z - Math.cos(q.s.heading) * 5, q.s.heading, q.s.len + 9, q.s.len + 6);
    const at = run && beside(q.x, q.z, q.x, q.z, [2.4, 3.2, 4.5, 6], q.s.heading + Math.PI / 2);
    return at && { ...at, spot: [q.x, q.z], run };
  }),
  sprint: (x, z) => first(near(world.SEGMENTS.map(s => ({ s, x: s.pts[0], z: s.pts[1] })), x, z), q => {
    const h = Math.atan2(q.s.pts[4] - q.x, q.s.pts[5] - q.z), run = lane(q.x, q.z, h, 14, 8), at = run && beside(q.x, q.z, q.x, q.z, [3, 4, 5.5, 8], h + Math.PI / 2);
    return at && { ...at, spot: [q.x, q.z], run, name: q.s.name };
  }),
  jump: (x, z) => first(near(tables(world.JUMPS), x, z), j => ridden(j, j[0], j[1], j[2], j[3] / 2 + 12, j[3] / 2 + 14, 4, j[3] / 2)),
  kendama: () => venue(venues.KENDAMA),
  camp: (x, z) => {
    // Open, near-level ground a little way off a trail and out of town, as a camp wants.
    for (let r = 60; r < 1400; r += 20) for (let k = 0; k < 14; k++) {
      const t = k * Math.PI / 7 + r, px = x + Math.sin(t) * r, pz = z + Math.cos(t) * r;
      if (Math.max(Math.abs(px), Math.abs(pz)) > world.HALF - 60 || ['road', 'water', 'mud', 'sand', 'snow'].includes(world.surfaceAt(px, pz)) || !free(px, pz, 1.6)) continue;
      const [d, p] = world.nearestPath(px, pz);
      if (d > 26 || d < (p?.half ?? 1) + 3) continue;
      const h = world.height(px, pz);
      if ([[3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => Math.abs(world.height(px + a, pz + b) - h) > 0.45 || !free(px + a, pz + b, 0.6))) continue;
      if (world.BUILDINGS.some(b => Math.hypot(b.x - px, b.z - pz) < 45) || world.WORKSHOPS.some(w => Math.hypot(w.x - px, w.z - pz) < 70)) continue;
      return { x: px, z: pz, face: Math.atan2(x - px, z - pz), spot: [px + Math.sin(t) * -2.5, pz + Math.cos(t) * -2.5] };
    }
    return null;
  },
  // Two trunks 3 to 5.5 m apart near a path, for the hammock.
  trees: (x, z) => first(near(world.TREES.filter(t => Math.hypot(t[0] - x, t[1] - z) < 500), x, z), t => {
    if (world.nearestPath(t[0], t[1])[0] > 22) return null;
    const o = world.TREES.find(q => { const d = Math.hypot(q[0] - t[0], q[1] - t[1]); return d > 3.2 && d < 5.2; });
    const mx = o && (o[0] + t[0]) / 2, mz = o && (o[1] + t[1]) / 2;
    if (!o || !free(mx, mz, 0.8)) return null;
    const at = beside(mx, mz, mx, mz, [2.2, 3, 4], Math.atan2(o[0] - t[0], o[1] - t[1]) + Math.PI / 2);
    return at && { ...at, spot: [mx, mz] };
  }, 400) ?? HOW.camp(x, z),
  tree: (x, z, s) => first(near(world.DEADFALL.filter((d, i) => !s?.trail?.cleared?.includes(i)), x, z), d => { const at = beside(d.x, d.z, d.x, d.z, [2.6, 3.5, 5, 7]); return at && { ...at, spot: [d.x, d.z] }; }),
  disc: () => { const t = venues.COURSES[0]?.holes[0]?.tee; return t ? venue({ x: t[0] ?? t.x, z: t[1] ?? t.z }) : null; },
  // For a 30 ft putt: a step farther than that from the first basket, on the tee's side of it, where the ground is open.
  putt: () => {
    const h = venues.COURSES[0]?.holes[0]; if (!h) return null;
    const back = Math.atan2(h.tee[0] - h.basket[0], h.tee[1] - h.basket[1]);
    for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]) { const x = h.basket[0] + Math.sin(back + a) * 10, z = h.basket[1] + Math.cos(back + a) * 10; if (free(x, z, 0.8) && world.surfaceAt(x, z) !== 'water') return venue({ x, z }); }
    return HOW.disc();
  },
  mini: () => venue(venues.MINIGOLF),
  range: () => venues.RANGE && venue({ x: venues.RANGE.mat[0], z: venues.RANGE.mat[1], facing: venues.RANGE.facing + Math.PI }),
  long: () => CLUB.long && venue({ x: CLUB.long.mat[0], z: CLUB.long.mat[1], facing: CLUB.long.facing + Math.PI }),
  bow: () => CLUB.near && venue({ x: CLUB.near.mat[0], z: CLUB.near.mat[1], facing: CLUB.near.facing + Math.PI }),
  skeet: () => CLUB.skeet && venue({ ...CLUB.skeet, facing: CLUB.skeet.facing + Math.PI }),
  cafe: () => venue(venues.CAFE),
  table: () => venue(venues.TABLES[0]),
  swim: (x, z) => first(near(holes(), x, z), h => venue(h)),
  boat: (x, z) => first(near(launches(), x, z), l => venue({ x: l.x, z: l.z, facing: l.yaw + Math.PI })),
  water: (x, z) => first(near([...launches(), ...holes()], x, z), l => bankNear(l.x, l.z) && venue({ x: l.x, z: l.z, facing: (l.yaw ?? 0) + Math.PI })),
  sail: (x, z) => fleet().length ? first(near(launches(), x, z), l => fleet().some(f => f.body === l.body) && venue({ x: l.x, z: l.z, facing: l.yaw + Math.PI })) : null,
  launch: (x, z) => first(near(world.GLIDERS, x, z), g => venue({ x: g.x, z: g.z, facing: g.face + Math.PI })),
  heli: () => world.HELIPAD && venue({ x: world.HELIPAD.x, z: world.HELIPAD.z, facing: world.HELIPAD.face }),
};
const kept = new Map();
export function placeFor(q, x, z, s) {
  const key = `${q.at}|${Math.round(x / 80)}|${Math.round(z / 80)}|${q.at === 'tree' ? s?.trail?.cleared?.length : ''}`;
  if (!kept.has(key)) { if (kept.size > 60) kept.clear(); kept.set(key, HOW[q.at](x, z, s) ?? null); }
  return kept.get(key);
}
// Whether the island has any of it, for the card, without looking for the best spot.
const HAS = {
  roll: () => world.JUMPS.some(j => ['roll', 'pump', 'wave'].includes(j[5])),
  log: () => world.LOGS.length, berm: () => world.BERMS.some(b => b.p.length > 14), skinny: () => world.SKINNIES.length, sprint: () => world.SEGMENTS.length, jump: () => tables(world.JUMPS).length,
  kendama: () => venues.KENDAMA, tree: s => world.DEADFALL.some((d, i) => !s?.trail?.cleared?.includes(i)), disc: () => venues.COURSES[0]?.holes.length, putt: () => venues.COURSES[0]?.holes.length, mini: () => venues.MINIGOLF, range: () => venues.RANGE,
  long: () => CLUB.long, bow: () => CLUB.near, skeet: () => CLUB.skeet, cafe: () => venues.CAFE, table: () => venues.TABLES.length, swim: () => holes().length, boat: () => launches().length,
  water: () => launches().length + holes().length, sail: () => fleet().length, launch: () => world.GLIDERS.length, heli: () => world.HELIPAD,
};
export const has = (q, s) => !HAS[q.at] || !!HAS[q.at](s);
