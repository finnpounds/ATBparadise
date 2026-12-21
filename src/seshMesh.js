// Looks only: another rider's right arm with a beer, a cigarette, a joint, a snack or a coffee in the hand, brought up to the mouth
// for each sip or drag (sesh.js says when), and the smoke off it. buildPerson (itemMesh.js) bakes a person into one mesh; one made
// with { hand: true } leaves the right arm out and carries this rig instead (`userData.hand`), turned with the body.
import * as THREE from 'three';
import { handItems, wear, joint, burnDown } from './riderMesh.js';
import { BEERS, SMOKES, SNACKS, HOUSE_BEER } from './snacks.js';

const UP = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z);
const S = V(-0.2, 1.36, 0), UPPER = 0.29, FORE = 0.27;          // the right shoulder, and the arm's two bones
const HIP = V(-0.19, 0.96, 0.05), HOLD = V(-0.24, 1.08, 0.22), MOUTH = V(-0.05, 1.5, 0.15), ELBOW = V(-1, -0.7, -0.4);
const lam = c => new THREE.MeshLambertMaterial({ color: c });

export function personHand(g, shirt, skin) {
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1, 7), lam(shirt));
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 7), lam(skin));
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 5), fore.material);
  const hand = new THREE.Group(), { cig, held } = handItems();
  hand.add(cig, held);
  held.position.set(0, 0.02, 0.02);
  for (const m of [upper, fore, fist]) { m.castShadow = true; g.add(m); }
  g.add(hand);
  const rig = { upper, fore, fist, hand, cig, held, shown: null };
  pose(rig, null, 0);
  return rig;
}
const lay = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = Math.max(1e-4, d.length()); m.quaternion.setFromUnitVectors(UP, d.normalize()); };
// h: what they have going ({ hold, id, left }, sesh.js), or null for the hand on the hip; lift: 0 to 1, how far up to the mouth.
export function pose(rig, h, lift) {
  const what = h?.hold ?? null, smoke = what === 'smoke' || what === 'joint';
  const to = what ? HOLD.clone().lerp(MOUTH, lift) : HIP.clone();
  if (smoke) to.x += 0.03 * lift;
  const e = joint(S, to, UPPER, FORE, ELBOW);
  lay(rig.upper, S, e); lay(rig.fore, e, to);
  rig.fist.position.copy(to);
  rig.hand.position.copy(to);
  rig.cig.visible = smoke; rig.held.visible = !!what && !smoke;
  if (what !== rig.shown || h?.id !== rig.id) {              // dressed as the kind it is, when it changes
    rig.shown = what; rig.id = h?.id;
    if (smoke) {
      const K = SMOKES[h.id] ?? SMOKES.marlboro, [filter, paper] = rig.cig.children;
      filter.material.color.setHex(K.filter); paper.material.color.setHex(K.paper);
      rig.cig.scale.setScalar(what === 'joint' ? 1.35 : 1);
    } else if (what) {
      const B = BEERS[h.id] ?? BEERS[HOUSE_BEER], N = SNACKS[h.id];
      wear(rig.held, what === 'snack' ? { what: 'snack', color: N?.wrap ?? 0x1f5130, band: N?.color } : what === 'coffee' ? { what: 'can', color: 0xf5f0e6, band: 0xf26b21 }
        : { what: 'can', color: B.bottle ? (B.bottle === 'clear' ? 0xd9a441 : 0x4a2a10) : B.body, band: B.band });
    }
  }
  if (smoke) {
    burnDown(rig.cig, h.left);
    rig.cig.rotation.set(-0.2 - 0.3 * lift, -0.6 + 0.6 * lift, 0);   // pointing out from the fingers; at the lips, straight out from them
  } else rig.held.rotation.set(-1.5 * lift * lift, 0, 0);               // tipped up to drink
}
// Where the lit end and the mouth are, in the world: for the smoke (main.js).
export function smokeAt(rig, body) {
  const { ember } = rig.cig.userData;
  return { tip: rig.cig.localToWorld(V(0, 0, ember.position.z)), mouth: body.localToWorld(MOUTH.clone().add(V(0.05, 0.03, 0))) };
}
