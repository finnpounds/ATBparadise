// Hollis in 1983, for chapter two of Seven Owners (dez.js): the cars, the phone booths, what is carried and who wants it. Low-poly, by hand;
// sizes in meters, guessed from the real ones.
import * as THREE from 'three';
import { solid, B, C, sign } from '../second/props.js';
import { catProp } from '../creature.js';

const PI = Math.PI, S = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), Q = (x0, x1, y0, y1, z0, z1, z2, z3) => {   // a box with a sloped front and back: at the bottom from z0 to z1, at the top from z2 to z3
  const g = new THREE.BufferGeometry(), p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0 + 0.1, y1, z2], [x1 - 0.1, y1, z2], [x1 - 0.1, y1, z3], [x0 + 0.1, y1, z3]], v = [];
  for (const f of [[4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [3, 7, 4, 0], [0, 1, 2, 3]]) for (const i of [0, 1, 2, 0, 2, 3]) v.push(...p[f[i]]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
};

// ---- Cars: long, square and brown. ----
export const PAINTS = [0x6b4a2e, 0xc9b98f, 0x7f9cb0, 0x6e2530, 0x39503c, 0xc8742c, 0xe6dfca, 0x2f3f5c, 0xa8a49a, 0x8c7a3c];
// kind: 'sedan', 'wagon' (with wood on its sides), 'hatch', 'cab', 'van'. at: its middle on the ground, facing `face`. by: who is driving, a shirt's color, or none.
const LONG = { sedan: 5.2, wagon: 5.4, hatch: 4, cab: 5.3, van: 5.2 }, WIDE = 1.8;
// The body from the side, its wheel arches cut out of it, hood and trunk falling away a little to the ends, its edges rounded off.
const AXLES = L => [L / 2 - 0.95, -L / 2 + 1], ROUND = 0.05;
function side(L, a, c, kind) {
  const h = L / 2 - ROUND, [f, r] = AXLES(L), y0 = 0.33 + ROUND, R = 0.4 + ROUND, dy = y0 - 0.32, half = Math.sqrt(R * R - dy * dy), q = Math.asin(dy / R), top = 0.87 - ROUND, o = new THREE.Shape();
  o.moveTo(-h, y0 + 0.04); o.lineTo(-h + 0.05, y0); o.lineTo(r - half, y0); o.absarc(r, 0.32, R, Math.PI - q, q, true); o.lineTo(f - half, y0); o.absarc(f, 0.32, R, Math.PI - q, q, true); o.lineTo(h - 0.05, y0); o.lineTo(h, y0 + 0.04);
  o.lineTo(h, 0.71); o.lineTo(h - 0.06, 0.76); if (kind !== 'van') o.lineTo(c, top); else o.lineTo(h - 0.3, top); o.lineTo(Math.max(a, -h + 0.1), top); o.lineTo(-h + 0.04, a > -h + 0.4 ? 0.79 : top); o.lineTo(-h, 0.74); o.closePath();
  return new THREE.ExtrudeGeometry(o, { depth: WIDE - 2 * ROUND, bevelEnabled: true, bevelSize: ROUND, bevelThickness: ROUND, bevelSegments: 1, curveSegments: 5 }).translate(0, 0, -WIDE / 2 + ROUND).rotateY(-Math.PI / 2);
}
function parts({ color = PAINTS[0], kind = 'sedan', by = null }) {
  const L = LONG[kind], h = L / 2, w = WIDE / 2, out = [], glass = 0x27343b, chrome = 0xc6c9cb, paint = kind === 'cab' ? 0xe9b52a : color;
  const [a, c, d, e] = { sedan: [-1.55, 0.95, -1.1, 0.35], wagon: [-2.5, 0.95, -2.3, 0.35], hatch: [-1.85, 0.75, -1.2, 0.15], cab: [-1.55, 0.95, -1.1, 0.35], van: [-2.45, 2.0, -2.4, 1.5] }[kind], top = kind === 'van' ? 2.05 : 1.4;
  out.push([side(L, a, c, kind), paint, 0, 0, 0], [B(WIDE - 0.3, 0.3, L - 0.5), 0x17181a, 0, 0.42, 0], [Q(-w + 0.06, w - 0.06, 0.86, top, a, c, d, e), glass], [B(WIDE - 0.34, 0.05, e - d + 0.02), paint, 0, top + 0.015, (d + e) / 2]);
  for (const s of [-1, 1]) for (const [z, z2] of [[a, d], [(a + c) / 2, (d + e) / 2], [c, e]]) { const l = Math.hypot(top - 0.86, z2 - z); out.push([B(0.05, l, 0.07), paint, s * (w - 0.1), (0.86 + top) / 2, (z + z2) / 2, Math.atan2(z2 - z, top - 0.86), 0, s * 0.18]); }
  if (kind === 'wagon') for (const s of [-1, 1]) out.push([B(0.012, 0.26, L - 0.9), 0x9a6b3c, s * (w + 0.004), 0.62, -0.1], [B(0.016, 0.025, L - 0.9), 0xd8b988, s * (w + 0.004), 0.75, -0.1], [B(0.016, 0.025, L - 0.9), 0xd8b988, s * (w + 0.004), 0.49, -0.1]);
  if (kind === 'cab') out.push([B(0.5, 0.14, 0.2), 0xf6f1df, 0, top + 0.11, -0.3], [B(0.012, 0.1, L - 1.4), 0x1d1d1f, w + 0.004, 0.68, 0], [B(0.012, 0.1, L - 1.4), 0x1d1d1f, -w - 0.004, 0.68, 0]);
  for (const s of [-1, 1]) out.push([B(WIDE + 0.03, 0.12, 0.13), chrome, 0, 0.44, s * (h + 0.05)], [B(0.03, 0.035, L - 0.6), chrome, s * w, 0.44, 0], 
    [B(0.3, 0.13, 0.03), 0xfdf3d2, s * 0.62, 0.64, h + 0.005], [B(0.36, 0.14, 0.03), 0xb3231c, s * 0.62, 0.64, -h - 0.005], [B(0.06, 0.1, 0.12), chrome, s * (w + 0.07), 0.95, c - 0.15]);
  // Its face and its tail: a grille of bars, lamps in their rims, amber at the corners, a plate; the doors' edges, the sills under the glass, a spoked cap to each wheel.
  const line = new THREE.Color(paint).multiplyScalar(0.55).getHex(), van = kind === 'van', mid = (a + c) / 2, doors = van ? [c - 0.25, c - 1.25] : kind === 'hatch' ? [c - 0.12, c - 1.3] : [c - 0.12, mid - 0.02, Math.max(a, -h + 1.45) + 0.12];
  out.push([B(0.86, 0.19, 0.02), chrome, 0, 0.63, h + 0.004], [B(0.8, 0.15, 0.024), 0x1d1f22, 0, 0.63, h + 0.006], ...Array.from({ length: 5 }, (_, i) => [B(0.018, 0.15, 0.03), chrome, -0.32 + i * 0.16, 0.63, h + 0.008]), [B(0.3, 0.15, 0.012), 0xe8e2cc, 0, 0.6, -h - 0.012], [B(0.24, 0.05, 0.014), 0x2f5d8a, 0, 0.61, -h - 0.014], [B(0.5, 0.012, 0.012), line, 0, 0.76, -h + 0.01]);
  for (const s of [-1, 1]) {
    out.push([B(0.36, 0.18, 0.02), chrome, s * 0.62, 0.64, h + 0.002], [B(0.012, 0.13, 0.034), 0x8f9294, s * 0.62, 0.64, h + 0.006], [B(0.05, 0.12, 0.12), 0xe08a2c, s * (w - 0.02), 0.64, h - 0.05], [B(0.4, 0.17, 0.02), chrome, s * 0.62, 0.64, -h - 0.002], [B(0.09, 0.12, 0.034), 0xefe9da, s * 0.5, 0.64, -h - 0.006], [B(0.02, 0.025, c - a), chrome, s * (w - 0.02), 0.875, mid]);
    for (const z of doors) out.push([B(0.012, 0.36, 0.014), line, s * (w + 0.001), 0.665, z]); for (const z of doors.slice(1)) out.push([B(0.03, 0.025, 0.13), chrome, s * (w + 0.01), 0.77, z + 0.13]);
    for (const z of AXLES(L)) { const t = s * (w + 0.026); out.push([C(0.32, 0.32, 0.2, 14).rotateZ(PI / 2), 0x191a1b, s * (w - 0.08), 0.32, z], [C(0.2, 0.2, 0.012, 12).rotateZ(PI / 2), 0xe7e8e6, s * (w + 0.02), 0.32, z], [C(0.055, 0.06, 0.03, 6).rotateZ(PI / 2), chrome, t + s * 0.008, 0.32, z], ...[0, 1].map(i => [B(0.006, 0.3, 0.03), 0x55585b, t + s * 0.002, 0.32, z, 0.4 + i * PI / 2])); }
  }
  if (by !== null && kind !== 'van') out.push([B(0.42, 0.34, 0.24), by, 0.4, 0.98, -0.1], [S(0.115, 10, 8), [0xe0b090, 0x8a5a3c, 0xc98f68][by % 3], 0.4, 1.23, -0.08], [S(0.12, 10, 6).scale(1, 0.8, 1), [0x3a2a1e, 0x8f8a82, 0x1c1a18][by % 5 % 3], 0.4, 1.27, -0.12]);
  return out;
}
// A street's worth of them, two meshes to every sixteen, for those behind you not to be drawn and no lamp or door handle to throw a shadow. list: [{ x, z, face, color, kind, by }]. hit(b) shoulders the bike off whichever it is into and gives that one back.
export function cars(D, list) {
  const big = g => { g.computeBoundingBox(); const v = g.boundingBox.getSize(new THREE.Vector3()); return v.x * v.y * v.z > 0.02; };
  const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), root = new THREE.Group(), far = [...list].sort((a, b) => a.x - b.x);
  for (let i = 0; i < far.length; i += 16) { const all = [], trim = []; for (const c of far.slice(i, i + 16)) {
    c.kind ??= 'sedan'; const y = D.height(c.x, c.z), out = new THREE.Matrix4().makeRotationY(c.face).setPosition(c.x, y, c.z);
    for (const [g, color, x = 0, h = 0, z = 0, rx = 0, ry = 0, rz = 0] of parts(c)) (big(g) ? all : trim).push([g.applyMatrix4(m.compose(new THREE.Vector3(x, h, z), q.setFromEuler(e.set(rx, ry, rz)), one).premultiply(out)), color]);
  } root.add(solid(all), solid(trim, false)); }
  return { root, list, hit(b, r = 0.3) {
    for (const c of list) {
      const dx = b.x - c.x, dz = b.z - c.z; if (dx * dx + dz * dz > 14) continue;
      const s = Math.sin(c.face), k = Math.cos(c.face), along = dx * s + dz * k, across = dx * k - dz * s, a = LONG[c.kind] / 2 + r - Math.abs(along), w = WIDE / 2 + r - Math.abs(across);
      if (a <= 0 || w <= 0) continue;
      const [nx, nz, d] = a < w ? [s * Math.sign(along), k * Math.sign(along), a] : [k * Math.sign(across), -s * Math.sign(across), w], into = b.vx * nx + b.vz * nz;
      b.x += nx * d; b.z += nz * d; if (into < 0) { b.vx -= nx * into * 1.1; b.vz -= nz * into * 1.1; } return { car: c, hard: -into };
    }
    return null;
  } };
}
// The one whose door opens: k from 0 to 1. Its driver's side is its left.
export function doorCar(D, { x, z, face, color = 0x6b4a2e }) {
  const g = new THREE.Group(), body = solid(parts({ color, kind: 'wagon' })), hinge = new THREE.Group(), leaf = solid([[B(0.06, 0.42, 1.12), color, 0, 0.62, -0.56], [B(0.075, 0.26, 1.1), 0x9a6b3c, 0.002, 0.62, -0.56], [B(0.05, 0.05, 1.1), color, -0.07, 1.36, -0.62], [B(0.05, 0.52, 0.05), color, -0.03, 1.1, -1.08, 0, 0, 0.14], [B(0.03, 0.03, 0.15), 0xc6c9cb, 0.045, 0.74, -0.95]]);
  hinge.position.set(WIDE / 2 - 0.02, 0, 0.72); hinge.add(leaf); g.add(body, hinge); g.position.set(x, D.height(x, z), z); g.rotation.y = face;
  g.open = k => { hinge.rotation.y = -1.15 * k; }; g.open(0); return g;
}
// The truck across the road, unloading.
export function truck(name = 'MOVING') {
  const g = solid([[B(2.4, 2.5, 5), 0xf0ead8, 0, 2.05, -0.9], [B(2.42, 0.3, 5.02), 0x2f5d8a, 0, 1.5, -0.9], [B(2.1, 1.5, 1.7), 0x2f5d8a, 0, 1.35, 2.5], [B(1.9, 0.65, 0.04), 0x27343b, 0, 1.72, 3.36], [B(2.12, 0.6, 0.9), 0x27343b, 0, 1.72, 2.6], [B(2.2, 0.2, 6.9), 0x2a2c2f, 0, 0.62, 0], [B(2.3, 0.2, 0.12), 0xc6c9cb, 0, 0.55, 3.42],
    ...[-1, 1].flatMap(s => [2.3, -1.6, -2.6].map(z => [C(0.45, 0.45, 0.3, 14).rotateZ(PI / 2), 0x191a1b, s * 1.0, 0.45, z]))]);
  for (const s of [-1, 1]) { const w = sign(name, 3.4, 0.62, { fg: '#2f5d8a', bg: '#f0ead8', font: '700 {}px Georgia, serif', lit: false }); w.position.set(s * 1.206, 2.45, -0.9); w.rotation.y = s * PI / 2; g.add(w); } return g;
}

