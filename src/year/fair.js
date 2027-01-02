// Story mode on High Flange in May (docs/story-islands.md). The Hobby Fair is on and there isn't one: the ball off Big Cup's statue came down in November and lies in the square in its own puddle, and Topmount's wheel and
// Chains' lift have stopped (hobbyTown.js set()). Mending the ball dries its puddle, so you go in first: November, the day it fell; and in the dent it made, the May before, with the whole fair going and Wren at it.
// Then home by both of them before they dry, and the 4:10 pulls the ball back up. All the words are in words.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { lantern } from '../momentThings.js';
import { solid, C, B } from '../second/solid.js';
import { trainMesh } from '../trains.js';
import { VIA, alongVia } from '../viaduct.js';
import { HOBBY } from '../hobbyTowns.js';
import { FOLK } from '../hobbyTown.js';
import { BELOW } from '../looks.js';
import { STATION } from '../venues.js';
import { PATHS } from '../world.js';
import { routeBetween } from '../riders.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { water, SOMEBODY, BIKE } from '../water/kit.js';
import { beside } from './dayoff.js';
import { best } from './best.js';
import { people, yours as island, three, board, note, noted, envelope, COAT, PEOPLE } from './kit.js';
import { give } from './tools.js';
import { FAIR as W, LEAVE4 } from './words.js';

