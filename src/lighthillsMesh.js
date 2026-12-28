// The light rooms that are built into the land itself (lightworks.js: nest, sieve, lamps), drawn: the hill of turf over one, with a cut in it to each door, and their insides. lightworksMesh.js calls these
// with its own B, which gathers triangles, and gives each its light. land(x, z, k): the colour of the ground there; bare(x, z): how high it is.
import * as THREE from 'three';
import { KINDS, CHEEK, wallsOf, turfAt, roofAt, glassOf } from './lightworks.js';
const rough = (a, b = 0) => { const s = Math.sin(a * 91.7 + b * 47.3) * 4375.5; return s - Math.floor(s); }, lerp = (a, b, t) => a + (b - a) * t, Z2 = [0, 0];
const PLASTER = 0xb9b5ac, SLATE = 0x4a494b, DIM = 0x5f5b58, WOOD = 0x8a6a48;
export const wingOf = K => K.front.gap + CHEEK, faceAt = (o, K = KINDS[o.k]) => Math.sqrt(o.D ** 2 - wingOf(K) ** 2);      // where the stone front round its door stands, out from the middle
// Where the glass is in a sieve's roof: [u, y, v, how big, which]. Round and out from the top like the seeds of a sunflower, none over the door.
export const HOLES_MOST = 32;
export function glassIn(o) { const K = KINDS[o.k], out = []; for (let i = 0; i < 34 && out.length < HOLES_MOST; i++) { const r = 3.42 * Math.sqrt((i + 0.6) / 34), a = i * 2.39996 + o.x, u = Math.sin(a) * r, v = Math.cos(a) * r, y = roofAt(K, r); if (v > 0 && Math.abs(u) < 1.15 && y < 2.9) continue; out.push([u, y, v, 0.1 + 0.1 * rough(i, 7), i]); } return out; }

