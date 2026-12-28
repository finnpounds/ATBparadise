// The kendama's own model: a ken turned from maple, a painted tama with its hole, a cord. The shape is kenShape.js; who holds it and how is kenMesh.js.
//
//   kenModel(colour, fine)                { g, ken, tama, string, rope }: three draw calls. fine: yours, close to your eyes
//   paintTama(tama, colour)               another colour on it, or a whole look ({ c, fade, glow }, kendamas.js)
//   dress(model, look)                    the tama painted and the ken in its own wood
//   kenGeo(n), sarGeo(n), tamaGeo(n)      bare shapes with n sides, for bakeFlat (a shelf of them)
//   stringMesh(), newRope(), drawCord(cord, rope, ball)
import * as THREE from 'three';
import { KEN, SARADO, TIE, TAMA, HOLE, BEVEL, DEEP } from './kenShape.js';
import { WOODS } from './kendamas.js';

export const ROPE = 14;                           // points along the string
const CORD = 0.0009, SIDES = 5, BETWEEN = 4;      // the cord's radius, its sides, and how many rings a stretch between two points is drawn with

// A profile turned about y: [r, y] pairs, a pair written twice an edge. uv: u round it, v along the profile (its length), into the band of the wood it is given.
function lathe(prof, n, band = [0, 1]) {
  const m = prof.length, same = i => i >= 0 && i < m - 1 && prof[i][0] === prof[i + 1][0] && prof[i][1] === prof[i + 1][1];
  const way = i => { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy); return [dy / l, -dr / l]; };
  const pos = [], nor = [], uv = [], idx = [], len = along(prof);
  prof.forEach(([r, y], i) => {
    const a = i > 0 && !same(i - 1) ? way(i - 1) : null, b = i < m - 1 && !same(i) ? way(i) : null, k = [(a?.[0] ?? 0) + (b?.[0] ?? 0), (a?.[1] ?? 0) + (b?.[1] ?? 0)];
    if (r === 0) k[0] = 0;
    const l = Math.hypot(...k);
    for (let j = 0; j <= n; j++) {
      const t = j / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
      pos.push(r * c, y, r * s); nor.push(k[0] / l * c, k[1] / l, k[0] / l * s); uv.push(band[0] + (band[1] - band[0]) * j / n, len[i] / len[m - 1]);
      if (i < m - 1 && j < n && !same(i)) { const p = i * (n + 1) + j, q = p + n + 1; if (r > 0) idx.push(p, q, p + 1); if (prof[i + 1][0] > 0) idx.push(p + 1, q, q + 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
const along = prof => { const out = [0]; for (let i = 1; i < prof.length; i++) out.push(out[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); return out; };
const EDGE = 1.5 / 256, KEN_BAND = [EDGE, 0.5 - EDGE], SAR_BAND = [0.5 + EDGE, 1 - EDGE];
export const kenGeo = (n, band) => lathe(KEN, n, band);
// The sarado, about x: y goes to x, and it is moved up to where the string is tied.
export const sarGeo = (n, band) => lathe(SARADO, n, band).applyMatrix4(new THREE.Matrix4().set(0, 1, 0, 0, -1, 0, 0, TIE, 0, 0, 1, 0, 0, 0, 0, 1));

// The wood: cut from one block, so its rings run through the shape as they would (flat lines up the handle, arches where the lathe cut across them). One
// picture, 256 by 256, for every kendama there is: the ken in its left half, the sarado in its right. Made the first time one is drawn.
let wood = null;
function maple() {
  if (wood) return wood;
  const N = 256, data = new Uint8Array(N * N * 4), hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
  const pale = [236, 206, 158], dark = [193, 146, 92];
  for (const [half, prof, pith] of [[0, KEN, [0.031, 0.017]], [1, SARADO, [-0.024, 0.036]]]) {
    const len = along(prof), all = len.at(-1);
    let i = 0;
    for (let row = 0; row < N; row++) {
      const at = (row + 0.5) / N * all;
      while (i < prof.length - 2 && len[i + 1] < at) i++;
      const t = (at - len[i]) / ((len[i + 1] - len[i]) || 1), r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * t, y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t;
      // Where little light gets: down in the cups, and where the ken goes through the sarado.
      const cup = Math.max(0, 1 - at / 0.017, half ? 1 - (all - at) / 0.015 : 0), joint = half ? 0 : Math.max(0, 1 - Math.abs(Math.abs(y - TIE) - 0.0155) / 0.006), shade = 1 - 0.26 * Math.min(1, cup * 1.6) - 0.3 * joint;
      for (let col = 0; col < N / 2; col++) {
        const a = Math.min(1, Math.max(0, (col - 1) / (N / 2 - 3))) * 2 * Math.PI, x = r * Math.cos(a), z = r * Math.sin(a);
        const d = Math.hypot(x - pith[0] + 0.0022 * (noise(y * 38, 3) - 0.5), z - pith[1] + 0.0018 * (noise(y * 31, 9) - 0.5)) / 0.0031, f = d - Math.floor(d), ring = f < 0.8 ? 0.8 * (f / 0.8) ** 2.2 : (1 - f) / 0.2 * 0.8;
        const fibre = noise(a * 26, y * 110) * 0.6 + noise(a * 60, y * 300) * 0.4, k = Math.min(1, 0.5 * ring * (0.6 + 0.4 * hash(Math.floor(d), half)) + 0.22 * fibre);
        // The string goes in through a small hole in the sarado's side, one each way.
        const hole = half && Math.hypot(y, x) < 0.0017 && Math.abs(z) > 0.01 ? 0.25 : 1, o = (row * N + half * N / 2 + col) * 4;
        for (let c = 0; c < 3; c++) data[o + c] = (pale[c] + (dark[c] - pale[c]) * k) * shade * hole;
        data[o + 3] = 255;
      }
    }
  }
  const map = new THREE.DataTexture(data, N, N);
  map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  wood = new THREE.MeshPhongMaterial({ map, specular: 0x2a2620, shininess: 28 });
  return wood;
}

// The tama, from the bottom of its hole out over the bevel, round the paint and up to the small hole the cord comes out of, with its hole down.
// c, what each ring is: a share of bare wood's brightness, or 'paint' or 'stripe'. The stripe, low down, is the one players watch to see it turn.
const FROM = Math.asin(BEVEL / TAMA), CORD_HOLE = 0.0021;
function tamaRings(n) {
  const out = [], ring = (r, y, nr, ny, c) => out.push({ r, y, nr, ny, c }), mouth = -Math.cos(FROM) * TAMA, wall = mouth + 0.0022;
  ring(0, mouth + DEEP, 0, -1, 0.05); ring(HOLE, mouth + DEEP, 0, -1, 0.05); ring(HOLE, mouth + DEEP, -1, 0, 0.05); ring(HOLE, wall + 0.012, -1, 0, 0.16); ring(HOLE, wall, -1, 0, 0.62);
  ring(HOLE, wall, -0.6, -0.8, 0.9); ring(BEVEL, mouth, -0.45, -0.89, 1);
  const end = Math.PI - Math.asin(CORD_HOLE / TAMA), S = [0.93, 1.03], cuts = new Set([FROM, ...S, end]);
  for (let i = 1; i < n; i++) { const a = FROM + (end - FROM) * i / n; if (S.every(s => Math.abs(a - s) > 0.06)) cuts.add(a); }
  for (const a of [...cuts].sort((p, q) => p - q)) {
    const at = c => ring(Math.sin(a) * TAMA, -Math.cos(a) * TAMA, Math.sin(a), -Math.cos(a), c);
    if (a === S[0]) { at('paint'); at('stripe'); } else if (a === S[1]) { at('stripe'); at('paint'); } else at('paint');
  }
  ring(CORD_HOLE, TAMA - 0.0001, 0, 1, 0.12); ring(0, TAMA - 0.0006, 0, 1, 0.08);
  return out;
}
export function tamaGeo(n) {
  const rings = tamaRings(Math.round(n * 0.55)), pos = [], nor = [], idx = [], what = [];
  rings.forEach((q, i) => {
    for (let j = 0; j <= n; j++) {
      const t = j / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
      pos.push(q.r * c, q.y, q.r * s); nor.push(q.nr * c, q.ny, q.nr * s); what.push(q.c);
      const o = rings[i + 1];
      if (o && j < n && (o.r !== q.r || o.y !== q.y)) { const p = i * (n + 1) + j, k = p + n + 1; if (q.r > 0) idx.push(p, k, p + 1); if (o.r > 0) idx.push(p + 1, k, k + 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.userData.what = what;
  return g;
}
const lacquer = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x5a5a5a, shininess: 70 });
const glows = new Map(), glowing = c => { let m = glows.get(c); if (!m) { m = lacquer.clone(); m.emissive.set(c); glows.set(c, m); } return m; };
export function paintTama(tama, colour) {
  if (tama.userData.colour === colour) return;
  tama.userData.colour = colour;
  const { c: base, fade = null, glow = null } = typeof colour === 'object' ? colour : { c: colour };
  tama.userData.ball.material = glow ? glowing(glow) : lacquer;
  const g = tama.userData.ball.geometry, what = g.userData.what, col = g.attributes.color ?? new THREE.Float32BufferAttribute(new Float32Array(what.length * 3), 3);
  const paint = new THREE.Color(base), top = fade === null ? null : new THREE.Color(fade), mixed = new THREE.Color(), y = g.attributes.position, bare = new THREE.Color(0xe6c592), stripe = paint.r * 0.3 + paint.g * 0.6 + paint.b * 0.1 > 0.5 ? new THREE.Color(0x3a3d42) : new THREE.Color(0xf3ead8);
  what.forEach((w, i) => { const c = w === 'paint' ? top ? mixed.copy(paint).lerp(top, Math.min(1, Math.max(0, 0.5 + y.getY(i) / TAMA / 1.7))) : paint : w === 'stripe' ? stripe : bare, k = typeof w === 'number' ? w : 1; col.setXYZ(i, c.r * k, c.g * k, c.b * k); });
  g.setAttribute('color', col); col.needsUpdate = true;
}

const woods = new Map();
export function dress(model, look) {
  paintTama(model.tama, look.fade || look.glow ? look : look.c);
  const w = look.wood ?? '';
  if (model.ken.userData.wood === w) return;
  model.ken.userData.wood = w;
  if (!woods.has(w)) { const m = w ? maple().clone() : maple(); if (w) m.color.setRGB(...WOODS[w]); woods.set(w, m); }
  model.ken.children[0].material = woods.get(w);
}

export const newRope = () => [...Array(ROPE)].map(() => ({ p: new THREE.Vector3(), o: new THREE.Vector3() }));   // points that fall and are held apart
const RINGS = (ROPE - 1) * BETWEEN + 1, cotton = new THREE.MeshLambertMaterial({ color: 0xf1efe8 });
export function stringMesh() {
  const g = new THREE.BufferGeometry(), idx = [];
  for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3).setUsage(THREE.DynamicDrawUsage));
  for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES; idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
  g.setIndex(idx);
  const m = new THREE.Mesh(g, cotton);
  m.frustumCulled = false;
  return m;
}
const cA = new THREE.Vector3(), cB = new THREE.Vector3(), cT = new THREE.Vector3(), cN = new THREE.Vector3(), cM = new THREE.Vector3();
// The cord along a rope's points, a smooth curve through them, laid over the tama (ball, its middle) and never through it.
export function drawCord(cord, rope, ball = null) {
  const pos = cord.geometry.attributes.position, nor = cord.geometry.attributes.normal, P = i => rope[Math.max(0, Math.min(ROPE - 1, i))].p;
  const curve = (i, t, out) => { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); for (const k of ['x', 'y', 'z']) out[k] = b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))); return out; };
  const at = (n, out) => {
    const i = Math.min(ROPE - 2, Math.floor(n / BETWEEN)); curve(i, n / BETWEEN - i, out);
    if (ball && n < RINGS - 1) { const l = out.distanceTo(ball), r = TAMA + CORD; if (l < r && l > 1e-5) out.sub(ball).multiplyScalar(r / l).add(ball); }
    return out;
  };
  cN.set(0.31, 0.2, 0.93);
  at(0, cA);
  for (let n = 0, v = 0; n < RINGS; n++) {
    at(Math.min(n + 1, RINGS - 1), cB);
    if (n < RINGS - 1 && cB.distanceToSquared(cA) > 1e-12) cT.copy(cB).sub(cA).normalize();
    cN.addScaledVector(cT, -cN.dot(cT)); if (cN.lengthSq() < 1e-4) cN.set(cT.y, cT.z, cT.x).addScaledVector(cT, -(cT.y * cT.x + cT.z * cT.y + cT.x * cT.z));
    cN.normalize(); cM.crossVectors(cT, cN);
    for (let j = 0; j < SIDES; j++, v++) {
      const a = j / SIDES * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), x = cN.x * c + cM.x * s, y = cN.y * c + cM.y * s, z = cN.z * c + cM.z * s;
      pos.setXYZ(v, cA.x + x * CORD, cA.y + y * CORD, cA.z + z * CORD); nor.setXYZ(v, x, y, z);
    }
    cA.copy(cB);
  }
  pos.needsUpdate = nor.needsUpdate = true;
}

const shapes = {};                                // the ken's shape, shared by all of them: { sides: geometry }
function wooden(n) {
  if (shapes[n]) return shapes[n];
  const a = kenGeo(n, KEN_BAND), b = sarGeo(n, SAR_BAND), g = new THREE.BufferGeometry(), k = a.attributes.position.count;
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute([...a.attributes[name].array, ...b.attributes[name].array], size));
  g.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + k)]);
  return shapes[n] = g;
}
export function kenModel(colour = 0xc23a3a, fine = false) {
  const g = new THREE.Group(), ken = new THREE.Group(), tama = new THREE.Group(), string = stringMesh(), n = fine ? 32 : 16;
  const stick = new THREE.Mesh(wooden(n), maple()), ball = new THREE.Mesh(tamaGeo(fine ? 36 : 20), lacquer);
  stick.castShadow = ball.castShadow = true;
  ken.add(stick); tama.add(ball); tama.userData.ball = ball;
  paintTama(tama, colour);
  g.add(ken, tama, string);
  return { g, ken, tama, string, rope: newRope() };
}
