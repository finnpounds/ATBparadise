// Rooms made for looking at light (Finn, 2026-12-28: "add turrellian installations throughout the landscapes. the light is more than good enough", "each island gets a solid few"): after James
// Turrell's ideas, not copies of his pieces. Then, having seen the first ones, the same day: "the turrellian installations shouldn't look like portals, or should have an option to sit in a spot that has
// the ideal viewing spot to be beautiful", "some should be fun ride-throughs". So: no bright shape by itself with a hard edge. Each is plainly a building or a cut in the land, plaster and stone with light
// lying on it, and each has one seat, where it is at its best. Ten kinds, no two of the sitting ones the same on an island:
//   room     a room with a bench round it and a hole cut in the ceiling, its edge as thin as a knife: the sky lies in it like a sheet of colour
//   well     a tall drum of stone with a small round eye far up
//   ring     a bank thrown up round a stone to lie on, so that there is nothing to see but sky
//   court    a round yard with no roof whose floor goes up into one tall wall with no corner and no line anywhere, light creeping up it from its foot: the wall and the sky over it go through the evening
//            together. (It was square, with a flat end wall. Finn, 2026-12-28, of the view from its seat: "looks a little weird from the viewpoint there. others are great".)
//   lookout  a room on a hillside, come into from above, its far side one wide window over the land: the walls round it change colour, and so the land does
//   shore    a long low one of those at the water's edge, open to it
//   nest     (the next three the same day, after "there could be more like them. Be like sort of beautifully built into the landscape") a long lookout run into a hillside, its walls stepping in four times on
//            the way to the window, each step a later colour of the evening, so that the land lies at the end of them
//   sieve    a round room under a small hill of turf, its roof full of holes with coloured glass in them: the sun lays a spot of colour on the floor for each, and they go round the room all day
//   lamps    a bigger hill, with a door each side and black water inside: lampwaterMesh.js. One or two in the whole game
//   ride     a vault over a bending stretch of trail, its banks and rollers inside and a slit of sky along its top: you ride it at speed, and the colour goes by
// lightspots.js says where they stand (tools/lightspots.mjs finds the places). Laid last of all (main.js, check.mjs), with no dice: what grows on the spot and on the path to the door goes, nothing
// else moves. Floors and walls are the world's own (setFloors, addSolid). In a piece's own frame its front, what it looks out of or is come into by, is +v and u is to the right of that; metres.
// No rendering: lightworksMesh.js draws them, and says what there is to do there.
import { MAP_ID } from './maps.js';
import { LIGHTS } from './lightspots.js';
import { layRoofs, roomFor, topAt, roofTop, banksOf, isUnder } from './lightroofs.js';