const moss = new THREE.Color(), soil = new THREE.Color();
export const turf = (hex, o, k) => o.look === 'black' || o.look === 'earth' ? hex : soil.set(hex).lerp(moss.setHSL(0.24 + 0.03 * k, 0.5, 0.24 + 0.05 * k), 0.6).getHex();      // greener than the ground of a wood: moss, but for where nothing is green
export function hill(B, o, land, bare, tones) {
  const K = KINDS[o.k], D = o.D, R1 = K.hill.r, wing = wingOf(K), front = faceAt(o), foot = o.low - o.y - 0.5, N = 40, ways = K.through ? [1, -1] : [1], g = (u, v) => bare(...o.F.out(u, v)) - o.y;
  const p = (r, a, drop = 0) => { const u = Math.sin(a) * r; let v = Math.cos(a) * r; if (r > front - 0.4 && Math.abs(u) < wing && (v > 0 || K.through) && r < D + 1e-6) v = Math.sign(v) * Math.min(Math.abs(v), front - 0.4); const k = R1 / Math.max(r, 0.01), y = turfAt(K, r, g(u * k, v * k) - 0.12) + (r > 0.5 && r < R1 - 0.1 ? 0.22 * (rough(Math.round(u * 3), Math.round(v * 3)) - 0.5) : 0); return [u, y - drop, v]; };
  const rings = [0, 0.22, 0.44, 0.64, 0.83, 1].map(t => t * D).concat([0.25, 0.5, 0.75, 1].map(t => D + (R1 - D) * t));
  const th = e => Math.asin(wing / Math.max(e, D)), arcs = K.through ? [[0, Math.PI], [Math.PI, Math.PI * 2]] : [[0, Math.PI * 2]], doors = K.through ? [0, Math.PI] : [0];
  for (let j = 0; j + 1 < rings.length; j++) { const [r, q] = [rings[j], rings[j + 1]], piece = (a, b, c, d, i) => { const P = k => [p(r, a, k), p(q, b, k), p(q, c, k), p(r, d, k)], [w, x, y, z] = P(0), hex = turf(land(...o.F.out((x[0] + y[0]) / 2, (x[2] + y[2]) / 2), 0.9 + 0.2 * rough(i, j)), o, rough(j, i)); B.quad(w, x, y, z, hex, [0, 1, 0]); if (q <= D + 0.1) B.quad(...P(0.14), SLATE, [0, -1, 0]); };      // (and one turned in, for the shadow: see shell)
    for (const [a0, a1] of arcs) { const n = Math.round(N * (a1 - a0) / Math.PI / 2), at = (e, i) => lerp(a0 + th(e), a1 - th(e), i / n); for (let i = 0; i < n; i++) piece(at(r, i), at(q, i), at(q, i + 1), at(r, i + 1), i); }
    if (q <= D + 1e-6) for (const a of doors) for (let i = 0; i < 4; i++) { const e = a + th(D) * (i / 2 - 1), f = a + th(D) * ((i + 1) / 2 - 1); piece(e, e, f, f, 50 + i); } }      // over the door
  for (const s of ways) {
    const top = Math.max(...[0, 0.5, 1].map(t => p(D, (s > 0 ? 0 : Math.PI) + t * wing / D)[1])) + 0.3, G = K.front.gap, H = K.front.head, back = front - 0.55, q = (u, y, v) => [u, y, s * v];
    const stones = (u0, u1, y0, y1) => { const n = Math.max(1, Math.round((y1 - y0) / 0.42)), m = Math.max(1, Math.round((u1 - u0) / 0.95)); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = lerp(u0, u1, i / m), b = lerp(u0, u1, (i + 1) / m), c = lerp(y0, y1, j / n), d = lerp(y0, y1, (j + 1) / n); B.quad(q(a, c, front), q(b, c, front), q(b, d, front), q(a, d, front), tones[Math.floor(rough(a * 3 + s, c * 2) * 3)], [0, 0, s]); } };
    stones(-wing, -G, foot, H); stones(G, wing, foot, H); stones(-wing, wing, H, H + 0.36); stones(-wing, wing, H + 0.36, top);
    B.quad(q(-wing, top, front), q(wing, top, front), q(wing, top, back), q(-wing, top, back), tones[2], [0, 1, 0]); B.quad(q(-wing, H, back), q(wing, H, back), q(wing, top, back), q(-wing, top, back), tones[0], [0, 0, -s]);
    B.quad(q(-G, foot, front), q(G, foot, front), q(G, 0, front), q(-G, 0, front), tones[0], [0, 0, s]);
    for (const e of [-1, 1]) { B.quad(q(e * wing, 1, front), q(e * wing, top, front), q(e * wing, top, back), q(e * wing, 1, back), tones[1], [e, 0, 0]);
      const line = rings.filter(r => r >= D - 1e-6).map(r => { const v = r <= D + 1e-6 ? front : Math.sqrt(r * r - wing * wing), a = Math.atan2(e * wing, s * v); return [v, p(r, a)[1] + 0.1]; });      // the walls of the cut, and the stones along the top of them
      for (let i = 0; i + 1 < line.length; i++) { const [v, y] = line[i], [w, z] = line[i + 1], low = Math.min(foot, g(e * wing, s * w) - 0.4); B.quad(q(e * wing, low, v), q(e * wing, low, w), q(e * wing, z, w), q(e * wing, y, v), tones[i % 3], [-e, 0, 0]); B.quad(q(e * wing, y, v), q(e * wing, z, w), q(e * (wing + 0.34), z, w), q(e * (wing + 0.34), y, v), tones[(i + 1) % 3], [0, 1, 0]); B.quad(q(e * (wing + 0.34), y, v), q(e * (wing + 0.34), z, w), q(e * (wing + 0.34), z - 0.5, w), q(e * (wing + 0.34), y - 0.5, v), tones[0], [e, 0, 0]); } }
  }
  if (o.k === 'sieve') for (const [u, , v, r, i] of glassIn(o)) { const a = Math.atan2(u, v), l = Math.hypot(u, v), y = p(l, a)[1] + 0.07, e = r + 0.07, n = 7, c = (k, f, h) => [u + Math.sin(k / n * Math.PI * 2) * f, h, v + Math.cos(k / n * Math.PI * 2) * f]; for (let k = 0; k < n; k++) { const m = c(k + 0.5, 1, 0), way = [m[0] - u, 0, m[2] - v]; B.quad(c(k, e, y - 0.45), c(k + 1, e, y - 0.45), c(k + 1, e, y), c(k, e, y), SLATE, way); B.quad(c(k, e, y), c(k + 1, e, y), c(k + 1, r, y - 0.03), c(k, r, y - 0.03), SLATE, [0, 1, 0]); } }      // a collar of stone round each glass, out in the grass
}

