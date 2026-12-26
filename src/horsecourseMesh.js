// The places only a horse gets up (horsecourse.js), drawn: timber decks on posts, board walls to run along with the way painted on them, a red barn tower with its bell, stone
// pillars, the old hoist with its wheel, and the golden horseshoe on top. All that stands still in one is one mesh, made when you first come near.
import * as THREE from 'three';
import { COURSES } from './horsecourse.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), FAR = 520;
const WOOD = [0x9a7448, 0xa67f52, 0x8d6a41, 0xb08a5c], POST = 0x6b4d30, DARK = 0x4c3724, RED = [0x9c3b2c, 0xa54331, 0x93372a], TRIM = 0xeee6d4, PAINT = 0xf4ecd8, STONE = [0x8d8a80, 0x9b978b, 0x807d74, 0xa5a093], GOLD = 0xf0b429;

// Boxes and pillars gathered into one mesh, coloured by corner.
function builder(c, world) {
  const P = [], C = [], col = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(), one = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), rough = (n, k) => { const s = Math.sin(n * 91.7 + k * 13.3) * 4375.5; return s - Math.floor(s); };
  const put = (g, hex) => { col.set(hex); const at = g.attributes.position; for (let i = 0; i < at.count; i++) { p.fromBufferAttribute(at, i).applyMatrix4(m); P.push(p.x, p.y, p.z); C.push(col.r, col.g, col.b); } };
  const { F, y } = c, a = c.a, side = F.m;
  return { rough,
    under: (u, v) => world.height(...F.at(u, v), false) - y,
    // A box with its middle at u, v and h (over the place's ground), turned rx along the way in and rz across it, ry about upright.
    box(u, v, h, w, d, t, hex, rx = 0, rz = 0, ry = 0) { const [x, z] = F.at(u, v); q.setFromEuler(e.set(rx, a + ry * side, rz * side, 'YXZ')); m.compose(V(x, y + h, z), q, V(w, t, d)); put(one, hex); },
    post(u, v, top, w = 0.26, hex = POST) { const lo = this.under(u, v) - 0.4; this.box(u, v, (top + lo) / 2, w, w, top - lo, hex); },
    drum(u, v, r0, r1, h0, h1, hex, n = 11, turn = 0) { const [x, z] = F.at(u, v), g = new THREE.CylinderGeometry(r1, r0, h1 - h0, n).toNonIndexed(); q.setFromEuler(e.set(0, turn, 0)); m.compose(V(x, y + (h0 + h1) / 2, z), q, V(1, 1, 1)); put(g, hex); g.dispose(); },
    mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const s = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); s.castShadow = s.receiveShadow = true; s.matrixAutoUpdate = false; return s; },
  };
}
// Boards laid across, from v0 to v1, their tops at `top` (falling `fall` a metre along v).
function boards(B, u, v, w, d, top, fall = 0, n0 = 0) {
  const n = Math.max(1, Math.round(d / 0.42)), rx = Math.atan(fall); for (let i = 0; i < n; i++) { const at = -d / 2 + d * (i + 0.5) / n; B.box(u, v + at, top - fall * at - 0.05, w + 0.06 * B.rough(i, n0), d / n - 0.03, 0.1, WOOD[Math.floor(B.rough(i, n0 + 5) * 4)], rx); }
  for (const s of [-1, 1]) B.box(u + s * (w / 2 - 0.12), v, top - 0.2, 0.16, d / Math.cos(rx), 0.2, POST, rx);
}
// A wall's way, painted on it: chevrons pointing along it, on the side you come to it from.
function chevrons(B, w, face, way, h) {
  const long = w.d > w.w, L = (long ? w.d : w.w), n = 3; for (let i = 0; i < n; i++) { const s = -L / 2 + L * (i + 0.75) / (n + 0.5); for (const k of [-1, 1]) { const along = s * way, out = face * ((long ? w.w : w.d) / 2 + 0.02); if (long) B.box(w.u + out, w.v + along, h + k * 0.32, 0.05, 1.05, 0.24, PAINT, k * way * 0.72); else B.box(w.u + along, w.v + out, h + k * 0.32, 1.05, 0.05, 0.24, PAINT, 0, -k * way * 0.72); } }
}
function boardWall(B, w, y, colours, thick = 0.4) {                // upright boards from the ground up, a cap, and posts at its back
  const long = w.d > w.w, L = long ? w.d : w.w, n = Math.round(L / 0.5), top = w.top - y;
  for (let i = 0; i < n; i++) { const s = -L / 2 + L * (i + 0.5) / n, u = long ? w.u : w.u + s, v = long ? w.v + s : w.v, lo = B.under(u, v) - 0.3, t = thick - 0.05 * B.rough(i, 3); B.box(u, v, (top + lo) / 2, long ? t : L / n - 0.02, long ? L / n - 0.02 : t, top - lo, colours[Math.floor(B.rough(i, 8) * colours.length)]); }
  B.box(w.u, w.v, top + 0.05, long ? thick + 0.16 : L + 0.2, long ? L + 0.2 : thick + 0.16, 0.12, TRIM);
}
function build(c, world) {
  const B = builder(c, world), { K, y } = c, top = f => f[4];
  K.decks.forEach((f, n) => {
    const [u, v, w, d, h, more = {}] = f;
    if (more.r) {                                                 // a pillar of stones laid in courses, grass on its top
      const lo = B.under(u, v) - 0.5, rows = Math.max(2, Math.round((h - lo) / 1.1)); for (let i = 0; i < rows; i++) { const a = lo + (h - 0.12 - lo) * i / rows, b = lo + (h - 0.12 - lo) * (i + 1) / rows, r = more.r * (0.72 + 0.1 * B.rough(i, n) + (i === rows - 1 ? 0.13 : 0)); B.drum(u, v, r, r * 0.97, a, b, STONE[Math.floor(B.rough(i, n + 4) * 4)], 9, i * 0.9 + n); }
      B.drum(u, v, more.r + 0.02, more.r, h - 0.2, h, 0x7fa052, 16); return;
    }
    if (more.roof) { boards(B, u, v, w, d, h, 0, 40); for (const s of [-1, 1]) { B.box(u + s * w / 2, v, h - 0.12, 0.12, d + 0.12, 0.26, TRIM); B.box(u, v + s * d / 2, h - 0.12, w + 0.12, 0.12, 0.26, TRIM); } return; }
    boards(B, u, v, w, d, h, more.fall, n);
    if (more.fall) { const N = Math.max(1, Math.round(d / 4.5)); for (let i = 0; i <= N; i++) { const at = -d / 2 + 0.2 + (d - 0.4) * i / N, t = h - more.fall * at - 0.3; for (const s of [-1, 1]) if (t - B.under(u + s * 1.6, v + at) > 0.3) B.post(u + s * (w / 2 - 0.15), v + at, t, 0.2); if (t > 2.2) B.box(u, v + at, t - 1, 0.12, 0.12, Math.hypot(w, 1.5), POST, 0, Math.atan2(w, 1.5)); } return; }
    for (const s of [-1, 1]) for (const t of [-1, 1]) { B.post(u + s * (w / 2 - 0.2), v + t * (d / 2 - 0.2), h - 0.1); B.box(u + s * (w / 2 - 0.2), v + t * (d / 2 - 0.75), h - 0.7, 0.12, 0.12, 1.4, POST, -t * 0.8); B.box(u + s * (w / 2 - 0.75), v + t * (d / 2 - 0.2), h - 0.7, 0.12, 0.12, 1.4, POST, 0, s * 0.8); }
    B.box(u, v - d / 2 - 0.02, h - 0.14, w, 0.06, 0.2, PAINT);   // the edge you come at, painted
  });
  if (c.kind === 'tower') {
    for (const w of c.walls) boardWall(B, { ...w, top: w.top - 0.1 }, y, RED);
    for (const s of [-1, 1]) for (const t of [-1, 1]) B.post(s * 6.1, t * 6.1, 16.6, 0.34, TRIM);
    K.line.forEach((l, i) => { if (l.wall === undefined) return; const w = c.walls[l.wall], a = K.decks[i - 1], b = K.decks[i], long = w.d > w.w; chevrons(B, w, Math.sign(long ? w.u : w.v), Math.sign(long ? b[1] - a[1] : b[0] - a[0]), a[4] + 2.6); });
    for (const s of [-1, 1]) B.box(s * 2.4, 0, 18.6, 0.24, 0.24, 3.6, POST); B.box(0, 0, 20.4, 5.4, 0.3, 0.26, POST); for (const s of [-1, 1]) B.box(0, s * 0.62, 20.95, 5.8, 1.5, 0.1, DARK, s * 0.62);
  } else {
    K.line.forEach((l, i) => { if (l.wall === undefined) return; const w = c.walls[l.wall], a = K.decks[i - 1], b = K.decks[i], face = Math.sign(a[0] - w.u); if (c.kind === 'stacks') stones(B, w, y); else boardWall(B, w, y, WOOD); chevrons(B, w, face, Math.sign(b[1] - a[1]), a[4] + 2.7); });
  }
  if (c.lift) {                                                    // the hoist's frame, its beam and its little roof
    const { u, v } = K.lift; for (const [pu, pv, , , h] of K.extra) B.post(pu, pv, h, 0.24); for (const s of [-1, 1]) { B.box(u, v + s * 1.88, 12.9, 4.5, 0.24, 0.24, POST); B.box(u + s * 2.05, v, 12.9, 0.24, 4, 0.24, POST); B.box(u + s * 1.25, v, 13.75, 2.95, 4.8, 0.12, DARK, 0, -s * 0.5); for (const h of [4, 8]) B.box(u + s * 2.05, v, h, 0.12, 0.12, 4.6, POST, 0.9); }
    const [lu, lv] = K.lever; B.box(lu, lv, 9.75, 0.34, 0.5, 0.9, 0x3b4046);
  }
  // A finger post where you start: a horse's shoe on a board.
  { const [u, v] = [K.start[0] + 2.6, K.start[1] + 1]; B.post(u, v, B.under(u, v) + 1.9, 0.14); B.box(u, v - 0.1, B.under(u, v) + 1.55, 1.3, 0.06, 0.62, TRIM); shoeOn(B, u, v - 0.15, B.under(u, v) + 1.55); }
  return B.mesh();
}
function stones(B, w, y) { const n = Math.round(w.d / 1.5), top = w.top - y; for (let i = 0; i < n; i++) { const v = w.v - w.d / 2 + w.d * (i + 0.5) / n, lo = B.under(w.u, v) - 0.4, rows = Math.round((top - lo) / 1.2); for (let j = 0; j < rows; j++) { const h = (top - lo) / rows; B.box(w.u, v, lo + h * (j + 0.5), w.w - 0.08 * B.rough(i, j), w.d / n - 0.04, h - 0.04, STONE[Math.floor(B.rough(i + j * 7, 2) * 4)]); } B.box(w.u, v, (top + lo) / 2, w.w - 0.14, w.d / n + 0.02, top - lo - 0.1, 0x6d6a62); } }
function shoeOn(B, u, v, h) { for (let i = 0; i < 9; i++) { const a = -0.75 + i / 8 * (Math.PI + 1.5); B.box(u + Math.cos(a) * 0.18, v, h + Math.sin(a) * 0.2 - 0.02, 0.07, 0.04, 0.1, 0x3b4046, 0, a); } }

