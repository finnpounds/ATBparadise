// The Long Look, frozen (homeWeather.js has the places and how the thin ice gives): three fishing huts to stop in and warm up, each with its own idea of what a
// hut is for, a swept rink with a few people going round it, and the mouth of Kettle Brook, where the ice is thin and somebody has put up a sign to say so.
import * as THREE from 'three';
import { Kit, smokes } from './countryBuildings.js';
import { towel } from './homeStage.js';
import { person, live, act } from './peopleMesh.js';
import * as W from './homeWeather.js';

const WOOD = 0x6f5a42, PLANK = 0x8a6644, PALE = 0xb08b5e, IRON = 0x2b3033, WHITE = 0xf1ede2, GREY = 0x8f887b, RED = 0xb5412f, SNOWY = 0xe6ecf3, PINE = 0x9a7448;
const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'work-boots', gloves: 'none', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', height: 174, ...o });
const FOLK = {
  cook: { name: 'The man with the pan', kit: kit({ head: 'pom-beanie', top: 'flannel-red', bottoms: 'overalls' }), look: look({ skin: 3, hairColor: 'grey', beard: 'full', height: 180 }) },
  office: { name: 'The Office', kit: kit({ head: 'beret', top: 'argyle-sweater', bottoms: 'dickies-khaki', eyes: 'wire-specs' }), look: look({ skin: 5, hair: 'bun', hairColor: 'black', height: 167 }) },
  skaters: [
    { kit: kit({ head: 'beanie', top: 'fair-isle', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 166 }) },
    { kit: kit({ head: 'mill-cap', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ skin: 4, hairColor: 'white', beard: 'moustache', height: 176 }) },
    { kit: kit({ head: 'pom-beanie', top: 'ringer-red', bottoms: 'jeans-rolled' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', height: 146 }) },
  ],
};
const HW = 1.35, HD = 1.7, EAVE = 1.95, PEAK = 2.65;      // half its width and depth, and how high

// ---- One hut from outside. The door is at +z, a window each side, the stovepipe at the back. ----
function hut(h, n) {
  const k = new Kit(70 + n), c = h.color, T = 0xf1ede2;
  for (const e of [-1, 1]) { k.beam([e * 1.05, 0.08, -HD - 0.25], [e * 1.05, 0.08, HD + 0.2], 0.14, 0.14, WOOD); k.beam([e * 1.05, 0.08, HD + 0.2], [e * 1.05, 0.34, HD + 0.6], 0.13, 0.13, WOOD); }      // on runners: it goes home in March
  k.box(HW * 2, 0.16, HD * 2, WOOD, 0, 0.22, 0);
  const side = (a, b, gable, draw) => k.wall(a, b, 0.3, L => { draw(L); });
  side([-HW, HD], [HW, HD], 1, L => { k.face(L, 0, [[0, EAVE - 0.3], [L / 2, PEAK - 0.3], [L, EAVE - 0.3]], 'board', c, [[L / 2 - 0.38, 0, L / 2 + 0.38, 1.7]], { dv: 0.26 }); k.door(L / 2, 0, 0.74, 1.62, [0xe0a83a, 0xc4583a, 0x3c5f7a][n], { trim: T, planks: 3, light: 'lamps' }); k.lamp(L - 0.4, 1.45, 0.16, 1.1); });
  k.board(h.n.toUpperCase(), 0, 2.22, HD + 0.1, 1.75, 0.27, 0xf1e6c8, 0x2b3a40, { tall: 0.13 });
  side([HW, HD], [HW, -HD], 0, L => { k.face(L, 0, EAVE - 0.3, 'board', c, [[1.2, 0.75, 2.2, 1.4]], { dv: 0.26 }); k.window('side', 1.7, 1.08, 1, 0.65, { trim: T, rows: 1, cols: 2 }); });
  side([HW, -HD], [-HW, -HD], 1, L => { k.face(L, 0, [[0, EAVE - 0.3], [L / 2, PEAK - 0.3], [L, EAVE - 0.3]], 'board', c, [], { dv: 0.26 }); });
  side([-HW, -HD], [-HW, HD], 0, L => { k.face(L, 0, EAVE - 0.3, 'board', c, [[1.2, 0.75, 2.2, 1.4]], { dv: 0.26 }); k.window('side', 1.7, 1.08, 1, 0.65, { trim: T, rows: 1, cols: 2 }); });
  k.gable({ x0: -HW, x1: HW, z0: -HD, z1: HD, along: 'z', eave: EAVE, peak: PEAK, out: 0.22, ends: [0.2, 0.32], lift: 0.06, color: 0x59626a, kind: 'tin', trim: T, deep: 0.26, icicles: true });
  k.tub(0.075, 0.075, 0.95, 7, IRON, -0.75, 2.75, -1.05); k.tub(0.05, 0.14, 0.1, 7, IRON, -0.75, 3.26, -1.05);
  // What stands about: wood, a sled, a stool by a hole with a flag that goes up for a fish.
  k.logs(HW + 0.32, 0, -0.9, 5, 4, Math.PI / 2); for (const [x, z] of [[2.7, 1.9], [-2.6, 2.4], [3.1, -1.4]]) { k.tub(0.2, 0.2, 0.012, 10, 0x1f3a44, x, 0.03, z); for (let i = 0; i < 8; i++) k.lump(0.09, SNOWY, x + Math.cos(i * 0.785) * 0.28, 0.04, z + Math.sin(i * 0.785) * 0.28, [1, 0.6, 1], 0.03); k.beam([x - 0.25, 0.05, z], [x + 0.25, 0.05, z], 0.04, 0.03, PALE); k.beam([x, 0.05, z], [x + 0.03, 0.75, z], 0.02, 0.02, PALE); k.flag(x + 0.03, 0.75, z, [1, 0, 0.3], 0.26, 0.17, 0xe8743a, { n: 1, amp: 0.05 }); }
  k.tub(0.17, 0.2, 0.42, 8, [0xc4583a, 0x2f6f7a, 0xe0a83a][n], 2.1, 0.21, 2.0, { s: 0.05 });
  if (n === 1) k.put(-1.9, 0, 2.5, [0, 0.5], () => { k.tub(0.05, 0.05, 1.3, 5, WOOD, 0, 0.6, 0); k.board('MEETINGS 10 TO 4', 0, 1.2, 0.05, 1.05, 0.24, WHITE, 0x2b3a40); });
  const g = k.done('hut'); g.userData.also = f => f({ open: 1, lit: 1, live: 1, night: 0 }); smokes(g, { x: -0.75, y: 3.35, z: -1.05 }); g.rotation.y = h.yaw; return g;
}
// ---- The same hut from inside, warm by its own stove. Made when somebody first comes in. ----
const SEAM = [0.05, 0.032, 0.02];                                        // between two boards
function inside(n) {
  const k = new Kit(80 + n), x0 = -HW + 0.05, x1 = HW - 0.05, z0 = -HD + 0.05, z1 = HD - 0.05, wood = [PINE, 0xa88a60, 0x8f7350][n], B = 0.3;
  const plank = (a, b, y0, y1, holes = []) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.wall(a, b, 0, () => { const m = Math.round((y1 - y0) / 0.17); for (let i = 0; i < m; i++) { const v0 = y0 + (y1 - y0) * i / m, v1 = y0 + (y1 - y0) * (i + 1) / m - 0.012, mid = (v0 + v1) / 2; let parts = [[0, L]]; for (const [p, q, r, s] of holes) if (mid > q && mid < s) parts = parts.flatMap(([u, w]) => [[u, Math.min(w, p)], [Math.max(u, r), w]].filter(e => e[1] - e[0] > 0.01)); for (const [u, w] of parts) k.quad([u, v0, 0], [w, v0, 0], [w, v1, 0], [u, v1, 0], k.tint(wood, 0.1)); for (const [u, w] of parts) k.quad([u, v1, 0], [w, v1, 0], [w, v1 + 0.012, 0], [u, v1 + 0.012, 0], SEAM); } }); };
  const win = [1.2 - 0.05, 1.05, 2.2 - 0.05, 1.7];
  k.glow('lamps', 0.2, () => {
    k.boards(x0, x1, z0, z1, B, 0x7a5c3e, { edge: 0, across: false });
    plank([x1, z1], [x0, z1], B, EAVE); plank([x0, z0], [x1, z0], B, EAVE); plank([x1, z0], [x1, z1], B, EAVE, [win]); plank([x0, z1], [x0, z0], B, EAVE, [win]);
    // the roof boards over you, and a beam with things on it
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const p = t => [e * (HW - 0.04) * (1 - t), EAVE + (PEAK - EAVE) * t], [ax, ay] = p(i / 7), [bx, by] = p((i + 1) / 7 - 0.012), q = [[ax, ay, z0], [ax, ay, z1], [bx, by, z1], [bx, by, z0]]; const c = k.tint(wood, 0.1).map(v => v * 0.8); const [gx, gy] = p((i + 1) / 7), g = [q[3], q[2], [gx, gy, z1], [gx, gy, z0]]; for (const [f, d] of [[q, c], [g, SEAM]]) if (e > 0) k.quad(f[0], f[1], f[2], f[3], d); else k.quad(f[1], f[0], f[3], f[2], d); }
    for (const z of [z0, z1]) { const f = z > 0 ? -1 : 1, a = [-HW, EAVE, z], b = [HW, EAVE, z], c = [0, PEAK, z]; if (f > 0) k.tri(a, b, c, k.tint(wood)); else k.tri(b, a, c, k.tint(wood)); }
    k.beam([-HW, EAVE + 0.02, 0.2], [HW, EAVE + 0.02, 0.2], 0.1, 0.12, WOOD);
    for (const e of [-1, 1]) { const x = e * (HW - 0.07), zc = e > 0 ? z0 + 1.65 : z1 - 1.65; for (const y of [1.02, 1.73]) k.box(0.07, 0.06, 1.1, WHITE, x, y, zc); for (const q of [-0.52, 0, 0.52]) k.box(0.05, 0.68, 0.05, WHITE, x, 1.375, zc + q); }
    k.bench(0.95, B, 0.3, 1.5, -Math.PI / 2, { color: PALE }); k.box(0.36, 0.05, 1.0, [0xb5412f, 0x3c5f7a, 0x6f7450][n], 0.95, B + 0.47, 0.3);      // a blanket on the bench
    if (n < 2) k.bench(-0.98, B, 0.65, 1.1, Math.PI / 2, { color: PALE });
    // mittens and socks on a line over the stove
    k.string([-HW + 0.1, 1.92, -0.55], [HW - 0.1, 1.95, -0.6], 0.08, 5, 'bulbs');
    [[-0.35, 0xb5412f], [-0.12, 0xb5412f], [0.3, 0xe0a83a], [0.52, 0x2f6f7a]].forEach(([x, c]) => { k.box(0.1, 0.19, 0.03, c, x, 1.74, -0.57); k.box(0.1, 0.05, 0.035, WHITE, x, 1.83, -0.57); });
    // the hole in the floor and the ice, and the line down it
    k.box(0.62, 0.05, 0.62, WOOD, -0.02, B + 0.012, 0.78); k.tub(0.2, 0.2, 0.02, 12, 0x0f2a33, -0.02, B + 0.045, 0.78);
  });
  // The stove, its door open a crack and its top hot.
  k.box(0.52, 0.5, 0.46, IRON, -0.72, B + 0.38, -1.05); for (const e of [-1, 1]) k.box(0.05, 0.16, 0.36, IRON, -0.72 + e * 0.2, B + 0.07, -1.05); k.tub(0.075, 0.075, 1.6, 7, 0x3a3f44, -0.72, B + 1.4, -1.12); k.box(0.6, 0.04, 0.52, 0x3a3f44, -0.72, B + 0.645, -1.05);
  k.glow('fire', 1.6, () => { k.box(0.28, 0.2, 0.02, 0xff8a34, -0.72, B + 0.38, -0.815); }); for (const x of [-0.8, -0.72, -0.64]) k.box(0.02, 0.21, 0.03, IRON, x, B + 0.38, -0.8);
  k.logs(-0.05, B, -1.5, 4, 3, 0, 0.32); k.tub(0.11, 0.13, 0.15, 9, 0x3c5f7a, -0.88, B + 0.74, -1.15); k.beam([-0.8, B + 0.76, -1.1], [-0.72, B + 0.82, -1.04], 0.03, 0.03, 0x3c5f7a);
  if (n === 0) { k.tub(0.17, 0.14, 0.045, 12, 0x24262a, -0.58, B + 0.69, -0.95); k.beam([-0.45, B + 0.7, -0.85], [-0.2, B + 0.73, -0.66], 0.035, 0.02, 0x24262a); for (const [x, z] of [[-0.62, -0.98], [-0.54, -0.92]]) { k.lump(0.055, 0xfbf6ea, x, B + 0.715, z, [1.3, 0.2, 1.1], 0.01); k.lump(0.024, 0xf0b23a, x, B + 0.725, z, [1, 0.7, 1], 0); } for (let i = 0; i < 4; i++) k.lump(0.032, 0xe9d2b4, 0.6 + i * 0.075, B + 1.1, -1.55, [0.85, 1.15, 0.85], 0.04); k.box(0.5, 0.03, 0.18, PALE, 0.72, B + 1.06, -1.56); }
  if (n === 1) { k.box(0.75, 0.04, 0.5, PALE, 0.35, B + 0.72, -1.2); for (const [x, z] of [[0.02, -1.4], [0.68, -1.4], [0.02, -1], [0.68, -1]]) k.box(0.05, 0.7, 0.05, WOOD, x, B + 0.36, z); k.box(0.34, 0.11, 0.27, 0x3f6b5a, 0.35, B + 0.8, -1.2); k.tub(0.035, 0.035, 0.42, 6, IRON, 0.35, B + 0.9, -1.27, { r: [0, 0, Math.PI / 2] }); k.box(0.22, 0.18, 0.005, 0xfbf6ea, 0.35, B + 0.99, -1.28, { r: [-0.2, 0, 0] }); k.box(0.2, 0.05, 0.27, 0xfbf6ea, 0.62, B + 0.76, -1.22); k.board('EMPLOYEE OF THE MONTH', 0.4, 1.5, -HD + 0.09, 0.85, 0.13, 0xf1e6c8, 0x2b3a40); k.lump(0.12, 0x7f9aa6, 0.4, 1.28, -HD + 0.09, [1.7, 0.6, 0.15]); k.tri([0.18, 1.28, -HD + 0.1], [0.08, 1.2, -HD + 0.1], [0.08, 1.36, -HD + 0.1], 0x7f9aa6); }
  if (n === 2) { k.board('BACK SOON', 0.35, 1.5, -HD + 0.09, 0.62, 0.17, 0xf1e6c8, RED); k.board('SINCE 1994', 0.35, 1.3, -HD + 0.09, 0.42, 0.1, 0xf1e6c8, 0x2b3a40); for (let i = 0; i < 3; i++) k.beam([0.75 + i * 0.09, B, -1.5], [0.8 + i * 0.1, 1.9, -1.56], 0.018, 0.018, [PALE, RED, 0x2f6f7a][i]); }
  const g = k.done('hutroom'); g.userData.night(1); g.children[0].castShadow = false; return g;
}
// Whatever is on the end of the line. Nobody has caught a fish in there yet.
const CATCH = [
  ['a boot', k => { k.box(0.11, 0.22, 0.13, 0x5a3d28, 0, 0, 0); k.box(0.11, 0.09, 0.26, 0x5a3d28, 0, -0.1, 0.07); }, 'It’s a left. There’s a right on the shelf, waiting.'],
  ['a bicycle bell', k => { k.lump(0.07, 0xc8ccd0, 0, 0, 0, [1, 0.75, 1], 0); k.box(0.03, 0.05, 0.03, IRON, 0, -0.06, 0); }, 'It still rings.'],
  ['another line', k => { k.beam([0, 0.05, 0], [0, -0.45, 0], 0.012, 0.012, 0xe8743a); k.lump(0.03, 0xe8743a, 0, 0.04, 0); }, 'You pull it. Somebody on the other side of the lake says “hey”.'],
  ['a very small fish', k => { k.lump(0.05, 0x9fb7c4, 0, 0, 0, [0.5, 1.6, 0.7]); k.tri([0, -0.07, 0], [0, -0.13, 0.05], [0, -0.13, -0.05], 0x7f9aa6); k.tri([0, -0.07, 0], [0, -0.13, -0.05], [0, -0.13, 0.05], 0x7f9aa6); }, 'You both think about it. It goes back.'],
];

function rink(world) {
  const k = new Kit(90), R = W.RINK, c = Math.cos(R.yaw), s = Math.sin(R.yaw), at = (a, r = 1) => [Math.cos(a) * R.a * r, Math.sin(a) * R.b * r], N = 44;
  for (let i = 0; i < N; i++) { const a = i / N * 6.2832; if (Math.abs(a - 4.2) < 0.17) continue; const [x, z] = at(a, 1.05); k.lump(0.62, SNOWY, x, 0.1, z, [1.35, 0.55 + 0.2 * k.dice(), 1.1], 0.03); }
  for (const [a, r] of [[0.9, 1.22], [2.4, 1.24]]) { const [x, z] = at(a, r); k.bench(x, 0, z, 1.8, Math.atan2(-x, -z), { back: true, s: 0.08 }); }
  const posts = [0.35, 1.6, 2.85, 4.75, 5.6].map(a => at(a, 1.16)); for (const [x, z] of posts) { k.tub(0.05, 0.07, 3, 6, WOOD, x, 1.4, z, { s: 0.05 }); k.lamp(x, 2.75, z, 1.2); }
  posts.forEach((p, i) => { const q = posts[(i + 1) % posts.length]; k.string([p[0], 2.95, p[1]], [q[0], 2.95, q[1]], 0.55, 9, 'bulbs'); });
  const g = k.done('rink'); g.rotation.y = R.yaw; g.position.set(R.x, world.height(R.x, R.z), R.z);
  const pos = [0, 0, 0], idx = []; for (let i = 0; i < 48; i++) { const [x, z] = at(i / 48 * 6.2832); pos.push(x, 0, z); idx.push(0, 1 + (i + 1) % 48, 1 + i); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals();
  const ice = new THREE.Mesh(q, new THREE.MeshPhongMaterial({ color: 0x9fc0cf, specular: 0xf0f4f8, shininess: 220, transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ice.position.y = 0.035; ice.receiveShadow = true; g.add(ice);
  g.userData.at = (x, z) => [R.x + x * c + z * s, R.z - x * s + z * c]; return g;
}
// The thin ice: dark, and more cracked the longer you stay. Its cracks are drawn as far as they have gone.
function thinIce(world) {
  const g = new THREE.Group(), k = new Kit(91), T = W.THIN, y = world.height(T.x, T.z);
  const pos = [0, 0, 0], col = [0.05, 0.13, 0.17, 0.85], idx = [], n = 36;
  for (const [r, a] of [[0.55, 0.62], [1, 0]]) for (let i = 0; i < n; i++) { const t = i / n * 6.2832, q = T.r * r * (0.9 + 0.12 * Math.sin(t * 3 + r * 4) + 0.06 * Math.sin(t * 7)); pos.push(Math.cos(t) * q, 0, Math.sin(t) * q); col.push(0.07, 0.17, 0.22, a); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + n + i, 1 + j, 1 + n + j, 1 + n + i); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); q.setIndex(idx);
  const dark = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); dark.position.set(T.x, y + 0.03, T.z); g.add(dark);
  const lines = []; for (let i = 0; i < 9; i++) { let a = i * 0.698 + k.dice() * 0.4, x = 0, z = 0; for (let j = 0; j < 9; j++) { const l = 0.18 + 0.16 * j * k.dice(), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l; lines.push([j + i * 0.05, x, z, X, Z]); if (k.dice() < 0.4) { const b = a + (k.dice() - 0.5) * 2.2; lines.push([j + 0.5, X, Z, X + Math.cos(b) * l * 1.4, Z + Math.sin(b) * l * 1.4]); } x = X; z = Z; a += (k.dice() - 0.5) * 1.1; } }
  lines.sort((a, b) => a[0] - b[0]); const lp = []; for (const [, ax, az, bx, bz] of lines) { const l = Math.hypot(bx - ax, bz - az) || 1, w = 0.022, nx = -(bz - az) / l * w, nz = (bx - ax) / l * w; lp.push(ax + nx, 0, az + nz, bx + nx * 0.5, 0, bz + nz * 0.5, bx - nx * 0.5, 0, bz - nz * 0.5, ax + nx, 0, az + nz, bx - nx * 0.5, 0, bz - nz * 0.5, ax - nx, 0, az - nz); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); const cracks = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: 0xf2f8fb, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); cracks.position.y = y + 0.05; cracks.visible = false; g.add(cracks);
  for (const [a, words, roll] of [[1.9, ['THIN ICE'], 0.05], [2.9, ['THIN ICE', 'NO, REALLY'], -0.06]]) { const x = T.x + Math.cos(a) * (T.r + 2.2), z = T.z + Math.sin(a) * (T.r + 2.2); k.put(x, y, z, [0, Math.PI / 2 - a, roll], () => { for (const e of [-0.45, 0.45]) k.box(0.08, 1.4, 0.08, GREY, e, 0.65, 0); words.forEach((t, i) => k.board(t, 0, 1.2 - i * 0.38, 0.06, 1.1, 0.29, i ? 0xf1e6c8 : 0xe0a83a, 0x2b3033)); }); }
  g.add(k.done('icesign'));
  return Object.assign(g, { crack(x, z, much) { if (much > 0.02 && !cracks.visible) { cracks.visible = true; cracks.position.x = x; cracks.position.z = z; } if (much < 0.02) cracks.visible = false; cg.setDrawRange(0, Math.floor(lines.length * Math.min(1, much * 1.05)) * 6); } });
}

export function createHomeLake({ scene, bike, world, state, stage, sound, toast }) {
  const group = new THREE.Group(); group.name = 'homeLake'; scene.add(group); group.visible = false;
  let built = null, rooms = [], strain = 0, creak = 0, night = -1, snow = -1, told = 0;
  const D = () => state.homeDays ??= {}, H = W.HUTS, yOf = (x, z) => world.height(x, z);
  function build() {
    const huts = H.map((h, n) => { const g = hut(h, n); g.position.set(h.x, yOf(h.x, h.z), h.z); group.add(g); return g; }), ring = rink(world), thin = thinIce(world); group.add(ring, thin);
    const skaters = FOLK.skaters.map((w, i) => { const me = person(w); me.rotation.order = 'YXZ'; group.add(me); return { me, a: i * 2.1, r: 0.72 - i * 0.16, v: [2.7, 1.9, 3.4][i], i }; });
    built = { huts, ring, thin, skaters };
  }
  const local = (h, x, z) => { const c = Math.cos(h.yaw), s = Math.sin(h.yaw); return [h.x + x * c + z * s, h.z - x * s + z * c]; };

  // ---- In a hut: sit down, get warm, and do whatever it is they do in there. ----
  function* warm(S, n, soaked = false) {
    if (!built) build();
    const h = H[n], g = built.huts[n], y = yOf(h.x, h.z), room = rooms[n] ??= inside(n), w = (x, z, up = 0) => { const [a, b] = local(h, x, z); return [a, y + up, b]; }; room.position.copy(g.position); room.rotation.y = h.yaw;
    if (!soaked) yield* S.out(0.5);
    const shut = g.children[0].visible; scene.add(room); g.visible = false; if (soaked) S.wear(add => towel(add, 0x5b7f8f, 0xf1ede2));
    const B = 0.3, fx = room.userData; Object.assign(S.me.want, { face: h.yaw - Math.PI / 2 - 0.35, glide: true, sit: 1, seat: 0.46, feet: [0, 0.44] }); { const [a, , b] = w(0.86, 0.12); Object.assign(S.me.want, { x: a, y: y + B, z: b, look: w(-0.72, -1.05, 0.7) }); }
    const [px, , pz] = w(1.9, 1.9); S.bike({ x: px, z: pz, heading: h.yaw + 0.3, lean: -0.14, onStand: true });
    let pal = null; if (n < 2) { pal = S.cast(n ? FOLK.office : FOLK.cook); const [a, , b] = n ? w(0.35, -0.72) : w(-0.2, -0.45); Object.assign(pal.want, { x: a, y: y + B, z: b, glide: true, face: h.yaw + (n ? Math.PI : Math.PI + 0.75), look: n ? w(0.35, -1.25, 1.1) : w(-0.6, -0.98, 1) }); if (n) Object.assign(pal.want, { sit: 1, seat: 0.42, feet: [0, 0.3] }); else pal.want.squat = 0; }
    S.cam(w(-0.98, 1.36, 1.72), w(0.5, -0.45, 0.98), { fov: 74, cut: true }); const glow = S.lamp(w(-0.5, -0.62, 0.75), 0xff9440, 2.2, 4.5), bulb = S.lamp(w(0.1, 0.35, 1.5), 0xffd9a0, 1.5, 4); let fire = 0, warmth = 0;
    const tick = () => { fire += S.dt; warmth += S.dt; const f = 0.85 + 0.12 * Math.sin(fire * 9) + 0.09 * Math.sin(fire * 23) * Math.sin(fire * 3); fx.night(Math.max(0.3, Math.min(1, f))); glow.intensity = 2.2 * f * f; bulb.intensity = 1.5;
      const rub = warmth < 7 ? 0.03 * Math.sin(fire * 9) : 0; S.me.want.hands = lift > 0 ? pull() : [[-0.09 + rub, 0.86, 0.46], [0.09 - rub, 0.86, 0.46]];
      if (pal && n === 0) pal.want.hands = [[-0.2, 1.02 + 0.03 * Math.max(0, Math.sin(fire * 1.6)), 0.42], [0.24, 0.98, 0.2]]; if (pal && n === 1) { const q = i => 0.03 * Math.max(0, Math.sin(fire * 11 + i * 1.7)) * (Math.sin(fire * 0.9) > -0.3 ? 1 : 0); pal.want.hands = [[-0.1 + 0.05 * Math.sin(fire * 2), 0.9 + q(0), 0.44], [0.1 + 0.04 * Math.sin(fire * 2.3), 0.9 + q(1), 0.44]]; if (Math.sin(fire * 0.9) > -0.3 && Math.random() < S.dt * 7) sound.tone?.({ type: 'square', freq: 1900 + Math.random() * 500, len: 0.012, vol: 0.02 }); }
      if (n === 0 && Math.random() < S.dt * 9) sound.tone?.({ noise: true, freq: 4800, len: 0.03, vol: 0.012 }); if (Math.random() < S.dt * 1.5) sound.tone?.({ noise: true, freq: 1400 + Math.random() * 1500, len: 0.02, vol: 0.05 }); };
    let lift = 0; const pull = () => { const p = (fire * 1.1) % 1; return [[-0.05, 0.72 + 0.34 * p, 0.42], [0.05, 0.72 + 0.34 * ((p + 0.5) % 1), 0.42]]; };
    const go = function* (s) { for (let t = 0; t < s; t += S.dt) { tick(); yield; } }, saying = (text, s = 5) => { S.say(pal.want.name ?? (n ? 'The Office' : 'Second Breakfast'), text, s, w(-0.2, -0.5, 1.8)); pal.want.talk = true; talk = s * 0.6; };
    let talk = 0; tick(); { const f = S.in(0.9); for (let r = f.next(); !r.done; r = f.next()) { tick(); yield; } }
    const k = D().huts = (D().huts ?? 0) + 1, act2 = [
      soaked ? ['Everybody does it once. I’ve done it four times.', 'You’ll want two eggs.', 'Towel’s a good color on you.'] : ['Two eggs or three? It’s three.', 'I open at eleven and close when I’m full.', 'I don’t fish. I just like how quiet everybody else gets.', 'First breakfast is somebody else’s hut. We don’t talk.'],
      ['Come in, we’re between meetings.', 'I told them I’d be working from the lake. They said, “Which lake?” I said, “Exactly.”', 'Dear sir. Regarding the fish. There is no fish.', 'You’re our best quarter yet.'],
    ][n];
    let at = soaked ? 0 : (k - 1) % (act2?.length ?? 1), next = 1.1, fish = null;
    S.cue(soaked ? '' : `${S.input.pad ? '△' : 'Enter'}: ${n === 2 ? 'pull up the line' : 'stay a bit'}  ·  ${S.input.pad ? '✕' : 'Space'}: back out on the ice`);
    for (let t = 0; t < 600; t += S.dt) {
      if (pal && (talk -= S.dt) < 0) pal.want.talk = false;
      if (pal && (next -= S.dt) < 0) { next = 13; saying(act2[at++ % act2.length]); if (soaked && at === 2) S.me.act('laugh'); }
      if (S.input.press && t > 0.5) {
        if (pal) next = 0.1;
        else if (!lift) {
          lift = 1; S.cue(''); S.me.want.look = w(-0.02, 0.78, 0.4); const j = (D().line = (D().line ?? 0) + 1) - 1, [what, draw, line] = CATCH[j % CATCH.length], q = new Kit(100 + j); draw(q); q.beam([0, 0.1, 0], [0, 1.0, 0], 0.006, 0.006, WHITE); fish = q.done('catch'); S.add(fish); const [fxx, , fz] = w(-0.02, 0.78);
          for (let u = 0; u < 3.4; u += S.dt) { fish.position.set(fxx, y - 0.4 + Math.min(1, u / 3) * 1.55, fz); fish.rotation.y = u * 2.2; tick(); yield; }
          sound.plop?.(0.3); lift = 0; toast(`${what[0].toUpperCase()}${what.slice(1)}. ${line}`, 5.5); for (let u = 0; u < 3.2; u += S.dt) { fish.rotation.y = 7.5 + Math.sin(u * 2.5) * 0.7 * Math.exp(-u * 0.6); tick(); yield; }
          S.remove(fish); S.me.want.look = w(-0.72, -1.05, 0.7); S.cue(`${S.input.pad ? '△' : 'Enter'}: put it down again  ·  ${S.input.pad ? '✕' : 'Space'}: back out on the ice`);
        }
      }
      if (S.input.leave && t > 0.5 || soaked && t > 15) break;
      if (soaked && t > 4) S.cue(`${S.input.pad ? '✕' : 'Space'}: dry enough`);
      tick(); yield;
    }
    S.cue(''); yield* S.out(0.5); room.removeFromParent(); g.visible = shut; sound.kickstand?.(); const [bx, , bz] = w(1.9, 2.4); return { x: bx, z: bz, heading: h.yaw + 0.3 };
  }
  // ---- Through the ice, up to the chin, and out again. ----
  function* dunk(S) {
    if (!built) build();
    const { x, z, heading } = S.from, y = yOf(x, z); D().dunks = (D().dunks ?? 0) + 1; built.thin.crack(x, z, 0);
    const k = new Kit(110); k.tub(1.25, 1.25, 0.015, 11, 0x123039, x, y + 0.045, z, { uneven: 0.05 }); const hole = k.done('hole'); hole.children[0].castShadow = false; S.add(hole);
    const floes = Array.from({ length: 11 }, (_, i) => { const q = new Kit(120 + i), a = i * 0.571 * 1.02; q.stone(0.42 + 0.3 * q.dice(), 0.09, 0.36 + 0.2 * q.dice(), 0xcfe2ea, 0, 0, 0, q.dice() * 3, 0.12, 0.04); const m = q.done('floe'); m.position.set(x + Math.cos(a) * 1.18, y + 0.07, z + Math.sin(a) * 1.18); S.add(m); return m; });
    // The bike stands on its nose in the hole behind you, one wheel out, still going round a little.
    S.bike({ x: x - Math.sin(heading) * 0.75, z: z - Math.cos(heading) * 0.75, y: y - 0.62, heading, pitch: -1.0, lean: 0.18 });
    const f = heading; S.cam([x + Math.sin(f + 0.55) * 4.6, y + 1.35, z + Math.cos(f + 0.55) * 4.6], [x, y + 0.85, z], { fov: 52, cut: true });
    sound.plop?.(1.4); sound.dip?.(0, 2, 1); let up = -2.2, v = 3.9; const put = () => { Object.assign(S.me.want, { x, y: y + up - 1.02 * (S.me.me.userData.life.k ?? 1), z, face: f, glide: true, hands: [[-0.34, 1.12, 0.34], [0.34, 1.12, 0.34]], look: [x + Math.sin(f) * 5, y + 0.4, z + Math.cos(f) * 5] }); floes.forEach((m, i) => { m.position.y = y + 0.07 + 0.03 * Math.sin(S.t * 2.6 + i * 1.3); m.rotation.z = 0.12 * Math.sin(S.t * 2.1 + i); }); };
    for (let t = 0; t < 2.6; t += S.dt) { v -= 9 * S.dt * (up > -0.24 ? 1 : -0.4); up += v * S.dt; if (up < -0.24 && v < 0) { up += (-0.24 - up) * Math.min(1, S.dt * 9); v *= 1 - S.dt * 7; } S.me.want.look = null; put(); yield; }
    toast('That was the thin ice.', 3.2);
    for (let t = 0; t < 1.8; t += S.dt) { S.me.roll = 0.018 * Math.sin(S.t * 38); put(); yield; }                       // the shivers
    // Somebody comes sliding in on their stomach with a pan held out.
    S.cam([x + Math.sin(f + 0.5) * 4.0, y + 1.3, z + Math.cos(f + 0.5) * 4.0], [x, y + 0.3, z], { fov: 48, ease: 1.2 });
    const cook = S.cast(FOLK.cook), a = f - 0.95, q = new Kit(111); q.tub(0.19, 0.15, 0.05, 12, 0x24262a, 0, 0, 0); q.beam([0, 0.01, 0.17], [0, 0.03, 0.52], 0.035, 0.02, 0x24262a); q.lump(0.055, 0xfbf6ea, 0.03, 0.035, -0.02, [1.3, 0.2, 1.1], 0.01); q.lump(0.024, 0xf0b23a, 0.03, 0.045, -0.02, [1, 0.6, 1], 0); const pan = q.done('pan'); S.add(pan);      // still with an egg in it S.say('Second Breakfast', 'Hold on to the pan.', 3.4, [x, y + 1, z]);
    for (let t = 0; t < 2.6; t += S.dt) { const d = 1.55 + 7 * Math.max(0, 1 - t / 1.5) ** 2; Object.assign(cook.want, { x: x + Math.sin(a) * (d + 1.2), y: y + 0.17, z: z + Math.cos(a) * (d + 1.2), face: a + Math.PI, glide: true, hands: [[-0.03, 2.02, 0.16], [0.24, 1.9, 0.12]], look: null }); cook.pitch = 1.47; pan.position.set(x + Math.sin(a) * (d - 0.98), y + 0.24, z + Math.cos(a) * (d - 0.98)); pan.rotation.y = a; S.me.want.look = [cook.want.x, y + 0.4, cook.want.z]; S.me.roll = 0.018 * Math.sin(S.t * 38); up += (-0.24 - up) * Math.min(1, S.dt * 3); put(); S.me.want.look = [cook.want.x, y + 0.4, cook.want.z]; yield; }
    yield* S.out(0.7); S.drop(cook); S.remove(pan); S.me.roll = 0; S.remove(hole); floes.forEach(m => S.remove(m)); return yield* warm(S, 0, true);
  }

  return {
    group,
    offers(x, z, add) {
      if (W.held() || !group.visible) return;
      H.forEach((h, n) => { const [a, b] = local(h, 0, HD + 1); if (Math.hypot(x - a, z - b) < 3.4) add(`warm up in ${h.n}`, () => stage.play(S => warm(S, n)), { note: ['Something is frying', 'Somebody is typing', 'Nobody has been back yet'][n], direct: true }); });
    },
    frame(dt, p, dark, frozen, lying, free, t) {
      const near = Math.hypot(p.x - 120, p.z - 215); group.visible = frozen && near < 520;
      if (!group.visible) { strain = 0; return; } if (!built) build(); if (!stage.on()) for (const g of built.huts) g.visible = true;
      if (Math.abs(dark - night) > 0.03) { night = dark; for (const g of [...built.huts, built.ring]) g.userData.night(dark); }
      const deep = Math.round(lying * 10) / 10; if (deep !== snow) { snow = deep; for (const g of built.huts) g.userData.snow(deep); }
      const cast = near < 170; if (built.cast !== cast) { built.cast = cast; for (const g of [...built.huts, built.ring, ...built.skaters.map(s => s.me)]) g.traverse(q => { if (q.isMesh) q.castShadow = cast; }); }
      if (near < 160) for (const g of built.huts) g.userData.tick(t);
      // Round the rink they go, leaning in on the turns, one hand behind them. Nobody while the story holds the lake.
      for (const s of built.skaters) {
        const on = !W.held() && near < 220; s.me.visible = on; if (!on) continue;
        const R = W.RINK, px = Math.cos(s.a) * R.a * s.r, pz = Math.sin(s.a) * R.b * s.r, l = Math.hypot(Math.sin(s.a) * R.a, Math.cos(s.a) * R.b) * s.r; s.a += s.v * (0.86 + 0.14 * Math.sin(t * 2.1 + s.i)) * Math.min(dt, 0.1) / l;
        const [x, z] = built.ring.userData.at(px, pz), [x2, z2] = built.ring.userData.at(Math.cos(s.a + 0.02) * R.a * s.r, Math.sin(s.a + 0.02) * R.b * s.r), push = Math.sin(t * 2.1 + s.i), d = Math.hypot(x - p.x, z - p.z);
        live(s.me, dt, { x, y: built.ring.position.y + 0.04, z, face: Math.atan2(x2 - x, z2 - z), glide: true, squat: 0.1 + 0.05 * push, hands: s.i === 1 ? [[-0.08, 0.98, -0.2], [0.08, 0.98, -0.2]] : [[-0.42 - 0.08 * push, 1.05, 0.05 + 0.16 * push], [0.42 - 0.08 * push, 1.05, 0.05 - 0.16 * push]], look: d < 14 ? [p.x, p.y + 1.4, p.z] : null });
        s.me.rotation.x = 0.1; s.me.rotation.z = -0.13 * s.v / 2.7 + 0.05 * push; if (d < 6 && Math.random() < dt * 0.25) act(s.me, 'wave');
      }
      // The thin ice under you.
      const v = Math.hypot(bike.vx, bike.vz), thin = free && !W.held() && !stage.on() ? W.thinAt(p.x, p.z) : 0, was = strain; strain = W.strain(strain, thin, v, dt);
      if (thin > 0.05 && !told) { told = 1; toast('The ice goes dark here, and has started to talk.', 4); } if (!thin) told = 0;
      if (was <= 0.08 && strain > 0.08) sound.groan?.(0, 8);
      if (strain > 0.08 && (creak -= dt * (0.5 + strain * 2.5)) < 0) { creak = 0.7 + Math.random() * 0.6; sound.tone?.({ type: 'sine', freq: 340 + Math.random() * 260, to: 90, len: 0.32, vol: 0.12 + 0.12 * strain, wet: 0.5 }); sound.snap?.(); }
      if (strain > 0.02 || was > 0.02) built.thin.crack(p.x + Math.sin(bike.heading) * 0.4, p.z + Math.cos(bike.heading) * 0.4, strain);
      if (strain >= 1) { strain = 0; stage.play(dunk); }
    },
    scenes: { warm, dunk }, get built() { if (!built) build(); return built; }, strain: () => strain,
  };
}