// The round room with glass in its roof. What the sun does through the glass is worked out where it falls (sieveLight).
export function sieve(B, o) {
  const K = KINDS.sieve, W = wallsOf(o), R = 3.6, head = K.front.head, ys = [0, 0.5, K.dome, head, 2.9, 3.5, 3.95, K.H], q = y => y <= K.dome ? 1 : Math.sqrt(Math.max(0, 1 - ((y - K.dome) / (K.H - K.dome)) ** 2)), pt = (p, y) => [p[0] * q(y), y, p[1] * q(y)], g = y => [lerp(0.4, 0.06, Math.min(1, y / 3)), lerp(0.03, 0.34, Math.min(1, y / 3.6))], front = faceAt(o);
  for (const w of W) {
    const m = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2];
    for (let j = 0; j + 1 < ys.length; j++) { const [y, z] = [ys[j], ys[j + 1]]; if (w.door && z <= head + 1e-6) continue; B.quad(pt(w.a, y), pt(w.b, y), pt(w.b, z), pt(w.a, z), DIM, [-m[0], y > K.dome ? -2 : 0, -m[1]], [g(y), g(y), g(z), g(z)]); }
    B.tri([0, 0.012, 0], [w.a[0], 0.012, w.a[1]], [w.b[0], 0.012, w.b[1]], DIM, [[0.08, 0], [0.2, 0], [0.2, 0]], [0, 1, 0]);
    if (w.door) { const c = pt(w.a, head), d = pt(w.b, head); B.quad(c, d, [w.B[0], head, front], [w.A[0], head, front], DIM, [0, -1, 0], [[0.12, 0.04], [0.12, 0.04], Z2, Z2]); B.quad([w.a[0], 0.012, w.a[1]], [w.b[0], 0.012, w.b[1]], [w.B[0], 0.012, front], [w.A[0], 0.012, front], SLATE, [0, 1, 0]); }
    else { const f = p => p.map(v => v * (1 - 0.5 / R)), c = f(w.a), d = f(w.b); if (!(m[1] > 0 && Math.abs(m[0]) < 1.6)) { B.quad([w.a[0], 0.45, w.a[1]], [w.b[0], 0.45, w.b[1]], [d[0], 0.45, d[1]], [c[0], 0.45, c[1]], WOOD, [0, 1, 0], [[0.12, 0], [0.12, 0], [0.12, 0], [0.12, 0]]); B.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [d[0], 0.45, d[1]], [c[0], 0.45, c[1]], WOOD, [-m[0], 0, -m[1]]); } }
  }
  for (const e of [-1, 1]) { const G = K.front.gap, v = Math.sqrt(R * R - G * G), a = [e * G, v], y = K.dome, c = pt(a, head); B.quad([a[0], 0, v], [a[0], 0, front], [a[0], y, front], [a[0], y, v], DIM, [-e, 0, 0], [[0.16, 0.02], Z2, Z2, [0.16, 0.02]]); B.quad([a[0], y, v], [a[0], y, front], [a[0], head, front], c, DIM, [-e, 0, 0], [[0.16, 0.02], Z2, Z2, [0.12, 0.04]]); }
  for (const [u, , v, r, i] of glassIn(o)) { const l = Math.hypot(u, v), y = turfAt(K, l, 0) + 0.1, n = 7, c = k => [u + Math.sin(k / n * Math.PI * 2) * r, y, v + Math.cos(k / n * Math.PI * 2) * r], q = i % 2 ? [0.95, 0] : [0, 0.95]; for (let k = 0; k < n; k++) B.tri([u, y, v], c(k), c(k + 1), 0x222226, [q, q, q], [0, 1, 0]); }      // the top of each glass, seen from the hill: at night they are lit, and it has stars in the grass
}
export const glassUniforms = o => { const at = new Float32Array(HOLES_MOST * 4).fill(0), tint = new Float32Array(HOLES_MOST * 3), G = glassIn(o); for (let i = 0; i < HOLES_MOST; i++) at.set([0, -99, 0, 0], i * 4); G.forEach(([u, y, v, r, k], i) => { at.set([u, y, v, r], i * 4); const c = glassOf(o, k), m = Math.max(...c); tint.set(c.map(q => q / m), i * 3); }); return { glassAt: { value: at }, glassTint: { value: tint } }; };
// For a point in there: the way to the sun from it, out through the roof, and is there glass where it comes out? Then it lies in that colour. No rays drawn and no lamps, just the spots. shine: how strong the sun is; glassSun: the way to it, in the room's own frame.
export const SIEVE_LIGHT = /* glsl */`
  { const vec3 DOME = vec3( 3.6, 3.0, 3.6 ); vec3 q = ( vAt - vec3( 0.0, 1.2, 0.0 ) ) / DOME, d = glassSun / DOME, base = vec3( 0.0, 1.2, 0.0 ); float in3 = dot( q, q );
    if ( vAt.y < 1.2 ? dot( vAt.xz, vAt.xz ) < 13.2 : in3 < 1.03 ) { float A = dot( d, d ), Bq = dot( q, d ), Cq = in3 - 1.0, t = ( - Bq + sqrt( max( 0.0, Bq * Bq - A * Cq ) ) ) / A; vec3 hit = vAt + glassSun * t, own = vec3( 0.0 ), lay = vec3( 0.0 ); bool roof = vAt.y > 1.25 && in3 > 0.9; float soft = 0.014 + t * 0.006;
      for ( int i = 0; i < ${HOLES_MOST}; i ++ ) { vec4 g = glassAt[ i ]; lay += glassTint[ i ] * ( 1.0 - smoothstep( g.w - soft, g.w + soft, distance( hit, g.xyz ) ) ); if ( roof ) own += glassTint[ i ] * ( 1.0 - smoothstep( g.w - 0.012, g.w + 0.004, distance( vAt, g.xyz ) ) ); }
      if ( roof && own.r + own.g + own.b > 0.0 ) { diffuseColor.rgb *= 0.1; totalEmissiveRadiance = own * ( 0.5 + 0.55 * min( 1.0, shine ) ) + 0.12 * min( 1.0, shine ); } else if ( hit.y > 1.3 ) totalEmissiveRadiance += ( lay * 0.95 + 0.06 * step( 0.01, lay.r + lay.g + lay.b ) ) * shine * ( 0.35 + 0.65 * max( 0.0, dot( normalize( vNo ), glassSun ) ) ); } }`;

