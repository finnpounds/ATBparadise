// Matt's table and rail outside his shop (bespoke.js): a treadle table with a sewing machine and a bolt of cloth on it, a basket of ends, and the
// rail with what is finished. Looks only; one draw call. The origin is on the ground at his spot; +z is out to the street.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { kenGeo, sarGeo, tamaGeo } from './kenModel.js';
import { KEN, SEATS } from './kenShape.js';

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r, h, n = 9) => new THREE.CylinderGeometry(r, r, h, n);
const WOOD = 0x9a6a3c, IRON = 0x2b2d31, CLOTH = [0xb0603a, 0xe6dcc4, 0xd98a2e, 0xc23b2b, 0xe0762a, 0x5f7f9c];

// table and rail: [x, z] from the origin, in this drawing's own turn.
export function buildBench({ table, rail }) {
  const g = new THREE.Group();
  const put = (geo, color, x, y, z, rot) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); g.add(m); };
  const at = ([ox, oz]) => (geo, color, x, y, z, rot) => put(geo, color, ox + x, y, oz + z, rot);
  const T = at(table), R = at(rail);
  T(box(1.3, 0.05, 0.62), WOOD, 0, 0.76, 0);
  for (const s of [-1, 1]) { T(box(0.05, 0.74, 0.05), IRON, s * 0.52, 0.37, 0.2); T(box(0.05, 0.74, 0.05), IRON, s * 0.52, 0.37, -0.2); T(box(0.05, 0.05, 0.5), IRON, s * 0.52, 0.12, 0); }
  T(box(0.5, 0.03, 0.28), IRON, 0, 0.14, 0, [0.15, 0, 0]);                      // the treadle
  T(box(0.42, 0.05, 0.18), IRON, -0.12, 0.81, 0);                               // the machine: bed, post, arm, head, wheel
  T(box(0.09, 0.22, 0.1), IRON, 0.05, 0.94, 0); T(box(0.36, 0.08, 0.09), IRON, -0.1, 1.06, 0); T(box(0.07, 0.17, 0.09), IRON, -0.26, 0.99, 0);
  T(cyl(0.075, 0.03, 12), 0xc9a24a, 0.12, 1.02, 0, [0, 0, Math.PI / 2]); T(cyl(0.018, 0.06, 6), 0xd9483b, -0.02, 1.13, 0);
  T(box(0.34, 0.02, 0.5), CLOTH[2], -0.28, 0.8, 0.09); T(box(0.34, 0.32, 0.02), CLOTH[2], -0.28, 0.65, 0.33);   // what he is sewing, over the edge
  T(cyl(0.06, 0.5), CLOTH[5], 0.44, 0.85, 0, [Math.PI / 2, 0, 0]); T(cyl(0.05, 0.46), CLOTH[3], 0.32, 0.84, 0, [Math.PI / 2, 0, 0]);
  T(cyl(0.2, 0.26, 10), 0xc9a878, 0.95, 0.13, 0.05); for (let k = 0; k < 4; k++) T(box(0.15, 0.1, 0.13), CLOTH[k], 0.95 + (k % 2 - 0.5) * 0.14, 0.27, 0.05 + ((k >> 1) - 0.5) * 0.14, [k, k * 2, 0]);
  for (const [k, c] of [0x202024, 0x3f6a68, 0xd2a94a].entries()) {             // three kendamas stood up at the end of the table
    const x = 0.12 + k * 0.1, y = 0.785 - KEN[4][1]; T(kenGeo(10), 0xe0c08d, x, y, 0.24); T(sarGeo(12), 0xe0c08d, x, y, 0.24); T(tamaGeo(14), c, x, y + SEATS.spike[1], 0.24);
  }
  for (const s of [-1, 1]) { R(cyl(0.018, 1.6, 7), IRON, s * 0.75, 0.8, 0); R(box(0.05, 0.04, 0.5), IRON, s * 0.75, 0.03, 0); }
  R(cyl(0.018, 1.54, 7), IRON, 0, 1.6, 0, [0, 0, Math.PI / 2]);
  for (let k = 0; k < 6; k++) {                                                 // shirts on hangers, edge on to the street, a coat at the end
    const x = -0.56 + k * 0.22, c = CLOTH[k], long = k === 5 ? 0.92 : 0.66;
    R(box(0.05, long, 0.42), c, x, 1.5 - long / 2, 0); for (const s of [-1, 1]) R(box(0.045, 0.3, 0.13), c, x, 1.35, s * 0.25, [s * 0.35, 0, 0]);
    R(cyl(0.006, 0.1, 5), 0xb8bcc2, x, 1.55, 0);
  }
  return bakeFlat(g);
}
