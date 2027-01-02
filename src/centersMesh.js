// What the town centers look like (centers.js and each one's own file say where it all is). A center is one mesh for all that stands still, and one each for paving, signs, window glass, lamps and the light on the ground.
import * as THREE from 'three';
import { roomGlass } from './hygge.js';
import { bakeFlat } from './partMesh.js';
import { put, box, tube, rod, group, merge, shade, hash, sheet } from './slacklineMesh.js';

const PI = Math.PI, IRON = 0x2f3437, WOOD = 0x9a744c, DARK = 0x4a3526, FLOWERS = [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6];
const slab = (g, pts, d, color, z = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return put(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, 0, 0, z); };
// An arch's outline, `w` wide and `h` to its top, standing at (x, y).
const arch = (w, h, x = 0, y = 0) => { const r = w / 2, p = [[x - r, y], [x + r, y]]; for (let i = 0; i <= 8; i++) { const a = i * PI / 8; p.push([x + Math.cos(a) * r, y + h - r * 0.7 + Math.sin(a) * r * 0.7]); } return p; };

// A roof that was a boat: keel up, bow and stern over the two ends of the house, a white band along the gunwale and two rubbing strips.
function boat(g, { w, d, h, rise, roof }) {
  const pos = [], N = 14, M = 8, L = w / 2 + 1.1, R = d / 2 + 0.7, at = (i, j) => { const s = i / N * 2 - 1, a = j * PI / M, f = (1 - Math.abs(s) ** 3.2 * 0.82), up = 1 - 0.2 * s * s; return [s * L, h - 0.12 + Math.sin(a) ** 0.8 * rise * up * (0.35 + 0.65 * f) + Math.abs(s) ** 4 * 0.5, Math.cos(a) * R * f]; }, bands = [[], []];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), e = at(i, j + 1); const n = v => [v[0] * 0.985, v[1] - 0.09, v[2] * 0.97]; bands[j === 0 || j === M - 1 ? 1 : 0].push(...a, ...c, ...b, ...a, ...e, ...c, ...n(a), ...n(b), ...n(c), ...n(a), ...n(c), ...n(e)); }
  bands.forEach((p, k) => { const q = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); q.computeVertexNormals(); put(g, q, k ? 0xf6efe0 : roof); });
  for (let i = 0; i < N; i++) { const a = at(i, M / 2), b = at(i + 1, M / 2); rod(g, [a[0], a[1] + 0.06, a[2]], [b[0], b[1] + 0.06, b[2]], 0.13, DARK, 4); for (const j of [2, M - 2]) rod(g, at(i, j), at(i + 1, j), 0.06, DARK, 4); }
}

