// The ground of Cinder Row (cinderRow.js): the bed of an old lava channel, its broken black walls and the lip of the land over them. One mesh, colours by the corner. Looks only.
import * as THREE from 'three';
import { Z0, Z1, TOP, mid, wide, edge } from './cinderRow.js';

const RED = [0xb54a2e, 0xbd5233, 0xa9432a], BED = [0x4b4542, 0x524b47, 0x453f3d], ROCK = [0x35302f, 0x3d3735, 0x2e2a29, 0x4a3a35], LIP = 0x5a4a40, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function cinderGround(height) {
  const pos = [], col = [], K = new THREE.Color(), H = (x, z) => height(x, z, false) + 0.02;
  const tri = (a, b, c, color) => { pos.push(...a, ...b, ...c); K.setHex(color); for (let i = 0; i < 3; i++) col.push(K.r, K.g, K.b); };
  // Across, as shares of the way to the wall's foot (to 1) and up it (1 to 2), and a strip of the land beyond.
  const IN = [0, 0.1, 0.2, 0.32, 0.46, 0.6, 0.74, 0.88, 1], UP = [1.16, 1.32, 1.48, 1.64, 1.8, 2, 2.5], S = [...UP.map(v => -v).reverse(), ...IN.slice(1).map(v => -v).reverse(), ...IN, ...UP];
  const at = (s, z) => { const a = Math.abs(s), e = edge(0, z), w = wide(z) - 0.25, q = a <= 1 ? a * w : a <= 2 ? w + (a - 1) * (e - w) : e + (a - 2) * 2.4, x = mid(z) + Math.sign(s) * q; return [x, H(x, z), z]; };
  for (let z = Z0 + 1; z < Z1; z++) for (let i = 0; i + 1 < S.length; i++) {
    const p = [at(S[i], z), at(S[i + 1], z), at(S[i + 1], z + 1), at(S[i], z + 1)], a = Math.abs(S[i] + S[i + 1]) / 2, m = Math.floor(hash(z, i) * 12), pipe = z < TOP - 4, x = (p[0][0] + p[1][0]) / 2 - mid(z), steep = Math.abs(p[1][1] - p[0][1]) / (Math.abs(p[1][0] - p[0][0]) + 0.01) > 0.6;
    const c = a > 2 || (a > 1.75 && !steep) ? LIP : a > 1 ? ROCK[m % 4] : pipe ? (a < 0.6 ? RED : BED)[m % 3] : (Math.abs(x) < 3.4 ? RED : BED)[m % 3]; tri(p[0], p[3], p[2], c); tri(p[0], p[2], p[1], a > 1 && a < 2 ? ROCK[(m + 1) % 4] : c);
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'the lava channel'; return m;
}
