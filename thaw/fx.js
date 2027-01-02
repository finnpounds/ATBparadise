// Bits that fly: scrap, bolts to pick up, petals, puffs, glows, rings. Pools of one shape each, so a hundred of them is one thing to draw.
import * as THREE from 'three';
import { groundAt, NONE } from './planet.js';

const o = new THREE.Object3D(), c = new THREE.Color(), rnd = (a, b) => a + Math.random() * (b - a);
function pool(scene, shape, mat, n, shadow = false) {
  const m = new THREE.InstancedMesh(shape, mat, n); m.frustumCulled = false; m.castShadow = shadow; m.count = n; const list = []; for (let i = 0; i < n; i++) m.setColorAt(i, c.set(0xffffff)); scene.add(m); let next = 0;
  return { list, add(q) { if (list.length < n) list.push(q); else { list[next] = q; next = (next + 1) % n; } return q; },
    step(f) { for (let i = list.length; i--;) if (f(list[i]) === false) { list[i] = list[list.length - 1]; list.pop(); } if (next >= list.length) next = 0; let i = 0; for (const q of list) { o.position.set(q.x, q.y, q.z); if (q.quat) o.quaternion.copy(q.quat); else o.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0); if (q.sz) o.scale.set(q.s, q.s, q.sz); else o.scale.setScalar(q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.color)); i++; } m.count = i; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}
