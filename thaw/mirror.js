// Water that shows the land over it: the land drawn a second time from under the water, at half size. The one light effect that costs something, so it has a switch,
// it is only drawn with water in view, and it is the first thing to go when frames come late (main.js).
import * as THREE from 'three';
import { inWater, nearer } from './planet.js';

export function createMirror(renderer, land) {
  const cam = new THREE.PerspectiveCamera(), scene = new THREE.Scene(), to = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), size = new THREE.Vector2(), look = new THREE.Vector3(), clear = new THREE.Color(), U = land.U; let on = false, k = 0; U.mirror.value = to.texture;
  // Is there water before you, near enough to tell?
  function wet(c) { c.getWorldDirection(look); const a = Math.atan2(look.x, look.z), p = c.position; if (p.y > 110) return false; for (const d of [8, 20, 40, 70, 110]) for (const s of [-0.7, -0.35, 0, 0.35, 0.7]) if (inWater(nearer(p.x + Math.sin(a + s) * d, 0), nearer(p.z + Math.cos(a + s) * d, 0))) return true; return false; }
  return {
    get on() { return on; }, set on(v) { on = v; if (!v) U.mirrorOn.value = k = 0; },
    draw(main, camera, lights, dt) {
      const want = on && wet(camera); k += ((want ? 1 : 0) - k) * Math.min(1, dt * 5); if (k < 0.02) { U.mirrorOn.value = k = 0; if (!want) return; } U.mirrorOn.value = k; renderer.getDrawingBufferSize(size).multiplyScalar(0.5).floor(); if (to.width !== size.x || to.height !== size.y) to.setSize(size.x, size.y);
      const { x, y, z } = camera.position; camera.getWorldDirection(look); cam.position.set(x, -y, z); cam.up.set(0, 1, 0).applyQuaternion(camera.quaternion); cam.up.y *= -1; cam.lookAt(x + look.x, -y - look.y, z + look.z); cam.projectionMatrix.copy(camera.projectionMatrix); const e = cam.projectionMatrix.elements; e[0] /= 1.12; e[5] /= 1.12; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      U.mirrorAt.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      const fl = Math.hypot(look.x, look.z) || 1, was = land.round.map(m => m.visible); for (const m of land.round) { const dx = m.position.x - x, dz = m.position.z - z, d = Math.hypot(dx, dz); m.visible = d < 520 && (d < 90 || (dx * look.x + dz * look.z) / fl > d * 0.3); }
      scene.fog = main.fog; scene.background = null; scene.children = [...lights, ...land.tiles, ...land.round, ...land.wood]; const auto = renderer.shadowMap.autoUpdate, tone = renderer.toneMapping, alpha = renderer.getClearAlpha(); renderer.getClearColor(clear); renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0, 0); renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha); renderer.shadowMap.autoUpdate = auto; renderer.toneMapping = tone; scene.children = []; land.round.forEach((m, i) => { m.visible = was[i]; });
    },
  };
}
