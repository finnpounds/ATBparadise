// The ground of Outcrop (graniteStreet.js): setts, the back of bare granite up the middle, the cut banks behind the houses and the quay's face. One mesh, colours by the corner. Looks only.
import * as THREE from 'three';
import { Z, X0, X1, FLAT, rock } from './graniteStreet.js';

const SETT = [0x8a857f, 0x837e79, 0x878279, 0x7f7b76], BARE = [0xd2c6b6, 0xc8bbaa, 0xdacfc0, 0xc4b8a9], SIDE = [0xa3978a, 0x978b7f, 0xafa396], hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function graniteGround(height) {
  const pos = [], col = [], K = new THREE.Color(), tri = (a, b, c, color) => { pos.push(...a, ...b, ...c); K.setHex(color); for (let i = 0; i < 3; i++) col.push(K.r, K.g, K.b); };
  const half = [0, 0.8, 1.6, 2.2, 2.6, 3, 3.4, 3.8, 4.4, 5.6, 6.9, 8.2, 10.5, 13, FLAT, 17, 17.8, 18.6, 19.4], S = [...half.slice(1).map(v => -v).reverse(), ...half], xs = [];
  for (let x = X0 - 3; x < X1 + 0.99;) { xs.push(x); x += x > -527 && x < -488 ? 0.5 : x < X0 + 0.5 ? 0.5 : 1; } xs.push(X1 + 1);
  const row = x => S.map(s => [x, height(x, Z + s, false) + 0.02, Z + s]); let last = row(xs[0]);
  for (let i = 1; i < xs.length; i++) {
    const now = row(xs[i]); for (let j = 0; j + 1 < S.length; j++) {
      const p = [last[j], last[j + 1], now[j + 1], now[j]], x = (xs[i - 1] + xs[i]) / 2, s = (S[j] + S[j + 1]) / 2, q = Math.abs(s), m = Math.floor(hash(Math.floor(x / 1.5), j) * 12), up = rock(x, Z + s) > 0.05;
      const steep = Math.max(Math.abs(p[1][1] - p[0][1]) / (S[j + 1] - S[j]), Math.abs(p[3][1] - p[0][1]) / (xs[i] - xs[i - 1])) > 0.5, c = up ? (steep ? SIDE[m % 3] : BARE[m % 4]) : q > FLAT || x < X0 ? (steep ? SIDE[m % 3] : BARE[(m + 1) % 4]) : SETT[m % 4];
      tri(p[0], p[1], p[2], c); tri(p[0], p[2], p[3], up && !steep ? BARE[(m + 2) % 4] : c);
    } last = now;
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'the granite street'; return m;
}
