// Story mode's second day on the first island (docs/story-mode.md): a bag of wrenches, somebody stuck up a lift, a disc and a rod for whoever stops, and a signal that has been red since March. All the words are in words.js.
// Two repairs are held scenes; between them the island is yours, with a goal at the top of the screen, and Mo and Walt are there for whoever wants them and in nobody's way.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';
import { ghostCars, CAR } from '../repairMesh.js';
import { STATION, HOLES } from '../venues.js';
import { REPAIRS, LIFTS } from '../world.js';
import { BREAKER } from '../firstday.js';
import { ropeOf } from '../liftlines.js';
import { GAP } from '../lifts.js';
import { routeBetween } from '../riders.js';
import { ask } from '../drawbridges.js';
import { give } from './tools.js';
import { lending } from './lend.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { people, yours as island, PEOPLE, COAT, OCT, timetable, board, note, noted } from './kit.js';
import { ASK, MORNING, LIST2, PIM2, DEE, MO, WALT, SIGNAL, DAY, LEAVE, HAL } from './words.js';
import { music } from '../music.js';

const PI = Math.PI, STEEL = 0xb9c0c6, IRON = 0x3a3f44, GREEN = 0x3f6b55;
const PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
export const rider = { who: COAT, mark: null };
export const start = D => D.P.stand;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, sound, input, b, height, scene } = D, K = handy(D), { talk, murmur, face, folk, listPaper, read, fishing } = people(D, K), SKIN = { sleeve: 0x2f56a8 };
  const l = LIFTS.find(q => q.name === 'Lookout Chair'), rope = ropeOf(l), START = rope.up(l.boards[0].t), LONG = (l.boards[1].t - l.boards[0].t) * l.len, UP = 13;      // UP: how far along Dee is stuck, in meters
  const M = D.host.mended, done = () => (noted('lift') ? 1 : 0) + (noted('signal') ? 1 : 0);
  ask(id => id !== 'bascule');
  // The town as it is by now: the lamps mended, the lift stopped or going, the signal red or green, and a train at the platform only once it is green.
  const town = () => { Object.assign(M.show, { lamps: 8, door: 1, signal: !!noted('signal'), lift: noted('lift') ? null : START + UP, breaker: noted('lift') ? 3 : 0 }); const coach = M.coach(); if (coach) { coach.visible = !!noted('signal'); S.later(() => { coach.visible = true; }); } };
  const held = (hour, sky = 'fair') => { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(hour); D.sky(sky, { wind: 3 }); town(); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a62, 0.45)); S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  const wrench = () => solid([[B(0.034, 0.36, 0.014), STEEL, 0, 0.2, 0], [new THREE.TorusGeometry(0.04, 0.013, 6, 14), STEEL, 0, 0, 0], [B(0.05, 0.05, 0.016), STEEL, 0, 0.39, 0]]);
  // Dee on the chair, `side` off its middle, `gone` meters along from the bottom.
  const onChair = (F, gone, side) => { const c = rope.at(START + gone), h = c.heading; Object.assign(F.want, { x: c.x - Math.cos(h) * side - Math.sin(h) * 0.05, z: c.z + Math.sin(h) * side - Math.cos(h) * 0.05, face: h }); F.y = c.y - 2.33; F.g.userData.life.placed = false; return c; };
  const dees = () => { const F = folk('Dee', l.from[0], l.from[1], l.heading, { sit: 1, seat: 0.46, glide: true }); F.high = 0.72; return F; };
  // A ball on a string, up and down: ninety times, so far.
  const ken = F => { const stick = S.add(solid([[C(0.011, 0.013, 0.16, 8), 0xc99b62, 0, 0.02, 0], [C(0.034, 0.026, 0.07, 10).rotateZ(PI / 2), 0xc99b62, 0, 0.07, 0]])), ball = S.add(solid([[new THREE.SphereGeometry(0.031, 14, 10), 0xc8342a]])), v = V(0, 0, 0); let t = 0, up = false; S.par((function* () { for (;;) { t += yield; F.want.hands = [null, [-0.12, 1.12, 0.36]]; F.hand(1, v); stick.position.copy(v); const k = t % 1.5 / 0.9; ball.position.copy(v).y += 0.13 + (k < 1 ? 0.32 * 4 * k * (1 - k) : 0); if (k < 1 !== up) { up = k < 1; if (!up && F.g.position.distanceTo(D.camera.position) < 30) sound.tock(0.15); } } })()); };
  // The lift's motor, by the breaker: a green box with a wheel on it, and one large nut.
  const motor = () => { const g = new THREE.Group(), wheel = solid([[new THREE.TorusGeometry(0.34, 0.035, 8, 28), 0xe0a83a], ...[0, 1, 2].map(i => [B(0.66, 0.05, 0.03), 0xe0a83a, 0, 0, 0, 0, 0, i * PI / 3])]), nut = solid([[C(0.052, 0.052, 0.05, 6).rotateX(PI / 2), STEEL]]); g.add(solid([[B(0.95, 0.8, 0.55), GREEN, 0, 0.5, 0], [B(1.05, 0.1, 0.65), IRON, 0, 0.05, 0], [B(0.99, 0.05, 0.59), IRON, 0, 0.92, 0], [C(0.05, 0.05, 0.16, 10).rotateX(PI / 2), IRON, 0, 0.55, 0.33]]), wheel, nut); wheel.position.set(0, 0.55, 0.36); nut.position.set(0, 0.55, 0.42); return Object.assign(g, { wheel, nut }); };
  const bay = { x: BREAKER.stand[0], z: BREAKER.stand[1] }, works = () => { const q = set(D, K, bay, { exact: true, yaw: BREAKER.yaw + PI }), m = q.put(motor(), 1.35, 0, 0.75, PI); return { q, m }; };

  // ---- The morning, and what Hal has brought. ----
  function* morning() {
    held(8.7); const q = set(D, K, { x: REPAIRS.shed.x, z: REPAIRS.shed.z + 3.4 }, { exact: true, yaw: 0 }), hal = folk('Hal', q.at(0.1, 1.5).x, q.at(0.1, 1.5).z, PI), cast = { Hal: hal };
    K.lean(q.v(2.6, 0, -0.8), PI / 2 + 0.2, 0.05); S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); hal.see(q.v(0, 1.4, -2)); S.par((function* () { yield* S.wait(0.7); for (let i = 0; i < 3; i++) { sound.tock(0.6); yield* S.wait(0.24); } })()); const eye = q.cam(3.4, 1.9, 8.4, q.v(0, 1.3, 0)); S.par(S.shot([eye, q.v(0, 1.3, 0), 40], [eye.clone().lerp(q.v(0, 1.3, 0), 0.16), q.v(0, 1.2, 0), 40], 7)); yield* S.wait(2.2); murmur('Hal', MORNING.knock[0]); yield* S.line(MORNING.knock[0]); yield* S.fade(1, 0.35);
    S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: 0, h: 1.6, pitch: -0.04, turn: [0.9, 0.5], fov: 52 }), arm = K.hand(SKIN), W = S.add(wrench()), v = V(0, 0, 0); let his = true; hal.see(E.at); W.visible = false; K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* talk(E, cast, MORNING.hal);
    W.visible = true; hal.want.hands = [null, [-0.04, 1.3, 0.42]]; S.par((function* () { while (his) { hal.hand(1, v); W.position.copy(v); W.rotation.set(0, 0, PI / 2); yield; } })()); yield* S.wait(0.4); yield* talk(E, cast, MORNING.tools); yield* K.choose(E, arm, [{ at: W.position.clone(), words: 'Take the wrenches' }], { near: 0.85, follow: 0.6 }); his = false; yield* K.get(arm, E, W, { up: 0, r: 0.02, secs: 0.5, reach: 0.3 }); hal.want.hands = null;
    if (window.yearBag) { let shut = false; window.yearBag.open({ given: 'wrench', done: () => { shut = true; } }); while (!shut) yield; } else give(D.state, 'wrench');
    yield* talk(E, cast, MORNING.list); yield* read(E, arm, listPaper(0, LIST2), 'Turn it back'); yield* talk(E, cast, MORNING.after); yield* S.fade(1, 0.5);
  }

  // ---- The island, with a goal on it. Two people with something to lend, for as long as you want to stop. ----
  const lent = (k, at) => { const { line } = lending({ told: noted(k + 'Told'), done: noted(k) }); return noted('lift') && line ? [{ id: k, group: 'People', title: line === 'then' ? DAY[k].then : DAY[k].title, note: line === 'then' ? DAY[k].how : DAY[k].note, at }] : []; };
  const jobs = () => [...['lift', 'signal'].filter(k => !noted(k) && (k === 'lift' || noted('lift'))).map(k => ({ id: k, group: 'Story', title: DAY.goals[k], note: 'The Authority’s wrenches fit it', at: k === 'lift' ? bay : { x: REPAIRS.signal.x, z: REPAIRS.signal.z } })),
    ...lent('mo', moAt()), ...lent('walt', { x: P.quay.x, z: P.quay.z })];
  const T = HOLES[0].tee, toBasket = Math.atan2(HOLES[0].basket[0] - T[0], HOLES[0].basket[1] - T[1]), moAt = () => ({ x: T[0] + Math.cos(toBasket) * 3.4 - Math.sin(toBasket) * 1, z: T[1] - Math.sin(toBasket) * 3.4 - Math.cos(toBasket) * 1 });
  const chat = function* (name, F, lines) { for (const w of lines) { const at = D.me(); F.see(V(at.x, at.y + 1.5, at.z)); if (w.startsWith(name)) murmur(name, w); yield* S.line(w); } F.see(null); };
  const holes = () => Object.keys(D.state.discHoles ?? {}).length, fish = () => D.state.fishing?.total ?? 0;
  // Somebody with a thing to lend: they ask, you have it, and once it has gone right it's yours. had(): you have one already, lent, bought or found, and they still ask. won(): it has gone right, once; nobody has thrown or caught anything here before.
  function* lender({ key, F, at, W, had, lend, won, keep }) {
    if (!noted(key)) {
      if (!noted(key + 'Told')) {
        yield* D.taken(at, DAY.take[key], 4.5); const q = lending({ had: had(), won: !!won() }); yield* chat(F.name, F, W[q.says]);
        if (q.closes) { note(key); keep?.(); D.host.save?.(); return yield* lender({ key, F, at, W }); }
        if (q.lends) { lend(); sound.pickup(); } note(key + 'Told', q.lends ? 'lent' : 'own'); S.say(q.lends ? W.how : W.go, 6);
      }
      // (Asked again only from close by: a step away the button is for the tee, or the water.)
      let nudge = 0, asked = false; const off = D.offer(at, DAY.take[key], () => { asked = true; }, 1.8); while (!won()) { nudge += yield; if (asked) { asked = false; nudge = 0; yield* chat(F.name, F, W.mid); } if (nudge > 45) { nudge = -60; const m = D.me(); if (Math.hypot(m.x - at.x, m.z - at.z) < 25) yield* chat(F.name, F, W.mid); } }
      off(); note(key); yield* S.wait(1.6); keep?.(); yield* chat(F.name, F, noted(key + 'Told') === 'own' ? W.done.filter((w, i) => i !== 1) : W.done); D.host.save?.();
    }
    for (;;) { yield* D.taken(at, DAY.take[key], 4.5); yield* chat(F.name, F, W.after); }
  }
  function lenders() {
    const m = moAt(), mo = folk('Mo', m.x, m.z, toBasket + 0.5), q = set(D, K, P.quay, { exact: true, yaw: P.quay.face }), w = q.at(1.05, 0.55), walt = folk('Walt', w.x, w.z, q.yaw - 0.75), st = D.state; mo.name = 'Mo'; walt.name = 'Walt';
    let pole = (st.fishing?.rods.length ?? 0) > 1 ? null : fishing(walt); walt.want.hands ??= null;
    S.par(lender({ key: 'mo', F: mo, at: m, W: MO, had: () => st.gear.discs.length > 1, lend: () => { st.gear.discs.push('buzzz'); st.gear.disc = 'buzzz'; }, won: holes, keep: () => give(st, 'pump') }));
    S.par(lender({ key: 'walt', F: walt, at: { x: w.x, z: w.z }, W: WALT, had: () => st.fishing.rods.length > 1, lend: () => { st.fishing.rods.push('featherlight'); st.fishing.rod = 'featherlight'; if (pole) S.drop(pole); pole = null; walt.want.hands = null; }, won: fish }));
  }
  const roam = function* (run, hour, met = true) { island(D, { list: () => DAY.list(done()), jobs, shop: noted('lift') ? DAY.shop : HAL.shop }); town(); yield* D.free(function* () { town(); if (met) lenders(); yield* run(); D.goal(null); }, { hour, month: OCT }); };

  // Over to the lift, with company as far as the corner.
  function* up() {
    const x = P.stand.x + 2, z = P.stand.z + 5, all = routeBetween(x, z, bay.x, bay.z, 260) ?? [], pts = all.filter(([u, v]) => Math.hypot(u - x, v - z) > 6).slice(0, 44); D.place(x, z, pts.length ? Math.atan2(pts[1][0] - x, pts[1][1] - z) : PI / 2);      // looking the way there
    yield* roam(function* () {
      const { m } = works(), dee = dees(); onChair(dee, UP, 0); ken(dee); void m;
      if (pts.length > 10) { const kid = D.cyclist(PEOPLE.Pim, PIMS); kid.g.scale.setScalar(0.78); kid.go(pts, { v: 5 }); S.par((function* () { yield* S.wait(0.8); murmur('Pim', PIM2[0]); yield* S.line(PIM2[0]); while (!kid.stopped) yield; const q = D.me(); if (Math.hypot(q.x - kid.x, q.z - kid.z) < 45) { murmur('Pim', PIM2[1]); yield* S.line(PIM2[1]); } yield* S.wait(1); kid.go([...pts].reverse(), { v: 4 }); })()); }
      D.goal(DAY.goals.lift, bay); yield* D.taken(bay, DAY.take.lift, 7);
    }, 9.2, false);     // (nobody asks after Dee till you have met her)
  }

  // ---- The little lift: one nut, and a chair that has been going nowhere since nine. ----
  function* lift() {
    held(10.4); const { q, m } = works(), dee = dees(); let gone = UP, v = 0, want = 0, spin = 0; ken(dee);
    S.par((function* () { let clink = 0; for (;;) { const dt = yield; v += clamp(want - v, -dt * 1.6, dt * 0.9); gone = Math.min(LONG, gone + v * dt); M.show.lift = START + gone; onChair(dee, gone, 0); m.wheel.rotation.z -= (v + spin) * 1.7 * dt; D.host.lifts(); if ((clink -= dt * v) < 0) { clink = 7; sound.tock(0.2); } } })());
    K.lean(q.v(-2.6, 0, -2.2), q.yaw + 0.6, 0.05);
    // From out in front of the chair, along with it: a ahead, side to its left, up from the seat.
    const front = (a, side, up) => { const c = rope.at(START + gone), h = c.heading; return V(c.x + Math.sin(h) * a - Math.cos(h) * side, c.y - 1.4 + up, c.z + Math.cos(h) * a + Math.sin(h) * side); }, says = function* (lines) { for (const w of lines) { const hers = w.startsWith('Dee'); if (hers) murmur('Dee', w); dee.want.talk = hers; yield* S.line(w); dee.want.talk = false; } }, bayAt = q.v(0, 1.5, 0);
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); S.par(S.shot([front(10, 5, -0.6), front(0, 0, -0.3), 48], [front(5.4, 2.4, 0.1), front(0, 0, -0.1), 42], 5)); yield* S.wait(2.6); dee.see(bayAt); yield* says(DEE.up); yield* S.fade(1, 0.35); S.wide(false);
    const e = q.at(0.5, -0.45), E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.56, pitch: -0.12, turn: [2.6, 0.9], fov: 58 }), arm = K.hand(SKIN), el = () => E.p(0.42, -0.5, 0.02); K.eyes(E, 0.6); yield* S.fade(0, 0.4);
    // The lever goes up, the motor hums, and nothing else happens.
    const box = V(BREAKER.x, height(BREAKER.x, BREAKER.z) + 1.45, BREAKER.z), lever = function* () { yield* K.turn(E, box, 0.6, 56); yield* K.choose(E, arm, [{ at: box, words: 'Throw the breaker' }], { near: 0.95, follow: 0.6 }); arm.hide(); sound.clank(); input.rumble(0.5, 0.4, 90); };
    yield* lever(); M.show.breaker = 1; sound.tone({ type: 'sawtooth', freq: 48, to: 70, len: 1.3, vol: 0.05 }); spin = 0.5; yield* S.wait(1.2); spin = 0; sound.clank(); yield* S.wait(0.5); M.show.breaker = 0; yield* S.fade(1, 0.25); E.shut = true; D.near(false); S.wide(true); S.par(S.shot([front(4.6, -2.2, 0.3), front(0, 0, 0), 42], [front(4.2, -2, 0.25), front(0, 0, 0), 40], 9)); yield* S.fade(0, 0.25); yield* says(DEE.trip); yield* S.fade(1, 0.25); S.wide(false); E.shut = false; K.eyes(E, 0.6); yield* S.fade(0, 0.25);
    // The nut.
    m.updateMatrixWorld(true); const nut = m.localToWorld(V(0, 0.55, 0.46)), W = S.add(wrench()), g = new THREE.Vector3(); yield* K.turn(E, nut, 0.6, 46); yield* K.choose(E, arm, [{ at: nut, words: 'Put the biggest wrench on it' }], { near: 0.9, follow: 0.7 }); sound.tock(0.6);
    const set1 = a => { W.position.copy(nut); W.rotation.set(0, m.rotation.y, 0); W.rotateZ(a); W.updateMatrixWorld(true); arm.grip(W.localToWorld(g.set(0, 0.32, 0)), el(), V(0, 1, 0), 0.02, 0.75); }; set1(0.9);
    for (let i = 0; i < 3; i++) { yield* S.press(['Pull', 'And again', 'Once more, for the paperwork'][i]); let c1 = 0; for (let t = 0; t < 0.55;) { t += yield; const k = ease(t / 0.55); set1(0.9 - 1.5 * k); m.nut.rotation.z = -(i + k) * 1.5; if (k - c1 > 0.2) { c1 = k; sound.tock(0.2 + 0.1 * i); } } input.rumble(0.5, 0.3, 80); if (i < 2) for (let t = 0; t < 0.3;) { t += yield; set1(-0.6 + 1.5 * ease(t / 0.3)); } }
    sound.tone({ type: 'sine', freq: 784, len: 0.9, vol: 0.05 }); yield* S.wait(0.3); W.visible = false; arm.hide(); yield* lever(); M.show.breaker = 3; sound.axe(); yield* S.wait(0.4); want = 1.5; yield* S.wait(1); yield* S.fade(1, 0.35);
    // It runs.
    E.shut = true; D.near(false); S.wide(true); music.cue('mended'); note('lift'); dee.see(null); want = 2.6; const run = S.par((function* () { for (;;) { S.look(front(4.8, 1.8, 0.2), front(0, 0, 0), 44); yield; } })()); S.par(S.fade(0, 0.5)); yield* S.wait(1); yield* says(DEE.runs); yield* S.wait(2.6); yield* S.fade(1, 0.4); run.gen.return();
    // And you, on the chair behind, with your bike.
    D.show('none'); gone = Math.max(gone, 34); const back = rope.total / Math.floor(rope.total / GAP.chair), you = folk('You', l.from[0], l.from[1], l.heading, { sit: 1, seat: 0.46, glide: true }), up = S.par((function* () { for (;;) { onChair(you, gone - back, 0); dee.see(face(you)); S.look(front(5, -2.2, 0.9), front(-4, 0, 0.1), 46); yield; } })());
    yield* S.fade(0, 0.6); yield* S.wait(0.6); yield* says(DEE.ride); yield* S.wait(0.6); yield* S.fade(1, 0.35); up.gen.return(); you.g.visible = false; S.wide(false);
    const R = D.eyes({ x: l.from[0], z: l.from[1], face: l.heading, h: 0, pitch: -0.08, turn: [3.1, 0.7], fov: 62 }); let t = 0, sees = true;
    S.par((function* () { while (sees) { const dt = yield; t += dt; const c = rope.at(START + gone - back), h = c.heading; R.at.set(c.x + Math.sin(h) * 0.34, c.y - 1.2 + 0.012 * Math.sin(t * 1.9), c.z + Math.cos(h) * 0.34); b.x = R.at.x; b.z = R.at.z; R.aim(dt, 0.8); R.see(); } })());
    yield* S.fade(0, 0.4); yield* S.wait(4.5); yield* S.fade(1, 0.6); sees = false;
  }

  // The top of the hill, everything below, and a signal at the other end of it.
  function* round() {
    const o = l.boards[1].stop.off.up; D.place(o.x + Math.sin(o.heading) * 7, o.z + Math.cos(o.heading) * 7, o.heading); const s = REPAIRS.signal, at = { x: s.x, z: s.z };
    yield* roam(function* () { D.goal(DAY.goals.signal, at); yield* D.taken(at, DAY.take.signal, 7); }, 13);
  }

  // ---- The signal: a nest made of winter. ----
  function* signal() {
    held(16.7, 'broken'); D.sunset('rose'); const s = REPAIRS.signal, q = set(D, K, { x: s.x + Math.sin(s.yaw) * 0.85, z: s.z + Math.cos(s.yaw) * 0.85 }, { exact: true, yaw: s.yaw + PI }), y = height(s.x, s.z), hw = q.at(-1.5, -0.9), hal = folk('Hal', hw.x, hw.z, q.yaw + 0.5), cast = { Hal: hal };
    const steps2 = q.put(solid([...[-0.24, 0.24].flatMap(x => [[B(0.05, 2.1, 0.05), 0xb98a52, x, 1.0, 0.2, 0.18], [B(0.05, 2.1, 0.05), 0xb98a52, x, 1.0, -0.2, -0.18]]), ...[0.4, 0.8, 1.2, 1.6].map(h => [B(0.46, 0.035, 0.1), 0xa57b4c, 0, h, -0.32 + h * 0.18]), [B(0.52, 0.04, 0.3), 0xa57b4c, 0, 2.0, 0]]), 0, 0, 0), lamp = (a, up, f) => V(s.x + Math.cos(s.yaw) * a + Math.sin(s.yaw) * f, y + up, s.z - Math.sin(s.yaw) * a + Math.cos(s.yaw) * f); void steps2;
    const door = S.add(new THREE.Group()); door.position.copy(lamp(-0.16, 3.35, 0.2)); door.rotation.y = s.yaw; door.add(solid([[B(0.32, 0.2, 0.02), IRON, 0.16, -0.22, 0], [B(0.32, 0.2, 0.02), IRON, 0.16, 0.25, 0], [B(0.05, 0.3, 0.02), IRON, 0.025, 0.02, 0], [B(0.05, 0.3, 0.02), IRON, 0.295, 0.02, 0]])); const nut = S.add(solid([[C(0.022, 0.022, 0.03, 6).rotateX(PI / 2), STEEL]])); nut.position.copy(lamp(0.13, 3.13, 0.225)); nut.rotation.y = s.yaw;
    const nest = S.add(solid([[new THREE.TorusGeometry(0.06, 0.026, 6, 14).rotateX(PI / 2), 0xe6dcc0], ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 0.05 + 0.02 * (i % 3); return [B(0.075, 0.003, 0.018), [0xf6efdb, 0xe2d6b4, 0xd9c9a0, 0xc9d3d6][i % 4], Math.cos(a) * r, 0.012 * (i % 4) - 0.012, Math.sin(a) * r, 0.5 * Math.sin(i), -a, 0.4 * Math.cos(i * 1.7)]; })])); nest.position.copy(lamp(0, 3.23, 0.25)); nest.visible = false;
    K.lean(q.v(1.9, 0, -1.6), q.yaw + 0.5, 0.05); const you = folk('You', q.at(0.95, -1.5).x, q.at(0.95, -1.5).z, q.yaw), top = lamp(0, 3.3, 0); you.see(top); hal.see(top); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); const wide = q.cam(3.6, 1.6, -7, V(s.x, y + 2, s.z)); S.par(S.shot([wide, V(s.x, y + 2.1, s.z), 46], [wide.clone().lerp(top, 0.16), V(s.x, y + 2.3, s.z), 44], 9)); yield* S.wait(1.4); for (const w of SIGNAL.hal) { murmur(w.split(':')[0], w); yield* S.line(w); } yield* S.fade(1, 0.4);
    S.wide(false); you.g.visible = false; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 0, pitch: -0.06, turn: [1.3, 1.1], fov: 46 }), arm = K.hand(SKIN), W = S.add(wrench()), g = V(0, 0, 0), el = () => E.p(0.42, -0.5, 0.02); E.at.y = y + 3.42; W.scale.setScalar(0.6); W.visible = false; K.eyes(E, 0.6); hal.see(E.at); yield* S.fade(0, 0.5);
    yield* K.choose(E, arm, [{ at: nut.position.clone(), words: 'Put a wrench on it' }], { near: 0.95, follow: 0.5 }); W.visible = true; let c0 = 0; yield* S.hold('Hold to undo it', 1.3, k => { W.position.copy(nut.position); W.rotation.set(0, s.yaw, 0); W.rotateZ(-0.6 + 1.9 * k); W.updateMatrixWorld(true); nut.rotation.z = 1.9 * k; arm.grip(W.localToWorld(g.set(0, 0.34, 0)), el(), V(0, 1, 0), 0.014, 0.75); if (k - c0 > 0.12) { c0 = k; sound.tock(0.25); } }); W.visible = nut.visible = false; arm.hide(); nest.visible = true; sound.creak?.(0.3); for (let t = 0; t < 0.7;) { t += yield; door.rotation.y = s.yaw - 1.9 * ease(t / 0.7); }
    yield* talk(E, cast, SIGNAL.nest, { stay: true }); yield* K.choose(E, arm, [{ at: nest.position.clone(), words: 'Lift it out' }], { near: 0.95, follow: 0.6 }); yield* K.get(arm, E, nest, { up: 0, r: 0.05, secs: 0.6, reach: 0.35, gone: false }); arm.hide(); nest.visible = false; yield* talk(E, cast, SIGNAL.roof); yield* K.turn(E, lamp(0, 3.7, 0.1), 0.6, 50);
    { const from = E.p(0.16, -0.24, 0.46), to = lamp(0, 3.81, 0.1); nest.position.copy(from); nest.visible = true; yield* S.press('Put it on the roof'); for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.9); nest.position.lerpVectors(from, to, k); nest.position.y += 0.1 * Math.sin(k * PI); arm.grip(nest.position, el(), V(0, 1, 0), 0.05, 0.6); } arm.hide(); sound.tock(0.2); }
    yield* K.turn(E, lamp(0, 3.4, 0.2), 0.5, 44); yield* K.choose(E, arm, [{ at: lamp(0, 3.4, 0.2), words: 'Slide the green across' }], { near: 0.95, follow: 0.7 }); arm.hide(); sound.clank(); M.show.signal = true; note('signal'); sound.tone({ type: 'sine', freq: 659, len: 1.2, vol: 0.06 }); sound.tone({ type: 'sine', freq: 988, len: 1.5, vol: 0.05, at: 0.18 }); yield* S.wait(1.3); yield* S.fade(1, 0.4); E.shut = true; D.near(false); door.visible = false;
    yield* train();
  }

  // It comes in, on time, and somebody gets down who has read it.
  function* train() {
    const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), deck = height(q.at(0, 6.4).x, q.at(0, 6.4).z) + 0.1, cars = ghostCars(scene), p = (a, z) => q.at(a, z); S.later(() => cars.forEach(c => c.g.removeFromParent())); M.coach() && (M.coach().visible = false);
    cars.forEach(c => c.mats.forEach((m, i) => { m.color.setHex([0x4f8a6c, 0xd8c9a0, 0xffd58a, 0xffc873, 0x22262a][i]); m.opacity = 1; })); const hal = folk('Hal', p(0.6, 3.1).x, p(0.6, 3.1).z, q.yaw - 0.6), you = folk('You', p(-0.7, 2.9).x, p(-0.7, 2.9).z, q.yaw - 0.5), ines = folk('Ines', p(-3, 4.1).x, p(-3, 4.1).z, q.yaw + PI); ines.g.visible = false; hal.see(q.v(-20, 2, 6)); you.see(q.v(-20, 2, 6));
    const IN = 7; let u = 0; S.par((function* () { for (;;) { const k = clamp(u / IN, 0, 1), d = -75 * (1 - k) ** 2; cars.forEach((c, i) => { const a = d - 14 + (cars.length - 1 - i) * CAR, g = q.at(a, 6.4); c.g.position.set(g.x, deck + (k < 1 ? 0.012 * Math.sin(u * 9 + i) : 0), g.z); c.g.rotation.set(0, q.yaw, 0); c.g.visible = true; }); u += yield; } })());
    music.cue('mended'); K.lean(q.v(3.2, 0, 0.6), q.yaw + PI / 2, 0.05); sound.tone({ noise: true, freq: 240, len: 6.5, vol: 0.12 }); for (const f of [330, 415]) sound.tone({ type: 'triangle', freq: f, len: 1.1, vol: 0.04, at: 0.5 }); S.wide(true); const from = q.v(6.4, 1.8, 4.3), to = q.v(-6, 1.7, 4); S.par(S.fade(0, 0.5)); yield* S.shot([from, to, 48], [q.v(5.2, 1.7, 4.2), to, 46], IN + 0.4); sound.tone({ noise: true, freq: 700, len: 0.9, vol: 0.05 }); hal.see(face(you)); murmur('Hal', SIGNAL.train[0]); yield* S.line(SIGNAL.train[0]); yield* S.wait(0.7); murmur('Hal', SIGNAL.train[1]); yield* S.line(SIGNAL.train[1]); yield* S.fade(1, 0.4);
    S.wide(false); you.g.visible = false; ines.g.visible = true; const e = p(-0.2, 1.5), E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: 0, turn: [1.2, 0.5], fov: 48 }), arm = K.hand(SKIN), cast = { Hal: hal, Ines: ines }; ines.see(E.at); hal.see(E.at); { const h = p(1.6, 2.2); Object.assign(hal.want, { x: h.x, z: h.z, face: q.yaw - PI / 2 - 0.4 }); hal.g.userData.life.placed = false; } K.eyes(E, 0.6); S.par(ines.walk(p(-0.9, 3.5).x, p(-0.9, 3.5).z, 1.2)); yield* S.fade(0, 0.4); yield* S.wait(0.9); yield* talk(E, cast, SIGNAL.ines); ines.see(null); S.par(ines.walk(p(-6, 0).x, p(-6, 0).z, 1.4)); yield* S.wait(1.5); yield* talk(E, cast, SIGNAL.end); yield* read(E, arm, listPaper(2, LIST2), 'Fold it up'); yield* S.fade(1, 0.8);
  }

  // All of it mended but the bridge. The train is in, for whenever you are.
  function* rest() {
    const g = P.gate; D.place(g.x, g.z, g.face); yield* roam(function* () { yield* S.wait(1); S.say(LEAVE.say, 6); yield* board(D, LEAVE); }, 17.4); yield* S.fade(1, 0.8);
  }

  // Before it goes: what you think has happened to Wren, and Hal's number.
  function* asking() {
    held(17.5, 'broken'); D.sunset('rose'); const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), deck = height(q.at(0, 6.4).x, q.at(0, 6.4).z) + 0.1, cars = ghostCars(scene); S.later(() => cars.forEach(c => c.g.removeFromParent())); M.coach() && (M.coach().visible = false);
    cars.forEach((c, i) => { c.mats.forEach((m, j) => { m.color.setHex([0x4f8a6c, 0xd8c9a0, 0xffd58a, 0xffc873, 0x22262a][j]); m.opacity = 1; }); const g = q.at(-14 + (cars.length - 1 - i) * CAR, 6.4); c.g.position.set(g.x, deck, g.z); c.g.rotation.set(0, q.yaw, 0); c.g.visible = true; });
    const h = q.at(-1.1, 3.1), e = q.at(0.5, 2.0), hal = folk('Hal', h.x, h.z, q.yaw + PI / 2), E = D.eyes({ x: e.x, z: e.z, face: D.toward(e.x, e.z, h.x, h.z), h: 1.6, pitch: 0, turn: [1.2, 0.5], fov: 48 }), arm = K.hand(SKIN), cast = { Hal: hal }; K.lean(q.v(3.2, 0, 0.6), q.yaw + PI / 2, 0.05); D.show('none'); { const w = S.add(new THREE.PointLight(0xffc27a, 7, 7, 1.2)); w.position.copy(q.v(0.4, 2.5, 1.5)); } K.eyes(E, 0.6); hal.see(E.at); S.dark = 1; yield* S.fade(0, 0.6); yield* S.wait(0.4);
    yield* talk(E, cast, ASK.think); yield* S.wait(0.4); hal.do('give'); yield* talk(E, cast, ASK.give); yield* read(E, arm, timetable(0), 'Put it in the book'); yield* S.fade(1, 0.8);
  }
  return [{ id: 'morning', run: morning }, { id: 'up', run: up }, { id: 'lift', run: lift }, { id: 'round', run: round }, { id: 'signal', run: signal }, { id: 'rest', run: rest }, { id: 'ask', run: asking }];
}
