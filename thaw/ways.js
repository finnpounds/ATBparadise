// Ways to get about that are fun in themselves (Finn, 2027-01-01: "more fun landscape that improves traversal"): rails to slide along, big flowers that throw you, and two rivers of wind. Numbers only; grow.js draws them, moves.js rides them.
import { TREE, TOWNS, START, SITES, isles, solids, trees, horseWorld, terrain, floorAt, groundAt, blocked, slopeAt, nearer, clamp, ROUND } from './planet.js';
import { ready } from '../robots/lib/grind.js';

const trunks = solids.filter(s => s.top === false); for (const s of trunks) s.off = true;   // trees give way to a rail, not the other way about (see the end)
const garden = isles.find(s => s.name === 'garden'), shelf = isles.find(s => s.name === 'shelf'), T = TREE, rim = (c, a, r, up = 1) => [c.x + Math.sin(a) * r, (c.y1 ?? c.top) + up, c.z + Math.cos(a) * r], to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// A smooth line through points, a point every `step` metres.
function curve(P, step, closed = false) {
  const n = P.length, at = i => P[closed ? (i + n) % n : clamp(i, 0, n - 1)], out = []; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / step)); for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } if (!closed) out.push([...P[n - 1]]); return out;
}
// Lifted clear of everything, and smoothed again after, its ends left where they are. low: how far over the ground; body: how wide it needs the way to be.
function clearOf(L, low, body, hold) {
  const n = L.length, need = ([x, y, z], i) => { let h = Math.max(terrain(x, z), 0) + low * Math.min(1, 0.3 + Math.min(i, n - 1 - i) / 9); for (let k = 0; k < 9; k++) { const q = Math.max(y, h); if (!blocked(x, z, q - 0.6 * body, q + 2.2 + 0.4 * body, body)) break; h = q + 2; } return h; };
  for (let go = 0; go < 14; go++) { let bad = false; for (let i = hold; i < n - hold; i++) { const h = need(L[i], hold ? i : 99); if (h > L[i][1] + 0.01) { L[i][1] = h + 0.8; bad = true; } } if (!bad && go) break; for (let q = 0; q < 2; q++) for (const d of [1, -1]) for (let i = d > 0 ? 1 : n - 2; i > 0 && i < n - 1; i += d) L[i][1] = Math.max(L[i][1], L[i - d][1] - 0.5 * Math.hypot(L[i][0] - L[i - d][0], L[i][2] - L[i - d][2])); for (let q = 0; q < 10; q++) for (let i = 1; i < n - 1; i++) L[i][1] += ((L[i - 1][1] + L[i + 1][1]) / 2 - L[i][1]) * 0.5; }
  for (const d of [1, -1]) for (let i = d > 0 ? 1 : n - 2; i > 0 && i < n - 1; i += d) L[i][1] = Math.min(L[i][1], L[i - d][1] + 0.75 * Math.hypot(L[i][0] - L[i - d][0], L[i][2] - L[i - d][2])); return L;
}
// The line from a to b, swinging side to side `wide` metres, `n` times, and dipping between.
function route(a, b, wide, n, dip = 0) { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), P = [a]; for (let i = 1; i < 9; i++) { const t = i / 9, s = Math.sin(t * Math.PI * n) * wide * Math.sin(Math.PI * t) ** 0.5; P.push([a[0] + dx * t - dz / l * s, a[1] + (b[1] - a[1]) * (t * 0.75 + 0.25 * t * t) - dip * Math.sin(Math.PI * t), a[2] + dz * t + dx / l * s]); } P.push(b); return P; }
const foot = (x, z) => { for (let r = 0; r < 46; r += 2.5) for (let i = 0; i < 10; i++) { const a = i * 0.63 + r, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r, y = terrain(u, v), s = slopeAt(u, v); if (y > 1.6 && Math.hypot(...s) < 0.35 && !blocked(u, v, y + 0.4, y + 60, 7)) return [u, y, v]; } return [x, Math.max(0, terrain(x, z)), z]; }, lift = ([x, y, z], d = 1) => [x, y + d, z];
const town = id => TOWNS.find(t => t.id === id), vantTop = isles.filter(s => s.x < -330 && s.z > 200).sort((a, b) => b.y1 - a.y1)[0], by = (t, from, k = 1.05) => foot(t.x + Math.sin(to(t, from)) * t.r * k, t.z + Math.cos(to(t, from)) * t.r * k);