const box = (w, d) => [[-w, d], [w, d], [w, -d], [-w, -d]], round = (r, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; });
// later: added to an island after its first ones. loop: the inside of the walls, clockwise from above; T how thick they are; H how high inside. front, back: the opening on that side: half its width, how high its head is, how high its sill (you
// can't step over it); in: which of them you come in by, 1 the front, -1 the back. bare: no roof.
export const KINDS = {
  room: { loop: { square: box(2.9, 2.9), round: round(3.2), long: box(2.3, 3.7) }, T: 0.36, H: 3.9, front: { gap: 0.8, head: 2.35 }, in: 1 },
  well: { loop: { round: round(2.6) }, T: 1.3, H: 9, front: { gap: 0.8, head: 2.35 }, in: 1 },
  ring: { loop: { round: round(6, 24) }, T: 2, H: 2.1, front: { gap: 0.95, head: 9 }, in: 1, bare: true },
  court: { loop: { round: round(5, 40) }, T: 0.4, H: 5.6, front: { gap: 4.1, head: 9 }, in: 1, bare: true, cove: 1, top: v => 0.4 + 5.2 * Math.max(0, Math.min(1, (2.86 - v) / 7.86)) ** 1.15 },         // cove: how round the floor goes up into its wall; top: how high that is, sweeping down to the front
  lookout: { loop: { square: box(2.7, 2.9) }, T: 0.5, H: 3, front: { gap: 2.25, head: 2.6, sill: 0.5 }, back: { gap: 0.75, head: 2.15 }, in: -1 },
  shore: { loop: { square: box(3.7, 2.7) }, T: 0.4, H: 2.7, front: { gap: 3.2, head: 2.2, sill: 0.14 }, back: { gap: 0.75, head: 2.1 }, in: -1 },
  nest: { later: 1, loop: { long: box(2.7, 4.3) }, T: 0.5, H: 3.2, front: { gap: 1.35, head: 2.35, sill: 0.45 }, back: { gap: 0.75, head: 2.15 }, in: -1 },
  sieve: { later: 1, loop: { round: round(3.6, 32) }, T: 1.5, H: 4.2, front: { gap: 0.8, head: 2.2 }, in: 1, dome: 1.2, hill: { r: 8, top: 5.3 } },         // dome: how high its roof springs from; hill: the turf over it, how far out it comes and how high
  lamps: { later: 1, loop: { round: round(7.6, 48) }, T: 1.7, H: 6.3, front: { gap: 1.25, head: 2.5 }, back: { gap: 1.25, head: 2.5 }, in: 1, through: true, up: 0.4, dome: 3, hill: { r: 14.5, top: 7.7 } },      // up: its floor stands over the ground, for the water in it
  ride: {},
};
export const LAMPS = { W: -0.32, half: 1.25, deck: 2.6 };      // m, of that one: how high its water is, half its boardwalk, and how far out the round of it in the middle goes
export const CHEEK = 0.9;                      // m: how much wider than its door the cut in a hill is
export const wingOf = K => K.front.gap + CHEEK, frontOf = o => Math.sqrt(o.D ** 2 - wingOf(KINDS[o.k]) ** 2);      // half that cut, and where the stone front round the door stands, out from the middle
export const STEPPED = { in: 1.02, down: 0.71 };      // m: how far a nest draws in and comes down outside, from its door to its window
// How high the turf is over a hill's floor, r out from its middle; g: how high the ground is where it runs out.
export const turfAt = (K, r, g) => { const t = Math.min(1, r / K.hill.r), s = (t * t * (3 - 2 * t)) ** 1.6; return K.hill.top + (g - K.hill.top) * s; };
export const roofAt = (K, r) => { const R = K.loop.round[0], q = Math.hypot(...R); return K.dome + (K.H - K.dome) * Math.sqrt(Math.max(0, 1 - (r / q) ** 2)); };
export const planOf = o => KINDS[o.k].loop[o.plan] ?? Object.values(KINDS[o.k].loop)[0];
export const rampHalf = K => (K.in > 0 ? K.front : K.back).gap > 1.75 ? 1.9 : (K.in > 0 ? K.front : K.back).gap + 0.15;      // half a ramp's width
const FALL = 0.15, EPS = 1e-6;                 // how steep a ramp to a door may be

