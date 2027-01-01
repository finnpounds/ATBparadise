// A phone held up in the left hand to film two people doing doubles (circle.js), with a red light on while it runs.
//   const P = createFilmPhone(scene)     P.hold(at, face, k, on): where their feet are, the way they face, their size; P.hide(); HOLD: where that hand goes, for peopleMesh.js
import * as THREE from 'three';

export const HOLD = [0.13, 1.4, 0.36];
export function createFilmPhone(scene) {
  const g = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.076, 0.009), new THREE.MeshLambertMaterial({ color: 0x1b1a1d })), lamp = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.009, 0.003), new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
  lamp.position.set(0.055, 0.022, 0.006); slab.castShadow = true; g.add(slab, lamp); g.visible = false; scene.add(g);
  return { hide() { g.visible = false; },
    hold(at, face, k, on) { const s = Math.sin(face), c = Math.cos(face), x = (HOLD[0] - 0.03) * k, z = (HOLD[2] + 0.03) * k; g.position.set(at.x + x * c + z * s, at.y + (HOLD[1] + 0.07) * k, at.z - x * s + z * c); g.rotation.y = face; lamp.visible = on; g.visible = true; } };
}
