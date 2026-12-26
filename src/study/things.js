// The things of Independent Study: the cellar and its pile, the turkey, the registrar's window, the cello, the eight, the tunnel, the box at the end of the
// road. Low-poly, by hand; sizes in meters, guessed from the real ones.
import * as THREE from 'three';
import { solid, B, C, sign, dice, steam } from '../second/props.js';
import { paper } from '../owners/things.js';
import { buildBike } from '../bikeMesh.js';
import { buildFor } from '../completes.js';
import { normalise } from '../catalogue.js';

export { THREE, steam };
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), ball = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const glow = (color, geo) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
const bare = g => { g.traverse(o => { o.castShadow = false; }); return g; };   // rooms: nothing in them stands between the sun and the land far below

// ---- The floor pump ----
// It stands on its foot, facing whoever pumps (+z), a wooden handle across. set(k, bar): the handle down (0) or up (1), the needle that far round. foot: where the
// hose comes out. hose(to, way): the end of it there, its head pointing that way. grip(side): the middle of a hand's place on the handle.
export function floorPump() {
  const steel = 0xb9bec4, red = 0xa8322a, wood = 0xa06a38, root = solid([[B(0.25, 0.012, 0.075), red, 0, 0.012, 0], [B(0.07, 0.035, 0.09), red, 0, 0.022, 0], [C(0.0185, 0.0185, 0.5, 18), steel, 0, 0.28, 0], [C(0.023, 0.023, 0.03, 18), red, 0, 0.525, 0], [C(0.024, 0.027, 0.04, 18), red, 0, 0.055, 0],
    [C(0.036, 0.036, 0.02, 22).rotateX(PI / 2), 0x23262a, 0, 0.1, 0.034], [C(0.031, 0.031, 0.002, 22).rotateX(PI / 2), 0xf1ecdc, 0, 0.1, 0.0452]]);
  const rod = solid([[C(0.0065, 0.0065, 0.46, 10), 0xd6dadd, 0, -0.23, 0], [C(0.0155, 0.0155, 0.27, 14).rotateZ(PI / 2), wood, 0, 0, 0], ...[-1, 1].map(s => [C(0.017, 0.0155, 0.012, 14).rotateZ(-s * PI / 2), 0x23262a, s * 0.138, 0, 0]), [C(0.019, 0.019, 0.036, 14).rotateZ(PI / 2), 0x23262a, 0, 0, 0]]);
  const needle = new THREE.Mesh(B(0.003, 0.026, 0.001).translate(0, 0.01, 0), new THREE.MeshBasicMaterial({ color: 0xb3322b })), head = solid([[C(0.009, 0.011, 0.045, 12), 0x23262a, 0, -0.012, 0], [B(0.008, 0.008, 0.05), 0xc4c6c8, 0, 0.004, 0.022]]), rubber = new THREE.MeshLambertMaterial({ color: 0x1b1c1f });
  needle.position.set(0, 0.1, 0.047); root.add(rod, needle); const pipe = new THREE.Mesh(new THREE.BufferGeometry(), rubber), UP = V(0, 1, 0), out = V(0.03, 0.06, 0); pipe.castShadow = true; pipe.frustumCulled = false; root.add(pipe, head); let was = '';
  const G = { root, set(k, bar = 0) { rod.position.y = 0.55 + 0.32 * k; needle.rotation.z = 2.2 - 4.2 * bar; }, grip: side => root.localToWorld(V(side * 0.082, rod.position.y, 0)),
    hose(to, way) { const q = `${to.x},${to.y},${to.z}`; if (q === was) return; was = q; root.updateWorldMatrix(true, false); const a = root.worldToLocal(to.clone()), w = way.clone().transformDirection(root.matrixWorld.clone().invert()), s = Math.sign(a.x) || 1; head.position.copy(a).addScaledVector(w, -0.012); head.quaternion.setFromUnitVectors(UP, w); out.x = 0.03 * s;
      const e = a.clone().addScaledVector(w, -0.05), mid = V(lerp(out.x, e.x, 0.45), 0.025, lerp(0.06, e.z, 0.35)); pipe.geometry.dispose(); pipe.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([out, V(out.x + 0.05 * s, 0.045, 0.02), mid, e.clone().addScaledVector(w, -0.1).lerp(V(e.x, 0.05, e.z), 0.25), e]), 34, 0.0052, 7); } };
  G.set(0); return G;
}

// ---- Cards and paper ----
const TYPE = '"Courier New",Courier,monospace';
// An index card: a problem set. words: lines, by hand.
export function card(head, words) {
  const c = paper(0.152, 0.102, { px: 760, bg: '#e6e2d6', ink: '#27303c', lined: 58, basic: true });
  c.draw([[head, 34, 50, 34, { font: TYPE, weight: 700, ink: '#8a2f2a' }], ...words.map((w, i) => [w, 40, 168 + i * 62, words.length > 4 ? 44 : 52])]); c.material.side = THREE.DoubleSide; return c;
}
// What was in the envelope at the kiosk, printed by an office.
export function housing() {
  const c = paper(0.21, 0.135, { px: 900, bg: '#e4e1d6', ink: '#20242a', font: TYPE, basic: true });
  c.draw([['OFFICE OF HOUSING', 50, 74, 40, { weight: 700 }], ['STUDENT', 50, 170, 26], ['YOU', 50, 214, 46, { weight: 700 }], ['ROOM', 50, 300, 26], ['4, UNDER THE EAVES', 50, 344, 42], ['ROOMMATE', 50, 430, 26], ['NOOR', 50, 474, 42], ['BICYCLE', 520, 170, 26], ['TBA', 520, 214, 46, { weight: 700 }], ['MEALS', 520, 300, 26], ['YES', 520, 344, 42]]); c.material.side = THREE.DoubleSide; return c;
}
// The one class left. grade: what is stamped or written on it at the end of the year.
export function course({ who = '', grade = '', year = '', grease = false } = {}) {
  const c = paper(0.2, 0.14, { px: 900, bg: '#e8d9a4', ink: '#20242a', font: TYPE, basic: true });
  c.draw([['INDEPENDENT STUDY 0', 46, 84, 50, { weight: 700 }], ['STUDENT', 46, 170, 26], [who, 46, 222, 56, { font: undefined, ink: '#24355e' }], ['INSTRUCTOR', 46, 306, 26], ['Staff', 46, 352, 44], ['PLACE', 46, 430, 26], ['See Staff', 46, 476, 44], ['TIME', 480, 306, 26], ['See Staff', 480, 352, 44], ...(year ? [['BEGUN', 480, 170, 26], [year, 480, 222, 50]] : [])],
    x => { if (grease) { const f = x.createRadialGradient(150, 215, 10, 150, 215, 130); f.addColorStop(0, '#a8843af0'); f.addColorStop(0.75, '#b8954ae0'); f.addColorStop(1, '#b8954a00'); x.fillStyle = f; x.beginPath(); x.ellipse(170, 212, 175, 62, 0.05, 0, 7); x.fill(); } if (!grade) return; x.save(); x.translate(610, 500); x.rotate(-0.1); x.strokeStyle = x.fillStyle = '#b3322b'; x.lineWidth = 6; x.font = `700 54px ${TYPE}`; x.textAlign = 'center'; const w = x.measureText(grade).width + 40; x.strokeRect(-w / 2, -48, w, 70); x.fillText(grade, 0, 8); x.restore(); });
  c.material.side = THREE.DoubleSide; return c;
}
export const nameTag = (words = 'STAFF') => { const g = solid([[B(0.075, 0.03, 0.006), 0xf4f1e6, 0, 0, 0], [B(0.079, 0.034, 0.004), 0x9a2f2b, 0, 0, -0.002]], false), t = sign(words, 0.07, 0.025, { fg: '#20242a', bg: '#f4f1e6', font: `700 {}px ${TYPE}`, lit: false }); t.position.z = 0.0042; g.add(t); return g; };
// ABANDONED, on a wire. owner: the line under it.
export function orangeTag(owner = 'TBA') {
  const c = paper(0.07, 0.12, { px: 300, bg: '#d96a24', ink: '#241208', font: TYPE, basic: true });
  c.draw([['ABANDONED', 150, 150, 46, { weight: 700, align: 'center' }], ['OWNER', 30, 260, 28], [owner, 30, 312, 48, { weight: 700 }], ['BY ORDER OF', 30, 420, 26], ['STAFF', 30, 462, 40, { weight: 700 }]], x => { x.fillStyle = '#5a2a10'; x.beginPath(); x.arc(150, 48, 18, 0, 7); x.fill(); }); c.material.side = THREE.DoubleSide; return c;
}