// A tall house with its gable to the front. h: { x, y, z, a, w, d, h, floors, wall, trim, roof, rise, style, shop, name, under, board, ink, awn, arcade }
// A front that stands up higher than the house behind it, stepped in the middle, with a cornice; the roof slopes away to the back.
function falseFront(g, { w, d, h, rise, roof, wall, trim }, snow) {
  const f = d / 2, t = 0.09; box(g, w + 0.24, 1.05, 0.26, wall, 0, h + 0.5, f); box(g, w * 0.62, rise + 0.1, 0.27, wall, 0, h + rise / 2, f); for (const s of [-1, 1]) box(g, w * 0.21, 0.16, 0.5, trim, s * (w / 2 + 0.17 - w * 0.105), h + 1.06, f); box(g, w * 0.62 + 0.24, 0.18, 0.54, trim, 0, h + rise + 0.1, f);
  for (const s of [-1, 1]) box(g, 0.12, 0.55, d, wall, s * (w / 2 - 0.05), h + 0.2, 0, 0); box(g, w + 0.3, 0.16, d + 0.5, roof, 0, h + 0.32, -0.3, 0, t, 0); snow.push([g, new THREE.BoxGeometry(w + 0.2, 0.18, d + 0.3).rotateX(t), 0, h + 0.44, -0.3]);
}
// White walls in dark timber, a tiled roof hipped and flared, a second smaller story with a roof of its own, two paper lanterns by the door and a cloth over it. up: the upper story's height, 0 for none; cloth: the color of the cloth.
const hip = (g, W, D, H, y, color, snow) => { const r = new THREE.ConeGeometry(1, 1, 4, 1).rotateY(PI / 4).scale(W * 0.7071, H, D * 0.7071); put(g, r, color, 0, y + H / 2, 0); box(g, W + 0.1, 0.16, D + 0.1, shade(color, 0.8), 0, y - 0.02, 0); box(g, W * 0.3, 0.26, 0.34, shade(color, 0.75), 0, y + H * 0.92, 0); snow.push([g, new THREE.ConeGeometry(1, 1, 4, 1).rotateY(PI / 4).scale(W * 0.69, H, D * 0.69), 0, y + H / 2 + 0.16, 0]); };
function machiya(g, { w, d, h, roof, wall, up, cloth }, onto, glass, bulbs, snow) {
  const f = d / 2, T = 0x4a3328, low = 1.5; hip(g, w + 1.9, d + 1.9, up ? low : low + 0.8, h, roof, snow); for (const x of [-w / 2, -w / 6, w / 6, w / 2]) for (const s of [-1, 1]) box(g, 0.24, h, 0.2, T, x, h / 2, s * (f + 0.01)); for (const y of [0.35, h - 0.12]) for (const s of [-1, 1]) box(g, w, 0.18, 0.2, T, 0, y, s * (f + 0.01));
  if (up) { const W = w * 0.68, D = d * 0.66, y = h + 0.7; box(g, W, up, D, wall, 0, y + up / 2, 0); for (const x of [-W / 2, W / 2]) for (const z of [-1, 1]) box(g, 0.2, up, 0.2, T, x, y + up / 2, z * D / 2); for (const s of [-1, 1]) { box(g, W, 0.16, 0.16, T, 0, y + up - 0.1, s * D / 2); for (const x of [-W * 0.23, W * 0.23]) { box(g, 1.5, 1.15, 0.08, T, x, y + up * 0.52, s * (D / 2 + 0.02)); onto(new THREE.PlaneGeometry(1.32, 0.98).rotateY(s < 0 ? PI : 0), x, y + up * 0.52, s * (D / 2 + 0.08), glass); for (const q of [-0.33, 0, 0.33]) box(g, 0.05, 0.98, 0.04, T, x + q, y + up * 0.52, s * (D / 2 + 0.1)); } } hip(g, W + 1.7, D + 1.7, 1.7, y + up, roof, snow); }
  for (const s of [-1, 1]) { onto(new THREE.IcosahedronGeometry(0.34, 1).scale(1, 1.25, 1), s * 1.15, 2.15, f + 0.75, bulbs); for (const e of [-0.42, 0.42]) tube(g, 0.15, 0.15, 0.1, 0x23211e, s * 1.15, 2.15 + e, f + 0.75, 6); rod(g, [s * 1.15, 2.6, f + 0.75], [s * 1.15, h - 0.05, f + 0.75], 0.02, 0x23211e, 4); }
  for (let i = 0; i < 4; i++) box(g, 0.44, 0.62, 0.04, cloth ?? 0x3f5a78, -0.72 + i * 0.48, 2.42, f + 0.32); box(g, 2.1, 0.06, 0.06, T, 0, 2.76, f + 0.32);
}
// A flat mud roof behind a parapet, the ends of its beams sticking out, and a smaller room on top of it with a ladder up. over: the upper room's color; up: its height, 0 for none.
function adobe(g, { w, d, h, trim, roof, over, up, board }, onto, glass, n) {
  const f = d / 2, s = n % 2 ? 1 : -1; for (const [a, b, x, z] of [[w + 0.12, 0.32, 0, f - 0.1], [w + 0.12, 0.32, 0, -f + 0.1], [0.32, d, w / 2 - 0.1, 0], [0.32, d, -w / 2 + 0.1, 0]]) box(g, a, 0.42, b, roof, x, h + 0.18, z); box(g, w - 0.4, 0.1, d - 0.4, shade(trim, 0.8), 0, h + 0.03, 0);
  for (let i = 0, m = Math.round(w / 1.05); i <= m; i++) tube(g, 0.11, 0.11, 0.9, 0x6b4630, -w / 2 + 0.5 + i * (w - 1) / m, h - 0.32, f + 0.2, 6).rotation.x = PI / 2;
  if (!up) return; const W = w * 0.62, D = d * 0.62, x = s * w * 0.14, z = -d * 0.15, y = h + 0.08; box(g, W, up, D, over, x, y + up / 2, z); box(g, W + 0.2, 0.32, D + 0.2, roof, x, y + up + 0.08, z); for (let i = 0; i < 5; i++) tube(g, 0.09, 0.09, 0.7, 0x6b4630, x - W / 2 + 0.4 + i * (W - 0.8) / 4, y + up - 0.3, z + D / 2 + 0.15, 6).rotation.x = PI / 2;
  box(g, 0.95, 1.9, 0.08, board, x + s * W * 0.24, y + 1, z + D / 2 + 0.02); box(g, 1.05, 1.05, 0.08, trim, x - s * W * 0.2, y + 1.4, z + D / 2 + 0.02); onto(new THREE.PlaneGeometry(0.8, 0.8), x - s * W * 0.2, y + 1.4, z + D / 2 + 0.08, glass);
  const L = x - s * W * 0.62 - s * 0.35, a = [y + up * 0.42, f - 0.6], b = [0, f + 1.05]; if (Math.abs(L) < w / 2 - 0.4) { for (const q of [-0.26, 0.26]) rod(g, [L + q, b[0], b[1]], [L + q, h + 1.2, f + 0.1], 0.05, 0x6b4630, 5); for (let i = 1; i < 13; i++) { const k = i / 13; rod(g, [L - 0.26, b[0] + (h + 1.2) * k, b[1] - 0.95 * k], [L + 0.26, b[0] + (h + 1.2) * k, b[1] - 0.95 * k], 0.035, 0x6b4630, 4); } }
}
// style: 'adobe' (mud, a flat roof, a room on top), 'false' (a false front), 'boat' (clapboards, a beam to haul by), 'step' (a stepped brick gable) or 'chalet' (deep eaves and a balcony). arcade: how far the ground floor stands back behind its pillars, in metres.
export function house(root, h, signs, glass, n = 0, snow = [], bulbs = glass) {
  const g = group(root, h.x, h.y, h.z, h.a), { w, d, trim, wall, style } = h, f = d / 2, up = h.h / h.floors, dark = shade(wall, 0.86), deep = h.arcade ?? 0, f0 = f - deep, eave = style === 'chalet' ? 1.1 : 0.42, low = Math.min(up, 3.5);
  const onto = (geo, x, y, z, list) => { geo.translate(x, y, z); g.updateWorldMatrix(true, false); list.push(geo.applyMatrix4(g.matrixWorld)); }, pane = (x, y, ww, hh, z = f + 0.06) => onto(new THREE.PlaneGeometry(ww, hh), x, y, z, glass);
  const bare = style === 'roof', vault = style === 'vault', hull = style === 'hull', mud = style === 'adobe', tile = style === 'machiya', flat = style === 'false' || mud || tile, skirt = h.skirt ?? 3;  // there is a street on its roof; it is round on top
  if (deep) { box(g, w, low + 3, d - deep, wall, 0, low / 2 - 1.5, -deep / 2); box(g, w, h.h - low, d, wall, 0, low + (h.h - low) / 2, 0); } else box(g, w, h.h + skirt, d, wall, 0, (h.h - skirt) / 2, 0);
  if (hull) { boat(g, h); } else if (mud) adobe(g, h, onto, glass, n); else if (tile) machiya(g, h, onto, glass, bulbs, snow); else if (flat) falseFront(g, h, snow); else if (!bare) slab(g, vault ? Array.from({ length: 11 }, (_, i) => [Math.cos(i * PI / 10) * w / 2, Math.sin(i * PI / 10) * h.rise]) : [[-w / 2, 0], [w / 2, 0], [0, h.rise]], d, wall).position.y = h.h; box(g, w + 0.12, 0.5, d - deep + 0.12, 0x8d8578, 0, 0.05, -deep / 2);
  if (style === 'boat') for (let y = 0.7; y < h.h; y += 0.55) box(g, w + 0.03, 0.05, d + 0.03, dark, 0, y, 0);          // clapboards, by their shadows
  if (style === 'boat') for (const s of [-1, 1]) for (const e of [-1, 1]) box(g, 0.24, h.h, 0.24, trim, s * (w / 2 - 0.08), h.h / 2, e * (f - 0.08));
  if (deep) {                                                // the arcade: pillars, a beam, and round heads between them
    const m = Math.max(2, Math.round(w / 2.9)), bay = (w - 0.5) / m, z = f - 0.28, r = bay / 2 - 0.24;
    for (let i = 0; i <= m; i++) { const x = -w / 2 + 0.25 + i * bay; box(g, 0.46, low + 0.4, 0.46, trim, x, low / 2 - 0.2, z); box(g, 0.6, 0.4, 0.6, 0x8d8578, x, 0.1, z); box(g, 0.6, 0.16, 0.6, shade(trim, 0.85), x, low - 0.95, z);
      if (i < m) { const c = x + bay / 2, p = [[c - bay / 2, low], [c - bay / 2, low - 0.9]]; for (let k = 0; k <= 8; k++) { const a = PI - k * PI / 8; p.push([c + Math.cos(a) * r, low - 0.9 + Math.sin(a) * 0.7]); } p.push([c + bay / 2, low - 0.9], [c + bay / 2, low]); slab(g, p, 0.34, trim, z); } }
    box(g, w, 0.06, deep, DARK, 0, low - 0.04, f0 + deep / 2);
  }
  if (vault) for (const e of [-1, 1]) for (let i = 0; i < 10; i++) { const p = i => [Math.cos(i * PI / 10) * (w / 2 + 0.06), h.h + Math.sin(i * PI / 10) * (h.rise + 0.06), e * (f + 0.02)]; rod(g, p(i), p(i + 1), 0.09, trim, 4); }
  if (!bare && !vault && !hull && !flat) { const l = Math.hypot(w / 2, h.rise), t = Math.atan2(h.rise, w / 2), long = d + (style === 'step' ? -0.5 : eave * 2 + 0.06), out = style === 'step' ? 0.1 : eave * 0.6 + 0.3;
    for (const s of [-1, 1]) { const x = s * (w / 4 + out * 0.22), y = h.h + h.rise / 2 + 0.02 - (out - 0.55) * 0.25; box(g, l + out, 0.2, long, h.roof, x, y, 0, 0, 0, -s * t); snow.push([g, new THREE.BoxGeometry(l + out - 0.1, 0.2, long - 0.1).rotateZ(-s * t), x + s * Math.sin(t) * 0.13, y + Math.cos(t) * 0.15, 0]);
      if (style !== 'step') for (const e of [-1, 1]) box(g, l + out - 0.05, 0.3, 0.1, style === 'chalet' ? DARK : trim, x, y - 0.12, e * (f + eave), 0, 0, -s * t); } }
  if (style === 'step') for (const e of [-1, 1]) { const m = 5; for (let i = 0; i < m; i++) { const ww = w * (1 - i / m) + 0.1, y = h.h + h.rise * i / m; box(g, ww, h.rise / m + 0.55, 0.42, wall, 0, y + (h.rise / m + 0.55) / 2 - 0.1, e * (f - 0.2)); for (const s of [-1, 1]) box(g, w / m / 2 + 0.22, 0.14, 0.56, trim, s * (ww / 2 - w / m / 4), y + h.rise / m + 0.5, e * (f - 0.2)); } }
  // Windows upstairs, with shutters and here and there a flower box; and one or two down each side.
  const win = (x, y, sh, box0) => { box(g, 1.3, 1.65, 0.1, trim, x, y, f + 0.02); pane(x, y, 1.02, 1.35, f + 0.08); box(g, 0.05, 1.35, 0.05, trim, x, y, f + 0.1); box(g, 1.02, 0.05, 0.05, trim, x, y + 0.15, f + 0.1); if (sh) for (const s of [-1, 1]) box(g, 0.42, 1.55, 0.07, h.board ?? h.roof, x + s * 0.9, y, f + 0.03);
    if (box0) flowers(x, y - 0.98, f + 0.2, 1.3); }, flowers = (x, y, z, ww, i = Math.round(x)) => { box(g, ww, 0.24, 0.34, DARK, x, y, z); snow.push([g, new THREE.BoxGeometry(ww + 0.04, 0.3, 0.38), x, y + 0.22, z + 0.03]); const m = Math.round(ww / 0.26); for (let q = 0; q < m; q++) put(g, new THREE.IcosahedronGeometry(0.13, 0), q % 2 ? FLOWERS[(n + i + 8) % 4] : 0x4f7a3c, x - ww / 2 + (q + 0.5) * ww / m, y + 0.2, z + 0.04); };
  const cols = w > 7.5 ? [-w * 0.28, 0, w * 0.28] : [-w * 0.22, w * 0.22];
  for (let k = 1; k < h.floors; k++) cols.forEach((x, i) => win(x, deep ? low + (h.h - low) * (k - 0.5) / (h.floors - 1) : k * up + up * 0.5, cols.length < 3 || style === 'chalet' && i !== 1, style !== 'chalet' && hash(n * 7 + k * 3 + i) > 0.45));
  if (!bare) for (const s of [-1, 1]) for (let k = 0; k < h.floors; k++) for (const z of [-d * 0.22, d * 0.22]) { if (deep && !k && z > 0) continue; const y = deep && k ? low + (h.h - low) * (k - 0.5) / (h.floors - 1) : k * up + up * 0.52; box(g, 0.08, 1.4, 1.05, trim, s * (w / 2 + 0.02), y, z); box(g, 0.1, 1.15, 0.8, 0x2f4450, s * (w / 2 + 0.03), y, z); }
  if (style === 'chalet') { const y = low + (h.floors > 2 ? (h.h - low) / (h.floors - 1) : 0) + 0.12; box(g, w * 0.94, 0.12, 1, DARK, 0, y, f + 0.5); for (let i = 0, m = Math.round(w / 0.32); i <= m; i++) box(g, 0.14, 0.8, 0.05, WOOD, -w * 0.47 + i * w * 0.94 / m, y + 0.45, f + 0.96); box(g, w * 0.96, 0.1, 0.12, DARK, 0, y + 0.9, f + 0.96); flowers(0, y + 0.72, f + 1.12, w * 0.8, 1); for (const s of [-1, 1]) rod(g, [s * w * 0.4, y - 0.05, f + 0.9], [s * w * 0.4, y - 0.9, f], 0.07, DARK, 4); }
  if (!bare) for (let k = 0; k < h.floors; k++) for (const x of [-w * 0.25, w * 0.25]) { const y = deep && k ? low + (h.h - low) * (k - 0.5) / (h.floors - 1) : k * up + up * 0.52; if (!k && x > 0 && !h.hung) { box(g, 1.05, 2.3, 0.08, h.board ?? DARK, x, 1.15, -f - 0.02); continue; } box(g, 1.05, 1.4, 0.08, trim, x, y, -f - 0.02); box(g, 0.8, 1.15, 0.1, 0x2f4450, x, y, -f - 0.03); if (h.hung) onto(new THREE.PlaneGeometry(0.76, 1.1).rotateY(PI), x, y, -f - 0.1, glass); }      // and round the back, with its door
  // The top of the gable: a round window, and a beam to haul things up by.
  if (!bare && !hull && !flat) { put(g, new THREE.CylinderGeometry(0.56, 0.56, 0.1, 14).rotateX(PI / 2), trim, 0, h.h + h.rise * 0.3, f + 0.02); onto(new THREE.CircleGeometry(0.42, 14), 0, h.h + h.rise * 0.3, f + 0.08, glass); }
  if (style === 'boat' && !h.hung) { const y = h.h + h.rise * 0.66; box(g, 0.18, 0.2, 1.9, DARK, 0, y, f + 0.75); rod(g, [0, y, f + 1.5], [0, y - 1.5, f + 1.5], 0.022, 0xd8cba6, 4); tube(g, 0.09, 0.09, 0.24, IRON, 0, y - 1.55, f + 1.5, 6); }
  if (n % 3 !== 1 && !bare && !vault && !hull && !flat) { box(g, 0.7, 1.9, 0.7, 0x8a5a48, w * 0.26, h.h + h.rise * 0.72, -d * 0.2); box(g, 0.86, 0.16, 0.86, 0x6d463a, w * 0.26, h.h + h.rise * 0.72 + 0.98, -d * 0.2); }
  // Below: a shop's windows, or a boathouse's arched doors.
  if (h.shop) {
    box(g, 1.15, 2.4, 0.1, h.board, 0, 1.25, f0 + 0.03); pane(0, 1.6, 0.72, 1.2, f0 + 0.1); const ww = w * 0.31;
    for (const s of [-1, 1]) { const x = s * w * 0.29; box(g, ww + 0.2, 1.95, 0.1, trim, x, 1.55, f0 + 0.02); pane(x, 1.55, ww, 1.7, f0 + 0.08); for (const q of [-1, 1]) box(g, 0.06, 1.7, 0.06, trim, x + q * ww / 6, 1.55, f0 + 0.1); box(g, ww + 0.3, 0.12, 0.3, trim, x, 0.6, f0 + 0.12); }
    if (h.name) { const front = flat && !mud && !tile, y = front ? h.h + 0.62 : deep ? low + 0.42 : bare ? 2.78 : 3.02, z = f + (style === 'chalet' && deep ? 1.04 : front ? 0.3 : 0.12); signs.add(h.name, h.under, h.ink ?? 0xf6efdd, h.board, w * (deep ? 0.7 : 0.84), bare ? 0.6 : 0.86, h.x + Math.sin(h.a) * z, h.y + y, h.z + Math.cos(h.a) * z, h.a); }
    if (h.awn) { const m = 9, aw = w * 0.94; for (let i = 0; i < m; i++) box(g, aw / m, 0.05, 1.35, i % 2 ? 0xf6f1e4 : shade(h.awn, 0.94), -aw / 2 + (i + 0.5) * aw / m, 2.5, f0 + 0.7, 0.28); }
  } else {
    const aw = Math.min(4.2, w * 0.52), ah = Math.min(3.1, low * 0.88), c = [0x2f5d62, 0x8a3b2f, 0x3c5a78, 0x5a4632][n % 4]; slab(g, arch(aw + 0.4, ah + 0.2), 0.12, trim, f0 + 0.02); slab(g, arch(aw, ah), 0.14, c, f0 + 0.05);
    for (let i = 1; i < 8; i++) if (i !== 4) box(g, 0.04, ah * 0.74, 0.03, shade(c, 0.75), -aw / 2 + i * aw / 8, ah * 0.4, f0 + 0.13); box(g, 0.08, ah * 0.96, 0.04, 0x23211e, 0, ah * 0.48, f0 + 0.13);
    for (const s of [-1, 1]) for (const y of [0.55, ah * 0.6]) box(g, aw * 0.36, 0.09, 0.04, IRON, s * aw * 0.29, y, f0 + 0.14); for (const s of [-1, 1]) box(g, 0.05, 0.3, 0.06, 0xc99a3a, s * 0.16, 1.15, f0 + 0.15);
  }
}

