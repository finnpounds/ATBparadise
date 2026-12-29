// The light rooms (lightworks.js), drawn: what stands outside as any building does, and an inside with light lying on its plaster. No lamps of three's and no beams in the air: each corner of the inside
// carries how much of the room's two colours falls on it, and the colours follow the sun (lightNow). A ride has a whole evening along it, and swells a little where you are. Each is two or three meshes, made
// as you first come near, one a frame, and hidden far off. Nothing glows at an edge that faces the open: a mouth or a doorway is plain stone, and the light begins inside.
import * as THREE from 'three';
import { WORKS, KINDS, HOLES, VAULT, VIEWS, STEPPED, planOf, wallsOf, sizeOf, insideOf, rampHalf, lightNow, rideHues, along, beside } from './lightworks.js';
import { banksOf, bankEdge, bankAt, ringOut, ringAt, wellAt, courtAt, courtBank, moundOf, moundAt, isUnder, bankLong, WELL, COURT } from './lightroofs.js';
import { hill, turf as green, sieve, nest, glassUniforms, SIEVE_LIGHT, HOLES_MOST, faceAt } from './lighthillsMesh.js';
import { createLamps, climb } from './lampwaterMesh.js';
import { signFor } from './artSign.js';
import { alsoFire, LIGHT } from './sky.js';
import { quest } from './pay.js';
import { MAPS, MAP_ID } from './maps.js';

const NEAR = 330, FIRST = 1, EVERY = 10;               // m: how far off one is drawn; quests' worth of the first look at one, and of all of an island's
const LOOKS = { white: [0xe9e4d8, 0xe5dfd3, 0xece7dc], concrete: [0xb3b0a8, 0xa9a69f, 0xbcb9b1], earth: [0xb98a62, 0xae7f58, 0xc4966d], brick: [0x9a5a45, 0x8c4f3c, 0xa7664f], timber: [0x7d6650, 0x6f5a46, 0x8a725a], stone: [0x8f8b80, 0x7f7b71, 0x9f9b90], black: [0x3c3a3b, 0x343233, 0x464344], rust: [0x8d5536, 0x7d4a2f, 0x9a6040] };
const PLASTER = 0xb9b5ac, SLATE = 0x4a494b, WOOD = 0x8a6a48;
const HOLD = 0.35, PASS = 0.45, DRIFT = 0.012, REST = 5;   // how far the stick is pushed to let time go by, and hours a second then; hours a second it goes by itself, once you have sat this many seconds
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
  return { tri, quad, bend(f) { for (let i = 0; i < P.length; i += 9) { for (let j = i; j < i + 9; j += 3) { const q = f(P[j], P[j + 1], P[j + 2]); for (let k = 0; k < 3; k++) P[j + k] = q[k]; } e1.set(P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]); e2.set(P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]); n.crossVectors(e1, e2).normalize(); for (let j = i; j < i + 9; j += 3) N.splice(j, 3, n.x, n.y, n.z); } },
    get empty() { return !P.length; }, mesh(mat) { const g = new THREE.BufferGeometry(); for (const [k, A, m] of [['position', P, 3], ['color', C, 3], ['glow', G, 2], ['normal', N, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(A, m)); return new THREE.Mesh(g, mat); } };
}

const Z2 = [0, 0], Z4 = [Z2, Z2, Z2, Z2];
// How high its walls go at v: a court's comes down toward the front in one sweep.
const wallTop = (K, v) => K.top ? K.top(v) : K.H + (K.bare ? 0 : 0.34);

