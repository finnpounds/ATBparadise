// The letterbox of the horse missions (horsejobs.js): one, stood where the next letter goes, its flag up. Nothing you can hit.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
export function createLetterbox(scene, world) {
  const g = new THREE.Group(), part = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.position.set(x, y, z); g.add(m); };
  part(new THREE.BoxGeometry(0.12, 1.5, 0.12), 0x6b4a2f, 0, 0.75, 0); part(new THREE.BoxGeometry(0.34, 0.26, 0.6), 0x2f5d8a, 0, 1.6, 0); part(new THREE.CylinderGeometry(0.17, 0.17, 0.6, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0x2f5d8a, 0, 1.73, 0);
  part(new THREE.BoxGeometry(0.03, 0.34, 0.04), 0xd7263d, 0.19, 1.86, -0.12); part(new THREE.BoxGeometry(0.03, 0.1, 0.18), 0xd7263d, 0.19, 1.98, -0.05); part(new THREE.BoxGeometry(0.24, 0.18, 0.02), 0xf1efe8, 0, 1.63, 0.305);
  bakeFlat(g); g.visible = false; scene.add(g);
  let at = null;
  return { show(p) { if (p === at) return; at = p; g.visible = !!p; if (p) { g.position.set(p.x, world.height(p.x, p.z), p.z); g.rotation.y = p.yaw; } } };
}
