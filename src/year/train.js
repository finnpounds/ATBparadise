// Story mode's train, on a canvas of its own: the way to the new job (out), with a letter and a book to read, and the last stop, where the book is shut (in). You sit facing the way it goes (-z), the window
// on your right (+x). Everything outside goes by toward +z. Words: words.js. Everything in it is low-poly and by hand, sizes in meters and guessed.
import * as THREE from 'three';
import { openSet, createArm, solid, B, C, sign, dice, mug } from '../second/props.js';
import { paper } from '../owners/things.js';
import { handy } from '../owners/scene.js';
import { kit as dressed } from '../owners/bike.js';
import { person, live } from '../peopleMesh.js';

import { ease } from '../second/stage.js';
import { MAPS } from '../maps.js';
import { music } from '../music.js';
import { LETTER, BOOK, BOOK2, BOOK3, BOOK4, BOOK5, BOOK6, BOOK7, MILD, MAY, STOP, TOWN, OVER, HOMEWARD, AGAIN, CHRIS as SAYS, RULES } from './words.js';
import { rulesPage } from './rules.js';
import { mitten as woolly } from '../water/things.js';
import { july, ice, tank, afloat } from './heat.js';
import { pinwheel, last, first } from './falltrain.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI;
const SERIF = 'Georgia,"Times New Roman",serif', TYPE = '"Courier New",Courier,monospace', PAPER = '#efe6cf', INK = '#2c261c';
const EYE = V(0.36, 1.2, 0.1), WIN = { x: 0.95, z: -0.78, y: 1.36, w: 1.3, h: 0.92 }, SEAT = 0.46;

