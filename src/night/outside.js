// What the night train goes through (docs/night-train.md): the sky from dusk to sunrise, the sea with the moon on it, every island where the chart has it with its lights on, the boats and buoys, and the
// trestle it runs on. All of it stands still and the train is what turns and moves: `root` is the world, set each frame so that the train is at (0, 0, 0) and going toward -z. It is a scene of its own, drawn first,
// then the carriages over it, so that neither has to share its depth with the other. Its light is its own too: a few numbers for the hour (HOURS), read by one shader for everything solid.
import * as THREE from 'three';
import { LAY } from '../chart.js';
import { FACES, FACE } from '../isleshapes.js';
import { RING, SCALE, STOPS, LENGTH, TUNNEL, placeAt, radius, nameOf } from './line.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, PI = Math.PI;
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const SEA = -5.2, RAIL = -1.12;                                   // m under the carriage floor
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);

// ---- The light, by the clock: the sky overhead and at the horizon, what falls on things from all round and from one side (the moon, then the sun), how many stars, how strong the moon is. ----
const HOURS = [
  [20.4, 0x24345f, 0xb8697a, 0x5a5878, 0xd07a70, 0.15, 0.3], [21.4, 0x0f1a3a, 0x3b4170, 0x34406e, 0x8f9cd0, 0.7, 0.8], [22.6, 0x070d22, 0x1b2a50, 0x26335c, 0x8ea6dc, 1, 1], [28, 0x070d22, 0x1a2950, 0x26335c, 0x8ea6dc, 1, 1],
  [29.1, 0x14214a, 0x4f5486, 0x3c4672, 0x9c98c4, 0.7, 0.7], [29.8, 0x33508a, 0xd0837a, 0x6a6a92, 0xf0a080, 0.2, 0.3], [30.3, 0x5a8cc0, 0xffbd84, 0x8a90a8, 0xffc890, 0, 0.05], [31.5, 0x74b0de, 0xffe2b4, 0xa4b4c0, 0xfff0c8, 0, 0],
];
const col = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
export function lightAt(clock) {
  const h = clamp(clock < 12 ? clock + 24 : clock, HOURS[0][0], HOURS.at(-1)[0] - 1e-6), i = HOURS.findIndex(q => q[0] > h), a = HOURS[i - 1], b = HOURS[i], k = (h - a[0]) / (b[0] - a[0]);
  return { zenith: col(a[1], b[1], k), horizon: col(a[2], b[2], k), all: col(a[3], b[3], k), key: col(a[4], b[4], k), stars: lerp(a[5], b[5], k), moon: lerp(a[6], b[6], k), day: clamp((h - 29.3) / 1.6), h };
}

const U = () => ({ gain: { value: 1 }, time: { value: 0 }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, all: { value: new THREE.Color() }, key: { value: new THREE.Color() }, keyDir: { value: V(0, 1, 0) }, sunDir: { value: V(0, 0, 1) }, sun: { value: 0 },
  moonDir: { value: V(0, 1, 0) }, moon: { value: 1 }, stars: { value: 1 }, thick: { value: 0.00042 }, dpr: { value: 1 }, pose: { value: new THREE.Vector3() }, quay: { value: V(0, 0, 1e6) }, dark: { value: 0 }, lit: { value: 1 } });
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const SKY = `uniform vec3 zenith, horizon, sunDir, moonDir; uniform float sun, moon;
vec3 skyIn(vec3 d){ float up = clamp(d.y, 0., 1.); vec3 c = mix(horizon, zenith, pow(up, .42)); float s = max(dot(d, sunDir), 0.), m = max(dot(d, moonDir), 0.);
  c += sun * (vec3(1., .62, .32) * (.55 * pow(s, 7.) + .9 * pow(s, 60.))); c += moon * vec3(.42, .52, .78) * (.05 * pow(m, 10.) + .16 * pow(m, 110.)); return c; }`;

