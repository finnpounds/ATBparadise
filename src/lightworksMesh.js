// The light rooms (lightworks.js), drawn: what stands outside as any building does, and an inside that gives off light. No lamps of three's and no beams in the air: each corner of the inside carries how
// much of the room's two colours falls on it, and the colours follow the sun (lightNow). A room is two meshes and a pool of light at its door, made as you first come near, one a frame, and hidden far off.
import * as THREE from 'three';
import { WORKS, KINDS, HOLES, planOf, wallsOf, sizeOf, insideOf, rampHalf, lightNow } from './lightworks.js';
import { alsoFire, LIGHT } from './sky.js';
import { quest } from './pay.js';
import { MAPS, MAP_ID } from './maps.js';

const NEAR = 330, FIRST = 1, EVERY = 10;               // m: how far off one is drawn; quests' worth of the first look at one, and of all of an island's
const LOOKS = { white: [0xe9e4d8, 0xe5dfd3, 0xece7dc], concrete: [0xb3b0a8, 0xa9a69f, 0xbcb9b1], earth: [0xb98a62, 0xae7f58, 0xc4966d], brick: [0x9a5a45, 0x8c4f3c, 0xa7664f], timber: [0x7d6650, 0x6f5a46, 0x8a725a], stone: [0x8f8b80, 0x7f7b71, 0x9f9b90], black: [0x3c3a3b, 0x343233, 0x464344], rust: [0x8d5536, 0x7d4a2f, 0x9a6040] };
const PLASTER = 0xb9b5ac, SLATE = 0x4a494b, WOOD = 0x8a6a48, DARK = 0x0a0a0b, TURF = [0x6f8048, 0x7c8c50, 0x647541];
const HOLD = 0.35, PASS = 0.45;                       // how far the stick is pushed to let time go by, and hours a second then
const rough = (a, b = 0) => { const s = Math.sin(a * 91.7 + b * 47.3) * 4375.5; return s - Math.floor(s); }, lerp = (a, b, t) => a + (b - a) * t;

