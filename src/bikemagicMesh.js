// The bike's abilities, drawn (bikemagic.js): flowers coming up behind the wheels, the ribbon of light under them, and rings on the water and in the air.
// The hoverboard's line of light is here too. Three instanced meshes at most, each off while there is nothing of its kind to see.
import * as THREE from 'three';
import { createSteedFire } from './steedfire.js';
const FLOWERS = 420, RINGS = 14, PLANKS = 260, APART = 0.55, STAY = 17, TRAIL = 280;       // STAY: s a flower stands; TRAIL: how many stand at once (77 m of them), the oldest closing first. Both a third less since Finn, 2026-12-29: "should go away a little sooner"
const PETALS = [0xf2a7c3, 0xf6d860, 0xffffff, 0xb79cf0, 0xf08a5d, 0x8fc7f2];

const LINES = [0xff5d5d, 0xffb03a, 0xffe85a, 0x5fe39a, 0x5cc4ff];       // the line's colors, in the order they come

export function createBikeMagicMesh({ scene, world, bike, magic }) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  const make = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; if (mat.transparent) m.renderOrder = 6; m.count = n; m.visible = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, m4.makeScale(0, 0, 0)); scene.add(m); return m; };
  // A flower: five petals and a middle, facing up and a little out, on a stem; 26 triangles.
  const at = [], tint = [], tri = (a, b, c, k) => { at.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) tint.push(...k); };
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, w = 0.5, P = (r, o, y) => [Math.sin(a + o) * r, y, Math.cos(a + o) * r]; tri([0, 0.2, 0], P(0.075, -w, 0.215), P(0.105, 0, 0.225), [1, 1, 1]); tri([0, 0.2, 0], P(0.105, 0, 0.225), P(0.075, w, 0.215), [1, 1, 1]); tri([0, 0.222, 0], P(0.026, 0, 0.224), P(0.026, 1.257, 0.224), [1, 0.82, 0.25]); }
  tri([-0.008, 0, 0], [0.008, 0, 0], [0, 0.2, 0], [0.25, 0.5, 0.2]); tri([0, 0, -0.008], [0, 0, 0.008], [0, 0.2, 0], [0.25, 0.5, 0.2]);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); fg.computeVertexNormals();
  const flowers = make(fg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), FLOWERS), beds = Array.from({ length: FLOWERS }, () => ({ t: 1e9 }));
  const glow = o => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const rings = make(new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), glow(0.55), RINGS), ripples = Array.from({ length: RINGS }, () => ({ t: 9 }));
  const planks = make(new THREE.PlaneGeometry(0.44, 0.5).rotateX(-Math.PI / 2), glow(0.8), PLANKS), lights = Array.from({ length: PLANKS }, () => ({ t: 9 }));
  let nf = 0, nr = 0, np = 0, from = null, wet = 0, plank = 0, alive = 0, hue = 0.75, hopWas = 0;
  const ring = (x, y, z, big, color) => { Object.assign(ripples[nr], { x, y, z, big, t: 0 }); rings.setColorAt(nr, col.set(color)); rings.instanceColor.needsUpdate = true; nr = (nr + 1) % RINGS; };
  const grows = (x, z) => ['grass', 'dirt', 'sparse', 'marsh', 'gravel', 'mud'].includes(world.surfaceAt(x, z));

  const fade = (list, mesh, life, set) => { let any = false; list.forEach((o, i) => { if (o.t > life + 0.1) return; o.t += dt0; any = true; set(o, Math.max(0, 1 - o.t / life)); mesh.setMatrixAt(i, m4); }); mesh.visible = any; if (any) mesh.instanceMatrix.needsUpdate = true; };
  const lay = (x, y, z, turn, tone, w = 1) => { const long = Math.hypot(x - lastX, z - lastZ); Object.assign(lights[np], { x, y, z, turn, w, long: long < 3 ? Math.max(1, long / 0.45) : 1, t: 0 }); lastX = x; lastZ = z; planks.setColorAt(np, tone); planks.instanceColor.needsUpdate = true; np = (np + 1) % PLANKS; };
  let run = 0, fire = null, sprung = 0, blaze = 0, dt0 = 0, lastX = 0, lastZ = 0;
  const drawn = dt => {
    dt0 = dt; fire?.frame(dt);
    fade(ripples, rings, 0.8, (o, k) => { const w = k ? o.big * (1.15 - k) : 0; m4.compose(p.set(o.x, o.y, o.z), q.identity(), s.set(w, 1, w)); });
    fade(lights, planks, 1.7, (o, k) => m4.compose(p.set(o.x, o.y, o.z), q.setFromEuler(e.set(0, o.turn, 0)), s.set(k * o.w, 1, k ? o.long : 0)));
  };
  return {
    // The hoverboard's own (skating.js): a thin line of blue light behind it, every color while it shoves, and rings where it is over water. `bike` is where the board is.
    board(dt, on, shove) {
      const v = Math.hypot(bike.vx, bike.vz), a = Math.atan2(bike.vx, bike.vz);
      if (on && (plank -= v * dt) <= 0) {
        plank = 0.42; hue = (hue + 0.03) % 1; lay(bike.x - Math.sin(a) * 0.35, bike.y - 0.05, bike.z - Math.cos(a) * 0.35, a, shove ? col.setHSL(hue, 0.9, 0.62) : col.setHex(0x59d8ff), shove ? 1 : 0.35);
        const y = magic.water(bike.x, bike.z); if (y != null && (wet -= 0.42) <= 0) { wet = 1.6; ring(bike.x, y + 0.03, bike.z, 1.5, 0xe8f6ff); }
      }
      drawn(dt);
    },
    // The line (flowline.js): a thin strip for each color, side by side behind whatever you are on. own: nothing else has moved the light on this frame.
    line(dt, x, y, z, vx, vz, n, own) {
      const v = Math.hypot(vx, vz), step = Math.max(0.75, v * dt);
      if (n && v > 2 && (run -= v * dt) <= 0) {
        run = 0.72; const a = Math.atan2(vx, vz), sx = Math.sin(a), sz = Math.cos(a);
        for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.17; lastX = x - sx * (0.9 + step) - sz * o; lastZ = z - sz * (0.9 + step) + sx * o; lay(x - sx * 0.9 - sz * o, y + 0.07 + 0.004 * i, z - sz * 0.9 + sx * o, a, col.setHex(LINES[i]), 0.34); }
      }
      if (own) drawn(dt);
    },
    glow(dark, now) { fire?.glow(dark, now); },
    grew(x, y, z, n) { ring(x, y + 0.1, z, 1.6 + 0.3 * n, LINES[n - 1]); },
    // All of it put away: a scene has the world (thingtrees.js hold).
    clear() { for (const b of beds) b.t = 1e9; for (const o of [...ripples, ...lights]) o.t = 9; for (const m of [flowers, rings, planks]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, m4.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; m.visible = false; } alive = 0; from = null; },
    frame(dt, { flowers: bloom = false } = {}) {
      const v = Math.hypot(bike.vx, bike.vz), fx = Math.sin(bike.heading), fz = Math.cos(bike.heading);
      // Flowers, a few every APART metres, beside the line and not on it, coming up as you go away.
      if (!from) from = [bike.x, bike.z];
      const gone = Math.hypot(bike.x - from[0], bike.z - from[1]);
      const thick = magic.sprint > 0;                                          // a sprint grows them twice as thick, whether or not you have them the rest of the time
      if (gone > 6 || !bloom && !thick) from = [bike.x, bike.z];
      else if (gone > (thick ? 0.45 : APART)) {
        from = [bike.x, bike.z];
        if (bike.grounded && v > 1) for (let k = 0; k < (thick ? 5 : 2); k++) {
          const side = (k % 2 ? 1 : -1) * ((thick ? 0.28 : 0.12) + Math.random() ** 2 * (thick ? 1.1 : 0.75)), x = bike.x - fx * 0.7 + fz * side, z = bike.z - fz * 0.7 - fx * side;
          if (!grows(x, z)) continue;
          beds[nf] = { t: -Math.random() * 0.25, x, y: world.height(x, z), z, size: (0.75 + Math.random() * 0.7) * (thick ? 1.45 : 1), turn: Math.random() * 6.3, tip: (Math.random() - 0.5) * 0.5 };
          flowers.setColorAt(nf, col.setHex(PETALS[Math.floor(Math.random() * PETALS.length)])); flowers.instanceColor.needsUpdate = true;
          nf = (nf + 1) % FLOWERS; alive = STAY + 1;
          if (!thick) { const old = beds[(nf - TRAIL - 1 + FLOWERS) % FLOWERS]; if (old.t < STAY) old.t = STAY; }      // it closes over a second, and its place isn't needed for 140 more
        }
      }
      flowers.visible = (alive -= dt) > 0;
      if (flowers.visible) {
        let moved = false;
        beds.forEach((b, i) => {
          if (b.t > STAY + 1) return;
          const was = b.t; b.t += dt;
          if (was > 0.7 && b.t < STAY) return;                    // up, and standing still
          const up = Math.max(0, Math.min(1, b.t / 0.6)), k = b.size * (up < 1 ? up * (1 + 0.6 * Math.sin(up * Math.PI)) : 1) * Math.max(0, Math.min(1, STAY + 1 - b.t));
          m4.compose(p.set(b.x, b.y, b.z), q.setFromEuler(e.set(b.tip, b.turn, 0)), s.setScalar(k)); flowers.setMatrixAt(i, m4); moved = true;
        });
        if (moved) flowers.instanceMatrix.needsUpdate = true;
      }
      // Rings: on the water you skim, and where the second hop pushed off.
      const y = magic.skimming && bike.grounded ? magic.water(bike.x, bike.z) : null;
      if (y != null && (wet -= v * dt) <= 0) { wet = 1.6; ring(bike.x - fx * 0.5, y + 0.03, bike.z - fz * 0.5, 1.5, 0xe8f6ff); }
      if (magic.hopped > hopWas) ring(bike.x, bike.y + 0.02, bike.z, 1.1, 0xd9c8ff);
      hopWas = magic.hopped;
      // The ribbon: planks of light laid under the wheels, going through the colors.
      // A super sprint leaves fire (Finn, 2026-12-28: "have fire instead of the colored lines, fire and flowers"): the flaming steed's own flames, down the line of the wheels.
      if (magic.sprint) {
        fire ??= createSteedFire(scene, 'bikefire');
        if (sprung <= 0) fire.ring(bike, 18, 5);
        if (bike.grounded && !(magic.skimming && y != null)) for (blaze += v * dt; blaze > 0.34; blaze -= 0.34) fire.put({ x: bike.x - fx * (0.55 + blaze) + fz * (Math.random() - 0.5) * 0.22, y: bike.y + 0.01, z: bike.z - fz * (0.55 + blaze) - fx * (Math.random() - 0.5) * 0.22 });
        if (Math.random() < dt * 16) fire.put({ spark: true, x: bike.x - fx * 0.5, y: bike.y + 0.3 + 0.4 * Math.random(), z: bike.z - fz * 0.5, vx: (Math.random() - 0.5) * 1.2 + bike.vx * 0.3, vy: 1 + Math.random(), vz: (Math.random() - 0.5) * 1.2 + bike.vz * 0.3, big: 0.14 + 0.1 * Math.random() });
        fire.light(bike.x - fx * 0.8, bike.y - 0.7, bike.z - fz * 0.8);
      }
      sprung = magic.sprint;
      if (magic.riding && (plank -= v * dt) <= 0) {
        plank = 0.42; hue = (hue + 0.03) % 1;
        lay(bike.x, bike.y - 0.02, bike.z, Math.atan2(bike.vx, bike.vz), col.setHSL(hue, 0.9, 0.62));
      }
      drawn(dt);
    },
  };
}
