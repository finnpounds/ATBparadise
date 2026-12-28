// The makers with a look of their own (Finn, 2026-12-28: "different design aesthetics throughout the different ones ... the older stuff's all more like silver" and
// drilled, and "brands ... where everything is like super cool and angular and distinctive, but also like a really nice accent piece on kind of like an old bike").
// A part with `house` is drawn by that maker's hand: partMesh.js draws what every such part has (the clamp, the bolt, the bearing) and asks here for the piece you
// know the maker by. One language a maker, the same on every part, so you can name it from across the room:
//   air      Mostly Air: polished plate with round holes in graded rows, big to small.
//   kite     Kitewright: flat facets with one broad chamfer, kite-shaped windows, one bright color down inside them.
//   swann    Swann & Spooner: old silver: swan necks, slim waists that swell at the end like a good spoon's, a fine beaded edge.
// Every shape here is made up. What a part does is in its own numbers (catalogue.js); this is only drawing.
import * as THREE from 'three';
import { turned, box, ball, rod, loft, put, discX, plateXY, isFine } from './partMesh.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), UP = v(0, 1, 0), TAU = Math.PI * 2;
const DARK = 0x1c1c1e, STEEL = 0x8d9096;
const V2 = p => new THREE.Vector2(...p);
const circle = (x, y, r, n = isFine() ? 18 : 9) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
const poly = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => [Math.cos(turn + i / n * TAU) * r, Math.sin(turn + i / n * TAU) * r]);
// A plate cut from bar: pts [u, w] in a plane ('yz': u is z and w is y; 'xy'; 'xz'), t thick about that plane, one broad flat chamfer b round every edge.
function cut(g, m, pts, t, b, plane, at = [0, 0, 0], holes = []) {
  const wound = (q, way) => { const p = q.map(V2); return THREE.ShapeUtils.isClockWise(p) === way ? p : p.reverse(); };      // a hole wound the wrong way comes out filled in
  const sh = new THREE.Shape(wound(pts, false));
  for (const h of holes) sh.holes.push(new THREE.Path(wound(h, true)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.0004, t - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 1 });
  geo.translate(0, 0, -Math.max(0.0004, t - 2 * b) / 2);
  if (plane === 'yz') geo.rotateY(-Math.PI / 2); else if (plane === 'xz') geo.rotateX(Math.PI / 2);
  return put(g, geo, m, at);
}
// A kite from a to b, w half wide, its widest place `at` of the way along.
const kite = (a, b, w, at = 0.36) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, mx = a[0] + dx * at, my = a[1] + dy * at; return [a, [mx + dy / l * w, my - dx / l * w], b, [mx - dy / l * w, my + dx / l * w]]; };
const inward = (pts, k) => { const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cy = pts.reduce((n, p) => n + p[1], 0) / pts.length; return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
// Flat-sided: every face shaded by itself.
const facets = geo => { const f = geo.index ? geo.toNonIndexed() : geo; f.computeVertexNormals(); return f; };
// Beads in a ring round the x axis (or y with 'y'), as round a teapot's foot.
const beads = (g, m, n, R, r, [x, y, z], axis = 'x') => { if (isFine()) { n = Math.round(n * 1.5); r *= 0.66; R -= r * 0.4; } else n = Math.round(n / 2); for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a) * R, s = Math.sin(a) * R; put(g, new THREE.SphereGeometry(r, 7, 5), m, axis === 'x' ? [x, y + c, z + s] : [x + c, y, z + s]); } };
// Round dark holes on a round thing's side, whose axis is x or y: [along, radius, how many, hole's radius, turn].
const pierced = (g, M, rows, axis = 'x', at = [0, 0, 0]) => { const m = M(DARK); for (const [d, R, n, r, turn = 0] of rows) for (let k = 0; k < n; k++) {
  const a = (k + turn) / n * TAU, out = axis === 'x' ? v(0, Math.cos(a), Math.sin(a)) : v(Math.cos(a), 0, Math.sin(a)), p = out.clone().multiplyScalar(R + 0.0002).add(axis === 'x' ? v(d, 0, 0) : v(0, d, 0)).add(v(...at));
  put(g, new THREE.CircleGeometry(r, 10), m, [p.x, p.y, p.z]).quaternion.setFromUnitVectors(v(0, 0, 1), out); } };