// Triangles gathered, each corner [u, y, v] with a colour and how much of each light is on it. Every face is turned to look at `to`, or away from it.
function gather() {
  const P = [], C = [], G = [], N = [], col = new THREE.Color(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (a, b, c, hex, g, way) => {
    e1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); e2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); n.crossVectors(e1, e2); if (n.lengthSq() < 1e-12) return; n.normalize();
    if (n.x * way[0] + n.y * way[1] + n.z * way[2] < 0) { [b, c] = [c, b]; g = [g[0], g[2], g[1]]; n.negate(); }
    col.set(hex); [a, b, c].forEach((p, i) => { P.push(...p); C.push(col.r, col.g, col.b); G.push(...g[i]); N.push(n.x, n.y, n.z); });
  };
  const O = [0, 0], quad = (a, b, c, d, hex, way, g = [O, O, O, O]) => { tri(a, b, c, hex, [g[0], g[1], g[2]], way); tri(a, c, d, hex, [g[0], g[2], g[3]], way); };
  return { tri, quad, get empty() { return !P.length; }, mesh(mat) { const g = new THREE.BufferGeometry(); for (const [k, A, m] of [['position', P, 3], ['color', C, 3], ['glow', G, 2], ['normal', N, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(A, m)); return new THREE.Mesh(g, mat); } };
}

// The outside: walls in courses, a lid with the opening cut back from its edge, a foot down into the ground, ramps.
function shell(o, bare) {
  const B = gather(), K = KINDS[o.k], tones = LOOKS[o.look] ?? LOOKS.white, W = wallsOf(o), Y = v => o.top(v) - o.y, H = K.H, up = H + (K.bare ? 0 : 0.34), foot = o.low - o.y - 0.5, big = { stone: 0.55, earth: 0.36, brick: 0.3 }[o.look] ?? 0.9, lean = o.k === 'well' ? 0.86 : 1;
  const at = (p, y) => { const k = lerp(1, lean, Math.max(0, y / up)); return [p[0] * k, y + Y(p[1]), p[1] * k]; };
  const face = (a, b, y0, y1, way, plain) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = plain || o.look === 'earth' ? 1 : Math.max(1, Math.round(l / (big * 1.7))), m = plain ? 1 : Math.max(1, Math.round((y1 - y0) / big)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], h = t => lerp(y0, y1, t), A = q(i / n), C = q((i + 1) / n); B.quad(at(A, h(j / m)), at(C, h(j / m)), at(C, h((j + 1) / m)), at(A, h((j + 1) / m)), tones[Math.floor((o.look === 'earth' ? rough(Math.floor((y0 + (y1 - y0) * (j + 0.5) / m) / big), 5) : rough(a[0] * 3 + i + b[1], j + a[1])) * 3)], way); } };
  const turf = K.bare || o.look === 'timber' && o.k === 'room', lid = i => turf ? TURF[i % 3] : tones[i % 2];
  for (const w of W) {
    const way = [w.A[0] + w.B[0] - w.a[0] - w.b[0], 0, w.A[1] + w.B[1] - w.a[1] - w.b[1]];
    face(w.A, w.B, foot, 0, way, true);
    if (!w.door) {
      if (K.bare) for (let i = 0; i < 3; i++) { const p = (q, r, t) => { const s = 1 + (1 - t) ** 1.6 * 0.42; return [q[0] * s, lerp(foot * (t ? 0 : 1), K.H, t), q[1] * s]; }; B.quad(p(w.A, 0, i / 3), p(w.B, 0, i / 3), p(w.B, 0, (i + 1) / 3), p(w.A, 0, (i + 1) / 3), TURF[Math.floor(rough(w.A[0], i) * 3)], [way[0], 3, way[2]]); }      // the bank
      else face(w.A, w.B, 0, up, way);
    } else if (K.head < H) face(w.A, w.B, K.head, up, way); else if (!K.bare) face(w.A, w.B, H, up, way, true);
    if (K.bare && !w.door) B.quad([w.A[0], H, w.A[1]], [w.B[0], H, w.B[1]], [w.b[0], H, w.b[1]], [w.a[0], H, w.a[1]], TURF[Math.floor(rough(w.a[0], 9) * 3)], [0, 1, 0]);
  }
  if (!K.bare) {                                            // the lid
    const R = 48, L = W.map(w => w.A.map(q => q * lean)), hole = o.hole && HOLES[o.hole], ray = t => { const s = Math.sin(t), c = Math.cos(t); let r = 0; for (let i = 0; i < L.length; i++) { const [ax, az] = L[i], [bx, bz] = L[(i + 1) % L.length], dx = bx - ax, dz = bz - az, d = s * dz - c * dx; if (Math.abs(d) < 1e-9) continue; const k = (ax * dz - az * dx) / d, m = (ax * c - az * s) / d; if (k > 0 && m > -1e-6 && m < 1 + 1e-6) r = Math.max(r, k); } return r; };
    if (!hole) L.forEach((p, i) => { const q = L[(i + 1) % L.length]; B.tri([0, up + Y(0), 0], [p[0], up + Y(p[1]), p[1]], [q[0], up + Y(q[1]), q[1]], lid(i), [0, 0, 0].map(() => [0, 0]), [0, 1, 0]); });
    else { const T = [...Array.from({ length: R }, (_, i) => i / R * Math.PI * 2), ...L.map(p => (Math.atan2(p[0], p[1]) + Math.PI * 2) % (Math.PI * 2))].sort((a, b) => a - b); for (let i = 0; i < T.length; i++) { const t = T[i], u = T[(i + 1) % T.length], p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; if (Math.abs(t - u) < 1e-6) continue; const r = a => hole(a) + 0.34;
      B.quad(p(t, r(t), up), p(u, r(u), up), p(u, ray(u), up), p(t, ray(t), up), lid(i), [0, 1, 0]); B.quad(p(t, hole(t), H), p(u, hole(u), H), p(u, r(u), up), p(t, r(t), up), tones[2], [0, 1, 0]); } }       // cut back all round: from inside there is no edge to see
  }
  for (const r of o.ramps) {                                // the ramps
    const w = rampHalf(K), D = sizeOf(o)[1], p = (u, n, drop = 0) => [u, r.y - o.y - r.fall * n - drop, r.s * (D + n)]; B.quad(p(-w, 0), p(w, 0), p(w, r.L), p(-w, r.L), tones[1], [0, 1, 0]);
    for (const s of [-1, 1]) B.quad(p(s * w, 0), p(s * w, r.L), p(s * w, r.L, 0.5), p(s * w, 0, r.fall * r.L + 0.5), tones[0], [s, 0, 0]);
  }
  if (o.bench) { const [u, v] = o.F.in(...o.bench), y = bare(...o.bench) - o.y, bx = (y0, y1, w, d, hex) => { const q = [[-w, d], [w, d], [w, -d], [-w, -d]].map(([a, b]) => [u + a, v + b]); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; B.quad([a[0], y + y0, a[1]], [b[0], y + y0, b[1]], [b[0], y + y1, b[1]], [a[0], y + y1, a[1]], hex, [a[0] + b[0] - 2 * u, 0, a[1] + b[1] - 2 * v]); } B.quad(...q.map(a => [a[0], y + y1, a[1]]), hex, [0, 1, 0]); }; bx(-0.3, 0.38, 0.7, 0.16, tones[1]); bx(0.38, 0.46, 0.9, 0.24, WOOD); }
  return B;
}

