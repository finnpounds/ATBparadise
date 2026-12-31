// Story mode on Little Ringham in April (docs/story-mode.md). The last puddle shows the October evening the story began on, with you in it, so the yellow jacket that came out of it that night, and said "Evening!",
// is you. You follow yourself through the town, unseen, to the flooded green (street.js), and through that to the April before, where Wren still is, by her tree. Then home the same way, before both of them dry up.
// Nothing here may disagree with dusk.js: the hour, where you ride, what is said. All the words are in words.js.
import * as THREE from 'three';
import { REPAIRS } from '../world.js';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { lantern } from '../momentThings.js';
import { paper } from '../owners/things.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { ask } from '../drawbridges.js';
import { MIRROR } from '../looks.js';
import { TREE as YARD } from '../treespot.js';
import { treeMesh, dressFor } from '../skilltree.js';
import { BOUGHS } from '../skills.js';
import { water, wear, SOMEBODY, BIKE } from '../water/kit.js';
import { jacket as slicker } from '../water/things.js';
import { people, yours as island, board, COAT, OCT, HAND } from './kit.js';
import { rider as FIRST } from './dusk.js';
import { street as green, DRAIN } from './street.js';
import { APRIL as W, LEAVE3 } from './words.js';

const PI = Math.PI, MONTH = 1.6, PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
const NO_COAT = wear({ head: 'bucket', top: 'thermal', bottoms: 'work-pants', shoes: 'boots' }, SOMEBODY.look);       // Wren, before there is a jacket and after
// How far you can be behind yourself (m): nearer than NEAR and you are heard; while you look round, moving faster than STILL (m/s) and nearer than FAR is seen. All guesses.
const NEAR = 8, FAR = 60, STILL = 1.6, LOOKS = 1.7;
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, clamp, ease, height, sound, input, b } = D, K = handy(D), { talk, murmur, folk, face } = people(D, K), SKIN = { sleeve: 0x2f56a8 }, M = D.host.mended;
  ask(() => true); const october = on => ask(id => !on || id !== 'bascule', true);       // the harbor's bridge stands half up again wherever it is the October you came
  const town = (lamps = 8) => { Object.assign(M.show, { lamps, door: 1, signal: true, lift: null, breaker: 3, tick: 0 }); S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  const low = o => { (o.g ?? o).traverse(m => m.layers.set(MIRROR)); return o; };
  const fill = (sky, ground, k) => { const l = new THREE.HemisphereLight(sky, ground, k); S.add(l); return l; };
  const NIGHT = { name: 'October', look: 1, sky: 'broken', wind: 3, hour: 17.85, sunset: 'rose', wet: 0.7, air: [0.16, 0.13, 0.3, 0.94], leaf: null, flip: false, leads: 'here' };
  const RAIN = { name: 'April', look: 0, sky: 'rain', wind: 4, hour: 16.5, sunset: null, wet: 1, air: [0.55, 0.62, 0.68, 0.92], leaf: null, leads: 'there' };
  const hold = (E, arm, o, words, at = [0.05, -0.2, 0.42]) => (function* () { S.add(o); let k = 0, on = true; S.par((function* () { while (on) { k = Math.min(1, k + (yield) / 0.5); o.position.copy(E.p(at[0], D.lerp(-0.6, at[1], ease(k)), at[2])); o.quaternion.copy(D.camera.quaternion); o.rotateX(-0.35); arm.grip(E.p(at[0] + 0.07, D.lerp(-0.66, at[1] - 0.04, ease(k)), at[2]), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.01, 0.62); } })()); yield* S.press(words); on = false; arm.hide(); S.drop(o); })();
  const letter = () => { const c = paper(0.15, 0.1, { px: 600, bg: '#f3ecd8', ink: '#24355e', basic: true }); c.draw([['Wren', 210, 225, 84, { font: HAND, weight: 700 }]]); c.material.side = THREE.DoubleSide; return c; };

  // ---- The light you left by it is on the other side of it, and so are you. ----
  function* light() {
    town(); D.show('none'); fill(0xfff1dc, 0x8a7a62, 0.5); const Q = water(D, { month: MONTH, sides: { here: { ...RAIN, name: '' }, there: NIGHT } }); Q.set({ as: COAT, tools: false, hour: 16.5, month: MONTH });
    const p = P.puddle, y = height(p.x, p.z), q = set(D, K, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI }), at = V(p.x, y, p.z); Q.dark(Q.hole({ ...p, a: 2.5, b: 2.1 })); Q.mirrored(p);
    const L = lantern(), put = q.v(-0.95, 0, 5.6); put.y = height(put.x, put.z); L.lit(1); S.add(L.root); L.root.position.copy(put); low(L.root);
    const coat = S.add(slicker()), c = q.at(1.75, 0.9); coat.remove(coat.children.at(-1)); coat.position.set(c.x, height(c.x, c.z) + 0.05, c.z); coat.rotation.set(-PI / 2, 0, 0.7);
    const k = q.at(-2.5, 3.8), h = q.at(2.5, 2.6), pim = folk('Pim', k.x, k.z, D.toward(k.x, k.z, p.x, p.z), { squat: 0.5 }), hal = folk('Hal', h.x, h.z, D.toward(h.x, h.z, p.x, p.z)), cast = { Pim: pim, Hal: hal }, E = D.eyes({ x: q.x, z: q.z, face: PI, h: 1.6, pitch: -0.26, turn: [1.3, 0.7], fov: 54 }), arm = K.hand(SKIN); K.lean(q.v(2.2, 0, 0.3), 0.4, 0.05); K.eyes(E, 0.6); pim.see(at); hal.see(at);
    S.dark = 1; S.title('April'); S.par(S.fade(0, 1)); yield* S.wait(2.4); S.title(''); yield* S.wait(0.4); yield* talk(E, cast, W.gone[0]); S.par(K.turn(E, coat.position.clone(), 0.7, 46)); pim.see(coat.position.clone()); murmur('Pim', W.gone[1]); yield* S.line(W.gone[1]); hal.see(coat.position.clone()); murmur('Hal', W.gone[2]); yield* S.line(W.gone[2]); yield* K.turn(E, at, 0.6, 54); pim.see(at); hal.see(at); yield* S.press(W.look); E.still = true; yield* Q.move(E, { ...q.at(0, 0.3), y: y + 0.95 }, V(p.x, y - 0.25, p.z - 0.6), 1.4, 52); yield* S.wait(0.6); murmur('Pim', W.there[0]); yield* S.line(W.there[0]);
    // Past it, down the lane, on the first bike, with the first light on: you.
    const you = low(D.cyclist(COAT, FIRST.bike)); you.go([[p.x + 2.6, p.z + 1.5], [p.x + 0.9, p.z - 2.6], [p.x + 0.2, p.z - 7], [p.x + 0.6, p.z - 13]], { v: 2.3 }); you.v = 2.3; sound.tone({ type: 'sine', freq: 1320, len: 0.5, vol: 0.04 }); yield* S.wait(1.9); murmur('Pim', W.you[0]); yield* S.line(W.you[0]); yield* S.line(W.you[1]); yield* S.line(W.you[2]);
    yield* Q.move(E, { ...q.at(0, 0), y: y + 1.6 }, face(hal), 1.1, 52); E.still = false; yield* talk(E, cast, W.cat); yield* S.wait(0.4); yield* talk(E, cast, W.give); hal.do('wave'); yield* hold(E, arm, letter(), W.take); sound.page(); yield* S.wait(0.3); yield* talk(E, cast, W.never); yield* S.wait(0.4); yield* talk(E, cast, W.hold); yield* talk(E, cast, W.way); yield* talk(E, cast, W.home2); yield* talk(E, cast, W.coat); yield* K.turn(E, coat.position.clone(), 0.7, 50); yield* S.press(W.wear); coat.visible = false; sound.tone({ noise: true, freq: 700, len: 0.4, vol: 0.06 }); yield* S.fade(1, 0.7);
  }

  // ---- In, and out into the first evening, right in front of yourself. ----
  function* into() {
    town(); fill(0xd9c2ff, 0x8a6a52, 0.7); const Q = water(D, { month: MONTH, sides: { here: { ...RAIN, name: '' }, there: NIGHT } }), NOW = Q.SIDE.there; Q.set({ as: SOMEBODY, tools: false, hour: 16.5, month: MONTH }); const p = P.puddle, H = Q.hole({ ...p, heading: 0, a: 1.9, b: 1.6 }); Q.mirrored(p);
    let you = null; S.dark = 1; S.par(S.fade(0, 0.8));
    yield* Q.into({ way: D.spread([[-117, 79], [-120, 84], [-123, 92], [-125, 101], [-126.6, 108], [p.x, p.z], [-125.8, 122], [-124.2, 128]]), H, name: W.in, easy: 5, after: 0.05 }); NOW.look = 0; D.host.month(OCT); october(true); Q.side('there');      // (the real month from here on, for the dusk that goes with it)
    M.show.lamps = 2; you = D.cyclist(COAT, FIRST.bike); const L = lantern(), lay = () => { L.root.position.set(you.x + Math.sin(you.heading) * 0.8, height(you.x, you.z) + 0.75, you.z + Math.cos(you.heading) * 0.8); }; L.lit(1); S.add(L.root); L.root.scale.setScalar(0.55); you.go([[-122.6, 139], [-124.4, 133], [-126.6, 126], [-128.6, 117], [-128.8, 109], [-126.5, 101], [-123, 92]], { v: 4.6 }); you.v = 4.6; S.par((function* () { while (!you.stopped) { lay(); if (M.show.lamps < 4) { const l = REPAIRS.lamps[M.show.lamps]; if (Math.hypot(l.x - you.x, l.z - you.z) < 9) { M.show.lamps++; sound.tock(0.4); } } yield; } })());      // (you light the lane as you go by, as you did: dusk.js)
    let said = 0, gone = 0; yield* D.rideTo({ way: D.spread([[p.x, p.z], [-125.8, 122], [-124.2, 128], [-121.6, 143], [-124.5, 151], [-128, 158.5], [-144, 160], [-172, 161]]), name: '', within: 6, until: () => gone > 5, set: false, clear: false, marks: false, stop: false, during: dt => { const d = Math.hypot(you.x - b.x, you.z - b.z); if (!said && d < 13) { said = 1; S.say(W.hello, 1.6); sound.tone({ type: 'sine', freq: 1320, len: 0.5, vol: 0.05 }); } if (said) gone += dt; if (said === 1 && gone > 2.6) { said = 2; S.say(W.me, 2.4); } } });
    yield* S.fade(1, 0.7);
  }

  // ---- Behind yourself, all the way to the green. You look round now and then: be standing still when you do. ----
  function* behind() {
    october(true); town(); D.show('none'); D.dress(BIKE, { who: SOMEBODY, mark: null }); D.host.month(OCT); D.clock(18.25); D.sky('broken', { wind: 3 }); D.sunset('rose'); D.state.weather.wet = 0.7; fill(0xd9c2ff, 0x8a6a52, 0.95);
    const way = D.spread([...P.bridge.route.slice(0, 9), ...P.bridge.route.slice(9, 15)]), you = D.cyclist(COAT, FIRST.bike), L = lantern(); L.lit(1); S.add(L.root); L.root.scale.setScalar(0.55); you.go(way, { v: 4.4, at: 34 }); you.hold = true; let back = 0, turned = 0, next = 9, look = 0, caught = 0, miss = 0, over = false, at = 0;
    // (Looking round: the lamp off the bars, held up behind.)
    S.par((function* () { for (;;) { const dt = yield; turned += ((look > 0 && you.v < 1 ? 1 : 0) - turned) * Math.min(1, dt * 7); const r = 0.8 - 1.5 * turned; L.root.position.set(you.x + Math.sin(you.heading) * r + Math.cos(you.heading) * 0.5 * turned, height(you.x, you.z) + 0.75 + 0.55 * turned, you.z + Math.cos(you.heading) * r - Math.sin(you.heading) * 0.5 * turned); L.root.scale.setScalar(0.55 + 0.5 * turned); } })());
    S.dark = 1; S.title(W.later); S.par(S.fade(0, 1)); you.hold = false; const to = V(you.x + 3, height(you.x, you.z) + 1.1, you.z), from = V(you.x + 8.5, height(you.x, you.z) + 1.3, you.z - 5.5); S.wide(true); S.par(S.shot([from, to, 44], [from, to.clone().add(V(2, 0, 0)), 42], 4)); yield* S.wait(2.6); S.title(''); yield* S.wait(0.6); yield* S.fade(1, 0.35); S.wide(false); you.hold = false; S.par(S.fade(0, 0.5)); S.par((function* () { yield* S.wait(0.8); S.say(W.how, 5); })());
    while (!over) {
      caught = 0; const n = Math.max(0, at);
      yield* D.rideTo({ way: way.slice(n), name: W.behind, within: 9, stop: false, until: () => caught || you.stopped, during: dt => {
        const d = Math.hypot(you.x - b.x, you.z - b.z), v = Math.hypot(b.vx, b.vz); next -= dt; back = Math.max(0, back - dt);
        you.top = d > 38 ? 2.4 : d < 16 ? 5.6 : 4.2;      // (you wait for yourself, more or less)
        if (look > 0) { look -= dt; if (look < LOOKS - 0.55 && (v > STILL + miss * 0.8) && d < FAR) caught = 1; if (look <= 0) { you.hold = false; next = 5 + 3 * D.rand(); } }
        else if (next <= 0) { look = LOOKS + 0.9; you.hold = true; sound.tone({ type: 'sine', freq: 660, len: 0.25, vol: 0.06 }); S.say(W.stop, 1.4); input.rumble(0.3, 0.2, 150); }
        if (d < NEAR && back <= 0) caught = 1;
      } });
      if (caught && miss < 4) { D.hush(); murmur('Hal', W.seen); S.say(W.again[miss] ?? W.seen, 2.4); miss++; yield* S.wait(1); yield* S.fade(1, 0.35); you.s = Math.max(you.s, 34); at = Math.max(0, Math.round(you.s * 0.4) - 17); look = 0; next = 5; you.hold = false; S.par(S.fade(0, 0.5)); } else over = true;
    }
    D.sky('rain', { wind: 2, ease: 1.5 }); S.say(W.rain, 3); for (let t = 0; t < 2.2;) { const dt = yield; t += dt; D.ride(dt); D.chase(dt); } D.hush(); yield* S.fade(1, 0.8);
  }

  // ---- The green is under water, with April in it. This time you go through. ----
  function* street() {
    october(true);
    yield* green(D, K, { talk, folk, face }, { bike: BIKE, pims: PIMS, SKIN, who: SOMEBODY, *cross(A) {
      S.dark = 1; S.par(S.fade(0, 1)); S.par((function* () { yield* S.wait(1); S.say(W.more, 4); })()); D.show('ride'); yield* D.rideTo({ way: D.spread([[-113, 161.8], [-126, 161], [-146, 160], [-163, 160.5], [-176, 161]]), name: W.street, within: 5, stop: false, clear: false }); october(false); A.Q.wash(1); A.Q.month(W.month); input.rumble(0.6, 0.9, 160); yield* S.fade(1, 0.5); D.hush();
    } });
  }

  // ---- April, last year. Wren, by her tree, before any of it. ----
  function* wren() {
    town(8); D.show('none'); if (!YARD) return; D.dress(BIKE, { who: SOMEBODY, mark: null }); D.host.month(MONTH); D.clock(10.4); D.sky('fair', { wind: 4 }); D.state.weather.wet = 0.2; fill(0xfff1dc, 0x8a7a62, 0.45); window.school?.plant();
    const q = set(D, K, { x: YARD.x, z: YARD.z }, { exact: true, yaw: YARD.face }), mine = window.school?.tree(), hers = q.put(treeMesh({ things: BOUGHS.map(t => t.skills.map(k => k.id)), got: Array.from({ length: 8 }, () => Array(8).fill(2)), ...dressFor({ t: 1.9, leaves: 1, fresh: 0.6 }) }), 0, 0, 0); hers.position.y = YARD.y; if (mine) { mine.visible = false; S.later(() => { mine.visible = true; }); }
    const w = q.at(0.75, 1.25), e = q.at(-0.45, 3.3), F = D.folk(NO_COAT, w.x, w.z, q.yaw + PI + 0.3, { rest: 0 }); F.high = 0.99; let her = F; const h = q.at(4.6, -3.4), hal = folk('Hal', h.x, h.z, q.yaw + 0.5), cast = { Wren: F }; hal.want.hands = [[-0.1, 1.5, 0.34], [0.12, 1.62, 0.34]]; F.want.hands = [[-0.1, 1.35, 0.34], [0.12, 1.5, 0.36]]; F.see(q.v(0.2, 1.7, 0)); K.lean(q.v(-2.4, 0, 3.4), q.yaw + 0.5, 0.05);
    S.wide(true); S.dark = 1; S.title(W.month); S.par(S.fade(0, 1)); const eye = q.v(2.2, 1.6, 7), to = q.v(0, 1.3, 0); S.par(S.shot([eye, to, 42], [eye.clone().lerp(to, 0.24), to, 40], 6.5)); yield* S.wait(3.2); S.title(''); yield* S.wait(2.2); yield* S.fade(1, 0.35); S.wide(false);
    const E = D.eyes({ x: e.x, z: e.z, face: q.yaw + PI, h: 1.6, pitch: 0, turn: [1, 0.5], fov: 50 }), arm = K.hand({ sleeve: 0xe0b020 }); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* S.wait(0.8); F.want.hands = undefined; F.want.face = D.toward(w.x, w.z, e.x, e.z); yield* S.wait(0.5); yield* talk(E, cast, W.wren);
    // The jacket. There is only the one.
    yield* S.press(W.coatFor); sound.tone({ noise: true, freq: 700, len: 0.4, vol: 0.06 }); yield* S.fade(1, 0.3); her = D.folk(SOMEBODY, w.x, w.z, F.want.face, { rest: 0 }); her.high = 0.99; F.leave(); cast.Wren = her; her.see(E.at); arm.hide(); yield* S.wait(0.2); yield* S.fade(0, 0.35); yield* S.wait(0.7); yield* talk(E, cast, W.from); yield* talk(E, cast, W.since); yield* S.wait(0.4);
    yield* talk(E, cast, W.letter.slice(0, 1)); hal.want.hands = undefined; hal.want.face = D.toward(h.x, h.z, w.x, w.z); her.see(face(hal)); hal.see(face(her)); hal.do('wave'); S.par(K.turn(E, face(hal), 0.7, 44)); murmur('Dot', W.letter[1]); yield* S.line(W.letter[1]); yield* S.wait(0.6); her.see(E.at); yield* K.turn(E, face(her), 0.6, 50); yield* S.line(W.letter[2]);
    yield* hold(E, K.hand(SKIN), letter(), W.give2); sound.page(); yield* S.wait(0.4); yield* talk(E, cast, W.keep); yield* S.wait(0.8); yield* S.fade(1, 0.7);
  }

  // ---- Home the way you came: the green, while you are about to unblock its drain; and the lane, with what is left of the last one. ----
  function* back() {
    town(8); const hemi = fill(0xd9c2ff, 0x8a6a52, 0.6), LAST = { name: W.month, look: 0, sky: 'fair', wind: 4, hour: 10.6, wet: 0.2, air: [0.14, 0.12, 0.27, 0.94], leaf: null, leads: 'oct' }, Q = water(D, { month: MONTH, sides: { here: { ...LAST, name: '' }, oct: { ...NIGHT, hour: 18.3, leads: 'now' }, now: { ...RAIN, name: 'April', leads: 'oct', sky: 'broken' } } }); Q.set({ as: COAT, tools: false, hour: 10.6, month: MONTH }); void hemi;
    const g = { x: -125.6, z: 156, heading: 0.1, a: 2, b: 1.7 }, H = Q.hole(g), p = P.puddle; Q.mirrored(g); Q.mirrored(p);
    // The real month, once through, for the light that goes with it.
    const turn = function* (month, side) { Q.SIDE[side].look = 0; D.host.month(month); october(month === OCT); Q.side(side); for (let u = 0; u < 1.3;) { const dt = yield; u += dt; D.ride(dt); D.chase(dt); } };
    const d = set(D, K, DRAIN, { exact: true, yaw: DRAIN.face }), you = Q.on(folk('You', d.x, d.z, d.yaw, { squat: 0.7 }), { oct: true }), dot = Q.on(folk('Dot', d.at(0.95, 1.5).x, d.at(0.95, 1.5).z, d.yaw + PI + 0.4), { oct: true }); you.see(d.v(0, 0, 1.2)); dot.see(d.v(0, 0, 1.2));
    S.dark = 1; S.par(S.fade(0, 0.8)); S.par((function* () { yield* S.wait(1); S.say(W.drain, 4); })()); yield* Q.into({ way: D.spread([[-140, 142.5], [-131, 142.7], [-124.4, 145], [-124.6, 150], [g.x, g.z], [-126.5, 162]]), H, name: W.home, easy: 5, after: 0.05 }); yield* turn(OCT, 'oct');
    S.say(W.pull, 2); S.par((function* () { yield* S.wait(2.2); sound.tone({ type: 'sine', freq: 170, to: 70, len: 2.6, vol: 0.06 }); H.dry(); S.say(W.oops, 2.2); })()); yield* S.fade(1, 0.35);
    // The lane, away from the green; the last one gets smaller all the way.
    const Z = Q.hole({ ...p, heading: PI, a: 2.1, b: 1.8 }); let t = 0; S.par(S.fade(0, 0.5)); yield* Q.into({ way: D.spread([[-126, 157.5], [-124, 151], [-122.2, 143], [-123, 134], [-125, 126], [-126.6, 119], [p.x, p.z], [-127, 105]]), H: Z, name: W.home, easy: 5, after: 0.05, during: dt => { t += dt; if (!Z.over) Z.size(Math.max(0.5, 1 - t / 40)); } }); yield* turn(MONTH, 'now');
    D.hush(); yield* S.fade(1, 0.7);
  }

  // ---- By the last puddle again, with no jacket. ----
  function* jacket() {
    town(); D.show('none'); fill(0xfff1dc, 0x8a7a62, 0.5); const Q = water(D, { month: MONTH, sides: { here: { ...RAIN, name: '', sky: 'broken', wet: 0.8 }, there: NIGHT } }); Q.set({ as: COAT, tools: false, hour: 17, month: MONTH }); const p = P.puddle, y = height(p.x, p.z), q = set(D, K, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI }), at = V(p.x, y, p.z); Q.hole({ ...p, a: 1.2, b: 0.95 }); Q.mirrored(p);
    const e = q.at(0, 5.2), k = q.at(-1.1, 2.3), h = q.at(0.75, 2.0), pim = folk('Pim', k.x, k.z, PI), hal = folk('Hal', h.x, h.z, PI), cast = { Pim: pim, Hal: hal }, E = D.eyes({ x: e.x, z: e.z, face: 0, h: 1.6, pitch: -0.06, turn: [1.1, 0.5], fov: 52 }); K.lean(q.v(1.8, 0, 5.6), 0.4, 0.05); K.eyes(E, 0.6); pim.see(E.at); hal.see(E.at); void at;
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.4); yield* talk(E, cast, W.bought); pim.see(face(hal)); yield* talk(E, cast, W.who); yield* S.wait(1); hal.see(face(pim)); yield* talk(E, cast, W.buy); yield* S.wait(1.4); yield* talk(E, cast, W.next); hal.see(at); yield* S.wait(0.9); yield* talk(E, cast, W.end, { stay: true }); yield* S.wait(0.8); yield* S.fade(1, 1);
  }

  function* after() { island(D, { list: () => W.list, shop: W.shop, book: W.book }); town(); water(D).hole(P.puddle); D.place(-124.5, 126, 0); yield* D.free(function* () { S.par((function* () { yield* S.wait(1); S.say(LEAVE3.say, 6); })()); yield* board(D, LEAVE3); D.goal(null); }, { hour: 17, month: MONTH }); yield* S.fade(1, 0.8); }
  return [{ id: 'light', run: light }, { id: 'in', run: into }, { id: 'behind', run: behind }, { id: 'street', run: street }, { id: 'wren', run: wren }, { id: 'back', run: back }, { id: 'jacket', run: jacket }, { id: 'after', run: after }];
}
