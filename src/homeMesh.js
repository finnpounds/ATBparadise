// His house, the one the second story starts and ends at: a small two-storey clapboard house a bike nut lives in, with a real room behind the
// front window; the picket fence in front of it; and the builder (`Kit`) it and the street's other houses (townhouses.js) are made with.
//
// One building is one mesh, with its snow a second one that is only there when there is snow. What can shine (windows, lamps, the walls round a
// lamp) carries a `glow` of its own on its corners, added to the light that falls on it, so a window lights up by writing a few numbers and a
// whole street costs no more draw calls lit than dark. Don't put these through bakeFlat: it would drop the glow.
//
// Which way round: the house stands on the south side of its street, so its front faces north. The kitchen has to look out at the hill and the
// lake, south and east, and the back step west at the sunset. `home` is that house. `home-flip` is it in a mirror, for a front facing south.
export const SIZES = {
  home: { w: 11, d: 9, h: 7 }, 'home-flip': { w: 11, d: 9, h: 7 },
};
// In the house's own frame, before `home` is turned about: x is toward the kitchen, front +z. Everything below and in `draw` is laid out so.
const FLOOR = 0.5;
const FLOORS = [
  { x: -3.25, z: 3.1, w: 3.9, d: 1.6, y: FLOOR },                                                    // the porch
  { x: -4.1, z: 4.05, w: 1.7, d: 0.3, y: 0.34 }, { x: -4.1, z: 4.35, w: 1.7, d: 0.3, y: 0.17 },      // and its steps
  { x: -3.9, z: -4.95, w: 1.7, d: 1.3, y: FLOOR },                                                   // the landing at the back
  { x: -3.9, z: -5.75, w: 1.5, d: 0.3, y: 0.34 }, { x: -3.9, z: -6.05, w: 1.5, d: 0.3, y: 0.17 },
];
const SOLIDS = [{ x: -1.6, z: -1, w: 7.2, d: 6.6, h: 7 }, { x: 3.65, z: -1.85, w: 3.3, d: 4.9, h: 4.5 }, { x: 3.7, z: 0.95, w: 2, d: 0.7, h: 0.95 }];
// Places about the house the story may want: where to stand to look in, the empty stand in the yard, his chair, the step to sit on, where the wire comes in.
const SPOTS = {
  look: { x: 0.55, y: 0, z: 3.85, yaw: Math.PI }, stand: { x: 3.7, y: 0, z: 2.9, yaw: Math.PI / 2 }, chair: { x: 0.1, y: FLOOR, z: 0.75, yaw: 0.62 },
  step: { x: -3.9, y: FLOOR, z: -5.4, yaw: Math.PI }, porch: { x: -3.2, y: FLOOR, z: 3.2, yaw: 0 }, sink: { x: 3.5, y: FLOOR, z: -3.25, yaw: Math.PI },
  door: { x: -4.1, y: FLOOR, z: 2.3, yaw: 0 }, wire: { x: 2, y: 5.0, z: 2.45, yaw: 0 }, monitor: { x: 0.95, y: 1.45, z: 1.75, yaw: -2.4 },
};

import * as THREE from 'three';
import { HYGGE, PANE as ROOMS, paneAt, hash } from './hygge.js';

// ---- the builder ----
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const seen = new Map();
export const rgb = (c, k = 1) => {                     // a colour as three linear numbers, k times as light
  if (Array.isArray(c)) return k === 1 ? c : c.map(q => q * k);
  let q = seen.get(c);
  if (!q) { const t = new THREE.Color(c); seen.set(c, q = [t.r, t.g, t.b]); }
  return k === 1 ? q : q.map(v => v * k);
};
export const dice = seed => { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

const glowing = (more = {}) => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...more });
  m.onBeforeCompile = function (shader, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, shader, renderer);          // sky.js gives every material the light there
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow;\nvarying vec3 vGlow;\n' + ROOMS.vertex).replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;' + ROOMS.set); Object.assign(shader.uniforms, HYGGE);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;\n' + ROOMS.fragment).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 hyLit = vGlow * 1.6; if (vPaneIs.x > 0.5 && vGlow.r > 0.03 && vGlow.b < 0.5 * vGlow.r && vGlow.b > 0.13 * vGlow.r) hyLit = hyRoom(vPaneAt, vPaneIs) * vGlow.r * 1.7; totalEmissiveRadiance += hyLit;');      // lamplight is a room with a lamp in it (hygge.js); a screen, a candle or a story's own light stays as it was
  };
  m.customProgramCacheKey = () => 'house-glow';
  m.dispose = () => {};                                // shared by every house
  return m;
};
let WALLS = null, SNOW = null;
const walls = () => WALLS ??= glowing(), snowy = () => SNOW ??= Object.assign(new THREE.MeshLambertMaterial({ color: 0xf1f5fb, flatShading: true }), { dispose() {} });

export const WHITE = 0xe9e5da, IRON = 0x2f3536, WOOD = 0x7a5a3e, STONE = 0x8f8a7e;
const PANE = [rgb(0x31444c), rgb(0x31444c), rgb(0x8ea6b0), rgb(0x8ea6b0)];          // glass by day: dark low down, sky in the top of it
// What a window can shine with. The numbers are light, not paint.
export const MODES = { dark: null, lit: [1, 0.56, 0.2], green: [0.1, 1, 0.26], candle: [0.42, 0.17, 0.035], screen: [0.3, 0.52, 0.95] };

