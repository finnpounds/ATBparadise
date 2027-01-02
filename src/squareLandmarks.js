// What stands in the Square that a footprint and a height don't say, by hand (squareMesh.js calls it): towers, columns, steps, the
// gate, the statue, the kiosk's roof, and the bridges over the river.
import { STEPS, STAND, CHESS } from './city.js';
const STONE = 0xd9d2c0, WHITE = 0xf0ebdf, BRICK = 0x9a5b4a, IRON = 0x26282b, SLATE = 0x4d5058, COPPER = 0x7fa893, BRONZE = 0x7a6040, GOLD = 0xd9b04a, NONE = [0, 0, 0, 0];

// Things put down round one spot, facing `yaw`: u to its left hand, v the way it faces, up in metres over y.
function kit(to, x, z, yaw, y) {
  const s = Math.sin(yaw), c = Math.cos(yaw), P = (u, v, h) => [x + u * c + v * s, y + h, z - u * s + v * c];
  const K = {
    P, box: (u, v, h, w, tall, d, color, glow = 0) => to.box(...P(u, v, h), w, tall, d, yaw, color, NONE, [glow, 0, 0, 0]),
    // A post, cone or drum of n sides, r0 wide at the foot and r1 at the top.
    drum(u, v, h, tall, r0, r1, n, color, glow = 0, turn = Math.PI / n) { const g = [glow, 0, 0, 0], at = (r, a, q) => P(u + Math.sin(a) * r, v + Math.cos(a) * r, q); for (let i = 0; i < n; i++) { const a = turn + i / n * 6.28319, b = turn + (i + 1) / n * 6.28319; if (r1 > 0.01) { to.quad(at(r0, a, h), at(r0, b, h), at(r1, b, h + tall), at(r1, a, h + tall), color, null, NONE, g); to.tri(at(r1, a, h + tall), at(r1, b, h + tall), P(u, v, h + tall), color, null, NONE, g); } else to.tri(at(r0, a, h), at(r0, b, h), P(u, v, h + tall), color, null, NONE, g); } },
    // A roof with a gable at each end: its ridge runs the way it faces.
    gable(u, v, h, w, tall, d, color, face = color) { const a = w / 2, b = d / 2, q = (x, z, y) => P(u + x, v + z, h + y); to.quad(q(a, b, 0), q(a, -b, 0), q(0, -b, tall), q(0, b, tall), color, null, NONE, NONE); to.quad(q(-a, -b, 0), q(-a, b, 0), q(0, b, tall), q(0, -b, tall), color, null, NONE, NONE); to.tri(q(-a, b, 0), q(a, b, 0), q(0, b, tall), face, null, NONE, NONE); to.tri(q(a, -b, 0), q(-a, -b, 0), q(0, -b, tall), face, null, NONE, NONE); },
    hip(u, v, h, w, tall, d, r, color) { const a = w / 2, b = d / 2, q = (x, z, y) => P(u + x, v + z, h + y); to.quad(q(a, b, 0), q(a, -b, 0), q(0, -r, tall), q(0, r, tall), color, null, NONE, NONE); to.quad(q(-a, -b, 0), q(-a, b, 0), q(0, r, tall), q(0, -r, tall), color, null, NONE, NONE); to.tri(q(-a, b, 0), q(a, b, 0), q(0, r, tall), color, null, NONE, NONE); to.tri(q(a, -b, 0), q(-a, -b, 0), q(0, -r, tall), color, null, NONE, NONE); },
    // Four walls with windows in them, as the houses have: kind and storey as in squareMesh.js.
    hall(u, v, h, w, tall, d, color, kind = 2, storey = 3.5) { if (!h) K.box(u, v, -1.6, w + 0.16, 1.85, d + 0.16, 0xb0aca4); const a = w / 2, b = d / 2, C = [[a, b], [a, -b], [-a, -b], [-a, b]]; for (let i = 0; i < 4; i++) { const p = C[(i + 3) % 4], q = C[i], W = i % 2 ? d : w, at = ([x, z], y) => P(u + x, v + z, h + y); to.quad(at(p, 0), at(q, 0), at(q, tall), at(p, tall), color, null, [[0, 0, W, tall], [W, 0, W, tall], [W, tall, W, tall], [0, tall, W, tall]], [storey, kind, 0.31, 0]); } },
    steps(S) { for (let i = 0; i < S.n; i++) { const h = S.rise * (1 - i / S.n), v = S.deep + S.run * (i + 0.5) / S.n; K.box(0, (S.deep + S.run * (i + 1) / S.n) / 2, -1.3, S.w, h + 1.3 - S.rise / S.n * 0.5, S.deep + S.run * (i + 1) / S.n, i % 2 ? 0xcfc8b6 : 0xd8d1bf); } },
    // A row of columns from u0 to u1.
    columns(n, u0, u1, v, h, tall, r, color = WHITE) { for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * i / (n - 1); K.box(u, v, h, r * 2.5, 0.35, r * 2.5, color); K.drum(u, v, h + 0.35, tall - 0.8, r, r * 0.84, 10, color); K.box(u, v, h + tall - 0.45, r * 2.7, 0.45, r * 2.7, color); } },
  };
  return K;
}
// A white wooden steeple on a square tower s wide: a belfry with openings, an eight-sided lantern, a spire.
function steeple(K, u, v, h, s, tall, cap = SLATE) {
  K.box(u, v, h, s + 0.7, 0.6, s + 0.7, WHITE); K.box(u, v, h + 0.6, s * 0.86, tall * 0.2, s * 0.86, WHITE);
  for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) K.box(u + a * s * 0.431, v + b * s * 0.431, h + 1.4, a ? 0.08 : s * 0.3, tall * 0.13, b ? 0.08 : s * 0.3, 0x3c4a4e);
  for (const a of [-1, 1]) for (const b of [-1, 1]) K.drum(u + a * s * 0.44, v + b * s * 0.44, h + 0.6, tall * 0.27, s * 0.06, 0, 4, WHITE);
  const q = h + 0.6 + tall * 0.2; K.box(u, v, q, s * 0.95, 0.4, s * 0.95, WHITE); K.drum(u, v, q + 0.4, tall * 0.17, s * 0.36, s * 0.34, 8, WHITE); K.drum(u, v, q + 0.9, tall * 0.1, s * 0.365, s * 0.355, 8, 0x59686b, 0.25); K.drum(u, v, q + 0.4 + tall * 0.17, 0.35, s * 0.42, s * 0.42, 8, WHITE); K.drum(u, v, q + 0.75 + tall * 0.17, tall * 0.56, s * 0.33, 0, 8, cap); K.drum(u, v, q + 0.7 + tall * 0.73, 1.6, 0.09, 0.05, 5, GOLD); K.drum(u, v, q + 2.1 + tall * 0.73, 0.5, 0.34, 0, 4, GOLD);
}
// A river house's tower: brick, a white belfry with arches, a coloured dome.
function cupola(K, h, s, tall, dome) {
  K.hall(0, 0, h - 2, s, tall * 0.42 + 2, s, BRICK, 2, 3.6); const q = h + tall * 0.42; K.box(0, 0, q, s + 0.8, 0.5, s + 0.8, WHITE); K.box(0, 0, q + 0.5, s * 0.8, tall * 0.2, s * 0.8, WHITE); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) K.box(a * s * 0.401, b * s * 0.401, q + 1, a ? 0.08 : s * 0.34, tall * 0.14, b ? 0.08 : s * 0.34, 0x46565a);
  const d = q + 0.5 + tall * 0.2; K.box(0, 0, d, s * 0.92, 0.35, s * 0.92, WHITE); K.drum(0, 0, d + 0.35, tall * 0.1, s * 0.36, s * 0.35, 8, WHITE); let r = s * 0.42, y = d + 0.35 + tall * 0.1; for (let i = 0; i < 4; i++) { const r1 = s * 0.42 * Math.cos((i + 1) / 4.4 * 1.57), t = s * 0.44 * (Math.sin((i + 1) / 4.4 * 1.57) - Math.sin(i / 4.4 * 1.57)); K.drum(0, 0, y, t, r, r1, 10, dome); r = r1; y += t; } K.drum(0, 0, y - 0.1, tall * 0.16, s * 0.1, s * 0.09, 8, WHITE); K.drum(0, 0, y - 0.1 + tall * 0.16, tall * 0.12, s * 0.12, 0, 8, dome); K.drum(0, 0, y + tall * 0.27, 1.4, 0.07, 0.04, 5, GOLD);
}

