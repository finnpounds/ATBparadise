// The island drawn: land, underside, water, grass, trees, islets, ruins, the Works, the land far below and the other islands far off.
// What is paved is a picture (one dot a 2 m square) that the ground, the grass and the flowers all read, so a wave of green is only that picture changing.
import * as THREE from 'three';
import { mergeGeometries } from './lib/merge.js';
import { LIGHT } from './lib/sky.js';
import { FORMS } from './lib/treeshapes.js';
import { rockShape } from './lib/looks.js';
import * as I from './isle.js';

const { HALF, CELL, N, W, H, clamp, mix, smooth, noise, dice } = I, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const lambert = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
// A shape in one colour, its colour on its corners, ready to be merged with others.
export function painted(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1)));
  const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export const merged = (list, mat = PAINT) => { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; return m; };
export const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

// ---- The paving picture ---- red: paved; green: grown back; blue: the edge of a wave going over.
const bytes = new Uint8Array(W * W * 4), grown = new Float32Array(W * W), shine = new Float32Array(W * W);
const paveTex = new THREE.DataTexture(bytes, W, W); paveTex.magFilter = paveTex.minFilter = THREE.LinearFilter;
const landData = new Float32Array(W * W * 2);                    // height, and how well grass grows
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * W + i, [sx, sz] = I.slopeAt(x, z), y = H[k];
  landData[k * 2] = y;
  landData[k * 2 + 1] = I.onIsle(x, z, 2.5) && I.onIsle(x + 2, z, 2.5) && I.onIsle(x, z + 2, 2.5) ? smooth(0.75, 0.45, Math.hypot(sx, sz)) * smooth(1.7, 3, I.toTrack(x, z)[0]) * smooth(I.POND.y + 0.1, I.POND.y + 0.9, y) : 0;
}
const landTex = new THREE.DataTexture(landData, W, W, THREE.RGFormat, THREE.FloatType); landTex.needsUpdate = true;
const U = { paveTex: { value: paveTex }, landTex: { value: landTex }, you: { value: V() }, eye: { value: V() }, clock: { value: 0 } };
let dirty = true; const waves = [];
export const pave = {
  waves,
  // Green again, spreading from (x, z) out to r metres.
  bloom(x, z, r, speed = 16) { waves.push({ x, z, r: 0, to: r, speed }); },
  lay(x, z, r) { each(x, z, r, (k, d) => { const p = smooth(r, r * 0.5, d); if (p > I.paved[k]) { I.paved[k] = p; dirty = true; } }); },
  update(dt) {
    for (const w of waves) {
      const was = w.r; w.r = Math.min(w.to, w.r + w.speed * dt);
      each(w.x, w.z, w.r + 2, (k, d) => { if (d < w.r && I.paved[k] > 0.01) { I.paved[k] = 0; grown[k] = 1; } if (d >= was - 1 && d < w.r) { shine[k] = 1; grown[k] = Math.max(grown[k], d < w.to - 3 ? 1 : 0.5); } });
      dirty = true; w.done = w.r >= w.to;
    }
    for (let i = waves.length; i--;) if (waves[i].done) waves.splice(i, 1);
    if (!dirty && !glowing) return; glowing = false; const fade = Math.exp(-2.2 * dt);
    for (let k = 0, q = 0; k < W * W; k++, q += 4) { if (shine[k]) { shine[k] = shine[k] < 0.02 ? 0 : shine[k] * fade; glowing = true; } bytes[q] = I.paved[k] * 255; bytes[q + 1] = grown[k] * 255; bytes[q + 2] = shine[k] * 255; bytes[q + 3] = 255; }
    paveTex.needsUpdate = true; dirty = false;
  },
};
let glowing = false;
function each(x, z, r, f) {
  const i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(N, Math.ceil((x + r + HALF) / CELL)), j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(N, Math.ceil((z + r + HALF) / CELL));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z); if (d < r) f(j * W + i, d); }
}
const PAVED = `uniform sampler2D paveTex;\nvec4 paveAt( vec2 p ) { return texture2D( paveTex, ( ( p + ${HALF.toFixed(1)} ) / ${CELL.toFixed(1)} + 0.5 ) / ${W.toFixed(1)} ); }\n`;

