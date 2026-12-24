// What stands in Homespoke's little swamps, meshes only: drowned trees gone silver, one with a heron's nest in it, hummocks of moss with a tamarack on
// each (gold in October, bare in winter), lily pads that flower in summer, cattails round the edge, a beaver's lodge, a flat boat nobody came back for, and
// a heron who is in no hurry. Made round a point in the pond with the water at `level` over the group's origin; `wet(dx, dz)` says where water is.
// userData as the island's other pieces have it: snow(k), season(look) (look.t is months from the first of March), step(dt).
import * as THREE from 'three';
import { box, rod, dice, made } from './homeMill.js';

const V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0);
const stick = (a, b, w0, w1, color, n = 5) => { const A = V(...a), B = V(...b), l = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).divideScalar(l))), m = A.add(B).multiplyScalar(0.5); return [rod(w1, w0, l, n), color, m.x, m.y, m.z, e.x, e.y, e.z]; };
const blade = (l, w) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, l, 0, w, 0, 0, -w, 0, 0, 0, l, 0], 3)); q.computeVertexNormals(); return q; };
const SILVER = [0xa8a59c, 0x9a958a, 0xb6b2a6, 0x8d877b], WHITE = 0xf4f7fb;

// Peat water: a brown film over the pond's own blue, thin enough that the trees still stand in it upside down.
const PEAT = new THREE.MeshLambertMaterial({ color: 0x3a3a20, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });

// shape: the pond's outline, [x, z, x, z, ...] from the middle. r: how far out from the middle to look for water. clear: [x, z, r] to keep empty (the boardwalk). Everything else is how many.
export function swamp({ seed = 1, r: wide = 26, level = 0, wet = () => true, clear = () => false, shape = null, frozen = () => false, snags = 9, hummocks = 6, pads = 7, reeds = 60, lodge = false, boat = false, heron = false } = {}) {
  const d = dice(seed * 541 + 7), rnd = (a, b) => a + (b - a) * d(), one = a => a[Math.floor(d() * a.length)], g = new THREE.Group(), L = level, taken = [];
  // A place in the water with `room` round it, clear of what already stands there.
  const spot = (room, tries = 60) => {
    for (let i = 0; i < tries; i++) {
      const a = d() * 6.283, k = Math.sqrt(d()) * wide, x = Math.cos(a) * k, z = Math.sin(a) * k;
      if (clear(x, z, room) || ![0, 1.57, 3.14, 4.71].every(b => wet(x + Math.cos(b) * room, z + Math.sin(b) * room)) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + room)) continue;
      taken.push([x, z, room]); return [x, z];
    }
    return null;
  };
  const still = [], white = [], green = [], gold = [], bare = [], pad = [], bloom = [], summer = [], tan = [];

  let film = null;
  if (shape) {
    const q = new THREE.Shape(); for (let i = 0; i < shape.length; i += 2) q[i ? 'lineTo' : 'moveTo'](shape[i], -shape[i + 1]);
    film = new THREE.Mesh(new THREE.ShapeGeometry(q).rotateX(-Math.PI / 2), PEAT); film.position.y = L + 0.01; film.renderOrder = 2; film.userData.noMirror = true; g.add(film);
  }
  if (lodge) {                                              // sticks heaped any way round a mound of mud, and the last one still being carried
    const at = spot(2.6, 400);
    if (at) {
      const [x, z] = at; still.push([new THREE.SphereGeometry(1.9, 9, 5, 0, 6.283, 0, 1.6).scale(1, 0.62, 1), 0x5d4c3a, x, L - 0.12, z]);
      for (let i = 0; i < 46; i++) { const a = d() * 6.283, u = rnd(0.15, 1), p = rnd(1.5, 2.2) * u, y = L + 1.22 * Math.sqrt(Math.max(0, 1 - u * u * 0.9)) + 0.02, b = a + rnd(-1.2, 1.2), l = rnd(0.9, 2); still.push(stick([x + Math.cos(a) * p - Math.cos(b) * l / 2, y - 0.1, z + Math.sin(a) * p - Math.sin(b) * l / 2], [x + Math.cos(a) * p + Math.cos(b) * l / 2, y + rnd(-0.12, 0.2), z + Math.sin(a) * p + Math.sin(b) * l / 2], rnd(0.035, 0.07), 0.025, one([0x8a7458, 0x9c8a70, 0x6e5a44, ...SILVER]), 4)); }
      white.push([new THREE.SphereGeometry(1.75, 9, 4, 0, 6.283, 0, 0.95).scale(1, 0.66, 1), WHITE, x, L + 0.08, z]);
    }
  }
  if (boat) {
    const at = spot(2, 300);
    if (at) {                                               // half full of rain, with moss along one side
      const [x, z] = at, q = made([[box(1.15, 0.05, 2.9), 0x5f6f58, 0, 0, 0], [box(0.05, 0.34, 2.9), 0x6d8066, 0.6, 0.16, 0, 0, 0, -0.16], [box(0.05, 0.34, 2.9), 0x6d8066, -0.6, 0.16, 0, 0, 0, 0.16], [box(1.2, 0.34, 0.05), 0x64765d, 0, 0.16, 1.45], [box(1.2, 0.34, 0.05), 0x64765d, 0, 0.16, -1.45],
        [box(1.16, 0.05, 0.3), 0x9a8a68, 0, 0.27, 0.35], [box(1.16, 0.05, 0.26), 0x9a8a68, 0, 0.27, -0.95], [box(0.16, 0.05, 2.5), 0x6f9a3c, 0.61, 0.35, 0.1], [box(0.5, 0.09, 0.4), 0x7aa544, 0.2, 0.05, 1.1], [rod(0.025, 0.025, 2.1, 5), 0xb8a57c, -0.12, 0.33, -0.1, 1.5, 0.25, 0]]);
      q.position.set(x, L - 0.06, z); q.rotation.set(0.05, rnd(0, 6), 0.09); g.add(q);
    }
  }
  for (let i = 0; i < snags; i++) {
    const at = spot(i < 2 ? 1.6 : 1.1); if (!at) break;
    const [x, z] = at, h = i === 0 ? 8.6 : rnd(2.6, 7.8), w = 0.12 + h * 0.022, lean = i % 4 === 3 ? 0.22 : 0.05, a = d() * 6.283, c = one(SILVER), top = [x + Math.cos(a) * h * lean, L + h, z + Math.sin(a) * h * lean], up = u => [x + (top[0] - x) * u, L + h * u, z + (top[2] - z) * u];
    still.push(stick([x, L - 0.9, z], up(0.55), w * 1.25, w * 0.8, c, 7), stick(up(0.55), top, w * 0.8, w * 0.3, c, 6));
    for (let k = 0; k < 3; k++) { const b = k * 2.1 + d(); still.push(stick([x + Math.cos(b) * w * 2.6, L - 0.25, z + Math.sin(b) * w * 2.6], [x, L + 0.5, z], w * 0.4, w * 0.6, c)); }   // it has let go of the ground and stands on its roots
    const arms = Math.round(h * 0.9);
    for (let k = 0; k < arms; k++) { const u = rnd(0.32, 0.96), p = up(u), b = d() * 6.283, l = rnd(0.35, 1.5) * (1.25 - u), q = [p[0] + Math.cos(b) * l, p[1] + l * rnd(0.1, 0.55), p[2] + Math.sin(b) * l]; still.push(stick(p, q, w * 0.34, 0.018, c, 4)); if (l > 0.7) still.push(stick(q, [q[0] + Math.cos(b + 0.7) * 0.4, q[1] + 0.32, q[2] + Math.sin(b + 0.7) * 0.4], 0.02, 0.01, c, 4)); }
    if (i === 0 && heron) for (let k = 0; k < 26; k++) { const b = k / 26 * 6.283, e = b + 1.3; still.push(stick([top[0] + Math.cos(b) * 0.62, top[1] + rnd(-0.05, 0.22), top[2] + Math.sin(b) * 0.62], [top[0] + Math.cos(e) * 0.6, top[1] + rnd(0, 0.25), top[2] + Math.sin(e) * 0.6], 0.03, 0.02, one([0x8a7458, 0x7a6850]), 4)); }
  }
  for (let i = 0; i < hummocks; i++) {
    const at = spot(1.7); if (!at) break;
    const [x, z] = at, w = rnd(1, 1.6), moss = one([0x86a83c, 0x7a9a3a, 0xa07a3c, 0x9ab04a]), h = rnd(2.2, 4.6), b = L + w * 0.3;
    still.push([new THREE.SphereGeometry(w, 9, 4, 0, 6.283, 0, 1.6).scale(1, 0.36, 1), moss, x, L - 0.06, z, 0, d() * 3, 0], [new THREE.SphereGeometry(w * 0.5, 7, 4, 0, 6.283, 0, 1.6).scale(1, 0.5, 1), 0x8a5a48, x + w * 0.5, L + 0.08, z - w * 0.3]);   // red sphagnum
    white.push([new THREE.SphereGeometry(w * 0.86, 9, 3, 0, 6.283, 0, 1.2).scale(1, 0.4, 1), WHITE, x, L + 0.02, z]);
    still.push(stick([x, L, z], [x, b + h, z], 0.07, 0.02, 0x6a5746));
    for (let k = 0; k < 5; k++) { const u = k / 5, rr = (1 - u) * h * 0.2 + 0.1, y = b + h * (0.24 + u * 0.72), cone = [new THREE.ConeGeometry(rr, h * 0.2, 7), 0, x, y, z, 0, k, 0]; for (const [list, c] of [[green, k % 2 ? 0x86b05a : 0x78a350], [gold, k % 2 ? 0xe2ac34 : 0xd4982a]]) list.push([cone[0].clone(), c, ...cone.slice(2)]); for (let s = 0; s < 3; s++) { const a = s * 2.1 + k; bare.push(stick([x, y - 0.1, z], [x + Math.cos(a) * rr, y - 0.02, z + Math.sin(a) * rr], 0.018, 0.008, 0x7a6654, 3)); } }
    for (let k = 0; k < 14; k++) { const a = d() * 6.283, p = w * rnd(0.5, 0.95), l = rnd(0.35, 0.7), at = [x + Math.cos(a) * p, L + 0.05, z + Math.sin(a) * p, rnd(-0.3, 0.3), a, rnd(-0.3, 0.3)]; summer.push([blade(l, 0.02), 0x7f9c48, ...at]); tan.push([blade(l, 0.02), 0xc2a468, ...at]); }
  }
  for (let i = 0; i < pads; i++) {
    const at = spot(1.4); if (!at) break;
    for (let k = 0; k < 11; k++) {
      const a = d() * 6.283, p = Math.sqrt(d()) * 1.7, x = at[0] + Math.cos(a) * p, z = at[1] + Math.sin(a) * p, w = rnd(0.17, 0.34); if (!wet(x, z) || clear(x, z, 0.3)) continue;
      pad.push([new THREE.CircleGeometry(w, 9, 0.35, 5.93).rotateX(-Math.PI / 2), one([0x4f8a3c, 0x5c9644, 0x477c38, 0x8a7a3c]), x, L + 0.05 + k * 0.002, z, 0, d() * 6, 0]);
      if (k % 5 === 1) { bloom.push([rod(0.06, 0.02, 0.05, 6), 0xf0c23a, x, L + 0.1, z]); for (let s = 0; s < 7; s++) { const b = s / 7 * 6.283; bloom.push([new THREE.ConeGeometry(0.038, 0.17, 4), s % 2 ? 0xffffff : 0xfbe4ee, x + Math.cos(b) * 0.09, L + 0.11, z + Math.sin(b) * 0.09, 0.9 * Math.sin(b), 0, -0.9 * Math.cos(b)]); } }
    }
  }
  for (let i = 0; i < pads * 2; i++) {                       // duckweed, in rafts the wind has pushed together
    const a = d() * 6.283, p = wide * rnd(0.4, 1.05), long = d() * 3.14;
    for (let k = 0; k < 9; k++) {
      const u = rnd(-1.9, 1.9), v = rnd(-0.6, 0.6), w = rnd(0.12, 0.5), x = Math.cos(a) * p + Math.cos(long) * u - Math.sin(long) * v, z = Math.sin(a) * p + Math.sin(long) * u + Math.cos(long) * v;
      if (wet(x + w, z) && wet(x - w, z) && !clear(x, z, w)) pad.push([new THREE.CircleGeometry(w, 9).rotateX(-Math.PI / 2).scale(1, 1, rnd(0.5, 0.9)), one([0x7f9a34, 0x6f8c30, 0x8fa63c]), x, L + 0.03 + k * 0.001, z, 0, long, 0]);
    }
  }
  // Cattails along the edge, in clumps: from the middle outward until the water stops, then back a step.
  for (let i = 0; i < reeds; i++) {
    const a = (Math.floor(i / 6) * 2.4 + rnd(-0.12, 0.12)) % 6.283; let k = 2; while (k < wide * 1.5 && wet(Math.cos(a) * k, Math.sin(a) * k)) k += 0.5;
    if (k >= wide * 1.5) continue;
    k -= rnd(0.2, 1.4); const x = Math.cos(a) * k, z = Math.sin(a) * k; if (clear(x, z, 0.8)) continue;
    const l = rnd(1.3, 2.1), t = rnd(-0.07, 0.07);
    still.push([rod(0.012, 0.016, l, 3), 0xa8965a, x, L + l / 2 - 0.15, z, t, 0, t], [rod(0.036, 0.036, 0.2, 5), 0x6a4128, x + t * -l / 2, L + l - 0.2, z + t * l / 2]);
    for (let s = 0; s < 4; s++) { const at = [x + rnd(-0.2, 0.2), L - 0.15, z + rnd(-0.2, 0.2), rnd(-0.2, 0.2), d() * 6, rnd(-0.2, 0.2)], q = rnd(1, 1.7); summer.push([blade(q, 0.035), one([0x6f9a44, 0x7da650, 0x638c3e]), ...at]); tan.push([blade(q * 0.9, 0.035), one([0xc9ad6c, 0xb89a5c]), ...at]); }
  }
  const lay = (list, shadow = false) => { const q = made(list, shadow); g.add(q); return q; };
  lay(still, true); const s = { green: lay(green, true), gold: lay(gold, true), bare: lay(bare), pad: lay(pad), bloom: lay(bloom), summer: lay(summer), tan: lay(tan), white: lay(white) };
  s.white.visible = false;

  // The heron. It stands on one leg by the pads, looks along the water, and now and then thinks better of it.
  let bird = null, neck = null, t = seed * 3, here = true, cold = false;
  if (heron) {
    const at = spot(1, 300);
    if (at) {
      const [x, z] = at, gray = 0x7f8fa3; bird = made([[rod(0.013, 0.013, 0.95, 4), 0x5c5a48, 0, 0.1, 0], [new THREE.SphereGeometry(0.17, 8, 6).scale(0.8, 0.85, 1.75), gray, 0, 0.72, -0.06, -0.35, 0, 0], [new THREE.ConeGeometry(0.1, 0.36, 5), 0x5d6a7c, 0, 0.62, -0.42, -1.9, 0, 0], [rod(0.012, 0.012, 0.3, 4), 0x5c5a48, 0.05, 0.5, 0.05, 1.1, 0, 0]]);
      neck = made([stick([0, 0, 0], [0, 0.2, 0.13], 0.05, 0.035, gray), stick([0, 0.2, 0.13], [0, 0.42, 0.04], 0.035, 0.028, 0xa9b4c2), stick([0, 0.42, 0.04], [0, 0.56, 0.1], 0.028, 0.03, 0xe8e8e4), [new THREE.SphereGeometry(0.05, 6, 5).scale(0.8, 0.85, 1.5), 0xe8e8e4, 0, 0.58, 0.13], [new THREE.ConeGeometry(0.018, 0.24, 4), 0xd9a441, 0, 0.57, 0.29, 1.62, 0, 0], [box(0.02, 0.02, 0.2), 0x2d3440, 0, 0.615, 0.06, 0.25, 0, 0]]);
      neck.position.set(0, 0.8, 0.18); bird.add(neck); bird.position.set(x, L - 0.05, z); bird.rotation.y = rnd(0, 6); g.add(bird);
    }
  }
  Object.assign(g.userData, {
    snow(k) { if (film) film.visible = !frozen(); s.white.visible = k > 0.05; cold = k > 0.3; if (bird) bird.visible = here && !cold; },
    season({ t: m }) {
      s.green.visible = m >= 1.8 && m < 6.9; s.gold.visible = m >= 6.9 && m < 8.6; s.bare.visible = m >= 8.6 || m < 1.8;
      s.summer.visible = m >= 1.7 && m < 6.6; s.tan.visible = !s.summer.visible; s.pad.visible = m >= 1.9 && m < 7.8; s.bloom.visible = m >= 3 && m < 6;
      here = m >= 0.7 && m < 8.7; if (bird) bird.visible = here && !cold;              // south for the winter
    },
    step(dt) { if (!bird?.visible) return; t += dt; const q = (t % 34) / 34; neck.rotation.y = 0.9 * Math.sin(t * 0.13) * Math.sin(t * 0.31); neck.rotation.x = q > 0.93 ? 1.1 * Math.sin((q - 0.93) / 0.07 * Math.PI) : 0.03 * Math.sin(t * 0.7); },
  });
  return g;
}
