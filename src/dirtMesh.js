// The ground of Tumbledown (dirtStreet.js): the worn red line with its rollers, the bank round the cottonwood, and the packed dirt either side. One mesh, colours by the corner. Looks only.
import * as THREE from 'three';
import { X, Z0, Z1, wide, shape, ridden } from './dirtStreet.js';

const RED = [0xc8683a, 0xbf6035, 0xd07342], PALE = [0xd99a63, 0xd2925c, 0xdfa46e], hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function dirtGround(height) {
  const pos = [], col = [], K = new THREE.Color(), tri = (a, b, c, color, lit) => { pos.push(...a, ...b, ...c); K.setHex(color).multiplyScalar(lit); for (let i = 0; i < 3; i++) col.push(K.r, K.g, K.b); };
  const N = 30, row = z => Array.from({ length: N * 2 + 1 }, (_, i) => { const x = X + (i - N) / N * (wide(z) + 2.5); return [x, height(x, z, false) + 0.02, z]; });
  let last = row(Z0 + 0.4); for (let z = Z0 + 1.2; z < Z1; z += 0.8) {
    const now = row(z); for (let j = 0; j < N * 2; j++) { const p = [last[j], last[j + 1], now[j + 1], now[j]], x = (p[0][0] + p[2][0]) / 2, m = Math.floor(hash(Math.floor(z / 2.4), Math.floor(j / 3)) * 3), c = (ridden(x, z - 0.4) ? RED : PALE)[m], lit = 0.93 + 0.1 * Math.min(1, shape(x, z - 0.4) / 0.7); tri(p[0], p[3], p[2], c, lit); tri(p[0], p[2], p[1], c, lit); } last = now;
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'the dirt street'; return m;
}