// One material for everything solid out there. A corner whose color is over 1 (2 is taken off) shines by itself: a lit window, a lamp.
function solidMaterial(u) {
  return new THREE.ShaderMaterial({ uniforms: u, vertexColors: true, vertexShader: `varying vec3 vC, vN, vP; void main(){ vC = color; mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = m * instanceMatrix;
    #endif
    vec4 w = m * vec4(position, 1.); vN = normalize(mat3(m) * normal); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: SKY + `uniform float gain, thick, dark, lit; uniform vec3 all, key, keyDir, quay; varying vec3 vC, vN, vP;
    void main(){ float glow = step(1.5, max(vC.r, max(vC.g, vC.b))); vec3 c = vC - 2. * glow; float n = dot(normalize(vN), keyDir);
      vec3 q = mix(c * (all * (.62 + .38 * vN.y) + key * max(n, 0.) * .75) * (1. - dark) + c * vec3(.16, .1, .05) * dark * lit, c * lit, glow); vec3 away = quay - vP; float d = length(vP), by = dot(away, away); q += (1. - glow) * c * vec3(1., .6, .3) * lit * (1. - dark) * .8 * (.35 + .65 * max(dot(normalize(vN), normalize(away)), 0.)) / (1. + by * .012) * step(by, 4000.); vec3 dir = vP / max(d, 1e-3);
      q = mix(q, skyIn(vec3(dir.x, max(dir.y, 0.) * .4, dir.z)), (1. - exp(-pow(d * thick, 1.35))) * (1. - .55 * glow) * (1. - dark)); gl_FragColor = vec4(q * gain, 1.);` + END + '}' });
}
// [geometry, color, x, y, z, turns x y z, shines] put together into one mesh's geometry.
export function bake(list) {
  const pos = [], nor = [], tint = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (const [g0, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shine = 0] of list) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m.compose(V(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), V(1, 1, 1))); g.computeVertexNormals();
    c.set(color); if (shine) { c.multiplyScalar(shine); c.r = Math.min(c.r, 3) + 2; c.g = Math.min(c.g, 3) + 2; c.b = Math.min(c.b, 3) + 2; }
    const P = g.attributes.position.array, N = g.attributes.normal.array; for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < P.length / 3; i++) tint.push(c.r, c.g, c.b); g.dispose(); g0.dispose();
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); return geo;
}

// ---- The towns' looks, for a plain station and the houses behind it: walls, roof, trim, and the roof's kind. Where stationMesh.js has the island's own, that stands there instead. ----
const TOWN = {
  fourwinds: [0xd9c7a0, 0x8a4a34, 0x3a4c44, 'gable'], ridgegap: [0x9a4a38, 0x4a4f55, 0xf0ead8, 'gable'], driftless: [0xe6dcc0, 0x5a6a4c, 0x7a3b2c, 'gable'], strade: [0xd8a878, 0xb0583a, 0x6a4a30, 'low'], homespoke: [0xe8e0cc, 0x46627a, 0xb5583a, 'gable'],
  tutorial: [0xf0ead8, 0x5a4a3c, 0x2f5d7a, 'gable'], wheelhouse: [0xc8b48c, 0x5c3a2a, 0x7a2f24, 'steep'], highflange: [0xb06a48, 0x3e4448, 0xe8d8b0, 'gable'], harvard: [0x9c4634, 0x3f4a50, 0xf2ecdc, 'steep'],
};
const roof = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const LAMP = 0xffb45e, WINDOW = 0xffb861;
// A plain one, in the frame stationMesh.js uses: +x along the platform, +z from where you stand toward the train, the platform's top at 0.9 and its edge at z 4.5. y 0 is the ground.
function plainStation(id) {
  const [wall, tile, trim, kind] = TOWN[id], L = [], up = { gable: 1.7, low: 1.0, steep: 2.7 }[kind];
  L.push([B(22, 0.9, 5.2), 0x8d8577, 0, 0.45, 1.9], [B(22, 0.04, 0.3), 0xe8c547, 0, 0.92, 4.2]);
  L.push([B(9, 3.1, 4), wall, 0, 2.45, -2.6], [B(9.1, 0.5, 4.1), trim, 0, 1.15, -2.6], [roof(5.4, up, 10).rotateY(PI / 2), tile, 0, 4, -2.6], [B(0.6, 1.2, 0.6), wall, 2.8, 4 + up * 0.8, -3]);
  for (const x of [-3.3, -1.7, 1.7, 3.3]) L.push([B(0.95, 1.35, 0.06), WINDOW, x, 2.65, -0.58, 0, 0, 0, 0.95], [B(1.15, 0.09, 0.1), trim, x, 3.38, -0.56], [B(1.15, 0.09, 0.14), trim, x, 1.93, -0.54], [B(0.05, 1.35, 0.1), trim, x, 2.65, -0.56], [B(0.95, 0.05, 0.1), trim, x, 2.75, -0.56]);
  L.push([B(1.1, 2.2, 0.08), trim, 0, 2.0, -0.57], [B(0.7, 0.8, 0.1), WINDOW, 0, 2.55, -0.55, 0, 0, 0, 0.8]);
  L.push([B(12, 0.12, 2.5), tile, 0, 3.75, 0.9, 0.1], ...[-5.5, -2.7, 2.7, 5.5].flatMap(x => [[B(0.12, 2.75, 0.12), trim, x, 2.25, 1.9], [B(0.08, 0.08, 1.1), trim, x, 3.4, 1.4, -0.7]]));                 // a canopy on four posts
  for (const x of [-2.2, 2.2]) L.push([B(1.7, 0.08, 0.45), 0x7a5232, x, 1.35, 0.1], [B(1.7, 0.4, 0.06), 0x7a5232, x, 1.65, -0.12], [B(0.08, 0.45, 0.4), trim, x - 0.7, 1.12, 0.1], [B(0.08, 0.45, 0.4), trim, x + 0.7, 1.12, 0.1]);
  for (const x of [-8.4, 8.4]) L.push([C(0.05, 0.08, 3, 6), 0x23282c, x, 2.4, 2.6], [B(0.34, 0.4, 0.34), LAMP, x, 4.0, 2.6, 0, 0, 0, 1.6], [new THREE.ConeGeometry(0.34, 0.24, 4), 0x23282c, x, 4.32, 2.6, 0, PI / 4]);
  for (const x of [-3.9, 3.9]) L.push([B(0.2, 0.24, 0.2), LAMP, x, 3.42, 1.0, 0, 0, 0, 1.5]);
  L.push([C(0.42, 0.42, 0.12, 20).rotateX(PI / 2), 0x23282c, 5.5, 3.05, 1.98], [C(0.35, 0.35, 0.14, 20).rotateX(PI / 2), 0xfff2d2, 5.5, 3.05, 1.99, 0, 0, 0, 0.9], [B(0.03, 0.24, 0.02), 0x23282c, 5.5, 3.14, 2.07], [B(0.17, 0.03, 0.02), 0x23282c, 5.57, 3.05, 2.07]);
  L.push([B(2.1, 0.35, 0.4), 0x7a5232, -5.5, 1.1, 0.0], ...Array.from({ length: 9 }, (_, i) => [new THREE.IcosahedronGeometry(0.14, 0), [0xd8543c, 0xf0c040, 0xe8e0f0][i % 3], -6.4 + i * 0.23, 1.38 + 0.05 * (i % 2), 0.03]));
  return { list: L, lamps: [[-8.4, 4, 2.6], [8.4, 4, 2.6], [-3.9, 3.4, 1], [3.9, 3.4, 1]] };
}
function nameBoard(id) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 640; c.height = 112; g.fillStyle = '#1f3b5a'; g.fillRect(0, 0, 640, 112); g.strokeStyle = '#f4f1e6'; g.lineWidth = 5; g.strokeRect(9, 9, 622, 94);
  g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Avenir Next","Helvetica Neue",Arial,sans-serif'; g.fillText(nameOf(id).toUpperCase(), 320, 59, 590);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---- An island: a hill in facets, with firs on it, and houses with their lamps lit along the shore the train comes to. ----
function island(id, { snow, lights }) {
  const [R0, tall, hue, face] = FACES[id] ?? FACE, R = radius(id), k = R / R0, RINGS = 10, SPOKES = 34, seed = (R0 + tall) % 7, d = dice(R0 * 7 + tall), cx = LAY[id][0] * SCALE, cz = LAY[id][1] * SCALE, stop = STOPS.find(s => s.id === id);
  const wob = a => 1 + 0.07 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 5 + seed * 2), high = (r, a) => 2 + tall * k * 1.25 * face(r, a), ground = (r, a) => SEA + (r >= 1 ? -3 : high(r, a) * clamp((1 - r) * 6 + 0.15));
  const P = [], at = (i, j) => { const r = i / RINGS, a = (j % SPOKES) / SPOKES * 2 * PI, n = i && i < RINGS ? 0.82 + 0.36 * Math.abs(Math.sin(i * 12.9 + (j % SPOKES) * 78.2) * 43758.5 % 1) : 1; return [Math.cos(a) * r * R * wob(a), i === RINGS ? SEA - 3 : SEA + (ground(r, a) - SEA) * n, Math.sin(a) * r * R * wob(a)]; };
  const pos = [], tint = [], c = new THREE.Color(), base = new THREE.Color(hue), white = new THREE.Color(0xe4ebf4), rock = new THREE.Color(0x77756c);
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SPOKES; j++) for (const t of i ? [[[i, j], [i, j + 1], [i + 1, j]], [[i, j + 1], [i + 1, j + 1], [i + 1, j]]] : [[[0, 0], [1, j + 1], [1, j]]]) {
    const q = t.map(([a, b]) => at(a, b)); for (const p of q) pos.push(...p); const shade = 0.82 + 0.34 * d(); c.copy(base).lerp(rock, i >= RINGS - 1 ? 0.6 : 0.1).lerp(white, snow * 0.85).multiplyScalar(shade); for (let n = 0; n < 3; n++) tint.push(c.r, c.g, c.b);
  }
  const land = new THREE.BufferGeometry(); land.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); land.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); land.computeVertexNormals();
  const L = [], spot = (r, a) => [Math.cos(a) * r * R * wob(a), ground(r, a), Math.sin(a) * r * R * wob(a)];
  const bare = { volcano: 0.3, fattire: 0.25, dropout: 0.35, strade: 0.5 }[id] ?? 1, cone = { strade: [0.9, 9], redwood: [3.4, 17] }[id] ?? [2.6, 8.5];
  for (let i = 0; i < 150 * bare; i++) { const r = 0.25 + 0.68 * Math.sqrt(d()), [x, y, z] = spot(r, d() * 2 * PI), s = 0.7 + 0.7 * d(), dark = col(hue, 0x24402f, 0.65).lerp(white, snow * 0.35 * d()); L.push([new THREE.ConeGeometry(cone[0] * s, cone[1] * s, 5), dark, x, y + cone[1] * s * 0.42, z, 0, d() * 3]); }
  // Houses: near the station if it has one, else in a cove somewhere.
  const p = stop && placeAt(stop.s), front = stop ? Math.atan2(p.z - cz, p.x - cx) : seed, [wall, tile, trim] = TOWN[id] ?? [0xd8ccb0, 0x5a4a40, 0x333a3e], n = stop ? 26 : 11;
  for (let i = 0; i < n; i++) {
    const a = front + (d() - 0.5) * (stop ? 1.25 : 0.7), r = 0.8 + 0.12 * d() - 0.18 * (i % 3 === 0), [x, y, z] = spot(r, a), w = 5 + 3 * d(), h = 3.2 + 2.6 * (d() < 0.4), deep = 4.5 + 2 * d(), turn = -a + PI / 2 + (d() - 0.5) * 0.7, out = (u, v, o) => [x + Math.cos(turn) * u + Math.sin(turn) * o, y + v, z - Math.sin(turn) * u + Math.cos(turn) * o];
    const paint = col(wall, [0xf0ead8, 0x9a5a48, 0x7a8a94, 0xd8b070][i % 4], 0.45); L.push([B(w, h + 2, deep), paint, x, y + h / 2 - 1, z, 0, turn], [roof(deep + 0.7, 2 + d(), w + 0.6).rotateY(PI / 2), snow > 0.5 ? 0xdde6f0 : tile, x, y + h, z, 0, turn]);
    for (const o of [1, -1]) for (let u = -1; u <= 1; u++) if (d() < 0.62) L.push([B(0.9, 1.1, 0.1), WINDOW, ...out(u * w * 0.3, h * 0.45, o * (deep / 2 + 0.04)), 0, turn, 0, 0.7 + 0.5 * d()]);
    if (d() < 0.75) { const q = out(0, h * 0.5, deep / 2 + 0.6); lights.push([cx + q[0], q[1], cz + q[2], 1, 0.68 + 0.1 * d(), 0.36, 2.6]); }
  }
  // Farther up, a light here and there; and lamps along the front.
  for (let i = 0; i < (stop ? 16 : 9); i++) { const q = spot(0.35 + 0.45 * d(), d() * 2 * PI); lights.push([cx + q[0], q[1] + 2.5, cz + q[2], 1, 0.75, 0.45, 2]); }
  if (stop) for (let i = -7; i <= 7; i++) { const a = front + i * 0.075, q = spot(0.955, a); lights.push([cx + q[0], q[1] + 3.5, cz + q[2], 1, 0.7, 0.38, 2.4]); L.push([C(0.06, 0.08, 3.6, 4), 0x23282c, q[0], q[1] + 1.8, q[2]]); }
  return { land, more: bake(L), cx, cz };
}

// Lights as soft dots, and under each one on the water its long broken reflection. list: [x, y, z, r, g, b, size m, blink]. drift: they rise and fall with the water.
function glows(u, list, { under = true, move = false } = {}) {
  const g = new THREE.Group(), make = low => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(l => [l[0], low ? 2 * SEA - l[1] : l[1], l[2]]), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap(l => l.slice(3, 6)), 3)); geo.setAttribute('size', new THREE.Float32BufferAttribute(list.flatMap(l => [l[6], l[7] ?? 0]), 2));
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec2 size; attribute vec3 color; uniform float dpr, time; varying vec3 c; varying float far;
      void main(){ vec4 v = viewMatrix * modelMatrix * vec4(position${move ? ' + vec3(0., .1 * sin(time * 1.1 + position.x), 0.)' : ''}, 1.); float d = -v.z, px = size.x * projectionMatrix[1][1] * 500. / d; far = exp(-pow(d * .00042, 1.3)); gl_Position = projectionMatrix * v;
        float on = size.y > 0. ? step(.62, fract(time / size.y + position.x * .013)) : 1.; c = color * on * min(1., px / 1.6 + .25); gl_PointSize = dpr * clamp(px, 2.2, 46.) * ${low ? '7.5' : '1.7'}; }`,
    fragmentShader: `uniform float gain, time, dark, lit; varying vec3 c; varying float far; void main(){ vec2 p = gl_PointCoord * 2. - 1.; ${low
      ? 'float w = .075 + .03 * sin(p.y * 17. + time * 2.3), a = exp(-p.x * p.x / (w * w)) * smoothstep(1., .1, abs(p.y)) * (.62 + .38 * sin(p.y * 31. - time * 3.1)) * .32;'
      : 'float r = length(p), a = exp(-r * r * 26.) * 1.15 + exp(-r * r * 5.) * .3 * (1. - r);'} gl_FragColor = vec4(c * c * max(a, 0.) * far * gain * lit * (1. - dark), 1.);` + END + '}' });
    const o = new THREE.Points(geo, m); o.frustumCulled = false; o.renderOrder = low ? 3 : 6; if (low) { m.depthTest = false; m.transparent = false; } return o;   // the reflections go on before anything solid, straight over the sea (not `transparent`, or three would leave them till last)
  };
  g.add(make(false)); if (under) g.add(make(true)); return g;
}

