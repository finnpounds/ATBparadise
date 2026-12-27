// Chapter seven's players and what each of them does all day: one throws, one catches, one fishes, one counts birds, and one times everything. In the evening
// two of them have a long and lovely picnic, and you may sit down with them. Then home, and a plain gray afternoon on the street.
import * as THREE from 'three';
import { statue, wake, stop, put, pin, says, BONE } from './statues.js';
import { mine, rings, smooth, JULY, JANUARY } from './ch7kit.js';
import { PLAYERS, MADE, TOWN } from './cast.js';
import { solid, broom, B, C } from './props.js';
import { discMesh, basketMesh } from './dayplay.js';
import { rodMesh, fishMesh } from '../tackleMesh.js';
import { layPicnic, eater } from '../picnic.js';
import { theirLight } from './theirlight.js';
import { jobs } from './ch7jobs.js';
import { note, noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export const picnicSpot = D => { const p = D.P.pond, q = D.off(p, -30, -8); return { x: q.x, z: q.z, face: p.face + 0.5 }; };

export function days(D, { A, G }) {
  const { S, P, off, lerp, sound, clock, ground, height } = D, X = PLAYERS, beside = f => S.par((function* () { for (;;) f(yield); })());
  const tick = (vol = 0.05, freq = 900) => sound.tone({ type: 'triangle', freq, len: 0.04, vol, noise: 0.4 }), cloth = (vol = 0.035) => { for (let i = 0; i < 2; i++) sound.tone({ type: 'triangle', freq: 170 - 30 * i, at: i * 0.12, len: 0.1, vol, noise: 1 }); };
  // How loud something over there is from here.
  const far = p => { const q = D.me(); return Math.max(0, 1 - Math.hypot(q.x - p.x, q.z - p.z) / 90) ** 2; };
  const facing = (F, p) => { F.want.face = D.toward(F.want.x, F.want.z, p.x, p.z); };

  // ---- What each of them does. They do it whether you are there or not; seen(): you have been to see. ----
  function* hedge(seen) {
    const p = A.course, F = D.folk(X.hedge, p.x, p.z, p.face, { rest: 0 }); F.tag('hedge');
    const pin1 = off(p, 46, -3), chains = S.add(basketMesh()); chains.position.copy(pin1); const disc = S.add(discMesh(0xe8742c)), o = V(0, 0, 0), words = ['oops', 'is that good', 'that cheese is still good btw', 'oh', 'where did it go', 'i wasnt looking'];
    for (let n = 0; ; n++) {
      facing(F, pin1); F.see(chains.position.clone().setY(pin1.y + 1.2)); F.want.hands = [[0.2, 1.12, 0.3], [0.26, 1.05, 0.26]]; disc.visible = true; disc.rotation.set(0, 0, 0);
      const held = function* (secs) { for (let t = 0; t < secs;) { t += yield; disc.position.copy(F.hand(0, o)); } };
      yield* held(1.1); F.want.hands = [[0.42, 1.18, -0.08], [0.2, 1.0, 0.1]]; F.want.face += 0.55; yield* held(0.75);
      F.want.face -= 0.95; F.want.hands = [[-0.5, 1.32, 0.42], null]; yield* held(0.13); const a = disc.position.clone(), b = chains.position.clone().add(V(0.02, 1.02, 0)), bend = n % 2 ? 8 : -9, s = Math.sin(p.face + Math.PI / 2), c = Math.cos(p.face + Math.PI / 2); let told = false; sound.tone({ type: 'sine', freq: 300, to: 190, len: 0.25, vol: 0.03 * far(p), noise: 1 });
      // It goes out round the trees, stands up, and comes back. She has stopped watching by then.
      for (let t = 0; t < 3.1;) {
        t += yield; const k = Math.min(1, t / 3.1), side = bend * 4 * k * (1 - k) * (0.6 + 0.8 * k) + (n % 2 ? -1.6 : 1.6) * Math.sin(k * Math.PI * 2); disc.position.set(lerp(a.x, b.x, k) + s * side, lerp(a.y, b.y, k) + 5.2 * 4 * k * (1 - k) * (0.7 + 0.3 * k), lerp(a.z, b.z, k) + c * side); disc.rotation.set(0, t * 24, 0); disc.rotateZ(-0.35 * Math.cos(k * Math.PI) * Math.sign(bend) * (1 - k * 0.4));
        if (t > 0.5) F.want.hands = null; if (t > 1.5 && !told) { told = true; const y = D.me(); if (Math.hypot(y.x - p.x, y.z - p.z) < 16) { facing(F, y); F.see(V(y.x, y.y + 1.5, y.z)); says(F, words[n % words.length], 2.6); if (n) seen(); } }
      }
      for (let i = 0; i < 6; i++) sound.tone({ type: 'triangle', freq: 1900 + 370 * (i * 5 % 7), at: i * 0.045, len: 0.16, vol: 0.05 * far(pin1) + 0.012 * far(p) });
      for (let t = 0; t < 0.35;) { t += yield; disc.position.y = lerp(b.y, pin1.y + 0.72, smooth(t / 0.35)); } yield* S.wait(2.4 + n % 2);
    }
  }
  function* kenlord(seen) {
    const p = P.kendama ?? A.bench, q = off(p, 1.5), F = D.folk(X.kenlord9000, q.x, q.z, p.face, { rest: 0 }); F.tag('kenlord9000'); F.want.hands = [[-0.1, 1.08, 0.34], null];
    const ken = pin(F, BONE.handR, solid([[C(0.011, 0.014, 0.17, 8), 0xd9b27c, 0, 0.02, 0], [C(0.004, 0.011, 0.04, 6), 0xd9b27c, 0, 0.12, 0], [C(0.017, 0.017, 0.075, 8), 0xd9b27c, 0, 0.055, 0, 0, 0, Math.PI / 2], [C(0.034, 0.016, 0.02, 12), 0xd9b27c, 0.045, 0.055, 0, 0, 0, -Math.PI / 2], [C(0.03, 0.016, 0.02, 12), 0xd9b27c, -0.042, 0.055, 0, 0, 0, Math.PI / 2], [C(0.026, 0.014, 0.02, 12), 0xd9b27c, 0, -0.07, 0, Math.PI, 0, 0]]), [0, -0.03, 0.06], [-1.1, 0, 0]); void ken;
    const ball = S.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.036, 2), new THREE.MeshLambertMaterial({ color: 0x2f7fb5 }))), h = V(0, 0, 0), line = S.add(new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(30), 3)), new THREE.LineBasicMaterial({ color: 0xf7f1e3 }))); ball.castShadow = true; line.frustumCulled = false;
    let n = 1044, t = 0, up = 0.5, last = 0; const words = ['1046', 'its all knees', '1049', 'ur turn', 'jk', '1052', 'u should practice', 'im not even looking'];
    for (let i = 0, near = 0; ;) {
      const dt = yield; t += dt; const air = 2 * Math.sqrt(2 * up / 9.81), rest = 0.42, all = air + rest, k = t < air ? t / air : 1; F.hand(0, h); h.y += 0.09; h.addScaledVector(V(Math.sin(F.want.face), 0, Math.cos(F.want.face)), 0.03);
      F.want.squat = t > air + 0.18 || t > air - 0.14 && t < air + 0.1 ? 0.2 : 0.04; F.want.hands = [[-0.1, 1.06 + (t < 0.12 ? 0.07 : t > air + 0.2 ? -0.05 : 0), 0.34], null];
      ball.position.set(h.x, h.y + up * 4 * k * (1 - k), h.z); F.see(near > 2 && n % 3 === 0 ? V(D.me().x, D.me().y + 1.5, D.me().z) : ball.position.clone());
      const L = line.geometry.attributes.position; for (let j = 0; j < 10; j++) { const u = j / 9; L.setXYZ(j, h.x + 0.05 * Math.sin(Math.PI * u), lerp(h.y - 0.05, ball.position.y - 0.03, u) - 0.14 * Math.sin(Math.PI * u) * (1 - 2 * k * (1 - k)), h.z); } L.needsUpdate = true;
      if (t >= air && !last) { last = 1; n++; tick(0.12 * far(p), 1050); } if (t >= all) { t = 0; last = 0; up = [0.45, 0.7, 0.5, 1.1, 0.6][n % 5]; }
      const y = D.me(); near = Math.hypot(y.x - q.x, y.z - q.z) < 11 ? near + dt : 0; if (near) F.want.face = D.toward(q.x, q.z, y.x, y.z) + 0.35; if (near > 1.2 + i * 2.7) { says(F, i % 8 === 0 || i % 8 === 2 || i % 8 === 5 ? String(n) : words[i % 8], 2.2); if (++i === 3) seen(); } if (!near) i = 0;
    }
  }
  function* guest7(seen) {
    // The edge of the wall is wherever the ground stops.
    const p = A.quay; let e = 0; while (e < 8 && height(off(p, e + 0.1).x, off(p, e + 0.1).z) > height(p.x, p.z) - 0.45) e += 0.1; const q = off(p, e - 0.12), out = off(p, e + 6.5, 1.2), level = out.y, F = D.folk(X.guest7, q.x, q.z, p.face, { sit: 'edge' }); F.y = q.y; F.tag('Guest 7'); F.label.position.y -= 0.8;
    const rod = rodMesh('zebco33'), ripple = rings(S, level), bob = S.add(solid([[new THREE.IcosahedronGeometry(0.045, 1), 0xd9402f, 0, 0.012, 0], [C(0.046, 0.03, 0.04, 10), 0xf7f1e3, 0, -0.014, 0]])), tip = V(0, 0, 0), h = V(0, 0, 0), d = V(0, 0, 0), wire = S.add(new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(48), 3)), new THREE.LineBasicMaterial({ color: 0xf2f2ea, transparent: true, opacity: 0.6 }))); S.add(rod.root); wire.frustumCulled = false; bob.position.copy(out);
    const fish = S.add(fishMesh('largemouth', 7)); fish.visible = false; let tilt = 0.42, dip = 0, t = 0, caught = 0; F.want.hands = [[-0.05, 0.36, 0.36], [0.08, 0.33, 0.3]];
    beside(dt => {
      t += dt; F.hand(0, h); d.set(Math.sin(p.face) * Math.cos(tilt), Math.sin(tilt), Math.cos(p.face) * Math.cos(tilt)); rod.root.position.copy(h); rod.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(d, V(0, 0, 0), UP)); rod.root.updateMatrixWorld(true); rod.end.getWorldPosition(tip);
      const to = caught ? tip.clone().setY(tip.y - 1.1) : V(out.x, level + 0.02 + 0.012 * Math.sin(t * 1.7) - 0.09 * dip, out.z); bob.position.lerp(to, Math.min(1, dt * (caught ? 4 : 9))); fish.position.copy(bob.position).y -= 0.16; fish.rotation.set(Math.PI / 2 - 0.2, t * 1.3, 0.3 * Math.sin(t * 13) * (caught ? 1 : 0));
      const L = wire.geometry.attributes.position; for (let i = 0; i < 16; i++) { const k = i / 15; L.setXYZ(i, lerp(tip.x, bob.position.x, k), lerp(tip.y, bob.position.y, k) - (caught ? 0 : 0.22) * Math.sin(Math.PI * k), lerp(tip.z, bob.position.z, k)); } L.needsUpdate = true;
    });
    for (;;) {
      F.see(out); while (Math.hypot(D.me().x - q.x, D.me().z - q.z) > 9) yield;
      // You are there. That is noted. Then the water again.
      yield* S.wait(1.6); F.see(V(D.me().x, D.me().y + 1.4, D.me().z)); yield* S.wait(0.9); F.do('nod'); yield* S.wait(1.3); F.see(out); yield* S.wait(3.2);
      for (let i = 0; i < 3; i++) { dip = 1; ripple(out.x, out.z, 0.5); sound.tone({ type: 'sine', freq: 420, to: 260, len: 0.09, vol: 0.05 }); yield* S.wait(0.24); dip = 0; yield* S.wait(0.5 - 0.1 * i); }
      ripple(out.x, out.z, 1.4); caught = 1; fish.visible = true; tilt = 1.0; sound.tone({ type: 'triangle', freq: 260, len: 0.3, vol: 0.05, noise: 1 }); F.want.hands = [[-0.05, 0.62, 0.34], [0.12, 0.45, 0.34]]; F.see(bob.position); yield* S.wait(3.6); seen();
      F.see(V(D.me().x, D.me().y + 1.4, D.me().z)); F.do('nod'); yield* S.wait(1.4); F.see(out); tilt = 0.3; yield* S.wait(0.4); caught = 0; fish.visible = false; yield* S.wait(0.25); ripple(out.x, out.z, 1.6); sound.tone({ type: 'triangle', freq: 200, len: 0.25, vol: 0.06, noise: 1 }); tilt = 0.42; F.want.hands = [[-0.05, 0.36, 0.36], [0.08, 0.33, 0.3]]; yield* S.wait(20);
    }
  }
  function* quiet(seen) {
    const p = A.library, q = off(p, 5.5, 1.5), F = D.folk(X.quiet_please, q.x, q.z, p.face, { rest: 0 }), tree = off(p, 16, 6, 5); F.tag('quiet_please');
    pin(F, BONE.handL, solid([[B(0.12, 0.014, 0.17), 0x2f4a3a, 0, 0, 0], [B(0.11, 0.004, 0.16), 0xf4efe2, 0.002, 0.009, 0]]), [0, -0.03, 0.08], [0.5, 0, 0]); F.want.hands = [null, [0.08, 1.16, 0.32]];
    for (;;) {
      F.see(tree); while (Math.hypot(D.me().x - q.x, D.me().z - q.z) > 9) { yield; } const you = () => V(D.me().x, D.me().y + 1.5, D.me().z);
      F.see(you()); says(F, 'shh', 1.8); yield* S.wait(2.3); F.see(tree); yield* S.wait(2); F.see(F.at().add(V(Math.sin(F.want.face) * 0.5, 1.0, Math.cos(F.want.face) * 0.5))); F.want.hands = [[0.0, 1.2, 0.34], [0.08, 1.16, 0.32]]; yield* S.wait(1.6); F.want.hands = [null, [0.08, 1.16, 0.32]];
      F.see(you()); says(F, 'i have every bird here but one', 3.2); yield* S.wait(3.8); says(F, 'its a chickadee', 2.6); yield* S.wait(3.2); says(F, 'theyre the most common bird there is', 3.6); seen(); yield* S.wait(24);
    }
  }

  function* visits() {
    const q = A.square, at = (a, l) => off(q, a, l), st = D.state; let hour = 15.6; S.dark = 1; clock(hour); D.host.month(JULY); D.sky('snow', { wind: 1 }); D.place(at(-14, 9).x, at(-14, 9).z, q.face); D.show('none');
    // It has happened to you again. This time it was the cone.
    const before = st.kit?.head; if (before && before !== 'traffic-cone') note('hat', before);
    const m = at(-1, 0), me = statue(D, { ...mine(D), kit: { ...mine(D).kit, head: 'none' }, name: null }, m.x, m.z, q.face + 2.7, { pose: 'hold', tag: null }), cone = put(me, 'cone'), white = put(me, 'snow', { head: false }); void cone;
    const near = (a, l, up) => { const s = Math.sin(me.want.face), k = Math.cos(me.want.face); return V(m.x + s * a + k * l, m.y + up, m.z + k * a - s * l); }, w = near(0.12, 0.62, 0), pell = D.folk(MADE.pell, w.x, w.z, D.toward(w.x, w.z, m.x, m.z), { rest: 0 }), kn = near(1.5, -1.5, 0), ken = D.folk(X.kenlord9000, kn.x, kn.z, D.toward(kn.x, kn.z, m.x, m.z), { rest: 1 }); ken.tag('kenlord9000'); ken.see(near(0, 0, 1.7));
    pin(pell, BONE.handR, solid([[B(0.03, 0.014, 0.13), 0xc08a4e, 0, 0, 0.05], [B(0.055, 0.016, 0.03), 0xb9bfc4, 0, 0, 0.125], [B(0.052, 0.013, 0.05), 0xf2e6cf, 0, 0, 0.16]]), [0, -0.03, 0.05]); let bt = 0, brushing = 1, left = 1; pell.see(near(0, 0.12, 1.45));
    beside(dt => { if (!brushing) return; bt += dt; pell.want.hands = [[-0.02 + 0.09 * Math.sin(bt * 6), 1.44 + 0.015 * Math.sin(bt * 3), 0.42], [0.2, 1.05, 0.28]]; left = Math.max(0, left - dt * 0.085); white.grow(left); me.fresh = true; if (Math.sin(bt * 6) > 0.97) sound.tone({ type: 'triangle', freq: 1300, len: 0.05, vol: 0.006, noise: 1 }); });
    S.wide(true); S.par(S.fade(0, 1.4)); const wide = [near(6.6, 1.9, 1.9), near(0.3, -0.45, 1.5), 44], in1 = [near(6.0, 1.6, 1.8), near(0.3, -0.4, 1.5), 43]; const on = S.par((function* () { yield* S.shot(wide, in1, 4.6); yield* S.shot(in1, [near(3.4, 1.1, 1.6), near(0, 0.15, 1.38), 38], 4); })()); yield* S.wait(1.6); says(ken, 'is he broken', 2.8); yield* S.wait(1.9); void on; pell.see(ken.at().setY(ken.want.y + 1.4)); yield* S.line('No, he’s only away. Give him a minute.', 2.8); pell.see(near(0, 0.12, 1.45)); yield* S.wait(0.6); yield* S.line('Hold still.', 1.6); yield* S.wait(1.6);
    wake(me); me.want.hands = null; me.want.rest = 0; me.see(pell.at().setY(pell.want.y + 1.6)); yield* S.wait(0.5); brushing = 0; pell.want.hands = null; pell.see(near(0, 0, 1.6)); yield* S.wait(0.6); yield* S.line('Oh. You’re back.', 2); me.see(near(1, 0, 3.0)); yield* S.wait(1.3); me.see(ken.at().setY(ken.want.y + 1.4)); yield* S.wait(0.8); S.look(near(1.9, 2.3, 1.75), near(0.5, -0.5, 1.45), 46); says(ken, 'lol', 2.2); yield* S.wait(2.4); yield* S.fade(1, 0.5); S.wide(false);
    for (const F of [me, pell, ken]) { F.g.visible = false; F.step = () => {}; } if (st.kit) st.kit = { ...st.kit, head: 'traffic-cone' }; D.place(m.x, m.z, q.face);

    // The day itself, all of it yours. A small job ends in a moment of its own, and then the day goes on from there.
    let goal = hour, n = 0, over = false, told = false; beside(dt => { if (!over && hour < goal) { hour = Math.min(goal, hour + dt * 0.05); clock(hour); } }); const J = jobs(D, { A, G }), s = picnicSpot(D); let sit = false;
    const all = [[A.course, hedge], [P.kendama ?? A.bench, kenlord], [A.quay, guest7], [A.library, quiet]].map(([p, f]) => { const v = { p, seen: false }; S.par(f(() => { if (v.seen) return; v.seen = true; n++; goal += 0.55; say(); })); return v; });
    const say = () => { const y = D.me(), next = all.filter(v => !v.seen).sort((a, b) => Math.hypot(a.p.x - y.x, a.p.z - y.z) - Math.hypot(b.p.x - y.x, b.p.z - y.z))[0]; if (next) G.main('See what everybody is up to', next.p, `${n} of 4`); };
    S.par((function* () { yield* S.wait(50); if (!over) D.sky('fair', { ease: true, wind: 3 }); })());
    S.par((function* () {
      yield* S.wait(3); say(); for (let t = 0; n < 4 || G.busy;) { t += yield; if (t > 2 && n < 4) { t = 0; say(); } }
      G.main(null); goal = 18.75; yield* S.wait(3); while (S.dark > 0.5) yield; for (const l of ['hedge: picnic. by the pond. bring nothing', 'kenlord9000: cant, im on 1100', 'wrongshoes: cant, im at the lake']) { tick(0.04, 1200); yield* S.line(l, 2.8); yield* S.wait(0.5); }
      lay(s); told = true; G.main('Go to the picnic', s); yield* D.reach(s, 9); G.main('Sit down with them', s); yield* D.taken(s, 'sit down with them', 6); sit = true;
    })()); void told;
    while (!sit) {
      yield* D.free(function* () { G.again(); while (!sit && !J.scene) yield; }, { hour, month: JULY });
      if (J.scene) { const f = J.scene, y = D.me(), at = { x: y.x, z: y.z, face: D.b.heading }; J.scene = null; yield* f(); D.place(at.x, at.z, at.face); }
    }
    over = true;
  }

  // The cloth, the basket, and the two of them at it.
  function lay(s) {
    const K = layPicnic({ height, ...s, cloth: 'red', people: 3 }); S.add(K.root); const sit = (who, i, how, o) => { const q = K.seats[i], F = D.folk(who, q.x, q.z, q.face, { sit: how }); if (who.name) { F.tag(who.name); F.label.position.y -= 1.0; F.label.scale.multiplyScalar(0.62); } F.eat = eater(F.g, F.want, K, o); const step = F.step; F.step = dt => { if (!F.still) F.eat.step(dt); step(dt); }; return F; };
    const hed = sit(X.hedge, 0, 'cross', { likes: ['cheese', 'cheese', 'cup'], every: 5, seed: 2 }), man = sit(X.guest7, 1, 'cross', { likes: ['bread', 'cup', 'cheese'], every: 3.4, seed: 4 }), eye = F => V(F.want.x, F.want.y + 0.78, F.want.z); hed.see(eye(man)); man.see(eye(hed));
    return { K, sit, hed, man, eye };
  }

  function* picnic() {
    S.dark = 1; let hour = 18.45; clock(hour); D.host.month(JULY); D.sky('high', { wind: 2 }); const s = picnicSpot(D); D.place(off(s, -7, 6).x, off(s, -7, 6).z, s.face); D.show('stand'); const { K, sit, hed, man, eye } = lay(s), W = K.world; beside(dt => { hour += dt * 0.0085; clock(hour); });
    const seat = K.seats[2], from = W(-3.6, 1.4), me = D.folk({ ...mine(D), name: null }, from.x, from.z, seat.face, { rest: 0 });
    S.wide(true); S.par(S.fade(0, 1.6)); const wide = S.par(S.shot([W(4.6, -4.4, 2.2), W(-0.2, 0, 0.5), 42], [W(3.4, -3.7, 1.7), W(-0.2, 0, 0.5), 42], 8)); yield* S.wait(0.8); yield* me.walk(seat.x, seat.z, 1.2); me.want.face = seat.face; yield* S.wait(0.3); me.want.sit = 'cross'; cloth(); me.want.look = [K.x, K.y + 0.4, K.z];
    yield* S.wait(1); hed.see(eye(me)); hed.do('wave'); says(hed, 'oh good. sit', 1.8); yield* S.wait(2.2); man.see(eye(me)); yield* S.wait(0.5); man.do('nod'); yield* S.join(wide);
    // She does the talking. He is very good at the other part.
    const two = [W(2.55, -0.7, 1.05), W(-0.3, 0.02, 0.74), 40], her = [W(1.35, 0.55, 0.85), W(-0.1, -0.6, 0.82), 38], his = [W(1.45, -0.55, 0.85), W(0.12, 0.64, 0.8), 38], say = function* (w, secs = 1.5 + w.length * 0.055) { hed.want.talk = true; const o = says(hed, w, secs + 0.4); o.scale.multiplyScalar(0.62); o.position.y -= 0.13; yield* S.wait(secs * 0.8); hed.want.talk = false; yield* S.wait(secs * 0.2 + 0.4); }, nod = function* () { man.see(eye(hed)); yield* S.wait(0.35); man.do('nod'); yield* S.wait(0.9); };
    S.look(...two); hed.see(eye(man)); man.see(eye(hed)); me.see(eye(hed)); yield* say('the trick is you dont aim'); yield* nod(); S.look(...her); yield* say('you just stop minding where it goes'); S.look(...his); yield* nod(); S.look(...two); yield* say('it always goes somewhere'); yield* nod();
    const E = eater(me.g, me.want, K, { likes: ['cheese'], every: 6, seed: 1 }); yield* S.press('Have some cheese'); { const step = me.step; me.step = dt => { E.step(dt); step(dt); }; } me.want.look = undefined; hed.see(eye(me)); yield* S.wait(1.4); yield* say('its good isnt it'); yield* S.press('Nod'); me.do('nod'); yield* S.wait(0.9); yield* say('i thought about it all day'); hed.see(eye(man));
    // He takes a grape, and holds it up, and somewhere a phone rings or a kettle boils.
    man.eat.drop(); yield* S.wait(0.2); S.look(...his); man.want.hands = [[-0.16, 0.24, 0.46], null]; yield* S.wait(0.8); man.eat.hold('grape', [-0.1, 0.66, 0.34]); man.want.look = [W(0.0, 0.3, 0.7).x, man.want.y + 0.68, W(0.0, 0.3, 0.7).z]; yield* S.wait(2); stop(man); yield* S.wait(2.4);
    S.look(...two); yield* say('anyway the seventh one has a tree'); yield* S.wait(1.3); yield* say('i go through it'); yield* S.wait(0.6); S.look(...her); yield* say('what do you think'); hed.want.hands = null; yield* S.wait(3.2); hed.do('nod'); yield* S.wait(0.5); yield* say('exactly', 1.8);
    // A napkin, in case.
    S.look(...his); hed.eat.drop(); hed.eat.busy = true; hed.want.sit = false; const by = W(-0.62, 0.5); yield* S.wait(0.7); yield* hed.walk(by.x, by.z, 1.1); facing(hed, man.want); hed.want.squat = 0.9; hed.see(eye(man)); hed.want.hands = [[-0.05, 0.62, 0.42], [0.12, 0.62, 0.42]]; yield* S.wait(0.9); cloth(0.02);
    const nap = pin(man, BONE.chest, solid([[B(0.2, 0.19, 0.006), 0xf7f3e8, 0, 0.44, 0.155, -0.12, 0, Math.PI / 4], [B(0.07, 0.04, 0.02), 0xf7f3e8, 0, 0.57, 0.125, -0.4, 0, 0]])); void nap; man.fresh = true; for (const o of man.pins) o.go(); yield* S.wait(1.1); hed.want.hands = null; hed.want.squat = 0; yield* S.wait(0.6);
    const b0 = K.seats[0]; yield* hed.walk(b0.x, b0.z, 1.1); hed.want.face = b0.face; hed.want.sit = 'cross'; hed.eat.busy = false; hed.see(eye(me)); S.look(...two); yield* S.wait(1); yield* say('hes a very good listener'); me.see(eye(man)); yield* S.wait(1.6); hed.see(eye(man));
    const out = S.par(S.shot([W(-3.4, -3.2, 1.5), W(0.2, 0.1, 0.5), 44], [W(-6.5, -7.5, 3.6), W(0.6, 0.6, 0.6), 44], 9)); yield* S.wait(1.5); yield* say('so then on the eighth one'); yield* S.wait(1.6); yield* say('no you go'); yield* S.join(out); yield* S.fade(1, 1.4); S.wide(false); D.sky(); note('picnic');
  }

  // ---- The one who times everything ----
  function* sundown() {
    const p = A.sundown, f = p.face; S.dark = 1; let hour = 18.75; clock(hour); D.host.month(JULY); D.sky('high', { wind: 1 }); D.place(off(p, -8, -5).x, off(p, -8, -5).z, f); D.show('stand'); beside(dt => { hour += dt * 0.0225; clock(hour); });
    const q = off(p, 0, 0.5), F = D.folk(X.onTime_44, q.x, q.z, f, { sit: 'knees' }), r = off(p, 0.1, -0.65), me = D.folk({ ...mine(D), name: null }, r.x, r.z, f, { sit: 'out' }), sky = off(p, 60, 6, 9); F.tag('onTime_44'); F.label.position.y -= 0.8;
    pin(F, BONE.handR, solid([[C(0.03, 0.03, 0.012, 14), 0xd9dde0, 0, 0, 0], [C(0.024, 0.024, 0.014, 14), 0xf7f3e8, 0, 0.001, 0], [C(0.006, 0.006, 0.018, 6), 0xd9dde0, 0, 0, 0.036, Math.PI / 2, 0, 0], [B(0.002, 0.016, 0.02), 0x22252a, 0, 0.002, 0.008]]), [0, -0.035, 0.05]); const look = () => { F.want.hands = [[-0.04, 0.5, 0.34], null]; F.see(F.at().add(V(Math.sin(f) * 0.34, 0.45, Math.cos(f) * 0.34))); }, away = () => { F.want.hands = null; F.see(sky); }; me.see(sky); look(); let on = 1; S.par((function* () { while (on) { tick(0.018, 2100); yield* S.wait(0.5); } })());
    const back = [off(p, -3.6, -0.3, 1.35), off(p, 12, 0.6, 1.9), 46], front = [off(p, 2.5, 1.5, 0.85), off(p, 0, 0.1, 0.72), 40];
    S.wide(true); S.par(S.fade(0, 1.4)); const slow = S.par(S.shot([off(p, -5.2, -0.6, 1.7), off(p, 12, 0.6, 1.8), 46], back, 8)); yield* S.wait(2); says(F, 'ok 4 minutes', 2.6); yield* S.wait(2.4); away(); yield* S.join(slow);
    S.look(...front); yield* S.wait(2.4); look(); yield* S.wait(1); says(F, 'ok 1 more', 2.2); yield* S.wait(1.6); away(); yield* S.wait(2.6); F.want.hands = [[-0.04, 0.42, 0.34], null]; yield* S.wait(1.4);
    // It gets as far as his knee.
    F.want.hands = null; yield* S.wait(0.6); on = 0; sound.tone({ type: 'triangle', freq: 1500, len: 0.03, vol: 0.04 }); S.look(...back); yield* S.shot(back, [off(p, -7.5, -0.3, 2.1), off(p, 12, 0.6, 2.4), 48], 9); yield* S.wait(0.8); says(F, 'im so late', 3); yield* S.wait(2.2); F.see(me.at().setY(me.want.y + 0.8)); yield* S.wait(1.1); F.see(sky); yield* S.wait(2.2); yield* S.fade(1, 1.8); S.wide(false); D.sky(); note('sundown');
    const st = D.state; if (st.kit?.head === 'traffic-cone') st.kit = { ...st.kit, head: noted('hat') ?? 'none' };   // somebody needed it back
  }

  // ---- The street, a gray afternoon. Two people live next door to each other. ----
  function* nextdoor() {
    const H = [14, 15].map(n => window.ownTown?.houses.get(n)); if (H.some(h => !h)) return;   // The Big Ring's street hasn't got them
    const [a, b] = H.map(h => { const [dx, dz] = h.b.face, y = h.g.position; return { x: y.x + dx * h.b.d / 2, z: y.z + dz * h.b.d / 2, face: Math.atan2(dx, dz) }; }), mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, face: a.face }; S.dark = 1; clock(15.9); D.host.month(JANUARY); D.sky('grey', { wind: 0 }); D.place(off(mid, 30, 20).x, off(mid, 30, 20).z, 0); D.show('none');
    for (const h of H) { window.ownTown.hold(h.n, true); for (const w of h.windows) w.mode = 'dark'; h.g.userData.apply(); } S.later(() => { for (const h of H) { for (const w of h.windows) w.set('auto'); window.ownTown.hold(h.n, false); } });
    const wrapped = (w, over) => ({ ...w, kit: { ...w.kit, over, shoes: 'work-boots' } }), sw = off(a, 5.6, -1.6), man = D.folk(wrapped(TOWN.sweeper, 'chore-coat'), sw.x, sw.z, a.face + 0.5, { rest: 0 }), bx = off(b, 7.4, 1.5), her = D.folk(wrapped(TOWN.pharmacist, 'detroit-jacket'), off(b, 3.4, 0.6).x, off(b, 3.4, 0.6).z, b.face, { rest: 0 }), br = S.add(broom());
    const box = S.add(solid([[B(0.09, 1.05, 0.09), 0x7a5b41, 0, 0.52, 0], [B(0.2, 0.2, 0.42), 0x3f5a78, 0, 1.12, 0], [C(0.1, 0.1, 0.42, 12), 0x3f5a78, 0, 1.2, 0, Math.PI / 2, 0, 0], [B(0.2, 0.05, 0.4), 0xf6f9fd, 0, 1.31, 0], [B(0.015, 0.14, 0.05), 0xc9472f, 0.115, 1.27, -0.08]])); box.position.copy(bx); box.rotation.y = b.face;
    let t = 0, sweeping = 1; beside(dt => { const s = Math.sin(man.want.face), c = Math.cos(man.want.face), k = sweeping ? 0.16 * Math.sin((t += dt) * 3.4) : 0; if (sweeping) { man.want.hands = [[-0.1 + k * 0.6, 0.98, 0.34], [0.05 + k * 0.3, 1.24, 0.24]]; if (Math.cos(t * 3.4) > 0.985) sound.tone({ type: 'triangle', freq: 700, len: 0.22, vol: 0.03, noise: 1 }); } const r = man.hand(0, V(0, 0, 0)), l = man.hand(1, V(0, 0, 0)), foot = ground(man.want.x + s * 0.62 + c * k * 2.2, man.want.z + c * 0.62 - s * k * 2.2, 0.02), up = sweeping ? l.sub(foot).normalize() : V(s * 0.1, 1, c * 0.1).normalize(); br.position.copy(sweeping ? foot : r.addScaledVector(up, -0.85)); br.quaternion.setFromUnitVectors(UP, up); br.visible = man.g.visible; });
    const eye = off(b, 12.2, -3.2, 1.7), aim = off(b, 0, 11.5, 1.55); S.wide(true); S.par(S.fade(0, 1.4)); S.look(eye, aim, 37); yield* S.wait(1); yield* her.walk(off(b, 6.75, 1.2).x, off(b, 6.75, 1.2).z, 1.0); facing(her, bx); her.want.hands = [[-0.05, 1.12, 0.42], null]; sound.tone({ type: 'triangle', freq: 520, to: 430, len: 0.12, vol: 0.03 }); yield* S.wait(1.3);
    const post = pin(her, BONE.handR, solid([[B(0.12, 0.006, 0.19), 0xf4efe2, 0, 0, 0], [B(0.115, 0.006, 0.17), 0xd9e3ea, 0.008, 0.007, 0.01]]), [0, -0.035, 0.07]); void post; her.want.hands = [[-0.02, 1.16, 0.3], null]; her.see(her.at().add(V(Math.sin(b.face) * 0.35, 1.1, Math.cos(b.face) * 0.35))); yield* S.wait(1.6);
    // The nearest they come to it: both of them look up, one and then the other.
    her.want.face = b.face + Math.PI; yield* S.wait(0.5); her.see(man.at().setY(man.want.y + 1.6)); yield* S.wait(1.5); her.see(null); her.want.hands = null; S.par(her.walk(off(b, 1.0).x, off(b, 1.0).z, 1.1)); yield* S.wait(1.1); sweeping = 0; man.want.hands = [[-0.24, 1.0, 0.26], null]; man.see(her.at().setY(her.want.y + 1.5)); yield* S.wait(1.9); man.see(null); yield* S.wait(0.4); yield* man.walk(off(a, 1.0).x, off(a, 1.0).z, 0.8);
    yield* S.until(() => Math.hypot(her.want.x - off(b, 1).x, her.want.z - off(b, 1).z) < 0.2, 8); yield* S.wait(0.3); for (const F of [man, her]) { F.g.visible = false; F.step = () => {}; } sound.tone({ type: 'triangle', freq: 120, len: 0.1, vol: 0.09, noise: 1 }); sound.tone({ type: 'triangle', freq: 135, at: 0.03, len: 0.1, vol: 0.07, noise: 1 });
    const push = S.par(S.shot([eye, aim, 37], [off(b, 12.7, -2.4, 1.75), off(b, 0, 12, 1.6), 37], 8)); yield* S.wait(2.6); theirLight(D, { hour: 18.5, hours: 0.02, month: JULY, reach: 16, at: H.reduce((o, h) => ({ x: o.x + h.g.position.x / 2, z: o.z + h.g.position.z / 2 }), { x: 0, z: 0 }) }); yield* S.join(push); yield* S.wait(1); yield* S.fade(1, 1.6); S.wide(false); D.sky();
  }
  return [{ id: 'days', run: visits }, { id: 'picnic', run: picnic }, { id: 'sundown', run: sundown }, { id: 'nextdoor', run: nextdoor }];
}
