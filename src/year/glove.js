// Wren's yellow glove with the label she sent it back with: slope.js has you pocket it, sheet.js lays it on the desk. What you hold in February is the same one (thaw.js).
import * as THREE from 'three';
import { paper } from '../owners/things.js';
import { workGlove } from '../water/things.js';
import { HAND } from './kit.js';
import { GLOVE } from './words.js';

export const WREN = 0xe3b52e;
export function label(w = 0.09, h = 0.062) {
  const c = paper(w, h, { px: 520, bg: '#ead9b0', ink: '#27505c', basic: true }); c.material.side = THREE.DoubleSide;
  c.draw(GLOVE.tag.map((l, i) => [l, 90, 165 + i * 130, 112, { font: HAND, weight: 700 }]), (x, k) => { x.strokeStyle = '#8a6a3a'; x.lineWidth = 8; x.beginPath(); x.arc(k.width - 60, 60, 20, 0, 7); x.stroke(); }); return c;
}
export function tagged() { const g = workGlove(WREN), t = label(); t.position.set(0.018, 0.045, 0.036); t.rotation.z = -0.08; g.add(t); return g; }
