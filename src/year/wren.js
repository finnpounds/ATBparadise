// Story mode on Wrenchberg, in December (docs/story-mode.md): off the train at night with summer in a puddle, snow by the morning, and a gondola that hums because one tooth of one gear is cracked. Ferris at the
// ironworks mends that, once the fire is awake, and the welder is yours. All the words are in words.js. As on Little Ringham the repairs are held scenes, and between them the island is yours with a goal on it.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { set, push } from '../momentStage.js';
import { forge, bellows, motes } from '../momentThings.js';
import { machine, ask } from '../machines.js';
import { STATION } from '../venues.js';
import { LIFTS, GARAGE } from '../world.js';
import { ropeOf } from '../liftlines.js';
import { GAP, OPEN_CABIN } from '../lifts.js';
import { MIRROR } from '../looks.js';
import { water } from '../water/kit.js';
import { give } from './tools.js';
import { people, yours as island, COAT, note, noted } from './kit.js';
import { RAIN, SNOW, LIST3, HUM, FIRE, CABIN, WREN, END } from './words.js';

const PI = Math.PI, STEEL = 0xb9c0c6, IRON = 0x3a3f44, BRASS = 0xc9983e, WET = 9.2, DEC = 9.95;       // the game’s year begins in March: the first of December in the rain, and the end of it with snow lying
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

// The gear, face up, its middle at 0: fourteen teeth, and a crack from the rim halfway in. TOOTH: the crack, in the gear's own plane.
const CRACK = [[0.225, 0.012], [0.185, -0.012], [0.155, 0.016], [0.12, -0.006], [0.09, 0.008]];
function gear() {
  const g = solid([[C(0.19, 0.19, 0.035, 28), BRASS], [C(0.055, 0.055, 0.07, 16), IRON], ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2; return [B(0.05, 0.035, 0.05), BRASS, Math.cos(a) * 0.207, 0, Math.sin(a) * 0.207, 0, -a, 0]; }), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2 + 0.6; return [C(0.024, 0.024, 0.037, 12), IRON, Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12]; })]);
  const seam = (from, to, color, w) => { const m = new THREE.Mesh(B(1, 0.004, w), new THREE.MeshBasicMaterial({ color })), [x, z] = from, [u, v] = to; m.position.set((x + u) / 2, 0.0185, (z + v) / 2); m.rotation.y = -Math.atan2(v - z, u - x); m.scale.x = Math.hypot(u - x, v - z) + w * 0.5; g.add(m); return m; };
  g.crack = CRACK.slice(1).map((p, i) => seam(CRACK[i], p, 0x120d08, 0.007)); g.bead = CRACK.slice(1).map((p, i) => { const m = seam(CRACK[i], p, 0xffd27a, 0.014); m.position.y = 0.02; m.visible = false; return m; }); return g;
}

