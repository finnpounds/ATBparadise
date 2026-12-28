// Things for the story Second Best Day Ever, looks only: his gate and hedge, the bus, a laptop you can write on, a chickadee, his arms
// (one of them in a cast later on), the kendama in his hand; and the little set his rooms stand on (openSet: canvas, camera, sound,
// controls, the loop). Each prop is one mesh with its colours on its corners (bakeFlat) but for what moves. In metres, y up, standing on
// y 0 and facing +z unless it says so. Nothing here loads the world.
import * as THREE from 'three';
import { bakeFlat } from '../partMesh.js';
import { makeOwnHand } from '../riderMesh.js';
import { layHand } from '../handheld.js';
import { makeArmParts, bend, eyes, FORE, UPPER, PAST, REACH, MOST } from '../ownarm.js';
import { kenModel, kenPose, kenEvent, poseKen, hangString, springTo } from '../kenMesh.js';
import { catProp } from '../creature.js';
import * as KD from '../kendama.js';
import { createSound } from '../sound.js';
import { awake } from '../soundwake.js';
import { createTouch } from '../touch.js';
import { solid, B, C } from './solid.js';
import { createInput } from './input.js';
import { createStage } from './stage.js';
import { music } from '../music.js';
import { remember } from './prefs.js';
import { tallView } from '../upright.js';

export const CAT = 'ginger';                 // his cat's coat (creature.js)
export const SKIN = 0xe0b090, SLEEVE = 0x8a3b32;
const lerp = (a, b, k) => a + (b - a) * k, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
// The same scatter every time, from a number.
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tint = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();

// ---- Building: a list of [geometry, colour, x, y, z, rx, ry, rz] made into one mesh in a group. ----
export { solid, B, C };
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const group = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };

