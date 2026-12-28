// What the flaming steed (horseMesh.js fireCoat, horsetree.js) leaves burning: a flame where each hoof came down, more of them drifting, a ring of them under a stomp, and sparks off its mane; and its light on the
// ground round it, which is one of the three fires sky.js lights the land by. One draw call for all of it, for however many steeds (yours and your friends'), and none with no steed about. How thick it burns is a guess.
import * as THREE from 'three';
import { alsoFire } from './sky.js';

const N = 170, SEEN = 150;
// A tongue of fire: two ribbons across each other, fat low down and bent to a point, yellow at the foot and red at the tip.
function tongue() {
  const P = [], C = [], I = [], c = new THREE.Color(), rows = [[0, 0.07, 0], [0.09, 0.12, 0], [0.2, 0.11, 0.02], [0.34, 0.065, 0.05], [0.46, 0.03, 0.03], [0.6, 0, -0.03]], hue = [0xffd873, 0xffb43c, 0xff8a1e, 0xff5a0e, 0xe23a08, 0xb42404];
  for (const turn of [0, 1]) rows.forEach(([y, w, off], i) => { c.set(hue[i]); for (const s of [-1, 1]) { const a = off + s * w; P.push(turn ? 0.4 * off : a, y, turn ? a : 0.4 * off); C.push(c.r, c.g, c.b); } if (i) { const k = P.length / 3 - 4; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export function createSteedFire(scene, name = 'steedfire') {
  const m = new THREE.InstancedMesh(tongue(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide }), N);
  const list = [], was = new WeakMap(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), HOT = new THREE.Color(0xffffff), RED = new THREE.Color(0xd8451a);
  m.setColorAt(0, c); m.frustumCulled = false; m.count = 0; m.visible = false; m.name = name; m.userData.noMirror = true; scene.add(m);
  let nearest = null, best = SEEN;
  const add = o => { if (list.length >= N) list.shift(); list.push({ t: 0, vx: 0, vy: 0, vz: 0, turn: Math.random() * 6.28, ...o }); };
  return {
    // A steed drawn this frame. root: its model; skid: how far sideways it goes; wet: in water; from: where you are.
    burn(root, dt, from, { skid = 0, grounded = true, wet = false } = {}) {
      const { x, y, z } = root.position, d = Math.hypot(x - from.x, z - from.z); if (d > SEEN) return;
      if (d < best) { best = d; nearest = [x, y, z, wet ? 0.3 : 1]; }
      const l = was.get(root) ?? { x, z, gone: 0 }, gone = Math.hypot(x - l.x, z - l.z), v = gone / Math.max(dt, 1e-3); was.set(root, { x, z, gone: gone > 5 ? 0 : (l.gone + gone) % 100 });
      if (gone > 5 || !(dt > 0)) return;
      const way = e.setFromQuaternion(root.quaternion, 'YXZ').y, fx = Math.sin(way), fz = Math.cos(way), each = Math.abs(skid) > 0.15 ? 0.3 : 1.05;
      if (grounded && !wet && v > 0.5) for (let k = Math.floor(l.gone / each); k < Math.floor((l.gone + gone) / each); k++) {
        const on = (k % 2 ? 0.55 : -0.6), side = (k % 4 < 2 ? 0.16 : -0.16) + (Math.random() - 0.5) * 0.12;
        add({ x: x + fx * on + fz * side, y: y + 0.02, z: z + fz * on - fx * side, T: 0.9 + 0.9 * Math.random(), big: 0.7 + 0.5 * Math.random() + 0.5 * Math.min(1, Math.abs(skid)) });
      }
      if (!wet && Math.random() < dt * (5 + v)) { const up = 1.4 + 0.8 * Math.random(), on = Math.random() < 0.6 ? 0.7 : -0.9; add({ spark: true, x: x + fx * on, y: y + up, z: z + fz * on, vx: (Math.random() - 0.5) * 0.8, vy: 1 + Math.random(), vz: (Math.random() - 0.5) * 0.8, T: 0.7 + 0.7 * Math.random(), big: 0.12 + 0.1 * Math.random() }); }
    },
    // One flame on the ground (the bike's super sprint, bikemagicMesh.js), and where the light of it is.
    put(o) { add({ T: 0.9 + 0.8 * Math.random(), big: 0.8 + 0.6 * Math.random(), ...o }); }, light(x, y, z) { nearest = [x, y, z, 1]; best = 0; },
    // A ring of it, running out: under a stomp, and as it comes to you the first time.
    ring({ x, y, z }, n = 26, v = 6) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; add({ x: x + Math.cos(a) * 0.9, y: y + 0.02, z: z + Math.sin(a) * 0.9, vx: Math.cos(a) * v, vz: Math.sin(a) * v, T: 0.7 + 0.4 * Math.random(), big: 1.5 }); } },
    frame(dt) {
      let n = 0;
      for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i]; o.t += dt; if (o.t > o.T) { list.splice(i, 1); continue; }
        const k = Math.exp(-3 * dt); o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (!o.spark) { o.vx *= k; o.vz *= k; }
        const u = o.t / o.T, f = Math.sin(o.t * 21 + o.turn); M.compose(p.set(o.x, o.y, o.z), q.setFromEuler(e.set(0.2 * f, o.turn, 0.16 * Math.sin(o.t * 17 + o.turn * 2), 'XYZ')), s.set(1, o.spark ? 0.6 : 1.25 + 0.35 * f, 1).multiplyScalar(o.big * Math.min(1, o.t * 14) * (1 - u * u)));
        m.setMatrixAt(n, M); m.setColorAt(n++, c.copy(HOT).lerp(RED, u).multiplyScalar(1 - 0.35 * u));
      }
      m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    },
    // Its light, after the fires people sit round. dark: 0 by day to 1.
    glow(dark, now) { if (nearest) alsoFire([nearest[0], nearest[1] + 1.1, nearest[2], nearest[3] * (0.25 + 1.9 * dark) * (0.92 + 0.08 * Math.sin(now / 70))]); nearest = null; best = SEEN; },
  };
}
