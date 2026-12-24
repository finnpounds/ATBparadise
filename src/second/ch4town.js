// The two towns of chapter four of Second Best Day Ever (ch4.js). boxTown: his town the way a kid would draw it, flat colours and marker lines,
// a word where a sign should be, houses with no door, a sun with rays, and nobody. realTown: the second try, the same streets with doors on the houses, one low sun,
// and still no wind, no clouds and no grass (chapter five brings those). Both stand where Homespoke has the real thing (tools/build_homespoke.mjs), moved by
// OFF so that the middle of town is near 0,0; the ground is flat. It goes round, as the green square did. Also what gets mended: a lamp, a door, a bench.
import * as THREE from 'three';
import { SURFACES } from '../surfaces.js';
import { B, C, solid, dice, sign } from './props.js';
import { V, lerp, clamp, flatly } from './little.js';

export const OFF = [50, -40], EDGE = 210;                                  // Homespoke's x and z, plus this, is here
export const at = (x, z) => ({ x: x + OFF[0], z: z + OFF[1] });
export const LAMP = at(-133, 22), DOOR = at(-120.8, 63.5), BENCH = at(-112, 103), SQUARE = at(-148, 38), GATE = at(84, -33.4);
export const POND = { x: BENCH.x - 1, z: BENCH.z + 10.5, rx: 11, rz: 7.5 };
const ROADS = [
  [3.2, [118, -38, 94, -38, 70, -37, 47, -35, 23, -31, 0, -25, -24, -20, -47, -14, -70, -9, -94, -5, -118, -2]], [2.6, [-118, -4, -118, 26, -117, 50, -117, 74]],
  [3.0, [-215, 72, -204, 72, -156, 74, -108, 74, -60, 73, -12, 72, 36, 77, 83, 83, 118, 87]], [2.6, [-180, 73, -180, 49, -180, 25, -175, 3, -160, -15]], [2.6, [-177, 5, -154, -2, -130, -3, -112, -3]]];
// x, z, width, depth, wall height, which way its front looks (radians), colour, the word on it, and what the real one is.
const PI = Math.PI, HOUSES = [
  [84, -23.3, 11, 9, 5.4, PI, 0xf2ead2, 'MY HOUSE', 'cottage'], [101.5, -24.5, 8, 8, 3.4, PI, 0xc9453a, 'GARAGE', 'shed'],
  [-88, -19.7, 9, 9, 6.4, 0, 0xf4d35e, 'HOUSE', 'foursquare'], [-60, -24.6, 9, 8, 4.6, 0, 0x7fb7d6, 'HOUSE', 'cape'], [-32, -31.7, 11, 9, 7.6, 0, 0xd9593d, 'HOUSE', 'decker'], [-3, -38.4, 9, 8, 5.4, 0, 0xf0a93a, 'HOUSE', 'cape'],
  [25, -45.3, 8, 9, 4.8, 0, 0x9ccc6a, 'KID', 'cottage'], [53, -49.9, 9, 9, 6.4, 0, 0xf7f1e3, 'HOUSE', 'foursquare'], [82, -51.6, 9, 8, 4.6, 0, 0xc9453a, 'HOUSE', 'cape'], [111, -51.6, 9, 8, 5.4, 0, 0x8fa6c4, 'HOUSE', 'cape'],
  [-74, 5.5, 9, 8, 5.4, PI, 0xf2ead2, 'HOUSE', 'cape'], [-46, -0.1, 8, 9, 4.8, PI, 0xe08a3c, 'HOUSE', 'cottage'], [-18, -7.5, 9, 8, 7.6, PI, 0xf4d35e, 'HOUSE', 'decker'], [10, -13.8, 9, 9, 6.4, PI, 0x72b08c, 'HOUSE', 'foursquare'], [38, -19.5, 8, 9, 4.8, PI, 0xe8b7c0, 'HOUSE', 'cottage'],
  [-107, 54, 9, 9, 6, -PI / 2, 0x3f9a90, 'BIKES', 'shop'], [-107, 41, 9, 9, 5.6, -PI / 2, 0xe08a3c, 'COFFEE', 'shop'], [-107, 28, 9, 9, 5.6, -PI / 2, 0xa8623f, 'STORE', 'shop'], [-190, 86, 11, 10, 6.4, PI, 0xc9453a, 'BIKES', 'shop'],
  [-192, 38, 13, 13, 9, PI / 2, 0xf7f1e3, 'MAYOR', 'hall'], [-191.5, 56, 9, 9, 5.6, PI / 2, 0xf4d35e, 'BREAD', 'shop'], [-192, 18, 10, 11, 7, PI / 2, 0xb94a5e, 'MOVIES', 'shop'], [-212, 86, 10, 9, 6, PI, 0xbfe0d2, 'MEDICINE', 'shop'],
  [-96, 86.5, 14, 10, 7, PI, 0xd9593d, 'BOOKS', 'hall'], [-118, 90, 9, 8, 5, PI, 0xf2ead2, 'MAIL', 'shop'], [-44, 87, 9, 8, 5, PI, 0xf4d35e, 'LAST HOUSE', 'cape']]
  .map(([x, z, w, d, h, f, c, word, kind]) => ({ ...at(x, z), w, d, h, f, c, word, kind }));
export const WORDS = { 'COFFEE': 'Second Cup', 'STORE': 'Corner Store', 'BREAD': 'Bread & Butter', 'MOVIES': 'The Rialto', 'MEDICINE': 'Pharmacy', 'BOOKS': 'Library', 'MAIL': 'Post Office', 'MAYOR': 'Town Hall' };
const MARK = 0x2a2d3a;

