// People on skis in Story mode (docs/story-mode.md): the game's own skier (skiMesh.js) with somebody else in the clothes, taken down a groomed run in easy turns, or sat on a chair with their skis hanging.
import * as THREE from 'three';
import * as world from '../world.js';
import { createSkiMesh } from '../skiMesh.js';
import { newSkier } from '../ski.js';
import { pistes, spotOn, pisteAt } from '../pistes.js';
import { bakeFlat } from '../partMesh.js';

export const runOf = name => pistes(world).find(p => p.name === name);
// How far down a run somebody is, or null when they are nowhere near it.
export const downRun = (p, x, z) => pisteAt(x, z, [p], 30)?.s ?? null;

// phase, wide: where in a turn they start, and how far to each side they go. to(s, dt): there, so many meters down the run. feet(list): only their skis and boots, for somebody drawn sitting.
export function skier(D, p, who, { phase = 0, wide = 3, turn = 15 } = {}) {
  const mesh = createSkiMesh({ scene: D.scene, who: () => who, world }), s = newSkier(0, 0, 0, world); let was = null, light = false; mesh.whole();
  const lane = q => { const o = spotOn(p, q), v = Math.min(wide, o.l - 1, o.r - 1) * Math.sin(q / turn + phase); return [o.x - o.uz * v, o.z + o.ux * v]; };
  D.S.later(() => { mesh.hide(); mesh.group.traverse(o => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); mesh.group.removeFromParent(); });
  const S = { s: 0, v: 0, mesh, at: () => new THREE.Vector3(s.x, s.y, s.z), heading: () => s.heading,
    to(q, dt) {
      S.v += ((was === null ? 0 : (q - was) / Math.max(dt, 1e-3)) - S.v) * (1 - Math.exp(-dt * 6)); was = S.s = q; const [x, z] = lane(q), [ax, az] = lane(Math.min(p.len, q + 1.2)), [bx, bz] = lane(Math.max(0, q - 1.2)), h = Math.atan2(ax - bx, az - bz), y = world.height(x, z), v = Math.max(0, S.v);
      const down = (world.height(bx, bz) - world.height(ax, az)) / (Math.hypot(ax - bx, az - bz) || 1), over = Math.min(1, v / 7) * 0.42 * Math.sin(q / turn + phase);
      Object.assign(s, { x, y, z, vx: Math.sin(h) * v, vy: 0, vz: Math.cos(h) * v, heading: h, lean: over, pitch: Math.atan(down), roll: 0, crouch: 0.3, grounded: true, snow: 1, groomed: true, skid: 0, carve: Math.abs(over) });
      if (Math.abs(Math.sin(q / turn + phase)) < 0.05 && v > 2) mesh.turned(Math.cos(q / turn + phase) > 0 ? 1 : -1); mesh.pose(s, dt);
      if (!light) { light = true; mesh.group.traverse(o => { const u = o.userData; if (!u.limbs || !u.head) return; const inHead = m => { for (let k = m; k; k = k.parent) if (k === u.head) return true; return false; }; bakeFlat(u.head, m => !m.material.vertexColors); bakeFlat(u.body, m => !inHead(m) && !m.material.vertexColors); }); }
    },
    feet(list) { mesh.only(list); } };
  return S;
}