// The outside: walls in courses, a lid with the opening cut back from its edge, a foot down into the ground, a ramp, a bench.
function shell(o, land) {
  const B = gather(), K = KINDS[o.k], tones = LOOKS[o.look] ?? LOOKS.white, W = K.hill ? [] : wallsOf(o), D = sizeOf(o)[1], up = K.H + (K.bare ? 0 : 0.34), foot = o.low - o.y - 0.5, rows = o.look === 'earth' || o.look === 'timber', big = { stone: 0.55, earth: 0.36, brick: 0.3, timber: 0.28 }[o.look] ?? 0.9, lean = o.k === 'well' ? 0.86 : 1, H = K.H;
  const at = (p, y) => { const k = lerp(1, lean, Math.max(0, y / up)); return [p[0] * k, y, p[1] * k]; };
  const rise = (u, v) => bareOf(...o.F.out(u, v)) - o.y;
  const face = (a, b, y0, ya, way, plain, yb = ya) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = plain || rows && ya === yb ? 1 : Math.max(1, Math.round(l / (big * 1.7))), m = plain ? 1 : Math.max(1, Math.round((Math.max(ya, yb) - y0) / big)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], h = (t, j) => lerp(y0, lerp(ya, yb, t), j / m), A = q(i / n), C = q((i + 1) / n); B.quad(at(A, h(i / n, j)), at(C, h((i + 1) / n, j)), at(C, h((i + 1) / n, j + 1)), at(A, h(i / n, j + 1)), tones[Math.floor((rows ? rough(Math.floor((y0 + (ya - y0) * (j + 0.5) / m) / big), 5) : rough(a[0] * 3 + i + b[1], j + a[1])) * 3)], way); } };
  const turf = o.k === 'lookout' || o.k === 'nest' || o.look === 'timber' && o.k === 'room', earth = (u, v, i) => { const c = land(...o.F.out(u, v), 0.9 + 0.2 * rough(u + i, v)); return o.k === 'nest' ? green(c, o, rough(v + i, u)) : c; }, lid = i => turf ? earth(i, 0, 1) : tones[i % 2];
  for (const w of W) {
    const way = [w.A[0] + w.B[0] - w.a[0] - w.b[0], 0, w.A[1] + w.B[1] - w.a[1] - w.b[1]], S = w.door;
    face(w.A, w.B, foot, 0, way, true);
    if (o.k === 'ring') {
      if (!S) { const p = (q, t) => { const l = Math.hypot(...q), a = Math.abs(Math.atan2(q[0], q[1])), r = l + ringOut(o, a) * t, u = q[0] / l * r, v = q[1] / l * r; return [u, t ? ringAt(o, r, a, rise(u, v)) : H, v]; }; for (let i = 0; i < 5; i++) B.quad(p(w.A, i / 5), p(w.B, i / 5), p(w.B, (i + 1) / 5), p(w.A, (i + 1) / 5), earth(w.A[0], w.A[1], i), [way[0], 3, way[2]]);      // the bank
        const lip = (a, A, t) => [lerp(a[0], A[0], t), lerp(a[1], A[1], t)], c = lip(w.a, w.A, 0.14), d = lip(w.b, w.B, 0.14); B.quad([w.A[0], H, w.A[1]], [w.B[0], H, w.B[1]], [d[0], H, d[1]], [c[0], H, c[1]], earth(w.a[0], w.a[1], 9), [0, 1, 0]); B.quad([c[0], H + 0.02, c[1]], [d[0], H + 0.02, d[1]], [w.b[0], H + 0.02, w.b[1]], [w.a[0], H + 0.02, w.a[1]], tones[2], [0, 1, 0]);      // (a lip of stone along its inside, to grind)
        for (const [q, e] of [[w.A, w.a], [w.B, w.b]]) if (q[1] > 0 && Math.abs(Math.abs(q[0]) - K.front.gap) < 1e-4) for (let i = 0; i < 5; i++) { const x = p(q, i / 5), y = p(q, (i + 1) / 5); B.quad(x, y, [y[0], Math.min(foot, y[1]), y[2]], [x[0], Math.min(foot, x[1]), x[2]], earth(q[0], q[1], i + 3), [-q[0], 0, 0]); } }      // (and its two ends, by the way in)
      continue;
    }
    if (!S) { const ya = wallTop(K, w.a[1]), yb = wallTop(K, w.b[1]); face(w.A, w.B, 0, ya, way, false, yb); { const m = (p, P) => [(p[0] + P[0]) / 2, (p[1] + P[1]) / 2], c = m(w.a, w.A), d = m(w.b, w.B); B.quad(at(c, 0), at(d, 0), at(d, yb - 0.02), at(c, ya - 0.02), SLATE, way.map(q => -q)); }      // (inside the wall, turned in: a shadow is cast by faces turned from the sun, and with the inner face alone light came through at the corners. The lid has one too)
      if (K.bare) B.quad([w.A[0], ya, w.A[1]], [w.B[0], yb, w.B[1]], [w.b[0], yb, w.b[1]], [w.a[0], ya, w.a[1]], K.cove ? PLASTER : tones[2], [0, 1, 0]); }
    else if (S.head < H) { face(w.A, w.B, S.head, up, way); if (S.sill) { face(w.A, w.B, 0, S.sill, way); B.quad([w.A[0], S.sill, w.A[1]], [w.B[0], S.sill, w.B[1]], [w.b[0], S.sill, w.b[1]], [w.a[0], S.sill, w.a[1]], tones[2], [0, 1, 0]); }
      for (const [y, wy] of [[S.head, -1]]) B.quad([w.A[0], y, w.A[1]], [w.B[0], y, w.B[1]], [lerp(w.B[0], w.b[0], 0.5), y, lerp(w.B[1], w.b[1], 0.5)], [lerp(w.A[0], w.a[0], 0.5), y, lerp(w.A[1], w.a[1], 0.5)], tones[0], [0, wy, 0]); }      // the outer half of the opening is plain
    if (S && K.bare !== true || o.k === 'ring') continue;
    if (o.k === 'court' && !S) for (const [p, P] of [[w.a, w.A], [w.b, w.B]]) if (p[1] > 0 && Math.abs(Math.abs(p[0]) - K.front.gap) < 1e-4) B.quad([p[0], 0, p[1]], [P[0], 0, P[1]], [P[0], wallTop(K, p[1]), P[1]], [p[0], wallTop(K, p[1]), p[1]], PLASTER, [-p[0], 0, 0]);      // the two ends of its wall
  }
  if (K.hill) hill(B, o, land, bareOf, tones);
  else if (!K.bare) {                                       // the lid
    const R = 48, L = W.map(w => w.A.map(q => q * lean)), hole = o.hole && HOLES[o.hole], ray = t => { const s = Math.sin(t), c = Math.cos(t); let r = 0; for (let i = 0; i < L.length; i++) { const [ax, az] = L[i], [bx, bz] = L[(i + 1) % L.length], dx = bx - ax, dz = bz - az, d = s * dz - c * dx; if (Math.abs(d) < 1e-9) continue; const k = (ax * dz - az * dx) / d, m = (ax * c - az * s) / d; if (k > 0 && m > -1e-6 && m < 1 + 1e-6) r = Math.max(r, k); } return r; };
    if (!hole) L.forEach((p, i) => { const q = L[(i + 1) % L.length]; B.tri([0, up, 0], [p[0], up, p[1]], [q[0], up, q[1]], lid(0), [Z2, Z2, Z2], [0, 1, 0]); B.tri([0, up - 0.1, 0], [p[0], up - 0.1, p[1]], [q[0], up - 0.1, q[1]], SLATE, [Z2, Z2, Z2], [0, -1, 0]); });
    else { const T = [...Array.from({ length: R }, (_, i) => i / R * Math.PI * 2), ...L.map(p => (Math.atan2(p[0], p[1]) + Math.PI * 2) % (Math.PI * 2))].sort((a, b) => a - b); for (let i = 0; i < T.length; i++) { const t = T[i], u = T[(i + 1) % T.length], p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; if (Math.abs(t - u) < 1e-6) continue; const r = a => hole(a) + 0.34;
      B.quad(p(t, r(t), up), p(u, r(u), up), p(u, ray(u), up), p(t, ray(t), up), lid(i), [0, 1, 0]); B.quad(p(t, r(t), up - 0.1), p(u, r(u), up - 0.1), p(u, ray(u) - 0.02, up - 0.1), p(t, ray(t) - 0.02, up - 0.1), SLATE, [0, -1, 0]); B.quad(p(t, hole(t), H), p(u, hole(u), H), p(u, r(u), up), p(t, r(t), up), tones[2], [0, 1, 0]); } }       // cut back all round: from inside there is no edge to see
  }
  for (const r of o.ramps) {                                // the ramp
    const w = rampHalf(K), p = (u, n, drop = 0) => [u, r.y - o.y - r.fall * n - drop, r.s * (D + n)]; B.quad(p(-w, 0), p(w, 0), p(w, r.L), p(-w, r.L), tones[1], [0, 1, 0]);
    for (const s of [-1, 1]) B.quad(p(s * w, 0), p(s * w, r.L), p(s * w, r.L, 0.5), p(s * w, 0, r.fall * r.L + 0.5), tones[0], [s, 0, 0]);
  }
  if (VIEWS[o.k] || o.k === 'lamps') { const [u, v] = o.seat, bx = (y0, y1, w, d, hex) => { const q = [[-w, d], [w, d], [w, -d], [-w, -d]].map(([a, b]) => o.k === 'lamps' ? [u + b, v + a] : [u + a, v + b]); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; B.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], hex, [a[0] + b[0] - 2 * u, 0, a[1] + b[1] - 2 * v]); } B.quad(...q.map(a => [a[0], y1, a[1]]), hex, [0, 1, 0]); }; bx(0, 0.38, 0.7, 0.16, SLATE); bx(0.38, 0.46, 0.9, 0.22, WOOD); }
  if (o.k === 'nest') { const [w] = sizeOf(o), G = K.front.gap, h = K.front.head; B.bend((u, y, v) => { const k = Math.max(0, Math.min(1, (v + D) / (2 * D))), a = Math.abs(u), top = Math.min(y, up); return [a > G ? Math.sign(u) * (a - k * STEPPED.in * (Math.min(a, w) - G) / (w - G)) : u, y > h ? y - k * STEPPED.down * (top - h) / (up - h) : y, v]; }); }      // it draws in toward its window outside as it does inside, and the turf comes down with it
  // The earth thrown up against it, to ride up (lightroofs.js): a tongue of it to the roof, or all round a well's foot and a court's.
  const sheet = (n, m, p) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [p(i / n, j / m), p((i + 1) / n, j / m), p((i + 1) / n, (j + 1) / m), p(i / n, (j + 1) / m)]; if (q.every(c => c[1] < rise(c[0], c[2]) - 0.05)) continue; B.quad(...q, earth(q[2][0], q[2][2], i * 7 + j), [0, 1, 0]); } };
  for (const b of banksOf(o)) { const s = Math.sin(b.a), c = Math.cos(b.a), far = b.w + b.s; sheet(8, 7, (i, j) => { const p = lerp(-far, far, i), E = bankEdge(o, b, p), d = j * b.L, u = s * (E + d) + c * p, v = c * (E + d) - s * p; return [u, bankAt(o, b, d, p, rise(u, v)), v]; }); }
  if (o.k === 'well' && wellAt(o, o.W + WELL.lip, Math.PI, 0) > 0) { const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], end = o.W + WELL.lip, far = end + bankLong(o); sheet(30, 6, (i, j) => { const a = lerp(0.42, Math.PI * 2 - 0.42, i), r = lerp(end, far, j), [u, v] = at(a, r); return [u, wellAt(o, r, Math.min(a, Math.PI * 2 - a), rise(u, v)), v]; });
    for (let i = 0; i < 30; i++) { const a = lerp(0.42, Math.PI * 2 - 0.42, i / 30), b = lerp(0.42, Math.PI * 2 - 0.42, (i + 1) / 30), y = q => { const [u, v] = at(q, end); return wellAt(o, end, Math.min(q, Math.PI * 2 - q), rise(u, v)) + 0.02; }, P = (q, r, dy = 0) => { const [u, v] = at(q, r); return [u, y(q) - dy, v]; }; B.quad(P(a, o.W - 0.3), P(b, o.W - 0.3), P(b, end), P(a, end), tones[i % 3], [0, 1, 0]); } }      // the stone at its head
  if (o.k === 'court' && courtAt(o, o.W, -o.W, 0) > 0) { const a0 = Math.atan2(K.front.gap, Math.sqrt((o.W - K.T) ** 2 - K.front.gap ** 2)) + 0.02; sheet(28, 6, (i, j) => { const a = lerp(a0, Math.PI * 2 - a0, i), s = Math.sin(a), c = Math.cos(a), r = o.W + 0.01 + (j < 0.2 ? j * 6 * COURT.shelf : COURT.shelf + (j * 6 - 1) / 5 * Math.max(0.9, courtBank(c * o.W) * COURT.run * bankLong(o))), u = s * r, v = c * r; return [u, courtAt(o, r, c * o.W, rise(u, v)), v]; }); }
  return B;
}

