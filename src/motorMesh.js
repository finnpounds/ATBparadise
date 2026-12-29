// How the boats with engines look (motors.js has their sizes and what they do): an outboard skiff, the bayou boat with its fan, a jet ski, a lobster boat you can walk about on, the docks
// they are tied to, the trap buoys, and the wake behind whichever is running. Each boat is one mesh, but for what turns (the outboard, the fan, the bars, the wheel).
// +z is ahead, +x is to its left, y is up from the water. Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { keepDry } from './boating.js';
import { MOTORS, SOLE, RAIL, LOBSTER } from './motors.js';
import { WIDE } from './marinas.js';

const lam = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const put = (g, geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const box = (g, w, h, d, color, x, y, z, rx, ry, rz) => put(g, new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
const rod = (g, a, b, r, color, n = 6) => { const d = V(...b).sub(V(...a)), m = put(g, new THREE.CylinderGeometry(r, r, d.length(), n), color); m.position.copy(V(...a)).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
const GREY = 0x9aa0a6, DARK = 0x26292c, WHITE = 0xf2efe6, WOOD = 0x9a7a52, RUST = 0xb8432f;

// A skin over rows of points (each row from one side round to the other), flat shaded; turned over with `inside`.
function skin(rows, inside = false) {
  const pos = [], q = (a, b, c) => { for (const p of inside ? [a, c, b] : [a, b, c]) pos.push(...p); };
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j], d = rows[i + 1][j + 1]; q(a, c, b); q(b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const lid = (row, back) => { const pos = []; for (let j = 1; j < row.length - 1; j++) for (const p of back ? [row[0], row[j + 1], row[j]] : [row[0], row[j], row[j + 1]]) pos.push(...p); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
// A hull with a square stern: sections from the stern forward. top: the gunwale's height aft, rise: how much more at the bow, keel: how deep, flare: how much narrower at the waterline.
function sections(len, beam, { top, rise, keel, flare = 0.86, n = 12, full = 2.4, bow = 0.02, from = 0.05, inset = 0 }) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, z = (t - 0.5) * len, q = Math.max(0, (t - from) / (1 - from)), half = Math.max(bow, beam / 2 * (1 - 0.06 * Math.max(0, from - t) / Math.max(0.01, from)) * Math.max(0, 1 - q ** full) ** 0.62) - inset, h = top + rise * t * t, k = -keel * (1 - 0.75 * t ** 4) + inset, chine = -keel * 0.35 + 0.35 * rise * t ** 3 + inset;
    const w = Math.max(0.004, half), c = w * (flare - 0.25 * t * t);
    return [[w, h, z], [c, chine, z], [0, k + (h - k) * 0.55 * t ** 9, z], [-c, chine, z], [-w, h, z]];
  });
}
// A rubbing strip round the gunwale.
const strake = (g, rows, r, color) => { for (const j of [0, 4]) for (let i = 0; i < rows.length - 1; i++) rod(g, rows[i][j], rows[i + 1][j], r, color, 5); rod(g, rows[0][0], rows[0][4], r, color, 5); };
function openHull(g, len, beam, o, color, inner) {
  const out = sections(len, beam, o), inn = sections(len, beam, { ...o, inset: 0.045, top: o.top - 0.005 }).map(r => r.map(([x, y, z]) => [x, y + 0.03, z * 0.985]));
  put(g, skin(out), color); put(g, skin(inn, true), inner); put(g, lid(out[0]), color); put(g, lid(inn[0], true), inner);
  // The lid nobody sees, that keeps the sea out of it (boating.js keepDry), from gunwale to gunwale.
  const pos = out.flatMap(r => r.flat()), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return { out, dry: () => keepDry(g, { geometry: geo }, 4) };
}

// ---- The outboard: a cowling, its leg and its prop, and the tiller. It turns about its clamp (0, 0, 0). ----
function outboard(color = 0x2f3b45) {
  const g = new THREE.Group();
  box(g, 0.3, 0.3, 0.44, color, 0, 0.36, -0.2); box(g, 0.26, 0.1, 0.36, color, 0, 0.55, -0.2); box(g, 0.31, 0.05, 0.45, WHITE, 0, 0.28, -0.2);
  box(g, 0.1, 0.72, 0.18, 0x3c474f, 0, -0.12, -0.2); box(g, 0.24, 0.025, 0.36, 0x3c474f, 0, -0.38, -0.24); put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.4, 7), 0x3c474f, 0, -0.52, -0.2, Math.PI / 2);
  for (let k = 0; k < 3; k++) box(g, 0.07, 0.2, 0.015, GREY, 0.09 * Math.sin(k * 2.094), -0.52 + 0.09 * Math.cos(k * 2.094), -0.42, 0, 0, -k * 2.094);
  box(g, 0.22, 0.2, 0.08, DARK, 0, 0.08, -0.02);
  rod(g, [0, 0.3, 0], [0.03, 0.35, 0.52], 0.02, DARK); rod(g, [0.03, 0.35, 0.44], [0.035, 0.36, 0.62], 0.028, 0x111315);
  bakeFlat(g); return g;
}
function skiff(color) {
  const g = new THREE.Group(), K = MOTORS.skiff, H = openHull(g, K.len, K.beam, { top: 0.46, rise: 0.22, keel: 0.2 }, color, 0xd9d5c6);
  strake(g, H.out, 0.028, WHITE);
  box(g, 1.2, 0.03, 1.9, 0xb9b4a2, 0, 0.05, -1.05); box(g, 0.8, 0.03, 1, 0xb9b4a2, 0, 0.05, 0.4);      // the floor
  for (const [z, w] of [[-1.35, 1.5], [0.05, 1.36], [1.15, 0.86]]) { box(g, w, 0.05, 0.3, WOOD, 0, 0.36, z); box(g, 0.05, 0.3, 0.22, WOOD, 0, 0.2, z); }
  box(g, 1.3, 0.4, 0.06, WOOD, 0, 0.3, -K.len / 2 + 0.06);                          // the transom's board
  box(g, 0.32, 0.2, 0.24, 0xc23b2e, -0.42, 0.17, -1.78); put(g, new THREE.CylinderGeometry(0.04, 0.04, 0.05, 6), DARK, -0.42, 0.29, -1.78);        // the fuel can
  put(g, new THREE.CylinderGeometry(0.14, 0.11, 0.24, 9), 0xe9e4d6, 0.45, 0.18, 0.55);      // a bucket
  rod(g, [0.62, 0.42, -1.3], [0.36, 0.42, 0.9], 0.018, WOOD); box(g, 0.12, 0.02, 0.4, WOOD, 0.32, 0.42, 1.1, 0, -0.12);     // an oar
  put(g, new THREE.TorusGeometry(0.16, 0.035, 5, 10), 0xd8cba6, 0, 0.09, 1.5, Math.PI / 2);     // the painter, coiled
  bakeFlat(g); H.dry();
  const m = outboard(); m.position.set(0, 0.42, -K.len / 2 + 0.02); g.add(m);
  g.userData = { turns: m, seat: { x: -0.05, y: 0.05, z: -1.35, seat: 0.34, feet: [0, 0.44] }, bike: [0.35, 0.45], stern: -K.len / 2 };
  return g;
}

