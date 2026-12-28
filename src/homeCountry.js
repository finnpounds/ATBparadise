// What people have made out in the country on Homespoke: Lantern Wood's lanterns, the bench on Sundown Field, the hot spring, garden plots, the
// pharmacist's hedge, stiles and field gates. Looks only: homePlots.js says how big each is, what is solid and where one can sit or stand.
//
// COUNTRY[kind](o) makes one, in its own frame: the origin on the ground at its middle, its front toward +z, metres. o.ground(x, z) is the land's
// height there over the origin (level if left out). lanternWood is the one laid in the world's own metres, at the world's middle.
// Each is a mesh (and a second for its snow, there only when snow lies), built with homeMesh.js's Kit, so one material does for all of it and the houses.
//
// userData of all of them: solids, floors, seats; snow(k) and night(k), 0 to 1; tick(t), seconds, only when near; season(look), the year's look there
// (seasons.js), for what grows; show(yes), to have it not be there at all (its solids are for whoever put them in: homePlots.js `solidly`).
//   lanternWood  out(k), 0 all lit to 1 all out, going out one by one from the start of the trail; set(i, on), all(on); lit(i); spots
//   hotSpring    set('found') just the pool, 'open' with the towels, the lantern and the rest of it; water, its height
//   hedge        rustle(), somebody's disc has gone in; cup, where the cup stands
//   gate         open(k), 0 shut to 1 swung right back
import * as THREE from 'three';
import { Kit, rgb, dice, WOOD, STONE, IRON, FLOWERS } from './homeMesh.js';
import { letters } from './homeMill.js';
import { PLOTS, POOL, PLOT, HEDGE, STILES, poolEdge, poolTop, hedgeTop } from './homePlots.js';

const flat = () => 0, TAU = Math.PI * 2, GREY = 0x8b8172, SPLIT = 0x9a8a70, ROPE = 0xa8946a, MUD = 0x6b5540, MOSSY = 0x6f7a48;
const mix = (a, b, t) => a + (b - a) * t, pick = (r, list) => list[(r() * list.length) | 0], clamp = v => Math.min(1, Math.max(0, v));

// ---- what moves ----
// Lanterns on their cords, water, a shaken hedge: the same light and glow as Kit's own material, and each corner has a `sway` (how far under what it hangs from,
// its own time, how much it bobs). One clock for all of them, wound by whichever is near enough to be ticked.
export const CLOCK = { value: 0 };
let MOVING = null;
function moving() {
  if (MOVING) return MOVING;
  MOVING = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  MOVING.onBeforeCompile = function (s, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, renderer);            // sky.js gives every material the light there
    s.uniforms.swayAt = CLOCK;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow;\nattribute vec3 sway;\nuniform float swayAt;\nvarying vec3 vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\ntransformed += vec3(sin(swayAt * 1.25 + sway.y) * 0.075 * sway.x, sin(swayAt * 1.5 + sway.y) * sway.z, cos(swayAt * 0.95 + sway.y * 1.7) * 0.055 * sway.x);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * 1.6;');
  };
  MOVING.customProgramCacheKey = () => 'country-sway'; MOVING.dispose = () => {};
  return MOVING;
}

export class Yard extends Kit {
  constructor(seed) { super(seed); this.W = []; this.hook = null; this.time = 0; this.bob = 0; this.moves = false; }
  put(x, y, z, c) { super.put(x, y, z, c); this.W.push(this.hook == null ? 0 : Math.max(0, this.hook - this.P.at(-2)), this.time, this.bob); }
  // Everything fn makes hangs from a point y up in this frame, and swings.
  hang(y, fn) { this.hook = this.where(0, y, 0).y; this.time = this.r() * 6.3; this.moves = true; fn(); this.hook = null; this.time = 0; }
  // A turned shape, up from its foot: [[y, r], ...]; c a colour, or one for each step. Open at its ends unless a radius is 0.
  lathe(prof, n, c, turn = 0) {
    const P = ([y, r], k) => { const t = (k + turn) / n * TAU; return [Math.cos(t) * r, y, -Math.sin(t) * r]; };
    for (let i = 1; i < prof.length; i++) { const q = rgb(Array.isArray(c) ? c[i - 1] : c); for (let k = 0; k < n; k++) { const a = P(prof[i - 1], k), b = P(prof[i - 1], k + 1), d = P(prof[i], k + 1), e = P(prof[i], k); if (prof[i - 1][1] < 1e-4) this.tri(a, d, e, q); else if (prof[i][1] < 1e-4) this.tri(a, b, d, q); else this.quad(a, b, d, e, q); } }
  }
  // A stone: a box knocked out of true, no two alike, lighter on top; a few with lichen.
  stone(w, h, d, c, x, y, z, yaw = 0, rough = 0.16, tip = 0.1) {
    this.at(x, y, z, yaw, () => {
      const j = () => 1 - this.r() * rough * 1.6, v = [-1, 1].flatMap(b => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, e]) => [a * w / 2 * j(), b * h / 2 * (b > 0 ? j() : 1), e * d / 2 * j()])), k = 0.88 + this.r() * 0.24, side = rgb(c, k * 0.84), top = rgb(this.r() < 0.14 ? 0x9c9f82 : c, k * 1.05);
      for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; this.quad(v[i], v[n], v[4 + n], v[4 + i], side); }
      this.quad(v[4], v[5], v[6], v[7], top);
    }, (this.r() - 0.5) * tip, (this.r() - 0.5) * tip);
  }
  board(w, h, d, c, x, y, z, no = '') { this.box(w, h, d, rgb(c, 0.9 + this.r() * 0.2), x, y, z, no); }
  words(text, h, c, x, y, z, more) {                   // homeMill.js's sign painter
    const v = new THREE.Vector3(), m = new THREE.Matrix4(), q = rgb(c);
    for (const [geo, , px, py, pz, rx, ry, rz] of letters(text, h, c, x, y, z, more)) { const a = geo.attributes.position, i = geo.index.array; m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(px, py, pz); for (const k of i) { v.fromBufferAttribute(a, k).applyMatrix4(m); this.put(v.x, v.y, v.z, q); } }
  }
  tuft(x, y, z, h, c, n = 4, lean = 0.4) { for (let k = 0; k < n; k++) { const t = (k + this.r()) / n * TAU, w = h * 0.09, a = Math.cos(t), b = Math.sin(t), e = lean * h * (0.6 + this.r() * 0.7), q = rgb(c, 0.8 + this.r() * 0.4), top = [x + a * e, y + h * (0.75 + this.r() * 0.35), z + b * e], p = [x - b * w, y, z + a * w], s = [x + b * w, y, z - a * w]; this.tri(p, s, top, q); this.tri(s, p, top, q); } }
  finish(kind, o, cast = true) {
    const g = this.build({ cast }), U = g.userData;
    if (this.moves) { U.mesh.geometry.setAttribute('sway', new THREE.Float32BufferAttribute(this.W, 3)); U.mesh.material = moving(); const was = U.tick; U.tick = t => { CLOCK.value = t % 3600; was(t); }; }
    U.mesh.geometry.computeBoundingSphere(); g.name = kind;
    return dressed(g, kind, o);
  }
}
const SIT = { hotSpring: 'The hot pool', sundownBench: 'The bench' };      // whose seats are for anybody (activities.js takes those with a name)
function dressed(g, kind, o) {
  const S = PLOTS[kind](o, o.ground), U = g.userData; Object.assign(U, { solids: S.solids, floors: S.floors, seats: SIT[kind] ? S.seats.map(s => ({ name: SIT[kind], ...s })) : S.seats, size: S });
  U.season ??= () => {}; U.show = yes => { g.visible = !!yes; };
  return g;
}

