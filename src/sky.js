// The sky's things: the sky's colours, the sun and moon you can see, the stars, and low-poly clouds drifting
// over. Everything rides with the camera, like a sky dome, inside the camera's far end, and is scaled with it so
// it looks the same at every view distance. main.js lights the world; this draws what is up there, and adds two
// things to how the world is lit (below). The dome is furthest out, then the cirrus, the sun's disc and glow and
// the moon, then the heaps, so clouds pass in front of the sun and moon.
import * as THREE from 'three';

const BASE = 320;                      // the camera's far end that the sizes below are made for

// Light from the sky, added to three's own shaders for everything drawn with fog (the world; the parts screen,
// tile pictures and gallery have no fog, so they are untouched):
// - Cloud shadows: soft patches of shade, mostly 80-200 m across, drifting downwind over the land (wind.js). Inside
//   one the sun drops to about 40% and the cool sky light is left, as on a day of fair-weather clouds.
// - The haze is lit by the sun: looking toward it, the far land and the horizon glow warm (gold to orange at
//   sunset); looking away they stay blue. The sky dome uses the same sum, so land and sky meet without a seam.
// The patches are value noise; LIGHT.wlCloud is (wind offset x, z, cover threshold, depth of the shade).
export const LIGHT = {
  wlSun: { value: new THREE.Vector3(0, 1, 0) },
  wlGlow: { value: new THREE.Color(0, 0, 0) },
  wlCloud: { value: new THREE.Vector4(0, 0, 0.6, 0) },
};
const HAZE = 'vec3 wlHaze( vec3 d ) { float s = max( dot( d, wlSun ), 0.0 ); return wlGlow * ( 0.55 * pow( s, 12.0 ) + 0.3 * pow( s, 3.0 ) ); }';
{
  const C = THREE.ShaderChunk, swap = (name, from, to) => {
    if (!C[name].includes(from)) throw new Error(`sky.js: three's ${name} chunk has changed`);
    C[name] = C[name].replace(from, to);
  };
  C.fog_pars_vertex += '\n#ifdef USE_FOG\n\tvarying vec3 vWorldLight;\n#endif';
  // Where the point is in the world: the camera's place plus the view-space offset turned back into the world.
  C.fog_vertex += '\n#ifdef USE_FOG\n\tvWorldLight = cameraPosition + transpose( mat3( viewMatrix ) ) * mvPosition.xyz;\n#endif';
  C.fog_pars_fragment += `
#ifdef USE_FOG
	varying vec3 vWorldLight;
	uniform vec3 wlSun;
	uniform vec3 wlGlow;
	uniform vec4 wlCloud;
	${HAZE}
	float wlHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
	float wlNoise( vec2 p ) {
		vec2 i = floor( p ), f = fract( p );
		f = f * f * ( 3.0 - 2.0 * f );
		return mix( mix( wlHash( i ), wlHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wlHash( i + vec2( 0.0, 1.0 ) ), wlHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
	}
	float wlShade() {
		if ( wlCloud.w <= 0.0 ) return 1.0;
		vec2 p = ( vWorldLight.xz + wlCloud.xy ) * 0.0075;
		float n = 0.62 * wlNoise( p ) + 0.28 * wlNoise( p * 2.13 + vec2( 5.2, 1.3 ) ) + 0.1 * wlNoise( p * 4.7 + vec2( 1.7, 9.2 ) );
		return 1.0 - wlCloud.w * smoothstep( wlCloud.z, wlCloud.z + 0.08, n );
	}
#endif`;
  swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight );\n\t\t#ifdef USE_FOG\n\t\tdirectLight.color *= wlShade();\n\t\t#endif\n\t\t#ifdef LEAFY\n\t\tvec3 wlLit = directLight.color;\n\t\t#endif');
  // Leaves let the light through: a crown between you and the sun glows yellow-green at its edges and on its
  // shaded side, as backlit leaves do. Only for materials with the LEAFY define (tree crowns, bushes: leafMaterial).
  // Half of it gets through another tree's shadow, since a crown's own far side is always in its own shadow.
  swap('lights_fragment_begin', 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT_AREA_LIGHTS',
    `RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#ifdef LEAFY
		{
			float back = pow( max( dot( - geometryViewDir, directLight.direction ), 0.0 ), 4.0 );
			float through = 0.22 * max( - dot( geometryNormal, directLight.direction ), 0.0 ) + 0.7 * back;
			reflectedLight.directDiffuse += 0.5 * ( wlLit + directLight.color ) * material.diffuseColor * vec3( 1.0, 1.05, 0.7 ) * through;
		}
		#endif
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS`);
  swap('fog_fragment', 'mix( gl_FragColor.rgb, fogColor, fogFactor )', 'mix( gl_FragColor.rgb, fogColor + wlHaze( normalize( vWorldLight - cameraPosition ) ), fogFactor )');
  // Every material gets the same three uniforms (shared objects, so setting LIGHT sets them all).
  THREE.Material.prototype.onBeforeCompile = function (shader) { Object.assign(shader.uniforms, LIGHT); };
}

