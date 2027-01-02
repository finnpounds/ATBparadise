// What the loot screen shows in the round: one gun or shield on a stone, in the light of how rare it is, drawn instead of the world while the screen is open. And the little pictures of all of them.
import * as THREE from 'three';
import { GUNS } from './actors.js';
import { painted as P, merged } from './scenery.js';
import { RACK, PAIR } from './guns.js';
import { QUALITY, ELEMENT } from './gear.js';
import { clamp } from './planet.js';

const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), TAU = Math.PI * 2;
const shield = () => merged([P(new THREE.TorusGeometry(0.34, 0.075, 8, 22).rotateY(Math.PI / 2), 0xf0ebdf), P(new THREE.IcosahedronGeometry(0.2, 1), [0.45, 1.3, 1.6]), ...[0, 1, 2].map(i => P(new THREE.BoxGeometry(0.12, 0.13, 0.2), 0x2f9c98, 0, Math.cos(i * 2.094) * 0.34, Math.sin(i * 2.094) * 0.34, 0, i * 2.094))]);
// The thing itself, its middle at the origin. n: a gun's number, or 'shield'.
function shape(n) {
  const o = new THREE.Group(), one = n === 'shield' ? shield() : GUNS[n](); o.add(one); if (PAIR.has(n)) { const two = one.clone(); two.position.set(-0.3, 0.17, 0.1); o.add(two); } o.traverse(m => { if (m.isMesh) { m.material = MAT; m.castShadow = m.receiveShadow = true; } });
  const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), out = new THREE.Group(); o.position.sub(c); out.add(o); out.size = Math.hypot(s.x, s.z) / 2; out.tall = s.y / 2; return out;
}
// A picture of each, taken once with the game's own renderer, side on and lit the same for all.
export function portraits(renderer) {
  const W = 384, H = 224, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20), key = new THREE.DirectionalLight(0xfff0d8, 2.6), px = new Uint8Array(W * H * 4), out = {};
  key.position.set(3, 5, 1); scene.add(new THREE.HemisphereLight(0xe6eeff, 0xa08c7c, 2.3), key); cam.position.set(6, 2.4, -2.2); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(), v = new THREE.Vector3();
  renderer.setClearColor(0, 0);
  for (const n of [...RACK, 'shield']) {
    const o = shape(n); scene.add(o); o.updateMatrixWorld(true);
    // Fits it to the frame as the camera sees it. (The target is set again each time: reading it leaves the smoothed copy bound.)
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
    const h = Math.max((x1 - x0) / W * H, y1 - y0) * 0.57, w = h * W / H, x = (x0 + x1) / 2, y = (y0 + y1) / 2; Object.assign(cam, { left: x - w, right: x + w, top: y + h, bottom: y - h }); cam.updateProjectionMatrix(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); scene.remove(o); o.traverse(m => m.geometry?.dispose());
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H); for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) { const i = ((H - 1 - r) * W + q) * 4, k = (r * W + q) * 4, a = px[i + 3]; d.data[k + 3] = a; for (let j = 0; j < 3; j++) d.data[k + j] = a ? 255 * Math.min(1, px[i + j] / a) ** 0.4545 : 0; } g.putImageData(d, 0, 0); out[n] = c.toDataURL();
  }
  renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha); rt.dispose(); return out;
}
// A soft round light, and a wheel of rays, painted once.
function glow(rays) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); if (rays) { g.translate(128, 128); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, w = 0.07 + 0.05 * (i % 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * 128, Math.sin(a - w) * 128); g.lineTo(Math.cos(a + w) * 128, Math.sin(a + w) * 128); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; } const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#fff8'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function createStage(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60), still = matchMedia('(prefers-reduced-motion:reduce)').matches, INK = new THREE.Color(0x1c1826), tint = new THREE.Color(), want = new THREE.Color(), shapes = {}, turn = new THREE.Group(); scene.background = new THREE.Color(0x1c1826);
  const key = new THREE.DirectionalLight(0xffecca, 3.1), rim = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-2.5, 4.5, 4); rim.position.set(3, 1.5, -4); key.castShadow = true; key.shadow.mapSize.setScalar(1024); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 12 }); key.shadow.normalBias = 0.02; scene.add(new THREE.HemisphereLight(0xcfdcff, 0x6d5a66, 1.7), key, rim, turn);
  const back = (rays, size, z, opacity) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glow(rays), transparent: true, opacity, depthWrite: false, toneMapped: false })); m.position.z = z; scene.add(m); return m; }, halo = back(false, 7.5, -3, 0.62), rays = back(true, 8, -2.9, 0.3);
  // A cut block of stone with moss on it, and a ring let into the top that takes the colour.
  const C = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), stone = merged([P(C(1.02, 1.12, 0.22, 12), 0xd6cfc0, 0, -0.11), P(C(1.3, 1.42, 0.24, 12), 0xb9b0a4, 0, -0.34, 0, 0.26), P(C(1.5, 1.1, 0.9, 9), 0x8f8790, 0, -0.9, 0, 0.1), ...[0, 1, 2, 3, 4, 5, 6].map(i => P(new THREE.IcosahedronGeometry(0.13 + 0.05 * (i % 3), 0).scale(1.5, 0.5, 1.2), i % 2 ? 0x7fb95a : 0x9cc86a, Math.sin(i * 0.9 + 0.5) * 1.22, -0.21, Math.cos(i * 0.9 + 0.5) * 1.22, i)), ...[0, 1, 2, 3, 4].map(i => P(new THREE.ConeGeometry(0.025, 0.24, 4), 0xa9d67a, Math.sin(i * 1.3 + 0.2) * 1.3, -0.1, Math.cos(i * 1.3 + 0.2) * 1.3, 0, 0.2, 0.15)), ...[0, 1, 2].map(i => P(new THREE.IcosahedronGeometry(0.045, 0), [0xf4a6bd, 0xffe28a, 0xfff6e2][i], Math.sin(i * 2.1 + 0.9) * 1.25, -0.06, Math.cos(i * 2.1 + 0.9) * 1.25))]), ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.022, 6, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false })), block = new THREE.Group();
  stone.material = MAT; block.add(stone, ring); scene.add(block);
  const N = 46, seeds = Array.from({ length: N }, () => [Math.random() * TAU, 0.5 + Math.random() * 1.5, Math.random(), 0.4 + Math.random()]), at = new Float32Array(N * 3), dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)), new THREE.PointsMaterial({ map: glow(false), size: 0.09, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
  let now = null, t = 0, age = 9, yaw = 0, pitch = 0, spin = 0, idle = 9, q = 0;
  return {
    // g: a find, or a gun as it was handed out
    show(g) { const n = g ? g.shield ? 'shield' : g.n : null; q = g?.q ?? 0; if (now) turn.remove(now); now = n === null ? null : shapes[n] ??= shape(n); if (now) { turn.add(now); now.scale.setScalar(clamp(0.95 * (now.size / 0.55) ** 0.35, 0.72, 1.12) / now.size); } want.set(QUALITY[q].tint); dust.material.color.set(g?.el ? ELEMENT[g.el][1] : QUALITY[q].tint); age = 0; yaw = n === 'shield' ? 1.1 : 2.0; pitch = 0; spin = still ? 0 : -3.4; idle = 9; },
    // A drag or the right stick, in radians.
    turn(x, y) { yaw += x; pitch = clamp(pitch + y, -0.9, 0.9); spin = 0; idle = 0; },
    // spot: the part of the window it stands in, a DOMRect
    draw(dt, spot) {
      t += dt; age += dt; idle += dt; const W = innerWidth, H = innerHeight, rest = still ? 0 : idle > 1.6 ? 0.45 : 0; spin += (rest - spin) * Math.min(1, 4 * dt); yaw += spin * dt; if (idle > 1.6) pitch *= Math.exp(-2 * dt); tint.lerp(want, 1 - Math.exp(-9 * dt)); if (age === dt && t === dt) tint.copy(want);
      const k = Math.min(1, age / 0.28), pop = still ? 1 : 1 - (1 - k) ** 3 * 0.35 + Math.sin(k * Math.PI) * 0.06; turn.scale.setScalar(pop); turn.rotation.set(pitch, yaw, 0, 'XYZ'); turn.position.y = 0.03 * Math.sin(t * 1.5); const low = now ? now.tall * now.scale.x : 0.5; block.position.y = -Math.max(0.5, low) - 0.24;
      scene.background.copy(INK).lerp(tint, 0.1); halo.material.color.copy(tint); rays.material.color.copy(tint); rays.visible = q > 2; rays.rotation.z = still ? 0 : t * 0.06; rim.color.copy(tint); ring.material.color.copy(tint);
      for (let i = 0; i < N; i++) { const [a, r, o, v] = seeds[i], u = (o + t * 0.07 * v) % 1, b = a + t * 0.12 * v; at[i * 3] = Math.sin(b) * r; at[i * 3 + 1] = -1 + 2.4 * u; at[i * 3 + 2] = Math.cos(b) * r - 0.3; } dust.geometry.attributes.position.needsUpdate = true; dust.material.opacity = 0.35 + 0.14 * q;
      // Far enough off to fit its part of the window, and that part's middle is where it looks.
      const tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max(1.28 * H / (spot.width * tan), 1.12 * H / (spot.height * tan)), cx = spot.left + spot.width / 2, cy = spot.top + spot.height / 2; cam.aspect = W / H; cam.position.set(0, d * 0.16, d); cam.lookAt(0, -0.14, 0); cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); renderer.render(scene, cam);
    },
  };
}