// ---- The bayou boat: a flat painted punt with a planked deck, two leather seats up high to see over the reeds, a ring of copper pipes, and a big wooden airscrew in a brass cage with two cloth
// rudders in its wind. From the same workshop as the aircraft (craftMesh.js). ----
function airboat(color) {
  const g = new THREE.Group(), K = MOTORS.airboat, L = K.len, W = K.beam, BRASS = 0xc9983e, CREAM = 0xf6f3ea, HIDE = 0x7a4a2c, COPPER = 0xb8733f, PLANK = 0xa87a4a, RUDDY = color;
  // Bottom, chine and rail, the bow swept up like a punt's.
  const H = [[-L / 2, 0.02, 0.34, 0.93], [-L * 0.44, -0.12, 0.34, 1], [L * 0.16, -0.12, 0.34, 1], [L * 0.3, -0.07, 0.36, 0.97], [L * 0.41, 0.08, 0.43, 0.88], [L * 0.485, 0.31, 0.55, 0.74], [L / 2, 0.44, 0.6, 0.66]].map(([z, lo, hi, k]) => [z, lo, hi, W / 2 * k]);
  const at = ([z, lo, hi, w], u) => [w - 0.13 * (1 - u), lo + (hi - lo) * u, z], band = (a, b, c) => { const f = H.map(h => [at(h, b), at(h, a)]); put(g, skin(f), c); put(g, skin(f.map(r => r.map(([x, y, z]) => [-x, y, z])), true), c); };
  band(0, 1, color);
  for (const s of [-1, 1]) put(g, skin(H.map(h => [0.05, 1].map(u => { const [x, y, z] = at(h, u); return [s * (x - 0.03), y, z]; })), s < 0), CREAM); for (const [h, d] of [[H[0], 0.03], [H.at(-1), -0.03]]) box(g, h[3] * 2 - 0.2, (h[2] - h[1]) * 0.9, 0.02, CREAM, 0, h[1] + (h[2] - h[1]) * 0.52, h[0] + d);      // inside its rails
  put(g, skin(H.map(h => { const [x, y, z] = at(h, 0); return [[x, y, z], [-x, y, z]]; })), color);
  const end = (h, back) => put(g, lid([at(h, 1), at(h, 0), ...[0, 1].map(u => { const [x, y, z] = at(h, u); return [-x, y, z]; })], back), color); end(H[0], false); end(H.at(-1), true);
  for (const s of [-1, 1]) for (let i = 0; i + 1 < H.length; i++) rod(g, [s * (H[i][3] + 0.01), H[i][2], H[i][0]], [s * (H[i + 1][3] + 0.01), H[i + 1][2], H[i + 1][0]], 0.035, WOOD, 6); for (const h of [H[0], H.at(-1)]) rod(g, [-h[3], h[2], h[0]], [h[3], h[2], h[0]], 0.035, WOOD, 6);
  put(g, skin(H.map(h => { const [x, y, z] = at(h, 0.45); return [[x - 0.025, y, z * 0.99], [0.025 - x, y, z * 0.99]]; }), true), PLANK);
  // The deck, plank by plank, running up the bow.
  for (let k = 0; k < 7; k++) { const x = (k - 3) * 0.285; box(g, 0.27, 0.04, L * 0.76, k % 3 === 1 ? 0x9a6a3e : PLANK, x, 0.25, -0.38); if (Math.abs(k - 3) < 3) box(g, 0.27, 0.04, 0.88, k % 3 === 1 ? 0x9a6a3e : PLANK, x * 0.93, 0.355, L * 0.385, -0.25); }
  // The seats, buttoned leather on bent tube, yours up behind and one lower ahead of it.
  const seat = (y, z) => {
    box(g, 0.52, 0.1, 0.48, HIDE, 0, y, z); box(g, 0.56, 0.05, 0.52, BRASS, 0, y - 0.065, z); put(g, new THREE.CylinderGeometry(0.27, 0.27, 0.1, 14, 1, false, 0, Math.PI), HIDE, 0, y + 0.42, z - 0.27, Math.PI / 2 - 0.15, Math.PI / 2, 0).rotation.set(-Math.PI / 2 - 0.15, Math.PI / 2, 0, 'XYZ'); box(g, 0.54, 0.4, 0.1, HIDE, 0, y + 0.24, z - 0.25, -0.15);
    for (const x of [-0.13, 0.13]) for (const h of [0.18, 0.36]) put(g, new THREE.SphereGeometry(0.02, 6, 4), BRASS, x, y + h, z - 0.19 - (h - 0.24) * 0.15);
    for (const s of [-1, 1]) { rod(g, [s * 0.22, y - 0.06, z + 0.2], [s * 0.4, 0.27, z + 0.42], 0.026, BRASS); rod(g, [s * 0.22, y - 0.06, z - 0.2], [s * 0.4, 0.27, z - 0.34], 0.026, BRASS); if (y > 1) { rod(g, [s * 0.32, 0.75, z + 0.31], [s * 0.32, 0.75, z - 0.27], 0.02, BRASS); rod(g, [s * 0.28, y, z - 0.2], [s * 0.29, y + 0.22, z - 0.05], 0.018, BRASS); rod(g, [s * 0.29, y + 0.22, z - 0.12], [s * 0.29, y + 0.22, z + 0.2], 0.03, HIDE); } }
  };
  seat(1.32, -0.7); seat(0.72, 0.2); box(g, 0.62, 0.035, 0.22, WOOD, 0, 0.82, -0.28); for (const s of [-1, 1]) rod(g, [s * 0.29, 0.81, -0.3], [s * 0.3, 0.27, -0.2], 0.018, BRASS);      // and the rest for your feet
  rod(g, [0.36, 0.26, -0.55], [0.38, 1.62, -0.36], 0.02, GREY); put(g, new THREE.SphereGeometry(0.045, 8, 6), RUDDY, 0.38, 1.64, -0.36);      // the rudder stick
  // The engine: nine pots round a drum, a copper pipe off each back into one ring.
  const cy = 1.6, R = 1.27, FLAT = R * Math.cos(Math.PI / 8); put(g, new THREE.CylinderGeometry(0.2, 0.23, 0.42, 12), 0x4a4f53, 0, cy, -1.42, Math.PI / 2); put(g, new THREE.CylinderGeometry(0.12, 0.2, 0.12, 12), BRASS, 0, cy, -1.17, Math.PI / 2);
  for (let k = 0; k < 9; k++) { const a = (k + 0.5) * Math.PI * 2 / 9, s = Math.sin(a), c = Math.cos(a); rod(g, [s * 0.18, cy + c * 0.18, -1.38], [s * 0.42, cy + c * 0.42, -1.38], 0.062, 0x8d9499, 7); rod(g, [s * 0.4, cy + c * 0.4, -1.38], [s * 0.46, cy + c * 0.46, -1.38], 0.045, BRASS, 6); rod(g, [s * 0.38, cy + c * 0.38, -1.42], [s * 0.34, cy + c * 0.34, -1.6], 0.028, COPPER, 5); }
  put(g, new THREE.TorusGeometry(0.34, 0.042, 6, 20), COPPER, 0, cy, -1.6); rod(g, [-0.33, cy - 0.1, -1.6], [-0.62, cy - 0.5, -1.62], 0.045, COPPER); rod(g, [-0.62, cy - 0.5, -1.62], [-0.66, cy - 0.62, -2.0], 0.05, COPPER);
  for (const s of [-1, 1]) { rod(g, [s * 0.14, cy - 0.16, -1.42], [s * 0.62, 0.26, -1.12], 0.04, color); rod(g, [s * 0.14, cy - 0.16, -1.5], [s * 0.62, 0.26, -1.95], 0.04, color); } put(g, new THREE.CylinderGeometry(0.17, 0.17, 0.62, 12), color, 0, 0.47, -1.45, 0, 0, Math.PI / 2); for (const x of [-0.2, 0.2]) put(g, new THREE.CylinderGeometry(0.176, 0.176, 0.05, 12), BRASS, x, 0.47, -1.45, 0, 0, Math.PI / 2);      // its legs, and the tank between them
  // The cage: eight-sided (Finn, 2026-12-29: "put the propeller in an octagon, not a circle"), flat side down, of brass tube with fine wires and two feet to the deck.
  const hoop = (z, r, t, c) => put(g, new THREE.TorusGeometry(r, t, 6, 8), c, 0, cy, z, 0, 0, Math.PI / 8); hoop(-1.76, R, 0.038, BRASS); hoop(-2.14, R, 0.038, BRASS); hoop(-1.95, R + 0.01, 0.02, CREAM); hoop(-1.74, R * 0.62, 0.012, BRASS); hoop(-2.16, R * 0.62, 0.012, BRASS);
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, far = k % 2 ? R : FLAT, s = Math.sin(a) * far, c = Math.cos(a) * far; rod(g, [s, cy + c, -1.76], [s, cy + c, -2.14], k % 2 ? 0.03 : 0.013, BRASS, 5); rod(g, [s, cy + c, -1.76], [0, cy, -1.72], 0.008, GREY, 3); if (k % 2) rod(g, [s, cy + c, -2.14], [0, cy, -2.18], 0.008, GREY, 3); }
  for (const s of [-1, 1]) { rod(g, [s * 0.86, 0.27, -1.95], [s * 0.93, cy - 0.72, -1.95], 0.036, BRASS); rod(g, [s * 0.86, 0.27, -1.2], [s * 0.93, cy - 0.72, -1.78], 0.026, BRASS); }
  for (const y of [cy - 0.86, cy + 0.86]) rod(g, [-0.48, y, -2.36], [0.48, y, -2.36], 0.022, BRASS); for (const s of [-1, 1]) for (const y of [cy - 0.86, cy + 0.86]) rod(g, [s * 0.48, y, -2.36], [s * 0.72, y, -2.14], 0.02, BRASS);
  // A lamp on the bow, a lantern on a crook, a basket and a coil of rope, a pole along the rail, a pennant off the cage.
  put(g, new THREE.CylinderGeometry(0.13, 0.09, 0.16, 12), BRASS, 0, 0.8, L * 0.45, Math.PI / 2); put(g, new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), 0xfff3cf, 0, 0.8, L * 0.45 + 0.085, Math.PI / 2); rod(g, [0, 0.45, L * 0.44], [0, 0.72, L * 0.45], 0.022, BRASS);
  rod(g, [0.82, 0.27, 1.05], [0.82, 1.25, 1.05], 0.018, WOOD); rod(g, [0.82, 1.25, 1.05], [0.66, 1.32, 1.05], 0.014, WOOD); put(g, new THREE.CylinderGeometry(0.055, 0.065, 0.15, 8), 0xffe2a0, 0.66, 1.18, 1.05); put(g, new THREE.ConeGeometry(0.085, 0.07, 8), BRASS, 0.66, 1.29, 1.05);
  put(g, new THREE.CylinderGeometry(0.2, 0.16, 0.24, 10), 0xc9a566, 0.72, 0.39, 0.45); put(g, new THREE.TorusGeometry(0.2, 0.012, 4, 12), HIDE, 0.72, 0.51, 0.45, Math.PI / 2); for (const y of [0.3, 0.36]) put(g, new THREE.TorusGeometry(0.15, 0.035, 5, 12), 0xd8cba6, 0.62, y, 1.55, Math.PI / 2);
  rod(g, [0.98, 0.42, -1.3], [0.86, 0.5, 2.0], 0.022, WOOD); rod(g, [0, cy + FLAT, -1.95], [0, cy + FLAT + 0.42, -2.0], 0.01, GREY, 4); const flag = put(g, new THREE.ConeGeometry(0.1, 0.4, 3), RUDDY, 0, cy + FLAT + 0.34, -2.2, -Math.PI / 2); flag.scale.set(0.12, 1, 1);
  bakeFlat(g);
  // The airscrew: four blades, broad in the middle and round at the tip, yellow at the ends.
  const fan = new THREE.Group(); fan.position.set(0, cy, -1.95);
  for (let k = 0; k < 4; k++) { const on = new THREE.Group(); on.rotation.z = k * Math.PI / 2; fan.add(on); for (const [y, h, w, c] of [[0.24, 0.32, 0.13, WOOD], [0.55, 0.32, 0.2, 0xa87a4a], [0.83, 0.26, 0.18, WOOD], [1.01, 0.12, 0.13, 0xe9b949]]) box(on, w, h, 0.035, c, 0, y, 0, 0, 0.42 - 0.18 * y, 0); }
  put(fan, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10), BRASS, 0, 0, 0, Math.PI / 2); put(fan, new THREE.ConeGeometry(0.11, 0.2, 10), BRASS, 0, 0, -0.16, -Math.PI / 2); bakeFlat(fan); g.add(fan);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(1.06, 28), new THREE.MeshLambertMaterial({ color: 0xc9ab7c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); blur.position.copy(fan.position); g.add(blur);
  // The rudders: cloth over ribs, rounded behind.
  const rudders = [-1, 1].map(s => {
    const r = new THREE.Group(), edge = [[-0.86, 0.3], [-0.62, 0.48], [-0.2, 0.56], [0.25, 0.56], [0.62, 0.46], [0.86, 0.26]]; r.position.set(s * 0.46, cy, -2.36);
    for (const x of [-0.022, 0.022]) for (const [c, a, b] of [[CREAM, 0, 0.72], [RUDDY, 0.72, 1]]) put(r, skin(edge.map(([y, w]) => [[x * (1 - a * 0.6), y, 0.05 - w * a], [x * (1 - b * 0.9), y, 0.05 - w * b]]), x < 0), c);
    for (const [y, w] of edge.slice(1, -1)) box(r, 0.05, 0.014, w * 0.72, 0xc9bfa6, 0, y, 0.05 - w * 0.36); rod(r, [0, -0.88, 0.05], [0, 0.88, 0.05], 0.026, WOOD); bakeFlat(r); g.add(r); return r;
  });
  g.userData = { fan, blur, rudders, seat: { x: 0, y: 0.27, z: -0.72, seat: 1.09, feet: [0.55, 0.42] }, bike: [1.35, 0.3], stern: -L / 2 };
  return g;
}