export class Kit {
  constructor(seed = 1, flip = false) {
    this.r = dice(seed); this.P = []; this.C = []; this.P2 = []; this.C2 = []; this.S = []; this.L = []; this.boards = [];
    this.m = new THREE.Matrix4(); if (flip) this.m.makeScale(-1, 1, 1);
    this.flip = flip; this.sources = []; this.windows = []; this.marks = []; this.doors = [];
  }
  // Everything fn makes stands at x, y, z, turned by yaw, then tipped back by `tilt` and over by `roll`.
  at(x, y, z, yaw, fn, tilt = 0, roll = 0) {
    const was = this.m;
    this.m = was.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, roll, 'YXZ')).setPosition(x, y, z));
    fn(); this.m = was; return this;
  }
  where(x, y, z) { return V(x, y, z).applyMatrix4(this.m); }
  put(x, y, z, c) { const e = this.m.elements; this.P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); this.C.push(c[0], c[1], c[2]); }
  tri(a, b, d, c, c2 = c, c3 = c) {                    // corners the way a clock doesn't go, seen from outside
    this.put(...a, c);
    if (this.flip) { this.put(...d, c3); this.put(...b, c2); } else { this.put(...b, c2); this.put(...d, c3); }
  }
  quad(a, b, d, e, c) { c = rgb(c); this.tri(a, b, d, c); this.tri(a, d, e, c); }
  quad4(a, b, d, e, cs) { this.tri(a, b, d, cs[0], cs[1], cs[2]); this.tri(a, d, e, cs[0], cs[2], cs[3]); }
  poly(pts, c) { c = rgb(c); for (let i = 2; i < pts.length; i++) this.tri(pts[0], pts[i - 1], pts[i], c); }
  // A box about its middle. `no` names sides left out: u up, d down, f front (+z), k back, r right, l left.
  box(w, h, d, c, x, y, z, no = '') {
    c = rgb(c); const X = x + w / 2, x0 = x - w / 2, Y = y + h / 2, y0 = y - h / 2, Z = z + d / 2, z0 = z - d / 2;
    if (!no.includes('f')) this.quad([x0, y0, Z], [X, y0, Z], [X, Y, Z], [x0, Y, Z], c);
    if (!no.includes('k')) this.quad([X, y0, z0], [x0, y0, z0], [x0, Y, z0], [X, Y, z0], c);
    if (!no.includes('r')) this.quad([X, y0, Z], [X, y0, z0], [X, Y, z0], [X, Y, Z], c);
    if (!no.includes('l')) this.quad([x0, y0, z0], [x0, y0, Z], [x0, Y, Z], [x0, Y, z0], c);
    if (!no.includes('u')) this.quad([x0, Y, Z], [X, Y, Z], [X, Y, z0], [x0, Y, z0], c);
    if (!no.includes('d')) this.quad([x0, y0, z0], [X, y0, z0], [X, y0, Z], [x0, y0, Z], c);
  }
  // A round bar from p to q, thinner or fatter at the end; n of 4 is a square one, set by its corners.
  rod(p, q, r0, r1, n, c, ends = true) {
    c = rgb(c); const a = V(...p), b = V(...q), z = b.clone().sub(a).normalize(), x = Math.abs(z.y) > 0.99 ? V(1, 0, 0) : V(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), A = [], B = [];
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * Math.PI * 2, o = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)); A.push(a.clone().addScaledVector(o, r0).toArray()); B.push(b.clone().addScaledVector(o, r1).toArray()); }
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; this.quad(A[k], A[j], B[j], B[k], c); }
    if (ends) { this.poly(B, c); this.poly(A.slice().reverse(), c); }
  }
  bar(p, q, t, c, ends = false) { this.rod(p, q, t * 0.707, t * 0.707, 4, c, ends); }
  ring(r, t, n, c, w = t) {                            // a hoop standing in x and y, its section square
    c = rgb(c);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, b = (k + 1) / n * Math.PI * 2, P = (R, q, z) => [Math.cos(q) * R, Math.sin(q) * R, z], o = r + t / 2, i = r - t / 2, h = w / 2;
      this.quad(P(o, a, h), P(o, b, h), P(i, b, h), P(i, a, h), c); this.quad(P(i, a, -h), P(i, b, -h), P(o, b, -h), P(o, a, -h), c);
      this.quad(P(o, a, -h), P(o, b, -h), P(o, b, h), P(o, a, h), c); this.quad(P(i, b, -h), P(i, a, -h), P(i, a, h), P(i, b, h), c);
    }
  }
  blob(x, y, z, rx, ry, c, rough = 0.18, n = 6) {      // a bush, a cushion, a pumpkin: two rings and two ends, pushed about
    const ring = (h, r) => Array.from({ length: n }, (_, k) => { const t = (k + h) / n * Math.PI * 2, q = r * (1 + (this.r() - 0.5) * 2 * rough); return [x + Math.cos(t) * q * rx, y + h * ry + (this.r() - 0.5) * rough * ry, z - Math.sin(t) * q * rx]; });
    const A = ring(-0.45, 0.88), B = ring(0.4, 0.9), top = [x, y + ry, z], low = [x, y - ry, z], dim = rgb(c, 0.72), mid = rgb(c, 0.9); c = rgb(c);
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; this.tri(low, A[j], A[k], dim); this.tri(A[k], A[j], B[k], mid); this.tri(A[j], B[j], B[k], mid); this.tri(B[k], B[j], top, c); }
  }
  // Boards or shingles over a wall standing on x with its face to +z: each course leans out at its foot over the one below. span(y) is
  // how far the wall reaches at that height; holes are [x0, x1, y0, y1]; `seg` cuts long boards, so light from a lamp can fall off along one.
  courses(y0, y1, step, lip, c, { span, holes = [], seg = 99, mix = 0.03, low = 1 } = {}) {
    const n = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / n;
    for (let k = 0; k < n; k++) {
      const a = y0 + k * h, b = a + h, A = span(a), B = span(b), cut = holes.filter(q => q[2] < b - 0.02 && q[3] > a + 0.02), tuck = k < n - 1 ? h * 0.28 : 0;     // each goes up behind the next, or low sun comes through
      let parts = [[A[0], A[1], B[0], B[1]]];
      for (const q of cut) parts = parts.flatMap(p => q[1] <= p[0] || q[0] >= p[1] ? [p] : [[p[0], q[0], p[2], q[0]], [q[1], p[1], q[1], p[3]]].filter(s => s[1] - s[0] > 0.01));
      for (const [l0, r0, l1, r1] of parts) {
        const m = Math.max(1, Math.ceil((r0 - l0) / seg - 0.2)), base = typeof c === 'function' ? c(a) : c;           // a wall can change colour part way up
        for (let i = 0; i < m; i++) {
          const L = t => l0 + (r0 - l0) * t, U = t => l1 + (r1 - l1) * t, s = i / m, e = (i + 1) / m, q = rgb(base, (k === 0 ? low : 1) * (1 + (this.r() - 0.5) * 2 * mix));
          this.boards.push(this.P.length / 9, this.P.length / 9 + 1);                // these stay however far off the house is (coarse.js)
          this.quad([L(s), a, lip], [L(e), a, lip], [U(e), b + tuck, 0.001], [U(s), b + tuck, 0.001], q);
          this.under(() => this.quad([L(s), a, 0], [L(e), a, 0], [L(e), a, lip], [L(s), a, lip], rgb(q, 0.62)));
        }
      }
    }
  }
  // The dark undersides of boards and shingles go last in the mesh and are left out of the sun's shadow map: a lip of an inch is less than a
  // dot of it, and came out as scallops all over a sunny wall.
  under(fn) { const { P, C } = this; this.P = this.P2; this.C = this.C2; fn(); this.P = P; this.C = C; }
  // ---- snow: corners that rise from where they lie on `base` by `lift` as it gets deeper ----
  flake(pts) {                                         // [x, y, z, how far up it goes along the face's own up]
    const e = this.m.elements, up = [e[4], e[5], e[6]], z = [e[8], e[9], e[10]], n = this.along === 'z' ? z : up;
    const one = q => { const p = this.where(q[0], q[1], q[2]); this.S.push(p.x, p.y, p.z); this.L.push(n[0] * q[3], n[1] * q[3], n[2] * q[3]); };
    const go = (a, b, c) => { one(a); if (this.flip) { one(c); one(b); } else { one(b); one(c); } };
    go(pts[0], pts[1], pts[2]); if (pts[3]) go(pts[0], pts[2], pts[3]);
  }
  drift(w, d, x, y, z, t = 0.12) {                     // a little heap on something flat
    const X = w / 2, Z = d / 2, i = Math.min(0.05, w / 5, d / 5), lo = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]].map(([a, b]) => [x + a, y, z + b, 0]);
    const hi = [[-X + i, Z - i], [X - i, Z - i], [X - i, -Z + i], [-X + i, -Z + i]].map(([a, b]) => [x + a, y + 0.004, z + b, t * (0.85 + this.r() * 0.3)]);
    this.flake(hi); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; this.flake([lo[k], lo[j], hi[j], hi[k]]); }
  }
  blanket(L, span, t = 0.2) {                          // over a roof's slope, which stands on x and climbs along y: a rounded, uneven edge along the eave
    this.along = 'z';
    const [a0, a1] = span(0), n = Math.max(2, Math.round((a1 - a0) / 1.1)), vs = [-0.07, 0.16, L * 0.45, L], up = [0.35, 0.95, 1, 0.8];
    const grid = Array.from({ length: n + 1 }, (_, i) => { const j = this.r(), s = i / n; return vs.map((v, k) => { const [l, r] = span(Math.max(0, v)); return [l + (r - l) * s, v - (k ? 0 : j * 0.08), 0.02, t * up[k] * (0.8 + 0.4 * (k < 3 ? this.r() : 0.5))]; }); });
    const flat = q => [q[0], q[1], q[2], 0];
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) this.flake([grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]]); this.flake([flat(grid[i][0]), flat(grid[i + 1][0]), grid[i + 1][0], grid[i][0]]); }
    for (let k = 0; k < 3; k++) { this.flake([flat(grid[0][k + 1]), flat(grid[0][k]), grid[0][k], grid[0][k + 1]]); this.flake([flat(grid[n][k]), flat(grid[n][k + 1]), grid[n][k + 1], grid[n][k]]); }
    this.along = null;
  }
  // ---- parts of a house ----
  // One slope of a roof. Call it at the wall's top, facing out: `run` metres in and `rise` up to the ridge, `over` past the wall.
  slope(x0, x1, run, rise, over, c, { taper = 0, trim = WHITE, step = 0.3, rake = true, snow = true, thick = 0.13, gutter = false, rakes = 'lr' } = {}) {
    const p = Math.atan2(rise, run), L = Math.hypot(run, rise) + over;
    this.at(0, -over * Math.sin(p), over * Math.cos(p), 0, () => {
      const span = v => [x0 + taper * v / L, x1 - taper * v / L];
      this.at(0, 0, thick, 0, () => {
        this.courses(0, L, step, 0.03, c, { span, seg: 2.1, mix: 0.09 });
        if (snow) this.blanket(L, span);
      });
      this.quad([x1, 0, 0], [x0, 0, 0], [x0 + taper, L, 0], [x1 - taper, L, 0], rgb(trim, 0.8));                 // the boards under it
      this.box(x1 - x0, 0.02, thick, trim, (x0 + x1) / 2, 0, thick / 2);
      if (rake && !taper) for (const [e, x] of [['l', x0], ['r', x1]]) if (rakes.includes(e)) this.box(0.045, L, thick + 0.09, trim, x + (e === 'l' ? -0.01 : 0.01), L / 2, thick / 2 - 0.035, 'u');
    }, p - Math.PI / 2);
    const y = -over * Math.sin(p), z = over * Math.cos(p) + thick * Math.sin(p) * 0.4;
    this.box(x1 - x0, 0.15, 0.035, trim, (x0 + x1) / 2, y + 0.045, z, 'k');                                         // fascia
    if (gutter) { this.box(x1 - x0 + 0.04, 0.1, 0.12, trim, (x0 + x1) / 2, y + 0.05, z + 0.075, 'uk'); this.quad([x0, y + 0.07, z + 0.12], [x1, y + 0.07, z + 0.12], [x1, y + 0.07, z + 0.02], [x0, y + 0.07, z + 0.02], 0x3a3a36); }
  }
  // A block with a gabled roof, its ridge along x. e and eb are the front and back eaves' heights, r the ridge's, zr where the ridge is.
  gable({ x0, x1, z0, z1, y0 = 0.4, e, eb = e, r, zr = (z0 + z1) / 2, over = 0.35, rake = 0.3, wall, roof, trim = WHITE, holes = {}, sides = 'fklr', step = 0.21, foot = STONE, seg = 99, corners = true, gutter = false, snow = true, ridge = true, rakes }) {
    const w = x1 - x0, xm = (x0 + x1) / 2, board = { step, lip: 0.028 }, [rl, rr] = Array.isArray(rake) ? rake : [rake, rake];        // rake: how far the roof runs on past each end
    const face = (h, o) => this.courses(y0, h, board.step, board.lip, wall, { low: 0.86, ...o });
    if (sides.includes('f')) this.at(xm, 0, z1, 0, () => face(e, { span: () => [-w / 2, w / 2], holes: holes.f, seg }));
    if (sides.includes('k')) this.at(xm, 0, z0, Math.PI, () => face(eb, { span: () => [-w / 2, w / 2], holes: holes.k, seg }));
    const zf = y => y <= e ? z1 : z1 - (y - e) / (r - e) * (z1 - zr), zb = y => y <= eb ? z0 : z0 + (y - eb) / (r - eb) * (zr - z0);
    if (sides.includes('r')) this.at(x1, 0, 0, Math.PI / 2, () => face(r, { span: y => [-zf(y), -zb(y)], holes: holes.r, seg }));
    if (sides.includes('l')) this.at(x0, 0, 0, -Math.PI / 2, () => face(r, { span: y => [zb(y), zf(y)], holes: holes.l, seg }));
    if (corners) for (const [x, sx, s] of [[x0, -1, 'l'], [x1, 1, 'r']]) if (sides.includes(s)) {
      if (sides.includes('f')) this.box(0.15, e - y0, 0.15, trim, x - sx * 0.03, (e + y0) / 2, z1 - 0.03, 'ud');
      if (sides.includes('k')) this.box(0.15, eb - y0, 0.15, trim, x - sx * 0.03, (eb + y0) / 2, z0 + 0.03, 'ud');
    }
    if (foot != null) {
      const d = z1 - z0, zm = (z0 + z1) / 2; this.box(w - 0.06, y0 + 0.7, d - 0.06, foot, xm, (y0 - 0.7) / 2, zm, 'ud');
      this.box(w + 0.07, 0.1, d + 0.07, rgb(trim, 0.92), xm, y0, zm, 'd');
      for (let k = 0; k < w * 1.6; k++) { const u = x0 + 0.3 + this.r() * (w - 0.9), h = 0.12 + this.r() * 0.1; this.box(0.3 + this.r() * 0.3, h, 0.05, rgb(foot, 0.75 + this.r() * 0.5), u, 0.05 + this.r() * (y0 - 0.2), z1 - 0.03, 'kud'); }
    }
    this.at(0, e, z1, 0, () => this.slope(x0 - rl, x1 + rr, z1 - zr, r - e, over, roof, { trim, gutter, snow, rakes }));
    this.at(0, eb, z0, Math.PI, () => this.slope(-x1 - rr, -x0 + rl, zr - z0, r - eb, over, roof, { trim, gutter, snow, rakes: rakes && { l: 'r', r: 'l' }[rakes] }));
    if (ridge) this.box(w + rl + rr, 0.07, 0.2, rgb(roof, 0.8), xm + (rr - rl) / 2, r + 0.16, zr, 'd');
  }
  hip({ x0, x1, z0, z1, e, r, over = 0.5, roof, trim = WHITE, gutter = false }) {                    // four slopes to a short ridge or a point
    const w = x1 - x0, d = z1 - z0, run = Math.min(w, d) / 2, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, p = Math.atan2(r - e, run), t = run + over * Math.cos(p);
    for (const [yaw, len, out] of [[0, w, d / 2], [Math.PI, w, d / 2], [Math.PI / 2, d, w / 2], [-Math.PI / 2, d, w / 2]]) this.at(xm, e, zm, yaw, () => this.at(0, 0, out, 0, () => { const o = over * Math.cos(p); this.slope(-len / 2 - o, len / 2 + o, run, r - e, over, roof, { taper: t, trim, gutter }); }));
    const o = over * Math.cos(p), y = e - over * Math.sin(p) + 0.14, X = w / 2 - run, Z = d / 2 - run;
    for (const i of [-1, 1]) for (const k of [-1, 1]) this.bar([xm + i * (w / 2 + o), y, zm + k * (d / 2 + o)], [xm + i * X, r + 0.15, zm + k * Z], 0.12, rgb(roof, 0.8));
    if (X > 0.1 || Z > 0.1) this.box(X * 2 + 0.15, 0.09, Z * 2 + 0.15, rgb(roof, 0.8), xm, r + 0.16, zm, 'd');
  }
  // A window in a wall that stands on x facing +z: casing, sill, sashes, glass; drawn curtains, a plant, the back of a chair.
  window(id, x, y, w, h, { trim = WHITE, sash = trim, over = 1, shut, box, curtain, chair, plant, shade = 0, glass = true, bars = true, head = true, spill = 1.3, slat = false } = {}) {
    const W = w / 2, H = h / 2, c = 0.1;
    this.at(x, y, 0, 0, () => {
      for (const e of [-1, 1]) this.box(c, h, 0.1, trim, e * (W + c / 2), 0, 0.04, 'kud');
      this.box(w + c * 2, head ? 0.14 : c, 0.1, trim, 0, H + (head ? 0.07 : c / 2), 0.04, 'k');
      if (head) this.box(w + c * 2 + 0.08, 0.035, 0.15, trim, 0, H + 0.155, 0.065, 'k');
      this.box(w + c * 2 + 0.08, 0.06, 0.19, trim, 0, -H - 0.03, 0.085, 'k'); this.drift(w + c * 2, 0.15, 0, -H, 0.1, 0.1);
      if (bars) {
        this.box(w, 0.05, 0.035, sash, 0, 0.01, 0.06, 'k');
        for (let k = 1; k <= over; k++) this.box(0.026, H, 0.02, sash, -W + w * k / (over + 1), H / 2, 0.05, 'kud');
        for (const e of [-1, 1]) this.box(0.035, h, 0.025, sash, e * (W - 0.017), 0, 0.05, 'kud');
      }
      if (shut != null) for (const e of [-1, 1]) this.at(e * (W + c + 0.21), 0, 0.045, 0, () => {
        this.box(0.36, h + 0.06, 0.04, shut, 0, 0, 0, 'k');
        for (const k of [-1, 1]) this.quad([-0.12, k * H / 2 - H * 0.4, 0.022], [0.12, k * H / 2 - H * 0.4, 0.022], [0.12, k * H / 2 + H * 0.4, 0.022], [-0.12, k * H / 2 + H * 0.4, 0.022], rgb(shut, 0.72));
      }, 0, slat && e > 0 ? 0.05 : 0);
      if (box != null) { this.box(w + 0.1, 0.18, 0.2, box, 0, -H - 0.15, 0.2, 'k'); for (let k = 0; k < w * 5; k++) this.blob(-W + (k + 0.5) / 5, -H - 0.02 + this.r() * 0.05, 0.2, 0.1, 0.09, this.r() < 0.5 ? 0x5e7f44 : FLOWERS[(this.r() * 5) | 0], 0.3, 4); }
      if (glass) this.pane(id, -W, W, -H, H, { curtain, chair, plant, shade, spill });
    });
  }
  // The glass itself, which is what lights up. `of` groups several under one id.
  pane(id, x0, x1, y0, y1, { curtain, chair, plant, shade = 0, z = 0.034, spill = 1.3 } = {}) {
    const from = this.P.length / 3, weigh = [], w = x1 - x0, h = y1 - y0;
    const part = (a, b, p, q, cs, dim, zz = z) => { this.quad4([a, p, zz], [b, p, zz], [b, q, zz], [a, q, zz], cs); const s = f => dim * (0.72 + 0.4 * (f - y0) / h); for (const f of [p, p, q, p, q, q]) weigh.push(s(f)); };
    const c = curtain ? w * 0.2 : 0, top = y1 - h * shade;
    if (c) for (const [a, b] of [[x0, x0 + c], [x1 - c, x1]]) part(a, b, y0, top, [rgb(curtain, 0.42), rgb(curtain, 0.42), rgb(curtain, 0.75), rgb(curtain, 0.75)], 0.62);
    const sky = (a, b, p, q) => part(a, b, p, q, PANE.map((v, k) => { const f = ((k < 2 ? p : q) - y0) / h; return PANE[0].map((d, i) => d + (PANE[2][i] - d) * f * f); }), 1);
    const m = (y0 + top) / 2; sky(x0 + c, x1 - c, y0, m); sky(x0 + c, x1 - c, m, top);
    if (shade) part(x0, x1, top, y1, Array(4).fill(rgb(0xd9cfb4, 0.7)), 0.5);
    const far = (a, b, p, q) => part(a, b, p, q, Array(4).fill(rgb(0x2a2320)), 0.05, z + 0.012), xm = (x0 + x1) / 2;
    if (chair) {                                       // a ladder-back, seen against the room
      const b = Math.min(0.46, w * 0.5), l = xm - b / 2 + w * 0.06, t = y0 + h * 0.62;
      far(l, l + 0.05, y0, t); far(l + b - 0.05, l + b, y0, t);
      for (let k = 0; k < 3; k++) far(l + 0.05, l + b - 0.05, t - 0.1 - k * 0.15, t - 0.03 - k * 0.15);
    }
    if (plant) { far(xm - 0.1, xm + 0.1, y0, y0 + 0.16); for (let k = 0; k < 4; k++) { const a = xm + (k - 1.5) * 0.11; far(a - 0.035, a + 0.035, y0 + 0.16, y0 + 0.3 + (k % 3) * 0.09); } }
    this.shine(id, from, weigh, [(x0 + x1) / 2, (y0 + y1) / 2, z], w, h, spill);
  }
  // What was made since corner `from` is what shines, each corner as much as `weigh` says, and lights what is near by `spill` metres.
  shine(id, from, weigh, [x, y, z], w, h, spill = 1.3) {
    const p = this.where(x, y, z + 0.25), n = this.where(x, y, z + 1.25).sub(p), had = this.windows.find(q => q.id === id && id != null);
    const src = { from, to: this.P.length / 3, weigh, at: p, dir: n, reach: spill, power: 0.5 };
    if (had) { had.src.push(src); return had; }
    const q = this.where(x, y, z), win = { id, x: q.x, y: q.y, z: q.z, w, h, face: Math.atan2(n.x, n.z), src: [src] };
    this.windows.push(win); return win;
  }
  lamp(x, y, z, { size = 0.13, tall = 0.2, reach = 3.6, power = 0.75, color = MODES.lit, hood = IRON, id = 'lamp', hang = true } = {}) {   // a lantern
    const from = this.P.length / 3; this.box(size, tall, size, 0xf3e6c0, x, y, z, 'ud');
    const n = this.P.length / 3 - from;
    this.lamps ??= []; this.lamps.push({ from, to: from + n, weigh: Array(n).fill(1.1), at: this.where(x, y - 0.1, z), dir: null, reach, power, color, id });
    if (hang) { this.box(size + 0.07, 0.035, size + 0.07, hood, x, y + tall / 2, z); this.box(size * 0.5, 0.06, size * 0.5, hood, x, y + tall / 2 + 0.045, z, 'd'); this.box(size + 0.04, 0.025, size + 0.04, hood, x, y - tall / 2, z); }
  }
  door(x, y, w, h, c, { trim = WHITE, glass = 'half', id = 'door', knob = 0xc9a24a, storm = false } = {}) {
    this.at(x, y, 0, 0, () => {
      this.doors.push({ foot: this.where(0, 0, 0), out: this.where(0, 0, 1), w, h, c, id });   // where it is, for whoever has to open one (second/ch12end.js)
      for (const e of [-1, 1]) this.box(0.11, h, 0.12, trim, e * (w / 2 + 0.055), h / 2, 0.05, 'kd');
      this.box(w + 0.3, 0.16, 0.12, trim, 0, h + 0.08, 0.05, 'k'); this.box(w + 0.36, 0.04, 0.17, trim, 0, h + 0.18, 0.07, 'k');
      this.leaf(w, h, c, { glass, id, knob });
      if (storm) for (const e of [-1, 1]) this.box(0.05, h, 0.03, trim, e * (w / 2 - 0.025), h / 2, 0.07, 'k');
    });
  }
  leaf(w, h, c, { glass, id, knob, z = 0.02 }) {       // the door itself, from its sill up
    this.box(w, h, 0.05, c, 0, h / 2, z);
    const dark = rgb(c, 0.7), F = z + 0.028, panel = (a, b, p, q) => this.quad([a, p, F], [b, p, F], [b, q, F], [a, q, F], dark);
    for (const e of [-1, 1]) panel(e * w * 0.22 - w * 0.15, e * w * 0.22 + w * 0.15, h * 0.09, h * 0.38);
    const [p, q] = glass === 'half' ? [h * 0.47, h * 0.9] : [h * 0.72, h * 0.9];
    if (glass !== 'half') for (const e of [-1, 1]) panel(e * w * 0.22 - w * 0.15, e * w * 0.22 + w * 0.15, h * 0.43, h * 0.67);
    this.at(0, 0, 0, 0, () => this.pane(id, -w * 0.33, w * 0.33, p, q, { z: F + 0.004, spill: 1 }));
    this.box(0.025, q - p, 0.02, c, 0, (p + q) / 2, F + 0.01, 'kud'); if (glass === 'half') this.box(w * 0.66, 0.025, 0.02, c, 0, (p + q) / 2, F + 0.01, 'klr');
    this.box(0.05, 0.07, 0.07, knob, w * 0.42, h * 0.47, F + 0.03);
  }
  // A porch along a wall: call it at the wall's foot, facing out. Deck at y, roof from `hi` at the wall down to `lo` over the posts.
  porch({ x0, x1, out, y, hi, lo, posts, gap, trim = WHITE, deck = 0x8d8478, roof, ceil = 0xa9c4c2, rail = true, under = 0x5a544a, post = 0.13, fancy = true, steps = true, ends = 'lr', stepW = gap[1] - gap[0], solid = false, snow = true }) {
    const w = x1 - x0, xm = (x0 + x1) / 2, n = Math.round(out / 0.2), P = out - 0.12;
    for (let k = 0; k < n; k++) this.quad([x0 - 0.06, y, (k + 1) * out / n + 0.04], [x1 + 0.06, y, (k + 1) * out / n + 0.04], [x1 + 0.06, y, k * out / n], [x0 - 0.06, y, k * out / n], rgb(deck, 0.88 + this.r() * 0.24));
    this.box(w + 0.12, 0.1, out + 0.04, rgb(trim, 0.94), xm, y - 0.055, out / 2 + 0.02, 'uk');
    this.box(w - 0.1, y + 0.3, out - 0.1, under, xm, y / 2 - 0.25, out / 2 - 0.05, 'ukd');
    for (let u = x0 + 0.12; u < x1; u += 0.3) if (u < gap[0] - 0.05 || u > gap[1] + 0.05) this.box(0.12, y - 0.05, 0.03, rgb(trim, 0.86), u, (y - 0.1) / 2, out - 0.06, 'kud');
    for (const x of posts) {
      this.box(post, lo - y, post, trim, x, (lo + y) / 2, P, 'ud'); this.box(post + 0.07, 0.1, post + 0.07, trim, x, y + 0.05, P, 'd'); this.box(post + 0.08, 0.09, post + 0.08, trim, x, lo - 0.2, P);
      if (fancy) for (const e of [-1, 1]) if (x + e * 0.3 > x0 && x + e * 0.3 < x1) this.bar([x, lo - 0.45, P], [x + e * 0.32, lo - 0.13, P], 0.055, trim);
    }
    this.box(w, 0.2, 0.14, trim, xm, lo - 0.05, P);
    const run = (a, b) => {                            // a rail with its balusters between two points on the deck
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(L / 0.17), flat = Math.abs(b[1] - a[1]) < 0.01;
      this.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, flat ? 0 : Math.PI / 2, () => {
        this.box(L, 0.055, 0.09, trim, 0, 0.86, 0, 'lr'); this.box(L, 0.05, 0.055, trim, 0, 0.12, 0, 'lr'); this.drift(L, 0.09, 0, 0.888, 0, 0.09);
        for (let k = 1; k < m; k++) this.box(0.034, 0.7, 0.034, trim, -L / 2 + L * k / m, 0.49, 0, 'ud');
      });
    };
    if (rail) {
      const all = [...posts].sort((a, b) => a - b);
      for (let k = 1; k < all.length; k++) if (all[k] <= gap[0] + 0.1 || all[k - 1] >= gap[1] - 0.1) run([all[k - 1] + post / 2, P], [all[k] - post / 2, P]);
      if (ends.includes('l')) run([all[0], 0], [all[0], P - post / 2]); if (ends.includes('r')) run([all.at(-1), 0], [all.at(-1), P - post / 2]);
    }
    // The roof: ceiling boards, the two ends closed, and the slope.
    const m = Math.max(1, Math.round(w / 0.8)); for (let k = 0; k < m; k++) this.quad([x0 + w * k / m, lo, 0], [x0 + w * (k + 1) / m, lo, 0], [x0 + w * (k + 1) / m, lo, P], [x0 + w * k / m, lo, P], rgb(ceil, 0.97 + (k % 2) * 0.05));
    for (const [e, x] of [[-1, x0], [1, x1]]) { const a = [x, lo, 0], b = [x, lo, out], c = [x, hi, 0]; e > 0 ? this.poly([b, a, c], trim) : this.poly([a, b, c], trim); }
    this.at(0, lo, out, 0, () => this.slope(x0 - 0.15, x1 + 0.15, out, hi - lo, 0.22, roof, { trim, step: 0.27, gutter: false, snow }));
    this.drift(w - 0.2, 0.5, xm, y, out - 0.3, 0.09);
    if (steps) this.steps((gap[0] + gap[1]) / 2, y, out, stepW, deck, trim);
  }
  steps(x, y, z, w, c, trim = WHITE, rise = 0.17) {
    const n = Math.max(1, Math.round(y / rise) - 1);
    for (let k = 0; k < n; k++) { const h = y * (n - k) / (n + 1); this.box(w, 0.05, 0.33, c, x, h - 0.025, z + 0.15 + k * 0.3, 'k'); this.box(w - 0.06, h, 0.27, rgb(trim, 0.8), x, h / 2 - 0.05, z + 0.135 + k * 0.3, 'ukd'); this.drift(w, 0.28, x, h, z + 0.16 + k * 0.3, 0.1); }
  }
  chimney(x, z, w, d, y0, y1, c = 0x8a4a3a) {          // brick, a course here and there darker, with a stone cap and a clay pot
    const n = Math.round((y1 - y0) / 0.24);
    for (let k = 0; k < n; k++) this.box(w, (y1 - y0) / n, d, rgb(c, 0.84 + this.r() * 0.3), x, y0 + (k + 0.5) * (y1 - y0) / n, z, 'ud');
    this.box(w + 0.12, 0.12, d + 0.12, rgb(c, 0.75), x, y1 - 0.06, z); this.box(w + 0.2, 0.08, d + 0.2, 0xaaa598, x, y1 + 0.04, z);
    this.rod([x, y1 + 0.06, z], [x, y1 + 0.36, z], 0.13, 0.11, 6, 0xb0694a); this.drift(w + 0.18, d + 0.18, x, y1 + 0.08, z, 0.13);
  }
  downpipe(x, z, y, trim = WHITE, side = 1) { this.bar([x, y, z + 0.28], [x, y - 0.3, z + 0.07], 0.07, trim); this.bar([x, y - 0.3, z + 0.07], [x, 0.22, z + 0.07], 0.07, trim); this.bar([x, 0.22, z + 0.07], [x + side * 0.08, 0.08, z + 0.32], 0.07, trim, true); }
  // A bike, side on along x. It is somebody's, not a model of one: diamond, two wheels, bars. The chain is on +z unless `side` is -1.
  bike(c, { side = 1, drop = false, basket = false, lite = false } = {}) {
    const R = 0.34, n = lite ? 9 : 14, bb = [0.02, 0.29, 0], head = [0.4, 0.74, 0], low = [0.43, 0.62, 0], seat = [-0.13, 0.76, 0], F = [0.6, R, 0], B = [-0.44, R, 0], T = 0.034;
    for (const [q, e] of [[F, 0], [B, 0]]) this.at(q[0], q[1], 0, 0, () => {
      this.ring(R - 0.022, 0.044, n, 0x232323, 0.045); this.rod([0, 0, -0.045], [0, 0, 0.045], 0.024, 0.024, 5, 0xb9bcbd);
      for (let k = 0; k < (lite ? 3 : 5); k++) { const a = k / (lite ? 3 : 5) * Math.PI + 0.3; this.bar([Math.cos(a) * -R * 0.93, Math.sin(a) * -R * 0.93, 0], [Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93, 0], 0.007, 0xb9bcbd); }
    });
    const tube = (a, b, t = T, q = c) => this.rod(a, b, t / 2, t / 2, lite ? 4 : 5, q, false);
    tube(bb, low); tube(bb, seat); tube(seat, head); tube(low, [0.385, 0.82, 0], 0.04);
    for (const e of [-0.055, 0.055]) { tube([0.43, 0.64, e * 0.7], [F[0], F[1], e], 0.022); tube([bb[0], bb[1], e * 0.6], [B[0], B[1], e], 0.02); tube([seat[0], seat[1] - 0.04, e * 0.4], [B[0], B[1], e], 0.018); }
    tube(seat, [-0.17, 0.92, 0], 0.024, 0xb9bcbd); this.box(0.24, 0.045, 0.1, 0x3a2a20, -0.17, 0.94, 0);
    tube([0.385, 0.82, 0], [0.42, 0.9, 0], 0.024, 0xb9bcbd); this.bar([0.41, 0.9, -0.27], [0.41, 0.9, 0.27], 0.024, drop ? 0x2a2a2a : 0xb9bcbd, true);
    for (const e of [-0.27, 0.27]) this.bar(drop ? [0.42, 0.9, e] : [0.4, 0.9, e], drop ? [0.5, 0.78, e] : [0.32, 0.91, e], 0.032, 0x26221f, true);
    const s = side * 0.05; this.at(bb[0], bb[1], s, 0, () => this.ring(0.078, 0.02, lite ? 6 : 9, 0x9a9d9e, 0.008));
    this.bar([0.02, 0.37, s], [-0.43, 0.38, s], 0.01, 0x3a3a3a); this.bar([0.02, 0.21, s], [-0.43, 0.3, s], 0.01, 0x3a3a3a);
    for (const e of [-1, 1]) { this.bar([0.02, 0.29, e * 0.07], [0.02 + e * 0.12, 0.29 - e * 0.11, e * 0.08], 0.018, 0x9a9d9e, true); this.box(0.09, 0.02, 0.09, 0x2a2a2a, 0.02 + e * 0.12, 0.29 - e * 0.11, e * 0.13); }
    if (basket) { this.box(0.24, 0.2, 0.32, 0xa07a4c, 0.62, 0.86, 0, 'u'); this.box(0.26, 0.03, 0.34, 0x86633c, 0.62, 0.95, 0); }
  }
  // ---- done: the meshes, and what turns them on ----
  // kinds of light are added up: each window's glass and each lamp, and what they throw on whatever is near.
  build({ userData = {}, cast = true, extra = [] } = {}) {
    const solid = this.P.length / 3, n = solid + this.P2.length / 3, both = (a, b) => { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }, pos = both(this.P, this.P2), col = both(this.C, this.C2), nor = new Float32Array(n * 3), glow = new Uint8Array(n * 3), sum = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i += 9) {
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2], bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      for (let k = 0; k < 9; k += 3) { nor[i + k] = x; nor[i + k + 1] = y; nor[i + k + 2] = z; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('glow', new THREE.BufferAttribute(glow, 3, true));
    geo.userData.boards = new Uint8Array(n / 3); for (const t of this.boards) geo.userData.boards[t] = 1;
    const mesh = new THREE.Mesh(geo, walls()), g = new THREE.Group(); mesh.castShadow = cast; mesh.receiveShadow = true; g.add(mesh); g.userData.doors = this.doors;
    mesh.onBeforeShadow = () => { geo.drawRange.count = solid; }; mesh.onAfterShadow = () => { geo.drawRange.count = Infinity; };
    if (this.windows.some(w => w.src[0]?.to > w.src[0]?.from)) {
      const pane = new Uint16Array(n * 4);
      for (const w of this.windows) { const s = w.src[0]; if (!s || !w.w || !w.h) continue; const c = Math.cos(w.face), q = -Math.sin(w.face), seed = Math.floor(hash(w.x + w.y * 3.1 + n * 0.013, w.z) * 250);
        for (let i = s.from; i < s.to; i++) pane.set(paneAt(((pos[i * 3] - w.x) * c + (pos[i * 3 + 2] - w.z) * q) / w.w + 0.5, (pos[i * 3 + 1] - w.y) / w.h + 0.5, w.w, w.h, seed), i * 4); }
      geo.setAttribute('pane', new THREE.BufferAttribute(pane, 4));
    }
    const lamps = this.lamps ?? [], own = new Uint8Array(n);
    for (const s of [...lamps, ...this.windows.flatMap(w => w.src)]) own.fill(1, s.from, s.to);
    // What a source throws on the corners near it: [corner, r, g, b] four at a time, the corner's own colour already in it.
    const throwOn = s => {
      const out = [], { x: X, y: Y, z: Z } = s.at, R2 = s.reach * s.reach;
      for (let i = 0, j = 0; i < n; i++, j += 3) {
        if (own[i]) continue;
        const dx = pos[j] - X, dy = pos[j + 1] - Y, dz = pos[j + 2] - Z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > R2) continue;
        const d = Math.sqrt(d2) + 0.01, face = -(dx * nor[j] + dy * nor[j + 1] + dz * nor[j + 2]) / d;
        if (face <= -0.15) continue;
        const cone = s.dir ? Math.max(0, 0.15 + (dx * s.dir.x + dy * s.dir.y + dz * s.dir.z) / d) : 1, k = s.power * (0.15 + 0.85 * Math.max(0, face)) * (1 - d2 / R2) ** 2 * 1.6 / (0.6 + d2 * 0.5) * cone;
        if (k > 0.004) out.push(i, col[j] * k, col[j + 1] * k, col[j + 2] * k);
      }
      return Float32Array.from(out);
    };
    const put = (s, c, k) => {
      if (!c || k <= 0) return;
      s.cast ??= throwOn(s);
      for (let i = s.from; i < s.to; i++) { const w = s.weigh[i - s.from] * k; sum[i * 3] += c[0] * w; sum[i * 3 + 1] += c[1] * w; sum[i * 3 + 2] += c[2] * w; }
      for (let i = 0; i < s.cast.length; i += 4) { const j = s.cast[i] * 3; sum[j] += s.cast[i + 1] * c[0] * k; sum[j + 1] += s.cast[i + 2] * c[1] * k; sum[j + 2] += s.cast[i + 3] * c[2] * k; }
    };
    let night = 0, clock = 0;
    const flick = i => 0.72 + 0.16 * Math.sin(clock * 7.3 + i * 2.1) + 0.12 * Math.sin(clock * 17.7 + i);
    const apply = () => {
      sum.fill(0);
      for (const l of lamps) put(l, l.color, l.now = l.force ?? night * (l.on ?? 1));
      windows.forEach((w, i) => { const mode = w.mode === 'auto' ? (night > 0.35 && w.evening ? 'lit' : 'dark') : w.mode, c = mode === 'lit' && w.tone || MODES[mode], k = mode === 'candle' ? flick(i) : w.mode === 'auto' ? Math.min(1, (night - 0.35) * 2.5) * w.evening : 1; for (const s of w.src) put(s, c, k * (w.dim ?? 1)); w.changed?.(mode, k); w.tint = c; w.on = c ? k : 0; });
      g.userData.told = (g.userData.told ?? 0) + 1;                                     // (w.tint, w.on: what it gives out, for the light it lays on the street, ownBuildings.js)
      for (let i = 0; i < sum.length; i++) glow[i] = Math.min(255, sum[i] * 160);
      geo.attributes.glow.needsUpdate = true;
    };
    // A window starts on 'auto': some are lit of an evening, by night(k). From its first set() it is whatever it was last told, till set('auto').
    const windows = this.windows; for (const w of windows) { w.mode = 'auto'; w.evening ??= 0; w.set = mode => { if (mode === w.mode) return; w.mode = mode; apply(); }; }
    let snow = null, deep = -1;
    if (this.S.length) {
      const base = new Float32Array(this.S), lift = new Float32Array(this.L), sg = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(base.slice(), 3); sg.setAttribute('position', a);
      snow = new THREE.Mesh(sg, snowy()); snow.visible = false; snow.receiveShadow = true; snow.castShadow = false; g.add(snow);
      userData.snow = k => {
        k = Math.round(Math.min(1, Math.max(0, k)) * 20) / 20; if (k === deep) return; deep = k; snow.visible = k > 0.03; if (!snow.visible) return;
        const t = 0.25 + 0.75 * k; for (let i = 0; i < base.length; i++) a.array[i] = base[i] + lift[i] * t; a.needsUpdate = true; sg.computeVertexNormals(); sg.computeBoundingSphere();
      };
    } else userData.snow = () => {};
    Object.assign(g.userData, { windows, lamps, night: k => { k = Math.round(Math.min(1, Math.max(0, k)) * 32) / 32; if (k !== night) { night = k; apply(); } }, all: mode => { for (const w of windows) w.mode = mode; apply(); }, apply,
      tick: t => { if (windows.some(w => w.mode === 'candle') && Math.abs(t - clock) > 0.06) { clock = t; apply(); } }, triangles: n / 3, mesh }, userData);
    for (const o of g.children) o.matrixAutoUpdate = false;
    for (const o of extra) g.add(o);
    g.userData.put = put; return g;
  }
}
export const FLOWERS = [0xd9604c, 0xe8b64a, 0xf2efe6, 0xb36aa8, 0xe58aa0];

