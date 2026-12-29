// The planes as they are drawn (docs/planes.md): the Mudguard, a little flying boat with two wings and its engine up between them pushing, and the Tailwind, a high-winged thing on
// fat tires. Both are ours, copied from nothing. Nose along +z, wheels on y = 0, the bike lashed along the right side (-x). All of it that doesn't move is one mesh, as the helicopter's. Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { MADE } from './craftMesh.js';

export const DARK = 0x2b2f35, METAL = 0xa9afb5, WOOD = 0x9a6a3e, COPPER = 0xb8733f, HIDE = 0x7a4a2c;
export const LIVERIES = [                                  // hull, wings, stripe
  [0xf1e8d2, 0x2f7f86, 0xe8743b], [0xe9b949, 0xf4efe0, 0x2f4858], [0xc7d9c9, 0xb5493a, 0xf4efe0], [0xf4efe0, 0xd98b9a, 0x35524a], [0x3f6b8c, 0xf1e8d2, 0xe9b949], [0xe37b4a, 0xf4efe0, 0x274b52],
];
// What each kind is painted, wherever it waits. Finn, 2026-12-29: "cleaner prettier plane colors", "all white for the whip", "make the little drone red like the helicopter": one colour
// each and white for the little there is besides, the wood, brass and leather left as they are. Which colour the other six are is Claude's.
const WHITE = 0xf6f3ea;
export const PAINT = { sea: [0xf0c45c, 0xf0c45c, WHITE], land: [0x8fb59a, 0x8fb59a, WHITE], quill: [0xa6cfdd, 0xa6cfdd, WHITE], brevet: [0x4f7fb0, 0x4f7fb0, WHITE], dropper: [0xe99a8c, 0xe99a8c, WHITE], whip: [WHITE, WHITE, WHITE], adjuster: [0x2f5d4a, 0x2f5d4a, WHITE], flatpedal: [0xc92a36, 0xf2ead8, 0xc92a36] };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), flat = c => new THREE.MeshLambertMaterial({ color: c });
export const put = (g, geo, c, at = [0, 0, 0], turn = [0, 0, 0]) => { const o = new THREE.Mesh(geo, flat(c)); o.position.set(...at); o.rotation.set(...turn); g.add(o); return o; };
export const box = (g, w, h, d, c, at, turn) => put(g, new THREE.BoxGeometry(w, h, d), c, at, turn);
export const tube = (g, a, b, r, c, r2 = r, n = 6) => { const p = V(...a), q = V(...b), o = put(g, new THREE.CylinderGeometry(r2, r, p.distanceTo(q), n), c); o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(UP, q.sub(p).normalize()); return o; };
export const ball = (g, r, c, at, s = [1, 1, 1]) => { const o = put(g, new THREE.SphereGeometry(r, 12, 8), c, at); o.scale.set(...s); return o; };
const tris = (g, pts, c) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.computeVertexNormals(); return put(g, geo, c); };

