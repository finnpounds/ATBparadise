// Story mode on High Flange in March (docs/story-islands.md, "The new shape"): Hal has sent you on, because Wren went there every year. She comes in May. The ball is down in its puddle, and it is still up in there; there is nothing on the list, so Mo and Dee
// take your hex key off you till ten past four. A disc, a board, and a judge. Then Hal's telephone, with Pim on it. The wheel and the lift can be heard on their way out: by May they have stopped (fair.js). The words are in earlywords.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { paper } from '../owners/things.js';
import { set } from '../momentStage.js';
import { solid, C, B } from '../second/solid.js';
import { MIRROR } from '../looks.js';
import { HOBBY } from '../hobbyTowns.js';
import { FOLK } from '../hobbyTown.js';
import { PATHS } from '../world.js';
import { water } from '../water/kit.js';
import { phoneBox, outOf } from './phone.js';
import { NOW } from './fair.js';
import { people, yours as island, board, platform, note, noted, COAT } from './kit.js';
import { STATION } from '../venues.js';
import { dayoff } from './dayoff.js';
import { yourBoard } from '../gearout.js';
import { MARCH as W, DAYOFF } from './earlywords.js';

const HALFWAY = { x: -37, z: -326, face: Math.PI };      // by the foot of the Summit Chair (LIFTS, world.js)
const SAT = 20;                                          // points of Long Spoke Road ridden sat down: about 60 m, nearly straight and 4 to 9 in a hundred (a guess)
const PI = Math.PI, MAR = 0.5, STEEL = 0xaab2b8;
export const rider = { who: COAT, mark: null };
const train = () => { const [x, z, face] = STATION.arrive; return { x, z, face }; };
export const start = train;
const hexKey = () => solid([[C(0.004, 0.004, 0.11, 6), STEEL, 0, 0, 0], [C(0.004, 0.004, 0.035, 6).rotateZ(PI / 2), STEEL, 0.016, 0.055, 0]]);
const disc = c => solid([[C(0.106, 0.115, 0.022, 18), c, 0, 0, 0], [C(0.06, 0.06, 0.003, 18), 0xf4efe2, 0, 0.012, 0]]);
// A longboard, its middle on the road and its nose along +z.
const longboard = c => solid([[B(0.235, 0.014, 0.78), 0xb98a52, 0, 0.115, 0], [C(0.117, 0.117, 0.014, 16), 0xb98a52, 0, 0.115, 0.39], [C(0.117, 0.117, 0.014, 16), 0xb98a52, 0, 0.115, -0.39], [B(0.225, 0.003, 0.76), 0x26282a, 0, 0.124, 0],
  ...[-0.33, 0.33].flatMap(z => [[C(0.012, 0.012, 0.2, 8).rotateZ(PI / 2), STEEL, 0, 0.055, z], [B(0.05, 0.045, 0.06), STEEL, 0, 0.085, z], ...[-1, 1].map(s => [C(0.036, 0.036, 0.045, 14).rotateZ(PI / 2), c, s * 0.1, 0.036, z])])]);
// What you see of yourself, sat on one: your knees, and your boots on its nose.
const legs = () => solid([-1, 1].flatMap(s => [[B(0.1, 0.09, 0.27), 0x5a3d28, s * 0.09, 0.17, 0.42, 0, s * 0.12], [C(0.056, 0.05, 0.4, 10), 0x3c5273, s * 0.13, 0.32, 0.3, -0.5], [C(0.075, 0.06, 0.42, 10), 0x3c5273, s * 0.13, 0.38, 0.06, 1.05]]));

