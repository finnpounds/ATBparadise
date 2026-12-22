// The swimming holes as they look (swim.js has where they are and the swing): a tree leaning out over the water, a plank stand
// with a step, the rope hooked back at the stand until someone has hold of it, and the splash. One mesh a hole, one more for its
// leaves and one for its rope, hidden past 220 m. Only the trunk and the stand are solid, and only to the bike and to feet.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { holes } from './swim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), FAR = 220;
const flat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const between = (a, b, r0, r1, mat, sides = 7) => {
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), sides), mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
};
const GREEN = new THREE.Color(0x5f8f3a), FRESH = new THREE.Color(0x93bf55), GOLD = new THREE.Color(0xd2a033);

export function createSwimHoles({ scene }) {
  const bark = flat(0x6b5440), plank = flat(0xa88a5e), ropeM = flat(0xcdb98c);
  const drawn = holes().map(h => {
    const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), [tx, tz] = h.trunk, [ax, ay, az] = h.anchor;
    const g = new THREE.Group(), root = V(tx, world.height(tx, tz) - 0.3, tz), tip = V(ax, ay + 0.12, az);
    // The trunk goes up and out over the water in a bend, and the limb runs on past the rope.
    const knee = V(tx + fx * 0.5, root.y + (ay - root.y) * 0.62, tz + fz * 0.5), on = tip.clone().add(V(fx * 1.1, 0.25, fz * 1.1));
    g.add(between(root, knee, 0.3, 0.2, bark), between(knee, tip, 0.2, 0.11, bark), between(tip, on, 0.11, 0.06, bark, 5));
    const top = knee.clone().add(V(-fx * 0.7, 2.6, -fz * 0.7));
    g.add(between(knee, top, 0.17, 0.08, bark, 6));
    // The stand: planks on four posts, and a step up the back.
    const side = [fz, -fx], at = (out, across, y) => V(h.x + fx * out + side[0] * across, y, h.z + fz * out + side[1] * across);
    for (let k = -2; k <= 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.22), plank); b.position.copy(at(k * 0.235, 0, h.y - 0.025)); b.rotation.y = h.yaw; g.add(b); }
    for (const o of [-0.45, 0.45]) for (const c of [-0.45, 0.45]) { const p = at(o, c, 0); g.add(between(V(p.x, world.height(p.x, p.z) - 0.3, p.z), V(p.x, h.y - 0.05, p.z), 0.05, 0.05, bark, 5)); }
    const rise = h.y - h.ground, steps = Math.floor(rise / 0.35);
    for (let k = 1; k <= steps; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.2), plank); b.position.copy(at(-0.62 - 0.16 * (steps - k), 0, h.ground + rise * k / (steps + 1))); b.rotation.y = h.yaw; g.add(b); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    bakeFlat(g);
    // Its leaves: clumps about the top and out along the limb, turned and dropped with the season (dress).
    const leaves = new THREE.Group(), leafM = flat(0x5f8f3a);
    [[top, 1.5], [top.clone().add(V(-fx * 0.9, -0.5, -fz * 0.9)), 1.1], [tip.clone().add(V(-fx * 0.6, 1, -fz * 0.6)), 1.0], [on, 0.7]].forEach(([p, r], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0).scale(1, 0.8, 1).rotateY(i * 1.3), leafM);
      m.position.copy(p); m.castShadow = true; leaves.add(m);
    });
    const rope = new THREE.Group(), len = h.L + 0.35;
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 5).translate(0, -len / 2, 0), ropeM), knot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0).translate(0, -len + 0.04, 0), ropeM), grip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.04, 0).translate(0, -h.L, 0), ropeM);
    rope.add(line, knot, grip); bakeFlat(rope);
    rope.position.set(ax, ay, az); rope.rotation.order = 'YXZ'; rope.rotation.y = h.yaw;
    for (const o of [g, leaves, rope]) { o.visible = false; scene.add(o); }
    for (const o of [g, leaves]) o.traverse(m => { m.updateMatrix(); m.matrixAutoUpdate = false; });
    world.addSolid(tx, tz, 1, 0, 0.28, 0.28);
    world.addSolid(h.x, h.z, fx, fz, 0.55, 0.55);
    rope.rotation.x = h.th0;                       // drawn back to the stand
    return { h, g, leaves, leafM, rope, th: -h.th0, om: 0 };
  });

  // Splashes: rings going out over the water and drops thrown up, a few at a time.
  const rings = [...Array(6)].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
    m.visible = false; scene.add(m);
    return { m, t: 9, size: 1 };
  });
  const N = 48, P = new Float32Array(N * 3), vel = [...Array(N)].map(() => [0, 0, 0]);
  const dropG = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3));
  const drops = new THREE.Points(dropG, new THREE.PointsMaterial({ color: 0xe8f4fa, size: 0.05, transparent: true, opacity: 0.9 }));
  drops.visible = false; drops.frustumCulled = false; scene.add(drops);
  let dropT = 9, nextRing = 0, look = 0, dressedAs = '';

  return {
    drawn,   // for poking at from the browser console
    // The leaves as the season has them (main.js's look: how much leaf, how far turned, how fresh), each tree by where it stands.
    dress(look) {
      if (look === dressedAs) return;
      dressedAs = look;
      for (const d of drawn) {
        const L = look.at(d.h.x, d.h.z);
        d.leafM.color.copy(GREEN).lerp(FRESH, L.fresh * 0.8).lerp(GOLD, L.turn);
        d.bare = L.leaves < 0.08;
        d.leaves.children.forEach(m => { m.scale.setScalar(0.35 + 0.65 * L.leaves); m.updateMatrix(); });
      }
    },
    ripple(x, y, z, size = 1) { const r = rings[nextRing++ % rings.length]; r.t = 0; r.size = size; r.m.position.set(x, y + 0.03, z); r.m.visible = true; },
    // Someone going in at (x, z), the water at y: hard 0 to 1.
    splash(x, y, z, hard = 1) {
      this.ripple(x, y, z, 2.2 * hard); this.ripple(x, y, z, 1.2 * hard);
      for (let i = 0; i < N; i++) {
        const a = i * 2.4, out = 0.6 + (i % 7) * 0.28;
        P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
        vel[i] = [Math.cos(a) * out * hard, (2.2 + (i * 0.37 % 1) * 3) * hard, Math.sin(a) * out * hard];
      }
      dropT = 0; drops.visible = true; drops.position.set(0, 0, 0); drops.userData.y = y;
    },
    // eye: where the camera is; held: { hole, th } the rope someone has hold of, or null.
    frame(dt, eye, held) {
      if ((look -= dt) <= 0) {
        look = 0.5;
        for (const d of drawn) { const on = Math.hypot(d.h.x - eye.x, d.h.z - eye.z) < FAR; d.g.visible = d.rope.visible = on; d.leaves.visible = on && !d.bare; }
      }
      for (const d of drawn) {
        if (!d.g.visible) continue;
        if (held?.hole === d.h) { d.th = held.th; d.om = held.om; }
        else if (d.th > -d.h.th0 || d.om) {        // let go: it swings on by itself, and is hooked back once it comes home
          d.om += (-9.8 / d.h.L * Math.sin(d.th) - 0.25 * d.om) * dt; d.th += d.om * dt;
          if (d.th < -d.h.th0 * 0.8 || Math.abs(d.th) + Math.abs(d.om) < 0.03) { d.th = -d.h.th0; d.om = 0; }
        } else continue;
        d.rope.rotation.x = -d.th;
      }
      for (const r of rings) if (r.m.visible) {
        r.t += dt; const k = r.t / 1.5;
        if (k >= 1) { r.m.visible = false; continue; }
        r.m.scale.setScalar(0.2 + r.size * Math.sqrt(k)); r.m.material.opacity = 0.5 * (1 - k);
      }
      if (drops.visible) {
        dropT += dt;
        let up = false;
        for (let i = 0; i < N; i++) {
          vel[i][1] -= 9.8 * dt;
          for (let k = 0; k < 3; k++) P[i * 3 + k] += vel[i][k] * dt;
          if (P[i * 3 + 1] > drops.userData.y - 0.1) up = true; else P[i * 3 + 1] = -500;
        }
        dropG.attributes.position.needsUpdate = true;
        if (!up || dropT > 3) drops.visible = false;
      }
    },
  };
}
