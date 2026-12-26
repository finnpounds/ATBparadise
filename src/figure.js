// The shapes a person is made of: a torso with shoulders and a waist, arms and legs that taper, joints that stay closed however far they
// bend, a head with a jaw, hair with a hairline, hands and shoes. Looks only, and shapes only: riderMesh.js puts them together, dresses
// them and hangs the clothes on them, for the rider on the bike, on foot and thrown off it, and for everybody else.
// Finn, 2026-12-25: "The shoulders look weird and joints come disconnected and the outfits look weird ... one small upgrade ... Don't go all
// the way to realism. Preserve the kind of low poly aesthetic".
//
// How the joints stay closed: a limb's pieces are stiff, but the ring of corners at an elbow or a knee belongs to the joint (mitre), and both sides end on it;
// shorts bend at the hip; the arm starts in half a ball, and the torso is wide enough to have it sunk in its side.
// Finn picked the plainest of three levels of detail (2026-12-26): the shape and the joints, no nose, ears or folds.
import * as THREE from 'three';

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
// up(i): how far up its print each row is, 0 to 1; without it they are spread evenly.
function surface(rows, closed = true, flip = false, up = i => i / (rows.length - 1)) {
  const n = rows[0].length, pos = [], uv = [], idx = [];
  rows.forEach((row, i) => row.forEach((p, j) => { pos.push(...p); uv.push(j / (n - 1), up(i)); }));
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
  const sides = 14;
  // A garment round it from t0 to t1, `out` proud of the skin: a number, or out(t, a). hem: turned under at the bottom. top(a): where it stops, going round.
  const wrap = (t0, t1, out = 0, { hem = true, table = TORSO, rows = 8, top = null } = {}) => {
    const o = typeof out === 'function' ? out : () => out, R = [];
    if (hem) R.push(Array.from({ length: sides + 1 }, (_, j) => list(at(t0 + 0.012, j / sides * Math.PI * 2, o(t0, j / sides * Math.PI * 2) - 0.014, table))));
    // rows where the outline turns, not evenly
    const ts = [...new Set([t0, ...table.map(q => q[0]).filter(t => t > t0 + 0.012 && t < t1 - 0.006), t1])];
    while (ts.length < rows) { let w = 0; for (let i = 1; i < ts.length - 1; i++) if (ts[i + 1] - ts[i] > ts[w + 1] - ts[w]) w = i; ts.splice(w + 1, 0, (ts[w] + ts[w + 1]) / 2); }
    const cut = (t, a) => top && t > 0.33 ? 0.33 + (t - 0.33) * (top(a) - 0.33) / (t1 - 0.33) : t;
    for (const q of ts) R.push(Array.from({ length: sides + 1 }, (_, j) => { const a = j / sides * Math.PI * 2, t = cut(q, a); return list(at(t, a, o(t, a), table)); }));
    return surface(R, true, false, i => Math.min(1, Math.max(0, ((ts[i - (hem ? 1 : 0)] ?? t0) - t0) / (t1 - t0))));
  };
  // Rings round it, or part of the way (from, to: radians from the front, round by the left): each a => [t, out], the lowest first on the outside, down again on
  // the inside. A collar, a hood, a scarf. `drop(p, a)`: moves a place once it is found.
  const loop = (rings, { from = 0, to = Math.PI * 2, n = sides, drop = p => p } = {}) => surface(rings.map((f, i) => Array.from({ length: n + 1 }, (_, j) => { const a = lerp(from, to, j / n), [t, out] = f(a); return list(drop(at(t, a, out), a, i)); })), to - from > 6.28);
  // A patch from x0 to x1 (metres, the left +) and t0 to t1 on the front or the back, its picture the right way round; `out` a number, or out(t).
  // low(f): how much lower its bottom edge is, f of the way across. With no rows given it has one wherever the body turns, so it lies flat on what is under it.
  const patch = (x0, x1, t0, t1, out = 0.003, way = 1, n = 8, rows = 0, low = () => 0) => {
    const ts = rows ? Array.from({ length: rows + 1 }, (_, i) => lerp(t0, t1, i / rows)) : [t0, ...TORSO.map(q => q[0]).filter(t => t > t0 + 0.004 && t < t1 - 0.004), t1];
    return surface(ts.map((q, i) => Array.from({ length: n + 1 }, (_, j) => { const t = i ? q : q - low(j / n); return list(on(way * lerp(x0, x1, j / n), t, typeof out === 'function' ? out(t) : out, way)); })), false, false, i => (ts[i] - t0) / (t1 - t0));
  };
  // The top of the shoulder, x to the left: how far up the spine the outline is there.
  const ridge = x => { let t = 0.47; while (read(TORSO, t, 1) > Math.abs(x) && t < 0.566) t += 0.002; return t; };
  // A strap over the body along points [x, t, way], `wide`; way 0 is the top of the shoulder.
  const strap = (through, wide, out = 0.006) => surface(through.map(([x, t, way]) => [x - wide / 2, x + wide / 2].map(q => list(way ? on(q, t, typeof out === 'function' ? out(t) : out, way) : frame(q * k, (ridge(q) + 0.55 * (typeof out === 'function' ? out(t) : out)) * k, -0.011 * k)))), false, through[0][2] !== 1);
  // Over the shoulder from [x, t0] in front to [x1, t1] behind: a strap's points for `strap`.
  const over = (x, t0, t1, x1 = x, wide = 0.05) => { const top = ridge(Math.abs(x) + wide / 2) - 0.007, P = [], n = 8; for (let i = 0; i <= n; i++) P.push([x, lerp(t0, top, i / n), 1]); P.push([x, top, 0]); for (let i = n; i >= 0; i--) P.push([lerp(x1, x, i / n), lerp(t1, top, i / n), -1]); return P; };
  return { at, on, wrap, patch, strap, over, loop };
}

