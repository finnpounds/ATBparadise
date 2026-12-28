// What Half Step Square looks like (halfstep.js says where it all is). Nearly all of it is one mesh; the brick, the signs, the window glass and the light on the ground are one each, and the clock hands.
import * as THREE from 'three';
import { roomGlass } from './hygge.js';
import { bakeFlat } from './partMesh.js';
import { put, box, tube, rod, group, merge, shade, hash, sheet } from './slacklineMesh.js';
import { HALF, BRICK, SHOPS, KIOSK, TOWER, TABLES, BENCHES, LAMPS, HOOPS, BUSKERS, FOLK, caseOf, MATES } from './halfstep.js';

const PI = Math.PI, CREAM = 0xf1e6cf, IRON = 0x2f3437, WOOD = 0x9a744c, DARK = 0x4a3526, COPPER = 0x5f9c86, SLATE = 0x4c5157, BRASS = 0xc99a3a;
const BOOKS = [0xb8432f, 0x2f5d7c, 0xd2a13c, 0x3f7f5a, 0x6b4a7a, 0xe6dcc2, 0x8a3b4a, 0x2f3b45];
const EAVE = 3.3, TOP = 5.3, RIDGE = 8.1;                 // where a shop's brick stops, its boards stop, and its roof comes together
// A wall seen from the front, `pts` round it [x, y], `d` thick and standing at z.
const slab = (g, pts, d, color, z = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return put(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, 0, 0, z); };

