// The piles of round boulders beside Redrock's carved lines, drawn (homeDesert.js makes them, swoops.js says where they are and what of them is solid).
// One mesh each, not drawn past FAR metres from its edge. frame(snowAt, eye): snow lies on them as on the ground round them.
import * as THREE from 'three';
import { boulderPile } from './homeDesert.js';

const FAR = 420;
export function buildPiles(list) {
  const group = new THREE.Group(), all = list.map(({ x, y, z, yaw, size, seed }) => {
    const g = boulderPile({ size, seed }); g.position.set(x, y, z); g.rotation.y = yaw;
    g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; });
    group.add(g);
    return { g, x, z, far: (FAR + 5 * size) ** 2, snow: 0 };
  });
  return { group, frame(snowAt, eye) {
    for (const p of all) {
      p.g.visible = (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < p.far;
      if (!p.g.visible) continue;
      const snow = Math.round(snowAt(p.x, p.z) * 10) / 10;
      if (snow !== p.snow) p.g.userData.snow(p.snow = snow);
    }
  } };
}
