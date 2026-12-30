// What Slack Line looks like (slackline.js says where it all is): huts on stilts with boats for roofs, bobbers for lamps, a square with a hole in it. Nearly all of it is one mesh.
// The town's group stands at its own [u, deck, v]: x is east, y up from the boards, z toward the shore, so a spot (u, v) is (u, 0, -v).
import * as THREE from 'three';
import { roomGlass } from './hygge.js';
import { bakeFlat } from './partMesh.js';
import { SLACK, RAMP, DECKS, HOLE, HUTS, HOMES, SMOKEHOUSE, EAVE, KEEL, FOLK, SEATS, SPOTS, LEAN, BASKETS, RODS } from './slackline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), lam = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
const WHITE = 0xf3ead6, WOOD = 0xa9895f, DARKWOOD = 0x6b5236, IRON = 0x34393d, RED = 0xd23b2a, ROPE = 0xd8cba6, WATER = 0x2c6470;
export const put = (g, geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
export const box = (g, w, h, d, color, x, y, z, rx, ry, rz) => put(g, new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
export const tube = (g, r0, r1, h, color, x, y, z, n = 8) => put(g, new THREE.CylinderGeometry(r0, r1, h, n), color, x, y, z);
export const rod = (g, a, b, r, color, n = 5, r1 = r) => { const d = V(...b).sub(V(...a)), m = put(g, new THREE.CylinderGeometry(r1, r, d.length(), n), color); m.position.copy(V(...a)).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
export const group = (g, x = 0, y = 0, z = 0, ry = 0) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q; };
const tri = (g, list, color) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3)); geo.computeVertexNormals(); return put(g, geo, color); };
const quad = (out, a, b, c, d) => out.push(a, b, c, a, c, d);
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();

// ---- A boat upside down: gunwales at y 0, its keel `h` up, `l` long from the transom at -z to the bow at +z. Painted as a boat is: a rail, topsides, a line, and the bottom. ----
const RING = [0, 0.13, 0.52, 0.6, 1];                    // how far up from rail to keel each colour ends
function boat(g, w, l, h, top, keel, inside = 0x8a6f4c, roof = true) {
  const n = 12, half = t => w / 2 * (t < 0.55 ? 0.9 + 0.1 * Math.sin(t / 0.55 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2.4))), high = t => h * (0.9 + 0.1 * Math.sin(t * Math.PI)) * (t > 0.86 ? 1 - 0.22 * ((t - 0.86) / 0.14) ** 2 : 1);
  const p = (t, k, s, y0 = 0) => { const a = k * Math.PI / 2; return [s * half(t) * Math.cos(a) ** 0.72, y0 + high(t) * Math.sin(a) ** 0.86, -l / 2 + l * t]; };
  const paint = [WHITE, top, WHITE, keel];
  for (let c = 0; c < 4; c++) { const out = [], rows = c === 1 ? [RING[1], 0.32, RING[2]] : c === 3 ? [RING[3], 0.8, 1] : [RING[c], RING[c + 1]];
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = p(i / n, rows[r], s), b = p((i + 1) / n, rows[r], s), d = p((i + 1) / n, rows[r + 1], s), e = p(i / n, rows[r + 1], s); s > 0 ? quad(out, a, e, d, b) : quad(out, a, b, d, e); }
    tri(g, out, paint[c]); }
  const cap = []; for (const [k0, k1] of [[0.56, 0.78], [0.78, 1]]) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const f = q => [q[0] * 1.03, q[1] + 0.07, q[2]], a = f(p(i / n, k0, s)), b = f(p((i + 1) / n, k0, s)), d = f(p((i + 1) / n, k1, s)), e = f(p(i / n, k1, s)); s > 0 ? quad(cap, a, e, d, b) : quad(cap, a, b, d, e); }
  if (roof) { const m = matrixOf(g); snows.push(cap.map(q => V(...q).applyMatrix4(m).toArray())); }
  const under = [], back = [];                            // seen from inside, and the transom
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const [k0, k1] of [[0, 0.5], [0.5, 1]]) { const f = q => [q[0] * 0.97, q[1] - 0.05, q[2]], a = f(p(i / n, k0, s)), b = f(p((i + 1) / n, k0, s)), d = f(p((i + 1) / n, k1, s)), e = f(p(i / n, k1, s)); s > 0 ? quad(under, a, b, d, e) : quad(under, a, e, d, b); }
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const f = q => [q[0] * 0.97, q[1] - 0.05, q[2]], a = p(i / n, 0, s), b = p((i + 1) / n, 0, s); s > 0 ? quad(under, a, b, f(b), f(a)) : quad(under, a, f(a), f(b), b); }      // the rail's own underside: with the lake gone you look up at it, and saw sky between the two
  tri(g, under, inside);
  const ks = [0, 0.25, 0.5, 0.75, 1]; for (let i = 0; i < 4; i++) { const a = p(0, ks[i], 1), b = p(0, ks[i], -1), d = p(0, ks[i + 1], -1), e = p(0, ks[i + 1], 1); quad(back, a, b, d, e); } tri(g, back, shade(top, 0.9));
  box(g, 0.1, 0.16, l * 0.9, WOOD, 0, h * 0.97 + 0.04, -l * 0.04); for (const s of [-1, 1]) box(g, 0.07, 0.07, l * 0.62, shade(top, 0.75), s * w * 0.41, h * 0.36, -l * 0.16, 0, 0, s * 0.5);
}

// The signs, all on one sheet of canvas, so all of them are one mesh.
export function sheet() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), geos = []; let row = 0; const R = 64;
  const css = n => `#${new THREE.Color(n).getHexString()}`;
  return {
    add(text, under, ink, on, w, h, x, y, z, ry = 0, rx = 0, rz = 0, both = false) {
      const hi = Math.min(2 * R, Math.max(R, Math.round(S * 0.5 * h / w / R) * R)), wide = Math.min(S, Math.round(hi * w / h)), top = row; row += hi;
      q.fillStyle = css(on); q.fillRect(0, top, wide, hi); q.fillStyle = css(ink); q.textAlign = 'center'; q.textBaseline = 'middle';
      q.font = `700 ${Math.round(hi * (under ? 0.46 : 0.62))}px Georgia, serif`; q.fillText(text, wide / 2, top + hi * (under ? 0.4 : 0.54), wide * 0.9);
      if (under) { q.font = `italic 400 ${Math.round(hi * 0.22)}px Georgia, serif`; q.fillText(under, wide / 2, top + hi * 0.78, wide * 0.9); }
      q.strokeStyle = css(ink); q.lineWidth = 2; q.strokeRect(5, top + 5, wide - 10, hi - 10);
      for (const back of both ? [0, 1] : [0]) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * wide / S, 1 - (top + (1 - uv.getY(i)) * hi) / S); g.translate(0, 0, 0.03); g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry + back * Math.PI, rz, 'YXZ')), V(1, 1, 1))); geos.push(g); }
    },
    mesh() {
      const pos = [], nor = [], uvs = []; for (const g of geos) { const n = g.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); uvs.push(...n.attributes.uv.array); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (row > S) console.error('the signs do not fit their sheet'); return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t }));
    },
  };
}