// The long room in a hillside: four rooms in one, each narrower, lower and later in the evening than the one before it, and the light of each comes from behind the step into it.
export const STEPS = [[-4.3, 2.7, 3.2], [-1.7, 2.32, 2.95], [0.4, 1.94, 2.72], [2.4, 1.58, 2.52], [4.3, 1.35, 2.35]];      // [where it begins, half its width, how high]
export function nest(B, o) {
  const K = KINDS.nest, f = 0.012, hue = (i, k) => { const t = i / 3; return [k * (1 - t) * (1 - 0.35 * t), k * t]; }, sill = K.front.sill;
  STEPS.slice(0, 4).forEach(([v, w, h], i) => { const e = STEPS[i + 1][0], n = 5; for (let j = 0; j < n; j++) { const a = lerp(v, e, j / n), b = lerp(v, e, (j + 1) / n), q = t => 0.34 + (i ? 0.62 : 0.12) * (1 - t) ** 1.8 + i * 0.04, g = hue(i, q(j / n)), m = hue(i, q((j + 1) / n)), dim = c => c.map(x => x * 0.35), fl = c => c.map(x => x * 0.16);
    for (const s of [-1, 1]) { B.quad([s * w, 0, a], [s * w, 0, b], [s * w, 0.9, b], [s * w, 0.9, a], PLASTER, [-s, 0, 0], [dim(g), dim(m), m, g]); B.quad([s * w, 0.9, a], [s * w, 0.9, b], [s * w, h, b], [s * w, h, a], PLASTER, [-s, 0, 0], [g, m, m, g]); }
    B.quad([-w, h, a], [w, h, a], [w, h, b], [-w, h, b], PLASTER, [0, -1, 0], [g, g, m, m]); B.quad([-w, f, a], [w, f, a], [w, f, b], [-w, f, b], i ? PLASTER : SLATE, [0, 1, 0], [fl(g), fl(g), fl(m), fl(m)]); }
    if (i === 3) return; const [, w1, h1] = STEPS[i + 1], c = hue(i, 0.3), d = hue(i, 0.2);      // the step itself: dim, so that what is behind it is the brighter
    for (const s of [-1, 1]) B.quad([s * w, 0, e], [s * w1, 0, e], [s * w1, h1, e], [s * w, h, e], PLASTER, [0, 0, -1], [d, d, c, c]); B.quad([-w, h, e], [w, h, e], [w1, h1, e], [-w1, h1, e], PLASTER, [0, 0, -1], [c, c, c, c]); });
  const [, w, h] = STEPS[3], end = 4.3, G = K.front.gap, H = K.front.head, x = 4.55, out = 4.8, g = hue(3, 0.62), Z = [Z2, Z2, Z2, Z2];      // the window at the end of it
  for (const s of [-1, 1]) { B.quad([s * w, 0, end], [s * G, 0, end], [s * G, H, end], [s * w, h, end], PLASTER, [0, 0, -1], [g, g, g, g]); B.quad([s * G, sill, end], [s * G, sill, x], [s * G, H, x], [s * G, H, end], PLASTER, [-s, 0, 0], [g, Z2, Z2, g]); B.quad([s * G, sill, x], [s * G, sill, out], [s * G, H, out], [s * G, H, x], PLASTER, [-s, 0, 0], Z); }
  B.quad([-w, h, end], [w, h, end], [G, H, end], [-G, H, end], PLASTER, [0, 0, -1], [g, g, g, g]); B.quad([-G, 0, end], [G, 0, end], [G, sill, end], [-G, sill, end], PLASTER, [0, 0, -1], [g, g, g, g].map(c => c.map(q => q * 0.5)));
  B.quad([-G, sill, end], [G, sill, end], [G, sill, out], [-G, sill, out], PLASTER, [0, 1, 0], [g, g, Z2, Z2].map(c => c.map(q => q * 0.5))); B.quad([-G, H, end], [G, H, end], [G, H, x], [-G, H, x], PLASTER, [0, -1, 0], [g, g, Z2, Z2]);
  const b = K.back, y = -4.3, W = 2.7, T = 3.2, k = [0.2, 0], u = [0.3, 0];      // and the wall you came in by
  for (const s of [-1, 1]) { B.quad([s * W, 0, y], [s * b.gap, 0, y], [s * b.gap, T, y], [s * W, T, y], PLASTER, [0, 0, 1], [k, k, u, u]); B.quad([s * b.gap, 0, y], [s * b.gap, 0, y - 0.5], [s * b.gap, b.head, y - 0.5], [s * b.gap, b.head, y], PLASTER, [-s, 0, 0], [k, Z2, Z2, k]); }
  B.quad([-b.gap, b.head, y], [b.gap, b.head, y], [b.gap, T, y], [-b.gap, T, y], PLASTER, [0, 0, 1], [k, k, u, u]); B.quad([-b.gap, b.head, y], [b.gap, b.head, y], [b.gap, b.head, y - 0.5], [-b.gap, b.head, y - 0.5], PLASTER, [0, -1, 0], [k, k, Z2, Z2]); B.quad([-b.gap, f, y], [b.gap, f, y], [b.gap, f, y - 0.5], [-b.gap, f, y - 0.5], SLATE, [0, 1, 0]);
}