// A picture on a canvas, for a sprite or a cloud. draw(g, w, h) paints it.
function picture(size, draw, h = size) {
  const c = document.createElement('canvas');
  c.width = size; c.height = h;
  draw(c.getContext('2d'), size, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const sprite = (map, blending = THREE.NormalBlending) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending }));
  s.frustumCulled = false;
  return s;
};
const ENDS = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const DITHER = 'gl_FragColor.rgb += ( fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5 ) / 255.0;';   // no bands in the gradient

export function createSky(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // The dome: deep blue overhead, paling to the horizon (the fog's colour, so far land melts into it), with the
  // sun's glow round it and along the horizon under it (the same glow the haze has).
  const domeU = { zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, wlSun: LIGHT.wlSun, wlGlow: LIGHT.wlGlow };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(BASE * 0.98, 32, 16), new THREE.ShaderMaterial({
    uniforms: domeU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir;\nvoid main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform vec3 zenith, horizon, wlSun, wlGlow;
varying vec3 vDir;
${HAZE}
void main() {
	vec3 d = normalize( vDir );
	float h = d.y, s = max( dot( d, wlSun ), 0.0 );
	vec3 c = mix( horizon, zenith, pow( smoothstep( 0.0, 0.8, h ), 0.55 ) );
	c += wlHaze( d ) * ( 1.0 - 0.6 * smoothstep( 0.0, 0.5, h ) ) + wlGlow * 0.25 * pow( s, 40.0 );
	gl_FragColor = vec4( c, 1.0 );
	${ENDS}${DITHER}
}`,
  }));
  dome.frustumCulled = false;
  dome.renderOrder = 10;   // drawn after the land and the heaps, behind them, so only the sky's own pixels are shaded
  group.add(dome);

  // Stars: points on the upper half of a ball, shown after dusk.
  const p = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * Math.PI * 2, up = 0.08 + Math.random() * 0.92, r = Math.sqrt(1 - up * up);
    p.set([Math.cos(a) * r * 300, up * 300, Math.sin(a) * r * 300], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.frustumCulled = false;
  stars.renderOrder = -4;
  group.add(stars);
  // The sun: a white-hot disc in a soft glow, added onto the sky so it brightens what is behind it.
  const sun = sprite(picture(256, (c, n) => {
    const r = n / 2, glow = c.createRadialGradient(r, r, 0, r, r, r);
    glow.addColorStop(0, 'rgba(255,255,250,1)');
    glow.addColorStop(0.13, 'rgba(255,253,240,1)');
    glow.addColorStop(0.16, 'rgba(255,240,200,0.6)');
    glow.addColorStop(0.35, 'rgba(255,225,170,0.16)');
    glow.addColorStop(1, 'rgba(255,220,160,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, n, n);
  }), THREE.AdditiveBlending);
  sun.renderOrder = -2;
  group.add(sun);

  // The moon: a pale disc with darker seas and a soft halo.
  const moon = sprite(picture(256, (c, n) => {
    const r = n / 2, halo = c.createRadialGradient(r, r, n * 0.12, r, r, r);
    halo.addColorStop(0, 'rgba(200,215,255,0.28)');
    halo.addColorStop(1, 'rgba(200,215,255,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, n, n);
    const face = c.createRadialGradient(r - n * 0.03, r - n * 0.03, 0, r, r, n * 0.13);
    face.addColorStop(0, '#f4f6fb');
    face.addColorStop(0.85, '#dfe4ee');
    face.addColorStop(1, '#c3c9d6');
    c.fillStyle = face;
    c.beginPath(); c.arc(r, r, n * 0.13, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(140,150,170,0.35)';          // the seas
    for (const [x, y, s] of [[-0.04, -0.03, 0.04], [0.03, -0.05, 0.025], [0.02, 0.03, 0.035], [-0.05, 0.05, 0.02], [0.06, 0.01, 0.015]]) {
      c.beginPath(); c.arc(r + x * n, r + y * n, s * n, 0, Math.PI * 2); c.fill();
    }
  }));
  moon.renderOrder = -1;
  group.add(moon);

  // Clouds that drift round with the wind (the whole ring turns slowly).
  const drift = new THREE.Group();
  group.add(drift);

  // Cumulus: heaps of low-poly lumps with flat grey bellies (every lump is cut off at the cloud's base), a few big
  // ones with a tower in the middle and a scatter of small fair-weather puffs, 150-260 m out and 30-80 m up, all
  // in one mesh. They are shaded by their own sum: sunlit tops near white (gold and pink as the sun gets low), the
  // sides away from the sun and the bellies a cool blue-grey from the sky, a bright silver edge when the sun is
  // behind them, and the far ones fading into the haze at the horizon.
  const lump = new THREE.IcosahedronGeometry(1, 1).attributes.position.array, parts = [];
  const m = new THREE.Matrix4(), v = new THREE.Vector3();
  const addCloud = (big, a, d, h) => {
    const size = big ? 1 + Math.random() * 0.5 : 0.4 + Math.random() * 0.35, n = big ? 6 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * 3);
    const turn = new THREE.Matrix4().makeRotationY(Math.random() * Math.PI), at = new THREE.Vector3(Math.cos(a) * d, h, Math.sin(a) * d);
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) - 0.5 : 0, mid = 1 - Math.abs(t) * 1.5, r = (8 + 9 * mid + Math.random() * 5) * size;
      const tall = big && Math.abs(t) < 0.2 ? 1.3 + Math.random() * 0.4 : 1;   // a tower in the middle of a big one
      m.compose(new THREE.Vector3(t * 36 * size + (Math.random() - 0.5) * 6, r * (0.15 + 0.3 * mid) * tall + Math.random() * 3, (Math.random() - 0.5) * 14 * size),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.random() * 3, 0)), new THREE.Vector3(r * (1.1 + Math.random() * 0.4), r * 0.7 * tall, r * (0.8 + Math.random() * 0.4)));
      const out = new Float32Array(lump.length);
      for (let k = 0; k < lump.length; k += 3) {
        v.fromArray(lump, k).applyMatrix4(m);
        v.y = Math.max(v.y, 0);                       // the flat base
        v.applyMatrix4(turn).add(at).toArray(out, k);
      }
      parts.push(out);
    }
  };
  for (let k = 0; k < 13; k++) addCloud(true, (k / 13) * Math.PI * 2 + Math.random() * 0.3, 165 + Math.random() * 95, 34 + Math.random() * 40);
  for (let k = 0; k < 20; k++) addCloud(false, Math.random() * Math.PI * 2, 140 + Math.random() * 120, 40 + Math.random() * 40);
  const pos = new Float32Array(parts.reduce((n, a) => n + a.length, 0));
  parts.reduce((at, a) => (pos.set(a, at), at + a.length), 0);
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const cloudU = {
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, top: { value: new THREE.Color() },
    belly: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, albedo: { value: 1 },
  };
  const clouds = new THREE.Mesh(cloudGeo, new THREE.ShaderMaterial({
    uniforms: cloudU, fog: false,
    vertexShader: 'varying vec3 vW;\nvoid main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 sunDir, sunCol, top, belly, horizon;
uniform float albedo;
varying vec3 vW;
void main() {
	vec3 n = normalize( cross( dFdx( vW ), dFdy( vW ) ) );       // flat faces, the low-poly look
	vec3 v = normalize( vW - cameraPosition );
	if ( dot( n, v ) > 0.0 ) n = - n;
	float lit = pow( clamp( dot( n, sunDir ) * 0.6 + 0.4, 0.0, 1.0 ), 1.4 );
	vec3 c = albedo * ( mix( belly, top, n.y * 0.5 + 0.5 ) + sunCol * lit );
	float behind = pow( max( dot( v, sunDir ), 0.0 ), 5.0 ), edge = pow( 1.0 - abs( dot( n, v ) ), 2.0 );
	c += sunCol * behind * edge * 1.4;                           // the silver lining
	c = mix( c, horizon, 0.55 * ( 1.0 - smoothstep( 0.03, 0.3, v.y ) ) );
	gl_FragColor = vec4( c, 1.0 );
	${ENDS}
}`,
  }));
  clouds.frustumCulled = false;
  clouds.renderOrder = -1;
  drift.add(clouds);

  // Cirrus: thin streaks of ice high over the heaps, flat sheets seen from below. By day they are faint white;
  // they catch the colour of a low sun first and keep it after the heaps below have gone grey.
  const streaks = picture(512, (c, w, h) => {
    c.filter = 'blur(2px)';
    for (let i = 0; i < 70; i++) {
      const y = h * (0.2 + 0.6 * Math.random()), x = w * (0.05 + 0.3 * Math.random()), len = w * (0.3 + 0.45 * Math.random()), bend = (Math.random() - 0.5) * h * 0.25;
      c.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.14})`;
      c.lineWidth = 2 + Math.random() * 9;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y + bend, x + len, y + bend * 0.3); c.stroke();
    }
    c.filter = 'none';
    c.globalCompositeOperation = 'destination-in';     // soft all round
    const fade = c.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w / 2);
    fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.55, 'rgba(0,0,0,0.8)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    c.setTransform(1, 0, 0, h / w, 0, 0);
    c.fillStyle = fade; c.fillRect(0, 0, w, w);
  }, 256);
  const cirrusMat = new THREE.MeshBasicMaterial({ map: streaks, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const sheets = [];                                  // six sheets in one mesh
  for (let k = 0; k < 6; k++) {
    const a = Math.random() * Math.PI * 2, d = 110 + Math.random() * 80;
    sheets.push(new THREE.PlaneGeometry(160, 80).rotateX(Math.PI / 2).rotateY(Math.random() * Math.PI).translate(Math.cos(a) * d, 95 + Math.random() * 25, Math.sin(a) * d).toNonIndexed());
  }
  const cirrusGeo = new THREE.BufferGeometry();
  for (const name of ['position', 'uv']) {
    const arrays = sheets.map(g => g.attributes[name].array), out = new Float32Array(arrays.reduce((n, x) => n + x.length, 0));
    arrays.reduce((at, x) => (out.set(x, at), at + x.length), 0);
    cirrusGeo.setAttribute(name, new THREE.BufferAttribute(out, name === 'uv' ? 2 : 3));
  }
  const cirrus = new THREE.Mesh(cirrusGeo, cirrusMat);
  cirrus.frustumCulled = false;
  cirrus.renderOrder = -2.5;
  drift.add(cirrus);

  // Water: ponds mirror the sky, deep blue-green looking down into them and the sky's colours toward the far shore
  // (more of it the lower you look across), with ripples that run before the wind and a glitter path under the sun
  // (or the moon). Cloud shadows dull the glitter. One material for every pond (main.js's water sheets).
  const waterU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    deep: { value: new THREE.Color(0x0f3a4a) }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
    glintDir: { value: new THREE.Vector3(0, 1, 0) }, glintCol: { value: new THREE.Color() }, time: { value: 0 }, ripple: { value: 0.5 }, flow: { value: new THREE.Vector2(1, 0) },
  }]);
  const water = new THREE.ShaderMaterial({
    uniforms: waterU, fog: true, transparent: true, side: THREE.DoubleSide,
    vertexShader: `#include <common>
#include <fog_pars_vertex>
varying vec3 vW;
void main() {
	vec4 w = modelMatrix * vec4( position, 1.0 );
	vW = w.xyz;
	vec4 mvPosition = viewMatrix * w;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
uniform vec3 deep, zenith, horizon, glintDir, glintCol;
uniform float time, ripple;
uniform vec2 flow;
varying vec3 vW;
#ifdef REFLECT
uniform sampler2D reflTex;
uniform mat4 reflMat;
uniform float reflOn;
#endif
float waves( vec2 q ) {
	return 0.6 * wlNoise( q * 0.9 - flow * time * 0.35 ) + 0.4 * wlNoise( q * 2.6 + vec2( 3.1, 7.7 ) - flow * time * 0.6 );
}
void main() {
	vec2 p = vW.xz;
	vec3 v = normalize( vW - cameraPosition );
	float far = length( vW - cameraPosition ), e = 0.12;
	float amp = ripple / ( 1.0 + far * 0.02 );            // far off the ripples blur into a calm sheen
	vec3 n = normalize( vec3( - ( waves( p + vec2( e, 0.0 ) ) - waves( p - vec2( e, 0.0 ) ) ) / ( 2.0 * e ) * amp, 1.0,
		- ( waves( p + vec2( 0.0, e ) ) - waves( p - vec2( 0.0, e ) ) ) / ( 2.0 * e ) * amp ) );
	vec3 r = reflect( v, n );
	r.y = abs( r.y );
	float fres = 0.03 + 0.97 * pow( 1.0 - max( dot( - v, n ), 0.0 ), 5.0 );
	vec3 sky = mix( horizon, zenith, pow( smoothstep( 0.0, 0.8, r.y ), 0.55 ) ) + wlHaze( r );
	#ifdef REFLECT
	if ( reflOn > 0.5 ) { vec4 rp = reflMat * vec4( vW + vec3( n.x, 0.0, n.z ) * 0.8, 1.0 ); vec4 m = texture2D( reflTex, rp.xy / rp.w ); sky = mix( sky, m.rgb, m.a ); }   // looks.js: the shore mirrored
	#endif
	vec3 c = mix( deep, sky, clamp( fres * 1.1 + 0.08, 0.0, 1.0 ) );
	float g = max( dot( r, glintDir ), 0.0 );
	c += glintCol * wlShade() * ( 6.0 * pow( g, 600.0 ) + 0.35 * pow( g, 60.0 ) );
	gl_FragColor = vec4( c, mix( 0.82, 0.96, fres ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,
  });

  const c = () => new THREE.Color();
  const ZENITH_DAY = new THREE.Color(0x4a88cc), ZENITH_NIGHT = new THREE.Color(0x02040b), ZENITH_DUSK = new THREE.Color(0x48508e), ZENITH_RAIN = new THREE.Color(0x6e787f);
  const GLOW_DAY = new THREE.Color(0.2, 0.17, 0.1), GLOW_DUSK = new THREE.Color(0.95, 0.4, 0.1);
  const BLUE_GREY = new THREE.Color(0x8e9cb0), WHITE = new THREE.Color(0xffffff), PINK = new THREE.Color(0xffa07a);
  const sunCol = c();
  return {
    // camera: where the sky is drawn round; sunDir, moonDir: unit vectors toward each; day 0 to 1 (night 0);
    // dusk 0 to 1 near sunrise and sunset; shower 0 to 1; horizon: the sky's colour at the horizon (the fog's);
    // light: the colour times the strength of the sun (or moon) lighting the land.
    // wind: m/s over open ground, blowing: [x, z] the way it blows (wind.js).
    water,
    update({ camera, sunDir, moonDir, day, dusk, shower, dt, horizon, light, wind = 2, blowing = [1, 0] }) {
      const night = 1 - day, R = BASE * 0.92, clear = 1 - shower;
      group.position.copy(camera.position);
      group.scale.setScalar(camera.far / BASE);
      drift.rotation.y += dt * 0.0012 * (1 + wind);      // the clouds go round faster on a blowy day
      // The sky and the haze
      domeU.horizon.value.copy(horizon);
      domeU.zenith.value.copy(ZENITH_NIGHT).lerp(ZENITH_DAY, day).lerp(ZENITH_DUSK, dusk * 0.55).lerp(ZENITH_RAIN.clone().lerp(ZENITH_NIGHT, night * 0.9), shower * 0.85);
      LIGHT.wlSun.value.copy(sunDir);
      LIGHT.wlGlow.value.copy(GLOW_DAY).multiplyScalar(day).lerp(GLOW_DUSK, Math.min(1, dusk * 1.2)).multiplyScalar(clear * Math.min(1, Math.max(0, sunDir.y + 0.25) / 0.25));
      // Cloud shadows: none at night or under the rain's grey (the sun is already gone)
      const aloft = 1 + 1.5 * wind;                      // the shadows run downwind, faster than the breeze at the ground
      LIGHT.wlCloud.value.x -= blowing[0] * aloft * dt; LIGHT.wlCloud.value.y -= blowing[1] * aloft * dt;
      LIGHT.wlCloud.value.z = 0.53;                 // about 30% of the land in shade
      LIGHT.wlCloud.value.w = 0.6 * day * day * clear;
      stars.visible = night > 0.05;
      stars.material.opacity = night * clear;
      // The sun sinks below the horizon (the land in front hides it) and fades behind rain.
      sun.visible = sunDir.y > -0.12;
      sun.position.copy(sunDir).multiplyScalar(R);
      sun.scale.setScalar(R * (0.2 + 0.08 * dusk));
      sun.material.color.copy(sunCol.setRGB(1, 1 - 0.3 * dusk, 1 - 0.55 * dusk)).multiplyScalar(Math.max(0, 1 - 0.85 * shower) * Math.min(1, (sunDir.y + 0.12) / 0.15));
      moon.visible = night > 0.05;
      moon.position.copy(moonDir).multiplyScalar(R * 0.96);
      moon.scale.setScalar(R * 0.16);
      moon.material.opacity = night * (1 - 0.8 * shower);
      // Heaps: lit from the sun by day, the moon by night; the sky's light on the rest.
      cloudU.sunDir.value.copy(day > 0.3 ? sunDir : moonDir);
      cloudU.sunCol.value.copy(light).multiplyScalar(day > 0.3 ? 0.5 : 0.45).add(sunCol.copy(LIGHT.wlGlow.value).multiplyScalar(dusk * 1.6));   // lit up from under at sunset
      cloudU.top.value.copy(WHITE).multiplyScalar(0.5 * day + 0.04).lerp(horizon, 0.25 + 0.5 * night);
      cloudU.belly.value.copy(BLUE_GREY).multiplyScalar(0.55 * day + 0.02).lerp(horizon, 0.3 + 0.4 * dusk);
      cloudU.horizon.value.copy(horizon);
      cloudU.albedo.value = 1 - 0.4 * shower;
      // Water: the same sky, the sun's (or moon's) glitter, ripples by the wind (rain roughens it too)
      waterU.zenith.value.copy(domeU.zenith.value);
      waterU.horizon.value.copy(horizon);
      waterU.glintDir.value.copy(cloudU.sunDir.value);
      waterU.glintCol.value.copy(light).multiplyScalar(day > 0.3 ? 1 : 3).multiplyScalar(clear * 0.8 + 0.2);
      waterU.time.value += dt;
      waterU.ripple.value = 0.25 + 0.12 * wind + 0.5 * shower;
      waterU.flow.value.set(blowing[0], blowing[1]);
      // Cirrus: white by day, pink-gold at sunrise and sunset, barely there at night or under rain.
      cirrusMat.color.copy(WHITE).multiplyScalar(0.25 + 0.75 * day).lerp(PINK, dusk * 0.8);
      cirrusMat.opacity = (0.25 + 0.6 * day + 0.3 * dusk) * clear;
    },
  };
}
