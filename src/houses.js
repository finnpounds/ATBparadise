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
import { SETS } from './setlooks.js';
import { years } from './yearlooks.js';
import { small } from './smalllooks.js';
import { redone } from './redone.js';
import { old, HOUSE_OF } from './oldlooks.js';
import { more } from './morelooks.js';
import { discs } from './rotorlooks.js';
import { hands } from './handslooks.js';
import { springs } from './springlooks.js';
import { props } from './proplooks.js';
import { lines } from './linelooks.js';
import { cells } from './celllooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), UP = v(0, 1, 0), TAU = Math.PI * 2;
const DARK = 0x1c1c1e, STEEL = 0x8d9096;
const V2 = p => new THREE.Vector2(...p);
export const circle = (x, y, r, n = isFine() ? 18 : 9) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
export const poly = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => [Math.cos(turn + i / n * TAU) * r, Math.sin(turn + i / n * TAU) * r]);
// A plate cut from bar: pts [u, w] in a plane ('yz': u is z and w is y; 'xy'; 'xz'), t thick about that plane, one broad flat chamfer b round every edge.
export function cut(g, m, pts, t, b, plane, at = [0, 0, 0], holes = [], seg = 1) {
  const wound = (q, way) => { const p = q.map(V2); return THREE.ShapeUtils.isClockWise(p) === way ? p : p.reverse(); };      // a hole wound the wrong way comes out filled in
  const sh = new THREE.Shape(wound(pts, false));
  for (const h of holes) sh.holes.push(new THREE.Path(wound(h, true)));
  if (!isFine()) b = 0;                                          // a bike that isn't yours: the same outline, square edged, a third of the triangles (docs/speed.md)
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.0004, t - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: isFine() ? seg : 1, curveSegments: 1 });
  geo.translate(0, 0, -Math.max(0.0004, t - 2 * b) / 2);
  if (plane === 'yz') geo.rotateY(-Math.PI / 2); else if (plane === 'xz') geo.rotateX(Math.PI / 2);
  return put(g, geo, m, at);
}
// A kite from a to b, w half wide, its widest place `at` of the way along.
const kite = (a, b, w, at = 0.36) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, mx = a[0] + dx * at, my = a[1] + dy * at; return [a, [mx + dy / l * w, my - dx / l * w], b, [mx - dy / l * w, my + dx / l * w]]; };
const inward = (pts, k) => { const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cy = pts.reduce((n, p) => n + p[1], 0) / pts.length; return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
// A crank arm's outline from half its width at places down it, [y, half], with the ends rounded off (round: 1) or cornered (0).
export const outline = (rows, round = 1, n = isFine() ? 9 : 4) => {
  const [y0, w0] = rows[0], [y1, w1] = rows.at(-1), end = (y, r, from) => round ? Array.from({ length: n - 1 }, (_, k) => { const a = from + (k + 1) / n * Math.PI; return [Math.cos(a) * r, y + Math.sin(a) * r]; }) : [[Math.cos(from + 0.9) * r * 0.86, y + Math.sin(from + 0.9) * r * 1.02], [Math.cos(from + Math.PI - 0.9) * r * 0.86, y + Math.sin(from + Math.PI - 0.9) * r * 1.02]];
  return [...rows.map(([y, w]) => [w, y]), ...end(y1, w1, 0), ...rows.map(([y, w]) => [-w, y]).reverse(), ...end(y0, w0, Math.PI)];
};
export const smooth = (rows, n = isFine() ? 14 : 6) => { const q = new THREE.CatmullRomCurve3(rows.map(([y, w]) => v(w, y, 0)), false, 'catmullrom', 0.3); return Array.from({ length: n + 1 }, (_, i) => { const p = q.getPoint(i / n); return [p.y, p.x]; }); };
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
export const along = (g, dir, at = v(0, 0, 0)) => { const o = new THREE.Group(); o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); o.position.copy(at); g.add(o); return o; };
const glow = part => part.accent ?? 0xe8562a;
// Something in the maker's bright color, down inside a window: the same shape, thinner than what it is cut in.
const inlay = (g, M, part, pts, t, plane, at) => cut(g, M(glow(part)), inward(pts, 1.04), t, t * 0.2, plane, at);