// ---- Outside ----
const picket = (out, x, h, c) => { out.push([B(0.075, h, 0.02), c, x, h / 2 + 0.06, 0], [new THREE.ConeGeometry(0.053, 0.06, 4).rotateY(Math.PI / 4).scale(1, 1, 0.27), c, x, h + 0.09, 0]); };
// A garden gate across x, `w` wide, hinged at its left (-x) post. open(k): 0 shut, 1 wide open, swinging away to -z (a minus k swings to +z).
export function gate({ w = 1.05, h = 0.92, color = 0xe9e2d2 } = {}) {
  const posts = [], leaf = [], n = Math.round(w / 0.13);
  for (const s of [-1, 1]) posts.push([B(0.11, h + 0.3, 0.11), color, s * (w / 2 + 0.075), (h + 0.3) / 2, 0], [new THREE.ConeGeometry(0.1, 0.09, 4).rotateY(Math.PI / 4), color, s * (w / 2 + 0.075), h + 0.345, 0]);
  for (let i = 0; i < n; i++) picket(leaf, (i + 0.5) * w / n, h - 0.12 + 0.1 * Math.sin(Math.PI * (i + 0.5) / n), color);
  leaf.push([B(w, 0.07, 0.03), tint(color, 0.88), w / 2, 0.26, -0.024], [B(w, 0.07, 0.03), tint(color, 0.88), w / 2, h - 0.2, -0.024], [B(Math.hypot(w, h - 0.5), 0.06, 0.025), tint(color, 0.88), w / 2, h / 2 + 0.03, -0.024, 0, 0, Math.atan2(h - 0.5, w)],
    [B(0.16, 0.03, 0.04), 0x3a3a3c, 0.06, 0.26, 0.02], [B(0.16, 0.03, 0.04), 0x3a3a3c, 0.06, h - 0.2, 0.02], [B(0.05, 0.09, 0.05), 0x3a3a3c, w - 0.04, h - 0.2, 0.02]);
  const L = solid(leaf); L.position.x = -w / 2;
  return { root: group(solid(posts), L), leaf: L, open: k => { L.rotation.y = k * 1.65; } };
}
// Picket fence along +x from 0.
export function fence(len, { h = 0.82, color = 0xe9e2d2 } = {}) {
  const out = [[B(len, 0.07, 0.03), tint(color, 0.88), len / 2, 0.26, -0.024], [B(len, 0.07, 0.03), tint(color, 0.88), len / 2, h - 0.12, -0.024]], n = Math.round(len / 0.15);
  for (let i = 0; i < n; i++) picket(out, (i + 0.5) * len / n, h, color);
  return solid(out);
}
// A clipped hedge along x, about its middle.
export function hedge({ len = 4, h = 1.1, d = 0.7, color = 0x4c6b34, seed = 3 } = {}) {
  const r = dice(seed), out = [[B(len - 0.15, h * 0.86, d * 0.8), tint(color, 0.7), 0, h * 0.43, 0]];
  for (let i = 0, n = Math.round(len * h * 26); i < n; i++) {
    const top = r() < 0.38, s = r() < 0.5 ? -1 : 1, R = 0.12 + 0.1 * r();
    out.push([ball(R, 0), tint(color, 0.8 + 0.45 * r()), (r() - 0.5) * (len - 0.2), top ? h - 0.08 : 0.1 + r() * (h - 0.15), top ? (r() - 0.5) * d * 0.85 : s * d * 0.4, r() * 3, r() * 3, 0]);
  }
  return solid(out);
}
// A tree late in the fall: a trunk, limbs, and what leaves it has left (leaves 0 to 1). snow: 1 lies along the limbs.
export function tree({ h = 6, leaves = 0.6, color = 0xd98a2b, seed = 1, snow = 0 } = {}) {
  const r = dice(seed), bark = 0x5b4a3c, out = [[C(0.05 * h / 5, 0.15 * h / 5, h * 0.62, 7), bark, 0, h * 0.31, 0]], a = V(0, 0, 0), b = V(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const limb = (from, dir, len, thick, depth) => {
    b.copy(from).addScaledVector(dir, len);
    q.setFromUnitVectors(V(0, 1, 0), dir); e.setFromQuaternion(q);
    const m = from.clone().lerp(b, 0.5), end = b.clone();
    out.push([C(thick * 0.55, thick, len, 5), bark, m.x, m.y, m.z, e.x, e.y, e.z]);
    if (snow) out.push([C(thick * 0.5, thick * 0.9, len * 0.94, 4), 0xf4f7fb, m.x, m.y + thick * 0.6, m.z, e.x, e.y, e.z]);
    if (depth) for (let i = 0; i < 3; i++) limb(end, V(dir.x + (r() - 0.5) * 1.5, dir.y * 0.8 + 0.25 + r() * 0.3, dir.z + (r() - 0.5) * 1.5).normalize(), len * (0.55 + 0.2 * r()), thick * 0.55, depth - 1);
    else if (r() < leaves) { const R = h * (0.075 + 0.05 * r()); out.push([ball(R, 0).scale(1, 0.75, 1), tint(color, 0.8 + 0.4 * r()), end.x, end.y, end.z, r() * 3, r() * 3, 0]); }
  };
  for (let i = 0; i < 6; i++) { const t = i / 6 * 6.3 + r(); limb(a.set(0, h * (0.36 + 0.045 * i), 0).clone(), V(Math.cos(t), 0.75 + 0.3 * r(), Math.sin(t)).normalize(), h * (0.2 + 0.05 * r()), 0.045 * h / 5, 1); }
  return solid(out);
}
// Words painted on something: a flat sign w x h metres.
export function sign(text, w, h, { fg = '#ffb648', bg = '#15171a', font = '600 {}px system-ui, sans-serif', lit = true } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let px = c.height * 0.72; x.font = font.replace('{}', px); px *= Math.min(1, c.width * 0.9 / x.measureText(text).width); x.font = font.replace('{}', px); x.fillText(text, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: t }) : lam(0xffffff, { map: t }));
}
// A city bus, 10.6 m long and 2.5 wide, its nose at +z, standing on the road. The doors are on its right (-x). door(k) 0 shut to 1 open;
// roll(m) turns the wheels by so many metres. inside: the lit saloon, on for a dull day.
export function bus({ color = 0x2f6f73, band = 0xefe6d0, to = '7  Harbor' } = {}) {
  const L = 10.6, W = 2.5, out = [], glass = 0x26323a, y0 = 0.34, top = 2.95, side = W / 2;
  // The shell: skirt, a waist band, pillars between the windows, roof.
  out.push([B(W, 0.86, L), color, 0, y0 + 0.43, 0], [B(W + 0.015, 0.1, L + 0.015), band, 0, y0 + 0.9, 0], [B(W, 0.3, L), color, 0, top - 0.15, 0], [B(W - 0.14, 0.1, L - 0.2), tint(color, 0.9), 0, top + 0.05, 0],
    [B(1.7, 0.2, 2.6), band, 0, top + 0.18, -2.6], [B(W - 0.12, 1.1, L - 0.12), glass, 0, 2.0, 0]);
  for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) out.push([B(0.06, 1.3, i % 8 ? 0.09 : 0.2), color, s * (side - 0.03), 2.0, -L / 2 + 0.1 + i * (L - 0.2) / 8]);
  // Nose and tail.
  for (const s of [-1, 1]) {
    out.push([B(0.16, 1.3, 0.1), color, s * (side - 0.08), 2.0, L / 2 - 0.05], [B(0.16, 1.3, 0.1), color, s * (side - 0.08), 2.0, -L / 2 + 0.05], [C(0.11, 0.11, 0.06, 14).rotateX(Math.PI / 2), 0xfff3cf, s * 0.93, 0.78, L / 2 + 0.01], [C(0.07, 0.07, 0.06, 12).rotateX(Math.PI / 2), 0xe8902a, s * 0.66, 0.78, L / 2 + 0.01],
      [B(0.14, 0.34, 0.05), 0xb3261e, s * 1.05, 0.95, -L / 2 - 0.01], [B(0.06, 0.42, 0.2), 0x1b1c1f, s * (side + 0.14), 2.1, L / 2 + 0.12], [B(0.2, 0.03, 0.03), 0x1b1c1f, s * (side + 0.05), 2.33, L / 2 + 0.05]);
  }
  out.push([B(W + 0.04, 0.2, 0.1), 0x1f2124, 0, y0 + 0.06, L / 2 + 0.03], [B(W + 0.04, 0.2, 0.1), 0x1f2124, 0, y0 + 0.06, -L / 2 - 0.03], [B(0.9, 0.03, 0.02), 0x1b1c1f, -0.5, 1.6, L / 2 + 0.02, 0, 0, 0.35], [B(0.9, 0.03, 0.02), 0x1b1c1f, 0.6, 1.6, L / 2 + 0.02, 0, 0, 0.35]);
  // The rack for two bikes on its nose, folded up.
  out.push([B(1.5, 0.04, 0.04), 0x8d9298, 0, 0.62, L / 2 + 0.16], [B(1.5, 0.04, 0.04), 0x8d9298, 0, 1.12, L / 2 + 0.16]);
  for (const x of [-0.7, -0.25, 0.25, 0.7]) out.push([B(0.04, 0.5, 0.04), 0x8d9298, x, 0.87, L / 2 + 0.16]);
  // Wheels, in dark arches.
  const wheels = [];
  for (const z of [3.1, -2.9]) for (const s of [-1, 1]) {
    out.push([C(0.6, 0.6, 0.05, 20).rotateZ(Math.PI / 2), 0x17181a, s * (side - 0.005), 0.5, z]);
    const w = solid([[C(0.48, 0.48, 0.3, 20).rotateZ(Math.PI / 2), 0x1f2022, 0, 0, 0], [C(0.27, 0.27, 0.32, 14).rotateZ(Math.PI / 2), 0xb9bcc0, 0, 0, 0], [C(0.09, 0.09, 0.36, 10).rotateZ(Math.PI / 2), 0x6d7075, 0, 0, 0], ...[0, 1, 2, 3, 4].map(i => [B(0.34, 0.05, 0.05), 0x55585d, 0, 0.18 * Math.sin(i * 1.257), 0.18 * Math.cos(i * 1.257)])]);
    w.position.set(s * (side - 0.12), 0.48, z); wheels.push(w);
  }
  // Two doors, each a pair of leaves that slide apart, with a lit step behind them.
  const leaves = [];
  for (const z of [4.25, 0.1]) {
    out.push([B(0.03, 2.2, 1.24), 0x0f1113, -side - 0.002, 1.42, z]);
    for (const s of [-1, 1]) { const l = solid([[B(0.035, 2.14, 0.58), color, 0, 0, 0], [B(0.045, 1.85, 0.42), 0x34434c, 0, 0.02, 0]]); l.position.set(-side - 0.025, 1.42, z + s * 0.3); l.userData = { z: l.position.z, s }; leaves.push(l); }
  }
  const front = sign(to, 1.7, 0.26); front.position.set(0, top - 0.16, L / 2 + 0.012);
  const flank = sign(to, 1.3, 0.2); flank.position.set(-side - 0.012, top - 0.16, 2.6); flank.rotation.y = -Math.PI / 2;
  return { root: group(solid(out), ...wheels, ...leaves, front, flank), wheels, length: L,
    door: k => { for (const l of leaves) l.position.z = l.userData.z + l.userData.s * 0.52 * k; }, roll: m => { for (const w of wheels) w.rotation.x += m / 0.48; } };
}
// A straw broom, bristles down on y 0, 1.42 m tall.
export function broom() {
  const out = [[C(0.012, 0.013, 1.12, 8), 0xb98a52, 0, 0.86, 0], [C(0.022, 0.035, 0.1, 10), 0x9c3b2e, 0, 0.34, 0], [C(0.035, 0.05, 0.05, 10).scale(1.4, 1, 0.7), 0xd9b765, 0, 0.3, 0]], r = dice(4);
  for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5); out.push([C(0.006, 0.009, 0.32, 4), tint(0xd9b765, 0.8 + 0.35 * r()), x * 0.2, 0.16, (r() - 0.5) * 0.05, 0, 0, x * 0.55]); }
  out.push([B(0.2, 0.012, 0.062), 0x9c3b2e, 0, 0.22, 0], [B(0.225, 0.012, 0.062), 0x9c3b2e, 0, 0.18, 0]);
  return solid(out);
}
// One can, standing on y 0.
export const can = (color = 0xc9362b) => solid([[C(0.033, 0.033, 0.106, 16), color, 0, 0.061, 0], [C(0.026, 0.033, 0.009, 16), 0xd0d3d7, 0, 0.1185, 0], [C(0.033, 0.026, 0.009, 16), 0xd0d3d7, 0, 0.0045, 0], [C(0.0335, 0.0335, 0.03, 16), 0xf4eedd, 0, 0.062, 0], [C(0.012, 0.012, 0.003, 8), 0x9a9ea4, 0, 0.124, 0.005]]);
// Cans along a log that lies across x. { root, cans: [each its own], top: how high they stand }
export function cansOnLog({ n = 5, len = 1.9, r = 0.17, colors = [0xc9362b, 0x2f6fa8, 0xe3b23c, 0x3f7d4f, 0xc9362b] } = {}) {
  const R = dice(9), out = [[C(r, r * 1.06, len, 12).rotateZ(Math.PI / 2), 0x6b5140, 0, r, 0], [C(r * 0.86, r * 0.86, len + 0.01, 12).rotateZ(Math.PI / 2), 0xc9a26b, 0, r, 0], [C(r * 0.45, r * 0.45, len + 0.016, 10).rotateZ(Math.PI / 2), 0xb58850, 0, r, 0], [C(0.03, 0.05, 0.2, 6), 0x6b5140, len * 0.31, r * 1.7, -r * 0.6, -0.8, 0, 0]];
  for (let i = 0; i < 9; i++) out.push([ball(0.06 + 0.05 * R(), 0).scale(1.6, 0.35, 1), 0x6f8a3d, (R() - 0.5) * len * 0.9, r * 1.93, (R() - 0.7) * r]);
  const cans = Array.from({ length: n }, (_, i) => { const c = can(colors[i % colors.length]); c.position.set((i - (n - 1) / 2) * len * 0.8 / Math.max(1, n - 1), r * 2 - 0.004, 0); c.rotation.y = i * 1.7; return c; });
  return { root: group(solid(out), ...cans), cans, top: r * 2 };
}
// A sandwich on its paper, cut across, one half leaning on the other. { root, halves }
export function sandwich() {
  const tri = (h, k = 1) => { const s = new THREE.Shape([[0, 0], [0.11 * k, 0], [0, 0.11 * k]].map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(-0.037, 0, 0.037); };
  const half = () => solid([[tri(0.016), 0xc98d4b, 0, 0, 0], [tri(0.013, 0.96), 0xf0dcb0, 0, 0.004, 0], [tri(0.005, 1.06), 0xc8584a, 0, 0.017, 0], [tri(0.004, 1.1), 0xf2c24b, 0, 0.022, 0, 0, 0.05, 0], [tri(0.005, 1.08), 0x7da844, 0, 0.026, 0, 0, -0.06, 0], [tri(0.014, 0.97), 0xf0dcb0, 0, 0.031, 0], [tri(0.013), 0xc98d4b, 0, 0.0325, 0]]);
  const a = half(), b = half();
  a.position.set(-0.045, 0.004, 0); a.rotation.y = 0.5; b.position.set(0.05, 0.02, 0.015); b.rotation.set(0.1, 3.4, 0.3);
  return { root: group(solid([[B(0.3, 0.002, 0.24), 0xf3ead6, 0, 0.001, 0, 0, 0.2, 0], [B(0.05, 0.002, 0.23), 0xe5d9bf, 0.14, 0.012, 0.02, 0, 0.2, 0.5]]), a, b), halves: [a, b] };
}
// A brass lighter with a lid that flips, 5.7 cm tall, standing on y 0. lid(k) 0 shut to 1 open; flame(on, t) t: seconds, to flicker by.
export function lighter() {
  const brass = 0xc9973f, body = solid([[B(0.038, 0.036, 0.013), brass, 0, 0.018, 0], [B(0.0385, 0.0015, 0.0135), 0x8a6527, 0, 0.0355, 0], [B(0.03, 0.017, 0.0105), 0xc7cacd, -0.001, 0.0445, 0], [C(0.0045, 0.0045, 0.006, 10).rotateX(Math.PI / 2), 0x4a4c50, 0.012, 0.054, 0], [B(0.003, 0.006, 0.003), 0xe8dfca, -0.003, 0.055, 0]]);
  const top = solid([[B(0.038, 0.02, 0.013), brass, 0.019, 0.01, 0], [B(0.003, 0.008, 0.006), 0x8a6527, -0.0005, 0, 0]]); top.position.set(-0.019, 0.0365, 0);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.03, 8).translate(0, 0.015, 0), new THREE.MeshBasicMaterial({ color: 0xffc04d, transparent: true, opacity: 0.92, depthWrite: false }));
  fire.position.set(-0.003, 0.056, 0); fire.visible = false;
  return { root: group(body, top, fire), lid: k => { top.rotation.z = 2.3 * k; }, flame: (on, t = 0) => { fire.visible = !!on; fire.scale.set(1 + 0.12 * Math.sin(t * 31), 1 + 0.2 * Math.sin(t * 23), 1); fire.rotation.z = 0.1 * Math.sin(t * 13); } };
}
// A chickadee, 12 cm from bill to tail, on its feet at y 0. pose({ turn: head, tail: cocked, hop: 0 to 1, flap: 0 folded to 1 out, t }).
export function chickadee() {
  const body = solid([[ball(0.027, 2).scale(0.95, 0.92, 1.25), 0xe9e4d8, 0, 0.044, 0, -0.5, 0, 0], [ball(0.0245, 2).scale(0.98, 0.85, 1.2), 0xd9b48a, 0, 0.041, -0.004, -0.5, 0, 0], [ball(0.0255, 2).scale(0.9, 0.7, 1.3), 0x7d8084, 0, 0.053, -0.008, -0.5, 0, 0],
    ...[-1, 1].flatMap(s => [[C(0.0012, 0.0012, 0.022, 4), 0x3c3f44, s * 0.009, 0.011, 0.002], [B(0.004, 0.0016, 0.016), 0x3c3f44, s * 0.009, 0.001, 0.006]])]);
  const head = solid([[ball(0.0205, 2), 0xf6f4ee, 0, 0, 0], [ball(0.0212, 2).scale(1, 0.72, 1.02), 0x17181a, 0, 0.0085, -0.0015], [ball(0.012, 1).scale(1.1, 0.8, 0.9), 0x17181a, 0, -0.0125, 0.0105], [new THREE.ConeGeometry(0.0034, 0.011, 6).rotateX(Math.PI / 2), 0x222326, 0, -0.001, 0.0245], ...[-1, 1].map(s => [ball(0.0028, 1), 0x000000, s * 0.0145, 0.0035, 0.0135]), ...[-1, 1].map(s => [ball(0.0009, 0), 0xffffff, s * 0.0158, 0.0048, 0.0157])]);
  head.position.set(0, 0.076, 0.019);
  const tail = solid([[B(0.015, 0.0028, 0.052), 0x54575c, 0, 0, -0.026], [B(0.019, 0.0018, 0.046), 0xd5d6d6, 0, -0.0012, -0.022]]); tail.position.set(0, 0.034, -0.026);
  const wings = [-1, 1].map(s => { const w = solid([[ball(0.02, 1).scale(0.3, 0.75, 1.45), 0x6f7277, 0, -0.004, -0.012, -0.35, 0, 0], [B(0.003, 0.0045, 0.045), 0xe6e6e3, s * 0.0045, -0.003, -0.018, -0.35, 0, 0]]); w.position.set(s * 0.0225, 0.056, 0.004); return w; });
  const inner = group(body, head, tail, ...wings), root = group(inner);
  return { root, head, pose: ({ turn = 0, tail: up = 0, hop = 0, flap = 0, t = 0, down = 0 } = {}) => {
    inner.position.y = 0.035 * Math.sin(Math.PI * clamp(hop)); head.rotation.set(down, turn, 0.12 * turn); tail.rotation.x = -0.35 + 0.5 * up;
    wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * flap * (1.5 + 0.9 * Math.sin(t * 95)); w.rotation.y = s * flap * 0.5; });
  } };
}

