// Topcap as it hangs there, the storm about it, its four gates and the valve in the middle (skytown.js). Looks only. Four meshes that are always in view on a clear day, and the storm is one draw.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import * as world from './world.js';
import { SKY, STORM, GATES, RIM, GATE_Y, VALVE, D, rimAt, hang, stepGates } from './skytown.js';

const BRASS = 0xc99a3f, PALE = 0xe6c46a, DARK = 0x8f6a2a, STEEL = 0xb9bec2, ROCK = [0xc4b8a4, 0xa99f90, 0xd2c6b0, 0x958c80], EARTH = 0x6f5a40, GRASS = 0x6f9a45;
const M72 = 72, hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

function hanging() {                                                                    // the rock it stands on, a lip of turf over its edge, and a few loose pieces
  const p = [], c = [], col = new THREE.Color(), M = 72, tri = (a, b, d, hex, k = 1) => { p.push(...a, ...b, ...d); col.setHex(hex).multiplyScalar(k); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); };
  const at = (r, y) => i => { const a = i % M * 5 * D, R = SKY.rim[i % M] + r; return [SKY.x + Math.cos(a) * R, SKY.y + y, SKY.z + Math.sin(a) * R]; }, lip = [at(-9, -2.6), at(-4, 0.16), at(3, 0.1), at(5, -1.4), at(3.4, -4.5), at(1.6, -7)];
  for (let k = 0; k < 5; k++) for (let i = 0; i < M; i++) { const [a, b, d, e] = [lip[k](i), lip[k](i + 1), lip[k + 1](i), lip[k + 1](i + 1)], hex = k < 4 ? GRASS : EARTH; tri(a, e, b, hex); tri(a, d, e, hex, 0.94); }
  for (let i = 0; i < M; i++) tri(lip[0](i), lip[0](i + 1), [SKY.x, SKY.y - 7, SKY.z], GRASS);
  // Its underside: one great keel off to a side and lesser ones round it, in beds of stone as a sea cliff has, each bed a step in from the one above.
  const spurs = [[14, -18, 96, 92], [-86, 34, 56, 58], [70, 74, 62, 66], [-40, -98, 52, 46], [98, -52, 46, 52], [-24, 104, 44, 40], [-118, -48, 34, 30]];   // [x, z, how wide, how deep] (guesses)
  const deep = (x, z, t, n) => { let d = 9 + 30 * (1 - t * t); for (const [sx, sz, w, h] of spurs) { const q = Math.hypot(x - sx, z - sz) / w; if (q < 1) d = Math.max(d, 9 + 30 * (1 - t * t) + h * (1 - q) ** 1.25); } d += (n - 0.5) * 7; const bed = 11, k = Math.floor(d / bed), f = d / bed - k; return (k + Math.min(1, f * f * 1.6)) * bed; };
  const R = [[1, 72], [0.95, 72], [0.88, 66], [0.8, 60], [0.72, 54], [0.64, 48], [0.56, 42], [0.48, 36], [0.4, 30], [0.32, 24], [0.24, 18], [0.16, 12], [0.08, 6]].map(([t, n], k) => Array.from({ length: n }, (_, i) => {
    const j = k > 1 ? 1 : 0, a = (i + (k % 2) * 0.5 * j + j * 0.5 * (hash(k, i) - 0.5)) / n * Math.PI * 2, u = t + j * 0.045 * (hash(i, k + 9) - 0.5), v = a / (5 * D) + M, i0 = Math.floor(v), rim = SKY.rim[i0 % M] * (1 - v + i0) + SKY.rim[(i0 + 1) % M] * (v - i0) + (k ? 0 : 1.6), x = Math.cos(a) * rim * u, z = Math.sin(a) * rim * u;
    return [SKY.x + x, SKY.y - (k ? deep(x, z, u, hash(k * 3 + 1, i)) : 7), SKY.z + z, a]; }));
  const STONE = [EARTH, 0x9c8f7e, 0xbcae9a, 0xd6c9b2, 0xa89c8a, 0xc2ab8c, 0x8f867b, 0xcbbda6, 0xb0a08a, 0x9a8f82];
  const rock = (a, b, d) => { const y = SKY.y - (a[1] + b[1] + d[1]) / 3; tri(a.slice(0, 3), b.slice(0, 3), d.slice(0, 3), STONE[Math.max(0, Math.min(9, Math.floor(y / 11)))], 0.86 + 0.2 * hash(a[0], b[2])); };
  for (let k = 0; k < R.length - 1; k++) {                    // each ring sewn to the next, which has fewer points
    const A = R[k], B = R[k + 1], ang = (L, i) => L[i % L.length][3] + (i >= L.length ? Math.PI * 2 : 0); let i = 0, j = 0;
    while (i < A.length || j < B.length) if (j >= B.length || (i < A.length && ang(A, i + 1) < ang(B, j + 1))) { rock(A[i % A.length], A[(i + 1) % A.length], B[j % B.length]); i++; } else { rock(A[i % A.length], B[(j + 1) % B.length], B[j % B.length]); j++; }
  }
  const mid = [SKY.x, SKY.y - deep(0, 0, 0, 0.5), SKY.z]; R.at(-1).forEach((q, i, L) => rock(q, L[(i + 1) % L.length], mid));
  // What grows over the edge: trailers down the first of the rock, longer in some places than others.
  for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2, h = hash(i, 3), long = 3 + 26 * h * h * (0.4 + 0.6 * Math.abs(Math.sin(a * 5 + 1))), v = a / (5 * D), i0 = Math.floor(v), r = SKY.rim[i0 % M] + (SKY.rim[(i0 + 1) % M] - SKY.rim[i0 % M]) * (v - i0) + 5, w = 0.7 + hash(3, i), q = (o, d, y) => [SKY.x + Math.cos(a) * (r - d) - Math.sin(a) * o, SKY.y + y, SKY.z + Math.sin(a) * (r - d) + Math.cos(a) * o];
    tri(q(-w, 0, -0.8), q(w, 0, -0.8), q(0, 1 + long * 0.1, -long), [GRASS, 0x557f3c, 0x86a552][i % 3], 0.9); }
  for (const [a, r, y, s] of [[22, 232, -26, 9], [38, 258, 6, 6], [118, 226, -40, 11], [146, 262, 14, 7], [205, 240, -18, 8], [232, 268, 22, 5], [305, 246, -34, 12], [338, 262, 10, 6]]) {   // the loose ones: turf on top, a point below
    const x = SKY.x + Math.cos(a * D) * r, z = SKY.z + Math.sin(a * D) * r, n = 9, q = (k, i) => { const t = (i % n) / n * 6.283, h = 0.75 + 0.5 * hash(i % n + a, k); return k ? [x + Math.cos(t) * s * 0.7 * h, SKY.y + y - s * 0.8 * h, z + Math.sin(t) * s * 0.7 * h] : [x + Math.cos(t) * s * h, SKY.y + y, z + Math.sin(t) * s * h]; };
    for (let i = 0; i < n; i++) { tri(q(0, i), [x, SKY.y + y + s * 0.18, z], q(0, i + 1), GRASS, 0.9 + 0.2 * hash(i, a)); tri(q(0, i), q(1, i + 1), q(1, i), ROCK[i % 4]); tri(q(0, i), q(0, i + 1), q(1, i + 1), ROCK[(i + 1) % 4]); tri(q(1, i), q(1, i + 1), [x, SKY.y + y - s * 2.1, z], ROCK[(i + 2) % 4]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a2c30 }));
}
// Cloud Tarn runs out through the rock below the lip and falls until it is only mist: three sheets of streaks, one behind another, sliding down.
function spill() {
  const tarn = world.WATERS.find(w => w.name === 'Cloud Tarn'); if (!tarn) return null;
  let x = 0, z = 0; for (let i = 0; i < tarn.p.length; i += 2) { x += tarn.p[i]; z += tarn.p[i + 1]; } const a = Math.atan2(z / (tarn.p.length / 2) - SKY.z, x / (tarn.p.length / 2) - SKY.x), v = (a / (5 * D) + M72) % M72, i0 = Math.floor(v), R = SKY.rim[i0] + (SKY.rim[(i0 + 1) % M72] - SKY.rim[i0]) * (v - i0) + 1.8;
  const W = 32, H = 64, px = new Uint8Array(W * H * 4); for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const s = hash(i, 5), run = (j / H + hash(i, 6)) % 1, k = (j * W + i) * 4; px[k] = px[k + 1] = px[k + 2] = 255; px[k + 3] = 255 * Math.min(1, 0.25 + 0.75 * (run < 0.35 + 0.6 * s ? 1 - run * 0.8 : 0)); }
  const tex = new THREE.DataTexture(px, W, H); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const p = [], c = [], uv = [], ix = [], ca = Math.cos(a), sa = Math.sin(a), LONG = 120, N = 14;
  for (const [out, wide, turn] of [[0, 5, 0], [0.9, 3.4, 0.25], [1.6, 2.2, -0.3]]) { const at = p.length / 3;
    for (let j = 0; j <= N; j++) for (const e of [-1, 0, 1]) { const k = j / N, y = -4.6 - LONG * k * (0.35 + 0.65 * k), r = R + out + 5 * Math.sqrt(k) + 3 * k * (e ? 0 : 1), u = e * wide * (0.5 + 1.5 * k) + turn * 8 * k;
      p.push(SKY.x + ca * r - sa * u, SKY.y + y, SKY.z + sa * r + ca * u); c.push(1, 1, 1, (1 - k) ** 1.2 * (e ? 0.55 : 0.95) * Math.min(1, 0.4 + k * 8)); uv.push(e * 0.5 + turn, y / 34); }
    for (let j = 0; j < N; j++) for (const e of [0, 1]) { const q = at + j * 3 + e; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: 0x4a5560 })); m.userData.slide = t => { tex.offset.y = t * 0.45 % 1; }; return m;
}
function brass() {                                                                      // the valve, a tire's own, as tall as a church, on a round of steps
  const K = new Kit(12);
  K.lathe([[7.2, -1], [7.2, 0.25], [6.4, 0.25], [6.4, 0.55], [5.6, 0.55], [5.6, 0.85], [0, 0.85]], 24, 0xbdb5a4);
  K.lathe([[4.4, 0.85], [4.4, 3.4], [3.9, 3.9], [2.9, 3.9]], 6, DARK);                                      // the nut
  for (let i = 0; i < 26; i++) K.lathe([[2.5, 0], [2.85, 0.35], [2.5, 0.7]], 20, i % 2 ? BRASS : PALE, 0, 3.9 + i * 0.7, 0);   // its thread
  K.lathe([[2.5, 22.1], [2.7, 22.5], [2.7, 23.3], [1.5, 24], [1.5, 28.4], [1.1, 28.8], [1.1, 30]], 20, PALE);
  K.lathe([[1.1, 30], [2, 30.2], [2.1, 32.6], [1.6, 33.2], [0.7, 33.4], [0.7, 34], [0, 34]], 14, BRASS);    // the little nut that lets the air by
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; K.rod([Math.sin(a) * 2.06, 30.4, Math.cos(a) * 2.06], [Math.sin(a) * 2.14, 32.5, Math.cos(a) * 2.14], 0.1, DARK); }
  const m = K.finish(); m.position.set(VALVE.x, SKY.y, VALVE.z); return m;
}
function gate(g) {                                                                      // a rim on its edge, hollow as a real one, with its joint, its holes and a board under it
  const K = new Kit(5), N = 64, ring = [[RIM + 0.4, -1.5], [RIM + 2.4, -1.9], [RIM + 3.4, -1], [RIM + 3.4, 1], [RIM + 2.4, 1.9], [RIM + 0.4, 1.5]];
  const P = ([r, z], i) => { const a = i / N * 6.283185; return [Math.sin(a) * r, Math.cos(a) * r, z]; };
  for (let i = 0; i < N; i++) ring.forEach((q, j) => { const w = ring[(j + 1) % 6]; K.face([P(q, i), P(w, i), P(w, i + 1), P(q, i + 1)], j === 5 ? DARK : j === 0 || j === 4 ? PALE : BRASS); });
  for (let i = 0; i < 32; i++) { const a = (i + 0.5) / 32 * 6.283; K.in(Math.sin(a) * (RIM + 0.36), Math.cos(a) * (RIM + 0.36), 0, 0, () => K.rod([0, 0, 0], [-Math.sin(a) * 1.1, -Math.cos(a) * 1.1, 0], 0.22, STEEL, 6)); }
  for (const s of [0, Math.PI]) K.in(0, -RIM - 7, 0, s, () => { K.in(0, 0, 0.32, 0, () => K.sign(g.n.toUpperCase(), 13, 3.6, { bg: 0x24435a })); });
  K.box(-6.8, -RIM - 9.1, -0.28, 6.8, -RIM - 4.9, 0.28, DARK); for (const x of [-5, 5]) K.rod([x, -RIM - 5, 0], [x * 0.9, -Math.sqrt((RIM + 3) ** 2 - x * x), 0], 0.16, STEEL);
  for (const x of [-1, 1]) K.lamp([1, 0.8, 0.45], () => K.ball(0.9, x * (RIM + 4.4), 0, 0, 0xffe2a0));
  const m = K.finish(); m.position.set(g.x, GATE_Y, g.z); m.rotation.y = Math.PI / 2 - g.a * D; return m;
}

