// How the near ground is drawn (main.js tileSteps, tiles of 1 m squares): crisp, the way everything that stands on it is.
// The ground is drawn from a point a metre, and what lies there used to be a colour on each point, so the edge of every trail and road
// was a smear a metre wide with a saw's teeth (Finn, 2026-12-25, of a mock-up without them: "great calls. more work on the ground").
// Now a point holds, for each LAYER there may be, its colour and how far inside its edge the point is (4 bytes a layer). A distance runs
// smoothly from point to point where a colour can't, so the shader finds the edge itself, as sharp as the screen, however coarse the points.
// The layers lie one on another in this order, over the woods' floor (the `color` attribute, whose fourth channel is the shade of the trees).
import * as THREE from 'three';

export const LAYERS = ['meadow', 'bare', 'ledge', 'trail', 'gravel', 'road'];
const name = k => 'lay' + k[0].toUpperCase() + k.slice(1), vary = k => 'vL' + k[0].toUpperCase() + k.slice(1);
const SPAN = 4;                            // metres from the least distance a byte can hold to the greatest

// A tile's layers, for n points. set(layer, i, colour, d): d metres inside the layer's edge (less than nothing: outside).
export function layersFor(n) {
  const of = Object.fromEntries(LAYERS.map(k => [k, new Uint8Array(n * 4)]));
  const byte = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  return {
    set(k, i, c, d) {
      const a = of[k]; i *= 4;             // (the root of a colour, so the dark ones keep their shades in a byte)
      a[i] = byte(Math.sqrt(c.r)); a[i + 1] = byte(Math.sqrt(c.g)); a[i + 2] = byte(Math.sqrt(c.b)); a[i + 3] = byte(0.5 + d / SPAN);
    },
    onto(geo) { for (const k of LAYERS) geo.setAttribute(name(k), new THREE.BufferAttribute(of[k], 4, true)); },
  };
}

// How far (x, z) is from the edge of the nearest path of each kind (negative on it; 9 when there is none within a few metres).
// Their segments are kept by 8 m square, so a look-up reads nine squares.
export function createGaps(paths) {
  const B = 8, squares = new Map(), at = (i, j) => i * 8192 + j, KIND = { road: 'road', gravel: 'gravel', dirt: 'trail', mud: 'trail', rock: 'rock' };
  for (const p of paths) {
    const kind = KIND[p.surface];
    if (kind) for (let i = 0; i + 3 < p.pts.length; i += 2) {
      const [ax, az, bx, bz] = [p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3]], key = at(Math.floor((ax + bx) / 2 / B), Math.floor((az + bz) / 2 / B));
      if (!squares.has(key)) squares.set(key, []);
      squares.get(key).push({ kind, ax, az, dx: bx - ax, dz: bz - az, h0: p.wide?.[i / 2] ?? p.half, h1: p.wide?.[i / 2 + 1] ?? p.half });
    }
  }
  return (x, z, out = {}) => {
    out.road = out.gravel = out.trail = out.rock = 9;
    const bi = Math.floor(x / B), bj = Math.floor(z / B);
    for (let j = bj - 1; j <= bj + 1; j++) for (let i = bi - 1; i <= bi + 1; i++) {
      const list = squares.get(at(i, j));
      if (list) for (const s of list) {
        const px = x - s.ax, pz = z - s.az, u = Math.max(0, Math.min(1, (px * s.dx + pz * s.dz) / (s.dx * s.dx + s.dz * s.dz || 1)));
        const d = Math.hypot(px - s.dx * u, pz - s.dz * u) - s.h0 - (s.h1 - s.h0) * u;
        if (d < out[s.kind]) out[s.kind] = d;
      }
    }
    return out;
  };
}

