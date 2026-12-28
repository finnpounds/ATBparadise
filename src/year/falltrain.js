// The trains of the fall in Story mode (docs/story-islands.md): to The Big Ring in September, with every window open and a paper pinwheel in one of them, which goes round for as long as the train does (sept).
// The carriage, the window and the hands are train.js's: T is what it hands over, as to heat.js. Words: fallwords.js.
import * as THREE from 'three';
import { solid, C } from '../second/solid.js';
import { MAPS } from '../maps.js';
import { CONDUCTOR } from './heat.js';
import { SOMEBODY } from '../water/kit.js';
import { PEOPLE } from './kit.js';
import { PIN as W, LAST } from './fallwords.js';

const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
// A stick with four paper sails on it: `top` turns.
const pin = () => {
  const g = new THREE.Group(), top = new THREE.Group(), R = 0.085, M = [0xd9543a, 0xf0c040].map(c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, flatShading: true }));
  for (let i = 0; i < 4; i++) for (const k of [0, 1]) {       // each sail: a flat half, and the half that is folded in to the middle
    const s = new THREE.BufferGeometry(), P = k ? [0, 0, 0.022, R * 0.55, R * 0.55, 0.026, R, 0.012, 0.006] : [0, 0, 0, R, R * 0.96, 0, R * 0.62, R * 0.1, 0]; s.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.computeVertexNormals();
    const m = new THREE.Mesh(s, M[(i + k) % 2]); m.rotation.z = i * PI / 2; top.add(m);
  }
  top.add(solid([[new THREE.SphereGeometry(0.008, 10, 8), 0xf4f1e6, 0, 0, 0.026]])); top.position.set(0, 0.24, 0.008); g.add(top, solid([[C(0.0045, 0.0045, 0.24, 6), 0xe8d9b4, 0, 0.12, 0]])); return { g, top };
};

export function* pinwheel(T) {
  const { S, E, K, V, sound } = T, arm = K.hand(T.hands), P = S.add(T.platform(MAPS.fourwinds?.name ?? 'The Big Ring')), z0 = T.WIN.z, w = pin(), a = V(0, 0, 0); P.position.set(0, -0.35, -400); P.visible = false; T.open(); T.speed(19); E.yaw = PI - 0.5; E.pitch = -0.02; E.still = true; K.eyes(E, 0.7); S.add(w.g);
  // It goes as the train goes, once it is in the window, and a little by itself in anybody's hand.
  let air = 0, turn = 0; S.par((function* () { for (let was = 0; ;) { const dt = yield; turn = lerp(turn, air * T.speed(), Math.min(1, dt * 2.2)); w.top.rotation.z -= turn * dt; const n = Math.floor(w.top.rotation.z / -1.57); if (air && n !== was && turn > 0.4) sound.tone({ noise: true, freq: 2600, len: 0.025, vol: 0.012 }); was = n; } })());
  S.dark = 1; S.title(W.title); S.par((function* () { for (let q = 0; q < 7;) { q += yield; T.season('parched', 'september', ease(clamp(q / 7))); } })()); yield* S.fade(0, 1.4); S.par(T.toward(T.glass, 1.4)); yield* S.wait(2); S.title(''); yield* S.wait(0.6); yield* S.line(W.august[0]); yield* S.wait(1);
  const c = T.stood(CONDUCTOR, -0.62, 0, -1.0, 0.9); c.want.look = [E.at.x, E.at.y, E.at.z]; c.want.hands = [undefined, [0.14, 1.16, 0.4]]; let his = true; S.par((function* () { while (his) { yield; if (c.hand(1, a)) { w.g.position.copy(a).y -= 0.05; w.g.rotation.set(0, 0.7, 0.1); } } })());
  yield* T.toward(V(-0.5, 1.3, -0.8), 0.9); yield* S.line(W.found[0]); yield* K.choose(E, arm, [{ words: W.take, at: w.g.position.clone().add(V(0, 0.2, 0)) }], { near: 0.9 }); his = false; yield* K.get(arm, E, w.g, { up: 0.05, r: 0.01, secs: 0.6, reach: 0.4 }); c.want.hands = undefined; w.g.visible = false; yield* S.wait(0.2);
  // Into the window frame.
  const at = V(T.WIN.x - 0.1, 0.8, z0 - 0.02); yield* K.choose(E, arm, [{ words: W.stick, at: at.clone().add(V(0, 0.12, 0)) }], { near: 0.9 }); const from = E.p(0.2, -0.4, 0.4); w.g.visible = true; for (let t = 0; t < 0.8;) { t += yield; const k = ease(clamp(t / 0.8)); w.g.position.lerpVectors(from, at, k); w.g.scale.setScalar(lerp(1, 1.7, k)); w.g.rotation.set(0, Math.atan2(E.at.x - at.x, E.at.z - at.z) - 0.45, 0.06); arm.grip(w.g.position.clone().add(V(0, 0.06, 0)), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.01, 0.8); } sound.tock?.(0.3); arm.hide(); air = 1.1;
  yield* T.toward(at.clone().add(V(0, 0.36, 0)), 0.9); yield* S.wait(1.6); yield* S.line(W.works[0]); yield* S.line(W.works[1]); yield* S.wait(1.4);
  // And in: the slower it goes, the slower that does.
  let left = 92; P.visible = true; P.position.z = z0 - 0.6 - left; sound.tone({ type: 'sawtooth', freq: 1900, to: 1500, len: 2.6, vol: 0.012 }); S.par((function* () { for (;;) { const dt = yield; T.speed(left < 0.03 ? 0 : Math.max(0.12, Math.min(19, Math.sqrt(2 * 1.9 * Math.max(0, left))))); left = Math.max(0, left - T.speed() * dt); P.position.z = z0 - 0.6 - left; T.near(left > 34); if (!left) { T.speed(0); return; } } })());
  yield* S.until(() => T.speed() < 0.05, 20); sound.tone({ noise: true, freq: 700, len: 0.9, vol: 0.05 }); yield* S.wait(2.6); yield* S.line(W.stop); E.still = false; yield* T.bagOut(arm);
}

