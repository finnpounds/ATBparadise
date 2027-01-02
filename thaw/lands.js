// What the strange countries do to you: the ice you slide down, balls of water to swim through, reeds that throw you, doors, and the two Amblers that carry you (Finn, 2027-01-02: "more variety, the map's motifs and mechanics are a touch repetitive").
// Where they all are is in planet.js, because the trees and the land have to know; wonders.js draws them. Numbers only here, as in ways.js.
import { ICE, DROPS, REEDS, DOORS, HUSH, TREE, TOWNS, movers, terrain, blocked, clamp, nearer, smooth } from './planet.js';

const TAU = Math.PI * 2;
export const SLIDE = { hill: 25, push: 9, cruise: 15, carve: 24, drag: 0.07, most: 38 };
export const SWIM = { speed: 17, burst: 31, out: 1.18 };
// bend: how far back it can be pulled, as a share of its height; secs: to pull it all the way; soft, hard: how fast it throws you
export const REED = { reach: 2.6, bend: 0.42, secs: 0.75, soft: 21, hard: 47 };

// ---- The reeds ---- the nearest head to your feet; and the one you are looking at, for the hook.
export function reedNear(x, y, z, reach = REED.reach) { if (Math.hypot(x - REEDS.x, z - REEDS.z) > REEDS.r + 8) return null; let best = reach, out = null; for (const s of REEDS.all) { const d = Math.hypot(s.x + s.bx - x, s.z + s.bz - z); if (d < best && Math.abs(y - s.top) < 2.4) { best = d; out = s; } } return out; }
export function reedLook(ex, ey, ez, dx, dy, dz, reach, not) { if (Math.hypot(ex - REEDS.x, ez - REEDS.z) > REEDS.r + reach) return null; let best = 0.07, out = null; for (const s of REEDS.all) { if (s === not) continue; const ax = s.x + s.bx - ex, ay = s.top + 0.4 - ey, az = s.z + s.bz - ez, d = Math.hypot(ax, ay, az); if (d > reach || d < 6) continue; const a = Math.acos(clamp((ax * dx + ay * dy + az * dz) / d, -1, 1)); if (a < best) { best = a; out = { x: s.x, y: s.top + 0.4, z: s.z, d, reed: s }; } } return out; }
// How far its head has come down, bent this much.
export const sag = s => 0.9 * (s.bx * s.bx + s.bz * s.bz) / s.h;

// ---- The doors ---- through one and out of the other, as fast as you went in. Returns how far round you have been turned, or null.
export function through(b, x0, z0, tall = 0) {
  if (Math.hypot(b.x - x0, b.z - z0) > 20) return null;
  for (const d of DOORS) {
    const X = b.x - d.x, Z = b.z - d.z; if (X * X + Z * Z > 400 || b.y < d.y - 1.5 || b.y + tall > d.y + 5.6) continue; const s = Math.sin(d.a), c = Math.cos(d.a), now = X * s + Z * c, was = (x0 - d.x) * s + (z0 - d.z) * c; if (now > 0 === was > 0 || Math.abs(X * c - Z * s) > 2.3) continue;
    const to = d.to, on = now > was ? d.a : d.a + Math.PI, turn = to.a - on, side = clamp(X * Math.cos(on) - Z * Math.sin(on), -1.6, 1.6), S = Math.sin(to.a), C = Math.cos(to.a), vx = b.vx, vz = b.vz;
    b.x = to.x + S * 1.3 + C * side; b.z = to.z + C * 1.3 - S * side; b.y = Math.max(terrain(b.x, b.z), to.y + b.y - d.y); b.vx = vx * Math.cos(turn) + vz * Math.sin(turn); b.vz = vz * Math.cos(turn) - vx * Math.sin(turn); b.heading += turn; return { turn, d };
  } return null;
}

