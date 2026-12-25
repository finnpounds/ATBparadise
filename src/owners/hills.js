// Chapter five of Seven Owners, its morning: Arlo and Mina get off the train on Old Chainstay, where Jo was in 1974. It is pretty. It is not flat. One gear goes up the hill Jo went up, and says what she said;
// it goes down the other side and will not let him stop pedaling; and by evening it is against an apple tree with a note on it. Finn gave the pitch; what happens and every word is Claude's (docs/owners.md).
import * as THREE from 'three';
import { BIKES } from './bike.js';
import { blacked } from './marks.js';
import { scenes } from './scenes.js';
import * as A from './arloThings.js';
import { orchard } from './orchard.js';
import { ARLO, MINA, HERS } from './arlo.js';
import { solid, C } from '../second/props.js';

const JULY = 4.6;
export const rider = { who: ARLO, bike: BIKES.arlo, mark: g => blacked(g, 'A') };
export const start = D => { const [a, c] = D.P.climb.route; return { x: a[0], z: a[1], face: D.toward(...a, ...c) }; };

export function steps(D) {
  const { S, P, V, ease, clamp, height, input, sound, b, off } = D, K = scenes(D, { who: ARLO, bikes: BIKES, month: JULY }), { lean, along, eyes, quiet } = K, speed = () => Math.hypot(b.vx, b.vz);
  const set = (hour, sky = 'fair', wind = 3) => { K.set('arlo', [], hour, { sky, wind }); D.dress(BIKES.arlo, { who: ARLO, mark: g => blacked(g, 'A') }); };
  const place = (way, x, z, side = 0) => { const w = K.where(way, x, z), s = Math.sin(w.face), c = Math.cos(w.face); return [w.x + c * side, w.z - s * side]; };

  // ---- Notch Road, which Jo went up with nine gears to spare. ----
  function* up() {
    set(10.4, 'broken'); const way = D.spread(P.climb.route.slice(4)), n = way.length, pal = D.cyclist(MINA, HERS); let passed = 0, legs = 1;
    // What Jo said here, where she said it.
    const talk = along([[0.07, 'This is fine.'], [0.24, 'This is fine.'], [0.52, 'Who put this here?'], [0.7, 'To that tree. Then I’ll stop.'], [0.82, 'To that tree.'], [0.94, 'Oh.']]);
    S.dark = 1; S.par(S.fade(0, 0.8)); S.say('It IS pretty.', 1.5);
    yield* D.rideTo({ way, name: 'The top', lesson: { after: 4, words: () => S.btn('stand', 'Stand up on the pedals'), done: i => !!i.stand && speed() > 0.5 }, 
      // One gear, and it is the wrong one: sitting down he can only just turn it; standing up he can, until his legs are gone, and sitting brings them back.
      change: i => { i.pedal *= i.stand ? 0.4 + 0.45 * Math.min(1, legs * 3) : 0.36; }, during: (dt, i, k) => {
      const q = k / n; talk(q); if (i) legs = clamp(legs + (i.stand && i.pedal > 0.05 ? -0.25 : 0.16) * dt, 0, 1);
      // She comes by him on the gear he threw away, sitting up, not even breathing hard.
      if (!passed && q > 0.32) { passed = 1; const from = Math.max(0, k - 9); pal.go(way.slice(from).map(([x, z]) => place(way, x, z, 1.4)), { v: 5 }); pal.v = 4.6; sound.tone({ type: 'sine', freq: 2100, to: 2090, len: 0.5, vol: 0.05 }); S.say('On your left!', 1.2); }
      if (passed) { pal.top = clamp(speed() + 1.7, 3.2, 6); const by = Math.hypot(pal.x - b.x, pal.z - b.z), ahead = pal.s * 0.8; if (passed === 1 && by < 3.2) { passed = 2; S.say('This SunTour is GREAT!', 1.7); } if (passed === 2 && by > 9 && ahead > 18) { passed = 3; S.say('It’s got a gear for THIS!', 1.7); } }
    } });
    D.show('ride'); yield* S.wait(0.4); yield* S.line('Why are you lying down?', 1.6); yield* S.line('I’m not. I’m looking at the sky.', 1.9); yield* S.line('It’s down the whole other side.', 1.8); yield* S.line('Finally.', 1.2); yield* S.fade(1, 0.8); quiet();
  }

  // ---- And down. The pedals go round whether he likes it or not. ----
  function* down() {
    set(11.2, 'fair'); const way = D.sawn(D.spread(P.down.route)), n = way.length, pal = D.cyclist(MINA, HERS); let fast = 0, told = 0, held = 0, tick = 0; pal.go(way.map(([x, z]) => place(way, x, z, -1.5)), { v: 8, at: 6 }); pal.v = 6;
    const said = [[0.03, 'Okay. Now this is—', 1.1], [0.1, 'It won’t let me STOP!', 1.5], [0.2, 'So don’t!', 1.1], [0.3, 'My LEGS!', 1.1], [0.42, 'You should try coasting! It’s really nice!', 2.2], [0.56, 'I hate you!', 1.1], [0.7, 'I’m having a sandwich!', 1.5], [0.86, 'I am going to be sick!', 1.5]];
    S.dark = 1; S.par(S.fade(0, 0.7)); yield* D.rideTo({ way, name: 'The river', within: 9, lesson: { after: 5, words: () => `<b>${input.word('rear')}</b>Push back on the pedals`, done: i => (held += i.rear > 0.2 ? 1 : 0) > 40 }, during: (dt, i, k) => {
      const q = k / n; if (told < said.length && q > said[told][0]) { const [, w, s] = said[told++]; S.say(w, s); } pal.top = clamp(speed() + (pal.s * 0.8 - k * 2 > 9 ? -0.8 : 0.8), 4, 15); fast = Math.max(fast, speed());
      if ((tick -= dt) < 0 && pal.v > 3) { tick = 0.05; const d = Math.hypot(pal.x - b.x, pal.z - b.z); if (d < 14) sound.tone({ type: 'triangle', freq: 3300, to: 2900, len: 0.012, vol: 0.02 * (1 - d / 14) }); }   // hers coasts, and says so
    } });
    yield* S.wait(0.3); yield* S.line('How was it?', 1.3); yield* S.line('I can’t feel my knees.', 1.6); yield* S.line('It is supposed to be pretty.', 1.7); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Evening, in somebody's old orchard by the river. ----
  function* tree() {
    set(18.9, 'fair', 1); const p = P.tree, O = orchard({ year: 2007, month: JULY }); S.add(O); const right = { x: -Math.cos(p.face), z: Math.sin(p.face) }, side = { x: p.x - right.x * 1.9, z: p.z - right.z * 1.9 };   // its left side, where the scratch is, is the side they stand on
    D.sunset('gold'); const g = lean(p, p.face, 0), E = D.eyes({ x: side.x, z: side.z, face: D.toward(side.x, side.z, p.x, p.z), h: 1.56, pitch: -0.3, turn: [0.7, 0.45], fov: 54 }), arm = K.hand(); lean(p, p.face, -0.1); E.see();
    const mina = D.folk(MINA, p.x - 1.8, p.z - 0.45, 2.2, { rest: 1 }); mina.see(g.localToWorld(V(0, 0.8, 0))); eyes(E, 0.8);
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(0.8); yield* S.line('The train’s at seven.', 1.6); yield* S.line('I know.', 1.1); yield* S.wait(0.9); yield* S.line('It’s a good bike.', 1.6); yield* S.line('It’s a good bike for somewhere flat.', 2.1); yield* S.wait(0.7); yield* S.line('It’s got five people’s names on it. I think it just… keeps going.', 3.2); mina.see(E.at); yield* S.line('You could sell it.', 1.4); yield* S.wait(0.6); yield* S.line('I never asked where it came from.', 2.1); yield* S.wait(0.5);
    // The note. A flap of a box, and a marker.
    const note = S.add(A.free()), face = note.children[0], draw = k => face.draw([['FREE'.slice(0, Math.ceil(k * 4)), 82, 262, 176, { weight: 700 }]]), pen = S.add(solid([[C(0.008, 0.008, 0.12, 10), 0x1c1c20, 0, 0.06, 0], [C(0.0035, 0.006, 0.014, 8), 0x3a3a40, 0, -0.005, 0]])); let hang = false; draw(0); note.children[1].visible = false;
    const tip = V(0, 0, 0); S.par((function* () { let t = 0; while (!hang) { t += yield; note.position.copy(E.p(-0.02, 0.09, 0.42)); note.quaternion.copy(D.camera.quaternion); note.updateMatrixWorld(true); tip.copy(face.localToWorld(V(-0.05 + 0.1 * writing, 0.012 * Math.sin(writing * 40), 0.002))); pen.position.copy(tip); const way = E.p(0.5, 0.25, -0.3).sub(E.at).normalize(); pen.quaternion.setFromUnitVectors(V(0, 1, 0), way); if (pen.visible) arm.grip(tip.clone().addScaledVector(way, 0.05), E.p(0.4, -0.42, 0.06), way, 0.008, 0.8); } })()); let writing = 0;
    yield* S.hold('Write on it', 2.2, k => { if (Math.ceil(k * 4) !== Math.ceil(writing * 4)) draw(k); writing = k; if (Math.random() < 0.25 && input.held) sound.tone({ type: 'sawtooth', freq: 1500 + 500 * Math.random(), to: 900, len: 0.05, vol: 0.008, noise: 1 }); }); draw(1); pen.visible = false; arm.hide(); yield* S.wait(1);
    yield* S.press('Hang it on'); hang = true; const a = note.position.clone(), qa = note.quaternion.clone(), tube = g.localToWorld(V(0.03, 0.86, 0.06)), end = tube.clone(), qe = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(-right.x, -right.z), 0)); note.children[1].visible = true;
    for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.85); note.position.lerpVectors(a, end, k); note.quaternion.copy(qa).slerp(qe, k); arm.grip(note.position.clone(), E.p(0.42, -0.5, 0.05), V(1, 0, 0), 0.008, 0.75); } arm.hide(); sound.click(); let sway = 1; S.par((function* () { for (let t = 0; ;) { t += yield; note.quaternion.copy(qe); note.rotateZ(0.05 * sway * Math.sin(t * 2.3)); sway = Math.max(0.35, sway - 0.002); } })());
    yield* S.wait(1.2); yield* S.line('That’s it? “Free”?', 1.6); yield* S.line('It says what it is.', 1.7); yield* S.wait(1.2); yield* S.fade(1, 0.7); E.shut = true; mina.leave(); D.near(false);
    // The two of them go off up the meadow, one of them pushing a bike, and it stays.
    S.wide(true); const y = height(p.x, p.z), him = D.folk(ARLO, p.x - 1.2, p.z + 2.6, 1.2), her = D.folk(MINA, p.x - 2.6, p.z + 3.3, 1.2), hers = K.left(HERS, p.x - 2.6, p.z + 3.8, 1.2, 0), cam = V(p.x - 1.6, y + 0.85, p.z + (side.z > p.z ? 1 : -1) * 3.4); const far1 = [p.x + 17, p.z + 8.5]; S.par(him.walk(...far1, 1.15)); S.par(her.walk(far1[0] - 0.9, far1[1] + 1, 1.15)); her.tick = () => { const f = her.want.face, x = her.want.x + 0.45 * Math.cos(f) + 0.15 * Math.sin(f), z = her.want.z - 0.45 * Math.sin(f) + 0.15 * Math.cos(f); hers.position.set(x, height(x, z), z); hers.rotation.y = f; }; S.par(S.fade(0, 1));   // she pushes hers
    S.par(S.shot([cam, V(p.x + 0.4, y + 0.75, p.z), 46], [V(cam.x - 0.5, cam.y + 0.25, cam.z + (side.z > p.z ? 1 : -1) * 1.8), V(p.x + 0.5, y + 1.0, p.z), 46], 15)); yield* S.wait(2.5); yield* S.line('You can ride on the rack.', 1.7); yield* S.line('I’ll walk.', 1.4); yield* S.wait(1.2); yield* S.line('…How’s the rack?', 1.6); yield* S.wait(4); yield* S.wait(1.5); sound.tone({ type: 'sine', freq: 2600, to: 3100, len: 0.09, vol: 0.03 }); sound.tone({ type: 'sine', freq: 3000, to: 2500, at: 0.13, len: 0.1, vol: 0.03 }); sound.tone({ type: 'sine', freq: 2700, to: 3300, at: 0.3, len: 0.12, vol: 0.025 }); yield* S.wait(2.4); yield* S.fade(1, 1.8); him.leave(); her.leave(); D.sunset(); S.wide(false); quiet();
  }
  return [{ id: 'up', run: up }, { id: 'down', run: down }, { id: 'tree', run: tree }];
}
