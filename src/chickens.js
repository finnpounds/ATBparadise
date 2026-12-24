// Chickens (Finn, 2026-12-20: "maybe have some chickens here and there"): a few hens, and a rooster, scratching about by the
// houses a map says keep them (a building's `hens`). They peck, wander a few metres from home and run flapping from a bike
// that comes at them, then walk back. Looks only: nothing blocks the bike. Each bird is one mesh (its boxes baked together),
// made when the bike first comes within 130 m of its house and hidden past that.
import * as THREE from '../vendor/three.module.js';
import { bakeFlat } from './partMesh.js';

const BREEDS = [0x8a3b1e, 0xd9a55a, 0xf2efe6, 0x4a4a4a, 0x9a6a3a];   // Rhode Island Red, Buff Orpington, Leghorn, Australorp, Welsummer
const mats = {};
const mat = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c });
export function bird(color, rooster) {
  const g = new THREE.Group(), k = rooster ? 1.2 : 1;
  const add = (geo, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); };
  add(new THREE.SphereGeometry(0.13, 8, 6).scale(0.85, 0.85, 1.25), color, 0, 0.25, 0);
  add(new THREE.SphereGeometry(0.06, 8, 6), color, 0, 0.4, 0.13);
  add(new THREE.BoxGeometry(0.05, 0.14, 0.06), color, 0, 0.33, 0.11, 0.5);                  // the neck
  add(new THREE.BoxGeometry(0.022, 0.02, 0.05), 0xe0a020, 0, 0.39, 0.2);                    // beak
  add(new THREE.BoxGeometry(0.014, rooster ? 0.06 : 0.03, 0.06), 0xc8281e, 0, rooster ? 0.475 : 0.46, 0.13);   // comb
  add(new THREE.BoxGeometry(0.014, 0.035, 0.02), 0xc8281e, 0, 0.35, 0.185);                 // wattle
  add(new THREE.BoxGeometry(0.03, rooster ? 0.24 : 0.13, 0.09), rooster ? 0x1f3a2a : color, 0, rooster ? 0.4 : 0.35, -0.17, -0.6);   // tail
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.014, 0.16, 0.014), 0xe0a020, s * 0.05, 0.08, 0);
    add(new THREE.BoxGeometry(0.035, 0.012, 0.06), 0xe0a020, s * 0.05, 0.006, 0.02);
    add(new THREE.BoxGeometry(0.02, 0.1, 0.17), color, s * 0.11, 0.27, -0.01);              // a wing
  }
  g.scale.setScalar(k);
  bakeFlat(g);
  g.traverse(o => { o.castShadow = true; });
  return g;
}
// A number from 0 to 1 out of two whole numbers, the same every load.
const dice = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function createChickens({ scene, world, bike }) {
  const ok = (x, z) => world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0) && world.nearestPath(x, z)[0] - world.nearestPath(x, z)[1].half > 0.5;
  // The flocks: each bird's home is a spot 2.5 to 8 m off its house's walls, on dry clear ground off the paths.
  const flocks = world.BUILDINGS.map((b, bi) => {
    if (!b.hens) return null;
    const homes = [];
    for (let t = 0; t < 60 && homes.length < b.hens; t++) {
      const a = dice(bi, t) * Math.PI * 2, r = Math.max(b.w, b.d) / 2 + 2.5 + dice(bi, t + 100) * 5.5, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r;
      if (ok(x, z)) homes.push([x, z]);
    }
    return homes.length ? { b, bi, homes, birds: null } : null;
  }).filter(Boolean);
  function wake(f) {
    f.birds = f.homes.map(([x, z], i) => {
      const g = bird(BREEDS[Math.floor(dice(f.bi, i + 200) * BREEDS.length)], i === 0 && f.homes.length > 3);
      g.rotation.order = 'YXZ';
      scene.add(g);
      return { g, home: [x, z], x, z, yaw: dice(f.bi, i + 300) * 6.283, state: 'peck', t: dice(f.bi, i + 400) * 3, to: null, ph: i * 1.7 };
    });
  }
  function frame(dt, now) {
    const speed = Math.hypot(bike.vx, bike.vz);
    for (const f of flocks) {
      const far = Math.hypot(f.b.x - bike.x, f.b.z - bike.z);
      if (far > 130) { if (f.birds) for (const c of f.birds) c.g.visible = false; continue; }
      if (!f.birds) wake(f);
      for (const c of f.birds) {
        c.g.visible = true;
        const db = Math.hypot(c.x - bike.x, c.z - bike.z);
        if (c.state !== 'run' && ((db < 5 && speed > 1.5) || db < 1.6)) { c.state = 'run'; c.t = 1.2 + Math.random() * 0.8; }
        c.t -= dt;
        let pitch = 0, roll = 0, hop = 0, v = 0, want = c.yaw;
        if (c.state === 'run') {
          want = Math.atan2(c.x - bike.x, c.z - bike.z) + Math.sin(now / 160 + c.ph) * 0.5; v = 3.4;
          roll = Math.sin(now / 45 + c.ph) * 0.25; hop = Math.abs(Math.sin(now / 90 + c.ph)) * 0.1;
          if (c.t <= 0) { c.state = 'walk'; c.to = c.home; c.t = 8; }
        } else if (c.state === 'walk') {
          const dx = c.to[0] - c.x, dz = c.to[1] - c.z;
          want = Math.atan2(dx, dz); v = 0.55; pitch = Math.sin(now / 110 + c.ph) * 0.12;
          if (Math.hypot(dx, dz) < 0.3 || c.t <= 0) { c.state = 'peck'; c.t = 2 + Math.random() * 5; }
        } else {
          const k = Math.sin(now / 700 + c.ph);                                               // a few pecks, a look round, a few more
          pitch = k > 0 ? 0.95 * Math.abs(Math.sin(now / 140 + c.ph)) : 0;
          if (c.t <= 0) {
            const a = Math.random() * 6.283, r = Math.random() * 3, x = c.home[0] + Math.sin(a) * r, z = c.home[1] + Math.cos(a) * r;
            if (ok(x, z)) { c.state = 'walk'; c.to = [x, z]; c.t = 8; } else c.t = 1;
          }
        }
        let turn = want - c.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        c.yaw += turn * Math.min(1, dt * (c.state === 'run' ? 9 : 4));
        if (v) {
          const x = c.x + Math.sin(c.yaw) * v * dt, z = c.z + Math.cos(c.yaw) * v * dt;
          if (world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0)) { c.x = x; c.z = z; } else if (c.state === 'run') c.t = 0;
        }
        c.g.position.set(c.x, world.height(c.x, c.z) + hop, c.z);
        c.g.rotation.set(pitch, c.yaw, roll);
      }
    }
  }
  return { frame, flocks };
}
