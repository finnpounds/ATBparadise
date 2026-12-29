// How a town's board looks (bounties.js): cork between two posts under a small roof, with its jobs pinned on it, drawn once a job goes; and what lies about for you to find, the real part where it is one, by a stick
// with an orange ribbon so it shows in the grass. Looks only. Origins on the ground, +z the front.
import * as THREE from 'three';
import { partModel } from './itemMesh.js';
import { bakeFlat, still } from './partMesh.js';
import { PARTS } from './catalogue.js';

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
export const PAPERS = ['#f6efd9', '#f3e3b8', '#e3ecd9', '#f1dccb', '#dfe8ee'], PINS = ['#c8372d', '#2f5d8a', '#e0a92e', '#2f7d5a', '#7a4a86'];
const W = 2.1, H = 1.12, UP = 0.92, K = 300;
// jobs: [{ title, done }]. A job done leaves its pin and a paler patch where the card was.
function face(name, jobs) {
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const t = c.getContext('2d');
  t.fillStyle = '#b98d5c'; t.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) { t.fillStyle = i % 2 ? 'rgba(90,58,28,.16)' : 'rgba(255,226,178,.14)'; t.fillRect((i * 97.3) % c.width, (i * 53.9) % c.height, 4, 3); }
  t.fillStyle = '#2f3d38'; t.fillRect(0, 0, c.width, 62); t.fillStyle = '#f6efd9'; t.textAlign = 'center'; t.textBaseline = 'middle';
  t.font = '800 40px "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif'; t.fillText(name.toUpperCase(), c.width / 2, 33, c.width - 40);
  const n = Math.max(4, jobs.length), cw = (c.width - 30) / n;
  jobs.forEach((j, i) => {
    t.save(); t.translate(15 + cw * (i + 0.5), 196 + (i % 2) * 14); t.rotate((i * 0.37 % 0.1) - 0.05);
    const w = cw - 14, h = 200;
    if (j.done) { t.fillStyle = 'rgba(255,240,210,.18)'; t.fillRect(-w / 2, -h / 2, w, h); }
    else {
      t.fillStyle = 'rgba(40,24,10,.3)'; t.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); t.fillStyle = PAPERS[i % 5]; t.fillRect(-w / 2, -h / 2, w, h);
      t.fillStyle = '#2a2622'; t.font = '800 23px "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif';
      const lines = []; for (const word of j.title.split(' ')) { const l = lines.at(-1); if (l && t.measureText(`${l} ${word}`).width < w - 14) lines[lines.length - 1] = `${l} ${word}`; else lines.push(word); }
      lines.slice(0, 4).forEach((l, k) => t.fillText(l, 0, -h / 2 + 42 + k * 26, w - 8));
      t.fillStyle = 'rgba(42,38,34,.45)'; for (let k = lines.length; k < 6; k++) t.fillRect(-w / 2 + 14, -h / 2 + 34 + k * 26, (w - 28) * (k === 5 ? 0.55 : 1), 4);
    }
    t.fillStyle = PINS[i % 5]; t.beginPath(); t.arc(0, -h / 2 + 10, 8, 0, 7); t.fill(); t.restore();
  });
  return c;
}
export function boardMesh(name, jobs) {
  const g = new THREE.Group(), wood = new THREE.Group(), put = (geo, color, x, y, z, turn = [0, 0, 0]) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.rotation.set(...turn); wood.add(m); };
  for (const s of [-1, 1]) { put(box(0.12, 2.35, 0.12), 0x5f452c, s * (W / 2 + 0.08), 1.175, 0); put(box(0.2, 0.1, 0.34), 0x77706a, s * (W / 2 + 0.08), 0.05, 0); }
  put(box(W + 0.1, H + 0.1, 0.06), 0x6e5033, 0, UP + H / 2, -0.03);
  for (const y of [UP - 0.04, UP + H + 0.04]) put(box(W + 0.16, 0.08, 0.13), 0x5f452c, 0, y, 0.01);
  for (const s of [-1, 1]) put(box(W + 0.62, 0.05, 0.42), 0x3f5a4d, 0, 2.38, s * 0.16, [s * 0.52, 0, 0]);
  put(box(W + 0.62, 0.05, 0.08), 0x34483f, 0, 2.485, 0);
  put(box(W * 0.8, 0.04, 0.16), 0x6e5033, 0, UP - 0.13, 0.1);                       // a ledge, for whoever left a cup and a jar of pins
  put(cyl(0.045, 0.04, 0.1), 0xe7dcc4, -0.6, UP - 0.06, 0.11); put(cyl(0.05, 0.05, 0.07), 0xc8372d, 0.62, UP - 0.075, 0.11);
  const baked = bakeFlat(wood); g.add(baked);
  const map = new THREE.CanvasTexture(face(name, jobs)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map, emissive: 0xffc98a, emissiveMap: map, emissiveIntensity: 0 })); paper.position.set(0, UP + H / 2, 0.012); g.add(paper);
  g.traverse(o => { if (o.isMesh) o.castShadow = o !== paper; });
  g.userData.night = n => { paper.material.emissiveIntensity = n * 0.5; };        // after dark it can still be read, a warm light and no lamp
  g.userData.redraw = list => { map.image = face(name, list); map.needsUpdate = true; };
  return g;
}

