// The platform with no number, drawn (where it is: DEAD in viaduct.js): boards, a stair, a bench, a clock that says ten past four whatever the time is, a name board with nothing on it, and eight iron
// hooks along the back with nothing hung on them. A crew you are in with has a lamp on one (crews.js). One mesh and a couple for each lamp. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { DEAD, alongVia, beside } from './viaduct.js';
import { solid, B, C } from './second/solid.js';
import { glow } from './repairMesh.js';

const WOOD = [0x8a6f52, 0x917558, 0x836a4e], IRON = 0x2f4a44, CREAM = 0xf0e6cc, PI = Math.PI;
// A lamp as a crew makes one: an old signal lantern, and on top of it whatever they had. on(k): how lit.
export function crewLamp(color = 0xffb04a, crew = 'road') {
  const root = new THREE.Group(), glass = new THREE.MeshBasicMaterial({ color: 0x4a4238 }), dull = new THREE.Color(0x4a4238), lit = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35), halo = glow(color, 1.7);
  const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.17, 10), glass); pane.position.y = -0.27;
  const wheel = crew === 'road' ? [[C(0.06, 0.06, 0.05, 14), 0xf2e8d0, 0, -0.1, 0], [C(0.02, 0.02, 0.054, 8), 0x9aa0a6, 0, -0.1, 0]] : [];      // the lid's knob is a wheel, worn down on one side
  root.add(pane, solid([[new THREE.TorusGeometry(0.05, 0.008, 6, 14), IRON, 0, -0.03, 0], ...wheel, [new THREE.ConeGeometry(0.13, 0.07, 10), IRON, 0, -0.155, 0], [C(0.1, 0.11, 0.03, 10), IRON, 0, -0.37, 0], ...[0, 1, 2, 3].map(i => [B(0.012, 0.18, 0.012), IRON, 0.09 * Math.cos(i * PI / 2 + 0.4), -0.27, 0.09 * Math.sin(i * PI / 2 + 0.4)])]), halo);
  halo.position.y = -0.27; halo.material.opacity = 0;
  return { root, on(k) { glass.color.copy(dull).lerp(lit, k); halo.material.opacity = 0.75 * k; } };
}
// Where hook i holds a lamp, by its ring.
export const hookAt = i => { const [x, y, z] = beside(DEAD.hooks[i], DEAD.back - 0.36, DEAD.y + 2.12); return new THREE.Vector3(x, y, z); };

