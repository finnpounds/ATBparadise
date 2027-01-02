// The Tinker's turrets: put down where you point, they pick their own quarrels.
import * as THREE from 'three';
import * as I from './planet.js';
import { painted as P, merged } from './scenery.js';
import { buff } from './classes.js';
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tube = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
export function createPets({ scene, fx, sound, guns, mobs }) {
  const make = () => { const o = new THREE.Group(), head = new THREE.Group(); o.add(merged([P(tube(0.16, 0.24, 0.9), 0x3b4754, 0, 0.55), ...[0, 1, 2].map(i => P(box(0.14, 0.12, 0.95), 0xf6c04a, Math.sin(i * 2.094) * 0.42, 0.14, Math.cos(i * 2.094) * 0.42, i * 2.094, 0.25))])); head.add(merged([P(box(0.62, 0.5, 0.66), 0xf0ebdf), P(box(0.66, 0.1, 0.7), 0x2f9c98, 0, 0.26), P(new THREE.IcosahedronGeometry(0.13, 1), [0.6, 2.2, 2.0], 0, 0.06, 0.34), ...[-1, 1].flatMap(s => [P(tube(0.055, 0.055, 0.7), 0x26343c, s * 0.24, -0.06, 0.56, 0, Math.PI / 2), P(tube(0.075, 0.075, 0.08), [2.3, 1.2, 0.4], s * 0.24, -0.06, 0.9, 0, Math.PI / 2)]), P(box(0.05, 0.4, 0.05), 0x26343c, 0.2, 0.45, -0.2), P(new THREE.IcosahedronGeometry(0.07, 0), [2.4, 0.6, 0.3], 0.2, 0.68, -0.2)])); head.position.y = 1.25; o.add(head); o.head = head; o.visible = false; scene.add(o); return o; };
  const all = [0, 1].map(() => ({ o: make(), t: 0, x: 0, y: 0, z: 0, wait: 0, boom: 0, yaw: 0, pitch: 0, n: 0, mark: null, look: 0 }));
  const end = p => { p.t = 0; p.o.visible = false; fx.puff(p.x, p.y + 1, p.z, 8, 0.5); fx.scrap(p.x, p.y + 1, p.z, 6, 5); };
  return {
    all, near: (x, y, z) => all.some(p => p.t > 0 && Math.hypot(p.x - x, p.y - y, p.z - z) < 9), stop() { for (const p of all) if (p.t > 0) end(p); },
    place(u, yaw, secs) { for (let i = 0; i < (buff.two ? 2 : 1); i++) { const p = all[i]; if (p.t > 0) end(p); const a = yaw + (buff.two ? (i ? -0.7 : 0.7) : 0), x = u.x + Math.sin(a) * 3, z = u.z + Math.cos(a) * 3, free = !I.blocked(x, z, u.y + 0.5, u.y + 1.6, 0.5); Object.assign(p, { x: free ? x : u.x, z: free ? z : u.z, t: secs, wait: 0.35, boom: 1, yaw, mark: null }); p.y = I.floorAt(p.x, p.z, u.y + 1, 1); p.o.visible = true; fx.ring(p.x, p.y + 0.2, p.z, 3, 0xffe28a, 0.4); fx.puff(p.x, p.y, p.z, 8, 0.5, 0xfff3d8, 4); } sound.play('clang', null, 0.7); sound.play('mount'); },
    update(dt, slow) {
      for (const p of all) {
        if (p.t <= 0) continue; if ((p.t -= dt) <= 0) { end(p); continue; } const ex = p.x, ey = p.y + 1.25, ez = p.z; p.look -= dt;
        if (p.look <= 0 || p.mark && !p.mark.alive) { p.look = 0.35; let best = 46; p.mark = null; for (const r of mobs.list) { if (r.state === 'shut' || r.under) continue; const [x, y, z] = r.site ? mobs.eyeOf(r) : mobs.middle(r), dx = x - ex, dy = y - ey, dz = z - ez, d = Math.hypot(dx, dy, dz) + (r.site ? 14 : 0); if (d < best && I.cast(ex, ey, ez, dx / d, dy / d, dz / d, d, 0.9) >= d - r.r - 2) { best = d; p.mark = r; } } }
        const r = p.mark; if (r) { const m = r.site ? mobs.eyeOf(r) : mobs.middle(r), dx = m[0] - ex, dy = m[1] - ey, dz = m[2] - ez, l = Math.hypot(dx, dy, dz) || 1, a = Math.atan2(dx, dz), off = I.wrap(a - p.yaw); p.yaw += off * Math.min(1, 14 * dt); p.pitch += (Math.atan2(dy, Math.hypot(dx, dz)) - p.pitch) * Math.min(1, 14 * dt); p.wait -= dt; p.boom -= dt; const way = [dx / l, dy / l, dz / l];
          if (Math.abs(off) < 0.3 && p.wait <= 0) { p.wait = 0.13; const s = p.n++ % 2 ? 1 : -1, c = Math.cos(p.yaw), n = Math.sin(p.yaw), f = [ex + n * 0.9 + c * 0.24 * s, ey - 0.05, ez + c * 0.9 - n * 0.24 * s]; guns.streak(f, m, 0xffe28a, 0.05); fx.glow(...f, 0.4, 0xffb45a, 0.06); guns.strike(r, 9 * buff.barrel, [way[0] * 2, 0.4, way[2] * 2], { proc: true, at: r.site ? m : undefined }); sound.play('pop', p, 0.6); }
          if (buff.post && p.boom <= 0) { p.boom = 1.7; guns.streak([ex, ey + 0.4, ez], m, 0xff7a4a, 0.16); mobs.boom(...m, 1.3); sound.play('rocket', p); sound.play('pow', r); guns.burst(...m, 4.6, 42 * buff.barrel); } } else p.yaw += dt * 0.8;
      }
    },
    drawn(eye, t) { for (const p of all) { if (p.t <= 0) continue; p.o.position.set(I.nearer(p.x, eye.x), p.y, I.nearer(p.z, eye.z)); p.o.head.rotation.set(-p.pitch, p.yaw, 0, 'YXZ'); p.o.head.position.y = 1.25 + 0.03 * Math.sin(t * 9); const k = p.t < 2 ? (Math.sin(p.t * 20) > 0 ? 1 : 0.9) : 1; p.o.scale.setScalar(k); } },
  };
}
