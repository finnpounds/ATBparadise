// The bike's abilities, drawn (bikemagic.js): flowers coming up behind the wheels, the ribbon of light under them, and rings on the water and in the air.
// The hoverboard's line of light is here too. Three instanced meshes at most, each off while there is nothing of its kind to see.
import * as THREE from 'three';
const FLOWERS = 420, RINGS = 14, PLANKS = 90, APART = 0.55, STAY = 26;       // STAY: s a flower stands
const PETALS = [0xf2a7c3, 0xf6d860, 0xffffff, 0xb79cf0, 0xf08a5d, 0x8fc7f2];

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
  let dt0 = 0, lastX = 0, lastZ = 0;
  const drawn = dt => {
    dt0 = dt;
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
    // All of it put away: a scene has the world (thingtrees.js hold).
    clear() { for (const b of beds) b.t = 1e9; for (const o of [...ripples, ...lights]) o.t = 9; for (const m of [flowers, rings, planks]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, m4.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; m.visible = false; } alive = 0; from = null; },
    frame(dt, { flowers: bloom = false } = {}) {
      const v = Math.hypot(bike.vx, bike.vz), fx = Math.sin(bike.heading), fz = Math.cos(bike.heading);
      // Flowers, a few every APART metres, beside the line and not on it, coming up as you go away.
      if (!from) from = [bike.x, bike.z];
      const gone = Math.hypot(bike.x - from[0], bike.z - from[1]);
      if (gone > 6 || !bloom) from = [bike.x, bike.z];
      else if (gone > APART) {
        from = [bike.x, bike.z];
        if (bike.grounded && v > 1) for (let k = 0; k < 2; k++) {
          const side = (k ? 1 : -1) * (0.12 + Math.random() ** 2 * 0.75), x = bike.x - fx * 0.7 + fz * side, z = bike.z - fz * 0.7 - fx * side;
          if (!grows(x, z)) continue;
          beds[nf] = { t: -Math.random() * 0.25, x, y: world.height(x, z), z, size: 0.75 + Math.random() * 0.7, turn: Math.random() * 6.3, tip: (Math.random() - 0.5) * 0.5 };
          flowers.setColorAt(nf, col.setHex(PETALS[Math.floor(Math.random() * PETALS.length)])); flowers.instanceColor.needsUpdate = true;
          nf = (nf + 1) % FLOWERS; alive = STAY + 1;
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
      if (magic.sprint && bike.grounded && (plank -= v * dt) <= 0) {     // a super sprint's: two thin lines of it, one each side of the back wheel
        plank = 0.6; hue = (hue + 0.02) % 1; const a = Math.atan2(bike.vx, bike.vz);
        const gone = Math.max(0.6, v * dt);
        for (const side of [-0.2, 0.2]) { lastX = bike.x - fx * 0.75 + fz * side - Math.sin(a) * gone; lastZ = bike.z - fz * 0.75 - fx * side - Math.cos(a) * gone; lay(bike.x - fx * 0.75 + fz * side, bike.y + 0.09, bike.z - fz * 0.75 - fx * side, a, col.setHSL((hue + side + 1) % 1, 0.95, 0.62), 0.42); }
      }
      if (magic.riding && (plank -= v * dt) <= 0) {
        plank = 0.42; hue = (hue + 0.03) % 1;
        lay(bike.x, bike.y - 0.02, bike.z, Math.atan2(bike.vx, bike.vz), col.setHSL(hue, 0.9, 0.62));
      }
      drawn(dt);
    },
  };
}