// ---- The jet ski. ----
function jetski(color) {
  const g = new THREE.Group(), K = MOTORS.jetski, L = K.len, rows = sections(L, K.beam, { top: 0.26, rise: 0.18, keel: 0.2, from: 0.35, full: 2.2 });
  put(g, skin(rows), 0x24282c); put(g, lid(rows[0]), 0x24282c); strake(g, rows, 0.035, color);
  // The top: footwells low each side, the hood up ahead, the seat along the middle.
  put(g, skin(rows.map(r => [[r[4][0], r[4][1] - 0.02, r[4][2]], [0, r[0][1] - 0.02, r[0][2]], [r[0][0], r[0][1] - 0.02, r[0][2]]])), 0x3a4046);
  const hood = [[0.12, 0.29, 0.62], [0.55, 0.27, 0.66], [0.95, 0.2, 0.56], [1.3, 0.08, 0.44]].map(([z, w, y]) => [[w * 1.15, 0.26, z], [w, y, z], [-w, y, z], [-w * 1.15, 0.26, z]].reverse()); put(g, skin(hood), color); put(g, lid(hood[0]), color); put(g, lid(hood[3], true), color);
  box(g, 0.34, 0.03, 0.4, WHITE, 0, 0.665, 0.42, 0.06); box(g, 0.36, 0.26, 1.35, color, 0, 0.4, -0.52); box(g, 0.33, 0.12, 0.72, 0x1b1d20, 0, 0.58, -0.2); box(g, 0.33, 0.14, 0.55, 0x1b1d20, 0, 0.62, -0.84);
  for (const s of [-1, 1]) { box(g, 0.03, 0.1, 0.9, WHITE, s * 0.185, 0.42, -0.5); box(g, 0.1, 0.05, 0.12, DARK, s * 0.34, 0.7, 0.42); }
  box(g, 0.7, 0.05, 0.28, 0x24282c, 0, 0.2, -L / 2 - 0.1); put(g, new THREE.CylinderGeometry(0.09, 0.11, 0.2, 9), GREY, 0, 0.02, -L / 2 - 0.06, Math.PI / 2);
  bakeFlat(g);
  const bars = new THREE.Group(); bars.position.set(0, 0.68, 0.34); rod(bars, [0, 0, 0], [0, 0.2, -0.1], 0.05, DARK); rod(bars, [-0.36, 0.24, -0.16], [0.36, 0.24, -0.16], 0.02, DARK); for (const s of [-1, 1]) rod(bars, [s * 0.24, 0.24, -0.16], [s * 0.38, 0.235, -0.17], 0.028, color); box(bars, 0.18, 0.07, 0.1, 0x1b1d20, 0, 0.23, -0.14); bakeFlat(bars); g.add(bars);
  g.userData = { bars, seat: { x: 0, y: 0.18, z: -0.3, seat: 0.46, feet: [0, 0.24], apart: 0.3 }, stern: -L / 2 };
  return g;
}