// Things that shine at night, one mesh a kind, its colour changed as it gets dark: `glass` is dark by day, `bulbs` are the bobbers.
const glass = [], bulbs = [], pools = [], wires = [], glows = [], snows = [];
const pane = (m, x, y, z, r, ry) => { const g = new THREE.CircleGeometry(r, 12); g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)).applyMatrix4(m); glass.push(g); };
const pool = (u, v, r, y = 0.035) => pools.push([u, y, -v, r]);

const FRAME = (g, H) => group(g, H.u, 0, -H.v, H.a);
const matrixOf = q => { q.updateMatrixWorld(true); const m = q.matrixWorld.clone(); let p = q; while (p.parent) p = p.parent; return m; };

function porthole(q, x, y, z, ry, r = 0.34) { put(q, new THREE.TorusGeometry(r, 0.06, 5, 14), 0xc99a3a, x, y, z, 0, ry); pane(matrixOf(q), x + 0.012 * Math.sin(ry), y, z + 0.012 * Math.cos(ry), r, ry); }
// A wall of upright boards, `w` wide, from the floor to the eave; each a touch its own shade.
function wall(q, w, x, z, ry, color, h = EAVE) { const n = Math.max(1, Math.round(w / 0.42)), s = Math.sin(ry), c = Math.cos(ry); for (let i = 0; i < n; i++) { const a = -w / 2 + (i + 0.5) * w / n; box(q, w / n - 0.015, h, 0.12, shade(color, 0.93 + 0.12 * hash(i * 3.1 + w + x * 7)), x + a * c, h / 2, z - a * s, 0, ry); } box(q, w, 0.16, 0.16, WHITE, x, 0.08, z, 0, ry); }
// What fills the front between the top of the walls and the boat: half an oval.
function gable(q, w, z, color) { const out = [], n = 10; for (let i = 0; i < n; i++) { const f = k => { const a = k / n * Math.PI; return [Math.cos(a) * w / 2 * 0.94, EAVE + Math.sin(a) ** 0.86 * KEEL * 0.9, z]; }; const a = f(i), b = f(i + 1); out.push([0, EAVE, z], a, b, [0, EAVE, z - 0.02], b, a); } tri(q, out, color); }
function stove(q, x, z, y = EAVE) { rod(q, [x, y, z], [x, y + 1.5, z], 0.11, IRON, 7); rod(q, [x, y + 1.45, z], [x + 0.28, y + 1.95, z], 0.11, IRON, 7); rod(q, [x + 0.27, y + 1.9, z], [x + 0.2, y + 2.6, z], 0.11, IRON, 7); put(q, new THREE.ConeGeometry(0.24, 0.18, 8), IRON, x + 0.2, y + 2.78, z); return [x + 0.2, y + 2.9, z]; }
// The hole in a hut's floor, its curb, and a rod over it that nobody is holding, with a bell on.
function hole(q, H) { const x = H.w / 2 - 1, z = H.d / 2 - 1.5; for (const [a, b, w, d] of [[0, 0.44, 0.95, 0.09], [0, -0.44, 0.95, 0.09], [0.44, 0, 0.09, 0.95], [-0.44, 0, 0.09, 0.95]]) box(q, w, 0.45, d, WOOD, x + a, 0.225, z + b); box(q, 0.82, 0.02, 0.82, WATER, x, 0.06, z); rod(q, [x + 0.42, 0.45, z - 0.75], [x + 0.1, 1.75, z - 0.05], 0.02, DARKWOOD, 5, 0.008); rod(q, [x + 0.1, 1.75, z - 0.05], [x, 0.1, z], 0.004, WHITE, 3); put(q, new THREE.SphereGeometry(0.05, 6, 5), 0xc99a3a, x + 0.12, 1.66, z - 0.1); put(q, new THREE.SphereGeometry(0.06, 6, 5), RED, x, 0.12, z); }

function hut(g, H, signs) {
  const q = FRAME(g, H), { w, d } = H, side = (w - H.door) / 2;
  wall(q, w, 0, -d / 2, 0, H.wall); for (const s of [-1, 1]) { wall(q, d, s * w / 2, 0, Math.PI / 2, H.wall); wall(q, side, s * (w / 2 - side / 2), d / 2, 0, H.wall); tube(q, 0.09, 0.09, EAVE, WHITE, s * H.door / 2, EAVE / 2, d / 2 + 0.05, 7); porthole(q, s * (w / 2 + 0.07), 1.55, -0.3, s * Math.PI / 2); }
  box(q, w, 0.14, 0.2, WHITE, 0, EAVE - 0.02, d / 2); for (const s of [-1, 1]) gable(q, w, s * (d / 2 - 0.02), shade(H.wall, 1.02)); porthole(q, 0, EAVE + 1.02, d / 2 + 0.04, 0, 0.27);
  const r = group(q, 0, EAVE + 0.02, 0.85); boat(r, w + 0.9, d + 2.9, KEEL, H.top, H.keel);
  // Its name on a board across the bow, where it is read from the square.
  if (H.sign) { const wide = Math.min(w - 0.4, 1.2 + H.sign.length * 0.2), z = d / 2 + 2.42, p = V(0, EAVE + 0.3, z + 0.03).applyMatrix4(matrixOf(q)); box(q, wide + 0.12, 0.8, 0.07, WOOD, 0, EAVE + 0.3, z); signs.add(H.sign, H.under, H.top === WHITE ? 0x8f2f2a : H.top, 0xfaf3e0, wide, 0.7, p.x, p.y, p.z, H.a); }
  if (!H.tower) stove(q, -w / 2 + 0.9, -d / 2 + 0.9, EAVE + 0.6);
  if (H.counter) { box(q, 3.2, 0.95, 0.5, shade(H.wall, 0.8), 0, 0.475, -d / 2 + 1.75); box(q, 3.4, 0.07, 0.66, WOOD, 0, 0.985, -d / 2 + 1.75); for (const y of [1.5, 2.0]) box(q, w - 1.2, 0.05, 0.3, WOOD, 0, y, -d / 2 + 0.24); }
  if (H.id !== 'museum' && H.id !== 'plumb') hole(q, H);
  { const m = matrixOf(q), c = V(0, 1.5, -d / 2 + 0.62).applyMatrix4(m); glows.push([c.x, c.y, c.z, H.a, w * 0.62]); const b = V(0, 2.42, 0.2).applyMatrix4(m); if (H.id !== 'plumb') bulbs.push(b.toArray()); }
  pool(H.u + Math.sin(H.a) * (d / 2 + 0.6), H.v - Math.cos(H.a) * (d / 2 + 0.6), 2.6); pool(H.u, H.v, 2.4, 0.03);
  return q;
}
// A fish of flat pieces: l long, head at +x.
function fish(g, l, h, color, belly, { tail = true, head = true, thick = 0.4 } = {}) {
  const body = [[-0.5, 0], [-0.34, 0.2], [-0.08, 0.43], [0.2, 0.44], [0.4, 0.26], [0.5, 0.03], [0.4, -0.18], [0.2, -0.4], [-0.08, -0.4], [-0.34, -0.18]].map(([x, y]) => [x * l, y * h]);
  const out = [], under = []; const n = body.length; for (let i = 0; i < n; i++) { const a = body[i], b = body[(i + 1) % n], dst = (a[1] + b[1]) / 2 < -0.05 * h ? under : out; for (const s of [-1, 1]) s > 0 ? dst.push([a[0], a[1], 0], [0, 0, thick / 2 * h], [b[0], b[1], 0]) : dst.push([a[0], a[1], 0], [b[0], b[1], 0], [0, 0, -thick / 2 * h]); }
  tri(g, out, color); tri(g, under, belly);
  if (tail) { const t = []; for (const s of [-1, 1]) { const a = [-0.47 * l, 0, 0], b = [-0.72 * l, s * 0.42 * h, 0], c = [-0.6 * l, 0, 0]; t.push(a, b, c, a, c, b); } tri(g, t, shade(color, 0.8)); }
  const f = []; const a = [-0.18 * l, 0.36 * h, 0], b = [0.12 * l, 0.42 * h, 0], c = [-0.14 * l, 0.68 * h, 0]; f.push(a, b, c, a, c, b); tri(g, f, shade(color, 0.8));
  if (head) for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(0.05 * h + 0.012, 7, 5), WHITE, 0.36 * l, 0.08 * h, s * thick * h * 0.15); put(g, new THREE.SphereGeometry(0.03 * h + 0.008, 6, 4), 0x14181a, 0.367 * l, 0.08 * h, s * (thick * h * 0.15 + 0.03 * h)); }
}
const bobber = (g, x, y, z, r, tilt = 0) => { const q = group(g, x, y, z); q.rotation.z = tilt; put(q, new THREE.SphereGeometry(r, 10, 5, 0, 7, 0, Math.PI / 2), RED); put(q, new THREE.SphereGeometry(r, 10, 5, 0, 7, Math.PI / 2, Math.PI / 2), WHITE); tube(q, r * 1.01, r * 1.01, r * 0.14, 0x1f2a30, 0, 0, 0, 10); rod(q, [0, r * 0.9, 0], [0, r * 1.7, 0], r * 0.12, RED, 5); rod(q, [0, -r * 0.9, 0], [0, -r * 1.4, 0], r * 0.1, WHITE, 5); return q; };
// A string of bobbers from a to b, sagging. Each is a lamp.
function string(a, b, n, sag = 0.7) { let was = a; for (let i = 1; i <= n + 1; i++) { const k = i / (n + 1), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]; wires.push(...was, ...p); was = p; if (i <= n) bulbs.push([p[0], p[1] - 0.16, p[2]]); } }

