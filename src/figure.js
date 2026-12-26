// The shapes a person is made of: a torso with shoulders and a waist, arms and legs that taper, joints that stay closed however far they
// bend, a head with a jaw, hair with a hairline, hands and shoes. Looks only, and shapes only: riderMesh.js puts them together, dresses
// them and hangs the clothes on them, for the rider on the bike, on foot and thrown off it, and for everybody else.
// Finn, 2026-12-25: "The shoulders look weird and joints come disconnected and the outfits look weird ... one small upgrade ... Don't go all
// the way to realism. Preserve the kind of low poly aesthetic".
//
// How the joints stay closed: a limb's pieces are stiff, as they always were, but each joint (shoulder, elbow, hip, knee) has a ball as thick
// as the limb is there, so the outline runs on through it at any angle, and the torso is wide enough to have the shoulder's ball sunk in its side.
//
// LEVEL is how much is drawn: 1 plain, 2 with more shape, a face and the cut of the clothes, 3 with folds, seams, laces and fingers.
import * as THREE from 'three';

const asked = typeof location !== 'undefined' && +new URLSearchParams(location.search).get('figure');
export const LEVEL = asked || 2;
const pick = (...of) => of[LEVEL - 1];
const lerp = (a, b, f) => a + (b - a) * f;

// A table of [t, ...values], read between its lines.
const read = (table, t, i) => {
  if (t <= table[0][0]) return table[0][i];
  for (let j = 1; j < table.length; j++) if (t <= table[j][0]) return lerp(table[j - 1][i], table[j][i], (t - table[j - 1][0]) / (table[j][0] - table[j - 1][0]));
  return table.at(-1)[i];
};

// ---- Surfaces ----
// A grid of points (rows of cols + 1, closed when the first and last of a row are the same place) as a smooth surface. Rows go up as the columns go
// round anticlockwise seen from above; `flip` for the other way. The same row twice running is a sharp edge.
function surface(rows, closed = true, flip = false) {
  const n = rows[0].length, pos = [], uv = [], idx = [];
  rows.forEach((row, i) => row.forEach((p, j) => { pos.push(...p); uv.push(j / (n - 1), i / (rows.length - 1)); }));
  for (let i = 0; i < rows.length - 1; i++) if (rows[i] !== rows[i + 1]) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; if (flip) idx.push(a, b, a + 1, a + 1, b, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) {                                          // the seam: its two sides shade as one
    const N = g.attributes.normal;
    for (let i = 0; i < rows.length; i++) { const a = i * n, b = a + n - 1, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); }
  }
  return g;
}

// ---- The torso ----
// Along the spine from the hips (0) to the neck, in metres at 178 cm: half its width, half its depth, how far forward its middle is.
const TORSO = [[-0.03, 0.153, 0.119, 0], [0.05, 0.148, 0.114, 0], [0.15, 0.137, 0.103, 0.004], [0.26, 0.149, 0.111, 0.008], [0.35, 0.166, 0.117, 0.01], [0.41, 0.184, 0.111, 0.005], [0.455, 0.2, 0.094, -0.003], [0.488, 0.202, 0.076, -0.008], [0.507, 0.186, 0.066, -0.011], [0.53, 0.134, 0.064, -0.012], [0.549, 0.084, 0.061, -0.011], [0.566, 0.056, 0.054, -0.008]];
const SEAT = [[-0.105, 0.03, 0.04, -0.012], [-0.088, 0.066, 0.072, -0.012], [-0.05, 0.106, 0.095, -0.011], [0, 0.142, 0.11, -0.006], [0.075, 0.143, 0.108, 0]];
const FLAT = 2 / 2.35;   // how square a slice of the body is: 1 an oval
const pow = (x, p) => Math.sign(x) * Math.abs(x) ** p;