// The inside. g: [how much of `a`, how much of `b`].
function inside(o) {
  const B = gather(), K = KINDS[o.k], W = wallsOf(o), Y = v => o.top(v) - o.y, H = K.H, R = Math.max(...planOf(o).map(p => Math.hypot(...p))), k = o.k, lean = k === 'well' ? 0.86 : 1, sc = y => lerp(1, lean, Math.max(0, y / (H + 0.34)));
  const D = Math.max(...planOf(o).map(p => p[1])), F = {
    room: { wall: [[0, 0.02, 0.02], [1.18, 0.1, 0.02], [1.2, 1, 0.1], [2, 0.74, 0.12], [2.9, 0.56, 0.16], [H, 0.46, 0.2]], hex: PLASTER, low: WOOD, ceil: r => [lerp(0.4, 0.46, r), lerp(0.3, 0.2, r)], floor: 0.05 },
    well: { wall: [[0, 0.06, 0], [1.18, 0.1, 0], [1.2, 0.8, 0], [2.6, 0.62, 0.06], [4.4, 0.36, 0.22], [6.4, 0.16, 0.46], [H, 0.04, 0.72]], hex: PLASTER, low: SLATE, ceil: () => [0.02, 0.8], floor: 0.05 },
    ring: { wall: [[0, 1.05, 0.05], [0.35, 0.85, 0.1], [0.9, 0.5, 0.2], [1.5, 0.28, 0.28], [H, 0.16, 0.3]], hex: PLASTER, floor: 0.06 },
    field: { wall: [[0, 0.92, 0], [H * 0.5, 0.95, 0], [H, 0.92, 0]], hex: DARK, ceil: () => [0.92, 0], floor: 0.9, base: DARK, deep: 0.45 },
    niche: { wall: [[0, 0.95, 0], [H * 0.5, 0.8, 0.1], [H, 0.95, 0]], hex: DARK, ceil: () => [0.95, 0], floor: 0.9, base: DARK },
    gate: { wall: [[0, 0.95, 0], [H * 0.5, 0.75, 0.15], [H, 0.95, 0]], hex: DARK, ceil: () => [0.95, 0], floor: 0.95, base: DARK },
    way: { wall: [[0, 0.95, 0.95], [0.5, 0.86, 0.86], [1.6, 0.74, 0.74], [2.5, 0.82, 0.82], [H, 0.95, 0.95]], hex: DARK, ceil: () => [0.95, 0.95], floor: 0.42, base: 0x18181a },
  }[k];
  // A passage goes from the one colour to the other along it; a field deepens toward its back.
  const lit = ([a, b], v) => { if (k === 'way') { const t = (v / D + 1) / 2, e = t * t * (3 - 2 * t), q = a * (0.86 + 0.14 * Math.cos(v * Math.PI / 3.5)); return [q * (1 - e), q * e]; } if (k === 'field') { const t = F.deep * (0.5 - v / D / 2); return [a * (1 - t), a * t + b]; } return [a, b]; };
  const pt = (p, y) => [p[0] * sc(y), y + Y(p[1]), p[1] * sc(y)], cut = k === 'way' ? 16 : k === 'field' ? 6 : 1;
  for (const w of W) {
    const m = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], way = [-m[0], 0, -m[1]], run = w.door ? 1 : Math.abs(w.a[1] - w.b[1]) > 2 || k === 'field' ? cut : 1;
    for (let i = 0; i < run; i++) { const a = [lerp(w.a[0], w.b[0], i / run), lerp(w.a[1], w.b[1], i / run)], b = [lerp(w.a[0], w.b[0], (i + 1) / run), lerp(w.a[1], w.b[1], (i + 1) / run)];
      if ((k === 'niche' || k === 'gate') && !w.door && m[1] < -0.3) continue;       // its back is drawn below
      for (let j = 1; j < F.wall.length; j++) { let [y0, ...g0] = F.wall[j - 1]; const [y1, ...g1] = F.wall[j]; if (w.door) { if (y1 <= K.head) continue; if (y0 < K.head) { const t = (K.head - y0) / (y1 - y0); g0 = g0.map((q, n) => lerp(q, g1[n], t)); y0 = K.head; } } if (y1 - y0 < 1e-3) continue;
        B.quad(pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1), F.low && y1 <= 1.2 ? F.low : F.hex, way, [lit(g0, a[1]), lit(g0, b[1]), lit(g1, b[1]), lit(g1, a[1])]); } }
    if (w.door && !K.bare && K.head === H) { const q = k === 'way' ? [0.95, 0.95] : [0.95, 0], top = p => [p[0], H + Y(p[1]), p[1]]; B.quad(top(w.a), top(w.b), top(w.B), top(w.A), F.hex, [0, -1, 0], [lit(q, w.a[1]), lit(q, w.b[1]), lit(q, w.b[1]), lit(q, w.a[1])]); }
    else if (w.door && K.head < H) B.quad(pt(w.a, K.head), pt(w.b, K.head), [w.B[0], K.head, w.B[1]], [w.A[0], K.head, w.A[1]], F.base ?? SLATE, [0, -1, 0], [lit([0.5, 0], D), lit([0.5, 0], D), lit([0.25, 0], D), lit([0.25, 0], D)]);
    // The sides of the doorway.
    if (!w.door) for (const [p, P, q] of [[w.a, w.A, w.b], [w.b, w.B, w.a]]) if (Math.abs(Math.abs(p[0]) - K.gap) < 1e-4 && W.some(e => e.door && (e.a === p || e.b === p || Math.hypot(e.a[0] - p[0], e.a[1] - p[1]) < 1e-6 || Math.hypot(e.b[0] - p[0], e.b[1] - p[1]) < 1e-6))) { const top = Math.min(K.head, H), s = -Math.sign(p[0]), g = K.bare ? 0.5 : 0.7; B.quad([p[0], Y(p[1]), p[1]], [P[0], Y(P[1]), P[1]], [P[0], top + Y(P[1]), P[1]], [p[0], top + Y(p[1]), p[1]], F.hex, [s, 0, 0], [lit([g, k === 'way' ? g : 0], p[1]), lit([g * 0.5, k === 'way' ? g * 0.5 : 0], P[1]), lit([g * 0.4, k === 'way' ? g * 0.4 : 0], P[1]), lit([g, k === 'way' ? g : 0], p[1])]); }
    // The floor, out through the doorway too.
    { const g = k === 'way' ? [F.floor, F.floor] : [F.floor, 0], hex = F.base ?? SLATE, f = 0.012; for (let i = 0; i < (k === 'way' && !w.door ? 16 : 1); i++) { const n = k === 'way' && !w.door ? 16 : 1, a = [w.a[0], lerp(w.a[1], w.b[1], i / n)], b = [w.b[0], lerp(w.a[1], w.b[1], (i + 1) / n)]; const A = n > 1 ? a : w.a, C = n > 1 ? b : w.b; if (k === 'way') { if (w.door) continue; B.quad([A[0], f + Y(A[1]), A[1]], [C[0], f + Y(C[1]), C[1]], [0, f + Y(C[1]), C[1]], [0, f + Y(A[1]), A[1]], hex, [0, 1, 0], [lit(g, A[1]), lit(g, C[1]), lit(g, C[1]), lit(g, A[1])]); } else B.tri([0, f, 0], [A[0], f, A[1]], [C[0], f, C[1]], hex, [lit(g, 0), lit(g, A[1]), lit(g, C[1])], [0, 1, 0]); }
      if (w.door) B.quad([w.a[0], f + Y(w.a[1]), w.a[1]], [w.b[0], f + Y(w.b[1]), w.b[1]], [w.B[0], f + Y(w.B[1]), w.B[1]], [w.A[0], f + Y(w.A[1]), w.A[1]], hex, [0, 1, 0], [lit(g, w.a[1]), lit(g, w.b[1]), lit(g.map(q => q * 0.6), w.B[1]), lit(g.map(q => q * 0.6), w.A[1])]); }
  }
  // The ceiling, up to the opening's edge.
  if (F.ceil) { const L = W.map(w => w.a.map(q => q * sc(H))), hole = o.hole && HOLES[o.hole], top = p => [p[0], H + Y(p[1]), p[1]];
    if (k === 'way') for (let i = 0; i < 16; i++) { const v0 = lerp(-D, D, i / 16), v1 = lerp(-D, D, (i + 1) / 16), g = F.ceil(0); B.quad(top([-K.gap, v0]), top([K.gap, v0]), top([K.gap, v1]), top([-K.gap, v1]), F.hex, [0, -1, 0], [lit(g, v0), lit(g, v0), lit(g, v1), lit(g, v1)]); }
    else L.forEach((p, i) => { const q = L[(i + 1) % L.length], N = hole ? 12 : 1; for (let n = 0; n < N; n++) { const a = [lerp(p[0], q[0], n / N), lerp(p[1], q[1], n / N)], b = [lerp(p[0], q[0], (n + 1) / N), lerp(p[1], q[1], (n + 1) / N)], rim = e => { if (!hole) return [0, 0]; const t = Math.atan2(e[0], e[1]), r = hole(t); return [Math.sin(t) * r, Math.cos(t) * r]; }, c = rim(a), d = rim(b); for (let j = 0; j < 3; j++) { const e = (x, y, t) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t)], g0 = F.ceil(1 - j / 3), g1 = F.ceil(1 - (j + 1) / 3), P = [e(a, c, j / 3), e(b, d, j / 3), e(b, d, (j + 1) / 3), e(a, c, (j + 1) / 3)]; B.quad(...P.map(top), F.hex, [0, -1, 0], [lit(g0, P[0][1]), lit(g0, P[1][1]), lit(g1, P[2][1]), lit(g1, P[3][1])]); } } }); }
  // The back of a niche or a gate: brightest at its edges, the other colour in the middle, so that there is no telling how far off it is.
  if (k === 'niche' || k === 'gate') { const w = K.gap, v = -D + 0.01, n = 8, m = k === 'gate' ? 14 : 8, p = (i, j) => [lerp(-w, w, i / n), lerp(0, H, j / m), v], g = (i, j) => { const x = Math.abs(i / n * 2 - 1), y = Math.abs(j / m * 2 - 1), e = 1 - Math.min(1, Math.max(x, y, Math.hypot(x, y) * 0.86)) ** 2; return [0.95 * (1 - 0.85 * e), 0.85 * e]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), DARK, [0, 0, 1], [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]); }
  // The bench round a room; the stone in a ring.
  if (k === 'room' || k === 'well') for (const w of W) if (!w.door && !(w.a[1] > 0 && w.b[1] > 0 && Math.min(Math.abs(w.a[0]), Math.abs(w.b[0])) < K.gap + 0.01 && k === 'well')) { const s = p => p.map(q => q * (R > 3.5 ? 1 - 0.52 / Math.max(Math.abs(p[0]), Math.abs(p[1])) : 1 - 0.5 / R)), c = s(w.a), d = s(w.b), y = 0.45, g = [0.2, 0]; if (k === 'room' && planOf(o).length === 4 && w.a[1] > 0 && w.b[1] > 0) continue; B.quad([w.a[0], y, w.a[1]], [w.b[0], y, w.b[1]], [d[0], y, d[1]], [c[0], y, c[1]], WOOD, [0, 1, 0], [g, g, g, g]); B.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [d[0], y, d[1]], [c[0], y, c[1]], F.low, [-c[0] - d[0], 0, -c[1] - d[1]], [O2, O2, g, g]); }
  if (k === 'ring') { const r = 1.5, n = 14; for (let i = 0; i < n; i++) { const p = (q, e, y) => [Math.sin(q / n * Math.PI * 2) * e, y, Math.cos(q / n * Math.PI * 2) * e]; B.quad(p(i, r, 0), p(i + 1, r, 0), p(i + 1, r * 0.94, 0.3), p(i, r * 0.94, 0.3), SLATE, [p(i + 0.5, 1, 0)[0], 0, p(i + 0.5, 1, 0)[2]], [[0.3, 0], [0.3, 0], [0.1, 0], [0.1, 0]]); B.tri([0, 0.3, 0], p(i, r * 0.94, 0.3), p(i + 1, r * 0.94, 0.3), 0x6d6a68, [O2, O2, O2], [0, 1, 0]); } }
  return B;
}
const O2 = [0, 0];

