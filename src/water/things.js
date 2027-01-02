// The things of Standing Water: the crew's lean-to, the jacket, the list, shovel and gravel, a lawn chair, an umbrella. Low-poly, by hand; sizes in meters, guessed from real ones.
import * as THREE from 'three';
import { solid, B, C, sign, dice } from '../second/props.js';
import { paper } from '../owners/things.js';
import { nameTag } from '../study/things.js';

export { THREE };
const PI = Math.PI, TYPE = '"Courier New",Courier,monospace', HAND = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive', YELLOW = 0xf0c22a;

// Where the crew keeps its things: three walls and a roof, open at the front (+z), with nails in the back wall. nail: where each thing hangs.
export function shed() {
  const L = [], wall = [0x93a094, 0x8a978b, 0x9ba79b], r = dice(4);
  for (let i = 0; i < 13; i++) L.push([B(0.196, 2.25, 0.035), wall[i % 3], -1.2 + i * 0.2, 1.12, -0.62, 0, 0, (r() - 0.5) * 0.006]);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) L.push([B(0.035, 2.2 + i * 0.03, 0.196), wall[(i + 1) % 3], s * 1.3, 1.1 + i * 0.015, -0.5 + i * 0.2]);
  L.push([B(2.9, 0.05, 1.7), 0x4a4f4c, 0, 2.38, 0.02, -0.12], [B(2.6, 0.05, 1.2), 0x5b5148, 0, 0.02, 0], [B(2.5, 0.07, 0.05), 0x4b3b2c, 0, 1.72, -0.585], [B(1, 0.04, 0.26), 0x8a6b47, 0.72, 1.02, -0.47], ...[0.35, 1.1].map(x => [B(0.04, 0.2, 0.2), 0x4b3b2c, x, 0.9, -0.5]));
  L.push([B(2.56, 2.2, 0.01), 0x59625b, 0, 1.11, -0.645]);      // behind the boards, or the day shows through between them
  for (const x of [-0.75, -0.02, 0.6]) L.push([C(0.006, 0.006, 0.09, 6).rotateX(PI / 2), 0x2a2a2c, x, 1.72, -0.53]);
  for (let i = 0; i < 4; i++) L.push([C(0.03, 0.15, 0.42, 12), i % 2 ? 0xe8e4da : 0xe2662a, -1.0, 0.27 + i * 0.09, 0.2]);                 // cones, one in another
  for (let i = 0; i < 5; i++) L.push([C(0.17, 0.19, 0.2, 9).scale(1.35, 0.62, 0.85), 0xb9a888, 0.62 + (i % 3) * 0.24 + (i > 2 ? 0.12 : 0), 0.11 + (i > 2 ? 0.13 : 0), -0.24, 0, i]);   // sandbags
  L.push([C(0.045, 0.045, 0.12, 14), 0xe9e3d2, 1.0, 1.1, -0.45], [B(0.17, 0.1, 0.12), 0x33383c, 0.45, 1.09, -0.47]);                      // a mug, somebody's lunch
  const g = solid(L), s = sign('ROAD CREW', 1.15, 0.2, { fg: '#2a2c2c', bg: '#e9c43a', font: '700 {}px system-ui, sans-serif', lit: false }); s.position.set(0, 2.07, -0.59); g.add(s);
  return g;
}
// A yellow slicker on a nail, its collar at the origin. The tag is the one it has always had.
export function jacket() {
  const dark = 0xd2a51c, g = solid([[C(0.13, 0.2, 0.3, 12).scale(1, 1, 0.5), YELLOW, 0, -0.17, 0], [C(0.2, 0.26, 0.56, 12).scale(1, 1, 0.46), YELLOW, 0, -0.59, 0], [C(0.075, 0.09, 0.07, 10).scale(1, 1, 0.6), 0x4a3a2a, 0, 0.0, 0], [B(0.012, 0.78, 0.012), dark, 0, -0.46, 0.108, -0.05],
    ...[-1, 1].flatMap(s => [[C(0.05, 0.066, 0.62, 9), YELLOW, s * 0.225, -0.41, 0.01, 0, 0, s * 0.13], [C(0.068, 0.068, 0.03, 9), dark, s * 0.263, -0.7, 0.01, 0, 0, s * 0.13], [B(0.12, 0.13, 0.014), dark, s * 0.12, -0.68, 0.112, -0.03]])]);
  const t = nameTag('JOAN'); t.scale.setScalar(1.35); t.position.set(0.085, -0.24, 0.103); t.rotation.x = -0.14; g.add(t); return g;
}
export const radio = () => solid([[B(0.062, 0.15, 0.036), 0x26282a, 0, 0, 0], [C(0.006, 0.008, 0.13, 7), 0x17181a, 0.02, 0.135, 0], [C(0.011, 0.011, 0.022, 9), 0x3a3d40, -0.018, 0.085, 0], [B(0.046, 0.05, 0.004), 0x141516, 0, -0.03, 0.019], [B(0.03, 0.016, 0.004), 0xe2a13a, 0, 0.035, 0.019], [C(0.004, 0.004, 0.01, 6).rotateX(PI / 2), 0xd8352a, 0.022, 0.066, 0.018]]);
// The list, on its board. by: who has signed for it.
export function list(by = 'new hire', three = 'foot of the gondola') {      // three: where the third is (Story mode's is at the top of the hill)
  const w = 0.215, h = 0.3, c = paper(w, h, { px: 860, bg: '#f1ecdc', ink: '#24355e', basic: true });
  const row = (n, words, y) => [[`${n}.`, 70, y, 50, { font: HAND }], [words, 140, y, 50, { font: HAND }]];
  c.draw([['ROAD CREW', 60, 90, 54, { font: TYPE, weight: 700, ink: '#20242a' }], ['WORK ORDER', 60, 146, 40, { font: TYPE, ink: '#20242a' }], ['HOLES TO FILL: 8', 60, 214, 40, { font: TYPE, ink: '#20242a' }],
    ...row(1, 'Spoke St, by the pine', 330), ...row(2, 'Spoke St, by the chair', 420), ...row(3, three, 510), ...row(4, 'you’ll see it', 600), ...row(5, 'you’ll hear it', 690), ...row(6, 'same as 2', 780), ...row(7, 'not yet', 870), ...row(8, 'last', 960),
    ['REQUESTED BY', 60, 1080, 34, { font: TYPE, ink: '#20242a' }], [by, 372, 1084, 56, { font: HAND }]], x => { x.strokeStyle = '#20242a55'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 240); x.lineTo(800, 240); x.stroke(); });
  c.position.z = 0.006; const g = new THREE.Group(); g.add(solid([[B(w + 0.02, h + 0.03, 0.007), 0x7a5a38, 0, 0.004, 0], [B(0.09, 0.03, 0.012), 0xb9bcc0, 0, h / 2, 0.006]]), c); return g;
}
export function slip() {
  const c = paper(0.15, 0.105, { px: 760, bg: '#f3dfa0', ink: '#24355e', basic: true });
  c.draw([['WORK ORDER', 44, 78, 42, { font: TYPE, weight: 700, ink: '#20242a' }], ['HOLE', 44, 168, 32, { font: TYPE, ink: '#20242a' }], ['2', 190, 176, 66, { font: HAND }], ['Do not fill yet.', 44, 296, 76, { font: HAND }], ['REQUESTED BY', 44, 450, 32, { font: TYPE, ink: '#20242a' }], ['Bea', 350, 458, 72, { font: HAND }]]);
  c.material.side = THREE.DoubleSide; return c;
}
// Tools stand along their own y, the end that does the work at the origin.
export function shovel() {
  const g = solid([[C(0.017, 0.017, 1.0, 10), 0xb98a55, 0, 0.76, 0], [C(0.021, 0.024, 0.2, 10), 0x53585c, 0, 0.33, 0], [B(0.22, 0.27, 0.012), 0x6d7478, 0, 0.13, 0], ...[-1, 1].map(s => [B(0.012, 0.25, 0.035), 0x5c6266, s * 0.11, 0.14, 0.014]), [B(0.13, 0.028, 0.03), 0x2c2e30, 0, 1.31, 0], ...[-1, 1].map(s => [B(0.02, 0.09, 0.024), 0x2c2e30, s * 0.05, 1.265, 0])]);
  const load = g.load = solid([[new THREE.SphereGeometry(0.1, 9, 6).scale(1.05, 1.05, 0.55), 0x9b9488, 0, 0.13, 0.03]]); load.visible = false; g.add(load); return g;
}
export const tamper = () => solid([[B(0.25, 0.035, 0.25), 0x54595d, 0, 0.018, 0], [C(0.03, 0.045, 0.07, 10), 0x54595d, 0, 0.07, 0], [C(0.017, 0.017, 1.12, 10), 0xb98a55, 0, 0.64, 0]]);
// Loose stones: a heap (up > 0) or a flat patch, r across.
export function gravel(r, up = 0.3, seed = 2) {
  const d = dice(seed), L = [[up ? new THREE.ConeGeometry(r, up, 14) : C(r * 0.97, r, 0.02, 20), 0x8b857a, 0, up / 2, 0]], shades = [0x9b9488, 0x7d776d, 0xa9a296, 0x6f6a62];
  for (let i = 0; i < 90; i++) { const a = d() * PI * 2, q = Math.sqrt(d()) * r, s = 0.022 + d() * 0.026; L.push([new THREE.IcosahedronGeometry(s, 0), shades[i % 4], Math.cos(a) * q, up * (1 - q / r) + s * 0.25 + (up ? 0 : 0.008), Math.sin(a) * q, d() * 3, d() * 3]); }
  return solid(L);
}
// You sit facing +z. web: what it is strung with.
export function lawnChair(web = 0x2f7f86, other = 0xf0ead8) {
  const L = [], al = 0xc9cdd0, bar = (w, h, d, ...at) => L.push([B(w, h, d), al, ...at]);
  for (const s of [-1, 1]) { bar(0.022, 0.6, 0.022, s * 0.28, 0.3, 0.2, 0.18); bar(0.022, 0.6, 0.022, s * 0.28, 0.3, -0.14, -0.3); bar(0.022, 0.022, 0.5, s * 0.255, 0.4, 0.02); bar(0.022, 0.56, 0.022, s * 0.255, 0.67, -0.29, -0.24); L.push([B(0.045, 0.02, 0.44), 0xb98a55, s * 0.28, 0.61, 0.0]); }
  for (let i = 0; i < 5; i++) L.push([B(0.082, 0.006, 0.47), i % 2 ? other : web, -0.2 + i * 0.1, 0.402, 0.01], [B(0.082, 0.5, 0.006), i % 2 ? other : web, -0.2 + i * 0.1, 0.67, -0.285, -0.24]);
  for (let i = 0; i < 4; i++) L.push([B(0.5, 0.007, 0.07), i % 2 ? web : other, 0, 0.405, -0.15 + i * 0.11], [B(0.5, 0.07, 0.007), i % 2 ? web : other, 0, 0.5 + i * 0.11, -0.247 - i * 0.027, -0.24]);
  return solid(L);
}
// Its handle's end at the origin.
export const umbrella = (color = 0x27303c) => solid([[C(0.008, 0.008, 1.0, 6), 0x3a3028, 0, 0.45, 0], [new THREE.ConeGeometry(0.74, 0.25, 10, 1, true), color, 0, 0.95, 0], [new THREE.ConeGeometry(0.73, 0.24, 10, 1, true).scale(-1, 1, 1), 0x1b222b, 0, 0.945, 0], [C(0.006, 0.01, 0.07, 6), 0x3a3028, 0, 1.11, 0]]);
export const headlamp = () => solid([[C(0.112, 0.112, 0.024, 18, 1).scale(1, 1, 1.12), 0x2a2c30, 0, 0, 0], [B(0.055, 0.042, 0.035), 0x3a3d42, 0, 0, 0.13], [C(0.015, 0.015, 0.008, 12).rotateX(PI / 2), 0xfff3cf, 0, 0, 0.15]]);
// Any other work order: the lines on it, and who asked.
export function order(rows, by = 'new hire', { hole = '' } = {}) {
  const c = paper(0.15, 0.105, { px: 760, bg: '#f3dfa0', ink: '#24355e', basic: true });
  c.draw([['WORK ORDER', 44, 78, 42, { font: TYPE, weight: 700, ink: '#20242a' }], ['HOLE', 44, 160, 32, { font: TYPE, ink: '#20242a' }], [hole, 190, 168, 60, { font: HAND }], ...rows.map((w, i) => [w, 44, 262 + i * 76, 62, { font: HAND }]), ['REQUESTED BY', 44, 480, 32, { font: TYPE, ink: '#20242a' }], [by, 350, 488, 60, { font: HAND }]]);
  c.material.side = THREE.DoubleSide; return c;
}
// A tin bucket, standing at the origin. fill(k): how much water is in it; its handle up.
export function bucket(color = 0x9fb0b6) {
  const g = new THREE.Group(); g.add(solid([[new THREE.CylinderGeometry(0.15, 0.115, 0.27, 16, 1, true), color, 0, 0.135, 0], [new THREE.CylinderGeometry(0.143, 0.108, 0.265, 16, 1, true).scale(-1, 1, 1), 0x6f7d83, 0, 0.137, 0], [C(0.115, 0.115, 0.01, 16), 0x6f7d83, 0, 0.006, 0], [new THREE.TorusGeometry(0.15, 0.006, 5, 20).rotateX(PI / 2), 0xc3cdd1, 0, 0.27, 0], [new THREE.TorusGeometry(0.15, 0.005, 5, 14, PI), 0x4c5559, 0, 0.27, 0], [C(0.013, 0.013, 0.09, 8).rotateZ(PI / 2), 0xb98a55, 0, 0.42, 0]]));
  const w = new THREE.Mesh(new THREE.CircleGeometry(1, 18).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x8fb0c4 })); g.add(w); g.water = w; g.fill = k => { w.visible = k > 0.02; w.position.y = 0.02 + 0.225 * k; w.scale.setScalar(0.11 + 0.034 * k); }; g.fill(0); return g;
}
// Where somebody has dug: bare earth, r across, a low lip of what came out.
export function pit(a, b = a, seed = 3) {
  const d = dice(seed), L = [], root = new THREE.Group(); root.floor = solid([[C(1, 1, 0.012, 22).scale(a, 1, b), 0x3a2c20, 0, 0.004, 0]]); root.add(root.floor); for (let i = 0; i < 46; i++) { const t = i / 46 * PI * 2 + d() * 0.2, r = 1.0 + d() * 0.16, s = 0.03 + d() * 0.05; L.push([new THREE.IcosahedronGeometry(s, 0), [0x54402d, 0x43321f, 0x6a5a48][i % 3], Math.cos(t) * a * r, 0.005, Math.sin(t) * b * r, d() * 3, d() * 3]); } root.add(solid(L)); return root;
}
// What has grown round a hole that has been there half a year: tufts, and a few small flowers. a, b: the hole's; on: laid on the land by the scene.
export function verge(a, b, { n = 60, seed = 5, color = [0x5f8a3a, 0x6f9c42, 0x4f7a34], flower = 0xf0c93a, gap = 0.1 } = {}) {
  const d = dice(seed), L = []; for (let i = 0; i < n; i++) { const t = d() * PI * 2, r = 1.04 + gap + d() * 0.34, x = Math.cos(t) * a * r, z = Math.sin(t) * b * r, h = 0.09 + d() * 0.16; for (let q = 0; q < 3; q++) L.push([new THREE.ConeGeometry(0.012 + d() * 0.008, h * (0.7 + d() * 0.5), 3), color[(i + q) % 3], x + (d() - 0.5) * 0.07, h * 0.42, z + (d() - 0.5) * 0.07, (d() - 0.5) * 0.6, d() * 3, (d() - 0.5) * 0.6]); if (flower && i % 7 === 0) L.push([C(0.003, 0.003, h, 4), 0x5f8a3a, x, h / 2, z], [new THREE.IcosahedronGeometry(0.02, 0), flower, x, h + 0.01, z]); } return solid(L);
}
export const bowl = (color = 0x3f6f8a) => { const g = solid([[new THREE.CylinderGeometry(0.085, 0.045, 0.06, 16, 1, true), color, 0, 0.032, 0], [new THREE.CylinderGeometry(0.081, 0.042, 0.056, 16, 1, true).scale(-1, 1, 1), 0xf2ead6, 0, 0.034, 0], [C(0.045, 0.045, 0.006, 14), color, 0, 0.003, 0], [C(0.075, 0.075, 0.004, 16), 0xb5622e, 0, 0.046, 0]]); return g; };
export const crate = () => solid([[B(0.5, 0.03, 0.36), 0x9a7448, 0, 0.36, 0], ...[-1, 1].flatMap(s => [[B(0.5, 0.09, 0.02), 0x8a6640, 0, 0.29, s * 0.17], [B(0.5, 0.09, 0.02), 0x8a6640, 0, 0.12, s * 0.17], [B(0.02, 0.09, 0.32), 0x7d5b38, s * 0.24, 0.29, 0], [B(0.02, 0.09, 0.32), 0x7d5b38, s * 0.24, 0.12, 0]]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [B(0.035, 0.35, 0.035), 0x7d5b38, x * 0.225, 0.175, z * 0.155])]);
export const pot = () => solid([[C(0.14, 0.13, 0.15, 18), 0xb8372b, 0, 0.075, 0], [C(0.145, 0.145, 0.014, 18), 0xd0473a, 0, 0.155, 0], [C(0.018, 0.022, 0.03, 8), 0x26262a, 0, 0.175, 0], ...[-1, 1].map(s => [B(0.05, 0.018, 0.07), 0xb8372b, s * 0.155, 0.12, 0])]);
export const jar = (color = 0xb5622e) => solid([[C(0.05, 0.05, 0.13, 14), color, 0, 0.065, 0], [C(0.046, 0.05, 0.015, 14), 0xdfe6e4, 0, 0.137, 0], [C(0.043, 0.043, 0.022, 14), 0xb9bdc0, 0, 0.155, 0]]);
export const stone = () => solid([[new THREE.IcosahedronGeometry(0.042, 1).scale(1, 0.3, 0.85), 0x6f7a80, 0, 0, 0]]);
// The water opened where something touched it: a round of the other side's sky and leaves, which closes again.
export function opened(r = 0.8, { sky = ['#9cc8e6', '#cfe6ee'], leaf = ['#7fae45', '#5f9438', '#a4c65a'] } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = dice(7), q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, sky[0]); q.addColorStop(1, sky[1]); x.fillStyle = q; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 46; i++) { const a = d() * PI * 2, e = 34 + d() * 32; x.fillStyle = leaf[i % leaf.length]; x.beginPath(); x.arc(64 + Math.cos(a) * e, 64 + Math.sin(a) * e, 6 + d() * 9, 0, 7); x.fill(); }
  const g = x.createRadialGradient(64, 64, 44, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.CircleGeometry(r, 26).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));   // no fog: the land's other colors are put on with it (sky.js wlOther)
}
// ---- What is in the way, on one side of the year or the other. Each lies across x, 5 to 6 m of it. ----
export function trunk(len = 7.5) {
  const L = [[C(0.2, 0.3, len, 11).rotateZ(PI / 2), 0x5d4633, 0, 0.3, 0], [C(0.17, 0.17, 0.03, 11).rotateZ(PI / 2), 0xc9a26b, -len / 2 - 0.01, 0.3, 0]], d = dice(12); for (let i = 0; i < 9; i++) { const x = 0.6 + i * 0.34, a = d() * PI * 2; L.push([C(0.02, 0.055, 1.1 + d(), 6), 0x5d4633, x, 0.55 + 0.3 * Math.sin(a), 0.5 * Math.cos(a), Math.cos(a) * 1.1, 0, -0.7]); } for (let i = 0; i < 16; i++) L.push([new THREE.IcosahedronGeometry(0.3 + d() * 0.4, 0), [0x5c8a3a, 0x6c9a44, 0x4c7a32][i % 3], 1.2 + d() * 2.8, 0.45 + d() * 0.9, (d() - 0.5) * 1.8, d() * 3, d() * 3]); return solid(L);
}
export function bales() { const L = []; for (const [x, y, r] of [[-1.9, 0, 0.1], [-0.6, 0, -0.06], [0.75, 0, 0.12], [2.0, 0, -0.1], [-1.2, 1, 0.05], [0.1, 1, -0.12], [1.35, 1, 0.08]]) L.push([C(0.6, 0.6, 1.15, 16).rotateZ(PI / 2), 0xd3b45c, x, 0.6 + y * 1.02, 0.1 * y, 0, r, 0], [C(0.42, 0.42, 1.17, 16).rotateZ(PI / 2), 0xb99843, x, 0.6 + y * 1.02, 0.1 * y, 0, r, 0]); return solid(L); }
export const snowHat = c => [[C(0.13, 0.14, 0.17, 12), c, 0, 1.58, 0], [C(0.22, 0.22, 0.018, 14), c, 0, 1.5, 0]];
export function snowman(k = 1, seed = 1, bare = false) {      // bare: the wind has had its hat
  const d = dice(seed), W = 0xf3f7fc, L = [[new THREE.IcosahedronGeometry(0.42, 2), W, 0, 0.36, 0], [new THREE.IcosahedronGeometry(0.3, 2), W, 0, 0.92, 0], [new THREE.IcosahedronGeometry(0.21, 2), W, 0, 1.33, 0], [new THREE.ConeGeometry(0.03, 0.2, 7).rotateX(PI / 2), 0xe07a2a, 0, 1.33, 0.28], ...[-1, 1].map(s => [new THREE.IcosahedronGeometry(0.024, 0), 0x1c1c20, s * 0.075, 1.4, 0.19]), ...[0, 1, 2].map(i => [new THREE.IcosahedronGeometry(0.024, 0), 0x1c1c20, 0, 0.8 + i * 0.11, 0.28 + 0.01 * i]), ...[-1, 1].map(s => [C(0.009, 0.014, 0.66, 5), 0x5a4330, s * 0.5, 1.06 + d() * 0.12, 0, 0, 0, -s * (0.9 + d() * 0.5)])];
  const hat = [[0x26262a], [0xb8372b], [0x3f6f8a], [0xe9c43a], [0x4f7a5a]][seed % 5][0]; L.push(...bare ? [] : snowHat(hat), [C(0.2, 0.22, 0.07, 12), [0xb8372b, 0x3f6f8a, 0xe9c43a][seed % 3], 0, 1.14, 0]); const g = solid(L); g.scale.setScalar(k); return g;
}
export function drift(w = 6.4, deep = 3.4, seed = 6) {
  const d = dice(seed), g = new THREE.PlaneGeometry(w, deep, 16, 8).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getZ(i) / (deep / 2), e = Math.max(0, 1 - u ** 4) * Math.max(0, 1 - v * v); p.setY(i, -0.12 + 1.15 * e * (0.75 + 0.25 * Math.sin(u * 5 + seed)) + 0.05 * d() * e); p.setZ(i, p.getZ(i) + 0.25 * Math.sin(u * 3 + seed)); }
  const q = g.toNonIndexed(); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: 0xeef3fb, flatShading: true })); m.castShadow = m.receiveShadow = true; return m;
}
export function closed(words = 'ROAD CLOSED') {
  const L = []; for (const x of [-1.5, 1.5]) { for (const s of [-1, 1]) for (const z of [-1, 1]) L.push([B(0.06, 1.15, 0.06), 0xd8d2c2, x + s * 1.1, 0.55, z * 0.2, -z * 0.18]); for (const y of [0.55, 0.98]) for (let i = 0; i < 9; i++) L.push([B(0.27, 0.2, 0.04), i % 2 ? 0xf2efe6 : 0xe2662a, x - 1.08 + i * 0.27, y, 0]); for (const s of [-1, 1]) L.push([C(0.06, 0.06, 0.07, 12), 0xe8a22c, x + s * 1.05, 1.16, 0]); } L.push([C(0.16, 0.16, 0.32, 9).scale(1.4, 1, 1), 0xb9a888, 0, 0.12, 0.3]);
  const g = solid(L), s = sign(words, 1.7, 0.42, { fg: '#1d1e1f', bg: '#f0a02c', font: '800 {}px system-ui, sans-serif', lit: false }); s.position.set(0, 1.42, 0.05); g.add(s); return g;
}
export const popsicle = (c = 0xd9405a) => solid([[C(0.026, 0.026, 0.085, 10).scale(1, 1, 0.55), c, 0, 0.075, 0], [new THREE.SphereGeometry(0.026, 10, 6).scale(1, 1, 0.55), c, 0, 0.117, 0], [B(0.011, 0.08, 0.004), 0xd9b27a, 0, 0.0, 0]]);
export const snowball = () => solid([[new THREE.IcosahedronGeometry(0.06, 1), 0xf6f9fd, 0, 0, 0]]);
// A yellow work glove, fingers up, its cuff at the origin: Wren's. s: which hand it is for, 1 or -1.
export const workGlove = (c = 0xe3b52e, s = 1) => solid([[new THREE.SphereGeometry(0.05, 12, 9).scale(0.9, 0.95, 0.42), c, 0, 0.068, 0], [C(0.034, 0.038, 0.05, 12).scale(1.05, 1, 0.62), c, 0, 0.026, 0], [C(0.044, 0.047, 0.036, 12).scale(1, 1, 0.66), 0xf0e2b8, 0, -0.006, 0], [C(0.0475, 0.0485, 0.01, 12).scale(1, 1, 0.66), 0xb8892a, 0, -0.008, 0],
  ...[[-0.033, 0.036, 0.16], [-0.0115, 0.048, 0.05], [0.0115, 0.046, -0.05], [0.033, 0.034, -0.17]].flatMap(([x, l, r]) => [[new THREE.CapsuleGeometry(0.0118, l, 3, 8), c, s * x, 0.118 + l * 0.35, 0.002, 0.1, 0, s * r]]), [new THREE.CapsuleGeometry(0.0135, 0.038, 3, 8), c, -s * 0.053, 0.072, 0.006, 0, 0, s * 0.75]]);
