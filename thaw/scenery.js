// The little planet drawn: land, water, grass, trees, islands in the air, arches, towns, whales, and the great neighbour in the sky.
// What is poisoned is a picture (one dot a 4 m square) that the ground, the grass and the water all read, so a river running clear again is only that picture changing.
import * as THREE from 'three';
import { mergeGeometries } from '../robots/lib/merge.js';
import { LIGHT } from '../robots/lib/sky.js';
import { FORMS } from '../robots/lib/treeshapes.js';
import { rockShape } from '../robots/lib/looks.js';
import * as I from './planet.js';
import { buildWorks, collar, barge, glows, shining, SLAB } from './concrete.js';
import { buildGrown } from './grow.js';

const { HALF, CELL, N, W, H, ROUND, clamp, mix, smooth, noise, dice } = I, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, C = h => new THREE.Color(h);
// The planet is small and you can see it is: everything drawn falls away with distance. Set into three's own shaders, after sky.js has set its things there.
export const BENT = `vec4 bent( vec4 p ) { vec3 o = transpose( mat3( viewMatrix ) ) * p.xyz; float d = max( 0.0, length( o.xz ) - ${I.BEND.from.toFixed(1)} ); p.xyz -= ( cameraPosition.y < 0.0 ? - 1.0 : 1.0 ) * mat3( viewMatrix )[ 1 ] * d * d * ${I.BEND.k.toFixed(8)}; return p; }\n`;
THREE.ShaderChunk.common += `\n#ifdef WL_BEND\n${BENT}#endif`;
{ const s = 'mvPosition = modelViewMatrix * mvPosition;'; if (!THREE.ShaderChunk.project_vertex.includes(s)) throw new Error('scenery.js: three\'s project_vertex has changed'); THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(s, `${s}\n\tif ( ! isOrthographic ) { vec3 o = transpose( mat3( viewMatrix ) ) * mvPosition.xyz; float d = max( 0.0, length( o.xz ) - ${I.BEND.from.toFixed(1)} ); mvPosition.xyz -= ( cameraPosition.y < 0.0 ? - 1.0 : 1.0 ) * mat3( viewMatrix )[ 1 ] * d * d * ${I.BEND.k.toFixed(8)}; }`); }

export const NIGHT = { value: 0 };                              // 0 by day, 1 at night: lamps, fireflies, flowers and the edge of the sea all read it
export const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); PAINT.onBeforeCompile = s => { Object.assign(s.uniforms, LIGHT); shining(s); };
// A shape in one colour, its colour on its corners, ready to be merged with others. A colour may be [r, g, b], over 1 to glow a little.
export function painted(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1)));
  const c = Array.isArray(color) ? new THREE.Color(...color) : C(color), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const P = painted;
export const merged = (list, mat = PAINT) => { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; return m; };

// ---- The poison picture ---- red: black ground; green: grown back; blue: the edge of a wave going over; alpha: how high the land is, for the water.
const bytes = new Uint8Array(W * W * 4), grown = new Float32Array(W * W), shine = new Float32Array(W * W), tex = new THREE.DataTexture(bytes, W, W); tex.magFilter = tex.minFilter = THREE.LinearFilter;
const landData = new Float32Array(W * W * 2);                    // height, and how well grass grows
for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
  const x = i * CELL - HALF, z = j * CELL - HALF, k = j * W + i, [sx, sz] = I.slopeAt(x, z), y = H[k]; bytes[k * 4 + 3] = clamp((y + 14) / 20, 0, 1) * 255; landData[k * 2] = y;
  landData[k * 2 + 1] = smooth(0.8, 0.45, Math.hypot(sx, sz)) * smooth(1.2, 3.4, I.toPath(x, z)) * smooth(0.9, 2.2, y) * smooth(96, 80, y) * (I.TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.r * 0.4) || I.halls.some(h => Math.hypot(x - h.x, z - h.z) < 12) || I.onIce(x, z) !== null ? 0 : 1) * (1 - 0.85 * I.hushAt(x, 0, z)) * (1 - I.kettleAt(x, z)) * (1 - I.saltAt(x, z));
}
const landTex = new THREE.DataTexture(landData, W, W, THREE.RGFormat, THREE.FloatType); landTex.needsUpdate = true;
const U = { paveTex: { value: tex }, landTex: { value: landTex }, you: { value: V() }, eye: { value: V() }, clock: { value: 0 }, skyCol: { value: C(0x9cc4e4) }, sunCol: { value: C(0xffffff) }, night: NIGHT, lum: { value: 1 }, mirror: { value: null }, mirrorAt: { value: new THREE.Matrix4() }, mirrorOn: { value: 0 } };
let dirty = true, glowing = false; const waves = [];
export const blight = {
  // A probe has come down: black round it and down its river. quick: at once.
  spread(s) { for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i, p = I.taint(s, i * CELL - HALF, j * CELL - HALF); if (p > I.black[k]) { I.black[k] = p; grown[k] = 0; } } dirty = true; },
  // Well again, spreading from (x, z) out to r metres.
  bloom(x, z, r, speed = 30) { waves.push({ x, z, r: 0, to: r, speed }); },
  update(dt) {
    for (const w of waves) { const was = w.r; w.r = Math.min(w.to, w.r + w.speed * dt); each(w.x, w.z, w.r + 3, (k, d) => { if (d < w.r && I.black[k] > 0.01) { I.black[k] = 0; grown[k] = 1; } if (d >= was - 2 && d < w.r) shine[k] = 1; }); dirty = true; w.done = w.r >= w.to; }
    for (let i = waves.length; i--;) if (waves[i].done) waves.splice(i, 1); if (!dirty && !glowing) return; glowing = false; const fade = Math.exp(-2 * dt);
    for (let k = 0, q = 0; k < W * W; k++, q += 4) { if (shine[k]) { shine[k] = shine[k] < 0.02 ? 0 : shine[k] * fade; glowing = true; } bytes[q] = I.black[k] * 255; bytes[q + 1] = grown[k] * 255; bytes[q + 2] = shine[k] * 255; } tex.needsUpdate = true; dirty = false;
  },
};
function each(x, z, r, f) { const i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(N, Math.ceil((x + r + HALF) / CELL)), j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(N, Math.ceil((z + r + HALF) / CELL)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z); if (d < r) f(j * W + i, d); } }
const PAVED = `uniform sampler2D paveTex;\nvec4 paveAt( vec2 p ) { p = mod( p + ${(ROUND / 2).toFixed(1)}, ${ROUND.toFixed(1)} ) - ${(ROUND / 2).toFixed(1)}; return texture2D( paveTex, ( ( p + ${HALF.toFixed(1)} ) / ${CELL.toFixed(1)} + 0.5 ) / ${W.toFixed(1)} ); }\n`;