// ---- The phone, and there is one on every corner. The front is +z. ----
export function booth() {
  const steel = 0xa9adb0, g = solid([[B(0.95, 0.12, 0.95), 0x8d9093, 0, 0.06, 0], [B(0.95, 0.24, 0.95), steel, 0, 2.2, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [B(0.06, 2.1, 0.06), steel, x * 0.445, 1.12, z * 0.445]), [B(0.86, 0.6, 0.03), steel, 0, 0.42, -0.45], [B(0.03, 0.6, 0.86), steel, 0.45, 0.42, 0], [B(0.03, 0.6, 0.86), steel, -0.45, 0.42, 0],
    [B(0.28, 0.5, 0.14), 0x2a2c2f, 0, 1.36, -0.36], [B(0.2, 0.06, 0.02), 0xc6c9cb, 0.02, 1.55, -0.285], ...[0, 1, 2].flatMap(i => [0, 1, 2, 3].map(j => [B(0.024, 0.022, 0.012), 0xe9e6da, -0.005 + i * 0.036, 1.45 - j * 0.034, -0.285])), [B(0.06, 0.05, 0.03), 0xc6c9cb, 0.07, 1.2, -0.28], [B(0.6, 0.03, 0.22), steel, 0, 1.02, -0.34], [B(0.2, 0.035, 0.26), 0xe3c23a, 0.24, 1.055, -0.33]]);
  for (const [r, x, z] of [[0, 0, 0.48], [PI / 2, 0.48, 0], [-PI / 2, -0.48, 0], [PI, 0, -0.48]]) { const w = sign('PHONE', 0.86, 0.2, { fg: '#f4f1e6', bg: '#2a5a9a', font: '700 {}px Helvetica, Arial, sans-serif' }); w.position.set(x, 2.2, z); w.rotation.y = r; g.add(w); }
  const h = g.handset = handset(); h.position.set(-0.105, 1.38, -0.27); g.add(h); return g;
}
export const handset = () => solid([[C(0.014, 0.014, 0.2, 10), 0x1a1b1d, 0, 0, 0], [C(0.03, 0.026, 0.035, 12).rotateX(PI / 2), 0x1a1b1d, 0, 0.1, 0.014], [C(0.03, 0.026, 0.035, 12).rotateX(PI / 2), 0x1a1b1d, 0, -0.1, 0.014]]);
export function ring(s, v = 1) { for (let i = 0; i < 22; i++) { s.tone({ type: 'triangle', freq: 1420, to: 1400, at: i * 0.045, len: 0.05, vol: 0.05 * v }); s.tone({ type: 'sine', freq: 1130, to: 1120, at: 0.02 + i * 0.045, len: 0.05, vol: 0.045 * v }); } }

