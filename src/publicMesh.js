// The town of the second story as drawn: its library, pharmacy, station, town hall and shops, and what stands on the square between them
// Looks only: the map says where they go.
//
// A building here is one mesh and one draw call, windows, signs and all: every corner carries its colour, a glow of its own and which
// pattern it wears (brick, clapboard, shingle, a sign), and one material draws the lot. So lighting a window, letting snow lie or turning a clock's
// hands is only writing a few numbers in place.
//
// Behind some windows there is a real room (townRooms.js), in the same mesh. It is drawn from near by; from far off the same glass is a flat pane that
// glows as the room would, so a room costs its triangles only to whoever can see in, and never a draw call.
//
// SIZES is plain numbers for whoever lays the ground out, in the building's own frame: origin on the ground in the middle, front toward +z.
// w, d, h: the solid. solids: the solid where it isn't simply w by d. floors: what can be stood on, its top at y (high: over your head from
// below, so only for whoever came up to it). reach: how far steps, awnings and things on the pavement stick out in front (z).
const STAIR = { n: 16, x: 13.62, w: 1.1, z0: 3.7, run: 0.43, top: 5 };      // the station's stair up to its roof
export const SIZES = {
  library: { w: 16, d: 11, h: 9, reach: 8.4, solids: [{ x: 0, z: -0.8, w: 16, d: 9.4, h: 9 }, { x: -2.95, z: 4.7, w: 0.7, d: 1.6, h: 6.4 }, { x: 2.95, z: 4.7, w: 0.7, d: 1.6, h: 6.4 }, { x: -3.35, z: 6.4, w: 0.6, d: 2.6, h: 1.3 }, { x: 3.35, z: 6.4, w: 0.6, d: 2.6, h: 1.3 }],
    floors: [{ x: 0, z: 4.75, w: 6, d: 1.7, y: 1.2 }, ...[1, 2, 3, 4, 5, 6].map(k => ({ x: 0, z: 5.6 + (k - 0.5) * 0.36, w: 6, d: 0.36, y: 1.2 - k * 0.171, steps: true }))] },
  pharmacy: { w: 10, d: 9, h: 8, reach: 6.4, floors: [{ x: 4.1, z: 3.6, w: 2, d: 2, y: 0.14, steps: true }] },
  station: { w: 26, d: 8, h: 5.5, reach: 4.5, solids: [{ x: 0, z: 0, w: 19.2, d: 4.8, h: 5 }],
    floors: [{ x: 0, z: -0.25, w: 26, d: 9.3, y: 0.35, open: true }, { x: 0, z: 0, w: 26.4, d: 8.4, y: STAIR.top, high: true },
      ...Array.from({ length: STAIR.n }, (_, k) => ({ x: STAIR.x, z: STAIR.z0 - (k + 0.5) * STAIR.run, w: STAIR.w, d: STAIR.run, y: STAIR.top * (k + 1) / STAIR.n, steps: true, high: k > 7 }))],
    stair: STAIR, track: { x0: -19, x1: 11, z: -6.5 } },                        // where the rails leave (x0) and the middle of the track
  townhall: { w: 15, d: 11, h: 15, reach: 7.2, solids: [{ x: 0, z: -1.1, w: 15, d: 8.8, h: 10 }, ...[-4.7, -1.75, 1.75, 4.7].map(x => ({ x, z: 5.05, w: 0.5, d: 0.5, h: 4.4 }))],
    floors: [{ x: 0, z: 4.4, w: 10.6, d: 2.2, y: 0.6 }, { x: 0, z: 5.7, w: 5, d: 0.4, y: 0.4, steps: true }, { x: 0, z: 6.1, w: 5, d: 0.4, y: 0.2, steps: true }] },
  shopbrick: { w: 11, d: 10, h: 9, reach: 6.6, floors: [] },
  frameshop: { w: 8, d: 6, h: 3.4, reach: 5, floors: [] },
  shopwood: { w: 9, d: 9, h: 7, reach: 6.2, floors: [{ x: 0, z: 5.2, w: 8.6, d: 1.6, y: 0.18 }] },
  // Not buildings: what squareSet, busStop and the rest take up.
  square: { w: 50, d: 44, clear: { x: 0, z: 0, w: 24, d: 18 }, tree: { x: -18.4, z: 1, r: 1.6 },          // tree: room for the big maple's trunk inside its ring
    solids: [{ x: -18.4, z: 1, w: 5, d: 5, h: 0.5 }, { x: 0, z: -14.2, w: 0.6, d: 0.6, h: 1 }],
    floors: [{ x: 18.4, z: 1, w: 7, d: 3.4, y: 0.8 }, { x: 18.4, z: 1, w: 3.4, d: 7, y: 0.8 }, { x: 18.4, z: 1, w: 5.6, d: 5.6, y: 0.8 }, { x: 14.7, z: 1, w: 0.4, d: 1.8, y: 0.53, steps: true }, { x: 14.3, z: 1, w: 0.4, d: 1.8, y: 0.27, steps: true }],
    lamps: [[-13.4, -10.4], [13.4, -10.4], [-13.4, 10.4], [13.4, 10.4], [-23.6, -20.6], [23.6, -20.6], [-23.6, 20.6], [23.6, 20.6]] },   // good places for streetLamp()
  busStop: { w: 3.6, d: 1.7, h: 2.6, floors: [{ x: 0, z: 0, w: 3.6, d: 1.9, y: 0.12 }] },
  streetLamp: { w: 0.4, d: 0.4, h: 4.2 }, parkBench: { w: 1.9, d: 0.7, h: 0.9 }, loneDoor: { w: 5.4, d: 0.5, h: 2.3, gap: 1.06 },
};

import * as THREE from 'three';
import { ROOMS, dinerRoom, frameRoom, libraryRoom, pharmacyRoom, stationRoom } from './townRooms.js';

