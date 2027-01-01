// How a mini golf course looks (minigolf.js has the holes' rules, golfcourses.js the courses, venues.js where they stand): felt on a
// deck, rails that follow it up and down, and whatever the hole has in the way. What stands still is one mesh a hole, the
// felt another, and each thing that moves one more. Looks only: the ball never asks this file anything.
import * as THREE from 'three';
import { CUP_R, CUP_DEEP, ballY, baseAt, heightAt, inside, within, surface, crankBar, moverAt, millTurn, pipeYaw } from './minigolf.js';

const PI = Math.PI, WHITE = 0xf4f1e8, WOOD = 0x8a6238, STONE = 0x8d8f8c, IRON = 0x5b6066, DARK = 0x1c1c1e, LEAF = 0x3f7d3a, ROCK = 0xb5623a, RED = 0xc8321f;
const skin = new THREE.MeshLambertMaterial({ vertexColors: true }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();

// Shapes gathered into one mesh with their colours on the vertices. Boxes, cylinders and cones stand on their y; a ball is round its.
function soup() {
  const pos = [], nor = [], col = [], o = [0, 0, 0];
  const s = {
    at: (x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return s; },   // where 0 is, for what follows
    add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)));
      C.set(color);
      const a = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < a.length; i += 3) { pos.push(a[i] + o[0], a[i + 1] + o[1], a[i + 2] + o[2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(C.r, C.g, C.b); }
      g.dispose(); geo.dispose();
      return s;
    },
    box: (w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0) => s.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, rx, ry, rz),
    cyl: (top, foot, h, color, x, y, z, n = 10) => s.add(new THREE.CylinderGeometry(top, foot, h, n), color, x, y + h / 2, z),
    ball: (r, color, x, y, z, sy = 1, sz = 1, ry = 0) => s.add(new THREE.SphereGeometry(r, 9, 6), color, x, y, z, 0, ry, 0, 1, sy, sz),
    rock: (r, color, x, y, z, sy = 1, ry = 0) => s.add(new THREE.DodecahedronGeometry(r), color, x, y, z, 0, ry, 0, 1, sy, 1),
    disc: (r, color, x, y, z) => s.add(new THREE.CircleGeometry(r, 18), color, x, y, z, -PI / 2),
    // A four-cornered face, its corners anticlockwise as seen from its front.
    quad(a, b, c, d, color) {
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
      C.set(color);
      for (const p of [a, b, c, a, c, d]) { pos.push(p[0] + o[0], p[1] + o[1], p[2] + o[2]); nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(C.r, C.g, C.b); }
      return s;
    },
    mesh(shadow = true) {
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, skin);
      m.castShadow = shadow;
      return m;
    },
  };
  return s;
}

// ---- Things to go round: s, where (x, y, z), how wide (r), and a number for variety. ----
const POSTS = {
  pin: (s, x, y, z, r) => s.cyl(r * 0.8, r, 0.22, WHITE, x, y, z).cyl(r * 0.85, r * 0.85, 0.05, 0xe63946, x, y + 0.14, z).ball(r * 0.9, WHITE, x, y + 0.24, z),
  tree: (s, x, y, z, r) => s.cyl(r * 0.6, r, 0.5, 0x6b4a2f, x, y, z, 7).ball(r * 2.6, LEAF, x, y + 0.62, z, 0.85).ball(r * 1.7, 0x4f9145, x + r, y + 0.78, z + r * 0.6),
  maple: (s, x, y, z, r, i) => s.cyl(r * 0.55, r, 0.5, 0x5f4a3a, x, y, z, 7).ball(r * 2.3, [0xd9541e, 0xe58a1f, 0xc23b22][i % 3], x, y + 0.64, z, 0.9).ball(r * 1.5, 0xf0a32f, x - r, y + 0.8, z),
  bucket: (s, x, y, z, r) => s.cyl(r, r * 0.8, 0.17, 0xb9bfc5, x, y, z, 14).cyl(r * 1.06, r * 1.06, 0.015, IRON, x, y + 0.16, z, 14).disc(r * 0.9, 0x8a5a24, x, y + 0.178, z),
  palm(s, x, y, z, r) {
    for (let k = 0; k < 5; k++) s.cyl(r * 0.45, r * 0.62, 0.13, k % 2 ? 0x9a7a4f : 0x83663f, x + k * 0.008, y + k * 0.12, z, 7);
    s.cyl(r, r, 0.03, 0xd9c48a, x, y, z);
    for (let k = 0; k < 7; k++) s.box(0.055, 0.012, 0.32, k % 2 ? 0x3f9142 : 0x2f7a37, x + 0.04 + Math.sin(k * 0.9) * 0.14, y + 0.6, z + Math.cos(k * 0.9) * 0.14, k * 0.9, 0.45);
  },
  stack: (s, x, y, z, r) => { s.cyl(r * 0.62, r, 0.95, 0x9a4a38, x, y, z, 12).cyl(r * 0.72, r * 0.72, 0.06, 0x6e3428, x, y + 0.92, z, 12).disc(r * 0.5, DARK, x, y + 0.985, z); for (const k of [0.3, 0.6]) s.cyl(r * (1.02 - k * 0.38), r * (1.03 - k * 0.38), 0.03, 0xc8bfae, x, y + k, z, 12); },
  lodge(s, x, y, z, r) { s.ball(r, 0x5a4027, x, y, z, 0.8); for (let k = 0; k < 14; k++) s.box(0.018, 0.018, r * 1.2, k % 2 ? 0x8a6a45 : 0x6b4f33, x + Math.sin(k * 2.4) * r * 0.55, y + r * (0.35 + 0.3 * Math.cos(k * 1.7) ** 2), z + Math.cos(k * 2.4) * r * 0.55, k * 1.1, 0.5); },
  lighthouse: (s, x, y, z, r) => { s.cyl(r, r, 0.06, STONE, x, y, z, 14); for (let k = 0; k < 5; k++) s.cyl(r * (0.72 - k * 0.07), r * (0.79 - k * 0.07), 0.17, k % 2 ? 0xd62828 : WHITE, x, y + 0.06 + k * 0.17, z, 14); s.cyl(r * 0.55, r * 0.55, 0.03, IRON, x, y + 0.91, z, 14).cyl(r * 0.3, r * 0.3, 0.12, 0xffe08a, x, y + 0.94, z).add(new THREE.ConeGeometry(r * 0.45, 0.12, 12), 0xd62828, x, y + 1.12, z); },
  silo: (s, x, y, z, r) => { s.cyl(r, r, 0.75, 0xbfc7cc, x, y, z, 14).add(new THREE.SphereGeometry(r, 14, 5, 0, 2 * PI, 0, PI / 2), 0x3f6fa3, x, y + 0.75, z); for (const k of [0.2, 0.4, 0.6]) s.cyl(r * 1.015, r * 1.015, 0.02, 0x8f989e, x, y + k, z, 14); },
  boulder: (s, x, y, z, r, i) => s.rock(r * 1.08, [0x8b8a85, 0x7a7c7e, 0x96908a][i % 3], x, y + r * 0.25, z, 0.85, i * 1.3),
  standing: (s, x, y, z, r, i) => s.box(r * 1.7, 0.42 + (i * 7 % 4) * 0.05, r * 1.2, i % 2 ? 0x84878a : 0x74787b, x, y - 0.02, z, Math.atan2(x, 1) + i * 0.7, 0.05, (i % 3 - 1) * 0.05),
  barrel: (s, x, y, z, r) => { s.cyl(r, r * 0.86, 0.17, 0x8a5a30, x, y, z, 14).cyl(r * 0.86, r, 0.17, 0x8a5a30, x, y + 0.17, z, 14).disc(r * 0.8, 0xa87444, x, y + 0.342, z); for (const k of [0.05, 0.27]) s.cyl(r * 0.98, r * 0.98, 0.025, IRON, x, y + k, z, 14); },
  redwood: (s, x, y, z, r, i) => { s.cyl(r * 0.8, r, 0.2, 0x7d3f2a, x, y, z, 11).cyl(r * 0.66, r * 0.8, 1.5, 0x8a4630, x, y + 0.2, z, 11); for (let k = 0; k < 8; k++) s.box(r * 0.14, 1.3, r * 0.1, 0x65301f, x + Math.sin(k * 0.785 + i) * r * 0.72, y + 0.2, z + Math.cos(k * 0.785 + i) * r * 0.72, k * 0.785 + i); s.disc(r * 0.6, 0xb8794f, x, y + 1.705, z); },
  seastack: (s, x, y, z, r, i) => s.cyl(r * 0.75, r, 0.3, 0x5a5550, x, y - 0.02, z, 7).cyl(r * 0.5, r * 0.78, 0.3, 0x6a645d, x + 0.02, y + 0.27, z, 6).cyl(r * 0.3, r * 0.52, 0.03, 0x5f8a45, x + 0.02, y + 0.57, z, 6),
  cypress: (s, x, y, z, r) => s.cyl(r * 0.5, r, 0.08, 0x5f4a35, x, y, z).ball(r * 1.05, 0x2f5a34, x, y + 0.52, z, 4.6).ball(r * 0.8, 0x386a3c, x + 0.02, y + 0.42, z + 0.02, 4),
  pine: (s, x, y, z, r) => { s.cyl(r * 0.5, r * 0.8, 0.16, 0x5f4630, x, y, z, 7); for (let k = 0; k < 3; k++) s.add(new THREE.ConeGeometry(r * (2.4 - k * 0.6), 0.32, 9), k % 2 ? 0x2f6b46 : 0x275c3b, x, y + 0.28 + k * 0.17, z); },
  cactus: (s, x, y, z, r) => { s.cyl(r * 0.8, r, 0.62, 0x4a8a4f, x, y, z, 9).ball(r * 0.8, 0x4a8a4f, x, y + 0.62, z); for (const k of [-1, 1]) s.box(r * 1.7, r * 0.7, r * 0.7, 0x4a8a4f, x + k * r * 1.5, y + 0.24 + k * 0.04, z).cyl(r * 0.4, r * 0.4, 0.22, 0x55965a, x + k * r * 2.1, y + 0.24 + k * 0.04, z, 8); s.ball(0.03, 0xf472b6, x, y + 0.72, z); },
  hoodoo: (s, x, y, z, r, i) => { let up = y; for (let k = 0; k < 5; k++) { const w = r * [1, 0.72, 0.8, 0.55, 1.05][k], t = [0.12, 0.14, 0.08, 0.12, 0.12][k]; s.cyl(w * 0.92, w, t, k % 2 ? 0xd9895a : ROCK, x + Math.sin(i * 2 + k) * 0.012, up, z, 8); up += t; } },
  lantern: (s, x, y, z, r) => s.cyl(r, r, 0.05, 0x7e827f, x, y, z, 6).cyl(r * 0.42, r * 0.5, 0.2, STONE, x, y + 0.05, z, 8).cyl(r * 0.85, r * 0.6, 0.05, 0x7e827f, x, y + 0.25, z, 6).box(r * 0.95, 0.1, r * 0.95, 0xffd98a, x, y + 0.3, z).add(new THREE.ConeGeometry(r * 1.35, 0.12, 6), 0x6f7371, x, y + 0.46, z).ball(r * 0.22, STONE, x, y + 0.54, z),
  crate: (s, x, y, z, r, i) => { const a = i * 0.9, w = r * 1.5; s.box(w, w * 0.95, w, [0xb98d55, 0xa87c48, 0xc49a63][i % 3], x, y, z, a); for (const k of [0.04, 0.42, 0.8]) s.box(w * 1.05, w * 0.12, w * 1.05, 0x8a6238, x, y + k * w, z, a); s.ball(r * 0.42, 0xa9c3cf, x, y + w, z, 0.5, 1.9, a + 0.5); },
  block: (s, x, y, z, r, i) => { const w = r * 1.55, c = [0xe5483b, 0x2f6fd0, 0xf0bd3a, 0x3f9a52, 0x8a4fb3]; s.box(w, w, w, c[i % 5], x, y, z, i * 0.8); if (i % 3 !== 1) s.box(w * 0.94, w * 0.94, w * 0.94, c[(i + 2) % 5], x, y + w, z, i * 1.9 + 0.4); if (i % 3 === 0) s.add(new THREE.ConeGeometry(w * 0.72, w * 0.8, 4), c[(i + 3) % 5], x, y + w * 2.34, z, 0, i + PI / 4); },
  peg: (s, x, y, z, r, i) => s.cyl(r, r, 0.17, 0xd9dee2, x, y, z, 10).ball(r * 1.15, [0xff5a5f, 0xf2b134, 0x4fd0c0][i % 3], x, y + 0.18, z, 0.8),
};