// ---- What is carried ----
// The bag every messenger had: canvas, a strap across. For a rider's back (his own group, before it is fused) or a person's.
export const bag = (color = 0x39503c) => solid([[B(0.4, 0.3, 0.13), color, 0, 0, 0], [B(0.41, 0.2, 0.02), 0x2f4231, 0, 0.055, -0.074], [B(0.05, 0.05, 0.012), 0xc6a25a, -0.1, -0.03, -0.088], [B(0.05, 0.05, 0.012), 0xc6a25a, 0.1, -0.03, -0.088]]);
export function envelope() {
  const g = solid([[B(0.62, 0.78, 0.008), 0xd9b97e, 0, 0, 0]]), w = sign('DO NOT BEND', 0.5, 0.11, { fg: '#b3231c', bg: '#d9b97e', font: '900 {}px Helvetica, Arial, sans-serif', lit: false }), v = w.clone(); w.position.z = 0.006; w.position.y = v.position.y = 0.12; w.rotation.z = 0.05; v.rotation.y = PI; v.position.z = -0.006; g.add(w, v); return g;
}
// The box, tied with string; the cake that was in it, by how it got there: 0 perfect, 1 leaning, 2 on its side.
export const box = () => solid([[B(0.3, 0.17, 0.3), 0xf6f1e4, 0, 0.085, 0], [B(0.306, 0.05, 0.306), 0xfbf7ec, 0, 0.16, 0], [B(0.012, 0.175, 0.309), 0xc9503f, 0, 0.09, 0], [B(0.309, 0.175, 0.012), 0xc9503f, 0, 0.09, 0], [new THREE.TorusGeometry(0.022, 0.004, 6, 12), 0xc9503f, 0.02, 0.2, 0], [new THREE.TorusGeometry(0.022, 0.004, 6, 12), 0xc9503f, -0.02, 0.2, 0]]);
export function cake(how = 0) {
  const pink = 0xf0a6b4, g = new THREE.Group(), plate = solid([[C(0.19, 0.17, 0.012, 24), 0xf6f1e4, 0, 0.006, 0]]), top = solid([[C(0.13, 0.13, 0.075, 24), pink, 0, 0.037, 0], [C(0.133, 0.133, 0.012, 24), 0xfff6e6, 0, 0.076, 0], ...Array.from({ length: 10 }, (_, i) => [S(0.014, 8, 6), 0xfff6e6, 0.115 * Math.sin(i * 0.628), 0.088, 0.115 * Math.cos(i * 0.628)])]);
  const low = solid([[C(0.15, 0.15, 0.07, 24), pink, 0, 0.047, 0], [C(0.153, 0.153, 0.012, 24), 0xfff6e6, 0, 0.082, 0]]), six = sign('6', 0.09, 0.09, { fg: '#2f6fa8', bg: '#fff6e6', font: '900 {}px Georgia, serif', lit: false }), sticks = solid(Array.from({ length: 6 }, (_, i) => [C(0.004, 0.004, 0.06, 6), [0x2f6fa8, 0xe3b23c, 0xc9362b][i % 3], 0.085 * Math.sin(i * 1.047), 0.115, 0.085 * Math.cos(i * 1.047)]));
  const fire = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffd76a })); { const s = new THREE.OctahedronGeometry(0.009, 0).scale(1, 1.8, 1).toNonIndexed(), v = []; for (let i = 0; i < 6; i++) for (let j = 0; j < s.attributes.position.count; j++) v.push(s.attributes.position.getX(j) + 0.085 * Math.sin(i * 1.047), s.attributes.position.getY(j) + 0.158, s.attributes.position.getZ(j) + 0.085 * Math.cos(i * 1.047)); fire.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); }
  six.rotation.x = -PI / 2; six.position.y = 0.0835; const up = new THREE.Group(); up.add(top, six, sticks, fire); up.position.y = 0.088;
  if (how === 1) { up.position.x = 0.035; up.rotation.z = -0.24; up.position.y = 0.094; } if (how === 2) { up.rotation.z = -PI / 2 + 0.16; up.position.set(0.1, 0.135, 0.02); low.rotation.z = -0.07; low.position.y = 0.012; }
  g.add(plate, low, up); g.fire = fire; return g;
}
export const slice = () => solid([[B(0.13, 0.002, 0.13), 0xf6f1e4, 0, 0.001, 0], [new THREE.CylinderGeometry(0.1, 0.1, 0.07, 4, 1, false, 0, 0.75).translate(-0.03, 0, -0.05), 0xf0a6b4, 0, 0.037, 0], [new THREE.CylinderGeometry(0.102, 0.102, 0.01, 4, 1, false, 0, 0.75).translate(-0.03, 0, -0.05), 0xfff6e6, 0, 0.076, 0]]);
export function balloons(n = 5, seed = 0) { const cols = [0xc9362b, 0x2f6fa8, 0xe3b23c, 0x3f8f5a, 0xe88aa0]; return solid(Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, x = 0.3 * Math.sin(a), z = 0.3 * Math.cos(a), y = 1.75 + 0.22 * (i % 3); return [[S(0.15, 12, 9).scale(1, 1.18, 1), cols[(i + (seed | 0)) % 5], x, y, z], [C(0.0025, 0.0025, y - 0.75, 4), 0xeeeeee, x / 2, (y + 0.6) / 2, z / 2, z / 2.4, 0, -x / 2.4]]; }).flat()); }
export function fish() {   // in Tuesday's paper, both ends out of it
  const g = new THREE.Group(), silver = 0xa9bac2; g.add(solid([[C(0.085, 0.07, 0.42, 10).scale(1, 1, 0.75), 0xe6e2d6, 0, 0, 0], [B(0.1, 0.3, 0.004), 0xbdb9ad, 0.02, 0, 0.064], [S(0.062, 12, 9).scale(0.85, 1.7, 0.75), silver, 0, 0.27, 0], [S(0.012, 8, 6), 0xf4f1e0, 0.046, 0.31, 0.012], [S(0.012, 8, 6), 0xf4f1e0, -0.046, 0.31, 0.012], [S(0.007, 6, 5), 0x111111, 0.054, 0.312, 0.014], [S(0.007, 6, 5), 0x111111, -0.054, 0.312, 0.014], [C(0.03, 0.05, 0.14, 8), silver, 0, -0.26, 0], [new THREE.CylinderGeometry(0.005, 0.13, 0.13, 3).scale(1, 1, 0.12), 0x7f939c, 0, -0.36, 0]])); return g;
}
export const theRing = () => { const g = solid([[new THREE.TorusGeometry(0.0105, 0.0022, 8, 22), 0xe0b64a, 0, 0, 0], [new THREE.OctahedronGeometry(0.0045, 0), 0xeaf6ff, 0, 0.0145, 0]]); return g; };
// A cat that walks after you. step(dt, how fast, the time).
export function cat(coat) {
  const c = catProp(coat), q = { sit: 1, phase: Math.random() * 6, swing: 0, headYaw: 0, headDown: 0, tail: 0, bound: 0, pitch: 0, lie: 0 };
  return { root: c.root, q, step(dt, speed = 0, t = 0) { q.phase += dt * Math.min(speed, 5) * 6; const to = speed > 0.05 || q.lie > 0 ? 0 : 1; q.sit += (to - q.sit) * Math.min(1, dt * 7); q.swing += ((speed > 0.05 ? Math.min(0.8, 0.32 + speed * 0.12) : 0) - q.swing) * Math.min(1, dt * 9); q.tail = 0.5 * Math.sin(t * 1.7 + q.phase * 0.02); c.pose(q); } };
}