export function createLightworks({ scene, world, state, mirror, toast, earn, save, sound, pass }) {
  const bare = (x, z) => world.height(x, z, false), plain = new THREE.MeshLambertMaterial({ vertexColors: true }), ghost = new THREE.MeshLambertMaterial({ vertexColors: true, colorWrite: false, depthWrite: false });
  const all = WORKS.map(o => ({ o, group: null, on: false, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } })), S = () => { const s = state.lights ??= {}; s.seen ??= {}; s.all ??= {}; return s; };
  let made = false, sunUp = null, clock = 0, under = null, hued = false;
  function material(p) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, dithering: true });
    m.onBeforeCompile = function (s, r) {
      THREE.Material.prototype.onBeforeCompile.call(this, s, r); s.uniforms.glowA = p.a; s.uniforms.glowB = p.b;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 glow;\nvarying vec2 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvGlow = glow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGlow;\nuniform vec3 glowA;\nuniform vec3 glowB;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vGlow.x * glowA + vGlow.y * glowB;');
    };
    m.customProgramCacheKey = () => 'lightworks'; return m;
  }
  // The light that falls out of a door on the ground before it, laid along the ground.
  function pool(p, s) {
    const { o } = p, K = KINDS[o.k], D = o.D, n = 6, m = 8, slope = o.ramps.length > 0, far = o.k === 'field' ? 8 : o.k === 'gate' ? 4 : 5.5, P = [], C = [], I = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = j / m, w = slope ? rampHalf(K) : Math.min(K.gap, 1.9) * (1 + t * 1.3), u = lerp(-w, w, i / n), v = s * (D + 0.04 + t * far), [x, z] = o.F.out(u, v); P.push(x, world.height(x, z) + 0.05, z); const e = (1 - t) ** 2 * (1 - Math.abs(i / n * 2 - 1) ** 2.5 * (0.25 + 0.75 * Math.min(1, t * 4))); C.push(e, e, e); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const q = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); q.renderOrder = 3; return q;
  }
  function make(p) {
    const { o } = p, g = p.group = new THREE.Group(), was = world.feetAt(o.y); g.position.set(o.x, o.y, o.z); g.rotation.y = o.a;
    p.shell = shell(o, bare).mesh(plain); p.shell.castShadow = p.shell.receiveShadow = true; p.in = inside(o).mesh(material(p)); p.in.receiveShadow = !!KINDS[o.k].open; p.in.castShadow = true;      // the ceiling's underside is what keeps the sun out: a face turned to the light casts nothing
    g.add(p.shell, p.in);
    p.pools = KINDS[o.k].bare ? [] : (KINDS[o.k].both ? [1, -1] : [1]).map(s => pool(p, s)); world.feetAt(was); for (const q of p.pools) { q.matrixAutoUpdate = false; scene.add(q); }
    if (mirror !== undefined) for (const m of [g, p.shell, p.in]) m.layers.enable(mirror);
    scene.add(g); g.updateMatrixWorld(true); for (const m of [p.shell, p.in, g]) m.matrixAutoUpdate = false;
  }
  // Seen: the first time you sit in one, or come out of a passage.
  const WORDS = { room: 'The ceiling has a hole in it. After a while it hasn’t: there is only a colour, lying there.', well: 'A long way up, somebody has left a coin of sky.', ring: 'Lie back. The land goes, and the sky comes down to the edges.', field: 'No corners. No back wall. You put a hand out, to be sure.', niche: 'It looks like a wall painted one colour, till you put your arm in.', gate: 'One over there and one in the water, and the two never quite agree.', way: 'In at one colour and out at another. You never saw it change.' };
  function saw(o) {
    const s = S(); if (s.seen[o.id]) return; s.seen[o.id] = 1; const n = WORKS.filter(q => s.seen[q.id]).length;
    if (n === WORKS.length && !s.all[MAP_ID]) { s.all[MAP_ID] = 1; earn(quest(FIRST + EVERY), `${o.n}. That is every light room on ${MAPS[MAP_ID].name}, all ${n}.`); } else earn(quest(FIRST), `${o.n}. ${WORDS[o.k]} ${n} of ${WORKS.length} on this island.`);
    save();
  }
  // Sat down in one, looking where it wants you to. The stick (or J L I K) looks about a little; pushed forward, the time goes by.
  const sit = (o, [x, z, y, a]) => kit => {
    const { me, meDo } = kit, K = KINDS[o.k], first = !!K.open, [lx, lz] = [Math.sin(a), Math.cos(a)]; let t = 0, held = true, yaw = 0, tip = 0, on = 0; kit.fromHere(true); me.visible = !first;
    const rest = () => { me.visible = true; Object.assign(meDo, { sit: false, sitK: undefined, seatY: null, tip: 0, hands: null, moving: 0 }); };
    const eye = me.position.clone(), at = me.position.clone();
    return {
      name: 'light', stop: rest,
      frame(kit, dt, aim) {
        t += dt; const go = aim.a || aim.b || aim.act || aim.jump; if (go && !held && t > 0.5) { rest(); const [u, v] = o.bench ? [0, 0] : [0, o.k === 'field' ? o.D + 0.8 : o.k === 'niche' ? o.D + 0.9 : 1.6]; const [X, Z] = o.bench ? [x - lx * 0.1 + lx * 0.8, z + lz * 0.7] : o.F.out(u, v); me.position.set(X, kit.ground(X, Z), Z); kit.say(''); return false; } held = !!go;
        yaw = lerp(yaw, -((aim.rx || 0) + (aim.cam?.[0] || 0)) * 0.8, Math.min(1, dt * 3)); tip = lerp(tip, (-(aim.ry || 0) + (aim.cam?.[1] || 0)) * 0.45, Math.min(1, dt * 3));
        me.position.set(x, y - 0.5, z); me.rotation.y = a; Object.assign(meDo, { sit: true, sitK: 1, seatY: 0.5, moving: 0, air: 0, what: null, left: null, hands: null });
        if (first) { const lie = o.k === 'ring', up = lie ? 0.55 : 0.62; eye.set(x - lx * (lie ? 0.4 : 0), y + up, z - lz * (lie ? 0.4 : 0)); const e = (o.k === 'well' ? 1.24 : lie ? 0.78 : Math.atan2(K.H - 0.45 - up, Math.max(1, Math.hypot(x - o.x, z - o.z))) - 0.04) + tip, h = a + yaw; at.set(eye.x + Math.sin(h) * Math.cos(e) * 5, eye.y + Math.sin(e) * 5, eye.z + Math.cos(h) * Math.cos(e) * 5); kit.follow(eye.x, eye.y, eye.z, at, dt, true); }
        else if (o.bench) { const h = a + yaw * 0.6; kit.follow(x - Math.sin(h) * 3.1 + Math.cos(h) * 0.9, y + 1.25, z - Math.cos(h) * 3.1 - Math.sin(h) * 0.9, at.set(o.x, lerp(y + 1, o.y + 1.4, 0.7) + tip * 8, o.z), dt); }
        else { const far = o.k === 'field' ? 8 : 6.6, h = o.a + yaw, X = x + Math.sin(h) * far, Z = z + Math.cos(h) * far; kit.follow(X, Math.max(y + 0.75, kit.ground(X, Z) + 1), Z, at.set(o.x, o.y + K.H * 0.46 + tip * 5, o.z), dt); }
        const go2 = Math.max(0, ((aim.y || 0) - HOLD) / (1 - HOLD)); on += (go2 - on) * Math.min(1, dt * 2); if (on > 0.01) pass(dt * on * PASS);
        if (t > 1.2) saw(o);
        kit.say(t > 14 && on < 0.05 ? '' : `${pass.can() ? `${aim.pad ? 'Stick' : kit.fingers() ? 'Stick' : 'W'} forward lets the time go by · ` : ''}${aim.pad ? '✕' : kit.fingers() ? 'Hop' : 'Space'} gets up`); return true;
      },
    };
  };
  function here(x, z, r = 0) {
    for (const o of WORKS) {
      if (o.bench) { if (Math.hypot(o.bench[0] - x, o.bench[1] - z) < 1.7 + r) { const [bx, bz] = o.bench; return { name: o.n, say: 'sits down and looks across', label: 'sit and look across the water', play: sit(o, [bx, bz, bare(bx, bz) + 0.46, Math.atan2(o.x - bx, o.z - bz)]) }; } continue; }
      if (!o.seats.length || Math.hypot(o.x - x, o.z - z) > 9 + r) continue; const [u, v] = o.F.in(x, z); if (!insideOf(o, u, v, o.k === 'niche' || o.k === 'field' ? 1.8 : 0.2)) continue;
      const near = o.seats.map(q => [Math.hypot(q[0] - u, q[1] - v), q]).sort((a, b) => a[0] - b[0])[0]; if (near[0] > (o.k === 'ring' ? 2.6 : 2.3) + r) continue;
      const [su, sv, sa] = near[1], [X, Z] = o.F.out(su, sv), up = { room: 0.45, well: 0.45, ring: 0.3 }[o.k] ?? 0.05, lie = o.k === 'ring'; return { name: o.n, say: lie ? 'lies back and looks up' : KINDS[o.k].open ? 'sits down and looks up' : 'sits down in the light', label: lie ? 'lie back and look up' : KINDS[o.k].open ? 'sit down and look up' : 'sit down in the light', play: sit(o, [X, Z, o.y + up, o.a + sa]) };
    }
    return null;
  }
  const gone = new Map();                                // which end of a passage you came in by
  // eye: the camera; you: where you are; up: the sun's height in degrees, or null with day and night off; dark: 0 by day to 1.
  function frame(dt, { eye, you, up, dark }) {
    clock += dt; sunUp = up; made = false; under = null;
    for (const p of all) {
      const { o } = p, K = KINDS[o.k], d = Math.hypot(o.x - eye.x, o.z - eye.z); if (d < NEAR && !p.group && !made) { make(p); made = true; } if (!p.group) continue;
      const on = d < NEAR + 25; if (on !== p.on || p.group.visible !== on) { p.on = p.group.visible = on; for (const q of p.pools) q.visible = on; } if (!on) continue;
      const L = lightNow(o, up, clock); p.a.value.setRGB(...L.a); p.b.value.setRGB(...L.b); const shine = 0.34 * dark * Math.max(0, 1 - d / 200) * (K.open ? 0.8 : 1);
      p.pools.forEach((q, i) => { q.visible = shine > 0.01; const c = o.k === 'way' && i === 0 ? L.b : L.a; q.material.color.setRGB(c[0] * shine, c[1] * shine, c[2] * shine); });
      const [u, v] = o.F.in(you.x, you.z), at = !K.shut && insideOf(o, u, v, 0.1) && Math.abs(you.y - o.top(v)) < 3; if (at) under = o;
      // With you inside and the view still out behind you, the near walls are not drawn: the far ones, seen from within, are. Their shadow stays.
      const [eu, ev] = o.F.in(eye.x, eye.z), cut = at && !(insideOf(o, eu, ev, -0.02) && eye.y < o.top(ev) + K.H); p.shell.material = cut ? ghost : plain;
      if (o.k === 'way') { const end = Math.sign(v); if (at) { if (!gone.has(o)) gone.set(o, end); } else if (gone.has(o)) { if (gone.get(o) !== end && Math.abs(v) > o.D - 0.3 && Math.abs(u) < 3) saw(o); gone.delete(o); } }
    }
    // Whoever is in one has its colour on them: the light a campfire throws (sky.js), in another hue. Put back as it was on the way out.
    if (under && dark > 0.05) { const [, v] = under.F.in(you.x, you.z), L = lightNow(under, up, clock), t = under.k === 'way' ? (v / under.D + 1) / 2 : 0.15, c = L.a.map((q, i) => lerp(q, L.b[i], t)); LIGHT.wlFireHue.value.set(...c); hued = true; alsoFire([you.x, under.top(v) + Math.min(3, KINDS[under.k].H * 0.8), you.z, 1.1 * dark]); }
    else if (hued) { hued = false; LIGHT.wlFireHue.value.set(1, 0.4, 0.12); }
  }
  return { here, frame, all, WORKS, seen: o => !!state.lights?.seen?.[o.id], get under() { return under && !KINDS[under.k].bare ? under : null; }, get left() { return WORKS.length - WORKS.filter(o => state.lights?.seen?.[o.id]).length; },
    roofs: () => WORKS.filter(o => !KINDS[o.k].bare && !KINDS[o.k].shut).map(o => { const [x, z] = o.F.out(0, -o.D), y = o.y + KINDS[o.k].H - 4.5; return { a: [x, z], ya: y, yb: y, heading: o.a, len: o.D * 2, w: o.W * 2 - 1, hole: o.hole ? 1.1 : 0 }; }) };
}
