// Wren's best day ever (fair.js; docs/story-islands.md, "Why Wren went in"): last May's fair, played three times over as Wren, who has been to it three times and learned something new at each: a spike, a disc in the chains, the long road
// stood up. Each time there is one more of her about. Then what it is doing to her, and why she comes home. Finn, 2026-12-31: "Make it clear why wren went in. and like really emphasized that she was like in there having the best day ever, and
// like learned so many different things"; "Maybe convince her it's too dangerous and that it's not worth losing yourself to the past." Nothing here can be failed. The words are BEST in words.js.
import * as THREE from 'three';
import { set } from '../momentStage.js';
import { createDama } from '../second/props.js';
import { solid, C } from '../second/solid.js';
import { KENS } from '../kendamas.js';
import { kit as boards } from '../longroadMoments.js';
import { HOBBY } from '../hobbyTowns.js';
import { FOLK } from '../hobbyTown.js';
import { STATION } from '../venues.js';
import { label } from '../pad.js';
import { SOMEBODY } from '../water/kit.js';
import { paper } from '../owners/things.js';
import { HAND, COAT } from './kit.js';
import { august } from './august.js';
import { DAYOFF } from './earlywords.js';
import { BEST as W } from './words.js';

const PI = Math.PI, YELLOW = { sleeve: 0xe3b52e, skin: 0xc99468 }, OURS = { sleeve: 0x2f56a8 }, ENOUGH = 6;      // misses at the spike before it is let go
const LANE = { p: { x: 154, z: 137, heading: -0.26, a: 1.5, b: 1.15 }, yaw: -0.26, way: [[148.6, 157], [150.4, 150.5], [152.4, 143]], lamp: true };
const ROAD = { from: 1425, to: 1690 };      // along Long Spoke Road, meters from the top: past the two pairs of tight bends (dayoff.js), and before it goes flat

// What she can do now, with a drawing by each. pen: a canvas with the middle of the drawing at 0, 0, about 60 across.
const line = (x, ...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }, ring = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); };
const PENS = [
  x => { line(x, [0, 30], [0, -4]); line(x, [-13, 4], [13, 4]); ring(x, 0, -16, 13); },
  x => { line(x, [0, 32], [0, -28]); line(x, [-18, -28], [18, -28]); line(x, [-18, 8], [18, 8]); for (const a of [-14, -7, 7, 14]) line(x, [a, -28], [a * 0.4, 6]); },
  x => { line(x, [-28, 20], [28, 6]); ring(x, -18, 24, 4); ring(x, 20, 14, 4); line(x, [-4, 12], [0, -10], [8, 10]); ring(x, 0, -18, 6); },
  x => { line(x, [-24, 28], [6, -26]); line(x, [-8, 30], [22, -24]); line(x, [-20, -16], [-28, -2], [-12, -4]); },
  x => { for (const b of [-6, 8, 22]) { x.beginPath(); for (let a = -28; a <= 28; a += 2) x.lineTo(a, b + 4 * Math.sin(a * 0.35)); x.stroke(); } ring(x, 4, -18, 7); },
  x => { x.beginPath(); x.ellipse(-4, 0, 20, 10, 0, 0, 7); x.stroke(); line(x, [16, 0], [28, -10], [28, 10], [16, 0]); ring(x, -14, -3, 1.5); },
];
const page = () => { const [head, ...rows] = W.page.split('|'), c = paper(0.17, 0.2, { px: 680, bg: '#f3ecd8', ink: '#24355e', lined: 0, basic: true }), f = { font: HAND }, y = i => 214 + i * 98; c.material.side = THREE.DoubleSide;
  c.draw([[head, 60, 110, 64, { ...f, weight: 700 }], ...rows.map((r, i) => [r, 150, y(i) + 14, 46, f])], x => { x.lineCap = x.lineJoin = 'round'; PENS.forEach((pen, i) => { x.save(); x.translate(94, y(i)); x.strokeStyle = '#24355e'; x.lineWidth = 4; pen(x); x.restore(); }); x.strokeStyle = '#b8442f'; x.lineWidth = 8; PENS.forEach((_, i) => line(x, [600, y(i) - 2], [614, y(i) + 14], [640, y(i) - 24])); }); return c; };

