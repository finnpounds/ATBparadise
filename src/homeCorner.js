// What stands round the corner on First Light Road, on Homespoke: the bend he sends it too hard into, where the story comes back to at its end.
// An old dry stone wall round the outside with one place it has slid, a rail fence, an arrow sign gone soft in the sun, birches and one big maple,
// and what grows and gathers along a wall. The land, the road and the shoulder are the map's: this only stands on them.
// corner({ path, at, height, half }): path the road's own points in the way he rides it, [[x, z], ...] in meters; at the middle of the bend {x, z};
// height(x, z) the finished ground; half half the road's width. The group sits at `at`. userData.solids = [{x, z, w, d, h, yaw}] and
// userData.clear = [{x, z, r}] (no tree of the map's there), both in the world's meters. userData.snow(k) as the island's buildings have it.
import * as THREE from 'three';
import { box, rod, some, dice, made, beam } from './homeMill.js';

const SHOULDER = 6.4;   // meters of open shoulder between the road's edge and the wall: he comes to rest on it, and the camera sits there

// The road as arc length: s 0 at the bend, less before it, more after; off meters toward the outside of the bend.
function line(path, at) {
  const pts = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.ceil(pts.getLength()), P = pts.getSpacedPoints(n), step = pts.getLength() / n;
  let mid = 0; P.forEach((p, i) => { if (Math.hypot(p.x - at.x, p.z - at.z) < Math.hypot(P[mid].x - at.x, P[mid].z - at.z)) mid = i; });
  const dir = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / l, (b.z - a.z) / l]; };
  const [ax, az] = dir(Math.max(0, mid - 14)), [bx, bz] = dir(Math.min(n, mid + 14)), out = ax * bz - az * bx > 0 ? 1 : -1;   // which way it bends: the outside is the other
  return {
    from: -mid * step, to: (n - mid) * step, out,
    at(s, off) { const f = Math.min(n - 1e-6, Math.max(0, mid + s / step)), i = Math.floor(f), q = f - i, a = P[i], b = P[i + 1], [ux, uz] = dir(i), [vx, vz] = dir(i + 1), dx = ux + (vx - ux) * q, dz = uz + (vz - uz) * q; return { x: a.x + (b.x - a.x) * q + dz * out * off, z: a.z + (b.z - a.z) * q - dx * out * off, yaw: Math.atan2(dx, dz) }; },
  };
}