// ---- The rails ---- { name, pts, s (how far along each is), len, box, tint }
export const RAILS = []; const rail = (name, P, tint, hold = 3) => { const pts = clearOf(curve(P, 1.6), 2.6, 1.1, hold), r = { name, pts, s: [0], tint }; for (let i = 1; i < pts.length; i++) r.s.push(r.s[i - 1] + Math.hypot(...pts[i].map((c, j) => c - pts[i - 1][j]))); r.len = r.s.at(-1); r.box = [0, 1, 2].flatMap(j => [Math.min(...pts.map(p => p[j])), Math.max(...pts.map(p => p[j]))]); RAILS.push(r); return r; };
const TEAL = [0.35, 1.6, 1.5], GOLD = [2.0, 1.25, 0.35], ROSE = [1.9, 0.6, 1.1];
{
  const off = b => rim(T, to(T, b), 17.5, 0.9), camp = lift(foot(START.x - 16, START.z + 6)), G = { x: garden.x, z: garden.z, top: garden.y1 };
  rail('Camp line', [off({ x: 60, z: 180 }), [40, 104, 200], [104, 84, 190], [150, 62, 236], [140, 44, 300], [92, 27, 332], [48, 15, 322], camp], GOLD);
  { const P = [], n = 26; for (let i = 0; i <= n; i++) { const u = i / n, a = 2.4 + u * 15.7, R = 24 - 2 * u; P.push([T.x + Math.sin(a) * R, T.y + 2.5 + (T.top - T.y - 0.5) * u, T.z + Math.cos(a) * R]); } const e = P.at(-1), a = Math.atan2(e[0] - T.x, e[2] - T.z) + 0.35; P.push([T.x + Math.sin(a) * 16.5, T.top + 1, T.z + Math.cos(a) * 16.5]); P[0] = lift(foot(P[0][0], P[0][2])); const r = rail('The corkscrew', P, ROSE, 1e9); r.round = true; }
  rail('The Vant line', route(off(town('vant')), lift(by(town('vant'), T, 1.5)), 34, 3), ROSE);
  rail('The long Ossel line', route(off(town('ossel')), lift(by(town('ossel'), T)), 46, 3), TEAL);
  rail('The Quorum line', route(off(town('quorum')), lift(by(town('quorum'), T)), 40, 4), [1.4, 0.7, 2.0]);
  rail('Garden line', route(off(G), rim(garden, to(garden, T), garden.r - 2, 0.9), 26, 2, 26), GOLD);
  rail('Woodland line', route(rim(garden, to(garden, SITES[4]), garden.r - 2, 0.9), lift(foot(-300, -96)), 30, 3), TEAL);
  rail('Glacier line', route(rim(garden, to(garden, { x: 20, z: -300 }), garden.r - 2, 0.9), lift(foot(36, -268)), 30, 2), [0.6, 1.3, 2.1]);
  rail('Shelf line', route(rim(shelf, to(shelf, { x: 420, z: 30 }), shelf.r - 2, 0.9), lift(foot(430, 30)), 34, 4), GOLD);
  rail('Lagoon run', route(rim(vantTop, to(vantTop, { x: -212, z: 110 }), vantTop.r - 1.5, 0.9), lift(foot(-180, 150)), 40, 3), TEAL);
  rail('Springs line', [lift(foot(262, 206)), ...[[300, 40, 190], [345, 72, 222], [330, 82, 262], [270, 70, 300], [205, 60, 290], [170, 52, 240], [120, 44, 210]], lift(foot(92, 236))], ROSE);
}
export function railAt(r, s) { const P = r.pts; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r.s[m] <= s) a = m; else b = m; } const p = P[a], q = P[b], l = r.s[b] - r.s[a] || 1, t = clamp((s - r.s[a]) / l, 0, 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, (q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l]; }
// The nearest place on any rail to feet at (x, y, z), within `reach`.
export function railNear(x, y, z, reach) {
  let best = reach * reach, out = null; for (const r of RAILS) { const B = r.box; if (x < B[0] - reach || x > B[1] + reach || y < B[2] - reach || y > B[3] + reach || z < B[4] - reach || z > B[5] + reach) continue; const P = r.pts; for (let i = 0; i < P.length - 1; i++) { const p = P[i], ax = x - p[0], ay = y - p[1], az = z - p[2]; if (ax * ax + ay * ay + az * az > (reach + 3) ** 2) continue; const q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], t = clamp((ax * dx + ay * dy + az * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), d = (ax - dx * t) ** 2 + (ay - dy * t) ** 2 + (az - dz * t) ** 2; if (d < best) { best = d; out = { r, s: r.s[i] + t * (r.s[i + 1] - r.s[i]), x: p[0] + dx * t, y: p[1] + dy * t, z: p[2] + dz * t }; } } } return out;
}
// The rail nearest to where you are looking, for the hook.
export function railLook(ex, ey, ez, dx, dy, dz, reach) { let best = 0.05, out = null; for (const r of RAILS) for (let i = 2; i < r.pts.length - 2; i += 2) { const [x, y, z] = r.pts[i], ax = x - ex, ay = y + 0.1 - ey, az = z - ez, d = Math.hypot(ax, ay, az); if (d > reach || d < 6) continue; const a = Math.acos(clamp((ax * dx + ay * dy + az * dz) / d, -1, 1)); if (a < best) { best = a; out = { x, y, z, d, rail: r }; } } return out; }
// The horse slides on them too, by its own rules.
for (const r of RAILS) if (!r.round) horseWorld.GRINDS.push(ready({ kind: 'rail', pts: r.pts.map(p => [...p]), w: 0.16 }));