// ppl: people() of whoever's scene it is; fairday(): the island as it was that day, with everybody about; music(vol): the fair's tune.
export function best(D, K, ppl, { fairday, music }) {
  const { S, V, input, height, sound, state, clamp, ease, lerp } = D, { talk, murmur, folk, face, read } = ppl, { cup, chains } = HOBBY;
  const says = (l, secs = 1.9) => { murmur(l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)); S.say(l, secs); };
  const hers = (x, z, a, more = { rest: 0 }) => { const F = D.folk(SOMEBODY, x, z, a, more); F.high = 0.99; return F; };
  const q0 = () => set(D, K, { x: -40, z: -8.6 }, { exact: true, yaw: PI });      // the square's south edge, looking at the ball
  // Her, still at it with Dee's kendama, where you left her: the ball goes up, and onto the spike.
  const spiking = F => { const ken = S.add(solid([[C(0.013, 0.011, 0.17, 8), 0xc99a5b, 0, 0, 0], [C(0.03, 0.03, 0.07, 10).rotateZ(PI / 2), 0xc99a5b, 0, 0.05, 0]])), ball = S.add(solid([[new THREE.SphereGeometry(0.034, 12, 9), KENS.blue.c, 0, 0, 0]])), v = V(0, 0, 0); F.want.hands = [undefined, [0.14, 1.12, 0.36]];
    S.par((function* () { for (let t = 0; !F.gone; t += yield) { const u = t % 1.7, k = clamp(u / 0.8), up = u < 0.8 ? 4 * k * (1 - k) : 0; F.want.hands[1][1] = 1.12 + 0.05 * Math.sin(u * 4) * (u < 0.8 ? 1 : 0); F.hand(1, v); ken.position.copy(v); ball.position.copy(v).y += 0.13 + 0.42 * up; F.see(ball.position); } })()); };
  // Her with a disc, about to go over to Chains with Mo.
  const holding = F => { const o = S.add(solid([[C(0.105, 0.105, 0.018, 20), 0xe05a3a, 0, 0, 0]])), v = V(0, 0, 0); F.want.hands = [undefined, [0.2, 1.05, 0.34]]; S.par((function* () { for (;;) { F.hand(1, v); o.position.copy(v); o.rotation.set(0.3, 0, 0.2); yield; } })()); };
  // The square again, from the same place at the same hour, with everybody of her that is there so far. n: which time it is.
  function* again(n) {
    const q = q0(), dee = folk('Dee', q.at(-2.9, 1.7).x, q.at(-2.9, 1.7).z, 0), one = hers(q.at(-1.6, 1.4).x, q.at(-1.6, 1.4).z, 0); dee.want.face = D.toward(dee.want.x, dee.want.z, one.want.x, one.want.z); one.want.face = D.toward(one.want.x, one.want.z, dee.want.x, dee.want.z) * 0.5; dee.see(face(one)); dee.want.talk = true; spiking(one);
    if (n > 2) { const m = q.at(3.7, 2.2), t = q.at(2.6, 1.5), mo = folk('Mo', m.x, m.z, 0), two = hers(t.x, t.z, D.toward(t.x, t.z, m.x, m.z)); mo.want.face = D.toward(m.x, m.z, t.x, t.z); mo.want.talk = true; holding(two); }
    // The one you are, with her back to you, looking on.
    const y = q.at(0.75, -1.4), me = hers(y.x, y.z, q.yaw); me.see(face(one)); S.wide(true); S.title(W.times[n - 1]); const eye = q.cam(0.6, 2.0, -5.6, q.v(0.2, 1.3, 2)), to = q.v(0.2, 1.35, 2); S.par(S.fade(0, 0.6)); S.par((function* () { yield* S.wait(2.4); S.title(''); murmur('Wren', W.again[n - 2]); S.say(W.again[n - 2], 2.8); })()); yield* S.shot([eye, to, 48], [eye.clone().lerp(to, 0.18), to, 45], 5.6); yield* S.fade(1, 0.35); S.wide(false);
  }

  // ---- The first time: Dee's kendama. ----
  function* spike() {
    const q = q0(), e = q.at(0.4, 0), d = q.at(-0.9, 2.1), dee = folk('Dee', d.x, d.z, D.toward(d.x, d.z, e.x, e.z)), cast = { Dee: dee }, E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: 0.02, turn: [1.3, 0.7], fov: 56 }), arm = K.hand(YELLOW); dee.see(E.at); K.eyes(E, 0.6);
    S.title(W.times[0]); S.dark = 1; yield* S.fade(0, 0.7); yield* S.wait(1.8); S.title(''); yield* talk(E, cast, W.never); dee.do('give'); yield* S.press(DAYOFF.take); sound.pickup?.(); E.shut = true;
    const at = V(e.x, height(e.x, e.z), e.z), dama = createDama(D.scene, { sound, arm, colour: KENS.blue.c }); S.later(() => dama.drop()); D.buttons('kendama'); D.host.near(true); let misses = 0, got = false, u = '';
    const play = dt => { let hit = false; for (const v of dama.step(dt * (misses > 2 ? 0.72 : 0.85), input.dama(), at, q.yaw)) { if (v.type === 'land') { hit = true; input.rumble(0.2, 0.6, 60); } if (v.type === 'miss') misses++; } dama.view(S, at, 62); if (hit && dama.k.state === 'spiked') got = true; else if (hit) misses++; };
    play(0.016); while (!got && misses < ENOUGH) { if (u !== input.using) S.hint(label(DAYOFF.how.spike[input.using] ?? DAYOFF.how.spike.keys)); u = input.using; play(yield); }
    S.hint(); if (got) { sound.tone({ type: 'triangle', freq: 990, len: 0.18, vol: 0.05 }); dee.do('cheer'); } says(got ? W.got : W.near); for (let t = 0; t < 2;) { const dt = yield; t += dt; play(dt); } S.say('');
    yield* S.fade(1, 0.35); dama.drop(); D.buttons(null); D.host.near(false); arm.hide(); dee.leave();
  }
  // ---- The second: Mo, and a disc. ----
  function* chain() {
    yield* again(2); const T = chains.tee, G = chains.basket, e = { x: lerp(T.x, G.x, 0.12), z: lerp(T.z, G.z, 0.12) }, f = D.toward(e.x, e.z, G.x, G.z), c = Math.cos(f), s = Math.sin(f), mo = folk('Mo', e.x + c * 1.5 + s * 1.6, e.z - s * 1.5 + c * 1.6, f + PI), aim = V(G.x, height(G.x, G.z) + 0.95, G.z), E = D.eyes({ ...e, face: f, h: 1.6, pitch: 0, turn: [1.1, 0.6], fov: 50 }), arm = K.hand(YELLOW); K.eyes(E, 0.6); mo.see(E.at); yield* S.fade(0, 0.4);
    const o = S.add(solid([[C(0.105, 0.105, 0.018, 20), 0xe05a3a, 0, 0, 0]])); let on = true; S.par((function* () { while (on) { o.position.copy(E.p(0.2, -0.17, 0.44)); o.quaternion.copy(D.camera.quaternion); o.rotateX(0.25); arm.grip(E.p(0.25, -0.19, 0.4), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.8); yield; } arm.hide(); })());
    yield* talk(E, { Mo: mo }, W.chain); yield* K.turn(E, aim.clone().add(V(0, 0.3, 0)), 0.6, 46); mo.see(aim); yield* S.press(W.throw); on = false; yield; sound.whoosh?.(); const a = o.position.clone(), r = E.r.clone(); for (let t = 0; t < 0.9;) { t += yield; const k = clamp(t / 0.9); o.position.lerpVectors(a, aim, k).addScaledVector(r, 1.1 * Math.sin(k * PI) * (1 - k * 0.4)); o.position.y += 0.5 * Math.sin(k * PI); o.rotation.set(0.08, t * 26, 0.16 * (1 - k)); }
    sound.clank(); for (let i = 0; i < 6; i++) sound.tone({ type: 'triangle', freq: 1700 + 260 * (i * 7 % 5), len: 0.12, vol: 0.05, at: i * 0.05 }); input.rumble(0.7, 0.5, 160); o.position.copy(aim).y -= 0.36; o.rotation.set(0.2, 0, 0.1); mo.do('hop'); yield* S.wait(0.5); mo.see(E.at); yield* talk(E, { Mo: mo }, W.before); yield* S.wait(0.4); yield* S.fade(1, 0.4); E.shut = true; mo.leave();
  }
  // ---- The third: nobody's free, so up the hill. The long road, stood up. ----
  function* road() {
    yield* again(3); const Q = boards(D, { ...K, from: { bike: () => D.bare ?? {}, you: () => SOMEBODY } }), { kit, look } = state, had = state.skate && { ...state.skate }; S.later(() => { if (had) state.skate = had; else delete state.skate; });
    Object.assign(state, { kit: SOMEBODY.kit, look: SOMEBODY.look }); try { Q.on(ROAD.from, 6, 0.4); } finally { Object.assign(state, { kit, look }); }      // (her clothes, only while whoever is on the board is made: they are never saved)
    const roz = Q.roll({ name: 'Roz', ...FOLK.Roz }, { s: ROAD.from + 10, side: -0.4, v: 7 }); let out = 0, said = 0, u = ''; S.par(S.fade(0, 0.5));
    yield* Q.down({ to: ROAD.to, v0: 6, name: W.road, each: (dt, s, v) => {
      out += dt; roz.step(dt); const want = 10 + 0.5 * v; roz.want.v = Math.max(3, Math.min(15, v + (want - (roz.s - s)) * 0.5)); roz.want.side = 1.6 * Math.sin(roz.s * 0.04); roz.want.tuck = roz.want.v > 9 ? 1 : 0;
      const k = out < 6 ? `lean${input.using}` : ''; if (k !== u) { u = k; S.hint(k ? label(DAYOFF.lean[input.using] ?? DAYOFF.lean.keys) : ''); }
      if (said === 0 && out > 1.6) { said = 1; says(W.stood, 2.2); } if (said === 1 && s > (ROAD.from + ROAD.to) / 2) { said = 2; says(W.forever, 3); }
    } });
    S.hint(); yield* Q.settle(1.8); yield* S.fade(1, 0.6); Q.off(); roz.away();
  }
  const fair = () => { const about = fairday(), q = q0(), c = q.at(0.3, 1.6); D.show('none'); for (const F of about) if (Math.hypot(F.want.x - c.x, F.want.z - c.z) < 5.4) F.leave(); music(0.045); };      // (the middle of the square is kept for them)
  // Between one and the next, the night each of her summers ended (august.js): on Lamp Lane, which isn't on this island, so it is a stretch of road here with nothing round it, in the dark.
  const nights = august(D, LANE);

  // ---- By the station again: all she can do now; and herself, coming over. ----
  function* close() {
    fairday(); D.show('none'); const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), w = q.at(-0.6, 5.2), e = q.at(0.3, 3.2), F = hers(w.x, w.z, q.yaw + PI), o = q.at(-5.2, 9.6), o2 = q.at(-6.5, 9.9), other = hers(o.x, o.z, q.yaw - PI / 2), pal = folk('Edie', o2.x, o2.z, q.yaw + PI / 2), cast = { Wren: F, Edie: pal }; other.see(face(pal)); pal.see(face(other)); other.want.talk = true;
    K.lean(q.v(1.8, 0, 4.4), q.yaw + 0.6, 0.05); const E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: -0.02, turn: [1.3, 0.6], fov: 52 }), arm = K.hand(OURS); K.eyes(E, 0.6); F.see(E.at); S.dark = 1; yield* S.fade(0, 0.6); yield* S.wait(0.4); yield* talk(E, cast, W.only); F.do('give'); yield* read(E, arm, page(), W.back); yield* talk(E, cast, W.summer); yield* S.wait(0.5);
    // She thins out, like something in a puddle, the nearer the other one is. (Clothes and skin of her own for it: folk share theirs.)
    const mats = []; F.g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; mats.push(m.material); } }); S.later(() => mats.forEach(m => m.dispose())); let thin = 0, to = 0; S.par((function* () { for (let t = 0; ;) { const dt = yield; t += dt; thin += (to - thin) * (1 - Math.exp(-dt * 3)); const k = clamp(thin * (0.82 + 0.18 * Math.sin(t * 7))); for (const m of mats) m.opacity = 1 - 0.72 * k; } })());
    // The other one looks round, and starts over.
    other.want.talk = false; other.see(E.at); murmur('Wren', W.hey[0]); S.par(K.turn(E, face(other), 0.7, 40)); yield* S.line(W.hey[0]); const c = q.at(-2.7, 7.2); S.par(other.walk(c.x, c.z, 0.9)); sound.tone({ type: 'sine', freq: 196, to: 185, len: 4, vol: 0.05 }); to = 0.7; yield* K.turn(E, face(F), 0.6, 48);
    S.hint(S.btn('go', W.pull)); yield; for (let t = 0; t < 6 && !input.press;) t += yield; S.hint(); sound.footstep?.('gravel'); input.rumble(0.4, 0.3, 160);
    // Down behind you, out of her sight.
    const h = q.at(1.25, 2.7); F.want.squat = 0.5; F.high = 0.66; to = 1; S.par(F.walk(h.x, h.z, 2.6)); for (let t = 0; t < 0.6;) { t += yield; arm.grip(F.at().add(V(0, 1.2, 0)), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.05, 0.8); } arm.hide(); F.see(V(h.x, height(h.x, h.z) + 0.3, h.z)); yield* K.turn(E, face(other), 0.5, 42); yield* S.wait(0.5); murmur('Edie', W.hey[1]); yield* S.line(W.hey[1]); murmur('Wren', W.hey[2]); yield* S.line(W.hey[2]); other.see(face(pal)); S.par(other.walk(o.x, o.z, 1)); yield* S.wait(1); to = 0.55;
    F.want.face = D.toward(h.x, h.z, e.x, e.z); yield* K.turn(E, F.at().add(V(0, 1, 0)), 0.8, 48); yield* S.wait(0.7); yield* S.line(W.thin[0]); F.want.squat = 0; F.high = 0.99; F.see(E.at); S.par(K.turn(E, V(w.x, height(w.x, w.z) + 1.45, w.z), 1.2, 48)); yield* F.walk(w.x, w.z, 1.3); F.want.face = D.toward(w.x, w.z, e.x, e.z); yield* S.wait(0.2); yield* talk(E, cast, W.thin.slice(1)); yield* S.wait(0.6); yield* talk(E, cast, W.bea); yield* S.wait(0.5); yield* talk(E, cast, W.lose); yield* S.wait(0.4);
    // Nothing in it is new any more.
    yield* talk(E, cast, W.next.slice(0, 2)); sound.horn?.(0.4); yield* S.wait(1.6); yield* talk(E, cast, W.next.slice(2)); yield* S.wait(0.8); yield* S.line(W.new_[0]); F.see(face(other)); yield* S.wait(1.4); F.see(E.at); to = 0; yield* talk(E, cast, W.new_.slice(1)); yield* S.wait(0.8);
    // What you have picked up on the way. (Finn, 2026-12-31: "having gained more perspective on being excited for what's next, reassure her based on what you've learned".)
    yield* talk(E, cast, W.hubs); yield* S.wait(0.8); yield* talk(E, cast, W.planes); yield* S.wait(0.6); yield* talk(E, cast, W.discs); yield* S.wait(0.5); yield* talk(E, cast, W.pim); yield* S.wait(1.4); yield* talk(E, cast, W.fifty); yield* S.wait(1.4);
    yield* talk(E, cast, W.list); yield* S.wait(0.5); yield* talk(E, cast, W.rain); yield* S.wait(0.6); yield* talk(E, cast, W.yours); yield* S.wait(0.4); yield* S.fade(1, 0.5);
  }
  const day = f => function* () { fair(); yield* f(); };
  return { day: day(spike), aug1: nights.first, second: day(chain), aug2: nights.second, third: day(road), close };
}
