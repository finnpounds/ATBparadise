// How the things a story chapter mends look (rules in repairs.js, places world.REPAIRS): the shed's door, the public repair stand, the
// path lamps, the trail signs, the footbridge's planks, the phone box and the station signal, each broken and mended; Murph on his
// recumbent; one glove; who and what turns up once a thing is mended; and the 4:10. Only what is there is drawn: with no REPAIRS on the map, nothing. Looks only,
// but for the phone box, the lamps, the signal and the pump room, which are solid.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { buildStand } from './itemMesh.js';
import { person, live } from './peopleMesh.js';
import { STATION } from './venues.js';
import { spread } from './bestride.js';
import { CHAPTER, fixed, mended, on, orderBook, partOf, murph, leavings, rubbish, props, smalls, kits } from './repairs.js';
import { westBench, DEPOT, BREAKER, WHEEL } from './firstday.js';
import { TRAIN } from './scenes.js';
import { shelf } from './cups.js';
import { createLongway } from './longwayMesh.js';
import { createTable } from './keysMesh.js';
import { createWren } from './wrenMesh.js';

const flat = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
export const box = (g, w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
export const rod = (g, r, len, color, x, y, z, rx = 0, rz = 0, sides = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, sides), flat(color)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; };
export const group = (...draw) => { const g = new THREE.Group(); draw.forEach(f => f(g)); bakeFlat(g); return g; };
// The top of the ground at (x, z), or of the water lying on it.
const top = (x, z) => { const y = world.height(x, z); return world.surfaceAt(x, z) !== 'water' ? y : Math.max(y, ...world.WATERS.filter(w => w.y - y < 3 && near(w, x, z)).map(w => w.y)); };
const near = (w, x, z) => { let hit = false; for (let i = 0, j = w.p.length - 2; i < w.p.length; j = i, i += 2) if (w.p[i + 1] > z !== w.p[j + 1] > z && x < (w.p[j] - w.p[i]) * (z - w.p[i + 1]) / (w.p[j + 1] - w.p[i + 1]) + w.p[i]) hit = !hit; return hit; };
// Words on a board: a plane with them painted on.
export function words(text, w, h, back = '#2f5d46', ink = '#f4f1e6') {
  const c = document.createElement('canvas'), H = 96, W = Math.round(H * w / h), q = c.getContext('2d');
  c.width = W; c.height = H;
  q.fillStyle = back; q.fillRect(0, 0, W, H);
  let size = 58; do q.font = `bold ${size}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`; while (q.measureText(text).width > W - 24 && --size > 14);
  q.fillStyle = ink; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, W / 2, H / 2 + 3);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }));
}
let halo = null;
export function glow(color, size) {
  if (!halo) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 64; const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); halo = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  return s;
}
const WOOD = 0xb08a57, POST = 0x6a5038, GREEN = 0x2f5d46, CREAM = 0xf0e6cc, IRON = 0x2c3034;
const plank = () => group(g => box(g, 0.28, 0.06, 2.1, WOOD));
// A canvas work glove lying palm down, a stripe round its cuff; the fingers a little curled, as gloves dry.
export function glove(stripe) {
  const C = 0xe2b93b;
  return group(g => {
    box(g, 0.1, 0.035, 0.11, C, 0, 0.02, 0);
    for (let i = 0; i < 4; i++) { box(g, 0.021, 0.026, 0.05, C, -0.037 + i * 0.0247, 0.02, 0.078, 0.1); box(g, 0.02, 0.024, 0.035, C, -0.037 + i * 0.0247, 0.011, 0.114 - Math.abs(i - 1.6) * 0.007, 0.55); }
    box(g, 0.026, 0.028, 0.07, C, 0.066, 0.018, 0.018, 0, 0.7);
    box(g, 0.108, 0.04, 0.05, 0xf0e2b8, 0, 0.021, -0.078);
    box(g, 0.111, 0.043, 0.018, stripe, 0, 0.021, -0.078);
  });
}
export const foldingChair = color => group(g => {
  for (const s of [-1, 1]) { rod(g, 0.013, 0.62, 0xb9bec4, s * 0.24, 0.24, 0, 0.75); rod(g, 0.013, 0.62, 0xb9bec4, s * 0.24, 0.24, 0, -0.75); rod(g, 0.013, 0.5, 0xb9bec4, s * 0.24, 0.66, -0.25, -0.22); }
  box(g, 0.48, 0.025, 0.42, color, 0, 0.44, 0, -0.06); box(g, 0.48, 0.34, 0.02, color, 0, 0.74, -0.27, -0.22);
});
// What is opened up in front of you at a repair (workorder.js `kit`), and shut again: +z is toward you.
const tooth = (g, r, color, x, y, z, n = 10) => { rod(g, r, 0.09, color, x, y, z, Math.PI / 2, 0, 16); rod(g, r * 0.3, 0.14, IRON, x, y, z, Math.PI / 2, 0, 8); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; box(g, r * 0.26, r * 0.26, 0.09, color, x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, a); } };
const toolbox = (g, x, z, ry) => { box(g, 0.44, 0.17, 0.2, 0xb8392e, x, 0.085, z, 0, ry); rod(g, 0.012, 0.3, 0xb9bec4, x, 0.25, z, Math.PI / 2, ry + Math.PI / 2); };
const housing = (g, open) => {       // a machine's case, its lid off and the gears showing
  for (const x of [-0.38, 0.38]) box(g, 0.12, 0.12, 0.5, IRON, x, 0.06, 0);
  box(g, 0.98, 0.86, 0.36, GREEN, 0, 0.55, -0.04); box(g, 1.04, 0.06, 0.46, IRON, 0, 1.0, -0.02);
  const lid = (x, y, z, rx, rz) => box(g, 0.8, 0.66, 0.03, 0x3d7559, x, y, z, rx, 0, rz);
  if (!open) { lid(0, 0.55, 0.16, 0, 0); for (const x of [-0.34, 0.34]) for (const y of [0.28, 0.82]) rod(g, 0.022, 0.03, 0xb9bec4, x, y, 0.18, Math.PI / 2, 0, 6); box(g, 0.3, 0.1, 0.01, CREAM, 0, 0.66, 0.18); return; }
  box(g, 0.8, 0.66, 0.01, 0x15191b, 0, 0.55, 0.145);
  tooth(g, 0.21, 0xc9a24a, -0.14, 0.56, 0.2); tooth(g, 0.12, 0x9aa0a6, 0.22, 0.46, 0.2, 7);
  lid(-0.74, 0.33, 0.02, -0.22, 0); toolbox(g, 0.78, 0.1, 0.5);
};
// Somebody a step talks to who isn't about anywhere else, for as long as they are wanted: off to one side of what is worked on. Shirt, legs, skin, hair, cap.
const STANDINS = {
  driver: [0x2f3e5c, 0x5b4a3a, 0xd9a57c, 0x8c8c8c, 0x4a4238],
};
const KITS = {
  case: housing,
  cradle: (g, open) => {             // where the Mesa Chair's counterweight hangs
    for (const x of [-0.5, 0.5]) { box(g, 0.11, 1.9, 0.11, IRON, x, 0.95, -0.1); box(g, 0.11, 0.08, 0.7, IRON, x, 0.04, -0.1); }
    box(g, 1.2, 0.12, 0.16, IRON, 0, 1.9, -0.1); rod(g, 0.16, 0.07, 0xc9a24a, 0, 1.72, -0.1, Math.PI / 2, 0, 14); rod(g, 0.015, 0.75, 0xb9bec4, 0.15, 1.36, -0.1);
    box(g, 0.62, 0.5, 0.34, 0x5b6066, open ? 0 : 0.15, open ? 0.25 : 0.76, -0.1, 0, open ? 0.2 : 0);
    if (open) toolbox(g, 0.82, 0.15, 0.4);
  },
  board: (g, open) => {              // a panel of the departures board, down where it can be got at
    for (const x of [-0.62, 0.62]) { box(g, 0.08, 1.6, 0.08, IRON, x, 0.8, -0.08); box(g, 0.08, 0.06, 0.56, IRON, x, 0.03, -0.08); }
    box(g, 1.4, 0.92, 0.12, 0x15191b, 0, 1.14, -0.06);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) if (!open || (r * 9 + i) % 4) box(g, 0.115, 0.16, 0.02, r % 2 ? 0x2b3136 : 0x343b41, -0.54 + i * 0.135, 1.44 - r * 0.2, 0.01), i % 5 !== 3 && box(g, 0.05, 0.08, 0.01, 0xf2d27a, -0.54 + i * 0.135, 1.44 - r * 0.2, 0.025);
    if (open) toolbox(g, 0.92, 0.12, 0.4);
  },
  pump: g => {
    box(g, 0.8, 0.12, 0.6, 0xa7a39a, 0, 0.06, 0); rod(g, 0.13, 0.95, 0x2f6f73, 0, 0.58, 0, 0, 0, 12); rod(g, 0.17, 0.08, IRON, 0, 1.08, 0, 0, 0, 12);
    rod(g, 0.05, 0.34, 0x2f6f73, 0, 0.82, 0.22, Math.PI / 2 + 0.25); rod(g, 0.02, 0.3, 0xb9bec4, 0, 1.24, 0); box(g, 0.72, 0.05, 0.05, IRON, -0.24, 1.36, 0, 0, 0, 0.3); box(g, 0.05, 0.4, 0.05, IRON, 0.1, 1.28, 0);
    rod(g, 0.16, 0.24, 0x8a9096, 0, 0.24, 0.42, 0, 0, 12);
  },
  bolts: (g, open) => {              // the foot of a lift's post: four big nuts, and the wrench that fits them
    box(g, 0.62, 0.05, 0.5, 0x8a8f94, 0, 0.03, -0.3); for (const x of [-0.24, 0.24]) for (const z of [-0.48, -0.14]) { rod(g, 0.022, open ? 0.24 : 0.14, 0xb9bec4, x, 0.12, z); rod(g, 0.055, 0.05, 0xc9a24a, x, open ? 0.2 : 0.08, z, 0, 0, 6); }
    if (!open) return; box(g, 0.05, 0.025, 0.62, 0xb8392e, 0.46, 0.05, 0.1, 0, 0.5); rod(g, 0.07, 0.03, 0xb8392e, 0.6, 0.05, 0.36, 0, 0, 8); toolbox(g, -0.7, 0.05, -0.4);
  },
  wheel: (g, open) => {              // a guide wheel down off its post, on two trestles; mended, only the trestles are left
    for (const x of [-0.42, 0.42]) { box(g, 0.08, 0.72, 0.08, WOOD, x, 0.35, -0.14, 0.2); box(g, 0.08, 0.72, 0.08, WOOD, x, 0.35, 0.14, -0.2); } box(g, 1.04, 0.07, 0.12, WOOD, 0, 0.72, 0);
    if (!open) return; rod(g, 0.3, 0.09, IRON, 0, 1.06, 0, Math.PI / 2, 0.16, 18); rod(g, 0.25, 0.11, 0xc9a24a, 0, 1.06, 0, Math.PI / 2, 0.16, 18); rod(g, 0.06, 0.16, IRON, 0, 1.06, 0, Math.PI / 2, 0.16, 8); toolbox(g, 0.8, 0.1, 0.5);
  },
  eye: (g, open) => {                // the switch that watches for dark, and the paper lantern somebody put over it
    rod(g, 0.04, 1.15, 0x8a8f94, 0, 0.57, 0); box(g, 0.34, 0.42, 0.18, 0x5b6066, 0, 1.28, 0); box(g, 0.4, 0.04, 0.24, IRON, 0, 1.51, 0); rod(g, 0.085, 0.05, open ? 0x3a3f42 : 0xffe9a8, 0, 1.34, 0.1, Math.PI / 2, 0, 14); box(g, 0.05, 0.1, 0.03, 0xb8392e, 0.09, 1.16, 0.1);
    const y = open ? 1.68 : 0.17, x = open ? 0 : 0.42; box(g, 0.24, 0.3, 0.24, 0xe6d3a4, x, y, 0); for (const k of [-0.15, 0.15]) box(g, 0.27, 0.02, 0.27, 0xa8743a, x, y + k, 0);
  },
  winch: (g, open) => {              // the ferry's, on its two posts, the rope off to the water; dug out, it winds
    for (const x of [-0.42, 0.42]) { box(g, 0.12, 0.95, 0.12, 0x6a4b32, x, 0.47, 0); box(g, 0.12, 0.1, 0.7, 0x6a4b32, x, 0.05, 0); }
    rod(g, 0.16, 0.7, 0xc9b28a, 0, 0.72, 0, 0, Math.PI / 2, 14); for (const x of [-0.33, 0.33]) rod(g, 0.26, 0.04, IRON, x, 0.72, 0, 0, Math.PI / 2, 16);
    rod(g, 0.03, 0.3, IRON, 0.62, 0.72, 0, 0, Math.PI / 2); box(g, 0.05, 0.4, 0.05, IRON, 0.76, 0.86, 0, 0, 0, 0.3);
    if (open) { for (const [x, z, r] of [[0, 0.1, 0.42], [-0.3, 0.3, 0.26], [0.35, 0.24, 0.22]]) { const m = rod(g, r, 0.3, 0xe0cda0, x, 0.1, z, 0, 0, 9); m?.scale?.set(1, 0.7, 1); } toolbox(g, 0.95, 0.35, 0.5); }
  },
  coil: (g, open) => {               // a long wet rope, laid down in rings; gone once it is on your shoulder
    if (!open) return; for (let i = 0; i < 5; i++) rod(g, 0.46 - i * 0.012, 0.045, i % 2 ? 0xbf9a5e : 0xd3b176, (i % 2) * 0.02, 0.03 + i * 0.045, 0, 0, 0, 18); rod(g, 0.24, 0.012, 0x4a3b28, 0, 0.236, 0, 0, 0, 18); rod(g, 0.022, 1.1, 0xd3b176, 0.75, 0.03, 0.42, Math.PI / 2, 1.0);
  },
  lamps: (g, open) => {              // a crate of tunnel lamps; mended, it is only the crate
    box(g, 0.9, 0.05, 0.5, WOOD, 0, 0.05, 0); for (const z of [-0.24, 0.24]) for (const y of [0.16, 0.34]) box(g, 0.9, 0.13, 0.03, WOOD, 0, y, z); for (const x of [-0.44, 0.44]) for (const y of [0.16, 0.34]) box(g, 0.03, 0.13, 0.5, WOOD, x, y, 0);
    if (open) for (const x of [-0.28, 0, 0.28]) { rod(g, 0.09, 0.06, IRON, x, 0.38, 0); rod(g, 0.07, 0.18, 0xffdf8a, x, 0.5, 0); rod(g, 0.09, 0.05, IRON, x, 0.61, 0); }
  },
};
// What people leave about once a repair has let them get somewhere (repairs.js leavings; right and ahead of where they stand).
const paper = (g, x, y, z, ry = 0) => box(g, 0.13, 0.004, 0.19, 0xf6f1e2, x, y, z, 0, ry);
const LEAVES = {
  cheese: g => {   // a plank on two boxes, wheels of cheese, a cowbell
    for (const x of [-0.6, 0.6]) box(g, 0.36, 0.44, 0.36, WOOD, x + 0.2, 0.22, 1.1, 0, x); box(g, 1.7, 0.05, 0.42, POST, 0.2, 0.47, 1.1);
    for (const [x, y, c] of [[-0.35, 0.56, 0xe3b94f], [-0.35, 0.7, 0xd9a93f], [0.12, 0.56, 0xe8c566]]) rod(g, 0.17, 0.12, c, x, y, 1.1, 0, 0, 16);
    box(g, 0.16, 0.11, 0.12, 0xf2d98a, 0.52, 0.55, 1.1, 0, 0.5); rod(g, 0.07, 0.13, 0xb98a2e, 0.82, 0.565, 1.08, 0, 0, 8); box(g, 0.06, 0.05, 0.02, 0x7a4a2a, 0.82, 0.65, 1.08);
  },
  sofa: g => {     // nobody knows how
    const C = 0xb5583a, D = 0x99462d;
    box(g, 2.0, 0.26, 0.86, D, -1.7, 0.29, 0.2); box(g, 2.0, 0.6, 0.24, C, -1.7, 0.62, -0.2, -0.1); for (const s of [-1, 1]) box(g, 0.24, 0.42, 0.88, C, -1.7 + s * 1.02, 0.44, 0.2);
    for (const s of [-0.45, 0.45]) box(g, 0.84, 0.15, 0.66, C, -1.7 + s, 0.48, 0.27); box(g, 0.36, 0.34, 0.12, 0xe8c547, -2.35, 0.7, 0.06, -0.3, 0, 0.3);
    for (const x of [-2.6, -0.8]) for (const z of [-0.12, 0.52]) rod(g, 0.035, 0.16, IRON, x, 0.08, z);
    box(g, 0.5, 0.3, 0.32, 0x3f77a8, -0.15, 0.15, 0.55, 0, 0.2); box(g, 0.52, 0.06, 0.34, CREAM, -0.15, 0.32, 0.55, 0, 0.2);
  },
  nets: g => {     // a net hung out to dry, floats, a basket
    for (const x of [-2.2, -0.2]) rod(g, 0.035, 1.5, POST, x, 0.75, 1.3); rod(g, 0.025, 2.2, POST, -1.2, 1.4, 1.3, 0, Math.PI / 2);
    for (let i = 0; i < 11; i++) rod(g, 0.007, 1.05, 0x4f8a7a, -2.1 + i * 0.18, 0.88, 1.32, 0, (i % 2 - 0.5) * 0.36, 4); for (let i = 0; i < 5; i++) rod(g, 0.007, 1.9, 0x4f8a7a, -1.2, 0.45 + i * 0.2, 1.32, 0, Math.PI / 2, 4);
    for (let i = 0; i < 4; i++) rod(g, 0.07, 0.12, i % 2 ? 0xd9622b : 0xf0e6cc, -1.9 + i * 0.45, 0.33, 1.34, 0, Math.PI / 2, 10);
    rod(g, 0.24, 0.3, 0xa87b4f, 0.85, 0.15, 0.7, 0, 0, 12); rod(g, 0.2, 0.05, 0x9aa7ae, 0.85, 0.3, 0.7, 0, 0, 12);
  },
  rag: g => { box(g, 0.3, 0.02, 0.24, 0xb8442f, 0.75, 0.02, 0.5, 0, 0.5); rod(g, 0.035, 0.13, 0xe0c040, 1.0, 0.065, 0.35, 0, 0, 10); rod(g, 0.006, 0.08, 0xe0c040, 1.0, 0.16, 0.35, 0, 0, 5); box(g, 0.44, 0.05, 0.3, IRON, 0.85, 0.03, 0.05, 0, 0.1); for (let i = 0; i < 4; i++) rod(g, 0.008, 0.16, 0xb9bec4, 0.72 + i * 0.08, 0.065, 0.05, Math.PI / 2, 0, 5); },
  reading: (g, chair) => { chair(-0.75, -0.1, 0.1, 0x7a4f8f); box(g, 0.36, 0.3, 0.36, WOOD, -1.3, 0.15, 0.05); box(g, 0.15, 0.03, 0.21, 0x2f6f8f, -1.3, 0.32, 0.05, 0, 0.3); rod(g, 0.036, 0.1, 0xf0e6cc, -1.4, 0.35, -0.08, 0, 0, 10); },
  chalk: g => { for (let i = 0; i < 9; i++) box(g, 0.26, 0.008, 0.09, 0xf4f4ee, -1.2 + i * 0.3, 0.012, 1.7, 0, (i % 3 - 1) * 0.06); rod(g, 0.013, 1.2, 0xe8e4d8, 1.75, 0.6, 1.7, 0, 0, 6); box(g, 0.3, 0.2, 0.01, 0xf2c531, 1.91, 1.08, 1.7); },
  bucket: g => { rod(g, 0.13, 0.28, 0xd8dcd8, 0.75, 0.14, 0.1, 0, 0, 12); box(g, 0.42, 0.42, 0.42, WOOD, -0.8, 0.21, -0.4, 0, 0.2); rod(g, 0.04, 0.24, 0x2f5d46, -0.8, 0.54, -0.4, 0, 0, 10); },
  chairs: (g, chair) => { chair(0.85, 0.05, -0.12, 0xc8553d); chair(-0.8, 0.0, 0.15, 0x3f77a8); },
  fire: (g, chair) => {
    for (let i = 0; i < 9; i++) { const a = i * 0.698; box(g, 0.2, 0.15, 0.17, i % 2 ? 0x8b8880 : 0x77746c, Math.sin(a) * 0.48, 0.07, 1.6 + Math.cos(a) * 0.48, 0, a); }
    for (let i = 0; i < 3; i++) rod(g, 0.045, 0.6, 0x3a2a1c, 0, 0.13, 1.6, Math.PI / 2 - 0.3, i * 1.05);
    for (const x of [-1.5, 1.5]) rod(g, 0.17, 1.5, POST, x, 0.17, 1.7, Math.PI / 2, 0, 9);
  },
  picnic: (g, chair) => { box(g, 1.7, 0.015, 1.3, 0xb8442f, 0, 0.02, 1.7, 0, 0.1); for (let i = 0; i < 3; i++) box(g, 0.2, 0.018, 1.3, CREAM, -0.55 + i * 0.55, 0.022, 1.7, 0, 0.1); box(g, 0.42, 0.24, 0.3, WOOD, 0.4, 0.15, 1.8, 0, 0.4); rod(g, 0.04, 0.26, 0x9aa0a6, -0.3, 0.16, 1.5); chair(2.3, 0.1, -0.15, 0x3f7358); chair(-1.0, 0, 0.12, 0x9a4a6a); },
  kegs: g => { for (const [x, y, z, r] of [[-1.3, 0.3, 0.2, 0], [-1.85, 0.3, 0.35, 0], [1.4, 0.24, 0.5, Math.PI / 2]]) { rod(g, 0.23, 0.6, 0x9a6a3a, x, y, z, r, 0, 12); for (const k of [-0.18, 0.18]) rod(g, 0.24, 0.04, IRON, x, r ? y : y + k, r ? z + k : z, r, 0, 12); } rod(g, 0.045, 0.13, 0xe8b84a, -1.3, 0.67, 0.2, 0, 0, 10); },
  loaves: g => { box(g, 1.3, 0.05, 0.5, WOOD, 0, 0.78, 1.0); for (const x of [-0.58, 0.58]) for (const z of [0.8, 1.2]) box(g, 0.05, 0.76, 0.05, POST, x, 0.38, z); for (let i = 0; i < 7; i++) rod(g, 0.065, 0.3, i % 2 ? 0xc98a45 : 0xb5752f, -0.48 + i * 0.16, 0.87, 0.98 + (i % 2) * 0.08, Math.PI / 2 - 0.05, 0, 8); },
  crates: g => { for (const s of [-0.2, 0.2]) rod(g, 0.022, 2.6, WOOD, 1.0 + s, 1.25, 0.9, 0.22); for (let i = 0; i < 8; i++) box(g, 0.4, 0.03, 0.05, WOOD, 1.0, 0.25 + i * 0.3, 0.68 + i * 0.066); for (const [x, z, y] of [[-1.1, 0.3, 0.15], [-1.6, 0.5, 0.15], [-1.3, 0.4, 0.45]]) { box(g, 0.46, 0.26, 0.34, 0xc9a06a, x, y, z, 0, x); for (let i = 0; i < 4; i++) rod(g, 0.05, 0.09, 0xf0a05a, x - 0.12 + (i % 2) * 0.24, y + 0.15, z - 0.07 + (i >> 1) * 0.14, 0, 0, 8); } },
  tubes: g => { for (const x of [-1.5, -0.4]) { rod(g, 0.03, 0.8, POST, x, 0.4, 0.75); rod(g, 0.03, 0.8, POST, x, 0.4, 1.15); box(g, 0.05, 0.05, 0.5, POST, x, 0.72, 0.95); } for (let i = 0; i < 8; i++) rod(g, 0.018, 1.7, i % 3 ? 0xaab0b6 : 0x8d9299, -0.95, 0.765 + (i >> 2) * 0.04, 0.78 + (i % 4) * 0.1, 0, Math.PI / 2, 8); },
  jar: (g, chair) => { rod(g, 0.07, 0.17, 0xcfe8d8, 0.7, 0.1, 0.5, 0, 0, 12); rod(g, 0.074, 0.03, 0xc9a24a, 0.7, 0.2, 0.5, 0, 0, 12); chair(-0.9, 0.1, 0.2, 0x8fb35a); },
  towel: (g, chair) => { box(g, 0.8, 0.012, 1.7, 0x3f77a8, -1.0, 0.02, 0.6, 0, 0.15); for (let i = 0; i < 4; i++) box(g, 0.8, 0.014, 0.16, CREAM, -1.0 + (i - 1.5) * 0.06, 0.022, 0.6 + (i - 1.5) * 0.42, 0, 0.15); chair(0.95, 0.1, -0.12, 0xc8553d); box(g, 0.26, 0.17, 0.09, 0xe0c040, 0.45, 0.09, 0.7, 0, -0.3); rod(g, 0.005, 0.4, 0xc9ced3, 0.55, 0.36, 0.7, 0.3, 0, 4); for (const x of [0.0, 0.3]) box(g, 0.1, 0.05, 0.24, 0x33363c, x - 0.4, 0.03, 1.5 + x, 0, x * 3); },
  pedals: g => { for (const [x, y, z, r] of [[-1.2, 0.2, 0.2, 0.1], [-1.75, 0.2, 0.35, -0.1], [-1.45, 0.6, 0.28, 0.3], [1.2, 0.2, 0.5, 0.2]]) { box(g, 0.5, 0.38, 0.4, 0xb98d55, x, y, z, 0, r); box(g, 0.52, 0.05, 0.42, WOOD, x, y + 0.1, z, 0, r); } for (let i = 0; i < 5; i++) { box(g, 0.1, 0.025, 0.09, i % 2 ? 0xc9ced3 : 0x33363c, 0.55 + (i % 3) * 0.2, 0.02, 0.9 + i * 0.13, 0, i); rod(g, 0.007, 0.07, 0xc9ced3, 0.62 + (i % 3) * 0.2, 0.02, 0.93 + i * 0.13, Math.PI / 2, i, 5); } },
  testbike: g => { box(g, 0.5, 0.42, 0.4, WOOD, -1.0, 0.21, 0.3, 0, 0.2); box(g, 0.2, 0.02, 0.28, 0xf6f1e2, -1.0, 0.435, 0.3, 0, 0.5); rod(g, 0.05, 0.02, 0xc9ced3, -0.86, 0.44, 0.18, 0, 0, 12); rod(g, 0.013, 1.5, 0xe8e4d8, 1.3, 0.75, 0.9, 0, 0, 6); box(g, 0.34, 0.22, 0.01, 0x2f8a4f, 1.48, 1.38, 0.9); },
  lanterns: g => { const C = [0xe8683a, 0xf2c531, 0xd0452f, 0xf0e6cc]; for (const x of [-2.2, 2.2]) rod(g, 0.03, 2.4, POST, x, 1.2, 1.4); rod(g, 0.008, 4.4, IRON, 0, 2.35, 1.4, 0, Math.PI / 2, 4); for (let i = 0; i < 6; i++) { rod(g, 0.13, 0.26, C[i % 4], -1.8 + i * 0.72, 2.12, 1.4, 0, 0, 10); rod(g, 0.06, 0.3, IRON, -1.8 + i * 0.72, 2.12, 1.4, 0, 0, 6); } },
  scoreboard: g => { for (const s of [-0.5, 0.5]) rod(g, 0.03, 1.7, POST, 1.3 + s, 0.85, 0.5, -0.1); box(g, 1.2, 0.8, 0.03, 0x24352c, 1.3, 1.25, 0.47, -0.1); for (let i = 0; i < 4; i++) { box(g, 0.4, 0.02, 0.01, 0xf4f4ee, 1.02, 1.5 - i * 0.16, 0.475, -0.1); for (let k = 0; k <= i % 3; k++) box(g, 0.02, 0.09, 0.01, 0xf4f4ee, 1.45 + k * 0.06, 1.5 - i * 0.16, 0.475, -0.1); } rod(g, 0.105, 0.02, 0xd97a1e, -0.9, 0.02, 0.6, 0, 0, 14); rod(g, 0.105, 0.02, 0x3f77a8, -1.05, 0.03, 0.75, 0, 0, 14); },
  shovels: g => { for (let i = 0; i < 4; i++) { rod(g, 0.017, 1.35, WOOD, 1.1 + i * 0.28, 0.78, 0.5, 0.06 * (i - 1)); box(g, 0.2, 0.27, 0.02, 0x7c8288, 1.1 + i * 0.28, 0.12, 0.5 - 0.03 * (i - 1)); } rod(g, 0.55, 0.5, 0x7a5636, -1.6, 0.12, 0.8, 0, 0, 9); rod(g, 0.3, 0.4, 0x86603c, -1.6, 0.42, 0.8, 0, 0, 8); },
  kettle: (g, chair) => { box(g, 0.4, 0.4, 0.4, IRON, 1.0, 0.2, 0.5); rod(g, 0.12, 0.16, 0xb8442f, 1.0, 0.49, 0.5, 0, 0, 12); rod(g, 0.02, 0.14, 0xb8442f, 1.15, 0.52, 0.5, 0, -0.8, 6); rod(g, 0.05, 1.1, IRON, 1.12, 0.9, 0.34, 0, 0, 8); chair(-0.95, 0.1, 0.2, 0xb8442f); },
  bags: g => { box(g, 0.5, 0.34, 0.2, 0x8a5a34, 0.7, 0.17, 0.1, 0, 0.2); box(g, 0.4, 0.26, 0.24, 0xb8442f, 0.72, 0.47, 0.1, 0, -0.1); box(g, 0.16, 0.03, 0.03, IRON, 0.72, 0.62, 0.1); },
};
const PROPS = {
  page: g => { paper(g, 0, 0.03, 0, 0.4); }, tin: g => { box(g, 0.19, 0.06, 0.13, 0x4f8a5b, 0, 0.03, 0, 0, 0.5); box(g, 0.195, 0.015, 0.135, 0xe0c040, 0, 0.066, 0, 0, 0.5); },
  basket: g => { box(g, 0.5, 0.26, 0.34, 0xc9a06a, 0, 0.14, 0, 0, 0.3); box(g, 0.52, 0.03, 0.36, 0xa87b4f, 0, 0.28, 0, 0, 0.3); box(g, 0.3, 0.012, 0.36, 0xb8442f, 0.02, 0.3, 0, 0, 0.3); },
  case: g => { box(g, 0.62, 0.42, 0.2, 0x2f7a4a, 0, 0.21, 0, 0, 0.3); box(g, 0.18, 0.04, 0.03, IRON, 0, 0.45, 0, 0, 0.3); for (const x of [-0.2, 0.2]) box(g, 0.04, 0.425, 0.205, 0x8a5a34, Math.cos(0.3) * x, 0.21, -Math.sin(0.3) * x, 0, 0.3); },
};
// The small things nobody asks for (repairs.js smalls) that want something to stand there: `yaw` is the way they face.
const SMALLS = {
  button: g => { rod(g, 0.045, 1.25, IRON, 0, 0.62, 0); box(g, 0.16, 0.24, 0.1, 0xe0c040, 0, 1.12, 0.05); rod(g, 0.035, 0.03, 0xb8442f, 0, 1.08, 0.11, Math.PI / 2, 0, 10); },
  bell: g => { box(g, 0.5, 0.12, 0.5, 0xa9a596, 0, 0.06, 0); for (const s of [-1, 1]) rod(g, 0.045, 1.5, CREAM, s * 0.26, 0.85, 0); box(g, 0.68, 0.08, 0.12, CREAM, 0, 1.62, 0); box(g, 0.8, 0.05, 0.34, GREEN, 0, 1.7, 0);
    rod(g, 0.05, 0.1, 0xb98a2e, 0, 1.5, 0); rod(g, 0.12, 0.16, 0xc99a38, 0, 1.38, 0, 0, 0, 12); rod(g, 0.17, 0.06, 0xc99a38, 0, 1.27, 0, 0, 0, 12); rod(g, 0.009, 0.42, 0xd8cba6, 0, 1.06, 0, 0, 0, 5); },
  board: g => { for (const s of [-1, 1]) rod(g, 0.035, 1.9, IRON, s * 0.55, 0.95, 0); box(g, 1.3, 0.62, 0.08, 0x1d2422, 0, 1.6, 0); box(g, 1.38, 0.06, 0.16, GREEN, 0, 1.94, 0); for (let i = 0; i < 3; i++) box(g, 1.14, 0.13, 0.02, 0x2f3936, 0, 1.78 - i * 0.18, 0.05); },
  depot: g => { box(g, 0.62, 0.42, 0.42, WOOD, 0, 0.21, 0); box(g, 0.54, 0.02, 0.34, 0x4a3826, 0, 0.415, 0); for (const y of [0.1, 0.32]) box(g, 0.64, 0.1, 0.44, 0xa07b4c, 0, y, 0); for (const s of [-1, 1]) rod(g, 0.03, 1.35, POST, s * 0.36, 0.67, -0.25); box(g, 1.02, 0.3, 0.04, WOOD, 0, 1.24, -0.2, 0, 0, 0.03); },
  scope: g => { rod(g, 0.05, 1.15, IRON, 0, 0.57, 0); rod(g, 0.13, 0.06, IRON, 0, 0.03, 0, 0, 0, 10); rod(g, 0.085, 0.62, GREEN, 0, 1.26, 0.04, Math.PI / 2 - 0.08, 0, 12); rod(g, 0.1, 0.05, 0xb98a2e, 0, 1.24, 0.36, Math.PI / 2 - 0.08, 0, 12); rod(g, 0.04, 0.12, IRON, 0, 1.28, -0.32, Math.PI / 2 - 0.08, 0, 8); },
};
// Murph's recumbent: a long low bike with a whip aerial and a milk crate of photocopies, on its stand.
function recumbent() {
  return group(g => {
    for (const [z, r] of [[-0.75, 0.33], [0.55, 0.23]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 6, 26), flat(0x1c1c1e)); t.rotation.y = Math.PI / 2; t.position.set(0, r + 0.02, z); t.castShadow = true; g.add(t); for (let i = 0; i < 6; i++) rod(g, 0.004, r * 2, 0xaab0b6, 0, r + 0.02, z, i * Math.PI / 6, 0, 4); }
    rod(g, 0.028, 1.75, 0xd97a1e, 0, 0.47, 0.05, Math.PI / 2 - 0.07); rod(g, 0.02, 0.42, 0xd97a1e, 0, 0.42, 0.51, 0.25); rod(g, 0.018, 0.55, 0xd97a1e, 0, 0.42, -0.5, Math.PI / 2 + 0.25);
    box(g, 0.36, 0.05, 0.36, IRON, 0, 0.55, -0.15, -0.15); box(g, 0.36, 0.6, 0.05, IRON, 0, 0.82, -0.42, -0.5);
    rod(g, 0.012, 0.5, 0x9aa0a6, 0, 0.8, 0.42, -0.5); rod(g, 0.012, 0.5, 0x9aa0a6, 0, 1.0, 0.3, 0, Math.PI / 2);
    rod(g, 0.07, 0.03, 0x9aa0a6, 0, 0.55, 0.92, 0, Math.PI / 2, 12); for (const s of [-1, 1]) box(g, 0.09, 0.02, 0.07, IRON, s * 0.13, 0.55 + s * 0.13, 0.92);
    for (const [w, h, d, x, z] of [[0.36, 0.26, 0.02, 0, -1.09], [0.36, 0.26, 0.02, 0, -0.75], [0.02, 0.26, 0.34, -0.18, -0.92], [0.02, 0.26, 0.34, 0.18, -0.92]]) box(g, w, h, d, 0x2b62a8, x, 0.88, z);
    for (let i = 0; i < 5; i++) box(g, 0.24, 0.04, 0.28, i % 2 ? 0xf3f1ea : 0xe6e2d4, (i % 3 - 1) * 0.02, 0.82 + i * 0.045, -0.92, 0, (i % 3 - 1) * 0.12);
    rod(g, 0.006, 2.3, 0xdadada, 0.17, 1.9, -1.08, 0, 0.03, 4); box(g, 0.26, 0.16, 0.01, 0xff7a1a, 0.27, 2.95, -1.08);
    rod(g, 0.012, 0.42, 0x9aa0a6, 0.14, 0.2, -0.15, 0, 0.45);
  });
}

