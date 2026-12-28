// How fishing looks close up: the fish, the rods with their reels, what is on the end of the line, and your own two arms holding it
// all (Finn, 2026-12-24: "just spend more time on asset and animation and good gameplay"). angling.js moves them. Looks only.
// Each fish, each piece of rod and each lure is one mesh with its colours on its corners, so a rod is ten draw calls and a school one a fish.
import * as THREE from 'three';
import * as F from './fishing.js';
import { makeOwnHand } from './riderMesh.js';
import { makeArmParts, worn, bend, SHOULDER, PAST } from './ownarm.js';
import { layHand } from './handheld.js';

const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Pieces of plain geometry in their colours ([geometry, colour, x, y, z]), as one mesh.
function merged(parts, mat = PAINT) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [geo, color, x = 0, y = 0, z = 0] of parts) {
    geo.translate(x, y, z);
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
    c.set(color);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); }
    geo.dispose(); g.dispose();
  }
  return new THREE.Mesh(geometryOf(pos, nor, col), mat);
}
function geometryOf(pos, nor, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b);
const alongZ = (r1, r0, len, n = 10) => new THREE.CylinderGeometry(r1, r0, len, n).rotateX(Math.PI / 2);   // r1 the end at +z
const alongX = (r, len, n = 10) => new THREE.CylinderGeometry(r, r, len, n).rotateZ(Math.PI / 2);

// ---- Fish: nose to +z, back to +y, `inches` long over all. A body lofted from a side view and a top view, dark back to pale belly, fins with
// rays, a gill cover, and on the skin the marks that tell them apart. SHAPE: how deep it is for its length, and how thick for its depth. ----
const SHAPE = { bluegill: [0.5, 0.36], pumpkinseed: [0.5, 0.36], crappie: [0.45, 0.34], rockbass: [0.42, 0.4], largemouth: [0.3, 0.52], smallmouth: [0.28, 0.5],
  perch: [0.26, 0.55], pickerel: [0.16, 0.65], bullhead: [0.24, 0.85], carp: [0.33, 0.55], fallfish: [0.22, 0.6], brook: [0.23, 0.6], brown: [0.23, 0.6], rainbow: [0.23, 0.6],
  striper: [0.27, 0.5], bluefish: [0.25, 0.42], mackerel: [0.18, 0.7], seabass: [0.36, 0.42], scup: [0.46, 0.32], fluke: [0.42, 0.16],
  laketrout: [0.22, 0.6], salmon: [0.22, 0.55], char: [0.23, 0.6], pike: [0.15, 0.7], walleye: [0.21, 0.62], catfish: [0.21, 0.85], cutthroat: [0.23, 0.6], coho: [0.26, 0.5], shad: [0.3, 0.36], burbot: [0.15, 0.85], peacock: [0.33, 0.46],
  tautog: [0.35, 0.48], pollack: [0.24, 0.55], bream: [0.4, 0.4], surfperch: [0.44, 0.34], bonefish: [0.21, 0.62], trevally: [0.36, 0.36] };