// A skin over rings of points, each [x, y, z], all the same number round; ends closed. paint(ring, side) picks the heap a panel goes in.
export function skin(g, rings, colours, paint) {
  const heaps = {}, n = rings[0].length, add = (k, ...p) => (heaps[k] ??= []).push(...p.flat());
  for (let r = 0; r + 1 < rings.length; r++) for (let k = 0; k < n; k++) { const m = (k + 1) % n, [a, b, c, d] = [rings[r][k], rings[r][m], rings[r + 1][m], rings[r + 1][k]]; add(paint(r, k), a, d, b, b, d, c); }
  for (const [ring, back] of [[rings[0], false], [rings.at(-1), true]]) for (let k = 1; k + 1 < n; k++) add(paint(back ? rings.length - 2 : 0, k), ring[0], ...(back ? [ring[k + 1], ring[k]] : [ring[k], ring[k + 1]]));
  for (const k in heaps) tris(g, heaps[k], colours[k]);
}
// A pair of wings, cloth over ribs: drawn tight over each rib, slack between, so the back edge is scalloped. Out to a rounded tip; tip: how it is painted past `band` of the way.
// cut(u): { x, y, z, chord } at u of the way out, for a wing that isn't straight (y over `y`, all in metres). A cord runs over every other rib, sewn down.
const FOIL = [[0.5, 0], [0.42, 0.55], [0.2, 1], [-0.12, 0.8], [-0.5, 0.05], [-0.12, -0.12], [0.3, -0.22]];
export function wing(g, { half, chord, y, z, rise = 0.04, thick = 0.1, main, tip, band = 0.8, root = 0, ribs = Math.max(3, Math.round(half * 1.7)), cut = null }) {
  const at = cut ?? (u => { const x = root + (half - root) * u; return { x, y: x * rise, z: 0, chord: chord * (u > 0.8 ? Math.sqrt(Math.max(0.03, 1 - ((u - 0.8) / 0.2) ** 2 * 0.97)) : 1) }; });
  const edge = Math.round(band * ribs) * 2, us = []; for (let k = 0; k <= ribs * 2; k++) { us.push([k / ribs / 2, k % 2]); if (k === edge) us.push([k / ribs / 2 + 0.0005, 0]); } us.splice(-1, 0, [1 - 0.16 / ribs, 0]);
  for (const s of [-1, 1]) {
    const rings = us.map(([u, slack]) => { const c = at(u), deep = thick * Math.min(1, c.chord / chord + 0.2) * (slack ? 0.9 : 1); return FOIL.map(([f, h], i) => [s * c.x, y + c.y + h * deep, z + c.z + (i === 4 && slack ? f + 0.05 : f) * c.chord]); });
    skin(g, s < 0 ? rings : rings.map(r => [...r].reverse()), { main, tip }, r => us[r][0] >= edge / ribs / 2 ? 'tip' : 'main');
    if (thick > 0.06) for (let k = 2; k < ribs; k += 2) { const c = at(k / ribs), P = i => [s * c.x, y + c.y + FOIL[i][1] * thick * Math.min(1, c.chord / chord + 0.2) + 0.004, z + c.z + FOIL[i][0] * c.chord], dark = new THREE.Color(k * 2 >= edge ? tip : main).multiplyScalar(0.8).getHex(); for (const [a, b] of [[1, 2], [2, 3], [3, 4]]) tube(g, P(a), P(b), 0.011, dark, 0.011, 3); }
  }
}
// A tail surface in the y-z plane, points [z, y] round it.
export const plate = (g, pts, t, c, x = 0) => put(g, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), { depth: t, bevelEnabled: false }), c, [x - t / 2, 0, 0], [0, Math.PI / 2, 0]);
// A fin, its corners rounded off, the part behind z = `from` painted as the rudder.
export function fin(g, pts, t, main, tip, from, x = 0) {
  let P = pts; for (let n = 0; n < 2; n++) P = P.flatMap((a, i) => { const b = P[(i + 1) % P.length], low = q => q[1] <= Math.min(...pts.map(r => r[1])) + 0.15; return low(a) && low(b) && n === 0 ? [a, b] : [0.2, 0.8].map(k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); });
  const cut = side => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], ina = side * (a[0] - from) >= 0, inb = side * (b[0] - from) >= 0, k = (from - a[0]) / (b[0] - a[0]); return [...(ina ? [a] : []), ...(ina !== inb ? [[from, a[1] + (b[1] - a[1]) * k]] : [])]; });
  return [plate(g, cut(1), t, main, x), plate(g, cut(-1), t + 0.006, tip, x)];
}
export function prop(at, blade, c) {
  const g = new THREE.Group(), b = new THREE.Group(); g.position.set(...at); g.add(b);
  ball(b, 0.11, c, [0, 0, 0], [1, 1, 1.3]);
  for (const s of [-1, 1]) { box(b, 0.13, blade * 0.92, 0.03, WOOD, [0, s * blade * 0.5, 0], [0, s * 0.35, 0]); box(b, 0.125, 0.09, 0.034, 0xe9b949, [0, s * blade * 0.93, 0], [0, s * 0.35, 0]); }
  bakeFlat(b);
  const disc = new THREE.Mesh(new THREE.RingGeometry(blade * 0.12, blade, 28), new THREE.MeshBasicMaterial({ color: 0x4a3a2c, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  disc.visible = false; g.add(disc);
  return { g, turn(a, spin) { b.rotation.z = a; disc.visible = spin > 0.35; disc.material.opacity = 0.17 * Math.min(1, (spin - 0.35) / 0.3); b.visible = spin < 0.8; } };
}
// A wheel off the same bench as the bikes: a tan-sided tire, a silver rim, spokes laced to a brass hub.
export const wheel = (g, x, y, z, r, w) => {
  const at = [x, y, z], turn = [0, Math.PI / 2, 0], tire = Math.min(w * 0.5, r * 0.24);
  put(g, new THREE.TorusGeometry(r - tire, tire, 7, 18), 0xb08a5a, at, turn); put(g, new THREE.CylinderGeometry(r + 0.004, r + 0.004, tire * 1.15, 18, 1, true), DARK, at, [0, 0, Math.PI / 2]);
  put(g, new THREE.TorusGeometry(r - tire * 2.05, tire * 0.3, 4, 18), 0xc9ced2, at, turn).scale.z = 2; put(g, new THREE.CylinderGeometry(r * 0.1, r * 0.1, w * 1.15, 8), 0xc9983e, at, [0, 0, Math.PI / 2]);
  if (r > 0.15) for (let k = 0; k < 8; k++) box(g, 0.007, (r - tire * 2) * 0.98, 0.007, 0xc9ced2, [x + (k % 2 ? 1 : -1) * w * 0.12, y + Math.cos(k * Math.PI / 4 + 0.3) * (r - tire * 2) / 2, z + Math.sin(k * Math.PI / 4 + 0.3) * (r - tire * 2) / 2], [k * Math.PI / 4 + 0.3, 0, 0]);
};

// { body, prop, gear, seat, bike, half, turn(angle, spin), wheels(k) }. seat: where the pilot's feet would be, standing (peopleMesh.js); bike: its middle and lowest point; wheels: 0 up, 1 down.
export function planeMesh(kind = 'sea', livery = LIVERIES[0]) {
  const made = (kind === 'sea' ? mudguard : kind === 'land' ? tailwind : MADE[kind])(...livery);
  made.body.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent; });
  return { kind, ...made };
}
function mudguard(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  // The hull: [z, half as wide, deck, chine, keel], with the step under the wings that lets it come unstuck from the water.
  const H = [[3.75, 0.06, 1.0, 0.86, 0.8], [3.5, 0.3, 1.12, 0.74, 0.5], [2.8, 0.55, 1.26, 0.56, 0.24], [1.6, 0.66, 1.34, 0.46, 0.15], [0.1, 0.65, 1.32, 0.45, 0.13], [-0.25, 0.63, 1.3, 0.46, 0.14], [-0.27, 0.62, 1.3, 0.56, 0.38], [-1.7, 0.43, 1.25, 0.76, 0.6], [-3.1, 0.23, 1.28, 0.98, 0.9], [-4.35, 0.09, 1.4, 1.2, 1.15]];
  const rings = H.map(([z, w, top, ch, k]) => [[0, k, z], [w * 0.92, ch, z], [w, ch + (top - ch) * 0.32, z], [w * 0.98, ch + (top - ch) * 0.62, z], [w * 0.62, top - 0.04, z], [0, top, z], [-w * 0.62, top - 0.04, z], [-w * 0.98, ch + (top - ch) * 0.62, z], [-w, ch + (top - ch) * 0.32, z], [-w * 0.92, ch, z]]);
  skin(g, rings.map(r => [...r].reverse()), { hull, stripe, deck: wings }, (r, k) => { const side = 8 - k; return side === 2 || side === 6 ? 'stripe' : side === 4 || side === 5 || side === 3 && r > 5 || false ? 'hull' : 'hull'; });
  // Its bow wears a fender: a bent chrome strip with two stays, which is where it gets its name.
  for (let i = 0; i < 7; i++) { const p = a => [0, 0.86 + 0.52 * Math.sin(a), 3.42 + 0.52 * Math.cos(a)], a = -0.7 + i * 0.32; const o = tube(g, p(a), p(a + 0.34), 0.05, METAL, 0.05, 5); o.scale.x = 2.4; }
  for (const s of [-1, 1]) tube(g, [s * 0.1, 1.2, 3.82], [s * 0.36, 1.05, 3.1], 0.014, METAL);
  // The cockpit: a dark well, a leather rim, the glass, a stick and three clocks.
  put(g, new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), DARK, [0, 1.335, 1.15]).scale.set(1, 1, 1.35);
  const rim = put(g, new THREE.TorusGeometry(0.42, 0.055, 6, 18), HIDE, [0, 1.36, 1.15], [Math.PI / 2, 0, 0]); rim.scale.set(1, 1.35, 1);
  box(g, 0.62, 0.17, 0.06, DARK, [0, 1.43, 1.68], [-0.4, 0, 0]); for (const x of [-0.18, 0, 0.18]) put(g, new THREE.CylinderGeometry(0.055, 0.055, 0.02, 9), 0xf1ead6, [x, 1.45, 1.645], [Math.PI / 2 - 0.4, 0, 0]);
  ball(g, 0.075, 0xfff3cf, [0, 1.36, 2.75], [1, 0.9, 1.2]);
  // The wings, the lower one on the hull's shoulders and the upper over the engine; struts, and wires between.
  wing(g, { half: 4.5, chord: 1.3, y: 1.16, z: -0.15, root: 0.4, main: wings, tip: stripe, band: 0.83 });
  wing(g, { half: 5.4, chord: 1.5, y: 2.82, z: 0.05, rise: 0.02, main: wings, tip: stripe, band: 0.83 });
  for (const s of [-1, 1]) {
    for (const z of [0.3, -0.5]) { tube(g, [s * 3.3, 1.3, z - 0.1], [s * 3.5, 2.9, z + 0.05], 0.035, WOOD); tube(g, [s * 0.5, 1.22, z], [s * 0.95, 2.85, z + 0.1], 0.035, WOOD); tube(g, [s * 0.42, 1.25, z], [s * 0.2, 1.85, z * 0.7], 0.03, METAL); tube(g, [s * 0.2, 2.25, z * 0.7], [s * 0.35, 2.83, z], 0.03, METAL); }
    tube(g, [s * 0.95, 2.82, -0.1], [s * 3.3, 1.32, -0.1], 0.009, METAL, 0.009, 3); tube(g, [s * 0.55, 1.24, 0], [s * 3.5, 2.86, 0], 0.009, METAL, 0.009, 3);
    // A float under each lower tip.
    ball(g, 0.2, hull, [s * 3.75, 0.62, 0.05], [0.9, 0.85, 3]); for (const z of [0.25, -0.25]) tube(g, [s * 3.75, 0.72, z], [s * 3.7, 1.3, z - 0.1], 0.025, WOOD);
  }
  // The engine, between the wings, pushing: a round cowl, seven copper cylinders showing at the front, pipes out behind.
  put(g, new THREE.CylinderGeometry(0.3, 0.2, 1.05, 14), stripe, [0, 2.05, -0.3], [Math.PI / 2, 0, 0]); ball(g, 0.2, METAL, [0, 2.05, 0.34], [1, 1, 0.7]);
  for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7, x = Math.sin(a), y = Math.cos(a); tube(g, [x * 0.16, 2.05 + y * 0.16, 0.27], [x * 0.4, 2.05 + y * 0.4, 0.27], 0.075, k % 2 ? COPPER : METAL, 0.085, 7); }
  for (const s of [-1, 1]) tube(g, [s * 0.27, 1.95, 0.1], [s * 0.3, 1.9, -0.75], 0.045, COPPER);
  // The tail, high out of the spray.
  fin(g, [[-3.0, 1.28], [-3.95, 2.7], [-4.6, 2.75], [-4.85, 2.1], [-4.6, 1.38]], 0.08, wings, stripe, -4.25);
  wing(g, { half: 1.75, chord: 0.85, y: 2.0, z: -4.05, rise: 0, thick: 0.05, main: wings, tip: stripe, band: 0.75 });
  for (const s of [-1, 1]) tube(g, [s * 0.1, 1.35, -4.0], [s * 0.95, 1.99, -4.05], 0.02, WOOD);
  // The bike's cradle, along the right side of the hull: two hooks and a strap post.
  for (const z of [-1.55, -2.75]) { tube(g, [-0.25, 0.95, z], [-0.78, 0.86, z], 0.025, METAL); tube(g, [-0.78, 0.86, z], [-0.8, 1.0, z], 0.022, METAL); }
  bakeFlat(g); body.add(g);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.4, 0.34, 12, 1, true, -1.15, 2.3), new THREE.MeshLambertMaterial({ color: 0xbfe0e8, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.set(0, 1.56, 1.36); body.add(glass);
  const p = prop([0, 2.05, -0.92], 0.92, stripe); body.add(p.g);
  const gear = [-1, 1].map(s => { const q = new THREE.Group(); q.position.set(s * 0.62, 0.95, 0.35); tube(q, [0, 0, 0], [s * 0.3, -0.62, 0], 0.045, METAL); tube(q, [0, 0, -0.35], [s * 0.3, -0.62, 0], 0.03, METAL); wheel(q, s * 0.36, -0.64, 0, 0.31, 0.16); bakeFlat(q); body.add(q); return q; });
  for (const o of [g, glass]) { o.matrixAutoUpdate = false; o.updateMatrix(); }
  return { body, prop: p, gear, seat: [0, 0.62, 0.98], bike: [-0.68, 0.9, -2.15], half: 5.4, wheels(k) { gear.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * 1.1 * (1 - k); }); }, turn: (a, spin) => p.turn(a, spin) };
}
function tailwind(hull, wings, stripe) {
  const body = new THREE.Group(), g = new THREE.Group();
  const H = [[2.35, 0.36, 1.62, 0.95], [2.2, 0.5, 1.72, 0.84], [1.5, 0.52, 1.78, 0.8], [0.9, 0.52, 1.8, 0.78], [-0.7, 0.48, 1.78, 0.82], [-2.4, 0.26, 1.5, 0.98], [-4.1, 0.08, 1.32, 1.12]];
  const rings = H.map(([z, w, top, low]) => Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), sq = q => Math.sign(q) * Math.abs(q) ** 0.7; return [w * sq(s), (top + low) / 2 + (top - low) / 2 * sq(c), z]; }));
  skin(g, rings, { hull, stripe }, (r, k) => k === 3 || k === 8 ? 'stripe' : 'hull');
  ball(g, 0.2, METAL, [0, 1.28, 2.4], [1, 1, 0.5]); for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7; tube(g, [Math.sin(a) * 0.14, 1.28 + Math.cos(a) * 0.14, 2.38], [Math.sin(a) * 0.36, 1.28 + Math.cos(a) * 0.36, 2.38], 0.065, k % 2 ? COPPER : METAL, 0.075, 7); }
  tube(g, [0.3, 0.92, 2.0], [0.34, 0.74, 1.2], 0.045, COPPER);
  put(g, new THREE.CylinderGeometry(0.4, 0.4, 0.05, 16), DARK, [0, 1.79, 0.3]).scale.set(1, 1, 1.35); const rim = put(g, new THREE.TorusGeometry(0.4, 0.05, 6, 18), HIDE, [0, 1.81, 0.3], [Math.PI / 2, 0, 0]); rim.scale.set(1, 1.35, 1);
  box(g, 0.6, 0.16, 0.06, DARK, [0, 1.86, 0.82], [-0.4, 0, 0]);
  wing(g, { half: 5.3, chord: 1.55, y: 2.92, z: 0.75, rise: 0.03, main: wings, tip: stripe, band: 0.83 });          // a parasol: you look out under it
  for (const s of [-1, 1]) {
    for (const z of [1.15, 0.35]) { tube(g, [s * 0.42, 1.7, z], [s * 0.5, 2.95, z], 0.03, WOOD); tube(g, [s * 0.46, 1.0, z - 0.1], [s * 2.7, 3.0, z], 0.035, WOOD); }
    tube(g, [s * 0.35, 0.95, 1.35], [s * 1.0, 0.42, 1.3], 0.05, METAL); tube(g, [s * 0.35, 0.95, 0.75], [s * 1.0, 0.42, 1.3], 0.03, METAL); wheel(g, s * 1.08, 0.42, 1.3, 0.42, 0.3);
  }
  fin(g, [[-2.9, 1.42], [-3.8, 2.5], [-4.5, 2.6], [-4.75, 1.9], [-4.5, 1.2]], 0.07, wings, stripe, -4.12);
  wing(g, { half: 1.6, chord: 0.85, y: 1.38, z: -4.0, rise: 0, thick: 0.05, main: wings, tip: stripe, band: 0.75 });
  tube(g, [0, 1.12, -3.9], [0, 0.72, -4.15], 0.03, METAL); wheel(g, 0, 0.66, -4.18, 0.12, 0.07);
  for (const z of [-0.85, -2.05]) { tube(g, [-0.2, 1.05, z], [-0.72, 0.98, z], 0.025, METAL); tube(g, [-0.72, 0.98, z], [-0.74, 1.12, z], 0.022, METAL); }
  bakeFlat(g); body.add(g);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.32, 12, 1, true, -1.15, 2.3), new THREE.MeshLambertMaterial({ color: 0xbfe0e8, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })); glass.position.set(0, 1.99, 0.52); body.add(glass);
  const p = prop([0, 1.28, 2.58], 0.98, stripe); body.add(p.g);
  for (const o of [g, glass]) { o.matrixAutoUpdate = false; o.updateMatrix(); }
  return { body, prop: p, gear: [], seat: [0, 1.06, 0.14], bike: [-0.62, 1.02, -1.45], half: 5.3, wheels() {}, turn: (a, spin) => p.turn(a, spin) };
}