// A white rail on posts along [x0, z0, x1, z1], following what it stands on.
export function rail(g, [x0, z0, x1, z1], height, color = 0xf2efe6) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), at = i => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; return [x, height(x, z), z]; }; for (let i = 0; i <= n; i++) { const p = at(i); box(g, 0.1, 1.05, 0.1, color, p[0], p[1] + 0.52, p[2]); if (i) { const q = at(i - 1); for (const y of [0.6, 1.02]) rod(g, [q[0], q[1] + y, q[2]], [p[0], p[1] + y, p[2]], 0.035, color, 4); } } }

// Lamplight inside a long roofed room (T.room: { x, z, y, a, len, half, high, every }): what is in there is lit warm by the lanterns down its middle, nearer ones more, with no lights of its own. "k" is how much.
const lamplit = (R, k) => m => { m.onBeforeCompile = function (s, r) { THREE.Material.prototype.onBeforeCompile.call(this, s, r); Object.assign(s.uniforms, { uRoom: { value: new THREE.Vector4(R.x, R.y, R.z, R.a) }, uSize: { value: new THREE.Vector4(R.half, R.high, R.len, R.every) }, uLit: k });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uRoom; varying vec3 vRoom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 q = position - uRoom.xyz; vRoom = vec3(q.x * cos(uRoom.w) - q.z * sin(uRoom.w), q.y, q.x * sin(uRoom.w) + q.z * cos(uRoom.w));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSize; uniform float uLit; varying vec3 vRoom;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (uLit > 0.0 && abs(vRoom.x) < uSize.x && vRoom.y > -0.05 && vRoom.y < uSize.y - abs(vRoom.x) * 0.66 && vRoom.z > -0.02 && vRoom.z < uSize.z + 0.02) { float l = vRoom.z - uSize.w * (clamp(floor(vRoom.z / uSize.w), 0.0, uSize.z / uSize.w) + 0.5); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.7, 0.4) * uLit / (1.0 + 0.055 * (l * l + vRoom.x * vRoom.x + (vRoom.y - 2.6) * (vRoom.y - 2.6))); }'); }; m.customProgramCacheKey = () => 'lamplit'; };

const PAVED = 0x9b9a96;
export function centerMesh(T, height, extra) {      // extra(g, kit): what only this one has, drawn into the same mesh (centersExtra.js)
  const root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), glass = [], pools = [], bulbs = [], drifts = []; root.add(g);
  for (const f of T.floors) if (f.deep) { const tilt = Math.atan(f.fall), m = box(g, f.hw * 2, f.deep, f.hd * 2 / Math.cos(tilt), f.color, f.x, f.y - f.deep / 2 - 0.01, f.z); m.rotation.set(tilt, Math.atan2(f.s, f.c), 0, 'YXZ'); }
  T.houses.forEach((h, i) => { house(g, h, signs, glass, i, drifts, bulbs); if (h.shop) pools.push([h.x + Math.sin(h.a) * (h.d / 2 + 1.4), h.y, h.z + Math.cos(h.a) * (h.d / 2 + 1.4), 3.6]); });
  for (const r of T.rails ?? []) rail(g, r, height, T.railColor);
  for (const [x, z] of T.lamps ?? []) { const y = height(x, z); tube(g, 0.05, 0.08, 3.5, IRON, x, y + 1.75, z); tube(g, 0.24, 0.12, 0.12, IRON, x, y + 3.55, z); put(g, new THREE.ConeGeometry(0.3, 0.22, 8), IRON, x, y + 4, z); bulbs.push(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 8).translate(x, y + 3.74, z)); pools.push([x, y, z, 4]); }
  const more = extra?.(g, { signs, glass, pools, bulbs, drifts, height, root });
  g.updateMatrixWorld(true); const caps = drifts.length ? new THREE.Mesh(merge(drifts.map(([q, geo, x, y, z]) => geo.translate(x, y, z).applyMatrix4(q.matrixWorld))), new THREE.MeshLambertMaterial({ color: 0xf2f6fa, flatShading: true })) : null; if (caps) { caps.visible = false; caps.castShadow = true; root.add(caps); }      // the snow on the roofs
  bakeFlat(g); g.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  // The paving is plain gray, in big slabs of nearly one tone, as the rest of the land has (Finn, 2026-12-29, of a picture of setts here: "looks bad on the screen. Maybe just go for gray. It's kind of like too high detail").
  let stones = null; if (T.paving) {
    const P = T.paving, { x, z, y, a = 0, hw, hd } = P.x0 === undefined ? P : { x: (P.x0 + P.x1) / 2, z: (P.z0 + P.z1) / 2, y: P.y, hw: (P.x1 - P.x0) / 2, hd: (P.z1 - P.z0) / 2 }, nx = Math.max(1, Math.round(hw / 2.2)), nz = Math.max(1, Math.round(hd / 2.2)), geo = new THREE.PlaneGeometry(hw * 2, hd * 2, nx, nz).toNonIndexed(), tone = new THREE.Color(), rgb = [];
    for (let k = 0; k < nx * nz; k++) { tone.setHex(PAVED).multiplyScalar(0.97 + 0.06 * hash(k * 7 + 3)); for (let v = 0; v < 6; v++) rgb.push(tone.r, tone.g, tone.b); }
    stones = new THREE.Mesh(geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3)).rotateX(-PI / 2).rotateY(a).translate(x, y + 0.01, z), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1 })); stones.receiveShadow = true; root.add(stones);
  }
  const boards = signs.mesh(), lit = { value: 0 }; root.add(boards); if (T.room) { const f = lamplit(T.room, lit); g.children.forEach(m => f(m.material)); f(boards.material); } const win = roomGlass(glass); root.add(win); const lamp = bulbs.length ? new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: 0xf3ead6 })) : null; if (lamp) root.add(lamp);
  const k = document.createElement('canvas'); k.width = k.height = 64; { const q = k.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,196,110,0.8)'); a.addColorStop(0.5, 'rgba(255,176,90,0.3)'); a.addColorStop(1, 'rgba(255,160,70,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); }
  const pos = [], uv = []; pools.forEach(([x, y, z, r], i) => { for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(x + a * r, y + 0.035 + i * 0.0005, z + b * r); uv.push((a + 1) / 2, (b + 1) / 2); } });
  const spill = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.AdditiveBlending, opacity: 0 })); spill.renderOrder = 2; spill.visible = false; root.add(spill);
  const A = new THREE.Color(), B = new THREE.Color(); root.updateMatrixWorld(true);
  return { root, frame: more?.frame, still: more?.still, year: more?.year,
    look(night, day) { const e = Math.min(1, Math.max(0, (night - 0.35) / 0.3)); lit.value = 0.62 * e; win.userData.light(e, A.setHex(0x31475a).multiplyScalar(0.3 + 0.7 * day)); lamp?.material.color.copy(A.setHex(0xf3ead6)).multiplyScalar(0.3 + 0.7 * day).lerp(B.setHex(0xffd890), e); spill.material.opacity = 0.6 * e; spill.visible = e > 0.01; },
    snow(k) { if (caps) { caps.visible = k > 0.2; } stones?.material.color.setScalar(1 + 0.45 * k); } };
}