// ---- The lobster boat: 34 ft, a high bow, a wheelhouse open down one side, a long low deck. What you stand on is LOBSTER in motors.js, and this is drawn to it. ----
function words(text, color, on) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const q = c.getContext('2d'); q.fillStyle = `#${new THREE.Color(on).getHexString()}`; q.fillRect(0, 0, 512, 96);
  q.fillStyle = `#${new THREE.Color(color).getHexString()}`; q.font = 'italic 700 62px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 256, 50, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t });
}
const TRAPS = [0xd9b93a, 0x4f8f5a, 0xd9b93a, 0x3f6f94];
function trap(g, x, y, z, color, yaw = 0, w = 0.86, h = 0.34, d = 0.5) {     // wire: bars round its edges, and a net inside
  const t = new THREE.Group(), b = 0.022; t.position.set(x, y, z); t.rotation.y = yaw; g.add(t);
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) box(t, b, h, b, color, sx * w / 2, h / 2, sz * d / 2); for (const sy of [0, 1]) box(t, b, b, d, color, sx * w / 2, sy * h, 0); }
  for (const sz of [-1, 1]) for (const sy of [0, 0.5, 1]) box(t, w, b * 0.8, b * 0.8, color, 0, sy * h, sz * d / 2);
  for (const u of [-0.25, 0, 0.25]) { for (const sy of [0, 1]) box(t, b * 0.7, b * 0.7, d, color, u * w, sy * h, 0); for (const sz of [-1, 1]) box(t, b * 0.7, h, b * 0.7, color, u * w, h / 2, sz * d / 2); }
  put(t, new THREE.ConeGeometry(0.13, 0.26, 6), 0x5a7a6a, -0.16, h / 2, 0, 0, 0, Math.PI / 2); box(t, w * 0.92, 0.03, d * 0.86, WOOD, 0, 0.03, 0);
}
export const float = (g, x, y, z, color, k = 1, lean = 0) => { put(g, new THREE.CylinderGeometry(0.1 * k, 0.075 * k, 0.34 * k, 8), color, x, y, z, lean); put(g, new THREE.CylinderGeometry(0.101 * k, 0.092 * k, 0.1 * k, 8), WHITE, x, y + 0.03 * k * Math.cos(lean), z + 0.03 * k * Math.sin(lean), lean); };
function lobster(b) {
  const g = new THREE.Group(), K = MOTORS.lobster, L = K.len, hull = b.color, trim = b.trim;
  const rows = sections(L, K.beam, { top: RAIL, rise: 0.62, keel: 0.5, n: 14, from: 0.5, full: 3, flare: 0.95 });
  put(g, skin(rows), hull); put(g, lid(rows[0]), hull); strake(g, rows, 0.055, trim);
  const boot = sections(L * 1.002, K.beam * 1.012, { top: 0.16, rise: 0.12, keel: 0.5, n: 14, from: 0.5, full: 3, flare: 0.99 }); put(g, skin(boot.map(r => r.slice(0, 2))), trim); put(g, skin(boot.map(r => r.slice(3))), trim); put(g, lid(boot[0]), trim);      // the boot stripe
  // The deck, the inside of its rails, the washboards along the top.
  box(g, 2.98, 0.08, 6.7, 0x9fa6a2, 0, SOLE - 0.04, -1.75); for (let k = -4; k <= 4; k++) box(g, 0.02, 0.012, 6.6, 0x838a86, k * 0.33, SOLE + 0.002, -1.75);
  for (const s of [-1, 1]) { box(g, 0.06, 0.5, 6.7, WHITE, s * 1.46, 0.72, -1.75); box(g, 0.26, 0.05, 6.8, WHITE, s * 1.52, RAIL - 0.02, -1.75); } box(g, 3, 0.5, 0.06, WHITE, 0, 0.72, -4.86); box(g, 3.2, 0.05, 0.36, WHITE, 0, RAIL - 0.02, -5.02);
  const fore = rows.filter(r => r[0][2] > 1.4); put(g, skin(fore.map(r => [[r[4][0], r[4][1] - 0.03, r[4][2]], [0, r[0][1] + 0.05, r[0][2]], [r[0][0], r[0][1] - 0.03, r[0][2]]])), WHITE);
  // The trunk cabin and the wheelhouse: posts, a windscreen leaning back, its left side shut, the right open where the traps come over.
  const trunk = [[1.7, 1.02, 1.62], [3.3, 0.8, 1.6], [4.0, 0.5, 1.45]].map(([z, w, y]) => [[w + 0.06, 0.95, z], [w, y, z], [-w, y, z], [-w - 0.06, 0.95, z]].reverse()); put(g, skin(trunk), WHITE); put(g, lid(trunk[2], true), WHITE); for (const s of [-1, 1]) for (const z of [2.2, 2.9]) put(g, new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), 0x38505e, s * (0.985 - 0.13 * (z - 1.7)), 1.36, z, 0, 0, Math.PI / 2); box(g, 0.5, 0.06, 0.5, trim, 0, 1.65, 2.5);
  const roof = 2.62; box(g, 2.94, 1.38, 0.08, WHITE, 0, 1.17, 1.66); box(g, 3.0, 0.1, 0.1, WHITE, 0, 1.86, 1.66);
  for (const x of [-1.42, -0.48, 0.48, 1.42]) rod(g, [x, 1.86, 1.66], [x, roof, 1.46], 0.04, WHITE, 4);
  box(g, 0.08, 1.35, 1.7, WHITE, 1.44, 1.2, 0.76); for (const z of [-0.08, 0.76, 1.6]) rod(g, [1.44, 1.86, z], [1.44, roof, z > 1.5 ? 1.46 : z], 0.04, WHITE, 4); box(g, 0.07, 0.08, 1.7, WHITE, 1.44, 2.54, 0.7);
  rod(g, [-1.42, RAIL, -0.1], [-1.42, roof, -0.1], 0.045, WHITE, 5);
  box(g, 3.2, 0.09, 2.3, WHITE, 0, roof + 0.03, 0.72); box(g, 3.26, 0.06, 2.36, trim, 0, roof - 0.03, 0.72);
  // On the roof: a radar, an aerial, the lights, the raft's box; behind it the exhaust.
  put(g, new THREE.CylinderGeometry(0.26, 0.28, 0.2, 12), WHITE, 0.5, roof + 0.3, 1.0); rod(g, [0.5, roof, 1.0], [0.5, roof + 0.2, 1.0], 0.05, GREY); rod(g, [-0.9, roof, 0.1], [-1.05, roof + 2.2, -0.2], 0.012, WHITE, 4); rod(g, [1.1, roof, 0.1], [1.2, roof + 1.7, -0.1], 0.012, WHITE, 4); rod(g, [0, roof, 0.4], [0, roof + 0.8, 0.4], 0.025, GREY); put(g, new THREE.SphereGeometry(0.06, 7, 5), WHITE, 0, roof + 0.84, 0.4); box(g, 0.06, 0.09, 0.14, 0x2f8f4a, -1.5, roof + 0.13, 1.5); box(g, 0.06, 0.09, 0.14, 0xc23b2e, 1.5, roof + 0.13, 1.5); put(g, new THREE.TorusGeometry(0.3, 0.075, 6, 14), 0xe8742c, 1.5, 1.45, 0.3, 0, Math.PI / 2); rod(g, [1.2, RAIL - 0.3, -0.35], [1.2, roof + 0.5, -0.35], 0.06, GREY);
  // The console, the hauler and its arm over the open side, a bait box, the cooler, the traps in the stern, floats hung along the wheelhouse.
  box(g, 0.76, 1.0, 0.55, 0xd8d2c0, -0.62, 1.0, 1.32); box(g, 0.78, 0.05, 0.62, WOOD, -0.62, 1.51, 1.3); box(g, 0.26, 0.2, 0.1, DARK, -0.36, 1.64, 1.42, -0.3); box(g, 0.2, 0.16, 0.1, DARK, -0.86, 1.62, 1.42, -0.3); put(g, new THREE.CylinderGeometry(0.05, 0.04, 0.1, 8), WHITE, -0.25, 1.58, 1.16);
  put(g, new THREE.CylinderGeometry(0.19, 0.19, 0.12, 12), GREY, -1.28, 1.45, -0.25, 0, 0, Math.PI / 2); rod(g, [-1.4, RAIL, -0.25], [-1.36, 1.5, -0.25], 0.05, DARK); rod(g, [-1.42, 2.3, -0.1], [-1.95, 2.45, -0.3], 0.035, GREY); rod(g, [-1.42, 1.7, -0.1], [-1.9, 2.42, -0.28], 0.02, GREY); put(g, new THREE.TorusGeometry(0.08, 0.025, 5, 10), DARK, -1.95, 2.32, -0.3, 0, 0.4);
  box(g, 0.6, 0.38, 1.05, 0xd9483a, 1.05, SOLE + 0.21, -1.5); box(g, 0.63, 0.09, 1.08, WHITE, 1.05, SOLE + 0.43, -1.5); box(g, 0.6, 0.4, 0.86, 0x3f6f94, 1.05, SOLE + 0.21, -2.9); box(g, 0.63, 0.07, 0.9, 0x5c89a8, 1.05, SOLE + 0.44, -2.9);
  for (const [x, y, z, k, yaw] of [[0.72, 0, -4.35, 0, 0.06], [0.72, 0.36, -4.35, 1, -0.04], [-0.35, 0, -4.4, 2, 0.1], ]) trap(g, x, SOLE + y, z, TRAPS[k], yaw);
  put(g, new THREE.TorusGeometry(0.26, 0.06, 5, 12), 0x3f8f6a, -0.95, SOLE + 0.06, -4.3, Math.PI / 2); put(g, new THREE.TorusGeometry(0.2, 0.055, 5, 12), 0x3f8f6a, -0.95, SOLE + 0.16, -4.3, Math.PI / 2);
  [0xe8742c, 0xf2c531, 0x2f7fb8].forEach((c, k) => float(g, 1.53, 1.75, 1.3 - k * 0.3, c, 0.9)); for (const s of [-1, 1]) for (const z of [-3.6, -0.6]) put(g, new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8), 0xe9e4d6, s * 1.78, 0.42, z);
  bakeFlat(g);
  for (const s of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s ? 1.5 : 1.9, s ? 0.28 : 0.36), words(b.name, trim, hull)); if (s) { m.position.set(-1.5, 1.15, 2.7); m.rotation.y = -Math.PI / 2 - 0.2; m.visible = false; } else { m.position.set(0, 0.62, -L / 2 - 0.012); m.rotation.y = Math.PI; } g.add(m); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.72), new THREE.MeshLambertMaterial({ color: 0x9fc4cf, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(0, 2.24, 1.56); glass.rotation.x = -0.27; g.add(glass);
  const wheel = new THREE.Group(); wheel.position.set(-0.62, 1.4, 1.0); wheel.rotation.x = -0.35; put(wheel, new THREE.TorusGeometry(0.2, 0.018, 5, 16), WOOD); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; rod(wheel, [0, 0, 0], [0.24 * Math.sin(a), 0.24 * Math.cos(a), 0], 0.011, WOOD, 4); } bakeFlat(wheel); g.add(wheel);
  g.userData = { wheel, seat: { x: LOBSTER.helm.u, y: SOLE, z: LOBSTER.helm.v, stand: true }, bike: [-3, SOLE + 0.02, 0.1], stern: -L / 2 };
  return g;
}
// Its lights after dark: red to port, green to starboard, white where it can be seen from behind; a warm lamp over a lobster boat's deck. One draw.
const LAMPS = {
  skiff: [[0.34, 0.62, 1.75, 0xff4a3a], [-0.34, 0.62, 1.75, 0x3fe07a], [0.62, 0.72, -2, 0xfff4d8]], jetski: [[0.3, 0.62, 0.95, 0xff4a3a], [-0.3, 0.62, 0.95, 0x3fe07a]],
  airboat: [[0.95, 0.42, 2.2, 0xff4a3a], [-0.95, 0.42, 2.2, 0x3fe07a], [0, 2.86, -1.95, 0xfff4d8], [0.66, 1.18, 1.05, 0xffd08a]], lobster: [[1.5, 2.72, 1.8, 0xff4a3a], [-1.5, 2.72, 1.8, 0x3fe07a], [0, 3.3, 0.2, 0xfff4d8], [0, 2.5, -0.3, 0xffd08a]],
};
function lights(kind) {
  const L = LAMPS[kind], m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), L.length), M = new THREE.Matrix4();
  L.forEach(([x, y, z, c], i) => { m.setMatrixAt(i, M.makeTranslation(x, y, z)); m.setColorAt(i, new THREE.Color(c)); }); m.visible = false; return m;
}
export function motorMesh(b) {
  const g = { skiff: () => skiff(b.color), airboat: () => airboat(b.color), jetski: () => jetski(b.color), lobster: () => lobster(b) }[b.kind]();
  g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); g.add(g.userData.lights = lights(b.kind)); g.rotation.order = 'YXZ'; return g;
}
// A trap being brought up over the side, and one buoy.
export function looseTrap() { const g = new THREE.Group(); trap(g, 0, 0, 0, TRAPS[0]); bakeFlat(g); return g; }
export function lobsterMesh() { const g = new THREE.Group(), c = 0x3a4a3a, r = 0x9a4a2a; box(g, 0.07, 0.05, 0.16, c, 0, 0, 0); box(g, 0.06, 0.04, 0.12, c, 0, -0.005, -0.13); box(g, 0.11, 0.015, 0.06, c, 0, -0.01, -0.21); for (const s of [-1, 1]) { rod(g, [s * 0.03, 0, 0.07], [s * 0.08, 0, 0.14], 0.012, r, 5); box(g, 0.05, 0.03, 0.11, r, s * 0.08, 0, 0.2, 0, s * -0.2); rod(g, [s * 0.015, 0.02, 0.08], [s * 0.05, 0.08, 0.3], 0.003, r, 4); for (const k of [-0.05, 0, 0.05]) rod(g, [s * 0.03, 0, k], [s * 0.1, -0.03, k], 0.006, r, 4); } bakeFlat(g); return g; }
export function buoys(list) {
  if (!list.length) return null; const one = new THREE.Group(); float(one, 0, 0.1, 0, 0xe8742c, 1.5, 0.25); rod(one, [0, 0.3, 0.06], [0, 0.62, 0.14], 0.012, WHITE, 4); bakeFlat(one);
  const src = one.children[0], m = new THREE.InstancedMesh(src.geometry, src.material, list.length); m.frustumCulled = false; return m;
}