// ---- One material for all of it ------------------------------------------------------------------------------------------------------
const PLAIN = 0, BRICK = 1, CLAP = 2, SHINGLE = 3, PAVER = 4, ASHLAR = 5, BOARDS = 6, SEAM = 7, SETT = 8, SIGN = 9, GRIT = 10, INSIDE = 11, POLE = 12, TORCH = 13, FORM = 14, LEDGE = 15, TIME = { value: 0 };     // POLE: a barber's stripes, turning by TIME (tick); its uv goes 0 to 1 round, and in metres up. TORCH: what a gas flame lights, never quite steady. FORM: concrete with the marks of the boards it was poured in; LEDGE: long thin stones, dry laid (modernMesh.js)
const SHEET = { W: 2048, H: 2048, c: null, x: 4, y: 4, row: 0, had: new Map(), map: { value: null } };
// A name or a notice painted into the town's one sheet: its corners there. The same one asked for twice is painted once.
function painted(key, w, h, paint) {
  const S = SHEET;
  if (!S.c) {
    S.c = document.createElement('canvas'); S.c.width = S.W; S.c.height = S.H;
    S.map.value = Object.assign(new THREE.CanvasTexture(S.c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
  }
  if (S.had.has(key)) return S.had.get(key);
  const k = Math.min(118, 620 / w, 250 / h), pw = Math.round(w * k), ph = Math.round(h * k);
  if (S.x + pw + 4 > S.W) { S.x = 4; S.y += S.row + 8; S.row = 0; }
  if (S.y + ph + 4 > S.H) return [0, 1, 0, 1].map(v => v * 0.01);            // the sheet is full: a blank board, never somebody else's name
  const g = S.c.getContext('2d');
  g.save(); g.translate(S.x, S.y); g.beginPath(); g.rect(-3, -3, pw + 6, ph + 6); g.clip(); g.scale(k, k); paint(g, w, h); g.restore();
  const uv = [(S.x + 1) / S.W, (S.x + pw - 1) / S.W, 1 - (S.y + ph - 1) / S.H, 1 - (S.y + 1) / S.H];
  S.x += pw + 8; S.row = Math.max(S.row, ph); S.had.set(key, uv); S.map.value.needsUpdate = true;
  return uv;
}
const PATTERN = `
varying vec3 vSkin; varying vec3 vShine; varying vec3 vRay; uniform sampler2D townSheet; uniform float townTime;
float pmHash( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1130 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 ); }
// courses of blocks b across, every other one half a block on; e: the joint; gives the tint of the block and how much joint is here
vec2 pmCourse( vec2 q, vec2 b, float e, vec2 f ) {
	vec2 c = q / b; c.x += 0.5 * mod( floor( c.y ), 2.0 );
	vec2 r = fract( c ), a = f / b + 0.001, n = min( r, 1.0 - r ) * b;
	return vec2( pmHash( floor( c ) + 17.0 ), 1.0 - smoothstep( e, e + max( f.x, f.y ), min( n.x, n.y ) ) );
}
vec3 pmSkin( vec3 c, vec3 s, vec2 f ) {
	int k = int( s.z + 0.5 ); vec2 q = s.xy;
	if ( k == 0 || k == 9 || k == 11 || k == 13 ) return c;
	if ( k == 12 ) { float a = fract( q.x + q.y * 1.1 - townTime * 0.3 ); return a < 0.2 ? vec3( 0.55, 0.03, 0.03 ) : a > 0.5 && a < 0.7 ? vec3( 0.03, 0.08, 0.32 ) : c; }
	float foot = 1.0;
	if ( k == 1 || k == 2 || k == 5 ) foot = mix( 0.84, 1.0, smoothstep( 0.0, 0.9, q.y ) );      // walls are a little grubbier at the foot
	if ( k == 1 ) { vec2 mu = pmCourse( q, vec2( 0.3, 0.1 ), 0.006, f ); float n = 1.0 - smoothstep( 0.03, 0.09, f.y ); c *= 1.0 + ( mu.x - 0.5 ) * 0.42 * n; c = mix( c, c * 0.55 + vec3( 0.16, 0.14, 0.12 ), mu.y * 0.55 * n ); }
	else if ( k == 2 ) { float n = 1.0 - smoothstep( 0.04, 0.12, f.y ), r = fract( q.y / 0.17 ); c *= 1.0 - n * ( 0.34 * smoothstep( 0.8, 0.96, r ) - 0.05 * ( 1.0 - r ) ); }
	else if ( k == 3 ) { vec2 mu = pmCourse( q, vec2( 0.3, 0.24 ), 0.008, f ); float n = 1.0 - smoothstep( 0.07, 0.22, f.y ); c *= 1.0 + n * ( ( mu.x - 0.5 ) * 0.36 - 0.3 * mu.y - 0.14 * fract( q.y / 0.24 ) ); }
	else if ( k == 4 ) { vec2 mu = pmCourse( q, vec2( 0.34, 0.17 ), 0.008, f ); float n = 1.0 - smoothstep( 0.05, 0.16, max( f.x, f.y ) ); c *= 1.0 + n * ( ( mu.x - 0.5 ) * 0.4 - 0.3 * mu.y ); }
	else if ( k == 5 ) { vec2 mu = pmCourse( q, vec2( 0.9, 0.38 ), 0.01, f ); float n = 1.0 - smoothstep( 0.1, 0.35, f.y ); c *= 1.0 + n * ( ( mu.x - 0.5 ) * 0.14 - 0.24 * mu.y ); }
	else if ( k == 6 ) { float r = q.x / 0.16, a = fract( r ), n = 1.0 - smoothstep( 0.04, 0.13, f.x ); c *= 1.0 + n * ( ( pmHash( vec2( floor( r ), 3.0 ) ) - 0.5 ) * 0.22 - 0.4 * ( 1.0 - smoothstep( 0.04, 0.04 + f.x / 0.16 + 0.03, min( a, 1.0 - a ) ) ) ); }
	else if ( k == 7 ) { float a = fract( q.x / 0.5 ), n = 1.0 - smoothstep( 0.1, 0.34, f.x ); c *= 1.0 + n * ( 0.16 * smoothstep( 0.1, 0.0, a ) - 0.22 * smoothstep( 0.88, 1.0, a ) ); }
	else if ( k == 8 ) { vec2 mu = pmCourse( q, vec2( 0.26, 0.24 ), 0.012, f ); float n = 1.0 - smoothstep( 0.05, 0.18, max( f.x, f.y ) ); c *= 1.0 + n * ( ( mu.x - 0.5 ) * 0.26 - 0.26 * mu.y ); }
	else if ( k == 10 ) { float n = 1.0 - smoothstep( 0.05, 0.2, max( f.x, f.y ) ); c *= 1.0 + n * 0.22 * ( pmHash( floor( q * 9.0 ) ) - 0.5 ); }
	else if ( k == 14 ) {
		float w = max( f.x, f.y ), n = 1.0 - smoothstep( 0.05, 0.2, f.y ), r = q.y / 0.2, a = fract( r ), m = 1.0 - smoothstep( 0.05, 0.16, w ), i = floor( q.x * 1.7 );
		c *= 1.0 + n * ( ( pmHash( vec2( floor( r ), floor( q.x / 2.4 ) ) ) - 0.5 ) * 0.11 - 0.13 * ( 1.0 - smoothstep( 0.03, 0.07 + f.y / 0.2, min( a, 1.0 - a ) ) ) );
		c *= 1.0 - 0.4 * m * ( 1.0 - smoothstep( 0.02, 0.034 + w / 1.2, length( fract( q / 1.2 ) - 0.5 ) ) );
		c *= 0.92 + 0.14 * mix( pmHash( vec2( i, 5.0 ) ), pmHash( vec2( i + 1.0, 5.0 ) ), smoothstep( 0.0, 1.0, fract( q.x * 1.7 ) ) );
	}
	else if ( k == 15 ) { vec2 mu = pmCourse( q, vec2( 0.72, 0.115 ), 0.007, f ); float n = 1.0 - smoothstep( 0.035, 0.12, f.y ); c *= 1.0 + n * ( ( mu.x - 0.5 ) * 0.5 - 0.36 * mu.y ); }
	return c * foot;
}`;
// A room is only ever seen through glass, so the glass is put on the room: a little of the sky over it, in slanting bars that slide as you ride by.
const PANE_SKY = `
#if NUM_HEMI_LIGHTS > 0
	if ( vSkin.z > 10.5 && vSkin.z < 11.5 ) { vec3 r = normalize( vRay ); float s = fract( r.y * 1.7 + ( r.x + r.z ) * 1.3 ); totalEmissiveRadiance += hemisphereLights[ 0 ].skyColor * ( 0.010 + 0.026 * ( smoothstep( 0.60, 0.62, s ) - smoothstep( 0.78, 0.80, s ) + smoothstep( 0.83, 0.84, s ) - smoothstep( 0.87, 0.88, s ) ) ); }
#endif
`;
let MAT = null, GROUND = null;
function material(ground) {
  const make = () => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = function (shader, renderer) {
      THREE.Material.prototype.onBeforeCompile.call(this, shader, renderer);                       // sky.js gives every material the light there
      shader.uniforms.townSheet = SHEET.map; shader.uniforms.townTime = TIME;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 skin; attribute vec3 shine; varying vec3 vSkin; varying vec3 vShine; varying vec3 vRay;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvSkin = skin; vShine = shine; vRay = ( modelMatrix * vec4( position, 1.0 ) ).xyz - cameraPosition;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + PATTERN)
        .replace('#include <color_fragment>', '#include <color_fragment>\n\tvec2 pmF = fwidth( vSkin.xy ); vec4 pmSign = texture2D( townSheet, vSkin.xy ); bool pmIs = vSkin.z > 8.5 && vSkin.z < 9.5;\n\tif ( pmIs ) diffuseColor.rgb *= pmSign.rgb; else diffuseColor.rgb = pmSkin( diffuseColor.rgb, vSkin, pmF );')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vShine * ( pmIs ? pmSign.rgb * pmSign.rgb : vSkin.z > 12.5 && vSkin.z < 13.5 ? vec3( 0.88 + 0.12 * sin( townTime * 31.0 ) + 0.2 * pmHash( vec2( floor( townTime * 13.0 ), 5.0 ) ) ) : vSkin.z > 11.5 && vSkin.z < 12.5 ? diffuseColor.rgb : vec3( 1.0 ) );\n' + PANE_SKY);
    };
    m.customProgramCacheKey = () => 'public';
    return m;
  };
  MAT ??= make();
  if (ground && !GROUND) { GROUND = make(); Object.assign(GROUND, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  return ground ? GROUND : MAT;
}

// ---- Putting shapes together -----------------------------------------------------------------------------------------------------------
const C = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const rgb = hex => { C.set(hex); return [C.r, C.g, C.b]; };
const dim = (hex, k) => { const c = Array.isArray(hex) ? hex : rgb(hex); return c.map(v => v * k); };
const SNOW = rgb(0xeef3f8), WARM = [1, 0.62, 0.26], MODES = { lit: WARM, green: [0.2, 0.95, 0.42], candle: [0.62, 0.27, 0.07], screen: [0.42, 0.66, 0.95] };
const dice = seed => { let s = (seed * 7919 + 12345) >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

export const SKIN = { BRICK, CLAP, SHINGLE, PAVER, ASHLAR, BOARDS, SEAM, SETT, GRIT, FORM, LEDGE };       // the patterns, for whoever else builds with a Kit (hobbyTownMesh.js)
// The three parts of a building's mesh, in this order: the rooms behind its windows, the building, and flat glass that stands in for the rooms from far off.
const ROOM = 0, SOLID = 1, FAR = 2;
export class Kit {
  constructor(seed = 1) {
    Object.assign(this, { p: [], n: [], c: [], k: [], s: [], up: [], m: new THREE.Matrix4(), panes: [], lamps: [], hands: [], rand: dice(seed), dry: false, good: 0 });
    this.l = []; this.layer = SOLID; this.rooms = [];                         // l: which part of the mesh a corner is in (finish)
    this.w = []; this.g = [];                                                 // w: how strongly a corner glows with its window; g: 1 glows in its own colour (goods on a shelf), 0 in the window's
  }
  // Work in a frame of its own: moved to (x, y, z), turned by ry, then tipped.
  in(x, y, z, ry, fn, rx = 0, rz = 0) {
    const was = this.m, q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
    this.m = was.clone().multiply(q); fn(this); this.m = was; return this;
  }
  sheltered(fn) { const was = this.dry; this.dry = true; fn(); this.dry = was; }
  // A flat face, its corners anticlockwise as seen. o: tex; uv (a sign's corners); cols (a shade for each corner); lift (snow that rises), w.
  face(pts, color, o = {}) {
    const q = pts.map(a => new THREE.Vector3(...a).applyMatrix4(this.m)), col = Array.isArray(color) ? color : rgb(color);
    N.crossVectors(A.subVectors(q[1], q[0]), B.subVectors(q[2], q[0]));
    if (N.lengthSq() < 1e-14 && q[3]) N.crossVectors(A.subVectors(q[2], q[0]), B.subVectors(q[3], q[0]));
    N.normalize();
    const flat = Math.abs(N.y) > 0.9, tex = o.tex ?? (this.layer === ROOM ? INSIDE : 0), uv = [];
    if (!flat) { T.crossVectors(UP, N).normalize(); B.crossVectors(N, T); }
    for (const v of q) uv.push(flat ? [v.x, v.z] : [v.dot(T), v.dot(B)]);
    const wet = o.snow ?? (!this.dry && N.y > 0.3 ? 1 : 0);
    for (let i = 1; i < q.length - 1; i++) for (const j of [0, i, i + 1]) {
      const v = q[j], sh = o.cols?.[j] ?? 1, [a, b] = o.uv?.[j] ?? uv[j];
      this.p.push(v.x, v.y, v.z); this.n.push(N.x, N.y, N.z); this.k.push(a, b, tex);
      if (Array.isArray(sh)) this.c.push(...sh); else this.c.push(col[0] * sh, col[1] * sh, col[2] * sh);
      this.s.push(wet); this.up.push(o.lift?.[j] ?? this.fade ?? 0); this.w.push(o.ws?.[j] ?? o.w ?? 1); this.g.push(o.own ?? this.good); this.l.push(this.layer);
    }
  }
  // A box from corner to corner. skip: faces nobody sees (l r u d f b); the one on the ground goes by itself.
  box(x0, y0, z0, x1, y1, z1, color, o = {}) {
    const s = o.skip ?? (y0 <= 0.02 ? 'd' : ''), t = { ...o };
    if (!s.includes('f')) this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], color, t);
    if (!s.includes('b')) this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], color, t);
    if (!s.includes('r')) this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], color, t);
    if (!s.includes('l')) this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], color, t);
    if (!s.includes('u')) this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], color, o.top != null ? { ...t, tex: o.top } : t);
    if (!s.includes('d')) this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], color, t);
  }
  // The same by its middle, foot and size.
  put(w, h, d, color, x, y, z, o) { this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, color, o); }
  // Turned on a lathe: rings [radius, height, colour?] from the bottom up; a radius of 0 closes it.
  lathe(rings, n, color, x = 0, y = 0, z = 0, o = {}) {
    const P = (r, h, i) => { const a = (i + (o.turn ?? 0)) * Math.PI * 2 / n; return [x + r * Math.sin(a), y + h, z + r * Math.cos(a)]; };
    for (let j = 0; j < rings.length - 1; j++) {
      const [r0, h0] = rings[j], [r1, h1, c] = rings[j + 1];
      for (let i = 0; i < n; i++) {
        const q = r1 === 0 ? [P(r0, h0, i), P(r0, h0, i + 1), P(0, h1, 0)] : r0 === 0 ? [P(0, h0, 0), P(r1, h1, i + 1), P(r1, h1, i)] : [P(r0, h0, i), P(r0, h0, i + 1), P(r1, h1, i + 1), P(r1, h1, i)];
        this.face(q, c ?? color, o);
      }
    }
  }
  post(r, h, color, x, y, z, n = 8, o) { this.lathe([[r, 0], [r, h], [0, h]], n, color, x, y, z, o); }
  // A straight bar from a to b.
  rod(a, b, r, color, n = 4, o = {}) {
    const d = A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
    const e = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), dd = d.clone(), s = new THREE.Vector3().crossVectors(dd, e).normalize(), t = new THREE.Vector3().crossVectors(s, dd);
    const P = (i, end) => { const w = (i + 0.5) * Math.PI * 2 / n, c = Math.cos(w) * r, q = Math.sin(w) * r; return [0, 1, 2].map(j => a[j] + dd.getComponent(j) * L * end + s.getComponent(j) * c + t.getComponent(j) * q); };
    for (let i = 0; i < n; i++) this.face([P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1)], color, o);
  }
  // A wall of convex shape in x and y given thickness from z0 to z1.
  slab(shape, z0, z1, color, o = {}) {
    this.face(shape.map(([x, y]) => [x, y, z1]), color, o); if (!o.noBack) this.face([...shape].reverse().map(([x, y]) => [x, y, z0]), color, o);
    shape.forEach(([x, y], i) => { const [u, v] = shape[(i + 1) % shape.length]; if (o.edges?.[i] !== 0) this.face([[u, v, z1], [x, y, z1], [x, y, z0], [u, v, z0]], o.edge ?? color, o.edge != null ? {} : o); });
  }
  ball(r, x, y, z, color, o = {}) { this.lathe([[0, -r], [r * 0.86, -r * 0.5], [r * 0.86, r * 0.5], [0, r]], o.n ?? 6, color, x, y, z, { turn: 0.3, ...o }); }
  bloom(...a) { this.fade = -9; this.ball(...a); this.fade = 0; }                                            // a flower: gone once snow lies
  bush(r, x, y, z, color) { this.lathe([[r * 0.6, -r * 0.5], [r, r * 0.05], [r * 0.7, r * 0.6], [0, r * 0.85]], 6, color, x, y, z, { turn: this.rand() }); }
  // Snow that lies on a flat or sloping top: under it and unseen till it falls, then up to `t` deep.
  drift(pts, t = 0.16) {
    const n = pts.length, low = pts.map(([x, y, z]) => [x, y - 0.03, z]);
    this.face(low, SNOW, { lift: pts.map(() => t + 0.03), snow: 0 });
    for (let i = 0; i < n; i++) { const a = low[i], b = low[(i + 1) % n]; this.face([b, a, a, b].map((v, j) => [v[0], v[1] - (j < 2 ? 0.02 : 0), v[2]]), dim(SNOW, 0.93), { lift: [0, 0, t + 0.03, t + 0.03], snow: 0 }); }
  }
  // A name on a board, facing +z, its middle at the frame's origin.
  sign(text, w, h, o = {}) {
    const { bg = 0x2e3a3a, fg = '#f6e7c2', font = 'Georgia, serif', weight = 600, line = true, paint } = o;
    const uv = painted([text, w, h, bg, fg, font, weight, line, o.key].join('|'), w, h, (g, W, H) => {
      const css = '#' + (Array.isArray(bg) ? 0 : bg).toString(16).padStart(6, '0');
      g.fillStyle = css; g.fillRect(-1, -1, W + 2, H + 2);
      if (paint) return paint(g, W, H);
      const rows = String(text).split('\n'), size = H * (rows.length > 1 ? 0.86 / rows.length : line ? 0.56 : 0.72);
      if (line) { g.strokeStyle = fg; g.globalAlpha = 0.55; g.lineWidth = 0.022; g.strokeRect(0.06, 0.06, W - 0.12, H - 0.12); g.globalAlpha = 1; }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${weight} 100px ${font}`;
      rows.forEach((r, i) => { const k = Math.min(size / 100, (W - 0.3) / g.measureText(r).width); g.save(); g.translate(W / 2, H * (i + 0.5) / rows.length + size * 0.05); g.scale(k, k); g.fillText(r, 0, 0); g.restore(); });
    });
    const x = w / 2, y = h / 2, [a, b, c, d] = uv;
    const f = () => this.face([[-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0]], 0xffffff, { tex: SIGN, uv: [[a, c], [b, c], [b, d], [a, d]], snow: 0 });
    if (o.glow) this.lamp(dim(0xffffff, o.glow), f); else f();
  }
  // Everything fn draws glows in this colour once it is night.
  lamp(color, fn, o = {}) { const from = this.p.length / 3; this.sheltered(fn); this.lamps.push({ from, to: this.p.length / 3, color: Array.isArray(color) ? color : rgb(color), day: o.day ?? 0, id: o.id }); }
  // Everything fn draws is one window: what it can be set to is in finish().
  pane(id, at, fn, o = {}) {
    const from = this.p.length / 3, was = this.layer; if (o.room) this.layer = FAR; this.sheltered(fn); this.layer = was;
    const v = new THREE.Vector3(at[0], at[1], at[2]).applyMatrix4(this.m), f = new THREE.Vector3(0, 0, 1).transformDirection(this.m);
    this.panes.push({ id, from, to: this.p.length / 3, x: v.x, y: v.y, z: v.z, w: at[3], h: at[4], face: Math.atan2(f.x, f.z), shop: !!o.shop, when: this.rand(), day: o.day ?? 0, room: o.room });
  }
  // A room behind windows (townRooms.js), only drawn from near by. Each of its lamps, [x, y, z, reach, power], brightens what is round it and faces it, once and for all:
  // lit, the room glows by those numbers. A window or door with `room: id` looks into it, and the room is lit as long as any of them is.
  room(id, lamps, fn) {
    const from = this.p.length / 3, was = [this.layer, this.good], at = lamps.map(([x, y, z, reach, power = 1]) => [new THREE.Vector3(x, y, z).applyMatrix4(this.m), reach, power]);
    this.layer = ROOM; this.good = 1; this.sheltered(() => fn(this)); [this.layer, this.good] = was;
    const to = this.p.length / 3, v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = from; i < to; i++) {
      if (this.g[i] === 1) {                                                   // 2: a light itself, in its own colour (embers, a jukebox)
        v.fromArray(this.p, i * 3); n.fromArray(this.n, i * 3); let k = 0.16;
        for (const [q, reach, power] of at) { A.subVectors(q, v); const d = A.length(); if (d < reach) k += power * (0.3 + 0.7 * Math.max(0, A.dot(n) / (d + 0.01))) * (1 - d / reach) ** 1.5; }
        this.w[i] *= 2 * Math.min(1.25, k);
      }
      for (let j = 0; j < 3; j++) this.c[i * 3 + j] *= 0.5;                     // by day it is darker in there than out in the street
    }
    const mean = [0, 0, 0]; let all = 0;                                        // what it comes to seen from far off: the flat glass there glows like that
    for (let i = from; i < to; i += 3) { v.fromArray(this.p, i * 3); const a = A.fromArray(this.p, i * 3 + 3).sub(v).cross(B.fromArray(this.p, i * 3 + 6).sub(v)).length(); all += a; for (let j = 0; j < 3; j++) mean[j] += a * (this.w[i] + this.w[i + 1] + this.w[i + 2]) / 3 * this.c[i * 3 + j]; }
    this.rooms.push({ id, from, to, when: this.rand(), mean: mean.map(m => m / all) });
  }
  // A big flat face in nu by nv pieces, so that light can pool on it: from a, along to b, and up to d. color may be a function of the piece.
  sheet(a, b, d, nu, nv, color, o) {
    const P = (i, j) => a.map((v, k) => v + (b[k] - v) * i / nu + (d[k] - v) * j / nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) this.face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], typeof color === 'function' ? color(i, j) : color, o);
  }
  // A clock's hand, turned about the frame's origin, pointing up at twelve.
  hand(len, wide, z, slow, color) {
    const from = this.p.length / 3, a = wide / 2, pts = [[-a, -len * 0.2, z], [a, -len * 0.2, z], [a * 0.4, len, z], [-a * 0.4, len, z]];
    this.face(pts, color, { snow: 0 }); this.hands.push({ from, slow, m: this.m.clone(), pts: [0, 1, 2, 0, 2, 3].map(i => pts[i]) });
  }
  clock(r, o = {}) {                                                          // a face on the wall in front of the frame's origin
    const n = o.n ?? 20, ring = (R, z) => Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n; return [R * Math.cos(a), R * Math.sin(a), z]; });
    this.in(0, 0, 0, 0, () => this.lathe([[r * 1.16, 0], [r * 1.16, 0.1], [r * 1.02, 0.14], [r * 1.0, 0.06]], n, o.rim ?? 0x2f3a38), Math.PI / 2);
    this.lamp([0.95, 0.72, 0.4], () => this.face(ring(r * 1.02, 0.06), 0xf7efd8));
    for (let k = 0; k < 12; k++) this.in(0, 0, 0, 0, () => { const w = k % 3 ? 0.045 : 0.085, h = k % 3 ? 0.12 : 0.2; this.face([[-w * r, r * (0.94 - h), 0.07], [w * r * 1, r * (0.94 - h), 0.07], [w * r, r * 0.94, 0.07], [-w * r, r * 0.94, 0.07]], 0x2a2f2e, { snow: 0 }); }, 0, k * Math.PI / 6);
    this.hand(r * 0.55, r * 0.15, 0.085, 12, 0x1f2423); this.hand(r * 0.84, r * 0.1, 0.1, 1, 0x1f2423);
  }

  // A wall from u0 to u1 and y0 to y1 at z = 0, facing +z, with holes cut through it for what is in `open`, each of which is then drawn in its hole.
  wall(u0, y0, u1, y1, color, tex, open = []) {
    const cut = list => [...new Set(list.map(v => +v.toFixed(4)))].sort((a, b) => a - b), rect = o => [o.u - o.w / 2, o.y, o.u + o.w / 2, o.y + o.h];
    const X = cut([u0, u1, ...open.flatMap(o => [rect(o)[0], rect(o)[2]])]), Y = cut([y0, y1, ...open.flatMap(o => [rect(o)[1], rect(o)[3]])]);
    for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < X.length - 1; i++) {
      const x = (X[i] + X[i + 1]) / 2, y = (Y[j] + Y[j + 1]) / 2;
      if (open.some(o => { const [a, b, c, d] = rect(o); return x > a && x < c && y > b && y < d; })) continue;
      this.face([[X[i], Y[j], 0], [X[i + 1], Y[j], 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]], color, { tex });
    }
    for (const o of open) this.in(o.u, o.y, 0, 0, () => (o.draw ? o.draw(this, o) : this.window(o, color, tex)));
  }
  reveal(w, h, d, color, arch) {                                              // the thickness of the wall round a hole, the frame's origin at the middle of its foot
    const a = w / 2, top = arch ? h - a : h;
    this.sheltered(() => {
      this.face([[-a, 0, -d], [-a, 0, 0], [-a, top, 0], [-a, top, -d]].reverse(), dim(color, 0.8)); this.face([[a, 0, -d], [a, 0, 0], [a, top, 0], [a, top, -d]], dim(color, 0.8));
      this.face([[-a, 0, 0], [a, 0, 0], [a, 0, -d], [-a, 0, -d]], color);
      if (!arch) this.face([[-a, h, -d], [a, h, -d], [a, h, 0], [-a, h, 0]], dim(color, 0.6));
    });
  }
  // A window in a hole w by h. frame, sash: colours; mx, my: panes across and up; arch; sill, head: what is under and over it ('stone', 'wood', 'brick', 0);
  // shutters, box (flowers): colours; shelf: books behind it; curtain.
  window(o, wallColor, wallTex) {
    const { w, h, frame = 0xf0ebdf, sash = frame, mx = 2, my = 2, arch = false, d = 0.16, sill = 'wood', head = 'wood', shutters, box, books, stone = 0xd9d2c0, id } = o, a = w / 2, S = 9;
    const arc = (r, i, z) => { const t = i * Math.PI / S; return [r * Math.cos(t), h - a + r * Math.sin(t), z]; };
    if (arch) for (let i = 0; i < S; i++) {                                   // the wall's own corners over the arch, and the arch's underside
      const p = arc(a, i, 0), q = arc(a, i + 1, 0), mid = i < S / 2 - 0.5 ? a : i > S / 2 - 0.5 ? -a : null;
      if (mid == null) this.face([p, [a, h, 0], [-a, h, 0], q].map(v => v), wallColor, { tex: wallTex }); else this.face([p, [mid, h, 0], q], wallColor, { tex: wallTex });
      this.sheltered(() => this.face([[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -d], [p[0], p[1], -d]], dim(frame, 0.7)));
    }
    this.reveal(w, h, books ? d : d, frame, arch);
    const r = this.rand, cur = o.curtain ?? r() < 0.55, blind = !cur && r() < 0.4, cloth = [0xece3cf, 0xd9c6a4, 0xc9d3cf, 0xe3cdbf][r() * 4 | 0];
    this.pane(id ?? `w${this.panes.length}`, [0, h / 2, 0, w, h], () => {
      const D = books ? d + 0.5 : d, sky = rgb(0x7f9fae), low = rgb(0x33454e), glass = (x0, x1, y0, y1, wt = 1) => this.face([[x0, y0, -D], [x1, y0, -D], [x1, y1, -D], [x0, y1, -D]], low, { cols: [y0, y0, y1, y1].map(y => low.map((v, i) => v + (sky[i] - v) * (y / h) ** 1.5)), ws: [y0, y0, y1, y1].map(y => wt * (0.72 + 0.34 * y / h)) });
      if (o.room) return glass(-a, a, 0, h);
      if (books) return this.shelves(w, h, d, D);
      const c = cur ? a * (0.28 + 0.24 * r()) : 0, drop = blind ? h * (0.3 + 0.3 * r()) : 0;
      glass(-a + c, a - c, 0, h - drop);
      if (c) for (const e of [-1, 1]) { const q = [[e * a, 0], [e * (a - c * 0.7), 0], [e * (a - c * 1.25), h], [e * a, h]]; if (e > 0) q.reverse(); this.face(q.map(([x, y]) => [x, y, -D + 0.01]), cloth, { w: 0.55 }); glass(e < 0 ? -a : a - c, e < 0 ? -a + c : a, 0, h); }
      if (drop) this.face([[-a, h - drop, -D], [a, h - drop, -D], [a, h, -D], [-a, h, -D]], cloth, { w: 0.5 });
    }, { day: books ? 0.14 : 0, room: o.room, shop: !!(o.room || books) });
    const bar = (x0, y0, x1, y1, z = -d + 0.035) => this.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], sash, { snow: 0 }), e = 0.055;
    bar(-a, 0, -a + e, h); bar(a - e, 0, a, h); bar(-a, 0, a, e * 1.3); if (!arch) bar(-a, h - e, a, h);
    for (let i = 1; i < mx; i++) bar(-a + w * i / mx - 0.02, 0, -a + w * i / mx + 0.02, h, -d + 0.03);
    for (let i = 1; i < my; i++) { const y = h * i / my, t = my === 2 || i * 2 === my ? 0.035 : 0.02; bar(-a, y - t, a, y + t, -d + 0.03); }
    // round it
    const g = 0.11, z = 0.045, tone = wallTex === BRICK ? stone : frame;
    if (arch) for (let i = 0; i < S; i++) { const R = a + 0.2, p = arc(a, i, z), q = arc(a, i + 1, z), P = arc(R, i, z), Q = arc(R, i + 1, z); this.face([p, P, Q, q], dim(stone, i % 2 ? 1 : 0.94)); this.face([P, arc(R, i, 0), arc(R, i + 1, 0), Q], stone); }
    else if (head === 'brick') { for (let i = 0; i < 7; i++) { const k0 = (i - 3.5) / 3.5, k1 = (i - 2.5) / 3.5, R = a + 0.06; this.face([[k0 * a, h, z], [k1 * a, h, z], [k1 * (R + 0.05), h + 0.3 - 0.05 * k1 * k1, z], [k0 * (R + 0.05), h + 0.3 - 0.05 * k0 * k0, z]], i === 3 ? stone : dim(wallColor, i % 2 ? 1.12 : 0.9), { snow: 0 }); } }
    else if (head) { const H = head === 'stone' ? 0.26 : 0.15; this.box(-a - 0.16, h, 0, a + 0.16, h + H, 0.06, tone, { skip: 'b' }); if (head === 'cap') this.box(-a - 0.22, h + H, 0, a + 0.22, h + H + 0.07, 0.13, tone, { skip: 'b' }); }
    if (!arch && head !== 'brick' && head !== 'stone') for (const s of [-1, 1]) this.box(Math.min(s * a, s * (a + g)), 0, 0, Math.max(s * a, s * (a + g)), h, z, tone, { skip: 'bud' });
    if (sill) this.box(-a - 0.14, -0.13, 0, a + 0.14, 0, 0.13, tone, { skip: 'b' });
    if (shutters != null) for (const s of [-1, 1]) { const x = s * (a + g + a * 0.5 + 0.02); this.box(x - a * 0.48, -0.02, 0, x + a * 0.48, h + 0.02, 0.06, shutters, { skip: 'bd' }); for (const [y0, y1] of [[0.08, h / 2 - 0.05], [h / 2 + 0.05, h - 0.08]]) this.face([[x - a * 0.34, y0, 0.066], [x + a * 0.34, y0, 0.066], [x + a * 0.34, y1, 0.066], [x - a * 0.34, y1, 0.066]], dim(shutters, 0.72)); }
    if (box != null) { this.box(-a, -0.36, 0.02, a, -0.12, 0.28, box, { skip: 'b' }); const m = Math.max(3, Math.round(w / 0.24)); for (let i = 0; i < m; i++) { const x = -a + (i + 0.5) * w / m; this.bush(0.14, x, -0.06, 0.16, 0x4f7a3c); this.bloom(0.055, x + 0.04, 0.06, 0.22, FLOWERS[(i + (o.pick ?? 0)) % 4], { n: 4 }); } }
  }
  // Rows of books against the back of a window, seen past the frame.
  shelves(w, h, d, D) {
    const a = w / 2, was = this.good, r = this.rand, SPINES = [0x8c3b2e, 0x2f5d62, 0xc99a3a, 0x3d5a3c, 0x6a4a7a, 0xd9c6a4, 0x35507a, 0xb0683a]; this.good = 1;
    this.face([[-a, 0, -D], [a, 0, -D], [a, h, -D], [-a, h, -D]], 0x6e4d33, { w: 0.55 });
    for (const s of [-1, 1]) { const q = [[s * a, 0, -D], [s * a, 0, -d], [s * a, h, -d], [s * a, h, -D]]; this.face(s > 0 ? q : q.reverse(), 0xcdb48c, { w: 0.7 }); }
    this.face([[-a, 0, -d], [a, 0, -d], [a, 0, -D], [-a, 0, -D]], 0x9a7448); this.face([[-a, h, -D], [a, h, -D], [a, h, -d], [-a, h, -d]], 0xe6d6b4, { w: 0.9 });
    const n = Math.round(h / 0.52);
    for (let j = 0; j < n; j++) {
      const y = 0.06 + j * (h - 0.1) / n; this.box(-a, y - 0.05, -D, a, y, -D + 0.26, 0x9a7448, { skip: 'bdlr' });
      for (let x = -a + 0.03; x < a - 0.12;) { const t = Math.min(a - x, 0.12 + 0.2 * r()), tall = 0.26 + 0.14 * r(); if (r() > 0.14) this.face([[x, y, -D + 0.2], [x + t - 0.015, y, -D + 0.2], [x + t - 0.015, y + tall, -D + 0.2], [x, y + tall, -D + 0.2]], SPINES[r() * 8 | 0], { w: 0.9 }); x += t; }
    }
    this.good = was;
  }

  // The corners put in the order of their parts, and every run of them that is written to later found again. Returns how many are in each.
  arrange() {
    const n = this.l.length, count = [0, 0, 0]; for (const l of this.l) count[l]++;
    if (count[SOLID] === n) return count;
    const next = [0, count[0], count[0] + count[1]], to = this.l.map(l => next[l]++);
    for (const [name, k] of [['p', 3], ['n', 3], ['c', 3], ['k', 3], ['s', 1], ['up', 1], ['w', 1], ['g', 1]]) { const was = this[name], now = new Array(was.length); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) now[to[i] * k + j] = was[i * k + j]; this[name] = now; }
    for (const q of [...this.panes, ...this.lamps, ...this.rooms, ...this.hands]) { const a = to[q.from] ?? 0; if (q.to !== undefined) q.to = a + q.to - q.from; q.from = a; }
    return count;
  }
  finish(o = {}) {
    const parts = this.arrange(), geo = new THREE.BufferGeometry(), f = a => new THREE.BufferAttribute(new Float32Array(a), 3), n = this.p.length / 3;
    const pos = f(this.p), col = f(this.c), shine = f(new Array(n * 3).fill(0)), base = new Float32Array(this.c), y0 = new Float32Array(n), snowy = [], rise = [];
    for (let i = 0; i < n; i++) { y0[i] = this.p[i * 3 + 1]; if (this.up[i]) rise.push(i); else if (this.s[i]) snowy.push(i); }
    geo.setAttribute('position', pos).setAttribute('normal', f(this.n)).setAttribute('color', col).setAttribute('skin', f(this.k)).setAttribute('shine', shine);
    geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.3;
    if (!SHEET.map.value) painted('blank', 0.1, 0.1, () => {});
    const mesh = new THREE.Mesh(geo, material(o.ground)); mesh.castShadow = !o.ground; mesh.receiveShadow = true;
    // One draw call at any distance: the rooms and the building from near by (as the lens sees it), the building and its flat glass from far off, the building alone for its shadow.
    if (parts[ROOM]) {
      const at = new THREE.Vector3(), eye = new THREE.Vector3();
      mesh.onBeforeRender = (r, scene, camera) => { const near = at.setFromMatrixPosition(mesh.matrixWorld).distanceTo(eye.setFromMatrixPosition(camera.matrixWorld)) < 42 * camera.projectionMatrix.elements[5]; if (near) geo.setDrawRange(0, parts[ROOM] + parts[SOLID]); else geo.setDrawRange(parts[ROOM], parts[SOLID] + parts[FAR]); };
      mesh.onBeforeShadow = () => geo.setDrawRange(parts[ROOM], parts[SOLID]);
    }
    const { w, g, s } = this, amount = { dark: 0 }, moving = new Set(), u = {}; let dark = 0;
    // A window glows in the colour it is set to, more toward the top; what is on show in it glows in its own colours.
    const light = (q, tint, k) => {
      for (let i = q.from; i < q.to; i++) for (let j = 0; j < 3; j++) shine.array[i * 3 + j] = k * w[i] * (g[i] ? base[i * 3 + j] * (0.35 + 1.5 * tint[j]) : tint[j]);
      shine.needsUpdate = true;
    };
    const evening = q => { const k = Math.min(1, Math.max(0, (dark - 0.25) / 0.35)); return q.shop ? Math.max(q.day, k) : q.when < 0.68 ? Math.max(q.day, Math.min(1, Math.max(0, k * 1.6 - q.when))) : q.day; };
    // What a window gives out, for the light it lays on the street (ownBuildings.js).
    const says = (it, tint, k) => { it.tint = tint; it.on = k; group.userData.told = (group.userData.told ?? 0) + 1; };
    // A room goes by the last of its windows to be lit, and so do its other windows; it is dark when all of them are.
    const settle = R => {
      R.due = false; moving.delete(R);
      const on = R.windows.filter(i => i.mode !== 'dark').sort((a, b) => a.turn - b.turn).at(-1), mode = on?.mode ?? 'dark', [tint, k] = mode === 'auto' ? [WARM, 0.85 * Math.max(...R.panes.map(evening))] : [MODES[mode] ?? WARM, mode === 'dark' ? 0 : 0.9];
      for (const it of R.windows) says(it, tint, k);
      light(R, tint, k); const far = R.mean.map((m, j) => 1.3 * m * (0.35 + 1.5 * tint[j])); for (const q of R.panes) light(q, far, k);
      if (mode === 'candle' || mode === 'screen') { R.mode = mode; moving.add(R); }
    };
    const rooms = Object.fromEntries(this.rooms.map(R => [R.id, Object.assign(R, { windows: [], panes: [] })])); let turn = 0;
    const windows = this.panes.map(q => {
      const R = rooms[q.room]; R?.panes.push(q);
      if (R) { const it = { id: q.id, x: q.x, y: q.y, z: q.z, w: q.w, h: q.h, face: q.face, shop: q.shop, room: q.room, mode: 'auto', turn: 0, set(mode) { it.mode = mode; it.turn = ++turn; if (!R.due) { R.due = true; queueMicrotask(() => settle(R)); } } }; R.windows.push(it); return it; }   // once, however many are set at a time
      const it = { id: q.id, x: q.x, y: q.y, z: q.z, w: q.w, h: q.h, face: q.face, shop: q.shop, mode: 'auto', set(mode) {
        it.mode = mode; moving.delete(q);
        const [tint, k] = mode === 'auto' ? [WARM, 0.85 * evening(q)] : [MODES[mode] ?? WARM, amount[mode] ?? 0.9]; light(q, tint, k); says(it, tint, k);
        if (mode === 'candle' || mode === 'screen') { q.mode = mode; moving.add(q); }
      } };
      if (q.day) light(q, WARM, 0.85 * q.day);
      return it;
    });
    Object.assign(u, { windows, glow: this.lamps.length,
      snow(k) {
        for (const i of snowy) for (let j = 0; j < 3; j++) { const b = base[i * 3 + j]; col.array[i * 3 + j] = b + (SNOW[j] - b) * Math.min(1, k * 1.3) * s[i]; }
        for (const i of rise) pos.array[i * 3 + 1] = y0[i] + (up[i] < 0 ? (k > 0.12 ? up[i] : 0) : k * up[i]);
        col.needsUpdate = pos.needsUpdate = true;
      },
      night(k) {
        dark = k; const on = Math.min(1, Math.max(0, (k - 0.2) / 0.35));
        for (const q of lamps) if (!q.off) for (let i = q.from; i < q.to; i++) for (let j = 0; j < 3; j++) shine.array[i * 3 + j] = q.color[j] * Math.max(q.day, on);
        shine.needsUpdate = true;
        for (const R of Object.values(rooms)) if (R.windows.some(i => i.mode === 'auto')) settle(R);
        windows.forEach((it, i) => { if (it.mode === 'auto' && !it.room) { const k = 0.85 * evening(panes[i]); light(panes[i], WARM, k); says(it, WARM, k); } });
      },
      tick(t) { TIME.value = t % 1000; for (const q of moving) light(q, MODES[q.mode], q.mode === 'candle' ? 0.6 + 0.2 * Math.sin(t * 9 + q.when * 40) + 0.16 * Math.sin(t * 23.7 + q.when * 90) : 0.62 + 0.16 * Math.sin(Math.floor(t * 3 + q.when * 9) * 12.99) + 0.05 * Math.sin(t * 17)); },
    });
    const { up, lamps, panes, hands } = this;
    if (hands.length) {
      const v = new THREE.Vector3();
      u.time = hours => { for (const q of hands) { const a = -(hours / q.slow) * Math.PI * 2, c = Math.cos(a), e = Math.sin(a); q.pts.forEach(([x, y, z], i) => { v.set(x * c - y * e, x * e + y * c, z).applyMatrix4(q.m); pos.setXYZ(q.from + i, v.x, v.y, v.z); }); } pos.needsUpdate = true; };
      u.time(10.17);
    }
    const group = new THREE.Group(); group.add(mesh); Object.assign(group.userData, u, o.hours);
    return group;
  }
}

// ---- Things ----------------------------------------------------------------------------------------------------------------------------
const FLOWERS = [0xd9604c, 0xe8b64a, 0xf2efe6, 0xb36aa8], IRON = 0x2e3a3a, WOOD = 0x7a5638, OAK = 0x9a7448, STONE = 0xcfc8b6, GRANITE = 0xa9a79f, WHITE = 0xf2efe6, CREAM = 0xf3ead6, GLASS = 0x5f7f90, BRASS = 0xc9a24a, LEAF = 0x4f7a3c;
const things = {
  // A bike side on, its front wheel toward +x, standing on its tyres.
  bike(K, color, o = {}) {
    const R = 0.33, W = [[-0.52, R], [0.52, R]], n = o.n ?? 12, tyre = o.tyre ?? 0x2a2724;
    for (const [x, y] of W) for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n, b = (i + 1) * Math.PI * 2 / n, P = (r, t, z) => [x + r * Math.cos(t), y + r * Math.sin(t), z];
      for (const [r0, r1, c] of [[R - 0.045, R, tyre], [R - 0.062, R - 0.045, 0xc9ccc8]]) { K.face([P(r0, a, 0.02), P(r1, a, 0.02), P(r1, b, 0.02), P(r0, b, 0.02)], c, { snow: 0 }); K.face([P(r0, b, -0.02), P(r1, b, -0.02), P(r1, a, -0.02), P(r0, a, -0.02)], c, { snow: 0 }); }
      K.face([P(R, a, 0.02), P(R, a, -0.02), P(R, b, -0.02), P(R, b, 0.02)], tyre);
      if (i % 3 === 0 && !o.plain) K.rod([x, y, 0], P(R - 0.05, a, 0), 0.006, 0xaab0b0, 3);
    }
    const bb = [-0.08, 0.28, 0], seat = [-0.22, 0.78, 0], head = [0.36, 0.8, 0], low = [0.39, 0.68, 0], hub = [-0.52, R, 0], fr = [0.52, R, 0], r = 0.018, q = { snow: 0 };
    for (const [a, b] of [[bb, seat], [seat, head], [bb, low], [head, low], [bb, hub], [seat, hub], [low, fr]]) K.rod(a, b, r, color, 4, q);
    K.rod(seat, [-0.25, 0.9, 0], 0.012, 0xc9ccc8, 3, q); K.box(-0.37, 0.89, -0.06, -0.14, 0.94, 0.06, o.saddle ?? 0x4a3322);
    K.rod(head, [0.34, 0.95, 0], 0.014, 0xc9ccc8, 3, q); K.rod([0.34, 0.95, -0.26], [0.34, 0.95, 0.26], 0.014, 0xc9ccc8, 4); for (const s of [-1, 1]) K.rod([0.34, 0.95, s * 0.25], [0.2, 0.93, s * 0.28], 0.018, 0x4a3322, 4);
    K.lathe([[0.09, 0], [0.09, 0.012], [0, 0.012]], 8, 0x9aa0a0, 0, 0, 0, q);
    K.rod([-0.08, 0.28, 0.05], [0.03, 0.16, 0.06], 0.012, 0x9aa0a0, 3, q); K.box(-0.02, 0.14, 0.05, 0.1, 0.17, 0.14, 0x33363a);
    if (o.basket) { K.box(0.42, 0.72, -0.16, 0.72, 0.94, 0.16, 0xb08a54, { skip: 'u' }); K.box(0.45, 0.8, -0.13, 0.69, 0.9, 0.13, 0x7a5a34); }
  },
  frame(K, color, { n = 4, fork = true, w = 0.018 } = {}) {                    // a frame with nothing on it, the middle of it at the origin, its head toward +x
    const y = -0.55, bb = [-0.08, 0.28 + y, 0], seat = [-0.24, 0.84 + y, 0], head = [0.36, 0.82 + y, 0], low = [0.4, 0.68 + y, 0], q = { snow: 0 };
    for (const [a, b] of [[bb, seat], [[-0.225, 0.79 + y, 0], [0.365, 0.79 + y, 0]], [bb, low], [head, low]]) K.rod(a, b, w, color, n, q);
    for (const s of [-1, 1]) { const hub = [-0.52, 0.33 + y, s * 0.06]; K.rod([-0.08, 0.28 + y, s * 0.03], hub, w * 0.6, color, 3, q); K.rod([-0.225, 0.79 + y, s * 0.02], hub, w * 0.5, color, 3, q); if (fork) K.rod([0.4, 0.68 + y, s * 0.045], [0.53, 0.33 + y, s * 0.05], w * 0.7, color, 3, q); }
  },
  wheel(K, R = 0.33, tyre = 0x2a2724) {                                       // hung on a wall, facing +z
    const n = 14, P = (r, t) => [r * Math.cos(t), r * Math.sin(t), 0.03];
    for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, b = (i + 1) * Math.PI * 2 / n; K.face([P(R - 0.05, a), P(R, a), P(R, b), P(R - 0.05, b)], tyre, { snow: 0 }); K.face([P(R - 0.075, a), P(R - 0.05, a), P(R - 0.05, b), P(R - 0.075, b)], 0xc9ccc8, { snow: 0 }); if (i % 2) K.face([P(0.02, a), P(R - 0.07, a + 0.015), P(R - 0.07, a + 0.05)], 0xb9bdbb, { snow: 0 }); }
    K.face(Array.from({ length: 6 }, (_, i) => P(0.045, i * Math.PI / 3)), 0x9aa0a0, { snow: 0 });
  },
  crate(K, x, y, z, fruit, o = {}) {                                          // tipped toward the pavement, heaped
    K.in(x, y, z, 0, () => { K.box(-0.3, 0, -0.22, 0.3, 0.2, 0.22, 0xb08a54, { skip: 'u' }); K.face([[-0.28, 0.15, 0.2], [0.28, 0.15, 0.2], [0.28, 0.15, -0.2], [-0.28, 0.15, -0.2]], dim(fruit, 0.6)); for (let i = 0; i < 9; i++) K.ball(0.075, -0.2 + (i % 3) * 0.2, 0.19 + 0.02 * (i % 2), -0.13 + (i / 3 | 0) * 0.13, fruit, { n: 5 }); }, o.tip ?? 0.35);
  },
  table(K, x, z, color = 0xf2efe6) { K.lathe([[0.36, 0.7], [0.36, 0.74], [0, 0.74]], 10, color, x, 0, z); K.post(0.03, 0.7, IRON, x, 0, z, 5); K.lathe([[0.2, 0], [0.18, 0.03], [0, 0.04]], 8, IRON, x, 0, z); },
  chair(K, x, z, ry, color) { K.in(x, 0, z, ry, () => { K.box(-0.2, 0.43, -0.2, 0.2, 0.47, 0.2, color); K.box(-0.2, 0.62, -0.21, 0.2, 0.84, -0.18, color); for (const a of [-1, 1]) for (const b of [-1, 1]) K.rod([a * 0.17, 0.44, b * 0.17], [a * 0.21, 0, b * 0.21], 0.014, IRON, 3); for (const a of [-1, 1]) K.rod([a * 0.17, 0.45, -0.18], [a * 0.18, 0.84, -0.2], 0.014, IRON, 3); }); },
  tub(K, x, z, n = 0) { K.lathe([[0.27, 0], [0.34, 0.42], [0.3, 0.42], [0.28, 0.36], [0, 0.36]], 9, 0x8a6238, x, 0, z); K.bush(0.32, x, 0.5, z, LEAF); for (let i = 0; i < 7; i++) K.bloom(0.07, x + Math.sin(i * 2.4) * 0.24, 0.68 - 0.018 * i, z + Math.cos(i * 2.4) * 0.24, FLOWERS[(n + (i & 1)) % 4], { n: 4 }); },
  box_tree(K, x, z) { K.lathe([[0.2, 0], [0.24, 0.36], [0.2, 0.36], [0, 0.34]], 8, 0x4a4f52, x, 0, z); K.post(0.03, 0.4, WOOD, x, 0.34, z, 4); K.bush(0.33, x, 1.0, z, 0x3d6a35); },
  pole(K, x, y, z, h = 1.5, k = 0.15) {                                       // a barber's: a striped glass that turns, between two caps, a globe on top
    K.lathe([[k * 0.7, -0.16], [k * 1.35, -0.1], [k * 1.35, 0], [0, 0]], 10, 0xd8dcda, x, y, z); const P = (i, v) => { const a = i * Math.PI / 5; return [x + k * Math.sin(a), y + v, z + k * Math.cos(a)]; };
    K.lamp([0.8, 0.8, 0.8], () => { for (let i = 0; i < 10; i++) K.face([P(i, 0), P(i + 1, 0), P(i + 1, h), P(i, h)], WHITE, { tex: POLE, uv: [[i / 10, 0], [(i + 1) / 10, 0], [(i + 1) / 10, h], [i / 10, h]] }); });
    K.lathe([[k * 1.35, h], [k * 1.35, h + 0.1], [k * 0.8, h + 0.16]], 10, 0xd8dcda, x, y, z); K.lamp([1, 0.85, 0.62], () => K.ball(k * 1.15, x, y + h + 0.3, z, 0xf7efdc, { n: 8 }));
  },
  board(K, x, z, ry, text, bg = 0x26302e) { K.in(x, 0, z, ry, () => { for (const s of [1, -1]) K.in(0, 0, s * 0.18, s > 0 ? 0 : Math.PI, () => { K.box(-0.32, 0.06, -0.02, 0.32, 0.92, 0.01, WOOD); K.in(0, 0.5, 0.016, 0, () => K.sign(text, 0.54, 0.72, { bg, line: false, font: '"Comic Sans MS", "Chalkboard SE", Georgia, serif', weight: 500 })); }, -0.17); }); },
  lantern(K, x, y, z, s = 1) { K.lathe([[0.05 * s, 0.4 * s], [0.13 * s, 0.33 * s], [0.12 * s, 0.3 * s]].reverse(), 6, IRON, x, y, z); K.lamp([1, 0.66, 0.3], () => K.lathe([[0.07 * s, 0.02 * s], [0.105 * s, 0.3 * s]], 6, 0xf6e3b4, x, y, z)); K.lathe([[0, 0], [0.09 * s, 0.02 * s]], 6, IRON, x, y, z); },
  lamp_arm(K, x, y, z, out = 0.55) {                                          // a shade on a bent arm over a sign, from the wall at z
    K.rod([x, y, z], [x, y + 0.28, z + out * 0.4], 0.018, IRON, 4); K.rod([x, y + 0.28, z + out * 0.4], [x, y + 0.2, z + out], 0.018, IRON, 4);
    K.lathe([[0.16, 0], [0.05, 0.14], [0, 0.16]], 8, IRON, x, y + 0.06, z + out); K.lamp([1, 0.72, 0.36], () => K.face(Array.from({ length: 6 }, (_, i) => [x + 0.13 * Math.cos(-i * Math.PI / 3), y + 0.07, z + out + 0.13 * Math.sin(-i * Math.PI / 3)]).reverse(), 0xf6e3b4));
  },
  pipe(K, x, y0, y1, z) { K.box(x - 0.05, y0 + 0.15, z, x + 0.05, y1, z + 0.09, 0x6a6f6c, { skip: 'b' }); K.box(x - 0.05, y0 + 0.05, z, x + 0.05, y0 + 0.16, z + 0.24, 0x6a6f6c); for (const k of [0.3, 0.7]) K.box(x - 0.08, y0 + (y1 - y0) * k, z, x + 0.08, y0 + (y1 - y0) * k + 0.05, z + 0.1, 0x575c59, { skip: 'b' }); },
  chimney(K, x, z, y0, y1, w = 0.7, d = 0.7, color = 0x8f4b3b) { K.box(x - w / 2, y0, z - d / 2, x + w / 2, y1 - 0.24, z + d / 2, color, { tex: BRICK, skip: 'd' }); K.box(x - w / 2 - 0.07, y1 - 0.24, z - d / 2 - 0.07, x + w / 2 + 0.07, y1 - 0.08, z + d / 2 + 0.07, STONE); for (const e of w > 0.8 ? [-0.2, 0.2] : [0]) K.lathe([[0.13, 0], [0.1, 0.34], [0, 0.3]], 7, 0xb0603f, x + e, y1 - 0.08, z); },
};
Object.assign(Kit.prototype, { things, TORCH });                                                // townRooms.js furnishes its rooms with them
// A hanging sign's shape, cut out and painted, on an iron arm: seen from up and down the street.
const ICONS = {
  bikes: K => things.wheel(K, 0.42, 0xc0392b), coop: K => { K.in(-0.12, -0.05, 0, 0, () => things.wheel(K, 0.3, 0x35543a)); K.in(0.2, 0.12, 0.02, 0, () => things.wheel(K, 0.2, BRASS)); },
  cafe: K => { K.slab([[-0.24, -0.26], [0.2, -0.26], [0.28, 0.12], [-0.32, 0.12]], -0.05, 0.05, CREAM); K.slab([[0.24, -0.14], [0.42, -0.06], [0.42, 0.06], [0.27, 0.06]], -0.03, 0.03, CREAM); K.box(-0.42, -0.34, -0.06, 0.4, -0.27, 0.06, 0x8c3b2e); for (const x of [-0.14, 0.04]) K.slab([[x, 0.18], [x + 0.06, 0.18], [x + 0.12, 0.4], [x + 0.05, 0.42]], -0.02, 0.02, WHITE); },
  store: K => { K.slab([[-0.32, -0.3], [0.32, -0.3], [0.4, 0.06], [-0.4, 0.06]], -0.1, 0.1, 0xb08a54); K.box(-0.42, 0.06, -0.12, 0.42, 0.13, 0.12, OAK); for (let i = 0; i < 5; i++) K.ball(0.12, -0.28 + i * 0.14, 0.2 + (i % 2) * 0.05, 0, [0xc0392b, 0x6b9a4a, 0xe8a33a][i % 3], { n: 6 }); },
  post: K => { K.box(-0.42, -0.27, -0.04, 0.42, 0.27, 0.04, CREAM); for (const s of [1, -1]) K.in(0, 0, s * 0.045, s > 0 ? 0 : Math.PI, () => { K.face([[-0.42, 0.27, 0], [0, -0.06, 0], [0.42, 0.27, 0]], 0xdcccae); K.face([[0, -0.09, 0.004], [0.05, 0.0, 0.004], [-0.05, 0.0, 0.004]], 0xc0392b); }); },
  bar: K => { K.lathe([[0.24, -0.32], [0.22, 0.14]], 8, 0xd99a3a); K.lathe([[0.27, 0.12], [0.29, 0.24], [0.2, 0.34], [0, 0.36]], 8, WHITE); K.slab([[0.22, -0.2], [0.42, -0.2], [0.42, 0.08], [0.22, 0.08]], -0.03, 0.03, 0xb9b4a4); },
  inn: K => { const n = 9, P = (r, i, dx) => { const a = -0.5 + (i / n) * Math.PI * 1.32 + 0.9; return [dx + r * Math.cos(a), r * Math.sin(a)]; }; for (let i = 0; i < n; i++) K.slab([P(0.38, i, 0), P(0.38, i + 1, 0), P(0.3, i + 1, 0.12), P(0.3, i, 0.12)], -0.04, 0.04, 0xf2c94a); K.box(-0.02, -0.42, -0.04, 0.4, -0.34, 0.04, WHITE); },
  hardware: K => { K.in(0, 0, 0, 0, () => { K.box(-0.045, -0.42, -0.045, 0.045, 0.2, 0.045, 0xb98a4a, { skip: '' }); K.box(-0.24, 0.18, -0.08, 0.17, 0.36, 0.08, 0x5a6266, { skip: '' }); K.slab([[0.17, 0.2], [0.36, 0.3], [0.17, 0.35]], -0.07, 0.07, 0x5a6266); }, 0, -0.35); },
  books: K => { [[0.42, 0.13, 0xb8402f, 0], [0.36, 0.11, 0xe8b64a, 0.03], [0.4, 0.14, 0x2f7f8c, -0.03]].reduce((y, [w, h, c, x]) => { K.box(x - w, y, -0.13, x + w, y + h, 0.13, c, { skip: '' }); K.box(x - w + 0.05, y + 0.025, -0.135, x + w + 0.005, y + h - 0.025, 0.135, CREAM, { skip: 'ud' }); return y + h; }, -0.28); },
  records: K => K.in(0, 0, 0, 0, () => disc(K, 0.44), 0),
  barber: K => { for (const s of [-1, 1]) K.in(0, -0.08, 0.02 * s, 0, () => { K.slab([[-0.035, 0], [0.035, 0], [0.01, 0.5], [-0.03, 0.46]], -0.015, 0.015, 0xc9ced0); K.rod([0, 0, 0], [0.06, -0.2, 0], 0.025, 0xb3282e, 4); for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3.5, b = a + Math.PI / 3.5; K.rod([0.08 + 0.1 * Math.cos(a), -0.28 + 0.1 * Math.sin(a), 0], [0.08 + 0.1 * Math.cos(b), -0.28 + 0.1 * Math.sin(b), 0], 0.02, 0xb3282e, 3); } }, 0, s * 0.42); },
  bakery: K => { const t = 0.075; K.slab([[-0.4, -0.16], [0.4, -0.16], [0.46, 0.02], [0.34, 0.2], [-0.34, 0.2], [-0.46, 0.02]], -0.14, 0.14, 0xc98a45); for (const x of [-0.26, 0, 0.26]) K.slab([[x - t, -0.02], [x, -0.04], [x + t + 0.06, 0.15], [x, 0.17]], -0.155, 0.155, 0xf0d9a8); },
};
// A record, facing both ways.
function disc(K, R, label = 0xe0442e, n = 18) {
  for (const s of [0, Math.PI]) K.in(0, 0, 0, s, () => { const ring = (a, b, c, z) => { for (let i = 0; i < n; i++) { const p = i * 2 * Math.PI / n, q = p + 2 * Math.PI / n; K.face([[a * Math.cos(p), a * Math.sin(p), z], [b * Math.cos(p), b * Math.sin(p), z], [b * Math.cos(q), b * Math.sin(q), z], [a * Math.cos(q), a * Math.sin(q), z]], dim(c, 1 + 0.9 * Math.max(0, Math.cos(2 * p - 1.2)) ** 6), { snow: 0 }); } }, round = (a, c, z, m) => K.face(Array.from({ length: m }, (_, i) => [a * Math.cos(i * 2 * Math.PI / m), a * Math.sin(i * 2 * Math.PI / m), z]), c, { snow: 0 }); ring(R * 0.36, R * 0.68, 0x1c1b20, 0.04); ring(R * 0.68, R, 0x2a2930, 0.04); round(R * 0.37, label, 0.045, 12); round(R * 0.2, CREAM, 0.05, 8); round(R * 0.05, 0x1c1b20, 0.055, 5); });
}
function hanging(K, icon, x, y, z, arm = 1.15) {
  K.rod([x, y, z], [x, y, z + arm], 0.025, IRON, 4); K.rod([x, y - 0.5, z], [x, y - 0.03, z + arm * 0.55], 0.015, IRON, 3); K.ball(0.05, x, y, z + arm, BRASS, { n: 5 });
  for (const e of [-0.2, 0.2]) K.rod([x, y, z + arm * 0.56 + e], [x, y - 0.18, z + arm * 0.56 + e], 0.01, IRON, 3);
  K.in(x, y - 0.6, z + arm * 0.56, Math.PI / 2, () => { ICONS[icon](K); if (icon === 'bikes' || icon === 'coop') K.in(0, 0, 0, Math.PI, () => ICONS[icon](K)); });
}
// What is on show in a shop's window: w across, h high and D deep, the frame's origin at the middle of its floor by the glass.
const SHOW = {
  bikes(K, w, h, D, e) {
    K.box(-w * 0.44, 0, -D * 0.82, w * 0.44, 0.12, -D * 0.2, 0xe9e2d0); K.in(0, 0.12, -D * 0.5, e > 0 ? 0 : Math.PI, () => things.bike(K, e > 0 ? 0xd2542e : 0x2f7f8c, { saddle: 0xb0683a }));
    for (const x of [-w * 0.3, 0, w * 0.3]) K.in(x, h - 0.45, -D, 0, () => things.wheel(K, 0.31, x ? 0x2a2724 : 0xb98a55));
  },
  coop(K, w, h, D, e) {
    K.in(-0.1, 0, -D * 0.4, e > 0 ? 0 : Math.PI, () => things.bike(K, e > 0 ? 0x6b8f4a : 0xc99a3a, { basket: true }));
    K.box(-w / 2 + 0.1, h * 0.52, -D, w / 2 - 0.1, h - 0.1, -D + 0.02, 0xb98a55); for (let i = 0; i < 8; i++) K.box(-w / 2 + 0.25 + i * (w - 0.6) / 8, h * 0.62 + 0.08 * (i % 3), -D + 0.02, -w / 2 + 0.32 + i * (w - 0.6) / 8, h * 0.62 + 0.4, -D + 0.05, [0xc0392b, 0x8a9296, 0x2f5d62][i % 3]);
    things.crate(K, w / 2 - 0.4, 0, -D * 0.35, 0x8a9296, { tip: 0 });
  },
  cafe(K, w, h, D, e) {
    if (e > 0) { K.box(-w / 2, 0, -D, w / 2, 0.55, -D + 0.42, WOOD); K.box(-0.5, 0.55, -D + 0.05, 0.35, 0.98, -D + 0.4, 0xb8bcbc); K.box(-0.42, 0.66, -D + 0.4, 0.27, 0.72, -D + 0.46, 0x3a3f40); for (let i = 0; i < 4; i++) K.lathe([[0.05, 0], [0.065, 0.1]], 6, WHITE, -0.35 + i * 0.2, 0.98, -D + 0.22); K.lathe([[0.17, 0.02], [0.17, 0.16], [0.1, 0.27], [0, 0.3]], 8, 0xdde8e6, w / 2 - 0.5, 0.55, -D + 0.2); }
    else { K.in(0, -0.05, -D * 0.5, 0, () => { things.table(K, 0, 0, OAK); things.chair(K, -0.6, 0, Math.PI / 2, 0x8c3b2e); things.chair(K, 0.6, 0, -Math.PI / 2, 0x8c3b2e); }); K.lathe([[0.045, 0], [0.06, 0.09]], 6, WHITE, 0.12, 0.7, -D * 0.5); }
    for (const x of [-w * 0.28, w * 0.28]) { K.rod([x, h, -D * 0.5], [x, h - 0.4, -D * 0.5], 0.008, IRON, 3); K.lathe([[0.17, 0], [0.05, 0.15], [0, 0.17]], 8, 0xe0a030, x, h - 0.56, -D * 0.5, { w: 1.6 }); }
  },
  store(K, w, h, D, e) {
    const tins = [0xc0392b, 0xe8b64a, 0x2f7f8c, 0x6b9a4a, 0xf2efe6];
    for (let j = 0; j < 3; j++) { K.box(-w / 2, 0.42 + j * 0.44, -D, w / 2, 0.46 + j * 0.44, -D + 0.3, OAK); for (let x = -w / 2 + 0.12, i = j; x < w / 2 - 0.1; x += 0.2, i++) K.box(x - 0.07, 0.46 + j * 0.44, -D + 0.05, x + 0.07, 0.62 + j * 0.44 + 0.08 * (i % 3), -D + 0.2, tins[(i >> 1) % 5], { skip: 'dblr' }); }
    if (e > 0) for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j; i++) K.lathe([[0.1, 0], [0.1, 0.2], [0, 0.2]], 6, j % 2 ? WHITE : 0xc0392b, (i - (4 - j) / 2) * 0.22, j * 0.2, -0.3);
    else for (let i = 0; i < 3; i++) things.crate(K, (i - 1) * 0.72, 0.02, -0.36, [0xc0392b, 0xe08a35, 0x7fae55][i]);
  },
  post(K, w, h, D, e) {
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const x = -w / 2 + 0.15 + i * (w - 0.3) / 8, y = 0.75 + j * 0.24; K.face([[x, y, -D + 0.03], [x + (w - 0.3) / 8 - 0.04, y, -D + 0.03], [x + (w - 0.3) / 8 - 0.04, y + 0.2, -D + 0.03], [x, y + 0.2, -D + 0.03]], 0x4a3322); if ((i * 7 + j * 3) % 4) K.face([[x + 0.03, y, -D + 0.05], [x + 0.2, y, -D + 0.05], [x + 0.2, y + 0.13, -D + 0.05], [x + 0.03, y + 0.13, -D + 0.05]], (i + j) % 3 ? WHITE : 0xc9d8e0); }
    K.box(-w / 2, 0, -D, w / 2, 0.62, -D + 0.3, WOOD);
    for (const [x, s, c] of e > 0 ? [[-0.8, 0.5, 0xb98a55], [-0.1, 0.36, 0xa87a48], [0.6, 0.6, 0xc49a62]] : [[-0.6, 0.62, 0xb98a55], [0.5, 0.44, 0xc49a62]]) { K.box(x - s / 2, 0, -0.62, x + s / 2, s * 0.66, -0.2, c); K.box(x - 0.03, 0, -0.63, x + 0.03, s * 0.66 + 0.01, -0.19, 0xe9e0c8); if (s < 0.5) K.box(x - 0.18, s * 0.66, -0.55, x + 0.12, s * 0.66 + 0.2, -0.28, 0xd8b98a); }
  },
  bar(K, w, h, D) {
    for (let j = 0; j < 3; j++) { K.box(-w / 2, 0.5 + j * 0.46, -D, w / 2, 0.54 + j * 0.46, -D + 0.24, 0x4a3020); for (let x = -w / 2 + 0.12, i = 0; x < w / 2 - 0.08; x += 0.17, i++) K.lathe([[0.045, 0], [0.045, 0.18], [0.018, 0.25], [0.018, 0.32]], 5, [0x7a4a1c, 0x3d6a35, 0xc98a30, 0x8c3b2e, 0xd8d2bc][(i * 3 + j) % 5], x, 0.54 + j * 0.46, -D + 0.12, { w: 1.3 }); }
    K.box(-w / 2, 0, -D + 0.3, w / 2, 0.44, -D + 0.62, 0x5a3520); for (const x of [-0.7, 0, 0.7]) K.lathe([[0.05, 0], [0.06, 0.13], [0, 0.15]], 6, 0xe8b04a, x, 0.44, -D + 0.46);
  },
  inn(K, w, h, D, e) {
    for (const s of [-1, 1]) { const q = [[s * w / 2, 0, -0.1], [s * (w / 2 - 0.36), 0, -0.1], [s * (w / 2 - 0.55), h, -0.1], [s * w / 2, h, -0.1]]; K.face(s < 0 ? q : q.reverse(), 0x9a3f3a); }
    if (e > 0) { K.box(-0.36, 0.14, -0.72, 0.36, 0.42, -0.2, 0x35543a); K.box(-0.36, 0.42, -0.78, 0.36, 0.95, -0.6, 0x35543a); for (const s of [-1, 1]) K.box(s * 0.42 - 0.08, 0.1, -0.72, s * 0.42 + 0.08, 0.6, -0.16, 0x2f4a33); }
    else { K.box(-0.9, 0, -D, 0.9, 0.62, -D + 0.4, WOOD); for (let i = 0; i < 10; i++) K.box(-0.8 + i * 0.17, 0.95 + 0.26 * (i % 2), -D, -0.73 + i * 0.17, 1.12 + 0.26 * (i % 2), -D + 0.03, BRASS); }
    K.post(0.018, 0.9, BRASS, 0.75, 0, -0.5, 4); K.lathe([[0.2, 0.86], [0.1, 1.14]], 8, 0xf0d9a0, 0.75, 0, -0.5, { w: 1.9 });
  },
  hardware(K, w, h, D, e) {
    K.box(-w / 2 + 0.05, h * 0.42, -D, w / 2 - 0.05, h - 0.06, -D + 0.02, 0xc9a878);
    for (let i = 0; i < 9; i++) { const x = -w / 2 + 0.25 + i * (w - 0.5) / 8, L = [0.62, 0.36, 0.5][i % 3], y = h - 0.2; K.box(x - 0.018, y - L, -D + 0.03, x + 0.018, y, -D + 0.06, 0x8a5a30); K.box(x - 0.1, y - L - [0.16, 0.05, 0.2][i % 3], -D + 0.03, x + [0.1, 0.16, 0.05][i % 3], y - L + 0.02, -D + 0.07, [0x6a7276, 0x8a9296, 0xc0392b][i % 3]); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const c = [0xe8b64a, 0x2f7f8c, 0xc0392b, 0x6b9a4a, WHITE][(i + j * 2) % 5], x = (i - (5 - j) / 2) * 0.28 + (e > 0 ? -0.35 : 0.35), y = j * 0.25; K.lathe([[0.12, 0], [0.12, 0.17, c], [0.12, 0.23], [0, 0.235]], 6, 0xb9bdbb, x, y, -0.36); }
    things.lantern(K, e * (w / 2 - 0.35), 0, -0.35, 1.3);
  },
  bakery(K, w, h, D, e) {
    for (let j = 0; j < 3; j++) { const y = 0.1 + j * 0.32, z = -0.2 - j * 0.26; K.box(-w / 2 + 0.08, y - 0.04, z - 0.26, w / 2 - 0.08, y, z + 0.06, WHITE); for (let x = -w / 2 + 0.26, i = 0; x < w / 2 - 0.2; x += 0.3, i++) { const c = [0xc98a45, 0xb0713a, 0xd9a35e][(i + j) % 3]; if ((i + j * e) % 3 === 0) K.lathe([[0.11, 0], [0.12, 0.06], [0.06, 0.13], [0, 0.14]], 7, c, x, y, z - 0.1); else K.slab([[x - 0.12, y], [x + 0.12, y], [x + 0.13, y + 0.08], [x + 0.07, y + 0.13], [x - 0.07, y + 0.13], [x - 0.13, y + 0.08]], z - 0.2, z + 0.01, c); } }
    K.box(-w / 2, 1.16, -D, w / 2, 1.2, -D + 0.26, OAK); for (let i = 0; i < 7; i++) K.rod([-w / 2 + 0.3 + i * 0.24, 1.2, -D + 0.1], [-w / 2 + 0.36 + i * 0.24, 1.78, -D + 0.06], 0.04, 0xc98a45, 5);
    if (e < 0) { K.lathe([[0.1, 0], [0.03, 0.06], [0.03, 0.18], [0.24, 0.2], [0.24, 0.22]], 9, WHITE, 0, 0.12, -0.24); K.lathe([[0.19, 0], [0.19, 0.16], [0, 0.17]], 9, 0xe8a5a8, 0, 0.34, -0.24); K.lathe([[0.12, 0], [0.12, 0.13], [0, 0.14]], 8, WHITE, 0, 0.51, -0.24); K.ball(0.035, 0, 0.67, -0.24, 0xc0392b); }
  },
  books(K, w, h, D, e) {
    const S = [0x8c3b2e, 0x2f5d62, 0xc99a3a, 0x3d5a3c, 0x6a4a7a, 0xd9c6a4, 0x35507a, 0xb0683a], r = K.rand; K.face([[-w / 2, 0, -D + 0.01], [w / 2, 0, -D + 0.01], [w / 2, h, -D + 0.01], [-w / 2, h, -D + 0.01]], 0x6e4d33);
    for (let j = 0; j < 4; j++) { const y = 0.5 + j * 0.44; K.box(-w / 2, y - 0.04, -D, w / 2, y, -D + 0.24, OAK, { skip: 'blrd' }); for (let x = -w / 2 + 0.05; x < w / 2 - 0.1;) { const t = 0.1 + 0.16 * r(), b = 0.24 + 0.12 * r(); if (r() > 0.08) K.face([[x, y, -D + 0.2], [x + t - 0.012, y, -D + 0.2], [x + t - 0.012, y + b, -D + 0.2], [x, y + b, -D + 0.2]], S[r() * 8 | 0]); x += t; } }
    for (let i = 0; i < 4; i++) K.in(-w * 0.34 + i * w * 0.226, 0.04, -0.4, 0, () => { K.box(-0.18, 0, -0.03, 0.18, 0.5, 0.02, [0xe8b64a, 0xb8402f, 0x2f7f8c, 0xf2efe6][(i + (e > 0 ? 0 : 2)) % 4], { skip: 'bd' }); K.face([[-0.12, 0.3, 0.025], [0.12, 0.3, 0.025], [0.12, 0.4, 0.025], [-0.12, 0.4, 0.025]], i % 2 ? CREAM : 0x2a2724); }, -0.2);   // this week's, their faces to the street
    if (e < 0) K.in(0.15, 0, -0.68, -0.5, () => { K.ball(0.17, 0, 0.13, 0, 0xd08a3c, { n: 7 }); K.ball(0.17, -0.16, 0.12, 0, 0xd08a3c, { n: 7 }); K.ball(0.1, 0.2, 0.2, 0.05, 0xe09a4a, { n: 6 }); for (const z of [0, 0.1]) K.slab([[0.16, 0.26], [0.24, 0.26], [0.2, 0.35]], z, z + 0.02, 0xd08a3c); K.rod([-0.3, 0.05, 0.05], [0.0, 0.03, 0.2], 0.03, 0xe09a4a, 4); });      // the shop's cat
  },
  records(K, w, h, D, e) {
    K.face([[-w / 2, 0, -D + 0.01], [w / 2, 0, -D + 0.01], [w / 2, h, -D + 0.01], [-w / 2, h, -D + 0.01]], 0x4a3a5a); const S = [0xe8b64a, 0xd9502e, 0x2f8f9c, 0xf2efe6, 0x6a4a9a, 0x3f7a4a, 0xe88aa0], n = Math.floor((w - 0.2) / 0.52);
    for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.52, y = 0.98 + j * 0.52, c = S[(i * 3 + j * 2 + (e > 0 ? 0 : 1)) % 7], d = S[(i * 3 + j * 2 + 3) % 7], q = (a, b, u, v, z, f) => K.face([[x + a, y + b, -D + z], [x + u, y + b, -D + z], [x + u, y + v, -D + z], [x + a, y + v, -D + z]], f); q(-0.23, -0.23, 0.23, 0.23, 0.03, c); if ((i + j) % 3 === 0) q(-0.23, -0.02, 0.23, 0.08, 0.035, d); else if ((i + j) % 3 === 1) K.face(Array.from({ length: 8 }, (_, k) => [x + 0.14 * Math.cos(k * Math.PI / 4), y + 0.14 * Math.sin(k * Math.PI / 4), -D + 0.035]), d); else q(-0.14, -0.14, 0.02, 0.14, 0.035, d); }
    if (e > 0) { K.box(-0.75, 0, -0.85, 0.35, 0.5, -0.3, OAK); K.lathe([[0.2, 0], [0.2, 0.03], [0, 0.031]], 12, 0x1c1b20, -0.35, 0.5, -0.56); K.lathe([[0.07, 0.031], [0, 0.034]], 8, 0xe0442e, -0.35, 0.5, -0.56); K.rod([0.0, 0.58, -0.72], [-0.22, 0.55, -0.5], 0.015, 0xd8dcda, 4); K.box(0.55, 0, -0.75, 1.05, 0.85, -0.35, 0x3a2a20); for (const [y, a] of [[0.27, 0.17], [0.62, 0.1]]) K.face(Array.from({ length: 9 }, (_, k) => [0.8 + a * Math.cos(k * Math.PI / 4.5), y + a * Math.sin(k * Math.PI / 4.5), -0.345]), 0xd9c6a4); }
    else for (let b = 0; b < 2; b++) K.in(-0.6 + b * 1.15, 0, -0.5, 0, () => { K.box(-0.5, 0, -0.25, 0.5, 0.42, 0.25, 0xb08a54, { skip: 'u' }); for (let k = 0; k < 7; k++) K.box(-0.44, 0.1, -0.2 + k * 0.058, 0.44, 0.62 - 0.02 * (k % 3), -0.18 + k * 0.058, S[(k * 2 + b) % 7], { skip: 'dlrb' }); });
  },
  barber(K, w, h, D, e) {
    K.face([[-w / 2, 0, -D + 0.01], [w / 2, 0, -D + 0.01], [w / 2, 1.0, -D + 0.01], [-w / 2, 1.0, -D + 0.01]], 0x6f9ab0); K.face([[-w / 2, 1.0, -D + 0.012], [w / 2, 1.0, -D + 0.012], [w / 2, 1.06, -D + 0.012], [-w / 2, 1.06, -D + 0.012]], 0xb3282e);
    for (const x of [-w * 0.25, w * 0.25]) {                                    // a mirror, a shelf of tonics, and a chair before each
      K.box(x - 0.5, 1.12, -D, x + 0.5, 2.05, -D + 0.05, 0x7a4c2c, { skip: 'b' }); K.face([[x - 0.43, 1.18, -D + 0.055], [x + 0.43, 1.18, -D + 0.055], [x + 0.43, 1.98, -D + 0.055], [x - 0.43, 1.98, -D + 0.055]], 0xcfe0e4); K.box(x - 0.52, 1.02, -D, x + 0.52, 1.07, -D + 0.2, WHITE, { skip: 'b' }); for (let i = 0; i < 5; i++) K.lathe([[0.04, 0], [0.035, 0.15], [0.014, 0.2], [0, 0.25]], 5, [0x2f8f6c, 0xc98a30, 0x3a6fb0, 0xc0392b, WHITE][i], x - 0.36 + i * 0.18, 1.07, -D + 0.12);
      K.in(x, 0, -0.52, e * 0.35, () => { K.lathe([[0.26, 0], [0.24, 0.05], [0.06, 0.08], [0.06, 0.38], [0, 0.38]], 9, 0xd8dcda); K.box(-0.27, 0.38, -0.24, 0.27, 0.52, 0.27, 0xb3282e, { skip: '' }); K.box(-0.25, 0.52, -0.3, 0.25, 1.12, -0.2, 0xb3282e); K.box(-0.14, 1.14, -0.3, 0.14, 1.28, -0.22, 0xb3282e); for (const s of [-1, 1]) K.box(s * 0.31 - 0.04, 0.62, -0.24, s * 0.31 + 0.04, 0.69, 0.22, WHITE, { skip: '' }); K.box(-0.2, 0.12, 0.34, 0.2, 0.16, 0.52, 0xd8dcda, { skip: '' }); });
    }
  },
  cinema(K, w, h, D, e) {
    K.face([[-w / 2, 0, -D + 0.01], [w / 2, 0, -D + 0.01], [w / 2, h, -D + 0.01], [-w / 2, h, -D + 0.01]], 0x7a2330); for (let i = 0; i < 9; i++) { const x = -w / 2 + (i + 0.5) * w / 9; K.face([[x - 0.06, 0, -D + 0.04], [x + 0.06, 0, -D + 0.04], [x + 0.04, h, -D + 0.04], [x - 0.04, h, -D + 0.04]], 0x9c3040); }
    if (e > 0) for (const [i, [sky, land, sun]] of [[0xe8a04a, 0x35543a, 0xb8402f], [0x35507a, 0x1f2f3a, 0xf2efe6]].entries()) K.in((i - 0.5) * 1.2, 0.32, -0.55, 0, () => { // two films, a hill and something over it on each
      K.box(-0.5, -0.08, -0.05, 0.5, 1.5, 0, BRASS, { skip: 'b' }); K.face([[-0.42, 0, 0.01], [0.42, 0, 0.01], [0.42, 1.42, 0.01], [-0.42, 1.42, 0.01]], sky); K.face(Array.from({ length: 10 }, (_, j) => [0.12 - i * 0.2 + 0.2 * Math.cos(j * Math.PI / 5), 0.92 + 0.2 * Math.sin(j * Math.PI / 5), 0.015]), sun); K.face([[-0.42, 0.3, 0.02], [0.42, 0.3, 0.02], [0.42, 0.55, 0.02], [0.1, 0.86, 0.02], [-0.42, 0.5, 0.02]], land); K.face([[-0.42, 0, 0.02], [0.42, 0, 0.02], [0.42, 0.3, 0.02], [-0.42, 0.3, 0.02]], CREAM); K.in(0, 0.16, 0.024, 0, () => K.sign(['LONG WAY DOWN', 'THE LAST CHAIR'][i], 0.78, 0.2, { bg: 0xf3ead6, fg: '#3a2a24', line: false, weight: 800 })); });
    else { K.box(-0.62, 0, -0.85, 0.62, 0.62, -0.3, 0xb8402f); K.box(-0.66, 0.62, -0.88, 0.66, 0.68, -0.27, BRASS); K.box(-0.5, 0.68, -0.8, 0.5, 1.5, -0.4, 0xf6e3b4, { skip: 'd', w: 1.2 }); for (const x of [-0.5, 0.5]) K.box(x - 0.03, 0.68, -0.4, x + 0.03, 1.5, -0.36, 0xb8402f); K.box(-0.58, 1.5, -0.88, 0.58, 1.76, -0.32, 0xb8402f); K.in(0, 1.63, -0.312, 0, () => K.sign('POPCORN', 1.0, 0.2, { bg: 0xb8402f, line: false, weight: 800 })); for (let i = 0; i < 16; i++) K.ball(0.085, -0.4 + (i % 6) * 0.16, 0.74 + (i / 6 | 0) * 0.1, -0.37 + 0.02 * (i % 2), i % 3 ? 0xfaf3dc : 0xf0d890, { n: 4 }); }   // the popcorn machine, full
  },
  pharmacy(K, w, h, D, e) {
    if (e > 0) {                                                              // the soda fountain: a marble counter, stools, taps and tall glasses
      K.box(-w / 2, 0, -D + 0.1, w / 2, 0.62, -D + 0.42, 0x2f7f6c); K.box(-w / 2, 0.62, -D + 0.02, w / 2, 0.68, -D + 0.52, 0xf2efe6); for (const x of [-0.95, -0.32, 0.32, 0.95]) { K.post(0.03, 0.36, 0xc9ccc8, x, 0, -D + 0.72, 5); K.lathe([[0.16, 0.36], [0.16, 0.44], [0, 0.45]], 9, 0xc0392b, x, 0, -D + 0.72); }
      for (const x of [-0.6, 0.6]) { K.rod([x, 0.68, -D + 0.18], [x, 1.08, -D + 0.18], 0.025, 0xd8dcda, 5); K.rod([x, 1.08, -D + 0.18], [x, 1.0, -D + 0.38], 0.022, 0xd8dcda, 5); K.ball(0.05, x, 1.12, -D + 0.18, 0xc0392b, { n: 5 }); }
      [0xe8a5a8, 0x8a5a3a, 0xf2efe6].forEach((c, i) => { const x = -0.25 + i * 0.25; K.lathe([[0.04, 0], [0.05, 0.05], [0.075, 0.22]], 6, c, x, 0.68, -D + 0.34); K.ball(0.07, x, 0.93, -D + 0.34, WHITE, { n: 5 }); K.ball(0.025, x, 1.01, -D + 0.34, 0xc0392b, { n: 4 }); });
      K.box(-w / 2 + 0.2, 1.15, -D, w / 2 - 0.2, 1.75, -D + 0.03, 0xb9d2d6);
    } else {                                                                  // the chemist's big coloured bottles, and rows of jars
      for (let j = 0; j < 3; j++) { K.box(-w / 2, 0.62 + j * 0.4, -D, w / 2, 0.66 + j * 0.4, -D + 0.24, OAK); for (let x = -w / 2 + 0.14, i = 0; x < w / 2 - 0.1; x += 0.2, i++) K.lathe([[0.065, 0], [0.065, 0.2], [0.04, 0.22], [0.045, 0.27]], 6, (i + j) % 3 ? WHITE : 0x7a4a1c, x, 0.66 + j * 0.4, -D + 0.12); }
      [[-0.62, 0xc0392b], [0, 0x2f8f6c], [0.62, 0x3a6fb0]].forEach(([x, c]) => { K.lathe([[0.1, 0], [0.12, 0.08], [0.24, 0.3], [0.2, 0.5], [0.06, 0.66], [0.06, 0.8]], 8, c, x, 0.06, -0.38, { w: 1.7 }); K.ball(0.08, x, 0.95, -0.38, 0xdfe8e6, { n: 6 }); });
    }
  },
};
// A shop window in a hole: a room a metre deep with what is sold in it, and small panes of real glass over it.
function showWindow(K, o) {
  const { w, h, shop, side = 1, sash = 0x2f5d62, D = 1.05, top = 0.5, back = 0xe6d6b4 } = o, a = w / 2, H = h - top;
  if (o.room) K.pane(o.id, [0, h / 2, 0, w, h], () => K.face([[-a, 0, -0.05], [a, 0, -0.05], [a, h, -0.05], [-a, h, -0.05]], 0x5a6c70, { ws: [0.6, 0.6, 0.85, 0.85] }), { shop: true, room: o.room });
  else K.pane(o.id, [0, h / 2, 0, w, h], () => {
    K.good = 1;
    K.face([[-a, 0, -D], [a, 0, -D], [a, H, -D], [-a, H, -D]], back, { w: 0.8 }); K.face([[-a, 0, 0], [a, 0, 0], [a, 0, -D], [-a, 0, -D]], OAK);
    K.face([[-a, 0, -D], [-a, H, -D], [-a, H, 0], [-a, 0, 0]], dim(back, 0.8), { w: 0.8 }); K.face([[a, 0, -D], [a, H, -D], [a, H, 0], [a, 0, 0]].reverse(), dim(back, 0.8), { w: 0.8 }); K.face([[-a, H, -D], [a, H, -D], [a, H, 0], [-a, H, 0]], 0xf6ecd0, { w: 1.3 });
    SHOW[shop](K, w, H, D, side); K.good = 0;
    K.face([[-a, H, -0.05], [a, H, -0.05], [a, h, -0.05], [-a, h, -0.05]], 0x7f9fae, { ws: [0.6, 0.6, 0.75, 0.75] });
  }, { shop: true, day: 0.2 });
  K.sheltered(() => {
    const n = o.small ? Math.round(w / 0.42) : Math.round(w / 0.55), z = 0.0;
    K.box(-a, H - 0.04, -0.06, a, H + 0.04, 0.02, sash, { skip: 'b' }); for (let i = 1; i < n; i++) K.box(-a + w * i / n - 0.018, H, -0.05, -a + w * i / n + 0.018, h, 0, sash, { skip: 'bud' });
    if (o.small) { for (let i = 1; i < n; i += 1) K.box(-a + w * i / n - 0.014, 0, -0.05, -a + w * i / n + 0.014, H, -0.01, sash, { skip: 'bud' }); for (let j = 1; j < 4; j++) K.box(-a, H * j / 4 - 0.014, -0.05, a, H * j / 4 + 0.014, -0.012, sash, { skip: 'blr' }); }
    else for (const x of w > 2.2 ? [-w / 6, w / 6] : [0]) K.box(x - 0.025, 0, -0.06, x + 0.025, H, 0.01, sash, { skip: 'bud' });
    K.box(-a - 0.07, -0.07, z, a + 0.07, 0.0, 0.1, sash, { skip: 'b' }); for (const s of [-1, 1]) K.box(s * a - 0.05, 0, 0, s * a + 0.05, h, 0.04, sash, { skip: 'bud' });
  });
}
// A door in a hole, `deep` back from the wall, with glass in its upper half. two: a pair.
function doorway(K, o) {
  const { w, h, deep = 0.18, color = 0x35543a, frame = 0xf0ebdf, glass = 0.5, two = false, light = 0, plank = false, room } = o, a = w / 2, H = h - light, n = two ? 2 : 1;
  K.reveal(w, h, deep, o.wall ?? frame, false);
  K.in(0, 0, -deep, 0, () => K.sheltered(() => {
    if (light) { K.pane(o.id + '-light', [0, H + light / 2, 0, w, light], () => K.face([[-a, H, 0], [a, H, 0], [a, h, 0], [-a, h, 0]], 0x6f8f9e, { w: 0.9 }), { room, shop: !!room }); K.box(-a, H - 0.05, 0, a, H + 0.05, 0.06, frame, { skip: 'b' }); if (o.number) K.in(0, H + light / 2, 0.012, 0, () => K.sign(o.number, 0.3, 0.2, { bg: 0x33454e, line: false })); }
    for (let i = 0; i < n; i++) {
      const x0 = -a + w * i / n + 0.03, x1 = -a + w * (i + 1) / n - 0.03, W = x1 - x0, g0 = H * (1 - glass) + 0.02, g1 = H - 0.16;
      if (room && glass) { const c = x0 + 0.12, d = x1 - 0.12, t = H - 0.03; for (const [a, b, e, f] of [[x0, 0, x1, g0], [x0, g1, x1, t], [x0, g0, c, g1], [d, g0, x1, g1]]) K.face([[a, b, 0.02], [e, b, 0.02], [e, f, 0.02], [a, f, 0.02]], color); }      // glass you can see in by: the door is drawn round it
      else K.face([[x0, 0, 0.02], [x1, 0, 0.02], [x1, H - 0.03, 0.02], [x0, H - 0.03, 0.02]], color, { tex: plank ? BOARDS : 0 });
      if (glass) { K.pane(`${o.id}${i || ''}`, [(x0 + x1) / 2, (g0 + g1) / 2, 0, W - 0.24, g1 - g0], () => K.face([[x0 + 0.12, g0, 0.03], [x1 - 0.12, g0, 0.03], [x1 - 0.12, g1, 0.03], [x0 + 0.12, g1, 0.03]], 0x5a7684, { ws: [0.75, 0.75, 1, 1] }), { shop: o.shop || !!room, day: o.shop ? 0.1 : 0, room }); K.box((x0 + x1) / 2 - 0.015, g0, 0.03, (x0 + x1) / 2 + 0.015, g1, 0.045, color, { skip: 'bud' }); }
      if (!plank) K.face([[x0 + 0.12, 0.18, 0.028], [x1 - 0.12, 0.18, 0.028], [x1 - 0.12, (glass ? g0 : H * 0.45) - 0.12, 0.028], [x0 + 0.12, (glass ? g0 : H * 0.45) - 0.12, 0.028]], dim(color, 0.76)); if (!plank && !glass) K.face([[x0 + 0.12, H * 0.5, 0.028], [x1 - 0.12, H * 0.5, 0.028], [x1 - 0.12, H - 0.2, 0.028], [x0 + 0.12, H - 0.2, 0.028]], dim(color, 0.76));
      const kx = two ? (i ? x0 + 0.07 : x1 - 0.07) : x1 - 0.08; K.box(kx - 0.02, 0.98, 0.02, kx + 0.02, 1.14, 0.08, BRASS); K.box(x0, 0.0, 0.02, x1, 0.14, 0.03, BRASS, { skip: 'bdlru' });
    }
  }));
  K.box(-a - 0.12, 0, 0, -a, h + 0.12, 0.05, frame, { skip: 'bd' }); K.box(a, 0, 0, a + 0.12, h + 0.12, 0.05, frame, { skip: 'bd' }); K.box(-a, h, 0, a, h + 0.12, 0.05, frame, { skip: 'blr' });
}
// An awning from the wall at z = 0, its high edge at y: stripes two by two, a scalloped edge.
function awning(K, x, y, w, out, drop, colors, o = {}) {
  const n = Math.max(4, Math.round(w / 0.42)), s = w / n;
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + i * s, b = a + s, c = colors[i % colors.length];
    if (o.round) { let p = [y, 0]; for (let j = 1; j <= 4; j++) { const t = j * Math.PI / 8, q = [y - drop * (1 - Math.cos(t)), out * Math.sin(t)]; K.face([[a, q[0], q[1]], [b, q[0], q[1]], [b, p[0], p[1]], [a, p[0], p[1]]], dim(c, 1.06 - j * 0.05)); p = q; } }
    else K.face([[a, y - drop, out], [b, y - drop, out], [b, y, 0], [a, y, 0]], c);
    K.face([[a, y - drop, out], [a, y, 0], [b, y, 0], [b, y - drop, out]], dim(c, 0.6), { snow: 0 });
    const m = (a + b) / 2, e = y - drop; K.face([[a, e, out], [a, e - 0.16, out], [m, e - 0.25, out], [b, e - 0.16, out], [b, e, out]], dim(c, 0.92), { snow: 0 }); K.face([[a, e, out], [b, e, out], [b, e - 0.16, out], [m, e - 0.25, out], [a, e - 0.16, out]].map(([p, q, r]) => [p, q, r - 0.01]), dim(c, 0.6), { snow: 0 });
  }
  if (!o.round) { for (const e of [-1, 1]) { const u = x + e * w / 2, t = [[u, y - drop, out], [u, y, 0], [u, y - drop - 0.02, 0]]; K.face(e > 0 ? t : [...t].reverse(), colors[0]); K.face(e > 0 ? [...t].reverse() : t, dim(colors[0], 0.7)); K.rod([u - e * 0.04, y - drop - 0.6, 0.02], [u - e * 0.04, y - drop, out - 0.03], 0.014, IRON, 3); } K.drift([[x - w / 2, y - drop, out - 0.02], [x + w / 2, y - drop, out - 0.02], [x + w / 2, y - 0.01, 0.02], [x - w / 2, y - 0.01, 0.02]], 0.12); }
}
// A pitched roof over x0..x1 and z0..z1, its ridge along x (or along z: turn the frame), with an overhang, a fascia, gutters and a bed for snow.
function gable(K, x0, x1, z0, z1, eave, rise, color, trim, o = {}) {
  const v = o.over ?? 0.45, e = o.end ?? 0.35, zc = (z0 + z1) / 2, half = (z1 - z0) / 2, k = rise / half, T = 0.16, tex = o.tex ?? SHINGLE, a = x0 - e, b = x1 + e;
  for (const s of [1, -1]) {
    const zo = zc + s * (half + v), yo = eave - k * v, top = [[a, yo + T, zo], [b, yo + T, zo], [b, eave + rise + T, zc], [a, eave + rise + T, zc]], q = s > 0 ? top : [top[1], top[0], top[3], top[2]];
    K.face(q, color, { tex }); K.drift(q, 0.2);
    const un = [[a, yo, zo], [a, eave + rise, zc], [b, eave + rise, zc], [b, yo, zo]]; K.face(s > 0 ? un : un.reverse(), dim(trim, 0.8), { snow: 0 });
    K.box(a, yo - 0.04, s > 0 ? zo : zo - 0.03, b, yo + T, s > 0 ? zo + 0.03 : zo, trim, { skip: 'u' });
    if (o.gutter !== false) K.box(a + 0.1, yo + 0.02, s > 0 ? zo + 0.03 : zo - 0.14, b - 0.1, yo + 0.13, s > 0 ? zo + 0.14 : zo - 0.03, 0x6a6f6c);
    for (const x of [a, b]) { const f = [[x, yo - 0.06, zo], [x, yo + T, zo], [x, eave + rise + T, zc], [x, eave + rise - 0.08, zc]]; K.in(x === a ? -0.02 : 0.02, 0, 0, 0, () => K.face((x === a) === (s > 0) ? f.reverse() : f, trim, { snow: 0 })); const inn = [[x, yo - 0.06, zo], [x, yo + T, zo], [x, eave + rise + T, zc], [x, eave + rise - 0.08, zc]]; K.face((x === a) === (s > 0) ? inn : inn.reverse(), dim(trim, 0.8), { snow: 0 }); }
  }
  K.box(a, eave + rise + T - 0.05, zc - 0.09, b, eave + rise + T + 0.06, zc + 0.09, dim(color, 0.8));
}
// Four walls and what is in each: front, right, back, left, each a list of openings; the wall's own middle is u = 0.
function walls(K, x0, z0, x1, z1, y0, y1, color, tex, open = {}) {
  const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2;
  K.in(X, 0, z1, 0, () => K.wall(-w, y0, w, y1, color, tex, open.front ?? [])); K.in(X, 0, z0, Math.PI, () => K.wall(-w, y0, w, y1, color, tex, open.back ?? []));
  K.in(x1, 0, Z, Math.PI / 2, () => K.wall(-d, y0, d, y1, color, tex, open.right ?? [])); K.in(x0, 0, Z, -Math.PI / 2, () => K.wall(-d, y0, d, y1, color, tex, open.left ?? []));
}
// A flat roof behind a parapet: gravel, a coping, a drift.
function flatRoof(K, x0, z0, x1, z1, y, up, wall, tex, cope = STONE) {
  K.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], 0x8a867c, { tex: GRIT }); K.drift([[x0 + 0.2, y, z1 - 0.2], [x1 - 0.2, y, z1 - 0.2], [x1 - 0.2, y, z0 + 0.2], [x0 + 0.2, y, z0 + 0.2]], 0.22);
  const t = 0.24;
  K.sheltered(() => { K.face([[x0 + t, y, z1 - t], [x0 + t, y + up, z1 - t], [x1 - t, y + up, z1 - t], [x1 - t, y, z1 - t]], dim(wall, 0.85)); K.face([[x0 + t, y, z0 + t], [x1 - t, y, z0 + t], [x1 - t, y + up, z0 + t], [x0 + t, y + up, z0 + t]], dim(wall, 0.85)); K.face([[x0 + t, y, z0 + t], [x0 + t, y + up, z0 + t], [x0 + t, y + up, z1 - t], [x0 + t, y, z1 - t]], dim(wall, 0.85)); K.face([[x1 - t, y, z0 + t], [x1 - t, y, z1 - t], [x1 - t, y + up, z1 - t], [x1 - t, y + up, z0 + t]], dim(wall, 0.85)); });
  const c = 0.06, h = y + up;
  K.box(x0 - c, h, z1 - t, x1 + c, h + 0.1, z1 + c, cope); K.box(x0 - c, h, z0 - c, x1 + c, h + 0.1, z0 + t, cope); K.box(x0 - c, h, z0 + t, x0 + t, h + 0.1, z1 - t, cope, { skip: 'fb' }); K.box(x1 - t, h, z0 + t, x1 + c, h + 0.1, z1 - t, cope, { skip: 'fb' });
}

// ---- The shops on the square -----------------------------------------------------------------------------------------------------------
// How each trade looks: its brick (or its boards), the paint of its shop front, the awning (two colours, or none), the parapet and the heads of the
// windows upstairs, and what stands outside. Brick and wood have looks of their own, so two of a kind in a street still differ.
const TRADE = {
  coop: { sign: 'Homemade Wheels Co-op', brick: 0xa5583f, wood: 0x7f9a86, front: 0x35543a, awning: null, top: 'step', head: 'brick', style: 'false', trim: 0xe8c766, sash: 0xe8c766 },
  cafe: { sign: 'The Slow Cup', brick: 0x8a4a3c, wood: 0xe4d3a8, front: 0x7a2f2a, awning: [0xb8402f, CREAM], top: 'curve', head: 'arch', style: 'gable', trim: 0xf0e6cf, sash: 0xf0e6cf, shutters: 0x7a2f2a },
  bikes: { sign: 'Square Deal Cycles', brick: 0xb9b2a2, wood: 0x46606e, front: 0x23424c, awning: [0xe0722e], top: 'flat', head: 'stone', style: 'false', trim: 0xf2efe6, sash: 0xf2efe6 },
  store: { sign: 'Corner Provisions', brick: 0xb0694a, wood: 0xd8c39a, front: 0x2f6a4a, awning: [0x2f7a50, CREAM], top: 'flat', head: 'brick', style: 'porch', trim: 0xf0ebdf, sash: 0xf0ebdf, shutters: 0x2f5d3a },
  post: { sign: 'Post Office', brick: 0x8f4b3b, wood: 0xeae4d4, front: 0xe9e2d0, awning: null, top: 'gable', head: 'stone', style: 'gable', trim: 0xe9e2d0, sash: 0x2f4a5c, ink: '#2f4a5c', board: 0xe9e2d0, shutters: 0x2f4a5c },
  bar: { sign: 'The Lamplighter', brick: 0x6e3f36, wood: 0x3b4a3c, front: 0x1f2f2a, awning: null, top: 'step', head: 'arch', style: 'gable', trim: 0xc9a24a, sash: 0xc9a24a, ink: '#e8c25a', small: true },
  inn: { sign: 'The Traveler’s Rest', brick: 0xeacb98, wood: 0xf0ebdf, front: 0x2f4a5c, awning: [0x2f4a5c], round: true, top: 'curve', head: 'stone', style: 'porch', trim: 0xf0ebdf, sash: 0xf0ebdf, shutters: 0x35543a, boxes: true },
  hardware: { sign: 'Nuts, Bolts & Sundries', brick: 0xa04a38, wood: 0xa4412f, front: 0x8c2f26, awning: [0xd9a62e, 0x7a2a22], top: 'flat', head: 'brick', style: 'false', trim: 0xf0e2c0, sash: 0xf0e2c0 },
  cinema: { sign: 'The Rialto', brick: 0x94503f, wood: 0xd9b68a, front: 0x7a2330, awning: null, top: 'curve', head: 'arch', style: 'false', trim: 0xe8c766, sash: 0xe8c766, ink: '#f6d98a' },
  books: { sign: 'Second Story Books', brick: 0x4a6a78, wood: 0x4a6a78, front: 0x24404e, awning: [0xd9a62e], top: 'spines', head: 'stone', style: 'false', trim: 0xf0e6cf, sash: 0xf0e6cf },
  records: { sign: 'B-Side Records', brick: 0x4a3a5a, wood: 0x3a3048, front: 0x231c2e, awning: null, top: 'flat', head: 'brick', style: 'false', trim: 0xf08a3c, sash: 0xf08a3c, ink: '#ffb066' },
  barber: { sign: 'Short Back & Sides', brick: 0xc9b7a4, wood: 0xf4f1e8, front: 0xe9e4d8, awning: [0xb3282e, 0xf6f2e8, 0x2a4a8a, 0xf6f2e8], top: 'curve', head: 'stone', style: 'gable', trim: 0x2a4a8a, sash: 0x2a4a8a, ink: '#b3282e', board: 0xe9e4d8, shutters: 0xb3282e },
  diner: { sign: 'Cup & Saucer Diner', brick: 0xc6cfd2, wood: 0xc9d2d4, front: 0xb3282e, awning: null, trim: 0xe4e9ea, sash: 0xe4e9ea },
  bakery: { sign: 'Morning Loaf Bakery', brick: 0xc78f6c, wood: 0xe9bfae, front: 0xf0e2cc, awning: [0xe39a94, CREAM], round: true, top: 'curve', head: 'arch', style: 'gable', trim: 0xf7efe0, sash: 0x8a5236, ink: '#8a3f2e', board: 0xf7e9d2, shutters: 0xf7efe0, boxes: true },
};
const DOORS = { coop: 0xc99a3a, cafe: 0x7a2f2a, bikes: 0xe0722e, store: 0x2f6a4a, post: 0x2f4a5c, bar: 0x7a2f2a, inn: 0x35543a, hardware: 0x2f3a38, bakery: 0x8a5236, cinema: 0xc99a3a, books: 0xd9a62e, records: 0xf08a3c, barber: 0xb3282e };
// What stands on the pavement by the door, z = 0 the wall. a, b: the middles of the two windows; dr: the door's.
const OUTSIDE = {
  coop(K, a, b, dr, w) { for (let i = 0; i < 3; i++) K.in(b - 0.85 + i * 0.8, 0, 0.62, Math.PI / 2 - 0.35, () => things.bike(K, [0x3a6fb0, 0xc0392b, 0xd9a62e][i], { n: 10, plain: true, basket: i === 1 })); K.box(a - 0.7, 0, 0.3, a + 0.5, 0.45, 0.8, 0x6a7a5a, { skip: 'ud' }); K.face([[a - 0.68, 0.32, 0.78], [a + 0.48, 0.32, 0.78], [a + 0.48, 0.32, 0.32], [a - 0.68, 0.32, 0.32]], 0x33383a); for (let i = 0; i < 4; i++) K.in(a - 0.5 + i * 0.27, 0.42, 0.55, i, () => things.wheel(K, 0.24), -0.4); things.board(K, dr + 1.25, 1.25, 0.3, 'Used\nparts\nfree air', 0x2f4a33); },
  cafe(K, a, b) { for (const x of [a, b]) { K.in(x, 0, 1.15, 0, () => { things.table(K, 0, 0); things.chair(K, -0.62, 0.05, Math.PI / 2, 0x8c3b2e); things.chair(K, 0.62, -0.05, -Math.PI / 2, 0x8c3b2e); K.lathe([[0.04, 0], [0.055, 0.08], [0, 0.07]], 6, WHITE, 0.1, 0.74, 0.08); }); } things.board(K, (a + b) / 2 + 1.1, 1.6, -0.25, 'Soup\nis on'); },
  bikes(K, a, b, dr) { K.in(a, 0, 0.7, 0.12, () => things.bike(K, 0x2f7f8c, { saddle: 0xb0683a, tyre: 0xb98a55 })); things.board(K, dr + 1.2, 1.2, 0.3, 'Test\nrides', 0x23424c); things.box_tree(K, b + 1.2, 0.5); K.box(b - 0.5, 0, 0.25, b - 0.2, 1.05, 0.5, 0xe0722e); K.rod([b - 0.35, 1.05, 0.37], [b - 0.1, 0.5, 0.5], 0.02, 0x2a2724, 4); },
  store(K, a, b, dr) { const F = [0xc0392b, 0xe08a35, 0x7fae55, 0xd9b03a, 0x8c3b6a]; for (let i = 0; i < 4; i++) { const x = a - 1.05 + i * 0.7; K.box(x - 0.32, 0, 0.2, x + 0.32, 0.42, 0.72, OAK); things.crate(K, x, 0.42, 0.48, F[i]); } K.box(b - 0.75, 0, 0.15, b + 0.65, 0.92, 0.75, 0xdfe8ea); K.box(b - 0.75, 0.92, 0.15, b + 0.65, 1.0, 0.75, 0x9fb4ba); K.in(b - 0.05, 0.5, 0.76, 0, () => K.sign('ICE', 1.0, 0.5, { bg: 0xdfe8ea, fg: '#2f6fa8', line: false, weight: 800 })); for (let i = 0; i < 3; i++) K.bush(0.17, b + 1.0, 0.2 + i * 0.05, 0.4 + i * 0.3, 0xe08a35); },
  post(K, a, b, dr) { K.in(b + 0.6, 0, 0.75, 0, () => { K.box(-0.3, 0.16, -0.27, 0.3, 1.0, 0.27, 0x2f5a8a); K.slab([[-0.3, 1.0], [0.3, 1.0], [0.26, 1.18], [0.14, 1.28], [-0.14, 1.28], [-0.26, 1.18]], -0.27, 0.27, 0x2f5a8a); for (const x of [-0.24, 0.24]) K.box(x - 0.04, 0, -0.22, x + 0.04, 0.16, 0.22, 0x23424c); K.box(-0.2, 0.94, 0.27, 0.2, 1.0, 0.33, 0x1f3f60); K.in(0, 0.62, 0.275, 0, () => K.sign('MAIL', 0.44, 0.2, { bg: 0xf2efe6, fg: '#2f5a8a', line: false, weight: 800 })); }); things.box_tree(K, a - 1.1, 0.5); things.box_tree(K, a + 1.15, 0.5); },
  bar(K, a, b) { for (const x of [b, b + 0.0]) K.lathe([[0.3, 0], [0.37, 0.42], [0.3, 0.88], [0, 0.88]], 9, 0x7a5030, x, 0, 0.6); K.lathe([[0.36, 0.2], [0.37, 0.26]], 9, IRON, b, 0, 0.6); K.lathe([[0.36, 0.62], [0.35, 0.68]], 9, IRON, b, 0, 0.6); K.box(a - 0.9, 0.42, 0.25, a + 0.9, 0.49, 0.62, 0x5a3520); for (const s of [-0.7, 0.7]) K.box(a + s - 0.05, 0, 0.28, a + s + 0.05, 0.42, 0.6, IRON); things.lantern(K, b, 0.88, 0.6, 0.8); },
  inn(K, a, b, dr) { for (const s of [-1, 1]) things.box_tree(K, dr + s * 1.15, 0.55); K.box(b - 0.75, 0.42, 0.3, b + 0.75, 0.48, 0.72, 0x35543a); K.box(b - 0.75, 0.6, 0.28, b + 0.75, 0.95, 0.33, 0x35543a); for (const s of [-0.65, 0.65]) K.box(b + s - 0.04, 0, 0.3, b + s + 0.04, 0.9, 0.68, 0x35543a, { skip: 'u' }); K.box(a - 0.3, 0, 0.35, a + 0.25, 0.42, 0.65, 0x7a3b2c); K.box(a - 0.12, 0.42, 0.4, a + 0.26, 0.66, 0.62, 0xc99a3a); },
  hardware(K, a, b, dr) { K.in(a - 0.3, 0, 0.75, 0.2, () => { K.slab([[-0.42, 0.62], [-0.2, 0.3], [0.3, 0.3], [0.5, 0.62]], -0.28, 0.28, 0x2f7a50); K.lathe([[0.17, -0.03], [0.17, 0.03], [0, 0.03]], 9, 0x2a2724, 0, 0, 0); for (const s of [-0.2, 0.2]) { K.rod([0.5, 0.3, s], [-0.95, 0.52, s * 1.3], 0.02, 0xb98a4a, 4); K.rod([-0.2, 0.32, s], [-0.3, 0, s], 0.02, 0xb98a4a, 4); } K.in(0.42, 0.17, 0, 0, () => { K.in(0, 0, 0, 0, () => things.wheel(K, 0.17)); }); });
    for (let i = 0; i < 5; i++) K.rod([b - 0.9 + i * 0.13, 0, 0.55], [b - 0.95 + i * 0.13, 1.55, 0.1], 0.018, 0xb98a4a, 4); for (let i = 0; i < 5; i++) K.box(b - 1.03 + i * 0.13 , 1.5, 0.06, b - 0.92 + i * 0.13, 1.72, 0.12, [0x6a7276, 0xc0392b, 0x2f7a50][i % 3]);
    for (const x of [0, 0.36]) K.rod([b + 0.35 + x, 0, 0.6], [b + 0.35 + x, 2.3, 0.08], 0.025, 0xd9a62e, 4); for (let i = 1; i < 8; i++) K.rod([b + 0.35, i * 0.28, 0.6 - i * 0.063], [b + 0.71, i * 0.28, 0.6 - i * 0.063], 0.017, 0xd9a62e, 4); for (let i = 0; i < 3; i++) K.lathe([[0.13, 0], [0.17, 0.3], [0.14, 0.29], [0, 0.22]], 8, [0xb9bdbb, 0x3a6fb0, 0xb9bdbb][i], a + 0.95, i * 0.1, 0.5); },
  bakery(K, a, b, dr) { things.tub(K, a - 1.1, 0.55); things.tub(K, b + 1.1, 0.55, 2); things.board(K, dr + 1.2, 1.35, 0.25, 'Warm\nrolls\nat 7', 0x6a3a2a); K.in(b - 0.2, 0, 0.95, 0, () => { things.table(K, 0, 0); things.chair(K, 0.6, 0.1, -Math.PI / 2, 0xe39a94); }); },
  books(K, a, b, dr) {
    for (const [x, t] of [[a - 0.1, 0.12], [b + 0.5, -0.15]]) K.in(x, 0, 0.75, t, () => {       // two barrows of cheap ones, wheeled out each morning
      const S = [0x8c3b2e, 0x2f5d62, 0xc99a3a, 0x3d5a3c, 0x6a4a7a, 0xd9c6a4, 0x35507a, 0xb0683a]; for (const s of [-0.68, 0.68]) { K.box(s - 0.03, 0.12, -0.2, s + 0.03, 1.15, 0.2, 0xd9a62e, { skip: 'd' }); for (const z of [-0.14, 0.14]) K.in(s, 0.07, z, 0, () => K.lathe([[0.07, -0.02], [0.07, 0.02], [0, 0.02]], 6, 0x2a2724), Math.PI / 2); }
      for (const [j, y] of [0.2, 0.68].entries()) { K.box(-0.65, y, -0.2, 0.65, y + 0.04, 0.2, 0xd9a62e, { skip: 'lr' }); for (let i = 0; i < 10; i++) { const u = -0.62 + i * 0.124, h = 0.27 + 0.07 * ((i * 5 + j) % 3); if ((i + j * 4) % 9) K.box(u, y + 0.04, -0.1, u + 0.108, y + h, 0.14, S[(i * 3 + j * 5) % 8], { skip: 'dblr' }); } }
    }); things.board(K, dr + 1.15, 1.35, 0.25, 'More\nupstairs', 0x24404e);
  },
  records(K, a, b, dr) {                                                       // the big one stands over the roof line, a ring of neon round it
    const R = 1.5, y = 7.95; K.in(0, y, 0.22, 0, () => { K.rod([-0.9, -2.0, -0.1], [-0.9, -1.0, -0.1], 0.05, IRON, 4); K.rod([0.9, -2.0, -0.1], [0.9, -1.0, -0.1], 0.05, IRON, 4); disc(K, R); const m = 18; K.lamp([1, 0.32, 0.12], () => { for (let i = 0; i < m; i++) { const p = i * 2 * Math.PI / m, q = p + 2 * Math.PI / m, c = 1.06 * R; K.rod([c * Math.cos(p), c * Math.sin(p), 0.02], [c * Math.cos(q), c * Math.sin(q), 0.02], 0.04, 0xf08a3c, 4); } }); });
    for (let k = 0; k < 2; k++) K.in(b - 0.35 + k * 0.85, 0, 0.6, 0.1 - k * 0.25, () => { K.box(-0.36, 0, -0.24, 0.36, 0.36, 0.24, 0x2f8f9c, { skip: 'ud' }); for (let i = 0; i < 6; i++) K.box(-0.31, 0.06, -0.2 + i * 0.066, 0.31, 0.54 - 0.03 * (i % 2), -0.18 + i * 0.066, [0xe8b64a, 0xd9502e, CREAM, 0x6a4a9a, 0x3f7a4a][(i + k * 2) % 5], { skip: 'dlr' }); }); things.board(K, dr + 1.15, 1.35, 0.25, 'Flip it\nover', 0x4a3a5a); K.box(a - 0.75, 0.42, 0.28, a + 0.75, 0.49, 0.66, 0xf08a3c); for (const s of [-0.6, 0.6]) K.box(a + s - 0.05, 0, 0.32, a + s + 0.05, 0.42, 0.62, 0x231c2e);
  },
  barber(K, a, b, dr) {
    for (const s of [-1, 1]) { things.pole(K, dr + s * 1.0, 1.35, 0.5, 1.45, 0.17); K.lathe([[0.22, 0], [0.2, 0.08], [0.06, 0.16], [0.05, 1.2]], 8, 0x2a4a8a, dr + s * 1.0, 0, 0.5); }
    K.box(a - 0.8, 0.42, 0.28, a + 0.8, 0.49, 0.66, 0xb3282e); for (const s of [-0.65, 0.65]) K.box(a + s - 0.05, 0, 0.32, a + s + 0.05, 0.42, 0.62, IRON); things.board(K, b + 0.2, 1.1, 0.2, 'Next!', 0x2a4a8a);
  },
  cinema(K, a, b, dr, w) {                                                    // a canopy out over the pavement with what is on tonight, bulbs all round its edge
    const x = (a + b) / 2, W = 3.1, y = 3.32, z = 1.5; K.box(x - W, y, 0.1, x + W, y + 0.72, z, 0x7a2330, { skip: 'b' }); K.box(x - W - 0.06, y + 0.72, 0.1, x + W + 0.06, y + 0.8, z + 0.06, BRASS, { skip: 'b' }); K.box(x - W - 0.06, y - 0.06, 0.1, x + W + 0.06, y, z + 0.06, BRASS, { skip: 'b' }); K.drift([[x - W, y + 0.8, z], [x + W, y + 0.8, z], [x + W, y + 0.8, 0.12], [x - W, y + 0.8, 0.12]], 0.14);
    K.in(x, y + 0.36, z + 0.012, 0, () => K.sign('LONG WAY DOWN\nTonight at 7  ·  Bikes in free', W * 2 - 0.3, 0.6, { bg: 0xf6ecd2, fg: '#3a2420', line: false, weight: 700, glow: 0.55 }));
    K.lamp([1, 0.72, 0.36], () => { for (let i = 0; i < 17; i++) K.ball(0.045, x - W + i * W / 8, y - 0.03, z + 0.07, 0xf8ecca, { n: 4 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) K.ball(0.045, x + s * (W + 0.07), y - 0.03, 0.4 + i * 0.4, 0xf8ecca, { n: 4 }); K.face([[x - W + 0.2, y - 0.065, 0.3], [x + W - 0.2, y - 0.065, 0.3], [x + W - 0.2, y - 0.065, z - 0.1], [x - W + 0.2, y - 0.065, z - 0.1]], 0xf6e3b4); });
    for (const s of [-1, 1]) { K.post(0.03, 0.9, BRASS, dr + s * 1.0, 0, 1.0, 5); K.ball(0.05, dr + s * 1.0, 0.94, 1.0, BRASS, { n: 5 }); }
  },
  pharmacy() {},
};
// The painted front of a shop, w across, from the ground to the top of its name board at 4.15 m: a window, the door set back in its lobby, a window, and
// maybe a second door at one end up to the rooms over it.
function shopFront(K, w, shop, o) {
  const L = { ...TRADE[shop], ...o }, col = L.front, p = 0.42, up = L.flat ? 1.5 : 0, e = L.flip ? -1 : 1, dw = 1.12, lobby = 1.7, win = (w - 2 * p - up - lobby - 0.5) / 2;
  const start = -w / 2 + p + up, a = start + win / 2 + 0.1, dr = start + win + 0.25 + lobby / 2, b = dr + lobby / 2 + 0.15 + win / 2;
  const A = e * a, D = e * dr, Bx = e * b, y0 = L.small ? 0.85 : 0.55, H = 3.2 - y0, pale = dim(col, 1.45);
  const room = ROOMS[shop] && 'shop'; if (room) ROOMS[shop](K, { x0: Math.min(e * (start - 0.12), e * (w / 2 - 0.25)), x1: Math.max(e * (start - 0.12), e * (w / 2 - 0.25)), A, B: Bx, D, lobby: dw + 0.3, y0, win, e });
  K.wall(-w / 2, 0, w / 2, 3.45, col, 0, [
    { u: A, y: y0, w: win - 0.1, h: H, draw: (k, q) => showWindow(k, { ...q, room, id: 'shop-a', shop, side: 1, sash: L.sash, small: L.small }) },
    { u: Bx, y: y0, w: win - 0.1, h: H, draw: (k, q) => showWindow(k, { ...q, room, id: 'shop-b', shop, side: -1, sash: L.sash, small: L.small }) },
    { u: D, y: 0, w: dw + 0.3, h: 3.0, draw: (k, q) => { k.box(-q.w / 2, 0, -0.95, q.w / 2, 0.05, 0.02, 0x9a948a, { skip: 'bdlr', tex: SETT }); doorway(k, { ...q, id: 'door', deep: 0.9, color: DOORS[shop] ?? col, frame: L.sash, wall: col, glass: 0.62, light: 0.62, shop: true, room }); } },
    ...(up ? [{ u: e * (-w / 2 + p + up / 2 - 0.1), y: 0, w: 0.98, h: 2.72, draw: (k, q) => doorway(k, { ...q, id: 'flat-door', color: L.flatDoor ?? 0x4a5f52, frame: L.sash, glass: 0, light: 0.42, number: String(L.number ?? 4) }) }] : []),
  ]);
  for (const x of [A, Bx]) for (const s of [-1, 1]) { const u = x + s * win / 4, h = win / 4 - 0.12; K.face([[u - h, 0.12, 0.01], [u + h, 0.12, 0.01], [u + h, y0 - 0.12, 0.01], [u - h, y0 - 0.12, 0.01]], pale, { snow: 0 }); K.face([[u - h + 0.05, 0.17, 0.014], [u + h - 0.05, 0.17, 0.014], [u + h - 0.05, y0 - 0.17, 0.014], [u - h + 0.05, y0 - 0.17, 0.014]], dim(col, 0.8), { snow: 0 }); }
  for (const u of [-w / 2 + p / 2, w / 2 - p / 2, D - lobby / 2 - 0.02, D + lobby / 2 + 0.02, ...(up ? [e * (-w / 2 + p + up - 0.04)] : [])]) { K.box(u - 0.13, 0, 0, u + 0.13, 3.45, 0.09, pale, { skip: 'bd' }); K.box(u - 0.17, 0, 0, u + 0.17, 0.34, 0.13, col, { skip: 'bd' }); K.box(u - 0.17, 3.2, 0, u + 0.17, 3.42, 0.14, L.sash, { skip: 'b' }); }
  // the board over it, with its name, a cornice and a lamp or two to read it by
  const tone = L.board ?? col; K.box(-w / 2, 3.45, 0, w / 2, 4.1, 0.14, tone, { skip: 'b' }); K.box(-w / 2 - 0.1, 4.1, -0.02, w / 2 + 0.1, 4.2, 0.32, L.sash, { skip: 'b' }); K.box(-w / 2 - 0.05, 4.02, 0, w / 2 + 0.05, 4.1, 0.22, L.sash, { skip: 'b' });
  K.in(0, 3.75, 0.146, 0, () => K.sign(L.sign, Math.min(w - 1.6, 7.2), 0.54, { bg: tone, fg: L.ink ?? '#f6e7c2', line: false, glow: L.board ? 0.05 : 0.22, font: L.font }));
  for (const x of [-w * 0.26, w * 0.26]) things.lamp_arm(K, x, 4.24, 0.08, 0.62);
  if (L.awning) { const c = L.awning.length > 1 ? L.awning : [L.awning[0], dim(L.awning[0], 0.93)], fr = L.sash; for (const x of L.round ? [A, Bx] : [null]) awning(K, x ?? (A + Bx) / 2, 3.36, x == null ? Math.abs(Bx - A) + win + 0.1 : win + 0.2, L.round ? 0.95 : 1.35, L.round ? 0.72 : 0.62, c, { round: L.round }); }
  OUTSIDE[shop](K, A, Bx, D, w);
  if (ICONS[shop]) hanging(K, shop, e * (w / 2 - 0.28), 5.15, 0.02);
  return { A, Bx, D };
}
const backDoor = u => ({ u, y: 0, w: 1, h: 2.3, draw: (k, q) => doorway(k, { ...q, id: 'back-door', color: 0x4a5a58, glass: 0.4, light: 0 }) });
// What a shop is goes by its sign, unless it is told (`shop`).
const TRADES = [['diner', /diner/i], ['books', /books/i], ['records', /records/i], ['barber', /barber|back (&|and) sides/i], ['coop', /co-?op/i], ['bikes', /cycles|bikes|wheels/i], ['bakery', /bak|bread|loaf|crumb/i], ['cafe', /cup|caf|coffee/i], ['post', /post/i], ['bar', /good enough|tap|bar\b|lamplighter|tavern/i], ['inn', /\binn\b|rest\b|motel/i], ['hardware', /hardware|bolts/i], ['cinema', /rialto|cinema|picture/i]];
const HOURS = { bar: { shut: 26 }, bakery: { shut: 20, opens: 4 }, cafe: { shut: 21, opens: 6 }, cinema: { shut: 24 }, diner: { shut: 25, opens: 5 }, inn: { shut: 36 }, barber: { shut: 20 }, books: { shut: 22 }, records: { shut: 22 }, pharmacy: { shut: 20, opens: 8 }, library: { shut: 21, opens: 8 }, station: { shut: 25, opens: 5 } };   // when the lights in the windows go out and on (ownBuildings.js)
const pick = (o, wood) => {
  let shop = TRADE[o.shop] ? o.shop : TRADES.find(([, says]) => says.test(o.sign))?.[0] ?? 'store', L = { ...TRADE[shop === 'diner' && !wood ? shop = 'cafe' : shop] }, r = dice((o.seed ?? 1) + 31), body = o.color ?? L[wood ? 'wood' : 'brick'];
  return { shop, body, L: { ...L, sign: o.sign ?? L.sign, trim: o.trim ?? L.trim, flip: r() < 0.5, number: 2 + 2 * (r() * 20 | 0), flat: true }, r };
};

function shopBrick(o = {}) {
  const { shop, body, L, r } = pick(o, false), K = new Kit((o.seed ?? 1) * 3 + 5), W = 5.5, F = 4.85, Bk = -5, top = 7.9;
  const up = { y: 5.05, h: 1.75, w: 1.08, frame: 0xf0ebdf, sash: L.trim === L.front ? 0xf0ebdf : L.sash, head: L.head === 'arch' ? 0 : L.head, arch: L.head === 'arch', stone: STONE, mx: 2, my: 2, sill: 1, pick: r() * 4 | 0 };
  const n = L.head === 'arch' ? 5 : 4, row = Array.from({ length: n }, (_, i) => ({ ...up, ...(shop === 'books' && { books: true, h: 1.95 }), id: `flat-${i}`, u: (i - (n - 1) / 2) * (n === 5 ? 2 : 2.5), box: L.boxes && i % 2 === 0 ? 0x5a4632 : undefined }));
  const low = u => ({ u, y: 1.2, w: 1, h: 1.5, frame: 0xf0ebdf, head: 'brick' }), hi = u => ({ ...up, u, box: undefined, arch: false, head: 'brick', w: 1, h: 1.6 });
  K.in(0, 0, F, 0, () => { shopFront(K, 11, shop, L); K.wall(-W, 4.2, W, top, body, BRICK, row); });
  K.in(0, 0, Bk, Math.PI, () => K.wall(-W, 0, W, top, body, BRICK, [backDoor(-3.6), low(-1.4), low(1.4), { ...low(3.8), w: 1.4 }, hi(-3.6), hi(-1.2), hi(1.2), hi(3.6)]));
  const Z = (F + Bk) / 2, d = (F - Bk) / 2;
  for (const s of [1, -1]) K.in(s * W, 0, Z, s * Math.PI / 2, () => { K.wall(-d, 0, d, top, body, BRICK, [low(-s * 0.4), hi(-2.9), hi(0), hi(2.9)]); if (s > 0) K.in(-1.6 * s, 3.7, 0.012, 0, () => K.sign(L.sign.split(' ').slice(-1)[0].toUpperCase(), 4.2, 0.95, { bg: rgbHex(dim(body, 0.72)), fg: '#e9dcc0', weight: 800, font: 'Georgia, serif' })); });
  // stone at the corners, a band under the upper windows, then the cornice and whatever stands over it
  for (const s of [-1, 1]) K.in(0, 0, F, 0, () => { K.box(s * W - 0.28 + (s < 0 ? 0.24 : -0.0) - (s > 0 ? 0.24 : 0), 4.2, 0, s * W + (s < 0 ? 0.52 : 0), top, 0.1, dim(body, 0.92), { skip: 'bd', tex: BRICK }); });
  K.in(0, 0, F, 0, () => {
    K.box(-W, 4.72, 0, W, 4.86, 0.08, STONE, { skip: 'b' });
    const c = L.trim, y = top - 0.28; K.box(-W - 0.08, y, -0.2, W + 0.08, y + 0.18, 0.2, c, { skip: 'b' }); K.box(-W - 0.2, y + 0.18, -0.2, W + 0.2, y + 0.34, 0.42, c, { skip: 'b' }); K.drift([[-W - 0.2, y + 0.34, 0.42], [W + 0.2, y + 0.34, 0.42], [W + 0.2, y + 0.34, 0], [-W - 0.2, y + 0.34, 0]], 0.1);
    for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 0.69; K.slab([[x - 0.07, y - 0.24], [x + 0.07, y - 0.24], [x + 0.07, y + 0.18], [x - 0.07, y + 0.18]], 0.0, 0.32, dim(c, 0.92), { noBack: true, edges: [1, 1, 0, 1] }); }
    const t = top + 0.05, q = { L: 0 };
    if (L.top === 'step') { K.slab([[-W, t], [W, t], [W, t + 0.5], [-W, t + 0.5]], -0.3, 0, body, { tex: BRICK }); K.slab([[-1.9, t + 0.5], [1.9, t + 0.5], [1.9, t + 1.05], [-1.9, t + 1.05]], -0.3, 0, body, { tex: BRICK }); K.box(-1.98, t + 1.05, -0.36, 1.98, t + 1.17, 0.08, STONE); for (const s of [-1, 1]) K.box(Math.min(s * W, s * 1.9), t + 0.5, -0.36, Math.max(s * W, s * 1.9), t + 0.6, 0.07, STONE); }
    else if (L.top === 'curve') { const S = 10, P = i => { const a = i * Math.PI / S; return [2.9 * Math.cos(a), t + 0.42 + 0.72 * Math.sin(a)]; }; K.slab([[-W, t], [W, t], [W, t + 0.42], [-W, t + 0.42]], -0.3, 0, body, { tex: BRICK }); K.slab(Array.from({ length: S + 1 }, (_, i) => P(i)), -0.3, 0, body, { tex: BRICK }); for (let i = 0; i < S; i++) { const a = P(i), b = P(i + 1); K.slab([a, [a[0] * 1.03, a[1] + 0.11], [b[0] * 1.03, b[1] + 0.11], b], -0.36, 0.08, STONE); } for (const s of [-1, 1]) K.box(Math.min(s * W, s * 2.95), t + 0.42, -0.36, Math.max(s * W, s * 2.95), t + 0.52, 0.07, STONE); }
    else if (L.top === 'gable') { K.slab([[-W, t], [W, t], [W, t + 0.35], [-W, t + 0.35]], -0.3, 0, body, { tex: BRICK }); K.slab([[-3, t + 0.35], [3, t + 0.35], [0, t + 1.5]], -0.3, 0, L.trim); for (const s of [-1, 1]) { K.slab(s > 0 ? [[3.1, t + 0.3], [3.25, t + 0.42], [0, t + 1.68], [0, t + 1.5]] : [[0, t + 1.5], [0, t + 1.68], [-3.25, t + 0.42], [-3.1, t + 0.3]], -0.36, 0.16, STONE); K.box(Math.min(s * W, s * 3), t + 0.35, -0.36, Math.max(s * W, s * 3), t + 0.45, 0.07, STONE); } }
    else if (L.top === 'spines') {                                            // the whole street front ends in a shelf of enormous books
      K.box(-W - 0.1, t, -0.45, W + 0.1, t + 0.12, 0.16, OAK); const S = [0xb8402f, 0xe8b64a, 0x2f7f8c, 0xf0e6cf, 0x3d6a45, 0x7a4a7a, 0xd9782e, 0x35507a]; let x = -W + 0.05, i = 0;
      while (x < W - 0.3) { const wide = Math.min(W - 0.05 - x, 0.46 + 0.5 * r()), tall = 1.05 + 0.75 * r(), c = S[(i * 3 + (i >> 2)) % 8]; K.box(x, t + 0.12, -0.42, x + wide - 0.03, t + 0.12 + tall, 0.08, c, { skip: 'd' }); for (const v of [0.14, 0.8]) K.face([[x + 0.04, t + 0.12 + tall * v, 0.085], [x + wide - 0.07, t + 0.12 + tall * v, 0.085], [x + wide - 0.07, t + 0.12 + tall * v + 0.09, 0.085], [x + 0.04, t + 0.12 + tall * v + 0.09, 0.085]], c === 0xf0e6cf ? 0xb8402f : 0xf0e6cf, { snow: 0 }); x += wide; i++; }
    }
    else { K.slab([[-W, t], [W, t], [W, t + 0.62], [-W, t + 0.62]], -0.3, 0, body, { tex: BRICK }); K.box(-W - 0.06, t + 0.62, -0.36, W + 0.06, t + 0.74, 0.07, STONE); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 2.7; K.face([[x - 1, t + 0.16, 0.01], [x + 1, t + 0.16, 0.01], [x + 1, t + 0.48, 0.01], [x - 1, t + 0.48, 0.01]], dim(body, 0.8), { tex: BRICK }); } }
    if (shop === 'hardware') K.in(0.2, t + 1.18, 0.1, 0, () => {                // a spanner as long as a car, and the nut it is for
      const c = 0xe8b64a, jaw = s => [[[1.75, 0.2], [2.05, 0.52], [2.75, 0.62], [2.62, 0.24], [2.2, 0.2], [2.2, 0]], [[1.75, 0.2], [2.2, 0], [1.75, -0.2]]].map(q => (s > 0 ? q : q.map(([x, y]) => [x, -y]).reverse()));
      K.slab([[-1.9, -0.2], [1.75, -0.2], [1.75, 0.2], [-1.9, 0.2]], -0.09, 0.09, c); K.face([[-1.5, -0.09, 0.095], [1.4, -0.09, 0.095], [1.4, 0.09, 0.095], [-1.5, 0.09, 0.095]], dim(c, 0.72), { snow: 0 }); K.slab(jaw(1)[0], -0.11, 0.11, c); K.slab(jaw(-1)[0], -0.11, 0.11, c); K.slab([[1.75, -0.2], [2.2, 0], [1.75, 0.2]], -0.11, 0.11, c);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, R = 0.56, q = 0.28, P = (k, u) => [-2.3 + k * Math.cos(u), k * Math.sin(u)]; K.slab([P(q, a), P(R, a), P(R, b), P(q, b)], -0.11, 0.11, c, { edges: [0, 1, 0, 1] }); }
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 3, P = (k, u) => [2.72 + k * Math.cos(u), k * Math.sin(u)]; K.slab([P(0.12, a), P(0.27, a), P(0.27, b), P(0.12, b)], -0.13, 0.13, 0xb9c0c2, { edges: [0, 1, 0, 1] }); } for (const x of [-1.2, 1.1]) K.rod([x, -0.5, -0.15], [x, -0.15, 0], 0.05, IRON, 4);
    }, 0, 0.05);
    if (shop === 'inn') {                                                       // its sign stands out from the wall, a letter to a floor; a balcony along the rooms
      const x = (L.flip ? -1 : 1) * (W - 0.35); K.in(x, 6.35, 0.75, Math.PI / 2, () => { K.box(-0.46, -1.5, -0.09, 0.46, 1.5, 0.09, 0x2f4a5c, { skip: '' }); for (const s of [0, Math.PI]) K.in(0, 0, 0, s, () => { for (let i = 0; i < 3; i++) K.in(0, 0.95 - i * 0.95, 0.096, 0, () => K.sign('INN'[i], 0.8, 0.86, { bg: 0x2f4a5c, line: false, weight: 800, glow: 0.8 })); }); K.lamp([1, 0.66, 0.3], () => { for (const z of [-0.47, 0.47]) for (let i = 0; i < 8; i++) K.ball(0.05, z, -1.4 + i * 0.4, 0, 0xf8ecca, { n: 4 }); }); }); for (const y of [5.1, 7.6]) K.rod([x, y, 0], [x, y, 0.4], 0.04, IRON, 4);
    }
    if (!['flat', 'spines'].includes(L.top)) K.in(0, t + (L.top === 'step' ? 0.76 : L.top === 'gable' ? 0.72 : 0.72), 0.012, 0, () => K.sign(String(1884 + (r() * 40 | 0)), 1.1, 0.4, { bg: 0xcfc8b6, fg: '#5a4a3a', line: false }));
  });
  flatRoof(K, -W, Bk, W, F - 0.28, top - 0.2, 0.5, body, BRICK);
  const wall = top + 0.3; for (const s of [-1, 1]) K.in(s * W, 0, Z, s * Math.PI / 2, () => K.wall(-d, top, d, wall, body, BRICK)); K.in(0, 0, Bk, Math.PI, () => K.wall(-W, top, W, wall, body, BRICK));
  things.chimney(K, (L.flip ? -1 : 1) * 4.7, -2.4, top - 0.2, top + 1.5, 1, 0.6, dim(body, 0.9)); K.box(-1.4, top - 0.2, -3, -0.2, top + 0.55, -1.8, 0x6a6f6c); K.drift([[-1.4, top + 0.55, -1.8], [-0.2, top + 0.55, -1.8], [-0.2, top + 0.55, -3], [-1.4, top + 0.55, -3]], 0.18); K.post(0.09, 0.8, 0x8a9296, 1.8, top - 0.2, -3.2, 6);
  things.pipe(K, (L.flip ? 1 : -1) * 5.1, 0, top - 0.3, F + 0.02); K.in(0, 0, Bk, Math.PI, () => things.pipe(K, 4.9, 0, top - 0.1, 0.01));
  return K.finish({ hours: HOURS[shop] });
}
const rgbHex = c => C.setRGB(...c).getHex();

function shopWood(o = {}) {
  const { shop, body, L, r } = pick(o, true), K = new Kit((o.seed ?? 1) * 5 + 2), W = 4.5, F = 4.4, Bk = -4.5, roof = o.roof ?? [0x5a5f60, 0x6b4a3c, 0x4f5f58][r() * 3 | 0], trim = shop === 'barber' ? L.trim : L.style === 'gable' || L.style === 'porch' ? 0xf2efe6 : L.trim;
  if (shop === 'diner') return diner(K, o.sign ?? L.sign);
  L.flat = false; const eave = L.style === 'porch' ? 5.6 : 4.9, porch = L.style === 'porch';
  const win = (u, y, more = {}) => ({ u, y, w: 1, h: 1.35, frame: trim, mx: 2, my: 2, head: 'cap', shutters: L.shutters, box: L.boxes ? 0x5a4632 : undefined, pick: (r() * 4) | 0, ...more }), low = u => win(u, 1.15, { shutters: undefined, box: undefined, h: 1.4 });
  const Z = (F + Bk) / 2, d = (F - Bk) / 2;
  K.in(0, 0, F, 0, () => shopFront(K, 9, shop, { ...L, awning: porch ? null : L.awning }));
  const corner = h => { for (const x of [-1, 1]) for (const z of [F, Bk]) { const a = x * W, s = z > 0 ? 1 : -1; if (z < 0 || 1) { K.box(Math.min(a, a - x * 0.16), z > 0 ? 4.2 : 0, s > 0 ? z : z - 0.035, Math.max(a, a - x * 0.16), h, s > 0 ? z + 0.035 : z, trim, { skip: 'd' }); K.box(x > 0 ? a : a - 0.035, 0, Math.min(z, z - s * 0.16), x > 0 ? a + 0.035 : a, h, Math.max(z, z - s * 0.16), trim, { skip: 'd' }); } } };
  const sides = (top, ups) => { for (const s of [1, -1]) K.in(s * W, 0, Z, s * Math.PI / 2, () => { K.wall(-d, 0, d, top, body, CLAP, [low(-2), low(1.6), ...ups.map((u, i) => win(u, top - 1.95, { h: 1.3, id: `side${s > 0 ? 'r' : 'l'}${i}`, box: undefined }))]); K.box(-d - 0.03, 0, 0, d + 0.03, 0.32, 0.05, GRANITE, { skip: 'bd' }); }); };
  if (L.style === 'gable') {                                                  // its gable to the square, a window up under the peak
    const rise = 2.7;
    sides(eave, []);
    for (const [z, t] of [[F, 0], [Bk, Math.PI]]) K.in(0, 0, z, t, () => {
      K.wall(-W, t ? 0 : 4.2, W, eave, body, CLAP, t ? [backDoor(-2.6), low(0), low(2.6)] : []);
      // the gable: its windows' strip first, then the sloping corners beside and over it
      const h = 1.55, k = W / rise, a = 2.5, e2 = eave + rise * (1 - a / W);
      K.wall(-a, eave, a, e2, body, CLAP, [win(-1.15, eave - 0.02 + 0.0, { h: 1.05, id: t ? 'back-a' : 'flat-a', sill: 1 }), win(1.15, eave - 0.02 + 0.0, { h: 1.05, id: t ? 'back-b' : 'flat-b' })].map(q => ({ ...q, y: eave + 0.08, shutters: undefined, h: e2 - eave - 0.16 })));
      K.face([[a, eave, 0], [W, eave, 0], [a, e2, 0]], body, { tex: CLAP }); K.face([[-W, eave, 0], [-a, eave, 0], [-a, e2, 0]], body, { tex: CLAP }); K.face([[-a, e2, 0], [a, e2, 0], [0, eave + rise, 0]], shop === 'bar' ? dim(body, 1.25) : dim(trim, 0.95), { tex: SHINGLE });
      K.box(-a - 0.1, e2 - 0.05, 0, a + 0.1, e2 + 0.06, 0.06, trim, { skip: 'b' });
      if (!t) { K.lathe([[0.3, 0], [0.3, 0.04]], 10, trim, 0, 0, 0, {}); }
    });
    K.in(0, 0, 0, Math.PI / 2, () => gable(K, -F, -Bk, -W, W, eave, rise, roof, trim, { over: 0.4, end: 0.4 }));
    things.chimney(K, 2.2, -2, eave + 1, eave + rise + 0.7);
    corner(eave);
  } else if (L.style === 'false') {                                           // a tall square front with a plain roof behind it
    const T = 7.3, rise = 1.5; sides(eave, []);
    K.in(0, 0, F, 0, () => {
      K.wall(-W, 4.2, W, T - 0.55, body, CLAP, [-2.7, 0, 2.7].map((u, i) => win(u, 4.72, { h: 1.35, id: `flat-${i}` })));
      const step = 2.6; K.slab([[-step, T - 0.55], [step, T - 0.55], [step, T], [-step, T]], -0.16, 0, body, { tex: CLAP }); for (const s of [-1, 1]) K.slab(s > 0 ? [[step, T - 0.55], [W, T - 0.55], [step, T - 0.12]] : [[-W, T - 0.55], [-step, T - 0.55], [-step, T - 0.12]], -0.16, 0, body, { tex: CLAP });
      K.box(-step - 0.14, T, -0.22, step + 0.14, T + 0.16, 0.3, trim); K.drift([[-step - 0.14, T + 0.16, 0.3], [step + 0.14, T + 0.16, 0.3], [step + 0.14, T + 0.16, -0.2], [-step - 0.14, T + 0.16, -0.2]], 0.12); for (let i = 0; i < 7; i++) K.box((i - 3) * 0.8 - 0.06, T - 0.3, 0, (i - 3) * 0.8 + 0.06, T, 0.22, trim, { skip: 'bu' });
      for (const s of [-1, 1]) { const a = [s * step, T - 0.12], b = [s * (W + 0.05), T - 0.56], q = [[b[0], b[1]], [b[0], b[1] + 0.12], [a[0], a[1] + 0.12], a]; K.slab(s > 0 ? q : q.reverse(), -0.22, 0.14, trim); }
      K.face([[W, 4.2, -0.16], [-W, 4.2, -0.16], [-W, T - 0.55, -0.16], [W, T - 0.55, -0.16]], dim(body, 0.8), { tex: BOARDS }); for (const s of [-1, 1]) K.face((s > 0 ? [[W, 4.2, 0], [W, 4.2, -0.16], [W, T - 0.55, -0.16], [W, T - 0.55, 0]] : [[-W, 4.2, -0.16], [-W, 4.2, 0], [-W, T - 0.55, 0], [-W, T - 0.55, -0.16]]), trim);
    });
    K.in(0, 0, Bk, Math.PI, () => { K.wall(-W, 0, W, eave, body, CLAP, [backDoor(-2.6), low(0), low(2.6)]); K.face([[-W, eave, 0], [W, eave, 0], [0, eave + rise, 0]], body, { tex: CLAP }); });
    K.in(0, 0, 0, Math.PI / 2, () => gable(K, -F + 0.45, -Bk, -W, W, eave, rise, roof, trim, { over: 0.3, end: 0.1 }));      // short of the windows in the false front
    things.chimney(K, -2.4, -2.4, eave + 0.4, eave + rise + 1.1); corner(eave);
  } else {                                                                    // eaves to the square: a full floor of rooms, a dormer or two, and a porch along the shop
    const rise = 2.0; sides(eave, [-1.9, 1.9]);
    K.in(0, 0, F, 0, () => K.wall(-W, 4.2, W, eave, body, CLAP)); K.in(0, 0, Bk, Math.PI, () => K.wall(-W, 0, W, eave, body, CLAP, [backDoor(-2.6), low(0), low(2.6), win(-1.8, 3.5), win(1.8, 3.5)]));
    for (const s of [1, -1]) K.in(s * W, 0, Z, s * Math.PI / 2, () => { K.face([[-d, eave, 0], [d, eave, 0], [0, eave + rise, 0]], body, { tex: CLAP }); K.lathe([[0.32, 0.03], [0, 0.031]], 8, 0x4a5f68, 0, 0, 0); });
    K.in(0, 0, 0, 0, () => gable(K, -W, W, Bk, F, eave, rise, roof, trim, { over: 0.35, end: 0.35 }));
    for (const [i, x] of [-2.35, 0, 2.35].entries()) { const y = eave + 0.05, z = F - 0.55, h = 1.2; K.in(x, 0, z, 0, () => { K.wall(-0.72, y - 0.3, 0.72, y + h, body, CLAP, [{ u: 0, y: y + 0.02, w: 0.84, h: 1.06, frame: trim, id: `flat-${i}`, head: 0 }]); K.face([[-0.72, y + h, 0], [0.72, y + h, 0], [0, y + h + 0.48, 0]], body, { tex: CLAP }); for (const s of [-1, 1]) { const q = [[s * 0.72, y - 0.3, 0], [s * 0.72, y + h, 0], [s * 0.72, y + h, -2.6], [s * 0.72, y - 0.3, 0]]; K.face(s > 0 ? [[0.72, y - 0.3, 0], [0.72, y + h, -2.8], [0.72, y + h, 0]] : [[-0.72, y - 0.3, 0], [-0.72, y + h, 0], [-0.72, y + h, -2.8]], body, { tex: CLAP }); const t = [[s * 0.9, y + h - 0.1, 0.22], [0, y + h + 0.52, 0.22], [0, y + h + 0.52, -3.4], [s * 0.9, y + h - 0.1, -2.4]]; K.face(s > 0 ? t : t.reverse(), roof, { tex: SHINGLE }); const t2 = [[s * 0.9, y + h - 0.08, 0.22], [0, y + h + 0.54, 0.22], [0, y + h + 0.54, -3.2], [s * 0.9, y + h - 0.08, -2.3]]; K.drift(s > 0 ? t2 : t2.reverse(), 0.12); K.slab(s > 0 ? [[0.94, y + h - 0.22], [0.94, y + h - 0.08], [0, y + h + 0.56], [0, y + h + 0.4]] : [[0, y + h + 0.4], [0, y + h + 0.56], [-0.94, y + h - 0.08], [-0.94, y + h - 0.22]], 0.16, 0.24, trim); } }); }
    things.chimney(K, 3.2, -1.4, eave + 0.8, eave + rise + 0.9); corner(eave);
    K.in(0, 0, F, 0, () => {                                                  // the porch: boards, turned posts, a lean-to roof you see the sign under
      K.box(-4.3, 0, 0, 4.3, 0.18, 1.6, 0x8f8574, { top: BOARDS });
      const y = 3.42, z = 1.62, q = [[-4.6, y - 0.42, z + 0.25], [4.6, y - 0.42, z + 0.25], [4.6, y + 0.02, 0.1], [-4.6, y + 0.02, 0.1]]; K.face(q, roof, { tex: SEAM }); K.drift(q, 0.16); K.face([...q].reverse().map(([a, b, c]) => [a, b - 0.1, c]), dim(trim, 0.75), { snow: 0 }); K.box(-4.6, y - 0.56, z + 0.17, 4.6, y - 0.42, z + 0.25, trim);
      for (const x of [-4.15, -1.45, 1.45, 4.15]) { K.box(x - 0.08, 0.18, z - 0.12, x + 0.08, y - 0.42, z + 0.04, trim, { skip: 'ud' }); for (const s of [-1, 1]) K.rod([x, y - 0.95, z - 0.04], [x + s * 0.4, y - 0.5, z - 0.04], 0.035, trim, 4); }
      if (shop === 'inn') things.lantern(K, 0, y - 1.05, 0.9, 1.1);
    });
  }
  things.pipe(K, W - 0.35, 0, eave - 0.2, Bk - 0.1);
  return K.finish({ hours: HOURS[shop] });
}

// The framebuilder's: an old tin workshop with its gable to the square, a steel window right across it, and the torch lit inside.
function frameShop(o = {}) {
  const K = new Kit((o.seed ?? 1) + 120), W = 4, F = 3, Bk = -3, eave = 2.85, rise = 1.45, wall = o.color ?? 0x7f9296, steel = 0x2b3638, roof = o.roof ?? 0x8a5a44, trim = o.trim ?? 0xe9dfc6, door = 0xc9782e, foot = 0.5;
  frameRoom(K, { W, F, Bk, top: eave - 0.05 });
  const glass = (u, w, id, mx, more) => ({ u, y: 0.85, w, h: 1.85, id, frame: steel, sash: steel, mx, my: 4, head: 0, sill: 1, d: 0.12, room: 'shop', ...more }), low = (h, cut) => { const at = [-h, ...cut, h]; for (let i = 0; i < at.length; i += 2) { K.box(at[i], 0, 0, at[i + 1], foot, 0.07, 0x9a5a44, { skip: 'bd', tex: BRICK }); K.box(at[i] - 0.02, foot, 0, at[i + 1] + 0.02, foot + 0.07, 0.11, STONE, { skip: 'b' }); } };
  K.in(0, 0, F, 0, () => {
    K.wall(-W, 0, W, eave, wall, SEAM, [glass(-1.25, 4.3, 'shop-a', 7), { u: 2.45, y: 0, w: 1.75, h: 2.5, draw: (k, q) => doorway(k, { ...q, id: 'door', two: true, deep: 0.12, color: door, frame: trim, glass: 0.52, shop: true, room: 'shop' }) }]);
    K.face([[-W, eave, 0], [W, eave, 0], [0, eave + rise, 0]], wall, { tex: SEAM }); low(W, [1.45, 3.45]);
    K.box(-W, eave - 0.06, 0, W, eave + 0.04, 0.07, trim, { skip: 'b' });
    // its name, painted on boards by whoever was handiest, with a frame drawn on it
    K.box(-2.2, eave + 0.12, 0, 2.2, eave + 0.74, 0.06, 0x23404a, { skip: 'b' }); K.in(0, eave + 0.43, 0.066, 0, () => K.sign(o.sign ?? 'The Frame Shop', 4.3, 0.56, { key: 'frame', bg: 0x23404a, glow: 0.3, paint(g, w, h) {
      g.strokeStyle = '#e89a4a'; g.lineWidth = 0.035; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const l of [[[0.48, 0.4], [0.66, 0.43], [0.58, 0.14], [0.48, 0.4]], [[0.66, 0.43], [0.95, 0.19], [0.92, 0.11], [0.585, 0.16]], [[0.95, 0.19], [1.03, 0.4]]]) l.forEach(([x, y], i) => (i ? g.lineTo(x - 0.22, y) : g.moveTo(x - 0.22, y))); g.stroke();
      g.fillStyle = '#f6e7c2'; g.textAlign = 'left'; g.textBaseline = 'middle'; const t = String(o.sign ?? 'The Frame Shop'); g.font = '700 100px Georgia, serif'; const k = Math.min(0.0042, (w - 1.25) / g.measureText(t).width); g.save(); g.translate(1.02, h * 0.53); g.scale(k, k); g.fillText(t, 0, 0); g.restore();
    } }));
    for (const x of [-1.3, 1.3]) things.lamp_arm(K, x, eave + 0.72, 0.03, 0.5);
  });
  for (const s of [1, -1]) K.in(s * W, 0, 0, s * Math.PI / 2, () => { K.wall(-F, 0, F, eave, wall, SEAM, [glass(-s * 0.9, 2.4, s > 0 ? 'shop-b' : 'shop-c', 4)]); low(F, []); });
  K.in(0, 0, Bk, Math.PI, () => { K.wall(-W, 0, W, eave, wall, SEAM, [backDoor(-2.4), { u: 1.6, y: 1.3, w: 1.6, h: 1, frame: steel, mx: 4, my: 2, head: 0 }]); K.face([[-W, eave, 0], [W, eave, 0], [0, eave + rise, 0]], wall, { tex: SEAM }); });
  for (const x of [-W, W]) for (const z of [F, Bk]) K.box(x - 0.07, 0, z - 0.07, x + 0.07, eave, z + 0.07, trim, { skip: 'du' });
  K.in(0, 0, 0, Math.PI / 2, () => gable(K, -F, -Bk, -W, W, eave, rise, roof, trim, { over: 0.35, end: 0.4, tex: SEAM }));
  // a stovepipe with its hat on, on three legs
  K.post(0.13, 1.7, 0x4a5254, -2.3, eave + 0.3, -1.6, 7); K.lathe([[0.26, 0], [0, 0.2]], 7, 0x4a5254, -2.3, eave + 2.08, -1.6); for (let i = 0; i < 3; i++) K.rod([-2.3 + 0.11 * Math.sin(i * 2.1), eave + 1.95, -1.6 + 0.11 * Math.cos(i * 2.1)], [-2.3 + 0.2 * Math.sin(i * 2.1), eave + 2.12, -1.6 + 0.2 * Math.cos(i * 2.1)], 0.012, IRON, 3);
  // out front: the bike it all started with, a rack of offcuts, a drum of flowers, a sawhorse with a frame drying on it
  K.in(-3.0, 0, F + 0.42, 0, () => things.bike(K, 0xc9782e, { saddle: 0xb0683a, tyre: 0xb98a55, plain: true, n: 14 }), -0.12);
  K.in(-0.75, 0, F + 1.0, 0.15, () => { for (const e of [-0.42, 0.42]) { for (const z of [-0.24, 0.24]) K.rod([e, 0.72, 0], [e, 0, z], 0.025, 0x9a7448, 4); } K.rod([-0.6, 0.73, 0], [0.6, 0.73, 0], 0.035, 0x9a7448, 4); K.in(0.02, 1.0, 0, 0, () => things.frame(K, 0x3f8f8a, { w: 0.022 })); });
  things.tub(K, 1.15, F + 0.5, 1); things.board(K, 3.75, F + 1.15, -0.15, 'Made\nto fit', 0x23404a);
  K.in(W + 0.3, 0, -1.9, 0, () => { K.box(-0.22, 0, -0.5, 0.22, 0.55, 0.5, 0x6a7a5a, { skip: 'ud' }); for (let i = 0; i < 8; i++) K.rod([-0.12 + (i % 3) * 0.12, 0.1, -0.4 + i * 0.11], [-0.16 + (i % 3) * 0.14, 1.25 + (i * 7 % 5) * 0.16, -0.42 + i * 0.115], 0.018, [0xb9c0c2, 0x8f979a, 0xc98a5a][i % 3], 4); });
  // the big one over the door
  K.in(0, eave + 0.92 + 1.02, F + 0.62, 0.0, () => { K.in(0, 0, 0, 0, () => { const c = door, S = 2.3, y = -0.55, P = (x, v) => [x * S, (v + y) * S * 0.82, 0], q = { snow: 0 }; for (const [a, b] of [[P(-0.08, 0.28), P(-0.24, 0.86)], [P(-0.225, 0.79), P(0.365, 0.79)], [P(-0.08, 0.28), P(0.4, 0.66)], [P(0.355, 0.86), P(0.405, 0.62)]]) K.rod(a, b, 0.055, c, 6, q); for (const s of [-1, 1]) { const f = ([a, b], z) => [a, b, z * s]; K.rod(f(P(-0.08, 0.28), 0.06), f(P(-0.52, 0.33), 0.13), 0.035, c, 4, q); K.rod(f(P(-0.225, 0.79), 0.04), f(P(-0.52, 0.33), 0.13), 0.03, c, 4, q); K.rod(f(P(0.405, 0.62), 0.09), f(P(0.54, 0.33), 0.1), 0.04, 0xd8dcda, 4, q); } }); });
  for (const x of [-0.45, 0.75]) K.rod([x, eave + rise * 0.8, F - 0.05], [x, eave + 1.62 + (x > 0 ? 0.4 : -0.0), F + 0.6], 0.03, IRON, 4);
  return K.finish({ hours: { shut: 23, opens: 7 } });
}
// The diner: a railway car set down on the corner, chrome and red, with its lights on. The front is one long run of glass and you see all of it.
function diner(K, sign) {
  const W = 4.5, F = 4.4, Bk = -4.5, y0 = 0.18, top = 3.35, red = 0xb3282e, chrome = 0xc9d2d4, cream = 0xf4ecd8, Z = (F + Bk) / 2, d = (F - Bk) / 2, glass = { frame: 0xe4e9ea, sash: 0xe4e9ea, head: 0, sill: 0, my: 1, room: 'shop', d: 0.1 };
  dinerRoom(K, { W, F, y: y0, top: top - 0.05 });
  K.box(-4.3, 0, F, 4.3, y0, 6, 0x9a948a, { skip: 'db', top: SETT });
  const band = (w, holes) => {                                                // chrome, with stripes run round it under the glass and over it
    K.wall(-w, 0, w, top, chrome, 0, holes); const cut = holes.filter(q => q.y < 1), at = [-w, ...cut.flatMap(q => [q.u - q.w / 2 - 0.14, q.u + q.w / 2 + 0.14]), w];
    for (let i = 0; i < at.length; i += 2) { for (const [a, b, c] of [[0.3, 0.44, red], [0.54, 0.6, red], [0.7, 0.76, red], [1.08, 1.14, 0xeef2f2]]) K.box(at[i], a, 0, at[i + 1], b, 0.035, c, { skip: 'blrd' }); }
    K.box(-w - 0.05, 2.86, 0, w + 0.05, 3.35, 0.12, red, { skip: 'b' }); K.lamp([1, 0.3, 0.22], () => K.box(-w - 0.09, 2.8, 0.02, w + 0.09, 2.86, 0.17, 0xff9a80, { skip: 'b' })); K.lamp([0.3, 0.85, 0.95], () => K.box(-w - 0.09, 3.35, 0.02, w + 0.09, 3.41, 0.17, 0x9ae0e8, { skip: 'b' }));
  };
  K.in(0, 0, F, 0, () => {
    band(W, [{ u: -2.6, y: 1.2, w: 3.1, h: 1.5, id: 'shop-a', mx: 4, ...glass }, { u: 2.6, y: 1.2, w: 3.1, h: 1.5, id: 'shop-b', mx: 4, ...glass }, { u: 0, y: y0, w: 1.15, h: 2.55, draw: (k, q) => doorway(k, { ...q, id: 'door', deep: 0.1, color: red, frame: 0xe4e9ea, glass: 0.62, light: 0.34, shop: true, room: 'shop' }) }]);
    K.in(0, 3.1, 0.126, 0, () => K.sign(sign, 5.2, 0.4, { bg: red, line: false, glow: 0.14 }));
  });
  for (const s of [1, -1]) K.in(s * W, 0, Z, s * Math.PI / 2, () => band(d, [{ u: -s * 2.7, y: 1.2, w: 2.6, h: 1.5, id: s > 0 ? 'shop-c' : 'shop-d', mx: 3, ...glass }]));
  K.in(0, 0, Bk, Math.PI, () => K.wall(-W, 0, W, top, dim(chrome, 0.9), SEAM, [backDoor(-2.6), { u: 1.6, y: 1.6, w: 1.2, h: 0.8, frame: 0xe4e9ea, mx: 2, my: 1, head: 0 }])); for (const x of [-W, W]) for (const z of [F, Bk]) K.lathe([[0.13, 0], [0.13, top]], 8, 0xe4e9ea, x - Math.sign(x) * 0.05, 0, z - Math.sign(z) * 0.05);
  // the roof, round like a car's, its ends filled in
  const n = 8, P = i => { const a = i * Math.PI / n; return [Z + (d + 0.18) * Math.cos(a), top + 0.02 + 1.15 * Math.sin(a) ** 0.8]; }; for (let i = 0; i < n; i++) { const [a, b] = P(i), [c, e] = P(i + 1), q = [[-W - 0.15, b, a], [W + 0.15, b, a], [W + 0.15, e, c], [-W - 0.15, e, c]]; K.face(q, i % 7 ? cream : 0xd9cfb4, { tex: SEAM }); if (i > 0 && i < n - 1) K.drift(q, 0.16); }
  for (const s of [-1, 1]) { const q = Array.from({ length: n + 1 }, (_, i) => [s * (W + 0.15), P(i)[1], P(i)[0]]); K.face(s > 0 ? q : q.reverse(), dim(chrome, 0.9)); }
  // over the door, DINER in lights, and beside it the cup the place is named for
  K.in(0.75, 5.05, F - 0.75, 0, () => { for (const x of [-1.9, 1.9]) K.rod([x, -1.1, -0.1], [x, -0.4, -0.05], 0.05, IRON, 4); K.box(-2.3, -0.62, -0.12, 2.3, 0.62, 0.08, red, { skip: '' }); K.in(0, 0, 0.09, 0, () => K.sign('DINER', 4.4, 1.12, { bg: 0x8c1c22, fg: '#fff2cf', weight: 800, font: 'Arial, sans-serif', line: true, glow: 0.95 })); K.in(0, 0, -0.125, Math.PI, () => K.sign('DINER', 4.4, 1.12, { bg: 0x8c1c22, fg: '#fff2cf', weight: 800, font: 'Arial, sans-serif', line: true, glow: 0.95 })); });
  K.in(-2.75, 4.35, F - 1.0, 0, () => { K.lathe([[0.3, -0.5], [0.3, 0.02]], 8, IRON); K.lathe([[0.35, 0], [1.15, 0.16], [1.2, 0.24], [0.5, 0.14], [0, 0.14]], 14, WHITE); K.lathe([[0.4, 0.16], [0.62, 0.42], [0.8, 0.95], [0.84, 1.3], [0.76, 1.3], [0.72, 1.18]], 14, WHITE); K.lathe([[0.815, 1.0], [0.832, 1.12]], 14, red); K.lathe([[0.74, 1.18], [0, 1.19]], 12, 0x5a3018); const H = [[-0.78, 1.1], [-1.15, 1.08], [-1.3, 0.85], [-1.12, 0.6], [-0.7, 0.5]]; for (let i = 0; i < 4; i++) K.rod([...H[i], 0], [...H[i + 1], 0], 0.075, WHITE, 5); K.lamp([0.85, 0.8, 0.7], () => { for (const [x, h] of [[-0.25, 0], [0.2, 0.15]]) { const S = [[x, 1.45 + h], [x + 0.14, 1.7 + h], [x - 0.04, 1.95 + h], [x + 0.1, 2.2 + h]]; for (let i = 0; i < 3; i++) K.rod([...S[i], 0], [...S[i + 1], 0], 0.045, WHITE, 4); } }); });
  things.box_tree(K, -1.15, F + 0.6); things.board(K, 1.5, F + 1.05, 0.2, 'Pie', 0x8c1c22); K.in(3.2, 0, F + 0.75, 0, () => { K.box(-0.75, 0.6, -0.2, 0.75, 0.66, 0.2, red); for (const s of [-0.6, 0.6]) K.box(s - 0.04, y0, -0.16, s + 0.04, 0.6, 0.16, 0xd8dcda); });
  K.post(0.12, 0.7, 0x8a9296, 2.6, 4.2, -2.6, 7); return K.finish({ hours: HOURS.diner });
}

// ---- The town's own buildings ----------------------------------------------------------------------------------------------------------
// A roof that slopes from all four sides up to a flat of its own (or to a ridge), with a snow bed on each.
function hip(K, x0, x1, z0, z1, y, rise, inset, color, trim, o = {}) {
  const v = o.over ?? 0.5, X0 = x0 - v, X1 = x1 + v, Z0 = z0 - v, Z1 = z1 + v, iz = Math.min(inset, (Z1 - Z0) / 2), a = X0 + inset, b = X1 - inset, c = Z0 + iz, d = Z1 - iz, h = y + rise, T = 0.14;
  K.box(X0, y - T, Z0, X1, y, Z1, trim, { skip: 'u' });
  const Q = [[[X0, y, Z1], [X1, y, Z1], [b, h, d], [a, h, d]], [[X1, y, Z1], [X1, y, Z0], [b, h, c], [b, h, d]], [[X1, y, Z0], [X0, y, Z0], [a, h, c], [b, h, c]], [[X0, y, Z0], [X0, y, Z1], [a, h, d], [a, h, c]]];
  for (const q of Q) { K.face(q, color, { tex: o.tex ?? SHINGLE }); K.drift(q, 0.2); }
  if (d - c > 0.05) { K.face([[a, h, d], [b, h, d], [b, h, c], [a, h, c]], dim(color, 0.9), { tex: SEAM }); K.drift([[a, h, d], [b, h, d], [b, h, c], [a, h, c]], 0.22); } else K.box(a, h - 0.05, c - 0.08, b, h + 0.06, d + 0.08, dim(color, 0.8));
  if (o.gutter !== false) { for (const z of [Z1, Z0 - 0.12]) K.box(X0, y - 0.12, z, X1, y - 0.01, z + 0.12, 0x6a6f6c); }
}
// A column: base, a shaft that thins a little, a cap.
function column(K, x, y, z, h, r, color = WHITE, n = 10) {
  K.box(x - r * 1.45, y, z - r * 1.45, x + r * 1.45, y + r * 0.6, z + r * 1.45, color); K.lathe([[r * 1.3, r * 0.6], [r * 1.25, r * 0.95], [r, r * 1.2], [r * 0.84, h - r * 1.4], [r * 0.9, h - r * 1.2], [r * 1.25, h - r * 0.65]], n, color, x, y, z); K.box(x - r * 1.4, y + h - r * 0.65, z - r * 1.4, x + r * 1.4, y + h, z + r * 1.4, color, { skip: 'u' });
}
function globe(K, x, y, z, h = 1.5) { K.lathe([[0.12, 0], [0.1, 0.12], [0.045, 0.2], [0.04, h - 0.08], [0.1, h]], 7, 0x2f3f38, x, y, z); K.lamp([1, 0.8, 0.5], () => K.ball(0.21, x, y + h + 0.18, z, 0xf7efdc, { n: 8 })); K.lathe([[0.07, 0], [0, 0.1]], 6, 0x2f3f38, x, y + h + 0.37, z); }
function notice(K, x, z, ry, text = 'Notices', color = 0x35543a) {              // a board on two legs with papers pinned to it
  K.in(x, 0, z, ry, () => {
    for (const s of [-1, 1]) K.box(s * 0.62 - 0.05, 0, -0.05, s * 0.62 + 0.05, 1.95, 0.05, color); K.box(-0.57, 0.85, -0.03, 0.57, 1.72, 0.03, 0xb98a5a); K.box(-0.72, 1.72, -0.06, 0.72, 1.98, 0.06, color); K.slab([[-0.82, 1.98], [0.82, 1.98], [0, 2.24]], -0.2, 0.24, color);
    for (const s of [0, Math.PI]) K.in(0, 1.85, 0, s, () => K.in(0, 0, 0.064, 0, () => K.sign(text, 1.1, 0.2, { bg: color, line: false })));
    [[-0.36, 1.45, 0.3, 0.36, 0xf5efe0], [0.02, 1.5, 0.26, 0.24, 0xe8d38a], [0.36, 1.4, 0.28, 0.42, 0xd7e4e8], [-0.1, 1.08, 0.36, 0.26, 0xf0d9cf], [0.38, 1.03, 0.24, 0.2, 0xf5efe0], [-0.42, 1.05, 0.16, 0.22, 0xcfe0c4]].forEach(([u, v, w, h, c], i) => K.in(u, v, 0.034, 0, () => { K.face([[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], c, { snow: 0 }); for (let j = 0; j < 3; j++) K.face([[-w * 0.36, h * 0.24 - j * 0.07, 0.003], [w * (0.36 - 0.1 * j), h * 0.24 - j * 0.07, 0.003], [w * (0.36 - 0.1 * j), h * 0.24 - j * 0.07 + 0.02, 0.003], [-w * 0.36, h * 0.24 - j * 0.07 + 0.02, 0.003]], 0x6a6258, { snow: 0 }); }, 0, (i % 3 - 1) * 0.06));
  });
}

function library(o = {}) {
  const K = new Kit((o.seed ?? 1) + 40), body = o.color ?? 0xa85a40, trim = o.trim ?? 0xe0d8c4, roof = o.roof ?? 0x59656a, F = 3.9, Bk = -5.5, W = 8, top = 6.25, P = 1.2;
  const arch = (u, id, more = {}) => ({ u, y: 2.0, w: 1.36, h: 3.35, arch: true, books: true, d: 0.26, frame: trim, sash: 0x35544a, mx: 3, my: 5, sill: 1, stone: trim, id, ...more }), look = (u, id) => arch(u, id, { books: false, room: 'reading' }), base = u => ({ u, y: 0.36, w: 0.95, h: 0.52, frame: trim, sash: 0x35544a, mx: 3, my: 1, d: 0.12, head: 0, sill: 0, curtain: false });
  // a foot of cut stone all round, brick over it, four tall windows of books a side
  walls(K, -W - 0.07, Bk - 0.07, W + 0.07, F + 0.07, 0, P, 0xb9b3a4, ASHLAR, { front: [-6.9, -4.9, 4.9, 6.9].map(base), right: [-3, 0, 3].map(base), left: [-3, 0, 3].map(base), back: [-6, -3, 3, 6].map(base) });
  K.face([[-W - 0.07, P, F + 0.07], [W + 0.07, P, F + 0.07], [W + 0.07, P, F], [-W - 0.07, P, F]], trim); for (const s of [-1, 1]) K.face(s > 0 ? [[W, P, F], [W + 0.07, P, F], [W + 0.07, P, Bk], [W, P, Bk]] : [[-W - 0.07, P, F], [-W, P, F], [-W, P, Bk], [-W - 0.07, P, Bk]], trim);
  walls(K, -W, Bk, W, F, P, top, body, BRICK, {
    front: [look(-6.75, 'reading-a'), look(-4.75, 'reading-b'), look(4.75, 'reading-c'), look(6.75, 'reading-d'), { u: 0, y: P, w: 2.1, h: 3.1, draw: (k, q) => doorway(k, { ...q, id: 'door', deep: 0.5, two: true, color: 0x6e3f28, frame: trim, glass: 0.6, light: 0.75, shop: true, room: 'reading' }) }],
    right: [look(-3.1, 'east-a'), look(0, 'east-b'), look(3.1, 'east-c')], left: [look(-3.1, 'west-a'), look(0, 'west-b'), look(3.1, 'west-c')],
    back: [arch(-6, 'back-a'), arch(-3.6, 'back-b'), arch(3.6, 'back-c'), arch(6, 'back-d'), { u: 0, y: P, w: 1, h: 2.2, draw: (k, q) => doorway(k, { ...q, id: 'back-door', color: 0x35544a, glass: 0.4 }) }] });
  for (const x of [-W, W]) for (const z of [F, Bk]) for (let j = 0; j < 7; j++) { const e = j % 2 ? 0.3 : 0.48, y = P + 0.05 + j * 0.7, a = x > 0 ? x - e : x - 0.05, b = x > 0 ? x + 0.05 : x + e, c = z > 0 ? z - e : z - 0.05, d = z > 0 ? z + 0.05 : z + e; K.box(a, y, c, b, y + 0.6, d, trim, { skip: 'ud' + (x > 0 ? 'l' : 'r') + (z > 0 ? 'b' : 'f') }); }   // cut stones up the corners
  walls(K, -W - 0.05, Bk - 0.05, W + 0.05, F + 0.05, top - 0.1, top + 0.35, trim, 0);
  for (const [z, s] of [[F + 0.05, 1], [Bk - 0.05, -1]]) for (let i = 0; i < 27; i++) { const x = (i - 13) * 0.6; if (s > 0 && Math.abs(x) < 3.6) continue; K.box(x - 0.1, top + 0.17, Math.min(z, z + s * 0.14), x + 0.1, top + 0.35, Math.max(z, z + s * 0.14), trim, { skip: 'u' + (s > 0 ? 'b' : 'f') }); }
  hip(K, -W, W, Bk, F, top + 0.5, 1.75, 4.1, roof, trim);
  libraryRoom(K, { W, F, Bk, y: P, top });
  // a little glazed lantern on the ridge lights the stacks, a chimney at the back
  K.in(0, 0, (F + Bk) / 2, 0, () => { K.lathe([[0.95, 7.7], [0.95, 8.35]], 8, trim, 0, 0, 0, { turn: 0.5 }); K.pane('lantern', [0, 8.6, 0.8, 1.2, 0.5], () => K.lathe([[0.8, 8.35], [0.8, 8.85]], 8, 0x7f9fae, 0, 0, 0, { turn: 0.5 }), {}); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; K.rod([0.84 * Math.sin(a), 8.35, 0.84 * Math.cos(a)], [0.84 * Math.sin(a), 8.88, 0.84 * Math.cos(a)], 0.05, trim, 4); } K.lathe([[1.05, 8.85], [1.05, 8.95], [0.7, 9.25], [0.12, 9.55], [0.05, 9.7], [0, 9.95]], 8, 0x6f9a86, 0, 0, 0, { turn: 0.5 }); });
  things.chimney(K, -5.4, -3.2, 7.3, 9.3, 1.1, 0.7, body);
  // the way in: broad stone steps between low walls, two pairs of columns, a pediment with the name on it
  const steps = 0xc6c0b2; K.box(-3.05, 0, F, 3.05, P, 5.6, steps, { skip: 'dbu' }); K.face([[-3.6, P, 5.62], [3.6, P, 5.62], [3.6, P, F], [-3.6, P, F]], steps, { tex: PAVER });
  for (const k of [1, 2, 3, 4, 5, 6]) K.box(-3.05, 0, 5.6 + (k - 1) * 0.36, 3.05, P - k * 0.171, 5.6 + k * 0.36, steps, { skip: 'dblr' });
  for (const s of [-1, 1]) {
    K.box(s * 3.35 - 0.3, 0, F, s * 3.35 + 0.3, P, 7.6, 0xb9b3a4, { skip: 'db', tex: ASHLAR }); K.box(s * 3.35 - 0.36, P, 5.7, s * 3.35 + 0.36, P + 0.14, 7.68, trim); globe(K, s * 3.35, P + 0.14, 7.3, 1.45);
    for (const dx of [-0.24, 0.24]) column(K, s * 3.0 + dx, P, 5.2, 4.15, 0.185, trim); K.box(s * 3.0 - 0.45, P, F, s * 3.0 + 0.45, 5.35, F + 0.12, trim, { skip: 'bud' });
    K.lathe([[0.16, 0], [0.13, 0.08], [0.3, 0.38], [0.34, 0.5], [0.26, 0.48], [0, 0.44]], 8, trim, s * 1.55, P, F + 0.45); K.bush(0.33, s * 1.55, P + 0.62, F + 0.45, 0x44703a);
  }
  K.box(-3.55, 5.35, F, 3.55, 6.1, 5.5, trim, { skip: 'b' }); K.box(-3.72, 6.1, F, 3.72, 6.24, 5.68, trim, { skip: 'b' }); K.in(0, 5.73, 5.506, 0, () => K.sign(o.sign ?? 'PUBLIC LIBRARY', 5.6, 0.5, { bg: 0xe0d8c4, fg: '#4a4436', line: false, weight: 700 }));
  K.slab([[-3.55, 6.24], [3.55, 6.24], [0, 7.42]], 5.1, 5.44, trim, { noBack: true });
  for (const s of [-1, 1]) { const q = [[s * 3.8, 6.2, 5.7], [0, 7.5, 5.7], [0, 7.5, 1.4], [s * 3.8, 6.2, 1.4]]; if (s > 0) q.reverse(); K.face(q, roof, { tex: SHINGLE }); K.drift(q, 0.18); const e = [[s * 3.8, 6.06], [s * 3.8, 6.2], [0, 7.5], [0, 7.34]]; K.slab(s > 0 ? e : e.reverse(), 5.44, 5.72, trim); }
  K.in(0, 6.72, 5.445, 0, () => { K.box(-0.02, -0.2, 0, 0.02, 0.2, 0.05, 0x8a7a5a); for (const s of [-1, 1]) { const q = [[s * 0.03, -0.22, 0.05], [s * 0.62, -0.16, 0.03], [s * 0.62, 0.2, 0.03], [s * 0.03, 0.15, 0.05]]; K.face(s > 0 ? q : q.reverse(), 0xb8ad93); for (let i = 0; i < 3; i++) { const l = [[s * 0.12, -0.08 + i * 0.08, 0.055], [s * 0.53, -0.04 + i * 0.08, 0.04], [s * 0.53, -0.015 + i * 0.08, 0.04], [s * 0.12, -0.055 + i * 0.08, 0.055]]; K.face(s > 0 ? l : l.reverse(), 0x7a6f58); } } });   // an open book, cut in the stone
  K.face([[-3.55, 5.35, F], [3.55, 5.35, F], [3.55, 5.35, 5.5], [-3.55, 5.35, 5.5]], dim(trim, 0.7), { snow: 0 }); K.rod([0, 5.35, 4.7], [0, 4.75, 4.7], 0.015, IRON, 3); things.lantern(K, 0, 4.3, 4.7, 1.3);
  // the book drop by the steps, a board of notices, box hedges under the windows
  K.in(4.75, 0, 5.5, 0, () => { K.box(-0.36, 0.1, -0.3, 0.36, 1.12, 0.3, 0x2f5d62); K.slab([[-0.36, 1.12], [0.36, 1.12], [0.3, 1.3], [-0.3, 1.3]], -0.3, 0.3, 0x2f5d62); K.box(-0.3, 0, -0.24, 0.3, 0.1, 0.24, 0x23322f); K.box(-0.25, 0.86, 0.3, 0.25, 1.0, 0.31, 0x141c1c, { skip: 'b' }); K.box(-0.28, 1.0, 0.3, 0.28, 1.05, 0.38, BRASS); K.in(0, 0.58, 0.306, 0, () => K.sign('BOOKS', 0.6, 0.26, { bg: 0x2f5d62, line: false, weight: 700 })); });
  notice(K, -5.2, 5.6, 0, 'This week'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) K.bush(0.42, s * (4.4 + i * 0.95), 0.3, F + 0.55, [0x3d6a35, 0x4a7a3c][i % 2]);
  K.in(0, 0, Bk, Math.PI, () => { for (const x of [-1.7, 1.7]) things.pipe(K, x, 0, top, 0.08); });
  return K.finish({ hours: HOURS.library });
}

function pharmacy(o = {}) {
  const K = new Kit((o.seed ?? 1) + 60), body = o.color ?? 0xd6b68a, col = 0x2c6b5c, trim = o.trim ?? CREAM, F = 4.5, Bk = -4.5, W = 5, top = 7.15, cx = 3.1, cz = 2.6, sh = 3.45;
  const tile = 0xe6ead9, win = (u, id, more = {}) => ({ u, y: 4.75, w: 1.1, h: 1.6, id, frame: trim, sash: col, head: 'stone', stone: trim, mx: 2, my: 2, ...more }), low = u => ({ u, y: 1.2, w: 1, h: 1.4, frame: trim, head: 'brick' });
  const shop = (u, w, id, side) => ({ u, y: 0.62, w, h: 2.62, draw: (k, q) => showWindow(k, { ...q, id, shop: 'pharmacy', side, sash: col, top: 0.46, room: 'shop' }) }), tiles = (u0, u1) => { for (let i = 0, n = Math.round((u1 - u0) / 0.3); i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; K.face([[a + 0.01, 0.14, 0.012], [b - 0.01, 0.14, 0.012], [b - 0.01, 0.46, 0.012], [a + 0.01, 0.46, 0.012]], i % 2 ? tile : col, { snow: 0 }); } };
  pharmacyRoom(K, { W, F, Bk, cx, cz });
  // the shop front: two broad windows on the soda fountain, the door cut across the corner, the chemist's bottles round the side
  K.in(0, 0, F, 0, () => {
    K.wall(-W, 0, cx, sh, tile, 0, [{ u: -4.25, y: 0, w: 0.98, h: 2.72, draw: (k, q) => doorway(k, { ...q, id: 'flat-door', color: 0x8c3b2e, frame: trim, light: 0.42, glass: 0, number: '1' }) }, shop(-1.95, 2.6, 'fountain-a', 1), shop(1.25, 2.6, 'fountain-b', 1)]);
    tiles(-3.45, cx); for (const u of [-4.9, -3.5, -0.35, 2.92]) { K.box(u - 0.12, 0, 0, u + 0.12, sh, 0.1, col, { skip: 'bd' }); }
    K.box(-W, sh, 0, W, 4.1, 0.14, col, { skip: 'b' }); K.box(-W - 0.08, 4.1, -0.02, W + 0.3, 4.2, 0.3, trim, { skip: 'b' }); K.in(-0.4, 3.78, 0.146, 0, () => K.sign(o.sign ?? 'Pharmacy & Soda Fountain', 7.4, 0.52, { bg: col, line: false, glow: 0.24 }));
    awning(K, -0.35, 3.36, 6.3, 1.25, 0.6, [col, trim]); for (const x of [-2.6, 2]) things.lamp_arm(K, x, 4.22, 0.08, 0.6);
    // over it the flat: a bay window in the middle, one either side
    K.wall(-W, 4.2, W, top, body, BRICK, [win(-3.7, 'flat-a'), win(3.7, 'flat-c')]);
    const bay = [[-1.55, 0], [-0.95, 0.75], [0.95, 0.75], [1.55, 0]], y0 = 4.3, y1 = 6.75;
    for (let i = 0; i < 3; i++) { const [a, b] = bay[i], [c, d] = bay[i + 1], L = Math.hypot(c - a, d - b); K.in((a + c) / 2, 0, (b + d) / 2, -Math.atan2(d - b, c - a), () => { K.wall(-L / 2, y0, L / 2, y1, trim, 0, i === 1 ? [{ u: -0.47, y: 4.9, w: 0.8, h: 1.45, frame: trim, sash: col, head: 0, id: 'bay-a', mx: 1 }, { u: 0.47, y: 4.9, w: 0.8, h: 1.45, frame: trim, sash: col, head: 0, id: 'bay-b', mx: 1 }] : [{ u: 0, y: 4.9, w: 0.6, h: 1.45, frame: trim, sash: col, head: 0, id: 'bay-' + 'l r'[i], mx: 1 }]); K.face([[-L / 2 + 0.08, 4.4, 0.01], [L / 2 - 0.08, 4.4, 0.01], [L / 2 - 0.08, 4.72, 0.01], [-L / 2 + 0.08, 4.72, 0.01]], dim(col, 1.2)); }); }
    K.face(bay.map(([x, z]) => [x, y0, z]), dim(trim, 0.6)); const cap = bay.map(([x, z]) => [x * 1.08, y1 + 0.02, z * 1.1]); K.face([...cap].map(([x, y, z]) => [x, y, z]), dim(trim, 0.8), { snow: 0 });
    for (let i = 0; i < 3; i++) { const p = cap[i], q = cap[i + 1], r = [0.42 * Math.sign(q[0]) || 0.42, y1 + 0.42, 0], t = [0.42 * Math.sign(p[0]), y1 + 0.42, 0]; K.face([p, q, [i === 0 ? -0.5 : 0.5, y1 + 0.42, 0], ...(i === 1 ? [[-0.5, y1 + 0.42, 0]] : [])], 0x6f9a86, { tex: SEAM }); }
  });
  K.in(W, 0, (Bk + cz) / 2, Math.PI / 2, () => { const h = (cz - Bk) / 2; K.wall(-h, 0, h, sh, tile, 0, [shop(-1.7, 2.7, 'chemist', -1), { ...low(2.0), sash: col, room: 'shop' }]); K.in(-1.7, 0, 0, 0, () => tiles(-1.35, 1.35)); for (const u of [-h + 0.12, -0.2, h - 0.12]) K.box(u - 0.12, 0, 0, u + 0.12, sh, 0.1, col, { skip: 'bd' }); awning(K, -1.7, 3.36, 2.9, 1.0, 0.55, [col, trim]); });
  K.in(W, 0, 0, Math.PI / 2, () => { K.box(-F, sh, 0, 4.5, 4.1, 0.14, col, { skip: 'b' }); K.box(-F - 0.3, 4.1, -0.02, 4.5, 4.2, 0.3, trim, { skip: 'b' }); K.in(-1.6, 3.78, 0.146, 0, () => K.sign('Remedies & Prescriptions', 5, 0.5, { bg: col, line: false, glow: 0.24 })); K.wall(-F, 4.2, 4.5, top, body, BRICK, [win(-3.2, 'side-a'), win(-0.7, 'side-b'), win(2.4, 'side-c')]); });
  K.in((cx + W) / 2, 0, (cz + F) / 2, Math.PI / 4, () => { const L = Math.hypot(W - cx, F - cz); K.wall(-L / 2, 0.14, L / 2, sh, tile, 0, [{ u: 0, y: 0.14, w: 1.7, h: 2.85, draw: (k, q) => doorway(k, { ...q, id: 'door', two: true, color: col, frame: trim, glass: 0.66, light: 0.55, shop: true, room: 'shop' }) }]); });
  K.sheltered(() => K.face([[cx, sh, F], [W, sh, cz], [W, sh, F]], dim(trim, 0.8))); K.face([[cx, 0.14, F + 0.1], [W + 0.1, 0.14, F + 0.1], [W + 0.1, 0.14, cz]], 0xb9b3a4, { tex: SETT }); K.box(cx, 0, F, W + 0.1, 0.14, F + 0.1, 0x9f998c); K.box(W, 0, cz, W + 0.1, 0.14, F + 0.1, 0x9f998c); column(K, 4.72, 0.14, 4.22, sh - 0.14, 0.13, trim, 8);
  // the enamel cross, out from the corner where both streets see it; green at night
  K.in(W - 0.05, 5.55, F - 0.05, Math.PI / 4, () => { for (const y of [-0.42, 0.5]) K.rod([0, y, 0], [0, y, 0.75], 0.03, IRON, 4); K.in(0, 0.04, 1.18, Math.PI / 2, () => { const a = 0.24, b = 0.68, cross = (k, z, c) => { K.box(-a * k, -b * k, -z, a * k, b * k, z, c, { skip: '' }); K.box(-b * k, -a * k, -z, -a * k, a * k, z, c, { skip: 'r' }); K.box(a * k, -a * k, -z, b * k, a * k, z, c, { skip: 'l' }); }; cross(1.06, 0.085, WHITE); K.lamp([0.12, 0.95, 0.4], () => cross(0.86, 0.11, 0x2fa866)); }); });
  K.in(0, 0, Bk, Math.PI, () => K.wall(-W, 0, W, top, body, BRICK, [backDoor(-3), low(-0.6), low(2.6), win(-3, 'back-a', { head: 'brick' }), win(0, 'back-b', { head: 'brick' }), win(3, 'back-c', { head: 'brick' })])); K.in(-W, 0, 0, -Math.PI / 2, () => K.wall(-F, 0, F, top, body, BRICK, [low(-2), low(2), win(-2, 'west-a', { head: 'brick' }), win(2, 'west-b', { head: 'brick' })]));
  // the cornice, both streets, and a parapet with an urn at the corner
  for (const [t, z, L] of [[0, F, W], [Math.PI / 2, W, F]]) K.in(0, 0, 0, t, () => { K.box(-L, top - 0.3, z, L + 0.08, top - 0.1, z + 0.2, trim, { skip: 'b' }); K.box(-L, top - 0.1, z, L + 0.4, top + 0.06, z + 0.4, trim, { skip: 'b' }); for (let i = 0; i < 12; i++) K.box((i - 5.5) * L / 6 - 0.07, top - 0.5, z, (i - 5.5) * L / 6 + 0.07, top - 0.1, z + 0.3, dim(trim, 0.93), { skip: 'bu' }); });
  walls(K, -W, Bk, W, F, top, top + 0.62, body, BRICK); flatRoof(K, -W, Bk, W, F, top, 0.62, body, BRICK, trim); K.lathe([[0.2, 0], [0.12, 0.12], [0.26, 0.42], [0.3, 0.55], [0.1, 0.62], [0.06, 0.8], [0, 0.84]], 8, trim, W - 0.15, top + 0.72, F - 0.15);
  things.chimney(K, -3.9, -2.6, top, top + 1.75, 1, 0.6, body); K.in(0, 0, Bk, Math.PI, () => things.pipe(K, 4.6, 0, top, 0.01)); things.tub(K, -3.5 + 0.0, F + 0.55); things.board(K, 2.6, F + 1.6, 0.2, 'Egg creams\n25¢', 0x23424c); K.in(-0.35, 0, F + 0.35, 0, () => { K.box(-0.8, 0.42, 0, 0.8, 0.48, 0.4, col); for (const s of [-0.65, 0.65]) K.box(s - 0.04, 0, 0.03, s + 0.04, 0.42, 0.36, IRON); });
  return K.finish({ hours: HOURS.pharmacy });
}

function station(o = {}) {
  const K = new Kit((o.seed ?? 1) + 80), brick = o.color ?? 0x9a4f3c, wood = 0xd9b873, green = o.trim ?? 0x2f5d4a, deckY = 0.35, W = 9.6, D = 2.4, y0 = deckY, R0 = 4.55, R1 = STAIR.top;
  const slab = [[-13, 4.4], [13, 4.4], [13, -4.9], [-13, -4.9]]; K.face(slab.map(([x, z]) => [x, deckY, z]), 0xb7a48c, { tex: PAVER });
  K.box(-13, 0, -4.9, 13, deckY - 0.001, 4.4, 0xa9a498, { skip: 'du', tex: ASHLAR }); for (const z of [4.1, -4.9]) K.face([[-13, deckY + 0.004, z + 0.3], [13, deckY + 0.004, z + 0.3], [13, deckY + 0.004, z], [-13, deckY + 0.004, z]], 0xd8d0bd); K.face([[-13, deckY + 0.006, -4.42], [13, deckY + 0.006, -4.42], [13, deckY + 0.006, -4.52], [-13, deckY + 0.006, -4.52]], 0xe3c04a);
  // brick to the sills, boards above, wide windows, and a door for each half of the hall
  const win = (u, id, more = {}) => ({ u, y: y0 + 1.1, w: 1.5, h: 1.85, id, frame: green, sash: CREAM, mx: 3, my: 3, head: 'wood', sill: 1, room: 'hall', ...more }), door = (u, id, two = true) => ({ u, y: y0, w: two ? 1.7 : 1, h: 2.95, draw: (k, q) => doorway(k, { ...q, id, two, color: green, frame: CREAM, glass: 0.55, light: 0.6, shop: two, room: 'hall' }) });
  const wall = (x, z, t, w, open) => K.in(x, 0, z, t, () => {                 // doors cut both the brick and the boards: the brick is laid round them, then the boards with everything in them
    const doors = open.filter(q => q.draw && q.y === y0), at = [-w, ...doors.flatMap(q => [q.u - q.w / 2, q.u + q.w / 2]), w]; for (let i = 0; i < at.length; i += 2) { K.wall(at[i], y0, at[i + 1], y0 + 1.02, brick, BRICK); K.box(at[i], y0 + 1.0, 0, at[i + 1], y0 + 1.1, 0.07, STONE, { skip: 'b' }); K.wall(at[i], y0 + 1.02, at[i + 1], y0 + 1.1, brick, BRICK); }
    const cut = open.map(q => (doors.includes(q) ? { ...q, y: y0 + 1.1, h: q.h - 1.1, draw: k => k.in(0, -1.1, 0, 0, () => q.draw(k, q)) } : q)); K.wall(-w, y0 + 1.1, w, R0, wood, BOARDS, cut);
    for (const u of [-w + 0.09, w - 0.09]) K.box(u - 0.09, y0 + 1.1, 0, u + 0.09, R0, 0.05, green, { skip: 'bud' }); K.box(-w, R0 - 0.3, 0, w, R0, 0.06, green, { skip: 'bu' });
  });
  const tickets = { u: -4.7, y: y0 + 1.1, w: 1.4, h: 1.3, draw: (k, q) => { k.reveal(q.w, q.h, 0.14, CREAM); k.pane('tickets', [0, q.h / 2, 0, q.w, q.h], () => k.face([[-0.7, 0, -0.1], [0.7, 0, -0.1], [0.7, 1.3, -0.1], [-0.7, 1.3, -0.1]], 0x5a6c70), { shop: true, room: 'hall' }); for (let i = 1; i < 7; i++) k.rod([-0.7 + i * 0.2, 0.0, -0.05], [-0.7 + i * 0.2, 1.3, -0.05], 0.012, BRASS, 4); k.box(-0.85, -0.08, -0.05, 0.85, 0, 0.26, OAK); k.in(0, 1.5, 0.05, 0, () => k.sign('TICKETS', 1.5, 0.32, { bg: green, line: false, weight: 700, glow: 0.2 })); } };
  { const hole = us => us.map(u => [u, y0 + 1.1, 1.5, 1.85]); stationRoom(K, { W, D, y: y0, top: R0 - 0.05, front: [...[-1.9, 1.9].map(u => [u, y0, 1.7, 2.95]), [-4.7, y0 + 1.1, 1.4, 1.3], ...hole([-7.7, 4.7, 7.7])], back: [[0, y0, 1.7, 2.95], ...hole([-7.6, -5.2, -2.7, 2.7, 5.2, 7.6])], ends: hole([0]) }); }
  wall(0, D, 0, W, [door(-1.9, 'door-a'), door(1.9, 'door-b'), tickets, win(-7.7, 'hall-a'), win(4.7, 'hall-b'), win(7.7, 'hall-c')]);
  wall(0, -D, Math.PI, W, [door(0, 'track-door'), win(-7.6, 'back-a'), win(-5.2, 'back-b'), win(-2.7, 'back-c'), win(2.7, 'back-d'), win(5.2, 'back-e'), win(7.6, 'back-f')]); wall(W, 0, Math.PI / 2, D, [win(0, 'east')]); wall(-W, 0, -Math.PI / 2, D, [{ u: 0, y: y0, w: 2.4, h: 2.7, draw: (k, q) => { k.reveal(q.w, q.h, 0.1, CREAM); k.sheltered(() => k.in(0, 0, -0.08, 0, () => { k.face([[-1.2, 0, 0], [1.2, 0, 0], [1.2, 2.7, 0], [-1.2, 2.7, 0]], green, { tex: BOARDS }); for (const s of [-1, 1]) { k.rod([s * 1.1, 0.15, 0.02], [s * 0.1, 2.5, 0.02], 0.05, CREAM, 4); k.box(s * 0.6 - 0.55, 0.05, 0, s * 0.6 + 0.55, 0.17, 0.05, CREAM); k.box(s * 0.6 - 0.55, 2.5, 0, s * 0.6 + 0.55, 2.62, 0.05, CREAM); } })); } }]);
  // the roof: broad, nearly flat, deep in the eaves; tarred and warm, with a low kerb all round to sit on the edge of
  const rx = 13.2, rz = 4.2; K.face([[-rx, R0, -rz], [rx, R0, -rz], [rx, R0, rz], [-rx, R0, rz]], 0xb98f58, { tex: BOARDS, snow: 0 });
  K.box(-rx, R0, -rz, rx, R1 - 0.02, rz, green, { skip: 'ud' }); K.box(-rx - 0.07, R1 - 0.12, -rz - 0.07, rx + 0.07, R1, rz + 0.07, CREAM, { skip: 'ud' }); K.box(-rx, R0, rz, rx, R0 + 0.07, rz + 0.04, CREAM, { skip: 'b' });
  K.face([[-rx - 0.07, R1, rz + 0.07], [rx + 0.07, R1, rz + 0.07], [rx + 0.07, R1, -rz - 0.07], [-rx - 0.07, R1, -rz - 0.07]], 0x9c9384, { tex: SEAM }); K.drift([[-rx + 0.05, R1, rz - 0.05], [rx - 0.05, R1, rz - 0.05], [rx - 0.05, R1, -rz + 0.05], [-rx + 0.05, R1, -rz + 0.05]], 0.2);
  for (let i = 0; i < 27; i++) { const x = (i - 13) * 0.98; for (const s of [-1, 1]) K.box(x - 0.06, R0 - 0.16, s > 0 ? D : -rz + 0.06, x + 0.06, R0, s > 0 ? rz - 0.06 : -D, CREAM, { skip: 'ub' + (s > 0 ? '' : 'f') }); }
  const posts = [-12.4, -9.3, -6.15, -3.2, 0, 3.2, 6.15, 9.3, 12.4];
  for (const x of posts) for (const s of [-1, 1]) { const z = s * 3.5; K.box(x - 0.1, y0, z - 0.1, x + 0.1, R0 - 0.36, z + 0.1, green, { skip: 'ud' }); K.box(x - 0.16, y0, z - 0.16, x + 0.16, y0 + 0.5, z + 0.16, 0xa9a498); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x || b !== s) K.rod([x + a * 0.05, R0 - 1.15, z + b * 0.05], [x + a * 0.75, R0 - 0.36, z + b * 0.62], 0.055, green, 4); }
  for (const s of [-1, 1]) K.box(-rx + 0.1, R0 - 0.36, s * 3.5 - 0.09, rx - 0.1, R0 - 0.16, s * 3.5 + 0.09, green);
  things.chimney(K, 7.4, -1.5, R1, R1 + 1.3, 1, 0.7, brick);
  // the name over the way in, clocks, lamps, benches, and a cart of somebody's luggage
  const name = o.sign ?? 'Station'; K.in(0, R0 - 0.62, 3.72, 0, () => { K.box(-2.7, -0.36, -0.08, 2.7, 0.36, 0, CREAM); K.in(0, 0, 0.006, 0, () => K.sign(name, 5.2, 0.62, { bg: 0x2f5d4a, weight: 700, glow: 0.2 })); });
  for (const [x, z, t] of [[-10.7, 0, -Math.PI / 2], [10.7, 0, Math.PI / 2]]) K.in(x, R0 - 0.75, z, t, () => { for (const e of [-1, 1]) K.rod([e * 1.0, 0.75, -0.02], [e * 1.0, 0.26, -0.02], 0.02, IRON, 3); K.box(-1.4, -0.26, -0.05, 1.4, 0.26, 0, CREAM, { skip: '' }); K.in(0, 0, 0.005, 0, () => K.sign(name, 2.7, 0.44, { bg: 0x2f5d4a, weight: 700 })); });
  K.in(7.72, R0 - 0.78, 3.62, 0, () => { K.rod([0, 0.8, 0], [0, 0.5, 0], 0.04, IRON, 4); K.clock(0.48); K.in(0, 0, 0, Math.PI, () => K.clock(0.48)); });
  for (const x of [-10.8, -4.7, 4.7, 10.8]) for (const s of [-1, 1]) { K.rod([x, R0, s * 3.2], [x, R0 - 0.55, s * 3.2], 0.014, IRON, 3); K.lathe([[0.26, 0], [0.08, 0.16], [0, 0.18]], 9, green, x, R0 - 0.72, s * 3.2); K.lamp([1, 0.74, 0.4], () => K.ball(0.09, x, R0 - 0.72, s * 3.2, 0xf8ecca, { n: 6 })); }
  for (const [x, z, t] of [[-7.7, D + 0.42, 0], [4.7, D + 0.42, 0], [7.7, D + 0.42, 0], [-5.2, -D - 0.42, Math.PI], [5.2, -D - 0.42, Math.PI]]) K.in(x, y0, z, t, () => { for (let i = 0; i < 4; i++) K.box(-0.95, 0.43, -0.28 + i * 0.14, 0.95, 0.47, -0.17 + i * 0.14, OAK); for (let i = 0; i < 3; i++) K.box(-0.95, 0.58 + i * 0.14, -0.33, 0.95, 0.68 + i * 0.14, -0.29, OAK); for (const e of [-0.85, 0, 0.85]) { K.box(e - 0.03, 0, -0.3, e + 0.03, 0.43, 0.22, IRON); K.box(e - 0.03, 0.43, -0.34, e + 0.03, 0.98, -0.3, IRON); } });
  K.in(-10.9, y0, 2.0, 0.35, () => { K.box(-1.0, 0.5, -0.45, 1.0, 0.58, 0.45, 0x8a6238); for (const e of [-0.95, 0.95]) for (const s of [-0.4, 0, 0.4]) K.rod([e, 0.58, s], [e * 1.06, 1.35, s], 0.025, green, 4); K.rod([-1.0, 1.3, -0.44], [-1.0, 1.3, 0.44], 0.03, green, 4); K.rod([1.0, 1.3, -0.44], [1.0, 1.3, 0.44], 0.03, green, 4); for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) K.in(x, 0.3, s * 0.42, s > 0 ? 0 : Math.PI, () => { K.lathe([[0.3, -0.03], [0.3, 0.03]], 10, 0x3a332c); K.lathe([[0, 0.031], [0.3, 0.03]].reverse(), 10, 0x9c3a2c); }, Math.PI / 2);
    K.box(-0.8, 0.58, -0.35, -0.05, 1.05, 0.3, 0x7a3b2c); K.box(-0.62, 0.575, -0.36, -0.56, 1.06, 0.31, BRASS); K.box(-0.28, 0.575, -0.36, -0.22, 1.06, 0.31, BRASS); K.box(0.05, 0.58, -0.3, 0.72, 0.9, 0.32, 0x35507a); K.box(0.12, 0.9, -0.22, 0.6, 1.15, 0.2, 0xc99a3a); K.box(-0.7, 1.05, -0.25, -0.2, 1.25, 0.18, 0x4f7a5a); });
  K.in(0, y0, 0, 0, () => things.tub(K, 0, 2.95, 1)); K.lathe([[0.3, 0], [0.34, 0.75], [0, 0.72]], 8, 0x3a5f7a, 9.4, y0, 3.0);
  // the stair up to the roof at one end, for whoever keeps the gutters
  const S = STAIR; for (let k = 0; k < S.n; k++) { const y = S.top * (k + 1) / S.n, z = S.z0 - (k + 1) * S.run; K.box(S.x - S.w / 2, y - 0.06, z, S.x + S.w / 2, y, z + S.run + 0.05, 0xb98a5a); }
  const za = S.z0, zb = S.z0 - S.n * S.run, foot = S.top / S.n; for (const e of [-1, 1]) { const x = S.x + e * (S.w / 2 + 0.03); K.in(x, 0, 0, -Math.PI / 2, () => { const q = [[za, 0], [za, foot * 1.0], [zb, S.top], [zb, S.top - 0.34], [za - 0.35, 0]]; K.slab(q.reverse(), -0.035, 0.035, green); }); if (e > 0) { K.rod([x, 1.25, za - 0.1], [x, S.top + 0.95, zb], 0.035, green, 4); for (let k = 0; k <= 8; k++) { const t = k / 8, z = za - 0.1 + (zb - za + 0.1) * t, y = foot + (S.top - foot) * t; K.rod([x, y - 0.1, z], [x, y + 0.93, z], 0.022, green, 4); } } }
  for (const x of [S.x - 0.5, S.x + 0.5]) { K.box(x - 0.07, 0, zb + 0.1, x + 0.07, S.top - 0.1, zb + 0.24, green); K.box(x - 0.07, 0, zb + 2.8, x + 0.07, S.top * 0.58, zb + 2.94, green); }
  // behind: the line, two rails on their sleepers in stones, and the stop where it ends
  const T0 = -19, T1 = 11.4, tz = -6.5; 
  K.in(0, 0, tz, 0, () => {
    K.face([[T0, 0.12, 1.1], [T1, 0.12, 1.1], [T1, 0.12, -1.1], [T0, 0.12, -1.1]], 0x8b867c, { tex: GRIT }); K.face([[T0, 0, 1.6], [T1, 0, 1.6], [T1, 0.12, 1.1], [T0, 0.12, 1.1]], 0x857f75, { tex: GRIT }); K.face([[T1, 0, -1.6], [T0, 0, -1.6], [T0, 0.12, -1.1], [T1, 0.12, -1.1]], 0x857f75, { tex: GRIT });
    for (let x = T0 + 0.4; x < T1 - 0.2; x += 0.72) K.box(x - 0.11, 0.1, -0.95, x + 0.11, 0.19, 0.95, 0x5a4434, { skip: 'dlr' }); for (const s of [-0.5, 0.5]) { K.box(T0, 0.19, s - 0.035, T1 - 0.9, 0.31, s + 0.035, 0x7a6a5e, { skip: 'dlr' }); }
    for (const s of [-0.62, 0.62]) { K.box(T1 - 0.75, 0, s - 0.12, T1 - 0.5, 1.25, s + 0.12, 0x5a4434); K.rod([T1 - 0.6, 1.0, s], [T1 + 0.5, 0.1, s], 0.09, 0x5a4434, 4); } K.box(T1 - 0.95, 0.75, -1.05, T1 - 0.75, 1.15, 1.05, 0xb8402f); for (const s of [-0.7, 0, 0.7]) K.face([[T1 - 0.955, 0.75, s - 0.15], [T1 - 0.955, 0.75, s + 0.15], [T1 - 0.955, 1.15, s + 0.15], [T1 - 0.955, 1.15, s - 0.15]], WHITE); for (const s of [-0.5, 0.5]) K.in(T1 - 0.95, 0.95, s, -Math.PI / 2, () => K.lathe([[0.06, 0], [0.06, 0.2], [0.15, 0.2], [0.15, 0.26], [0, 0.27]], 8, 0x4a4f52), Math.PI / 2); K.lamp([1, 0.12, 0.08], () => K.ball(0.09, T1 - 0.85, 1.27, 0, 0xc0392b, { n: 6 }), { day: 0.3 });
  });
  return K.finish({ hours: HOURS.station });
}

function townHall(o = {}) {
  const K = new Kit((o.seed ?? 1) + 100), body = o.color ?? 0xf0ede2, trim = o.trim ?? 0xfaf7ee, roof = o.roof ?? 0x4f5a60, sh = 0x2f4f42, W = 7.5, F = 3.3, Bk = -5.5, P = 0.6, eave = 6.7, rise = 2.5;
  const tall = (u, id, more = {}) => ({ u, y: 1.45, w: 1.15, h: 2.2, id, frame: trim, mx: 3, my: 4, head: 'cap', shutters: sh, ...more }), up = (u, id, more = {}) => ({ u, y: 4.8, w: 1.1, h: 1.45, id, frame: trim, mx: 3, my: 2, head: 'wood', shutters: sh, ...more });
  const plain = { mx: 2, my: 2, shutters: undefined };                        // round the back, where nobody stops to look
  walls(K, -W - 0.05, Bk - 0.05, W + 0.05, F + 0.05, 0, P, GRANITE, ASHLAR);
  walls(K, -W, Bk, W, F, P, eave, body, CLAP, {
    front: [tall(-5.65, 'clerk'), tall(-3.0, 'hall-a'), tall(3.0, 'hall-b'), tall(5.65, 'records'), { u: 0, y: P, w: 2, h: 3.2, draw: (k, q) => doorway(k, { ...q, id: 'door', two: true, deep: 0.3, color: 0x2f4f42, frame: trim, glass: 0.5, light: 0.7 }) }, up(-5.65, 'up-a'), up(-3.0, 'up-b'), up(0, 'up-c'), up(3.0, 'up-d'), up(5.65, 'up-e')],
    right: [tall(-2.9, 'east-a', { mx: 2, my: 2 }), tall(0, 'east-b', { mx: 2, my: 2 }), tall(2.9, 'east-c', { mx: 2, my: 2 }), up(-2.9, 'east-d', { mx: 2, my: 2 }), up(0, 'east-e', { mx: 2, my: 2 }), up(2.9, 'east-f', { mx: 2, my: 2 })], left: [tall(-2.9, 'west-a', { mx: 2, my: 2 }), tall(0, 'west-b', { mx: 2, my: 2 }), tall(2.9, 'west-c', { mx: 2, my: 2 }), up(-2.9, 'west-d', { mx: 2, my: 2 }), up(0, 'west-e', { mx: 2, my: 2 }), up(2.9, 'west-f', { mx: 2, my: 2 })],
    back: [tall(-5, 'back-a', plain), tall(-2.2, 'back-b', plain), tall(2.2, 'back-c', plain), tall(5, 'back-d', plain), up(-5, 'back-e', plain), up(-2.2, 'back-f', plain), up(2.2, 'back-g', plain), up(5, 'back-h', plain)] });
  for (const x of [-W, W]) for (const z of [F, Bk]) { const a = x > 0 ? x - 0.42 : x - 0.06, b = x > 0 ? x + 0.06 : x + 0.42, c = z > 0 ? z - 0.42 : z - 0.06, d = z > 0 ? z + 0.06 : z + 0.42; K.box(a, P, c, b, eave, d, trim, { skip: 'ud' + (x > 0 ? 'l' : 'r') + (z > 0 ? 'b' : 'f') }); K.box(a - 0.05, eave - 0.55, c - 0.05, b + 0.05, eave - 0.4, d + 0.05, trim); }
  // the gable, made a pediment by a cornice right across; a round window in it
  for (const [z, t] of [[F, 0], [Bk, Math.PI]]) K.in(0, 0, z, t, () => { K.face([[-W, eave, 0], [W, eave, 0], [0, eave + rise, 0]], body, { tex: CLAP }); K.box(-W - 0.3, eave - 0.32, 0, W + 0.3, eave - 0.02, 0.16, trim, { skip: 'b' }); K.box(-W - 0.4, eave - 0.02, 0, W + 0.4, eave + 0.14, 0.4, trim, { skip: 'b' }); if (!t) for (let i = 0; i < 20; i++) K.box((i - 9.5) * 0.75 - 0.1, eave - 0.16, 0.16, (i - 9.5) * 0.75 + 0.1, eave - 0.02, 0.32, trim, { skip: 'bu' }); K.in(0, eave + 1.18, 0.0, 0, () => { K.lathe([[0.66, 0], [0.66, 0.08], [0.52, 0.09]], 14, trim); }, Math.PI / 2); K.in(0, eave + 1.18, 0, 0, () => { K.pane(t ? 'eye-back' : 'eye', [0, 0, 0, 1, 1], () => K.face(Array.from({ length: 14 }, (_, i) => [0.54 * Math.cos(i * Math.PI / 7), 0.54 * Math.sin(i * Math.PI / 7), 0.03]), 0x51707e)); for (let i = 0; i < 4; i++) K.in(0, 0, 0.05, 0, () => K.face([[-0.54, -0.02, 0], [0.54, -0.02, 0], [0.54, 0.02, 0], [-0.54, 0.02, 0]], trim, { snow: 0 }), 0, i * Math.PI / 4); }); });
  K.in(0, 0, 0, Math.PI / 2, () => gable(K, -F, -Bk, -W, W, eave, rise, roof, trim, { over: 0.45, end: 0.45 }));
  // the porch: four columns, a balcony rail over them, a step the whole width
  K.box(-5.3, 0, F, 5.3, P, 5.5, 0xb9b3a4, { skip: 'db', top: PAVER, tex: ASHLAR }); for (const [z0, z1, y] of [[5.5, 5.9, 0.4], [5.9, 6.3, 0.2]]) K.box(-2.5, 0, z0, 2.5, y, z1, 0xc6c0b2, { skip: 'db' });
  for (const x of [-4.7, -1.75, 1.75, 4.7]) { column(K, x, P, 5.05, 3.3, 0.21, trim, 9); } for (const x of [-4.95, 4.95]) K.box(x - 0.2, P, F, x + 0.2, 3.9, F + 0.12, trim, { skip: 'bud' });
  K.box(-5.15, 3.9, F, 5.15, 4.32, 5.32, trim, { skip: 'bu' }); K.face([[-5.15, 4.32, 5.32], [5.15, 4.32, 5.32], [5.15, 4.32, F], [-5.15, 4.32, F]], 0x8f9a94, { tex: SEAM }); K.box(-5.35, 4.32, F, 5.35, 4.46, 5.52, trim, { skip: 'b' }); K.drift([[-5.3, 4.46, 5.48], [5.3, 4.46, 5.48], [5.3, 4.46, F], [-5.3, 4.46, F]], 0.18);
  K.in(0, 4.1, 5.326, 0, () => K.sign(o.sign ?? 'TOWN HALL', 3.6, 0.36, { bg: 0xfaf7ee, fg: '#2f4f42', line: false, weight: 700 }));
  const rail = (x0, x1, z0, z1, y, n) => { K.rod([x0, y + 0.62, z0], [x1, y + 0.62, z1], 0.05, trim, 4); K.rod([x0, y + 0.08, z0], [x1, y + 0.08, z1], 0.035, trim, 4); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; K.box(x - 0.025, y + 0.1, z - 0.025, x + 0.025, y + 0.6, z + 0.025, trim, { skip: 'ud' }); } };
  for (const [a, b] of [[-4.95, -1.75], [-1.75, 1.75], [1.75, 4.95]]) rail(a, b, 5.25, 5.25, 4.46, 7); for (const s of [-1, 1]) { rail(s * 4.95, s * 4.95, 5.25, F, 4.46, 5); rail(s * 4.95, s * 2.6, 5.3, 5.3, P, 6); rail(s * 5.15, s * 5.15, 5.3, F, P, 5); } for (const x of [-4.95, -1.75, 1.75, 4.95]) { K.box(x - 0.1, 4.46, 5.15, x + 0.1, 5.24, 5.35, trim, { skip: 'd' }); K.ball(0.1, x, 5.32, 5.25, trim, { n: 6 }); }
  K.face([[-5.15, 3.9, F], [5.15, 3.9, F], [5.15, 3.9, 5.3], [-5.15, 3.9, 5.3]], 0x9fc0c8, { snow: 0 }); K.rod([0, 3.9, 4.3], [0, 3.55, 4.3], 0.014, IRON, 3); things.lantern(K, 0, 3.05, 4.3, 1.4);
  // the tower: a square stage with a clock to each side, an open belfry with its bell, a copper cap, and a high wheeler for a weathervane
  K.in(0, 0, 0.9, 0, () => {
    const s = 1.75, c0 = 11.75; walls(K, -s, -s, s, s, 7.6, c0, body, CLAP); for (const x of [-s, s]) for (const z of [-s, s]) K.box(x - 0.14, 7.6, z - 0.14, x + 0.14, c0, z + 0.14, trim, { skip: 'ud' });
    for (let i = 0; i < 4; i++) K.in(0, 0, 0, i * Math.PI / 2, () => { K.in(0, 10.55, s + 0.01, 0, () => K.clock(0.86, { rim: 0x2f4f42, n: 14 })); K.box(-s, 9.32, s, s, 9.42, s + 0.07, trim, { skip: 'b' }); });
    K.box(-s - 0.14, c0, -s - 0.14, s + 0.14, c0 + 0.16, s + 0.14, trim); K.box(-s - 0.32, c0 + 0.16, -s - 0.32, s + 0.32, c0 + 0.3, s + 0.32, trim); K.drift([[-2.05, c0 + 0.3, 2.05], [2.05, c0 + 0.3, 2.05], [2.05, c0 + 0.3, -2.05], [-2.05, c0 + 0.3, -2.05]], 0.12);
    const b = 1.2, y = c0 + 0.3, h = 1.25; K.box(-b - 0.1, y, -b - 0.1, b + 0.1, y + 0.3, b + 0.1, trim); for (let i = 0; i < 4; i++) K.in(0, 0, 0, i * Math.PI / 2, () => { const S = 8, a = 0.82, top = y + 0.3 + h; for (const e of [-1, 1]) K.box(Math.min(e * a, e * b), y + 0.3, b - 0.2, Math.max(e * a, e * b), top, b, trim, { skip: 'ud' }); for (let j = 0; j < S; j++) { const p = j * Math.PI / S, q = (j + 1) * Math.PI / S, A1 = [a * Math.cos(p), top - 0.55 + 0.5 * Math.sin(p)], B1 = [a * Math.cos(q), top - 0.55 + 0.5 * Math.sin(q)]; K.face([[A1[0], A1[1], b], [A1[0], top, b], [B1[0], top, b], [B1[0], B1[1], b]], trim, { snow: 0 }); K.face([[B1[0], B1[1], b - 0.12], [B1[0], top, b - 0.12], [A1[0], top, b - 0.12], [A1[0], A1[1], b - 0.12]], dim(trim, 0.7), { snow: 0 }); } });
    const t = y + 0.3 + h; K.lathe([[0.42, 0], [0.36, 0.1], [0.24, 0.4], [0.18, 0.58], [0, 0.64]], 9, 0xb08a3c, 0, t - 1.0, 0); K.rod([-1, t - 0.34, 0], [1, t - 0.34, 0], 0.05, WOOD, 4); K.box(-b - 0.2, t, -b - 0.2, b + 0.2, t + 0.14, b + 0.2, trim);
    K.lathe([[1.9, 0], [1.5, 0.14], [0.95, 0.42], [0.62, 0.8], [0.3, 1.1], [0.08, 1.25], [0.05, 1.5], [0, 1.52]], 4, 0x6f9a86, 0, t + 0.14, 0, { turn: 0.5 }); K.in(0, t + 2.28, 0, 0.5, () => { const g = BRASS, ring = (R, x, y) => { for (let i = 0; i < 10; i++) { const p = i * Math.PI / 5, q = (i + 1) * Math.PI / 5; K.slab([[x + R * Math.cos(p), y + R * Math.sin(p)], [x + R * Math.cos(q), y + R * Math.sin(q)], [x + (R - 0.05) * Math.cos(q), y + (R - 0.05) * Math.sin(q)], [x + (R - 0.05) * Math.cos(p), y + (R - 0.05) * Math.sin(p)]], -0.02, 0.02, g, { snow: 0, edges: [0, 0, 0, 0] }); } }; K.rod([0, -0.8, 0], [0, -0.32, 0], 0.03, IRON, 4); K.rod([-0.75, -0.36, 0], [0.75, -0.36, 0], 0.022, IRON, 4); ring(0.42, 0.18, 0.1); ring(0.15, -0.46, -0.17); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; K.rod([0.18 - 0.4 * Math.cos(a), 0.1 - 0.4 * Math.sin(a), 0], [0.18 + 0.4 * Math.cos(a), 0.1 + 0.4 * Math.sin(a), 0], 0.009, g, 3); } K.rod([-0.46, -0.17, 0], [-0.28, 0.34, 0], 0.022, g, 4); K.rod([-0.28, 0.34, 0], [0.1, 0.62, 0], 0.022, g, 4); K.rod([0.1, 0.62, 0], [0.18, 0.1, 0], 0.022, g, 4); K.rod([-0.08, 0.6, 0], [0.12, 0.6, 0], 0.035, g, 4); K.rod([0.2, 0.68, -0.2], [0.2, 0.68, 0.2], 0.018, g, 4); });
  });
  things.chimney(K, -4.6, -3.6, 7.2, 10, 0.8, 0.8); things.chimney(K, 4.6, -3.6, 7.2, 10, 0.8, 0.8); things.pipe(K, 7.2, 0, eave - 0.4, F + 0.07); things.pipe(K, -7.2, 0, eave - 0.4, F + 0.07);
  notice(K, 6.4, 5.2, -0.12, 'Town business', 0x2f4f42); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) K.bush(0.5, s * (5.9 + i * 1.0), 0.36, F + 0.65, 0x3d6a35);
  return K.finish();
}

// ---- The square ------------------------------------------------------------------------------------------------------------------------
// Boards on iron: the bench of the square, sat facing +z. How it looks broken is `bad`.
function bench(K, bad = false) {
  const slat = bad ? 0x77706a : 0xa8743c, iron = bad ? 0x4a4038 : 0x2b3a35;
  const end = x => { K.box(x - 0.035, 0, 0.2, x + 0.035, 0.44, 0.28, iron); K.rod([x, 0, -0.34], [x, 0.46, -0.2], 0.035, iron, 4); K.rod([x, 0.46, -0.2], [x, 0.95, -0.33], 0.03, iron, 4); K.box(x - 0.03, 0.38, -0.22, x + 0.03, 0.44, 0.28, iron); K.rod([x, 0.66, -0.22], [x, 0.66, 0.26], 0.03, iron, 4); K.rod([x, 0.44, 0.24], [x, 0.66, 0.24], 0.025, iron, 4); K.box(x - 0.07, 0, 0.16, x + 0.07, 0.03, 0.32, iron); };
  const seat = i => [0.45, -0.19 + i * 0.115], back = i => [0.55 + i * 0.115, -0.235 - i * 0.03];
  if (!bad) {
    for (const x of [-0.86, 0, 0.86]) end(x);
    for (let i = 0; i < 5; i++) { const [y, z] = seat(i); K.box(-0.95, y, z - 0.047, 0.95, y + 0.035, z + 0.047, slat); } for (let i = 0; i < 4; i++) { const [y, z] = back(i); K.box(-0.95, y, z - 0.01, 0.95, y + 0.095, z + 0.025, slat); }
    K.box(-0.17, 0.68, -0.247, 0.17, 0.74, -0.236, BRASS, { skip: 'b' }); return;
  }
  // one end has given way: the seat slopes to the ground, slats gone or snapped, the rest of it lying about
  end(-0.86); K.in(0.78, 0.0, 0.12, 0.35, () => end(0), 0, -1.25);
  K.in(-0.95, 0.45, 0, 0, () => { for (const [i, L] of [[0, 1.85], [1, 0.8], [3, 1.86], [4, 0.55]]) { const z = -0.19 + i * 0.115; K.box(0, 0, z - 0.047, L, 0.035, z + 0.047, dim(slat, 0.9 + 0.06 * i)); if (L < 1) K.slab([[L, 0], [L + 0.16, 0.01], [L + 0.05, 0.02], [L + 0.12, 0.035], [L, 0.035]], z - 0.03, z + 0.03, 0xc9a26a); } }, 0, -0.235);
  K.in(-0.95, 0.55, -0.24, 0, () => { K.box(0, 0, 0, 1.9, 0.095, 0.03, slat); }, 0, -0.27); K.in(-0.95, 0.8, -0.3, 0, () => { K.box(0, 0, 0, 0.62, 0.095, 0.03, slat); K.slab([[0.62, 0], [0.8, 0.03], [0.68, 0.05], [0.76, 0.095], [0.62, 0.095]], 0, 0.03, 0xc9a26a); }, 0, 0.05);
  K.in(0.3, 0.015, 0.62, 0.5, () => K.box(-0.5, 0, -0.05, 0.5, 0.035, 0.05, slat, { skip: '' })); K.in(-0.35, 0.015, 0.5, -0.3, () => { K.box(-0.28, 0, -0.05, 0.28, 0.035, 0.05, slat, { skip: '' }); K.slab([[0.28, 0], [0.4, 0.01], [0.3, 0.035], [0.28, 0.035]], -0.04, 0.04, 0xc9a26a); });
  for (const [x, z] of [[0.9, -0.3], [0.7, 0.55], [-0.6, 0.42]]) K.bush(0.12, x, 0.05, z, 0x6d7f3c);
}
// Something that is one thing broken and another mended: both are made, one is seen. extra adds more to userData.
function states(made, first, extra = {}) {
  const g = new THREE.Group(), all = Object.values(made); all.forEach(a => g.add(a));
  const each = f => (...a) => all.forEach(m => m.userData[f]?.(...a));
  Object.assign(g.userData, { windows: [], snow: each('snow'), night: each('night'), tick: each('tick'), state: first, set(s) { if (!made[s]) return; g.userData.state = s; for (const [k, m] of Object.entries(made)) m.visible = k === s; } }, extra);
  g.userData.set(first); return g;
}
export function parkBench() { const A1 = new Kit(3), B1 = new Kit(4); bench(A1); bench(B1, true); return states({ whole: A1.finish(), broken: B1.finish() }, 'whole'); }

// A lamp on a fluted post, four metres high: 'on' (it comes on with the dark), 'off' (sound, but dark whatever the hour), 'broken'.
export function streetLamp() {
  const green = 0x2b4a40, foot = K => K.lathe([[0.24, 0], [0.24, 0.1], [0.17, 0.16], [0.15, 0.6], [0.1, 0.7]], 8, green), stem = (K, h) => { K.lathe([[0.1, 0.7], [0.065, 0.95], [0.05, h]], 8, green); K.lathe([[0.075, h * 0.62], [0.09, h * 0.62 + 0.05], [0.055, h * 0.62 + 0.1]], 8, green); };
  const head = (K, how) => {                                                  // four panes in a frame under a little roof
    K.lathe([[0.05, 0], [0.13, 0.06], [0.15, 0.1]], 8, green); const a = 0.135, b = 0.2, h = 0.5, P = (s, i) => { const t = (i + 0.5) * Math.PI / 2; return [s * Math.SQRT2 * Math.sin(t), s * Math.SQRT2 * Math.cos(t)]; };
    for (let i = 0; i < 4; i++) { const p = P(a, i), q = P(a, i + 1), u = P(b, i), v = P(b, i + 1); K.rod([p[0], 0.1, p[1]], [u[0], 0.1 + h, u[1]], 0.018, green, 4); if (how === 'broken' && i !== 1) { if (i === 2) K.face([[p[0], 0.1, p[1]], [q[0], 0.1, q[1]], [q[0] * 1.06, 0.3, q[1] * 1.06], [p[0] * 1.02, 0.18, p[1] * 1.02]], 0xb9ccd0, { snow: 0 }); continue; }
      const f = () => K.face([[p[0], 0.1, p[1]], [q[0], 0.1, q[1]], [v[0], 0.1 + h, v[1]], [u[0], 0.1 + h, u[1]]], how === 'on' ? 0xf5e6bd : 0xb4c4c4, { snow: 0 }); if (how === 'on') K.lamp([1, 0.72, 0.36], f); else f(); }
    K.lathe([[0.32, 0.1 + h], [0.33, 0.64], [0.2, 0.76], [0.09, 0.84], [0.05, 0.9], [0.03, 1.0], [0, 1.02]], 8, green); K.lathe([[0, 0.6], [0.32, 0.6]].reverse(), 8, dim(green, 0.6)); if (how === 'broken') K.post(0.02, 0.2, 0xc9ccc8, 0, 0.1, 0, 4);
  };
  const well = how => { const K = new Kit(5); foot(K); stem(K, 3.2); K.rod([-0.36, 2.95, 0], [0.36, 2.95, 0], 0.022, green, 4); for (const s of [-1, 1]) K.ball(0.04, s * 0.37, 2.95, 0, BRASS, { n: 5 }); K.in(0, 3.2, 0, 0, () => head(K, how)); return K.finish(); };
  // broken: leaning, its neck snapped and the head hanging by the wire, glass on the ground
  const K = new Kit(6); K.in(0, 0, 0, 0, () => { foot(K); stem(K, 2.95); K.rod([-0.36, 2.75, 0], [0.12, 2.75, 0], 0.022, green, 4); K.lathe([[0.05, 2.95], [0.02, 3.06], [0.045, 3.0]], 6, 0x8a5a3a); K.rod([0, 2.98, 0], [0.2, 3.14, 0.02], 0.012, 0x1c1c1c, 3); K.rod([0.2, 3.14, 0.02], [0.4, 2.86, 0.04], 0.012, 0x1c1c1c, 3); K.in(0.42, 2.84, 0.04, 0.3, () => head(K, 'broken'), 0, -2.45); }, 0.03, -0.13);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + 0.09 * i, x = 0.5 + r * Math.cos(a) * 0.7, z = r * Math.sin(a) * 0.7; K.in(x, 0.02, z, a, () => K.face([[-0.07, 0, 0.05], [0.08, 0, 0.03], [0.0, 0.015, -0.08]], 0xd6e6ea, { snow: 0 })); }
  for (const [x, z] of [[0.3, 0.1], [-0.28, 0.1], [0.05, -0.3]]) K.bush(0.13, x, 0.04, z, 0x6d7f3c);
  const on = well('on'), g = states({ on, off: well('off'), broken: K.finish() }, 'on');
  // on, at night, it lays a soft round of light on the ground: one more small mesh, there only then
  let dark = 0; const pool = lightPool(3.6); g.add(pool); const show = () => { pool.visible = g.userData.state === 'on' && dark > 0.25; pool.material.opacity = 0.5 * Math.min(1, Math.max(0, (dark - 0.25) / 0.4)); }, set = g.userData.set, night = g.userData.night;
  g.userData.set = s => { set(s); show(); }; g.userData.night = k => { night(k); dark = k; show(); }; show(); return g;
}
function lightPool(r) {
  const n = 20, p = [], c = [], v = (R, i, k) => { p.push(R * Math.cos(i * 2 * Math.PI / n), 0.05, -R * Math.sin(i * 2 * Math.PI / n)); c.push(k, k * 0.66, k * 0.32); };
  const R = [[0, 0.62], [0.3, 0.42], [0.6, 0.16], [1, 0]]; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const [a, x] = R[j], [b, y] = R[j + 1]; v(a * r, i, x); v(b * r, i, y); v(b * r, i + 1, y); if (j) { v(a * r, i, x); v(b * r, i + 1, y); v(a * r, i + 1, x); } }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false }));
}

// A door on its own in a garden wall. 'broken': off its top hinge, boards out, the wall coming down; 'whole': painted, a lantern lit over it, roses out.
// open(k), 0 to 1, swings the mended one inward; the broken one only gives a little.
export function loneDoor(o = {}) {
  const gap = 1.06, H = 2.06, color = o.color ?? 0x2f6f86, wallC = 0xa79f90;
  const wallOf = (K, bad) => {
    for (const s of [-1, 1]) K.in(0, 0, 0, 0, () => {
      const a = gap / 2 + 0.12, b = 2.7, rows = bad && s > 0 ? [[a, 2.7, 0.7], [a, 2.2, 1.15], [a, 1.35, 1.5]] : [[a, b, 1.55]]; let y = 0;
      for (const [u, v, t] of rows) { K.box(Math.min(s * u, s * v), y, -0.2, Math.max(s * u, s * v), t, 0.2, bad ? dim(wallC, 0.9) : wallC, { tex: ASHLAR, skip: y ? 'd' : 'd' }); y = t; }
      if (!bad || s < 0) { K.box(Math.min(s * a, s * b), 1.55, -0.26, Math.max(s * a, s * b), 1.68, 0.26, 0xc6bfae); K.drift([[Math.min(s * a, s * b), 1.68, 0.26], [Math.max(s * a, s * b), 1.68, 0.26], [Math.max(s * a, s * b), 1.68, -0.26], [Math.min(s * a, s * b), 1.68, -0.26]], 0.14); K.box(s * b - 0.17, 0, -0.27, s * b + 0.17, 1.84, 0.27, 0xb9b2a2, { tex: ASHLAR }); K.ball(0.2, s * b, 2.0, 0, 0xc6bfae, { n: 8 }); }
      else { for (const [x, z, k] of [[1.7, 0.55, 0.3], [2.1, 0.42, 0.24], [2.45, 0.7, 0.34], [1.3, 0.62, 0.2], [2.6, -0.5, 0.28], [2.9, 0.2, 0.32], [2.0, 0.85, 0.18]]) K.in(x, 0, z, x * 5, () => K.box(-k * 0.7, 0, -k * 0.5, k * 0.7, k * 0.75, k * 0.5, dim(wallC, 0.85 + 0.1 * (x % 1)))); }
    });
    const f = bad ? 0x8d857a : CREAM; for (const s of [-1, 1]) K.box(s * (gap / 2 + 0.06) - 0.07, 0, -0.24, s * (gap / 2 + 0.06) + 0.07, H + 0.1, 0.24, f); K.box(-gap / 2 - 0.13, H + 0.08, -0.24, gap / 2 + 0.13, H + 0.22, 0.24, f); K.box(-gap / 2, 0, -0.22, gap / 2, 0.05, 0.3, 0x9f998c);
    const roof = bad ? 0x6f665c : 0x8a4a3a, e = 0.92; for (const s of [-1, 1]) { if (bad && s > 0) { K.in(0.95, 0.35, 0.5, 0.4, () => K.box(-0.5, -0.03, -0.35, 0.5, 0.03, 0.35, roof, { skip: '', tex: SHINGLE }), 0, 0.9); continue; } const q = [[0, 2.72], [s * e, H + 0.18], [s * e, H + 0.25], [0, 2.8]]; K.slab(s > 0 ? q.reverse() : q, -0.42, 0.42, roof, { tex: SHINGLE }); const t = [[0, 2.8, 0.42], [s * e, H + 0.25, 0.42], [s * e, H + 0.25, -0.42], [0, 2.8, -0.42]]; K.drift(s < 0 ? t : t.reverse(), 0.14); }
    K.slab([[-0.74, H + 0.22], [0.74, H + 0.22], [0, 2.68]], -0.2, 0.2, f);
  };
  const W1 = new Kit(11), B1 = new Kit(12); wallOf(W1, false); wallOf(B1, true);
  // the climbing rose: in leaf and flower when it is looked after, bare stems and a few leaves when it is not
  for (const [K, bad] of [[W1, false], [B1, true]]) { let p = [-1.3, 0.05, 0.27]; const P = [p, [-1.1, 0.7, 0.28], [-0.85, 1.35, 0.3], [-0.75, 1.95, 0.32], [-0.35, 2.36, 0.4], [0.2, 2.62, 0.42]]; for (const q of P.slice(1, bad ? 4 : 6)) { K.rod(p, q, 0.025, 0x5a4632, 4); p = q; } K.rod([-1.1, 0.7, 0.28], [-1.7, 1.4, 0.28], 0.02, 0x5a4632, 4);
    if (!bad) { [[-1.15, 0.8], [-1.0, 1.2], [-1.62, 1.35], [-1.35, 1.6], [-0.85, 1.6], [-0.78, 2.0], [-0.5, 2.3], [-0.15, 2.52], [0.2, 2.64], [-1.85, 1.62]].forEach(([x, y], i) => { K.bush(0.23, x, y, 0.3 + 0.08 * (y > 2), [0x4f7a3c, 0x44703a][i % 2]); K.bloom(0.07, x + 0.1, y + 0.08, 0.5 + 0.06 * (y > 2), [0xe2788a, 0xf0c4c4, 0xd9506a][i % 3], { n: 5 }); if (i % 2) K.bloom(0.06, x - 0.12, y - 0.02, 0.48, 0xe2788a, { n: 5 }); }); for (const s of [-1, 1]) K.in(0, 0, 0, 0, () => things.tub(K, s * 0.98 + (s < 0 ? 0 : 0.12), 0.62, s + 1)); things.lantern(K, 0.6, 1.52, 0.44, 0.9); K.rod([0.6, 1.98, 0.22], [0.6, 2.0, 0.46], 0.02, IRON, 4); }
    else { for (const [x, y] of [[-1.05, 0.8], [-0.85, 1.45], [-1.65, 1.35]]) K.bush(0.12, x, y, 0.3, 0x8a7a3c); for (const [x, z] of [[-0.9, 0.4], [-1.9, 0.35], [-0.2, 0.45], [0.35, 0.5], [1.6, 0.35], [2.4, 0.35], [-2.4, 0.4]]) { K.bush(0.17, x, 0.08, z, 0x7a8a44); K.rod([x, 0, z], [x + 0.08, 0.5, z + 0.04], 0.012, 0x8a8a4a, 3); } } }
  // the door itself hangs from x = -gap/2, a piece of its own so that it can swing
  const leaf = bad => { const K = new Kit(13), w = gap - 0.04, n = 6, c = bad ? 0x7f8f90 : color; for (let i = 0; i < n; i++) { if (bad && (i === 2 || i === 4)) { if (i === 4) { K.box(w * i / n + 0.004, 0.06, -0.025, w * (i + 1) / n - 0.004, 0.7, 0.025, dim(c, 0.9)); } continue; } K.box(w * i / n + 0.004, 0.06, -0.025, w * (i + 1) / n - 0.004, H - (bad && i === 5 ? 0.35 : 0), 0.025, dim(c, 0.92 + 0.05 * (i % 3)), { skip: '' }); }
    for (const z of [0.045, -0.045]) for (const y of [0.35, H - 0.42]) K.box(0.03, y, Math.min(z, z * 0.5), w - 0.03, y + 0.13, Math.max(z, z * 0.5), dim(c, 0.8), { skip: '' }); for (const z of [0.05, -0.05]) for (const y of [0.38, H - 0.39]) if (!bad || y < 1) K.box(0, y, Math.min(z, z * 1.2), 0.6, y + 0.07, Math.max(z, z * 1.2), IRON, { skip: '' });
    if (!bad) { for (const s of [-1, 1]) { K.lathe([[0.022, 0], [0.022, 0.05]], 5, BRASS, w - 0.1, 1.0, s * 0.05); K.ball(0.055, w - 0.1, 1.05, s * 0.1, 0xe0b84e, { n: 7 }); } } else { K.box(w - 0.12, 0.98, 0.025, w - 0.06, 1.1, 0.03, 0x1c1c1c); }
    return K.finish(); };
  const good = new THREE.Group(), bad = new THREE.Group(), L1 = leaf(false), L2 = leaf(true), wg = W1.finish(), bg = B1.finish();
  L1.position.set(-gap / 2 + 0.02, 0, 0); L2.position.set(-gap / 2 + 0.05, -0.02, 0.07); L2.rotation.set(0.05, -0.32, -0.13, 'YXZ'); good.add(wg, L1); bad.add(bg, L2);
  const both = (a, b) => ({ snow: k => { a.userData.snow(k); b.userData.snow(k); }, night: k => { a.userData.night(k); b.userData.night(k); } }); Object.assign(good.userData, both(wg, L1)); Object.assign(bad.userData, both(bg, L2));
  return states({ whole: good, broken: bad }, 'whole', { open(k) { L1.rotation.y = 1.75 * k; L2.rotation.y = -0.32 + 0.14 * k; } });
}

// A little timber shelter at the kerb, open to the front, with a bench, the times on the wall and a round sign up on a post.
export function busStop(o = {}) {
  const K = new Kit(21), g = o.color ?? 0x3f6b58, w = 1.7, B0 = -0.75;
  K.box(-1.8, 0, -0.9, 1.8, 0.12, 0.95, 0xb0a998, { top: PAVER }); for (const x of [-w, w]) for (const z of [B0, 0.6]) K.box(x - 0.06, 0.12, z - 0.06, x + 0.06, z > 0 ? 2.32 : 2.12, z + 0.06, CREAM, { skip: 'ud' });
  const pan = (x0, x1, y0, y1, d, open) => { K.wall(x0, y0, x1, y1, g, BOARDS, open); K.in((x0 + x1) / 2, 0, -0.05, Math.PI, () => K.wall(x0 - (x0 + x1) / 2, y0, x1 - (x0 + x1) / 2, y1, g, BOARDS, open.map(q => ({ ...q, u: -q.u + (x0 + x1) / 2, draw: () => {} })))); };
  const hole = { draw: (k, q) => { for (const [a, b] of [[-q.w / 2, -q.w / 2 + 0.05], [q.w / 2 - 0.05, q.w / 2], [-0.02, 0.02]]) k.box(a, 0, -0.07, b, q.h, 0.02, CREAM, { skip: 'ud' }); for (const y of [0, q.h - 0.05]) k.box(-q.w / 2, y, -0.07, q.w / 2, y + 0.05, 0.02, CREAM, { skip: 'lr' }); } };
  K.in(0, 0, B0 + 0.03, 0, () => pan(-w, w, 0.25, 2.1, 0, [{ u: -0.85, y: 1.12, w: 1.3, h: 0.75, ...hole }])); for (const s of [-1, 1]) K.in(s * w, 0, -0.08, -s * Math.PI / 2, () => pan(-0.65, 0.65, 0.25, 2.05, 0, [{ u: 0, y: 1.05, w: 0.95, h: 0.8, ...hole }]));
  const rf = (z, y) => [[-2.0, y, z], [2.0, y, z]], fr = [0.98, 2.42], bk = [-1.02, 2.12], top = [[-2, fr[1], fr[0]], [2, fr[1], fr[0]], [2, bk[1], bk[0]], [-2, bk[1], bk[0]]];
  K.face(top.map(([x, y, z]) => [x, y + 0.1, z]), 0x6b4a3c, { tex: SHINGLE }); K.drift(top.map(([x, y, z]) => [x, y + 0.1, z]), 0.2); K.face([...top].reverse(), 0xc9a878, { tex: BOARDS, snow: 0 }); K.box(-2, fr[1] - 0.04, fr[0], 2, fr[1] + 0.12, fr[0] + 0.04, CREAM); for (const s of [-1, 1]) { const e = [[bk[0], bk[1] - 0.04], [fr[0], fr[1] - 0.04], [fr[0], fr[1] + 0.12], [bk[0], bk[1] + 0.12]]; K.in(s * 2, 0, 0, -Math.PI / 2, () => K.slab(e, -0.02, 0.02, CREAM)); } K.box(-2, bk[1] - 0.04, bk[0] - 0.03, 2, bk[1] + 0.12, bk[0], CREAM);
  for (let i = 0; i < 3; i++) K.box(-1.55, 0.55, -0.62 + i * 0.14, 0.25, 0.6, -0.5 + i * 0.14, OAK); for (const x of [-1.4, 0.1]) K.box(x - 0.04, 0.12, -0.6, x + 0.04, 0.55, -0.24, 0x5a4434);
  K.in(0.95, 1.42, B0 + 0.07, 0, () => { K.box(-0.52, -0.62, -0.03, 0.52, 0.62, 0, CREAM); K.in(0, 0, 0.006, 0, () => K.sign('', 0.94, 1.14, { bg: 0xf7f2e4, key: 'bus-times', paint: (c, W, H) => { c.fillStyle = '#2f5d4a'; c.fillRect(0, 0, W, 0.24); c.fillStyle = '#f7f2e4'; c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (t, x, y, k, f = 600) => { c.save(); c.translate(x, y); c.scale(k / 100, k / 100); c.font = `${f} 100px Georgia, serif`; c.fillText(t, 0, 0); c.restore(); }; put('BUS TIMES', W / 2, 0.13, 0.14, 700); c.fillStyle = '#3a4440'; [['7:10', '7:40'], ['8:10', '9:10'], ['11:10', '1:10'], ['3:10', '4:10'], ['5:10', '6:40'], ['8:10', '—']].forEach(([a, b], i) => { c.globalAlpha = 0.12; if (i % 2) c.fillRect(0.04, 0.28 + i * 0.125, W - 0.08, 0.125); c.globalAlpha = 1; put(a, W * 0.3, 0.345 + i * 0.125, 0.095); put(b, W * 0.7, 0.345 + i * 0.125, 0.095); }); c.fillStyle = '#a8432f'; put('Wave. They’ll stop.', W / 2, H - 0.05, 0.075, 500); } })); });
  K.rod([2.25, 0, 0.7], [2.25, 2.75, 0.7], 0.035, 0x3a4440, 6); for (const t of [0, Math.PI]) K.in(2.25, 2.55, 0.7, t, () => { K.lathe([[0.32, 0.03], [0.32, 0.05], [0, 0.05]], 16, 0xe3a93a, 0, 0, 0, {}); }, Math.PI / 2); K.in(2.25, 2.55, 0.7, 0, () => { for (const t of [0, Math.PI]) K.in(0, 0, 0, t, () => K.in(0, 0, 0.056, 0, () => K.sign('BUS', 0.56, 0.3, { bg: 0xf7f2e4, line: false, key: 'bus-round', paint: (c, W, H) => { c.fillStyle = '#26302e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(W / 2, H / 2 + 0.01); c.scale(0.0027, 0.0027); c.font = '800 100px Arial, sans-serif'; c.fillText('BUS', 0, 0); c.restore(); } }))); });
  K.rod([0, 2.24, 0.2], [0, 2.1, 0.2], 0.012, IRON, 3); K.lathe([[0.15, 0], [0.05, 0.1], [0, 0.12]], 8, 0x2f4a40, 0, 2.02, 0.2); K.lamp([1, 0.74, 0.4], () => K.ball(0.07, 0, 2.02, 0.2, 0xf8ecca, { n: 6 }));
  return K.finish();
}

// The square, 50 by 44 m: setts in the middle, kept clear, brick walks to every side and corner of it, a stone ring for the big maple (the map plants it,
// at SIZES.square.tree), a bandstand across from it, benches that look in, and everything a square has. It wants level ground.
export function squareSet(o = {}) {
  const G = new Kit(31), K = new Kit(32), S = SIZES.square, [tx, tz] = [S.tree.x, S.tree.z], bx = 18.4, bz = 1, Y = 0.03, brick = 0xa8664c, edge = 0xcac2b0;
  const flat = (x0, z0, x1, z1, c, tex, y = Y) => G.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], c, { tex });
  // the ground first, the lowest of it first: walks, then their kerbs, then the setts
  const ring = (x, z, r0, r1, c, tex, y, n = 28) => { for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = (i + 1) * 2 * Math.PI / n, P = (r, t) => [x + r * Math.sin(t), y, z + r * Math.cos(t)]; G.face([P(r0, a), P(r1, a), P(r1, b), P(r0, b)], c, { tex }); } };
  const walk = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0), t = Math.atan2(-(z1 - z0), x1 - x0); G.in(x0, 0, z0, t, () => { G.face([[0, Y, w / 2], [L, Y, w / 2], [L, Y, -w / 2], [0, Y, -w / 2]], brick, { tex: PAVER }); for (const s of [-1, 1]) G.face([[0, Y + 0.004, s * w / 2 + 0.09], [L, Y + 0.004, s * w / 2 + 0.09], [L, Y + 0.004, s * w / 2 - 0.09], [0, Y + 0.004, s * w / 2 - 0.09]], edge); }); };
  for (const [x, z] of [[-24.6, -21.6], [24.6, -21.6], [-24.6, 21.6], [24.6, 21.6]]) walk(x, z, Math.sign(x) * 13.6, Math.sign(z) * 10.6, 2.4); walk(0, -22, 0, -11, 3.2); walk(0, 11, 0, 22, 3.2); walk(-25, 1, -14, 1, 2.4); walk(14, 1, 25, 1, 2.4);
  ring(tx, tz, 2.4, 4.6, brick, PAVER, Y + 0.006); ring(bx, bz, 3.4, 5.6, brick, PAVER, Y + 0.006); ring(0, -15.6, 0, 2.4, brick, PAVER, Y + 0.008);
  flat(-14.6, -11.6, 14.6, 11.6, brick, PAVER, Y + 0.012); flat(-12.9, -9.9, 12.9, 9.9, edge, 0, Y + 0.016); flat(-12.6, -9.6, 12.6, 9.6, 0xb4aa97, SETT, Y + 0.02);
  for (const r of [3.4, 3.1]) ring(0, 0, r - 0.16, r, r > 3.2 ? 0x8f5a48 : edge, 0, Y + 0.024, 36); for (let i = 0; i < 8; i++) G.in(0, 0, 0, i * Math.PI / 4, () => G.face([[0, Y + 0.024, 0], [0.42, Y + 0.024, 1.1], [0, Y + 0.024, i % 2 ? 2.1 : 2.8], [-0.42, Y + 0.024, 1.1]], i % 2 ? 0x8f5a48 : 0x5f6b68));
  // the maple's ring: a low wall of stone wide enough to sit on, leaves and earth inside
  { const n = 16; K.lathe([[2.5, 0], [2.5, 0.4]], n, 0xa79f90, tx, 0, tz, { tex: ASHLAR }); K.lathe([[2.56, 0.4], [2.56, 0.5], [2.04, 0.5], [2.04, 0.3]], n, 0xcac2b0, tx, 0, tz); K.lathe([[2.1, 0.3], [1.2, 0.42], [0, 0.46]], n, 0x6a5238, tx, 0, tz); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.9 + (i % 5) * 0.25; K.in(tx + r * Math.sin(a), 0.42, tz + r * Math.cos(a), a, () => K.face([[-0.1, 0, 0.08], [0.1, 0, 0.08], [0.06, 0.02, -0.1], [-0.08, 0.015, -0.08]], [0xc8562e, 0xe0943a, 0xd9b040][i % 3])); } }
  // the bandstand: eight sided, up four steps' worth, a rail, turned posts and a copper roof with a little lamp
  K.in(bx, 0, bz, 0, () => {
    const n = 8, R = 3.5, y = 0.8, t = { turn: 0.5 }, P = (r, i) => { const a = (i + 0.5) * Math.PI / 4; return [r * Math.sin(a), r * Math.cos(a)]; };
    K.lathe([[R, 0], [R, y - 0.1]], n, 0xa79f90, 0, 0, 0, { ...t, tex: ASHLAR }); K.lathe([[R + 0.08, y - 0.1], [R + 0.08, y]], n, CREAM, 0, 0, 0, t); K.sheltered(() => K.lathe([[R + 0.08, y], [0, y]], n, 0xb08a5c, 0, 0, 0, { ...t, tex: BOARDS }));
    for (let i = 0; i < n; i++) {
      const [x, z] = P(R - 0.18, i), [u, v] = P(R - 0.18, i + 1); K.lathe([[0.12, 0], [0.12, 0.9], [0.07, 1.0], [0.06, 2.3], [0.11, 2.4], [0.11, 2.62]], 6, CREAM, x, y, z);
      for (const s of [0, 1]) { const [p, q, w1, k] = s ? [x, z, u, v] : [u, v, x, z], a = Math.hypot(w1 - p, k - q), d = [(w1 - p) / a, (k - q) / a]; K.rod([p, y + 1.95, q], [p + d[0] * 0.6, y + 2.5, q + d[1] * 0.6], 0.035, CREAM, 4); }
      K.rod([x, y + 2.58, z], [u, y + 2.58, v], 0.08, CREAM, 4); if (i === 5) continue;     // the side toward the square is the way up
      K.rod([x, y + 0.88, z], [u, y + 0.88, v], 0.045, 0x35604e, 4); K.rod([x, y + 0.14, z], [u, y + 0.14, v], 0.035, CREAM, 4); for (let j = 1; j < 9; j++) { const e = j / 9, a = x + (u - x) * e, b = z + (v - z) * e; K.box(a - 0.02, y + 0.14, b - 0.02, a + 0.02, y + 0.86, b + 0.02, CREAM, { skip: 'ud' }); }
    }
    K.lathe([[0, 2.6], [R + 0.5, 2.6]].map(([r, h]) => [r, y + h]), n, 0xbfd3d2, 0, 0, 0, { ...t, snow: 0 }); K.lathe([[R + 0.5, 2.6], [R + 0.5, 2.78]].map(([r, h]) => [r, y + h]), n, CREAM, 0, 0, 0, t);
    const roof = [[R + 0.56, 2.76], [2.2, 3.55], [0.75, 4.1], [0.62, 4.15], [0.62, 4.5]], C0 = 0x5f8f7e; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const [a, b] = [roof[j], roof[j + 1]], q = [[...P(a[0], i)], [...P(a[0], i + 1)], [...P(b[0], i + 1)], [...P(b[0], i)]].map(([x, z], k) => [x, y + (k < 2 ? a[1] : b[1]), z]); K.face(q, dim(C0, i % 2 ? 1 : 0.93), { tex: 0 }); K.drift(q, 0.16); }
    K.lathe(roof.slice(2).map(([r, h]) => [r, y + h]), n, CREAM, 0, 0, 0, t); K.lathe([[0.85, 4.5], [0.4, 4.85], [0.08, 5.05], [0.05, 5.4], [0, 5.42]].map(([r, h]) => [r, y + h]), n, C0, 0, 0, 0, t); K.ball(0.1, 0, y + 5.45, 0, BRASS);
    K.rod([0, y + 2.6, 0], [0, y + 2.3, 0], 0.015, IRON, 3); things.lantern(K, 0, y + 1.72, 0, 1.5); for (let i = 0; i < n; i++) { const [x, z] = P(R + 0.3, i), [u, v] = P(R + 0.3, i + 1); for (let j = 0; j < 4; j++) { const e = (j + 0.5) / 4; K.lamp([1, 0.75, 0.42], () => K.ball(0.055, x + (u - x) * e, y + 2.52, z + (v - z) * e, 0xf8ecca, { n: 4 })); } }
    for (const [x, h] of [[-3.7, 0.53], [-4.1, 0.27]]) K.box(x - 0.2, 0, -0.9, x + 0.2, h, 0.9, 0xc6c0b2); for (const s of [-1, 1]) { K.rod([-4.25, 0.95, s * 0.95], [-3.4, 1.65, s * 1.1], 0.035, 0x35604e, 4); K.rod([-4.25, 0, s * 0.95], [-4.25, 0.97, s * 0.95], 0.035, 0x35604e, 4); }
    K.in(0, y, 0, 0, () => { for (const [x, z] of [[-1.1, 0.9], [0.2, -1.1], [1.3, 0.6]]) things.chair(K, x, z, -Math.PI / 2, 0x7a5638); });
  });
  // benches, all looking in; between them tubs of flowers
  for (const [x, z, t] of [[-7, -13.1, 0], [7, -13.1, 0], [-7, 13.1, Math.PI], [7, 13.1, Math.PI], [-22.2, -4.6, Math.PI / 2 - 0.5], [-22.2, 6.6, Math.PI / 2 + 0.5], [21.6, -7.2, -0.9], [21.6, 9.2, Math.PI + 0.9]]) { K.in(x, 0, z, t, () => bench(K)); if (Math.abs(x) < 8) { K.in(0, 0, 0, 0, () => { things.tub(K, x - 1.5, z, 1); things.tub(K, x + 1.5, z, 2); }); } }
  // the drinking fountain, a bowl for people and one below for dogs
  K.in(0, 0, -14.2, 0, () => { K.box(-0.34, 0, -0.34, 0.34, 0.12, 0.34, 0xa79f90); K.lathe([[0.22, 0.12], [0.16, 0.24], [0.14, 0.66], [0.3, 0.8], [0.34, 0.9], [0.28, 0.9], [0.2, 0.84], [0, 0.83]], 10, 0xc6bfae); K.lathe([[0.27, 0.875], [0, 0.875]], 10, 0x8fb8c4, 0, 0, 0, { snow: 0 }); K.rod([-0.2, 0.88, 0], [-0.2, 1.02, 0], 0.018, BRASS, 5); K.rod([-0.2, 1.02, 0], [-0.1, 1.04, 0], 0.018, BRASS, 5); K.lathe([[0.16, 0], [0.22, 0.14], [0.17, 0.14], [0, 0.1]], 8, 0xc6bfae, 0.42, 0, 0.12); K.lathe([[0.17, 0.125], [0, 0.125]], 8, 0x8fb8c4, 0.42, 0, 0.12, { snow: 0 }); });
  // racks for the bikes, two of them never quite empty
  for (const [x, z, c] of [[-10.5, 18.5, [0x3a6fb0, null, 0xc0392b]], [10.5, 18.5, [null, 0xd9a62e, null]]]) K.in(x, 0, z, 0, () => { for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.9, q = Array.from({ length: 7 }, (_, j) => { const t = Math.PI * j / 6; return [a, 0.52 + 0.3 * Math.sin(t), 0.34 * Math.cos(t)]; }); K.rod([a, 0, 0.34], q[0], 0.028, 0x35604e, 5); K.rod([a, 0, -0.34], q[6], 0.028, 0x35604e, 5); for (let j = 0; j < 6; j++) K.rod(q[j], q[j + 1], 0.028, 0x35604e, 5); } G.face([[x - 2.1, Y, z + 1.1], [x + 2.1, Y, z + 1.1], [x + 2.1, Y, z - 1.1], [x - 2.1, Y, z - 1.1]], 0x9f998c, { tex: PAVER }); c.forEach((k, i) => { if (k) K.in((i - 1.5) * 0.9 + 0.12, 0, 0.1, Math.PI / 2, () => things.bike(K, k, { n: 10, basket: i === 0 })); }); });
  // beds of late flowers inside the corners of the walks, and a board with the town's map
  for (const [x, z] of [[-10.2, -16.6], [10.2, -16.6]]) { K.box(x - 2.2, 0, z - 0.8, x + 2.2, 0.36, z + 0.8, 0xa79f90, { tex: ASHLAR, skip: 'du' }); K.face([[x - 2.2, 0.36, z + 0.8], [x + 2.2, 0.36, z + 0.8], [x + 2.2, 0.36, z - 0.8], [x - 2.2, 0.36, z - 0.8]], 0x5a4632); for (let i = 0; i < 9; i++) K.bush(0.34, x - 1.85 + i * 0.46, 0.5, z + (i % 2 ? 0.28 : -0.3), [0x4f7a3c, 0x5f8544][i % 2]); for (let i = 0; i < 18; i++) K.bloom(0.09, x - 1.9 + i * 0.224, 0.76 + 0.05 * (i % 3), z + [0.32, -0.28, 0.05][i % 3], [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6][(i * 7) % 4], { n: 4 }); }
  notice(K, 4.4, 17.4, Math.PI, 'Around town', 0x35604e);
  // six posts round the edge of the setts, with flags strung along the sides: over your head, and none across the middle
  const at = [[-13.6, -10.6], [0, -10.6], [13.6, -10.6], [13.6, 10.6], [0, 10.6], [-13.6, 10.6]], h = 4.6, FL = [0xc8472f, 0xf0e2c0, 0x2f7f8c, 0xe3a93a, 0x6b8f4a];
  for (const [x, z] of at) { K.lathe([[0.16, 0], [0.16, 0.3], [0.07, 0.4], [0.05, h]], 6, CREAM, x, 0, z); K.ball(0.1, x, h + 0.08, z, BRASS, { n: 6 }); }
  if (o.bunting !== false) at.forEach(([x, z], i) => { const [u, v] = at[(i + 1) % 6], L = Math.hypot(u - x, v - z), n = Math.round(L / 0.62), P = e => [x + (u - x) * e, h - 0.12 - 3.4 * e * (1 - e) * (L / 20), z + (v - z) * e]; for (let j = 0; j < n; j++) { const a = P(j / n), b = P((j + 1) / n), m = P((j + 0.5) / n), c = FL[(j + i) % 5], f = [[a[0] + (b[0] - a[0]) * 0.1, a[1], a[2] + (b[2] - a[2]) * 0.1], [m[0], m[1] - 0.36, m[2]], [a[0] + (b[0] - a[0]) * 0.9, b[1], a[2] + (b[2] - a[2]) * 0.9]]; K.face(f, c, { snow: 0 }); K.face([...f].reverse(), c, { snow: 0 }); if (!(j % 2)) { const e = P(Math.min(1, (j + 2) / n)); K.rod(a, e, 0.008, 0x3a3a38, 3); } } });
  const g = new THREE.Group(), a = G.finish({ ground: true }), b = K.finish(); g.add(a, b); Object.assign(g.userData, { windows: [], tree: S.tree, snow(k) { a.userData.snow(k * 0.9); b.userData.snow(k); }, night(k) { b.userData.night(k); } });
  return g;
}

export const OWN = Object.fromEntries(Object.entries({ library, pharmacy, station, townhall: townHall, shopbrick: shopBrick, shopwood: shopWood, frameshop: frameShop }).map(([k, draw]) => [k, { ...SIZES[k], draw }]));
