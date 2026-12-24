// One lost glove, a right hand's, mustard with a green cuff and a hole in one finger. Finn, 2026-12-24: "Maybe have the glove just like move between the
// two worlds whenever there's a transition... not obvious that it does. It's just like a little Easter egg". So there is only ever one, and it is always on
// the side he has just come to: on a post near where he starts, on his desk when he's back. Nobody ever says a word about it, nothing points at it and nothing
// depends on it. home.js (openHome) and outdoors.js (D.free) put it out by themselves; a scene that has a better place for it names one, or says glove: false.
import * as THREE from 'three';
import { solid, C } from './props.js';

// Lying on its back, fingers along +z.
export function lostGlove() {
  const w = 0xd6a02f, d = 0xc28f27, tip = (x, z, l, a) => [new THREE.CapsuleGeometry(0.0105, l, 3, 7).rotateX(Math.PI / 2), x > 0 ? w : d, x, 0.012, z + l / 2, 0.05, a, 0], ball = new THREE.SphereGeometry(1, 10, 7).scale(0.044, 0.014, 0.05);
  return solid([[ball, w, 0, 0.014, 0], [C(0.036, 0.038, 0.05, 12).scale(1, 1, 0.42).rotateX(Math.PI / 2), 0x3f6b5c, 0, 0.0155, -0.062], [C(0.039, 0.039, 0.012, 12).scale(1, 1, 0.45).rotateX(Math.PI / 2), 0x4f7f6e, 0, 0.0165, -0.088],
    tip(0.032, 0.03, 0.05, 0.16), tip(0.011, 0.038, 0.034, 0.04), tip(-0.011, 0.036, 0.056, -0.05), tip(-0.032, 0.026, 0.04, -0.2), [new THREE.CapsuleGeometry(0.0115, 0.036, 3, 7).rotateX(Math.PI / 2), d, 0.052, 0.012, -0.002, 0, 0.75, 0], [C(0.0085, 0.0085, 0.004, 9).rotateX(Math.PI / 2), 0x3a2a1c, 0.013, 0.012, 0.0835]]);
}
// Stuck on top of a short post, the way anybody leaves a glove they've found, waving a little.
export function onPost() {
  const g = new THREE.Group(), hand = lostGlove(); hand.rotation.set(-Math.PI / 2 + 0.12, 0, 0.1); hand.position.set(0, 0.98, 0.012);
  g.add(solid([[C(0.036, 0.042, 0.98, 7), 0x7b6a55, 0, 0.47, 0], [C(0.03, 0.036, 0.02, 7), 0x94836c, 0, 0.965, 0]]), hand); return g;
}
