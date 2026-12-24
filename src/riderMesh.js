// The rider as drawn on the bike: body, head, hair and beard, and the clothes from apparel.js. bikeMesh.js calls
// dressRider() and moves the limbs every frame (poseBike). Arms and legs are bones: each is drawn as a few pieces along
// the same line (a sleeve, then bare arm, then a glove's cuff), so a short sleeve or short shorts show skin past them.
// Clothes have their own materials, kept in `dyed` with their clean colour, so mud and rain can tint them (tint()).
// Local axes as the bike's: +z forward, +y up, +x the rider's left.
import * as THREE from 'three';
import { CLOTH, SKIN, HAIR_COLOR, START, START_LOOK, wearing } from './apparel.js';
import { blingMaterial, glitter } from './bling.js';

const UP = new THREE.Vector3(0, 1, 0);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const MUD = new THREE.Color(0x5a4632);

// Bands across the cloth: [height, colour] from the top down, over all 64.
const bands = (fill, list) => { let y = 0; for (const [h, col] of list) { fill(col, 0, y, 64, h); y += h; } };
// Blots at places dealt the same way every time.
const blots = (g, n, seed, draw) => { let s = seed; const roll = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) draw(roll() * 64, roll() * 64, roll, i); };
const blob = (g, col, x, y, a, b, turn = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); };
// The later prints (Finn, 2026-12-22: "lots more clothes. Fun options").
const MORE_PRINTS = {
  // Matt's cloths (bespoke.js).
  'mc-quilt'(g, fill) { const C = ['#b0603a', '#e6dcc4', '#5f7f9c', '#c9a24a', '#6f7a4a', '#8a3b3b', '#d8b8a0']; for (let i = 0; i < 16; i++) { const x = i % 4 * 16, y = (i >> 2) * 16; fill(C[(i * 3 + (i >> 2)) % 7], x, y, 16, 16); g.fillStyle = C[(i * 5 + 2) % 7]; g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 16, y); g.lineTo(x + 16, y + 16); g.fill(); } },
  'mc-ticking'(g, fill) { fill('#ece4d0', 0, 0, 64, 64); for (let x = 0; x < 64; x += 16) { fill('#2b3a55', x + 2, 0, 4, 64); fill('#2b3a55', x + 9, 0, 1, 64); fill('#2b3a55', x + 12, 0, 1, 64); } },
  'mc-curtain'(g, fill) { fill('#5a4a2a', 0, 0, 64, 64); for (const [x, y, r] of [[16, 16, 12], [48, 46, 12], [48, 12, 7], [14, 50, 7]]) { for (let p = 0; p < 6; p++) blob(g, '#e0762a', x + r * 0.6 * Math.cos(p * 1.047), y + r * 0.6 * Math.sin(p * 1.047), r * 0.5, r * 0.34, p * 1.047); blob(g, '#f2d06a', x, y, r * 0.36, r * 0.36); } },
  'mc-gingham'(g, fill) { fill('#f4f0e4', 0, 0, 64, 64); for (let o = 0; o < 64; o += 16) { fill('rgba(194,59,43,0.55)', o, 0, 8, 64); fill('rgba(194,59,43,0.55)', 0, o, 64, 8); } },
  'mc-tent'(g, fill) { fill('#e0762a', 0, 0, 64, 64); fill('#c9b48a', 0, 40, 64, 24); for (let o = 0; o < 64; o += 8) { fill('rgba(40,25,10,0.22)', o, 0, 1, 64); fill('rgba(40,25,10,0.22)', 0, o, 64, 1); } fill('#2b2b2e', 0, 38, 64, 3); },
  'mc-sail'(g, fill) { fill('#f0ede2', 0, 0, 64, 64); for (let y = 10; y < 64; y += 18) fill('#c9c4b4', 0, y, 64, 1); fill('#d9483b', 0, 28, 64, 6); fill('#24465e', 36, 8, 4, 16); fill('#24465e', 44, 8, 11, 4); fill('#24465e', 51, 8, 4, 16); },
  buffalo(g, fill) { fill('#a8262b', 0, 0, 64, 64); for (const o of [0, 32]) { fill('rgba(15,12,14,0.6)', o, 0, 16, 64); fill('rgba(15,12,14,0.6)', 0, o, 64, 16); } },
  tartan(g, fill) { fill('#1f3f34', 0, 0, 64, 64); for (const o of [0, 32]) { fill('rgba(20,30,70,0.7)', o, 0, 14, 64); fill('rgba(20,30,70,0.7)', 0, o, 64, 14); fill('rgba(200,50,50,0.8)', o + 21, 0, 3, 64); fill('rgba(200,50,50,0.8)', 0, o + 21, 64, 3); fill('rgba(240,220,120,0.6)', o + 28, 0, 1, 64); } },
  swish(g, fill) { fill('#1fa3a0', 0, 0, 64, 64); g.fillStyle = '#6b3fa0'; g.beginPath(); g.moveTo(0, 30); g.lineTo(16, 18); g.lineTo(32, 30); g.lineTo(48, 18); g.lineTo(64, 30); g.lineTo(64, 0); g.lineTo(0, 0); g.fill(); fill('#e83f8a', 0, 40, 64, 7); fill('#f2e04a', 0, 47, 64, 3); },
  serape(g, fill) { bands(fill, ['#b3262e', '#e8782a', '#f2c84a', '#f4ecd8', '#2f8a80', '#24365c', '#f4ecd8', '#e8528a', '#b3262e', '#1c1c1e', '#f2c84a', '#2f8a80', '#e8782a'].map((c, i) => [i % 3 ? 4 : 7, c])); fill('#b3262e', 0, 60, 64, 4); },
  leopard(g, fill) { fill('#d2a05a', 0, 0, 64, 64); blots(g, 34, 77, (x, y, r) => { blob(g, '#2b1c12', x, y, 3.4, 2.7, r() * 3); blob(g, '#a8703a', x + 0.6, y + 0.4, 1.7, 1.2); }); },
  breton(g, fill) { fill('#f2f0e6', 0, 0, 64, 64); for (let y = 12; y < 62; y += 7) fill('#24365c', 0, y, 64, 3); },
  rugby(g, fill) { for (let y = 0; y < 64; y += 32) { fill('#1f4a34', 0, y, 64, 16); fill('#e0ae3a', 0, y + 16, 64, 16); } },
  bowling(g, fill) { fill('#f0e4c8', 0, 0, 64, 64); fill('#1f7a78', 18, 0, 28, 64); fill('#c23b2b', 16, 0, 2, 64); fill('#c23b2b', 46, 0, 2, 64); },
  argyle(g, fill) { fill('#2f4a6b', 0, 0, 64, 64); for (const [x, y, c] of [[0, 0, '#c9a24a'], [32, 0, '#8a2f3a'], [16, 16, '#8a2f3a'], [48, 16, '#c9a24a'], [0, 32, '#c9a24a'], [32, 32, '#8a2f3a'], [16, 48, '#8a2f3a'], [48, 48, '#c9a24a'], [64, 0, '#c9a24a'], [64, 32, '#c9a24a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 15); g.lineTo(x + 10, y); g.lineTo(x, y + 15); g.lineTo(x - 10, y); g.fill(); } },
  galaxy(g, fill) { fill('#1a1440', 0, 0, 64, 64); for (const [x, y, c] of [[14, 18, 'rgba(150,60,200,0.35)'], [44, 40, 'rgba(40,130,220,0.35)'], [30, 30, 'rgba(240,90,160,0.3)']]) for (let r = 18; r > 4; r -= 4) blob(g, c, x, y, r, r * 0.6, 0.5); blots(g, 46, 5, (x, y, r, i) => fill(i % 5 ? '#ffffff' : '#ffe9a0', x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2)); },
  flame(g, fill) { fill('#1c1c1e', 0, 0, 64, 64); for (const [c, h] of [['#c4202c', 44], ['#f0781f', 33], ['#f8d03a', 20]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 64); for (let x = 0; x < 64; x += 16) { g.lineTo(x, 64 - h * 0.4); g.quadraticCurveTo(x + 9, 64 - h * 0.6, x + 6, 64 - h); g.quadraticCurveTo(x + 16, 64 - h * 0.7, x + 16, 64 - h * 0.4); } g.lineTo(64, 64); g.fill(); } },
  hickory(g, fill) { fill('#4a5f85', 0, 0, 64, 64); for (let x = 0; x < 64; x += 5) fill('#e6e6e0', x, 0, 2, 64); },
  cow(g, fill) { fill('#f4f2ea', 0, 0, 64, 64); for (const [x, y, a, b, t] of [[12, 14, 10, 7, 0.4], [44, 10, 8, 11, 0.2], [30, 38, 12, 8, 2.4], [56, 46, 9, 7, 1], [8, 54, 9, 6, 0.1]]) { blob(g, '#1c1a1a', x, y, a, b, t); blob(g, '#1c1a1a', x + a * 0.6, y + b * 0.5, a * 0.6, b * 0.6, t); } },
  camo(g, fill) { fill('#6f7348', 0, 0, 64, 64); blots(g, 26, 31, (x, y, r, i) => blob(g, ['#3f4a2c', '#8f7f55', '#2b2a20'][i % 3], x, y, 5 + r() * 6, 3 + r() * 3, r() * 3)); },
  melon(g, fill) { fill('#e8485a', 0, 0, 64, 64); fill('#f4f4e0', 0, 50, 64, 4); fill('#3f8a3a', 0, 54, 64, 10); blots(g, 22, 9, (x, y, r) => { if (y < 44) blob(g, '#1c1410', x, y, 1, 2, 0.3); }); },
  patched(g, fill) { fill('#56739a', 0, 0, 64, 64); for (const [x, y, w, h, c] of [[6, 8, 16, 14, '#c23b2b'], [38, 4, 14, 16, '#e0b23a'], [22, 32, 18, 14, '#8fb0d0'], [48, 36, 12, 14, '#4a7a4a'], [4, 44, 14, 14, '#d8c8a0']]) { fill(c, x, y, w, h); g.strokeStyle = '#f2ead8'; g.setLineDash([2, 2]); g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); } },
  rainbow(g, fill) { bands(fill, [0, 1].flatMap(() => ['#e03a3a', '#f0862a', '#f2d23a', '#3fa34a', '#2f6fd0', '#7a3fb0'].map((c, i) => [i % 3 ? 5 : 6, c]))); },
  pinwheel(g, fill) { ['#e03a3a', '#f2d23a', '#2f6fd0', '#3fa34a'].forEach((c, i) => fill(c, i * 16, 0, 16, 64)); },
  xmas(g, fill) {
    fill('#1f5a34', 0, 0, 64, 64); for (const y of [2, 56]) { fill('#b3262e', 0, y, 64, 6); for (let x = 0; x < 64; x += 8) fill('#f4f4f0', x + 2, y + 1, 4, 4); }
    for (const x of [16, 48]) { g.fillStyle = '#f4f4f0'; for (const [y, w] of [[16, 7], [24, 10], [32, 13]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + 13); g.lineTo(x - w, y + 13); g.fill(); } fill('#b3262e', x - 2, 44, 4, 5); fill('#f0c22a', x - 2, 12, 4, 4); }
  },
  fairisle(g, fill) { fill('#d8c8a0', 0, 0, 64, 64); for (const [y, c] of [[4, '#8a2f2a'], [18, '#2f4a6b'], [32, '#6b4a32'], [46, '#3f6b4f']]) { fill(c, 0, y, 64, 10); for (let x = 0; x < 64; x += 8) { fill('#f0e4c4', x + 3, y + 1, 2, 8); fill('#f0e4c4', x, y + 4, 8, 2); } } },
  scarf(g, fill) { bands(fill, ['#7a2f2a', '#c9902e', '#8a7a5a', '#4a3a5a', '#b0562a', '#5f6a3a', '#7a2f2a', '#c9902e'].map(c => [8, c])); },
};

// Cloth prints, drawn once on a small canvas each.
const prints = {};
function print(name) {
  if (prints[name]) return prints[name];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (name.startsWith('plaid')) {
    const [base, a, b] = name === 'plaid-red' ? ['#a8262b', 'rgba(20,30,25,0.55)', 'rgba(240,220,160,0.5)'] : ['#2f5a3a', 'rgba(15,20,45,0.55)', 'rgba(230,200,60,0.45)'];
    fill(base, 0, 0, 64, 64);
    for (const o of [0, 32]) { fill(a, o + 4, 0, 14, 64); fill(a, 0, o + 4, 64, 14); fill(b, o + 24, 0, 2, 64); fill(b, 0, o + 24, 64, 2); }
  } else if (name === 'tiedye') {
    const hues = [0, 35, 55, 120, 200, 280];
    for (let r = 46; r > 0; r -= 3) { g.fillStyle = `hsl(${hues[(r / 3 | 0) % hues.length]},75%,58%)`; g.beginPath(); g.ellipse(32 + r * 0.15, 32, r, r * 0.8, r * 0.2, 0, 7); g.fill(); }
  } else if (name === 'aloha') {
    fill('#1f3550', 0, 0, 64, 64);
    for (const [x, y, col] of [[12, 14, '#f2d6a0'], [44, 10, '#e07a5a'], [30, 38, '#f2d6a0'], [8, 50, '#e07a5a'], [52, 46, '#f2d6a0']]) {
      g.fillStyle = '#3f7a4a'; g.beginPath(); g.ellipse(x + 6, y + 6, 8, 3, 0.7, 0, 7); g.fill();
      g.fillStyle = col; for (let p = 0; p < 5; p++) { g.beginPath(); g.ellipse(x + 4 * Math.cos(p * 1.26), y + 4 * Math.sin(p * 1.26), 4, 2.5, p * 1.26, 0, 7); g.fill(); }
    }
  } else if (name === 'team') {
    for (const [y, col] of [[0, '#f2d22a'], [16, '#1d5fd1'], [30, '#e83f8a'], [44, '#111111'], [52, '#f2d22a']]) fill(col, 0, y, 64, 16);
    g.fillStyle = '#ffffff'; for (let x = 0; x < 64; x += 8) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 4, 22); g.lineTo(x + 8, 30); g.fill(); }
  } else if (name === 'pile-cobolt') {
    fill('#1f6ba3', 0, 0, 64, 64);                       // curly wool: lighter curls with dark gaps between them
    let s = 11; const roll = n => (s = s * 16807 % 2147483647) % n;
    for (let i = 0; i < 260; i++) fill(i % 2 ? 'rgba(85,165,215,0.4)' : 'rgba(8,22,40,0.5)', roll(64), roll(64), 1 + roll(3), 1 + roll(2));
  } else if (name === 'checker') {
    for (let x = 0; x < 64; x += 8) for (let y = 0; y < 64; y += 8) fill((x + y) % 16 ? '#f2f2ee' : '#1c1c1e', x, y, 8, 8);
  } else MORE_PRINTS[name]?.(g, fill);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(name === 'checker' ? 1 : 2, 1);
  return prints[name] = t;
}

