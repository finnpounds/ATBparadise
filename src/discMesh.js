// What a disc golf course looks like (Finn, 2026-12-28: "like are disc courses thought about?"): the tees, a sign at each with the hole drawn on it, the baskets and what they stand on, what is put
// in the way, an arrow from each basket to the next tee, and by the first tee a board with the whole course. Looks only: discholes.js says where, venues.js has the courses nobody drew.
// A course is one mesh, and its signs a second one: two draw calls, or one for a course that was not drawn by hand.
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { greatOak } from './homeMeadows.js';
import { DISCS, TEE } from './discholes.js';
import * as US from './units.js';

const TAU = Math.PI * 2, STEEL = 0xaab0b2, OAK = 0xa67c4c, DARK = 0x4a3526, CREAM = 0xf3ead6, STONE = 0x9a958a, STONES = [0x9a958a, 0x8b867c, 0xa8a297, 0x7f7b73], BAND = 0xf2c531, WARM = [1, 0.74, 0.4];
const { BOARDS, ASHLAR, GRIT } = SKIN;

export function basket(K, band = BAND, n = 10) {
  K.post(0.03, 1.45, STEEL, 0, 0, 0, 5);
  K.lathe([[0, 0.53], [0.3, 0.53], [0.33, 0.72]], n, 0xb9c0c4, 0, 0, 0, { snow: 0 }); K.lathe([[0.33, 0.72], [0.29, 0.54], [0, 0.54]], n, 0x9aa2a6, 0, 0, 0, { snow: 0 });
  K.lathe([[0.31, 1.27], [0.33, 1.27], [0.33, 1.37], [0.31, 1.37], [0, 1.43]], n, band);
  for (let i = 0; i < n; i++) { const a = (i + 0.5) * TAU / n, x = Math.sin(a), z = Math.cos(a); K.rod([0.3 * x, 1.28, 0.3 * z], [0.12 * x, 0.86, 0.12 * z], 0.009, 0xd5dade, 3, { snow: 0 }); K.rod([0.12 * x, 0.86, 0.12 * z], [0.04 * x, 0.62, 0.04 * z], 0.009, 0xd5dade, 3, { snow: 0 }); }
}
// A number on a small board.
export const digit = (K, n, w, h, bg) => K.sign(n, w, h, { bg, key: 'digit', paint: g => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 100px Georgia, serif'; g.translate(w / 2, h * 0.54); g.scale(h * 0.0095, h * 0.0095); g.fillText(n, 0, 0); } });
function bench(K) { for (const z of [-0.14, 0.03, 0.2]) K.box(-0.9, 0.42, z - 0.075, 0.9, 0.47, z + 0.075, OAK, { skip: 'd' }); for (const s of [-0.7, 0.7]) K.box(s - 0.05, -0.15, -0.2, s + 0.05, 0.42, 0.26, DARK); }
// A round bale lying on its side, its ends along the frame's z.
export function bale(K, r, x, y, turn) { K.in(x, y, 0, 0, () => { K.lathe([[0, -0.6], [r * 0.7, -0.62, 0xc9a552], [r, -0.56, 0xb8923f], [r, 0.56, 0xd0ab57], [r * 0.7, 0.62, 0xb8923f], [0, 0.6, 0xc9a552]], 11, 0xc9a552, 0, 0, 0, { turn }); }, Math.PI / 2); }
// An old rowing boat, keel up on two trestles.
export function boat(K, color) {
  const at = t => { const w = 0.66 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)), z = t * 2.05; return [[-w, 0.52, z], [-w * 0.72, 0.92, z], [0, 1.16 - 0.1 * t * t, z], [w * 0.72, 0.92, z], [w, 0.52, z]]; }, n = 8;
  for (let i = 0; i < n; i++) { const a = at(-1 + 2 * i / n), b = at(-1 + 2 * (i + 1) / n); for (let k = 0; k < 4; k++) K.face([a[k + 1], a[k], b[k], b[k + 1]], k === 0 || k === 3 ? color : CREAM); }
  K.rod([0, 1.17, -1.7], [0, 1.17, 1.7], 0.035, DARK, 4);
  for (const z of [-1.1, 1.1]) { K.box(-0.8, 0.46, z - 0.05, 0.8, 0.54, z + 0.05, OAK, { skip: '' }); for (const s of [-1, 1]) K.rod([s * 0.5, 0.5, z], [s * 0.72, -0.2, z], 0.045, OAK, 4); }
}
function stones(K, r, y0, y1, n, seed) {                                    // a drum of laid stone, its courses a little off each other
  const rows = Math.max(1, Math.round((y1 - y0) / 0.21)); for (let k = 0; k < rows; k++) { const a = y0 + (y1 - y0) * k / rows, b = y0 + (y1 - y0) * (k + 1) / rows; K.lathe([[r + 0.03 * ((k + seed) % 2), a], [r + 0.03 * ((k + seed) % 2), b], [r - 0.08, b]], n, STONES[(k + seed) % 4], 0, 0, 0, { turn: k * 0.5, tex: ASHLAR }); }
  K.lathe([[r, y1 - 0.004], [0, y1]], n, STONES[2], 0, 0, 0, { tex: GRIT });
}
function rock(K, r, turn) { K.lathe([[r * 0.95, -0.4], [r * 1.02, r * 0.3], [r * 0.78, r * 0.8], [r * 0.32, r * 1.05], [0, r * 1.02]], 7, STONE, 0, 0, 0, { turn }); }
function hoodoo(K, r, h, turn) { const red = [0xb5623f, 0xc77a50, 0xa85638, 0xd19066], R = [1.15, 0.82, 0.92, 0.62, 0.72, 0.5, 0.95, 1.02, 0.7, 0], Y = [-0.6, 0.12, 0.3, 0.46, 0.6, 0.74, 0.8, 0.9, 0.98, 1]; K.lathe(R.map((q, i) => [q * r, Y[i] < 0 ? Y[i] : Y[i] * h, red[i % 4]]), 9, red[0], 0, 0, 0, { turn, tex: GRIT }); }

