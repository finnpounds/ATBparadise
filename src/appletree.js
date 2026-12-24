// The apple tree nobody planted (Finn, 2026-12-24, yes to "Throw a core off the bike in chapter 2, and there's a sapling on that spot by the last
// chapter"; he likes that you'd forget you did it). Finish an apple out of doors and the core flies off into the grass. In Explore the first one
// thrown on each map takes root, and stands there GROWN metres of riding later. The story keeps the spot itself (src/second/) and calls on(spot).
// Nothing ever says a word about it.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { rootAt } from './secrets.js';

const FLY = 0.95, FAR = 6.5;                           // seconds in the air; metres it goes
const flat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
// A sapling, chest high and a bit: a whip of a trunk, a few thin branches with leaves at their ends, and three apples.
function sapling() {
  const g = new THREE.Group(), bark = flat(0x6e5a48), leaf = [flat(0x6f9c48), flat(0x82ad55)], red = flat(0xc8323a), up = new THREE.Vector3(0, 1, 0);
  const stick = (a, b, r0, r1) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 5).translate(0, d.length() / 2, 0), bark); m.position.copy(a); m.quaternion.setFromUnitVectors(up, d.normalize()); g.add(m); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), knee = V(0.03, 0.85, 0.02), top = V(-0.02, 1.62, 0.05);
  stick(V(0, -0.1, 0), knee, 0.032, 0.024); stick(knee, top, 0.024, 0.01);
  const tips = [[0.42, 1.28, 0.12], [-0.38, 1.36, 0.2], [0.1, 1.5, -0.4], [-0.2, 1.15, -0.3], [0.2, 1.62, 0.3]].map(t => V(...t));
  tips.forEach((t, i) => stick(knee.clone().lerp(top, 0.1 + 0.16 * i), t, 0.012, 0.006));
  [...tips, top].forEach((t, i) => { for (let j = 0; j < 3; j++) { const a = i * 1.7 + j * 2.1, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 + 0.03 * ((i + j) % 3), 0), leaf[(i + j) % 2]); m.scale.set(1, 0.62, 1); m.rotation.set(a, a * 2, 0); m.position.copy(t).add(V(Math.sin(a) * 0.11, 0.05 * j - 0.02, Math.cos(a) * 0.11)); g.add(m); } });
  for (const i of [0, 1, 3]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), red); m.position.copy(tips[i]).add(V(0.05, -0.11, 0.04)); g.add(m); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return bakeFlat(g);
}
export function createAppleTree({ scene, sound }) {
  let core = null, tree = null, stands = '';
  const mesh = new THREE.Group();
  {
    const flesh = flat(0xf1e6c4), skin = flat(0xc8323a);
    mesh.add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 6), flesh));
    for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(e > 0 ? 0.03 : 0.014, e > 0 ? 0.014 : 0.026, 0.02, 7), skin); m.position.y = e * 0.03; mesh.add(m); }
    mesh.visible = false; scene.add(mesh);
  }
  return {
    // A core thrown from a hand at (x, y, z), ahead and a little to the right of heading. land({ x, z }): the ground nearest where it fell that a
    // tree can stand on; where it fell, with bare: true, if there is none (on a road, in a lake).
    throwCore({ x, y, z, heading }, land) {
      const a = heading - 0.7, tx = x + Math.sin(a) * FAR, tz = z + Math.cos(a) * FAR;
      core = { t: 0, from: [x, y, z], to: [tx, world.height(tx, tz) + 0.03, tz], land };
      mesh.visible = true;
    },
    // A sapling at spot ({ x, z }), or none (null).
    on(spot) {
      const key = spot ? `${spot.x},${spot.z}` : '';
      if (key === stands) return;
      stands = key;
      if (tree) { scene.remove(tree); tree.traverse(o => o.geometry?.dispose()); tree = null; }
      if (!spot) return;
      tree = sapling(); tree.position.set(spot.x, world.height(spot.x, spot.z), spot.z); tree.rotation.y = spot.x; tree.scale.setScalar(1.15); scene.add(tree);
    },
    tick(dt) {
      if (!core) return;
      const u = Math.min(1, (core.t += dt) / FLY), { from: f, to: q } = core;
      mesh.position.set(f[0] + (q[0] - f[0]) * u, f[1] + (q[1] - f[1]) * u + 4 * 1.1 * u * (1 - u), f[2] + (q[2] - f[2]) * u);
      mesh.rotation.set(core.t * 13, core.t * 5, 0);
      if (u < 1) return;
      sound?.forage?.('leaf');
      const land = core.land; core = null; mesh.visible = false;
      land?.(rootAt(q[0], q[2]) ?? { x: +q[0].toFixed(1), z: +q[2].toFixed(1), bare: true });
    },
  };
}