// ---- The ground: the same for both. Which road a place is on, and what stops you. ----
const away = (x, z) => { let best = 1e9; for (const [half, p] of ROADS) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] + OFF[0], az = p[i + 1] + OFF[1], dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = Math.min(best, Math.hypot(x - ax - dx * k, z - az - dz * k) - half); } return best; };
export function ground(more = []) {                                       // more: [x, z, radius], things to walk round
  return { HALF: 400, ROLLABLE: 0.28, SURFACES, height: () => 0, surfaceAt: (x, z) => away(x, z) < 0 ? 'dirt' : 'grass', stuff: more,
    blocked(x, z, up = 0) {
      if (up > 2) return null;
      for (const h of HOUSES) { const dx = x - h.x, dz = z - h.z, turned = Math.abs(Math.sin(h.f)) > 0.5, hw = (turned ? h.d : h.w) / 2 + 0.4, hd = (turned ? h.w : h.d) / 2 + 0.4, px = hw - Math.abs(dx), pz = hd - Math.abs(dz); if (px > 0 && pz > 0) return px < pz ? [Math.sign(dx) || 1, 0, px] : [0, Math.sign(dz) || 1, pz]; }
      const ex = (x - POND.x) / POND.rx, ez = (z - POND.z) / POND.rz, e = Math.hypot(ex, ez); if (e < 1) { const n = Math.hypot(ex / POND.rx, ez / POND.rz) || 1; return [ex / POND.rx / n, ez / POND.rz / n, (1 - e) * POND.rz]; }
      for (const [tx, tz, r] of more) { const dx = x - tx, dz = z - tz, d = Math.hypot(dx, dz), R = r + 0.3; if (d < R) return d > 1e-3 ? [dx / d, dz / d, R - d] : [1, 0, R]; }
      return null;
    } };
}
// A ribbon along a road, y up, as triangles.
function ribbon(half, p, y) {
  const g = new THREE.BufferGeometry(), v = [], n = p.length / 2, P = i => [p[i * 2] + OFF[0], p[i * 2 + 1] + OFF[1]], side = i => { const a = P(Math.max(0, i - 1)), b = P(Math.min(n - 1, i + 1)), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
  for (let i = 0; i + 1 < n; i++) { const [a, b, s, t] = [P(i), P(i + 1), side(i), side(i + 1)], q = [[a[0] + s[0] * half, a[1] + s[1] * half], [a[0] - s[0] * half, a[1] - s[1] * half], [b[0] + t[0] * half, b[1] + t[1] * half], [b[0] - t[0] * half, b[1] - t[1] * half]]; for (const k of [0, 1, 2, 1, 3, 2]) v.push(q[k][0], y, q[k][1]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); return g;
}
const along = (every, f) => { for (const [half, p] of ROADS) { let left = every / 2; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], d = Math.hypot(dx, dz); for (; left < d; left += every) f(p[i] + OFF[0] + dx * left / d, p[i + 1] + OFF[1] + dz * left / d, Math.atan2(dx, dz), half); left -= d; } } };
// Local to a house (x across its front, z out of it) as a place in town.
const from = (h, x, z) => [h.x + Math.cos(h.f) * x + Math.sin(h.f) * z, h.z - Math.sin(h.f) * x + Math.cos(h.f) * z];
const disc = (r, n = 24) => new THREE.CircleGeometry(r, n).rotateX(-PI / 2);
const roof = (w, d, h) => new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);