// ---- Land ---- in tiles, so what is behind you is not drawn. Each country has greens of its own.
const G = { meadow: C(0x86b944), deep: C(0x5a9a48), gold: C(0xc6c052), rose: C(0x7fb08a), mauve: C(0xb79ac0), cold: C(0x7fae9a), ice: C(0xeaf4fb), sand: C(0xf0dcae), mint: C(0x9ccf86), amber: C(0xd2b45a), path: C(0xdcc092), frost: C(0xa8dcf2), hush: C(0xa79cc4), dusk: C(0x6f6a92), lime: C(0xfbf4e6), rust: C(0xe7a568), salt: C(0xfbe6e6), rose2: C(0xf2b3c0), straw: C(0xd9c76a) };
function shade(x, z, y, c) {
  const n = noise(x / 40, z / 40 + 5), f = noise(x / 23 + 40, z / 23), west = smooth(-140, -240, x) * smooth(160, 60, z) * smooth(-300, -200, z), north = smooth(-170, -270, z), east = smooth(170, 250, x) * smooth(200, 100, z), lag = smooth(-150, -220, x) * smooth(100, 160, z);
  c.copy(G.meadow).lerp(G.deep, smooth(-0.4, 0.5, n)).lerp(G.gold, 0.5 * smooth(0.15, 0.8, f)).lerp(G.rose, 0.75 * west).lerp(G.mauve, 0.6 * west * smooth(0.0, 0.6, f)).lerp(G.cold, 0.7 * north).lerp(G.amber, 0.55 * east * smooth(-0.5, 0.5, n)).lerp(G.mint, 0.7 * lag).lerp(G.ice, smooth(64, 88, y + 12 * f));
  const H = smooth(I.HUSH.r + 6, I.HUSH.r - 18, Math.hypot(x - I.HUSH.x, z - I.HUSH.z) + 8 * n), R = smooth(I.REEDS.r + 6, I.REEDS.r - 20, Math.hypot(x - I.REEDS.x, z - I.REEDS.z) + 8 * n); c.lerp(G.hush, 0.9 * H).lerp(G.dusk, 0.7 * H * smooth(0.0, 0.5, f)).lerp(G.straw, 0.75 * R); { const q = I.kettleAt(x, z), s = I.saltAt(x, z); if (s > 0.5) return c.copy(G.salt).lerp(G.rose2, 0.45 * smooth(0.0, 0.7, n) + 0.25 * smooth(0.2, 0.8, f)); if (q) c.lerp(G.lime, q).lerp(G.rust, 0.6 * q * smooth(0.15, 0.7, noise(x / 9, z / 9 + y / 7))); } const k = I.onIce(x, z); if (k !== null) return c.copy(G.frost).lerp(G.ice, 0.3 + 0.3 * noise(x / 3, z / 9)).multiplyScalar(k % 9 < 1.2 ? 0.86 : 1);
  return c.lerp(G.path, 0.9 * smooth(2.8, 1.6, I.toPath(x, z) + 0.5 * noise(x / 4, z / 4)) * smooth(0.5, 1.5, y)).lerp(G.sand, smooth(2.6, 1.3, y)).multiplyScalar(0.96 + 0.07 * noise(x / 5, z / 5));
}
function landMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LIGHT, { paveTex: U.paveTex, clock: U.clock });
    s.fragmentShader = PAVED + 'uniform float clock;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	if ( cameraPosition.y < 0.0 && vWorldLight.y < 0.0 ) discard;   // the picture in the water: nothing from under it
	vec3 landGlow = vec3( 0.0 );
	{
		vec2 at = vWorldLight.xz; vec4 pv = paveAt( at ); float up = dot( normal, mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.86, 1.16, 0.8 ), pv.g );
		float layer = wlNoise( vec2( vWorldLight.y * 0.32, 3.0 + 0.015 * ( at.x + at.y ) ) ), fine = wlNoise( vec2( vWorldLight.y * 1.1, 9.0 ) );
		vec3 rock = mix( mix( vec3( 0.62, 0.36, 0.3 ), vec3( 0.92, 0.72, 0.54 ), smoothstep( 0.25, 0.75, layer ) ), vec3( 0.7, 0.55, 0.62 ), 0.5 * fine );
		diffuseColor.rgb = mix( diffuseColor.rgb, rock, smoothstep( 0.82, 0.7, up ) * smoothstep( 1.3, 1.16, vColor.b / max( vColor.r, 0.02 ) ) * smoothstep( ${(I.KETTLE.r - 8).toFixed(1)}, ${(I.KETTLE.r + 4).toFixed(1)}, distance( mod( at + 700.0, 1400.0 ) - 700.0, vec2( ${I.KETTLE.x.toFixed(1)}, ${I.KETTLE.z.toFixed(1)} ) ) ) );   // ice is ice however steep, and so is the Kettle's white stone
		float edge = pv.r + 0.35 * ( wlNoise( at * 0.35 ) - 0.5 ), ink = smoothstep( 0.4, 0.55, edge ), vein = abs( wlNoise( at * 0.16 ) - 0.5 );
		diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.035, 0.03, 0.045 ), vec3( 0.1, 0.085, 0.11 ), wlNoise( at * 0.6 ) ), ink );
		landGlow = pv.b * vec3( 0.5, 0.75, 0.3 ) + smoothstep( 0.028, 0.0, vein ) * ink * ( 0.6 + 0.4 * sin( clock * 1.7 + at.x * 0.1 ) ) * vec3( 0.8, 0.2, 0.04 );
	}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += landGlow;');
  }; return m;
}
function land(scene) {
  const T = 40, mat = landMaterial(), tiles = [], c = new THREE.Color();
  for (let tj = 0; tj < N; tj += T) for (let ti = 0; ti < N; ti += T) {
    const n = T + 1, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx = []; let top = -99;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (ti + i) * CELL - HALF, z = (tj + j) * CELL - HALF, k = j * n + i, y = H[(tj + j) * W + ti + i]; top = Math.max(top, y); pos.set([x, y, z], k * 3); shade(x, z, y, c).toArray(col, k * 3); }
    if (top <= I.DEEP + 0.5) continue; for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const a = j * n + i, b = a + 1, d = a + n, e = d + 1; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = m.castShadow = true; m.userData.at = [(ti + T / 2) * CELL - HALF, (tj + T / 2) * CELL - HALF]; m.frustumCulled = false; tiles.push(m); scene.add(m);
  }
  return tiles;
}

