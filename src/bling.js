// Iced out (Finn, 2026-12-19: "straight diamonds and gold, ice bust down. I'm trying to see that shit glistening"):
// the materials for the iced-out frame, the grill, the Rolex and the diamond socks, and the glints that make them
// glisten. Looks only. A material made here carries userData.bling ('ice' or 'gold'); glitter() finds meshes wearing
// one and scatters glints over their surfaces: tiny four-pointed stars that each flare now and then, on their own beat.
import * as THREE from 'three';

// Diamond pavé: rows of small round stones, each with a cool shadow, a bright table and a fleck of light.
let pave = null;
function paveTexture() {
  if (pave || typeof document === 'undefined') return pave;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#d9b44a'; g.fillRect(0, 0, 64, 64);          // the gold setting shows between the stones
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 8 + (row % 2 ? 4 : 0) + 4, y = row * 8 + 4;
    const grad = g.createRadialGradient(x - 1.2, y - 1.2, 0.3, x, y, 3.8);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.55, '#eef8ff'); grad.addColorStop(0.85, '#b8d0e4'); grad.addColorStop(1, '#8aa2b8');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x - 2, y - 0.4, 1.4, 0.8);
  }
  pave = new THREE.CanvasTexture(c);
  pave.colorSpace = THREE.SRGBColorSpace;
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping;
  pave.repeat.set(3, 10);
  return pave;
}

const GOLD = 0xd4af37, ICE = 0xeaf6ff;
// A new material each call, so mud (riderMesh tint) on one rider's socks doesn't muddy another's.
export function iceMaterial() {
  const map = paveTexture();
  const m = new THREE.MeshPhongMaterial({ color: map ? 0xffffff : ICE, map, specular: 0xffffff, shininess: 140, emissive: 0x3a4652 });
  m.userData.bling = 'ice';
  m.userData.clean = m.color.clone();
  return m;
}
export function goldMaterial() {
  const m = new THREE.MeshPhongMaterial({ color: GOLD, specular: 0xfff1b8, shininess: 110, emissive: 0x2a1c02 });
  m.userData.bling = 'gold';
  m.userData.clean = m.color.clone();
  return m;
}
export const blingMaterial = kind => kind === 'gold' ? goldMaterial() : iceMaterial();

// The glints: points with a shader of their own. time is shared by every glint and set as they draw.
const TIME = { value: 0 };
const VERT = `
  attribute float phase;
  uniform float time, size;
  varying float flare;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float rate = 0.7 + fract(phase * 7.31) * 1.6;
    flare = pow(max(sin(time * rate + phase * 6.2832), 0.0), 18.0);
    gl_PointSize = clamp(size * (0.3 + 1.7 * flare) * 520.0 / -mv.z, 0.0, 40.0);
    gl_Position = projectionMatrix * mv;
  }`;
const FRAG = `
  uniform vec3 color;
  varying float flare;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float star = max(0.0, 1.0 - abs(p.x) * 16.0) * max(0.0, 1.0 - abs(p.y) * 2.0) + max(0.0, 1.0 - abs(p.y) * 16.0) * max(0.0, 1.0 - abs(p.x) * 2.0);
    float core = exp(-dot(p, p) * 90.0);
    float a = (star * 0.9 + core) * (0.12 + flare);
    if (a < 0.01) discard;
    gl_FragColor = vec4(color * a, a);
  }`;
const glintMaterial = (kind, size) => new THREE.ShaderMaterial({
  uniforms: { time: TIME, size: { value: size }, color: { value: new THREE.Color(kind === 'gold' ? 0xfff0c0 : 0xf4fbff) } },
  vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});

// Points over a geometry's surface, area-weighted, pushed 2 mm out along the surface so they sit on it, not in it.
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3();
function scatter(geo, matrix, perSqM, out, rnd) {
  const pos = geo.attributes.position, idx = geo.index, tris = idx ? idx.count / 3 : pos.count / 3;
  const at = (t, k) => idx ? idx.getX(t * 3 + k) : t * 3 + k;
  const areas = [];
  let total = 0;
  for (let t = 0; t < tris; t++) {
    A.fromBufferAttribute(pos, at(t, 0)).applyMatrix4(matrix); B.fromBufferAttribute(pos, at(t, 1)).applyMatrix4(matrix); C.fromBufferAttribute(pos, at(t, 2)).applyMatrix4(matrix);
    total += B.sub(A).cross(C.sub(A)).length() / 2;
    areas.push(total);
  }
  const n = Math.max(4, Math.min(400, Math.round(total * perSqM)));
  for (let k = 0; k < n; k++) {
    const r = rnd() * total;
    let lo = 0, hi = areas.length - 1;
    while (lo < hi) { const m = lo + hi >> 1; if (areas[m] < r) lo = m + 1; else hi = m; }
    A.fromBufferAttribute(pos, at(lo, 0)).applyMatrix4(matrix); B.fromBufferAttribute(pos, at(lo, 1)).applyMatrix4(matrix); C.fromBufferAttribute(pos, at(lo, 2)).applyMatrix4(matrix);
    let u = rnd(), v = rnd();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    N.copy(B).sub(A).cross(P.copy(C).sub(A)).normalize();
    P.copy(A).addScaledVector(B.sub(A), u).addScaledVector(C.sub(A), v).addScaledVector(N, 0.002);
    out.push(P.x, P.y, P.z, rnd() * 100);
  }
}

// Glints over every bling mesh under root, in root's own space: one Points per kind (ice, gold) on root, so a whole
// frame is two draw calls. For something whose pieces move apart (a limb's sock), call it on the piece itself.
export function glitter(root, perSqM = 1100, size = 0.035) {
  if (typeof document === 'undefined') return;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), out = { ice: [], gold: [] };
  let seed = 4111;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  root.traverse(o => {
    const kind = o.isMesh && o.material?.userData?.bling;
    if (!kind || o.userData.glittered) return;
    o.userData.glittered = true;
    scatter(o.geometry, M.multiplyMatrices(inv, o.matrixWorld), perSqM, out[kind], rnd);
  });
  for (const kind in out) if (out[kind].length) {
    const f = out[kind], n = f.length / 4, xyz = new Float32Array(n * 3), phase = new Float32Array(n);
    for (let i = 0; i < n; i++) { xyz.set(f.slice(i * 4, i * 4 + 3), i * 3); phase[i] = f[i * 4 + 3]; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(xyz, 3));
    geo.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
    const pts = new THREE.Points(geo, glintMaterial(kind, size));
    pts.frustumCulled = false;
    pts.onBeforeRender = () => { TIME.value = performance.now() / 1000; };
    root.add(pts);
  }
}