// ---- The signs: one picture a course, the board top left and a sign a hole after it. ----
const SW = 256, SH = 192;
function painter(C, world) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384 + SH * Math.ceil(Math.max(0, C.holes.length - 4) / 4);
  const g = c.getContext('2d'), css = n => '#' + n.toString(16).padStart(6, '0'), band = css(C.band);
  const slot = i => i < 4 ? [512 + (i % 2) * SW, Math.floor(i / 2) * SH] : [((i - 4) % 4) * SW, 384 + Math.floor((i - 4) / 4) * SH];
  // The land from above in the box x, y, w, h: `to` turns a point of it (0 to 1 each way) into the world, `back` the other way.
  const land = (x, y, w, h, to, back, dot, trees) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let j = 0; j < h; j += 3) for (let i = 0; i < w; i += 3) { const s = world.surfaceAt(...to((i + 1.5) / w, (j + 1.5) / h)); g.fillStyle = s === 'water' || s === 'ice' ? '#7fb2cc' : s === 'road' || s === 'gravel' ? '#cfc4ac' : s === 'dirt' ? '#d8bf93' : s === 'rock' ? '#ddd5c4' : '#dfe3c2'; g.fillRect(x + i, y + j, 3, 3); }
    g.fillStyle = '#5f8a5c'; for (const t of trees) { const [u, v] = back(t[0], t[1]); if (u > -0.05 && u < 1.05 && v > -0.05 && v < 1.05) { g.beginPath(); g.arc(x + u * w, y + v * h, dot, 0, TAU); g.fill(); } }
    g.restore();
  };
  const line = (pts, x, y, w, h, back, wide) => { g.strokeStyle = band; g.lineWidth = wide; g.lineJoin = g.lineCap = 'round'; g.setLineDash([wide * 2, wide * 2.4]); g.beginPath(); pts.forEach((p, i) => { const [u, v] = back(...p); g[i ? 'lineTo' : 'moveTo'](x + u * w, y + v * h); }); g.stroke(); g.setLineDash([]); };
  const text = (s, x, y, size, o = {}) => { g.fillStyle = o.ink ?? '#33291f'; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic'; g.font = `${o.weight ?? 700} ${size}px ${o.font ?? 'Georgia, serif'}`; const m = g.measureText(s).width, k = o.room && m > o.room ? o.room / m : 1; g.save(); g.translate(x, y); g.scale(k, k); g.fillText(s, 0, 0); g.restore(); };
  const xs = C.holes.flatMap(h => [h.tee, ...(h.via ?? []), h.basket]), near = world.TREES.filter(t => xs.some(p => Math.abs(p[0] - t[0]) < 45 && Math.abs(p[1] - t[1]) < 45));
  // The board: north up.
  { const [x0, x1, z0, z1] = [Math.min(...xs.map(p => p[0])), Math.max(...xs.map(p => p[0])), Math.min(...xs.map(p => p[1])), Math.max(...xs.map(p => p[1]))], W = 488, H = 300, k = Math.max((x1 - x0 + 36) / W, (z1 - z0 + 36) / H), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const to = (u, v) => [cx + (u - 0.5) * W * k, cz + (v - 0.5) * H * k], back = (x, z) => [(x - cx) / k / W + 0.5, (z - cz) / k / H + 0.5];
    g.fillStyle = css(CREAM); g.fillRect(0, 0, 512, 384); text(C.title, 256, 48, 40, { align: 'center', room: 480 }); land(12, 66, W, H, to, back, Math.max(1.6, 1.3 / k), near);
    for (const h of C.holes) line([h.tee, ...(h.via ?? []), h.basket], 12, 66, W, H, back, 4);
    C.holes.forEach((h, i) => { const [bu, bv] = back(...h.basket), [u, v] = back(...h.tee); g.fillStyle = '#33291f'; g.beginPath(); g.arc(12 + bu * W, 66 + bv * H, 5, 0, TAU); g.fill(); g.fillStyle = band; g.beginPath(); g.arc(12 + u * W, 66 + v * H, 13, 0, TAU); g.fill(); text(String(i + 1), 12 + u * W, 66 + v * H + 7, 19, { align: 'center', ink: '#fff' }); });
    g.strokeStyle = band; g.lineWidth = 8; g.strokeRect(4, 4, 504, 376); }
  // A hole's sign: the way it is thrown is up.
  C.holes.forEach((h, i) => {
    const [x, y] = slot(i), pts = [h.tee, ...(h.via ?? []), h.basket], a = Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), s = Math.sin(a), co = Math.cos(a), W = 108, H = 168, D = Math.hypot(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), k = (D + 22) / H, mx = (h.tee[0] + h.basket[0]) / 2, mz = (h.tee[1] + h.basket[1]) / 2;
    const to = (u, v) => { const r = (u - 0.5) * W * k, f = (0.5 - v) * H * k; return [mx + s * f - co * r, mz + co * f + s * r]; }, back = (px, pz) => { const dx = px - mx, dz = pz - mz; return [(-dx * co + dz * s) / k / W + 0.5, 0.5 - (dx * s + dz * co) / k / H]; };
    g.fillStyle = css(CREAM); g.fillRect(x, y, SW, SH); land(x + 10, y + 12, W, H, to, back, Math.max(2, 0.9 / k), near); line(pts, x + 10, y + 12, W, H, back, 3.5);
    { const [u, v] = back(...h.basket); g.fillStyle = '#33291f'; g.beginPath(); g.arc(x + 10 + u * W, y + 12 + v * H, 5, 0, TAU); g.fill(); }
    text(String(i + 1), x + 128, y + 78, 78, { ink: band }); text(h.n, x + 128, y + 112, 24, { room: 118 }); text(US.feet(h.length), x + 128, y + 142, 21, { weight: 400 }); text(`Par ${h.par}`, x + 128, y + 168, 21, { weight: 400 });
    g.strokeStyle = band; g.lineWidth = 5; g.strokeRect(x + 2.5, y + 2.5, SW - 5, SH - 5);
  });
  const map = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
  const uv = ([x, y], w, h) => [x / c.width, (x + w) / c.width, 1 - (y + h) / c.height, 1 - y / c.height];
  return { map, board: uv([0, 0], 512, 384), sign: C.holes.map((_, i) => uv(slot(i), SW, SH)) };
}