// ---- Bikes nobody came back for, in a heap: a few kinds, drawn over and over, a mesh to each kind. ----
// Everything there is to a bike as one shape with its colors on its corners.
const STEP = 0.012;
function whole(g) {
  g.updateMatrixWorld(true); const pos = [], nor = [], col = [], c = new THREE.Color();
  g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry.attributes.normal || o.material.transparent) return; const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), n = q.attributes.position.count, own = q.attributes.color; c.copy(o.material.color ?? c.set(0x888888)); for (let i = 0; i < n * 3; i++) { pos.push(q.attributes.position.array[i]); nor.push(q.attributes.normal.array[i]); col.push(c.toArray()[i % 3] * (own && o.material.vertexColors ? own.array[(i / 3 | 0) * own.itemSize + i % 3] : 1)); } });
  // Forty of them at once, half in the dark: every corner goes to the nearest half inch, and what is then no bigger than nothing, or drawn already, is left out.
  const keep = [[], [], []], seen = new Set(), at = i => [0, 1, 2].map(k => Math.round(pos[i * 3 + k] / STEP)).join();
  for (let t = 0; t < pos.length / 3; t += 3) { const a = at(t), b = at(t + 1), d = at(t + 2), id = [a, b, d].sort().join(';'); if (a === b || b === d || a === d || seen.has(id)) continue; seen.add(id); [pos, nor, col].forEach((v, j) => { for (let i = t * 3; i < t * 3 + 9; i++) keep[j].push(j ? v[i] : Math.round(v[i] / STEP) * STEP); }); }
  const out = new THREE.BufferGeometry(); for (const [k, v] of [['position', keep[0]], ['normal', keep[1]], ['color', keep[2]]]) out.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return out;
}
const HEAP = [['rockhopper', 'red'], ['antelope', 'forest'], ['ridgerunner', 'factory'], ['pinemtn', 'navy']];
// at: [x, z, up, heading, roll, lean back], in the heap's own place.
export function heap(list) {
  const root = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  HEAP.forEach(([id, paint], k) => {
    const mine = list.filter((_, i) => i % HEAP.length === k); if (!mine.length) return;
    const g = buildBike(normalise({ ...buildFor(id), paint, cargo: 'none', bell: 'none', light: 'none' }), { lite: true, rider: false }), geo = whole(g), n = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), mine.length);
    mine.forEach(([x, z, up, h, roll, pitch = 0], i) => { m.compose(V(x, up, z), q.setFromEuler(e.set(pitch, h, roll, 'YXZ')), V(1, 1, 1)); n.setMatrixAt(i, m); }); n.frustumCulled = false; root.add(n);
  });
  return root;
}

