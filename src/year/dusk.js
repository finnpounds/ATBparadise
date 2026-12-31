// Story mode's first evening on the first island (docs/story-mode.md): off the train, a list, the lamps, a table with two people at it, and a bike with a note on it. All the words are in words.js.
// Everybody here is met the same way: you roll up, the picture turns to whoever is speaking, and any button goes on to the next line. Nothing has to be found, and nothing can be failed.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { paper, table } from '../owners/things.js';
import { mug } from '../second/props.js';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';
import { ghostCars, CAR, glow } from '../repairMesh.js';
import { STATION } from '../venues.js';
import { REPAIRS } from '../world.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { ask } from '../drawbridges.js';       // the harbor's, stuck half up
import { buildBike } from '../bikeMesh.js';
import { water, SOMEBODY, BIKE } from '../water/kit.js';
import { people, yours as island, tonight, note, noted, snug, PEOPLE, COAT, OCT, HAND } from './kit.js';
import { music } from '../music.js';
import { label } from '../pad.js';
import { turnedAway } from './tools.js';
import { lenders } from './lenders.js';
import { street, drain, EVENING, AIR } from './street.js';
import { firstBike, yourBike, onTheWay, SHOP } from './firstbike.js';
import { TREE as YARD } from '../treespot.js';
import { treeMesh, dressFor } from '../skilltree.js';
import { BOUGHS } from '../skills.js';
import { jacket } from '../water/things.js';
import { HAL, LIST, TABLE, NOTE, PIM, LOCKED, BRIDGE, HOME, TREE, STREET, SIDE } from './words.js';
import { SIDES } from './sidelist.js';
import { pinned, heldUp } from './sketch.js';
import { RIDE } from './bikewords.js';