// The torso's surface for a rider of size k. `frame` puts [across (the left is +), along the spine, out ahead] in the world.
export function torso(frame, k) {
  // The place at t, round by `a` (0 the front, a quarter turn the left side), `out` metres proud of the skin.
  const at = (t, a, out = 0, table = TORSO) => frame(pow(Math.sin(a), FLAT) * (read(table, t, 1) + out) * k, t * k, (pow(Math.cos(a), FLAT) * (read(table, t, 2) + out) + read(table, t, 3)) * k);
  // The place at t that is x metres to the left, on the front (way 1) or the back (-1).
  const on = (x, t, out = 0, way = 1) => {
    const s = Math.max(-1, Math.min(1, x / (read(TORSO, t, 1) + out)));
    return frame(s * (read(TORSO, t, 1) + out) * k, t * k, (way * (1 - Math.abs(s) ** (1 / FLAT * 2)) ** (FLAT / 2) * (read(TORSO, t, 2) + out) + read(TORSO, t, 3)) * k);
  };
  const list = p => [p.x, p.y, p.z];
  const sides = pick(14, 16, 26);
  // A garment round it from t0 to t1, `out` proud of the skin: a number, or out(t, a). hem: turned under at the bottom. top(a): where it stops, going round.
  const wrap = (t0, t1, out = 0, { hem = true, table = TORSO, rows = pick(8, 11, 20), folds = 0, top = null } = {}) => {
    const o = typeof out === 'function' ? out : () => out, R = [];
    const crease = (t, a) => LEVEL < 3 || !folds ? 0 : folds * (0.5 * Math.sin(3 * a + 26 * t) * Math.max(0, 1 - Math.abs(t - 0.13) / 0.13) + 0.45 * Math.sin(7 * a + 1.3) * Math.max(0, 1 - (t - t0) / 0.09) + 0.4 * Math.sin(30 * t - 2.2 * Math.abs(Math.sin(a))) * Math.max(0, 1 - Math.abs(t - 0.36) / 0.09) * Math.abs(Math.sin(a)));
    const edge = r => { R.push(r); if (LEVEL > 1) R.push(r); };
    if (hem) R.push(Array.from({ length: sides + 1 }, (_, j) => list(at(t0 + 0.012, j / sides * Math.PI * 2, o(t0, j / sides * Math.PI * 2) - 0.014, table))));
    // rows where the outline turns, not evenly
    const ts = [...new Set([t0, ...table.map(q => q[0]).filter(t => t > t0 + 0.012 && t < t1 - 0.006), t1])];
    while (ts.length < rows) { let w = 0; for (let i = 1; i < ts.length - 1; i++) if (ts[i + 1] - ts[i] > ts[w + 1] - ts[w]) w = i; ts.splice(w + 1, 0, (ts[w] + ts[w + 1]) / 2); }
    const cut = (t, a) => top && t > 0.33 ? 0.33 + (t - 0.33) * (top(a) - 0.33) / (t1 - 0.33) : t;
    for (const q of ts) (hem && q === t0 ? edge : r => R.push(r))(Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * Math.PI * 2, t = cut(q, a); return list(at(t, a, o(t, a) + crease(t, a), table)); }));
    return surface(R);
  };
  // A patch from x0 to x1 (metres, the left +) and t0 to t1 on the front or the back, its picture the right way round; `out` a number, or out(t).
  const patch = (x0, x1, t0, t1, out = 0.003, way = 1, n = 8, rows = 3) => surface(Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const t = lerp(t0, t1, i / rows); return list(on(way * lerp(x0, x1, j / n), t, typeof out === 'function' ? out(t) : out, way)); })), false);
  // The top of the shoulder, x to the left: how far up the spine the outline is there.
  const ridge = x => { let t = 0.47; while (read(TORSO, t, 1) > Math.abs(x) && t < 0.566) t += 0.002; return t; };
  // A strap over the body along points [x, t, way], `wide`; way 0 is the top of the shoulder.
  const strap = (through, wide, out = 0.006) => surface(through.map(([x, t, way]) => [x - wide / 2, x + wide / 2].map(q => list(way ? on(q, t, typeof out === 'function' ? out(t) : out, way) : frame(q * k, (ridge(q) + (typeof out === 'function' ? out(t) : out)) * k, -0.011 * k)))), false, through[0][2] !== 1);
  // Over the shoulder from [x, t0] in front to [x1, t1] behind: a strap's points for `strap`.
  const over = (x, t0, t1, x1 = x, wide = 0.05) => { const top = ridge(Math.abs(x) + wide / 2) - 0.004, P = []; for (let i = 0; i <= 5; i++) P.push([x, lerp(t0, top, i / 5), 1]); P.push([x, top, 0]); for (let i = 5; i >= 0; i--) P.push([lerp(x1, x, i / 5), lerp(t1, top, i / 5), -1]); return P; };
  return { at, on, wrap, patch, strap, over, seat: (out = 0, t1 = 0.075) => {
    const g = wrap(-0.095, t1, out, { hem: false, table: SEAT, rows: 5 }), N = g.attributes.normal, up = frame(0, 1, 0).sub(frame(0, 0, 0)).normalize(), q = new THREE.Vector3();
    for (let i = 0; i < N.count; i++) { q.fromBufferAttribute(N, i); q.addScaledVector(up, -q.dot(up)).normalize(); N.setXYZ(i, q.x, q.y, q.z); }   // shaded as upright as the thighs beside it, or it looks like a nappy
    return g;
  } };
}

// ---- Arms and legs ----
// How thick each is along it, in metres at 178 cm: the arm from the shoulder (0) through the elbow (0.5) to the wrist (1).
const ARM = [[0, 0.042], [0.07, 0.044], [0.15, 0.049], [0.25, 0.045], [0.42, 0.037], [0.5, 0.036], [0.6, 0.038], [0.72, 0.034], [0.9, 0.0265], [1, 0.026]];
const THIGH = [[0, 0.072], [0.2, 0.072], [0.5, 0.065], [0.85, 0.052], [1, 0.05]], SHIN = [[0, 0.05], [0.12, 0.049], [0.3, 0.053], [0.5, 0.048], [0.8, 0.036], [1, 0.035]];
export const arm = t => read(ARM, t, 1), thigh = t => read(THIGH, t, 1), shin = t => read(SHIN, t, 1);

