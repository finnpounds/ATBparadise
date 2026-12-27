// A drink, a smoke or a bite in the left hand of a body whose joints are out in the world (bikeMesh.js buildRagdoll): on skis (skiMesh.js) and on a board
// (skating.js, boarding.js). Finn, 2026-12-26: "drinking and smoking while, skiing and longboarding and all skating". handheld.js makeSide is the hand and what
// is in it, as on the bike and the horse; this finds the mouth of whoever it is, however they are leant or turned, and lays that arm again on top of the pose.
import * as THREE from 'three';
import { makeSide, layHand } from './handheld.js';
import { bone2 } from './riderMesh.js';
import { shown } from './showing.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ONE = V(1, 1, 1), ROUND = new THREE.Quaternion(0, 1, 0, 0);   // (a camera looks along -z, a face along +z)

// friends: what is in the hand is shown to those you ride with, where they see the body too.
export function createSideHand(scene, { friends = true } = {}) {
  const space = new THREE.Group(), side = makeSide(space), face = new THREE.Quaternion(), mouth = V(), ahead = V(), inv = new THREE.Matrix4(), NONE = V();
  space.matrixAutoUpdate = false; scene.add(space); if (friends) shown(side.held.mesh);
  let whose = null, at = null, raise = 0, alone = null;
  // The elbow, brought round the line from shoulder to wrist towards hanging down: with the head turned right round from the chest, as on a board, it stood out level with the mouth.
  const axis = V(), bend = V(), down = V();
  function hang(elbow, shoulder, wrist, turned) {
    axis.copy(wrist).sub(shoulder).normalize(); bend.copy(elbow).sub(shoulder); const along = bend.dot(axis), out = bend.addScaledVector(axis, -along).length();
    down.set(0, -1, 0).applyQuaternion(turned); down.addScaledVector(axis, -down.dot(axis));
    if (out > 1e-4) elbow.copy(shoulder).addScaledVector(axis, along).addScaledVector(bend.divideScalar(out).add(down).normalize(), out);
  }
  const fist = () => whose?.userData.limbs[1].fist;
  // From your own eyes on a board nothing of you is drawn but the arm that comes up, and it comes from below the picture, not from a shoulder that stands ahead of you.
  function only(body, on) {
    if (on && !alone) { const keep = new Set(body.userData.limbs[1].arm); alone = body.children.filter(o => !keep.has(o) && o.visible); for (const o of alone) o.visible = false; body.userData.limbs[1].arm.cut = 0.35; }
    if (!on && alone) { for (const o of alone) o.visible = true; alone = null; whose.userData.limbs[1].arm.cut = 0; }
  }
  const own = (x, y, z, eye) => V(x, y, z).applyQuaternion(face).add(eye);
  const H = {
    get raise() { return raise; }, held: side.held,
    // The lit end and the mouth, in the world, and the way the face looks, for activities.js rideSmoke; null with nothing lit in the hand.
    smokeAt: () => at,
    // After poseRagdoll. item: what rideSmoke says is in the hand, or null. shoulder: the left one; upper, fore: the arm's bones. from: { eye, turn }, the camera, where only that arm is drawn (first person).
    step(body, item, dt, { shoulder, upper, fore, eyes = false, from = null }) {
      const u = body.userData, L = u.limbs[1], k = u.k;
      if (whose !== body) { only(whose, false); fist()?.removeFromParent(); whose = body; }
      if (from) { face.copy(from.turn).multiply(ROUND); mouth.set(0, -0.125, 0.26).applyQuaternion(face).add(from.eye); shoulder = own(0.2, -0.36, 0.02, from.eye); L.hand.position.copy(own(0.22, -0.6, 0.3, from.eye)); L.elbow.position.copy(own(0.28, -0.62, 0.05, from.eye)); }
      else { face.copy(u.body.quaternion).multiply(u.head.quaternion); mouth.copy(u.mouth); mouth.y -= u.high; mouth.applyQuaternion(u.head.quaternion); mouth.y += u.high; mouth.applyMatrix4(u.body.matrix); }
      space.matrix.compose(mouth, face, ONE); space.matrixWorldNeedsUpdate = true; inv.copy(space.matrix).invert();
      const here = p => p.clone().applyMatrix4(inv), pocket = here(from ? own(0.24, -0.6, 0.3, from.eye) : V(0.18 * k, u.high - 0.44 * k, 0.1 * k).applyMatrix4(u.body.matrix));
      const up = side.step(item, dt, { s: 1, k, shoulder: here(shoulder), rest: here(L.hand.position), pocket, mouth: NONE, lift: item?.lift ?? 0, eyes: eyes || !!from, upper, fore, away: [0.35, 0.5, 1] });
      raise = up?.raise ?? 0; at = null;
      const out = raise > 0.05;
      if (raise > 0) {
        const wrist = L.hand.position.lerp(up.wrist.clone().applyMatrix4(space.matrix), raise), bent = up.elbow.clone().applyMatrix4(space.matrix);
        hang(bent, shoulder, up.wrist.clone().applyMatrix4(space.matrix), from ? face : u.body.quaternion);
        const elbow = L.elbow.position.lerp(bent, raise);
        bone2(L.arm, shoulder, elbow, wrist); L.hand.quaternion.setFromUnitVectors(V(0, 0, 1), ahead.copy(wrist).sub(elbow).normalize());
      }
      if (out && !L.fist) { L.makeFist(); space.add(L.fist); }
      if (L.fist) { L.fist.visible = out; if (out) layHand(L.fist, up); }
      if (out) L.hand.scale.setScalar(0.62); else L.hand.scale.set(0.8, 1, 1.12);          // the plain fist is the wrist of the real hand
      for (const o of L.hand.children) o.visible = !out;                                   // a slide glove's puck
      only(body, from && out); if (from) body.visible = out;
      if (up && side.held.smoking && side.held.k > 0.9) {
        ahead.set(0, 0, 1).applyQuaternion(face); const l = Math.hypot(ahead.x, ahead.z) || 1;
        at = { tip: side.held.tip().applyMatrix4(space.matrix), mouth: mouth.clone().addScaledVector(ahead, 0.05), dir: [ahead.x / l, ahead.z / l] };
      }
      return raise;
    },
    // Put away at once: off the skis or the board, or sat on a lift where the body is another one.
    clear() { side.held.clear(); raise = 0; at = null; if (whose) { only(whose, false); if (fist()) fist().visible = false; whose.userData.limbs[1].hand.scale.set(0.8, 1, 1.12); for (const o of whose.userData.limbs[1].hand.children) o.visible = true; } },
  };
  return H;
}