export const merge = list => { const pos = []; for (const g of list) pos.push(...(g.index ? g.toNonIndexed() : g).attributes.position.array); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return o; };

function decks(g) {
  const Y = -0.03; let n = 0;
  const lay = ([u0, u1, v0, v1], along) => {              // boards across the short way, or as told
    const across = along ?? (u1 - u0) <= (v1 - v0), long = across ? v1 - v0 : u1 - u0, wide = across ? u1 - u0 : v1 - v0, rows = Math.max(1, Math.round(long / 0.34)), parts = Math.max(1, Math.round(wide / 6));
    for (let i = 0; i < rows; i++) for (let k = 0; k < parts; k++) { n++; const a = (i + 0.5) * long / rows, b = (k + 0.5) * wide / parts, l = wide / parts - 0.012, t = long / rows - 0.022, c = shade([0xb39a72, 0xa88f68, 0xbda57d, 0xa2875f][Math.floor(hash(n) * 4)], 0.94 + 0.1 * hash(n + 9)); across ? box(g, l, 0.06, t, c, u0 + b, Y, -(v0 + a)) : box(g, t, 0.06, l, c, u0 + a, Y, -(v0 + b)); }
  };
  for (const d of Object.values(DECKS)) lay(d);
  const [u0, u1, v0, v1] = RAMP, up = SLACK.foot - SLACK.y, r = Math.round((v1 - v0) / 0.34); for (let i = 0; i < r; i++) { const k = (i + 0.5) / r; box(g, u1 - u0, 0.06, (v1 - v0) / r - 0.02, shade(0xb39a72, 0.92 + 0.12 * hash(i)), 0, Y + up * (1 - k), -(v0 + (v1 - v0) * k), Math.atan2(up, v1 - v0)); }
  for (let i = 0; i < 7; i++) box(g, 2.6 - 0.2 * (i % 3), 0.07, 0.5, shade(0xa88f68, 0.8 + 0.1 * hash(i)), 0.15 * (i % 2), up - 0.02 + 0.0, 5.7 + i * 0.95, 0, 0.05 * (i % 3 - 1));      // boards laid on the grass, on the way to it
  // Beams along the edges and piles under them.
  const edge = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = -(a[1] + b[1]) / 2, along = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); box(g, along ? l : 0.1, 0.2, along ? 0.1 : l, DARKWOOD, x, -0.14, z); const m = Math.max(1, Math.round(l / 3.6)); for (let i = 0; i <= m; i++) { const u = a[0] + (b[0] - a[0]) * i / m, v = a[1] + (b[1] - a[1]) * i / m; tube(g, 0.12, 0.14, 2.6, 0x5d4a34, u, -1.35, -v, 6); } };
  const inside = (u, v, me) => Object.values(DECKS).some(d => d !== me && u > d[0] && u < d[1] && v > d[2] && v < d[3]);
  for (const d of Object.values(DECKS)) { if (d === DECKS.board) continue; const [a, b, c, e] = d; for (const [p, q, nu, nv] of [[[a, c], [b, c], 0, -1], [[a, e], [b, e], 0, 1], [[a, c], [a, e], -1, 0], [[b, c], [b, e], 1, 0]]) if (!inside((p[0] + q[0]) / 2 + nu * 0.3, (p[1] + q[1]) / 2 + nv * 0.3, d)) edge(p, q); }
}