// ---------------------------------------------------------------- as a kid would draw it
export function boxTown(scene, camera) {
  const r = dice(41), out = [], root = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), words = []; scene.add(root);
  // A line of marker from a to b, not quite straight and a little past the end.
  const line = (a, b, w = 0.09) => { const j = () => (r() - 0.5) * 0.1, p = V(a[0] + j(), a[1] + j() * 0.5, a[2] + j()), q = V(b[0] + j(), b[1] + j(), b[2] + j()), d = q.clone().sub(p), L = d.length() + 0.12, g = B(w, w, L); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize())); out.push([g, MARK, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2]); };
  out.push([new THREE.PlaneGeometry(620, 620).rotateX(-PI / 2), 0x5cc45f, 0, 0, 0]);
  for (const [half, p] of ROADS) out.push([ribbon(half, p, 0.012), 0xb9a182]);
  along(5, (x, z, a) => out.push([B(0.2, 0.01, 1.9), 0xf7f1e3, x, 0.02, z, 0, a + (r() - 0.5) * 0.14, 0]));
  for (const h of HOUSES) {
    const p = (x, y, z) => { const [a, b] = from(h, x, z); return [a, y, b]; }, w = h.w / 2, d = h.d / 2, put = (g, c, x, y, z) => { const [a, , b] = p(x, y, z); out.push([g, c, a, y, b, 0, h.f, 0]); };
    put(B(h.w, h.h, h.d), h.c, 0, h.h / 2, 0);
    const flat = h.kind === 'shop' || h.kind === 'decker' || h.kind === 'shed', R = h.kind === 'hall' ? 3.6 : 2.8, tone = [0xb5483a, 0x3a5f9a, 0x7a4a9a, 0x3f7a4a][Math.floor(r() * 4)];
    if (!flat) { put(roof(h.w + 1, h.d + 0.6, R), tone, 0, h.h, 0); const z = d + 0.32; for (const s of [-1, 1]) { line(p(s * (w + 0.5), h.h, z), p(0, h.h + R, z)); } line(p(-w - 0.5, h.h, z), p(w + 0.5, h.h, z)); line(p(0, h.h + R, z), p(0, h.h + R, -z)); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) line(p(a * w, 0, b * d), p(a * w, h.h, b * d));
    for (const b of [-1, 1]) { line(p(-w, h.h, b * d), p(w, h.h, b * d)); line(p(b * w, h.h, -d), p(b * w, h.h, d)); line(p(-w, 0.05, b * d), p(w, 0.05, b * d)); }
    // Windows of four panes, front and sides, some more level than others. No door: he hadn't got to doors.
    const pane = (x, y, z, turn, s = 1.35) => { const g = (a, b, c) => { const q = B(a, b, c); return turn ? q.rotateY(PI / 2) : q; }; put(g(s + 0.2, s + 0.2, 0.05), MARK, x, y, z); put(g(s, s, 0.07), 0xbfe6ff, x, y, z); put(g(0.09, s, 0.09), MARK, x, y, z); put(g(s, 0.09, 0.09), MARK, x, y, z); };
    const rows = h.h > 6 ? [1.9, h.h - 1.6] : [h.h > 5.2 ? 2.1 : 1.8];
    for (const y of rows) { for (const s of [-1, 1]) pane(s * w * 0.55 + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.22, d + 0.02, false); for (const s of [-1, 1]) pane(s * (w + 0.02), y + (r() - 0.5) * 0.2, (r() - 0.5) * 1.5, true); }
    // The word.
    const big = Math.min(h.w * 0.86, 1.05 * h.word.length * 0.8), s = sign(h.word, big, 1.05, { fg: '#2a2d3a', bg: '#' + new THREE.Color(h.c).getHexString(), font: '700 {}px "Marker Felt", "Comic Sans MS", "Segoe Print", cursive' }); s.position.set(...p(0, flat ? h.h - 0.8 : h.h + R * 0.27, d + (flat ? 0.05 : 0.34))); if (!flat) { s.scale.set(Math.min(1, h.w * 0.52 / big), Math.min(1, h.w * 0.52 / big), 1); s.material.color.set(0xffffff); const c = '#' + new THREE.Color(tone).getHexString(); s.removeFromParent(); const s2 = sign(h.word, big, 1.05, { fg: '#fff7e0', bg: c, font: '700 {}px "Marker Felt", "Comic Sans MS", "Segoe Print", cursive' }); s2.position.copy(s.position); s2.scale.copy(s.scale); s2.rotation.set(0, h.f, (r() - 0.5) * 0.06); root.add(s2); words.push(s2); } else { s.rotation.set(0, h.f, (r() - 0.5) * 0.06); root.add(s); words.push(s); }
    // A chimney, and smoke going round and round, which stays where it was drawn.
    if (!flat) { put(B(0.8, 1.7, 0.8), 0xb5603f, w * 0.5, h.h + R * 0.72, 0); let q = null; for (let i = 0; i < 26; i++) { const a = i * 0.62, k = 0.2 + i * 0.034, c = p(w * 0.5 + 0.3 + k * Math.cos(a) + i * 0.045, h.h + R * 0.72 + 1.6 + k * Math.sin(a) + i * 0.09, 0); if (q) line(q, c, 0.08); q = c; } }
  }
  // Lollipop trees and flowers as tall as he is.
  const trees = [], flowers = [], free = (x, z, d) => away(x, z) > d && !HOUSES.some(h => Math.hypot(h.x - x, h.z - z) < 7.5 + d) && Math.hypot((x - POND.x) / (POND.rx + 2.5), (z - POND.z) / (POND.rz + 2.5)) > 1 && [LAMP, DOOR, BENCH].every(q => Math.hypot(q.x - x, q.z - z) > 4 + d) && Math.hypot(SQUARE.x - x, SQUARE.z - z) > 13;
  for (let n = 0; trees.length < 70 && n < 3000; n++) { const x = (r() - 0.5) * 350, z = (r() - 0.5) * 290; if (free(x, z, 2) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 7)) trees.push([x, z, 0.5]); }
  for (let n = 0; flowers.length < 130 && n < 4000; n++) { const x = (r() - 0.5) * 350, z = (r() - 0.5) * 290; if (free(x, z, 0.8) && away(x, z) < 14 && Math.hypot(x - LAMP.x - 7, z - LAMP.z + 10) > 6 && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 3)) flowers.push([x, z]); }
  const ball = new THREE.IcosahedronGeometry(1, 2), shell = [];
  for (const [x, z] of trees) { const s = 1.5 + r() * 0.7, y = 2.1 + s; out.push([B(0.42, 2.4, 0.42), 0x9a5a30, x, 1.2, z], [ball.clone().scale(s, s, s), [0x2f9a48, 0x38a852, 0x278a3e][Math.floor(r() * 3)], x, y, z]); shell.push([ball.clone().scale(s + 0.1, s + 0.1, s + 0.1), MARK, x, y, z]); for (let i = 0; i < 4; i++) { const a = r() * 6.3, e = r() * 1.2 - 0.3; out.push([new THREE.IcosahedronGeometry(0.17, 1), 0xe0473a, x + (s + 0.02) * Math.cos(a) * Math.cos(e), y + (s + 0.02) * Math.sin(e), z + (s + 0.02) * Math.sin(a) * Math.cos(e)]); } }
  for (const [x, z] of flowers) { const s = 0.8 + r() * 0.9, c = [0xff6fa3, 0xffffff, 0xff9f2e, 0xb57bff, 0xff5a4a][Math.floor(r() * 5)], a = Math.atan2(-x, -z) + r(); out.push([B(0.07, s, 0.07), 0x2f8a3e, x, s / 2, z], [new THREE.IcosahedronGeometry(0.13, 1).scale(1, 1, 0.6), 0xffd91a, x + Math.sin(a) * 0.05, s, z + Math.cos(a) * 0.05, 0, a, 0]); for (let i = 0; i < 6; i++) out.push([new THREE.CircleGeometry(0.15, 9).translate(0.23, 0, 0).rotateZ(i * PI / 3), c, x, s, z, 0, a, 0], [new THREE.CircleGeometry(0.15, 9).translate(0.23, 0, 0).rotateZ(i * PI / 3), c, x, s, z, 0, a + PI, 0]); }
  // The pond, its two waves, and the duck.
  out.push([disc(1, 28).scale(POND.rx + 0.18, 1, POND.rz + 0.18), MARK, POND.x, 0.014, POND.z], [disc(1, 28).scale(POND.rx, 1, POND.rz), 0x4aa8f0, POND.x, 0.022, POND.z]);
  for (const [x, z] of [[-5, -2], [3, 2.6], [5.5, -2.2], [-2.5, 3.6], [0, -4.4]]) for (let i = 0; i < 5; i++) out.push([B(0.44, 0.01, 0.1), 0xe9f7ff, POND.x + x + i * 0.4, 0.034, POND.z + z, 0, i % 2 ? 0.55 : -0.55, 0]);
  const flat = flatly(out, mat), rim = flatly(shell, new THREE.MeshBasicMaterial({ color: MARK, side: THREE.BackSide })); root.add(flat, rim);
  const duck = flatly([[ball.clone().scale(0.42, 0.3, 0.6), 0xffd91a, 0, 0.2, 0], [ball.clone().scale(0.23, 0.23, 0.23), 0xffd91a, 0, 0.62, 0.42], [new THREE.ConeGeometry(0.09, 0.25, 6).rotateX(PI / 2), 0xff8f1f, 0, 0.58, 0.72], [new THREE.IcosahedronGeometry(0.035, 1), MARK, 0.12, 0.68, 0.58], [new THREE.IcosahedronGeometry(0.035, 1), MARK, -0.12, 0.68, 0.58], [new THREE.ConeGeometry(0.14, 0.35, 5).rotateX(-2.2), 0xffd91a, 0, 0.36, -0.6]], mat); root.add(duck);
  // Up there: a sun with rays, two birds that never go anywhere, and what a kid puts in the sky at night.
  const sky = new THREE.Group(), own = (c, o) => new THREE.MeshBasicMaterial({ color: c, fog: false, side: THREE.DoubleSide, ...o }), sun = new THREE.Group(), rays = new THREE.Group(); scene.add(sky); sky.add(sun);
  sun.add(new THREE.Mesh(new THREE.CircleGeometry(19.4, 40).translate(0, 0, -0.6), own(0xd9860a)), new THREE.Mesh(new THREE.CircleGeometry(18, 40), own(0xffd91a)), rays);
  for (let i = 0; i < 12; i++) { const s = new THREE.Shape([[-3.1, 23], [3.1, 23], [0.4 * (i % 3 - 1), i % 2 ? 36 : 32]].map(q => new THREE.Vector2(...q))), m = new THREE.Mesh(new THREE.ShapeGeometry(s), own(0xffb01a)); m.rotation.z = i * PI / 6; rays.add(m); }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.75, 6, 18, 2.1).rotateZ(PI + 0.52), own(0xb5640a)); smile.position.z = 0.4; sun.add(smile); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(1.5, 12), own(0xb5640a)); e.position.set(s * 5.6, 4.6, 0.4); sun.add(e); }
  for (const [az, el] of [[-1.05, 0.5], [-0.86, 0.56], [2.2, 0.52]]) { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.TorusGeometry(6, 0.55, 5, 9, 1.9).rotateZ(0.6).translate(s * 5.4, 0, 0), own(MARK))); g.position.set(Math.sin(az) * Math.cos(el) * 290, Math.sin(el) * 290, Math.cos(az) * Math.cos(el) * 290); g.lookAt(0, 0, 0); sky.add(g); g.name = 'bird'; }
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin(i * PI / 5) * (i % 2 ? 0.42 : 1), Math.cos(i * PI / 5) * (i % 2 ? 0.42 : 1)))), stars = new THREE.InstancedMesh(new THREE.ShapeGeometry(star), own(0xfff2a8), 90), o = new THREE.Object3D(), S = Array.from({ length: 90 }, (_, i) => ({ az: i * 2.4 + r(), el: 0.12 + 1.1 * r(), s: 2.6 + 3.4 * r(), turn: r() * 6, up: 0.5 + 0.45 * i / 90 }));
  stars.frustumCulled = false; sky.add(stars);
  const moon = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 25 }, (_, i) => { const a = 0.5 * PI + i / 24 * PI; return new THREE.Vector2(Math.cos(a) * 13, Math.sin(a) * 13); }).concat(Array.from({ length: 25 }, (_, i) => { const a = 1.5 * PI - i / 24 * PI; return new THREE.Vector2(Math.cos(a) * 6.5, Math.sin(a) * 13); })))), own(0xfff7d6)); moon.position.set(120, 150, 200); moon.lookAt(0, 0, 0); moon.visible = false; sky.add(moon);
  // Noon to evening, 0 to 1: the sky, and one tint over everything drawn.
  const tones = list => { const c = list.map(q => new THREE.Color(q)), o1 = new THREE.Color(); return k => { const n = clamp(k) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(n)); return o1.lerpColors(c[i], c[i + 1], n - i); }; };
  const skyAt = tones([0x8ec5ff, 0xa9cbee, 0xffc27a, 0xf0846a, 0x7a5a94, 0x2f3a6b]), over = tones([0xffffff, 0xfff6e2, 0xffdba6, 0xe8a68e, 0x9c86ae, 0x6b76ad]);
  const T = { root, sky, sun, stars, moon, mat, duck, words, k: 0, el: 0.92, az: -PI / 2, t: 0, trees,
    // The sun, by how high (radians) and which way round.
    place(el, az = T.az) { T.el = el; T.az = az; sun.position.set(Math.sin(az) * Math.cos(el) * 300, Math.sin(el) * 300, Math.cos(az) * Math.cos(el) * 300); sun.lookAt(0, 0, 0); },
    evening(k, L) {
      T.k = k; const s = skyAt(k), m = over(k); scene.background.copy(s); scene.fog.color.copy(s); mat.color.copy(m); for (const w of words) w.material.color.copy(m); for (const e of T.also ?? []) e.color.copy(m);
      L.amb.color.copy(m); L.amb.intensity = lerp(2.1, 1.5, k); L.sun.color.copy(m); L.sun.intensity = lerp(1.5, 0.5, k);
      S.forEach((q, i) => { const g = clamp((k - q.up) * 14); o.position.set(Math.sin(q.az) * Math.cos(q.el) * 320, Math.sin(q.el) * 320, Math.cos(q.az) * Math.cos(q.el) * 320); o.lookAt(0, 0, 0); o.rotateZ(q.turn); o.scale.setScalar(Math.max(1e-4, q.s * g * (1.6 - 0.6 * g))); o.updateMatrix(); stars.setMatrixAt(i, o.matrix); }); stars.instanceMatrix.needsUpdate = true; moon.visible = k > 0.9;
    },
    step(dt) { T.t += dt; sky.position.set(camera.position.x, 0, camera.position.z); rays.rotation.z = 0.12 * Math.floor(T.t * 1.6 % 2); duck.position.set(POND.x + 4.5 * Math.sin(T.t * 0.11), 0, POND.z + 2.6 * Math.sin(T.t * 0.17 + 1)); duck.rotation.y = Math.atan2(Math.cos(T.t * 0.11) * 0.495, Math.cos(T.t * 0.17 + 1) * 0.44); } };
  T.place(0.92); return T;
}