// Every course on the map, each a group: { group, x, z, parts }. bare(x, z): the ground under any floor.
export function drawDiscs(courses, world, bare) {
  return courses.map((C, nth) => {
    const [X, Z] = C.holes[0].tee, Y = bare(X, Z), K = new Kit(91 + nth), group = new THREE.Group(), drawn = DISCS.drawn === C, quads = { p: [], n: [], uv: [] }, m = new THREE.Vector3();
    group.position.set(X, Y, Z);
    const at = (x, y, z, a, fn) => K.in(x - X, y - Y, z - Z, a, fn), P = drawn ? painter(C, world) : null;
    // A picture facing the way of the frame's +z, its middle at (x, y, z).
    const quad = (x, y, z, a, w, h, [u0, u1, v0, v1]) => { const s = Math.sin(a), c = Math.cos(a), q = (u, v) => [x - X + c * u + s * 0.001, y - Y + v, z - Z - s * u + c * 0.001], A = q(-w / 2, -h / 2), B = q(w / 2, -h / 2), D = q(w / 2, h / 2), E = q(-w / 2, h / 2); for (const [v, t] of [[A, [u0, v0]], [B, [u1, v0]], [D, [u1, v1]], [A, [u0, v0]], [D, [u1, v1]], [E, [u0, v1]]]) { quads.p.push(...v); quads.n.push(s, 0, c); quads.uv.push(...t); } };
    C.holes.forEach((h, i) => {
      const [tx, tz] = h.tee, [bx, bz] = h.basket, T = drawn ? DISCS.tees[i] : { x: tx, z: tz, a: Math.atan2(bx - tx, bz - tz), y: bare(tx, tz) + 0.08, foot: bare(tx, tz) - 0.1 }, s = Math.sin(T.a), c = Math.cos(T.a), side = (u, v) => [tx + c * u + s * v, tz - s * u + c * v];
      at(tx, T.y, tz, T.a, () => {
        const low = T.foot - T.y - 0.15;
        if (T.deck) { for (let k = 0; k < 9; k++) K.box(-TEE.hw, -0.06, -TEE.hd + (k + 0.05) * TEE.hd * 2 / 9, TEE.hw, 0, -TEE.hd + (k + 0.95) * TEE.hd * 2 / 9, [OAK, 0x9a7448, 0xb48a56][(k * 7) % 3], { skip: 'd' }); for (const u of [-1, 1]) { K.box(u * TEE.hw - 0.05, -0.18, -TEE.hd, u * TEE.hw + 0.05, -0.05, TEE.hd, DARK); for (const v of [-1, 0, 1]) K.rod([u * (TEE.hw - 0.05), -0.05, v * (TEE.hd - 0.12)], [u * (TEE.hw - 0.05), low, v * (TEE.hd - 0.12)], 0.05, DARK, 4); } }
        else K.box(-TEE.hw, low, -TEE.hd, TEE.hw, 0, TEE.hd, 0xb9b4a8, { skip: 'd', top: GRIT });
        if (drawn) K.box(-TEE.hw, 0, TEE.hd - 0.09, TEE.hw, 0.012, TEE.hd, C.band, { snow: 0 });      // the line you throw from
      });
      // The sign, on the left of the tee as you stand on it (its near side is the hand's), turned a little to you.
      const [sx, sz] = side(1.95, 0.9), sy = bare(sx, sz), sa = T.a + Math.PI + 0.25;
      if (drawn) { at(sx, sy, sz, sa, () => { for (const u of [-0.36, 0.36]) K.box(u - 0.035, -0.2, -0.07, u + 0.035, 1.5, 0, DARK); K.box(-0.46, 0.82, -0.02, 0.46, 1.5, 0.005, OAK, { skip: '' }); K.box(-0.5, 1.5, -0.12, 0.5, 1.54, 0.08, C.band, { skip: '' }); }); quad(sx + Math.sin(sa) * 0.012, sy + 1.16, sz + Math.cos(sa) * 0.012, sa, 0.86, 0.645, P.sign[i]); }
      else at(sx, sy, sz, sa, () => { K.box(-0.03, -0.2, -0.03, 0.03, 1.2, 0.02, DARK); K.in(0, 1.1, 0.03, 0, () => digit(K, C.wild ? '1' : String(i + 1), 0.42, 0.36, 0x2e7d4f)); });
      // The basket, and the terraces under a raised one.
      const S = drawn && DISCS.steps.find(q => q.x === bx && q.z === bz); let by = bare(bx, bz);
      if (S) { at(bx, S.y, bz, i, () => S.rings.forEach((q, k) => stones(K, q.r, k ? S.rings[k - 1].y - S.y : -0.5, q.y - S.y, 15 - k * 2, k))); by = S.rings.at(-1).y; }
      at(bx, by, bz, i * 0.7, () => basket(K, C.band ?? BAND));
      if (h.lamps) for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3, x = bx + Math.sin(a) * 1.35, z = bz + Math.cos(a) * 1.35; at(x, S ? S.rings[0].y : bare(x, z), z, 0, () => { K.post(0.075, 0.03, DARK, 0, 0, 0, 6); K.lamp(WARM, () => K.lathe([[0.055, 0.03], [0.065, 0.12], [0.05, 0.2], [0, 0.21]], 6, 0xf3dca8)); K.lathe([[0.075, 0.2], [0.03, 0.26], [0, 0.27]], 6, DARK); }); }
      if (!drawn) return;
      // An arrow to the next tee; by the last basket a seat, looking back at it.
      const next = C.holes[i + 1], a = Math.atan2(bx - tx, bz - tz), off = (u, v) => [bx + Math.cos(a) * u + Math.sin(a) * v, bz - Math.sin(a) * u + Math.cos(a) * v];
      if (next) { const [x, z] = off(-1.9, 1.7), y = bare(x, z), to = Math.atan2(next.tee[0] - x, next.tee[1] - z); if (Math.hypot(next.tee[0] - x, next.tee[1] - z) > 3) at(x, y, z, to - Math.PI / 2, () => { K.box(-0.04, -0.2, -0.04, 0.04, 1.05, 0.04, DARK); K.slab([[-0.3, 0.78], [0.22, 0.78], [0.4, 0.89], [0.22, 1], [-0.3, 1]], -0.06, 0.06, C.band, { snow: 0 }); for (const f of [1, -1]) K.in(-0.04, 0.89, f * 0.065, f > 0 ? 0 : Math.PI, () => digit(K, String(i + 2), 0.2, 0.18, C.band)); }); }
      else { const [x, z] = off(2.7, 2.2); at(x, bare(x, z), z, Math.atan2(bx - x, bz - z), () => bench(K)); }
    });
    if (drawn) {
      // The board by the first tee, on the other side from its sign.
      const T = DISCS.tees[0], s = Math.sin(T.a), c = Math.cos(T.a), x = X - c * 2.3 - s * 0.4, z = Z + s * 2.3 - c * 0.4, y = bare(x, z), a = T.a + Math.PI - 0.35;
      at(x, y, z, a, () => { for (const u of [-0.86, 0.86]) K.box(u - 0.06, -0.3, -0.1, u + 0.06, 2.0, 0.02, DARK); K.box(-0.86, 0.72, -0.05, 0.86, 1.98, 0, OAK, { skip: '', tex: BOARDS }); K.slab([[-1.05, 1.98], [1.05, 1.98], [0, 2.32]], -0.22, 0.2, C.band); });
      quad(x + Math.sin(a) * 0.008, y + 1.36, z + Math.cos(a) * 0.008, a, 1.6, 1.2, P.board);
      for (const t of DISCS.things) at(t.x, t.y, t.z, t.a, () => {
        if (t.k === 'hay') for (let q = 0; q < t.up; q++) for (let k = 0; k < t.n - q; k++) bale(K, 0.62, (k - (t.n - q - 1) / 2) * 1.24, 0.56 + q * 1.06, (k * 0.37 + q) % 1);
        if (t.k === 'boat') boat(K, [0x3f7a86, 0xb0523a, 0x5d7f4a, 0xd0a040][Math.abs(Math.round(t.x)) % 4]);
        if (t.k === 'rock') rock(K, t.r, t.x % 1);
        if (t.k === 'hoodoo') hoodoo(K, t.r, t.h, Math.abs(t.x) % 1);
        if (t.k === 'wall') for (let k = 0, n = Math.round(t.len / 0.62); k < n; k++) { const u = (k + 0.5) * t.len / n - t.len / 2, x = t.x + Math.cos(t.a) * u, z = t.z - Math.sin(t.a) * u, y = bare(x, z) - t.y; K.box(u - t.len / n / 2, y - 0.3, -0.24, u + t.len / n / 2, y + 0.74, 0.24, STONES[k % 4], { tex: ASHLAR, skip: 'd' }); K.in(u, y + 0.74, 0, 0, () => K.box(-t.len / n / 2 + 0.02, 0, -0.27, t.len / n / 2 - 0.02, 0.14 + 0.05 * (k % 3), 0.27, STONES[(k * 3 + 1) % 4], { skip: 'd' })); }
      });
      for (const t of DISCS.things) if (t.k === 'oak') { const g = greatOak({ seed: 12, size: 0.95, swing: false, bench: true }); g.position.set(t.x - X, t.y - Y, t.z - Z); group.add(g); group.userData.oak = g; }
      const geo = new THREE.BufferGeometry(); for (const [k, v, size] of [['position', quads.p, 3], ['normal', quads.n, 3], ['uv', quads.uv, 2]]) geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), size));
      const signs = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: P.map })); signs.receiveShadow = true; group.add(signs); group.userData.signs = signs;
    }
    const mesh = K.finish(); group.add(mesh);
    const far = Math.max(...C.holes.flatMap(h => [h.tee, h.basket]).map(([x, z]) => Math.hypot(x - X, z - Z)));
    return { group, mesh, x: X, z: Z, far };
  });
}
