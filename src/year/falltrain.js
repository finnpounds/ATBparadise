// The trains of the fall in Story mode (docs/story-islands.md): to The Big Ring in September, with every window open and a paper pinwheel in one of them, which goes round for as long as the train does (sept).
// The carriage, the window and the hands are train.js's: T is what it hands over, as to heat.js. Words: fallwords.js.
import * as THREE from 'three';
import { solid, C } from '../second/solid.js';
import { MAPS } from '../maps.js';
import { CONDUCTOR } from './heat.js';
import { PIN as W } from './fallwords.js';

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