// ---- Things that go to and fro, facing +z, standing on 0. ----
const legs = (s, color, w, l, h) => { for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(0.035, h, 0.035, color, a * w, 0, b * l); };
const wheels = (s, w, zs, r) => { for (const [k, z] of zs) s.add(new THREE.CylinderGeometry(r, r, 0.03, 12), DARK, k * w, r, z, 0, 0, PI / 2); };
const MOVERS = {
  pendulum: (s, r) => s.add(new THREE.CylinderGeometry(r, r, 0.04, 20), 0xe0b03a, 0, r + 0.01, 0, 0, 0, PI / 2).add(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.05, 20), 0xf4d06f, 0, r + 0.01, 0, 0, 0, PI / 2).box(0.02, 0.8, 0.02, 0x8a6a2a, 0, r * 2, 0),
  trolley(s, r) { s.box(r * 1.5, 0.2, r * 2.3, 0xb3202a, 0, 0.05, 0).box(r * 1.52, 0.08, r * 2.1, 0xdfe9ee, 0, 0.13, 0).box(r * 1.55, 0.03, r * 2.4, 0xf2efe6, 0, 0.25, 0).box(0.01, 0.12, 0.01, DARK, 0, 0.28, -0.05); wheels(s, r * 0.7, [[-1, r * 0.7], [1, r * 0.7], [-1, -r * 0.7], [1, -r * 0.7]], 0.045); },
  loon: (s, r) => s.ball(r * 0.95, 0x20242a, 0, r * 0.35, 0, 0.55, 1.35).ball(r * 0.6, WHITE, 0, r * 0.22, r * 0.55, 0.5).cyl(r * 0.2, r * 0.28, r * 1.1, 0x16181c, 0, r * 0.5, r * 0.95, 8).ball(r * 0.33, 0x16181c, 0, r * 1.7, r * 1.02).add(new THREE.ConeGeometry(r * 0.12, r * 0.6, 6), 0x2f2f33, 0, r * 1.66, r * 1.5, PI / 2).cyl(r * 0.24, r * 0.26, r * 0.12, WHITE, 0, r * 0.95, r * 0.95, 8),
  buoy: (s, r) => s.cyl(r, r * 0.85, 0.08, 0xd62828, 0, 0, 0, 14).cyl(r * 0.3, r * 0.75, 0.24, 0xd62828, 0, 0.08, 0, 12).cyl(r * 0.45, r * 0.55, 0.06, WHITE, 0, 0.17, 0, 12).ball(r * 0.28, 0xffe08a, 0, 0.35, 0),
  cow(s, r) {
    legs(s, 0xf2efe6, r * 0.42, r * 0.7, 0.13);
    s.box(r * 1.15, r * 1.05, r * 2, 0xf6f4ee, 0, 0.12, 0).box(r * 0.7, r * 0.7, r * 0.7, 0xf6f4ee, 0, 0.24, r * 1.25).box(r * 0.5, r * 0.3, r * 0.2, 0xe8a7a0, 0, 0.25, r * 1.62);
    for (const [x, y, z, w, d] of [[0.3, 0.2, 0.05, 0.72, 0.8], [-0.32, 0.24, -0.5, 0.7, 0.6], [0.05, 0.12, 0.6, 1.05, 0.3]]) s.box(r * w, r * 0.72, r * d, 0x26262a, x * r, 0.12 + y * r, z * r);
    for (const k of [-1, 1]) s.box(r * 0.3, 0.02, 0.03, 0x26262a, k * r * 0.48, 0.24 + r * 0.55, r * 1.1);
    s.cyl(0.02, 0.03, 0.04, 0xd9a521, 0, 0.18, r * 1.05);
  },
  boat: (s, r) => { s.box(r * 1.3, 0.1, r * 1.9, 0x2f5d8a, 0, 0, 0).box(r * 0.92, 0.1, r * 0.92, 0x2f5d8a, 0, 0, r * 0.95, PI / 4).box(r * 1.36, 0.02, r * 1.95, WHITE, 0, 0.1, 0).box(r * 0.9, 0.12, r * 1.2, WHITE, 0, 0.12, -r * 0.1).box(r * 0.92, 0.04, r * 0.9, 0x33404d, 0, 0.16, -r * 0.05).cyl(0.035, 0.035, 0.12, 0xd62828, 0, 0.24, -r * 0.3); },
  sheep(s, r) { legs(s, 0x2b2b2e, r * 0.35, r * 0.5, 0.09); s.ball(r * 0.8, 0xf0ece0, 0, 0.09 + r * 0.7, 0, 0.9, 1.2).ball(r * 0.4, 0xf0ece0, 0, 0.09 + r * 1.2, r * 0.3).box(r * 0.45, r * 0.5, r * 0.55, 0x2b2b2e, 0, 0.09 + r * 0.6, r * 1.05); for (const k of [-1, 1]) s.box(r * 0.3, 0.015, 0.03, 0x2b2b2e, k * r * 0.35, 0.09 + r * 1.05, r * 0.95); s.box(0.03, 0.03, 0.03, 0x3f6fd1, 0, 0.09 + r * 1.42, -r * 0.4); },
  snowball: (s, r) => { s.ball(r, 0xf6fafc, 0, r * 0.96, 0).rock(r * 0.45, 0xe3ecf1, r * 0.5, r * 1.2, r * 0.45, 1, 1).rock(r * 0.4, 0xe3ecf1, -r * 0.45, r * 0.75, -r * 0.6, 1, 2).box(r * 0.12, r * 0.12, r * 1.3, 0x7a563b, r * 0.1, r * 1.5, -r * 0.2, 0.7, 0.5); },
  slug: (s, r) => { s.ball(r * 0.62, 0xe8c22a, 0, r * 0.3, 0, 0.62, 1.75).ball(r * 0.4, 0xdcb11f, 0, r * 0.5, r * 0.75, 0.8).ball(r * 0.16, 0x4a3d14, r * 0.2, r * 0.66, -r * 0.3).ball(r * 0.12, 0x4a3d14, -r * 0.22, r * 0.64, 0.02); for (const k of [-1, 1]) s.cyl(0.006, 0.008, 0.09, 0xdcb11f, k * r * 0.2, r * 0.7, r * 1, 5).ball(0.012, DARK, k * r * 0.2, r * 0.7 + 0.09, r * 1); },
  geyser: (s, r) => { for (let k = 0; k < 7; k++) s.rock(r * 0.36, 0x6d625b, Math.sin(k * 0.9) * r * 0.72, 0.02, Math.cos(k * 0.9) * r * 0.72, 0.7, k); s.cyl(r * 0.16, r * 0.4, 0.42, 0xcdeef5, 0, 0, 0, 8).ball(r * 0.5, 0xeafafc, 0, 0.44, 0, 0.8).ball(r * 0.3, WHITE, r * 0.3, 0.54, 0.02); },
  ape(s, r) { s.box(r * 1.15, 0.15, r * 0.85, 0x4f9fb0, 0, 0.05, r * 0.55).box(r * 0.95, 0.09, r * 0.7, 0xdfe9ee, 0, 0.2, r * 0.5).box(r * 1.0, 0.03, r * 0.75, 0x4f9fb0, 0, 0.28, r * 0.5).box(r * 1.25, 0.1, r * 1.15, 0x3f8797, 0, 0.07, -r * 0.45); for (let k = 0; k < 5; k++) s.ball(0.035, k % 2 ? 0xe5533d : 0xf2a33a, (k - 2) * r * 0.24, 0.18, -r * 0.45 + (k % 2) * 0.05); wheels(s, r * 0.55, [[-1, -r * 0.6], [1, -r * 0.6], [0, r * 0.85]], 0.045); },
  sealion: (s, r) => { s.ball(r * 0.72, 0x5a4030, 0, r * 0.45, -r * 0.2, 0.68, 1.6).cyl(r * 0.3, r * 0.52, r * 1.1, 0x5a4030, 0, r * 0.5, r * 0.6, 9).ball(r * 0.36, 0x664a38, 0, r * 1.7, r * 0.72, 0.9, 1.2).ball(0.014, DARK, 0, r * 1.72, r * 1.14); for (const k of [-1, 1]) s.box(r * 0.7, 0.02, r * 0.32, 0x4a3427, k * r * 0.65, 0.01, r * 0.35, k * 0.5); s.box(r * 0.7, 0.025, r * 0.35, 0x4a3427, 0, 0.02, -r * 1.35); },
};