// ---- Under the bike ----
// The Simplex, in its two halves: a is what the bolt goes through, z the cage with its two wheels. And the SunTour, on a claw that hangs from the axle.
const wheel = (y, z, r = 0.02) => [C(r, r, 0.007, 12).rotateZ(PI / 2), 0x26262a, 0, y, z], black = 0x1d1d20, bright = 0xc6c9cb;
export const simplex = () => ({ a: solid([[B(0.028, 0.05, 0.03), black, 0, 0, 0], [C(0.008, 0.008, 0.04, 8).rotateZ(PI / 2), bright, 0, 0.018, 0], [B(0.02, 0.05, 0.014), black, -0.008, -0.035, 0.012, 0.35]]), z: solid([[B(0.02, 0.045, 0.026), black, 0, 0, 0], [B(0.004, 0.12, 0.02), bright, 0.008, -0.06, 0.01, 0.2], [B(0.004, 0.12, 0.02), bright, -0.004, -0.06, 0.01, 0.2], wheel(-0.03, 0.012), wheel(-0.105, 0)]) });
export const suntour = () => solid([[B(0.006, 0.05, 0.034), bright, 0.006, 0.045, 0], [C(0.012, 0.012, 0.012, 12).rotateZ(PI / 2), 0xe9ebec, 0.012, 0.02, 0], [B(0.024, 0.055, 0.012), bright, 0.012, -0.012, 0.018, 0.5], [B(0.024, 0.055, 0.012), bright, 0.012, -0.018, -0.002, 0.5], [B(0.026, 0.026, 0.026), bright, 0.01, -0.045, 0.026], [B(0.004, 0.16, 0.026), bright, 0.018, -0.12, 0.012, 0.16], [B(0.004, 0.16, 0.026), bright, 0.004, -0.12, 0.012, 0.16], wheel(-0.065, 0.024), wheel(-0.18, 0)].map(([g, c, x = 0, ...r]) => [g, c, x + (r[0] < -0.06 && c === 0x26262a ? 0.011 : 0), ...r]));
export const cigars = () => solid([[B(0.26, 0.012, 0.18), 0x8a5a30, 0, 0.006, 0], [B(0.26, 0.055, 0.01), 0x9a6a3c, 0, 0.03, 0.085], [B(0.26, 0.055, 0.01), 0x9a6a3c, 0, 0.03, -0.085], [B(0.01, 0.055, 0.18), 0x9a6a3c, 0.125, 0.03, 0], [B(0.01, 0.055, 0.18), 0x9a6a3c, -0.125, 0.03, 0], ...Array.from({ length: 16 }, (_, i) => [[C(0.012, 0.012, 0.03, 8), B(0.03, 0.012, 0.02), C(0.018, 0.018, 0.008, 10)][i % 3], [0x9fa4a8, 0x55585c, 0xc6c9cb][i % 3], 0.09 * Math.sin(i * 2.4), 0.022 + 0.006 * (i % 3), 0.055 * Math.cos(i * 1.7), i, i * 2, 0])]);
export const wrench = (len = 0.17) => solid([[B(0.016, len, 0.005), 0xa9adb0, 0, 0, 0], [C(0.017, 0.017, 0.006, 8).rotateX(PI / 2), 0xa9adb0, 0, len / 2, 0], [C(0.015, 0.015, 0.006, 8).rotateX(PI / 2), 0xa9adb0, 0, -len / 2, 0]]);
export const key = () => solid([[C(0.013, 0.013, 0.0035, 14).rotateX(PI / 2), 0xc9a24a, 0, 0.026, 0], [B(0.006, 0.05, 0.003), 0xc9a24a, 0, -0.008, 0], [B(0.012, 0.005, 0.003), 0xc9a24a, 0.004, -0.024, 0], [B(0.01, 0.004, 0.003), 0xc9a24a, 0.004, -0.015, 0]]);
export function slip(lines, w = 0.15, h = 0.2) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 640; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  m.draw = signed => { x.fillStyle = '#f5e9b0'; x.fillRect(0, 0, 480, 640); x.fillStyle = '#26324a'; x.textAlign = 'center'; x.font = '700 40px Georgia, serif'; x.fillText('FOUR CORNERS', 240, 70); x.fillText('COURIER', 240, 116); x.textAlign = 'left'; x.strokeStyle = '#26324a'; x.lineWidth = 3; x.strokeRect(30, 150, 420, 300); x.font = '400 42px "Bradley Hand","Segoe Script","Comic Sans MS",cursive'; lines.forEach((l, i) => x.fillText(l, 52, 212 + i * 62)); x.font = '400 26px Georgia, serif'; x.fillText('RECEIVED BY', 40, 500); x.beginPath(); x.moveTo(40, 590); x.lineTo(440, 590); x.stroke(); if (signed) { x.beginPath(); x.lineWidth = 5; x.strokeStyle = '#1b2f7a'; x.moveTo(70, 575); for (let i = 1; i <= 60 * signed; i++) x.lineTo(70 + i * 5.2, 566 - 26 * Math.sin(i * 0.9) * (1 - i / 80) - (i < 8 ? 22 : 0)); x.stroke(); } t.needsUpdate = true; };
  m.draw(0); return m;
}