// ---- light that lies on the ground, and the air round a flame: one mesh each for however many lamps there are, there only after dark ----
export function pools(list, ground) {                          // [{ x, z, r, color }]
  const p = [], share = [], who = [], R = [[0, 0.5], [0.28, 0.36], [0.6, 0.13], [1, 0]], n = 12;
  list.forEach(({ x, z, r }, i) => { const v = (q, k, w) => { const t = k / n * TAU, X = x + Math.cos(t) * q * r, Z = z - Math.sin(t) * q * r; p.push(X, ground(X, Z) + 0.07, Z); share.push(w); who.push(i); }; for (let j = 0; j < 3; j++) for (let k = 0; k < n; k++) { const [a, u] = R[j], [b, w] = R[j + 1]; v(a, k, u); v(b, k, w); v(b, k + 1, w); if (j) { v(a, k, u); v(b, k + 1, w); v(a, k + 1, u); } } });
  const g = new THREE.BufferGeometry(), c = new THREE.Float32BufferAttribute(new Float32Array(p.length), 3); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', c);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false }));
  m.visible = false; m.userData.noMirror = true;
  m.userData.light = lit => { let any = 0; for (let i = 0; i < who.length; i++) { const k = share[i] * lit[who[i]], q = list[who[i]].color; any = Math.max(any, k); c.setXYZ(i, q[0] * k, q[1] * k, q[2] * k); } c.needsUpdate = true; m.visible = any > 0.004; };
  return m;
}
export function halos(list) {                                  // [{ x, y, z, r, color, drop, time }]
  const g = new THREE.BufferGeometry(), n = list.length, lit = new THREE.Float32BufferAttribute(new Float32Array(n), 1), of = (k, f) => g.setAttribute(k, new THREE.Float32BufferAttribute(list.flatMap(f), k === 'position' || k === 'tint' || k === 'hang' ? 3 : 1));
  of('position', q => [q.x, q.y, q.z]); of('tint', q => q.color); of('hang', q => [q.drop ?? 0, q.time ?? 0, q.r]); g.setAttribute('lit', lit); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { at: CLOCK, tall: { value: 900 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 tint, hang; attribute float lit; uniform float at, tall; varying vec3 vC;
      void main() { vec3 p = position + vec3(sin(at * 1.25 + hang.y) * 0.075 * hang.x, 0.0, cos(at * 0.95 + hang.y * 1.7) * 0.055 * hang.x); vec4 e = modelViewMatrix * vec4(p, 1.0);
        float f = 0.86 + 0.09 * sin(at * 7.1 + hang.y * 5.0) + 0.05 * sin(at * 13.7 + hang.y * 9.0), d = -e.z;
        vC = tint * lit * f * exp(-d * 0.006); gl_Position = projectionMatrix * e; gl_PointSize = lit > 0.004 ? min(tall * 0.4, tall * projectionMatrix[1][1] * hang.z / max(d, 0.4)) : 0.0; }`,
    fragmentShader: 'varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, k = max(0.0, 1.0 - r); gl_FragColor = vec4(vC * (0.3 * k * k + 0.35 * k * k * k * k * k), 1.0); }',
  }));
  m.onBeforeRender = r => { m.material.uniforms.tall.value = r.getRenderTarget()?.height ?? r.domElement.height; };
  m.visible = false; m.userData.noMirror = true;
  m.userData.light = l => { let any = 0; for (let i = 0; i < n; i++) { lit.array[i] = l[i]; any = Math.max(any, l[i]); } lit.needsUpdate = true; m.visible = any > 0.004; };
  return m;
}

export { moving };           // cozyMesh.js makes its places with the same

// ---- Lantern Wood ----
// Made by hand by people who had never made one, out of what there was: paper, tins, jars. Five kinds, each hung by its middle from y 0.
const FLAME = { amber: [1, 0.44, 0.08], red: [1, 0.2, 0.05], gold: [1, 0.62, 0.24], green: [0.56, 0.76, 0.2] };
const LANTERNS = {
  globe(k, r) {                                         // paper on hoops, a little out of round
    const [c, light] = pick(r, [[0xe9dcc0, 'gold'], [0xe9dcc0, 'amber'], [0xc65a3e, 'red'], [0xd9a24a, 'amber'], [0xa9b67c, 'green']]), R = 0.15 + r() * 0.05, H = R * (0.85 + r() * 0.4), y = -0.16 - H, n = 9, prof = [-0.94, -0.66, -0.25, 0.25, 0.66, 0.94].map(v => [y + v * H, R * Math.sqrt(1 - v * v * 0.93)]);
    k.rod([0, 0, 0], [0, y + H, 0], 0.006, 0.006, 3, IRON, false);
    const from = k.P.length / 3; k.lathe(prof, n, [rgb(c, 0.86), c, rgb(c, 1.05), c, rgb(c, 0.9)]);
    const w = []; for (const s of [0.36, 0.6, 0.72, 0.58, 0.32]) for (let i = 0; i < n * 6; i++) w.push(s);
    for (const v of [0, prof.length - 1]) k.lathe([[prof[v][0] - 0.014, prof[v][1] * 1.06], [prof[v][0] + 0.014, prof[v][1] * 1.06]], 7, 0x3a3029);
    k.lathe([[prof[0][0], 0], [prof[0][0], prof[0][1]]], 7, 0x5a4a38);
    return { from, w, y, light };
  },
  drum(k, r) {                                          // a paper tube with leaves pressed in it
    const c = pick(r, [0xefe3c8, 0xe8c98a, 0xd98a5a]), R = 0.12, y0 = -0.56, y1 = -0.2; k.rod([0, 0, 0], [0, y1, 0], 0.006, 0.006, 3, IRON, false);
    const from = k.P.length / 3; k.lathe([[y0, R], [(y0 + y1) / 2, R * 1.03], [y1, R]], 8, [rgb(c, 0.92), c]); const w = [...Array(48).fill(0.68), ...Array(48).fill(0.56)];
    for (let i = 0; i < 7; i++) { const t = (i + 0.5 + (r() - 0.5) * 0.4) / 7 * TAU, a = [Math.cos(t), -Math.sin(t)], y = y0 + 0.07 + r() * 0.22, s = 0.036, X = a[0] * R * 1.05, Z = a[1] * R * 1.05; k.quad([X - a[1] * s, y, Z + a[0] * s], [X, y - s * 1.3, Z], [X + a[1] * s, y, Z - a[0] * s], [X, y + s * 1.3, Z], pick(r, [0x9a3a22, 0xb0561f, 0x6f5a24])); w.push(0.25, 0.25, 0.25, 0.25, 0.25, 0.25); }
    for (const y of [y0, y1]) k.lathe([[y - 0.018, R * 1.08], [y + 0.018, R * 1.08]], 8, WOOD);
    return { from, w, y: (y0 + y1) / 2, light: 'amber' };
  },
  tin(k, r) {                                           // a bean tin, holes knocked in it with a nail
    const c = pick(r, [0xa9aeb0, 0x9a8f7c, 0x7f9a98]), R = 0.085, y0 = -0.42, y1 = -0.19; for (const e of [-1, 1]) k.rod([0, 0, 0], [e * R, y1, 0], 0.005, 0.005, 3, IRON, false);
    k.lathe([[y0, 0], [y0, R], [y1, R]], 9, [IRON, c]); for (const y of [y0 + 0.02, y1 - 0.02]) k.lathe([[y - 0.008, R * 1.05], [y + 0.008, R * 1.05]], 9, rgb(c, 0.8));
    const from = k.P.length / 3, w = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const t = (i + (j % 2) * 0.0 + 0.5) / 9 * TAU, q = 0.015, X = Math.cos(t) * R * 0.99, Z = -Math.sin(t) * R * 0.99, y = y0 + 0.055 + j * 0.06, a = [Math.sin(t) * q, Math.cos(t) * q]; k.quad([X - a[0], y, Z - a[1]], [X, y - q, Z], [X + a[0], y, Z + a[1]], [X, y + q, Z], 0x2a2320); w.push(1.7, 1.7, 1.7, 1.7, 1.7, 1.7); }
    k.lathe([[y1 - 0.03, R * 0.93], [y1 - 0.029, 0]], 7, 0x4a3a28); for (let i = 0; i < 21; i++) w.push(1.3);
    return { from, w, y: (y0 + y1) / 2, light: 'gold' };
  },
  jar(k, r) {                                           // a jam jar and a candle end
    const R = 0.075, y0 = -0.42, y1 = -0.23, glass = 0xb9cfca; for (const e of [-1, 1]) k.rod([0, 0, 0], [e * R * 0.8, y1 + 0.03, 0], 0.005, 0.005, 3, IRON, false);
    k.lathe([[y1 + 0.012, R * 0.86], [y1 + 0.045, R * 0.86]], 8, pick(r, [0xb0503a, 0xc9a24a, 0x9aa0a0]));
    const from = k.P.length / 3; k.lathe([[y0, 0], [y0, R], [y0 + 0.07, R], [y1 - 0.01, R], [y1 + 0.02, R * 0.8]], 8, [0xe8dfc6, 0xe8dfc6, glass, rgb(glass, 1.08)]);
    return { from, w: [...Array(24).fill(1.2), ...Array(48).fill(1.35), ...Array(48).fill(0.9), ...Array(48).fill(0.5)], y: y0 + 0.08, light: 'gold' };
  },
  house(k, r) {                                         // four panes under a tin roof, off somebody's porch
    const c = pick(r, [0x2f4a44, 0x6a3a2c, 0x3a3f44]), a = 0.085, b = 0.105, y0 = -0.5, y1 = -0.24, P = (s, i, y) => { const t = (i + 0.5) * Math.PI / 2; return [Math.cos(t) * s * 1.414, y, -Math.sin(t) * s * 1.414]; };
    k.rod([0, 0, 0], [0, y1 + 0.12, 0], 0.006, 0.006, 3, IRON, false); k.lathe([[y1, b * 1.75], [y1 + 0.08, 0.05], [y1 + 0.13, 0.03]], 4, [c, rgb(c, 0.8)], 0.5); k.box(a * 2.3, 0.025, a * 2.3, c, 0, y0 - 0.01, 0);
    for (let i = 0; i < 4; i++) k.rod(P(a, i, y0), P(b, i, y1), 0.011, 0.011, 4, c, false);
    const from = k.P.length / 3; for (let i = 0; i < 4; i++) k.quad(P(a, i, y0), P(a, i + 1, y0), P(b, i + 1, y1), P(b, i, y1), 0xe6dcb8);
    return { from, w: Array(24).fill(0.75), y: (y0 + y1) / 2, light: 'gold' };
  },
};
const KINDS = ['globe', 'globe', 'globe', 'drum', 'drum', 'jar', 'tin', 'house'];

export function lanternWood(o = {}) {
  const k = new Yard(o.seed ?? 31), g0 = o.ground ?? flat, spots = o.spots ?? [], r = k.r, lamps = [], air = [], pool = [];
  k.lamps = [];
  const lantern = (kind, y, under) => k.hang(y, () => k.at(0, y, 0, r() * 6.3, () => {
    const s = 1.12 + r() * 0.3, was = k.m; k.m = was.clone().multiply(new THREE.Matrix4().makeScale(s, s, s));
    const L = LANTERNS[kind](k, r), at = k.where(0, L.y, 0), color = FLAME[L.light]; k.m = was;
    lamps.push({ from: L.from, to: k.P.length / 3, weigh: L.w, at, dir: null, reach: 1.9, power: 0.5, color, id: lamps.length, force: 0 });
    const high = at.y - under; air.push({ x: at.x, y: at.y, z: at.z, r: kind === 'tin' ? 0.55 : 0.85, color, drop: -L.y * s, time: k.time }); pool.push({ x: at.x, z: at.z, r: 1.5 + high * 0.55, color: color.map((c, i) => c * [0.07, 0.066, 0.1][i] * (high > 2.6 ? 0.8 : 1.15)) });
  }));
  const lash = (x, y, z, thick) => k.at(x, y, z, 0, () => k.lathe([[-0.07, thick * 1.12], [0, thick * 1.25], [0.07, thick * 1.12]], 6, [ROPE, rgb(ROPE, 0.85)]));
  spots.forEach((s, i) => {
    const y0 = g0(s.x, s.z), kind = () => pick(r, KINDS);
    if (s.kind === 'cord') {
      const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), sag = 0.05 * w + 0.12, ya = g0(...s.a), yb = g0(...s.b), low = y0 + 2.75 + 0.62 + sag, A = Math.min(4.7, Math.max(3.4, low - ya)), B = Math.min(4.7, Math.max(3.4, low - yb));       // high enough over the trail for somebody stood on the pedals
      const p = t => [mix(s.a[0], s.b[0], t), mix(ya + A, yb + B, t) - 4 * sag * t * (1 - t), mix(s.a[1], s.b[1], t)], n = s.lamps, S = n * 2 + 2;
      for (let j = 0; j < S; j++) k.rod(p(j / S), p((j + 1) / S), 0.013, 0.013, 3, ROPE, false);
      [[s.a, p(0), ya], [s.b, p(1), yb]].forEach(([q, top, y], e) => {
        if (!s.posts?.[e]) return lash(...top, 0.17);
        const u = [q[0] - s.x, q[1] - s.z], l = Math.hypot(...u) || 1; k.rod([q[0], y - 0.4, q[1]], [q[0], top[1] + 0.22, q[1]], 0.062, 0.045, 6, rgb(0x7f6a4c, 0.85 + r() * 0.3)); lash(...top, 0.055); k.drift(0.09, 0.09, q[0], top[1] + 0.22, q[1], 0.1);
        k.rod(top, [q[0] + u[0] / l * 0.95, y - 0.05, q[1] + u[1] / l * 0.95], 0.011, 0.011, 3, ROPE, false); for (let j = 0; j < 4; j++) { const t = r() * TAU; k.stone(0.24, 0.18, 0.2, STONE, q[0] + Math.cos(t) * 0.2, y + 0.05, q[1] + Math.sin(t) * 0.2, t); }          // stayed with a cord to a peg
      });
      for (let j = 1; j <= n; j++) { const q = p(j / (n + 1)), big = (j + i) % 2; k.at(...q, 0, () => lantern(big ? pick(r, ['globe', 'drum', 'globe']) : kind(), 0, g0(q[0], q[2]))); }
    } else if (s.kind === 'bough') {                     // a stick lashed across a tree
      const reach = 0.95 + r() * 0.35, y = y0 + 2.45 + r() * 0.25, e = [s.x + s.n[0] * reach, y + 0.24, s.z + s.n[1] * reach]; lash(s.x, y - 0.03, s.z, s.thick);
      k.rod([s.x - s.n[0] * 0.35, y - 0.1, s.z - s.n[1] * 0.35], e, 0.034, 0.02, 5, rgb(WOOD, 0.85 + r() * 0.3)); k.drift(0.05, 0.05, e[0], e[1] + 0.02, e[2], 0.05);
      k.at(...e, 0, () => { k.lathe([[-0.02, 0.028], [0.02, 0.028]], 5, ROPE); lantern(kind(), -0.01, y0); });
    } else {                                             // a sapling bent over and tied
      const T = 2.35 + r() * 0.25, c = rgb(0x7f6a4c, 0.85 + r() * 0.3), P = [[0, -0.35], [0.02, 1.1], [0.05, T - 0.35], [0.2, T - 0.04], [0.45, T], [0.66, T - 0.13]], at = q => [s.x + s.n[0] * q[0], y0 + q[1], s.z + s.n[1] * q[0]];
      for (let j = 1; j < P.length; j++) k.rod(at(P[j - 1]), at(P[j]), 0.042 - j * 0.0045, 0.0375 - j * 0.0045, 5, c, j === P.length - 1);
      for (let j = 0; j < 4; j++) { const t = r() * TAU; k.stone(0.2, 0.15, 0.17, STONE, s.x + Math.cos(t) * 0.17, y0 + 0.04, s.z + Math.sin(t) * 0.17, t); }
      k.drift(0.3, 0.12, ...at([0.32, T + 0.03]), 0.07);
      k.at(...at(P.at(-1)), 0, () => lantern(kind(), 0, y0));
    }
  });
  k.lamps = lamps;
  const g = k.finish('lanternWood', { ...o, spots }, false), U = g.userData, N = lamps.length, ground = pools(pool, g0), glow = halos(air), level = new Float32Array(N).fill(1), told = new Float32Array(N).fill(1), shine = new Float32Array(N);
  if (N) g.add(ground, glow);
  let night = 0, gone = 0;
  const apply = () => { for (let i = 0; i < N; i++) { const late = i / Math.max(1, N - 1) * 0.92; level[i] = told[i] * clamp((1 - gone - late + 0.08) / 0.08); shine[i] = lamps[i].force = level[i] * clamp((night - 0.14 - 0.16 * ((i * 0.618) % 1)) / 0.22); } U.apply(); ground.userData.light(shine); glow.userData.light(shine); };        // lit one here and one there as it gets dark
  U.night = v => { v = Math.round(clamp(v) * 32) / 32; if (v !== night) { night = v; apply(); } };
  U.out = v => { v = clamp(v); if (v !== gone) { gone = v; apply(); } };
  U.set = (i, on) => { if (i < N) { told[i] = on === true ? 1 : +on; apply(); } }; U.all = on => { told.fill(on ? 1 : 0); gone = 0; apply(); };
  U.lit = i => shine[i]; U.spots = spots; U.places = air.map(({ x, y, z }) => ({ x, y, z }));
  apply(); return g;
}

// ---- the bench on Sundown Field ----
// Two wheels with nobody to turn them for its ends, three old planks to sit on. The grass in front is worn already.
export function sundownBench(o = {}) {
  const k = new Yard(o.seed ?? 32), g = o.ground ?? flat, R = 0.36, rim = 0x9aa0a2;
  for (const e of [-1, 1]) k.at(e * 1.14, g(e * 1.14, -0.05) + R + 0.015, -0.05, Math.PI / 2, () => {
    k.ring(R, 0.045, 18, 0x2b2a28, 0.05); k.ring(R - 0.038, 0.03, 18, rim, 0.034); k.rod([0, 0, -0.055], [0, 0, 0.055], 0.03, 0.03, 7, 0xb9bcbd);
    for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, q = t + (i % 2 ? 0.5 : -0.5); k.rod([Math.cos(q) * 0.026, Math.sin(q) * 0.026, i % 2 ? 0.035 : -0.035], [Math.cos(t) * (R - 0.05), Math.sin(t) * (R - 0.05), 0], 0.0045, 0.0045, 3, 0xc9cccc, false); }
    k.box(0.16, 0.12, 0.14, STONE, 0.2, -R + 0.03, 0); k.box(0.16, 0.12, 0.14, STONE, -0.2, -R + 0.03, 0);        // a stone either side, or it would roll off to look for the sea
  });
  const y = Math.max(g(-1, 0), g(1, 0), g(0, 0)), frame = 0x5e4a38;
  for (const e of [-0.86, 0.86]) { k.box(0.1, 0.075, 0.62, frame, e, y + 0.37, 0.0); k.box(0.1, 0.62, 0.09, frame, e, y + 0.09, 0.2, 'u'); k.bar([e, y - 0.2, -0.24], [e, y + 0.96, -0.36], 0.09, frame, true); }
  k.rod([-1.2, y + 0.375, -0.05], [1.2, y + 0.375, -0.05], 0.024, 0.024, 6, IRON);
  [[-0.16, SPLIT], [0.045, 0xa08b68], [0.25, 0x8f8068]].forEach(([z, c], i) => { k.at(0, y + 0.43, z, 0, () => { k.board(2.16 + i * 0.035, 0.05, 0.185, c, 0.01 * i, 0, 0); k.drift(2.1, 0.17, 0, 0.026, 0, 0.12); }, 0, (r => r * 0.006)(k.r() - 0.5)); });
  [[0.63, -0.3, 0xa08b68], [0.84, -0.325, SPLIT]].forEach(([h, z, c], i) => k.at(0, y + h, z, 0, () => { k.board(2.1 - i * 0.05, 0.16, 0.04, c, 0, 0, 0); if (i) k.drift(2, 0.05, 0, 0.082, 0, 0.09); }, -0.11));
  for (const e of [-0.86, 0.86]) for (const [h, z] of [[0.63, -0.274], [0.84, -0.3]]) k.box(0.028, 0.028, 0.012, IRON, e, y + h, z);
  k.at(0.97, y + 0.457, 0.2, 0.5, () => { k.lathe([[0, 0], [0, 0.036], [0.085, 0.04]], 8, [0x3f6f74, 0x4d8086]); k.lathe([[0.084, 0.034], [0.06, 0.034], [0.06, 0]].reverse(), 8, 0x3a2a1e); k.ring(0.001, 0.001, 3, IRON); });          // somebody's cup
  const wear = (x, z, rx, rz, c, n = 9) => { const m = [x, g(x, z) + 0.045, z], q = i => { const t = i / n * TAU, w = 0.85 + 0.25 * Math.sin(i * 2.3), X = x + Math.cos(t) * rx * w, Z = z - Math.sin(t) * rz * w; return [X, g(X, Z) + 0.02, Z]; }; for (let i = 0; i < n; i++) k.tri(m, q(i), q((i + 1) % n), rgb(c), rgb(c, 1.12), rgb(c, 1.12)); for (let i = 0; i < n; i++) k.flake([m, q(i), q((i + 1) % n)].map(([X, Y, Z]) => [X, Y + 0.004, Z, 0.05])); };
  for (const x of [-0.62, 0.05, 0.66]) wear(x, 0.62 + 0.05 * Math.sin(x * 9), 0.34, 0.2, 0x7d6845);                       // where feet go
  for (let i = 0; i < 11; i++) { const e = i % 2 ? 1 : -1, x = e * (1.0 + k.r() * 0.5), z = (k.r() - 0.55) * 0.8; k.tuft(x, g(x, z) - 0.02, z, 0.24 + k.r() * 0.16, pick(k.r, [0xa39250, 0x8a8a48, 0xb8a25c])); }
  return k.finish('sundownBench', o);
}

// ---- the hot spring ----
const steamy = () => new THREE.ShaderMaterial({
  uniforms: { at: CLOCK, tall: { value: 900 }, much: { value: 0.6 }, light: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 seed; uniform float at, tall, much; varying float vA, vR;
    void main() { float t = fract(at * (0.045 + 0.03 * seed.x) + seed.y); vec3 p = position + vec3(sin(at * 0.35 + seed.y * 20.0) * 0.35 * t + t * t * 0.9, t * (1.5 + 1.3 * seed.z), cos(at * 0.3 + seed.x * 20.0) * 0.3 * t);
      vec4 e = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e; vR = seed.x; float d = -e.z;
      vA = much * smoothstep(0.0, 0.18, t) * (1.0 - t) * (1.0 - t) * smoothstep(0.5, 2.2, d) * exp(-d * 0.012); gl_PointSize = min(tall * 0.6, tall * projectionMatrix[1][1] * (0.3 + 0.75 * t) / max(d, 0.5)); }`,
  fragmentShader: 'uniform float light; varying float vA, vR; void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0, k = max(0.0, 1.0 - r * r); gl_FragColor = vec4(vec3(0.93, 0.95, 0.97) * light, vA * k * k * 0.42); }',
});
function steam(n, top, seed) {
  const r = dice(seed), p = [], s = []; for (let i = 0; i < n; i++) { const t = r() * TAU, q = Math.sqrt(r()) * 0.85, [x, z] = poolEdge(t); p.push(x * q, top + 0.05, z * q); s.push(r(), r(), r()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(s, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, top + 1.5, 0), 5);
  const m = new THREE.Points(g, steamy()); m.onBeforeRender = q => { m.material.uniforms.tall.value = q.getRenderTarget()?.height ?? q.domElement.height; }; m.userData.noMirror = true; m.renderOrder = 2;
  return m;
}
export function hotSpring(o = {}) {
  const g0 = o.ground ?? flat, top = poolTop(g0), k = new Yard(o.seed ?? 33), r = k.r, N = 28, at = (i, out, y) => { const [x, z] = poolEdge(i / N * TAU, out); return [x, y ?? g0(x, z), z]; };
  // The water: milky, muddy at the edge, moving. Rings of it, each corner rising and falling in its own time.
  k.moves = true;
  const W = [[0, 0x86a096], [0.38, 0x819a8d], [0.72, 0x7b8c78], [1.03, 0x75755a]], P = (j, i) => { const [x, z] = poolEdge(i / N * TAU); return [x * W[j][0], top, z * W[j][0]]; }, wave = (j, i) => { const p = P(j, i % N), c = rgb(W[j][1], j ? 0.97 + 0.05 * Math.sin((i % N) * 2.7 + j) : 1); k.bob = j === 3 ? 0.004 : 0.02; k.time = j * 2.4 + (i % N) / N * TAU * j * 2; k.put(...p, c); };
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { wave(j, i); wave(j + 1, i); wave(j + 1, i + 1); if (j) { wave(j, i); wave(j + 1, i + 1); wave(j, i + 1); } }
  k.bob = 0; k.time = 0;
  // The ground round it, wet and warm: no snow ever lies here. Mud up to the water inside, trodden earth out to the grass.
  const lip = i => top + 0.06 + 0.03 * Math.sin(i * 1.7);
  for (let i = 0; i < N; i++) {
    const c = rgb(MUD, 0.85 + r() * 0.2), d = rgb(MUD, 1.12 + r() * 0.15), far = i => { const p = at(i % N, 0.95 + 0.3 * Math.sin((i % N) * 1.3) ** 2); return [p[0], p[1] + 0.035, p[2]]; }, low = i => { const p = at(i % N, 0.5); return [p[0], Math.max(p[1] + 0.05, Math.min(p[1] + 0.22, top - 0.1)), p[2]]; };
    const e = (i + 1) % N, A = at(i, 0.1, lip(i)), B = at(e, 0.1, lip(e)); k.quad(at(i, -0.12, top - 0.12), A, B, at(e, -0.12, top - 0.12), rgb(c, 0.7)); k.quad(A, low(i), low(e), B, c); k.quad(low(i), far(i), far(e), low(e), d);
  }
  // Stones set round it by hand, mossy on the side away from the sun, and a flat one to step over at the front.
  for (let i = 0; i < 21; i++) {
    const t = (i + 0.5) / 21 * TAU, a = Math.atan2(Math.sin(t), Math.cos(t)); if (Math.abs(a) < POOL.gap * 0.82) continue;
    const [x, z] = poolEdge(t, 0.2 + r() * 0.12), y = g0(x, z), h = Math.max(0.34, top - y + 0.2 + r() * 0.2), w = 0.62 + r() * 0.26; k.stone(w, h, 0.5 + r() * 0.16, pick(r, [0x7d7a73, 0x8b867b, 0x6f6e6a, 0x857c6c]), x, y + h / 2 - 0.06, z, -t + Math.PI + (r() - 0.5) * 0.5, 0.22, 0.16);
    if (r() < 0.45) k.at(x, y + h - 0.08, z, r() * 3, () => k.blob(0, 0, 0, 0.17 + r() * 0.1, 0.05, MOSSY, 0.3, 5));
    if (i % 3 === 0) { const [X, Z] = poolEdge(t + 0.1, 0.62), Y = g0(X, Z); k.stone(0.34, 0.26, 0.3, STONE, X, Y + 0.07, Z, r() * 3); }
  }
  { const [x, z] = poolEdge(0, 0.3), y = Math.max(g0(x, z) + 0.1, top); k.stone(1.35, y - g0(x, z) + 0.18, 0.62, 0x9a958a, x, (y + g0(x, z)) / 2 - 0.05, z, 0.04, 0.1, 0.02); k.stone(0.95, 0.16, 0.46, 0x8d887d, x + 0.15, g0(x + 0.15, z + 0.65) + 0.03, z + 0.65, -0.12, 0.12, 0.03); }
  // Where it runs over, at the lowest place: a stripe of rust and yellow down the bank.
  { let b = 0; for (let i = 0; i < 64; i++) { const t = i / 64 * TAU; if (Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) > 1 && g0(...poolEdge(t, 1.4)) < g0(...poolEdge(b, 1.4)) - 0.002 || !b) b = t || 2.6; }
    const u = [Math.sin(b), Math.cos(b)], n = [u[1], -u[0]], s = (d, e) => { const [x, z] = poolEdge(b, d), X = x + n[0] * e, Z = z + n[1] * e; return [X, (d < 0.3 ? top + 0.085 : g0(X, Z) + 0.075), Z]; }; for (let i = 0; i < 6; i++) { const a = -0.15 + i * 0.42, c = a + 0.42, w = 0.15 + i * 0.05, v = w + 0.05; k.quad(s(a, w), s(c, v), s(c, -v), s(a, -w), [0xb98a48, 0xc79a50, 0xb0703a, 0xa9743f, 0x8f6a42, 0x7a6242][i]); } }
  for (let i = 0; i < 26; i++) { const t = r() * TAU; if (Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.7) continue; const [x, z] = poolEdge(t, 0.72 + r() * 0.5); k.tuft(x, g0(x, z) - 0.03, z, 0.3 + r() * 0.28, pick(r, [0x5f8a45, 0x6f9a4c, 0x4f7a42]), 6, 0.75); }        // ferns: it is never winter here
  const LAMP = [3.17, g0(3.55, 1.55) + 1.6, 1.55]; (k.lamps = []).push({ from: 0, to: 0, at: new THREE.Vector3(...LAMP), dir: null, reach: 7, power: 1.5, color: FLAME.gold, id: 0 });       // it lights the stones and the water too
  const g = k.finish('hotSpring', o), U = g.userData, own = U.lamps[0], puffs = steam(46, top, 5); g.add(puffs);
  // What there is once people come: towels, a lantern, somewhere for a cup, a duck.
  const q = new Yard(34), lamps = q.lamps = []; let duck = [0.5, -0.35];
  { const x = -3.75, z0 = 0.4, z1 = 2.0, y = Math.max(g0(x, z0), g0(x, z1)) + 1.2; for (const z of [z0, z1]) { q.rod([x, g0(x, z) - 0.3, z], [x, y + 0.12, z], 0.05, 0.042, 6, 0x7f6a4c); q.drift(0.09, 0.09, x, y + 0.12, z, 0.1); } q.rod([x, y, z0 - 0.15], [x, y, z1 + 0.15], 0.03, 0.03, 6, 0x8f7a58);
    [[0.68, 0.42, 0.62, 0xd98a5a, 0xefe3c8], [1.17, 0.36, 0.5, 0x5f8f98, 0xe9e5da], [1.66, 0.4, 0.7, 0xe0c46a, 0xc0563c]].forEach(([z, w, l, c, s]) => { for (const e of [-1, 1]) q.at(x + e * 0.036, y + 0.03, z, e * Math.PI / 2, () => { const L = e < 0 ? l * 0.7 : l, cut = [0, 0.12, 0.2, 0.78, 0.86, 1]; for (let i = 0; i < 5; i++) q.quad([-w / 2, -L * cut[i + 1], 0.03 * cut[i + 1]], [w / 2, -L * cut[i + 1], 0.02], [w / 2, -L * cut[i], 0.02 * cut[i]], [-w / 2, -L * cut[i], 0.015], i % 2 ? s : c); }); q.box(0.09, 0.02, w, c, x, y + 0.035, z); }); }
  { const x = 3.55, z = 1.55, y = g0(x, z); q.rod([x, y - 0.3, z], [x + 0.03, y + 1.75, z], 0.05, 0.04, 6, 0x7f6a4c); q.rod([x + 0.03, y + 1.66, z], [x - 0.42, y + 1.78, z], 0.024, 0.018, 5, 0x7f6a4c); q.drift(0.08, 0.08, x + 0.03, y + 1.75, z, 0.09); q.at(x - 0.38, y + 1.77, z, 0, () => q.lamp(0, -0.28, 0, { size: 0.15, tall: 0.22, reach: 3.4, power: 0.8 })); q.rod([x - 0.38, y + 1.77, z], [x - 0.38, y + 1.6, z], 0.006, 0.006, 3, IRON, false); }
  for (const [x, z, c] of [[2.9, 2.3, 0x9a7d58], [-2.6, 2.75, 0x8b7355]]) { const y = g0(x, z); q.at(x, y, z, 0.4 * x, () => { q.rod([0, -0.1, 0], [0, 0.4, 0], 0.17, 0.155, 9, 0x6a5440, false); q.lathe([[0.4, 0.158], [0.401, 0]], 9, 0xb99a6e); if (x > 0) { q.at(0.03, 0.4, 0.02, 0, () => { q.lathe([[0, 0], [0, 0.04], [0.09, 0.043]], 8, 0xd8d2c2); q.lathe([[0.075, 0.037], [0.0751, 0]], 8, 0x5a3a22); }); } else q.box(0.24, 0.05, 0.17, 0x7a3f34, 0, 0.427, 0); }); q.drift(0.2, 0.2, x, y + 0.4, z, 0.1); }
  { const x = 2.45, z = 2.75, y = g0(x, z); q.at(x, y, z, -0.6, () => { for (const e of [-0.09, 0.09]) { q.blob(e, 0.06, 0, 0.055, 0.05, 0x3a2f28, 0.1, 5); q.box(0.09, 0.05, 0.24, 0x3a2f28, e, 0.03, 0.06); } }); }        // somebody's shoes, side by side
  q.moves = true; q.bob = 0.02; q.time = 1; q.at(duck[0], top + 0.02, duck[1], 2.2, () => { q.blob(0, 0.03, 0, 0.075, 0.05, 0xf0c23a, 0.06, 7); q.blob(0, 0.115, 0.045, 0.042, 0.042, 0xf4cc48, 0.05, 6); q.box(0.03, 0.012, 0.035, 0xd8702a, 0, 0.11, 0.095); }); q.bob = 0;
  const kit = q.finish('hotSpring', o); g.add(kit);
  const base = { night: U.night, snow: U.snow, tick: U.tick }; let cold = 0, dark = 0;
  U.lamps = kit.userData.lamps; U.water = top;
  U.night = v => { base.night(v); kit.userData.night(v); dark = v; puffs.material.uniforms.light.value = 1 - 0.78 * v; };
  U.snow = v => { base.snow(v); kit.userData.snow(v); cold = v; puffs.material.uniforms.much.value = 0.55 + 0.45 * cold; };
  U.tick = t => base.tick(t); U.state = 'open'; U.set = s => { U.state = s; kit.visible = s !== 'found'; own.force = kit.visible ? undefined : 0; U.apply(); }; U.set(o.state ?? 'open');
  return g;
}

// ---- garden plots ----
// Six beds, six people: one with a ruler, one who only wants sunflowers, one who went for pumpkins and lost the bed. What grows is made once for each part of
// the year, the first time that part comes round: 'young' (spring), 'green' (summer), 'ripe' (autumn), 'bare' (winter).
export const partOf = L => L.leaves < 0.35 ? (L.fresh > 0.5 && L.snow < 0.1 && L.mud > 0.5 ? 'young' : 'bare') : L.fresh > 0.45 ? 'young' : L.turn > 0.45 ? 'ripe' : 'green';
const LEAF = { young: 0x8fb85a, green: 0x5f9440, ripe: 0x8a8a3e, bare: 0x7a6c4c };
const CROPS = {
  // Lettuces and cabbages, in rows laid out with a string.
  rows(k, part, r) {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const x = -1.08 + i * 0.36, z = -0.42 + j * 0.42; if (part === 'young') k.tuft(x, 0.28, z, 0.1, 0x9ccc62, 3, 0.7);
      else if (part === 'bare') { if (j === 1) { k.rod([x, 0.27, z], [x, 0.46, z], 0.018, 0.022, 4, 0x8f9a6a); for (let q = 0; q < 4; q++) { const t = q * 1.57 + i; k.at(x, 0.46, z, t, () => k.quad([-0.05, 0, 0.02], [0.05, 0, 0.02], [0.07, 0.05, 0.17], [-0.07, 0.05, 0.17], 0x5a7a5c)); } } else k.rod([x, 0.26, z], [x, 0.31, z], 0.02, 0.016, 4, 0x9a8f6c); }
      else { const c = j === 1 ? 0x7f4a68 : part === 'ripe' ? 0x8fae6a : 0x86b84e, s = part === 'ripe' ? 0.15 : 0.13; k.blob(x, 0.36, z, s, s * 0.72, rgb(c, 0.9 + r() * 0.2), 0.12, 6); for (let q = 0; q < 5; q++) { const t = q * 1.257 + i; k.at(x, 0.29, z, t, () => k.quad([-0.06, 0, 0.04], [0.06, 0, 0.04], [0.07, 0.09, s * 1.35], [-0.07, 0.09, s * 1.35], rgb(c, 0.75 + 0.1 * (q % 2)))); } } }
  },
  // Beans up four sets of poles.
  beans(k, part, r) {
    for (let i = 0; i < 4; i++) { const x = -0.95 + i * 0.64; for (const e of [-1, 1]) k.rod([x - 0.03 * e, 0.2, e * 0.42], [x + 0.02 * e, 2.0, -e * 0.06], 0.014, 0.01, 4, 0xa58a5c); }
    k.rod([-1.1, 1.78, 0], [1.12, 1.8, 0], 0.013, 0.013, 4, 0xa58a5c); if (part === 'bare') { for (let i = 0; i < 9; i++) { const x = -0.95 + (i % 4) * 0.64, y = 0.5 + r() * 1.1; k.tuft(x, y, (r() - 0.5) * 0.2, 0.2, 0x9a865c, 3, 0.8); } return; }
    const top = part === 'young' ? 0.6 : 1.95; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) for (let y = 0.32; y < top; y += 0.17) { const f = (y - 0.2) / 1.8, x = -0.95 + i * 0.64, z = e * mix(0.42, -0.06, f), t = r() * TAU, s = part === 'young' ? 0.07 : 0.12; k.at(x + (r() - 0.5) * 0.12, y, z, t, () => { const c = rgb(part === 'ripe' && r() < 0.6 ? 0xb99a3e : LEAF[part], 0.85 + r() * 0.3), v = [[-s * 0.45, 0.05, 0.02], [-s, -s * 0.2, 0.04], [0, -s * 1.7, 0.09], [s, -s * 0.2, 0.04], [s * 0.45, 0.05, 0.02]]; k.poly(v, c); k.poly(v.map(([x, y, z]) => [x, y, z - 0.014]).reverse(), rgb(c, 0.75)); }); if (part === 'green' && r() < 0.35) k.box(0.04, 0.04, 0.04, 0xd9502c, x + 0.08, y, z + 0.06 * e); if (part === 'ripe' && r() < 0.5) k.rod([x, y, z + 0.05 * e], [x + 0.01, y - 0.2, z + 0.07 * e], 0.012, 0.008, 4, 0x9a9a4a); }
  },
  // Sunflowers, and nothing else, thank you.
  suns(k, part, r) {
    if (part === 'young') { for (let i = 0; i < 9; i++) k.tuft(-1.05 + i * 0.26, 0.28, (i % 3 - 1) * 0.34, 0.22, LEAF.young, 4, 0.5); return; }
    for (let i = 0; i < 9; i++) {
      const x = -1.08 + i * 0.27, z = (i % 3 - 1) * 0.34 + (r() - 0.5) * 0.1, bare = part === 'bare'; if (bare && i % 3 === 1) continue; const h = (part === 'ripe' ? 1.65 : 1.8) + r() * 0.5, lean = bare ? 0.22 : part === 'ripe' ? 0.12 : 0.05, stem = part === 'green' ? 0x6f8f3f : bare ? 0x7a6648 : 0x8f8a45, X = x + lean * (r() - 0.3), Z = z + lean;
      k.rod([x, 0.2, z], [X, h, Z], 0.022, 0.016, 5, stem, false); if (!bare) for (let q = 0; q < 5; q++) { const t = q * 2.4 + i, y = 0.5 + q * 0.24, s = 0.15; k.at(mix(x, X, y / h), y, mix(z, Z, y / h), t, () => { const c = rgb(part === 'ripe' && q < 2 ? 0x9a7f42 : LEAF[part], 0.9 + r() * 0.2), v = [[-0.02, 0, 0.02], [s * 0.6, -0.03, s], [0, -0.1, s * 2], [-s * 0.6, -0.03, s]]; k.poly(v, c); k.poly(v.slice().reverse(), rgb(c, 0.75)); }); }
      k.at(X, h, Z, (r() - 0.5) * 0.7, () => { const n = 11, R = 0.13; if (!bare) for (let q = 0; q < n; q++) { const t = q / n * TAU, a = [Math.cos(t), Math.sin(t)], d = t + TAU / n, b = [Math.cos(d), Math.sin(d)], m = [Math.cos((t + d) / 2), Math.sin((t + d) / 2)], L = R * (part === 'ripe' ? 1.65 : 2.05), c = rgb(q % 2 ? 0xf0b429 : 0xe8a020, part === 'ripe' ? 0.82 : 1); k.tri([a[0] * R, a[1] * R, 0.03], [b[0] * R, b[1] * R, 0.03], [m[0] * L, m[1] * L, 0.06], c); k.tri([b[0] * R, b[1] * R, 0.02], [a[0] * R, a[1] * R, 0.02], [m[0] * L, m[1] * L, 0.055], rgb(c, 0.7)); } k.rod([0, 0, -0.01], [0, 0, 0.055], R * 1.05, R, 9, 0x4a3020); if (bare) k.drift(0.18, 0.05, 0, R, 0.02, 0.07); }, part === 'green' ? -0.12 : 0.55);
    }
  },
  // Pumpkins: out over the side and off down the path.
  pumpkins(k, part, r, out) {
    if (part === 'bare') { for (let i = 0; i < 12; i++) k.box(0.5, 0.05, 0.09, rgb(0xc2a864, 0.85 + r() * 0.3), (r() - 0.5) * 2, 0.3, (r() - 0.5) * 0.9, 'd'); return; }
    if (part === 'young') { for (let i = 0; i < 4; i++) k.tuft(-0.9 + i * 0.6, 0.28, 0, 0.2, LEAF.young, 5, 0.8); return; }
    for (let i = 0; i < 44; i++) { const a = r() * TAU, q = Math.sqrt(r()), x = Math.cos(a) * q * 1.75, z = Math.sin(a) * q * 1.05, inn = Math.abs(x) < 1.3 && Math.abs(z) < 0.6, y = (inn ? 0.28 : out(x, z)) + 0.14 + r() * 0.14, s = 0.13 + r() * 0.07; k.at(x, y, z, r() * TAU, () => { const c = rgb(part === 'ripe' && r() < 0.4 ? 0xa8893e : 0x5a8a3e, 0.85 + r() * 0.3), v = Array.from({ length: 5 }, (_, j) => [Math.cos(-j * 1.257) * s, 0.03 * (j % 2), Math.sin(j * 1.257) * s]); k.poly(v, c); k.poly(v.slice().reverse(), rgb(c, 0.7)); }, 0.3 * (r() - 0.5), 0.3 * (r() - 0.5)); }
    const P = part === 'ripe' ? [[-0.8, 0.1, 0.24], [0.15, -0.2, 0.19], [0.95, 0.2, 0.22], [1.62, 0.55, 0.27], [-1.55, 0.72, 0.17], [0.3, 1.0, 0.2]] : [[-0.6, 0, 0.1], [0.5, 0.2, 0.12], [1.55, 0.5, 0.13]];
    for (const [x, z, R] of P) { const inn = Math.abs(x) < 1.3 && Math.abs(z) < 0.6, y = inn ? 0.26 : out(x, z) - 0.02; k.at(x, y, z, r() * 3, () => { const n = 10, c = part === 'ripe' ? pick(r, [0xe07a22, 0xd96a1c, 0xe89030]) : 0x7f9a48, rib = i => i % 2 ? 1 : 0.9, V = [[0.02, 0.45], [0.25, 0.92], [0.62, 1], [0.95, 0.75], [1.1, 0.25]], q = (j, i) => { const t = i / n * TAU, m = V[j][1] * R * rib(i % n); return [Math.cos(t) * m, V[j][0] * R * 1.25, -Math.sin(t) * m]; }; for (let j = 1; j < 5; j++) for (let i = 0; i < n; i++) k.quad(q(j - 1, i), q(j - 1, i + 1), q(j, i + 1), q(j, i), rgb(c, (i % 2 ? 0.94 : 1.04) * (0.8 + j * 0.06))); k.rod([0, 1.2 * R, 0], [0.03, 1.62 * R, 0.02], 0.028, 0.02, 5, 0x7a7a45); }); }
  },
  // Tomatoes on canes, dahlias along the front.
  mixed(k, part, r) {
    for (let i = 0; i < 5; i++) { const x = -1 + i * 0.5; k.rod([x, 0.2, -0.25], [x + (r() - 0.5) * 0.06, 1.45, -0.25], 0.012, 0.01, 4, 0xa58a5c); if (part === 'bare') continue; const H = part === 'young' ? 0.25 : 0.95; for (let y = 0.34; y < 0.3 + H; y += 0.16) k.tuft(x, y, -0.25, 0.2, rgb(part === 'ripe' ? 0x7f8038 : LEAF[part], 0.9 + r() * 0.2), 4, 0.9); if (part !== 'young') for (let q = 0; q < 5; q++) k.blob(x + (r() - 0.5) * 0.22, 0.45 + q * 0.15, -0.17 + r() * 0.05, 0.042, 0.04, part === 'ripe' || q < 2 ? 0xc8341f : 0x9aa545, 0.05, 5); }
    for (let i = 0; i < 8; i++) { const x = -1.1 + i * 0.31, z = 0.34 + (i % 2) * 0.1; if (part === 'bare') { k.rod([x, 0.24, z], [x + 0.03, 0.4 + r() * 0.12, z], 0.01, 0.007, 3, 0x7a6648); continue; } k.tuft(x, 0.27, z, part === 'young' ? 0.12 : 0.34, LEAF[part], 5, 0.5); if (part !== 'young') for (let q = 0; q < 2; q++) k.blob(x + (r() - 0.5) * 0.18, 0.56 + r() * 0.12, z + (r() - 0.5) * 0.1, 0.065, 0.045, pick(r, FLOWERS), 0.15, 7); }
  },
  // The one who comes to sit: clover, and a kale that looks after itself.
  easy(k, part, r) {
    for (let i = 0; i < 26; i++) k.tuft(-1.2 + r() * 2.4, 0.27, (r() - 0.5) * 1.05, part === 'bare' ? 0.09 : 0.2, rgb(LEAF[part], 0.9 + r() * 0.2), 4, 0.6); if (part === 'green' || part === 'ripe') for (let i = 0; i < 16; i++) k.blob(-1.15 + r() * 2.3, 0.44 + r() * 0.08, (r() - 0.5) * 1, 0.032, 0.032, i % 3 ? 0xe6d8e2 : 0xc07aa8, 0.1, 5);
    for (const x of [-0.7, 0.55]) { if (part === 'young') continue; k.rod([x, 0.2, 0], [x, 0.7, 0], 0.03, 0.026, 5, 0x8a9468); for (let q = 0; q < 9; q++) k.at(x, 0.5 + (q % 3) * 0.12, 0, q * 0.7, () => { const c = rgb(part === 'bare' ? 0x4f6a5c : 0x55805a, 0.85 + r() * 0.3); const v = [[-0.03, 0, 0.02], [0.03, 0, 0.02], [0.1, 0.1, 0.2], [0.04, 0.03, 0.31], [-0.06, 0.05, 0.3], [-0.1, 0.11, 0.18]]; k.poly(v, c); k.poly(v.slice().reverse(), rgb(c, 0.75)); }); k.drift(0.3, 0.3, x, 0.78, 0, 0.09); }
  },
};
export function gardenPlots(o = {}) {
  const k = new Yard(o.seed ?? 35), g = o.ground ?? flat, r = k.r, { w, d, gate: gap, bed, beds, shed } = PLOT, X = w / 2, Z = d / 2;
  // The fence: hazel woven through stakes, no two bays the same height.
  const wattle = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.62), at = (t, y, off) => { const x = mix(a[0], b[0], t), z = mix(a[1], b[1], t); return [x - (b[1] - a[1]) / L * off, g(x, z) + y, z + (b[0] - a[0]) / L * off]; };
    for (let i = 0; i <= n; i++) k.rod(at(i / n, -0.25, 0), at(i / n, 0.88 + r() * 0.16, 0), 0.028, 0.022, 5, rgb(0x6f5a42, 0.85 + r() * 0.3)); for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const Y = i => 0.1 + j * 0.16 + 0.018 * Math.sin(i * 2.1 + j * 1.7), e = ((i + j) % 2 ? 1 : -1) * 0.036; k.rod(at((i - 0.06) / n, Y(i), e), at((i + 1.06) / n, Y(i + 1), -e), 0.04, 0.036, 4, rgb(pick(r, [0x8f7756, 0x7d664a, 0xa08862]), 0.85 + r() * 0.25), false); } const m = Math.max(1, Math.round(L)); for (let i = 0; i < m; i++) k.at(...at((i + 0.5) / m, 0.775, 0), Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => k.drift(L / m - 0.02, 0.09, 0, 0, 0, 0.08)); };
  wattle([-X, Z], [-X, -Z]); wattle([-X, -Z], [X, -Z]); wattle([X, -Z], [X, Z]); wattle([-X, Z], [-gap / 2, Z]); wattle([gap / 2, Z], [X, Z]);
  // Two posts at the way in, a hoop between them for something to climb, one day.
  for (const e of [-1, 1]) { const x = e * gap / 2, y = g(x, Z); k.rod([x, y - 0.3, Z], [x, y + 1.7, Z], 0.05, 0.045, 6, 0x7a6448); } { const y = Math.max(g(-gap / 2, Z), g(gap / 2, Z)) + 1.68, P = i => { const t = i / 8 * Math.PI; return [-Math.cos(t) * gap / 2, y + Math.sin(t) * 0.62, Z]; }; for (let i = 0; i < 8; i++) k.rod(P(i), P(i + 1), 0.026, 0.026, 5, 0x8f7756, false); for (let i = 3; i < 5; i++) k.drift(0.22, 0.05, (P(i)[0] + P(i + 1)[0]) / 2, (P(i)[1] + P(i + 1)[1]) / 2 + 0.01, Z, 0.045); }
  // Trodden paths and wood chip between the beds.
  for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const p = (a, b) => { const x = -X + 0.2 + a * (w - 0.4) / 12, z = -Z + 0.2 + b * (d - 0.4) / 8; return [x, g(x, z) + 0.035, z]; }; const v = [p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)]; k.quad(...v, rgb(0x9a7f58, 0.86 + r() * 0.2)); k.flake(v.map(([x, y, z]) => [x, y + 0.004, z, 0.045])); }
  const H = 0.27; const level = beds.map(([x, z]) => Math.max(...[-1, 1].flatMap(a => [-1, 1].map(b => g(x + a * bed[0] / 2, z + b * bed[1] / 2)))));
  beds.forEach(([x, z], n) => k.at(x, level[n], z, 0, () => {
    const [W, D] = bed, c = [0x9a8262, 0x8b7a62, 0xa58a62, 0x7f6f5a, 0x94805f, 0x8f7a58][n];
    for (const e of [-1, 1]) for (const y of [-0.12, 0.065, 0.2]) { k.board(W, 0.145, 0.05, c, 0, y, e * D / 2); k.board(0.05, 0.145, D, c, e * W / 2, y, 0); } for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.08, 0.62, 0.08, rgb(c, 0.85), a * (W / 2 - 0.03), 0.02, b * (D / 2 - 0.03));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const p = (a, b) => [-W / 2 + a * W / 6, H - 0.03 + 0.035 * Math.sin(a * 4 + b * 3 + n), D / 2 - b * D / 3]; k.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), rgb(0x54402e, 0.9 + r() * 0.25)); }
    for (let i = 0; i < 3; i++) k.drift(W / 3 - 0.02, D - 0.1, -W / 3 + i * W / 3, H - 0.02, 0, 0.15);
    k.box(0.03, 0.4, 0.02, 0xb99a6e, -W / 2 + 0.2, 0.36, D / 2 - 0.12); k.box(0.24, 0.12, 0.015, [0xe9e5da, 0xc8d4c0, 0xf0d890, 0xe0b090, 0xd8c8d8, 0xc0d0d8][n], -W / 2 + 0.2, 0.54, D / 2 - 0.105);          // whose it is
  }));
  // The shed, the water butt under its gutter, the compost, a chair, a barrow left where it was needed last.
  { const [x, z, a, b] = shed, y = Math.min(g(x - a / 2, z), g(x + a / 2, z)), c = 0x5f7f7a, at = (u, v, h) => [x + u, y + h, z + v];
    k.at(x, y, z, 0, () => { const F = 2.0, B = 1.72; for (const e of [-1, 1]) { const n = 8; for (let i = 0; i < n; i++) { const u = -a / 2 + (i + 0.5) * a / n, q = rgb(c, 0.86 + r() * 0.26); if (e > 0 && Math.abs(u + 0.25) < 0.4) continue; k.box(a / n - 0.01, (e > 0 ? F : B) + 0.25, 0.05, q, u, (e > 0 ? F : B) / 2 - 0.12, e * b / 2, 'ud'); } for (let i = 0; i < 7; i++) { const v = -b / 2 + (i + 0.5) * b / 7, h = mix(B, F, (i + 0.5) / 7); k.box(0.05, h + 0.25, b / 7 - 0.01, rgb(c, 0.86 + r() * 0.26), e * a / 2, h / 2 - 0.12, v, 'ud'); } }
      k.box(0.78, 1.78, 0.045, 0xc9b27a, -0.25, 0.9, b / 2 + 0.01); for (const h of [0.3, 1.45]) k.box(0.7, 0.09, 0.03, 0xb39a62, -0.25, h, b / 2 + 0.045); k.box(0.05, 0.12, 0.05, IRON, 0.06, 0.95, b / 2 + 0.05);
      k.quad([-a / 2 - 0.14, F + 0.06, b / 2 + 0.22], [a / 2 + 0.14, F + 0.06, b / 2 + 0.22], [a / 2 + 0.14, B + 0.02, -b / 2 - 0.12], [-a / 2 - 0.14, B + 0.02, -b / 2 - 0.12], 0x7c4a3a); k.at(0, (F + B) / 2 + 0.02, 0.05, 0, () => { for (let i = 0; i < 9; i++) k.box(0.05, 0.04, b + 0.36, rgb(0x8a5442, 0.9 + (i % 2) * 0.2), -a / 2 - 0.1 + i * (a + 0.2) / 8, 0.03, 0, 'd'); k.box(a + 0.28, 0.04, b + 0.36, 0x5a3a30, 0, -0.01, 0, 'u'); for (let i = 0; i < 3; i++) k.drift((a + 0.2) / 3, b + 0.28, (i - 1) * (a + 0.2) / 3, 0.045, 0, 0.2); }, Math.atan2(B - F - 0.04, b + 0.34));
      k.box(0.36, 0.36, 0.03, 0x31444c, 0.6, 1.35, b / 2 + 0.03); for (const [u, v, W, HH] of [[0.6, 1.55, 0.46, 0.05], [0.6, 1.15, 0.5, 0.05], [0.4, 1.35, 0.05, 0.4], [0.8, 1.35, 0.05, 0.4], [0.6, 1.35, 0.025, 0.36]]) k.box(W, HH, 0.05, 0xe9e5da, u, v, b / 2 + 0.045); });
    k.at(2.75, g(2.75, -3.3), -3.3, 0, () => { k.lathe([[-0.05, 0.27], [0.3, 0.33], [0.62, 0.33], [0.95, 0.28]], 10, [0x7a6040, 0x86694a, 0x7a6040]); for (const h of [0.14, 0.78]) k.lathe([[h, 0.312], [h + 0.05, 0.322]], 10, IRON); k.lathe([[0.88, 0.285], [0.881, 0]], 10, 0x3d5560); k.rod([0, 0.18, 0.3], [0, 0.18, 0.42], 0.02, 0.02, 5, 0xb08a3a); }); { const y1 = g(2.75, -3.3); k.rod([3.55, y + 1.72, -3.86], [2.8, y1 + 1.2, -3.5], 0.03, 0.03, 5, 0x9aa0a0, false); k.rod([2.8, y1 + 1.2, -3.5], [2.75, y1 + 0.96, -3.38], 0.03, 0.03, 5, 0x9aa0a0); }
    k.at(-5.0, g(-5, -3.35), -3.35, 0, () => { for (let i = 0; i < 5; i++) { for (const e of [-1, 1]) { k.board(1.3, 0.12, 0.035, 0x8a7a62, 0, 0.08 + i * 0.165, e * 0.48); k.board(0.035, 0.12, 0.96, 0x8a7a62, e * 0.63, 0.08 + i * 0.165, 0); } } k.blob(0, 0.5, 0, 0.6, 0.32, 0x5a4a30, 0.15, 9); for (let i = 0; i < 9; i++) k.box(0.14, 0.03, 0.1, pick(r, [0x8a9a48, 0xc88a3a, 0x9a5a34, 0xd8c8a0]), (r() - 0.5) * 0.8, 0.79 - 0.02 * i / 3, (r() - 0.5) * 0.5); k.drift(1.1, 0.8, 0, 0.78, 0, 0.16); k.rod([0.3, 0.55, 0.2], [0.62, 1.55, 0.3], 0.018, 0.018, 5, 0xa58a5c); });
    k.at(-1.95, g(-1.95, -3.1), -3.1, 0.35, () => { for (const e of [-0.22, 0.22]) { k.bar([e, 0, 0.2], [e, 0.44, -0.18], 0.035, 0x5a7a86, true); k.bar([e, 0, -0.24], [e, 0.9, 0.0 - 0.3], 0.035, 0x5a7a86, true); k.bar([e, 0.44, 0.2], [e, 0.42, -0.24], 0.035, 0x5a7a86, true); k.bar([e, 0, -0.2], [e, 0.44, 0.2], 0.03, 0x5a7a86, true); } for (let i = 0; i < 4; i++) k.board(0.5, 0.022, 0.085, 0xb0905e, 0, 0.44, 0.17 - i * 0.11); for (let i = 0; i < 2; i++) k.board(0.5, 0.08, 0.022, 0xb0905e, 0, 0.66 + i * 0.14, -0.27); k.drift(0.44, 0.38, 0, 0.45, 0, 0.12); });
    k.at(1.9, g(1.9, 0.42), 0.42, 1.35, () => { const c2 = 0x3f6a52; k.at(0, 0.21, 0.62, Math.PI / 2, () => { k.ring(0.16, 0.06, 10, 0x2a2826, 0.07); k.rod([0, 0, -0.06], [0, 0, 0.06], 0.03, 0.03, 5, 0x9a9d9e); }); for (const e of [-1, 1]) { k.rod([e * 0.07, 0.21, 0.62], [e * 0.28, 0.5, -0.75], 0.02, 0.022, 5, 0x8b7355); k.rod([e * 0.2, 0.36, -0.15], [e * 0.24, 0, -0.32], 0.018, 0.018, 5, IRON); } const T = [[-0.32, 0.62, -0.38], [0.32, 0.62, -0.38], [0.27, 0.62, 0.5], [-0.27, 0.62, 0.5]], L = [[-0.2, 0.36, -0.25], [0.2, 0.36, -0.25], [0.16, 0.34, 0.24], [-0.16, 0.34, 0.24]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(L[j], L[i], T[i], T[j], c2); k.quad(L[i], L[j], T[j], T[i], rgb(c2, 0.7)); } k.blob(0, 0.5, 0.05, 0.25, 0.13, 0x54402e, 0.15, 7); k.drift(0.42, 0.55, 0, 0.6, 0.05, 0.12); });
    k.at(-0.45, g(-0.45, -2.35), -2.35, 0.7, () => { k.lathe([[0, 0], [0, 0.11], [0.24, 0.095]], 8, 0x8fa09c); k.rod([0.08, 0.06, 0], [0.33, 0.27, 0], 0.018, 0.013, 5, 0x8fa09c); k.rod([0.33, 0.27, 0], [0.37, 0.3, 0], 0.02, 0.045, 6, 0xb08a3a); k.at(0, 0.25, 0, 0, () => { for (let i = 0; i < 4; i++) { const p = t => [Math.cos(t) * 0.1, Math.sin(t) * 0.12, 0]; k.rod(p(i * Math.PI / 4), p((i + 1) * Math.PI / 4), 0.01, 0.01, 4, 0x7f908c, false); } }); });
  }
  const G = k.finish('gardenPlots', o), U = G.userData, kinds = o.crops ?? ['rows', 'beans', 'suns', 'pumpkins', 'mixed', 'easy'], parts = {};
  let now = null; const deep = { snow: 0 }, own = U.snow;
  const grown = part => { const q = new Yard(77); beds.forEach(([x, z], n) => q.at(x, level[n], z, 0, () => CROPS[kinds[n]](q, part, q.r, (u, v) => g(x + u, z + v) - level[n]))); const m = q.build(); m.name = `crops ${part}`; return m; };
  U.season = L => { const p = typeof L === 'string' ? L : partOf(L); if (p === now) return; now = p; if (!parts[p]) { G.add(parts[p] = grown(p)); parts[p].traverse(q => { q.layers.mask = U.mesh.layers.mask; }); parts[p].updateMatrixWorld(true); } for (const q in parts) parts[q].visible = q === p; parts[p].userData.snow(deep.snow); };
  U.snow = v => { deep.snow = v; own(v); if (now) parts[now].userData.snow(v); };
  U.season(o.part ?? 'ripe');
  return G;
}