// ---- Buildings and gateways over the line: standing at the gap's middle on 0, open along z; gap is half the way through, w half the lane. ----
// A house front: two sides, a lintel and what is over it.
const front = (s, gap, wide, deep, h, door, color) => { for (const k of [-1, 1]) s.box(wide - gap, h, deep, color, k * (gap + wide) / 2, 0, 0); return s.box(wide * 2, h - door, deep, color, 0, door, 0); };
const GATES = {
  clock(s, { gap }) { front(s, gap, 0.36, 0.34, 1.15, 0.24, 0x9a4a38).box(0.8, 0.05, 0.42, WHITE, 0, 1.15, 0).add(new THREE.ConeGeometry(0.42, 0.42, 4), 0x4f7f6f, 0, 1.41, 0, 0, PI / 4).cyl(0.012, 0.012, 0.16, 0xe0b03a, 0, 1.6, 0); for (const k of [-1, 1]) s.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 22), WHITE, 0, 0.88, k * 0.175, PI / 2).box(0.02, 0.15, 0.012, DARK, 0, 0.87, k * 0.19).box(0.11, 0.02, 0.012, DARK, 0.05, 0.86, k * 0.19); },
  covered(s, { gap, len }) { for (const k of [-1, 1]) { for (let i = 0; i <= 5; i++) s.box(0.04, 0.42, 0.04, 0x8f2d2d, k * (gap + 0.03), 0, (i / 5 - 0.5) * len); s.box(0.03, 0.09, len, 0x9b3434, k * (gap + 0.03), 0.33, 0).box(gap * 1.45, 0.025, len + 0.2, 0x5a5f66, k * gap * 0.6, 0.5, 0, 0, 0, -k * 0.62); } },
  stonebridge(s, { gap, len }) { for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; s.box(0.09, 0.13 + 0.1 * (1 - t * t), len / 8, i % 2 ? STONE : 0x7d807c, k * (gap + 0.04), 0, t * len / 2); } },
  broch(s, { gap }) { for (let k = 0; k < 16; k++) { const a = 0.78 + k / 15 * (2 * PI - 1.06); for (let j = 0; j < 3; j++) s.box(0.36, 0.115, 0.11, [STONE, 0x7c807e, 0x9a9b95][(k + j) % 3], Math.sin(a) * (gap - j * 0.012), j * 0.112, Math.cos(a) * (gap - j * 0.012), a + (j % 2) * 0.1); } },
  trunk(s, { gap, len, w = 1 }) { const r = 0.62; for (const k of [-1, 1]) s.cyl(0.2, 0.26, 0.42, 0x7d3f2a, k * (gap + 0.2), 0, 0, 9).box(0.16, 0.3, len, 0x7d3f2a, k * (gap + 0.1), 0, 0); s.cyl(r * 0.62, r * 0.76, 1.5, 0x8a4630, 0, 0.34, 0, 13); for (let k = 0; k < 11; k++) s.box(0.07, 1.4, 0.05, 0x65301f, Math.sin(k * 0.571) * r * 0.7, 0.36, Math.cos(k * 0.571) * r * 0.7, k * 0.571); for (let k = 0; k < 5; k++) s.ball(0.2, LEAF, Math.sin(k * 1.26) * 0.38, 1.85 + (k % 2) * 0.12, Math.cos(k * 1.26) * 0.38, 0.6); },
  // Split open along the top, so the ball can be seen in it.
  log(s, { gap, len }) { for (let k = 0; k < 9; k++) { if (k > 2 && k < 6) continue; const a = -PI / 2 + k / 8 * PI, r = gap + 0.07; s.box(0.075, 0.12, len, k % 2 ? 0x6b4a33 : 0x7a563b, Math.sin(a) * r, Math.cos(a) * r - 0.04, 0, 0, 0, -a + PI / 2); } for (let k = 0; k < 6; k++) s.ball(0.07, 0x5f8f45, (k % 2 ? 1 : -1) * (gap + 0.07), 0.13, (k / 5 - 0.5) * len * 0.9, 0.5, 1.6); },
  rockarch(s, { gap, w = 1 }) { for (let k = 0; k <= 10; k++) { const a = -PI / 2 + k / 10 * PI; s.rock(0.15, k % 2 ? ROCK : 0xc97648, Math.sin(a) * (gap + 0.15), Math.cos(a) * 0.36 + 0.03, 0, 1.1, k); } for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s.rock(0.17 - i * 0.03, i % 2 ? 0xd9895a : ROCK, k * (gap + 0.34 + i * 0.16), 0.06, 0, 1, i + k); },
  torii(s, { gap }) { const w = gap + 0.06; for (const k of [-1, 1]) s.cyl(0.028, 0.034, 0.72, RED, k * w, 0, 0, 8).cyl(0.04, 0.042, 0.06, DARK, k * w, 0, 0, 8); s.box(w * 2 + 0.16, 0.035, 0.035, RED, 0, 0.54, 0).box(w * 2 + 0.3, 0.045, 0.06, RED, 0, 0.7, 0).box(w * 2 + 0.36, 0.025, 0.08, DARK, 0, 0.745, 0).box(0.05, 0.12, 0.02, 0x3a2a22, 0, 0.58, 0); },
  span(s, { gap }) { for (const k of [-1, 1]) { s.box(0.05, 0.95, 0.07, 0xc8442e, k * (gap + 0.03), 0, 0); for (const d of [-1, 1]) s.box(0.012, 1.5, 0.012, 0xb23a26, k * (gap + 0.03), 0.02, d * 0.52, 0, -d * 0.85); } for (const y of [0.4, 0.66, 0.9]) s.box(gap * 2, 0.05, 0.05, 0xc8442e, 0, y, 0); },
  lamp: (s, { gap }) => { s.cyl(gap * 0.9, gap * 1.05, 1.05, WHITE, 0, 0, 0, 14).cyl(gap * 0.99, gap * 1.02, 0.18, 0xd62828, 0, 0.45, 0, 14).cyl(gap * 1.15, gap * 1.15, 0.03, IRON, 0, 1.05, 0, 14).cyl(gap * 0.6, gap * 0.6, 0.18, 0xffe08a, 0, 1.08, 0, 12).add(new THREE.ConeGeometry(gap * 0.9, 0.18, 14), 0xd62828, 0, 1.35, 0); },
  // Gold caps on the posts of a red bridge, over its hump.
  drum(s, { gap, len }, y) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const v = (i / 4 - 0.5) * len; s.box(0.05, 0.2, 0.05, RED, k * (gap + 0.03), y(v), v).ball(0.032, 0xe0b03a, k * (gap + 0.03), y(v) + 0.22, v); } },
  smoke: () => {},
};

