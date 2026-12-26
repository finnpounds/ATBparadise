// The suitcase off the 4:10 and the nine things in it, as drawn (suitcase.js, caseMoment.js). Life size, in meters, each lying on its back at the origin, its top toward -z.
import * as THREE from 'three';
import { solid, B, C } from './second/solid.js';
import { paper } from './owners/things.js';

const PI = Math.PI, ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), ring = (r, t, n = 24) => new THREE.TorusGeometry(r, t, 7, n);
export const CASE = { w: 0.78, d: 0.52, h: 0.13, lid: 0.07 };
// The case: root stands on its bottom, open(k) lifts the lid from its back edge, 0 to 1. Shut, it is 0.2 m high with its handle toward +z.
export function suitcase() {
  const { w, d, h, lid } = CASE, root = new THREE.Group(), top = new THREE.Group(), hide = 0x8a5630, dark = 0x5d3820, brass = 0xc9a24a, cloth = 0x4c6a78, t = 0.014;
  root.add(solid([[B(w, t, d), hide, 0, t / 2, 0], [B(w - 0.03, 0.006, d - 0.03), cloth, 0, t + 0.003, 0], ...[-1, 1].flatMap(s => [[B(w, h, t), hide, 0, h / 2, s * (d - t) / 2], [B(t, h, d), hide, s * (w - t) / 2, h / 2, 0], [B(0.06, 0.05, 0.02), dark, s * (w / 2 - 0.03), 0.03, d / 2], [B(0.045, 0.035, 0.012), brass, s * 0.2, h - 0.012, d / 2 + 0.005]]),
    [C(0.012, 0.012, 0.15, 10).rotateZ(PI / 2), dark, 0, h * 0.62, d / 2 + 0.04], ...[-1, 1].map(s => [C(0.009, 0.009, 0.045, 8).rotateX(PI / 2), brass, s * 0.075, h * 0.62, d / 2 + 0.02])]));
  top.add(solid([[B(w + 0.004, t, d + 0.004), hide, 0, lid - t / 2, d / 2], [B(w - 0.03, 0.005, d - 0.03), cloth, 0, lid - t - 0.003, d / 2], ...[0, d].map(z => [B(w + 0.004, lid, t), hide, 0, lid / 2, z + (z ? -t / 2 : t / 2)]), ...[-1, 1].flatMap(s => [[B(t, lid, d), hide, s * (w - t) / 2, lid / 2, d / 2], [B(0.045, 0.006, d + 0.012), dark, s * 0.2, lid + 0.001, d / 2]])]));
  top.position.set(0, h, -d / 2); root.add(top);
  return { root, open(k) { top.rotation.x = -1.95 * k; } };
}
// A luggage tag on a bit of string, the words on it in a hand that has seen a lot of tags.
export function tag(words, w = 0.105) {
  const g = new THREE.Group(), p = paper(w, w * 0.55, { px: 420, bg: '#e6cf9d', ink: '#2c2a4a' }), lines = []; let line = '';
  for (const q of words.split(' ')) { if ((line + ' ' + q).length > 17) { lines.push(line); line = q; } else line = line ? line + ' ' + q : q; } lines.push(line);
  p.draw(lines.map((l, i) => [l, 224, 116 - (lines.length - 1) * 26 + i * 54, 44, { align: 'center' }]), x => { x.fillStyle = '#8a6a3c'; x.beginPath(); x.arc(24, 115, 11, 0, 7); x.fill(); });
  p.rotation.x = -PI / 2; p.position.y = 0.003; g.add(p); return g;
}
const wood = 0xc98f55, about = o => { const g = new THREE.Group(); o.rotation.y = PI; g.add(o); return g; };
export const MAKE = {
  // A head badge: a heron on a green shield, near enough.
  badge: () => solid([[C(0.03, 0.03, 0.005, 24).scale(0.8, 1, 1.25), 0xd9b04a, 0, 0.004, 0], [C(0.026, 0.026, 0.003, 24).scale(0.8, 1, 1.25), 0x24583c, 0, 0.0075, 0], [B(0.005, 0.003, 0.03), 0xf1ead6, 0.002, 0.0095, 0.004], [B(0.014, 0.003, 0.005), 0xf1ead6, -0.003, 0.0095, -0.013], ...[-1, 1].map(s => [C(0.0025, 0.0025, 0.004, 8), 0x8d8f91, 0, 0.0085, s * 0.031])]),
  whistle: () => solid([[C(0.013, 0.013, 0.02, 16).rotateZ(PI / 2), 0xc7ccd0, 0, 0.013, 0], [B(0.016, 0.011, 0.034), 0xc7ccd0, 0, 0.02, 0.022], [B(0.01, 0.004, 0.006), 0x2a2d30, 0, 0.026, 0.012], [ring(0.007, 0.0013, 12).rotateY(PI / 2), 0x9aa0a4, 0, 0.017, -0.019], ...Array.from({ length: 9 }, (_, i) => [ball(0.003, 6, 5), 0x9aa0a4, 0.004 * Math.sin(i * 1.4), 0.004, -0.026 - i * 0.006])]),
  jacket: () => solid([[B(0.21, 0.03, 0.15), 0xe8b92c, 0, 0.015, 0], [B(0.2, 0.022, 0.14), 0xf0c63c, 0.004, 0.041, 0.002], [B(0.09, 0.016, 0.045), 0xd9a820, 0, 0.055, -0.052], [B(0.005, 0.004, 0.1), 0x4a4f54, 0, 0.053, 0.022]]),
  card: () => { const p = paper(0.127, 0.076, { px: 520, bg: '#fbf8ee', lined: 52 }); p.draw([['Make it go.', 260, 172, 62, { align: 'center' }]]); p.rotation.x = -PI / 2; p.position.y = 0.004; const g = new THREE.Group(); g.add(p); return g; },
  // The rain goes on in it: frame(t).
  jar: () => {
    const g = new THREE.Group(), glass = new THREE.Mesh(C(0.036, 0.036, 0.095, 20), new THREE.MeshLambertMaterial({ color: 0xbfe0ea, transparent: true, opacity: 0.32, depthWrite: false })), sea = new THREE.Mesh(C(0.033, 0.033, 0.034, 20), new THREE.MeshLambertMaterial({ color: 0x4f8aa8, transparent: true, opacity: 0.75 })), drops = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(C(0.0009, 0.0012, 0.011, 5), new THREE.MeshBasicMaterial({ color: 0xe4f4fa })), a = i * 2.4, r = 0.006 + 0.0025 * i; m.userData = [Math.sin(a) * r, Math.cos(a) * r, i / 9]; g.add(m); return m; });
    glass.position.y = 0.049; sea.position.y = 0.021; g.add(sea, glass, solid([[C(0.037, 0.037, 0.016, 20), 0xb8bcc0, 0, 0.103, 0]]));
    g.userData.frame = t => { sea.rotation.z = 0.16 * Math.sin(t * 3.1); sea.rotation.x = 0.12 * Math.sin(t * 2.3); for (const m of drops) { const [x, z, a] = m.userData, k = (t * 1.5 + a) % 1; m.position.set(x, 0.092 - 0.056 * k, z); } }; g.userData.frame(0); return g;
  },
  sneaker: () => about(solid([[B(0.075, 0.018, 0.21), 0xefe9db, 0, 0.012, 0, 0, 0, 0.07], [ball(0.043).scale(0.85, 0.62, 1.15), 0x2f4a7a, 0, 0.034, 0.055], [B(0.066, 0.045, 0.11), 0x2f4a7a, 0, 0.042, -0.035], [B(0.06, 0.03, 0.055), 0x2f4a7a, 0, 0.074, -0.062], [B(0.046, 0.006, 0.04), 0x1c2430, 0, 0.09, -0.06], ...[0, 1, 2].map(i => [B(0.052, 0.005, 0.006), 0xf6f3ea, 0, 0.066 - i * 0.005, -0.012 + i * 0.02]), [ball(0.034, 10, 7).scale(0.7, 0.25, 1.2), 0x8d8574, 0.026, 0.008, 0.03]])),
  kendama: () => solid([[C(0.009, 0.013, 0.15, 12).rotateX(PI / 2), wood, 0, 0.022, 0.01], [C(0.004, 0.009, 0.035, 10).rotateX(-PI / 2), wood, 0, 0.022, -0.082], [C(0.014, 0.014, 0.062, 14).rotateZ(PI / 2), wood, 0, 0.022, -0.045], ...[-1, 1].map(s => [C(0.024, 0.014, 0.014, 18).rotateZ(-s * PI / 2), wood, s * 0.036, 0.022, -0.045]), [ball(0.03, 18, 14), 0xb8342c, 0.075, 0.03, 0.035], [C(0.009, 0.009, 0.004, 12), 0x3a1512, 0.075, 0.059, 0.035], ...Array.from({ length: 6 }, (_, i) => [B(0.0016, 0.0016, 0.013), 0xf1ead6, 0.012 + 0.006 * Math.sin(i * 1.3), 0.008, 0.02 + i * 0.011, 0, 0.6 * Math.sin(i * 2), 0])]),
  mitten: () => solid([[ball(0.042).scale(0.95, 0.4, 1.4), 0xb8453a, 0, 0.018, -0.03], [ball(0.02, 10, 8).scale(0.8, 0.8, 1.7), 0xb8453a, 0.045, 0.016, 0.004, 0, 0.6, 0], [B(0.066, 0.026, 0.045), 0xf1ead6, 0, 0.016, 0.045], ...[-1, 0, 1].map(i => [B(0.01, 0.004, 0.01), 0xf1ead6, i * 0.02, 0.034, -0.025, 0, PI / 4, 0])]),
  envelope: () => solid([[B(0.16, 0.003, 0.11), 0xf4eedd, 0, 0.003, 0], ...[-1, 1].map(s => [B(0.093, 0.0012, 0.0016), 0xb9ad92, s * 0.04, 0.0052, -0.024, 0, s * 0.62, 0])]),
};