function square(g, signs) {
  // The rail of the hole: a low rope from bollard to bollard at its corners only, and the five's boxes, buckets and rods.
  for (const [u, v] of [[HOLE[0], HOLE[2]], [HOLE[1], HOLE[2]], [HOLE[0], HOLE[3]], [HOLE[1], HOLE[3]]]) { tube(g, 0.16, 0.18, 0.75, DARKWOOD, u, 0.36, -v); tube(g, 0.2, 0.2, 0.08, WHITE, u, 0.76, -v); }
  ['casper', 'tunde', 'enid', 'edda', 'zelda'].forEach((id, i) => {
    const [u, v, a] = FOLK[id].at, q = group(g, u, 0, -v, a), l = FOLK[id].rod, c = [0x6f94b0, 0xd9b93a, 0x9fcbb6, 0xb8432f, 0xf2c667][i];
    box(q, 1.0, 0.4, 0.38, c, 0, 0.22, -0.02); box(q, 1.06, 0.05, 0.44, WHITE, 0, 0.44, -0.02);
    tube(q, 0.15, 0.12, 0.26, IRON, 0.75, 0.13, 0.15); rod(q, [0.1, 0.72, 0.42], [0.22, 1.5, l], 0.016, [0x2f3b45, 0x7a4a2a][i % 2], 5, 0.006); put(q, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), IRON, 0.1, 0.72, 0.52, 0, 0, Math.PI / 2);
  });
  for (const [u, v, a] of SEATS) { const q = group(g, u, 0, -v, a); box(q, 1.8, 0.07, 0.42, WOOD, 0, 0.5, 0); box(q, 1.8, 0.34, 0.06, WOOD, 0, 0.86, -0.22, -0.14); for (const s of [-1, 1]) box(q, 0.08, 0.5, 0.4, 0x2f6f6a, s * 0.75, 0.25, 0); }
  // Lamp posts, and the strings between them.
  const P = [[-12.4, 16.6], [12.4, 16.6], [12.4, 37.4], [-12.4, 37.4], [-12.4, 27], [12.4, 27], [-1.75, 15.6], [1.75, 15.6], [-3, 38.6], [3, 38.6]], h = 3.7, T = ([u, v]) => [u, h, -v];
  for (const [u, v] of P) { rod(g, [u, 0, -v], [u, h + 0.15, -v], 0.07, WHITE, 7); put(g, new THREE.SphereGeometry(0.1, 7, 5), RED, u, h + 0.2, -v); }
  string(T(P[0]), T(P[6]), 8); string(T(P[7]), T(P[1]), 8); string(T(P[0]), T(P[4]), 8); string(T(P[4]), T(P[3]), 8); string(T(P[1]), T(P[5]), 8); string(T(P[5]), T(P[2]), 8); string(T(P[3]), T(P[8]), 7); string(T(P[9]), T(P[2]), 7); string(T(P[8]), T(P[5]), 12, 1); string(T(P[9]), T(P[4]), 12, 1);
  for (const v of [2, 7, 12]) for (const s of [-1, 1]) { rod(g, [s * 1.72, 0, -v], [s * 1.72, 1.05, -v], 0.05, WHITE, 6); bulbs.push([s * 1.72, 1.2, -v]); }
  for (const v of [46, 53, 60, 67]) { const s = v % 2 ? 1 : -1; rod(g, [s * 1.6, 0, -v], [s * 1.6, 2.2, -v], 0.05, WHITE, 6); bulbs.push([s * 1.6, 2.36, -v]); pool(s * 1.2, v, 1.9); }
  for (const [u, v] of [[-8, 17.8], [8, 17.8], [-8, 34.5], [8, 34.5], [0, 34.4], [-10, 27], [10, 27], [0, 18], [0, 8], [0, 2.5]]) pool(u, v, 3.1);
  // The bait machine, and the landlord's sign.
  { const q = group(g, SPOTS.bait[0], 0, -16.5, Math.PI); box(q, 1.0, 1.9, 0.62, 0xc2452f, 0, 0.95, 0); box(q, 0.74, 0.7, 0.04, 0xf3ead6, 0, 1.2, 0.32); for (let i = 0; i < 6; i++) put(q, new THREE.TorusGeometry(0.06, 0.02, 4, 8, 4), 0xb0705a, -0.22 + 0.22 * (i % 3), 1.05 + 0.3 * Math.floor(i / 3), 0.36, 0, 0, i); box(q, 0.4, 0.16, 0.06, IRON, 0, 0.45, 0.32); put(q, new THREE.SphereGeometry(0.06, 7, 5), 0xf2c667, 0.36, 0.75, 0.34); const m = matrixOf(q), p = V(0, 1.72, 0.32).applyMatrix4(m); signs.add('BAIT', 'live, sort of', WHITE, 0xc2452f, 0.92, 0.3, p.x, p.y, p.z, Math.PI); }
}

function entrance(g, signs) {
  const y = SLACK.foot - SLACK.y - 0.2, tips = [];
  for (const [u, v] of RODS) {                            // two rods as tall as a house, bent over the way in
    const s = Math.sign(u), z = -v; rod(g, [u, y, z], [u, y + 1.5, z], 0.2, 0xb98a55, 10, 0.17); tube(g, 0.21, 0.21, 0.12, 0xc2452f, u, y + 1.55, z, 10); let was = [u, y + 1.5, z];
    put(g, new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14), 0x2f6f6a, u + s * 0.42, y + 1.05, z, 0, 0, Math.PI / 2); put(g, new THREE.CylinderGeometry(0.25, 0.25, 0.36, 12), WHITE, u + s * 0.43, y + 1.05, z, 0, 0, Math.PI / 2); rod(g, [u + s * 0.62, y + 1.05, z], [u + s * 0.7, y + 1.42, z + 0.2], 0.03, IRON);
    for (let i = 1; i <= 7; i++) { const k = i / 7, p = [u - s * (0.1 * k + 2.0 * k ** 3.2), y + 1.5 + 5.4 * k - 0.9 * k ** 3, z]; rod(g, was, p, 0.15 * (1 - k * 0.8) + 0.02, 0x7a3f28, 7, 0.15 * (1 - (k + 0.14) * 0.8) + 0.01); if (i < 7) put(g, new THREE.TorusGeometry(0.12, 0.025, 4, 9), 0xc99a3a, p[0] - s * 0.12, p[1], p[2], Math.PI / 2); was = p; }
    tips.push(was);
  }
  const by = y + 4.05; for (const t of tips) wires.push(...t, t[0] * 3.2, by + 0.45, t[2]); box(g, 3.9, 0.9, 0.08, WHITE, 0, by, 3.2); signs.add('SLACK LINE', 'pop. 14 and a fish', 0x8f2f2a, 0xfaf3e0, 3.7, 0.76, 0, by, 3.22, 0, 0, 0, false); signs.add('GONE FISHING', '', 0x8f2f2a, 0xfaf3e0, 3.7, 0.76, 0, by, 3.18, Math.PI);
}

function postTower(g, H) {                                // a square tower at its back corner, and a rowboat stood on end for a spire
  const q = group(FRAME(g, H), H.w / 2 - 1.1, 0, -H.d / 2 + 1.0), w = 2.1, h = 7.2; for (const s of [-1, 1]) { wall(q, w, 0, s * w / 2, 0, H.wall, 5.6); wall(q, w, s * w / 2, 0, Math.PI / 2, H.wall, 5.6); }
  box(q, w + 0.4, 0.14, w + 0.4, WHITE, 0, 5.65, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) tube(q, 0.09, 0.09, 1.6, WHITE, a * 0.95, 6.45, b * 0.95, 6); box(q, w + 0.4, 0.14, w + 0.4, WHITE, 0, h + 0.1, 0);
  put(q, new THREE.CylinderGeometry(0.16, 0.4, 0.55, 10), 0xc99a3a, 0, 6.55, 0); const r = group(q, 0, h + 1.75, 0.0); r.rotation.x = -Math.PI / 2; const s = group(r, 0, -0.55, 0); boat(s, 1.9, 3.6, 0.95, H.top, H.keel, undefined, false); box(q, 1.5, 3.0, 0.08, 0x8a6f4c, 0, h + 1.5, -0.5);
  for (const f of [0, 1, 2, 3]) porthole(q, Math.sin(f * Math.PI / 2) * (w / 2 + 0.07), 4.4, Math.cos(f * Math.PI / 2) * (w / 2 + 0.07), f * Math.PI / 2, 0.3);
}

