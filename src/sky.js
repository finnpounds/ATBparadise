// The sky's things: the sky's colours, the sun and moon you can see, the stars, and low-poly clouds drifting
// over. Everything rides with the camera, like a sky dome, inside the camera's far end, and is scaled with it so
// it looks the same at every view distance. main.js lights the world; this draws what is up there, and adds two
// things to how the world is lit (below). The dome is furthest out, then the cirrus, the sun's disc and glow and
// the moon, then the heaps, so clouds pass in front of the sun and moon.
import * as THREE from 'three';
import { lowSun } from './evening.js';
import { MIRROR } from './looks.js';

const FLASH_SKY = new THREE.Color(0xd8d4ff);   // main.js's FLASH: the fog's colour in a lightning flash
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
  // Far views (farland.js): how clear it is (0: the haze closes in as the fog says, 1: only the blue of distance), that blue's
  // thickness per metre, how far off the near land and its trees stop, and how much of the scenic view is on, 0 to 1 (scenic.js).
  wlFar: { value: new THREE.Vector4(0, 1 / 2600, 448, 0) },
  // The wind in the leaves: [x, z] the way it blows, its strength (m/s, over open ground), the wind's own clock (wind.js W.t).
  wlWind: { value: new THREE.Vector4(1, 0, 0, 0) },
  // A sea of cloud lying in the valleys (main.js skyNow): how high its top is, how lumpy that top (metres), how thick the cloud is
  // per metre (0: none); its colour, and the way of the sun over it, [x, z], for the light on its lumps.
  wlSea: { value: new THREE.Vector4(0, 12, 0, 0) },
  wlSeaCol: { value: new THREE.Color(1, 1, 1) },
  wlBow: { value: new THREE.Vector4(0, -1, 0, 0) },   // a rainbow: the point opposite the sun, and how strong
  wlFire: { value: [0, 1, 2].map(() => new THREE.Vector4()) },   // up to three fires: where, and how bright (0: none, and none after it)
  wlShady: { value: 1 },                             // how dark the ground under trees is: less by night and under a grey sky, or the woods go black
  wlDusk: { value: 0 },                              // how much of a sunrise's or sunset's colours are in the sky (wlHaze)
  wlSet: { value: new THREE.Vector4(40, 0.4, 0, 0) },   // a low sun: its height in degrees, and the evening's fire, hue and bank (evening.js)
  // Standing Water (docs/water-story.md): how far the land is in the other half of the year, 0 not at all, 1 all the way: greens go to gold, tree by tree. A pond or a
  // puddle may show the other side of it (looks.js BELOW). It is the picture's colors only, so it costs a test a pixel, and it can change from one frame to the next.
  wlOther: { value: 0 }, wlFireHue: { value: new THREE.Vector3( 1, 0.4, 0.12 ) }, wlOwn: { value: new THREE.Vector3( 0, -999, 0 ) },
  wlMirror: { value: 0 },                             // while a pond's reflection is drawn (looks.js) with no far land in it, how far it reaches; else 0
};
// Firelight (Finn, 2026-12-21: "make the fire ... like a light source of its own in a nice way. You can see firelight through the
// trees"): lit in the shader patch below, not by three's lights, so a fire coming into reach never recompiles a material, and with none
// about it costs one test. No shadows: the trunks go dark on their far side, which is most of the look. list: [x, y, z, power],
// the nearest first. FIRE_REACH: metres.
const FIRE_REACH = 30;
// One more, after those the place you are in has set for this frame (the flaming steed's): in the first slot free, or the last.
export function alsoFire(f) { const l = LIGHT.wlFire.value; (l.find(v => v.w <= 0) ?? l[2]).set(...f); }
export function setFires(list) { LIGHT.wlFire.value.forEach((v, i) => { const f = list[i]; if (f) v.set(...f); else v.w = 0; }); }
// The rainbow is a ring of light round the point opposite the sun: the primary bow 40.4-42.6° from it, violet inside and red
// outside, the sky inside it a little brighter, and a fainter secondary bow at 50.4-53.6° with its colours the other way
// round. It is in the sky, in the haze over far land and mirrored in the ponds.
// At a low sun the horizon is gold on the sun's side and, opposite it, pink over the blue of the earth's own shadow (Finn,
// 2026-12-22, picking golden hour, the night sky, shade under far trees and snow on the branches: "1-4 sound great").
//
// Sunsets (Finn, 2026-12-24: "more dramatic and beautiful ... how a sunset evolves through the night"): wlSet has how high the sun stands. Gold
// low down while it is up; as it goes the band sinks and reddens, a purple light stands over it, and opposite, the pink climbs with the
// earth's shadow coming up blue under it. wlLow is the light such a sun puts on a cloud (evening.js lowSun, the same sum).
const LOW = `vec3 wlLow( float e, float hue ) {
	vec3 c = mix( vec3( 1.0, 0.3, 0.1 ), vec3( 1.0, 0.56, 0.2 ), smoothstep( -0.5, 3.0, e ) );
	c = mix( mix( c, vec3( 1.0, 0.8, 0.5 ), smoothstep( 2.5, 8.0, e ) ), vec3( 1.0, 0.95, 0.86 ), smoothstep( 8.0, 16.0, e ) );
	c = mix( vec3( 0.8, 0.16, 0.3 ), c, smoothstep( -2.5, 0.0, e ) );
	float warm = 1.0 - smoothstep( 6.0, 12.0, e );
	c.g += warm * ( hue > 0.0 ? 0.14 : 0.03 ) * hue;
	c.b += warm * ( hue < 0.0 ? -0.24 : -0.02 ) * hue;
	return c * smoothstep( -4.0, -1.0, e );
}`;
const HAZE = `uniform float wlDusk;
uniform vec4 wlSet;
vec3 wlHaze( vec3 d ) {
	float s = max( dot( d, wlSun ), 0.0 );
	vec3 c = wlGlow * ( 0.55 * pow( s, 12.0 ) + 0.3 * pow( s, 3.0 ) );
	if ( wlDusk > 0.0 ) {
		float a = dot( d.xz, wlSun.xz ) * inversesqrt( dot( d.xz, d.xz ) * dot( wlSun.xz, wlSun.xz ) + 1e-5 ), y = max( d.y, 0.0 );
		float away = smoothstep( 0.2, -0.85, a ), near = smoothstep( -0.45, 1.0, a ), sunk = smoothstep( 4.0, -8.0, wlSet.x ), up = 0.13 + 0.022 * clamp( - wlSet.x, 0.0, 9.0 );
		near *= near;
		vec3 band = mix( vec3( 0.72, 0.3, 0.0 ), vec3( 0.85, 0.13, -0.06 ), sunk ) + wlSet.z * ( wlSet.z > 0.0 ? vec3( 0.0, 0.07, 0.0 ) : vec3( 0.0, 0.01, -0.12 ) );
		vec3 over = mix( vec3( 0.12, 0.07, 0.0 ), vec3( 0.2, 0.03, 0.11 ), smoothstep( 4.0, -3.0, wlSet.x ) );
		c += wlDusk * ( wlSet.y * near * ( band * exp( - y * mix( 4.5, 9.0, sunk ) ) + over * exp( - pow( ( y - 0.27 ) / 0.15, 2.0 ) ) )
			+ away * smoothstep( -5.0, -3.2, wlSet.x ) * ( ( 0.45 + 0.55 * wlSet.y ) * vec3( 0.26, 0.05, 0.12 ) * exp( - pow( ( y - up ) / 0.085, 2.0 ) ) - vec3( 0.09, 0.07, 0.0 ) * smoothstep( up, up - 0.12, y ) ) );
	}
	return c;
}
vec3 wlHue( float x ) { return clamp( abs( fract( 0.75 * ( 1.0 - x ) + vec3( 0.0, 2.0 / 3.0, 1.0 / 3.0 ) ) * 6.0 - 3.0 ) - 1.0, 0.0, 1.0 ) * sin( 3.14159 * x ); }
vec3 wlRainbow( vec3 d ) {
	if ( wlBow.w <= 0.0 ) return vec3( 0.0 );
	float a = degrees( acos( clamp( dot( d, wlBow.xyz ), -1.0, 1.0 ) ) ), x = ( a - 40.4 ) / 2.2, y = ( 53.6 - a ) / 3.2;
	vec3 c = vec3( 0.06 * ( 1.0 - smoothstep( 37.0, 40.6, a ) ) );
	if ( x > 0.0 && x < 1.0 ) c += wlHue( x );
	if ( y > 0.0 && y < 1.0 ) c += 0.3 * wlHue( y );
	return c * wlBow.w;
}`;
{
  const C = THREE.ShaderChunk, swap = (name, from, to) => {
    if (!C[name].includes(from)) throw new Error(`sky.js: three's ${name} chunk has changed`);
    C[name] = C[name].replace(from, to);
  };
  C.fog_pars_vertex += '\n#ifdef USE_FOG\n\tvarying vec3 vWorldLight;\n\tuniform vec4 wlFar;\n\tuniform vec4 wlWind;\n\t#if defined( WL_SWAY ) && ! defined( WL_TREE )\n\t\tattribute float swayUp;\n\t#endif\n\t#ifdef WL_NEAR\n\t\tattribute vec3 plain;\n\t#endif\n\t#if defined( WL_TREE ) && defined( LEAFY )\n\t\tvarying vec2 wlSnowy;\n\t#endif\n#endif';
  // A flat face seen exactly edge-on has no slope to work its normal out from: it came out as no number at all, a white streak where water mirrored it.
  swap('normal_fragment_begin', 'vec3 normal = normalize( cross( fdx, fdy ) );', 'vec3 normal = cross( fdx, fdy );\n\tnormal = dot( normal, normal ) > 0.0 ? normalize( normal ) : vec3( 0.0, 0.0, 1.0 );');
  // Leaves in the wind (materials with the WL_SWAY define): a crown or a plant leans downwind and rocks, more the higher up it is,
  // with the same gusts rolling over the land that the rider feels (wind.js gust), and flutters a little on top. A tree
  // (WL_TREE, instanced) also shrinks away over the last quarter of the way to where the near land stops, as the far
  // land's woods come up (farland.js). WL_LOD: near the camera trees.js draws a fuller tree (WL_NEAR) in place of this one, each
  // tree changing over at a distance of its own. Instances and plants are placed in the world, so mvPosition here is a world place.
  swap('project_vertex', 'mvPosition = modelViewMatrix * mvPosition;', `#if defined( WL_SWAY ) && ( defined( USE_INSTANCING ) || ! defined( WL_TREE ) )
	{
		#ifdef WL_TREE
			float wlUp = position.y * length( instanceMatrix[ 1 ].xyz );
			vec2 wlAt = instanceMatrix[ 3 ].xz;
			float wlLean = 0.0045 * wlUp * wlUp;
		#else
			vec2 wlAt = mvPosition.xz;
			float wlLean = 0.16 * swayUp;
		#endif
		float wlAlong = dot( wlAt, wlWind.xy ), wlAcross = dot( wlAt, vec2( - wlWind.y, wlWind.x ) );
		float wlS = wlWind.w - wlAlong / max( 2.0, wlWind.z * 1.4 );
		float wlGust = 1.0 + 0.22 * sin( wlS * 0.31 + wlAcross * 0.004 ) + 0.14 * sin( wlS * 0.83 + 1.7 ) + 0.08 * sin( wlS * 2.1 + wlAcross * 0.02 );
		float wlBlow = min( 1.0, wlWind.z / 7.0 ) * wlGust, wlOwn = wlAt.x * 1.7 + wlAt.y * 2.3;
		wlLean *= wlBlow;
		mvPosition.xz += wlWind.xy * wlLean * ( 0.6 + 0.5 * sin( wlWind.w * 1.5 + wlOwn ) ) + vec2( - wlWind.y, wlWind.x ) * wlLean * 0.35 * sin( wlWind.w * 2.3 + wlOwn * 1.3 );
		#ifdef WL_TREE
			#ifdef WL_SCENIC
				float wlGone = 1.0 - smoothstep( 0.2, 1.0, wlFar.w ) * smoothstep( 0.88, 0.92, distance( wlAt, cameraPosition.xz ) / wlFar.z );   // the far woods of the scenic view (scenic.js): there where the near ones stop
			#else
				float wlGone = wlFar.x * smoothstep( mix( 0.8, 0.9, wlFar.w ), mix( 0.97, 0.94, wlFar.w ), distance( wlAt, cameraPosition.xz ) / wlFar.z );
			#endif
			#ifdef WL_LOD
				float wlOff = distance( wlAt, cameraPosition.xz ), wlSwap = WL_LOD * ( 0.85 + 0.15 * fract( wlOwn * 0.37 ) );
				#ifdef WL_NEAR
					float wlPlain = smoothstep( 0.68 * wlSwap, 0.96 * wlSwap, wlOff );
					mvPosition.xyz += mat3( instanceMatrix ) * ( plain - position ) * wlPlain;
					#ifdef LEAFY
						vColor.rgb *= mix( vec3( 1.0 ), 1.0 / color.rgb, wlPlain );   // trunks carry their own colour
					#endif
					if ( wlOff >= wlSwap ) wlGone = 1.0;
				#else
					if ( wlOff < wlSwap ) wlGone = 1.0;
				#endif
			#endif
			mvPosition.xyz = mix( mvPosition.xyz, instanceMatrix[ 3 ].xyz, wlGone );
			#if defined( LEAFY ) && defined( USE_INSTANCING_COLOR )
				#ifdef WL_NEAR
					vColor.rgb *= mix( 1.0, mix( 0.42, 1.18, smoothstep( 3.0, 9.4, plain.y ) ), wlPlain );
					wlSnowy.y = wlPlain;
				#elif ( defined( WL_LOD ) || defined( WL_SCENIC ) ) && ! defined( WL_LOW )
					vColor.rgb *= mix( 0.42, 1.18, smoothstep( 3.0, 9.4, position.y ) );   // a plain far crown is dark underneath, as the full ones near by are
					wlSnowy.y = 1.0;
				#endif
			#endif
		#endif
	}
#endif
mvPosition = modelViewMatrix * mvPosition;`);
  // Where the point is in the world: the camera's place plus the view-space offset turned back into the world.
  // The ground's fourth colour channel is how open it is to the sky: the shade under trees (main.js `openness`), at any distance.
  C.color_fragment += '\n#ifdef WL_GROUND\n\tdiffuseColor.rgb *= 1.0 - wlShady * ( 1.0 - vColor.a );\n#endif';
  // A crown's own red carries how much snow is on that tree, in steps of 2 (main.js `dress`), since it differs over a map.
  C.color_vertex += '\n#if defined( WL_TREE ) && defined( LEAFY ) && defined( USE_FOG ) && defined( USE_INSTANCING_COLOR )\n\tfloat wlSteps = floor( instanceColor.r * 0.5 );\n\tvColor.r *= ( instanceColor.r - 2.0 * wlSteps ) / max( instanceColor.r, 1e-4 );\n\twlSnowy = vec2( 0.125 * wlSteps, 0.0 );\n#endif';
  C.fog_vertex += '\n#ifdef USE_FOG\n\tvWorldLight = cameraPosition + transpose( mat3( viewMatrix ) ) * mvPosition.xyz;\n#endif';
  C.fog_pars_fragment += `
#ifdef USE_FOG
	varying vec3 vWorldLight;
	uniform vec3 wlSun;
	uniform vec3 wlGlow;
	uniform vec4 wlCloud;
	uniform vec4 wlBow;
	uniform vec4 wlFire[ 3 ];
	uniform vec3 wlFireHue;
	uniform vec3 wlOwn;
	uniform float wlMirror;
	uniform float wlOther;
	uniform float wlShady;
	#if defined( WL_TREE ) && defined( LEAFY )
		varying vec2 wlSnowy;
	#endif
	uniform vec4 wlFar;
	uniform vec4 wlSea;
	uniform vec3 wlSeaCol;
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
	// The sea of cloud between the eye and this point: worked out, not marched. From above, the ray goes in at the cloud's top and the
	// cloud thickens with how far through it goes, so hills stand out of it with soft shores; its lumps are lit from the sun's side.
	float wlLump( vec2 p ) { p += wlCloud.xy * 0.4; return 0.5 * wlNoise( p * 0.0036 ) + 0.35 * wlNoise( p * 0.011 + vec2( 3.7, 8.1 ) ) + 0.15 * wlNoise( p * 0.031 ); }
	vec4 wlSeaAt( vec3 d, float r, vec3 air ) {
		float over = cameraPosition.y - wlSea.x;
		if ( over < 0.0 ) return vec4( wlSeaCol, 1.0 - exp( - wlSea.z * ( d.y > 0.0 ? min( r, - over / d.y ) : r ) ) );
		if ( vWorldLight.y > wlSea.x + wlSea.y || d.y > -0.0005 ) return vec4( 0.0 );
		float t = min( r, over / - d.y );
		vec2 p = cameraPosition.xz + d.xz * t;
		float n = wlLump( p ), top = wlSea.x + wlSea.y * ( 2.0 * n - 1.0 ) * min( 1.0, over / 15.0 );
		float thick = max( 0.0, top - vWorldLight.y ) * min( 12.0, 1.0 / - d.y );
		float lit = 0.97 + 1.1 * ( n - wlLump( p + wlSun.xz * 45.0 ) );
		return vec4( mix( wlSeaCol * ( vec3( 1.0 ) - vec3( 1.0, 0.85, 0.6 ) * clamp( ( 1.0 - lit ) * ( 1.0 + 2.2 * wlDusk ), -0.06 - 0.3 * wlDusk, 0.2 + 0.25 * wlDusk ) ), air, 1.0 - exp( - t * wlFar.y * 0.7 ) ), 1.0 - exp( - wlSea.z * thick ) );
	}
#endif`;
  swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight );\n\t\t#ifdef USE_FOG\n\t\tdirectLight.color *= wlShade();\n\t\t#ifdef WL_GROUND\n\t\tdirectLight.color *= 1.0 - ( 1.0 - vColor.a ) * smoothstep( 30.0, 46.0, distance( vWorldLight.xz, cameraPosition.xz ) );\n\t\t#endif\n\t\t#endif\n\t\t#ifdef LEAFY\n\t\tvec3 wlLit = directLight.color;\n\t\t#endif');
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
  // Snow lies on the tops of the boughs and the tree stays dark underneath. A plain far cone has only steep sides (wlSnowy.y), so it lies on those.
  C.normal_fragment_maps += `
#if defined( LEAFY ) && defined( USE_FOG ) && defined( WL_TREE )
	if ( wlSnowy.x > 0.0 ) {
		float wlUpN = dot( normal, mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) ) + 0.1 * wlSnowy.y;
		diffuseColor.rgb = mix( diffuseColor.rgb * mix( vec3( 1.0 ), vec3( 0.42, 0.5, 0.52 ), wlSnowy.x ), vec3( 0.86, 0.91, 1.0 ), wlSnowy.x * smoothstep( 0.12, 0.42, wlUpN ) );
	}
#endif`;
  // The far side of a puddle in its winter (wlOther 2, Standing Water): what faces up is white, what grows is rimed, a road is packed gray. Before the light, so it is lit as snow is.
  C.lights_fragment_begin = `
#if defined( USE_FOG ) && ! defined( WL_PLAIN )
	if ( wlOther > 1.5 && wlOther < 2.5 ) {
		vec3 wlC = material.diffuseColor;
		float wlUp = dot( normal, mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) ), wlSum = wlC.r + wlC.g + wlC.b + 0.002, wlLumpy = wlNoise( vWorldLight.xz * 1.3 ),
			 wlLeaf = smoothstep( 0.02, 0.2, ( wlC.g - 0.72 * wlC.r - 0.28 * wlC.b ) / wlSum ), wlRoad = 0.0;
		#ifdef WL_GROUND   // the roads, by their pale gravel or blue-black tar, against the brown of the woods
		wlRoad = ( 1.0 - wlLeaf ) * smoothstep( 0.8, 0.95, wlUp ) * max( smoothstep( 0.6, 0.95, wlSum ), smoothstep( 0.0, 0.05, ( wlC.b - wlC.r ) / wlSum ) );
		#endif
		float wlLies = max( smoothstep( 0.3, 0.72, wlUp + 0.3 * ( wlLumpy - 0.5 ) ), wlLeaf * ( 0.62 + 0.3 * wlLumpy ) ) * smoothstep( 1.0, 2.2, distance( vWorldLight, cameraPosition ) );
		#ifndef WL_GROUND
		wlLies *= smoothstep( 1.3, 1.7, distance( vWorldLight, wlOwn ) );   // nothing settles on whoever is riding
		#endif
		material.diffuseColor = mix( wlC, mix( vec3( 0.82, 0.88, 0.97 ), vec3( 0.3, 0.31, 0.35 ), wlRoad * ( 0.7 + 0.3 * wlLumpy ) ), wlLies );
	}
#endif
` + C.lights_fragment_begin;
  C.lights_fragment_begin += `
#ifdef USE_FOG
	for ( int i = 0; i < 3; i ++ ) {
		if ( wlFire[ i ].w <= 0.0 ) break;
		vec3 wlTo = wlFire[ i ].xyz - vWorldLight;
		float wlD2 = dot( wlTo, wlTo ), wlFall = max( 0.0, 1.0 - wlD2 / ${(FIRE_REACH ** 2).toFixed(1)} );
		float wlFace = 0.2 + 0.8 * max( dot( geometryNormal, mat3( viewMatrix ) * wlTo ) * inversesqrt( wlD2 + 0.01 ), 0.0 );
		reflectedLight.directDiffuse += material.diffuseColor * wlFireHue * ( wlFire[ i ].w * wlFall * wlFall * wlFace / ( 1.0 + 0.08 * wlD2 ) );
	}
#endif`;
  swap('fog_fragment', 'mix( gl_FragColor.rgb, fogColor, fogFactor );', 'mix( gl_FragColor.rgb, fogColor + wlHaze( wlD ) + wlRainbow( wlD ), fogFactor );\n\tif ( wlSea.z > 0.0 ) { vec4 wlS = wlSeaAt( wlD, wlR, fogColor + wlHaze( wlD ) ); gl_FragColor.rgb = mix( gl_FragColor.rgb, wlS.rgb, wlS.a ); }');
  swap('fog_fragment', '#ifdef USE_FOG', `#ifdef USE_FOG
	#ifndef WL_PLAIN
	// wlOther: how the land looks on the far side of a puddle (Standing Water, docs/water-story.md). 1 October, 2 winter (above), 3 November or March, 4 a dry August, 5 spring over turned leaves.
	if ( wlOther > 0.0 ) {
		vec3 wlC = gl_FragColor.rgb;
		float wlSum = wlC.r + wlC.g + wlC.b + 0.002, wlGreen = smoothstep( 0.015, 0.14, ( wlC.g - 0.72 * wlC.r - 0.28 * wlC.b ) / wlSum ) * smoothstep( -0.06, 0.03, ( wlC.r - wlC.b ) / wlSum ),   // needles are a bluer green, and stay
			 wlOwnHue = wlNoise( vWorldLight.xz * 0.16 ) * 0.75 + 0.25 * wlNoise( vWorldLight.xz * 0.9 );
		#ifdef LEAFY
			// Blossom is neither green nor there in October or November: it turns as the leaves do, and a good deal darker than petals are.
			float wlPetal = wlOther < 1.5 || wlOther > 2.5 && wlOther < 4.5 ? smoothstep( 0.25, 0.29, wlC.b / wlSum ) * ( 1.0 - smoothstep( 0.01, 0.04, ( wlC.g - max( wlC.r, wlC.b ) ) / wlSum ) ) : 0.0;
			wlGreen = max( wlGreen, wlPetal ); wlSum *= 1.0 - 0.45 * wlPetal;
		#endif
		float wlHigh = smoothstep( 0.6, 2.4, vWorldLight.y - cameraPosition.y + 2.4 );   // crowns turn further than the grass does
		if ( wlOther < 1.5 ) {
			vec3 wlTurned = wlSum * mix( vec3( 0.47, 0.37, 0.16 ), mix( vec3( 0.62, 0.42, 0.07 ), vec3( 0.66, 0.24, 0.08 ), smoothstep( 0.35, 0.75, wlOwnHue ) ), wlHigh );
			gl_FragColor.rgb = mix( wlC, mix( wlC, wlTurned, wlGreen ) * vec3( 1.05, 1.0, 0.92 ), wlOther );
		} else if ( wlOther < 2.5 ) {
			gl_FragColor.rgb = mix( wlC, vec3( wlSum * 0.31 ), 0.3 ) * vec3( 0.97, 1.0, 1.06 );
		} else if ( wlOther < 3.5 ) {
			gl_FragColor.rgb = mix( mix( wlC, vec3( wlSum * 0.33 ), 0.25 ), wlSum * mix( vec3( 0.43, 0.36, 0.22 ), mix( vec3( 0.36, 0.31, 0.26 ), vec3( 0.42, 0.29, 0.18 ), wlOwnHue ), wlHigh ), wlGreen );
		} else if ( wlOther < 4.5 ) {
			gl_FragColor.rgb = mix( wlC, wlSum * mix( vec3( 0.47, 0.385, 0.17 ), vec3( 0.4, 0.4, 0.15 ), wlHigh ), wlGreen * mix( 0.95, 0.6, wlHigh ) ) * vec3( 1.05, 1.0, 0.92 );
		} else {
			#ifdef LEAFY
			gl_FragColor.rgb = mix( wlC, wlSum * vec3( 0.33, 0.47, 0.15 ), smoothstep( 0.02, 0.16, ( wlC.r - wlC.b ) / wlSum ) );
			#endif
		}
	}
	#endif
	vec3 wlD = vWorldLight - cameraPosition;\n\tfloat wlR = length( wlD );
	wlD /= wlR;`);
  // The blue of distance on a clear day, or the haze closing in as it did before far views, whichever there is more of.
  swap('fog_fragment', 'float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );', 'float fogFactor = max( smoothstep( fogNear, fogFar, vFogDepth ) * ( 1.0 - wlFar.x ), wlFar.x * ( 1.0 - exp( - wlR * wlFar.y ) ) );');
  // Neutral tone mapping takes up to 0.04 off all three channels, which leaves a dark colour with almost nothing in its weakest one:
  // shade under the trees went to near-black browns and one raw green. Out in the world it takes half that.
  swap('tonemapping_pars_fragment', 'float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;', '#ifdef USE_FOG\n\tfloat offset = x < 0.08 ? 0.5 * ( x - 6.25 * x * x ) : 0.02;\n\t#else\n\tfloat offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n\t#endif');
  // In a pond's reflection with the far land closed in, the near land fades out before its reach ends, and carries how much of
  // it there is (its colour already times that), so it blends into the water's own sky.
  C.fog_fragment += '\n#ifdef USE_FOG\n\tif ( wlMirror > 0.0 ) gl_FragColor *= 1.0 - smoothstep( 0.75, 0.97, vFogDepth / wlMirror );\n#endif';
  // Every material gets the same uniforms (shared objects, so setting LIGHT sets them all).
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

