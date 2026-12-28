// What the kendama's small tree unlocks (Finn, 2026-12-28: "for kendama no moshikame. more skills even. cool abilities"; thingtrees.js), drawn and timed.
// None of it changes what catches: kendama.js never hears of it, so a line or a best is worth the same with it on. Never in a game with friends.
//   comet   the ball leaves a tail of light, through the colors
//   moons   a little moon round the ball for each move in the line, eight at most
//   moon    moon gravity: what is up hangs there (pace; the hands stay quick), as the glowcap does but clear-eyed
import * as THREE from 'three';
const N = 30, MOONS = 8, HANGS = 0.55, EVERY = 1 / 90;      // points in the tail; how much of its pace the ball keeps in the air (a guess); s between points

export function createKendamaMagic(scene, camera) {
  const pos = new Float32Array(N * 6), col = new Float32Array(N * 8), idx = [];
  for (let i = 0; i < N - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx);
  const tail = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const moons = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0065, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), MOONS);
  for (const m of [tail, moons]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 7; m.userData.noMirror = true; scene.add(m); }
  const pts = [], d = new THREE.Vector3(), e = new THREE.Vector3(), side = new THREE.Vector3(), c = new THREE.Color(), m4 = new THREE.Matrix4();
  let hue = 0.55, since = 0, t = 0, slow = 1, up = 0;
  return {
    pace(dt, flying, on) { slow += ((on && flying ? HANGS : 1) - slow) * Math.min(1, 9 * dt); return slow; },
    // at: the ball; flying; line: moves in the line so far; on: { comet, moons }.
    frame(dt, at, flying, line, on) {
      t += dt; since += dt;
      if (on.comet && flying && since >= EVERY) { since = 0; hue = (hue + 0.006) % 1; pts.unshift({ p: at.clone(), h: hue, t: 0 }); if (pts.length > N) pts.pop(); }
      for (const q of pts) q.t += dt;
      while (pts.length && pts.at(-1).t > 0.45) pts.pop();
      tail.visible = pts.length > 2;
      if (tail.visible) {
        for (let i = 0; i < N; i++) {
          const q = pts[Math.min(i, pts.length - 1)], a = pts[Math.min(i + 1, pts.length - 1)].p, b = pts[Math.max(0, Math.min(i, pts.length - 1) - 1)].p, k = Math.max(0, 1 - q.t / 0.45) * (1 - i / N);
          side.crossVectors(d.subVectors(b, a), e.subVectors(camera.position, q.p)); if (side.lengthSq() > 1e-12) side.setLength(0.024 * k);
          c.setHSL(q.h, 0.95, 0.62);
          for (const [s, o] of [[1, 0], [-1, 1]]) { const j = i * 6 + o * 3, n = i * 8 + o * 4; pos[j] = q.p.x + s * side.x; pos[j + 1] = q.p.y + s * side.y; pos[j + 2] = q.p.z + s * side.z; col[n] = c.r; col[n + 1] = c.g; col[n + 2] = c.b; col[n + 3] = 0.85 * k; }
        }
        geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      }
      up += ((on.moons ? Math.min(MOONS, line) : 0) - up) * Math.min(1, 6 * dt);
      moons.visible = up > 0.05;
      if (moons.visible) {
        for (let i = 0; i < MOONS; i++) {
          const k = Math.max(0, Math.min(1, up - i + 0.05)), a = t * (2.6 - 0.12 * i) + i * 2.4, tip = 0.5 * Math.sin(i * 1.7), r = 0.062 + 0.006 * (i % 3);
          m4.makeScale(k, k, k).setPosition(at.x + Math.cos(a) * r, at.y + Math.sin(a + i) * r * tip, at.z + Math.sin(a) * r); moons.setMatrixAt(i, m4); moons.setColorAt(i, c.setHSL((0.55 + i * 0.11) % 1, 0.7, 0.75));
        }
        moons.instanceMatrix.needsUpdate = true; if (moons.instanceColor) moons.instanceColor.needsUpdate = true;
      }
    },
    clear() { pts.length = 0; up = 0; slow = 1; tail.visible = moons.visible = false; },
  };
}