// One piece of a limb from t0 to t1 along its bone, `r(t)` metres thick, as a shape 1 long about its middle (it is stretched to its bone's length):
// hem: open at the far end, its edge turned in. cap: closed at the near end (it may be cut off there, in first person).
export function sleeve(r, t0, t1, k, { hem = false, cap = false, folds = 0 } = {}) {
  const sides = pick(10, 12, 18), rows = Math.max(1, Math.ceil((t1 - t0) * pick(3, 6, 14))), prof = [];
  if (cap) { prof.push([0, -0.5]); prof.push([r(t0) * k, -0.5, 0]); }
  for (let i = 0; i <= rows; i++) prof.push([r(lerp(t0, t1, i / rows)) * k, i / rows - 0.5, i / rows]);
  if (hem) { const R = r(t1) * k; prof.push([R, 0.5, 1]); prof.push([R - 0.005 * k, 0.5]); prof.push([R * 0.66, 0.5 - Math.min(0.3, 0.02 / (t1 - t0))]); }
  const crease = (f, a) => f === undefined || LEVEL < 3 || !folds ? 0 : folds * k * Math.sin(f * Math.PI) * Math.sin(f * 17 + 2 * Math.sin(a + 0.6) + a);
  const rings = prof.map(([R, y, f]) => Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * Math.PI * 2, q = R + crease(f, a); return [Math.sin(a) * q, y, Math.cos(a) * q]; }));
  if (cap) rings[2] = rings[1];                          // the cut ends are sharp edges
  if (hem) rings[rings.length - 3] = rings[rings.length - 4];
  return surface(rings);
}
// The ball in a joint.
export const knuckle = r => new THREE.SphereGeometry(r * 0.985, pick(10, 12, 18), pick(6, 8, 12));

// ---- The head ----
// A ball's corner (radius about r) moved to where it is on a head: narrower than it is deep, coming in to a jaw and a chin.
export function skull(x, y, z, r) {
  const down = Math.max(0, Math.min(1.2, -y / r)), jaw = down ** 1.5;
  return [x * (0.95 - 0.24 * jaw), y * (1 + 0.1 * down), z * (z > 0 ? 1 - 0.05 * jaw : 1 - 0.2 * jaw) + 0.05 * r * jaw];
}
const shaped = (g, r) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...skull(P.getX(i), P.getY(i), P.getZ(i), r)); g.computeVertexNormals(); return g; };
export const headShape = r => shaped(new THREE.SphereGeometry(r, pick(14, 16, 24), pick(9, 11, 18)), r);
export const jawShape = (r, R, from) => shaped(new THREE.SphereGeometry(R, 14, 7, Math.PI / 2 - 1.3, 2.6, from * Math.PI, (1 - from) * Math.PI * 0.95), r);

// Hair as a shell on the head, `up` over it, down to a hairline that goes round from the forehead [front, temple, sideburn, behind the ear, nape] (each as a
// share of the way from the crown to the chin). rough: how tousled.
export function hairShape(r, up, line, rough = 0, tall = 0) {
  const n = pick(16, 20, 32), m = pick(6, 7, 11), at = [0, 0.75, 1.3, 1.75, Math.PI], rows = [];
  const edge = a => { const b = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); let i = 1; while (i < 4 && b > at[i]) i++; const f = (b - at[i - 1]) / (at[i] - at[i - 1]); return lerp(line[i - 1], line[i], f * f * (3 - 2 * f)) * Math.PI; };
  const p = (R, th, a) => { const q = skull(Math.sin(th) * Math.sin(a) * R, Math.cos(th) * R, Math.sin(th) * Math.cos(a) * R, r); return [q[0], q[1] + tall * r * Math.max(0, Math.cos(th)), q[2]]; };
  for (let i = m; i >= -1; i--) rows.unshift(Array.from({ length: n + 1 }, (_, j) => {
    const a = j / n * Math.PI * 2, e = edge(a), f = Math.max(0, i) / m, th = Math.max(1e-3, e * f);
    if (i < 0) return null;
    const lump = rough * r * (Math.sin(5 * a + 3 * th) * Math.sin(6 * th + a) + 0.5 * Math.sin(9 * a - 5 * th)) * Math.min(1, th * 2);
    return p(r + up * r * (1 - 0.35 * f * f) + lump, th, a);
  }));
  rows.shift();                                          // crown down to the edge, and the edge turned in to the scalp
  rows.push(Array.from({ length: n + 1 }, (_, j) => { const a = j / n * Math.PI * 2; return p(r * 0.98, edge(a) + 0.02, a); }));
  return surface(rows.reverse());
}

// ---- Hands ----
// A block with its corners rounded off: w by h by d.
export function pebble(w, h, d, square = 0.62, n = pick(8, 8, 12)) {
  const g = new THREE.SphereGeometry(1, n, Math.max(4, n - 2)), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, pow(P.getX(i), square) * w / 2, pow(P.getY(i), square) * h / 2, pow(P.getZ(i), square) * d / 2);
  g.computeVertexNormals();
  return g;
}
// A finger along +z from its knuckle.
export const finger = (r, len, tip = 0.8) => new THREE.CylinderGeometry(r * tip, r, len, pick(4, 5, 8), 1).rotateX(Math.PI / 2).translate(0, 0, len / 2);
