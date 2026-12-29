// What the town centers look like (centers.js and each one's own file say where it all is). A center is one mesh for all that stands still, and one each for paving, signs, window glass, lamps and the light on the ground.
import * as THREE from 'three';
import { roomGlass } from './hygge.js';
import { bakeFlat } from './partMesh.js';
import { put, box, tube, rod, group, merge, shade, hash, sheet } from './slacklineMesh.js';

const PI = Math.PI, IRON = 0x2f3437, WOOD = 0x9a744c, DARK = 0x4a3526, FLOWERS = [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6];
const slab = (g, pts, d, color, z = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return put(g, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, 0, 0, z); };
// An arch's outline, `w` wide and `h` to its top, standing at (x, y).
const arch = (w, h, x = 0, y = 0) => { const r = w / 2, p = [[x - r, y], [x + r, y]]; for (let i = 0; i <= 8; i++) { const a = i * PI / 8; p.push([x + Math.cos(a) * r, y + h - r * 0.7 + Math.sin(a) * r * 0.7]); } return p; };

// A tall house with its gable to the front. h: { x, y, z, a, w, d, h, floors, wall, trim, roof, rise, style, shop, name, under, board, ink, awn }
export function house(root, h, signs, glass, n = 0) {
  const g = group(root, h.x, h.y, h.z, h.a), { w, d, trim, wall } = h, f = d / 2, up = h.h / h.floors, dark = shade(wall, 0.86);
  const pane = (x, y, ww, hh, z = f + 0.06) => { const p = new THREE.PlaneGeometry(ww, hh).translate(x, y, z); g.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(g.matrixWorld)); };
  box(g, w, h.h + 3, d, wall, 0, h.h / 2 - 1.5, 0); slab(g, [[-w / 2, 0], [w / 2, 0], [0, h.rise]], d, wall).position.y = h.h;
  box(g, w + 0.12, 0.5, d + 0.12, 0x8d8578, 0, 0.05, 0);
  for (let y = 0.7; y < h.h; y += 0.55) box(g, w + 0.03, 0.05, d + 0.03, dark, 0, y, 0);                            // clapboards, by their shadows
  for (const s of [-1, 1]) for (const e of [-1, 1]) box(g, 0.24, h.h, 0.24, trim, s * (w / 2 - 0.08), h.h / 2, e * (f - 0.08));
  { const l = Math.hypot(w / 2, h.rise), t = Math.atan2(h.rise, w / 2); for (const s of [-1, 1]) { box(g, l + 0.55, 0.2, d + 0.9, h.roof, s * (w / 4 + 0.12), h.h + h.rise / 2 + 0.02, 0, 0, 0, -s * t); for (const e of [-1, 1]) box(g, l + 0.5, 0.3, 0.1, trim, s * (w / 4 + 0.12), h.h + h.rise / 2 - 0.1, e * (f + 0.42), 0, 0, -s * t); } }
  // Windows upstairs, with shutters and here and there a flower box; and one or two down each side.
  const win = (x, y, sh) => { box(g, 1.3, 1.65, 0.1, trim, x, y, f + 0.02); pane(x, y, 1.02, 1.35, f + 0.08); box(g, 0.05, 1.35, 0.05, trim, x, y, f + 0.1); box(g, 1.02, 0.05, 0.05, trim, x, y + 0.15, f + 0.1); if (sh) for (const s of [-1, 1]) box(g, 0.42, 1.55, 0.07, h.board ?? h.roof, x + s * 0.9, y, f + 0.03); };
  const cols = w > 7.5 ? [-w * 0.28, 0, w * 0.28] : [-w * 0.22, w * 0.22];
  for (let k = 1; k < h.floors; k++) cols.forEach((x, i) => { const y = k * up + up * 0.5; win(x, y, cols.length < 3); if (hash(n * 7 + k * 3 + i) > 0.45) { box(g, 1.3, 0.24, 0.34, DARK, x, y - 0.98, f + 0.2); for (let q = 0; q < 5; q++) put(g, new THREE.IcosahedronGeometry(0.13, 0), q % 2 ? FLOWERS[(n + i) % 4] : 0x4f7a3c, x - 0.48 + q * 0.24, y - 0.78, f + 0.24); } });
  for (const s of [-1, 1]) for (let k = 0; k < h.floors; k++) for (const z of [-d * 0.22, d * 0.22]) { box(g, 0.08, 1.4, 1.05, trim, s * (w / 2 + 0.02), k * up + up * 0.52, z); box(g, 0.1, 1.15, 0.8, 0x2f4450, s * (w / 2 + 0.03), k * up + up * 0.52, z); }
  // The top of the gable: a round window, and a beam to haul things up by.
  put(g, new THREE.CylinderGeometry(0.56, 0.56, 0.1, 14).rotateX(PI / 2), trim, 0, h.h + h.rise * 0.3, f + 0.02); { const p = new THREE.CircleGeometry(0.42, 14).translate(0, h.h + h.rise * 0.3, f + 0.08); g.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(g.matrixWorld)); }
  if (h.style === 'boat') { const y = h.h + h.rise * 0.66; box(g, 0.18, 0.2, 1.9, DARK, 0, y, f + 0.75); rod(g, [0, y, f + 1.5], [0, y - 1.5, f + 1.5], 0.022, 0xd8cba6, 4); tube(g, 0.09, 0.09, 0.24, IRON, 0, y - 1.55, f + 1.5, 6); }
  if (n % 3 !== 1) { box(g, 0.7, 1.9, 0.7, 0x8a5a48, w * 0.26, h.h + h.rise * 0.72, -d * 0.2); box(g, 0.86, 0.16, 0.86, 0x6d463a, w * 0.26, h.h + h.rise * 0.72 + 0.98, -d * 0.2); }
  // Below: a shop's windows, or a boathouse's arched doors, one leaf now and then ajar.
  if (h.shop) {
    box(g, 1.15, 2.4, 0.1, h.board, 0, 1.25, f + 0.03); pane(0, 1.6, 0.72, 1.2, f + 0.1); const ww = w * 0.31;
    for (const s of [-1, 1]) { const x = s * w * 0.29; box(g, ww + 0.2, 1.95, 0.1, trim, x, 1.55, f + 0.02); pane(x, 1.55, ww, 1.7, f + 0.08); for (const q of [-1, 1]) box(g, 0.06, 1.7, 0.06, trim, x + q * ww / 6, 1.55, f + 0.1); box(g, ww + 0.3, 0.12, 0.3, trim, x, 0.6, f + 0.12); }
    signs.add(h.name, h.under, h.ink ?? 0xf6efdd, h.board, w * 0.84, 0.86, h.x + Math.sin(h.a) * (f + 0.12), h.y + 3.02, h.z + Math.cos(h.a) * (f + 0.12), h.a);
    if (h.awn) { const m = 9, aw = w * 0.94; for (let i = 0; i < m; i++) box(g, aw / m, 0.05, 1.35, i % 2 ? 0xf6f1e4 : shade(h.awn, i % 2 ? 1 : 0.94), -aw / 2 + (i + 0.5) * aw / m, 2.5, f + 0.7, 0.28); }
  } else {
    const aw = Math.min(4.2, w * 0.52), ah = Math.min(3.1, up * 0.88), c = [0x2f5d62, 0x8a3b2f, 0x3c5a78, 0x5a4632][n % 4]; slab(g, arch(aw + 0.4, ah + 0.2), 0.12, trim, f + 0.02); slab(g, arch(aw, ah), 0.14, c, f + 0.05);
    for (let i = 1; i < 8; i++) if (i !== 4) box(g, 0.04, ah * 0.74, 0.03, shade(c, 0.75), -aw / 2 + i * aw / 8, ah * 0.4, f + 0.13); box(g, 0.08, ah * 0.96, 0.04, 0x23211e, 0, ah * 0.48, f + 0.13);
    for (const s of [-1, 1]) for (const y of [0.55, ah * 0.6]) box(g, aw * 0.36, 0.09, 0.04, IRON, s * aw * 0.29, y, f + 0.14); for (const s of [-1, 1]) box(g, 0.05, 0.3, 0.06, 0xc99a3a, s * 0.16, 1.15, f + 0.15);
  }
}

