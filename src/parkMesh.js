// The concrete of parks.js as it is drawn (Dropout): skateparks, the ditch, the spillway, the pools and the paved downhill roads, on the very shapes that are ridden;
// and what lies about them. Looks only. A park is one sheet of triangles, fine where it curves and coarse where it is flat, one mesh; a way is ribbons, a mesh every
// PIECE metres. All that stands about a park is one more mesh. main.js draws the land lower where a sheet covers it (`sunk`).
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { runOf, rise, bowlIn, bowlDeep, moundUp, lieOf } from './parks.js';
import { TOP } from './toproads.js';

const PIECE = 130, FAR = 620, UP = 0.035;                               // UP: how far a sheet is over the ground it lies on
const TONE = { bowl: 0xd8d2c4, street: 0xc9c2b2, diy: 0xaaa69c, pool: 0xb9d6d8, wood: 0xb98d5a, pump: 0x55575c, ditch: 0xc2bcac, earth: 0x9c7a45, chute: 0xc9c4b6, road: 0x4b4d53, kerb: 0xb8b2a2, line: 0xf2efe4, yellow: 0xe8b23a, steel: 0x8d9499, tile: 0x2f86a8, wax: 0x3a3634, box: 0xb0a898, edge: 0x6f7478 };
const PAINTS = [0xe8543f, 0xf2b63c, 0x2f9c95, 0x3f6fc0, 0xe88ab0, 0x7bbf6a, 0xf3efe2, 0x7c57b8];
const hash = n => { const s = Math.sin(n * 127.1 + 41.7) * 43758.5453; return s - Math.floor(s); };
const C = new THREE.Color();