// ---- The cellar by the library. The middle of its floor at the origin; the bench along -z, the stairs down at +x, the heap to the left of whoever faces the bench. ----
// lit: how light it is in the well window. rows: how many bikes. radiator: 'on' or 'cold' is only how it sounds.
export function cellar({ window: pane = 0xcfe0ea, bikes = 22 } = {}) {
  const W = 3.7, D = 3, H = 2.55, WELL = 1.2, brick = 0x8a5c49, dark = 0x744c3d, L = [[B(2 * W, 0.08, 2 * D), 0x7b766c, 0, -0.04, 0], [B(2 * W, H, 0.12), brick, 0, H / 2, -D], [B(2 * W, H, 0.12), brick, 0, H / 2, D], [B(0.12, H, 2 * D), dark, -W, H / 2, 0], [B(0.12, H, 2 * D - WELL), dark, W, H / 2, -WELL / 2], [B(2 * W - 1.25, 0.1, 2 * D), 0x5a4632, -0.625, H, 0], [B(1.25, 0.1, 2 * D - WELL), 0x5a4632, W - 0.625, H, -WELL / 2]], r = dice(8);
  for (let i = 0; i < 7; i++) { const cut = i === 6 ? WELL : 0; L.push([B(0.1, 0.2, 2 * D - cut), 0x6b5138, -W + 0.4 + i * 1.12, H - 0.13, -cut / 2]); }
  for (let i = 0; i < 90; i++) { const z = r() < 0.75, x = (r() * 2 - 1) * W * 0.98; L.push(z ? [B(0.22, 0.066, 0.02), [0x9b6a54, 0x7d5140, 0xa8765c][i % 3], x, 0.1 + Math.floor(r() * 32) * 0.075, -D + 0.062] : [B(0.02, 0.066, 0.22), [0x8a5c49, 0x65412f][i % 2], (i % 2 ? 1 : -1) * (W - 0.062), 0.1 + Math.floor(r() * 32) * 0.075, (r() * 2 - 1) * D * 0.96]); }
  L.splice(0, L.length, ...L.filter(q => !(q[2] > W - 0.07 && q[2] < W && q[4] > D - WELL - 0.15)));   // none hanging in the way up
  // The bench: a door on two filing cabinets, a vise, what is on it; and over it the wall of tools, each in its own painted outline.
  L.push([B(2.9, 0.055, 0.72), 0xa87a48, 0.55, 0.9, -D + 0.45]); for (const s of [-0.75, 1.85]) { L.push([B(0.46, 0.87, 0.6), 0x5f6b62, s, 0.435, -D + 0.44]); for (let i = 0; i < 3; i++) L.push([B(0.42, 0.26, 0.01), 0x6d7a70, s, 0.16 + i * 0.28, -D + 0.745], [B(0.1, 0.02, 0.02), 0xc4c6c8, s, 0.2 + i * 0.28, -D + 0.755]); }
  L.push([B(0.12, 0.13, 0.18), 0x3f5f74, 1.7, 0.99, -D + 0.6], [C(0.008, 0.008, 0.22, 6).rotateZ(PI / 2), 0xb9bcc0, 1.7, 0.98, -D + 0.73], [B(2.5, 0.9, 0.02), 0xcdb98e, 0.55, 1.62, -D + 0.075]);
  for (let i = 0; i < 11; i++) { const x = -0.5 + i * 0.21, h = 0.2 + 0.09 * (i % 3), w = 0.028 + 0.012 * (i % 2); L.push([B(w + 0.03, h + 0.04, 0.004), 0x6e2530, x, 1.66, -D + 0.088]); if (i !== 6) L.push([B(w, h, 0.016), i % 3 ? 0xaeb2b6 : 0x2f5d8a, x, 1.66, -D + 0.1], [C(w * 0.85, w * 0.85, 0.016, 10).rotateX(PI / 2), 0xaeb2b6, x, 1.66 + h / 2, -D + 0.1]); }   // one has been missing for years
  for (let i = 0; i < 6; i++) L.push([C(0.035, 0.035, 0.1, 10), [0xc9a24a, 0xb8443a, 0x3f7d4f, 0x2f5d8a, 0xe6dcc4, 0x7a4a7a][i], -0.65 + i * 0.09, 0.98, -D + 0.24]);
  // The hot plate, its pan, a tin. The radiator under the window. The steps up, and the door at the top.
  L.push([B(0.34, 0.08, 0.3), 0xe9e4d8, 0.95, 0.968, -D + 0.42], [C(0.1, 0.1, 0.012, 16), 0x3a3230, 0.95, 1.013, -D + 0.42]);
  for (let i = 0; i < 9; i++) L.push([C(0.045, 0.045, 0.62, 8), 0xc9c4b4, -0.9 + i * 0.105, 0.42, D - 0.2]); L.push([B(0.96, 0.05, 0.1), 0xc9c4b4, -0.48, 0.74, D - 0.2], [B(0.96, 0.05, 0.1), 0xc9c4b4, -0.48, 0.12, D - 0.2]);
// They go on up out of the room, through the wall, to the back of the hatch you came down by: two leaves on a slope, boarded and braced, and the day in the crack between them.
  // (Seven steps into a blank wall till Finn, 2026-12-26: "stairs to nowhere".)
  const zw = D - WELL / 2, x0 = W - 1.25, x1 = W + 1.75, tall = 4.3;
  for (let i = 0; i < 13; i++) L.push([B(0.27, 0.19 * (i + 1), 1.05), i % 2 ? 0x8d887c : 0x99948a, W - 1.95 + i * 0.27, 0.095 * (i + 1), D - 0.62]);
  L.push([B(x1 - W + 0.1, tall, 0.12), brick, (W + x1) / 2, tall / 2, D], [B(x1 - W + 0.1, tall, 0.12), dark, (W + x1) / 2, tall / 2, D - WELL], [B(1.35, tall - H, 0.12), brick, x0 + 0.6, (tall + H) / 2, D], [B(1.35, tall - H, 0.12), dark, x0 + 0.6, (tall + H) / 2, D - WELL], [B(0.12, tall - H, WELL), dark, x0, (tall + H) / 2, zw], [B(0.12, 2.6, WELL), dark, x1, 1.3, zw]);
  const slope = -Math.atan2(tall - 0.05 - 2.62, x1 - x0), long = Math.hypot(tall - 0.05 - 2.62, x1 - x0) + 0.1, on = (u, up, z) => [(x0 + x1) / 2 + u * Math.cos(slope) - up * Math.sin(slope), (tall + 2.57) / 2 + u * Math.sin(slope) + up * Math.cos(slope), zw + z];
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) L.push([B(long, 0.04, 0.175), i % 2 ? 0x34523f : 0x2f4a3f, ...on(0, 0, s * (0.115 + i * 0.185)), 0, 0, slope]); for (const u of [-1.2, 0, 1.2]) L.push([B(0.09, 0.05, 0.52), 0x6b5138, ...on(u, -0.045, s * 0.3), 0, 0, slope]); L.push([B(0.16, 0.03, 0.03), 0xc4c6c8, ...on(0.62, -0.08, s * 0.07), 0, 0, slope]); }
  L.push([C(0.02, 0.02, 3.5, 8), 0x3a3230, W - 0.35, 1.95, D - 0.13, 0, 0, Math.atan2(0.19, 0.27) - PI / 2]);
  const g = bare(solid(L)), crack = glow(pane, new THREE.BoxGeometry(long, 0.01, 0.055)); crack.position.set(...on(0, 0.01, 0)); crack.rotation.z = slope; g.add(crack);
  const well = glow(pane, new THREE.PlaneGeometry(1.5, 0.42)), bulb = glow(0xffe6ae, ball(0.05)); well.position.set(-0.5, H - 0.42, D - 0.066); well.rotation.y = PI; bulb.position.set(0.35, H - 0.52, -1.2); g.add(well, bulb, bare(solid([[C(0.004, 0.004, 0.3, 5), 0x1d1d1f, 0.35, H - 0.34, -1.2], [C(0.02, 0.15, 0.08, 14), 0x2f4a3f, 0.35, H - 0.46, -1.2], [B(1.6, 0.05, 0.05), 0xe6dcc4, -0.5, H - 0.19, D - 0.08], [B(1.6, 0.05, 0.05), 0xe6dcc4, -0.5, H - 0.65, D - 0.08], [B(0.04, 0.46, 0.04), 0xe6dcc4, -0.5, H - 0.42, D - 0.08]])));
  // Feet, going by up there.
  const feet = bare(solid([-0.09, 0.1].flatMap((x, i) => [[B(0.24, 0.07, 0.03), 0x2a2622, x * 2, 0.035, 0], [B(0.09, 0.36, 0.02), 0x33435c, x * 2 - 0.05, 0.23, 0]]), false)); feet.position.set(9, H - 0.63, D - 0.1); g.add(feet); let t = 2, way = 1;
  const pile = []; for (let i = 0; i < bikes; i++) { const k = i / bikes; pile.push([-W + 0.55 + 1.35 * r() * (1 - k * 0.5), -D + 0.9 + 4.1 * r(), 0.02 + 0.95 * k * r(), PI / 2 * (r() < 0.5 ? 1 : -1) + (r() - 0.5) * 1.1, (r() - 0.5) * 1.5, (r() - 0.5) * 0.9]); } if (bikes) g.add(bare(heap(pile)));
  const lamp = new THREE.PointLight(0xffd9a0, 9, 9, 1.4); lamp.position.set(0.35, H - 0.62, -1.1); g.add(lamp);
  const fill = new THREE.PointLight(0xbfd0dc, 3.2, 8, 1.2); fill.position.set(-0.5, H - 0.6, D - 0.9); g.add(fill);
  return Object.assign(g, { bulb, lamp, fill, well, H, bench: V(0.6, 0.928, -D + 0.5), plate: V(0.95, 1.02, -D + 0.42), foot: V(W - 1.9, 0, D - 0.62), step(dt) { t -= dt; if (t < 0) { t = 2.5 + 5 * Math.random(); way = Math.random() < 0.5 ? 1 : -1; feet.position.x = -0.5 - way * 1.1; feet.scale.x = way; } feet.position.x += way * 0.75 * dt; feet.position.y = H - 0.63 + 0.012 * Math.abs(Math.sin(feet.position.x * 9)); feet.visible = Math.abs(feet.position.x + 0.5) < 0.72; } });
}
// The door down to it, in the wall by the library: a hatch of two leaves, a lamp, a sign no bigger than it has to be. Its back to the wall, +z out.
export function hatch() {
  const g = solid([[B(1.5, 0.5, 1.2), 0x9a948a, 0, 0.12, 0.62, 0.22], [B(0.68, 0.05, 1.18), 0x2f4a3f, -0.35, 0.41, 0.66, 0.22], [B(0.68, 0.05, 1.18), 0x2f4a3f, 0.35, 0.41, 0.66, 0.22], [B(0.03, 0.03, 0.14), 0xc4c6c8, -0.07, 0.36, 0.95, 0.22], [B(0.03, 0.03, 0.14), 0xc4c6c8, 0.07, 0.36, 0.95, 0.22], [B(0.12, 0.05, 0.16), 0x3a3230, 0, 2.02, 0.09], [C(0.05, 0.07, 0.1, 10), 0x3a3230, 0, 1.96, 0.15]]), s = sign('STAFF', 0.42, 0.13, { fg: '#e8e2cc', bg: '#2f4a3f', font: '700 {}px Georgia, serif', lit: false }), l = glow(0xffe2a0, ball(0.045)); s.position.set(0, 1.62, 0.03); l.position.set(0, 1.9, 0.15); g.add(s, l); return g;
}

