// How the winter crews' machines look (plows.js has the rules): a town pickup with a plow blade, an amber beacon and a salt
// spreader, and a snowmobile pulling a trail drag. One mesh each, plus the beacon and the snow thrown up. Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const mats = new Map(), mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })); return mats.get(c); };
const put = (g, w, h, d, c, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m; };
const wheel = (g, x, z, r = 0.38) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 12).rotateZ(Math.PI / 2), mat(0x1c1c1e)); m.position.set(x, r, z); g.add(m); };

function person(g, coat, y, z) {
  put(g, 0.42, 0.55, 0.28, coat, 0, y, z);                       // body, arms to the bars, a hat with a bobble
  for (const s of [-1, 1]) put(g, 0.12, 0.12, 0.5, coat, s * 0.25, y + 0.08, z + 0.28, 0.25);
  put(g, 0.24, 0.24, 0.24, 0xd9a583, 0, y + 0.42, z);
  put(g, 0.27, 0.14, 0.27, 0xc2412f, 0, y + 0.56, z); put(g, 0.09, 0.09, 0.09, 0xf2efe6, 0, y + 0.67, z);
}

export function buildMachine(kind) {
  const g = new THREE.Group(), still = new THREE.Group();
  if (kind === 'plow') {
    const O = 0xd97a1e, D = 0x2b2d31;
    put(still, 1.8, 0.5, 4.4, O, 0, 0.75, -0.2);
    put(still, 1.7, 0.35, 1.1, O, 0, 1.1, 1.35);                 // bonnet
    put(still, 1.7, 0.75, 1.5, 0x9fb7c4, 0, 1.35, 0.1); put(still, 1.74, 0.12, 1.54, O, 0, 1.78, 0.1);
    for (const x of [-0.82, 0.82]) for (const z of [-0.62, 0.82]) put(still, 0.1, 0.75, 0.1, O, x, 1.35, z);
    put(still, 1.3, 0.55, 1.3, 0xf0c33c, 0, 1.28, -1.55); put(still, 0.5, 0.4, 0.4, D, 0, 0.7, -2.55);   // the salt hopper and its spinner
    for (const x of [-0.8, 0.8]) for (const z of [-1.5, 1.35]) wheel(still, x, z);
    for (const s of [-1, 1]) { put(still, 0.28, 0.18, 0.06, 0xfff3c4, s * 0.62, 1.02, 1.92); put(still, 0.08, 0.1, 0.9, D, s * 0.4, 0.45, 2.3); }
    put(still, 2.7, 0.5, 0.08, 0xf0c33c, 0, 0.36, 2.75, -0.3, 0.3); put(still, 2.7, 0.3, 0.08, 0xf0c33c, 0, 0.7, 2.82, 0.35, 0.3); put(still, 2.7, 0.08, 0.12, D, 0, 0.08, 2.72, 0, 0.3);
  } else {
    const B = 0x2563a8, D = 0x24262a;
    put(still, 0.42, 0.28, 1.6, D, 0, 0.2, -0.25);               // track, body, seat, screen, skis
    put(still, 0.6, 0.34, 1.0, B, 0, 0.5, 0.65); put(still, 0.4, 0.2, 1.1, D, 0, 0.55, -0.4);
    put(still, 0.5, 0.35, 0.05, 0x9fb7c4, 0, 0.82, 0.62, -0.5); put(still, 0.2, 0.1, 0.05, 0xfff3c4, 0, 0.6, 1.16);
    for (const s of [-1, 1]) { put(still, 0.14, 0.05, 1.1, D, s * 0.42, 0.05, 0.9); put(still, 0.05, 0.4, 0.05, D, s * 0.36, 0.25, 0.85); }
    person(still, 0xd8b12e, 0.95, -0.25);
    put(still, 0.05, 0.05, 1.3, D, 0, 0.3, -1.6);                // the hitch and the drag: a frame with a comb across the back
    for (const s of [-1, 1]) put(still, 0.08, 0.14, 1.3, 0xb23a2a, s * 0.55, 0.16, -2.7);
    for (const z of [-2.2, -2.75, -3.3]) put(still, 1.18, 0.14, 0.08, 0xb23a2a, 0, 0.14, z);
    put(still, 0.7, 0.2, 0.5, 0x8a8d92, 0, 0.32, -2.75);
  }
  g.add(bakeFlat(still));
  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.16), new THREE.MeshLambertMaterial({ color: 0xff9a1f, emissive: 0xff8a00 }));
  beacon.position.set(0, kind === 'plow' ? 1.92 : 0.72, kind === 'plow' ? 0.1 : -1.02);
  if (kind !== 'plow') beacon.scale.setScalar(0.5);
  g.add(beacon);
  // Snow rolling off the blade (or the drag's comb): a few flecks thrown to the side and falling back.
  const N = 36, P = new Float32Array(N * 3), t0 = Float32Array.from({ length: N }, (_, i) => i / N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const spray = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf4f7fa, size: kind === 'plow' ? 0.22 : 0.1 }));
  spray.frustumCulled = false;
  g.add(spray);
  g.rotation.order = 'YXZ';
  const frame = (m, now) => {
    g.position.set(m.x, m.y, m.z); g.rotation.set(-m.pitch, m.heading, 0);
    beacon.material.emissiveIntensity = now % 900 < 450 ? 1.6 : 0.1;
    for (let i = 0; i < N; i++) {
      const u = (now / 700 + t0[i]) % 1, a = (i * 0.618) % 1;
      if (kind === 'plow') P.set([-1.1 - u * (1.2 + a), 0.35 + a * 0.4 + 2.2 * u * (1 - u), 2.4 - a * 0.7 - u * 1.6], i * 3);
      else P.set([(a - 0.5) * 1.3, 0.1 + 0.5 * u * (1 - u), -3.35 - u * 0.8], i * 3);
    }
    geo.attributes.position.needsUpdate = true;
  };
  const dispose = () => { g.traverse(o => o.geometry?.dispose()); beacon.material.dispose(); spray.material.dispose(); };
  return { g, frame, dispose };
}