// The material: Lambert as before, with the layers put together in place of the one colour. What it adds to three's own chunks comes after
// sky.js's (whose fog, clouds, haze and tree shade it keeps), so it is made by changing the shader's text, not the chunks.
export function groundMaterial() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  mat.defines = { WL_GROUND: '' };
  const sky = mat.onBeforeCompile;         // sky.js's, on every material: the light and weather uniforms
  mat.onBeforeCompile = function (shader, renderer) {
    sky?.call(this, shader, renderer);
    const each = f => LAYERS.map(f).join('\n');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${each(k => `attribute vec4 ${name(k)};\nvarying vec4 ${vary(k)};`)}\nvarying vec3 vEven;\nflat varying float vFacet;`)
      .replace('#include <color_vertex>', `#include <color_vertex>\n${each(k => `${vary(k)} = ${name(k)};`)}\nvEven = normalMatrix * normal;\nvFacet = fract( sin( dot( position.xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
${each(k => `varying vec4 ${vary(k)};`)}
varying vec3 vEven;
flat varying float vFacet;
float wlEven, wlStone, wlUnder;
vec3 wlBlock;
// How much of a layer shows: all inside its edge, none outside, over a pixel or so.
float wlIn( float d ) { float w = max( fwidth( d ) * 0.75, 0.02 ); return smoothstep( - w, w, d ); }
#define WL_D( L ) ( ( L.a - 0.5 ) * ${SPAN.toFixed(1)} )
#define WL_C( L ) ( L.rgb * L.rgb )`)
      .replace('#include <color_fragment>', `{
  vec2 q = vWorldLight.xz;
  float off = distance( vWorldLight, cameraPosition ), near = 1.0 - smoothstep( 60.0, 150.0, off );
  // An edge wanders: a hand's breadth on dirt, less on gravel, next to nothing on a road.
  float wob = sin( q.x * 1.9 + 1.7 * sin( q.y * 0.9 ) ) + 0.8 * sin( q.y * 2.6 + 1.3 * sin( q.x * 1.4 ) ) + 0.45 * sin( ( q.x - q.y ) * 5.1 );
  float facet = 1.0 + 0.1 * ( vFacet - 0.5 ) * near;
  vec3 c = vColor.rgb * facet;
  float dMeadow = WL_D( vLMeadow ) + 0.16 * wob, dBare = WL_D( vLBare ) + 0.1 * wob, dLedge = WL_D( vLLedge );
  // Bare rock breaks along its joints: beds a foot or two thick, each broken in blocks of its own lengths, and its edge goes by them.
  if ( dLedge > -0.8 ) {
    vec3 p = vWorldLight + 0.5 * sin( vWorldLight.yzx * 0.43 + 1.3 );
    float deep = dot( p, vec3( 0.13, 1.1, 0.21 ) ), bed = floor( deep ), own = fract( sin( bed * 91.7 ) * 4375.85 );
    vec2 b = floor( vec2( dot( p.xz, vec2( 0.38, 0.17 ) ), dot( p.xz, vec2( -0.2, 0.47 ) ) ) * ( 0.75 + 0.5 * own ) + 17.0 * own );
    wlBlock = fract( sin( vec3( dot( b, vec2( 127.1, 311.7 ) ) + bed * 74.7, dot( b, vec2( 269.5, 183.3 ) ) + bed * 46.1, dot( b, vec2( 113.5, 271.9 ) ) + bed * 124.6 ) ) * 43758.5453 );
    wlUnder = 1.0 - smoothstep( 0.0, 0.16, deep - bed );   // the dark under each bed's lip
    dLedge += 0.7 * ( wlBlock.z - 0.6 );
  }
  float dTrail = WL_D( vLTrail ) + 0.055 * wob, dGravel = WL_D( vLGravel ) + 0.03 * wob, dRoad = WL_D( vLRoad ) + 0.008 * wob;
  c = mix( c, WL_C( vLMeadow ) * facet, wlIn( dMeadow ) );
  c = mix( c, WL_C( vLBare ) * facet, wlIn( dBare ) );
  float ledge = wlIn( dLedge );
  c = mix( c, WL_C( vLLedge ), ledge );
  // Beside a trail the ground is trodden dark, and its own rim is a little darker than its middle; a road sits in cut earth.
  c *= 1.0 - 0.3 * smoothstep( -0.45, 0.0, dTrail );
  c = mix( c, WL_C( vLTrail ) * ( 1.04 - 0.16 * smoothstep( -0.6, 0.0, - dTrail ) ), wlIn( dTrail ) );
  c *= 1.0 - 0.28 * smoothstep( -0.4, 0.0, dGravel );
  c = mix( c, WL_C( vLGravel ) * ( 1.03 - 0.12 * smoothstep( -0.5, 0.0, - dGravel ) ), wlIn( dGravel ) );
  c *= 1.0 - 0.3 * smoothstep( -0.35, 0.0, dRoad );
  c = mix( c, WL_C( vLRoad ), wlIn( dRoad ) );
  float path = max( wlIn( dTrail ), max( wlIn( dGravel ), wlIn( dRoad ) ) );
  wlStone = ledge * ( 1.0 - path );
  wlEven = max( wlIn( dRoad ), 0.6 * max( wlIn( dTrail ), wlIn( dGravel ) ) );
  diffuseColor.rgb *= c;
}
#ifdef WL_GROUND
  diffuseColor.rgb *= 1.0 - wlShady * ( 1.0 - vColor.a );
#endif`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
normal = normalize( mix( normal, normalize( vEven ), wlEven ) );
if ( wlStone > 0.0 ) {   // lit by the lie of the whole bank (its steep triangles are slivers), each block its own shade and tilt
  float far = 1.0 - smoothstep( 50.0, 130.0, distance( vWorldLight, cameraPosition ) );
  normal = normalize( mix( normal, normalize( vEven ), 0.85 * wlStone ) + mat3( viewMatrix ) * ( wlBlock - 0.5 ) * 0.6 * wlStone * far );
  diffuseColor.rgb *= 1.0 + ( 0.16 * ( wlBlock.x - 0.5 ) - 0.2 * wlUnder ) * wlStone * far;
}`);
  };
  mat.customProgramCacheKey = () => 'ground';
  return mat;
}
