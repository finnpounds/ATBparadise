// A golf disc you can look at up close: its plate, shoulder and rim, hollow underneath, and what is pressed into its top. A driver's rim is wide and sharp, a putter's deep and blunt (rimOf).
// The pictures on them are ours, drawn here a few strokes each from the disc's name, no maker's art; the name and the four flight numbers are printed under, as on a real one. Looks only.
import * as THREE from 'three';
import { DISCS } from './gear.js';
import { rimOf } from './discsign.js';

export const R = 0.105;
const TAU = Math.PI * 2;
const shapes = new Map();
// y is the disc's axis, its top up.
export function discGeometry(g) {
  const { wide, deep, nose } = rimOf(g), key = wide.toFixed(4); if (shapes.has(key)) return shapes.get(key);
  const top = deep / 2, low = -deep / 2, p = [[0.0001, top], [R * 0.72, top], [R * 0.86, top - 0.0022], [R * 0.95, top - 0.0052], [R, low + deep * nose], [R - 0.0022, low + 0.0014], [R - 0.005, low], [R - wide, low + 0.0008], [R - wide - 0.0012, low + 0.004], [R - wide - 0.0014, top - 0.003], [0.0001, top - 0.0026]];
  const q = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 44); shapes.set(key, q); return q;
}

// ---- What is on top ----
// Each draws in a circle of radius 1 round the middle, y down, in one ink.
const PICTURES = {
  warp: c => { for (let i = 0; i < 6; i++) { const a = Math.PI * (1 - i / 6.4); c.beginPath(); c.arc(Math.cos(a) * 0.62, 0.3 - Math.sin(a) * 0.72, 0.05, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(0.62, 0.3, 0.2, 0.09, 0, 0, TAU); c.stroke(); },   // hop, and there you are
  aviar: c => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0.1); c.quadraticCurveTo(s * 0.3, -0.5, s * 0.78, -0.22); c.quadraticCurveTo(s * 0.4, -0.2, 0, 0.32); c.fill(); } },
  buzzz: c => { c.beginPath(); c.ellipse(0, 0.08, 0.2, 0.36, 0, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const y of [-0.06, 0.1, 0.26]) c.fillRect(-0.25, y, 0.5, 0.06); c.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.38, -0.18, 0.32, 0.14, s * -0.5, 0, TAU); c.stroke(); } },
  leopard: c => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.13 + 0.15 * Math.sqrt(i); c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * 0.75, 0.085, a, a + 4.3); c.stroke(); } },
  destroyer: c => { c.beginPath(); c.moveTo(-0.75, 0.08); c.lineTo(0.8, 0.08); c.lineTo(0.55, 0.3); c.lineTo(-0.6, 0.3); c.fill(); c.fillRect(-0.28, -0.14, 0.5, 0.2); c.fillRect(-0.06, -0.42, 0.06, 0.3); c.fillRect(0.2, -0.04, 0.38, 0.05); },
  zone: c => { for (const r of [0.14, 0.3, 0.46]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } },
  roc3: c => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * 0.06, -0.12 + i * 0.09); c.quadraticCurveTo(s * 0.4, -0.55 + i * 0.16, s * (0.84 - i * 0.13), -0.2 + i * 0.16); c.stroke(); } c.beginPath(); c.arc(0, -0.2, 0.09, 0, TAU); c.fill(); },
  river: c => { for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 24; i++) { const x = -0.7 + i * 1.4 / 24; c[i ? 'lineTo' : 'moveTo'](x, -0.28 + k * 0.18 + 0.07 * Math.sin(i * 0.8 + k)); } c.stroke(); } },
  pig: c => { c.beginPath(); c.ellipse(0, 0.05, 0.34, 0.24, 0, 0, TAU); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.12, 0.05, 0.05, 0.09, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * 0.32, -0.42); c.lineTo(s * 0.52, -0.2); c.lineTo(s * 0.24, -0.24); c.fill(); } },
  envy: c => { c.beginPath(); c.moveTo(-0.66, 0); c.quadraticCurveTo(0, -0.6, 0.66, 0); c.quadraticCurveTo(0, 0.6, -0.66, 0); c.stroke(); c.beginPath(); c.arc(0, 0, 0.17, 0, TAU); c.fill(); },
  mako3: c => { c.beginPath(); c.moveTo(-0.34, 0.2); c.quadraticCurveTo(-0.16, -0.5, 0.36, -0.52); c.quadraticCurveTo(0.1, -0.16, 0.26, 0.2); c.fill(); c.beginPath(); c.moveTo(-0.7, 0.32); c.quadraticCurveTo(-0.35, 0.2, 0, 0.32); c.quadraticCurveTo(0.35, 0.44, 0.7, 0.32); c.stroke(); },
  fox: c => { c.beginPath(); c.moveTo(0, 0.42); c.lineTo(-0.42, -0.1); c.lineTo(-0.4, -0.52); c.lineTo(-0.15, -0.26); c.lineTo(0.15, -0.26); c.lineTo(0.4, -0.52); c.lineTo(0.42, -0.1); c.fill(); },
  eagle: c => { c.beginPath(); c.moveTo(-0.5, -0.18); c.quadraticCurveTo(-0.1, -0.56, 0.3, -0.24); c.quadraticCurveTo(0.62, -0.16, 0.52, 0.22); c.quadraticCurveTo(0.4, 0, 0.16, 0.06); c.quadraticCurveTo(0, 0.42, -0.5, 0.38); c.fill(); },
  thunderbird: c => { c.beginPath(); [[0, -0.48], [0.14, -0.2], [0.78, -0.3], [0.6, -0.02], [0.3, 0], [0.2, 0.42], [0, 0.2], [-0.2, 0.42], [-0.3, 0], [-0.6, -0.02], [-0.78, -0.3], [-0.14, -0.2]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.fill(); },
  saint: c => { c.beginPath(); c.ellipse(0, -0.22, 0.4, 0.13, 0, 0, TAU); c.stroke(); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.14 + i * 0.12); c.beginPath(); c.moveTo(Math.cos(a) * 0.2, 0.02 + Math.sin(a) * 0.1); c.lineTo(Math.cos(a) * 0.56, 0.02 + Math.sin(a) * 0.4); c.stroke(); } },
  wraith: c => { c.beginPath(); c.moveTo(-0.34, 0.42); c.quadraticCurveTo(-0.44, -0.56, 0.02, -0.54); c.quadraticCurveTo(0.44, -0.52, 0.34, 0.42); c.lineTo(0.18, 0.26); c.lineTo(0, 0.42); c.lineTo(-0.18, 0.26); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 0.12, -0.22, 0.06, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; },
  roadrunner: c => { c.beginPath(); c.moveTo(0.1, -0.1); c.lineTo(0.52, -0.44); c.lineTo(0.78, -0.38); c.lineTo(0.5, -0.28); c.quadraticCurveTo(0.4, 0.14, -0.02, 0.12); c.lineTo(-0.78, -0.18); c.fill(); c.beginPath(); c.moveTo(0.06, 0.1); c.lineTo(-0.14, 0.42); c.moveTo(0.14, 0.1); c.lineTo(0.36, 0.4); c.stroke(); },
  // The stamps to choose from for a disc of your own (gear.js MADE_STAMPS).
  sun: c => { c.beginPath(); c.arc(0, 0, 0.26, 0, TAU); c.fill(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 2 ? 0.5 : 0.62; c.beginPath(); c.moveTo(Math.cos(a) * 0.37, Math.sin(a) * 0.37); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } },
  cat: c => { c.beginPath(); c.ellipse(0.02, 0.22, 0.34, 0.28, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(-0.16, -0.16, 0.21, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-0.16 + s * 0.2, -0.16); c.lineTo(-0.16 + s * 0.17, -0.47); c.lineTo(-0.16 + s * 0.02, -0.33); c.fill(); } c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.3, 0.4); c.quadraticCurveTo(0.74, 0.42, 0.6, 0); c.stroke(); },
  egg: c => { c.beginPath(); c.moveTo(-0.6, 0.06); c.bezierCurveTo(-0.66, -0.5, -0.1, -0.34, 0.1, -0.44); c.bezierCurveTo(0.6, -0.6, 0.76, 0.06, 0.48, 0.24); c.bezierCurveTo(0.2, 0.4, 0.1, 0.34, -0.1, 0.42); c.bezierCurveTo(-0.4, 0.5, -0.56, 0.4, -0.6, 0.06); c.stroke(); c.beginPath(); c.arc(0.04, -0.04, 0.2, 0, TAU); c.fill(); },
  boat: c => { c.beginPath(); c.moveTo(-0.66, 0.08); c.lineTo(0.66, 0.08); c.lineTo(0.38, 0.4); c.lineTo(-0.38, 0.4); c.fill(); c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0.34, 0.02); c.lineTo(-0.34, 0.02); c.closePath(); c.stroke(); },
  toadstool: c => { c.beginPath(); c.arc(0, -0.02, 0.5, Math.PI, TAU); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-0.13, 0.04); c.lineTo(-0.17, 0.46); c.lineTo(0.17, 0.46); c.lineTo(0.13, 0.04); c.stroke(); c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[-0.22, -0.18, 0.08], [0.06, -0.33, 0.07], [0.26, -0.13, 0.07]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; },
  pine: c => { for (const [y, w] of [[-0.56, 0.24], [-0.32, 0.34], [-0.06, 0.44]]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 0.38); c.lineTo(-w, y + 0.38); c.fill(); } c.fillRect(-0.05, 0.3, 0.1, 0.2); },
  moon: c => { c.beginPath(); c.arc(0, 0, 0.48, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0.2, -0.1, 0.4, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; for (const [x, y] of [[0.24, -0.2], [0.46, 0.12]]) { c.beginPath(); c.arc(x, y, 0.045, 0, TAU); c.fill(); } },
  wheel: c => { c.lineWidth = 0.09; c.beginPath(); c.arc(0, 0, 0.5, 0, TAU); c.stroke(); c.lineWidth = 0.025; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, b = a + (i % 2 ? 0.9 : -0.9); c.beginPath(); c.moveTo(Math.cos(b) * 0.08, Math.sin(b) * 0.08); c.lineTo(Math.cos(a) * 0.46, Math.sin(a) * 0.46); c.stroke(); } c.beginPath(); c.arc(0, 0, 0.1, 0, TAU); c.fill(); },
  peaks: c => { c.beginPath(); c.moveTo(-0.74, 0.36); c.lineTo(-0.2, -0.46); c.lineTo(0.08, -0.04); c.lineTo(0.26, -0.26); c.lineTo(0.74, 0.36); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-0.2, -0.46); c.lineTo(-0.02, -0.18); c.lineTo(-0.16, -0.24); c.lineTo(-0.26, -0.12); c.lineTo(-0.4, -0.16); c.fill(); },
  fish: c => { c.beginPath(); c.moveTo(-0.6, 0); c.quadraticCurveTo(-0.1, -0.46, 0.36, 0); c.quadraticCurveTo(-0.1, 0.46, -0.6, 0); c.fill(); c.beginPath(); c.moveTo(0.28, 0); c.lineTo(0.68, -0.28); c.lineTo(0.56, 0); c.lineTo(0.68, 0.28); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(-0.38, -0.06, 0.05, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; },
};
const pictureOf = (g, id) => PICTURES[g?.pic ?? g?.of ?? id];
export const pictured = id => !!pictureOf(DISCS[id], id);
const bright = hex => (0.299 * (hex >> 16) + 0.587 * (hex >> 8 & 255) + 0.114 * (hex & 255)) / 255;
const tops = new Map(), N = 256;
let lettered = false;                                      // drawn again once the page has its letters
if (typeof document !== 'undefined') document.fonts?.load?.('900 italic 30px Decal').then(() => { lettered = true; for (const [id, t] of tops) { paint(t.image, id); t.needsUpdate = true; } }).catch(() => {});
export function paint(cv, id, g = DISCS[id] ?? { color: 0x9a7bff, name: 'Teleport', flight: '' }) {
  const c = cv.getContext('2d'), ink = bright(g.color) > 0.55 ? '#23303f' : '#fbf1d6', hot = bright(g.color) > 0.55 ? '#b5302a' : '#ffd35c';
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, N, N); c.translate(N / 2, N / 2);
  c.strokeStyle = ink; c.fillStyle = ink; c.globalAlpha = 0.9; c.lineCap = c.lineJoin = 'round';
  // the picture is cut out on a sheet of its own, since some have holes in them
  const s = document.createElement('canvas'); s.width = s.height = N; const p = s.getContext('2d'); p.translate(N / 2, N / 2 - 30); p.scale(72, 72); p.lineWidth = 0.06; p.lineCap = p.lineJoin = 'round'; p.fillStyle = p.strokeStyle = hot; pictureOf(g, id)?.(p);
  c.drawImage(s, -N / 2, -N / 2);
  const name = (g.mold ?? g.name).toUpperCase(); c.textAlign = 'center'; c.textBaseline = 'middle';
  let size = 42; do c.font = `900 italic ${size}px Decal, "Avenir Next Condensed", "Arial Narrow", sans-serif`; while (c.measureText(name).width > 176 && --size > 14);
  c.fillText(name, 0, 34);
  c.font = '700 21px Print, "Avenir Next", Arial, sans-serif'; c.fillText(g.flight.split('/').map(v => v.trim()).join('   '), 0, 70);
  c.lineWidth = 2; c.globalAlpha = 0.5; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.stroke(); c.globalAlpha = 1;
}
function topOf(id) {
  if (tops.has(id)) return tops.get(id);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; paint(cv, id);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tops.set(id, t); return t;
}
const cap = new THREE.CircleGeometry(R * 0.8, 32).rotateX(-Math.PI / 2);
// A disc on its own: root.userData.wear(id) makes it another one, or in one color with the teleport disc's picture (plain). lit: how much it shows by itself in the dark, 0 to 1.
export function makeDisc(id = null) {
  const root = new THREE.Group(), body = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: 0xffffff })), top = new THREE.Mesh(cap, new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  body.castShadow = true; root.add(body, top); let was = '';
  root.userData.wear = (id, { plain = null, lit = 0 } = {}) => {
    const g = DISCS[id] ?? DISCS.aviar, key = `${id}|${plain}|${lettered}`;
    if (key !== was) { was = key; body.geometry = discGeometry(g); body.material.color.setHex(plain ?? g.color); { top.material.map = topOf(plain != null ? 'warp' : DISCS[id] ? id : 'aviar'); top.material.needsUpdate = true; } top.position.y = rimOf(g).deep / 2 + 0.0004; }
    const k = Math.max(lit, 0); body.material.emissive.setHex(plain ?? g.color).multiplyScalar(k); top.material.emissive.setHex(0xffffff).multiplyScalar(k); top.material.emissiveMap = k ? top.material.map : null;
  };
  if (id) root.userData.wear(id);
  root.userData.drop = () => { body.material.dispose(); top.material.dispose(); };
  return root;
}
