// The night a summer ends (docs/story-arc.md, "Wren's loop"): the last pothole on Wren's list, in August, with February in it. Played as Wren three times: at last May's fair (best.js), the first time she looks in
// to fill it and rides in, and the second she only rides in; and before the first evening home (homeward.js), the third, when she goes round it and has the first fall she has had in two years.
// Every time there is one more of her about, as at the fair. Nothing can be failed. The words are AUGUST in words.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { solid, C } from '../second/solid.js';
import { MIRROR } from '../looks.js';
import { water, SOMEBODY, BIKE, LEAF } from '../water/kit.js';
import { gravel, shovel } from '../water/things.js';
import { AUGUST as W } from './words.js';

const PI = Math.PI, AUG = 5.7, SEPT = 7.3, HERS = { sleeve: 0xe3b52e, skin: 0xc99468 };
// p: the hole (places.js puddle); yaw: which way you look at it; way: the road into it, for whoever of her goes first; lamp: a street lamp put by it, where there is none.
export function august(D, { p, yaw = PI, way, lamp = false, town = () => {} }) {
  const { S, V, clamp, lerp, height, sound, state } = D, K = handy(D), Y = height(p.x, p.z), at = V(p.x, Y, p.z), q0 = set(D, K, { x: p.x - Math.sin(yaw) * 2.9, z: p.z - Math.cos(yaw) * 2.9 }, { exact: true, yaw });
  const WAY_LAST = way[way.length - 1];
  // It is snowing in there: flakes that only the water sees.
  const snow = () => { const N = 420, g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 1.8) }), N)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(0, 0, 0), f = Array.from({ length: N }, () => [(D.rand() - 0.5) * 5, D.rand() * 4, (D.rand() - 0.5) * 5, 0.01 + 0.018 * D.rand(), D.rand() * 6]); g.layers.set(MIRROR); g.frustumCulled = false; let t = 0;
    S.par((function* () { for (;;) { const dt = yield; t += dt; f.forEach((o, i) => { o[1] -= 0.5 * dt; if (o[1] < 0.05) o[1] += 4; m.compose(at.clone().add(V(o[0] + 0.15 * Math.sin(t + o[4]), o[1], o[2] + 0.15 * Math.cos(t * 0.8 + o[4]))), q, s.setScalar(o[3])); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } })()); };
  const night = () => {
    town(); state.weather.wet = 0; const Q = water(D, { month: AUG, sides: { here: { name: '', look: 0, sky: 'clear', wind: 1, hour: 21.2, sunset: null, wet: 0, air: [0.62, 0.7, 0.84, 0.97], leaf: LEAF.snow }, there: { look: 2 } } }); Q.set({ as: SOMEBODY, tools: false, hour: 21.2, month: AUG }); D.show('none'); D.host.trailFx.dry = true; S.later(() => { D.host.trailFx.dry = false; });
    Q.dark(Q.hole(p)); Q.mirrored(p); snow(); S.add(new THREE.HemisphereLight(0x9fb2e8, 0x54503c, 0.85));
    if (lamp) { const l = q0.v(2.1, 0, 5.2), head = l.clone().add(V(0, 3.1, 0)), o = S.add(solid([[C(0.05, 0.07, 3.1, 8), 0x2c3a36, 0, 1.55, 0], [C(0.16, 0.05, 0.2, 8), 0x2c3a36, 0, 3.28, 0]])), g = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 9), new THREE.MeshBasicMaterial({ color: 0xffdf9a }))); o.position.copy(l); g.position.copy(head); }
    { const g = q0.v(1.3, 3, 4.2), f = S.add(new THREE.PointLight(0xffc27a, 7, 16, 1.2)); f.position.copy(g); }
    // (her shovel, where hole.js finds it in the water)
    return Q;
  };
  const tools = () => { const h = q0.v(1.75, 0, 3.1), g = S.add(gravel(0.75, 0.42)), s = S.add(shovel()); g.position.copy(h); s.position.copy(h).y += 0.28; s.rotation.set(0.14, 0.5, 0.12); return s; };
  // One of her, into it, and gone.
  function* goes(Q, v = 7.5) {
    const C1 = D.cyclist(SOMEBODY, BIKE), pts = [...way, [p.x, p.z], [p.x + (p.x - WAY_LAST[0]) * 0.5, p.z + (p.z - WAY_LAST[1]) * 0.5]]; C1.go(pts, { v }); C1.v = v; yield* S.until(() => Math.hypot(C1.x - p.x, C1.z - p.z) < 0.7 || C1.stopped, 9);
    Q.sheet(at.clone(), { x: Math.sin(C1.heading), z: Math.cos(C1.heading) }, 220, 5); sound.dip(0, 1, 1); sound.footstep('water'); Q.drip(p.x, p.z, 1); C1.g.visible = false; S.drop(C1.g);
  }
  const eyes = () => { const E = D.eyes({ ...q0.at(0, 0), face: yaw, h: 1.6, pitch: -0.34, turn: [1.2, 0.7], fov: 56 }); K.lean(q0.v(2.3, 0, -0.4), yaw + 0.4, 0.05); K.eyes(E, 0.6); return E; };
  // In: what is in front of you comes up, and it is all over you.
  function* rides(Q, E) { E.still = true; sound.whoosh?.(); S.par(Q.move(E, { ...q0.at(0, 2.5), y: Y + 0.35 }, V(p.x, Y - 0.6, p.z), 0.55, 62)); yield* S.wait(0.45); Q.wash(1, 0.9); yield* S.fade(1, 0.35); yield* S.wait(0.5); }

  // ---- She has come to fill it. ----
  function* first() {
    const Q = night(), sh = tools(), E = eyes(), arm = K.hand(HERS), arm2 = K.hand({ ...HERS, s: 1 }); sh.rotation.set(0, 0, 0); let held = true, down = 0;
    const d = V(0, 0, 0), a = V(0, 0, 0), c = V(0, 0, 0), up = V(0, 1, 0), lie = sh.position.clone(), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.14, 0.5, 0.12)), hq = new THREE.Quaternion(); S.par((function* () { while (held || down < 1) { yield; a.copy(E.p(0.1, -0.44, 1.05)); c.copy(E.p(0.36, -0.16, 0.5)); d.subVectors(c, a).normalize(); hq.setFromUnitVectors(up, d); sh.position.copy(a).lerp(lie, down); sh.quaternion.copy(hq).slerp(flat, down); sh.updateMatrixWorld(); if (down < 0.5) { arm.grip(sh.localToWorld(V(0, 1.2, 0)), E.p(0.5, -0.6, -0.05), d, 0.02, 0.7); arm2.grip(sh.localToWorld(V(0, 0.75, 0)), E.p(-0.35, -0.62, 0.12), d, 0.018, 0.7); } else { arm.hide(); arm2.hide(); } } })());
    S.title(W.title[0]); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1.6); S.title(''); yield* S.line(W.last[0]); yield* S.line(W.last[1]); yield* S.wait(0.5); yield* S.line(W.last[2]); yield* S.line(W.last[3]); yield* S.wait(0.3); yield* S.press(W.look); E.still = true; yield* Q.move(E, { ...q0.at(0, 1.1), y: Y + 1.05 }, at, 1.3, 44); yield* S.wait(1.3); yield* S.line(W.snow[0]); yield* S.wait(0.7); yield* S.line(W.snow[1]); yield* S.wait(0.4); yield* Q.move(E, { ...q0.at(0, 0), y: Y + 1.6 }, at, 0.9, 56); E.still = false;
    yield* S.press(W.down); held = false; for (let t = 0; t < 0.5;) { t += yield; down = clamp(t / 0.5); } down = 1; sound.clank(); sound.footstep('gravel'); yield* S.wait(0.8); yield* S.press(W.in_); yield* rides(Q, E);
  }
  // ---- The next one. She has been in once, and there she goes. ----
  function* second() {
    const Q = night(); tools(); const E = eyes(), e = q0.at(-3.6, 0.2); Object.assign(E.at, { x: e.x, z: e.z }); E.yaw = D.toward(e.x, e.z, p.x, p.z); E.pitch = -0.1; S.title(W.title[1]); S.dark = 1; S.par(S.fade(0, 0.8)); yield* S.wait(1); S.par((function* () { yield* S.wait(1.4); S.title(''); })()); yield* goes(Q); yield* S.wait(1.2); yield* S.line(W.there); yield* S.wait(0.3);
    yield* Q.move(E, { ...q0.at(0, 0), y: Y + 1.6 }, at, 1.4, 56); yield* S.press(W.again); yield* rides(Q, E);
  }
  // ---- And the last. Two of her go in. Then it is only a puddle, and there is a road round it. ----
  function* third() {
    const Q = night(); tools(); const E = eyes(), e = q0.at(-3.6, 0.2); Object.assign(E.at, { x: e.x, z: e.z }); E.yaw = D.toward(e.x, e.z, p.x, p.z); E.pitch = -0.1; S.title(W.title[2]); S.dark = 1; S.par(S.fade(0, 1)); yield* S.wait(1.2); S.par(goes(Q)); yield* S.wait(2); S.title(''); yield* goes(Q); yield* S.wait(1.4); yield* S.line(W.both); yield* S.wait(0.4);
    yield* Q.move(E, { ...q0.at(0, 0), y: Y + 1.6 }, at, 1.6, 56); yield* S.wait(1.4); yield* S.line(W.know); yield* S.wait(0.3); yield* S.press(W.round); E.still = true;
    const step = () => sound.footstep('gravel'), far = q0.v(-0.8, 1.5, 16); step(); yield* Q.move(E, { ...q0.at(-1.9, 2.6), y: Y + 1.58 }, far, 1.7, 56); step(); yield* Q.move(E, { ...q0.at(-1.2, 5.4), y: height(q0.at(-1.2, 5.4).x, q0.at(-1.2, 5.4).z) + 1.6 }, far, 1.7, 56); step(); yield* S.fade(1, 1.2);
    // And there is something after August.
    const { x, z } = q0.at(-1.2, 5.4), y = height(x, z); D.host.month(SEPT); D.clock(16.4); D.sky('fair', { wind: 5, cut: true }); D.sunset('gold'); D.host.freshSky?.();
    const HUES = [0xd9692b, 0xe3b23c, 0xb8442f, 0xc98a2b], leaf = new THREE.CircleGeometry(0.045, 5), N = 90, g = S.add(new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), N)), m = new THREE.Matrix4(), r = new THREE.Quaternion(), eu = new THREE.Euler(), one = V(1, 1, 1), fx = q0.v(0, 0, 9); g.frustumCulled = false;
    const L = Array.from({ length: N }, (_, i) => { g.setColorAt(i, new THREE.Color(HUES[i % 4])); return [(D.rand() - 0.5) * 12, D.rand() * 7, (D.rand() - 0.5) * 12, 0.5 + 0.5 * D.rand(), D.rand() * 6]; }); let t0 = 0; S.par((function* () { for (;;) { const dt = yield; t0 += dt; L.forEach((o, i) => { o[1] -= o[3] * dt; if (o[1] < 0) o[1] += 7; m.compose(V(fx.x + o[0] + 0.5 * Math.sin(t0 * 1.3 + o[4]), y + o[1], fx.z + o[2] + 0.4 * Math.cos(t0 + o[4])), r.setFromEuler(eu.set(t0 * 2 + o[4], o[4], t0 * 1.4)), one); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } })());
    // One of them comes down where you can catch it.
    const big = S.add(new THREE.Mesh(new THREE.CircleGeometry(0.035, 6).scale(0.8, 1.15, 1), new THREE.MeshLambertMaterial({ color: 0xd9512b, side: THREE.DoubleSide }))), arm = K.hand(HERS); big.visible = false; E.still = true; yield* Q.move(E, { x, z, y: y + 1.6 }, far.clone().add(V(0, 2.2, 0)), 0.1, 56); S.title(W.title[3]); S.par(S.fade(0, 1.4)); yield* S.wait(2.6); S.title(''); big.visible = true; let k = 0, got = 0;
    S.par((function* () { for (;;) { const dt = yield; if (!got) k = Math.min(1, k + dt / 3.4); big.position.copy(E.p(0.06 + 0.14 * Math.sin(k * 9) * (1 - k), lerp(0.42, -0.1, k), 0.46)); big.quaternion.copy(D.camera.quaternion); big.rotateZ(Math.sin(k * 11) * (1 - k) + 0.3); big.rotateY(0.9 * Math.sin(k * 14) * (1 - k)); if (got) arm.grip(big.position.clone().addScaledVector(E.u, -0.03), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.005, 0.7); } })());
    yield* S.until(() => k > 0.75, 5); yield* S.press(W.catch_); got = 1; sound.pickup?.(); yield* S.wait(0.8); yield* S.line(W.red[0]); yield* S.wait(0.5); yield* S.line(W.red[1]); yield* S.wait(1.4); yield* S.fade(1, 1.4);
  }
  return { first, second, third };
}
