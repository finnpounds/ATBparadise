// The robin of Seven Owners, life size (a quarter of a meter from beak to tail), and what she makes: the nest as it fills, the eggs, the four chicks.
// Seen from close by for a whole chapter, so she has more to her than the songbirds out on the islands (songbirds.js). Looks only.
import * as THREE from 'three';
import { solid, B, C, dice } from '../second/props.js';

const lam = more => new THREE.MeshLambertMaterial({ vertexColors: true, ...more }), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), ball = (r, d = 2) => new THREE.IcosahedronGeometry(r, d), soft = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
const shadow = m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

// A skin over rings: rings of [z, y, half width, half height], and a color for a point at (ring 0 to 1, angle from straight up 0 to PI).
function skin(rings, color, n = 14) {
  const v = [], c = [], idx = [], col = new THREE.Color();
  rings.forEach(([z, y, w, h], i) => { for (let j = 0; j <= n; j++) { const a = j / n * PI * 2; v.push(Math.sin(a) * w, y + Math.cos(a) * h, z); col.copy(color(i / (rings.length - 1), a > PI ? PI * 2 - a : a)); c.push(col.r, col.g, col.b); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(...(rings[0][0] > rings[1][0] ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Feathers in a fan: each [x, z, length, width, turn], flat, one color or a run of them.
function fan(list, a, b) {
  const v = [], c = [], n = list.length;
  list.forEach(([x, z, len, w, turn], i) => {
    const s = Math.sin(turn), k = Math.cos(turn), at = (l, f) => [x + l * k + f * s, 0.0008 * i, z - f * k + l * s], q = mix(a, b, i / Math.max(1, n - 1)), p = [at(-w / 2, 0), at(w / 2, 0), at(w * 0.42, len * 0.82), at(0, len), at(-w * 0.42, len * 0.82)];
    for (const [i0, i1, i2] of [[0, 1, 2], [0, 2, 3], [0, 3, 4]]) for (const t of [i0, i1, i2]) { v.push(...p[t]); c.push(q.r, q.g, q.b); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  return shadow(new THREE.Mesh(g, lam({ side: THREE.DoubleSide })));
}

// young: a fledgling, spotted below and short in the tail.
export function robin({ young = false } = {}) {
  const back = 0x5c5852, breast = young ? 0xd9935a : 0xc9562a, dark = 0x2c2b2b, white = 0xece6da, r = dice(7), spots = Array.from({ length: 60 }, () => r());
  const root = new THREE.Group(), inner = new THREE.Group(), body = new THREE.Group(); root.add(inner); inner.add(body);
  const rings = [[0.062, 0.022, 0.006, 0.006], [0.056, 0.019, 0.019, 0.02], [0.04, 0.011, 0.029, 0.031], [0.018, 0.002, 0.0345, 0.036], [-0.008, -0.003, 0.034, 0.034], [-0.032, -0.001, 0.027, 0.027], [-0.054, 0.004, 0.017, 0.018], [-0.07, 0.008, 0.008, 0.009], [-0.076, 0.009, 0.001, 0.001]];
  let n = 0;
  const torso = shadow(new THREE.Mesh(skin(rings, (i, a) => { const under = soft(1.15, 1.45, a), c = mix(back, breast, under); if (under && i > 0.62) c.lerp(new THREE.Color(white), soft(0.62, 0.78, i)); if (young && under && spots[n++ % 60] < 0.4) c.set(0x3a332c); return c; }, 18), lam()));
  body.add(torso);
  // The head, on a neck that lets it look about and lean down.
  const head = new THREE.Group(); head.position.set(0, 0.034, 0.05); body.add(head);
  const skull = shadow(new THREE.Mesh(skin([[-0.03, -0.016, 0.012, 0.01], [-0.02, -0.005, 0.0205, 0.021], [-0.006, 0.004, 0.0235, 0.0235], [0.009, 0.007, 0.0225, 0.0215], [0.02, 0.006, 0.016, 0.0155], [0.027, 0.004, 0.008, 0.008], [0.029, 0.003, 0.001, 0.001]], (i, a) => a > 2.35 && i > 0.35 ? mix(white, dark, 0.35 + 0.5 * Math.abs(Math.sin(a * 9))) : i < 0.2 && a > 2.2 ? mix(breast, dark, i * 4) : new THREE.Color(young ? 0x4a4640 : dark), 18), lam()));
  const face = solid([-1, 1].flatMap(s => [[ball(0.0044), 0x080808, s * 0.0185, 0.0095, 0.0125], [ball(0.0013, 1), 0xffffff, s * 0.0222, 0.0115, 0.0142], [new THREE.TorusGeometry(0.0052, 0.0011, 5, 12, PI * 0.8).rotateZ(PI * 0.1).rotateY(s * 1.0), 0xf2eee4, s * 0.0187, 0.0095, 0.0122], [new THREE.TorusGeometry(0.0052, 0.0011, 5, 12, PI * 0.8).rotateZ(PI * 1.1).rotateY(s * 1.0), 0xf2eee4, s * 0.0187, 0.0095, 0.0122]]));
  const cone = (l, up) => new THREE.ConeGeometry(0.0052, l, 7).rotateX(PI / 2).translate(0, 0, l / 2).scale(1, up, 1), top = solid([[cone(0.024, 0.75), 0xe0a63a, 0, 0.0012, 0]]), low = solid([[cone(0.021, 0.55), 0xd99a34, 0, -0.0012, 0], [cone(0.019, 0.3), 0xd9583a, 0, -0.0002, 0]]);
  for (const j of [top, low]) { j.position.set(0, 0.003, 0.024); head.add(j); }
  head.add(skull, face);
  const beak = new THREE.Object3D(); beak.position.set(0, 0.002, 0.045); head.add(beak);
  // The tail: seven feathers that spread.
  const tail = new THREE.Group(); tail.position.set(0, 0.012, -0.066); body.add(tail);
  const plumes = Array.from({ length: 7 }, (_, i) => { const f = fan([[0, 0, young ? 0.045 : 0.088, 0.017, 0]], i === 0 || i === 6 ? 0x6a665f : 0x35332f, 0x35332f); f.position.y = -0.0006 * Math.abs(i - 3); tail.add(f); return f; });
  // The wings: an arm and a hand, folded along the back or spread.
  const wings = [1, -1].map(s => {
    const arm = new THREE.Group(), hand = new THREE.Group(), in1 = new THREE.Group(); arm.position.set(s * 0.024, 0.02, 0.022); body.add(arm);
    const inner = fan(Array.from({ length: 6 }, (_, i) => [0.004 + i * 0.0125, 0.006, 0.066 - 0.002 * i, 0.02, 0]), 0x6b665d, 0x57534c), cover = fan(Array.from({ length: 5 }, (_, i) => [0.006 + i * 0.015, 0.011, 0.034, 0.021, 0]), 0x5f5a52, 0x6f6a60);
    const outer = fan(Array.from({ length: 8 }, (_, i) => [0.004 + i * 0.0062, 0.004 - i * 0.001, 0.07 + 0.0022 * i, 0.015, 0.1 + i * 0.13]), 0x504c46, 0x2f2d2a), edge = solid([[C(0.0035, 0.0045, 0.078, 6).rotateZ(PI / 2), 0x5c5852, 0.037, 0.0005, 0.011]]);
    cover.position.y = 0.0022; hand.position.set(0.074, 0, 0.004); hand.add(outer); in1.add(inner, cover, edge, hand); in1.scale.x = s; arm.add(in1);
    // Folded, the wing is a smooth cap over the side.
    const shut = shadow(new THREE.Mesh(skin([[0.03, 0, 0.002, 0.003], [0.022, 0, 0.0075, 0.014], [0.002, -0.003, 0.009, 0.021], [-0.03, -0.005, 0.0075, 0.016], [-0.062, -0.003, 0.004, 0.008], [-0.09, 0.0005, 0.0015, 0.002]], (i, a) => mix(0x6b665d, 0x3a3733, clamp(i * 1.2 - 0.1 + 0.18 * Math.sin(a * 3))), 10), lam())); shut.position.set(s * 0.0285, 0.012, 0.012); shut.rotation.set(-0.02, s * 0.1, 0); body.add(shut);
    return { s, arm, in1, hand, shut };
  });
  const legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.013, -0.026, 0.004); g.add(solid([[C(0.0016, 0.0016, 0.042, 5), 0x8a6a48, 0, -0.02, 0, 0.12], [B(0.0024, 0.002, 0.026), 0x8a6a48, 0, -0.041, 0.008], [B(0.0022, 0.002, 0.018), 0x8a6a48, 0.004, -0.041, 0.006, 0, 0.5], [B(0.0022, 0.002, 0.018), 0x8a6a48, -0.004, -0.041, 0.006, 0, -0.5], [B(0.0022, 0.002, 0.014), 0x8a6a48, 0, -0.041, -0.008]])); inner.add(g); return g; });
  const FOOT = 0.067;                                       // her middle, above what she stands on
  let ph = 0;
  // pitch: nose up. fly 0 to 1: wings spread; beat: how fast they go, 0 gliding. turn, nod: the head. open: the beak. fan: the tail. step: a run on the spot, in turns. crouch 0 to 1.
  const pose = ({ fly = 0, beat = 0, pitch = 0, turn = 0, nod = 0, open = 0, spread = 0, step = 0, crouch = 0, tilt = 0 } = {}, dt = 0) => {
    ph += dt * (6 + 40 * beat); const w = Math.sin(ph), out = fly;
    inner.position.y = FOOT - 0.024 * crouch; body.rotation.x = -(pitch + 0.36 * (1 - fly)); head.rotation.set(-body.rotation.x * 0.85 + nod, turn, tilt); top.rotation.x = -0.5 * open; low.rotation.x = 0.55 * open;
    const f = clamp(Math.max(spread, fly * 0.6)); plumes.forEach((p, i) => { p.rotation.y = (i - 3) * (0.018 + 0.13 * f); }); tail.rotation.x = 0.1 + 0.3 * spread * (1 - fly) + 0.1 * w * beat;
    for (const { s, arm, in1, hand, shut } of wings) { shut.visible = fly < 0.4; in1.visible = !shut.visible; arm.rotation.z = s * (beat ? 0.15 + 0.85 * w * beat : 0.14); arm.rotation.x = beat * 0.22 * Math.cos(ph); hand.rotation.z = beat ? 0.55 * Math.sin(ph - 0.9) * beat - 0.05 : -0.12; hand.rotation.y = 0.25 * (1 - out); in1.scale.z = 1; }
    legs.forEach((l, i) => { l.rotation.x = fly > 0.4 ? 1.9 : 0.55 * Math.sin(step * PI * 2 + i * PI); l.scale.y = fly > 0.4 ? 0.6 : 1 - 0.5 * crouch; l.position.y = -0.026; });
  };
  pose();
  return { root, body, head, beak, legs, pose, FOOT };
}

// The nest, 14 cm across, in a crook. grow(k), 0 to 1: how much of it is there, laid straw by straw; mud(k): the lining; tape: the one yellow thing in it.
export function nest() {
  const g = new THREE.Group(), r = dice(41), N = 340, m = shadow(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0009, 0.0013, 1, 4).rotateZ(PI / 2), new THREE.MeshLambertMaterial(), N)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), tint = [0xb79c62, 0xa3884f, 0xcbb27a, 0x8a7040, 0x7b6340];
  for (let i = 0; i < N; i++) {
    const k = i / N, a = r() * PI * 2, up = -0.03 + 0.066 * k + 0.008 * (r() - 0.5), R = 0.05 + 0.018 * soft(0, 0.6, k) + 0.01 * (r() - 0.5), len = 0.05 + 0.06 * r();
    e.set(0, -a + PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.45, 'YXZ'); M.compose(V(Math.cos(a) * R, up, Math.sin(a) * R), q.setFromEuler(e), V(len, 1, 1)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(tint[Math.floor(r() * 5)]).multiplyScalar(0.85 + 0.3 * r()));
  }
  const cup = shadow(new THREE.Mesh(new THREE.LatheGeometry([[0, -0.022], [0.03, -0.019], [0.046, -0.004], [0.054, 0.018], [0.058, 0.03], [0.064, 0.026], [0.067, 0], [0.058, -0.025], [0.03, -0.034], [0, -0.035]].map(p => new THREE.Vector2(...p)), 22), new THREE.MeshLambertMaterial({ color: 0x5b4632, side: THREE.DoubleSide })));
  const strip = new THREE.Group(); let was = null;
  for (let i = 0; i <= 22; i++) { const a = 0.4 + i * 0.13, R = 0.071 + 0.004 * Math.sin(i * 1.3), p = i < 17 ? V(Math.cos(a) * R, 0.012 + 0.006 * Math.sin(i * 0.9), Math.sin(a) * R) : V(Math.cos(a) * (R + 0.002), 0.012 - 0.011 * (i - 16), Math.sin(a) * (R + 0.003)); if (was) { const d = p.clone().sub(was), b = new THREE.Mesh(B(0.0016, 0.013, d.length() * 1.15), new THREE.MeshLambertMaterial({ color: 0xf2c230 })); b.position.copy(was).lerp(p, 0.5); b.lookAt(p); b.position.copy(was).lerp(p, 0.5); strip.add(b); } was = p; }
  g.add(m, cup, strip); g.grow = k => { m.count = Math.floor(N * clamp(k)); }; g.mud = k => { cup.visible = k > 0; cup.scale.setScalar(0.9 + 0.1 * clamp(k)); }; g.tape = on => { strip.visible = on; }; g.grow(0); g.mud(0); g.tape(false); return g;
}
export const egg = () => shadow(new THREE.Mesh(new THREE.SphereGeometry(0.0105, 14, 10).scale(1, 1.36, 1), new THREE.MeshLambertMaterial({ color: 0x5fb8bd })));
// A chick: mostly mouth. age 0 (out of the egg) to 1 (feathers coming). pose: up (stretched for it), open, turn.
export function chick(seed = 1) {
  const g = new THREE.Group(), neck = new THREE.Group(), pink = 0xd99a80, down = 0x8f8a80, body = solid([[ball(0.019).scale(0.95, 0.85, 1.2), pink, 0, 0.012, 0], [ball(0.013, 1).scale(1.1, 0.5, 1.2), down, 0, 0.024, -0.004], [ball(0.007, 1), down, 0.012, 0.022, 0.004], [ball(0.007, 1), down, -0.012, 0.022, 0.004]]);
  const head = new THREE.Group(), stalk = solid([[C(0.006, 0.009, 0.026, 8), pink, 0, 0.013, 0]]), skull = solid([[ball(0.0115), pink, 0, 0, 0], [ball(0.0062, 1).scale(1, 0.7, 1), down, 0, 0.0095, -0.003], ...[-1, 1].map(s => [ball(0.0032, 1), 0x3a3040, s * 0.0095, 0.002, 0.003])]);
  const jaw = up => { const s = new THREE.Shape([[-0.0105, 0], [-0.0075, 0.013], [0, 0.0185], [0.0075, 0.013], [0.0105, 0]].map(p => new THREE.Vector2(...p))), rim = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: 0xf0c542, side: THREE.DoubleSide })), red = new THREE.Mesh(new THREE.ShapeGeometry(s).scale(0.74, 0.8, 1).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: 0xe8662e, side: THREE.DoubleSide, emissive: 0x4a1206 })); red.position.y = up ? -0.0006 : 0.0006; const j = new THREE.Group(); j.add(rim, red); j.position.z = 0.0055; return j; };
  const top = jaw(true), low = jaw(false); head.add(skull, top, low); neck.position.set(0, 0.018, 0.012); neck.add(stalk, head); g.add(body, neck);
  g.pose = ({ up = 0, open = 0, turn = 0, age = 0 } = {}) => { neck.rotation.set(0.9 - 1.05 * up, turn, 0); stalk.scale.y = 0.6 + 0.8 * up; head.position.y = 0.026 * stalk.scale.y + 0.006; head.rotation.x = -0.9 * up; top.rotation.x = -0.75 * open; low.rotation.x = 0.7 * open; g.scale.setScalar(0.85 + 0.75 * age); }; g.head = head; g.pose(); g.rotation.y = seed; return g;
}
// In her beak: dry grass (n strands), mud, a yellow strip of cloth, a worm (its length, m).
export const straws = n => solid(Array.from({ length: n }, (_, i) => [C(0.0008, 0.0011, 0.09 + 0.02 * (i * 7 % 5) / 5, 4).rotateZ(PI / 2), [0xc9b070, 0xb0955a, 0xd9c48a][i % 3], 0.012 * Math.sin(i * 2.7), 0.002 * Math.cos(i * 3.1), 0.003 * Math.sin(i * 1.9), 0, 0.35 * Math.sin(i * 1.7), 0.3 * Math.cos(i * 2.3)]));
export const mudball = () => solid([[ball(0.009, 1).scale(1.2, 0.8, 1), 0x4a3826, 0, 0, 0], [ball(0.006, 1), 0x54402c, 0.007, -0.002, 0.002]]);
export function ribbon(len = 0.2, color = 0xf2c230) {
  const n = 12, g = new THREE.BufferGeometry(), v = new Float32Array((n + 1) * 6), idx = []; for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: 0x3a2c04 })); m.frustumCulled = false;
  m.wave = (t, k = 1) => { for (let i = 0; i <= n; i++) { const q = i / n, y = Math.sin(q * 7 - t * 13) * 0.022 * q * k, x = Math.sin(q * 4 - t * 9) * 0.016 * q * k; v.set([x, y + 0.007, -q * len, x, y - 0.007, -q * len], i * 6); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.wave(0); return m;
}
export function worm() { const g = new THREE.Group(), seg = Array.from({ length: 20 }, (_, i) => { const m = shadow(new THREE.Mesh(ball(0.0034 - 0.0001 * Math.abs(i - 9), 1), new THREE.MeshLambertMaterial({ color: i > 6 && i < 10 ? 0xc98078 : 0xb0645a }))); g.add(m); return m; }); g.line = (a, b, sag = 0, t = 0) => seg.forEach((m, i) => { const k = i / 19; m.position.lerpVectors(a, b, k); m.position.y -= sag * Math.sin(k * PI); m.position.x += 0.003 * Math.sin(t * 9 + i * 0.5); }); return g; }