// A tree in June with the sun on it, for the puddle only: it stands in the picture and not on the road.
function june() {
  const blob = (r, c, x, y, z) => [new THREE.IcosahedronGeometry(r, 1), c, x, y, z], g = solid([[C(0.13, 0.2, 2.2, 8), 0x8a5f3a, 0, 1.1, 0], blob(1.15, 0x4f9a35, 0, 3.1, 0), blob(0.9, 0x5fae3c, -1.0, 2.7, -0.2), blob(0.95, 0x458c30, 1.0, 2.75, 0.1), blob(0.85, 0x86cc4e, -0.35, 3.9, -0.3), blob(0.7, 0x9ddb5c, 0.55, 3.7, -0.45), ...[[-0.8, 2.6, -1.05], [0.1, 2.9, -1.12], [0.75, 2.4, -0.85], [-0.3, 3.5, -1.05], [0.9, 3.2, -0.95], [-1.3, 3.0, -0.95]].map(([x, y, z]) => blob(0.1, 0xe0452c, x, y, z)), blob(0.42, 0xfff3b0, 1.9, 4.9, 0.6)]);
  g.traverse(o => { o.layers.set(MIRROR); if (o.isMesh) { o.castShadow = false; o.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); } }); return g;
}

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, sound, input, b, height } = D, K = handy(D), { talk, murmur, folk, listPaper, read, face } = people(D, K), SKIN = { sleeve: 0x5b6b52 };
  const l = LIFTS.find(q => q.name === 'Lake Gondola'), rope = ropeOf(l), G = GAP.gondola, gap = rope.total / Math.floor(rope.total / G), box = machine('lake-gondola').spots.breaker, iron = machine('ironworks').spots.hammer, bay = { x: box.at[0], z: box.at[1] }, fire = { x: iron.at[0] - 2.8, z: iron.at[1] };   // beside the big hammer, which stands at its spot
  // What is stopped: every lift there is, till the gondola goes; and no fire at the ironworks till it is lit.
  const stopped = () => { D.stopped = new Set(LIFTS.map(q => q.name).filter(n => n !== l.name || !noted('gondola'))); ask(id => id === 'ironworks' ? !!noted('ferris') : id === 'lake-gondola' ? !!noted('gondola') : true); };
  const held = (hour, sky = 'fair', month = DEC) => { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(month); D.clock(hour); D.sky(sky, { wind: 3 }); stopped(); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a8a92, 0.35)); S.par((function* () { for (;;) { yield; D.host.lifts(); } })()); };   // (the lifts, the breakers and the ironworks' smoke only move in a scene when told to)
  const elbow = E => () => E.p(0.42, -0.5, 0.02), say = function* (w) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); };

  // ---- Off the train, and one puddle with the sun out in it. ----
  function* rain() {
    const Q = water(D, { month: WET, sides: { here: { name: '', sky: 'rain', wind: 4, hour: 22.6, wet: 1, air: [0.3, 0.62, 1, 1], leaf: [0.16, 0.42, 0.08] }, there: { look: 5 } } }); Q.set({ as: COAT, tools: false }); stopped();
    const q = set(D, K, P.gate, { exact: true, yaw: P.gate.face }), p = { ...q.at(0.15, 2.5), heading: q.yaw + PI / 2, a: 1.0, b: 0.68, deep: 0.04 }, y = height(p.x, p.z), H = Q.dark(Q.hole(p)), you = folk('You', q.at(0, -0.4).x, q.at(0, -0.4).z, q.yaw), at = V(p.x, y, p.z); let sun = 1;
    Q.mirrored(p, 30); const glow = V(p.x, y + 0.45, p.z); Q.light(v => v.copy(glow), () => sun ? 0.95 : 0.8, [1, 0.86, 0.5], true); const tree = june(); q.put(tree, 0.5, 0, 5.4); K.lean(q.v(1.5, 0, -0.9), q.yaw - 0.4, 0.05);
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); const from = q.cam(-3.2, 2.1, 6.4, q.v(0, 1, 1)); S.par(S.shot([from, q.v(0, 1.0, 0.8), 44], [from.clone().lerp(at, 0.2), q.v(0, 0.8, 1.2), 42], 7)); yield* S.wait(2.8); you.see(at); yield* S.wait(2); yield* S.fade(1, 0.4);
    S.wide(false); you.g.visible = false; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.62, pitch: -0.42, turn: [1, 0.7], fov: 56 }), arm = K.hand(SKIN); K.eyes(E, 0.6); yield* S.fade(0, 0.4); yield* S.wait(0.8);
    yield* S.press('Look in it'); yield* Q.move(E, { ...q.at(0.1, 1.15), y: y + 0.95 }, at, 1.4); E.still = true; Q.drip(p.x + 0.3, p.z - 0.2, 0.3); yield* S.wait(1.6); yield* say(RAIN.look[0]); yield* S.wait(0.8);
    // Somebody with the lamp of the lifts, who has seen odder.
    const e1 = q.at(-1.5, 6.2), e2 = q.at(-0.75, 3.7), edie = folk('Edie', e1.x, e1.z, q.yaw + PI), cast = { Edie: edie }, lamp = Q.lantern(), hv = V(0, 0, 0); edie.want.hands = [null, [-0.22, 0.95, 0.24]]; S.par((function* () { for (;;) { edie.hand(1, hv); lamp.root.position.copy(hv).y -= 0.3; yield; } })());
    S.par(edie.walk(e2.x, e2.z, 1.5)); yield* Q.move(E, { ...q.at(0.05, 0.2), y: y + 1.62 }, face(edie), 1.2, 50); edie.see(at); murmur('Edie', RAIN.edie[0]); yield* talk(E, cast, RAIN.edie.slice(0, 2)); edie.see(at); yield* K.turn(E, at, 0.7, 54);
    // They both look. By then it is a puddle.
    H.dry(); tree.visible = false; sun = 0; glow.copy(lamp.root.position).y += 0.2; Q.SIDE.there.air = [0.02, 0.03, 0.05, 0.9]; Q.side('here'); Q.hole({ ...p }); Q.drip(p.x, p.z, 0.6); yield* S.wait(1.5); yield* talk(E, cast, RAIN.edie.slice(2)); yield* S.wait(0.5); arm.hide(); yield* S.fade(1, 0.9); Q.quiet();
  }

  // ---- By the morning it has snowed. ----
  function* snow() {
    held(8.6, 'clear'); const q = set(D, K, P.door, { exact: true, yaw: P.door.face }), ew = q.at(0.35, 1.9), fw = q.at(-0.75, 2.3), edie = folk('Edie', ew.x, ew.z, q.yaw + PI), frank = folk('Frank', fw.x, fw.z, q.yaw + PI - 0.2), cast = { Edie: edie, Frank: frank };
    K.lean(q.v(2.6, 0, -0.4), q.yaw + PI / 2 + 0.2, 0.05); S.wide(true); S.dark = 1; S.title('December'); S.par(S.fade(0, 1)); const eye = q.cam(4.6, 2.6, 9.5, q.v(0, 1.3, 0)); S.par(S.shot([eye, q.v(0, 1.4, 0), 46], [eye.clone().lerp(q.v(0, 1.3, 0), 0.18), q.v(0, 1.3, 0), 44], 8)); yield* S.wait(2.4); S.title(''); yield* S.wait(1.4); yield* S.fade(1, 0.35);
    S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.04, turn: [1.1, 0.5], fov: 52 }), arm = K.hand(SKIN); K.eyes(E, 0.6); edie.see(E.at); frank.see(E.at); yield* S.fade(0, 0.4); yield* S.wait(0.4); yield* talk(E, cast, SNOW.edie); frank.see(face(edie)); yield* K.turn(E, face(frank), 0.6); yield* S.wait(0.4); frank.do('nod'); yield* S.wait(1.1); frank.see(E.at);
    yield* talk(E, cast, SNOW.list); edie.do('give'); yield* S.wait(0.5); yield* read(E, arm, listPaper(0, LIST3)); yield* talk(E, cast, SNOW.after); yield* S.fade(1, 0.5);
  }

  // ---- The island in the snow, with a goal on it. ----
  const jobs = () => { const k = noted('gondola') ? null : noted('ferris') ? 'ride' : noted('tooth') ? 'fire' : 'hum'; return k ? [{ id: k, group: 'Story', title: WREN.goals[k], note: WREN.notes[k], at: k === 'fire' ? fire : bay }] : []; };
  const roam = function* (run, hour) { island(D, { list: () => WREN.list(noted('gondola') ? 3 : noted('tooth') ? 1 : 0), jobs, book: WREN.book }); if (noted('ferris')) give(D.state, 'welder'); stopped(); yield* D.free(function* () { stopped(); yield* run(); D.goal(null); }, { hour, month: DEC }); };
  const goal = (k, at) => function* () { D.goal(WREN.goals[k], at); yield* D.taken(at, WREN.take[k], 7); };
  // Edie and Frank by the motor, for as long as it doesn't go.
  const pair = q => { const e = q.at(1.5, 0.35), f = q.at(2.3, 0.05); return { edie: folk('Edie', e.x, e.z, q.yaw - PI / 2 - 0.5), frank: folk('Frank', f.x, f.z, q.yaw - PI / 2 - 0.3) }; };
  const motorAt = () => set(D, K, bay, { exact: true, yaw: box.yaw + PI });
  function* out() { D.place(P.door.x, P.door.z, P.door.face + 0.6); yield* roam(function* () { const q = motorAt(); motor(q); pair(q); yield* goal('hum', bay)(); }, 9.4); }

  const MOTOR = -2.5;   // how far along from the breaker: its own red board stands between, for as long as it is stopped (machineMesh.js)
  // The gondola's motor, stood by its breaker: a green case with its lid off, and the gear on a peg in front.
  const motor = q => { const g = new THREE.Group(), cog = gear(), lid = solid([[B(0.86, 0.66, 0.03), 0x3f6b55], [B(0.2, 0.03, 0.03), IRON, 0, 0.1, 0.03]]); g.add(solid([[B(1.0, 0.95, 0.5), 0x3f6b55, 0, 0.6, 0], [B(1.1, 0.12, 0.62), IRON, 0, 0.06, 0], [B(1.04, 0.05, 0.56), IRON, 0, 1.1, 0], [B(0.84, 0.64, 0.02), 0x1b2126, 0, 0.62, 0.252], [C(0.13, 0.13, 0.04, 18).rotateX(PI / 2), BRASS, -0.27, 0.76, 0.28], [C(0.1, 0.1, 0.04, 18).rotateX(PI / 2), BRASS, 0.3, 0.45, 0.28]]), cog, lid); cog.rotation.x = PI / 2; cog.position.set(0.02, 0.62, 0.3); lid.position.set(0, 0.62, 0.32); q.put(g, MOTOR, 0, 0.85, PI); g.updateMatrixWorld(true); return Object.assign(g, { cog, lid, mid: g.localToWorld(V(0.02, 0.62, 0.34)) }); };
  const humming = () => { let on = true; S.par((function* () { while (on) { sound.tone({ type: 'sawtooth', freq: 55, to: 57, len: 1.3, vol: 0.022 }); sound.tone({ type: 'sine', freq: 110, to: 112, len: 1.3, vol: 0.03 }); yield* S.wait(1.15); } })()); return () => { on = false; }; };

  // ---- It hums. ----
  function* hum() {
    held(10.6, 'clear'); const q = motorAt(), m = motor(q), { edie, frank } = pair(q), cast = { Edie: edie, Frank: frank }, quiet = humming(); let shake = true, t = 0; S.par((function* () { while (shake) { t += yield; m.lid.position.x = 0.004 * Math.sin(t * 70); } })()); edie.see(m.mid); frank.see(m.mid); K.lean(q.v(3.6, 0, -1.6), q.yaw + 0.5, 0.05);
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); const c = rope.at(rope.up(l.boards[0].t) + 14), far = V(c.x, c.y - 2, c.z), eye = q.cam(3.6, 1.7, -4.6, q.v(0, 1.2, 0.6)); S.par(S.shot([eye, far.clone().lerp(q.v(-0.6, 1.4, 0.8), 0.75), 54], [eye.clone().lerp(m.mid, 0.12), q.v(0, 1.3, 0.8), 50], 6)); yield* S.wait(2.8); yield* say(HUM.hum[0]); yield* S.fade(1, 0.35);
    S.wide(false); const e = q.at(MOTOR + 0.03, -0.42), E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.45, pitch: -0.42, turn: [1.6, 0.8], fov: 52 }), arm = K.hand(SKIN), el = elbow(E); K.eyes(E, 0.6); edie.see(E.at); yield* S.fade(0, 0.4);
    yield* K.choose(E, arm, [{ at: m.localToWorld(V(0, 0.72, 0.36)), words: 'Take the lid off' }], { near: 0.95, follow: 0.6 }); shake = false; sound.clank(); { const a = m.lid.position.clone(); for (let s = 0; s < 0.8;) { s += yield; const k = ease(s / 0.8); m.lid.position.set(a.x + 0.98 * k, a.y - 0.24 * k, a.z + 0.12 * Math.sin(k * PI)); m.lid.rotation.x = -0.2 * k; arm.grip(m.lid.getWorldPosition(V(0, 0, 0)).add(V(0, 0.12, 0)), el(), V(1, 0, 0), 0.02, 0.6); } } arm.hide(); sound.tock(0.4);
    // It tries, and stops where the tooth is.
    yield* K.turn(E, m.mid, 0.5, 34); for (let n = 0; n < 2; n++) { const a = m.cog.rotation.y; for (let s = 0; s < 0.5;) { s += yield; m.cog.rotation.y = a + 0.22 * Math.sin(Math.min(1, s / 0.3) * PI / 2) - 0.22 * clamp((s - 0.3) / 0.2); } sound.clank(); input.rumble(0.4, 0.3, 60); yield* S.wait(0.45); }
    yield* S.wait(0.6); yield* talk(E, cast, HUM.tooth); yield* K.choose(E, arm, [{ at: m.mid, words: 'Take the gear out' }], { near: 0.95, follow: 0.7 }); quiet(); const G1 = S.add(gear()); m.cog.getWorldPosition(G1.position); m.cog.getWorldQuaternion(G1.quaternion); m.cog.visible = false; yield* K.get(arm, E, G1, { up: 0.12, r: 0.02, secs: 0.8, reach: 0.4 }); yield* S.wait(0.2);
    yield* talk(E, cast, HUM.ferris); note('tooth'); yield* S.fade(1, 0.6);
  }
  function* carry() { const q = motorAt(), g = q.at(0.4, -2.4); D.place(g.x, g.z, D.toward(g.x, g.z, fire.x, fire.z)); yield* roam(function* () { pair(q); motor(q).cog.visible = false; const w = set(D, K, fire, { exact: true, yaw: iron.yaw + PI }), f = forge(); w.put(f.root, 0, 0, 0.95); f.heat(0.05, 0); const h = w.at(0.95, 0.9); folk('Ferris', h.x, h.z, w.yaw + PI - 0.6); yield* goal('fire', fire)(); }, 11.6); }

  // ---- The fire, woken; and a tooth. ----
  function* works() {
    held(16.4, 'clear'); const q = set(D, K, fire, { exact: true, yaw: iron.yaw + PI }), f = forge(), be = bellows(), stand = solid([[C(0.2, 0.24, 0.5, 14), 0x7a5232, 0, 0.25, 0], [B(0.5, 0.05, 0.5), IRON, 0, 0.53, 0]]), g = gear(), h = q.at(0.95, 0.9), ferris = folk('Ferris', h.x, h.z, q.yaw + PI - 0.6), cast = { Ferris: ferris }; let heat = 0.08, air = 0, t = 0, arc = null;
    q.put(f.root, 0, 0, 0.95); q.put(be.root, -0.42, 0.62, 0.55, 2.55); q.put(solid([[C(0.14, 0.17, 0.6, 12), 0x7a5232, 0, -0.3, 0]]), -0.42, 0.6, 0.55); q.put(stand, 0.72, 0, 0.32); g.visible = false; q.put(g, 0.72, 0.585, 0.32, 1.9); f.bar.visible = false; K.lean(q.v(-2.4, 0, -1.6), q.yaw + 0.7, 0.05);
    const sparks = motes(18, 0xffb050, 0.04), sp = Array.from({ length: 18 }, () => ({ p: V(0, 0, 0), v: V(0, 0, 0), k: 0 })), glow = S.add(motes(1, 0xcfe6ff, 0.16).root), blue = glow.children[0]; blue.material.opacity = 0; S.add(sparks.root); const spray = (n, at, hard = 1) => { for (let i = 0; i < n; i++) { const s = sp.reduce((a, c) => c.k < a.k ? c : a); s.p.copy(at); s.v.set((Math.random() - 0.5) * 1.6 * hard, 0.9 + Math.random() * 1.4 * hard, (Math.random() - 0.5) * 1.6 * hard); s.k = 1; } };
    S.par((function* () { for (;;) { const dt = yield; t += dt; f.heat(heat, t); be.open(air); const c = q.v(0, 1.35, 0.95); D.host.fire(arc ? [arc.x, arc.y + 0.1, arc.z, 0.9 + 0.5 * Math.random(), true] : [c.x, c.y, c.z, 0.1 + 1.25 * heat]); blue.material.opacity = arc ? 0.7 + 0.3 * Math.random() : 0; if (arc) blue.position.copy(arc); sp.forEach((s, i) => { s.k = Math.max(0, s.k - dt * 1.5); s.v.y -= 3.6 * dt; s.p.addScaledVector(s.v, dt); sparks.set(i, s.p, s.k); }); } })());
    const mid = q.v(0.4, 1.1, 0.9); ferris.see(f.root.position.clone().setY(q.y + 0.8)); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); S.par(q.shot(q.cam(-2.6, 1.7, -3.6, mid), mid, 46, 7)); yield* S.wait(1.8); yield* say(FIRE.hello[0]); yield* say(FIRE.hello[1]); ferris.see(q.v(0, 1.6, -2)); yield* say(FIRE.hello[2]); yield* S.fade(1, 0.35);
    S.wide(false); const E = q.eyes(-0.05, -0.55, -0.06, { h: 1.5, pitch: -0.5, turn: [1.2, 0.6], fov: 58 }), arm = K.hand(SKIN), el = elbow(E), a = V(0, 0, 0); let blowing = true; K.eyes(E, 0.5); S.par((function* () { while (blowing) { be.root.updateMatrixWorld(true); a.set(0, be.up(air) - 0.02, 0.36); be.root.localToWorld(a); arm.grip(a, el(), V(0, 0, 1).applyQuaternion(be.root.quaternion), 0.026, 0.7); yield; } arm.hide(); })()); ferris.see(f.root.position.clone().setY(q.y + 0.8)); yield* S.fade(0, 0.4); murmur('Ferris', FIRE.how[0]); S.say(FIRE.how[0]);
    // Hold and it fills, let go and it breathes out; a long breath does more than two short ones, and any at all will do in the end.
    S.hint(S.btn('go', 'Hold to breathe in, let go to breathe out')); let was = false, full = 0, n = 0; yield;
    while (heat < 0.97) { const dt = yield; if (input.held) { if (!was) { full = 0; sound.tone({ noise: true, freq: 420, len: 0.5, vol: 0.05 }); } air = Math.min(1, air + dt); full = air; } else { if (was) { sound.tone({ noise: true, freq: 700 + 500 * full, len: 0.25 + 0.7 * full, vol: 0.05 + 0.08 * full }); heat = Math.min(1, heat + 0.04); if (full > 0.6) { spray(5, q.v(0, 0.85, 0.95), 0.7); if (n < FIRE.said.length) { murmur('Ferris', FIRE.said[n]); S.say(FIRE.said[n++], 2.2); } } } const d = Math.min(air, dt * 1.3); air -= d; heat = Math.min(1, heat + d * (0.22 + 0.12 * full)); } was = input.held; S.fill((heat - 0.08) / 0.89); }
    S.hint(); blowing = false; sound.stove(); spray(14, q.v(0, 0.9, 0.95)); yield* S.wait(0.8); yield* talk(E, cast, FIRE.lit);
    // The gear on the block, and the crack in it.
    yield* K.turn(E, stand.position.clone().setY(q.y + 0.6), 0.6, 56); { const p0 = E.at.clone(), to = q.v(0.42, 0, -0.12), top = q.y + 1.42; yield* S.press('Put the gear on the block'); yield* K.put(arm, E, g, g.position.clone(), { secs: 0.7, up: 0.03, r: 0.02 }); sound.clank(); for (let s = 0; s < 0.7;) { s += yield; const k = ease(s / 0.7); E.at.set(lerp(p0.x, to.x, k), lerp(p0.y, top, k), lerp(p0.z, to.z, k)); } }
    g.updateMatrixWorld(true); const seam = CRACK.map(([x, z]) => g.localToWorld(V(x, 0.02, z))); yield* K.turn(E, seam[2], 0.5, 30); E.still = true; murmur('Ferris', FIRE.weld[0]); S.say(FIRE.weld[0], 4); yield* weld(E, arm, g, seam, q => { arc = q; }, spray); arc = null; yield* S.wait(0.9); E.still = false; note('ferris');
    ferris.see(E.at); yield* talk(E, cast, FIRE.done); yield* S.wait(0.3); yield* talk(E, cast, FIRE.book); yield* S.wait(0.3); ferris.do('give'); yield* talk(E, cast, FIRE.give);
    if (window.yearBag) { let shut = false; window.yearBag.open({ given: 'welder', done: () => { shut = true; } }); while (!shut) yield; } else give(D.state, 'welder');
    // Out of the chimney, and the first smoke in years.
    yield* S.fade(1, 0.4); E.shut = true; D.near(false); g.visible = false; S.wide(true); const you = folk('You', q.at(-0.5, 0.0).x, q.at(-0.5, 0.0).z, q.yaw + 0.2), hot = f.root.position.clone().setY(q.y + 0.95); you.see(hot); ferris.see(hot); for (const F of [you, ferris]) F.want.hands = [[-0.16, 1.02, 0.36], [0.16, 1.02, 0.36]]; const g0 = height(-331, -225), from = V(-332.5, g0 + 2.2, -221), to = V(-332.2, g0 + 2.6, -223); S.par((function* () { yield* S.wait(1.2); yield* S.shot([from, q.v(0.4, 1.3, 0.8), 40], [to, V(-331, g0 + 7.4, -202), 56], 4); })()); S.look(from, q.v(0.4, 1.3, 0.8), 40); yield* S.fade(0, 0.5); yield* S.wait(5.6); yield* S.fade(1, 0.6);
  }
  // The torch goes where the stick does, and the crack closes behind it for as long as it is near. Left alone it finds its own way, slowly: nobody is kept here.
  function* weld(E, arm, g, seam, light, spray) {
    const lens = seam.slice(1).map((p, i) => p.distanceTo(seam[i])), all = lens.reduce((a, c) => a + c, 0), at = k => { let s = k * all; for (let i = 0; i < lens.length; i++) { if (s <= lens[i] || i === lens.length - 1) return seam[i].clone().lerp(seam[i + 1], clamp(s / lens[i], 0, 1)); s -= lens[i]; } }, tip = seam[0].clone().addScaledVector(E.r, 0.03), rod = S.add(solid([[C(0.004, 0.007, 0.2, 8), STEEL, 0, 0.1, 0], [C(0.014, 0.014, 0.12, 10), 0x22262a, 0, 0.25, 0]])), up = V(0, 1, 0), dir = V(0, 0, 0), px = V(0, 0, 0), py = V(0, 0, 0); let k = 0, idle = 0, fizz = 0;
    S.hint(`<b>${input.using === 'touch' ? 'Drag' : input.word('stick')}</b>Follow the crack`); D.drag.x = D.drag.y = 0;
    while (k < 1) {
      const dt = yield, w = push(D, dt), aim = at(Math.min(1, k + 0.09)); px.copy(E.r).setY(0).normalize(); py.copy(E.f).setY(0).normalize(); D.torch = { x: aim.clone().sub(tip).dot(px), y: aim.clone().sub(tip).dot(py) };
      tip.addScaledVector(px, w.x * 0.11 * dt).addScaledVector(py, w.y * 0.11 * dt); idle = Math.hypot(w.x, w.y) > 0.3 ? 0 : idle + dt; const pull = aim.clone().sub(tip), d = pull.length(); tip.addScaledVector(pull, Math.min(1, dt * (idle > 5 ? 0.9 : 0.5))); if (tip.distanceTo(aim) > 0.12) tip.addScaledVector(pull, 1 - 0.12 / d);
      const near = at(k).distanceTo(tip) < 0.03; if (near) k = Math.min(1, k + dt * 0.2); light(near ? tip.clone().add(V(0, 0.01, 0)) : null); if (near && (fizz -= dt) < 0) { fizz = 0.09; sound.tone({ noise: true, freq: 3200 + 1500 * D.rand(), len: 0.09, vol: 0.035 }); spray(2, tip, 0.7); input.rumble(0.12, 0.2, 60); }
      const done = k * all; let s = 0; lens.forEach((n, i) => { const q = clamp((done - s) / n, 0, 1), bead = g.bead[i], [x, z] = CRACK[i], [u, v] = CRACK[i + 1]; bead.visible = q > 0.02; bead.scale.x = n * q + 0.006; bead.position.x = x + (u - x) * q / 2; bead.position.z = z + (v - z) * q / 2; s += n; });
      dir.copy(E.r).multiplyScalar(0.55).addScaledVector(up, 0.8).addScaledVector(E.f, -0.25).normalize(); rod.position.copy(tip).addScaledVector(dir, 0.012); rod.quaternion.setFromUnitVectors(up, dir); rod.updateMatrixWorld(); arm.grip(rod.localToWorld(V(0, 0.25, 0)), E.p(0.42, -0.5, 0.02), dir, 0.014, 0.75); S.fill(k);
    }
    S.hint(); light(null); sound.hiss(); rod.visible = false; arm.hide(); D.torch = null; S.par((function* () { for (let s = 0; s < 3;) { s += yield; for (const m of g.bead) m.material.color.setHex(0xffd27a).lerp(new THREE.Color(0xa8783a), clamp(s / 3, 0, 1)); } })());
  }
  function* back() { const w = set(D, K, fire, { exact: true, yaw: iron.yaw + PI }), g = w.at(-0.6, -2.6); D.place(g.x, g.z, D.toward(g.x, g.z, bay.x, bay.z)); yield* roam(function* () { const q = motorAt(); motor(q).cog.visible = false; pair(q); yield* goal('ride', bay)(); }, 14.2); }

  // ---- It goes, and over the lake in it. ----
  function* ride() {
    held(15.6, 'fair'); D.sunset('rose'); const q = motorAt(), m = motor(q), { edie, frank } = pair(q), cast = { Edie: edie, Frank: frank }, from = rope.up(l.boards[0].t); m.lid.position.set(0.98, 0.38, 0.32); m.cog.visible = false; let gone = 0, v = 0, want = 0; K.lean(q.v(3.6, 0, -1.6), q.yaw + 0.5, 0.05);
    D.turned = { [l.name]: from }; S.later(() => { D.turned = null; }); S.par((function* () { for (;;) { const dt = yield; v += clamp(want - v, -dt * 1.5, dt * 0.8); gone += v * dt; D.turned[l.name] = from + gone + gap / 2; m.cog.rotation.y += v * 0.9 * dt; } })());
    const e = q.at(MOTOR + 0.03, -0.42), E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.45, pitch: -0.42, turn: [2.2, 0.8], fov: 46 }), arm = K.hand(SKIN); K.eyes(E, 0.6); edie.see(m.mid); frank.see(m.mid); S.dark = 1; yield* S.fade(0, 0.7);
    yield* K.choose(E, arm, [{ at: m.mid, words: 'Put the gear back' }], { near: 0.9, follow: 0.6 }); arm.hide(); { const g = S.add(gear()); g.rotation.set(PI / 2, 0, 0); m.cog.getWorldQuaternion(g.quaternion); for (const o of g.bead) { o.visible = true; o.material.color.setHex(0xa8783a); } for (const o of m.cog.bead) { o.visible = true; o.material.color.setHex(0xa8783a); } yield* K.put(arm, E, g, m.cog.getWorldPosition(V(0, 0, 0)), { secs: 0.8, up: 0.1, r: 0.02, keep: false }); m.cog.visible = true; sound.clank(); input.rumble(0.5, 0.4, 80); }
    const lever = V(box.x, height(box.x, box.z) + 1.35, box.z); { const p0 = E.at.clone(), g = q.at(-0.15, -0.55); S.par(K.turn(E, lever, 0.9, 54)); for (let s = 0; s < 0.9;) { s += yield; const k = ease(s / 0.9); E.at.x = lerp(p0.x, g.x, k); E.at.z = lerp(p0.z, g.z, k); } } yield* K.choose(E, arm, [{ at: lever, words: 'Throw the breaker' }], { near: 0.95, follow: 0.6 }); arm.hide(); sound.clank(); input.rumble(0.5, 0.4, 90); note('gondola'); stopped(); humming(); yield* K.turn(E, m.mid, 0.6, 44); want = 2; yield* S.wait(2); yield* talk(E, cast, CABIN.runs); yield* S.fade(1, 0.4);
    // The first cabin over the roof, from below.
    E.shut = true; D.near(false); S.wide(true); want = 4.5; { const c = rope.at(from + 24), a = V(c.x, c.y - 2.6, c.z), eye = q.cam(3.2, 1.6, -4.2, q.v(0, 1.4, 0)); edie.see(a); frank.see(a); S.par(S.shot([eye, a.clone().lerp(q.v(0, 1.5, 0), 0.45), 56], [eye.clone().add(V(0, 0.4, 0)), a.clone().lerp(q.v(0, 1.8, 0), 0.3), 56], 5)); } S.par(S.fade(0, 0.4)); yield* S.wait(4); yield* S.fade(1, 0.5);
    // Yours: windows down, three of you and the bike's still at the bottom.
    D.show('none'); const cab = S.add(solid(OPEN_CABIN.map(([w, h, d, c, x, y, z]) => [B(w, h, d), c, x, y, z]))), ys = folk('You', 0, 0, 0), FLOOR = 3.68, sit = (F, side, on, turn) => { const c = rope.at(from + gone), h = c.heading; Object.assign(F.want, { x: c.x - Math.cos(h) * side + Math.sin(h) * on, z: c.z + Math.sin(h) * side + Math.cos(h) * on, face: h + turn, hands: null }); F.y = c.y - FLOOR; F.g.userData.life.placed = false; }; let riding = true, te = 0.5, tf = -0.5; gone = l.len * 0.16; v = want = 6;
    for (const F of [edie, frank, ys]) F.want.glide = true; const place3 = () => { const c = rope.at(from + gone); cab.position.set(c.x, c.y, c.z); cab.rotation.y = c.heading; sit(edie, 0.42, 0.3, te); sit(frank, -0.42, 0.4, tf); sit(ys, 0, -0.5, 0); return c; }, out3 = (a, side, up) => { const c = rope.at(from + gone), h = c.heading; return V(c.x + Math.sin(h) * a - Math.cos(h) * side, c.y - 2.2 + up, c.z + Math.cos(h) * a + Math.sin(h) * side); }; place3(); edie.see(null); frank.see(null); ys.see(null);
    S.par((function* () { while (riding) { place3(); yield; } })()); let cam = S.par((function* () { let s = 0; for (;;) { s += yield; S.look(out3(9 - 0.25 * s, 6.5, 0.6), out3(0, 0, -0.2), 46); } })()); yield* S.fade(0, 0.6); yield* S.wait(2.6); yield* S.fade(1, 0.4); cam.gen.return(); S.wide(false); ys.g.visible = false;
    // From inside, over the lake.
    const c0 = rope.at(from + gone), R = D.eyes({ x: c0.x, z: c0.z, face: c0.heading, h: 0, pitch: -0.05, turn: [3.1, 0.8], fov: 60 }); let free = true, t = 0; S.par((function* () { while (riding) { const dt = yield; t += dt; const p = out3(-0.55, 0, 0.14 + 0.012 * Math.sin(t * 1.7)); R.at.copy(p); b.x = p.x; b.z = p.z; if (free) R.aim(dt, 0.8); R.see(); } })()); yield* S.fade(0, 0.5); yield* S.wait(1.6); te = 2.5; edie.see(R.at); yield* S.wait(0.4);
    yield* K.turn(R, face(edie), 0.7); free = false; const near = function* (lines, F) { for (const w of lines) { F.want.talk = /^\w+: /.test(w); const s = S.par((function* () { for (;;) { const f = face(F), dx = f.x - R.at.x, dz = f.z - R.at.z; R.yaw += D.wrap(Math.atan2(dx, dz) - R.yaw) * 0.1; R.pitch += (Math.atan2(f.y - R.at.y, Math.hypot(dx, dz)) - R.pitch) * 0.1; yield; } })()); yield* say(w); s.gen.return(); F.want.talk = false; } };
    yield* near(CABIN.over, edie); free = true; yield* S.wait(2.6); tf = -2.4; frank.see(R.at); yield* S.wait(0.4); free = false; yield* near(CABIN.frank, frank); edie.see(face(frank)); yield* S.wait(1); edie.see(R.at); yield* near(CABIN.end, edie); tf = -0.5; te = 0.5; frank.see(null); edie.see(null); free = true; yield* S.wait(4.5); yield* S.fade(1, 0.9); riding = false;
  }

  // The far shore, and the island yours. There is no next chapter yet, and it says so.
  function* end() { const o = l.boards.at(-1).stop.off?.up ?? { x: l.to[0], z: l.to[1], heading: l.heading }; D.place(o.x + Math.sin(o.heading) * 7, o.z + Math.cos(o.heading) * 7, o.heading); yield* roam(function* () { yield* S.wait(1); S.say(END, 10); for (;;) yield; }, 15.4); }
  return [{ id: 'rain', run: rain }, { id: 'snow', run: snow }, { id: 'out', run: out }, { id: 'hum', run: hum }, { id: 'carry', run: carry }, { id: 'fire', run: works }, { id: 'back', run: back }, { id: 'ride', run: ride }, { id: 'end', run: end }];
}
