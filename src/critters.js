// Animals: flocks of geese grazing by the water, who honk and take off when a bike comes through,
// and squirrels that dash across the trail ahead in the woods. Looks only; nothing blocks the bike.
// Shooing a flock pays a cap, once per flock each time the shops restock.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { GEESE } from './venues.js';
import { restock } from './economy.js';

const FLOCK = 6, SCARE = 8, SPOOK_SPEED = 1.2;   // geese a flock, metres they let a bike come, m/s that counts as coming at them

export function createCritters({ scene, world, bike, state, earn, sound }) {
  const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const brown = mat(0x8a7a66), black = mat(0x1c1c1e), white = mat(0xf2f2ee), bill = mat(0x2a2a2a), fur = mat(0x8a5a3a);
  const goose = () => {
    const g = new THREE.Group(), body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0).scale(0.9, 0.75, 1.5), brown);
    body.position.y = 0.32;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 5), black);
    neck.position.set(0, 0.55, 0.26); neck.rotation.x = 0.35;
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), black);
    head.position.set(0, 0.72, 0.33);
    const chin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.06), white);
    chin.position.set(0, 0.69, 0.33);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 4).rotateX(Math.PI / 2), bill);
    beak.position.set(0, 0.71, 0.4);
    const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.22), brown); w.position.set(s * 0.2, 0.38, 0); w.visible = false; g.add(w); return w; });
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4), bill); leg.position.set(s * 0.06, 0.08, 0); g.add(leg); }
    g.add(body, neck, head, chin, beak);
    g.userData.wings = wings;
    g.userData.head = head;
    for (const m of g.children) m.castShadow = true;
    bakeFlat(g, o => o !== head && !wings.includes(o));   // body, neck, legs, chin and beak: one mesh a goose (the head dips, the wings come out)
    return g;
  };
  // Each flock: its home, its geese (each with a spot it grazes round), and whether it is up and away.
  const flocks = GEESE.map(([gx, gz], f) => {
    let x = gx, z = gz; for (let k = 1; k < 60 && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => world.blocked(x + a, z + b)); k++) { x = gx + Math.cos(k * 2.4) * k * 0.7; z = gz + Math.sin(k * 2.4) * k * 0.7; }      // aside, where a house was built on their grass (centers.js)
    const birds = [...Array(FLOCK)].map((_, i) => {
      const a = i * 2.4 + f, r = 1 + (i % 3) * 1.1, g = goose(), hx = x + Math.cos(a) * r, hz = z + Math.sin(a) * r;
      g.position.set(hx, world.height(hx, hz), hz);
      g.rotation.y = a * 3;
      scene.add(g);
      return { g, home: [hx, hz], t: i * 1.3, vx: 0, vz: 0, vy: 0, flying: false };
    });
    return { x, z, birds, away: 0 };
  });

  // Squirrels: one at a time, sent across the trail ahead now and then while riding through the woods.
  const squirrel = new THREE.Group();
  {
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0).scale(1, 0.9, 1.6), fur);
    body.position.y = 0.09;
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0).scale(0.8, 1.6, 0.8), fur);
    tail.position.set(0, 0.17, -0.12); tail.rotation.x = -0.5;
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), fur);
    head.position.set(0, 0.13, 0.1);
    squirrel.add(body, tail, head);
    squirrel.visible = false;
    scene.add(squirrel);
  }
  let dash = null, nextSquirrel = 25;

  return {
    frame(dt, now) {
      const speed = Math.hypot(bike.vx, bike.vz);
      for (const [f, flock] of flocks.entries()) {
        const near = Math.hypot(flock.x - bike.x, flock.z - bike.z);
        if (near > 160 && !flock.away) continue;          // out of sight: leave them be
        if (!flock.away && near < SCARE && speed > SPOOK_SPEED) {
          flock.away = 25;                                // up and away for 25 s
          sound.honk();
          for (const b of flock.birds) {                  // away from the bike, and up
            const dx = b.g.position.x - bike.x, dz = b.g.position.z - bike.z, d = Math.hypot(dx, dz) || 1;
            Object.assign(b, { vx: dx / d * 6 + bike.vx * 0.3, vz: dz / d * 6 + bike.vz * 0.3, vy: 1.5 + Math.random(), flying: true, t: 0 });
          }
          const key = `${f}:${restock(state)}`;
          if (!(state.shooed ??= []).includes(key)) { state.shooed.push(key); earn(1, 'Shooed the geese off the grass.'); }
        }
        for (const b of flock.birds) {
          const g = b.g;
          b.t += dt;
          if (flock.away > 0) {
            // Flying out, climbing to 12 m; once the time is nearly up, gliding back home to land.
            const back = flock.away < 8;
            if (back) { const dx = b.home[0] - g.position.x, dz = b.home[1] - g.position.z, d = Math.hypot(dx, dz) || 1; b.vx += (dx / d * 7 - b.vx) * dt; b.vz += (dz / d * 7 - b.vz) * dt; }
            const ground = world.height(g.position.x, g.position.z), up = g.position.y - ground, aim = back ? Math.max(0, Math.hypot(b.home[0] - g.position.x, b.home[1] - g.position.z) * 0.6) : 12;
            b.vy += ((Math.min(12, aim) - up) * 0.8 - b.vy) * dt * 1.5;
            g.position.x += b.vx * dt; g.position.z += b.vz * dt; g.position.y = Math.max(ground, g.position.y + b.vy * dt);
            g.rotation.y = Math.atan2(b.vx, b.vz);
            for (const w of g.userData.wings) { w.visible = true; w.rotation.z = Math.sin(now / 90 + b.home[0]) * 0.8 * Math.sign(w.position.x); }
          } else {
            // Grazing: shuffle round the home spot, head down now and then.
            const a = b.t * 0.15 + b.home[0];
            const tx = b.home[0] + Math.cos(a) * 0.6, tz = b.home[1] + Math.sin(a * 1.3) * 0.6;
            g.position.x += (tx - g.position.x) * dt * 2; g.position.z += (tz - g.position.z) * dt * 2;
            g.position.y = world.height(g.position.x, g.position.z);
            g.rotation.y = a + Math.PI / 2;
            g.userData.head.position.y = Math.sin(b.t * 0.7) > 0.6 ? 0.45 : 0.72;
            for (const w of g.userData.wings) w.visible = false;
          }
        }
        if (flock.away > 0 && (flock.away -= dt) <= 0) {
          flock.away = 0;
          for (const b of flock.birds) { b.g.position.set(b.home[0], world.height(...b.home), b.home[1]); b.flying = false; }
        }
      }

      // A squirrel every 25-60 s of riding through woods, crossing 12 m ahead.
      if (dash) {
        dash.t += dt;
        const k = Math.min(1, dash.t / dash.time), x = dash.from[0] + (dash.to[0] - dash.from[0]) * k, z = dash.from[1] + (dash.to[1] - dash.from[1]) * k;
        squirrel.position.set(x, world.height(x, z) + Math.abs(Math.sin(dash.t * 18)) * 0.08, z);
        if (k >= 1) { dash = null; squirrel.visible = false; }
      } else if (speed > 3 && !world.openAt(bike.x, bike.z) && (nextSquirrel -= dt) <= 0) {
        nextSquirrel = 25 + Math.random() * 35;
        const fx = Math.sin(bike.heading), fz = Math.cos(bike.heading), side = Math.random() < 0.5 ? 1 : -1;
        const cx = bike.x + fx * 12, cz = bike.z + fz * 12;
        dash = { t: 0, time: 1.1, from: [cx + fz * 5 * side, cz - fx * 5 * side], to: [cx - fz * 5 * side, cz + fx * 5 * side] };
        squirrel.rotation.y = Math.atan2(dash.to[0] - dash.from[0], dash.to[1] - dash.from[1]);
        squirrel.visible = true;
      }
    },
    flocks, squirrel,   // for the camera (photo.js): what can be photographed
    // On foot with the camera, now and then a squirrel scurries across the ground ahead of (x, z), facing yaw, slower than one
    // crossing in front of a bike.
    scurry(x, z, yaw) {
      if (dash || world.openAt(x, z)) return false;
      const fx = Math.sin(yaw), fz = Math.cos(yaw), side = Math.random() < 0.5 ? 1 : -1, cx = x + fx * 7, cz = z + fz * 7;
      dash = { t: 0, time: 2.4, from: [cx + fz * 5 * side, cz - fx * 5 * side], to: [cx - fz * 5 * side, cz + fx * 5 * side] };
      squirrel.rotation.y = Math.atan2(dash.to[0] - dash.from[0], dash.to[1] - dash.from[1]);
      squirrel.visible = true;
      return true;
    },
    marks(full) { return full ? flocks.map(f => ({ x: f.x, z: f.z, color: '#a8a29e', kind: 'geese', label: 'Geese' })) : []; },
  };
}
