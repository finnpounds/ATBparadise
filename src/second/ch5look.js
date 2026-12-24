// The world before it was beautiful, for Second Best Day Ever's chapter 5: the island as his computer first drew it, one flat light, no
// shadow, no sky, a white wall of fog close by; and how that goes away. It is laid over the game's own light at the last moment before each
// picture (scene.onBeforeRender), so the game's light knows nothing of it and nothing is compiled again when it lifts.
import * as THREE from 'three';
import { LIGHT } from '../sky.js';

const WHITE = new THREE.Color(0xdde5e4), HEMI = new THREE.Color(0xffffff), LOW = new THREE.Color(0xdcdcd4), GONE = 5000;
const mix = (a, b, k) => a + (b - a) * k, soft = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// k: 1 the flat world, 0 the game's own light. far: how far off the wall of fog stands, in meters (GONE or more: there is none).
// open: no cloud goes over the sun.
// plain: things to leave out of the flat world altogether (the grass), back as soon as k is under a half.
export function plainLook(D, { plain = [] } = {}) {
  const { scene, camera, S } = D, hemi = scene.children.find(o => o.isHemisphereLight), sun = scene.children.find(o => o.isDirectionalLight), was = scene.onBeforeRender;
  const L = { k: 1, far: 44, GONE, open: true };
  // What is past the wall is the wall: a white ball round the eye, just as far off as the fog is thick, over sky, cloud and far hill.
  const veil = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: WHITE, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  veil.frustumCulled = false; veil.renderOrder = -1; S.add(veil);
  scene.onBeforeRender = (...a) => {
    was?.apply(scene, a);
    hemi.intensity = mix(hemi.intensity, 2.9, L.k); hemi.color.lerp(HEMI, L.k); hemi.groundColor.lerp(LOW, L.k); sun.intensity *= 1 - L.k;
    if (L.open) LIGHT.wlCloud.value.w = 0;
    const w = soft(Math.log(L.far), Math.log(500), Math.log(GONE)), f = scene.fog;
    veil.visible = w < 1; if (w >= 1) return;
    f.near = L.far * 0.3; f.far = L.far; LIGHT.wlFar.value.x *= w;
    f.color.lerp(WHITE, 1 - w); scene.background?.isColor && scene.background.lerp(WHITE, 1 - w);
    veil.position.copy(camera.position); veil.scale.setScalar(Math.min(L.far, camera.far * 0.8)); veil.updateMatrixWorld(); veil.material.opacity = 1 - w;
  };
  const shown = plain.map(o => [o, o.visible]);
  S.par((function* () { for (;;) { if (L.k > 0.5) for (const [o] of shown) o.visible = false; else if (!L.back) { L.back = true; for (const [o, v] of shown) o.visible = v; } yield; } })());
  S.later(() => { scene.onBeforeRender = was ?? (() => {}); for (const [o, v] of shown) o.visible = v; });
  return L;
}
// A light burning somewhere, seen from anywhere: a soft round glow that never gets smaller than a bright star, as the outposts' own big lights have
// (countryBuildings.js), for the ones with none of their own. k() is how bright it is, from 0; only after dark (dark()) and gone when the step is.
let glow = null;
export function farLamp(D, [x, y, z], k = () => 1, color = 0xffd79a) {
  if (!glow) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(0.2, '#fffc'); g.addColorStop(0.45, '#fff3'); g.addColorStop(1, '#fff0'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); glow = new THREE.CanvasTexture(c); glow.colorSpace = THREE.SRGBColorSpace; }
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })), p = new THREE.Vector3(), way = new THREE.Vector3();
  m.frustumCulled = false; m.renderOrder = 4; m.userData.far = true; D.S.add(m); m.position.set(x, y, z);
  m.onBeforeRender = (r, s, cam) => {
    p.set(x, y, z); way.setFromMatrixPosition(cam.matrixWorld).sub(p); const d = way.length() || 1, near = Math.min(d * 0.3, 0.6 + 0.12 * d); let size = Math.max(3, d * 0.06);
    p.addScaledVector(way.divideScalar(d), near); size *= 1 - near / d; const far = d - near; if (far > cam.far * 0.9) { const q = cam.far * 0.9 / far; p.addScaledVector(way, far - far * q); size *= q; }
    m.matrixWorld.makeScale(size, size, size).setPosition(p); m.material.opacity = k();
  };
  return m;
}