// A material for a piece of clothing (its print or its colour), or for its trim.
export function clothMaterial(item, trim = false) {
  if (item.bling) return blingMaterial(trim === (item.bling === 'gold') ? 'ice' : 'gold');   // iced out: gold or diamonds, the trim the other
  const m = new THREE.MeshLambertMaterial(item.pattern && !trim ? { color: 0xffffff, map: print(item.pattern) } : { color: trim ? item.trim ?? item.color : item.color });
  m.userData.clean = m.color.clone();
  return m;
}

// The words on a shirt: up to three short lines in the trim's colour on nothing, laid over the cloth as a patch.
const printed = {};
export function wordsMaterial(item) {
  const m = new THREE.MeshLambertMaterial({ map: printed[item.id] ??= draw(item), alphaTest: 0.45, side: THREE.DoubleSide });
  m.userData.clean = m.color.clone();
  return m;
  function draw({ says, trim }) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), n = says.length;
    c.width = 256; c.height = 192;
    g.fillStyle = '#' + trim.toString(16).padStart(6, '0'); g.textAlign = 'center'; g.textBaseline = 'middle';
    const one = 184 / Math.max(n, 2), long = says.map(w => { g.font = `900 ${one}px "Arial Black", Impact, sans-serif`; return g.measureText(w).width; });
    says.forEach((w, i) => { g.font = `900 ${one * Math.min(1, 246 / long[i])}px "Arial Black", Impact, sans-serif`; g.fillText(w, 128, 96 + (i - (n - 1) / 2) * one); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
}

// A drawn print (`art`) on a patch of the shirt's own colour, so that people standing about wear it too (peopleMesh.js leaves out patches you can see through).
// 'lads': PDOX's three faces in caps, each with his own eyes; down a sleeve (sleeve = true) they are piled up, turned to read along the arm.
export function artMaterial(item, sleeve = false) {
  const m = new THREE.MeshLambertMaterial({ map: printed[item.id + sleeve] ??= draw() });
  m.userData.clean = m.color.clone();
  return m;
  function draw() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), hex = n => '#' + n.toString(16).padStart(6, '0');
    c.width = 256; c.height = 128;
    g.fillStyle = hex(item.color); g.fillRect(0, 0, 256, 128);
    g.strokeStyle = hex(item.trim); g.lineCap = g.lineJoin = 'round';
    const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    const lad = (x, y, size, eyes) => {                  // a face 1 wide about (0, 0), y down
      g.save(); g.translate(x, y); g.scale(size, size); g.lineWidth = sleeve ? 0.06 : 0.05;
      g.beginPath(); g.moveTo(-0.42, 0); g.bezierCurveTo(-0.38, 0.62, 0.42, 0.62, 0.42, -0.08); g.stroke();                              // jaw
      g.beginPath(); g.moveTo(-0.44, 0); g.bezierCurveTo(-0.62, -0.3, -0.3, -0.62, 0.02, -0.56); g.quadraticCurveTo(0.2, -0.53, 0.24, -0.4); g.stroke();   // the cap
      g.beginPath(); g.moveTo(-0.44, 0); g.bezierCurveTo(-0.1, -0.36, 0.3, -0.5, 0.48, -0.42); g.bezierCurveTo(0.62, -0.32, 0.5, -0.12, 0.4, -0.12); g.bezierCurveTo(0.1, -0.2, -0.2, -0.12, -0.44, 0); g.stroke();   // its brim
      g.beginPath(); g.arc(-0.25, -0.53, 0.08, 2.4, 6.6); g.stroke();                                                                      // and button
      line(-0.42, 0.04, -0.58, 0.16, -0.44, 0.18, -0.42, 0.3, -0.33, 0.24); line(0.42, -0.06, 0.56, -0.08, 0.48, 0.06, 0.55, 0.16, 0.4, 0.16);   // hair out at the sides
      line(0, 0.08, 0.1, 0.13, 0, 0.19); g.beginPath(); g.arc(0.02, 0.1, 0.27, 0.5, 2.5); g.stroke();                                    // nose, grin
      for (const s of [-1, 1]) { const n = [2, 4, 3][eyes], ex = s * 0.21, ey = 0.02 - s * 0.03; for (let k = 0; k < n; k++) { const a = k * Math.PI / n + 0.3, l = 0.1; line(ex - Math.cos(a) * l, ey - Math.sin(a) * l, ex + Math.cos(a) * l, ey + Math.sin(a) * l); } }
      g.restore();
    };
    if (sleeve) for (let k = 0; k < 10; k++) { g.save(); g.translate(k % 2 ? 160 : 96, 6 + k * 13); g.scale(2, 1); lad(0, 0, 25, k % 3); g.restore(); }   // twice as wide: the strip on the arm is long and narrow
    else [[46, 70], [128, 60], [210, 70]].forEach(([x, y], k) => lad(x, y, 76, k));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
}

// Shapes on a parent, positioned (and scaled) in its frame.
function mesh(parent, geometry, mat, at, scale) {
  const m = new THREE.Mesh(geometry, mat);
  m.castShadow = true;
  if (at) m.position.copy(at);
  if (scale) m.scale.set(...scale);
  parent.add(m);
  return m;
}
const ball = (parent, mat, r, at, scale) => mesh(parent, new THREE.SphereGeometry(r, 14, 10), mat, at, scale);
const box = (parent, mat, w, h, d, at) => mesh(parent, new THREE.BoxGeometry(w, h, d), mat, at);
function stick(parent, mat, r, a, b, sides = 12) {
  const m = mesh(parent, new THREE.CylinderGeometry(r, r, 1, sides), mat);
  const d = b.clone().sub(a);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.scale.y = d.length();
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
}
// A dome over a head of radius r: thetaLength 0.5π is the top half. Tilted back by tilt, so the front edge rides higher.
function dome(parent, mat, r, theta, tilt, at, scale) {
  const m = mesh(parent, new THREE.SphereGeometry(r, 16, 9, 0, Math.PI * 2, 0, theta), mat, at, scale);
  m.rotation.x = tilt;
  return m;
}

