// Rooms made for looking at light (Finn, 2026-12-28: "add turrellian installations throughout the landscapes. the light is more than good enough", "each island gets a solid few"): after James
// Turrell's ideas, not copies of his pieces. Seven kinds, no two the same on an island:
//   room   a room with a bench round it and a hole cut in the ceiling, its edge as thin as a knife: the sky lies in it like a sheet of colour
//   well   a tall drum of stone with a small round eye far up
//   ring   a bank thrown up round a stone to lie on, so that there is nothing to see but sky
//   field  a box with one side open and a colour in it that has no corners and no back
//   niche  a small one of those let into a hillside, with a sill to sit on
//   gate   a tall slot of light on the far shore of some water, and a bench on the near one
//   way    a passage you ride through, one colour at this end and another at that
// lightspots.js says where they stand (tools/lightspots.mjs finds the places). Laid last of all (main.js, check.mjs), with no dice: what grows on the spot and on the path to the door goes, nothing
// else moves. Floors and walls are the world's own (setFloors, addSolid). In a piece's own frame its front, where the door is, is +v and u is to the right of that; metres.
// No rendering: lightworksMesh.js draws them, and says what there is to do there.
import { MAP_ID } from './maps.js';
import { LIGHTS } from './lightspots.js';

const box = (w, d) => [[-w, d], [w, d], [w, -d], [-w, -d]], round = (r, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; });
// loop: the inside of the walls, clockwise from above; T how thick they are; H how high inside; gap half the door's width and head its height; both: a door at the back too.
export const KINDS = {
  room: { loop: { square: box(2.9, 2.9), round: round(3.2), long: box(2.3, 3.7) }, T: 0.36, H: 3.9, gap: 0.8, head: 2.35, open: true },
  well: { loop: { round: round(2.6) }, T: 1.3, H: 9, gap: 0.8, head: 2.35, open: true },
  ring: { loop: { round: round(6, 24) }, T: 2, H: 2.1, gap: 0.95, head: 9, open: true, bare: true },
  field: { loop: { square: box(2.9, 3.1) }, T: 0.36, H: 3.9, gap: 1.75, head: 3.2 },
  niche: { loop: { square: box(1.9, 0.9) }, T: 0.4, H: 2.5, gap: 1.9, head: 2.5, sill: 0.34, steep: 0.5, ramp: 0.75 },
  gate: { loop: { square: box(1, 0.5) }, T: 0.24, H: 5, gap: 1, head: 5, shut: true },
  way: { loop: { square: box(1.75, 14) }, T: 0.3, H: 3.3, gap: 1.75, head: 3.3, both: true },
};
export const rampHalf = K => K.ramp ?? Math.min(K.gap, 1.75) + 0.15;      // half a ramp's width
export const planOf = o => KINDS[o.k].loop[o.plan] ?? Object.values(KINDS[o.k].loop)[0];
const FALL = 0.15, EPS = 1e-6;                 // how steep a ramp to a door may be (a niche's step may be steeper: `steep`)