// ---- The Dean. A turkey of the size they are when nobody has told them no. Facing +z, its feet at the origin. ----
// q: neck 0 down to 1 up, fan 0 to 1, flap 0 to 1, turn: its head; step(dt, speed) walks it.
export function turkey() {
  const root = new THREE.Group(), bronze = 0x3f2f24, sheen = 0x5a4430, edge = 0xd9c3a0, blue = 0x8fb0c4, red = 0xb3322b;
  const body = solid([[ball(0.19, 12, 9).scale(0.92, 0.95, 1.35), bronze, 0, 0.52, 0], [ball(0.15, 10, 8).scale(1, 1, 1), sheen, 0, 0.52, 0.15], [ball(0.11).scale(1, 0.9, 1.5), 0x2f241c, 0, 0.6, -0.12], [B(0.012, 0.13, 0.012), 0x1d1a18, 0, 0.4, 0.29, 0.1]]);
  const neck = new THREE.Group(), head = new THREE.Group(), fan = new THREE.Group(), legs = [], wings = []; neck.position.set(0, 0.62, 0.2); neck.add(solid([[C(0.026, 0.055, 0.3, 9), 0x6d5f5a, 0, 0.14, 0]])); head.position.set(0, 0.3, 0); head.add(solid([[ball(0.042, 9, 7).scale(0.85, 1, 1.15), blue, 0, 0.01, 0.01], [new THREE.ConeGeometry(0.014, 0.05, 6).rotateX(PI / 2), 0xd9b06a, 0, 0.004, 0.072], [B(0.014, 0.075, 0.016), red, 0.014, -0.025, 0.066, 0, 0, 0.2], [ball(0.026), red, 0, -0.055, 0.02], [ball(0.02), red, 0.012, -0.095, 0.012], [ball(0.02), red, -0.014, -0.12, 0.004], ...[-1, 1].map(s => [ball(0.0075, 6, 5), 0x14100e, s * 0.034, 0.018, 0.026])])); neck.add(head);
  const plume = []; for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 2.7; for (const [r0, l, c, w] of [[0.05, 0.3, bronze, 0.052], [0.32, 0.045, 0x191512, 0.06], [0.36, 0.035, edge, 0.062]]) plume.push([B(w, l, 0.008).translate(0, r0 + l / 2, 0), c, 0, 0, -0.004 * (i % 2), 0, 0, a]); }
  const spread = solid(plume); fan.position.set(0, 0.6, -0.2); fan.add(spread);
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.075, 0.4, 0); l.add(solid([[C(0.045, 0.02, 0.16, 8), bronze, 0, -0.06, 0], [C(0.011, 0.012, 0.28, 6), 0xc98a7a, 0, -0.25, 0], ...[-0.5, 0, 0.5].map(a => [B(0.014, 0.012, 0.1).translate(0, 0, 0.04), 0xc98a7a, 0, -0.394, 0, 0, a])])); legs.push(l);
    const w = new THREE.Group(); w.position.set(s * 0.15, 0.6, 0.06); w.add(solid([[ball(0.15, 9, 6).scale(0.22, 0.75, 1.3), sheen, s * 0.02, -0.06, -0.1], ...[0, 1, 2, 3, 4].map(i => [B(0.012, 0.028, 0.2), i % 2 ? edge : 0x4a3a2c, s * 0.045, -0.015 - i * 0.03, -0.2])])); wings.push(w); root.add(l, w); }
  root.add(body, neck, fan); const q = { neck: 1, fan: 0, flap: 0, turn: 0 }; let ph = 0, t = 0, f = 0, n = 1;
  const T = { root, q, x: 0, z: 0, face: 0, v: 0,
    step(dt, v = 0) {
      t += dt; ph += v * dt * 7.5; const go = Math.min(1, v / 0.4), run = clamp((v - 1.5) / 3); legs[0].rotation.x = Math.sin(ph) * (0.55 + 0.3 * run) * go; legs[1].rotation.x = -Math.sin(ph) * (0.55 + 0.3 * run) * go; body.position.y = 0.014 * Math.abs(Math.cos(ph)) * go;
      f += (q.fan - f) * Math.min(1, dt * 5); n += (q.neck - n) * Math.min(1, dt * 6); fan.rotation.x = lerp(-1.75, -0.28, f); spread.scale.set(lerp(0.16, 1, f), lerp(0.85, 1, f), 1);
      neck.rotation.x = lerp(1.2, 0.05, n) + run * 0.5 + 0.12 * Math.sin(ph * 2) * go; neck.scale.y = lerp(0.85, 1.12, n); head.rotation.x = -neck.rotation.x * 0.85; head.rotation.y += (q.turn - head.rotation.y) * Math.min(1, dt * 9);
      wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * q.flap * (0.9 + 0.7 * Math.sin(t * 22)); });
    } };
  T.step(0.01); return T;
}
export const gobble = (s, vol = 0.07) => { for (let i = 0; i < 9; i++) { const f = 720 - 30 * i + (i % 2 ? 160 : 0); s.tone({ type: 'sawtooth', freq: f, to: f * 0.72, at: i * 0.062, len: 0.055, vol: vol * (0.6 + 0.4 * Math.sin(i / 8 * PI)), wet: 0.12 }); } };
export const putt = (s, vol = 0.04) => s.tone({ type: 'sawtooth', freq: 520, to: 340, len: 0.06, vol });

