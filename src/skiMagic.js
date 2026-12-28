// What the skis' small tree unlocks, drawn (Finn, 2026-12-28; thingtrees.js): summer snow. Snow lies down a few yards ahead of your tips, wherever you go and whatever the month, and has melted
// behind you half a minute on; with a few flakes coming down round you. What it does to the skis is in skiing.js: they are on a foot of it. One draw call for the snow and one for the flakes.
import * as THREE from 'three';
const PATCHES = 260, FLAKES = 120, APART = 1.1, STAY = 24;       // STAY: s a patch lies; guesses, by eye

export function createSkiMagic({ scene, world }) {
  const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 1 + 0.16 * Math.sin(i * 2.7); pts.push([Math.sin(a) * r, Math.cos(a) * r]); }
  const at = []; pts.forEach((p, i) => { const q = pts[(i + 1) % 9]; at.push(0, 0.05, 0, p[0], -0.03, p[1], q[0], -0.03, q[1]); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.computeVertexNormals();
  const snow = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xf4f8fc, side: THREE.DoubleSide }), PATCHES), flakes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.028), new THREE.MeshBasicMaterial({ color: 0xffffff }), FLAKES);
  const list = Array.from({ length: PATCHES }, () => ({ t: 1e9 })), air = Array.from({ length: FLAKES }, () => ({ x: 0, y: -1e4, z: 0, v: 1 }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), p = new THREE.Vector3(), s3 = new THREE.Vector3();
  for (const m of [snow, flakes]) { m.frustumCulled = false; m.visible = false; m.receiveShadow = m === snow; for (let i = 0; i < m.count; i++) m.setMatrixAt(i, m4.makeScale(0, 0, 0)); scene.add(m); }
  let next = 0, from = null, left = 0, fall = 0;
  const lay = (x, z, big) => {
    if (world.surfaceAt(x, z) === 'water') return;
    const e = 0.5, y = world.height(x, z);
    n.set(world.height(x - e, z) - world.height(x + e, z), 2 * e, world.height(x, z - e) - world.height(x, z + e)).normalize();
    list[next] = { t: -Math.random() * 0.15, x, y: y + 0.03, z, big, q: new THREE.Quaternion().setFromUnitVectors(up, n).multiply(turn.setFromAxisAngle(up, Math.random() * 6.3)) }; next = (next + 1) % PATCHES; left = STAY + 3;
  };
  return {
    // s: the skier, or null; on: it is summer snow they are on.
    frame(dt, s, on) {
      if (s && on) {
        const v = Math.hypot(s.vx, s.vz), ux = v > 0.5 ? s.vx / v : Math.sin(s.heading), uz = v > 0.5 ? s.vz / v : Math.cos(s.heading), ahead = 3 + v * 0.35;
        if (!from || Math.hypot(s.x - from[0], s.z - from[1]) > 12) { from = [s.x, s.z]; for (let k = 0; k < 22; k++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 4; lay(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, 1.3); } }
        if (Math.hypot(s.x - from[0], s.z - from[1]) > APART) { from = [s.x, s.z]; for (const side of [-1.5, 0, 1.5]) { const w = side + (Math.random() - 0.5) * 0.9, a = ahead + (Math.random() - 0.5); lay(s.x + ux * a - uz * w, s.z + uz * a + ux * w, 1.15 + Math.random() * 0.5); } }
        fall = 1;
      } else { from = null; fall = Math.max(0, fall - dt); }
      snow.visible = (left -= dt) > 0; let moved = false;
      if (snow.visible) list.forEach((o, i) => {
        if (o.t > STAY + 3) return; const was = o.t; o.t += dt; if (was > 0.5 && o.t < STAY) return;
        const k = o.big * Math.max(0, Math.min(1, o.t / 0.35)) * Math.max(0, Math.min(1, (STAY + 3 - o.t) / 3)); snow.setMatrixAt(i, m4.compose(p.set(o.x, o.y, o.z), o.q, s3.setScalar(k))); moved = true;
      });
      if (moved) snow.instanceMatrix.needsUpdate = true;
      flakes.visible = fall > 0 && !!s;
      if (flakes.visible) {
        air.forEach((o, i) => {
          o.y -= o.v * dt; o.x += Math.sin(o.y * 2 + i) * 0.3 * dt;
          if (o.y < s.y - 0.5 || Math.hypot(o.x - s.x, o.z - s.z) > 9) { const a = Math.random() * 6.3, r = 1 + Math.random() * 7; Object.assign(o, { x: s.x + s.vx * 0.5 + Math.sin(a) * r, z: s.z + s.vz * 0.5 + Math.cos(a) * r, y: s.y + Math.random() * 5, v: 0.8 + Math.random() * 0.7 }); }
          flakes.setMatrixAt(i, m4.makeScale(fall, fall, fall).setPosition(o.x, o.y, o.z));
        });
        flakes.instanceMatrix.needsUpdate = true;
      }
    },
    clear() { for (const o of list) o.t = 1e9; left = fall = 0; from = null; snow.visible = flakes.visible = false; for (let i = 0; i < PATCHES; i++) snow.setMatrixAt(i, m4.makeScale(0, 0, 0)); snow.instanceMatrix.needsUpdate = true; },
  };
}