// ---- Indoors ----
export function desk({ w = 1.5, d = 0.62, h = 0.74, color = 0xa9743f } = {}) {
  const out = [[B(w, 0.035, d), color, 0, h - 0.0175, 0], [B(w - 0.08, 0.09, 0.02), tint(color, 0.8), 0, h - 0.08, -d / 2 + 0.05], [B(0.4, 0.13, d - 0.1), tint(color, 0.85), w / 2 - 0.26, h - 0.1, 0], [B(0.37, 0.1, 0.012), tint(color, 0.96), w / 2 - 0.26, h - 0.1, d / 2 - 0.045], [ball(0.013, 1), 0xc9a24a, w / 2 - 0.26, h - 0.1, d / 2 - 0.03]];
  for (const x of [-1, 1]) for (const z of [-1, 1]) out.push([C(0.024, 0.016, h - 0.03, 8), tint(color, 0.75), x * (w / 2 - 0.06), (h - 0.03) / 2, z * (d / 2 - 0.06), z * 0.04, 0, -x * 0.04]);
  for (let i = 0; i < 4; i++) out.push([B(w - 0.02, 0.002, 0.003), tint(color, 0.8), 0, h + 0.0002, (i - 1.5) * d / 4.3]);
  return solid(out);
}
export function chair({ color = 0x7a5232 } = {}) {   // you sit facing -z: its back is at +z
  const out = [[B(0.42, 0.035, 0.4), color, 0, 0.45, 0], [B(0.36, 0.03, 0.34), 0x8a3b32, 0, 0.48, 0], [B(0.42, 0.09, 0.022), color, 0, 0.88, 0.2, 0.12, 0, 0], [B(0.38, 0.05, 0.02), color, 0, 0.7, 0.178, 0.12, 0, 0]];
  for (const x of [-1, 1]) out.push([C(0.017, 0.013, 0.45, 8), color, x * 0.18, 0.22, -0.16], [C(0.017, 0.013, 0.45, 8), color, x * 0.18, 0.22, 0.17], [C(0.015, 0.017, 0.48, 8), color, x * 0.18, 0.69, 0.18, 0.12, 0, 0]);
  return solid(out);
}
// A window in a hole w x h: frame, sill and four panes' bars; its middle at 0, the room at +z.
export function windowFrame({ w = 1.4, h = 1.1, color = 0xeee7d8 } = {}) {
  const out = [[B(w + 0.24, 0.035, 0.2), color, 0, -h / 2 - 0.01, 0.07], [B(0.028, h, 0.035), color, 0, 0, 0], [B(w, 0.028, 0.035), color, 0, 0, 0]];
  for (const s of [-1, 1]) out.push([B(0.07, h + 0.14, 0.05), color, s * (w / 2 + 0.03), 0, 0.035], [B(0.035, h, 0.1), color, s * (w / 2 - 0.017), 0, 0]);
  out.push([B(w + 0.18, 0.085, 0.055), color, 0, h / 2 + 0.04, 0.035], [B(w, 0.035, 0.1), color, 0, h / 2 - 0.017, 0], [B(w, 0.035, 0.1), color, 0, -h / 2 + 0.017, 0]);
  return solid(out);
}
// A stovetop coffee pot on a camp stove (stove: false, the pot alone). lid(k) rattles it.
export function coffeePot({ stove = true } = {}) {
  const steel = 0xb9bdc2, y = stove ? 0.085 : 0, out = [[C(0.036, 0.047, 0.075, 8), steel, 0, y + 0.0375, 0], [C(0.038, 0.036, 0.014, 8), 0x8f9499, 0, y + 0.08, 0], [C(0.05, 0.036, 0.085, 8), steel, 0, y + 0.13, 0], [B(0.02, 0.03, 0.03), steel, 0, y + 0.158, 0.05, -0.5, 0, 0], [B(0.018, 0.018, 0.05), 0x1d1e20, 0, y + 0.162, -0.066], [B(0.018, 0.09, 0.018), 0x1d1e20, 0, y + 0.115, -0.088, 0.12, 0, 0]];
  if (stove) { out.push([C(0.052, 0.055, 0.045, 14), 0x2f6fa8, 0, 0.0225, 0], [C(0.024, 0.03, 0.025, 10), 0x3b3d41, 0, 0.056, 0]); for (let i = 0; i < 3; i++) out.push([B(0.075, 0.006, 0.006), 0x3b3d41, 0.03 * Math.cos(i * 2.09), 0.082, 0.03 * Math.sin(i * 2.09), 0, -i * 2.09, 0]); }
  const lid = solid([[new THREE.ConeGeometry(0.05, 0.018, 8), steel, 0, 0.009, 0], [ball(0.009, 1), 0x1d1e20, 0, 0.024, 0]]); lid.position.y = y + 0.1725;
  const g = group(solid(out), lid); let blue = null;
  if (stove) { blue = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.022, 0.014, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x5ba8ff, transparent: true, opacity: 0.7, depthWrite: false })); blue.position.y = 0.074; g.add(blue); }
  return { root: g, lid: k => { lid.position.y = y + 0.1725 + 0.006 * k; lid.rotation.z = 0.08 * k; }, fire: on => { if (blue) blue.visible = on; }, spout: V(0, y + 0.18, 0.05) };
}
export const mug = (color = 0x2f5d8a) => solid([[new THREE.CylinderGeometry(0.041, 0.038, 0.088, 18, 1, true), color, 0, 0.045, 0], [C(0.0385, 0.0355, 0.08, 18), color, 0, 0.042, 0], [new THREE.TorusGeometry(0.041, 0.0024, 6, 20).rotateX(Math.PI / 2), 0x1d1e20, 0, 0.089, 0], [C(0.0375, 0.0375, 0.002, 18), 0x3b2415, 0, 0.0825, 0], [new THREE.TorusGeometry(0.024, 0.0055, 6, 12, Math.PI).rotateZ(-Math.PI / 2), color, 0.039, 0.046, 0]]);
// Steam: soft puffs that rise and thin out. step(dt, from, rate).
export function steam(n = 14, { size = 0.05, color = 0xffffff, opacity = 0.22 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c), root = new THREE.Group(), list = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false })); s.userData.t = 9; root.add(s); return s; });
  let next = 0, due = 0;
  return { root, step(dt, from, rate = 6) {
    due += dt * rate;
    if (due > 1) { due = 0; const s = list[next++ % n]; s.position.copy(from); s.userData = { t: 0, a: Math.random() * 6.3 }; }
    for (const s of list) { const u = s.userData; u.t += dt; const k = u.t / 1.9; s.visible = k < 1; s.position.y += dt * 0.13; s.position.x += dt * 0.03 * Math.sin(u.a + u.t * 2.2); s.scale.setScalar(size * (0.5 + 1.9 * k)); s.material.opacity = opacity * Math.min(1, k * 6) * (1 - k); }
  } };
}
// A laptop, open, its keys toward +z. screen: { canvas, ctx, draw(what) }; key(i) is where key i is, in its own space. draw's `what`:
// { lines: [{ text, his }], typing, cursor, square: 0 none, 1 a green square with a hill, 2 with a rider on it, busy, done }.
export function laptop() {
  const W = 0.34, D = 0.235, grey = 0x9a9da2, out = [[B(W, 0.014, D), grey, 0, 0.007, 0], [B(W - 0.04, 0.001, D * 0.46), 0x24262a, 0, 0.0145, -0.028], [B(0.1, 0.0008, 0.062), 0x85888d, 0, 0.0145, 0.072]], keys = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 0.0245 + r * 0.003, z = -0.068 + r * 0.0245; keys.push(V(x, 0.017, z)); out.push([B(0.0205, 0.003, 0.0205), 0x3a3d42, x, 0.0158, z]); }
  out.push([B(0.13, 0.003, 0.018), 0x3a3d42, 0, 0.0158, 0.03]);
  const lid = solid([[B(W, D, 0.008), grey, 0, D / 2, -0.004], [B(W - 0.008, D - 0.008, 0.001), 0x0c0d0f, 0, D / 2, 0.0004]]); lid.position.set(0, 0.012, -D / 2); lid.rotation.x = -0.3;
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 672;
  const x = canvas.getContext('2d'), tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.022, D - 0.024), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(0, D / 2, 0.0015); lid.add(face);
  const wrap = (t, w) => { const o = []; let l = ''; for (const p of t.split(/(?<= )/)) { if (x.measureText(l + p).width > w && l) { o.push(l); l = ''; } l += p; } o.push(l); return o; };
  const draw = ({ lines = [], typing = null, cursor = true, square = 0, busy = 0, done = false, note = '', picture = null } = {}) => {
    x.fillStyle = '#1b1d22'; x.fillRect(0, 0, 1024, 672);
    x.fillStyle = '#2a2d34'; x.fillRect(0, 0, 1024, 44);
    ['#e0655a', '#e3b23c', '#6aa84f'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(30 + i * 30, 22, 8, 0, 7); x.fill(); });
    x.font = '34px ui-monospace, Menlo, Consolas, monospace'; x.textBaseline = 'alphabetic';
    let y = 104;
    for (const t of lines) { x.fillStyle = '#9aa0aa'; wrap(t, 900).forEach((l, i) => { if (!i) x.fillText('>', 40, y); x.fillText(l, 76, y); y += 44; }); y += 10; }
    if (typing != null) { x.fillStyle = '#f7f1e3'; const w = wrap(typing, 900); w.forEach((l, i) => { if (!i) x.fillText('>', 40, y); x.fillText(l, 76, y); if (i === w.length - 1 && cursor) x.fillRect(80 + x.measureText(l).width, y - 28, 17, 36); y += 44; }); }
    if (busy) { x.fillStyle = '#e8b64c'; for (let i = 0; i < 3; i++) { x.globalAlpha = 0.25 + 0.75 * Math.max(0, Math.sin(busy * 5 - i * 0.9)); x.beginPath(); x.arc(92 + i * 34, y - 10, 9, 0, 7); x.fill(); } x.globalAlpha = 1; y += 30; }
    if (square) {
      const Y = Math.max(y - 20, 150), H = 650 - Y, cx = 512, k = Math.min(1, H / 420);
      x.fillStyle = '#8fc7ff'; x.fillRect(150, Y, 724, H);
      x.save(); x.beginPath(); x.rect(150, Y, 724, H); x.clip(); x.translate(cx, Y + H * 0.6); x.scale(k, k);
      x.fillStyle = '#2f8f3e'; x.beginPath(); x.moveTo(-290, 0); x.lineTo(0, -120); x.lineTo(290, 0); x.lineTo(0, 120); x.fill();
      x.fillStyle = '#1f6b2c'; x.beginPath(); x.moveTo(-290, 0); x.lineTo(0, 120); x.lineTo(0, 140); x.lineTo(-290, 20); x.fill(); x.fillStyle = '#195a24'; x.beginPath(); x.moveTo(290, 0); x.lineTo(0, 120); x.lineTo(0, 140); x.lineTo(290, 20); x.fill();
      x.fillStyle = '#49b557'; x.beginPath(); x.moveTo(-125, 0); x.lineTo(-22, -128); x.lineTo(28, -128); x.lineTo(125, 4); x.lineTo(20, 48); x.fill(); x.fillStyle = '#3aa04a'; x.beginPath(); x.moveTo(28, -128); x.lineTo(125, 4); x.lineTo(20, 48); x.fill();
      for (const [a, b] of [[-190, -10], [-110, 52], [170, 20], [92, -72], [-70, -84]]) { x.fillStyle = '#7a4a24'; x.fillRect(a - 4, b - 14, 8, 18); x.fillStyle = '#17632a'; x.fillRect(a - 15, b - 44, 30, 32); }
      if (square > 1) { x.strokeStyle = '#1c1c1e'; x.lineWidth = 4; for (const a of [-14, 14]) { x.beginPath(); x.arc(20 + a, 74, 9, 0, 7); x.stroke(); } x.strokeStyle = '#2f6fa8'; x.beginPath(); x.moveTo(6, 74); x.lineTo(16, 58); x.lineTo(32, 58); x.lineTo(18, 74); x.lineTo(16, 58); x.moveTo(34, 74); x.lineTo(30, 52); x.stroke(); x.fillStyle = '#b4532a'; x.fillRect(12, 30, 13, 24); x.fillStyle = '#e0b090'; x.beginPath(); x.arc(22, 22, 8, 0, 7); x.fill(); }
      x.restore();
    }
    if (picture?.width) { const k = Math.max(1024 / picture.width, 672 / picture.height), w = picture.width * k, h = picture.height * k; x.drawImage(picture, 512 - w / 2, 336 - h / 2, w, h); }   // the game itself, full screen: any image (outdoors.js D.picture)
    if (done) { x.fillStyle = '#6aa84f'; x.beginPath(); x.arc(890, 610, 40, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(871, 611); x.lineTo(885, 626); x.lineTo(911, 596); x.stroke(); }
    if (note) { x.fillStyle = '#9aa0aa'; x.fillText(note, 40, 645); }
    tex.needsUpdate = true;
  };
  draw();
  return { root: group(solid(out), lid), lid, face, keys, screen: { canvas, ctx: x, texture: tex, draw } };
}
// A game controller, its buttons up (+y), the player at +z.
export function controller({ color = 0xe9e9ec } = {}) {
  const out = [[B(0.1, 0.03, 0.058), color, 0, 0, -0.004], [B(0.052, 0.004, 0.028), tint(color, 0.93), 0, 0.017, -0.016]];
  for (const s of [-1, 1]) out.push([ball(0.03, 2).scale(1.05, 0.62, 1.15), color, s * 0.052, -0.001, -0.002], [ball(0.024, 2).scale(0.85, 0.72, 1.9), color, s * 0.063, -0.007, 0.036, 0.25, s * 0.25, 0], [C(0.0115, 0.0125, 0.006, 14), 0x232428, s * 0.026, 0.018, 0.016], [C(0.0085, 0.006, 0.01, 12), 0x35373c, s * 0.026, 0.024, 0.016], [B(0.032, 0.01, 0.014), 0x35373c, s * 0.05, 0.009, -0.034]);
  for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) out.push([C(0.0042, 0.0042, 0.004, 10), 0x4a4d54, 0.053 + a * 0.0105, 0.0195, -0.006 + b * 0.0105], [B(a ? 0.009 : 0.0065, 0.004, a ? 0.0065 : 0.009), 0x4a4d54, -0.053 + a * 0.009, 0.0185, -0.006 + b * 0.009]);
  return solid(out);
}

