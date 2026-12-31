// A sheet of still water over a whole street or town in Story mode, with the other half of the year in it (docs/story-water.md): thaw.js has the ski town's, street.js the first island's.
//
// Nothing is drawn twice for it but what a puddle draws. The water is one big puddle (looks.js), and a puddle's picture is drawn on its own: BELOW.turn gives that picture its light and its people, and takes them
// away again before the place itself is drawn. Who is only down there is on the mirror's layer alone (`only`), as in harbor.js.
import * as THREE from 'three';
import { water } from '../water/kit.js';
import { BELOW, MIRROR } from '../looks.js';
import { COAT } from './kit.js';

export const only = o => { (o.g ?? o).traverse(m => m.layers.set(MIRROR)); return o; };
// bounds: [x0, x1, z0, z1]; level: how high it stands; look, air, leaf: the other side (water/kit.js SIDES); lit, sun, tint: that side's light; brim: how much more it mirrors than water does when you look down into it, 0 to 1; turn(k): anything else that is only on there.
// shore(x, z): how far in from the water's edge that is, in meters, less than 0 outside it: a pool with a shape of its own inside bounds, in place of a sheet as square as they are. A.shape(f): another edge from now on (it draining). A.k: how much of the other side shows, 0 to 1.
export function flood(D, { bounds: [x0, x1, z0, z1], level, month, hour, sky, set = {}, look = 5, air, leaf = null, lit, sun: day = 0.25, tint = [1, 0.8, 0.62], far = 75, turn = null, brim = 0, shore = null }) {
  const { S, lerp } = D, Q = water(D, { month, sides: { here: { name: '', sky, wind: 0, hour, wet: 1 }, there: { look, air, leaf } } }); Q.set({ as: COAT, tools: false, hour, ...set });
  const PW = D.host.pools, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = new THREE.PlaneGeometry(w, d, Math.round(w / (shore ? 1 : 2)), Math.round(d / (shore ? 1 : 2))).rotateX(-Math.PI / 2), p = g.attributes.position, rim = new Float32Array(p.count);
  const BANK = 3, shape = f => { for (let i = 0; i < p.count; i++) rim[i] = Math.min(3, Math.max(0, 1 - f(p.getX(i) + mx, p.getZ(i) + mz) / BANK)); if (g.attributes.rim) g.attributes.rim.needsUpdate = true; };      // (the last 3 m of it frays, as a puddle's edge does)
  if (shore) shape(shore); else for (let i = 0; i < p.count; i++) rim[i] = Math.max(0, (Math.max(Math.abs(p.getX(i)) / w, Math.abs(p.getZ(i)) / d) * 2 - 0.9) * 10);
  g.setAttribute('rim', new THREE.BufferAttribute(rim, 1)); g.setAttribute('wood', new THREE.BufferAttribute(new Float32Array(p.count), 1));
  const m = S.add(new THREE.Mesh(g, PW.water)), pd = { x: mx, z: mz, heading: 0, a: 62, b: 62, y: level, fine: true }, U = PW.water.uniforms; m.position.set(mx, level, mz); PW.list.push(pd); Q.mirrored({ x: mx, z: mz }, far);
  const hemi = S.scene.children.find(o => o.isHemisphereLight), sun = S.scene.children.find(o => o.isDirectionalLight), was = {}, A = { Q, m, pd, k: 1, party: [], shape };
  BELOW.alone = true; BELOW.turn = on => {
    if (on) { was.h = hemi.intensity; was.s = sun.intensity; was.c = hemi.color.getHex(); hemi.intensity = lerp(was.h, lit, A.k); hemi.color.setRGB(...tint.map(c => lerp(1, c, A.k))); sun.intensity = lerp(was.s, day, A.k); turn?.(A.k); }
    else { hemi.intensity = was.h; sun.intensity = was.s; hemi.color.setHex(was.c); turn?.(0); }
  };
  S.later(() => { BELOW.alone = false; BELOW.turn = null; U.brim.value = 0; const i = PW.list.indexOf(pd); if (i >= 0) PW.list.splice(i, 1); g.dispose(); });
  // (The puddle nearest the eye is the one that is drawn: this one is wherever you are.)
  S.par((function* () { for (;;) { yield; const c = D.camera.position; pd.x = c.x; pd.z = c.z; U.ripple.value = 0.12; U.beyond.value.w = 0.95 * A.k; U.brim.value = brim * A.k; } })()); return A;
}
// What water does over a drain as it goes down it. turn(seconds, how far gone 0 to 1, since it began, how high the water stands).
export function whirl(S, at) {
  const swirl = S.add(new THREE.Group()), PI = Math.PI, clamp = v => Math.max(0, Math.min(1, v)), foam = new THREE.MeshBasicMaterial({ color: 0x9db1c6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); swirl.position.set(at.x, at.y, at.z); S.later(() => foam.dispose());
  for (let i = 0; i < 9; i++) { const N = 30, long = 0.55 + 0.45 * ((i * 0.618) % 1), pos = [], idx = []; for (let j = 0; j <= N; j++) { const k = j / N, a = i * 0.7 + 0.3 * Math.sin(i * 4) + k * 4.4 * long, r = 0.09 + 1.05 * long * k ** 1.3, w = (0.006 + 0.006 * ((i * 3) % 4) / 3) * Math.sin(Math.min(1, k * 1.15) * PI); for (const e of [-w, w]) pos.push(Math.cos(a) * (r + e), 0, Math.sin(a) * (r + e)); if (j < N) idx.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); swirl.add(new THREE.Mesh(g, foam)); S.later(() => g.dispose()); }
  swirl.turn = (dt, k, t, y) => { swirl.rotation.y += dt * (2 + 5 * k); swirl.scale.setScalar(1.15 - 0.6 * k); swirl.position.y = y; foam.opacity = 0.3 * clamp(t / 0.6) * clamp((5 - t) / 0.8); }; return swirl;
}