// ---- The church inside, drawn to stand in the church that is there: its door is at +z, the aisle runs to -z. ----
export function church({ w = 9.4, d = 15.4, h = 7.4 } = {}) {
  const x = w / 2, z = d / 2, wall = 0xf0e8d6, wood = 0x7a4e2c, g = solid([[B(w, 0.05, d), 0x9a6f45, 0, 0.03, 0], [B(1.5, 0.012, d - 2.6), 0x8e2b34, 0, 0.062, 1.2], [B(0.1, h, d), wall, x, h / 2, 0], [B(0.1, h, d), wall, -x, h / 2, 0], [B(w, h, 0.1), wall, 0, h / 2, -z], [B(w, 0.1, d), 0xe2d6bd, 0, h, 0], [B((w - 1.8) / 2, h, 0.1), wall, x / 2 + 0.45, h / 2, z], [B((w - 1.8) / 2, h, 0.1), wall, -x / 2 - 0.45, h / 2, z], [B(1.8, h - 2.7, 0.1), wall, 0, 2.7 + (h - 2.7) / 2, z],
    [B(5, 0.18, 2.6), 0x8a5f38, 0, 0.12, -z + 1.4], [B(1.7, 0.9, 0.7), wood, 0, 0.66, -z + 0.8], [B(1.76, 0.03, 0.76), 0xfaf6ea, 0, 1.12, -z + 0.8], [B(0.08, 1.5, 0.08), 0xc9a24a, 0, 3.4, -z + 0.12], [B(0.8, 0.08, 0.08), 0xc9a24a, 0, 3.75, -z + 0.12],
    ...[-3, 0, 3].flatMap(q => [[B(w, 0.16, 0.16), wood, 0, h - 0.3, q * 1.7]]), ...Array.from({ length: 6 }, (_, i) => [-1, 1].flatMap(s => { const q = 5.2 - i * 1.6, c = s * 2.75; return [[B(3.4, 0.05, 0.42), wood, c, 0.47, q], [B(3.4, 0.62, 0.05), wood, c, 0.74, q + 0.22], [B(0.06, 0.95, 0.5), wood, c - 1.7, 0.5, q], [B(0.06, 0.95, 0.5), wood, c + 1.7, 0.5, q]]; })).flat(),
    ...[-1, 1].flatMap(s => [0, 1, 2].map(i => [S(0.09, 10, 8), [0xfaf0f0, 0xf0a6b4, 0xfaf0f0][i], s * (1.5 + 0.13 * i), 1.0 + 0.1 * (i % 2), -z + 2.4])), ...[-1, 1].map(s => [C(0.05, 0.09, 0.8, 10), 0xc9a24a, s * 1.63, 0.6, -z + 2.4])]);
  // The windows, lit from outside.
  const glass = (cols, px, pz, r) => { cols.forEach((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.62), new THREE.MeshBasicMaterial({ color: c })); m.position.set(px + (r ? 0 : (i % 2 - 0.5) * 0.45), 2.4 + (i >> 1) * 0.66, pz + (r ? (i % 2 - 0.5) * 0.45 : 0)); m.rotation.y = r; g.add(m); }); };
  for (const s of [-1, 1]) for (const q of [-4.4, 0, 4.4]) glass([0xd8a23a, 0x6f9ec0, 0xb8443a, 0xe8d28a, 0x5f8f6a, 0xd8a23a].map((c, i, a) => a[(i + q + 6 | 0) % 6]), s * (x - 0.07), q, -s * PI / 2);
  g.traverse(o => { o.castShadow = false; }); return g;
}
// For the bride, over her own clothes: a skirt to the ground and a veil.
export const gown = () => solid([[C(0.17, 0.52, 0.98, 18), 0xfbf8f0, 0, 0.52, 0.0], [C(0.175, 0.19, 0.2, 16), 0xfbf8f0, 0, 1.06, 0], [new THREE.SphereGeometry(0.15, 12, 8, 0, PI * 2, 0, PI * 0.45), 0xfdfbf6, 0, 1.56, -0.03], [C(0.13, 0.3, 0.62, 14, 1, true).scale(1, 1, 0.3), 0xfdfbf6, 0, 1.27, -0.17, 0.14]]);
export const collar = () => solid([[B(0.07, 0.035, 0.012), 0xffffff, 0, 1.45, 0.075]]);
// A room under somebody's house, open on the side you look in from: brick, a bulb, a boiler, a bed.
export function cellar() {
  const g = solid([[B(5, 0.06, 5), 0x6f6a62, 0, -0.03, 0], [B(5, 2.5, 0.1), 0x7a665c, 0, 1.25, -1.9], [B(0.1, 2.5, 5), 0x6e5b52, -2.2, 1.25, 0.4], [B(0.1, 2.5, 5), 0x6e5b52, 2.2, 1.25, 0.4], [B(5, 0.1, 5), 0x4f3a28, 0, 2.45, 0], ...[-1.6, -0.5, 0.6, 1.7].map(z => [B(5, 0.18, 0.09), 0x5f4630, 0, 2.3, z - 0.4]), [B(5, 2.5, 0.1), 0x7a665c, 0, 1.25, 2.45],
    ...Array.from({ length: 9 }, (_, i) => [B(4.4, 0.012, 0.012), 0x5a4a43, 0, 0.25 + i * 0.25, -1.845]), [C(0.36, 0.36, 1.5, 16), 0x4f5a5c, -1.65, 0.75, -1.4], [C(0.05, 0.05, 1.2, 8), 0x9a6a3c, -1.65, 1.9, -1.4], [B(0.95, 0.3, 1.9), 0x4a3524, 1.55, 0.2, -0.7], [B(0.9, 0.16, 1.85), 0x7f8f9f, 1.55, 0.42, -0.7], [B(0.6, 0.1, 0.34), 0xeae4d4, 1.55, 0.53, -1.42], [C(0.006, 0.006, 0.5, 6), 0x1d1d1f, 0, 2.15, -0.3]]);
  const bulb = new THREE.Mesh(S(0.045, 12, 9), new THREE.MeshBasicMaterial({ color: 0xffe6ae })); bulb.position.set(0, 1.87, -0.3); g.add(bulb);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), new THREE.MeshBasicMaterial({ color: 0x24344c })); pane.position.set(0.5, 2.0, -1.84); g.add(pane, solid([[B(0.76, 0.04, 0.03), 0xd8cdb8, 0.5, 2.16, -1.83], [B(0.76, 0.04, 0.03), 0xd8cdb8, 0.5, 1.84, -1.83], [B(0.03, 0.32, 0.03), 0xd8cdb8, 0.5, 2, -1.83]]));
  g.traverse(o => { o.castShadow = false; }); return g;
}
