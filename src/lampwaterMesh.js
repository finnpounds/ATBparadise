// Lamps hung over still water (Finn, 2026-12-28: "the hanging colored lights with mirrors and water sound amazing though", "again be artistic about this"; not a copy of anybody's room). Paper
// lamps in the dark over black water, and the water has them all again, going down. One draw call for all of them: the ones in the water, and the ones that seem to hang on beyond the walls, are the same
// little lamp drawn where a mirror would show it, and set in depth on the water or on the wall that they are seen in, so that whoever stands in front hides them. No picture is taken of the scene for it.
// Its own frame: u right, y up from the floor, v front. R: how far off the wall is; W: the water's height; DOOR: half its two doors' width, and their height.
import * as THREE from 'three';
import { KINDS, LAMPS, roofAt } from './lightworks.js';
const rough = (a, b = 0) => { const s = Math.sin(a * 91.7 + b * 47.3) * 4375.5; return s - Math.floor(s); };

// Where they hang: [u, y, v, size, which shape, how high it is on the land, 0 to 1]. They are hung in rows, and each as high as the island is at that place: walk through and it is the island's own hills in
// lamps, with the island again in the water under it, upside down. land(u, v) is how high, 0 (the sea) to 1 (the summit), with u and v from -1 to 1 over the whole of it. Nothing low over the boards.
function hang({ R, H, W, clear, land, roof, gap = 1.2, out }) {
  const L = [];
  for (const [step, from, to] of [[gap, 0, R - 0.45], [gap * 1.62, R + 0.5, out]]) for (let j = -Math.ceil(to / step / 0.866); j <= Math.ceil(to / step / 0.866); j++) for (let i = -Math.ceil(to / step) - 1; i <= Math.ceil(to / step) + 1; i++) {
    const u = (i + (j & 1) / 2) * step + 0.12 * (rough(i, j) - 0.5), v = j * step * 0.866 + 0.12 * (rough(j, i) - 0.5), r = Math.hypot(u, v); if (r < from || r > to) continue;
    const h = land(u / out, v / out), y = Math.min(W + 0.38 + (H - 0.9 - W) * h, r < R ? roof(r) - 0.35 : 99); if (y < 2.75 && clear(u, v)) continue; L.push([u, y, v, 0.1 + 0.05 * rough(i, j + 5), Math.floor(rough(j, i + 9) * 3), h]);
  }
  return L;
}
const HEAD = /* glsl */`
uniform vec3 eye; uniform float R; uniform float W; uniform float time; uniform vec3 you; uniform vec2 door; uniform vec2 dome; varying vec3 vHit; varying float vWet;
// Where the line from the eye to p meets the water or the round wall, whichever is first, as a part of the way to p; high up, the dome (x: where it springs from, y: how much higher its top is).
float met(vec3 p, bool wet, bool past) { vec3 d = p - eye; float t = 1.0; vWet = 0.0;
  if (wet) { t = (W - eye.y) / min(d.y, -1e-4); vWet = 1.0; }
  float a = dot(d.xz, d.xz), b = dot(eye.xz, d.xz), c = dot(eye.xz, eye.xz) - R * R, q = b * b - a * c; if (q > 0.0) { float w = (-b + sqrt(q)) / max(a, 1e-6); if (eye.y + d.y * w > dome.x) { vec3 k = vec3(1.0, R / dome.y, 1.0), e = (eye - vec3(0.0, dome.x, 0.0)) * k, f = d * k; float A = dot(f, f), B = dot(e, f), C = dot(e, e) - R * R, Q = B * B - A * C; if (Q > 0.0) w = (-B + sqrt(Q)) / A; } if ((past || wet) && w < t) { t = w; } }
  vHit = eye + d * t; return t; }
void put(vec3 p, bool wet, bool past) { vec4 c = projectionMatrix * modelViewMatrix * vec4(p, 1.0); if (wet || past) { float t = met(p, wet, past); vec3 h = eye + (p - eye) * (t * 0.985 + min(length(p - eye), 90.0) * 0.00012); vec4 g = projectionMatrix * modelViewMatrix * vec4(h, 1.0); c.z = g.z / g.w * c.w; } else { vHit = vec3(0.0); vWet = 0.0; } gl_Position = c; }
`;
// From outside only what the doorway shows of the ones in the water and beyond the walls. (vHit is nothing for the others: the hill hides those.)
const DOORS = 'if (dot(eye.xz, eye.xz) > R * R && dot(vHit, vHit) > 0.0001) { vec3 q = vHit - eye; float A = dot(q.xz, q.xz), B = dot(eye.xz, q.xz), C = dot(eye.xz, eye.xz) - R * R, Q = B * B - A * C; if (Q < 0.0) discard; vec3 at = eye + q * (-B - sqrt(Q)) / A; if (abs(at.x) > door.x || at.y > door.y || at.y < W) discard; } '
  + 'float hy = vHit.y < W ? 2.0 * W - vHit.y : vHit.y; if (abs(vHit.x) < door.x && hy < door.y && abs(vHit.z) > 3.0 && dot(vHit.xz, vHit.xz) > (R - 0.06) * (R - 0.06)) discard;';