export function corner({ path, at, height, half = 2.6, seed = 11 }) {
  const L = line(path, at), r = dice(seed * 977 + 3), out = [], ground = height(at.x, at.z), solids = [], clear = [], white = [];
  const crown = [], herbs = [], litter = [];                    // what changes with the year: the trees' leaves, what flowers, what has come down
  let into = out;
  const one = a => a[Math.floor(r() * a.length)], rnd = (a, b) => a + (b - a) * r(), within = s => s > L.from + 1 && s < L.to - 1;
  const spot = (s, off) => { const p = L.at(s, off); return { x: p.x - at.x, z: p.z - at.z, y: height(p.x, p.z) - ground, yaw: p.yaw, wx: p.x, wz: p.z }; };
  const put = (geo, color, p, dy = 0, rx = 0, ry = 0, rz = 0, dx = 0, dz = 0) => into.push([geo, color, p.x + dx, p.y + dy, p.z + dz, rx, ry, rz]);
  const lump = (w, h, d, k = 0.16) => { const g = new THREE.IcosahedronGeometry(0.5, 1), a = g.attributes.position, seen = new Map(); for (let i = 0; i < a.count; i++) { const id = [a.getX(i), a.getY(i), a.getZ(i)].map(q => q.toFixed(2)).join(), f = seen.get(id) ?? seen.set(id, 1 + k * (r() * 2 - 1)).get(id); a.setXYZ(i, a.getX(i) * w * f, a.getY(i) * h * f, a.getZ(i) * d * f); } g.computeVertexNormals(); return g; };
  const stone = [0x8d897f, 0x9c968a, 0x7d7a72, 0xa8a192, 0x86897f, 0x948a7a], leaf = [0xd98a2b, 0xc9562b, 0xe0b03a, 0xb5402a, 0xa8702c];

  // The wall: courses of flat stones, each its own length, longest at the bottom, and one place where the frost has had it down.
  const wallAt = s => half + SHOULDER + 0.9 * Math.sin(s * 0.11) + 0.3 * Math.sin(s * 0.47), slid = s => Math.max(0, 1 - Math.abs(s - 13) / 3.2), W0 = -32, W1 = 34;
  const longer = s => { const a = spot(s - 0.25, wallAt(s - 0.25)), b = spot(s + 0.25, wallAt(s + 0.25)); return Math.max(0.3, Math.hypot(a.x - b.x, a.z - b.z) / 0.5); };   // round the outside a meter of road is more than a meter of wall
  for (let c = 0; c < 4; c++) for (let s = W0 + r() * 0.3; s < W1;) {
    const l = rnd(0.42, 0.95) * (c === 3 ? 1.15 : 1 - c * 0.06), ds = l / longer(s), m = s + ds / 2, low = slid(m), end = Math.min(1, (m - W0) / 2.5, (W1 - m) / 2.5); s += ds;
    if (!within(m) || c >= 4 - Math.round(low * 3.4) || c >= Math.ceil(end * 4)) continue;
    const p = spot(m, wallAt(m)), h = c === 3 ? 0.12 : 0.2;
    put(box(c === 3 ? 0.62 : 0.56 - c * 0.05 + rnd(-0.05, 0.07), h * rnd(0.9, 1.1), l - 0.025), one(stone), p, 0.04 + c * 0.2 + (c === 3 ? -0.03 : 0), rnd(-0.03, 0.03), p.yaw + rnd(-0.05, 0.05), rnd(-0.05, 0.05), rnd(-0.03, 0.03), rnd(-0.03, 0.03));
    if (c === 3) white.push([p.x, p.y + 0.7, p.z, 0.6, l, p.yaw]);
  }
  for (let i = 0; i < 17; i++) { const s = 13 + rnd(-2.6, 2.6), p = spot(s, wallAt(s) - rnd(0.35, 1.5)); put(box(rnd(0.3, 0.55), rnd(0.13, 0.22), rnd(0.35, 0.7)), one(stone), p, 0.07, rnd(-0.35, 0.35), rnd(0, 3), rnd(-0.35, 0.35)); }
  for (let s = W0 + 2; s < W1 - 2; s += 3) if (within(s) && slid(s) < 0.4) { const p = spot(s, wallAt(s)); solids.push({ x: p.wx, z: p.wz, w: 0.6, d: 3, h: 0.72, yaw: p.yaw }); }

  // Two rails a side, split by hand: down the inside before the bend, and on from the wall's end after it.
  const grey = [0x8b8071, 0x7b7163, 0x978b79];
  for (const [a, b, off] of [[-52, -16, -(half + 2.1)], [W1 + 1.5, W1 + 26, half + 4.4]]) {
    let before = null;
    for (let s = a; s <= b; s += 2.9) {
      if (!within(s)) { before = null; continue; }
      const p = spot(s, off + rnd(-0.08, 0.08)), top = 1.12 + rnd(-0.05, 0.05); put(box(0.13, top + 0.3, 0.15), one(grey), p, top / 2 - 0.15, rnd(-0.05, 0.05), p.yaw, rnd(-0.06, 0.06)); clear.push({ x: p.wx, z: p.wz, r: 1.2 });
      if (before) for (const y of [0.46, 0.9]) { const drop = r() < 0.08 ? -0.36 : 0; out.push(beam([before.x, before.y + y + rnd(-0.03, 0.03), before.z], [p.x, p.y + y + drop, p.z], 0.085, 0.12, one(grey))); }
      if (before) solids.push({ x: (before.wx + p.wx) / 2, z: (before.wz + p.wz) / 2, w: 0.2, d: 2.9, h: 1.1, yaw: p.yaw });
      before = p;
    }
  }

  // The arrow, for whoever is coming down: yellow once. It stands behind the wall and has been leaned on by a snowplow.
  if (within(3)) {
    const p = spot(3, wallAt(3) + 0.9), see = spot(-26, 0), ry = Math.atan2(see.x - p.x, see.z - p.z), f = [Math.sin(ry), Math.cos(ry)], u = [Math.cos(ry), -Math.sin(ry)], y = 1.62, lean = 0.07 * L.out;
    const on = (a, b, k) => [p.x + u[0] * (a - b * lean) + f[0] * k, p.y + y + b + a * lean, p.z + u[1] * (a - b * lean) + f[1] * k], left = L.out;
    for (const a of [-0.42, 0.42]) out.push(beam(on(a, -y - 0.2, 0), on(a, 0.36, 0), 0.09, 0.09, 0x6d5c49));
    const face = (w, h, k, c) => { const q = on(0, 0, k); out.push([box(w, h, 0.022), c, ...q, 0, ry, lean]); };
    face(1.34, 0.68, 0.07, 0x2c2a26); face(1.27, 0.61, 0.078, 0xd9ab3a);
    const ink = (a, b, c, d) => out.push(beam(on(a * left, b, 0.093), on(c * left, d, 0.093), 0.085, 0.012, 0x2c2a26));
    ink(-0.42, 0, 0.36, 0); ink(0.42, 0.02, 0.2, 0.2); ink(0.42, -0.02, 0.2, -0.2);
    for (const [a, b] of [[-0.55, 0.24], [0.55, 0.24], [-0.55, -0.24], [0.55, -0.24]]) out.push([rod(0.018, 0.018, 0.02, 6), 0x7c5236, ...on(a, b, 0.092), Math.PI / 2, 0, 0]);
    solids.push({ x: p.wx, z: p.wz, w: 1.2, d: 0.2, h: 2, yaw: ry }); clear.push({ x: p.wx, z: p.wz, r: 3 });
    white.push([p.x, p.y + y + 0.35, p.z, 1.3, 0.12, ry]);
  }

  // One old maple over the wall, its limbs real ones, and birches on the way in.
  const limb = (a, b, w0, w1, color) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).divideScalar(l))), c = A.add(B).divideScalar(2); out.push([rod(w1, w0, l, 7), color, c.x, c.y, c.z, e.x, e.y, e.z]); };
  if (within(17)) {
    const p = spot(17, wallAt(17) + 5.2), bark = 0x5b4636, base = [p.x, p.y - 0.3, p.z], fork = [p.x + 0.25, p.y + 2.7, p.z - 0.1]; limb(base, fork, 0.52, 0.36, bark);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.4; limb([p.x + Math.cos(a) * 0.35, p.y - 0.15, p.z + Math.sin(a) * 0.35], [p.x + Math.cos(a) * 0.95, p.y - 0.12, p.z + Math.sin(a) * 0.95], 0.2, 0.06, bark); }
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + 0.3, reach = i === 6 ? 0.4 : rnd(2.1, 3.3), up = i === 6 ? 7.6 : rnd(4.7, 6.7), tip = [p.x + Math.cos(a) * reach, p.y + up, p.z + Math.sin(a) * reach]; limb(fork, tip, 0.2, 0.08, bark);
      const big = rnd(2.7, 3.7); crown.push([lump(big, big * 0.72, big), one([0xd4572a, 0xe07a2c, 0xc9432a, 0xe39a35]), tip[0], tip[1] + 0.5, tip[2], 0, rnd(0, 3), 0]);
      for (let k = 0; k < 2; k++) crown.push([lump(big * 0.55, big * 0.42, big * 0.55), one([0xe07a2c, 0xe39a35, 0xb93a28]), tip[0] + rnd(-1.6, 1.6), tip[1] + rnd(-0.6, 1.1), tip[2] + rnd(-1.6, 1.6)]);
    }
    solids.push({ x: p.wx, z: p.wz, w: 1, d: 1, h: 6, yaw: 0 }); clear.push({ x: p.wx, z: p.wz, r: 7 });
  }
  for (const [s, off, h, tilt] of [[-12, 3.2, 7.4, 0.06], [-13.4, 4.1, 8.3, -0.08], [-11.2, 5.4, 6.6, 0.12], [-17.5, 3.6, 7.1, -0.05], [-25, 4.4, 7.8, 0.07]]) if (within(s)) {
    const p = spot(s, wallAt(s) + off), top = [p.x + Math.sin(p.yaw) * h * tilt, p.y + h, p.z + Math.cos(p.yaw) * h * tilt]; limb([p.x, p.y - 0.2, p.z], top, 0.13, 0.04, 0xe8e2d2);
    for (let i = 0; i < 7; i++) { const q = rnd(0.06, 0.62), rr = 0.13 - 0.09 * q; out.push([rod(rr + 0.004, rr + 0.006, rnd(0.03, 0.08), 7), 0x3f3a34, p.x + (top[0] - p.x) * q, p.y + h * q, p.z + (top[2] - p.z) * q]); }
    for (let i = 0; i < 9; i++) { const q = 0.36 + i * 0.075, a = i * 2.3 + s, l = 1.25 * (1.15 - q), tip = [p.x + (top[0] - p.x) * q + Math.cos(a) * l, p.y + h * (q + 0.09), p.z + (top[2] - p.z) * q + Math.sin(a) * l]; limb([p.x + (top[0] - p.x) * q, p.y + h * q, p.z + (top[2] - p.z) * q], tip, 0.035, 0.015, 0xd8d0bd); const w = rnd(1, 1.6) * (1.35 - q * 0.6); crown.push([lump(w, w * 0.8, w, 0.2), one([0xe9c044, 0xdfae35, 0xf0d060]), ...tip]); }
    solids.push({ x: p.wx, z: p.wz, w: 0.3, d: 0.3, h: 6, yaw: 0 }); clear.push({ x: p.wx, z: p.wz, r: 2.5 });
  }

  // Boulders nobody could move, so the wall and the road both go round them.
  for (const [s, off, w] of [[-20, wallAt(-20) + 1.7, 1.5], [8, wallAt(8) + 2.1, 1.9], [24, wallAt(24) + 1.4, 1.2], [-30, -(half + 5), 1.7], [27, -(half + 3.4), 1.4], [28.3, -(half + 4.3), 0.8]]) if (within(s)) {
    const p = spot(s, off); put(lump(w, w * 0.72, w * 1.2, 0.22), one(stone), p, w * 0.16, 0, rnd(0, 3)); put(lump(w * 0.6, w * 0.1, w * 0.5, 0.3), 0x6f8248, p, w * 0.49, 0, rnd(0, 3)); solids.push({ x: p.wx, z: p.wz, w: w * 0.85, d: w, h: w * 0.5, yaw: 0 }); clear.push({ x: p.wx, z: p.wz, r: w + 1 }); white.push([p.x, p.y + w * 0.53, p.z, w * 0.55, w * 0.6, 0.4]);
  }

  into = herbs;
  // What grows at a wall's foot: ferns gone gold at the tips, goldenrod, and purple asters, the last thing out in the fall.
  const blade = (w, l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, l * 0.75, l * 0.5, w, 0, 0, -w, 0, 0, 0, l * 0.75, l * 0.5], 3)); g.computeVertexNormals(); return g; };
  const fern = p => { const n = 8, big = rnd(0.6, 1.05), c = one([0x6f8a3c, 0x8a9440, 0xb09a42]); for (let i = 0; i < n; i++) put(blade(0.1, big * rnd(0.8, 1.15)), c, p, 0, rnd(0.05, 0.3), i / n * Math.PI * 2 + rnd(-0.2, 0.2)); };
  const flowers = (p, colors, h, n) => { for (let i = 0; i < n; i++) { const dx = rnd(-0.32, 0.32), dz = rnd(-0.32, 0.32), t = h * rnd(0.7, 1.1); put(blade(0.018, t * 1.25), 0x66793a, p, 0, rnd(-0.55, -0.35), rnd(0, 6), 0, dx, dz); put(new THREE.OctahedronGeometry(rnd(0.045, 0.075), 0), one(colors), p, t * 0.93, 0, r(), 0, dx, dz); } };
  for (let s = W0 - 4; s < W1 + 6; s += rnd(0.5, 1.1)) if (within(s)) {
    const far = r() < 0.5, p = spot(s, wallAt(s) + (far ? rnd(0.5, 1.7) : -rnd(0.42, 0.75))), k = r();
    if (!far && slid(s) > 0.2) continue;
    if (k < 0.42) fern(p); else if (k < 0.72) flowers(p, [0x7a5bb0, 0x8f6cc4, 0x6a4c9c], 0.5, 9); else flowers(p, [0xe0b22e, 0xd49a26], 0.72, 8);
  }
  for (let s = -50; s < 40; s += rnd(2, 4)) if (within(s) && Math.abs(s) > 12) { const p = spot(s, -(half + rnd(1.3, 2.9))), k = r(); if (k < 0.45) fern(p); else flowers(p, k < 0.75 ? [0x7a5bb0, 0x8f6cc4] : [0xe0b22e, 0xd49a26], 0.45, 7); }

  into = litter;
  // Leaves: banked up on the wall's near side, thin over the shoulder, thick under the maple.
  const flat = (() => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); return g; })();
  const drop = (s, off) => { if (!within(s)) return; const p = spot(s, off), g = flat.clone(), w = rnd(0.09, 0.18); g.scale(w, 1, w * rnd(1, 1.5)); put(g, one(leaf), p, rnd(0.03, 0.05), rnd(-0.22, 0.22), rnd(0, 6), rnd(-0.22, 0.22)); };
  for (let i = 0; i < 420; i++) { const s = rnd(W0, W1); drop(s, wallAt(s) - 0.34 - 0.9 * r() * r()); }
  for (let i = 0; i < 300; i++) drop(rnd(-24, 28), half + rnd(-0.4, SHOULDER - 0.6));
  for (let i = 0; i < 260; i++) { const s = 17 + rnd(-6, 6); drop(s, wallAt(s) + 5.2 + rnd(-4.2, 4.2)); }

  const g = made(out); g.position.set(at.x, ground, at.z);
  // The same crowns three ways: new and pale, summer's green, and turned. Only one of them is ever drawn.
  const leafed = colors => { const q = made(crown.map(([geo, c, ...rest], i) => [geo.clone(), colors ? colors[i % colors.length] : c, ...rest])); g.add(q); return q; };
  const spring = leafed([0xa9c65c, 0x9dbd55, 0xb6cf6c]), summer = leafed([0x5f8f3f, 0x6c9b47, 0x557f3a, 0x78a552]), turned = leafed(null), low = made(herbs), down = made(litter, false);
  g.add(low, down);
  // Snow lies along the top of what is level enough to hold it.
  const cap = made(white.map(([x, y, z, w, d, yaw]) => [some(w, 0.1, d + 0.05, 'rltfk'), 0xf4f7fb, x, y + 0.04, z, 0, yaw, 0])); cap.visible = false; g.add(cap);
  Object.assign(g.userData, { solids, clear,
    // t: months from the first of March, with the leaves off the map's own trees by late November.
    season({ t }) { spring.visible = t >= 1.3 && t < 2.7; summer.visible = t >= 2.7 && t < 6.4; turned.visible = t >= 6.4 && t < 8.6; low.visible = t >= 2.4 && t < 8.6; down.visible = t >= 6.7 && t < 9.2; },
    snow(k) { cap.visible = k > 0.05; cap.scale.y = 1; cap.position.y = -0.09 * (1 - Math.min(1, k)); } });
  return g;
}