// ---- Head pieces, shared with the found clothes and the Kit tab's pictures (itemMesh.js). r is the head's radius;
// the group's origin is the head's centre, facing +z. ----
export function hat(item, r, mat = clothMaterial(item), trim = clothMaterial(item, true)) {
  const g = new THREE.Group(), o = v(0, 0, 0), k = item.kind;
  if (k === 'cycling' || k === 'flipped' || k === 'fivepanel' || k === 'trucker') {
    dome(g, mat, r * 1.07, Math.PI / 2, -0.25, v(0, r * 0.11, 0), k === 'fivepanel' ? [1.02, 0.85, 1.02] : undefined);
    const long = k === 'cycling' || k === 'flipped' ? 0.85 : 1.15, peak = box(g, k === 'flipped' ? trim : mat, r * 1.25, r * 0.11, r * long, v(0, r * 0.29, r * 1.12));
    if (k === 'flipped') { peak.rotation.x = -1.25; peak.position.set(0, r * 0.62, r * 0.95); }
    if (k === 'trucker') box(g, trim, r * 1.1, r * 0.55, r * 0.12, v(0, r * 0.62, r * 0.84)).rotation.x = -0.3;   // the white front panel
    if (k === 'fivepanel') box(g, trim, r * 1.6, r * 0.1, r * 0.1, v(0, r * 0.35, r * 0.95));                      // the strap
  } else if (k === 'bucket') {
    dome(g, mat, r * 1.1, Math.PI / 2, -0.12, v(0, r * 0.05, 0), [1, 0.95, 1]);
    mesh(g, new THREE.CylinderGeometry(r * 1.12, r * 1.65, r * 0.32, 18, 1, true), mat, v(0, r * 0.1, -r * 0.05)).material.side = THREE.DoubleSide;
  } else if (k === 'bandana') {
    dome(g, mat, r * 1.04, Math.PI * 0.52, -0.35, o);
    ball(g, mat, r * 0.22, v(0, r * 0.1, -r * 1.02));
  } else if (k === 'beanie') {
    dome(g, mat, r * 1.08, Math.PI / 2, -0.2, v(0, r * 0.1, 0), [1, 1.3, 1]);
    mesh(g, new THREE.TorusGeometry(r * 1.06, r * 0.13, 6, 18), mat, v(0, r * 0.18, -r * 0.02)).rotation.x = Math.PI / 2 - 0.2;
  } else if (k === 'helmet') {
    // A helmet, not a cap: a tall shell of foam that stands well off the head, longer behind than in front, with a
    // rim round its edge, vent slots running front to back over the top, a short visor tipped down over the brow
    // and straps down to the chin.
    const shell = dome(g, mat, r * 1.3, Math.PI * 0.55, -0.12, v(0, r * 0.02, -r * 0.08), [1, 1.05, 1.18]);
    const R = r * 1.3, edge = Math.PI * 0.55;
    mesh(shell, new THREE.TorusGeometry(R * Math.sin(edge), r * 0.05, 5, 24), trim, v(0, R * Math.cos(edge), 0)).rotation.x = Math.PI / 2;   // the rim, on the shell
    for (const [x, len] of [[-0.62, 0.9], [-0.22, 1.25], [0.22, 1.25], [0.62, 0.9]]) {
      const vent = box(g, trim, r * 0.13, r * 0.05, r * len, v(x * r, r * (1.36 - 0.42 * x * x), -r * 0.1));
      vent.rotation.set(-0.12, 0, -x * 0.55);
    }
    box(g, trim, r * 1.1, r * 0.05, r * 0.36, v(0, r * 0.48, r * 1.42)).rotation.x = 0.32;    // visor, tipped down
    for (const s of [-1, 1]) stick(g, trim, r * 0.035, v(s * r * 0.92, r * 0.05, -r * 0.05), v(s * r * 0.3, -r * 1.02, r * 0.55));
  } else if (k === 'skate') {
    dome(g, mat, r * 1.25, Math.PI * 0.58, -0.1, v(0, r * 0.05, 0), [1, 0.95, 1.05]);
  } else HATS[k]?.(g, r, mat, trim);
  return g;
}
// A round thing standing on the head: a cylinder or cone from r0 at the bottom to r1 at the top, h high, its foot at y.
const tube = (g, m, r0, r1, h, y, sides = 16, tip = 0) => { const o = mesh(g, new THREE.CylinderGeometry(r1, r0, h, sides), m, v(0, y + h / 2, 0)); o.rotation.x = tip; return o; };
const ring = (g, m, R, t, y, tip = -0.12) => { const o = mesh(g, new THREE.TorusGeometry(R, t, 6, 20), m, v(0, y, 0)); o.rotation.x = Math.PI / 2 + tip; return o; };
const brim = (g, m, R, y, z = 0, scale = [1, 1, 1]) => mesh(g, new THREE.CylinderGeometry(R, R, R * 0.05, 22), m, v(0, y, z), scale);
// The later hats (Finn, 2026-12-22: "Fun options"), each in the head's own radii.
const HATS = {
  cowboy(g, r, mat, trim) {
    tube(g, mat, r * 1.06, r * 0.86, r * 1.05, r * 0.25);
    box(g, mat, r * 0.5, r * 0.22, r * 1.1, v(0, r * 1.32, 0));                          // the crown's pinched ridge
    ring(g, trim, r * 1.05, r * 0.07, r * 0.4, 0);
    brim(g, mat, r * 1.75, r * 0.3, 0, [0.75, 1, 1.1]);
    for (const s of [-1, 1]) box(g, mat, r * 0.45, r * 0.09, r * 2.1, v(s * r * 1.32, r * 0.42, 0)).rotation.z = s * 0.75;   // the sides turned up
  },
  propeller(g, r, mat, trim) {
    dome(g, mat, r * 1.08, Math.PI / 2, -0.15, v(0, r * 0.12, 0));
    tube(g, trim, r * 0.06, r * 0.06, r * 0.3, r * 1.15);
    for (const s of [-1, 1]) box(g, trim, r * 0.8, r * 0.04, r * 0.26, v(s * r * 0.42, r * 1.45, 0)).rotation.x = s * 0.4;
  },
  beret(g, r, mat) {
    ball(g, mat, r * 1.22, v(r * 0.18, r * 0.72, -r * 0.05), [1.08, 0.34, 1.08]).rotation.z = -0.22;
    ring(g, mat, r * 0.98, r * 0.09, r * 0.45);
    tube(g, mat, r * 0.04, r * 0.04, r * 0.18, r * 1.08);
  },
  viking(g, r, mat, trim) {
    dome(g, mat, r * 1.12, Math.PI / 2, -0.1, v(0, r * 0.15, 0));
    ring(g, trim, r * 1.12, r * 0.08, r * 0.18, -0.1);
    for (const s of [-1, 1]) { stick(g, trim, r * 0.17, v(s * r * 1.05, r * 0.55, 0), v(s * r * 1.5, r * 0.75, 0), 8); const tip = mesh(g, new THREE.ConeGeometry(r * 0.17, r * 0.75, 8), trim, v(s * r * 1.62, r * 1.08, 0)); tip.rotation.z = s * -0.25; }
  },
  cone(g, r, mat, trim) {
    const party = !!mat.map, h = party ? 1.7 : 2.3;                                      // a party hat, or a real traffic cone
    tube(g, mat, r * (party ? 0.72 : 0.95), r * (party ? 0.03 : 0.16), r * h, r * 0.62, 16, -0.06);
    if (party) ball(g, trim, r * 0.2, v(0, r * 2.35, -r * 0.05));
    else { box(g, mat, r * 2.3, r * 0.14, r * 2.3, v(0, r * 0.62, 0)); tube(g, trim, r * 0.71, r * 0.51, r * 0.6, r * 1.35, 16, -0.06); }
  },
  wizard(g, r, mat, trim) {
    brim(g, mat, r * 1.85, r * 0.4);
    tube(g, mat, r * 1.05, r * 0.42, r * 1.4, r * 0.42, 14, -0.1);
    const tip = tube(g, mat, r * 0.44, r * 0.02, r * 1.2, r * 1.7, 14, -0.55); tip.position.z = -r * 0.42;       // bent over at the top
    ring(g, trim, r * 1.03, r * 0.08, r * 0.52, 0);
  },
  chef(g, r, mat) {
    tube(g, mat, r * 1.04, r * 1.08, r * 0.85, r * 0.3);
    for (let i = 0; i < 6; i++) ball(g, mat, r * 0.62, v(Math.cos(i * 1.047) * r * 0.62, r * 1.45, Math.sin(i * 1.047) * r * 0.62));
  },
  melon(g, r, mat, trim) {
    dome(g, mat, r * 1.28, Math.PI / 2, -0.12, v(0, r * 0.1, 0), [1, 1.02, 1.12]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI; mesh(g, new THREE.TorusGeometry(r * 1.27, r * 0.05, 4, 14, Math.PI), new THREE.MeshLambertMaterial({ color: 0x8fd05a }), v(0, r * 0.1, 0), [1, 1.02, 1]).rotation.y = a; }
    ring(g, trim, r * 1.24, r * 0.09, r * 0.1);                                           // the red inside, showing at the cut edge
  },
  straw(g, r, mat, trim) {
    dome(g, mat, r * 1.08, Math.PI / 2, 0, v(0, r * 0.22, 0));
    brim(g, mat, r * 2.05, r * 0.28); ring(g, trim, r * 1.06, r * 0.1, r * 0.42, 0);
  },
  bobble(g, r, mat, trim) {
    dome(g, mat, r * 1.09, Math.PI / 2, -0.2, v(0, r * 0.1, 0), [1, 1.25, 1]);
    ring(g, trim, r * 1.06, r * 0.15, r * 0.2, -0.2);
    ball(g, trim, r * 0.55, v(0, r * 1.75, -r * 0.25));
  },
  flaps(g, r, mat, trim) {
    dome(g, mat, r * 1.12, Math.PI / 2, -0.1, v(0, r * 0.12, 0), [1, 1.1, 1]);
    box(g, trim, r * 1.5, r * 0.55, r * 0.2, v(0, r * 0.62, r * 0.95)).rotation.x = -0.2;    // the front turned up, all fleece
    for (const s of [-1, 1]) box(g, trim, r * 0.2, r * 1.15, r * 0.8, v(s * r * 1.05, -r * 0.35, -r * 0.05)).rotation.z = s * 0.12;
  },
  band(g, r, mat, trim) {
    for (const [y, m] of [[0.42, mat], [0.55, trim], [0.68, mat]]) mesh(g, new THREE.CylinderGeometry(r * 1.03, r * 1.05, r * 0.13, 20, 1, true), m, v(0, r * y, -r * 0.02)).rotation.x = -0.12;
  },
  hairnet(g, r, mat, trim) {
    for (const x of [-0.62, -0.31, 0, 0.31, 0.62]) mesh(g, new THREE.TorusGeometry(r * 1.12 * Math.sqrt(1 - x * x * 0.8), r * 0.12, 6, 14, Math.PI), mat, v(x * r, r * 0.12, 0)).rotation.y = Math.PI / 2;
    ring(g, trim, r * 1.07, r * 0.11, r * 0.18);
    for (const s of [-1, 1]) stick(g, trim, r * 0.035, v(s * r * 0.95, r * 0.05, 0), v(s * r * 0.3, -r * 1.02, r * 0.5));
  },
  tophat(g, r, mat, trim) {
    tube(g, mat, r * 0.98, r * 1.06, r * 1.5, r * 0.3, 18, -0.08); brim(g, mat, r * 1.5, r * 0.32); ring(g, trim, r * 1.0, r * 0.1, r * 0.5, 0);
  },
  crown(g, r, mat, trim) {
    mesh(g, new THREE.CylinderGeometry(r * 1.08, r * 1.02, r * 0.4, 20, 1, true), mat, v(0, r * 0.62, 0)).material.side = THREE.DoubleSide;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a) * r * 1.07, z = Math.cos(a) * r * 1.07; mesh(g, new THREE.ConeGeometry(r * 0.26, r * 0.5, 4), mat, v(x, r * 1.02, z)); ball(g, trim, r * 0.09, v(x * 1.02, r * 0.65, z * 1.02)); }
  },
  conductor(g, r, mat, trim) {
    tube(g, mat, r * 1.06, r * 1.12, r * 0.5, r * 0.3, 18, -0.08); tube(g, mat, r * 1.16, r * 1.0, r * 0.22, r * 0.78, 18, -0.08);
    ring(g, trim, r * 1.09, r * 0.05, r * 0.42, -0.08);
    const peak = box(g, new THREE.MeshLambertMaterial({ color: 0x141416 }), r * 1.3, r * 0.07, r * 0.6, v(0, r * 0.32, r * 1.18)); peak.rotation.x = 0.3;
    box(g, trim, r * 0.42, r * 0.24, r * 0.06, v(0, r * 0.68, r * 1.12));                 // the badge
  },
  alpine(g, r, mat, trim) {
    tube(g, mat, r * 1.05, r * 0.72, r * 0.95, r * 0.25, 16, -0.05); brim(g, mat, r * 1.42, r * 0.3, 0, [0.95, 1, 1.05]); ring(g, trim, r * 1.02, r * 0.07, r * 0.42, 0);
    const f = box(g, new THREE.MeshLambertMaterial({ color: 0xf2ead8 }), r * 0.05, r * 1.15, r * 0.24, v(r * 1.0, r * 1.05, -r * 0.2)); f.rotation.set(-0.5, 0, -0.15);
  },
  slug(g, r, mat, trim) {
    const at = [[0.95, 0.75, 0.34], [0.55, 1.12, 0.42], [0, 1.25, 0.46], [-0.55, 1.12, 0.42], [-1.0, 0.72, 0.32], [-1.3, 0.35, 0.18]];
    for (const [z, y, s] of at) ball(g, mat, r * s, v(0, r * y, r * z), [1, 0.85, 1.25]);
    for (const [z, y] of [[0.3, 1.6], [-0.2, 1.62], [-0.65, 1.42]]) ball(g, trim, r * 0.09, v(r * 0.12, r * y, r * z));
    for (const s of [-1, 1]) { stick(g, mat, r * 0.05, v(s * r * 0.12, r * 0.95, r * 1.1), v(s * r * 0.24, r * 1.5, r * 1.35), 6); ball(g, trim, r * 0.08, v(s * r * 0.24, r * 1.52, r * 1.36)); }
  },
  antlers(g, r, mat, trim) {
    dome(g, mat, r * 1.1, Math.PI / 2, -0.15, v(0, r * 0.1, 0), [1, 1.15, 1]);
    for (const s of [-1, 1]) {
      stick(g, trim, r * 0.12, v(s * r * 0.7, r * 0.9, 0), v(s * r * 1.35, r * 1.25, 0), 7);
      const palm = box(g, trim, r * 0.85, r * 0.16, r * 0.8, v(s * r * 1.75, r * 1.5, 0)); palm.rotation.z = s * 0.5;
      for (const z of [-0.35, 0, 0.35]) stick(g, trim, r * 0.08, v(s * r * 2.0, r * 1.62, r * z), v(s * r * 2.25, r * 2.15, r * z * 1.3), 6);
    }
  },
  flatcap(g, r, mat) {
    ball(g, mat, r * 1.16, v(0, r * 0.52, r * 0.08), [1, 0.5, 1.12]).rotation.x = 0.12;
    box(g, mat, r * 1.35, r * 0.08, r * 0.6, v(0, r * 0.4, r * 1.12)).rotation.x = 0.28;
  },
  shark(g, r, mat, trim) {
    ball(g, mat, r * 1.3, v(0, r * 0.75, -r * 0.25), [0.95, 0.85, 1.35]);                   // it has you as far as the eyebrows
    const fin = mesh(g, new THREE.ConeGeometry(r * 0.5, r * 0.9, 4), mat, v(0, r * 2.05, -r * 0.55), [0.3, 1, 1]); fin.rotation.x = -0.45;
    const tail = mesh(g, new THREE.ConeGeometry(r * 0.75, r * 0.7, 4), mat, v(0, r * 0.95, -r * 2.2), [0.22, 1, 1]); tail.rotation.x = -1.2;
    for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.367; mesh(g, new THREE.ConeGeometry(r * 0.12, r * 0.28, 4), trim, v(Math.sin(a) * r * 1.02, r * 0.38, Math.cos(a) * r * 1.12)).rotation.x = Math.PI; }
    for (const s of [-1, 1]) ball(g, new THREE.MeshLambertMaterial({ color: 0x111113 }), r * 0.13, v(s * r * 0.98, r * 1.15, r * 0.6));
  },
  cheese(g, r, mat, trim) {
    const s = new THREE.Shape(); s.moveTo(0, 1.5 * r); s.lineTo(1.35 * r, -1.1 * r); s.lineTo(-1.35 * r, -1.1 * r); s.closePath();
    mesh(g, new THREE.ExtrudeGeometry(s, { depth: r * 0.8, bevelEnabled: false }).rotateX(Math.PI / 2), mat, v(0, r * 1.25, 0));
    for (const [x, y, z, R] of [[-0.55, 1.26, -0.6, 0.24], [0.4, 1.26, -0.3, 0.3], [0, 1.26, 0.6, 0.2], [0.6, 0.85, -1.1, 0.2], [-0.5, 0.8, -1.1, 0.26]]) ball(g, trim, r * R, v(x * r, y * r, z * r), z < -1 ? [1, 1, 0.15] : [1, 0.15, 1]);
  },
  souwester(g, r, mat) {
    dome(g, mat, r * 1.1, Math.PI / 2, -0.05, v(0, r * 0.15, 0), [1, 1.05, 1]);
    const o = mesh(g, new THREE.CylinderGeometry(r * 1.08, r * 1.6, r * 0.45, 20, 1, true), mat, v(0, r * 0.05, -r * 0.28), [0.9, 1, 1.15]); o.material.side = THREE.DoubleSide; o.rotation.x = -0.18;
  },
};
export function glasses(item, r, mat = clothMaterial(item), lens = clothMaterial(item, true)) {
  const g = new THREE.Group(), y = r * 0.18, z = r * 0.97;
  if (item.kind === 'wrap') {
    const band = mesh(g, new THREE.CylinderGeometry(r * 1.03, r * 1.03, r * 0.33, 18, 1, true, -1.15, 2.3), lens, v(0, y, 0));
    band.material.side = THREE.DoubleSide;
    box(g, mat, r * 1.5, r * 0.07, r * 0.1, v(0, y + r * 0.17, z - r * 0.05));
  } else if (item.kind === 'specs') {
    for (const s of [-1, 1]) mesh(g, new THREE.TorusGeometry(r * 0.2, r * 0.03, 5, 14), mat, v(s * r * 0.36, y, z));
  } else if (item.kind === 'aviator') {
    for (const s of [-1, 1]) { ball(g, lens, r * 0.26, v(s * r * 0.36, y - r * 0.05, z), [1, 1, 0.2]); mesh(g, new THREE.TorusGeometry(r * 0.26, r * 0.025, 5, 14), mat, v(s * r * 0.36, y - r * 0.05, z)); }
    box(g, mat, r * 0.4, r * 0.04, r * 0.04, v(0, y + r * 0.12, z + r * 0.02));
  } else if (item.kind === 'hearts') {
    const s = new THREE.Shape(), h = r * 0.3; s.moveTo(0, -h); s.bezierCurveTo(-h * 1.6, h * 0.1, -h * 0.8, h * 1.3, 0, h * 0.45); s.bezierCurveTo(h * 0.8, h * 1.3, h * 1.6, h * 0.1, 0, -h);
    for (const k of [-1, 1]) { mesh(g, new THREE.ExtrudeGeometry(s, { depth: r * 0.08, bevelEnabled: false }), mat, v(k * r * 0.38, y, z)); mesh(g, new THREE.ExtrudeGeometry(s, { depth: r * 0.03, bevelEnabled: false }), lens, v(k * r * 0.38, y, z + r * 0.07), [0.72, 0.72, 1]); }
  } else if (item.kind === 'goggles') {
    mesh(g, new THREE.CylinderGeometry(r * 1.18, r * 1.18, r * 0.62, 18, 1, true, -1.0, 2.0), mat, v(0, y, 0)).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(r * 1.21, r * 1.21, r * 0.44, 18, 1, true, -0.85, 1.7), lens, v(0, y, 0)).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(r * 1.1, r * 1.1, r * 0.22, 18, 1, true, 1.0, Math.PI * 2 - 2), mat, v(0, y + r * 0.05, 0));
  } else if (item.kind === 'groucho') {
    for (const s of [-1, 1]) { mesh(g, new THREE.TorusGeometry(r * 0.25, r * 0.05, 5, 14), mat, v(s * r * 0.36, y, z)); box(g, mat, r * 0.5, r * 0.12, r * 0.12, v(s * r * 0.38, y + r * 0.42, z)).rotation.z = s * -0.2; box(g, mat, r * 0.42, r * 0.16, r * 0.16, v(s * r * 0.2, -r * 0.32, z + r * 0.06)).rotation.z = s * -0.25; }
    ball(g, lens, r * 0.24, v(0, -r * 0.05, z + r * 0.14), [0.85, 1.15, 1]);
  } else if (item.kind === 'shades3d') {
    const blue = new THREE.MeshLambertMaterial({ color: 0x2f7ad8 });
    box(g, mat, r * 1.7, r * 0.5, r * 0.05, v(0, y, z));
    for (const s of [-1, 1]) box(g, s < 0 ? lens : blue, r * 0.55, r * 0.3, r * 0.06, v(s * r * 0.4, y, z + r * 0.01));
  } else {
    for (const s of [-1, 1]) box(g, lens, r * 0.5, r * 0.32, r * 0.06, v(s * r * 0.33, y, z));
    box(g, mat, r * 1.6, r * 0.07, r * 0.07, v(0, y + r * 0.16, z));
  }
  return g;
}
// A shoe for clipless pedals: a foot-shaped upper on a lugged sole, a heel cup and toe cap in the trim, closed by laces, straps
// or straps with a ratchet on top. Everything is in metres before the rider's size k.
function cycling(g, item, k, w, l, mat, trim, skin) {
  const flat = color => { const m = new THREE.MeshLambertMaterial({ color }); m.userData.clean = m.color.clone(); return m; };
  // the foot from above, heel to toe: [z, half width], and how high the upper stands there
  const foot = [[-0.49, 0.2], [-0.45, 0.31], [-0.34, 0.37], [-0.12, 0.35], [0.1, 0.42], [0.26, 0.48], [0.38, 0.42], [0.46, 0.27], [0.495, 0.1]];
  const tall = [0.05, 0.062, 0.066, 0.064, 0.054, 0.042, 0.034, 0.028, 0.022].map(y => y * k), N = 10;
  const sole = item.sole == null ? trim : flat(item.sole), base = 0.016 * k;
  const outline = (grow, from = 0, to = foot.length - 1) => {
    const side = foot.slice(from, to + 1), s = new THREE.Shape();
    side.forEach(([z, x], i) => s[i ? 'lineTo' : 'moveTo'](x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    [...side].reverse().forEach(([z, x]) => s.lineTo(-x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    return s;
  };
  mesh(g, new THREE.ExtrudeGeometry(outline(1.08), { depth: base * 0.7, bevelEnabled: false }).rotateX(-Math.PI / 2), sole, v(0, base * 0.35, 0));
  for (const z of [-0.4, -0.31, 0.2, 0.3, 0.4]) box(g, sole, w * (z === 0.4 ? 0.6 : 0.78), base * 0.7, 0.012 * k, v(0, base * 0.2, z * l));   // the lugs
  // the upper: rings from heel to toe, each an arch over the foot; `shell` lays a piece of the same shape over it, grown a little
  const shell = (m, from, to, grow, lift = 1) => {
    const pos = [], idx = [];
    for (let i = from; i <= to; i++) for (let j = 0; j <= N; j++) {
      const a = j / N * Math.PI, c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 0.55 * foot[i][1] * w * grow;
      pos.push(x, base + Math.sin(a) ** 0.7 * tall[i] * grow * lift, foot[i][0] * l * (1 + (grow - 1) / 3));
    }
    for (let i = 0; i < to - from; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    for (let j = 1; j < N; j++) { const e = (to - from) * (N + 1); idx.push(0, j + 1, j, e, e + j, e + j + 1); }          // both ends closed
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => i % 3 ? [] : [0, 0]), 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(g, geo, m, v(0, 0, 0));
  };
  const open = item.close === 'sandal';
  shell(open ? skin : mat, 0, 8, open ? 0.93 : 1);
  shell(open ? mat : trim, 0, 2, 1.035, 0.7);          // the heel cup
  if (!open) shell(trim, 6, 8, 1.05, 0.95);            // the toe cap
  const top = z => { let i = 0; while (i < 7 && foot[i + 1][0] < z) i++; const f = (z - foot[i][0]) / (foot[i + 1][0] - foot[i][0]); return [base + tall[i] + (tall[i + 1] - tall[i]) * f, (tall[i + 1] - tall[i]) / ((foot[i + 1][0] - foot[i][0]) * l), 2 * w * (foot[i][1] + (foot[i + 1][1] - foot[i][1]) * f)]; };
  const over = (m, z, wide, t, deep, x = 0, turn = 0) => { const [y, slope] = top(z), o = box(g, m, wide, t, deep, v(x, y + t * 0.3, z * l)); o.rotation.set(-Math.atan(slope), turn, 0); return o; };
  if (!item.close || item.close === 'lace') {
    const lace = flat(item.lace ?? 0xd8d8d2);
    over(trim, 0.06, w * 0.34, 0.004 * k, l * 0.3);    // the tongue
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) over(lace, -0.06 + i * 0.058, w * 0.44, 0.0045 * k, 0.0055 * k, 0, s * 0.24);   // laces, crossed
    for (const s of [-1, 1]) over(lace, -0.09, w * 0.26, 0.005 * k, 0.006 * k, s * w * 0.13, s * 0.7);                                    // the bow
  } else {
    const strap = (i, z) => {                          // a band over the foot, from sole to sole
      const [y, , wide] = top(z), pts = Array.from({ length: 9 }, (_, j) => { const a = j / 8 * Math.PI, c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.55 * wide / 2 * 1.04, base + Math.sin(a) ** 0.7 * (y - base) * 1.05]; });
      for (let j = 0; j < 8; j++) { const [x0, y0] = pts[j], [x1, y1] = pts[j + 1]; box(g, open ? mat : trim, Math.hypot(x1 - x0, y1 - y0) * 1.08, 0.003 * k, 0.026 * k, v((x0 + x1) / 2, (y0 + y1) / 2, z * l)).rotation.z = Math.atan2(y1 - y0, x1 - x0); }
    };
    (open ? [0.27, 0.1, -0.12] : [0.2, 0.07, -0.07]).forEach((z, i) => strap(i, z));
    if (item.close === 'buckle') { over(flat(0xb9bdc4), -0.07, w * 0.34, 0.009 * k, 0.02 * k, w * 0.12); over(flat(0x26262a), -0.07, w * 0.16, 0.013 * k, 0.014 * k, w * 0.2); }
  }
}
// A shoe, its sole on the group's origin, toe towards +z. k is the rider's size; skin shows in a sandal.
// A grill over the teeth: an upper and a lower row in gold, set with diamonds, showing between the lips. r is the head's
// radius; the group's origin is the head's centre, facing +z.
export function grill(item, r, mat = clothMaterial(item), trim = clothMaterial(item, true)) {
  const g = new THREE.Group(), arc = 1.1;
  for (const [y, m, t] of [[-0.4, mat, 0.075], [-0.53, trim, 0.06]]) {
    const row = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, r * t, 6, 14, arc).rotateX(Math.PI / 2).rotateY(arc / 2 - Math.PI / 2), m);
    row.position.y = y * r;
    row.scale.set(1, 1.5, 1);
    g.add(row);
  }
  return g;
}
export function shoe(item, k = 1, mat = clothMaterial(item), trim = clothMaterial(item, true), skin = new THREE.MeshLambertMaterial({ color: SKIN[2] })) {
  const g = new THREE.Group(), w = 0.095 * k, l = 0.26 * k, kind = item.kind;
  if (kind !== 'cleat') box(g, kind === 'skate' || kind === 'hitop' ? trim : mat === trim ? mat : trim, w * 1.04, 0.018, l * 1.02, v(0, 0.009, 0));   // sole
  if (kind === 'sandal') {
    box(g, skin, w * 0.9, 0.04, l * 0.95, v(0, 0.035, 0));
    for (const z of [-0.06, 0.04]) box(g, mat, w * 1.02, 0.014, 0.025, v(0, 0.05, z * k));
  } else if (kind === 'cleat') {
    cycling(g, item, k, w, l, mat, trim, skin);
  } else if (kind === 'clog') {
    ball(g, mat, 0.05 * k, v(0, 0.035, l * 0.2), [1.02, 0.85, 1.65]);
    box(g, mat, w * 0.98, 0.03, l * 0.6, v(0, 0.032, -l * 0.18));
    box(g, skin, w * 0.7, 0.03, l * 0.35, v(0, 0.058, -l * 0.25));
    mesh(g, new THREE.TorusGeometry(w * 0.52, 0.007, 5, 12, Math.PI), trim, v(0, 0.06, -l * 0.18)).rotation.set(Math.PI / 2 - 0.5, 0, Math.PI);
  } else if (kind === 'bunny') {
    ball(g, mat, 0.06 * k, v(0, 0.045, l * 0.12), [0.95, 0.85, 1.75]);
    for (const s of [-1, 1]) { ball(g, mat, 0.02 * k, v(s * 0.022 * k, 0.12, l * 0.2), [0.8, 2.6, 0.5]).rotation.x = -0.5; ball(g, new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), 0.006 * k, v(s * 0.022 * k, 0.075, l * 0.43)); }
    ball(g, trim, 0.011 * k, v(0, 0.058, l * 0.5));
  } else {
    const h = kind === 'hitop' ? 0.1 : kind === 'boot' || kind === 'tall' ? 0.11 : 0.055;
    box(g, mat, w, h, l * 0.97, v(0, 0.018 + h / 2, -0.005));
    if (kind === 'hitop') box(g, trim, w * 1.02, 0.03, 0.05 * k, v(0, 0.035, l * 0.44));          // the rubber toe cap
    if (kind === 'skate' && !item.pattern) for (const s of [-1, 1]) box(g, trim, 0.004, 0.02, 0.09 * k, v(s * w / 2, 0.045, -0.02)).rotation.x = -0.35;   // the side stripe
  }
  return g;
}