export function steps(D) {
  const { S, V, clamp, lerp, ease, height, sound, input, b, state } = D, K = handy(D), ppl = people(D, K, FOLK), { talk, murmur, folk, face, read, listPaper } = ppl, SKIN = { sleeve: 0x2f56a8 }, H = window.hobbyTowns, { cup, top, chains } = HOBBY, BALL = H.meshes.cup.ball, UP = V(cup.ball.x, cup.ball.y, cup.ball.z), DOWN = V(cup.lain.x, cup.y + cup.ball.r * 0.96, cup.lain.z);
  const stand = about => { H.set('cup', { whole: false, going: false }); for (const k of ['top', 'chains']) H.set(k, { whole: true, going: true }); H.folk(about); S.later(() => H.folk(true)); };
  const held = (hour, wind = 5, sky = 'fair') => { stand(false); D.dress(state.build, { who: COAT, mark: null }); D.host.month(MAR); D.clock(hour); D.sky(sky, { wind }); state.weather.wet = 0; D.show('none'); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a62, 0.45)); };
  const creak = (k = 0.6) => sound.creak?.(k);
  const square = () => set(D, K, { x: -40, z: -8.6 }, { exact: true, yaw: PI });
  const wim = () => { const J = cup.folk.judge, F = folk('Wim', J.x, J.z, J.a, { sit: 1, seat: 0.44 }); F.y = J.y; return F; };

  // ---- The island yours: to ride about on between one thing and the next, to where you are going; as far as the telephone, after; and then as long as you like. ----
  const off = dayoff(D, K, ppl, held);
  const roam = function* (run, hour, jobs, list = W.doing) { island(D, { jobs: () => [...jobs(), ...list === W.doing ? off.jobs() : []], list: () => list, shop: W.shop, book: W.book, bridge: false }); stand(true); state.weather.wet = 0; yield* D.free(function* () { yield* run(); D.goal(null); }, { hour, month: MAR }); yield* S.fade(1, 0.5); };
  // Somewhere to be, whenever you get there.
  const going = (id, w, to, r, hour, says = () => { if (w.say) S.say(w.say, 5); }) => roam(function* () { D.goal(w.goal, to); S.par((function* () { yield* S.wait(1.2); says(); })()); yield* D.reach(to, r); }, hour, () => [{ id, group: 'Story', title: w.goal, note: w.note, at: to }], w.doing ?? W.day);
  function* come() { const g = train(); D.place(g.x, g.z, g.face); yield* going('come', W.come, { x: -39, z: -5 }, 7, 9.6); }
  function* east() { const T = chains.tee; D.place(-36, -3, 0.2); yield* going('east', W.east, { x: T.x, z: T.z }, 12, 10.6, () => off.told('cups')); }
  function* up() { const w = top.wheel.stand; D.place(HALFWAY.x, HALFWAY.z, HALFWAY.face); yield* going('up', W.up, { x: w.x, z: w.z + 2 }, 12, 13.6); }

  // ---- Off the train, and across to where the noise ought to be coming from. In its own puddle the ball is still where it belongs. ----
  function* change() {
    held(9.8); const Q = water(D, { month: MAR, sides: { here: { name: '', look: 0, sky: 'fair', wind: 5, hour: 9.8, wet: 0, air: [0.5, 0.6, 0.76, 0.92], leaf: null }, there: { look: 4 } } }); Q.set({ as: COAT, tools: false, hour: 9.8, month: MAR }); D.show('none'); Q.hole(NOW); Q.mirrored({ x: cup.at[0], z: cup.at[1] });
    BALL.traverse(m => m.layers.disable(MIRROR)); S.later(() => BALL.traverse(m => m.layers.enable(MIRROR))); { const ghost = BALL.clone(true); ghost.position.copy(UP); ghost.rotation.set(0, 0, 0); ghost.traverse(m => m.layers.set(MIRROR)); S.add(ghost); }
    const q = square(), W0 = wim(), e = q.at(0.4, 0), g = { x: e.x, z: e.z }, d = q.at(-0.9, 2.1), m = q.at(1.5, 2.3), cast = { Wim: W0 }, you = folk('You', e.x, e.z, q.yaw), mid = V(-40.4, cup.y + 2.4, -18); you.see(mid); W0.see(face(you)); K.lean(q.v(-1.7, 0, -0.6), q.yaw + 0.5, 0.05);
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); { const eye = V(-41.6, cup.y + 5.2, 5), to = V(-40.6, cup.y + 4.8, -20); S.par(S.shot([eye, to, 52], [eye.clone().lerp(to, 0.2), to, 50], 7)); } yield* S.wait(5.4); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E = D.eyes({ ...g, face: q.yaw, h: 1.6, pitch: 0.06, turn: [1.5, 0.8], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); W0.see(E.at); yield* K.turn(E, DOWN, 0.01, 54); yield* S.fade(0, 0.4); yield* S.wait(0.4); yield* S.line(W.what[0]); yield* K.turn(E, face(W0), 0.8, 26); yield* talk(E, cast, W.what[1], { stay: true }); yield* K.turn(E, UP, 0.8, 50); yield* S.wait(0.4); yield* talk(E, cast, W.what[2], { stay: true });
    yield* K.turn(E, V(NOW.x, cup.y, NOW.z), 0.7, 54); yield* S.press(W.look); E.still = true; yield* Q.move(E, { x: NOW.x + 0.1, z: NOW.z + 2.6, y: cup.y + 1.15 }, V(NOW.x, cup.y - 0.4, NOW.z - 0.7), 1.3, 52); yield* S.wait(1); for (const l of W.there) { if (l.startsWith('Wim')) murmur('Wim', l.slice(5)); yield* S.line(l); } yield* S.wait(0.4);
    yield* Q.move(E, { ...g, y: cup.y + 1.6 }, face(W0), 1, 26); E.still = false; yield* talk(E, cast, W.who, { stay: true }); yield* S.wait(0.3); yield* talk(E, cast, W.when, { stay: true }); E.fov = 54;
    // And nothing on the list for it.
    const d0 = q.at(4.4, -1.6), m0 = q.at(5.4, -2.0), dee = folk('Dee', d0.x, d0.z, 0), mo = folk('Mo', m0.x, m0.z, 0); Object.assign(cast, { Dee: dee, Mo: mo }); S.par(mo.walk(m.x, m.z, 1.6)); S.par(dee.walk(d.x, d.z, 1.6)); yield* K.turn(E, V(d.x, cup.y + 1.5, d.z), 0.8, 54); yield* S.wait(2); for (const F of [dee, mo]) { F.want.face = D.toward(F.want.x, F.want.z, e.x, e.z); F.see(E.at); }
    yield* talk(E, cast, W.blank); yield* S.press(W.list); yield* read(E, arm, listPaper(3)); yield* talk(E, cast, W.off); yield* S.wait(0.3);
    const o = S.add(hexKey()); let up = 0, mine = true; S.par((function* () { while (mine) { up = Math.min(1, up + (yield) / 0.5); const p = E.p(0.14, lerp(-0.5, -0.15, ease(up)), 0.44); o.position.copy(p); o.quaternion.copy(D.camera.quaternion); arm.grip(p, E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.8); } })());
    yield* K.turn(E, face(dee), 0.6, 52); yield* talk(E, cast, W.key); dee.do('give'); yield* S.press(W.give); mine = false; arm.hide(); yield* K.pass(o, o.position.clone(), dee, { secs: 0.6 }); sound.tock?.(0.7); o.visible = false; yield* talk(E, cast, W.rule); yield* S.fade(1, 0.6);
  }

  // ---- Chains. You aim it by looking, and it drops and drifts left a little, as they do; each one that misses, the next is let off a bit more. ----
  function* throws() {
    held(12.2); const T = chains.tee, G = chains.basket, L = chains.lift, e = { x: lerp(T.x, G.x, 0.12), z: lerp(T.z, G.z, 0.12) }, f = D.toward(e.x, e.z, G.x, G.z), side = [Math.cos(f), -Math.sin(f)], mo = folk('Mo', e.x + side[0] * 1.5 + Math.sin(f) * 1.6, e.z + side[1] * 1.5 + Math.cos(f) * 1.6, f + PI), cast = { Mo: mo };
    const gate = V(L.x, L.low + 2.4, L.z), E = D.eyes({ ...e, face: f, h: 1.6, pitch: 0, turn: [1.1, 0.6], fov: 54 }), arm = K.hand(SKIN), aim = V(G.x, height(G.x, G.z) + 0.95, G.z); K.eyes(E, 0.6); mo.see(gate); S.dark = 1; yield* S.fade(0, 0.7);
    creak(0.7); yield* K.turn(E, gate, 0.8, 34); yield* S.line(W.link[0]); mo.see(E.at); yield* talk(E, cast, W.link[1]); mo.see(E.at); yield* talk(E, cast, W.disc); yield* S.wait(0.2); yield* K.turn(E, aim.clone().add(V(0, 0.5, 0)), 0.7, 46); mo.see(aim);
    const dot = document.createElement('div'); dot.style.cssText = 'position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #0007;pointer-events:none'; S.root.append(dot); S.later(() => dot.remove());
    const hues = [0xe05a3a, 0x3f8fb4, 0xe3b23c, 0xa78bfa]; let miss = 0;
    for (;;) {
      const o = S.add(disc(hues[miss % 4])); S.hint(`<b>${input.using === 'touch' ? 'Drag' : input.word('stick')}</b>Aim &nbsp; ${S.btn('go', W.throw)}`); dot.style.opacity = 0.9; yield;
      for (;;) { yield; const p = E.p(0.2, -0.17, 0.44); o.position.copy(p); o.quaternion.copy(D.camera.quaternion); o.rotateX(0.25); arm.grip(E.p(0.25, -0.19, 0.4), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.8); if (input.press) break; }
      S.hint(); dot.style.opacity = 0; E.still = true; arm.hide(); sound.whoosh?.(); const from = o.position.clone(), far = Math.hypot(aim.x - from.x, aim.z - from.z), run = E.f.clone().multiplyScalar(1 / Math.hypot(E.f.x, E.f.z)), r = E.r.clone(), a = E.at.clone(), at = k => a.clone().addScaledVector(run, far * k).addScaledVector(r, 0.25 * (1 - k) - 0.35 * k * k).add(V(0, -0.55 * k * k, 0));
      const end = at(1), wide = Math.hypot(end.x - aim.x, end.z - aim.z), good = wide < 0.42 + 0.3 * miss && Math.abs(end.y - aim.y) < 0.5 + 0.3 * miss;
      for (let t = 0, n = good ? 1 : 1.25; t < 0.85 * n;) { t += yield; const k = t / 0.85, p = at(k); if (good) p.lerp(aim, ease(clamp(k)) ** 2); p.y = Math.max(p.y, height(p.x, p.z) + 0.03); o.position.copy(p); o.rotation.set(0.08, t * 26, 0.12 * k); }
      if (good) { sound.clank(); for (let i = 0; i < 6; i++) sound.tone({ type: 'triangle', freq: 1700 + 260 * (i * 7 % 5), len: 0.12, vol: 0.05, at: i * 0.05 }); input.rumble(0.7, 0.5, 160); o.position.copy(aim).y -= 0.36; o.rotation.set(0.2, 0, 0.1); break; }
      sound.tock?.(0.6); for (let t = 0, y = o.position.y; t < 0.3;) { t += yield; const g = height(o.position.x, o.position.z) + 0.03; o.position.y = lerp(y, g, clamp(t / 0.3) ** 2); } mo.do('shrug'); murmur('Mo', W.miss[miss % 3].slice(4)); yield* S.line(W.miss[miss % 3]); if (miss++ === 1) { E.at.x = lerp(E.at.x, G.x, 0.35); E.at.z = lerp(E.at.z, G.z, 0.35); E.at.y = height(E.at.x, E.at.z) + 1.6; yield* K.turn(E, aim.clone().add(V(0, 0.4, 0)), 0.5, 48); } E.still = false;
    }
    mo.do('wave'); yield* S.wait(0.5); mo.see(E.at); yield* talk(E, cast, W.in); yield* S.fade(1, 0.6);
  }

  // ---- Topmount: a few seconds of the long road sat on a board behind Dee, and then Dee has you up and the board is yours. Off the side is only grass. (It was 39 s and 380 yards; Finn, 2027-01-01: "make the butt [riding] section shorter".) ----
  function* sits() {
    held(14.6, 4); const w = top.wheel, s = w.stand, hub = V(w.x, w.y + w.hub, w.z + 0.6), dee = folk('Dee', s.x + 1.15, s.z + 0.1, PI + 0.9), cast = { Dee: dee }; dee.y = s.y; let E = D.eyes({ x: s.x - 0.2, z: s.z + 0.75, face: PI, h: 1.6, pitch: 0.2, turn: [1.3, 0.7], fov: 60 }); E.at.y = s.y + 1.6; K.eyes(E, 0.6); dee.see(hub);
    let ticks = true; S.par((function* () { while (ticks) { sound.tock?.(0.35); yield* S.wait(0.9); } })()); S.dark = 1; yield* S.fade(0, 0.7); yield* S.wait(0.6); yield* K.turn(E, hub, 0.5, 58); yield* S.wait(1); yield* S.line(W.ball[0]); dee.see(E.at); yield* talk(E, cast, W.ball.slice(1)); yield* S.fade(1, 0.45); ticks = false; E.shut = true;
    const p = PATHS.find(q => q.name === 'Long Spoke Road').pts, way = D.spread(Array.from({ length: SAT }, (_, i) => [p[2 * i], p[2 * i + 1]]), 1), n = way.length - 3, at = (q, u = 0) => { const i = clamp(Math.floor(q), 2, n - 3), k = q - i, a = way[i], c = way[i + 1], g = way[i - 2], h = way[i + 3], x0 = g[0], z0 = g[1], head = Math.atan2(h[0] - x0, h[1] - z0); return { x: lerp(a[0], c[0], k) - Math.cos(head) * u, z: lerp(a[1], c[1], k) + Math.sin(head) * u, head }; };
    const mine = S.add(longboard(0xe08a3c)), hers = S.add(longboard(0x2f8a86)), me = S.add(legs()); dee.want.sit = 1; dee.want.seat = 0.13; dee.want.feet = [0.02, 0.5]; dee.want.glide = true; dee.want.talk = false;
    // Sat down, your own knees are most of what you see, so the board under them takes the road's shape and not each seam in it (Finn, 2026-12-30: "your knees bounce a little too much"):
    // its tip follows the ground over EVEN metres of road, its height is the ground's under its middle and both ends, and the eye's own shake is a seventh of what it was. (Sizes: guesses.)
    const EVEN = 1.5, mineAt = {}, hersAt = {};
    let q = 3, v = 2.5, u = 0, lean = 0, sway = 0, said = 0, off = 0; const o = at(q); E = D.eyes({ x: o.x, z: o.z, face: o.head, h: 0.86, pitch: -0.12, fov: 66 }); E.still = true; const lay = (g, q, u, tilt, m) => { const c = at(q, u), a = height(c.x + Math.sin(c.head) * 0.4, c.z + Math.cos(c.head) * 0.4), z = height(c.x - Math.sin(c.head) * 0.4, c.z - Math.cos(c.head) * 0.4), y = (2 * height(c.x, c.z) + a + z) / 4, p0 = -Math.atan2(a - z, 0.8), k = m.q == null ? 1 : 1 - Math.exp(-Math.abs(q - m.q) / EVEN), p = m.p = (m.p ?? p0) + (p0 - (m.p ?? p0)) * k; m.q = q; g.position.set(c.x, y, c.z); g.rotation.set(p, c.head, tilt, 'YXZ'); return { ...c, y }; };
    const show = () => { const c = lay(mine, q, u, lean * 0.14, mineAt); me.position.copy(mine.position); me.rotation.copy(mine.rotation); b.x = c.x; b.z = c.z; E.at.set(c.x - Math.sin(c.head) * 0.12, c.y + 0.86 + 0.0006 * Math.sin(q * 5) * v, c.z - Math.cos(c.head) * 0.12); const to = at(q + 7, u * 0.7); E.yaw = c.head + D.wrap(Math.atan2(to.x - c.x, to.z - c.z) - c.head) * 0.6; E.pitch = -0.13; E.fov = 62 + v; E.see(); D.camera.rotateZ(-lean * 0.07); const g = Math.min(n - 3, q + 5.5 + 0.35 * v), f = lay(hers, g, 0.5 * Math.sin(g * 0.05), sway, hersAt); Object.assign(dee.want, { x: f.x, z: f.z, face: f.head }); dee.y = f.y; dee.see(null); D.host.updateTiles?.(c.x, c.z); };
    show(); D.input.using === 'touch' ? S.hint(`<b>Drag</b>${W.lean}`) : S.hint(`<b>${input.word('stick')}</b>${W.lean}`); S.par(S.fade(0, 0.6)); let t = 0, roll = 0;
    while (q < n - 12) {
      const dt = yield; t += dt; const x = input.using === 'touch' ? clamp((D.drag.x ||= 0) / 40, -1, 1) : clamp(input.stick.x + input.look.x, -1, 1); if (input.using === 'touch') D.drag.x *= Math.exp(-dt * 4); lean += (x - lean) * Math.min(1, dt * 6);
      const i = Math.floor(q), bend = D.wrap(at(i + 4).head - at(i).head) / 4, left = n - 12 - q; v = Math.min(clamp(v + 1.1 * dt, 0, 10.4), Math.sqrt(2 * 2.2 * Math.max(0.1, left)) + 0.4); sway += (clamp(-bend * v * 0.8, -0.25, 0.25) - sway) * Math.min(1, dt * 4);
      u += (lean * 2.3 * Math.min(1, v / 5) + bend * v * v * 0.42) * dt; q += v * dt; roll += v * dt; if (roll > 2.2) { roll = 0; sound.tone({ noise: true, freq: 420 + 40 * v, len: 0.24, vol: 0.012 + 0.004 * v }); }
      if (t > 4) S.hint(); if (!said && t > 1.5) { said = 1; S.par((function* () { for (const l of W.stop) { if (l.startsWith('Dee')) murmur('Dee', l.slice(5)); yield* S.line(l); } })()); }
      if (Math.abs(u) > 2.7) { off++; sound.tone({ noise: true, freq: 700, len: 0.5, vol: 0.1 }); input.rumble(0.8, 0.5, 260); murmur('Dee', W.grass.slice(5)); S.say(W.grass, 1.8); for (let s = 0; s < 0.7;) { const d = yield; s += d; v *= 1 - 2.4 * d; q += v * d; u += Math.sign(u) * 0.6 * d; show(); } yield* S.cut(() => { u = 0; v = 3; lean = 0; mineAt.q = null; show(); }, 0.3); }
      show(); D.sat = { u, bend, v, off };
    }
    S.hint(); for (let s = 0; s < 0.6;) { s += yield; v = Math.max(0, v - 4 * 0.016); show(); }
    // Pulled up, and Dee has got up already. The rest of it is ridden stood up (dayoff.js).
    yield* S.fade(1, 0.35); me.visible = false; const c = at(q), g = at(q + 2.4, 0.4); D.clock(14.9); Object.assign(dee.want, { sit: null, glide: false, x: g.x, z: g.z, face: g.head + PI }); dee.y = null; hers.position.set(g.x + 0.7 * Math.cos(g.head), height(g.x, g.z), g.z - 0.7 * Math.sin(g.head)); E.shut = false; E.still = false; E.at.set(c.x, height(c.x, c.z) + 1.6, c.z); E.yaw = c.head; E.fov = 50; E.face(c.head, 0); K.eyes(E, 0.6); dee.see(E.at); yield* S.fade(0, 0.45); yield* talk(E, { Dee: dee }, [...W.stand, ...DAYOFF.yours]); yield* S.press(W.board); sound.pickup?.(); yourBoard(state, 'downhill'); yield* talk(E, { Dee: dee }, W.further); yield* S.fade(1, 0.6);
  }

  // ---- Ten past four. ----
  function* four() {
    held(16.05, 5, 'broken'); D.sunset('rose'); const q = square(), W0 = wim(), e = q.at(0.4, 0), d = q.at(-0.9, 2.1), m = q.at(1.5, 2.3), dee = folk('Dee', d.x, d.z, q.yaw + PI), mo = folk('Mo', m.x, m.z, q.yaw + PI), cast = { Wim: W0, Dee: dee, Mo: mo }, E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: 0.06, turn: [1.5, 0.8], fov: 54 }), arm = K.hand(SKIN);
    for (const F of [dee, mo]) { F.want.face = D.toward(F.want.x, F.want.z, e.x, e.z); F.see(E.at); } W0.see(E.at); K.eyes(E, 0.6); S.dark = 1; K.turn(E, face(W0), 0.01, 26); E.fov = 26; yield* S.fade(0, 0.6); yield* K.turn(E, face(W0), 0.5, 26); yield* talk(E, cast, W.mended, { stay: true }); yield* S.wait(0.5);
    const card = paper(0.36, 0.45, { px: 420, bg: '#f7f1e0', ink: '#23211e' }); card.material.side = THREE.DoubleSide; card.draw([[W.card, 210, 400, 400, { weight: 700, align: 'center' }]]); S.add(card); W0.want.hands = [[-0.13, 1.2, 0.36], [0.13, 1.2, 0.36]]; S.later(() => S.drop(card)); S.par((function* () { for (;;) { const a = W0.want.face; card.position.set(W0.want.x + Math.sin(a) * 0.4, W0.want.y + 1.42, W0.want.z + Math.cos(a) * 0.4); card.lookAt(E.at); yield; } })());
    sound.tock?.(0.9); yield* S.wait(1.1); yield* talk(E, cast, W.four, { stay: true }); yield* S.wait(0.2);
    sound.horn?.(0.6); yield* S.wait(0.8);
    const o = S.add(hexKey()); dee.do('give'); yield* K.turn(E, face(dee), 0.6, 52); murmur('Dee', W.back[0].slice(5)); yield* S.line(W.back[0]); yield* K.pass(o, dee, E.p(0.14, -0.2, 0.46), { secs: 0.7 }); arm.grip(o.position.clone(), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.8); yield* S.line(W.back[1]); o.visible = false; arm.hide(); sound.horn?.(0.3); yield* S.wait(0.6); yield* talk(E, cast, W.train); note('hobbyday'); yield* S.fade(1, 0.8);
  }

  function* rest() { const p = D.P.phone; D.place(-36, -3, 0.2); yield* roam(function* () { S.par(off.missed(16.4)); D.goal(W.goal, p); S.par((function* () { yield* S.wait(1); S.say(W.say, 4); if (!noted('stood')) return; yield* S.wait(5); off.told('stood'); })()); yield* D.taken(p, W.at, 5); }, 16.4, () => [{ id: 'ring', group: 'Story', title: W.goal, note: W.note, at: p }]); }
  function* ring() { held(17.4, 3, 'broken'); D.sunset('rose'); const { ear, up } = yield* phoneBox(D, K, { murmur, folk }, { ring: 'Ring Hal', skin: SKIN }); yield* ear(W.hello); yield* S.wait(0.6); yield* ear(W.pim); yield* S.wait(0.3); yield* ear(W.saturday); yield* S.wait(0.5); yield* ear(W.so); yield* S.press('Hang up'); sound.tock(0.4); up(); yield* S.fade(1, 0.8); }
  function* after() { const H1 = W.home; outOf(D); yield* roam(function* () { S.par(off.missed(9.5)); S.par((function* () { yield* S.wait(1); S.say(H1.say, 5); })()); yield* board(D, H1); }, 9.5, () => [{ id: 'train', group: 'Story', title: H1.goal, note: H1.note, at: platform() }]); }
  return [{ id: 'come', run: come }, { id: 'change', run: change }, { id: 'cups', run: () => off.cups(10.3) }, { id: 'east', run: east }, { id: 'throws', run: throws }, { id: 'up', run: up }, { id: 'sits', run: sits }, { id: 'stands', run: () => off.stands(15.1, { hour: 15.84, words: W.late }) }, { id: 'four', run: four }, { id: 'rest', run: rest }, { id: 'ring', run: ring }, { id: 'after', run: after }];
}