// ---- What the concrete is painted with: a tile of it 6 m across, joints and stains and the marks of wheels, times the sheet's own colour ----
function grain(kind) {
  const n = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n;
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, n, n);
  const r = i => hash(i + (kind === 'tar' ? 900 : 100));
  for (let i = 0; i < 60; i++) { const x = r(i) * n, y = r(i + 70) * n, R = 30 + 90 * r(i + 140), v = r(i + 210) > 0.5 ? 255 : 190; for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) { if (x + a < -R || x + a > n + R || y + b < -R || y + b > n + R) continue; const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, R); q.addColorStop(0, `rgba(${v},${v},${v},.2)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + a - R, y + b - R, 2 * R, 2 * R); } }
  for (let i = 0; i < 2600; i++) { const v = r(i + 300) > 0.5 ? 255 : 150; g.fillStyle = `rgba(${v},${v},${v},${kind === 'tar' ? 0.32 : 0.14})`; g.fillRect(r(i + 3000) * n, r(i + 6000) * n, 2, 2); }
  if (kind === 'slab') { g.strokeStyle = 'rgba(90,84,74,.5)'; g.lineWidth = 2.5; g.strokeRect(0, 0, n, n); g.beginPath(); g.moveTo(n / 2, 0); g.lineTo(n / 2, n); g.moveTo(0, n / 2); g.lineTo(n, n / 2); g.stroke(); }
  if (kind !== 'tar') for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(60,58,56,${0.05 + 0.1 * r(i + 40)})`; g.lineWidth = 1.5 + 2 * r(i + 80); const x = r(i + 9000) * n, y = r(i + 9100) * n, a = r(i + 9200) * 6.28; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40 * Math.cos(a), y + 40 * Math.sin(a), x + 90 * Math.cos(a + 0.5), y + 90 * Math.sin(a + 0.5)); g.stroke(); }
  if (kind === 'wood') { g.fillStyle = '#fff'; for (let y = 0; y < 8; y++) { g.fillStyle = `rgba(${110 + 60 * r(y)},90,60,.16)`; g.fillRect(0, y * 64, n, 62); g.fillStyle = 'rgba(70,50,30,.55)'; g.fillRect(0, y * 64, n, 2); for (let x = 0; x < 5; x++) g.fillRect(((x * 128 + (y % 2) * 64) % n), y * 64, 2, 64); } }
  if (kind === 'tar') { g.strokeStyle = 'rgba(20,20,24,.5)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); let x = r(i + 1) * n, y = 0; g.moveTo(x, 0); while (y < n) { y += 40; x += (r(y + i * 9) - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Sixteen pieces of graffiti on one picture, four by four: lettering with a fill, an outline and a cloud behind it, and a few simple pictures.
const TAGS = ['DROP', 'NOLLIE', 'HALF CAB', 'KOOK', 'SLAPPY', 'PUSH', 'STALE', 'NO COPS', 'RIP', 'ollie', 'GRIP!', 'SEND IT', '*sun', '*eye', '*wave', '*bike'];
function graffiti() {
  const n = 1024, k = n / 4, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n;
  const css = v => '#' + PAINTS[((v % 8) + 8) % 8].toString(16).padStart(6, '0');
  TAGS.forEach((t, i) => {
    g.save(); g.beginPath(); g.rect((i % 4) * k, Math.floor(i / 4) * k, k, k); g.clip(); g.translate((i % 4) * k + k / 2, Math.floor(i / 4) * k + k / 2);
    g.lineJoin = g.lineCap = 'round';
    if (t[0] !== '*') {
      g.fillStyle = css(i + 2); for (let b = 0; b < 9; b++) { g.beginPath(); g.arc((b - 4) * 25, 10 * Math.sin(b * 2 + i), 34 + 10 * hash(b + i), 0, 7); g.fill(); }
      const size = Math.min(92, 330 / t.length * 1.15); g.font = `900 ${size}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(-0.07 + 0.14 * hash(i)); g.transform(1, 0, -0.15, 1, 0, 0);
      g.lineWidth = 17; g.strokeStyle = '#1d1c22'; g.strokeText(t, 0, 0, k - 26); const f = g.createLinearGradient(0, -size / 2, 0, size / 2); f.addColorStop(0.2, css(i)); f.addColorStop(0.8, css(i + 3)); g.fillStyle = f; g.fillText(t, 0, 0, k - 26);
      g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.85)'; g.strokeText(t, -2, -3, k - 26);
      g.fillStyle = css(i + 3); for (let d = 0; d < 4; d++) g.fillRect(-90 + 55 * d + 9 * hash(d + i), size * 0.35, 4, 18 + 26 * hash(d * 3 + i));
    } else {
      g.lineWidth = 9; g.strokeStyle = '#1d1c22';
      if (t === '*sun') { g.fillStyle = css(1); for (let a = 0; a < 12; a++) { g.save(); g.rotate(a * 0.5236); g.beginPath(); g.moveTo(-13, -62); g.lineTo(0, -106); g.lineTo(13, -62); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(-18, -8, 5, 0, 7); g.arc(18, -8, 5, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 6, 26, 0.3, 2.8); g.stroke(); }
      if (t === '*eye') { g.fillStyle = '#f3efe2'; g.beginPath(); g.moveTo(-105, 0); g.quadraticCurveTo(0, -92, 105, 0); g.quadraticCurveTo(0, 92, -105, 0); g.fill(); g.stroke(); g.fillStyle = css(2); g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1d1c22'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); }
      if (t === '*wave') for (let q = 0; q < 4; q++) { g.strokeStyle = css(q + 1); g.lineWidth = 21; g.beginPath(); for (let x = -110; x <= 110; x += 5) { const y = -45 + q * 27 + 19 * Math.sin(x / 27); x === -110 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      if (t === '*bike') { g.strokeStyle = css(0); g.lineWidth = 11; for (const x of [-55, 55]) { g.beginPath(); g.arc(x, 28, 38, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-55, 28); g.lineTo(-22, -34); g.lineTo(38, -34); g.lineTo(-4, 28); g.lineTo(-55, 28); g.moveTo(-4, 28); g.lineTo(-28, -50); g.moveTo(-44, -52); g.lineTo(-12, -52); g.moveTo(55, 28); g.lineTo(32, -58); g.lineTo(58, -64); g.stroke(); }
    }
    g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---- Triangles gathered up, with a colour and a place on the picture each ----
const heap = () => ({ pos: [], nor: [], col: [], uv: [], ix: [], n: 0 });
const point = (b, x, y, z, nx, ny, nz, color, u = x / 6, v = z / 6) => { C.setHex(color); b.pos.push(x, y, z); b.nor.push(nx, ny, nz); b.col.push(C.r, C.g, C.b); b.uv.push(u, v); return b.n++; };
function meshOf(b, mat, { cast = false } = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); g.setIndex(b.ix);
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = cast; m.matrixAutoUpdate = false; return m;
}

// Things with upright sides are drawn as the blocks they are, not as part of the sheet: ledges, manual pads, and flights of steps, which are ridden as a slope.
const blocky = s => s.k === 'mound' && s.faces.some(f => f === 'step' || f === 'stair');
const smooth = p => ({ ...p, shapes: p.shapes.filter(s => !blocky(s)) });

// A park's sheet. Squares are split wherever the ground in them isn't flat enough, down to FINEST; their corners by a lip are moved onto it, so that it is a clean line.
const FINEST = 0.25;
function sheet(p, tone, world) {
  const P = smooth(p), lie = (u, v) => lieOf(P, u, v), b = heap(), at = new Map(), key = (i, j) => i * 65536 + j, W = p.w / 2, D = p.d / 2, N = 32, big = N * FINEST, leaves = [];
  const ni = Math.ceil(p.w / big), nj = Math.ceil(p.d / big), U = i => Math.max(-W, Math.min(W, -W + i * FINEST)), V = j => Math.max(-D, Math.min(D, -D + j * FINEST));
  // The lips: the rim of every bowl, and the foot of the deck on every built-up thing, as how far off them a spot is.
  const lips = (u, v) => { let best = null, m = 1e9; for (const s of P.shapes) { if (s.box && (u < s.box[0] - 0.4 || u > s.box[1] + 0.4 || v < s.box[2] - 0.4 || v > s.box[3] + 0.4)) continue; if (s.k === 'bowl') { const d = bowlIn(s, u, v); if (Math.abs(d) < Math.abs(m)) { m = d; best = [s, null]; } } else if (s.k === 'mound') for (const e of s.edges ?? (moundUp(s, u, v), s.edges)) { const d = (u - e.u) * e.nu + (v - e.v) * e.nv - runOf(e.face, s.h); if (Math.abs(d) < Math.abs(m) && moundUp(s, u, v) > s.h - 0.25) { m = d; best = [s, e]; } } } return best && [m, ...best]; };
  const snap = (u, v) => { const q = lips(u, v); if (!q || Math.abs(q[0]) > FINEST * 0.5) return [u, v]; const [d, s, e] = q; if (e) return [u - e.nu * d, v - e.nv * d]; const gu = (bowlIn(s, u + 0.02, v) - bowlIn(s, u - 0.02, v)) / 0.04, gv = (bowlIn(s, u, v + 0.02) - bowlIn(s, u, v - 0.02)) / 0.04, L = gu * gu + gv * gv || 1; return [u - gu * d / L, v - gv * d / L]; };
  const flat = (i, j, n) => {
    const u0 = U(i), v0 = V(j), u1 = U(i + n), v1 = V(j + n), a = lie(u0, v0), c = lie(u1, v0), d = lie(u0, v1), e = lie(u1, v1), k = n <= 4 ? 4 : 8;
    for (let y = 0; y <= k; y++) for (let x = 0; x <= k; x++) { const s = x / k, t = y / k; if (Math.abs(lie(u0 + (u1 - u0) * s, v0 + (v1 - v0) * t) - ((a * (1 - s) + c * s) * (1 - t) + (d * (1 - s) + e * s) * t)) > 0.008 + 0.0035 * n) return false; }
    return true;
  };
  const split = (i, j, n) => { if (U(i) >= W || V(j) >= D) return; if (n > 1 && !flat(i, j, n)) { const h = n / 2; for (const [a, c] of [[0, 0], [h, 0], [0, h], [h, h]]) split(i + a, j + c, h); return; } leaves.push([i, j, n]); };
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) split(i * N, j * N, N);
  const vert = (i, j) => {
    const k = key(i, j); let id = at.get(k); if (id !== undefined) return id;
    let u = U(i), v = V(j); if (Math.abs(u) < W && Math.abs(v) < D) [u, v] = snap(u, v);
    // rounded corners: a spot past one is brought in to it
    const r = p.round ?? 2, eu = Math.abs(u) - W + r, ev = Math.abs(v) - D + r; if (eu > 0 && ev > 0) { const L = Math.hypot(eu, ev); if (L > r) { u = Math.sign(u) * (W - r + eu / L * r); v = Math.sign(v) * (D - r + ev / L * r); } }
    const y = lie(u, v), h = 0.06, gu = (lie(u + h, v) - lie(u - h, v)) / (2 * h), gv = (lie(u, v + h) - lie(u, v - h)) / (2 * h), L = Math.hypot(gu, 1, gv), [x, z] = world.PARKS.world(p, u, v), nu = -gu / L, nv = -gv / L;
    at.set(k, id = point(b, x, p.y + y + UP, z, nu * p.c + nv * p.s, 1 / L, -nu * p.s + nv * p.c, tone(u, v, y), u / 6, v / 6)); return id;
  };
  for (const [i, j, n] of leaves) for (const [a, c] of [[0, 0], [n, 0], [0, n], [n, n]]) vert(i + a, j + c);
  for (const [i, j, n] of leaves) {              // round each square by way of every corner there is on its sides, so that no crack is left
    const loop = []; for (let k = 0; k < n; k++) if (!k || at.has(key(i, j + k))) loop.push(vert(i, j + k)); for (let k = 0; k < n; k++) if (!k || at.has(key(i + k, j + n))) loop.push(vert(i + k, j + n)); for (let k = n; k > 0; k--) if (k === n || at.has(key(i + n, j + k))) loop.push(vert(i + n, j + k)); for (let k = n; k > 0; k--) if (k === n || at.has(key(i + k, j))) loop.push(vert(i + k, j));
    if (loop.length === 4) b.ix.push(loop[0], loop[1], loop[2], loop[0], loop[2], loop[3]);
    else { const m = b.n, [u, v] = [(U(i) + U(i + n)) / 2, (V(j) + V(j + n)) / 2], y = lie(u, v), [x, z] = world.PARKS.world(p, u, v), k3 = k => loop.reduce((s, q) => s + b.nor[q * 3 + k], 0) / loop.length; point(b, x, p.y + y + UP, z, k3(0), k3(1), k3(2), tone(u, v, y), u / 6, v / 6); loop.forEach((q, k) => b.ix.push(m, q, loop[(k + 1) % loop.length])); }
  }
  // Its sides, down into the ground.
  const rim = []; for (let i = 0; i <= ni * N; i++) if (at.has(key(i, 0))) rim.push(at.get(key(i, 0)));
  const side = ids => { for (let i = 1; i < ids.length; i++) { const [a, c] = [ids[i - 1], ids[i]], P3 = q => b.pos.slice(q * 3, q * 3 + 3), A = P3(a), B = P3(c), dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1, m = b.n; for (const [q, dn] of [[A, 0], [B, 0], [B, 0.5], [A, 0.5]]) point(b, q[0], q[1] - dn, q[2], 0, 1, 0, 0xa49e90); b.ix.push(m, m + 1, m + 2, m, m + 2, m + 3); } };
  const line = (n, f) => { const o = []; for (let k = 0; k <= n; k++) { const id = at.get(key(...f(k))); if (id !== undefined) o.push(id); } return o; }, I = Math.ceil(p.w / FINEST), J = Math.ceil(p.d / FINEST), last = (n, m) => { let k = m * N; for (const q of at.keys()) { const v = n ? q % 65536 : Math.floor(q / 65536); if ((n ? V(v) >= D : U(v) >= W)) k = Math.min(k, v); } return k; };
  side(rim); const jj = last(true, nj), ii = last(false, ni); side(line(ni * N, k => [ni * N - k, jj])); side(line(nj * N, k => [ii, k])); side(line(nj * N, k => [0, nj * N - k]));
  return b;
}
// The rim of a bowl as lines of [u, v], found on a grid and then moved onto it.
function rims(s) {
  const [u0, u1, v0, v1] = s.box, H = 0.3, segs = [], f = (u, v) => bowlIn(s, u, v), near = new Map(), K = q => Math.round(q[0] * 200) + ',' + Math.round(q[1] * 200);
  for (let u = u0 - H; u < u1 + H; u += H) for (let v = v0 - H; v < v1 + H; v += H) {
    const c = [[u, v], [u + H, v], [u + H, v + H], [u, v + H]], d = c.map(q => f(...q)), x = [];
    for (let i = 0; i < 4; i++) { const a = d[i], e = d[(i + 1) % 4], p = c[i], q = c[(i + 1) % 4]; if (a > 0 !== e > 0) { const t = a / (a - e); x.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
    for (let i = 0; i + 1 < x.length; i += 2) segs.push([x[i], x[i + 1]]);
  }
  for (const [a, c] of segs) { for (const [p, q] of [[a, c], [c, a]]) near.has(K(p)) ? near.get(K(p)).push(q) : near.set(K(p), [q]); }
  const out = [], used = new Set();
  for (const [a] of segs) { if (used.has(K(a))) continue; const l = [a]; used.add(K(a)); let q = a; for (;;) { const nx = near.get(K(q))?.find(o => !used.has(K(o))); if (!nx) break; used.add(K(nx)); l.push(nx); q = nx; } if (l.length > 8) out.push([...l, l[0]]); }
  return out;
}

// The parks' lamps at night, on whatever stands in their light: worked out at each corner in the drawing itself, so they cost no lights and no more meshes.
const MOST = 20;
const lampLit = (m, lit) => {
  m.onBeforeCompile = function (sh, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, sh, renderer);   // the island's light and mist (sky.js)
    Object.assign(sh.uniforms, lit);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform vec4 parkLamps[${MOST}]; uniform float parkNight; varying float vPark;`).replace('#include <project_vertex>', `#include <project_vertex>
      vPark = 0.0;
      if (parkNight > 0.0) { vec3 at = (modelMatrix * vec4(transformed, 1.0)).xyz, up = normalize(mat3(modelMatrix) * objectNormal);
        for (int i = 0; i < ${MOST}; i++) { vec3 to = parkLamps[i].xyz - at; float d = length(to), r = parkLamps[i].w; if (d < r) { float k = 1.0 - d / r; vPark += k * k * (0.3 + 0.7 * max(0.0, dot(up, to / d))); } }
        vPark = min(vPark, 0.75) * parkNight; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n varying float vPark;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.82, 0.55) * vPark;');
  };
  m.customProgramCacheKey = () => 'park';
  return m;
};
export function buildParks({ world, mirror }) {
  const { PARKS } = world, group = new THREE.Group(), lamps = [], glow = [], parts = [], slab = grain('slab'), tar = grain('tar'), ply = grain('wood'), tags = graffiti();
  const night = { value: 0 }, lit = { parkLamps: { value: Array.from({ length: MOST }, () => new THREE.Vector4(0, -999, 0, 0.01)) }, parkNight: night }, over = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, mat = map => lampLit(new THREE.MeshLambertMaterial({ map, vertexColors: true, ...over }), lit);
  const M = { slab: mat(slab), tar: mat(tar), ply: mat(ply), plain: new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), tags: new THREE.MeshLambertMaterial({ map: tags, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }) };
  lampLit(M.tags, lit);
  const add = (m, x, z, r, far = FAR) => { m.layers.enable(mirror); group.add(m); parts.push({ m, x, z, far: far + r }); return m; };
  const flat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });

  for (const p of PARKS.parks) {
    const R = Math.hypot(p.w, p.d) / 2, P = smooth(p), things = new THREE.Group(), Y = (u, v) => p.y + lieOf(p, u, v), W = (u, v, y = Y(u, v)) => { const [x, z] = PARKS.world(p, u, v); return [x, y, z]; };
    const base = TONE[p.kind];
    // Colour: the bowls' floors a little paler than their walls, paint on the odd bank, the pump track's edge a white line.
    const mural = p.shapes.filter(s => s.k === 'mound' && !blocky(s)).map((s, i) => [s, PAINTS[(i * 3 + p.n.length) % 8]]);
    const tone = p.kind === 'pump' ? (u, v, y) => C.setHex(0xb9ad84).lerp(new THREE.Color(TONE.pump), Math.max(0, Math.min(1, y / 0.14))).getHex() : p.kind === 'pool' ? (u, v, y) => y < -0.05 ? 0xbfe0e2 : 0xd9c9ae : p.kind === 'wood' ? () => TONE.wood
      : (u, v, y) => { if (y > 0.05) for (const [s, c] of mural) { const m = moundUp(s, u, v); if (m > 0.05 && m >= y - 0.02) return m < s.h - 0.02 && hash(Math.round(s.poly[0][0] * 7 + s.poly[0][1])) < 0.55 ? C.setHex(base).lerp(new THREE.Color(c), 0.6).getHex() : base; } return y < -0.1 ? C.setHex(base).multiplyScalar(1.05).getHex() : base; };
    add(meshOf(sheet(p, tone, world), p.kind === 'pump' ? M.tar : p.kind === 'wood' ? M.ply : M.slab), p.x, p.z, R);

    const box = (u, v, w, h, d, yaw, color, y = Y(u, v)) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)), q = W(u, v, y + h / 2); m.position.set(...q); m.rotation.y = yaw + p.yaw; things.add(m); return m; };
    const pipe = (pts, r, color, n = 6) => { for (let i = 1; i < pts.length; i++) { const a = new THREE.Vector3(...pts[i - 1]), b = new THREE.Vector3(...pts[i]), L = a.distanceTo(b); if (L < 0.01) continue; const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L + r * 0.6, n, 1), flat(color)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); things.add(m); } };
    const tag = heap(), stick = (u, v, w, d, yaw, n) => { const s = Math.sin(yaw), c = Math.cos(yaw), g = 10, m = tag.n; for (let j = 0; j <= g; j++) for (let i = 0; i <= g; i++) { const a = (i / g - 0.5) * w, e = (j / g - 0.5) * d, uu = u + a * c + e * s, vv = v - a * s + e * c, h = 0.05, gu = (lieOf(P, uu + h, vv) - lieOf(P, uu - h, vv)) / (2 * h), gv = (lieOf(P, uu, vv + h) - lieOf(P, uu, vv - h)) / (2 * h), L = Math.hypot(gu, 1, gv), q = W(uu, vv, p.y + lieOf(P, uu, vv) + UP + 0.012); point(tag, ...q, (-gu * p.c - gv * p.s) / L, 1 / L, (gu * p.s - gv * p.c) / L, 0xffffff, (n % 4 + 1 - i / g) / 4, 1 - (Math.floor(n / 4) + 1 - j / g) / 4); if (i && j) { const k = m + j * (g + 1) + i; tag.ix.push(k - g - 2, k - 1, k, k - g - 2, k, k - g - 1); } } };
    let count = 0;
    for (const s of p.shapes) {
      count++;
      if (s.k === 'bowl') {
        const pool = p.kind === 'pool';
        const others = p.shapes.filter(o => o !== s && o.k === 'bowl'), runs = [];          // no coping where one bowl opens into another
        for (const rim of rims(s)) { let run = null; for (const q of rim) if (others.some(o => bowlIn(o, ...q) > 0.05)) run = null; else run ? run.push(q) : runs.push(run = [q]); }
        for (const rim of runs) {
          const l = rim.filter((_, i) => i % (pool ? 2 : 3) === 0 || i === rim.length - 1);
          if (!pool) pipe(l.map(q => W(...q, p.y + 0.03 + UP)), 0.04, TONE.steel);
          else {                                         // a pool's: coping stones, and a band of tiles under them
            for (let i = 1; i < l.length; i++) { const [a, b2] = [l[i - 1], l[i]], u = (a[0] + b2[0]) / 2, v = (a[1] + b2[1]) / 2, L = Math.hypot(b2[0] - a[0], b2[1] - a[1]); box(u, v, 0.3, 0.09, Math.max(0.05, L - 0.02), Math.atan2(b2[0] - a[0], b2[1] - a[1]), i % 2 ? 0xf0ead8 : 0xe6decb, p.y); }
            const band = heap(); rim.forEach((q, i) => { for (const d of [0.03, 0.17]) { const h = 0.02, gu = (bowlIn(s, q[0] + h, q[1]) - bowlIn(s, q[0] - h, q[1])) / (2 * h), gv = (bowlIn(s, q[0], q[1] + h) - bowlIn(s, q[0], q[1] - h)) / (2 * h), L = Math.hypot(gu, gv) || 1, u = q[0] + gu / L * d, v = q[1] + gv / L * d, [x, y, z] = W(u, v); point(band, x, y + UP + 0.02, z, gu / L * p.c + gv / L * p.s, 0.5, -gu / L * p.s + gv / L * p.c, i % 2 ? TONE.tile : 0x3fa3c0); } if (i) { const k = band.n; band.ix.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2, k - 1, k - 3, k - 4, k - 2, k - 1, k - 4); } }); add(meshOf(band, M.plain), p.x, p.z, R, 160);
          }
        }
      } else if (s.k === 'mound' && !blocky(s)) {
        moundUp(s, 0, 0);
        for (const e of s.edges) if (e.face === 'arc') {                 // the coping along the top of each transition
          const r = runOf('arc', s.h), tu = e.nv, tv = -e.nu, l = []; for (let k = -40; k <= 40; k += 0.2) { const u = e.u + e.nu * (r + 0.01) + tu * k, v = e.v + e.nv * (r + 0.01) + tv * k; if (moundUp(s, u, v) > s.h - 0.03) l.push([u, v]); }
          if (l.length > 2) pipe([l[0], l.at(-1)].map(q => W(...q, p.y + s.h + UP + 0.03)), 0.045, TONE.steel, 8);
        }
      } else if (s.k === 'mound') {
        const u0 = Math.min(...s.poly.map(q => q[0])), u1 = Math.max(...s.poly.map(q => q[0])), v0 = Math.min(...s.poly.map(q => q[1])), v1 = Math.max(...s.poly.map(q => q[1]));
        if (s.faces.includes('stair')) { const n = 6, deep = s.h / 0.5 / n, top = v1 - n * deep; box((u0 + u1) / 2, (v0 + top) / 2, u1 - u0, s.h + 0.02 + UP, top - v0, 0, base, p.y); for (let k = 0; k < n; k++) box((u0 + u1) / 2, top + (k + 0.5) * deep, u1 - u0, s.h * (n - k - 0.5) / n + UP, deep, 0, k % 2 ? base : 0xd8d0be, p.y); }
        else { box((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, s.h + UP, v1 - v0, 0, TONE.box); for (const [a, c, w, d] of [[(u0 + u1) / 2, v0, u1 - u0 + 0.04, 0.05], [(u0 + u1) / 2, v1, u1 - u0 + 0.04, 0.05], [u0, (v0 + v1) / 2, 0.05, v1 - v0], [u1, (v0 + v1) / 2, 0.05, v1 - v0]]) box(a, c, w, 0.05, d, 0, TONE.edge, p.y + s.h + UP - 0.045); }
      } else if (s.k === 'ledge') {
        const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), u = (s.a[0] + s.b[0]) / 2, v = (s.a[1] + s.b[1]) / 2, yaw = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]), w = s.w ?? 0.5, y0 = Y(...s.a), y1 = Y(...s.b), low = Math.min(y0, y1), pitch = Math.atan2(y1 - y0, L), color = p.kind === 'diy' ? 0x9a968c : count % 3 ? 0xd2cab8 : PAINTS[(count + p.n.length) % 8];
        const block = box(u, v, w, s.h + 0.3 + UP, Math.hypot(L, y1 - y0), yaw, color, (y0 + y1) / 2 - 0.3 + 0.0); block.rotation.order = 'YXZ'; block.rotation.x = -pitch;
        for (const k of [-1, 1]) { const e = box(u + Math.cos(yaw) * k * (w / 2 - 0.015), v - Math.sin(yaw) * k * (w / 2 - 0.015), 0.06, 0.06, Math.hypot(L, y1 - y0) + 0.02, yaw, TONE.edge, (y0 + y1) / 2 + s.h + UP - 0.05); e.rotation.order = 'YXZ'; e.rotation.x = -pitch; }
        if (Math.abs(pitch) < 0.02) for (const k of [-1, 1]) box(u + Math.cos(yaw) * k * (w / 2 - 0.05), v - Math.sin(yaw) * k * (w / 2 - 0.05), 0.09, 0.012, L * (0.4 + 0.3 * hash(count + k)), yaw, TONE.wax, low + s.h + UP + 0.004);      // waxed black
      } else if (s.k === 'rail') {
        const l = s.pts.map(([u, v, h]) => W(u, v, Y(u, v) + h)); pipe(l, 0.035, count % 2 ? 0xd9b23a : 0xc9483a, 8);
        const long = s.pts.length > 2 ? s.pts : Array.from({ length: 4 }, (_, i) => s.pts[0].map((a, k) => a + (s.pts[1][k] - a) * (0.04 + i * 0.307))); for (const [u, v, h] of long) pipe([W(u, v, Y(u, v)), W(u, v, Y(u, v) + h)], 0.026, TONE.steel);
      }
    }
    DRESS[p.dress ?? p.kind]?.({ p, box, pipe, stick, Y, W, things, lamps, glow, flat, world, group, add });
    if (tag.n) { const m = meshOf(tag, M.tags); m.renderOrder = 1; add(m, p.x, p.z, R, 300); }
    bakeFlat(things); things.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = true; if (!glow.includes(o)) o.material = lampLit(o.material.clone(), lit); } }); add(things, p.x, p.z, R, 420);
  }

  // The ways: ribbons across, a row of points every few metres along.
  for (const w of PARKS.ways) {
    const road = w.kind === 'road', n = w.P.length;
    const joined = (x, z) => road && TOP.ways.some(o => o.P.some(p => Math.hypot(p[0] - x, p[1] - z) < o.half + 0.5));   // where another road leaves this one: no kerb or white line across its mouth
    const cross = q => road ? [-w.half - 1, -w.half - 0.02, -w.half * 0.5, 0, w.half * 0.5, w.half + 0.02, w.half + 1] : (r => Array.from({ length: 17 }, (_, i) => -r + 2 * r * i / 16))(PARKS.reachOf(w, q));
    for (let from = 0; from < n - 1;) {
      let to = from + 1; while (to < n - 1 && w.S[to] - w.S[from] < PIECE) to++;
      const b = heap(), L = heap(), E = heap(); let row = 0, ends = [];
      for (let i = from; i <= to; i++) {
        const a = w.P[Math.max(0, i - 1)], c = w.P[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), rx = -(c[1] - a[1]) / l, rz = (c[0] - a[0]) / l, half = w.half2 === undefined ? w.half : w.half + (w.half2 - w.half) * w.S[i] / w.S.at(-1), Q = [0, w.P[i][2], w.P[i][3], w.S[i], 1, half], X = cross(Q), gr = (c[2] - a[2]) / l;
        const yAt = d => PARKS.lies(w, [Math.abs(d), Q[1], Q[2], Q[3], Math.sign(d) || 1, half]);
        X.forEach((d, k) => { const h = 0.05, sl = (yAt(d + h) - yAt(d - h)) / (2 * h), N = Math.hypot(sl, 1, gr), edge = k === 0 || k === X.length - 1; point(b, w.P[i][0] + rx * d, yAt(d) + UP - (edge ? 0.05 : 0), w.P[i][1] + rz * d, (-sl * rx - gr * (c[0] - a[0]) / l) / N, 1 / N, (-sl * rz - gr * (c[1] - a[1]) / l) / N, road ? edge && !joined(w.P[i][0] + rx * d, w.P[i][1] + rz * d) ? TONE.kerb : TONE.road : TONE[w.kind === 'chute' ? 'chute' : 'ditch'], d / 6, w.S[i] / 6); if (i > from && k) { const m = b.n - 1, z = X.length; b.ix.push(m - z - 1, m - z, m, m - z - 1, m, m - 1); } });
        if (road) { const lines = [[-0.17, -0.07, TONE.yellow], [0.07, 0.17, TONE.yellow], [-w.half + 0.22, -w.half + 0.33, TONE.line], [w.half - 0.33, w.half - 0.22, TONE.line]]; for (const [d0, d1, tone] of lines) for (const d of [d0, d1]) { const color = tone === TONE.line && joined(w.P[i][0] + rx * d, w.P[i][1] + rz * d) ? TONE.road : tone; point(L, w.P[i][0] + rx * d, yAt(d) + UP + 0.012, w.P[i][1] + rz * d, 0, 1, 0, color); } if (i > from) for (let k = 0; k < 4; k++) { const m = L.n - 8 + 2 * k; L.ix.push(m - 8, m - 7, m + 1, m - 8, m + 1, m); } }
        // A ditch's bank of packed earth, out past the first square of the land's own grid, which has to drop away under the paving.
        if (!road) for (const e of [-1, 1]) for (const [out, down] of [[-0.1, 0.02], [1.3, -0.03], [2.6, 0.35]]) { const d = e * (X.at(-1) + out), x = w.P[i][0] + rx * d, z = w.P[i][1] + rz * d; point(E, x, world.height(x, z) + UP - down, z, 0, 1, 0, TONE.earth); }
        if (!road && i > from) for (const o of [0, 3]) for (const k of [0, 1]) { const q = E.n - 6 + o + k, t = o ? [q - 6, q - 5, q + 1, q - 6, q + 1, q] : [q - 6, q + 1, q - 5, q - 6, q, q + 1]; E.ix.push(...t); }
        row++;
      }
      const m = w.P[(from + to) >> 1]; if (E.n) add(meshOf(E, M.plain), m[0], m[1], PIECE / 2, 420);
      add(meshOf(b, road ? M.tar : M.slab), m[0], m[1], PIECE / 2, road ? 420 : 420); if (road) add(meshOf(L, M.plain), m[0], m[1], PIECE / 2, 260);
      from = to;
    }
    if (road) roadside(w, { world, add, flat });
    else ditchside(w, { world, add, M, flat, PARKS });
  }
  // Rails and boxes out on the hills.
  for (const [i, j] of PARKS.jibs.entries()) {
    const g = new THREE.Group(), a = new THREE.Vector3(...j.a), b = new THREE.Vector3(...j.b), L = a.distanceTo(b), paint = PAINTS[(i * 3 + 1) % 8], put = (geo, color, u, v, y, along = true) => { const m = new THREE.Mesh(geo, flat(color)); m.position.lerpVectors(a, b, u); m.position.y += y; m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); if (along) m.rotation.x = -Math.asin((b.y - a.y) / L); m.translateX(v); g.add(m); };
    if (j.k === 'ledge') { put(new THREE.BoxGeometry(j.w, 0.3, L), paint, 0.5, 0, -0.15); put(new THREE.BoxGeometry(j.w - 0.12, 0.012, L - 0.1), 0xf3efe2, 0.5, 0, 0.004); for (const e of [-1, 1]) put(new THREE.BoxGeometry(0.05, 0.05, L + 0.02), TONE.steel, 0.5, e * (j.w / 2 - 0.02), -0.02); }
    else put(new THREE.CylinderGeometry(0.045, 0.045, L, 8).rotateX(Math.PI / 2), paint, 0.5, 0, -0.045);
    for (const u of j.k === 'ledge' ? [0.12, 0.88] : [0.04, 0.35, 0.65, 0.96]) for (const e of j.k === 'ledge' ? [-1, 1] : [0]) put(new THREE.BoxGeometry(0.07, 0.9, 0.07), 0x5a5f66, u, e * j.w * 0.36, -0.52, false);
    bakeFlat(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); add(g, (a.x + b.x) / 2, (a.z + b.z) / 2, L / 2, 200);
  }
  lamps.slice(0, MOST).forEach((q, i) => lit.parkLamps.value[i].set(...q));
  const eye = new THREE.Vector3();
  return { group, parts, light(n) { const dark = n; night.value = n; for (const g of glow) { g.material.emissiveIntensity = dark; } }, dress() {}, see(camera) { camera.getWorldPosition(eye); for (const o of parts) o.m.visible = Math.hypot(o.x - eye.x, o.z - eye.z) < o.far; } };
}

// ---- What stands beside a downhill road: steel guard rails on the outside of the bends with hay bales before them, yellow bend signs, and the painted start and finish ----
function roadside(w, { world, add, flat }) {
  const P = w.P, n = P.length, turn = P.map((_, i) => { const a = P[Math.max(0, i - 2)], b = P[i], c = P[Math.min(n - 1, i + 2)], h0 = Math.atan2(b[0] - a[0], b[1] - a[1]), h1 = Math.atan2(c[0] - b[0], c[1] - b[1]); return i < 2 || i > n - 3 ? 0 : Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) / (Math.hypot(c[0] - a[0], c[1] - a[1]) / 2); });
  let run = null; const runs = [];
  turn.forEach((k, i) => { const on = Math.abs(k) > 1 / 48, s = -Math.sign(k); if (on && run && run.s === s) run.to = i; else if (on) runs.push(run = { from: i, to: i, s, k: 0 }); else if (run && w.S[i] - w.S[run.to] > 12) run = null; if (run && on) run.k = Math.max(run.k, Math.abs(k)); });
  for (const r of runs) {
    if (w.S[r.to] - w.S[r.from] < 10) continue;
    const g = new THREE.Group(), side = -r.s, off = w.half + 2.7, at = i => { const a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), x = P[i][0] - (c[1] - a[1]) / l * off * -side * -1, z = P[i][1] + (c[0] - a[0]) / l * off * -side * -1; return [x, z]; };
    let last = null;
    const from = Math.max(1, r.from - 3), to = Math.min(n - 2, r.to + 3), pts = [];
    for (let i = from; i <= to; i++) { const q = at(i); if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 3.4) { pts.push(q); last = q; } }
    const clear = q => !world.PATHS.some(p => p.name !== w.n && p.pts.some((v, i) => i % 2 === 0 && Math.hypot(v - q[0], p.pts[i + 1] - q[1]) < p.half + 3)) && !TOP.ways.some(o => o.P.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < o.half + 3));
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]]; if (!clear(a) || !clear(b)) continue;
      const ya = world.height(...a, false), yb = world.height(...b, false), L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      const put = (w2, h, d, color, x, y, z, tilt = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w2, h, d), flat(color)); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.rotation.y = yaw; if (tilt) m.rotation.x = -Math.atan2(yb - ya, L); g.add(m); };
      put(0.06, 0.3, L + 0.1, i % 4 ? 0xc4c9cc : 0xb4babd, (a[0] + b[0]) / 2, (ya + yb) / 2 + 0.62, (a[1] + b[1]) / 2); put(0.09, 0.06, L + 0.1, 0x9aa1a5, (a[0] + b[0]) / 2, (ya + yb) / 2 + 0.62, (a[1] + b[1]) / 2);
      put(0.12, 1, 0.12, 0x7d6a52, a[0], ya + 0.32, a[1], false);
      if (r.k > 1 / 26) { const s = Math.sin(yaw), c = Math.cos(yaw), t = 0.55 * (side > 0 ? 1 : -1); for (const e of [0.25, 0.75]) { const x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e, inX = x + (w.P[Math.min(n - 1, r.from)][0] - x) * 0; put(0.5, 0.48, 1.35, hash(i + e) < 0.5 ? 0xd9b45c : 0xcda549, inX - c * -t * 1, ya + (yb - ya) * e + 0.24, z + s * -t * 1); } }
    }
    // The sign before the bend: a yellow diamond with an arrow.
    const k = Math.max(1, P.findIndex((_, i) => w.S[i] >= w.S[r.from] - 38)), q = at(k);
    if (w.S[r.from] > 40 && r.k > 1 / 40 && clear(q)) { const y = world.height(...q, false), a = P[k - 1], c = P[k + 1], yaw = Math.atan2(a[0] - c[0], a[1] - c[1]); const s = new THREE.Group(), m = (geo, color, x, yy, z, rz = 0) => { const o = new THREE.Mesh(geo, flat(color)); o.position.set(x, yy, z); o.rotation.z = rz; s.add(o); }; m(new THREE.BoxGeometry(0.08, 2.3, 0.08), 0x8d9499, 0, 1.15, 0); m(new THREE.BoxGeometry(0.8, 0.8, 0.03), 0x23262b, 0, 2.2, 0.05, 0.785); m(new THREE.BoxGeometry(0.74, 0.74, 0.03), 0xf2b92e, 0, 2.2, 0.06, 0.785); m(new THREE.BoxGeometry(0.08, 0.42, 0.02), 0x23262b, side * 0.1, 2.1, 0.09); m(new THREE.BoxGeometry(0.3, 0.08, 0.02), 0x23262b, -side * 0.02, 2.32, 0.09); m(new THREE.BoxGeometry(0.2, 0.07, 0.02), 0x23262b, -side * 0.13, 2.38, 0.09, side * 0.8); m(new THREE.BoxGeometry(0.2, 0.07, 0.02), 0x23262b, -side * 0.13, 2.26, 0.09, -side * 0.8); s.position.set(q[0], y, q[1]); s.rotation.y = yaw; g.add(s); }
    if (!g.children.length) continue;
    bakeFlat(g); const m = P[(r.from + r.to) >> 1]; add(g, m[0], m[1], 40, 330);
  }
}
// Down in the ditch: paint on its banks, and the odd thing somebody left. On the spillway, one piece you can read from the hill opposite.
function ditchside(w, { add, M, PARKS }) {
  const b = heap(), n = w.P.length, chute = w.kind === 'chute';
  const put = (i0, side, len, lo, hi, t) => { const m = b.n, g = 12; for (let i = 0; i <= g; i++) for (let j = 0; j <= 6; j++) { const s = w.S[i0] + len * i / g; let k = i0; while (k < n - 2 && w.S[k + 1] < s) k++; const a = w.P[k], c = w.P[k + 1], f = (s - w.S[k]) / (w.S[k + 1] - w.S[k]), l = Math.hypot(c[0] - a[0], c[1] - a[1]), rx = -(c[1] - a[1]) / l, rz = (c[0] - a[0]) / l, d = (lo + (hi - lo) * j / 6), half = w.half2 === undefined ? w.half : w.half + (w.half2 - w.half) * s / w.S.at(-1), y = PARKS.lies(w, [Math.abs(d), a[2] + (c[2] - a[2]) * f, a[3] + (c[3] - a[3]) * f, s, side, half]); point(b, a[0] + (c[0] - a[0]) * f + rx * d * side, y + UP + 0.014, a[1] + (c[1] - a[1]) * f + rz * d * side, -rx * side * 0.5, 0.86, -rz * side * 0.5, 0xffffff, (t % 4 + (side > 0 ? 1 - i / g : i / g)) / 4, 1 - (Math.floor(t / 4) + 1 - j / 6) / 4); if (i && j) { const q = b.n - 1; if (side > 0) b.ix.push(q - 8, q - 1, q, q - 8, q, q - 7); else b.ix.push(q - 8, q, q - 1, q - 8, q - 7, q); } } };
  if (!chute) for (let i = 6, t = 0; i < n - 14; i += 7 + Math.floor(hash(i) * 9), t += 5) if (w.P[i][3] > 1.4 && w.P[Math.min(n - 1, i + 3)][3] > 1.4) put(i, t % 2 ? 1 : -1, 3.6 + 2 * hash(i + 3), 1.7, 3.9, t % 16);
  if (b.n) { const m = meshOf(b, M.tags); m.renderOrder = 1; add(m, w.P[n >> 1][0], w.P[n >> 1][1], w.S.at(-1) / 2, 180); }
}

// ---- What lies about each kind of park ----
const can = (box, u, v, n) => { for (let i = 0; i < n; i++) box(u + 0.5 * hash(u + i), v + 0.5 * hash(v + i * 3), 0.065, 0.18, 0.065, hash(i) * 3, PAINTS[(i + Math.round(Math.abs(u))) % 8]); };
const cone = ({ things, W, flat }, u, v, tip = false) => { const [x, y, z] = W(u, v), g = new THREE.Group(), m = (geo, c, h) => { const o = new THREE.Mesh(geo, flat(c)); o.position.y = h; g.add(o); }; m(new THREE.BoxGeometry(0.36, 0.04, 0.36), 0xe0602c, 0.02); m(new THREE.CylinderGeometry(0.035, 0.13, 0.52, 8), 0xf0702c, 0.3); m(new THREE.CylinderGeometry(0.075, 0.1, 0.13, 8), 0xf6f2e6, 0.34); g.position.set(x, y + UP + (tip ? 0.12 : 0), z); if (tip) g.rotation.set(1.45, u, 0); things.add(g); };
const board = ({ box, Y }, u, v, yaw, color, y = Y(u, v)) => { box(u, v, 0.2, 0.02, 0.8, yaw, color, y + 0.09); for (const e of [-0.22, 0.22]) box(u + Math.sin(yaw) * e, v + Math.cos(yaw) * e, 0.2, 0.05, 0.06, yaw, 0xf3efe2, y + 0.03); };
const bin = ({ box, things, W, flat }, u, v, color) => { const [x, y, z] = W(u, v), m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.86, 10), flat(color)); m.position.set(x, y + 0.45, z); things.add(m); };
const bench = ({ box }, u, v, yaw, color = 0x9a6a40) => { const s = Math.sin(yaw), c = Math.cos(yaw); box(u, v, 1.9, 0.07, 0.42, yaw, color, undefined).position.y += 0.42; for (const e of [-0.75, 0.75]) box(u + c * e, v - s * e, 0.1, 0.42, 0.38, yaw, 0x55585c); };
const sign = (o, u, v, yaw, color, words) => { const { box, Y, add, W, p } = o; box(u, v, 0.07, 2.1, 0.07, yaw, 0x8d9499); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 320; g.fillStyle = color; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#fffdf4'; g.lineWidth = 8; g.strokeRect(12, 12, 232, 296); g.fillStyle = '#fffdf4'; g.textAlign = 'center'; words.forEach(([t, size], i) => { g.font = `900 ${size}px "Arial Black", Arial, sans-serif`; g.fillText(t, 128, 78 + i * 56, 216); });
  for (let i = 0; i < 3; i++) { g.fillStyle = '#' + PAINTS[(i * 3 + words.length) % 8].toString(16).padStart(6, '0'); g.save(); g.translate(50 + i * 72, 270 - 18 * (i % 2)); g.rotate(i - 0.7); g.fillRect(-20, -12, 40, 24); g.restore(); }      // stickers
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.9), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })), [x, y, z] = W(u, v); m.position.set(x + Math.sin(yaw + p.yaw) * 0.05, y + 1.75, z + Math.cos(yaw + p.yaw) * 0.05); m.rotation.y = yaw + p.yaw; add(m, x, z, 2, 90); };
const mast = ({ pipe, W, box, Y, glow, lamps }, u, v, yaw, h = 7.5) => { const y = Y(u, v); lamps.push([...W(u + Math.sin(yaw) * 2.5, v + Math.cos(yaw) * 2.5, y + h), h * 5]); pipe([W(u, v, y), W(u, v, y + h)], 0.08, 0x7d8488); box(u, v, 1.5, 0.12, 0.12, yaw, 0x7d8488, y + h); for (const e of [-0.5, 0.5]) { const a = u + Math.cos(yaw) * e, b = v - Math.sin(yaw) * e, m = box(a + Math.sin(yaw) * 0.14, b + Math.cos(yaw) * 0.14, 0.42, 0.32, 0.16, yaw, 0xfff4d8, y + h - 0.12); m.material = new THREE.MeshLambertMaterial({ color: 0xfff4d8, emissive: 0xffe2a8, emissiveIntensity: 0, transparent: true }); glow.push(m); } };
const DRESS = {
  street(o) {
    const { box, stick } = o;
    sign(o, 38.5, 24, Math.PI, '#b8322a', [['NO', 58], ['SKATE', 48], ['BOARDING', 40]]); cone(o, -16, 3); cone(o, -15, 5, true); bin(o, 39, -8, 0x3f7a5a); bin(o, -39.5, 26, 0x3f7a5a);
    for (const u of [-34, -26, 28, 36]) { box(u, -25, 2.2, 0.6, 2.2, 0, 0xc4bca8); box(u, -25, 1.9, 0.05, 1.9, 0, 0x5a4636, o.p.y + 1.58); }        // planters
    bench(o, -30, -21, 0); bench(o, 30, -21, 0); board(o, -28.4, -20.4, 0.4, 0xe8543f); board(o, 10, 12.4, 1.2, 0x2f9c95); box(-20.2, 5.3, 0.3, 0.42, 0.4, 0.2, 0x3f6fc0); box(-19.8, 5.6, 0.12, 0.2, 0.2, 0.2, 0x23262b);
    stick(35.2, 8, 7, 1.7, Math.PI / 2, 4); stick(-35.6, 18, 5.4, 1.5, -Math.PI / 2, 14); mast(o, -40.5, -12, 0.8, 6); mast(o, 40.5, -12, -0.8, 6); mast(o, -14, 27.4, Math.PI, 7); mast(o, 18, -26.6, 0, 7);
  },
  // High Flange's two. The quay: benches and tubs along the back of it, its middle and its sea side left bare for the scene played there (docs/high-flange.md).
  quay(o) {
    const { box, stick } = o;
    for (const u of [-40, -18, 18, 40]) { box(u, -20.6, 2.2, 0.6, 2.2, 0, 0xc4bca8); box(u, -20.6, 1.9, 0.05, 1.9, 0, 0x5a4636, o.p.y + 0.58); for (const [a, c] of [[-0.5, 0xe8705c], [0.1, 0xf2c14e], [0.6, 0x7fae5a]]) box(u + a, -20.6 + a * 0.6, 0.5, 0.5, 0.5, a, c, o.p.y + 0.85); }
    bench(o, -29, -20.4, 0); bench(o, 29, -20.4, 0); board(o, -27.4, -19.4, 0.4, 0xe8543f); bin(o, -46, -19, 0x2f7d5a); bin(o, 46, -19, 0x2f7d5a);
    stick(47.2, 4, 6, 1, Math.PI / 2, 4); for (const u of [-49, 49]) mast(o, u, -20, u < 0 ? 0.8 : -0.8, 6);
  },
  arches(o) {
    const { box } = o;
    bench(o, 9, -8.8, 0); board(o, 10.6, -8.2, 0.7, 0xf2b63c); bin(o, -9.6, -8.8, 0xb23a2c); cone(o, 13, 8.6); cone(o, -13.4, 8.2, true); can(box, 12.4, -8.6, 4); box(-12.2, -8.7, 0.9, 0.55, 0.6, 0.3, 0xe0a030);
    sign(o, 20.6, 9, Math.PI, '#2f7d5a', [['MIND', 54], ['THE', 48], ['4:10', 58]]); mast(o, -20.6, 8.6, 2.2, 5);
  },
  bowl(o) {
    const { p, box, stick, pipe, W, Y } = o;
    if (p.w < 50) { bench(o, 0, -12.4, 0); cone(o, 14.5, 10); board(o, 1.6, -11.6, 1, 0xf2b63c); mast(o, -15.5, 12, 2.4, 6); return; }
    for (const [u, v, a] of [[-46, 32, 1.9], [46, 34, -2.4], [-46, -36, 0.8], [46, -36, -0.9]]) mast(o, u, v, a);
    stick(14, 1.6, 9, 2, 0, 12); stick(14, -32.6, 10, 2.1, Math.PI, 14); stick(40.4, -14, 8, 2.1, Math.PI / 2, 5); stick(-21.5, 22, 6, 6, 0.4, 13);
    for (let i = 0; i < 4; i++) box(3 + i * 0.001, 36 + i * 0.75, 16, 0.42 * (i + 1), 0.75, 0, i % 2 ? 0xd9a25c : 0xc98f4a);          // wooden steps to sit on
    board(o, -2, 36.1, 1.5, 0x3f6fc0, o.p.y + 0.44); board(o, 6.4, 34.6, 0.3, 0xe88ab0); bin(o, 12.8, 36, 0xd9604c); cone(o, 27, -26); cone(o, 27.8, -25.2); sign(o, -6, 38, Math.PI, '#2f7f8c', [['WAIT', 50], ['YOUR', 50], ['TURN', 50]]);
    box(23, 38, 0.9, 0.5, 0.5, 0.2, 0xe8543f); box(23, 38, 0.94, 0.1, 0.54, 0.2, 0xf3efe2, o.p.y + 0.5);              // an ice box
    for (const [u, v, c] of [[30, 38, 0xf2b63c], [34.5, 38.6, 0x2f9c95]]) { pipe([W(u, v), W(u, v, Y(u, v) + 2.4)], 0.03, 0xf3efe2); const [x, y, z] = W(u, v), m = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 10, 1), o.flat(c)); m.position.set(x, y + 2.5, z); o.things.add(m); box(u + 0.9, v, 0.6, 0.06, 1.7, 0.1, 0xf3efe2, Y(u, v) + 0.3); }
  },
  diy(o) {
    const { p, box, stick, pipe, W, Y, things, flat, glow } = o, d = p.deck;
    // The motorway that never went anywhere: two lanes on pillars, broken off at both ends with the steel still sticking out.
    box((d.from + d.to) / 2, 0, d.to - d.from, 0.9, d.half * 2, 0, 0x9d988c, p.y + d.y); for (const s of [-1, 1]) { box((d.from + d.to) / 2, s * (d.half - 0.15), d.to - d.from, 0.85, 0.3, 0, 0xb0aa9c, p.y + d.y + 0.9); box((d.from + d.to) / 2, s * 2.6, d.to - d.from - 0.4, 1, 0.7, 0, 0x8d887c, p.y + d.y - 1); }
    for (const u of [d.from, d.to]) for (let i = 0; i < 9; i++) { const v = -5 + i * 1.25, e = Math.sign(u - (d.from + d.to) / 2); pipe([W(u, v, p.y + d.y + 0.4), W(u + e * (0.7 + 0.8 * hash(i)), v + 0.3 * hash(i + 4), p.y + d.y + 0.1 + 0.8 * hash(i + 9))], 0.025, 0x8a5a3c, 4); }
    for (const [u, v, r] of [...p.posts, [-60, -5.2, 0.8], [-60, 5.2, 0.8], [-84, -5.2, 0.8], [-84, 5.2, 0.8], [38, -5.2, 0.8], [38, 5.2, 0.8]]) { const [x, , z] = W(u, v), g = o.world.height(x, z, false), h = p.y + d.y - 0.9 - g + 0.5, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), flat(0xa8a296)); m.position.set(x, g - 0.5 + h / 2, z); things.add(m); const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, 1.5, 12, 1, true), flat(PAINTS[Math.round(Math.abs(u + v)) % 8])); band.position.set(x, g + 1.1, z); things.add(band); }
    for (const u of [-60, -16, 15, 38]) box(u, 0, 1.4, 0.9, d.half * 2 - 0.4, 0, 0x97927f, p.y + d.y - 1.6);
    [[-35, 6, 6, 2.6, -Math.PI / 2, 0], [-35, -6, 6, 2.6, -Math.PI / 2, 7], [35.2, 5, 7, 2.6, Math.PI / 2, 2], [35.2, -5, 6, 2.6, Math.PI / 2, 10], [-6, -15, 7, 2.4, Math.PI, 3], [12, -14.6, 6, 1.9, Math.PI, 11], [-14, 14.8, 8, 2, 0, 5], [6, 13.6, 7, 1.7, 0, 15], [24, 15.2, 6, 2.4, 0, 1], [0, 0, 4, 4, 0.3, 12], [20, 0, 3.4, 3.4, -0.5, 13], [-24, 2, 3, 3, 0.8, 8]].forEach(a => stick(...a));
    for (const u of [-28, -8, 8, 26]) o.lamps.push([...W(u, 0, p.y + 5), 17]);
    // The sofa, the drum with a fire in it, a trolley, crates, a generator with lamps strung from pillar to pillar.
    const S = [-27.5, 16.6]; box(S[0], S[1], 2.1, 0.42, 0.85, Math.PI, 0x7c4a55); box(S[0], S[1] + 0.36, 2.1, 0.5, 0.2, Math.PI, 0x6b3f4a, p.y + 0.42); for (const e of [-1, 1]) box(S[0] + e * 1.05, S[1], 0.2, 0.62, 0.85, 0, 0x6b3f4a); box(S[0] + 2.4, S[1] - 0.2, 0.5, 0.45, 0.5, 0.4, 0x3f6fc0);
    bin(o, -24, 17, 0x6a3a26); bin(o, 33.5, -16.6, 0x3a4a6a); board(o, -26, 15.2, 0.9, 0xf2b63c); board(o, 1.5, 16.8, 1.5, 0x7bbf6a); can(box, 1, -17.2, 5); can(box, -31, 15.8, 4); can(box, 30, 16.6, 4); cone(o, 16.4, -10); cone(o, 27, 9.4, true);
    box(34, 16.4, 0.9, 0.55, 0.6, 0.3, 0xe0a030); for (let i = 0; i < 4; i++) box(-37.4 + i * 0.5, -17.4, 0.45, 0.3 + 0.3 * (i % 2), 0.45, hash(i), 0xa88a5a);
    const top = p.y + 6.2; for (const [a, b2] of [[[-16, -6.5], [-16, 6.5]], [[-16, 6.5], [15.5, 7]], [[15.5, 7], [14.5, -6.5]], [[14.5, -6.5], [-16, -6.5]]]) { const l = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, top - 1.1 * Math.sin(Math.PI * t)]; }); pipe(l.map(q => W(...q)), 0.012, 0x23262b, 4); l.forEach((q, i) => { if (i % 2) { const [x, y, z] = W(...q), m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshLambertMaterial({ color: 0xffe9b8, emissive: 0xffc060, emissiveIntensity: 0, transparent: true })); m.position.set(x, y - 0.1, z); things.add(m); glow.push(m); } }); }
  },
  wood(o) { const { p, box, Y } = o; for (const e of [-1, 1]) { for (const v of [-4.5, -1.5, 1.5, 4.5]) box(e * 8.55, v, 0.1, 2.25, 0.1, 0, 0x8a6238, p.y); for (const h of [1.7, 2.2]) box(e * 8.55, 0, 0.06, 0.1, 9.2, 0, 0x9a7044, p.y + h); } box(0, 7.4, 1.8, 0.45, 0.4, 0, 0x8a6238); board(o, 1.4, 6.9, 0.5, 0xe8543f); board(o, -11.8, -7, 1, 0x3f6fc0); can(box, 3.5, 7.2, 3); cone(o, 11.8, 7); o.stick(6.2, 0, 4, 1.7, Math.PI / 2, 9); mast(o, 12, -7.2, -0.9, 5); },
  pump(o) { for (const [u, v] of [[-33, -21], [33, -21], [33, 21], [-33, 21]]) cone(o, u, v); bench(o, -33, 0, Math.PI / 2); board(o, -32, 2.4, 0.4, 0xe88ab0); sign(o, 0, -21.4, 0, '#3f6fc0', [['ONE', 54], ['WAY', 54], ['ROUND', 48]]); bin(o, 32.6, 0, 0xe0a030); },
  pool(o) {
    const { p, box, pipe, W, Y, things, flat } = o, k = Math.round(Math.abs(p.x)) % 6;
    // The steps' chrome handles, the diving board nobody took away, leaves blown into the deep end, a chair or two, a hose, and the fence somebody left a plank out of.
    pipe([[7.6, -1, 0.05], [7.6, -1, 0.75], [7.1, -1, 0.75]].map(([u, v, h]) => W(u, v, p.y + h)), 0.025, 0xc8d0d4); pipe([[7.6, -0.4, 0.05], [7.6, -0.4, 0.75], [7.1, -0.4, 0.75]].map(([u, v, h]) => W(u, v, p.y + h)), 0.025, 0xc8d0d4);
    box(-8, 0, 0.45, 0.42, 0.5, 0, 0xd8d0c0); box(-7.2, 0, 2.2, 0.06, 0.42, 0, k % 2 ? 0x7fc0d0 : 0xe8d9a8, p.y + 0.44);
    for (let i = 0; i < 46; i++) { const a = hash(i + k) * 6.283, r = 1.7 * Math.sqrt(hash(i + 50 + k)), u = -3.2 + Math.cos(a) * r, v = Math.sin(a) * r; box(u, v, 0.11, 0.012, 0.08, hash(i + 90) * 6, [0xb8863c, 0x9a6a34, 0xc8a04a, 0x7a5a34][i % 4], Y(u, v) + UP + 0.01); }
    for (const [u, v, a] of [[5.4, 5.6, 0.2], [7.3, 5.4, -0.15]]) { const c = [0xe8b8a0, 0xa8c8c0, 0xf0c890][k % 3]; box(u, v, 0.62, 0.06, 1.3, a, c, p.y + 0.3); const back = box(u, v + 0.95, 0.62, 0.06, 0.8, a, c, p.y + 0.52); back.rotation.order = 'YXZ'; back.rotation.x = -0.7; for (const e of [-0.27, 0.27]) for (const f of [-0.5, 0.5]) box(u + e, v + f, 0.04, 0.3, 0.04, a, 0xe8e4da); }
    if (k > 2) { board(o, 1, -6, 1.2, PAINTS[k]); can(box, 3, -6.2, 3); }
    for (let i = 0; i <= 56; i++) { if (i % 11 === 7 && k % 2) continue; const c = [0xb09070, 0xa88868, 0xb89a78][i % 3], lean = i % 13 === 5 ? 0.12 : 0; const m = box(-9.2 + i * 0.328, 6.85, 0.3, 1.65, 0.04, 0, c, p.y); m.rotation.z = lean; }
    for (let i = 0; i <= 40; i++) if (i < 17 || i > 21) box(-9.35, -6.6 + i * 0.334, 0.04, 1.65, 0.3, 0, [0xb09070, 0xa88868, 0xb89a78][i % 3], p.y);
  },
};