// ---------------------------------------------------------------- what is mended. style 'drawn' (flat, marker lines) or 'real'.
// The lamp: 2.9 m; it hangs over from its foot. lean(k) 1 broken to 0 upright; bulb(k) how far it's in; on(b).
export function streetLamp(mat = null) {
  const make = l => mat ? flatly(l, mat) : solid(l), iron = mat ? 0x3d4a5e : 0x2f3a3c, g = new THREE.Group(), post = new THREE.Group(); g.add(make([[C(0.24, 0.3, 0.22, 10), iron, 0, 0.11, 0]]), post);
  post.add(make([[C(0.06, 0.085, 2.3, 10), iron, 0, 1.3, 0], [C(0.13, 0.1, 0.1, 10), iron, 0, 2.42, 0], [C(0.11, 0.11, 0.05, 10), iron, 0, 0.62, 0], ...[0, 1, 2, 3].map(i => [B(0.025, 0.46, 0.025), iron, 0.17 * Math.cos(i * PI / 2 + PI / 4), 2.68, 0.17 * Math.sin(i * PI / 2 + PI / 4)]), [new THREE.ConeGeometry(0.31, 0.24, 4).rotateY(PI / 4), iron, 0, 3.02, 0], [new THREE.IcosahedronGeometry(0.05, 1), iron, 0, 3.17, 0]]));
  const lit = new THREE.MeshBasicMaterial({ color: 0xe9edf0 }), bulb = new THREE.Group(); bulb.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 2).translate(0, 0.13, 0), lit), make([[C(0.036, 0.03, 0.075, 8), 0x9a9da2, 0, 0.035, 0], [C(0.039, 0.039, 0.01, 8), 0x7a7d82, 0, 0.05, 0], [C(0.039, 0.039, 0.01, 8), 0x7a7d82, 0, 0.026, 0]])); post.add(bulb);
  const rays = new THREE.Group(), ray = new THREE.MeshBasicMaterial({ color: 0xffd91a, fog: false }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(B(0.05, 0.3, 0.05).translate(0, 0.55, 0), ray); m.rotation.z = i * PI / 4; rays.add(m); } rays.position.y = 2.7; rays.visible = false; g.add(rays);
  const pool = new THREE.Mesh(disc(4.6, 40), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0, depthWrite: false })); pool.position.y = 0.03; pool.renderOrder = 1; g.add(pool);
  const glow = new THREE.PointLight(0xffc860, 0, 9, 1.2); glow.position.set(0, 2.5, 0); g.add(glow);
  return { root: g, post, bulb, rays, pool, glow, lean(k) { post.rotation.z = 0.98 * k; }, seat(k) { bulb.position.set(0, 2.44 + 0.075 * (1 - k), 0); }, on(b) { lit.color.setHex(b ? 0xfff0a0 : 0xe9edf0); rays.visible = b && !!mat; }, dark(k) { pool.material.opacity = 0.42 * k; glow.intensity = 11 * k; } };
}
// The door, standing in its frame by itself, its front to -z, hinged at -x. leaf hangs from `hinge`; open(k) swings it away.
export function loneDoor(mat = null, color = 0xe0473a) {
  const make = l => mat ? flatly(l, mat) : solid(l), white = mat ? 0xfff7e6 : 0xf4eedf, line = mat ? MARK : 0x3a3028, g = new THREE.Group(), hinge = new THREE.Group(), leaf = new THREE.Group();
  g.add(make([[B(0.14, 2.24, 0.16), white, -0.53, 1.12, 0], [B(0.14, 2.24, 0.16), white, 0.53, 1.12, 0], [B(1.34, 0.16, 0.18), white, 0, 2.27, 0], [B(1.1, 0.05, 0.5), 0xb9a98c, 0, 0.025, -0.05], ...[0.45, 1.65].map(y => [C(0.017, 0.017, 0.09, 8), 0xd9a83a, -0.455, y, -0.05]), ...(mat ? [[B(1.42, 0.05, 0.2), line, 0, 2.37, 0], [B(0.03, 2.24, 0.18), line, -0.615, 1.12, 0], [B(0.03, 2.24, 0.18), line, 0.615, 1.12, 0]] : [])]));
  const c2 = new THREE.Color(color).multiplyScalar(0.85).getHex(); leaf.add(make([[B(0.9, 2.1, 0.05), color, 0.455, 1.06, 0], ...[0.55, 1.5].flatMap(y => [0.25, 0.66].map(x => [B(0.3, 0.72, 0.062), c2, x, y, 0])), [new THREE.IcosahedronGeometry(0.045, 1), 0xf0c22a, 0.83, 1.0, -0.06], [new THREE.IcosahedronGeometry(0.045, 1), 0xf0c22a, 0.83, 1.0, 0.06], ...[0.45, 1.65].map(y => [C(0.026, 0.026, 0.08, 8), 0xd9a83a, 0, y + 0.03, -0.05])]));
  hinge.position.set(-0.455, 0, 0); hinge.add(leaf); g.add(hinge); return { root: g, hinge, leaf, open(k) { hinge.rotation.y = -1.75 * k; } };
}
// The bench, 1.7 m, you sit facing +z. Its seat is three boards; the front one is off. board(k) 0 on the ground beside it to 1 in place, nail(i, k) how far in each of its four nails is.
export function woodBench(mat = null) {
  const make = l => mat ? flatly(l, mat) : solid(l), wood = mat ? 0xc98a4a : 0xa9743f, iron = mat ? 0x3d4a5e : 0x2f3a3c, g = new THREE.Group(), boards = [];
  g.add(make([...[-0.68, 0.68].flatMap(x => [[B(0.07, 0.42, 0.06), iron, x, 0.21, 0.2], [B(0.07, 0.42, 0.06), iron, x, 0.21, -0.18], [B(0.07, 0.05, 0.48), iron, x, 0.42, 0.01], [B(0.07, 0.52, 0.05), iron, x, 0.68, -0.25, -0.16, 0, 0]]), ...[0.62, 0.8].map((y, i) => [B(1.7, 0.13, 0.035), wood, 0, y, -0.21 - i * 0.03, -0.16, 0, 0])]));
  for (let i = 0; i < 3; i++) { const b = make([[B(1.7, 0.035, 0.145), i % 2 ? wood : new THREE.Color(wood).multiplyScalar(1.07).getHex(), 0, 0, 0], ...(mat ? [[B(1.72, 0.045, 0.02), MARK, 0, 0, 0.073]] : [])]); b.position.set(0, 0.462, -0.14 + i * 0.155); g.add(b); boards.push(b); }
  const nails = [0, 1, 2, 3].map(i => { const n = make([[C(0.006, 0.006, 0.07, 6), 0xc7cacd, 0, -0.035, 0], [C(0.017, 0.017, 0.006, 8), 0xc7cacd, 0, 0.002, 0]]); n.position.set(i < 2 ? -0.68 : 0.68, 0.53, 0.17 + (i % 2 ? 0.035 : -0.035)); n.visible = false; g.add(n); return n; });
  const loose = boards[2]; return { root: g, nails, loose, board(k) { loose.position.set(lerp(0.35, 0, k), lerp(0.03, 0.462, k) + 0.35 * Math.sin(PI * k), lerp(0.85, 0.17, k)); loose.rotation.y = lerp(0.5, 0, k); }, nail(i, k) { nails[i].visible = true; nails[i].position.y = 0.53 - 0.05 * k; } };
}
export const hammer = mat => { const l = [[C(0.014, 0.017, 0.32, 8), 0xc98a4a, 0, 0.02, 0], [B(0.035, 0.04, 0.1), 0x4a4d54, 0, 0.19, 0.015], [C(0.022, 0.022, 0.03, 10).rotateX(PI / 2), 0x5a5d64, 0, 0.19, 0.075]]; return mat ? flatly(l, mat) : solid(l); };

