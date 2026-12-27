// Your arms round whatever you are shooting with, on a body whose joints are out in the world (bikeMesh.js buildRagdoll: the skier's, the horse rider's).
// Laid again on top of its own pose: the chest and head turned to the aim, each arm bent to its hand (mountaim.js holdOf). mounted.js asks for it.
import * as THREE from 'three';
import { bone2, joint } from './riderMesh.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), upper = 0.31, fore = 0.34;
// P: where its joints were just put (world, Vector3s). H: mounted.js's hold, or null: let go.
export function armsRound(body, P, H) {
  const hide = !!H?.first; if (hide !== !!body.userData.armless) { body.userData.armless = hide; for (const l of body.userData.limbs) for (const m of [...l.arm, l.elbow, l.hand]) m.visible = !hide; }   // from your own eyes they are drawn by aimhands.js
  if (!H) return;
  const u = body.userData, k = u.k, neck = P.neck, spin = p => p.sub(neck).applyQuaternion(Q).add(neck);
  Q.setFromAxisAngle(UP, H.twist * H.k);
  u.body.quaternion.premultiply(Q); u.body.position.copy(spin(u.body.position.clone())); u.body.updateMatrix();
  const f = V(0, 0, 1).applyQuaternion(u.body.quaternion), a = Math.atan2(H.dir[0], H.dir[2]) - Math.atan2(f.x, f.z);
  if (u.head) u.head.quaternion.premultiply(Q2.setFromAxisAngle(UP, Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(a), Math.cos(a)))) * H.k));
  ['R', 'L'].forEach((K, i) => {
    const q = i ? -1 : 1, l = u.limbs[i], sh = spin(P['shoulder' + K].clone()), to = V(...H.hands[i]), hand = P['hand' + K].clone().lerp(to, H.k);
    hand.sub(sh).clampLength(0, (upper + fore) * k * 0.99).add(sh);
    const r = V(-H.dir[2], 0, H.dir[0]).multiplyScalar(q * 0.6), el = joint(sh, hand, upper * k, fore * k, r.add(V(0, -1, 0)));
    bone2(l.arm, sh, el, hand); l.elbow.position.copy(el); l.hand.position.copy(hand); l.hand.quaternion.setFromUnitVectors(V(0, 0, 1), hand.clone().sub(el).normalize());
  });
}