// The same carriage every time, and what is outside it and who is in it are told to it: a season (or two, and how far from one to the other: season()), and who sits where. The last ride of the year changes both on
// the way (Finn, 2026-12-26: "the train goes through a big puddle ... the seasons change and all of a sudden you're alone on the train, or there's just one more person"); it isn't built yet.
export const SEASONS = {   // sky and fog, the sea, the islands near and far, the stone by the line; sun and its strength; the light in the carriage
  october: { sky: 0x8597a5, sea: 0x54697a, near: 0x3c5058, far: 0x7e92a0, stone: 0x565e64, sun: 0xb9cad8, day: 1.5, air: 1.5, lamp: 3.6, rain: 1 },
  dusk: { sky: 0x3a4856, sea: 0x2b3a47, near: 0x18222b, far: 0x2a3947, stone: 0x282e33, sun: 0x6d86a0, day: 0.6, air: 1, lamp: 5.2, rain: 1 },
  november: { sky: 0x6d767c, sea: 0x465158, near: 0x46433e, far: 0x737a7d, stone: 0x4c4e50, sun: 0x9fa9b0, day: 0.9, air: 1.2, lamp: 4.6, rain: 0.8 },
  night: { sky: 0x141c26, sea: 0x111922, near: 0x0a1016, far: 0x141d27, stone: 0x1a2026, sun: 0x46586c, day: 0.35, air: 0.7, lamp: 5.6, rain: 1 },
  eve: { sky: 0x4a5470, sea: 0x34405a, near: 0x8c93a8, far: 0x5a6480, stone: 0x9aa2b4, sun: 0xd8a0a0, day: 0.7, air: 1, lamp: 5, rain: 0 },
  winter: { sky: 0xccd6de, sea: 0x8ea3b0, near: 0xd6dfe6, far: 0xdfe7ec, stone: 0xdde4ea, sun: 0xe6eef6, day: 2, air: 1.9, lamp: 3, rain: 0 },
  april: { sky: 0xa9cbe0, sea: 0x5d95b0, near: 0x6f9a55, far: 0x9fbfb4, stone: 0x86897c, sun: 0xfff0cf, day: 2.6, air: 2, lamp: 2.4, rain: 0 },
  hay: { sky: 0xa8d4ee, sea: 0x3f8fb4, near: 0xb3a24c, far: 0xa9b98f, stone: 0x958f7c, sun: 0xfff0c4, day: 3, air: 2.1, lamp: 1.6, rain: 0 },
  parched: { sky: 0xb9d6e4, sea: 0x4a8dab, near: 0xa67c46, far: 0xb7a98a, stone: 0xa3957e, sun: 0xffe9b4, day: 3.2, air: 2.2, lamp: 1.4, rain: 0 },
  september: { sky: 0xbfd2dc, sea: 0x4a7f98, near: 0xb0813c, far: 0xb79b74, stone: 0x9a8a70, sun: 0xffdca0, day: 2.8, air: 2, lamp: 2, rain: 0 },
  deep: { sky: 0x2f7f86, sea: 0x24666e, near: 0x1f5a60, far: 0x2a747a, stone: 0x235f66, sun: 0x8fe0d8, day: 0.5, air: 0.55, lamp: 1.2, rain: 0 },      // (under it, on the last train)
  moon: { sky: 0x24344c, sea: 0x2f4b66, near: 0x141d28, far: 0x26364a, stone: 0x3d4a5a, sun: 0xa9c0dc, day: 0.7, air: 0.9, lamp: 5, rain: 0 },
  may: { sky: 0x9fd0ec, sea: 0x3f8fb4, near: 0x5f9a45, far: 0x8fbfa8, stone: 0x8a8d7e, sun: 0xfff2d0, day: 2.9, air: 2.1, lamp: 2, rain: 0 },
};
// Seats on the bench across from yours, from the window in: 0, 1, 2.
const SEATS = [0.42, -0.1, -0.62], wear = (kit, look) => ({ kit: dressed(kit), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...look } });
const ASLEEP = { seat: 2, asleep: true, who: wear({ head: 'mill-cap', top: 'flannel-red', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots' }, { hairColor: 'white', beard: 'moustache', skin: 1 }) };
export const CHRIS = { seat: 1, knits: true, who: wear({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boots', carry: 'scarf' }, { hair: 'curly', hairColor: 'ginger', beard: 'full', skin: 1, height: 174 }) };
// The scarf got finished: on every train after the first the sleeper has it on, and nobody else is there (Finn, 2026-12-27, of Chris: "the fact that he's on every train ride is a little weird").
const ASLEEP2 = { ...ASLEEP, who: wear({ head: 'mill-cap', top: 'flannel-red', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots', carry: 'scarf' }, { hairColor: 'white', beard: 'moustache', skin: 1 }) };
const COOL = { ...ASLEEP, who: wear({ head: 'mill-cap', top: 'tee-cream', bottoms: 'g-shorts', shoes: 'boots' }, { hairColor: 'white', beard: 'moustache', skin: 1 }) };      // July
// Rain on the glass, as seen from inside: beads that sit, and runs that go back along it, faster the faster the train.
const RAIN = { uniforms: { t: { value: 0 }, slant: { value: 1 }, wet: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform float t, slant, wet;
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 drop(vec2 f, vec2 o, float R){ vec2 d = f - o; float l = length(d); return vec2(1. - smoothstep(R * .75, R, l), clamp(-d.y / R, -1., 1.)); }
  void main(){ vec2 p = vec2(u.x * 1.41, u.y); float a = 0., g = 0.;
    for (int i = 0; i < 3; i++) { float k = 20. + 17. * float(i); vec2 q = p * k, c = floor(q); float r = h(c + float(i) * 7.3), age = fract(r * 9. + t * (.03 + .05 * r)); vec2 o = .5 + (vec2(h(c + 2.1), h(c + 5.7)) - .5) * .5; float R = (.09 + .24 * r * r) * smoothstep(0., .1, age) * (1. - smoothstep(.93, 1., age)); vec2 d = drop(fract(q), o, max(R, .001)); if (r > .35 && d.x > a) { a = d.x; g = d.y; } }
    for (int i = 0; i < 2; i++) { float k = 9. + 5. * float(i); vec2 q = vec2(p.x + (1. - p.y) * slant * -.55, p.y); float col = floor(q.x * k), r = h(vec2(col, 3. + float(i))), y = fract(q.y * .8 + t * (.16 + .3 * r) + r * 5.), x = fract(q.x * k) - .5 + .12 * sin(q.y * 31. + r * 40.); float tail = smoothstep(0., .1, y) * (1. - smoothstep(.1, .55, y)) * (1. - smoothstep(.02, .055, abs(x))) * .55, head = 1. - smoothstep(.07, .1, length(vec2(x, (y - .1) * k * .8))); if (r > .4) { if (tail > a) { a = tail; g = .1; } if (head > a) { a = head; g = -x * 6.; } } }
    vec3 c = mix(vec3(.17, .21, .27), vec3(.74, .82, .88), clamp(.5 + .5 * g, 0., 1.)); gl_FragColor = vec4(c, a * .62 * wet); }` };

// The book: two halves on a spine, the left folding over the right. Its middle is at the spine, the pages face +z. open(k).
export function theBook(BOOK_ = BOOK) {
  const BOOK = BOOK_;
  const w = 0.125, h = 0.19, t = 0.011, g = new THREE.Group(), left = new THREE.Group(), right = new THREE.Group(), half = s => solid([[B(w, h, t), 0xe9dfc6, s * w / 2, 0, -t / 2 - 0.0005], [B(w + 0.004, h + 0.008, 0.003), 0x27505c, s * (w / 2), 0, -t - 0.002]]);
  const leaf = (s, draw) => { const c = paper(w - 0.002, h - 0.002, { px: 760, bg: PAPER, ink: INK, basic: true }); c.draw(...draw); c.position.set(s * w / 2, 0, 0.0008); return c; };
  const words = (a, y, px = 50) => a.map((l, i) => [l, 78, y + i * px * 1.5, px, { font: SERIF }]);
  const cover = paper(w + 0.002, h + 0.006, { px: 640, bg: '#27505c', ink: '#efe6cf', basic: true }); cover.draw(BOOK.title.map((l, i) => [l, 70, 250 + i * 100, 82, { font: SERIF, weight: 700 }]).concat([[BOOK.by, 70, 440, 50, { font: SERIF }]]), x => { x.strokeStyle = '#efe6cf88'; x.lineWidth = 5; for (const r of [52, 98, 150]) { x.beginPath(); x.ellipse(320, 700, r * 1.5, r * 0.42, 0, 0, 7); x.stroke(); } });
  cover.position.set(-w / 2, 0, -t - 0.0045); cover.rotation.y = PI;
  const first = [[[BOOK.n, 355, 210, 60, { font: SERIF }], [BOOK.name, 220, 330, 70, { font: SERIF }], ...words(BOOK.first, 520)]], last = [[...words(BOOK.last, 330)]], blank = [[]];
  const L = leaf(-1, blank), R = leaf(1, first), R2 = leaf(1, last), R3 = rulesPage(w - 0.002, h - 0.002); R3.position.set(w / 2, 0, 0.0008); R2.visible = R3.visible = false;
  left.add(half(-1), cover, L); right.add(half(1), R, R2, R3); g.back = R3; g.add(left, right, solid([[B(0.006, h + 0.008, t * 2 + 0.006), 0x1f414b, 0, 0, -t - 0.004]]));
  g.open = k => { left.rotation.y = lerp(PI, 0.16, k); right.rotation.y = lerp(0, -0.16, k); left.position.z = lerp(0.001, 0, k); g.children[2].visible = k < 0.5; }; g.end = on => { R.visible = !on; R2.visible = on; }; g.w = w; g.open(0); return g;
}
function letter() {
  const c = paper(0.17, 0.215, { px: 700, bg: '#f4efe0', ink: '#23272c', basic: true });
  c.draw([...LETTER.head.map((l, i) => [l, 60, 96 + i * 50, 42, { font: TYPE, weight: 700 }]), [LETTER.job, 60, 262, 34, { font: TYPE }], ...LETTER.lines.map((l, i) => [l, 60, 324 + i * 54, 41, { font: TYPE }])], x => { x.strokeStyle = '#23272c66'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 178); x.lineTo(640, 178); x.stroke(); }); c.material.side = THREE.DoubleSide; return c;
}
// The bag on the seat beside you, its flap back.
const bag = () => solid([[B(0.36, 0.27, 0.2), 0x7a6a44, 0, 0.135, 0], [B(0.32, 0.02, 0.16), 0x2d2a22, 0, 0.268, 0], [B(0.37, 0.2, 0.02), 0x8a7850, 0, 0.18, 0.105, 0.1], [B(0.3, 0.13, 0.045), 0x857349, 0, 0.09, 0.118], [B(0.04, 0.3, 0.012), 0x4a3a26, -0.1, 0.15, 0.125, 0.06], [B(0.04, 0.3, 0.012), 0x4a3a26, 0.1, 0.15, 0.125, 0.06], [new THREE.TorusGeometry(0.13, 0.012, 6, 18, PI), 0x4a3a26, 0, 0.27, -0.08]]);

// What Chris is knitting: two needles, and a scarf that has got as far as the floor.
const knitting = () => solid([[C(0.004, 0.004, 0.3, 6).rotateZ(1.05), 0xd9c9a0, -0.05, 0.86, 0.36], [C(0.004, 0.004, 0.3, 6).rotateZ(-1.05), 0xd9c9a0, 0.05, 0.86, 0.36], ...Array.from({ length: 14 }, (_, i) => { const low = Math.max(0, (i - 5) / 8); return [B(0.17, 0.018, 0.085), i % 4 < 2 ? 0xe0b13a : 0x3f6f7a, 0, i < 6 ? 0.8 - i * 0.035 : 0.6 - low * 0.56, i < 6 ? 0.36 + i * 0.035 : 0.55, i < 6 ? 0.6 : 1.5]; }), [new THREE.SphereGeometry(0.055, 10, 8), 0xe0b13a, 0.21, 0.52, 0.2]]);
function carriage(scene, low = false) {      // low: the back of your bench only as high as a shoulder, to be seen over from the one behind (falltrain.js, first)
  const L = [], wood = 0x6d4528, dark = 0x4e301c, green = 0x35604f, deep = 0x2a4c40, cream = 0xd8cba8, brass = 0xb98f3e, { x, z, y, w, h } = WIN;
  L.push([B(2.1, 0.05, 4), 0x3a2c22, -0.1, -0.025, -0.7], [B(2.1, 0.05, 4), cream, -0.1, 2.3, -0.7]);
  // The wall with the window in it.
  const z0 = z - w / 2, z1 = z + w / 2, y0 = y - h / 2, y1 = y + h / 2; L.push([B(0.08, y0, 4), wood, x + 0.04, y0 / 2, -0.7], [B(0.08, 2.3 - y1, 4), cream, x + 0.04, (2.3 + y1) / 2, -0.7], [B(0.08, h, z0 + 2.7), wood, x + 0.04, y, (z0 - 2.7) / 2], [B(0.08, h, 1.3 - z1), wood, x + 0.04, y, (z1 + 1.3) / 2]);
  for (const s of [-1, 1]) L.push([B(0.05, h + 0.12, 0.055), dark, x - 0.01, y, z + s * (w / 2 + 0.01)], [B(0.05, 0.055, w + 0.12), dark, x - 0.01, y + s * (h / 2 + 0.01), z]); L.push([B(0.03, 0.03, w), dark, x + 0.02, y1 - 0.24, z], [B(0.14, 0.03, w + 0.16), dark, x - 0.04, y0 - 0.03, z]);
  for (let i = 0; i < 9; i++) L.push([B(0.012, y0 - 0.12, 0.012), dark, x - 0.004, y0 / 2 + 0.02, -2.4 + i * 0.44]);
  // A curtain tied back at each side.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push([C(0.022, 0.026, h + 0.1, 7), i % 2 ? 0x9a4a35 : 0x8a3f2d, x - 0.05, y, z + s * (w / 2 + 0.03 + i * 0.036)]); L.push([C(0.009, 0.009, w + 0.5, 8).rotateX(PI / 2), brass, x - 0.05, y1 + 0.09, z]);
  // Two benches, facing. Yours is behind the picture; what is seen of it is its edge and the seat beside.
  for (const [zz, s] of [[0.12, 1], [-1.72, -1]]) { const t = low && s > 0 ? 0.58 : 1; L.push([B(1.75, 0.15, 0.56), green, -0.05, SEAT - 0.075, zz], [B(1.75, 0.32, 0.5), dark, -0.05, 0.16, zz], [B(1.75, 0.86 * t, 0.13), green, -0.05, SEAT + 0.43 * t, zz + s * 0.33, s * 0.1], [B(1.75, 0.07, 0.16), wood, -0.05, SEAT + 0.9 * t, zz + s * 0.38]); for (const xx of [-0.34, 0.24]) L.push([B(0.012, 0.8 * t, 0.134), deep, xx, SEAT + 0.43 * t, zz + s * 0.327, s * 0.1], [B(0.012, 0.152, 0.562), deep, xx, SEAT - 0.075, zz]); for (const xx of [-0.63, -0.05, 0.53]) for (const yy of [0.3 * t, 0.56 * t]) L.push([new THREE.SphereGeometry(0.014, 7, 5), deep, xx, SEAT + yy, zz + s * (0.257 + (yy - 0.43) * 0.1)]); }
  L.push([B(2.1, 1.0, 0.06), wood, -0.1, 1.85, -2.2], [B(2.1, 1.0, 0.06), wood, -0.1, 0.5, -2.2]);
  // The rack over the other bench, somebody's hatbox left on it.
  for (let i = 0; i < 6; i++) L.push([C(0.007, 0.007, 1.7, 6).rotateZ(PI / 2), brass, -0.05, 1.78, -2.12 + i * 0.07]); for (const xx of [-0.8, 0, 0.7]) L.push([B(0.02, 0.05, 0.4), brass, xx, 1.76, -1.96]); L.push([C(0.15, 0.15, 0.17, 18), 0xb5563c, -0.5, 1.87, -1.94], [C(0.156, 0.156, 0.03, 18), 0xe6d7b0, -0.5, 1.96, -1.94]);
  // The flap table under the window.
  L.push([B(0.42, 0.025, 0.52), wood, x - 0.22, 0.79, z], [B(0.03, 0.2, 0.03), brass, x - 0.03, 0.68, z, 0, 0, 0.5]);
  L.push([B(0.05, 2.3, 4), wood, -1.12, 1.15, -0.7]);
  const g = solid(L, true); scene.add(g);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, side: THREE.DoubleSide })); shade.position.set(-0.05, 2.14, -0.8); scene.add(shade); return g;
}

// What goes by: the causeway's wall and wires close to, the sea, and islands a long way off with a few lights on.
function outside(scene, { seed = 4 } = {}) {
  const d = dice(seed), root = new THREE.Group(), near = [new THREE.Group(), new THREE.Group()], LEN = 144, basic = c => new THREE.MeshBasicMaterial({ color: c }); scene.add(root);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 1400).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff })); sea.position.set(460, -3.1, 0); root.add(sea);
  const L = [], c = [0xe2e2e2, 0xc6c6c6, 0xffffff], stone = [], isleMat = []; for (let i = 0; i < 48; i++) L.push([B(0.7, 0.55 + 0.1 * d(), 2.9), c[i % 3], 4.6 + 0.08 * d(), -0.55, -72 + i * 3 + 1.5]); for (let i = 0; i < 260; i++) L.push([new THREE.IcosahedronGeometry(0.18 + 0.4 * d(), 0), c[i % 3], 5.4 + 2.6 * d(), -1.2 - 1.6 * d(), -72 + d() * LEN]); for (let i = 0; i < 4; i++) L.push([C(0.07, 0.1, 6.4, 7), 0x2e2a26, 5.6, 1.9, -54 + i * 36], [B(1.2, 0.09, 0.09), 0x2e2a26, 5.6, 4.5, -54 + i * 36]);
  L.push([B(3, 0.5, LEN), 0xb4b4b4, 2.6, -1.15, 0]); const block = solid(L, false); block.traverse(o => { if (o.material) stone.push(o.material); }); near[0].add(block); near[1].add(block.clone());
  const wire = new THREE.Mesh(new THREE.BufferGeometry(), basic(0x20242a)); { const v = [], idx = []; let n = 0; for (const x of [5.1, 6.1]) for (let i = 0; i < 4; i++) for (let k = 0; k <= 12; k++) { const q = k / 12, z = -54 + 36 * (i + q) , y = 4.55 - 1.1 * 4 * q * (1 - q); v.push(x, y - 0.012, z, x, y + 0.012, z); if (k < 12) idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 2; } wire.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wire.geometry.setIndex(idx); wire.material.side = THREE.DoubleSide; near[0].add(wire); near[1].add(wire.clone()); }
  root.add(...near);
  // Islands: each a few lumps, darker the nearer, with its lights low down.
  const isles = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(), far = 130 + 210 * d(), k = clamp((far - 130) / 210, 0, 1), col = basic(0xffffff); isleMat.push([col, k * 0.8]); for (let j = 0; j < 5; j++) { const r = 14 + 24 * d(), m = new THREE.Mesh(new THREE.ConeGeometry(r, r * (0.35 + 0.35 * d()), 7), col); m.position.set((d() - 0.5) * 18, m.geometry.parameters.height / 2 - 3.6, (j - 2) * 17 + 8 * d()); m.rotation.y = d() * 3; g.add(m); } for (let j = 0; j < 7; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.7), basic(j % 3 ? 0xffc877 : 0xffe2a8)); m.position.set(-26 - 4 * d(), -1.6 + 3 * d(), (d() - 0.5) * 60); g.add(m); } g.position.set(far, 0, -330 + i * 78 + 20 * d()); isles.push(g); root.add(g); }
  let s = 0; return { root, near, paint(L) { sea.material.color.copy(L.sea); for (const m of stone) m.color.copy(L.stone); for (const [m, k] of isleMat) m.color.copy(L.near).lerp(L.far, k); }, at: () => s, roll(m) { s += m; const q = ((s % LEN) + LEN) % LEN; near[0].position.z = q; near[1].position.z = q - LEN; for (const g of isles) { g.position.z += m; if (g.position.z > 340) g.position.z -= 700; } } };
}
// The platform it stops at: boards, a wall with a lit window, lamps, the name. Its middle stands by your window at z = 0.
function platform(TOWN) {
  const L = []; for (let i = 0; i < 40; i++) L.push([B(4.4, 0.16, 0.9), [0x5b5145, 0x544a3f, 0x625748][i % 3], 3.7, 0.0, -18 + i * 0.92]); L.push([B(0.3, 3.2, 14), 0x6b4a3a, 6.1, 1.6, 0], [B(2.2, 0.1, 15), 0x2f3a3c, 5.2, 3.25, 0, 0, 0, 0.12]); for (const z of [-6, 0, 6]) L.push([C(0.06, 0.08, 3.2, 8), 0x2f5d46, 4.2, 1.6, z]); L.push([B(0.5, 0.06, 1.7), 0x7a5a38, 5.5, 0.5, 2.6], [B(0.06, 0.5, 1.7), 0x7a5a38, 5.75, 0.8, 2.6, 0, 0, -0.15], [B(0.4, 0.45, 0.06), 0x33383c, 5.5, 0.25, 1.9], [B(0.4, 0.45, 0.06), 0x33383c, 5.5, 0.25, 3.3]);
  const g = solid(L, false), name = sign(TOWN.toUpperCase(), 2.3, 0.4, { fg: '#f4f1e6', bg: '#2f5d46', font: '700 {}px system-ui, sans-serif' }); name.position.set(5.9, 2.35, -0.6); name.rotation.y = -PI / 2; const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ color: 0xffca80 })); win.position.set(5.94, 1.7, -3.4); win.rotation.y = -PI / 2; g.add(name, win);
  for (const z of [-11, 11]) { const o = solid([[C(0.05, 0.07, 3.1, 8), 0x2c3034, 4, 1.55, z], [B(0.3, 0.06, 0.3), 0x2c3034, 4, 3.3, z]]), b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); b.position.set(4, 3.15, z); g.add(o, b); } return g;
}

export async function playTrain(which, { settings = {}, from, each, leave }) {
  const heat = which === 'july' || which === 'halt' || which === 'tank' || which === 'sept' || which === 'last', sixth = heat || which === 'may' || which === 'hub', fifth = sixth || which === 'mild' || which === 'dry', fourth = fifth || which === 'again' || which === 'white', third = fourth || which === 'home' || which === 'eve', second = third || which === 'over' || which === 'arrive', town = which === 'in' || which === 'arrive' || which === 'eve' || which === 'white' || which === 'dry' || which === 'hub' || which === 'halt' || which === 'first', X = openSet({ settings, leave, fov: 58, exposure: 1.05, shadows: false }), { S, scene, camera, sound, input } = X; let t = 0, speed = town ? 15 : 19, beat = 0, glow = 1;
  scene.fog = new THREE.Fog(0, 60, 420); const air = new THREE.HemisphereLight(0xffffff, 0x4a3626, 1), lamp = new THREE.PointLight(0xffc98a, 1, 7, 1.5), day = new THREE.DirectionalLight(0xffffff, 1); lamp.position.set(-0.05, 1.95, -0.7); day.position.set(6, 3, -2); scene.add(air, lamp, day);
  carriage(scene, which === 'first'); const out = outside(scene, { seed: { out: 4, in: 9, over: 6, arrive: 11, home: 8, eve: 12, again: 6, white: 11, mild: 8, dry: 9, may: 15, hub: 16, july: 17, halt: 18, tank: 19, sept: 20, last: 21, first: 4 }[which] }), pane = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), new THREE.ShaderMaterial({ ...RAIN, uniforms: { t: { value: 0 }, slant: { value: 1 }, wet: { value: 1 } } })); pane.position.set(WIN.x + 0.03, WIN.y, WIN.z); pane.rotation.y = -PI / 2; scene.add(pane);
  const season = (a, z = a, k = 0) => {
    const L = {}; for (const n in SEASONS[a]) { const p = SEASONS[a][n], q = SEASONS[z][n]; L[n] = p > 255 ? new THREE.Color(p).lerp(new THREE.Color(q), k) : lerp(p, q, k); }
    scene.background = L.sky; scene.fog.color.copy(L.sky); air.color.copy(L.sky).lerp(new THREE.Color(0xffffff), 0.35); air.intensity = L.air; day.color.copy(L.sun); day.intensity = L.day; glow = L.lamp; pane.material.uniforms.wet.value = L.rain; out.paint(L);
  };
  season({ out: 'october', in: 'dusk', over: 'october', arrive: 'night', home: 'winter', eve: 'eve', again: 'winter', white: 'winter', mild: 'winter', dry: 'april', may: 'may', hub: 'may', july: 'may', halt: 'parched', tank: 'moon', sept: 'parched', last: 'night', first: 'dusk' }[which]);
  const ride = ({ seat, who, asleep, knits }) => { const g = person(who), want = { x: SEATS[seat], y: 0, z: -1.52, face: 0, rest: 0, sit: 1, seat: SEAT + 0.02, feet: [0, 0.46], ...(knits && { hands: [[-0.09, 0.78, 0.3], [0.09, 0.78, 0.3]], look: [SEATS[seat], 0.7, -1.1] }), ...(asleep && { look: [SEATS[seat] + 0.25, 0.1, -1.1] }) }; g.traverse(o => { o.frustumCulled = false; }); scene.add(g); live(g, 0.016, want); const me = { g, want, busy: false }; X.ticks.push(dt => { if (knits && !me.busy) { const q = Math.sin(t * 7); want.hands[0][1] = 0.78 + 0.012 * q; want.hands[1][1] = 0.78 - 0.012 * q; want.hands[1][2] = 0.3 + 0.01 * Math.cos(t * 7); } live(g, dt, want); }); if (knits) g.add(knitting()); return me; };
  const chris = second ? null : ride(CHRIS); if (which !== 'last') ride(heat ? COOL : second ? ASLEEP2 : ASLEEP);
  const cup = mug(0xe9e2d0); cup.position.set(WIN.x - 0.12, 0.803, WIN.z - 0.19); scene.add(cup); const sack = bag(); sack.position.set(-0.32, SEAT, 0.06); sack.rotation.y = PI + 0.35; scene.add(sack);
  const drag = { x: 0, y: 0 }, gone = new AbortController(); let finger = null; const at = (e, f) => addEventListener(e, f, { signal: gone.signal }); at('pointerdown', e => { finger = [e.clientX, e.clientY]; }); at('pointermove', e => { if (!finger) return; drag.x += e.clientX - finger[0]; drag.y += e.clientY - finger[1]; finger = [e.clientX, e.clientY]; }); at('pointerup', () => { finger = null; }); at('pointercancel', () => { finger = null; });
  // The pair of eyes, as outdoors.js has them, sat down.
  const E = { at: EYE.clone(), yaw: PI, pitch: -0.08, fov: 58, kick: 0, r: V(0, 0, 0), u: V(0, 0, 0), f: V(0, 0, 0), still: false,
    aim(dt, slow = 1) { const k = E.fov / 58; E.yaw -= clamp(input.stick.x + input.look.x, -1, 1) * 1.4 * k * slow * dt; E.pitch += clamp(input.stick.y - input.look.y, -1, 1) * k * slow * dt; if (input.using === 'touch') { E.yaw += drag.x * 0.0042 * k; E.pitch -= drag.y * 0.0042 * k; } drag.x = drag.y = 0; E.yaw = PI + clamp(wrap(E.yaw - PI), -1.75, 1.15); E.pitch = clamp(E.pitch, -0.95, 0.5); },
    see() { const p = E.pitch; E.f.set(Math.sin(E.yaw) * Math.cos(p), Math.sin(p), Math.cos(E.yaw) * Math.cos(p)); E.r.set(-Math.cos(E.yaw), 0, Math.sin(E.yaw)); E.u.crossVectors(E.r, E.f); S.look(E.at, E.at.clone().add(E.f), E.fov); },
    p: (r, u, f) => E.at.clone().addScaledVector(E.r, r).addScaledVector(E.u, u).addScaledVector(E.f, f) };
  const D = { S, V, lerp, clamp, ease, wrap, input, sound, scene, camera, drag, b: { auto: true }, height: () => 0, near() {}, show() {} }, K = handy(D), hands = { sleeve: 0x2f56a8 };
  // The train itself: two axles over every joint, the cup and the light with it.
  X.ticks.push(dt => { t += dt; out.roll(speed * dt); pane.material.uniforms.t.value += dt * lerp(0.45, 1, clamp(speed / 15, 0, 1)); pane.material.uniforms.slant.value = clamp(speed / 14, 0, 1); beat += speed * dt; const k = clamp(speed / 15, 0, 1); if (beat > 21) { beat = 0; for (const [a, v] of [[0, 1], [0.13, 0.8], [0.62, 0.7], [0.75, 0.6]]) sound.tone({ noise: true, freq: 170, len: 0.07, vol: 0.1 * v * k, at: a / Math.max(0.4, k) }); } E.at.y = EYE.y + 0.004 * k * Math.sin(t * 9.1) + 0.003 * k * Math.sin(t * 5.3); cup.rotation.z = 0.012 * k * Math.sin(t * 17); lamp.intensity = glow * (1 + 0.025 * Math.sin(t * 13) * k); });
  const rain = function* () { for (;;) { sound.tone({ noise: true, freq: 1500, len: 1.1, vol: 0.035 }); yield* S.wait(0.95); } };
  const cream = Object.assign(document.createElement('div'), { style: `position:absolute;inset:0;background:${PAPER};opacity:0` }); S.root.insertBefore(cream, S.el.black);
  const nib = V(0, 0, 0); let book = null, hold = null;
  // The book in your left hand, turned to you. near: 0 at arm's length, 1 all you can see.
  const inHand = (arm, o) => S.par((function* () { for (;;) { yield; if (!hold) continue; const k = ease(hold.up), n = ease(hold.near); o.position.copy(E.p(lerp(hold.x ?? 0, -0.062, n), lerp(-0.46, -0.05, k) + 0.05 * n, lerp(0.36, 0.085, n))); o.quaternion.copy(camera.quaternion); o.rotateX(lerp(-0.9, -0.12, k) * (1 - n)); if (n < 0.5) { nib.copy(E.p((hold.x ?? 0) - lerp(-0.06, 0.09, hold.open), lerp(-0.46, -0.05, k) - 0.1, 0.35)); arm.grip(nib, E.p(-0.42, -0.62, 0.02), E.r.clone().multiplyScalar(0.4).addScaledVector(E.u, 1), 0.012, 0.6); } else arm.hide(); } })());
  const go = function* (key, to, secs) { const a = hold[key]; for (let q = 0; q < secs;) { q += yield; hold[key] = lerp(a, to, ease(q / secs)); } };

  // The book open, and in: from held shut in your left hand to all you can see.
  function* reading() {
    yield* S.press('Open it'); sound.page(); S.par(go('x', 0, 0.8)); S.par((function* () { for (let q = 0; q < 0.8;) { q += yield; book.open(ease(q / 0.8)); } })()); yield* go('open', 1, 0.8); yield* S.wait(2.6);
    yield* S.press('Read'); sound.page(); S.par((function* () { for (let q = 0; q < 1.5;) { q += yield; cream.style.opacity = clamp((q - 0.75) / 0.65, 0, 1); } })()); yield* go('near', 1, 1.5);
  }
  const toward = (p, secs = 0.8) => K.turn(E, p, secs), glass = V(WIN.x, WIN.y + 0.02, WIN.z - 0.12);
  // ---- The second train: it is a little behind, and the window catches up. ----
  function* late() {
    const arm = K.hand(hands), left = K.hand({ ...hands, s: 1 }); book = S.add(theBook(BOOK2)); book.position.set(-0.34, SEAT + 0.3, 0.03); book.rotation.set(-0.12, PI + 0.35, 0.05); S.par(rain()); E.yaw = PI - 0.75; E.pitch = 0; E.still = true; K.eyes(E, 0.7);
    S.dark = 1; S.title('October'); yield* S.fade(0, 1.4); yield* S.wait(1.6); S.title(''); yield* S.wait(0.5); yield* S.line(OVER.late[0]); yield* S.line(OVER.late[1]); yield* S.line(OVER.late[2]);
    S.par((function* () { for (let q = 0; q < 6;) { q += yield; season('october', 'november', ease(q / 6)); } })()); S.title('November'); yield* toward(glass, 0.7); yield* S.wait(3.4); S.title(''); yield* S.wait(0.4); E.still = false;
    yield* takeOut(arm, left);
  }
  function* takeOut(arm, left) {
    yield* K.choose(E, arm, [{ words: 'Take out the book', at: book.position.clone() }], { near: 0.8 }); yield* K.get(arm, E, book, { up: 0.07, r: 0.016, secs: 0.6 }); book.visible = true; E.still = true; yield* toward(V(EYE.x - 0.1, EYE.y - 0.25, EYE.z - 1), 0.6);
    hold = { up: 0, near: 0, open: 0, x: -0.06 }; inHand(left, book); S.later(() => { hold = null; }); yield* go('up', 1, 0.6); yield* reading();
  }

  // ---- The third: the last day of the year, and it might be early. And the fourth, in January, which is on time. ----
  function* early() {
    const arm = K.hand(hands), left = K.hand({ ...hands, s: 1 }); const [pages, name, said] = sixth ? [BOOK6, 'May', MAY.fair] : fifth ? [BOOK5, '', MILD.snow] : fourth ? [BOOK4, '', AGAIN.ontime] : [BOOK3, 'December 31', HOMEWARD.early]; book = S.add(theBook(pages)); book.position.set(-0.34, SEAT + 0.3, 0.03); book.rotation.set(-0.12, PI + 0.35, 0.05); E.yaw = PI - 0.75; E.pitch = 0; E.still = true; K.eyes(E, 0.7);
    S.dark = 1; S.title(name); if (fifth && !sixth) S.par((function* () { for (let q = 0; q < 9;) { q += yield; season('winter', 'april', ease(q / 9)); } })()); yield* S.fade(0, 1.4); yield* S.wait(1.6); S.title(''); yield* S.wait(0.5); for (const l of said) yield* S.line(l); yield* S.wait(0.4);
    E.still = false; yield* takeOut(arm, left);
  }

  function* seat() {
    const arm = K.hand(hands), left = K.hand({ ...hands, s: 1 }), note = S.add(letter()); note.rotation.set(-PI / 2, 0, -0.35); note.position.set(WIN.x - 0.27, 0.806, WIN.z + 0.06); note.scale.setScalar(0.85);
    book = S.add(theBook()); book.position.set(-0.34, SEAT + 0.3, 0.03); book.rotation.set(-0.12, PI + 0.35, 0.05); S.par(rain()); E.yaw = PI - 0.8; E.pitch = 0.04; E.still = true; K.eyes(E, 0.7);
    S.dark = 1; S.title('October'); yield* S.fade(0, 1.6); S.par((function* () { yield* S.wait(1.6); S.title(''); })()); yield* S.wait(2.4); for (let q = 0; q < 1.8;) { q += yield; E.yaw = PI - lerp(0.8, 0.12, ease(q / 1.8)); E.pitch = lerp(0.04, -0.12, ease(q / 1.8)); }
    const things = [{ o: note, words: 'Read the letter', at: note.position.clone() }, { o: book, words: 'Take out the book', at: book.position.clone() }], list = [things[0]];      // the letter, and then the book: taken the other way round, the letter was never read (Finn, 2026-12-26)
    for (;;) {
      const i = yield* K.choose(E, arm, list, { near: 0.8, start: 0 }), it = list[i];
      if (it.o === note) {
        list.splice(0, 1, things[1]); yield* K.get(arm, E, note, { up: 0.004, r: 0.006, axis: V(0, 0, 1), secs: 0.45, reach: 0.35 }); const c = S.add(letter()); let up = 0, down = false, held = true;
        S.par((function* () { while (held) { up = clamp(up + (yield) * (down ? -2.6 : 2.6), 0, 1); const e = ease(up); c.position.copy(E.p(0.01, lerp(-0.5, -0.005, e), 0.29)); c.quaternion.copy(camera.quaternion); c.rotateX(lerp(-0.9, -0.06, e)); arm.grip(E.p(0.088, lerp(-0.5, -0.005, e) - 0.09, 0.286), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); } })());
        yield* S.wait(1); yield* S.press('Fold it up'); sound.page(); down = true; yield* S.wait(0.4); held = false; arm.hide(); S.drop(c); for (const l of LETTER.then) yield* S.line(l); E.still = false; continue;
      }
      yield* K.get(arm, E, book, { up: 0.07, r: 0.016, secs: 0.6 }); break;
    }
    // Yours to look at, then open.
    book.visible = true; E.still = true; { const y0 = E.yaw, p0 = E.pitch; S.par((function* () { for (let q = 0; q < 0.7;) { q += yield; E.yaw = lerp(y0, PI - 0.12, ease(q / 0.7)); E.pitch = lerp(p0, -0.2, ease(q / 0.7)); } })()); }
    hold = { up: 0, near: 0, open: 0, x: -0.06 }; inHand(left, book); S.later(() => { hold = null; }); yield* go('up', 1, 0.6); for (const l of BOOK.found) yield* S.line(l);
    yield* reading();
  }
  function* stop() {
    const arm = K.hand(hands), left = K.hand({ ...hands, s: 1 }), P = S.add(platform(heat ? MAPS.bridges.name : sixth ? MAPS.highflange.name : !fifth && (fourth || second && !third) ? MAPS.wheelhouse.name : TOWN)); book = S.add(theBook(heat ? BOOK7 : sixth ? BOOK6 : fifth ? BOOK5 : fourth ? BOOK4 : third ? BOOK3 : second ? BOOK2 : BOOK)); book.open(1); book.end(true); P.position.set(0, -0.35, -260); let run = true; if (!third) S.par(rain()); E.yaw = PI - 0.12; E.pitch = -0.2; E.still = true; K.eyes(E, 0.7);
    // It comes to a stand with the name outside your window: what is left to go sets how fast it goes.
    const HOLD = second ? 62 : 112, SLOW = second ? 1.7 : 1.05; let left0 = second ? 120 : 170;      // (less is said on the later trains, so they stop sooner)
     P.position.z = WIN.z - left0; let braking = false; S.par((function* () { while (run) { const dt = yield; speed = braking ? Math.max(0, Math.min(speed, Math.sqrt(2 * SLOW * Math.max(0, left0)))) : speed; if (braking && left0 < 0.03) { speed = 0; } if (braking || left0 > HOLD) left0 -= speed * dt; P.position.z = WIN.z - 0.6 - left0; for (const g of out.near) g.visible = left0 > 34 || g.position.z > 0; } })());
    hold = { up: 1, near: 1, open: 1, x: 0 }; inHand(left, book); S.later(() => { hold = null; run = false; }); cream.style.opacity = 1; S.dark = 0;
    S.par((function* () { for (let q = 0; q < 0.9;) { q += yield; cream.style.opacity = 1 - clamp(q / 0.8, 0, 1); } })()); yield* go('near', 0, 1.7); yield* S.wait(1); braking = true; sound.tone({ type: 'sawtooth', freq: 1900, to: 1500, len: 2.6, vol: 0.012 }); sound.tone({ noise: true, freq: 2400, len: 3, vol: 0.03 });
    // The last page, where you keep what you know: this chapter's part of it goes on while you look. (Full, after six.)
    if (heat) { T.open(); T.boat = afloat(T); } else { const n = sixth ? 6 : fifth ? 5 : fourth ? 4 : third ? 3 : second ? 2 : 1, B = book.back, secs = B.secs(n); yield* S.press(RULES.turn); sound.page(); B.write(n, 0); B.visible = true; yield* go('near', 0.46, 0.6); let due = 0; for (let q = 0; q < secs;) { const dt = yield; q += dt; due -= dt; if (due <= 0) { due = 0.05; B.write(n, Math.min(1, q / secs)); if (Math.sin(q * 9) > -0.5) sound.tone({ noise: true, freq: 3200, len: 0.05, vol: 0.012 }); } } B.write(n); yield* S.wait(0.6); }
    yield* S.press('Shut the book'); S.par(go('near', 0, 0.45)); S.par((function* () { for (let q = 0; q < 0.45;) { q += yield; book.open(1 - ease(q / 0.45)); } })()); yield* go('open', 0, 0.45); sound.tock(0.4); yield* S.wait(0.35);
    if (heat) return yield* ice(T, arm, left);
    if (sixth) return yield* peas(arm, left);
    if (fifth) return yield* nothing(arm, left);
    if (fourth) return yield* mitten(arm, left);
    if (third) return yield* stone(arm, left);
    if (second) return yield* old(arm, left);
    // Something runs out of it. Nobody says so.
    const wet = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6).scale(1, 1.3, 1), new THREE.MeshBasicMaterial({ color: 0xcfe2ea }))), foot = () => book.localToWorld(V(0.03, -0.097, 0.004)); for (let n = 0; n < 3; n++) { const p = foot(); wet.position.copy(p); wet.visible = true; for (let q = 0; q < 0.35;) { q += yield; wet.position.copy(foot()); wet.scale.setScalar(ease(q / 0.35)); } let v = 0; while (wet.position.y > 0.72) { const dt = yield; v += 9.8 * dt; wet.position.y -= v * dt; } wet.visible = false; sound.dip(0, 2, 0); yield* S.wait(0.16 + 0.1 * n); }
    yield* S.wait(0.2); chris.want.look = [EYE.x, EYE.y, EYE.z]; S.par((function* () { const p0 = E.pitch, y0 = E.yaw; for (let q = 0; q < 0.9;) { q += yield; E.pitch = lerp(p0, -0.06, ease(q / 0.9)); E.yaw = lerp(y0, PI + 0.22, ease(q / 0.9)); } })()); yield* go('up', 0, 0.45); hold = null; book.visible = false; left.hide(); music.met('Chris'); for (const l of SAYS.leak) yield* S.line(l);
    yield* orangeAnd(arm); yield* bagOut(arm);
  }
  // An orange, out of a pocket. He still has some.
  function* orangeAnd(arm) {
    const orange = S.add(solid([[new THREE.SphereGeometry(0.038, 14, 10), 0xf28a1c], [C(0.006, 0.008, 0.008, 6), 0x4d6b2a, 0, 0.038, 0], [B(0.03, 0.003, 0.014), 0x4f8a3a, 0.014, 0.043, 0, 0, 0.4]])), rest1 = chris.want.hands[1]; chris.busy = true; let out1 = 0, held = true; const palm = V(0, 0, 0);
    S.par((function* () { while (held) { out1 = Math.min(1, out1 + (yield) / 0.6); const e = ease(out1); chris.want.hands[1] = [lerp(rest1[0], 0.3, e), lerp(0.78, 0.98, e), lerp(0.3, 0.52, e)]; const h = chris.g.userData.life.hands[1]; if (h) orange.position.copy(chris.g.localToWorld(palm.copy(h))).add(V(0, 0.045, 0.02)); } })());
    yield* S.wait(0.7); yield* K.choose(E, arm, [{ words: SAYS.orange, at: V(SEATS[1] + 0.3, 1.02, -0.98) }], { near: 0.8 }); held = false; yield* K.get(arm, E, orange, { up: 0, r: 0.036, secs: 0.6, reach: 0.3 }); chris.want.hands[1] = rest1; chris.busy = false; chris.want.look = [SEATS[1], 0.7, -1.1]; yield* S.line(STOP[0]); yield* stood(); yield* S.line(STOP[1]);
  }
  function* stood() { E.still = false; yield* S.until(() => speed < 0.05, 14); sound.tone({ noise: true, freq: 700, len: 0.9, vol: 0.05 }); yield* S.wait(0.4); }
  const say = function* (lines) { for (const l of lines) yield* S.line(l); };
  // December, at night: a pool on the floor, and your boots standing in it.
  function* old(arm, left) {
    const boots = S.add(solid([-1, 1].flatMap(s => [[B(0.1, 0.09, 0.27), 0x5a3d28, s * 0.1, 0.055, -0.03, 0, s * -0.12], [C(0.056, 0.062, 0.2, 10), 0x6a4a31, s * 0.1, 0.17, 0.06], [C(0.064, 0.064, 0.05, 10), 0x7f93ad, s * 0.1, 0.28, 0.06], [C(0.075, 0.056, 0.34, 10), 0x3c5273, s * 0.105, 0.42, 0.13, 0.45], [B(0.106, 0.024, 0.28), 0x241c16, s * 0.1, 0.012, -0.03, 0, s * -0.12]]))), at = V(0.3, 0, -0.66); boots.position.copy(at);
    const pool = S.add(new THREE.Mesh(new THREE.CircleGeometry(0.34, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x8fb3c2, transparent: true, opacity: 0.42 }))); pool.position.copy(at).y = 0.004; pool.scale.set(0.3, 1, 0.3); S.par((function* () { for (let q = 0; q < 7;) { q += yield; const k = 0.3 + 0.7 * ease(q / 7); pool.scale.set(k, 1, k * 0.8); } })());
    S.par((function* () { for (let n = 0; n < 5; n++) { sound.dip(0, 2, 0); yield* S.wait(0.5 + 0.2 * n); } })()); S.par(go('up', 0, 0.45)); yield* toward(at.clone().setY(0.1), 1); hold = null; book.visible = false; left.hide(); yield* S.wait(0.7); yield* say(OVER.leak); yield* toward(glass); yield* stood(); yield* say(OVER.stop); yield* bagOut(arm);
  }
  // What comes out of the third chapter is the stone you skipped in it: onto the flap table, in a little water of its own.
  function* stone(arm, left) {
    const o = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10).scale(1, 0.36, 0.78), new THREE.MeshStandardMaterial({ color: 0x59646b, roughness: 0.25 }))), rest1 = V(WIN.x - 0.27, 0.814, WIN.z + 0.1), from = book.localToWorld(V(0.03, -0.09, 0.004)), wet = S.add(new THREE.Mesh(new THREE.CircleGeometry(0.075, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x2c1a10, transparent: true, opacity: 0 }))); wet.position.copy(rest1).y = 0.8035;
    o.position.copy(from); sound.page(); S.par(toward(rest1, 0.7)); for (let q = 0; q < 0.5;) { q += yield; const k = clamp(q / 0.5, 0, 1); o.position.lerpVectors(from, rest1, k); o.position.y = lerp(from.y, rest1.y, k * k); o.rotation.y = 5 * k; } sound.tock(0.8); input.rumble(0.3, 0.3, 50);
    S.par((function* () { for (let q = 0; q < 1.6;) { q += yield; wet.material.opacity = 0.55 * ease(q / 1.6); wet.scale.setScalar(0.4 + 0.6 * ease(q / 1.6)); } })()); S.par(go('up', 0, 0.45)); for (let q = 0; q < 0.4;) { q += yield; o.rotation.y = 5 + 1.4 * ease(q / 0.4); } yield* S.wait(0.3); hold = null; book.visible = false; left.hide();
    yield* S.line(HOMEWARD.stone[0]); yield* K.choose(E, arm, [{ words: HOMEWARD.keep, at: rest1.clone() }], { near: 0.85 }); yield* K.get(arm, E, o, { up: 0.004, r: 0.02, secs: 0.6, reach: 0.3 }); yield* S.line(HOMEWARD.stone[1]); yield* toward(glass); yield* stood(); yield* say(HOMEWARD.stop); yield* bagOut(arm);
  }
  // Two of Bea's peas, one after the other, over the flap table and into your hand.
  function* peas(arm, left) {
    const pea = () => S.add(new THREE.Mesh(new THREE.SphereGeometry(0.0085, 14, 10), new THREE.MeshLambertMaterial({ color: 0x86c44e }))), rest1 = [V(WIN.x - 0.3, 0.812, WIN.z + 0.08), V(WIN.x - 0.27, 0.812, WIN.z + 0.05)], two = []; S.par(toward(rest1[0], 0.7));
    for (const to of rest1) { const o = pea(), from = book.localToWorld(V(0.03, -0.09, 0.004)); two.push(o); for (let q = 0; q < 0.42;) { q += yield; const k = clamp(q / 0.42, 0, 1); o.position.lerpVectors(from, to, k); o.position.y = lerp(from.y, to.y, k * k); } for (let n = 0; n < 3; n++) { sound.tone({ type: 'sine', freq: 1500 - 200 * n, to: 1000, len: 0.03, vol: 0.05 - 0.013 * n }); for (let q = 0, up = 0.03 / (n + 1); q < 0.16 - 0.03 * n;) { q += yield; o.position.y = to.y + up * Math.sin(clamp(q / (0.16 - 0.03 * n), 0, 1) * PI); } } yield* S.wait(0.5); }
    yield* go('up', 0, 0.45); hold = null; book.visible = false; left.hide(); yield* S.line(MAY.peas[0]); yield* K.choose(E, arm, [{ words: MAY.eat, at: rest1[0].clone() }], { near: 0.85 }); yield* K.get(arm, E, two[0], { up: 0.004, r: 0.008, secs: 0.5, reach: 0.3 }); S.drop(two[1]); sound.tone({ noise: true, freq: 1200, len: 0.06, vol: 0.05 }); yield* S.line(MAY.peas[1]); yield* toward(glass); yield* stood(); yield* say(MAY.stop); yield* bagOut(arm);
  }
  // You wait for it, and give it a shake.
  function* nothing(arm, left) {
    yield* S.wait(1.4); yield* go('up', 0.75, 0.18); yield* go('up', 1, 0.18); yield* go('up', 0.75, 0.18); yield* go('up', 1, 0.18); yield* S.wait(0.9); yield* S.line(MILD.out[0]); yield* go('up', 0, 0.5); hold = null; book.visible = false; left.hide(); yield* S.line(MILD.out[1]); yield* toward(glass); yield* stood(); yield* say(MILD.stop); yield* bagOut(arm);
  }
  // One of Joan's mittens has come out of the book with you, with the snow still on it.
  function* mitten(arm, left) {
    S.par(go('up', 0, 0.45)); yield* S.wait(0.45); hold = null; book.visible = false; left.hide(); const m = S.add(woolly()); m.scale.setScalar(1.15); m.add(solid([[0.03, 0.12, 0.024], [-0.025, 0.14, 0.02], [0.0, 0.07, 0.028], [-0.03, 0.05, 0.024], [0.055, 0.1, 0.016]].map(([x, y, z], i) => [new THREE.SphereGeometry(0.011 + 0.003 * (i % 3), 8, 6), 0xf6fafc, x, y, z]))); let up = 0, held = true; S.par((function* () { while (held) { up = Math.min(1, up + (yield) / 0.6); const e = ease(up); m.position.copy(E.p(0.05, lerp(-0.5, -0.1, e), 0.42)); m.quaternion.copy(camera.quaternion); m.rotateX(-0.25); arm.grip(E.p(0.05, lerp(-0.55, -0.13, e), 0.42), E.p(0.42, -0.5, 0.02), E.u, 0.03, 0.6); } })());
    yield* S.wait(1.6); yield* say(AGAIN.mitten); held = false; arm.hide(); m.visible = false; yield* toward(glass); yield* stood(); yield* say(AGAIN.stop); yield* bagOut(arm);
  }
  function* bagOut(arm) {
    yield* K.choose(E, arm, [{ words: 'Get your bag', at: V(-0.32, SEAT + 0.3, 0.05) }], { near: 0.9 }); E.still = true; { const from = sack.position.clone(); for (let q = 0; q < 0.6;) { q += yield; const k = ease(q / 0.6); sack.position.set(from.x, from.y + 0.3 * k, from.z - 0.12 * k); arm.grip(sack.position.clone().add(V(0, 0.39, 0)), E.p(-0.1, -0.5, 0.05), V(1, 0, 0), 0.014, 0.8); } } sound.tone({ noise: true, freq: 260, len: 0.25, vol: 0.09 }); yield* S.fade(1, 0.7);
  }
  // What July's trains (heat.js) are told: the carriage and what can be done in it.
  const T = { S, E, K, V, WIN, sound, hands, season, platform, toward, glass, go, bagOut, halted: stood, boat: null, out, rain, SEAT, SEATS, ticks: X.ticks, speed: v => v === undefined ? speed : (speed = v), open: () => { pane.visible = false; }, near: on => { for (const g of out.near) g.visible = on; }, away: hand => { hold = null; book.visible = false; hand.hide(); }, takeOut: (arm, left) => { book = S.add(theBook(BOOK7)); book.position.set(-0.34, SEAT + 0.3, 0.03); book.rotation.set(-0.12, PI + 0.35, 0.05); return takeOut(arm, left); },
    stood(who, x, y, z, face, more = {}) { const g = person(who), want = { x, y: 0, z, face, rest: 0, ...more }, o = { g, want, hand: (i, v) => { const h = g.userData.life?.hands?.[i]; if (!h) return null; g.updateMatrixWorld(true); return g.localToWorld(v.copy(h)); }, wave() { want.hands = [undefined, [0.3, 1.62, 0.2]]; } }; g.traverse(m => { m.frustumCulled = false; }); scene.add(g); live(g, 0.016, want); g.position.set(x, y, z); X.ticks.push(dt => { const p = g.position.clone(); live(g, dt, want); g.position.copy(p); }); return o; } };
  try { await X.run([{ july: { id: 'boat', run: () => july(T) }, halt: { id: 'ice', run: stop }, tank: { id: 'night', run: () => tank(T) }, sept: { id: 'pin', run: () => pinwheel(T) }, last: { id: 'under', run: () => last(T) }, first: { id: 'papers', run: () => first(T, chris) }, out: { id: 'seat', run: seat }, in: { id: 'stop', run: stop }, over: { id: 'late', run: late }, arrive: { id: 'old', run: stop }, home: { id: 'early', run: early }, eve: { id: 'lamp', run: stop }, again: { id: 'ontime', run: early }, white: { id: 'mitten', run: stop }, mild: { id: 'snow', run: early }, may: { id: 'fair', run: early }, hub: { id: 'peas', run: stop }, dry: { id: 'out', run: stop } }[which]], from, each); } finally { gone.abort(); }
}