// Hair on a head of radius r (origin the head's centre); hatted is true when something covers the top.
function hair(g, style, mat, r, hatted) {
  const top = !hatted;
  if (style === 'bald') return;
  if (style === 'buzz' && top) dome(g, mat, r * 1.015, Math.PI * 0.5, -0.3, v(0, 0, 0));
  if (['short', 'mullet', 'ponytail', 'bun'].includes(style) && top) dome(g, mat, r * 1.05, Math.PI * 0.52, -0.38, v(0, 0, 0));
  if (style === 'shaggy' || style === 'long') dome(g, mat, r * (top ? 1.1 : 1.02), Math.PI * 0.62, -0.5, v(0, -r * 0.02, -r * 0.02), [1, 1.05, 1]);
  if (style === 'curly') for (let i = 0; i < 11; i++) {
    const a = i * 2.4, up = 0.35 + 0.55 * ((i * 7) % 11) / 11;
    if (top || up < 0.6) ball(g, mat, r * 0.32, v(Math.cos(a) * r * Math.sqrt(1 - up * up), r * up, Math.sin(a) * r * Math.sqrt(1 - up * up) - r * 0.15));
  }
  if (style === 'afro') ball(g, mat, r * 1.2, v(0, r * 0.42, -r * 0.45));   // off the face: the hairline is above the eyes
  if (style === 'mullet') ball(g, mat, r * 0.5, v(0, -r * 0.75, -r * 0.72), [1.3, 1.6, 0.6]);
  if (style === 'long') ball(g, mat, r * 0.6, v(0, -r * 0.95, -r * 0.7), [1.6, 2.1, 0.7]);
  if (style === 'ponytail') { ball(g, mat, r * 0.2, v(0, 0, -r * 1.05)); ball(g, mat, r * 0.18, v(0, -r * 0.45, -r * 1.12), [1, 2.4, 1]); }
  if (style === 'bun') ball(g, mat, r * 0.3, v(0, r * 0.75, -r * 0.75));
}
function beard(g, style, mat, stubble, r) {
  const jaw = (mat, R, from) => mesh(g, new THREE.SphereGeometry(R, 14, 7, Math.PI / 2 - 1.25, 2.5, from * Math.PI, (1 - from) * Math.PI * 0.92), mat);
  const lip = () => box(g, mat, r * 0.75, r * 0.13, r * 0.16, v(0, -r * 0.33, r * 0.95));
  if (style === 'stubble') jaw(stubble, r * 1.01, 0.56);
  if (style === 'moustache') lip();
  if (style === 'goatee') { lip(); ball(g, mat, r * 0.28, v(0, -r * 0.82, r * 0.55), [1, 1.2, 0.9]); }
  if (style === 'chops') { lip(); for (const s of [-1, 1]) ball(g, mat, r * 0.3, v(s * r * 0.82, -r * 0.35, r * 0.3), [0.5, 1.4, 1]); }
  if (style === 'full' || style === 'big') { jaw(mat, r * 1.06, 0.55); lip(); ball(g, mat, r * 0.42, v(0, -r * 0.78, r * 0.5)); }
  if (style === 'big') ball(g, mat, r * 0.55, v(0, -r * 1.25, r * 0.55), [1.2, 1.5, 0.9]);
}