// The walls from corner to corner, cut where the openings are: [{ a, b (inside), A, B (outside), door: the opening, or undefined }].
export function wallsOf(o) {
  const K = KINDS[o.k], L = planOf(o), rounded = L.length > 4, side = v => v > 0 ? K.front : K.back, pts = [];
  L.forEach((p, i) => {
    const q = L[(i + 1) % L.length], S = side((p[1] + q[1]) / 2); pts.push(p); if (!S || Math.abs(p[1] + q[1]) < 0.2) return;
    for (const t of [-S.gap, S.gap].map(u => (u - p[0]) / (q[0] - p[0])).filter(t => t > EPS && t < 1 - EPS).sort((a, b) => a - b)) pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  });
  const door = (p, q) => { const S = side((p[1] + q[1]) / 2); return S && Math.abs((p[0] + q[0]) / 2) < S.gap - EPS && Math.abs(p[1] + q[1]) > 0.2 && Math.abs(p[0] - q[0]) > EPS ? S : undefined; };
  const R = Math.hypot(...L[0]), out = p => rounded && (p[1] > 0 || K.back) && Math.abs(Math.abs(p[0]) - K.front.gap) < 1e-4 ? [p[0], p[1] + Math.sign(p[1]) * K.T] : rounded ? [p[0] * (1 + K.T / R), p[1] * (1 + K.T / R)] : [p[0] + (Math.abs(Math.abs(p[0]) - Math.abs(L[0][0])) < 1e-4 ? Math.sign(p[0]) * K.T : 0), p[1] + (Math.abs(Math.abs(p[1]) - Math.abs(L[0][1])) < 1e-4 ? Math.sign(p[1]) * K.T : 0)];
  return pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return { a, b, A: out(a), B: out(b), door: door(a, b) }; });
}
// How far out it reaches, [across, along], walls and all.
export const sizeOf = o => { const K = KINDS[o.k], L = planOf(o); return [Math.max(...L.map(p => Math.abs(p[0]))) + K.T, Math.max(...L.map(p => Math.abs(p[1]))) + K.T]; };
export const frameOf = ({ x, z, a }) => { const s = Math.sin(a), c = Math.cos(a); return { out: (u, v) => [x + s * v + c * u, z + c * v - s * u], in: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };
export const insideOf = (o, u, v, more = 0) => { const L = planOf(o), [w, d] = [Math.max(...L.map(p => p[0])), Math.max(...L.map(p => p[1]))]; return L.length > 4 ? Math.hypot(u, v) < w + more : Math.abs(u) < w + more && Math.abs(v) < d + more; };

// How it stands on the ground there: its floor's height, the ramp to its door, how far its foot is over the lowest ground; or why it can't.
export function stood(world, o) {
  const K = KINDS[o.k], F = frameOf(o), [W, D] = sizeOf(o), h = (u, v) => world.height(...F.out(u, v), false), rounded = planOf(o).length > 4, ramps = []; let low = 1e9, high = -1e9;
  for (let i = -6; i <= 6; i++) for (let j = -Math.ceil(D); j <= Math.ceil(D); j++) { const u = W * i / 6, v = D * j / Math.ceil(D); if (!rounded || Math.hypot(u, v) <= W + 0.1) { high = Math.max(high, h(u, v)); low = Math.min(low, h(u, v)); } }
  const y = high + 0.06 + (K.up ?? 0);
  for (const s of K.through ? [1, -1] : [K.in]) {
  const g = (n, u = 0) => h(u, s * (D + n)); let L = 0;
  for (const n of [0.6, 1.4, 2.4]) if (g(n) > y + 0.12) return { bad: 'a bank before its door' };
  if (y - g(0.4) > 0.14) { for (L = 0.6; L <= 9; L += 0.2) if ((y - g(L)) / L <= FALL) break; if (L > 9) return { bad: 'too steep before its door' }; }
  if (L) { const end = g(L) + 0.02, f = (y - end) / L; for (let n = 0.3; n < L; n += 0.4) for (const u of [-0.7, 0.7]) if (g(n, u) > y - f * n + 0.12) return { bad: 'a hump in its ramp' }; ramps.push({ s, L, y, fall: f }); }
  }
  return { y, ramps, lift: high - low, low };
}

export const BANKED = 2.4;                     // m: how far out the earth comes that is banked against a lookout's sides
export const WORKS = [];                       // { k, n, id, x, z, a, plan, hole, look, hue, y, ramps, low, F, seat: [u, v, the way you face there], p, W, D } and a ride's: { at, S: its stations, y }
// The one place to sit, in its own frame; and where you see it from then: [v, how high over the floor], or null for with your own eyes, looking up.
const SEATS = { room: o => [0, -(Math.max(...planOf(o).map(p => p[1])) - 0.3), 0], well: () => [0, -2.25, 0], ring: () => [0, 0, 0], court: () => [0, 0.8, Math.PI], lookout: () => [0, 0.9, 0], shore: () => [0, 0.7, 0], nest: () => [0, -1.5, 0], sieve: () => [0, -3.2, 0], lamps: () => [2.05, 0, Math.PI / 2] };
export const VIEWS = { court: [3.7, 1.5], lookout: [-1, 1.45], shore: [-1.5, 1.4], nest: [-3.9, 1.5] };
// Which one you are in, if any: under its roof or inside its walls, a doorway's depth and all (a ride is a trail, and no room). more: how far beyond the inside of its walls still counts.
export const roomAt = (x, z, y = null, more = null) => WORKS.find(o => o.k !== 'ride' && Math.abs(o.x - x) < 10 && Math.abs(o.z - z) < 10 && insideOf(o, ...o.F.in(x, z), more ?? KINDS[o.k].T) && (y === null || Math.abs(y - o.y) < 3 && isUnder(o, x, z, y))) ?? null;
// Where a bike waits for whoever is in there: out by the door nearest to (x, z), beside its path and pointing away down it. { x, z, heading }. (Finn, 2026-12-28: "you're maybe trapped inside the room on the bike".)
export function doorstep(world, o, x, z) {
  const s = KINDS[o.k].through && o.F.in(x, z)[1] < 0 ? -1 : KINDS[o.k].through ? 1 : KINDS[o.k].in, far = Math.max(o.D, KINDS[o.k].hill?.r ?? 0), clear = q => !world.bikeBlocked(...q, 0, world.height(...q)) && world.surfaceAt(...q) !== 'water';
  const own = (o.p ?? []).find(p => o.F.in(p[0], p[1])[1] * s > 0), way = []; if (own) for (let i = 0; i < own.length; i += 2) { const q = [own[i], own[i + 1]]; if (Math.hypot(q[0] - o.x, q[1] - o.z) > far + 1.2) way.push(q); }
  if (way.length < 2) { way.length = 0; for (const n of [1.6, 3, 4.4, 6]) way.push(o.F.out(0, s * (far + n))); }
  const room = way.slice(0, -1).map((q, i) => [Math.abs(Math.hypot(q[0] - o.x, q[1] - o.z) - far - 6.6), i]).sort((a, b) => a[0] - b[0]).slice(0, 8);      // far enough out that the view behind you, once on it, is not in the wall
  for (const off of [-0.9, 0.9, 0]) for (const [, i] of room) { const [a, b] = [way[i], way[i + 1]], h = Math.atan2(b[0] - a[0], b[1] - a[1]), q = [a[0] + Math.cos(h) * off, a[1] - Math.sin(h) * off]; if (clear(q)) return { x: q[0], z: q[1], heading: h }; }
  return { x: way[0][0], z: way[0][1], heading: Math.atan2(way[1][0] - way[0][0], way[1][1] - way[0][1]) };
}
export const HOLES = {                         // the shape of the opening, how far its edge is from the middle at angle t
  square: t => 1.05 / Math.max(Math.abs(Math.sin(t)), Math.abs(Math.cos(t))), round: () => 1.2, oval: t => 1 / Math.hypot(Math.sin(t) / 0.85, Math.cos(t) / 1.6), slot: t => 1 / Math.max(Math.abs(Math.sin(t)) / 0.55, Math.abs(Math.cos(t)) / 2), eye: () => 1.45,
};

// ---- A ride: the vault over a stretch of trail. ----
export const VAULT = { T: 0.4, H: 4.7, slit: 0.95, plain: 3, wide: 4.7, slim: 3.1 };      // m: how thick, how high its top is over the tread, half the slit, how far in from each mouth its walls are left plain, and how far off the walls stand: beyond a bank, and where there is none
// Its stations, a metre apart: { x, z, h: the way the trail goes, y: its height, s: how far along (0 to 1), w: [left, right], how far off each wall stands, g: the ground's height at their feet }.
export function stationsOf(world, at) {
  const P = []; for (let i = 0; i < at.length; i += 2) P.push([at[i], at[i + 1]]); const S = [];
  for (let i = 0; i + 1 < P.length; i++) for (const t of [0, 0.5]) { const p = P[Math.max(0, i - 1)], a = P[i], b = P[i + 1], q = P[Math.min(P.length - 1, i + 2)], c = k => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * t ** 3); S.push({ x: c(0), z: c(1) }); }
  S.push({ x: P.at(-1)[0], z: P.at(-1)[1] }); const n = S.length;
  S.forEach((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)]; q.h = Math.atan2(b.x - a.x, b.z - a.z); q.s = i / (n - 1); q.y = world.height(q.x, q.z, false); });
  const side = (q, u) => [q.x + Math.cos(q.h) * u, q.z - Math.sin(q.h) * u], bank = [-1, 1].map(e => S.map(q => world.height(...side(q, e * 4.2), false) - q.y > 0.75 ? 1 : 0));
  S.forEach((q, i) => { q.w = bank.map(l => { let t = 0, m = 0; for (let k = -4; k <= 4; k++) if (l[i + k] !== undefined) { t += l[i + k]; m++; } return VAULT.slim + (VAULT.wide - VAULT.slim) * Math.min(1, t / m * 1.6); }); q.g = q.w.map((w, k) => world.height(...side(q, (k ? 1 : -1) * w), false)); });
  return S;
}
export const MOUND = [3.2, 5.6];                // m: how far out from its walls the earth goes that is thrown up against them, at the least and the most
export const beside = (q, u) => [q.x + Math.cos(q.h) * u, q.z - Math.sin(q.h) * u];
// Where (x, z) is in it: { i: the nearest station, s, u: how far to the right of the line }, or null when it is nowhere near.
export function along(o, x, z, reach = 7) {
  if (Math.abs(x - o.x) > o.R + reach || Math.abs(z - o.z) > o.R + reach) return null; let b = 1e9, i = 0; o.S.forEach((q, k) => { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < b) { b = d; i = k; } });
  const q = o.S[i], f = (x - q.x) * Math.sin(q.h) + (z - q.z) * Math.cos(q.h); return b > reach * reach ? null : { i, s: q.s, u: (x - q.x) * Math.cos(q.h) - (z - q.z) * Math.sin(q.h), past: (i === 0 && f < 0) || (i === o.S.length - 1 && f > 0) ? Math.abs(f) : 0 };
}