// The walls from corner to corner, cut where the doors are: [{ a, b (inside), A, B (outside), door }].
export function wallsOf(o) {
  const K = KINDS[o.k], L = planOf(o), g = K.gap, rounded = L.length > 4, doorAt = v => v > 0 || !!K.both, pts = [];
  L.forEach((p, i) => {
    const q = L[(i + 1) % L.length]; pts.push(p); const cuts = [-g, g].map(u => (u - p[0]) / (q[0] - p[0])).filter(t => t > EPS && t < 1 - EPS).sort((a, b) => a - b);
    for (const t of cuts) { const v = p[1] + (q[1] - p[1]) * t; if (doorAt(v) && Math.abs(v) > 0.1) pts.push([p[0] + (q[0] - p[0]) * t, v]); }
  });
  const isDoor = (p, q) => Math.abs((p[0] + q[0]) / 2) < g - EPS && doorAt((p[1] + q[1]) / 2) && Math.abs(p[1] + q[1]) > 0.2 && Math.abs(p[0] - q[0]) > EPS;
  const R = Math.hypot(...L[0]), out = p => Math.abs(Math.abs(p[0]) - g) < 1e-4 && rounded && p[1] > 0 ? [p[0], p[1] + K.T] : rounded ? [p[0] * (1 + K.T / R), p[1] * (1 + K.T / R)] : [p[0] + (Math.abs(Math.abs(p[0]) - Math.abs(L[0][0])) < 1e-4 ? Math.sign(p[0]) * K.T : 0), p[1] + (Math.abs(Math.abs(p[1]) - Math.abs(L[0][1])) < 1e-4 ? Math.sign(p[1]) * K.T : 0)];
  return pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return { a, b, A: out(a), B: out(b), door: isDoor(a, b) }; });
}
// How far out it reaches, [across, along], walls and all.
export const sizeOf = o => { const K = KINDS[o.k], L = planOf(o); return [Math.max(...L.map(p => Math.abs(p[0]))) + K.T, Math.max(...L.map(p => Math.abs(p[1]))) + K.T]; };
export const frameOf = ({ x, z, a }) => { const s = Math.sin(a), c = Math.cos(a); return { out: (u, v) => [x + s * v + c * u, z + c * v - s * u], in: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };
export const insideOf = (o, u, v, more = 0) => { const L = planOf(o), [w, d] = [Math.max(...L.map(p => p[0])), Math.max(...L.map(p => p[1]))]; return L.length > 4 ? Math.hypot(u, v) < w + more : Math.abs(u) < w + more && Math.abs(v) < d + more; };

// How it stands on the ground there: its floor's height (and fall, a passage's), the ramps to its doors, how far its foot is over the lowest ground; or why it can't.
export function stood(world, o) {
  const K = KINDS[o.k], F = frameOf(o), [W, D] = sizeOf(o), h = (u, v) => world.height(...F.out(u, v), false), rounded = planOf(o).length > 4, sill = K.sill ?? 0.06; let low = 1e9, high = -1e9, fall = 0, y = 0;
  const under = []; for (let i = -6; i <= 6; i++) for (let j = -Math.ceil(D); j <= Math.ceil(D); j++) { const u = W * i / 6, v = D * j / Math.ceil(D); if (!rounded || Math.hypot(u, v) <= W + 0.1) under.push([u, v, h(u, v)]); }
  if (o.k === 'way') { const at = v => Math.max(h(-1.5, v), h(0, v), h(1.5, v)), a = at(-D), b = at(D); fall = (a - b) / (2 * D); }
  for (const [, v, g] of under) { high = Math.max(high, g + fall * v); low = Math.min(low, g + fall * v); }
  y = high + sill; const top = v => y - fall * v, ramps = [];
  if (!K.shut) for (const s of K.both ? [1, -1] : [1]) {
    const Y = top(s * D); let L = 0; const g = (n, u = 0) => h(u, s * (D + n));
    for (const n of [0.6, 1.4, 2.4]) if (g(n) > Y + 0.12) return { bad: 'a bank before its door' };
    if (Y - g(0.4) > 0.14) { for (L = 0.6; L <= 9; L += 0.2) if ((Y - g(L)) / L <= (K.steep ?? FALL)) break; if (L > 9) return { bad: 'too steep before its door' }; }
    if (L) { const end = g(L) + 0.02, f = (Y - end) / L; for (let n = 0.3; n < L; n += 0.4) for (const u of [-0.7, 0.7]) if (g(n, u) > Y - f * n + 0.12) return { bad: 'a hump in its ramp' }; ramps.push({ s, L, y: Y, fall: f }); }
  }
  return { y, fall, top, ramps, lift: high - low, low: Math.min(...under.map(q => q[2])) };
}

export const WORKS = [];                       // { k, n, id, x, z, a, plan, hole, look, hue, y, fall, top(v), ramps, low, F, seats: [[u, v, the way you face there]], bench, p, box }
// Seats, in its own frame: where you sit or lie, and which way.
const SEATS = { room: o => { const L = planOf(o), w = Math.max(...L.map(p => p[0])) - 0.3, d = Math.max(...L.map(p => p[1])) - 0.3; return [[0, -d, 0], [-w, 0, Math.PI / 2], [w, 0, -Math.PI / 2]]; }, well: () => [[0, -2.25, 0], [-2.25, 0, Math.PI / 2], [2.25, 0, -Math.PI / 2]], ring: () => [[0, 0, 0]], field: () => [[0, 2.7, 0]], niche: () => [[0, 0.62, 0]] };
export const HOLES = {                         // the shape of the opening, how far its edge is from the middle at angle t
  square: t => 1.05 / Math.max(Math.abs(Math.sin(t)), Math.abs(Math.cos(t))), round: () => 1.2, oval: t => 1 / Math.hypot(Math.sin(t) / 0.85, Math.cos(t) / 1.6), slot: t => 1 / Math.max(Math.abs(Math.sin(t)) / 0.55, Math.abs(Math.cos(t)) / 2), eye: () => 1.45,
};
export function layLights(world, list = LIGHTS[MAP_ID] ?? []) {
  if (WORKS.length || !list.length) return WORKS;
  const was = world.feetAt(null), floors = [], lanes = [], paths = [];
  for (const q of list) {
    const o = { ...q, id: `${MAP_ID}:${q.n}` }, K = KINDS[o.k], S = stood(world, o), F = frameOf(o), [W, D] = sizeOf(o), s = Math.sin(o.a), c = Math.cos(o.a); Object.assign(o, S, { F, seats: SEATS[o.k]?.(o) ?? [], W, D });
    if (S.bad) { console.warn(`${o.id}: ${S.bad}`); continue; }
    if (K.shut) lanes.push([o.x, o.z, o.x, o.z, 2]);
    else {
      floors.push(planOf(o).length > 4 ? { k: 'light', x: o.x, z: o.z, s, c, r: W - 0.02, y: o.y, fall: 0, stone: true } : { k: 'light', x: o.x, z: o.z, s, c, hw: W, hd: D, y: o.y, fall: o.fall, stone: true });
      for (const r of o.ramps) { const [x, z] = F.out(0, r.s * (D + r.L / 2)); floors.push({ k: 'light', x, z, s: s * r.s, c: c * r.s, hw: rampHalf(K), hd: r.L / 2, y: r.y - r.fall * r.L / 2, fall: r.fall, stone: true }); }
      const e = F.out(0, D), f = F.out(0, -D), t = Math.max(0, 1 - W / D); lanes.push([e[0] + (o.x - e[0]) * (1 - t), e[1] + (o.z - e[1]) * (1 - t), f[0] + (o.x - f[0]) * (1 - t), f[1] + (o.z - f[1]) * (1 - t), Math.max(W, planOf(o).length > 4 ? W : Math.hypot(W, Math.min(W, D))) + 0.8]);
      if (o.k === 'field' || o.k === 'niche') lanes.push([...F.out(0, D), ...F.out(0, D + 7.5), 2.2]);      // to be seen from
    }
    if (o.bench) lanes.push([o.bench[0], o.bench[1], o.bench[0] + (o.x - o.bench[0]) * 0.12, o.bench[1] + (o.z - o.bench[1]) * 0.12, 2]);
    paths.push(...(o.p ?? []).map(p => { const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); return { n: o.n, pts, parts: [{ k: 'path', a: 0, b: pts.length - 1 }] }; }));
    WORKS.push(o);
  }
  world.clearLanes(lanes); world.treadHikes(paths); PATHS.push(...paths); world.setFloors(floors);
  for (const o of WORKS) {
    const K = KINDS[o.k], top = o.y + K.H + 0.4;
    if (K.shut) world.addSolid(o.x, o.z, Math.sin(o.a), Math.cos(o.a), o.W, o.D, Infinity, top);
    else for (const w of wallsOf(o)) if (!w.door) { const m = [0, 1].map(i => (w.a[i] + w.b[i] + w.A[i] + w.B[i]) / 4), l = Math.max(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), Math.hypot(w.B[0] - w.A[0], w.B[1] - w.A[1])), p = o.F.out(...w.a), q = o.F.out(...w.b), n = Math.hypot(q[0] - p[0], q[1] - p[1]); if (n > 0.02) world.addSolid(...o.F.out(...m), (q[0] - p[0]) / n, (q[1] - p[1]) / n, K.T / 2, l / 2, Infinity, top + Math.abs(o.fall) * o.D); }
    if (o.bench) { const [x, z] = o.bench, a = Math.atan2(o.x - x, o.z - z); world.addSolid(x, z, Math.sin(a), Math.cos(a), 0.8, 0.22, 0.5); }
  }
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
const PALE = [0.62, 0.55, 0.47], soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
// What one is lit with. up: how high the sun is, degrees (null: day and night are off, and it has an evening of its own every six minutes). t: seconds. Evening goes through the four, the morning back.
export function lightNow(o, up, t = 0) {
  const n = up === null ? 1 : soft(-13, -17, up), slow = 1 - Math.cos(t * Math.PI * 2 / 360 + (o.hue ?? 0)), q = up === null ? 1.5 * slow : 3 * Math.max(0, Math.min(1, (8 - up) / 22)) - n * 0.9 * slow;
  const P = HUES[(o.hue ?? 0) % HUES.length], i = Math.min(2, Math.floor(Math.max(0, q))), f = soft(0, 1, Math.max(0, q) - i), pale = up === null ? 0.35 : soft(1, 12, up), open = !!KINDS[o.k].open; let a = mix(P[i][0], P[i + 1][0], f), b = mix(P[i][1], P[i + 1][1], f), k = up === null ? 0.9 : 1 - 0.3 * soft(-8, -16, up);
  if (open) { a = mix(a, PALE, 0.75 * pale); b = mix(b, PALE, 0.6 * pale); k *= 1 - 0.55 * pale; }      // by day the open ones are nearly white, and the sky does it all
  return { a: a.map(v => v * k), b: b.map(v => v * k) };
}