// ---- The flowers ---- step in and you are thrown. up: how high over the straight line; secs: how long you are in the air
export const FLOWERS = []; {
  const deck = a => rim(T, a, 11, 0), isle = (s, from) => rim(s, to(s, from), s.r * 0.62, 0), near = (x, z) => foot(x, z);
  const add = (a, b) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), f = { x: a[0], y: a[1], z: a[2], to: b, up: 12 + l * 0.13, secs: clamp(1.6 + l / 85, 2, 5), a: Math.atan2(b[0] - a[0], b[2] - a[2]) }; for (let k = 0; k < 12; k++) { let hit = false; for (let i = 3; i < 57 && !hit; i++) { const u = i / 60, x = a[0] + (b[0] - a[0]) * u, y = a[1] + 1 + (b[1] - a[1]) * u + 4 * f.up * u * (1 - u), z = a[2] + (b[2] - a[2]) * u; hit = terrain(x, z) > y || !!blocked(x, z, y, y + 1.8, 0.8); } if (!hit) break; f.up += 7; } FLOWERS.push(f); };
  const both = (a, b) => { add(a, b); };
  both(near(START.x - 4, START.z - 20), deck(1.3)); both(deck(to(T, garden)), isle(garden, T)); both(rim(garden, to(garden, T) + 0.5, garden.r * 0.75, 0), deck(3.6)); both(rim(garden, -2, garden.r * 0.75, 0), near(-286, -110)); both(near(-300, -60), rim(garden, -1.2, garden.r * 0.5, 0)); both(near(70, -214), rim(garden, 2, garden.r * 0.5, 0));
  both(near(248, -44), rim(shelf, 1, shelf.r * 0.4, 0)); both(rim(shelf, 0.6, shelf.r * 0.7, 0), near(200, 90)); both(rim(shelf, -1.5, shelf.r * 0.7, 0), rim(garden, 1.3, garden.r * 0.5, 0)); both(near(-236, 262), rim(vantTop, 1, 3, 0)); both(rim(vantTop, 2, vantTop.r * 0.7, 0), deck(5)); both(near(280, 190), deck(0.4)); both(near(440, 20), near(330, -30)); both(near(-60, -250), rim(garden, 3.1, garden.r * 0.5, 0)); both(deck(to(T, { x: 300, z: 0 })), near(260, -20));
}
// ---- The winds ---- two loops of it, right round the middle of the map. On your wings, under the canopy or on the Manta they carry you.
export const WIND = { r: 10, loops: [[[300, 84, 60], [250, 96, 210], [110, 104, 330], [-60, 104, 350], [-210, 92, 300], [-330, 100, 150], [-390, 84, -20], [-310, 104, -170], [-150, 150, -290], [30, 150, -330], [210, 116, -270], [340, 96, -130]], [[40, 74, 150], [150, 84, 60], [120, 110, -70], [20, 130, -190], [-120, 140, -170], [-190, 112, -40], [-150, 88, 90], [-60, 74, 165]]].map(P => clearOf(curve(P, 7, true), 24, 9, 0)) };
export function windAt(x, y, z) { let best = WIND.r ** 2, out = null; for (const L of WIND.loops) for (let i = 0; i < L.length; i++) { const p = L[i], dx = p[0] - nearer(x, p[0]), dy = p[1] - y, dz = p[2] - nearer(z, p[2]), d = dx * dx + dy * dy + dz * dz; if (d < best) { const q = L[(i + 1) % L.length], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1, t = q.map((c, j) => (c - p[j]) / l), u = dx * t[0] + dy * t[1] + dz * t[2]; best = d; out = { t, off: [dx - t[0] * u, dy - t[1] * u, dz - t[2] * u] }; } } return out; }
// Any tree in the way of a rail, or of a flower or where it throws you, is not there.
{ const near = (x, y, z, t) => Math.hypot(t.x - x, t.z - z) < 1.6 + t.r * 2 && t.y1 + 3 > y && t.y0 < y + 2, R = RAILS.flatMap(r => r.pts.filter((_, i) => i % 2 === 0)), F = FLOWERS.flatMap(f => [[f.x, f.y, f.z], f.to]); for (const t of trunks) if (R.some(p => near(...p, t)) || F.some(p => Math.hypot(p[0] - t.x, p[2] - t.z) < 5 && Math.abs(p[1] - t.y0) < 6)) { const i = trees.findIndex(q => q.x === t.x && q.z === t.z); if (i >= 0) trees.splice(i, 1); } else t.off = false; }