// The inside. Each height of its walls: [y, how much of `a`, how much of `b`]. A lookout's and a shore's are brightest round the window, a court's at the foot of its one tall wall.
function inside(o) {
  const B = gather(), K = KINDS[o.k], W = wallsOf(o), H = K.H, L0 = planOf(o), R = Math.max(...L0.map(p => Math.hypot(...p))), k = o.k, lean = k === 'well' ? 0.86 : 1, sc = y => lerp(1, lean, Math.max(0, y / (H + 0.34))), D = Math.max(...L0.map(p => p[1])), wide = VIEWS[k];
  const F = {
    room: { wall: [[0, 0.02, 0.02], [1.18, 0.1, 0.02], [1.2, 0.95, 0.1], [2, 0.72, 0.12], [2.9, 0.56, 0.16], [H, 0.46, 0.2]], low: WOOD, ceil: r => [lerp(0.4, 0.46, r), lerp(0.3, 0.2, r)], floor: 0.05 },
    well: { wall: [[0, 0.06, 0], [1.18, 0.1, 0], [1.2, 0.8, 0], [2.6, 0.62, 0.06], [4.4, 0.36, 0.22], [6.4, 0.16, 0.46], [H, 0.04, 0.72]], low: SLATE, ceil: () => [0.02, 0.8], floor: 0.05 },
    ring: { wall: [[0, 0.8, 0.05], [0.35, 0.66, 0.1], [0.9, 0.4, 0.2], [1.5, 0.22, 0.24], [H, 0.12, 0.24]], floor: 0.06 },
    court: { wall: [[0, 0.8, 0], [0.08, 0.84, 0], [0.3, 0.84, 0.01], [0.65, 0.76, 0.03], [1.05, 0.66, 0.05], [1.8, 0.48, 0.1], [2.8, 0.3, 0.17], [4, 0.15, 0.23], [H, 0.05, 0.26]], floor: 0.16 },
    lookout: { wall: [[0, 0.16, 0.05], [0.5, 0.42, 0.08], [1.6, 0.62, 0.1], [2.5, 0.66, 0.16], [H, 0.6, 0.24]], ceil: () => [0.56, 0.26], floor: 0.08 },
    shore: { wall: [[0, 0.14, 0.05], [0.4, 0.36, 0.1], [1.4, 0.52, 0.14], [2.1, 0.6, 0.2], [H, 0.6, 0.26]], ceil: () => [0.5, 0.34], floor: 0.1 },
  }[k];
  // Toward the window there is more of it, toward the door less; a court's side walls lose it as they come forward.
  const lit = ([a, b], v) => { if (k === 'court') { const t = Math.max(0, (v + D) / (2 * D)), q = (1 - t) ** 1.5; return [a * q, b * q]; } if (wide) { const t = Math.max(0, Math.min(1, (v / D + 1) / 2)), q = lerp(0.34, 1, t ** 1.4); return [a * q, b * q]; } return [a, b]; };
  const pt = (p, y) => { const c = K.cove && y < K.cove ? K.cove * (1 - Math.sqrt(1 - (1 - y / K.cove) ** 2)) : 0, q = sc(y) * (1 - c / R); return [p[0] * q, y, p[1] * q]; }, cut = wide ? 6 : 1, look = PLASTER;
  for (const w of W) {
    const m = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2], way = [-m[0], 0, -m[1]], S = w.door, run = !S && wide ? cut : 1;
    for (let i = 0; i < run; i++) { const a = [lerp(w.a[0], w.b[0], i / run), lerp(w.a[1], w.b[1], i / run)], b = [lerp(w.a[0], w.b[0], (i + 1) / run), lerp(w.a[1], w.b[1], (i + 1) / run)], ta = K.top ? wallTop(K, a[1]) / H : 1, tb = K.top ? wallTop(K, b[1]) / H : 1;
      for (let j = 1; j < F.wall.length; j++) { const [ya, ...ga] = F.wall[j - 1], [yb, ...gb] = F.wall[j], bands = []; if (!S) bands.push([ya, yb]); else { if (S.sill && ya < S.sill) bands.push([ya, Math.min(yb, S.sill)]); if (yb > S.head) bands.push([Math.max(ya, S.head), yb]); }
        for (const [y0, y1] of bands) { if (y1 - y0 < 1e-3) continue; const g = y => { const t = (y - ya) / (yb - ya); return ga.map((q, n) => lerp(q, gb[n], t)); }, g0 = g(y0), g1 = g(y1);
          B.quad(pt(a, y0 * ta), pt(b, y0 * tb), pt(b, y1 * tb), pt(a, y1 * ta), F.low && y1 <= 1.2 ? F.low : look, way, [lit(g0, a[1]), lit(g0, b[1]), lit(g1, b[1]), lit(g1, a[1])]); } } }
    // Round an opening: the inner half of how thick the wall is has the light on it, and the outer half none, so that nothing shines from outside.
    if (S && S.head < H) { const h = (p, P) => [lerp(p[0], P[0], 0.5), lerp(p[1], P[1], 0.5)], c = h(w.a, w.A), d = h(w.b, w.B), g = w.a[1] > 0 && wide ? [0.6, 0.2] : [0.18, 0.04]; B.quad(pt(w.a, S.head), pt(w.b, S.head), [d[0], S.head, d[1]], [c[0], S.head, c[1]], look, [0, -1, 0], [g, g, Z2, Z2]); if (S.sill) B.quad(pt(w.a, S.sill), pt(w.b, S.sill), pt(w.B, S.sill), pt(w.A, S.sill), look, [0, 1, 0], [[g[0] * 0.5, g[1] * 0.5], [g[0] * 0.5, g[1] * 0.5], Z2, Z2]); }
    if (!S && k !== 'court') for (const [p, P] of [[w.a, w.A], [w.b, w.B]]) { const e = W.find(e => e.door && (Math.hypot(e.a[0] - p[0], e.a[1] - p[1]) < 1e-6 || Math.hypot(e.b[0] - p[0], e.b[1] - p[1]) < 1e-6)); if (!e || Math.abs(Math.abs(p[0]) - e.door.gap) > 1e-4) continue; const y0 = e.door.sill ?? 0, y1 = Math.min(e.door.head, H), s = -Math.sign(p[0]), h = [lerp(p[0], P[0], 0.5), lerp(p[1], P[1], 0.5)], g = p[1] > 0 && wide ? [0.62, 0.2] : [0.2, 0.04]; B.quad([p[0], y0, p[1]], [h[0], y0, h[1]], [h[0], y1, h[1]], [p[0], y1, p[1]], look, [s, 0, 0], [g, Z2, Z2, g]); B.quad([h[0], y0, h[1]], [P[0], y0, P[1]], [P[0], y1, P[1]], [h[0], y1, h[1]], look, [s, 0, 0], Z4); }
    // The floor, out through the doorway too.
    if (K.cove) { const n = 6, f = 0.012, at = (p, t) => [p[0] * t, f, p[1] * t], g = (p, t) => S ? Z2 : lit([0.8 * Math.max(0, t) ** 2.2, 0], p[1] * t), e = S ? 1 : 1 - K.cove / R; for (let i = 0; i < n; i++) { const t = e * i / n, u = e * (i + 1) / n; B.quad(at(w.a, t), at(w.b, t), at(w.b, u), at(w.a, u), PLASTER, [0, 1, 0], [g(w.a, i / n), g(w.b, i / n), g(w.b, (i + 1) / n), g(w.a, (i + 1) / n)]); } if (S) B.quad(at(w.a, 1), at(w.b, 1), [w.B[0], f, w.B[1]], [w.A[0], f, w.A[1]], PLASTER, [0, 1, 0]); }      // its floor is the wall's own plaster, and as bright where they meet
    else { const g = [F.floor, 0], f = 0.012; B.tri([0, f, 0], [w.a[0], f, w.a[1]], [w.b[0], f, w.b[1]], SLATE, [lit(g, 0), lit(g, w.a[1]), lit(g, w.b[1])], [0, 1, 0]); if (S && !S.sill) B.quad([w.a[0], f, w.a[1]], [w.b[0], f, w.b[1]], [w.B[0], f, w.B[1]], [w.A[0], f, w.A[1]], SLATE, [0, 1, 0]); }
  }
  // The ceiling, up to the opening's edge.
  if (F.ceil) { const L = W.map(w => w.a.map(q => q * sc(H))), hole = o.hole && HOLES[o.hole], top = p => [p[0], H, p[1]];
    L.forEach((p, i) => { const q = L[(i + 1) % L.length], N = hole ? 12 : 4; for (let n = 0; n < N; n++) { const a = [lerp(p[0], q[0], n / N), lerp(p[1], q[1], n / N)], b = [lerp(p[0], q[0], (n + 1) / N), lerp(p[1], q[1], (n + 1) / N)], rim = e => { if (!hole) return [0, 0]; const t = Math.atan2(e[0], e[1]), r = hole(t); return [Math.sin(t) * r, Math.cos(t) * r]; }, c = rim(a), d = rim(b); for (let j = 0; j < 3; j++) { const e = (x, y, t) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t)], g0 = F.ceil(1 - j / 3), g1 = F.ceil(1 - (j + 1) / 3), P = [e(a, c, j / 3), e(b, d, j / 3), e(b, d, (j + 1) / 3), e(a, c, (j + 1) / 3)]; B.quad(...P.map(top), look, [0, -1, 0], [lit(g0, P[0][1]), lit(g0, P[1][1]), lit(g1, P[2][1]), lit(g1, P[3][1])]); } } }); }
  // The bench round a room; the stone in a ring; the slot the light comes up out of in a court.
  if (k === 'room' || k === 'well') for (const w of W) if (!w.door && !(w.a[1] > 0 && w.b[1] > 0 && (k === 'room' && L0.length === 4 || Math.min(Math.abs(w.a[0]), Math.abs(w.b[0])) < K.front.gap + 0.01))) { const s = p => p.map(q => q * (R > 3.5 ? 1 - 0.52 / Math.max(Math.abs(p[0]), Math.abs(p[1])) : 1 - 0.5 / R)), c = s(w.a), d = s(w.b), y = 0.45, g = [0.2, 0]; B.quad([w.a[0], y, w.a[1]], [w.b[0], y, w.b[1]], [d[0], y, d[1]], [c[0], y, c[1]], WOOD, [0, 1, 0], [g, g, g, g]); B.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [d[0], y, d[1]], [c[0], y, c[1]], F.low, [-c[0] - d[0], 0, -c[1] - d[1]], [Z2, Z2, g, g]); }
  if (k === 'ring') { const r = 1.5, n = 14; for (let i = 0; i < n; i++) { const p = (q, e, y) => [Math.sin(q / n * Math.PI * 2) * e, y, Math.cos(q / n * Math.PI * 2) * e]; B.quad(p(i, r, 0), p(i + 1, r, 0), p(i + 1, r * 0.94, 0.3), p(i, r * 0.94, 0.3), SLATE, [p(i + 0.5, 1, 0)[0], 0, p(i + 0.5, 1, 0)[2]], [[0.3, 0], [0.3, 0], [0.1, 0], [0.1, 0]]); B.tri([0, 0.3, 0], p(i, r * 0.94, 0.3), p(i + 1, r * 0.94, 0.3), 0x6d6a68, [Z2, Z2, Z2], [0, 1, 0]); } }
  return B;
}