// Dress a rider on the bike. L is the bike's layout for this rider's size k; who is { kit, look }. Returns the body
// (a group that moves as one), the limbs (bones of pieces, re-aimed by poseBike), where a helmet lamp goes, and the
// clothes' materials (for tint()).
export function dressRider(bike, L, who, pedal, k) {
  const look = { ...START_LOOK, ...who?.look }, on = wearing({ ...START, ...who?.kit }, pedal);
  const item = slot => on[slot] && on[slot] !== 'none' ? CLOTH[on[slot]] : null;
  const top = item('top'), over = item('over'), layer = on.layer ?? 'on', coat = over && layer === 'on' ? over : null, bottoms = item('bottoms'), socks = item('socks'), shoes = item('shoes');
  const dyed = [], skin = new THREE.MeshLambertMaterial({ color: SKIN[look.skin] ?? SKIN[2] });
  const hairCol = HAIR_COLOR[look.hairColor] ?? HAIR_COLOR.brown, hairMat = new THREE.MeshLambertMaterial({ color: hairCol });
  const stubble = new THREE.MeshLambertMaterial({ color: new THREE.Color(SKIN[look.skin] ?? SKIN[2]).lerp(new THREE.Color(hairCol), 0.5) });
  const cloth = (it, trim) => { const m = clothMaterial(it, trim); dyed.push(m); return m; };
  const topM = cloth(top), topTrim = cloth(top, true), botM = cloth(bottoms), botTrim = cloth(bottoms, true);
  const V = p => v(p[0], p[1], p[2]);
  const hip = V(L.hip), neck = V(L.shoulder).setX(0), spine = neck.clone().sub(hip).normalize(), back = v(0, spine.z, -spine.y);
  const body = new THREE.Group();
  bike.add(body);

  // Torso and hips.
  const R = 0.125 * k, chestTop = neck.clone().addScaledVector(spine, 0.02);
  const chest = stick(body, topM, R, hip.clone().addScaledVector(spine, 0.05), chestTop);
  if (top.pattern) chest.material.map = chest.material.map;   // prints wrap round the chest
  ball(body, top.kind === 'tank' ? skin : topM, R, chestTop, top.kind === 'tank' ? [1.15, 0.7, 0.9] : [1.35, 0.8, 1]);   // shoulders
  if (top.kind === 'tank') ball(body, topM, R * 0.98, chestTop.clone().addScaledVector(spine, -0.02), [1.05, 0.75, 0.95]);
  ball(body, botM, 0.13 * k, hip.clone().addScaledVector(spine, 0.04), [1.15, 0.9, 1]);
  const front = (along, out) => hip.clone().addScaledVector(spine, along).addScaledVector(back, -out);
  const collar = (m, r = 0.055) => mesh(body, new THREE.TorusGeometry(r * k, 0.014 * k, 6, 16), m, neck.clone().addScaledVector(spine, 0.06)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
  if (top.kind === 'pocket') box(body, topTrim, 0.07 * k, 0.08 * k, 0.012, front(0.36 * k, R)).position.x = 0.055 * k;
  if (top.kind === 'graphic') box(body, topTrim, 0.13 * k, 0.1 * k, 0.012, front(0.3 * k, R)).quaternion.setFromUnitVectors(UP, spine);
  if (top.kind === 'ringer' || top.kind === 'jersey' || top.kind === 'fleece') collar(topTrim, top.kind === 'ringer' ? 0.055 : 0.06);
  if (top.kind === 'fleece') box(body, topTrim, 0.05 * k, 0.12 * k, 0.012, front(0.39 * k, R)).quaternion.setFromUnitVectors(UP, spine);   // the snap placket
  if (top.kind === 'shell') { collar(topM, 0.07); stick(body, topTrim, 0.006, front(0.06, R + 0.003), front(0.43 * k, R + 0.003)); }
  const letter = (it, r, from = 0.02) => {               // its words, across the back and smaller on the chest
    const m = wordsMaterial(it), small = it.says.length === 1;
    dyed.push(m);
    for (const [turn, wide, high, at] of [[Math.PI, 1.9, 0.2, 0.3], [0, 1.15, 0.11, 0.33]]) {
      const o = mesh(body, new THREE.CylinderGeometry(r * 1.015, r * 1.015, high * k * (small ? 0.8 : 1), 14, 1, true, turn - wide / 2, wide), m, hip.clone().addScaledVector(spine, (at + from) * k));
      o.quaternion.setFromUnitVectors(UP, spine); o.castShadow = false; o.userData.decal = true;
    }
  };
  if (top.says && !coat) letter(top, R);
  if (top.art && !coat) {                                // a drawn print, across the chest
    const m = artMaterial(top), o = mesh(body, new THREE.CylinderGeometry(R * 1.015, R * 1.015, 0.105 * k, 12, 1, true, -0.85, 1.7), m, hip.clone().addScaledVector(spine, 0.35 * k));
    dyed.push(m); o.quaternion.setFromUnitVectors(UP, spine); o.castShadow = false;
  }
  if (top.kind === 'sweater') { collar(topTrim, 0.06); stick(body, topTrim, R * 1.05, hip.clone().addScaledVector(spine, 0.03 * k), hip.clone().addScaledVector(spine, 0.08 * k)); }
  if (top.patch) { box(body, topTrim, 0.06 * k, 0.03 * k, 0.012, front(0.37 * k, R)).position.x = 0.055 * k; }   // the name over the pocket
  if (top.kind === 'tuxedo') {
    box(body, topTrim, 0.09 * k, 0.24 * k, 0.012, front(0.31 * k, R)).quaternion.setFromUnitVectors(UP, spine);
    for (const s of [-1, 1]) { const o = mesh(body, new THREE.ConeGeometry(0.022 * k, 0.04 * k, 4), topM, front(0.43 * k, R + 0.012).add(v(s * 0.02 * k, 0, 0))); o.rotation.z = s * Math.PI / 2; }
    for (const a of [0.24, 0.31]) ball(body, topM, 0.007 * k, front(a * k, R + 0.01));
  }
  if (top.kind === 'pile') {                             // the Sköll jacket: a high-loft wool body, tough black panels over the shoulders, a tall collar
    const face = (x, along, out = 0) => front(along * k, Math.sqrt(R ** 2 - (x * k) ** 2) + out).setX(x * k), plain = color => new THREE.MeshLambertMaterial({ color });
    mesh(body, new THREE.SphereGeometry(R, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.36), topTrim, chestTop, [1.37, 0.84, 1.04]).quaternion.setFromUnitVectors(UP, spine.clone().addScaledVector(back, 0.35).normalize());
    stick(body, topM, R * 1.06, hip.clone().addScaledVector(spine, 0.025 * k).addScaledVector(back, 0.018 * k), hip.clone().addScaledVector(spine, 0.13 * k).addScaledVector(back, 0.004 * k));   // the longer back
    stick(body, topM, 0.07 * k, neck.clone().addScaledVector(spine, 0.06 * k), neck.clone().addScaledVector(spine, 0.155 * k));
    stick(body, topTrim, 0.007 * k, face(0.02, 0.08, 0.004), face(0.02, 0.44, 0.004), 6);                  // the zip, off centre
    box(body, plain(0xc23a4a), 0.012 * k, 0.045 * k, 0.012, face(0.02, 0.4, 0.012)).quaternion.setFromUnitVectors(UP, spine);   // its woven pull
    for (const s of [-1, 1]) stick(body, topTrim, 0.007 * k, face(s * 0.09, 0.13, 0.003), face(s * 0.085, 0.25, 0.003), 6);   // hand pockets
    box(body, plain(0x2aa5dc), 0.014 * k, 0.014 * k, 0.006, face(0.07, 0.34, 0.002)).quaternion.setFromUnitVectors(UP, spine);   // the maker's mark
    for (let i = 0; i < 5; i++) {                        // the embroidery: an arc of stitches on the right shoulder
      const a = 0.5 + i * 0.5, d = v(-0.62 + 0.16 * Math.cos(a), 0.72, 0.12 + 0.2 * Math.sin(a)).normalize();
      ball(body, plain(i % 2 ? 0xe9e4da : 0xc23a4a), 0.007 * k, chestTop.clone().add(v(d.x * R * 1.35, d.y * R * 0.85, d.z * R * 1.03)));
    }
  }
  if (top.kind === 'shirt') for (const s of [-1, 1]) box(body, topM, 0.06 * k, 0.012, 0.05 * k, neck.clone().addScaledVector(spine, 0.04).add(v(s * 0.04 * k, 0, 0.05 * k))).rotation.z = s * 0.5;
  if (bottoms.kind === 'gshorts') mesh(body, new THREE.TorusGeometry(0.135 * k, 0.012 * k, 6, 20), botTrim, hip.clone().addScaledVector(spine, 0.1)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);

  // Head, neck, face, hair and beard, then the hat and glasses.
  const headR = 0.105 * (0.6 + 0.4 * k), head = neck.clone().addScaledVector(spine, 0.19 * k).add(v(0, 0.04 * k, 0.02 * k));
  const neckM = stick(body, skin, 0.045 * k, neck.clone().addScaledVector(spine, 0.04), head), headM = ball(body, skin, headR, head);
  const face = new THREE.Group();
  face.position.copy(head);
  body.add(face);
  const eyeM = new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), hatItem = item('head'), glass = item('eyes');
  if (!glass) for (const s of [-1, 1]) ball(face, eyeM, headR * 0.12, v(s * headR * 0.38, headR * 0.15, headR * 0.93));
  hair(face, look.hair, hairMat, headR, !!hatItem && look.hair !== 'afro' && !['band', 'crown', 'hairnet', 'cone'].includes(hatItem.kind));
  beard(face, look.beard, hairMat, stubble, headR);
  if (hatItem) { const h = hat(hatItem, headR, cloth(hatItem), cloth(hatItem, true)); if (look.hair === 'afro' && hatItem.kind !== 'bandana') h.position.y = headR * 0.4; face.add(h); }
  if (glass) face.add(glasses(glass, headR, cloth(glass), cloth(glass, true)));
  const mouth = item('mouth');
  if (mouth) face.add(grill(mouth, headR, cloth(mouth), cloth(mouth, true)));

  // In first person (main.js) the head, neck, hair, hat and glasses are hidden, and so is the torso (below); the eye is a
  // helmet camera 35 cm over the head and 34 cm back, looking down past where the chest was to the bars, hands and knees.
  const hide = [neckM, headM, face], sleeves = [];
  const eye = new THREE.Object3D();
  eye.position.copy(head).add(v(0, 0.35 * k, -0.34 * k));
  body.add(eye);
  // Where a cat rides on your shoulders (animals.js, given a treat): lying across the back of them behind the neck, head to the left.
  const perch = new THREE.Object3D();
  perch.position.copy(chestTop).addScaledVector(back, R * 0.55).add(v(-0.13 * k, -0.01 * k, 0));
  perch.rotation.y = Math.PI / 2;
  body.add(perch);

  // Carried things.
  const carry = item('carry');
  if (carry?.kind === 'hippack') {
    box(body, cloth(carry), 0.22 * k, 0.1 * k, 0.08 * k, hip.clone().addScaledVector(spine, 0.06).addScaledVector(back, 0.15 * k)).quaternion.setFromUnitVectors(UP, spine);
    mesh(body, new THREE.TorusGeometry(0.142 * k, 0.01 * k, 5, 20), cloth(carry, true), hip.clone().addScaledVector(spine, 0.06)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
  }
  if (carry?.kind === 'daypack') {
    box(body, cloth(carry), 0.26 * k, 0.34 * k, 0.12 * k, hip.clone().addScaledVector(spine, 0.27 * k).addScaledVector(back, R + 0.03 * k)).quaternion.setFromUnitVectors(UP, spine);
    for (const s of [-1, 1]) stick(body, cloth(carry, true), 0.012 * k, chestTop.clone().add(v(s * 0.08 * k, 0, 0)).addScaledVector(back, -R * 0.9), hip.clone().addScaledVector(spine, 0.2).add(v(s * 0.1 * k, 0, 0)).addScaledVector(back, -R * 0.95));
  }
  if (carry?.kind === 'musette') {
    // Slung over the right shoulder, the strap across the chest and the back, the bag lying flat on the small of the
    // back on the left, tipped with the spine (it used to hang in the air beside the saddle).
    const bagAt = hip.clone().addScaledVector(spine, 0.13 * k).addScaledVector(back, R * 0.95).add(v(-0.1 * k, 0, 0));
    const shoulder = chestTop.clone().add(v(0.09 * k, 0, 0)), strap = cloth(carry, true);
    stick(body, strap, 0.01 * k, shoulder.clone().addScaledVector(back, -R * 0.75), hip.clone().addScaledVector(spine, 0.12 * k).addScaledVector(back, -R * 0.55).add(v(-0.15 * k, 0, 0)));
    stick(body, strap, 0.01 * k, hip.clone().addScaledVector(spine, 0.12 * k).addScaledVector(back, -R * 0.55).add(v(-0.15 * k, 0, 0)), bagAt.clone().add(v(-0.1 * k, 0.04 * k, 0)));
    stick(body, strap, 0.01 * k, shoulder.clone().addScaledVector(back, R * 0.8), bagAt.clone().addScaledVector(spine, 0.08 * k).add(v(0.05 * k, 0, 0)));
    box(body, cloth(carry), 0.22 * k, 0.2 * k, 0.05 * k, bagAt).quaternion.setFromUnitVectors(UP, spine);
  }
  if (carry?.kind === 'neckerchief') {
    const n = neck.clone().addScaledVector(spine, 0.05);
    mesh(body, new THREE.TorusGeometry(0.05 * k, 0.018 * k, 6, 14), cloth(carry), n).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
    mesh(body, new THREE.ConeGeometry(0.05 * k, 0.09 * k, 4), cloth(carry), n.clone().addScaledVector(back, -0.06 * k).addScaledVector(spine, -0.05 * k)).rotation.x = Math.PI;
  }

  const round = (m, r, t, at) => { const o = mesh(body, new THREE.TorusGeometry(r * k, t * k, 6, 20), m, at); o.quaternion.setFromUnitVectors(v(0, 0, 1), spine); return o; };
  const throat = neck.clone().addScaledVector(spine, 0.1 * k);   // where a neck comes out of the shoulders
  if (carry?.kind === 'boa' || carry?.kind === 'lei') {   // tufts or flowers all round the neck, the ends hanging down in front
    const m = cloth(carry), m2 = cloth(carry, true), lei = carry.kind === 'lei', n = lei ? 18 : 14, side = v(1, 0, 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, low = Math.max(0, Math.cos(a)), at = throat.clone().addScaledVector(side, Math.sin(a) * 0.11 * k).addScaledVector(back, -Math.cos(a) * 0.105 * k - low * 0.04 * k).addScaledVector(spine, -low * (lei ? 0.2 : 0.06) * k);
      ball(body, i % 2 && lei ? m2 : m, (lei ? 0.022 : 0.045) * k, at);
    }
    if (!lei) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ball(body, m, (0.042 - i * 0.003) * k, front((0.38 - i * 0.055) * k, R + 0.02).add(v(s * (0.06 + 0.006 * i) * k, 0, 0)));
  }
  if (carry?.kind === 'scarf') {
    const m = cloth(carry);
    round(m, 0.066, 0.034, throat); round(m, 0.066, 0.028, neck.clone().addScaledVector(spine, 0.135 * k));
    stick(body, m, 0.03 * k, throat.clone().addScaledVector(back, 0.05 * k), throat.clone().addScaledVector(back, (0.15) * k).addScaledVector(spine, -0.36 * k), 8).scale.x = 1.5;   // the long end, down your back
    stick(body, m, 0.028 * k, front(0.43 * k, R * 0.7).setX(0.05 * k), front(0.2 * k, R + 0.02).setX(0.06 * k), 8);
  }
  if (carry?.kind === 'bowtie') { const m = cloth(carry); for (const s of [-1, 1]) mesh(body, new THREE.ConeGeometry(0.028 * k, 0.05 * k, 4), m, throat.clone().addScaledVector(back, -0.075 * k).add(v(s * 0.03 * k, 0, 0))).rotation.z = s * Math.PI / 2; }
  if (carry?.kind === 'bell') { round(cloth(carry, true), 0.075, 0.009, throat); mesh(body, new THREE.CylinderGeometry(0.026 * k, 0.048 * k, 0.085 * k, 4), cloth(carry), throat.clone().addScaledVector(back, -(R + 0.03)).addScaledVector(spine, -0.17 * k)).quaternion.setFromUnitVectors(UP, spine); }
  if (bottoms.kind === 'overalls') {                     // the bib up the chest, and its straps over the shoulders to the back
    const bib = (turn, wide, high, at) => mesh(body, new THREE.CylinderGeometry(R * 1.04, R * 1.04, high * k, 12, 1, true, turn - wide / 2, wide), botM, hip.clone().addScaledVector(spine, at * k)).quaternion.setFromUnitVectors(UP, spine);
    if (!coat) {
      botM.side = THREE.DoubleSide;
      stick(body, botM, R * 1.04, hip.clone().addScaledVector(spine, 0.03 * k), hip.clone().addScaledVector(spine, 0.15 * k));
      bib(0, 1.7, 0.2, 0.24); bib(Math.PI, 1.0, 0.1, 0.19);
      for (const s of [-1, 1]) {
        const strap = chestTop.clone().addScaledVector(spine, 0.075 * k).add(v(s * 0.075 * k, 0, 0));
        stick(body, botM, 0.014 * k, front(0.32 * k, R).setX(s * 0.065 * k), strap.clone().addScaledVector(back, -0.075 * k), 6);
        stick(body, botM, 0.014 * k, strap.clone().addScaledVector(back, -0.08 * k), strap.clone().addScaledVector(back, 0.08 * k), 6);
        stick(body, botM, 0.014 * k, strap.clone().addScaledVector(back, 0.08 * k), front(0.2 * k, -R).setX(s * 0.02 * k), 6);
        ball(body, botTrim, 0.012 * k, front(0.32 * k, R + 0.012).setX(s * 0.065 * k));
      }
    }
  }
  if (bottoms.kind === 'kilt') ball(body, botM, 0.148 * k, hip.clone().addScaledVector(spine, 0.03), [1.15, 0.85, 1.05]);

  // The layer over the top (apparel.js): worn, or tied round the waist by its sleeves. Packed on the bike, bikeMesh.js draws it.
  const overM = over && layer !== 'bike' ? cloth(over) : null, overT = overM && cloth(over, true), OR = R * (over?.kind === 'puffer' ? 1.24 : over?.kind === 'pile' || over?.kind === 'fleece' ? 1.15 : 1.1);
  const up = t => hip.clone().addScaledVector(spine, t * k);
  if (over && layer === 'waist') {
    round(overM, 0.142, 0.022, up(0.09));
    const cape = box(body, overM, 0.27 * k, 0.26 * k, 0.03 * k, up(0.02).addScaledVector(back, 0.15 * k).add(v(0, -0.09 * k, -0.02 * k))); cape.rotation.x = 0.18;   // hanging over your seat
    if (over.kind === 'hoodie') ball(body, overM, 0.07 * k, up(-0.06).addScaledVector(back, 0.18 * k).add(v(0, -0.09 * k, 0)), [1.2, 0.8, 0.5]);
    ball(body, overM, 0.032 * k, up(0.09).addScaledVector(back, -0.16 * k));                                                                  // the knot
    for (const s of [-1, 1]) { const from = up(0.09).addScaledVector(back, -0.165 * k), to = from.clone().add(v(s * 0.05 * k, -0.15 * k, 0.03 * k)); stick(body, overM, 0.026 * k, from, to, 8); if (over.trim) ball(body, overT, 0.027 * k, to); }
  }
  if (coat) {
    const kind = coat.kind, sheet = kind === 'cape' || kind === 'hero', at = (along, out = 0) => front(along * k, OR + out);
    const seam = (a, b, r = 0.006) => stick(body, overT, r * k, at(a, 0.002), at(b, 0.002), 6);
    if (kind === 'hero') {                               // a cape and nothing else: tied at the throat, off the shoulders and out behind
      overM.side = THREE.DoubleSide;
      const g = new THREE.CylinderGeometry(R * 1.12, R * 2.3, 0.62 * k, 14, 3, true, Math.PI - 1.15, 2.3);
      mesh(body, g, overM, up(0.16).addScaledVector(back, 0.05 * k)).quaternion.setFromUnitVectors(UP, spine);
      ball(body, overM, OR, chestTop.clone().addScaledVector(back, 0.03 * k), [1.3, 0.8, 0.95]);
      round(overT, 0.062, 0.014, throat);
    } else if (sheet) {                                  // a rain cape or a poncho: one cone from the neck to the hips, the arms out under it
      overM.side = THREE.DoubleSide;
      mesh(body, new THREE.CylinderGeometry(0.06 * k, R * 1.95, 0.46 * k, 18, 1, true), overM, up(0.31), [1.15, 1, 1]).quaternion.setFromUnitVectors(UP, spine);
      ball(body, overM, OR * 1.06, chestTop.clone().addScaledVector(spine, -0.05 * k), [1.4, 1.15, 1.06]);
      ball(body, overM, OR * 1.03, chestTop, [1.38, 0.86, 1.04]);     // and over the shirt's own shoulders
      round(overT, 0.062, 0.02, throat);
    } else {
      stick(body, overM, OR, up(kind === 'robe' || kind === 'pile' ? 0.0 : 0.05), chestTop, 14);
      const sleeveless = !coat.sleeve;
      ball(body, overM, OR, chestTop, sleeveless ? [1.12, 0.76, 1] : [1.33, 0.8, 1]);
      if (kind === 'hoodie') {
        ball(body, overM, 0.085 * k, neck.clone().addScaledVector(spine, 0.08 * k).addScaledVector(back, 0.085 * k), [1.25, 0.75, 0.85]);   // the hood, down
        round(overM, 0.068, 0.024, throat);
        mesh(body, new THREE.CylinderGeometry(OR * 1.03, OR * 1.03, 0.1 * k, 10, 1, true, -0.62, 1.24), overM, up(0.15)).quaternion.setFromUnitVectors(UP, spine);
        for (const s of [-1, 1]) stick(body, new THREE.MeshLambertMaterial({ color: 0xeeeae0 }), 0.004 * k, at(0.42, 0.004).setX(s * 0.03 * k), at(0.32, 0.006).setX(s * 0.034 * k), 5);   // its strings
      } else if (kind === 'puffer') {
        for (const t of [0.09, 0.17, 0.25, 0.33]) mesh(body, new THREE.TorusGeometry(OR * 0.97, 0.022 * k, 7, 20), overM, up(t)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);   // quilted in rolls
        round(overM, 0.068, 0.032, throat); seam(0.07, 0.43);
        mesh(body, new THREE.SphereGeometry(OR, 14, 5, 0, Math.PI * 2, 0, Math.PI * 0.32), overT, chestTop, sleeveless ? [1.14, 0.78, 1.02] : [1.35, 0.82, 1.02]).quaternion.setFromUnitVectors(UP, spine);   // the yoke
      } else if (kind === 'varsity') {
        round(overT, 0.066, 0.022, throat); round(overT, OR / k * 0.96, 0.016, up(0.07)); seam(0.08, 0.43, 0.004);
        for (const t of [0.14, 0.21, 0.28, 0.35]) ball(body, overT, 0.009 * k, at(t, 0.003));
      } else if (kind === 'robe') {
        ball(body, overM, 0.148 * k, up(0.04), [1.15, 0.9, 1.02]);
        round(overT, 0.068, 0.02, throat); round(overT, OR / k * 0.99, 0.014, up(0.12));       // the collar and the belt
        for (const s of [-1, 1]) stick(body, overT, 0.013 * k, at(0.43, 0).setX(s * 0.045 * k), at(0.12, 0.002).setX(s * 0.008 * k), 6);
      } else if (kind === 'vest') {
        for (const s of [-1, 1]) { stick(body, overT, 0.012 * k, at(0.08).setX(s * 0.05 * k), at(0.42).setX(s * 0.05 * k), 6); stick(body, overT, 0.012 * k, front(0.08 * k, -OR).setX(s * 0.05 * k), front(0.42 * k, -OR).setX(s * 0.05 * k), 6); }
        round(overT, OR / k, 0.012, up(0.16));
      } else {                                           // jackets: a collar, a zip or a placket, two chest pockets, cuffs and a hem
        round(kind === 'jacket' && !over.pattern ? overT : overM, 0.07, 0.022, throat); seam(0.06, 0.43);
        for (const s of [-1, 1]) box(body, overT, 0.055 * k, 0.008 * k, 0.008, at(0.35, 0.002).setX(s * 0.055 * k)).quaternion.setFromUnitVectors(UP, spine);
        if (kind === 'fringe') for (const [t, n] of [[0.36, 9], [0.3, 7]]) for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * 0.2 * k; stick(body, overT, 0.004 * k, front(t * k, -Math.sqrt(OR * OR - x * x) - 0.004).setX(x), front((t - 0.11) * k, -Math.sqrt(OR * OR - x * x) - 0.012).setX(x), 4); }
      }
      if (coat.says) letter(coat, OR, 0.03);
    }
  }

  // Limbs: pieces along each bone, from its start (0) to its end (1). The bike moves them; they hang off the bike.
  const piece = (list, m, r, t0, t1) => { const s = stick(bike, m, r, v(0, 0, 0), v(0, 1, 0)); s.userData.t = [t0, t1]; list.push(s); };
  const len = bottoms.len ?? 0.6, sleeve = top.sleeve ?? 0.3, hands = item('hands'), wrist = item('wrist');
  const handMat = hands ? cloth(hands) : skin, socksMat = socks ? cloth(socks) : null, socksTrim = socks ? cloth(socks, true) : null;
  const wide = bottoms.kind === 'kilt' ? 1.4 : bottoms.kind === 'baggies' || bottoms.kind === 'cargo' ? 1.15 : bottoms.kind === 'lycra' ? 0.97 : 1.05;
  const limbs = [-1, 1].map(s => {
    const L = { thigh: [], shin: [], arm: [] };
    // Thigh: the shorts to their hem (a frayed or turned-up hem in the trim colour), then bare leg.
    piece(L.thigh, botM, 0.068 * k * wide, 0, Math.min(1, len));
    if (len < 1 && bottoms.trim && bottoms.kind !== 'gshorts') piece(L.thigh, botTrim, 0.07 * k * wide, len - 0.05, len);
    if (len < 1) piece(L.thigh, skin, 0.058 * k, len - 0.02, 1);
    // Shin: trousers (the drive side rolled up to mid-shin), the sock from the shoe up, bare leg between.
    if (coat?.kind === 'robe') piece(L.thigh, overM, 0.082 * k * Math.max(1, wide), 0, 0.55);   // the skirts of a long coat
    const rolled = bottoms.roll && s < 0, legTo = len > 1 ? (rolled ? 0.5 : 1) : 0;
    if (legTo) piece(L.shin, botM, 0.06 * k * wide, 0, legTo);
    if (rolled) piece(L.shin, botTrim, 0.066 * k, 0.43, 0.53);
    const sockFrom = !socks ? 1 : socks.kind === 'tube' ? 0.35 : 0.68;
    if (legTo < 1 && sockFrom > legTo) piece(L.shin, skin, 0.045 * k, legTo, sockFrom);
    if (socks && legTo < 1) {
      piece(L.shin, socksMat, 0.048 * k, Math.max(legTo, sockFrom), 1);
      if (socks.trim && sockFrom >= legTo) for (const t of socks.kind === 'tube' ? [0.39, 0.46] : [0.72]) piece(L.shin, socksTrim, 0.05 * k, t, t + 0.035);
    }
    if (shoes?.kind === 'tall') { const m = cloth(shoes); piece(L.shin, m, 0.062 * k * (legTo === 1 ? 1.1 : 1), 0.42, 1); piece(L.shin, cloth(shoes, true), 0.064 * k * (legTo === 1 ? 1.1 : 1), 0.4, 0.44); }   // a boot to the calf
    // Arm: the sleeve (with its cuff), bare arm, a watch or band on the wrist, a glove's cuff. The elbow is halfway
    // (bone2), so a piece that crosses it is drawn as two.
    const armPiece = (m, r, t0, t1) => { if (t0 < 0.5 && t1 > 0.5) { piece(L.arm, m, r, t0, 0.5); piece(L.arm, m, r, 0.5, t1); } else piece(L.arm, m, r, t0, t1); };
    const loft = top.kind === 'pile' ? 1.15 : 1;          // thick wool
    if (sleeve > 0) armPiece(topM, 0.046 * k * loft, coat && (coat.sleeve || coat.kind === 'cape') ? 0.03 : 0, sleeve);   // under a coat its end sits down inside, or it shows through the coat's
    if (top.art && sleeve > 0.9 && !coat) {              // and down the outside of a long sleeve
      const m = artMaterial(top, true), r = 0.0468 * k;
      dyed.push(m);
      for (const [a, z] of [[0.08, 0.48], [0.52, 0.86]]) { armPiece(m, r, a, z); L.arm.at(-1).geometry = new THREE.CylinderGeometry(r, r, 1, 6, 1, true, s * Math.PI / 2 - 0.9, 1.8); }
    }
    if (top.kind === 'pile') {                           // the panel down the outside and back of the lower sleeve (half round), and a bound cuff
      const r = 0.0475 * k * loft;
      armPiece(topTrim, r, 0.54, 0.93);
      L.arm.at(-1).geometry = new THREE.CylinderGeometry(r, r, 1, 8, 1, true, s * 0.5 - 1.1, 2.2);
      armPiece(topTrim, r, 0.93, sleeve);
    }
    if (sleeve > 0 && sleeve < 0.9 && top.kind === 'ringer') armPiece(topTrim, 0.048 * k, sleeve - 0.05, sleeve);
    if (sleeve > 0.9 && top.trim && !top.art && top.kind !== 'shell' && top.kind !== 'pile') armPiece(topTrim, 0.047 * k, sleeve - 0.04, sleeve);
    if (coat && (coat.sleeve || coat.kind === 'cape')) {  // the coat's sleeve, over all that
      const r = (coat.kind === 'cape' ? 0.066 : coat.kind === 'puffer' ? 0.064 : coat.kind === 'pile' || coat.kind === 'robe' || coat.kind === 'fleece' ? 0.057 : 0.053) * k, to = coat.kind === 'cape' ? 0.42 : coat.sleeve;
      armPiece(coat.kind === 'varsity' ? overT : overM, r, 0, to);
      if (coat.kind === 'puffer') for (const t of [0.14, 0.32, 0.64, 0.8]) armPiece(overM, r * 1.1, t, t + 0.1);
      else if (coat.trim && coat.kind !== 'cape') armPiece(overT, r * 1.03, to - 0.05, to);
      if (coat.kind === 'fringe') armPiece(overT, r * 1.12, 0.62, 0.66);
    }
    if (sleeve < 1) armPiece(skin, 0.038 * k, Math.max(0, sleeve - 0.02), 1);
    if (wrist && (wrist.kind === 'watch' ? s > 0 : s < 0)) armPiece(cloth(wrist), 0.043 * k, 0.86, 0.9);
    if (wrist?.bling && s > 0) armPiece(cloth(wrist, true), 0.054 * k, 0.868, 0.89);   // the bust-down bezel
    if (hands) armPiece(handMat, 0.044 * k, 0.9, 0.98);
    L.elbow = ball(bike, sleeve > 0.5 ? topM : skin, (sleeve > 0.5 ? 0.046 * loft : 0.038) * k, v(0, 0, 0));
    if (coat?.sleeve > 0.5) { L.elbow.material = coat.kind === 'varsity' ? overT : overM; L.elbow.scale.setScalar((coat.kind === 'puffer' ? 0.066 : coat.kind === 'pile' || coat.kind === 'robe' || coat.kind === 'fleece' ? 0.057 : 0.053) / (sleeve > 0.5 ? 0.046 * loft : 0.038)); }
    L.knee = ball(bike, len >= 1 ? botM : skin, 0.05 * k, v(0, 0, 0));
    L.hand = ball(bike, handMat, 0.045 * k, v(0, 0, 0));
    L.hand.scale.set(0.8, 1, 1.12);           // a fist is longer than it is wide
    // Two fingers on the brake lever (bikeMesh pulls them in) and a thumb on the shifter (it flicks with each shift), in a
    // group that sits on the grip and turns with the bars. Fingerless gloves leave the fingers bare.
    const digits = hands?.kind === 'fingerless' ? skin : handMat;
    L.grip = new THREE.Group(); L.fingers = new THREE.Group(); L.thumb = new THREE.Group();
    bike.add(L.grip);
    L.grip.add(L.fingers, L.thumb);
    L.fingers.position.set(-s * 0.03 * k, 0.03 * k, 0.01 * k);
    mesh(L.fingers, new THREE.BoxGeometry(0.04 * k, 0.02 * k, 0.075 * k).translate(0, 0, 0.0375 * k), digits);
    L.thumb.position.set(-s * 0.045 * k, -0.005 * k, 0);
    mesh(L.thumb, new THREE.BoxGeometry(0.018 * k, 0.018 * k, 0.05 * k).translate(0, 0, 0.025 * k), digits);
    L.shoe = shoe(shoes, k, cloth(shoes), cloth(shoes, true), skin);
    L.shoe.position.y = -0.03;
    bike.add(L.shoe);
    if (who?.fingers) { L.fist = makeHand(k, handMat, digits); bike.add(L.fist); L.hand.visible = false; }   // on foot: a real hand (setHand)
    else L.makeFist = () => { L.fist = makeHand(k, handMat, digits); bike.add(L.fist); return L.fist; };   // riding, made the first time it leaves the bar for a sip (bikeMesh.js)
    return L;
  });
  // Iced out (bling.js): the grill glistens with the head; socks and watch with their own pieces, which stretch as the limbs move.
  glitter(face, 6000);
  for (const L of limbs) for (const list of [L.shin, L.arm]) for (const m of list) if (m.material.userData.bling) glitter(m, 160);
  // The torso (chest, shoulders, hips and what is on them): hidden too in first person on the bike (Finn, 2026-12-20: "the belly of
  // the rider is kind of in the way ... you should just see the knees and the hands"), so the view is of bars, hands, knees and legs.
  const torso = body.children.filter(m => !hide.includes(m) && m !== eye && m !== perch);
  return { body, limbs, dyed, hide, torso, sleeves, eye, perch, face, mouth: head.clone().add(v(0, -0.045 * k, headR * 0.95)), lampAt: head.clone().add(v(0, 0.05 * k + (hatItem?.kind === 'helmet' ? 0.03 : 0), 0.12 * k)) };
}