const PI = Math.PI;
const PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
export const rider = { who: COAT, get bike() { return yourBike(); }, mark: null };      // the one Dana gave you, with the bars you picked (firstbike.js)
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, sound, input, b, height, scene } = D, K = handy(D), { talk, murmur, face, folk, listPaper, read } = people(D, K), hands = { sleeve: 0x2f56a8 }, R = REPAIRS.lamps, SKIN = { ...hands };
  // Two lights of the story's own, so that faces can be read at dusk: a violet fill, and a warm lamp put where people are talking.
  const warm = new THREE.PointLight(0xffc27a, 0, 9, 1.1), warmAt = (x, y, z, i = 9) => { warm.position.set(x, y, z); warm.intensity = i; };
  ask(id => id !== 'bascule');      // the drawbridge is stuck, in the scenes and after them
  const set0 = (hour, lamps = 0) => { D.dress(rider.bike, { who: COAT, mark: null }); D.host.month(OCT); D.clock(hour); D.sky('broken', { wind: 3 }); D.sunset('rose'); D.state.weather.wet = 0.7; const M = D.host.mended; M.show.lamps = lamps; M.show.door = 1; M.show.tick = 0; const fill = new THREE.HemisphereLight(0xd9c2ff, 0x8a6a52, 0.95); S.add(fill); S.add(warm); warm.intensity = 0; const coach = M.coach(); if (coach) { coach.visible = false; S.later(() => { coach.visible = true; }); } S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  // ---- Off the train. ----
  function* platform() {
    set0(17.35); const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), deck = height(q.at(0, 6.4).x, q.at(0, 6.4).z) + 0.1, cars = ghostCars(scene); S.later(() => cars.forEach(c => c.g.removeFromParent()));
    cars.forEach(c => c.mats.forEach((m, i) => { m.color.setHex([0x4f8a6c, 0xd8c9a0, 0xffd58a, 0xffc873, 0x22262a][i]); }));
    const stand = (a, z, up = 0) => q.v(a, up, z), at = (F, a, z, turn) => { const g = q.at(a, z); Object.assign(F.want, { x: g.x, z: g.z, face: q.yaw + turn }); F.g.userData.life.placed = false; };
    const you = folk('You', q.at(0, 2.4).x, q.at(0, 2.4).z, q.yaw + PI), hal = folk('Hal', q.at(2.4, -1.5).x, q.at(2.4, -1.5).z, q.yaw), sack = S.add(solid([[B(0.36, 0.27, 0.2), 0x7a6a44, 0, 0.135, 0], [B(0.37, 0.2, 0.02), 0x8a7850, 0, 0.18, 0.105, 0.1], [new THREE.TorusGeometry(0.13, 0.012, 6, 18, PI), 0x4a3a26, 0, 0.27, 0]])); q.put(sack, -0.5, 0, 2.3, 0.3);
    D.show('none');      // your bike is at the shop yet
    let u = 0; const frame = () => cars.forEach((c, i) => { const a = 0.55 * Math.max(0, u - 1.5) ** 2 - 14 + (cars.length - 1 - i) * CAR, g = q.at(a, 6.4); c.g.position.set(g.x, deck, g.z); c.g.rotation.set(0, q.yaw, 0); c.g.visible = a < 150; for (const m of c.mats) m.opacity = clamp((150 - a) / 40, 0, 1); });
    S.par((function* () { for (;;) { frame(); u += yield; } })()); sound.tone({ noise: true, freq: 260, len: 5, vol: 0.12 }); hal.see(face(you));
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); yield* S.shot([stand(0, -22, 2.1), stand(0, 0, 2.0), 38], [stand(0, -15.5, 2.0), stand(0, 0, 1.9), 36], 9); hal.do('wave'); yield* S.wait(1); yield* S.fade(1, 0.35);
    S.wide(false); you.g.visible = sack.visible = false; at(hal, 0.12, -4.1, 0); const e = q.at(0, -1.9), E = D.eyes({ x: e.x, z: e.z, face: q.yaw + PI, h: 1.6, pitch: 0.02, turn: [0.9, 0.5], fov: 44 }), arm = K.hand(SKIN), cast = { Hal: hal }; hal.see(E.at); { const l = q.v(0.9, 2.5, -2.4); warmAt(l.x, l.y, l.z, 5); } K.eyes(E, 0.6); yield* S.fade(0, 0.4);
    yield* talk(E, cast, HAL.hello); yield* talk(E, cast, HAL.list); yield* read(E, arm, listPaper()); yield* talk(E, cast, HAL.lamps); yield* talk(E, cast, RIDE); yield* S.fade(1, 0.5);
  }

  // A lamp comes on: a note up from the one before.
  const NOTES = [392, 440, 494, 587, 659, 784], lampOn = n => { D.host.mended.show.lamps = n; const f = NOTES[Math.min(NOTES.length, n) - 1]; sound.tone({ type: 'sine', freq: f, len: 1.5, vol: 0.07 }); sound.tone({ type: 'sine', freq: f * 2, len: 0.9, vol: 0.025, at: 0.02 }); sound.tock(0.4); };
  // Your bike light, as seen on the road in front of you.
  const bikeLight = () => { const h = glow(0xfff0c8, 0.5), pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: h.material.map, color: 0xffe2a8, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(h); S.add(pool); return on => { h.visible = pool.visible = on !== false; const x = Math.sin(b.heading), z = Math.cos(b.heading); h.position.set(b.x + x * 0.75, b.y + 0.95, b.z + z * 0.75); pool.position.set(b.x + x * 4.6, height(b.x + x * 4.6, b.z + z * 4.6) + 0.1, b.z + z * 4.6); }; };

  // ---- Down to the lane, and a lamp for every one you pass. Somebody comes out of a puddle. ----
  function* lamps() {
    set0(17.85); S.dark = 1; S.par(S.fade(0, 0.9)); const light = bikeLight(), Q = water(D), p = P.puddle, H = Q.hole(p); drain(D); const teach = onTheWay(D); let n = 0, out = false, who = null;
    // The first of Wren's drawings, pinned up on Harbour Street where everybody passes (Finn, 2026-12-28, of "the best writing is easy to miss"): it is held up as you ride by, and you don't have to stop. The other four are where they were (sides.js).
    const D1 = SIDES.tutorial.find(q => q.id === 'sketches').spots[0], post = pinned(D, D1).position; let seen = false;
    const drawing = function* () { const away = heldUp(D, D1, SIDE.sketches.tutorial[0], true), s = (D.state.sides ??= {}).sketches ??= {}; if (!(s.got ??= []).includes(0)) s.got.unshift(0); yield* S.wait(4.5); yield* away(); S.say(SIDE.sketches.first, 2.6); };
    yield* D.rideTo({ way: D.spread(noted('bars') ? P.lamps.route.slice(SHOP.from) : P.lamps.route), name: 'Lamp Lane', within: 4.5, during: (dt, i, k) => {
      light(); if (!seen && Math.hypot(post.x - b.x, post.z - b.z) < 9) { seen = true; S.par(drawing()); }
      if (!out) teach.frame(i, dt); if (n < 4 && Math.hypot(R[n].x - b.x, R[n].z - b.z) < 9) lampOn(++n);
      if (!out && Math.hypot(p.x - b.x, p.z - b.z) < 14) {
        out = true; S.hint(); const y = height(p.x, p.z); who = D.cyclist(SOMEBODY, BIKE); const to = [[p.x, p.z], [p.x + 1.1, p.z + 9], [-124.2, 128], [-121.2, 143], [-125, 158]]; who.go(to, { v: 9.5 }); who.v = 9.5; const g = who.g; Q.sheet(V(p.x, y, p.z), { x: 0.05, z: 1 }, 260, 6); sound.dip(0, 1, 1); sound.footstep('water'); S.say('Somebody: Evening!', 1.6);
        S.par((function* () { for (let t = 0; t < 3.6;) { t += yield; g.position.y += t < 0.45 ? -1.5 * (1 - t / 0.45) ** 2 + 0.55 * Math.sin(t / 0.45 * PI) : 0; } S.drop(g); g.visible = false; })());
        S.par((function* () { yield* S.wait(0.85); Q.wash(0.6); input.rumble(0.5, 0.7, 160); H.kind = 0; yield* S.wait(1.6); S.say(TABLE.jacket, 2.6); yield* S.wait(2.8); S.say(TABLE.shh, 1.4); sound.tone({ noise: true, freq: 2400, len: 0.5, vol: 0.03 }); })());      // (the long grass: that is you as well, with Wren, homeward.js)
      }
    } });
    teach.over(); while (n < 4) { lampOn(++n); yield* S.wait(0.3); } D.hush(); yield* S.fade(1, 0.5);
  }

  // ---- The table under the fifth. ----
  const tile = (a, c) => { const g = new THREE.Group(), face = paper(0.056, 0.112, { px: 280, bg: '#f7f1e0', ink: '#23272c', basic: false }), spots = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    face.draw([], x => { x.fillStyle = '#23272c'; x.fillRect(28, 276, 224, 8); for (const [v, y] of [[a, 140], [c, 420]]) for (const [i, j] of spots[v]) { x.beginPath(); x.arc(140 + i * 72, y + j * 72, 27, 0, 7); x.fill(); } }); face.rotation.x = -PI / 2; face.position.y = 0.0066; g.add(solid([[B(0.06, 0.013, 0.116), 0xe9e0c8, 0, 0, 0]]), face); return g; };
  function* dominoes() {
    set0(18.05, 4); const L = R[4], q = set(D, K, { x: L.x + Math.sin(L.yaw) * 1.15, z: L.z + Math.cos(L.yaw) * 1.15 }, { exact: true, yaw: L.yaw }), T = S.add(table()), y = height(q.x, q.z) + 0.762; T.position.set(q.x, height(q.x, q.z), q.z); T.rotation.y = q.yaw;
    [[0.98, 0], [-0.98, 0], [0, 0.72]].map(([a, z]) => q.put(solid([[B(0.42, 0.42, 0.42), 0x8a6640, 0, 0.21, 0], [B(0.44, 0.04, 0.44), 0xa57b4c, 0, 0.42, 0]]), a, 0, z));
    const sit = (name, a, turn) => { const g = q.at(a, 0); return folk(name, g.x, g.z, q.yaw + turn, { sit: 1, seat: 0.44, feet: [0, 0.42] }); }, dot = sit('Dot', 1.0, -PI / 2), walt = sit('Walt', -1.0, PI / 2), cast = { Dot: dot, Walt: walt }; dot.high = 0.72; walt.high = 0.8; dot.see([q.x, y, q.z]); walt.see([q.x, y, q.z]);
    // On the table, across from left to right as you sit: a run with a three at one end and a six at the other.
    const on = (o, a, z, turn, up = 0) => { const g = q.at(a, z); o.position.set(g.x, y + up, g.z); o.rotation.y = q.yaw + turn; return o; }; [[3, 3], [3, 1], [1, 4], [4, 6]].forEach(([a, c], i) => on(S.add(tile(a, c)), 0.21 - i * 0.12, 0.02, -PI / 2)); const cup = S.add(mug(0xc9553a)); on(cup, 0.4, 0.16, 0.6, -0.012);
    K.lean(q.v(1.9, 0, 1.5), q.yaw + 0.5, 0.05); const you = folk('You', q.at(-1.55, 2.5).x, q.at(-1.55, 2.5).z, q.yaw + PI); you.see(face(dot)); const seen = q.cam(1.6, 1.5, 6.6, V(q.x, y + 0.3, q.z));
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); S.par(S.shot([seen, V(q.x, y + 0.45, q.z), 34], [seen.clone().lerp(V(q.x, y, q.z), 0.22), V(q.x, y + 0.35, q.z), 34], 9)); yield* S.wait(0.8); for (const l of TABLE.dark) { const who = l.split(':')[0]; murmur(who, l); yield* S.line(l); } yield* S.wait(0.2); lampOn(5); warmAt(q.x, y + 1.7, q.z, 7); yield* S.wait(0.8); dot.see(face(you)); murmur('Walt', TABLE.lit[0]); yield* S.line(TABLE.lit[0]); yield* S.fade(1, 0.35);
    S.wide(false); you.g.visible = false; D.show('none'); const e = q.at(0, 0.86), E = D.eyes({ x: e.x, z: e.z, face: q.yaw + PI, h: 1.34, pitch: -0.28, turn: [1.1, 0.6], fov: 58 }), arm = K.hand(SKIN); K.eyes(E, 0.6);
    const mine = [[2, 5], [6, 2], [1, 0]].map((v, i) => { const o = on(S.add(tile(...v)), 0.13 - i * 0.13, 0.215, 0); o.v = v; o.from = o.position.clone(); return o; }); yield* S.fade(0, 0.5);
    const down = function* () { yield* K.turn(E, V(q.x, y, q.z), 0.5, 50); };
    yield* talk(E, cast, TABLE.lit.slice(1)); yield* talk(E, cast, TABLE.puddle); yield* talk(E, cast, TABLE.turn);
    for (let tries = 0; ; tries++) {
      yield* down(); const o = mine[yield* K.choose(E, arm, mine.map(m => ({ at: m.position.clone(), words: `Put down the ${['blank', 'one', 'two', 'three', 'four', 'five', 'six'][m.v[0]]} and ${['blank', 'one', 'two', 'three', 'four', 'five', 'six'][m.v[1]]}` })), { near: 0.96, follow: 0.12, start: tries % 3 })], fits = o.v[0] === 6, g = q.at(0.21 - 4 * 0.12, 0.02), to = V(g.x, y, g.z), a0 = o.rotation.y, a1 = q.yaw - PI / 2;
      for (let t = 0; t < 0.6;) { t += yield; const k = ease(t / 0.6); o.position.lerpVectors(o.from, to, k); o.position.y += 0.07 * Math.sin(k * PI); o.rotation.y = lerp(a0, a1, k); arm.grip(o.position.clone().add(V(0, 0.03, 0)), E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.03, 0.6); }
      sound.tock(fits ? 1 : 0.5); if (fits) { sound.tone({ type: 'sine', freq: 784, len: 0.8, vol: 0.05 }); arm.hide(); break; }
      S.par((function* () { for (let t = 0; t < 0.5;) { t += yield; const k = ease(t / 0.5); o.position.lerpVectors(to, o.from, k); o.position.y = y + 0.05 * Math.sin(k * PI); o.rotation.y = lerp(a1, a0, k); } o.position.copy(o.from); })()); arm.hide(); yield* talk(E, cast, TABLE.wrong[Math.min(tries, 1)]);
    }
    yield* talk(E, cast, TABLE.right); yield* talk(E, cast, TABLE.home); yield* S.fade(1, 0.5);
  }

  // ---- Back up the lane with all of them on, to your shed; and whose the bike is. ----
  function* stand() {
    set0(18.05, 5); S.dark = 1; window.school?.plant();
    // What you mended, all of it at once (Finn, 2026-12-26: "when you fix something, nice little video of it running"): the last three come on up the lane towards you, with the town behind.
    { D.show('none'); S.wide(true); S.par(S.fade(0, 0.7)); S.par((function* () { yield* S.wait(1.1); for (let n = 6; n <= 8; n++) { lampOn(n); yield* S.wait(0.55); } })()); const up = (x, z, h) => V(x, height(x, z) + h, z); yield* S.shot([up(-84, 27, 5), up(-113, 92, 2.5), 40], [up(-85, 29.5, 5), up(-113, 92, 2.5), 40], 4.6); yield* S.fade(1, 0.35); S.wide(false); }
    S.par(S.fade(0, 0.8)); const light = bikeLight(); yield* D.rideTo({ way: D.spread(P.home.route), name: 'The co-op house', within: 4.5, during: () => light() }); D.hush(); yield* S.fade(1, 0.5); D.show('none'); light(false);
    const q = set(D, K, { x: REPAIRS.shed.x, z: REPAIRS.shed.z + 4.1 }, { exact: true, yaw: 0 }), kid = buildBike(PIMS, { rider: false }), u = kid.userData, axis = V(...u.L.steerer).negate().normalize(), top = Object.entries(u.slots).filter(([k]) => !['frame', 'headset', 'tyres', 'rims', 'spokes', 'hubs', 'nipples', 'skewers', 'brakes'].includes(k)).flatMap(([, g]) => g).filter(g => g.parent === u.steer);
    S.add(kid); kid.scale.setScalar(0.78); kid.position.set(q.x, q.y, q.z); kid.rotation.y = 0; const turn = a => { for (const g of top) g.quaternion.setFromAxisAngle(axis, a); }; let off = 0.95; turn(0);
    kid.updateMatrixWorld(true); const box3 = new THREE.Box3(), vt = V(0, 0, 0), ends = [1, -1].map(side => { box3.makeEmpty(); for (const g of u.slots.grips ?? []) g.traverse(o => { const p = o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { u.steer.worldToLocal(vt.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); if (vt.x * side > 0.05) box3.expandByPoint(vt); } }); return box3.isEmpty() ? V(side * 0.27, 0, 0) : box3.getCenter(V(0, 0, 0)); });      // where the grips are, for your hands
    turn(off);
    S.later(() => kid.traverse(o => { o.geometry?.dispose(); }));
    kid.updateMatrixWorld(true); const clampAt = kid.localToWorld(V(...u.L.stemTop)), KEYS = [0.028, 0.036, 0.046], box = q.put(solid([[B(0.62, 0.36, 0.4), 0x8a6640, 0, 0.18, 0], [B(0.66, 0.03, 0.44), 0xa57b4c, 0, 0.375, 0], [B(0.5, 0.012, 0.26), 0x35506b, 0, 0.396, 0], ...[-0.2, -0.13, -0.06].map(x => [B(0.004, 0.004, 0.24), 0xd8b25a, x, 0.404, 0]), [B(0.1, 0.02, 0.27), 0x2b4258, 0.27, 0.4, 0]]), 0.66, 0, 0.5, -0.35); box.updateMatrixWorld(true);
    const key = r => solid([[C(r * 0.13, r * 0.13, 0.15, 6), 0xb9c0c6, 0, 0.075, 0], [C(r * 0.13, r * 0.13, r * 1.7, 6).rotateZ(PI / 2), 0xb9c0c6, r * 0.85, 0.15, 0]]), keys = KEYS.map((r, i) => { const o = S.add(key(r)); o.position.copy(box.localToWorld(V(-0.17 + i * 0.09, 0.412, 0.07))); o.rotation.set(-PI / 2, 0, -0.35); o.r = r; o.home = o.position.clone(); return o; });
    const note = paper(0.12, 0.09, { px: 480, bg: '#fff4c4', ink: '#b8442f', basic: true }); note.draw(NOTE.map((l, i) => [l, 40, 90 + i * 76, i === 3 ? 48 : 60, { font: HAND, weight: 700 }])); note.material.side = THREE.DoubleSide; S.add(note); note.position.copy(kid.localToWorld(V(0.02, 0.98, 0.2))); note.position.z += 0.1; 
    { const l = q.v(0.9, 2.3, 1.9); warmAt(l.x, l.y, l.z, 8); } K.lean(q.v(2.5, 0, -1.6), q.yaw + PI / 2 + 0.2, 0.05); const seen = q.v(0, 1.5, 8.2); S.wide(true); yield* S.wait(0.05); S.par(S.fade(0, 0.6)); yield* S.shot([seen, q.v(0, 1.35, -1), 40], [q.v(0, 1.4, 6), q.v(0, 1.2, -1), 40], 3.2); yield* S.fade(1, 0.3); S.wide(false);
    const e = q.at(0, 0.98), E = D.eyes({ x: e.x, z: e.z, face: PI, h: 1.36, pitch: -0.62, turn: [0.9, 0.5], fov: 54 }), arm = K.hand(SKIN), el = () => E.p(0.42, -0.5, 0.02); K.eyes(E, 0.6); yield* S.fade(0, 0.5);
    yield* K.choose(E, arm, [{ at: note.position.clone(), words: 'Read the note' }], { near: 0.9, follow: 0.6 }); const big = paper(0.2, 0.15, { px: 640, bg: '#fff4c4', ink: '#b8442f', basic: true }); big.draw(NOTE.map((l, i) => [l, 54, 120 + i * 102, i === 3 ? 64 : 80, { font: HAND, weight: 700 }])); big.material.side = THREE.DoubleSide; note.visible = false; yield* read(E, arm, big, 'Put it in your pocket');
    yield* S.line(PIM.keys[0]); let got = null;
    for (let n = 0; !got; n++) { const i = yield* K.choose(E, arm, keys.map((o, j) => ({ at: o.home.clone(), words: `Try the ${['small', 'middle', 'big'][j]} one` })), { near: 0.96, follow: 0.7, start: n % 3 }), o = keys[i]; yield* K.get(arm, E, o, { up: 0.02, r: 0.012, secs: 0.3, reach: 0.25, gone: false }); o.rotation.set(0, 0, 0); const at = clampAt.clone().add(V(0, 0.004, 0)); for (let t = 0; t < 0.45;) { t += yield; o.position.lerpVectors(E.p(0.2, -0.62, 0.36), at, ease(t / 0.45)); arm.grip(o.position.clone().add(V(0, 0.15, 0)), el(), V(0, 1, 0), 0.012, 0.7); } S.par(K.turn(E, clampAt, 0.4, 48));
      if (i === 1) { got = o; break; } sound.tock(0.3); for (let t = 0; t < 0.4;) { t += yield; o.rotation.y = 0.3 * Math.sin(t * 30) * (1 - t / 0.4); } yield* S.line(PIM.wrong[i === 0 ? 0 : 1]); o.position.copy(o.home); o.rotation.set(-PI / 2, 0, -0.35); arm.hide(); }
    yield* K.turn(E, clampAt, 0.5, 46); const grip = () => arm.grip(got.localToWorld(V(got.r * 1.5, 0.15, 0)), el(), V(0, 1, 0), 0.012, 0.75); let c0 = 0; const click = k => { if (k - c0 > 0.12 || k < c0) { c0 = k; sound.tock(0.25); } };
    yield* S.hold('Hold to loosen it', 1.1, k => { got.rotation.y = 1.9 * k; got.updateMatrixWorld(); grip(); click(k); }); arm.hide(); got.visible = false;
    // Line them up with the wheel. It gives a little click when they are.
    { const left = K.hand({ ...SKIN, s: 1 }); S.hint(S.btn('stick', 'Point the bars where the wheel points')); let still = 0, near0 = false; D.drag.x = 0;
      for (;;) { const dt = yield, pull = D.drag.x, x = clamp(input.stick.x + input.look.x + pull, -1, 1); D.drag.x = 0; off = clamp(off + clamp(input.stick.x + input.look.x, -1, 1) * (Math.abs(off) < 0.2 ? 0.55 : 1.1) * dt + pull * 0.006, -1.2, 1.2); const near = Math.abs(off) < 0.075; if (near && Math.abs(x) < 0.25) off *= Math.exp(-dt * 9); if (near && !near0) { sound.tock(0.7); input.rumble(0.3, 0.5, 60); } near0 = near; still = near && Math.abs(x) < 0.25 ? still + dt : 0; turn(off);
        kid.updateMatrixWorld(true); [arm, left].forEach((h, i) => { const p = u.steer.localToWorld(ends[i].clone().applyAxisAngle(axis, off)); h.grip(p, E.p(i ? -0.45 : 0.45, -0.55, 0.0), V(i ? 1 : -1, 0, 0).applyAxisAngle(V(0, 1, 0), off), 0.016, 0.7); }); if (still > 0.45) break; }
      off = 0; turn(0); S.hint(); left.hide(); arm.hide(); }
    got.visible = true; got.rotation.y = 0; c0 = 0; yield* snug(D, 'Hold to tighten it, and let go in the green', 1.5, k => { got.rotation.y = -1.9 * k; got.updateMatrixWorld(); grip(); click(k); }, () => S.say(PIM.tight, 1.6)); sound.tone({ type: 'sine', freq: 784, len: 0.9, vol: 0.05 }); arm.hide(); got.visible = false;
    // Pim has been behind the crate the whole time.
    { const w = q.at(-2.6, 0.2), pim = folk('Pim', w.x, w.z, PI / 2), cast = { Pim: pim }; pim.high = 0.72; S.par(K.turn(E, face(pim), 0.7, 54)); S.par(pim.walk(q.at(-1.05, 0.3).x, q.at(-1.05, 0.3).z, 1.7)); yield* S.wait(0.8); yield* talk(E, cast, PIM.done); yield* S.fade(1, 0.35); pim.leave(); }
    // It does.
    { kid.visible = false; music.cue('mended'); E.shut = true; D.near(false); S.wide(true); for (const o of [box, ...keys]) o.visible = false; const C1 = D.cyclist(PEOPLE.Pim, PIMS); C1.g.scale.setScalar(0.78); const lap = Array.from({ length: 15 }, (_, i) => { const a = PI + i / 14 * PI * 2; return [q.x + 3.0 * Math.sin(a), q.z + 4.2 + 2.6 * Math.cos(a)]; }); C1.go(lap, { v: 3.4, loop: true }); S.par(S.fade(0, 0.4)); const to = V(0, 0, 0), eye = q.v(0, 1.7, 10.5); S.par((function* () { for (;;) { to.set(lerp(q.x, C1.x, 0.45), q.y + 1.0, C1.z); S.look(eye, to, 44); yield; } })()); yield* S.wait(1.2); murmur('Pim', PIM.back[0]); yield* S.line(PIM.back[0]); yield* S.wait(0.9); for (const n of [0, 0.16]) sound.tone({ type: 'sine', freq: 2100, len: 0.5, vol: 0.03, at: n }); yield* S.wait(0.6); yield* S.fade(1, 0.35); S.drop(C1.g); C1.g.visible = false; }
    { S.wide(false); const pw = q.at(0.1, 2.9), pim = folk('Pim', pw.x, pw.z, PI), cast = { Pim: pim }; pim.high = 0.72; kid.visible = true; kid.position.set(q.at(1.0, 3.2).x, q.y, q.at(1.0, 3.2).z); kid.rotation.y = 0.5; const E2 = D.eyes({ x: q.x, z: q.z + 0.9, face: 0, h: 1.35, pitch: -0.12, turn: [0.9, 0.5], fov: 50 }), arm2 = K.hand(SKIN); K.eyes(E2, 0.6); pim.see(E2.at); yield* S.fade(0, 0.4); yield* talk(E2, cast, PIM.back.slice(1));
      const m = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), new THREE.MeshLambertMaterial({ color: 0x3f9ad0, emissive: 0x123a55 }))), v = V(0, 0, 0); let held = true; pim.want.hands = [null, [0.1, 0.98, 0.42]]; S.par((function* () { while (held) { pim.hand(1, v); m.position.copy(v).add(V(0, 0.035, 0)); yield; } })()); yield* S.wait(0.5); yield* K.choose(E2, arm2, [{ at: m.position.clone(), words: 'Take the marble' }], { near: 0.85, follow: 0.6 }); held = false; yield* K.get(arm2, E2, m, { up: 0, r: 0.016, secs: 0.5, reach: 0.3 }); sound.tone({ type: 'triangle', freq: 1568, len: 0.3, vol: 0.03 }); pim.want.hands = null; yield* talk(E2, cast, PIM.read); yield* read(E2, arm2, listPaper(2), 'Fold it up');
      { let shut = false; window.yearBag?.open({ given: 'hex', done: () => { shut = true; } }); while (window.yearBag && !shut) yield; } yield* S.fade(1, 0.5); }      // the roll the keys came in, which is yours now: its other loops are empty
  }

  // ---- The tree in your yard, which comes with the job, and what is on it (docs/story-mode.md, "The tree comes with the job"). ----
  // Finn, 2026-12-27: "make show wren's apple tree through a puddle and it's very fleshed out", and of things in place of the apples "that beats apples". So: hers stands in the puddle at its foot, half a year ago, with everything she had learned on it, over yours, which is bare.
  function* tree() {
    set0(18.05, 8); S.dark = 1; note('tree'); if (!YARD) return; window.school?.plant();
    const Q = water(D, { month: OCT, sides: { here: { name: '', sky: 'broken', wind: 3, hour: 18.05, sunset: 'rose', wet: 0.7, air: [0.62, 0.74, 0.86, 0.94], leaf: null }, there: { name: 'April', look: 5, sky: 'fair', wind: 5, hour: 10.4, sunset: null, wet: 0.2 } } }); Q.set({ hour: 18.05, as: COAT, tools: false, month: OCT }); D.show('none');
    const q = set(D, K, { x: YARD.x, z: YARD.z }, { exact: true, yaw: YARD.face }), kid = q.at(1.5, 1.0), pim = folk('Pim', kid.x, kid.z, q.yaw - 0.5), cast = { Pim: pim }, you = folk('You', q.at(-1.5, 2.9).x, q.at(-1.5, 2.9).z, q.yaw + PI - 0.4); pim.high = 0.72; you.see(q.v(0, 1.3, 0)); pim.see(face(you));
    const w = q.at(-0.35, 1.15), H = Q.hole({ x: w.x, z: w.z, heading: q.yaw + PI / 2, a: 1.35, b: 0.62, small: true }), at = V(w.x, height(w.x, w.z), w.z); Q.dark(H); Q.mirrored(w);
    const hers = Q.on(q.put(treeMesh({ things: BOUGHS.map(b => b.skills.map(k => k.id)), got: Array.from({ length: 8 }, () => Array(8).fill(2)), ...dressFor({ t: 1.9, leaves: 1, fresh: 0.6 }) }), 0, 0, 0), { there: true }), mine = window.school?.tree(), coat = jacket(); coat.remove(coat.children.at(-1)); Q.on(q.put(coat, 2.97, 1.62, 0.02), { there: true }); hers.position.y = YARD.y; if (mine) { Q.on(mine, { here: true }); S.later(() => mine.traverse(m => { m.layers.set(0); })); }
    { const l = q.v(0.6, 2.7, 2.2); warmAt(l.x, l.y, l.z, 9); } const eye = q.v(1.6, 1.7, 6.6), to = q.v(-0.1, 1.15, 0); S.wide(true); S.par(S.fade(0, 0.7)); S.par(S.shot([eye, to, 42], [eye.clone().lerp(to, 0.2), to, 40], 7)); yield* S.wait(1.1); for (const l of TREE.first) { murmur(l.split(':')[0], l); yield* S.line(l); } yield* S.fade(1, 0.35);
    // Down into the water, and through.
    S.wide(false); you.g.visible = false; const e = q.at(-0.35, 3.1), E = D.eyes({ x: e.x, z: e.z, face: q.yaw + PI, h: 1.5, pitch: -0.12, turn: [0.9, 0.7], fov: 54 }); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* K.turn(E, at, 0.9, 50); E.still = true; Q.drip(w.x, w.z, 0.7); yield* S.wait(1.4); yield* Q.move(E, { ...q.at(-0.35, 2.1), y: at.y + 0.8 }, at, 1.5, 44); yield* S.wait(0.9);
    Q.wash(1); Q.side('there'); Q.month(); pim.g.visible = false; warm.intensity = 0; E.shut = true; S.wide(true); const e0 = q.v(-1.1, 1.35, 3.6), t0 = q.v(-0.3, 1.25, 0), e1 = q.v(0.7, 1.5, 6.6), t1 = q.v(0, 1.2, 0); S.par(S.shot([e0, t0, 44], [e1, t1, 40], 6.5)); yield* S.wait(2.6); yield* S.line(TREE.hers); yield* S.wait(1.8);
    Q.wash(1); Q.side('here'); pim.g.visible = true; warm.intensity = 9; E.shut = false; E.still = false; S.wide(false); Object.assign(E.at, q.v(-0.35, 1.5, 3.1)); K.eyes(E, 0.6); yield* K.turn(E, face(pim), 0.7, 52); yield* talk(E, cast, TREE.learn); yield* S.fade(1, 0.5);
  }
  // ---- And the evening is yours: the tree to look over, whoever is about, and the drawbridge when you like. ----
  function* loose() {
    const lend = lenders(D, K), look = island(D, { shop: HAL.shop, bridge: false, jobs: () => lend.jobs(['mo']) }); D.host.mended.show.lamps = 8; D.place(...YARD ? YARD.at(0.3, 5.2) : [P.stand.x, P.stand.z], (YARD?.face ?? 0) + PI);
    yield* D.free(function* () { look(); lend.put(['mo']); S.par((function* () { yield* S.wait(0.7); if (YARD && !D.state.skills?.on) { window.treeView?.open(true); while (window.treeView?.isOpen()) yield; } for (const w of [TREE.then, HOME.loose]) { yield* S.wait(1); while (+S.el.say.style.opacity > 0) yield; S.say(w, 5); yield* S.wait(6); } })()); const { mud } = drain(D); water(D).hole({ x: mud.x, z: mud.z, heading: PI / 2, a: 0.75, b: 0.5, small: true }); D.offer(mud, STREET.drain.look, () => { S.par((function* () { for (const l of STREET.drain.says) yield* S.line(l); })()); }, 3);
      // Somebody is behind you, some of the way, and stops when you look: april.js, `behind`.
      S.par((function* () { let on = 0; while (on < 5 || Math.hypot(b.x - P.quay.x, b.z - P.quay.z) > 130 || Math.hypot(b.x - P.quay.x, b.z - P.quay.z) < 40 || +S.el.say.style.opacity > 0) { const dt = yield; if (Math.hypot(b.vx, b.vz) > 2) on += dt; } sound.tone({ noise: true, freq: 3200, len: 0.6, vol: 0.03 }); yield* S.wait(0.5); for (const l of HOME.behind) { S.say(l, 2.2); yield* S.wait(2.8); } })());
      D.goal(HOME.bridge, P.quay); yield* D.taken(P.quay, LOCKED.bridge.look, 7); D.goal(null); }, { bike: rider.bike, hour: EVENING, month: OCT });
  }

  // ---- The drawbridge, which wants a tool you haven't got; and Walt, who has gone ahead to fish off it. ----
  function* yours() {
    set0(EVENING, 8); S.dark = 1; D.show('none');
    const q = set(D, K, P.quay, { exact: true, yaw: P.quay.face }), wq = q.at(1.05, 0.55), walt = folk('Walt', wq.x, wq.z, q.yaw - 0.75), cast = { Walt: walt }, pole = S.add(solid([[C(0.004, 0.014, 2.6, 8).rotateX(PI / 2), 0x6a4b32, 0, 0, 1.0], [C(0.02, 0.02, 0.24, 8).rotateX(PI / 2), 0x2c2f33, 0, 0, -0.2]])), v = V(0, 0, 0); walt.want.hands = [[-0.06, 1.0, 0.36], [0.08, 1.06, 0.42]]; S.par((function* () { for (;;) { walt.hand(1, v); pole.position.copy(v); pole.rotation.set(-0.32, walt.g.rotation.y, 0, 'YXZ'); yield; } })());
    { const l = q.v(-0.6, 2.4, -0.6); warmAt(l.x, l.y, l.z, 6); } K.lean(q.v(-2.4, 0, -1.4), q.yaw + 0.5, 0.05); S.wide(true); const w = q.v(1.2, 1.9, -6); S.par(S.fade(0, 0.8)); yield* S.shot([w, q.v(0, 2.6, 26), 48], [q.v(0.6, 1.8, -3.5), q.v(0, 2.6, 26), 46], 4.2); yield* S.fade(1, 0.35); S.wide(false);
    const E = D.eyes({ x: P.quay.x, z: P.quay.z, face: q.yaw, h: 1.6, pitch: 0.02, turn: [1.1, 0.5], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* talk(E, cast, BRIDGE.told); yield* K.turn(E, q.v(-1, 3, 26), 0.8);
    const ask = turnedAway(D.state, 'bridge'), tag = document.createElement('div'); tag.style.cssText = 'position:absolute;left:50%;top:20vh;transform:translate(-50%,-14px) rotate(-1.2deg);opacity:0;background:#f3ecd8;color:#24355e;padding:2.4vh 4vh 2.6vh;border-radius:4px;box-shadow:0 10px 34px #0007;text-align:center;font-family:Georgia,serif;transition:opacity .3s,transform .3s;max-width:78vw'; tag.innerHTML = `<div style="font-size:clamp(20px,4vh,38px);font-weight:700">${ask.name}</div><div style="font-size:clamp(17px,3vh,28px);margin-top:1.2vh;color:#b8442f;font-weight:700">${ask.needs}</div><div style="font-size:clamp(15px,2.5vh,24px);margin-top:.6vh">${ask.how}<br>${LOCKED.bridge.when}</div>`;
    S.root.insertBefore(tag, S.el.black); S.later(() => tag.remove()); yield; tag.style.opacity = 1; tag.style.transform = 'translate(-50%,0) rotate(-1.2deg)'; sound.page(); yield* S.wait(0.6); yield* S.press('Not tonight, then'); tag.style.opacity = 0; yield* S.wait(0.3); yield* talk(E, cast, BRIDGE.walk);
    // Half an orange.
    const half = S.add(solid([[new THREE.SphereGeometry(0.038, 14, 10), 0xf28a1c]])); let k = 0, on = true; S.par((function* () { while (on) { k = Math.min(1, k + (yield) / 0.5); half.position.copy(E.p(0.1, lerp(-0.6, -0.2, ease(k)), 0.45)); arm.grip(half.position, E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.036, 0.62); } })()); yield* S.press('Give Walt half the orange'); on = false; arm.hide(); half.visible = false; sound.tone({ noise: true, freq: 900, len: 0.18, vol: 0.05 }); yield* S.wait(0.3); yield* talk(E, cast, BRIDGE.orange);
    // And it rains, which is what the square is waiting for (docs/story-mode.md, "The flooded street").
    D.sky('rain', { wind: 3, ease: 2 }); yield* K.turn(E, q.v(-1, 6, 26), 1); yield* S.wait(2.2); yield* talk(E, cast, BRIDGE.rain); yield* S.fade(1, 0.6);
  }
  // ---- Back to the square in the rain, and the water coming: one puddle, and then more of them, each bigger, till it is the whole street (street.js). It is April in every one. ----
  function* wet() {
    set0(EVENING, 8); const Q = water(D, { month: OCT, sides: { here: { name: '', sky: 'rain', wind: 3, hour: EVENING, sunset: 'rose', wet: 1 }, there: { name: '', look: 5, air: AIR, leaf: null } } }); Q.set({ hour: EVENING, as: COAT, tools: false, month: OCT }); D.dress(rider.bike, { who: COAT, mark: null });
    const light = bikeLight(), way = D.spread([...P.bridge.route].reverse().filter(p => p[0] > -105)), H = [[-90.5, 238, 0.9, 0.7], [-90.4, 214, 1.4, 1], [-89.8, 197, 1.9, 1.3], [-90.8, 184, 2.8, 1.7], [-93.4, 172.5, 3.8, 2.1], [-98.5, 162.2, 5.2, 2.6]].map(([x, z, a, b1], i) => { const h = Q.hole({ x, z, heading: [0, 0, 0, 0.15, 0.3, PI / 2][i], a, b: b1, small: true }); Q.dark(h); Q.mirrored(h.pd, 20); return h; }); let n = 0;
    S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: STREET.name, within: 4.5, stop: false, during: () => {
      light(); H.forEach((h, i) => { const d = Math.hypot(h.pd.x - b.x, h.pd.z - b.z); if (n === i && d < (i ? 9 : 12)) { n = i + 1; if (i === 0) S.say(STREET.first, 2.4); if (i === 3) S.say(STREET.more, 2.4); } const on = d < h.pd.a; if (on && !h.on) { sound.footstep('water'); input.rumble(0.2, 0.35, 90); } h.on = on; });
    } }); yield* S.fade(1, 0.6); D.hush();
  }
  // And the island is yours, the same evening, until you go home to bed; the next day is day.js.
  function* after() {
    const bed = P.stand, lend = lenders(D, K), look = island(D, { shop: HAL.shop, jobs: () => lend.jobs() }); D.host.mended.show.lamps = 8; { const { leaves, adrift } = drain(D); for (const o of [...leaves, ...adrift]) S.drop(o); } D.place(-140, 161.5, -PI / 2);      // (the drain as you left it)
   
    yield* D.free(function* () { D.goal(HOME.goal, bed); look(); lend.put(noted('waltTold') && !noted('walt') ? undefined : ['mo']); S.par((function* () { yield* S.wait(1); yield* tonight(D, bed); })()); yield* D.taken(bed, HOME.bed, 7); D.goal(null); }, { bike: rider.bike, hour: 18.25, month: OCT });
  }
  return [{ id: 'platform', run: platform }, { id: 'bike', run: () => firstBike(D, K, { set0, warmAt, talk, face, folk, SKIN }) }, { id: 'lamps', run: lamps }, { id: 'table', run: dominoes }, { id: 'stand', run: stand }, { id: 'tree', run: tree }, { id: 'loose', run: loose }, { id: 'yours', run: yours }, { id: 'wet', run: wet }, { id: 'street', run: () => street(D, K, { talk, folk, face }, { bike: rider.bike, pims: PIMS, SKIN }) }, { id: 'after', run: after }];
}