export function createHorsePlaces({ scene, world, has = () => false }) {
  const list = COURSES.map(c => ({ c, g: null })), gold = new THREE.MeshLambertMaterial({ color: GOLD, emissive: 0x6a4300 }), iron = new THREE.MeshLambertMaterial({ color: 0x3b4046 }), bronze = new THREE.MeshLambertMaterial({ color: 0xb98a3c, emissive: 0x2a1a04 }), wood = new THREE.MeshLambertMaterial({ color: 0x9a7448 }), rope = new THREE.MeshLambertMaterial({ color: 0xd8c9a0 });
  let shoeGeo = null;
  const shoe = () => { if (!shoeGeo) { const s = new THREE.Shape(), arc = (r, k, back) => { for (let i = 0; i <= 18; i++) { const a = -0.85 + (back ? 18 - i : i) / 18 * (Math.PI + 1.7), x = Math.cos(a) * r, y = Math.sin(a) * r * 1.12 - k; !i && !back ? s.moveTo(x, y) : s.lineTo(x, y); } }; arc(0.46, 0, false); arc(0.29, 0, true); shoeGeo = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).translate(0, 0, -0.045); } return new THREE.Mesh(shoeGeo, gold); };
  function make(o) {
    const { c } = o, g = o.g = new THREE.Group(), at = (u, v) => c.F.at(u, v); g.add(build(c, world));
    o.shoe = shoe(); o.shoe.position.set(c.top[0], c.top[1] + 1.5, c.top[2]); g.add(o.shoe);
    if (c.lift) {
      const p = o.plat = new THREE.Group(), f = c.lift; p.rotation.y = c.a; const base = new THREE.Mesh(new THREE.BoxGeometry(f.hw * 2, 0.16, f.hd * 2).translate(0, -0.08, 0), wood); base.receiveShadow = base.castShadow = true; p.add(base);
      for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, f.hd * 2).translate(s * (f.hw - 0.05), 0.95, 0), wood); p.add(rail); } p.position.set(f.x, f.y, f.z); g.add(p);
      o.ropes = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5).translate(0, 0.5, 0), rope), [x, z] = at(c.K.lift.u + s * 1.7, c.K.lift.v); m.position.set(x, f.y, z); g.add(m); return m; });
      o.wheel = new THREE.Group(); const [wx, wz] = at(c.K.lift.u, c.K.lift.v); o.wheel.position.set(wx, c.y + 12.6, wz); o.wheel.rotation.y = c.a; o.spin = new THREE.Group(); o.wheel.add(o.spin); o.spin.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 18), iron)); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 0.07), iron); b.rotation.z = i * Math.PI / 3; o.spin.add(b); } g.add(o.wheel);
      const [lx, lz] = at(...c.K.lever); o.arm = new THREE.Group(); o.arm.position.set(lx, c.y + 10.1, lz); o.arm.rotation.set(0.6, c.a, 0, 'YXZ'); const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6).translate(0, 0.45, 0), iron), knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6).translate(0, 0.92, 0), new THREE.MeshLambertMaterial({ color: 0xd8432e })); o.arm.add(stick, knob); g.add(o.arm);
    }
    if (c.K.bell) { const [x, z] = at(...c.K.bell); o.bell = new THREE.Group(); o.bell.position.set(x, c.y + 20.25, z); o.bell.rotation.y = c.a; o.bell.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.16, -0.02], [0.24, -0.16], [0.29, -0.45], [0.42, -0.7], [0.45, -0.74]].map(p => new THREE.Vector2(...p)), 14), bronze)); bronze.side = THREE.DoubleSide; const clap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6).translate(0, -0.72, 0), iron); o.bell.add(clap); o.bell.children[0].castShadow = true; g.add(o.bell); o.swing = 0; }
    g.traverse(q => { if (q.isMesh && q.material !== gold) q.castShadow = true; }); scene.add(g);
  }
  return {
    list,
    ring(c) { const o = list.find(o => o.c === c); if (o) { o.swing = 1; o.ph = 0; } },
    frame(dt, now, who) {
      for (const o of list) {
        const { c } = o, d = Math.hypot(c.x - who.x, c.z - who.z); if (d > FAR) { if (o.g) o.g.visible = false; continue; }
        if (!o.g) make(o); o.g.visible = true;
        o.shoe.visible = !has('shoes', c) && d < 260; if (o.shoe.visible) { o.shoe.rotation.y = now / 900; o.shoe.position.y = c.top[1] + 1.5 + 0.1 * Math.sin(now / 500); }
        if (o.plat) {
          const y = c.lift.y; if (o.plat.position.y !== y) { o.spin.rotation.z -= (y - o.plat.position.y) / 0.62; o.plat.position.y = y; }
          for (const r of o.ropes) { r.position.y = y; r.scale.y = Math.max(0.1, c.y + 12.6 - y); }
          const goal = has('hoists', c) ? -0.6 : 0.6; o.arm.rotation.x += (goal - o.arm.rotation.x) * Math.min(1, dt * 7);
        }
        if (o.bell && o.swing > 0.01) { o.ph += dt * 4.4; o.swing *= Math.exp(-0.45 * dt); o.bell.rotation.x = 0.7 * o.swing * Math.sin(o.ph); }
      }
    },
  };
}
