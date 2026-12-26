// How the things put in for grinding look (grindspots.js lays them, grind.js has the rules): a steel rail on posts, a peeled log on two
// cradles, a stone ledge with a steel edge. One mesh each; the hand rails and walls already there are drawn where they always were.
// And the sparks a chainring or a pedal throws off steel. Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { at } from './grind.js';

const COLOR = { steel: 0xb9402e, post: 0x4b4f52, log: 0xd8bd8c, end: 0xc09a62, cradle: 0x6a4d31, stone: 0x9b968a, edge: 0x5d6266, park: 0xf07a1a, box: 0x2f6fd0 };

// height(x, z): the ground they stand on.
export function buildGrinds(list, height) {
  const all = new THREE.Group(), mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  for (const g of list) if (g.laid) {
    const o = new THREE.Group(), [x, y, z, ux, uz, rise] = at(g, g.len / 2), long = g.len * Math.hypot(1, rise);
    // Built lying along z with its top at 0, tilted as the ground runs; what stands under it is put in upright, in metres along (s).
    const lie = new THREE.Group();
    lie.rotation.set(-Math.atan(rise), Math.atan2(ux, uz), 0, 'YXZ');
    const add = (to, geo, color, px, py, pz) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(px, py, pz); to.add(m); return m; };
    const down = (s, r, color, top) => { const p = at(g, s), low = height(p[0], p[2]) - 0.25, h = p[1] - top - low; return add(o, new THREE.CylinderGeometry(r, r, h, 6), color, p[0] - x, low + h / 2 - y, p[2] - z); };
    if (g.kind === 'rail') {
      const r = g.snow ? 0.05 : 0.035;                        // a park's on the snow is a fatter pipe, in its own paint
      add(lie, new THREE.CylinderGeometry(r, r, long, 8).rotateX(Math.PI / 2), g.snow ? COLOR.park : COLOR.steel, 0, -r, 0);
      const n = Math.max(2, Math.round(g.len / 2.4) + 1);
      for (let i = 0; i < n; i++) down(0.12 + (g.len - 0.24) * i / (n - 1), 0.026, i % (n - 1) ? COLOR.post : COLOR.steel, 0.03);
    } else if (g.kind === 'log') {
      add(lie, new THREE.CylinderGeometry(0.15, 0.17, long, 9).rotateX(Math.PI / 2), COLOR.log, 0, -0.16, 0);
      for (const e of [-1, 1]) {
        add(lie, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 9).rotateX(Math.PI / 2), COLOR.end, 0, -0.16, e * long / 2);
        const p = at(g, g.len / 2 + e * g.len * 0.33), low = height(p[0], p[2]) - 0.25, h = p[1] - 0.24 - low;
        add(o, new THREE.BoxGeometry(0.5, h, 0.22), COLOR.cradle, p[0] - x, low + h / 2 - y, p[2] - z).rotation.y = Math.atan2(ux, uz);
      }
    } else {
      add(lie, new THREE.BoxGeometry(g.w * 2 - 0.02, 0.66, long), g.snow ? COLOR.box : COLOR.stone, 0, -0.35, 0);
      for (const s of [-1, 1]) add(lie, new THREE.BoxGeometry(0.05, 0.05, long + 0.01), COLOR.edge, s * (g.w - 0.025), -0.025, 0);
    }
    o.add(lie);
    o.position.set(x, y, z);
    bakeFlat(o);
    o.traverse(m => { m.updateMatrix(); m.matrixAutoUpdate = false; if (m.isMesh) m.receiveShadow = true; });
    all.add(o);
  }
  return all;
}

// Sparks off steel, more the faster it slides and most off the chainring. Not drawn at all when there are none.
const MOST = 70, SPARKING = { rail: 1, ledge: 0.7 };   // the hand rails that were there are wood
export function createSparks(scene) {
  const geo = new THREE.BoxGeometry(0.012, 0.012, 0.09), mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd27a }), MOST);
  const list = [], o = new THREE.Object3D(), rnd = (a, b) => a + Math.random() * (b - a);
  let owed = 0;
  mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false;
  scene.add(mesh);
  return function frame(b, dt) {
    const r = b.grind;
    if (r) {
      const [x, y, z, ux, uz] = at(r.g, Math.max(0, Math.min(r.g.len, r.s))), vx = ux * r.dir * r.v, vz = uz * r.dir * r.v;
      owed += (SPARKING[r.g.kind] ?? 0) * (r.across ? 9 : 4) * Math.max(0, r.v - 2) * dt;
      for (; owed > 1; owed--) if (list.length < MOST) list.push({ x, y, z, vx: vx * rnd(0.2, 0.8) + rnd(-1, 1), vy: rnd(0.3, 2.2), vz: vz * rnd(0.2, 0.8) + rnd(-1, 1), life: rnd(0.12, 0.4) });
    } else owed = 0;
    if (!list.length) { mesh.visible = false; return; }
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      if ((s.life -= dt) <= 0) { list[i] = list.at(-1); list.pop(); continue; }
      s.vy -= 9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    }
    list.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); o.scale.setScalar(Math.min(1, s.life * 6)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.count = list.length; mesh.visible = !!list.length; mesh.instanceMatrix.needsUpdate = true;
  };
}