const SIDE = [[0, 0.1], [0.05, 0.4], [0.13, 0.7], [0.25, 0.93], [0.38, 1], [0.55, 0.9], [0.72, 0.6], [0.86, 0.33], [1, 0.24]];   // half its depth, nose to tail
const TOP = [[0, 0.16], [0.05, 0.5], [0.13, 0.82], [0.25, 1], [0.4, 0.98], [0.6, 0.72], [0.8, 0.34], [1, 0.1]];
const along = (list, u) => { let i = 1; while (i < list.length - 1 && list[i][0] < u) i++; const [a, p] = list[i - 1], [b, q] = list[i], k = Math.min(1, Math.max(0, (u - a) / (b - a))); return p + (q - p) * k * k * (3 - 2 * k); };
const TROUT = { brook: 1, brown: 1, rainbow: 1, laketrout: 1, salmon: 1, char: 1, cutthroat: 1, coho: 1 };
// The tail and body wag in the vertex shader: userData.wag.value is [how far the tail goes over (share of its length), where in the beat].
const SWIM = 'wlFish';
function fishSkin(L) {
  const mat = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: 0x5a6468, shininess: 34 }), wag = { value: new THREE.Vector2(0, 0) }, long = { value: L };
  mat.onBeforeCompile = function (s, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, renderer);   // sky.js gives every material the light there, the mist and the haze with it
    s.uniforms.wlWag = wag; s.uniforms.wlLong = long;
    s.vertexShader = 'uniform vec2 wlWag; uniform float wlLong;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float u = clamp(0.42 - position.z / wlLong, 0.0, 1.0); transformed.x += wlLong * wlWag.x * (u * u * sin(wlWag.y - u * 2.6) - 0.05 * sin(wlWag.y)); }`);
  };
  mat.customProgramCacheKey = () => SWIM;
  return [mat, wag];
}
export function fishMesh(id, inches) {
  const f = F.FISH[id], L = inches * 0.0254, [deep, wide] = SHAPE[id], pos = [], nor = [], col = [], c = new THREE.Color();
  const [back, side, belly] = f.color.map(x => new THREE.Color(x)), HEAD = 0.42, TAIL = -0.4;
  const zOf = u => HEAD + (TAIL - HEAD) * u, uOf = z => (HEAD - z) / (HEAD - TAIL);
  const high = u => Math.max(along(SIDE, u) * deep * 0.5, 0.026 * Math.min(1, u * 8)), thick = u => along(TOP, u) * deep * wide * 0.5;
  // A point on the skin: u nose to tail, a round it from the back (0) down the +x side (pi/2) to the belly (pi). out: proud of it, in body lengths.
  const skin = (u, a, out = 0) => { const h = high(u), w = thick(u); return [Math.sin(a) * (w + out), Math.cos(a) * (h + out) - 0.012 * deep * Math.sin(u * Math.PI), zOf(u)]; };
  const normal = (u, a) => { const h = high(u), w = thick(u), x = Math.sin(a) / Math.max(w, 1e-3), y = Math.cos(a) / Math.max(h, 1e-3), dz = (high(Math.min(1, u + 0.03)) - high(Math.max(0, u - 0.03))) / 0.06 / (HEAD - TAIL), l = Math.hypot(x, y); return [x / l, y / l, dz / Math.max(1, Math.abs(dz)) * 0.7]; };
  const vert = (p, n, k) => { pos.push(p[0] * L, p[1] * L, p[2] * L); const l = Math.hypot(...n) || 1; nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(k.r, k.g, k.b); };
  const quad = (P, N, K) => { for (const i of [0, 1, 2, 0, 2, 3]) vert(P[i], N[i], K[i]); };
  const shade = (u, a) => {                          // dark along the back, the side's own colour, pale under; the head a touch darker
    const y = Math.cos(a), k = new THREE.Color();
    if (id === 'fluke') return Math.sin(a) > -0.05 ? k.copy(side).lerp(back, 0.25 + 0.3 * Math.abs(y)) : k.copy(belly);      // a flatfish: brown on the side that lies up, white under
    if (y > 0.15) k.copy(side).lerp(back, Math.min(1, (y - 0.15) / 0.6)); else k.copy(side).lerp(belly, Math.min(1, (0.15 - y) / 0.75));
    return u < 0.2 ? k.lerp(back, 0.18) : k;
  };
  const RINGS = 16, ROUND = 14;
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < ROUND; j++) {
    const u0 = (i / RINGS) ** 1.25, u1 = ((i + 1) / RINGS) ** 1.25, a0 = j / ROUND * Math.PI * 2, a1 = (j + 1) / ROUND * Math.PI * 2, q = [[u0, a0], [u1, a0], [u1, a1], [u0, a1]];
    quad(q.map(([u, a]) => skin(u, a)), q.map(([u, a]) => normal(u, a)), q.map(([u, a]) => shade(u, a)));
  }
  // The nose, closed.
  for (let j = 0; j < ROUND; j++) { const a0 = j / ROUND * Math.PI * 2, a1 = (j + 1) / ROUND * Math.PI * 2, k = shade(0, a0); vert([0, 0, HEAD + 0.012], [0, 0, 1], k); vert(skin(0, a0), normal(0, a0), k); vert(skin(0, a1), normal(0, a1), k); }
  // A strip laid on the skin through [u, a] points, `w` body lengths wide, on both sides of the fish.
  const strip = (color, pts, w, out = 0.003) => {
    const k = new THREE.Color(color);
    for (const s of [1, -1]) for (let i = 0; i < pts.length - 1; i++) {
      const [u0, a0] = pts[i], [u1, a1] = pts[i + 1], r = Math.max(0.02, (high(u0) + thick(u0)) / 2), du = (u1 - u0) * (HEAD - TAIL), da = (a1 - a0) * r, l = Math.hypot(du, da) || 1;
      const nu = -da / l * w / 2 / (HEAD - TAIL), na = du / l * w / 2 / r, q = [[u0 - nu, a0 - na], [u0 + nu, a0 + na], [u1 + nu, a1 + na], [u1 - nu, a1 - na]].map(([u, a]) => [Math.min(1, Math.max(0, u)), a]);
      quad(q.map(([u, a]) => skin(u, a * s, out)), q.map(([u, a]) => normal(u, a * s)), [k, k, k, k]);
    }
  };
  const spot = (color, u, a, r, out = 0.004, sides = id === 'fluke' ? [1] : [1, -1], ring = 7) => {
    const k = new THREE.Color(color), R = Math.max(0.02, (high(u) + thick(u)) / 2);
    for (const s of sides) for (let i = 0; i < ring; i++) {
      const at = q => [Math.min(1, Math.max(0, u + Math.cos(q) * r / (HEAD - TAIL))), (a + Math.sin(q) * r / R) * s], p = at(i / ring * Math.PI * 2), q = at((i + 1) / ring * Math.PI * 2);
      vert(skin(u, a * s, out), normal(u, a * s), k); vert(skin(...p, out), normal(...p), k); vert(skin(...q, out), normal(...q), k);
    }
  };
  // A fin: a fan of rays from its base to its edge, each point [z, y] (x too for the paired ones), the webbing between a little lighter.
  const finC = back.clone().lerp(side, 0.45), web = finC.clone().lerp(belly, 0.3);
  const fin = (base, edge, color = finC, pale = web) => {
    const n = base.length;
    for (let i = 0; i < n - 1; i++) {
      const P = [base[i], edge[i], edge[i + 1], base[i + 1]], a = new THREE.Vector3(...P[1]).sub(new THREE.Vector3(...P[0])), b = new THREE.Vector3(...P[3]).sub(new THREE.Vector3(...P[0])), N = a.cross(b).normalize().toArray();
      quad(P, [N, N, N, N], i % 2 ? [color, pale, color, color] : [color, color, pale, color]);
    }
  };
  const spread = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n)), top = u => skin(u, 0)[1] - 0.006, under = u => skin(u, Math.PI)[1] + 0.006;
  const upright = (u0, u1, rise, sweep, dir = 1, n = 6, ...c2) => fin(spread(n, k => { const u = u0 + (u1 - u0) * k; return [0, dir > 0 ? top(u) : under(u), zOf(u)]; }), spread(n, k => { const u = u0 + (u1 - u0) * k; return [0, (dir > 0 ? top(u) : under(u)) + dir * rise(k), zOf(u) - sweep]; }), ...c2);
  const slim = TROUT[id] || ['fallfish', 'pickerel', 'pike', 'bullhead', 'catfish', 'shad', 'bonefish'].includes(id), orange = id === 'brook' || id === 'char' ? new THREE.Color(0xe0632c) : id === 'surfperch' ? new THREE.Color(0xc8483a) : id === 'trevally' ? new THREE.Color(0x2f8fe0) : undefined;
  if (id === 'pickerel' || id === 'pike') upright(0.74, 0.9, k => 0.06 * Math.sin((0.2 + 0.8 * k) * Math.PI), 0.03);
  else if (id === 'burbot') { upright(0.36, 0.46, () => 0.035, 0.01, 1, 3); upright(0.48, 0.96, k => 0.045 * Math.sin((0.2 + 0.7 * k) * Math.PI), 0.012, 1, 12); }   // a short one, then one nearly to the tail
  else if (id === 'fluke') upright(0.14, 0.88, k => 0.075 * Math.sin((0.12 + 0.76 * k) * Math.PI), 0.02, 1, 14);      // one fin the length of its back
  else if (id === 'mackerel') { upright(0.34, 0.46, k => 0.075 * (1 - 0.7 * k), 0.025, 1, 4); upright(0.62, 0.72, k => 0.05 * (1 - 0.6 * k), 0.025, 1, 3); }
  else if (id === 'carp') upright(0.36, 0.8, k => 0.1 * (1 - k) ** 1.6 + 0.045, 0.03, 1, 9);
  else if (slim) upright(0.4, 0.56, k => 0.095 * (1 - 0.6 * k), 0.035);
  else { upright(0.3, 0.55, k => 0.05 + 0.045 * Math.sin(Math.PI * (0.15 + 0.75 * k)), 0.02, 1, 8); upright(0.55, 0.78, k => 0.1 * Math.sin(Math.PI * (0.25 + 0.65 * k)) + 0.01, 0.045, 1, 6); }   // spines, then the soft part
  if (TROUT[id] || id === 'bullhead' || id === 'catfish') upright(0.8, 0.86, k => 0.03 * (1 - 0.5 * k), 0.03, 1, 2);      // the little one behind
  if (id === 'fluke') upright(0.34, 0.88, k => 0.075 * Math.sin((0.12 + 0.76 * k) * Math.PI), 0.02, -1, 12);
  else if (id === 'burbot') upright(0.52, 0.96, k => 0.04 * Math.sin((0.2 + 0.7 * k) * Math.PI), 0.012, -1, 12);
  else upright(0.68, 0.82, k => 0.08 * (1 - 0.55 * k), 0.035, -1, 5, orange);
  for (const s of [1, -1]) {
    const x = skin(0.5, Math.PI * 0.86)[0] * s, y = under(0.5) + 0.01;
    fin(spread(3, k => [x, y, zOf(0.46 + 0.05 * k)]), spread(3, k => [x + s * 0.03, y - 0.06 * (1 - 0.3 * k), zOf(0.53 + 0.05 * k)]), orange);
    const [px, py, pz] = skin(0.27, Math.PI * 0.62, 0.002);                                          // the pectorals, held out from behind the gill
    fin(spread(4, k => [px * s, py + 0.012 - 0.024 * k, pz]), spread(4, k => [(px + 0.045) * s, py + 0.02 - 0.075 * k, pz - 0.1 + 0.035 * k * k]), orange);
  }
  // The tail: forked deeper on some than others.
  const fork = { carp: 0.055, striper: 0.045, bluefish: 0.065, mackerel: 0.08, scup: 0.055, fluke: -0.02, fallfish: 0.06, pickerel: 0.06, brook: 0.012, bullhead: 0.005, brown: 0.015,
    pike: 0.055, salmon: 0.03, laketrout: 0.06, catfish: 0.075, shad: 0.075, burbot: -0.03, tautog: -0.005, bream: 0.06, bonefish: 0.08, trevally: 0.09, surfperch: 0.05, peacock: 0, coho: 0.025 }[id] ?? 0.035, tall = Math.min(0.125, 0.085 + deep * 0.09);
  fin(spread(10, k => [0, (0.5 - k) * 2 * 0.024, TAIL + 0.012]), spread(10, k => { const e = (0.5 - k) * 2; return [0, e * tall, TAIL - 0.13 + fork * (1 - Math.abs(e) ** 1.3) + 0.012 * e * e]; }));
  // The face: the mouth, the gill cover's edge, the eye.
  const ink = back.clone().multiplyScalar(0.35), jaw = id === 'largemouth' ? 0.17 : id === 'pickerel' || id === 'pike' ? 0.16 : id === 'peacock' ? 0.15 : id === 'bullhead' || id === 'catfish' ? 0.07 : 0.1;
  strip(ink, [[0.0, Math.PI * 0.55], [jaw * 0.5, Math.PI * 0.6], [jaw, Math.PI * 0.68]], 0.007);
  strip(ink, [[0.225, 0.5], [0.262, 0.95], [0.275, 1.5], [0.262, 2.05], [0.225, 2.5]], 0.01);
  const eyeR = id === 'crappie' || id === 'bluegill' || id === 'pumpkinseed' || ['rockbass', 'walleye', 'bream'].includes(id) ? 0.03 : ['bullhead', 'catfish', 'burbot'].includes(id) ? 0.013 : 0.022;
  spot(id === 'rockbass' || id === 'smallmouth' || id === 'peacock' ? 0xc0392b : id === 'walleye' ? 0xdfe8e0 : 0xe6d27a, 0.115, 1.12, eyeR, 0.005, [1, -1], 10); spot(0x0a0a0a, 0.115, 1.12, eyeR * 0.6, 0.008, [1, -1], 8); spot(0xffffff, 0.108, 1.0, eyeR * 0.18, 0.01, [1, -1], 5);
  if (id === 'bullhead' || id === 'catfish') for (const s of [1, -1]) for (const [a, w, d] of [[1.3, 0.09, -0.02], [2.1, 0.07, -0.07], [2.6, 0.05, -0.08]]) {     // barbels
    const p = skin(0.03, a * s), q = [p[0] + s * w, p[1] + d, p[2] - 0.05], k = ink; for (const v of [p, q, [p[0], p[1] - 0.01, p[2]]]) vert(v, [0, 0, 1], k);
  }
  // Markings, just proud of the skin.
  const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(Math.round(inches * 97) + id.length), dark = back.clone().multiplyScalar(0.55);
  if (f.pattern === 'bars') for (let k = 0; k < 7; k++) strip(dark, [[0.33 + k * 0.085, 0.12], [0.335 + k * 0.085, 0.9], [0.34 + k * 0.085, id === 'perch' ? 1.9 : 1.6]], id === 'perch' ? 0.036 : 0.022);
  if (f.pattern === 'stripe') { strip(dark, spread(12, k => [0.14 + 0.84 * k, 1.5 + 0.06 * Math.sin(k * 40)]), 0.034); for (let k = 0; k < 9; k++) spot(dark, 0.3 + k * 0.075, 1.5 + 0.12 * (rnd() - 0.5), 0.02 + 0.008 * rnd()); }
  if (f.pattern === 'rainbow') { strip(0xd8708a, spread(12, k => [0.13 + 0.82 * k, 1.5]), 0.036); strip(0xe39aa8, spread(12, k => [0.16 + 0.78 * k, 1.5]), 0.014, 0.004); }
  if (f.pattern === 'chain') for (const [a, off] of [[1.05, 0], [1.75, 0.5]]) strip(dark, spread(26, k => [0.28 + 0.66 * k, a + 0.32 * Math.sin((k * 7 + off) * Math.PI * 2)]), 0.009);
  if (f.pattern === 'lines') for (let k = 0; k < 7; k++) strip(0x20282c, spread(14, t => [0.24 + 0.72 * t, 0.62 + k * 0.2 + 0.02 * Math.sin(t * 30 + k)]), 0.0085);   // a striper's seven or so
  if (f.pattern === 'mack') for (let k = 0; k < 15; k++) strip(0x0c2a30, [[0.2 + k * 0.05, 0.1], [0.215 + k * 0.05, 0.5], [0.2 + k * 0.05, 0.8], [0.212 + k * 0.05, 1.1]], 0.013);
  if (f.pattern === 'scales') for (let i = 0; i < 15; i++) for (let j = 0; j < 6; j++) spot(j % 2 ? dark : 0x7a6228, 0.3 + (i + (j % 2) / 2) * 0.042, 0.45 + j * 0.3, 0.0095, 0.003, [1, -1], 4);
  if (f.pattern === 'pike') for (let k = 0; k < 40; k++) { const u = 0.26 + 0.7 * ((k + rnd()) / 40), a = 0.55 + 1.3 * rnd(); strip(0xe2dc9a, [[u, a], [Math.min(0.97, u + 0.028), a + 0.02]], 0.011); }   // pale dashes on green
  if (f.pattern === 'saddles') { for (let k = 0; k < 6; k++) strip(dark, [[0.24 + k * 0.12, 0.06], [0.25 + k * 0.12, 0.7], [0.235 + k * 0.12, 1.15]], 0.04); }
  if (f.pattern === 'peacock') { for (let k = 0; k < 3; k++) strip(0x1c2416, [[0.36 + k * 0.17, 0.1], [0.365 + k * 0.17, 0.9], [0.36 + k * 0.17, 1.6]], 0.045); spot(0xe8d24a, 0.965, 1.4, 0.026, 0.004); spot(0x101010, 0.965, 1.4, 0.017, 0.007); }   // three bars, and an eye by the tail
  if (f.pattern === 'mottle') for (let k = 0; k < 22; k++) spot(k % 3 ? 0x1a1a15 : 0x74705e, 0.28 + 0.68 * ((k + rnd()) / 22), 0.4 + 1.9 * rnd(), 0.022 + 0.014 * rnd(), 0.003);
  if (f.pattern === 'shoulder') for (let k = 0; k < 5; k++) spot(0x22343a, 0.29 + k * 0.055, 1.12, 0.012 - 0.0014 * k);          // a row of spots back from the gill
  if (f.pattern === 'gilt') { strip(0xf0c030, [[0.05, 0.55], [0.065, 0.95]], 0.022, 0.006); spot(0x20262a, 0.28, 1.0, 0.026); spot(0xd89a5a, 0.25, 1.5, 0.018); for (let k = 0; k < 6; k++) strip(0x9aa6ac, spread(12, t => [0.32 + 0.6 * t, 0.6 + k * 0.24]), 0.005); }
  if (f.pattern === 'redfins') for (let k = 0; k < 8; k++) strip(k % 2 ? 0xb8705a : 0x8a8a74, [[0.32 + k * 0.075, 0.15], [0.325 + k * 0.075, 0.9], [0.32 + k * 0.075, 1.5]], 0.018);
  if (id === 'cutthroat') for (const a of [2.5]) strip(0xe0401c, [[0.08, a], [0.16, a - 0.06], [0.23, a - 0.12]], 0.022, 0.006);                              // the red slash it is named for
  const SPOTS = { spots: [0x26301c], brookie: [0xe8e0a0, 0xe8e0a0, 0xe8e0a0, 0xd83020], brownie: [0x1a1208, 0x1a1208, 0xc83a20], rainbow: [0x181818], cutt: [0x1a1510], pale: [0xe4dcb8, 0xd8d8c8], flecks: [0x1c2226], dots: id === 'trevally' ? [0x123a80] : [0x2a2e34] }[f.pattern];
  if (SPOTS) for (let k = 0, n = f.pattern === 'spots' ? 26 : 34; k < n; k++) { const u = 0.29 + 0.68 * ((k + rnd()) / n), a = 0.3 + (f.pattern === 'rainbow' || f.pattern === 'flecks' ? 0.9 : 1.35) * rnd(), C = SPOTS[k % SPOTS.length]; if (C === 0xd83020 || C === 0xc83a20) spot(0x8fb0c8, u, a, 0.0135); spot(C, u, a, (C === 0xd83020 ? 0.008 : 0.0095) * (0.8 + 0.5 * rnd()), 0.005); }
  if (id === 'pumpkinseed' || id === 'bluegill') { spot(0x101828, 0.285, 1.32, 0.03); if (id === 'pumpkinseed') spot(0xe03a20, 0.31, 1.32, 0.011, 0.006); for (const a of [1.55, 1.85]) strip(0x3f9fb0, [[0.06, a], [0.14, a + 0.05], [0.22, a]], 0.007); }   // the ear flap, the blue on the cheek
  const [mat, wag] = fishSkin(L), mesh = new THREE.Mesh(geometryOf(pos, nor, col), mat), g = new THREE.Group();
  mesh.castShadow = true; g.add(mesh);
  // Where hands and a line go, in the fish's own metres: half its depth under it at the shoulders and at the wrist of the tail, and the mouth.
  g.userData = { wag, long: L, deepAt: z => high(uOf(z)) * L, mouth: new THREE.Vector3(0, -0.012 * L, (HEAD + 0.005) * L) };
  return g;
}