function shop(root, H, signs, glass) {
  const g = group(root, H.x, 0, H.z, H.a), { w, d, cut } = H, f = d / 2, pane = (x, y, ww, h, z = f + 0.06) => { const p = new THREE.PlaneGeometry(ww, h).translate(x, y, z); g.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(g.matrixWorld)); };
  // How high the roof is at x: together in the middle, or for one that was sawn, at the saw.
  const high = x => cut ? TOP + (RIDGE + 0.9 - TOP) * (0.5 + cut * x / w) : TOP + (RIDGE - TOP) * (1 - Math.abs(x) / (w / 2));
  box(g, w + 0.2, 0.9, d + 0.2, 0x8d8578, 0, -0.2, 0);
  slab(g, [[-w / 2, 0], [w / 2, 0], [w / 2, EAVE], [-w / 2, EAVE]], d, H.wall);
  const roof = cut ? [-w / 2, w / 2] : [-w / 2, 0, w / 2];
  slab(g, [[-w / 2, EAVE], [w / 2, EAVE], ...roof.slice().reverse().map(x => [x, high(x)])], d - 0.1, H.board);
  for (let x = -w / 2 + 0.35; x < w / 2 - 0.1; x += 0.42) box(g, 0.05, high(x) - EAVE - 0.15, 0.05, shade(H.board, 0.8), x, (EAVE + high(x)) / 2, f - 0.03);      // boards, upright
  for (let i = 0; i + 1 < roof.length; i++) { const [a, b] = [roof[i], roof[i + 1]], ya = high(a), yb = high(b), l = Math.hypot(b - a, yb - ya); box(g, l + (cut ? 0.25 : 0.4), 0.2, d + 0.9, SLATE, (a + b) / 2, (ya + yb) / 2 + 0.1, 0, 0, 0, Math.atan2(yb - ya, b - a)); box(g, l + 0.2, 0.26, 0.1, CREAM, (a + b) / 2, (ya + yb) / 2 - 0.04, f + 0.42, 0, 0, Math.atan2(yb - ya, b - a)); }
  // Upstairs, the window of a covered bridge: a lattice with the light behind it.
  const mid = cut ? cut * w * 0.16 : 0, lw = cut ? 3.6 : 3.8; pane(mid, 4.75, lw, 1.5, f + 0.01); for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) { const x = mid - lw / 2 + i * lw / 4 + s * 0.38, a = Math.max(mid - lw / 2, Math.min(mid + lw / 2, x - 0.38 * s)), b = Math.max(mid - lw / 2, Math.min(mid + lw / 2, x + 0.38 * s)); rod(g, [a, 4.02, f + 0.05], [b, 5.48, f + 0.05], 0.045, CREAM, 4); }
  for (const y of [3.98, 5.52]) box(g, lw + 0.2, 0.12, 0.14, CREAM, mid, y, f + 0.04); for (const s of [-1, 1]) box(g, 0.12, 1.6, 0.14, CREAM, mid + s * (lw / 2 + 0.05), 4.75, f + 0.04);
  // The shop front: a door, and a window each side with something in it.
  const door = cut ? cut * w * 0.27 : 0; box(g, 1.3, 2.5, 0.1, H.board, door, 1.25, f + 0.03); pane(door, 1.65, 0.8, 1.2, f + 0.1); tube(g, 0.04, 0.04, 0.12, BRASS, door + 0.45, 1.1, f + 0.12);
  const wins = cut ? [[-cut * w * 0.14, w * 0.56]] : [[-w * 0.29, w * 0.33], [w * 0.29, w * 0.33]];
  for (const [x, ww] of wins) { pane(x, 1.65, ww, 1.7); box(g, ww + 0.24, 0.14, 0.3, CREAM, x, 0.74, f + 0.08); box(g, ww + 0.24, 0.12, 0.14, CREAM, x, 2.54, f + 0.06); const n = Math.round(ww / 1.1); for (let i = 0; i <= n; i++) box(g, 0.08, 1.74, 0.12, CREAM, x - ww / 2 + i * ww / n, 1.65, f + 0.07);
    if (cut) for (let i = 0; i * 0.17 < ww - 0.5; i++) if (hash(i + w * cut) > 0.2) { const h = 0.3 + 0.22 * hash(i * 7.3 + cut); box(g, 0.13, h, 0.05, BOOKS[Math.floor(hash(i * 3.7 + cut) * 8)], x - ww / 2 + 0.3 + i * 0.17, 0.82 + h / 2, f + 0.09); } }
  signs.add(H.sign, H.under, CREAM, H.board, w * 0.86, 0.86, H.x + Math.sin(H.a) * (f + 0.1), 3.05 + 0.1, H.z + Math.cos(H.a) * (f + 0.1), H.a);
  if (!cut) { const n = 9, aw = w * 0.96; for (let i = 0; i < n; i++) box(g, aw / n, 0.05, 1.3, i % 2 ? CREAM : H.board, -aw / 2 + (i + 0.5) * aw / n, 2.52, f + 0.65, 0.3, 0, 0); return; }
  // Where the saw went: rooms with nothing in front of them, shelves cut through, and half a chair.
  const x = cut * w / 2, side = (h, dd, c, y, z, t = 0.05) => box(g, t, h, dd, c, x + cut * 0.03, y, z);
  side(2.6, d - 0.5, 0xe9d8b4, 1.7, 0); side(1.9, d - 0.5, 0xcfe0dc, 4.4, 0); side(1.5, d - 0.9, 0xe7c9bd, 6.7, 0); for (const y of [0.3, 3.2, 5.7]) side(0.2, d, WOOD, y, 0, 0.09);
  for (const [y0, rows] of [[0.4, 4], [3.3, 3]]) for (let r = 0; r < rows; r++) { const y = y0 + r * 0.62; side(0.05, d - 1.4, DARK, y + 0.02, -0.2, 0.12); for (let i = 0; i < 26; i++) if (hash(i * 1.9 + r * 5.1 + y0 + cut) > 0.16) { const h = 0.3 + 0.2 * hash(i * 4.3 + r); box(g, 0.07, h, 0.13, BOOKS[Math.floor(hash(i * 2.3 + r * 3 + y0) * 8)], x + cut * 0.04, y + 0.05 + h / 2, -d / 2 + 0.6 + i * 0.165); } }
  side(0.5, 0.55, 0x8a3b4a, 6.1, 0.8, 0.12); side(0.8, 0.14, 0x8a3b4a, 6.5, 1.1, 0.12); side(0.05, 0.05, IRON, 7.1, 0.2, 0.05);
}

