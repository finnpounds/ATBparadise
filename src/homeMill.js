// The mill on Mill Pond, on Homespoke. Shut for the season it has a stopped wheel, boards over the hatch and a sale sign that has been out a long
// time; open(1) and the wheel turns, the hatch is up, and there is bread. OWN.mill is how the map puts it in: the origin on the ground at the
// middle of the building, its front toward +z, meters. The wheel hangs on its -x side, over the race; the flume comes to it from behind.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), mats = new Map();
const lam = c => mats.get(c) ?? mats.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })).get(c);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r0, r1, h, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n);
// A box with only the faces somebody can see: r l (its +x and -x), t b (up and down), f k (front and back).
export function some(w, h, d, faces) { const g = box(w, h, d), i = g.index.array, keep = []; ['r', 'l', 't', 'b', 'f', 'k'].forEach((q, n) => { if (faces.includes(q)) keep.push(...i.slice(n * 6, n * 6 + 6)); }); g.setIndex(keep); g.clearGroups(); return g; }
export const dice = seed => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
// Every line is [geometry, color, x, y, z, turns about x, y, z]; the lot becomes one mesh.
export function made(list, shadow = true) {
  const g = new THREE.Group();
  for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of list) { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); }
  bakeFlat(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = shadow; });
  return g;
}
// A stick from a to b.
export const beam = (a, b, w, d, color, faces = 'rltbfk') => { const from = V(...a), to = V(...b), l = from.distanceTo(to), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize())), m = from.add(to).multiplyScalar(0.5); return [some(w, l, d, faces), color, m.x, m.y, m.z, e.x, e.y, e.z]; };
// Letters made of sticks, as a sign painter with a straight edge would. Each stroke is x y x y on a box 4 wide and 6 tall.
const ABC = { A: '0026 2640 1232', B: '0006 0636 3645 4543 0333 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000', E: '0006 0646 0333 0040', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', K: '0006 0246 1340', L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '0105 0516 1636 3645 4541 4130 3010 1001', P: '0006 0636 3645 4544 4433 3303', R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '0646 2620', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', Y: '0623 2346 2320', '&': '4015 1526 2635 3513 1301 0110 1020 2042' };
export function letters(text, h, color, x, y, z, { ry = 0, rz = 0, fat = 0.13, gap = 1.7 } = {}) {
  const u = h / 6, out = [], wide = text.length * (4 + gap) - gap, c = Math.cos(ry), s = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const at = (a, b) => { const p = (a - wide / 2) * u, q = (b - 3) * u, px = p * cz - q * sz, py = p * sz + q * cz; return [x + px * c, y + py, z - px * s]; };
  [...text].forEach((ch, i) => { for (const k of (ABC[ch] ?? '').split(' ')) if (k) { const [a, b, d, e] = [...k].map(Number), o = i * (4 + gap); out.push(beam(at(o + a, b), at(o + d, e), h * fat, 0.012, color, 'f')); } });
  return out;
}
// Panes that change together: one mesh a building, its colors changed in place. modes as the island's other houses have them.
const GLOW = { dark: [0x31475a, 0x3d566a], lit: [0xffd48a, 0xf6b860], candle: [0xc98a3c, 0x8a5a2a], green: [0x7be08a, 0x3f9a58], screen: [0xa8c8ff, 0x6f94d8] };
export function panes(list) {
  const pos = [], col = [], g = new THREE.BufferGeometry(), c = new THREE.Color();
  for (const { x, y, z, w, h, ry = 0 } of list) { const s = Math.sin(ry), k = Math.cos(ry), p = (a, b) => [x + a * w / 2 * k, y + b * h / 2, z - a * w / 2 * s]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(...p(a, b)); col.push(0, 0, 0); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), a = g.attributes.color;
  const windows = list.map((q, i) => ({ id: q.id ?? i, x: q.x, y: q.y, z: q.z, w: q.w, h: q.h, face: q.ry ?? 0, set(mode) { [0, 0, 1, 0, 1, 1].forEach((top, k) => { c.setHex(GLOW[mode]?.[top ? 1 : 0] ?? 0); a.setXYZ(i * 6 + k, c.r, c.g, c.b); }); a.needsUpdate = true; } }));
  for (const w of windows) w.set('dark');
  return { mesh, windows };
}
// A window's wood: the frame, the bars across the panes, a sill and a little roof of its own. Facing ry.
export function sash(out, { x, y, z, w, h, ry = 0 }, trim, { bars = 1, rows = 1 } = {}) {
  const s = Math.sin(ry), c = Math.cos(ry), put = (geo, a, b, f, color = trim) => out.push([geo, color, x + a * c + f * s, y + b, z - a * s + f * c, 0, ry, 0]);
  for (const q of [-1, 1]) put(box(0.12, h + 0.2, 0.11), q * (w / 2 + 0.05), 0, 0.03);
  put(box(w + 0.34, 0.15, 0.14), 0, h / 2 + 0.1, 0.04); put(box(w + 0.4, 0.05, 0.2), 0, h / 2 + 0.2, 0.06); put(box(w + 0.36, 0.09, 0.22), 0, -h / 2 - 0.08, 0.07);
  for (let i = 1; i <= bars; i++) put(box(0.04, h, 0.05), -w / 2 + w * i / (bars + 1), 0, 0.01);
  for (let i = 1; i <= rows; i++) put(box(w, 0.045, 0.05), 0, -h / 2 + h * i / (rows + 1), 0.01);
}
// A wall of boards in the plane facing ry, `wide` by from y0 up to top(a), a being along it: each board a touch its own shade.
export function boards(out, { x, z, ry, wide, y0, top, color, step = 0.22, r, holes = [] }) {
  const s = Math.sin(ry), c = Math.cos(ry), n = Math.round(wide / step), w = wide / n, k = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = -wide / 2 + (i + 0.5) * w, shade = k.setHex(color).multiplyScalar(0.93 + 0.12 * r()).getHex(); let runs = [[y0 - 0.02 * r(), top(a)]];
    for (const o of holes) if (Math.abs(a - o.a) < o.w / 2 + w * 0.45) runs = runs.flatMap(([p, q]) => [[p, Math.min(q, o.y - o.h / 2)], [Math.max(p, o.y + o.h / 2), q]].filter(([e, f]) => f - e > 0.03));
    for (const [p, q] of runs) out.push([some(w - 0.012, q - p, 0.05, 'rlf'), shade, x + a * c, (p + q) / 2, z - a * s, 0, ry, 0]);
  }
}