// ---- Rods: a cork grip, the reel (a spincast's nose cone, a spinning reel with its bail, a fly reel, or none) on its seat with a handle that
// turns, and the blank in eight joints that bend under load, a line guide on each. rod.crank is the handle: { at, r, out } in the rod's own metres.
const ROD_LOOK = { zebco33: [1.83, 0x1a1a1a, 'spincast', null, 0xb02a24], featherlight: [1.68, 0xd2a628, 'spinning', null, 0x7a1f1a], uglystik: [2.1, 0x1c1c1c, 'spinning', 0xf2f2f2, 0xc23a24], redington: [2.6, 0x2a3a2a, 'fly', null, 0x9a7a3a],
  surf: [3.35, 0x1f4b57, 'spinning', 0xffb02e, 0xe4572e], fenglass: [2.6, 0xc89a3a, 'fly', null, 0x4a2a1a], tenkara: [3.3, 0x111111, 'none', null, 0x8a1f1f] };
const CORK = 0xc8a070, CORK2 = 0xb58a5a, METAL = 0x9aa0a6, DARK = 0x26272b;
export function rodMesh(id) {
  const [len, color, reel, tip, wrap] = ROD_LOOK[id], root = new THREE.Group(), joints = [], N = 8, fly = reel === 'fly' || reel === 'none';
  // The grip: rings of cork turned to a shape, a butt cap, the reel's seat.
  const cork = (reel === 'none' ? [[-0.24, 0.016], [-0.19, 0.0135], [-0.08, 0.012], [0.02, 0.0145], [0.1, 0.0115], [0.14, 0.008]] : fly ? [[-0.06, 0.0125], [-0.02, 0.0145], [0.03, 0.0125], [0.09, 0.0145], [0.13, 0.0105], [0.15, 0.007]] : [[-0.2, 0.0145], [-0.12, 0.0125], [-0.04, 0.0125], [0.02, 0.0135], [0.12, 0.0135], [0.15, 0.008]]);
  const parts = [];
  for (let i = 0; i < cork.length - 1; i++) { const [z0, r0] = cork[i], [z1, r1] = cork[i + 1], n = Math.max(1, Math.round((z1 - z0) / 0.03)); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; parts.push([alongZ(r0 + (r1 - r0) * b, r0 + (r1 - r0) * a, (z1 - z0) / n, 12), (i + k) % 3 === 1 ? CORK2 : CORK, 0, 0, z0 + (z1 - z0) * (a + b) / 2]); } }
  parts.push([ball(0.0155, 10, 6), DARK, 0, 0, cork[0][0] - (fly && reel !== 'none' ? 0.1 : 0)]);
  const crank = { group: new THREE.Group(), at: null, r: 0, out: 0 };
  let spool = new THREE.Vector3(0, -0.01, 0.12), rotor = null;
  if (reel === 'spincast') {
    parts.push([alongZ(0.011, 0.011, 0.075, 10), DARK, 0, 0.006, 0.08], [box(0.012, 0.018, 0.05), DARK, 0, 0.016, 0.085]);
    parts.push([alongZ(0.03, 0.03, 0.045, 16), 0x2b2c31, 0, 0.046, 0.075], [alongZ(0.0315, 0.0315, 0.01, 16), wrap, 0, 0.046, 0.1], [alongZ(0.009, 0.03, 0.045, 16), 0xb9bec4, 0, 0.046, 0.127], [alongZ(0.005, 0.009, 0.008, 10), 0xe6e8ea, 0, 0.046, 0.153]);
    parts.push([box(0.018, 0.012, 0.02), 0xb02a24, 0, 0.056, 0.045]);     // the button
    Object.assign(crank, { at: new THREE.Vector3(0.033, 0.046, 0.075), r: 0.034, out: 0.022 }); spool.set(0, 0.046, 0.157);
  } else if (reel === 'spinning') {
    parts.push([box(0.008, 0.012, 0.075), DARK, 0, -0.016, 0.07], [box(0.009, 0.06, 0.014), DARK, 0, -0.045, 0.066], [ball(0.021, 10, 8).scale(0.8, 1, 1.15), DARK, 0, -0.082, 0.058]);
    parts.push([alongZ(0.004, 0.004, 0.05, 6), METAL, 0, -0.082, 0.1]);
    rotor = merged([[alongZ(0.0235, 0.021, 0.026, 14), 0x3a3b41, 0, 0, 0], [alongZ(0.019, 0.019, 0.024, 14), wrap, 0, 0, 0.022], [alongZ(0.0165, 0.0165, 0.013, 14), 0xdfe4d8, 0, 0, 0.024], [alongZ(0.0205, 0.0205, 0.003, 14), METAL, 0, 0, 0.034], [box(0.006, 0.007, 0.05), 0x3a3b41, 0.026, 0, 0.012], [box(0.006, 0.007, 0.05), 0x3a3b41, -0.026, 0, 0.012],
      [new THREE.TorusGeometry(0.0265, 0.0013, 5, 14, Math.PI), METAL, 0, 0, 0.037]]);
    rotor.position.set(0, -0.082, 0.092); root.add(rotor);
    Object.assign(crank, { at: new THREE.Vector3(0.022, -0.082, 0.055), r: 0.04, out: 0.03 }); spool.set(0, -0.062, 0.118);
  } else if (reel === 'fly') {
    parts.push([alongZ(0.0105, 0.0105, 0.1, 10), 0x5a3a24, 0, 0, -0.11], [alongZ(0.0125, 0.0125, 0.012, 10), METAL, 0, 0, -0.065], [alongZ(0.0125, 0.0125, 0.012, 10), METAL, 0, 0, -0.15], [box(0.008, 0.02, 0.05), DARK, 0, -0.018, -0.11]);
    parts.push([alongX(0.038, 0.022, 20), 0x3a3b41, 0, -0.062, -0.11], [alongX(0.03, 0.0235, 16), 0xb8c46a, 0, -0.062, -0.11], [alongX(0.012, 0.026, 10), METAL, 0, -0.062, -0.11]);
    for (let k = 0; k < 6; k++) parts.push([alongX(0.0055, 0.0245, 6), 0x17181b, 0, -0.062 + 0.034 * Math.sin(k * Math.PI / 3), -0.11 + 0.034 * Math.cos(k * Math.PI / 3)]);
    Object.assign(crank, { at: new THREE.Vector3(0.013, -0.062, -0.11), r: 0.026, out: 0.018 }); spool.set(0, -0.03, -0.085);
  }
  root.add(merged(parts));
  if (crank.at) {                                    // the handle: an arm (a fly reel's knob is on its rim) and a knob to turn it by
    const p = reel === 'fly' ? [] : [[alongX(0.005, 0.014, 8), METAL, 0.005, 0, 0], [box(0.004, 0.009, crank.r * 1.35), METAL, 0.012, 0, crank.r * 0.32]];
    p.push([alongX(reel === 'fly' ? 0.0055 : 0.0075, 0.024, 10), reel === 'fly' ? 0xe0d2b0 : DARK, 0.004 + crank.out * 0.7, 0, crank.r]);
    crank.group.add(merged(p)); crank.group.position.copy(crank.at); root.add(crank.group);
  }
  let parent = root;
  for (let k = 0; k < N; k++) {
    const seg = len / N, thin = q => 0.0062 * (1 - q) ** 0.8 + 0.0013, r0 = thin(k / N), r1 = thin((k + 1) / N);
    const j = new THREE.Group(); j.position.z = k ? seg : 0.14; parent.add(j);
    const p = [[alongZ(r1, r0, seg, 7), tip && k === N - 1 ? tip : color, 0, 0, seg / 2]], hoop = reel === 'spinning' ? 0.013 * (1 - k / N) ** 1.4 + 0.0028 : 0.0045 * (1 - k / N) + 0.002, under = reel === 'spincast' ? 1 : -1;
    if (reel !== 'none') {                           // a guide at the end of each joint, whipped on with coloured thread; the last is the tip top
      const drop = under * (r1 + hoop + 0.003);
      p.push([new THREE.TorusGeometry(hoop, 0.0008, 4, 10), METAL, 0, drop, seg - 0.004], [box(0.0012, 0.005, 0.014), METAL, 0, under * (r1 + 0.001), seg - 0.01], [alongZ(r1 * 1.25, r1 * 1.3, 0.02, 7), wrap, 0, 0, seg - 0.012]);
      j.userData.guide = new THREE.Vector3(0, drop, seg - 0.004);
    } else if (k % 2 === 1) p.push([alongZ(r1 * 1.3, r1 * 1.35, 0.012, 7), wrap, 0, 0, seg - 0.01]);
    if (k === 0) p.push([alongZ(0.0068, 0.0075, 0.03, 8), wrap, 0, 0, 0.02]);
    j.add(merged(p)); joints.push(j); parent = j;
  }
  const end = new THREE.Object3D(); end.position.z = len / N; parent.add(end);
  return { root, joints, end, len, reel, crank: crank.at ? crank : null, rotor, spool, gripZ: reel === 'spinning' ? 0.045 : reel === 'none' ? 0.03 : reel === 'fly' ? 0.045 : -0.005 };
}

