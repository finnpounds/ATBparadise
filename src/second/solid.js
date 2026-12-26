// Boxes and cylinders put together into one thing: [geometry, color, x, y, z, turns], baked into one mesh. A file of its own, with nothing of the other stories behind it, so that
// what an island draws in Explore can use it (momentBits.js) without loading all of them.
import * as THREE from 'three';
import { bakeFlat } from '../partMesh.js';

const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
export const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
export function solid(list, shadow = true) {
  const g = new THREE.Group();
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of list) {
    const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m);
  }
  bakeFlat(g);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = shadow; });
  return g;
}