export function createOutside({ snow = 0, lend = null } = {}) {
  const scene = new THREE.Scene(), root = new THREE.Group(), u = U(), mat = solidMaterial(u), camera = new THREE.PerspectiveCamera(60, 1, 0.35, 7000), d = dice(2812), P = {}, Q = {}; scene.add(root);
  const solid = (geo, to = root) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 5; to.add(m); return m; };

  // ---- The sky, turning as the train turns ----
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5200, 24, 16), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
    fragmentShader: SKY + 'uniform float gain, dark; varying vec3 v; void main(){ vec3 q = normalize(v); float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; gl_FragColor = vec4((skyIn(q) + g * .006) * gain * (1. - dark), 1.);' + END + '}' })); dome.renderOrder = 0; dome.frustumCulled = false; scene.add(dome);
  const N = 2600, sp = new Float32Array(N * 3), sc = new Float32Array(N * 2), tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 0.3, 0.5)), v = V(0, 0, 0);
  for (let i = 0; i < N; i++) {                                                         // a third of them lie in one band across the sky
    if (i % 5 < 2) { const a = d() * 2 * PI, w = (d() + d() + d() - 1.5) * 0.32; v.set(Math.cos(a), w, Math.sin(a)).normalize().applyQuaternion(tilt); } else { const y = d() * 2 - 1, a = d() * 2 * PI, r = Math.sqrt(1 - y * y); v.set(Math.cos(a) * r, y, Math.sin(a) * r); }
    if (v.y < 0) v.y *= -1; v.multiplyScalar(5000).toArray(sp, i * 3); sc[i * 2] = i % 5 < 2 ? 0.16 + 0.3 * d() : 0.25 + 0.75 * d() ** 5; sc[i * 2 + 1] = d();
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('b', new THREE.BufferAttribute(sc, 2));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec2 b; uniform float dpr, time; varying vec3 c; void main(){ vec4 p = viewMatrix * vec4(mat3(modelMatrix) * position + cameraPosition, 1.); gl_Position = projectionMatrix * p; float up = normalize(position).y;
      c = mix(vec3(1., .86, .7), vec3(.78, .87, 1.), b.y) * b.x * smoothstep(0., .16, up) * (.85 + .15 * sin(time * (1. + 3. * b.y) + b.y * 40.)); gl_PointSize = dpr * (1.2 + 1.9 * b.x); }`,
    fragmentShader: 'uniform float stars, gain, dark; varying vec3 c; void main(){ float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(c * smoothstep(1., .25, r) * stars * (.45 + .55 * gain) * (1. - dark), 1.);' + END + '}' })); stars.renderOrder = 1; stars.frustumCulled = false; scene.add(stars);
  const disc = (r, color) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 22), new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false })); m.renderOrder = 2; m.frustumCulled = false; scene.add(m); return m; };
  const moon = disc(118, 0xf6efdc), sun = disc(150, 0xffe2a8);
  { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d9d6cc'; for (const [x, y, r] of [[44, 42, 17], [78, 50, 12], [58, 78, 20], [90, 82, 9], [34, 70, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } moon.material.map = new THREE.CanvasTexture(c); moon.material.map.colorSpace = THREE.SRGBColorSpace; }

  // ---- The sea: flat, its ripples only in how it catches the light, in facets ----
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(13000, 13000).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: SKY + `uniform float gain, time, dark; uniform vec3 pose, all; varying vec3 w;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main(){ vec3 e = w - cameraPosition; float dist = length(e); vec3 dir = e / dist; float s = sin(pose.z), c = cos(pose.z); vec2 p = vec2(c * w.x + s * w.z, -s * w.x + c * w.z) + pose.xy;
      vec2 n = vec2(0.); float a = 1.; for (int i = 0; i < 4; i++) { float f = .11 * pow(2.1, float(i)); vec2 k = vec2(cos(float(i) * 2.4), sin(float(i) * 2.4)); n += k * cos(dot(p, k) * f + time * (.7 + .5 * float(i))) * .035; }
      vec2 cell = floor(p / 1.6 + .5 * n * 20.); n += (vec2(h(cell), h(cell + 7.7)) - .5) * .17 * (.55 + .45 * sin(time * 1.9 + 40. * h(cell + 3.3))) * (1. - .55 * smoothstep(200., 1500., dist));
      vec3 N = normalize(vec3(n.x, 1., n.y)); vec3 local = vec3(c * N.x - s * N.z, N.y, s * N.x + c * N.z), R = reflect(dir, local); R.y = abs(R.y); float F = .06 + .94 * pow(1. - max(dot(-dir, local), 0.), 4.);
      vec3 q = mix(all * vec3(.05, .11, .17), skyIn(R) * .82, clamp(F, 0., 1.)); q += moon * vec3(.8, .86, 1.) * (1.1 * pow(max(dot(R, moonDir), 0.), 260.) + .09 * pow(max(dot(R, moonDir), 0.), 26.)); q += sun * vec3(1., .66, .36) * (1.3 * pow(max(dot(R, sunDir), 0.), 160.) + .2 * pow(max(dot(R, sunDir), 0.), 14.));
      vec3 at = skyIn(vec3(dir.x, 0., dir.z)); q = mix(q, at, 1. - exp(-pow(dist * .00034, 1.6))); gl_FragColor = vec4(q * gain * (1. - dark), 1.);` + END + '}' })); sea.position.y = SEA; sea.renderOrder = 2; sea.frustumCulled = false; scene.add(sea);

  // ---- The islands, every one there is ----
  const lights = [];
  for (const id in LAY) { const I = island(id, { snow, lights }), g = new THREE.Group(); g.position.set(I.cx, 0, I.cz); solid(I.land, g); solid(I.more, g); root.add(g); }

  // ---- Small lights over the water: boats out for the night, buoys, and in one place (between Square Taper and The Big Ring) paper lanterns, which nobody says anything about ----
  const L = [], clear = (x, z, r) => Object.keys(LAY).every(id => Math.hypot(LAY[id][0] * SCALE - x, LAY[id][1] * SCALE - z) > radius(id) + r);
  const beside = (s, off) => { placeAt(s, P); return [P.x + Math.cos(P.yaw) * off, P.z - Math.sin(P.yaw) * off]; }, off = (x, z, r) => { for (let s = 0; s < LENGTH; s += 25) { placeAt(s, Q); if (Math.hypot(Q.x - x, Q.z - z) < r) return false; } return true; };
  for (let i = 0; i < 95; i++) {
    const [x, z] = beside(d() * LENGTH, (d() < 0.6 ? 1 : -1) * (45 + 330 * d() ** 1.5)); if (!clear(x, z, 25) || !off(x, z, 32)) continue;
    const a = d() * 7, r = (dx, dy, dz) => [x + Math.cos(a) * dx + Math.sin(a) * dz, SEA + dy, z - Math.sin(a) * dx + Math.cos(a) * dz];
    if (i % 3) { const hull = [0x2f5d7a, 0x8a3b2c, 0x3f6b4f, 0xd8ccb0][i % 4]; L.push([B(1.9, 0.9, 5.2), hull, ...r(0, 0.3, 0), 0, a], [new THREE.ConeGeometry(0.95, 1.7, 4).rotateY(PI / 4).rotateX(PI / 2), hull, ...r(0, 0.3, 3.4), 0, a], [B(1.3, 1.4, 1.5), 0xe8e0cc, ...r(0, 1.4, -0.9), 0, a], [B(1.34, 0.5, 0.9), WINDOW, ...r(0, 1.65, -0.8), 0, a, 0, 0.9], [C(0.04, 0.05, 2.6, 4), 0x3a3028, ...r(0, 2.6, 0.4)]);
      lights.push([...r(0, 3.9, 0.4), 1, 0.74, 0.4, 2.7], [...r(0, 1.7, 0.4), 1, 0.7, 0.36, 1.8]); }
    else { const red = i % 2; L.push([C(0.35, 0.6, 1.1, 7), red ? 0xa8322a : 0x2f6b4a, ...r(0, 0.3, 0)], [C(0.05, 0.05, 1.4, 4), 0x23282c, ...r(0, 1.4, 0)]); lights.push([...r(0, 2.2, 0), red ? 1 : 0.25, red ? 0.2 : 0.95, red ? 0.14 : 0.5, 2.6, 4 + 3 * d()]); }
  }
  solid(bake(L));
  root.add(glows(u, lights));
  const paper = [], pl = [], from = STOPS.at(-1).s + (LENGTH - STOPS.at(-1).s) * 0.42;
  for (let i = 0; i < 230; i++) { const [x, z] = beside(from + (d() + d() - 1) * 300, (d() < 0.72 ? 1 : -1) * (13 + 120 * d() ** 1.7)); paper.push([B(0.5, 0.62, 0.5), [0xffb25a, 0xffc878, 0xff9a54][i % 3], x, SEA + 0.36, z, 0, d() * 3, 0, 1.15]); pl.push([x, SEA + 0.5, z, 1, 0.62, 0.28, 1.7]); }
  solid(bake(paper)); root.add(glows(u, pl, { move: true }));

  // ---- The tunnel: a hill over the line, dark, with a lamp every so often ----
  { const T = [], tl = [], [a, b] = TUNNEL, mid = (a + b) / 2, H = [];
    for (let s = a; s < b; s += 8) { placeAt(s + 4, P); const p = (x, y, z = 0) => [P.x + Math.cos(P.yaw) * x + Math.sin(P.yaw) * z, y, P.z - Math.sin(P.yaw) * x + Math.cos(P.yaw) * z];
      for (const e of [-1, 1]) T.push([B(0.6, 6.6, 8.6), 0x6a645a, ...p(e * 3.1, 0.6), 0, P.yaw], [B(2.2, 0.6, 8.6), 0x5e584f, ...p(e * 2.1, 4.3), 0, P.yaw, 0]); T.push([B(3, 0.6, 8.6), 0x5a544c, ...p(0, 4.7), 0, P.yaw]);
      if (((s - a) / 8 | 0) % 2) { T.push([B(0.12, 0.4, 0.3), LAMP, ...p(2.76, 1.75), 0, P.yaw, 0, 1.5]); tl.push([...p(2.6, 1.75), 1, 0.7, 0.36, 1]); } }
    placeAt(mid, P); const g = dice(77); for (let i = 0; i < 46; i++) { const s = lerp(a - 6, b + 6, g()), q = 7 + 34 * g(); placeAt(s, P); const e = g() < 0.5 ? -1 : 1, r = 9 + 9 * g(), x = P.x + Math.cos(P.yaw) * e * (q + r * 0.75), z = P.z - Math.sin(P.yaw) * e * (q + r * 0.75); H.push([new THREE.IcosahedronGeometry(r, 0).scale(1, 0.9 + 0.7 * g(), 1), [0x55604f, 0x4c5a48, 0x6a675e][i % 3], x, SEA + 2 * g(), z, 0, g() * 6]); }
    for (let s = a + 4; s < b; s += 9) { placeAt(s, P); H.push([new THREE.IcosahedronGeometry(11, 0).scale(1, 0.8, 1), 0x54604e, P.x, 13.8 + 5 * Math.sin((s - a) / (b - a) * PI), P.z, 0, s]); }
    for (const [s, w] of [[a, 1], [b, -1]]) { placeAt(s, P); for (const e of [-1, 1]) T.push([B(1.6, 9.8, 1.2), 0x8a8478, P.x + Math.cos(P.yaw) * e * 3.6, 0.2, P.z - Math.sin(P.yaw) * e * 3.6, 0, P.yaw]); T.push([B(8.8, 1.6, 1.2), 0x8a8478, P.x, 5.8, P.z, 0, P.yaw]); }
    solid(bake([...T, ...H])); root.add(glows(u, tl, { under: false })); }

  // ---- The stations, on quays off the shore ----
  const places = {}, soft = new THREE.HemisphereLight(0xffffff, 0x3a3026, 1); if (lend) scene.add(soft);      // what falls on a lent one, which is drawn as the island draws it and not by `mat`
  for (const { id, s } of STOPS) {
    const g = new THREE.Group(); placeAt(s, P); g.position.set(P.x, 0, P.z); g.rotation.y = P.yaw; const at = new THREE.Group(); at.position.set(6.4, -0.94, DOOR); at.rotation.y = -PI / 2; g.add(at);
    const own = lend?.(id), plain = plainStation(id), deck = []; if (own) { own.position.y = 0.65; own.updateMatrix(); own.userData.night(1); own.userData.snow(snow); own.traverse(o => { o.renderOrder = 5; }); at.add(own); }      // (its platform is a foot high; the quay comes up to meet it)
    const up = own ? 0.65 : 0, wide = own ? 48 : 27, back = own ? -0.7 : 0; deck.push([B(wide, 4.6 + up, 9 - back * 2), 0x7d776b, 0, -2.32 + up / 2, back], [B(wide + 0.6, 0.3, 9.6 - back * 2), 0x8f897c, 0, -0.16 + up, back], [B(9, 4.4, 40), 0x777165, 0, -2.3, -22], ...[-4.1, 4.1].map(x => [B(0.25, 0.8, 38), 0x8f897c, x, 0.3, -22]));
    solid(bake(own ? deck : [...deck, ...plain.list]), at);
    if (!own) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.6), new THREE.MeshBasicMaterial({ map: nameBoard(id) })); b.position.set(0, 3.15, 2.2); b.renderOrder = 5; at.add(b); places[id] = b; at.add(glows(u, plain.lamps.map(([x, y, z]) => [x, y, z, 1, 0.68, 0.34, 1.5]), { under: false })); }
    if (own) places[id] = own;
    root.add(g);
  }

  // ---- The trestle, only what is near the train of it: each piece is moved on from the front to the back as it is passed ----
  const o = new THREE.Object3D(), run = (geo, step, ahead, behind) => { const n = Math.ceil((ahead + behind) / step), m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.renderOrder = 5; root.add(m); let last = null;
    return s => { const hi = Math.floor((s + ahead) / step); if (hi === last) return; for (let i = last !== null && hi > last && hi - last < n ? last + 1 : hi - n + 1; i <= hi; i++) { placeAt(i * step, Q); o.position.set(Q.x, 0, Q.z); o.rotation.set(0, Q.yaw, 0); o.updateMatrix(); m.setMatrixAt(((i % n) + n) % n, o.matrix); } last = hi; m.instanceMatrix.needsUpdate = true; }; };
  const bent = [], TIMBER = 0x5b4636, h = RAIL - 0.45 - SEA + 1; for (const e of [-1, 1]) bent.push([B(0.34, h + 0.2, 0.34), TIMBER, e * 1.75, RAIL - 0.45 - h / 2, 0, 0, 0, e * 0.1], [B(0.2, 4.9, 0.14), 0x4c3a2c, 0, RAIL - 2.3, e * 0.2, 0, 0, e * 0.86]); bent.push([B(4.4, 0.34, 0.42), TIMBER, 0, RAIL - 0.5, 0]);
  const post = [[B(0.09, 1.5, 0.09), 0x2c3034, 2.55, RAIL + 0.55, 0], [B(0.55, 0.1, 0.1), 0x3a3f44, 2.35, RAIL - 0.2, 0], [B(0.2, 0.24, 0.2), LAMP, 2.55, RAIL + 1.38, 0, 0, 0, 1.7], [B(0.28, 0.05, 0.28), 0x2c3034, 2.55, RAIL + 1.53, 0]];
  const track = [run(bake([[B(2.6, 0.17, 0.26), 0x6a5240, 0, RAIL - 0.23, 0]]), 0.75, 40, 330), run(bake([...[-0.72, 0.72].map(x => [B(0.075, 0.14, 4.06), 0xa8b0ba, x, RAIL - 0.07, 0]), ...[-1.5, 1.5].map(x => [B(0.3, 0.42, 4.08), TIMBER, x, RAIL - 0.5, 0])]), 4, 44, 520), run(bake(bent), 10, 80, 520), run(bake(post), LAMPS, 100, 1000)];
  // The lamps' own light, and what each lays on the water.
  const NL = 32, posts = glows(u, Array.from({ length: NL }, () => [0, 0, 0, 1, 0.68, 0.34, 1.15])); for (const p of posts.children) p.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); root.add(posts); let shown = null;

  // ---- What falls out of the carriage windows onto the water, on both sides, going along with the train ----
  const spill = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false })); spill.renderOrder = 4; spill.frustumCulled = false; scene.add(spill);
  const windows = list => { const p = [], c = []; for (const [side, a, b] of list) { const near = side * 3.4, far = side * 9.5, y = SEA + 0.02, A = [near, y, a - 0.1], Bq = [near, y, b + 0.1], F = [far, y, b + 0.9], G = [far, y, a - 0.9]; p.push(...A, ...Bq, ...F, ...A, ...F, ...G); const n = [0.3, 0.17, 0.07], z = [0, 0, 0]; c.push(...n, ...n, ...z, ...n, ...z, ...z); } spill.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); spill.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); };

  let turn = 0; const M = V(0, 0, 0), up = V(0, 1, 0);
  return {
    scene, camera, root, u, windows, places, turnOf: () => turn,
    // s: where the train is. lit: how bright its own lamps are, 0 to 1 (with them down your eyes open to what is outside). view: the carriages' camera.
    frame(dt, { s, clock, lit = 1, tunnel = null }) {
      placeAt(s, P); turn = P.yaw; u.time.value += dt; root.rotation.y = -P.yaw; root.position.set(-(Math.cos(P.yaw) * P.x - Math.sin(P.yaw) * P.z), 0, -(Math.sin(P.yaw) * P.x + Math.cos(P.yaw) * P.z)); u.pose.value.set(P.x, P.z, P.yaw);
      for (const f of track) f(s);
      const n = Math.floor((s + 100) / LAMPS); if (n !== shown) { shown = n; posts.children.forEach((q, low) => { const a = q.geometry.attributes.position; for (let i = 0; i < NL; i++) { placeAt((n - i) * LAMPS, Q); const y = RAIL + 1.38; a.setXYZ(i, Q.x + Math.cos(Q.yaw) * 2.55, low ? 2 * SEA - y : y, Q.z - Math.sin(Q.yaw) * 2.55); } a.needsUpdate = true; }); }
      const L = lightAt(clock), h = L.h; u.zenith.value.copy(L.zenith); u.horizon.value.copy(L.horizon); u.all.value.copy(L.all); u.key.value.copy(L.key); u.stars.value = L.stars; u.moon.value = L.moon; u.sun.value = L.day; u.lit.value = 1 - 0.35 * L.day; soft.color.copy(L.all).lerp(L.key, 0.3); soft.intensity = 2.4;
      for (const { id, s: S } of STOPS) if (places[id]?.userData.night) places[id].visible = gap(S, s) < 900;
      // The moon comes up in the east as the train sets off, and is low in the west by morning; the sun comes up where the moon did.
      const at = (o, az, el, r) => { o.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).applyAxisAngle(up, -P.yaw); return M.copy(o).multiplyScalar(r); }, k = (h - 20) / 11;
      moon.position.copy(at(u.moonDir.value, 1.25 + k * 3.4, 0.13 + 0.2 * Math.sin(clamp(k + 0.08) * PI), 5000)); moon.lookAt(0, 0, 0); moon.material.color.setHex(0xf6efdc).multiplyScalar(clamp(L.moon * 1.3));
      sun.position.copy(at(u.sunDir.value, 1.35, (h - 30.05) * 0.13, 5000)); sun.lookAt(0, 0, 0); sun.visible = h > 29.6; sun.material.color.setRGB(1, 0.8, 0.52); u.keyDir.value.copy(L.day > 0.35 ? u.sunDir.value : u.moonDir.value); u.keyDir.value.y = Math.max(u.keyDir.value.y, 0.12); u.keyDir.value.normalize(); stars.rotation.y = -P.yaw;
      // The lamps of the station it is at or near, as one light over the platform.
      { const q = STOPS.reduce((a, b) => gap(a.s, s) < gap(b.s, s) ? a : b); placeAt(q.s, Q); const x = Q.x + Math.cos(Q.yaw) * 4.6 + Math.sin(Q.yaw) * DOOR - P.x, z = Q.z - Math.sin(Q.yaw) * 4.6 + Math.cos(Q.yaw) * DOOR - P.z; u.quay.value.set(Math.cos(P.yaw) * x - Math.sin(P.yaw) * z, 2.6, Math.sin(P.yaw) * x + Math.cos(P.yaw) * z); }
      u.dark.value = tunnel ?? 0; moon.visible = !tunnel; if (tunnel) sun.visible = false; u.gain.value = lerp(2.05, 1.25, lit); spill.material.color.setScalar(lit * (1 - L.day) * (tunnel ? 0 : 1));
    },
    look(view, renderer) { camera.position.copy(view.position); camera.quaternion.copy(view.quaternion); camera.fov = view.fov; camera.aspect = view.aspect; camera.projectionMatrix.copy(view.projectionMatrix); const n = camera.near, f = camera.far, e = camera.projectionMatrix.elements; e[10] = -(f + n) / (f - n); e[14] = -2 * f * n / (f - n); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); u.dpr.value = renderer.getPixelRatio() * renderer.domElement.clientHeight / 1000; },
  };
}
const gap = (a, b) => { const d = Math.abs(a - b) % LENGTH; return Math.min(d, LENGTH - d); };
export const DOOR = -4.8, LAMPS = 34;      // where along the train its door is (cars.js), and how far apart the lamps on the trestle are, m
