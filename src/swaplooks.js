// How chainrings and chainring bolts with a look of their own are drawn, and the two cranksets that go with them (swapparts.js).
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import { turned, discX, isFine } from './partMesh.js';
import { cut, smooth, circle } from './houses.js';
import { armOf, spider } from './setlooks.js';

const TAU = Math.PI * 2, at2 = (a, r, q = 0) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];
// How many of a thing k times as wide as the web is deep go round.
const round = (r0, r1, k, by = 1) => Math.max(by * 2, Math.round(TAU * (r0 + r1) / 2 / ((r1 - r0) * k) / by) * by);
// A shape in its own square, two across, set in the web at angle a, s big; up is out.
const set = (pts, a, r, s) => pts.map(([x, y]) => at2(a, r + y * s, x * s));
// The lit part of the moon, t from 0 (new) through 0.5 (full) to 1 (new again).
const moon = (t, n = 12) => { const k = Math.cos(t * TAU), s = t <= 0.5 ? 1 : -1, y = i => Math.PI * (i / n - 0.5); return [...Array.from({ length: n + 1 }, (_, i) => [s * Math.cos(y(i)), Math.sin(y(i))]), ...Array.from({ length: n - 1 }, (_, i) => [s * k * Math.cos(y(n - 1 - i)), Math.sin(y(n - 1 - i))])]; };
// Windows cut in the web, between two radii (m).
export const WEBS = {
  grass(r0, r1) { const n = round(r0, r1, r1 - r0 > 0.016 ? 0.95 : 0.62), w = TAU / n * 0.29, lean = Math.min(0.62, (r1 - r0) / r0 * 0.75), m = 5; return Array.from({ length: n }, (_, k) => { const a = k / n * TAU, side = s => Array.from({ length: m + 1 }, (_, i) => { const t = i / m; return at2(a + lean * t * t + s * w * Math.sin(Math.PI * (0.16 + t * 0.78)) ** 0.8, r0 + (r1 - r0) * t); }); return [...side(1), ...side(-1).reverse()]; }); },
  // Scallops along the edge, a drop in each, and a dot where two meet.
  lace(r0, r1) { const n = round(r0, r1, 0.95), h = r1 - r0, w = TAU / n, out = []; for (let k = 0; k < n; k++) { const a = k * w, R = Math.min(h * 0.33, r1 * w * 0.33); out.push([...Array.from({ length: 11 }, (_, i) => { const q = -0.35 + i / 10 * (Math.PI + 0.7); return at2(a, r1 - R + Math.sin(q) * R, Math.cos(q) * R); }), at2(a, r0 + h * 0.12, 0)]); out.push(circle(0, 0, h * 0.13, 10).map(([x, y]) => at2(a + w / 2, r0 + h * 0.34 + y, x))); out.push(circle(0, 0, h * 0.075, 8).map(([x, y]) => at2(a + w / 2, r0 + h * 0.72 + y, x))); } return out; },
  // Thirteen of them, a month round the ring, or two months where the web is narrow; the new moon is a pinhole.
  moons(r0, r1) { const n = 13, two = r1 - r0 > 0.016 ? 1 : 2, r = (r0 + r1) / 2, s = Math.min((r1 - r0) * 0.5, r * TAU / n / two * 0.42); return Array.from({ length: n * two }, (_, q) => { const k = q % n, t = k / n, a = q / n / two * TAU + 0.3; return k === 0 ? circle(0, 0, s * 0.22, 10).map(([x, y]) => at2(a, r + y, x)) : set(moon(0.07 + (t - 1 / n) * 0.86 / (1 - 2 / n)), a, r, s); }); },
  pennant(r0, r1) { const n = round(r0, r1, 0.62, 2), w = TAU / n; return Array.from({ length: n }, (_, k) => { const a = k * w, up = k % 2, wide = w * 0.78; return up ? [at2(a - wide, r0), at2(a + wide, r0), at2(a, r1)] : [at2(a - wide * r0 / r1, r1), at2(a + wide * r0 / r1, r1), at2(a, r0)]; }); },
  // Growth rings: slots that run round, in rows, each row's ends over the last one's middles, none quite the same length.
  growth(r0, r1) { const rows = Math.max(2, Math.round((r1 - r0) / 0.0046)), out = []; for (let j = 0; j < rows; j++) { const r = r0 + (r1 - r0) * (j + 0.5) / rows, h = (r1 - r0) / rows * 0.27, n = 5; for (let k = 0; k < n; k++) { const a = (k + (j % 2) / 2) / n * TAU + j * 0.19, l = TAU / n * (0.36 + 0.06 * Math.sin(k * 2.4 + j * 1.7)), m = 12; out.push([...Array.from({ length: m + 1 }, (_, i) => at2(a - l + 2 * l * i / m, r + h * Math.min(1, Math.sin(Math.PI * i / m) * 4 + 0.15))), ...Array.from({ length: m + 1 }, (_, i) => at2(a + l - 2 * l * i / m, r - h * Math.min(1, Math.sin(Math.PI * i / m) * 4 + 0.15)))]); } } return out; },
  rays(r0, r1) { const n = round(r0, r1, 0.46, 2), w = TAU / n; return Array.from({ length: n }, (_, k) => { const a = k * w, from = k % 2 ? r0 + (r1 - r0) * 0.38 : r0, b = r1 * w * 0.27, c = b * 0.35; return [at2(a, from, -c), at2(a, r1 - b * 0.5, -b), at2(a, r1, -b * 0.45), at2(a, r1, b * 0.45), at2(a, r1 - b * 0.5, b), at2(a, from, c)]; }); },
};
// A chainring bolt's head, looking along x from the drive side (out is -x), its back at x. i: which of the n.
export function boltHead(g, M, part, x, y, z, i = 0, n = 5) {
  const f = isFine(), m = M(part?.color ?? 0xb9bdc4), dark = M(0x111214), acc = M(part?.accent ?? 0x111214), head = part?.head, at = [0, y, z], disc = (q, r, from, thick, seg = 20) => discX(g, q, r, thick, x - from - thick / 2, y, z, f ? seg : 8);
  const flat = (q, pts, from, thick) => cut(g, q, pts, thick, 0.0001, 'yz', [x - from - thick / 2, y, z]);
  const dome = (r, h) => turned(g, m, Array.from({ length: 6 }, (_, k) => { const t = k / 5 * Math.PI / 2; return [x - h * Math.sin(t), r * Math.cos(t)]; }).reverse(), at, f ? 20 : 8);
  if (!head || !f) { discX(g, m, 0.0054, 0.0022, x - 0.0011, y, z, 10); discX(g, dark, 0.002, 0.0012, x - 0.0023, y, z, 6); return; }
  if (head === 'daisy') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; flat(m, circle(Math.cos(a) * 0.0045, Math.sin(a) * 0.0045, 0.00195, 10), 0, 0.0016); } disc(m, 0.0034, 0, 0.0018); disc(acc, 0.0025, 0.0018, 0.0008); disc(dark, 0.0011, 0.0026, 0.0002, 6); }
  else if (head === 'phase') { disc(m, 0.0062, 0, 0.002); disc(acc, 0.0052, 0.002, 0.0003); const t = 0.5 * (i + 1) / n; flat(m, moon(t).map(([a, b]) => [a * 0.0045, b * 0.0045]), 0.0023, 0.0004); }
  else if (head === 'slot') { disc(m, 0.0062, 0, 0.0016); disc(m, 0.0054, 0.0016, 0.0006); flat(M(0x26365c), [[-0.0054, -0.0007], [0.0054, -0.0007], [0.0054, 0.0007], [-0.0054, 0.0007]], 0.0022, 0.0002); }
  else if (head === 'bow') { const a = Math.atan2(y, z), R = p => p.map(([u, w]) => [u * Math.cos(a) - w * Math.sin(a), u * Math.sin(a) + w * Math.cos(a)]); flat(m, R([[-0.0074, -0.0046], [0, -0.0015], [0.0074, -0.0046], [0.0074, 0.0046], [0, 0.0015], [-0.0074, 0.0046]]), 0, 0.0018); disc(acc, 0.0027, 0.0006, 0.002); }
  else if (head === 'acorn') { disc(m, 0.0062, 0, 0.0008); turned(g, m, [[x - 0.0008, 0.0056], [x - 0.0022, 0.0056]], at, 6); turned(g, m, [[x - 0.006, 0.0004], [x - 0.0056, 0.0024], [x - 0.0044, 0.0042], [x - 0.0022, 0.0049]], at, 20); }
  else if (head === 'tube') { turned(g, m, [[x + 0.001, 0.0062], [x - 0.0018, 0.0062], [x - 0.0024, 0.0056], [x - 0.0024, 0.0042], [x + 0.001, 0.0042]], at, 22); disc(dark, 0.0042, 0, 0.0004); }
  else if (head === 'coin') { disc(m, 0.007, 0, 0.0013); turned(g, m, [[x - 0.0013, 0.007], [x - 0.0019, 0.0068], [x - 0.0019, 0.006], [x - 0.0013, 0.0058]], at, 24); disc(dark, 0.0019, 0.0013, 0.0002, 6); }
  else if (head === 'button') { disc(m, 0.0066, 0, 0.0014); turned(g, m, [[x - 0.0014, 0.0066], [x - 0.0022, 0.0062], [x - 0.0022, 0.0052], [x - 0.0014, 0.0048]], at, 22); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) flat(dark, circle(a * 0.0014, b * 0.0014, 0.0007, 8), 0.0014, 0.0002); }
  else if (head === 'candy') { dome(0.0062, 0.003); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; flat(M(0xf3efe6), Array.from({ length: 7 }, (_, j) => at2(a + j * 0.16, 0.0009 + j * 0.0005)).concat(Array.from({ length: 7 }, (_, j) => at2(a + 0.5 + (6 - j) * 0.12, 0.0009 + (6 - j) * 0.0005))), 0.0026, 0.0005); } }
  else if (head === 'molar') { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) flat(m, circle(a * 0.0023, b * 0.0023, 0.0031, 12), 0, 0.0024); disc(dark, 0.0013, 0.0024, 0.0002, 6); }
}

