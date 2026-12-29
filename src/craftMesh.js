// The aircraft that go straight up, as they are drawn (docs/planes.md): the Quill, the Brevet, the Dropper, the Whip and the Flat Pedal. All ours, copied from nothing, named after bike parts
// as the Mudguard is. Nose along +z, stood on y = 0, the bike lashed along the right side (-x). What doesn't move is one mesh; each engine is one more, and swings over whole. Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { DARK, METAL, WOOD, COPPER, HIDE, put, box, tube, ball, skin, wing, plate, fin, wheel } from './planeMesh.js';

const GLASS = () => new THREE.MeshLambertMaterial({ color: 0xbfe0e8, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
const BRASS = 0xc9983e, CREAM = 0xf4ecd8;
// A body of rings: [z, half as wide, top, bottom], squarer than round. The stripe runs along its shoulder.
const pod = (g, H, hull, stripe, belly = hull) => skin(g, H.map(([z, w, top, low]) => Array.from({ length: 12 }, (_, k) => { const a = (k + 0.5) / 12 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), sq = q => Math.sign(q) * Math.abs(q) ** 0.78; return [w * sq(s), (top + low) / 2 + (top - low) / 2 * sq(c), z]; })), { hull, stripe, belly }, (r, k) => k === 2 || k === 8 ? 'stripe' : k > 2 && k < 8 ? 'belly' : 'hull');
function cockpit(g, body, y, z, w = 0.4) {
  put(g, new THREE.CylinderGeometry(w, w, 0.05, 16), DARK, [0, y, z]).scale.set(1, 1, 1.35);
  put(g, new THREE.TorusGeometry(w, 0.052, 6, 18), HIDE, [0, y + 0.02, z], [Math.PI / 2, 0, 0]).scale.set(1, 1.35, 1);
  box(g, w * 1.45, 0.16, 0.06, DARK, [0, y + 0.08, z + 0.52], [-0.4, 0, 0]); for (const x of [-0.15, 0.02, 0.17]) put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 9), 0xf1ead6, [x, y + 0.1, z + 0.485], [Math.PI / 2 - 0.4, 0, 0]);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(w + 0.02, w - 0.02, 0.32, 12, 1, true, -1.15, 2.3), GLASS()); glass.position.set(0, y + 0.2, z + 0.22); glass.matrixAutoUpdate = false; glass.updateMatrix(); body.add(glass);
}
const cradle = (g, x, y, zs, from) => { for (const z of zs) { tube(g, [from, y + 0.06, z], [x - 0.02, y, z], 0.024, METAL); tube(g, [x - 0.02, y, z], [x - 0.04, y + 0.14, z], 0.022, METAL); } };
// An engine in its hoop, blowing along +z, on a pivot at `at`. blades: how many. { g, turn }
function fan(body, at, r, { blades = 3, hoop = BRASS, cowl = CREAM, long = 0.55 } = {}) {
  const g = new THREE.Group(), still = new THREE.Group(), b = new THREE.Group(); g.position.set(...at); body.add(g); g.add(still, b);
  put(still, new THREE.CylinderGeometry(r * 0.2, r * 0.12, long, 10), cowl, [0, 0, -long * 0.42], [Math.PI / 2, 0, 0]);
  if (hoop) { put(still, new THREE.TorusGeometry(r * 1.07, r * 0.055, 6, 22), hoop).scale.z = 3.2; put(still, new THREE.TorusGeometry(r * 1.09, r * 0.045, 5, 22), cowl, [0, 0, r * 0.15]); for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.5; tube(still, [0, 0, -0.1], [Math.sin(a) * r * 1.05, Math.cos(a) * r * 1.05, -0.08], 0.022, METAL, 0.022, 4); } }
  ball(b, r * 0.17, hoop || BRASS, [0, 0, 0.06], [1, 1, 1.4]);
  for (let k = 0; k < blades; k++) { const on = new THREE.Group(); on.rotation.z = k * Math.PI * 2 / blades; b.add(on); box(on, r * 0.16, r * 0.92, 0.03, WOOD, [0, r * 0.5, 0.02], [0, 0.4, 0]); box(on, r * 0.155, r * 0.1, 0.034, 0xe9b949, [0, r * 0.91, 0.02], [0, 0.4, 0]); }
  bakeFlat(still); bakeFlat(b);
  const disc = new THREE.Mesh(new THREE.RingGeometry(r * 0.15, r * 0.98, 24), new THREE.MeshBasicMaterial({ color: 0x4a3a2c, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); disc.position.z = 0.03; disc.visible = false; g.add(disc);
  return { g, turn(a, spin, dir = 1) { b.rotation.z = a * dir; disc.visible = spin > 0.35; disc.material.opacity = 0.17 * Math.min(1, (spin - 0.35) / 0.3); b.visible = spin < 0.8; } };
}
const UP = -Math.PI / 2;
// What planes.js asks of every one: turn(angle, spin), tilt(0 up to 1 forward), stick(pitch, yaw, roll: how it is being turned, rad/s), wheels.
const made = (body, g, fans, more) => {
  bakeFlat(g); body.add(g); g.matrixAutoUpdate = false; g.updateMatrix();
  return { body, gear: [], wheels() {}, stick() {}, tilt(k) { for (const f of fans) if (!f.fixed) f.g.rotation.x = UP * (1 - k); }, turn(a, spin) { fans.forEach((f, i) => f.turn(a, spin, i % 2 ? -1 : 1)); }, ...more };
};

// The Quill: a glider with a seat in it. Long thin wings, a tail like a feather's vane, and a wooden fan in a brass hoop on each wing that swings over.
function quill(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  pod(g, [[2.0, 0.05, 1.08, 0.98], [1.82, 0.24, 1.22, 0.78], [1.3, 0.42, 1.36, 0.58], [0.5, 0.48, 1.4, 0.5], [-0.4, 0.42, 1.42, 0.56], [-1.3, 0.22, 1.38, 0.86], [-2.4, 0.1, 1.38, 1.14], [-3.9, 0.055, 1.44, 1.32]], hull, stripe);
  cockpit(g, body, 1.38, 0.55, 0.38);
  ball(g, 0.07, 0xfff3cf, [0, 1.12, 1.95], [1, 1, 0.8]);
  wing(g, { half: 5.6, chord: 0.98, y: 1.5, z: -0.35, rise: 0.055, thick: 0.09, main: wings, tip: stripe, band: 0.86 });
  for (const s of [-1, 1]) {
    // Three quills at each wing's end, spread like a hawk's.
    for (let k = 0; k < 3; k++) { const o = box(g, 0.75 - k * 0.1, 0.018, 0.13, k % 2 ? wings : stripe, [s * (5.72 - k * 0.09), 1.86 + 0.05 * (2 - k), -0.2 - k * 0.2], [0, s * (0.1 + 0.28 * k), s * (0.32 - 0.1 * k)]); o.castShadow = true; }
    tube(g, [s * 0.4, 0.85, -0.3], [s * 2.0, 1.55, -0.32], 0.028, WOOD);
    // The tail: a V, ribbed like a feather.
    const t = (z, u) => [s * (0.05 + u * 0.95), 1.42 + u * 0.95, z];
    skin(g, [[t(-3.2, 0), t(-4.05, 0)], [t(-3.55, 0.55), t(-4.2, 0.55)], [t(-3.95, 1), t(-4.4, 1)]].map(([a, b]) => { const r = [a, [a[0] + s * 0.02, a[1] - 0.03, a[2]], [b[0] + s * 0.02, b[1] - 0.03, b[2]], b]; return s < 0 ? r : r.reverse(); }), { a: wings, b: stripe }, r => r ? 'b' : 'a');
    tube(g, [s * 0.3, 0.6, 0.55], [s * 0.62, 0.05, 0.75], 0.03, METAL); tube(g, [s * 0.3, 0.6, -0.4], [s * 0.62, 0.05, -0.3], 0.03, METAL);
    tube(g, [s * 0.62, 0.045, -0.75], [s * 0.62, 0.045, 1.1], 0.045, WOOD); tube(g, [s * 0.62, 0.045, 1.1], [s * 0.62, 0.2, 1.4], 0.04, WOOD, 0.025);
  }
  cradle(g, -0.68, 0.72, [-0.5, -1.55], -0.2);
  const fans = [-1, 1].map(s => fan(body, [s * 2.05, 1.64, 0.32], 0.62, { cowl: stripe }));
  return made(body, g, fans, { seat: [0, 0.68, 0.38], bike: [-0.68, 0.76, -1.02], half: 5.8 });
}
// The Brevet: longer, two seats, a bag on the nose and a lamp over it, for going a long way: a big three-bladed airscrew at the end of each stub of a wing, and a fan in its tail.
function brevet(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  pod(g, [[3.3, 0.16, 1.34, 1.0], [3.05, 0.4, 1.52, 0.76], [2.2, 0.56, 1.7, 0.56], [0.9, 0.62, 1.78, 0.5], [-0.8, 0.58, 1.78, 0.56], [-2.3, 0.36, 1.72, 0.86], [-3.8, 0.17, 1.72, 1.3], [-4.9, 0.08, 1.76, 1.54]], hull, stripe);
  cockpit(g, body, 1.76, 1.5, 0.42); put(g, new THREE.CylinderGeometry(0.36, 0.36, 0.05, 14), HIDE, [0, 1.79, 0.15]).scale.set(1, 1, 1.3);     // the second seat, its cover buttoned on
  box(g, 0.62, 0.34, 0.42, 0x6d7a52, [0, 1.6, 2.72], [0.18, 0, 0]); box(g, 0.64, 0.12, 0.44, HIDE, [0, 1.76, 2.7], [0.18, 0, 0]); for (const x of [-0.17, 0.17]) box(g, 0.05, 0.3, 0.02, HIDE, [x, 1.6, 2.95], [0.18, 0, 0]);   // the bag
  ball(g, 0.11, 0xfff3cf, [0, 1.32, 3.32], [1, 1, 0.7]); put(g, new THREE.TorusGeometry(0.11, 0.025, 5, 12), METAL, [0, 1.32, 3.33]);
  wing(g, { half: 4.7, chord: 1.75, y: 1.82, z: 0, thick: 0.15, main: wings, tip: stripe, band: 0.75, cut: u => ({ x: 4.7 * u, y: 0.05 + 0.25 * u * u, z: -0.18 * u * u, chord: 1.8 * Math.sqrt(1 - 0.72 * u * u) }) });
  wing(g, { half: 1.5, chord: 0.62, y: 1.34, z: 2.35, root: 0.4, rise: 0.02, thick: 0.05, main: wings, tip: stripe, band: 0.7 });
  for (const s of [-1, 1]) {
    tube(g, [s * 0.5, 0.95, 0], [s * 2.6, 1.92, 0], 0.045, WOOD);
    fin(g, [[-3.75, 1.72], [-4.55, 3.2], [-5.2, 3.3], [-5.4, 2.5], [-5.05, 1.68]], 0.07, wings, stripe, -4.82, s * 0.95);
    tube(g, [s * 0.4, 0.75, 0.0], [s * 1.02, 0.36, -0.05], 0.05, METAL); wheel(g, s * 1.08, 0.34, -0.05, 0.34, 0.2);
    // Real mudguards over the wheels, as anything called that must have.
    for (let i = 0; i < 6; i++) { const p = a => [s * 1.08, 0.34 + 0.42 * Math.sin(a), -0.05 + 0.42 * Math.cos(a)], a = 0.1 + i * 0.5; tube(g, p(a), p(a + 0.52), 0.045, METAL, 0.045, 5).scale.x = 2.6; }
  }
  wing(g, { half: 1.0, chord: 0.8, y: 1.74, z: -4.45, rise: 0, thick: 0.05, main: wings, tip: wings });
  tube(g, [0, 0.8, 2.4], [0, 0.3, 2.55], 0.045, METAL); wheel(g, 0, 0.26, 2.55, 0.26, 0.14);
  cradle(g, -0.78, 0.86, [-0.85, -2.05], -0.3);
  const fans = [-1, 1].map(s => { const f = fan(body, [s * 4.62, 2.12, 0.35], 1.25, { hoop: null, cowl: stripe, long: 0.6 }), n = new THREE.Group(); put(n, new THREE.ConeGeometry(0.22, 1.5, 12), stripe, [0, 0, -1.2], [-Math.PI / 2, 0, 0]); put(n, new THREE.CylinderGeometry(0.235, 0.235, 0.09, 14), BRASS, [0, 0, -0.42], [Math.PI / 2, 0, 0]); ball(n, 0.24, hull, [0, 0, 0.1], [1, 1, 1.5]); bakeFlat(n); f.g.add(n); return f; }); fans.push({ ...fan(body, [0, 2.45, -4.7], 0.5, { cowl: stripe, blades: 4 }) });
  return made(body, g, fans, { seat: [0, 1.04, 1.33], bike: [-0.78, 0.92, -1.45], half: 5.2 });
}
// The Dropper: a flying boat that goes straight up and down. One high wing on struts, an engine up on it each side, and a fat float either hand instead of a wheel.
function dropper(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  const H = [[3.2, 0.07, 1.06, 0.9, 0.82], [2.95, 0.36, 1.2, 0.76, 0.5], [2.1, 0.64, 1.34, 0.56, 0.2], [0.8, 0.72, 1.4, 0.48, 0.12], [-0.6, 0.68, 1.38, 0.5, 0.16], [-0.62, 0.67, 1.38, 0.6, 0.4], [-2.0, 0.42, 1.34, 0.86, 0.72], [-3.7, 0.16, 1.44, 1.16, 1.08]];
  skin(g, H.map(([z, w, top, ch, k]) => [[0, k, z], [w * 0.92, ch, z], [w, ch + (top - ch) * 0.35, z], [w * 0.97, ch + (top - ch) * 0.66, z], [w * 0.6, top - 0.04, z], [0, top, z], [-w * 0.6, top - 0.04, z], [-w * 0.97, ch + (top - ch) * 0.66, z], [-w, ch + (top - ch) * 0.35, z], [-w * 0.92, ch, z]].reverse()), { hull, stripe, under: wings }, (r, k) => { const s = 8 - k; return s === 2 || s === 6 ? 'stripe' : k === 9 || s === 0 || s === 8 ? 'under' : 'hull'; });
  cockpit(g, body, 1.42, 1.15, 0.42);
  for (const z of [2.45, 2.62]) box(g, 0.3, 0.05, 0.05, METAL, [0, 1.3, z]); put(g, new THREE.TorusGeometry(0.2, 0.045, 6, 14), 0xe8743b, [0, 1.42, -1.15], [0.3 - Math.PI / 2, 0, 0]);       // a cleat, and a life ring
  wing(g, { half: 5.0, chord: 1.45, y: 2.62, z: 0.05, rise: 0.035, thick: 0.13, main: wings, tip: stripe, band: 0.84 });
  for (const s of [-1, 1]) {
    for (const z of [0.4, -0.45]) { tube(g, [s * 0.5, 1.3, z], [s * 0.6, 2.68, z], 0.035, WOOD); tube(g, [s * 0.66, 0.95, z], [s * 2.5, 2.7, z], 0.038, WOOD); tube(g, [s * 0.66, 0.7, z], [s * 1.75, 0.5, z], 0.04, METAL); }
    ball(g, 0.27, stripe, [s * 1.85, 0.42, 0], [0.95, 0.9, 3.6]);
    tube(g, [s * 0.1, 1.3, -3.4], [s * 0.85, 2.1, -3.6], 0.02, WOOD);
  }
  fin(g, [[-2.4, 1.36], [-3.3, 2.85], [-4.0, 2.95], [-4.35, 2.2], [-4.1, 1.38]], 0.08, wings, stripe, -3.64);
  wing(g, { half: 1.7, chord: 0.85, y: 2.12, z: -3.6, rise: 0, thick: 0.05, main: wings, tip: stripe, band: 0.75 });
  cradle(g, -0.86, 0.94, [-0.95, -2.15], -0.3);
  const fans = [-1, 1].map(s => fan(body, [s * 2.5, 2.98, 0.75], 0.92, { cowl: stripe, long: 1.0 }));
  return made(body, g, fans, { seat: [0, 0.68, 0.98], bike: [-0.86, 0.98, -1.55], half: 5.2 });
}
// Both that point their engines: the hoops swing with the stick as well as over for the hover. swing(k, roll) is how far each leans, by which side it is on.
const steers = (m, fans) => {
  let up = 0, at = [0, 0, 0]; const lay = () => fans.forEach(f => f.g.rotation.set(UP * up * f.front - at[0] * f.front - at[2] * f.side, at[1] * f.front, 0, 'YXZ'));
  m.tilt = k => { up = 1 - k; lay(); };
  m.stick = (...to) => { at = at.map((a, i) => a + (Math.max(-0.55, Math.min(0.55, to[i] * 0.28)) - a) * 0.25); lay(); };
  return m;
};
// The Whip: a swallow. A thin body, wings bent back like a new moon, a long forked tail, and behind the wings two hoops that point where you push.
function whip(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  pod(g, [[4.0, 0.05, 1.12, 1.02], [3.8, 0.19, 1.22, 0.9], [3.0, 0.31, 1.33, 0.76], [1.7, 0.4, 1.42, 0.66], [0.3, 0.44, 1.46, 0.64], [-1.2, 0.36, 1.44, 0.74], [-2.5, 0.2, 1.38, 0.94], [-3.3, 0.08, 1.34, 1.12]], hull, stripe, wings);
  cockpit(g, body, 1.43, 0.15, 0.37);
  ball(g, 0.3, hull, [0, 1.44, -0.75], [0.75, 0.9, 2.4]);                                                          // the fairing behind your head
  wing(g, { half: 4.7, chord: 1.75, y: 1.12, z: 0, thick: 0.13, main: wings, tip: stripe, band: 0.72, ribs: 12, cut: u => ({ x: 4.7 * u, z: 0.45 + 0.75 * Math.sin(Math.min(1, u * 2.6) * Math.PI / 2) * (1 - u) - 2.9 * u ** 2.1, chord: 1.75 * (1 - 0.86 * u ** 1.5), y: 0.42 * Math.sin(Math.min(1, u * 1.9) * Math.PI / 2) - 0.12 * u * u }) });
  for (const s of [-1, 1]) {
    // The fork of the tail: each half one long feather, and out of the top of each, along its own line, a fin swept back as the wings are, leaning out a little, its back edge the rudder.
    const t = (x, z) => [s * x, 1.24 + x * 0.12, z];
    skin(g, [[t(0.03, -2.1), t(0.03, -3.1)], [t(0.5, -2.75), t(0.42, -3.75)], [t(1.05, -4.0), t(0.9, -4.6)], [t(1.35, -5.3), t(1.3, -5.4)]].map(([a, b]) => { const r = [a, [a[0], a[1] - 0.07, a[2]], [b[0], b[1] - 0.05, b[2]], b]; return s < 0 ? r : r.reverse(); }), { a: wings, b: stripe }, r => r > 1 ? 'b' : 'a');
    const F = [[0, 0.98, 0.09], [0.22, 0.8, 0.075], [0.5, 0.66, 0.06], [0.78, 0.5, 0.045], [0.98, 0.32, 0.03], [1.1, 0.12, 0.02]].map(([h, c, w]) => { const f = -2.85 - 0.62 * h ** 1.35 - 0.12 * h, x = 0.52 + 0.24 * h, y = 1.27 + h; return [[x, y, f], [x + w, y, f - c * 0.35], [x + w * 0.7, y, f - c * 0.68], [x, y, f - c], [x - w * 0.7, y, f - c * 0.68], [x - w, y, f - c * 0.35]].map(([a, b, d]) => [s * a, b, d]); });
    skin(g, s < 0 ? F.map(r => [...r].reverse()) : F, { hull, stripe }, (r, k) => { const m = s < 0 ? 4 - k : k; return m === 2 || m === 3 ? 'stripe' : 'hull'; });
    // Six short copper pipes a side, out of the long nose.
    for (let k = 0; k < 6; k++) tube(g, [s * 0.27, 1.16, 2.95 - k * 0.2], [s * 0.42, 1.24, 2.84 - k * 0.2], 0.042, COPPER, 0.05);
    tube(g, [s * 0.3, 0.75, 0.75], [s * 0.85, 0.3, 0.8], 0.045, METAL); wheel(g, s * 0.92, 0.28, 0.8, 0.28, 0.14); ball(g, 0.33, stripe, [s * 0.92, 0.4, 0.74], [0.42, 0.72, 1.35]);
    // The arms the hoops hang in.
    for (const x of [0.62, 2.08]) tube(g, [s * x, 1.34, -0.1], [s * x, 1.42, -1.3], 0.04, METAL);
  }
  ball(g, 0.09, 0xfff3cf, [0, 1.07, 4.0]);
  tube(g, [0, 0.95, -2.7], [0, 0.32, -2.95], 0.04, METAL); wheel(g, 0, 0.17, -2.98, 0.17, 0.1);
  cradle(g, -0.62, 1.42, [0.35, -0.6], -0.3);
  const fans = [-1, 1].map(s => ({ ...fan(body, [s * 1.35, 1.42, -1.35], 0.64, { cowl: hull, blades: 4, long: 0.5, hoop: hull }), front: 1, side: s }));
  return steers(made(body, g, fans, { seat: [0, 0.73, 0.0], bike: [-0.62, 1.44, -0.1], half: 4.7 }), fans);
}
// The Barrel Adjuster: one long line from its nose to its tail, on gull wings. The airscrew at each end is on a knuckle of knurled brass, which is what it is named for, and points where you push;
// both look up at the sky to hover. Its legs are lugged fork blades with a bicycle's wheel and mudguard on each.
function adjuster(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  const line = [[2.75, 0.2, 1.4], [2.4, 0.29, 1.39], [1.7, 0.4, 1.36], [0.7, 0.47, 1.35], [-0.5, 0.43, 1.38], [-1.8, 0.31, 1.45], [-3.2, 0.19, 1.54], [-4.3, 0.12, 1.62]];
  skin(g, line.map(([z, r, y]) => Array.from({ length: 14 }, (_, k) => { const a = (k + 0.5) / 14 * Math.PI * 2; return [r * Math.sin(a), y + r * 1.12 * Math.cos(a), z]; })), { hull, stripe, wings }, (r, k) => k === 3 || k === 9 ? 'stripe' : k > 3 && k < 9 ? 'wings' : 'hull');
  cockpit(g, body, 1.86, 0.25, 0.37); ball(g, 0.26, hull, [0, 1.8, -0.62], [0.8, 0.95, 2.6]); box(g, 0.34, 0.3, 0.07, HIDE, [0, 2.0, -0.24], [-0.15, 0, 0]);
  // The gull: up steeply from the body to the knee, then out long and nearly level to a fine tip.
  const gull = u => ({ x: 5.1 * u, y: 0.66 * Math.sin(Math.min(1, u / 0.36) * Math.PI / 2) - 0.1 * Math.max(0, u - 0.36), z: 0.28 * Math.sin(u * Math.PI) - 0.42 * u * u, chord: 1.62 * (0.78 + 0.34 * Math.sin(Math.min(1, u / 0.36) * Math.PI / 2)) * Math.sqrt(Math.max(0.012, 1 - (u * 0.995) ** 2.6)) });
  wing(g, { half: 5.1, chord: 1.7, y: 1.26, z: 0.2, thick: 0.15, main: wings, tip: hull, band: 0.8, ribs: 11, cut: gull });
  wing(g, { half: 1.75, chord: 0.8, y: 1.62, z: -3.65, thick: 0.05, main: wings, tip: hull, band: 0.7, ribs: 5, cut: u => ({ x: 1.75 * u, y: 0.1 * u, z: -0.22 * u * u, chord: 0.85 * Math.sqrt(Math.max(0.02, 1 - (u * 0.99) ** 2.4)) }) });
  // One tall round-topped fin.
  fin(g, [[-1.6, 1.62], [-2.55, 2.7], [-3.25, 2.95], [-3.62, 2.2], [-3.4, 1.66]], 0.05, wings, stripe, -3.05);
  for (const s of [-1, 1]) {
    const knee = [s * 1.55, 1.78, 0.42], foot = [s * 1.62, 0.36, 0.72];
    for (const o of [-0.09, 0.09]) { tube(g, [knee[0] + o, knee[1], knee[2]], [foot[0] + o, 0.95, 0.5], 0.034, stripe, 0.03, 7); tube(g, [foot[0] + o, 0.95, 0.5], [foot[0] + o, foot[1], foot[2]], 0.03, stripe, 0.02, 7); }      // blades, raked at the foot
    box(g, 0.27, 0.07, 0.11, BRASS, [s * 1.6, 0.97, 0.5]); wheel(g, foot[0], foot[1], foot[2], 0.36, 0.13);
    for (let i = 0; i < 7; i++) { const q = a => [foot[0], foot[1] + 0.42 * Math.sin(a), foot[2] + 0.42 * Math.cos(a)], a = 0.5 + i * 0.34; tube(g, q(a), q(a + 0.36), 0.035, 0xc9ced2, 0.035, 5).scale.x = 2.2; }
    tube(g, [s * 0.4, 1.12, 0.45], [s * 1.52, 1.12, 0.47], 0.022, METAL); tube(g, [s * 0.42, 1.15, -0.2], [s * 2.6, 1.84, 0.1], 0.026, WOOD);
    for (let k = 0; k < 4; k++) tube(g, [s * 0.25, 1.45, 2.25 - k * 0.22], [s * 0.4, 1.38, 2.1 - k * 0.22], 0.036, COPPER, 0.042);
    tube(g, [s * 0.1, 1.7, -3.6], [s * 0.95, 1.7, -3.7], 0.012, METAL);
  }
  tube(g, [0, 1.4, -3.5], [0, 0.6, -3.9], 0.03, stripe); wheel(g, 0, 0.47, -3.95, 0.17, 0.07);
  cradle(g, -0.72, 0.95, [-0.75, -1.8], -0.3);
  // An airscrew on its knuckle: at the nose and at the tail.
  const screw = (z, y, r, back) => {
    const f = fan(body, [0, y, z], r, { hoop: null, cowl: hull, blades: back ? 3 : 2, long: 0.01 }), n = new THREE.Group(); f.g.add(n);
    if (back) f.g.scale.z = -1;
    const cone = put(n, new THREE.ConeGeometry(0.19, 0.55, 14), stripe, [0, 0, 0.72], [Math.PI / 2, 0, 0]); cone.scale.set(1, 1, 1);
    put(n, new THREE.CylinderGeometry(0.19, 0.2, 0.44, 14), hull, [0, 0, 0.22], [Math.PI / 2, 0, 0]); ball(n, 0.2, METAL, [0, 0, 0]);
    put(n, new THREE.CylinderGeometry(0.215, 0.215, 0.13, 14), BRASS, [0, 0, 0.1], [Math.PI / 2, 0, 0]); for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; box(n, 0.03, 0.03, 0.13, BRASS, [Math.sin(a) * 0.218, Math.cos(a) * 0.218, 0.1], [0, 0, -a]); }
    bakeFlat(n); for (const o of f.g.children) if (o !== n) o.position.z += 0.42;
    return { ...f, front: back ? -1 : 1, side: 0 };
  };
  const fans = [screw(2.82, 1.4, 1.2, false), screw(-4.42, 1.63, 0.78, true)];
  return steers(made(body, g, fans, { seat: [0, 1.17, 0.1], bike: [-0.72, 1.0, -1.28], half: 5.1 }), fans);
}
// The Flat Pedal: a bicycle's flat pedal grown big enough to stand on, pins and all: a wooden deck turned up at both ends, a fan on a curved arm at each corner, a windscreen and a basket.
function flatpedal(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  // The deck, plank by plank, kicked up fore and aft, in a round-cornered rim.
  const rise = z => 0.42 + 0.2 * Math.max(0, Math.abs(z + 0.1) - 0.95) ** 1.5, wide = z => 0.68 * Math.sqrt(Math.max(0.2, 1 - Math.max(0, (Math.abs(z + 0.1) - 0.85) / 0.75) ** 2));
  for (let k = 0; k < 13; k++) { const z = -1.54 + k * 0.24, d = 0.12, a = Math.atan2(rise(z + d) - rise(z - d), 2 * d); box(g, wide(z) * 2, 0.06, 0.222, k % 4 === 2 ? 0xb98550 : WOOD, [0, rise(z), z], [-a, 0, 0]); }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 13; k++) { const p = z => [s * (wide(z) + 0.03), rise(z) + 0.01, z], z = -1.66 + k * 0.24; tube(g, p(z), p(z + 0.24), 0.055, hull, 0.055, 7); }
    for (const z of [0.72, 0.36, 0, -0.36, -0.72, -1.0]) put(g, new THREE.CylinderGeometry(0.02, 0.026, 0.1, 6), BRASS, [s * 0.71, 0.52, z]);      // its pins
    tube(g, [s * 0.5, 0.06, 0.95], [s * 0.5, 0.06, -1.1], 0.04, WOOD); tube(g, [s * 0.5, 0.06, 0.95], [s * 0.5, 0.2, 1.22], 0.036, WOOD, 0.025); for (const z of [0.6, -0.8]) tube(g, [s * 0.42, 0.38, z], [s * 0.5, 0.07, z], 0.03, METAL);
  }
  for (const z of [1.33, -1.53]) tube(g, [-wide(z) - 0.03, rise(z) + 0.01, z], [wide(z) + 0.03, rise(z) + 0.01, z], 0.055, hull, 0.055, 7);
  tube(g, [0, 0.31, -1.45], [0, 0.31, 1.25], 0.085, stripe, 0.085, 10); ball(g, 0.11, METAL, [0, 0.31, 1.28]); ball(g, 0.11, METAL, [0, 0.31, -1.48]);        // the axle, under it
  // Stem, swept-back bars, a bell, a lamp and a little screen.
  tube(g, [0, 0.42, 0.98], [0, 1.4, 0.76], 0.04, METAL); tube(g, [0, 1.4, 0.76], [0, 1.44, 0.86], 0.034, METAL); tube(g, [-0.2, 1.45, 0.86], [0.2, 1.45, 0.86], 0.022, METAL);
  for (const s of [-1, 1]) { tube(g, [s * 0.2, 1.45, 0.86], [s * 0.39, 1.5, 0.74], 0.022, METAL); tube(g, [s * 0.39, 1.5, 0.74], [s * 0.43, 1.49, 0.48], 0.03, HIDE); tube(g, [s * 0.2, 0.46, 1.06], [s * 0.22, 1.0, 1.0], 0.02, METAL); }
  ball(g, 0.12, 0xfff3cf, [0, 1.1, 1.0], [1, 1, 0.7]); put(g, new THREE.TorusGeometry(0.12, 0.028, 5, 14), BRASS, [0, 1.1, 1.02]); ball(g, 0.045, BRASS, [0.14, 1.5, 0.84]);
  const shield = put(g, new THREE.CylinderGeometry(0.5, 0.6, 0.52, 12, 1, true, -0.62, 1.24), stripe, [0, 0.72, 0.62]); shield.material.side = THREE.DoubleSide;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.42, 12, 1, true, -0.62, 1.24), GLASS()); glass.position.set(0, 1.44, 0.62); glass.matrixAutoUpdate = false; glass.updateMatrix(); body.add(glass);
  // Arms curved as fork blades are.
  for (const s of [-1, 1]) for (const [z0, z1] of [[0.62, 1.42], [-0.82, -1.62]]) { const m = [s * 1.12, 0.46, (z0 + z1) / 2 + (z1 - z0) * 0.12]; tube(g, [s * 0.66, 0.4, z0], m, 0.06, hull, 0.05, 7); tube(g, m, [s * 1.42, 0.56, z1], 0.05, hull, 0.04, 7); ball(g, 0.05, hull, m); }
  for (const x of [-0.45, 0.45]) tube(g, [x, 0.42, -0.75], [x, 0.62, -0.75], 0.022, METAL);                         // hooks for the bike, across the back
  tube(g, [0.5, 0.46, -1.3], [0.5, 1.9, -1.45], 0.012, METAL, 0.008); const flag = put(g, new THREE.ConeGeometry(0.11, 0.42, 3), stripe, [0.5, 1.78, -1.66], [-Math.PI / 2, 0, 0]); flag.scale.set(0.15, 1, 1);      // a flag, as on a child's bike
  const fans = [[1, 1.42], [-1, 1.42], [-1, -1.62], [1, -1.62]].map(([s, z]) => ({ ...fan(body, [s * 1.42, 0.64, z], 0.62, { cowl: z > 0 ? stripe : hull, blades: 3, hoop: wings, long: 0.24 }), fixed: true })); for (const f of fans) f.g.rotation.x = UP;
  return made(body, g, fans, { seat: [0, 0.46, 0.2], bike: [0, 0.5, -0.75], across: true, stands: true, half: 2 });
}
export const MADE = { quill, brevet, dropper, whip, adjuster, flatpedal };
