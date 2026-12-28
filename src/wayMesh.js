// The short cuts' boards (ways.js): once you have found one, a bit of plank on a stick at each end with its name painted on by hand. Made when you first come near, two draw calls a board.
import * as THREE from 'three';
import { SHORT } from './ways.js';

const NEAR = 90, PLANK = ['#8a6a45', '#7c6a52', '#93734c'], INK = ['#f4ead0', '#f1c84b', '#e9e4da', '#f0a48c'];
function painted(w, n) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 384; c.height = 112; g.fillStyle = PLANK[n % 3]; g.fillRect(0, 0, 384, 112);
  g.globalAlpha = 0.18; g.fillStyle = '#2d1f10'; for (let i = 0; i < 7; i++) g.fillRect(0, 9 + i * 16 + (n * 7 + i * 5) % 6, 384, 2); g.globalAlpha = 1;
  g.fillStyle = INK[n % 4]; g.textAlign = 'center'; let px = 50; do g.font = `700 ${px}px "Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive`; while (g.measureText(w.n).width > 340 && (px -= 2) > 18);
  g.save(); g.translate(192, 56 + px * 0.34); g.rotate(((n * 37) % 7 - 3) * 0.008); g.fillText(w.n, 0, 0); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t });
}
// Beside the way, a couple of paces in from the end, facing whoever turns in.
export function boardAt(w, end, world) {
  const n = w.pts.length - 1, i = Math.min(2, n), [a, b] = end ? [w.pts[n - i], w.pts[Math.max(0, n - i - 1)]] : [w.pts[i], w.pts[Math.min(n, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  for (const s of [1.4, -1.4, 1.9, -1.9]) { const x = a[0] - uz * s, z = a[1] + ux * s, [d, p, k] = world.nearestPath(x, z); if (d > (p ? world.halfAt(p, k) : 0) + 0.4 && !world.blocked(x, z, 0, undefined, 0.2) && world.surfaceAt(x, z) !== 'water') return [x, z, Math.atan2(-ux, -uz)]; }
  return null;
}
export function createWayBoards({ scene, world, ways }) {
  const wood = new THREE.MeshLambertMaterial({ color: 0x6d5134 }), stick = new THREE.BoxGeometry(0.07, 1.2, 0.07).translate(0, 0.45, 0), plank = new THREE.BoxGeometry(1, 0.29, 0.035), made = new Map();
  function make(w, n) {
    const g = new THREE.Group(), face = painted(w, n);
    for (const end of [0, 1]) { const at = boardAt(w, end, world); if (!at) continue; const [x, z, a] = at, o = new THREE.Group(), s = new THREE.Mesh(stick, wood), p = new THREE.Mesh(plank, face); p.position.set(0, 0.92, 0.055); p.rotation.z = ((n * 53 + end * 29) % 11 - 5) * 0.016; s.castShadow = p.castShadow = true; o.add(s, p); o.position.set(x, world.height(x, z, false), z); o.rotation.y = a; g.add(o); }
    scene.add(g); return g;
  }
  return { made, frame(eye) {
    SHORT.forEach((w, n) => {
      if (!ways.has(w)) return; const [x0, x1, z0, z1] = w.box, d = Math.hypot(Math.max(x0 - eye.x, 0, eye.x - x1), Math.max(z0 - eye.z, 0, eye.z - z1)); let g = made.get(w);
      if (!g && d < NEAR) made.set(w, g = make(w, n)); if (g) g.visible = d < NEAR + 15;
    });
  } };
}