// Long Grass: Meadow's three blades, grown right up the arm. Moonrise: a month's first half, from your shoe up to the axle.
const PEWTER = 0xb4bbb2, BLADE = 0x9fcf86, MOONLIGHT = 0xe6e3d8, NIGHT = 0x2c2645;
const grass = ([x0, y0], [x1, y1], w, n = 12) => { const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t * t, y0 + (y1 - y0) * t, w * (1 - t) ** 0.65 + 0.00012]; }); return [...p.map(([x, y, k]) => [x - k, y]), ...p.map(([x, y, k]) => [x + k, y]).reverse()]; };
const trim = (g, M, c, color) => { turned(g, M(color), [[0.0074, 0.0166], [0.0086, 0.0158], [0.0086, 0.0134], [0.0074, 0.0128]], [0, 0, 0], 28); turned(g, M(color), [[0.0074, 0.0104], [0.0082, 0.0098], [0.0082, 0.0078], [0.0074, 0.0072]], [0, c, 0], 20); };
// A web of the maker's own, with the ring it came on: `web` cut in it, a hub where it meets the arm.
const star = web => (g, { part, M, x, r, from }) => { const m = M(part.color); cut(g, m, circle(0, 0, r + 0.0046, isFine() ? 72 : 30), 0.0058, 0.001, 'yz', [x - 0.0032, 0, 0], WEBS[web](0.0268, r - 0.0014)); turned(g, m, [[from, 0.0175], [from + (x - from) * 0.65, 0.0196], [x - 0.0008, 0.0242]], [0, 0, 0], 28); };
const legs = (...w) => (g, o) => { spider(g, o.alloy, o, ...w); turned(g, o.alloy, [[o.x - 0.0036, 0.012], [o.x - 0.003, 0.0205], [o.x + 0.0066, 0.0225]], [0, 0, 0], 26); };
export const swapHouses = () => ({
  longgrass: {
    face: 0.0078, boss: 0.0084, star: star('grass'), spider: legs(0.0132, 0.0088, 0.0062, 0.002, 0.7),
    arm(g, { M, part, crank: c }) {
      armOf(g, M(part.color), smooth([[0, 0.0202], [0.03, 0.0186], [0.07, 0.016], [c * 0.62, 0.0136], [c * 0.88, 0.0132], [c, 0.0144]]), 0.0132, 0.0026);
      for (const [x, tip, y, w] of [[-0.0058, -0.0092, 0.058, 0.0021], [0.0002, -0.0022, 0.096, 0.0026], [0.0062, 0.0098, 0.044, 0.0021]]) cut(g, M(BLADE), grass([x, c - 0.03], [tip, y], w), 0.0135, 0.0002, 'yz'); trim(g, M, c, PEWTER);
    },
  },
  moonrise: {
    face: 0.0078, boss: 0.0084, star: star('moons'), spider: legs(0.0118, 0.0078, 0.006, 0.002, 0.74),
    arm(g, { M, part, crank: c }) {
      armOf(g, M(part.color), smooth([[0, 0.0198], [0.03, 0.018], [0.07, 0.0152], [c * 0.62, 0.0136], [c * 0.88, 0.0132], [c, 0.0142]]), 0.0132, 0.0026);
      const n = 6; for (let i = 0; i < n; i++) { const y = c - 0.034 - i / (n - 1) * (c - 0.075), s = 0.0072 + i * 0.00042; cut(g, M(NIGHT === part.color ? 0x413868 : 0x1c1c1e), circle(0, y, s, 26), 0.0135, 0.0002, 'yz'); cut(g, M(MOONLIGHT), moon(0.09 + i / (n - 1) * 0.41, 14).map(([a, b]) => [a * s * 0.9, y - b * s * 0.9]), 0.0139, 0.0002, 'yz'); }
      trim(g, M, c, MOONLIGHT);
    },
  },
});
