// The brass targets out in the country drawn (brass.js says where): a plate swinging from a pipe frame, and a glint off it now and then
// by day, so it is noticed from a trail far off. Three draw calls for all of them, and only those near enough to see are in them.
import * as THREE from 'three';
import { BRASS, HUNG } from './brass.js';
import { CULL } from './farland.js';

export function createBrass({ scene, camera, night }) {
  const n = BRASS.length, swing = BRASS.map(b => ({ a: 0, v: 0, face: b.facing }));
  if (!n) return { frame() {}, ring() {} };
  const many = (geo, mat, count) => { const m = new THREE.InstancedMesh(geo, mat, count); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const pipes = many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x4b4f55 }), n * 3);
  // No haze on the plate: it is what you look for from a long way off. Its own glow is by day only (frame).
  const plates = many(new THREE.CylinderGeometry(1, 1, 0.03, 24).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf0b030, emissive: 0x8a5a14, fog: false }), n);
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'), soft = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  soft.addColorStop(0, '#fff'); soft.addColorStop(0.2, 'rgba(255,240,200,.8)'); soft.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = soft; g.fillRect(0, 0, 32, 32);
  const at = new Float32Array(n * 3), shine = new Float32Array(n * 3), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)).setAttribute('color', new THREE.BufferAttribute(shine, 3));
  const glints = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 14 * Math.min(devicePixelRatio, 2), sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glints.frustumCulled = false; scene.add(glints);
  const o = new THREE.Object3D(), hook = new THREE.Object3D(), part = new THREE.Object3D();
  o.add(hook); hook.add(part); o.rotation.order = 'YXZ';
  let near = [], look = 0, t = 0;
  function place(k) {                            // the k-th near one's plate, hung from its bar and swung
    const b = near[k];
    o.position.set(b.x, b.y, b.z); o.rotation.set(0, swing[b.i].face, 0); hook.position.set(0, b.r + 0.12, 0); hook.rotation.x = swing[b.i].a;
    part.position.set(0, -b.r - 0.12, 0); part.scale.set(b.r, b.r, 1); o.updateMatrixWorld(true); plates.setMatrixAt(k, part.matrixWorld); plates.instanceMatrix.needsUpdate = true;
  }
  function frame(dt) {
    t += dt;
    const p = camera.position;
    if ((look -= dt) <= 0) {
      look = 0.5;
      const now = BRASS.filter(b => Math.hypot(b.x - p.x, b.z - p.z) < CULL.reach * 0.94);
      // Edge on, a plate is a line nobody would notice, so one far off is turned square to you. Within 40 m it stays as it was, and is never seen to turn.
      let turned = false;
      for (const b of now) { const s = swing[b.i], to = Math.atan2(p.x - b.x, p.z - b.z); if (Math.hypot(b.x - p.x, b.z - p.z) > 40 && Math.cos(to - s.face) < 0.98) { s.face = to; turned = true; } }
      if (turned || now.length !== near.length || now.some((b, i) => b !== near[i])) {
        near = now;
        near.forEach((b, k) => {
          const { face } = swing[b.i], w = b.r + 0.16, top = b.r + 0.12, tall = HUNG + top + 0.4;
          hook.rotation.x = 0; hook.position.set(0, 0, 0); o.position.set(b.x, b.y, b.z); o.rotation.set(0, face, 0);
          [[-w, top - tall / 2, 0.06, tall], [w, top - tall / 2, 0.06, tall], [0, top, w * 2 + 0.06, 0.06]].forEach(([x, y, wide, high], i) => { part.position.set(x, y, 0); part.scale.set(wide, high, 0.06); o.updateMatrixWorld(true); pipes.setMatrixAt(k * 3 + i, part.matrixWorld); });
          place(k); at.set([b.x + Math.sin(face) * 0.1, b.y + b.r * 0.4, b.z + Math.cos(face) * 0.1], k * 3);
        });
        pipes.count = near.length * 3; plates.count = near.length; geo.setDrawRange(0, near.length);
        pipes.instanceMatrix.needsUpdate = plates.instanceMatrix.needsUpdate = geo.attributes.position.needsUpdate = true;
        glints.visible = pipes.visible = plates.visible = near.length > 0;
      }
    }
    if (!near.length) return;
    const day = 1 - night();
    plates.material.emissiveIntensity = 0.3 + 0.7 * day;
    near.forEach((b, k) => {
      const s = swing[b.i];
      if (s.v || s.a) { s.v += (-s.a * 22 - s.v * 1.1) * dt; s.a += s.v * dt; if (Math.abs(s.v) + Math.abs(s.a) < 0.004) s.v = s.a = 0; place(k); }
      // A flash about every five seconds, each in its own time; none close by, where the plate is plain to see.
      const far = Math.hypot(b.x - p.x, b.z - p.z), f = day * Math.max(0, Math.sin(t * 1.25 + b.i * 2.4)) ** 6 * Math.max(0, Math.min(1, (far - 45) / 45));
      shine[k * 3] = shine[k * 3 + 1] = shine[k * 3 + 2] = f;
    });
    geo.attributes.color.needsUpdate = true;
  }
  return { frame, ring(b, hard) { swing[b.i].v = 2.2 * hard; } };
}