// A white rail on posts along [x0, z0, x1, z1], following what it stands on.
export function rail(g, [x0, z0, x1, z1], height, color = 0xf2efe6) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), at = i => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; return [x, height(x, z), z]; }; for (let i = 0; i <= n; i++) { const p = at(i); box(g, 0.1, 1.05, 0.1, color, p[0], p[1] + 0.52, p[2]); if (i) { const q = at(i - 1); for (const y of [0.6, 1.02]) rod(g, [q[0], q[1] + y, q[2]], [p[0], p[1] + y, p[2]], 0.035, color, 4); } } }

export function centerMesh(T, height, extra) {
  const root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), glass = [], pools = [], bulbs = []; root.add(g);
  for (const f of T.floors) if (f.deep) { const tilt = Math.atan(f.fall), m = box(g, f.hw * 2, f.deep, f.hd * 2 / Math.cos(tilt), f.color, f.x, f.y - f.deep / 2 - 0.01, f.z); m.rotation.set(tilt, Math.atan2(f.s, f.c), 0, 'YXZ'); }
  T.houses.forEach((h, i) => { house(g, h, signs, glass, i); if (h.shop) pools.push([h.x + Math.sin(h.a) * (h.d / 2 + 1.4), h.y, h.z + Math.cos(h.a) * (h.d / 2 + 1.4), 3.6]); });
  for (const r of T.rails ?? []) rail(g, r, height);
  for (const [x, z] of T.lamps ?? []) { const y = height(x, z); tube(g, 0.05, 0.08, 3.5, IRON, x, y + 1.75, z); tube(g, 0.24, 0.12, 0.12, IRON, x, y + 3.55, z); put(g, new THREE.ConeGeometry(0.3, 0.22, 8), IRON, x, y + 4, z); bulbs.push(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 8).translate(x, y + 3.74, z)); pools.push([x, y, z, 4]); }
  extra?.(g, { signs, glass, pools, bulbs, height });
  bakeFlat(g); g.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  let stones = null; if (T.paving) {                         // setts: one picture of a couple of yards of them, over and over
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#7f7a6e'; q.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let i = -1; i < 6; i++) { const k = 0.9 + 0.2 * hash(r * 9 + (i + 6) % 6 + 3); q.fillStyle = `rgb(${182 * k | 0},${173 * k | 0},${156 * k | 0})`; q.fillRect(i * 21.34 + (r % 2) * 10.67 + 1, r * 16 + 1, 19.4, 14); }
    const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const { x0, x1, z0, z1, y } = T.paving; map.repeat.set((x1 - x0) / 2.2, (z1 - z0) / 2.2);
    stones = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2).translate((x0 + x1) / 2, y + 0.01, (z0 + z1) / 2), new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -1 })); stones.receiveShadow = true; root.add(stones);
  }
  root.add(signs.mesh()); const win = roomGlass(glass); root.add(win); const lamp = bulbs.length ? new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: 0xf3ead6 })) : null; if (lamp) root.add(lamp);
  const k = document.createElement('canvas'); k.width = k.height = 64; { const q = k.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,196,110,0.8)'); a.addColorStop(0.5, 'rgba(255,176,90,0.3)'); a.addColorStop(1, 'rgba(255,160,70,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); }
  const pos = [], uv = []; pools.forEach(([x, y, z, r], i) => { for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(x + a * r, y + 0.035 + i * 0.0005, z + b * r); uv.push((a + 1) / 2, (b + 1) / 2); } });
  const spill = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.AdditiveBlending, opacity: 0 })); spill.renderOrder = 2; spill.visible = false; root.add(spill);
  const A = new THREE.Color(), B = new THREE.Color(); root.updateMatrixWorld(true);
  return { root,
    look(night, day) { const e = Math.min(1, Math.max(0, (night - 0.35) / 0.3)); win.userData.light(e, A.setHex(0x31475a).multiplyScalar(0.3 + 0.7 * day)); lamp?.material.color.copy(A.setHex(0xf3ead6)).multiplyScalar(0.3 + 0.7 * day).lerp(B.setHex(0xffd890), e); spill.material.opacity = 0.6 * e; spill.visible = e > 0.01; },
    snow(k) { stones?.material.color.setScalar(1 + 0.45 * k); } };
}
