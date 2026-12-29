// The stone of The Tidewalk (stairStreet.js): its five terraces, twelve steps down to each, the paved line running through them, and the walls that hold it all up. One mesh, colors by the corner. Looks only.
import * as THREE from 'three';
import { at, street, terrace, U0, N, PITCH, RISE, FLIGHT, END, MID, STAIR, FRONT } from './stairStreet.js';

const PAVE = [0xb3aea2, 0xaaa599, 0xbbb6aa], WALLS = [0x8b877d, 0x959186, 0x807c73], STEP = [0xc3beb1, 0xb6b1a4], TAN = [0xcfa274, 0xc99b6d, 0xd4a97c], hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function stairGround(height) {
  const pos = [], col = [], K = new THREE.Color(), p = (u, y, v) => { const [x, z] = at(u, v); return [x, y, z]; }, quad = (a, b, c, d, color, k = 1) => { K.setHex(color).multiplyScalar(k); for (const q of [a, b, c, a, c, d]) { pos.push(...q); col.push(K.r, K.g, K.b); } };
  const out = FRONT + 1.4, h = (u, v) => height(...at(u, v), false);
  // The line down the middle: slabs across it, a pale curb each side.
  for (let u = 0, i = 0; u < END + 0.8; u += 0.7, i++) { const w = Math.min(END + 0.8, u + 0.7), y0 = street(u, 0) + 0.012, y1 = street(w, 0) + 0.012, m = (hash(i, 1) - 0.5) * 0.9; quad(p(u, y0, -MID), p(u, y0, m), p(w, y1, m), p(w, y1, -MID), TAN[i % 3]); quad(p(u, y0, m), p(u, y0, MID), p(w, y1, MID), p(w, y1, m), TAN[(i + 1) % 3]); }
  for (const s of [-1, 1]) {
    for (let u = 0; u < END + 0.8; u += 1.4) { const w = Math.min(END + 0.8, u + 1.4), y0 = street(u, 0) + 0.07, y1 = street(w, 0) + 0.07, a = s * (MID - 0.02), b = s * (MID + 0.28); quad(p(u, y0, a), p(u, y0, b), p(w, y1, b), p(w, y1, a), 0xd8d3c6); for (const v of [a, b]) quad(p(u, y0, v), p(u, y0 - 1.5, v), p(w, y1 - 1.5, v), p(w, y1, v), WALLS[0]); }
    const a = s * (MID + 0.2), b = s * STAIR, c = s * (STAIR + 0.1), d = s * out;
    // The top, before the first step; then a terrace at a time.
    for (let u = 0; u < U0; u += 1) quad(p(u, h(u, 3) + 0.01, a), p(u, h(u, 6) + 0.01, d), p(u + 1, street(u + 1, 6) + 0.01, d), p(u + 1, street(u + 1, 3) + 0.01, a), PAVE[u % 3]);
    for (let i = 1; i <= N; i++) {
      const u0 = U0 + (i - 1) * PITCH, u1 = u0 + PITCH, y = terrace(i) + 0.01, top = terrace(i - 1) + 0.01, n = 12;
      quad(p(u0, top, c), p(u0, y - 0.3, c), p(u0, y - 0.3, d), p(u0, top, d), WALLS[i % 3]); quad(p(u0 - 0.1, top + 0.06, c), p(u0 + 0.06, top + 0.06, c), p(u0 + 0.06, top + 0.06, d), p(u0 - 0.1, top + 0.06, d), 0xcac5b8);
      for (let k = 0; k < n; k++) { const e = u0 + FLIGHT * k / n, f = u0 + FLIGHT * (k + 1) / n, z = top - RISE * (k + 0.5) / n; quad(p(e, z + RISE / n, a), p(e, z, a), p(e, z, b), p(e, z + RISE / n, b), 0x8d897e); quad(p(e, z, a), p(e, z, b), p(f, z, b), p(f, z, a), STEP[k % 2]); }
      for (let q = u0 + FLIGHT, m = 0; q < u1 - 0.01; q += 1.2, m++) quad(p(q, y, a), p(q, y, c), p(Math.min(u1, q + 1.2), y, c), p(Math.min(u1, q + 1.2), y, a), PAVE[(m + i) % 3]);
      for (let m = 0; m < 6; m++) quad(p(u0 + m * PITCH / 6, y, c), p(u0 + m * PITCH / 6, y, d), p(u0 + (m + 1) * PITCH / 6, y, d), p(u0 + (m + 1) * PITCH / 6, y, c), PAVE[(m + i + 1) % 3]);
      // The side of the flight, and a coping on it.
      quad(p(u0, top + 0.1, c), p(u0, y - 0.2, c), p(u0 + FLIGHT, y - 0.2, c), p(u0 + FLIGHT, y + 0.1, c), WALLS[(i + 1) % 3]); quad(p(u0, top + 0.12, b), p(u0, top + 0.12, c + s * 0.06), p(u0 + FLIGHT, y + 0.12, c + s * 0.06), p(u0 + FLIGHT, y + 0.12, b), 0xcac5b8); quad(p(u0, top + 0.12, b), p(u0, y - 0.2, b), p(u0 + FLIGHT, y - 0.2, b), p(u0 + FLIGHT, y + 0.12, b), WALLS[(i + 1) % 3]);
    }
    for (const [q, w] of [[END, END + 0.4], [END + 0.4, END + 0.8]]) quad(p(q, h(q, a) + 0.015, a), p(q, h(q, d) + 0.015, d), p(w, h(w, d) + 0.015, d), p(w, h(w, a) + 0.015, a), PAVE[0]);
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'the Tidewalk'; return m;
}