// ---- Water ---- one sheet that goes along with the eye. Its color comes of how deep it is, and it goes black where the ground has.
function water() {
  const pos = [], idx = [], R = [0, 6, 14, 26, 44, 70, 105, 150, 210, 280, 360, 460, 580, 720, 900, 1150, 1500, 2100], S = 56; R.forEach((r, i) => { for (let k = 0; k < S; k++) { const a = k / S * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i) { const p = (i - 1) * S + k, q = (i - 1) * S + (k + 1) % S; idx.push(p, q, p + S, q, q + S, p + S); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LIGHT, { paveTex: U.paveTex, clock: U.clock, skyCol: U.skyCol, sunCol: U.sunCol, lum: U.lum, night: NIGHT, you: U.you, mirror: U.mirror, mirrorAt: U.mirrorAt, mirrorOn: U.mirrorOn });
    s.fragmentShader = PAVED + 'uniform float clock, lum, night, mirrorOn; uniform vec3 skyCol, sunCol, you; uniform sampler2D mirror; uniform mat4 mirrorAt;\n' + s.fragmentShader.replace('#include <color_fragment>', `
	{
		vec2 at = vWorldLight.xz; vec4 pv = paveAt( at ); vec3 eye = cameraPosition - vWorldLight; float far = length( eye ); eye /= far;
		float deep = 14.0 - pv.a * 20.0, t = clock * 0.5, calm = 1.0 / ( 1.0 + far * 0.012 );
		vec2 a = at * 0.22 + vec2( t, t * 0.7 ), b = at * 0.61 - vec2( t * 1.3, t * 0.4 ); float e = 0.35;
		float n0 = wlNoise( a ) + 0.5 * wlNoise( b ), n1 = wlNoise( a + vec2( e, 0.0 ) ) + 0.5 * wlNoise( b + vec2( e, 0.0 ) ), n2 = wlNoise( a + vec2( 0.0, e ) ) + 0.5 * wlNoise( b + vec2( 0.0, e ) );
		vec3 up = normalize( vec3( ( n0 - n1 ) * 0.55 * calm, 1.0, ( n0 - n2 ) * 0.55 * calm ) );
		float ink = smoothstep( 0.35, 0.6, pv.r + 0.3 * ( wlNoise( at * 0.09 + t * 0.12 ) - 0.5 ) ), look = pow( 1.0 - max( dot( eye, up ), 0.0 ), 4.0 );
		vec3 sea = mix( vec3( 0.2, 0.78, 0.7 ), vec3( 0.03, 0.42, 0.58 ), smoothstep( 0.2, 4.5, deep ) ); sea = mix( sea, vec3( 0.015, 0.2, 0.42 ), smoothstep( 5.0, 13.0, deep ) ) * ( 0.9 + 0.22 * n0 );
		vec3 oil = 0.5 + 0.5 * cos( 6.283 * ( n0 * 1.1 + look * 1.5 + vec3( 0.0, 0.33, 0.67 ) ) ); sea = mix( sea, vec3( 0.012, 0.01, 0.018 ) + 0.09 * oil * ( 0.3 + look ), ink );
		sea *= mix( 0.7, 1.0, wlShade() ) * lum; vec3 seen = skyCol; float much = look * mix( 0.72, 0.4, ink );
		if ( mirrorOn > 0.0 ) { float dr = max( 0.0, distance( at, cameraPosition.xz ) - ${I.BEND.from.toFixed(1)} ); vec4 m = mirrorAt * vec4( vWorldLight + vec3( up.x * min( 9.0, 1.2 + far * 0.05 ), dr * dr * ${I.BEND.k.toFixed(8)}, up.z * min( 9.0, 1.2 + far * 0.05 ) ), 1.0 ); vec4 pic = texture2D( mirror, m.xy / m.w ); float there = pic.a * mirrorOn * smoothstep( 420.0, 260.0, far ); seen = mix( seen, pic.rgb, there ); much = mix( much, max( much, 0.16 + 0.62 * pow( 1.0 - max( dot( eye, up ), 0.0 ), 1.7 ) ), there * ( 1.0 - 0.6 * ink ) ); }
		sea = mix( sea, seen, much ); sea += pv.b * vec3( 0.35, 0.7, 0.5 );
		float glint = pow( max( dot( reflect( - eye, up ), wlSun ), 0.0 ), 240.0 ); sea += sunCol * glint * 0.9;
		float foam = smoothstep( 0.75, 0.1, deep + 0.55 * sin( t * 2.2 + n0 * 5.0 ) ) * step( 0.42, wlNoise( at * 1.3 + t ) + 0.25 * smoothstep( 0.5, 0.0, deep ) ); sea = mix( sea, mix( vec3( 0.95, 0.99, 1.0 ) * lum, vec3( 0.25, 0.9, 0.85 ), 0.5 * night ), foam * 0.85 * ( 1.0 - 0.8 * ink ) );
		{ float r = distance( at, you.xz ), wake = smoothstep( 9.0, 0.0, r ) * step( abs( you.y ), 4.0 ) * ( 0.5 + 0.5 * sin( r * 3.0 - clock * 7.0 ) ), lit = smoothstep( 0.62, 0.8, wlNoise( at * 0.8 + t ) ) * smoothstep( 3.0, 0.3, deep ); sea += night * ( 1.0 - ink ) * vec3( 0.05, 0.75, 0.7 ) * ( 0.55 * wake + 0.5 * lit ); }
		diffuseColor = vec4( sea, max( mix( 0.62, 0.95, smoothstep( 0.0, 3.0, deep ) ), max( ink, look ) ) );
	}`);
  };
  const w = new THREE.Mesh(g, m); w.frustumCulled = false; w.renderOrder = 1; return w;
}

// Rock hanging under something round. rim(a): how far out.
function hanging(rim, deep, n, rings, seed, tint) {
  const rnd = dice(seed), pos = [], col = [], c = new THREE.Color(), rows = [], warm = C(0xe0b088), dark = C(0x8a5a68), green = C(tint);
  for (let r = 0; r <= rings; r++) { const t = r / rings, row = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, R = rim(a), k = r === 0 ? 0.985 : r === 1 ? 1.004 : (1 - t) ** 0.62 * (0.86 + 0.2 * rnd()), y = r === 0 ? -0.05 : r === 1 ? -0.7 : -1 - deep * t ** 1.25 * (0.85 + 0.3 * rnd()); row.push(r === rings ? [0, -deep * 1.1, 0] : [Math.cos(a) * R * k, y, Math.sin(a) * R * k]); } rows.push(row); }
  for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) { const a = rows[r][i], b = rows[r][(i + 1) % n], d = rows[r + 1][i], e = rows[r + 1][(i + 1) % n], s = 0.88 + 0.24 * rnd(); for (const tri of [[a, b, d], [b, e, d]]) { for (const p of tri) pos.push(...p); if (r === 0) c.copy(green); else c.copy(warm).lerp(dark, clamp(r / rings * 1.2 + 0.25 * noise(i / 3, r), 0, 1)); c.multiplyScalar(s); for (let q = 0; q < 3; q++) col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export function isletShape(r, seed, big = false, n = big ? 26 : 16) {        // its top at y 0
  const rnd = dice(seed), wob = Array.from({ length: n }, () => 0.97 + 0.07 * rnd()), tints = [[0x86b944, 0xb9c257], [0x86bd78, 0xc4d08a], [0x9ccf86, 0xd6cf7a], [0x7fb58c, 0xb4d4a0]][seed % 4], rim = a => r * wob[Math.round(a / TAU * n) % n], pos = [], col = [], c = new THREE.Color(), t2 = C(tints[1]);
  // The top in rings, each ring twisted half a step on from the last, so it reads as meadow and not as cake.
  const rings = Math.max(2, Math.round(r / 3.2)), at = (q, i) => { if (!q) return [0, 0, 0]; const a = ((i + (q % 2 && q < rings ? 0.5 : 0)) % n) / n * TAU, k = q / rings * 0.99; return [Math.cos(a) * mix(r, rim(a), k) * k, 0, Math.sin(a) * mix(r, rim(a), k) * k]; };
  for (let q = 0; q < rings; q++) for (let i = 0; i < n; i++) for (const t of q ? [[at(q, i), at(q, i + 1), at(q + 1, i)], [at(q, i + 1), at(q + 1, i + 1), at(q + 1, i)]] : [[at(0, 0), at(1, i + 1), at(1, i)]]) {
    const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, mz = (t[0][2] + t[1][2] + t[2][2]) / 3, up = (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]) - (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]); if (up < 0) t.reverse(); c.set(tints[0]).lerp(t2, clamp(0.4 + 0.7 * noise(mx / 9 + seed, mz / 9), 0, 1)).multiplyScalar(0.95 + 0.1 * rnd()); for (const v of t) { pos.push(...v); col.push(c.r, c.g, c.b); } }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.computeVertexNormals(); return mergeGeometries([top, hanging(rim, r * 1.35, n, big ? 6 : 4, seed, tints[0])]);
}