// Glass over what is open in a roof, so that whoever is up there rides over it. It is only to be seen from above: from inside the sky is as it was, with no edge and nothing before it.
function pane(o) {
  const B = gather(), K = KINDS[o.k], Z = [Z2, Z2, Z2];
  if (o.k === 'ride') { const y = VAULT.H + VAULT.T - 0.05; for (let i = 0; i + 1 < o.S.length; i++) { const c = (q, e) => { const [x, z] = beside(q, e * VAULT.slit); return [x - o.x, q.y + y - o.y, z - o.z]; }, p = o.S[i], q = o.S[i + 1]; B.quad(c(p, -1), c(p, 1), c(q, 1), c(q, -1), 0xffffff, [0, 1, 0]); } }
  else if (o.hole && !K.bare && o.k !== 'well') { const r = HOLES[o.hole], y = K.H + 0.32, n = 32, c = i => { const t = i / n * Math.PI * 2, q = r(t) + 0.33; return [Math.sin(t) * q, y, Math.cos(t) * q]; }; for (let i = 0; i < n; i++) B.tri([0, y, 0], c(i), c(i + 1), 0xffffff, Z, [0, 1, 0]); }
  return B;
}

// A ride: the vault outside and in, and the light on the ground. Its places are the world's, less where it stands; `glow` is how much light, and how far along.
const ARC = 7;
function vault(o, tone, land) {
  const S = o.S, n = S.length, rows = o.look === 'earth' || o.look === 'timber', out = gather(), inn = gather(), floor = gather(), top = VAULT.H, sl = VAULT.slit;
  // One side's curve from its foot to the slit: steep off the bank, then over.
  const pt = (q, k, t, more) => { const e = k ? 1 : -1, w = q.w[k] + more, a = t * Math.PI / 2, u = sl + (w - sl) * Math.cos(a) ** 0.75, foot = Math.min(q.g[k], q.y + 1.7) - q.y - (more ? 0.8 : 0.15), y = foot + (top + more - foot) * Math.sin(a) ** 0.92, [x, z] = beside(q, e * u); return [x - o.x, q.y + y - o.y, z - o.z]; };
  const near = q => { const m = (n - 1) * Math.min(q.s, 1 - q.s), t = Math.max(0, Math.min(1, (m - VAULT.plain) / 7)); return t * t * (3 - 2 * t); };
  for (let i = 0; i + 1 < n; i++) { const p = S[i], q = S[i + 1]; for (const k of [0, 1]) {
    const e = k ? 1 : -1, r = [Math.cos(p.h) * e, 0, -Math.sin(p.h) * e];
    for (let j = 0; j < ARC; j++) { const t = j / ARC, u = (j + 1) / ARC, slope = Math.sin((t + u) * Math.PI / 4), g = (s, t) => [near(s) * lerp(0.95, 0.5, Math.sin(t * Math.PI)) * (t > 0.99 ? 0.75 : 1), s.s], hex = tone[Math.floor((rows ? rough(k * 7 + j, 3) : rough(Math.floor(i / 3) + k * 40, j)) * 3)];
      out.quad(pt(p, k, t, VAULT.T), pt(q, k, t, VAULT.T), pt(q, k, u, VAULT.T), pt(p, k, u, VAULT.T), hex, [r[0] * (1 - slope), slope + 0.05, r[2] * (1 - slope)]);
      inn.quad(pt(p, k, t, 0), pt(q, k, t, 0), pt(q, k, u, 0), pt(p, k, u, 0), PLASTER, [-r[0] * (1 - slope), -slope - 0.05, -r[2] * (1 - slope)], [g(p, t), g(q, t), g(q, u), g(p, u)]); }
    out.quad(pt(p, k, 1, 0), pt(q, k, 1, 0), pt(q, k, 1, VAULT.T), pt(p, k, 1, VAULT.T), tone[2], [-r[0], 0, -r[2]]);
    for (let j = 0; j < 6; j++) { const f = (s, t) => { const u = s.w[k] * t * 0.93, [x, z] = beside(s, e * u); return [x - o.x, bareOf(x, z) + 0.08 - o.y, z - o.z]; }, g = (s, t) => [near(s) * (0.2 + 0.7 * t * (1 - t)), s.s]; floor.quad(f(p, j / 6), f(q, j / 6), f(q, (j + 1) / 6), f(p, (j + 1) / 6), 0xffffff, [0, 1, 0], [g(p, j / 6), g(q, j / 6), g(q, (j + 1) / 6), g(p, (j + 1) / 6)]); }
  } }
  // The earth thrown up against it on both sides, nearly to the slit: from outside it is a rise in the ground that the trail goes into. Its foot wanders in and out.
  const M = 5, hill = (i, k, t) => { const q = S[i], m = moundOf(o, i, k), [x, z] = beside(q, (k ? 1 : -1) * lerp(m.from, m.to, t)); return [x - o.x, q.y + moundAt(m, t, bareOf(x, z) - q.y) - o.y, z - o.z]; };      // (it runs out toward each mouth, so that the arch stands clear of it)
  for (let i = 0; i + 1 < n; i++) for (const k of [0, 1]) for (let j = 0; j < M; j++) { const P = [hill(i, k, j / M), hill(i + 1, k, j / M), hill(i + 1, k, (j + 1) / M), hill(i, k, (j + 1) / M)], c = P[3]; out.quad(...P, land(c[0] + o.x, c[2] + o.z, 0.9 + 0.2 * rough(i >> 1, j + k * 9)), [0, 1, 0]); }
  for (const [i, s] of [[0, -1], [n - 1, 1]]) for (const k of [0, 1]) for (let j = 0; j < M; j++) { const q = S[i], a = hill(i, k, j / M), b = hill(i, k, (j + 1) / M), low = p => [p[0], bareOf(p[0] + o.x, p[2] + o.z) - o.y - 0.4, p[2]]; out.quad(a, b, low(b), low(a), tone[0], [Math.sin(q.h) * s, 0, Math.cos(q.h) * s]); }      // cut off at its mouths, and faced with stone
  for (const [q, s] of [[S[0], -1], [S[n - 1], 1]]) for (const k of [0, 1]) for (let j = 0; j < ARC; j++) out.quad(pt(q, k, j / ARC, 0), pt(q, k, j / ARC, VAULT.T), pt(q, k, (j + 1) / ARC, VAULT.T), pt(q, k, (j + 1) / ARC, 0), tone[2], [Math.sin(q.h) * s, 0, Math.cos(q.h) * s]);      // the thickness of its mouths
  return [out, inn, floor];
}
let bareOf = null;