function land() {
  const pos = new Float32Array(W * W * 3), col = new Float32Array(W * W * 3), idx = [], c = new THREE.Color(), g1 = new THREE.Color(0x7fae3f), g2 = new THREE.Color(0x5b9440), g3 = new THREE.Color(0xb3b44c), dirt = new THREE.Color(0xc09a62), sand = new THREE.Color(0xcbb27c);
  const isIn = new Uint8Array(W * W);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) isIn[j * W + i] = I.onIsle(i * CELL - HALF, j * CELL - HALF) ? 1 : 0;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; let x = i * CELL - HALF, z = j * CELL - HALF;
    if (!isIn[k]) { const a = Math.atan2(z, x), R = I.rimAt(a); if (Math.hypot(x, z) < R + 5) { x = Math.cos(a) * R; z = Math.sin(a) * R; } }    // the edge follows the rim, not the squares
    pos.set([x, H[k], z], k * 3);
    c.copy(g1).lerp(g2, smooth(-0.4, 0.5, noise(x / 28, z / 28 + 5))).lerp(g3, 0.55 * smooth(0.15, 0.8, noise(x / 19 + 40, z / 19))).multiplyScalar(0.95 + 0.08 * noise(x / 3, z / 3));
    c.lerp(dirt, smooth(2.9, 1.7, I.toTrack(x, z)[0] + 0.5 * noise(x / 4, z / 4))).lerp(sand, smooth(I.POND.y + 0.7, I.POND.y + 0.1, H[k])); c.toArray(col, k * 3);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * W + i, b = a + 1, d = a + W, e = d + 1; if (isIn[a] + isIn[b] + isIn[d] + isIn[e] === 0) continue;
    if (isIn[a] || isIn[b] || isIn[d]) idx.push(a, d, b); if (isIn[b] || isIn[d] || isIn[e]) idx.push(b, d, e);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LIGHT, { paveTex: U.paveTex });
    s.fragmentShader = PAVED + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	float landGlow;
	{
		vec2 at = vWorldLight.xz; vec4 pv = paveAt( at ); landGlow = pv.b;
		float up = dot( normal, mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) ), ragged = 0.35 * ( wlNoise( at * 0.9 ) - 0.5 );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.86, 1.13, 0.8 ), pv.g );
		vec2 slab = abs( fract( at / 6.0 ) - 0.5 ); float joint = smoothstep( 0.488, 0.494, max( slab.x, slab.y ) ), one = wlHash( floor( at / 6.0 + 0.5 ) );
		vec3 tar = mix( vec3( 0.15, 0.155, 0.175 ), vec3( 0.19, 0.19, 0.205 ), one ) * ( 1.0 - 0.45 * joint );
		diffuseColor.rgb = mix( diffuseColor.rgb, tar, smoothstep( 0.42, 0.52, pv.r + ragged ) );
		float layer = wlNoise( vec2( vWorldLight.y * 0.42, 3.0 + 0.02 * ( at.x + at.y ) ) );
		vec3 rock = mix( vec3( 0.42, 0.29, 0.2 ), vec3( 0.68, 0.5, 0.34 ), smoothstep( 0.25, 0.75, layer ) );
		diffuseColor.rgb = mix( diffuseColor.rgb, rock, smoothstep( 0.8, 0.7, up ) );
	}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += landGlow * vec3( 0.55, 0.75, 0.18 );');
  };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = true; return mesh;
}