// What each maker draws. ring(r0, r1): the windows in a chainring's web, between those radii, as closed shapes. star(g, …): the arms from the crank's boss out to the chainring, for a crank whose ring stays on it: x is the ring's outer face, r the ring's inner edge, from the arm's inner face. arm(g, …): a crank arm in its own frame, the axle at
// the origin, the pedal's eye at y = crank, its outer face to +x; face: how far out that is at the eye; boss: at the axle, where that is farther. The rest are the same words as in partMesh.js.
// The rotors' looks. Two of them are of sets that have a look already (the later Rainshadows): only the disc is added there, or their cranks and cages would go back to plain ones.
const rotors = () => { const had = years(), all = discs(); for (const k in all) if (had[k]) all[k] = { ...had[k], disc: all[k].disc }; return all; };
export const HOUSES = {
  air: {
    face: 0.0063,
    arm(g, { part, M, crank }) {                                            // two long flutes side by side, no holes (Finn): the holes are the rings'
      const c = M(part.color), rows = smooth([[0, 0.0192], [0.018, 0.0172], [0.05, 0.0138], [crank * 0.6, 0.0116], [crank * 0.86, 0.0116], [crank, 0.0126]]);
      const flutes = [-1, 1].map(e => { const f = [[0.034, 0.0052, 0.0004], [0.04, 0.0052, 0.0016], [crank * 0.6, 0.0044, 0.0015], [crank - 0.034, 0.0042, 0.0014], [crank - 0.028, 0.0042, 0.0004]]; return [...f.map(([y, x, w]) => [e * x + w, y]), ...f.map(([y, x, w]) => [e * x - w, y]).reverse()]; });
      cut(g, c, outline(rows), 0.0125, 0.0022, 'yz', [0, 0, 0], flutes, 3);
      for (const f of flutes) cut(g, c, f, 0.0072, 0.0002, 'yz');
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
      const d = M(DARK); for (const [a, n, r, turn] of [[0.52, 8, 0.0017, 0], [0.8, 14, 0.0021, 0.5], [1.08, 20, 0.0024, 0]]) for (let k = 0; k < n; k++) {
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
    face: 0.0078,
    star(g, { part, M, x, r, from }) {                                       // four arms cut from plate, a kite through each
      const c = M(part.color), pts = [], holes = [], P = (a, q, d) => [Math.cos(a) * q - Math.sin(a) * d, Math.sin(a) * q + Math.cos(a) * d];
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.3; pts.push(P(a, 0.0205, -0.0145), P(a, r * 0.62, -0.0088), P(a, r - 0.003, -0.0102), P(a, r + 0.0062, -0.0052), P(a, r + 0.0062, 0.0052), P(a, r - 0.003, 0.0102), P(a, r * 0.62, 0.0088), P(a, 0.0205, 0.0145)); holes.push(kite(P(a, 0.0265, 0), P(a, r - 0.0095, 0), 0.0044, 0.42)); }
      cut(g, c, pts, 0.0062, 0.0014, 'yz', [x - 0.0034, 0, 0], holes);
      const L = Math.abs(from - x) + 0.002; put(g, facets(new THREE.CylinderGeometry(0.0225, 0.0165, L, 8).rotateY(Math.PI / 8)), c, [(from + x) / 2, 0, 0], [0, 0, -Math.PI / 2]);
      for (let k = 0; k < 4; k++) { const [z, y] = P(k / 4 * TAU + 0.3, r + 0.0005, 0); discX(g, M(glow(part)), 0.0046, 0.0022, x - 0.0076, y, z, 12); discX(g, M(DARK), 0.002, 0.001, x - 0.0088, y, z, 6); }
    },
    arm(g, { part, M, crank: c }) {                                        // bar stock, one long pocket milled down it, the color at the bottom
      const k = [[0, 0.031], [0.0066, 0.047], [0.0036, c - 0.03], [0, c - 0.022], [-0.0036, c - 0.03], [-0.0066, 0.047]];
      cut(g, M(part.color), outline([[-0.002, 0.0192], [0.016, 0.0186], [0.047, 0.0142], [c - 0.026, 0.0104], [c - 0.008, 0.0126], [c + 0.002, 0.0126]], 0), 0.0156, 0.0026, 'yz', [0, 0, 0], [k]);
      cut(g, M(glow(part)), inward(k, 1.03), 0.0086, 0.0004, 'yz');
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
    pedal(g, { M, part, w, l }) {                                           // a thin frame round a six-sided spar, braced like a truss
      const c = M(part.color), a = w / 2, b = l / 2, k = 0.019, R = 0.0068, zi = 0.0128, zo = b - R, holes = [], X = z => a - R - Math.max(0, z - (b - k)) * 0.92;
      for (const s of [-1, 1]) {
        holes.push([[-a * 0.1, s * zi], [a * 0.1, s * zi], [a * 0.36, s * zo], [-a * 0.36, s * zo]]);
        for (const e of [-1, 1]) holes.push([[e * a * 0.27, s * zi], [e * (a - R), s * zi], [e * X(b - k), s * (b - k)], [e * X(zo), s * zo], [e * a * 0.52, s * zo]]);
      }
      cut(g, c, [[-a, -b + k], [-a + k * 0.86, -b], [a - k * 0.86, -b], [a, -b + k], [a, b - k], [a - k * 0.86, b], [-a + k * 0.86, b], [-a, b - k]], 0.0092, 0.0014, 'xz', [0, 0, 0], holes);
      for (const [x0, x1, r0, r1] of [[-a, -a * 0.42, 0.0076, 0.0104], [-a * 0.42, a * 0.42, 0.0104, 0.0104], [a * 0.42, a, 0.0104, 0.0076]]) put(g, facets(new THREE.CylinderGeometry(r1, r0, x1 - x0, 6)), c, [(x0 + x1) / 2, 0, 0], [0, 0, -Math.PI / 2]);
      for (const y of [-1, 1]) cut(g, M(glow(part)), kite([-a * 0.34, 0], [a * 0.34, 0], 0.0028, 0.5), 0.0008, 0.0002, 'xz', [0, y * 0.0091, 0]);
      const pin = (x, z) => { for (const y of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0013, 0.0013, 0.0036, 6), M(STEEL), [x, y * 0.0062, z]); };
      for (const z of [-1, 1]) { for (const x of [-0.56, -0.19, 0.19, 0.56]) pin(x * a, z * (b - R * 0.5)); for (const x of [-1, 1]) pin(x * (a - R * 0.5), z * b * 0.42); }
    },
    hub(g, { M, part, c, flangeX, fr }) {
      cut(g, c, poly(6, 0.0168), flangeX * 1.9, 0.0052, 'yz');
      cut(g, M(glow(part)), poly(6, 0.0178), 0.0075, 0.0016, 'yz');
      for (const x of [-flangeX, flangeX]) { cut(g, c, Array.from({ length: 16 }, (_, k) => { const a = k / 16 * TAU, r = k % 2 ? fr * 0.93 : fr * 1.03; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.0042, 0.0012, 'yz', [x, 0, 0], Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) / 8 * TAU; return kite([Math.cos(a) * fr * 0.47, Math.sin(a) * fr * 0.47], [Math.cos(a) * fr * 0.74, Math.sin(a) * fr * 0.74], fr * 0.105, 0.5); })); }
    },
    collar(g, { M, part, m, R, h }) { cut(g, m, poly(8, R + 0.0052, Math.PI / 8), h, 0.0026, 'xz', [0, -h / 2, 0], [circle(0, 0, R - 0.0012, 20)]); cut(g, M(glow(part)), poly(8, R + 0.0056, Math.PI / 8), 0.0026, 0.0006, 'xz', [0, -h / 2, 0], [circle(0, 0, R, 20)]); },
    handle(o, { M, part, m }) { const k = kite([0, 0.012], [0, 0.056], 0.0042, 0.66); cut(o, m, [[0, -0.0085], [0.0062, 0], [0.0052, 0.012], [0.0098, 0.043], [0, 0.066], [-0.0098, 0.043], [-0.0052, 0.012], [-0.0062, 0]], 0.005, 0.0015, 'yz', [0.013, 0, 0], [k]); inlay(o, M, part, k, 0.002, 'yz', [0.013, 0, 0]); },
    bell(g, { M, part, m }) {                                               // low, eight flats turned on it, the color in a thin line under the nut
      put(g, facets(new THREE.LatheGeometry([[0.0262, 0], [0.0262, 0.0046], [0.0222, 0.0098], [0.0128, 0.0136], [0, 0.0142]].map(V2), 8)), m, [0, 0.0205, 0]);
      put(g, new THREE.CylinderGeometry(0.0066, 0.0066, 0.0014, 16), M(glow(part)), [0, 0.0352, 0]); put(g, facets(new THREE.CylinderGeometry(0.0034, 0.0044, 0.003, 6)), M(STEEL), [0, 0.0372, 0]);
    },
    cups({ M, part, m, top, bottom, r }) { for (const [o, y, h] of [[top, 0.0035, 0.0088], [bottom, -0.0025, 0.0085]]) { cut(o, m, poly(8, r + 0.0055, Math.PI / 8), h, 0.0026, 'xz', [0, y, 0]); cut(o, M(glow(part)), poly(8, r + 0.0058, Math.PI / 8), 0.0018, 0.0004, 'xz', [0, y, 0]); } },
    post(g, { M, part, m, r, a, b }) { const o = along(g, b.clone().sub(a), a), L = a.distanceTo(b); put(o, facets(new THREE.CylinderGeometry(r * 1.03, r * 1.03, L, 8).rotateY(Math.PI / 8)), m, [0, L / 2, 0]); if (L > 0.03) for (const s of [-1, 1]) { const n = Math.max(1, Math.floor(L / 0.055)); for (let k = 0; k < n; k++) cut(o, M(glow(part)), kite([0, L - 0.008 - k * 0.055], [0, Math.max(0.004, L - 0.05 - k * 0.055)], 0.0052, 0.3), 0.0016, 0.0004, 'yz', [s * r * 0.96, 0, 0]); } },
  },

  swann: {
    face: 0.0067, boss: 0.0074,
    star(g, { part, M, x, r, from, arms }) {                                 // five slim arms, dished, each swelling where it is riveted to the ring
      const m = M(part.color);
      turned(g, m, [[from, 0.0162], [from + (x - from) * 0.3, 0.0168], [from + (x - from) * 0.72, 0.0212], [x - 0.0042, 0.0238], [x + 0.0006, 0.0225]], [0, 0, 0], isFine() ? 26 : 12);
      for (let k = 0; k < arms; k++) {
        const a = k / arms * TAU + 0.3, c = Math.cos(a), q = Math.sin(a), at = (d, o) => v(x - 0.0036 + o, c * d, q * d);
        loft(g, m, [[at(0.014, -0.0048), 0.0215, 0.0085], [at(0.025, -0.0036), 0.0145, 0.0074], [at(r * 0.62, -0.0018), 0.0098, 0.0062], [at(r * 0.84, -0.0004), 0.0106, 0.0056], [at(r - 0.001, 0), 0.0146, 0.0052], [at(r + 0.0052, 0), 0.0112, 0.005]], v(0, -q, c), 2.1, 14, 0.3);
        turned(g, M(STEEL), [[-0.0014, 0], [-0.0008, 0.0024], [0.0006, 0.0034]], [x - 0.0062, c * (r + 0.0006), q * (r + 0.0006)], 12);
      }
    },
    arm(g, { part, M, crank: c }) {                                        // forged: a round boss, a waist, a round eye, and a long flute down the face
      const m = M(part.color), rows = smooth([[0, 0.0182], [0.016, 0.0166], [0.042, 0.0124], [c * 0.52, 0.0102], [c * 0.8, 0.0104], [c - 0.012, 0.0122], [c, 0.0128]]);
      const flute = [...smooth([[0.034, 0.0006], [0.045, 0.0032], [c * 0.5, 0.0028], [c * 0.78, 0.0026], [c - 0.025, 0.0006]], 12)], ring = [...flute.map(([y, w]) => [w, y]), ...flute.map(([y, w]) => [-w, y]).reverse()];
      cut(g, m, outline(rows), 0.0134, 0.003, 'yz', [0, 0, 0], [ring], 4);
      cut(g, m, inward(ring, 1.02), 0.0074, 0.0004, 'yz');
      turned(g, m, [[0.0058, 0.0158], [0.0072, 0.0152], [0.0074, 0.0136], [0.0062, 0.0128]], [0, 0, 0], isFine() ? 28 : 14);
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
    pedal(g, { M, part, w, l }) {                                           // a bear trap: a dark sprung cage right round it, long and short teeth in turn, on a silver body with four arms
      const c = M(part.color), dark = M(0x7d8289), a = w / 2, b = l / 2, r = 0.013, e = a - r, zp = b - 0.0013, n = 9, dip = x => 0.0082 + 0.0026 * (x / e) ** 2;
      const edge = y => [[-e - 0.0009, y * dip(e)], ...Array.from({ length: n }, (_, i) => { const t = 2 * e / n, x = -e + i * t, tall = i % 2 ? 0.0026 : 0.0056; return [[x + t * 0.16, y * dip(x)], [x + t * 0.42, y * (dip(x + t / 2) + tall)], [x + t * 0.58, y * (dip(x + t / 2) + tall)], [x + t * 0.84, y * dip(x + t)]]; }).flat(), [e + 0.0009, y * dip(e)]];
      const slot = x => [[x - 0.0052, 0], [x - 0.0036, 0.0028], [x + 0.0036, 0.0028], [x + 0.0052, 0], [x + 0.0036, -0.0028], [x - 0.0036, -0.0028]];
      for (const z of [-1, 1]) cut(g, dark, [...edge(-1), ...edge(1).reverse()], 0.0026, 0.0004, 'xy', [0, 0, z * zp], [-0.36, 0, 0.36].map(k => slot(k * e)));
      const m = isFine() ? 6 : 3, H = dip(e);
      for (const x of [-1, 1]) {                                            // the cage's ends, bent round the corners out of the same strip and drawn in toward the axle
        const q = [], pos = [], at = [];
        for (let k = 0; k <= m; k++) { const t = k / m * Math.PI / 2; q.push([e + Math.sin(t) * r, zp - r + Math.cos(t) * r, H - 0.0026 * k / m, Math.sin(t), Math.cos(t)]); }
        const all = [...q, ...q.map(([X, Z, y, u, d]) => [X, -Z, y, u, -d]).reverse()];
        for (const [X, Z, y, u, d] of all) at.push([[1, y], [1, -y], [-1, -y], [-1, y]].map(([o, Y]) => [x * (X + u * o * 0.0013), Y, Z + d * o * 0.0013]));
        for (let k = 1; k < at.length; k++) for (let f = 0; f < 4; f++) { const A = at[k - 1][f], B = at[k - 1][(f + 1) % 4], C = at[k][(f + 1) % 4], D = at[k][f]; pos.push(...(x > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]).flat()); }
        const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); put(g, o, dark);
        for (const z of [-1, 1]) {
          loft(g, c, [[v(x * a * 0.34, 0, z * 0.006), 0.0125, 0.0105], [v(x * a * 0.52, 0, z * b * 0.5), 0.009, 0.0085], [v(x * e * 0.86, 0, z * (zp - 0.0016)), 0.0105, 0.0088]], v(1, 0, 0), 3, 12);
          put(g, new THREE.CylinderGeometry(0.0031, 0.0031, 0.0016, 12), c, [x * e * 0.86, 0, z * (b + 0.0006)], [Math.PI / 2, 0, 0]);      // the bolt that holds the cage
        }
      }
      turned(g, c, [[-a, 0.0086], [-a * 0.8, 0.0088], [-a * 0.5, 0.0104], [0, 0.0116], [a * 0.5, 0.0104], [a * 0.8, 0.0088], [a, 0.0086]], [0, 0, 0], isFine() ? 24 : 12);
    },
    hub(g, { c, flangeX: f, fr }) {
      turned(g, c, [[-f, 0.0165], [-f * 0.86, 0.0118], [-f * 0.7, 0.0112], [-f * 0.42, 0.0172], [-f * 0.12, 0.0202], [f * 0.12, 0.0202], [f * 0.42, 0.0172], [f * 0.7, 0.0112], [f * 0.86, 0.0118], [f, 0.0165]], [0, 0, 0], 26);
      beads(g, c, 22, 0.0203, 0.0013, [0, 0, 0]);
      for (const x of [-1, 1]) { turned(g, c, [[-0.0022, 0.012], [-0.0018, fr - 0.0008], [0, fr], [0.0018, fr - 0.0008], [0.0022, 0.012]], [x * f, 0, 0], 32); beads(g, c, 20, fr * 0.56, 0.0014, [x * (f + 0.0024), 0, 0]); }
    },
    collar(g, { m, R, h }) { for (const y of [-0.0012, -h + 0.0012]) beads(g, m, 24, R + 0.0006, 0.0014, [0, y, 0], 'y'); },
    handle(o, { m }) { loft(o, m, [[-0.006, 0.0125, 0.005], [0.004, 0.009, 0.0045], [0.02, 0.0052, 0.0038], [0.034, 0.0056, 0.0034], [0.042, 0.0112, 0.0034], [0.051, 0.0152, 0.0036], [0.06, 0.013, 0.0034], [0.065, 0.0075, 0.003]].map(([y, w, t]) => [v(0.012 + 0.003 * Math.sin(y * 48), y, 0), w, t]), v(0, 0, 1), 2.1, 14, 0.5); },
    bell(g, { m }) {                                                        // the lid of a teapot: a low dome, a stepped edge, a button
      const n = isFine() ? 34 : 16;
      put(g, new THREE.LatheGeometry([[0.0262, 0], [0.0272, 0.0008], [0.0272, 0.002], [0.0258, 0.003], [0.0238, 0.0034], [0.0232, 0.0054], [0.0212, 0.0092], [0.0172, 0.0128], [0.0114, 0.0153], [0.0056, 0.0163], [0.0034, 0.0172], [0.003, 0.0188], [0.0042, 0.0202], [0.0046, 0.0218], [0.0036, 0.0234], [0, 0.0241]].map(V2), n), m, [0, 0.0205, 0]);
      if (isFine()) beads(g, m, 30, 0.0249, 0.0011, [0, 0.0237, 0], 'y');
    },
    cups({ m, top, bottom, r }) { beads(top, m, 26, r + 0.0018, 0.0014, [0, 0.003, 0], 'y'); beads(top, m, 22, r - 0.0004, 0.0013, [0, 0.0126, 0], 'y'); beads(bottom, m, 26, r + 0.0018, 0.0014, [0, -0.0028, 0], 'y'); },
    saddle(g, { M, onHide, wide }) { const m = M(0xe2e5ea); for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const z = -0.112 + k * 0.0165, x = s * Math.max(0.006, wide(z) * 0.86); ball(g, m, 0.0021, [x, onHide(x, z) + 0.0006, z], 7); } },
    post(g, { m, r, a, b }) { fluted(g, m, r, a, b, 11); const o = along(g, b.clone().sub(a), b); beads(o, m, 16, r + 0.0004, 0.0013, [0, -0.0035, 0], 'y'); },
  },
  ...SETS, ...years(), ...small(), ...more(), ...old(), ...redone(old()), ...rotors(), ...hands(), ...springs(), ...props(), ...lines(), ...cells(),                                                           // the groupsets', and the small makers'
};
// A part's own house, or, for a real one that has a made-up name (`by`), the one oldlooks.js gives it.
export const houseOf = part => HOUSES[part?.house ?? (part?.by ? HOUSE_OF[part.base ?? part.looks ?? part.id] : null)];