export function createLightworks({ scene, world, state, mirror, toast, earn, save, sound, pass, tint }) {
  const tone = new THREE.Color(), land = (x, z, k) => { tint(x, z, world.height(x, z, false), tone); return tone.multiplyScalar(k).getHex(); };      // the colour of the ground there
  bareOf = (x, z) => world.height(x, z, false);
  const plain = new THREE.MeshLambertMaterial({ vertexColors: true }), ghost = new THREE.MeshLambertMaterial({ vertexColors: true, colorWrite: false, depthWrite: false }), col = () => ({ value: new THREE.Color() });
  const glazing = new THREE.MeshLambertMaterial({ color: 0xd6e8ee, transparent: true, opacity: 0.2, depthWrite: false });
  const all = WORKS.map(o => ({ o, group: null, on: false, a: col(), b: col(), c: col(), d: col(), you: { value: -9 }, dark: { value: 0 } })), S = () => { const s = state.lights ??= {}; s.seen ??= {}; s.all ??= {}; return s; };
  let made = false, clock = 0, gloom = 0, under = null, hued = false;
  // Lit by the world as anything is, and by its own colours besides. ride: four of them along it, and a swell of light that goes with you. ground: only the light, laid on the trail.
  function material(p, ride, ground) {
    const m = ground ? new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }) : new THREE.MeshLambertMaterial({ vertexColors: true, dithering: true });
    const hue = ride ? 'float s3 = vGlow.y * 3.0; vec3 lit = mix( mix( glowA, glowB, smoothstep( 0.0, 1.0, s3 ) ), mix( glowC, glowD, smoothstep( 2.0, 3.0, s3 ) ), smoothstep( 1.0, 2.0, s3 ) ) * vGlow.x * ( 0.86 + 0.5 * exp( -pow( ( vGlow.y - you ) * 7.0, 2.0 ) ) );' : 'vec3 lit = vGlow.x * glowA + vGlow.y * glowB;';
    const glass = p.o.k === 'sieve' && Object.assign(p, { shine: { value: 0 }, sunAt: { value: new THREE.Vector3(0, 1, 0) } }) && { ...glassUniforms(p.o), shine: p.shine, glassSun: p.sunAt };
    m.onBeforeCompile = function (s, r) {
      THREE.Material.prototype.onBeforeCompile.call(this, s, r); Object.assign(s.uniforms, { glowA: p.a, glowB: p.b, glowC: p.c, glowD: p.d, you: p.you, glowDark: p.dark }, glass || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 glow;\nvarying vec2 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvGlow = glow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGlow;\nuniform vec3 glowA;\nuniform vec3 glowB;\nuniform vec3 glowC;\nuniform vec3 glowD;\nuniform float you;\nuniform float glowDark;')
        .replace(ground ? '#include <color_fragment>' : '#include <emissivemap_fragment>', ground ? `{ ${hue} diffuseColor.rgb = lit * glowDark; }` : `#include <emissivemap_fragment>\n\t{ ${hue} totalEmissiveRadiance += lit; }${glass ? SIEVE_LIGHT : ''}`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\treflectedLight.directDiffuse *= vec3( 2.3, 2.1, 1.8 );');      // where the sun gets in it lies there bright, a square of it going round the walls all day
      if (glass) { s.vertexShader = s.vertexShader.replace('attribute vec2 glow;', 'attribute vec2 glow;\nvarying vec3 vAt;\nvarying vec3 vNo;').replace('vGlow = glow;', 'vGlow = glow; vAt = position; vNo = normal;'); s.fragmentShader = s.fragmentShader.replace('varying vec2 vGlow;', `varying vec2 vGlow;\nvarying vec3 vAt;\nvarying vec3 vNo;\nuniform vec4 glassAt[ ${HOLES_MOST} ];\nuniform vec3 glassTint[ ${HOLES_MOST} ];\nuniform vec3 glassSun;\nuniform float shine;`); }
    };
    m.customProgramCacheKey = () => `lightworks${ride ? 1 : 0}${ground ? 1 : 0}${glass ? 'glass' : ''}`; return m;
  }
  // The little light that falls out of a door on the ground before it, laid along the ground.
  function pool(p) {
    const { o } = p, K = KINDS[o.k], s = K.in, n = 6, m = 8, P = [], C = [], I = [];
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = j / m, w = o.ramps.length ? rampHalf(K) : (s > 0 ? K.front : K.back).gap * (1 + t), u = lerp(-w, w, i / n), v = s * (o.D + 0.04 + t * 4), [x, z] = o.F.out(u, v); P.push(x, world.height(x, z) + 0.05, z); const e = (1 - t) ** 2 * (1 - Math.abs(i / n * 2 - 1) ** 2); C.push(e, e, e); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const q = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); q.renderOrder = 3; return q;
  }
  const insideOfHill = o => { const B = gather(); (o.k === 'sieve' ? sieve : nest)(B, o); return B; };
  function make(p) {
    const { o } = p, g = p.group = new THREE.Group(), was = world.feetAt(o.y), ride = o.k === 'ride'; g.position.set(o.x, o.y, o.z); if (!ride) g.rotation.y = o.a;
    const [out, inn, floor] = ride ? vault(o, LOOKS[o.look] ?? LOOKS.white, land) : [shell(o, land), o.k === 'lamps' ? null : o.k === 'sieve' || o.k === 'nest' ? insideOfHill(o) : inside(o)]; p.shell = out.mesh(plain); if (inn) p.in = inn.mesh(material(p, ride)); else { p.lamps = createLamps(o, faceAt(o), world); p.in = p.lamps.group; } p.shell.castShadow = p.shell.receiveShadow = true; if (inn) p.in.castShadow = p.in.receiveShadow = true;      // (the ceiling's underside is what keeps the sun out: a face turned to the light casts nothing)
    g.add(p.shell, p.in); { const q = pane(o); if (!q.empty) { p.pane = q.mesh(glazing); p.pane.renderOrder = 4; g.add(p.pane); } } p.pools = []; if (ride) { p.floor = floor.mesh(material(p, true, true)); p.floor.renderOrder = 3; g.add(p.floor); } else if (o.k === 'room' || o.k === 'well') { p.pools = [pool(p)]; p.pools[0].matrixAutoUpdate = false; scene.add(p.pools[0]); }
    world.feetAt(was); if (mirror !== undefined) for (const m of [g, p.shell, p.in]) m.layers.enable(mirror);
    scene.add(g); g.updateMatrixWorld(true); g.traverse(m => { m.matrixAutoUpdate = false; });
  }
  // Seen: the first time you sit in one, or come out of the far end of a ride.
  const WORDS = { room: 'The ceiling has a hole in it. After a while it hasn’t: there is only a colour, lying there.', well: 'A long way up, somebody has left a coin of sky.', ring: 'Lie back. The land goes, and the sky comes down to the edges.', court: 'A wall, and the sky over it. You couldn’t say which one changed.', lookout: 'Only the walls change colour. You’d swear it was the hills.', shore: 'The water does most of it. The room just keeps you company.', nest: 'Four steps in, and four hours later at the far end.', sieve: 'Somebody has let the sun in a coin at a time.', lamps: 'They hang as high as the hills do. It’s the island, in the dark, and the water has it twice.', ride: 'A whole evening, end to end, before you’d got your breath.' };
  function saw(o) {
    const s = S(); if (s.seen[o.id]) return; s.seen[o.id] = 1; const n = WORKS.filter(q => s.seen[q.id]).length;
    if (n === WORKS.length && !s.all[MAP_ID]) { s.all[MAP_ID] = 1; earn(quest(FIRST + EVERY), `${o.n}. That is every light room on ${MAPS[MAP_ID].name}, all ${n}.`); } else earn(quest(FIRST), `${o.n}. ${WORDS[o.k]} ${n} of ${WORKS.length} on this island.`);
    save();
  }
  // Sat down in one, at the spot it is made for. The camera goes to that view; then you look about as you like, and the time goes by, slowly by itself and faster with the stick pushed forward.
  const sit = (o, [x, z, y, a]) => kit => {
    const { me, meDo } = kit, K = KINDS[o.k], view = VIEWS[o.k], both = !!view || o.k === 'lamps', [lx, lz] = [Math.sin(a), Math.cos(a)]; let t = 0, held = true, r3 = true, done = false, yaw = 0, tip = 0, on = 0, set = false, back = 0, first = !both || kit.first; kit.fromHere(true); me.visible = !first;   // both: seen from out behind you or with your own eyes, as you like (R3); the rest are only for looking up from
    const rest = () => { me.visible = true; Object.assign(meDo, { sit: false, sitK: undefined, seatY: null, tip: 0, hands: null, moving: 0 }); }, eye = me.position.clone(), at = me.position.clone();
    const lie = o.k === 'ring', up = lie ? 0.55 : 0.62, level = both ? 0 : o.k === 'sieve' ? 0.02 : o.k === 'well' ? 1.24 : lie ? 0.78 : Math.atan2(K.H - 0.45 - up, Math.max(1, Math.hypot(x - o.x, z - o.z))) - 0.04;
    const place = () => { if (first) eye.set(x - lx * (lie ? 0.4 : 0), y + up, z - lz * (lie ? 0.4 : 0)); else { const [X, Z] = view ? o.F.out(0, view[0]) : o.F.out(-1.9, 0); eye.set(X, o.y + (view?.[1] ?? 1.5), Z); } }; place();
    return {
      name: 'light', views: both, stop: rest, up() { done = true; },
      frame(kit, dt, aim) {
        t += dt; const go = aim.a || aim.b || aim.act || aim.jump; if (done || go && !held && t > 0.5) { rest(); const [X, Z] = o.F.out(...{ room: [0, 0], well: [0, 0], ring: [0, 2.2], court: [0, 2.4], lookout: [0, -0.4], shore: [0, -0.4], nest: [0, -2.4], sieve: [0, -1], lamps: [0, 0] }[o.k]); me.position.set(X, kit.ground(X, Z), Z); kit.say(''); return false; } held = !!go;
        if (both && aim.r3 && !r3 && t > 0.5) { kit.first = first = !first; kit.glide(); place(); set = true; back = 0.12; } r3 = !!aim.r3; if ((back -= dt) <= 0) me.visible = !first;      // (you are seen again once the view is out of your head)
        yaw -= ((aim.rx || 0) + (aim.cam?.[0] || 0)) * dt * 1.5; tip = Math.max(-0.6 - level, Math.min(1.45 - level, tip + (-(aim.ry || 0) + (aim.cam?.[1] || 0)) * dt * 1.1));
        me.position.set(x, y - 0.5, z); me.rotation.y = a; Object.assign(meDo, { sit: true, sitK: 1, seatY: 0.5, moving: 0, air: 0, what: null, left: null, hands: null });
        const e = level + tip + (!both ? 0 : o.k === 'court' ? 0.09 : 0.01), h = a + yaw; at.set(eye.x + Math.sin(h) * Math.cos(e) * 9, eye.y + Math.sin(e) * 9, eye.z + Math.cos(h) * Math.cos(e) * 9); kit.follow(eye.x, eye.y, eye.z, at, dt, set || t > 2.5);
        const push = Math.max(0, ((aim.y || 0) - HOLD) / (1 - HOLD)); on += (push - on) * Math.min(1, dt * 2); if (pass.can()) pass(dt * (on * PASS + (t > REST ? DRIFT : 0)));
        if (t > 1.2) saw(o);
        kit.say(t > 12 && on < 0.05 ? '' : `${aim.pad ? 'Right stick looks about' : kit.fingers() ? 'Drag to look about' : 'J, L, I and K look about'} · ${pass.can() ? `${aim.pad || kit.fingers() ? 'Stick' : 'W'} forward lets the time go by · ` : ''}${both ? `${aim.pad ? 'R3' : kit.fingers() ? 'View' : 'C'} ${first ? 'third' : 'first'} person · ` : ''}${aim.pad ? '△' : kit.fingers() ? 'Act' : 'E'} gets up`); return true;
      },
    };
  };
  function here(x, z, r = 0) {
    for (const o of WORKS) {
      if (o.k === 'ride' || Math.hypot(o.x - x, o.z - z) > 9 + r) continue; const [u, v] = o.F.in(x, z); if (!insideOf(o, u, v, o.k === 'court' ? 0.8 : 0.2)) continue;
      const [su, sv, sa] = o.seat;
      const [X, Z] = o.F.out(su, sv), lie = o.k === 'ring', at = VIEWS[o.k] || KINDS[o.k].hill ? 'and look' : 'and look up', w = lie ? `lie back ${at}` : `sit down ${at}`; return { name: o.n, afoot: true, say: lie ? 'lies back and looks up' : VIEWS[o.k] || KINDS[o.k].hill ? 'sits down and looks' : 'sits down and looks up', label: w, play: sit(o, [X, Z, o.y + (lie ? 0.3 : 0.45), o.a + sa]) };
    }
    return null;
  }
  // The little sign outside each (artSign.js; Finn, 2026-12-28: "the art installations should have little signs"): beside the way in, turned to whoever comes, never in the view from the seat.
  const MADE = { room: 'Plaster, wood, an opening', well: 'Stone and height', ring: 'Earth, turf, one stone', court: 'Plaster on a curve', lookout: 'Plaster, turf, a window', shore: 'Plaster, a window, the water', nest: 'Plaster in four steps, turf', sieve: 'Coloured glass under turf', lamps: 'Paper lamps, still water, a hill', ride: 'A vault, earth, your own speed' };
  const ASK = { room: 'Sit down. Look up.', well: 'Sit down. Look up.', ring: 'Lie back.', court: 'Stay for the evening.', lookout: 'Stay for the evening.', shore: 'Stay for the evening.', nest: 'Stay for the evening.', sieve: 'Best with the sun out.', lamps: 'Go slowly.', ride: 'Don’t brake.' };
  function signAt(p) {
    const { o } = p, K = KINDS[o.k], G = signFor({ title: o.n, by: '', of: MADE[o.k], line: ASK[o.k] }); let x, z, a;
    if (o.k === 'ride') { const q = o.S[0]; [x, z] = beside(q, q.w[1] + VAULT.T + 0.5); x -= Math.sin(q.h) * 1.2; z -= Math.cos(q.h) * 1.2; a = q.h + Math.PI; }
    else { const s = K.in, u = K.hill ? K.front.gap + 1.9 : o.k === 'court' ? K.front.gap + 1.1 : rampHalf(K) + 0.7, v = K.hill ? K.hill.r + 0.2 : o.D + 1; [x, z] = o.F.out(u, s * v); a = o.a + (s > 0 ? 0 : Math.PI); }
    G.position.set(x, bareOf(x, z), z); G.rotation.y = a; scene.add(G); G.updateMatrixWorld(true); G.traverse(m => { m.matrixAutoUpdate = false; }); return G;
  }
  const gone = new Map();                                // which end of a ride you came in by
  // eye: the camera; you: where you are; up: the sun's height in degrees, or null with day and night off; dark: 0 by day to 1.
  function frame(dt, { eye, you, up, dark, sun = 0 }) {
    clock += dt; made = false; let dim = 0; under = null; let tint = null;
    for (const p of all) {
      const { o } = p, d = Math.hypot(o.x - eye.x, o.z - eye.z); if (d < NEAR && !p.group && !made) { make(p); made = true; } if (!p.group) continue;
      if (d < 70 && !p.sign && !made) { p.sign = signAt(p); made = true; } else if (d > 90 && p.sign) { p.sign.userData.take(); p.sign = null; }
      const on = d < NEAR + 25; if (on !== p.on || p.group.visible !== on) { p.on = p.group.visible = on; for (const q of p.pools) q.visible = on; } if (!on) continue;
      if (o.k === 'ride') {
        const L = rideHues(o, up); [p.a, p.b, p.c, p.d].forEach((c, i) => c.value.setRGB(...L[i])); p.dark.value = 0.1 + 0.3 * dark;
        const w = along(o, you.x, you.z), q = w && o.S[w.i], at = !!w && !w.past && Math.abs(w.u) < q.w[w.u > 0 ? 1 : 0] + 0.1 && Math.abs(you.y - q.y) < 5 && isUnder(o, you.x, you.z, you.y); p.you.value = at ? lerp(p.you.value < 0 ? w.s : p.you.value, w.s, Math.min(1, dt * 12)) : -9; p.shell.material = at ? ghost : plain;
        if (at) { under = o; const i = Math.min(2, Math.floor(w.s * 3)), m = Math.min(1, Math.min(w.i, o.S.length - 1 - w.i) / 9); tint = [L[i].map((c, k) => lerp(c, L[i + 1][k], w.s * 3 - i)), 1.2 * m, q.y + 3.2]; if (!gone.has(o)) gone.set(o, w.s < 0.5 ? 0 : 1); }
        else if (gone.has(o)) { if (w?.past && (w.s < 0.5 ? 0 : 1) !== gone.get(o)) saw(o); if (!w || w.past) gone.delete(o); }
        continue;
      }
      const K = KINDS[o.k], L = lightNow(o, up, clock); p.a.value.setRGB(...L.a); p.b.value.setRGB(...L.b); const shine = 0.2 * dark * Math.max(0, 1 - d / 160);
      for (const q of p.pools) { q.visible = shine > 0.01; q.material.color.setRGB(L.a[0] * shine, L.a[1] * shine, L.a[2] * shine); }
      if (p.shine) { p.shine.value = Math.min(1.1, sun / 2.2) + 0.25 * Math.min(1, dark * 1.2); const w = LIGHT.wlSun.value, s = Math.sin(o.a), c = Math.cos(o.a); p.sunAt.value.set(w.x * c - w.z * s, Math.max(0.05, w.y), w.x * s + w.z * c).normalize(); }
      const [u, v] = o.F.in(you.x, you.z), at = insideOf(o, u, v, 0.1) && Math.abs(you.y - o.y) < 3 && isUnder(o, you.x, you.z, you.y); if (at) { under = o; dim = o.k === 'lamps' ? 1 : o.k === 'sieve' ? 0.6 : 0; tint = [L.a, dark, o.y + Math.min(3, K.H * 0.8)]; if (o.k === 'lamps') { const h = p.lamps.landAt(u, v); tint = [climb(h).map(q => q * 0.8 + 0.06), 0.9, o.y + 2.6]; } }
      if (p.lamps) { const show = d < 120; if (p.lamps.group.visible !== show) p.lamps.group.visible = show; if (show) p.lamps.frame(dt, eye, you); }
      // With you inside and the view still out behind you, the near walls are not drawn: the far ones, seen from within, are. Their shadow stays.
      const [eu, ev] = o.F.in(eye.x, eye.z), cut = at && !K.bare && !(insideOf(o, eu, ev, -0.02) && eye.y < o.y + K.H); p.shell.material = cut ? ghost : plain;
    }
    gloom += (dim - gloom) * Math.min(1, dt * 1.6);
    // Whoever is in one has its colour on them: the light a campfire throws (sky.js), in another hue. Put back as it was on the way out.
    if (tint && tint[1] > 0.05) { LIGHT.wlFireHue.value.set(...tint[0]); hued = true; alsoFire([you.x, tint[2], you.z, tint[1]]); } else if (hued) { hued = false; LIGHT.wlFireHue.value.set(1, 0.4, 0.12); }
  }
  // What keeps the rain and the snow off, for main.js.
  const roofs = () => WORKS.flatMap(o => {
    if (o.k === 'ride') return Array.from({ length: Math.floor((o.S.length - 1) / 4) }, (_, i) => { const a = o.S[i * 4], b = o.S[i * 4 + 4], l = Math.hypot(b.x - a.x, b.z - a.z); return { a: [a.x, a.z], ya: a.y + VAULT.H - 4.5, yb: b.y + VAULT.H - 4.5, heading: Math.atan2(b.x - a.x, b.z - a.z), len: l, w: (a.w[0] + a.w[1]) - 1, hole: 0 }; });
    if (KINDS[o.k].bare) return []; const [x, z] = o.F.out(0, -o.D), y = o.y + KINDS[o.k].H - 4.5; return [{ a: [x, z], ya: y, yb: y, heading: o.a, len: o.D * 2, w: o.W * 2 - 1, hole: o.hole ? 1.1 : 0 }];
  });
  return { here, frame, all, WORKS, roofs, seen: o => !!state.lights?.seen?.[o.id], get under() { return under && under.k !== 'ride' && !KINDS[under.k].bare ? under : null; }, get gloom() { return gloom; }, get left() { return WORKS.length - WORKS.filter(o => state.lights?.seen?.[o.id]).length; } };
}
