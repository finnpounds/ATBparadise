// Trees close up (Finn, 2026-12-21: "I also am interested in better trees"). Within NEAR metres of the camera a tree is drawn in a
// fuller shape of its own kind (flora.js says which tree it is, treeshapes.js has the shapes). Farther off it is main.js's plain cone or ball, which all the trees' shadows are cast from too. As a full tree
// gets far its points slide onto the plain shape (`plain`) and its shading fades, so the change over isn't seen (sky.js WL_LOD).
// Looks only: a tree stands, turns and is coloured as main.js has it.
import * as THREE from 'three';
import { MIRROR } from './looks.js';
import { FORMS } from './treeshapes.js';

export const NEAR = (+new URLSearchParams(globalThis.location?.search || '').get('view') ? 200 : 75);
const CELL = 25, SLACK = 10, TURN = 0.35, ROOM = 420;     // trees are looked up by CELL squares, gathered again every SLACK metres; at most ROOM of one form
// sets: main.js's trees, with `forms` (a form a tree) and `barks` (its trunk's colour). frame(eye) gathers the ones near; refresh() after their colours or places change.
export function createNearTrees(scene, sets) {
  const used = new Set(sets.flatMap(s => s.forms ?? [])), shapes = Object.fromEntries([...used].map(k => [k, FORMS[k]()]));
  const defines = { WL_SWAY: '', WL_TREE: '', WL_LOD: NEAR.toFixed(1), WL_NEAR: '' };
  const make = more => Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { defines: { ...defines, ...more } });
  const around = new THREE.Sphere(new THREE.Vector3(), NEAR * 2), wood = make(), leaves = make({ LEAFY: '' }), cells = new Map(), pools = {};
  for (const set of sets) if (set.forms) set.list.forEach(([x, z], i) => {
    const key = Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push([set, i]);
  });
  for (const [name, [w, c]] of Object.entries(shapes)) {
    pools[name] = [new THREE.InstancedMesh(w, wood, ROOM), new THREE.InstancedMesh(c, leaves, ROOM)];
    for (const m of pools[name]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 3), 3);
    for (const m of pools[name]) { m.count = 0; m.visible = false; m.frustumCulled = false; m.boundingSphere = around; m.matrixAutoUpdate = false; m.layers.enable(MIRROR); scene.add(m); }
  }
  let ax = Infinity, az = Infinity, ayaw = 0, awide = 0;
  const mat = new THREE.Matrix4(), col = new THREE.Color(), look = new THREE.Vector3();
  return {
    shapes, pools,
    refresh() { ax = Infinity; },
    // Only the trees in view, and TURN more either side: gathered again once the camera has turned that far. Looking well up or down, all round.
    frame(camera) {
      const { x, y, z } = camera.position, { x: lx, y: ly, z: lz } = camera.getWorldDirection(look), yaw = Math.atan2(lx, lz);
      const wide = Math.abs(ly) > 0.6 ? 4 : Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect / Math.sqrt(1 - ly * ly)) + TURN;
      if (Math.hypot(x - ax, z - az) < SLACK && Math.abs(Math.atan2(Math.sin(yaw - ayaw), Math.cos(yaw - ayaw))) < TURN - 0.05 && wide < awide + 0.05) return;
      ax = x; az = z; ayaw = yaw; awide = wide; around.center.set(x, y, z);
      const R = NEAR + SLACK, count = {};
      for (const name in pools) count[name] = 0;
      for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) for (let j = Math.floor((z - R) / CELL); j <= Math.floor((z + R) / CELL); j++)
        for (const [set, n] of cells.get(i * 4096 + j) ?? []) {
          const t = set.list[n], name = set.forms[n];
          const d = Math.hypot(t[0] - x, t[1] - z);
          if (d > R || count[name] >= ROOM) continue;
          if (d > 2 * SLACK) { const a = Math.atan2(t[0] - x, t[1] - z) - yaw; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > wide + (SLACK + 4) / d) continue; }
          const k = count[name]++, [w, c] = pools[name];
          w.setMatrixAt(k, set.base[n]); w.setColorAt(k, set.barks[n]);
          set.crowns.getMatrixAt(n, mat); c.setMatrixAt(k, mat);
          set.crowns.getColorAt(n, col); c.setColorAt(k, col);
        }
      for (const name in pools) for (const m of pools[name]) {
        m.count = count[name]; m.visible = m.count > 0;
        if (!m.count) continue;
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    },
  };
}
