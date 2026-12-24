// Rock faces: a map's `crags` (tools/build_homespoke.mjs) is a net of corners over its steep high ground, and which of its squares are bare rock. The land there is cut
// to the same faces, so this only draws what is stood on, each face in one flat colour: bands of paler and darker stone, scree and grass on the easy ledges, snow where it
// can lie. One draw call, near and far: the fine tiles under it are 0.4 m down, and the far land's 20 m mesh never shows through it.
import * as THREE from 'three';
import * as world from './world.js';

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const STONE = [0x8d8b86, 0x7b7d80, 0x9a958a, 0x6f7276, 0x868079].map(c => new THREE.Color(c)), RUST = new THREE.Color(0xa07c58), GRASS = new THREE.Color(0x8c9352), SNOW = new THREE.Color(0xeef3f8), BLUE = new THREE.Color(0xc3d3e4);

// Whether a place is well inside the rock: the far land's coarse mesh is sunk there, or its slopes would stand out through the faces.
export function inRock(x, z) {
  const m = world.CRAGS; if (!m) return false;
  const i = Math.floor((x - m.x0) / m.c), j = Math.floor((z - m.z0) / m.c);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a < 0 || j + b < 0 || i + a >= m.nx || j + b >= m.nz || m.on[(j + b) * m.nx + i + a] !== '1') return false;
  return true;
}

export function createCrags(scene, map) {
  if (!map) return null;
  const { nx, nz, v, on } = map, pos = [], at = (i, j) => { const k = 3 * (j * (nx + 1) + i); return [v[k] / 10, v[k + 2] / 10 - map.lo + 0.4, v[k + 1] / 10]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (on[j * nx + i] === '1') {
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    pos.push(...((i + j) % 2 ? [a, c, b, b, c, d] : [a, c, d, a, d, b]).flat());
  }
  const geo = new THREE.BufferGeometry(), C = new THREE.BufferAttribute(new Float32Array(pos.length), 3), N = pos.length / 9, c = new THREE.Color();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', C); geo.computeVertexNormals(); geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.userData.far = true; mesh.matrixAutoUpdate = false; mesh.receiveShadow = true;
  scene.add(mesh);
  const up = geo.attributes.normal, cap = world.CAP;
  // The colours for a time of year (look: seasons.js).
  function dress(look) {
    for (let t = 0; t < N; t++) {
      const k = t * 9, x = (pos[k] + pos[k + 3] + pos[k + 6]) / 3, y = (pos[k + 1] + pos[k + 4] + pos[k + 7]) / 3, z = (pos[k + 2] + pos[k + 5] + pos[k + 8]) / 3, flat = up.getY(t * 3), r = hash(x, z);
      const band = Math.floor((y + 0.16 * x + 5 * Math.sin(x / 40)) / 13);                    // the beds of the rock, tipped a little
      c.copy(STONE[((band % 5) + 5) % 5]).lerp(RUST, hash(band, 3) > 0.72 ? 0.45 : 0.08 * r);
      if (flat > 0.66 && y < (cap?.[0] ?? 1e9)) c.lerp(GRASS, 0.75 * Math.min(1, (flat - 0.66) * 7) * (1 - 0.5 * (1 - look.at(x, z).leaves)));
      const high = cap ? Math.max(0, Math.min(1, (y + 26 * (r - 0.5) - cap[0]) / (cap[1] - cap[0]))) : 0, lies = Math.max(high, look.at(x, z).snow);
      const white = lies * Math.max(0, Math.min(1, (flat - (0.5 - 0.28 * lies)) * 6));           // it does not lie on a steep face
      if (white > 0.15) c.lerp(r > 0.6 ? BLUE : SNOW, Math.min(1, 0.35 + white));
      c.multiplyScalar(0.9 + 0.2 * r);
      for (let q = 0; q < 3; q++) c.toArray(C.array, k + q * 3);
    }
    C.needsUpdate = true;
  }
  return { mesh, dress };
}
