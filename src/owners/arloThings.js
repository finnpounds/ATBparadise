// The things in chapter five of Seven Owners: a rattle can, a cardboard box, a hacksaw, a traffic light, noodles in a bag, the card of an alleycat, a sign on a string. Looks only, low-poly, by hand; sizes in meters, guessed.
import * as THREE from 'three';
import { solid, B, C } from '../second/props.js';
import { paper, dot } from './things.js';

const PI = Math.PI;
// Black paint, nozzle at the top, its spray going along -z from there.
export const can = () => solid([[C(0.033, 0.033, 0.17, 16), 0x26262a, 0, 0, 0], [C(0.0335, 0.0335, 0.05, 16), 0xe6e2d6, 0, -0.01, 0], [C(0.022, 0.033, 0.018, 16), 0xc4c8cc, 0, 0.094, 0], [C(0.008, 0.009, 0.018, 10), 0xe9e7e0, 0, 0.112, 0]]);
// A cloud out of it: puffs from a to b that spread and thin. step(dt, from, to, on).
export function mist(n = 26, color = 0x18181b) {
  const map = dot(), g = new THREE.Group(), q = Array.from({ length: n }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false })); g.add(m); return { m, t: i / n, on: false, a: Math.random() * 6.28 }; });
  return { root: g, step(dt, from, to, on) { for (const p of q) { p.t += dt * 3.1; if (p.t > 1) { p.t -= 1; p.on = on; } const k = p.t; p.m.visible = p.on; if (!p.on) continue; const r = 0.05 * k; p.m.position.copy(from).lerp(to, k).add(new THREE.Vector3(Math.cos(p.a) * r, Math.sin(p.a) * r, 0)); p.m.scale.setScalar(0.012 + 0.13 * k); p.m.material.opacity = 0.3 * (1 - k * 0.8); } } };
}
export const box = () => solid([[B(0.6, 0.012, 0.44), 0xa98455, 0, 0.006, 0], [B(0.6, 0.3, 0.012), 0xb58f5e, 0, 0.15, 0.22], [B(0.6, 0.3, 0.012), 0xb58f5e, 0, 0.15, -0.22], [B(0.012, 0.3, 0.44), 0xa98455, 0.3, 0.15, 0], [B(0.012, 0.3, 0.44), 0xa98455, -0.3, 0.15, 0], [B(0.6, 0.006, 0.17), 0xc09a68, 0, 0.27, 0.3, 0.6], [B(0.6, 0.006, 0.17), 0xc09a68, 0, 0.27, -0.3, -0.6]]);
// Boxes opened flat, for the paint to land on.
export const flat = () => solid([[B(2.3, 0.008, 1.5), 0xab8759, 0, 0.004, 0], [B(0.012, 0.002, 1.5), 0x8c6b42, 0.4, 0.009, 0], [B(0.012, 0.002, 1.5), 0x8c6b42, -0.5, 0.009, 0]]);
export const hacksaw = () => solid([[B(0.0015, 0.013, 0.29), 0xb9bdc2, 0, 0, 0], [C(0.006, 0.006, 0.3, 8).rotateX(PI / 2), 0xa3282a, 0, 0.09, 0], [C(0.006, 0.006, 0.095, 8), 0xa3282a, 0, 0.045, 0.145], [C(0.006, 0.006, 0.095, 8), 0xa3282a, 0, 0.045, -0.145], [B(0.026, 0.1, 0.032), 0x2a2a2d, 0, 0.03, -0.17, 0.25]]);
// A flat bar and what is sawn off it: { root, keep, ends }.
export function flatbar() { const m = 0xb6bac0, bar = (len, x) => { const g = solid([[C(0.0111, 0.0111, len, 12).rotateZ(PI / 2), m, 0, 0, 0]]); g.position.x = x; return g; }, root = new THREE.Group(), keep = bar(0.38, 0), ends = [bar(0.1, 0.2405), bar(0.1, -0.2405)]; root.add(keep, ...ends); return { root, keep, ends }; }
// A traffic light on a pole, facing +z. go(green).
export function light() {
  const g = solid([[C(0.06, 0.075, 3.1, 10), 0x2c3a34, 0, 1.55, 0], [B(0.3, 0.84, 0.22), 0x24302b, 0, 3.3, 0], ...[0.26, 0, -0.26].map(y => [B(0.24, 0.02, 0.12), 0x1a231f, 0, 3.3 + y + 0.115, 0.16])]), eye = (y, on, off) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.09, 18), new THREE.MeshBasicMaterial({ color: off })); m.position.set(0, 3.3 + y, 0.113); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: on, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(0, 3.3 + y, 0.2); s.scale.setScalar(0.9); g.add(m, s); return k => { m.material.color.setHex(k ? on : off); s.visible = k; }; };
  const r = eye(0.26, 0xff3b28, 0x3a1512), y = eye(0, 0xffb52e, 0x3a2c10), n = eye(-0.26, 0x35e07a, 0x10301d); y(false); g.go = k => { r(!k); n(!!k); }; g.go(false); return g;
}
export const noodles = () => solid([[B(0.13, 0.11, 0.13), 0xf1ede1, 0, -0.13, 0], [B(0.132, 0.03, 0.132), 0xc23a2e, 0, -0.13, 0], [C(0.0025, 0.0025, 0.12, 5), 0xd8d4c6, 0.045, -0.03, 0, 0, 0, 0.5], [C(0.0025, 0.0025, 0.12, 5), 0xd8d4c6, -0.045, -0.03, 0, 0, 0, -0.5]]);
// The card that says where: stops with a hole through each one done.
export function card(names) {
  const p = paper(0.105, 0.15, { px: 560, bg: '#f2d23c', ink: '#17171a', font: '"Arial Black", Impact, sans-serif' });
  p.show = done => p.draw([['NO COASTING', 280, 84, 58, { align: 'center', weight: 900 }], ['any order. all of them.', 280, 128, 27, { align: 'center' }], ...names.map((n, i) => [n, 118, 222 + i * 92, 38])], x => { names.forEach((_, i) => { x.lineWidth = 6; x.strokeStyle = '#17171a'; x.strokeRect(44, 190 + i * 92, 44, 44); if (done.includes(i)) { x.fillStyle = '#17171a'; x.beginPath(); x.arc(66, 212 + i * 92, 17, 0, 7); x.fill(); } }); });
  p.show([]); p.traverse(o => { if (o.material?.map) { o.material.emissive?.setHex(0xa8a296); o.material.emissiveMap = o.material.map; } }); return p;   // his own light on it
}
// Somebody at a stop with a lantern on a pole, so that it can be found in the dark.
export function lantern(color = 0xffc46a) {
  const g = solid([[C(0.018, 0.022, 2.5, 8), 0x3a332a, 0, 1.25, 0], [B(0.2, 0.05, 0.2), 0x2a2622, 0, 2.62, 0], [B(0.2, 0.02, 0.2), 0x2a2622, 0, 2.35, 0]]), glow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.15), new THREE.MeshBasicMaterial({ color })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.position.y = 2.48; s.position.y = 2.48; s.scale.setScalar(3.4); g.add(glow, s); g.done = () => { glow.material.color.setHex(0x3c3a36); s.visible = false; }; return g;
}
// A line across the road in chalk, along x.
export function chalk(ground, x, z, face, len = 5, w = 0.14) {
  const s = Math.sin(face), c = Math.cos(face), v = [], idx = [], n = 10; for (let i = 0; i <= n; i++) for (const a of [-w / 2, w / 2]) { const l = (i / n - 0.5) * len, q = ground(x + c * l + s * a, z - s * l + c * a, 0.045); v.push(q.x, q.y, q.z); if (i < n && a < 0) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd8d5ca, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
}
// A street lamp's light, from above and in front, for scenes on a dark sidewalk.
export function lamp(at, to, { color = 0xffe2bd, power = 24, angle = 0.62 } = {}) { const s = new THREE.SpotLight(color, power, 16, angle, 0.8, 1.2); s.position.copy(at); s.target.position.copy(to); s.target.updateMatrixWorld(); return s; }
// FREE, on a piece of a box, hung by a string from the top tube (its top edge at the origin).
export function free() {
  const p = paper(0.152, 0.102, { px: 600, bg: '#b8935f', ink: '#1b1a18' }); p.draw([['FREE', 300, 262, 200, { align: 'center', weight: 700 }]]); p.position.y = -0.15; p.material.side = THREE.DoubleSide; const g = new THREE.Group();
  g.add(p, solid([[C(0.0012, 0.0012, 0.115, 5), 0xd9cfb4, 0.032, -0.05, 0, 0, 0, 0.55], [C(0.0012, 0.0012, 0.115, 5), 0xd9cfb4, -0.032, -0.05, 0, 0, 0, -0.55]])); return g;
}