// lamps: from hang(); hue(i): its colour, [r, g, b]; lit(i): 0 to 1.
function lampField(lamps, { R, H, W, spring, door, hue, lit }) {
  const U = { eye: { value: new THREE.Vector3() }, R: { value: R }, W: { value: W }, time: { value: 0 }, you: { value: new THREE.Vector3(99, 0, 99) }, door: { value: new THREE.Vector2(...door) }, dome: { value: new THREE.Vector2(spring, H - spring) } }, group = new THREE.Group(), N = lamps.length * 2;
  const at = new Float32Array(N * 4), tint = new Float32Array(N * 4), kind = new Float32Array(N * 2);
  const fill = () => lamps.forEach((l, i) => { const c = hue(i), k = lit(i); for (const m of [0, 1]) { const j = i * 2 + m, wet = m === 1; at.set([l[0], wet ? 2 * W - l[1] : l[1], l[2], l[3]], j * 4); tint.set([...c, k], j * 4); kind.set([(wet ? 1 : 0) + (Math.hypot(l[0], l[2]) > R ? 2 : 0), l[4]], j * 2); } });
  fill();
  // A paper lamp: six sides, a waist's worth of bands, open and brighter below.
  const P = [], I = [], S = 6, rings = [[-0.95, 0.5], [-0.55, 0.92], [0.35, 1], [0.95, 0.46]];
  for (let r = 0; r + 1 < rings.length; r++) for (let s = 0; s < S; s++) { const p = (r, s) => { const [y, w] = rings[r], a = s / S * Math.PI * 2; return [Math.sin(a) * w, y, Math.cos(a) * w]; }, q = [p(r, s), p(r, s + 1), p(r + 1, s + 1), p(r + 1, s)]; const b = P.length / 3; P.push(...q.flat()); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  for (const [r, f] of [[0, 1], [3, -1]]) { const b = P.length / 3; for (let s = 0; s < S; s++) { const a = s / S * Math.PI * 2; P.push(Math.sin(a) * rings[r][1], rings[r][0], Math.cos(a) * rings[r][1]); } for (let s = 1; s + 1 < S; s++) I.push(b, b + s, b + s + 1); }
  const inst = g => { g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 4)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 2)); g.instanceCount = N; return g; };
  const body = inst(new THREE.InstancedBufferGeometry()); { const flat = new Float32Array(I.length * 3), n = new Float32Array(I.length * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < I.length; i += 3) { [a, b, c].forEach((v, k) => { v.fromArray(P, I[i + k] * 3); v.toArray(flat, (i + k) * 3); }); b.sub(a); c.sub(a); b.cross(c).normalize(); if (b.dot(a) < 0) b.negate(); for (let k = 0; k < 3; k++) b.toArray(n, (i + k) * 3); } body.setAttribute('position', new THREE.BufferAttribute(flat, 3)); body.setAttribute('normal', new THREE.BufferAttribute(n, 3)); }
  const SHARE = /* glsl */`attribute vec4 at; attribute vec4 tint; attribute vec2 kind; varying vec3 vCol;
  float glow(vec3 p) { float d = length(p.xz), y = p.y < W ? 2.0 * W - p.y : p.y, near = length(vec3(p.x, y, p.z) - you); return tint.w * (0.8 + 0.2 * sin(time * 0.55 - d * 0.42 + at.x * 0.7)) + 0.75 * exp(-near * near * 0.16); }
  vec3 sway(vec3 p) { float a = time * 0.5 + at.x * 1.7 + at.z; p.x += sin(a) * 0.035; p.z += cos(a * 0.83) * 0.035; if (kind.x == 1.0 || kind.x == 3.0) { p.x += sin(time * 0.9 + p.y * 2.3 + at.z * 3.0) * 0.05; } return p; }\n`;
  const lamp = new THREE.Mesh(body, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: HEAD + SHARE + /* glsl */`void main() { bool wet = mod(kind.x, 2.0) > 0.5, past = kind.x > 1.5; vec3 s = kind.y < 0.5 ? vec3(1.0) : kind.y < 1.5 ? vec3(0.78, 1.45, 0.78) : vec3(1.3, 0.72, 1.3), q = position * s; if (wet) q.y *= -1.25; vec3 c = sway(at.xyz), p = c + q * at.w; float low = wet ? -position.y : position.y; vec3 n = normal; if (wet) n.y = -n.y;
      float g = glow(at.xyz), side = 0.8 + 0.2 * dot(normalize(n), normalize(vec3(0.5, 0.2, 0.8))); vCol = mix(tint.rgb, vec3(1.0, 0.9, 0.74), (0.12 - 0.12 * position.y) * min(g, 1.0)) * (0.08 + 1.1 * g) * side; float away = length(at.xz); if (past) vCol *= 0.95 * exp(-(away - R) * 0.05); if (wet) vCol = mix(vCol, tint.rgb * (0.2 + 0.9 * g), 0.7) * 0.55; put(p, wet, past); }`,
    fragmentShader: `uniform vec3 eye; uniform float R; uniform float W; uniform vec2 door; varying vec3 vCol; varying vec3 vHit; varying float vWet; void main() { ${DOORS} gl_FragColor = vec4(vCol, 1.0); #include <colorspace_fragment>\n }`.replace('#include', '\n#include') }));
  const quad = inst(new THREE.InstancedBufferGeometry()); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  const halo = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: HEAD + SHARE + /* glsl */`varying vec2 vQ; void main() { bool wet = mod(kind.x, 2.0) > 0.5, past = kind.x > 1.5; vQ = position.xy; vec3 c = sway(at.xyz), f = normalize(eye - c), r = normalize(vec3(f.z, 0.0, -f.x)), u = cross(f, r), p = c + (r * position.x + u * position.y * (wet ? 1.5 : 1.0)) * at.w * 4.4 + f * 0.1; vCol = tint.rgb * glow(at.xyz) * (wet ? 0.035 : 0.06) * (past ? exp(-(length(at.xz) - R) * 0.06) : 1.0); put(p, wet, past); }`,
    fragmentShader: `uniform vec3 eye; uniform float R; uniform float W; uniform vec2 door; varying vec3 vCol; varying vec3 vHit; varying float vWet; varying vec2 vQ; void main() { ${DOORS} float d = 1.0 - min(1.0, length(vQ)); gl_FragColor = vec4(vCol * d * d, 1.0);\n#include <colorspace_fragment>\n }` })); halo.renderOrder = 5;
  for (const m of [lamp, halo]) { m.frustumCulled = false; group.add(m); }
  const inv = new THREE.Matrix4();
  return { group, lamps, frame(dt, eye, you) { U.time.value += dt; inv.copy(group.matrixWorld).invert(); U.eye.value.copy(eye).applyMatrix4(inv); U.you.value.set(you.x, you.y + 1, you.z).applyMatrix4(inv); }, relight() { fill(); for (const m of [lamp, halo]) m.geometry.attributes.tint.needsUpdate = true; } };
}