// ---- The docks: boards on piles, a post at each corner, cleats, tyres down the sides, a lamp and a sign at the shore end. In the world's own metres. ----
export function dockMesh(M, ground, night) {
  const g = new THREE.Group(), s = Math.sin(M.h), c = Math.cos(M.h), [x0, z0] = [M.x, M.z], base = M.wy;
  g.position.set(x0, base, z0); g.rotation.y = M.h;
  for (const [v0, v1, y0, y1] of M.parts) { const n = Math.max(1, Math.round((v1 - v0) / 0.24)); for (let k = 0; k < n; k++) { const v = v0 + (k + 0.5) * (v1 - v0) / n, y = y0 + (y1 - y0) * (k + 0.5) / n - base; box(g, WIDE, 0.06, (v1 - v0) / n - 0.018, [0xa58d68, 0x9a8260, 0xaf9873][(k * 7) % 3], 0, y - 0.03, v, Math.atan2(y0 - y1, v1 - v0)); } for (const e of [-1, 1]) { const m = rod(g, [e * (WIDE / 2 - 0.15), y0 - base - 0.13, v0], [e * (WIDE / 2 - 0.15), y1 - base - 0.13, v1], 0.07, 0x6f5a40, 4); m.castShadow = true; } }
  const flat = M.parts[1], y = M.y - base, n = Math.max(2, Math.round((flat[1] - flat[0]) / 3.6));
  for (let k = 0; k <= n; k++) for (const e of [-1, 1]) { const v = flat[0] + (flat[1] - flat[0]) * k / n - (k === n ? 0.12 : 0), up = k === n || k === 0 ? 0.55 : 0.12; put(g, new THREE.CylinderGeometry(0.11, 0.12, 2.2 + up + y, 7), 0x6b5236, e * (WIDE / 2 + 0.06), (up + y - 2.2) / 2 + (up ? 0 : 0), v); if (up > 0.3) put(g, new THREE.CylinderGeometry(0.125, 0.125, 0.05, 7), WHITE, e * (WIDE / 2 + 0.06), y + up / 2 + 0.27, v); }
  for (let v = flat[0] + 2; v < flat[1] - 1; v += 3.2) for (const e of [-1, 1]) { box(g, 0.06, 0.07, 0.26, 0x3a3f44, e * (WIDE / 2 - 0.12), y + 0.05, v); put(g, new THREE.TorusGeometry(0.2, 0.07, 5, 10), DARK, e * (WIDE / 2 + 0.05), y - 0.3, v + 1.2, 0, Math.PI / 2); }
  // What stands about on it: a few traps with their floats, a coil, a fuel can.
  const v1 = flat[1] - 0.6; trap(g, WIDE / 2 - 0.35, y, flat[0] + 0.7, TRAPS[0], Math.PI / 2, 0.8, 0.32, 0.45); trap(g, WIDE / 2 - 0.35, y + 0.34, flat[0] + 0.72, TRAPS[1], Math.PI / 2 + 0.1, 0.8, 0.32, 0.45); float(g, WIDE / 2 - 0.35, y + 0.8, flat[0] + 0.6, 0xe8742c, 0.9, 1.4); put(g, new THREE.TorusGeometry(0.18, 0.05, 5, 11), 0xd8cba6, -WIDE / 2 + 0.35, y + 0.05, v1, Math.PI / 2);
  // A sign: which boats are whose does not matter here.
  const [, , gy] = M.parts[0], lamp = y + 2.7; rod(g, [-WIDE / 2 - 0.06, y, flat[0]], [-WIDE / 2 - 0.06, lamp, flat[0]], 0.045, 0x5a4a36, 6); rod(g, [-WIDE / 2 - 0.06, lamp - 0.08, flat[0]], [-WIDE / 2 + 0.4, lamp, flat[0]], 0.022, DARK, 5);
  bakeFlat(g); for (const m of g.children) { m.castShadow = m.receiveShadow = true; }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffdf9a })); glow.position.set(-WIDE / 2 + 0.42, lamp - 0.1, flat[0]); g.add(glow); g.userData.glow = glow;
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.04), [lam(WOOD), lam(WOOD), lam(WOOD), lam(WOOD), words('Boats. Take one, bring it back.', 0x2f3b45, 0xf2efe6), words('Boats. Take one, bring it back.', 0x2f3b45, 0xf2efe6)]); board.position.set(-WIDE / 2 - 0.86, y + 1.15, flat[0]); g.add(board); const leg = box(g, 0.07, 1.6, 0.07, 0x5a4a36, -WIDE / 2 - 1.5, y + 0.55, flat[0] + 0.05); leg.castShadow = true;
  return g;
}