// ---- A hole's felt: squares cut to its outline and following its ground, split finer where felt meets water or sand. ----
const cutTo = (poly, a, b, k, up) => { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], ip = (p[k] - (up ? a : b)) * (up ? 1 : -1) >= 0, iq = (q[k] - (up ? a : b)) * (up ? 1 : -1) >= 0; if (ip) out.push(p); if (ip !== iq) { const t = ((up ? a : b) - p[k]) / (q[k] - p[k]); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out; };
// Round the cup a square is left out, and a ring of felt laid from its sides to the hole's round edge.
const ROUND = 0.15;
function feltOf(h, look) {
  const [cu, cv] = h.cup, hole = [cu - ROUND, cv - ROUND, cu + ROUND, cv + ROUND];
  const pos = [], col = [], tint = { felt: new THREE.Color(look.felt), sand: new THREE.Color(look.sand), water: new THREE.Color(look.water), cheese: new THREE.Color(0xf2c33c), belt: new THREE.Color(0x4fa3d8) }, c = new THREE.Color();
  const kindAt = (u, v) => { const k = surface(h, u, v); return k !== 'felt' ? k : h.cheese && within(h.cheese, u, v) ? 'cheese' : h.belts?.some(b => within(b, u, v)) ? 'belt' : k; };
  const y = (u, v) => baseAt(h, u, v);
  const near = (u, v, C) => h.boxes.some((b, i) => i < h.outline.length && u + C > b[0] + 0.1 && u < b[2] - 0.1 && v + C > b[1] + 0.1 && v < b[3] - 0.1);   // an outline edge's box reaches it
  const cell = (u, v, C, deep, shade) => {
    const kind = kindAt(u + C / 2, v + C / 2);
    if (deep && [[0, 0], [C, 0], [0, C], [C, C], [C / 2, 0], [0, C / 2]].some(([a, b]) => kindAt(u + a, v + b) !== kind)) { for (const a of [0, C / 2]) for (const b of [0, C / 2]) cell(u + a, v + b, C / 2, deep - 1, shade); return; }
    const edge = near(u, v, C);
    if (!edge && !inside(h, u + C / 2, v + C / 2)) return;
    let poly = [[u, v], [u + C, v], [u + C, v + C], [u, v + C]], tris = [[0, 2, 1], [0, 3, 2]];
    if (edge) {
      poly = cutTo(cutTo(cutTo(cutTo(h.outline, u, 0, 0, true), 0, u + C, 0, false), v, 0, 1, true), 0, v + C, 1, false);
      if (poly.length < 3) return;
      const flat = poly.map(p => new THREE.Vector2(p[0], p[1]));
      tris = THREE.ShapeUtils.triangulateShape(flat, []);
      // Faces up: clockwise seen in (u, v), as v runs toward the eye.
      tris = tris.map(([a, b, d]) => (poly[b][0] - poly[a][0]) * (poly[d][1] - poly[a][1]) - (poly[b][1] - poly[a][1]) * (poly[d][0] - poly[a][0]) > 0 ? [a, d, b] : [a, b, d]);
    }
    if (u < hole[2] && u + C > hole[0] && v < hole[3] && v + C > hole[1]) {
      const mid = cutTo(cutTo(poly, hole[0], 0, 0, true), 0, hole[2], 0, false);
      for (const bit of [cutTo(poly, 0, hole[0], 0, false), cutTo(poly, hole[2], 0, 0, true), cutTo(mid, 0, hole[1], 1, false), cutTo(mid, hole[3], 0, 1, true)]) if (bit.length > 2) lay(bit, kind, shade);
      return;
    }
    lay(poly, kind, shade, tris);
  };
  // A piece of it: convex if no triangles are given.
  const lay = (poly, kind, shade, tris = poly.slice(2).map((_, k) => [0, k + 2, k + 1])) => {
    const sink = kind === 'water' ? -0.006 : 0;
    c.copy(tint[kind]).offsetHSL(0, 0, kind === 'felt' ? shade * 0.012 : 0);
    for (const t of tris) for (const k of t) { const [a, b] = poly[k]; pos.push(a, y(a, b) + sink, b); col.push(c.r, c.g, c.b); }
  };
  const C = 0.1, nu = Math.ceil((h.max[0] - h.min[0]) / C - 1e-6), nv = Math.ceil((h.max[1] - h.min[1]) / C - 1e-6);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) cell(h.min[0] + i * C, h.min[1] + j * C, C, 2, (Math.floor(i / 2) + Math.floor(j / 2)) % 2);
  const N = 32, edge = k => { const a = k / N * 2 * PI, x = Math.sin(a), z = Math.cos(a), m = ROUND / Math.max(Math.abs(x), Math.abs(z)); return [[cu + x * CUP_R, cv + z * CUP_R], [cu + x * m, cv + z * m]]; };
  for (let k = 0; k < N; k++) { const [a, b] = edge(k), [d, e] = edge(k + 1); lay([a, b, e, d], kindAt(...b), 0, [[0, 1, 2], [0, 2, 3]]); }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, skin);
  m.receiveShadow = true;
  return m;
}