// ---------------------------------------------------------------- the second try
const paints = { 0xf4d35e: 0xe4c98a, 0x7fb7d6: 0x8fa9b0, 0xd9593d: 0xa8533e, 0xf0a93a: 0xd2a55c, 0x9ccc6a: 0x9aa886, 0xc9453a: 0x9c4a3f, 0x8fa6c4: 0x7f8f9a, 0xe08a3c: 0xc08a54, 0x72b08c: 0x7d9a8c, 0xe8b7c0: 0xd8c0b8, 0x3f9a90: 0x3f6f6a, 0xa8623f: 0x8c5a4a, 0xb94a5e: 0x8a4a4a, 0xbfe0d2: 0xb5cdbf };
export function realTown(scene) {
  const r = dice(77), out = [], root = new THREE.Group(), glass = [], tone = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex(), trim = 0xf4eedf, slate = 0x565a60; scene.add(root);
  out.push([new THREE.PlaneGeometry(620, 620).rotateX(-PI / 2), 0x9aa870, 0, 0, 0]);
  for (const [half, p] of ROADS) out.push([ribbon(half + 1.7, p, 0.012), 0xc9c0ae], [ribbon(half + 0.12, p, 0.02), 0xb3aa9a], [ribbon(half, p, 0.028), 0x6f6a66]);
  along(6, (x, z, a) => out.push([B(0.1, 0.006, 1.7), 0xe3c35a, x, 0.032, z, 0, a, 0]));
  // The square: brick, a ring of paler ones round the middle.
  { const s = SQUARE; out.push([B(25, 0.05, 30), 0xa3897a, s.x + 2, 0.012, s.z - 1], [new THREE.RingGeometry(3.4, 3.9, 40).rotateX(-PI / 2), 0xd8cdb8, s.x, 0.042, s.z], [new THREE.RingGeometry(6.3, 6.6, 48).rotateX(-PI / 2), 0xb8a08e, s.x, 0.042, s.z]); }
  for (const h of HOUSES) {
    const c = paints[h.c] ?? h.c, w = h.w / 2, d = h.d / 2, put = (g, col, x, y, z, rx = 0, ry = 0) => { const [a, b] = from(h, x, z); out.push([rx || ry ? g.rotateX(rx).rotateY(ry) : g, col, a, y, b, 0, h.f, 0]); };
    put(B(h.w, h.h, h.d), c, 0, h.h / 2, 0); put(B(h.w + 0.14, 0.4, h.d + 0.14), 0x8f897e, 0, 0.2, 0);
    const shop = h.kind === 'shop', flat = shop || h.kind === 'decker' || h.kind === 'shed', H = h.kind === 'hall' ? 3 : 2.6;
    if (!shop && h.kind !== 'hall') for (let y = 0.6; y < h.h; y += 0.42) { put(B(h.w + 0.03, 0.05, h.d + 0.03), tone(c, 0.93), 0, y, 0); }   // clapboards
    for (const a of [-1, 1]) for (const b of [-1, 1]) put(B(0.2, h.h, 0.2), trim, a * w, h.h / 2, b * d);
    if (flat) { put(B(h.w + 0.7, 0.22, h.d + 0.7), trim, 0, h.h, 0); put(B(h.w + 0.4, 0.2, h.d + 0.4), tone(c, 0.8), 0, h.h - 0.22, 0); }
    else { put(roof(h.w + 0.9, h.d + 0.8, H), slate, 0, h.h + 0.02, 0); put(roof(h.w - 0.1, h.d + 0.04, H * 0.88), c, 0, h.h, 0); for (const s of [-1, 1]) for (const z of [d + 0.42, -d - 0.42]) { const L = Math.hypot(w + 0.45, H), g = B(L, 0.16, 0.06).rotateZ(-s * Math.atan2(H, w + 0.45)); put(g, trim, s * (w + 0.45) / 2, h.h + H / 2, z); } put(B(0.7, 1.5, 0.7), 0x9c5a44, w * 0.45, h.h + H * 0.75, -d * 0.3); put(B(0.82, 0.14, 0.82), 0xb8a898, w * 0.45, h.h + H * 0.75 + 0.75, -d * 0.3); }
    const win = (x, y, z, turn, s = 1, t = 1.35) => { const g = (a, b, q) => { const k = B(a, b, q); return turn ? k.rotateY(PI / 2) : k; }; put(g(s + 0.24, t + 0.24, 0.07), trim, x, y, z); const [a, b] = from(h, x, z); glass.push([g(s, t, 0.09), 0x54707e, a, y, b, 0, h.f, 0]); put(g(s, 0.05, 0.11), trim, x, y, z); put(g(0.04, t, 0.11), trim, x, y, z); if (!shop && !turn && h.kind !== 'hall') for (const q of [-1, 1]) put(B(0.3, t + 0.1, 0.06), tone(c, 0.55), x + q * (s / 2 + 0.3), y, z); };
    const floors = h.h > 6.9 ? [1.6, 4.1, 6.2].filter(y => y < h.h - 0.9) : h.h > 5.9 ? [1.6, 4.5] : h.h > 5.1 ? [1.6, 4.2] : [1.6];
    floors.forEach((y, i) => { if (!(shop && !i)) for (const s of h.w > 10 ? [-0.68, -0.32, 0.32, 0.68] : [-0.6, 0.6]) win(s * w, y, d + 0.02, false); for (const s of [-1, 1]) for (const z of [-0.45, 0.45]) win(s * (w + 0.02), y, z * d, true); });
    if (shop) { // a front of glass, a door in it, an awning, the name
      const [a, b] = from(h, -0.75, d + 0.03); glass.push([B(h.w * 0.6, 1.75, 0.08), 0x54707e, a, 1.45, b, 0, h.f, 0]); put(B(h.w * 0.6 + 0.3, 2.05, 0.05), trim, -0.75, 1.45, d + 0.02); put(B(h.w * 0.6 + 0.3, 0.5, 0.1), tone(c, 0.6), -0.75, 0.3, d + 0.04);
      for (let i = 0; i < 8; i++) put(B(h.w / 8, 0.05, 1.3), i % 2 ? trim : tone(c, 0.75), (i - 3.5) * h.w / 8, 2.86, d + 0.6, 0.3);
      put(B(h.w * 0.8, 0.8, 0.1), tone(c, 0.5), 0, 3.6, d + 0.06); const s = sign(WORDS[h.word] ?? (h.x < -120 ? 'Spoke Street Cycles' : 'Bike Co-op'), h.w * 0.76, 0.7, { fg: '#f7ecd0', bg: '#' + new THREE.Color(tone(c, 0.5)).getHexString(), font: '600 {}px Georgia, serif', lit: false }); const [p, q] = from(h, 0, d + 0.12); s.position.set(p, 3.6, q); s.rotation.y = h.f; s.receiveShadow = true; root.add(s);
    }
    const dx = shop ? w * 0.68 : 0, z = d + 0.05; put(B(1.26, 2.3, 0.08), trim, dx, 1.35, z); put(B(0.96, 2.06, 0.1), [0x3f6b5c, 0x8f3a30, 0x2f4f6f, 0xc9922e][Math.floor(r() * 4)], dx, 1.24, z + 0.01); put(B(0.6, 0.6, 0.12), 0x54707e, dx, 1.75, z + 0.01); put(new THREE.IcosahedronGeometry(0.04, 1), 0xd9b24a, dx + 0.36, 1.2, z + 0.1);
    if (!shop && h.kind !== 'shed') { // a porch, a path, flowers in a bed under the windows
      const pw = h.kind === 'hall' ? h.w * 0.6 : h.w * 0.56, ph = 2.75; put(B(pw, 0.24, 1.9), 0x9a9184, 0, 0.12, d + 0.95); put(B(pw + 0.3, 0.14, 2.1), slate, 0, ph, d + 1); put(B(pw + 0.1, 0.2, 2), trim, 0, ph - 0.16, d + 0.98); for (const s of [-1, 1]) { put(B(0.15, ph - 0.3, 0.15), trim, s * (pw / 2 - 0.1), ph / 2, d + 1.8); put(B(pw / 2 - 0.75, 0.07, 0.07), trim, s * (pw / 4 + 0.32), 1.05, d + 1.8); for (let i = 0; i < 5; i++) put(B(0.05, 0.75, 0.05), trim, s * (0.8 + i * (pw / 2 - 0.95) / 5), 0.66, d + 1.8); } put(B(1.3, 0.12, 0.5), 0x9a9184, 0, 0.06, d + 2.1); put(B(1.2, 0.03, 3), 0xc9c0ae, 0, 0.02, d + 3.7);
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (pw / 2 + 0.35 + (i >> 1) * 0.25); if (Math.abs(x) > w) continue; put(new THREE.IcosahedronGeometry(0.17 + 0.09 * r(), 0), 0x5b7a42, x, 0.18, d + 0.4 + 0.2 * r()); put(new THREE.IcosahedronGeometry(0.07, 0), [0xe8789a, 0xf0d060, 0xf4eedf, 0xc9583f][Math.floor(r() * 4)], x + 0.1 * r(), 0.4, d + 0.45 + 0.2 * r()); }
    }
    if (h.kind === 'hall') { put(B(3, 3.4, 3), trim, 0, h.h + H + 0.7, 0); put(new THREE.ConeGeometry(2.4, 2.6, 4).rotateY(PI / 4), 0x4f7a6c, 0, h.h + H + 3.6, 0); put(C(0.95, 0.95, 0.08, 24).rotateX(PI / 2), 0xfffaf0, 0, h.h + H + 1.2, 1.54); put(B(0.07, 0.7, 0.04), 0x26272a, 0, h.h + H + 1.5, 1.6); put(B(0.5, 0.07, 0.04), 0x26272a, 0.2, h.h + H + 1.2, 1.6); }
  }
  // Trees with a crown each: they hold quite still.
  const trees = [], free = (x, z, d) => away(x, z) > d && !HOUSES.some(h => Math.hypot(h.x - x, h.z - z) < 7.5 + d) && Math.hypot((x - POND.x) / (POND.rx + 2.5), (z - POND.z) / (POND.rz + 2.5)) > 1 && [LAMP, DOOR, BENCH].every(q => Math.hypot(q.x - x, q.z - z) > 5 + d) && Math.hypot(SQUARE.x - x, SQUARE.z - z) > 17;
  for (let n = 0; trees.length < 80 && n < 3000; n++) { const x = (r() - 0.5) * 350, z = (r() - 0.5) * 290; if (free(x, z, 2.4) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 8)) trees.push([x, z, 0.4]); }
  for (const [x, z] of trees) { const h = 5 + r() * 2.5, g = [0x5f8a45, 0x6f9a4c, 0x537d40][Math.floor(r() * 3)]; out.push([C(0.14, 0.24, h * 0.62, 7), 0x6b5140, x, h * 0.31, z]); for (let i = 0; i < 6; i++) { const a = i * 2.4, q = i ? 0.95 : 0; out.push([new THREE.IcosahedronGeometry(1.15 + 0.5 * r(), 1).scale(1, 0.82, 1), tone(g, 0.88 + 0.24 * r()), x + q * Math.cos(a), h * 0.7 + 0.42 * i * 0.6, z + q * Math.sin(a)]); } }
  // The pond, with a stone rim and reeds.
  out.push([disc(1, 36).scale(POND.rx + 0.4, 1, POND.rz + 0.4), 0x8a8f70, POND.x, 0.014, POND.z], [disc(1, 36).scale(POND.rx, 1, POND.rz), 0x5d8ba0, POND.x, 0.03, POND.z]);
  for (let i = 0; i < 46; i++) { const a = 0.35 + r() * 3.4, k = 0.93 + 0.08 * r(); out.push([B(0.03, 0.8 + 0.5 * r(), 0.03), i % 3 ? 0x76904a : 0x8a7a44, POND.x + Math.cos(a) * POND.rx * k, 0.5, POND.z + Math.sin(a) * POND.rz * k, 0.1 * r(), 0, 0.14 * (r() - 0.5)]); }
  // In the square: planters, a table, crates; a hedge and bikes by the shops.
  root.add(solid(out)); const panes = solid(glass, false); root.add(panes);
  return { root, trees };
}