export function landmarks({ C, CITY, of, high, land, BUILDINGS, CROSSINGS, deckAt }) {
  const at = (x, z, yaw, y = high(x, z)) => kit(of(x, z).house, x, z, yaw, y), house = id => { const b = C.buildings.find(q => q.id === id); let y = -Infinity; for (let i = 0; i < b.p.length; i += 2) y = Math.max(y, high(b.p[i] / 10, b.p[i + 1] / 10)); return { b, y, eave: y + b.h }; };
  for (const c of CROSSINGS) if (c.style === 'river') bridge(c, of(c.x, c.z).house, deckAt);
  // The kiosk: a green copper roof with deep eaves and its name standing on the ridge; beside it the way down to trains that no longer stop here.
  { const { eave } = house('357-1'), K = at(0, 0.1, Math.atan2(-0.329, 0.944), eave); K.box(0, 0, -0.1, 10.6, 0.35, 15.4, 0x5f8a78); K.hip(0, 0, 0.25, 10.6, 2.6, 15.4, 3.4, COPPER); K.box(0, 0, 2.6, 0.5, 0.35, 7.2, 0x5f8a78); K.box(0, 0, 2.95, 1.5, 0.9, 1.5, WHITE); K.hip(0, 0, 3.85, 1.9, 0.9, 1.9, 0.1, COPPER); K.drum(0, 0, 4.7, 1.2, 0.05, 0.04, 5, GOLD); }
  { const { y } = house('999-878'), K = at(-10.4, 13.5, 0.5, y); K.drum(0, 0, 3.4, 0.3, 3, 3, 12, 0x3a3d40); K.drum(0, 0, 3.7, 0.5, 1.6, 0.4, 12, 0x5f6a6c); K.box(0, 2.42, 0, 2, 2.5, 0.12, 0x1f2224); K.box(0, 2.5, 2.55, 2.6, 0.5, 0.12, 0xa5342b); for (const e of [-1, 1]) K.box(e * 0.9, 2.52, 2.68, 0.3, 0.24, 0.1, 0xf6d58a, 1); }
  // The library: steps a street wide, twelve columns, a long plain stone brow over them.
  { const S = STEPS[0], K = at(S.x, S.z, S.yaw), top = 17.1; K.steps(S); K.columns(12, -19.4, 19.4, 1.7, S.rise, 11.2, 0.72, 0xe2dbc8); K.box(0, 0.7, S.rise + 11.2, 42, 1.2, 4.6, 0xe2dbc8); K.box(0, 0.6, S.rise + 12.4, 43, 0.5, 5.2, WHITE); K.box(0, 0.4, S.rise + 12.9, 41, 1.4, 4, 0xd6cfbb); for (const e of [-1, 1]) { K.box(e * 21.8, (S.deep + S.run) / 2, -1.3, 1.8, S.rise + 1.9, S.deep + S.run, STONE); K.hall(e * 23.6, -1, 0, 5, top, 5.4, 0x9c5f4c, 5, 7.5); K.box(e * 23.6, -1, top, 5.6, 0.6, 6, WHITE); } for (const u of [-3.5, 0, 3.5]) { K.box(u, 0.1, S.rise, 2.3, 5, 0.3, WHITE); K.box(u, 0.22, S.rise, 1.7, 4.4, 0.2, 0x4a3426); K.box(u, 0.3, S.rise + 3.1, 1.5, 1.1, 0.1, 0xf6d58a, 0.9); } }
  // The church across from it: four white columns, a gable, the steeple that is seen from the hills.
  { const S = STEPS[1], K = at(S.x, S.z, S.yaw), { eave } = house('318-13'), h = eave - high(S.x, S.z); K.steps(S); K.columns(4, -6.2, 6.2, 2.2, S.rise, 9.2, 0.6); K.box(0, 1.2, S.rise + 9.2, 15, 1.1, 3.6, WHITE); K.gable(0, 1.2, S.rise + 10.3, 15.4, 3.4, 3.8, SLATE, WHITE); K.box(0, 0.12, S.rise, 2.4, 4.6, 0.3, WHITE); K.box(0, 0.24, S.rise, 1.9, 4, 0.2, 0x7a2f35); K.hall(0, -6.5, 0, 8.4, h + 11, 8.4, BRICK, 5, 9); steeple(K, 0, -6.5, h + 11, 8.4, 36); }
  // The man himself, in front of University Hall, sitting down with a book. His left shoe is polished by everybody who comes past.
  { const K = at(142.3, -101.8, Math.atan2(-0.975, -0.223)); K.box(0, 0, -0.8, 2.9, 1.1, 3.2, 0xb0aca4); K.box(0, 0, 0.3, 1.9, 1.7, 2.2, 0xc4c0b6); K.box(0, 0, 2, 2.1, 0.18, 2.4, 0xb0aca4); K.box(0, -0.35, 2.18, 1, 0.75, 0.9, BRONZE); K.box(0, -0.78, 2.18, 1.05, 1.9, 0.16, BRONZE); K.box(0, -0.35, 2.9, 0.72, 0.95, 0.5, 0x8a6c48); K.drum(0, -0.3, 3.88, 0.42, 0.2, 0.17, 7, 0x94764f); K.box(0, -0.42, 4, 0.5, 0.35, 0.3, BRONZE); for (const e of [-1, 1]) { K.box(e * 0.2, 0.15, 2.9, 0.26, 0.24, 0.85, 0x8a6c48); K.box(e * 0.2, 0.5, 2.18, 0.22, 0.8, 0.24, 0x8a6c48); K.box(e * 0.2, 0.68, 2.18, 0.2, 0.14, 0.42, e < 0 ? GOLD : BRONZE); K.box(e * 0.47, -0.1, 3.02, 0.17, 0.2, 0.7, 0x8a6c48); } K.box(0.3, 0.2, 3.16, 0.4, 0.06, 0.5, 0x7a6448); }
  // The gate on the avenue: brick piers with stone balls, iron leaves standing open.
  { const K = at(32, -115.6, Math.atan2(-0.98, -0.2)); for (const e of [-1, 1]) { K.box(e * 3.1, 0, -0.2, 1.7, 5.6, 1.7, BRICK); K.box(e * 3.1, 0, 5.4, 2.1, 0.4, 2.1, STONE); K.drum(e * 3.1, 0, 5.8, 0.45, 0.3, 0.55, 8, STONE); K.drum(e * 3.1, 0, 6.25, 0.6, 0.55, 0.2, 8, STONE); K.box(e * 5.2, 0, -0.2, 2.6, 3.6, 0.7, BRICK); K.box(e * 5.2, 0, 3.4, 2.8, 0.25, 0.95, STONE); for (let i = 0; i < 9; i++) K.box(e * 2.2, -0.3 - i * 0.24, 0.1, 0.05, 3 + 0.05 * i, 0.05, IRON); for (const h of [0.35, 2.8]) K.box(e * 2.2, -1.3, h, 0.06, 0.08, 2.2, IRON); } K.box(0, 0, 5.1, 5, 0.12, 0.12, IRON); K.drum(0, 0, 5.2, 1.5, 0.55, 0.05, 8, IRON); K.drum(0, 0, 5.75, 0.5, 0.2, 0.2, 6, 0xf4e6c0, 1); }
  // Memorial Hall: a brick cathedral with no church in it: striped slate, a great square tower.
  { const { eave } = house('266-20'), yaw = Math.atan2(-0.985, -0.172), K = at(321.9, -273.9, yaw, eave), S = 0x5a4c4a, R = 0x8a4f42; K.gable(0, 17, -0.2, 19, 12, 50, S, 0x9c5f4c); K.gable(0, -34, -0.2, 17, 10, 22, S, 0x9c5f4c); K.hall(0, -14, -3, 15, 17, 15, 0x9c5f4c, 5, 8); K.box(0, -14, 14, 16.4, 0.8, 16.4, STONE); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { K.box(a * 7.2, -14 + b * 7.2, -3, 2.2, 21, 2.2, 0x8d5346); K.drum(a * 7.2, -14 + b * 7.2, 18, 5, 1.7, 0, 4, S); } let r = 11, y = 14.8; for (let i = 0; i < 5; i++) { const r1 = r - 1.9; K.drum(0, -14, y, 4.6, r, r1, 4, i % 2 ? R : S); r = r1; y += 4.6; } K.box(0, -14, y, 3, 0.5, 3, GOLD); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { K.box(a * 8.4, -14 + b * 8.4, 15.4, 3.2, 3.6, 3.2, WHITE); K.drum(a * 8.9, -14 + b * 8.9, 16.4, 0.1, 0.1, 0.1, 6, IRON); K.drum(a * 8.4, -14 + b * 8.4, 19, 2.6, 2.6, 0, 4, S); } }
  { const { eave } = house('319-19'), K = at(-38.4, -110.1, Math.atan2(0.987, -0.159), eave); K.hall(0, 21, -10, 7.4, 15, 7.4, 0xcdbb98, 5, 7); steeple(K, 0, 21, 5, 7.4, 27, 0x6a4a42); }
  { const { eave } = house('319-8'), K = at(-139.5, -178.6, Math.atan2(0.537, -0.843) + 1.571, eave); K.hall(0, 0, -10, 7, 16, 7, 0xa9b4ae, 5, 6); K.box(0, 0, 6, 7.8, 0.6, 7.8, WHITE); K.box(0, 0, 6.6, 5, 4, 5, 0xa9b4ae); K.box(0, 0, 7.4, 5.1, 2.2, 1.6, 0x46565a); K.box(0, 0, 7.4, 1.6, 2.2, 5.1, 0x46565a); K.box(0, 0, 10.6, 5.8, 0.4, 5.8, WHITE); K.drum(0, 0, 11, 2.4, 2.6, 0.3, 4, SLATE); K.drum(0, 0, 13.4, 1.4, 0.07, 0.04, 5, GOLD); }
  // The bell tower of the church on Bow Street, on the corner its footprint has for it: brick, open at the bells, a low tiled roof. As high as the City says; its looks are a guess.
  { const K = at(255, 253.8, Math.atan2(-0.419, 0.908)), T = 0xa9644c; K.hall(0, 0, 0, 5.6, 36, 5.6, T, 0, 3); for (const h of [13, 24.5, 36]) K.box(0, 0, h, 6, 0.45, 6, STONE); for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(a * 2.25, b * 2.25, 36.4, 1.1, 5.6, 1.1, T); K.box(0, 0, 36.4, 3.1, 4.9, 3.1, 0x3c4a4e); K.box(0, 0, 42, 6.2, 0.6, 6.2, STONE); K.drum(0, 0, 42.6, 5.2, 4.2, 0, 4, 0x9c5a44); K.drum(0, 0, 47.6, 1.6, 0.07, 0.05, 5, GOLD); }
  // Two plain walls the student leans a bike on: the library's old cellar, bricked up, and the end of Harvard Hall.
  const onWall = (x, z, w, tall, color, more) => { let best = null; for (const o of CITY.houses) for (let r = o.rings[0], i = 0; i < r.length; i += 2) { const ax = r[i], az = r[i + 1], ex = r[(i + 2) % r.length] - ax, ez = r[(i + 3) % r.length] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), qx = ax + ex * t, qz = az + ez * t, d = Math.hypot(x - qx, z - qz); if (!best || d < best[0]) best = [d, qx, qz]; } const [, qx, qz] = best, K = at(qx, qz, Math.atan2(x - qx, z - qz)); K.box(0, 0.02, -0.4, w, tall + 0.4, 0.2, color); K.box(0, 0.05, tall, w + 0.3, 0.22, 0.36, STONE); more?.(K); };
  const S = C.study; if (S) { onWall(S.cellarwall.x, S.cellarwall.z, 7, 3.7, 0xb9ae98, K => { for (const e of [-1, 1]) for (let i = 0; i < 4; i++) K.box(e * (3.1 - (i % 2) * 0.15), 0.06, i * 0.92, 0.75, 0.86, 0.2, 0xc8bea8); }); onWall(S.registrar.x, S.registrar.z, 4.6, 3.5, 0x9a5b4a); }
  for (const [x, z, a] of CHESS) { const K = at(x, z, a); K.box(0, 0, 0, 0.34, 0.7, 0.34, 0xa8a498); K.box(0, 0, 0.7, 0.95, 0.09, 0.95, 0xc4c0b6); for (let i = 0; i < 8; i++) for (let j = i % 2; j < 8; j += 2) K.box(-0.315 + i * 0.09, -0.315 + j * 0.09, 0.79, 0.09, 0.006, 0.09, 0x3a3d40); for (const e of [-1, 1]) { K.box(0, e * 0.85, 0, 0.42, 0.44, 0.42, 0xb0aca4); for (let i = 0; i < 4; i++) K.box(-0.27 + i * 0.17 + dent(i + x) * 0.05, e * (0.2 + dent(i * 3 + x) * 0.1), 0.79, 0.045, 0.1 + dent(i + z) * 0.06, 0.045, e > 0 ? 0xf0ebdf : 0x2a2624); } }
  { const b = BUILDINGS.find(q => q.own === 'observatory'); if (b) { const y = land(b.x, b.z), K = kit(of(b.x, b.z).house, b.x, b.z, 1.571, y); observatory(K); } }
  stadium(of, land);
  for (const [id, x, z, s, tall, dome] of TOWERS) { const { b, eave } = house(id), K = at(x, z, 1.571 + 0.4, eave + (b.up ?? 0) * 0.6); cupola(K, 0, s, tall, dome); }
}
const TOWERS = [['424-3', 38, 338, 8.6, 34, 0x4a7396], ['437-13', -201, 422, 8.2, 32, 0x7fa893], ['513-3', 312, 634, 8.8, 36, 0xa5342b]];   // [house, x, z, how wide, how high, the dome]
const dent = n => { const s = Math.sin(n * 78.2 + 1.3) * 43758.5; return s - Math.floor(s); };
// The Observatory: a stone house with a copper dome, its slit open and the telescope looking out. It faces +v; its door is there.
function observatory(K) {
  K.box(0, 0, -1.2, 8.6, 1.6, 9.6, STONE); K.hall(0, 0, 0.4, 8, 4.6, 9, 0xd9cdb2, 5, 5); K.box(0, 0, 5, 8.8, 0.45, 9.8, WHITE); K.box(0, 4.6, 0, 1.5, 2.6, 0.2, 0x5b3a22); K.box(0, 4.68, 2.75, 1.9, 0.3, 0.4, WHITE); for (const e of [-1, 1]) K.box(e * 1.1, 4.66, 2, 0.2, 0.34, 0.2, 0xf6d58a, 1); K.box(0, 5, -0.1, 2.4, 0.2, 1, STONE);
  K.drum(0, 0, 5.45, 1.5, 3.7, 3.7, 16, 0xd9cdb2); K.drum(0, 0, 6.95, 0.3, 3.95, 3.95, 16, WHITE); let r = 3.75, y = 7.25; for (let i = 0; i < 6; i++) { const a = (i + 1) / 6 * 1.5, r1 = 3.75 * Math.cos(a), t = 3.75 * (Math.sin(a) - Math.sin(a - 0.25)); K.drum(0, 0, y, t, r, r1, 16, i % 2 ? 0x86b09a : COPPER); r = r1; y += t; }
  for (let i = 1; i < 6; i++) { const a = i / 6 * 1.4; K.box(0, 3.78 * Math.cos(a), 7.1 + 3.75 * Math.sin(a), 1, 0.75, 0.5, 0x1f2430); } K.box(0, 3.1, 9.2, 0.55, 0.55, 3.4, 0xe6dfcc); K.box(0, 4.8, 9.12, 0.72, 0.72, 0.5, 0x7a6040);
}
// The stadium's horseshoe, laid as bands of seats over the bank the land has there (STAND in city.js; the generator raises it), and the arcade round the back.
function stadium(of, land) {
  const S = STAND, line = []; for (let v = S.south; v > S.north; v -= 6) line.push([-1, 0, v]); for (let a = 0; a <= 24; a++) line.push([-Math.cos(a / 24 * Math.PI), -Math.sin(a / 24 * Math.PI), S.north]); for (let v = S.north + 6; v <= S.south; v += 6) line.push([1, 0, v]);
  const at = ([a, b, v], d, up = 0) => { const x = S.x + a * (S.half + d), z = S.z + v + b * (S.half + d); return [x, land(x, z) + up, z]; };
  for (let i = 0; i + 1 < line.length; i++) {
    const p = line[i], q = line[i + 1], [mx, , mz] = at(p, 10), to = of(mx, mz).house, aisle = i % 6 === 3;
    for (let d = 0.4; d < 20.5; d += 1.34) { const n = Math.round(d / 1.34); to.quad(at(p, d, 0.06), at(q, d, 0.06), at(q, d + 1.34, 0.06), at(p, d + 1.34, 0.06), aisle ? 0xd8d2c2 : n % 2 ? 0xb9b3a4 : [0xa5544a, 0xb0a998, 0xb0a998][(i >> 1) % 3]); }
    const P = at(p, 20.4), Q = at(q, 20.4), O = at(p, 26.4), R = at(q, 26.4), y = Math.max(P[1], Q[1]) + 0.1, g0 = at(p, 28)[1] - 0.6, g1 = at(q, 28)[1] - 0.6, up = (a, h) => [a[0], h, a[2]], low = (a, g, h) => [a[0], g + h, a[2]];
    to.quad(up(P, y), up(Q, y), up(R, y), up(O, y), 0xc8c2b2); to.quad(low(R, g1, 0), low(O, g0, 0), up(O, y), up(R, y), 0xc2b9a4);
    const mix = (t, h) => [O[0] + (R[0] - O[0]) * t + p[0] * 0.05, h, O[2] + (R[2] - O[2]) * t + p[1] * 0.05], g = Math.max(g0, g1) + 0.6; to.quad(mix(0.8, g), mix(0.2, g), mix(0.2, y - 2.6), mix(0.8, y - 2.6), 0x4a463e); to.tri(mix(0.8, y - 2.6), mix(0.2, y - 2.6), mix(0.5, y - 1.3), 0x4a463e);
  }
  for (const e of [-52, 60]) { const x = S.x, z = S.z + (e < 0 ? -34 : 52), K = kit(of(x, z).house, x, z, 0, land(x, z)); K.box(0, 0, 0, 0.2, 3, 0.2, GOLD); K.box(0, 0, 3, 5.8, 0.16, 0.16, GOLD); for (const u of [-2.9, 2.9]) K.box(u, 0, 3, 0.16, 6, 0.16, GOLD); }
}
// A brick bridge on three arches, the middle one the widest, with a stone string and a parapet of brick and stone.
function bridge(c, to, deckAt) {
  const { len: L, w: W, a, heading } = c, s = Math.sin(heading), k = Math.cos(heading), P = (u, v, y) => [a[0] + s * u + k * v, y, a[1] + k * u - s * v], half = W / 2, foot = 5.5, N = 72;
  const quad = (p, q, r, t, color) => to.quad(t, r, q, p, color);      // the corners below are written the way that faces in
  const arch = [[0.045, 0.3], [0.345, 0.655], [0.7, 0.955]], under = t => { for (const [p, q] of arch) if (t > p && t < q) { const x = (t - (p + q) / 2) / ((q - p) / 2); return Math.sqrt(Math.max(0, 1 - x * x)); } return -1; };
  for (let i = 0; i < N; i++) {
    const u0 = i / N * L, u1 = (i + 1) / N * L, y0 = deckAt(c, u0), y1 = deckAt(c, u1), g0 = under(i / N), g1 = under((i + 1) / N), low = (y, g) => g < 0 ? y - foot : y - foot + g * (foot - 0.75), b0 = low(y0, g0), b1 = low(y1, g1);
    quad(P(u0, half, y0), P(u1, half, y1), P(u1, -half, y1), P(u0, -half, y0), i % 2 ? 0xa9614a : 0xa35b45);                                   // the road over it
    for (const e of [-1, 1]) {
      const v = e * (half + 0.45), q = (y, d, yy, g) => P(y, d, yy);
      const face = [q(u0, v, b0), q(u1, v, b1), q(u1, v, y1 + 0.2), q(u0, v, y0 + 0.2)], cap = [q(u0, v, y0 + 0.2), q(u1, v, y1 + 0.2), q(u1, v, y1 + 0.95), q(u0, v, y0 + 0.95)], top = [q(u0, v, y0 + 0.95), q(u1, v, y1 + 0.95), q(u1, e * half, y1 + 0.95), q(u0, e * half, y0 + 0.95)], inn = [q(u0, e * half, y0), q(u1, e * half, y1), q(u1, e * half, y1 + 0.95), q(u0, e * half, y0 + 0.95)];
      const put = (f, color) => e > 0 ? quad(...f, color) : quad(...[...f].reverse(), color);
      put(face, 0x9c4f3b); put(cap, i % 6 === 0 ? 0xd9d2c0 : 0xa5573f); put(top, 0xd9d2c0); put([...inn].reverse(), 0xa5573f);
      put([q(u0, v + e * 0.06, y0 + 0.02), q(u1, v + e * 0.06, y1 + 0.02), q(u1, v + e * 0.06, y1 + 0.24), q(u0, v + e * 0.06, y0 + 0.24)], 0xd9d2c0);
    }
    if (g0 >= 0 || g1 >= 0) quad(P(u0, -half - 0.45, b0), P(u1, -half - 0.45, b1), P(u1, half + 0.45, b1), P(u0, half + 0.45, b0), 0x7f4234);
  }
}