// A hole on its deck. Returns { group, move(t, dt, ball or null) }.
function buildHole(site, i) {
  const h = site.course.holes[i], look = site.course.look, deck = site.holes[i], g = new THREE.Group(), s = soup(), [ox, oz] = site.toWorld(i, 0, 0), moves = [];
  g.position.set(ox, deck.y, oz);
  g.rotation.y = site.yaw;
  const y = (u, v) => heightAt(h, u, v), foot = deck.low - deck.y - 0.2, n = h.outline.length;
  const part = (build, u, v, up = 0) => { const q = soup(); build(q); const m = q.mesh(); m.position.set(u, y(u, v) + up, v); g.add(m); return m; };
  // The rails, in pieces that follow the felt; under the outside ones the deck's sides, down to the lowest ground.
  const turn = Math.sign(h.outline.reduce((a, p, k) => { const q = h.outline[(k + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0));
  h.rails.forEach(([a, b], k) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) return;
    const du = (b[0] - a[0]) / len, dv = (b[1] - a[1]) / len, nu = dv * 0.035, nv = -du * 0.035, at = d => baseAt(h, a[0] + du * d, a[1] + dv * d);
    const steps = Math.ceil(len / 0.12), stops = [0];
    for (let q = 1; q < steps; q++) { const d = len * q / steps, d0 = stops[stops.length - 1], d1 = len * (q + 1) / steps; if (Math.abs(at(d) - at(d0) - (at(d1) - at(d0)) * (d - d0) / (d1 - d0)) > 0.002) stops.push(d); }
    stops.push(len);
    for (let q = 0; q < stops.length - 1; q++) {
      const e0 = stops[q] - (q ? 0 : 0.034), e1 = stops[q + 1] + (q < stops.length - 2 ? 0 : 0.034), y0 = at(stops[q]), y1 = at(stops[q + 1]);
      const c = (e, w, t) => [a[0] + du * e + nu * w, t, a[1] + dv * e + nv * w], T = 0.09, B = -0.03;
      const rq = (p, q, r, t, color) => s.quad(t, r, q, p, color);
      rq(c(e0, -1, y0 + T), c(e0, 1, y0 + T), c(e1, 1, y1 + T), c(e1, -1, y1 + T), look.rail);
      rq(c(e0, 1, y0 + B), c(e1, 1, y1 + B), c(e1, 1, y1 + T), c(e0, 1, y0 + T), look.rail);
      rq(c(e1, -1, y1 + B), c(e0, -1, y0 + B), c(e0, -1, y0 + T), c(e1, -1, y1 + T), look.rail);
      if (!q) rq(c(e0, -1, y0 + B), c(e0, 1, y0 + B), c(e0, 1, y0 + T), c(e0, -1, y0 + T), look.rail);
      if (q === stops.length - 2) rq(c(e1, 1, y1 + B), c(e1, -1, y1 + B), c(e1, -1, y1 + T), c(e1, 1, y1 + T), look.rail);
      if (k < n) { const p0 = [a[0] + du * stops[q], 0, a[1] + dv * stops[q]], p1 = [a[0] + du * stops[q + 1], 0, a[1] + dv * stops[q + 1]], f = [[p0[0], foot, p0[2]], [p1[0], foot, p1[2]], [p1[0], y1, p1[2]], [p0[0], y0, p0[2]]]; if (turn < 0) s.quad(...f, look.deck); else s.quad(f[1], f[0], f[3], f[2], look.deck); }
    }
  });
  // The tee mat, with a pip for each hole number; the cup and its flag.
  const [tu, tv] = h.tee, ty = y(tu, tv), [cu, cv] = h.cup, cy = y(cu, cv);
  s.box(0.34, 0.012, 0.34, 0x1d4d30, tu, ty - 0.002, tv);
  for (let k = 0; k <= i; k++) s.box(0.025, 0.014, 0.025, 0xffffff, tu + (k % 5 - 2) * 0.05, ty - 0.001, tv - 0.12 + Math.floor(k / 5) * 0.05);
  // The cup is a hole with a white liner in it, darker as it goes down, and a floor.
  for (let k = 0; k < 24; k++) {
    const at = (q, up) => { const a = q / 24 * 2 * PI, u = cu + Math.sin(a) * CUP_R, v = cv + Math.cos(a) * CUP_R; return [u, up === null ? baseAt(h, u, v) + 0.001 : cy + up, v]; }, far = (1 - Math.cos((k + 0.5) / 24 * 2 * PI)) / 2;
    for (const [hi, lo, c] of [[null, -0.03, 0xf2f2ec], [-0.03, -0.07, 0x8f918c], [-0.07, -CUP_DEEP - 0.002, 0x4a4c4a]]) s.quad(at(k + 1, lo), at(k, lo), at(k, hi), at(k + 1, hi), new THREE.Color(c).multiplyScalar(0.72 + 0.28 * far));
  }
  s.disc(CUP_R, 0x2a2c2b, cu, cy - CUP_DEEP - 0.001, cv).cyl(0.006, 0.006, 0.75 + CUP_DEEP, 0xf4f4f4, cu, cy - CUP_DEEP, cv, 5).box(0.004, 0.11, 0.17, look.flag, cu, cy + 0.635, cv + 0.085);
  // Old tyres lying flat, posts, and kickers.
  for (const p of h.tyres ?? []) {
    if (p.look === 'bumper') {                             // a pinball bumper, whose cap jumps and brightens when it is hit
      s.cyl(p.r * 0.72, p.r, 0.06, 0x23202f, p.u, y(p.u, p.v), p.v, 20).cyl(p.r * 0.62, p.r * 0.62, 0.1, WHITE, p.u, y(p.u, p.v) + 0.06, p.v, 20);
      const m = part(q => { q.cyl(p.r * 0.86, p.r, 0.06, 0xe63946, 0, 0, 0, 22).cyl(p.r * 0.6, p.r * 0.62, 0.02, 0xffe08a, 0, 0.06, 0, 22); for (let k = 0; k < 6; k++) q.box(0.03, 0.01, p.r * 0.3, WHITE, Math.sin(k * PI / 3) * p.r * 0.72, 0.056, Math.cos(k * PI / 3) * p.r * 0.72, k * PI / 3); }, p.u, p.v, 0.16), rest = m.position.y;
      let hit = 0;
      moves.push((t, dt, ball) => { if (ball && Math.hypot(ball.u - p.u, ball.v - p.v) < p.r + 0.09) hit = 1; if (hit <= 0 && m.position.y === rest) return; hit = Math.max(0, hit - dt * 4); m.position.y = rest + 0.07 * Math.sin(hit * PI); });
    } else s.add(new THREE.TorusGeometry(p.r - 0.055, 0.055, 8, 20), 0x1e1e1e, p.u, y(p.u, p.v) + 0.055, p.v, PI / 2).cyl(p.r - 0.1, p.r - 0.1, 0.02, 0x9aa0a6, p.u, y(p.u, p.v) + 0.02, p.v, 16);
  }
  (h.posts ?? []).forEach((p, k) => POSTS[p.look ?? 'pin'](s, p.u, y(p.u, p.v), p.v, p.r, k));
  for (const k of h.kicks ?? []) {
    const d = k.dir ?? 1, v0 = k.v - k.len * d, a = baseAt(h, (k.u0 + k.u1) / 2, v0), b = baseAt(h, (k.u0 + k.u1) / 2, k.v - 0.01 * d), P4 = (u, up, v) => [u, up, v], l = d > 0 ? k.u0 : k.u1, r = d > 0 ? k.u1 : k.u0;
    s.quad(P4(l, a + 0.003, v0), P4(l, b + k.h, k.v), P4(r, b + k.h, k.v), P4(r, a + 0.003, v0), 0xc98f4e);
    s.quad(P4(l, b + k.h - 0.012, k.v - 0.05 * d), P4(l, b + k.h + 0.003, k.v), P4(r, b + k.h + 0.003, k.v), P4(r, b + k.h - 0.012, k.v - 0.05 * d), WHITE);
    s.quad(P4(r, b - 0.3, k.v), P4(r, b + k.h, k.v), P4(l, b + k.h, k.v), P4(l, b - 0.3, k.v), 0x7a5a3a);
    for (const u of [k.u0, k.u1]) s.quad(P4(u, b, k.v), P4(u, b + k.h, k.v), P4(u, a, v0), P4(u, a - 0.02, v0), 0x7a5a3a).quad(P4(u, a - 0.02, v0), P4(u, a, v0), P4(u, b + k.h, k.v), P4(u, b, k.v), 0x7a5a3a);
  }
  for (const l of h.loops ?? []) for (const k of [-1, 1]) s.add(new THREE.TorusGeometry(l.r + 0.035, 0.012, 6, 36), look.flag, l.u + Math.cos(l.yaw ?? 0) * k * 0.07, y(l.u, l.v) + l.r + 0.03, l.v - Math.sin(l.yaw ?? 0) * k * 0.07, 0, PI / 2 + (l.yaw ?? 0));
  for (const q of h.gates ?? []) {
    s.at(q.u, baseAt(h, q.u, q.v), q.v);
    GATES[q.look](s, q, v => baseAt(h, q.u, q.v + v) - baseAt(h, q.u, q.v));
    s.at(0, 0, 0);
    if (q.look === 'smoke') for (let k = 0; k < 3; k++) {
      const m = part(p => p.ball(0.13, 0x8b8784, 0, 0, 0).ball(0.1, 0xa8a39f, 0.09, 0.05, 0.02), q.u, q.v);
      m.castShadow = false;
      moves.push(t => { const a = (t * 0.25 + k / 3) % 1; m.position.set(q.u + 0.25 * a * Math.sin(k * 2 + t * 0.4), 0.55 + a * 1.1, q.v + 0.3 * a); m.scale.setScalar(Math.max(0.01, Math.sin(PI * a) * 1.2)); });
    }
  }
  // Turntables, on the clock the ball's maths uses; trampolines, which give under the ball.
  for (const c of h.spins ?? []) {
    const whirl = c.look === 'whirl', m = part(q => {
      if (whirl) {                                         // foam in three arms, lying down the bowl
        for (let a = 0; a < 3; a++) for (let k = 0; k < 11; k++) { const e = c.r * (0.14 + k * 0.083), w = a * 2.094 - k * 0.3, x = Math.sin(w) * e, z = Math.cos(w) * e, d = 0.05 + k * 0.006; q.box(d, 0.003, 0.24, k % 3 ? 0xbfe6ee : WHITE, x, baseAt(h, c.u + x, c.v + z) - baseAt(h, c.u, c.v) + 0.008, z, w + 1.25, -Math.atan2(baseAt(h, c.u + x * 1.1, c.v + z * 1.1) - baseAt(h, c.u + x, c.v + z), e * 0.1) * 0.3); }
        return;
      }
      for (let k = 0; k < 12; k++) q.add(new THREE.CircleGeometry(c.r - 0.03, 4, k * PI / 6, PI / 6), k % 2 ? (c.w > 0 ? 0xff5a5f : 0x4fd0c0) : 0xf6efe0, 0, 0.005, 0, -PI / 2);
      for (let k = 0; k < 3; k++) q.add(new THREE.ConeGeometry(0.09, 0.2, 3), 0x23202f, Math.sin(k * 2.094) * c.r * 0.7, 0.008, Math.cos(k * 2.094) * c.r * 0.7, PI / 2, k * 2.094 + (c.w > 0 ? PI / 2 : -PI / 2), 0, 1, 1, 0.02);
    }, c.u, c.v);
    m.castShadow = false; m.receiveShadow = true;
    moves.push(t => { m.rotation.y = c.w * t; });
  }
  for (const p of h.pads ?? []) {
    const net = p.look === 'net';
    for (let k = 0; k < 20; k++) s.box(0.045, 0.05, p.r * 0.33, net ? [0xc99a55, 0xb58745][k % 2] : [0xe5483b, 0xf6efe0][k % 2], p.u + Math.cos(k * 0.314) * p.r, y(p.u, p.v) - 0.03, p.v - Math.sin(k * 0.314) * p.r, k * 0.314);
    const m = part(q => { q.disc(p.r - 0.02, net ? 0x2c4a58 : 0x26282c, 0, 0.006, 0); if (net) for (let k = -3; k <= 3; k++) { const a = k / 3.6 * p.r, l = 2 * Math.sqrt(p.r * p.r - a * a) - 0.06; q.box(0.018, 0.003, l, 0xe8dcc0, a, 0.008, 0).box(l, 0.003, 0.018, 0xe8dcc0, 0, 0.008, a); } else q.disc(p.r * 0.5, 0xf0bd3a, 0, 0.01, 0).disc(p.r * 0.34, 0x26282c, 0, 0.013, 0); }, p.u, p.v), rest = m.position.y;
    m.castShadow = false;
    let hit = 0;
    moves.push((t, dt, ball) => { if (ball && Math.hypot(ball.u - p.u, ball.v - p.v) < p.r && ballY(h, ball) < rest + 0.12) hit = 1; if (!hit) return; hit = Math.max(0, hit - dt * 2.2); m.position.y = rest + 0.045 * Math.sin(hit * 19) * hit; });
  }
  // Pipes: a dark mouth, and what it is the mouth of; lifts, and what rides on them.
  for (const p of h.pipes ?? []) {
    const py = y(p.u, p.v), [ou, ov] = p.out, oy = y(ou, ov), bu = Math.sin(p.yaw), bv = Math.cos(p.yaw), way = Math.atan2(ou - p.u, ov - p.v);
    if (p.lift) {
      const up = p.look === 'ferry' ? 0.02 : 0, top = 0.85, far = Math.hypot(ou - p.u, ov - p.v);
      s.disc(p.r, p.look === 'ferry' ? 0x8a6a45 : 0x55585c, p.u, py + 0.004, p.v);
      if (p.look !== 'ferry') {
        const a = [p.u - Math.sin(way) * 0.2, p.v - Math.cos(way) * 0.2], b = [ou + Math.sin(way) * 0.2, ov + Math.cos(way) * 0.2], high = Math.max(py, oy) + top;
        for (const [u, v] of [a, b]) s.box(0.05, high - Math.min(py, oy), 0.05, IRON, u + Math.cos(way) * 0.1, Math.min(py, oy), v - Math.sin(way) * 0.1).box(0.24, 0.035, 0.035, IRON, u, high - 0.02, v, way);
        s.box(0.012, 0.012, far + 0.4, DARK, (p.u + ou) / 2, high - 0.03, (p.v + ov) / 2, way);
      }
      const m = part(CARRIERS[p.look], p.u, p.v, up);
      m.rotation.y = way;
      if (p.look !== 'ferry') { const hang = soup().box(0.014, 1, 0.014, IRON, 0, 0, 0).mesh(); g.add(hang); moves.push(() => { const high = Math.max(py, oy) + top; hang.position.set(m.position.x, m.position.y + 0.12, m.position.z); hang.scale.y = Math.max(0.01, high - m.position.y - 0.14); }); }
      let k = 0;                                           // how far across it is; it comes back empty
      moves.unshift((t, dt, ball) => {
        if (ball?.state === 'pipe' && ball.via === p) { k = 1; m.position.set(ball.u, ballY(h, ball) - 0.03 + up, ball.v); }
        else if (k > 0) { k = Math.max(0, k - dt / 2.5); const e = (1 - Math.cos(PI * k)) / 2; m.position.set(p.u + (ou - p.u) * e, py + (oy - py) * e + p.lift * Math.sin(PI * k) + up, p.v + (ov - p.v) * e); }
      });
    } else if (p.loft) {                                   // a cannon, or a clown's box with one in it: it swings as the shot will go, and kicks
      const jack = p.look === 'jack', c = [0xe5483b, 0x2f6fd0, 0x8a4fb3][(h.pipes.indexOf(p)) % 3], w = Math.atan2(p.loft, p.speed), up = oy + p.high - 0.1;
      s.disc(p.r, 0x0d0d0d, p.u, py + 0.004, p.v).add(new THREE.TorusGeometry(p.r, 0.02, 6, 24), jack ? c : 0xe0b03a, p.u, py + 0.012, p.v, PI / 2);
      if (jack) { s.box(0.62, up - oy, 0.5, c, ou, oy, ov); for (const k of [-1, 1]) s.box(0.66, 0.05, 0.54, 0xf0bd3a, ou, k < 0 ? oy : up - 0.05, ov); s.box(0.62, 0.5, 0.03, c, ou, up, ov - 0.27, 0, -0.35).add(new THREE.TorusGeometry(0.07, 0.014, 6, 16), 0xf0bd3a, ou + 0.36, oy + 0.15, ov, 0, PI / 2); }
      else for (const k of [-1, 1]) s.box(0.06, up - oy + 0.05, 0.4, 0x8a5a30, ou + k * 0.2, oy, ov - 0.05).add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), 0x6b4226, ou + k * 0.25, oy + 0.2, ov - 0.05, 0, 0, PI / 2);
      const m = part(q => {
        const tube = jack ? 0xf6efe0 : 0x33363d, R = jack ? 0.1 : 0.15;
        q.add(new THREE.CylinderGeometry(R * 0.85, R, 0.6, 16), tube, 0, Math.sin(w) * 0.2, Math.cos(w) * 0.2, PI / 2 - w);
        for (const e of [-0.02, 0.3, 0.47]) q.add(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.05, 16), jack ? c : 0xe0b03a, 0, Math.sin(w) * e, Math.cos(w) * e, PI / 2 - w);
        q.add(new THREE.CircleGeometry(R * 0.7, 14), 0x0d0d0d, 0, Math.sin(w) * 0.503, Math.cos(w) * 0.503, -w);
        if (jack) { q.ball(0.15, 0xf3d3bd, 0, 0.16, -0.14).ball(0.045, 0xe5483b, 0, 0.18, 0.02); for (const k of [-1, 1]) q.ball(0.07, 0xf08a24, k * 0.14, 0.2, -0.16).ball(0.018, DARK, k * 0.055, 0.22, -0.01); q.add(new THREE.ConeGeometry(0.1, 0.22, 10), c, 0, 0.38, -0.16); }
      }, ou, ov);
      m.position.y = up;
      let kick = 0, was = false;
      moves.push((t, dt, ball) => { const fed = ball?.state === 'pipe' && ball.via === p; if (was && !fed) kick = 1; was = fed; kick = Math.max(0, kick - dt * 3); const a = pipeYaw(p, t); m.rotation.y = a; m.position.set(ou - Math.sin(a) * kick * 0.12, up + (jack ? 0.1 * Math.sin(kick * 14) * kick : 0), ov - Math.cos(a) * kick * 0.12); });
    } else if (p.look === 'hole') s.disc(p.r, h.cheese ? 0x7a5a12 : DARK, p.u, py + 0.004, p.v).disc(0.07, h.cheese ? 0x7a5a12 : DARK, ou, oy + 0.004, ov);
    else {
      s.disc(p.r, 0x0d0d0d, p.u, py + 0.004, p.v);
      if (p.look === 'tunnel') {                            // a stone portal over the mouth, and one it comes out of
        for (const [u, v, a, e] of [[p.u, p.v + 0.06, 0, py], [ou - bu * 0.1, ov - bv * 0.1, p.yaw, oy]]) for (let k = 0; k <= 8; k++) { const b = -PI / 2 + k / 8 * PI; s.box(0.085, 0.075, 0.12, k % 2 ? STONE : 0x73767a, u + Math.cos(a) * Math.sin(b) * (p.r + 0.05), e + Math.cos(b) * (p.r + 0.05) - 0.02, v - Math.sin(a) * Math.sin(b) * (p.r + 0.05), a, 0, -b); }
        s.box(p.r * 1.8, p.r * 0.9, 0.02, 0x0d0d0d, p.u, py, p.v + 0.1).box(p.r * 1.8, p.r * 0.9, 0.02, 0x0d0d0d, ou - bu * 0.15, oy, ov - bv * 0.15, p.yaw);
      } else {
        for (let k = 0; k < 14; k++) s.box(0.02, 0.045, (p.r + 0.02) * 0.46, p.look === 'still' ? 0xc77a3a : 0x8b9096, p.u + Math.cos(k * 0.449) * (p.r + 0.02), py - 0.01, p.v - Math.sin(k * 0.449) * (p.r + 0.02), k * 0.449);
        s.add(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 14), 0x8b9096, ou - bu * 0.2, oy + 0.06, ov - bv * 0.2, PI / 2, p.yaw).add(new THREE.CircleGeometry(0.06, 14), 0x0d0d0d, ou - bu * 0.049, oy + 0.06, ov - bv * 0.049, 0, p.yaw);
      }
      if (p.look === 'still') {                             // a copper pot by the mouth, its neck running over to the way out
        const u = p.u - 0.32, v = p.v + 0.45;
        s.cyl(0.22, 0.2, 0.22, 0xc77a3a, u, py, v, 16).ball(0.22, 0xd68a47, u, py + 0.22, v, 0.8).cyl(0.035, 0.1, 0.4, 0xd68a47, u, py + 0.34, v, 10);
        const a = [u, py + 0.74, v], b = [ou, oy + 0.5, ov - 0.35], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), w = Math.atan2(b[0] - a[0], b[2] - a[2]);
        s.add(new THREE.CylinderGeometry(0.03, 0.035, l, 8), 0xc77a3a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, PI / 2 - Math.asin((b[1] - a[1]) / l), w).cyl(0.03, 0.03, 0.5, 0xc77a3a, b[0], oy + 0.03, b[2], 8);
      }
    }
  }
  // What moves: on the course's clock, which the ball's maths uses too.
  for (const c of h.cranks ?? []) {                         // a bar across the lane on a post, with a chainring over it
    const m = part(k => { k.cyl(c.hub, c.hub, 0.24, 0x5b6066, 0, 0, 0).box(2 * c.len, 0.05, 0.04, 0xc9ced4, 0, 0.015, 0).cyl(0.32, 0.32, 0.012, 0x8b9096, 0, 0.234, 0, 32).cyl(0.12, 0.12, 0.016, 0x3b3f44, 0, 0.242, 0, 5); for (const e of [-1, 1]) k.box(0.05, 0.03, 0.11, 0x2b2b2b, e * (c.len - 0.03), 0.065, 0); }, c.u, c.v);
    moves.push(t => { const [[au, av], [bu, bv]] = crankBar(c, t); m.rotation.y = Math.atan2(-(bv - av), bu - au); });
  }
  for (const c of h.movers ?? []) {
    const m = part(q => MOVERS[c.look](q, c.r), c.u, c.v);
    if (c.look === 'pendulum') { moves.push(t => { const [u, v] = moverAt(c, t); m.position.set(u, y(u, v), v); m.rotation.z = -(u - c.u) * -0.5; }); continue; }
    const spins = c.look !== 'geyser' && c.look !== 'buoy';
    moves.push((t, dt) => {
      const [u, v, vu, vv] = moverAt(c, t);
      m.position.set(u, y(u, v) + (c.look === 'buoy' ? 0.015 * Math.sin(t * 3 + c.v) : 0), v);
      if (c.look === 'geyser') m.scale.y = 0.55 + 0.45 * Math.sin(t * 2.3 + c.v) ** 2;
      if (!spins) { m.rotation.z = 0.12 * Math.sin(t * 2 + c.v) * (c.look === 'buoy'); return; }
      const want = Math.atan2(vu, vv), off = Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y));   // turns round at the ends
      m.rotation.y += off * Math.min(1, dt * 5);
    });
  }
  for (const c of h.mills ?? []) {
    s.at(c.u, baseAt(h, c.u, c.v), c.v);
    if (c.look === 'barn') {
      front(s, c.gap, 0.45, 0.4, 0.5, 0.26, 0x9b2c2c).box(0.9, 0.18, 0.4, 0x9b2c2c, 0, 0.5, 0).box(0.5, 0.16, 0.4, 0x9b2c2c, 0, 0.66, 0);
      for (const k of [-1, 1]) s.box(0.42, 0.03, 0.5, 0x4d5258, k * 0.36, 0.72, 0, 0, 0, -k * 0.95).box(0.32, 0.03, 0.5, 0x4d5258, k * 0.13, 0.86, 0, 0, 0, -k * 0.35).box(0.03, 0.26, 0.42, WHITE, k * c.gap, 0, 0);
      const m = part(q => q.box(c.gap * 2, 0.25, 0.03, WHITE, 0, 0, 0).box(c.gap * 2.2, 0.035, 0.036, 0x9b2c2c, 0, 0.1, 0, 0, 0, 0.55).box(c.gap * 2.2, 0.035, 0.036, 0x9b2c2c, 0, 0.1, 0, 0, 0, -0.55), c.u, c.v - 0.22);
      moves.push(t => { const q = PI / 2, a = ((millTurn(c, t) % q) + q) % q, open = Math.min(1, Math.max(0, (Math.min(a, q - a) - (c.shut ?? 0.32)) / 0.16)); m.position.x = c.u + open * c.gap * 2; });
    } else if (c.look === 'wheel') {
      const R = 0.62;
      s.box(0.7, 1, 0.5, 0x8a4b38, c.u > 0 ? -0.62 - c.gap : 0.62 + c.gap, 0, 0.1).box(0.8, 0.05, 0.62, 0x4d5258, c.u > 0 ? -0.62 - c.gap : 0.62 + c.gap, 1, 0.1);
      for (const k of [-1, 1]) s.box(0.05, R + 0.1, 0.05, 0x5a4632, k * (c.gap + 0.05), 0, 0);
      const m = part(q => { for (const k of [-1, 1]) q.add(new THREE.TorusGeometry(R - 0.14, 0.018, 5, 26), 0x6b4f33, k * c.gap * 0.8, 0, 0, 0, PI / 2); for (let k = 0; k < 4; k++) q.add(new THREE.BoxGeometry(c.gap * 1.8, 0.2, 0.025), 0x9a7449, 0, Math.cos(k * PI / 2) * (R - 0.1), Math.sin(k * PI / 2) * (R - 0.1), k * PI / 2).add(new THREE.BoxGeometry(0.03, R - 0.1, 0.03), 0x6b4f33, 0, Math.cos(k * PI / 2) * R / 2, Math.sin(k * PI / 2) * R / 2, k * PI / 2); q.add(new THREE.CylinderGeometry(0.03, 0.03, c.gap * 2.1, 8), IRON, 0, 0, 0, 0, 0, PI / 2); }, c.u, c.v, R + 0.01);
      moves.push(t => { m.rotation.x = millTurn(c, t); });
    } else if (c.look === 'lock') {                         // a lock's gate between two bollards: shut whenever a sail would be down
      for (const k of [-1, 1]) s.box(0.16, 0.34, 0.5, 0x5b6a70, k * (c.gap + 0.08), 0, 0).cyl(0.05, 0.06, 0.12, 0x23272b, k * (c.gap + 0.08), 0.34, 0).box(0.2, 0.03, 0.54, 0xffd23f, k * (c.gap + 0.08), 0.32, 0);
      const m = part(q => q.box(c.gap * 2, 0.24, 0.05, 0x7a4a30, 0, 0, 0).box(c.gap * 2, 0.03, 0.056, 0x23272b, 0, 0.05, 0).box(c.gap * 2, 0.03, 0.056, 0x23272b, 0, 0.17, 0), c.u, c.v), rest = m.position.y;
      moves.push(t => { const q = PI / 2, a = ((millTurn(c, t) % q) + q) % q, open = Math.min(1, Math.max(0, (Math.min(a, q - a) - (c.shut ?? 0.32)) / 0.16)); m.position.y = rest + open * 0.34; });
    } else {                                                // a windmill: a white tower with a door through it
      for (const k of [-1, 1]) s.box(0.16, 0.26, 0.42, WHITE, k * (c.gap + 0.08), 0, 0.02);
      s.cyl(0.26, 0.42, 0.66, WHITE, 0, 0.25, 0.02, 12).add(new THREE.ConeGeometry(0.33, 0.28, 12), 0xb0603c, 0, 1.05, 0.02).cyl(0.06, 0.06, 0.02, 0x4a6b8a, 0, 0.5, -0.36, 10);
      const m = part(q => { for (let k = 0; k < 4; k++) { const a = k * PI / 2, up = [Math.sin(a), Math.cos(a)]; q.add(new THREE.BoxGeometry(0.03, 0.74, 0.02), 0x6b4f33, up[0] * 0.37, up[1] * 0.37, 0, 0, 0, -a).add(new THREE.BoxGeometry(0.16, 0.5, 0.012), 0xf7f2e4, up[0] * 0.46 + up[1] * 0.07, up[1] * 0.46 - up[0] * 0.07, 0.002, 0, 0, -a); } q.ball(0.05, 0x6b4f33, 0, 0, -0.02); }, c.u, c.v - 0.44, 0.78);
      moves.push(t => { m.rotation.z = millTurn(c, t); });
    }
    s.at(0, 0, 0);
  }
  for (const b of h.belts ?? []) {                          // streaks running with it
    const vu = b.vu ?? 0, vv = b.vv ?? 0, along = Math.abs(vv) > Math.abs(vu), L = along ? b.v1 - b.v0 : b.u1 - b.u0, W = along ? b.u1 - b.u0 : b.v1 - b.v0, k = Math.ceil(L / 0.55), gap = L / k, sp = along ? vv : vu;
    const by = baseAt(h, (b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2) + 0.004;
    const m = part(q => { for (let i = 0; i < k - 1; i++) for (let j = 0; j < 4; j++) { const e = (i + 0.5 + (j % 2) * 0.45) * gap - L / 2, f = ((j + 0.5) / 4 - 0.5) * W * 0.92; q.box(along ? 0.05 : 0.2, 0.002, along ? 0.2 : 0.05, 0xd8f0fa, along ? f : e, 0, along ? e : f); } }, (b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2);
    m.castShadow = false; m.position.y = by;
    moves.push(t => { const o = (((t * sp) % gap) + gap) % gap; if (along) m.position.z = (b.v0 + b.v1) / 2 + o; else m.position.x = (b.u0 + b.u1) / 2 + o; });
  }
  g.add(s.mesh(), feltOf(h, look));
  for (const m of g.children) if (!moves.length) { m.updateMatrix(); m.matrixAutoUpdate = false; }
  return { group: g, move: (t, dt, ball) => { for (const f of moves) f(t, dt, ball); } };
}
// What a lift carries the ball on, facing the way it goes, its floor at 0 (a ferry's deck).
const CARRIERS = {
  cabin: s => { s.box(0.2, 0.015, 0.2, 0xb3202a, 0, 0, 0).box(0.22, 0.03, 0.22, 0xb3202a, 0, 0.16, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(0.015, 0.16, 0.015, 0xb3202a, a * 0.095, 0, b * 0.095); },
  chair: s => s.box(0.22, 0.015, 0.1, 0x33404d, 0, 0, 0).box(0.22, 0.09, 0.015, 0x33404d, 0, 0.01, -0.05).box(0.015, 0.14, 0.015, IRON, -0.1, 0, -0.04).box(0.015, 0.14, 0.015, IRON, 0.1, 0, -0.04).box(0.22, 0.015, 0.015, IRON, 0, 0.13, -0.04),
  ferry: s => { s.box(0.3, 0.012, 0.42, 0x9a7449, 0, -0.012, 0); for (const k of [-1, 1]) s.box(0.03, 0.06, 0.42, WHITE, k * 0.15, -0.01, 0); s.box(0.1, 0.16, 0.1, WHITE, 0.24, -0.01, 0).box(0.12, 0.02, 0.12, 0xd62828, 0.24, 0.15, 0); },
};

// One big thing behind the biggest courses, seen from far off: standing on 0 at the middle of the far end, its front to the tees (-z).
const BACKS = {
  arcade(s) {                                              // a pinball machine's backglass
    s.box(6.4, 3.3, 0.3, 0x2b2740, 0, 0.5, 0).box(6.6, 0.16, 0.5, 0xf2b134, 0, 3.8, 0).box(6.6, 0.16, 0.5, 0xf2b134, 0, 0.42, 0).box(5.9, 1.5, 0.06, 0x17263f, 0, 2.05, -0.16);
    for (const k of [-1, 1]) s.box(0.16, 3.5, 0.5, 0xf2b134, k * 3.25, 0.42, 0).box(0.3, 0.6, 0.3, 0x2b2740, k * 2.6, -0.1, 0);
    for (let k = 0; k < 17; k++) s.ball(0.075, k % 2 ? 0xffe9a8 : 0xff5a5f, -3 + k * 0.375, 3.88, -0.27).ball(0.075, k % 2 ? 0xff5a5f : 0xffe9a8, -3 + k * 0.375, 0.5, -0.27);
    for (let j = 0; j < 4; j++) { s.box(1.15, 0.5, 0.05, 0x0f1118, -2.1 + j * 1.4, 0.85, -0.17); for (let k = 0; k < 3; k++) { s.box(0.22, 0.045, 0.02, 0xff8a3d, -2.45 + j * 1.4 + k * 0.35, 0.94, -0.2).box(0.22, 0.045, 0.02, 0xff8a3d, -2.45 + j * 1.4 + k * 0.35, 1.24, -0.2); for (const e of [-1, 1]) s.box(0.045, 0.28, 0.02, 0xff8a3d, -2.45 + j * 1.4 + k * 0.35 + e * 0.1, 0.96, -0.2); } }
    s.ball(0.5, 0xdfe6ea, 1.5, 2.85, -0.2, 1, 0.3).add(new THREE.ConeGeometry(0.5, 2.6, 3), 0xff5a5f, -0.35, 2.75, -0.2, 0, 0, -PI / 2, 1, 1, 0.1).add(new THREE.ConeGeometry(0.32, 2.2, 3), 0xffe08a, -0.1, 2.75, -0.24, 0, 0, -PI / 2, 1, 1, 0.1);
    for (const [u, v, c] of [[-2.3, 3.1, 0x4fd0c0], [2.5, 2.4, 0xf2b134], [-2.2, 2.35, 0xffe08a]]) s.cyl(0.26, 0.26, 0.05, c, u, v, -0.2).add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), c, u, v, -0.2, PI / 2);
  },
  bobrun(s) {                                              // the start house on its legs, and a sled on the roof
    for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(0.16, 1.7, 0.16, 0x6b4a33, a * 1.9, -0.1, b * 0.9);
    s.box(4.4, 0.16, 2.3, 0x8a6238, 0, 1.55, 0).box(3.9, 1.5, 1.8, 0xb9854f, 0, 1.7, 0.1).box(1.5, 1.1, 0.05, 0x2b2f36, 0, 1.75, -0.83).box(4.5, 0.1, 1.5, 0xf4f7fa, 0, 3.42, -0.58, 0, -0.42).box(4.5, 0.1, 1.5, 0xf4f7fa, 0, 3.42, 0.78, 0, 0.42);
    for (const k of [-1, 1]) { s.box(0.55, 0.5, 0.05, 0x9fd0e6, k * 1.4, 2.35, -0.83).box(0.05, 1.5, 0.05, 0x8d969c, k * 1.55, 3.6, 0.1).box(0.02, 0.42, 0.7, k > 0 ? 0xd62828 : 0x2f6fd0, k * 1.55, 4.62, 0.45); for (let i = 0; i < 9; i++) s.box(0.05, 0.4, 0.05, 0x8a6238, k * 2.1, 1.7, -1 + i * 0.25); s.box(0.06, 0.05, 1.8, 0xd9dee2, k * 0.3, 3.74, 0.1); }
    s.ball(0.42, 0xd62828, 0, 4, 0.1, 0.55, 2.2).ball(0.3, 0xf4f7fa, 0, 4.1, -0.45, 0.6, 1);
    for (let i = 0; i < 4; i++) s.ball(0.15, [0xffd23f, 0x2f6fd0, 0xffd23f, 0x2f6fd0][i], 0, 4.28, -0.2 + i * 0.27);
  },
  dockside(s) {                                            // a harbor crane with the day's catch
    s.box(2.6, 0.5, 2, 0x5b6a70, 0, -0.1, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) s.box(0.12, 4, 0.12, 0xe08a2a, a * 0.5, 0.4, b * 0.5);
    for (let k = 0; k < 4; k++) { for (const b of [-1, 1]) s.box(0.07, 1.4, 0.07, 0xc9761f, 0, 0.35 + k, b * 0.5, 0, 0, k % 2 ? 0.78 : -0.78).box(0.07, 1.4, 0.07, 0xc9761f, b * 0.5, 0.35 + k, 0, 0, k % 2 ? 0.78 : -0.78); }
    s.box(1.4, 1, 1.3, 0xf4f1e8, 0, 4.4, 0).box(1.44, 0.45, 0.9, 0x7fb6c9, 0, 4.75, -0.22).box(1.6, 0.12, 1.5, 0xd62828, 0, 5.4, 0).box(0.9, 0.6, 0.6, 0x5b6a70, -1.1, 4.5, 0);
    s.add(new THREE.BoxGeometry(4.2, 0.16, 0.2), 0xe08a2a, 2.3, 6, 0, 0, 0, 0.42).box(0.03, 3.4, 0.03, DARK, 4.1, 3.3, 0).box(0.03, 2.3, 0.03, DARK, 0.3, 5.3, 0, 0, 0, -0.3);
    s.ball(0.75, 0xcfc4a4, 4.1, 2.7, 0, 1.1); for (let k = 0; k < 11; k++) s.ball(0.2, [0x9fb9c6, 0xc7d6dd, 0xe79a6a][k % 3], 4.1 + Math.sin(k * 2.4) * 0.62, 2.35 + (k % 5) * 0.2, Math.cos(k * 2.4) * 0.62, 0.55, 2, k);
  },
  toybox(s) {                                              // a toy box as big as a shed, its lid up and its toys looking out
    s.box(4.6, 1.6, 2.2, 0x2f6fd0, 0, 0, 0).box(4.3, 0.1, 1.9, 0x17263f, 0, 1.53, 0).box(4.8, 0.2, 2.4, 0xf0bd3a, 0, 0, 0).box(4.7, 1.9, 0.14, 0x2f6fd0, 0, 1.6, 1.15, 0, 0.25).box(4.9, 0.16, 0.2, 0xf0bd3a, 0, 3.38, 1.42, 0, 0.25);
    for (const k of [-1, 0, 1]) s.add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 5), 0xf0bd3a, k * 1.45, 0.88, -1.12, PI / 2);
    s.ball(0.62, 0xa5713f, -1.3, 2, 0).ball(0.62 * 0.45, 0xd9b184, -1.3, 1.92, -0.5).ball(0.07, DARK, -1.3, 2, -0.77); for (const k of [-1, 1]) s.ball(0.22, 0xa5713f, -1.3 + k * 0.45, 2.5, 0).ball(0.05, DARK, -1.3 + k * 0.2, 2.2, -0.56).ball(0.22, 0xa5713f, -1.3 + k * 0.6, 1.66, -0.95, 1);
    s.ball(0.55, 0xe5483b, 0.25, 1.95, 0.1).add(new THREE.TorusGeometry(0.55, 0.05, 6, 24), 0xf6efe0, 0.25, 1.95, 0.1, 0.5).cyl(0.35, 0.35, 0.75, 0x3f9a52, 1.5, 1.5, 0.1, 14).add(new THREE.ConeGeometry(0.42, 0.6, 14), 0xe5483b, 1.5, 2.55, 0.1).ball(0.28, 0x9fd0e6, 1.5, 2.1, -0.2);
  },
};