// Held: the left hand round its handle with the thumb on the stick, the right handle lying on the plaster, palm up. n: 0 up in front of him to 1 down on the desk.
// He faces -z, as he does at his desk; no cast, and only the left hand is on it.
export function holdController(pad, arm, cast, n = 0) {
  pad.updateMatrixWorld(true);
  const p = (x, y, z) => pad.localToWorld(V(x, y, z)), L = p(-0.066, -0.01, 0.03), R = p(0.066, -0.024, 0.045);
  arm.grip(L, V(L.x - 0.1, L.y - 0.17 + 0.16 * n, L.z + 0.24), V(0.45, 0.88, 0.1), 0.021, 0.6);
  const { thumb } = arm.hand.userData; thumb.rotation.set(0.85, 0.2, 0); thumb.scale.z = 1.35;   // over the top, to the stick
  if (cast) cast.grip(R, V(R.x + 0.13, R.y - 0.16 + 0.15 * n, R.z + 0.24), V(1, 0.35, 0), 0.03);
}

// ---- Small sounds the game has none of, out of plain tones. ----
export const meow = (s, vol = 0.05, pitch = 1) => { if (s.chirrup) return s.chirrup(vol / 0.05, pitch); s.tone({ type: 'triangle', freq: 520 * pitch, to: 830 * pitch, len: 0.16, vol }); s.tone({ type: 'triangle', freq: 830 * pitch, to: 470 * pitch, at: 0.15, len: 0.34, vol: vol * 0.9 }); s.tone({ type: 'sine', freq: 1640 * pitch, to: 960 * pitch, at: 0.14, len: 0.3, vol: vol * 0.25 }); };
export const bloop = (s, vol = 0.09) => { s.tone({ type: 'sine', freq: 330, to: 660, len: 0.13, vol }); s.tone({ type: 'sine', freq: 660, to: 880, at: 0.12, len: 0.2, vol: vol * 0.8 }); };
export const squeak = (s, k = 1, vol = 0.03) => { s.tone({ type: 'sawtooth', freq: 620 * k, to: 980 * k, len: 0.22, vol: vol * 0.5 }); s.tone({ type: 'triangle', freq: 1240 * k, to: 1900 * k, len: 0.24, vol }); };
// The cat, moving: at(x, y, z, face), walk(dt, speed) and sit(dt).
export function theCat() {
  const c = catProp(CAT), q = { sit: 1, phase: 0, swing: 0, headYaw: 0, headDown: 0, tail: 0, bound: 0, pitch: 0, lie: 0 };
  return { root: c.root, q, at(x, y, z, face) { c.root.position.set(x, y, z); if (face != null) c.root.rotation.y = face; },
    step(dt, speed = 0, t = 0) { q.phase += dt * speed * 9; const to = speed > 0.05 || q.lie > 0 ? 0 : 1; q.sit += (to - q.sit) * Math.min(1, dt * 7); q.swing += ((speed > 0.05 ? Math.min(0.75, 0.32 + speed * 0.12) : 0) - q.swing) * Math.min(1, dt * 9); q.tail = 0.5 * Math.sin(t * 1.7); c.pose(q); } };
}

