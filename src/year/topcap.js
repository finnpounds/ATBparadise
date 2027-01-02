// Story mode, October 1 (the day after the winds are back: docs/story-islands.md, "Where the rain went"): all the rain there has been since April is in the storm that goes round Topcap, over Old Chainstay's sea (skytown.js), and the four winds have opened its gates.
// You fly up there in Linnet's seaplane, let it out with the one other person who is outdoors, and come down with it under a parachute; and the lake fills (lakebed.js). The words are in skywords.js.
// The flying and the jump are the game's own (planes.js, flying.js), in a free stretch: nothing here moves a plane.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { SLACK, FOLK as AT } from '../slackline.js';
import { WHO } from '../slackfolk.js';
import { planeMesh, PAINT } from '../planeMesh.js';
import { SKY as TOWN, STORM, OUT, GATES, VALVE, rimAt, overhead, holdGates } from '../skytown.js';
import { people, yours as island, board, COAT, LINNET, PHILO } from './kit.js';
import { LOCALS } from './locals.js';
import { lakebed, LEVELS, PLANE, floorAt } from './lakebed.js';
import { SKY as W } from './skywords.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), PI = Math.PI, OCT = 7.05, DEEP = 0.36;      // DEEP: how far the hull sits in the water (planes.js DRAFT)
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
// The gate nearest the lake, and the end of the runway beyond it.
const GATE = GATES.find(g => g.n === 'Tubeless'), STRIP = { x: 912, z: -1070 };

