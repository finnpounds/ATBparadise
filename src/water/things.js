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
  const t = nameTag('DEE'); t.scale.setScalar(1.35); t.position.set(0.085, -0.24, 0.103); t.rotation.x = -0.14; g.add(t); return g;
}
export const radio = () => solid([[B(0.062, 0.15, 0.036), 0x26282a, 0, 0, 0], [C(0.006, 0.008, 0.13, 7), 0x17181a, 0.02, 0.135, 0], [C(0.011, 0.011, 0.022, 9), 0x3a3d40, -0.018, 0.085, 0], [B(0.046, 0.05, 0.004), 0x141516, 0, -0.03, 0.019], [B(0.03, 0.016, 0.004), 0xe2a13a, 0, 0.035, 0.019], [C(0.004, 0.004, 0.01, 6).rotateX(PI / 2), 0xd8352a, 0.022, 0.066, 0.018]]);
// The list, on its board. back: no words, only a board seen from a way off.
export function list() {
  const w = 0.215, h = 0.3, c = paper(w, h, { px: 860, bg: '#f1ecdc', ink: '#24355e', basic: true });
  const row = (n, words, y) => [[`${n}.`, 70, y, 50, { font: HAND }], [words, 140, y, 50, { font: HAND }]];
  c.draw([['ROAD CREW', 60, 90, 54, { font: TYPE, weight: 700, ink: '#20242a' }], ['WORK ORDER', 60, 146, 40, { font: TYPE, ink: '#20242a' }], ['HOLES TO FILL: 8', 60, 214, 40, { font: TYPE, ink: '#20242a' }],
    ...row(1, 'Spoke St, by the pine', 330), ...row(2, 'Spoke St, by the chair', 420), ...row(3, 'foot of the gondola', 510), ...row(4, 'you’ll see it', 600), ...row(5, 'you’ll hear it', 690), ...row(6, 'same as 2', 780), ...row(7, 'not yet', 870), ...row(8, 'last', 960),
    ['REQUESTED BY', 60, 1080, 34, { font: TYPE, ink: '#20242a' }], ['new hire', 372, 1084, 56, { font: HAND }]], x => { x.strokeStyle = '#20242a55'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 240); x.lineTo(800, 240); x.stroke(); });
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
