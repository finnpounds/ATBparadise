// The book, read: chapter one of Standing Water as Story mode has it (docs/story-mode.md). It is that story's own chapter (src/water/holes.js), its scenes as they stand there and some of its words put more plainly (PLAIN in words.js), and what is
// changed is what a first ride needs: each thing about riding is asked for where the scene wants it, in one line, once, and nothing waits for it. Pedal and steer on the way in, the brakes at hole one, the
// gears and a hop on the climb. The shovel goes once, not three times, and Joan has less to say. Don't rename the ids in holes.js: they are asked for by name here (check.mjs looks).
import * as T from '../water/things.js';
import { water, YOU, NOT_YET, WALT, BEA, DEE, BIKE } from '../water/kit.js';
import * as HOLES from '../water/holes.js';
import { solid, B } from '../second/solid.js';
import { feel } from '../water/feel.js';
import { lessons } from './lessons.js';
import { retold } from './retold.js';
import { PLAIN, MEET } from './words.js';

const PI = Math.PI, JACKET = { sleeve: 0xe3b52e, skin: 0xc98f68 };
export const rider = { who: YOU, bike: BIKE, mark: null };
export const start = D => D.P.gate;

// Boards across the road, about 3 in up: ridden over they knock and take a little speed.
const boards = n => solid([0, 1, 2].map(i => [B(3.6 - 0.2 * ((i + n) % 3), 0.04, 0.26), [0xb08a57, 0xa07b4c, 0xbd9763][(i + n) % 3], 0.12 * Math.sin(i * 2 + n), 0.03 + (i === 1 ? 0.04 : 0), (i - 1) * 0.24, 0, 0.05 * Math.sin(i * 3 + n), 0]));
// The same story, but its rides teach: D with a rideTo that has these lessons in it.
function teaching(D, list) {
  const L = Object.create(D), left = way => { let k = 0; return () => { let best = Infinity; way.forEach((q, i) => { const d = Math.hypot(q[0] - D.b.x, q[1] - D.b.z); if (d < best) { best = d; k = i; } }); return (way.length - 1 - k) * 2; }; };
  L.rideTo = function* (o) { const teach = lessons(D, list), far = left(o.way); yield* D.rideTo({ ...o, during: (dt, i, k) => { o.during?.(dt, i, k); teach(i, dt, far()); } }); };
  return L;
}