export function layLights(world, list = LIGHTS[MAP_ID] ?? []) {
  if (WORKS.length || !list.length) return WORKS;
  const was = world.feetAt(null), floors = [], lanes = [], paths = [];
  for (const q of list) {
    const o = { ...q, id: `${MAP_ID}:${q.n}` }, K = KINDS[o.k];
    if (o.k === 'ride') {
      if (world.nearestPath(o.at[24], o.at[25])[0] > 3) continue;      // (Story mode's Homespoke is without the trails these two are on)
      o.S = stationsOf(world, o.at); const m = o.S[o.S.length >> 1]; Object.assign(o, { x: m.x, z: m.z, y: m.y, a: m.h, R: Math.max(...o.S.map(p => Math.hypot(p.x - m.x, p.z - m.z))) });
      for (let i = 0; i + 4 < o.S.length; i += 4) { const a = o.S[i], b = o.S[i + 4]; lanes.push([a.x, a.z, b.x, b.z, VAULT.wide + 3.8]); } WORKS.push(o); continue;
    }
    const S = stood(world, o), F = frameOf(o), [W, D] = sizeOf(o), s = Math.sin(o.a), c = Math.cos(o.a); Object.assign(o, S, { F, seat: SEATS[o.k](o), W, D });
    if (S.bad) { console.warn(`${o.id}: ${S.bad}`); continue; }
    floors.push(planOf(o).length > 4 ? { k: 'light', x: o.x, z: o.z, s, c, r: W - 0.02, y: o.y, fall: 0, stone: true } : { k: 'light', x: o.x, z: o.z, s, c, hw: W, hd: D, y: o.y, fall: 0, stone: true });
    for (const r of o.ramps) { const [x, z] = F.out(0, r.s * (D + r.L / 2)); floors.push({ k: 'light', x, z, s: s * r.s, c: c * r.s, hw: rampHalf(K), hd: r.L / 2, y: r.y - r.fall * r.L / 2, fall: r.fall, stone: true }); }
    lanes.push(...roomFor(o)); lanes.push([o.x, o.z, o.x, o.z, K.hill ? K.hill.r + 0.6 : Math.hypot(W, planOf(o).length > 4 ? 0 : D) + 0.8]);
    if (K.hill) for (const s of K.through ? [1, -1] : [1]) lanes.push([o.x, o.z, ...F.out(0, s * (K.hill.r + 4)), 2.4]);
    if (VIEWS[o.k]) for (const n of o.k === 'court' ? [4, 7] : [3, 7, 11]) lanes.push([...F.out(0, D), ...F.out(0, D + n), o.k === 'court' ? 3.5 : 1.5 + n * 0.3]);      // to be seen from, or out of
    paths.push(...(o.p ?? []).map(p => { const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); return { n: o.n, pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }; }));
    WORKS.push(o);
  }
  world.clearLanes(lanes); world.treadHikes(paths); PATHS.push(...paths); world.setFloors(floors);
  for (const o of WORKS) {
    const over = (x, z) => (topAt(o, x, z) ?? Infinity) - 0.35, solid = (x, z, a, b, c, d, top) => world.addSolid(x, z, a, b, c, d, Infinity, top, undefined, over);      // what is under its earth lets by whoever is up on that
    if (o.k === 'ride') { for (const [k, e] of [[0, -1], [1, 1]]) for (let i = 0; i + 2 < o.S.length; i += 2) { const A = o.S[i], B = o.S[i + 2], a = beside(A, e * (A.w[k] + VAULT.T / 2)), b = beside(B, e * (B.w[k] + VAULT.T / 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); solid((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / l, (b[1] - a[1]) / l, VAULT.T / 2, l / 2, Math.max(A.y, B.y) + VAULT.H); { const c = beside(A, e * (A.w[k] + VAULT.T + 0.9)), d = beside(B, e * (B.w[k] + VAULT.T + 0.9)), m = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1; solid((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, (d[0] - c[0]) / m, (d[1] - c[1]) / m, 0.9, m / 2); } }      // (and the steep of the earth against it)
      continue; }
    const rim = (x, z) => { const [u, v] = o.F.in(x, z); return o.y + Math.max(0.2, KINDS[o.k].top(v / Math.hypot(u, v) * (o.W - 0.4)) - 0.5); };      // (a court's wall is as high as it is just there)
    const K = KINDS[o.k], top = o.k === 'well' ? Infinity : o.y + (K.bare ? K.H : roofTop(o, o.D)) - 0.35;
    if (K.hill) {                                          // the turf of its hill, but for the cut to each door, and the walls of that cut
      const wing = K.front.gap + CHEEK, r0 = o.D, r1 = K.hill.r - 1.2, m = (r0 + r1) / 2, n = 18, half = Math.PI / n; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, u = Math.sin(a) * m, v = Math.cos(a) * m; if (Math.abs(u) - m * half < wing && (v > 0 || K.through)) continue; const [x, z] = o.F.out(u, v), t = o.a + a; solid(x, z, Math.sin(t), Math.cos(t), m * half + 0.15, (r1 - r0) / 2); }
      for (const s of K.through ? [1, -1] : [1]) for (const e of [-1, 1]) { const far = Math.sqrt(r1 * r1 - wing * wing); solid(...o.F.out(e * (wing + 0.7), s * (r0 + far) / 2), Math.sin(o.a), Math.cos(o.a), 0.7, (far - r0) / 2); }
    }
    if (o.k === 'lamps') { const { half, deck } = LAMPS, wide = 0.25, add = (u, v, a, hw, hd) => world.addSolid(...o.F.out(u, v), Math.sin(o.a + a), Math.cos(o.a + a), hw, hd, Infinity, o.y + 1.2), q = Math.sqrt(deck * deck - half * half), R = planOf(o)[0].reduce((a, b) => Math.hypot(a, b));      // nobody rides off its boards
      for (const s of [1, -1]) for (const e of [-1, 1]) add(e * (half + wide), s * (q + R) / 2, 0, wide, (R - q) / 2); for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; if (Math.abs(Math.sin(a) * deck) > half + 0.1) add(Math.sin(a) * (deck + wide), Math.cos(a) * (deck + wide), a, 0.4, wide); } }
    for (const b of banksOf(o)) { const s = Math.sin(b.a), c = Math.cos(b.a), E = Math.abs(s) > 0.5 && planOf(o).length < 5 ? o.W : o.D - 0.2, n = E + b.L * 0.25; solid(...o.F.out(s * n, c * n), Math.sin(o.a + b.a), Math.cos(o.a + b.a), b.w, b.L * 0.25); }      // the earth banked against it
    for (const w of wallsOf(o)) if (!w.door || w.door.sill) { const m = [0, 1].map(i => (w.a[i] + w.b[i] + w.A[i] + w.B[i]) / 4), l = Math.max(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), Math.hypot(w.B[0] - w.A[0], w.B[1] - w.A[1])), p = o.F.out(...w.a), q = o.F.out(...w.b), n = Math.hypot(q[0] - p[0], q[1] - p[1]); if (n > 0.02) world.addSolid(...o.F.out(...m.map(c => K.cove ? c * (1 - 0.18 / (o.W - K.T / 2)) : c)), (q[0] - p[0]) / n, (q[1] - p[1]) / n, K.T / 2 + (o.k === 'ring' ? 0.5 : K.cove ? 0.17 : 0), l / 2, Infinity, K.hill ? Infinity : K.top ? Infinity : top, undefined, K.top ? rim : o.k !== 'well' && over); }
    if (o.k === 'nest') for (const [w, v0, v1] of [[2.32, -1.7, 0.4], [1.94, 0.4, 2.4], [1.58, 2.4, 4.3]]) for (const e of [-1, 1]) world.addSolid(...o.F.out(e * (w + 2.75) / 2, (v0 + v1) / 2), Math.sin(o.a), Math.cos(o.a), (2.75 - w) / 2, (v1 - v0) / 2, Infinity, top);      // its steps
    if (VIEWS[o.k]) world.addSolid(...o.F.out(o.seat[0], o.seat[1]), Math.sin(o.a), Math.cos(o.a), 0.9, 0.2, 0.45, o.y + 1.4);      // its bench
  }
  layRoofs(world);
  world.feetAt(was);
  return WORKS;
}
const PATHS = [];
export const lightTreads = () => PATHS.map(p => ({ surface: 'dirt', half: 0.82, pts: p.pts.flat() }));      // as the ground is drawn with them (groundlook.js)

