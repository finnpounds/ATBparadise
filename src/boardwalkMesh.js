// The boards of boardwalks.js as drawn: over water planks laid across two beams on posts, with ramps out; through a bog split logs end to end on cross pieces. A line is cut every PIECE metres and
// all the pieces in one AREA are one mesh: what is behind you costs nothing, and there is not a mesh a piece to ask about each frame (Old Chainstay has over a hundred pieces). Looks only.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { BOARDS } from './boardwalks.js';
import { buildSpan } from './spanMesh.js';

const PIECE = 70, AREA = 160, WOOD = [0xb59a72, 0xa78c66, 0xc0a67e], LOG = [0xa08a68, 0x947d5c, 0xad9874], BEAM = 0x6b563c, POST = 0x5e4a34;
export function buildBoards({ world }) {
  const group = new THREE.Group(), kits = [], areas = new Map(), bed = (x, z) => world.bedAt ? world.bedAt(x, z) : world.height(x, z, false);
  for (const line of BOARDS.lines) {
    const { P, half: h, bog, wet } = line, span = line.look && buildSpan(line, world); if (span) { group.add(span); kits.push(span); }
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (let from = 0; from < P.length - 1;) {
      let to = from + 1; while (to < P.length - 1 && S[to] - S[from] < PIECE) to++;
      if (P.length - 1 - to < 5) to = P.length - 1;
      const m = (from + to) >> 1, key = `${Math.floor(P[m][0] / AREA)},${Math.floor(P[m][1] / AREA)}`, area = areas.get(key) ?? areas.set(key, { K: new Kit(areas.size + 3), at: P[m] }).get(key), { K, at: [ox, oz, oy] } = area;
      for (let i = from; i < to; i++) {
        const a = P[i], b = P[i + 1], L = S[i + 1] - S[i], tip = Math.atan2(b[2] - a[2], L), n = i * 7;
        if (L < 0.05) continue;
        K.in(a[0] - ox, a[2] - oy, a[1] - oz, Math.atan2(b[0] - a[0], b[1] - a[1]), () => {
          if (bog) {
            const g = 0.07, w = (2 * h - 2 * g) / 3;
            for (let q = 0; q < 3; q++) { const x = -h + q * (w + g), sag = ((n + q * 5) % 4) * 0.007; K.box(x, -0.13 - sag, 0.03, x + w, -sag, L - 0.02 + (q === 1 ? 0.05 : 0), LOG[(n + q) % 3], { skip: 'd' }); }
            K.box(-h - 0.22, -0.4, -0.13, h + 0.22, -0.11, 0.13, BEAM, { skip: 'd' });
          } else {
            const c = Math.max(1, Math.round(L / 0.5));
            for (let q = 0; q < c; q++) K.box(-h - ((n + q * 3) % 4) * 0.03, -0.07, q * L / c + 0.02, h + ((n + q * 5) % 4) * 0.03, 0, (q + 1) * L / c - 0.02, WOOD[(n + q * 5) % 3], { skip: 'd' });
            for (const s of [-1, 1]) K.box(s * (h - 0.25) - 0.08, -0.32, 0, s * (h - 0.25) + 0.08, -0.07, L, BEAM, { skip: 'du' });
          }
        }, -tip);
        if (!bog && !span && wet[i] && i % 2 === 0) for (const s of [-1, 1]) {        // a pair of posts, down to the bed, standing a hand over the boards: the edge you see
          const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, x = a[0] + uz * s * (h + 0.06), z = a[1] - ux * s * (h + 0.06), y = Math.max(a[2] - 5, Math.min(bed(x, z), a[2] - 0.4) - 0.3);
          K.box(x - ox - 0.09, y - oy, z - oz - 0.09, x - ox + 0.09, a[2] - oy + (BOARDS.ramps.some(r => Math.hypot(r.x - x, r.z - z) < r.len / 2 + 1.2) ? -0.05 : 0.16), z - oz + 0.09, POST, { skip: 'd' });
        }
      }
      for (const r of BOARDS.ramps) { const i = P.findIndex((p, k) => k >= from && k < to && Math.hypot(p[0] - r.x, p[1] - r.z) < 6); if (i < 0 || r.drawn) continue; r.drawn = true;
        K.in(r.x - ox, (r.y + r.foot) / 2 - oy, r.z - oz, r.a, () => { const L = Math.hypot(r.len, r.y - r.foot), c = Math.round(L / 0.42); for (let q = 0; q < c; q++) K.box(-0.65, -0.07, -L / 2 + q * L / c + 0.03, 0.65, 0, -L / 2 + (q + 1) * L / c - 0.03, 0xe6cf98, { skip: 'd' }); for (const s of [-0.5, 0.5]) { K.box(s - 0.06, -0.24, -L / 2, s + 0.06, -0.07, L / 2, BEAM, { skip: 'du' }); K.box(s * 1.42 - 0.08, -1.2, L / 2 - 0.5, s * 1.42 + 0.08, 0.5, L / 2 - 0.34, POST, { skip: 'd' }); K.box(s * 1.42 - 0.06, -1.6, -L * 0.1, s * 1.42 + 0.06, 0.45, -L * 0.1 + 0.12, POST, { skip: 'd' }); } }, -Math.atan2(r.y - r.foot, r.len)); }
      from = to;
    }
  }
  for (const { K, at: [x, z, y] } of areas.values()) { const mesh = K.finish(); mesh.position.set(x, y, z); group.add(mesh); kits.push(mesh); }
  group.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); group.updateMatrixWorld(true); group.updateMatrixWorld = () => {};      // none of it ever moves: not walked again each frame
  let white = -1;
  return { group, dress(look) { const s = Math.round(look.at(0, 0).snow * 10) / 10; if (s !== white) { white = s; for (const k of kits) k.userData.snow(s); } } };
}