export function buildDead() {
  const root = new THREE.Group(), list = [], put = (s, v, up, w, h, d, color, pitch = 0) => { const [x, y, z] = beside(s, v, up), [, , , ux, uz] = alongVia(s), g = B(w, h, d); if (pitch) g.rotateX(pitch); g.rotateY(Math.atan2(ux, uz)); list.push([g, color, x, y, z]); };
  const D = DEAD, wide = D.out - D.in, mid = (D.in + D.out) / 2;
  // Boards across it, a beam under each edge, and struts to the arches' side.
  for (let s = D.from + 0.2, i = 0; s < D.to; s += 0.4, i++) put(s, mid, D.y - 0.035, wide, 0.07, 0.385, WOOD[i * 7 % 3]);
  for (let s = D.from + 2; s < D.to; s += 4) { for (const v of [D.in + 0.15, D.out - 0.15]) put(s, v, D.y - 0.2, 0.16, 0.26, 4.02, IRON); put(s, mid, D.y - 0.22, wide, 0.16, 0.14, IRON); const [x, y, z] = beside(s, mid + 0.1, D.y - 1.15), [, , , ux, uz] = alongVia(s), g = B(0.12, 0.12, 4.0); g.rotateX(-0.5); g.rotateY(Math.atan2(ux, uz) - PI / 2); list.push([g, IRON, x, y, z]); }
  put(D.mid, D.in + 0.18, D.y + 0.002, 0.14, 0.012, D.to - D.from, CREAM);                 // the line you stand behind
  // The back rail, and the hooks on their posts.
  for (const up of [0.55, 1.02]) for (let s = D.from + 2; s < D.to; s += 4) put(s, D.back, D.y + up, 0.05, 0.05, 4.02, IRON);
  D.hooks.forEach(s => { put(s, D.back, D.y + 1.2, 0.09, 2.4, 0.09, IRON); put(s, D.back - 0.2, D.y + 2.36, 0.46, 0.06, 0.06, IRON); put(s, D.back - 0.38, D.y + 2.25, 0.03, 0.2, 0.03, IRON); put(s, D.back - 0.34, D.y + 2.15, 0.1, 0.03, 0.03, IRON); });
  // The stair, as steep as it has to be, and a rail down each side of it.
  const foot = world.height(beside(D.foot, D.in + D.wide / 2)[0], beside(D.foot, D.in + D.wide / 2)[2], false), y0 = beside(D.to, 0, D.y)[1], N = 38, run = D.foot - D.to, tilt = Math.atan2(y0 - foot, run), up = (s, h) => y0 + (foot - y0) * (s - D.to) / run + h - alongVia(s)[2];
  for (let i = 0; i < N; i++) { const s = D.to + (i + 0.5) / N * run; put(s, D.in + D.wide / 2, up(s, -0.02), D.wide, 0.05, run / N + 0.08, WOOD[i % 3]); }
  for (const v of [D.in + 0.03, D.in + D.wide - 0.03]) { const s = (D.to + D.foot) / 2, long = Math.hypot(run, y0 - foot); put(s, v, up(s, -0.14), 0.07, 0.24, long, IRON, tilt); put(s, v, up(s, 0.95), 0.05, 0.05, long, IRON, tilt); for (let k = 0; k <= 5; k++) { const q = D.to + k / 5 * run; put(q, v, up(q, 0.45), 0.05, 1, 0.05, IRON); } }
  for (const q of [D.to + run * 0.34, D.to + run * 0.68]) { const h = up(q, -0.1), g = world.height(...[0, 2].map(i => beside(q, D.in + D.wide / 2)[i]), false) - alongVia(q)[2]; for (const v of [D.in + 0.1, D.in + D.wide - 0.1]) put(q, v, (h + g) / 2, 0.1, h - g, 0.1, IRON); }
  // A bench, the name board, the clock.
  put(D.mid + 6.6, D.back - 0.38, D.y + 0.45, 0.4, 0.05, 2.2, WOOD[0]); put(D.mid + 6.6, D.back - 0.16, D.y + 0.78, 0.05, 0.32, 2.2, WOOD[1]); for (const e of [-0.9, 0.9]) put(D.mid + 6.6 + e, D.back - 0.34, D.y + 0.22, 0.4, 0.44, 0.06, IRON);
  put(D.mid - 6.6, D.back - 0.02, D.y + 1.75, 0.05, 0.5, 2.5, CREAM); put(D.mid - 6.6, D.back - 0.03, D.y + 1.75, 0.04, 0.6, 2.62, IRON);
  put(D.mid + 0.05, D.back - 0.85, D.y + 1.5, 0.1, 3, 0.1, IRON);
  root.add(solid(list));
  const face = document.createElement('canvas'), c = face.getContext('2d'); face.width = face.height = 128; c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#23302c'; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 6 * PI; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(64 + Math.sin(a) * 54, 64 - Math.cos(a) * 54); c.lineTo(64 + Math.sin(a) * 46, 64 - Math.cos(a) * 46); c.stroke(); }
  for (const [a, l, w] of [[(4 + 1 / 6) / 6 * PI, 28, 8], [PI / 3, 42, 5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l); c.stroke(); }
  const map = new THREE.CanvasTexture(face); map.colorSpace = THREE.SRGBColorSpace; const [x, y, z] = beside(D.mid + 0.05, D.back - 0.85, D.y + 3.2), [, , , ux, uz] = alongVia(D.mid), clock = new THREE.Group();
  clock.add(solid([[C(0.42, 0.42, 0.16, 24).rotateX(PI / 2), IRON, 0, 0, 0]])); for (const s of [0, PI]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 28), new THREE.MeshLambertMaterial({ map })); m.rotation.y = s; m.position.z = s ? -0.085 : 0.085; clock.add(m); }
  clock.position.set(x, y, z); clock.rotation.y = Math.atan2(ux, uz); root.add(clock);
  const hung = new Map();
  return { root,
    // Whose lamps are up: crews (crews.js), each on its own hook; lit by day too, only less to be seen.
    hang(crews, dark = 0) { for (const c of crews) { let l = hung.get(c.id); if (!l) { hung.set(c.id, l = crewLamp(c.lamp, c.id)); l.root.position.copy(hookAt(c.hook)); root.add(l.root); } l.on(0.6 + 0.4 * dark); } } };
}