// ---- The last train: everybody going home in the rain. The line goes under water, and the train with it, four times: up into summer, into spring, into winter, and into the fall before (a puddle shows half a year
// back, and this one is as deep as they come). There are fewer of them each time. Then it stops, and somebody gets on. (Finn, 2026-12-27: "the train goes through a big puddle", and "all of a sudden you're
// alone on the train, or there's just one more person".) ----
const WATER = { uniforms: { y: { value: -1 }, t: { value: 0 }, c: { value: new THREE.Color(0x2f8f94) } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p; uniform float y, t; uniform vec3 c; void main(){ float s = y + .022 * sin(p.x * 7. + t * 5.) + .012 * sin(p.x * 17. - t * 7.3), d = s - p.y; if (d < 0.) discard; float ray = .5 + .5 * sin(p.x * 5. + p.y * 2.4 + t * .8) * sin(p.x * 2.3 - t * .5);
  vec3 q = c * (.62 + .5 * exp(-d * 1.5)) + ray * .08 * exp(-d * .9); q = mix(vec3(.86, .97, .96), q, smoothstep(0., .028, d)); vec2 b = vec2(p.x * 9. + t * 6., p.y * 9. - t * 3.); vec2 f = fract(b) - .5, i = floor(b); float r = fract(sin(dot(i, vec2(12.98, 78.2))) * 43758.5); q += (r > .86 ? 1. : 0.) * (1. - smoothstep(.05, .1 + .12 * r, length(f))) * .28; gl_FragColor = vec4(q, .93); }` };
export function* last(T) {
  const { S, E, K, V, sound, WIN, SEAT } = T, z0 = WIN.z, arm = K.hand(T.hands), w = pin(), P = S.add(T.platform(MAPS.bridges?.name ?? 'Old Chainstay')); P.visible = false; T.speed(16); E.yaw = PI - 0.35; E.pitch = -0.05; E.still = true; K.eyes(E, 0.7);
  w.g.scale.setScalar(1.7); w.g.position.set(WIN.x - 0.1, 0.8, z0 - 0.02); w.g.rotation.set(0, Math.atan2(E.at.x - w.g.position.x, E.at.z - w.g.position.z) - 0.45, 0.06); S.add(w.g); let way = 1, turn = 16; S.par((function* () { for (;;) { const dt = yield; turn = lerp(turn, way * T.speed(), Math.min(1, dt * 2)); w.top.rotation.z -= turn * dt; } })());
  // Everybody, wet, with what they caught.
  const bowl = (c, r) => { const g = solid([[C(r, r * 0.6, r * 0.55, 16), c]]), o = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 18).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fc4d2 })); o.position.y = r * 0.29; g.add(o); return g; };
  const sit = (n, x, c, more) => { const F = T.stood(PEOPLE[n], x, 0, -1.52, 0, { sit: 1, seat: SEAT + 0.02, feet: [0, 0.46], hands: [[-0.13, 0.72, 0.3], [0.13, 0.72, 0.3]], ...more }), o = S.add(bowl(c, 0.12)); o.position.set(x, 0.72, -1.2); F.gone = () => { F.g.visible = o.visible = false; }; F.back = () => { F.g.visible = o.visible = true; }; return F; };
  const dot = sit('Dot', T.SEATS[0], 0x9ab87a), walt = sit('Walt', T.SEATS[1], 0xe9d9b4), pim = sit('Pim', T.SEATS[2], 0xe3b23c), mo = T.stood(PEOPLE.Mo, -0.78, 0, -0.62, 1.2, { hands: [undefined, [0.2, 1.72, 0.1]] }); pim.g.scale.setScalar(0.86); mo.gone = () => { mo.g.visible = false; }; walt.want.look = [WIN.x, 1.3, z0]; dot.want.look = [WIN.x, 1.3, z0]; pim.want.look = [E.at.x, E.at.y, E.at.z];
  let wet = true; S.par((function* () { for (;;) { if (wet) sound.tone({ noise: true, freq: 1500, len: 1.1, vol: 0.035 }); yield* S.wait(0.95); } })());
  S.dark = 1; S.title(LAST.title); yield* S.fade(0, 1.4); yield* S.wait(2); S.title(''); yield* S.wait(0.8); for (const l of LAST.under) yield* S.line(l); yield* S.wait(0.4); yield* S.press(LAST.look);
  // Under. The water is a sheet against the glass, and its top edge is where you look.
  const mat = new THREE.ShaderMaterial(WATER), top = WIN.y + WIN.h / 2 + 0.14, low = WIN.y - WIN.h / 2 - 0.2, M = S.add(new THREE.Mesh(new THREE.PlaneGeometry(9, 6), mat)); M.position.set(WIN.x + 0.12, 0, z0); M.rotation.y = -PI / 2; mat.uniforms.y.value = low; S.par((function* () { for (let t = 0; ;) { t += yield; mat.uniforms.t.value = t; } })());
  const sea = T.out.root.children[0], sea0 = sea.position.y, see = V(0.5, 1.22, -1.05); S.par(T.toward(see, 1.4));
  const level = (a, b, secs, each) => (function* () { for (let q = 0; q < secs;) { q += yield; const k = ease(clamp(q / secs)); mat.uniforms.y.value = lerp(a, b, k); each?.(k); } })(), swish = (f, len, vol) => sound.tone({ noise: true, freq: f, to: f * 0.5, len, vol });
  yield* (function* () { for (let q = 0; q < 2.6;) { q += yield; const k = ease(clamp(q / 2.6)); sea.position.y = lerp(sea0, -0.35, k); sea.position.x = lerp(460, 451.6, k); T.speed(lerp(16, 9, k)); if (k > 0.55) T.near(false); } })(); swish(500, 1.4, 0.09); yield* S.wait(0.5);
  const snow = S.add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 260)); snow.visible = false; snow.frustumCulled = false; { const m = new THREE.Matrix4(), q = Array.from({ length: 260 }, (_, i) => [1.4 + 5 * ((i * 0.618) % 1), 3 * ((i * 0.377) % 1), -7 + 12 * ((i * 0.791) % 1)]); S.par((function* () { for (;;) { const dt = yield; if (!snow.visible) continue; q.forEach((p, i) => { p[1] -= 0.6 * dt; p[2] += T.speed() * 0.35 * dt; if (p[1] < 0) p[1] += 3; if (p[2] > 5) p[2] -= 12; snow.setMatrixAt(i, m.makeTranslation(...p)); }); snow.instanceMatrix.needsUpdate = true; } })()); }
  // The tops of trees, standing in it: they say which season it is.
  const crown = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), other = crown.clone(), bark = new THREE.MeshLambertMaterial({ color: 0x5a4434 }), ball = new THREE.IcosahedronGeometry(1, 1), trunk = new THREE.CylinderGeometry(0.1, 0.16, 2.4, 7), wood = S.add(new THREE.Group()), LONG = 84; wood.visible = false;
  for (let i = 0; i < 30; i++) { const o = new THREE.Group(), s = 0.8 + 0.7 * ((i * 0.618) % 1); for (const [r, x, y, z] of [[1.1, 0, 1.5, 0], [0.8, 0.2, 1.1, 0.9], [0.75, -0.1, 1.2, -0.85], [0.6, 0.1, 2.2, 0.2]]) { const m = new THREE.Mesh(ball, i % 3 ? crown : other); m.position.set(x, y, z); m.scale.setScalar(r); o.add(m); } o.add(new THREE.Mesh(trunk, bark)); o.scale.setScalar(s); o.rotation.y = i * 2.1; o.position.set(5 + 20 * ((i * 0.377) % 1) ** 1.4, -0.5, -LONG / 2 + i * LONG / 30); wood.add(o); }
  S.par((function* () { for (;;) { const dt = yield; if (wood.visible) for (const o of wood.children) { o.position.z += T.speed() * dt; if (o.position.z > LONG / 2) o.position.z -= LONG; } } })()); const LEAVES = { hay: [0x4f9a3a, 0x86b04a], april: [0xffb3cf, 0xffe0ea], winter: [0xf2f6fa, 0xdfe8f0], night: [0x2a2420, 0x38291c] };
  let was = 'night'; for (const [next, off] of [['hay', [mo]], ['april', [walt]], ['winter', [dot, pim]], ['night', []]]) {
    swish(420, 1.6, 0.1); yield* level(low, top, 1.5, k => T.season(was, 'deep', clamp(k * 1.3))); wet = false; way = -1; for (const F of off) F.gone(); wood.visible = true; crown.color.set(LEAVES[next][0]); other.color.set(LEAVES[next][1]); snow.visible = false; sound.tone({ type: 'sine', freq: 92, to: 74, len: 1.6, vol: 0.05 }); yield* S.wait(1); if (next === 'winter') snow.visible = true;
    swish(900, 1.2, 0.08); yield* level(top, low, 1.5, k => T.season('deep', next, clamp(k * 1.4 - 0.4))); if (next === 'night') wet = true; was = next; yield* S.wait(next === 'winter' ? 3 : 2.4);
  }
  // Nobody.
  E.still = true; yield* T.toward(V(-0.5, 0.75, -1.5), 1.6); yield* S.wait(0.8); yield* S.line(LAST.went[0]); yield* S.wait(1.2); S.par(T.toward(V(WIN.x, 1.3, z0 - 0.05), 1.2));
  // And a lamp, and somebody under it.
  const her = T.stood(SOMEBODY, 2.6, 0.02, z0, -PI / 2); let left = 74, on = true; P.visible = true; wood.visible = false; S.par((function* () { while (on) { const dt = yield; T.speed(left < 0.03 ? 0 : Math.max(0.12, Math.min(T.speed() || 9, Math.sqrt(2 * 1.6 * Math.max(0, left))))); left = left < 0.05 ? 0 : left - T.speed() * dt; P.position.set(0, -0.35, z0 - 0.6 - left); if (left) her.g.position.z = z0 - 0.55 - left; } })());
  sound.tone({ type: 'sawtooth', freq: 1900, to: 1500, len: 2.6, vol: 0.012 }); yield* S.until(() => left <= 0, 24); way = 1; yield* S.wait(1.4); her.want.look = [E.at.x, E.at.y, E.at.z]; yield* S.wait(0.8); yield* S.press(LAST.wave); her.wave(); yield* S.wait(1.6); her.want.hands = undefined;
  her.want.face = 0; for (let q = 0; q < 1.7;) { const dt = yield; q += dt; her.g.position.z -= 0.0 + 1.3 * dt; } her.g.visible = false; sound.tock?.(0.6); yield* S.wait(0.5);
  // In she comes.
  const c = T.stood(SOMEBODY, -0.8, 0, -1.9 + 0.95, 0.8, {}); S.par(T.toward(V(-0.4, 1.25, -1.2), 0.9)); sound.tock?.(0.4); yield* S.wait(1); c.want.look = [E.at.x, E.at.y, E.at.z]; yield* S.line(LAST.wren[0]); yield* S.line(LAST.wren[1]); yield* S.fade(1, 0.35); c.g.position.set(T.SEATS[1], 0, -1.52); Object.assign(c.want, { x: T.SEATS[1], z: -1.52, face: 0, sit: 1, seat: SEAT + 0.02, feet: [0, 0.46] }); E.yaw = PI - 0.05; E.pitch = -0.1; on = false; yield* S.wait(0.3); yield* S.fade(0, 0.4);
  yield* S.wait(0.6); yield* S.line(LAST.wren[2]); yield* S.line(LAST.was[0]); sound.whistle?.(); S.par((function* () { for (let q = 0; q < 6;) { q += yield; T.speed(14 * ease(clamp(q / 6))); } })()); { let gone = 0; S.par((function* () { for (;;) { const dt = yield; gone += T.speed() * dt; P.position.z = z0 - 0.6 + gone; if (gone > 40) T.near(true); if (gone > 140) { P.visible = false; return; } } })()); }
  sea.position.y = -1.4; yield* S.wait(2.4); c.want.look = [w.g.position.x, 1.2, w.g.position.z]; yield* S.wait(1); yield* S.line(LAST.pin[0]); yield* S.wait(1.2); c.want.look = [E.at.x, E.at.y, E.at.z]; for (const l of LAST.where) yield* S.line(l); yield* T.toward(T.glass, 1.4); yield* S.wait(2.6); yield* S.fade(1, 1.4);
}