// ---- The water thrown about: the wake laid down behind (a band of foam that widens and dies away, a line rolling out to each side), and spray off the hull. ----
const round = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), a = g.createRadialGradient(16, 16, 2, 16, 16, 15); a.addColorStop(0, '#fff'); a.addColorStop(0.5, 'rgba(255,255,255,0.75)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };      // a drop, soft at its edge
// Foam: blobs of white with holes between, going round without a seam.
const foam = () => {
  const c = document.createElement('canvas'), S = c.width = c.height = 128, g = c.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 620; i++) { const x = r() * S, y = r() * S, q = 1 + 5.5 * r() ** 2.5; g.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * r()})`; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + dx, y + dy, q * 0.7, q * 1.3, 0, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
export function createWake(scene) {
  const N = 72, LIFE = 9, ACROSS = 8, pos = new Float32Array(N * ACROSS * 3), col = new Float32Array(N * ACROSS * 4), uvs = new Float32Array(N * ACROSS * 2), idx = [], trail = [];
  for (let i = 0; i < N - 1; i++) for (const j of [0, 2, 3, 4, 6]) { const a = i * ACROSS + j, b = a + ACROSS; idx.push(a, b, a + 1, b, b + 1, a + 1); }     // the left line (0, 1 and a hair), the foam (2 to 5), the right line (6, 7)
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * ACROSS * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: foam(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; scene.add(mesh);
  const D = 150, at = new Float32Array(D * 3), vel = Array.from({ length: D }, () => [0, 0, 0, 9, 0]), dg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)), drops = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xeef7fb, size: 0.11, map: round(), transparent: true, opacity: 0.75, depthWrite: false })); drops.frustumCulled = false; drops.visible = false; scene.add(drops); let next = 0, last = null;
  return {
    mesh, drops, trail,
    // Where the stern is now; k: how hard it is pushing water about, 0 to 1.
    lay(x, z, y, heading, half, k) { if (k < 0.04) { if (last) { last = null; if (trail.length) trail[0].end = true; } return; } const now = { x, z, y, sx: Math.cos(heading), sz: -Math.sin(heading), half, k, t: 0, end: false }, was = last && trail[1];
      // The newest stays at the stern as it goes, until it is far enough from the one before to be left behind.
      if (last && was && Math.hypot(was.x - x, was.z - z) < 1.1) { Object.assign(last, now, { d: was.d + Math.hypot(was.x - x, was.z - z) }); return; }
      trail.unshift(last = { ...now, d: last ? last.d + Math.hypot(last.x - x, last.z - z) : Math.random() * 9 }); if (trail.length > N) trail.length = N; },
    drop(x, y, z, vx, vy, vz) { const i = next++ % D; at[i * 3] = x; at[i * 3 + 1] = y; at[i * 3 + 2] = z; vel[i] = [vx, vy, vz, 0, y - 0.3]; drops.visible = true; },
    // How high a wake is being crossed at (x, z), m: the lines of one laid a second and a half ago or more.
    height(x, z) { let h = 0; for (const p of trail) { if (p.t < 1.6) continue; const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) + Math.abs(dz) > 22) continue; const u = dx * p.sx + dz * p.sz, v = Math.hypot(dx - u * p.sx, dz - u * p.sz); if (v < 1 && Math.abs(Math.abs(u) - p.half - 1.15 * p.t) < 0.55) h = Math.max(h, 0.42 * p.k * Math.exp(-p.t / 7)); } return h; },
    clear() { trail.length = 0; last = null; mesh.visible = false; },
    // light: how bright the day is, 0 to 1.
    frame(dt, light = 1) {
      mesh.material.color.setRGB(0.93 * light, 0.97 * light, light); drops.material.color.copy(mesh.material.color);
      for (const p of trail) p.t += dt; while (trail.length && trail.at(-1).t > LIFE) trail.pop();
      mesh.visible = trail.length > 1;
      if (mesh.visible) {
        for (let i = 0; i < N; i++) {
          const p = trail[Math.min(i, trail.length - 1)], gone = i >= trail.length || p.end ? 0 : 1, a = p.t / LIFE, fade = gone * p.k * (1 - a) ** 1.4, foam = p.half * 0.75 + 0.5 * p.t ** 0.8, arm = p.half + 1.15 * p.t, w = 0.16 + 0.05 * p.t;
          [[-arm - w, 0], [-arm + w * 0.5, 1], [-foam, 0], [-foam * 0.55, 1.5], [foam * 0.55, 1.5], [foam, 0], [arm - w * 0.5, 1], [arm + w, 0]].forEach(([u, k], j) => { const o = i * ACROSS + j; pos[o * 3] = p.x + p.sx * u; pos[o * 3 + 1] = p.y + 0.035; pos[o * 3 + 2] = p.z + p.sz * u; uvs[o * 2] = u / 2.6; uvs[o * 2 + 1] = p.d / 3.4; col[o * 4] = col[o * 4 + 1] = col[o * 4 + 2] = 1; col[o * 4 + 3] = k * fade; });
        }
        geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.uv.needsUpdate = true;
      }
      if (drops.visible) { let any = false; for (let i = 0; i < D; i++) { const v = vel[i]; if (v[3] > 1.5) continue; v[3] += dt; v[1] -= 9.8 * dt; at[i * 3] += v[0] * dt; at[i * 3 + 1] += v[1] * dt; at[i * 3 + 2] += v[2] * dt; if (at[i * 3 + 1] < v[4]) { v[3] = 9; at[i * 3 + 1] = -999; } else any = true; } dg.attributes.position.needsUpdate = true; drops.visible = any; }
    },
  };
}