// ---- The registrar's window: a small bay on brackets, a sash in the front of it, a brass clock over that. shut(k): 0 open, 1 down. Its back to the wall, +z out, the sill 1.05 m up.
// Whoever works there stands in it, a third of a meter from the wall. ----
export const BAY = 0.86;
export function sash(words = 'REGISTRAR') {
  const g = new THREE.Group(), front = new THREE.Group(), d = BAY, cream = 0xe9e4d6, wood = 0x8a5f38; front.position.z = d;
  g.add(solid([[B(1.3, 1.3, 0.03), 0xc9ad78, 0, 1.6, 0.02], ...[-1, 1].flatMap(s => [[B(0.05, 1.3, d), 0xe8d9b4, s * 0.64, 1.6, d / 2], [B(0.05, 1.02, d), 0x4f5a55, s * 0.65, 0.51, d / 2]]), [B(1.34, 0.98, 0.05), 0x4f5a55, 0, 0.49, d - 0.02], ...[-0.42, 0, 0.42].map(x => [B(0.34, 0.66, 0.02), 0x5f6b65, x, 0.5, d + 0.01]), [B(1.3, 0.05, 0.42), 0xb98d5a, 0, 1.0, d - 0.21], [C(0.05, 0.06, 0.02, 12), 0xc9a24a, -0.42, 1.035, d - 0.2], [C(0.008, 0.008, 0.2, 6), 0xc9a24a, -0.42, 1.14, d - 0.2], [B(1.5, 0.09, d + 0.2), 0x4f5a55, 0, 2.3, d / 2, 0.06], [B(0.26, 0.5, 0.16), wood, 0.45, 1.4, 0.12], ...[0, 1, 2, 3].map(i => [B(0.22, 0.09, 0.01), 0xc9a878, 0.45, 1.22 + i * 0.115, 0.205])]));
  const lamp = glow(0x6fd08a, C(0.045, 0.075, 0.07, 12)); lamp.position.set(-0.42, 1.25, d - 0.2); g.add(lamp);
  front.add(solid([[B(1.4, 0.06, 0.3), 0xd9d2c0, 0, 1.03, 0.02], [B(1.36, 0.16, 0.1), cream, 0, 2.2, 0], ...[-1, 1].map(s => [B(0.09, 1.14, 0.1), cream, s * 0.62, 1.6, 0])]));
  const leaf = solid([[B(1.15, 0.05, 0.04), cream, 0, 0, 0.02], [B(1.15, 0.05, 0.04), cream, 0, 1.06, 0.02], ...[-0.55, 0, 0.55].map(x => [B(0.04, 1.06, 0.035), cream, x, 0.53, 0.02]), [B(1.12, 1.04, 0.01), 0x6d5a3c, 0, 0.53, 0], [B(1.15, 0.04, 0.04), cream, 0, 0.54, 0.02]]);
  const s = sign(words, 0.86, 0.125, { fg: '#e8c878', bg: '#2a2622', font: '700 {}px Georgia, serif', lit: false }); s.position.set(0, 2.2, 0.053);
  const c = sign('CLOSED', 0.36, 0.13, { fg: '#8a2f2a', bg: '#f4f1e6', font: '700 {}px Georgia, serif', lit: false }); c.position.set(0, 0.72, 0.045); leaf.add(c);
  const rim = solid([[C(0.175, 0.175, 0.03, 28).rotateX(PI / 2), 0xf6f1e0, 0, 0, -0.017], [new THREE.TorusGeometry(0.178, 0.018, 7, 28), 0xc9a24a, 0, 0, 0], ...Array.from({ length: 12 }, (_, i) => [B(0.01, 0.03, 0.004), 0x20242a, 0.14 * Math.sin(i * PI / 6), 0.14 * Math.cos(i * PI / 6), 0.002, 0, 0, -i * PI / 6])]), hands = [[0.085, 0.014], [0.13, 0.009]].map(([l, w]) => { const h = solid([[B(w, l, 0.004).translate(0, l / 2 - 0.01, 0), 0x20242a]]); h.position.z = 0.008; return h; }), clock = new THREE.Group(); clock.add(rim, ...hands); clock.position.set(0, 2.56, 0.02); front.add(s, leaf, clock); g.add(front);
  const T = Object.assign(g, { leaf, shut(k) { leaf.scale.y = lerp(0.05, 1, k); leaf.position.y = 1.06 + 1.06 * (1 - k) * 0.95; c.visible = k > 0.5; }, time(h) { hands[0].rotation.z = -h / 12 * PI * 2; hands[1].rotation.z = -(h % 1) * PI * 2; } }); T.shut(1); T.time(10); return T;
}

// ---- A cello in its case, taller than some people: standing, its foot at the origin; the front of it at +z. ----
export const cello = (color = 0x6e2530) => { const s = new THREE.Shape(); s.moveTo(-0.2, 0.03); s.bezierCurveTo(-0.27, 0.2, -0.26, 0.38, -0.17, 0.46); s.bezierCurveTo(-0.21, 0.56, -0.19, 0.72, -0.1, 0.8); s.lineTo(-0.065, 1.22); s.quadraticCurveTo(0, 1.29, 0.065, 1.22); s.lineTo(0.1, 0.8); s.bezierCurveTo(0.19, 0.72, 0.21, 0.56, 0.17, 0.46); s.bezierCurveTo(0.26, 0.38, 0.27, 0.2, 0.2, 0.03); s.quadraticCurveTo(0, -0.02, -0.2, 0.03);
  return solid([[new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 8 }).translate(0, 0.03, -0.08), color], ...[0.2, 0.62, 1.0].map(y => [B(0.03, 0.05, 0.02), 0xc4a24a, y > 0.9 ? 0.09 : 0.235 - (y > 0.5 ? 0.04 : 0), y, 0.1]), [new THREE.TorusGeometry(0.05, 0.011, 6, 12), 0x241208, 0, 0.72, 0.13, PI / 2], [B(0.12, 0.09, 0.004), 0xf4e9c8, 0.06, 0.3, 0.117, 0, 0, 0.2], [B(0.1, 0.06, 0.004), 0x3f7d4f, -0.08, 0.22, 0.117, 0, 0, -0.3]]); };
// Out of its case, for somebody sitting to play it.
export const celloOut = () => { const g = solid([[ball(0.2, 14, 10).scale(1, 1, 0.42), 0x9a4f22, 0, 0.36, 0], [ball(0.16, 14, 10).scale(1, 1.05, 0.42), 0x9a4f22, 0, 0.63, 0], [B(0.2, 0.12, 0.13), 0x9a4f22, 0, 0.5, 0], [B(0.035, 0.6, 0.03), 0x2a1a10, 0, 0.9, 0.06, 0.03], [ball(0.03), 0x7a3f1c, 0, 1.23, 0.02], [B(0.1, 0.07, 0.012), 0xd9b98a, 0, 0.45, 0.1], [C(0.005, 0.005, 0.2, 6), 0xb9bcc0, 0, 0.09, 0]]), bow = solid([[C(0.005, 0.005, 0.72, 6).rotateZ(PI / 2), 0x6b3a1c, 0, 0, 0.012], [B(0.7, 0.003, 0.008), 0xf4efe0, 0, -0.012, 0.012]]); g.add(bow); g.bow = bow; return g; };

