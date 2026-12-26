// The shops of a real city (squareMesh.js): city.js parts the houses' walls into fronts, and here each gets its colour, its name, now and then an awning, and what
// it has put out on the bricks. The game's own shops have their own names over the doors they really have (BUILDINGS with a `city`). The names here are made up; Leavitt & Peirce (Finn, 2026-12-25) is
// the real tobacconist, at its real address.
import * as THREE from 'three';
import { packed } from './squareMesh.js';

const NAMES = ['Tire & Letters', 'The Bookworm Drive', 'Cog in the Wheel Books', 'Bagels Magna Cum Lox', 'Sprocket Science', 'Veritas & Bee Honey', 'Curry On, Professor', 'Pho Beta Kappa', 'The Gilded Lentil', 'Pizza My Dissertation', 'Brattle & Hum Records',
  'Ivy League of Plants', 'Summa Cum Latte', 'Footnotes Shoe Repair', 'Dewey & Decibel', 'Bow Tied', 'The Crumpet Section', 'Thesis Pieces Puzzles', 'Out to Lunch', 'Noodle Theory', 'The Last Page', 'Common Scents', 'Red Line Yarn', 'Scoop Dreams', 'Charles in Charge Oars',
  'Quad Damn Good Dumplings', 'Lens & Sensibility', 'The Map Room', 'Second Draft Typewriters', 'Loaf of Learning', 'Chess Pieces', 'Falafel Philosophy', 'Umbrella Policy', 'Toscanelli Ice Cream', 'A Priori Tea', 'Mortar & Pesto', 'Night Class Vinyl', 'The Reading Lamp',
  'Pen Ultimate', 'Hat Trick Hats', 'Cobblestone Cobbler', 'Dumpling Tenure', 'The Cheese Seminar', 'Paper Route', 'Wool You Look at That', 'Gowns & Rounds', 'Sax & Violins', 'The Globe Corner', 'Soup of the Semester', 'Kite & Key', 'Old Quarto Prints', 'Bean There, Read That',
  'Jam Session', 'Button Up', 'Small Hours Diner', 'The Tin Whistle', 'Flour Hour', 'Marginalia'];
const PAINT = [0x2f5d62, 0x7a2f35, 0x2f4a3a, 0x33496e, 0xb8752e, 0x54443b, 0x8a3b3b, 0x56764a, 0xd2b04c, 0x3b3f46, 0xe0d8c4, 0x6c4a6a, 0x3f7f86, 0xa3502f];
const STRIPE = [[0xb8402f, 0xf0e8d6], [0x2f6b4a, 0xf0e8d6], [0x2f4f7a, 0xf0e8d6], [0xd9a63a, 0xf0e8d6], [0x7a2f45, 0xe8cfc0], [0x3a3f44, 0xd9d2c0]];
const OWN = { coop: 0xc4552d, cafe: 0x3b2f2a, shop: 0x8e2232, garage: 0x3f5a48, store: 0x2c6a5a, post: 0x2c4470, leavitt: 0x23342b };
export const shopLit = i => Math.round(dice(i, 2) * 499) / 499 > 0.14;      // whether that shop's window is lit after dark (squareMesh.js's shader asks the same)
const dice = (n, k) => { const s = Math.sin(n * 57.3 + k * 113.9) * 43758.5453; return s - Math.floor(s); };

