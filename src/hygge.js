// Night light the way a Swedish or Danish town does it (Finn, 2026-12-28: "for lighting at night, think swedish/danish hygge"): many small warm lights, low down,
// each with something you can see it come from, and real dark between them. Of the lantern flood, the same day: "a little more sparse and intentional", and "some of other colors when it's cool"; so few, each where it belongs, and now and then a red or green shade. Looks only: nothing here is solid and no dice of the map's are thrown.
//
// Two things. A lit window is a room with a lamp in it, not a bright sheet: a hanging lamp, a table lamp on the sill, three candles, or in the dark months the
// candle arch and the paper star of a Swedish December (ROOM, worked into the material the window already has, so no draw call and no triangle). And the small lights
// out of doors, by the doors and on the café tables: their glow in the air and a candle in a jar (createSmallLights), two draw calls for a whole map.
// No real lights: one point light would cost every material in the scene.
import * as THREE from 'three';

export const FLAME = [1, 0.48, 0.11];                    // the one colour, linear, a candle's yellow: windowlight.js's GOLD, for the air round a flame
export const HYGGE = { hyYule: { value: 0 } };
// year: the month, 0 to 12. The stars and the arches go up at Advent and come down in the middle of January, as they do.
export const seasonOf = year => { const m = ((year % 12) + 12) % 12; HYGGE.hyYule.value = m > 10.85 || m < 0.6 ? 1 : 0; };

// hyRoom(uv, is): what a pane gives out, linear, about 1 where it is brightest. uv: 0 to 1 across it and up it. is: how wide it is in centimetres, and its height
// in steps of 2 cm times 256 with its own number (0 to 255) added. More than 1.45 m wide is a shop, with a lamp over each half of it (the bar of the window stands in its middle) and its goods against the light.
export const ROOM = `
uniform float hyYule;
float hyH( float n ) { return fract( sin( n * 12.9898 + 4.1 ) * 43758.5453 ); }
float hyIn( float d, float a ) { return 1.0 - smoothstep( -a, a, d ); }
vec3 hyRoom( vec2 uv, vec2 is ) {
  float seed = mod( is.y, 256.0 ); vec2 S = vec2( is.x, floor( is.y / 256.0 ) * 2.0 ) * 0.01, p = uv * S;
  float a = clamp( max( fwidth( p.x ), fwidth( p.y ) ) * 0.7, 0.003, 0.2 ), far = smoothstep( 0.05, 0.16, a );
  bool shop = S.x > 1.45;
  float n = shop ? 2.0 * max( 1.0, floor( S.x / 5.0 + 0.5 ) ) : 1.0, cell = S.x / n, k = floor( clamp( p.x / cell, 0.0, n - 0.01 ) ), x = p.x - ( k + 0.5 ) * cell, r = hyH( seed );
  vec3 wood = vec3( 1.0, 0.405, 0.08 ), hot = vec3( 1.0, 0.72, 0.3 ), c; float glow = 0.0, core = 0.0, dark = 0.0;
  if ( !shop && r < 0.36 ) x += S.x * ( r < 0.18 ? 0.23 : -0.23 );      // clear of the bar down the middle
  if ( shop || r < 0.36 ) {                              // a lamp hung low, its shade dark on top and lit under
    float y = S.y * ( shop ? 0.7 : 0.66 ) + 0.06 * ( hyH( seed + k ) - 0.5 ), w = shop ? 0.2 : 0.17; vec2 q = vec2( x, p.y - y );
    glow = exp( -dot( q + vec2( 0.0, 0.16 ), q + vec2( 0.0, 0.16 ) ) * ( shop ? 1.7 : 3.6 ) );
    dark = max( hyIn( abs( q.x ) - 0.008, a ) * step( 0.0, q.y ), hyIn( abs( q.x ) - w * ( 1.0 - q.y / 0.15 ), a ) * step( 0.0, q.y ) * step( q.y, 0.13 ) );
    core = hyIn( length( q * vec2( 0.5, 1.6 ) + vec2( 0.0, 0.02 ) ) - 0.055, a ) * step( q.y, 0.004 );
  } else if ( r < 0.6 ) {                                // a table lamp on the sill, to one side
    vec2 q = vec2( p.x - S.x * ( r < 0.48 ? 0.32 : 0.68 ), p.y );
    glow = exp( -dot( q - vec2( 0.0, 0.26 ), q - vec2( 0.0, 0.26 ) ) * 4.2 );
    dark = hyIn( max( abs( q.x ) - 0.016, q.y - 0.17 ), a ); core = 0.8 * hyIn( max( abs( q.x ) - 0.13 + ( q.y - 0.17 ) * 0.42, abs( q.y - 0.255 ) - 0.085 ), a );
#ifndef HY_PLAIN
    float t = hyH( seed + 3.3 ); hot = t < 0.16 ? vec3( 0.95, 0.2, 0.07 ) : t < 0.3 ? vec3( 0.28, 0.62, 0.24 ) : hot;      // a red shade here and there, or a green one
#endif
  } else if ( hyYule > 0.5 && r > 0.84 ) {               // a paper star
    vec2 q = vec2( p.x - S.x * 0.5, p.y - S.y * 0.6 ); float t = atan( q.x, q.y ), f = abs( fract( t * 7.0 / 6.28318 ) - 0.5 ) * 2.0, R = mix( 0.2, 0.085, 1.0 - f );
    glow = exp( -dot( q, q ) * 4.5 ); core = hyIn( length( q ) - R, a ) * ( 0.6 + 0.4 * f );
  } else {                                               // candles on the sill: three, or the arch of seven
    vec2 q = vec2( p.x - S.x * 0.5, p.y ); float N = hyYule > 0.5 ? 3.0 : 1.0, gap = hyYule > 0.5 ? 0.085 : 0.16, i = clamp( floor( q.x / gap + 0.5 ), -N, N );
    float top = hyYule > 0.5 ? 0.34 - 0.05 * abs( i ) : 0.13 + 0.09 * hyH( seed + i + 9.0 ); q.x -= i * gap;
    glow = exp( -( p.x - S.x * 0.5 ) * ( p.x - S.x * 0.5 ) * 4.0 - ( p.y - 0.28 ) * ( p.y - 0.28 ) * 4.0 );
    dark = 0.7 * hyIn( max( abs( q.x ) - 0.011, q.y - top ), a ); core = hyIn( length( ( q - vec2( 0.0, top + 0.035 ) ) * vec2( 1.0, 0.5 ) ) - 0.013, a );
  }
  c = wood * ( 0.13 + 0.72 * glow ) + vec3( 0.0, 0.13, 0.05 ) * glow * glow;
  if ( shop ) {                                          // shelves and goods, seen against the light
    float g = floor( p.x / 0.34 ), up = S.y * ( 0.12 + 0.24 * hyH( seed + g * 3.7 ) ) * step( 0.25, hyH( g + seed * 1.7 ) );
    c *= 1.0 - 0.62 * hyIn( p.y - up, a );
  }
  c *= 1.0 - 0.8 * clamp( dark, 0.0, 1.0 ); c = mix( c, hot * 1.25, clamp( core, 0.0, 1.0 ) );
  float edge = min( p.x, S.x - p.x ); c *= 0.62 + 0.38 * smoothstep( 0.0, 0.16, edge );
  return mix( c, wood * ( shop ? 0.5 : 0.4 ) + vec3( 0.0, 0.05, 0.02 ), far );
}
`;
export const PANE = { vertex: 'attribute vec4 pane;\nvarying vec2 vPaneAt;\nflat varying vec2 vPaneIs;', set: 'vPaneAt = pane.xy * 0.001; vPaneIs = pane.zw;', fragment: 'varying vec2 vPaneAt;\nflat varying vec2 vPaneIs;' + ROOM };
// One corner of a pane, as four 16-bit numbers: u and v from 0 to 1, metres, and a number of its own. A mesh with no such attribute reads as no pane at all.
export const paneAt = (u, v, w, h, seed) => [Math.round(Math.min(1, Math.max(0, u)) * 1000), Math.round(Math.min(1, Math.max(0, v)) * 1000), Math.round(w * 100), Math.min(255, Math.round(h * 50)) * 256 + (seed & 255)];
export const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

