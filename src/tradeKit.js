// What the shops and sheds of trade.js are drawn with, on top of countryBuildings.js's Kit: a room with a wide way in, its lit inside, a counter, things that turn. Looks only.
import { Kit } from './countryBuildings.js';

export const CREAM = 0xf3e9d2, IRON = 0x2b3033, STEEL = 0x9aa0a6, WOOD = 0xa67c50, PALE = 0xcaa678, DARK = 0x4a3526, BRASS = 0xc79a45, ROPE = 0xd8c7a0, TILE = 0x8c8478;
const { sin, cos, PI, abs } = Math;
export const post = (k, u, v, h, c = WOOD, w = 0.14) => k.box(w, h + 0.6, w, c, u, h / 2 - 0.3, v, { no: 'u' });
// A room's inner walls, lit from inside whenever anybody is in: corners [u, v] in order, seen from within, height h.
export const within = (k, pts, h, color, shine = 0.3) => k.glow('shop', shine, () => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.45)); for (let j = 0; j < n; j++) { const p = t => [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n], [q, r] = [p(j), p(j + 1)], hh = typeof h === 'function' ? [h(...q), h(...r)] : [h, h]; k.quad([q[0], 0, q[1]], [r[0], 0, r[1]], [r[0], hh[1], r[1]], [q[0], hh[0], q[1]], k.tint(color, 0.05)); } } });
// A counter with a front of boards, a till and a bell on it.
export function counter(k, u, v, w, color, top = WOOD) {
  k.box(w, 0.94, 0.5, color, u, 0.47, v, { no: 'u', by: 0.02 }); for (let i = 0; i < Math.round(w / 0.3); i++) k.box(0.02, 0.8, 0.02, DARK, u - w / 2 + (i + 0.5) * 0.3, 0.46, v + 0.255, { no: 'btu' }); k.box(w + 0.16, 0.06, 0.66, top, u, 0.97, v);
  k.box(0.34, 0.2, 0.3, IRON, u - w * 0.34, 1.1, v - 0.06); k.box(0.3, 0.12, 0.05, CREAM, u - w * 0.34, 1.26, v - 0.12, { r: [-0.3, 0, 0] }); k.tub(0.02, 0.06, 0.06, 8, BRASS, u + w * 0.1, 1.03, v + 0.12);
}
export const mug = (k, u, y, v, c) => k.tub(0.045, 0.04, 0.09, 7, c, u, y + 0.045, v, { end: 0x3b2417 });
export const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// One brake arm, `tall` high from its pivot, flat to +z: a foot, a kink, a drilled web, a hook for the cable.
export function arm(k, x, y, z, tallness, color, turn = 0) {
  k.put(x, y, z, [0, 0, turn], () => { const s = tallness; k.beam([0, 0, 0], [0.1 * s, 0.42 * s, 0], 0.075 * s, 0.2 * s, color, { by: 0.04 }); k.beam([0.1 * s, 0.4 * s, 0], [-0.08 * s, 0.98 * s, 0], 0.07 * s, 0.15 * s, color, { by: 0.04 });
    k.tub(0.13 * s, 0.13 * s, 0.13 * s, 9, color, 0, 0, 0, { lie: true, end: STEEL }); k.tub(0.045 * s, 0.045 * s, 0.09 * s, 6, IRON, 0.08 * s, 0.36 * s, 0, { lie: true }); k.tub(0.08 * s, 0.08 * s, 0.1 * s, 8, color, -0.08 * s, 0.98 * s, 0, { lie: true, end: STEEL }); k.box(0.2 * s, 0.09 * s, 0.24 * s, IRON, 0.17 * s, 0.46 * s, 0.06 * s); });
}
// What moves in one: a mesh of its own, that throws no shadow.
export const spun = (seed, draw) => { const k = new Kit(seed); draw(k); const g = k.done('turning'); g.children[0].castShadow = false; return g; };
// A room, half as wide as w and half as deep as d: walls, a way in at the front [half width, height] and maybe one at the back, windows along its sides, a roof if it has a peak, and pale walls inside, lit when anybody is in.
// along: 'z', a gable to the road; 'x', its eaves to the road. windows: [[v along the side, y, width, height]]; panes: the same in the front, [[u, ...]].
export function shell(k, { w, d, eave, peak = eave, along = 'z', wall, color, dv, inner, floor, roof, front, back, windows = [], panes = [], trim = CREAM, shine = 0.28, base = TILE, face = {}, glass = {}, ceiling }) {
  const up = peak > eave, over = (u, v) => !up ? eave : eave + (peak - eave) * (1 - (along === 'z' ? abs(u) / w : abs(v) / d)), line = (L, gable) => up && gable ? [[0, eave], [L / 2, peak], [L, eave]] : eave;
  k.box(w * 2, 1.6, d * 2, base, 0, -0.82, 0, { no: 'u' }); k.glow('shop', 0.12, () => { if (floor) k.boards(-w + 0.05, w - 0.05, -d + 0.05, d - 0.05, 0, floor, { w: 0.3, edge: 0 }); else k.box(w * 2 - 0.1, 0.03, d * 2 - 0.1, 0xb9b3a6, 0, -0.012, 0, { no: 'u' }); });
  for (const [e, way] of [[1, front], [-1, back]]) k.wall([-e * w, e * d], [e * w, e * d], 0, L => {
    k.face(L, -0.4, line(L, along === 'z'), wall, color, [...(way ? [[L / 2 - way[0], -0.4, L / 2 + way[0], way[1]]] : []), ...(e > 0 ? panes : []).map(([u, y, a, b]) => [L / 2 + u - a / 2, y - b / 2, L / 2 + u + a / 2, y + b / 2])], { dv, ...face }); if (e > 0) for (const [u, y, a, b] of panes) k.window('front', L / 2 + u, y, a, b, { trim, ...glass });
    if (way && trim != null) { for (const s of [-1, 1]) k.box(0.16, way[1] + 0.05, 0.16, trim, L / 2 + s * (way[0] + 0.02), way[1] / 2, 0.03); k.box(way[0] * 2 + 0.36, 0.2, 0.18, trim, L / 2, way[1] + 0.06, 0.04); }
  });
  for (const e of [-1, 1]) k.wall([e * w, e * d], [e * w, -e * d], 0, L => { const at = windows.map(([v, y, a, b]) => [L / 2 - e * v, y, a, b]); k.face(L, -0.4, line(L, along === 'x'), wall, color, at.map(([u, y, a, b]) => [u - a / 2, y - b / 2, u + a / 2, y + b / 2]), { dv, ...face }); at.forEach(([u, y, a, b]) => k.window(`side${e}`, u, y, a, b, { trim, ...glass })); });
  const q = w - 0.12, f = d - 0.12; for (const e of [-1, 1]) within(k, [[-e * q, e * f], [-e * q, -e * f]], (u, v) => over(up && along === 'z' ? w : 0, v), inner, shine);
  k.glow('shop', shine, () => { for (const [e, way] of [[1, front], [-1, back]]) { const [g, h] = way ?? [0, 0], z = e * f, top = u => over(along === 'z' ? u : 0, d) - 0.02, n = (a, b, c, m) => { const t = k.tint(inner, 0.03); if (e > 0) k.quad(b, a, m, c, t); else k.quad(a, b, c, m, t); };
    for (const s of [-1, 1]) { const N = 5; for (let i = 0; i < N; i++) { const a = g + (q - g) * i / N, b = g + (q - g) * (i + 1) / N; if (s > 0) n([a, 0, z], [b, 0, z], [b, top(b), z], [a, top(a), z]); else n([-b, 0, z], [-a, 0, z], [-a, top(a), z], [-b, top(b), z]); } }
    if (way) { n([-g, h, z], [0, h, z], [0, top(0), z], [-g, top(g), z]); n([0, h, z], [g, h, z], [g, top(g), z], [0, top(0), z]); } }
    if (ceiling) k.quad([-w, eave - 0.03, -d], [w, eave - 0.03, -d], [w, eave - 0.03, d], [-w, eave - 0.03, d], ceiling); });
  if (up && roof) k.gable({ x0: -w, x1: w, z0: -d, z1: d, along, eave, peak, ...roof });
}
// A lamp on a cord, warm, over a bench or a counter.
export function pendant(k, u, y, v, color = IRON, from = y + 1.2) { k.beam([u, y + 0.1, v], [u, from, v], 0.018, 0.018, IRON); k.tub(0.05, 0.24, 0.17, 10, color, u, y + 0.08, v); k.glow('lamps', 1.2, () => k.lump(0.085, 0xffe3a6, u, y - 0.03, v)); }
// The bin of seconds by the door, its sign, and `what` heaped in it.
export function bin(k, u, v, yaw, ink, what) { k.put(u, 0, v, [0, yaw, 0], () => { k.box(0.95, 0.5, 0.7, WOOD, 0, 0.25, 0, { by: 0.08 }); k.box(0.85, 0.06, 0.6, DARK, 0, 0.48, 0); what(); k.box(0.06, 1.3, 0.06, WOOD, -0.42, 0.65, -0.33); k.board('SECONDS', 0, 1.12, -0.3, 1.05, 0.26, CREAM, ink, { tall: 0.16 }); }); }
