// A sip, a drag or a bite while you work on a bike (Finn, 2026-12-22: "should be able to drink and smoke while building"): your own hand at
// the right-hand edge of the bike's side of the parts screen. It is a little picture of its own, laid over the finished one with its own
// camera and light, so it is never in among the bike or the stand. activities.js benchHand keeps the count; workshop.js draws it. Looks only.
import * as THREE from 'three';
import { makeSipArm } from './handheld.js';
import { createSmoke } from './smoke.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOULDER = V(-0.2, -0.36, 0.02), REST = V(-0.2, -0.38, 0.46), POCKET = V(-0.24, -0.6, 0.3), MOUTH = V(0, -0.125, 0.26), LIPS = V(0, -0.12, 0.3), DRAUGHT = [0.45, 0];   // resting, the hand is out of sight below; the air goes off to the right, away from the bike
export function createBenchHand(renderer) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.02, 6), mine = new THREE.Group(), smoke = createSmoke(scene);
  const lamp = new THREE.DirectionalLight(0xfff1dc, 2);
  lamp.position.set(-0.5, 1, 0.6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8078, 1.8), lamp, mine);
  mine.rotation.y = Math.PI;                               // the arm works looking along +z, the camera along -z
  mine.updateMatrixWorld(true);
  const at = { tip: null, mouth: mine.localToWorld(LIPS.clone()), dir: [1, -0.25], smoke };
  let arm = null, worn = '';
  return {
    at,                                                    // the lit end and the mouth, for activities.js
    // hand: { what, id, left, lift } or null. look: the sleeve, legs and skin colours. right: the pixels at the right the numbers have.
    frame(dt, hand, look, right) {
      if (worn !== `${look}`) { worn = `${look}`; arm?.remove(); arm = makeSipArm(mine, { s: -1, sleeve: look[0], skin: look[2] }); }
      arm.step(hand, dt, { shoulder: SHOULDER, rest: REST, pocket: POCKET, mouth: MOUTH, lift: hand?.lift ?? 0, eyes: true });
      at.tip = arm.up && arm.held.smoking && arm.held.k > 0.9 ? mine.localToWorld(arm.held.tip()) : null;
      smoke.frame(dt, () => DRAUGHT);
      if (!arm.up && !smoke.count) return;
      // The mouth is at the right-hand edge of the bike's space, so what comes up to it keeps off the bike.
      const w = innerWidth, h = innerHeight, x = w - right - Math.min(w * 0.12, h * 0.2), auto = renderer.autoClear;
      camera.aspect = w / h;
      camera.setViewOffset(w, h, w / 2 - x, 0, w, h);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = auto;
    },
    clear() { arm?.held.clear(); smoke.frame(99, () => DRAUGHT); },   // put away at once, and the air with it
  };
}
