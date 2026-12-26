// Of the things the scenes use (momentThings.js), those an island also has out in Explore: here because momentThings.js brings the other stories' stage and save with it, and a
// mesh file that is always loaded must not (check.mjs looks).
import * as THREE from 'three';
import { solid, B, C } from './second/solid.js';

const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
// Puffs of smoke, grey and soft, over anything behind them: set(i, where, how thick 0 to 1, how wide in meters).
export function puffs(n, color = 0xe6e4de) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#ffffffb0'); r.addColorStop(1, '#ffffff00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c), root = new THREE.Group(), all = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, fog: false })); s.visible = false; root.add(s); return s; });
  return { root, set(i, p, k = 1, wide = 1) { const s = all[i]; s.visible = k > 0.01; s.position.copy(p); s.material.opacity = k; s.scale.setScalar(wide); } };
}
// A mallard that gets about by water wheel.
export function mallard() {
  const root = solid([[ball(0.13).scale(0.85, 0.72, 1.45), 0x9a8d7c, 0, 0.1, 0], [ball(0.1).scale(0.9, 0.85, 1), 0x5a3a2a, 0, 0.12, 0.13], [B(0.07, 0.03, 0.13), 0xe9e4d8, 0, 0.15, -0.2, 0.35, 0, 0], ...[-1, 1].map(s => [ball(0.1).scale(0.3, 0.6, 1.4), 0x6f6456, s * 0.1, 0.12, -0.02])]);
  const head = solid([[C(0.035, 0.045, 0.1, 10), 0x2f6a48, 0, 0.03, 0], [C(0.046, 0.046, 0.014, 12), 0xf1efe8, 0, -0.012, 0], [ball(0.055).scale(0.9, 0.95, 1.1), 0x2f6a48, 0, 0.1, 0.012], [B(0.045, 0.014, 0.075), 0xd9a93f, 0, 0.09, 0.09], ...[-1, 1].map(s => [ball(0.008, 6, 5), 0x17181a, s * 0.044, 0.115, 0.035])]); head.position.set(0, 0.2, 0.16); root.add(head);
  return { root, head };
}
