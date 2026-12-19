// The sky's things: the sun and moon you can see, the stars, and low-poly clouds drifting over. Looks only.
// Everything rides with the camera, like a sky dome, inside the camera's far end, and is scaled with it so
// it looks the same at every view distance. main.js lights the world; this draws what is up there.
// The sun's disc and glow sit furthest out, then the moon, then the clouds, so clouds pass in front of both.
import * as THREE from 'three';
import { bake } from './partMesh.js';

const BASE = 320;                      // the camera's far end that the sizes below are made for

// A round picture on a canvas, for a sprite. draw(g, size) paints it.
function picture(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const sprite = (map, blending = THREE.NormalBlending) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending }));
  s.frustumCulled = false;
  return s;
};

export function createSky(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // Stars: points on the upper half of a ball, shown after dusk.
  const p = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * Math.PI * 2, up = 0.08 + Math.random() * 0.92, r = Math.sqrt(1 - up * up);
    p.set([Math.cos(a) * r * 300, up * 300, Math.sin(a) * r * 300], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.frustumCulled = false;
  stars.renderOrder = -3;
  group.add(stars);

  // The sun: a white-hot disc in a soft glow, added onto the sky so it brightens what is behind it.
  const sun = sprite(picture(256, (c, n) => {
    const r = n / 2, glow = c.createRadialGradient(r, r, 0, r, r, r);
    glow.addColorStop(0, 'rgba(255,255,250,1)');
    glow.addColorStop(0.13, 'rgba(255,253,240,1)');
    glow.addColorStop(0.16, 'rgba(255,240,200,0.6)');
    glow.addColorStop(0.35, 'rgba(255,225,170,0.16)');
    glow.addColorStop(1, 'rgba(255,220,160,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, n, n);
  }), THREE.AdditiveBlending);
  sun.renderOrder = -2;
  group.add(sun);

  // The moon: a pale disc with darker seas and a soft halo.
  const moon = sprite(picture(256, (c, n) => {
    const r = n / 2, halo = c.createRadialGradient(r, r, n * 0.12, r, r, r);
    halo.addColorStop(0, 'rgba(200,215,255,0.28)');
    halo.addColorStop(1, 'rgba(200,215,255,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, n, n);
    const face = c.createRadialGradient(r - n * 0.03, r - n * 0.03, 0, r, r, n * 0.13);
    face.addColorStop(0, '#f4f6fb');
    face.addColorStop(0.85, '#dfe4ee');
    face.addColorStop(1, '#c3c9d6');
    c.fillStyle = face;
    c.beginPath(); c.arc(r, r, n * 0.13, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(140,150,170,0.35)';          // the seas
    for (const [x, y, s] of [[-0.04, -0.03, 0.04], [0.03, -0.05, 0.025], [0.02, 0.03, 0.035], [-0.05, 0.05, 0.02], [0.06, 0.01, 0.015]]) {
      c.beginPath(); c.arc(r + x * n, r + y * n, s * n, 0, Math.PI * 2); c.fill();
    }
  }));
  moon.renderOrder = -1;
  group.add(moon);

  // Clouds: heaps of flat-shaded lumps with flat bottoms, scattered round the sky at 32-72 m up and
  // 150-270 m out (low over the hills, where the camera sees them), merged into one mesh. They are lit by
  // the same sun and sky as the land, so they go dark at night and grey
  // over in the rain. The whole ring turns slowly: the wind.
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3f46, flatShading: true, fog: false, transparent: true, opacity: 0.96 });
  const heap = new THREE.Group();
  const lump = new THREE.IcosahedronGeometry(1, 1);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2 + Math.random() * 0.25, d = 150 + Math.random() * 120, h = 32 + Math.random() * 40;
    const cloud = new THREE.Group(), size = 0.7 + Math.random() * 0.8, n = 4 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) - 0.5 : 0, r = (9 + 9 * (1 - Math.abs(t) * 1.4) + Math.random() * 5) * size;
      const m = new THREE.Mesh(lump, cloudMat);
      m.scale.set(r * (1.1 + Math.random() * 0.4), r * 0.62, r * (0.8 + Math.random() * 0.4));
      m.position.set(t * 34 * size + (Math.random() - 0.5) * 6, r * 0.35 + Math.random() * 3, (Math.random() - 0.5) * 12 * size);
      cloud.add(m);
    }
    cloud.position.set(Math.cos(a) * d, h, Math.sin(a) * d);
    cloud.rotation.y = Math.random() * Math.PI;
    heap.add(cloud);
  }
  const clouds = bake(heap);
  clouds.traverse(o => { o.frustumCulled = false; o.castShadow = false; });
  group.add(clouds);

  const grey = new THREE.Color(0x8a9096), white = new THREE.Color(0xffffff), sunCol = new THREE.Color();
  return {
    // camera: where the sky is drawn round; sunDir, moonDir: unit vectors toward each; day 0 to 1 (night 0);
    // dusk 0 to 1 near sunrise and sunset; shower 0 to 1.
    update({ camera, sunDir, moonDir, day, dusk, shower, dt, wind = 2 }) {   // wind: m/s over open ground (wind.js)
      const night = 1 - day, R = BASE * 0.92;
      group.position.copy(camera.position);
      group.scale.setScalar(camera.far / BASE);
      clouds.rotation.y += dt * 0.0012 * (1 + wind);      // the clouds go round faster on a blowy day
      stars.visible = night > 0.05;
      stars.material.opacity = night * (1 - shower);
      // The sun sinks below the horizon (the land in front hides it) and fades behind rain.
      sun.visible = sunDir.y > -0.12;
      sun.position.copy(sunDir).multiplyScalar(R);
      sun.scale.setScalar(R * (0.2 + 0.08 * dusk));
      sun.material.color.copy(sunCol.setRGB(1, 1 - 0.3 * dusk, 1 - 0.55 * dusk)).multiplyScalar(Math.max(0, 1 - 0.85 * shower) * Math.min(1, (sunDir.y + 0.12) / 0.15));
      moon.visible = night > 0.05;
      moon.position.copy(moonDir).multiplyScalar(R * 0.96);
      moon.scale.setScalar(R * 0.16);
      moon.material.opacity = night * (1 - 0.8 * shower);
      // Clouds: a little light of their own by day so they read white, a pink-gold glow at sunrise and sunset,
      // faint and moonlit at night; grey and thicker in the rain.
      cloudMat.color.copy(white).lerp(grey, shower * 0.7);
      const glow = dusk * (1 - shower);
      cloudMat.emissive.setRGB(0.23 * day + 0.4 * glow + 0.05 * night, 0.25 * day + 0.2 * glow + 0.06 * night, 0.28 * day + 0.12 * glow + 0.1 * night);   // moonlit at night
      cloudMat.opacity = 0.9 - 0.2 * night + 0.08 * shower;
    },
  };
}