function insides(g) {
  const Q = Object.fromEntries(HUTS.map(H => [H.id, H])), F = H => FRAME(g, H);
  { const H = Q.tackle, q = F(H); for (let i = 0; i < 9; i++) rod(q, [-H.w / 2 + 0.25, 0.1, -1.6 + i * 0.4], [-H.w / 2 + 0.5, 2.3, -1.6 + i * 0.4], 0.018, [0x7a3f28, 0x2f3b45, 0x2f6f6a][i % 3], 5, 0.007); for (let i = 0; i < 14; i++) { const p = group(q, -2.1 + 0.32 * i, 1.62 + 0.5 * (i % 2), -H.d / 2 + 0.28); fish(p, 0.22, 0.1, [0xe05a2b, 0x7fae55, 0xf2c230, 0x3f6f94][i % 4], WHITE, { head: false }); } for (let i = 0; i < 4; i++) box(q, 0.42, 0.2, 0.3, [0xc2452f, 0x2f6f6a, 0xf2c667, 0x35506e][i], -1.2 + i * 0.8, 1.12, -H.d / 2 + 1.75); }
  { const H = Q.creel, q = F(H); tube(q, 0.42, 0.34, 0.5, IRON, 0.7, 1.27, -H.d / 2 + 1.75, 12); tube(q, 0.38, 0.38, 0.02, 0xe6b25a, 0.7, 1.5, -H.d / 2 + 1.75, 12); for (let i = 0; i < 12; i++) tube(q, 0.13, 0.08, 0.1, [WHITE, 0x9fcbb6, 0xf0a58a][i % 3], -2.1 + 0.38 * i, 1.58 + 0.5 * (i % 2), -H.d / 2 + 0.26, 9); for (const s of [-1, 0]) { tube(q, 0.2, 0.2, 0.06, 0xc2452f, s * 0.8 - 0.3, 0.62, -H.d / 2 + 2.6, 10); rod(q, [s * 0.8 - 0.3, 0, -H.d / 2 + 2.6], [s * 0.8 - 0.3, 0.6, -H.d / 2 + 2.6], 0.05, IRON); } }
  { const H = Q.post, q = F(H); for (let i = 0; i < 24; i++) { const x = -2.2 + (i % 8) * 0.42, y = 1.32 + Math.floor(i / 8) * 0.42; box(q, 0.4, 0.4, 0.26, 0x8a6f4c, x, y, -H.d / 2 + 0.22); if (hash(i) > 0.35) box(q, 0.28, 0.16, 0.05, [WHITE, 0xe9b7c0, 0x9fcbb6][i % 3], x, y - 0.06, -H.d / 2 + 0.36, 0, 0, 0.12); } for (const [x, y, s, c] of [[-1.1, 1.17, 0.3, 0xc9a26a], [-0.6, 1.12, 0.22, 0xb98a55], [1.1, 1.2, 0.36, 0xc9a26a]]) { box(q, s, s, s, c, x, y, -H.d / 2 + 1.75); box(q, s + 0.01, s + 0.01, 0.03, RED, x, y, -H.d / 2 + 1.75); } }
  { const H = Q.knit, q = F(H); [[-1.9, 0xc2452f], [-1.0, 0x2f6f6a], [-0.1, 0xf2c667], [0.8, 0x4a5f8a]].forEach(([x, c]) => { box(q, 0.5, 0.55, 0.12, c, x, 2.05, -H.d / 2 + 0.36); for (const s of [-1, 1]) box(q, 0.16, 0.5, 0.11, shade(c, 0.9), x + s * 0.33, 2.02, -H.d / 2 + 0.36, 0, 0, s * 0.35); }); for (let i = 0; i < 9; i++) put(q, new THREE.SphereGeometry(0.13, 7, 5), [0xc2452f, 0x9fcbb6, 0xf2c667, 0xe9b7c0][i % 4], -1.3 + 0.32 * i, 1.13, -H.d / 2 + 1.75); const f = group(q, -H.w / 2 + 0.35, 1.7, 0.4, Math.PI / 2); fish(f, 1.7, 0.8, 0xe9b7c0, 0xc2452f, { thick: 0.5 }); }
  // The Museum of the Fish: the front of one and the back of another, and a belt where they meet.
  { const H = Q.museum, q = group(F(H), 0, 1.75, -1.35), l = 4.3; const halves = [group(q, 0.42, 0, 0), group(q, -0.5, -0.05, 0)]; fish(halves[0], l * 0.86, 1.15, 0x5d7f4a, 0xd9d6a4, { tail: false }); fish(halves[1], l * 0.8, 1.35, 0xe0702c, 0xf3dcae, { head: false }); tube(q, 0.62, 0.62, 0.34, 0x2f3b45, 0, 0, 0, 12).scale.set(1, 1, 0.52); q.children.at(-1).rotation.z = Math.PI / 2; box(q, 0.2, 0.26, 0.06, 0xc99a3a, 0, 0.1, 0.36); for (const x of [-1.5, 1.4]) rod(q, [x, 0.3, 0], [x, 1.3, 0], 0.015, IRON); }
  { const [u, v] = SPOTS.fish; for (const s of [-1, 1]) { rod(g, [u + s * 1.9, 0, -v + 0.3], [u + s * 1.9, 0.85, -v + 0.3], 0.05, 0xc99a3a, 6); } for (let i = 0; i < 6; i++) { const a = -1.9 + i * 3.8 / 6, b = a + 3.8 / 6, d = t => 0.82 - 0.3 * (1 - (t / 1.9) ** 2); rod(g, [u + a, d(a), -v + 0.3], [u + b, d(b), -v + 0.3], 0.03, 0x8f2f2a); } }
}