const PI = Math.PI, MAY = 2.6, IRON = 0x3a4046, STEEL = 0xaab2b8;
const DEES = normalise({ ...buildFor('antelope') });
// The two puddles by the ball: the one it lies in (NOW), south of it; and the one its dent fills with the night it falls (DENT), west of it.
export const NOW = { x: -40.4, z: -14.8, heading: PI, a: 2.3, b: 2.1 }, DENT = { x: -46.2, z: -20, heading: -PI / 2, a: 1.9, b: 1.6 };
// Where the ball is in a puddle's picture, whatever it is doing above: on its spike (the month the puddle leads to is before it fell), or where it lies. The rest of the town is in the picture as it stands.
export function ballBelow(D, up = true) {
  const { cup } = HOBBY, B = window.hobbyTowns.meshes.cup.ball, at = B.position.clone(), turn = B.rotation.clone();
  BELOW.turn = (on, pool) => {
    if (!pool) return;
    if (!on) { B.position.copy(at); B.rotation.copy(turn); }
    else { at.copy(B.position); turn.copy(B.rotation); if (up) { B.position.set(cup.ball.x, cup.ball.y, cup.ball.z); B.rotation.set(0, 0, 0); } else { B.position.set(cup.lain.x, cup.y + cup.ball.r * 0.96, cup.lain.z); B.rotation.set(0.5, 0.4, 2.1); } }
    B.updateMatrixWorld(true);
  };
  D.S.later(() => { BELOW.turn = null; });
}
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D, second = false) {
  const { S, V, clamp, lerp, ease, height, sound, input, b, state } = D, K = handy(D), { talk, murmur, folk, face, read } = people(D, K, FOLK), SKIN = { sleeve: 0x2f56a8 }, H = window.hobbyTowns, { cup, top, chains } = HOBBY, M = H.meshes;
  // How the three towns stand; and all of it as it was when the step is over.
  const stand = (ball, wheel, lift, about = false) => { H.set('cup', { whole: ball, going: ball }); H.set('top', { whole: wheel, going: wheel }); H.set('chains', { whole: lift, going: lift }); H.folk(about); S.later(() => H.folk(true)); };
  const fill = (sky, ground, k) => S.add(new THREE.HemisphereLight(sky, ground, k));
  const held = (hour, sky = 'fair') => { D.dress(state.build, { who: COAT, mark: null }); D.host.month(MAY); D.clock(hour); D.sky(sky, { wind: 4 }); state.weather.wet = 0; fill(0xfff1dc, 0x8a7a62, 0.45); };
  const HERE = { name: 'May', look: 0, sky: 'fair', wind: 4, hour: 15.4, wet: 0, air: [0.5, 0.62, 0.8, 0.92], leaf: null, flip: false, leads: 'there' };
  const NOV = { name: W.month, look: 3, sky: 'rain', wind: 9, hour: 17.2, sunset: null, wet: 1, air: [0.2, 0.22, 0.3, 0.94], leaf: null, flip: false, leads: 'before' };
  const LAST = { name: W.last, look: 5, sky: 'fair', wind: 4, hour: 13, sunset: null, wet: 0.1, air: [0.42, 0.66, 0.92, 0.94], leaf: null, flip: false, leads: 'there' };
  const sides = () => ({ here: { ...HERE }, there: { ...NOV }, before: { ...LAST } });
  const BALL = M.cup.ball, UP = V(cup.ball.x, cup.ball.y, cup.ball.z), DOWN = V(cup.lain.x, cup.y + cup.ball.r * 0.96, cup.lain.z);
  // Bunting between the lamps of the square, and people about at it.
  const flags = () => { const L = cup.lamps, hues = [0xc8402f, 0xe3b23c, 0x2f6f8f, 0xf0ece0, 0x5d8f5a], parts = []; L.forEach((l, i) => { const n = L[(i + 3) % L.length]; for (let k = 1; k < 14; k++) { const t = k / 14, x = lerp(l.x, n.x, t), z = lerp(l.z, n.z, t), y = cup.y + 3.6 - 3.2 * t * (1 - t); parts.push([new THREE.ConeGeometry(0.13, 0.3, 3).rotateX(PI), hues[(i + k) % 5], x, y, z]); } }); return S.add(solid(parts)); };
  const crowd = (n = 10) => { const names = ['Dot', 'Walt', 'Ines', 'Edie', 'Otto', 'Tove', 'Nell', 'Wendell', 'Bo', 'Junie']; return names.slice(0, n).map((name, i) => { const a = [0.5, 0.9, 1.25, 2.0, 2.45, -0.75, -1.1, -2.0, -2.4, 0.15][i], r = 7.4 + (i % 3) * 0.9, x = cup.at[0] + Math.sin(a) * r, z = cup.at[1] + Math.cos(a) * r, F = folk(name, x, z, a + PI + (i % 2 ? 0.7 : -0.7)); if (i % 3 === 0) F.want.talk = true; return F; }); };
  const spokes = PATHS.find(p => p.name === 'Long Spoke Road').pts, long = Array.from({ length: spokes.length / 2 }, (_, i) => [spokes[2 * i], spokes[2 * i + 1]]);
  const square = () => set(D, K, { x: -40, z: -8.6 }, { exact: true, yaw: PI });      // (at its south edge, looking at the ball)

  // ---- Off the train, and across to where the noise ought to be coming from. ----
  function* axle() {
    held(9.8); stand(false, false, false); D.show('none'); state.weather.wet = 0; flags(); const q = square(), Q = water(D, { month: MAY, sides: sides() }); Q.set({ as: COAT, tools: false, hour: 9.8, month: MAY }); Q.hole(NOW); Q.mirrored(cup.at ? { x: cup.at[0], z: cup.at[1] } : NOW); D.show('none');
    // In the water it is still where it belongs.
    ballBelow(D);
    const J = cup.folk.judge, wim = folk('Wim', J.x, J.z, J.a, { sit: 1, seat: 0.44, y: J.y }), e = q.at(0.4, 0), E0 = { x: e.x, z: e.z }, cast = { Wim: wim }; wim.y = J.y; const you = folk('You', e.x, e.z, q.yaw), mid = V(-40.4, cup.y + 2.4, -18); you.see(mid); wim.see(face(you));
    K.lean(q.v(-1.4, 0, -0.6), q.yaw + 0.5, 0.05); S.wide(true); S.dark = 1; S.title(W.title); S.par(S.fade(0, 1.2)); { const eye = V(-41.6, cup.y + 5.2, 5), to = V(-40.6, cup.y + 4.8, -20); S.par(S.shot([eye, to, 52], [eye.clone().lerp(to, 0.2), to, 50], 7)); } yield* S.wait(3.6); S.title(''); yield* S.wait(1.6); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E = D.eyes({ ...E0, face: q.yaw, h: 1.6, pitch: 0.06, turn: [1.5, 0.8], fov: 56 }); K.eyes(E, 0.6); wim.see(E.at); yield* S.fade(0, 0.4); yield* S.wait(0.5); yield* S.line(W.where[0]); yield* K.turn(E, face(wim), 0.8, 26); yield* talk(E, cast, W.where[1], { stay: true }); yield* K.turn(E, DOWN, 0.7, 56); yield* S.wait(0.5); yield* K.turn(E, face(wim), 0.7, 26); yield* talk(E, cast, W.ball[1], { stay: true }); yield* K.turn(E, UP, 0.9, 50); yield* S.wait(0.7);
    const at = V(NOW.x, cup.y, NOW.z); yield* K.turn(E, at, 0.7, 54); yield* S.press(W.look); E.still = true; yield* Q.move(E, { x: NOW.x + 0.1, z: NOW.z + 2.6, y: cup.y + 1.15 }, V(NOW.x, cup.y - 0.4, NOW.z + 0.5), 1.3, 52); yield* S.wait(1); yield* S.line(W.there[0]); murmur('Wim', W.there[1]); yield* S.line(W.there[1]); yield* S.wait(0.5);
    yield* Q.move(E, { ...E0, y: cup.y + 1.6 }, face(wim), 1, 26); E.still = false; E.fov = 54;
    const d0 = q.at(4.4, -1.6), m0 = q.at(5.4, -2.0), d1 = q.at(1.7, 1.9), m1 = q.at(2.6, 1.2), dee = folk('Dee', d0.x, d0.z, 0), mo = folk('Mo', m0.x, m0.z, 0); Object.assign(cast, { Dee: dee, Mo: mo }); S.par(mo.walk(m1.x, m1.z, 1.5)); S.par(dee.walk(d1.x, d1.z, 1.5)); yield* K.turn(E, V(d1.x, cup.y + 1.5, d1.z), 0.8); yield* S.wait(1.6); for (const F of [dee, mo]) { F.want.face = D.toward(F.want.x, F.want.z, e.x, e.z); F.see(E.at); } yield* talk(E, cast, W.more); yield* S.fade(1, 0.6);
  }

  // ---- The wheel and the lift, in either order; and whatever else there is to do. ----
  const roam = function* (run, hour, words) {
    const jobs = () => ['top', 'chains'].filter(k => !noted(`fair-${k}`)).map(k => ({ id: k, group: 'Story', title: W.goals[k], note: W.notes[k], at: spots[k] })).concat(noted('fair-top') && noted('fair-chains') && !noted('fair-ball') ? [{ id: 'ball', group: 'Story', title: W.goals.ball, note: W.notes.ball, at: spots.ball }] : []);
    const off = noted('fair-top') ? beside(D) : null;      // (Dee is at the wheel till then)
    island(D, { jobs: () => [...jobs(), ...off?.jobs() ?? []], list: () => words, shop: noted('fair-ball') ? W.open : W.shop, book: W.book, bridge: false }); stand(!!noted('fair-ball'), !!noted('fair-top'), !!noted('fair-chains'), true); yield* D.free(function* () { if (off) S.par(off.missed(hour)); yield* run(); }, { hour, month: MAY });
  };
  const spots = { top: { x: top.wheel.x, z: top.wheel.z + 9.4 }, chains: { x: chains.lift.x + chains.lift.u[0] * 4.6, z: chains.lift.z + chains.lift.u[1] * 4.6 }, ball: { x: NOW.x, z: NOW.z + 5.5 } };
  function* towns() {
    D.place(-36, -3, 0.2); yield* roam(function* () {
      flags(); hoist(); water(D).hole(NOW);      // (all three are there in the scenes on either side of this. Riding about, the puddle is as dry as May is; `asked` fills it)
      const w = top.wheel.stand, dee = noted('fair-top') ? null : folk('Dee', w.x + 1.1, w.z + 0.2, PI + 0.4); if (dee) { dee.y = w.y; dee.see(V(top.wheel.x, w.y + 1.6, top.wheel.z)); }
      const mo = noted('fair-chains') ? null : folk('Mo', chains.lift.x, chains.lift.z, 0), lift = chains.lift; if (mo) mo.y = lerp(lift.low, lift.high, 0.42);
      const offs = {}; for (const k of ['top', 'chains']) if (!noted(`fair-${k}`)) offs[k] = D.offer(spots[k], W.take[k], () => { pick = k; }, 5);
      let pick = null; const left = () => ['top', 'chains'].filter(k => !noted(`fair-${k}`));
      while (left().length) {
        const near = left().sort((p, q) => Math.hypot(spots[p].x - D.me().x, spots[p].z - D.me().z) - Math.hypot(spots[q].x - D.me().x, spots[q].z - D.me().z))[0]; D.goal(W.goals[near], spots[near], `${2 - left().length} of 2`);
        if (pick && !noted(`fair-${pick}`)) { const k = pick; pick = null; const F = k === 'top' ? dee : mo; yield* D.aside(function* () { yield* (k === 'top' ? wheel : lifted)(F); note(`fair-${k}`); offs[k](); yield* S.fade(1, 0.4); F.leave(); }); D.goal(null); if (k === 'top') give(state, 'press'); } else pick = null;
        yield* S.wait(0.3);
      }
      if (!noted('fair-rope')) { D.goal(W.goals.ball, spots.ball); yield* D.taken(spots.ball, W.take.ball, 7); D.goal(null); yield* D.aside(asked); note('fair-rope'); }
      yield* board(D, W.fetch);
    }, 10.4, W.list0); yield* S.fade(1, 0.5);
  }
  // With what, though? The rope is on the next island (lake.js).
  function* asked() {
    ballBelow(D);
    const w0 = state.weather.puddles ?? 0; let wet = true; S.par((function* () { while (wet) { state.weather.puddles = b.puddles = 1; b.puddleIce = false; yield; } state.weather.puddles = b.puddles = w0; })());
    const q = square(), e = q.at(0.4, 0), J = cup.folk.judge, wim = folk('Wim', J.x, J.z, J.a, { sit: 1, seat: 0.44, y: J.y }), d = q.at(1.7, 1.9), dee = folk('Dee', d.x, d.z, D.toward(d.x, d.z, e.x, e.z)), E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: 0.06, turn: [1.5, 0.8], fov: 56 }); wim.y = J.y; K.eyes(E, 0.6); fill(0xfff1dc, 0x8a7a62, 0.45);
    yield* S.fade(0, 0.4); yield* S.wait(0.3); const low = V(TOP.x + 5.2, cup.y + 4.6, TOP.z + 6); { const R = rope(0.05); R.lay(TOP, low, low.clone().add(V(0.1, -0.5, 0))); } yield* K.turn(E, low.clone().add(V(-1, 0.6, 0)), 0.7, 50); yield* S.wait(0.3); yield* talk(E, { Wim: wim, Dee: dee }, W.short, { stay: true }); yield* S.wait(0.4); yield* talk(E, { Wim: wim, Dee: dee }, W.rope, { stay: true }); const T0 = overhead(566, 11); S.par((function* () { for (;;) T0.step(yield); })()); sound.horn?.(0.6); yield* K.turn(E, V(26, 42, -40), 0.8, 40); wim.see(T0.train.position); murmur('Wim', W.train); yield* S.line(W.train); yield* S.wait(1.6); yield* S.fade(1, 0.4); wet = false; wim.leave(); dee.leave();
  }
  // The wheel: one rusty ball of the seven in its bearing, out; a good one in; and a push. (Where the balls are: hobbyTownMesh.js bigWheel.)
  function* wheel(dee) {
    const w = top.wheel, s = w.stand, G = M.top.wheel, R = w.r * 0.44 * 0.61, r = w.r * 0.44 * 0.15; M.top.group.visible = true; G.rotation.z = 0.22; G.updateMatrixWorld(true); const a = 2 * PI / 7, off = V(R * Math.cos(a), R * Math.sin(a), 0.67), at = G.localToWorld(off.clone()), hub = V(w.x, w.y + w.hub, w.z + 0.6);
    const E = D.eyes({ x: s.x - 0.2, z: s.z + 0.75, face: PI, h: 1.6, pitch: 0.2, turn: [1.3, 0.7], fov: 60 }), arm = K.hand(SKIN), cast = { Dee: dee }; E.at.y = s.y + 1.6; fill(0xfff1dc, 0x8a7a62, 0.45); Object.assign(dee.want, { x: s.x + 1.15, z: s.z + 0.1, face: PI + 0.9 }); dee.see(at); K.eyes(E, 0.6);
    const orb = (q, hue) => S.add(new THREE.Mesh(new THREE.SphereGeometry(q, 14, 10), new THREE.MeshLambertMaterial({ color: hue }))), hole = orb(r * 1.04, 0x15181a), bad = orb(r * 1.1, 0x8a4a22); hole.position.copy(at); bad.position.copy(at).z += 0.02;
    yield* S.fade(0, 0.4); yield* S.wait(0.4); yield* K.turn(E, hub, 0.7, 60); for (let i = 0; i < 3; i++) { sound.tone({ type: 'sawtooth', freq: 190 + 30 * i, to: 120, len: 0.35, vol: 0.05 }); yield* S.wait(0.45); } yield* talk(E, cast, W.heard, { stay: true });
    yield* K.choose(E, arm, [{ at: bad.position, words: W.knock }], { near: 1.4, follow: 0.6 }); for (let i = 0; i < 3; i++) { sound.clank(); input.rumble(0.5, 0.4, 70); const z = bad.position.z; for (let t = 0; t < 0.16;) { t += yield; bad.position.z = z + 0.05 * ease(clamp(t / 0.16)); } yield* S.wait(0.22); }
    { const p = bad.position.clone(), g = w.y + w.step + r; for (let t = 0; t < 2.4;) { t += yield; const y = p.y - 4.9 * t * t, n = Math.sqrt((p.y - g) / 4.9), u = t - n; if (u > 0 && !p.hit) { p.hit = true; sound.tock(0.8); } bad.position.set(p.x + 0.3 * t, u < 0 ? y : g + Math.max(0, 1.6 * u - 4.9 * u * u), p.z + 0.35 * t); bad.rotation.x += 0.12; } S.drop(bad); }
    const good = orb(r, 0xe8eef0), from = E.p(0.16, -0.24, 0.6); good.position.copy(from); sound.pickup?.(); yield* S.press(W.press); for (let t = 0; t < 0.9;) { t += yield; const k = ease(clamp(t / 0.9)); good.position.lerpVectors(from, at, k); good.position.z += 0.16 * Math.sin(k * PI); arm.grip(good.position.clone().add(V(0.03, -0.1, 0.05)), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.05, 0.8); } hole.visible = false; sound.clank(); input.rumble(0.7, 0.4, 90); arm.hide(); yield* S.wait(0.4);
    yield* S.press(W.spin); S.drop(good); S.drop(hole); sound.whoosh?.(); H.set('top', { whole: true, going: true }); yield* S.wait(1.8); dee.see(E.at); yield* talk(E, cast, W.hear);
  }
  // The lift: its chain, come apart, with Mo halfway up it.
  function* lifted(mo) {
    M.chains.group.visible = true; const L = chains.lift, u = L.u, e = { x: L.x + u[0] * 3.2, z: L.z + u[1] * 3.2 }, E = D.eyes({ ...e, face: D.toward(e.x, e.z, L.x, L.z), h: 1.6, pitch: 0.2, turn: [1.3, 0.8], fov: 56 }), arm = K.hand(SKIN), cast = { Mo: mo }; fill(0xfff1dc, 0x8a7a62, 0.45); mo.want.face = D.toward(L.x, L.z, e.x, e.z); mo.see(E.at); K.eyes(E, 0.6);
    const link = () => solid([[new THREE.TorusGeometry(0.05, 0.016, 6, 14).scale(0.7, 1.35, 1), STEEL]]), chain = n => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const l = link(); l.position.y = -i * 0.1; l.rotation.y = i % 2 * PI / 2; g.add(l); } return g; }, side = { x: -u[1], z: u[0] }, hangs = V(L.x + u[0] * 1.45 + side.x * 0.5, height(e.x, e.z) + 2.3, L.z + u[1] * 1.45 + side.z * 0.5), upper = S.add(chain(10)), lower = S.add(chain(6)); upper.position.copy(hangs); lower.position.set(hangs.x + side.x * 0.12, height(hangs.x, hangs.z) + 0.05, hangs.z + side.z * 0.12); lower.rotation.z = PI / 2;
    yield* S.fade(0, 0.4); yield* S.wait(0.4); yield* talk(E, cast, W.lift); yield* K.turn(E, lower.position.clone(), 0.7, 50); yield* K.choose(E, arm, [{ at: lower.position.clone(), words: W.chain }], { near: 1.4, follow: 0.7 });
    const a = lower.position.clone(), to = hangs.clone().add(V(0, -1.05, 0)); for (let t = 0; t < 0.9;) { t += yield; const k = ease(clamp(t / 0.9)); lower.position.lerpVectors(a, to, k); lower.rotation.z = PI / 2 * (1 - k); arm.grip(lower.position.clone(), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.02, 0.8); } sound.clank(); yield* K.turn(E, to, 0.4, 44); yield* S.press(W.pin); const pin = S.add(solid([[C(0.012, 0.012, 0.13, 8).rotateZ(PI / 2), 0xe3b23c]])); pin.position.copy(to).y += 0.05; sound.tock?.(0.7); input.rumble(0.4, 0.3, 60); arm.hide(); yield* S.wait(0.5);
    H.set('chains', { whole: true, going: true }); S.par((function* () { for (;;) { mo.y = L.floor.y; yield; } })()); S.par((function* () { for (let t = 0; t < 6;) { const dt = yield; t += dt; upper.position.y += 0.3 * dt; lower.position.y += 0.3 * dt; pin.position.y += 0.3 * dt; } })()); yield* K.turn(E, face(mo), 0.6, 56); yield* talk(E, cast, W.going, { stay: true }); mo.do('wave'); { let t = 0; while (t < 2.6) { t += yield; E.see(); } }
  }

  // ---- Everybody on the rope. It comes up a foot, and the water starts to go. ----
  const pullers = q => { const spot = [[-1.5, 1.0, 'Dee'], [1.5, 1.3, 'Mo'], [-2.7, 0.5, 'Roz'], [2.8, 0.6, 'Tilda'], [-3.9, 1.6, 'Lotte'], [4.0, 1.8, 'Gil']], out = {}; for (const [a, c, n] of spot) { const g = q.at(a, c), F = out[n] = folk(n, g.x, g.z, D.toward(g.x, g.z, DOWN.x, DOWN.z)); F.want.hands = [[-0.06, 1.05, 0.42], [0.08, 1.12, 0.36]]; F.see(DOWN); } const J = cup.folk.judge; out.Wim = folk('Wim', J.x, J.z, J.a, { sit: 1, seat: 0.44 }); out.Wim.y = J.y; return out; };
  // The rope: round the ball, over the statue's top, and down to whoever has it.
  const rope = (r = 0.022, hue = 0xd9b873) => { const g = new THREE.CylinderGeometry(r, r, 1, 6).translate(0, 0.5, 0), m = new THREE.MeshLambertMaterial({ color: hue }), legs = []; return { lay(...pts) { while (legs.length < pts.length - 1) legs.push(S.add(new THREE.Mesh(g, m))); legs.forEach((l, i) => { const p = pts[i], n = pts[i + 1]; l.visible = !!n; if (!n) return; l.position.copy(p); l.scale.y = p.distanceTo(n); l.quaternion.setFromUnitVectors(V(0, 1, 0), n.clone().sub(p).normalize()); }); } }; };
  // Everybody else's end of it: one each, from the top down to their hands, till they let go.
  const ends = cast => { const all = Object.entries(cast).filter(([n]) => n !== 'Wim').map(([, F]) => [F, rope(), V(0, 0, 0)]); return () => { for (const [F, r, h] of all) { if (F.want.hands) { F.hand(1, h); r.lay(TOP, h, V(h.x, F.want.y ?? cup.y, h.z)); } else r.lay(TOP, TOP); } }; };
  // A train over the arches behind the statue: s, how far along; v, how fast.
  const overhead = (s, v = 0) => { const train = S.add(trainMesh(false)), half = train.userData.len / 2, o = { train, half, s, v, step(dt) { o.s = Math.min(VIA.len - half - 4, o.s + o.v * dt); const [ax, az, ay] = alongVia(o.s - half + 1), [bx, bz, by] = alongVia(o.s + half - 1); train.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); train.rotation.set(-Math.atan2(by - ay, Math.hypot(bx - ax, bz - az)), Math.atan2(bx - ax, bz - az), 0, 'YXZ'); } }; o.step(0); return o; };
  const TOP = V(cup.ken.x, UP.y + 4.2, cup.ken.z);
  // What it all hangs from: a pole behind the statue with an arm over the top, and a wheel in the end of it for the ropes.
  function hoist() {
    const z = cup.ken.z - 3.4, y0 = height(cup.ken.x, z) - 0.4, y1 = TOP.y + 0.5, len = TOP.z - z, WOOD = 0x8a6236; return S.add(solid([[C(0.13, 0.19, y1 - y0, 10), WOOD, TOP.x, (y0 + y1) / 2, z], [B(0.2, 0.24, len + 0.7), WOOD, TOP.x, TOP.y + 0.42, z + len / 2], [C(0.06, 0.06, 3, 8).rotateX(0.86), WOOD, TOP.x, TOP.y - 0.62, z + 1.15],
      [new THREE.TorusGeometry(0.24, 0.07, 8, 20), IRON, TOP.x, TOP.y, TOP.z], [B(0.16, 0.5, 0.1), STEEL, TOP.x, TOP.y + 0.18, TOP.z]]));
  }
  const on = () => BALL.position.clone().add(V(0, cup.ball.r, 0));
  function* ball() {
    held(15.2); stand(false, true, true); D.show('none'); flags(); hoist(); const Q = water(D, { month: MAY, sides: sides() }); Q.set({ as: COAT, tools: false, hour: 15.2, month: MAY }); D.show('none'); const Z = Q.hole(NOW); Q.mirrored(NOW); ballBelow(D); const q = square(), cast = pullers(q), e = q.at(0, -0.9), E = D.eyes({ x: e.x, z: e.z, face: PI, h: 1.6, pitch: 0.12, turn: [1.6, 0.8], fov: 58 }), arm = K.hand(SKIN), R = rope(0.009), others = ends(cast); K.eyes(E, 0.6); let lift = 0; const home = BALL.position.clone(); S.later(() => BALL.position.copy(home));
    S.par((function* () { for (;;) { BALL.position.y = home.y + lift; R.lay(on(), TOP, E.p(0.16, -0.34, 0.7), E.p(0.3, -1.4, 0.5)); others(); yield; } })()); S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.5); yield* talk(E, cast, W.pull); yield* K.turn(E, DOWN, 0.6, 58);
    for (let n = 0; n < 3; n++) { yield* S.press(W.heave); const a = lift, z = [1, 0.78, 0.56, 0.4]; sound.creak?.(0.6); input.rumble(0.5, 0.3, 260); for (let t = 0; t < 0.7;) { t += yield; const k = ease(clamp(t / 0.7)); lift = a + 0.28 * k; Z.size(lerp(z[n], z[n + 1], k)); arm.grip(E.p(0.16, -0.3 - 0.12 * Math.sin(k * PI), 0.66), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.03, 0.9); } } arm.hide();
    cast.Mo.see(V(NOW.x, cup.y, NOW.z)); murmur('Mo', W.dry[0]); S.par(K.turn(E, V(NOW.x, cup.y, NOW.z), 0.6, 50)); yield* S.line(W.dry[0]); yield* S.line(W.dry[1]); { const a = lift; for (let t = 0; t < 0.3;) { t += yield; lift = a * (1 - clamp(t / 0.3) ** 2); } lift = 0; } sound.clank(); sound.dip?.(0, 2, 0); input.rumble(1, 0.8, 260); yield* S.wait(0.6); for (const F of Object.values(cast)) F.want.hands = undefined; yield* talk(E, cast, W.first); yield* S.fade(1, 0.6);
  }

  // ---- November. It comes down behind you, and what it leaves fills up with May. ----
  function* storm() {
    stand(false, true, true); const pole = hoist(); const Q = water(D, { month: MAY, sides: sides() }); Q.set({ as: COAT, tools: false, hour: 15.4, month: MAY }); const hole = Q.hole(NOW); Q.mirrored(NOW); ballBelow(D); fill(0xd7dcf2, 0x6a6a72, 0.5); S.dark = 1; S.par(S.fade(0, 0.8));
    // They said they'd hold it, so there they are, holding it, till you are through. (Finn, 2026-12-30: "everyone seems to vanish in that scene. It kind of feels like you're in the book".)
    const cast = pullers(square()), others = ends(cast); let here = true, said = 0; for (const F of Object.values(cast)) F.want.look = undefined; S.par((function* () { while (here) { const dt = yield; others(); said += dt; for (const n of ['Dee', 'Mo']) cast[n].see([b.x, b.y + 1.5, b.z]); if (said > 1.2 && said < 1e3) { said = 1e3; S.say(W.held, 1.8); } } })());
    const gone = () => { if (!here) return; here = false; for (const F of Object.values(cast)) F.want.hands = undefined; others(); for (const F of Object.values(cast)) F.leave(); };
    const back = Q.wash; Q.wash = (...a) => { back(...a); gone(); H.set('cup', { whole: true, going: false }); pole.visible = false; }; yield* Q.into({ way: D.spread([[-34.8, 24], [-36.2, 18], [-38.4, 11], [-40.2, 3], [-40.6, -5], [NOW.x, NOW.z], [-40.8, -20.5]]), H: hole, name: W.into, easy: 5, after: 0.05 }); Q.wash = back;
    // The wind has it rocking already, with nobody near it: it's the storm that brings it down, not you coming. (Finn, 2026-12-31: "small change is good. with the wind knocking over the big ball".)
    D.hush(); yield* S.fade(1, 0.3); D.show('none'); D.lean?.(0); S.wide(true); let shake = 1.6; S.par((function* () { for (let t = 0; ;) { t += yield; if (shake) { BALL.rotation.z = 0.05 * shake * Math.sin(t * 9); BALL.rotation.x = 0.03 * shake * Math.sin(t * 5.3); } } })());
    { const top = BALL.position.clone().add(V(0, cup.ball.r * 0.3, 0)), far = V(-46.4, cup.y + 1.7, -7.8); S.par(S.fade(0, 0.3)); S.par(S.shot([far, top, 50], [far.clone().add(V(0.5, 0.2, -0.4)), top, 42], 3.2)); sound.rain?.(1); sound.tone({ noise: true, freq: 420, to: 260, len: 2.8, vol: 0.12 }); yield* S.wait(0.5); sound.creak?.(0.8); yield* S.wait(1.1); sound.creak?.(1); yield* S.wait(1.3); yield* S.fade(1, 0.25); } shake = 1;
    // You pull up by the statue, and hear it.
    const you = folk('You', -44, -13, 0); you.g.visible = false; K.lean(V(-45.4, cup.y, -12), 2.4, 0.05);
    const eye = V(-46.4, cup.y + 1.7, -7.8), a = V(-41, cup.y + 11, -29); // Whoever was still out is on the way in: that is why there is nobody about.
    const runs = [['Roz', -44.2, -13.4, 0], ['Gil', -42.6, -12.2, 0.5], ['Tilda', -39.6, -13.2, 0.2]].map(([n, x, z, late]) => { const F = D.folk({ ...FOLK[n], kit: { ...FOLK[n].kit, over: 'rain-cape' } }, x, z, D.toward(x, z, -30, -15), { rest: 0 }); S.par((function* () { yield* S.wait(late); yield* F.walk(-30 + late * 2, -15 - late, 3.3); F.leave(); })()); return F; }); void runs;
    S.par(S.fade(0, 0.4)); sound.rain?.(1); { const low = V(-38, cup.y + 1.2, -14); S.par(S.shot([eye, low, 56], [eye, low.clone().add(V(1.5, 0, 0)), 54], 2.4)); } yield* S.wait(0.5); murmur('Roz', W.inside); yield* S.line(W.inside); yield* S.wait(0.5);
    shake = 1; sound.creak?.(1); S.par(S.shot([eye, a, 58], [eye.clone().add(V(0.6, 0, -0.6)), a, 54], 4)); yield* S.wait(0.8); yield* S.line(W.creak[0]); shake = 2.4; sound.creak?.(1); yield* S.line(W.creak[1]);
    shake = 0; const from = BALL.position.clone(), T = 1.35; S.par(S.shot([eye, a, 54], [eye, DOWN.clone().add(V(0, 0.6, 0)), 60], T)); for (let t = 0; t < T;) { t += yield; const k = clamp(t / T); BALL.position.set(lerp(from.x, DOWN.x, k), from.y + 1.2 * Math.sin(Math.min(1, k * 2.4) * PI) * (k < 0.42 ? 1 : 0) - (from.y - DOWN.y) * k * k, lerp(from.z, DOWN.z, k)); BALL.rotation.set(3 * k * k, 0.4 * k, 2.1 * k); BALL.updateMatrixWorld(true); }
    H.set('cup', { whole: false, going: false }); sound.clank(); sound.tone({ type: 'sine', freq: 62, to: 28, len: 0.9, vol: 0.3 }); sound.tone({ noise: true, freq: 300, len: 0.6, vol: 0.14 }); input.rumble(1, 1, 500); for (let t = 0; t < 0.7;) { t += yield; const k = 0.22 * (1 - t / 0.7); D.camera.position.y += k * Math.sin(t * 60) * 0.5; } yield* S.wait(0.5);
    const dent = Q.hole(DENT); dent.size(0.05); Q.mirrored(DENT); const c = V(-50.2, cup.y + 2.4, -14.6), to = V(DENT.x, cup.y, DENT.z); S.par(S.shot([c, to, 50], [c.clone().lerp(to, 0.16), to, 48], 4.4)); sound.rain?.(1); for (let t = 0; t < 2.6;) { t += yield; dent.size(0.05 + 0.95 * ease(clamp(t / 2.6))); } for (const l of W.dent) yield* S.line(l); yield* S.fade(1, 0.35); S.wide(false); you.leave();
    S.par(S.fade(0, 0.5)); yield* Q.into({ way: D.spread([[-37.6, 6], [-39, 0], [-41.6, -6.4], [-43.7, -12.6], [-45, -17], [DENT.x, DENT.z], [-50.8, -20.3], [-56, -23]]), H: dent, name: W.again, easy: 5, after: 0.05 }); D.hush(); yield* S.fade(1, 0.6);
  }

  // ---- The May before, and all of it going. ----
  const WAY = () => { const st = [STATION.x + Math.sin(STATION.facing) * 4.4, STATION.z + Math.cos(STATION.facing) * 4.4]; return [[-41.4, -9], [-41, -6], [-40.4, 6], [-37.5, 17], [-34.5, 26], ...(routeBetween(-34.5, 26, ...st) ?? []).map(p => [p[0], p[1]]), st]; };
  const fairday = () => { stand(true, true, true, true); H.talk(false); S.later(() => H.talk(true)); flags(); D.dress(state.build, { who: COAT, mark: null }); D.host.month(MAY); D.clock(13); D.sky('fair', { wind: 4 }); state.weather.wet = 0.1; fill(0xfff1dc, 0x8a7a62, 0.45); return crowd(); };
  function* before() {
    fairday(); D.show('none'); const way = D.spread(WAY()), her = D.cyclist(SOMEBODY, BIKE); her.go(way, { v: 4.6 }); her.hold = true; for (let i = 0; i < 3; i++) { const k = D.cyclist(PEOPLE[['Bo', 'Junie', 'Nell'][i]], DEES), r = 5.4; k.go(Array.from({ length: 40 }, (_, j) => [-41 + Math.sin(j * PI / 20 + i * 2) * r, -21 + Math.cos(j * PI / 20 + i * 2) * r * 0.8]), { v: 3 + i * 0.4, loop: true }); if (i < 2) k.g.scale.setScalar(0.84); }
    S.dark = 1; S.wide(true); S.title(W.last); S.par(S.fade(0, 1)); { const eye = V(-41.6, cup.y + 5.6, 5.5), to = V(-40.5, cup.y + 5.4, -23); S.par(S.shot([eye, to, 58], [V(-41.8, cup.y + 3.2, 1.5), V(-40.6, cup.y + 4.4, -20), 54], 7)); } music(0.05); yield* S.wait(3.2); S.title(''); yield* S.wait(3); yield* S.fade(1, 0.3);
    { const f = V(her.x, cup.y + 1.2, her.z), eye = V(her.x + 3.6, cup.y + 1.5, her.z + 4.4); S.par(S.fade(0, 0.35)); S.par(S.shot([eye, f, 42], [eye, f, 40], 2.6)); yield* S.wait(1.1); sound.tone({ type: 'sine', freq: 1320, len: 0.5, vol: 0.05 }); yield* S.line(W.see[0]); yield* S.fade(1, 0.3); } S.wide(false); her.go(way, { v: 4.6, at: 22 }); her.v = 4; S.par(S.fade(0, 0.5)); her.hold = false; let t = 0, rung = false;
    yield* D.rideTo({ way: [[-43.6, -13], [-42.4, -11], ...way.slice(3)], name: W.after, within: 7, clear: false, stop: false, during: dt => { t += dt; const lead = (her.x - b.x) * Math.sin(her.heading) + (her.z - b.z) * Math.cos(her.heading); her.top = clamp(Math.hypot(b.vx, b.vz) + (11 - lead) * 0.4, 2.6, 13); if (!her.stopped) her.v += clamp(her.top - her.v, -4 * dt, 4 * dt);      // always a little way ahead, never behind you
       if (!rung && t > 4) { rung = true; S.say(W.bell, 1.6); sound.bell?.(3000); } } }); D.hush(); yield* S.fade(1, 0.5); her.stop?.(); S.drop(her.g);
    // On the station's forecourt, with the other one of her a little way off.
    const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), w = q.at(-0.6, 5.2), e = q.at(0.3, 3.2), F = D.folk(SOMEBODY, w.x, w.z, q.yaw + PI, { rest: 0 }), o = q.at(-5.2, 9.6), o2 = q.at(-6.5, 9.9), other = D.folk(SOMEBODY, o.x, o.z, q.yaw - PI / 2, { rest: 0 }), pal = folk('Edie', o2.x, o2.z, q.yaw + PI / 2), cast = { Wren: F, Edie: pal }; F.high = other.high = 0.99; other.see(face(pal)); pal.see(face(other)); other.want.talk = true;
    K.lean(q.v(1.8, 0, 4.4), q.yaw + 0.6, 0.05); const E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: -0.02, turn: [1.3, 0.6], fov: 52 }); K.eyes(E, 0.6); F.see(E.at); yield* S.fade(0, 0.5); yield* S.wait(0.5); yield* talk(E, cast, W.wren); F.see(face(other)); yield* K.turn(E, face(other), 0.8, 34); yield* S.wait(1.1); yield* S.line(W.two[0]); F.see(E.at); yield* K.turn(E, face(F), 0.7, 50); yield* talk(E, cast, W.two[1]); yield* S.wait(0.5);
    yield* talk(E, cast, W.who); yield* S.wait(0.4); yield* talk(E, cast, W.why); yield* S.wait(0.6); yield* talk(E, cast, W.letter); { const { letter, hold } = envelope(D); yield* hold(E, K.hand(SKIN), letter(), W.give); } F.do('give'); sound.page(); yield* S.wait(0.8); yield* talk(E, cast, W.come); other.do?.('wave'); F.see(face(other)); yield* K.turn(E, face(other), 0.9, 30); murmur('Wren', W.stay[0]); yield* S.line(W.stay[0]); yield* S.wait(0.9); F.see(E.at); yield* K.turn(E, face(F), 0.8, 50); yield* talk(E, cast, W.stay[1]); yield* S.wait(0.6); yield* S.fade(1, 0.5);
  }
  // (Then her best day, and why it can't go on: best.js.)
  // The fair, from the square: a few bars of it, over and over, for as long as the step lasts.
  const music = vol => S.par((function* () { const T = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 698, 587, 494]; for (let i = 0; ; i++) { const d = Math.hypot(D.camera.position.x - cup.at[0], D.camera.position.z - cup.at[1]), v = vol * clamp(1.15 - d / 90); if (v > 0.002) { sound.tone({ type: 'triangle', freq: T[i % 16], len: 0.26, vol: v }); if (i % 2 === 0) sound.tone({ type: 'sine', freq: T[(i >> 2) * 4 % 16] / 2, len: 0.3, vol: v }); } yield* S.wait(0.27); } })());

  // ---- Home, by both of them, the way you came. ----
  function* home() {
    fairday(); const Q = water(D, { month: MAY, sides: { ...sides(), here: { ...LAST, name: '', leads: 'nov' }, nov: { ...NOV, leads: 'now' }, now: { ...HERE, name: 'May', leads: 'nov' } } }); Q.set({ as: COAT, tools: false, hour: 13, month: MAY }); const D1 = Q.hole({ ...DENT, heading: PI / 2 }); Q.mirrored(DENT); ballBelow(D, false); music(0.04);
    const way = D.spread([...WAY().reverse().slice(0, -2), [-41.4, -6], [-41.8, -10], [-43.4, -14.5], [-45, -17.6], [DENT.x, DENT.z], [-50, -21.4]]); let t = 0; S.dark = 1; S.par(S.fade(0, 0.7)); const back = Q.wash; Q.wash = (...a) => { back(...a); H.set('cup', { whole: false, going: false }); H.folk(false); };
    yield* Q.into({ way, H: D1, name: W.home, easy: 5, after: 0.05, during: dt => { t += dt; if (!D1.over) D1.size(Math.max(0.5, 1 - t / 90)); } }); Q.wash = back; D.hush(); yield* S.fade(1, 0.35); for (const F of Object.values(D.about ?? {})) if (!F.gone) F.leave?.();
    const D2 = Q.hole(NOW); Q.mirrored(NOW); let u = 0; S.par(S.fade(0, 0.5)); yield* Q.into({ way: D.spread([[-57, -22.6], [-52, -21.8], [-47.4, -20.4], [-44.6, -17], [-43.4, -14.4], [NOW.x, NOW.z + 0.6], [NOW.x + 2.4, NOW.z + 0.8]]), H: D2, name: W.november, easy: 5, after: 0.05, during: dt => { u += dt; if (!D2.over) D2.size(Math.max(0.42, 0.8 - u / 45)); } }); D.hush(); yield* S.fade(1, 0.7);
  }

  // ---- Ten past four. ----
  function* lift() {
    held(16.05); stand(false, true, true); D.show('none'); flags(); hoist(); const Q = water(D, { month: MAY, sides: sides() }); Q.set({ as: COAT, tools: false, hour: 16.05, month: MAY }); D.show('none'); const Z = Q.hole(NOW); Z.size(0.45); Q.mirrored(NOW); ballBelow(D); const q = square(), cast = pullers(q), e = q.at(0, -0.9), E = D.eyes({ x: e.x, z: e.z, face: PI, h: 1.6, pitch: 0.05, turn: [1.6, 0.9], fov: 56 }), arm = K.hand(SKIN), R = rope(0.009), others = ends(cast); K.eyes(E, 0.6); let up = 0, thick = null, hand = () => E.p(0.16, -0.34, 0.7); const home = BALL.position.clone(), turned = BALL.rotation.clone(), crowds = crowd(6); void crowds; S.later(() => { BALL.rotation.copy(turned); });
    const T0 = overhead(440), train = T0.train; train.visible = false;
    S.par((function* () { for (;;) { const dt = yield; T0.step(dt); R.lay(on(), TOP, ...hand ? [hand()] : []); if (thick) thick.lay(on(), TOP, hand()); others(); } })()); S.dark = 1; yield* S.fade(0, 0.8); for (const n of ['Dee', 'Mo']) cast[n].see(E.at); yield* S.wait(0.4); yield* talk(E, cast, W.found); yield* S.wait(0.4); yield* talk(E, cast, W.now2); yield* K.turn(E, DOWN, 0.6, 58);
    for (let n = 0; n < 2; n++) { yield* S.press(W.heave); const a = up; sound.creak?.(0.7); input.rumble(0.5, 0.3, 260); for (let t = 0; t < 0.7;) { t += yield; const k = ease(clamp(t / 0.7)); up = a + 0.45 * k; BALL.position.y = home.y + up; Z.size(lerp(0.45 - n * 0.22, 0.23 - n * 0.23, k)); arm.grip(E.p(0.16, -0.3 - 0.12 * Math.sin(k * PI), 0.66), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.03, 0.9); } } arm.hide(); yield* talk(E, cast, W.stuck); T0.s = 425; T0.v = 6; train.visible = true; sound.horn?.(0.7); cast.Wim.see(train.position); yield* S.wait(0.5); yield* talk(E, cast, W.horn.slice(0, 1)); yield* K.turn(E, train.position.clone().add(V(0, -2, 0)), 0.8, 58); yield* S.wait(0.9); cast.Dee.see(E.at); yield* talk(E, cast, W.horn.slice(1)); yield* K.turn(E, V(-42, 31, -40), 0.6, 58);
    yield* S.press(W.hook); arm.hide(); { T0.s = 478; T0.v = 9; const a = hand(), T = 1.3, loop = S.add(solid([[new THREE.TorusGeometry(0.42, 0.06, 6, 18), 0xd9b873]])); thick = rope(0.05); S.par(K.turn(E, V(-42, 36, -40), 0.6, 62)); for (let t = 0; t < T;) { t += yield; const k = clamp(t / T); hand = () => a.clone().lerp(train.position.clone().add(V(0, 1.4, 0)), k).add(V(0, 7 * Math.sin(k * PI), 0)); loop.position.copy(hand()); loop.rotation.y += 0.2; } S.drop(loop); thick.lay(TOP, TOP); thick = null; hand = () => train.position.clone().add(V(0, 1.4, 0)); sound.clank(); sound.horn?.(0.6); }
    // Up it goes: first all of it in one picture, the train, the rope over the top and the ball on the end of it.
    E.shut = true; S.wide(true); for (const F of Object.values(cast)) F.want.hands = undefined; { const eye = V(-46.5, cup.y + 4.4, 5.5), to = V(-40, cup.y + 9.5, -28); T0.v = 7; thick = rope(0.09); const a = BALL.position.y; S.par(S.shot([eye, to, 58], [eye.clone().add(V(-0.6, 0.3, -1.2)), to, 56], 2.6)); for (let t = 0; t < 2.6;) { t += yield; BALL.position.y = a + 0.9 * clamp((t - 0.6) / 2) ** 2; } } const eye = V(-43.4, cup.y + 2, 1.5), a = BALL.position.clone(), mid = V(a.x, UP.y + 1.6, a.z), T = 4.6; let k = 0; S.par(S.shot([eye, a.clone().add(V(0, 1.4, -4)), 60], [eye.clone().add(V(0.8, 0.4, 0.6)), UP.clone().add(V(0, -3, -2)), 60], T)); for (let t = 0; t < T;) { t += yield; k = clamp(t / T); const m = ease(clamp(k / 0.72)), n = ease(clamp((k - 0.66) / 0.34)); BALL.position.set(lerp(mid.x, UP.x, n), lerp(lerp(a.y, mid.y, m), UP.y, n), lerp(mid.z, UP.z, n)); if (k > 0.62 && thick) { thick.lay(TOP, TOP); thick = null; } BALL.rotation.set(lerp(0.5, 0, m), 0.4 * (1 - m), lerp(2.1, 0, m)); for (const F of Object.values(cast)) F.see(BALL.position); }
    hand = null; H.set('cup', { whole: true, going: true }); note('fair-ball'); sound.tock?.(1); sound.clank(); input.rumble(0.9, 0.6, 260); music(0.05); for (const F of Object.values(cast)) F.do('wave'); yield* S.wait(1.6); yield* S.fade(1, 0.3); { const w = cast.Wim, f = face(w).add(V(0, 0.2, 0)), c = f.clone().add(V(-2.4, 0.1, -1.5)); w.see(c); w.want.hands = [[-0.13, 1.76, 0.3], [0.13, 1.76, 0.3]]; const card = S.add(solid([[B(0.36, 0.45, 0.012), 0xf7f1e0], [B(0.06, 0.26, 0.016), 0x23211e, -0.09, 0, 0], [new THREE.TorusGeometry(0.09, 0.024, 6, 18).scale(0.72, 1.25, 1), 0x23211e, 0.06, 0, 0.006], [new THREE.TorusGeometry(0.09, 0.024, 6, 18).scale(0.72, 1.25, 1), 0x23211e, 0.06, 0, -0.006]])); card.position.set(w.want.x + Math.sin(w.want.face) * 0.36, w.want.y + 1.98, w.want.z + Math.cos(w.want.face) * 0.36); card.rotation.y = w.want.face; S.par(S.fade(0, 0.3)); S.par(S.shot([c, f, 40], [c, f, 38], 3)); yield* S.wait(0.7); murmur('Wim', W.up[0]); yield* S.line(W.up[0]); yield* S.wait(0.3); murmur('Dee', W.next); yield* S.line(W.next); } yield* S.wait(0.6); yield* S.fade(1, 0.6);
  }

  // ---- Down the long road at dusk, with everybody behind you. ----
  function* down() {
    stand(true, true, true); D.dress(state.build, { who: COAT, mark: null }); D.host.month(MAY); D.clock(19.3); D.sky('fair', { wind: 2 }); D.sunset('rose'); state.weather.wet = 0; fill(0xffd9c2, 0x8a6a52, 0.6);
    const way = D.spread(long.slice(2, 260)), pals = ['Dee', 'Mo', 'Roz', 'Gil'].map((n, i) => { const C1 = D.cyclist(n in PEOPLE ? PEOPLE[n] : FOLK[n], DEES), L = lantern(), side = (i % 2 ? 1 : -1) * 0.9; L.lit(1); L.root.scale.setScalar(0.55); S.add(L.root); const lane = way.map(([x, z], j) => { const p = way[Math.min(way.length - 1, j + 1)], o = way[Math.max(0, j - 1)], dx = p[0] - o[0], dz = p[1] - o[1], l = Math.hypot(dx, dz) || 1; return [x + dz / l * side, z - dx / l * side]; }), sat = [0], gap = [-9, 6, -14, 12][i]; for (let j = 1; j < lane.length; j++) sat.push(sat[j - 1] + D.spread([lane[j - 1], lane[j]], 0.8).length - 1); C1.go(lane, { v: 5, at: Math.max(2, 2 - gap) }); C1.hold = true; return { C1, L, gap, sat }; });
    S.dark = 1; S.title(W.dusk); S.par(S.fade(0, 0.9)); let t = 0, said = 0, ran = 0; const N = way.length; yield* D.rideTo({ way, name: W.top, within: 7, clear: false, stop: false, during: dt => { t += dt; let best = Infinity, at = ran; for (let j = Math.max(0, ran - 5); j < Math.min(N, ran + 40); j++) { const d = Math.hypot(way[j][0] - b.x, way[j][1] - b.z); if (d < best) { best = d; at = j; } } ran = at; if (!said && t > 2.6) { said = 1; S.title(''); murmur('Mo', W.ride[0]); S.say(W.ride[0], 2.6); } for (const p of pals) { const want = p.sat[ran] - p.gap / 0.8, off = want - p.C1.s, mine = Math.hypot(b.vx, b.vz); p.C1.hold = off < -7 && mine < 2; p.C1.top = p.C1.hold ? 0 : clamp(mine + off * 0.35, 1.5, 15);      /* you stop, they stop: all of you */ p.C1.v += clamp(p.C1.top - p.C1.v, -4 * dt, 5 * dt); p.L.root.position.set(p.C1.x + Math.sin(p.C1.heading) * 0.8, height(p.C1.x, p.C1.z) + 0.75, p.C1.z + Math.cos(p.C1.heading) * 0.8); } } }); D.hush(); yield* S.fade(1, 0.6);
    // And the square, with its lamps lit.
    D.show('none'); D.clock(20.1); D.sky('clear', { wind: 1 }); flags(); crowd(); H.folk(true); for (const p of pals) { S.drop(p.C1.g); S.drop(p.L.root); } b.x = -41; b.z = -4; S.wide(true); music(0.05); S.title(W.done); S.par(S.fade(0, 0.9)); const eye = V(-41.8, cup.y + 3.2, 3), to = V(-40.5, cup.y + 6.4, -24); yield* S.shot([eye, to, 56], [V(-42.5, cup.y + 10, 10), V(-41, cup.y + 6, -20), 54], 7.5); S.title(''); yield* S.fade(1, 1.2);
  }

  const hers = best(D, K, { talk, murmur, folk, face, read }, { fairday, music });
  function* after() { note('fair-top'); note('fair-chains'); note('fair-ball'); flags(); D.place(-37, 0, 0.2); yield* roam(function* () { yield* S.wait(1); S.say(LEAVE4.say, 6); yield* three(D); yield* board(D, LEAVE4); }, 9.4, W.list3); yield* S.fade(1, 0.8); }
  // (part `fair`, and part `ball`, ball.js: the second half of it, with the rope)
  return !second ? [{ id: 'axle', run: axle }, { id: 'towns', run: towns }] : [{ id: 'ball', run: ball }, { id: 'storm', run: storm }, { id: 'before', run: before }, { id: 'best', run: hers.day }, { id: 'aug1', run: hers.aug1 }, { id: 'second', run: hers.second }, { id: 'aug2', run: hers.aug2 }, { id: 'third', run: hers.third }, { id: 'close', run: hers.close }, { id: 'home', run: home }, { id: 'lift', run: lift }, { id: 'down', run: down }, { id: 'after', run: after }];
}