export function createRepairMesh({ scene, state, litterMesh }) {
  const R = world.REPAIRS ?? {};
  const show = { door: null, tick: null, lamps: null, signal: null, lift: null, clock: null, wren: null, cups: null, turn: null, handset: null, table: null, smoke: null, bus: null, duck: null, sash: null };      // what a cutscene has them do meanwhile (scenes.js); null: as they are
  if (!CHAPTER) return { frame() {}, show };
  const all = [], lamps = [], signs = [], posts = [], planks = [];
  const put = (q, g, y = top(q.x, q.z)) => { g.position.set(q.x, y, q.z); g.rotation.y = q.yaw ?? 0; scene.add(g); all.push(g); return g; };
  const two = (q, shut, open) => { const a = put(q, shut), b = put(q, open); return ok => { a.visible = !ok; b.visible = ok; }; };

  // The shed's door: shut under two boards, or open against the wall. `yaw` is the way out of it.
  const door = (g, x, z, ry) => { const d = new THREE.Group(); for (let i = 0; i < 5; i++) box(d, 0.2, 2.05, 0.05, i % 2 ? 0x3f7358 : 0x376650, -0.4 + i * 0.205, 1.06, 0); for (const y of [0.4, 1.7]) box(d, 1.02, 0.12, 0.03, 0x2b503f, 0, y, 0.04); box(d, 0.05, 0.12, 0.08, 0xc9a24a, 0.4, 1.05, 0.05); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d); };
  const frame = g => { for (const s of [-1, 1]) box(g, 0.12, 2.25, 0.14, CREAM, s * 0.6, 1.12, 0); box(g, 1.32, 0.14, 0.14, CREAM, 0, 2.2, 0); };
  const hole = R.shed && put(R.shed, group(frame, g => { box(g, 1.09, 2.13, 0.04, 0x241d17, 0, 1.065, 0.045); box(g, 1.0, 0.03, 0.01, 0x5a4632, 0, 0.62, 0.068); box(g, 1.0, 0.03, 0.01, 0x5a4632, 0, 1.45, 0.068); for (const [x, y, w, h, c] of [[-0.3, 0.74, 0.22, 0.2, 0x4a3a2a], [0.12, 0.72, 0.3, 0.16, 0x3a4a44], [0.3, 1.53, 0.16, 0.14, 0x55402c], [-0.18, 1.56, 0.12, 0.2, 0x33403e]]) box(g, w, h, 0.01, c, x, y, 0.07); }));   // the dark inside, two shelves at the back of it: in front of the garage's own doors, which are blue
  const boards = R.shed && put(R.shed, group(g => { box(g, 1.5, 0.16, 0.03, WOOD, 0, 1.35, 0.13, 0, 0, 0.16); box(g, 1.5, 0.16, 0.03, WOOD, 0, 0.7, 0.13, 0, 0, -0.12); }));
  const leaf = R.shed && group(g => door(g, 0.51, 0, 0));      // hung on its left edge: shut, or right back against the wall
  if (leaf) { leaf.position.set(-0.51, 0, 0.05); hole.add(leaf); }
  const shed = R.shed && ((ok, k = +ok) => { boards.visible = !ok; leaf.rotation.y = -(Math.PI - 0.1) * k; leaf.position.z = 0.1 + 0.03 * k; });
  if (R.shed) { const w = words(DEPOT.shed, 1.7, 0.26); w.position.set(R.shed.x + Math.sin(R.shed.yaw) * 0.09, world.height(R.shed.x, R.shed.z) + 2.82, R.shed.z + Math.cos(R.shed.yaw) * 0.09); w.rotation.y = R.shed.yaw; scene.add(w); }

  // The order wall: a board beside the door with a card an order, each stamped green once it is done.
  const wall = R.shed && put(R.shed, group(g => { box(g, 1.5, 0.84, 0.03, 0xa87b4f, 2.35, 1.56, 0.06); }, g => { for (let i = 0; i < 8; i++) box(g, 0.27, 0.32, 0.01, 0xf6f1e2, 1.83 + (i % 4) * 0.345, 1.75 - (i >> 2) * 0.385, 0.082, 0, 0, (i * 7 % 5 - 2) * 0.03); }));
  const stamps = !wall ? [] : Array.from({ length: 8 }, (_, i) => { const x = 1.83 + (i % 4) * 0.345, y = 1.73 - (i >> 2) * 0.385, m = group(g => { box(g, 0.035, 0.1, 0.012, 0x2f8a4f, x - 0.045, y - 0.02, 0.092, 0, 0, 0.75); box(g, 0.035, 0.2, 0.012, 0x2f8a4f, x + 0.035, y + 0.02, 0.092, 0, 0, -0.6); }); wall.add(m); return m; });

  // The shelf of cups over the milk crates (cups.js): one for each repair somebody had a cup of tea over, here or on another island, and one more. Nine to a shelf, the next shelf over it; four shelves at most, wider then.
  const rack = R.shed && new THREE.Group(), hung = [];
  const cupsOut = (done, far) => {
    const list = shelf(done, state.work?.cup, far), key = list.length; if (rack.userData.n === key) return; rack.userData.n = key;
    for (const m of hung.splice(0)) { m.removeFromParent(); m.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
    rack.visible = key > 0; if (!key) return;
    const wide = Math.max(9, Math.ceil(list.length / 4)), half = (wide - 1) / 2 * 0.11, g = group(k => { for (let r = 0; r < list.length; r += wide) { const y = r / wide * 0.2; box(k, half * 2 + 0.14, 0.025, 0.15, WOOD, 0, y, 0); for (const s of [0.04 - half, half - 0.04]) box(k, 0.025, 0.11, 0.11, POST, s, y - 0.065, -0.015); } }, k => list.forEach((c, i) => {
      const x = half - i % wide * 0.11, up = Math.floor(i / wide) * 0.2; rod(k, 0.039, 0.085, c.color, x, up + 0.055, 0.01, 0, 0, 12); rod(k, 0.0345, 0.004, 0x5a4636, x, up + 0.0975, 0.01, 0, 0, 12); if (c.rim) rod(k, 0.0405, 0.009, c.rim, x, up + 0.094, 0.01, 0, 0, 12); if (c.band) rod(k, 0.0402, 0.017, c.band, x, up + 0.056, 0.01, 0, 0, 12); if (c.rim) rod(k, 0.036, 0.012, 0x5a4636, x, up + 0.094, 0.01, 0, 0, 12);
      box(k, 0.01, 0.045, 0.012, c.color, x, up + 0.055, 0.071, 0, 0, 0); for (const y of [0.036, 0.074]) box(k, 0.01, 0.01, 0.03, c.color, x, up + y, 0.06); }));
    g.position.x = 0.44 - half; rack.add(g); hung.push(g); // it widens away from the peg board
  };
  if (rack) { const [x, z] = world.GARAGE.shed.bench, [fx, fz] = world.GARAGE.face; rack.position.set(x - fz * 1.38 - fx * 0.3, world.height(x, z) + 1.3, z + fx * 1.38 - fz * 0.3); rack.rotation.y = Math.atan2(fx, fz); rack.visible = false; scene.add(rack); }

  // The public repair stand, over on its side or bolted up, its tray on the pole and a pump beside it.
  const rig = g => { g.add(buildStand()); box(g, 0.3, 0.04, 0.2, 0x8d9299, 0.36, 0.95, -0.03); };
  const stand = R.stand && two(R.stand, group(g => { const s = new THREE.Group(); rig(s); s.rotation.z = -Math.PI / 2 + 0.06; s.position.set(-0.6, 0.36, 0); g.add(s); for (let i = 0; i < 3; i++) rod(g, 0.018, 0.05, 0xb9bec4, 0.5 + i * 0.13, 0.02, 0.2 - i * 0.17, 1.4); }),
    group(rig, g => { rod(g, 0.03, 0.62, 0xd0452f, -0.35, 0.34, -0.2); rod(g, 0.014, 0.3, IRON, -0.35, 0.68, -0.2, 0, Math.PI / 2); box(g, 0.24, 0.03, 0.12, IRON, -0.35, 0.015, -0.2); }));

  // The path lamps: an iron post with a crook and a glass that is dark until a bike light has been past.
  for (const q of R.lamps ?? []) {
    const g = put(q, group(g => { rod(g, 0.05, 2.7, IRON, 0, 1.35, 0); rod(g, 0.09, 0.3, IRON, 0, 0.15, 0); rod(g, 0.03, 0.5, IRON, 0, 2.7, 0.22, Math.PI / 2); rod(g, 0.17, 0.06, IRON, 0, 2.68, 0.42); }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0x4a4d4a })), h = glow(0xffc46a, 1.6);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: h.material.map, color: 0xffb45a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    bulb.position.set(0, 2.58, 0.42); h.position.copy(bulb.position); pool.position.set(0, 0.12, 0.6);
    g.add(bulb, h, pool);
    lamps.push({ bulb, h, pool });
    world.addSolid(q.x, q.z, 1, 0, 0.08, 0.08);
  }
  // The trail signs: on the grass, or stood up. Pointed at one end: they say which way.
  for (const q of R.signs ?? []) {
    const make = () => { const g = new THREE.Group(), b = words(q.name, 1.5, 0.34); g.add(group(k => { rod(k, 0.06, 1.9, POST, 0, 0.95, 0); box(k, 1.56, 0.4, 0.05, WOOD, 0, 1.62, 0.07); box(k, 0.283, 0.283, 0.05, WOOD, 0.78, 1.62, 0.07, 0, 0, Math.PI / 4); })); b.position.set(0, 1.62, 0.105); g.add(b); return g; };
    const up = put(q, make()), down = put(q, new THREE.Group()), lying = make();
    lying.rotation.set(-Math.PI / 2 + 0.08, 0, 0.5); lying.position.y = 0.07;
    down.add(lying);
    signs.push(ok => { up.visible = ok; down.visible = !ok; }); posts.push(up);
  }
  // The planks, floating in the shallows, and the one on your shoulder.
  for (const q of R.planks ?? []) { const g = put(q, plank(), top(q.x, q.z) + 0.02); planks.push(g); g.userData.y = g.position.y; }
  const carried = plank(); carried.visible = false; scene.add(carried);

  // The phone box: cream and green, glazed on three sides, open in front (its way out is `yaw`); the hook empty, or not.
  const booth = R.phone && put(R.phone, group(g => {
    box(g, 1, 0.1, 1, 0x8f8a7e, 0, 0.05, 0); box(g, 1.08, 0.16, 1.08, GREEN, 0, 2.4, 0); box(g, 0.8, 0.1, 0.8, GREEN, 0, 2.52, 0);
    for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) box(g, 0.09, 2.3, 0.09, GREEN, x, 1.2, z);
    for (const y of [0.35, 0.95, 1.55, 2.1]) { box(g, 0.86, 0.05, 0.04, CREAM, 0, y, -0.45); for (const s of [-1, 1]) box(g, 0.04, 0.05, 0.86, CREAM, s * 0.45, y, 0); }
    box(g, 0.34, 0.46, 0.14, IRON, 0, 1.35, -0.36); box(g, 0.2, 0.07, 0.02, 0xc9ced3, 0.03, 1.21, -0.28); rod(g, 0.092, 0.012, CREAM, 0.045, 1.42, -0.285, Math.PI / 2, 0, 22); rod(g, 0.034, 0.02, 0xc9a24a, 0.045, 1.42, -0.283, Math.PI / 2, 0, 14); for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.52; rod(g, 0.0125, 0.004, IRON, 0.045 + Math.sin(a) * 0.066, 1.42 + Math.cos(a) * 0.066, -0.2775, Math.PI / 2, 0, 8); } box(g, 0.05, 0.05, 0.08, 0xc9ced3, -0.12, 1.5, -0.27);
  }));
  const handset = booth && group(g => { box(g, 0.05, 0.24, 0.05, 0x141416, -0.12, 1.42, -0.2); for (const y of [1.32, 1.52]) box(g, 0.07, 0.06, 0.08, 0x141416, -0.12, y, -0.22); });
  const wire = booth && group(g => { rod(g, 0.008, 0.45, 0x141416, -0.08, 1.02, -0.26, 0.1, 0, 5); });
  if (booth) { booth.add(handset, wire); const w = words('TELEPHONE', 0.8, 0.13, '#f0e6cc', '#2f5d46'); w.position.set(0, 2.4, 0.545); booth.add(w); world.addSolid(R.phone.x, R.phone.z, 1, 0, 0.45, 0.45); }

  // The station signal: a post, a ladder up it, and a lamp that has been red for years.
  const signal = R.signal && put(R.signal, group(g => { rod(g, 0.07, 3.6, CREAM, 0, 1.8, 0); rod(g, 0.09, 0.5, IRON, 0, 0.25, 0); box(g, 0.34, 0.7, 0.16, IRON, 0, 3.35, 0.08); box(g, 0.42, 0.05, 0.24, IRON, 0, 3.74, 0.12); for (const s of [-1, 1]) rod(g, 0.012, 2.7, IRON, s * 0.13, 1.55, -0.16, 0, 0, 5); for (let i = 0; i < 8; i++) box(g, 0.26, 0.015, 0.015, IRON, 0, 0.4 + i * 0.33, -0.16); }));
  const eye = signal && new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), new THREE.MeshBasicMaterial({ color: 0xff3322 })), shine = signal && glow(0xff3322, 1.1);
  if (signal) { eye.position.set(0, 3.4, 0.175); shine.position.set(0, 3.4, 0.24); signal.add(eye, shine); world.addSolid(R.signal.x, R.signal.z, 1, 0, 0.1, 0.1); }

  // The little lift's breaker: a yellow box on two posts with a red lever as long as your arm, a lamp on top that is red until the lift runs,
  // and a board beside it. The lever thrown before the chain is on goes up, and drops back. And the wheel at the top that the chain comes off.
  const breaker = BREAKER && put(BREAKER, group(g => {
    for (const x of [-0.42, 0.42]) box(g, 0.09, 1.9, 0.09, IRON, x, 0.95, -0.1);
    box(g, 1.02, 1.05, 0.3, 0xf2c531, 0, 1.2, 0); box(g, 1.1, 0.06, 0.38, IRON, 0, 1.76, 0); box(g, 0.26, 0.84, 0.02, 0x15191b, 0, 1.2, 0.155);
    for (let i = 0; i < 6; i++) box(g, 0.09, 0.13, 0.01, IRON, -0.42 + i * 0.17, 0.74, 0.156, 0, 0, -0.5);
    rod(g, 0.05, 0.5, IRON, -0.3, 0.4, -0.1); rod(g, 0.07, 0.08, IRON, 0, 1.83, 0);
  }));
  const lever = breaker && group(g => { box(g, 0.07, 0.46, 0.06, 0xb9bec4, 0, 0.23, 0); rod(g, 0.055, 0.3, 0xd0342a, 0, 0.47, 0.02, 0, Math.PI / 2, 12); rod(g, 0.07, 0.1, IRON, 0, 0, 0, Math.PI / 2, 0, 12); });
  const alarm = breaker && new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3322 })), flare = breaker && glow(0xff3322, 1.3), notice = breaker && new THREE.Group();
  let thrown = null, threw = -9, swing = 0;                  // the lift's step as last seen, when the lever was thrown, and how far up it is
  if (breaker) {
    const say = (text, w, h, x, y, z, back, ink, to = breaker) => { const m = words(text, w, h, back, ink); m.position.set(x, y, z); to.add(m); };
    say('LIFT BREAKER', 1.3, 0.26, 0, 2.2, 0.02, '#c8342a', '#fff8e6'); say('ON', 0.2, 0.11, 0.3, 1.52, 0.157, '#f2c531', '#15191b'); say('OFF', 0.22, 0.11, 0.3, 0.92, 0.157, '#f2c531', '#15191b');
    breaker.add(group(g => { for (const x of [-0.5, 0.5]) box(g, 0.05, 0.75, 0.05, IRON, x, 2.05, -0.03); box(g, 1.34, 0.3, 0.02, IRON, 0, 2.2, 0); }));
    lever.position.set(0, 1.2, 0.2); alarm.position.set(0, 1.95, 0.05); flare.position.set(0, 1.95, 0.14); breaker.add(lever, alarm, flare);
    notice.add(group(g => { for (const x of [-0.4, 0.4]) box(g, 0.06, 1.0, 0.06, WOOD, x, 0.48, -0.03, -0.14); })); say('LIFT NOT RUNNING', 1.0, 0.36, 0, 0.78, 0.04, '#f0e6cc', '#8c3b2e', notice); notice.children.at(-1).rotation.x = -0.14;
    notice.position.set(1.35, 0, 0.35); notice.rotation.y = 0.25; breaker.add(notice);
    world.addSolid(BREAKER.x, BREAKER.z, Math.cos(BREAKER.yaw), Math.sin(BREAKER.yaw), 0.5, 0.15);
  }
  const link = (g, x, y, a) => box(g, 0.1, 0.05, 0.06, 0x2a2e31, x, y, 0.13, 0, 0, a);
  const gears = g => {
    for (const x of [-0.75, 0.75]) box(g, 0.12, 1.75, 0.12, GREEN, x, 0.87, -0.12); box(g, 1.62, 0.12, 0.14, GREEN, 0, 1.72, -0.12); box(g, 1.62, 0.12, 0.3, IRON, 0, 0.06, -0.08);
    tooth(g, 0.5, 0xe0a83a, -0.2, 1.05, 0.05, 16); tooth(g, 0.17, 0xb9bec4, 0.52, 0.5, 0.05, 8);
    box(g, 1.4, 0.05, 0.05, GREEN, 0, 1.05, -0.12); box(g, 0.05, 0.9, 0.05, GREEN, 0.52, 0.5, -0.12);
  };
  const wheel = WHEEL && two(WHEEL, group(gears, g => {      // the chain off: over the edge of the big wheel, down in a heap
    for (let i = 0; i < 9; i++) link(g, -0.62 - Math.sin(i * 1.9) * 0.012, 1.32 - i * 0.105, Math.PI / 2 + (i % 2 ? 0.12 : -0.12));
    for (let i = 0; i < 22; i++) box(g, 0.1, 0.05, 0.06, 0x2a2e31, -0.55 + Math.sin(i * 2.4) * (0.1 + i * 0.011), 0.15 + (i % 3) * 0.035, 0.28 + Math.cos(i * 2.4) * (0.06 + i * 0.008), 0, i * 1.3, 0);
  }), group(gears, g => {                                    // and on: round the big one, down to the small one and back
    const A = [-0.2, 1.05, 0.555], B = [0.52, 0.5, 0.22], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), o = Math.acos((A[2] - B[2]) / d), P = (c, a) => [c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2]];
    for (let a = th + o; a <= th - o + Math.PI * 2 + 0.01; a += 0.19) link(g, ...P(A, a), a + Math.PI / 2);
    for (let a = th - o; a <= th + o + 0.01; a += 0.42) link(g, ...P(B, a), a + Math.PI / 2);
    for (const k of [1, -1]) { const [x, y] = P(A, th + o * k), [u, v] = P(B, th + o * k), n = 5; for (let i = 1; i < n; i++) link(g, x + (u - x) * i / n, y + (v - y) * i / n, Math.atan2(v - y, u - x)); }
  }));
  if (wheel) world.addSolid(WHEEL.x, WHEEL.z, Math.cos(WHEEL.yaw), Math.sin(WHEEL.yaw), 0.8, 0.15);

  // The pump room (`room` of a chapter): a stone front let into a bank with turf over it, a small door, a pipe out of the wall and
  // off underground, and steam from the vent, since the kettle in there is always on.
  const room = CHAPTER.room?.(), steam = [];
  if (room) {
    const g = put(room, group(g => {
      const turf = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10, Math.PI, Math.PI), flat(0x6f8a4a)); turf.scale.set(2.15, 2.65, 2.9); turf.position.set(0, -0.15, -0.1); turf.castShadow = true; g.add(turf);
      const cut = new THREE.Mesh(new THREE.CircleGeometry(1, 20), flat(0x5f7a40)); cut.scale.set(2.15, 2.65, 1); cut.position.set(0, -0.15, -0.1); g.add(cut);   // the turf's edge, behind the stones
      const STONE = [0x9b968a, 0x8b867b, 0xa9a497, 0x7f7a70];
      for (let r = 0; r < 9; r++) {   // courses of stone, shorter to the top, open where the door is
        const y = -1.3 + r * 0.42, half = r < 5 ? 1.75 : 1.75 - (r - 4) * 0.27, n = 6;
        for (let i = 0; i < n; i++) { const w = 2 * half / n, x = -half + w * (i + 0.5) + (r % 2 ? 0.07 : -0.07); if (y < -0.2 || y > 1.85 || Math.abs(x) > 0.62) box(g, w - 0.03, 0.4, 0.42 + (i * 5 + r * 3) % 4 * 0.03, STONE[(i * 7 + r * 5) % 4], x, y, 0); }
      }
      box(g, 1.5, 0.22, 0.52, 0xb5b0a3, 0, 1.84, 0.02); box(g, 1.5, 0.5, 1.3, 0xa9a497, 0, -0.21, 0.75);   // lintel and step
      for (const s of [-1, 1]) box(g, 0.2, 1.75, 0.34, 0x8b867b, s * 0.53, 0.88, 0);
      for (let i = 0; i < 4; i++) box(g, 0.215, 1.68, 0.05, i % 2 ? 0x3f7358 : 0x376650, -0.325 + i * 0.217, 0.88, 0.05);
      for (const y of [0.4, 1.4]) box(g, 0.84, 0.09, 0.03, IRON, 0, y, 0.09);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14), flat(0xb98a2e)); ring.position.set(0, 1.12, 0.1); g.add(ring);
      rod(g, 0.09, 0.7, 0x8d4a32, 1.1, 0.62, 0.45, Math.PI / 2, 0, 10); rod(g, 0.09, 1.5, 0x8d4a32, 1.1, -0.1, 0.8, 0, 0, 10); rod(g, 0.12, 0.08, IRON, 1.1, 0.3, 0.8, 0, 0, 10);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 16), flat(0xb8442f)); wheel.position.set(1.1, 0.9, 0.5); wheel.rotation.x = Math.PI / 2; g.add(wheel); rod(g, 0.014, 0.25, IRON, 1.1, 0.78, 0.5); box(g, 0.27, 0.02, 0.02, 0xb8442f, 1.1, 0.9, 0.5);
      rod(g, 0.075, 1.4, IRON, -1.05, 2.35, -0.9, 0, 0, 10); rod(g, 0.13, 0.07, IRON, -1.05, 3.08, -0.9, 0, 0, 10);   // the vent
    }), room.y);
    const w = words(room.sign, 0.95, 0.15, '#f0e6cc', '#2f5d46'); w.position.set(0, 1.84, 0.29); g.add(w);
    for (let i = 0; i < 4; i++) { const p = glow(0xffffff, 0.4); p.material.blending = THREE.NormalBlending; g.add(p); steam.push(p); }
    world.addSolid(room.x - Math.sin(room.yaw) * 1.1, room.z - Math.cos(room.yaw) * 1.1, Math.cos(room.yaw), Math.sin(room.yaw), 1.9, 1.3);
  }

  for (const q of smalls()) if (q.prop) {
    const g = put({ ...q.at, yaw: q.at.yaw + (q.prop === 'board' ? Math.PI : 0) }, group(SMALLS[q.prop]));
    if (q.prop === 'board') { const w = words('SOON', 0.7, 0.16, '#f2c531', '#1d2422'); w.position.set(0, 1.78, 0.062); g.add(w); }
    if (q.sign) { const w = words(q.sign, 0.94, 0.22, '#f0e6cc', '#8c3b2e'); w.position.set(0, 1.24, -0.175); w.rotation.z = 0.03; g.add(w); }
    world.addSolid(q.at.x, q.at.z, Math.cos(g.rotation.y), Math.sin(g.rotation.y), q.prop === 'board' ? 0.6 : 0.2, 0.1);
  }

  // The town clock's four faces, high on its tower, one to each wind, all at ten past four. A side's first order done, that face runs, a
  // little wrong in a way of its own; the clock mended, they agree. Only in a game on the chapter (theclock.js).
  const tower = CHAPTER.faces && on(state) && world.BUILDINGS.find(b => b.x === CHAPTER.tower[0] && b.z === CHAPTER.tower[1]), dials = [];
  if (tower) {
    const y = world.height(tower.x, tower.z) + tower.h - 2.3, w = tower.w / 2, hand = (size, thick) => { const pin = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(thick, size, 0.05), flat(IRON)); m.position.y = size * 0.4; pin.add(m); return pin; };
    for (const [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {       // north, east, south, west: +x is east and +z south
      const g = new THREE.Group(), hour = hand(0.95, 0.15), minute = hand(1.4, 0.1);
      g.add(group(k => { rod(k, 1.75, 0.12, IRON, 0, 0, 0, Math.PI / 2, 0, 28); rod(k, 1.62, 0.16, CREAM, 0, 0, 0, Math.PI / 2, 0, 28); for (let i = 0; i < 12; i++) box(k, i % 3 ? 0.07 : 0.12, i % 3 ? 0.2 : 0.34, 0.03, IRON, Math.sin(i * Math.PI / 6) * 1.36, Math.cos(i * Math.PI / 6) * 1.36, 0.09, 0, 0, -i * Math.PI / 6); }));
      hour.position.z = 0.13; minute.position.z = 0.18; g.add(hour, minute);
      g.position.set(tower.x + dx * (w + 0.05), y, tower.z + dz * (w + 0.05)); g.rotation.y = Math.atan2(dx, dz);
      scene.add(g); dials.push({ hour, minute });
    }
  }
  if (tower && CHAPTER.door) {   // the way in at its foot: up the stairs to the works
    const [x, z, a] = CHAPTER.door().stand, g = group(k => { box(k, 1.5, 2.5, 0.12, 0x8c8e89, 0, 1.25, 0); box(k, 1.15, 2.2, 0.06, GREEN, 0, 1.1, 0.06); for (const s of [-1, 1]) for (const y of [0.6, 1.55]) box(k, 0.42, 0.72, 0.03, 0x3d7559, s * 0.27, y, 0.1); rod(k, 0.035, 0.06, 0xc9a24a, 0.46, 1.08, 0.12, Math.PI / 2); box(k, 1.7, 0.12, 0.4, 0x8c8e89, 0, 0.06, 0.2); });
    g.position.set(x + Math.sin(a) * 0.8, world.height(x, z), z + Math.cos(a) * 0.8); g.rotation.y = a + Math.PI; scene.add(g);
  }
  const FOUR_TEN = 250, WRONG = [m => m + 4, m => m + 195 + 25 * Math.sin(m / 40), m => m * 0.94, m => FOUR_TEN - m];   // four minutes fast; odd; slow; backwards
  const tell = () => dials.forEach((d, i) => {
    const m = (state.clock ?? 12.5) * 60, right = fixed(state, CHAPTER.clock), wrong = fixed(state, CHAPTER.faces[i]) ? WRONG[i](m) : FOUR_TEN, c = show.clock;
    let at = right ? m : wrong;
    // A cutscene has them get there: { k: 0 to 1 }, all four from where they were; with a `face`, only that one, from ten past four.
    if (c && (c.face ?? i) === i) { const from = c.face === undefined ? wrong : FOUR_TEN; at = from + (at - from) * c.k; }
    d.minute.rotation.z = -at / 60 * Math.PI * 2; d.hour.rotation.z = -at / 720 * Math.PI * 2;
  });

  // Murph, by the last thing mended.
  const him = new THREE.Group(), bikeHis = recumbent(), body = person([0x8a8f3c, 0x5b4a3a, 0xd9a57c, 0x8c8c8c, 0xd97a1e]);
  bikeHis.position.set(1.05, 0, -0.5); bikeHis.rotation.y = 0.5; him.add(body, bikeHis); live(body, 0.016, { x: 0, y: 0, z: 0, face: 0 }); him.visible = false; scene.add(him);

  // One glove, yellow, over the back of the bench that looks most nearly west (Finn, 2026-12-22: "single gloves ... mysteriously
  // around"). Nobody says a word about it.
  const bench = world.REPAIRS && westBench();
  if (bench) {   // the bench as sightMesh.js draws it
    const s = Math.sin(bench.a), c = Math.cos(bench.a), x = bench.x - s * 0.275 + c * 0.45, z = bench.z - c * 0.275 - s * 0.45, g = glove(0xb8892a);
    g.position.set(x, world.height(x, z) + 0.92, z); g.rotation.set(1.42, bench.a, 0, 'YXZ'); scene.add(g);
  }
  // What people brought with them, the things they lost, and rubbish.
  const kept = new Map(), bits = new Map(), lost = new Map(), opened = new Map();
  const sync = (map, list, key, make) => {
    const want = new Set(list.map(key));
    for (const [k, g] of map) if (!want.has(k)) { scene.remove(g); map.delete(k); }
    for (const q of list) if (!map.has(key(q))) { const g = make(q); scene.add(g); map.set(key(q), g); }
  };
  const leaving = ({ leaves, at: [x, z, a] }) => {
    const g = new THREE.Group(), chairs = [], s = Math.sin(a), c = Math.cos(a), base = world.height(x, z);
    LEAVES[leaves]?.(g, (r, f, turn, color) => { const k = foldingChair(color); k.position.set(r, 0, f); k.rotation.y = turn; chairs.push(k); });
    for (const m of [...g.children, ...chairs]) m.position.y += world.height(x + c * m.position.x + s * m.position.z, z - s * m.position.x + c * m.position.z) - base;   // each on the ground where it is
    bakeFlat(g);
    if (chairs.length) g.add(...chairs);
    g.position.set(x, base, z); g.rotation.y = a;
    return g;
  };

  const table = createTable({ scene, state });                                              // on Little Ringham: the chairs that have come home (keys.js)
  const island = on(state) ? createLongway({ scene, state, show }) : null;   // a side island's own things (chapter four)
  const wren = on(state) && CHAPTER.n === 4 && !CHAPTER.outer ? createWren({ scene, state }) : null;       // and, at the last of them, Wren
  let was = '';
  function dress() {
    const p = id => on(state) ? partOf(state, id) : {}, ok = id => fixed(state, id);
    shed?.(ok('shed'));
    if (rack) cupsOut(show.cups ?? (on(state) ? mended(state) : []), state.cups);
    if (wall) { const book = orderBook(state); wall.visible = book.length > 0 && ok('shed'); stamps.forEach((m, i) => { m.visible = !!book[i]?.done; }); }
    stand?.(ok('stand') || !!p('stand').up);
    wheel?.(ok('lift') || (p('lift').step ?? 0) >= 2);
    signs.forEach((f, i) => f(ok('signs') || (p('signs').had ?? []).includes(i)));
    planks.forEach((g, i) => { g.visible = !ok('bridge') && !(p('bridge').got ?? []).includes(i); });
    if (handset) { handset.visible = ok('phone'); wire.visible = !handset.visible; }
    if (signal) { const c = ok('signal') || p('signal').green ? 0x39e07a : 0xff3322; eye.material.color.setHex(c); shine.material.color.setHex(c); }
    sync(kept, [...leavings(state).filter(q => q.leaves), ...(spread.at ? [{ id: `best${spread.at}`, leaves: 'picnic', at: spread.at }] : [])], q => q.id, leaving);
    sync(lost, props(state), q => q.id, q => { const g = group(PROPS[q.prop]); g.position.set(q.x, top(q.x, q.z), q.z); return g; });
    sync(opened, kits(state), q => `${q.id}${q.open}`, q => { const g = group(k => KITS[q.kind]?.(k, q.open)), him = q.open && STANDINS[q.kind]; if (him) { const m = person(him); live(m, 0.016, { x: 0, y: 0, z: 0, face: 0 }); m.position.x = -1.1; g.add(m); } g.position.set(q.x, world.height(q.x, q.z), q.z); g.rotation.y = q.a; return g; });
    sync(bits, rubbish(state), q => q.id, litterMesh);
    const m = murph(state);
    him.visible = !!m;
    if (m) { him.position.set(m.at[0], world.height(m.at[0], m.at[1]), m.at[1]); him.rotation.y = m.at[2]; }
  }
  let shown = false;
  return {
    show,
    // dark: 0 by day to 1 at night; walker: you on foot, or null. cam: where the camera is.
    frame(t, dark, walker, cam) {
      const key = on(state) ? JSON.stringify([state.work.done, state.work.part, state.work.murph, state.work.came, state.work.left, state.work.tidy, state.work.pages, state.work.drawer, state.side?.done, spread.at]) : `-${spread.at}`;
      const over = show.door != null || show.signal != null || show.cups != null || show.handset != null;
      if (key !== was || over || shown) { was = key; dress(); shown = over; }
      table?.evening(!!state.supper && show.table == null, dark);
      if (show.door != null) { shed?.(true, show.door); if (wall) { wall.visible = true; stamps[0].visible = (show.tick ?? 1) > 0.5; } }
      if (show.signal != null && signal) for (const m of [eye, shine]) m.material.color.setHex(show.signal ? 0x39e07a : 0xff3322);
      posts.forEach((g, i) => { g.rotation.y = R.signs[i].yaw + (show.turn?.[0] === i ? show.turn[1] : 0); });
      if (handset && show.handset != null) handset.visible = show.handset;
      tell();
      island?.(t, dark, cam);
      wren?.frame(t, walker, cam, show.wren);
      const had = on(state) ? partOf(state, 'lamps').had ?? [] : [], all = fixed(state, 'lamps');
      lamps.forEach(({ bulb, h, pool }, i) => {
        const lit = show.lamps != null ? i < show.lamps : all || had.includes(i), k = lit ? dark : 0;
        bulb.material.color.setHex(lit ? 0xffe0a0 : 0x4a4d4a);
        h.visible = lit; h.material.opacity = 0.18 + 0.7 * k;
        pool.visible = k > 0.03; pool.material.opacity = 0.42 * k;
      });
      steam.forEach((p, i) => { const k = (t * 0.22 + i / 4) % 1; p.position.set(-1.05 + Math.sin(t * 0.7 + i * 2) * 0.1 * k + k * 0.25, 3.15 + k * 1.5, -0.9); p.scale.setScalar(0.3 + k * 0.8); p.material.opacity = 0.5 * Math.min(1, k * 5) * (1 - k) * (1 - 0.6 * dark); });
      if (shine) shine.material.opacity = 0.45 + 0.5 * dark;
      if (breaker) {
        const step = show.breaker ?? (!on(state) || fixed(state, 'lift') ? 3 : partOf(state, 'lift').step ?? 0), runs = step === 3;
        if (thrown === 0 && step === 1) threw = t;
        thrown = step;
        const up = runs || t - threw < 1.5;
        swing += ((up ? 1 : 0) - swing) * 0.22;
        lever.rotation.x = Math.PI * 0.86 * (1 - swing) + 0.12;    // up at ON, over toward you, down at OFF
        const c = up ? 0x39e07a : 0xff3322;
        alarm.material.color.setHex(c); flare.material.color.setHex(c); flare.material.opacity = runs ? 0.35 : 0.45 + 0.35 * Math.sin(t * 4);
        notice.visible = !runs;
      }
      planks.forEach((g, i) => { if (g.visible) { g.position.y = g.userData.y + Math.sin(t * 1.1 + i * 2) * 0.025; g.rotation.z = Math.sin(t * 0.8 + i) * 0.03; } });
      const carry = on(state) && !fixed(state, 'bridge') && partOf(state, 'bridge').carry != null && walker;
      carried.visible = !!carry;
      if (carry) { const a = walker.rotation.y; carried.position.set(walker.position.x + Math.cos(a) * 0.24, walker.position.y + 1.5, walker.position.z - Math.sin(a) * 0.24); carried.rotation.set(-0.06, a, 0, 'YXZ'); }
    },
  };
}

