// The line drawn (slingline.js): the band from you to what it has caught, thinner the more it is stretched, and the ring round what it would catch.
import * as THREE from 'three';

export function createSlinglineMesh(scene) {
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23a }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  band.frustumCulled = ring.frustumCulled = false; band.visible = ring.visible = false; ring.renderOrder = 5; scene.add(band, ring);
  const to = new THREE.Vector3(); let shown = 0, spot = null;
  return {
    // at: what is caught, or would be ({ x, y, z }), or null. from: your hands, while you hang on it. pull: how hard.
    frame(dt, camera, at, from = null, pull = 0) {
      if (at) spot = at; shown = Math.max(0, Math.min(1, shown + (at ? dt / 0.12 : -dt / 0.15)));
      ring.visible = shown > 0 && !!spot; band.visible = !!(at && from);
      if (ring.visible) {
        ring.position.set(spot.x, spot.y, spot.z); ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar(Math.max(0.35, camera.position.distanceTo(ring.position) * 0.036) * (from ? 0.6 : 2 - shown)); ring.material.opacity = 0.95 * shown;
      }
      if (band.visible) {
        to.set(at.x, at.y, at.z); const d = to.distanceTo(band.position.copy(from)), r = 0.045 - 0.022 * Math.min(1, pull / 30);
        band.lookAt(to); band.position.lerp(to, 0.5); band.scale.set(r, r, d);
      }
    },
  };
}