function homes(g) {
  for (const H of [...HOMES, SMOKEHOUSE]) {
    const q = FRAME(g, H), { w, d } = H; for (const s of [-1, 1]) { wall(q, w, 0, s * d / 2, 0, H.wall); wall(q, d, s * w / 2, 0, Math.PI / 2, H.wall); } gable(q, w, d / 2 - 0.02, H.wall); boat(group(q, 0, EAVE + 0.02, 0.4), w + 0.7, d + 1.7, KEEL, H.top, H.keel);
    box(q, 0.95, 1.95, 0.08, H.top, -0.7, 0.98, d / 2 + 0.07); put(q, new THREE.SphereGeometry(0.05, 6, 4), 0xc99a3a, -0.38, 0.95, d / 2 + 0.14); porthole(q, 0.85, 1.5, d / 2 + 0.08, 0, 0.36); porthole(q, 0, EAVE + 0.85, d / 2 + 0.04, 0, 0.24); for (const s of [-1, 1]) porthole(q, s * (w / 2 + 0.08), 1.5, 0, s * Math.PI / 2); H.smoke = stove(q, -w / 2 + 0.8, -d / 2 + 0.9, EAVE + 0.6); pool(H.u + Math.sin(H.a) * (d / 2 + 1), H.v - Math.cos(H.a) * (d / 2 + 1), 2.4);
  }
  // The yard: washing on a line, a rowboat full of beans, and a water tower that is a bobber.
  const L = [[33, 18.5], [38, 18.5]]; for (const [u, v] of L) { rod(g, [u, 0, -v], [u, 2.1, -v], 0.05, WHITE, 6); } wires.push(33, 2.05, -18.5, 38, 2.05, -18.5);
  [0xc2452f, WHITE, 0xf2c667, 0x4a5f8a, 0xe9b7c0].forEach((c, i) => { const k = 0.14 + i * 0.18, q = group(g, 33 + 5 * k, 1.68, -18.5); if (i === 1) fish(q, 0.9, 0.5, c, 0xe9b7c0, { thick: 0.12 }); else { box(q, 0.44, 0.56, 0.05, c, 0, 0, 0); for (const s of [-1, 1]) box(q, 0.13, 0.46, 0.05, shade(c, 0.9), s * 0.28, 0.02, 0, 0, 0, s * 0.3); } });
  { const [u, v] = [35, 31.6]; for (const a of [-1, 1]) for (const b of [-1, 1]) { rod(g, [u + a * 1.1, 0, -v + b * 1.1], [u + a * 0.75, 4.2, -v + b * 0.75], 0.09, 0x5d4a34, 6); rod(g, [u + a * 1.0, 1.2, -v + b * 1.0], [u - a * 0.86, 2.9, -v + b * 0.86], 0.03, IRON); } box(g, 2.3, 0.12, 2.3, DARKWOOD, u, 4.25, -v); bobber(g, u, 5.75, -v, 1.45); }
  { const q = group(g, 34.6, 0.34, -34.9, 0.0); const b = group(q); b.rotation.z = Math.PI; boat(b, 1.1, 2.4, 0.4, 0x2f6f6a, WHITE, 0x4a3524, false); b.visible = true; for (let i = 0; i < 9; i++) { put(q, new THREE.IcosahedronGeometry(0.2, 0), [0x5c9440, 0x6fa84c][i % 2], -0.2 + 0.4 * (i % 2), 0.14, -0.9 + i * 0.2); } q.position.set(39.1 - 3.6, 0.42, -20 + 0.0); }
  // The smokehouse yard: fish on racks.
  for (const r of [23.1, 24.4, 25.7]) { for (const s of [-1, 1]) rod(g, [-36.6 + s * 0.55, 0, -r], [-36.6 + s * 0.55, 1.9, -r], 0.04, DARKWOOD); rod(g, [-37.2, 1.85, -r], [-36.0, 1.85, -r], 0.03, DARKWOOD); for (let i = 0; i < 4; i++) { const q = group(g, -37.0 + i * 0.27, 1.55, -r, Math.PI / 2); q.rotation.z = Math.PI / 2; fish(q, 0.46, 0.18, 0xb5703a, 0xe0a860, { thick: 0.5 }); } }
}

function water(g, signs) {
  // The swimming end: a springboard, a ladder each side, towels, a ring on a post, a striped umbrella, floats on a line.
  const [u0, u1, v0, v1] = DECKS.swim; box(g, 0.6, 0.05, 4.4, 0xf0c25c, 0, 0.03, -79.1); box(g, 0.75, 0.3, 0.2, IRON, 0, -0.1, -77.6);
  for (const [u, s] of [[u0, -1], [u1, 1]]) for (const k of [-0.24, 0.24]) { rod(g, [u + s * 0.12, -1.3, -76 + k], [u + s * 0.12, 0.75, -76 + k], 0.03, 0xc9ced2, 6); rod(g, [u + s * 0.12, 0.75, -76 + k], [u - s * 0.3, 0.75, -76 + k], 0.03, 0xc9ced2, 6); if (k > 0) for (const y of [-1, -0.65, -0.3]) rod(g, [u + s * 0.12, y, -76.24], [u + s * 0.12, y, -75.76], 0.025, 0xc9ced2); }
  { const q = group(g, 4.6, 0, -76.6); for (const s of [-1, 1]) rod(q, [0, 0, s * 0.7], [0, 1.4, s * 0.7], 0.04, WHITE); for (const y of [0.7, 1.35]) rod(q, [0, y, -0.7], [0, y, 0.7], 0.03, WHITE); [0xc2452f, 0xf2c667, 0x2f6f6a].forEach((c, i) => box(q, 0.07, 0.62, 0.36, c, 0, 1.06, -0.45 + i * 0.44)); }
  { const [u, v] = [-3.4, 73.4]; rod(g, [u, 0, -v], [u, 2.5, -v], 0.05, WHITE, 6); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1) / 10 * Math.PI * 2, p = [u + 1.7 * Math.sin(a), 2.15, -v + 1.7 * Math.cos(a)], q = [u + 1.7 * Math.sin(b), 2.15, -v + 1.7 * Math.cos(b)], t = [u, 2.75, -v]; tri(g, [t, p, q, [u, 2.7, -v], q, p], i % 2 ? WHITE : 0xc2452f); } for (const s of [-1, 1]) { box(g, 0.62, 0.08, 1.7, [0x9fcbb6, 0xf0a58a][(s + 1) / 2], u + s * 0.75, 0.3, -v - 0.2, 0, 0.1 * s); box(g, 0.62, 0.08, 0.7, [0x9fcbb6, 0xf0a58a][(s + 1) / 2], u + s * 0.75, 0.5, -v + 0.85, 0.75, 0.1 * s); } }
  rod(g, [4.75, 0, -71], [4.75, 1.5, -71], 0.05, WHITE); put(g, new THREE.TorusGeometry(0.34, 0.09, 6, 14), 0xe8742c, 4.62, 1.25, -71, 0, Math.PI / 2);
  { const W0 = SLACK.wy - SLACK.y + 0.05; for (let i = 0; i < 16; i++) { const a = Math.PI * i / 15; bobber(g, Math.cos(a) * 11, W0, -78 - Math.sin(a) * 8.5, 0.17, 0.4 * Math.sin(i)); } }      // where the boats keep out
  signs.add('DEEP', 'the water is also deep', 0x35506e, 0xfaf3e0, 1.5, 0.5, 0, 0.5, -77.9 + 0.32, 0);
  // Traps and coils along the pier, baskets out over the water.
  for (const [u, v, n] of [[-1.35, 41, 2], [1.35, 44.6, 3], [-1.35, 65.5, 2], [1.35, 68.4, 1]]) for (let i = 0; i < n; i++) { for (const s of [-1, 1]) for (const k of [-1, 1]) rod(g, [u + s * 0.22, i * 0.34, -v + k * 0.4], [u + s * 0.22, i * 0.34 + 0.32, -v + k * 0.4], 0.012, 0xd9b93a, 4); for (const y of [0, 0.32]) { for (const s of [-1, 1]) { rod(g, [u + s * 0.22, i * 0.34 + y, -v - 0.4], [u + s * 0.22, i * 0.34 + y, -v + 0.4], 0.012, 0xd9b93a, 4); rod(g, [u - 0.22, i * 0.34 + y, -v + s * 0.4], [u + 0.22, i * 0.34 + y, -v + s * 0.4], 0.012, 0xd9b93a, 4); } } box(g, 0.4, 0.02, 0.76, 0x8a7a3a, u, i * 0.34 + 0.02, -v); }
  for (const [u, v] of [[-1.3, 49], [24.4, 16.2], [-28, 32.6]]) put(g, new THREE.TorusGeometry(0.2, 0.06, 5, 11), ROPE, u, 0.06, -v, Math.PI / 2);
  for (const B of BASKETS) {
    const z = -B.v, y = B.up; tube(g, 0.42, 0.3, 0.42, 0xb98a55, B.u, y, z, 10); tube(g, 0.37, 0.37, 0.02, 0x4a3524, B.u, y + 0.2, z, 10); put(g, new THREE.TorusGeometry(0.43, 0.045, 5, 14), { red: RED, white: WHITE, blue: 0x3f6f94, boat: 0xf2c667, tower: 0x2f6f6a }[B.id], B.u, y + 0.22, z, Math.PI / 2);
    if (B.id === 'tower') rod(g, [B.u, y - 0.2, z], [35, 4.3, -31.6], 0.05, IRON); else if (B.id !== 'boat') rod(g, [B.u, 0, z], [B.u, y - 0.2, z], 0.05, DARKWOOD, 6);
  }
  { const B = BASKETS.find(b => b.id === 'boat'), q = group(g, B.u, SLACK.wy - SLACK.y + 0.02, -B.v, 0.5); const b = group(q, 0, 0.42, 0); b.rotation.z = Math.PI; boat(b, 1.5, 3.8, 0.55, 0xf2c667, 0x35506e, WOOD, false); rod(q, [0, 0.1, 1.2], [0, 1.9, 1.1], 0.03, WHITE); const a = group(q, 0, 1.7, 1.1); put(a, new THREE.ConeGeometry(0.95, 0.4, 8), 0xe9b7c0, 0, 0.2, 0); }
}

