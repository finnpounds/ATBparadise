// The small things of Seven Owners: what they carry, hand over and leave lying about. Low-poly, all by hand; sizes in meters, guessed from the real ones.
import * as THREE from 'three';
import { solid, B, C } from '../second/props.js';

const lam = (color, more) => new THREE.MeshLambertMaterial({ color, ...more }), PI = Math.PI;
export const jam = (color = 0xb3202c) => solid([[C(0.036, 0.036, 0.075, 14), color, 0, 0.0385, 0], [C(0.038, 0.038, 0.016, 14), 0xc9a24a, 0, 0.084, 0], [C(0.0365, 0.0365, 0.032, 14), 0xf6efdc, 0, 0.038, 0]]);
export const bills = n => solid(Array.from({ length: n }, (_, i) => [B(0.066, 0.0022, 0.156), i % 2 ? 0x8fa587 : 0x9db094, 0.004 * Math.sin(i * 2.1), 0.0011 + i * 0.0024, 0.005 * Math.cos(i * 3.7), 0, 0.12 * Math.sin(i * 1.7), 0]));
export const coins = n => solid(Array.from({ length: n }, (_, i) => [C(0.012, 0.012, 0.0018, 12), i % 3 ? 0xc4c6c8 : 0xa8693a, 0.034 * Math.sin(i * 2.4) * (0.4 + i / n), 0.001 + 0.0018 * (i % 3), 0.034 * Math.cos(i * 2.4) * (0.4 + i / n)]));
export const table = () => solid([[B(1.3, 0.04, 0.6), 0xa9743f, 0, 0.74, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [B(0.05, 0.72, 0.05), 0x8a5c30, x * 0.58, 0.36, z * 0.24]), [B(1.18, 0.07, 0.03), 0x8a5c30, 0, 0.68, 0.26], [B(1.18, 0.07, 0.03), 0x8a5c30, 0, 0.68, -0.26]]);
// What somebody has carried out onto a lawn to sell: a cloth over a trestle and things on it, a crate of records and a lamp under. Buyers stand at -z.
export function yardSale() {
  const k = [], ball = (r, ...s) => new THREE.SphereGeometry(r, 12, 8).scale(...(s.length ? s : [1, 1, 1])), wood = 0x6b5236, box = (w, h, d, c, x, z, t = 0, up = 0.745) => k.push([B(w, h, d), c, x, up + h / 2, z, 0, t]);
  k.push([B(2.4, 0.03, 0.75), 0x9a7a52, 0, 0.72, 0]); for (const s of [-1, 1]) for (const r of [-1, 1]) k.push([B(0.04, 0.78, 0.04), wood, s * 0.98, 0.37, r * 0.16, r * 0.36, 0, 0]); for (const s of [-1, 1]) k.push([B(0.05, 0.05, 0.4), wood, s * 0.98, 0.4, 0]);
  // the cloth: checks, and hanging a hand's width down the front
  for (let i = 0; i < 16; i++) { const x = -1.17 + (i + 0.5) * 2.34 / 16, h = 0.17 + 0.02 * Math.sin(i * 1.9); k.push([B(2.34 / 16, 0.008, 0.8), i % 2 ? 0xf1ead8 : 0xb9cfd0, x, 0.741, 0], [B(2.34 / 16, h, 0.008), i % 2 ? 0xe9e1cd : 0xa6c0c2, x, 0.74 - h / 2, -0.4 - 0.006 * (i % 3)]); }
  // a small television with its ears up
  box(0.44, 0.33, 0.3, 0x6e4a30, -0.86, 0.05, 0.12); k.push([B(0.29, 0.25, 0.02), 0xcfc7b4, -0.905, 0.915, -0.105, 0, 0.12], [B(0.25, 0.205, 0.02), 0x2b3a3c, -0.906, 0.915, -0.112, 0, 0.12], [C(0.022, 0.022, 0.03, 10).rotateX(PI / 2), 0xd9d2c0, -0.71, 0.98, -0.125, 0, 0.12], [C(0.022, 0.022, 0.03, 10).rotateX(PI / 2), 0xd9d2c0, -0.71, 0.91, -0.125, 0, 0.12], [B(0.08, 0.035, 0.08), 0x3a332c, -0.86, 1.09, 0.06], [C(0.004, 0.004, 0.46, 5), 0xc4c8ca, -0.99, 1.29, 0.06, 0, 0, 0.56], [C(0.004, 0.004, 0.46, 5), 0xc4c8ca, -0.73, 1.29, 0.06, 0, 0, -0.56]);
  // a table lamp, its shade in sections
  k.push([C(0.075, 0.085, 0.02, 14), 0xb98d3a, -0.42, 0.755, 0.12], [ball(0.075, 1, 1.15, 1), 0x4f8a84, -0.42, 0.85, 0.12], [C(0.018, 0.03, 0.12, 10), 0xb98d3a, -0.42, 0.98, 0.12]); k.push([C(0.085, 0.17, 0.2, 16), 0xf2dfb4, -0.42, 1.13, 0.12], [C(0.174, 0.174, 0.012, 16), 0xb5623c, -0.42, 1.035, 0.12], [C(0.089, 0.089, 0.012, 16), 0xb5623c, -0.42, 1.228, 0.12]);
  // a toaster, a stack of paperbacks, three board games, a vase, a bear
  k.push([B(0.26, 0.15, 0.13), 0xc9ced0, -0.5, 0.835, -0.2, 0, -0.2], [B(0.27, 0.03, 0.14), 0x2d2c2a, -0.5, 0.765, -0.2, 0, -0.2], [B(0.2, 0.012, 0.022), 0x2d2c2a, -0.507, 0.908, -0.228, 0, -0.2], [B(0.2, 0.012, 0.022), 0x2d2c2a, -0.493, 0.908, -0.172, 0, -0.2]);
  [0xc9503f, 0x3f6b8a, 0xd9b04a, 0x5f7f4a, 0xe6dcc4].forEach((c, i) => { k.push([B(0.115, 0.022, 0.175), c, -0.08 + 0.008 * Math.sin(i * 3), 0.757 + i * 0.024, -0.14, 0, 0.25 * Math.sin(i * 2.3)], [B(0.111, 0.015, 0.177), 0xf4eedd, -0.077 + 0.008 * Math.sin(i * 3), 0.757 + i * 0.024, -0.14, 0, 0.25 * Math.sin(i * 2.3)]); });
  box(0.42, 0.045, 0.28, 0x2f5d8a, 0.32, 0.1, 0.05); box(0.4, 0.045, 0.27, 0xb8382c, 0.32, 0.1, -0.06, 0.79); box(0.3, 0.05, 0.24, 0xe0b23e, 0.33, 0.1, 0.14, 0.835); k.push([B(0.2, 0.03, 0.003), 0xf6efdc, 0.33, 0.81, -0.04, 0, -0.06], [B(0.2, 0.026, 0.003), 0xf6efdc, 0.32, 0.766, -0.044, 0, 0.05]);
  k.push([C(0.035, 0.062, 0.15, 14), 0xc98a6a, 0.26, 0.82, -0.22], [C(0.048, 0.032, 0.05, 14), 0xc98a6a, 0.26, 0.918, -0.22], [C(0.0595, 0.0615, 0.02, 14), 0xf0e0c4, 0.26, 0.78, -0.22]);
  const fur = 0xa8743c, bx = 0.74, bz = 0.02; k.push([ball(0.085, 1, 1.15, 0.9), fur, bx, 0.84, bz], [ball(0.066), fur, bx, 0.98, bz - 0.01], [ball(0.03, 1.1, 0.8, 1), 0xd9b483, bx, 0.965, bz - 0.065], [ball(0.009), 0x231c16, bx, 0.975, bz - 0.095], ...[-1, 1].flatMap(s => [[ball(0.024), fur, bx + s * 0.052, 1.035, bz], [ball(0.008), 0x231c16, bx + s * 0.026, 1.0, bz - 0.068], [ball(0.035, 1, 1, 1.9), fur, bx + s * 0.062, 0.775, bz - 0.1], [ball(0.028, 1, 1.8, 1), fur, bx + s * 0.09, 0.86, bz - 0.03, 0, 0, s * 0.4]]));
  box(0.2, 0.13, 0.13, 0x3a3d40, 1.03, 0.08, -0.25); k.push([C(0.045, 0.045, 0.05, 14).rotateX(PI / 2), 0x1f2123, 1.045, 0.81, -0.0, 0, -0.25], [C(0.034, 0.034, 0.052, 14).rotateX(PI / 2), 0x6f8f9c, 1.045, 0.81, -0.003, 0, -0.25], [B(0.05, 0.03, 0.04), 0x55585b, 1.03, 0.89, 0.08, 0, -0.25]);
  // under it: records in a crate, a lamp nobody wants, a pair of roller skates
  for (const [y, z] of [[0.06, -0.18], [0.22, -0.18], [0.06, 0.18], [0.22, 0.18]]) k.push([B(0.46, 0.09, 0.02), 0xb98d5a, -0.55, y, z]); for (const s of [-1, 1]) k.push([B(0.02, 0.27, 0.36), 0xa87c4c, -0.55 + s * 0.23, 0.14, 0]);
  for (let i = 0; i < 16; i++) k.push([B(0.012, 0.3, 0.3), [0xb8382c, 0xe6dcc4, 0x2f5d8a, 0x2b2b2d, 0xd98c3a, 0x5f7f4a, 0x7a4a7a][i * 5 % 7], -0.75 + i * 0.026, 0.19, 0, 0, 0, -0.1 + 0.02 * (i % 3)]);
  for (const s of [-1, 1]) k.push([B(0.09, 0.05, 0.24), 0xf0ece2, 0.42 + s * 0.08, 0.1, -0.12 - s * 0.03], [B(0.085, 0.13, 0.1), 0xf0ece2, 0.42 + s * 0.08, 0.17, -0.05 - s * 0.03], [B(0.087, 0.02, 0.102), 0x3f6fae, 0.42 + s * 0.08, 0.2, -0.05 - s * 0.03], ...[-0.2, -0.04].flatMap(z => [-1, 1].map(q => [C(0.03, 0.03, 0.025, 10).rotateZ(PI / 2), 0xc8392c, 0.42 + s * 0.08 + q * 0.035, 0.035, z - s * 0.03])));
  return solid(k);
}
export const bedroll = () => solid([[C(0.075, 0.075, 0.36, 14).rotateZ(PI / 2), 0x9c5a2c, 0, 0.075, 0], [C(0.0768, 0.0768, 0.022, 14).rotateZ(PI / 2), 0xe8dcc0, -0.1, 0.075, 0], [C(0.0768, 0.0768, 0.022, 14).rotateZ(PI / 2), 0xe8dcc0, 0.1, 0.075, 0]]);
export const book = (color = 0x26456e, w = 0.17, h = 0.075, d = 0.24) => solid([[B(w, h, d), color, 0, h / 2, 0], [B(w * 0.97, h * 0.78, d * 0.97), 0xf2ead6, 0.006, h / 2, 0], [B(0.003, h * 0.3, d * 0.6), 0xd9b04a, -w / 2 - 0.001, h * 0.6, 0]]);
export const chart = () => solid([[B(0.1, 0.012, 0.22), 0xe9dfc2, 0, 0.006, 0], [B(0.1005, 0.003, 0.05), 0x5f8f6a, 0, 0.0115, 0.06], [B(0.03, 0.0032, 0.221), 0x6d9cc4, 0.02, 0.0114, 0]]);
export const beans = () => solid([[C(0.037, 0.037, 0.112, 16), 0xb9bdc0, 0, 0.056, 0], [C(0.0378, 0.0378, 0.09, 16), 0xb0402c, 0, 0.056, 0], [C(0.0382, 0.0382, 0.026, 16), 0xf2e6c8, 0, 0.06, 0]]);
// A trophy with a man bowling on it, more or less.
export const trophy = () => solid([[B(0.11, 0.05, 0.11), 0x5a3a22, 0, 0.025, 0], [C(0.012, 0.03, 0.1, 10), 0xd9b04a, 0, 0.1, 0], [C(0.055, 0.02, 0.07, 14), 0xe3bd58, 0, 0.18, 0], [B(0.018, 0.07, 0.02), 0xe3bd58, 0, 0.25, 0], [new THREE.SphereGeometry(0.016, 8, 6), 0xe3bd58, 0, 0.3, 0], [new THREE.SphereGeometry(0.014, 8, 6), 0xe3bd58, 0.035, 0.24, 0.01]]);
export function frog() {
  const S = (r, a, b, c) => new THREE.SphereGeometry(r, 12, 8).scale(a, b, c), green = 0x5f9a3a, g = new THREE.Group(), body = solid([[S(0.034, 1, 0.72, 1.25), green, 0, 0.027, 0], [S(0.024, 1.15, 0.7, 0.9), 0x6ba844, 0, 0.041, 0.03], [S(0.026, 1, 0.5, 1.1), 0xdfe3b0, 0, 0.018, 0.014],
    ...[-1, 1].flatMap(s => [[S(0.008, 1, 1, 1), 0x6ba844, s * 0.015, 0.057, 0.034], [S(0.0052, 1, 1, 1), 0x17170f, s * 0.018, 0.058, 0.039], [S(0.018, 0.8, 0.8, 1.5), green, s * 0.034, 0.02, -0.018, 0, s * 0.5, 0], [S(0.012, 1.5, 0.35, 1.4), 0x6ba844, s * 0.046, 0.005, 0.008], [C(0.005, 0.006, 0.034, 6), green, s * 0.026, 0.016, 0.033, 0.3, 0, s * 0.4]])]);
  g.add(body); g.body = body; return g;
}
// A small transistor radio with its aerial up. dial(k), 0 to 1: where the needle is; on: how lit.
export function radio() {
  const g = solid([[B(0.19, 0.115, 0.045), 0xd7cfb8, 0, 0.0575, 0], [B(0.194, 0.02, 0.048), 0x8b3a2e, 0, 0.108, 0], [B(0.085, 0.07, 0.004), 0x3a3630, -0.045, 0.05, 0.023], ...Array.from({ length: 6 }, (_, i) => [B(0.08, 0.003, 0.003), 0xa9a08a, -0.045, 0.023 + i * 0.011, 0.0255]), [C(0.0025, 0.0025, 0.32, 6), 0xc4c6c8, 0.085, 0.25, -0.015, 0, 0, -0.25], [C(0.017, 0.017, 0.012, 16).rotateX(PI / 2), 0x3a3630, 0.055, 0.028, 0.027]]);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.03), new THREE.MeshBasicMaterial({ color: 0xffd58a })), needle = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.026, 0.001), new THREE.MeshBasicMaterial({ color: 0xc02a1a }));
  face.position.set(0.05, 0.075, 0.0232); needle.position.set(0.05, 0.075, 0.0245);
  const ticks = solid(Array.from({ length: 11 }, (_, i) => [B(0.0009, i % 5 ? 0.005 : 0.01, 0.0006), 0x4a3a22, 0.0145 + i * 0.0071, 0.068, 0.0238]), false);
  g.add(face, ticks, needle); g.dial = k => { needle.position.x = 0.0145 + 0.071 * k; }; g.knob = new THREE.Vector3(0.055, 0.028, 0.036); return g;
}
export const wagon = () => solid([[B(0.5, 0.025, 0.95), 0xb8281f, 0, 0.24, 0], [B(0.5, 0.13, 0.025), 0xc93227, 0, 0.31, 0.47], [B(0.5, 0.13, 0.025), 0xc93227, 0, 0.31, -0.47], [B(0.025, 0.13, 0.95), 0xc93227, 0.24, 0.31, 0], [B(0.025, 0.13, 0.95), 0xc93227, -0.24, 0.31, 0],
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([x, z]) => [[C(0.1, 0.1, 0.035, 16).rotateZ(PI / 2), 0x24221f, x * 0.21, 0.1, z * 0.33], [C(0.055, 0.055, 0.038, 12).rotateZ(PI / 2), 0xf0ead8, x * 0.21, 0.1, z * 0.33]]), [B(0.04, 0.05, 0.6), 0x3b3835, 0, 0.18, 0], [C(0.01, 0.01, 0.7, 8), 0x24221f, 0, 0.42, 0.72, 0.8], [C(0.011, 0.011, 0.16, 8).rotateZ(PI / 2), 0x24221f, 0, 0.665, 0.97]]);
export function mailbox(name) {
  const g = solid([[B(0.1, 1.05, 0.1), 0x8a6a48, 0, 0.52, 0], [B(0.17, 0.12, 0.46), 0xb9bdc0, 0, 1.11, 0], [C(0.085, 0.085, 0.46, 14, 1, false).rotateX(PI / 2), 0xb9bdc0, 0, 1.17, 0], [B(0.008, 0.16, 0.03), 0xc93227, 0.095, 1.24, -0.08], [B(0.008, 0.05, 0.08), 0xc93227, 0.095, 1.3, -0.06]]);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#b9bdc0'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#22262b'; x.font = '700 40px Georgia, serif'; x.textAlign = 'center'; x.fillText(name, 128, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), lam(0xffffff, { map: t })); m.position.set(s * 0.0865, 1.13, 0); m.rotation.y = s * PI / 2; g.add(m); }
  return g;
}
// The tent: two poles, a ridge, two sides, a dark front.
export function tent({ color = 0xc98a3a } = {}) {
  const L = 2.1, w = 0.72, h = 1.02, p = (...v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; }, z = L / 2;
  const cloth = new THREE.Mesh(p(0, h, -z, -w, 0, -z, -w, 0, z, 0, h, -z, -w, 0, z, 0, h, z, 0, h, -z, w, 0, z, w, 0, -z, 0, h, -z, 0, h, z, w, 0, z, 0, h, -z, w, 0, -z, -w, 0, -z), lam(color, { side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0 }));
  const flap = new THREE.Mesh(p(0, h, z, -w, 0, z, -w * 0.28, 0, z + 0.16, 0, h, z, w * 0.28, 0, z + 0.16, w, 0, z), lam(color, { side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0 }));
  cloth.castShadow = flap.castShadow = true;
  const g = new THREE.Group(); g.add(cloth, flap, solid([[C(0.014, 0.014, h + 0.06, 8), 0x8a6a48, 0, h / 2, z + 0.01], [C(0.014, 0.014, h + 0.06, 8), 0x8a6a48, 0, h / 2, -z - 0.01]]));
  g.lit = k => { cloth.material.emissiveIntensity = flap.material.emissiveIntensity = k; }; return g;
}
// Somebody's bike under a sheet: two wheels' worth of it to be seen, and the shape.
export function covered(color = 0x3a3f3a) {
  const s = new THREE.Shape([[-0.82, 0.3], [-0.74, 0.62], [-0.44, 0.98], [-0.2, 1.0], [0.02, 0.86], [0.34, 0.96], [0.52, 1.04], [0.66, 0.92], [0.86, 0.55], [0.9, 0.26], [0.45, 0.2], [0.02, 0.27], [-0.4, 0.2]].map(q => new THREE.Vector2(...q)));
  const g = solid([[new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.09, bevelSegments: 2 }).translate(0, 0, -0.1).rotateY(-PI / 2), color], ...[-0.51, 0.51].map(z => [new THREE.TorusGeometry(0.33, 0.017, 8, 28).rotateY(PI / 2), 0x171614, 0, 0.345, z])]); return g;
}
export function dock(len, w = 1.9) {
  const L = [], n = Math.round(len / 0.24); for (let i = 0; i < n; i++) L.push([B(w + 0.05 * Math.sin(i * 5.3), 0.045, 0.215), [0x9a8468, 0x8d7a60, 0xa58f72][i * 7 % 3], 0, -0.023, 0.12 + i * 0.24, 0, 0.012 * Math.sin(i * 3.1), 0]);
  for (let z = 0.6; z < len; z += 2.6) for (const s of [-1, 1]) L.push([C(0.075, 0.085, 2.4, 8), 0x6d5a45, s * (w / 2 - 0.05), -0.95, z]);
  for (const s of [-1, 1]) L.push([B(0.09, 0.14, len), 0x7a664e, s * (w / 2 - 0.12), -0.11, len / 2]); return solid(L);
}
// Something written on a card: each entry is [words, x, y, px, more]. draw() again with more to say.
export function paper(w, h, { px = 900, bg = '#f3ecd8', ink = '#24355e', font = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive', lined = 0, basic = false } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t }) : lam(0xffffff, { map: t }));
  m.draw = (lines, extra) => { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); if (lined) { x.strokeStyle = '#9db4cf88'; x.lineWidth = 2; for (let y = lined; y < c.height; y += lined) { x.beginPath(); x.moveTo(0, y); x.lineTo(c.width, y); x.stroke(); } } extra?.(x, c); for (const [words, a, b, size, more = {}] of lines) { x.fillStyle = more.ink ?? ink; x.textAlign = more.align ?? 'left'; x.font = `${more.weight ?? 400} ${size}px ${more.font ?? font}`; x.fillText(words, a, b); } t.needsUpdate = true; };
  return m;
}
// A cape with its hood up, over somebody sitting on a crate: nothing under the hood but dark. For a person's own group, their feet at the origin and +z ahead.
export function cape(color = 0x2c322c) {
  const S = (r, ...cut) => new THREE.SphereGeometry(r, 16, 12, ...cut), g = solid([[C(0.14, 0.33, 0.6, 14).scale(1.12, 1, 1), color, 0, 0.84, 0.05, 0.14], [C(0.3, 0.37, 0.24, 14).scale(1.05, 1, 1.15), color, 0, 0.55, 0.2, 0.2], [S(0.185, 0, PI * 2, 0, PI * 0.6).rotateX(-0.9).scale(0.95, 1.12, 1.05), color, 0, 1.31, 0.09], [new THREE.TorusGeometry(0.13, 0.024, 7, 20).scale(0.92, 1.12, 1), color, 0, 1.29, 0.215, -0.2]]);
  const dark = new THREE.Mesh(S(0.17).scale(0.92, 1.1, 0.95), new THREE.MeshBasicMaterial({ color: 0x0b0c0a })); dark.position.set(0, 1.3, 0.085); g.add(dark, solid([[C(0.15, 0.19, 0.2, 14), color, 0, 1.13, 0.05]])); return g;
}
// A soft round dot, for lights too small to have a shape.
export function dot() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), f = x.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, '#fff'); f.addColorStop(0.25, '#fffc'); f.addColorStop(1, '#fff0'); x.fillStyle = f; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
}