export function shopfronts({ CITY, high, of, BUILDINGS }) {
  const ours = BUILDINGS.filter(b => b.city), named = new Map();
  for (const b of ours) { let best = null; for (const f of CITY.fronts) { const dx = b.door[0] - f.a[0], dz = b.door[1] - f.a[1], u = dx * f.t[0] + dz * f.t[1], v = Math.abs(dx * f.n[0] + dz * f.n[1]), d = Math.max(0, -u, u - f.w) + v; if (d < 1.5 && (!best || d < best.d)) best = { d, f }; } if (best) named.set(best.f, b); }
  // The names, each a line of one picture.
  const words = [...ours.map(b => b.sign), ...NAMES], ROW = 48, c = document.createElement('canvas'); c.width = 1024; c.height = 2048;
  const g = c.getContext('2d'), slot = new Map(); g.textBaseline = 'middle'; g.textAlign = 'center';
  words.forEach((t, i) => { const x = (i % 2) * 512, y = (i >> 1) * ROW, face = i % 3; g.font = `${face === 1 ? 'italic ' : ''}bold ${face === 2 ? 34 : 37}px ${face === 2 ? 'Futura, "Avenir Next", Arial, sans-serif' : 'Georgia, "Times New Roman", serif'}`; g.fillStyle = '#fff'; const s = face === 2 ? t.toUpperCase() : t; g.fillText(s, x + 256, y + ROW / 2 + 1, 496); slot.set(t, [x, y, Math.min(500, g.measureText(s).width + 12)]); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const pos = [], uv = [], nor = [], col = [], C3 = new THREE.Color();
  const write = (f, words, y, u, h, ink, out = 0.045) => {
    const [sx, sy, sw] = slot.get(words), w = Math.min(f.w - 0.7, h * sw / ROW), hh = w * ROW / sw / 2, [tx, tz] = f.t, [nx, nz] = f.n, at = (k, v) => [f.a[0] + tx * k + nx * out, y + v, f.a[1] + tz * k + nz * out], u0 = sx + 256 - sw / 2, A = [[1, -1], [-1, -1], [-1, 1], [1, 1]];
    C3.setHex(ink); for (const i of [0, 1, 2, 0, 2, 3]) { const [p, q] = A[i]; pos.push(...at(u + p * w / 2, q * hh)); nor.push(nx, 0, nz); col.push(C3.r, C3.g, C3.b); uv.push((u0 + sw * (p > 0 ? 0 : 1)) / 1024, 1 - (sy + (q > 0 ? 0 : ROW)) / 2048); }
  };
  let next = 0;
  for (const f of CITY.fronts) {
    const { a, n, t, w, i, b } = f, own = named.get(f), kiosk = b.id === '357-1', to = of(a[0] + t[0] * w / 2, a[1] + t[1] * w / 2).house, P = (u, v, y) => [a[0] + t[0] * u + n[0] * v, y, a[1] + t[1] * u + n[1] * v];
    let y = -Infinity, lo = Infinity; for (let k = 0; k <= 4; k++) { const h = high(...[0, 2].map(q => P(w * k / 4, 0.4, 0)[q])); y = Math.max(y, h); lo = Math.min(lo, h); }
    const paint = kiosk ? OWN.store : own ? OWN[own.city] : PAINT[Math.floor(dice(i, 1) * PAINT.length)], H = Math.min(3.95, (b.h ?? 4) - 0.05), pale = paint === 0xe0d8c4 || paint === 0xd2b04c, how = [3.5, 6, Math.round(dice(i, 2) * 499) / 499, packed(paint)], W = (u, q) => [w - u, q - y, w, H], none = [0, 0, 0, 0];
    // The front stands a hand out from the wall; the wall round it is the house's own.
    to.quad(P(w, 0.1, lo - 0.3), P(0, 0.1, lo - 0.3), P(0, 0.1, y + H), P(w, 0.1, y + H), paint, [n[0], 0, n[1]], [W(w, lo - 0.3), W(0, lo - 0.3), W(0, y + H), W(w, y + H)], how);
    to.quad(P(w, 0.1, y + H), P(0, 0.1, y + H), P(0, 0, y + H), P(w, 0, y + H), 0xd9d2c0, [0, 1, 0], none, none);
    for (const e of [0.08, w - 0.08]) to.box(...P(e, 0.12, lo - 0.3), 0.2, y + H - lo + 0.3, 0.14, Math.atan2(n[0], n[1]), paint);
    if (w < 3 || kiosk && !own && w < 6) continue;
    const words = own ? own.sign : kiosk ? ours.find(q => q.city === 'store')?.sign : NAMES[next++ % NAMES.length];
    if (words) write(f, words, y + 3.36, w / 2, 0.62, pale ? 0x2b2622 : own?.city === 'leavitt' || dice(i, 3) < 0.4 ? 0xe9c46f : 0xf6efdf, 0.13);
    if (dice(i, 4) < 0.5 && w > 4.6 && !own && !kiosk) {                         // a striped awning
      const [c0, c1] = STRIPE[Math.floor(dice(i, 5) * STRIPE.length)], m = Math.max(4, Math.round(w / 0.62)), out = 1.25, top = y + 2.96, low = y + 2.42;
      for (let k = 0; k < m; k++) { const u0 = 0.15 + (w - 0.3) * k / m, u1 = 0.15 + (w - 0.3) * (k + 1) / m, q = k % 2 ? c1 : c0; to.quad(P(u1, out, low), P(u0, out, low), P(u0, 0.1, top), P(u1, 0.1, top), q); to.quad(P(u0, out, low), P(u1, out, low), P(u1, 0.1, top - 0.02), P(u0, 0.1, top - 0.02), q); to.quad(P(u1, out, low - 0.2), P(u0, out, low - 0.2), P(u0, out, low), P(u1, out, low), q); to.quad(P(u0, out, low - 0.2), P(u1, out, low - 0.2), P(u1, out, low), P(u0, out, low), q); }
    }
    if (f.out) put(f.out, high(f.out.x, f.out.z), to, i);
  }
  // What stands out on the bricks.
  function put({ kind, x, z, yaw }, y, to, i) {
    const s = Math.sin(yaw), c = Math.cos(yaw), box = (u, v, h, w, tall, d, color, turn = 0) => to.box(x + u * c + v * s, y + h, z - u * s + v * c, w, tall, d, yaw + turn, color), pick = l => l[Math.floor(dice(i, 9) * l.length)];
    if (kind === 'table') { box(0, 0, 0, 0.07, 0.72, 0.07, 0x3a3d40); box(0, 0, 0.72, 0.62, 0.04, 0.62, 0xe6dfcc, 0.4); box(0.12, 0.05, 0.76, 0.09, 0.1, 0.09, 0xf4efe2); box(-0.14, -0.08, 0.76, 0.2, 0.05, 0.14, 0x9a3b30, 0.5); const q = pick([0xb8402f, 0x2f6b4a, 0x2f4f7a, 0xd9a63a]); for (const e of [-1, 1]) { box(e * 0.72, 0, 0.42, 0.38, 0.04, 0.38, q); box(e * 0.9, 0, 0.44, 0.04, 0.42, 0.36, q); for (const k of [-1, 1]) box(e * 0.72, k * 0.15, 0, 0.32, 0.42, 0.03, 0x3a3d40); } }
    if (kind === 'plant') { for (const e of [-0.8, 0.8]) { box(e, -0.2, 0, 0.62, 0.46, 0.46, 0x6b5a48); box(e, -0.2, 0.46, 0.7, 0.5, 0.52, 0x4f7a3f, 0.3); box(e + 0.1, -0.12, 0.8, 0.42, 0.36, 0.36, 0x639149, 0.9); for (let k = 0; k < 4; k++) box(e - 0.24 + k * 0.16, 0.02, 0.74 + dice(i, k) * 0.3, 0.12, 0.12, 0.12, pick([0xd95f43, 0xe0b23c, 0xe8e2d2, 0xb05a86]), k); } }
    if (kind === 'board') for (const e of [-1, 1]) { box(0, e * 0.14, 0, 0.62, 0.98, 0.04, 0x6b4a30); box(0, e * 0.17, 0.12, 0.5, 0.74, 0.02, 0x2b3230); for (let k = 0; k < 3; k++) box(-0.04 * k, e * 0.185, 0.68 - k * 0.18, 0.34 - 0.06 * k, 0.035, 0.01, 0xe8e2d2); }
    if (kind === 'books') { box(0, 0, 0.32, 1.5, 0.06, 0.56, 0x7a5a3a); box(0, -0.26, 0.32, 1.5, 0.62, 0.05, 0x7a5a3a); for (const e of [-0.62, 0.62]) for (const k of [-0.2, 0.2]) box(e, k, 0, 0.06, 0.32, 0.06, 0x54443b); let u = -0.7; for (let k = 0; u < 0.66; k++) { const w = 0.05 + dice(i, k + 20) * 0.07; box(u + w / 2, -0.05, 0.38, w, 0.24 + dice(i, k + 50) * 0.14, 0.24, [0x9a3b30, 0x2f5d62, 0xc9a24a, 0x3f5a48, 0xe0d8c4, 0x54446a][Math.floor(dice(i, k + 80) * 6)]); u += w + 0.008; } }
  }
  const geo = new THREE.BufferGeometry(), set = (k, l, m) => geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(l), m)); set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('uv', uv, 2);
  const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }), mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 1; mesh.matrixAutoUpdate = false;
  return { mesh, light(night) { mat.emissiveIntensity = 0.45 * Math.max(0, night); } };
}
