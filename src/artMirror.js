// The polished sculptures really show what stands round them (Finn, 2026-12-28: "maybe some artfully placed mirrored things"), in this world's own way of drawing: cut in flat facets, each one flat color, whatever it faces: sky, a red tree, the water ("don't break too much from the beautiful low-poly nature of the game").
// What keeps it cheap (docs/art.md, "Mirrors"): the country round a piece is drawn once, small, from its middle, into the six sides of a cube, a side a frame as you come up to it, and again only when the light has changed. A facet looks its color up once. After that a mirror costs what plain paint does.
// Farther off it shows a plain sky over a plain land in the colors of the moment. It shows the place as it is now, never another season: that is for puddles (docs/story-water.md).
import * as THREE from 'three';
import { MIRROR } from './looks.js';
import { SHADE } from './shadows.js';

const NEAR = 75, LET_GO = 100, SIDE = 64, LIFT = 1.5;      // m: when a piece's country is drawn, when it is dropped; pixels a side; how high over its foot it looks from
const SIDES = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];     // a cube's sides as WebGL has them: the way each looks, and its up
const none = new THREE.CubeTexture(), SKY = { horizon: { value: new THREE.Color() }, sunAt: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, fog: { value: new THREE.Vector2(300, 900) } };
const VERT = `attribute vec3 aMid, aFace;
flat varying vec3 vCol; varying float vFar; uniform samplerCube round; uniform vec3 horizon, sunAt, sunCol, middle; uniform float ready;
// Where a look from o along d meets a ball of radius r round the piece, seen from the middle: near things then sit where they should.
vec3 meets( vec3 o, vec3 d, float r ) { float b = dot( o, d ), k = b * b - dot( o, o ) + r * r; return o + d * ( - b + sqrt( max( k, 0.0 ) ) ); }
void main() {
	vec4 p = vec4( position, 1.0 ), m = vec4( aMid, 1.0 ); vec3 n = aFace;
	#ifdef USE_INSTANCING
	p = instanceMatrix * p; m = instanceMatrix * m; n = mat3( instanceMatrix ) * n;
	#endif
	p = modelMatrix * p; m = modelMatrix * m; n = normalize( mat3( modelMatrix ) * n ); vec3 look = normalize( m.xyz - cameraPosition ); if ( dot( look, n ) > 0.0 ) n = - n;
	vec3 d = reflect( look, n ); float light = dot( horizon, vec3( 0.3, 0.5, 0.2 ) ), h = d.y;
	vec3 c = h > 0.0 ? mix( horizon, horizon * vec3( 0.42, 0.62, 0.95 ), pow( h, 0.6 ) ) : mix( vec3( 0.2, 0.26, 0.13 ), vec3( 0.11, 0.15, 0.06 ), min( 1.0, - h * 2.0 ) ) * light;
	if ( ready > 0.0 ) c = mix( c, textureLod( round, meets( m.xyz - middle, d, 28.0 ), 1.0 ).rgb, ready );
	vCol = c * vec3( 0.93, 0.95, 0.96 ) + sunCol * ( pow( max( dot( d, sunAt ), 0.0 ), 260.0 ) * 5.0 + pow( max( dot( d, sunAt ), 0.0 ), 24.0 ) * 0.14 );
	vFar = length( p.xyz - cameraPosition ); gl_Position = projectionMatrix * viewMatrix * p;
}`, FRAG = `flat varying vec3 vCol; varying float vFar; uniform vec3 horizon; uniform vec2 fog;
void main() {
	gl_FragColor = vec4( mix( vCol, horizon, smoothstep( fog.x, fog.y, vFar ) * 0.85 ), 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

// The polish of one piece whose middle is at (x, y, z).
export const polish = (x, y, z) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...SKY, round: { value: none }, ready: { value: 0 }, middle: { value: new THREE.Vector3(x, y + LIFT, z) } } });

// d: scene, camera, render(scene, camera) (the plain one, with no pond pictures: looks.js), renderer, lights, water: the sheets, sky: its group, sun: () => ({ dir, color }).
export function createMirrors(d) {
  const { scene, renderer } = d, type = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const cam = new THREE.PerspectiveCamera(90, 1, 0.4, 4000), clear = new THREE.Color(), v = new THREE.Vector3(); cam.layers.set(MIRROR); cam.userData.gathers = true;
  const cubes = [], count = { sides: 0 };
  function draw(target, side, camera, children) {
    const was = renderer.getRenderTarget(), kids = scene.children, bg = scene.background, alpha = renderer.getClearAlpha(), shade = renderer.shadowMap.autoUpdate; renderer.getClearColor(clear);
    scene.children = children; scene.background = null; renderer.setClearColor(0x000000, 0); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(target, side); renderer.clear(); d.render(scene, camera); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = shade; renderer.setClearColor(clear, alpha); scene.background = bg; scene.children = kids;
  }
  const lit = () => d.lights.map(l => { while (l.parent && l.parent !== scene) l = l.parent; return l; });
  function side(q, i) {
    const m = q.mat.uniforms.middle.value, [to, up] = SIDES[i]; cam.position.copy(m); cam.up.set(...up); cam.lookAt(v.set(...to).add(m)); cam.far = d.camera.far; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const lights = lit(), more = [d.sky, ...d.water], lent = []; for (const g of more) g.traverse(o => { if (!o.layers.isEnabled(MIRROR)) { o.layers.enable(MIRROR); lent.push(o); } });
    draw(q.cube.target, i, cam, scene.children.filter(o => o.visible && o !== q.group && (lights.includes(o) || more.includes(o) || o.layers.isEnabled(MIRROR)))); for (const o of lent) o.layers.disable(MIRROR); count.sides++;
  }
  return {
    count,
    // Every frame. list: the polished pieces drawn by now, { mat, group, x, z }; at: where you are; when: a number that changes as the light does.
    frame(dt, list, at, when) {
      SKY.horizon.value.copy(scene.background); const S = d.sun(); SKY.sunAt.value.copy(S.dir); SKY.sunCol.value.copy(S.color); if (scene.fog?.isFog) SKY.fog.value.set(scene.fog.near, scene.fog.far); const on = d.on();
      let best = null, near = NEAR, drew = false; for (const q of list) { const l = q.far = Math.hypot(q.x - at.x, q.z - at.z); if (q.cube && (l > LET_GO || !on)) { q.cube.by = null; q.cube = null; q.mat.uniforms.round.value = none; q.mat.uniforms.ready.value = 0; } if (l < near) { near = l; best = q; } }
      SHADE.all = !!on && near < NEAR;                          // a piece shows the land behind you, and its shadows
      for (const q of list) if (on && q.far < NEAR && !q.cube) {
        let c = cubes.find(c => !c.by); if (!c && cubes.length < 2) cubes.push(c = { target: new THREE.WebGLCubeRenderTarget(SIDE, { type, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) }); if (!c && q === best) { c = cubes[0]; c.by.cube = null; c.by.mat.uniforms.ready.value = 0; c.by.mat.uniforms.round.value = none; } if (c) { c.by = q; q.cube = c; q.next = 0; q.whole = false; q.when = when; }
      }
      for (const q of list) if (q.cube) {
        if (!drew && q.next < 6) { drew = true; side(q, q.next++); if (q.next === 6) { q.whole = true; q.mat.uniforms.round.value = q.cube.target.texture; } } else if (q.whole && q.when !== when && q.next >= 6) { q.when = when; q.next = 0; }
        if (q.whole) q.mat.uniforms.ready.value = Math.min(1, q.mat.uniforms.ready.value + dt * 1.5);
      }
    },
  };
}