// ---- The Amblers ---- two great slow beasts on very long legs, round and round, with a field on their backs. They carry you as the sky whales do, only they walk.
export const LEG = 34, AMBLERS = [];
// The clearest way round near where one is wanted.
function lane(cx, cz, rx, rz) {
  let best = null, least = 1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const k of [0.85, 1, 1.15]) {
    let bad = 0; const X = cx + i * 18, Z = cz + j * 18, P = []; for (let n = 0; n < 96; n++) { const a = n / 96 * TAU, x = X + Math.cos(a) * rx * k, z = Z + Math.sin(a) * rz * k; let g = 0; for (let q = 0; q < 6; q++) g = Math.max(g, terrain(x + Math.sin(q) * 13, z + Math.cos(q) * 13)); P.push([x, g + LEG, z]); }
    for (let q = 0; q < 30; q++) P.forEach((p, n) => { p[1] = Math.max(p[1], (P[(n + 95) % 96][1] + P[(n + 1) % 96][1]) / 2); }); for (const [x, y, z] of P) { if (blocked(x, z, y - 9, y + 9, 13)) bad++; if (TOWNS.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 12) || Math.hypot(x - TREE.x, z - TREE.z) < 46) bad += 3; } bad += 0.05 * (Math.abs(i) + Math.abs(j)); if (bad < least) { least = bad; best = P; }
  } best.bad = least; return best;
}
for (const [cx, cz, rx, rz, v, hue] of [[250, 300, 130, 90, 3.4, 0], [-180, -40, 120, 110, -3, 1]]) {
  const P = lane(cx, cz, rx, rz), n = P.length, s = [0]; for (let i = 1; i <= n; i++) s.push(s[i - 1] + Math.hypot(P[i % n][0] - P[i - 1][0], P[i % n][2] - P[i - 1][2]));
  const at = u => { u = ((u % s[n]) + s[n]) % s[n]; let i = Math.min(n - 1, Math.floor(u / s[n] * n)); while (s[i] > u) i--; while (s[i + 1] < u) i++; const t = (u - s[i]) / (s[i + 1] - s[i]), a = P[i], b = P[(i + 1) % n]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, Math.atan2((b[0] - a[0]) * Math.sign(v), (b[2] - a[2]) * Math.sign(v))]; };
  AMBLERS.push({ x: 0, z: 0, y1: 0, y0: 0, r: 9.5, vx: 0, vz: 0, u: 0, v, at, hue, bad: P.bad, a: 0, feet: Array.from({ length: 4 }, () => [0, 0, 0]) });
}
movers.push(...AMBLERS);
// Where each foot is: planted where it came down until it is its turn, then up and over to where it will be wanted next.
const PACE = 15; function walk(q, dt) {
  q.u += q.v * dt; const [x, y, z, a] = q.at(q.u), da = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)); q.a += dt ? da * Math.min(1, dt) : da; q.vx = dt ? (x - q.x) / dt : 0; q.vz = dt ? (z - q.z) / dt : 0; if (!dt) q.x = x, q.z = z; else if (Math.hypot(q.vx, q.vz) > 20) q.vx = q.vz = 0; q.x = x; q.z = z; q.y1 = y; q.y0 = y - 9;
  const far = Math.abs(q.u), d = Math.sign(q.v); q.feet.forEach((f, i) => { const ph = far / PACE + [0, 0.5, 0.75, 0.25][i], k = Math.floor(ph), t = ph - k, put = n => { const [fx, , fz, fa] = q.at((n - [0, 0.5, 0.75, 0.25][i] + 0.62) * PACE * d), side = i % 2 ? 7 : -7, on = i < 2 ? 9 : -9, X = fx + Math.sin(fa) * on + Math.cos(fa) * side, Z = fz + Math.cos(fa) * on - Math.sin(fa) * side; return [X, Math.max(terrain(X, Z), -3), Z]; }, A = put(k - 1), B = put(k), w = smooth(0, 0.3, t); for (let j = 0; j < 3; j++) f[j] = A[j] + (B[j] - A[j]) * w; f[1] += 7 * Math.sin(Math.PI * w); f.down = t >= 0.3 && f.t < 0.3; f.t = t; });
}
for (const q of AMBLERS) walk(q, 0);
export function stepLands(dt) {
  for (const q of AMBLERS) walk(q, dt);
  for (const s of REEDS.all) if (!s.held && (s.bx || s.bz)) { for (const [b, v] of [['bx', 'vx'], ['bz', 'vz']]) { s[v] += (-s[b] * 130 - s[v] * 3.2) * dt; s[b] += s[v] * dt; } if (Math.hypot(s.bx, s.bz, s.vx * 0.1, s.vz * 0.1) < 0.02) s.bx = s.bz = s.vx = s.vz = 0; }
}
// Which country you are in, for a word about it the first time.
export function countryAt(x, y, z) { return Math.hypot(x - HUSH.x, z - HUSH.z) < HUSH.r - 12 && y < 150 ? 'hush' : Math.hypot(x - REEDS.x, z - REEDS.z) < REEDS.r - 6 && y < 70 ? 'reeds' : null; }
export const WORDS = { ice: ['The Long Drop', 'Lean on the stick and ride it. Jump off the lip at the end'], drop: ['The Drops', 'Swim where you look. Jump to burst out toward the next one'], hush: ['The Hush', 'Hardly anything weighs anything here. Jump'], reeds: ['The Reeds', 'Land on a top, or hook one. Hold jump to pull it back, let go to fly'], ambler: ['An Ambler', 'It is going round. So are you'], door: ['Through the door', 'It works the other way too'] };
export { ICE, DROPS, REEDS, DOORS, HUSH, nearer };