// The heron who owns the place, on a post of its own.
function heron(g) { const [u, v] = SPOTS.landlord, q = group(g, u, 0, -v, -2.4); tube(g, 0.16, 0.2, 1.0, DARKWOOD, u, 0.5, -v); const c = 0x8b9aa5; for (const s of [-0.05, 0.06]) rod(q, [s, 1.0, 0], [s, 1.45, 0], 0.012, 0x6b6a4a, 4); const b = put(q, new THREE.SphereGeometry(0.2, 8, 6), c, 0, 1.62, -0.05, 0.5); b.scale.set(0.8, 0.85, 1.6); rod(q, [0, 1.72, 0.18], [0, 1.95, 0.1], 0.05, 0xd8dde0, 6, 0.04); rod(q, [0, 1.94, 0.1], [0, 2.15, 0.2], 0.04, 0xd8dde0, 6); put(q, new THREE.SphereGeometry(0.065, 7, 5), WHITE, 0, 2.18, 0.22); rod(q, [0, 2.18, 0.26], [0, 2.14, 0.56], 0.022, 0xd9a03a, 5, 0.004); rod(q, [0, 2.22, 0.18], [0, 2.16, -0.02], 0.012, 0x1f2a30, 4); }

// ---- The hut that leans. Its floor's far edge is what it turns about. Inside, all of it was set level long ago with the hut as it was. ----
function leaning(signs) {
  const H = HUTS.find(h => h.id === 'plumb'), g = new THREE.Group(), about = H.u + H.w / 2; g.position.set(about, 0, -H.v); const shell = new THREE.Group(); shell.position.x = -about; shell.position.z = H.v; g.add(shell);
  const mine = { glass: glass.length }; hut(shell, H, { add() {} }); const eye = glass.splice(mine.glass); shell.traverse(o => { o.castShadow = true; }); bakeFlat(shell);
  const own = roomGlass(eye); own.position.set(-about, 0, H.v); g.add(own);
  const s = sheet(); s.add('PLUMB', 'private, but come in', 0x6f7f45, 0xfaf3e0, 2.2, 0.7, H.u - about, EAVE + 0.3, H.d / 2 + 2.45); g.add(s.mesh());
  const r = new THREE.Group(), R = [H.u - about, 0]; r.position.set(R[0], 0, 0); g.add(r); const things = new THREE.Group(); r.add(things); const lift = x => (x) * Math.sin(LEAN.most) ;
  // A table on odd legs, a bed, a shelf of cups, a picture: each level by itself while the hut leans the whole way.
  const level = (x, z, y = 0) => { const q = group(things, x, y, z); q.rotation.z = LEAN.most; return q; };
  { const q = level(-0.2, -1.0); box(q, 1.5, 0.07, 0.8, WOOD, 0, 0.78, 0); for (const [x, l] of [[-0.65, 0.92], [0.65, 0.64]]) for (const z of [-0.3, 0.3]) box(q, 0.07, l, 0.07, DARKWOOD, x, 0.78 - l / 2, z); tube(q, 0.09, 0.07, 0.12, 0xc2452f, -0.35, 0.88, 0.1); tube(q, 0.15, 0.09, 0.08, WHITE, 0.2, 0.86, 0); }
  { const q = level(1.7, -1.5, 0.12); box(q, 1.0, 0.3, 2.0, DARKWOOD, 0, 0.2, 0); box(q, 1.02, 0.16, 1.5, 0xc2452f, 0, 0.42, 0.25); box(q, 0.8, 0.14, 0.4, WHITE, 0, 0.44, -0.75); box(q, 0.16, 0.34, 0.16, WOOD, 0.4, -0.1, 0.8); }
  { const q = level(-1.4, -H.d / 2 + 0.22, 1.5); box(q, 1.5, 0.06, 0.24, WOOD, 0, 0, 0); for (let i = 0; i < 5; i++) tube(q, 0.07, 0.055, 0.12, [WHITE, 0x9fcbb6, 0xf2c667][i % 3], -0.56 + i * 0.28, 0.09, 0); }
  { const q = level(0.9, -H.d / 2 + 0.12, 1.75); box(q, 0.7, 0.5, 0.05, 0xc99a3a, 0, 0, 0); box(q, 0.58, 0.38, 0.06, 0x9fcbe0, 0, 0, 0.005); box(q, 0.58, 0.1, 0.065, 0x35506e, 0, -0.14, 0.005); }
  bakeFlat(things);
  const lamp = new THREE.Group(); lamp.position.set(R[0] - 0.2, EAVE + 1.1, -0.6); rod(lamp, [0, 0, 0], [0, -1.15, 0], 0.01, IRON); put(lamp, new THREE.ConeGeometry(0.26, 0.22, 10), 0x2f6f6a, 0, -1.2, 0); bakeFlat(lamp); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd48a })); bulb.position.y = -1.34; lamp.add(bulb); g.add(lamp);      // a lamp hangs straight whatever the hut does
  // The bollard on the far side.
  return { g, own, lean(k, sway = 0) { const a = -LEAN.most * k + sway; g.rotation.z = a; lamp.rotation.z = -a; g.updateMatrixWorld(true); }, k: 0 };
}