const THINGS = {
  wheel(put) { put(new THREE.TorusGeometry(0.31, 0.03, 6, 22), 0x26221f, 0, 0.09, 0, [1.42, 0.1, 0]); put(cyl(0.03, 0.03, 0.1), 0xb8bcc2, 0, 0.09, 0); for (let i = 0; i < 8; i++) put(box(0.59, 0.006, 0.006), 0xb8bcc2, 0, 0.09, 0, [0, i * Math.PI / 8, 0]); },
  tin(put) { put(cyl(0.13, 0.13, 0.16, 14), 0x2f7d8a, 0, 0.08, 0); put(cyl(0.137, 0.137, 0.035, 14), 0xd9b24a, 0, 0.175, 0); },
  letters(put) { for (let i = 0; i < 7; i++) put(box(0.24, 0.012, 0.16), i % 3 ? 0xf1ead8 : 0xe6c9a0, (i % 3 - 1) * 0.17, 0.02 + i * 0.008, (i % 2) * 0.16 - 0.08, [0, i * 1.3, 0]); put(box(0.03, 0.006, 0.03), 0xc8372d, 0.02, 0.082, 0.02); },
  book(put) { put(box(0.24, 0.06, 0.32), 0x7a2f2b, 0, 0.05, 0, [0, 0.4, 0]); put(box(0.22, 0.045, 0.3), 0xf1ead8, 0.012, 0.05, 0.004, [0, 0.4, 0]); },
  crate(put) { put(box(0.6, 0.36, 0.42), 0xa9794a, 0, 0.18, 0, [0, 0.3, 0.05]); for (const y of [0.05, 0.31]) put(box(0.64, 0.05, 0.46), 0x7d5733, 0, y, 0, [0, 0.3, 0.05]); },
};
const LIFE = { bell: 2.4, collar: 3, skewers: 1.8, light: 2.2, tail: 2.4, pedals: 1.7, grips: 1.6, saddle: 1.3, bottle: 1.4, pump: 1.2, headset: 2, stem: 1.5, shifters: 1.6, levers: 1.6, rearMech: 1.7, brakes: 1.7 };   // small things lie a good bit larger than life, or you would never see one
export function thingMesh(what, [slot, id]) {
  const g = new THREE.Group(), base = new THREE.Group(), put = (geo, color, x, y, z, turn = [0, 0, 0]) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.rotation.set(...turn); base.add(m); };
  put(cyl(0.012, 0.016, 1.15, 6), 0x8a6a45, 0.42, 0.57, -0.1, [0.05, 0, -0.06]); put(box(0.3, 0.1, 0.012), 0xf07a24, 0.62, 1.07, -0.12, [0, 0.35, -0.12]); put(box(0.26, 0.08, 0.012), 0xe0651a, 0.6, 0.96, -0.1, [0, -0.3, -0.42]);
  THINGS[what]?.(put); g.add(bakeFlat(base));
  if (!THINGS[what]) {
    const m = partModel(slot, PARTS[slot].find(p => p.id === id)), hold = new THREE.Group(), b = new THREE.Box3(); hold.add(m); hold.scale.setScalar(LIFE[slot] ?? 1); if (slot === 'saddle' || slot === 'bottle') m.rotation.z = 0.3;
    hold.updateMatrixWorld(true); b.setFromObject(hold); const mid = b.getCenter(new THREE.Vector3()); hold.position.set(-mid.x, 0.015 - b.min.y, -mid.z); const wrap = new THREE.Group(); wrap.add(hold); g.add(still(wrap));
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