// ---- things about a yard and a shop that both files use ----
export function bench(k, c = 0x6f8a7a, w = 1.3) {      // slatted, standing on x, its back to -z
  for (let i = 0; i < 4; i++) k.box(w, 0.035, 0.09, rgb(c, 0.92 + (i % 2) * 0.12), 0, 0.45, -0.14 + i * 0.105);
  for (let i = 0; i < 3; i++) k.box(w, 0.09, 0.03, rgb(c, 0.92 + (i % 2) * 0.12), 0, 0.6 + i * 0.125, -0.22 - i * 0.02);
  for (const e of [-1, 1]) { k.box(0.06, 0.45, 0.06, c, e * (w / 2 - 0.08), 0.22, 0.16, 'ud'); k.bar([e * (w / 2 - 0.08), 0, -0.18], [e * (w / 2 - 0.08), 0.93, -0.29], 0.06, c, true); k.box(0.06, 0.05, 0.46, c, e * (w / 2 - 0.08), 0.66, -0.02); k.box(0.05, 0.22, 0.05, c, e * (w / 2 - 0.08), 0.55, 0.17, 'ud'); }
  k.drift(w, 0.4, 0, 0.47, 0, 0.1);
}
export function woodpile(k, w, rows = 5) {             // split logs, end on, between two stakes
  const t = 0.16;
  for (let y = 0; y < rows; y++) for (let i = 0, n = Math.floor(w / t) - y % 2; i < n; i++) if (y < rows - 1 || k.r() < 0.7) k.rod([-w / 2 + (i + 0.5 + (y % 2) * 0.5) * t, 0.12 + y * 0.14, 0.2 + k.r() * 0.05], [-w / 2 + (i + 0.5 + (y % 2) * 0.5) * t, 0.12 + y * 0.14, -0.2], 0.085, 0.085, 5, k.r() < 0.6 ? 0xb08a5c : 0x8f6d48);
  for (const e of [-1, 1]) k.box(0.07, rows * 0.15 + 0.2, 0.07, 0x5a4a38, e * (w / 2 + 0.06), rows * 0.075 + 0.08, 0);
  k.drift(w, 0.42, 0, rows * 0.14 + 0.06, 0, 0.12);
}

