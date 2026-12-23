// What a bigger town has that a village street does not, as drawn: brick blocks with stone bands, cornices and rooftop tanks, a college hall
// behind columns, a church, a picture house with its marquee, triple-deckers with a porch a floor, and the street itself: brick sidewalks,
// kerbs, crossings, a square of granite setts. Hollis on The Big Ring (Finn, 2026-12-23: "downtown Hollis ... needs to be brought up to the
// standard of Wrenchburg"). Looks only. towns.js says where all of it is; townMesh.js calls KINDS and `brick` for a building's front.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { buildProps } from './countryMesh.js';

const STONE = 0xd9d2c0, FRAME = 0xf0ebdf, IRON = 0x2e3a3a, WOOD = 0x6b4a32, GLASS = 0x5f7f90, WHITE = 0xf2efe6;
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const FLOOR = 3.1, FIRST = 5.5;                             // metres from one floor's windows to the next, and up to the first row over a shop
export const rows = b => { const out = []; for (let up = FIRST; up < b.h - 0.8; up += FLOOR) out.push(up); return out; };

// Each is given townMesh.js's own helpers for this front: at(to, u, v, up, w, h, d, colour), pane(u, up, w, h), door(u, colour), sign(...).
// A block of brick or painted shops: over the shop, rows of windows with stone sills and lintels, and a cornice along the top.
export function brick({ b, f, n, W, at, pane, things, sign }) {
  const trim = f.trim ?? STONE;
  for (const u of [-1, 1]) at(things, u * (W / 2 - 0.22), 0.08, 2, 0.44, 4, 0.2, trim);            // a pier each side of the shop
  at(things, 0, 0.12, 4.12, W, 0.3, 0.32, trim);
  const N = Math.max(2, Math.round(W / 2.6));
  for (const up of rows(b)) for (let k = 0; k < N; k++) {
    const u = (k + 0.5 - N / 2) * W / N;
    pane(u, up, 1.05, 1.6);
    at(things, u, 0.09, up - 0.98, 1.5, 0.16, 0.24, trim); at(things, u, 0.07, up + 1.02, 1.5, 0.24, 0.16, trim);
  }
  at(things, 0, 0.2, b.h - 0.12, W + 0.3, 0.32, 0.5, trim); at(things, 0, 0.1, b.h - 0.42, W + 0.1, 0.2, 0.26, trim);
  for (let k = 0, m = Math.round(W / 0.8); k < m; k++) at(things, (k + 0.5 - m / 2) * W / m, 0.2, b.h - 0.38, 0.18, 0.3, 0.34, trim);   // the brackets under it
  if (f.blade) {                                                                                  // a board hung out over the pavement
    const u = (n % 2 ? 1 : -1) * (W / 2 - 0.5), w = 1.5;
    at(things, u, 0.95, 4.86, 0.06, 0.06, 1.7, IRON); at(things, u, 1.05, 4.5, 0.1, 0.56, w, f.color ?? 0x2f5d62);
    for (const e of [-1, 1]) sign(f.blade, u + e * 0.07, 1.05, 4.5, w - 0.1, 0.4, { side: e, bg: f.color ?? 0x2f5d62 });
  }
}
// What stands on a flat roof: a water tank on legs, a stair head, chimneys.
function roofs(b, y, top, box, to) {
  if (top === 'tank') {
    const x = b.x - b.w * 0.16, z = b.z + b.d * 0.08, h = y + b.h;
    for (const i of [-1, 1]) for (const k of [-1, 1]) box(to, 0.12, 2.1, 0.12, IRON, x + i * 0.85, h + 1.05, z + k * 0.85);
    box(to, 2.2, 0.14, 2.2, IRON, x, h + 2.1, z);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 2.2, 12), flat(0x8a6238)), c = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.8, 12), flat(0x4a4f52));
    t.position.set(x, h + 3.27, z); c.position.set(x, h + 4.75, z); to.add(t, c);
    for (const up of [2.6, 3.9]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(1.21, 1.21, 0.07, 12), flat(IRON)); r.position.set(x, h + up, z); to.add(r); }
  } else if (top === 'stairs') { box(to, 2.4, 2.1, 2.8, b.color, b.x + b.w * 0.2, y + b.h + 1.05, b.z); box(to, 2.7, 0.14, 3.1, 0x4a4f52, b.x + b.w * 0.2, y + b.h + 2.15, b.z); }
  else if (top === 'chimneys') for (const e of [-1, 1]) { box(to, 0.8, 2, 0.8, 0x8a4a3a, b.x + e * (b.w / 2 - 0.7), y + b.h + 1, b.z); box(to, 1, 0.16, 1, STONE, b.x + e * (b.w / 2 - 0.7), y + b.h + 2, b.z); }
}
export const onRoof = roofs;