// A hand for the figure on foot, seen close in first person (Finn, 2026-12-21: "what the arms do ... arms and the fingers"): a palm,
// four fingers in two rows that curl, and a thumb. Along +z from the wrist, the thumb to +x, the back of the hand to +y.
export function makeHand(k, palmMat, fingerMat) {
  const hand = new THREE.Group(), put = (g, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w * k, h * k, d * k).translate(x * k, y * k, z * k), m); g.add(o); return o; };
  // Four fingers as one mesh: the middle ones longest.
  const row = (g, thick, len, m) => {
    const parts = [0.027, 0.009, -0.009, -0.027].map((x, i) => { const l = len * [0.93, 1.05, 1, 0.8][i]; return new THREE.BoxGeometry(0.0155 * k, thick * k, l * k).translate(x * k, 0, l * k / 2).toNonIndexed(); });
    const geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal']) geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(parts.flatMap(q => [...q.attributes[name].array])), 3));
    g.add(new THREE.Mesh(geo, m));
  };
  put(hand, 0.072, 0.027, 0.08, 0, 0, 0.005, palmMat);
  put(hand, 0.05, 0.034, 0.03, 0, 0, -0.045, palmMat);   // the heel of the hand, into the wrist
  const near = new THREE.Group(), far = new THREE.Group(), thumb = new THREE.Group();
  near.position.set(0, 0, 0.043 * k); far.position.set(0, 0, 0.038 * k); thumb.position.set(0.032 * k, 0, -0.018 * k);
  row(near, 0.018, 0.04, fingerMat); row(far, 0.0165, 0.036, fingerMat);
  put(thumb, 0.019, 0.02, 0.058, 0, 0, 0.029, fingerMat);
  near.add(far); hand.add(near, thumb);
  hand.userData = { near, far, thumb };
  hand.matrixAutoUpdate = false;
  return hand;
}
// Sets L's hand at `at` on the end of the forearm from `elbow`. s: 1 the left hand, -1 the right. curl: 0 open to 1 a fist.
// flat: 0 the back of the hand faces out (an arm hanging), 1 it faces up (hands ahead of you).
const hx = new THREE.Vector3(), hy = new THREE.Vector3(), hz = new THREE.Vector3();
export function setHand(L, at, elbow, s, curl, flat = 0) {
  const f = L.fist;
  if (!f) return;
  hz.copy(at).sub(elbow).normalize();
  hy.set(s * (1 - flat), flat, 0.001).addScaledVector(hz, -hz.dot(hy)).normalize();   // the back of the hand
  hx.crossVectors(hy, hz);                              // for the right hand this is the thumb's side; the left is its mirror
  f.matrix.makeBasis(s > 0 ? hx.negate() : hx, hy, hz).setPosition(at.x, at.y, at.z);
  f.matrixWorldNeedsUpdate = true;
  const { near, far, thumb } = f.userData;
  near.rotation.x = 0.1 + 1.25 * curl; far.rotation.x = 0.15 + 1.5 * curl;
  thumb.rotation.set(0.25 + 0.5 * curl, 0.55 - 0.85 * curl, 0);
}

