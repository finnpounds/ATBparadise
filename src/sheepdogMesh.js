// How the sheepdog trials look (sheepdog.js has the rules): the hurdles and the flags in one mesh, the five sheep (livestock.js's own), Effie at her end of
// the field with her crook, and a board. Made when you first come within 190 m, hidden beyond it.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { boxes } from './lifts.js';
import { sheep } from './livestock.js';
import { BREEDS } from './herds.js';
import { person } from './peopleMesh.js';
import { FIELD, GATES, HALF, DEEP, HURDLES, PEN, SHEPHERD, toWorld } from './sheepdog.js';

const WOOD = 0x9a7a52, POST = 0x6a5038, RED = 0xc0392b, WHITE = 0xf4f1e6, NEAR = 190;
export function createTrialsMesh({ scene, trials }) {
  let made = null;
  const [sx, sz] = toWorld(SHEPHERD.a, SHEPHERD.b);
  const who = { name: SHEPHERD.name, x: sx, z: sz, facing: FIELD.heading };
  function make() {
    const list = [], root = new THREE.Group(), up = (a, b) => { const [x, z] = toWorld(a, b); return [x, world.height(x, z), z]; };
    for (const [a0, b0, a1, b1] of HURDLES) {                                     // sheep hurdles: posts, three rails, following the ground
      const n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / 2));
      for (let i = 0; i <= n; i++) {
        const p = up(a0 + (a1 - a0) * i / n, b0 + (b1 - b0) * i / n);
        list.push([0.08, 1.15, 0.08, POST, p[0], p[1] + 0.5, p[2]]);
        if (!i) continue;
        const q = up(a0 + (a1 - a0) * (i - 1) / n, b0 + (b1 - b0) * (i - 1) / n), l = Math.hypot(p[0] - q[0], p[2] - q[2]), turn = Math.atan2(p[0] - q[0], p[2] - q[2]);
        for (const h of [0.35, 0.65, 0.95]) list.push({ geo: new THREE.BoxGeometry(0.04, 0.1, l).rotateX(-Math.atan2(p[1] - q[1], l)).rotateY(turn).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + h, (p[2] + q[2]) / 2), colour: WOOD });
      }
    }
    const flag = (a, b, colour, tall = 2.6) => { const [x, y, z] = up(a, b); list.push([0.05, tall, 0.05, WHITE, x, y + tall / 2, z], [0.5, 0.32, 0.03, colour, x + 0.27, y + tall - 0.18, z]); };
    for (const g of GATES) { flag(g.a - g.half, g.b, RED); flag(g.a + g.half, g.b, WHITE); }
    for (const s of [-1, 1]) for (let b = 0; b <= DEEP; b += DEEP / 5) flag(s * HALF, b, b % 2 ? RED : 0x2f6fb0, 1);
    for (const a of [-HALF / 3, HALF / 3]) flag(a, DEEP, RED, 1);
    { const [x, y, z] = up(PEN.a, PEN.b + 1.2); list.push([PEN.half * 1.5, 0.35, 0.7, 0xc9a84e, x, y + 0.12, z]); }   // the hay
    { const [x, y, z] = up(SHEPHERD.a + 0.45, SHEPHERD.b + 0.1); list.push([0.04, 1.5, 0.04, POST, x, y + 0.75, z], [0.2, 0.05, 0.05, POST, x + 0.08, y + 1.5, z]); }   // her crook, stuck in the ground
    const frame = new THREE.Mesh(boxes(list), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); frame.castShadow = frame.receiveShadow = true; root.add(frame);
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#2d4a3a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.font = '800 34px system-ui'; g.fillText('SHEEPDOG', 128, 46); g.fillText('TRIALS', 128, 82); g.font = '600 18px system-ui'; g.fillText('dog wanted', 128, 112);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const [bx, by, bz] = up(SHEPHERD.a + 3, -1);
    for (const s of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshLambertMaterial({ map })); b.position.set(bx + Math.sin(FIELD.heading + s) * 0.03, by + 1.5, bz + Math.cos(FIELD.heading + s) * 0.03); b.rotation.y = FIELD.heading + s; root.add(b); }
    root.add(new THREE.Mesh(boxes([-0.8, 0.8].map(a => { const [x, y, z] = up(SHEPHERD.a + 3 + a, -1); return [0.08, 2, 0.05, POST, x, y + 1, z]; })), frame.material));
    const flock = trials.flock.map((q, i) => { const m = sheep(BREEDS.sheep[['blackface', 'cheviot', 'blackface', 'hebridean', 'blackface'][i]], 1, i + 3); root.add(m.g); return { ...m, nod: 1 }; });
    who.me = person([0x5a6b3a, 0x3a3f36, 0xf0c8a8, 0x8a4a2a, 0x7a2f3a]);
    who.me.position.set(sx, world.height(sx, sz), sz);
    root.add(who.me); scene.add(root);
    return { root, flock };
  }
  return {
    who,
    frame(dt, x, z, now) {
      const near = Math.hypot(x - FIELD.x, z - FIELD.z - DEEP / 2) < NEAR;
      if (near && !made) made = make();
      if (!made) return false;
      made.root.visible = near;
      if (near) trials.flock.forEach((q, i) => {
        const m = made.flock[i], [gx, gz] = toWorld(q.a, q.b), v = q.v ?? 0, trot = Math.min(1, v / 3);
        m.nod += ((v > 0.5 ? 0.15 : trials.run() && !q.pen ? 0 : 1) - m.nod) * Math.min(1, dt * 2.5);
        m.head.rotation.x = m.up + (m.down - m.up) * m.nod;
        m.g.position.set(gx, world.height(gx, gz) - 0.03 + Math.abs(Math.sin(now / 75 + i)) * 0.1 * trot, gz);
        m.g.rotation.set(Math.sin(now / 75 + i) * 0.08 * trot, q.face + FIELD.heading, 0, 'YXZ');
      });
      return near;
    },
  };
}