// ---- The light. ----
// Each has an evening of four pairs of colours: `a` washes the walls, `b` is the other one, deeper in or at the far end. Linear, brightest about 0.7, where the screen still shows them pure.
const HUES = [
  [[[0.68, 0.36, 0.2], [0.6, 0.2, 0.22]], [[0.66, 0.16, 0.26], [0.36, 0.12, 0.6]], [[0.4, 0.1, 0.62], [0.1, 0.16, 0.68]], [[0.1, 0.3, 0.6], [0.05, 0.5, 0.46]]],        // peach, rose, violet, blue
  [[[0.7, 0.44, 0.1], [0.68, 0.22, 0.06]], [[0.68, 0.18, 0.05], [0.62, 0.05, 0.16]], [[0.6, 0.04, 0.1], [0.5, 0.05, 0.42]], [[0.5, 0.1, 0.5], [0.68, 0.32, 0.1]]],       // amber, orange, red, magenta
  [[[0.34, 0.6, 0.5], [0.5, 0.62, 0.24]], [[0.06, 0.56, 0.46], [0.08, 0.34, 0.66]], [[0.05, 0.2, 0.68], [0.3, 0.1, 0.66]], [[0.32, 0.12, 0.6], [0.66, 0.24, 0.4]]],        // mint, teal, blue, lilac
  [[[0.66, 0.5, 0.44], [0.62, 0.34, 0.42]], [[0.6, 0.24, 0.5], [0.68, 0.36, 0.18]], [[0.14, 0.42, 0.62], [0.52, 0.16, 0.56]], [[0.05, 0.46, 0.34], [0.05, 0.2, 0.6]]],     // shell, pink, sky, sea
];
export const PALETTES = HUES.length;
export const glassOf = (o, i) => HUES[(o.hue ?? 0) % HUES.length][i % 4][(i >> 2) % 2];      // the colour of the i-th glass in a sieve's roof
const PALE = [0.66, 0.6, 0.54], soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
// What one is lit with. up: how high the sun is, degrees (null: day and night are off, and it has an evening of its own every six minutes). t: seconds. Evening goes through the four, the morning back.
export function lightNow(o, up, t = 0) {
  const n = up === null ? 1 : soft(-13, -17, up), slow = 1 - Math.cos(t * Math.PI * 2 / 360 + (o.hue ?? 0)), q = up === null ? 1.5 * slow : 3 * Math.max(0, Math.min(1, (8 - up) / 22)) - n * 0.9 * slow;
  const P = HUES[(o.hue ?? 0) % HUES.length], i = Math.min(2, Math.floor(Math.max(0, q))), f = soft(0, 1, Math.max(0, q) - i), pale = up === null ? 0.35 : soft(1, 12, up), open = o.k !== 'ride'; let a = mix(P[i][0], P[i + 1][0], f), b = mix(P[i][1], P[i + 1][1], f), k = up === null ? 0.8 : 0.88 - 0.26 * soft(-8, -16, up);
  if (open) { a = mix(a, PALE, 0.3 * pale); b = mix(b, PALE, 0.12 * pale); k *= 1 - 0.16 * pale; }      // by day the open ones are pastel, the first of their evening's colours thinned, and what the sun throws in lies on that
  return { a: a.map(v => v * k), b: b.map(v => v * k) };
}
// What a ride is lit with: a whole evening from its one end to the other, four colours of it. Dimmer at night, when the eye is.
export const rideHues = (o, up) => { const k = up === null ? 0.72 : 0.8 - 0.28 * soft(-6, -16, up); const day = up === null ? 0 : 0.3 * soft(1, 14, up); return HUES[(o.hue ?? 0) % HUES.length].map(([a, b], i) => mix(i === 3 ? b : a, PALE, day).map(v => v * k)); };