// ---- his room ----
// The ground floor behind the desk window: a separate mesh, drawn only from close to. The same picture from the street: his face to the glass,
// the laptop turned toward him with its back to us, the kitchen lit through the doorway behind.
function room(flip) {
  const k = new Kit(77, flip), PLASTER = 0xc9b48c, FLOORB = 0x9c6b42, B = -1.3, F = FLOOR, TOP = 2.95, chairAt = SPOTS.chair, dim = 0.62;
  const L = -5.1, R = 1.9, Z = 2.2, grid = (w, h, c, holes = [], step = 0.55) => {                      // a wall inside, in squares small enough to be lit unevenly
    const nx = Math.ceil(w / step), ny = Math.ceil(h / step);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const a = i * w / nx - w / 2, b = a + w / nx, p = j * h / ny, q = p + h / ny; let parts = [[a, b, p, q]];
      for (const [x0, x1, y0, y1] of holes) parts = parts.flatMap(([a, b, p, q]) => x1 <= a || x0 >= b || y1 <= p || y0 >= q ? [[a, b, p, q]] : [[a, b, p, Math.max(p, y0)], [a, b, Math.min(q, y1), q], [a, Math.max(a, x0), Math.max(p, y0), Math.min(q, y1)], [Math.min(b, x1), b, Math.max(p, y0), Math.min(q, y1)]].filter(s => s[1] - s[0] > 1e-3 && s[3] - s[2] > 1e-3));
      for (const [a, b, p, q] of parts) k.quad([a, p, 0], [b, p, 0], [b, q, 0], [a, q, 0], typeof c === 'function' ? c(a, p) : c);
    }
  };
  const wall = (x, z, yaw, w, c, holes) => k.at(x, F, z, yaw, () => { grid(w, TOP - F, y => c, holes); k.box(w, 0.1, 0.03, rgb(WHITE, 0.6), 0, 0.05, 0.015, 'kud'); });
  const mid = (L + R) / 2, w = R - L, d = Z - B;
  // Floor boards, ceiling, four walls. The holes: the desk window, the front door, the doorway.
  for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) k.quad([L + w * j / 9, F, B + d * (i + 1) / 16], [L + w * (j + 1) / 9, F, B + d * (i + 1) / 16], [L + w * (j + 1) / 9, F, B + d * i / 16], [L + w * j / 9, F, B + d * i / 16], rgb(FLOORB, dim * (0.82 + 0.36 * ((i * 7 + ((j + i * 2) / 4 | 0) * 5) % 5) / 5)));
  k.at(mid, TOP, B, 0, () => k.at(0, 0, 0, 0, () => grid(w, d, rgb(0xb9b3a2, dim)), Math.PI / 2));
  wall(mid, B, 0, w, rgb(PLASTER, dim), [[0.45 - mid, 1.45 - mid, -1, 2.08]]);
  wall(mid, Z, Math.PI, w, rgb(PLASTER, dim * 0.8), [[-(1.7 - mid), -(-0.6 - mid), 0.65, 2.05], [-(-3.62 - mid), -(-4.58 - mid), -1, 2.06]]);
  wall(R, (Z + B) / 2, -Math.PI / 2, d, rgb(PLASTER, dim * 0.9), []); wall(L, (Z + B) / 2, Math.PI / 2, d, rgb(PLASTER, dim * 0.9), []);
  for (const [x, y, ww, h] of [[0.4, 1.04, 0.1, 2.12], [1.5, 1.04, 0.1, 2.12], [0.95, 2.13, 1.2, 0.12]]) k.box(ww, h, 0.06, rgb(WHITE, dim), x, F + y, B + 0.02);
  // Reveals of the window: the wall's thickness, and a deep sill inside.
  k.box(2.36, 0.05, 0.3, rgb(WHITE, 0.7), 0.55, 1.13, 2.17); for (const x of [-0.62, 1.72]) k.box(0.04, 1.4, 0.16, rgb(WHITE, 0.7), x, 1.85, 2.23); k.box(2.36, 0.04, 0.16, rgb(WHITE, 0.6), 0.55, 2.57, 2.23);
  // The desk under the window: a wooden table with a drawer, as in his room (second/room.js).
  k.at(0.4, F, 1.72, 0, () => {
    const c = 0xa9743f; k.box(2.2, 0.05, 0.74, rgb(c, 0.8), 0, 0.74, 0); k.box(2.1, 0.09, 0.02, rgb(c, 0.6), 0, 0.68, 0.32); k.box(0.46, 0.13, 0.6, rgb(c, 0.66), -0.76, 0.66, 0); k.box(0.42, 0.1, 0.02, rgb(c, 0.75), -0.76, 0.66, -0.31); k.box(0.03, 0.03, 0.03, 0xc9a24a, -0.76, 0.66, -0.33);
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.rod([a * 1.06, 0, b * 0.33], [a * 1.02, 0.72, b * 0.3], 0.018, 0.028, 6, rgb(c, 0.6));
    k.rod([-0.42, 0.765, -0.05], [-0.42, 0.86, -0.05], 0.042, 0.045, 7, 0x9c4a3a); k.at(-0.42, 0.815, -0.095, 0, () => k.ring(0.026, 0.012, 5, 0x9c4a3a));           // the mug
    for (let i = 0; i < 5; i++) k.at(-0.62 + k.r() * 0.02, 0.775 + i * 0.022, 0.1, (k.r() - 0.5) * 0.5, () => k.box(0.24, 0.022, 0.32, [0xc9c2ae, 0x8d5f4a, 0x5d7a86, 0xc9b27a, 0xd8d2c2][i], 0, 0, 0));
    k.rod([0.98, 0.765, 0.02], [0.98, 0.93, 0.02], 0.06, 0.05, 7, 0x4f6b52); for (let i = 0; i < 4; i++) k.bar([0.98, 0.9, 0.02], [0.94 + k.r() * 0.08, 1.08, -0.02 + k.r() * 0.08], 0.012, [0xd9a441, 0x2f5d8a, 0xb5503c, 0x26221f][i], true);
    // a chainring and a hub he was going to clean
    k.at(-0.12, 0.775, 0.2, 0, () => k.ring(0.085, 0.022, 12, 0xa9acad, 0.008), Math.PI / 2); k.rod([-0.34, 0.8, 0.24], [-0.2, 0.8, 0.28], 0.03, 0.03, 7, 0xa9acad);
    // The lamp: a base, two arms and a shade tipped at the keys.
    k.rod([-0.98, 0.765, 0.12], [-0.98, 0.79, 0.12], 0.09, 0.09, 8, 0x2f5d50); k.bar([-0.98, 0.78, 0.12], [-1.04, 1.1, 0.16], 0.018, 0x2f5d50); k.bar([-1.04, 1.1, 0.16], [-0.76, 1.26, 0.06], 0.018, 0x2f5d50); k.rod([-0.78, 1.29, 0.07], [-0.7, 1.15, 0.02], 0.035, 0.11, 8, 0x2f5d50, false);
  });
  const lampAt = [-0.29, 1.62, 1.72];
  // The laptop, open, its face to him and its lid to the street.
  const M = SPOTS.monitor; let screenFrom, screenTo;
  k.at(M.x, 1.268, M.z, M.yaw, () => {
    k.box(0.42, 0.018, 0.28, 0x9a9da2, 0, 0.009, 0.14); k.box(0.37, 0.003, 0.13, 0x24262a, 0, 0.0195, 0.1); k.box(0.12, 0.002, 0.07, 0x85888d, 0, 0.019, 0.22);
    k.at(0, 0.015, 0, 0, () => {
      k.box(0.42, 0.29, 0.012, 0x9a9da2, 0, 0.145, -0.007); k.rod([0, 0.15, -0.0135], [0, 0.15, -0.0145], 0.022, 0.022, 8, 0xe3b23c); k.box(0.07, 0.05, 0.002, 0xb8553a, 0.12, 0.09, -0.014);      // two stickers on the lid
      k.quad([-0.21, 0, 0], [0.21, 0, 0], [0.21, 0.29, 0], [-0.21, 0.29, 0], 0x0c0d0f);
      screenFrom = k.P.length / 3; k.quad4([-0.197, 0.014, 0.002], [0.197, 0.014, 0.002], [0.197, 0.276, 0.002], [-0.197, 0.276, 0.002], Array(4).fill(rgb(0x1c2622))); screenTo = k.P.length / 3;
    }, -0.3);
  });
  // The chair: a plain wooden one with a red seat, turned to the screen, a flannel shirt over its back.
  k.at(chairAt.x, F, chairAt.z, chairAt.yaw, () => {
    const c = rgb(0x7a5232, 0.9); k.box(0.42, 0.035, 0.4, c, 0, 0.45, 0); k.box(0.36, 0.03, 0.34, 0x8a3b32, 0, 0.48, 0);
    for (const x of [-0.18, 0.18]) { k.rod([x, 0, 0.17], [x, 0.44, 0.16], 0.013, 0.017, 6, c); k.rod([x, 0, -0.18], [x, 0.44, -0.17], 0.013, 0.017, 6, c); k.rod([x, 0.46, -0.17], [x, 0.94, -0.23], 0.017, 0.015, 6, c); }
    k.box(0.42, 0.09, 0.022, c, 0, 0.89, -0.225); k.box(0.38, 0.05, 0.02, c, 0, 0.7, -0.2);
    k.box(0.45, 0.36, 0.03, 0x8c3f34, 0, 0.75, -0.25); k.box(0.41, 0.04, 0.07, 0x7c362c, 0, 0.945, -0.225);
  });
  k.at(-0.55, F + 0.005, 0.35, 0.05, () => { k.box(2.7, 0.012, 1.7, rgb(0x9c4a3a, 0.75), 0, 0, 0, 'd'); k.box(2.4, 0.014, 1.4, rgb(0xd9b98a, 0.75), 0, 0.002, 0, 'd'); k.box(2.2, 0.016, 1.2, rgb(0x9c4a3a, 0.8), 0, 0.004, 0, 'd'); for (let i = 0; i < 5; i++) k.at((i - 2) * 0.42, 0.013, 0, Math.PI / 4, () => k.box(0.2, 0.004, 0.2, rgb(0xd9b98a, 0.8), 0, 0, 0, 'd')); });
  // Bikes: one leaning on the back wall under the hooks, a frame and wheels over it, and one more frame.
  k.at(-1.45, F + 0.01, B + 0.2, 0, () => k.at(0, 0, 0, 0, () => k.bike(0x3f4f2c, { side: flip ? -1 : 1 }), -0.12));
  const frame = c => { const T = (a, b, t = 0.034) => k.rod(a, b, t / 2, t / 2, 6, c); const bb = [0.02, 0.29, 0], he = [0.4, 0.74, 0], se = [-0.13, 0.76, 0]; T(bb, [0.43, 0.62, 0]); T(bb, se); T(se, he); T([0.435, 0.59, 0], [0.385, 0.82, 0], 0.042); for (const e of [-0.05, 0.05]) { T([bb[0], bb[1], e * 0.6], [-0.44, 0.34, e], 0.02); T([se[0], se[1] - 0.04, e * 0.4], [-0.44, 0.34, e], 0.018); } };
  for (const [x, y, c] of [[-2.35, 1.62, 0x3f7f78], [-1.2, 1.66, 0xd0a53c]]) { k.at(x, F + y - 0.35, B + 0.1, 0, () => frame(c), 0, x < -2 ? 0.06 : -0.05); k.bar([x + 0.12, F + y + 0.44, B], [x + 0.12, F + y + 0.4, B + 0.16], 0.02, 0x2a2a2a, true); }
  const wheel = (x, y, z, yaw, c = 0x232323) => k.at(x, y, z, yaw, () => { k.ring(0.31, 0.045, 16, c, 0.04); k.ring(0.28, 0.018, 16, 0xb9bcbd, 0.025); k.rod([0, 0, -0.05], [0, 0, 0.05], 0.03, 0.03, 6, 0xb9bcbd); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; k.bar([Math.cos(a) * -0.28, Math.sin(a) * -0.28, 0.01], [Math.cos(a) * 0.28, Math.sin(a) * 0.28, -0.01], 0.006, 0xc9cccd); } });
  wheel(-0.1, 2.35, B + 0.1, 0); wheel(-0.05, 1.62, B + 0.12, 0, 0x6b4a2e); wheel(R - 0.1, 2.3, 0.9, Math.PI / 2); wheel(R - 0.12, 2.32, 0.15, Math.PI / 2, 0x3a3a3a);
  k.at(R - 0.09, 1.72, -0.75, -Math.PI / 2, () => { for (let i = 0; i < 2; i++) { k.box(1, 0.03, 0.22, rgb(0x9a7048, 0.8), 0, i * 0.42, 0.02); for (let j = 0; j < 9; j++) { const h = 0.16 + k.r() * 0.12; k.box(0.05 + k.r() * 0.04, h, 0.16, [0xb5503c, 0x3f6f74, 0xc9b27a, 0x35543a, 0xd8d2c2, 0x4a4668][(k.r() * 6) | 0], -0.42 + j * 0.1, i * 0.42 + 0.015 + h / 2, 0.02); } } });
  // On the walls: pictures of hills and hoops, nobody's in particular.
  const poster = (x, y, z, yaw, w, h, back, draw) => k.at(x, y, z, yaw, () => { k.box(w + 0.05, h + 0.05, 0.02, 0x2f2a26, 0, 0, 0.01, 'k'); k.quad([-w / 2, -h / 2, 0.022], [w / 2, -h / 2, 0.022], [w / 2, h / 2, 0.022], [-w / 2, h / 2, 0.022], back); draw(); });
  poster(-4.05, 2.12, B, 0, 0.9, 0.62, 0xe0a45c, () => { k.poly([[-0.45, -0.31, 0.026], [0.45, -0.31, 0.026], [0.45, -0.05, 0.026], [0.2, 0.16, 0.026], [0, -0.06, 0.026], [-0.2, 0.08, 0.026], [-0.45, -0.16, 0.026]], 0x4a5f7a); k.poly([[-0.45, -0.31, 0.03], [0.45, -0.31, 0.03], [0.45, -0.2, 0.03], [-0.1, -0.12, 0.03]], 0x2f5d50); k.at(-0.2, 0.17, 0.028, 0, () => k.rod([0, 0, 0], [0, 0, 0.004], 0.07, 0.07, 9, 0xf4e6c4)); });
  poster(-4.95, 2.05, B, 0, 0.5, 0.7, 0xd8d2c2, () => { for (let i = 0; i < 3; i++) k.at(0, -0.18 + i * 0.18, 0.026, 0, () => k.ring(0.1, 0.025, 10, [0xb5503c, 0x3f6f74, 0xd0a53c][i], 0.004)); });
  poster(R, 1.55, 1.65, -Math.PI / 2, 0.44, 0.6, 0x35505a, () => { for (let i = 0; i < 4; i++) k.quad([-0.22, -0.24 + i * 0.09, 0.026], [0.22, -0.16 + i * 0.09, 0.026], [0.22, -0.12 + i * 0.09, 0.026], [-0.22, -0.2 + i * 0.09, 0.026], [0xe8b64a, 0xd9604c, 0xe9e5da, 0x7fa39a][i]); });
  // The bed, its blue blanket pulled half straight; a crate for a table; a stack of tyres; boots; the cat's own bed.
  k.at(-3.95, F, B + 0.52, 0, () => {
    const c = rgb(0x8a5a36, 0.85); k.box(2.05, 0.18, 0.96, c, 0, 0.21, 0); k.box(0.06, 0.82, 0.98, c, -1.03, 0.41, 0); k.box(2, 0.16, 0.9, rgb(0xf0ebe0, 0.8), 0, 0.38, 0);
    k.at(0.28, 0.47, 0, 0.03, () => { k.box(1.36, 0.1, 0.98, rgb(0x4d6f8f, 0.85), 0, 0, 0); k.box(0.2, 0.105, 1, rgb(0xe9e2d2, 0.85), -0.62, 0.004, 0); }, 0, 0.02); k.at(-0.76, 0.53, 0, 0, () => k.box(0.36, 0.12, 0.6, rgb(0xf7f3ea, 0.85), 0, 0, 0), 0, 0.12);
  });
  k.at(-3.6, F, 0.55, 0.1, () => { for (let i = 0; i < 3; i++) for (const e of [-1, 1]) k.box(0.66, 0.09, 0.02, rgb(0xa9835a, 0.8), 0, 0.07 + i * 0.13, e * 0.2); k.box(0.7, 0.025, 0.44, rgb(0xa9835a, 0.85), 0, 0.42, 0); k.rod([0.1, 0.43, 0], [0.1, 0.52, 0], 0.04, 0.04, 6, 0x3f6f74); });
  for (let i = 0; i < 4; i++) k.at(-2.55 + (i % 2) * 0.03, F + 0.03 + i * 0.05, 1.7, 0, () => k.ring(0.3, 0.055, 11, i === 2 ? 0x6b4a2e : 0x262626, 0.05), Math.PI / 2);
  k.at(-0.45, F, -0.62, 0, () => { k.rod([0, 0, 0], [0, 0.11, 0], 0.26, 0.29, 10, rgb(0x8d6f8a, 0.8)); k.rod([0, 0.112, 0], [0, 0.118, 0], 0.21, 0.21, 10, rgb(0xd8cfc0, 0.8)); k.box(0.1, 0.02, 0.04, 0xd9604c, 0.42, 0.02, 0.1); });
  for (const e of [0, 1]) { k.box(0.1, 0.2, 0.12, 0x5a3f2a, -3.35 + e * 0.13, F + 0.1, Z - 0.16); k.box(0.1, 0.09, 0.26, 0x5a3f2a, -3.35 + e * 0.13, F + 0.045, Z - 0.23); }
  // The kitchen beyond the doorway: sink under the back window, a stove, a fridge with things stuck on it, a table by the corner.
  const KB = -4.2, KL = -0.6, KR = 5.2, km = (KL + KR) / 2, kw = KR - KL, kd = B - 0.1 - KB, cream = rgb(0xc9bd92, 0.72);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 14; j++) k.quad([KL + kw * j / 14, F, KB + kd * (i + 1) / 7], [KL + kw * (j + 1) / 14, F, KB + kd * (i + 1) / 7], [KL + kw * (j + 1) / 14, F, KB + kd * i / 7], [KL + kw * j / 14, F, KB + kd * i / 7], (i + j) % 2 ? rgb(0xb9b19a, dim) : rgb(0x56706a, dim));
  k.at(km, TOP, KB, 0, () => k.at(0, 0, 0, 0, () => grid(kw, kd, rgb(0xc9c3b2, dim), [], 0.8), Math.PI / 2));
  k.at(km, F, KB, 0, () => grid(kw, TOP - F, cream, [[2.85 - km, 4.35 - km, 0.95, 2.05]], 0.6)); k.at(km, F, B - 0.1, Math.PI, () => grid(kw, TOP - F, cream, [[km - 1.45, km - 0.45, -1, 2.08]], 0.6));
  k.at(KR, F, (KB + B - 0.1) / 2, -Math.PI / 2, () => grid(kd, TOP - F, cream, [[-0.7, 0.4, 0.75, 2.05]], 0.6)); k.at(KL, F, (KB + B - 0.1) / 2, Math.PI / 2, () => grid(kd, TOP - F, cream, [], 0.6));
  k.at(0, F, KB + 0.3, 0, () => {
    k.box(2.9, 0.86, 0.58, rgb(0x6f8f86, 0.8), 3.55, 0.45, 0); k.box(2.96, 0.05, 0.64, rgb(0x8a6844, 0.9), 3.55, 0.9, 0); for (let i = 0; i < 5; i++) { k.box(0.5, 0.62, 0.02, rgb(0x83a398, 0.8), 2.4 + i * 0.57, 0.46, 0.3); k.box(0.02, 0.1, 0.03, 0xb9bcbd, 2.6 + i * 0.57, 0.62, 0.32); }
    k.box(0.6, 0.02, 0.42, 0xb9bcbd, 3.6, 0.93, 0); k.bar([3.6, 0.92, -0.2], [3.6, 1.16, -0.2], 0.025, 0xb9bcbd); k.bar([3.6, 1.16, -0.2], [3.6, 1.14, 0], 0.025, 0xb9bcbd, true);
    k.box(0.66, 0.92, 0.62, rgb(0xd8d2c2, 0.8), 1.68, 0.46, 0.02); k.box(0.52, 0.36, 0.02, 0x26282a, 1.68, 0.42, 0.34); k.box(0.66, 0.2, 0.06, rgb(0xd8d2c2, 0.8), 1.68, 1.02, -0.26); k.rod([1.55, 0.92, -0.05], [1.55, 1.1, -0.05], 0.1, 0.08, 7, 0xb5503c); k.bar([1.6, 1.02, 0], [1.72, 1.1, 0.06], 0.02, 0xb5503c, true);
    k.box(0.74, 1.66, 0.68, rgb(0xa9c0b4, 0.85), 0.9, 0.83, 0.04); k.box(0.72, 0.012, 0.01, 0x4a5a54, 0.9, 1.18, 0.385); for (const y of [0.98, 1.36]) k.box(0.03, 0.22, 0.05, 0xb9bcbd, 1.18, y, 0.4);
    for (const [x, y, c] of [[0.76, 1.46, 0xf4e6c4], [0.92, 1.42, 0xe8b64a], [0.8, 1.02, 0x9fc0cf], [0.95, 0.86, 0xf4e6c4]]) k.at(x, y, 0.392, 0, () => k.box(0.12, 0.15, 0.006, c, 0, 0, 0, 'k'), 0, (k.r() - 0.5) * 0.3);
    k.box(1.3, 0.62, 0.32, rgb(0x6f8f86, 0.8), 1.95, 1.8, -0.12); k.box(0.02, 0.56, 0.01, 0x4a5a54, 1.95, 1.8, 0.045);
  });
  k.at(4.25, F, -2.05, 0, () => { k.rod([0, 0.71, 0], [0, 0.75, 0], 0.46, 0.46, 12, rgb(0xa9835a, 0.85)); k.rod([0, 0, 0], [0, 0.71, 0], 0.05, 0.05, 6, 0x8a6844); k.box(0.5, 0.04, 0.08, 0x8a6844, 0, 0.03, 0); k.box(0.08, 0.04, 0.5, 0x8a6844, 0, 0.03, 0); k.rod([0.1, 0.75, 0.05], [0.1, 0.84, 0.05], 0.04, 0.045, 6, 0xe9e5da); for (const x of [-0.72]) k.at(x, 0, 0, Math.PI / 2, () => { k.box(0.4, 0.035, 0.4, 0xb5503c, 0, 0.45, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.035, b < 0 ? 0.92 : 0.45, 0.035, 0x6b4a32, a * 0.17, b < 0 ? 0.46 : 0.22, b * 0.17); for (let i = 0; i < 3; i++) k.box(0.34, 0.06, 0.02, 0x6b4a32, 0, 0.6 + i * 0.13, -0.17); }); });
  const bulb = (x, y, z, r) => { const from = k.P.length / 3; k.rod([x, y, z], [x, y - 0.05, z], r, r * 0.8, 8, 0xf3e6c0); return from; };
  k.rod([1.6, TOP, -2.6], [1.6, TOP - 0.4, -2.6], 0.008, 0.008, 4, 0x26282a); k.rod([1.6, TOP - 0.38, -2.6], [1.6, TOP - 0.56, -2.6], 0.05, 0.2, 9, 0x35543a, false);
  const kb = bulb(1.6, TOP - 0.5, -2.6, 0.13), ke = k.P.length / 3, lb = bulb(-0.36, 1.69, 1.76, 0.04), le = k.P.length / 3;

  const P = (x, y, z) => k.where(x, y, z), dir = P(M.x + Math.sin(M.yaw), 0, M.z + Math.cos(M.yaw)).sub(P(M.x, 0, M.z));
  const src = (from, to, at, o) => ({ from, to, weigh: Array(to - from).fill(1.5), at, dir: null, ...o });
  k.lamps = [
    src(lb, le, P(...lampAt), { reach: 5.4, power: 1.25, color: MODES.lit, on: 0 }), src(screenFrom, screenTo, P(M.x + Math.sin(M.yaw) * 0.25, 1.56, M.z + Math.cos(M.yaw) * 0.25), { dir, reach: 4.8, power: 1.6, color: MODES.green, on: 0 }),
    src(kb, ke, P(1.6, 2.35, -2.6), { reach: 5, power: 1.25, color: MODES.lit, on: 0 }), src(0, 0, P(0.95, 1.7, -1.05), { dir: P(0.8, 0, 1).sub(P(0.95, 0, 0)).normalize(), reach: 3.6, power: 0.5, color: MODES.lit, on: 0 }),
  ];
  const g = k.build({ cast: false }), [lamp, screen, kitchen, through] = g.userData.lamps; g.userData.night(1);
  g.userData.light = ({ lamp: a, screen: b, color, kitchen: c }) => { if (a != null) lamp.on = a; if (b != null) screen.on = b; if (color) screen.color = color; if (c != null) kitchen.on = through.on = c; g.userData.apply(); };
  return g;
}