function kiosk(root, signs, glass) {
  const g = group(root, KIOSK.x, 0, KIOSK.z), R = KIOSK.r, t = (r0, r1, h, c, y) => { const m = tube(g, r0, r1, h, c, 0, y, 0, 8); m.rotation.y = PI / 8; return m; };
  t(R, R, 1.1, 0x35584c, 0.55); t(R * 0.93, R * 0.93, 1.2, 0x2a3b38, 1.7); t(R, R, 0.3, CREAM, 2.45); t(0.5, R + 1.35, 1.0, COPPER, 3.1); t(R + 1.35, R + 1.3, 0.16, shade(COPPER, 0.75), 2.6); t(0.62, 0.72, 0.6, CREAM, 3.7); t(0.05, 0.8, 0.6, COPPER, 4.25); rod(g, [0, 4.5, 0], [0, 5.3, 0], 0.03, IRON); box(g, 0.7, 0.3, 0.04, BRASS, 0.18, 5.1, 0);
  // Papers hung all round it, and in piles at its foot, tied with string.
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = group(g, Math.sin(a) * R * 0.94, 0, Math.cos(a) * R * 0.94, a); if (i !== 6) for (const [x, y] of [[-0.42, 1.5], [0, 1.5], [0.42, 1.5], [-0.42, 2.0], [0, 2.0], [0.42, 2.0]]) { box(q, 0.34, 0.42, 0.03, [0xf4efe2, 0xe8dfc8, 0xf0d9d2, 0xdfe6ea][Math.floor(hash(i * 5 + x * 9 + y) * 4)], x, y, 0.02); box(q, 0.28, 0.06, 0.035, 0x2a2a2a, x, y + 0.12, 0.025); box(q, 0.13, 0.16, 0.035, 0x8f9498, x - 0.06, y - 0.06, 0.025); } else { box(q, 1.5, 0.07, 0.5, WOOD, 0, 1.12, 0.2); const p = new THREE.PlaneGeometry(1.35, 0.95).translate(0, 1.75, 0.03); q.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(q.matrixWorld)); }
    if (i % 2) for (let k = 0; k < 2; k++) { box(q, 0.42, 0.3, 0.32, 0xe8e0cc, k * 0.5 - 0.25, 0.15, 0.35); box(q, 0.44, 0.31, 0.03, WOOD, k * 0.5 - 0.25, 0.15, 0.35); } }
  signs.add('OUT OF TOWN PAPERS', '', CREAM, 0x35584c, 2.5, 0.34, KIOSK.x - R - 1.2, 2.86, KIOSK.z, -PI / 2, 0, 0); signs.add('HALF STEP SQUARE', '', CREAM, 0x35584c, 2.5, 0.34, KIOSK.x, 2.86, KIOSK.z - R - 1.2, PI);
}

