// The phone on a post by Wrenchberg's station, and Hal at the other end (docs/story-mode.md): who you talk it through with before each train. Used by wren.js and slope.js; what is said is theirs.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';

const PI = Math.PI, BRASS = 0xc9983e;
const stood = q => q.put(solid([[B(0.12, 1.3, 0.12), 0x5b3a28, 0, 0.65, 0.08], [B(0.42, 0.56, 0.16), 0x7a5232, 0, 1.44, 0.08], [B(0.5, 0.05, 0.3), 0x4e301c, 0, 1.75, 0.02], [B(0.3, 0.42, 0.03), 0x23272c, 0.03, 1.43, -0.015], [C(0.07, 0.07, 0.02, 20).rotateX(PI / 2), 0xe6dcc0, 0.05, 1.4, -0.035], [C(0.035, 0.035, 0.03, 16).rotateX(PI / 2), BRASS, 0.05, 1.4, -0.04], ...[-0.05, 0.15].map(x => [new THREE.SphereGeometry(0.024, 12, 8), BRASS, x, 1.6, -0.03]), [B(0.05, 0.02, 0.06), BRASS, -0.17, 1.47, -0.03]]), 0, 0, 0.75);
const handset = () => solid([[C(0.013, 0.015, 0.17, 10), 0x1f2226, 0, 0, 0], [C(0.034, 0.024, 0.04, 14).rotateX(PI / 2), 0x1f2226, 0, 0.085, -0.018], [C(0.034, 0.024, 0.04, 14).rotateX(PI / 2), 0x1f2226, 0, -0.085, -0.018]]);
// Stood there on its post while the island is yours too (kit.js `yours`): you were sent to ring from a spot with nothing on it.
export const phoneThere = D => { const s = D.P?.phone; if (!s) return; const q = set(D, null, s, { exact: true, yaw: s.face }); stood(q); q.put(D.S.add(handset()), -0.17, 1.42, 0.7); };
// From outside, then in your own eyes with the thing at your ear, rung through. ring: what picking it up is called. ear(lines): what is said; up(): hung up.
export function* phoneBox(D, K, { murmur, folk }, { ring, skin }) {
  const { S, P, sound } = D, s = P.phone, q = set(D, K, s, { exact: true, yaw: s.face }), cradle = q.v(0, 1.42, 0.62); stood(q);
  const phone = S.add(handset()); q.put(phone, -0.17, 1.42, 0.7); K.lean(q.v(1.7, 0, -0.5), q.yaw + 0.4, 0.05);
  const warm = S.add(new THREE.PointLight(0xffc27a, 5, 7, 1.2)); warm.position.copy(q.v(-0.7, 2.3, -0.3));
  const you = folk('You', q.x, q.z, q.yaw); you.see(cradle); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); const mid = q.v(0.2, 1.2, 0.3); yield* q.shot(q.cam(3.4, 1.7, -4.2, mid), mid, 42, 3); yield* S.fade(1, 0.35); you.g.visible = false; S.wide(false);
  const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.1, turn: [1.1, 0.5], fov: 50 }), arm = K.hand(skin); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* K.choose(E, arm, [{ at: phone.position.clone(), words: ring }], { near: 0.9, follow: 0.6 }); yield* K.get(arm, E, phone, { up: 0, r: 0.016, secs: 0.4, reach: 0.3, gone: false });
  // At your right ear, the edge of it in the picture; it rings twice at Hal's end.
  let on = true; S.par((function* () { while (on) { phone.position.copy(E.p(0.2, -0.1, 0.34)); phone.quaternion.copy(D.camera.quaternion); phone.rotateY(-0.9); phone.rotateZ(-0.35); arm.grip(phone.position, E.p(0.42, -0.6, 0.02), E.u.clone(), 0.017, 0.7); yield; } })()); for (let i = 0; i < 2; i++) { for (const f of [425, 450]) sound.tone({ type: 'sine', freq: f, len: 0.8, vol: 0.025 }); yield* S.wait(1.3); } sound.tock(0.3);
  return { E, arm, *ear(lines) { for (const w of lines) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); } }, up() { on = false; arm.hide(); phone.visible = false; } };
}