// ---- His arms, seen close: s 1 the left, -1 the right. cast: plaster from below the elbow over the whole hand, fingers and thumb
// too (Finn, 2026-12-24: "fully go over the fingers and everything"), so curl does nothing to it: it is a club, and he manages. set(at, elbow, curl, flat): the hand's middle, the elbow, 0 open to 1 a fist, 0 its back outward to 1 its back up.
// Outward is to that hand's own side of its forearm, whichever way he faces. grip(at, elbow, axis, r, curl): round a stick or a ball of radius r at `at`, the thumb's side
// along axis; what a wrist can't bend sideways, the stick lies slantwise in the palm instead (BEND, SLANT). The forearm ends at the heel of the hand. ----
const BEND = 0.42, SLANT = 0.7;   // radians, guesses: a real wrist goes about 20 degrees to the thumb's side and 35 to the other
const tube = (r0, r1, m, n = 12) => { const o = new THREE.Mesh(C(r0, r1, 1, n).translate(0, 0.5, 0), m); o.castShadow = o.receiveShadow = true; return o; }, UP = V(0, 1, 0);
// A bandage wound on: rings [along, half width, half height, how far down], each wind lapping over the last so its edge shows.
function wound(rings, winds, { n = 18, slant = 0.05 } = {}) {
  const at = q => { const f = q * (rings.length - 1), i = Math.min(rings.length - 2, Math.floor(f)), k = f - i; return rings[i].map((v, j) => v + (rings[i + 1][j] - v) * k); };
  const rows = [], pos = [], idx = [];
  for (let i = 0; i < winds; i++) rows.push([i / winds, 1.035], [(i + 0.97) / winds, 0.985]);
  rows.push([1, 0.98]);
  rows.forEach(([q, k]) => { for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, p = at(clamp(q + slant * Math.sin(a) * Math.sin(Math.PI * q), 0, 1)); pos.push(p[1] * k * Math.cos(a), p[2] * k * Math.sin(a) - (p[3] ?? 0), p[0]); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
// What his friend wrote on it: it is all he said when he saw the crash. Along the back of the hand, to be read by whoever wears it.
export function scrawl(words = ['DID YOU', 'SEE THAT']) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 160;
  x.fillStyle = '#27447f'; x.textAlign = 'center'; x.font = '700 54px "Marker Felt", "Comic Sans MS", "Segoe Print", cursive';
  words.forEach((w, i) => { x.save(); x.translate(128 + 6 * i, 62 + 60 * i); x.rotate(-0.06 + 0.05 * i); x.fillText(w, 0, 0, 236); x.restore(); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const g = new THREE.PlaneGeometry(0.088, 0.055, 8, 1).rotateX(-Math.PI / 2).rotateY(Math.PI), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, 0.0385 * Math.sqrt(1 - (P.getX(i) / 0.0605) ** 2) + 0.0015);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.z = 0.02; m.receiveShadow = true; return m;
}
// The hand inside its cast: along +z from the wrist, the thumb to +x, the back up, as makeHand has a hand.
export function plasterHand({ words } = {}) {
  const g = new THREE.Group(), m = lam(0xf6f3ea), put = (geo, f) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; f?.(o); g.add(o); };
  put(wound([[-0.085, 0.046, 0.043, 0], [-0.045, 0.048, 0.039, 0], [-0.005, 0.057, 0.039, 0], [0.035, 0.059, 0.038, 0], [0.07, 0.055, 0.036, 0.005], [0.098, 0.047, 0.031, 0.013], [0.116, 0.032, 0.022, 0.02], [0.124, 0.001, 0.001, 0.024]], 11));
  put(wound([[-0.02, 0.022, 0.022], [0.02, 0.025, 0.024], [0.05, 0.022, 0.021], [0.066, 0.013, 0.013], [0.07, 0.001, 0.001]], 5, { n: 12 }), o => { o.position.set(0.042, -0.006, -0.012); o.rotation.set(0.12, 0.62, 0); });
  g.add(scrawl(words)); return g;
}
export const plasterSleeve = () => wound([[0, 0.057, 0.057], [0.5, 0.053, 0.053], [1, 0.046, 0.044]], 9, { slant: 0.03 }).rotateX(-Math.PI / 2);   // from the elbow's end, along +y, one unit long
// The arm itself is ownarm.js's, bones of one length from a shoulder beside his eyes. The `elbow` every pose is given is which way the elbow goes from that shoulder.
// bare: no sleeves, or with `tee`, a colour, short ones.
export function createArm(parent, { s = -1, skin = SKIN, sleeve = SLEEVE, cast = false, bare = false, tee = 0, other = false, stay = false } = {}) {
  const skinM = lam(skin), cloth = lam(tee || sleeve), root = new THREE.Group(), hand = makeOwnHand(1, skinM, skinM);
  hand.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  root.add(hand);
  if (cast) { for (const o of [...hand.children]) o.visible = false; hand.add(plasterHand()); }
  const parts = makeArmParts(root, { skin: skinM, cloth, sleeve: bare ? tee && 0.24 : 1, plaster: cast ? { geometry: plasterSleeve().scale(1, FORE + 0.01, 1), material: lam(0xf6f3ea) } : null, shadow: true });
  parent.add(root);
  const p = V(0, 0, 0), q = V(0, 0, 0), S = V(0, 0, 0), from = V(0, 0, 0), pole = V(0, 0, 0), away = V(0, 0, 0), inv = new THREE.Matrix4(); let far = 0;
  // Where the elbow is for the heel of the hand there, hint being which way it goes. Leaves the end the upper arm is drawn from in `from`.
  const solve = (heel, hint, still) => {
    root.updateWorldMatrix(true, false); const M = root.matrixWorld;
    // Not your own (`other`), or nobody's eyes at all: straight along to the hand.
    if (eyes.on && !other) { eyes.shoulder(s, S); inv.copy(M).invert(); S.applyMatrix4(inv); }
    away.set(0, 0, 0); far = 0;
    if (!eyes.on || other) { const el = heel.clone().addScaledVector(pole.copy(heel).sub(hint).normalize(), -FORE); from.copy(el).addScaledVector(pole, other ? -0.1 : -UPPER); return el; }
    // Your own, and further than a step and a lean (the picture is still on its way there): the hand is not there yet either, it waits down by your side.
    const long = S.distanceTo(heel), over = long - REACH - MOST;
    if (over > 0 && !stay) { far = Math.min(1, over / 0.35); away.copy(S).sub(heel).multiplyScalar((long - REACH - MOST * (1 - far)) / long); away.y -= 0.5 * far; heel.add(away); }
    p.copy(S).applyMatrix4(M); if (!stay) eyes.ask(q.copy(heel).applyMatrix4(M), p, still);   // stay: the picture is framed as it is, and only your shoulder goes with the hand
    from.copy(eyes.lean).add(p).addScaledVector(eyes.r, -s * PAST[0]).addScaledVector(eyes.f, PAST[2]); from.y += PAST[1]; from.applyMatrix4(inv);
    S.applyMatrix4(M).add(eyes.lean).applyMatrix4(inv);
    pole.copy(hint).sub(S); pole.y -= 0.25; return bend(S, heel, pole);
  };
  const arm = {
    root, hand,
    bones(at, elbow, still) {
      const heel = at.clone().addScaledVector(p.setFromMatrixColumn(hand.matrix, 2), cast ? -0.055 : -0.052), el = solve(heel, elbow, still);
      if (far) hand.matrix.setPosition(p.setFromMatrixPosition(hand.matrix).add(away));
      parts.lay(from, el, heel, q.setFromMatrixColumn(hand.matrix, 0)); arm.at = { shoulder: S.clone(), elbow: el, heel };   // for check.mjs
    },
    set(at, elbow, curl = 0.3, flat = 1) {
      root.visible = true; arm.over = false;
      // The way you'd point it is half the arm's and half the wrist's.
      const z = at.clone().sub(solve(at.clone(), elbow)).normalize().multiplyScalar(0.4).addScaledVector(p.copy(at).sub(elbow).normalize(), 0.6).normalize(), out = UP.clone().cross(z).multiplyScalar(s);
      if (out.lengthSq() < 1e-3) out.copy(arm.out ?? V(s, 0, 0)); else arm.out = out.normalize().clone();
      const y = out.multiplyScalar(1 - flat).addScaledVector(UP, flat); y.addScaledVector(z, -z.dot(y)).normalize();
      layHand(hand, { at, x: y.clone().cross(z).multiplyScalar(-s), y, z, curl }); arm.bones(at, elbow);
    },
    grip(on, elbow, axis, r = 0.013, curl = clamp(0.95 - r * 9, 0.42, 0.9), turn = 0, along = null) {
      root.visible = true;
      const hint = elbow; elbow = solve(on.clone().addScaledVector(p.copy(on).sub(elbow).normalize(), -0.07), hint);
      const x = axis.clone().normalize(), z = on.clone().sub(along ?? elbow); z.addScaledVector(x, -z.dot(x));
      if (z.lengthSq() < 4e-4 && arm.z) z.copy(arm.z).addScaledVector(x, -arm.z.dot(x));
      z.normalize(); arm.z = z.clone();
      if (turn) z.applyAxisAngle(x, turn);
      const y = z.clone().cross(x), way = on.clone().sub(elbow).normalize(), up = UP.clone().addScaledVector(way, -way.y); if (s > 0) y.negate();
      // No forearm turns a thumb round underneath: a hold asked for that way takes the stick from its other side. arm.over: it does so now, and stays so while the hold goes on.
      const side = x.clone().addScaledVector(way, -x.dot(way));
      if (up.lengthSq() > 0.12 && side.lengthSq() > 0.04) arm.over = up.normalize().dot(side.normalize()) < (arm.over ? 0.2 : way.clone().cross(UP).dot(side) * s > 0 ? -0.85 : -0.5);   // it goes further inward than outward
      if (arm.over) { x.negate(); y.negate(); }
      const off = Math.asin(clamp(way.dot(x), -1, 1)), slant = Math.sign(off) * clamp(Math.abs(off) - BEND, 0, SLANT), x0 = x.clone();
      x.multiplyScalar(Math.cos(slant)).addScaledVector(z, -Math.sin(slant)); z.multiplyScalar(Math.cos(slant)).addScaledVector(x0, Math.sin(slant));
      const at = on.clone().addScaledVector(y, r + 0.0135).addScaledVector(z, -0.03);
      layHand(hand, { at, x, y, z, curl });
      hand.userData.thumb.rotation.set(lerp(0.3, clamp(0.55 + r * 23, 0.6, 1.35), clamp(curl / 0.5)), -0.2, 0);   // round the near side of it, across from the fingers
      arm.bones(at, hint);
    },
    hold(o, elbow) { root.visible = true; arm.over = false; layHand(hand, o); arm.bones(o.at, elbow, true); },   // as somebody else has worked it out: { at, x, y, z, curl }
    point(at, elbow) { arm.set(at, elbow, 0.75, 1); const f = hand.userData; f.near.rotation.x = 0.35; f.far.rotation.x = 0.5; f.thumb.rotation.set(0.6, -0.2, 0); },
    hide() { root.visible = false; arm.over = false; },
  };
  hand.matrixAutoUpdate = false;
  return arm;
}

// ---- The kendama in his hand, first person, by kendama.js's own rules and drawn as the game draws it. hand: where it is held (HAND in
// kenMesh.js is the right one). step(dt, input, at, facing) moves it a frame and returns what happened, sounds made; view(S, at, facing) is
// his eyes on it. ----
export function createDama(scene, { sound, colour = 0xc23a3a, arm, hand, rand, model = null } = {}) {
  const m = model ?? kenModel(colour), S = { ...kenPose(), pause: 0, shake: 0, camUp: 0, camUpV: 0 }, ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0022, 6, 28), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }));
  m.g.traverse(o => { o.frustumCulled = false; });
  ring.renderOrder = 5; ring.visible = false; scene.add(m.g, ring);
  // The left hand holds it as the right one does seen in a mirror (Finn, 2026-12-24: the hand was "like flipped over in a weird way"): it is posed for the
  // right and turned over the plane down the middle of him, and the ken, the same on both its sides, over its own.
  const lefty = (hand?.[0] ?? 1) < 0, held = hand && [Math.abs(hand[0]), hand[1], hand[2]], side = V(0, 0, 0);
  const mirror = (K, at) => {
    side.copy(K.hf(at, [1, 0, 0])).sub(at).normalize();
    const over = p => p.clone().addScaledVector(side, -2 * ((p.x - at.x) * side.x + (p.y - at.y) * side.y + (p.z - at.z) * side.z)), way = v => v.clone().addScaledVector(side, -2 * v.dot(side));
    const turn = q => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(way(V(1, 0, 0).applyQuaternion(q)), way(V(0, 1, 0).applyQuaternion(q)), way(V(0, 0, -1).applyQuaternion(q))));
    return { ...K, fist: over(K.fist), palm: { ...K.palm, x: way(K.palm.x), y: way(K.palm.y), z: way(K.palm.z), at: over(K.palm.at) }, kenAt: over(K.kenAt), tamaAt: over(K.tamaAt), tie: over(K.tie), H: over(K.H), H0: over(K.H0), U: way(K.U), kenQ: turn(K.kenQ), tamaQ: turn(K.tamaQ) };
  };
  const D = {
    k: KD.createKendama(rand ? { rand } : {}), S, m, K: null,
    step(dt, i, at, f) {
      const k = D.k, go = S.pause > 0 ? 0 : dt; S.pause -= dt;
      const events = k.step(go, i);
      for (const e of events) {
        kenEvent(e, k, S);
        if (e.type === 'land') { const st = KD.STATES[k.state], spot = st.spot ?? st.pose; if (['spike', 'sspike', 'airplane'].includes(spot)) sound?.tock(); else sound?.clack({ big: 0.85, small: 1.25, base: 1 }[spot] ?? 1.05); S.pause = 0.06; }
        else if (e.type === 'tap') sound?.clack(1.4); else if (e.type === 'swap') sound?.tock();
        else if (e.type === 'miss') { sound?.bonk(); S.shake = 0.25; }
      }
      const K0 = poseKen(k, S, at, f, dt, { x: i.x, ...(hand ? { hand: held } : {}) }), K = D.K = lefty ? mirror(K0, at) : K0, q = lefty ? K.kenQ : S.q;
      m.ken.position.copy(K.kenAt); m.ken.quaternion.copy(K.kenQ); m.tama.position.copy(K.tamaAt); m.tama.quaternion.copy(K.tamaQ);
      hangString(m.string, m.rope, K.tie, K.tamaAt, dt, S, K);
      if (arm) arm.hold(K.palm, K.hf(K.palm.at, [lefty ? -0.25 : 0.25, -0.17, -0.25]));   // turned as the game turns it (kenMesh.js): round the handle by its axis alone it was a penguin's grip on a base cup, and jumped to the other side of it on the way
      const judge = K.flying ? k.judge() : null;
      ring.visible = K.flying && k.timeLeft() < 0.6;
      if (ring.visible) { ring.position.copy(K.tamaHeld ? K.hf(K.tamaAt, [0, 0.03, 0]) : K.kenAt.clone().add(V(...KD.POSES[k.pose].local).applyQuaternion(q))); ring.material.color.set(judge.ok ? 0x4ade80 : 0xf59e0b); ring.scale.setScalar(judge.ok ? 1.25 : 1); }
      const up = K.look;   // as activities.js has it
      [S.camUp, S.camUpV] = springTo(S.camUp, S.camUpV, up, 9, dt); S.shake = Math.max(0, S.shake - dt);
      return events;
    },
    eyes(at) { const { hf, H0 } = D.K; return [hf(at, [0, 1.62 + S.eye, 0]), hf(H0, [lefty ? 0.04 : -0.04, 0.1 + S.camUp + S.eye, 0.05])]; },
    view(stage, at, fov = 55) { const [e, a] = D.eyes(at), s = S.shake > 0 ? 0.012 : 0; e.x += (Math.random() - 0.5) * s; e.y += (Math.random() - 0.5) * s; stage.look(e, a, fov); ring.quaternion.copy(stage.camera.quaternion); },
    drop() { m.g.removeFromParent(); ring.removeFromParent(); arm?.hide(); },
  };
  return D;
}

