// What the sculptures are made of: cut and polished stone with its bands and veins, stone the low sun shows through, colored glass, and things with a light of their own. Looks only (art.js, artMesh.js).
// Finn, 2026-12-28, of polished stone balls on a museum's lawn: one simple form, and the material does the talking. So each island's stone is its own (ROCK), drawn from where on the piece you look, all through, as real stone is.
import * as THREE from 'three';

// What the light is doing, for every piece at once (artMesh.js frame): sunAt the way to the sun; low 0 to 1, how much of a low sun gets through; wet 0 to 1; dark 0 to 1; bright 0 to 1, how strong the sun is; sky the horizon's color.
export const LIT = { sunAt: { value: new THREE.Vector3(0, 1, 0) }, low: { value: 0 }, wet: { value: 0 }, dark: { value: 0 }, sky: { value: new THREE.Color() }, bright: { value: 0 } };
// Each island's stone: three colors (most of it, its bands, its fine veins), how it lies: [bands, swirl, veins, speckle, how fine].
export const ROCK = {
  tutorial: [0x8d9094, 0x6f7378, 0xf3f1ea, [0, 0.15, 1.3, 0.7, 1]], fourwinds: [0xb4573a, 0xe0a878, 0x7c2f22, [1.2, 0.35, 0.2, 0.15, 1.5]], paradise: [0xd9b98a, 0xb88457, 0xf5e6c8, [0.9, 0.9, 0.3, 0.1, 1]], ridgegap: [0x59607a, 0x7f7f9c, 0xc9c6cf, [1.1, 0.12, 0.25, 0, 2.2]],
  bridges: [0xf0ede6, 0xc4c5c8, 0x868a92, [0.35, 1.3, 1, 0, 0.9]], driftless: [0xdcc48e, 0xb58c4e, 0xf7efd4, [1.3, 0.15, 0.1, 0.3, 1.8]], fellsisland: [0x6d6a72, 0xb18e86, 0xe4ded2, [0, 0.2, 0.2, 1.8, 0.8]], highland: [0x2f4a40, 0x5e8570, 0xe6e4d8, [0.5, 1.5, 0.9, 0, 1]],
  redwood: [0x5a8f7a, 0x2f6253, 0xd6ead6, [0.3, 1.2, 0.5, 0.2, 1]], volcano: [0x1b1b20, 0x2e2c33, 0xd98a3a, [0.4, 0.9, 0.55, 0, 0.8]], strade: [0xe6d5b8, 0xcaa77c, 0x9a7650, [1.4, 0.2, 0.2, 0.35, 2]], fattire: [0xf0b8a6, 0xe58f80, 0xfff1e4, [0.7, 0.7, 0.3, 0.5, 1.2]],
  wheelhouse: [0x5a2327, 0x8f3b35, 0xa9adb3, [1.5, 0.3, 0.4, 0, 1.7]], homespoke: [0xa8492f, 0xd37f55, 0xf1d3b0, [0.8, 1, 0.35, 0.1, 1.1]], harvard: [0x8c4a3f, 0xa86a5b, 0xe9ddd0, [0.2, 0.3, 1, 0.8, 1.2]], dropout: [0xc9c5bc, 0x9fa3a3, 0xd9a14b, [0, 0.2, 0.15, 1.9, 1.5]], highflange: [0x3d4552, 0xd7d3cb, 0xe0a37e, [1.3, 0.8, 0.2, 0.1, 1.1]],
};
const ah = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }, ease = f => f * f * (3 - 2 * f), mix = (a, b, k) => a + (b - a) * k;
const an = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ease(x - i), v = ease(y - j), w = ease(z - k), q = (a, b, c) => ah(i + a, j + b, k + c); return mix(mix(mix(q(0, 0, 0), q(1, 0, 0), u), mix(q(0, 1, 0), q(1, 1, 0), u), v), mix(mix(q(0, 0, 1), q(1, 0, 1), u), mix(q(0, 1, 1), q(1, 1, 1), u), v), w); };
// The color of a stone at a place in it, flat, one to a facet: simple bands and patches, as everything in this world is drawn ("don't break too much from the beautiful low-poly nature of the game", Finn, 2026-12-28).
const tint = new Map(), rgb = c => { if (!tint.has(c)) tint.set(c, new THREE.Color(c)); return tint.get(c); };
export function rockAt([a, b, c, [bands, swirl, veins, speckle, fine]], x, y, z, k = 1) {
  const f = fine / k, X = x * f, Y = y * f, Z = z * f, sx = (an(X * 0.9, Y * 0.9, Z * 0.9) - 0.5) * swirl * 2.4, sy = (an(X * 0.9 + 7, Y * 0.9, Z * 0.9) - 0.5) * swirl * 2.4, q = (Y + sy) * 0.85 + (X + sx) * 0.16, band = q - Math.floor(q);
  const soft = p => { const w = rgb(c); return { r: p.r + (w.r - p.r) * 0.3, g: p.g + (w.g - p.g) * 0.3, b: p.b + (w.b - p.b) * 0.3 }; };   // a whole facet in the pale color looked like a hole
  let p = rgb(a), m = 0; if (bands > 0.25 && band < 0.42) { p = rgb(b); } else if (swirl > 0.8 && an(X + sx, Y + sy, Z) > 0.6) p = rgb(b); if (veins > 0.15 && Math.abs(an(X * 0.8 + sx + 3, Y * 0.8 + sy, Z * 0.8) - 0.5) < 0.035 * (0.5 + veins)) p = soft(p); if (speckle > 0 && ah(Math.round(X * 7), Math.round(Y * 7), Math.round(Z * 7)) < speckle * 0.14) p = m++ || ah(Y, X, Z) > 0.5 ? soft(p) : rgb(b);
  const l = 0.94 + 0.12 * ah(X * 3, Y * 3, Z * 3); return [p.r * l, p.g * l, p.b * l];
}
const given = { ...LIT }, need = 'uniform vec3 sunAt, sky; uniform float low, wet, dark, bright;\n';
// Polish: the more edge-on you see it the more sky is in it.
const SHEEN = 'float edgeOn = pow( 1.0 - clamp( abs( dot( normalize( vViewPosition ), normal ) ), 0.0, 1.0 ), 3.0 );\n';
function patched(mat, uniforms, vertex, { pars, color = '', glow }) {
  mat.onBeforeCompile = function (s, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, r);   // sky.js gives every material the light there
    Object.assign(s.uniforms, given, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOwn, vLand;\n' + (vertex.pars ?? '')).replace('#include <begin_vertex>', `#include <begin_vertex>\nvOwn = position; { vec4 q = vec4( position, 1.0 );\n#ifdef USE_INSTANCING\nq = instanceMatrix * q; vOwn += instanceMatrix[ 3 ].xyz * 0.37;\n#endif\nvLand = ( modelMatrix * q ).xyz; }\n${vertex.main ?? ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vOwn, vLand;\n${need}${pars}`).replace('#include <color_fragment>', `#include <color_fragment>\n${color}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${SHEEN}${glow}`);
  };
  mat.customProgramCacheKey = () => [pars, color, glow, vertex.pars, vertex.main].join('|');
  return mat;
}
// Cut and polished stone: flat facets, and across them its bands, swirls, veins and specks, each one flat color with a clean edge. rock: a row of ROCK; scale: how much bigger its figure is; through: how much of a low sun behind it comes through.
const NOISE = `
float ah( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
float an( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( ah( i ), ah( i + vec3( 1, 0, 0 ) ), f.x ), mix( ah( i + vec3( 0, 1, 0 ) ), ah( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( ah( i + vec3( 0, 0, 1 ) ), ah( i + vec3( 1, 0, 1 ) ), f.x ), mix( ah( i + vec3( 0, 1, 1 ) ), ah( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float cut( float a, float v ) { float w = fwidth( v ) * 0.8 + 0.0001; return smoothstep( a - w, a + w, v ); }
`;
export function polished(rock, { scale = 1, through = 0 } = {}) {
  const [a, b, c, k] = rock, U = { rockA: { value: new THREE.Color(a) }, rockB: { value: new THREE.Color(b) }, rockC: { value: new THREE.Color(c) }, lies: { value: new THREE.Vector4(...k.slice(0, 4)) }, fine: { value: k[4] / scale }, through: { value: through } };
  return patched(new THREE.MeshPhongMaterial({ shininess: 70, specular: 0x444444, flatShading: true, vertexColors: true }), U, {}, {
    pars: `uniform vec3 rockA, rockB, rockC; uniform vec4 lies; uniform float fine, through;\n${NOISE}`,
    color: `{ vec3 p = vOwn * fine, w = vec3( an( p * 1.1 ), an( p * 1.1 + 17.0 ), an( p * 1.1 + 31.0 ) ) - 0.5, q = p + w * ( 0.25 + lies.y * 1.7 ); vec3 r = rockA, d = rockB * 0.45 + rockA * 0.55;
	float s = q.y * 1.7 + q.x * 0.35, f = fract( s ), n = ah( vec3( floor( s ), 1.0, 2.0 ) );
	if ( lies.x > 0.15 ) { float wide = ( 0.3 + 0.35 * n ) * min( 1.0, lies.x ); r = mix( r, n > 0.55 ? rockB : d, cut( 0.02, f ) * ( 1.0 - cut( wide, f ) ) ); r = mix( r, d, cut( wide + 0.1, f ) * ( 1.0 - cut( wide + 0.16, f ) ) ); }
	if ( lies.y > 0.6 ) { float m = an( q * 1.35 + 5.0 ); r = mix( r, d, cut( 0.54, m ) ); r = mix( r, rockB, cut( 0.64, m ) ); }
	if ( lies.w > 0.4 ) { vec3 g = p * 5.5 + w * 1.5, e = floor( g ); vec3 o = vec3( ah( e ), ah( e + 3.0 ), ah( e + 7.0 ) ) * 0.5 + 0.25; float l = length( fract( g ) - o ), h = ah( e + 11.0 ); r = mix( r, h > 0.45 ? rockC : rockB, ( 1.0 - cut( 0.12 + 0.3 * h * min( 1.0, lies.w * 0.6 ), l ) ) * step( 1.0 - 0.42 * lies.w, ah( e + 19.0 ) ) ); }
	if ( lies.z > 0.15 ) { float v = abs( an( q * 0.95 + 3.0 ) - 0.5 ); r = mix( r, rockC, 1.0 - cut( 0.006 + 0.017 * lies.z, v ) ); if ( lies.z > 0.8 ) r = mix( r, rockC, 0.7 * ( 1.0 - cut( 0.006, abs( an( q * 2.1 + 11.0 ) - 0.5 ) ) ) ); }
	diffuseColor.rgb *= r * mix( 1.0, 0.7, wet ); }`,
    glow: `totalEmissiveRadiance += sky * edgeOn * ( 0.22 + 0.5 * wet );
	if ( through > 0.0 ) { vec3 v = normalize( vLand - cameraPosition ); float back = smoothstep( 0.3, 0.97, dot( v, sunAt ) ), thin = 1.0 - abs( dot( normalize( vViewPosition ), normal ) );
	totalEmissiveRadiance += through * diffuseColor.rgb * vec3( 1.0, 0.8, 0.56 ) * ( bright * ( 0.1 + 0.34 * smoothstep( -0.7, 0.8, dot( v, sunAt ) ) ) * ( 0.55 + 0.9 * thin ) + 0.05 * ( 1.0 - dark ) );      // at any hour some of the light comes through, more where it is thin
	totalEmissiveRadiance += through * low * ( 0.22 + 0.78 * back ) * mix( vec3( 1.0, 0.3, 0.05 ), vec3( 1.0, 0.74, 0.38 ), clamp( diffuseColor.g * 1.25, 0.0, 1.0 ) ) * ( 0.35 + 0.85 * diffuseColor.g ); }`,
  });
}
// The same without a figure: whatever color its corners have.
export const stone = () => patched(new THREE.MeshPhongMaterial({ shininess: 70, specular: 0x333333, flatShading: true, vertexColors: true }), {}, {}, { pars: '', color: 'diffuseColor.rgb *= mix( 1.0, 0.72, wet );', glow: 'totalEmissiveRadiance += sky * edgeOn * ( 0.16 + 0.5 * wet );' });
// Plain matter in a color an instance (or a corner) has, with a light of its own: attribute aGlow (an instance or a corner), 0 to 1 and over, in that color. glass: colored through, the sun behind lighting it up.
export function glowing({ glass = false, shininess = 60, side = THREE.FrontSide, vertexColors = false, sheen = 0.3 } = {}) {
  return patched(new THREE.MeshPhongMaterial({ shininess: glass ? 110 : shininess, specular: glass ? 0x999999 : 0x333333, side, vertexColors, flatShading: true }), {}, { pars: 'attribute float aGlow; varying float vGlow;', main: 'vGlow = aGlow;' }, {
    pars: 'varying float vGlow;', glow: `totalEmissiveRadiance += diffuseColor.rgb * vGlow + sky * edgeOn * ${sheen.toFixed(2)};` + (glass ? ' { vec3 v = normalize( vLand - cameraPosition ); float back = smoothstep( -0.2, 0.95, dot( v, sunAt ) ), rim = 1.0 - abs( dot( normalize( vViewPosition ), normal ) ); totalEmissiveRadiance += diffuseColor.rgb * ( 0.16 + 0.5 * back ) * ( 1.0 - dark ) * ( 0.45 + 0.9 * rim * rim ); }' : ''),
  });
}
// The moon's own glass: lit by night on the side the real moon is lit tonight (toward: the way that is, in the piece's own space), a facet at a time.
export function moonglass(toward) {
  return patched(new THREE.MeshPhongMaterial({ shininess: 90, specular: 0x444444, flatShading: true, vertexColors: true }), { toward }, { pars: 'attribute vec3 aFace; flat varying vec3 vNo;', main: 'vNo = aFace;' }, { pars: 'uniform vec3 toward; flat varying vec3 vNo;\n',
    glow: 'totalEmissiveRadiance += sky * edgeOn * 0.3 + diffuseColor.rgb * vec3( 1.0, 0.95, 0.82 ) * dark * ( 0.035 + 0.95 * smoothstep( -0.06, 0.25, dot( vNo, toward ) ) ) + diffuseColor.rgb * vec3( 1.0, 0.5, 0.25 ) * low * 0.25;' });
}
// Light lying on the ground: flat many-sided patches with a soft rim, added to what is there. frame: set each one's place, size and color.
// stain: what is under it is dyed rather than lit, as by the sun through colored glass.
export function patches(n, stain = false) {
  const p = [], c = [], S = 9; for (let i = 0; i < S; i++) { const a = i * Math.PI * 2 / S, b = (i + 1) * Math.PI * 2 / S, P = (r, t) => [Math.sin(t) * r, 0, Math.cos(t) * r], q = [[P(0, 0), 1], [P(0.72, a), 0.85], [P(0.72, b), 0.85], [P(0.72, a), 0.85], [P(1, a), 0], [P(1, b), 0], [P(0.72, a), 0.85], [P(1, b), 0], [P(0.72, b), 0.85]]; for (const [v, k] of q) { p.push(...v); c.push(k, k, k); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const I = new THREE.InstancedMesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n);
  if (stain) { I.material.blending = THREE.MultiplyBlending; I.material.premultipliedAlpha = true; I.material.onBeforeCompile = function (s, r) { THREE.Material.prototype.onBeforeCompile.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', '').replace('#include <color_fragment>', 'diffuseColor.rgb = vColor.rgb;').replace('#include <opaque_fragment>', 'gl_FragColor = vec4( vColor.rgb, 1.0 );'); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', 'vColor = vec4( mix( vec3( 1.0 ), instanceColor, color.r ), 1.0 );'); }; I.material.customProgramCacheKey = () => 'art stain'; }
  I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); I.frustumCulled = false; I.renderOrder = 3; return I;
}

// ---- Colors out of white light ----
// What a fine ruling does with the sun (a compact disc, a beetle's back): each flat facet a color that goes by where the sun is and where you are, worked out once a facet. Its rulings run round its middle. No texture, no second picture: it costs what paint does.
export function ruled() {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...LIT }, vertexShader: `attribute vec3 aMid, aFace; uniform vec3 sunAt, sky; uniform float bright, dark, low; flat varying vec3 vCol; varying float vFar;
vec3 hue( float x ) { return clamp( vec3( 1.0 - abs( x - 0.82 ) * 3.6 + max( 0.0, 0.5 - abs( x - 0.02 ) * 5.0 ), 1.0 - abs( x - 0.5 ) * 3.4, 1.0 - abs( x - 0.18 ) * 3.6 ), 0.0, 1.0 ); }
void main() {
	vec3 mid = ( modelMatrix * vec4( aMid, 1.0 ) ).xyz, n = normalize( mat3( modelMatrix ) * aFace ), v = normalize( cameraPosition - mid ), r = normalize( mat3( modelMatrix ) * vec3( aMid.xy, 0.0 ) ); if ( dot( v, n ) < 0.0 ) n = - n;
	float lit = dot( sunAt, n ) > 0.0 ? 1.0 : 0.35, path = abs( dot( r, sunAt ) + dot( r, v ) ) * 3.1, across = dot( cross( n, r ), sunAt ) + dot( cross( n, r ), v ); vec3 c = vec3( 0.0 );
	for ( int k = 1; k < 4; k ++ ) { float x = ( path / float( k ) - 0.42 ) / 0.36; if ( x > 0.0 && x < 1.0 ) c += hue( x ) / sqrt( float( k ) ); }
	vec3 base = sky * ( 0.2 + 0.3 * pow( 1.0 - abs( dot( v, n ) ), 2.0 ) ) + vec3( 0.03 ) + bright * 0.12 * max( 0.0, dot( n, sunAt ) );
	vCol = base + c * ( ( 0.4 + 1.1 * exp( - across * across * 1.6 ) ) * lit * bright + 0.2 * sky * ( 1.0 - bright ) ) * vec3( 1.0, 0.95 - 0.2 * low, 0.95 - 0.35 * low ); vFar = distance( mid, cameraPosition ); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4( position, 1.0 );
}`, fragmentShader: `uniform vec3 sky; flat varying vec3 vCol; varying float vFar; void main() { gl_FragColor = vec4( mix( vCol, sky, smoothstep( 150.0, 1400.0, vFar ) ), 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}` });
}
export const RAINBOW = [[0.95, 0.12, 0.1], [1, 0.45, 0.08], [1, 0.88, 0.15], [0.25, 0.85, 0.3], [0.12, 0.7, 0.85], [0.18, 0.3, 0.95], [0.52, 0.18, 0.85]];
