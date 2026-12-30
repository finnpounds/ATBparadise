// The soft circle on the ground round the thing the button would do here (buttonreach.js finds it). One mesh, one draw call, and its points are set only when it goes to another place. Finn, 2026-12-30: "a little glowing thing around it and just a circle around it where that's an option in terms of selectability".
import * as THREE from 'three';
import { createReach, NEAR, RAYS } from './buttonreach.js';

const WARM = new THREE.Color(0xffe9bd), SIDE = new THREE.Color(0xffcf5c), N = RAYS * 2;
// Across it, from the middle out: [how far in from the edge in m (null: a share of the way out), how high over the ground, how bright].
const RINGS = [[0.62, 0, 0], [-0.75, 0, 0.16], [-0.11, 0, 0.34], [-0.07, 0, 0.95], [0, 0, 0.95], [0.04, 0, 0.34], [0.5, 0, 0]], WALL = [[0, 0, 0.42], [0, 0.45, 0]];      // the glow inside, the line, the glow outside; and a low light standing on the line
export function createReachMesh(scene, world, press) {
  const reach = createReach(press), rows = [...RINGS, ...WALL], pos = new Float32Array(rows.length * N * 3), col = new Float32Array(rows.length * N * 4), index = [], geo = new THREE.BufferGeometry();
  rows.forEach((q, j) => { for (let i = 0; i < N; i++) { col.set([1, 1, 1, q[2]], (j * N + i) * 4); if (j < rows.length - 1 && j !== RINGS.length - 1) { const a = j * N + i, b = j * N + (i + 1) % N; index.push(a, b, a + N, b, b + N, a + N); } } });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(index);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 7; mesh.visible = false; scene.add(mesh);
  let shown = null, lit = 0;
  const lay = (s, y) => {
    const r = i => { const a = s.r[i >> 1], b = s.r[((i >> 1) + 1) % RAYS]; return i & 1 ? (a + b) / 2 : a; };
    const ground = (x, z) => { const h = world.height(x, z), f = world.towerFloor?.(x, z, y); return f !== null && f !== undefined && f > h && Math.abs(f - y) < 1.2 ? f : h; };      // (a platform or a deck you are up on)
    rows.forEach(([d, up], j) => { for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, e = r(i), k = j === 0 ? e * d : Math.max(e * 0.3, e + d), x = s.x + Math.sin(a) * k, z = s.z + Math.cos(a) * k; pos.set([x, ground(x, z) + 0.05 + up, z], (j * N + i) * 3); } });
    geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
  };
  return {
    mesh, reach,
    // me: { x, y, z }. on: whether the button is yours to press at all. side(shape): whether it is a side mission.
    frame(now, dt, me, on, side) {
      const f = on ? reach.frame(me.x, me.z, dt) : null, want = f && (f.shape === shown || lit < 0.02) ? (f.out < 0 ? 1 : 0.8 * Math.max(0, 1 - f.out / NEAR)) : 0;
      if (f && f.shape !== shown && lit < 0.02) { shown = f.shape; lay(shown, me.y); mat.color.copy(side?.(shown) ? SIDE : WARM); }
      lit += (want - lit) * (1 - Math.exp(-dt * (want ? 6 : 12))); mesh.visible = lit > 0.02; if (!mesh.visible) { if (!f) shown = null; return; }
      mat.opacity = lit * (0.88 + 0.12 * Math.sin(now / 650));
    },
  };
}