// ---- What is on the end of the line, life size (angling.js makes it bigger the farther off it is, to be seen out on the water). A bobber has
// its hook and worm hanging under it: userData.below, hidden once it floats. ----
export function lureMesh(id) {
  const L = F.LURES[id], g = new THREE.Group(), parts = [], hook = (z, y = -0.006, s = 1) => parts.push([new THREE.TorusGeometry(0.006 * s, 0.0007, 4, 10, Math.PI * 1.35).rotateY(Math.PI / 2).rotateX(-0.6), 0xb8bcc2, 0, y - 0.005 * s, z]);
  const eyes = (x, y, z, r = 0.0035) => { for (const s of [-1, 1]) parts.push([ball(r, 6, 5), 0xf2e6a0, s * x, y, z], [ball(r * 0.6, 5, 4), 0x0a0a0a, s * (x + r * 0.55), y, z]); };
  if (L.look === 'bobber') {
    parts.push([new THREE.SphereGeometry(0.03, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xd8261c], [new THREE.SphereGeometry(0.03, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xf4f4f4], [new THREE.CylinderGeometry(0.0305, 0.0305, 0.003, 14), 0xffffff], [new THREE.CylinderGeometry(0.0035, 0.0045, 0.03, 8), 0xd8261c, 0, 0.042, 0], [new THREE.CylinderGeometry(0.003, 0.003, 0.02, 6), 0xf4f4f4, 0, -0.037, 0]);
    const below = merged([[new THREE.CylinderGeometry(0.0006, 0.0006, 0.15, 3), 0xe8f0e0, 0, -0.12, 0], [new THREE.TorusGeometry(0.009, 0.001, 4, 10, Math.PI * 1.4), 0xb8bcc2, 0, -0.203, 0], [new THREE.TorusGeometry(0.011, 0.0038, 6, 10, Math.PI * 1.3).rotateY(0.6), 0xb06a58, 0.002, -0.207, 0], [new THREE.CylinderGeometry(0.0038, 0.0022, 0.03, 6).rotateZ(0.5), 0xb06a58, 0.012, -0.224, 0.004], [ball(0.004, 6, 4), 0x6a6d72, 0, -0.17, 0]]);
    g.add(below); g.userData.below = below;
  }
  else if (L.look === 'dry' || L.look === 'spider') {
    parts.push([alongZ(0.0016, 0.0028, 0.026, 7), L.color], [new THREE.ConeGeometry(0.004, 0.022, 5).rotateX(-Math.PI / 2), 0xc8a070, 0, 0.002, -0.024]); hook(-0.008, -0.002);
    for (const s of [-1, 1]) parts.push([box(0.0012, 0.022, 0.009).rotateZ(s * 0.35), 0xf0ece0, s * 0.005, 0.012, 0.006]);
    for (let k = 0; k < 10; k++) parts.push([box(0.0007, 0.02, 0.0007).rotateZ(k * Math.PI / 5), 0x9a6a3a, 0, 0, 0.008]);
    if (L.look === 'spider') for (const s of [-1, 1]) for (const z of [-0.004, 0.006]) parts.push([box(0.045, 0.0012, 0.0012), 0xf4f4f4, s * 0.012, 0.001, z]);
  }
  else if (L.look === 'frog') { parts.push([ball(0.017, 10, 7).scale(1, 0.62, 1.35), L.color], [ball(0.0155, 10, 6).scale(1, 0.5, 1.25), 0xe8e2a8, 0, -0.004, 0]); eyes(0.008, 0.009, 0.013, 0.0045); for (const x of [-1, 1]) for (let k = 0; k < 4; k++) parts.push([box(0.0016, 0.0016, 0.045).rotateY(x * 0.08 * k), k % 2 ? 0xf2d22e : L.color, x * (0.008 + k * 0.002), -0.002, -0.042]); hook(-0.016, 0.008, 1.3); }
  // The sea's: deer hair on a painted lead, a slab of steel with its feather, a long plug, an eel.
  else if (L.look === 'bucktail') {
    parts.push([ball(0.011, 10, 7).scale(0.8, 1, 1.2), L.color, 0, 0, 0.02], [alongZ(0.0045, 0.0055, 0.008, 8), 0xd43a2a, 0, 0, 0.006]); eyes(0.008, 0.003, 0.025, 0.003); hook(-0.03, 0.002, 1.6);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.002 + 0.004 * ((i * 7) % 5) / 5; parts.push([box(0.0011, 0.0011, 0.058).rotateX(Math.sin(a) * 0.11).rotateY(-Math.cos(a) * 0.11), i % 6 ? 0xf7f5ea : 0xd43a2a, Math.cos(a) * q, Math.sin(a) * q, -0.022]); }
  }
  else if (L.look === 'tin') {
    parts.push([box(0.016, 0.0065, 0.066), L.color], [box(0.0162, 0.0067, 0.018), 0x2a7f8f, 0, 0, 0.012], [new THREE.TorusGeometry(0.004, 0.0008, 4, 8), METAL, 0, 0, 0.037]); hook(-0.042, 0, 1.4);
    for (let i = 0; i < 5; i++) parts.push([box(0.0012, 0.0012, 0.028), 0xf2e24a, (i - 2) * 0.002, -0.004, -0.052]);
  }
  else if (L.look === 'pencil') {
    parts.push([alongZ(0.0105, 0.006, 0.05, 12), 0xe4572e, 0, 0, -0.048], [alongZ(0.0045, 0.0105, 0.09, 12), 0xf5f2e6, 0, 0, 0.022], [alongZ(0.0046, 0.0106, 0.09, 12).scale(0.96, 0.7, 1), L.color, 0, 0.0036, 0.0225]); eyes(0.0062, 0.003, 0.045, 0.003); hook(0.005, -0.006, 1.5); hook(-0.066, -0.002, 1.5);
  }
  else if (L.look === 'eel') {
    for (let i = 0; i < 9; i++) { const z = 0.06 - i * 0.019, q = 0.0068 * (1 - i * 0.075); parts.push([alongZ(q, q * 0.96, 0.021, 8).rotateY(0.22 * Math.sin(i * 1.3)), i % 2 ? L.color : 0x26302e, 0.004 * Math.sin(i * 1.1), 0, z]); }
    parts.push([ball(0.0072, 8, 6).scale(0.95, 0.85, 1.5), L.color, 0, 0, 0.073]); eyes(0.0056, 0.002, 0.077, 0.0016); hook(0.03, -0.004, 1.5);
  }
  else if (L.look === 'popper') { parts.push([alongZ(0.0155, 0.009, 0.036, 12), L.color], [alongZ(0.013, 0.0155, 0.004, 12), 0xf4f4f4, 0, 0, 0.02], [ball(0.009, 8, 5), L.color, 0, 0, -0.018]); eyes(0.012, 0.005, 0.008); for (let k = 0; k < 7; k++) parts.push([box(0.0012, 0.0012, 0.034).rotateY((k - 3) * 0.09).rotateX((k % 3 - 1) * 0.1), k % 2 ? 0x30c040 : 0xf2d22e, (k - 3) * 0.0016, 0, -0.038]); hook(-0.004, -0.013, 1.2); }
  else if (L.look === 'minnow') { parts.push([ball(0.016, 12, 8).scale(0.5, 0.72, 2.3), L.color], [ball(0.0152, 10, 6).scale(0.5, 0.6, 2.2), 0xf2f0e8, 0, -0.0025, 0], [box(0.012, 0.0012, 0.013).rotateX(0.5), 0xdfeef4, 0, -0.008, 0.04], [box(0.0015, 0.018, 0.012), L.color, 0, 0, -0.04]); eyes(0.0055, 0.002, 0.026); hook(0.006, -0.01, 1.1); hook(-0.03, -0.004, 1.1); }
  else if (L.look === 'spoon') { parts.push([ball(0.018, 12, 6).scale(1, 0.16, 1.9), L.color], [ball(0.012, 10, 5).scale(0.55, 0.2, 2), 0xb52a20, 0.004, 0.0012, 0.002], [new THREE.TorusGeometry(0.004, 0.0008, 4, 8), METAL, 0, 0, 0.037]); hook(-0.04, 0, 1.4); }
  else if (L.look === 'spinner') {
    parts.push([alongZ(0.0009, 0.0009, 0.05, 5), 0xcccccc], [alongZ(0.0035, 0.005, 0.016, 8), 0xc9a13a, 0, 0, -0.006], [ball(0.0035, 6, 5), 0xb52a20, 0, 0, 0.005]); hook(-0.026, 0, 1.2);
    for (let k = 0; k < 7; k++) parts.push([box(0.0012, 0.0012, 0.02).rotateY((k - 3) * 0.1), 0x6a4a2a, (k - 3) * 0.001, 0, -0.036]);
    const blade = merged([[ball(0.01, 8, 5).scale(0.75, 0.14, 1.35), 0xeceef0, 0, 0.0085, -0.002]]); g.add(blade); g.userData.blade = blade;
  }
  else { parts.push([alongZ(0.0035, 0.0065, 0.05, 8), L.color], [ball(0.0068, 8, 6), 0x6a6d72, 0, 0, 0.026], [new THREE.ConeGeometry(0.0045, 0.034, 6).rotateX(-Math.PI / 2), L.color, 0, 0, -0.04]); hook(-0.012, 0.004); }
  g.add(merged(parts));
  return g;
}

// ---- Your own arms, from the shoulders down, in what you wear: a sleeve as long as your top's (or the layer over it), bare arm, a cuff, and
// hands with fingers. Drawn in a space of their own whose middle is your eyes: +x your left, +y up, +z the way you face. ----
export function makeArms(state) {
  const w = worn(state), group = new THREE.Group();
  const arms = [-1, 1].map(s => {
    const fist = makeOwnHand(1, ...w.hand); group.add(fist); const parts = makeArmParts(group, w.arm), wrist = new THREE.Object3D(); group.add(wrist);
    return { s, parts, wrist, fist, shoulder: new THREE.Vector3(s * SHOULDER[0], SHOULDER[1], SHOULDER[2]), hint: new THREE.Vector3(s * 0.55, -0.8, -0.25) };
  });
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), W = new THREE.Vector3(), S = new THREE.Vector3();
  return {
    group, wrists: arms.map(a => a.wrist),
    // Put a hand (0 the right, 1 the left) at `at`, turned by q (its fingers along q's z, the back of it along q's y), and the arm behind it.
    // shift: how far the shoulders have come along with it.
    lay(i, at, q, curl, thumb, shift) {
      const a = arms[i]; Y.set(0, 1, 0).applyQuaternion(q); Z.set(0, 0, 1).applyQuaternion(q); X.crossVectors(Y, Z); if (a.s > 0) X.negate();
      layHand(a.fist, { x: X, y: Y, z: Z, at, curl, thumb });
      W.copy(at).addScaledVector(Z, -0.052); S.copy(a.shoulder).add(shift);
      const e = bend(S, W, a.hint);                        // reaching, the shoulder goes with it: an arm never comes apart
      a.parts.lay(S.set(a.s * (SHOULDER[0] + PAST[0]), SHOULDER[1] + PAST[1], SHOULDER[2] + PAST[2]).add(shift), e, W, X); a.wrist.position.copy(W);
    },
    dispose() { group.removeFromParent(); group.traverse(o => o.geometry?.dispose()); },
  };
}

// A hand auger for the ice: a cranked handle over a screw. Its middle is where the point is; at(a) is where each hand goes for a turn a.
export function augerMesh() {
  const g = new THREE.Group(), up = (r, h, x, y, z, c) => [new THREE.CylinderGeometry(r, r, h, 8), c, x, y, z], parts = [up(0.012, 0.62, 0, 0.5, 0, 0x2f5f9a), up(0.012, 0.2, 0.13, 0.91, 0, 0x2f5f9a), [alongX(0.012, 0.13, 8), 0x2f5f9a, 0.065, 0.81, 0], [alongX(0.012, 0.13, 8), 0x2f5f9a, 0.065, 1.01, 0], up(0.019, 0.11, 0.13, 0.91, 0, DARK), up(0.012, 0.08, 0, 1.05, 0, 0x2f5f9a), [ball(0.034, 12, 8), DARK, 0, 1.11, 0]];
  for (let k = 0; k < 22; k++) parts.push([box(0.095, 0.004, 0.05).rotateY(k * 0.62), k % 2 ? METAL : 0xb8bec4, 0, 0.02 + k * 0.014, 0]);
  g.add(merged(parts)); return g;
}