export function createFx(scene) {
  const lam = new THREE.MeshLambertMaterial({ flatShading: true }), glowMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const scrap = pool(scene, new THREE.BoxGeometry(1, 0.6, 1.3), lam, 320, true), nuts = pool(scene, new THREE.CylinderGeometry(0.5, 0.5, 0.35, 6), new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0xa85a10 }), 260);
  const petals = pool(scene, new THREE.CircleGeometry(0.5, 5), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 260), puffs = pool(scene, new THREE.IcosahedronGeometry(1, 0), lam, 260), glows = pool(scene, new THREE.IcosahedronGeometry(1, 1), glowMat, 160);
  const shots = pool(scene, new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial(), 520), beams = pool(scene, new THREE.CapsuleGeometry(0.5, 2, 2, 7).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.88, depthWrite: false, fog: false }), 240), rings = [], trails = pool(scene, new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), 640), hot = new THREE.Color(0xffc56e), pale = new THREE.Color(0xfffaf0);
  const fall = (q, dt, g, bounce) => { q.vy -= g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.vy < 0) { const y = groundAt(q.x, q.z, q.y + 0.6); if (y < -0.2 && q.y < 0 && bounce > 0.42) { q.y = 0.05; q.vy = 0; q.vx *= 0.9; q.vz *= 0.9; q.spin *= 0.9; } else if (y < -0.2 && q.y < -0.1) { q.t = Math.min(q.t, 0.2); q.vy *= -0.1; } else if (y !== NONE && q.y < y + q.s * 0.4) { q.y = y + q.s * 0.4; q.vy *= -bounce; q.vx *= 0.6; q.vz *= 0.6; q.spin *= 0.6; } } q.rx += q.spin * dt; q.rz += q.spin * 0.7 * dt; };
  const fx = {
    shots, trails, beams, pull: 13, fire: { x: 0, y: 0, z: 0, p: 0 },
    // Something bright went off: it lights the ground round it for a moment (main.js firelight).
    flash(x, y, z, p) { const f = fx.fire; if (p > f.p) Object.assign(f, { x, y, z, p }); },
    scrap(x, y, z, n, power = 7, colors = [0xf4f1ea, 0x2b2f3a, 0xf2792b, 0xb9c0c8], k = 1) { for (let i = 0; i < n; i++) scrap.add({ x, y, z, vx: rnd(-1, 1) * power, vy: rnd(0.3, 1.3) * power, vz: rnd(-1, 1) * power, s: rnd(0.12, 0.42) * k, spin: rnd(-14, 14), rx: 0, ry: rnd(0, 6), rz: 0, t: rnd(1.4, 3), color: colors[i % colors.length] }); },
    bolts(x, y, z, n) { for (let i = 0; i < n; i++) nuts.add({ x, y, z, vx: rnd(-5, 5), vy: rnd(4, 10), vz: rnd(-5, 5), s: rnd(0.2, 0.3), spin: rnd(-9, 9), rx: 0, ry: rnd(0, 6), rz: 0, t: 14, age: 0, color: Math.random() < 0.2 ? 0xffe9a8 : 0xf6b93a }); },
    petals(x, y, z, n, power = 6) { for (let i = 0; i < n; i++) petals.add({ x: x + rnd(-1, 1), y, z: z + rnd(-1, 1), vx: rnd(-1, 1) * power, vy: rnd(0.3, 1.2) * power, vz: rnd(-1, 1) * power, s: rnd(0.16, 0.34), spin: rnd(-6, 6), rx: rnd(0, 6), ry: rnd(0, 6), rz: 0, t: rnd(1.6, 3.4), w: rnd(0, 6), color: [0xf08fb0, 0xf7c948, 0xb79bf0, 0xfff6e0, 0x9ccc4e][i % 5] }); },
    puff(x, y, z, n, size = 0.5, color = 0xf4efe6, power = 2) { for (let i = 0; i < n; i++) puffs.add({ x: x + rnd(-0.3, 0.3), y: y + rnd(0, 0.3), z: z + rnd(-0.3, 0.3), vx: rnd(-1, 1) * power, vy: rnd(0.1, 0.9) * power, vz: rnd(-1, 1) * power, s0: size * rnd(0.6, 1.3), s: 0.01, t: 0, life: rnd(0.45, 0.95), rx: rnd(0, 6), ry: rnd(0, 6), color }); },
    glow(x, y, z, size, color, life = 0.25) { if (size > 0.95) fx.flash(x, y, z, Math.min(5, size * 1.3)); glows.add({ x, y, z, s0: size, s: size, t: 0, life, color, base: new THREE.Color(color) }); },
    ring(x, y, z, size, color, life = 0.5, flat = true) { let r = rings.find(r => !r.visible); if (!r) { r = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); rings.push(r); scene.add(r); } r.visible = true; r.position.set(x, y, z); r.rotation.set(flat ? -Math.PI / 2 : 0, 0, 0); r.material.color.set(color); r.userData = { t: 0, life, size }; return r; },
    // you: where bolts fly to; got(n): how many arrived
    update(dt, you, got) {
      scrap.step(q => { q.t -= dt; fall(q, dt, 22, 0.4); if (q.t < 0.3) q.s *= 0.88; return q.t > 0; });
      let n = 0; nuts.step(q => { q.t -= dt; q.age += dt; const dx = you.x - q.x, dy = you.y + 0.9 - q.y, dz = you.z - q.z, d = Math.hypot(dx, dy, dz); if (q.age > 0.45 && (d < fx.pull || q.home)) { q.home = true; const v = 14 + q.age * 16; q.x += dx / d * v * dt; q.y += dy / d * v * dt; q.z += dz / d * v * dt; q.rx += 9 * dt; if (d < 0.9 + v * dt) { n++; return false; } } else fall(q, dt, 20, 0.45); return q.t > 0; }); if (n) got(n);
      petals.step(q => { q.t -= dt; q.w += dt * 3; const k = Math.exp(-2.2 * dt); q.vx = q.vx * k + Math.sin(q.w) * dt * 3; q.vz = q.vz * k + Math.cos(q.w * 0.8) * dt * 3; q.vy = Math.max(-1.3, q.vy * k - 4 * dt); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.spin * dt; q.ry += q.spin * 0.6 * dt; if (q.t < 0.4) q.s *= 0.92; return q.t > 0; });
      puffs.step(q => { q.t += dt / q.life; const k = Math.exp(-3 * dt); q.vx *= k; q.vy = q.vy * k + dt; q.vz *= k; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s = q.s0 * Math.sin(Math.PI * Math.min(1, 0.18 + 0.82 * q.t)); return q.t < 1; });
      trails.step(q => { q.t += dt / 0.75; q.s = q.s0 * (1 + 0.5 * q.t) * (1 - q.t * q.t * q.t); q.color = c.copy(hot).lerp(pale, Math.min(1, q.t * 5)).getHex(); return q.t < 1; });
      glows.step(q => { q.t += dt / q.life; q.s = q.s0 * (0.6 + 0.7 * q.t); q.color = c.copy(q.base).multiplyScalar(0.55 * Math.max(0, 1 - q.t)).getHex(); return q.t < 1; });
      for (const r of rings) if (r.visible) { const u = r.userData; u.t += dt / u.life; r.scale.setScalar(Math.max(0.01, u.size * (1 - (1 - u.t) ** 3))); r.material.opacity = 1 - u.t; if (u.t >= 1) r.visible = false; }
    },
  };
  return fx;
}