export const mitten = (c = 0x3f6f8a) => solid([[new THREE.SphereGeometry(0.055, 12, 9).scale(0.85, 1.15, 0.5), c, 0, 0.09, 0], [C(0.036, 0.04, 0.06, 12).scale(1, 1, 0.7), c, 0, 0.02, 0], [C(0.041, 0.041, 0.02, 12).scale(1, 1, 0.7), 0xf0ead8, 0, -0.005, 0], [new THREE.SphereGeometry(0.02, 8, 6).scale(0.8, 1.7, 0.8), c, 0.05, 0.075, 0, 0, 0, -0.6]]);
export const duck = () => solid([[new THREE.SphereGeometry(0.13, 12, 8).scale(0.8, 0.62, 1.35), 0x8a7a68, 0, 0.05, 0], [new THREE.ConeGeometry(0.06, 0.12, 6).rotateX(-1.1), 0x6b5d4e, 0, 0.1, -0.18], [C(0.034, 0.05, 0.12, 9), 0x2f6a4a, 0, 0.15, 0.12, 0.2], [new THREE.SphereGeometry(0.055, 10, 8), 0x2f6a4a, 0, 0.23, 0.15], [C(0.041, 0.041, 0.012, 10), 0xf0ead8, 0, 0.125, 0.115, 0.2], [B(0.035, 0.014, 0.07), 0xe0a52e, 0, 0.222, 0.215]]);
// ---- Chapter five: a hot lake, and the same lake in January with the hot one under it. ----
// A swimming raft on four barrels, its deck 0.32 m up.
export const raft = (w = 3.2, l = 2.6) => solid([...[-1, 1].map(s => [C(0.24, 0.24, l - 0.3, 14).rotateX(PI / 2), 0x3f6f8a, s * (w / 2 - 0.45), 0.06, 0]), ...Array.from({ length: 11 }, (_, i) => [B(w, 0.045, l / 11 - 0.025), [0xb89468, 0xa9855b, 0xc2a075][i % 3], 0, 0.3, -l / 2 + (i + 0.5) * l / 11]), ...[-1, 1].flatMap(s => [[C(0.018, 0.018, 0.95, 8), 0xd7dadc, w / 2 + 0.02, 0.35, s * 0.2], [C(0.018, 0.018, 0.42, 8).rotateZ(PI / 2), 0xd7dadc, w / 2 - 0.18, 0.82, s * 0.2]]), ...[0, 1, 2].map(i => [C(0.014, 0.014, 0.4, 8).rotateX(PI / 2), 0xd7dadc, w / 2 + 0.02, 0.05 + i * 0.22, 0])]);
export const towel = (a = 0xd9543a, c = 0xf4ecd8) => solid(Array.from({ length: 8 }, (_, i) => [B(0.8, 0.012, 0.21), i % 2 ? c : a, 0, 0.012 + 0.004 * (i % 3), -0.74 + i * 0.21]));
export const parasol = (a = 0xe9b03a, c = 0xf6efe0) => solid([[C(0.02, 0.02, 2.1, 8), 0xe8e2d4, 0, 1.0, 0], ...Array.from({ length: 10 }, (_, i) => [new THREE.ConeGeometry(1.15, 0.42, 3, 1, true, i / 10 * PI * 2, PI / 5), i % 2 ? a : c, 0, 1.98, 0]), ...Array.from({ length: 10 }, (_, i) => [new THREE.ConeGeometry(1.14, 0.41, 3, 1, true, i / 10 * PI * 2, PI / 5).scale(-1, 1, 1), 0xc99a3a, 0, 1.97, 0])]);
// A road cone with a lamp on it, snow on its shoulders. The lamp is `lamp`.
export function cone(snow = 0) { const g = solid([[B(0.36, 0.03, 0.36), 0x2c2e30, 0, 0.015, 0], [C(0.035, 0.13, 0.62, 14), 0xe2662a, 0, 0.34, 0], [C(0.072, 0.092, 0.13, 14), 0xf4efe2, 0, 0.38, 0], ...(snow ? [[new THREE.IcosahedronGeometry(0.2, 1).scale(1.1, 0.35, 1.1), 0xf3f7fc, 0, 0.05, 0], [new THREE.IcosahedronGeometry(0.05, 1).scale(1, 0.6, 1), 0xf3f7fc, 0.02, 0.56, 0]] : [])]); g.lamp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), new THREE.MeshBasicMaterial({ color: 0xffb23a, fog: false })); g.lamp.position.y = 0.71; g.add(g.lamp); return g; }
// The lake, frozen, with a July afternoon under it: the ground of it is dark, and the light comes up through wherever the wind has swept it clear, brightest near the way through. Swimmers go by below,
// seen from under their feet. p: the lake's edge, x and z in turn; y: the ice; hole: where the way through is. S.t, S.glow (0 to 1), S.swim (six of x, z, heading, kick) are the scene's to change.
export function ice(p, y, hole) {
  const s = new THREE.Shape(); for (let i = 0; i < p.length; i += 2) i ? s.lineTo(p[i], -p[i + 1]) : s.moveTo(p[i], -p[i + 1]); const geo = new THREE.ShapeGeometry(s).rotateX(-PI / 2); geo.computeVertexNormals();
  const u = { t: { value: 0 }, glow: { value: 0 }, dark: { value: new THREE.Vector4(0.03, 0.045, 0.085, 0.012) }, hole: { value: new THREE.Vector2(hole.x, hole.z) }, swim: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 9999, 0, 0)) } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'varying vec3 w; void main() { vec4 q = modelMatrix * vec4( position, 1.0 ); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 w; uniform float t, glow; uniform vec2 hole; uniform vec4 dark, swim[ 6 ];
      float h2( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1137 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
      float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      float cap( vec2 p, vec2 a, vec2 b ) { vec2 q = p - a, e = b - a; return length( q - e * clamp( dot( q, e ) / dot( e, e ), 0.0, 1.0 ) ); }
      float body( vec4 s ) {   // somebody swimming, from below: arms round, legs kicking
        vec2 d = w.xz - s.xy; if ( dot( d, d ) > 9.0 ) return 1.0; float c = cos( s.z ), n = sin( s.z ); vec2 p = vec2( d.x * c - d.y * n, d.x * n + d.y * c ) / 1.35; float k = sin( s.w ), o = 0.5 + 0.5 * k;
        float r = min( cap( p, vec2( 0.0, -0.22 ), vec2( 0.0, 0.26 ) ) - 0.17, length( p - vec2( 0.0, 0.58 ) ) - 0.14 );
        for ( float i = -1.0; i < 2.0; i += 2.0 ) { vec2 q = vec2( p.x * i, p.y ); r = min( r, cap( q, vec2( 0.17, 0.27 ), vec2( 0.5 + 0.12 * o, 0.45 - 0.5 * o ) ) - 0.05 ); r = min( r, cap( q, vec2( 0.5 + 0.12 * o, 0.45 - 0.5 * o ), vec2( 0.42 - 0.2 * o, 0.95 - 0.95 * o ) ) - 0.045 ); r = min( r, cap( q, vec2( 0.09, -0.24 ), vec2( 0.12 + 0.2 * o, -0.66 ) ) - 0.08 ); r = min( r, cap( q, vec2( 0.12 + 0.2 * o, -0.66 ), vec2( 0.1 + 0.32 * o, -1.1 + 0.12 * o ) ) - 0.06 ); }
        return smoothstep( -0.02, 0.1, r ); }
      void main() { vec2 p = w.xz; float far = distance( cameraPosition, w ), near = distance( p, hole );
        vec2 q = p * 0.55 + vec2( n2( p * 0.3 + t * 0.12 ), n2( p * 0.3 - t * 0.1 + 7.0 ) ) * 1.6; float a = 1.0 - abs( n2( q + t * 0.16 ) * 2.0 - 1.0 ), b = 1.0 - abs( n2( q * 1.7 - t * 0.13 + 3.0 ) * 2.0 - 1.0 ), web = pow( a, 6.0 ) * 0.7 + pow( b, 7.0 ) * 0.5;   // the sun on a moving surface, from the wrong side
        float big = 0.45 + 0.55 * n2( p * 0.05 + 4.0 ), come = exp( -near / 34.0 ); vec3 day = mix( vec3( 0.015, 0.16, 0.2 ), vec3( 0.06, 0.42, 0.4 ), big ) + vec3( 0.32, 0.6, 0.42 ) * web; day = mix( day, day * 1.3 + vec3( 0.75, 0.5, 0.16 ), come );
        for ( int i = 0; i < 6; i ++ ) day *= mix( 0.16, 1.0, body( swim[ i ] ) );
        float rl = abs( n2( p * 0.11 + 9.0 ) - 0.5 ), rk = abs( n2( p * 0.37 + n2( p ) * 0.3 ) - 0.5 ), crack = max( smoothstep( 0.006, 0.0, rl ), 0.6 * smoothstep( 0.012, 0.0, rk ) ); day += vec3( 0.35, 0.55, 0.55 ) * crack * ( 0.4 + come );
        float lie = n2( p * vec2( 0.09, 0.045 ) + 2.0 ) + 0.28 * n2( p * vec2( 0.5, 0.3 ) ), snow = smoothstep( 0.72, 0.9, lie ) * smoothstep( 4.0, 16.0, near );   // drifted in long tongues, the wind's way
        vec3 col = mix( day * glow, vec3( 0.13, 0.17, 0.25 ) + day * glow * 0.16, snow ); col = mix( col, dark.rgb * 1.0 + vec3( 0.02, 0.07, 0.07 ) * glow, 1.0 - exp( -far * dark.w ) );
        gl_FragColor = vec4( col, 1.0 ); #include <colorspace_fragment>
      }`.replace(' #include', '\n#include') }));
  m.position.y = y; m.frustumCulled = false; m.t = u.t; m.glow = u.glow; m.swim = u.swim.value; m.dark = u.dark.value; return m;
}
// ---- Chapter six: a dry street, and a porch three times over. ----
// A watering can, standing at the origin, its spout toward +z. pour: where the water leaves it.
export function can(color = 0x5f8a6a) { const g = solid([[C(0.1, 0.12, 0.22, 16), color, 0, 0.11, 0], [C(0.085, 0.1, 0.012, 16), 0x2c3b30, 0, 0.222, -0.0], [C(0.014, 0.024, 0.34, 8), color, 0, 0.2, 0.2, 0.95], [C(0.045, 0.018, 0.05, 12), color, 0, 0.31, 0.35, 0.95], [new THREE.TorusGeometry(0.09, 0.009, 6, 16, PI), color, 0, 0.22, -0.01, 0, PI / 2], [new THREE.TorusGeometry(0.08, 0.009, 6, 16, PI), color, 0, 0.12, -0.11, 0, PI / 2, PI / 2]]); g.pour = new THREE.Vector3(0, 0.32, 0.38); return g; }
export function kettle() { const g = solid([[new THREE.SphereGeometry(0.12, 16, 10).scale(1, 0.78, 1), 0x3a6a9a, 0, 0.095, 0], [C(0.05, 0.06, 0.015, 14), 0x2a4f76, 0, 0.187, 0], [C(0.012, 0.012, 0.02, 8), 0x1c1c20, 0, 0.2, 0], [C(0.011, 0.024, 0.15, 8), 0x3a6a9a, 0, 0.13, 0.14, 0.8], [new THREE.TorusGeometry(0.095, 0.009, 6, 16, PI), 0x1c1c20, 0, 0.17, 0, 0, PI / 2]]); g.pour = new THREE.Vector3(0, 0.185, 0.2); return g; }
// What people bring round: a dish with a cloth or foil on it.
export const dish = (c = 0xd9d3c4, lid = 0xc9cdd2) => solid([[C(0.16, 0.13, 0.08, 18).scale(1.25, 1, 0.9), c, 0, 0.04, 0], [C(0.168, 0.165, 0.014, 18).scale(1.25, 1, 0.9), lid, 0, 0.086, 0], [new THREE.IcosahedronGeometry(0.12, 1).scale(1.3, 0.16, 0.95), lid, 0, 0.092, 0]]);
export const pod = () => solid([[new THREE.SphereGeometry(0.05, 10, 6).scale(0.24, 0.2, 1), 0x6fa043, 0, 0, 0], [C(0.002, 0.003, 0.02, 5).rotateX(PI / 2), 0x7d8f3a, 0, 0, 0.055]]);
export const peas = n => solid(Array.from({ length: n }, (_, i) => [new THREE.IcosahedronGeometry(0.0085, 1), i % 3 ? 0x7dbb48 : 0x93cf58, 0.052 * Math.sqrt((i * 0.618) % 1) * Math.cos(i * 2.4), 0.012 + 0.014 * (i / n), 0.052 * Math.sqrt((i * 0.618) % 1) * Math.sin(i * 2.4)]));
// A hole with nothing in it: mud, cracked as it dried. Laid on the land by the scene; a, b as the hole's.
export function cracked(a, b, seed = 4) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = dice(seed); x.fillStyle = '#a58a68'; x.fillRect(0, 0, 256, 256); const P = Array.from({ length: 34 }, () => [d() * 256, d() * 256]);
  const im = x.getImageData(0, 0, 256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { let m = 1e9, n = 1e9, w = 0; P.forEach(([u, v], q) => { const e = Math.hypot(i - u, j - v); if (e < m) { n = m; m = e; w = q; } else if (e < n) n = e; }); const k = n - m < 3.2 ? 0.45 : 0.9 + 0.06 * (w % 4), o = (j * 256 + i) * 4; im.data[o] *= k; im.data[o + 1] *= k; im.data[o + 2] *= k; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(1, 26).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.scale.set(a, 1, b); m.receiveShadow = true; return m;
}
// ---- Chapter seven: a trailer of gravel, and light coming up between the stones. ----
// The trailer's axle is at the origin, its hitch 1.25 m ahead (+z).
export function trailer() { const g = solid([[B(0.62, 0.04, 0.82), 0x8a6b47, 0, 0.34, 0], ...[-1, 1].map(s => [B(0.03, 0.2, 0.82), 0xa07b50, s * 0.31, 0.44, 0]), ...[-1, 1].map(s => [B(0.62, 0.2, 0.03), 0x94714a, 0, 0.44, s * 0.41]), ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(0.235, 0.022, 7, 26).rotateY(PI / 2), 0x24262a, s * 0.4, 0.257, 0], [C(0.03, 0.03, 0.07, 10).rotateZ(PI / 2), 0xb9bdc0, s * 0.39, 0.257, 0], ...[0, 1, 2, 3].map(i => [B(0.006, 0.45, 0.006), 0xb9bdc0, s * 0.4, 0.257, 0, i * PI / 4])]), [B(0.035, 0.035, 0.95), 0x4a4f52, 0, 0.36, 0.85, -0.12], [new THREE.SphereGeometry(1, 14, 8).scale(0.3, 0.17, 0.39), 0x8b857a, 0, 0.45, 0]]), h = gravel(0.32, 0.14, 7); h.scale.z = 1.2; h.position.y = 0.52; g.add(h); return g; }
// What gets out between the stones of a hole that is full: on the land over the gravel, a and b as the hole's. k(v): how bright.
export function leak(a, b, color = [255, 226, 160], seed = 6) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = dice(seed), P = Array.from({ length: 120 }, () => [d() * 256, d() * 256]), im = x.createImageData(256, 256);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { let m = 1e9, n = 1e9; for (const [u, v] of P) { const e = Math.hypot(i - u, j - v); if (e < m) { n = m; m = e; } else if (e < n) n = e; } const o = (j * 256 + i) * 4, edge = Math.max(0, 1 - Math.hypot(i - 128, j - 128) / 126), k = Math.max(0, 1 - (n - m) / 4.2) ** 1.5 * Math.min(1, edge * 3); im.data[o] = color[0]; im.data[o + 1] = color[1]; im.data[o + 2] = color[2]; im.data[o + 3] = 255 * k; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.scale.set(a, 1, b); g.add(m); g.k = v => { m.material.opacity = v; m.visible = v > 0.01; }; return g;
}
export const chairFlat = (web = 0x2f7f86, other = 0xf0ead8) => solid([...[-1, 1].map(s => [B(0.022, 0.95, 0.03), 0xc9cdd0, s * 0.27, 0.48, 0]), ...[-1, 1].map(s => [B(0.045, 0.44, 0.02), 0xb98a55, s * 0.27, 0.6, 0.035]), ...Array.from({ length: 5 }, (_, i) => [B(0.082, 0.85, 0.02), i % 2 ? other : web, -0.2 + i * 0.1, 0.48, 0]), ...Array.from({ length: 6 }, (_, i) => [B(0.5, 0.06, 0.024), i % 2 ? web : other, 0, 0.14 + i * 0.13, 0])]);
export const bucketHat = (c = 0xb9a878) => solid([[C(0.1, 0.118, 0.1, 18), c, 0, 0.06, 0], [C(0.1, 0.1, 0.008, 18), c, 0, 0.112, 0], [new THREE.CylinderGeometry(0.118, 0.18, 0.055, 18, 1, true), c, 0, -0.012, 0], [new THREE.CylinderGeometry(0.117, 0.179, 0.055, 18, 1, true).scale(-1, 1, 1), 0x8f805a, 0, -0.012, 0], [B(0.012, 0.03, 0.006), 0xc8402f, 0.05, 0.04, 0.108], [B(0.01, 0.024, 0.006), 0x3f6f8a, 0.075, 0.045, 0.094]]);