// ---- the pharmacist's hedge ----
// Cut with a level. The ground may do what it likes: the top doesn't.
export function hedge(o = {}) {
  const k = new Yard(o.seed ?? 36), g = o.ground ?? flat, L = o.length ?? HEDGE.length, D = HEDGE.deep, top = hedgeTop(o, g), r = k.r, C = [0x3f6338, 0x4a703f, 0x375a35, 0x547a45], nx = Math.round(L / 0.3), c = () => rgb(pick(r, C), 0.86 + r() * 0.28);
  k.moves = true; k.time = 0;
  // A wall of leaf: corners pushed in and out, but the edge along the top as straight as a ruler.
  const wall = (a, b, n, sx, sz) => {
    const m = 5, grid = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const t = i / n, x = mix(a[0], b[0], t), z = mix(a[1], b[1], t), y0 = g(x, z) - 0.08, edge = j === m || i === 0 || i === n, p = edge ? 0 : (r() - 0.55) * 0.13; return [x + sx * p, mix(y0, top, j / m) + (edge || !j ? 0 : (r() - 0.5) * 0.08), z + sz * p]; }));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = rgb(c(), 0.72 + 0.07 * j), w = rgb(q, 0.9); if ((i + j) % 2) { k.tri(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], q); k.tri(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1], w); } else { k.tri(grid[i][j], grid[i + 1][j], grid[i][j + 1], w); k.tri(grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1], q); } }
    for (let i = 0; i < n * 5; i++) { const t = r(), y = 0.06 + r() * 0.86, x = mix(a[0], b[0], t), z = mix(a[1], b[1], t), s = 0.045 + r() * 0.035, Y = mix(g(x, z), top - 0.06, y), q = rgb(c(), 1.08), u = [(b[0] - a[0]), (b[1] - a[1])].map(v => v / Math.hypot(b[0] - a[0], b[1] - a[1]) * s), o2 = 0.05 + r() * 0.05; k.tri([x + u[0] + sx * 0.02, Y, z + u[1] + sz * 0.02], [x - u[0] + sx * 0.02, Y, z - u[1] + sz * 0.02], [x + sx * o2, Y - s * 1.5, z + sz * o2], q); }
  };
  const X = L / 2, Z = D / 2; wall([-X, Z], [X, Z], nx, 0, 1); wall([X, -Z], [-X, -Z], nx, 0, -1); wall([X, Z], [X, -Z], 4, 1, 0); wall([-X, -Z], [-X, Z], 4, -1, 0);
  for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) { const x0 = -X + i * L / nx, x1 = x0 + L / nx, z0 = -Z + j * D / 4, z1 = z0 + D / 4, q = rgb(c(), 1.12); k.tri([x0, top, z1], [x1, top, z1], [x1, top, z0], q); k.tri([x0, top, z1], [x1, top, z0], [x0, top, z0], rgb(q, 0.94)); }
  for (let i = 0; i < Math.round(L); i++) k.drift(L / Math.round(L) + 0.01, D, -X + (i + 0.5) * L / Math.round(L), top, 0, 0.17);
  // The cup, to show it can be done. A spirit level, for people who ask.
  const cup = { x: X - 0.75, y: top, z: 0.08 };
  k.at(cup.x, top, cup.z, 0.6, () => { k.lathe([[0.004, 0.03], [0.018, 0.075]], 10, 0xf2efe6); k.lathe([[0.017, 0.074], [0.01, 0]], 10, 0xe6e2d6); k.lathe([[0.012, 0.024], [0.045, 0.04], [0.078, 0.046]], 10, 0xf2efe6); k.lathe([[0.066, 0.042], [0.0661, 0]], 10, 0x6a3f22); k.lathe([[0.0425, 0.0405], [0.053, 0.0435]], 10, 0x4f7fa0); for (let i = 0; i < 3; i++) { const p = t => [0.043 + Math.sin(t) * 0.024, 0.045 + Math.cos(t) * 0.02, 0]; k.rod(p(i * 1.05), p((i + 1) * 1.05), 0.005, 0.005, 4, 0xf2efe6, false); } });
  k.at(X - 1.55, top + 0.025, 0.02, 0.05, () => { k.box(0.6, 0.05, 0.026, 0xd8a52c, 0, 0, 0); k.box(0.07, 0.022, 0.03, 0xb8dc6a, 0, 0.016, 0); });
  { const x = -X - 0.45, z = 0.35, y = g(x, z); k.at(x, y, z, 0.5, () => { for (const e of [-1, 1]) { k.rod([e * 0.02, 0.36, 0], [e * 0.1, 0.72, 0], 0.017, 0.02, 5, 0xb0803f); k.at(0, 0.36, 0.004 * e, 0, () => { k.poly([[-0.018, 0, 0.004], [0.012, -0.36, 0.004], [0.026, -0.3, 0.004], [0.03, 0, 0.004]], 0xb9c0c2); k.poly([[0.03, 0, -0.004], [0.026, -0.3, -0.004], [0.012, -0.36, -0.004], [-0.018, 0, -0.004]], 0x9aa2a4); }, 0, e * 0.06); } k.box(0.03, 0.03, 0.03, IRON, 0, 0.36, 0); }, 0, 0.0); }       // her shears, stood in the grass
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * L * 1.02, e = r() < 0.6 ? 1 : -1, z = e * (Z + 0.06 + r() * 0.3), y = g(x, z) + 0.022, s = 0.03 + r() * 0.03, t = r() * TAU; k.at(x, y, z, t, () => k.tri([-s, 0, s], [s, 0, s], [0, 0.012, -s], rgb(c(), 1.15))); }     // clippings she hasn't got to yet
  const G = k.finish('hedge', o), U = G.userData, m = U.mesh, was = U.tick; let shaken = -9, t0 = 0;
  U.cup = cup; U.top = top; U.rustle = () => { shaken = t0; };
  U.tick = t => { was(t); t0 = t; const a = t - shaken; if (a < 0 || a > 1.6) { if (m.position.x || m.position.z) { m.position.set(0, 0, 0); m.updateMatrix(); m.updateMatrixWorld(true); } return; } const f = (1 - a / 1.6) ** 2 * 0.045; m.position.set(Math.sin(t * 41) * f, 0, Math.sin(t * 33 + 1) * f); m.updateMatrix(); m.updateMatrixWorld(true); };
  return G;
}

