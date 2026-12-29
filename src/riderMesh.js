// The rider as drawn on the bike: body, head, hair and beard, and the clothes from apparel.js. bikeMesh.js calls
// dressRider() and moves the limbs every frame (poseBike). Arms and legs are bones: each is drawn as a few pieces along
// the same line (a sleeve, then bare arm, then a glove's cuff), so a short sleeve or short shorts show skin past them.
// Clothes have their own materials, kept in `dyed` with their clean colour, so mud and rain can tint them (tint()).
// Local axes as the bike's: +z forward, +y up, +x the rider's left.
import * as THREE from 'three';
import { handAt } from './showing.js';
import { CLOTH, SKIN, HAIR_COLOR, START, START_LOOK, wearing } from './apparel.js';
import { blingMaterial, glitter } from './bling.js';
import { torso as torsoOf, sleeve as limbShape, arm as armAt, thigh as thighAt, shin as shinAt, headShape, jawShape, hairShape, pebble, trouser, skirt, hipLevels, LEVELS, FEMUR, HIP_X, CALF, mitre, FLIP, boneTurn } from './figure.js';

const lerp = (a, b, f) => a + (b - a) * f;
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
  c.width = c.height = 128;
  const g = c.getContext('2d'); g.scale(2, 2);            // drawn 64 across, kept twice as fine
  const fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (name.startsWith('plaid')) {
    const [base, a, b] = name === 'plaid-red' ? ['#a8262b', 'rgba(20,30,25,0.55)', 'rgba(240,220,160,0.5)'] : ['#2f5a3a', 'rgba(15,20,45,0.55)', 'rgba(230,200,60,0.45)'];
    fill(base, 0, 0, 64, 64);
    for (const o of [0, 32]) { fill(a, o + 4, 0, 14, 64); fill(a, 0, o + 4, 64, 14); fill(b, o + 24, 0, 2, 64); fill(b, 0, o + 24, 64, 2); }
  } else if (name === 'tiedye') {
    const hues = [0, 35, 55, 120, 200, 280];
    for (let r = 60; r > 0; r -= 3) { g.fillStyle = `hsl(${hues[(r / 3 | 0) % hues.length]},75%,58%)`; g.beginPath(); g.ellipse(32 + r * 0.15, 32, r, r * 0.8, r * 0.2, 0, 7); g.fill(); }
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
  t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.RepeatWrapping;   // there and back, so it meets itself in front and behind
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
    if (item.art === 'bike') {                           // a shop's own tee: a bicycle, side on
      g.lineWidth = 7; for (const x of [76, 180]) { g.beginPath(); g.arc(x, 80, 34, 0, 7); g.stroke(); }
      line(76, 80, 104, 36, 162, 36, 122, 80, 76, 80); line(122, 80, 98, 24); line(84, 24, 112, 24); line(180, 80, 160, 20, 178, 16);
    } else if (sleeve) for (let k = 0; k < 10; k++) { g.save(); g.translate(k % 2 ? 160 : 96, 6 + k * 13); g.scale(2, 1); lad(0, 0, 25, k % 3); g.restore(); }   // twice as wide: the strip on the arm is long and narrow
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
    const flat = k === 'fivepanel' ? [1.02, 0.93, 1.02] : undefined, on = v(0, r * 0.11, 0), tilt = -0.25;
    dome(g, mat, r * 1.07, Math.PI / 2, tilt, on, flat);
    const front = (R, a, from, to, m) => { const f = mesh(g, new THREE.SphereGeometry(r * R, 12, 5, Math.PI / 2 - a, 2 * a, from * Math.PI, (to - from) * Math.PI), m, on, flat); f.rotation.x = tilt; };   // a piece of the cap, in front
    if (k === 'flipped') peak(g, trim, r, { R: 1.1, y: 0.3, long: 0.75, up: 1.25, wide: 0.85, bow: 0.08 });
    else peak(g, mat, r, { y: k === 'fivepanel' ? 0.38 : 0.42, long: k === 'cycling' ? 0.62 : 0.95, up: -0.12, bow: k === 'fivepanel' ? 0.1 : 0.22 });
    if (k === 'trucker') front(1.085, 0.95, 0.1, 0.49, trim);     // the white front panel
    if (k === 'fivepanel') front(1.085, 1.2, 0.44, 0.49, trim);   // the strap
  } else if (k === 'bucket') {
    dome(g, mat, r * 1.1, Math.PI / 2, -0.1, v(0, r * 0.22, 0), [1, 0.9, 1]);
    mesh(g, new THREE.CylinderGeometry(r * 1.1, r * 1.5, r * 0.36, 18, 1, true), mat, v(0, r * 0.32, -r * 0.03)).material.side = THREE.DoubleSide;
  } else if (k === 'bandana') {
    dome(g, mat, r * 1.1, Math.PI * 0.5, -0.3, v(0, r * 0.04, 0), [0.97, 1, 1]);
    ball(g, mat, r * 0.16, v(0, -r * 0.18, -r * 1.06));
    for (const s of [-1, 1]) { const o = mesh(g, new THREE.ConeGeometry(r * 0.16, r * 0.6, 4), mat, v(s * r * 0.16, -r * 0.48, -r * 1.08), [1, 1, 0.3]); o.rotation.z = s * 0.35; }   // the ends of the knot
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
    for (const [x, len] of [[-0.62, 0.6], [-0.22, 0.85], [0.22, 0.85], [0.62, 0.6]]) {
      const vent = box(g, trim, r * 0.13, r * 0.05, r * len, v(x * r, r * (1.36 - 0.42 * x * x), -r * 0.1));
      vent.rotation.set(-0.12, 0, -x * 0.55);
    }
    peak(g, trim, r, { R: 1.32, y: 0.44, long: 0.42, up: -0.3, wide: 0.75, bow: 0.12 });      // visor, tipped down
    for (const s of [-1, 1]) stick(g, trim, r * 0.035, v(s * r * 0.92, r * 0.05, -r * 0.05), v(s * r * 0.3, -r * 1.02, r * 0.55));
  } else if (k === 'skate') {
    dome(g, mat, r * 1.24, Math.PI * 0.5, -0.12, v(0, r * 0.12, 0), [0.98, 0.95, 1.05]);
    ring(g, trim, r * 1.22, r * 0.045, r * 0.12, -0.12).scale.set(0.98, 1.05, 1);
    for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(r * 1.23, 6, 4, s > 0 ? Math.PI - 0.35 : -0.75, 1.1, Math.PI * 0.5, Math.PI * 0.14), mat, v(0, r * 0.12, 0), [0.98, 0.95, 1.05]); stick(g, trim, r * 0.035, v(s * r * 1.02, -r * 0.3, 0), v(s * r * 0.3, -r * 1.02, r * 0.5)); }   // down over the ears, and the straps
  } else if (k === 'fullface') {
    // A downhill full-face: a shell right round the head and jaw, drawn out a little behind; a dark visor across the eyes that wraps to the temples; the chin bar standing
    // proud under it with a breath slot; a stripe over the top from brow to nape. All by eye from how such helmets look from across a road; nothing is to a maker's drawing.
    const at = v(0, -r * 0.06, -r * 0.03), sc = [1, 1.1, 1.2], R = r * 1.3, patch = (m, k, a, from, to, turn = 0) => mesh(g, new THREE.SphereGeometry(R * k, 12, 5, Math.PI / 2 + turn - a, 2 * a, from * Math.PI, (to - from) * Math.PI), m, at, sc);
    mesh(g, new THREE.SphereGeometry(R, 16, 12), mat, at, sc);
    patch(trim, 1.02, 1.2, 0.37, 0.54);                              // the visor
    patch(mat, 1.07, 0.85, 0.585, 0.76);                             // the chin bar
    patch(trim, 1.085, 0.28, 0.64, 0.7);                             // its breath slot
    patch(trim, 1.03, 0.13, 0.02, 0.36);                            // the stripe, brow to crown
    patch(trim, 1.03, 0.13, 0.02, 0.72, Math.PI);                   // and down the back
    ring(g, trim, R * 0.5, r * 0.06, -r * 1.4, 0);                  // the padding round the neck
  } else HATS[k]?.(g, r, mat, trim);
  return g;
}
// A round thing standing on the head: a cylinder or cone from r0 at the bottom to r1 at the top, h high, its foot at y.
const tube = (g, m, r0, r1, h, y, sides = 16, tip = 0) => { const o = mesh(g, new THREE.CylinderGeometry(r1, r0, h, sides), m, v(0, y + h / 2, 0)); o.rotation.x = tip; return o; };
const ring = (g, m, R, t, y, tip = -0.12) => { const o = mesh(g, new THREE.TorusGeometry(R, t, 6, 20), m, v(0, y, 0)); o.rotation.x = Math.PI / 2 + tip; return o; };
const brim = (g, m, R, y, z = 0, scale = [1, 1, 1]) => mesh(g, new THREE.CylinderGeometry(R, R, R * 0.05, 22), m, v(0, y, z), scale);
// A cap's peak: from round the front of a head of radius r, `y` up, reaching `long` out at an angle `up` from level; bow: how much its sides turn down. All in r.
function peak(g, m, r, { R = 1.05, y = 0.36, long = 0.9, up = -0.1, wide = 0.95, bow = 0.15 } = {}) {
  const n = 8, rows = [[0, 0], [0.6, 0], [1, 0], [1, 1], [0.6, 1], [0, 1]], pos = [], idx = [];
  for (const [f, under] of rows) for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, a = u * wide, out = long * f * Math.sqrt(1 - 0.8 * u * u);
    pos.push(Math.sin(a) * R * r, (y - bow * u * u * (0.15 + 0.85 * f) + Math.sin(up) * out - 0.045 * under) * r, (Math.cos(a) * R + Math.cos(up) * out - (up > 1 ? 0.05 * under : 0)) * r);
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(g, geo, m);
}
// A brim all the way round, from R0 to R1 out, `high(a, f)` up at a round from the front and f of the way out.
function rim(g, m, r, R0, R1, high, sx = 1, sz = 1) {
  const n = 20, rows = [[1, 1], [0.5, 1], [0, 1], [0, 0], [0.5, 0], [1, 0], [1, 1]], pos = [], idx = [];
  for (const [f, under] of rows) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, R = R0 + (R1 - R0) * f; pos.push(Math.sin(a) * R * r * sx, (high(a, f) - 0.05 * under) * r, Math.cos(a) * R * r * sz); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(g, geo, m);
}
// The later hats (Finn, 2026-12-22: "Fun options"), each in the head's own radii.
const HATS = {
  cowboy(g, r, mat, trim) {
    tube(g, mat, r * 1.06, r * 0.88, r * 0.95, r * 0.25);
    for (const s of [-1, 1]) ball(g, mat, r * 0.5, v(s * r * 0.36, r * 1.2, 0), [0.95, 0.4, 1.7]);     // the crown, creased down the middle
    ring(g, trim, r * 1.05, r * 0.07, r * 0.4, 0);
    rim(g, mat, r, 0.98, 1.75, (a, f) => 0.34 + 0.55 * Math.sin(a) ** 2 * f * f - 0.12 * Math.cos(a) ** 2 * f, 0.92, 1.05);   // the sides turned up
  },
  propeller(g, r, mat, trim) {
    dome(g, mat, r * 1.08, Math.PI / 2, -0.15, v(0, r * 0.12, 0));
    tube(g, trim, r * 0.06, r * 0.06, r * 0.3, r * 1.15);
    for (const s of [-1, 1]) box(g, trim, r * 0.8, r * 0.04, r * 0.26, v(s * r * 0.42, r * 1.45, 0)).rotation.x = s * 0.4;
  },
  bunty(g, r, mat, trim) {                                                               // the pilot's (skyjobs.js): red and blue, and a propeller that means it
    const blue = new THREE.MeshLambertMaterial({ color: 0x2a7fd4 });
    dome(g, mat, r * 1.08, Math.PI / 2, -0.15, v(0, r * 0.12, 0));
    for (const a of [0, 2.094, 4.189]) mesh(g, new THREE.SphereGeometry(r * 1.095, 5, 6, a, 1.047, 0.05, 1.5), blue, v(0, r * 0.12, 0)).rotation.x = -0.15;
    tube(g, trim, r * 0.06, r * 0.06, r * 0.36, r * 1.15); ball(g, blue, r * 0.13, v(0, r * 1.5, 0));
    for (const s of [-1, 1]) box(g, trim, r * 1.5, r * 0.05, r * 0.34, v(s * r * 0.8, r * 1.47, 0)).rotation.x = s * 0.4;
  },
  beret(g, r, mat) {
    ball(g, mat, r * 1.22, v(r * 0.14, r * 0.66, -r * 0.06), [1.08, 0.38, 1.08]).rotation.z = -0.16;
    ring(g, mat, r * 1.0, r * 0.13, r * 0.42);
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
    mesh(g, pebble(r * 1.55, r * 0.62, r * 0.34, 0.55, 10), trim, v(0, r * 0.62, r * 0.93)).rotation.x = -0.25;    // the front turned up, all fleece
    for (const s of [-1, 1]) mesh(g, pebble(r * 0.3, r * 1.25, r * 0.95, 0.55, 10), trim, v(s * r * 1.02, -r * 0.3, -r * 0.08)).rotation.z = s * 0.1;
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
    peak(g, new THREE.MeshLambertMaterial({ color: 0x141416 }), r, { R: 1.1, y: 0.4, long: 0.5, up: -0.45, bow: 0.12 });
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
    peak(g, mat, r, { R: 1.12, y: 0.4, long: 0.42, up: -0.25, wide: 0.85, bow: 0.1 });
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
  const arms = (m, x = 0.6, up = 0, t = 0.025) => { for (const s of [-1, 1]) { stick(g, m, r * t, v(s * r * x, y + up * r, z - r * 0.02), v(s * r * 0.93, y + up * r, r * 0.62), 5); stick(g, m, r * t, v(s * r * 0.93, y + up * r, r * 0.62), v(s * r * 1.02, y, -r * 0.1), 5); } };   // back over the ears
  if (item.kind === 'wrap') {
    const band = mesh(g, new THREE.CylinderGeometry(r * 1.03, r * 1.03, r * 0.33, 18, 1, true, -1.15, 2.3), lens, v(0, y, 0));
    band.material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(r * 1.045, r * 1.045, r * 0.08, 18, 1, true, -1.2, 2.4), mat, v(0, y + r * 0.17, 0)).material.side = THREE.DoubleSide;
  } else if (item.kind === 'specs') {
    for (const s of [-1, 1]) mesh(g, new THREE.TorusGeometry(r * 0.2, r * 0.03, 5, 14), mat, v(s * r * 0.36, y, z));
    stick(g, mat, r * 0.025, v(-r * 0.16, y + r * 0.03, z + r * 0.02), v(r * 0.16, y + r * 0.03, z + r * 0.02), 5); arms(mat, 0.56);
  } else if (item.kind === 'aviator') {
    for (const s of [-1, 1]) { ball(g, lens, r * 0.26, v(s * r * 0.36, y - r * 0.05, z), [1, 1, 0.2]); mesh(g, new THREE.TorusGeometry(r * 0.26, r * 0.025, 5, 14), mat, v(s * r * 0.36, y - r * 0.05, z)); }
    box(g, mat, r * 0.4, r * 0.04, r * 0.04, v(0, y + r * 0.12, z + r * 0.02)); arms(mat, 0.6);
  } else if (item.kind === 'hearts') {
    const s = new THREE.Shape(), h = r * 0.3; s.moveTo(0, -h); s.bezierCurveTo(-h * 1.6, h * 0.1, -h * 0.8, h * 1.3, 0, h * 0.45); s.bezierCurveTo(h * 0.8, h * 1.3, h * 1.6, h * 0.1, 0, -h);
    for (const k of [-1, 1]) { mesh(g, new THREE.ExtrudeGeometry(s, { depth: r * 0.08, bevelEnabled: false }), mat, v(k * r * 0.38, y, z)); mesh(g, new THREE.ExtrudeGeometry(s, { depth: r * 0.03, bevelEnabled: false }), lens, v(k * r * 0.38, y, z + r * 0.07), [0.72, 0.72, 1]); }
    arms(mat, 0.66, 0, 0.035);
  } else if (item.kind === 'goggles') {
    mesh(g, new THREE.CylinderGeometry(r * 1.18, r * 1.18, r * 0.62, 18, 1, true, -1.0, 2.0), mat, v(0, y, 0)).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(r * 1.21, r * 1.21, r * 0.44, 18, 1, true, -0.85, 1.7), lens, v(0, y, 0)).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(r * 1.1, r * 1.09, r * 0.22, 18, 1, true, 0.9, Math.PI * 2 - 1.8), mat, v(0, y + r * 0.05, 0));
  } else if (item.kind === 'groucho') {
    for (const s of [-1, 1]) { mesh(g, new THREE.TorusGeometry(r * 0.25, r * 0.05, 5, 14), mat, v(s * r * 0.36, y, z)); box(g, mat, r * 0.5, r * 0.12, r * 0.12, v(s * r * 0.38, y + r * 0.42, z)).rotation.z = s * -0.2; box(g, mat, r * 0.42, r * 0.16, r * 0.16, v(s * r * 0.2, -r * 0.32, z + r * 0.06)).rotation.z = s * -0.25; }
    ball(g, lens, r * 0.24, v(0, -r * 0.05, z + r * 0.14), [0.85, 1.15, 1]);
  } else if (item.kind === 'shades3d') {
    const blue = new THREE.MeshLambertMaterial({ color: 0x2f7ad8 });
    box(g, mat, r * 1.7, r * 0.5, r * 0.05, v(0, y, z));
    for (const s of [-1, 1]) box(g, s < 0 ? lens : blue, r * 0.55, r * 0.3, r * 0.06, v(s * r * 0.4, y, z + r * 0.01));
    arms(mat, 0.8, 0.1, 0.035);
  } else {
    for (const s of [-1, 1]) box(g, lens, r * 0.5, r * 0.32, r * 0.06, v(s * r * 0.33, y, z));
    box(g, mat, r * 1.2, r * 0.07, r * 0.07, v(0, y + r * 0.16, z)); arms(mat, 0.58, 0.12, 0.04);
  }
  return g;
}
// A shoe for clipless pedals: a foot-shaped upper on a lugged sole, a heel cup and toe cap in the trim, closed by laces, straps
// or straps with a ratchet on top. Everything is in metres before the rider's size k.
const FOOT = [[-0.49, 0.2], [-0.45, 0.31], [-0.34, 0.37], [-0.12, 0.35], [0.1, 0.42], [0.26, 0.48], [0.38, 0.42], [0.46, 0.27], [0.495, 0.1]];   // the foot from above, heel to toe: [z, half width]
function last(g, k, w, l, high, base) {
  const foot = FOOT, tall = high.map(y => y * k), N = 10;   // how high the upper stands at each
  const outline = (grow, from = 0, to = foot.length - 1) => {
    const side = foot.slice(from, to + 1), s = new THREE.Shape();
    side.forEach(([z, x], i) => s[i ? 'lineTo' : 'moveTo'](x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    [...side].reverse().forEach(([z, x]) => s.lineTo(-x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    return s;
  };
  // the upper: rings from heel to toe, each an arch over the foot; `shell` lays a piece of the same shape over it, grown a little
  const shell = (m, from, to, grow, lift = 1) => {
    const pos = [], idx = [], uv = [];
    for (let i = from; i <= to; i++) for (let j = 0; j <= N; j++) {
      const a = j / N * Math.PI, c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 0.55 * foot[i][1] * w * grow;
      pos.push(x, base + Math.sin(a) ** 0.7 * tall[i] * grow * lift, foot[i][0] * l * (1 + (grow - 1) / 3)); uv.push(j / N, foot[i][0] + 0.5);
    }
    for (let i = 0; i < to - from; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    for (let j = 1; j < N; j++) { const e = (to - from) * (N + 1); idx.push(0, j + 1, j, e, e + j, e + j + 1); }          // both ends closed
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(g, geo, m, v(0, 0, 0));
  };
  const top = z => { let i = 0; while (i < 7 && foot[i + 1][0] < z) i++; const f = (z - foot[i][0]) / (foot[i + 1][0] - foot[i][0]); return [base + tall[i] + (tall[i + 1] - tall[i]) * f, (tall[i + 1] - tall[i]) / ((foot[i + 1][0] - foot[i][0]) * l), 2 * w * (foot[i][1] + (foot[i + 1][1] - foot[i][1]) * f)]; };
  const over = (m, z, wide, t, deep, x = 0, turn = 0) => { const [y, slope] = top(z), o = box(g, m, wide, t, deep, v(x, y + t * 0.3, z * l)); o.rotation.set(-Math.atan(slope), turn, 0); return o; };
  // A stripe or a strap laid on it along [how far up the foot, how far round over it (0 one side, half a turn the other)], `wide` as a share of the foot's length.
  const swath = (m, through, wide, grow = 1.02, lift = 1) => {
    const put = (z, a) => { const [y, , broad] = top(z), c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.55 * broad / 2 * grow, base + Math.sin(a) ** 0.7 * (y - base) * grow * lift + 0.001 * k, z * l]; };
    const pos = [], idx = [], n = through.length;
    through.forEach(([z, a], i) => {
      const [z0, a0] = through[Math.max(0, i - 1)], [z1, a1] = through[Math.min(n - 1, i + 1)], u = (z1 - z0), q = (a1 - a0) * 0.18, d = Math.hypot(u, q) || 1;
      pos.push(...put(z - q / d * wide / 2, Math.max(0, Math.min(Math.PI, a + u / d * wide / 2 / 0.18))), ...put(z + q / d * wide / 2, Math.max(0, Math.min(Math.PI, a - u / d * wide / 2 / 0.18))));
      if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); }
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 2));
    const A = i => v(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), e = A(1).sub(A(0)).cross(A(2).sub(A(0)));      // which way it faces: out of the foot
    if (e.dot(A(0).sub(v(0, base, A(0).z))) > 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    geo.setIndex(idx); geo.computeVertexNormals();
    return mesh(g, geo, m);
  };
  return { outline, shell, top, over, swath };
}
function cycling(g, item, k, w, l, mat, trim, skin) {
  const flat = color => { const m = new THREE.MeshLambertMaterial({ color }); m.userData.clean = m.color.clone(); return m; };
  const sole = item.sole == null ? trim : flat(item.sole), base = 0.016 * k;
  const { outline, shell, top, over } = last(g, k, w, l, [0.05, 0.062, 0.066, 0.064, 0.054, 0.042, 0.034, 0.028, 0.022], base);
  mesh(g, new THREE.ExtrudeGeometry(outline(1.08), { depth: base * 0.7, bevelEnabled: false }).rotateX(-Math.PI / 2), sole, v(0, base * 0.35, 0));
  for (const z of [-0.4, -0.31, 0.2, 0.3, 0.4]) box(g, sole, w * (z === 0.4 ? 0.6 : 0.78), base * 0.7, 0.012 * k, v(0, base * 0.2, z * l));   // the lugs
  const open = item.close === 'sandal';
  shell(open ? skin : mat, 0, 8, open ? 0.93 : 1);
  shell(open ? mat : trim, 0, 2, 1.035, 0.7);          // the heel cup
  if (!open) shell(trim, 6, 8, 1.05, 0.95);            // the toe cap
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
// A shoe, its sole on the group's origin, toe towards +z. k is the rider's size; skin (or the sock) shows in a sandal; worn: the leg brings the ankle of a boot.
export function shoe(item, k = 1, mat = clothMaterial(item), trim = clothMaterial(item, true), skin = new THREE.MeshLambertMaterial({ color: SKIN[2] }), worn = false) {
  const whole = new THREE.Group(), g = new THREE.Group(), w = 0.095 * k, l = 0.26 * k, kind = item.kind, street = ['skate', 'hitop', 'boot', 'tall'].includes(kind);   // street: a foot-shaped shoe, not a box
  whole.add(g);
  if (kind === 'cleat') { cycling(g, item, k, w, l, mat, trim, skin); return whole; }
  if (!worn && (kind === 'sandal' || kind === 'clog')) mat.side = THREE.DoubleSide;       // on a shelf, no foot in it: you see the inside
  g.position.z = 0.02 * k;                               // the ankle is over the heel
  const high = kind === 'hitop' || kind === 'boot' || kind === 'tall', heel = kind === 'boot' || kind === 'tall', base = (heel ? 0.024 : 0.02) * k, sole = mat === trim ? mat : trim;
  const tall = kind === 'skate' ? [0.044, 0.056, 0.06, 0.056, 0.046, 0.036, 0.031, 0.027, 0.02] : [0.05, 0.064, 0.072, 0.07, 0.054, 0.042, 0.036, 0.031, 0.024];
  const { outline, shell, swath } = last(g, k, w, l, tall, base);
  mesh(g, new THREE.ExtrudeGeometry(outline(1.07), { depth: base * 0.95, bevelEnabled: false }).rotateX(-Math.PI / 2), sole, v(0, 0, 0));
  if (kind === 'sandal') {
    if (worn) shell(skin, 0, 8, 0.9, 0.82);
    for (const z of [-0.12, 0.16]) swath(mat, Array.from({ length: 11 }, (_, i) => [z, i / 10 * Math.PI]), 0.13, 0.95, 0.9);
  } else if (kind === 'clog') {
    if (worn) shell(skin, 0, 5, 0.86, 0.95);
    shell(mat, 0, 4, 1, 0.45); shell(mat, 3, 8, 1.03, 1.1);        // the foot in it, the low sides, and the front over the toes
    if (item.id !== 'boston-clogs') { const o = mesh(g, new THREE.TorusGeometry(w * 0.41, 0.006 * k, 5, 12, Math.PI), trim, v(0, 0.052 * k, -0.3 * l), [1, 1.15, 1]); o.rotation.x = -Math.PI / 2; }   // the strap, round the heel
  } else if (kind === 'bunny') {
    ball(g, mat, 0.06 * k, v(0, 0.045, l * 0.12), [0.95, 0.85, 1.75]);
    for (const s of [-1, 1]) { ball(g, mat, 0.02 * k, v(s * 0.022 * k, 0.12, l * 0.2), [0.8, 2.6, 0.5]).rotation.x = -0.5; ball(g, new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), 0.006 * k, v(s * 0.022 * k, 0.075, l * 0.43)); }
    ball(g, trim, 0.011 * k, v(0, 0.058, l * 0.5));
  } else {
    // Sneakers and boots: an upper shaped like the foot, and the ankle of the ones that have one.
    shell(mat, 0, 8, 1);
    if (high && !worn) mesh(g, limbShape(t => 0.044 - 0.002 * t, 0, 1, k, { hem: true }), mat, v(0, 0.082 * k, -0.24 * l)).scale.y = 0.07 * k;
    if (kind === 'hitop') shell(trim, 6, 8, 1.05, 0.95);                                             // the rubber toe cap
    if (kind === 'skate' && !item.pattern) for (const s of [0, 1]) {                                 // the side stripe, or three of them
      const turn = p => p.map(([z, a]) => [z, s ? Math.PI - a : a]);
      if (item.id === 'samba') for (const z of [-0.1, 0, 0.1]) swath(trim, turn([[z - 0.05, 0.12], [z, 0.55], [z + 0.05, 1.0]]), 0.045, 1.02);
      else swath(trim, turn([[-0.42, 0.45], [-0.28, 0.42], [-0.12, 0.6], [0.04, 0.85], [0.16, 0.55], [0.2, 0.15]]), 0.05, 1.02);
    }
  }
  return whole;
}

// Hair on a head of radius r (origin the head's centre); hatted is true when something covers the top.
function hair(g, style, mat, r, hatted) {
  const top = !hatted;
  if (style === 'bald') return;
  // Where the hair stops: forehead, temple, sideburn, behind the ear, nape. Under a hat it lies flat, and shows at the sides and behind.
  const line = { shaggy: [0.37, 0.42, 0.62, 0.62, 0.74], long: [0.36, 0.42, 0.66, 0.76, 0.86], buzz: [0.35, 0.36, 0.53, 0.5, 0.66] }[style] ?? [0.35, 0.36, 0.57, 0.5, 0.67];
  const [up, tall] = !top ? [0.045, 0] : { buzz: [0.03, 0], shaggy: [0.13, 0.05], long: [0.1, 0.02], ponytail: [0.06, 0], bun: [0.06, 0], curly: [0.05, 0], afro: [0.05, 0] }[style] ?? [0.08, 0.07];
  if (style !== 'afro' || !top) mesh(g, hairShape(r, up, line, tall), mat);
  if (style === 'curly' && !top) for (let i = 0; i < 7; i++) {   // under a hat they show below its edge, from ear to ear round the back (higher up they came through the crown)
    const a = -0.15 + (Math.PI + 0.3) * i / 6, up = i % 2 ? -0.22 : -0.08; ball(g, mat, r * 0.24, v(Math.cos(a) * r * 0.9, r * up, -Math.sin(a) * r * 0.9 - r * 0.08));
  }
  if (style === 'curly' && top) for (let i = 0; i < 11; i++) {
    const a = i * 2.4, up = 0.35 + 0.55 * ((i * 7) % 11) / 11;
    ball(g, mat, r * 0.32, v(Math.cos(a) * r * Math.sqrt(1 - up * up), r * up, Math.sin(a) * r * Math.sqrt(1 - up * up) - r * 0.15));
  }
  if (style === 'afro') ball(g, mat, r * 1.2, v(0, r * 0.42, -r * 0.45));   // off the face: the hairline is above the eyes
  if (style === 'mullet') ball(g, mat, r * 0.5, v(0, -r * 0.75, -r * 0.72), [1.3, 1.6, 0.6]);
  if (style === 'long') ball(g, mat, r * 0.6, v(0, -r * 0.95, -r * 0.7), [1.6, 2.1, 0.7]);
  if (style === 'ponytail') { ball(g, mat, r * 0.2, v(0, 0, -r * 1.05)); ball(g, mat, r * 0.18, v(0, -r * 0.45, -r * 1.12), [1, 2.4, 1]); }
  if (style === 'bun') ball(g, mat, r * 0.3, v(0, r * 0.75, -r * 0.75));
}
function beard(g, style, mat, stubble, r) {
  const jaw = (mat, R, from) => mesh(g, jawShape(r, R, from), mat);
  const lip = () => box(g, mat, r * 0.75, r * 0.13, r * 0.16, v(0, -r * 0.33, r * 0.95));
  if (style === 'stubble') jaw(stubble, r * 1.01, 0.56);
  if (style === 'moustache') lip();
  if (style === 'goatee') { lip(); ball(g, mat, r * 0.28, v(0, -r * 0.82, r * 0.55), [1, 1.2, 0.9]); }
  if (style === 'chops') { lip(); for (const s of [-1, 1]) ball(g, mat, r * 0.3, v(s * r * 0.82, -r * 0.35, r * 0.3), [0.5, 1.4, 1]); }
  if (style === 'full' || style === 'big') { jaw(mat, r * 1.035, 0.55); lip(); ball(g, mat, r * 0.42, v(0, -r * 0.78, r * 0.5)); }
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

  // Torso and hips (figure.js): a shirt from its hem to the neck, the seat of the shorts under it. S has the places on it, in metres at 178 cm:
  // t up the spine from the hips (0) to the shoulders (0.48).
  const tall = neck.distanceTo(hip) / (0.48 * k), ahead = back.clone().negate();
  const S = torsoOf((x, y, z) => hip.clone().addScaledVector(spine, y * tall).addScaledVector(ahead, z).add(v(x, 0, 0)), k);
  const lay = (m, geometry, casts = false) => { const o = mesh(body, geometry, m); o.castShadow = casts; return o; };   // a shape already where it belongs
  const chestTop = neck.clone().addScaledVector(spine, 0.02), TOP = 0.566;
  const tucked = bottoms.kind === 'overalls' && !coat, hung = coat && coat.kind !== 'cape' && coat.kind !== 'hero';   // the shirt's tails: in the overalls, or out of sight in a coat
  const tee = !['tank', 'jersey', 'pile'].includes(top.kind), loose = tucked ? t => 0.001 + 0.004 * Math.min(1, Math.max(0, (t - 0.17) / 0.1)) : hung ? () => 0.005 : tee ? t => 0.005 + 0.014 * Math.max(0, 1 - t / 0.3) : t => 0.003 + 0.007 * Math.max(0, 1 - t / 0.15);   // a tee hangs off the chest
  const hemAt = tucked ? 0.14 : hung ? 0.1 : 0.002, high = ['sweater', 'fleece', 'shell', 'pile'].includes(top.kind), DIP = high ? 0 : top.kind === 'jersey' ? 0.012 : 0.022;
  const edge = a => TOP - DIP * Math.max(0, Math.cos(a)) ** 2;   // the neck hole: lower in front
  if (top.kind === 'tank') {
    lay(skin, S.wrap(0.36, TOP, 0, { hem: false }), true);
    const scoop = a => { const x = Math.abs(Math.sin(a)); return x < 0.45 ? 0.415 + 0.055 * (x / 0.45) ** 2 : 0.47 - 0.11 * Math.min(1, (x - 0.45) / 0.5); };   // down at the neck and under the arms
    lay(topM, S.wrap(hemAt, 0.47, t => 0.007 + 0.008 * Math.max(0, 1 - t / 0.3), { top: scoop }), true);
    for (const x of [-1, 1]) lay(topM, S.strap(S.over(x * 0.092, 0.42, 0.42, x * 0.085, 0.052), 0.052, 0.009));
  } else {
    lay(topM, S.wrap(top.kind === 'pile' ? -0.045 : hemAt, TOP, top.kind === 'pile' ? 0.013 : loose, high ? {} : { top: edge }), true);
    if (!high) lay(skin, S.wrap(0.5, TOP + 0.004, -0.002, { hem: false, rows: 5 }));   // the skin in the neck hole
  }
  // A place on the front (out ahead of the skin by `out`), or the back; along is in metres up the spine.
  const front = (along, out = 0, x = 0, way = 1) => S.on(x, along / k, out, way);
  // Collars: round the neck hole of a tee; standing up; and folded over, open in front, to two points.
  const crew = (m, wide, thick, o = loose(TOP)) => lay(m, S.loop([a => [edge(a) - wide - 0.004, o - 0.004], a => [edge(a) - wide + 0.002, o + thick], a => [edge(a) - 0.001, o + thick], a => [edge(a) + 0.003, o + thick * 0.3], a => [edge(a) - 0.006, o - 0.006]]));
  const stand = (m, to, o, thick) => lay(m, S.loop([() => [0.548, o + thick * 0.6], () => [0.556, o + thick], () => [to - 0.008, o + thick], () => [to, o + thick * 0.4], () => [to - 0.004, o - thick * 0.5], () => [0.55, o - thick * 0.6]]));
  const fold = (m, o, { up = 0.588, fall = 0.546, point = 0.034, gap = 0.16 } = {}) => {
    const near = a => Math.exp(-(((Math.min(a, Math.PI * 2 - a) - gap) / 0.42) ** 2)), open = a => Math.min(0.012, 0.03 * near(a));
    const o1 = lay(m, S.loop([a => [fall - point * near(a) - 0.002, o + 0.004], a => [fall - point * near(a), o + 0.011], a => [lerp(fall, up, 0.6) - open(a), o + 0.013], a => [up - open(a), o + 0.007], a => [up - 0.003 - open(a), o + 0.001], a => [0.55, o - 0.004]], { from: gap, to: Math.PI * 2 - gap, n: 16 }));
    return o1;
  };
  // A band round the body at t, `high`, standing `out` off the skin.
  const band = (m, t, high, out) => lay(m, S.wrap(t - high / 2, t + high / 2, out, { rows: 2 }));
  if (top.kind === 'pocket') lay(topTrim, S.patch(0.045, 0.115, 0.31, 0.385, 0.011, 1, 2, 2));
  if (!['tank', 'shell', 'shirt', 'pile', 'fleece'].includes(top.kind)) crew(['ringer', 'jersey', 'sweater'].includes(top.kind) ? topTrim : topM, top.kind === 'sweater' ? 0.02 : 0.013, top.kind === 'sweater' ? 0.007 : 0.0035);
  if (top.kind === 'fleece') { stand(topTrim, 0.598, 0.006, 0.01); lay(topTrim, S.patch(-0.02, 0.02, 0.43, 0.552, 0.008, 1, 2)); }   // the snap placket
  if (top.kind === 'shell') { stand(topM, 0.6, 0.008, 0.016); lay(topTrim, S.patch(-0.006, 0.006, 0.02, 0.552, t => loose(t) + 0.004, 1, 1)); }
  const letter = (it, out) => {                          // its words, across the back and smaller on the chest
    const m = wordsMaterial(it), small = it.says.length === 1 ? 0.8 : 1;
    dyed.push(m);
    const zip = coat && coat.kind !== 'hoodie';          // on the left, clear of it
    for (const [way, wide, high, at, x] of [[-1, 0.24, 0.2, 0.32, 0], zip ? [1, 0.1, 0.075, 0.4, 0.075] : [1, 0.146, 0.11, 0.36, 0]]) lay(m, S.patch(x - wide / 2, x + wide / 2, at - high * small / 2, at + high * small / 2, out, way, 10, 6)).userData.decal = (coat ? overM : topM).color;   // what they are printed on
  };
  if (top.says && !coat) letter(top, 0.0095);
  if (top.art && !coat) {                                // a drawn print, across the chest
    const m = artMaterial(top);
    dyed.push(m); lay(m, S.patch(-0.108, 0.108, 0.3, 0.405, 0.0085, 1, 10, 4));
  }
  if (top.kind === 'sweater') band(topTrim, 0.005, 0.05, 0.018);
  if (top.patch) lay(topTrim, S.patch(0.025, 0.085, 0.365, 0.395, 0.01, 1, 2, 1));   // the name over the pocket
  if (top.kind === 'tuxedo') {
    lay(topTrim, S.patch(-0.045, 0.045, 0.19, 0.5, 0.01, 1, 4, 6));
    for (const s of [-1, 1]) { const o = mesh(body, new THREE.ConeGeometry(0.022 * k, 0.04 * k, 4), topM, front(0.515 * k, 0.018, s * 0.02)); o.rotation.z = s * Math.PI / 2; }
    for (const a of [0.24, 0.31, 0.38]) ball(body, topM, 0.007 * k, front(a * k, 0.012));
  }
  if (top.kind === 'pile') {                             // the Sköll jacket: a high-loft wool body, tough black panels over the shoulders, a tall collar
    const plain = color => new THREE.MeshLambertMaterial({ color });
    lay(topTrim, S.wrap(0.44, TOP, 0.017, { hem: false, rows: 7 }));
    stick(body, topM, 0.066 * k, neck.clone().addScaledVector(spine, 0.055 * k), neck.clone().addScaledVector(spine, 0.15 * k).addScaledVector(ahead, 0.012 * k));
    lay(topTrim, S.patch(0.014, 0.027, -0.03, 0.55, 0.017, 1, 1, 12));                                     // the zip, off centre
    lay(plain(0xc23a4a), S.patch(0.015, 0.027, 0.4, 0.445, 0.021, 1, 1, 1));                               // its woven pull
    for (const s of [-1, 1]) lay(topTrim, S.patch(Math.min(s * 0.084, s * 0.097), Math.max(s * 0.084, s * 0.097), 0.09, 0.21, 0.016, 1, 1, 4));   // hand pockets
    lay(plain(0x2aa5dc), S.patch(0.063, 0.077, 0.36, 0.374, 0.016, 1, 1, 1));                              // the maker's mark
    for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.5; ball(body, plain(i % 2 ? 0xe9e4da : 0xc23a4a), 0.007 * k, front((0.475 + 0.02 * Math.cos(a)) * k, 0.018, -0.1 + 0.035 * Math.sin(a + 0.6))); }   // the embroidery: an arc of stitches on the right shoulder
  }
  if (top.kind === 'shirt') {                             // a fold-over collar, its two points in front
    fold(topM, 0.005);
  }
  if (bottoms.kind === 'gshorts') lay(botTrim, S.patch(-0.011, 0.011, -0.06, 0.02, 0.003, 1, 1, 2));   // the webbing belt's end, hanging out under the shirt

  // Head, neck, face, hair and beard, then the hat and glasses.
  const headR = 0.105 * (0.6 + 0.4 * k), head = neck.clone().addScaledVector(spine, 0.19 * k).add(v(0, 0.04 * k, 0.02 * k));
  const neckFoot = S.at(0.535, 0).lerp(S.at(0.535, Math.PI), 0.5), neckM = stick(body, skin, 1, neckFoot, head), headM = mesh(body, headShape(headR), skin, head);
  neckM.geometry = limbShape(t => 0.052 - 0.009 * Math.min(1, t * 2.2), 0, 1, k);
  const face = new THREE.Group();
  face.position.copy(head);
  body.add(face);
  const eyeM = new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), hatItem = item('head'), glass = item('eyes');
  if (!glass) for (const s of [-1, 1]) mesh(face, new THREE.SphereGeometry(headR * 0.1, 10, 6), eyeM, v(s * headR * 0.36, headR * 0.06, headR * 0.915), [0.95, 1.35, 0.6]);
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
  perch.position.copy(chestTop).addScaledVector(back, 0.069 * k).add(v(-0.13 * k, -0.01 * k, 0));
  perch.rotation.y = Math.PI / 2;
  body.add(perch);

  // Carried things. CO0: how far off the skin whatever is worn on top is.
  const CO0 = coat ? 0.026 : 0.006;
  const carry = item('carry');
  // A strap laid over the body from one place [x, t] to another, on the front (way 1) or the back.
  const sling = (m, r, [x0, t0], [x1, t1], way, out = 0.016) => { let p = null; for (let i = 0; i <= 5; i++) { const q = S.on(x0 + (x1 - x0) * i / 5, t0 + (t1 - t0) * i / 5, out, way); if (p) stick(body, m, r * k, p, q, 6); p = q; } };
  const lying = (m, shape, at) => { const o = mesh(body, shape, m, at); o.quaternion.setFromUnitVectors(UP, spine); return o; };   // something along the spine
  if (carry?.kind === 'hippack') {
    const t = cloth(carry, true);
    lying(cloth(carry), pebble(0.25 * k, 0.115 * k, 0.1 * k, 0.6, 12), front(0.045 * k, 0.04, 0, -1)); lying(t, new THREE.BoxGeometry(0.17 * k, 0.007 * k, 0.006 * k), front(0.07 * k, 0.086, 0, -1));   // and its zip
    band(t, 0.045, 0.028, 0.021);
  }
  if (carry?.kind === 'daypack') {
    const m = cloth(carry), t = cloth(carry, true), proud = coat ? 0.018 : 0;
    lying(m, pebble(0.28 * k, 0.37 * k, 0.16 * k, 0.5, 12), front(0.29 * k, 0.06 + proud, 0, -1)); lying(t, pebble(0.2 * k, 0.15 * k, 0.05 * k, 0.5, 10), front(0.22 * k, 0.132 + proud, 0, -1));   // and its pocket
    for (const s of [-1, 1]) { lay(t, S.strap(S.over(s * 0.095, 0.24, 0.4, s * 0.08), 0.034, 0.014 + proud)); sling(t, 0.006, [s * 0.095, 0.25], [s * 0.134, 0.16], 1, 0.014 + proud); }   // the straps, and the webbing back under the arms
  }
  if (carry?.kind === 'musette') {
    // Slung over the right shoulder, the strap across the chest and the back, the bag lying flat on the small of the
    // back on the left, tipped with the spine (it used to hang in the air beside the saddle).
    const strap = cloth(carry, true);
    sling(strap, 0.01, [0.1, 0.52], [-0.15, 0.12], 1); sling(strap, 0.01, [0.1, 0.52], [-0.1, 0.2], -1); sling(strap, 0.01, [-0.15, 0.12], [-0.13, 0.16], -1);
    const m = cloth(carry); lying(m, pebble(0.24 * k, 0.21 * k, 0.07 * k, 0.35, 12), front(0.12 * k, 0.026, -0.08, -1)); lying(m, pebble(0.236 * k, 0.1 * k, 0.03 * k, 0.35, 12), front(0.17 * k, 0.052, -0.08, -1));   // the bag, and its flap
  }
  if (carry?.kind === 'neckerchief') {
    const tip = a => Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / 0.75), o = coat ? 0.02 : 0.008;   // tied behind, the triangle down in front
    lay(cloth(carry), S.loop([a => [0.54 - 0.085 * tip(a), o + 0.004], a => [0.545 - 0.084 * tip(a), o + 0.012], a => [0.562, o + 0.014], a => [0.585, o + 0.012], a => [0.592, o + 0.002], a => [0.565, o - 0.006]], { n: 20 }));
    ball(body, cloth(carry), 0.018 * k, S.at(0.56, Math.PI, o + 0.016), [1.5, 1, 1]);
  }

  const round = (m, r, t, at) => { const o = mesh(body, new THREE.TorusGeometry(r * k, t * k, 6, 20), m, at); o.quaternion.setFromUnitVectors(v(0, 0, 1), spine); return o; };
  const throat = neck.clone().addScaledVector(spine, 0.1 * k);   // where a neck comes out of the shoulders
  if (carry?.kind === 'boa' || carry?.kind === 'lei') {   // tufts or flowers all round the neck, the ends hanging down in front
    const m = cloth(carry), m2 = cloth(carry, true), lei = carry.kind === 'lei', n = lei ? 18 : 14, side = v(1, 0, 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, low = Math.max(0, Math.cos(a)), at = throat.clone().addScaledVector(side, Math.sin(a) * 0.11 * k).addScaledVector(back, -Math.cos(a) * 0.105 * k - low * 0.04 * k).addScaledVector(spine, -low * (lei ? 0.2 : 0.06) * k);
      ball(body, i % 2 && lei ? m2 : m, (lei ? 0.022 : 0.045) * k, at);
    }
    if (!lei) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ball(body, m, (0.042 - i * 0.003) * k, front((0.47 - i * 0.055) * k, 0.03, s * (0.06 + 0.006 * i)));
  }
  if (carry?.kind === 'scarf') {
    const m = cloth(carry);
    round(m, 0.066, 0.034, throat); round(m, 0.066, 0.028, neck.clone().addScaledVector(spine, 0.135 * k));
    const proud = CO0 + 0.006;
    lay(m, S.strap([[0.02, 0.54, -1], [0.025, 0.46, -1], [0.03, 0.38, -1], [0.035, 0.28, -1], [0.04, 0.16, -1]], 0.075, proud + 0.012)); lay(m, S.strap([[0.055, 0.3, 1], [0.05, 0.4, 1], [0.045, 0.47, 1], [0.045, 0.53, 1]], 0.07, proud + 0.01));   // one end down your back, one in front
  }
  if (carry?.kind === 'bowtie') { const m = cloth(carry); for (const s of [-1, 1]) mesh(body, new THREE.ConeGeometry(0.026 * k, 0.05 * k, 4), m, S.at(edge(0) - 0.004, 0, CO0 + 0.018).add(v(s * 0.026 * k, 0, 0))).rotation.z = s * Math.PI / 2; ball(body, m, 0.012 * k, S.at(edge(0) - 0.004, 0, CO0 + 0.02)); }
  if (carry?.kind === 'bell') { const m = cloth(carry, true), o = CO0 + 0.004, low = a => 0.052 * Math.max(0, Math.cos(a)) ** 3; lay(m, S.loop([a => [0.535 - low(a), o], a => [0.537 - low(a), o + 0.008], a => [0.557 - low(a), o + 0.008], a => [0.559 - low(a), o]])); lying(cloth(carry), new THREE.CylinderGeometry(0.026 * k, 0.046 * k, 0.08 * k, 8), front(0.455 * k, CO0 + 0.04)); }
  if (bottoms.kind === 'overalls') {                     // the bib up the chest, and its straps over the shoulders to the back
    if (!coat) {
      lay(botM, S.wrap(0.02, 0.17, t => 0.0095 * Math.min(1, (t - 0.02) / 0.05), { rows: 5, hem: false }), true);   // over the shirt, which is tucked in
      const bib = (m, g) => { lay(m, g).userData.chest = true; };         // goes with the chest, not the hips (peopleMesh.js)
      bib(botM, S.patch(-0.095, 0.095, 0.14, 0.36, 0.0125, 1, 8)); bib(botM, S.patch(-0.08, 0.08, 0.14, 0.25, 0.0125, -1, 6));
      for (const s of [-1, 1]) { bib(botM, S.strap(S.over(s * 0.084, 0.335, 0.22, s * 0.045), 0.028, 0.0145)); ball(body, botTrim, 0.012 * k, front(0.345 * k, 0.018, s * 0.08), [1, 1, 0.6]).userData.chest = true; }
    }
  }

  // The layer over the top (apparel.js): worn, or tied round the waist by its sleeves. Packed on the bike, bikeMesh.js draws it.
  const overM = over && layer !== 'bike' ? cloth(over) : null, overT = overM && cloth(over, true), CO = over?.kind === 'puffer' ? 0.032 : over?.kind === 'pile' || over?.kind === 'fleece' ? 0.026 : 0.02;   // how far off the skin a coat is, over the shirt
  const up = t => hip.clone().addScaledVector(spine, t * k);
  if (over && layer === 'waist') {
    const flat = (over.kind === 'puffer' ? 0.03 : 0.02), side = 1.45, down = [0.075, 0.03, 0, 0, 0, 0], far = [0, 0, 0, 0.07, 0.15, 0.235];
    const drop = (p, a, i) => p.addScaledVector(UP, -far[i] * k * (1 - 0.12 * Math.abs(Math.sin(a)))).addScaledVector(back, [0, 0, 0.01, 0.045, 0.07, 0.08][i] * k * Math.max(0, -Math.cos(a)));   // from the hips down it hangs, however you lean
    overM.side = THREE.DoubleSide;
    lay(overM, S.loop(down.map((t, i) => a => [t, flat + 0.006 + (i > 2 ? 0.005 * (i - 2) * Math.cos(a * 6) : 0)]).reverse(), { from: Math.PI - side, to: Math.PI + side, n: 18, drop: (p, a, i) => drop(p, a, 5 - i) }), true);   // the back of it, over your seat
    band(overM, 0.05, 0.045, flat + 0.012);                                                                    // the sleeves, round you
    if (over.kind === 'hoodie') lying(overM, pebble(0.2 * k, 0.15 * k, 0.07 * k, 0.7, 10), S.at(0, Math.PI, flat + 0.035).addScaledVector(UP, -0.05 * k));
    const knot = S.on(0.02, 0.045, flat + 0.02);
    ball(body, overM, 0.03 * k, knot, [1.15, 1, 0.9]);
    for (const s of [-1, 1]) { const to = knot.clone().add(v(s * 0.05 * k, -0.15 * k, 0.02 * k)), o = mesh(body, limbShape(t => 0.02 + 0.008 * t, 0, 1, k, { hem: true }), overM, knot.clone().lerp(to, 0.5)); o.scale.y = knot.distanceTo(to); o.quaternion.setFromUnitVectors(UP, to.clone().sub(knot).normalize()); if (over.trim) { const c = mesh(body, limbShape(() => 0.0295, 0, 1, k, { hem: true, cap: true }), overT, knot.clone().lerp(to, 0.9)); c.scale.y = 0.03 * k; c.quaternion.copy(o.quaternion); } }
  }
  if (coat) {
    const kind = coat.kind, sheet = kind === 'cape' || kind === 'hero', at = (along, out = 0, x = 0) => front(along * k, CO + out, x);
    const seam = (a, b, r = 0.006) => lay(overT, S.patch(-r, r, a, b, CO + 0.004, 1, 1));
    if (kind === 'hero') {                               // a cape and nothing else: tied at the throat, off the shoulders and out behind
      overM.side = THREE.DoubleSide;
      const g = new THREE.CylinderGeometry(0.14 * k, 0.29 * k, 0.6 * k, 14, 3, true, Math.PI - 1.15, 2.3);
      mesh(body, g, overM, up(0.17).addScaledVector(back, 0.03 * k)).quaternion.setFromUnitVectors(UP, spine);
      lay(overM, S.wrap(0.45, 0.556, 0.014, { hem: false, rows: 6 }));   // its yoke, round the shoulders
      round(overT, 0.062, 0.014, throat);
    } else if (sheet) {                                  // a rain cape or a poncho: one cone from the neck to the hips, the arms out under it
      overM.side = THREE.DoubleSide;
      lay(overM, S.wrap(0.02, 0.56, 0, { rows: 9, hem: false, table: [[0.02, 0.3, 0.25, 0], [0.3, 0.27, 0.19, 0], [0.42, 0.25, 0.16, 0], [0.49, 0.215, 0.125, -0.004], [0.53, 0.15, 0.1, -0.008], [0.56, 0.068, 0.068, -0.008]] }), true);
      round(overT, 0.062, 0.02, throat);
    } else {
      const roll = kind === 'puffer' ? (t, a) => CO + 0.011 * Math.abs(Math.sin(Math.PI * (t + 0.03) / 0.082)) : CO;   // a puffer is quilted in rolls
      lay(overM, S.wrap(kind === 'robe' ? 0.07 : -0.035, TOP, roll, { rows: kind === 'puffer' ? 22 : undefined }), true);
      const sleeveless = !coat.sleeve;
      if (kind === 'hoodie') {
        const b = a => 0.5 - 0.5 * Math.cos(a), low = a => 0.548 - 0.1 * b(a) ** 1.5;    // the hood, down: a cowl, deep behind
        lay(overM, S.loop([a => [low(a) - 0.006, CO], a => [low(a) + 0.01, CO + 0.012 + 0.035 * b(a)], a => [0.55, CO + 0.02 + 0.036 * b(a)], a => [0.588 - 0.01 * b(a), CO + 0.016 + 0.03 * b(a)], a => [0.598 - 0.014 * b(a), CO + 0.002 + 0.018 * b(a)], a => [0.575 - 0.02 * b(a), CO - 0.006]], { from: 0.12, to: Math.PI * 2 - 0.12, n: 16 }), true);
        lay(overM, S.patch(-0.1, 0.1, 0.06, 0.17, CO + 0.006, 1, 6, 2));                     // the pocket
        for (const s of [-1, 1]) stick(body, new THREE.MeshLambertMaterial({ color: 0xeeeae0 }), 0.004 * k, at(0.53, 0.014, s * 0.03), at(0.42, 0.008, s * 0.034), 5);   // its strings
        band(overM, -0.02, 0.045, CO + 0.004);
      } else if (kind === 'puffer') {
        stand(overM, 0.608, CO, 0.016); lay(overT, S.patch(-0.006, 0.006, -0.03, 0.6, CO + 0.017, 1, 1, 22));
        lay(overT, S.wrap(0.4, TOP, CO + 0.014, { hem: false, rows: 8 }));                    // the yoke
      } else if (kind === 'varsity') {
        stand(overT, 0.59, CO, 0.008); band(overT, -0.018, 0.04, CO + 0.004); seam(0, 0.55, 0.004);
        for (const t of [0.08, 0.17, 0.26, 0.35, 0.44]) ball(body, overT, 0.009 * k, at(t, 0.005));
      } else if (kind === 'robe') {
        band(overT, 0.085, 0.04, CO + 0.006);                                                // the belt; the skirts are below, with the legs
        for (const s of [-1, 1]) lay(overT, S.strap([[s * 0.004, 0.1, 1], [s * 0.02, 0.2, 1], [s * 0.036, 0.3, 1], [s * 0.05, 0.4, 1], [s * 0.058, 0.47, 1], [s * 0.062, 0.52, 1], [s * 0.062, 0.545, 1]], 0.04, CO + 0.005));   // the collar, down to it
        fold(overT, CO - 0.002, { up: 0.59, fall: 0.54, point: 0.006, gap: 0.5 });
      } else if (kind === 'vest') {
        for (const s of [-1, 1]) lay(overT, S.strap([[s * 0.07, 0, 1], [s * 0.075, 0.16, 1], [s * 0.08, 0.3, 1], ...S.over(s * 0.096, 0.4, 0.4, s * 0.09), [s * 0.08, 0.25, -1], [s * 0.075, 0.1, -1], [s * 0.07, 0, -1]], 0.026, CO + 0.007));
        band(overT, 0.13, 0.026, CO + 0.006);
      } else {                                           // jackets: a collar, a zip or a placket, two chest pockets, cuffs and a hem
        fold(kind === 'jacket' && !over.pattern ? overT : overM, CO, { up: 0.598, fall: 0.545, point: 0.04 }); seam(-0.03, 0.55);
        for (const s of [-1, 1]) lay(overT, S.patch(s < 0 ? -0.105 : 0.045, s < 0 ? -0.045 : 0.105, 0.372, 0.388, CO + 0.004, 1, 2, 1, f => 0.012 * (1 - Math.abs(2 * f - 1))));   // the pockets' flaps
        if (kind === 'fringe') for (const [t, w] of [[0.41, 0.15], [0.33, 0.125]]) lay(overT, S.patch(-w, w, t - 0.02, t, CO + 0.006, -1, 36, 1, f => Math.round(f * 36) % 2 ? 0.1 : 0));   // cut leather, across the back
      }
    if (coat.says) letter(coat, CO + 0.008);
    }
  }

  // Limbs: pieces along each bone, from its start (0) to its end (1), as thick there as r(t) says (metres at 178 cm; figure.js has the bare limb), and
  // a ball in each joint. The bike moves them; they hang off the bike.
  // DROP: the shoulder's ball sits a little way down the arm, so the shoulder slopes.
  const piece = (list, m, r, t0, t1, how) => {
    const mid = list.mid ?? 0.5, weld = Math.abs(t1 - mid) < 1e-9 ? 'end' : Math.abs(t0 - (list.mid ? 0 : 0.5)) < 1e-9 ? 'start' : null;   // comes to the elbow or the knee, or leaves it
    const s = mesh(bike, limbShape(typeof r === 'function' ? r : () => r, t0, t1, k, { ...how, weld }), m), g = s.geometry;
    s.userData.t = [t0, t1];
    if (weld) {                                          // `rest`: the corners as they were made, the joint's own in the joint's space (weld(), below)
      const [first, n] = g.userData.ring, rest = g.attributes.position.array.slice(), was = g.attributes.normal.array.slice(), level = Array.from({ length: rest.length / 3 }, (_, i) => i >= first && i < first + n ? 1 : 0), o = new THREE.Object3D();
      for (let i = first; i < first + n; i++) rest[i * 3 + 1] = 0;
      o.matrixAutoUpdate = false; s.add(o);
      s.userData.weld = { first, n, rest, was, level, levels: [s, o] };
    }
    list.push(s); return s;
  };
  const DROP = 0.035;
  const len = bottoms.len ?? 0.6, sleeve = top.sleeve ?? 0.3, hands = item('hands'), wrist = item('wrist');
  const handMat = hands ? cloth(hands) : skin, socksMat = socks ? cloth(socks) : null, socksTrim = socks ? cloth(socks, true) : null;
  // How the shorts hang: off the hip, and wider at the hem. Long ones go on down the shin.
  const [ease, flare] = { kilt: [0.02, 0.05], baggies: [0.006, 0.026], cargo: [0.008, 0.024], lycra: [0.0045, 0.0045], gshorts: [0.008, 0.02], work: [0.008, 0.02], long: [0.007, 0.02], overalls: [0.01, 0.024] }[bottoms.kind] ?? [0.006, 0.018], cuff = Math.min(1, len);
  const leg = t => thighAt(t) + ease + (flare - ease) * (t / cuff) ** 1.5, calf = t => leg(1) + (0.056 - leg(1)) * Math.min(1, t * 1.6);
  // And a sleeve: a tee's stands off the arm, a jersey's doesn't, a long one comes in to the wrist.
  const slim = top.kind === 'jersey' ? 0.0025 : 0.006, loft = top.kind === 'pile' ? 0.007 : 0;
  const cutOf = (to, e, wide) => t => armAt(t) + e + (to < 0.9 ? wide * (t / to) ** 1.5 : 0.004 * Math.max(0, 1 - Math.abs(t - 0.5) / 0.4));
  const shirt = cutOf(sleeve, slim + loft, top.kind === 'jersey' ? 0.001 : 0.012);
  const thick = coat ? { cape: 0.02, puffer: 0.02, pile: 0.017, robe: 0.017, fleece: 0.017 }[coat.kind] ?? 0.012 : 0, sheath = coat && cutOf(coat.sleeve ?? 0, thick, coat.kind === 'cape' ? 0.02 : 0.004);
  // Shorts and trousers (figure.js trouser): from the waist (t0 0) or partway down the thigh. `hips` is how the body is turned, and where its own hip is.
  const bends = (list, m, s, r, t0, t1, how) => {
    const { geometry, level, legs } = r ? trouser(s, r, t0, t1, k, how) : skirt(s, t1, k, how), o = mesh(bike, geometry, m), used = [];
    geometry.boundingSphere = new THREE.Sphere(v(0, 0, 0), 0.62 * k); geometry.boundingBox = new THREE.Box3().setFromCenterAndSize(v(0, 0, 0), v(1, 1, 1).multiplyScalar(1.1 * k));
    for (const l of level) used[l] ??= (() => { const q = new THREE.Object3D(); q.matrixAutoUpdate = false; o.add(q); return q; })();
    o.userData.t = [t0, t1];
    o.userData.bend = { level, legs, levels: used, rest: geometry.attributes.position.array.slice(), was: geometry.attributes.normal.array.slice(), body, turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v(1, 0, 0), spine, ahead)), hip: hip.clone().add(v(s * HIP_X * k, 0, 0)), long: FEMUR * k };
    if (used[LEVELS]) o.userData.bend.knee = { first: level.indexOf(LEVELS), n: level.length - level.indexOf(LEVELS), rest: o.userData.bend.rest, was: o.userData.bend.was, levels: [o, used[LEVELS]] };   // trousers: the ring at the knee
    list.push(o); return o;
  };
  const limbs = [-1, 1].map(s => {
    const L = { thigh: Object.assign([], { mid: 1 }), shin: Object.assign([], { mid: 9 }), arm: [] };
    L.shin.upper = L.thigh;
    // Thigh: the shorts to their hem (a frayed or turned-up hem in the trim colour), then bare leg.
    const kilt = bottoms.kind === 'kilt'; if (kilt) botM.side = THREE.DoubleSide;
    L.seat = kilt ? bends(L.thigh, botM, s, null, 0, len, { ease: 0.004, wide: 0.2, deep: 0.16, front: 0.108, pleat: 0.006 }) : bends(L.thigh, botM, s, leg, 0, cuff, { ease: bottoms.kind === 'lycra' ? 0.001 : 0.004, hem: len < 1 });
    if (len < 1 && bottoms.trim && bottoms.kind !== 'gshorts' && !kilt) bends(L.thigh, botTrim, s, t => leg(t) + 0.002, len - 0.05, len, { hem: true });
    if (len < 1) piece(L.thigh, skin, thighAt, kilt ? 0.4 : len - 0.06, 1);
    // Shin: trousers (the drive side rolled up to mid-shin), the sock from the shoe up, bare leg between.
    if (coat?.kind === 'robe') { overM.side = THREE.DoubleSide; bends(L.thigh, overM, s, null, 0, Math.max(0.72, Math.min(0.92, len + 0.1)), { ease: 0.024, wide: 0.215, deep: 0.175, front: 0.135, open: 0.035 }); }   // the skirts of a long coat
    const rolled = bottoms.roll && s < 0, legTo = len > 1 ? (rolled ? 0.5 : 1) : 0;
    if (legTo) piece(L.shin, botM, calf, 0, legTo, { hem: true, print: [0.5, 0.84], ...CALF(s) });
    if (rolled) piece(L.shin, botTrim, t => calf(t) + 0.004, 0.43, 0.53, { hem: true, cap: true });
    const sockFrom = !socks ? 1 : socks.kind === 'tube' ? 0.35 : 0.68;
    if (legTo < 1 && sockFrom > legTo) piece(L.shin, skin, shinAt, Math.max(0, legTo - 0.04), Math.min(1, sockFrom + 0.02));
    if (socks && legTo < 1) {
      piece(L.shin, socksMat, t => shinAt(t) + 0.003, Math.max(legTo - 0.03, sockFrom), 1);
      if (socks.trim && sockFrom >= legTo) for (const t of socks.kind === 'tube' ? [0.39, 0.46] : [0.72]) piece(L.shin, socksTrim, q => shinAt(q) + 0.006, t, t + 0.035);
    }
    if (!socks && legTo < 1) piece(L.shin, skin, shinAt, 0.96, 1);
    if (shoes?.kind === 'tall') { const m = cloth(shoes), r = t => Math.max(legTo === 1 ? calf(t) + 0.004 : 0, shinAt(t) + 0.011); piece(L.shin, m, r, 0.42, 1); piece(L.shin, cloth(shoes, true), t => r(t) + 0.002, 0.4, 0.44, { cap: true }); }   // a boot to the calf
    // Arm: the sleeve (with its cuff), bare arm, a watch or band on the wrist, a glove's cuff. The elbow is halfway
    // (bone2), so a piece that crosses it is drawn as two.
    const armPiece = (m, r, t0, t1, how = {}) => { if (t0 < 0.5 && t1 > 0.5) { piece(L.arm, m, r, t0, 0.5, { ...how, hem: false }); return piece(L.arm, m, r, 0.5, t1, { ...how, cap: false, dome: 0 }); } return piece(L.arm, m, r, t0, t1, how); };
    const covered = coat && (coat.sleeve || coat.kind === 'cape');
    const shoulder = t1 => ({ cap: true, dome: Math.min(0.5, t1) * 0.62 - DROP * 0.62 });                                 // the shoulder: half a ball on the near end
    const coatTo = !covered ? 0 : coat.kind === 'cape' ? 0.42 : coat.sleeve;   // a shirt's sleeve is drawn only where it comes out of the coat's
    if (sleeve > coatTo) armPiece(topM, shirt, covered ? coatTo - 0.1 : DROP, sleeve, { hem: true, cap: true, print: [0.4, 1.1], ...(covered ? {} : shoulder(sleeve)) });
    const yoke = (m, r) => armPiece(m, r, DROP, 0.13, { hem: true, ...shoulder(0.13) });                                      // a panel over the shoulder
    if (top.kind === 'pile') yoke(topTrim, t => shirt(t) + 0.004);
    if (top.art && sleeve > 0.9 && !coat) {              // and down the outside of a long sleeve
      const m = artMaterial(top, true);
      dyed.push(m);
      for (const [a, z] of [[0.08, 0.48], [0.52, 0.86]]) armPiece(m, 0, a, z).geometry = half(t => shirt(t) + 0.0012, a, z, k, s * Math.PI / 2 - 0.9, 1.8);
    }
    if (top.kind === 'pile') {                           // the panel down the outside and back of the lower sleeve (half round), and a bound cuff
      armPiece(topTrim, 0, 0.54, 0.93).geometry = half(t => shirt(t) + 0.0015, 0.54, 0.93, k, s * 0.5 - 1.1, 2.2);
      armPiece(topTrim, t => shirt(t) + 0.002, 0.93, sleeve, { hem: true });
    }
    if (sleeve > 0 && sleeve < 0.9 && top.kind === 'ringer') armPiece(topTrim, t => shirt(t) + 0.002, sleeve - 0.05, sleeve, { hem: true });
    if (sleeve > 0.9 && top.trim && !top.art && top.kind !== 'shell' && top.kind !== 'pile') armPiece(topTrim, t => shirt(t) + 0.0015, sleeve - 0.04, sleeve);
    if (covered) {                                       // the coat's sleeve, over all that
      const to = coatTo, m = coat.kind === 'varsity' ? overT : overM, r = coat.kind === 'cape' ? t => armAt(t) + 0.02 + 0.05 * t : coat.kind === 'puffer' ? t => sheath(t) + 0.008 * Math.abs(Math.sin(Math.PI * t / 0.125)) : sheath;
      if (coat.kind === 'puffer') yoke(overT, t => sheath(t) + 0.012);
      armPiece(m, r, DROP, to, { hem: true, cap: true, print: [0.4, 1.1], ...shoulder(to) });
      if (coat.trim && coat.kind !== 'cape' && coat.kind !== 'puffer') armPiece(overT, t => r(t) + 0.002, to - 0.05, to, { hem: true });
      if (coat.kind === 'fringe') armPiece(overT, t => r(t) + 0.005, 0.62, 0.66, { cap: true });
    }
    if (sleeve < 1) armPiece(skin, t => armAt(t) - (sleeve > 0 && t < sleeve - 0.01 ? 0.004 : 0), Math.max(DROP, sleeve - 0.05), 1, { cap: true, ...(sleeve > 0 || covered ? {} : shoulder(1)) });
    if (wrist && (wrist.kind === 'watch' ? s > 0 : s < 0)) armPiece(cloth(wrist), t => armAt(t) + 0.005, 0.86, 0.9, { cap: true, hem: true });
    if (wrist?.bling && s > 0) armPiece(cloth(wrist, true), t => armAt(t) + 0.016, 0.868, 0.89, { cap: true, hem: true });   // the bust-down bezel
    if (hands) armPiece(handMat, t => armAt(t) + 0.006, 0.88, 1, { cap: true, hem: true });
    L.elbow = new THREE.Object3D(); L.knee = new THREE.Object3D(); bike.add(L.elbow, L.knee);   // where they are; nothing to draw
    L.hand = ball(bike, handMat, 0.045 * k);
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
    if (shoes?.kind === 'boot' || shoes?.kind === 'hitop') piece(L.shin, cloth(shoes), t => shinAt(t) + 0.008, 0.83, 1, { cap: true });   // the ankle of a boot goes with the leg
    L.shoe = shoe(shoes, k, cloth(shoes), cloth(shoes, true), socksMat ?? skin, true);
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
// The same hand for your own eyes, where it fills a quarter of the screen: a palm that narrows to the wrist, round fingers with their joints and tips, and a
// thumb with a ball to it. Turned and curled just as makeHand's is (the same userData), so whatever lays one lays the other. 1360 triangles, so nobody seen from outside has it.
// A tube through rings [z, half its width, half its thickness, x, y], closed at both ends.
function rings(list, n = 8) {
  const pos = [], idx = [];
  for (const [z, w, h, x = 0, y = 0] of list) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); pos.push(x + w * Math.sign(c) * Math.abs(c) ** 0.8, y + h * Math.sign(s) * Math.abs(s) ** 0.8, z); }
  for (let r = 0; r + 1 < list.length; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, turn] of [[0, 1], [list.length - 1, 0]]) { const c = pos.length / 3, [z, , , x = 0, y = 0] = list[r]; pos.push(x, y, z); for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(...(turn ? [c, b, a] : [c, a, b])); } }
  return { pos, idx };
}
function together(parts, k) {
  const pos = [], idx = [], geo = new THREE.BufferGeometry();
  for (const p of parts) { const at = pos.length / 3; for (const q of p.pos) pos.push(q * k); for (const i of p.idx) idx.push(i + at); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
export function makeOwnHand(k, palmMat, fingerMat) {
  const hand = new THREE.Group(), near = new THREE.Group(), far = new THREE.Group(), thumb = new THREE.Group(), put = (g, parts, m) => g.add(new THREE.Mesh(together(parts, k), m));
  near.position.set(0, 0, 0.043 * k); far.position.set(0, 0, 0.038 * k); thumb.position.set(0.032 * k, 0, -0.018 * k);
  put(hand, [rings([[-0.066, 0.02, 0.015], [-0.058, 0.0245, 0.018], [-0.04, 0.027, 0.0185], [-0.012, 0.0335, 0.0165], [0.018, 0.0375, 0.0145], [0.038, 0.0375, 0.0125], [0.047, 0.0355, 0.009], [0.051, 0.032, 0.004]], 12),
    rings([[-0.048, 0.006, 0.006, 0.02, -0.006], [-0.036, 0.0135, 0.0115, 0.022, -0.007], [-0.014, 0.0145, 0.0125, 0.027, -0.006], [0.004, 0.009, 0.009, 0.029, -0.004], [0.011, 0.003, 0.003, 0.029, -0.003]])], palmMat);   // the ball of the thumb
  // [across, thick, how far its last two bones reach, up at the knuckle]: first finger to little finger.
  const F = [[0.0278, 0.0094, 0.0385, 0], [0.0093, 0.0099, 0.043, 0.0012], [-0.0093, 0.0095, 0.04, 0.0006], [-0.027, 0.0084, 0.031, -0.0012]];
  const end = (x, r, z0, z1, y0, y1) => [[z0, r * 0.45, r * 0.45, x, y0], [z0 + r * 0.45, r * 0.9, r * 0.88, x, y0], [z0 + r, r, r, x, y0], ...(z1 === undefined ? [] : [[z1 - r, r, r, x, y1], [z1 - r * 0.45, r * 0.9, r * 0.88, x, y1], [z1, r * 0.45, r * 0.45, x, y1]])];
  put(near, F.map(([x, r, , y]) => rings([[-0.016, r * 0.8, r * 0.7, x * 0.97, y - 0.002], [-0.004, r * 1.04, r * 1.06, x, y + 0.0008], [0.008, r * 0.98, r, x, y * 0.7], [0.024, r * 0.95, r * 0.95, x, 0], [0.034, r, r, x, 0], [0.041, r * 0.9, r * 0.88, x, 0], [0.0455, r * 0.45, r * 0.45, x, 0]])), fingerMat);
  // The last two bones as one, a little bent, thinner to the tip.
  put(far, F.map(([x, r, l]) => rings([...end(x, r * 0.98, -r * 0.8).map(q => [...q.slice(0, 4), 0]), [l * 0.42, r * 0.88, r * 0.87, x, -0.0002], [l * 0.55, r * 0.9, r * 0.9, x, -0.0008], [l * 0.8, r * 0.82, r * 0.78, x, -0.0036], [l * 0.95, r * 0.68, r * 0.6, x, -0.0056], [l * 1.02, r * 0.3, r * 0.26, x, -0.0066]])), fingerMat);
  put(thumb, [rings([[-0.014, 0.008, 0.008], [-0.006, 0.0112, 0.0112], [0.01, 0.0108, 0.0106], [0.024, 0.0096, 0.0094, 0.0005], [0.032, 0.0104, 0.01, 0.0012], [0.044, 0.0098, 0.0088, 0.0004], [0.054, 0.0078, 0.0066, -0.0014], [0.06, 0.0034, 0.0028, -0.0026]])], fingerMat);
  near.add(far); hand.add(near, thumb);
  hand.userData = { near, far, thumb }; hand.matrixAutoUpdate = false;
  return handAt(hand);                                // so a friend sees where it is (showing.js)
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

// A piece round only part of a limb: from `from`, `wide` round (radians, 0 to the front).
function half(r, t0, t1, k, from, wide) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 7, 4, true, from, wide), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const R = r(t0 + (P.getY(i) + 0.5) * (t1 - t0)) * k; P.setX(i, P.getX(i) * R); P.setZ(i, P.getZ(i) * R); }
  return g;
}