// A round post with flutes cut down it, from a to b.
export function fluted(g, m, r, a, b, n = 10, deep = 0.0011) {
  if (!isFine()) return rod(g, m, r, a, b, 12);
  const geo = new THREE.CylinderGeometry(r, r, a.distanceTo(b), n * 6, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z); if (q < 1e-5) continue; const k = 1 - deep / r * Math.max(0, Math.cos(Math.atan2(z, x) * n)) ** 0.6; p.setX(i, x * k); p.setZ(i, z * k); }
  geo.computeVertexNormals();
  const o = put(g, new THREE.BufferGeometry().copy(geo), m); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return o;
}
// Turns a group so its y runs along dir.
const along = (g, dir, at = v(0, 0, 0)) => { const o = new THREE.Group(); o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); o.position.copy(at); g.add(o); return o; };
const glow = part => part.accent ?? 0xe8562a;
// Something in the maker's bright color, down inside a window: the same shape, thinner than what it is cut in.
const inlay = (g, M, part, pts, t, plane, at) => cut(g, M(glow(part)), inward(pts, 1.04), t, t * 0.2, plane, at);

// What each maker draws. ring(r0, r1): the windows in a chainring's web, between those radii, as closed shapes. arm(g, …): a crank arm in its own frame, the axle at
// the origin, the pedal's eye at y = crank, its outer face to +x; face: how far out that is at the eye; boss: at the axle, where that is farther. The rest are the same words as in partMesh.js.
export const HOUSES = {
  air: {
    face: 0.0068,
    arm(g, { part, M, crank }) {
      const c = M(part.color), w = t => 0.0205 - 0.0085 * t, side = [], other = [], holes = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; side.push([w(t), t * crank]); other.push([-w(t), t * crank]); }
      const cap = (y, r, from) => Array.from({ length: 9 }, (_, k) => { const a = from + (k + 1) / 10 * Math.PI; return [Math.cos(a) * r, y + Math.sin(a) * r]; });
      for (let k = 0, y = 0.031; k < 9 && y < crank - 0.021; k++) { const r = w(y / crank) * 0.56; holes.push(circle(0, y + r * 0.2, r)); if (isFine()) for (const s of [-1, 1]) holes.push(circle(s * w(y / crank) * 0.62, y + r * 1.42, 0.0013, 8)); y += r * 2.45; }
      cut(g, c, [...side, ...cap(crank, w(1), 0), ...other.reverse(), ...cap(0, w(0), Math.PI)], 0.0125, 0.0016, 'yz', [0, 0, 0], holes);
    },
    canti({ g, c, s, boss, tip, eye }) {
      const out = [[boss.x - s * 0.008, -0.011], [boss.x + s * 0.017, -0.004], [tip.x + s * 0.009, tip.y - 0.004], [tip.x - s * 0.002, tip.y + 0.008], [eye.x - s * 0.007, eye.y + 0.012], [eye.x - s * 0.008, eye.y - 0.007]];
      const row = [[0.2, 0.0046], [0.36, 0.0052], [0.52, 0.0048], [0.67, 0.0042], [0.8, 0.0034]].map(([t, r]) => circle(boss.x + (tip.x - boss.x) * t + s * 0.004, tip.y * t, r, 14).reverse());
      plateXY(g, c, out, 0.004, 0.0055, [...row, circle(eye.x + s * 0.004, eye.y + 0.016, 0.0028, 12).reverse()]);
    },
    pedal(g, { M, part, w, l }) {
      const c = M(part.color), a = w / 2, b = l / 2, k = 0.014, holes = [];
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * w * 0.145, z = j * l * 0.135; if (j && Math.abs(x) < a - 0.007 && Math.abs(z) < b - 0.006 && Math.abs(x) + Math.abs(z) < a + b - k - 0.009) holes.push(circle(x, z, w * 0.05, 10)); }
      cut(g, c, [[-a, -b + k], [-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k]], 0.0085, 0.001, 'xz', [0, 0, 0], holes);
      discX(g, c, 0.0098, w * 0.94, 0, 0, 0, 16);
      pierced(g, M, [-0.3, -0.15, 0, 0.15, 0.3].map((x, i) => [x * w, 0.0098, 8, 0.0019, i % 2 / 2]));
    },
    hub(g, { M, part, c, flangeX, fr }) {
      turned(g, c, [[-flangeX, 0.0155], [-flangeX * 0.8, 0.0138], [flangeX * 0.8, 0.0138], [flangeX, 0.0155]], [0, 0, 0], 22);
      pierced(g, M, [-0.62, -0.31, 0, 0.31, 0.62].map((x, i) => [x * flangeX, 0.0139, 9, 0.0024, i % 2 / 2]));
      for (const x of [-flangeX, flangeX]) cut(g, c, circle(0, 0, fr, 32), 0.0032, 0.0006, 'yz', [x, 0, 0], Array.from({ length: 9 }, (_, k) => circle(Math.cos((k + 0.5) / 9 * TAU) * fr * 0.61, Math.sin((k + 0.5) / 9 * TAU) * fr * 0.61, fr * 0.135, 12)));
    },
    collar(g, { M, R, h }) { pierced(g, M, [[-h * 0.3, R, 14, 0.0018], [-h * 0.7, R, 14, 0.0018, 0.5]], 'y'); },
    handle(o, { m }) { cut(o, m, [...circle(0, 0.05, 0.0085, 12).slice(0, 7), [-0.0055, 0.006], ...circle(0, 0, 0.0055, 12).slice(6), [0.0055, 0.006]], 0.0032, 0.0006, 'yz', [0.0128, 0, 0], [circle(0, 0.05, 0.0044, 12), circle(0, 0.0372, 0.0032, 10), circle(0, 0.0272, 0.0025, 10), circle(0, 0.019, 0.0019, 8)]); },
    bell(g, { M, m }) {
      put(g, new THREE.SphereGeometry(0.026, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.72, 1), m, [0, 0.02, 0]);
      const d = M(DARK); for (const [a, n, r, turn] of [[0.36, 6, 0.0021, 0], [0.68, 11, 0.0024, 0.5], [1.0, 16, 0.0024, 0], [1.3, 19, 0.002, 0.5]]) for (let k = 0; k < n; k++) {
        const b = (k + turn) / n * TAU, o = v(Math.sin(a) * Math.cos(b), Math.cos(a) * 0.72, Math.sin(a) * Math.sin(b)), nn = v(o.x, o.y / 0.52, o.z).normalize();
        put(g, new THREE.CircleGeometry(r, 9), d, [o.x * 0.0262, 0.02 + o.y * 0.0262, o.z * 0.0262]).quaternion.setFromUnitVectors(v(0, 0, 1), nn); }
      ball(g, m, 0.0036, [0, 0.0395, 0], 8);
    },
    cups({ M, top, bottom, r }) { pierced(top, M, [[0.0105, r - 0.0006, 16, 0.0018]], 'y'); pierced(bottom, M, [[-0.0035, r + 0.0016, 18, 0.0012]], 'y'); },
    saddle(g, { M, onHide, wide }) {
      const d = M(0x101012); for (let j = 0; j < 11; j++) { const z = -0.095 + j * 0.02, n = Math.max(1, Math.floor(wide(z) * 1.3 / 0.0135)); for (let i = -n; i <= n; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * 0.0135; if (Math.abs(x) > wide(z) * 0.78) continue;
        const y = onHide(x, z), e = 0.002, nn = v(-(onHide(x + e, z) - onHide(x - e, z)) / (2 * e), 1, -(onHide(x, z + e) - onHide(x, z - e)) / (2 * e)).normalize();
        put(g, new THREE.CircleGeometry(0.0032, 9), d, [x + nn.x * 0.0004, y + 0.0005, z]).quaternion.setFromUnitVectors(v(0, 0, 1), nn); } }
    },
    post(g, { M, m, r, a, b }) { const o = along(g, b.clone().sub(a), a), L = a.distanceTo(b); rod(o, m, r, v(0, 0, 0), v(0, L, 0), 18); const n = Math.min(12, Math.floor(L / 0.017)); pierced(o, M, Array.from({ length: n }, (_, k) => [L - 0.012 - k * 0.017, r, 5, 0.0052 - k * 0.0002, k % 2 / 2]), 'y'); },
  },

  kite: {
    face: 0.0082,
    ring: (r0, r1) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU + 0.3, P = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r], m = r0 + (r1 - r0) * 0.62, w = Math.PI / 6 - 0.0042 / m; return [P(r0, 0), P(m, -w), P(r1, 0), P(m, w)]; })
      .concat(r1 - r0 > 0.03 ? Array.from({ length: 6 }, (_, k) => { const a = (k + 0.5) / 6 * TAU + 0.3, P = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r], q = r0 + (r1 - r0) * 0.8; return [P(q, 0), P(r1, -0.09), P(r1, 0.09)]; }) : []),
    arm(g, { part, M, crank: c }) {
      const k1 = kite([0, 0.033], [0, c * 0.5], 0.0066, 0.3), k2 = kite([0, c - 0.02], [0, c * 0.56], 0.0044, 0.3);
      cut(g, M(part.color), [[0, -0.024], [0.02, -0.006], [0.0152, 0.036], [0.0098, c * 0.53], [0.014, c - 0.012], [0.008, c + 0.0135], [-0.008, c + 0.0135], [-0.014, c - 0.012], [-0.0098, c * 0.53], [-0.0152, 0.036], [-0.02, -0.006]], 0.0164, 0.0042, 'yz');
      for (const k of [k1, k2]) cut(g, M(glow(part)), k, 0.017, 0.0004, 'yz');                     // let in flush, right through
    },
    neck({ g, M, part, c, at, top, neck, out, down }) {
      const P = (t, k) => { const q = at(top.clone().lerp(neck, t), down, k); return [q.z, q.y]; }, w = kite(P(0.3, 0), P(0.93, 0), 0.0078, 0.4);
      cut(g, c, [P(0.02, -0.0185), P(0.42, -0.0205), P(1, -0.0135), P(1.04, 0), P(1, 0.0135), P(0.42, 0.0205), P(0.02, 0.0185)], 0.033, 0.0062, 'yz');
      cut(g, M(glow(part)), w, 0.0336, 0.0004, 'yz');
    },
    blade(g, { M, part, c, at }) {
      const row = [[0, 0.0098], [0.14, 0.0115], [0.5, 0.0074], [0.84, 0.0092], [1, 0.0046]], L = [], R = [], P = (t, k) => { const p = at(t), q = at(t + 0.01), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); return [p.x - dz / l * k, p.z + dx / l * k]; };
      for (const [t, h] of row) { L.push(P(t, h)); R.push(P(t, -h)); }
      const k1 = kite(P(0.12, 0), P(0.5, 0), 0.0052, 0.36), k2 = kite(P(0.92, 0), P(0.6, 0), 0.0036, 0.36), drop = o => { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const t = Math.max(0, Math.min(1, (q.getX(i) - 0.006) / (at(1).x - 0.006))); q.setY(i, q.getY(i) + at(t).y); } o.geometry = facets(o.geometry); };
      drop(cut(g, c, [...L, ...R.reverse()], 0.0074, 0.0022, 'xz', [0, 0, 0], [k1, k2]));
      for (const k of [k1, k2]) drop(inlay(g, M, part, k, 0.003, 'xz'));
    },
    canti({ g, M, part, c, s, boss, tip, eye }) {
      const w = kite([boss.x + s * 0.006, 0.013], [tip.x + s * 0.001, tip.y - 0.008], 0.0082, 0.42);
      cut(g, c, [[boss.x - s * 0.002, -0.015], [boss.x + s * 0.015, -0.006], [boss.x + s * 0.0235, 0.034], [tip.x + s * 0.009, tip.y - 0.002], [tip.x - s * 0.001, tip.y + 0.011], [eye.x + s * 0.004, eye.y + 0.022], [eye.x - s * 0.0095, eye.y + 0.002], [boss.x - s * 0.012, -0.004]], 0.0115, 0.0032, 'xy', [0, 0, 0.004], [w]);
      inlay(g, M, part, w, 0.004, 'xy', [0, 0, 0.004]);
    },
    pedal(g, { M, part, w, l }) {
      const c = M(part.color), a = w / 2, b = l / 2, t = 0.0125, holes = [];
      for (const x of [-1, 1]) for (const z of [-1, 1]) holes.push(kite([x * a * 0.78, z * 0.0135], [x * a * 0.4, z * b * 0.86], a * 0.2, 0.4));
      for (const z of [-1, 1]) holes.push(kite([0, z * 0.0135], [0, z * b * 0.86], a * 0.2, 0.6));
      cut(g, c, [[-a, -b * 0.42], [-a * 0.62, -b], [a * 0.62, -b], [a, -b * 0.42], [a * 0.9, 0], [a, b * 0.42], [a * 0.62, b], [-a * 0.62, b], [-a, b * 0.42], [-a * 0.9, 0]], t, 0.0014, 'xz', [0, 0, 0], holes);
      cut(g, c, poly(6, 0.0105, Math.PI / 6), w * 0.9, 0.003, 'yz');
      for (const y of [-1, 1]) for (const x of [-0.72, -0.24, 0.24, 0.72]) for (const z of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0014, 0.0018, 0.0052, 6), M(glow(part)), [x * a * 0.8, y * (t / 2 + 0.0018), z * b * 0.93]);
    },
    hub(g, { M, part, c, flangeX, fr }) {
      cut(g, c, poly(6, 0.0168), flangeX * 1.9, 0.0052, 'yz');
      cut(g, M(glow(part)), poly(6, 0.0178), 0.0075, 0.0016, 'yz');
      for (const x of [-flangeX, flangeX]) { cut(g, c, Array.from({ length: 16 }, (_, k) => { const a = k / 16 * TAU, r = k % 2 ? fr * 0.93 : fr * 1.03; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.0042, 0.0012, 'yz', [x, 0, 0], Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) / 8 * TAU; return kite([Math.cos(a) * fr * 0.47, Math.sin(a) * fr * 0.47], [Math.cos(a) * fr * 0.74, Math.sin(a) * fr * 0.74], fr * 0.105, 0.5); })); }
    },
    collar(g, { M, part, m, R, h }) { cut(g, m, poly(8, R + 0.0052, Math.PI / 8), h, 0.0026, 'xz', [0, -h / 2, 0], [circle(0, 0, R - 0.0012, 20)]); cut(g, M(glow(part)), poly(8, R + 0.0056, Math.PI / 8), 0.0026, 0.0006, 'xz', [0, -h / 2, 0], [circle(0, 0, R, 20)]); },
    handle(o, { M, part, m }) { const k = kite([0, 0.012], [0, 0.056], 0.0042, 0.66); cut(o, m, [[0, -0.0085], [0.0062, 0], [0.0052, 0.012], [0.0098, 0.043], [0, 0.066], [-0.0098, 0.043], [-0.0052, 0.012], [-0.0062, 0]], 0.005, 0.0015, 'yz', [0.013, 0, 0], [k]); inlay(o, M, part, k, 0.002, 'yz', [0.013, 0, 0]); },
    bell(g, { M, part, m }) {
      put(g, facets(new THREE.CylinderGeometry(0.0125, 0.0245, 0.0135, 6, 1, true)), m, [0, 0.0335, 0]); put(g, facets(new THREE.CylinderGeometry(0.0245, 0.0215, 0.0065, 6)), m, [0, 0.0235, 0]);
      put(g, facets(new THREE.CylinderGeometry(0.0062, 0.0125, 0.0035, 6)), M(glow(part)), [0, 0.042, 0]);
      cut(g, m, [[0, -0.003], [0.003, 0], [0, 0.026], [-0.003, 0]], 0.003, 0.0008, 'xz', [0.017, 0.0195, 0.012]);
    },
    cups({ M, part, m, top, bottom, r }) { for (const [o, y, h] of [[top, 0.0035, 0.0088], [bottom, -0.0025, 0.0085]]) { cut(o, m, poly(8, r + 0.0055, Math.PI / 8), h, 0.0026, 'xz', [0, y, 0]); cut(o, M(glow(part)), poly(8, r + 0.0058, Math.PI / 8), 0.0018, 0.0004, 'xz', [0, y, 0]); } },
    post(g, { M, part, m, r, a, b }) { const o = along(g, b.clone().sub(a), a), L = a.distanceTo(b); put(o, facets(new THREE.CylinderGeometry(r * 1.03, r * 1.03, L, 8).rotateY(Math.PI / 8)), m, [0, L / 2, 0]); if (L > 0.03) for (const s of [-1, 1]) { const n = Math.max(1, Math.floor(L / 0.055)); for (let k = 0; k < n; k++) cut(o, M(glow(part)), kite([0, L - 0.008 - k * 0.055], [0, Math.max(0.004, L - 0.05 - k * 0.055)], 0.0052, 0.3), 0.0016, 0.0004, 'yz', [s * r * 0.96, 0, 0]); } },
  },

  swann: {
    face: 0.0052, boss: 0.0074,
    ring: (r0, r1) => Array.from({ length: 9 }, (_, k) => { const a = k / 9 * TAU + 0.2, m = r0 + (r1 - r0) * 0.68, w = Math.min(Math.PI / 9 * m - 0.0024, (r1 - m) * 0.98), n = 10, P = (r, q) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q];   // teardrops, round end out
      return [P(r0, 0), ...Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI * 0.62 + i / n * Math.PI * 1.24; return P(m + Math.cos(t) * w, Math.sin(t) * w); })]; }),
    arm(g, { part, M, crank: c }) {                                        // a spoon's handle: a waist, then the broad fiddle-shaped end
      const m = M(part.color);
      loft(g, m, [[0, 0.033, 0.0125], [0.018, 0.0285, 0.012], [0.036, 0.0165, 0.0105], [0.055, 0.0118, 0.0098], [c * 0.55, 0.0098, 0.0088], [c * 0.74, 0.0124, 0.0084], [c * 0.86, 0.02, 0.0086], [c * 0.93, 0.0262, 0.0096], [c + 0.004, 0.0262, 0.0098], [c + 0.0125, 0.0155, 0.008]].map(([y, w, t]) => [v(0, y, 0), w, t]), v(0, 0, 1), 2.1, 18, 0.5);
      beads(g, m, 18, 0.0148, 0.0015, [0.0062, 0, 0]);
      const line = s => new THREE.CatmullRomCurve3([[0.04, 0.0052], [0.06, 0.0036], [c * 0.55, 0.0029], [c * 0.76, 0.0042], [c * 0.9, 0.0094]].map(([y, z]) => v(0.0047, y, s * z)));   // the thread line down its face
      if (isFine()) for (const s of [-1, 1]) put(g, new THREE.TubeGeometry(line(s), 24, 0.0007, 5), m);
    },
    neck({ g, c, M, at, top, neck, out, axis, side }) {                     // up off the quill, over, and down to the bar, like a swan's
      const L = top.distanceTo(neck), q = new THREE.CatmullRomCurve3([at(top, axis, -0.016), at(top, axis, 0.006), at(top, axis, 0.021, out, L * 0.14), at(top, axis, 0.026, out, L * 0.42), at(top, axis, 0.013, out, L * 0.76), at(neck, out, 0.003)]), n = isFine() ? 18 : 7;
      loft(g, c, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = 0.0255 - 0.0085 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8; return [q.getPoint(t), w, w]; }), side, 2, 16, 0.2);
      const o = along(g, axis, at(top, axis, -0.019)); beads(o, c, 16, 0.0146, 0.0015, [0, 0, 0], 'y');
    },
    blade(g, { c, at }) { loft(g, c, [[0, 0.0155, 0.0062], [0.1, 0.0112, 0.0056], [0.35, 0.0082, 0.005], [0.6, 0.0072, 0.0046], [0.72, 0.0088, 0.0042], [0.8, 0.0145, 0.0044], [0.88, 0.0198, 0.005], [0.95, 0.0186, 0.005], [1, 0.0122, 0.0042]].map(([t, w, h]) => [at(t), w, h]), v(0, 0, 1), 2.1, 16, 0.5); },
    canti({ g, c, s, boss, tip, eye }) {                                    // a pair of sugar tongs
      const q = new THREE.CatmullRomCurve3([v(boss.x, -0.004, 0.004), v(boss.x + s * 0.006, 0.016, 0.004), v(eye.x + s * 0.012, 0.038, 0.004), v(tip.x - s * 0.004, tip.y - 0.024, 0.004), v(tip.x, tip.y, 0.004)]);
      loft(g, c, Array.from({ length: 11 }, (_, i) => { const t = i / 10, w = 0.0145 - 0.0062 * Math.sin(Math.PI * t) ** 0.7 - 0.002 * t; return [q.getPoint(t), w, 0.0088 - 0.002 * t]; }), v(1, 0, 0), 2.1, 14, 0.4);
      put(g, new THREE.TorusGeometry(0.0058, 0.0019, 7, 18, Math.PI * 1.6), c, [tip.x + s * 0.0062, tip.y + 0.0022, 0.004], [0, 0, s > 0 ? -Math.PI * 0.95 : Math.PI * 0.35]);     // its scroll
      rod(g, c, 0.0062, v(eye.x - s * 0.001, eye.y, 0.004), v(eye.x + s * 0.015, eye.y + 0.006, 0.004), 12, 0.004);
    },
    pedal(g, { M, part, w, l, s }) {                                        // a toast rack
      const c = M(part.color), a = w / 2, h = 0.0125, r = 0.0062;
      const hoop = z => { const p = []; for (const [cx, cy, from] of [[a - r, h - r, 0], [-a + r, h - r, 1], [-a + r, -h + r, 2], [a - r, -h + r, 3]]) for (let k = 0; k <= 3; k++) { const q = (from + k / 3) * Math.PI / 2; p.push(v(cx + Math.cos(q) * r, cy + Math.sin(q) * r, z)); } return new THREE.CatmullRomCurve3(p, true, 'catmullrom', 0.2); };
      for (const k of [-1, -0.62, -0.26, 0.26, 0.62, 1]) put(g, new THREE.TubeGeometry(hoop(k * (l / 2 - 0.003)), isFine() ? 44 : 16, Math.abs(k) === 1 ? 0.0027 : 0.0021, isFine() ? 8 : 5, true), c);
      for (const x of [-1, 1]) loft(g, c, [[v(x * a, 0, -l / 2 + 0.002), 0.004, 0.009], [v(x * a, 0, 0), 0.005, 0.015], [v(x * a, 0, l / 2 - 0.002), 0.004, 0.009]], v(1, 0, 0), 2.4, 12);
      turned(g, c, [[-a, 0.0082], [-a * 0.7, 0.0076], [-a * 0.2, 0.0105], [0, 0.0116], [a * 0.2, 0.0105], [a * 0.7, 0.0076], [a, 0.0082]], [0, 0, 0], 18);
      beads(g, c, 14, 0.0112, 0.0014, [0, 0, 0]);
    },
    hub(g, { c, flangeX: f, fr }) {
      turned(g, c, [[-f, 0.0165], [-f * 0.86, 0.0118], [-f * 0.7, 0.0112], [-f * 0.42, 0.0172], [-f * 0.12, 0.0202], [f * 0.12, 0.0202], [f * 0.42, 0.0172], [f * 0.7, 0.0112], [f * 0.86, 0.0118], [f, 0.0165]], [0, 0, 0], 26);
      beads(g, c, 22, 0.0203, 0.0013, [0, 0, 0]);
      for (const x of [-1, 1]) { turned(g, c, [[-0.0022, 0.012], [-0.0018, fr - 0.0008], [0, fr], [0.0018, fr - 0.0008], [0.0022, 0.012]], [x * f, 0, 0], 32); beads(g, c, 20, fr * 0.56, 0.0014, [x * (f + 0.0024), 0, 0]); }
    },
    collar(g, { m, R, h }) { for (const y of [-0.0012, -h + 0.0012]) beads(g, m, 24, R + 0.0006, 0.0014, [0, y, 0], 'y'); },
    handle(o, { m }) { loft(o, m, [[-0.006, 0.0125, 0.005], [0.004, 0.009, 0.0045], [0.02, 0.0052, 0.0038], [0.034, 0.0056, 0.0034], [0.042, 0.0112, 0.0034], [0.051, 0.0152, 0.0036], [0.06, 0.013, 0.0034], [0.065, 0.0075, 0.003]].map(([y, w, t]) => [v(0.012 + 0.003 * Math.sin(y * 48), y, 0), w, t]), v(0, 0, 1), 2.1, 14, 0.5); },
    bell(g, { m }) {                                                        // the lid of a teapot
      put(g, new THREE.LatheGeometry([[0.0268, 0], [0.0274, 0.0012], [0.0262, 0.0026], [0.0232, 0.0032], [0.0215, 0.006], [0.0165, 0.0122], [0.0095, 0.0162], [0.004, 0.0178], [0.0024, 0.0192], [0.0022, 0.0215], [0.0042, 0.0235], [0.0052, 0.0262], [0.0042, 0.0288], [0.002, 0.0302], [0, 0.0305]].map(V2), isFine() ? 30 : 14), m, [0, 0.02, 0]);
      beads(g, m, 26, 0.0246, 0.0011, [0, 0.0236, 0], 'y');
      loft(g, m, [[v(0.018, 0.017, 0.006), 0.005, 0.0025], [v(0.0155, 0.0165, 0.02), 0.0032, 0.002], [v(0.012, 0.0165, 0.031), 0.0075, 0.0024], [v(0.0105, 0.0165, 0.036), 0.004, 0.002]], v(1, 0, 0), 2, 10);
    },
    cups({ m, top, bottom, r }) { beads(top, m, 26, r + 0.0018, 0.0014, [0, 0.003, 0], 'y'); beads(top, m, 22, r - 0.0004, 0.0013, [0, 0.0126, 0], 'y'); beads(bottom, m, 26, r + 0.0018, 0.0014, [0, -0.0028, 0], 'y'); },
    saddle(g, { M, onHide, wide }) { const m = M(0xe2e5ea); for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const z = -0.112 + k * 0.0165, x = s * Math.max(0.006, wide(z) * 0.86); ball(g, m, 0.0021, [x, onHide(x, z) + 0.0006, z], 7); } },
    post(g, { m, r, a, b }) { fluted(g, m, r, a, b, 11); const o = along(g, b.clone().sub(a), b); beads(o, m, 16, r + 0.0004, 0.0013, [0, -0.0035, 0], 'y'); },
  },
};
export const houseOf = part => HOUSES[part?.house];
