// The harbor front on Homespoke: a chandlery with rooms over it, on a quay. Out of season it is shut, paper in the window, two boats up on the
// slip under tarps; open(1) and the door is wide, the nets and buoys are out, the boats are in the water and the Captain is at work in them.
// OWN.chandlery: origin on the ground in the middle of the building, its front toward +z, where the quay and the water are. Meters.
import * as THREE from 'three';
import { box, rod, some, dice, made, beam, letters, panes, sash, boards } from './homeMill.js';

const W = 9.6, D = 7.6, SHOP = 3.2, EAVE = 6.0, RIDGE = 8.7, QUAY = { d: 7.5, y: 0.14 };
const gable = a => EAVE + (1 - Math.abs(a) / (D / 2)) * (RIDGE - EAVE);

// A small wooden boat, its middle at the origin, its bow toward +z, sitting on y 0 at the keel. half: how wide and how deep along its length.
function hull(color, inside, trimC) {
  const N = 10, len = 4.6, pos = [], put = (...p) => p.forEach(q => pos.push(...q)), at = (t, side, up) => { const w = 0.86 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.36 + (1 - t) * 0.64)), 0.62) * (t > 0.995 ? 0.02 : 1), rise = 0.12 * (1 - t) + 0.42 * t ** 3, h = 0.6 + rise; return [side * w * (up ? 1 : 0.42), up ? h : 0.05 + 0.24 * t ** 4, (t - 0.5) * len + (up ? 0.16 * t : 0)]; };
  const g = new THREE.Group(), mesh = (c, list) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true; g.add(m); };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = i / N, b = (i + 1) / N; put(at(a, s, 0), at(b, s, 0), at(b, s, 1), at(a, s, 0), at(b, s, 1), at(a, s, 1)); }
  put(at(0, -1, 0), at(0, 1, 0), at(0, 1, 1), at(0, -1, 0), at(0, 1, 1), at(0, -1, 1)); mesh(color, pos.splice(0));
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; put(at(a, -1, 0), at(b, -1, 0), at(b, 1, 0), at(a, -1, 0), at(b, 1, 0), at(a, 1, 0)); } mesh(inside, pos.splice(0));
  const list = []; for (let i = 0; i < N; i++) for (const s of [-1, 1]) list.push(beam(at(i / N, s, 1), at((i + 1) / N, s, 1), 0.09, 0.07, trimC));
  g.add(made(list)); g.userData.at = at; return g;
}
const tarp = (b, color) => {   // the cover: over a ridge pole, sagging between its ties, drawn in under the rail
  const at = b.userData.at, N = 10, pos = [], put = (...p) => p.forEach(q => pos.push(...q)), top = t => 1.12 + 0.18 * t - 0.05 * Math.sin(t * Math.PI * 4) ** 2;
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const f = i / N, h = (i + 1) / N, e = t => { const p = at(t, s, 1); return [p[0] * 1.06, p[1] + 0.04, p[2]]; }, d = t => { const p = at(t, s, 1); return [p[0] * 1.08 + s * 0.01, p[1] - 0.17 - 0.05 * Math.sin(t * 40), p[2]]; }, r = t => [0, top(t), at(t, s, 1)[2]]; put(r(f), r(h), e(h), r(f), e(h), e(f), e(f), e(h), d(h), e(f), d(h), d(f)); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true; return m;
};