const FACES = [['NOW', -PI / 2, 0], ['EARLY', PI, 1 / 6], ['LATE', 0, -1 / 6], ['LUNCH', PI / 2, null]];      // what each side of the tower thinks: hours ahead, or always noon
function tower(root, signs, glass) {
  const g = group(root, TOWER.x, 0, TOWER.z), r = TOWER.half, H = TOWER.h, hands = [];
  box(g, r * 2 + 0.5, 1.4, r * 2 + 0.5, 0x8d8578, 0, 0.3, 0); box(g, r * 2, H - 4.4, r * 2, 0x9e4a38, 0, (H - 4.4) / 2, 0); for (const y of [4, 7.4, H - 4.4]) box(g, r * 2 + 0.24, 0.22, r * 2 + 0.24, CREAM, 0, y, 0);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(g, 0.36, H - 4.4, 0.36, 0x874030, x * r, (H - 4.4) / 2, z * r);
  box(g, r * 2 + 0.3, 3.3, r * 2 + 0.3, CREAM, 0, H - 2.65, 0); put(g, new THREE.ConeGeometry(r * 1.75, 3, 4).rotateY(PI / 4), COPPER, 0, H + 0.5, 0); rod(g, [0, H + 1.8, 0], [0, H + 3, 0], 0.05, BRASS); put(g, new THREE.SphereGeometry(0.16, 8, 6), BRASS, 0, H + 2.4, 0);
  for (const [name, a, off] of FACES) {
    const q = group(g, Math.sin(a) * (r + 0.16), H - 2.5, Math.cos(a) * (r + 0.16), a); put(q, new THREE.CylinderGeometry(1.3, 1.3, 0.1, 24).rotateX(PI / 2), IRON); const p = new THREE.CircleGeometry(1.16, 24).translate(0, 0, 0.06); q.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(q.matrixWorld)); p.face = true;
    for (let i = 0; i < 12; i++) { const m = box(q, i % 3 ? 0.05 : 0.09, i % 3 ? 0.14 : 0.24, 0.03, IRON, Math.sin(i * PI / 6) * 0.98, Math.cos(i * PI / 6) * 0.98, 0.075); m.rotation.z = -i * PI / 6; }
    for (const [l, w, hour] of [[0.62, 0.1, true], [0.92, 0.065, false]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.03).translate(0, l * 0.42, hour ? 0.1 : 0.13), new THREE.MeshLambertMaterial({ color: 0x23282b })); m.position.copy(q.position).add(g.position); m.rotation.set(0, a, 0, 'YXZ'); hands.push({ m, hour, off }); }
    signs.add(name, '', CREAM, 0x7d3a2c, 1.7, 0.42, TOWER.x + Math.sin(a) * (r + 0.19), H - 4.75, TOWER.z + Math.cos(a) * (r + 0.19), a);
  }
  box(g, 0.08, 2.2, 1.1, DARK, -r - 0.02, 1.4, 0);
  return hands;
}

// The table's own game: turned pieces, enough like themselves at this size.
const MAN = { p: [0.09, 0.022], r: [0.13, 0.03], n: [0.14, 0.028], b: [0.16, 0.025], q: [0.19, 0.03], k: [0.215, 0.03] };
function men(g, x, y, z, fen, turn = 0) { let r = 0; for (const row of fen.split('/')) { let c = 0; for (const p of row) if (+p) c += +p; else { const [h, w] = MAN[p.toLowerCase()], u = (c - 3.5) * 0.085, v = (r - 3.5) * 0.085, s = Math.sin(turn), k = Math.cos(turn); tube(g, w * 0.55, w, h, p === p.toUpperCase() ? CREAM : 0x33241c, x + u * k + v * s, y + h / 2, z - u * s + v * k, 6); c++; } r++; } }

