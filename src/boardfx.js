// What a slide throws up on the board's own page (boarding.js): wheel smoke and the grit off a glove. Finn, 2026-12-27: "The longboarding is just kind of
// not looking awesome." Two instanced meshes, so two draws however many there are; nothing is made after the start. Sizes, counts and lives are guesses.
import * as THREE from 'three';

export function createBoardFx(scene) {
  const N = 90, M = 48, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xf2ece0, transparent: true, opacity: 0.16, depthWrite: false }), N);
  const grit = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), M);
  for (const mesh of [smoke, grit]) { mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh); }
  // Wind (Finn approved the list, 2026-12-27: "now and next seems good"): thin pale streaks rushing past from about 35 mph. One more instanced mesh.
  const K = 26, wind = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }), K);
  wind.frustumCulled = false; wind.count = 0; scene.add(wind);
  const gusts = Array.from({ length: K }, () => ({ x: 0, y: 0, z: 0, t: 9, life: 0 })), look = new THREE.Vector3(), flat = new THREE.Object3D();
  const puffs = [], bits = [];
  let owed = 0, owedG = 0;
  return {
    // wheels: [[x, y, z, hard 0..1], ...] as the marks are laid; hand: a Vector3 on the road or null; vx, vz: the board's way; tint: the wheels' colour
    frame(dt, wheels, hand, vx, vz, tint) {
      const hard = wheels.reduce((a, w) => Math.max(a, w[3]), 0);
      if (tint) smoke.material.color.copy(tint).lerp(WHITE, 0.72);
      owed += hard * 26 * dt;
      while (owed >= 1) { owed--; const w = wheels[(Math.random() * wheels.length) | 0]; if (w[3] < 0.15) continue; if (puffs.length >= N) puffs.shift(); puffs.push({ x: w[0], y: w[1] + 0.05, z: w[2], vx: vx * 0.22 + (Math.random() - 0.5) * 0.8, vy: 0.3 + Math.random() * 0.5, vz: vz * 0.22 + (Math.random() - 0.5) * 0.8, t: 0, life: 0.35 + Math.random() * 0.35, r: 0.04 + 0.05 * w[3] }); }
      if (hand) { owedG += 60 * dt; while (owedG >= 1) { owedG--; if (bits.length >= M) bits.shift(); bits.push({ x: hand.x, y: hand.y + 0.02, z: hand.z, vx: -vx * 0.25 + (Math.random() - 0.5) * 2.4, vy: 0.8 + Math.random() * 1.6, vz: -vz * 0.25 + (Math.random() - 0.5) * 2.4, t: 0, life: 0.18 + Math.random() * 0.22 }); } }
      let n = 0;
      for (let k = puffs.length - 1; k >= 0; k--) { const a = puffs[k]; a.t += dt; if (a.t > a.life) { puffs.splice(k, 1); continue; } const drag = Math.exp(-2.5 * dt); a.vx *= drag; a.vz *= drag; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; }
      for (const a of puffs) { const u = a.t / a.life, r = a.r * (1 + 2 * u) * (u > 0.7 ? (1 - u) / 0.3 : 1); smoke.setMatrixAt(n++, m4.compose(p.set(a.x, a.y, a.z), q, s.setScalar(Math.max(0.001, r)))); }
      smoke.count = n; smoke.instanceMatrix.needsUpdate = true;
      n = 0;
      for (let k = bits.length - 1; k >= 0; k--) { const a = bits[k]; a.t += dt; if (a.t > a.life) { bits.splice(k, 1); continue; } a.vy -= 9.8 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; }
      for (const a of bits) grit.setMatrixAt(n++, m4.compose(p.set(a.x, a.y, a.z), q, s.setScalar(0.018 * (1 - a.t / a.life) + 0.004)));
      grit.count = n; grit.instanceMatrix.needsUpdate = true;
    },
    // camera: where the streaks are laid round; v: speed (m/s); vx, vz: the way you are going
    wind(dt, camera, v, vx, vz) {
      const much = Math.min(1, Math.max(0, (v - 12) / 10));
      if (!much) { wind.count = 0; return; }
      const fx = vx / v, fz = vz / v; let n = 0;
      for (const g of gusts) {
        g.t += dt;
        if (g.t > g.life) { if (Math.random() > much * 0.5) continue; const side = Math.random() < 0.5 ? -1 : 1, off = 1.6 + Math.random() * 3.2, far = 10 + Math.random() * 14; g.x = camera.position.x + fx * far + fz * side * off; g.z = camera.position.z + fz * far - fx * side * off; g.y = camera.position.y - 0.9 + Math.random() * 2.2; g.t = 0; g.life = 0.35 + Math.random() * 0.3; }
        flat.position.set(g.x, g.y, g.z); flat.lookAt(look.set(g.x + fx, g.y, g.z + fz)); flat.scale.set(1, 1, (0.5 + v * 0.05) * Math.sin(Math.PI * g.t / g.life)); flat.updateMatrix(); wind.setMatrixAt(n++, flat.matrix);
      }
      wind.count = n; wind.instanceMatrix.needsUpdate = true;
    },
    clear() { puffs.length = bits.length = 0; smoke.count = grit.count = 0; wind.count = 0; },
  };
}
const WHITE = new THREE.Color(0xffffff);