export function buildSkytown({ water }) {
  if (!SKY) return null;
  const group = new THREE.Group(), far = m => { m.userData.far = true; m.matrixAutoUpdate = false; m.updateMatrix(); group.add(m); return m; };
  const fall = spill(); if (fall) far(fall);
  far(hanging()); far(brass()); GATES.forEach(g => far(gate(g)));
  // The sea goes on beneath it, where the map has a hole the shape of the town.
  const hole = new THREE.Shape(SKY.rim.map((r, i) => new THREE.Vector2(SKY.x + Math.cos(i * 5 * D) * (r + 9), SKY.z + Math.sin(i * 5 * D) * (r + 9)))), sheet = new THREE.ShapeGeometry(hole).rotateX(Math.PI / 2);
  const under = far(new THREE.Mesh(sheet, water)); under.position.y = SKY.sea - 0.14; under.updateMatrix();
  const bed = far(new THREE.Mesh(sheet, new THREE.MeshLambertMaterial({ color: 0x2f4d57, side: THREE.DoubleSide }))); bed.position.y = SKY.sea - 9; bed.updateMatrix();

  // The storm: puffs in a ring that goes round, heaped three deep, dark below and white above. A gate's way through is kept by whatever comes to it lifting aside; shut, its own puffs swell to fill it.
  const RING = 400, FILL = 9, puff = (() => {                                             // one heap: a big round with four smaller ones up and down its sides, flat underneath
    const p = []; for (const [x, y, z, r, d] of [[0, 0, 0, 1, 1], [0.85, -0.12, 0.2, 0.62, 0], [-0.8, -0.05, -0.25, 0.7, 0], [0.1, 0.5, 0.6, 0.6, 0], [-0.25, 0.42, -0.7, 0.62, 0]]) { const g = new THREE.IcosahedronGeometry(r, d).attributes.position; for (let i = 0; i < g.count; i++) p.push(g.getX(i) + x, Math.max(-0.62, g.getY(i) + y), g.getZ(i) + z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })(), n = RING + FILL * 4, mat = new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0xbfd4ff, emissiveIntensity: 0.08 });
  { const pos = puff.attributes.position, c = []; for (let i = 0; i < pos.count; i++) { const f = i - i % 3, y = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3, k = 0.7 + 0.3 * Math.min(1, Math.max(0, y * 0.7 + 0.55)); c.push(k * 0.97, k * 0.985, Math.min(1, k * 1.03)); } puff.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); mat.vertexColors = true; }
  // The card moves them, every one in every frame: they went by the processor an eighth at a time from far off, and the storm was seen to go round in steps (Finn, 2026-12-30: "super slow frame rate"). What each puff is
  // stands in the sixteen numbers of its own matrix, set once, and `puffs()` makes the matrix of them: [where round the ring, how far out, how high, how big], [how fast, its turn, its bob, -1], or in a gate [where round it, how far from its middle, -, -], [-, -, -, which gate].
  const flow = { puffT: { value: 0 }, puffOut: { value: 1 }, puffOpen: { value: new THREE.Vector4(1, 1, 1, 1) } }, f = x => x.toFixed(5);
  mat.onBeforeCompile = function (s, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, r);                            // sky.js gives every material the light there
    Object.assign(s.uniforms, flow);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float puffT, puffOut; uniform vec4 puffOpen;
      const vec3 SKYTOWN = vec3( ${f(SKY.x)}, ${f(GATE_Y)}, ${f(SKY.z)} );
      const vec4 GATE_A = vec4( ${GATES.map(g => f(g.a * D)).join(', ')} );
      mat4 puffs() {
        vec4 P = instanceMatrix[ 0 ], Q = instanceMatrix[ 1 ];
        if ( Q.w > - 0.5 ) {
          int j = int( Q.w + 0.5 ); float open = puffOpen[ j ], k = max( 0.001, ( 1.0 - open ) * 13.0 ), w = P.x + puffT * 0.05, d = P.y * ( 1.0 + open * 1.6 ), c = cos( GATE_A[ j ] ), s = sin( GATE_A[ j ] );
          return mat4( k, 0.0, 0.0, 0.0, 0.0, k * 0.85, 0.0, 0.0, 0.0, 0.0, k, 0.0, SKYTOWN + vec3( c * ${f(STORM.r)} - s * cos( w ) * d, sin( w ) * d, s * ${f(STORM.r)} + c * cos( w ) * d ), 1.0 );
        }
        float a = P.x + puffT * 0.011 * Q.x, y = P.z + 3.0 * sin( puffT * 0.3 + Q.z ), k = P.w;
        for ( int j = 0; j < 4; j ++ ) {
          float d = ( mod( a - GATE_A[ j ] + PI, PI2 ) - PI ) * P.y, h = y - SKYTOWN.y, off = length( vec2( d, h ) ), want = ${f(RIM + 5)} + k + 12.0;
          if ( off < want ) { k *= 1.0 - 0.55 * min( 1.0, ( want - off ) / 24.0 ); float need = ${f(RIM + 5)} + k - off; if ( need > 0.0 ) y += ( h < 0.0 ? - 1.1 : 1.1 ) * need; }
        }
        float e = a * 3.0 + Q.y, c = cos( e ) * k, s = sin( e ) * k;
        return mat4( c, 0.0, - s, 0.0, 0.0, k * 0.8, 0.0, 0.0, s, 0.0, c, 0.0, SKYTOWN.x + cos( a ) * P.y * puffOut, y, SKYTOWN.z + sin( a ) * P.y * puffOut, 1.0 );
      }
      mat4 puffAt;
      #define instanceMatrix puffAt`).replace('void main() {', 'void main() {\npuffAt = puffs();');
  };
  mat.customProgramCacheKey = () => 'skytown-storm';
  const cloud = new THREE.InstancedMesh(puff, mat, n), put = (i, eight) => cloud.instanceMatrix.array.set(eight, i * 16), tint = new THREE.Color(), T = Math.PI * 2;
  cloud.frustumCulled = false; cloud.userData.far = true; group.add(cloud);
  for (let i = 0; i < RING; i++) {
    const up = hash(i, 3), y = STORM.low + 22 + (STORM.high - STORM.low - 44) * up ** 1.15;
    put(i, [(i + hash(i, 1)) / RING * 6.283185 * 3, STORM.r + (hash(i, 2) - 0.5) * STORM.wide * (0.62 + 0.3 * Math.sin(up * 3)), y, 20 + 16 * hash(i, 4) * (1.15 - up * 0.5), 0.85 + 0.3 * hash(i, 5), i % T, i % T, -1]); cloud.setColorAt(i, tint.setHSL(0.6, 0.16, 0.78 + 0.22 * up));
  }
  GATES.forEach((g, j) => { for (let i = 0; i < FILL; i++) { put(RING + j * FILL + i, [i ? (i - 1) / 8 * 6.283 : 0, i ? 13 : 0, 0, 0, 0, 0, 0, j]); cloud.setColorAt(RING + j * FILL + i, tint.setHSL(0.6, 0.14, 0.82)); } });
  let flash = 0, next = 6, then = -1;
  return { group, frame(t, near) {
    const dt = then < 0 ? 0 : Math.min(0.1, Math.max(0, t - then)); then = t; stepGates(dt);
    if (!near) return;
    fall?.userData.slide(t);
    flow.puffT.value = t; flow.puffOut.value = STORM.out; flow.puffOpen.value.fromArray(GATES.map(g => g.open));
    if (t > next) { flash = 1; next = t + 9 + 14 * hash(Math.floor(t), 1); } flash = Math.max(0, flash - dt * 1.6); mat.emissiveIntensity = 0.08 + 0.3 * flash * flash;   // sheet lightning, soft, seldom
  } };
}
