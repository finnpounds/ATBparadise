// The front yards of Homespoke's houses, meshes only: stepping stones from the steps to the road, beds along the porch, and what stands in them by the
// month: tulips, hydrangeas and hollyhocks, sunflowers, then pumpkins on the steps, then snow. Some have washing out, a bird bath, a barrel.
// A whole stretch of street is one piece (so a handful of draw calls, not a handful a house). lots: [x, z, yaw, kind, seed] each, the house's middle and
// the way it looks. userData as the island's other pieces: snow(k), season(look) (look.t is months from the first of March), step(dt).
import * as THREE from 'three';
import { box, rod, dice, made } from './homeMill.js';
import { OWN_SIZES } from './ownSizes.js';

const blade = (l, w) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, l, 0, w, 0, 0, -w, 0, 0, 0, l, 0], 3)); q.computeVertexNormals(); return q; };
const puff = r => new THREE.IcosahedronGeometry(r, 1);

export function yards({ lots = [], at = { x: 0, z: 0 }, ground = () => 0, road = () => false } = {}) {
  const g = new THREE.Group(), still = [], leaf = [], spring = [], summer = [], late = [], fall = [], white = [], cloths = [], y0 = ground(at.x, at.z);
  for (const [hx, hz, yaw, kind, seed = 1] of lots) {
    const size = OWN_SIZES[kind]; if (!size) continue;
    const d = dice(seed * 619 + 11), rnd = (a, b) => a + (b - a) * d(), one = a => a[Math.floor(d() * a.length)], c = Math.cos(yaw), s = Math.sin(yaw);
    const world = (x, z) => [hx + x * c + z * s, hz - x * s + z * c];
    const put = (list, geo, color, x, y, z, turn = 0) => { const [wx, wz] = world(x, z); list.push([geo, color, wx - at.x, ground(wx, wz) - y0 + y, wz - at.z, 0, yaw + turn, 0]); };
    // Where the steps come down, and how far out the porch comes: the lowest and the highest floors in front.
    const front = (size.floors ?? []).filter(f => f.z > 2.5), low = Math.min(...front.map(f => f.y)), steps = front.filter(f => f.y === low), porch = Math.max(...front.filter(f => f.y > low + 0.2 || front.length === 1).map(f => f.z + f.d / 2)), wall = Math.max(...(size.solids ?? []).map(b => b.x + b.w / 2)), left = Math.min(...size.solids.map(b => b.x - b.w / 2));
    if (!front.length) continue;
    for (const st of steps) {
      for (let k = 0; k < 22; k++) { const z = st.z + st.d / 2 + 0.42 + k * 0.74, [wx, wz] = world(st.x, z); if (road(wx, wz)) break; put(still, box(rnd(0.8, 1.05), 0.07, rnd(0.52, 0.62)), one([0x9a958b, 0x8f8a80, 0xa6a095]), st.x + rnd(-0.07, 0.07), 0.015, z, rnd(-0.09, 0.09)); }
      const side = d() < 0.5 ? -1 : 1, n = 2 + Math.floor(d() * 2);                      // pumpkins, once it is October
      for (let k = 0; k < n; k++) { const r = rnd(0.13, 0.24), x = st.x + side * (st.w / 2 + 0.2 + k * 0.36), z = st.z + st.d / 2 + rnd(0, 0.4); put(fall, new THREE.SphereGeometry(r, 9, 6).scale(1, 0.78, 1), one([0xd9701e, 0xe08a2c, 0xc85f1a]), x, r * 0.72, z); put(fall, rod(0.015, 0.025, 0.09, 4), 0x6a6a3a, x, r * 1.55, z); }
    }
    // Beds: along the porch either side of the steps, and down one side of the house.
    const flower = one([[0x6f86d6, 0x8f7fd0], [0xe08ab0, 0xf0b8cc], [0xf4f1e6, 0xdfe6d0]]), tulip = one([[0xd8342c, 0xf2b32c], [0xe86f9a, 0xf7e9ee], [0xf0c028, 0xe8742c]]), gate = steps.map(q => [q.x - q.w / 2 - 0.25, q.x + q.w / 2 + 0.25]);
    const plant = (x, z, tall) => {
      const k = d();
      if (k < 0.42) {                                       // hydrangea
        const r = rnd(0.3, 0.44); put(leaf, puff(r).scale(1, 0.8, 1), one([0x4f7f3c, 0x5c8c46]), x, r * 0.7, z);
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + d(), q = [x + Math.cos(a) * r * 0.75, r * rnd(0.85, 1.35), z + Math.sin(a) * r * 0.75], w = rnd(0.1, 0.14); put(summer, puff(w), one(flower), ...q); put(late, puff(w * 0.95), one([0xc4a878, 0xb8907c]), ...q); }
      } else if (k < 0.62) {                                // hollyhocks at the back, or sunflowers
        const h = rnd(1.1, 1.6) * (tall ? 1.1 : 0.8), sun = d() < 0.4;
        put(leaf, blade(h, 0.03), 0x5f8a40, x, 0, z);
        if (sun) { put(late, new THREE.CylinderGeometry(0.17, 0.17, 0.03, 9).rotateX(1.25), 0xf0b41e, x, h, z + 0.03); put(late, new THREE.CylinderGeometry(0.08, 0.08, 0.05, 7).rotateX(1.25), 0x5a3a1c, x, h + 0.01, z + 0.05); put(leaf, blade(0.4, 0.1), 0x5f8a40, x + 0.08, h * 0.4, z); }
        else for (let i = 0; i < 6; i++) put(summer, puff(0.075 - i * 0.006), one([0xd84a7a, 0xf0a8c0, 0x8a2a4c, 0xf6e6c8]), x + rnd(-0.04, 0.04), h * (0.42 + i * 0.1), z + 0.04);
      } else for (let i = 0; i < 6; i++) { const px = x + rnd(-0.26, 0.26), pz = z + rnd(-0.2, 0.2), h = rnd(0.24, 0.36); put(leaf, blade(h * 0.8, 0.03), 0x6a9a48, px, 0, pz, d() * 3); put(spring, new THREE.OctahedronGeometry(0.052).scale(1, 1.4, 1), one(tulip), px, h, pz); put(summer, new THREE.OctahedronGeometry(0.06).scale(1, 0.6, 1), one([0xf2c93a, 0xf6f3e6, 0xe0522e]), px, h * 0.95, pz); put(late, new THREE.OctahedronGeometry(0.062).scale(1, 0.7, 1), one([0xb8482c, 0xd9862c, 0x8f6cc4]), px, h * 0.7, pz); }
    };
    const bed = (x0, x1, z0, z1) => { const w = x1 - x0, l = z1 - z0; if (w < 0.7 && l < 0.7) return; put(still, box(w, 0.1, l), 0x4e3a2a, (x0 + x1) / 2, 0.02, (z0 + z1) / 2); put(white, box(w, 0.08, l), 0xf4f7fb, (x0 + x1) / 2, 0.1, (z0 + z1) / 2); const n = Math.max(1, Math.round(Math.max(w, l) / 0.62)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; w > l ? plant(x0 + w * u, (z0 + z1) / 2 + rnd(-0.1, 0.1), false) : plant((x0 + x1) / 2 + rnd(-0.1, 0.1), z0 + l * u, true); } };
    let x = left + 0.15; for (const [a, b] of [...gate.sort((p, q) => p[0] - q[0]), [wall - 0.15, 0]]) { bed(x, Math.min(a, wall - 0.15), porch + 0.1, porch + 0.85); x = b; }
    const side = d() < 0.5 ? 1 : -1, edge = side > 0 ? wall : -left; if (!kind.startsWith('tripledecker')) bed(...(side > 0 ? [edge + 0.1, edge + 0.8] : [-edge - 0.8, -edge - 0.1]), -2.6, 0.9);
    // One odd thing each.
    const odd = seed % 4, ox = -side * ((side > 0 ? -left : wall) + 1.4);
    if (kind.startsWith('tripledecker')) { /* no room for one */ }
    else if (odd === 0) { put(still, rod(0.09, 0.15, 0.62, 7), 0xb9b4a8, ox, 0.31, porch + 1.4); put(still, rod(0.36, 0.2, 0.13, 10), 0xc4bfb2, ox, 0.68, porch + 1.4); put(still, rod(0.31, 0.31, 0.02, 10), 0x6fa8c0, ox, 0.735, porch + 1.4); }
    else if (odd === 1) { put(still, rod(0.29, 0.26, 0.85, 9), 0x7a5a3c, ox + side * 0.9, 0.43, 0.4); for (const h of [0.2, 0.65]) put(still, rod(0.305, 0.305, 0.04, 9), 0x4a4a48, ox + side * 0.9, h, 0.4); }
    else if (odd === 2) {                                   // the washing, behind the house
      const zz = -Math.max(4.6, size.d / 2 + 2.2); for (const e of [-2.3, 2.3]) { put(still, box(0.09, 1.9, 0.09), 0xe8e4d8, e, 0.95, zz); put(still, box(0.07, 0.07, 0.9), 0xe8e4d8, e, 1.85, zz); }
      for (const q of [-0.35, 0.35]) put(still, box(4.6, 0.012, 0.012), 0xd8d8d4, 0, 1.86, zz + q);
      const [wx, wz] = world(0, zz), wash = [], colors = [0xf4f1e8, 0x7fa8c8, 0xe8c25a, 0xc85a4a, 0x9ab87a]; let p = -2; while (p < 1.6) { const w = rnd(0.42, 0.95), h = rnd(0.55, 1.05); wash.push([new THREE.PlaneGeometry(w, h).translate(0, -h / 2, 0), one(colors), p + w / 2, 0, d() < 0.5 ? 0.35 : -0.35]); wash.push([new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(0, -h / 2, 0), wash.at(-1)[1], p + w / 2, 0, wash.at(-1)[4]]); p += w + 0.12; }
      const q = made(wash); q.position.set(wx - at.x, ground(wx, wz) - y0 + 1.86, wz - at.z); q.rotation.y = yaw; g.add(q); cloths.push(q);
    } else { put(still, box(0.5, 0.05, 0.62), 0x5a8a6a, ox, 0.42, porch + 1.6); put(still, box(0.5, 0.55, 0.05), 0x5a8a6a, ox, 0.68, porch + 1.3); for (const [a, b] of [[-0.22, -0.26], [0.22, -0.26], [-0.22, 0.26], [0.22, 0.26]]) put(still, box(0.05, 0.42, 0.05), 0x4c785c, ox + a, 0.21, porch + 1.6 + b); }
  }
  const lay = (list, shadow = false) => { const q = made(list, shadow); g.add(q); return q; };
  lay(still); const p = { leaf: lay(leaf, true), spring: lay(spring), summer: lay(summer), late: lay(late), fall: lay(fall), white: lay(white) }; p.white.visible = false;
  let t = 0, warm = true, deep = 0; const dress = () => { p.leaf.visible = p.leaf.userData.on && deep < 0.3; for (const q of cloths) q.visible = warm && deep < 0.05; };
  Object.assign(g.userData, {
    snow(k) { deep = k; p.white.visible = k > 0.05; dress(); },
    season({ t: m }) { p.leaf.userData.on = m >= 1.2 && m < 8.4; p.spring.visible = m >= 1.3 && m < 2.9; p.summer.visible = m >= 2.9 && m < 5.7; p.late.visible = m >= 5.7 && m < 8.2; p.fall.visible = m >= 6.6 && m < 8.9; warm = m >= 1.4 && m < 7.9; dress(); },
    step(dt) { t += dt; cloths.forEach((q, i) => { if (q.visible) q.rotation.x = 0.16 * Math.sin(t * 1.3 + i * 2) + 0.07 * Math.sin(t * 3.1 + i); }); },
  });
  return g;
}