export function createSky(scene, { thunder = () => {} } = {}) {
  const group = new THREE.Group();
  scene.add(group);

  // The dome: deep blue overhead, paling to the horizon (the fog's colour, so far land melts into it), with the
  // sun's glow round it and along the horizon under it (the same glow the haze has).
  const domeU = { zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, wlSun: LIGHT.wlSun, wlGlow: LIGHT.wlGlow, wlBow: LIGHT.wlBow,
    haloAt: { value: new THREE.Vector3(0, 1, 0) }, dogs: { value: 0 }, wlBank: { value: 0 }, storm: { value: new THREE.Vector4(0, -1, 0, 0) },   // storm: a thunderstorm far off, the way to it [x, z], how much of it, its lightning
    aurora: { value: 0 }, halo: { value: 0 }, milky: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(BASE * 0.98, 32, 16), new THREE.ShaderMaterial({
    uniforms: domeU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir;\nvoid main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform vec3 zenith, horizon, wlSun, wlGlow;
uniform vec4 wlBow;
uniform vec3 haloAt;
uniform vec4 storm;
uniform float wlBank;   // which shape of bank it is: another each day
uniform float aurora, halo, dogs, milky;
float mh( vec3 p ) { p = fract( p * 0.3183 + vec3( 0.1, 0.17, 0.13 ) ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float mn( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( mh( i ), mh( i + vec3( 1, 0, 0 ) ), f.x ), mix( mh( i + vec3( 0, 1, 0 ) ), mh( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( mh( i + vec3( 0, 0, 1 ) ), mh( i + vec3( 1, 0, 1 ) ), f.x ), mix( mh( i + vec3( 0, 1, 1 ) ), mh( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
varying vec3 vDir;
${HAZE}
${LOW}
void main() {
	vec3 d = normalize( vDir );
	float h = d.y, s = max( dot( d, wlSun ), 0.0 );
	vec3 c = mix( horizon, zenith, pow( smoothstep( 0.0, 0.8, h ), 0.55 ) );
	c += wlHaze( d ) * ( 1.0 - 0.6 * smoothstep( 0.0, 0.5, h ) ) + wlGlow * 0.25 * pow( s, 40.0 ) + wlRainbow( d );
	c += vec3( 0.02, 0.12, 0.06 ) * aurora * exp( - max( h, 0.0 ) * 5.0 ) * pow( max( - d.z, 0.0 ), 2.0 );   // the aurora's glow low in the north
	if ( milky > 0.0 ) {                                           // the Milky Way, with its dark lane, and a last blue along the horizon
		float b = dot( d, normalize( vec3( 0.75, 0.35, 0.56 ) ) );
		float n = 0.6 * mn( d * 5.0 ) + 0.3 * mn( d * 12.0 ) + 0.15 * mn( d * 27.0 );
		float band = exp( - b * b * 22.0 ), lane = smoothstep( 0.1, 0.0, abs( b + 0.05 * ( n - 0.5 ) ) ) * smoothstep( 0.4, 0.75, n );
		c += milky * smoothstep( 0.02, 0.3, h ) * ( band * ( 0.25 + 1.1 * n * n ) * ( 1.0 - 0.75 * lane ) * vec3( 0.085, 0.09, 0.14 ) + vec3( 0.035, 0.018, 0.02 ) * exp( - b * b * 90.0 ) * n );
		c += milky * vec3( 0.012, 0.022, 0.05 ) * exp( - max( h, 0.0 ) * 3.5 );
	}
	if ( halo > 0.0 ) {                                            // the 22° halo of high ice cloud, a little red on its inside
		float a = degrees( acos( clamp( dot( d, haloAt ), -1.0, 1.0 ) ) );
		c += halo * ( vec3( 0.09, 0.085, 0.08 ) * exp( - pow( ( a - 22.6 ) / 1.1, 2.0 ) ) + vec3( 0.04, 0.01, 0.0 ) * exp( - pow( ( a - 21.8 ) / 0.5, 2.0 ) ) );
		// Sun dogs, in the cold: a bright patch each side of the sun, level with it, red on the side toward it and trailing off white.
		if ( dogs > 0.0 ) c += dogs * exp( - pow( ( d.y - haloAt.y ) * 38.0, 2.0 ) ) * ( vec3( 0.75, 0.28, 0.1 ) * exp( - pow( ( a - 22.0 ) / 0.6, 2.0 ) ) + vec3( 0.5, 0.52, 0.55 ) * exp( - pow( ( a - 23.2 ) / 0.9, 2.0 ) ) + vec3( 0.14 ) * smoothstep( 22.5, 24.0, a ) * exp( - ( a - 22.5 ) / 5.0 ) );
	}
	// Cloud too far off to have any shape but its edge: the bank a sunset goes down behind, and a storm on its way or gone by.
	bool bank = wlDusk > 0.0 && wlSet.w > 0.0;
	if ( h < 0.36 && ( bank || storm.z > 0.0 ) ) {
		vec2 q = d.xz * inversesqrt( dot( d.xz, d.xz ) + 1e-6 );
		float n = 0.55 * mn( vec3( q * 5.0, wlBank ) ) + 0.3 * mn( vec3( q * 15.0, h * 5.0 ) ) + 0.15 * mn( vec3( q * 38.0, h * 16.0 ) );
		vec3 lit = wlLow( wlSet.x + 1.5, wlSet.z ) * ( 0.35 + wlSet.y );
		float toSun = dot( q, wlSun.xz ) * inversesqrt( dot( wlSun.xz, wlSun.xz ) + 1e-5 );
		if ( bank ) {
			// A line of cloud with a level foot, clear sky under it: lit along its tops while the sun is over them, along the foot once it is below.
			float foot = 0.022 + 0.03 * mn( vec3( q * 1.7, wlBank + 4.0 ) ), top = foot - 0.012 + wlSet.w * 0.17 * smoothstep( 0.34, 0.95, n ) * smoothstep( -0.4, 0.7, toSun );
			float in01 = clamp( ( h - foot ) / max( top - foot, 0.01 ), 0.0, 1.0 );
			vec3 body = mix( horizon * vec3( 0.34, 0.33, 0.43 ), c, 0.18 + 0.2 * in01 );
			body += lit * ( 0.75 * smoothstep( -2.0, 1.0, wlSet.x ) * exp( - max( top - h, 0.0 ) * 110.0 ) + 0.5 * smoothstep( 1.0, -1.5, wlSet.x ) * exp( - max( h - foot, 0.0 ) * 60.0 ) );
			c = mix( c, body, smoothstep( top + 0.005, top - 0.004, h ) * smoothstep( foot - 0.004, foot + 0.007, h + 0.008 * n ) * min( 1.0, wlDusk * 2.0 ) * 0.92 );
		}
		if ( storm.z > 0.0 ) {
			// Its shoulders are round and it leans together into one big head at the middle, spread flat at the top.
			float side = dot( q, storm.xy ), m = 0.7 * mn( vec3( q * 6.0, 3.0 ) ) + 0.3 * mn( vec3( q * 24.0, h * 12.0 ) ), head = smoothstep( 0.93, 0.99, side );
			float top = storm.z * smoothstep( 0.66, 0.9, side ) * ( 0.03 + 0.13 * smoothstep( 0.2, 0.85, m ) + 0.11 * head * ( 0.5 + 0.5 * m ) );
			float up = h / ( top + 0.01 ), puff = mn( vec3( q * 34.0, h * 40.0 ) );
			vec3 body = mix( horizon * vec3( 0.46, 0.5, 0.58 ), mix( horizon, vec3( dot( horizon, vec3( 0.36 ) ) ), 0.6 ) * 1.12, smoothstep( 0.15, 0.95, up ) * ( 0.55 + 0.45 * puff ) );
			body += lit * smoothstep( 0.55, 1.0, wlDusk ) * smoothstep( 0.3, 1.0, up ) * ( 0.25 + 0.4 * max( - toSun, 0.0 ) ) * ( 0.4 + 0.6 * puff );
			body += storm.w * vec3( 0.75, 0.7, 1.0 ) * exp( - pow( ( side - 0.985 ) * 26.0, 2.0 ) - pow( ( h - 0.1 ) * 9.0, 2.0 ) ) * ( 0.4 + n );
			c = mix( c, body, smoothstep( top + 0.005, top - 0.007, h ) * smoothstep( 0.0, 0.05, top ) );
		}
	}
	gl_FragColor = vec4( c, 1.0 );
	${ENDS}${DITHER}
}`,
  }));
  dome.frustumCulled = false;
  dome.renderOrder = 10;   // drawn after the land and the heaps, behind them, so only the sky's own pixels are shaded
  group.add(dome);

  // Stars: 1700 points on the upper half of a ball, shown after dusk: most of them faint, a few bright, some warm and some blue,
  // the last 700 thick along the Milky Way (whose pole is the dome shader's). The bright ones twinkle.
  const STARS = 1700, places = new Float32Array(STARS * 3), kinds = new Float32Array(STARS * 4), pole = new THREE.Vector3(0.75, 0.35, 0.56).normalize(), q = new THREE.Vector3();
  for (let i = 0; i < STARS; i++) {
    const band = i >= 1000;
    do { q.randomDirection(); q.y = Math.abs(q.y); } while (q.y < 0.05 || band && Math.abs(q.dot(pole)) > 0.2 * Math.random() ** 0.5);
    q.multiplyScalar(300).toArray(places, i * 3);
    const bright = band ? 0.12 + 0.25 * Math.random() : 0.2 + 0.8 * Math.random() ** 5, hue = Math.random();
    kinds.set([...(hue < 0.15 ? [1, 0.78, 0.6] : hue < 0.5 ? [0.78, 0.86, 1] : [1, 0.98, 1]), bright], i * 4);
  }
  const sown = new THREE.BufferGeometry();
  sown.setAttribute('position', new THREE.BufferAttribute(places, 3));
  sown.setAttribute('kind', new THREE.BufferAttribute(kinds, 4));
  const starU = { storm: domeU.storm, amount: { value: 0 }, time: { value: 0 }, px: { value: 1 } };   // px: the screen's pixels to one of ours
  const stars = new THREE.Points(sown, new THREE.ShaderMaterial({
    uniforms: starU, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 kind;
uniform float amount, time, px;
uniform vec4 storm;                                              // none in front of a storm on the horizon
varying vec3 vStar;
void main() {
	float twinkle = 1.0 + 0.35 * kind.a * sin( time * ( 2.0 + 5.0 * fract( position.x * 0.37 ) ) + position.z );
	vStar = kind.rgb * min( 1.0, 0.25 + 1.1 * kind.a ) * twinkle * amount * smoothstep( 0.03, 0.2, position.y / 300.0 );
	vStar *= 1.0 - storm.z * smoothstep( 0.75, 0.95, dot( normalize( position.xz ), storm.xy ) ) * smoothstep( 0.27, 0.2, position.y / 300.0 );
	gl_PointSize = px * ( 1.2 + 2.6 * kind.a );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,
    fragmentShader: `varying vec3 vStar;
void main() {
	gl_FragColor = vec4( vStar * ( 1.0 - smoothstep( 0.3, 1.0, 2.0 * length( gl_PointCoord - 0.5 ) ) ), 1.0 );
	#include <colorspace_fragment>
}`,
  }));
  stars.onBeforeRender = r => { starU.px.value = r.getPixelRatio(); };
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

  // The moon: a pale disc with darker seas and a soft halo, lit from the sun's side. Painted again when its phase has moved on (a few times
  // a night); the sprite is turned so its bright side faces where the sun is.
  let phaseDrawn = -1;
  const moonFace = picture(256, () => {}), moon = sprite(moonFace);
  function paintMoon(phase) {
    const c = moonFace.image.getContext('2d'), n = 256, r = n / 2, R = n * 0.13, lit = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
    c.clearRect(0, 0, n, n);
    const halo = c.createRadialGradient(r, r, R * 0.9, r, r, r);
    halo.addColorStop(0, `rgba(200,215,255,${0.05 + 0.23 * lit})`);
    halo.addColorStop(1, 'rgba(200,215,255,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, n, n);
    c.save();
    c.beginPath(); c.arc(r, r, R, 0, Math.PI * 2); c.clip();
    c.fillStyle = `rgba(120,140,185,${lit < 0.4 ? 0.13 : 0.03})`;   // earthshine on the dark part of a thin one; the rest of it is only sky
    c.fillRect(0, 0, n, n);
    c.beginPath(); c.arc(r, r, R, -Math.PI / 2, Math.PI / 2);        // the lit half, to the right, and the edge of the light: half an ellipse
    c.ellipse(r, r, R * Math.abs(1 - 2 * lit) + 0.01, R, 0, Math.PI / 2, Math.PI * 1.5, lit < 0.5);
    c.clip();
    const face = c.createRadialGradient(r - n * 0.03, r - n * 0.03, 0, r, r, R);
    face.addColorStop(0, '#f4f6fb');
    face.addColorStop(0.85, '#dfe4ee');
    face.addColorStop(1, '#c3c9d6');
    c.fillStyle = face;
    c.fillRect(0, 0, n, n);
    for (const [x, y, q, k] of [[-0.045, -0.045, 0.045, 0.5], [-0.065, 0.0, 0.05, 0.42], [-0.03, 0.03, 0.035, 0.3], [0.022, -0.05, 0.03, 0.46], [0.045, -0.02, 0.034, 0.46], [0.06, 0.015, 0.026, 0.34],
      [0.085, -0.035, 0.014, 0.4], [-0.04, 0.062, 0.02, 0.26], [0.0, -0.085, 0.03, 0.2]]) {          // the seas, soft at the edge and running into each other
      const g = c.createRadialGradient(r + x * n, r + y * n, 0, r + x * n, r + y * n, q * n);
      g.addColorStop(0, `rgba(118,128,150,${k})`); g.addColorStop(0.6, `rgba(118,128,150,${k * 0.75})`); g.addColorStop(1, 'rgba(118,128,150,0)');
      c.fillStyle = g; c.fillRect(0, 0, n, n);
    }
    const crater = c.createRadialGradient(r - 0.01 * n, r + 0.092 * n, 0, r - 0.01 * n, r + 0.092 * n, 0.03 * n);
    crater.addColorStop(0, 'rgba(255,255,255,0.7)'); crater.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = crater; c.fillRect(0, 0, n, n);
    c.restore();
    moonFace.needsUpdate = true;
  }
  moon.renderOrder = -1;
  group.add(moon);
  // The evening star (or the morning one): the brightest point there is, never far from the sun.
  const venus = sprite(picture(64, (c, n) => {
    const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,252,240,0.95)'); g.addColorStop(0.3, 'rgba(220,230,255,0.16)'); g.addColorStop(1, 'rgba(220,230,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, n, n);
  }), THREE.AdditiveBlending);
  venus.renderOrder = -3; venus.visible = false;
  group.add(venus);
  // A comet, on a big night in spring: its head toward where the sun went down, a white tail of dust bending away and a thin blue one straight up.
  const comet = sprite(picture(512, (c, w, h) => {
    const x = w * 0.5, y = h * 0.9;
    c.filter = 'blur(7px)';
    for (let i = 0; i < 90; i++) {                      // the dust, fanned out
      const k = i / 89, far = h * (0.82 - 0.3 * k), g = c.createLinearGradient(x, y, x + w * 0.42 * k, y - far);
      g.addColorStop(0, 'rgba(255,246,226,0.085)'); g.addColorStop(0.35, 'rgba(255,240,215,0.035)'); g.addColorStop(1, 'rgba(255,236,210,0)');
      c.strokeStyle = g; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.05 * k, y - far * 0.6, x + w * 0.42 * k, y - far); c.stroke();
    }
    c.filter = 'blur(3px)';
    const b = c.createLinearGradient(x, y, x - w * 0.09, 0);
    b.addColorStop(0, 'rgba(150,190,255,0.5)'); b.addColorStop(1, 'rgba(120,170,255,0)');
    c.strokeStyle = b; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - w * 0.09, h * 0.04); c.stroke();
    c.filter = 'none';
    const g = c.createRadialGradient(x, y, 0, x, y, w * 0.06);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(240,250,255,0.75)'); g.addColorStop(1, 'rgba(200,225,255,0)');
    c.fillStyle = g; c.fillRect(x - w * 0.06, y - w * 0.06, w * 0.12, w * 0.12);
  }), THREE.AdditiveBlending);
  comet.center.set(0.5, 0.1); comet.renderOrder = -3; comet.visible = false;
  group.add(comet);

  // Clouds that drift round with the wind (the whole ring turns slowly).
  const drift = new THREE.Group();
  group.add(drift);

  // Cumulus: heaps of low-poly lumps with flat grey bellies (every lump is cut off at the cloud's base), a few big
  // ones with a tower in the middle and a scatter of small fair-weather puffs, 150-260 m out and 30-80 m up, all
  // in one mesh. They are shaded by their own sum: sunlit tops near white (gold and pink as the sun gets low), the
  // sides away from the sun and the bellies a cool blue-grey from the sky, a bright silver edge when the sun is
  // behind them, and the far ones fading into the haze at the horizon.
  // Each heap grows up out of its base and sinks back into it (`grow`: the base and the heap's turn to form), so a clear
  // day has a few small ones and a fair day all of them, and they build as rain comes in.
  const lump = new THREE.IcosahedronGeometry(1, 1).attributes.position.array, parts = [], grows = [];
  const m = new THREE.Matrix4(), v = new THREE.Vector3();
  const addCloud = (big, a, d, h) => {
    const size = big ? 1 + Math.random() * 0.5 : 0.4 + Math.random() * 0.35, n = big ? 6 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * 3);
    const turn = new THREE.Matrix4().makeRotationY(Math.random() * Math.PI), at = new THREE.Vector3(Math.cos(a) * d, h, Math.sin(a) * d), seed = Math.random();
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
      const g = new Float32Array(lump.length / 3 * 4);
      for (let k = 0; k < g.length; k += 4) g.set([at.x, at.y, at.z, seed], k);
      grows.push(g);
    }
  };
  for (let k = 0; k < 13; k++) addCloud(true, (k / 13) * Math.PI * 2 + Math.random() * 0.3, 165 + Math.random() * 95, 34 + Math.random() * 40);
  for (let k = 0; k < 20; k++) addCloud(false, Math.random() * Math.PI * 2, 140 + Math.random() * 120, 40 + Math.random() * 40);
  const pos = new Float32Array(parts.reduce((n, a) => n + a.length, 0));
  parts.reduce((at, a) => (pos.set(a, at), at + a.length), 0);
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const gr = new Float32Array(grows.reduce((n, a) => n + a.length, 0));
  grows.reduce((at, a) => (gr.set(a, at), at + a.length), 0);
  cloudGeo.setAttribute('grow', new THREE.BufferAttribute(gr, 4));
  const cloudU = { heaps: { value: 1 },
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, top: { value: new THREE.Color() },
    belly: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, albedo: { value: 1 }, low: { value: 0 }, set: LIGHT.wlSet,   // low: the sun is low, and lights them as wlSet says
  };
  // Drawn twice, first of all that is solid. With the camera's far end at 8 km (farland.js) and its near one at 10 cm, depth out where the
  // heaps are goes in steps of some 15 to 50 m, so lumps grown into each other tore and flickered along their seams at every turn of the
  // head. So: once in colour, with the whole of the depth range to themselves; that is wiped; and once in depth alone, for the sun and moon to go behind.
  const heapShape = own => `attribute vec4 grow;
uniform float heaps;
varying vec3 vW;
void main() {
	float k = clamp( ( heaps - grow.w ) * 5.0, 0.0, 1.0 );
	k *= step( 0.15, k );                                        // one only just begun is a speck: not yet
	vec4 w = modelMatrix * vec4( grow.xyz + ( position - grow.xyz ) * k, 1.0 );
	vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
	${own ? `float s = length( modelMatrix[ 0 ].xyz ), n = 20.0 * s, f = 400.0 * s;   // nearest and farthest a heap can be, in depth
	gl_Position.z = ( ( f + n ) * gl_Position.w - 2.0 * f * n ) / ( f - n );` : ''}
}`;
  const clouds = new THREE.Mesh(cloudGeo, new THREE.ShaderMaterial({
    uniforms: cloudU, fog: false,
    vertexShader: heapShape(true),
    fragmentShader: `uniform vec3 sunDir, sunCol, top, belly, horizon;
uniform float albedo, low;
uniform vec4 set;
varying vec3 vW;
${LOW}
void main() {
	vec3 n = normalize( cross( dFdx( vW ), dFdy( vW ) ) );       // flat faces, the low-poly look
	vec3 v = normalize( vW - cameraPosition );
	if ( dot( n, v ) > 0.0 ) n = - n;
	float lit = pow( clamp( dot( n, sunDir ) * 0.6 + 0.4, 0.0, 1.0 ), 1.4 );
	vec3 sunny = sunCol;
	if ( low > 0.0 ) {                                           // each by its own sunset: the tall and the ones toward the sun keep the light longest, and it leaves from the east
		float west = dot( v.xz, sunDir.xz ) * inversesqrt( dot( sunDir.xz, sunDir.xz ) + 1e-5 );
		sunny = mix( sunCol, wlLow( set.x + 0.6 + 3.2 * v.y + 2.4 * west, set.z ) * ( 0.45 + 0.95 * set.y ), low );
	}
	vec3 c = albedo * ( mix( belly, top, n.y * 0.5 + 0.5 ) * mix( vec3( 1.0 ), vec3( 0.7, 0.62, 0.72 ), low ) + sunny * ( lit + 0.16 * low ) );
	float behind = pow( max( dot( v, sunDir ), 0.0 ), 5.0 ), edge = pow( 1.0 - abs( dot( n, v ) ), 2.0 );
	c += sunny * behind * edge * ( 1.4 - 0.9 * low );                           // the silver lining
	c = mix( c, horizon, 0.55 * ( 1.0 - smoothstep( 0.03, 0.3, v.y ) ) );
	gl_FragColor = vec4( c, 1.0 );
	${ENDS}
}`,
  }));
  clouds.frustumCulled = false;
  clouds.renderOrder = -1;
  clouds.onAfterRender = renderer => renderer.clearDepth();
  drift.add(clouds);
  const cloudDepth = new THREE.Mesh(cloudGeo, new THREE.ShaderMaterial({ uniforms: cloudU, fog: false, colorWrite: false, vertexShader: heapShape(false), fragmentShader: 'void main() { gl_FragColor = vec4( 0.0 ); }' }));
  cloudDepth.frustumCulled = false;
  cloudDepth.renderOrder = -0.9;
  clouds.add(cloudDepth);                          // comes and goes with them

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
  const cirrusU = { map: { value: streaks }, color: { value: new THREE.Color() }, opacity: { value: 1 }, low: cloudU.low, set: LIGHT.wlSet, sunDir: LIGHT.wlSun };
  const cirrusMat = new THREE.ShaderMaterial({
    uniforms: cirrusU, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
    vertexShader: 'varying vec2 vUv;\nvarying vec3 vW;\nvoid main() { vUv = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map;
uniform vec3 color, sunDir;
uniform float opacity, low;
uniform vec4 set;
varying vec2 vUv;
varying vec3 vW;
${LOW}
void main() {
	vec4 t = texture2D( map, vUv );
	vec3 c = color, v = normalize( vW - cameraPosition );
	if ( low > 0.0 ) c = mix( c, color * 0.35 + wlLow( set.x + 4.6 + 2.4 * dot( v.xz, sunDir.xz ) * inversesqrt( dot( sunDir.xz, sunDir.xz ) + 1e-5 ), set.z ) * ( 0.5 + 0.75 * set.y ), low );
	gl_FragColor = vec4( c * t.rgb, t.a * opacity );
	${ENDS}
}`,
  });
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

  // A deck of cloud (2026-12-20, Finn: "different cloud types and fog"): one flat layer seen from below, value noise in the
  // direction you look, drifting with the wind. Grey overcast covers the whole sky in it, thick in places and thin where
  // the sun shows through; high thin cloud is a pale veil of it. It hides the sun, moon and stars behind it, and the heaps
  // (nearer) sail in front. Drawn only when there is some.
  // Two more kinds since 2026-12-24: broken cloud, thick with clean gaps (`firm`: how sharp its edges are), and a mackerel sky, rows of small puffs
  // high up (`cells`). As the sun gets low its light comes from under them (`burn`: how much of the deck it can get at), and the side of
  // every lump toward the sun takes the colour, first white-gold, then red, last magenta, going out from the east across the sky.
  // slit: how much of a clear strip there is along the horizon; without one a full deck comes right down to the land.
  const deckU = { firm: { value: 0 }, cells: { value: 0 }, burn: { value: 0 }, slit: { value: 1 }, low: cloudU.low, set: LIGHT.wlSet, cover: { value: 0 }, thick: { value: 1 }, offset: { value: new THREE.Vector2() }, sunDir: { value: new THREE.Vector3() },
    sunCol: { value: new THREE.Color() }, pale: { value: new THREE.Color() }, dark: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } };
  const deck = new THREE.Mesh(new THREE.SphereGeometry(BASE * 0.9, 32, 10, 0, Math.PI * 2, 0, 1.64), new THREE.ShaderMaterial({
    uniforms: deckU, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir;\nvoid main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform float cover, thick, firm, cells, burn, slit, low;
uniform vec4 set;
uniform vec2 offset;
uniform vec3 sunDir, sunCol, pale, dark, horizon;
varying vec3 vDir;
float hash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float noise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
${LOW}
// The noise in two parts, the middling one asked for again a step toward a low sun to see which side of a lump is lit (a mackerel sky's was twice as dear, 5.3 ms of an M3's frame).
float mid( vec2 p ) { return 0.25 * noise( p * 2.07 + 3.1 ) + 0.15 * noise( p * 4.3 + 7.7 ); }
float puffs( vec2 r ) { return 0.42 * ( 0.2 + 0.2 * sin( ( r.x * 0.85 + r.y * 0.5 ) * 23.0 ) + 0.6 * noise( vec2( r.x * 5.0 - r.y * 6.6, r.x * 6.6 + r.y * 5.0 ) * 2.1 ) ); }
void main() {
	vec3 d = normalize( vDir );
	float y = max( d.y, 0.0 );
	vec2 p = d.xz / ( y + mix( 0.1, 0.2, max( firm, cells ) ) ) * mix( vec2( 1.3, 2.2 ), vec2( 1.9, 2.3 ), max( firm, cells ) ) + offset;     // a flat layer, a little drawn out
	float n = 0.0, a = 0.0, b = 0.0;
	vec2 r = p;
	if ( cells < 1.0 ) { a = mid( p ); n = a + 0.5 * noise( p ) + 0.1 * noise( p * 8.9 + 1.3 ); }
	if ( cells > 0.0 ) {
		r += 0.22 * vec2( noise( p * 2.3 ), noise( p * 2.3 + 9.4 ) );
		b = puffs( r );
		n = mix( n, 0.12 + 0.55 * smoothstep( 0.25, 0.75, noise( p * 0.9 + 2.7 ) ) * ( 0.35 + 0.65 * noise( p * 2.4 + 6.1 ) ) + b, cells );
	}
	float dens = clamp( ( n - 1.0 + 1.3 * cover ) / mix( 0.35, 0.16, firm ), 0.0, 1.0 );
	n = mix( n, n * n * 1.6, cover );                              // heavier, lumpier underneath when it is thick
	float s = max( dot( d, sunDir ), 0.0 );
	vec3 c = mix( pale, dark, smoothstep( 0.35, 0.95, n ) * dens );
	c += sunCol * ( 0.5 * pow( s, 6.0 ) + 0.8 * pow( s, 40.0 ) ) * ( 1.0 - 0.75 * dens );   // brighter where the sun is behind it
	c = mix( c, horizon, max( 0.7 * ( 1.0 - smoothstep( 0.02, 0.4, d.y ) ), 1.0 - smoothstep( 0.0, 0.07, d.y ) ) );
	if ( low > 0.0 && burn > 0.0 && dens > 0.0 ) {
		vec2 to = sunDir.xz * inversesqrt( dot( sunDir.xz, sunDir.xz ) + 1e-5 );
		float west = dot( d.xz, to ), tip = 0.0;
		if ( cells < 1.0 ) tip += ( 1.0 - cells ) * 1.25 * ( a - mid( p + to * 0.13 ) );
		if ( cells > 0.0 ) tip += cells * ( b - puffs( r + to * 0.16 ) );
		float under = clamp( 0.5 + 3.0 * tip, 0.0, 1.0 );                 // thinner toward the sun: that side is lit
		vec3 fire = wlLow( set.x + 2.8 + 3.0 * west * ( 1.0 - y ), set.z ) * ( 0.45 + 0.85 * set.y );
		c = mix( c, c * vec3( 0.36, 0.38, 0.5 ) + fire * ( 0.12 + 1.15 * under * under ) * mix( 1.0, 0.8, dens ), low * burn * mix( 0.7, 1.0, smoothstep( -1.0, 0.5, west ) ) );
	}
	gl_FragColor = vec4( c, dens * thick * mix( smoothstep( -0.07, -0.01, d.y ), smoothstep( 0.03, 0.12, d.y ), slit ) );
	${ENDS}
}`,
  }));
  deck.frustumCulled = false;
  deck.renderOrder = -0.5;
  group.add(deck);

  // The northern lights, on winter nights (Finn, 2026-12-20: "Aurora Borealis in the winter time"): three curtains low in
  // the north, green at their sharp lower edge going to violet at the top, in rays that slide along them, swaying slowly.
  // One mesh, added onto the sky, drawn only on a night that has them.
  const auroraU = { time: { value: 0 }, strength: { value: 0 }, tall: { value: 0 } }, AR = BASE * 0.9, aur = [], aurIndex = [];
  for (let band = 0, k = 0; band < 3; band++) {
    for (let i = 0; i <= 64; i++, k += 2) {
      const a = -Math.PI / 2 + (i / 64 - 0.5) * (2.3 - 0.4 * band) + 0.25 * (band - 1);
      aur.push(a, 0, band, a, 1, band);
      if (i) aurIndex.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  }
  const aurGeo = new THREE.BufferGeometry();
  aurGeo.setAttribute('position', new THREE.Float32BufferAttribute(aur, 3));
  aurGeo.setIndex(aurIndex);
  const aurora = new THREE.Mesh(aurGeo, new THREE.ShaderMaterial({
    uniforms: auroraU, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,   // (added on; and in a puddle's picture it covers nothing)
    vertexShader: `uniform float time, tall;   // tall: on a big night they go up past overhead
varying vec3 vA;
void main() {
	float a = position.x, v = position.y, band = position.z;
	float az = a + 0.07 * sin( a * 3.0 + time * 0.11 + band * 2.0 ) + 0.025 * sin( a * 8.0 - time * 0.23 + band );
	float lo = 0.07 + 0.05 * band + 0.03 * sin( a * 2.0 + time * 0.05 ), el = mix( lo, lo + ( 0.42 + 0.12 * sin( a * 1.7 + band ) ) * ( 1.0 + 1.1 * tall ), v );
	vA = vec3( a, v, band );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( vec3( cos( az ) * cos( el ), sin( el ), sin( az ) * cos( el ) ) * ${AR.toFixed(1)}, 1.0 );
}`,
    fragmentShader: `uniform float time, strength, tall;
varying vec3 vA;
void main() {
	float a = vA.x, v = vA.y, band = vA.z;
	float r = 0.5 + 0.5 * sin( a * 57.0 + time * 0.6 + 3.0 * sin( a * 13.0 + time * 0.27 + band ) );
	r *= 0.6 + 0.4 * sin( a * 151.0 - time * 1.3 + band * 4.0 );
	float rays = 0.25 + 0.75 * r * r;
	float swell = 0.3 + 0.7 * smoothstep( -0.4, 0.7, sin( a * 2.6 + time * 0.07 + band * 1.9 ) );
	float fade = smoothstep( 0.0, 0.05, v ) * pow( 1.0 - v, 1.4 ) * smoothstep( 0.0, 0.25, 1.0 - abs( a + 1.5708 ) / 1.3 );
	fade *= smoothstep( 0.05, 0.75, 1.15 - 0.2 * band - abs( a - 0.25 * ( band - 1.0 ) + 1.5708 ) );   // no curtain ends in a straight edge
	// Green low down going violet higher up, with drifting patches where the whole curtain blushes purple (Finn, 2026-12-20:
	// "add some little hues of purple"), and a pink-purple fringe along the lower edge.
	float blush = smoothstep( 0.05, 0.75, sin( a * 4.3 - time * 0.09 + band * 2.7 ) * 0.5 + 0.5 * sin( a * 9.1 + time * 0.05 ) );
	vec3 green = mix( vec3( 0.12, 1.0, 0.42 ), vec3( 0.5, 0.3, 1.0 ), 0.75 * blush );
	vec3 col = mix( green, vec3( 0.62, 0.16, 0.9 ), smoothstep( 0.22 - 0.12 * blush, 0.85, v ) ) + vec3( 0.55, 0.12, 0.55 ) * ( 1.0 - smoothstep( 0.0, 0.05, v ) );
	gl_FragColor = vec4( col * rays * swell * fade * strength * ( 0.55 - 0.12 * band ), 1.0 );
	${ENDS}
}`,
  }));
  aurora.frustumCulled = false;
  aurora.renderOrder = -3;
  aurora.visible = false;
  group.add(aurora);

  // Shooting stars on clear nights: now and then all year, often in summer, most in mid-August (the Perseids). One
  // streak at a time: a bright head and a tail that fades, crossing a few tens of degrees in under a second.
  const metPos = new Float32Array(12), metCol = new Float32Array([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0]);
  const metGeo = new THREE.BufferGeometry();
  metGeo.setAttribute('position', new THREE.BufferAttribute(metPos, 3));
  metGeo.setAttribute('color', new THREE.BufferAttribute(metCol, 3));
  metGeo.setIndex([0, 1, 2, 1, 3, 2]);
  const meteor = new THREE.Mesh(metGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  meteor.frustumCulled = false;
  meteor.renderOrder = -3;
  meteor.visible = false;
  group.add(meteor);
  let met = null, metWait = 5;
  const mv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const onSky = (out, d, along, ang) => out.copy(d).multiplyScalar(Math.cos(ang)).addScaledVector(along, Math.sin(ang)).normalize();

  // Lightning in the heavier rain: a jagged bolt down from the cloud base to the land somewhere round about, the
  // world lit up in two or three flickers, and the thunder after it, a second for every 343 m (main.js plays it).
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xe8e4ff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const bolt = new THREE.Mesh(new THREE.BufferGeometry(), boltMat);
  bolt.frustumCulled = false;
  bolt.renderOrder = -3;
  bolt.visible = false;
  group.add(bolt);
  let strike = null, stormWait = 4, flash = 0;
  function lightning(dist) {
    const az = Math.random() * Math.PI * 2, top = Math.min(0.32, Math.atan(800 / dist)), w = 0.0025 * BASE * Math.min(2, 1500 / dist);
    const R = BASE * 0.9, pts = [], pos = [];
    const dir = (a, e) => new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(R);
    const zig = (a, e, to, n, spread) => {       // a crooked line from (a, e) down to elevation `to`, as quads
      let pa = a, pe = e;
      for (let i = 1; i <= n; i++) {
        const ne = e + (to - e) * i / n, na = pa + (Math.random() - 0.5) * spread;
        const p = dir(pa, pe), q = dir(na, ne), side = new THREE.Vector3().subVectors(q, p).cross(p).normalize().multiplyScalar(w);
        pos.push(...p.clone().add(side).toArray(), ...p.clone().sub(side).toArray(), ...q.clone().add(side).toArray(),
          ...p.clone().sub(side).toArray(), ...q.clone().sub(side).toArray(), ...q.clone().add(side).toArray());
        pts.push([na, ne]);
        pa = na; pe = ne;
      }
    };
    zig(az, top, -0.01, 16, 0.025);
    for (let b = 0; b < 2; b++) { const [a, e] = pts[2 + Math.floor(Math.random() * 8)]; zig(a, e, e - 0.05 - Math.random() * 0.08, 5, 0.035); }
    bolt.geometry.dispose();
    bolt.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const bright = Math.min(1, 900 / dist);
    strike = { t: 0, bright, pulses: [0, 0.06 + Math.random() * 0.08, 0.18 + Math.random() * 0.2].slice(0, 2 + (Math.random() < 0.6)) };
    thunder(dist / 343, Math.max(0, Math.min(1, 1 - (dist - 400) / 3600)));
  }

  // Water: ponds mirror the sky, deep blue-green looking down into them and the sky's colours toward the far shore
  // (more of it the lower you look across), with ripples that run before the wind and a glitter path under the sun
  // (or the moon). Cloud shadows dull the glitter. One material for every pond (main.js's water sheets).
  const waterU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    deep: { value: new THREE.Color(0x0f3a4a) }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
    glintDir: { value: new THREE.Vector3(0, 1, 0) }, glintCol: { value: new THREE.Color() }, ripple: { value: 0.5 }, drift: { value: new THREE.Vector2() },
    fire: { value: new THREE.Color(0, 0, 0) },   // the colour of a lit sky of cloud, times how much of it there is
    polar: { value: 0 },        // polarized glasses worn (apparel.js polarOf): less glare near you, so you see into the water
  }]);
  const water = new THREE.ShaderMaterial({
    defines: { WL_PLAIN: '' }, uniforms: waterU, fog: true, transparent: true, side: THREE.DoubleSide,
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
uniform vec3 deep, zenith, horizon, glintDir, glintCol, fire;
uniform float ripple, polar;
uniform vec2 drift;   // how far the ripples have blown, summed frame by frame (flow x time ran away when the wind veered)
varying vec3 vW;
#ifdef REFLECT
uniform sampler2D reflTex;
uniform mat4 reflMat;
uniform float reflOn, reflY;
#endif
float waves( vec2 q ) {
	return 0.6 * wlNoise( q * 0.9 - drift * 0.35 ) + 0.4 * wlNoise( q * 2.6 + vec2( 3.1, 7.7 ) - drift * 0.6 );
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
	vec3 sky = mix( horizon, zenith, pow( smoothstep( 0.0, 0.8, r.y ), 0.55 ) ) + wlHaze( r ) + wlRainbow( r );
	sky += fire * smoothstep( 0.04, 0.3, r.y ) * ( 0.55 + 0.9 * wlNoise( r.xz / ( r.y + 0.12 ) * 2.6 + 3.7 ) );   // clouds lit from under, mirrored
	float see = polar * smoothstep( 32.0, 6.0, far ) * ( 1.0 - fres );   // polarized: the glare cut close by, looking down
	#ifdef REFLECT
	if ( reflOn > 0.0 ) {   // looks.js: the shore mirrored, seen 30 m along the way the reflection leaves the water, rippled gently
		vec3 rm = reflect( v, normalize( vec3( n.x * 0.05, 1.0, n.z * 0.05 ) ) );
		// By its direction alone (the 0.0), so on water at any level it lands inside the picture: looked up by place, a lake far over the water the picture was
		// made for ran off its top edge, and that edge's colors were drawn down the lake in stripes. Water at a very different level shows less of it: it isn't what stands round it.
		vec4 rp = reflMat * vec4( vec3( v.x, - v.y, v.z ) * far + vec3( rm.x, max( rm.y, 0.0 ), rm.z ) * 30.0, 0.0 );
		vec4 m = texture2D( reflTex, rp.xy / rp.w ) * reflOn * ( 1.0 - 0.8 * see ) * ( 1.0 - smoothstep( 300.0, 600.0, far ) )   // far water would show what is near you
			* ( 1.0 - smoothstep( 0.15, 0.6, 2.0 * abs( vW.y - reflY ) / ( far + 30.0 ) ) );
		sky = sky * ( 1.0 - m.a ) + m.rgb;
	}
	#endif
	vec3 c = mix( deep, sky, clamp( fres * 1.1 + 0.08, 0.0, 1.0 ) * ( 1.0 - 0.6 * see ) );
	float g = max( dot( r, glintDir ), 0.0 );
	c += glintCol * wlShade() * ( 6.0 * pow( g, 600.0 ) + 0.35 * pow( g, 60.0 ) );
	gl_FragColor = vec4( c, mix( 0.82, 0.96, fres ) * ( 1.0 - 0.65 * see ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,
  });

  // Puddles (trailfx.js lays them): still little mirrors. Each shows the sky (its colours, heaps or a grey deck of cloud, the sun's or
  // moon's glint), broken up by the crowns overhead in the woods (`wood`), with the ground showing through, dark and wet, where you
  // look down into it. Rain puts rings on it. `rim` is 0 in the middle, 1 at the edge; they shrink to their middles as they dry.
  const puddleU = { ...waterU, fill: { value: 0 }, rain: { value: 0 }, time: { value: 0 }, heapCol: cloudU.top, heapAmt: { value: 0 }, beyond: { value: new THREE.Vector4( 0, 0, 0, 0 ) }, beyondGold: { value: 0 }, brim: { value: 0 }, beyondLeaf: { value: new THREE.Vector3( 0.62, 0.3, 0.05 ) },   // the sky of the other side, and how much of it a puddle has; and whether its leaves have turned (Standing Water)
    deckPale: deckU.pale, deckDark: deckU.dark, deckAmt: { value: 0 }, leafCol: { value: new THREE.Color() }, crowns: { value: 1 },
    wakes: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 1, 0)) } };   // the tyres' rings (trailfx.js): x, z, age 0 to 1, strength
  const puddle = new THREE.ShaderMaterial({
    defines: { WL_PLAIN: '' }, uniforms: puddleU, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: `#include <common>
#include <fog_pars_vertex>
attribute float rim, wood;
varying float vRim, vWood;
varying vec3 vW;
void main() {
	vec4 w = modelMatrix * vec4( position, 1.0 );
	vW = w.xyz; vRim = rim; vWood = wood;
	vec4 mvPosition = viewMatrix * w;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
uniform vec3 zenith, horizon, glintDir, glintCol, heapCol, deckPale, deckDark, leafCol, fire;
uniform float ripple, fill, rain, time, heapAmt, deckAmt, crowns, beyondGold, brim;
uniform vec3 beyondLeaf;
uniform vec4 beyond;
uniform vec2 drift;
uniform vec4 wakes[ 10 ];
varying float vRim, vWood;
varying vec3 vW;
#ifdef REFLECT
uniform sampler2D reflTex;
uniform mat4 reflMat;
uniform float reflOn;
uniform vec3 reflAt;
#endif
// One drop at a time in each square, its ring spreading and dying away: the slope of the water there.
vec2 rings( vec2 p, float t ) {
	vec2 cell = floor( p );
	float own = wlHash( cell ), beat = t + own * 7.0, age = fract( beat ), turn = floor( beat );
	if ( wlHash( cell + turn * 1.37 ) > rain ) return vec2( 0.0 );
	vec2 d = fract( p ) - 0.3 - 0.4 * vec2( wlHash( cell + turn + 3.1 ), wlHash( cell + turn + 8.7 ) );
	float r = length( d ), off = ( r - age * 0.3 ) * 16.0;
	return d / ( r + 0.001 ) * sin( off * 2.5 ) * exp( - off * off ) * ( 1.0 - age );
}
void main() {
	float far = length( vW - cameraPosition );
	float ragged = vRim + 0.22 * wlNoise( vW.xz * 2.7 ) + 0.08 * wlNoise( vW.xz * 9.0 );
	float wet = ( 1.0 - smoothstep( -0.1, 0.0, ragged - mix( 0.55, 1.08, fill ) ) ) * min( 1.0, fill * 5.0 ) * ( 1.0 - smoothstep( 150.0, 220.0, far ) );
	if ( wet < 0.01 ) discard;
	vec3 v = ( vW - cameraPosition ) / far;
	vec2 q = vW.xz * 5.0 - drift * 1.5;
	float h = wlNoise( q );
	vec2 slope = vec2( wlNoise( q + vec2( 0.3, 0.0 ) ) - h, wlNoise( q + vec2( 0.0, 0.3 ) ) - h ) * 0.12 * ripple;
	if ( rain > 0.01 && far < 40.0 ) slope += ( rings( vW.xz * 2.2, time * 1.4 ) + rings( vW.xz * 3.6 + 11.3, time * 1.7 ) ) * 0.3 * ( 1.0 - far / 40.0 );
	if ( far < 40.0 ) for ( int i = 0; i < 10; i ++ ) if ( wakes[ i ].z < 1.0 ) {
		vec2 d = vW.xz - wakes[ i ].xy;
		float o = length( d ), off = ( o - wakes[ i ].z * 1.5 ) * 5.0;
		slope += d / ( o + 0.001 ) * sin( off * 3.5 ) * exp( - off * off ) * wakes[ i ].w * 0.22 * ( 1.0 - wakes[ i ].z );
	}
	vec3 n = normalize( vec3( - slope.x, 1.0, - slope.y ) ), r = reflect( v, n );
	r.y = abs( r.y );
	vec3 sky = mix( horizon, zenith, pow( smoothstep( 0.0, 0.8, r.y ), 0.55 ) ) + wlHaze( r ) + wlRainbow( r );
	vec2 up = r.xz / ( r.y + 0.25 );
	float lump = 0.65 * wlNoise( up * 2.2 + wlCloud.xy * 0.004 ) + 0.35 * wlNoise( up * 5.3 + wlCloud.xy * 0.009 + 4.1 );
	sky = mix( sky, heapCol * 1.9, heapAmt * smoothstep( 0.5, 0.68, lump ) * smoothstep( 0.03, 0.25, r.y ) );
	sky = mix( sky, mix( deckDark, deckPale, smoothstep( 0.25, 0.75, lump ) ), deckAmt );
	sky += fire * smoothstep( 0.04, 0.3, r.y ) * ( 0.4 + lump );
	float g = max( dot( r, glintDir ), 0.0 );
	sky += glintCol * wlShade() * ( 6.0 * pow( g, 600.0 ) + 0.35 * pow( g, 60.0 ) );
	sky = mix( sky, beyond.rgb * ( 1.25 - 0.55 * smoothstep( 0.0, 0.8, r.y ) ) + 0.35 * min( 1.0, 8.0 * beyond.b ) * smoothstep( 0.55, 0.8, lump ) * ( 1.0 - brim ), beyond.a );   // (its clouds are dark on a night over there)
	vec3 open = sky;
	// Crowns overhead, 6 m up: they slide over the water as you pass, low down more of them than straight up.
	vec2 crown = vW.xz + up * 6.0;
	float leaf = 0.6 * wlNoise( crown * 0.45 ) + 0.4 * wlNoise( crown * 1.7 );
	sky = mix( sky, mix( leafCol, beyondLeaf * ( 0.25 + 3.0 * leafCol.g ), beyondGold ), vWood * crowns * smoothstep( 0.62, 0.42, leaf - 0.45 * ( 1.0 - r.y ) ) );
	#ifdef REFLECT
	if ( reflOn > 0.0 && distance( vW.xz, reflAt.xy ) < reflAt.z ) {   // the nearest one shows what really stands round it (looks.js)
		vec3 rm = reflect( v, normalize( vec3( - slope.x * 0.3, 1.0, - slope.y * 0.3 ) ) );
		vec4 rp = reflMat * vec4( vW + vec3( rm.x, max( rm.y, 0.0 ), rm.z ) * 10.0, 1.0 );
		vec4 m = texture2D( reflTex, rp.xy / rp.w );
		sky = mix( sky, open * ( 1.0 - m.a ) + m.rgb, reflOn );
	}
	#endif
	float shine = clamp( 0.34 + 0.8 * pow( 1.0 - max( dot( - v, n ), 0.0 ), 4.0 ), 0.0, 1.0 );
	shine = mix( shine, 1.0, brim );       // (a story's: how much more of a mirror it is than water is, looking down into it. year/flood.js)
	gl_FragColor = vec4( sky, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	float a = 1.0 - ( 1.0 - shine ) * 0.55;       // the ground under it keeps 55% of its light, less the more it mirrors
	gl_FragColor = vec4( gl_FragColor.rgb * shine / a, a * wet );
}`,
  });

  const c = () => new THREE.Color();
  const ZENITH_DAY = new THREE.Color(0x4a88cc), ZENITH_NIGHT = new THREE.Color(0x02040b), ZENITH_DUSK = new THREE.Color(0x48508e), ZENITH_RAIN = new THREE.Color(0x6e787f);
  const LEAF_SHADE = new THREE.Color(0x3a4a26);
  const GLOW_DAY = new THREE.Color(0.2, 0.17, 0.1), GLOW_DUSK = new THREE.Color(0.95, 0.4, 0.1);
  const BLUE_GREY = new THREE.Color(0x8e9cb0), WHITE = new THREE.Color(0xffffff), GREY = new THREE.Color(0xc4c7ca), PINK = new THREE.Color(0xffa07a);
  const sunCol = c();
  const PLAIN = { fire: 0.4, hue: 0, bank: 0, slit: 0 }, GLOW_NOW = c(), lit3 = [0, 0, 0], ease = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let sheet = 1, glow = 0;                           // a far storm's lightning: seconds to the next flicker, and how bright this one still is
  let time = 0, wasDay = true, tonight = Math.random(), bowLeft = 0, lastShower = 0, bowOn = 0;
  return {
    // camera: where the sky is drawn round; sunDir, moonDir: unit vectors toward each; day 0 to 1 (night 0);
    // dusk 0 to 1 near sunrise and sunset; shower 0 to 1; horizon: the sky's colour at the horizon (the fog's);
    // light: the colour times the strength of the sun (or moon) lighting the land.
    // wind: m/s over open ground, blowing: [x, z] the way it blows (wind.js).
    water, puddle, group,
    northern: 0,               // the northern lights put on by a story, 0 to 1, whatever the season
    below(on) { for (const o of [group, aurora, stars]) o.layers[on ? 'enable' : 'disable'](MIRROR); },   // the lights and the stars in a puddle's picture too (one with sky: true, looks.js)
    seaTop: null,              // the height of a sea of cloud's top, metres, for a map or a morning with one of its own (main.js skyNow)
    bowUp: 1,                  // how many times as strong as it should be a rainbow is, for a scene that is about one
    // For testing from the console (window.sky): 'aurora' makes tonight a strong one, 'bow' a rainbow now, 'strike' a
    // bolt 900 m off, 'meteor' a shooting star now (on a clear night).
    wonder(kind) {
      if (kind === 'aurora') tonight = 0.69;
      if (kind === 'none') tonight = 0.9;          // a plain night, no northern lights
      if (kind === 'bow') { bowLeft = 150; bowOn = 1; }
      if (kind === 'strike') lightning(900);
      if (kind === 'meteor') metWait = 0;
    },
    // aurora 0 to 1: how much of a winter it is (main.js); stars: how many shooting stars, per minute, on a clear night;
    // storm 0 to 1: how thundery the rain is; snowing: showers are snow (no rainbow after them).
    // shower is how much of the sky the rain has taken, falling how hard it comes down (less than all of it, with the sun out).
    // broken, cells: how much broken cloud and mackerel sky there is. evening: tonight's sunset, { fire, hue, bank, slit } (evening.js).
    // grand 0 to 1, kind: a big night and which (bigsky.js). phase: the moon's, 0 to 1 (null: full). venusDir: the way to it. far: a storm
    // on the horizon, [x, z, how much]. Returns the lightning's flash, 0 to about 1, for main.js to light the world with.
    update({ camera, sunDir, moonDir, day, dusk, shower, dt, horizon, light, wind = 2, blowing = [1, 0], aurora: winter = 0, stars: perMinute = 0, storm = 0, snowing = false, cover = 0, heaps = 1, high = 1, fog = 0,
      falling = shower, broken = 0, cells = 0, evening = null, grand = 0, dayN = 0, kind = null, phase = null, venusDir = null, far = null }) {
      const night = 1 - day, R = BASE * 0.92, clear = 1 - shower, rad = 180 / Math.PI;
      // How high the sun stands, in degrees. On a big night the last of the sunset stays: its colours go by a sun that hangs just under the hills.
      const sunUpIs = Math.asin(Math.max(-1, Math.min(1, sunDir.y))) * rad, held = Math.max(-5.2, -2.6 + (sunUpIs + 2.6) * 0.12), set = sunUpIs < -2.6 ? sunUpIs + (held - sunUpIs) * grand : sunUpIs;
      const E = evening ?? PLAIN, low = ease(15, 7, sunUpIs) * Math.max(ease(-14, -9, sunUpIs), grand * (1 - 0.8 * ease(-10, -18, sunUpIs)));
      if (grand > 0) dusk = Math.max(dusk, 0.8 * grand * ease(4, -3, sunUpIs) * (1 - 0.6 * ease(-10, -20, sunUpIs)));
      time += dt;
      // Tonight: a fresh roll of the dice each dusk, for whether the northern lights come out and how strongly.
      if (day < 0.5 && wasDay) tonight = Math.random();
      wasDay = day >= 0.5;
      group.position.copy(camera.position);
      group.scale.setScalar(camera.far / BASE);
      drift.rotation.y += dt * 0.0012 * (1 + wind);      // the clouds go round faster on a blowy day
      // The sky and the haze
      domeU.horizon.value.copy(horizon);
      domeU.zenith.value.copy(ZENITH_NIGHT).lerp(ZENITH_DAY, day).lerp(ZENITH_DUSK, dusk * 0.55).lerp(ZENITH_RAIN.clone().lerp(ZENITH_NIGHT, night * 0.9), shower * 0.85)
        .lerp(horizon, 0.9 * fog);                       // in fog the sky overhead is the fog too
      const iced = Math.min(1, Math.max(0, high - 1) / 0.6) * clear * (1 - fog), byMoon = day < 0.25;   // round the sun by day, faint round a bright moon by night
      domeU.halo.value = iced * (byMoon ? 0.45 * night * (moonDir.y > 0.05 ? 1 - Math.abs(1 - 2 * (phase ?? 0.5)) : 0) : day);
      domeU.haloAt.value.copy(byMoon ? moonDir : sunDir);
      domeU.dogs.value = snowing && !byMoon ? iced * day * ease(38, 26, sunUpIs) : 0;
      LIGHT.wlSun.value.copy(sunDir);
      LIGHT.wlSet.value.set(set, E.fire, E.hue, E.bank * clear * (1 - fog) * (1 - cover) * ease(7, 2, sunUpIs));
      domeU.wlBank.value = (dayN * 3.7) % 31;
      LIGHT.wlGlow.value.copy(GLOW_DAY).multiplyScalar(day).lerp(GLOW_NOW.copy(GLOW_DUSK).multiplyScalar(0.45 + 0.55 * E.fire), Math.min(1, dusk * 1.2)).multiplyScalar((1 - cover * (1 - E.slit)) * clear * Math.min(1, Math.max(0, sunDir.y + 0.25) / 0.25));
      LIGHT.wlShady.value = 0.6 * (0.2 + 0.8 * day) * (1 - 0.4 * Math.max(cover, shower));
      LIGHT.wlDusk.value = Math.min(1, dusk * 1.15) * clear * (1 - fog) * (1 - cover * (1 - 0.75 * E.slit));
      // Cloud shadows: none at night or under the rain's grey (the sun is already gone)
      const aloft = 1 + 1.5 * wind;                      // the shadows run downwind, faster than the breeze at the ground
      LIGHT.wlCloud.value.x -= blowing[0] * aloft * dt; LIGHT.wlCloud.value.y -= blowing[1] * aloft * dt;
      // As much of the land in shade as there is cloud: next to none under a clear sky, 30% on a fair day, over half under broken cloud.
      LIGHT.wlCloud.value.z = 0.74 - 0.21 * Math.min(1, heaps) - 0.09 * broken;
      LIGHT.wlCloud.value.w = (0.6 + 0.14 * broken) * day * day * clear * (1 - cover) * (1 - fog) * (1 - 0.55 * ease(12, 2, sunUpIs));   // softer as the sun gets low, no patches under a full deck or in fog
      // The brightest stars come out as the sun is a few degrees down, all of them by full dark (on a big night, while the west is still red).
      const out = Math.max(ease(-4, -13, sunUpIs), grand * ease(0, -6, sunUpIs)), dark = out * Math.max(0, 1 - 1.6 * shower) * (1 - 0.8 * fog) * (1 - cover) * (1 - 0.55 * Math.max(broken, cells));
      const face = phase === null ? 1 : (1 - Math.cos(phase * 2 * Math.PI)) / 2, moonUp = ease(-0.03, 0.08, moonDir.y);
      domeU.milky.value = dark * dark * (1 + 0.35 * grand + (phase === null ? 0 : 0.35 - 0.5 * face * moonUp * (1 - grand)));   // a moonless night shows it best
      stars.visible = dark > 0.05;                   // gone behind a storm's cloud, a grey deck or fog
      starU.amount.value = dark; starU.time.value = time % 1000;
      // The sun sinks below the horizon (the land in front hides it) and fades behind rain.
      sun.visible = sunDir.y > -0.12;
      sun.position.copy(sunDir).multiplyScalar(R);
      const wide = R * (0.2 + 0.08 * dusk);
      sun.scale.set(wide, wide * (1 - 0.14 * ease(4, -1, sunUpIs)), 1);              // squashed a little as it touches the land
      const sinks = ease(9, -1, sunUpIs);
      sun.material.color.copy(sunCol.setRGB(1, 1 - 0.55 * sinks + 0.1 * Math.max(0, E.hue) * sinks, 1 - 0.85 * sinks)).multiplyScalar((1 - 0.97 * cover * (1 - E.slit)) * (1 - 0.7 * E.bank * ease(4, 0.5, sunUpIs)) * (1 - 0.45 * Math.max(broken, cells) * (1 - sinks)) * Math.max(0, 1 - 0.85 * shower) * (1 - 0.6 * fog) * Math.min(1, (sunDir.y + 0.12) / 0.15));
      // The moon: pale by day, orange and swollen when it is low, bigger still on a harvest night.
      const mUp = Math.asin(Math.max(-1, Math.min(1, moonDir.y))) * rad, harvest = kind === 'autumn' ? grand : 0, rising = Math.max(ease(13, 1, mUp), harvest * ease(30, 10, mUp));
      moon.position.copy(moonDir).multiplyScalar(R * 0.96);
      moon.scale.setScalar(R * (0.16 + 0.05 * rising + 0.42 * rising * harvest));
      moon.material.opacity = (phase === null ? night : (0.3 + 0.7 * Math.max(harvest, ease(0.75, 0.2, day))) * ease(0.02, 0.1, face)) * (1 - 0.8 * shower) * (1 - 0.5 * fog) * (1 - 0.9 * cover);
      moon.visible = moon.material.opacity > 0.03 && mUp > -5;
      if (moon.visible) {
        moon.material.color.setRGB(1, 1 - (0.28 + 0.24 * harvest) * rising, 1 - (0.55 + 0.32 * harvest) * rising);
        const p = phase ?? 0.5;
        if (phaseDrawn < 0 || Math.abs(p - phaseDrawn) > 0.015) paintMoon(phaseDrawn = p);
        // Turned so that its bright side is toward the sun as the camera sees it. (Past full it is lit from the other side: painted
        // always from the right, so it is only ever the turn that differs.)
        const a = mv[0].copy(sunDir).addScaledVector(moonDir, -sunDir.dot(moonDir)).transformDirection(camera.matrixWorldInverse);
        moon.material.rotation = p > 0.47 && p < 0.53 ? 0 : Math.atan2(a.y, a.x);
      }
      venus.visible = !!venusDir && venusDir.y > 0.01 && out + dusk > 0.1 && sunUpIs < 1 && cover + fog + shower < 0.5;
      if (venus.visible) { venus.position.copy(venusDir).multiplyScalar(R * 0.97); venus.scale.setScalar(R * 0.05); venus.material.color.setScalar(ease(1, -4, sunUpIs) * (1 - cover) * clear * (1 - fog) * ease(0.01, 0.06, venusDir.y)); }
      comet.visible = kind === 'spring' && grand > 0.02;
      if (comet.visible) {
        const az = Math.atan2(sunDir.z, sunDir.x) + 0.42, el = 0.27;    // to the right of where the sun went down
        comet.position.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(R * 0.97);
        comet.scale.setScalar(R * 0.55); comet.material.rotation = -0.3;
        comet.material.color.setScalar(grand * out * 0.8);
      }
      // Heaps: lit from the sun by day, the moon by night; the sky's light on the rest.
      cloudU.sunDir.value.copy(day > 0.3 ? sunDir : moonDir);
      cloudU.sunCol.value.copy(light).multiplyScalar(day > 0.3 ? 0.5 : 0.45).add(sunCol.copy(LIGHT.wlGlow.value).multiplyScalar(dusk * 1.6 * (1 - low)));
      cloudU.top.value.copy(WHITE).multiplyScalar(0.5 * day + 0.04).lerp(horizon, 0.25 + 0.5 * night);
      cloudU.belly.value.copy(BLUE_GREY).multiplyScalar(0.55 * day + 0.02).lerp(horizon, 0.3 + 0.4 * dusk);
      cloudU.horizon.value.copy(horizon);
      cloudU.low.value = low * clear * (1 - cover * (1 - E.slit));
      cloudU.albedo.value = 1 - 0.4 * shower - 0.3 * cover;
      cloudU.heaps.value = heaps;
      clouds.visible = heaps > 0.01;
      // The deck: grey and lumpy when overcast, a pale veil for high cloud (whichever there is more of), gone into fog.
      const veil = Math.min(1, Math.max(0, high - 1.05) / 0.55) * 0.75, gaps = Math.max(broken, cells * 0.9), w = Math.max(cover, 0.6 * broken) / (Math.max(cover, broken) + veil + 1e-4);
      deckU.cover.value = Math.max(cover, veil, 0.52 * broken, 0.5 * cells);
      deckU.firm.value = Math.max(broken, 0.35 * cells) * (1 - cover); deckU.cells.value = cells * (1 - cover) > 0.95 ? 1 : cells * (1 - cover);
      deckU.slit.value = Math.max(E.slit * ease(12, 5, sunUpIs), 1 - cover, 0);
      deckU.burn.value = Math.max(1 - cover, E.slit) * clear;
      deckU.thick.value = Math.max(0.45 + 0.55 * w, 0.95 * broken, 0.85 * cells) * (1 - fog);
      deck.visible = deckU.cover.value > 0.02 && deckU.thick.value > 0.02;
      deckU.offset.value.x -= blowing[0] * aloft * dt * 0.004; deckU.offset.value.y -= blowing[1] * aloft * dt * 0.004;
      deckU.sunDir.value.copy(cloudU.sunDir.value);
      deckU.sunCol.value.copy(light).multiplyScalar(0.35).add(sunCol.copy(LIGHT.wlGlow.value).multiplyScalar(0.8));
      deckU.pale.value.copy(GREY).multiplyScalar(0.6 * day + 0.03).lerp(horizon, 0.25 + 0.3 * night).lerp(WHITE.clone().multiplyScalar(0.85 * day + 0.03), 1 - w);
      deckU.dark.value.copy(GREY).multiplyScalar(0.36 * day + 0.012).lerp(horizon, 0.15).lerp(deckU.pale.value, 1 - w);
      deckU.horizon.value.copy(horizon);
      // Water: the same sky, the sun's (or moon's) glitter, ripples by the wind (rain roughens it too)
      waterU.zenith.value.copy(domeU.zenith.value);
      waterU.horizon.value.copy(horizon);
      waterU.glintDir.value.copy(cloudU.sunDir.value);
      waterU.glintCol.value.copy(light).multiplyScalar(day > 0.3 ? 1 : 3).multiplyScalar((clear * 0.8 + 0.2) * (1 - 0.8 * cover));
      // Clouds alight are in the water too: their colour, by how much of the sky they fill.
      if (low > 0.01) {
        lowSun(set + 2.8, E.hue, lit3);
        waterU.fire.value.setRGB(...lit3).multiplyScalar(0.55 * low * (0.45 + 0.85 * E.fire) * (deck.visible ? deckU.burn.value * Math.min(1, 1.5 * deckU.cover.value) : 0.25 * Math.min(1, high)) * (1 - fog));
      } else waterU.fire.value.setRGB(0, 0, 0);
      waterU.ripple.value = 0.25 + 0.12 * wind + 0.5 * falling;
      puddleU.time.value = (puddleU.time.value + dt) % 600;
      puddleU.rain.value = snowing ? 0 : falling;
      puddleU.heapAmt.value = Math.min(1, heaps) * (1 - fog);
      puddleU.deckAmt.value = deck.visible ? deckU.cover.value * deckU.thick.value : 0;
      puddleU.leafCol.value.copy(LEAF_SHADE).multiplyScalar(0.03 + 0.97 * day * (1 - 0.4 * cover) * (1 - 0.4 * shower)).lerp(horizon, 0.12 + 0.7 * fog);
      // Ripples move downwind at 1 m/s (scaled per layer in the shader). Summed here, not flow x time in the shader:
      // that moved the whole pattern at time x the veer rate, so after an hour a turning wind sent it rushing.
      // Wrapped well inside float precision; the jump is far off any pond's scale and only every ~1.5 hours.
      const d = waterU.drift.value;
      d.x += blowing[0] * dt; d.y += blowing[1] * dt;
      if (Math.abs(d.x) > 5000 || Math.abs(d.y) > 5000) d.set(0, 0);
      // Cirrus: white by day, pink-gold at sunrise and sunset, barely there at night or under rain.
      cirrusU.color.value.copy(WHITE).multiplyScalar(0.25 + 0.75 * day);
      cirrusU.opacity.value = Math.min(1, (0.25 + 0.6 * day + 0.3 * dusk) * clear * high * (1 - cover) * (1 - fog));
      cirrus.visible = cirrusU.opacity.value > 0.01;

      // The northern lights: seven winter nights in ten, some faint, some strong, coming and going over minutes.
      const show = winter * night * night * clear * (1 - cover) * (1 - fog) * (tonight < 0.7 ? 0.45 + 0.55 * tonight / 0.7 : 0) * (0.65 + 0.35 * Math.sin(time * 0.02 + tonight * 9)), big = kind === 'winter' ? grand * out * clear * (1 - cover) * (1 - fog) : 0;
      const lights = Math.max(show, Math.max(big, this.northern) * (0.8 + 0.15 * Math.sin(time * 0.05)));
      auroraU.tall.value = Math.max(big, this.northern);
      auroraU.strength.value = lights;
      auroraU.time.value = time;
      aurora.visible = lights > 0.01;
      domeU.aurora.value = lights;

      // Shooting stars
      if (met) {
        met.t += dt;
        const k = met.t / met.life, head = met.speed * met.t, tail = Math.min(head, met.speed * 0.35);
        const H = onSky(mv[0], met.from, met.along, head), T = onSky(mv[1], met.from, met.along, head - tail);
        const side = mv[2].crossVectors(met.along, H).normalize().multiplyScalar(0.0011 * BASE * met.size);
        H.multiplyScalar(R * 0.97); T.multiplyScalar(R * 0.97);
        mv[3].copy(H).add(side).toArray(metPos, 0); mv[3].copy(H).sub(side).toArray(metPos, 3);
        mv[3].copy(T).addScaledVector(side, 0.1).toArray(metPos, 6); mv[3].copy(T).addScaledVector(side, -0.1).toArray(metPos, 9);
        metGeo.attributes.position.needsUpdate = true;
        meteor.material.opacity = Math.sin(Math.PI * Math.min(1, k)) ** 0.6 * Math.max(night, out) * clear;
        if (k >= 1) { met = null; meteor.visible = false; }
      } else if (perMinute > 0 && (night > 0.6 || grand > 0.6 && out > 0.7) && clear > 0.7 && (metWait -= dt) <= 0) {
        metWait = -Math.log(Math.random()) * 60 / (perMinute + (kind === 'summer' ? 11 * grand : kind ? 1.5 * grand : 0));
        const a = Math.random() * Math.PI * 2, e = 0.45 + Math.random() * 0.75;
        const from = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
        const across = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(Math.random() < 0.5 ? -1 : 1);
        const down = new THREE.Vector3().crossVectors(from, across).normalize();
        if (down.y > 0) down.negate();
        const along = across.multiplyScalar(0.3 + Math.random() * 0.7).addScaledVector(down, 0.5 + Math.random()).projectOnPlane(from).normalize();
        met = { t: 0, from, along, life: 0.35 + Math.random() * 0.7, speed: 0.35 + Math.random() * 0.4, size: 0.6 + Math.random() * 0.9 };
        meteor.visible = true;
      }

      // A rainbow, when the rain is clearing with the sun out: for two to three minutes, opposite the sun. The bow is
      // where it would be with the sun no more than 24° up, so the always-afternoon sun (day and night off, 54° up,
      // which would put a real bow under the horizon) still makes one.
      const bows = !snowing && falling > 0.15 && shower < 0.45 && cover < 0.4;          // raining with the sun out: there is one all the while
      if (bows && day > 0.6) bowLeft = Math.max(bowLeft, 25);
      if (!snowing && shower < 0.55 && lastShower >= 0.55 && day > 0.6) bowLeft = 120 + Math.random() * 60;
      lastShower = shower;
      bowLeft = Math.max(0, bowLeft - dt);
      bowOn += ((bowLeft > 0 && day > 0.6 && sunDir.y > 0.03 ? 1 : 0) - bowOn) * Math.min(1, dt / (bowLeft > 0 ? 6 : 20));
      const sunUp = Math.min(Math.asin(Math.max(-1, Math.min(1, sunDir.y))), 0.42), flat = Math.hypot(sunDir.x, sunDir.z) || 1;
      LIGHT.wlBow.value.set(-sunDir.x / flat * Math.cos(sunUp), -Math.sin(sunUp), -sunDir.z / flat * Math.cos(sunUp), 0.2 * bowOn * this.bowUp * Math.min(1, light.r));

      // A storm on the horizon, on its way, gone by, or (a summer's big night) flickering away without a sound
      const quiet = kind === 'summer' ? grand : 0, S = domeU.storm.value;
      if (far && far[2] > quiet) S.set(far[0], far[1], far[2], 0); else S.set(-0.35, 0.94, quiet, 0);
      if (S.z > 0.15) {
        if ((sheet -= dt) < 0) { sheet = 0.7 + Math.random() * 4; glow = 0.6 + 0.8 * Math.random(); }
        glow = glow > 0.002 ? glow * Math.exp(-dt * (Math.random() < 0.2 ? -6 : 7)) : 0;
        S.w = Math.min(1.4, glow) * (0.25 + 0.75 * night) * S.z;
      }

      // Lightning
      if (storm > 0.05 && (stormWait -= dt) <= 0) {
        stormWait = (6 + Math.random() * 16) / storm;
        lightning(500 + 3200 * Math.random() ** 1.4);
      }
      flash = 0;
      if (strike) {
        strike.t += dt;
        for (const p of strike.pulses) if (strike.t >= p) flash += Math.exp(-(strike.t - p) / 0.05) * (p ? 0.7 : 1);
        flash = Math.min(1.2, flash * strike.bright);
        bolt.visible = strike.t < 0.45;
        boltMat.opacity = Math.min(1, 0.4 + flash * 2) * (bolt.visible ? 1 : 0);
        if (strike.t > 0.8) { strike = null; bolt.visible = false; }
      } else if (storm <= 0.05) stormWait = Math.max(stormWait, 3);
      domeU.zenith.value.lerp(WHITE, 0.25 * flash);
      // main.js lights the fog (the land's horizon) with the flash; the dome, clouds and water take the same colour, or a dark
      // band showed between the lit land and the sky for each flicker.
      if (flash > 0.001) for (const u of [domeU.horizon, cloudU.horizon, deckU.horizon, waterU.horizon]) u.value.lerp(FLASH_SKY, Math.min(0.8, flash * 0.7));
      cloudU.albedo.value += 1.5 * flash;
      return flash;
    },
  };
}