// ---- the house ----
function home(o = {}, flip) {
  const wall = o.color ?? 0xb0bcb5, roof = o.roof ?? 0x5a5450, trim = o.trim ?? WHITE, k = new Kit(o.seed ?? 5, flip), F = FLOOR, DOOR = 0x3f6b5c;
  const x0 = -5.2, x1 = 2, z0 = -4.3, z1 = 2.3, zr = -1;
  // The main block. Its front has two holes: the desk's window, and the door.
  k.gable({ x0, x1, z0, z1, y0: 0.42, e: 5.15, r: 7, zr, wall, roof, trim, over: 0.38, rake: 0.28, gutter: true, seg: 1.2, holes: { f: [[-0.6 + 1.6, 1.7 + 1.6, 1.15, 2.55], [-4.58 + 1.6, -3.62 + 1.6, 0, F + 2.06]] } });
  // A few boards put back without paint, and a patch of newer shingles: he means to get to it.
  for (const [x, y, w] of [[-0.95, 0.72, 0.5], [1.85, 3.02, 0.26], [-0.9, 3.46, 0.7]]) k.at(x, y, z1 + 0.018, 0, () => k.box(w, 0.19, 0.03, 0x9fb3bc, 0, 0, 0, 'k'), -0.12);
  // The gable over his bedroom, over the porch.
  k.at(-3.2, 0, 0, 0, () => k.at(0, 0, 0, -Math.PI / 2, () => k.gable({ x0: -0.6, x1: 2.34, z0: -1.25, z1: 1.25, y0: 5.1, e: 5.15, r: 6.35, wall, roof, trim, over: 0.3, rake: 0.25, sides: 'r', foot: null, corners: false, rakes: 'r' })));
  // One-storey kitchen on the end.
  k.gable({ x0: 2, x1: 5.3, z0: -4.3, z1: 0.6, y0: 0.42, e: 3.05, r: 4.5, wall, roof, trim, over: 0.32, rake: 0.25, sides: 'fkr', gutter: true, rakes: 'r', holes: { k: [[3.65 - 4.35, 3.65 - 2.85, 1.45, 2.55]], r: [[2.25, 3.35, 1.25, 2.55]] } });
  k.at(0, 0, z1, 0, () => {
    k.at(0.55, 1.85, 0, 0, () => {                     // the desk's window: a wide pane between two narrow sashes that open
      k.window('desk', 0, 0, 2.3, 1.4, { trim, glass: false, bars: false });
      for (const x of [-0.62, 0.62]) k.box(0.07, 1.4, 0.09, trim, x, 0, 0.02, 'ud'); for (const e of [-1, 1]) { k.box(0.5, 0.045, 0.05, trim, e * 0.89, 0.12, 0.01); }
      for (const y of [-0.68, 0.68]) k.box(2.3, 0.045, 0.06, trim, 0, y, 0.01);
    });
    k.box(2.3, 0.2, 0.22, 0x5f4a36, 0.55, 0.93, 0.2, 'k'); for (let i = 0; i < 11; i++) k.blob(-0.5 + i * 0.21, 1.06, 0.2, 0.11, 0.08, i % 3 ? 0x5e7f44 : FLOWERS[i % 5], 0.3, 5);
    k.window('bedroom', -3.2, 4.72, 1.15, 1.2, { trim, over: 1, curtain: 0xb9a27c }); k.window('stairs', 0.55, 4.4, 0.8, 0.95, { trim, over: 1, shade: 0.35 });
    k.at(-4.1, F, 0, 0, () => { for (const e of [-1, 1]) k.box(0.12, 2.06, 0.18, trim, e * 0.54, 1.03, 0.02, 'd'); k.box(1.24, 0.15, 0.18, trim, 0, 2.13, 0.02); k.box(1, 0.04, 0.24, rgb(WOOD, 0.9), 0, 0.02, 0.04); });
    k.porch({ x0: -5.2, x1: -1.3, out: 1.6, y: F, hi: 3.55, lo: 2.85, posts: [-5.08, -3.05, -1.42], gap: [-4.95, -3.25], stepW: 1.7, trim, roof, deck: 0x8b8274 });
    k.at(-2.2, F, 0.36, 0, () => bench(k, 0x4f7a74, 1.25)); k.box(0.42, 0.06, 0.3, 0xb5503c, -1.85, F + 0.52, 0.38);
    // The hook by the door with his helmet on it, the lamp, the mail, a mat, boots, a pump left out, a basket of flowers.
    k.bar([-3.22, 1.98, 0], [-3.22, 1.95, 0.13], 0.025, IRON, true); k.at(-3.22, 1.78, 0.13, 0, () => { k.blob(0, 0, 0, 0.15, 0.1, 0xe0c23c, 0.05, 8); for (const e of [-0.06, 0, 0.06]) k.box(0.025, 0.012, 0.2, 0x26282a, e, 0.098 - Math.abs(e) * 0.5, 0); k.bar([-0.1, -0.02, 0.05], [0, -0.24, 0.05], 0.012, 0x26282a); k.bar([0.1, -0.02, 0.05], [0, -0.24, 0.05], 0.012, 0x26282a); }, 0.5);
    k.box(0.05, 0.05, 0.14, IRON, -4.92, 2.42, 0.07); k.lamp(-4.92, 2.24, 0.17, { reach: 4.2, power: 1.1 });
    k.box(0.24, 0.3, 0.1, 0x35543a, -3.42, 1.32 + 0.3, 0.07, 'k'); k.box(0.26, 0.03, 0.14, 0x2a4430, -3.42, 1.78, 0.08);
    k.box(0.8, 0.02, 0.45, 0x6a5a40, -4.1, F + 0.01, 0.42); for (const e of [0, 1]) { k.box(0.09, 0.22, 0.11, 0x5a6a3a, -4.78 + e * 0.12, F + 0.11, 0.16); k.box(0.09, 0.09, 0.25, 0x5a6a3a, -4.78 + e * 0.12, F + 0.045, 0.24); }
    k.rod([-1.6, F + 0.03, 0.2], [-1.6, F + 0.62, 0.14], 0.03, 0.03, 6, 0xb5503c); k.box(0.24, 0.03, 0.03, IRON, -1.6, F + 0.65, 0.135); k.box(0.16, 0.03, 0.1, IRON, -1.6, F + 0.02, 0.2);
    k.bar([-2.23, 2.85, 1.46], [-2.23, 2.52, 1.46], 0.012, IRON); k.blob(-2.23, 2.4, 1.46, 0.2, 0.15, 0x5e7f44, 0.3, 7); for (let i = 0; i < 6; i++) k.blob(-2.23 + Math.cos(i) * 0.17, 2.42 + (i % 2) * 0.07, 1.46 + Math.sin(i) * 0.17, 0.06, 0.05, 0xe58aa0, 0.2, 4);
    k.downpipe(1.86, 0, 5.05, trim, 1);
  });
  // The other walls.
  k.at(x0, 0, 0, -Math.PI / 2, () => { k.window('side', 1.1, 1.75, 0.95, 1.3, { trim, curtain: 0xc9bd92 }); k.window('bath', 0.9, 4.35, 0.75, 0.9, { trim, shade: 0.5 }); k.window('attic', -1, 5.9, 0.5, 0.55, { trim, bars: false }); k.window('hall', -3.2, 4.35, 0.8, 1, { trim }); });
  k.at(x1, 0, 0, Math.PI / 2, () => { k.window('spare', -1.4, 4.55, 0.85, 1, { trim, curtain: 0x9fb0b4 }); });
  k.at(0, 0, z0, Math.PI, () => {                      // x runs the other way round here
    k.window('kitchen', -3.6, 2, 1.5, 1.1, { trim, over: 2, glass: false, bars: true }); k.pane('kitchen', -4.35, -2.85, 1.45, 2.55, { curtain: 0xd9b45a, plant: true, spill: 2 });
    k.window('back', 1.2, 4.35, 0.95, 1.15, { trim }); k.window('back2', -0.9, 4.35, 0.95, 1.15, { trim }); k.window('pantry', 1.7, 1.95, 0.6, 0.8, { trim, bars: false });
    k.door(3.9, F, 0.9, 2, 0x5d7a86, { trim, glass: 'half', id: 'backdoor' });
    // The back step: a landing with a rail on one side and two treads down, where you can sit and look west over the roofs.
    k.at(3.9, 0, 0, 0, () => {
      for (let i = 0; i < 7; i++) k.quad([-0.85, F, (i + 1) * 0.186], [0.85, F, (i + 1) * 0.186], [0.85, F, i * 0.186], [-0.85, F, i * 0.186], rgb(0x8b8274, 0.9 + k.r() * 0.2)); k.box(1.7, 0.1, 1.3, rgb(trim, 0.85), 0, F - 0.055, 0.65, 'uk'); for (const e of [-1, 1]) for (const z of [0.15, 1.2]) k.box(0.12, F - 0.1, 0.12, 0x7a6a54, e * 0.76, (F - 0.1) / 2, z, 'ud');
      k.steps(0, F, 1.3, 1.5, 0x8b8274, trim); k.box(0.09, 0.95, 0.09, trim, -0.78, F + 0.47, 1.22, 'd'); k.box(0.07, 0.06, 1.25, trim, -0.78, F + 0.92, 0.62); k.box(0.05, 0.05, 1.2, trim, -0.78, F + 0.5, 0.62); k.drift(1.6, 1.2, 0, F, 0.62, 0.12);
      k.at(0, 2.32, 0, 0, () => { k.at(0, 0, 0.75, 0, () => k.slope(-0.8, 0.8, 0.75, 0.42, 0.1, roof, { trim, step: 0.25 })); for (const e of [-1, 1]) k.bar([e * 0.66, -0.55, 0.03], [e * 0.66, 0, 0.68], 0.07, trim); });
      k.box(0.05, 0.05, 0.12, IRON, -0.68, 1.98, 0.06); k.lamp(-0.68, 1.82, 0.15, { id: 'back', reach: 3, power: 0.8 }); k.rod([0.62, F, 0.32], [0.62, F + 0.24, 0.32], 0.13, 0.16, 7, 0xb0694a); k.blob(0.62, F + 0.36, 0.32, 0.19, 0.16, 0x6f8f4a, 0.3, 6);
    });
    k.at(0.55, 0, 0.32, 0, () => woodpile(k, 2.1, 6)); k.downpipe(-1.86, 0, 5.05, trim, 1); k.downpipe(-5.1, 0, 2.95, trim, -1);
  });
  k.at(5.3, 0, 0, Math.PI / 2, () => { k.window('kitchen', 2.8, 1.9, 1.1, 1.3, { trim, over: 1, curtain: 0xd9b45a, spill: 2 }); k.box(0.5, 0.7, 0.24, 0x8b8f8c, 0.6, 1.3, 0.14, 'k'); k.bar([0.6, 0.95, 0.1], [0.6, 0, 0.1], 0.05, 0x8b8f8c); });
  k.chimney(-5.33, -2.2, 0.5, 0.95, -0.3, 2.6); k.chimney(-5.3, -2.2, 0.44, 0.7, 2.6, 7.75);
  // The yard on the kitchen side: a bench of tools against the wall, a stand with nothing in it, a rack with an old bike.
  k.at(3.7, 0, 0.62, 0, () => {
    k.box(2, 0.06, 0.62, 0xa07a4c, 0, 0.9, 0.33); for (const e of [-1, 1]) for (const z of [0.1, 0.56]) k.box(0.09, 0.88, 0.09, 0x86633c, e * 0.9, 0.44, z, 'ud'); k.box(1.8, 0.04, 0.5, 0x86633c, 0, 0.3, 0.33); k.box(0.2, 0.14, 0.2, 0x3f5a6a, 0.78, 1, 0.4); k.box(0.22, 0.06, 0.08, 0x3f5a6a, 0.78, 1.1, 0.42);
    k.box(1.9, 0.85, 0.03, 0xb99a6c, 0, 1.62, 0.05, 'k'); for (let i = 0; i < 9; i++) { const x = -0.82 + i * 0.2, h = 0.16 + (i * 7 % 5) * 0.05; k.box(i % 3 === 1 ? 0.07 : 0.03, h, 0.025, [0x5a6a72, 0xb5503c, 0x8a8d8e][i % 3], x, 1.72 - h / 2 + 0.12, 0.08); k.box(0.05, 0.08, 0.03, i % 2 ? 0xd0a53c : 0x2f4a6a, x, 1.72 - h + 0.1, 0.08); }
    k.at(-0.62, 1.35, 0.09, 0, () => k.ring(0.09, 0.02, 9, 0xa9acad, 0.01)); k.at(0.5, 1.36, 0.09, 0, () => k.ring(0.075, 0.018, 9, 0xa9acad, 0.01)); k.box(0.3, 0.2, 0.22, 0x9a3f30, -0.5, 1.03, 0.34); k.box(0.14, 0.02, 0.03, IRON, -0.5, 1.15, 0.34); k.rod([-0.1, 0.93, 0.4], [-0.1, 1.05, 0.4], 0.05, 0.05, 6, 0x35607a); k.rod([0.12, 0.93, 0.3], [0.12, 1.12, 0.3], 0.03, 0.025, 6, 0xe8b64a);
    for (let i = 0; i < 3; i++) k.at(0.35, 0.35 + i * 0.05, 0.33, 0, () => k.ring(0.24, 0.05, 9, 0x2a2a2a, 0.045), Math.PI / 2); k.drift(2, 0.6, 0, 0.93, 0.33, 0.12);
  });
  for (let i = 0; i < 9; i++) { const x = 2.75 + (i % 3) * 0.95 + (k.r() - 0.5) * 0.1, z = 1.75 + (i / 3 | 0) * 0.78; k.at(x, 0.015, z, (k.r() - 0.5) * 0.12, () => k.box(0.86, 0.05, 0.7, rgb(0x9a958a, 0.88 + k.r() * 0.2), 0, 0, 0, 'd')); }
  k.at(3.7, 0, 2.55, 0, () => {                        // the stand
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + 0.5; k.bar([0, 0.42, 0], [Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5], 0.035, 0x35607a, true); } k.rod([0, 0.3, 0], [0, 1.5, 0], 0.027, 0.024, 6, 0x35607a); k.bar([0, 1.46, 0], [0, 1.5, 0.3], 0.04, IRON, true); k.box(0.07, 0.17, 0.1, 0x26282a, 0, 1.5, 0.36); k.bar([0.02, 1.5, 0.28], [0.17, 1.5, 0.28], 0.02, 0xc9a24a, true); k.rod([0, 1.02, 0], [0, 1.05, 0], 0.17, 0.17, 8, 0x35607a);
  });
  k.at(6.05, 0, -0.6, Math.PI / 2, () => {             // the rack, along the end wall
    k.bar([-1.3, 0.04, 0.2], [1.3, 0.04, 0.2], 0.05, 0x8a8d8e, true); k.bar([-1.3, 0.04, -0.25], [1.3, 0.04, -0.25], 0.05, 0x8a8d8e, true); for (let i = 0; i < 6; i++) { const x = -1.15 + i * 0.46; for (const e of [-0.05, 0.05]) { k.bar([x + e, 0.04, 0.2], [x + e, 0.5, 0.02], 0.022, 0x8a8d8e); k.bar([x + e, 0.5, 0.02], [x + e, 0.04, -0.25], 0.022, 0x8a8d8e); } }
    k.at(-1.15, 0, 0.42, Math.PI / 2, () => k.bike(0x6a8f5a, { side: flip ? -1 : 1, basket: true, lite: true })); k.at(-0.23, 0, 0.42, Math.PI / 2, () => k.bike(0x8a3f34, { side: flip ? -1 : 1, lite: true }), 0.05);
  });
  // Grown up round it: a bush or two at the corners, a hose, a sunflower by the bench.
  for (const [x, z, r, h] of [[-5.45, 1.5, 0.4, 0.4], [-1.05, 2.75, 0.26, 0.24], [2.35, 0.95, 0.24, 0.3], [-5.6, -4, 0.5, 0.5], [1.5, -4.7, 0.42, 0.36]]) k.blob(x, h * 0.8, z, r, h, [0x55713c, 0x6a8347, 0x4f6a3a][(r * 50 | 0) % 3], 0.25, 7);
  k.at(5.36, 0.9, 0.2, Math.PI / 2, () => k.ring(0.17, 0.07, 9, 0x4f7a3c, 0.09));

  // The door swings in on its left side; the glass of the desk's window is seen through from near by, and a plain pane like the others from far.
  const dk = new Kit(3, flip); dk.at(0.475, 0, 0, 0, () => dk.leaf(0.95, 2.04, DOOR, { glass: 'half', id: 'door', knob: 0xc9a24a })); const door = dk.build();
  const S = flip ? -1 : 1; door.position.set(S * -4.575, F + 0.01, z1 - 0.03);
  const fk = new Kit(4, flip); fk.at(0.55, 1.85, z1 - 0.02, 0, () => fk.pane('desk', -1.13, 1.13, -0.68, 0.68, { chair: true, spill: 0 })); const far = fk.build({ cast: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.36), new THREE.MeshLambertMaterial({ color: 0xbcd0d8, transparent: true, opacity: 0.13, depthWrite: false })); glass.position.set(S * 0.55, 1.85, z1 - 0.01);
  const inside = room(flip), near = new THREE.Group(); near.add(inside, glass); near.visible = false;
  // The desk's light also falls out over the sill, the flowers and the end of the porch.
  k.windows.push({ id: 'desk', ...(() => { const p = k.where(0.55, 1.85, z1); return { x: p.x, y: p.y, z: p.z }; })(), w: 2.3, h: 1.4, face: 0, evening: 0.9, src: [{ from: 0, to: 0, weigh: [], at: k.where(0.55, 1.75, z1 + 0.3), dir: V(0, 0, 1), reach: 2.6, power: 0.9 }], changed(mode, n) {
    const c = MODES[mode], w = far.userData.windows[0]; w.mode = mode; w.dim = n; far.userData.apply();
    const s = mode === 'screen' || mode === 'green'; inside.userData.light({ lamp: mode === 'lit' ? n : mode === 'candle' ? 0.25 * n : 0, screen: s ? 1 : 0, color: c ?? MODES.green });
  } });
  k.windows.push({ id: 'door', ...(() => { const p = k.where(-4.1, F + 1.4, z1); return { x: p.x, y: p.y, z: p.z }; })(), w: 0.63, h: 0.88, face: 0, evening: 0, src: [], changed(mode, n) { const w = door.userData.windows[0]; w.mode = mode; w.dim = n; door.userData.apply(); } });
  const kw = k.windows.find(w => w.id === 'kitchen'); kw.evening = 0.8; kw.changed = (mode, n) => inside.userData.light({ kitchen: mode === 'dark' ? 0 : mode === 'candle' ? 0.3 * n : n });
  let open = 0, close = false, shown = null;
  const show = () => { const on = close || open > 0.02; if (on === shown) return; shown = on; near.visible = on; far.visible = !close; };
  const eye = new THREE.Vector3(), here = new THREE.Vector3();
  // Which it is goes by the camera that draws the house: in within 25 m, out again past 27.
  const look = camera => { eye.setFromMatrixPosition(camera.matrixWorld); here.setFromMatrixPosition(g.matrixWorld); const d = eye.distanceTo(here); close = d < (close ? 27 : 25); shown = null; show(); };
  const spots = Object.fromEntries(Object.entries(SPOTS).map(([id, s]) => [id, flip ? { ...s, x: -s.x, yaw: -s.yaw } : s]));
  const g = k.build({ extra: [door, far, near], userData: { room: near, look, spots, light: inside.userData.light } });
  g.userData.door = { group: door, set(t) { open = t; door.rotation.y = S * 1.75 * t; show(); }, get open() { return open; } };
  g.userData.mesh.onBeforeRender = (r, s, camera) => { if (!r.getRenderTarget()) look(camera); };       // not for a pond's picture of it, or the filming lens's
  show(); return g;
}
const turned = (list, flip) => flip ? list.map(q => ({ ...q, x: -q.x })) : list;
export const OWN = {
  home: { ...SIZES.home, floors: turned(FLOORS, true), solids: turned(SOLIDS, true), draw: o => home(o, true) },
  'home-flip': { ...SIZES['home-flip'], floors: FLOORS, solids: SOLIDS, draw: o => home(o, false) },
};