// Put a bone's pieces between a and b.
export function bone(list, a, b) {
  for (const m of list) {
    const [t0, t1] = m.userData.t, p = a.clone().lerp(b, t0), q = a.clone().lerp(b, t1), d = q.clone().sub(p);
    m.position.copy(p).addScaledVector(d, 0.5);
    m.scale.y = Math.max(1e-4, d.length());
    if (d.lengthSq() > 1e-12) m.quaternion.setFromUnitVectors(UP, d.normalize());
  }
}

// Put a bone's pieces from a through the joint m to b: the first half of the bone (t up to 0.5) from a to m, the rest from m to b.
// list.cut (0 to 1) leaves out the part of the limb nearer a than that: first person on the bike cuts the top of the arms
// off at the shoulder end (Finn, 2026-12-20: "the shoulders still look like they're a little bit in the way ... just the arms").
export function bone2(list, a, m, b) {
  for (const piece of list) {
    const t1 = piece.userData.t[1], t0 = Math.min(t1, Math.max(piece.userData.t[0], list.cut || 0)), lo = t1 <= 0.5 + 1e-9, s = lo ? 0 : 0.5;
    const p = lo ? a.clone().lerp(m, t0 * 2) : m.clone().lerp(b, (t0 - s) * 2), q = lo ? a.clone().lerp(m, t1 * 2) : m.clone().lerp(b, (t1 - s) * 2), d = q.clone().sub(p);
    piece.position.copy(p).addScaledVector(d, 0.5);
    piece.scale.y = Math.max(1e-4, d.length());
    if (d.lengthSq() > 1e-12) piece.quaternion.setFromUnitVectors(UP, d.normalize());
  }
}

// The joint between two bones of lengths l1 and l2 from a to b (an elbow or a knee), bent towards the direction `toward`.
// Out of reach, the limb is straight.
export function joint(a, b, l1, l2, toward) {
  const ab = b.clone().sub(a), d = Math.max(1e-6, ab.length()), u = ab.clone().divideScalar(d);
  const along = Math.min(l1, Math.max(0, (l1 * l1 + d * d - l2 * l2) / (2 * d)));
  const out = d >= l1 + l2 ? 0 : Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const side = toward.clone().addScaledVector(u, -toward.dot(u));
  if (side.lengthSq() < 1e-9) side.set(0, -1, 0).addScaledVector(u, u.y);
  return a.clone().addScaledVector(u, d >= l1 + l2 ? d * l1 / (l1 + l2) : along).addScaledVector(side.normalize(), out);
}

// Mud and rain on the clothes: dirt (0 to 1) browns them, wet (0 to 1) darkens them.
export function tint(dyed, dirt, wet) {
  for (const m of dyed) m.color.copy(m.userData.clean).lerp(MUD, Math.min(1, dirt) * 0.5).multiplyScalar(1 - 0.25 * wet);
}