// Put a bone's pieces between a and b. A shin (list.upper: its thigh, placed first) also closes the knee.
const D1 = new THREE.Vector3(), D2 = new THREE.Vector3(), JQ = new THREE.Quaternion(), JQ2 = new THREE.Quaternion(), J = new THREE.Matrix4(), JW = new THREE.Matrix4(), JN = new THREE.Matrix3(), JV = new THREE.Vector3();
export function bone(list, a, b) {
  const up = list.upper, d = (list.d ??= new THREE.Vector3()).copy(b).sub(a), q = list.q ??= new THREE.Quaternion();
  if (d.lengthSq() > 1e-12) d.normalize(); else d.set(0, -1, 0);
  if (up?.q) q.setFromUnitVectors(up.d, d).multiply(up.q); else boneTurn(q, d);
  for (const m of list) if (m.userData.bend) { bendHip(m, a, b); q.setFromRotationMatrix(JW.extractRotation(LV[LEVELS - 1])).multiply(FLIP); }   // turned as the shorts are
  for (const m of list) {
    if (m.userData.bend) continue;
    lay(m, a, b, ...m.userData.t, q);
  }
  if (up?.q) { mitre(J, a, up.q, up.d, d); weld(up, J); weld(list, J); }
}
function lay(m, a, b, t0, t1, q) {
  const p = D1.copy(a).lerp(b, t0), e = D2.copy(a).lerp(b, t1);
  m.scale.y = Math.max(1e-4, p.distanceTo(e));
  m.position.copy(p).add(e).multiplyScalar(0.5);
  m.quaternion.copy(q);
}
// The corners of an elbow's or a knee's ring, on every piece that comes to it, put where the joint has them (J).
const KNEE = new THREE.Matrix4();
function weld(list, J) {
  for (const m of list) {
    const B = m.userData.bend, w = B?.knee ?? m.userData.weld;
    if (!w || m.scale.x < 0.5) continue;
    m.updateMatrix(); JW.copy(m.matrix).invert().multiply(J);
    if (B) JW.multiply(KNEE.set(1, 0, 0, 0, 0, -1, 0, -B.long, 0, 0, -1, 0, 0, 0, 0, 1));   // from the hip's space, the other way up
    const o = w.levels[1]; o.matrix.copy(JW); o.matrixWorldNeedsUpdate = true;
    const P = m.geometry.attributes.position, N = m.geometry.attributes.normal;
    if (!P) continue;                                    // drawn by onemesh.js
    JN.getNormalMatrix(JW);
    for (let i = w.first; i < w.first + w.n; i++) {
      JV.fromArray(w.rest, i * 3).applyMatrix4(JW).toArray(P.array, i * 3);
      JV.fromArray(w.was, i * 3).applyMatrix3(JN).normalize().toArray(N.array, i * 3);
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

// Shorts about the hip joint a, the knee at b: the body has been placed already (its matrix is up to date).
const LV = Array.from({ length: LEVELS }, () => new THREE.Matrix4()), BQ = new THREE.Quaternion(), BO = new THREE.Vector3(), BW = new THREE.Vector3(), BS = new THREE.Vector3();
function bendHip(m, a, b) {
  const B = m.userData.bend, P = m.geometry.attributes.position, N = m.geometry.attributes.normal, far = Math.max(1e-6, BW.copy(b).sub(a).length());
  B.body.matrix.decompose(BO, BQ, BS); BO.copy(B.hip).applyMatrix4(B.body.matrix).sub(a);
  m.position.copy(a); m.quaternion.identity();
  hipLevels(LV, BQ.multiply(B.turn), BO, BW.divideScalar(far), far / B.long);
  for (let i = 0; i < LEVELS; i++) if (B.levels[i]) { B.levels[i].matrix.copy(LV[i]); B.levels[i].matrixWorldNeedsUpdate = true; }
  if (!P) return;                                        // drawn by onemesh.js, from the levels
  const { rest, was, level } = B, p = P.array, n = N.array;
  for (let i = 0, j = 0; i < level.length; i++, j += 3) {
    if (level[i] === LEVELS) continue;                   // the knee's (weld)
    const e = LV[level[i]].elements, x = rest[j], y = rest[j + 1], z = rest[j + 2], u = was[j], q = was[j + 1], w = was[j + 2];
    p[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    n[j] = e[0] * u + e[4] * q + e[8] * w; n[j + 1] = e[1] * u + e[5] * q + e[9] * w; n[j + 2] = e[2] * u + e[6] * q + e[10] * w;
  }
  P.needsUpdate = N.needsUpdate = true;
}

// Put a bone's pieces from a through the joint m to b: the first half of the bone (t up to 0.5) from a to m, the rest from m to b.
// list.cut (0 to 1) leaves out the part of the limb nearer a than that: first person on the bike cuts the top of the arms
// off at the shoulder end (Finn, 2026-12-20: "the shoulders still look like they're a little bit in the way ... just the arms").
const E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
export function bone2(list, a, m, b) {
  E1.copy(m).sub(a).normalize(); E2.copy(b).sub(m).normalize();
  boneTurn(JQ, E1); JQ2.setFromUnitVectors(E1, E2).multiply(JQ);
  for (const piece of list) {
    const t1 = piece.userData.t[1], t0 = Math.min(t1, Math.max(piece.userData.t[0], list.cut || 0));
    piece.scale.x = piece.scale.z = t1 <= (list.cut || 0) ? 1e-4 : 1;   // cut away whole: not even its flat end left
    if (t1 <= 0.5 + 1e-9) lay(piece, a, m, t0 * 2, t1 * 2, JQ); else lay(piece, m, b, t0 * 2 - 1, t1 * 2 - 1, JQ2);
  }
  mitre(J, m, JQ, E1, E2); weld(list, J);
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