// ---- the fence ----
// Low white pickets along points, [x, z] or [x, y, z], with one opening 1.2 m wide between two taller posts. `gate` is the point the opening
// goes nearest to (else the middle). `height(x, z)` stands it on the ground. The opening is left empty; userData.gate says where it is:
// { x, y, z, yaw (facing out, the fence's left hand), w, left, right } with the two posts' own places, for whoever hangs a gate there.
export function fence(points, { gate, height, color = WHITE, seed = 3, gap = 1.2, h = 0.85 } = {}) {
  const k = new Kit(seed), P = points.map(p => p.length > 2 ? { x: p[0], y: p[1], z: p[2] } : { x: p[0], y: height?.(p[0], p[1]) ?? 0, z: p[1] }), legs = [];
  let total = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b.x - a.x, b.z - a.z); legs.push({ a, b, L, from: total }); total += L; }
  let g = total / 2;
  if (gate) { const [gx, gz] = Array.isArray(gate) ? [gate[0], gate.at(-1)] : [gate.x, gate.z]; let best = 1e9; for (const s of legs) { const t = Math.min(1, Math.max(0, ((gx - s.a.x) * (s.b.x - s.a.x) + (gz - s.a.z) * (s.b.z - s.a.z)) / s.L ** 2)), d = Math.hypot(s.a.x + (s.b.x - s.a.x) * t - gx, s.a.z + (s.b.z - s.a.z) * t - gz); if (d < best) { best = d; g = s.from + t * s.L; } } }
  const leg = legs.find(s => g <= s.from + s.L) ?? legs.at(-1); g = Math.min(Math.max(g, leg.from + gap / 2 + 0.15), leg.from + leg.L - gap / 2 - 0.15);
  const on = d => { const s = legs.find(q => d <= q.from + q.L + 1e-6) ?? legs.at(-1), t = (d - s.from) / s.L, x = s.a.x + (s.b.x - s.a.x) * t, z = s.a.z + (s.b.z - s.a.z) * t; return { x, z, y: height ? height(x, z) : s.a.y + (s.b.y - s.a.y) * t, yaw: Math.atan2(-(s.b.z - s.a.z), s.b.x - s.a.x) }; };
  const post = (d, tall, big) => { const q = on(d); k.at(q.x, q.y, q.z, q.yaw, () => { k.box(big, tall + 0.3, big, color, 0, tall / 2 - 0.15, 0, 'ud'); k.box(big + 0.05, 0.04, big + 0.05, color, 0, tall, 0); k.rod([0, tall + 0.02, 0], [0, tall + 0.1, 0], big * 0.72, 0.01, 4, color, false); k.drift(big + 0.04, big + 0.04, 0, tall + 0.03, 0, 0.12); }, 0, (k.r() - 0.5) * 0.03); };
  for (const e of [-1, 1]) post(g + e * (gap / 2 + 0.07), 1.12, 0.14);
  for (const s of legs) {
    const run = (a, b) => {
      if (b - a < 0.2) return; const n = Math.max(1, Math.round((b - a) / 2.1));
      for (let i = 0; i < n; i++) {
        const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, A = on(p + 1e-4), B = on(q - 1e-4); if (i) post(p, 0.92, 0.1);
        for (const y of [0.24, 0.62]) k.bar([A.x, A.y + y, A.z], [B.x, B.y + y, B.z], 0.055, rgb(color, 0.9));
        const m = Math.round((q - p) / 0.145);
        for (let j = 0; j < m; j++) { const c = on(p + (q - p) * (j + 0.5) / m), t = h * (0.98 + k.r() * 0.04), tint = rgb(color, 0.9 + k.r() * 0.14), w = 0.038; if (k.r() < 0.012) continue; k.at(c.x, c.y, c.z, c.yaw, () => { const zf = 0.05, zb = 0.03, f = z => [[-w, 0.06, z], [w, 0.06, z], [w, t - 0.07, z], [0, t, z], [-w, t - 0.07, z]]; k.poly(f(zf), tint); k.poly(f(zb).reverse(), tint); for (const e of [1, 2, 3, 4]) { const a = f(zf), b = f(zb), i2 = (e + 1) % 5; k.quad(a[e], b[e], b[i2], a[i2], tint); } if (j % 3 === 1) k.drift(0.07, 0.05, 0, t - 0.05, 0.04, 0.09); }, 0, (k.r() - 0.5) * 0.03); }
      }
    };
    const G0 = g - gap / 2 - 0.07, G1 = g + gap / 2 + 0.07, E = s.from + s.L;
    if (s === leg) { run(s.from, G0); run(G1, E); } else run(s.from, E);
    if (s.from > 0) post(s.from, 0.98, 0.11);
  }
  post(0.001, 0.98, 0.11); post(total - 0.001, 0.98, 0.11);
  const out = k.build(), q = on(g), l = on(g - gap / 2 - 0.07), r = on(g + gap / 2 + 0.07); out.userData.gate = { ...q, w: gap, left: l, right: r }; return out;
}