export function slackMesh() {
  glass.length = bulbs.length = pools.length = wires.length = glows.length = snows.length = 0;
  const root = new THREE.Group(), g = new THREE.Group(), signs = sheet(); root.position.set(SLACK.x, SLACK.y, SLACK.z); root.add(g);
  // Built standing at nothing, so that what is worked out on the way (portholes, signs) is in the town's own frame.
  decks(g); for (const H of HUTS) if (H.id !== 'plumb') hut(g, H, signs); postTower(g, HUTS.find(h => h.id === 'post')); insides(g); square(g, signs); entrance(g, signs); homes(g); water(g, signs); heron(g);
  { const [u, v] = SPOTS.bollard; tube(g, 0.15, 0.2, 0.9, 0x2f3b45, u, 0.45, -v); tube(g, 0.24, 0.24, 0.1, 0xc99a3a, u, 0.9, -v); }
  const flat = snows.length, plumb = leaning(signs), hers = snows.splice(flat);      // the snow on hers leans with it
  pool(7.7, 37.4, 2.4);
  // The casting stand: a rail with a rod rest, and a stack of parcels.
  { const [u, v] = [22.4, 24.6]; for (const [x, y, z, s, c] of [[-0.45, 0.2, 0, 0.4, 0xc9a26a], [0.05, 0.16, 0.05, 0.32, 0xb98a55], [0.5, 0.22, 0, 0.44, 0xc9a26a], [-0.2, 0.55, 0, 0.3, 0xc9a26a]]) { box(g, s, s, s, c, u + x, y, -v + z, 0, 0.2); box(g, s + 0.01, s + 0.01, 0.03, RED, u + x, y, -v + z, 0, 0.2); } }
  bakeFlat(g); g.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  const sm = signs.mesh(); root.add(sm);
  const glow = roomGlass(glass); root.add(glow);
  const red = [], white = [], ball = [new THREE.SphereGeometry(0.12, 8, 3, 0, 7, 0, Math.PI / 2), new THREE.SphereGeometry(0.12, 8, 3, 0, 7, Math.PI / 2, Math.PI / 2)]; for (const p of bulbs) { red.push(ball[0].clone().translate(...p)); white.push(ball[1].clone().translate(...p)); }
  const lamps = [red, white].map(l => { const m = new THREE.Mesh(merge(l), new THREE.MeshBasicMaterial({ color: 0xffffff })); root.add(m); return m; });
  const line = new THREE.BufferGeometry(); line.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); root.add(new THREE.LineSegments(line, new THREE.LineBasicMaterial({ color: 0x2a2f33 })));
  // Light on the boards under the lamps.
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,196,110,0.85)'); a.addColorStop(0.5, 'rgba(255,176,90,0.32)'); a.addColorStop(1, 'rgba(255,160,70,0)'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); }
  const pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pp = [], pu = []; { const n = pg.toNonIndexed(), a = n.attributes.position, b = n.attributes.uv; pools.forEach(([x, y, z, r], k) => { for (let i = 0; i < a.count; i++) { pp.push(x + a.getX(i) * 2 * r, y + k * 0.0004, z + a.getZ(i) * 2 * r); pu.push(b.getX(i), b.getY(i)); } });
    glows.forEach(([x, y, z, ry, r]) => { for (let i = 0; i < a.count; i++) { pp.push(x + a.getX(i) * 2 * r * Math.cos(ry), y - a.getZ(i) * 1.9 * r, z - a.getX(i) * 2 * r * Math.sin(ry)); pu.push(b.getX(i), b.getY(i)); } }); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2)); const spill = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); spill.renderOrder = 2; root.add(spill);
  plumb.g.children[0].children.forEach(m => { m.castShadow = m.receiveShadow = true; }); root.add(plumb.g); plumb.lean(0);
  // The five's floats on the water, and what goes by under them.
  const W0 = SLACK.wy - SLACK.y, floats = ['casper', 'tunde', 'enid', 'edda', 'zelda'].map(id => { const [u, v, a] = FOLK[id].at, l = FOLK[id].rod, x = u + Math.sin(a) * (l + 0.2) + 0.22 * Math.cos(a), z = -v + Math.cos(a) * (l + 0.2) - 0.22 * Math.sin(a), q = group(root, x, W0, z); const b = group(q); bobber(b, 0, 0, 0, 0.1); bakeFlat(b); q.b = b; const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0.16, 0), V(-0.2 * Math.sin(a), 1.5 - W0, -0.2 * Math.cos(a))]), new THREE.LineBasicMaterial({ color: 0xe8eef0 })); q.add(ln); return q; });
  const shadow = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(3.3, 0); s.bezierCurveTo(2.3, 1.15, -0.4, 1.2, -2.3, 0.22); s.lineTo(-3.6, 1.1); s.lineTo(-3.15, 0); s.lineTo(-3.6, -1.1); s.lineTo(-2.3, -0.22); s.bezierCurveTo(-0.4, -1.2, 2.3, -1.15, 3.3, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06171c, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 4; shadow.add(m); shadow.m = m; } shadow.position.y = W0 + 0.05; root.add(shadow);
  const covers = [[root, snows], [plumb.g, hers]].map(([to, list]) => { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(list.flat(2), 3)), lam(0xf4f8fb)); m.geometry.computeVertexNormals(); m.visible = false; to.add(m); return m; });      // snow on the roofs
  const A = new THREE.Color(0x31475a), DAY = [new THREE.Color(0xc8402f), new THREE.Color(0xf0e8d8)], LIT = [new THREE.Color(0xff6a3c), new THREE.Color(0xffedb8)];
  root.updateMatrixWorld(true);
  return { root, plumb, snow(yes) { for (const m of covers) m.visible = yes; }, floats, shadow, W0,
    look(night, day) { const k = Math.min(1, Math.max(0, (night - 0.35) / 0.3)); for (const m of [glow, plumb.own]) m.userData.light(k, A); lamps.forEach((m, i) => { m.material.color.copy(DAY[i]).multiplyScalar(0.35 + 0.65 * day).lerp(LIT[i], k); }); spill.material.opacity = 0.62 * k; spill.visible = k > 0.01; } };
}