// ---- stiles and gates ----
export function stile(o = {}) {
  const k = new Yard(o.seed ?? 37), g = o.ground ?? flat, kind = o.kind ?? 'step', S = STILES[kind], r = k.r, y = 0, c = o.color ?? GREY;
  for (const e of [-1, 1]) { const x = e * 0.56, tall = kind === 'step' && e > 0 ? 1.5 : 1.12; k.box(0.13, tall + 0.4, 0.13, rgb(c, 0.92), x, tall / 2 - 0.2, 0, 'd'); k.rod([x, tall, 0], [x, tall + 0.05, 0], 0.09, 0.03, 4, rgb(c, 0.8), false); k.drift(0.12, 0.12, x, tall + 0.03, 0, 0.09); }
  if (o.wall) for (const e of [-1, 1]) for (let j = 0; j < 3; j++) k.stone(0.36, 0.3, 0.54, pick(r, [STONE, 0x7b7f80, 0xa29a8a]), e * 0.47 * 1.62, 0.12 + j * 0.27, 0, (r() - 0.5) * 0.2);              // the wall's own ends, tidied
  if (kind === 'step') {
    for (const h of [0.24, 0.5]) k.at(0, h, 0, 0, () => k.board(1.02, 0.1, 0.05, c, 0, 0, 0), 0, (r() - 0.5) * 0.02);
    for (const [z, d, h] of S.floors) { const low = Math.min(g(-0.3, z), g(0.3, z), 0); k.at(0, h, z, z ? 0.03 * Math.sign(z) : 0, () => { k.board(0.92, 0.055, d, z ? 0xa39478 : c, 0, -0.028, 0); k.drift(0.88, d - 0.04, 0, 0, 0, 0.09); }); if (z) for (const e of [-0.33, 0.33]) k.box(0.11, h - low + 0.3, d * 0.62, rgb(c, 0.8), e, (h - 0.055 + low - 0.3) / 2, z, 'ud'); }
  } else {
    for (const e of [-1, 1]) for (const s of [-1, 1]) { k.bar([e * 0.47, g(e * 0.47, s * 1.45) - 0.15, s * 1.46], [e * 0.47, 0.98, s * 0.36], 0.095, rgb(c, 0.88), true); k.box(0.07, 0.95, 0.07, rgb(c, 0.95), e * 0.47, 1.4, s * 0.38); k.bar([e * 0.47, 1.62, s * 0.38], [e * 0.47, g(0, s * 1.36) + 0.92, s * 1.36], 0.05, 0xa39478, true); k.box(0.06, 1.15, 0.06, c, e * 0.47, g(0, s * 1.36) + 0.38, s * 1.36, 'd'); }
    for (const e of [-1, 1]) { k.box(0.055, 0.055, 0.8, 0xa39478, e * 0.47, 1.86, 0); k.drift(0.05, 0.76, e * 0.47, 1.887, 0, 0.06); }
    for (const [z, d, h] of S.floors) { const n = z ? 1 : 4; for (let i = 0; i < n; i++) k.board(0.94, 0.05, d / n - 0.012, 0xa39478, 0, h - 0.025, z + (i - (n - 1) / 2) * d / n); k.drift(0.88, d - 0.04, 0, h, z, 0.09); }
  }
  for (let i = 0; i < 12; i++) { const e = i % 2 ? 1 : -1, x = e * (0.52 + r() * 0.35), z = (r() - 0.5) * 1.6; k.tuft(x, g(x, z) - 0.02, z, 0.2 + r() * 0.16, pick(r, [0x8f9a4c, 0x7f8f48, 0xa8985a])); }
  return k.finish('stile', o);
}
// Five bars, a brace and a strap, gone silver. It hangs a little, as they do. The leaf is a mesh of its own, so it can swing.
export function gate(o = {}) {
  const k = new Yard(o.seed ?? 38), g = o.ground ?? flat, w = o.w ?? 3.2, c = o.color ?? 0x9a9384, r = k.r;
  for (const e of [-1, 1]) { const x = e * (w / 2 + 0.11), y = g(x, 0), H = e < 0 ? 1.5 : 1.36; k.box(0.2, H + 0.5, 0.2, rgb(0x80776a, 0.95 + r() * 0.1), x, y + H / 2 - 0.25, 0, 'd'); k.rod([x, y + H, 0], [x, y + H + 0.07, 0], 0.14, 0.05, 4, 0x6f675b); k.drift(0.19, 0.19, x, y + H + 0.05, 0, 0.12); for (let i = 0; i < 4; i++) { const a = r() * TAU; k.tuft(x + Math.cos(a) * 0.17, g(x, 0) - 0.02, Math.sin(a) * 0.17, 0.26 + r() * 0.12, pick(r, [0x8f9a4c, 0xa8985a])); } }
  k.box(0.07, 0.16, 0.05, IRON, w / 2 + 0.02, g(w / 2, 0) + 1.0, 0.09);
  const G = k.finish('gate', o), U = G.userData, q = new Yard(39), hinge = new THREE.Group();
  const T = 0.055, W = w - 0.06; q.box(0.085, 1.28, 0.075, c, 0.045, 0.72, 0); q.box(0.075, 1.14, 0.065, c, W - 0.04, 0.7, 0);
  [0.2, 0.4, 0.61, 0.86, 1.2].forEach((y, i) => { q.at(W / 2, y, 0, 0, () => { q.board(W, i === 4 ? 0.1 : 0.085, T * 0.7, c, 0, 0, 0); q.drift(W - 0.1, T, 0, 0.045, 0, i === 4 ? 0.09 : 0.04); }, 0, (r() - 0.5) * 0.006); });
  q.bar([0.08, 0.24, T * 0.6], [W * 0.52, 1.18, T * 0.6], 0.06, rgb(c, 1.05), true); q.box(0.07, 1.02, T * 0.6, c, W * 0.54, 0.7, T * 0.6);
  for (const y of [0.4, 1.2]) { q.box(0.5, 0.045, 0.012, IRON, 0.24, y, T * 0.45 + 0.012); q.rod([-0.01, y - 0.06, 0], [-0.01, y + 0.06, 0], 0.022, 0.022, 6, IRON); } q.box(0.2, 0.035, 0.03, IRON, W, 1.0, 0.03);
  if (o.sign !== false) q.at(W * 0.75, 0.74, T * 0.5 + 0.02, 0, () => { const text = o.sign ?? 'SHUT ME', w = Math.max(0.5, text.length * 0.1 + 0.1); q.box(w, 0.25, 0.02, 0xe6dfca, 0, 0, 0); q.words(text, 0.095, 0x7a2f24, 0, 0, 0.016); for (const e of [-w / 2 + 0.04, w / 2 - 0.04]) q.box(0.02, 0.02, 0.008, IRON, e, 0.09, 0.014); }, 0, 0.03);
  const leaf = q.build(); hinge.add(leaf); hinge.position.set(-w / 2 + 0.01, g(-w / 2, 0) + 0.04, 0); G.add(hinge);
  const snow = U.snow; U.snow = v => { snow(v); leaf.userData.snow(v); };
  U.open = v => { hinge.rotation.y = -clamp(v) * Math.PI / 2; const x = -w / 2 + Math.cos(hinge.rotation.y) * w, z = -Math.sin(hinge.rotation.y) * w; hinge.rotation.z = Math.atan2(g(x, z) - g(-w / 2, 0), w) * 0.9 - 0.012; U.opened = v; hinge.updateMatrixWorld(true); };
  U.open(o.shut ? 0 : 1); return G;
}

export const COUNTRY = { lanternWood, sundownBench, hotSpring, gardenPlots, hedge, stile, gate };