const W = 8.4, D = 10.6, BASE = 2.9, EAVE = 5.7, KNEE = 7.7, RIDGE = 9.0, IN = 1.35, WHEEL = 2.45, AX = { x: -W / 2 - 0.95, y: 2.15, z: -0.6 };
const gable = a => { const q = Math.abs(a); return q > W / 2 - IN ? EAVE + (W / 2 - q) / IN * (KNEE - EAVE) : KNEE + (W / 2 - IN - q) / (W / 2 - IN) * (RIDGE - KNEE); };

function mill({ color = 0x9c3f30, roof = 0x5e4a3c, trim = 0xe9e0c8, seed = 5 } = {}) {
  const g = new THREE.Group(), r = dice(seed * 977 + 3), out = [], stone = [0x8d877c, 0x9b9488, 0x7b766d, 0xa59d8f, 0x868a86], oak = [0x6e5138, 0x7b5c41, 0x64492f];
  const one = a => a[Math.floor(r() * a.length)];
  // The stone below, laid by hand: a core, and faces of rubble standing a little proud of it, long ones at the corners.
  out.push([box(W - 0.24, BASE, D - 0.24), 0x6c675f, 0, BASE / 2, 0]);
  const door = { a: 0.2, w: 1.9, y: 1.2, h: 2.5 }, hatch = { a: -2.45, w: 2.3, y: 1.75, h: 1.25 }, side = { a: 0, w: 1, y: 1.75, h: 1.05 };
  for (const [wide, ry, dx, dz, holes] of [[W, 0, 0, D / 2, [door, hatch, { a: 2.75, w: 1.1, y: 1.75, h: 1.1 }]], [W, Math.PI, 0, -D / 2, [side]], [D, Math.PI / 2, W / 2, 0, [{ ...side, a: -2.6 }, { ...side, a: 2.6 }]], [D, -Math.PI / 2, -W / 2, 0, [{ ...side, a: 3.6 }]]]) {
    const s = Math.sin(ry), c = Math.cos(ry);
    for (let y = 0, row = 0; y < BASE - 0.05; row++) {
      const h = Math.min(BASE - y, 0.34 + 0.16 * r());
      for (let a = -wide / 2; a < wide / 2 - 0.02;) {
        let l = Math.min(wide / 2 - a, 0.45 + 0.65 * r()); if (wide / 2 - a - l < 0.2) l = wide / 2 - a;
        const m = a + l / 2; a += l;
        if (holes.some(o => Math.abs(m - o.a) < o.w / 2 + l * 0.3 && Math.abs(y + h / 2 - o.y) < o.h / 2 + h * 0.3)) continue;
        const f = -0.1 + 0.05 * r(); out.push([some(l - 0.03, h - 0.03, 0.24, 'rltf'), one(stone), dx + m * c + f * s, y + h / 2, dz - m * s + f * c, 0, ry, 0]);
      }
      y += h;
    }
  }
  // Red boards above, a belt between, and white corners.
  const up = { a: 0, w: 1.5, y: 4.6, h: 2.0 }, front = [{ a: -2.6, w: 0.95, y: 4.4, h: 1.35 }, { a: 2.6, w: 0.95, y: 4.4, h: 1.35 }, { a: 0, w: 0.9, y: 7.35, h: 0.95 }];
  boards(out, { x: 0, z: D / 2 - 0.03, ry: 0, wide: W, y0: BASE + 0.06, top: gable, color, r, holes: [up, ...front] });
  boards(out, { x: 0, z: -D / 2 + 0.03, ry: Math.PI, wide: W, y0: BASE + 0.06, top: gable, color, r, holes: front });
  const sides = [-3.4, 0, 3.4].map(a => ({ a, w: 0.95, y: 4.3, h: 1.3 }));
  for (const q of [-1, 1]) boards(out, { x: q * (W / 2 - 0.03), z: 0, ry: q * Math.PI / 2, wide: D, y0: BASE + 0.06, top: () => EAVE, color, r, holes: sides });
  out.push([box(W - 0.3, EAVE - BASE, D - 0.3), 0x3a2a22, 0, (BASE + EAVE) / 2, 0], [box(W + 0.12, 0.16, D + 0.12), trim, 0, BASE + 0.02, 0]);
  out.push([box(W - IN * 2 - 0.3, KNEE - EAVE, D - 0.3), 0x3a2a22, 0, (EAVE + KNEE) / 2, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) out.push([box(0.22, EAVE - BASE, 0.22), trim, x * W / 2, (BASE + EAVE) / 2, z * D / 2]);
  // The roof: two pitches a side, in courses of shingle that lap, and boards along its edges.
  const over = 0.55, L = D + over * 2, tint = new THREE.Color();
  for (const q of [-1, 1]) for (const [x0, y0, x1, y1, n] of [[W / 2 + 0.32, EAVE - 0.42, W / 2 - IN, KNEE, 6], [W / 2 - IN + 0.1, KNEE - 0.02, 0, RIDGE + 0.05, 7]]) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), tilt = Math.atan2(dy, -dx);
    for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const u = (i + 0.5) / n; out.push([some(len / n + 0.07, 0.07, L / 5 + 0.002, q > 0 ? 'tr' : 'tl'), tint.setHex(roof).multiplyScalar(0.86 + 0.26 * r()).getHex(), q * (x0 + dx * u), y0 + dy * u + 0.1, -L / 2 + (k + 0.5) * L / 5, 0, 0, -q * (tilt - 0.05)]); }
    out.push([some(len + 0.04, 0.03, L, q > 0 ? 'bl' : 'br'), 0x7a6450, q * (x0 + x1) / 2, (y0 + y1) / 2 + 0.05, 0, 0, 0, -q * tilt]);   // the underside
    for (const z of [-1, 1]) out.push(beam([q * x0, y0 + 0.02, z * (L / 2 + 0.03)], [q * x1, y1 + 0.02, z * (L / 2 + 0.03)], 0.07, 0.24, trim).map((v, i) => i === 0 ? box(0.22, Math.hypot(dx, dy) + 0.06, 0.08) : v));
  }
  out.push([box(0.3, 0.1, L + 0.1), 0x4a3a2f, 0, RIDGE + 0.2, 0]);
  // A stone chimney up the back, and the ridge beam run out over the loft door with its hook.
  for (let y = 7.4, i = 0; y < 10.6; y += 0.32, i++) out.push([box(1.02 - 0.05 * (i % 2), 0.31, 0.86 - 0.05 * (i % 2)), one(stone), 1.5, y, -2.9]);
  out.push([box(1.2, 0.14, 1.04), 0x6c675f, 1.5, 10.6, -2.9], [rod(0.15, 0.17, 0.4), 0x9a5a3e, 1.5, 10.85, -2.9]);
  out.push([box(0.24, 0.28, 2.1), oak[0], 0, RIDGE - 0.42, D / 2 + 0.7], beam([0, RIDGE - 1.4, D / 2], [0, RIDGE - 0.5, D / 2 + 1.0], 0.14, 0.14, oak[1]), [rod(0.13, 0.13, 0.1, 10), 0x34373b, 0, RIDGE - 0.68, D / 2 + 1.45, 0, 0, Math.PI / 2], [rod(0.016, 0.016, 1.7, 5), 0xb79d6a, 0.12, RIDGE - 1.5, D / 2 + 1.45]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 4.6 - 0.6; out.push([box(0.035, 0.09, 0.035), 0x34373b, 0.12 + 0.1 * Math.cos(a), RIDGE - 2.45 + 0.1 * Math.sin(a), D / 2 + 1.45, 0, 0, a]); }
  // Windows, the loft doors, the front door.
  const glass = [], win = (id, x, y, z, w, h, ry, bars = 1, rows = 2) => { glass.push({ id, x: x - 0.09 * Math.sin(ry), y, z: z - 0.09 * Math.cos(ry), w, h, ry }); sash(out, { x, y, z, w, h, ry }, trim, { bars, rows }); };
  front.forEach((o, i) => { win(`front${i}`, o.a, o.y, D / 2, o.w, o.h, 0); win(`back${i}`, -o.a, o.y, -D / 2, o.w, o.h, Math.PI); });
  for (const q of [-1, 1]) sides.forEach((o, i) => win(`${q > 0 ? 'right' : 'left'}${i}`, q * W / 2, o.y, -q * o.a, o.w, o.h, q * Math.PI / 2));
  win('shop', 2.75, 1.75, D / 2, 1.05, 1.05, 0); win('store', 0, 1.75, -D / 2, 0.95, 1, Math.PI); for (const a of [-2.6, 2.6]) win(`low${a > 0 ? 1 : 0}`, W / 2, 1.75, -a, 0.95, 1, Math.PI / 2); win('gear', -W / 2, 1.75, 3.6, 0.95, 1, -Math.PI / 2);
  const planks = (x, y, z, w, h, color2, brace = true) => { const n = Math.round(w / 0.2); for (let i = 0; i < n; i++) out.push([box(w / n - 0.012, h, 0.06), tint.setHex(color2).multiplyScalar(0.92 + 0.14 * r()).getHex(), x - w / 2 + (i + 0.5) * w / n, y, z]); if (brace) { for (const b of [-0.38, 0.38]) out.push([box(w, 0.13, 0.05), trim, x, y + b * h, z + 0.05]); out.push(beam([x - w * 0.42, y - h * 0.34, z + 0.05], [x + w * 0.42, y + h * 0.34, z + 0.05], 0.12, 0.05, trim)); } };
  for (const q of [-1, 1]) planks(q * 0.375, up.y, D / 2 + 0.01, 0.73, 1.94, 0x7d3226);
  for (const [w, h, x, y] of [[1.8, 0.15, 0, up.y + 1.05], [1.8, 0.12, 0, up.y - 1.04]]) out.push([box(w, h, 0.18), trim, x, y, D / 2 + 0.04]);
  for (const q of [-1, 1]) out.push([box(0.14, 2.1, 0.14), trim, q * 0.83, up.y, D / 2 + 0.03]);
  for (const q of [-1, 1]) planks(door.a + q * 0.42, 1.27, D / 2 - 0.05, 0.82, 2.2, 0x2f5d55);
  out.push([box(2.3, 0.26, 0.34), oak[0], door.a, 2.52, D / 2], [box(2.1, 0.16, 0.9), 0x9b9488, door.a, 0.08, D / 2 + 0.3], [new THREE.IcosahedronGeometry(0.05, 0), 0xd0a94a, door.a - 0.1, 1.2, D / 2 + 0.06]);
  for (const q of [-1, 1]) out.push([box(0.2, 2.4, 0.3), oak[1], door.a + q * 0.97, 1.2, D / 2]);
  // The hatch: a dark room behind, a counter, wood round it.
  out.push([box(hatch.w, hatch.h, 0.03), 0x2a211b, hatch.a, hatch.y, D / 2 - 0.1], [box(hatch.w + 0.5, 0.2, 0.3), oak[0], hatch.a, hatch.y + hatch.h / 2 + 0.1, D / 2 + 0.02], [box(hatch.w + 0.4, 0.08, 0.62), oak[1], hatch.a, hatch.y - hatch.h / 2 - 0.02, D / 2 + 0.2]);
  for (const q of [-1, 1]) out.push([box(0.16, hatch.h + 0.1, 0.26), oak[1], hatch.a + q * (hatch.w / 2 + 0.06), hatch.y, D / 2 + 0.02], beam([hatch.a + q * 0.9, hatch.y - hatch.h / 2 - 0.55, D / 2 + 0.02], [hatch.a + q * 0.9, hatch.y - hatch.h / 2 - 0.06, D / 2 + 0.42], 0.09, 0.09, oak[2]));
  // The sign over the belt, a millstone leaning by the door, sacks, a barrel, a cart wheel.
  out.push([box(4.7, 0.62, 0.09), 0x2c3b36, 0, BASE + 0.33, D / 2 + 0.1], [box(4.5, 0.46, 0.1), trim, 0, BASE + 0.33, D / 2 + 0.115], ...letters('MILL POND MILL', 0.28, 0x2c3b36, 0, BASE + 0.33, D / 2 + 0.17));
  out.push([rod(0.62, 0.62, 0.2, 18), 0xa8a296, 1.75, 0.6, D / 2 + 0.32, Math.PI / 2 - 0.2], [rod(0.13, 0.13, 0.22, 8), 0x3b3733, 1.75, 0.6, D / 2 + 0.33, Math.PI / 2 - 0.2]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; out.push([box(0.03, 0.34, 0.03), 0x7f796e, 1.75 + 0.37 * Math.cos(a), 0.62 + 0.37 * Math.sin(a), D / 2 + 0.43 - 0.075 * Math.sin(a), -0.2, 0, a + 1.1]); }
  out.push([rod(0.3, 0.27, 0.86, 12), 0x7b5c41, 3.7, 0.43, D / 2 + 0.55], [rod(0.315, 0.315, 0.06, 12), 0x3b3f44, 3.7, 0.66, D / 2 + 0.55], [rod(0.305, 0.305, 0.06, 12), 0x3b3f44, 3.7, 0.22, D / 2 + 0.55]);
  // The wheel's pier out in the race, and the flume on its trestle, from behind.
  for (let y = 0, i = 0; y < 1.75; y += 0.35, i++) for (const q of [-1, 1]) out.push([box(0.5, 0.33, 0.62 - 0.05 * (i % 2)), one(stone), AX.x - 0.95, y + 0.17, AX.z + q * 0.32]);
  out.push([box(0.4, 0.22, 0.8), oak[0], AX.x - 0.95, 1.9, AX.z]);
  const fy = AX.y + WHEEL + 0.2, f0 = AX.z + 0.25, f1 = -D / 2 - 5.4;
  out.push([box(1.0, 0.07, f0 - f1), oak[1], AX.x, fy, (f0 + f1) / 2, 0.012]); for (const q of [-1, 1]) for (let k = 0; k < 4; k++) out.push([box(0.06, 0.36, (f0 - f1) / 4 - 0.02), oak[k % 3], AX.x + q * 0.5, fy + 0.19, f1 + (k + 0.5) * (f0 - f1) / 4, 0.012]);
  for (let z = f1 + 0.3; z < f0 - 1.6; z += 2.15) { for (const q of [-1, 1]) out.push(beam([AX.x + q * 0.85, -0.6, z], [AX.x + q * 0.5, fy - 0.05, z], 0.15, 0.15, oak[0])); out.push([box(1.4, 0.16, 0.16), oak[2], AX.x, fy - 0.1, z], beam([AX.x - 0.75, 0.8, z], [AX.x + 0.6, 3.4, z], 0.08, 0.08, oak[1])); }
  g.add(made(out));

  // The wheel itself: two rims, eight arms, buckets between. Turns about x.
  const w = [], R = WHEEL, N = 24; w.push([rod(0.16, 0.16, 2.3, 10), 0x4b3a2a, 0, 0, 0, 0, 0, Math.PI / 2]);
  for (const x of [-0.42, 0.42]) {
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2; w.push([box(0.09, 0.34, 2 * R * Math.tan(Math.PI / N) + 0.01), oak[i % 3], x, (R - 0.17) * Math.cos(a), (R - 0.17) * Math.sin(a), a]); }
    for (let i = 0; i < 4; i++) w.push([box(0.12, R * 2 - 0.3, 0.15), oak[(i + 1) % 3], x * 0.9, 0, 0, i / 4 * Math.PI]);
  }
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; w.push([box(0.8, 0.36, 0.05), i % 5 === 0 ? 0x5c6b45 : oak[(i + 2) % 3], 0, (R - 0.2) * Math.cos(a), (R - 0.2) * Math.sin(a), a + 0.55]); }
  const wheel = made(w); wheel.position.set(AX.x, AX.y, AX.z); wheel.rotation.x = 0.13; g.add(wheel);
  // The water: a skin in the flume, a sheet off its end, a fall under the wheel.
  const wet = new THREE.MeshLambertMaterial({ color: 0x9fc6d2, transparent: true, opacity: 0.72, depthWrite: false }), water = new THREE.Group(), skin = new THREE.Mesh(box(0.92, 0.02, f0 - f1), wet); skin.position.set(AX.x, fy + 0.2, (f0 + f1) / 2); water.add(skin);
  const falls = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(box(0.13 + 0.12 * r(), 0.55, 0.05), wet); m.userData = { k: i / 14, x: (r() - 0.5) * 0.7 }; water.add(m); return m; }); g.add(water);

  // Shut: boards over the hatch, and the sign. Open: the flap up on its stays, bread, a lamp, an OPEN board.
  const shut = [], open = [];
  for (let i = 0; i < 5; i++) shut.push([box(hatch.w + 0.1, 0.23, 0.045), [0x9a9184, 0x8b8277, 0xa59b8c][i % 3], hatch.a + 0.03 * (i % 2), hatch.y - 0.5 + i * 0.25, D / 2 + 0.07, 0, 0, [0.01, -0.02, 0.015, 0, -0.012][i]]);
  shut.push(beam([hatch.a - 0.8, hatch.y - 0.55, D / 2 + 0.11], [hatch.a - 0.7, hatch.y + 0.55, D / 2 + 0.11], 0.14, 0.04, 0x857c70));
  const sx = 5.4, sz = D / 2 + 2.4; for (const q of [-1, 1]) shut.push([box(0.1, 1.75, 0.1), 0xb9b2a2, sx + q * 0.72, 0.85, sz, 0, 0, 0.05]);
  shut.push([box(1.7, 0.92, 0.05), 0xd8d0bd, sx - 0.04, 1.28, sz + 0.07, 0, 0, 0.05], ...letters('FOR SALE', 0.24, 0xb98f86, sx - 0.05, 1.45, sz + 0.1, { rz: 0.05 }), ...letters('AS IS', 0.17, 0xa9a495, sx - 0.03, 1.08, sz + 0.1, { rz: 0.05 }));
  open.push([box(hatch.w, 0.05, 1.05), 0x2f5d55, hatch.a, hatch.y + hatch.h / 2 + 0.28, D / 2 + 0.52, -0.42]); for (const q of [-1, 1]) open.push(beam([hatch.a + q * 1.05, hatch.y + 0.1, D / 2 + 0.05], [hatch.a + q * 1.05, hatch.y + hatch.h / 2 + 0.46, D / 2 + 0.95], 0.04, 0.04, 0x4b3a2a));
  open.push([box(hatch.w - 0.1, hatch.h - 0.05, 0.02), 0xf2c178, hatch.a, hatch.y, D / 2 - 0.07], [box(hatch.w - 0.3, 0.05, 0.02), oak[0], hatch.a, hatch.y + 0.22, D / 2 - 0.045]);
  const crust = [0xb8742f, 0xc98840, 0xa4622a], loaf = new THREE.IcosahedronGeometry(1, 1), cy = hatch.y - hatch.h / 2 + 0.03;
  for (let i = 0; i < 6; i++) open.push([loaf.clone().scale(0.17, 0.09, 0.1), crust[i % 3], hatch.a - 0.85 + i * 0.3, cy + 0.08, D / 2 + 0.22 + 0.05 * (i % 2), 0, 0.5 * r()], [new THREE.IcosahedronGeometry(1, 0).scale(0.13, 0.09, 0.05), crust[(i + 1) % 3], hatch.a - 0.8 + i * 0.32, hatch.y + 0.32, D / 2 - 0.02]);
  for (let i = 0; i < 5; i++) open.push([rod(0.028, 0.034, 0.55, 6), crust[i % 3], hatch.a + 0.96 + 0.03 * i, cy + 0.34, D / 2 + 0.2 + 0.04 * (i % 2), 0.12 * (i % 2), 0, 0.1 - i * 0.05]); open.push([rod(0.13, 0.1, 0.28, 9), 0xa98450, hatch.a + 1.0, cy + 0.15, D / 2 + 0.21]);
  for (const q of [-1, 1]) open.push([box(0.62, 0.95, 0.04), 0x7b5c41, -4.55, 0.5, D / 2 + 1.5 + q * 0.17, -q * 0.17, 0.4], [box(0.52, 0.8, 0.045), 0x20332d, -4.55 + 0.01 * q, 0.52, D / 2 + 1.5 + q * 0.18, -q * 0.17, 0.4]);
  open.push(...letters('BREAD', 0.13, 0xf1ead6, -4.5, 0.7, D / 2 + 1.7, { ry: 0.4 }), ...letters('ALL DAY', 0.085, 0xe8b45a, -4.48, 0.47, D / 2 + 1.74, { ry: 0.4 }));
  for (let i = 0; i < 3; i++) open.push([loaf.clone().scale(0.27, 0.3, 0.22), [0xd9cba8, 0xcdbd97, 0xe2d6b8][i], 1.5 + i * 0.36 + 0.75, 0.27, D / 2 + 1.05 - 0.1 * i], [rod(0.05, 0.09, 0.1, 6), 0xb79d6a, 1.5 + i * 0.36 + 0.75, 0.58, D / 2 + 1.05 - 0.1 * i]);
  const shutG = made(shut), openG = made(open); g.add(shutG, openG);
  // Snow where it would lie.
  const white = []; for (const q of [-1, 1]) { white.push([box(Math.hypot(IN + 0.32, KNEE - EAVE + 0.42) + 0.04, 0.12, L), 0xf4f7fa, q * (W / 2 + 0.32 + W / 2 - IN) / 2, (EAVE - 0.42 + KNEE) / 2 + 0.17, 0, 0, 0, -q * Math.atan2(KNEE - EAVE + 0.42, IN + 0.32)], [box(Math.hypot(W / 2 - IN + 0.1, RIDGE - KNEE) + 0.08, 0.16, L), 0xf4f7fa, q * (W / 2 - IN) / 2, (KNEE + RIDGE) / 2 + 0.22, 0, 0, 0, -q * Math.atan2(RIDGE - KNEE + 0.07, W / 2 - IN + 0.1)]); }
  white.push([box(1.2, 0.12, 1.04), 0xf4f7fa, 1.5, 10.72, -2.9], [box(hatch.w + 0.4, 0.06, 0.5), 0xf4f7fa, hatch.a, hatch.y - hatch.h / 2 + 0.05, D / 2 + 0.26], [box(1.06, 0.1, f0 - f1), 0xf4f7fa, AX.x, fy + 0.22, (f0 + f1) / 2]);
  const snowG = made(white); snowG.visible = false; g.add(snowG);

  const { mesh, windows } = panes(glass); g.add(mesh);
  let on = 0, turn = 0, spin = 0;
  Object.assign(g.userData, {
    windows, wheel,
    open(k) { on = k; shutG.visible = k < 0.5; openG.visible = k >= 0.5; water.visible = k >= 0.5; for (const w of windows) w.set(k >= 0.5 && /shop|front0|low1|gear/.test(w.id) ? 'lit' : 'dark'); },
    snow(k) { snowG.visible = k > 0.05; snowG.scale.y = 1; },
    // A step of `dt` seconds: the wheel comes up to speed and runs down again, the water falls.
    step(dt) {
      spin += ((on >= 0.5 ? 0.62 : 0) - spin) * Math.min(1, dt * 0.7); if (spin < 0.002) return; turn += spin * dt; wheel.rotation.x = 0.13 + turn;
      for (const m of falls) { const q = m.userData; q.k = (q.k + dt * 1.1) % 1; m.position.set(AX.x + q.x, fy + 0.1 - 0.3 * q.k - 4.2 * q.k * q.k, AX.z + 0.45 + 1.9 * Math.sqrt(q.k)); m.scale.y = 0.6 + q.k; }
    },
  });
  g.userData.tick = g.userData.step; g.userData.open(0);
  return g;
}
export const OWN = { mill: { w: W, d: D, h: RIDGE, solids: [{ x: 0, z: 0, w: W, d: D, h: RIDGE }, { x: AX.x - 0.35, z: AX.z, w: 1.9, d: 5, h: 4.7 }], floors: [], draw: mill } };