// The islands are not all the same island (Finn, 2027-01-02). East: a bundle of stone pipes, as lava leaves them. Over the lagoon: great slow jellies, with a lawn that came along. North: ice. Round the middle: meadows, as they were.
// The stair over the lake: lotus leaves. The west wood: paper lanterns, each with its lawn on top.
const kindOf = s => (s.lotus ? 'lotus' : s.big || s.r > 20 ? 'meadow' : s.x < -190 && s.z > 120 ? 'jelly' : s.z < -230 ? 'ice' : s.x > 195 ? 'pipes' : s.x < -180 ? 'lantern' : 'meadow');
function lotus(s, seed) { const L = [], r = s.r, n = 20, c = [0x4f9a6a, 0x5fae74, 0x479066][seed % 3]; L.push(P(new THREE.CylinderGeometry(r, r * 0.9, 0.4, n), c, 0, -0.2, 0), P(new THREE.TorusGeometry(r, 0.16, 5, n), 0xe48aa8, 0, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L.push(P(new THREE.BoxGeometry(0.14, 0.05, r * 0.94), 0xa6d98a, Math.sin(a) * r * 0.48, 0.02, Math.cos(a) * r * 0.48, a)); } for (const [k, m, y] of [[0.8, 9, 0], [0.55, 7, -0.16]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + y; L.push(P(new THREE.IcosahedronGeometry(r * 0.5, 1).scale(0.55, 0.2, 1), i % 2 ? 0xf7c6d4 : 0xf4a6bd, Math.sin(a) * r * k * 0.62, -r * 0.34 + y * r, Math.cos(a) * r * k * 0.62, a, -0.75)); } L.push(P(new THREE.ConeGeometry(r * 0.3, r * 0.5, 9), [1.8, 1.2, 0.5], 0, -r * 0.7, 0, 0, Math.PI), P(new THREE.CylinderGeometry(0.12, 0.05, r * 1.6, 5), 0x4f9a6a, 0, -r * 1.5, 0)); return merged(L); }
function lantern(s, seed) { const L = [], r = s.r, c = [[0xe86a4a, 0xf3a06a], [0xe9a23b, 0xf6cf7a], [0xd9607e, 0xf3a8b0]][seed % 3], m = 7, H = r * 1.25, R = t => r * (0.72 + 0.3 * Math.sin(Math.PI * t)); L.push(P(new THREE.CylinderGeometry(r, r * 0.78, 0.9, 16), 0x86b944, 0, -0.45, 0), P(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.5, 16), 0x6a4438, 0, -1.1, 0)); for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m; L.push(P(new THREE.CylinderGeometry(R(a) * 0.98, R(b) * 0.98, H / m, 16), i === 3 ? [1.5, 0.95, 0.5] : c[i % 2], 0, -1.3 - H * (a + b) / 2, 0), P(new THREE.CylinderGeometry(R(b) * 1.01, R(b) * 1.01, 0.14, 16), 0x6a4438, 0, -1.3 - H * b, 0)); } L.push(P(new THREE.CylinderGeometry(r * 0.72, r * 0.3, 0.8, 12), 0x6a4438, 0, -1.7 - H, 0)); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; L.push(P(new THREE.CylinderGeometry(0.1, 0.16, r * 0.9, 4), c[1], Math.sin(a) * r * 0.22, -2 - H - r * 0.45, Math.cos(a) * r * 0.22)); } for (let i = 0; i < 7; i++) { const a = seed + i * 2.4, d = r * (0.3 + 0.55 * (i % 3) / 2); L.push(P(new THREE.IcosahedronGeometry(0.5 + 0.1 * (i % 4), 0).scale(1.2, 0.7, 1), [0x6ea23e, 0x9cc046, c[1]][i % 3], Math.sin(a) * d, 0.1, Math.cos(a) * d)); } return merged(L); }
function pipes(s, seed) { const rnd = dice(seed), L = [], q = s.r / 3.6, stone = [0x8a6a62, 0x75585a, 0x9c7a68, 0x66505a]; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * q * 1.74, z = j * q * 1.5, d = Math.hypot(x, z) / s.r; if (d > 0.95) continue; const h = s.r * (0.5 + 1.5 * (1 - d) ** 0.8 * (0.7 + 0.6 * rnd())), low = 0.04 + (d > 0.7 ? 0.35 * rnd() : 0); L.push(P(new THREE.CylinderGeometry(q * 1.0, q * 0.97, h, 6), stone[Math.floor(rnd() * 4)], x, -low - h / 2, z), P(new THREE.CylinderGeometry(q * 0.97, q * 1.0, 0.16, 6), rnd() < 0.6 ? 0xe2b04a : 0xd2c46a, x, -low + 0.04, z)); } return merged(L); }
function jelly(s, seed) { const rnd = dice(seed), L = [], r = s.r, c = [[0xf4a6bd, 0xf9cfd4, 0xe07f9f], [0xb7a0ea, 0xd9ccf6, 0x8f78cf], [0x86d6cc, 0xc9f0e6, 0x4fb0ac]][seed % 3], n = 18; L.push(P(new THREE.CylinderGeometry(r, r * 1.02, 0.3, n), c[1], 0, -0.15, 0), P(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.1, n), 0x9ccf86, 0, 0, 0)); [[1.02, 1.1, 0.14], [1.1, 1.04, 0.16], [1.04, 0.82, 0.12]].reduce((y, [a, b, h]) => { L.push(P(new THREE.CylinderGeometry(r * a, r * b, r * h, n), y ? c[2] : c[0], 0, -0.3 - y - r * h / 2, 0)); return y + r * h; }, 0);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; L.push(P(new THREE.IcosahedronGeometry(r * 0.1, 0), i % 3 ? c[1] : [1.3, 1.2, 1.9], Math.sin(a) * r * 1.02, -0.3 - r * 0.2, Math.cos(a) * r * 1.02)); } for (let i = 0; i < 15; i++) { const a = i * 2.4, R = r * (0.25 + 0.6 * ((i * 7) % 10) / 10), long = r * (1 + 1.3 * rnd()), m = 6; for (let k = 0; k < m; k++) L.push(P(new THREE.CylinderGeometry(r * 0.055 * (1 - k / m) + 0.06, r * 0.055 * (1 - (k + 1) / m) + 0.05, long / m * 1.1, 5), c[i % 3], Math.sin(a) * R + Math.sin(k * 1.1 + i) * r * 0.06, -r * 0.4 - long * (k + 0.5) / m, Math.cos(a) * R + Math.cos(k * 0.9 + i) * r * 0.06, 0, Math.cos(k + i) * 0.15, Math.sin(k + i) * 0.15)); } return merged(L); }
function floe(s, seed) { const g = isletShape(s.r * 1.015, seed), c = g.attributes.color, p = g.attributes.position, a = C(0xf2f9fd), b = C(0x6fbfe2), q = new THREE.Color(); for (let i = 0; i < c.count; i++) { const k = (i - i % 3) / 3, t = clamp(-p.getY(k * 3) / s.r, 0, 1); q.copy(a).lerp(b, t < 0.05 ? 0.06 * (k % 4) : 0.35 + 0.6 * t).multiplyScalar(0.94 + 0.03 * (k % 5)).toArray(c.array, i * 3); } return new THREE.Mesh(g, PAINT); }