export const KINDS = {
  // A college hall: steps, six columns under a pediment, two rows of tall windows.
  hall({ b, W, at, pane, door, things, lit, tri, sign, f }) {
    const P = 13, up = b.h - 2;
    for (let k = 0; k < 3; k++) at(things, 0, 1.6 - k * 0.0 + (2 - k) * 0.35, 0.1 + k * 0.17, P + 1.6 - k * 0.5, 0.2 + k * 0.02, 3.4 - k * 0.1, STONE);
    for (let k = 0; k < 6; k++) { const u = (k - 2.5) * 2.3; at(things, u, 2.3, up / 2 + 0.4, 0.62, up - 0.4, 0.62, WHITE); at(things, u, 2.3, 0.62, 0.9, 0.3, 0.9, WHITE); at(things, u, 2.3, up + 0.12, 0.9, 0.3, 0.9, WHITE); }
    at(things, 0, 1.4, up + 0.7, P, 0.9, 2.9, WHITE);
    tri(0, 1.4, up + 1.15, P + 0.8, 2.6, 3, WHITE);
    sign(f.sign, 0, 2.88, up + 0.7, 9, 0.62, { bg: 0xf2efe6, fg: '#4a4438' });
    door(0, 0x5a2f28); door(-1.2, 0x5a2f28); door(1.2, 0x5a2f28);
    for (const y of [2.6, 6.4]) for (let k = 0; k < 10; k++) { const u = (k - 4.5) * W / 10; if (Math.abs(u) < 2.6 && y < 3) continue; pane(u, y, 1.2, 2.3); at(things, u, 0.09, y - 1.34, 1.7, 0.18, 0.24, STONE); at(things, u, 0.07, y + 1.4, 1.7, 0.26, 0.16, STONE); }
    at(things, 0, 0.1, 4.5, W, 0.3, 0.22, STONE); at(things, 0, 0.16, b.h - 0.2, W + 0.3, 0.4, 0.4, WHITE);
  },
  // A white church: a double door under a round window, and tall arched windows down its sides.
  church({ b, y, W, at, things, lit, box, alongX }) {
    for (const u of [-0.62, 0.62]) at(things, u, 0.08, 1.4, 1.14, 2.8, 0.14, 0x8c3b2e);
    at(things, 0, 0.05, 1.55, 2.8, 3.2, 0.12, FRAME); at(things, 0, 0.8, 0.12, 3.4, 0.24, 1.6, STONE);
    const disc = (to, r, v, color) => { const m = at(to, 0, v, 5.6, 1, 1, 1, color); m.geometry.dispose(); m.geometry = new THREE.CylinderGeometry(r, r, 0.12, 16); m.rotation.x = alongX ? Math.PI / 2 : 0; if (!alongX) m.rotation.z = Math.PI / 2; };
    disc(things, 1.15, 0.04, FRAME); disc(lit, 0.95, 0.1, GLASS); at(things, 0, 0.17, 5.6, 0.08, 1.9, 0.06, FRAME); at(things, 0, 0.17, 5.6, 1.9, 0.08, 0.06, FRAME);
    const long = alongX ? b.d : b.w;
    for (const e of [-1, 1]) for (let k = 0; k < 4; k++) {
      const t = (k - 1.5) * long / 4.4, half = (alongX ? b.w : b.d) / 2;
      const on = (to, v, up, w, h, color) => alongX ? box(to, 0.1, h, w, color, b.x + e * (half + v), y + up, b.z + t) : box(to, w, h, 0.1, color, b.x + t, y + up, b.z + e * (half + v));
      on(things, 0.02, 3.6, 1.44, 3.5, FRAME); on(lit, 0.05, 3.6, 1.16, 3.2, GLASS); on(things, 0.08, 3.6, 0.07, 3.2, FRAME); on(things, 0.08, 4.4, 1.16, 0.07, FRAME);
      const arch = (to, r, v, color) => { const m = on(to, v, 5.3, 1, 1, color); m.geometry.dispose(); m.geometry = new THREE.CylinderGeometry(r, r, 0.1, 12); if (alongX) m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2; };
      arch(things, 0.72, 0.01, FRAME); arch(lit, 0.58, 0.04, GLASS);
    }
  },
  // A tower: stone bands, louvres near the top, and maybe a clock face to each wind (townMesh.js).
  tower({ b, y, things, box, f }) {
    const band = (up, out, h) => box(things, b.w + out, h, b.d + out, STONE, b.x, y + up, b.z);
    band(0.5, 0.5, 1); band(b.h * 0.38, 0.24, 0.3); band(b.h * 0.62, 0.24, 0.3); band(b.h - 0.1, 0.5, 0.4);
    const w = Math.min(1.3, b.w * 0.3), ups = f.clock ? [b.h * 0.5, b.h - 5.6] : [b.h * 0.5, b.h - 2.2];
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const up of ups) for (let k = 0; k < 6; k++) box(things, nx ? 0.14 : w, 0.16, nx ? w : 0.14, k % 2 ? 0x5a5f5e : 0x3a4040, b.x + nx * (b.w / 2 + 0.03), y + up - 0.6 + k * 0.24, b.z + nz * (b.d / 2 + 0.03));
  },
  // The picture house: a marquee out over the pavement with the bill on it, a tall sign up the front, posters by the doors.
  cinema({ b, W, at, door, things, lit, sign, f }) {
    for (const u of [-1.3, 0, 1.3]) door(u, 0x7a2030);
    for (const e of [-1, 1]) for (const k of [0, 1]) { const u = e * (3.1 + k * 1.9); at(things, u, 0.05, 1.7, 1.5, 2.1, 0.12, 0xc9a24a); at(lit, u, 0.09, 1.7, 1.24, 1.84, 0.12, [0x35607a, 0xb0553a, 0x7a8a4a, 0x6a4a7a][k * 2 + (e > 0)]); }
    at(things, 0, 1.3, 3.75, W - 3, 0.24, 2.6, 0x7a2030); at(things, 0, 1.3, 5.05, W - 3, 0.2, 2.6, 0x7a2030);
    at(lit, 0, 1.3, 4.4, W - 3.3, 1.1, 2.4, 0xf6ecd0);
    sign(f.bill[0], 0, 2.52, 4.68, W - 4, 0.56, { bg: 0xf6ecd0, fg: '#26221f' }); sign(f.bill[1], 0, 2.52, 4.12, W - 4, 0.5, { bg: 0xf6ecd0, fg: '#9a2030' });
    for (let k = 0; k < 18; k++) at(lit, (k - 8.5) * (W - 3.2) / 18, 2.62, 3.75, 0.14, 0.14, 0.1, 0xffe2a0);
    at(things, 0, 0.5, 6.35, 7.4, 1.3, 0.5, 0x7a2030); sign(f.sign, 0, 0.77, 6.35, 7, 0.9, { bg: 0x7a2030, fg: '#ffe2a0' });
    for (const e of [-1, 1]) { at(things, e * (W / 2 - 1.1), 0.14, b.h / 2 + 1, 0.7, b.h - 2, 0.3, 0xd9b45a); at(lit, e * (W / 2 - 1.1), 0.32, b.h / 2 + 1.6, 0.2, b.h - 4.4, 0.08, 0xffe2a0); }
    at(things, 0, 0.16, b.h - 0.15, W + 0.3, 0.4, 0.45, 0xd9b45a); at(things, 0, 0.12, b.h + 0.75, 6, 1.2, 0.4, b.color); at(things, 0, 0.16, b.h + 1.4, 6.4, 0.24, 0.6, 0xd9b45a);
  },
  // A newsstand: one hatch with a counter, racks of papers either side, and its name round the top.
  kiosk({ b, W, at, things, lit, sign, f }) {
    at(things, 0, 0.03, 1.75, 2.1, 1.4, 0.1, FRAME); at(lit, 0, 0.06, 1.75, 1.9, 1.2, 0.1, GLASS); at(things, 0, 0.25, 1.02, 2.3, 0.1, 0.6, WOOD);
    for (let k = 0; k < 6; k++) at(things, (k - 2.5) * 0.36, 0.34, 0.5 + (k % 2) * 0.24, 0.32, 0.4, 0.06, [0xf2efe6, 0xe8b64a, 0x9fc0cf, 0xf2efe6, 0xd9604c, 0xdfe6d2][k]);
    at(things, 0, 0.75, 2.62, W + 0.5, 0.1, 1.5, 0x2f5d3a); at(things, 0, 0.12, 2.86, W + 0.2, 0.36, 0.2, 0x2f5d3a);
    sign(f.sign, 0, 0.24, 2.86, W - 0.2, 0.34, { bg: 0x2f5d3a });
  },
  // A triple-decker: three homes one over another, a bay up one side of the front and a porch a floor up the other.
  flats({ b, n, W, at, things, lit }) {
    const e = n % 2 ? 1 : -1, pw = W * 0.5, pu = e * (W / 2 - pw / 2 - 0.1), bu = -e * W * 0.26, D = 2, tint = 0xe9e4d8, C = [0x3f6f74, 0x9a4436, 0x3d5a3c, 0xc99a3a][n % 4];
    at(things, bu, 0.42, b.h / 2 - 0.1, 3, b.h - 0.4, 0.84, b.color);
    at(things, pu, D + 0.35, 0.09, 1.5, 0.18, 0.6, STONE);
    for (let k = 0; k < 3; k++) {
      const y = 0.24 + k * 3.05;
      at(things, pu, D / 2, y, pw, k ? 0.2 : 0.4, D, k ? tint : 0x8b6d47);
      for (const s of [-1, 1]) at(things, pu + s * (pw / 2 - 0.12), D - 0.12, y + 1.5, 0.16, 2.9, 0.16, tint);
      if (k) { at(things, pu, D - 0.1, y + 1, pw, 0.08, 0.1, tint); for (let j = 0, m = Math.round(pw / 0.42); j < m; j++) at(things, pu + (j + 0.5 - m / 2) * pw / m, D - 0.1, y + 0.55, 0.07, 0.85, 0.05, tint); }
      at(things, pu + e * 0.8, 0.04, y + 1.25, 1.1, 2.2, 0.12, FRAME); at(things, pu + e * 0.8, 0.08, y + 1.2, 0.9, 2.05, 0.12, C); at(lit, pu - e * 1, 0.05, y + 1.5, 0.95, 1.3, 0.1, GLASS);
      at(things, bu, 0.86, y + 1.55, 1.6, 1.64, 0.08, FRAME); at(lit, bu, 0.89, y + 1.55, 1.4, 1.44, 0.08, GLASS); at(things, bu, 0.92, y + 1.55, 1.4, 0.07, 0.08, FRAME);
      at(things, bu, 0.44, y + 2.75, 3.16, 0.16, 1, tint);
    }
    at(things, pu, D / 2, 0.24 + 9.1, pw + 0.4, 0.2, D + 0.4, tint);
    at(things, 0, 0.25, b.h - 0.1, W + 0.5, 0.34, 0.8, tint);
  },
};