// ---- The set: its own canvas over everything but the words, with the camera, the sound, the controls and the loop. each frame: tick(dt)
// after the stage, before the picture. run() plays the steps and then takes it all away. ----
export function openSet({ settings = {}, leave, sky = 0x000000, fov = 50, shadows = true, exposure = 1.15 }) {
  const canvas = document.createElement('canvas');
  canvas.id = 'secondset'; canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:55;display:block;touch-action:none';
  document.body.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), camera = tallView(new THREE.PerspectiveCamera(fov, 1, 0.03, 400));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color(sky);
  const size = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, { balanced: 1.5, fast: 1 }[settings.sharp] ?? 2)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const sound = createSound(), touch = createTouch(), input = createInput({ settings, touch }), S = createStage({ renderer, scene, camera, sound, input, onMenu: leave, settings, kept: name => { remember(settings, [name]); if (name === 'volume' || name === 'music') music.volume(); if (name === 'volume') sound.setVolume(settings.volume); if (name === 'sharp') size(); } }), ticks = [];
  sound.setVolume(settings.volume ?? 0.6); music.use(settings);
  const wake = () => sound.start();
  for (const e of ['pointerdown', 'keydown', 'gamepadconnected']) addEventListener(e, wake);
  touch.layout('none');
  const wear = document.createElement('style'); wear.textContent = 'body.second #touch{z-index:62} body.second #touch .top button:not(:last-child){display:none} body.touching #second .count{bottom:auto;top:16vh}'; document.head.append(wear);
  touch.root.style.setProperty('display', 'none');   // its own, not the first #touch there is: a room opened from the world has the world's under it
  let raf = 0, last = performance.now();
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (input.press || awake()) wake();                    // awake: the scene before was heard, so there is no press to wait for
    if (S.frame(dt)) for (const f of ticks) f(dt);
    renderer.render(scene, camera);
  };
  window.second = S;
  return {
    S, scene, camera, renderer, sound, input, touch, ticks,
    // The on-screen buttons, by name (touch.js GAMES, or 'ride'), or none; only ever seen by fingers.
    buttons(kind) { const el = touch.root; touch.layout(kind === 'ride' ? null : kind || 'none'); kind ? el.style.removeProperty('display') : el.style.setProperty('display', 'none'); S.fingers = !!kind; },
    async run(steps, from, each) {
      S.dark = 1; raf = requestAnimationFrame(loop);
      try { await S.play(steps, from, { each, playing: () => !!S.fingers && input.using === 'touch' }); }
      finally {
        cancelAnimationFrame(raf); removeEventListener('resize', size);
        for (const e of ['pointerdown', 'keydown', 'gamepadconnected']) removeEventListener(e, wake);
        sound.end(); input.dispose(); S.dispose();
        scene.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } });
        touch.root.remove(); wear.remove(); document.body.classList.remove('touching', 'padTouch');
        renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
      }
    },
  };
}