// ---- The eight, seen from the bank: a long thin boat, eight of them and the one who shouts. stroke(k): 0 to 1, once a stroke. +z is the bow. ----
export function eight({ shirt = 0xf0ece2, blades = 0xb3322b, cox = true, seven = false } = {}) {
  const root = new THREE.Group(), len = 17.4, s = new THREE.Shape(); s.moveTo(0, -len / 2); for (let i = 0; i <= 20; i++) { const k = i / 20; s.lineTo(0.3 * Math.sin(PI * clamp(k)) ** 0.42, -len / 2 + len * k); } for (let i = 20; i >= 0; i--) { const k = i / 20; s.lineTo(-0.3 * Math.sin(PI * clamp(k)) ** 0.42, -len / 2 + len * k); }
  root.add(solid([[new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.2, 0), 0xe9dcb8], [new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).rotateX(PI / 2).scale(0.8, 1, 0.97).translate(0, 0.215, 0), 0x6b4a2c], [ball(0.05), 0xffffff, 0, 0.2, len / 2]]));
  const men = []; for (let i = 0; i < 8; i++) {
    const g = new THREE.Group(), side = i % 2 ? 1 : -1, big = i === 2 ? 1.17 : 1, back = new THREE.Group(), legs = solid([[C(0.06, 0.05, 0.62, 7).rotateX(PI / 2), 0x23262c, -0.09, 0.32, -0.3], [C(0.06, 0.05, 0.62, 7).rotateX(PI / 2), 0x23262c, 0.09, 0.32, -0.3]]), skin = [0xe0b090, 0x8a5a3c, 0xc98f68][i * 5 % 3];
    back.add(solid([[C(0.17, 0.13, 0.52, 10).scale(1, 1, 0.68), shirt, 0, 0.3, 0], [ball(0.095, 10, 8).scale(0.9, 1.1, 1), skin, 0, 0.7, 0], [ball(0.1, 9, 6).scale(0.95, 0.7, 1.05), [0x3a2a1e, 0x14110e, 0xd8b56a][i % 3], 0, 0.75, 0.02], ...[-1, 1].map(q => [C(0.034, 0.03, 0.56, 7).rotateX(PI / 2), skin, q * 0.17, 0.42, -0.26, 0.15, q * -0.18])])); back.position.y = 0.3; back.scale.setScalar(big); g.add(back, legs);
    const oar = new THREE.Group(); oar.add(solid([[C(0.021, 0.021, 3.6, 7).rotateZ(PI / 2).translate(1.05, 0, 0), 0xd9c08a], [B(0.52, 0.2, 0.02), blades, 2.9, 0, 0]])); if (side < 0) oar.scale.x = -1; oar.position.set(side * 0.42, 0.42, -0.42);
    g.position.set(0, 0, len / 2 - 3 - i * 1.36); g.add(oar); root.add(g); men.push({ g, back, oar, side }); if (seven && i === 2) g.visible = false; g.legs = legs;
  }
  const c = new THREE.Group(); if (cox) { c.add(solid([[C(0.13, 0.11, 0.42, 10).scale(1, 1, 0.7), 0x22335f, 0, 0.44, 0], [ball(0.085, 10, 8).scale(0.9, 1.1, 1), 0x9a6844, 0, 0.77, 0], [ball(0.09, 9, 6).scale(0.95, 0.7, 1), 0x14110e, 0, 0.82, -0.01], [ball(0.045), 0x14110e, 0, 0.78, -0.11], [C(0.045, 0.02, 0.09, 9).rotateX(PI / 2), 0x3a3230, 0, 0.73, 0.12]])); c.position.set(0, 0.02, len / 2 - 3 - 8 * 1.36 + 0.1); root.add(c); }
  // Drive for the first four tenths of it, blades in; back up the slide for the rest.
  const at = k => { const d = k < 0.4, u = d ? k / 0.4 : 1 - (k - 0.4) / 0.6, e = u * u * (3 - 2 * u); return { e, wet: d }; };
  root.stroke = (k, mess = 0) => { men.forEach((m, i) => { const q = at(((k + mess * 0.11 * Math.sin(i * 2.4)) % 1 + 1) % 1); m.back.position.z = lerp(-0.42, 0.12, q.e); m.back.rotation.x = lerp(-0.42, 0.4, q.e); m.g.legs.scale.z = lerp(0.45, 1, q.e); m.g.legs.position.z = lerp(-0.25, 0, q.e); m.oar.rotation.y = m.side * lerp(0.72, -0.55, q.e); m.oar.rotation.z = m.side * (q.wet ? -0.15 : -0.045); m.oar.children[0].rotation.x = q.wet ? 0 : 1.3 * Math.sin(PI * clamp((k - 0.4) / 0.6)); }); c.rotation.x = 0.1 * Math.sin(k * PI * 2); };
  root.stroke(0); return root;
}

// ---- Under the Yard: a corridor for pipes, with room for one bike beside them. ways: a list of legs, each { x, z, h, len, end: 'fork' | 'door' | 'wall' }. One leg is drawn at a time by its own frame: +z ahead, x to its left. ----
export function gallery(len, { marks = [], seed = 1 } = {}) {
  const w = 1.25, h = 2.2, r = dice(seed), L = [[B(2 * w, 0.06, len), 0x6d675e, 0, -0.03, len / 2], [B(0.1, h, len), 0x857a6c, w, h / 2, len / 2], [B(0.1, h, len), 0x7c7164, -w, h / 2, len / 2], [B(2 * w, 0.1, len), 0x5f574d, 0, h, len / 2]];
  for (const [x, y, q, c] of [[w - 0.2, 1.9, 0.13, 0xd9d2c0], [w - 0.18, 1.55, 0.09, 0xb8443a], [w - 0.16, 1.3, 0.06, 0xb0713c], [-w + 0.14, 2.02, 0.05, 0x3f6b8a], [-w + 0.12, 1.88, 0.035, 0x8f9294]]) { L.push([C(q, q, len, 10).rotateX(PI / 2), c, x, y, len / 2]); for (let z = 1.2 + r(); z < len; z += 2.6) L.push([C(q * 1.18, q * 1.18, 0.09, 10).rotateX(PI / 2), 0x4a453e, x, y, z]); }
  for (let z = 0.6; z < len; z += 3.2) L.push([B(0.06, h, 0.16), 0x5a5148, w - 0.04, h / 2, z], [B(0.06, h, 0.16), 0x5a5148, -w + 0.04, h / 2, z], [B(2 * w, 0.12, 0.16), 0x5a5148, 0, h - 0.06, z]);
  for (let i = 0; i < len / 5; i++) L.push([C(0.3 + 0.3 * r(), 0.3, 0.004, 12), 0x3a3a3c, (r() - 0.5) * 1.6, 0.003, r() * len]);
  const g = bare(solid(L, false));
  // Chalk on the wall: [z, words or 'arrow', side], at the height of a hand.
  for (const [z, what, side = -1, by] of marks) { const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = by ?? '#f2ecd8'; x.globalAlpha = 0.9; x.lineWidth = side ? 13 : 26; x.lineCap = 'round'; if (what === 'on' || what === 'left' || what === 'right') { const s = what === 'left' ? -1 : what === 'right' ? 1 : side; x.beginPath(); x.moveTo(256 - s * 150, 104); x.lineTo(256 + s * 150, 96); x.moveTo(256 + s * 80, 40); x.lineTo(256 + s * 152, 96); x.lineTo(256 + s * 84, 156); x.stroke(); } else { x.font = '700 82px "Bradley Hand","Segoe Script","Comic Sans MS",cursive'; x.textAlign = 'center'; x.fillText(what, 256, 126, 490); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, side ? 0.37 : 0.6), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, transparent: true, depthWrite: false })); m.position.set(side * (w - 0.056), 1.05, z); m.rotation.y = -side * PI / 2; if (side === 0) { m.position.set(0, 1.25, z); m.rotation.y = PI; } g.add(m); }
  return g;
}
// What stands across the end of one: 'fork', a wall with a way out on each side of it; 'dead', bricks; 'wall', where the big wheel is. Its near face at the origin.
export function fork(kind) {
  const h = 2.2, w = 1.25, L = [];
  if (kind === 'fork') { L.push([B(1.0, h, 0.12), 0x857a6c, 0, h / 2, 0.06], [B(2 * w, 0.32, 0.12), 0x857a6c, 0, h - 0.16, 0.06], [B(6, h, 0.1), 0x4d463d, 0, h / 2, 1.6], [B(6, 0.06, 1.6), 0x6d675e, 0, -0.03, 0.8], [B(6, 0.1, 1.6), 0x4a433a, 0, h, 0.8]); for (const s of [-1, 1]) L.push([B(0.12, h, 0.14), 0x5a5148, s * (w - 0.02), h / 2, 0.06]); }
  else { L.push([B(2 * w, h, 0.12), kind === 'dead' ? 0x7d5140 : 0x8a8072, 0, h / 2, 0.06]); if (kind === 'dead') for (let i = 0; i < 60; i++) L.push([B(0.2, 0.06, 0.01), [0x9b6a54, 0x6a4334, 0xa8765c][i % 3], -1.1 + (i * 7 % 11) * 0.22, 0.08 + (i % 27) * 0.08, -0.004]); }
  return bare(solid(L, false));
}
export const valve = (r = 0.26) => { const w = new THREE.Group(); w.add(solid([[new THREE.TorusGeometry(r, 0.022, 8, 28), 0xb8362c], [C(0.04, 0.04, 0.06, 12).rotateX(PI / 2), 0xb8362c], ...[0, 1, 2, 3, 4].map(i => [B(0.022, r, 0.016).translate(0, r / 2, 0), 0xb8362c, 0, 0, 0, 0, 0, i * PI * 0.4])], false)); const g = new THREE.Group(); g.add(w, bare(solid([[C(0.025, 0.025, 0.3, 10).rotateX(PI / 2), 0x9a9da0, 0, 0, -0.17], [C(0.17, 0.17, 0.5, 14), 0xd9d2c0, 0, 0, -0.36], [C(0.24, 0.24, 0.06, 14), 0x5a5148, 0, 0.26, -0.36], [C(0.24, 0.24, 0.06, 14), 0x5a5148, 0, -0.26, -0.36]], false))); g.wheel = w; return g; };