// ---- Arms and legs ----
// How thick each is along it, in metres at 178 cm: the arm from the shoulder (0) through the elbow (0.5) to the wrist (1).
const ARM = [[0, 0.042], [0.07, 0.044], [0.15, 0.049], [0.25, 0.045], [0.42, 0.037], [0.5, 0.036], [0.6, 0.038], [0.72, 0.034], [0.9, 0.0265], [1, 0.026]];
const THIGH = [[0, 0.072], [0.2, 0.072], [0.5, 0.065], [0.85, 0.052], [1, 0.05]], SHIN = [[0, 0.05], [0.12, 0.049], [0.3, 0.053], [0.5, 0.048], [0.8, 0.036], [1, 0.035]];
export const arm = t => read(ARM, t, 1), thigh = t => read(THIGH, t, 1), shin = t => read(SHIN, t, 1);

// One piece of a limb from t0 to t1 along its bone, `r(t)` metres thick, as a shape 1 long about its middle (it is stretched to its bone's length):
// hem: open at the far end, its edge turned in. cap: closed at the near end (it may be cut off there, in first person). dome: closed at the near end by half
// a ball instead, a little flat, for a piece about `dome` metres long: a shoulder. weld: which end ('start' or 'end') is at an elbow or a knee: the ring there is the joint's
// (mitre), so what comes to it from above and what leaves it below are one skin. at(j): how far round corner j of `sides` is.
// print: how much of a cloth's picture goes round it and along the whole limb, so that a check is as big on a sleeve as on the chest.
export function sleeve(r, t0, t1, k, { hem = false, cap = false, dome = 0, weld = null, print = null, sides = 10, at = j => j / sides * Math.PI * 2 } = {}) {
  const rows = Math.max(1, Math.ceil((t1 - t0) * 3)), prof = [], near = weld && Math.min(0.4, 0.045 / ((t1 - t0) * 0.62));   // near: a row a thumb's width from the joint, so it bends there and not along the whole bone
  if (cap && !dome) { prof.push([0, -0.5]); prof.push([r(t0) * k, -0.5]); }
  if (dome) for (const f of [0.02, 0.45, 0.85, 1.2]) prof.push([Math.sin(f) * r(t0) * k, -0.5 - 0.9 * Math.cos(f) * r(t0) / dome]);
  const ts = Array.from({ length: rows + 1 }, (_, i) => i / rows);
  if (weld) { const q = weld === 'end' ? 1 - near : near; if (!ts.some(t => Math.abs(t - q) < 0.08)) ts.push(q); ts.sort((a, b) => a - b); }
  for (const f of ts) prof.push([r(lerp(t0, t1, f)) * k, f - 0.5]);
  if (hem) { const R = r(t1) * k; prof.push([R, 0.5]); prof.push([R - 0.005 * k, 0.5]); prof.push([R * 0.66, 0.5 - Math.min(0.3, 0.02 / (t1 - t0))]); }
  const rings = prof.map(([R, y]) => Array.from({ length: sides + 1 }, (_, j) => { const a = at(j); return [Math.sin(a) * R, y, Math.cos(a) * R]; }));
  if (cap && !dome) rings[2] = rings[1];                 // the cut ends are sharp edges
  if (hem) rings[rings.length - 3] = rings[rings.length - 4];
  const g = surface(rings);
  if (print) { const U = g.attributes.uv; rings.forEach((_, i) => { for (let j = 0; j <= sides; j++) U.setXY(i * (sides + 1) + j, j / sides * print[0], Math.min(1, Math.max(0, 1 - lerp(t0, t1, prof[i][1] + 0.5) * print[1]))); }); }
  if (weld) {                                            // the joint's ring: which corners, and square out of it, so both sides of it shade alike
    const N = g.attributes.normal, first = weld === 'end' ? (rings.length - 1) * (sides + 1) : 0;
    for (let j = 0; j <= sides; j++) N.setXYZ(first + j, Math.sin(at(j)), 0, Math.cos(at(j)));
    g.userData.ring = [first, sides + 1];
  }
  return g;
}
// An elbow or a knee at m, between bones along d1 and d2 (one long), the upper one turned by q: where its ring goes. It stands halfway between the two and is a
// little longer the way it bends, as a mitre is, but not so long that it makes a spike.
const M1 = new THREE.Quaternion(), M2 = new THREE.Quaternion(), MU = new THREE.Vector3(), MS = new THREE.Matrix4(), NOTURN = new THREE.Quaternion();
export function mitre(out, m, q, d1, d2) {
  M1.setFromUnitVectors(d1, d2); M2.slerpQuaternions(NOTURN, M1, 0.5).multiply(q);
  out.makeRotationFromQuaternion(M2);
  const l = MU.copy(d2).sub(d1).length(), c = Math.sqrt(Math.max(0, 1 - l * l / 4)), f = Math.min(1.22, 1 / Math.max(0.1, c)) - 1;
  if (l > 1e-4) {
    const { x, y, z } = MU.divideScalar(l);
    out.premultiply(MS.set(1 + f * x * x, f * x * y, f * x * z, 0, f * x * y, 1 + f * y * y, f * y * z, 0, f * x * z, f * y * z, 1 + f * z * z, 0, 0, 0, 0, 1));
  }
  return out.setPosition(m);
}
// How a limb's bone along d is turned when nothing else says: its pieces run up +y from the body, +x the left and +z behind when it hangs straight down.
export const FLIP = new THREE.Quaternion(1, 0, 0, 0), PLUMB = new THREE.Vector3(0, -1, 0);
export const boneTurn = (q, d) => q.setFromUnitVectors(PLUMB, d).multiply(FLIP);
// ---- The hips ----
// Shorts and trousers bend at the hip as cloth does (Finn, 2026-12-26: "the hip region of the new characters looks a little weird": it was a bowl with two
// stiff tubes stuck in it). Each leg is one skin from the waist to its hem and has half of the seat; the two halves meet down the middle, front, back and
// under. Standing up straight it is drawn once; to bend, every corner turns about the hip joint by its own share of the thigh's turn, `level` of LEVELS: none
// at the waist and down the middle, all of it below the seat. So the halves never part, and nothing is pinched, however far the leg goes.
export const LEVELS = 8, FEMUR = 0.44, HIP_X = 0.09;
// Down from the hips (metres at 178 cm): half the width there, how deep in front and behind, and how much of the turn the side has.
const PELVIS = [[0.1, 0.124, 0.088, 0.09, 0], [0.05, 0.136, 0.099, 0.1, 0.06], [0.01, 0.15, 0.109, 0.112, 0.25], [-0.035, 0.161, 0.109, 0.116, 0.5], [-0.075, 0.165, 0.099, 0.104, 0.72]];
const ROUND = 8, UNDER = 3, CROTCH = -0.094, KNEE = LEVELS / (LEVELS - 1);                 // corners from the front round the outside to the back, and from the back under to the front
// One leg's skin; s: 1 the left. r(t): how thick it is, t from the hip (0) to the knee (1); from t0 (0: with its half of the seat) to t1. ease: how far off the
// body the cloth is at the seat. The middle of it is the hip joint. Returns the shape and each corner's level.
export function trouser(s, r, t0, t1, k, { ease = 0.006, hem = false } = {}) {
  const n = ROUND + UNDER, rows = [], share = [], ts = [];
  if (!t0) for (const [y, w, f, b, turn] of PELVIS) {
    const low = y === PELVIS.at(-1)[0];
    rows.push(Array.from({ length: n + 1 }, (_, j) => {
      if (j > ROUND && j < n) { const f1 = (j - ROUND) / UNDER, z = lerp(-(b + ease), f + ease, f1); return [0, low ? y + (CROTCH - y) * Math.sin(Math.PI * f1) : y, z * (low ? 0.92 : 1)]; }   // down the middle
      const a = (j === n ? 0 : j) / ROUND * Math.PI, c = Math.cos(a);
      return [Math.sin(a) ** FLAT * (w + ease), y, pow(c, FLAT) * ((c > 0 ? f : b) + ease)];
    }));
    share.push(j => j >= ROUND ? 0 : turn * Math.sin(j / ROUND * Math.PI) ** 0.6);
  }
  if (!t0) ts.push(0.3, 0.44); else ts.push(t0);
  const from = ts.at(-1), more = Math.max(1, Math.ceil((t1 - from) * 5));
  for (let i = 1; i <= more; i++) ts.push(lerp(from, t1, i / more));
  const knee = t1 === 1 && !hem;                             // trousers: the last ring is the knee's (mitre), level LEVELS; one more ring just above it
  if (knee) ts.splice(-1, 0, 0.9);
  const ring = (t, R) => Array.from({ length: n + 1 }, (_, j) => { const a = (j / n * 2 - 0.25) * Math.PI; return [HIP_X + Math.sin(a) * R, -t * FEMUR, Math.cos(a) * R]; });
  for (const t of ts) { rows.push(ring(t, r(t))); share.push(j => knee && t === 1 ? KNEE : t < 0.31 && !t0 ? (j > ROUND && j < n ? 0.75 : 0.9) : 1); }
  if (hem) { const R = r(t1); rows.push(rows.at(-1), ring(t1, R - 0.005), ring(t1 - 0.045, R * 0.72)); for (let i = 0; i < 3; i++) share.push(() => 1); }
  const seat = t0 ? 0 : PELVIS.length, pos = [], uv = [], idx = [], level = [];
  rows.forEach((row, i) => row.forEach(([x, y, z], j) => { pos.push(s * (x - HIP_X) * k, y * k, z * k); uv.push(j / n * 0.5, Math.max(0, 0.95 - (0.1 - y) / 0.58)); level.push(Math.round(share[i](j) * (LEVELS - 1))); }));
  const strip = (i, to) => { if (rows[i] !== rows[i + 1]) for (let j = 0; j < to; j++) { const a = (i + 1) * (n + 1) + j, b = a - n - 1; if (s > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  for (let i = Math.max(0, seat - 1); i < rows.length - 1; i++) strip(i, n);
  const legs = idx.length;                                 // what is left when the body is out of sight, in first person on the bike
  for (let i = 0; i < seat - 1; i++) strip(i, ROUND);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const N = g.attributes.normal, put = (i, x, y, z) => { const l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); };
  rows.forEach((_, i) => {
    const a = i * (n + 1), b = a + n;
    if (i < seat) for (const j of [a, a + ROUND]) put(j, 0, N.getY(j), N.getZ(j));      // the two halves shade as one across the middle
    const x = i < seat ? 0 : N.getX(a) + N.getX(b), y = N.getY(a) + (i < seat ? 0 : N.getY(b)), z = N.getZ(a) + (i < seat ? 0 : N.getZ(b));
    for (const j of [a, b]) put(j, x, y, z);
  });
  if (knee) for (let j = 0, i = (rows.length - 1) * (n + 1); j <= n; j++, i++) put(i, N.getX(i), 0, N.getZ(i));
  return { geometry: g, level, legs };
}
// Half of a skirt (a kilt, the tails of a long coat), the same way: from the waist to t1 down the thigh, `ease` off the body, flaring to `wide` and `deep` (half) at
// the hem (`front`: less in front, so that it lies on the lap), `pleat` deep in its pleats (none across the front). Behind it hangs from the hips; the sides and the lap go with
// the thighs, a half on each, lapped over each other in front. open: how far the front stands apart at the hem instead.
export function skirt(s, t1, k, { ease = 0.008, wide = 0.2, deep = 0.15, pleat = 0, open = 0, front = deep } = {}) {
  const n = 16, hem = -t1 * FEMUR, rows = [], share = [], ys = [...PELVIS.slice(0, 3).map(q => q[0]), -0.05, -0.12, ...[0.5, 1].map(f => lerp(-0.12, hem, f))].filter((y, i, a) => !i || y < a[i - 1] - 0.01);
  const P = [...PELVIS].reverse();                           // read() goes up
  for (const y of ys) {
    const q = Math.max(0, Math.min(1, (0.01 - y) / (0.01 - hem))), get = i => read(P, Math.max(y, -0.035), i) + ease, turn = y > 0 ? read(P, y, 4) : Math.min(1, 0.3 + q * 1.4);
    rows.push(Array.from({ length: n + 1 }, (_, j) => {
      const a = j / n * Math.PI, c = Math.cos(a), out = j > 4 && j < n ? pleat * (j % 2 ? 1 : -1) * q : 0;
      return [Math.sin(a) ** FLAT * (lerp(get(1), wide, q) + out) + (j ? 0 : (open || -0.05) * q), y, pow(c, FLAT) * (lerp(get(c > 0 ? 2 : 3), c > 0 ? front : deep, q) + out)];
    }));
    share.push(j => j === n ? 0 : turn * (open || j > n / 2 ? Math.sin(Math.max(0.25, j / n * Math.PI)) ** 0.45 : 1));
  }
  const pos = [], uv = [], idx = [], level = [];
  rows.forEach((row, i) => row.forEach(([x, y, z], j) => { pos.push(s * (x - HIP_X) * k, y * k, z * k); uv.push(j / n, 1 - (0.1 - y) / 0.56); level.push(Math.round(share[i](j) * (LEVELS - 1))); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = (i + 1) * (n + 1) + j, b = a - n - 1; if (s > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const N = g.attributes.normal;
  rows.forEach((_, i) => { { const q = i * (n + 1) + n, l = Math.hypot(N.getY(q), N.getZ(q)) || 1; N.setXYZ(q, 0, N.getY(q) / l, N.getZ(q) / l); } });
  return { geometry: g, level, legs: 0 };
}
// The corners of the lower leg of trousers, to match (sleeve's sides and at): the same ring, seen from a bone that is the other way up.
export const CALF = s => ({ sides: ROUND + UNDER, at: j => s > 0 ? Math.PI - ((1 - j / (ROUND + UNDER)) * 2 - 0.25) * Math.PI : Math.PI + (j / (ROUND + UNDER) * 2 - 0.25) * Math.PI });
// Where each level is, for a thigh along `way` (one long): out[n] turns a corner of trouser()'s about the hip joint. q0: how the hips are turned; off: from the
// joint to where the body has it; long: how far the thigh is stretched.
const DOWN = new THREE.Vector3(), Q1 = new THREE.Quaternion(), QN = new THREE.Quaternion(), AT = new THREE.Vector3(), SIZE = new THREE.Vector3();
export function hipLevels(out, q0, off, way, long = 1) {
  Q1.setFromUnitVectors(DOWN.set(0, -1, 0).applyQuaternion(q0), way).multiply(q0);
  for (let i = 0; i < LEVELS; i++) { const f = i / (LEVELS - 1); out[i].compose(AT.copy(off).multiplyScalar(1 - f), QN.slerpQuaternions(q0, Q1, f), SIZE.set(1, lerp(1, long, f), 1)); }
}

// ---- The head ----
// A ball's corner (radius about r) moved to where it is on a head: narrower than it is deep, coming in to a jaw and a chin.
export function skull(x, y, z, r) {
  const down = Math.max(0, Math.min(1.2, -y / r)), jaw = down ** 1.5;
  return [x * (0.95 - 0.24 * jaw), y * (1 + 0.1 * down), z * (z > 0 ? 1 - 0.05 * jaw : 1 - 0.2 * jaw) + 0.05 * r * jaw];
}
const shaped = (g, r) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...skull(P.getX(i), P.getY(i), P.getZ(i), r)); g.computeVertexNormals(); return g; };
export const headShape = r => shaped(new THREE.SphereGeometry(r, 14, 9), r);
export const jawShape = (r, R, from) => shaped(new THREE.SphereGeometry(R, 14, 7, Math.PI / 2 - 1.3, 2.6, from * Math.PI, (1 - from) * Math.PI * 0.95), r);

// Hair as a shell on the head, `up` over it, down to a hairline that goes round from the forehead [front, temple, sideburn, behind the ear, nape] (each as a
// share of the way from the crown to the chin).
export function hairShape(r, up, line, tall = 0) {
  const n = 16, m = 6, at = [0, 0.75, 1.3, 1.75, Math.PI], rows = [];
  const edge = a => { const b = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); let i = 1; while (i < 4 && b > at[i]) i++; const f = (b - at[i - 1]) / (at[i] - at[i - 1]); return lerp(line[i - 1], line[i], f * f * (3 - 2 * f)) * Math.PI; };
  const p = (R, th, a) => { const q = skull(Math.sin(th) * Math.sin(a) * R, Math.cos(th) * R, Math.sin(th) * Math.cos(a) * R, r); return [q[0], q[1] + tall * r * Math.max(0, Math.cos(th)), q[2]]; };
  for (let i = m; i >= -1; i--) rows.unshift(Array.from({ length: n + 1 }, (_, j) => {
    const a = j / n * Math.PI * 2, e = edge(a), f = Math.max(0, i) / m, th = Math.max(1e-3, e * f);
    if (i < 0) return null;
    return p(r + up * r * (1 - 0.35 * f * f), th, a);
  }));
  rows.shift();                                          // crown down to the edge, and the edge turned in to the scalp
  rows.push(Array.from({ length: n + 1 }, (_, j) => { const a = j / n * Math.PI * 2; return p(r * 0.98, edge(a) + 0.02, a); }));
  return surface(rows.reverse());
}

// ---- Hands ----
// A block with its corners rounded off: w by h by d.
export function pebble(w, h, d, square = 0.62, n = 8) {
  const g = new THREE.SphereGeometry(1, n, Math.max(4, n - 2)), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, pow(P.getX(i), square) * w / 2, pow(P.getY(i), square) * h / 2, pow(P.getZ(i), square) * d / 2);
  g.computeVertexNormals();
  return g;
}