// A board with the course's name, at the first tee's end of the front.
function board(site) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), g = new THREE.Group(), hex = n => '#' + n.toString(16).padStart(6, '0');
  c.width = 512; c.height = 192;
  x.fillStyle = hex(site.course.look.deck); x.fillRect(0, 0, 512, 192);
  x.strokeStyle = '#f4f1e8'; x.lineWidth = 8; x.strokeRect(12, 12, 488, 168);
  x.fillStyle = '#f4f1e8'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = 60;
  do x.font = `800 ${size -= 2}px Georgia, serif`; while (x.measureText(site.course.name).width > 450);
  x.fillText(site.course.name, 256, 78);
  x.font = '600 28px system-ui, sans-serif'; x.fillText(`${site.course.holes.length} holes · par ${site.course.par}`, 256, 138);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.56), new THREE.MeshLambertMaterial({ map }));
  face.position.set(0, 1.05, -0.03); face.rotation.y = PI;    // read from in front of the tees
  const s = soup(); for (const k of [-1, 1]) s.box(0.07, 1.45, 0.07, WOOD, k * 0.68, -0.1, 0.02); s.box(1.6, 0.64, 0.04, WOOD, 0, 0.73, 0);
  g.add(s.mesh(), face);
  return g;
}

// All the courses of a map. Each is made the first time the camera is near, a hole a frame (now(x, z): a spot's holes at once), and
// hidden when it is far. frame(t, dt, eye, playing): the clock, and { site, hole, ball, other (somebody else's) } if a round is on.
const SEEN = 240, MOVES = 70, BACK = 2.2;            // BACK: how far past the last rail the big thing stands
export function createGolfLooks(scene, sites, height) {
  const all = sites.map(site => ({ site, holes: [], group: new THREE.Group(), done: 0 }));
  for (const a of all) scene.add(a.group);
  const build = a => {
    const { site } = a;
    if (a.done < site.course.holes.length) { const h = buildHole(site, a.done); a.holes.push(h); a.group.add(h.group); }
    else if (a.done === site.course.holes.length) { const b = board(site), [x, z] = site.toWorld(0, site.course.holes[0].min[0] - 0.9, -0.3); b.position.set(x, height(x, z), z); b.rotation.y = site.yaw; a.group.add(b); }
    else if (BACKS[site.course.id]) { const s = soup(); BACKS[site.course.id](s); const b = s.mesh(), q = site.yaw, [x, z] = [site.x + Math.sin(q) * (site.length + BACK), site.z + Math.cos(q) * (site.length + BACK)]; b.position.set(x, height(x, z), z); b.rotation.y = q; b.updateMatrix(); b.matrixAutoUpdate = false; a.group.add(b); }
    a.done++;
  };
  return {
    all,
    now(site) { const a = all.find(q => q.site === site); while (a.done <= site.course.holes.length + 1) build(a); },
    frame(t, dt, eye, playing) {
      for (const a of all) {
        const d = Math.hypot(a.site.x - eye.x, a.site.z - eye.z);
        a.group.visible = d < SEEN;
        if (d < SEEN && a.done <= a.site.course.holes.length + 1) build(a);
        if (d < MOVES || playing?.site === a.site) a.holes.forEach((h, i) => h.move(t, dt, playing?.site === a.site && playing.hole === i ? playing.ball : null));
      }
    },
  };
}