// ---- Grass and flowers ---- a square patch of blades that goes along with the eye: each blade keeps to its own spot, over and over every `span` metres.
function patch(shape, count, span, flowers, seed) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), rnd = dice(seed);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LIGHT, U);
    s.vertexShader = PAVED + `uniform sampler2D landTex; uniform vec3 you, eye; uniform float clock;
#define SPAN ${span.toFixed(1)}
#define FLOWERS ${flowers ? 1 : 0}
vec2 landAt( vec2 p ) { vec2 u = ( p + ${HALF.toFixed(1)} ) / ${CELL.toFixed(1)}, i = floor( u ), f = u - i; ivec2 k = ivec2( i ); if ( k.x < 0 || k.y < 0 || k.x >= ${N} || k.y >= ${N} ) return vec2( 0.0 );
	vec2 a = texelFetch( landTex, k, 0 ).rg, b = texelFetch( landTex, k + ivec2( 1, 0 ), 0 ).rg, c = texelFetch( landTex, k + ivec2( 0, 1 ), 0 ).rg, d = texelFetch( landTex, k + ivec2( 1, 1 ), 0 ).rg;
	return f.x + f.y < 1.0 ? a + f.x * ( b - a ) + f.y * ( c - a ) : d + ( 1.0 - f.x ) * ( c - d ) + ( 1.0 - f.y ) * ( b - d ); }
vec4 bladeAt;
` + s.vertexShader.replace('#include <project_vertex>', `
	{
		vec2 o = instanceMatrix[ 3 ].xz, at = o + floor( ( eye.xz - o ) / SPAN + 0.5 ) * SPAN; vec2 l = landAt( at ); vec4 pv = paveAt( at );
		float own = fract( o.x * 7.31 + o.y * 3.77 ), k = l.y * smoothstep( 0.45, 0.25, pv.r ) * smoothstep( SPAN * 0.5, SPAN * 0.36, distance( at, eye.xz ) );
		#if FLOWERS
			k *= step( own, 0.35 + 0.65 * pv.g );
		#endif
		k *= 1.0 + 0.5 * pv.b; vec3 p = mat3( instanceMatrix ) * transformed; float up = p.y;
		vec2 lean = wlWind.xy * ( 0.10 + 0.12 * sin( clock * 1.9 + dot( at, wlWind.xy ) * 0.35 + own * 2.0 ) ); vec2 off = at - you.xz; float d = length( off );
		lean += off / ( d + 0.01 ) * 0.9 * smoothstep( 1.3, 0.2, d ) * step( abs( you.y - l.x ), 1.0 );
		p.xz += lean * up * up * 2.2; p *= k; p.xz += at; p.y += l.x - 0.04; bladeAt = vec4( p, 1.0 );
		vColor.rgb *= mix( vec3( 1.0 ), vec3( 0.84, 1.12, 0.8 ), pv.g );
		#if ! FLOWERS
			float west = smoothstep( -140.0, -240.0, at.x ) * smoothstep( 160.0, 60.0, at.y ), north = smoothstep( -170.0, -270.0, at.y ); vColor.rgb *= mix( mix( vec3( 1.0 ), vec3( 1.02, 0.86, 1.5 ), 0.75 * west ), vec3( 0.95, 1.0, 1.7 ), 0.6 * north );
		#endif
	}
	vec4 mvPosition = viewMatrix * bladeAt; gl_Position = projectionMatrix * mvPosition;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition = bladeAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;');   // lit as the ground is, from both sides
    if (flowers) s.fragmentShader = `uniform float night;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vColor.rgb * night * 0.45;');
  };
  m.customProgramCacheKey = () => `patch${span}${!!flowers}`; const mesh = new THREE.InstancedMesh(shape, m, count), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < count; i++) { o.position.set(rnd() * span, 0, rnd() * span); o.rotation.y = rnd() * TAU; o.scale.setScalar(0.75 + 0.7 * rnd()); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (flowers) c.set(flowers[Math.floor(rnd() * flowers.length)]); else c.setRGB(0.9 + 0.25 * rnd(), 0.95 + 0.12 * rnd(), 0.8 + 0.2 * rnd()); mesh.setColorAt(i, c); }
  mesh.frustumCulled = false; mesh.receiveShadow = true; return mesh;
}
const lit = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;'); };   // lit as the ground is, from both sides
const upright = (pos, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
function bladeShape() { const pos = [], col = [], rnd = dice(5), low = C(0x5f9a3c), tip = C(0xb6d05a); for (let i = 0; i < 6; i++) { const a = rnd() * TAU, x = (rnd() - 0.5) * 0.6, z = (rnd() - 0.5) * 0.6, h = 0.3 + 0.3 * rnd(), l = 0.14 * rnd(); for (const [p, y, c] of [[-0.05, 0, low], [0.05, 0, low], [0, h, tip]]) { pos.push(x + Math.cos(a) * p - Math.sin(a) * (y ? l : 0), y, z + Math.sin(a) * p + Math.cos(a) * (y ? l : 0)); col.push(c.r, c.g, c.b); } } return upright(pos, col); }
function flowerShape() { const pos = [], col = [], tri = (a, b, c, k) => { for (const p of [a, b, c]) { pos.push(...p); col.push(...k); } }; for (const [x, z, h] of [[0, 0, 0.5], [0.24, 0.1, 0.38], [-0.14, 0.22, 0.42]]) { tri([x - 0.012, 0, z], [x + 0.012, 0, z], [x, h, z], [0.25, 0.42, 0.12]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = a + 0.95; tri([x, h, z], [x + Math.cos(a) * 0.12, h + 0.05, z + Math.sin(a) * 0.12], [x + Math.cos(b) * 0.12, h + 0.05, z + Math.sin(b) * 0.12], i % 2 ? [1, 1, 1] : [0.88, 0.88, 0.88]); } } return upright(pos, col); }

// ---- Trees ---- the near ones whole, the far ones plain, those behind you not at all: the lists are filled again a few times a second.
const CROWN = { meadow: [0x7fb23c, 0x9cc046, 0x5fa048], bloom: [0xf4a6bd, 0xf7c0a8, 0xe48aa8, 0xc9a2dc], cold: [0x4a9080, 0x3f8074, 0x74ab8c], lagoon: [0x8fd0a0, 0xb4dc8e, 0x6cc0a0], east: [0xe2b04a, 0xd98f4a, 0xb8b450], great: [0xf6b6c8, 0xf2c8a0] }, BARK = { round0: 0x8a6450, round1: 0x8a6450, oak: 0x7a5a4a, birch: 0xf3ece2, spruce0: 0x7a5648, umbrella: 0xa87860, willow: 0x7e6a54, clouds: 0x8a5c50 };
function forest(scene, small) {
  const o = new THREE.Object3D(), c = new THREE.Color(), kinds = [], NEAR = small ? 85 : 130, FAR = small ? 420 : 560;
  for (const kind in BARK) {
    const list = I.trees.filter(t => t.kind === kind); if (!list.length) continue; const [trunk, crown] = FORMS[kind](), tm = new THREE.MeshLambertMaterial({ color: BARK[kind], vertexColors: true, flatShading: true }), cm = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); cm.defines = { LEAFY: '', WL_TREE: '', WL_SWAY: '' }; tm.defines = { WL_TREE: '', WL_SWAY: '' };
    crown.computeBoundingBox(); const b = crown.boundingBox, mid = (b.min.y + b.max.y) / 2, tall = (b.max.y - b.min.y) / 2, wide = Math.max(b.max.x, b.max.z) * 0.9, plain = mergeGeometries([P(kind === 'spruce0' ? new THREE.ConeGeometry(wide, tall * 2, 6, 1) : new THREE.IcosahedronGeometry(1, 1).scale(wide, tall, wide), 0xffffff, 0, mid), P(new THREE.CylinderGeometry(0.14, 0.24, mid, 4, 1, true), 0x9a6a50, 0, mid / 2)]);
    const make = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.setColorAt(0, c.set(0xffffff)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.count = 0; scene.add(q); return q; }, fm = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); const K = { list, a: make(trunk, tm, Math.min(260, list.length)), b: make(crown, cm, Math.min(260, list.length)), f: make(plain, fm, list.length) }; K.f.castShadow = false; kinds.push(K);
    for (const t of list) { const q = CROWN[t.land], h = q[Math.floor(t.hue * q.length)]; t.color = C(h).multiplyScalar(1.05); t.top = mid; t.tall = tall; t.broad = Math.max(b.max.x, b.max.z) * 0.8; o.rotation.set(0, t.turn, 0); o.position.set(t.x, t.y - 0.1, t.z); o.scale.setScalar(t.k); o.updateMatrix(); t.m = o.matrix.clone(); }
  }
  let turn = 0; const fwd = V(), m4 = new THREE.Matrix4();
  return { meshes: kinds.flatMap(K => [K.f, K.b]), update(eye, camera, you) {
    if (turn++ % 5) return; camera.getWorldDirection(fwd); const fl = Math.hypot(fwd.x, fwd.z), fx = fwd.x / (fl || 1), fz = fwd.z / (fl || 1), down = fl < 0.5, dx = you.x - eye.x, dy = you.y + 1.2 - eye.y, dz = you.z - eye.z;
    for (const K of kinds) {
      let n = 0, far = 0; for (const t of K.list) {
        const x = I.nearer(t.x, eye.x), z = I.nearer(t.z, eye.z), ax = x - eye.x, az = z - eye.z, d = Math.hypot(ax, az); if (d > FAR || d > 70 && !down && (ax * fx + az * fz) / d < 0.35) continue; m4.copy(t.m); if (x !== t.x || z !== t.z) { m4.elements[12] = x; m4.elements[14] = z; }
        if (d < NEAR + (t.k > 3 ? 160 : 0) && n < K.a.instanceMatrix.count) {
          // A crown between you and the camera folds away while it is there.
          let s = 1; if (d < 14 && dx * dx + dy * dy + dz * dz < 500) { const ay = t.y + t.top * t.k - eye.y; if ([0, 0.3, 0.6, 0.85].some(u => Math.hypot(dx * u - ax, dz * u - az) < t.broad * t.k && Math.abs(dy * u - ay) < t.tall * t.k + 0.4)) s = 0.0001; }
          K.a.setMatrixAt(n, m4); if (s < 1) m4.scale(V(s, s, s)); K.b.setMatrixAt(n, m4); K.b.setColorAt(n++, t.color);
        } else { K.f.setMatrixAt(far, m4); K.f.setColorAt(far++, t.color); }
      }
      K.a.count = K.b.count = n; K.f.count = far; for (const q of [K.a, K.b, K.f]) { q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; }
    }
  } };
}

