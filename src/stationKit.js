// What stations are made of: platforms, iron columns, canopies with pointed boards, clocks, lamps, benches, signals, luggage. For the houses' builder (homeMesh.js Kit), in the platform's frame: x along it,
// z toward the train, y 0 the ground. depots.js puts them together, a way for each island. Looks only.
import { rgb, IRON, WOOD, STONE, MODES } from './homeMesh.js';

export const TOP = 0.25;                                // m: the platform's top over the ground, as it always was (floors.js)

// Four walls without a roof. sides as gable()'s: f the platform's side, k the back, l and r the ends.
export function walls(k, { x0, x1, z0, z1, y0 = TOP, e, wall, step = 0.21, lip = 0.028, corner = null, foot = STONE, low = 0.86 }) {
  const w = x1 - x0, d = z1 - z0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  for (const [x, z, yaw, len] of [[xm, z1, 0, w], [xm, z0, Math.PI, w], [x1, zm, Math.PI / 2, d], [x0, zm, -Math.PI / 2, d]]) k.at(x, 0, z, yaw, () => k.courses(y0, e, step, lip, wall, { span: () => [-len / 2, len / 2], low }));
  if (corner !== null) for (const x of [x0, x1]) for (const z of [z0, z1]) k.box(0.2, e - y0, 0.2, corner, x, (e + y0) / 2, z, 'ud');
  if (foot !== null) k.box(w + 0.16, y0 + 1.1, d + 0.16, foot, xm, (y0 - 1.1) / 2, zm, 'd');
}
// A row of pointed boards hung from an eave, from x0 to x1 along x, their tops at y.
export function valance(k, x0, x1, y, z, c, { deep = 0.3, wide = 0.2, c2 = c } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / wide)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w * 0.96, m = (a + b) / 2, q = y - deep * 0.62, col = i % 2 ? c2 : c; k.poly([[a, q, z], [m, y - deep, z], [b, q, z], [b, y, z], [a, y, z]], col); k.poly([[a, y, z - 0.03], [b, y, z - 0.03], [b, q, z - 0.03], [m, y - deep, z - 0.03], [a, q, z - 0.03]], rgb(col, 0.8)); }
}
// A cast iron column with a curved bracket each way along x and z.
export function column(k, x, z, top, c, { r = 0.07, brackets = 'lrf', y = TOP, foot = c } = {}) {
  k.box(0.26, 0.22, 0.26, foot, x, y + 0.11, z, 'd'); k.rod([x, y + 0.2, z], [x, top, z], r, r * 0.8, 8, c, false); k.rod([x, top - 0.72, z], [x, top - 0.64, z], r * 1.7, r * 1.7, 8, c);
  for (const [f, dx, dz] of [['l', -1, 0], ['r', 1, 0], ['f', 0, 1], ['k', 0, -1]]) if (brackets.includes(f)) { let p = null; for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2, o = 0.62 * (1 - Math.cos(t)), q = [x + dx * o, top - 0.64 + 0.6 * Math.sin(t), z + dz * o]; if (p) k.bar(p, q, 0.05, c); p = q; } }
}
// A clock on two sides, hung from (x, y, z) by its top.
export function clock(k, x, y, z, c, { r = 0.32, yaw = Math.PI / 2, hang = 0.3, at = [10, 9] } = {}) {
  k.bar([x, y, z], [x, y - hang, z], 0.05, c);
  k.at(x, y - hang - r, z, yaw, () => {
    for (const t of [0, Math.PI]) k.at(0, 0, 0, t, () => {
      const N = 14, P = R => Array.from({ length: N }, (_, i) => [Math.cos(i / N * Math.PI * 2) * R, Math.sin(i / N * Math.PI * 2) * R, 0.075]), from = k.P.length / 3;
      k.poly(P(r), 0xf4efdf); k.shine('clock', from, Array(k.P.length / 3 - from).fill(0.55), [0, 0, 0.08], r, r, 1.2);
      for (let i = 0; i < 12; i++) k.at(0, 0, 0.08, 0, () => k.box(0.02, i % 3 ? 0.04 : 0.08, 0.006, 0x26241f, 0, r * 0.84, 0, 'kudlr'), 0, i * Math.PI / 6);
      for (const [a, l, w] of [[-(at[0] % 12 + at[1] / 60) * Math.PI / 6, 0.5, 0.034], [-at[1] * Math.PI / 30, 0.78, 0.022]]) k.at(0, 0, 0.09, 0, () => k.box(w, r * l, 0.006, 0x26241f, 0, r * l / 2 - 0.02, 0, 'kud'), 0, a);
    });
    k.ring(r + 0.02, 0.06, 14, c, 0.17);
  });
}
export function lampPost(k, x, z, c, { tall = 2.45, y = TOP, arm = 0 } = {}) {
  k.rod([x, y, z], [x, y + 0.5, z], 0.11, 0.07, 6, c); k.rod([x, y + 0.5, z], [x, y + tall, z], 0.05, 0.04, 6, c, false);
  if (arm) { let p = null; for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI, q = [x + arm * (1 - Math.cos(t)) / 2, y + tall + 0.35 * Math.sin(t), z]; if (p) k.bar(p, q, 0.045, c); p = q; } k.lamp(x + arm, y + tall - 0.14, z, { size: 0.2, tall: 0.24, hood: c, reach: 4.6, power: 1.15 }); }
  else k.lamp(x, y + tall + 0.16, z, { size: 0.22, tall: 0.3, hood: c, reach: 4.6, power: 1.15 });
}
// A bench by the wall, its back to -z.
export function seat(k, x, z, w, c, iron, { y = TOP, back = true } = {}) {
  for (let i = 0; i < 4; i++) k.box(w, 0.035, 0.1, rgb(c, 0.92 + (i % 2) * 0.12), x, y + 0.44, z - 0.17 + i * 0.115);
  if (back) for (let i = 0; i < 3; i++) k.box(w, 0.09, 0.03, rgb(c, 0.95 + (i % 2) * 0.1), x, y + 0.6 + i * 0.13, z - 0.25 - i * 0.02);
  for (const e of [-1, 1]) { k.box(0.05, 0.44, 0.42, iron, x + e * (w / 2 - 0.12), y + 0.22, z); if (back) k.box(0.05, 0.5, 0.05, iron, x + e * (w / 2 - 0.12), y + 0.68, z - 0.27); }
}
const PETALS = [0xe0566a, 0xf2c14e, 0xf4efe4, 0xb668b8, 0xe98a4b];
export function flowers(k, x, z, w, d, y, box, petals = PETALS, { h = 0.34 } = {}) {   // a tub or a box, full
  k.box(w, h, d, box, x, y + h / 2, z, 'd'); k.box(w + 0.06, 0.05, d + 0.06, rgb(box, 1.12), x, y + h, z);
  const n = Math.max(3, Math.round(w * d * 22 + w * 3));
  for (let i = 0; i < n; i++) k.blob(x + (k.r() - 0.5) * (w - 0.08), y + h + 0.06 + k.r() * 0.1, z + (k.r() - 0.5) * (d - 0.08), 0.1 + k.r() * 0.05, 0.1, i % 3 ? petals[(k.r() * petals.length) | 0] : 0x5e7f44, 0.3, 4);
}
export function luggage(k, x, z, y = TOP) {                    // a porter's trolley with somebody's things on it
  k.box(1.5, 0.06, 0.7, WOOD, x, y + 0.42, z); for (const u of [-0.45, 0.45]) for (const v of [-0.36, 0.36]) k.at(x + u, y + 0.2, z + v, 0, () => { k.ring(0.17, 0.04, 9, IRON, 0.05); k.box(0.3, 0.03, 0.02, IRON, 0, 0, 0); k.box(0.03, 0.3, 0.02, IRON, 0, 0, 0); });
  k.bar([x - 0.75, y + 0.42, z], [x - 1.15, y + 0.95, z], 0.05, IRON); k.box(0.05, 0.05, 0.4, IRON, x - 1.15, y + 0.95, z);
  k.box(0.8, 0.42, 0.46, 0x7a4a30, x - 0.2, y + 0.66, z); k.box(0.82, 0.04, 0.48, 0xb48a52, x - 0.2, y + 0.72, z); k.box(0.55, 0.3, 0.36, 0x3f6070, x - 0.15, y + 1.02, z); k.box(0.36, 0.5, 0.4, 0xb5573a, x + 0.45, y + 0.7, z);
}
// A signal on a lattice post: `arm` is lifted (off) or level.
export function signal(k, x, z, c, { tall = 5.2, y = 0, off = true } = {}) {
  k.box(0.2, tall, 0.2, c, x, y + tall / 2, z, 'd'); k.rod([x, y + tall, z], [x, y + tall + 0.45, z], 0.09, 0.01, 6, 0xb83a2e); k.box(0.5, 0.05, 0.05, IRON, x - 0.1, y + tall * 0.5, z);
  k.at(x, y + tall - 0.55, z + 0.13, 0, () => { k.box(1.25, 0.24, 0.03, 0xc23b2c, 0.62, 0, 0); k.box(0.14, 0.245, 0.034, 0xf4efe4, 0.98, 0, 0); k.lamp(-0.18, -0.02, 0.05, { size: 0.12, tall: 0.14, color: MODES.green, reach: 1.4, hang: false }); }, 0, off ? 0.7 : 0);
  for (let i = 0; i < 7; i++) k.box(0.3, 0.03, 0.03, IRON, x, y + 0.5 + i * 0.5, z - 0.14);
}
// The platform: 2 m lengths from a0, each at its own level (ys), a dressed edge and a painted line. from, to: where it goes on beside the house, at the level of that end.
export function platform(k, ys, c, { a0 = -10, from = a0, to = a0 + ys.length * 2, edge = 0xe8e2d2, line = 0xe8c547, joint = 0.9, skirt = rgb(c, 0.75) } = {}) {
  const a1 = a0 + ys.length * 2, parts = ys.map((y, i) => [a0 + i * 2, a0 + i * 2 + 2, y]);
  for (let a = a1; a < to - 0.01; a += 2) parts.push([a, Math.min(to, a + 2), ys.at(-1)]); for (let a = a0; a > from + 0.01; a -= 2) parts.push([Math.max(from, a - 2), a, ys[0]]);
  for (const [l, r, y0] of parts) {
    const w = r - l, x = (l + r) / 2, y = y0 + TOP;
    k.box(w, 1.2, 3.5, skirt, x, y - 0.62, 2.75, 'du');
    for (let u = 0; u < 2; u++) for (let v = 0; v < 3; v++) { const q = rgb(c, joint + k.r() * (1.08 - joint)); k.quad([l + u * w / 2, y, 1 + (v + 1) * 0.96], [l + (u + 1) * w / 2, y, 1 + (v + 1) * 0.96], [l + (u + 1) * w / 2, y, 1 + v * 0.96], [l + u * w / 2, y, 1 + v * 0.96], q); }
    k.box(w - 0.015, 0.16, 0.62, edge, x, y - 0.075, 4.22, 'kd'); k.box(w, 0.012, 0.12, line, x, y + 0.008, 4.02, 'd');
  }
}
// A roof over the platform on two rows of columns, its ridge along it. Open below: nothing hangs under 2.5 m but the clock.
export function canopy(k, x0, x1, { eave = 2.85, ridge = 3.5, z0 = 0.75, z1 = 4.35, posts, iron, roof, trim, under = 0xd9d2bd, val = trim, val2 = val, front = 3.75, rear = 1.35, brackets, deep = 0.3, step = 0.24 }) {
  for (const x of posts) for (const z of [rear, front]) column(k, x, z, eave - 0.05, iron, { brackets: brackets ?? (x === posts[0] && x < x0 + 0.7 ? 'r' : x > x1 - 0.7 ? 'l' : 'lr') });
  for (const z of [rear, front]) k.box(x1 - x0 - 0.3, 0.12, 0.12, iron, (x0 + x1) / 2, eave, z, '');
  const zm = (z0 + z1) / 2, half = (z1 - z0) / 2, xm = (x0 + x1) / 2;
  k.at(0, eave + 0.05, z1, 0, () => k.slope(x0, x1, half, ridge - eave, 0.02, roof, { trim, step, rake: false }));
  k.at(0, eave + 0.05, z0, Math.PI, () => k.slope(-x1, -x0, half, ridge - eave, 0.02, roof, { trim, step, rake: false }));
  k.box(x1 - x0, 0.08, 0.2, rgb(roof, 0.75), xm, ridge + 0.17, zm);
  for (const [x, s] of [[x0, -1], [x1, 1]]) { const a = [x, eave + 0.02, z0], b = [x, eave + 0.02, z1], c = [x, ridge + 0.1, zm]; s > 0 ? k.poly([b, a, c], trim) : k.poly([a, b, c], trim); k.poly(s > 0 ? [a, b, c] : [b, a, c], rgb(under, 0.7)); }
  valance(k, x0, x1, eave + 0.02, z1 + 0.02, val, { c2: val2, deep }); k.at(0, 0, 0, Math.PI, () => valance(k, -x1, -x0, eave + 0.02, -z0 + 0.02, val, { c2: val2, deep }));
  for (const [x, s] of [[x0, -1], [x1, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => valance(k, -half, half, eave + 0.02, 0.02, val, { c2: val2, deep }));
}

// A round window, or the top half of one, in a wall that faces +z, with spokes like a wheel's.
export function fan(k, id, x, y, r, trim, { full = false, spokes = 7, z = 0.04, hub = 0.14, rim = 0.13 } = {}) {
  const N = full ? 24 : 14, P = (R, i, zz) => { const t = i / N * Math.PI * (full ? 2 : 1); return [x + Math.cos(t) * R, y + Math.sin(t) * R, zz]; }, from = k.P.length / 3;
  for (let i = 0; i < N; i++) { const lift = q => rgb(0x31444c, 1 + 1.1 * Math.max(0, (q[1] - y) / r)); k.quad4([x, y, z], P(r, i, z), P(r, i + 1, z), [x, y, z], [rgb(0x3d525b), lift(P(r, i, z)), lift(P(r, i + 1, z)), rgb(0x3d525b)]); }
  k.shine(id, from, Array(k.P.length / 3 - from).fill(0.8), [x, y + (full ? 0 : r / 2), z], r * 1.4, r, 3);
  for (let i = 0; i < N; i++) { const a = P(r, i, z + 0.06), b = P(r, i + 1, z + 0.06), c = P(r + rim, i + 1, z + 0.06), d = P(r + rim, i, z + 0.06); k.quad(a, d, c, b, trim); k.quad(d, P(r + rim, i, 0), P(r + rim, i + 1, 0), c, trim); }
  for (let i = full ? 0 : 1; i < spokes; i++) { const t = i / spokes * Math.PI * (full ? 2 : 1); k.bar([x, y, z + 0.03], [x + Math.cos(t) * r, y + Math.sin(t) * r, z + 0.03], 0.05, trim); }
  if (!full) k.box(r * 2 + rim * 2, 0.12, 0.12, trim, x, y - 0.02, z); k.rod([x, y, z], [x, y, z + 0.1], hub, hub, 10, trim);
}
// A row of n round arches on square piers from x0 to x1, standing on z, `deep` thick.
export function arcade(k, x0, x1, n, z, c, { y0 = TOP, spring = 1.9, top = 3, deep = 0.36, pier = 0.34, cap = rgb(c, 1.12) } = {}) {
  const w = (x1 - x0 - pier) / n, r = (w - pier) / 2, N = 10, F = z + deep / 2, B = z - deep / 2;
  for (let i = 0; i <= n; i++) { const x = x0 + pier / 2 + i * w; k.box(pier, spring - y0 + 0.6, deep, c, x, (spring + y0 - 0.6) / 2, z, 'ud'); k.box(pier + 0.1, 0.1, deep + 0.1, cap, x, spring - 0.05, z); k.box(pier + 0.08, 0.2, deep + 0.08, cap, x, y0 + 0.1, z, 'd'); }
  for (let i = 0; i < n; i++) {
    const m = x0 + pier / 2 + (i + 0.5) * w, P = j => [m - Math.cos(j / N * Math.PI) * r, spring + Math.sin(j / N * Math.PI) * r];
    for (let j = 0; j < N; j++) { const a = P(j), b = P(j + 1); k.quad([a[0], a[1], F], [b[0], b[1], F], [b[0], top, F], [a[0], top, F], c); k.quad([b[0], b[1], B], [a[0], a[1], B], [a[0], top, B], [b[0], top, B], c); k.quad([a[0], a[1], B], [b[0], b[1], B], [b[0], b[1], F], [a[0], a[1], F], rgb(c, 0.7)); }
  }
  for (let i = 0; i <= n; i++) { const x = x0 + pier / 2 + i * w; k.box(pier, top - spring, deep, c, x, (top + spring) / 2, z, 'ud'); }
  k.box(x1 - x0 + 0.1, 0.12, deep + 0.12, cap, (x0 + x1) / 2, top + 0.06, z);
}
// A cypress, or a palm (`fronds`), in the ground beside a house.
export function cypress(k, x, z, h = 6, c = 0x3f5a3a) { k.rod([x, -0.3, z], [x, 0.8, z], 0.12, 0.12, 5, 0x5e4a38, false); k.rod([x, 0.4, z], [x, h * 0.35, z], 0.32, 0.62, 7, rgb(c, 0.85)); k.rod([x, h * 0.35, z], [x, h, z], 0.62, 0.03, 7, c); }
export function palm(k, x, z, h = 5, lean = 0.5, c = 0x6f9a4c) {
  let p = [x, -0.3, z]; for (let i = 1; i <= 5; i++) { const t = i / 5, q = [x + lean * t * t, h * t, z + lean * 0.3 * t * t]; k.rod(p, q, 0.2 - 0.02 * i, 0.19 - 0.02 * i, 6, rgb(0x9a8468, 0.88 + (i % 2) * 0.2), i === 5); p = q; }
  for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2 + 0.2, d = [Math.cos(t), Math.sin(t)], up = 0.35 + (i % 3) * 0.12, L = 1.9; const at = (u, v, y) => [p[0] + d[0] * u - d[1] * v, p[1] + y, p[2] + d[1] * u + d[0] * v]; const A = at(0.05, 0, 0), M = at(L * 0.55, 0, up), E = at(L, 0, up - 0.85); for (const s of [-1, 1]) { const w = at(L * 0.45, s * 0.34, up - 0.16), w2 = at(L * 0.8, s * 0.26, up - 0.62), col = rgb(c, 0.85 + (i % 3) * 0.12); for (const [q, r, u] of [[A, w, M], [w, w2, M], [w2, E, M]]) { k.poly([q, r, u], col); k.poly([u, r, q], rgb(col, 0.8)); } } }
}
// What every platform has: a clock, two benches, two lamps, two boxes of flowers.
export function furnish(k, iron, { bench = 0xa9764a, box = iron, petals, eave = 2.85, clockAt = 7.2, at = [10, 9], lamps = [-9.4, -1], boxes = [7.6, -6.2], seats = [4, -4.2], front = 1.75 } = {}) {
  if (clockAt !== null) clock(k, clockAt, eave, 2.55, iron, { at });
  for (const x of seats) seat(k, x, front, x > 0 ? 2.4 : 1.8, bench, iron); for (const x of boxes) flowers(k, x, 1.45, 1.1, 0.45, TOP, box, petals);
  for (const x of lamps) lampPost(k, x, 1.35, iron, { arm: x < -5 ? 0.6 : 0 });
}