function chandlery({ color = 0x7f97a3, roof = 0x4e5457, trim = 0xf0ebdc, seed = 3 } = {}) {
  const g = new THREE.Group(), r = dice(seed * 613 + 11), out = [], tint = new THREE.Color(), vary = (c, k = 0.14) => tint.setHex(c).multiplyScalar(1 - k / 2 + k * r()).getHex(), F = D / 2;
  // Shingled walls: courses round a dark box, the shop's front in painted wood.
  out.push([box(W - 0.1, EAVE, D - 0.1), 0x4d5a60, 0, EAVE / 2, 0], [box(W + 0.1, 0.36, D + 0.1), 0x8d877c, 0, 0.18, 0]);
  const wins = [], front = [-3.3, -1.1, 1.1, 3.3].map((a, i) => ({ id: `room${i}`, a, w: 0.9, h: 1.35, y: 4.55 })), shingles = (wide, ry, x, z, top, holes, y0 = 0.36) => {
    const s = Math.sin(ry), c = Math.cos(ry), step = 0.27;
    for (let y = y0; y < top(0) - 0.05; y += step) {
      // What there is of this course: as wide as the wall is here, less the windows.
      let half = wide / 2; while (half > 0.1 && top(half) < y + step * 0.6) half -= 0.06;
      let runs = [[-half, half]];
      for (const o of holes) if (y + step > o.y - o.h / 2 && y < o.y + o.h / 2) runs = runs.flatMap(([p, q]) => [[p, Math.min(q, o.a - o.w / 2)], [Math.max(p, o.a + o.w / 2), q]].filter(([e, f]) => f - e > 0.04));
      for (const [p, q] of runs) for (let a = p; a < q - 0.01;) {
        let l = Math.min(q - a, 0.75 + 0.8 * r()); if (q - a - l < 0.25) l = q - a;
        const k = a + l / 2, f = 0.012; a += l;
        out.push([some(l - 0.015, step + 0.02, 0.05, 'fb'), vary(color, 0.2), x + k * c + f * s, y + step / 2, z - k * s + f * c, 0.1 * c, ry, 0]);
      }
    }
  };
  shingles(W, 0, 0, F, () => EAVE, front, SHOP + 0.1); shingles(W, Math.PI, 0, -F, () => EAVE, []);
  const ends = [{ a: -1.7, w: 0.9, h: 1.3, y: 4.5 }, { a: 1.7, w: 0.9, h: 1.3, y: 4.5 }, { a: 0, w: 0.8, h: 1, y: 7.1 }];
  shingles(D, Math.PI / 2, W / 2, 0, gable, ends); shingles(D, -Math.PI / 2, -W / 2, 0, gable, ends);
  for (const q of [-1, 1]) { const tri = new THREE.Shape([[-F, EAVE - 0.1], [F, EAVE - 0.1], [0, RIDGE - 0.05]].map(p => new THREE.Vector2(...p))); out.push([new THREE.ShapeGeometry(tri), 0x4d5a60, q * (W / 2 - 0.03), 0, 0, 0, q * Math.PI / 2, 0]); }
  const win = (id, x, y, z, w, h, ry, bars, rows) => { wins.push({ id, x: x + 0.045 * Math.sin(ry), y, z: z + 0.045 * Math.cos(ry), w, h, ry }); sash(out, { x: x + 0.05 * Math.sin(ry), y, z: z + 0.05 * Math.cos(ry), w, h, ry }, trim, { bars, rows }); };
  for (const o of front) win(o.id, o.a, o.y, F, o.w, o.h, 0, 1, 1);
  for (const q of [-1, 1]) ends.forEach((o, i) => win(`end${q}${i}`, q * W / 2, o.y, -q * o.a, o.w, o.h, q * Math.PI / 2, 1, 1));
  // The shop front: painted panels, two wide windows, the door set back between, a long signboard over all.
  const paint = 0x23505e; out.push([box(W + 0.04, SHOP - 0.3, 0.1), paint, 0, 0.36 + (SHOP - 0.36) / 2 - 0.05, F + 0.02]);
  for (const q of [-1, 1]) {
    win(q < 0 ? 'shopL' : 'shopR', q * 2.75, 1.75, F + 0.05, 2.9, 1.6, 0, 3, 1);
    for (let i = 0; i < 4; i++) out.push([box(0.6, 0.38, 0.05), 0x2f6474, q * 2.75 + (i - 1.5) * 0.74, 0.6, F + 0.08]);
    for (const a of [0.95, 4.65]) out.push([box(0.24, SHOP - 0.3, 0.2), trim, q * a, SHOP / 2 + 0.12, F + 0.08], [box(0.34, 0.14, 0.28), trim, q * a, SHOP - 0.12, F + 0.1]);
  }
  out.push([box(W + 0.1, 0.62, 0.16), 0xf0ebdc, 0, SHOP + 0.12, F + 0.12], [box(W + 0.4, 0.09, 0.36), paint, 0, SHOP + 0.48, F + 0.2], ...letters('SHIP CHANDLERY', 0.34, 0x23505e, 0, SHOP + 0.12, F + 0.21));
  out.push([box(1.4, 2.2, 0.04), 0x1d2a2e, 0, 1.35, F + 0.06], [box(1.7, 0.2, 0.7), 0x9b9488, 0, 0.1, F + 0.36]);
  // The roof, its boards, a dormer's worth of chimney, a gull.
  const over = 0.45, L = W + over * 2, run = F + 0.4, dy = (RIDGE - EAVE) * run / F, len = Math.hypot(run, dy), tilt = Math.atan2(dy, run), n = 9;
  for (const q of [-1, 1]) {
    for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const u = (i + 0.5) / n; out.push([some(L / 6 + 0.002, 0.07, len / n + 0.07, q > 0 ? 'tf' : 'tk'), vary(roof, 0.22), -L / 2 + (k + 0.5) * L / 6, RIDGE + 0.06 - dy * (1 - u) + 0.05, q * run * (1 - u), q * (tilt - 0.05), 0, 0]); }
    out.push([some(L, 0.03, len, 'b'), 0x7a7468, 0, RIDGE - dy / 2 + 0.02, q * run / 2, q * tilt, 0, 0], [box(L, 0.17, 0.05), trim, 0, RIDGE - dy + 0.02, q * run]);
    for (const e of [-1, 1]) out.push([box(0.08, 0.2, len + 0.04), trim, e * L / 2, RIDGE - dy / 2 + 0.03, q * run / 2, q * tilt, 0, 0]);
    out.push([rod(0.06, 0.06, L, 6), 0x8a9094, 0, RIDGE - dy + 0.03, q * (run + 0.08), 0, 0, Math.PI / 2], [rod(0.045, 0.045, EAVE - 0.5, 6), 0x8a9094, W / 2 + 0.02, (EAVE - 0.5) / 2 + 0.25, q * (F + 0.06)]);
  }
  out.push([box(0.24, 0.1, 0.24), 0x3b4043, 0, RIDGE + 0.14, 0], [box(L, 0.09, 0.26), 0x3b4043, 0, RIDGE + 0.13, 0], [box(0.75, 1.7, 0.6), 0x9a5a46, 2.9, RIDGE + 0.3, -0.7], [box(0.88, 0.12, 0.73), 0x7d4636, 2.9, RIDGE + 1.13, -0.7], [rod(0.11, 0.13, 0.32), 0xb06a4c, 2.9, RIDGE + 1.32, -0.7]);
  for (const e of [-1, 1]) for (const z of [-1, 1]) out.push([box(0.2, EAVE - 0.36, 0.2), trim, e * W / 2, EAVE / 2 + 0.18, z * F]);
  // An outside stair up to the rooms, on the -x side.
  const oak = [0x857a68, 0x776c5c, 0x92866f], sx = -W / 2 - 0.62; for (let i = 0; i < 15; i++) out.push([box(1.0, 0.05, 0.3), oak[i % 3], sx, 0.24 * (i + 1) - 0.1, F - 0.4 - i * 0.29]);
  out.push([box(1.05, 0.07, 1.3), oak[1], sx, 3.5, F - 5.3]); for (const q of [-1, 1]) out.push(beam([sx + q * 0.5, 0, F - 0.25], [sx + q * 0.5, 3.45, F - 4.6], 0.07, 0.24, oak[1]));
  for (const [z, y0, y1] of [[F - 0.3, 0, 1.05], [F - 2.3, 0, 2.7], [F - 4.7, 0, 4.5], [F - 5.9, 0, 4.5]]) out.push([box(0.1, y1 - y0, 0.1), oak[2], sx - 0.5, (y0 + y1) / 2, z]);
  out.push(beam([sx - 0.5, 1.02, F - 0.3], [sx - 0.5, 4.45, F - 4.7], 0.08, 0.06, oak[0]), beam([sx - 0.5, 4.45, F - 4.7], [sx - 0.5, 4.45, F - 5.9], 0.08, 0.06, oak[0]), [box(0.06, 2, 0.8), 0xc7563f, -W / 2 - 0.04, 4.55, F - 5.35]);
  // The quay: planks on stone, bollards, lamps, a hand winch at the slip.
  const qz = F + 0.7, end = F + QUAY.d; for (let i = 0; i < 26; i++) out.push([some(W + 5, 0.08, 0.255, 'tfk'), vary(0x9a8c74, 0.2), 0, QUAY.y - 0.04, qz + (i + 0.5) * (end - qz) / 26]);
  out.push([box(W + 5, 1.6, 0.35), 0x7b766d, 0, -0.72, end - 0.15], [box(W + 5.1, 0.2, 0.3), 0x6b5a45, 0, QUAY.y + 0.06, end - 0.12]);
  for (const x of [-6.4, -2.2, 2.2, 6.4]) out.push([rod(0.13, 0.16, 0.5, 10), 0x2c3236, x, QUAY.y + 0.25, end - 0.55], [rod(0.2, 0.15, 0.13, 10), 0x2c3236, x, QUAY.y + 0.54, end - 0.55]);
  for (const x of [-6.9, 6.9]) out.push([rod(0.05, 0.08, 3.3, 8), 0x26382f, x, QUAY.y + 1.65, F + 1.3], beam([x, 3.4, F + 1.3], [x, 3.62, F + 1.85], 0.05, 0.05, 0x26382f), [rod(0.05, 0.24, 0.2, 9), 0x26382f, x, 3.52, F + 1.85], [rod(0.09, 0.06, 0.14, 7), 0xf0dca6, x, 3.37, F + 1.85]);
  // An anchor by the door, with its ring; a life ring on the wall.
  const ax = 5.75, az = F + 0.95, iron = 0x343b40; out.push([box(0.13, 1.5, 0.13), iron, ax, 0.92, az, -0.12], [box(0.95, 0.11, 0.11), iron, ax, 1.45, az - 0.06, 0, 0, 0], [new THREE.TorusGeometry(0.14, 0.03, 5, 10), iron, ax, 1.82, az - 0.1]);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + 0.84 * i / 8); out.push([box(0.21, 0.13, 0.13), iron, ax + 0.56 * Math.cos(a), 0.82 + 0.56 * Math.sin(a) + 0.02, az + 0.05, 0, 0, a + Math.PI / 2]); } for (const q of [-1, 1]) out.push([rod(0.0, 0.14, 0.26, 4), iron, ax + q * 0.6, 0.76, az + 0.05, 0, 0, -q * 0.35]);
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; out.push([box(0.2, 0.11, 0.08), i % 3 ? 0xf2eee2 : 0xc9472f, W / 2 + 0.09, 2.15 + 0.32 * Math.cos(a), 1.2 + 0.32 * Math.sin(a), a + Math.PI / 2, 0, 0]); }
  g.add(made(out));

  // The two boats: on the slip under covers, or afloat at the quay's end.
  const boats = [[0xc9472f, 0xb79468], [0x2f6f8f, 0xa88a60]].map(([c, i], k) => { const b = hull(c, i, 0xf0ebdc), fit = []; for (const z of [-0.9, 0.35]) fit.push([box(0.98, 0.05, 0.26), 0xc4a273, 0, 0.46, z]); fit.push(beam([0.3, 0.52, -1.6], [0.12, 0.62, 1.2], 0.05, 0.05, 0xd9bd8b), [box(0.03, 0.02, 0.5), 0xd9bd8b, 0.34, 0.51, -1.85]); const inside = made(fit), cover = tarp(b, k ? 0x7b8a62 : 0x5f7f96); b.add(inside, cover); Object.assign(b.userData, { inside, cover }); g.add(b); return b; });
  const cradle = []; for (const x of [-4.2, -1.2]) for (const z of [-1.1, 1.1]) cradle.push([box(1.5, 0.12, 0.2), 0x6b5a45, x, QUAY.y + 0.06, F + 4 + z], beam([x - 0.68, QUAY.y, F + 4 + z], [x - 0.5, QUAY.y + 0.5, F + 4 + z], 0.1, 0.14, 0x6b5a45), beam([x + 0.68, QUAY.y, F + 4 + z], [x + 0.5, QUAY.y + 0.5, F + 4 + z], 0.1, 0.14, 0x6b5a45));

  const shut = [...cradle], open = [];
  // Shut: brown paper inside the glass, a bar across the door, a card.
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) shut.push([some(0.74, 1.58, 0.012, 'f'), vary(0xb59a70, 0.1), q * 2.75 + (i - 1.5) * 0.73, 1.75, F + 0.105, 0, 0, 0.008 * (i % 2)]);
  shut.push([box(1.36, 2.16, 0.06), 0xc7563f, 0, 1.35, F + 0.08], [box(0.9, 0.7, 0.03), 0x31475a, 0, 1.95, F + 0.11], [box(1.6, 0.12, 0.05), 0x857c70, 0, 1.3, F + 0.14, 0, 0, 0.05], [box(0.64, 0.38, 0.02), 0xf0ebdc, 0, 1.92, F + 0.14], ...letters('SEE YOU', 0.085, 0x23505e, 0, 1.99, F + 0.155), ...letters('IN MAY', 0.085, 0x23505e, 0, 1.85, F + 0.155));
  // Open: the door folded back, a warm shop behind the glass with its shelves, and half of it out on the quay.
  open.push([box(0.06, 2.16, 1.3), 0xc7563f, 0.74, 1.35, F + 0.68], [box(1.3, 2.1, 0.02), 0xe2b56e, 0, 1.33, F + 0.09]);
  for (const q of [-1, 1]) for (const y of [1.35, 1.95]) { open.push([box(2.7, 0.04, 0.03), 0x6b4a32, q * 2.75, y - 0.12, F + 0.105]); for (let i = 0; i < 8; i++) open.push([i % 3 ? box(0.14, 0.2, 0.03) : rod(0.09, 0.09, 0.03, 8), [0xc9472f, 0x23505e, 0xe8b45a, 0x7b8a62][(i + (y > 1.5)) % 4], q * 2.75 - 1.15 + i * 0.33, y, F + 0.11, i % 3 ? 0 : Math.PI / 2]); }
  const buoys = [0xe0672f, 0xf0c04a, 0xf2eee2, 0x2f6f8f]; for (let i = 0; i < 7; i++) { const x = 1.5 + 0.42 * i, y = 2.35 - 0.1 * Math.sin(i / 6 * Math.PI), c = buoys[i % 4]; open.push([rod(0.085, 0.1, 0.24, 8), c, x, y, F + 0.3], [rod(0.02, 0.085, 0.1, 8), 0xf2eee2, x, y + 0.17, F + 0.3], [box(0.012, 0.3, 0.012), 0x5b4a38, x, y + 0.36, F + 0.3]); }
  for (let i = 0; i < 6; i++) { const x = -1.9 - (i % 3) * 0.86, y = QUAY.y + 0.2 + (i > 2 ? 0.4 : 0), z = F + 1.6; for (const a of [-1, 1]) for (const b of [-1, 1]) open.push([box(0.04, 0.36, 0.04), 0xb7975e, x + a * 0.37, y, z + b * 0.24]); for (const h of [-0.17, 0, 0.17]) for (const b of [-1, 1]) open.push([box(0.78, 0.04, 0.03), 0xc4a673, x, y + h, z + b * 0.25], [box(0.03, 0.04, 0.5), 0xc4a673, x + b * 0.38, y + h, z]); }
  for (let i = 0; i < 4; i++) open.push([new THREE.TorusGeometry(0.34 - 0.02 * i, 0.045, 5, 14), 0xcbb27c, 3.2 + 0.02 * i, QUAY.y + 0.05 + 0.08 * i, F + 1.75, Math.PI / 2]);
  open.push([rod(0.32, 0.29, 0.85, 12), 0x7b5c41, 4.3, QUAY.y + 0.43, F + 1.2], beam([4.2, 0.9, F + 1.2], [4.05, 2.1, F + 1.3], 0.035, 0.035, 0xd9bd8b), beam([4.4, 0.9, F + 1.2], [4.62, 2.0, F + 1.1], 0.035, 0.035, 0xd9bd8b), beam([4.3, 0.9, F + 1.3], [4.36, 2.15, F + 1.45], 0.035, 0.035, 0xc9a873));
  const shutG = made(shut), openG = made(open); g.add(shutG, openG);
  const { mesh, windows } = panes(wins); g.add(mesh);
  const white = []; for (const q of [-1, 1]) white.push([box(L, 0.15, len), 0xf4f7fa, 0, RIDGE - dy / 2 + 0.2, q * run / 2, q * tilt, 0, 0]); white.push([box(W + 0.4, 0.08, 0.34), 0xf4f7fa, 0, SHOP + 0.55, F + 0.2], [box(0.88, 0.1, 0.73), 0xf4f7fa, 2.9, RIDGE + 1.22, -0.7]); const snowG = made(white); snowG.visible = false; g.add(snowG);
  let on = 0, t = 0; const water = -0.95;   // how far the water is below the ground here: the map may set userData.water
  Object.assign(g.userData, {
    windows, boats, water,
    open(k) {
      on = k; const yes = k >= 0.5; shutG.visible = !yes; openG.visible = yes;
      boats.forEach((b, i) => { b.userData.cover.visible = !yes; b.userData.inside.visible = yes; if (yes) { b.position.set(i ? 3.9 : -3.6, g.userData.water - 0.16, end + 1.15); b.rotation.set(0, i ? -Math.PI / 2 : Math.PI / 2, 0); } else { b.position.set(i ? -1.2 : -4.2, QUAY.y + 0.13, F + 4); b.rotation.set(0, 0, 0); } });
      for (const w of windows) w.set(yes ? /shop/.test(w.id) || w.id === 'room1' ? 'lit' : 'dark' : 'dark');
    },
    snow(k) { snowG.visible = k > 0.05; },
    step(dt) { t += dt; if (on >= 0.5) boats.forEach((b, i) => { b.position.y = g.userData.water - 0.16 + 0.035 * Math.sin(t * 1.1 + i * 2); b.rotation.z = 0.035 * Math.sin(t * 0.9 + i * 1.4); b.rotation.x = 0.015 * Math.sin(t * 0.7 + i); }); },
  });
  g.userData.tick = g.userData.step; g.userData.open(0);
  return g;
}
export const OWN = { chandlery: { w: W, d: D, h: RIDGE, floors: [{ x: 0, z: (D / 2 + 0.7 + D / 2 + QUAY.d) / 2, w: W + 5, d: QUAY.d - 0.7, y: QUAY.y }], draw: chandlery } };
