// A small light over each side mission of Story mode, standing in the world where you go for it (docs/story-mode.md, "Marks in the world"). Finn, 2026-12-30: "make markers for every side mission that exist in the world, so you can see them".
// The diamond they have on the maps already, green for what grows a tree. The one you follow has the gold pin from far off, and this close to. One nobody has told you of yet shows only from close by.
import * as THREE from 'three';

const MOST = 40, UP = 2.45;                                // how many at once; m over the ground, clear of a head
export const SEEN = 210, QUIET = 45, SMALL = 0.26;          // m each is seen from, one nobody has told you of, and its half height close to (guesses)
const IVORY = new THREE.Color(0xfff3d2), GREEN = new THREE.Color(0xa6d98a);

export function createSideMarks(scene, world) {
  const shape = new THREE.OctahedronGeometry(1, 0).scale(0.66, 1, 0.66).toNonIndexed(), n = shape.attributes.position, shade = [];
  for (let i = 0; i < n.count; i += 3) { const y = n.getY(i) + n.getY(i + 1) + n.getY(i + 2), x = n.getX(i) + n.getX(i + 1) + n.getX(i + 2), k = (y > 0 ? 1 : 0.74) * (x > 0 ? 1 : 0.88); for (let j = 0; j < 3; j++) shade.push(k, k, k); }      // its own light and shade: it is as bright at night
  shape.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  const mesh = more => { const m = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false, ...more }), MOST); m.frustumCulled = false; m.renderOrder = 9; m.count = 0; return m; };
  // Behind trees and houses it is there still, faintly.
  const edge = mesh({ side: THREE.BackSide, vertexColors: false, color: 0x2c2118, opacity: 0.7 }), plain = mesh({}), faint = mesh({ depthFunc: THREE.GreaterDepth, opacity: 0.32 }), group = new THREE.Group(), o = new THREE.Object3D(); group.add(faint, edge, plain); edge.renderOrder = 8;      // (a dark edge, to stand out from a white house or the snow)
  group.visible = false; scene.add(group);
  return {
    group,
    // eye: the camera. me: where you are. list: [{ at, quiet, grow }]. goal: where the gold pin is, or null.
    frame(now, eye, me, list, goal, on) {
      let i = 0; const put = [];
      if (on) for (const m of list) {
        const { x, z } = m.at, d = Math.hypot(x - me.x, z - me.z), far = m.quiet ? QUIET : SEEN;
        if (d > far || i >= MOST || goal && d > 25 && Math.hypot(goal.x - x, goal.z - z) < 1.5) continue;
        const over = put.filter(q => Math.hypot(q.x - x, q.z - z) < 1.2).length; put.push(m.at);      // two for one person: one over the other
        const y = world.height(x, z), away = Math.hypot(x - eye.x, y - eye.y, z - eye.z), size = SMALL * Math.max(1, Math.min(away, 90) / 12) * Math.min(1, (far - d) / (far * 0.15));
        o.position.set(x, y + UP + size * (1 + 2.3 * over) + Math.sin(now / 600 + x) * 0.12 * size, z); o.rotation.y = now / 1400; o.scale.setScalar(size); o.updateMatrix();
        for (const g of [plain, faint]) { g.setMatrixAt(i, o.matrix); g.setColorAt(i, m.grow ? GREEN : IVORY); } o.scale.multiplyScalar(1.2); o.updateMatrix(); edge.setMatrixAt(i, o.matrix); i++;
      }
      group.visible = i > 0; for (const g of [plain, faint, edge]) { g.count = i; if (i) { g.instanceMatrix.needsUpdate = true; if (g.instanceColor) g.instanceColor.needsUpdate = true; } }
    },
  };
}