// ---- The arches ---- the river's own work. What people built is in concrete.js.
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), T = (a, b, h, n = 12, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
function arches() { const out = [], stone = [0xf0d2b0, 0xe6bd9c, 0xf6e0c2, 0xdcae9c];
  for (const a of I.arches) { const L = [], rnd = dice(Math.round(a.x + 900)), n = 14, at = i => { const b = i / n * Math.PI; return [Math.cos(b) * a.r, Math.sin(b) * a.r * 1.05]; }; for (let i = 0; i < n; i++) { const [x0, y0] = at(i), [x1, y1] = at(i + 1), l = Math.hypot(x1 - x0, y1 - y0), k = a.thick * (1.15 + 0.5 * Math.abs(Math.cos((i + 0.5) / n * Math.PI)) + 0.16 * rnd()); L.push(P(new THREE.CylinderGeometry(k, k * (0.96 + 0.1 * rnd()), l * 1.12, 7), stone[Math.floor(rnd() * 4)], (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2)); if (Math.abs(i - n / 2 + 0.5) < 4) L.push(P(new THREE.IcosahedronGeometry(k * 0.95, 0).scale(1.2, 0.4, 0.95), rnd() < 0.5 ? 0x86b944 : 0x9ccf86, (x0 + x1) / 2, (y0 + y1) / 2 + k * 0.85, 0)); } const m = merged(L); m.position.set(a.x, a.y, a.z); m.rotation.y = a.rot; out.push(m); }
  return out;
}
const mushroom = () => { const L = [P(T(0.34, 0.46, 0.8, 8), 0xfff1dc, 0, 0.35), P(T(0.72, 1.28, 0.34, 11), 0x5a7fd8, 0, 0.84), P(T(0.3, 0.72, 0.18, 11), 0x7a9cec, 0, 1.1), P(T(1.24, 0.5, 0.12, 11), 0xf7dcc0, 0, 0.62)]; for (let i = 0; i < 6; i++) L.push(P(new THREE.IcosahedronGeometry(0.17, 0).scale(1, 0.45, 1), [0.7, 1.6, 1.9], Math.sin(i * 1.05 + 0.3) * 0.86, 0.96, Math.cos(i * 1.05 + 0.3) * 0.86)); return merged(L); };

// ---- The sky whales ---- round and round, with a garden on their backs. You can land there, and it carries you.
function whale() {
  const g = new THREE.Group(), blue = 0x7fa0c4, pale = 0xf4ece2, L = [P(new THREE.SphereGeometry(9, 16, 10).scale(1, 0.72, 2.1), blue, 0, 0, 0), P(new THREE.SphereGeometry(8.7, 14, 8).scale(0.94, 0.6, 1.9), pale, 0, -1.6, 1.4), P(new THREE.ConeGeometry(5, 18, 10).rotateX(-Math.PI / 2).scale(0.8, 0.62, 1), blue, 0, 0.6, -21)];
  for (const s of [-1, 1]) { L.push(P(new THREE.IcosahedronGeometry(0.7, 1), 0x1f2430, s * 7.6, -0.4, 11.5), P(new THREE.IcosahedronGeometry(0.22, 0), [2, 2, 2], s * 8.15, -0.1, 11.8)); for (let i = 0; i < 4; i++) L.push(P(B(0.12, 0.3, 11), 0xd9d0cc, s * (1.2 + i * 1.4), -5.9 + i * 0.5, 7)); }
  L.push(P(T(8.2, 7.4, 1.2, 16).scale(0.82, 1, 1.25), 0x9ccf86, 0, 6.05, -1)); const rnd = dice(3); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 5.4, x = Math.sin(a) * r * 0.8, z = Math.cos(a) * r * 1.4 - 1; L.push(P(T(0.12, 0.2, 2, 5), 0x9a6a50, x, 7.6, z), P(new THREE.IcosahedronGeometry(1.1 + 0.5 * rnd(), 0), [0xf4a6bd, 0xf7c0a8, 0x9cc046][i % 3], x, 9, z)); } g.add(merged(L));
  const fin = s => { const f = new THREE.Group(); f.add(merged([P(B(10, 0.6, 4.6).translate(s * 5, 0, 0), blue, 0, 0, 0, s * 0.35), P(B(5, 0.4, 3).translate(s * 10.5, 0, -2.6), pale, 0, 0, 0, s * 0.45)])); f.position.set(s * 7.4, -1.6, 4); g.add(f); return f; }, fins = [fin(-1), fin(1)], tail = new THREE.Group(); tail.add(merged([P(B(8.5, 0.5, 3.6), blue, 4, 0, -2, 0.4), P(B(8.5, 0.5, 3.6), blue, -4, 0, -2, -0.4)])); tail.position.set(0, 0.9, -29); g.add(tail); return { g, fins, tail };
}

// ---- The great neighbour ---- a pale banded world with a ring, that this one goes round.
function neighbour(small) {
  const g = new THREE.Group(), u = { sun: { value: V(0, 1, 0) }, air: { value: C(0x9cc4e4) } }, vert = 'varying vec3 n; varying vec3 p; void main() { n = normalize( mat3( modelMatrix ) * normal ); p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', ends = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', opt = { uniforms: u, transparent: true, depthWrite: false, fog: false, vertexShader: vert };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({ ...opt, fragmentShader: `varying vec3 n; varying vec3 p; uniform vec3 sun, air; void main() { float y = p.y * 6.0 + 0.35 * sin( p.x * 5.0 + p.y * 9.0 ), a = 0.5 + 0.5 * sin( y * 2.3 ), b = 0.5 + 0.5 * sin( y * 5.1 + 1.3 ); vec3 c = mix( vec3( 0.95, 0.68, 0.56 ), vec3( 0.86, 0.6, 0.78 ), a ); c = mix( c, vec3( 1.0, 0.9, 0.74 ), 0.55 * b ); float l = smoothstep( -0.25, 0.75, dot( n, normalize( sun * vec3( 1.0, 0.6, 1.0 ) ) ) ); gl_FragColor = vec4( mix( air, c * vec3( 1.0, 0.9, 0.95 ), 0.35 + 0.6 * l ), mix( 0.35, 0.96, l ) ); ${ends} }` }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 2.25, 120, 1), new THREE.ShaderMaterial({ ...opt, side: THREE.DoubleSide, fragmentShader: `varying vec3 p; void main() { float r = length( p.xy ), s = 0.5 + 0.5 * sin( r * 46.0 ) * sin( r * 17.0 + 1.0 ), e = smoothstep( 1.35, 1.42, r ) * smoothstep( 2.25, 2.1, r ) * ( 1.0 - smoothstep( 0.02, 0.0, abs( r - 1.86 ) ) ); gl_FragColor = vec4( mix( vec3( 1.0, 0.9, 0.78 ), vec3( 0.95, 0.72, 0.7 ), s ), e * ( 0.5 + 0.4 * s ) ); ${ends} }` })); ring.rotation.set(-1.22, 0.2, 0); const back = ring.clone(); g.add(back, ball, ring);
  // The ring passes behind the ball: the half behind is drawn first, the half before it last.
  back.renderOrder = 11; ball.renderOrder = 12; ring.renderOrder = 13; const plane = new THREE.Plane(), front = new THREE.Plane(); ring.material = ring.material.clone(); ring.material.uniforms = u; for (const [m, s] of [[back, '-'], [ring, '']]) { m.material = m.material.clone(); m.material.uniforms = u; m.material.vertexShader = 'varying vec3 p; varying float side; void main() { p = position; vec4 v = modelViewMatrix * vec4( position, 1.0 ), c = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); side = v.z - c.z; gl_Position = projectionMatrix * v; }'; m.material.fragmentShader = m.material.fragmentShader.replace('varying vec3 p;', 'varying vec3 p; varying float side;').replace('void main() {', `void main() { if ( ${s === '-' ? 'side > 0.0' : 'side < 0.0'} ) discard;`); }
  for (const m of g.children) m.frustumCulled = false; return { g, u };
}
function puffs(scene) {                                          // clouds at the islands' own height, to fly through
  const rnd = dice(31), L = [], m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb0c8, emissiveIntensity: 0.35, flatShading: true }), all = [];
  for (let k = 0; k < 3; k++) { const parts = []; for (let i = 0; i < 7; i++) { const r = 6 + 9 * rnd(); parts.push(new THREE.IcosahedronGeometry(r, 1).scale(1.3, 0.6, 1).translate((i - 3) * 8 + 5 * rnd(), 4 * rnd() + (i % 3 === 1 ? 4 : 0), 14 * (rnd() - 0.5)).deleteAttribute('uv')); } L.push(mergeGeometries(parts)); }
  for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(L[i % 3], m); c.position.set((rnd() - 0.5) * ROUND, 125 + 70 * rnd(), (rnd() - 0.5) * ROUND); c.rotation.y = rnd() * TAU; c.scale.setScalar(0.6 + 0.7 * rnd()); c.frustumCulled = false; scene.add(c); all.push(c); } return all;
}
function fall(x, y, z, low, wide, ux, uz) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 6, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { clock: U.clock, lum: U.lum }, vertexShader: `varying vec2 vU; ${BENT} void main() { vU = uv; float d = 1.0 - uv.y; vec3 p = vec3( position.x * ${wide.toFixed(1)} * ( 1.0 + 0.7 * d ), 0.4 - ${(y - low).toFixed(1)} * d * d, 0.6 + 7.0 * sqrt( d ) + 1.2 * cos( position.x * 3.0 ) ); gl_Position = projectionMatrix * bent( modelViewMatrix * vec4( p, 1.0 ) ); }`,
    fragmentShader: 'varying vec2 vU; uniform float clock, lum; float h( vec2 p ) { return fract( sin( dot( p, vec2( 12.9, 78.2 ) ) ) * 43758.5 ); } void main() { float d = 1.0 - vU.y, s = h( floor( vec2( vU.x * 13.0, sqrt( d ) * 26.0 - clock * 5.0 ) ) ), e = smoothstep( 0.0, 0.12, vU.x ) * smoothstep( 1.0, 0.88, vU.x ); gl_FragColor = vec4( mix( vec3( 0.75, 0.93, 0.97 ), vec3( 1.0 ), s ) * ( 0.25 + 0.75 * lum ), e * ( 0.66 + 0.3 * s ) ); }' })); m.position.set(x, y, z); m.rotation.y = Math.atan2(ux, uz); m.frustumCulled = false; m.renderOrder = 2; return m;
}
export function draft(d) { return [0.9, 0.5].map(k => { const m = new THREE.Mesh(new THREE.CylinderGeometry(d.r * k, d.r * k * 0.8, d.top - d.y, 20, 1, true), draftMat); m.position.set(d.x, (d.top + d.y) / 2, d.z); m.renderOrder = 3; return m; }); }
const draftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: U.clock }, vertexShader: `varying vec2 v; ${BENT} void main() { v = uv; gl_Position = projectionMatrix * bent( modelViewMatrix * vec4( position, 1.0 ) ); }`, fragmentShader: 'varying vec2 v; uniform float t; void main() { float a = v.x * 22.0, i = floor( a ), h = fract( sin( i * 91.7 ) * 4375.5 ), s = fract( v.y * 2.2 - t * ( 0.35 + 0.3 * h ) + h * 7.0 ), k = smoothstep( 0.0, 0.25, s ) * smoothstep( 0.34, 0.25, s ) * smoothstep( 0.5, 0.2, abs( fract( a ) - 0.5 ) * 2.2 ); gl_FragColor = vec4( 1.0, 0.99, 0.9, 0.55 * k * smoothstep( 0.0, 0.1, v.y ) * smoothstep( 1.0, 0.8, v.y ) ); }' });

