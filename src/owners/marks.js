// What is scratched and spilled on the one bike in Seven Owners, laid on the frame as it is drawn: each mark is a line of points thrown at the
// paint from outside, and a thin strip where they land. Every owner's stay on for the ones after (marksOf). Looks only.
import * as THREE from 'three';

const METAL = 0xc9c3b2, PRIMER = 0x8a7d6c, YELLOW = 0xe8c65a, V = (x, y, z) => new THREE.Vector3(x, y, z);
// side: 1 its left, -1 its right, and the points are [y, z] on the bike (up from the ground, ahead of its middle);
// 'under' is the shell under the cranks, and the points are [x, z] from the middle of it, in mm. w: width in mm.
const MARKS = {
  // Jo: it slid down the rail of a covered bridge on its first day.
  rail: [
    { side: 1, w: 3.2, color: METAL, pts: [[0, 0], [-0.0015, 0.028], [-0.001, 0.055], [0.001, 0.082]] },
    { side: 1, w: 1.8, color: METAL, pts: [[0.007, 0.018], [0.006, 0.05], [0.007, 0.071]] },
    { side: 1, w: 1.4, color: PRIMER, pts: [[-0.007, 0.03], [-0.0075, 0.064]] },
  ],
  // Under the cranks: everybody's own letter, scratched with whatever there was.
  J: [{ side: 'under', w: 1.7, color: METAL, pts: [[17, 9], [30, 9]] }, { side: 'under', w: 1.7, color: METAL, pts: [[25, 9], [25, -4], [23, -8], [19, -8.5], [16, -4]] }],
  D: [{ side: 'under', w: 1.7, color: METAL, pts: [[2.5, 9], [2.5, -9]] }, { side: 'under', w: 1.7, color: METAL, pts: [[2.5, 9], [8.5, 8], [12.5, 3], [12.5, -3], [8.5, -8], [2.5, -9]] }],
  L: [{ side: 'under', w: 1.7, color: METAL, pts: [[-11, 9], [-11, -8.5], [-2.5, -8.5]] }],
  // Len: a drip off the brush, the summer the house was painted.
  drip: [{ side: 1, w: 8, color: YELLOW, pts: [[0.0125, 0.15], [0.004, 0.151]] }, { side: 1, w: 5.5, color: YELLOW, pts: [[0.005, 0.151], [-0.008, 0.152]] }, { side: 1, w: 7.5, color: YELLOW, pts: [[-0.007, 0.152], [-0.0115, 0.152]] }],
};
export const ORDER = ['rail', 'J', 'D', 'drip', 'L'];
export const marksOf = last => ORDER.slice(0, ORDER.indexOf(last) + 1);

// g: a bike as buildBike gives it, before it is fused. ids: which marks. Returns the strips in the order they are scratched, for whoever is scratching them.
export function mark(g, ids) {
  const { L, slots } = g.userData, frame = slots.frame[0], ray = new THREE.Raycaster(), on = [], strips = [];
  g.updateMatrixWorld(true); frame.traverse(o => { if (o.isMesh) on.push(o); });
  const hit = (from, way) => { ray.set(from, way); const h = ray.intersectObjects(on, false)[0]; return h && { p: h.point, n: h.face.normal.clone().transformDirection(h.object.matrixWorld) }; };
  // The top tube, a hand's breadth ahead of the seat post: its top is found from straight above, and the points are from its middle, 13 mm under that.
  const z0 = L.cluster[2] + 0.17, tube = z => (hit(V(0, L.shoulder[1], z), V(0, -1, 0))?.p.y ?? L.cluster[1]) - 0.013;
  for (const id of ids) {
    for (const m of MARKS[id]) {
      const land = ([a, c]) => m.side === 'under' ? hit(V(a / 1000, L.bb[1] - 0.2, L.bb[2] + c / 1000), V(0, 1, 0)) : hit(V(m.side * 0.3, tube(z0 + c) + a, z0 + c), V(-m.side, 0, 0));
      for (let i = 1; i < m.pts.length; i++) {
        const n = 6;
        let was = land(m.pts[i - 1]);
        for (let j = 1; j <= n; j++) {
          const q = j / n, now = land(m.pts[i - 1].map((v, d) => v + (m.pts[i][d] - v) * q));
          if (was && now && was.p.distanceTo(now.p) < 0.03) {
            const len = was.p.distanceTo(now.p), z = now.p.clone().sub(was.p).normalize(), y = now.n.clone().addScaledVector(z, -now.n.dot(z)).normalize(), x = y.clone().cross(z);
            const s = new THREE.Mesh(new THREE.BoxGeometry(m.w / 1000, 0.0006, len * 1.25), new THREE.MeshLambertMaterial({ color: m.color }));
            s.matrix.makeBasis(x, y, z).setPosition(was.p.clone().lerp(now.p, 0.5)); s.matrix.premultiply(frame.matrixWorld.clone().invert()); s.matrix.decompose(s.position, s.quaternion, s.scale); frame.add(s); strips.push(s);
          }
          was = now;
        }
      }
    }
  }
  return strips;
}