export function steps(D) {
  const { S, V, lerp, ease, sound, input, state, b, height } = D, K = handy(D), { talk, murmur, folk, face } = people(D, K, { ...LOCALS, Linnet: LINNET, Philo: PHILO }), SKIN = { sleeve: 0x2f56a8 }, T = window.slack, { flying, planes } = window;
  const deck = (u, v, up = 0) => { const [x, z] = SLACK.at(u, v); return V(x, SLACK.y + up, z); }, bed = floorAt(...PLANE), OFF = Math.atan2(GATE.x - bed.x, GATE.z - bed.z), side = (a, f) => ({ x: bed.x + Math.cos(OFF) * a + Math.sin(OFF) * f, z: bed.z - Math.sin(OFF) * a + Math.cos(OFF) * f });
  const wait = function* (secs, each) { for (let t = 0; t < secs;) { t += yield; each?.(Math.min(1, t / secs), t); } };
  // The dry lake as July left it, and its month. L: what is on its bed.
  let L = null;
  const held = (h, sky = 'broken', level = LEVELS.gone) => { D.dress(state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(h); D.sky(sky, { wind: 8, cut: true }); state.weather.wet = 0; T.mesh.look(0, 1); T.lean(0, true); D.host.lake(level); T.dry(level > 0); holdGates(true); STORM.out = 1; S.later(() => { STORM.out = 1; }); L = level ? lakebed(D, { far: false, plane: false }) : null; L?.pool.size(0); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8f8260, 0.4)); };
  const seaplane = (p, wheels) => { const m = planeMesh('sea', PAINT.sea); m.wheels?.(wheels); m.body.rotation.order = 'YXZ'; m.body.position.copy(p); m.body.rotation.y = OFF; return S.add(m.body); };

  // ---- By the plane on the dry lake, under the one cloud there is. ----
  function* stuck() {
    held(11); D.show('none'); const p = seaplane(V(bed.x, bed.y + 0.02, bed.z), 1), low = z => { p.rotation.z = 0.085 * z; p.rotation.x = 0.045 * z; }, l = side(-3.4, 1.6), e = side(-5.6, -1.2), F = folk('Linnet', l.x, l.z, D.toward(l.x, l.z, e.x, e.z)), cast = { Linnet: F }, top = V(TOWN.x, TOWN.y + 26, TOWN.z); low(1); S.par((function* () { for (;;) { const k = p.rotation.z; yield; if (!k) return; } })());
    { const eye = side(-15, -26), at = V(eye.x, height(eye.x, eye.z) + 2.2, eye.z), to = V(lerp(bed.x, TOWN.x, 0.4), 150, lerp(bed.z, TOWN.z, 0.4)); S.wide(true); S.dark = 1; S.title(W.title); S.par(S.fade(0, 1.2)); S.par(S.shot([at, to, 58], [at.clone().lerp(p.position, 0.12), to, 52], 7)); yield* S.wait(5.2); S.title(''); yield* S.fade(1, 0.35); S.wide(false); }
    const E = D.eyes({ x: e.x, z: e.z, face: Math.atan2(l.x - e.x, l.z - e.z), h: 1.6, pitch: 0, turn: [1.7, 0.9], fov: 52 }), arm = K.hand(SKIN), other = K.hand({ ...SKIN, left: true }); K.eyes(E, 0.6); F.see(top); yield* S.fade(0, 0.5); yield* S.wait(0.5); F.see(E.at); yield* talk(E, cast, W.ask.slice(0, 1)); F.see(top); yield* K.turn(E, top, 0.8, 40); yield* talk(E, cast, W.ask.slice(1), { stay: true }); yield* S.wait(0.4); yield* talk(E, cast, W.stuck);
    // One wheel is down in the mud to its axle.
    const w = side(-1.35, 0.5), m = V(w.x, height(w.x, w.z), w.z), mud = S.add(solid(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 2 * PI; return [new THREE.IcosahedronGeometry(0.17 + 0.05 * (i % 3), 0).scale(1.2, 0.7, 1), i % 2 ? 0x7d694f : 0x8d785c, 0.42 * Math.cos(a), 0.05, 0.52 * Math.sin(a)]; }))); mud.position.copy(m); yield* K.turn(E, m, 0.6, 40);
    yield* S.hold(W.dig, 2.2, k => { const u = (k * 5) % 1, d = Math.sin(u * PI); arm.grip(m.clone().add(V(0.1 - 0.5 * u, 0.16 + 0.2 * d, 0.1)), E.p(0.4, -0.6, 0.02), V(0, 1, 0), 0.05, 0.7); other.grip(m.clone().add(V(0.05 - 0.5 * ((u + 0.5) % 1), 0.16 + 0.2 * Math.abs(Math.cos(u * PI)), -0.2)), E.p(-0.4, -0.6, 0.02), V(0, 1, 0), 0.05, 0.7); mud.scale.set(1 + 0.4 * k, 1 - 0.75 * k, 1 + 0.4 * k); if (S.on && Math.random() < 0.07) { sound.tone({ noise: true, freq: 420, len: 0.2, vol: 0.05 }); input.rumble(0.25, 0.1, 70); } }); arm.hide(); other.hide();
    sound.clank(); input.rumble(0.6, 0.4, 120); S.par(K.turn(E, V(bed.x, bed.y + 1.8, bed.z), 0.5, 56)); yield* wait(0.7, k => low(1 - ease(k))); yield* S.wait(0.4); F.see(E.at); yield* talk(E, cast, W.free); yield* talk(E, cast, W.chute); yield* S.wait(0.4); yield* S.fade(1, 0.5);
  }

  // ---- Up, in through the gate, and down on the town. Yours to fly. ----
  const there = q => overhead(q.x, q.z) && (flying.on() ? planes.plane()?.y : b.y) > TOWN.y - 12;
  function* up() {
    const s = side(-4, -1.5), l = side(-5.5, 3); held(11.4); D.show('ride'); D.place(s.x, s.z, OFF);
    island(D, { jobs: () => [{ id: 'topcap', group: 'Story', title: W.goal, note: W.note, at: flying.on() ? GATE : bed }], shop: null, book: null, bridge: false });
    yield* D.free(function* () {
      const c = planes.park('sea', { x: bed.x, z: bed.z, heading: OFF }, PAINT.sea), F = folk('Linnet', l.x, l.z, OFF); D.offer(() => flying.on() || c.away ? null : c.p, W.take, () => planes.start(c), 8); S.later(() => { if (planes.plane() === c.p) planes.abandon(); planes.fleet.splice(planes.fleet.indexOf(c), 1); c.m?.body.removeFromParent(); });
      let was = '', on = 0, lost = 0, slow = false; const goal = (k, words, at) => { if (was !== k) { was = k; D.goal(words, at); } };
      for (;;) {
        const dt = yield, q = D.me(), p = planes.plane(), away = Math.hypot(q.x - TOWN.x, q.z - TOWN.z), inside = away < STORM.r;
        if (inside !== wet) { wet = inside; D.sky(wet ? 'rain' : 'broken', { wind: 8, ease: 2 }); }
        if (p) { F.see(V(p.x, p.y, p.z)); if (!inside) goal('gate', W.gate, GATE); else { goal('land', W.land, STRIP); if (!slow && p.y > TOWN.y - 30) { slow = true; S.say(W.slow, 5); } } } else goal('plane', W.goal, c.p);
        const down = there(q) && (p ? p.on === 'land' && Math.abs(p.v) < 2.5 : !flying.on()); on = down ? on + dt : 0; if (on > 0.8) return;
        // Down somewhere else, with the plane gone home without you.
        lost = !flying.on() && !there(q) && Math.hypot(q.x - c.p.x, q.z - c.p.z) > 70 ? lost + dt : 0; if (lost > 3) { lost = 0; yield* S.fade(1, 0.5); planes.home(c); D.place(s.x, s.z, OFF); slow = false; S.say(W.back, 4); yield* S.fade(0, 0.5); }
      }
    }, { hour: 11.4, month: OCT }); D.goal(null);
  }
  let wet = false;

  // ---- The valve in the middle of it, with a bar through its nut. ----
  const brolly = () => { const o = solid([[new THREE.ConeGeometry(0.72, 0.3, 10, 1, true), 0x2f7f86, 0, 0.98, 0], [C(0.012, 0.012, 1.2, 6), 0x4a3a2a, 0, 0.5, 0], [new THREE.TorusGeometry(0.05, 0.012, 6, 10, PI), 0x4a3a2a, 0.05, -0.1, 0, PI]]); o.traverse(q => { if (q.material) q.material.side = THREE.DoubleSide; }); return o; };
  function* valve() {
    held(12.5, 'rain'); D.show('none'); D.place(VALVE.x - 14, VALVE.z + 6, PI / 2); D.show('none'); const y = TOWN.y, R = 8.4, bar = S.add(solid([[C(0.075, 0.075, 2 * R + 1.4, 10).rotateZ(PI / 2), 0x6a4b32, 0, 0, 0], ...[-1, 1].map(s => [C(0.1, 0.1, 0.9, 10).rotateZ(PI / 2), 0xc8402f, s * (R + 0.2), 0, 0])])); bar.position.set(VALVE.x, y + 1.32, VALVE.z);
    const A0 = 0.35, at = (a, s) => ({ x: VALVE.x + s * Math.cos(a) * R + 0.42 * Math.sin(a) * -s, z: VALVE.z - s * Math.sin(a) * R + 0.42 * Math.cos(a) * -s }), turn = a => { bar.rotation.y = a; }; turn(A0);
    const f = at(A0, -1), F = folk('Philo', f.x, f.z, 0), cast = { Philo: F }, U = S.add(brolly()), h = V(0, 0, 0); let open = 1; F.want.hands = [null, [0.18, 1.12, 0.3]]; S.par((function* () { for (;;) { F.hand(1, h); U.position.copy(h); U.rotation.set(open > 0.5 ? 0 : 0.2, 0, open > 0.5 ? -0.08 : 2.7); U.scale.set(lerp(0.2, 1, open), 1, lerp(0.2, 1, open)); yield; } })());
    { const eye = V(VALVE.x + 5, y + 3, VALVE.z - 25), to = V(VALVE.x, y + 12, VALVE.z); S.wide(true); S.dark = 1; S.look(eye, to, 58); S.par(S.fade(0, 0.8)); S.par(S.shot([eye, to, 60], [eye.clone().lerp(to, 0.2), to, 54], 5)); yield* S.wait(4); yield* S.fade(1, 0.35); S.wide(false); }
    const e = { x: f.x - 2.3, z: f.z + 1.5 }, E = D.eyes({ x: e.x, z: e.z, face: Math.atan2(f.x - e.x, f.z - e.z), h: 1.6, pitch: 0, turn: [1.7, 1.2], fov: 50 }); F.want.face = D.toward(f.x, f.z, e.x, e.z); K.eyes(E, 0.6); F.see(E.at); yield* S.fade(0, 0.5); yield* S.wait(0.4); yield* talk(E, cast, W.philo); yield* S.wait(0.2); yield* talk(E, cast, W.since); yield* S.wait(0.3); const top = V(VALVE.x, y + 30, VALVE.z); yield* K.turn(E, top, 0.8, 58); yield* S.line(W.valve[0]); yield* talk(E, cast, W.valve.slice(1)); yield* S.press(W.bar); yield* S.fade(1, 0.35); E.shut = true;
    // The two of you, one at each end, round and round.
    const you = D.folk(COAT, 0, 0, 0, { rest: 0 }), both = [[you, 1], [F, -1]], stand = a => { for (const [q, s] of both) { const o = at(a, s); Object.assign(q.want, { x: o.x, z: o.z, face: Math.atan2(-s * Math.sin(a), -s * Math.cos(a)) }); } turn(a); }; for (const [q] of both) q.want.hands = [[-0.24, 1.2, 0.4], [0.24, 1.2, 0.4]]; F.see(null); U.visible = false; stand(A0); const wide = V(VALVE.x + 5, y + 6.4, VALVE.z - 17), mid = V(VALVE.x, y + 1.7, VALVE.z); S.wide(true); S.look(wide, mid, 56); yield* S.wait(0.2); yield* S.fade(0, 0.4);
    let groan = 0; yield* S.hold(W.push, 3, (k, dt = 1 / 60) => { stand(A0 + 1.7 * k * k); for (const [q] of both) q.g.rotation.x = 0.12; groan -= dt; if (S.on && groan < 0) { groan = 0.5; sound.tone({ type: 'sawtooth', freq: 70 + 40 * k, to: 58, len: 0.45, vol: 0.05 }); input.rumble(0.35, 0.3, 160); } }); for (const [q] of both) q.g.rotation.x = 0;
    // Off it goes: a hiss, all of it, straight up; and the wall of cloud goes out over the sea in every direction.
    sound.clank(); input.rumble(1, 0.9, 700); for (let i = 0; i < 4; i++) sound.tone({ noise: true, freq: 5200 - 900 * i, to: 1500, len: 3.4, vol: 0.09 - 0.015 * i, at: i * 0.6 }); for (const [q] of both) { q.want.hands = null; q.see(top); }
    const jet = S.add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa7b5, transparent: true, opacity: 0.75 }), 60)), o = new THREE.Object3D(); jet.frustumCulled = false; let blow = 1; S.par((function* () { for (let t = 0; jet.parent;) { t += yield; for (let i = 0; i < 60; i++) { const k = (t * 0.55 + i / 60) % 1, up = 90 * k ** 0.7, r = (0.5 + 11 * k) * blow; o.position.set(VALVE.x + Math.sin(i * 2.4) * r * 0.7, y + 33.6 + up, VALVE.z + Math.cos(i * 2.4) * r * 0.7); o.scale.setScalar(t < k / 0.55 ? 0.001 : Math.max(0.001, r * (1 - k * 0.55))); o.updateMatrix(); jet.setMatrixAt(i, o.matrix); } jet.instanceMatrix.needsUpdate = true; } })());
    S.par(S.shot([wide, mid, 56], [V(VALVE.x + 5, y + 2.2, VALVE.z - 21), V(VALVE.x, y + 38, VALVE.z), 66], 2.6)); yield* S.wait(3.4); yield* S.fade(1, 0.25);
    { D.sky('fair', { wind: 10 }); state.weather.wet = 0; const eye = V(TOWN.x - 26, y + 24, TOWN.z + 84), to = V(TOWN.x - 330, y + 30, TOWN.z - 40); S.look(eye, to, 62); S.par(S.fade(0, 0.4)); S.par((function* () { yield* wait(8, k => { STORM.out = 1 + 3.2 * ease(k) * k; }); })()); S.par(S.shot([eye, to, 62], [eye.clone().add(V(0, 5, 0)), to, 66], 6)); yield* S.wait(5.4); yield* S.fade(1, 0.35); S.wide(false); }
    blow = 0; S.drop(jet); you.leave(); open = 0; U.visible = true; { const p = at(A0, -1); Object.assign(F.want, { x: p.x, z: p.z, face: D.toward(p.x, p.z, e.x, e.z), hands: [null, [0.2, 0.8, 0.1]] }); } E.shut = false; E.see?.(); K.eyes(E, 0.6); yield* K.turn(E, face(F), 0.05, 50); const sun = V(F.want.x - 40, y + 60, F.want.z + 60); F.see(sun); yield* S.fade(0, 0.5); yield* S.wait(1.1); yield* talk(E, cast, W.stopped); yield* S.wait(0.7); yield* talk(E, cast, W.where); yield* S.wait(0.3); yield* talk(E, cast, W.how); yield* S.wait(0.4); yield* S.fade(1, 0.4); E.shut = true;
    // The edge, on the side the lake is.
    const ex = rimAt(TOWN.x + DOWN[0], TOWN.z + DOWN[1]) + 1.5, x = TOWN.x + DOWN[0] * ex, z = TOWN.z + DOWN[1] * ex, G = D.eyes({ x, z, face: Math.atan2(DOWN[0], DOWN[1]), h: 1.6, pitch: -0.36, turn: [1.2, 0.7], fov: 66 }); G.at.y = y + 1.8; K.eyes(G, 0.6); yield* S.fade(0, 0.5); yield* S.wait(0.8); yield* S.press(W.jump); sound.whoosh(); S.par(K.turn(G, V(x + DOWN[0] * 40, y - 60, z + DOWN[1] * 40), 0.4, 74)); yield* S.fade(1, 0.3);
  }
  const DOWN = (() => { const dx = bed.x - TOWN.x, dz = bed.z - TOWN.z, d = Math.hypot(dx, dz); return [dx / d, dz / d]; })();

  // ---- Down with the rain. ----
  function* down() {
    held(14.5, 'fair'); STORM.out = OUT; D.show('ride'); const from = 330, at = { x: TOWN.x + DOWN[0] * from, z: TOWN.z + DOWN[1] * from, y: 350, heading: Math.atan2(DOWN[0], DOWN[1]) }; D.place(bed.x, bed.z, at.heading); island(D, { shop: null, book: null, bridge: false }); seaplane(V(bed.x, bed.y + 0.02, bed.z), 1); { const l = side(-5.5, 3); folk('Linnet', l.x, l.z, OFF).do('wave'); }
    yield* D.free(function* () {
      D.goal(W.down, bed); let rain = false, on = 0;
      for (let t = 0; t < 150;) { const dt = yield; t += dt; if (!rain && t > 2.2) { rain = true; D.sky('rain', { wind: 8, ease: 2.5 }); S.say(W.fall, 3.5); } on = flying.on() ? 0 : on + dt; if (on > 1.6) break; }
    }, { hour: 14.5, month: OCT, begin: () => { if (!flying.jump({ ...at, name: 'Topcap', chute: true })) D.place(bed.x, bed.z, at.heading); } }); D.goal(null);
  }

  // ---- And the lake comes back: under the plane, and then right up to the boards. ----
  function* full() {
    held(16.6, 'rain', LEVELS.gone); const wy = D.world.WATERS.find(w => w.name === 'Big Lake').y + LEVELS.gone, m = planeMesh('sea', PAINT.sea), p = S.add(m.body), F = folk('Linnet', bed.x, bed.z, OFF, { sit: 1, seat: 0.4 }), seat = V(0, 0, 0); D.show('none'); m.wheels?.(1); p.rotation.order = 'YXZ'; p.position.set(bed.x, bed.y + 0.02, bed.z); p.rotation.y = OFF;
    let k = 0, afloat = false; S.par((function* () { for (let t = 0; ;) { t += yield; k = Math.min(1, t / 17); const drop = lerp(LEVELS.gone, 0, ease(k)), f = wy - drop - DEEP; D.host.lake(drop); L.boats.float(wy - drop); if (f > bed.y + 0.02) { if (!afloat) { afloat = true; sound.dip?.(0, 1, 0.6); } p.position.y = f + 0.03 * Math.sin(t * 1.1); p.rotation.z = 0.03 * Math.sin(t * 0.8); } p.updateMatrixWorld(); p.localToWorld(seat.set(...m.seat)); Object.assign(F.want, { x: seat.x, y: seat.y, z: seat.z }); F.y = seat.y; } })());
    { const e0 = side(-9.5, 9.5), e1 = side(-7, 13), eye = V(e0.x, bed.y + 1.5, e0.z), end = V(e1.x, wy + 1.7, e1.z), at = V(0, 0, 0); S.wide(true); S.par((function* () { for (let t = 0; k < 1 || t < 30;) { t += yield; if (!p.parent) return; S.look(V(lerp(eye.x, end.x, k), Math.max(lerp(eye.y, end.y, ease(k)), D.world.WATERS.find(w => w.name === 'Big Lake').y + 0.9), lerp(eye.z, end.z, k)), at.copy(p.position).setY(p.position.y + 1.5), 52); } })()); }
    const says = function* (lines) { for (const l of lines) { murmur('Linnet', l); yield* S.line(l); } };
    yield* S.fade(0, 0.7); yield* S.wait(1.4); yield* says(W.wet); yield* S.until(() => afloat, 20); yield* S.wait(0.4); yield* says(W.floats); yield* S.until(() => k > 0.96, 14); yield* S.wait(0.8); yield* S.fade(1, 0.6); S.drop(p); F.leave(); S.wide(false);
    // Casper, who has not moved.
    T.dry(false); const [u, v, a] = AT.casper.at, w = WHO.casper, [cx, cz] = SLACK.at(u, v), Q = folk('Casper', cx, cz, a, { sit: 1, seat: AT.casper.sit, hands: [[0.02, 0.72, 0.4], [0.16, 0.9, 0.52]] }); Q.y = Q.want.y = SLACK.y; Q.high = (w.look.height - 45) / 174; const c = { Casper: Q }, [gx, gz] = SLACK.at(-0.2, 21.2), G = D.eyes({ x: gx, z: gz, face: PI, h: 1.6, pitch: -0.08, turn: [1.6, 1.1], fov: 56 }); G.at.y = SLACK.y + 1.6; K.eyes(G, 0.6); yield* K.turn(G, face(Q), 0.05, 50); yield* S.fade(0, 0.6); yield* S.wait(1); yield* talk(G, c, W.luck); yield* S.wait(0.8); { const [lx, lz] = SLACK.at(3, 32); yield* K.turn(G, V(lx, SLACK.y - 0.6, lz), 1.2, 50); } yield* S.wait(0.6); for (const l of W.under) yield* S.line(l); yield* S.wait(1); yield* S.fade(1, 0.7);
  }

  // ---- As long as you like, and then after it. ----
  function* after() {
    const [x, z] = SLACK.at(0, -9); held(17.2, 'rain', 0); STORM.out = OUT; D.host.lake(0); D.full = true; D.show('ride'); D.place(x, z, 0); { const p = seaplane(V(bed.x, D.world.WATERS.find(w => w.name === 'Big Lake').y - DEEP, bed.z), 0), y = p.position.y; S.par((function* () { for (let t = 0; ;) { t += yield; p.position.y = y + 0.03 * Math.sin(t * 1.1); p.rotation.z = 0.012 * Math.sin(t * 0.8); } })()); }
    island(D, { list: () => W.later, shop: W.shop, book: null, bridge: false }); yield* D.free(function* () { D.sky('rain', { wind: 6 }); S.par((function* () { yield* S.wait(1); S.say(W.say, 5); })()); yield* board(D, W.on); D.goal(null); }, { hour: 17.2, month: OCT }); yield* S.fade(1, 0.8);
  }
  return [{ id: 'stuck', run: stuck }, { id: 'up', run: up }, { id: 'valve', run: valve }, { id: 'down', run: down }, { id: 'full', run: full }, { id: 'after', run: after }];
}