// The 4:10: an old dark train with one lamp in its last window, that comes out of nothing past the end of the platform, doesn't stop,
// and is gone by the other end. scenes.js has the camera on the platform and says how it goes (TRAIN); on The Big Ring, once you have gone
// to meet it (theclock.js), it stops, and its last car's doors open.
const { CARS, CAR, lead: leadAt, doors, stops } = TRAIN;
export { CAR };
// Its cars, first to last, each { g, mats, leaves }: its length along x, the way it goes, everything see-through as far as its mats say.
export function ghostCars(scene, f = 0, stops = false) {
  const cars = [];
  for (let i = 0; i < CARS; i++) {
    const g = new THREE.Group(), mats = [], mat = (color, basic) => { const m = basic ? new THREE.MeshBasicMaterial({ color, transparent: true }) : new THREE.MeshLambertMaterial({ color, transparent: true, flatShading: true }); mats.push(m); return m; };
    const dark = mat(0x3b4650), roof = mat(0x20262c), pane = mat(0x26323b, true), warm = mat(0xffc873, true), iron = mat(0x15181b);
    const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); };
    b(CAR - 0.6, 2.3, 2.6, dark, 0, 2.05, 0); b(CAR - 0.4, 0.22, 2.8, roof, 0, 3.3, 0); b(CAR - 1.6, 0.25, 1.9, roof, 0, 3.5, 0); b(CAR - 1, 0.3, 2.2, iron, 0, 0.75, 0);
    for (const x of [-3.6, 3.6]) b(2.2, 0.6, 1.9, iron, x, 0.45, 0);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) if (!(stops && i === CARS - 1 && k === 4 && s < 0)) b(1.05, 0.8, 0.03, i === CARS - 1 && k === 5 ? warm : pane, -4.2 + k * 1.68, 2.4, s * 1.31);
    const leaves = [];
    if (stops && i === CARS - 1) {                       // the doors, on the platform's side, the light on behind them
      b(1.5, 1.95, 0.02, warm, 0.84 + 1.68, 1.95, -1.315);
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.97, 0.04), mat(0x4c5963)); o.userData.s = s; o.position.set(2.52 + s * 0.38, 1.95, -1.345); g.add(o); leaves.push(o); }
    }
    g.rotation.y = f; g.visible = false;
    scene.add(g);
    cars.push({ g, mats, leaves });
  }
  return cars;
}
export function createGhostTrain({ scene }) {
  let train = null, wait = 0;
  const f = STATION?.facing ?? 0, fx = Math.sin(f), fz = Math.cos(f), rx = fz, rz = -fx;
  const spot = (a, b) => [STATION.x + rx * a + fx * b, STATION.z + rz * a + fz * b];
  return {
    due: () => wait > 0,
    // In `s` seconds, when nothing else is going on.
    call(s = 0) { if (STATION) wait = Math.max(0.01, s); },
    waiting(dt, free) { if (wait > 0 && free && (wait -= dt) <= 0) { wait = 0; return true; } return false; },
    // t seconds into going by; null: gone.
    frame(t) {
      if (t == null) { for (const { g } of train ?? []) g.visible = false; return; }
      const lead = leadAt(t), open = doors(t), still = stops && Math.abs(leadAt(t + 0.05) - lead) < 0.002;
      (train ??= ghostCars(scene, f, stops)).forEach(({ g, mats, leaves }, i) => {
        const a = lead - i * CAR, [x, z] = spot(a, 6.4), k = Math.max(0, Math.min(1, (34 - Math.abs(a)) / 16));
        g.visible = k > 0.01;
        g.position.set(x, world.height(...spot(Math.max(-14, Math.min(14, a)), 6.4)) + 0.1 + (still ? 0 : Math.sin(t * 9 + i) * 0.012), z);
        for (const o of leaves) o.position.x = 2.52 + o.userData.s * (0.38 + 0.7 * open);
        for (const m of mats) m.opacity = k;
      });
    },
  };
}
