// What the rod's small tree unlocks (Finn, 2026-12-28: "cool abilities"; thingtrees.js): after dark a lure that glows, and stars you can catch. angling.js runs both. A star comes down out of
// the sky into the water near your lure, takes it, fights like a fish and comes up into your hands; let go, it goes back up. Looks and times only, all guesses.
import * as THREE from 'three';
export const DARK = h => h < 5.6 || h > 18.6;         // by the sun (climate.js sunHour)
export const FALL = 1.5, EVERY = [7, 16];             // s it takes to come down; s with the lure in the water before one does
export const STAR = { name: 'A star', inches: 11, lb: 2.2, hue: 0xffe9a3 };

let soft = null;
export function glow(size, color = STAR.hue, opacity = 0.7) {
  if (!soft) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); soft = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.renderOrder = 6; return s;
}
// Five points, fat in the middle; the same handles a fish has (tackleMesh.js fishMesh), so whatever holds a fish holds it.
export function starMesh() {
  const g = new THREE.Group(), R = 0.13, at = [], pt = i => { const a = i / 10 * 6.283, r = i % 2 ? R * 0.48 : R; return [0, Math.cos(a) * r, Math.sin(a) * r]; };
  for (let i = 0; i < 10; i++) for (const s of [1, -1]) at.push(...[[s * 0.045, 0, 0], pt(i + (s > 0 ? 0 : 1)), pt(i + (s > 0 ? 1 : 0))].flat());
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xffd95e, emissive: 0xffc93a, emissiveIntensity: 0.75, side: THREE.DoubleSide, flatShading: true })), glow(0.75, STAR.hue, 0.55));
  g.userData = { star: true, long: 0.28, wag: { value: new THREE.Vector2() }, mouth: new THREE.Vector3(0, 0, 0.13), deepAt: () => 0.09 };
  return g;
}
// One coming down out of the sky: a bright head and a tail behind it. at(k, to): k 0 to 1 along the way.
export function fallingStar() {
  const g = new THREE.Group(), head = glow(3.2, 0xffffff, 1), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 0.95, 0.75, 1, 0.95, 0.75, 0, 0, 0], 3));
  const tail = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); tail.frustumCulled = false; tail.renderOrder = 6;
  g.add(head, tail);
  g.at = (k, to, away, side) => {
    const p = q => [to.x + (away[0] * 75 + side[0] * 26) * (1 - q), to.y + 62 * (1 - q), to.z + (away[1] * 75 + side[1] * 26) * (1 - q)], a = p(k), b = p(Math.max(0, k - 0.42)), w = 0.35;
    head.position.set(...a); head.scale.setScalar(1.2 + 3 * (1 - k)); const v = geo.attributes.position; v.setXYZ(0, a[0] - side[0] * w, a[1] + w, a[2] - side[1] * w); v.setXYZ(1, a[0] + side[0] * w, a[1] - w, a[2] + side[1] * w); v.setXYZ(2, ...b); v.needsUpdate = true;
  };
  return g;
}