const boards = ({ half, deck }) => (u, v) => Math.abs(u) < half || Math.hypot(u, v) < deck;      // what of it is boards, to stand on
// The room they hang in: a dark round wall and a dome, black water, and a boardwalk from door to door that widens in the middle, with the lamps' colours lying on it. Every face looks inward, so that whoever stands in there is seen from outside.
function lampRoom({ R, W, half, deck, door, out }, roof, lamps, hue) {
  const P = [], C = [], INK = [0.0045, 0.0055, 0.014], TOP = [0.002, 0.002, 0.006], WATER = [0.004, 0.012, 0.03], SHORE = [0.012, 0.02, 0.05], STONE = [0.05, 0.048, 0.05], g = new THREE.Group(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const tri = (a, b, c, way, ca, cb = ca, cc = ca) => { e1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); e2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); e1.cross(e2); if (e1.x * way[0] + e1.y * way[1] + e1.z * way[2] < 0) { [b, c] = [c, b]; [cb, cc] = [cc, cb]; } P.push(...a, ...b, ...c); C.push(...ca, ...cb, ...cc); }, quad = (a, b, c, d, way, ca, cb = ca, cc = ca, cd = ca) => { tri(a, b, c, way, ca, cb, cc); tri(a, c, d, way, ca, cc, cd); };
  const light = (x, y, z, wood) => { const s = [0.05, 0.05, 0.07]; lamps.forEach((l, i) => { const d = (l[0] - x) ** 2 + (l[1] - y) ** 2 + (l[2] - z) ** 2; if (d < 30) { const c = hue(i), k = 0.3 / (0.35 + d * d * 0.35); for (let n = 0; n < 3; n++) s[n] += c[n] * k; } }); return s.map((v, n) => Math.min(0.9, v) * wood[n]); };
  const G = door[0], T = []; for (let i = 0; i < 48; i++) T.push(i / 48 * Math.PI * 2); const b = Math.asin(G / R); T.push(b, Math.PI - b, Math.PI + b, Math.PI * 2 - b); T.sort((a, b) => a - b); const at = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r], rings = [1, 0.95, 0.85, 0.68, 0.45, 0.2, 0].map(k => k * R);
  T.forEach((t, i) => { const u = T[(i + 1) % T.length] + (i + 1 === T.length ? Math.PI * 2 : 0), m = (t + u) / 2, way = [-Math.sin(m), 0, -Math.cos(m)], open = Math.abs(Math.sin(m) * R) < G; quad(at(t, R, open ? door[1] : W), at(u, R, open ? door[1] : W), at(u, R, roof(R)), at(t, R, roof(R)), way, INK, INK, TOP, TOP); tri([0, W, 0], at(t, R, W), at(u, R, W), [0, 1, 0], WATER, SHORE, SHORE); for (let j = 0; j + 1 < rings.length; j++) { const [r, q] = [rings[j], rings[j + 1]]; if (q) quad(at(t, r, roof(r)), at(u, r, roof(r)), at(u, q, roof(q)), at(t, q, roof(q)), [way[0], -1, way[2]], TOP); else tri(at(0, 0, roof(0)), at(t, r, roof(r)), at(u, r, roof(r)), [0, -1, 0], TOP); } });
  const v0 = Math.sqrt(R * R - G * G); for (const s of [1, -1]) { for (const e of [-1, 1]) quad([e * G, W, s * v0], [e * G, W, s * out], [e * G, door[1], s * out], [e * G, door[1], s * v0], [-e, 0, 0], INK, STONE, STONE, INK); quad([-G, door[1], s * v0], [G, door[1], s * v0], [G, door[1], s * out], [-G, door[1], s * out], [0, -1, 0], INK, INK, STONE, STONE); }
  const plank = (u0, u1, v0, v1, i) => { const k = 0.75 + 0.4 * rough(i, 3), wood = [0.62 * k, 0.46 * k, 0.36 * k], n = Math.max(2, Math.round((u1 - u0) / 0.6)), y = 0.015; for (let j = 0; j < n; j++) { const a = u0 + (u1 - u0) * j / n, b = u0 + (u1 - u0) * (j + 1) / n, m = (v0 + v1) / 2, x = light(a, 0, m, wood), z = light(b, 0, m, wood); quad([a, y, v0], [b, y, v0], [b, y, v1], [a, y, v1], [0, 1, 0], x, z, z, x); }
    for (const [u, e] of [[u0, -1], [u1, 1]]) quad([u, y, v0], [u, y, v1], [u, y - 0.1, v1], [u, y - 0.1, v0], [e, 0, 0], light(u, 0, v0, wood).map(v => v * 0.5)); for (const [v, e] of [[v0, -1], [v1, 1]]) quad([u0, y, v], [u1, y, v], [u1, y - 0.1, v], [u0, y - 0.1, v], [0, 0, e], [0.004, 0.004, 0.008]); };
  { const D = [0.002, 0.003, 0.006], y = -0.07; quad([-half, y, -out], [half, y, -out], [half, y, out], [-half, y, out], [0, 1, 0], D); for (let i = 0; i < 24; i++) { const a = i / 12 * Math.PI, b = (i + 1) / 12 * Math.PI, r = deck - 0.12; tri([0, y, 0], [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(b) * r, y, Math.cos(b) * r], [0, 1, 0], D); } }      // dark under the boards, or the water's lamps show between them
  for (let i = 0, v = -out; v < out - 0.01; i++, v += 0.3) { const w = Math.abs(v + 0.15) < deck ? Math.max(half, Math.sqrt(deck * deck - (v + 0.15) ** 2)) : half; plank(-w + 0.05 * rough(i, 7), w - 0.05 * rough(i, 8), v + 0.012, Math.min(out, v + 0.288), i); }
  { const Q = [], K = []; lamps.forEach((l, i) => { const r = Math.hypot(l[0], l[2]); if (r > R) return; const c = hue(i); Q.push(l[0], l[1] + l[3] * 0.9, l[2], l[0], roof(r), l[2]); K.push(...c.map(v => v * 0.1), 0.004, 0.004, 0.01); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.add(new THREE.LineSegments(q, new THREE.LineBasicMaterial({ vertexColors: true, fog: false }))); }      // what they hang by
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }))); return g;
}
// All of it, for one of lightworks.js: its rows of lamps as high as the island's own hills, the middle of it (REACH of the way out to its edge) over the whole room. out: where its stone fronts stand.
const REACH = 0.62, OUT = 17;
export function createLamps(o, out, world) {
  const K = KINDS.lamps, R = 7.6, D = { R, H: K.H, W: LAMPS.W, half: LAMPS.half, deck: LAMPS.deck, door: [K.front.gap, K.front.head], out, spring: K.dome }, roof = r => roofAt(K, r), S = Math.sin(o.a), C = Math.cos(o.a), n = 61, high = [];
  const ground = (u, v) => { const k = world.HALF * REACH; return world.height((S * v + C * u) * k, (C * v - S * u) * k, false); };      // turned as the room is, so that north in there is north
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = i / (n - 1) * 2 - 1, v = j / (n - 1) * 2 - 1; if (Math.hypot(u, v) < 1) { const h = ground(u, v); if (h > 0.5) high.push(h); } }
  high.sort((a, b) => a - b); const land = (u, v) => { const h = ground(u, v); if (h < 0.5) return 0; let a = 0, b = high.length; while (a < b) { const m = (a + b) >> 1; high[m] < h ? a = m + 1 : b = m; } return Math.min(1, 0.08 + 0.92 * (a / high.length) ** 1.35); };      // by how much of the island is lower, so that a flat one has its hills too
  const lamps = hang({ ...D, clear: boards(D), land, out: OUT, roof }), hue = i => climb(lamps[i][5]), F = lampField(lamps, { ...D, hue, lit: () => 1 }), g = lampRoom(D, roof, lamps, hue); g.add(F.group);
  return { group: g, lamps, frame: F.frame, landAt: (u, v) => land(u / OUT, v / OUT) };
}
// Their colours, from the sea up: an evening, lowest first.
const CLIMB = [[0.012, 0.05, 0.72], [0.012, 0.24, 0.62], [0.2, 0.08, 0.85], [0.85, 0.08, 0.5], [1, 0.16, 0.08], [1, 0.42, 0.06], [1, 0.72, 0.3]];
export const climb = h => { const t = Math.max(0, Math.min(0.9999, h)) * (CLIMB.length - 1), i = Math.floor(t); return CLIMB[i].map((v, n) => v + (CLIMB[i + 1][n] - v) * (t - i)); };