export function halfStepMesh() {
  const root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), glass = []; root.add(g);
  { const { x0, x1, z0, z1 } = BRICK; box(g, x1 - x0, 1.2, z1 - z0, 0x8d8578, (x0 + x1) / 2, -0.59, (z0 + z1) / 2); }      // the stone it lies on
  for (const H of SHOPS) shop(g, H, signs, glass); kiosk(g, signs, glass); const hands = tower(g, signs, glass);
  TABLES.forEach((t, i) => { tube(g, 0.16, 0.24, 0.7, 0x9b968a, t.x, 0.35, t.z); box(g, 0.86, 0.08, 0.86, 0xb9b3a5, t.x, 0.72, t.z); for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) if ((a + b) % 2) box(g, 0.085, 0.006, 0.085, 0x5a4636, t.x + (a - 3.5) * 0.085, 0.763, t.z + (b - 3.5) * 0.085); for (const s of [-1, 1]) tube(g, 0.2, 0.15, 0.46, 0x9b968a, t.x + s * 1.05, 0.23, t.z);
    men(g, t.x, 0.765, t.z, ['r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R', '8/5k2/8/3K4/8/8/8/7R', MATES[1].board][i], PI / 2); });
  for (const [x, z, a] of BENCHES) { const q = group(g, x, 0, z, a); for (const v of [-0.16, 0, 0.16]) box(q, 1.8, 0.05, 0.13, WOOD, 0, 0.47, v); for (const y of [0.68, 0.86]) box(q, 1.8, 0.13, 0.05, WOOD, 0, y, -0.25, -0.15); for (const s of [-1, 1]) { box(q, 0.07, 0.46, 0.42, IRON, s * 0.75, 0.23, 0); box(q, 0.07, 0.5, 0.06, IRON, s * 0.75, 0.7, -0.24, -0.15); } }
  // Bikes locked to hoops, and to each other.
  HOOPS.forEach(([x, z], i) => { put(g, new THREE.TorusGeometry(0.4, 0.03, 5, 10, PI), IRON, x, 0.45, z); for (const s of [-1, 1]) rod(g, [x + s * 0.4, 0, z], [x + s * 0.4, 0.45, z], 0.03, IRON); const c = [0x2f6f8f, 0xc8553d, 0x5d8f5a, 0xe3b23c][i], q = group(g, x, 0, z + 0.16); for (const s of [-1, 1]) put(q, new THREE.TorusGeometry(0.32, 0.022, 4, 14), 0x23211e, s * 0.52, 0.34, 0); for (const [a, b] of [[[-0.52, 0.34], [-0.12, 0.34]], [[-0.52, 0.34], [-0.22, 0.8]], [[-0.12, 0.34], [-0.25, 0.92]], [[-0.12, 0.34], [0.36, 0.76]], [[-0.22, 0.8], [0.34, 0.84]], [[0.33, 0.96], [0.52, 0.34]]]) rod(q, [...a, 0], [...b, 0], 0.02, c, 5); box(q, 0.24, 0.05, 0.12, DARK, -0.27, 0.95, 0); rod(q, [0.34, 0.97, -0.24], [0.34, 0.97, 0.24], 0.016, IRON, 4); if (i % 2) box(q, 0.3, 0.2, 0.34, WOOD, 0.62, 0.86, 0); });
  // Lamps, and a line of bulbs from each to the kiosk's top.
  const bulbs = [], wires = [], pools = []; for (const [x, z] of LAMPS) { tube(g, 0.05, 0.08, 3.6, IRON, x, 1.8, z); tube(g, 0.26, 0.12, 0.12, IRON, x, 3.66, z); put(g, new THREE.ConeGeometry(0.3, 0.2, 8), COPPER, x, 4.1, z); bulbs.push(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 8).translate(x, 3.84, z)); pools.push([x, z, 4.2]);
    const a = [x, 3.95, z], b = [KIOSK.x, 4.5, KIOSK.z], at = k => a.map((q, n) => q + (b[n] - q) * k - (n === 1 ? 3.2 * k * (1 - k) * 0.7 : 0)); for (let i = 0; i < 14; i++) { wires.push(...at(i / 14), ...at((i + 1) / 14)); if (i) { const p = at(i / 14); bulbs.push(new THREE.SphereGeometry(0.075, 6, 4).translate(p[0], p[1] - 0.07, p[2])); } } }
  // The buskers' cases, open, with a bit in each; and what is stood outside the shops.
  for (const id of BUSKERS) { const [x, z] = caseOf(id), q = group(g, x, 0, z, FOLK[id][2]); box(q, 1, 0.1, 0.4, 0x2a2422, 0, 0.05, 0); box(q, 0.92, 0.02, 0.33, 0x8a2f35, 0, 0.1, 0); box(q, 1, 0.4, 0.05, 0x2a2422, 0, 0.25, -0.25, -0.3); for (let i = 0; i < 4; i++) tube(q, 0.03, 0.03, 0.012, BRASS, hash(i + x) * 0.7 - 0.35, 0.115, hash(i * 3 + z) * 0.2 - 0.1, 7); }
  for (const [x, z, s] of [[3.9, 1.35, 1], [7.1, 1.35, 5]]) { box(g, 1, 0.08, 0.5, WOOD, x, 0.7, z); for (const a of [-1, 1]) { rod(g, [x + a * 0.42, 0.7, z], [x + a * 0.42, 0.14, z], 0.03, IRON); put(g, new THREE.TorusGeometry(0.11, 0.025, 4, 10), 0x23211e, x + a * 0.42, 0.13, z - 0.2); } for (let i = 0; i < 9; i++) box(g, 0.085, 0.26 + 0.1 * hash(i + s), 0.3, BOOKS[Math.floor(hash(i * 2 + s) * 8)], x - 0.42 + i * 0.105, 0.88, z, 0, 0, i > 6 ? 0.2 : 0); }
  bakeFlat(g); g.children.forEach(m => { m.castShadow = m.receiveShadow = true; });

  // The brick: one picture of a yard of it, over and over, with a paler border.
  const c = document.createElement('canvas'); c.width = c.height = 128; { const q = c.getContext('2d'); q.fillStyle = '#8b6a58'; q.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { const k = 0.86 + 0.22 * hash(r * 9 + (i + 4) % 4); q.fillStyle = `rgb(${158 * k | 0},${88 * k | 0},${68 * k | 0})`; q.fillRect(i * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const { x0, x1, z0, z1 } = BRICK; map.repeat.set((x1 - x0) / 1.6, (z1 - z0) / 1.6);
  const brick = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2).translate((x0 + x1) / 2, 0.02, (z0 + z1) / 2), new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -1 })); brick.receiveShadow = true; root.add(brick);
  root.add(signs.mesh()); for (const h of hands) root.add(h.m);
  const faces = glass.filter(p => p.face), panes = glass.filter(p => !p.face), lit = (list, color) => { const m = new THREE.Mesh(merge(list), new THREE.MeshBasicMaterial({ color })); root.add(m); return m; }, win = roomGlass(panes), dial = lit(faces, 0xf6efdd), lamp = lit(bulbs, 0xf3ead6); root.add(win);
  root.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)), new THREE.LineBasicMaterial({ color: 0x2a2f33 })));
  // Light on the brick, under the lamps and before the windows.
  const k = document.createElement('canvas'); k.width = k.height = 64; { const q = k.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,196,110,0.8)'); a.addColorStop(0.5, 'rgba(255,176,90,0.3)'); a.addColorStop(1, 'rgba(255,160,70,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); }
  for (const H of SHOPS) pools.push([H.x + Math.sin(H.a) * (H.d / 2 + 1.2), H.z + Math.cos(H.a) * (H.d / 2 + 1.2), 3.4]); pools.push([KIOSK.x - 2.8, KIOSK.z, 2.4]);
  const pos = [], uv = []; pools.forEach(([x, z, r], i) => { for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(x + a * r, 0.035 + i * 0.0005, z + b * r); uv.push((a + 1) / 2, (b + 1) / 2); } });
  const spill = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.AdditiveBlending, opacity: 0 })); spill.renderOrder = 2; root.add(spill);
  const DAY = [0x31475a, 0xf6efdd, 0xf3ead6], LIT = [0xffc870, 0xfff0c4, 0xffd890], A = new THREE.Color(), B = new THREE.Color();
  root.position.y = HALF.y; root.updateMatrixWorld(true);
  return { root,
    look(night, day) { const e = Math.min(1, Math.max(0, (night - 0.35) / 0.3)); win.userData.light(e, A.setHex(DAY[0]).multiplyScalar(0.3 + 0.7 * day)); [dial, lamp].forEach((m, i) => m.material.color.copy(A.setHex(DAY[i + 1])).multiplyScalar(0.3 + 0.7 * day).lerp(B.setHex(LIT[i + 1]), e)); spill.material.opacity = 0.6 * e; spill.visible = e > 0.01; },
    snow(k) { brick.material.color.setScalar(1 + 0.7 * k); },
    clock(h) { for (const { m, hour, off } of hands) { const at = off === null ? 12 : h + off; m.rotation.z = -(hour ? at / 12 : at % 1) * PI * 2; } } };
}
