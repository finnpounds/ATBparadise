// The two scenes of chapter four of Seven Owners that are in Len's garage (garage.js): the wheels that never belonged on it, September 1999; and the
// light he leaves on after it is gone. tess.js runs them first and last. The words are Claude's.
import * as THREE from 'three';
import { BIKES } from './bike.js';
import { mark } from './marks.js';
import { garage, HOOK } from './garage.js';
import { LEN } from './len.js';
import { buildBike } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { solid, B, C } from '../second/props.js';

const PI = Math.PI, UP = new THREE.Vector3(0, 1, 0);

export function shed(D, K, { who, was, month, late }) {
  const { S, P, V, b, lerp, clamp, ease, sound, input } = D;
  // The garage in some year, with nothing on the hook, and who is in it by how far out of the doorway they are, and how far to the left looking out.
  function room(year, hour, { at = month, sky = 'fair', wind = 3, light = 1 } = {}) {
    K.set('tess', [], hour, { sky, wind, at }); D.show('none'); const g = garage(D, { ...P.garage, year, light }); b.x = P.garage.x; b.z = P.garage.z + 2.6; b.y = g.floor; g.root.updateMatrixWorld(true);
    g.folk = (w, ahead, left, turn = 0, more) => { const q = g.off(ahead, left), F = D.folk(w, q.x, q.z, g.face + turn, more), stand = () => { const l = g.root.worldToLocal(V(F.want.x, 0, F.want.z)); F.y = l.z < 1.7 && l.z > -6.4 && Math.abs(l.x) < 2.4 ? g.foot(l.z) : null; }; stand(); S.par((function* () { while (!F.gone) { yield; stand(); } })()); F.step(0.016); F.to = (a, l, v) => { const t = g.off(a, l); return F.walk(t.x, t.z, v); }; return F; };
    g.eyes = (ahead, left, up, to, fov = 58) => { const q = g.off(ahead, left), E = D.eyes({ x: q.x, z: q.z, face: D.toward(q.x, q.z, to.x, to.z), h: 0, pitch: Math.atan2(to.y - g.floor - up, Math.hypot(to.x - q.x, to.z - q.z)), turn: [0.6, 0.42], fov }); E.at.y = g.floor + up; K.eyes(E, 0.5); return E; };
    // Eyes at a point, on another.
    g.near = (at, to, fov, turn = [0.16, 0.12]) => { const E = D.eyes({ x: at.x, z: at.z, face: Math.atan2(to.x - at.x, to.z - at.z), h: 0, pitch: Math.atan2(to.y - at.y, Math.hypot(to.x - at.x, to.z - at.z)), turn, fov }); E.at.copy(at); K.eyes(E, 0.3); return E; };
    return g;
  }
  const BACK = [-5.55, 0.95, 1.6], OUT = [-0.6, -0.35, 1.12], head = F => V(F.want.x, F.g.position.y + 1.45, F.want.z);

  // ---- September 1999. Somebody threw out a hybrid. ----
  function* bench() {
    const G = room(1999, 16.3), box = new THREE.Box3(), h = G.face - PI / 2, g = S.add(fine(true, () => buildBike(BIKES.tess, { rider: false }))), u = g.userData; mark(g, was); if (u.kick?.isObject3D) u.kick.visible = false;
    // Upside down on the floor, with its front wheel out: the new one on the bench side, the old pair by the wall.
    const stand = (over, ahead, left) => { const q = G.off(ahead, left); g.rotation.order = 'YXZ'; g.position.set(q.x, 0, q.z); g.rotation.set(0, h, over ? PI : 0); g.updateMatrixWorld(true); g.position.y = G.floor - box.setFromObject(g).min.y; g.updateMatrixWorld(true); }; stand(true, -2.35, -0.05);
    const wheel = u.frontWheel, fork = wheel.parent, home = { p: wheel.position.clone(), q: wheel.quaternion.clone() }, loose = S.add(new THREE.Group()); loose.position.copy(wheel.getWorldPosition(V(0, 0, 0))); loose.quaternion.copy(fork.getWorldQuaternion(new THREE.Quaternion())); loose.updateMatrixWorld(true); loose.attach(wheel); const in1 = loose.position.clone(), q1 = loose.quaternion.clone(), R = u.L.R;
    const aside = G.off(-1.75, -1.2); loose.position.set(aside.x, G.floor + R, aside.z); loose.rotation.set(0, h + 0.5, 0); const oldies = buildBike(BIKES.len, { lite: true, rider: false }).userData, L0 = oldies.L; [oldies.rearWheel, oldies.frontWheel].forEach((w, i) => { const o = new THREE.Group(); w.position.set(0, 0, 0); o.add(w); const q = G.off(-3.4 - i * 0.12, -1.98 + i * 0.1); o.position.set(q.x, G.floor + L0.R - 0.01, q.z); o.rotation.set(0, G.face, 0.13, 'YXZ'); S.add(o); });
    // One brake, four millimeters too high for the wheel that is coming; and the shifters, still in their bag.
    const shoe = u.slots.brakes[0], s0 = shoe.position.clone(), away = V(0, 1, 0); shoe.position.addScaledVector(away, 0.004); const shift = u.slots.shifters ?? []; for (const o of shift) o.visible = false; for (const o of u.slots.shiftHousing ?? []) o.visible = false;
    const tess = G.folk(who, -1.35, -0.35, PI + 0.35), len = G.folk(LEN(1999), 2.4, 0.5, PI), mug = S.add(solid([[C(0.04, 0.036, 0.095, 12), 0x2f5d8a, 0, 0, 0]])); let sip = true; tess.see(in1); len.see(in1); S.par((function* () { while (sip) { yield; if (len.gone) break; mug.position.copy(len.hand?.(0, V(0, 0, 0)) ?? V(0, -9, 0)); } mug.visible = false; })());
    G.door(0); S.wide(true); S.look(G.off(...BACK), G.off(...OUT), 62); S.dark = 1; S.title('1999'); S.par(S.fade(0, 0.5)); yield* S.wait(0.75); sound.creak(0.35); for (let t = 0; t < 0.9;) { t += yield; G.door(ease(t / 0.9)); } sound.thunk(); S.par(len.to(-0.55, 0.75, 1.1)); yield* S.wait(1.3); S.title(''); len.see(loose.position);
    yield* S.line('Those aren’t the wheels.', 1.7); tess.see(head(len)); yield* S.line('Somebody threw out a hybrid.', 1.8); yield* S.line('It takes a twenty-seven inch, Tess.', 2); yield* S.line('These are four millimeters smaller.', 2); yield* S.line('So they don’t fit.', 1.5); yield* S.wait(0.4); yield* S.line('So a bigger TIRE fits.', 1.8); yield* S.fade(1, 0.35);
    // Hers now.
    tess.leave(); S.wide(false); { const q = G.off(-0.45, 0.95); len.want.x = q.x; len.want.z = q.z; len.want.face = D.toward(q.x, q.z, in1.x, in1.z); len.see(in1); } const E = G.eyes(-1.2, -0.5, 1.5, in1.clone().add(V(0, -0.12, 0))), arm = K.hand(0x8a2f2a); yield* S.fade(0, 0.35); yield* S.press('Drop the wheel in');
    const p0 = loose.position.clone(), q0 = loose.quaternion.clone(), top = V(0, 0, 0), hold = () => { top.copy(loose.position).addScaledVector(UP, R * 0.98); arm.grip(top, E.p(0.42, -0.5, 0.05), G.off(0, 0, 0).sub(G.off(-1, 0, 0)).normalize().cross(UP), 0.02, 0.62); }, over = in1.clone().add(V(0, 0.16, 0));
    for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.9); loose.position.lerpVectors(p0, over, k); loose.quaternion.slerpQuaternions(q0, q1, k); hold(); } for (let t = 0; t < 0.3;) { t += yield; loose.position.lerpVectors(over, in1, ease(t / 0.3)); hold(); } sound.clank(); fork.attach(wheel); wheel.position.copy(home.p); wheel.quaternion.copy(home.q); arm.hide(); let w = 0; S.par((function* () { while (!E.shut) { const dt = yield; wheel.rotation.x += w * dt; w *= Math.exp(-dt * 0.35); } })()); yield* S.wait(0.4);
    // The brake rubs the tire, not the rim, until it is moved.
    const rim = box.setFromObject(shoe).getCenter(V(0, 0, 0)), out = (a, l, u) => G.off(a, l, u).sub(G.off(0, 0, 0)); yield* S.fade(1, 0.2); E.shut = true; const E2 = G.near(rim.clone().add(out(0.5, 0.12, 0.2)), rim.clone().add(V(0, 0.015, 0)), 26); yield* S.fade(0, 0.25); w = 7; for (let i = 0; i < 5; i++) { sound.tone({ type: 'sawtooth', freq: 480, to: 300, len: 0.12, vol: 0.03, noise: 1 }); w *= 0.62; yield* S.wait(0.24); } w = 0; yield* S.line('It’s rubbing on the tire.', 1.7);
    const key = S.add(solid([[B(0.012, 0.15, 0.005), 0xa9adb0, 0, 0.075, 0], [C(0.013, 0.013, 0.006, 6).rotateX(PI / 2), 0xa9adb0, 0, 0, 0], [C(0.012, 0.012, 0.006, 8).rotateX(PI / 2), 0xa9adb0, 0, 0.15, 0]])), nut = rim.clone().add(G.off(1, 0, 0).sub(G.off(0, 0, 0)).multiplyScalar(0.045)); let turns = 0, on = true; key.position.copy(nut); S.par((function* () { while (on) { yield; key.rotation.set(0, G.face, -1.1 + 0.55 * Math.sin(turns), 'YXZ'); key.updateMatrixWorld(true); arm.grip(key.localToWorld(V(0, 0.12, 0)), E2.p(0.42, -0.4, 0.05), key.localToWorld(V(0, 1, 0)).sub(key.position).normalize(), 0.008, 0.8); } arm.hide(); key.visible = false; })());
    // By hand, and by ear: on the tire they rasp and hold the wheel back, past the rim they tick on the spokes, and in between it runs. (The bike is on its back, so up on the screen is down on the fork.)
    let mm = 4, right = 0, idle = 0, next = 0; w = 5; E2.still = true; D.drag.y = 0; S.hint(S.btn('stick', 'Slide the pads onto the rim'));
    while (right < 0.9) {
      const dt = yield, go = clamp(input.stick.y - input.look.y - D.drag.y * 0.08, -1, 1); D.drag.y = 0; if ((idle += dt) > 14) mm = lerp(mm, 0, dt * 2);
      const was = mm; mm = clamp(mm - go * dt * 2.6, -3.5, 5); turns += (mm - was) * 3; shoe.position.copy(s0).addScaledVector(away, mm / 1000); const off = Math.abs(mm) < 0.55 ? 0 : Math.sign(mm); w += ((off ? 2.6 : 7) - w) * Math.min(1, dt * 3); right = off || Math.abs(go) > 0.3 ? 0 : right + dt;
      if (off && (next -= dt) < 0) { next = off > 0 ? 0.16 : 0.09; if (off > 0) sound.tone({ type: 'sawtooth', freq: 480, to: 300, len: 0.12, vol: 0.03, noise: 1 }); else sound.tone({ type: 'square', freq: 1500, to: 900, len: 0.018, vol: 0.03 }); }
    }
    S.hint(); E2.still = false; shoe.position.copy(s0); sound.click(); on = false; yield* S.wait(0.2); w = 9; sound.roll?.(0.2); yield* S.line('Four millimeters.', 1.4);
    // Room for what?
    const pen = S.add(solid([[C(0.0036, 0.0036, 0.16, 6), 0xe3b23c, 0, 0, 0], [C(0.0036, 0.0006, 0.014, 6), 0xe8c79a, 0, -0.087, 0], [C(0.0038, 0.0038, 0.012, 8), 0xd98a8a, 0, 0.086, 0]])), gap = in1.clone().add(V(0, -(R + 0.0045), 0)), side = G.off(1, 0, 0).sub(G.off(0, 0, 0)).normalize(); pen.quaternion.setFromUnitVectors(V(0, -1, 0), side.clone().negate()); pen.visible = false;
    { const a = E2.at.clone(), c = rim.clone().add(out(0.5, 0.34, 0.26)), to = rim.clone().add(V(0, 0.03, 0)); S.par(K.turn(E2, to.clone().add(a).sub(c), 0.7, 34)); for (let t = 0; t < 0.7;) { t += yield; E2.at.lerpVectors(a, c, ease(t / 0.7)); } }
    yield* S.press('Try a pencil'); w = 0; pen.visible = true; const a0 = gap.clone().addScaledVector(side, 0.34), a1 = gap.clone().addScaledVector(side, 0.03); for (let t = 0; t < 1.1;) { t += yield; pen.position.lerpVectors(a0, a1, ease(t / 1)); arm.grip(pen.position.clone().addScaledVector(side, 0.07), E2.p(0.42, -0.4, 0.05), side, 0.005, 0.8); } yield* S.wait(0.3); yield* S.line('If a pencil goes through, it fits.', 2.1); yield* S.line('Whose rule is that?', 1.5); yield* S.line('Mine.', 1.1); yield* S.fade(1, 0.35); arm.hide(); pen.visible = false; E2.shut = true;
    // Right way up. What her father told her, two years ago, about the levers down by her knees.
    stand(false, -2.35, 0.05); const bar = g.localToWorld(V(0, u.L.clamp[1] + 0.03, u.L.clamp[2] - 0.05)), E3 = G.near(g.localToWorld(V(0.1, 1.42, u.L.clamp[2] - 0.62)), bar, 52, [0.3, 0.2]); { const q = G.off(-1.15, -1.45); len.want.x = q.x; len.want.z = q.z; len.want.face = D.toward(q.x, q.z, bar.x, bar.z); len.see(bar); } yield* S.fade(0, 0.35);
    const set = new THREE.Group(), mid = V(0, 0, 0); S.add(set); box.makeEmpty(); for (const o of shift) { o.visible = true; box.expandByObject(o); } if (shift.length) box.getCenter(mid); set.position.copy(mid); set.updateMatrixWorld(true); const back = shift.map(o => o.parent); for (const o of shift) { set.attach(o); o.visible = false; }
    yield* S.press('Put the shifters up here'); for (const o of shift) o.visible = true; for (let t = 0; t < 0.9;) { t += yield; set.position.copy(E3.p(0.14, -0.34, 0.4)).lerp(mid, ease(t / 0.9)); arm.grip(set.position.clone().add(V(0, 0.02, 0)), E3.p(0.42, -0.5, 0.04), E3.r, 0.014, 0.75); } set.position.copy(mid); set.updateMatrixWorld(true); shift.forEach((o, i) => back[i].attach(o)); for (const o of u.slots.shiftHousing ?? []) o.visible = true; for (let i = 0; i < 3; i++) { sound.click(); yield* S.wait(0.13); } arm.hide(); yield* S.wait(0.3);
    yield* S.line('What was wrong with the old ones?', 1.9); yield* S.line('You have to let go to shift.', 1.8); yield* S.wait(0.5); yield* S.line('…I told you that.', 1.4); yield* S.line('Yeah.', 0.9); yield* S.wait(0.5); yield* S.line('Where are you going, that you can’t let go?', 2.3); yield* S.wait(0.8); yield* S.line('Harbour Street.', 1.5); yield* S.fade(1, 0.8); E3.shut = true; sip = false; len.leave(); K.quiet();
  }

  // ---- The light in the garage. It isn't said what it is for. ----
  function* hook() {
    const G = room(1999, 20.6, { at: late, sky: 'grey', wind: 2, light: 1.2 }), nail = G.root.localToWorld(HOOK.clone()); D.near(true); const tess = G.folk({ ...who }, 0.55, -0.55, -0.1), len = G.folk(LEN(1999), -1.9, 1.05, 0); len.see(head(tess)); tess.see(G.off(16, 5, 0.8));
    S.wide(true); S.dark = 1; S.look(G.off(...BACK), G.off(-0.4, -0.75, 1.3), 60); yield* S.fade(0, 1.2); yield* S.wait(2); yield* S.line('It’s late, Tess.', 1.5); yield* S.wait(1.2); tess.see(head(len)); S.par(tess.to(-1.75, -0.2, 0.9)); yield* S.wait(2.2); yield* S.fade(1, 0.4);
    // The cord is right there.
    S.wide(false); tess.leave(); const cord = G.off(-2.9, 0.39, 1.86), E = G.eyes(-2.0, -0.35, 1.52, G.off(-2.75, -0.7, 1.75), 62), arm = K.hand(0x8a2f2a); { const q = G.off(-2.1, 1.2); len.want.x = q.x; len.want.z = q.z; len.want.face = D.toward(q.x, q.z, E.at.x, E.at.z); len.see(E.at); } yield* S.fade(0, 0.4); yield* S.wait(1); yield* K.turn(E, nail, 1.1); yield* S.wait(1.4); yield* K.turn(E, cord, 0.9); yield* S.press('Turn it off'); for (let t = 0; t < 0.7;) { t += yield; arm.grip(E.p(0.34, -0.5, 0.35).lerp(cord, ease(t / 0.6)), E.p(0.42, -0.5, 0.1), UP, 0.004, 0.8); } yield* S.wait(1.1); yield* S.press('Leave it on'); for (let t = 0; t < 0.6;) { t += yield; arm.grip(cord.clone().lerp(E.p(0.34, -0.6, 0.3), ease(t / 0.6)), E.p(0.42, -0.5, 0.1), UP, 0.012, 0.5); } arm.hide(); yield* S.wait(0.5); yield* S.line('You can turn it off.', 1.6); yield* S.wait(0.7); yield* S.line('I know.', 1.3); yield* S.wait(1.2); yield* S.fade(1, 0.9); E.shut = true; len.leave(); D.near(false); S.drop(G.root);
    // From the street, over the winters.
    S.wide(true); const from = [14.5, -2.6, 1.9], to = [0, -0.4, 1.25]; for (const [year, at, sky, hour, l] of [[2000, 10.4, 'snow', 18.4, 0], [2002, 7.6, 'grey', 20, 0.5], [2005, 4.2, 'clear', 22.4, 1]]) { D.host.month(at); D.clock(hour); D.sky(sky, { wind: 3 }); const g = garage(D, { ...P.garage, year, light: 1.2 }); S.title(`${year}`); S.look(g.off(from[0] - l * 1.6, from[1] + l * 0.6, from[2]), g.off(...to), 34); yield* S.wait(0.3); yield* S.fade(0, 0.7); yield* S.shot([g.off(from[0] - l * 1.6, from[1] + l * 0.6, from[2]), g.off(...to), 34], [g.off(from[0] - l * 1.6 - 0.9, from[1] + l * 0.6, from[2] - 0.05), g.off(...to), 34], 2.8); yield* S.fade(1, 0.6); S.title(''); if (l < 1) S.drop(g.root); }
    yield* S.wait(0.8); S.wide(false); K.quiet();
  }
  return { bench, hook };
}
