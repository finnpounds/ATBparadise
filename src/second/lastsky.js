// The last sky of Second Best Day Ever, over the real world and never the game's: chapter eleven has its beginning, chapter twelve all of it.
// Finn, 2026-12-24: "something outside of human natural beauty that could still exist on this earth somehow ... a special Northern Lights or
// something ... jaw-dropping with the color palette that would be jaw-dropping in real life". So it is made of two things that do exist, which
// nobody has ever had at once: mother-of-pearl clouds (they are real, very high up, just after the sun has gone) in long folded sheets that
// have every color along their edges, and northern lights that fall from one place nearly overhead all the way round to the ground.
//   const L = createLastSky(scene, camera);  L.frame(dt, k);  k 0 to 1: how much of it there is. L.gone().
// One dome, drawn behind everything but the sky it covers. It also lends its color to the fog and the lights while it is up, and gives it back.
import * as THREE from 'three';
import { MIRROR } from '../looks.js';

const FRAG = `
uniform float t, k, wide; uniform vec3 crown, sun; varying vec3 vD;
float h2( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float ns( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { float s = 0.0, a = 0.5; for ( int i = 0; i < 4; i ++ ) { s += a * ns( p ); p = mat2( 1.6, 1.2, -1.2, 1.6 ) * p + 7.1; a *= 0.5; } return s; }
// The colors of a soap film, thin to thick, kept to the ones that glow: rose, apricot, pale gold, mint, turquoise, periwinkle, orchid, rose.
vec3 pearl( float x ) {
	x = fract( x ) * 7.0; float f = smoothstep( 0.0, 1.0, fract( x ) );
	vec3 a = vec3( 1.0, 0.36, 0.52 ), b = vec3( 1.0, 0.62, 0.36 ), c = vec3( 1.0, 0.9, 0.55 ), d = vec3( 0.42, 1.0, 0.68 ), e = vec3( 0.2, 0.86, 0.95 ), g = vec3( 0.4, 0.48, 1.0 ), h = vec3( 0.82, 0.4, 0.98 );
	return x < 1.0 ? mix( a, b, f ) : x < 2.0 ? mix( b, c, f ) : x < 3.0 ? mix( c, d, f ) : x < 4.0 ? mix( d, e, f ) : x < 5.0 ? mix( e, g, f ) : x < 6.0 ? mix( g, h, f ) : mix( h, a, f );
}
void main() {
	vec3 d = normalize( vD ); float h = max( d.y, 0.0 ), west = 0.5 + 0.5 * dot( normalize( d.xz + 1e-4 ), sun.xz );
	// The sky itself: an ember along the ground where the sun went, a band of clear green over it that evenings hardly ever have, then violet, then nearly black.
	vec3 low = mix( vec3( 0.42, 0.2, 0.46 ), vec3( 1.0, 0.45, 0.2 ), west * west );
	vec3 sky = mix( low, mix( vec3( 0.36, 0.26, 0.62 ), vec3( 0.98, 0.72, 0.5 ), west * west * west ), smoothstep( 0.0, 0.09, h ) );
	sky = mix( sky, mix( vec3( 0.1, 0.12, 0.36 ), vec3( 0.2, 0.56, 0.54 ), west ), smoothstep( 0.06, 0.24, h ) );
	sky = mix( sky, vec3( 0.045, 0.05, 0.2 ), smoothstep( 0.18, 0.5, h ) );
	sky = mix( sky, vec3( 0.008, 0.012, 0.06 ), smoothstep( 0.4, 0.95, h ) );
	// Stars, coming through.
	vec2 sp = d.xz / ( 1.0 + h ) * 95.0, si = floor( sp ); float sr = h2( si + 3.7 ), sd = length( fract( sp ) - 0.5 - 0.3 * ( vec2( h2( si ), h2( si + 9.1 ) ) - 0.5 ) );
	sky += vec3( 0.9, 0.93, 1.0 ) * step( 0.9, sr ) * smoothstep( 0.13, 0.02, sd ) * smoothstep( 0.2, 0.6, h ) * ( 0.45 + 0.4 * sin( t * ( 1.0 + 3.0 * sr ) + sr * 60.0 ) );
	// The sheets: laid out flat a long way up and folded slowly over themselves, so they run together towards the ground.
	vec2 p = d.xz / ( h + 0.16 ) * 0.55; p = mat2( 0.86, 0.5, -0.5, 0.86 ) * p;
	vec2 q = vec2( fb( p * vec2( 0.55, 1.5 ) + vec2( t * 0.012, 0.0 ) ), fb( p * vec2( 0.6, 1.3 ) + vec2( 4.7, t * 0.01 ) ) );
	float body = fb( p * vec2( 0.42, 1.9 ) + 2.6 * q + vec2( t * 0.008, 3.1 ) ), grain = fb( p * vec2( 1.1, 9.0 ) + 4.0 * q );
	float sheet = smoothstep( 0.44, 0.7, body + 0.06 * ( grain - 0.5 ) ), rim = sheet * ( 1.0 - smoothstep( 0.62, 0.86, body ) );
	vec3 film = pearl( body * 3.4 + q.x * 1.8 - 0.35 * west + 0.12 * grain + t * 0.006 );
	film = mix( film, vec3( 1.0, 0.93, 0.88 ), 0.06 + 0.22 * smoothstep( 0.62, 0.85, body ) ) * ( 0.8 + 0.45 * grain );
	float up = smoothstep( 0.03, 0.17, h );
	sky = mix( sky, film, up * k * ( 0.72 * sheet * ( 0.35 + 0.65 * west ) + 0.25 * rim ) );
	// The lights: rays that all come down from the crown. ang: which ray; r: how far down it.
	vec3 ax = normalize( cross( crown, vec3( 0.0, 0.0, 1.0 ) ) ), ay = cross( crown, ax ); float r = acos( clamp( dot( d, crown ), -1.0, 1.0 ) ), ang = atan( dot( d, ay ), dot( d, ax ) );
	float lights = 0.0; vec3 glow = vec3( 0.0 );
	for ( int i = 0; i < 3; i ++ ) {
		float f = float( i ); vec2 c = vec2( cos( ang ), sin( ang ) );
		float bend = 0.55 * ( ns( c * ( 1.5 + 0.7 * f ) + vec2( t * 0.05 + 11.0 * f, 3.0 * f ) ) - 0.5 ), edge = ( 0.55 + 0.42 * f ) * mix( 0.4, 1.0, wide ) + bend, v = ( edge - r ) / ( 0.45 + 0.15 * f );
		float fine = ns( vec2( ang * ( 26.0 + 9.0 * f ) + 5.0 * ns( vec2( ang * 5.0, t * 0.12 + f ) ), t * 0.22 + 7.0 * f ) ), part = smoothstep( 0.25, 0.75, ns( c * 2.3 + vec2( 5.0 * f - t * 0.06, t * 0.04 ) ) );
		fine = mix( 0.6, fine, smoothstep( 0.05, 0.45, r ) ); float a = smoothstep( 0.0, 0.05, v ) * exp( - 2.6 * max( v, 0.0 ) ) * ( 0.3 + 0.9 * fine * fine ) * part;
		vec3 c0 = mix( vec3( 0.95, 0.25, 0.55 ), vec3( 0.16, 1.0, 0.62 ), smoothstep( 0.0, 0.14, v ) ); c0 = mix( c0, vec3( 0.12, 0.72, 1.0 ), smoothstep( 0.16, 0.42, v ) ); c0 = mix( c0, vec3( 0.86, 0.36, 1.0 ), smoothstep( 0.4, 0.85, v ) );
		glow += c0 * a * ( 1.05 - 0.18 * f );
	}
	// Where they meet, overhead, it opens.
	glow += mix( vec3( 1.0, 0.72, 0.5 ), vec3( 0.9, 0.4, 1.0 ), smoothstep( 0.05, 0.4, r ) ) * exp( - r * r * 14.0 ) * ( 0.7 + 0.3 * ns( vec2( cos( ang ), sin( ang ) ) * 2.0 + t * 0.1 ) ) * 0.4 * wide;
	sky += glow * k * smoothstep( 0.0, 0.1, h ) * ( 0.8 + 0.2 * sin( t * 0.35 ) );
	gl_FragColor = vec4( sky, smoothstep( 0.0, 0.35, k ) );
	#include <colorspace_fragment>
}`;