// Is all of it behind the curve of the planet, d metres off? The land falls away as (d - 110)^2 k, so from an eye at height y the sea's edge is at `edge`, and past it only what stands higher than (d - edge)^2 k shows.
function under(m, geo, d, y) { if (!geo.boundingBox) geo.computeBoundingBox(); const top = m.userData.top ??= m.isInstancedMesh ? geo.boundingSphere.center.y + geo.boundingSphere.radius : geo.boundingBox.max.y, wide = Math.max(geo.boundingSphere.radius, 1), edge = Math.sqrt(Math.max(y, 1) / I.BEND.k + I.BEND.from ** 2), by = d - wide - edge; return by > 0 && m.position.y + top + 2 < by * by * I.BEND.k; }
const MOONLIT = V(0.75, 0.45, 0.4);
export function buildScenery(scene, { small = false, more = [] } = {}) {
  const tiles = land(scene), sea = water(), round = [], here = m => { m.userData.home = m.position.clone(); round.push(m); scene.add(m); return m; }; scene.add(sea);
  I.isles.forEach((s, i) => { const k = s.kind = kindOf(s), m = k === 'pipes' ? pipes(s, i) : k === 'jelly' ? jelly(s, i) : k === 'ice' ? floe(s, i) : k === 'lotus' ? lotus(s, i) : k === 'lantern' ? lantern(s, i) : new THREE.Mesh(isletShape(s.r * 1.015, 100 + i, s.big), PAINT); m.castShadow = m.receiveShadow = true; m.position.set(s.x, s.y1, s.z); here(m); }); for (const s of I.isles) if (s.r > 11 && s.kind === 'meadow') { const m = merged(collar(s), SLAB); m.position.set(s.x, s.y1, s.z); here(m); } for (const m of [...arches(), ...buildWorks(), ...buildGrown(U.clock), ...more]) here(m); for (const d of I.DRAFTS) for (const m of draft(d)) here(m);
  const grass = patch(bladeShape(), small ? 9000 : 26000, small ? 74 : 108, null, 8), flowers = patch(flowerShape(), small ? 1100 : 3000, small ? 74 : 108, [0xfff6e0, 0xf7c948, 0xf08fb0, 0xb79bf0, 0xf27a5a, 0x8fb8ff], 9); scene.add(grass, flowers);
  const wood = forest(scene, small), o = new THREE.Object3D(), inst = (g, mat, list, put) => { const m = new THREE.InstancedMesh(g, mat, list.length); list.forEach((q, i) => { put(q, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  inst(rockShape(), new THREE.MeshLambertMaterial({ color: 0xd9bba6, flatShading: true }), I.rocks, r => { o.position.set(r.x, r.y, r.z); o.rotation.set(0, r.turn, 0); o.scale.setScalar(r.k); }); const cap = mushroom(), shrooms = inst(cap.geometry, cap.material, I.shrooms, (s, i) => { o.position.set(s.x, s.y - 0.05, s.z); o.rotation.set(0, i * 1.7, 0); o.scale.setScalar(1.2); });
  // Grass and flowers on the islands: these stay where they are.
  { const rnd = dice(83), spots = []; for (const s of I.isles) if (s.kind === 'meadow') for (let n = 0, m = Math.min(small ? 1100 : 4200, s.r * s.r * (small ? 0.7 : 2.3)); n < m; n++) { const a = rnd() * TAU, d = s.r * 0.95 * Math.sqrt(rnd()); spots.push([s.x + Math.cos(a) * d, s.y1 - 0.04, s.z + Math.sin(a) * d]); }
    const tuft = (g, list, colors) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = lit; const t = inst(g, m, list, q => { o.position.set(...q); o.rotation.set(0, rnd() * TAU, 0); o.scale.setScalar(0.8 + 0.6 * rnd()); }); const c = new THREE.Color(); list.forEach((q, i) => t.setColorAt(i, colors ? c.set(colors[i % colors.length]) : c.setRGB(0.95 + 0.25 * rnd(), 1, 0.85 + 0.3 * rnd()))); t.castShadow = false; }; tuft(bladeShape(), spots.filter((_, i) => i % 9), null); tuft(flowerShape(), spots.filter((_, i) => i % 9 === 0), [0xfff6e0, 0xf7c948, 0xf08fb0, 0xb79bf0, 0x8fb8ff]); }
  // Ice that has not gone yet: up on the mountain, and adrift in the tarn and the sea to the north.
  { const rnd = dice(61), L = []; for (let n = 0; n < 3000 && L.length < 46; n++) { const x = -260 + 480 * rnd(), z = -560 + 290 * rnd(), y = I.terrain(x, z), up = y > 74, sea = y < -5 && !(Math.hypot(x + 22, z + 318) < 26); if (up || sea) L.push({ x, z, y: up ? y : -1.2, k: up ? 1.5 + 4.5 * rnd() ** 2 : 2.5 + 6 * rnd(), t: rnd() * TAU, up }); } inst(new THREE.OctahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xbfe6f4, emissive: 0x3f8fb0, emissiveIntensity: 0.35, flatShading: true }), L, r => { o.position.set(r.x, r.y, r.z); o.rotation.set(r.up ? 0.3 : 0.1, r.t, 0.25); o.scale.set(r.k * (r.up ? 0.5 : 1.2), r.k * (r.up ? 1.5 : 0.55), r.k * (r.up ? 0.5 : 1)); }); }
  const g = I.isles.find(s => s.name === 'garden'), sh = I.isles.find(s => s.name === 'shelf'); for (const [x, y, z, low, w, ux, uz] of [[g.x + g.r * 0.66, g.y1, g.z + g.r * 0.74, 0, 8, 0.66, 0.74], [sh.x - sh.r * 0.98, sh.y1, sh.z, 10, 5, -1, 0.05]]) here(fall(x, y, z, low, w, ux, uz)); const clouds = puffs(scene), big = neighbour(small); scene.add(big.g);
  const whales = [[250, 128, 0, 0.022], [410, 104, 2.6, -0.014]].map(([R, y, a, w]) => { const m = whale(); scene.add(m.g); const s = { x: 0, z: 0, y1: y + 6.6, y0: y - 5, r: 7.2, vx: 0, vz: 0, R, a, w, y, m }; I.movers.push(s); return s; }), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere();
  // Things swim round and round overhead whether or not anyone is playing.
  // The barges: each at the height, near the one asked for, where its way round is clearest.
  for (const [k, [R, want, a, w]] of [[176, 62, 1.1, 0.026], [262, 84, 3.4, -0.019], [330, 60, 5.0, 0.014], [224, 140, 0.2, 0.02]].entries()) {
    let y = want, least = 1e9; for (let h = want - 24; h <= want + 40; h += 4) { let bad = 0.02 * Math.abs(h - want); for (let i = 0; i < 160; i++) { const b = i / 160 * TAU, x = Math.cos(b) * R, z = Math.sin(b) * R; if (I.terrain(x, z) > h - 8 || I.blocked(x, z, h - 6, h + 6, 9)) bad++; } if (bad < least) { least = bad; y = h; } }
    const g = barge(k); scene.add(g); const s = { x: 0, z: 0, y1: y, y0: y - 5, r: 7.4, vx: 0, vz: 0, R, a, w, y, m: { g, fins: [new THREE.Group(), new THREE.Group()], tail: new THREE.Group() } }; I.movers.push(s); whales.push(s); }
  const glow = glows(small); scene.add(glow.a, glow.b);
  function swim(dt, t) { for (const s of whales) { s.a += s.w * dt; const x = Math.cos(s.a) * s.R, z = Math.sin(s.a) * s.R; s.vx = dt ? -Math.sin(s.a) * s.R * s.w : 0; s.vz = dt ? Math.cos(s.a) * s.R * s.w : 0; s.x = x; s.z = z; } }
  function drawn(eye, t) { for (const s of whales) { const { g, fins, tail } = s.m; g.position.set(I.nearer(s.x, eye.x), s.y, I.nearer(s.z, eye.z)); g.rotation.set(0, Math.atan2(s.vx, s.vz), 0); fins[0].rotation.z = 0.28 * Math.sin(t * 0.9); fins[1].rotation.z = -0.28 * Math.sin(t * 0.9); tail.rotation.x = 0.25 * Math.sin(t * 0.9 - 1); } }
  swim(0, 0); drawn(V(), 0);
  return { U, shrooms, clouds, whales, tiles, sea, round, wood: wood.meshes, swim, update(dt, camera, you, t, sunDir) {
    const eye = camera.position; U.clock.value = t; U.eye.value.copy(eye); U.you.value.copy(you); glow.update(t, eye, you, camera.projectionMatrix.elements[5] * innerHeight * 0.5 * Math.min(devicePixelRatio, 2)); blight.update(dt); wood.update(eye, camera, you); sea.position.set(eye.x, 0, eye.z); drawn(eye, t);
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    for (const m of tiles) { const [x, z] = m.userData.at; m.position.set(I.nearer(x, eye.x) - x, 0, I.nearer(z, eye.z) - z); const gx = x + m.position.x, gz = z + m.position.z, d = Math.hypot(gx - eye.x, gz - eye.z); ball.center.set(gx, 25 - I.drop(d), gz); ball.radius = 135 + d * 0.12; m.visible = d < 175 || d < 900 && fr.intersectsSphere(ball); }
    for (const m of round) { const h = m.userData.home; m.position.x = I.nearer(h.x, eye.x); m.position.z = I.nearer(h.z, eye.z); const d = Math.hypot(m.position.x - eye.x, m.position.z - eye.z); const geo = m.geometry ?? m.children[0].geometry; if (!geo.boundingSphere) geo.computeBoundingSphere(); ball.center.copy(m.position); ball.center.y += (m.userData.up ??= geo.boundingSphere.center.y) - I.drop(d); ball.radius = geo.boundingSphere.radius * 1.2 + 6; m.visible = d < 60 || !under(m, geo, d, eye.y) && fr.intersectsSphere(ball); m.frustumCulled = false; }
    clouds[0].material.emissiveIntensity = 0.35 * U.lum.value; clouds.forEach((c, i) => { const x = c.position.x + dt * (1.5 + i % 3 * 0.5); c.position.x = I.nearer(x, eye.x); c.position.z = I.nearer(c.position.z, eye.z); });
    big.g.position.copy(eye).add(V(-0.62, 0.36, -0.7).normalize().multiplyScalar(4300)); big.g.scale.setScalar(820); big.u.sun.value.copy(sunDir); if (sunDir.y < 0.1) big.u.sun.value.lerp(MOONLIT, smooth(0.1, -0.15, sunDir.y)); big.u.air.value.copy(U.skyCol.value);
  } };
}