// For a group of small Lambert boxes that is about to be baked into one mesh (townMesh.js): panes is a Map from a box in it to { w, h, seed, side } (side: 0 if it
// lies along x, 1 along z). Seed 255 is a room nobody is in. Call it before the baking, and what it returns after.
export function roomsFor(group, panes) {
  const out = []; group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh) return; const p = panes.get(o), geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) out.push(...(p ? paneAt((p.side ? a.getZ(i) : a.getX(i)) / p.w + 0.5, a.getY(i) / p.h + 0.5, p.w, p.h, p.seed) : [0, 0, 0, 0]));
  });
  return () => {
    const m = group.children[0]; if (group.children.length !== 1 || m.geometry.attributes.position.count * 4 !== out.length) return;
    m.geometry.setAttribute('pane', new THREE.BufferAttribute(new Uint16Array(out), 4));
    const mat = m.material; mat.onBeforeCompile = function (s, renderer) {
      THREE.Material.prototype.onBeforeCompile.call(this, s, renderer); Object.assign(s.uniforms, HYGGE);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PANE.vertex).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PANE.set);
      // Each comes on in its own minute of the dusk, and all are on before any of them lights the street.
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PANE.fragment).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if ( vPaneIs.x > 0.5 ) { float hyS = mod( vPaneIs.y, 256.0 ), hyK = emissive.r / 0.85, hyT = 0.3 * hyH( hyS + 0.5 ); totalEmissiveRadiance = hyS > 254.5 ? vec3( 0.0 ) : hyRoom( vPaneAt, vPaneIs ) * smoothstep( hyT, hyT + 0.12, hyK ) * ( 0.75 + 0.25 * hyK ); diffuseColor.rgb *= 1.0 - 0.7 * hyK; }`);
    };
    mat.customProgramCacheKey = () => 'hygge-panes';
  };
}

// Panes that are pieces of a mesh of their own (Slack Line's portholes, Half Step's windows): geos stands upright, each a flat pane. light(k, by day's colour): 0 to 1.
export function roomGlass(geos) {
  const pos = [], is = [], on = { value: 0 }, A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
  for (const g of geos) {
    const p = (g.index ? g.toNonIndexed() : g).attributes.position, at = i => A.fromBufferAttribute(p, i).clone(), o = at(0);
    N.crossVectors(at(1).sub(o), B.copy(at(2)).sub(o)).normalize(); const X = new THREE.Vector3(N.z, 0, -N.x).normalize(), q = []; let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (let i = 0; i < p.count; i++) { const v = at(i), x = v.dot(X); q.push([x, v.y]); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, v.y); d = Math.max(d, v.y); pos.push(v.x, v.y, v.z); }
    const seed = Math.floor(hash(o.x + o.y * 3.1, o.z) * 250); for (const [x, y] of q) is.push(...paneAt((x - a) / (b - a), (y - c) / (d - c), b - a, d - c, seed));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('pane', new THREE.BufferAttribute(new Uint16Array(is), 4));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial()); m.material.onBeforeCompile = function (s, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, renderer); Object.assign(s.uniforms, HYGGE, { hyOn: on });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PANE.vertex).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PANE.set);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float hyOn;\n' + PANE.fragment).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, hyRoom( vPaneAt, vPaneIs ) * 0.85, hyOn );');
  };
  m.material.customProgramCacheKey = () => 'hygge-glass';
  m.userData.light = (k, color) => { on.value = k; m.material.color.copy(color); };
  return m;
}

// list: { x, y, z, r: how far its glow reaches, k: how strong, jar: a candle in a glass stands there }.
export function createSmallLights(list) {
  const group = new THREE.Group(), n = list.length; group.name = 'small lights'; group.visible = false;
  const u = { on: { value: 0 }, at: { value: 0 }, tall: { value: 900 }, tint: { value: new THREE.Color(...FLAME) }, fog: { value: new THREE.Vector2(1e6, 2e6) } }, jars = list.filter(q => q.jar);
  if (n) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(q => [q.x, q.y, q.z]), 3)); g.setAttribute('is', new THREE.Float32BufferAttribute(list.flatMap((q, i) => [q.r, q.k ?? 1, i % 97, q.jar ? 1 : 0]), 4));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 is; uniform float on, at, tall; uniform vec2 fog; varying float vK;
        void main() { vec4 e = modelViewMatrix * vec4( position, 1.0 ); float d = -e.z, f = 1.0 - ( 0.05 + 0.13 * is.w ) * ( 0.5 + 0.3 * sin( at * 7.1 + is.z * 5.0 ) + 0.2 * sin( at * 13.7 + is.z * 9.0 ) );
          vK = on * is.y * f * exp( -d * 0.004 ) * ( 1.0 - smoothstep( fog.x, fog.y, d ) ); e.xyz *= 1.0 - min( 0.25, 0.3 * is.x ) / max( d, 1.0 );      // a little nearer the eye, or half of it is in the wall
          gl_Position = projectionMatrix * e; gl_PointSize = vK > 0.004 ? clamp( tall * projectionMatrix[1][1] * is.x / max( d, 0.5 ), 2.0, tall * 0.4 ) : 0.0; }`,
      fragmentShader: `uniform vec3 tint; varying float vK; void main() { float k = max( 0.0, 1.0 - length( gl_PointCoord - 0.5 ) * 2.0 ); gl_FragColor = vec4( tint * vK * ( 0.16 * k * k + 0.4 * pow( k, 6.0 ) ), 1.0 ); }` }));
    m.onBeforeRender = r => { u.tall.value = r.getRenderTarget()?.height ?? r.domElement.height; }; m.userData.noMirror = true; m.renderOrder = 2; group.add(m);
  }
  const glass = new THREE.MeshBasicMaterial({ color: 0x000000 }), M = new THREE.Matrix4();
  if (jars.length) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 7), glass, jars.length); jars.forEach((q, i) => m.setMatrixAt(i, M.makeTranslation(q.x, q.y, q.z))); m.computeBoundingSphere(); group.add(m); }
  return { group, count: n, frame(night, fog) {
    const k = THREE.MathUtils.smoothstep(night, 0.2, 0.5); group.visible = k > 0; if (!k) return;
    u.on.value = k; u.at.value = performance.now() / 1000 % 3600; if (fog) u.fog.value.set(fog.near, fog.far); glass.color.setRGB(k, 0.5 * k, 0.16 * k);
  } };
}