export function createLastSky(scene, camera, { sun = [-1, 0, 0.2], crown = [0.12, 0.95, -0.3], far = camera.far * 0.9, outdoors = false } = {}) {
  const u = { t: { value: 40 }, k: { value: 0 }, wide: { value: 1 }, crown: { value: new THREE.Vector3(...crown).normalize() }, sun: { value: new THREE.Vector3(...sun).setY(0).normalize() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: FRAG }));
  dome.frustumCulled = false; dome.renderOrder = -0.4; dome.layers.enable(MIRROR);   // in the lake too
  scene.add(dome); scene.userData.lastSky = dome;                               // nothing else colours the sky meanwhile (glowcapView.js)
  const lit = []; let heaps = null; scene.traverse(o => { if (o.isLight && !o.isPointLight) lit.push(o); if (o.material?.uniforms?.heaps) heaps = o; });
  let fair = 1; if (heaps) heaps.onBeforeRender = () => { heaps.material.uniforms.heaps.value *= fair; };   // not an ordinary cloud in it: they shrink away one by one. Asked at the last moment, because sky.js sets how many there are every frame
  const FOG = new THREE.Color(0x6a4f86), HEMI = new THREE.Color(0xb9a4ff), KEY = new THREE.Color(0x9fe8d8), GROUND = new THREE.Color(0x5a4a78), LOW = new THREE.Color(0xb06a9c), HIGH = new THREE.Color(0x2f3f86);
  // Outdoors the weather sets the fog and the water after the scene has had its turn, so there they take the sky's color as the picture is drawn:
  // the sea at the end of it was plain gray under all that.
  const before = scene.onBeforeRender, water = []; if (outdoors) scene.traverse(o => { const w = o.material?.uniforms; if (w?.glintDir && w.zenith && !water.includes(w)) water.push(w); });
  if (outdoors) scene.onBeforeRender = (...a) => { before(...a); const k = u.k.value; if (!k || !scene.background?.isColor) return; scene.fog.color.copy(scene.background).lerp(FOG, 0.75 * k); for (const w of water) { w.horizon.value.copy(scene.background).lerp(LOW, 0.8 * k); w.zenith.value.lerp(HIGH, 0.8 * k); } };
  return {
    dome, u,
    // After the game has set its own fog and lights for the frame. grow: how far down the lights reach, for the first of it.
    frame(dt, k, grow = 1) {
      u.t.value += dt; u.k.value = k; u.wide.value = grow; dome.visible = k > 0.002;
      dome.position.copy(camera.position); dome.scale.setScalar(far);
      fair = 1 - Math.min(1, k * 2.5);
      if (!k) return;
      const beat = 0.9 + 0.1 * Math.sin(u.t.value * 0.35);
      if (scene.fog) scene.fog.color.lerp(FOG, 0.75 * k);
      for (const l of lit) if (l.isHemisphereLight) { l.color.lerp(HEMI, 0.8 * k); l.groundColor.lerp(GROUND, 0.7 * k); l.intensity += (2.1 * beat - l.intensity) * k * 0.8; } else if (l.isDirectionalLight) l.color.lerp(KEY, 0.6 * k);
    },
    gone() { if (outdoors) scene.onBeforeRender = before; if (heaps) heaps.onBeforeRender = () => {}; dome.removeFromParent(); scene.userData.lastSky = null; dome.geometry.dispose(); dome.material.dispose(); },
  };
}