export function steps(D) {
  const { S, P, V, off, sound, input, b, height } = D, Q = water(D), { set, hole, gail, says, lines, head, move } = Q, step = (id, E = D) => retold(D, PLAIN.book, HOLES.steps(E, { look: true }).find(q => q.id === id).run);
  let turned = 0, held = 0;
  const PEDAL = { when: () => true, start() { held = 0; }, words: () => S.btn('pedal', 'Pedal'), done: (i, dt, v) => (held += i.pedal > 0.4 ? dt : 0) > 0.8 && v > 2.4, most: 99 };
  const STEER = { when: left => left < 40, start() { turned = 0; }, words: () => S.btn('stick', 'Steer'), done: (i, dt) => (turned += Math.abs(i.steer) > 0.2 ? dt : 0) > 0.7 };
  const BRAKE = { when: (left, v) => left < 26 && v > 2.5, words: () => S.btn('brakes', 'Brake'), done: (i, dt, v) => (i.front > 0.2 || i.rear > 0.2) && v < 3.5 || v < 1.4 };
  // Changing gear by hand turns the bike's own changing off (R3 or G puts it back), so it is put back as the ride ends: nobody who has just learned to pedal should be left in the wrong gear.
  const GEAR = { when: (left, v) => v > 1, words: () => S.btn('down', 'An easier gear, for the hill'), done: () => !b.auto, most: 8 };
  const HOP = [0, 1].map(n => ({ when: () => Math.hypot(b.x - P.planks[n].x, b.z - P.planks[n].z) < 13, words: () => S.btn('hop', n ? 'And again' : 'Hop it'), done: () => !b.grounded || b.z < P.planks[n].z - 1.5, most: 12 }));

  // ---- Late, in the rain, and looking for a shed. ----
  function* road() {
    set({ hour: 9.0, as: NOT_YET, tools: false }); Q.leanto(); S.dark = 1; S.par(S.fade(0, 0.9)); const teach = teaching(D, [PEDAL, STEER]);
    yield* teach.rideTo({ way: D.spread(P.road.route), name: 'The road crew’s shed', within: 5 }); D.hush(); yield* S.fade(1, 0.6); Q.quiet();
  }

  // ---- Hole one: what is in it, one shovel of gravel, and one go with the tamper. ----
  function* fill() {
    set({ hour: 10 }); Q.quiet(); const p = P.one; Q.mirrored(p); const H = hole(p), y = height(p.x, p.z), at = Q.frame(p, 0.15); Q.lean(at(-2.9, 0.6), 0.65, 0.04);
    const heap = S.add(T.gravel(0.62, 0.36)); heap.position.copy(at(1.95, 0.25)); const patch = Q.flat(S.add(T.gravel(1.36, 0, 5)), p, 0.02); patch.visible = false;
    const s0 = at(0, -2.35), E = D.eyes({ x: s0.x, z: s0.z, face: 0.15, h: 1.62, pitch: -0.42, turn: [1, 0.6], fov: 60 }); Q.eyes(E); S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.4);
    yield* S.press('Look in it'); yield* move(E, { ...at(0, -2.0), y: y + 0.92 }, V(p.x, y + 0.02, p.z), 1.4); E.still = true; Q.drip(p.x + 0.5, p.z - 0.3, 0.3); yield* S.wait(1.4);
    yield* lines('That’s last fall in there.'); yield* gail(0.4, 'Water’s slow. It’s half a year behind.'); yield* S.wait(0.5); yield* move(E, { ...at(0, -1.75), y: y + 1.02 }, at(0, -0.6), 1.2); yield* S.wait(0.7); yield* lines('I’m not in it.', 0.3); yield* gail('You weren’t here in October.', 0.4);
    yield* move(E, { ...at(0.8, -1.4), y: y + 1.52 }, at(0.85, 0.15), 1, 64);
    yield* Q.fill(E, H, { from: at(1.6, 0.12, 0.14), to: at(0.35, 0.05, 0.4), heap, patch, n: 1 }); yield* Q.tamp(E, at(0.62, -0.5), { n: 1 });
    yield* gail('That’s one. Seven to go.', 0.3); yield* S.fade(1, 0.7);
  }

  // ---- Back through town, and what each brake does, on its own (water/feel.js). The gears are the hill's: an easier one going up it, a harder one coming down. ----
  function* brakes() { set({ hour: 11.2 }); yield* feel(D, Q, { gears: false, on: true, name: 'The hill' }); }

  // ---- Up to the third: the one climb there is, and two lots of planks somebody left. ----
  function* climb() {
    set({ hour: 11.5 }); const wood = P.planks.map((p, n) => { const g = S.add(boards(n)); g.position.copy(D.ground(p.x, p.z)); g.rotation.set(Math.atan2(height(p.x, p.z + 0.5) - height(p.x, p.z - 0.5), 1) * -1, 0, 0); return { ...p, over: false }; });
    S.dark = 1; S.par(S.fade(0, 0.8)); const teach = teaching(D, HOP), talk = Q.along([[0.08, 'Gail: Three’s at the top.']]);
    yield* teach.rideTo({ way: D.spread(P.climb.route), name: 'The hill', within: 8, stop: false, during: (dt, i, k) => { talk(k / 66); for (const w of wood) if (!w.over && b.z < w.z) { w.over = true; if (b.grounded && Math.abs(b.x - w.x) < 1.9) { sound.tock(0.9); input.rumble(0.5, 0.4, 90); b.vx *= 0.8; b.vz *= 0.8; } } } });
    S.par(S.fade(1, 0.5)); for (let t = 0; t < 0.55;) { const dt = yield; t += dt; D.ride(dt); D.chase(dt); }
    // And the last of it, steep, to the pothole.
    hole(P.three); D.host.freshSky(); S.dark = 1; S.par(S.fade(0, 0.7)); yield* teaching(D, [GEAR]).rideTo({ way: D.spread(P.upto.route), name: 'The third pothole', within: 7 });
    b.auto = D.state.settings.auto !== false; D.hush(); yield* S.fade(1, 0.6); Q.quiet();
  }

  // ---- Whoever you rode up to over there: Joan, whose jacket it is. Left out at first, and the ride up to her ended in nothing (Finn, 2026-12-28: "there's a cutscene that skips"). Shorter than Standing Water's, with no slip. ----
  function* meet() {
    set({ hour: 15.4, side: 'there' }); hole(P.three); Q.quiet(); const d = P.dee, e = off(d, 2.3, 0.15), E = D.eyes({ x: e.x, z: e.z, face: d.face + PI, h: 1.6, pitch: -0.05, turn: [1.6, 0.6], fov: 56 }); Q.eyes(E); Q.lean(off(d, 2.5, 1.9), d.face + 1.2, 0.05);
    const F = D.folk(DEE, d.x, d.z, d.face, { hands: [[-0.1, 0.92, 0.34], [0.12, 1.22, 0.3]] }); Q.held(F, S.add(T.shovel()), 0.62); const pit = S.add(T.gravel(0.7, 0.3, 9)); pit.position.copy(off(d, 0.2, -1.6)); Q.face(F, E.at);
    Q.level(E, F); S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.7); yield* lines(MEET[0], 0.3, ...MEET.slice(1, 3), 0.7); F.see(V(P.three.x, height(P.three.x, P.three.z), P.three.z)); yield* lines(MEET[3]); F.see(E.at); yield* lines(...MEET.slice(4), 0.5); yield* S.fade(1, 0.8); Q.quiet();
  }

  // ---- On the other side, and the whole hill to ride home down. ----
  function* down() {
    set({ hour: 16.6, side: 'there' }); const last = P.two, list = [...P.holes, last].map(hole), w = porch(), past = [0, 0, 'Where did you go?', 'There you are.', 'Gone again.'], J = D.folk(DEE, P.dee.x, P.dee.z, P.dee.face); let n = 0, rode = 0, ups = 0; Q.on(J, { there: true }); J.do('wave');
    // Home is down; and a harder gear to do it in. The bike sees to its own again a little after.
    const hard = { after: 0.8, words: () => rode < 3 ? S.btn('pedal', 'Home is down. Through every one') : S.btn('up', 'A harder gear, for going down'), done: (i, dt) => { rode += dt; if (rode > 3 && i.shift > 0) ups++; if (ups < 2 && n < 2 && !(rode > 3 && input.using === 'touch')) return false; S.par((function* () { yield* S.wait(6); b.auto = D.state.settings.auto !== false; })()); return true; } };
    S.dark = 1; S.par(S.fade(0, 1)); yield* Q.descent({ way: D.spread(P.down.route), holes: list, name: 'The puddle at the bottom', lesson: hard, each: k => { n = k; if (past[k]) says(past[k]); } });
    if (Q.there) Q.side(false); const y = height(last.x, last.z), W0 = P.walt; Q.sheet(V(last.x, y, last.z), { x: (W0.x - last.x) / 3.6, z: (W0.z - last.z) / 3.6 }, 240, 6);
    for (let t = 0; t < 2.6;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); yield* S.fade(1, 0.6);
    Q.quiet(); const e = off(W0, 2.3, 0.5), E = D.eyes({ x: e.x, z: e.z, face: W0.face + PI - 0.1, h: 1.6, pitch: -0.18, turn: [1, 0.6], fov: 52 }); Q.eyes(E); Q.lean(off({ ...last, face: last.heading }, 3.6, 0.4), last.heading, 0.04); w.see(E.at); yield* S.fade(0, 0.7); yield* S.wait(1);
    yield* lines('Emil: Was she in the chair?', 0.8, 'Yes.', 1.1); const page = Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;background:#efe6cf;opacity:0' }); S.root.insertBefore(page, S.el.black); for (let t = 0; t < 1.3;) { t += yield; page.style.opacity = Math.min(1, t / 1.2); }
  }
  // Emil in his chair by the second hole, and on the side where there is somebody in it, the other chair.
  function porch() {
    const p = P.walt, K = Q.chairs(), seat = { ...K.sat }; Q.mirrored(p); const walt = D.folk(WALT, K.a.x, K.a.z, p.face, { ...seat, hands: [[0.16, 0.86, 0.3], null] }), dry = D.folk(WALT, K.a.x, K.a.z, p.face, seat), bea = D.folk(BEA, K.c.x, K.c.z, p.face, { ...seat, rest: 1 });
    Q.on(walt, { here: true }); Q.on(dry, { there: true }); Q.on(bea, { there: true }); bea.see(head(dry)); dry.see(head(bea));
    const u = Q.on(S.add(T.umbrella()), { here: true }), h = V(0, 0, 0); S.par((function* () { for (;;) { yield; walt.hand(0, h); u.position.copy(h).y -= 0.06; u.rotation.set(0.1, p.face, 0.14); } })()); return walt;
  }
  return [{ id: 'road', run: road }, { id: 'shed', run: step('shed') }, { id: 'splash', run: step('splash', teaching(D, [BRAKE])) }, { id: 'fill', run: fill }, { id: 'walt', run: step('walt') }, { id: 'feel', run: brakes }, { id: 'climb', run: climb }, { id: 'three', run: step('three') }, { id: 'meet', run: meet }, { id: 'down', run: down }];
}