// Snow lying over a way that is swept in every other month: a strip along it, thin at its edges.
export function blanket(pts, top, w = 3.4) {
  const pos = [], ix = [], n = pts.length, us = [-1, -0.8, 0, 0.8, 1]; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, rx = (c[1] - a[1]) / d, rz = -(c[0] - a[0]) / d; us.forEach((u, j) => { const o = u * (w + 0.5 * Math.sin(i * 0.9 + u * 2)), x = p[0] + rx * o, z = p[1] + rz * o; pos.push(x, top(x, z) - (j % 4 ? 0.012 : 0.07), z); }); if (i) for (let j = 0; j < 4; j++) { const e = i * 5 + j, f = e - 5; ix.push(f, f + 1, e, e, f + 1, e + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xeef3fb, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.frustumCulled = false; return m;
}
// A bike's track in the snow: a dark line pressed in, a pale lip each side. one: a single wheel's, thinner.
export function wheelmark(pts, top, one = false) {
  const pos = [], col = [], ix = [], line = []; for (const p of pts) if (!line.length || Math.hypot(p[0] - line.at(-1)[0], p[1] - line.at(-1)[1]) > 0.3) line.push(p); if (line.length < 3) return new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.max(4, Math.round(curve.getLength() / 0.45)), at = curve.getSpacedPoints(n), w = one ? 0.035 : 0.055, row = [[-2.2, 0, 0xf8fbff], [-1.05, 0.02, 0xffffff], [-0.8, 0.004, 0x8295b8], [0.8, 0.004, 0x8295b8], [1.05, 0.02, 0xffffff], [2.2, 0, 0xf8fbff]].map(([u, h, c]) => [u * w, h, new THREE.Color(c)]);
  at.forEach((p, i) => { const a = at[Math.max(0, i - 1)], c = at[Math.min(n, i + 1)], d = Math.hypot(c.x - a.x, c.z - a.z) || 1, rx = (c.z - a.z) / d, rz = -(c.x - a.x) / d, y = top(p.x, p.z); for (const [u, h, k] of row) { pos.push(p.x + rx * u, y + h, p.z + rz * u); col.push(k.r, k.g, k.b); } });
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const a = i * 6 + j, c = a + 6; ix.push(a, a + 1, c, c, a + 1, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; m.frustumCulled = false; return m;
}
// ---- The end of the road: a post, and a box on it with a lid. open(k). The ledger in it, and what is written there (a texture of its own). ----
export function endBox() {
  const g = solid([[B(0.13, 1.05, 0.13), 0x8d8274, 0, 0.52, 0], [B(0.46, 0.2, 0.36), 0x6f7f74, 0, 1.14, 0], [B(0.42, 0.012, 0.32), 0x3a3d3a, 0, 1.246, 0]]), lid = new THREE.Group(); lid.add(solid([[B(0.5, 0.035, 0.4), 0x5a6a60, 0, 0.018, 0.2]])); lid.position.set(0, 1.25, -0.19); g.add(lid); g.open = k => { lid.rotation.x = -1.9 * k; }; g.open(0); return g;
}
const LEDGER = [['Ada Whitcomb', '1911', 'On a Pope.'], ['P. S. Lowell', '1923', 'Punctured twice.'], ['Tomasz Zielinski', '1934', 'It ends!'], ['Ruth & Miriam', '1948', 'One bike.'], ['H. Okafor', '1959', 'Rain all the way.'], ['Carol Dunne', '1966', 'Cold. Yes.'], ['Bill Fenn', '1970', 'Overslept, went anyway.'], ['Dorothea Quill', '1971', 'Staff.']];
// The left page is full, and the right one has room. mine: what has been written on it: [words, how much of them there is yet].
export function ledger() {
  const g = solid([[B(0.31, 0.022, 0.215), 0x3f2a22, 0, 0.011, 0]]), hand = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive', L = paper(0.148, 0.2, { px: 620, bg: '#efe4c4', ink: '#33405e', lined: 84 }), R = paper(0.148, 0.2, { px: 620, bg: '#f1e7ca', ink: '#33405e', lined: 84 });
  L.draw(LEDGER.map(([n, y, w], i) => [`${n}, ${y}. ${w}`, 22, 74 + i * 92 + (i % 2) * 3, 31, { ink: ['#3a2f28', '#33405e', '#4a3324'][i % 3] }])); for (const [m, x] of [[L, -0.0755], [R, 0.0755]]) { m.rotation.x = -PI / 2; m.position.set(x, 0.0235, 0); g.add(m); }
  g.write = (...lines) => R.draw(lines.map(([w, k = 1], i) => [w.slice(0, Math.ceil(w.length * k)), 26, 74 + i * 92, 42, { font: hand, ink: i ? '#27303c' : '#24355e' }])); g.write(); g.line = i => g.localToWorld(V(0.02, 0.026, -0.082 + i * 0.0223)); return g;
}
export const pen = () => solid([[C(0.0045, 0.0045, 0.12, 8), 0x22335f, 0, 0.075, 0], [new THREE.ConeGeometry(0.0045, 0.016, 8).rotateX(PI), 0xc4a24a, 0, 0.008, 0]]);
// A frame pump, along its own x.
export const pump = () => solid([[C(0.013, 0.013, 0.34, 10).rotateZ(PI / 2), 0xd8dade, 0, 0, 0], [C(0.017, 0.017, 0.07, 10).rotateZ(PI / 2), 0x26262a, 0.2, 0, 0], [C(0.01, 0.014, 0.04, 8).rotateZ(PI / 2), 0x26262a, -0.19, 0, 0]]);
export const pencil = () => solid([[C(0.004, 0.004, 0.13, 6), 0xe0a52e, 0, 0.08, 0], [new THREE.ConeGeometry(0.004, 0.015, 6).rotateX(PI), 0xe6cfa0, 0, 0.0075, 0], [C(0.0042, 0.0042, 0.012, 8), 0xd98a8a, 0, 0.15, 0]]);

// What makes the room at the top of the hill a concert hall (owners/deztown.js has the walls and the seats): organ pipes and a curtain behind him, doors behind you, lamps.
export function stage() {
  const L = [[B(6.4, 3.1, 0.08), 0x6b2430, 0, 1.6, -7.5], [B(6.8, 0.22, 0.3), 0x7a4e2c, 0, 3.2, -7.45], [B(1.86, 2.8, 0.08), 0x5f3d24, 0, 1.38, 7.62], [B(0.02, 2.6, 0.1), 0x2f1f14, 0, 1.32, 7.6], ...[-1, 1].map(s => [ball(0.035), 0xc9a24a, s * 0.12, 1.1, 7.54])];
  for (let i = 0; i < 16; i++) L.push([B(0.16, 3, 0.06), i % 2 ? 0x7d2c39 : 0x5a1d28, -3 + i * 0.4, 1.6, -7.44]);
  for (let i = -10; i <= 10; i++) { const h = 3.3 - 0.11 * Math.abs(i) + (i % 2 ? 0.2 : 0); L.push([C(0.1, 0.1, h, 12), 0xc4a35a, i * 0.27, 3.35 + h / 2, -7.38], [C(0.03, 0.1, 0.18, 12), 0x9a7f42, i * 0.27, 3.32, -7.38]); }
  const g = solid(L), glow = new THREE.MeshBasicMaterial({ color: 0xffe2ae }); for (const z of [-4.6, 0, 4.4]) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 9), glow); m.position.set(s * 2.4, 5.3, z); g.add(m, solid([[C(0.012, 0.012, 1.9, 5), 0x4a3a2a, s * 2.4, 6.4, z]], false)); } return g;
}
// ---- Folding chairs, all in the one mesh. at: [x, y, z, face]. ----
export function chairs(at) {
  const one = solid([[B(0.43, 0.03, 0.42), 0xf2eee4, 0, 0.45, 0], [B(0.43, 0.2, 0.025), 0xf2eee4, 0, 0.78, -0.21, -0.12], ...[-1, 1].flatMap(s => [[B(0.022, 0.96, 0.03), 0xdad5c8, s * 0.215, 0.45, -0.1, -0.22], [B(0.022, 0.62, 0.03), 0xdad5c8, s * 0.2, 0.25, 0.02, 0.72]])]).children[0], n = new THREE.InstancedMesh(one.geometry, one.material, at.length), m = new THREE.Matrix4();
  at.forEach(([x, y, z, f], i) => { m.makeRotationY(f).setPosition(x, y, z); n.setMatrixAt(i, m); }); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; return n;
}
// A square cap, for a person's head: tassel and all.
export const mortar = () => solid([[C(0.1, 0.105, 0.07, 14), 0x1c1c22, 0, 0, 0], [B(0.25, 0.012, 0.25), 0x1c1c22, 0, 0.04, 0, 0, PI / 4], [C(0.012, 0.012, 0.012, 8), 0xc9a24a, 0, 0.05, 0], [B(0.006, 0.003, 0.13), 0xc9a24a, 0.06, 0.049, 0.02, 0, 1.2], [C(0.008, 0.012, 0.07, 7), 0xc9a24a, 0.13, 0.012, 0.045]]);
// And the gown, over somebody's own clothes, for their own group.
export const robe = (color = 0x1c1c22, sat = false) => solid(sat ? [[C(0.2, 0.235, 0.5, 16).scale(1, 1, 0.8), color, 0, 0.68, 0], [C(0.13, 0.205, 0.14, 16).scale(1, 1, 0.8), color, 0, 0.97, 0], [B(0.46, 0.17, 0.5), color, 0, 0.55, 0.2], [B(0.46, 0.44, 0.05), color, 0, 0.4, 0.45, 0.12]] : [[C(0.2, 0.31, 0.98, 16).scale(1, 1, 0.75), color, 0, 0.78, 0], [C(0.13, 0.215, 0.16, 16).scale(1, 1, 0.8), color, 0, 1.33, 0]]);
export const trunk = () => solid([[B(0.62, 0.36, 0.42), 0x3f5a74, 0, 0.18, 0], [B(0.64, 0.04, 0.44), 0x2f4457, 0, 0.27, 0], [B(0.06, 0.07, 0.02), 0xc9a24a, 0, 0.26, 0.22], [B(0.46, 0.3, 0.34), 0xb98d5a, 0.02, 0.51, 0, 0, 0.12], [B(0.47, 0.03, 0.06), 0xd9c39a, 0.02, 0.662, 0, 0, 0.12], [C(0.004, 0.004, 0.3, 5), 0x3a6b3a, 0.1, 0.79, 0.02], [ball(0.07, 8, 6), 0x4f8a4a, 0.1, 0.92, 0.02], [ball(0.05, 8, 6), 0x5f9a54, 0.15, 0.85, 0.05]]);
export const books = (n = 3) => solid(Array.from({ length: n }, (_, i) => [[B(0.17, 0.052, 0.24), [0x6e2530, 0x22335f, 0x2f4a3f][i % 3], 0, 0.026 + i * 0.054, 0, 0, 0.09 * Math.sin(i * 2.6)], [B(0.163, 0.042, 0.232), 0xefe6cf, 0.006, 0.026 + i * 0.054, 0.002, 0, 0.09 * Math.sin(i * 2.6)]]).flat());
// Grilled cheese in a pan, then on a plate: k 0 pale to 1 the color it should be.
export function grilled() { const m = new THREE.MeshLambertMaterial({ color: 0xead3a0 }), a = new THREE.Mesh(B(0.115, 0.034, 0.11), m), g = new THREE.Group(); a.position.y = 0.017; a.castShadow = true; g.add(a, solid([[B(0.121, 0.007, 0.116), 0xf0a52e, 0, 0.017, 0]])); g.done = k => m.color.setHex(0xead3a0).lerp(new THREE.Color(0xa9662a), k); return g; }
export const pan = () => solid([[C(0.125, 0.105, 0.035, 20, 1), 0x26262a, 0, 0.0175, 0], [C(0.115, 0.105, 0.004, 20), 0x33343a, 0, 0.036, 0], [B(0.03, 0.014, 0.2), 0x26262a, 0, 0.03, 0.21]]);
export const plate = () => solid([[C(0.115, 0.075, 0.016, 22), 0xf4f1e6, 0, 0.008, 0]]);
export const spatula = () => solid([[B(0.075, 0.003, 0.09), 0xb9bcc0, 0, 0.0, 0], [B(0.012, 0.005, 0.22), 0x3a3230, 0, 0.012, 0.15, 0.1]]);