// The street: PAVED is [x0, z0, x1, z1, 'brick' | 'sett' | 'slab' | 'boards'], KERBS lines along x or z, CROSSINGS [x, z, along x?], LINES a road's middle, PITS
// round the street trees, PROPS (countryMesh.js), and one-offs: a fountain, a column of posters.
export function buildStreet({ STREET, height }) {
  const out = new THREE.Group(), still = new THREE.Group(), lit = new THREE.Group();
  const box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); still.add(m); return m; };
  const round = (r0, r1, h, n, color, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), flat(color)); m.position.set(x, y, z); still.add(m); return m; };
  // The pavings, each one mesh on the ground with its own small picture laid over and over.
  const LOOK = {
    brick: { size: 1.6, draw(g, S) {                                       // a herringbone would swim at a distance: courses, every other one half a brick on
      g.fillStyle = '#7d5a4c'; g.fillRect(0, 0, S, S);
      const w = S / 8, h = S / 16; let r = 7;
      for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { r = r * 1103515245 + 12345 & 0x7fffffff; const k = (r >> 8) % 100 / 100; g.fillStyle = `rgb(${150 + 34 * k | 0},${88 + 24 * k | 0},${70 + 18 * k | 0})`; g.fillRect((i + (j % 2) / 2) * w + 1, j * h + 1, w - 2, h - 2); if (i === -1 && j % 2) g.fillRect(7.5 * w + 1, j * h + 1, w - 2, h - 2); }
    } },
    sett: { size: 2.4, draw(g, S) {
      g.fillStyle = '#8d8878'; g.fillRect(0, 0, S, S);
      const w = S / 12; let r = 3;
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { r = r * 1103515245 + 12345 & 0x7fffffff; const k = (r >> 8) % 100 / 100; g.fillStyle = `rgb(${172 + 36 * k | 0},${166 + 34 * k | 0},${148 + 32 * k | 0})`; g.fillRect(i * w + 1.5, j * w + 1.5, w - 3, w - 3); }
    } },
    slab: { size: 3.6, draw(g, S) {                                        // big sandstone flags with red dust in the cracks
      g.fillStyle = '#a9714c'; g.fillRect(0, 0, S, S);
      const w = S / 3; let r = 11;
      for (let j = 0; j < 3; j++) for (let i = -1; i < 3; i++) { r = r * 1103515245 + 12345 & 0x7fffffff; const k = (r >> 8) % 100 / 100, x = (i + j / 3) * w; g.fillStyle = `rgb(${206 + 24 * k | 0},${160 + 26 * k | 0},${118 + 26 * k | 0})`; for (const a of i === -1 ? [x, x + S] : [x]) g.fillRect(a + 3, j * w + 3, w - 6, w - 6); }
    } },
    boards: { size: 3, draw(g, S) {                                        // a boardwalk gone silver
      g.fillStyle = '#5f594e'; g.fillRect(0, 0, S, S);
      const w = S / 12; let r = 5;
      for (let j = 0; j < 12; j++) { r = r * 1103515245 + 12345 & 0x7fffffff; const k = (r >> 8) % 100 / 100; g.fillStyle = `rgb(${158 + 34 * k | 0},${148 + 32 * k | 0},${128 + 30 * k | 0})`; g.fillRect(0, j * w + 1.5, S, w - 3); g.fillStyle = '#6e675b'; g.fillRect((r >> 4) % S, j * w + 1, 3, w - 2); }
    } },
  };
  for (const [kind, L] of Object.entries(LOOK)) {
    const pos = [], uv = [];
    for (const [x0, z0, x1, z1, k = 'brick'] of STREET.paved) if (k === kind) {
      const nx = Math.ceil((x1 - x0) / 2), nz = Math.ceil((z1 - z0) / 2), P = (i, j) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; return [x, height(x, z) + 0.035, z]; };
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const p = P(i + a, j + b); pos.push(...p); uv.push(p[0] / L.size, p[2] / L.size); }
    }
    if (!pos.length) continue;
    const c = document.createElement('canvas'), S = c.width = c.height = 256; L.draw(c.getContext('2d'), S);
    const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; out.add(m);
  }
  for (const [x0, z0, x1, z1] of STREET.kerbs) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 6)), along = x1 !== x0;
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; box(along ? L / n - 0.04 : 0.26, 0.2, along ? 0.26 : L / n - 0.04, k % 2 ? 0xbfbab0 : 0xb2ada2, x, height(x, z), z); }
  }
  for (const [x, z, along] of STREET.crossings) for (let k = -3; k <= 3; k++) { const cx = x + (along ? 0 : k * 0.92), cz = z + (along ? k * 0.92 : 0); box(along ? 2.4 : 0.5, 0.03, along ? 0.5 : 2.4, 0xe8e4da, cx, height(cx, cz) + 0.02, cz); }
  for (const [x0, z0, x1, z1] of STREET.lines) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 6), along = x1 !== x0; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; for (const e of [-0.12, 0.12]) box(along ? L / n : 0.1, 0.024, along ? 0.1 : L / n, 0xd9b03a, x + (along ? 0 : e), height(x, z) + 0.015, z + (along ? e : 0)); } }
  for (const [x, z] of STREET.pits) { const y = height(x, z); box(1.5, 0.1, 1.5, IRON, x, y + 0.02, z); box(1.26, 0.12, 1.26, 0x4a3526, x, y + 0.03, z); }
  for (const [x, z, r] of STREET.fountains) {
    const y = height(x, z);
    round(r, r + 0.12, 0.55, 20, STONE, x, y + 0.27, z); round(r + 0.12, r + 0.12, 0.12, 20, 0xc2bba9, x, y + 0.58, z); round(r - 0.28, r - 0.28, 0.06, 20, 0x5f93a8, x, y + 0.63, z);
    round(0.24, 0.4, 1.5, 10, STONE, x, y + 1.2, z); round(0.95, 0.3, 0.3, 14, STONE, x, y + 1.95, z); round(0.82, 0.82, 0.05, 14, 0x7fb4c6, x, y + 2.1, z); round(0.1, 0.2, 0.7, 8, STONE, x, y + 2.4, z);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; round(0.025, 0.05, 1.4, 5, 0xcfe6ee, x + Math.sin(a) * 1, y + 1.35, z + Math.cos(a) * 1); }
  }
  for (const [x, z] of STREET.posters) {
    const y = height(x, z);
    round(0.62, 0.7, 0.3, 12, IRON, x, y + 0.15, z); round(0.55, 0.55, 2.3, 12, 0x6a7a6a, x, y + 1.4, z); round(0.78, 0.78, 0.14, 12, IRON, x, y + 2.6, z); round(0.05, 0.7, 0.6, 12, IRON, x, y + 2.95, z);
    for (let k = 0; k < 14; k++) { const a = k * 2.4, m = box(0.5, 0.62, 0.05, [0xf2efe6, 0xe8b64a, 0xd9604c, 0x7fb4c6, 0xdfe6d2][k % 5], x + Math.sin(a) * 0.56, y + 0.75 + (k % 3) * 0.66, z + Math.cos(a) * 0.56); m.rotation.y = a; }
  }
  buildProps(STREET.props, height, still, lit);
  bakeFlat(still); bakeFlat(lit);
  still.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  out.add(still, lit);
  const glow = lit.children[0]?.material;
  glow?.emissive.set(0xffb55a);
  return { mesh: out, light(night) { if (glow) glow.emissiveIntensity = Math.min(1, Math.max(0, (night - 0.25) / 0.35)) * 0.85; } };
}
