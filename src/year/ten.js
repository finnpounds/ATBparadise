// Story mode on Old Chainstay in January (docs/story-islands.md, "Two early visits"): the train is early, so it stops ten minutes by the lake, which is full to the brim and frozen, with Casper fishing through a hole in it. In July (low.js) it is gone.
// The same two lines open both. The words are in earlywords.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { SLACK } from '../slackline.js';
import { people, note, COAT } from './kit.js';
import { LOCALS } from './locals.js';
import { theFish } from './lakebed.js';
import { TEN as W } from './earlywords.js';

const PI = Math.PI, JAN = 10.4, HOLE = [-46, 62], WAY = [[-38, -9], [-45, 3], [-53, 16], [-58, 32], [-56, 48], [-50.5, 57.5]];
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, V, clamp, lerp, ease, height, sound, input, b, state } = D, K = handy(D), { talk, folk, face, murmur } = people(D, K, LOCALS), SKIN = { sleeve: 0x2f56a8 };
  const on = (u, v, up = 0) => { const [x, z] = SLACK.at(u, v); return V(x, height(x, z) + up, z); };
  const held = hour => { D.dress(state.build, { who: COAT, mark: null }); D.host.month(JAN); D.clock(hour); D.sky('fair', { wind: 3 }); state.weather.wet = 0; D.show('none'); S.add(new THREE.HemisphereLight(0xdfeaff, 0x9aa6b4, 0.35)); };
  // Casper on his chair, back to the town, a rod out over the hole; and clear ice round it, where he has swept.
  const casper = () => {
    const h = on(...HOLE), c = on(HOLE[0] + 0.1, HOLE[1] + 1.35), F = folk('Casper', c.x, c.z, 0, { sit: 1, seat: 0.44, feet: [0, 0.42], hands: [[0.02, 0.72, 0.4], [0.16, 0.9, 0.52]] }); F.high = 0.74; F.see(h);
    const chair = S.add(solid([[B(0.5, 0.05, 0.42), 0x2f7f86, 0, 0.4, 0], [B(0.5, 0.5, 0.04), 0x2f7f86, 0, 0.68, -0.22], ...[-1, 1].map(k => [B(0.03, 0.4, 0.4), 0xc9cdd0, k * 0.24, 0.2, 0]), [B(0.36, 0.3, 0.26), 0xb8402f, 0.66, 0.15, 0.1], [C(0.05, 0.05, 0.16, 12), 0x3a6a9a, 0.66, 0.38, 0.1]])); chair.position.copy(c); chair.rotation.y = 0;
    const pole = S.add(solid([[C(0.004, 0.012, 1.5, 8).rotateX(PI / 2), 0x6a4b32, 0, 0, 0.6]])), v = V(0, 0, 0); S.par((function* () { for (;;) { F.hand(1, v); pole.position.copy(v); pole.rotation.set(-0.12, 0, 0, 'YXZ'); yield; } })());
    const swept = new THREE.Mesh(new THREE.CircleGeometry(4.6, 44).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x1f4a5c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); swept.position.copy(h).y += 0.03; S.add(swept);
    const rim = S.add(solid([[new THREE.TorusGeometry(4.6, 0.16, 6, 48).rotateX(PI / 2).scale(1, 0.7, 1), 0xf0f5fa, 0, 0.03, 0], [new THREE.TorusGeometry(0.42, 0.07, 6, 24).rotateX(PI / 2), 0xe4edf5, 0, 0.06, 0]])); rim.position.copy(h);
    const glaze = new THREE.Mesh(new THREE.CircleGeometry(4.55, 44).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x8fc4d4, transparent: true, opacity: 0.22, depthWrite: false })); glaze.position.copy(h).y += 0.1; S.add(glaze);
    const L = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1 + (i * 1.7) % 3; L.push([B(0.018, 0.002, 1.1 + (i % 3) * 0.7), 0xd8ecf2, Math.sin(a) * r, 0.105, Math.cos(a) * r, 0, a * 1.7, 0]); } S.add(solid(L)).position.copy(h);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.37, 26).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b2630 })); water.position.copy(h).y += 0.108; S.add(water); return { F, h };
  };

  // ---- The lake. ----
  function* lake() {
    held(9.9); casper(); const st = on(-30, -7), you = folk('You', on(-37, -7).x, on(-37, -7).z, PI); S.wide(true); S.dark = 1; b.x = st.x; b.z = st.z; S.par(S.fade(0, 1.2)); { const eye = on(-62, -14, 9), a = on(-8, 34, 1), c = on(-40, 50, 0); S.par(S.shot([eye, a, 56], [eye.clone().add(V(4, 2.5, -4)), c.lerp(a, 0.45), 54], 10)); }
    yield* S.wait(1.8); for (const l of W.early) { if (l.startsWith('Cond')) murmur('Hal', l.slice(11)); yield* S.line(l); } yield* S.wait(1.6); yield* S.fade(1, 0.35); S.wide(false); you.leave();
    S.par(S.fade(0, 0.5)); yield* D.rideTo({ way: D.spread(WAY.map(([u, v]) => SLACK.at(u, v))), name: W.out, within: 11, clear: false }); yield* S.fade(1, 0.4);
  }

  // ---- Any minute. ----
  function* hole() {
    held(10); const { F, h } = casper(), cast = { Casper: F }, p = on(HOLE[0] - 1.9, HOLE[1] - 0.5), E = D.eyes({ x: p.x, z: p.z, face: D.toward(p.x, p.z, F.want.x, F.want.z), h: 1.6, pitch: -0.15, turn: [2.4, 0.9], fov: 54 }), at0 = E.at.clone(), k0 = on(HOLE[0] - 3.4, HOLE[1] - 2.4); K.lean(k0, 1, 0.05); K.eyes(E, 0.6); yield* K.turn(E, face(F), 0.01, 50); S.dark = 1; yield* S.fade(0, 0.5); yield* S.wait(0.4);
    yield* talk(E, cast, W.luck); yield* K.turn(E, on(-6, 28, 1), 0.9, 46); yield* S.wait(0.9); yield* talk(E, cast, W.deep); yield* K.turn(E, h, 0.7, 50); yield* S.press(W.look); E.still = true; { const to = V(lerp(p.x, h.x, 0.62), h.y + 1.0, lerp(p.z, h.z, 0.62)); S.par(K.turn(E, h, 0.9, 46)); for (let t = 0; t < 1;) { t += yield; E.at.lerpVectors(at0, to, ease(clamp(t))); } }
    // He goes by, under the ice, under your boots. Casper has his eye on the line.
    const fish = theFish(); S.add(fish.root); fish.root.scale.set(2.1, 0.12, 2.1); const from = on(HOLE[0] + 4.3, HOLE[1] - 2.6), to = on(HOLE[0] - 4.4, HOLE[1] + 1.2), go = Math.atan2(to.x - from.x, to.z - from.z); let k = 0; fish.root.rotation.order = 'YXZ'; const put = (t = 0) => { fish.root.position.lerpVectors(from, to, k); fish.root.position.y = h.y + 0.055; fish.wag(t); fish.root.rotation.z = 0; fish.root.rotation.y = go + 0.12 * Math.sin(t * 2.4); }; fish.root.visible = false;
    yield* S.wait(0.8); fish.root.visible = true; S.par((function* () { for (let t = 0; k < 1;) { const dt = yield; t += dt; k = Math.min(1, k + dt / 5.2); put(t); fish.root.visible = k > 0.03 && k < 0.97; } fish.root.visible = false; })()); put(); sound.dip?.(0, 1, 0); { let t = 0; const y = V(0, 0, 0); while (t < 1.7) { t += yield; y.copy(fish.root.position); E.yaw += D.wrap(Math.atan2(y.x - E.at.x, y.z - E.at.z) - E.yaw) * 0.05; E.fov = lerp(E.fov, 56, 0.05); } }
    yield* S.line(W.fish[0]); F.see(h); murmur('Casper', W.fish[1]); yield* S.line(W.fish[1]); yield* S.until(() => k >= 1, 4); for (let t = 0, a = E.at.clone(); t < 0.7;) { t += yield; E.at.lerpVectors(a, at0, ease(clamp(t / 0.7))); } E.still = false; yield* S.line(W.who[0]); yield* talk(E, cast, W.who[1]); yield* S.wait(0.5);
    sound.horn?.(0.5); yield* S.wait(0.7); yield* talk(E, cast, W.horn); yield* S.fade(1, 0.4);
    // And how much lake there is.
    S.wide(true); E.shut = true; const a = on(HOLE[0] - 9, HOLE[1] + 10, 2.4), c = on(HOLE[0] - 26, HOLE[1] + 30, 19), see = on(-20, 34, 1), off = D.spread([[-48.5, 59], [-55, 48], [-56, 30]].map(([u, v]) => SLACK.at(u, v))), C1 = D.cyclist(COAT, state.build); D.show('none'); C1.go(off, { v: 4.5 }); S.par(S.fade(0, 0.6)); S.par(S.shot([a, h.clone().add(V(0, 0.8, 0)), 48], [c, see, 56], 7)); void input; yield* S.wait(6); note('fulllake'); yield* S.fade(1, 1);
  }
  return [{ id: 'lake', run: lake }, { id: 'hole', run: hole }];
}