// Rock hanging under something round. rim(a): how far out; top(a): how high its edge is.
function hanging(rim, top, deep, n, rings, seed, grass = 0x6c9c3e) {
  const rnd = dice(seed), pos = [], col = [], c = new THREE.Color(), rows = [], warm = new THREE.Color(0xa67c56), dark = new THREE.Color(0x5b4238), green = new THREE.Color(grass);
  for (let r = 0; r <= rings; r++) {
    const t = r / rings, row = []; for (let i = 0; i < n; i++) {
      const a = i / n * TAU, R = rim(a), k = r === 0 ? 0.985 : r === 1 ? 1.004 : 1.0 * (1 - t) ** 0.62 * (0.86 + 0.2 * rnd()), y = r === 0 ? top(a) - 0.05 : r === 1 ? top(a) - 0.7 : top(a) - 1 - deep * t ** 1.25 * (0.85 + 0.3 * rnd());
      row.push(r === rings ? [0, top(0) - deep * 1.1, 0] : [Math.cos(a) * R * k, y, Math.sin(a) * R * k]);
    } rows.push(row);
  }
  for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) {
    const a = rows[r][i], b = rows[r][(i + 1) % n], d = rows[r + 1][i], e = rows[r + 1][(i + 1) % n]; const shade = 0.88 + 0.24 * rnd();
    for (const tri of [[a, b, d], [b, e, d]]) { for (const p of tri) pos.push(...p); if (r === 0) c.copy(green); else c.copy(warm).lerp(dark, clamp(r / rings * 1.2 + 0.25 * noise(i / 3, r), 0, 1)); c.multiplyScalar(shade); for (let q = 0; q < 3; q++) col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export function isletShape(r, seed, big = false, n = 18) {        // its top at y 0
  const rnd = dice(seed), wob = Array.from({ length: n }, () => 0.97 + 0.07 * rnd()), rim = a => r * wob[Math.round(a / TAU * n) % n], under = hanging(rim, () => 0, r * 1.35, n, big ? 6 : 4, seed), pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) for (const [k0, k1] of [[0, 0.5], [0.5, 0.99]]) {
    const at = (j, k) => { const a = (j % n) / n * TAU; return [Math.cos(a) * rim(a) * k, 0, Math.sin(a) * rim(a) * k]; }, q = [at(i, k0), at(i + 1, k0), at(i, k1), at(i + 1, k1)];
    for (const t of k0 ? [[0, 1, 2], [1, 3, 2]] : [[0, 3, 2]]) { c.set(0x7aa93e).lerp(new THREE.Color(0xa3b04a), rnd() * 0.6); for (const v of t) { pos.push(...q[v]); col.push(c.r, c.g, c.b); } }
  }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.computeVertexNormals();
  return mergeGeometries([top, under]);
}

// ---- Grass and flowers ---- a square patch of blades that goes along with the eye: each blade keeps to its own spot, over and over every `span` metres.
function patch(shape, count, span, flowers, seed) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), rnd = dice(seed);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LIGHT, U);
    s.vertexShader = PAVED + `uniform sampler2D landTex; uniform vec3 you, eye; uniform float clock;
#define SPAN ${span.toFixed(1)}
#define FLOWERS ${flowers ? 1 : 0}
vec2 landAt( vec2 p ) { vec2 u = ( p + ${HALF.toFixed(1)} ) / ${CELL.toFixed(1)}, i = floor( u ), f = u - i; ivec2 k = ivec2( i );
	if ( k.x < 0 || k.y < 0 || k.x >= ${N} || k.y >= ${N} ) return vec2( 0.0 );
	vec2 a = texelFetch( landTex, k, 0 ).rg, b = texelFetch( landTex, k + ivec2( 1, 0 ), 0 ).rg, c = texelFetch( landTex, k + ivec2( 0, 1 ), 0 ).rg, d = texelFetch( landTex, k + ivec2( 1, 1 ), 0 ).rg;
	return f.x + f.y < 1.0 ? a + f.x * ( b - a ) + f.y * ( c - a ) : d + ( 1.0 - f.x ) * ( c - d ) + ( 1.0 - f.y ) * ( b - d ); }
vec4 bladeAt;
` + s.vertexShader.replace('#include <project_vertex>', `
	{
		vec2 o = instanceMatrix[ 3 ].xz, at = o + floor( ( eye.xz - o ) / SPAN + 0.5 ) * SPAN; vec2 l = landAt( at ); vec4 pv = paveAt( at );
		float own = fract( o.x * 7.31 + o.y * 3.77 ), k = l.y * smoothstep( 0.5, 0.3, pv.r ) * smoothstep( SPAN * 0.5, SPAN * 0.36, distance( at, eye.xz ) );
		#if FLOWERS
			k *= step( own, 0.22 + 0.78 * pv.g );
		#endif
		k *= 1.0 + 0.5 * pv.b;
		vec3 p = mat3( instanceMatrix ) * transformed; float up = p.y;
		vec2 lean = wlWind.xy * ( 0.10 + 0.12 * sin( clock * 1.9 + dot( at, wlWind.xy ) * 0.35 + own * 2.0 ) ); vec2 off = at - you.xz; float d = length( off );
		lean += off / ( d + 0.01 ) * 0.9 * smoothstep( 1.3, 0.2, d ) * step( abs( you.y - l.x ), 1.0 );
		p.xz += lean * up * up * 2.2; p *= k; p.xz += at; p.y += l.x - 0.04;
		bladeAt = vec4( p, 1.0 );
		vColor.rgb *= mix( vec3( 1.0 ), vec3( 0.84, 1.12, 0.8 ), pv.g );
	}
	vec4 mvPosition = viewMatrix * bladeAt; gl_Position = projectionMatrix * mvPosition;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition = bladeAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;');   // lit as the ground is, from both sides
  };
  m.customProgramCacheKey = () => `patch${span}${!!flowers}`;
  const mesh = new THREE.InstancedMesh(shape, m, count), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    o.position.set(rnd() * span, 0, rnd() * span); o.rotation.y = rnd() * TAU; o.scale.setScalar(0.7 + 0.6 * rnd()); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    if (flowers) c.set(flowers[Math.floor(rnd() * flowers.length)]); else c.setRGB(0.9 + 0.25 * rnd(), 0.95 + 0.12 * rnd(), 0.8 + 0.2 * rnd()); mesh.setColorAt(i, c);
  }
  mesh.frustumCulled = false; mesh.receiveShadow = true; return mesh;
}
function bladeShape() {
  const pos = [], col = [], nor = [], rnd = dice(5), low = new THREE.Color(0x5f9238), tip = new THREE.Color(0xa9c653);
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU, x = (rnd() - 0.5) * 0.55, z = (rnd() - 0.5) * 0.55, h = 0.3 + 0.28 * rnd(), w = 0.05, l = 0.14 * rnd(); for (const [p, y, c] of [[-w, 0, low], [w, 0, low], [0, h, tip]]) { pos.push(x + Math.cos(a) * p - Math.sin(a) * (y ? l : 0), y, z + Math.sin(a) * p + Math.cos(a) * (y ? l : 0)); col.push(c.r, c.g, c.b); nor.push(0, 1, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
function flowerShape() {
  const pos = [], nor = [], col = []; const tri = (a, b, c, k) => { for (const p of [a, b, c]) { pos.push(...p); nor.push(0, 1, 0); col.push(...k); } };
  for (const [x, z, h] of [[0, 0, 0.46], [0.22, 0.1, 0.36], [-0.12, 0.2, 0.4]]) {
    tri([x - 0.012, 0, z], [x + 0.012, 0, z], [x, h, z], [0.25, 0.42, 0.12]);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = a + 0.95; tri([x, h, z], [x + Math.cos(a) * 0.1, h + 0.045, z + Math.sin(a) * 0.1], [x + Math.cos(b) * 0.1, h + 0.045, z + Math.sin(b) * 0.1], i % 2 ? [1, 1, 1] : [0.88, 0.88, 0.88]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

// ---- Trees ----
const CROWNS = { round0: [0x6fa03a, 0x86ac3c, 0x5c9440], round1: [0x7ba43a, 0xa0ae3e, 0x659a44], oak: [0x5e8f38, 0x769e3c, 0x8da33c], birch: [0xa9bd49, 0xc9bb45, 0x93b548], spruce0: [0x3f7a4c, 0x4b8450, 0x37704f] };
const BARK = { round0: 0x7a5a40, round1: 0x7a5a40, oak: 0x6d5340, birch: 0xe9e4d8, spruce0: 0x6f4d38 };
function forest(scene) {
  const o = new THREE.Object3D(), c = new THREE.Color(), late = [];
  for (const kind in CROWNS) {
    const list = I.trees.filter(t => t.kind === kind); if (!list.length) continue;
    const [trunk, crown] = FORMS[kind](), tm = new THREE.MeshLambertMaterial({ color: BARK[kind], vertexColors: true, flatShading: true }), cm = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); cm.defines = { LEAFY: '', WL_TREE: '', WL_SWAY: '' }; tm.defines = { WL_TREE: '', WL_SWAY: '' };
    crown.computeBoundingBox(); const box = crown.boundingBox;
    const a = new THREE.InstancedMesh(trunk, tm, list.length), b = new THREE.InstancedMesh(crown, cm, list.length);
    list.forEach((t, i) => { t.at = [a, b, i]; t.top = (box.min.y + box.max.y) / 2; t.tall = (box.max.y - box.min.y) / 2; t.broad = Math.max(box.max.x, box.max.z) * 0.8; place(t, t.late ? 0.0001 : 1, o); b.setColorAt(i, c.set(CROWNS[kind][Math.floor(t.hue * 3)]).multiplyScalar(1.05)); if (t.late) late.push(t); });
    for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  }
  // A crown between you and the camera folds away while it is there.
  const shy = new Set(), fold = (t, s) => { const [, b, i] = t.at, k = t.k, y = t.top * k; o.position.set(t.x, t.y - 0.1 + y * (1 - s), t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(Math.max(0.0001, k * s)); o.updateMatrix(); b.setMatrixAt(i, o.matrix); b.instanceMatrix.needsUpdate = true; };
  const stumps = I.trees.filter(t => t.late), g = mergeGeometries([painted(new THREE.CylinderGeometry(0.3, 0.42, 0.5, 8), 0x6b5340, 0, 0.25), painted(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 8), 0xd9b988, 0, 0.5)]), sm = new THREE.InstancedMesh(g, PAINT, stumps.length);
  stumps.forEach((t, i) => { o.position.set(t.x, t.y, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.k); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); }); sm.castShadow = true; sm.frustumCulled = false; scene.add(sm);
  return { update(dt, eye, you) {
    const dx = you.x - eye.x, dy = you.y + 1.2 - eye.y, dz = you.z - eye.z;
    if (dx * dx + dy * dy + dz * dz < 400) for (const t of I.trees) {
      const ax = t.x - eye.x, az = t.z - eye.z; if (ax * ax + az * az > 200 || t.late && !(t.grow >= 1)) continue; const ay = t.y + t.top * t.k - eye.y, wide = t.broad * t.k, tall = t.tall * t.k;
      if ([0, 0.3, 0.6, 0.85].some(u => Math.hypot(dx * u - ax, dz * u - az) < wide && Math.abs(dy * u - ay) < tall + 0.4)) { t.hide = 0.25; shy.add(t); }
    }
    for (const t of shy) { t.hide -= dt; const s = t.fold ?? 1; t.fold = t.hide > 0 ? Math.max(0, s - dt * 8) : Math.min(1, s + dt * 4); fold(t, t.fold); if (t.fold >= 1 && t.hide <= 0) shy.delete(t); }
    for (const t of late) { if (t.grow === undefined) { if (I.pavedAt(t.x, t.z) > 0.2) continue; t.grow = -0.4 * t.hue; t.solid.off = false; } if (t.grow >= 1) continue;
      t.grow = Math.min(1, t.grow + dt * 0.8); const g = Math.max(0, t.grow); place(t, Math.max(0.0001, 1 - Math.cos(g * 7) * Math.exp(-4.5 * g) * (1 - g)), o); }
  } };
}
function place(t, k, o) { o.position.set(t.x, t.y - 0.1, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(t.k * k); o.updateMatrix(); for (const m of t.at.slice(0, 2)) { m.setMatrixAt(t.at[2], o.matrix); m.instanceMatrix.needsUpdate = true; } }

function ruinsAndWorks(scene) {
  const stone = [0xd8cbb0, 0xcbbb9c, 0xe2d8c2], L = [], rnd = dice(77);
  for (const s of I.ruins) {                                      // courses of stone, one or two missing at the top
    const h = s.y1 - s.y0, rows = Math.max(1, Math.round(h / 1.1));
    for (let r = 0; r < rows; r++) { const k = s.hd > 3 ? 7 : 1; for (let i = 0; i < k; i++) { const b = new THREE.BoxGeometry(s.hw * 2 * (0.97 + 0.08 * rnd()), h / rows * 0.97, s.hd * 2 / k * 0.97), z = (i - (k - 1) / 2) * s.hd * 2 / k; L.push(painted(b, stone[Math.floor(rnd() * 3)], s.x + z * s.sin, s.y0 + (r + 0.5) * h / rows, s.z + z * s.cos, s.rot)); } }
    L.push(painted(new THREE.BoxGeometry(s.hw * 2.3, 0.22, s.hd * 2.04), 0x86a24a, s.x, s.y1 - 0.09, s.z, s.rot));
  }
  scene.add(merged(L));
  const G = [], tint = [0x565d68, 0x6b7480, 0xe8892b], { x, z, y } = I.WORKS;
  for (const s of I.works) {
    const h = s.y1 - s.y0; G.push(painted(new THREE.BoxGeometry(s.hw * 2, h, s.hd * 2), tint[s.tint], s.x, s.y0 + h / 2, s.z));
    G.push(painted(new THREE.BoxGeometry(s.hw * 2.06, 0.5, s.hd * 2.06), s.tint === 2 ? 0xf6c04a : 0xe8892b, s.x, s.y1 - 0.35, s.z));
    if (s.tint < 2) for (let i = -2; i <= 2; i++) for (const q of [0, 1]) if (s.y1 - y > 8) G.push(painted(new THREE.BoxGeometry(s.hw * 0.24, 0.8, 0.15), 0xffd98a, s.x + i * s.hw * 0.37, y + 4.4 + q * 2.1, s.z + s.hd + 0.03));
  }
  for (let i = 0; i < 9; i++) G.push(painted(new THREE.BoxGeometry(0.62, 0.62, 0.1), i % 2 ? 0x24262b : 0xf6c04a, x + (i - 4) * 1.05, y + 2.9, z + 9.25, 0, 0, 0.7));
  for (const s of I.WORKS.stacks) { G.push(painted(new THREE.CylinderGeometry(s.r * 0.82, s.r, s.y1 - s.y0, 10), 0x7b828c, s.x, (s.y0 + s.y1) / 2, s.z)); for (const k of [0.7, 0.86]) G.push(painted(new THREE.CylinderGeometry(s.r * 0.94, s.r * 0.98, 1.6, 10), 0xd8512f, s.x, mix(s.y0, s.y1, k), s.z)); }
  scene.add(merged(G));
}

function below(scene) {                                          // the country they float over, 330 m down
  const n = 90, size = 9000, g = new THREE.PlaneGeometry(size, size, n, n).toNonIndexed(); g.rotateX(-Math.PI / 2); g.deleteAttribute('uv'); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const high = (x, z) => { const r = Math.hypot(x, z); return -330 + 60 * noise(x / 700, z / 700) + 22 * noise(x / 240, z / 240) + 420 * smooth(1700, 4000, r) * Math.max(0, 0.35 + noise(x / 900 + 5, z / 900)); };
  for (let i = 0; i < p.count; i++) p.setY(i, high(p.getX(i), p.getZ(i)));
  const water = -352; for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (y < water) for (let q = 0; q < 3; q++) p.setY(i + q, Math.max(p.getY(i + q), water - 1));
    c.set(y < water ? 0x3f8fa8 : y > 20 ? 0xe9e6df : y > -120 ? 0x8d8a76 : [0x7da04a, 0x5f8d45, 0xa8a852, 0x4f7f45, 0x93ab50][Math.floor((noise(Math.floor(x / 160) * 3.1, Math.floor(z / 160) * 5.7) * 0.5 + 0.5) * 4.99)]); for (let q = 0; q < 3; q++) c.toArray(col, (i + q) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, PAINT); m.matrixAutoUpdate = false; scene.add(m);
  // The other islands, for another day.
  const L = [], rnd = dice(12); for (const [a, d, y, r] of [[-1.9, 900, 90, 120], [-1.2, 1500, 240, 190], [-0.35, 1100, 20, 130], [0.5, 1700, 160, 220], [1.4, 1000, -60, 110], [2.3, 1400, 120, 170], [3.0, 850, 30, 90], [-2.5, 1900, 300, 260]]) {
    const x = Math.cos(a) * d, z = Math.sin(a) * d; L.push(isletShape(r, Math.floor(d), true, 26).translate(x, y, z)); for (let i = 0; i < 3; i++) { const q = r * (0.22 + 0.25 * rnd()), b = rnd() * TAU; L.push(painted(new THREE.ConeGeometry(q, q * 1.5, 7), i ? 0x6f9a48 : 0xa58a6c, x + Math.cos(b) * r * 0.4, y + q * 0.7, z + Math.sin(b) * r * 0.4)); }
  }
  const far = merged(L); far.castShadow = far.receiveShadow = false; scene.add(far);
}
function puffs(scene) {                                          // clouds at the island's own height, to look down on and fly through
  const rnd = dice(31), L = [], m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fa0b4, emissiveIntensity: 0.35, flatShading: true }), group = new THREE.Group();
  for (let k = 0; k < 3; k++) { const parts = []; for (let i = 0; i < 8; i++) { const r = 9 + 13 * rnd(); parts.push(new THREE.IcosahedronGeometry(r, 1).scale(1.25, 0.62, 1).translate((i - 3.5) * 11 + 6 * rnd(), 6 * rnd() + (i % 3 === 1 ? 6 : 0), 18 * (rnd() - 0.5)).deleteAttribute('uv')); } L.push(mergeGeometries(parts)); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + rnd(), d = 290 + 520 * rnd(), c = new THREE.Mesh(L[i % 3], m); c.position.set(Math.cos(a) * d, -95 + 95 * rnd(), Math.sin(a) * d); c.rotation.y = rnd() * TAU; c.scale.setScalar(0.8 + 1.1 * rnd()); group.add(c); }
  scene.add(group); return group;
}

export function buildScenery(scene, sky, { small = false } = {}) {
  scene.add(land());
  const rimY = a => { const r = I.rimAt(a) - 1.2; return I.terrain(Math.cos(a) * r, Math.sin(a) * r); }, under = new THREE.Mesh(hanging(I.rimAt, rimY, 128, 200, 9, 3), PAINT); under.receiveShadow = true; scene.add(under);
  const its = I.isles.map((s, i) => isletShape(s.r * 1.015, 100 + i, s.big).translate(s.x, s.y1, s.z)); scene.add(merged(its));
  const grass = patch(bladeShape(), small ? 9000 : 24000, small ? 74 : 104, null, 8), flowers = patch(flowerShape(), small ? 900 : 2200, small ? 74 : 104, [0xfff6e0, 0xf7c948, 0xf08fb0, 0xb79bf0, 0xf27a5a], 9); scene.add(grass, flowers);
  const wood = forest(scene), o = new THREE.Object3D(), rocks = new THREE.InstancedMesh(rockShape(), lambert(0xa99c88), I.rocks.length);
  I.rocks.forEach((r, i) => { o.position.set(r.x, r.y, r.z); o.rotation.set(0, r.turn, 0); o.scale.setScalar(r.k); o.updateMatrix(); rocks.setMatrixAt(i, o.matrix); }); rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
  ruinsAndWorks(scene); below(scene); const clouds = puffs(scene);
  // The pond, its stream, and the fall over the edge.
  const pond = new THREE.Mesh(new THREE.CircleGeometry(I.POND.r + 7, 40).rotateX(-Math.PI / 2), sky.water); pond.position.set(I.POND.x, I.POND.y, I.POND.z); scene.add(pond);
  const ax = I.POND.x, az = I.POND.z; let ex = ax, ez = az; const l = Math.hypot(-190 - ax, 118 - az), ux = (-190 - ax) / l, uz = (118 - az) / l; while (I.onIsle(ex, ez)) { ex += ux * 0.5; ez += uz * 0.5; }
  const run = Math.hypot(ex - ax, ez - az) - I.POND.r - 5, stream = new THREE.Mesh(new THREE.PlaneGeometry(9, run + 0.6).rotateX(-Math.PI / 2), sky.water); stream.position.set(ex - ux * run / 2, I.POND.y - 0.02, ez - uz * run / 2); stream.rotation.y = Math.atan2(ux, uz); scene.add(stream);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 6, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { clock: U.clock },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; float d = 1.0 - uv.y; vec3 p = vec3( position.x * ( 7.0 + 5.0 * d ), 0.5 - 92.0 * d * d, 1.0 + 9.0 * sqrt( d ) + 1.4 * cos( position.x * 3.0 ) ); gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 ); }',
    fragmentShader: 'varying vec2 vU; uniform float clock; float h( vec2 p ) { return fract( sin( dot( p, vec2( 12.9, 78.2 ) ) ) * 43758.5 ); } void main() { float d = 1.0 - vU.y, s = h( floor( vec2( vU.x * 15.0, sqrt( d ) * 26.0 - clock * 5.0 ) ) ), e = smoothstep( 0.0, 0.12, vU.x ) * smoothstep( 1.0, 0.88, vU.x ); gl_FragColor = vec4( mix( vec3( 0.72, 0.9, 0.96 ), vec3( 1.0 ), s ), e * ( 0.62 + 0.3 * s ) * smoothstep( 1.0, 0.25, d ) ); }' }));
  fall.position.set(ex, I.POND.y, ez); fall.rotation.y = Math.atan2(ux, uz); fall.frustumCulled = false; scene.add(fall);
  // Juniper's camp.
  const C = I.CAMP, cy = I.terrain(C.x, C.z), camp = [painted(new THREE.ConeGeometry(2.1, 2.7, 4, 1), 0xe39a3c, C.x + 3.6, cy + 1.3, C.z + 1.8, 0.5), painted(new THREE.ConeGeometry(0.8, 1.7, 3, 1), 0x6b3f22, C.x + 2.6, cy + 0.83, C.z + 1.1, 1.0)];
  for (let i = 0; i < 7; i++) camp.push(painted(new THREE.IcosahedronGeometry(0.22, 0), 0x9a9184, C.x + Math.cos(i * 0.9) * 0.75, cy + 0.1, C.z + Math.sin(i * 0.9) * 0.75)); for (let i = 0; i < 3; i++) camp.push(painted(new THREE.CylinderGeometry(0.08, 0.08, 1, 5), 0x6b4a30, C.x, cy + 0.2, C.z, i * 1.05, Math.PI / 2 - 0.25));
  camp.push(painted(new THREE.CylinderGeometry(0.3, 0.3, 2.2, 7), 0x7a5a40, C.x - 1.9, cy + 0.28, C.z + 0.4, 0.3, Math.PI / 2)); scene.add(merged(camp));
  return { U, update(dt, eye, you, t) { U.clock.value = t; U.eye.value.copy(eye); U.you.value.copy(you); pave.update(dt); wood.update(dt, eye, you); clouds.rotation.y += dt * 0.0012; } };
}
