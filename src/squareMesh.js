// A real city as it is drawn (city.js has the rules; Harvard Square on Square Taper): its streets, brick walks, paths and lawns laid over the land in one sheet, its
// houses stood on their real footprints, its fences, lamps and the bridges over the river. The City's map is where things are; the look is the game's own: flat
// colours, plain shapes, painted windows. All of it is cut into squares CHUNK metres wide, so that what is out of sight costs nothing, and each square is three
// meshes: the ground, what is painted on the streets, and the houses. The windows are painted by the material and not built, which is what keeps the houses cheap.
import * as THREE from 'three';
import { HYGGE, ROOM } from './hygge.js';
import { PIT, KERB, cityRing, standing, LEFT_OUT } from './city.js';
import { landmarks } from './squareLandmarks.js';
import { shopfronts, shopLit } from './squareShops.js';
import { citySpill } from './windowlight.js';
import { CULL } from './farland.js';

const CHUNK = 130, CELL = 8;                              // CELL: how finely the sheet follows the land, metres
const C3 = new THREE.Color(), hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const TONE = { road: 0x63666c, brick: 0xa9614a, concrete: 0xb9b2a4, path: 0xc9b48e, drive: 0x8c8983, lawn: 0x7ea04c, kerb: 0xa9aaa8, line: 0xe9e6dc, bike: 0x4f9a72 };
const GROUNDS = ['road', 'brick', 'concrete', 'path', 'drive', 'lawn'];
export const SLATE = [0x4d5058, 0x595a60, 0x6a4a42, 0x5a4a44], TAR = 0x67645f;
const SHADES = { brick: [0x9a5b4a, 0xa4654f, 0x8d5346, 0xa87460, 0x96594c], shingle: [0x9aa08c, 0x8f7b62, 0x7d8f94, 0xc4a878], clapboard: [0xe9dfc4, 0xd8c48a, 0x9fb4b0, 0xe6e2d8, 0xc98f6a], stucco: [0xe2d6be, 0xd9c6a4], siding: [0xcfc8b6, 0xaab6b0], concrete: [0xc2bcae, 0xb4aea2], glass: [0xb06a50, 0x9c5a46] };
const TOWN = [0xd9cdb2, 0xa26450, 0xc7a67c, 0x8f5a4b, 0xe3dcc9, 0xa9b39c, 0xb57a5c, 0x94a3aa, 0xc9a765, 0x7d6257, 0xb98a78, 0xcfc4ae];   // the blocks of shops: every house a different one
export const TRIM = [0xf0ebdf, 0xe6dfcc, 0xd9d2c0], SHOP = [0x2f5d62, 0x7a2f35, 0x2f4a3a, 0x3a4a6a, 0xc98a3a, 0x4a3a34, 0x8a3b3b, 0x5a7a4a];

const DOORS = [0x2f4a3a, 0x7a2f35, 0x23262b, 0x2d4766, 0x6a3a26, 0x8a2f2a];

// Triangles gathered up: positions, normals, colours and two spare numbers of four for the materials.
function bin(extra = {}) {
  const pos = [], nor = [], col = [], more = Object.fromEntries(Object.keys(extra).map(k => [k, []]));
  const tri = (a, b, c, color, n, ...ex) => {
    if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const L = Math.hypot(...n) || 1; n = n.map(v => v / L); }
    C3.setHex(color);
    for (const p of [a, b, c]) { pos.push(p[0], p[1], p[2]); nor.push(...n); col.push(C3.r, C3.g, C3.b); }
    Object.keys(more).forEach((k, i) => { const v = ex[i]; for (let j = 0; j < 3; j++) more[k].push(...(Array.isArray(v?.[0]) ? v[j] : v ?? new Array(extra[k]).fill(0))); });
  };
  const quad = (a, b, c, d, color, n, ...ex) => { tri(a, b, c, color, n, ...ex.map(v => Array.isArray(v?.[0]) ? [v[0], v[1], v[2]] : v)); tri(a, c, d, color, n, ...ex.map(v => Array.isArray(v?.[0]) ? [v[0], v[2], v[3]] : v)); };
  // An upright box w across, h tall, d deep, its foot at (x, y, z), turned by yaw.
  const box = (x, y, z, w, h, d, yaw, color, ...ex) => {
    const s = Math.sin(yaw), c = Math.cos(yaw), p = (u, up, v) => [x + u * c + v * s, y + up, z - u * s + v * c], a = w / 2, b = d / 2;
    const F = [[[-a, 0, b], [a, 0, b], [a, h, b], [-a, h, b]], [[a, 0, -b], [-a, 0, -b], [-a, h, -b], [a, h, -b]], [[a, 0, b], [a, 0, -b], [a, h, -b], [a, h, b]], [[-a, 0, -b], [-a, 0, b], [-a, h, b], [-a, h, -b]], [[-a, h, b], [a, h, b], [a, h, -b], [-a, h, -b]]];
    for (const f of F) quad(...f.map(q => p(...q)), color, null, ...ex);
  };
  const mesh = mat => {
    if (!pos.length) return null;
    const g = new THREE.BufferGeometry(), put = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    put('position', pos, 3); put('normal', nor, 3); put('color', col, 3); for (const k in more) put(k, more[k], extra[k]);
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.receiveShadow = true; return m;
  };
  return { tri, quad, box, mesh, pos, nor, col, more, get size() { return pos.length / 9; } };
}
// A ring with its holes as triangles, each [[x, z], [x, z], [x, z]], wound to face up.
export function triangles(rings) {
  const V = rings.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1])); return o; }), all = V.flat();
  return THREE.ShapeUtils.triangulateShape(V[0], V.slice(1)).map(t => { const p = t.map(i => [all[i].x, all[i].y]), a = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]); return a > 0 ? [p[0], p[2], p[1]] : p; });
}
// A convex piece cut along every line `step` apart, across x and then across z; each(piece, i, j).
function diced(poly, step, each) {
  const cut = (p, k, at, keep) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = (a[k] - at) * keep, B = (b[k] - at) * keep; if (A >= 0) o.push(a); if (A > 0 && B < 0 || A < 0 && B > 0) { const t = A / (A - B); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
  const strips = (p, k, then) => {
    const lo = Math.floor(Math.min(...p.map(q => q[k])) / step + 1e-6), hi = Math.ceil(Math.max(...p.map(q => q[k])) / step - 1e-6);
    if (hi - lo <= 1) return then(p, lo);
    for (let i = lo; i < hi; i++) { const q = cut(cut(p, k, i * step, 1), k, (i + 1) * step, -1); if (q.length > 2) then(q, i); }
  };
  strips(poly, 0, (p, i) => strips(p, 1, (q, j) => each(q, i, j)));
}
export const oriented = r => { let a = 0; for (let i = 0, n = r.length; i < n; i += 2) a += r[i] * r[(i + 3) % n] - r[(i + 2) % n] * r[i + 1]; if (a > 0) return r; const o = []; for (let i = r.length - 2; i >= 0; i -= 2) o.push(r[i], r[i + 1]); return o; };   // clockwise as you look down: the outside is on the left of each side

const U = { sqNight: { value: 0 }, sqSnow: { value: 0 }, sqGrass: { value: new THREE.Color(1, 1, 1) }, sqPools: { value: null }, sqBox: { value: new THREE.Vector4() } };
// Lamplight and the light of shop windows, as it lies on the ground: painted once on a picture of the city two metres to a dot, which the ground and the feet of the walls look up.
function pools(CITY) {
  const X0 = -424, Z0 = -530, W = 444, H = 600, a = new Float32Array(W * H), dab = (x, z, r, k) => { for (let j = Math.floor((z - r - Z0) / 2); j <= (z + r - Z0) / 2; j++) for (let i = Math.floor((x - r - X0) / 2); i <= (x + r - X0) / 2; i++) { const d = Math.hypot(i * 2 + 1 + X0 - x, j * 2 + 1 + Z0 - z) / r; if (d < 1 && i >= 0 && j >= 0 && i < W && j < H) a[j * W + i] += k * (1 - d * d) ** 2; } };
  for (const [x, z] of CITY.C.lamps) dab(x, z, 11, 0.8);
  for (const f of CITY.fronts) if (shopLit(f.i)) for (let u = 1.2; u < f.w; u += 2.4) dab(f.a[0] + f.t[0] * u + f.n[0] * 1.6, f.a[1] + f.t[1] * u + f.n[1] * 1.6, 5, 0.16);      // (the rest of it falls out of the window in its own shape: windowlight.js)
  const t = new THREE.DataTexture(Uint8Array.from(a, v => Math.min(255, v * 200)), W, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  U.sqPools.value = t; U.sqBox.value.set(X0, Z0, W * 2, H * 2);
}
const patched = (mat, key, vert, frag) => {
  mat.onBeforeCompile = function (s, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, renderer);        // sky.js gives every material the light there, the mist and the haze
    Object.assign(s.uniforms, U, HYGGE);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vert[0]).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert[1]);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sqNight, sqSnow; uniform vec3 sqGrass; uniform sampler2D sqPools; uniform vec4 sqBox;\n' + frag[0]).replace('#include <color_fragment>', '#include <color_fragment>\n' + frag[1]).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (frag[2] ?? ''));
  };
  mat.customProgramCacheKey = () => key;
  return mat;
};
const SOFT = 'float sqH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nfloat sqIn(float x, float lo, float hi, float w){ return clamp((min(x + w, hi) - max(x - w, lo)) / (2. * w), 0., 1.); }\n';
// The ground: a patchwork of slightly different tones, as the rest of the land has. The brick walks too: single bricks were too busy underfoot (Finn, 2026-12-29).
const groundMaterial = () => patched(new THREE.MeshLambertMaterial({ vertexColors: true }), 'sqGround', ['attribute float what; varying float vWhat; varying vec2 vAt;', 'vWhat = what; vAt = position.xz;'], [SOFT + 'varying float vWhat; varying vec2 vAt;', `
  { float patch0 = sqH(floor(vAt * .5)), fine = sqH(floor(vAt * 6.)), near = 1. - smoothstep(.02, .09, length(fwidth(vAt)));
    if (vWhat > 4.5) { diffuseColor.rgb = sqGrass * (.93 + .14 * patch0) * (1. + .12 * (fine - .5) * near); }
    else if (vWhat > .5 && vWhat < 1.5) diffuseColor.rgb *= .965 + .07 * patch0;
    else diffuseColor.rgb *= .955 + .07 * patch0 + .06 * (fine - .5) * near;
    float lies = vWhat < .5 ? .25 : vWhat > 4.5 ? 1. : .55; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.77, .82, .88), clamp(sqSnow * 1.5 - .5 * patch0, 0., 1.) * lies); }`,
  'totalEmissiveRadiance += (diffuseColor.rgb + .02) * vec3(1., .72, .42) * texture2D(sqPools, (vAt - sqBox.xy) / sqBox.zw).r * smoothstep(.2, .75, sqNight) * .75;']);
// The houses. wall: metres along the wall and up it, how long it is, how high; how: metres from floor to floor, what kind of house, its dice, the shade of its shopfront.
// Kinds: 0 plain (no windows), 1 a house, 2 a brick college hall, 3 shops with rooms over them, 4 concrete and glass, 5 a hall with tall windows.
const houseMaterial = far => patched(new THREE.MeshLambertMaterial({ vertexColors: true }), far ? 'sqFar' : 'sqHouse', ['attribute vec4 wall, how; varying vec4 vWall; flat varying vec4 vHow; varying float vUp; varying vec2 vAt; varying float vLow;', 'vLow = 1. - smoothstep(22., 27., position.y); vWall = wall; vHow = how; vUp = normal.y; vAt = position.xz + normal.xz * 1.5;' + (far ? 'transformed.y -= 45. * (1. - smoothstep(.85, .98, distance(position.xz, cameraPosition.xz) / wlFar.z));' : '')], [ROOM + SOFT + 'varying vec4 vWall; flat varying vec4 vHow; varying float vUp; varying vec2 vAt; varying float vLow; vec3 sqGlow = vec3(0.);', `
  if (vHow.y > .5) {
    float u = vWall.x, v = vWall.y, W = vWall.z, H = vWall.w, sh = vHow.x, kd = vHow.y, seed = vHow.z, au = max(fwidth(u) * .6, .002), av = max(fwidth(v) * .6, .002);
    vec3 trim = kd > 3.5 && kd < 4.5 ? vec3(.62, .60, .55) : vec3(.88, .85, .77), glass = vec3(.13, .19, .23);
    float shop = kd > 2.5 && kd < 3.5 ? 1. : 0., first = shop > .5 ? 4.3 : kd > 4.5 ? 1.2 : .9, bay = kd > 3.5 && kd < 4.5 ? 2.2 : kd > 4.5 ? 4.2 : kd < 1.5 ? 2.9 : 2.7;
    float n = max(1., floor(W / bay + .003)), cw = W / n, k = floor(u / cw), x = (u / cw - k - .5) * cw, f = floor((v - first) / sh), y = v - first - f * sh;
    float hw = kd > 4.5 ? .95 : kd > 3.5 ? cw * .5 - .14 : kd < 1.5 ? .5 : .56, y0 = kd > 3.5 && kd < 4.5 ? .5 : .55, y1 = kd > 4.5 ? sh - 1.1 : kd > 3.5 ? sh - .45 : y0 + 1.75;
    float there = step(kd, 5.5) * step(0., f) * step(first + f * sh + y1 + .487, H) * step(1.7, W), dice = sqH(vec2(k + seed * 31., f + seed * 17.));
    float wide = sqIn(x, -hw - .13, hw + .13, au) * sqIn(y, y0 - .2, y1 + .22, av) * there, win = sqIn(x, -hw, hw, au) * sqIn(y, y0, y1, av) * there;
    float bars = max(sqIn(x, -.035, .035, au), sqIn(y, (y0 + y1) * .5 - .04, (y0 + y1) * .5 + .04, av)) * step(kd, 3.5);
    if (kd > 3.5 && kd < 4.5) bars = max(sqIn(x, -.035, .035, au), sqIn(y, y0 + 2.06, y0 + 2.14, av));      // a big sheet of glass is parted at the height of a door, or it looks like one window on a floor half as high
    float sheen = .75 + .5 * sqH(vec2(k, f) + seed) + .35 * smoothstep(-.1, .1, (x / hw) + (y - y1) * .9 + .6);
    float lit = step(.52, dice) * smoothstep(.35, .7, sqNight);
    diffuseColor.rgb = mix(diffuseColor.rgb, trim, wide);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(glass * sheen, trim, bars), win);
    if (win * lit > 0.) sqGlow += hyRoom(vec2((x + hw) / (2. * hw), (y - y0) / (y1 - y0)), vec2(min(140., hw * 200.), floor((y1 - y0) * 50.) * 256. + floor(sqH(vec2(k + 3., f) + seed) * 250.))) * lit * win * (1. - bars) * .95;      // a room with a lamp in it (hygge.js)
    if (kd > 5.5) {                                                                // a shopfront by itself (squareShops.js): a stall riser, big panes, a door, a painted board over it
      float m = max(2., floor(W / 2.3)), sw = W / m, c = floor(u / sw), sx = (u / sw - c - .5) * sw, door = 1. - step(.5, abs(c - floor(m * fract(seed * 7.3))));
      vec3 paint = vec3(fract(vHow.w), fract(vHow.w * 256.), fract(vHow.w * 65536.));
      float pane = sqIn(sx, -sw * .5 + .13, sw * .5 - .13, au) * sqIn(v, mix(.62, .1, door), 2.72, av), leaf = door * (1. - sqIn(abs(sx), -1., .5, au) + sqIn(v, 2.1, 2.2, av)), board = sqIn(v, 3.0, 3.72, av);
      vec3 front = paint * (1. - .3 * sqIn(v, .12, .5, av) * sqIn(sx, -sw * .5 + .2, sw * .5 - .2, au)); front = mix(front, paint * .8, board);
      front = mix(front, vec3(.88, .85, .77), sqIn(v, 3.72, 3.86, av) + sqIn(v, 2.92, 3.0, av));
      float in1 = pane * (1. - clamp(leaf, 0., 1.));
      vec3 room = mix(vec3(.30, .24, .19), vec3(.52, .44, .34), smoothstep(.7, 2.6, v)); float goods = step(.35, sqH(vec2(floor(u * 2.6), floor(v * 2.2)) + seed * 9.)) * sqIn(v, .62, 1.55, av);
      room = mix(room, mix(paint.gbr * .9 + .1, vec3(.8, .6, .35), sqH(vec2(floor(u * 2.6), 4. + floor(v * 2.2)))), goods * .75); room += .10 * step(.0, sin((x + v) * 1.7 + seed * 20.) - .82);
      diffuseColor.rgb = mix(front, room, in1);
      sqGlow = mix(vec3(1., .56, .24) * .32 + room * vec3(1.1, .85, .55), vec3(0.), step(seed, .14)) * in1 * smoothstep(.25, .6, sqNight);
    }
    float cap = sqIn(v, H - .42, H + 3., av) + sqIn(v, first + sh * 0. - .28, first - .02, av) * step(1.5, kd) * step(kd, 2.5) * .7;
    diffuseColor.rgb = mix(diffuseColor.rgb, trim * .96, clamp(cap, 0., 1.) * step(kd, 3.5) * step(1.5, kd + step(1.5, kd)));
    if (kd < 1.5) diffuseColor.rgb *= 1. - .07 * step(.86, fract(v * 4.)) * (1. - smoothstep(.03, .12, av)) * (1. - wide);
  }
  if (vHow.y < .5 && vHow.x > 0.) sqGlow += diffuseColor.rgb * vHow.x * smoothstep(.3, .65, sqNight);
  if (vUp > .35) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .84, .9), clamp(sqSnow * 1.25, 0., 1.) * smoothstep(.35, .6, vUp));`, 'totalEmissiveRadiance += sqGlow; if (vHow.y > .5 || vUp < .3) totalEmissiveRadiance += (vHow.y > .5 ? 1. : vLow) * diffuseColor.rgb * vec3(1., .72, .42) * texture2D(sqPools, (vAt - sqBox.xy) / sqBox.zw).r * smoothstep(.2, .75, sqNight) * .7 * (1. - smoothstep(1.5, 7.5, vWall.y));']);
const fenceMaterial = () => patched(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'sqFence', ['attribute vec2 wall; varying vec2 vRail;', 'vRail = wall;'], [SOFT + 'varying vec2 vRail;', `
  { float w = fwidth(vRail.x), step0 = .16 * exp2(floor(max(0., log2(w / .045)))), bar = step(abs(fract(vRail.x / step0) - .5), .13), rail = step(abs(vRail.y - 1.6), .035 + w) + step(abs(vRail.y - .25), .035), post = step(fract(vRail.x / 2.6), .035);
    if (bar + rail + post < .5 || vRail.y > 1.8 && post < .5 && bar < .5) discard; }`]);
export const packed = hex => { C3.setHex(hex); const q = v => Math.min(255, Math.floor(v * 255)) / 256; return q(C3.r) + q(C3.g) / 256 + q(C3.b) / 65536; };

// What a house is painted as: { kind, storey, shade, roof, front }.
function manner(b, n) {
  const use = b.use ?? '', id = b.id, pick = l => l[Math.floor(hash(n * 3.7) * l.length)], shops = false;
  const by = { '318-16': [2, 3.7, 0xe2ddcf], '318-24': [5, 7.5, 0xa5563f], '318-28': [1, 3.1, 0xe3c874], '266-18': [4, 3.8, 0xc9c1b0], '357-2': [4, 3.6, 0xbdb6a8], '357-3': [4, 3.6, 0xbdb6a8], '357-6': [4, 3.6, 0xbdb6a8], '333-2': [4, 4.6, 0xc4bfb3], '299-6': [4, 4.4, 0xc6c0b2], '439-6': [5, 9, 0xa9644c], '266-20': [5, 8, 0xa4513c], '318-13': [5, 9, 0xa9553f], '319-19': [5, 9, 0xb9a184], '319-8': [5, 6, 0x9fa9a4], '357-1': [0, 3, 0xa4513c] }[id];
  if (by) return { kind: by[0], storey: by[1], shade: by[2] };
  const wall = b.wall ?? (/Residential/.test(use) && !shops ? 'clapboard' : 'brick');
  if (b.shop) return { kind: 3, storey: 3.5, shade: TOWN[(n * 5 + Math.floor(hash(n) * 3)) % TOWN.length] };
  return { kind: shops ? 3 : wall === 'concrete' ? 4 : wall === 'brick' ? 2 : 1, storey: shops || wall === 'brick' ? 3.5 : 3.1, shade: pick(SHADES[wall] ?? SHADES.brick) };
}

// What stands along the kerbs (city.js THINGS) and the banners on the lamp posts. All of it in the houses' own mesh, so it costs no draw call.
const RIDES = [0x2f6f6a, 0xb5442f, 0x35507f, 0xd9a441, 0x3a3b3e, 0x7d8f5a, 0xc7c3b8, 0x7a3f63];
function furniture({ C, high, of }) {
  const at = (x, z, yaw) => {
    const y = high(x, z), to = of(x, z).house, s = Math.sin(yaw), c = Math.cos(yaw), p = (u, up, v) => [x + u * c + v * s, y + up, z - u * s + v * c];
    // u across, v toward the street
    const box = (u, up, v, w, h, d, color, turn = 0) => { const q = p(u, up, v); to.box(q[0], q[1], q[2], w, h, d, yaw + turn, color); };
    const bar = (a, b, r, color) => {                                       // a thin square bar from a to b
      const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), f = d.map(v => v / L), e = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const cross = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]], g = cross(f, e), G = Math.hypot(...g), i = g.map(v => v / G * r), j = cross(i, f);
      const K = [[1, 1], [-1, 1], [-1, -1], [1, -1]], q = (o, [m, n]) => p(...o.map((v, k) => v + i[k] * m + j[k] * n));
      for (let k = 0; k < 4; k++) to.quad(q(a, K[k]), q(a, K[(k + 1) % 4]), q(b, K[(k + 1) % 4]), q(b, K[k]), color);
    };
    const wheel = (u, up, v, r, color) => { for (let k = 0; k < 10; k++) { const A = k * 0.6283, B = A + 0.6283; bar([u, up + Math.sin(A) * r, v + Math.cos(A) * r], [u, up + Math.sin(B) * r, v + Math.cos(B) * r], 0.022, color); } };
    return { box, bar, wheel };
  };
  // A bike left at the rack: nose to the street or away from it, leaning a little on its neighbour's hoop.
  const bike = (K, u, way, lean, color, basket) => {
    const P = (v, up) => [u + lean * up, up, v * way], F = (a, b, r = 0.02, tone = color) => K.bar(P(...a), P(...b), r, tone);
    K.wheel(u + lean * 0.34, 0.34, 0.5 * way, 0.32, 0x1f2023); K.wheel(u + lean * 0.34, 0.34, -0.5 * way, 0.32, 0x1f2023);
    F([-0.05, 0.3], [-0.17, 0.82]); F([-0.05, 0.3], [0.34, 0.76]); F([-0.15, 0.76], [0.33, 0.84]); F([-0.05, 0.3], [-0.5, 0.34], 0.013); F([-0.15, 0.76], [-0.5, 0.34], 0.013); F([0.33, 0.9], [0.5, 0.34], 0.016);
    const s = P(-0.18, 0.88), h = P(0.38, 0.97); K.box(s[0], s[1], s[2], 0.14, 0.05, 0.26, 0x2a2320); K.box(h[0], h[1], h[2], 0.52, 0.03, 0.04, 0x9a9da0); if (basket) K.box(h[0], h[1] - 0.24, h[2] + 0.17 * way, 0.34, 0.24, 0.26, 0xa07c4c);
  };
  for (const [kind, x, z, yaw, dice] of C.things ?? []) {
    const K = at(x, z, yaw), r = n => hash(dice * 91 + n);
    if (kind === 'rack') for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.8; for (const v of [-0.4, 0.4]) K.bar([u, -0.05, v], [u, 0.84, v], 0.026, 0x3a3d42); K.bar([u, 0.84, -0.42], [u, 0.84, 0.42], 0.026, 0x3a3d42);
      for (const side of [-1, 1]) if (r(i * 2 + side) < 0.62) bike(K, u + side * 0.13, r(i + side * 5) < 0.5 ? 1 : -1, -side * 0.06, RIDES[Math.floor(r(i * 3 + side + 9) * RIDES.length)], r(i * 7 + side) < 0.2);
    }
    if (kind === 'bench') { for (const u of [-0.75, 0.75]) { K.box(u, 0, 0, 0.07, 0.42, 0.44, 0x26282b); K.box(u, 0.42, 0.22, 0.07, 0.42, 0.05, 0x26282b); } for (const v of [-0.15, 0, 0.15]) K.box(0, 0.42, v, 1.85, 0.045, 0.12, 0x9a6b3e); for (const up of [0.56, 0.72]) K.box(0, up, 0.19, 1.85, 0.11, 0.035, 0x9a6b3e); }   // its back to the street, as they stand there
    if (kind === 'papers') for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.42, t = [0xb03a2c, 0x2f5f8f, 0xd8a53a, 0x3f7a52, 0x8a8f94][Math.floor(r(i) * 5)]; if (r(i + 20) < 0.15) continue; K.box(u, 0, 0, 0.08, 0.4, 0.3, 0x2b2d30); K.box(u, 0.4, 0, 0.38, 0.62, 0.36, t); K.box(u, 0.62, -0.185, 0.29, 0.3, 0.012, 0xe8e4d6); K.box(u, 1.02, 0, 0.4, 0.05, 0.38, 0x2b2d30); }
    if (kind === 'hydrant') { K.box(0, 0, 0, 0.34, 0.08, 0.34, 0x8f2f26); K.box(0, 0.08, 0, 0.22, 0.46, 0.22, 0xb23a2c, 0.785); K.box(0, 0.36, 0, 0.42, 0.13, 0.13, 0xc9c5ba); K.box(0, 0.54, 0, 0.26, 0.07, 0.26, 0x8f2f26, 0.785); K.box(0, 0.61, 0, 0.13, 0.1, 0.13, 0xc9c5ba); }
    if (kind === 'mail') { for (const u of [-0.2, 0.2]) for (const v of [-0.18, 0.18]) K.box(u, 0, v, 0.06, 0.16, 0.06, 0x23406e); K.box(0, 0.16, 0, 0.54, 0.86, 0.5, 0x2c5190); K.box(0, 1.02, 0, 0.54, 0.12, 0.36, 0x2c5190); K.box(0, 1.14, 0, 0.54, 0.06, 0.18, 0x2c5190); K.box(0, 0.88, -0.255, 0.4, 0.05, 0.02, 0x1b2f52); }
    if (kind === 'bin') { K.box(0, 0, 0, 0.5, 0.82, 0.5, 0x2f3a34, 0.785); K.box(0, 0.82, 0, 0.56, 0.08, 0.56, 0x222a26, 0.785); K.box(0, 0.9, 0, 0.3, 0.05, 0.3, 0x17191b, 0.785); }
  }
  // Banners: one lamp in three, crimson, gold and green by turns, hung square to the street.
  for (const [i, [x, z, yaw]] of (C.banners ?? []).entries()) { const K = at(x, z, yaw), t = [0x8f2433, 0xc79a3c, 0x2f6b52][i % 3]; for (const up of [2.05, 3.25]) K.box(0, up, 0.3, 0.03, 0.03, 0.6, 0x26282b); K.box(0, 2.08, 0.33, 0.02, 1.17, 0.5, t); K.box(0, 2.42, 0.33, 0.026, 0.12, 0.5, 0xf0e8d4); K.box(0, 2.62, 0.33, 0.026, 0.3, 0.3, 0xf0e8d4); }
}
export function buildSquare({ CITY, height, CROSSINGS, deckAt, BUILDINGS, mirror = 1 }) {
  const C = CITY.C, group = new THREE.Group(), land = (x, z) => height(x, z, false) - CITY.lie(x, z);
  const chunks = new Map(), of = (x, z) => { const k = Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK); let c = chunks.get(k); if (!c) chunks.set(k, c = { ground: bin({ what: 1 }), paint: bin({ what: 1 }), house: bin({ wall: 4, how: 4 }), fence: bin({ wall: 2 }) }); return c; };
  const seen = new Map(), high = (x, z) => { const k = Math.round(x * 20) * 1e6 + Math.round(z * 20); let y = seen.get(k); if (y === undefined) seen.set(k, y = land(x, z)); return y; };
  const spills = CITY.fronts.filter(f => shopLit(f.i)).map(f => citySpill([{ at: [f.a[0] + f.t[0] * f.w / 2, f.a[1] + f.t[1] * f.w / 2], w: f.w - 0.4, n: f.n, shop: Math.max(2, Math.floor(f.w / 2.3)) }], high(f.a[0], f.a[1]) - 0.3));   // the light on the street (windowlight.js)
  const lay = (rings, color, what, up, to = 'ground') => { for (const t of triangles(rings)) diced(t, CELL, q => {
    let x = 0, z = 0; for (const p of q) { x += p[0] / q.length; z += p[1] / q.length; }
    const into = of(x, z)[to], P = q.map(([a, b]) => [a, high(a, b) + up, b]), e = 1.5, n = [high(x - e, z) - high(x + e, z), 2 * e, high(x, z - e) - high(x, z + e)], L = Math.hypot(...n);
    for (let i = 1; i + 1 < P.length; i++) into.tri(P[0], P[i], P[i + 1], color, n.map(v => v / L), [what]);
  }); };
  GROUNDS.forEach((k, i) => { for (const q of C.ground[k]) lay(q.map(r => cityRing(r)), TONE[k], i, k === 'road' ? -KERB : 0); });
  // Granite kerbs, down every street's edge.
  for (const q of C.ground.road) q.forEach((r0, hole) => {
    let r = oriented(cityRing(r0)); if (hole) { const o = []; for (let i = r.length - 2; i >= 0; i -= 2) o.push(r[i], r[i + 1]); r = o; }
    for (let i = 0; i < r.length; i += 2) {
      const ax = r[i], az = r[i + 1], bx = r[(i + 2) % r.length], bz = r[(i + 3) % r.length], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / CELL); if (L < 0.02) continue;
      const nx = (bz - az) / L, nz = -(bx - ax) / L;             // out from the street
      for (let s = 0; s < n; s++) { const x0 = ax + (bx - ax) * s / n, z0 = az + (bz - az) * s / n, x1 = ax + (bx - ax) * (s + 1) / n, z1 = az + (bz - az) * (s + 1) / n, y0 = high(x0, z0), y1 = high(x1, z1), w = 0.16, to = of(x0, z0).ground;
        to.quad([x0, y0 - KERB, z0], [x1, y1 - KERB, z1], [x1, y1 + 0.012, z1], [x0, y0 + 0.012, z0], TONE.kerb, [-nx, 0, -nz], [2]); to.quad([x0, y0 + 0.012, z0], [x1, y1 + 0.012, z1], [x1 + nx * w, y1 + 0.012, z1 + nz * w], [x0 + nx * w, y0 + 0.012, z0 + nz * w], TONE.kerb, [0, 1, 0], [2]); }
    }
  });
  // The Pit: a bowl of brick with a pale rim.
  { const N = 40, R = [0, PIT.flat * 0.6, PIT.flat, PIT.flat + 1, PIT.flat + 2, PIT.flat + 2.8, PIT.flat + 3.6, PIT.r - 0.6, PIT.r], at = (r, a) => { const x = PIT.x + Math.cos(a) * r, z = PIT.z + Math.sin(a) * r; return [x, high(x, z) + (r >= PIT.r ? 0 : CITY.lie(x, z)), z]; }, to = of(PIT.x, PIT.z).ground;
    for (let i = 0; i < N; i++) for (let j = 1; j < R.length; j++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; to.quad(at(R[j - 1], a), at(R[j - 1], b), at(R[j], b), at(R[j], a), j === R.length - 1 ? TONE.kerb : j < 3 ? 0xb8715a : 0xa05a44, null, [j === R.length - 1 ? 2 : 1]); } }
  // What is painted on the streets.
  const ribbon = (r, w, color) => { for (let i = 0; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], L = Math.hypot(dx, dz); if (L < 0.05) continue; const a = -dz / L * w / 2, b = dx / L * w / 2; lay([[r[i] + a, r[i + 1] + b, r[i + 2] + a, r[i + 3] + b, r[i + 2] - a, r[i + 3] - b, r[i] - a, r[i + 1] - b]], color, 2, -KERB + 0.008, 'paint'); } };
  for (const [k, l] of Object.entries(C.marks)) for (const q of l) {
    const r = cityRing(q), n = r.length, shut = n > 7 && Math.hypot(r[0] - r[n - 2], r[1] - r[n - 1]) < 0.15, mid = CITY.kindAt(r[0], r[1]); if (mid !== 2 && k !== 'cross') continue;
    if (shut && k !== 'lane') lay([r.slice(0, -2)], TONE.line, 2, -KERB + 0.008, 'paint'); else if (k === 'lane' || k === 'stop') ribbon(r, k === 'stop' ? 0.35 : 0.11, TONE.line);
  }
  // A house's doors, on the side that looks at the nearest street (or walk, or lawn), each in the place of a ground floor window: a long hall has one every 20 metres or so.
  const own = BUILDINGS.filter(b => b.city).map(b => b.door);
  const doors = (to, sides, M, base, n) => {
    const spots = ([i, j, run, P]) => {                       // where on this side they would stand
      const W = run.at(-1), bays = Math.max(1, Math.floor(W / ({ 1: 2.9, 4: 2.2, 5: 4.2 }[M.kind] ?? 2.7) + 0.003)), many = Math.max(1, Math.round(W / 20)), out = [];
      for (let d = 0; d < many; d++) {
        const u = (Math.floor(bays * (d + 0.5) / many) + 0.5) * W / bays; let k = i; while (k < j - 1 && run[k - i + 1] < u) k++;
        const a = P(k), c = P(k + 1), L = run[k - i + 1] - run[k - i] || 1, t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], v = u - run[k - i]; if (v < 0.8 || v > L - 0.8) continue;
        const x = a[0] + t[0] * v, z = a[1] + t[1] * v, nx = t[1], nz = -t[0], y = high(x + nx, z + nz);
        if (base - y > 1.6 || [0.8, 1.8, 3].some(e => CITY.blocked(x + nx * e, z + nz * e, 0.5)) || own.some(o => Math.hypot(o[0] - x, o[1] - z) < 5) || M.kind === 4 && CITY.fronts.some(f => Math.hypot(f.a[0] + f.t[0] * f.w / 2 - x, f.a[1] + f.t[1] * f.w / 2 - z) < f.w / 2 + 1.2)) continue;
        out.push([x, z, nx, nz, y]);
      }
      return out;
    };
    const ways = [];
    for (const side of sides) {
      const W = side[2].at(-1); if (W < 4.5) continue;
      const at = spots(side); if (!at.length) continue;
      const [x, z, nx, nz] = at[at.length >> 1]; let far = 40; for (let e = 1; e < 40; e += 1.5) if (CITY.kindAt(x + nx * e, z + nz * e) === 2) { far = e; break; }
      ways.push([far - Math.min(W, 30) * 0.4, at, W]);
    }
    ways.sort((a, b) => a[0] - b[0]);                       // a college hall is gone into from its yard too
    const best = ways.filter((w, i) => !i || M.kind === 2 && i < 3 && w[2] > 9).flatMap(w => w[1]);
    const paint = DOORS[Math.floor(hash(n * 9.1) * DOORS.length)], trim = TRIM[n % 3];
    for (const [x, z, nx, nz, y] of best) {
      const yaw = Math.atan2(nx, nz), put = (e, up, w, h, d, color, glow) => to.box(x + nx * e, up, z + nz * e, w, h, d, yaw, color, null, glow ? [glow, 0, 0, 0] : undefined), sill = y + 0.32, head = base + 3.42;
      put(0.05, y - 0.2, 1.5, head - y + 0.2, 0.16, trim); put(0.12, sill, 1.06, 2.15, 0.08, paint); put(0.17, sill + 1.2, 0.62, 0.72, 0.03, 0x3a4a54, 0.9); put(0.21, sill + 0.95, 0.07, 0.07, 0.07, 0xc9a24a);
      if (head - sill > 2.7) put(0.12, sill + 2.27, 1.06, head - sill - 2.45, 0.06, 0x3a4a54, 0.9);
      put(0.36, y - 0.3, 1.7, 0.6, 0.72, 0xb9b2a4); put(0.62, y - 0.3, 2.1, 0.45, 0.9, 0xaaa396);
      if (M.kind === 1) { put(0.5, head, 1.9, 0.14, 1.1, trim); for (const s of [-0.8, 0.8]) to.box(x + nx * 0.95 + nz * s, y - 0.1, z + nz * 0.95 - nx * s, 0.1, head - y + 0.1, 0.1, yaw, trim); } else put(0.12, head, 1.8, 0.2, 0.34, trim);
    }
  };
  // The houses.
  C.buildings.forEach((b, n) => {
    if (LEFT_OUT(b)) return;
    const r = oriented(cityRing(b.p)), rings = [r, ...(b.holes ?? []).map(h => { const o = oriented(cityRing(h)), q = []; for (let i = o.length - 2; i >= 0; i -= 2) q.push(o[i], o[i + 1]); return q; })];
    const { lo, foot, base } = standing(b, high); let cx = 0, cz = 0; for (let i = 0; i < r.length; i += 2) { cx += r[i] * 2 / r.length; cz += r[i + 1] * 2 / r.length; }
    const to = of(cx, cz).house, M = b.t === 'BLDG' ? manner(b, n) : { kind: 0, storey: 3, shade: b.id === '357-1' ? 0xa4513c : 0x9a8f7c }, eave = b.h ?? 4, flat = !b.q, H = eave + (flat && eave > 5 ? 0.7 : 0), top = base + H, seed = Math.round(hash(n * 1.3) * 997) / 997, how = k => [k ? M.storey : 0, k, seed, 0];
    const sides = [];
    for (const q of rings) {
      // Sides that go on round a curve are one wall, so its windows go on round it.
      const m = q.length / 2, P = i => [q[2 * ((i + m) % m)], q[2 * ((i + m) % m) + 1]], dir = i => { const a = P(i), c = P(i + 1); return Math.atan2(c[1] - a[1], c[0] - a[0]); }, bend = i => { let t = dir(i) - dir(i - 1); t = Math.atan2(Math.sin(t), Math.cos(t)); return Math.abs(t) > 0.36; };
      const panes = [];
      let s0 = 0; for (let i = 0; i < m; i++) if (bend(i)) { s0 = i; break; }
      for (let i = s0; i < s0 + m;) {
        let j = i + 1; while (j < s0 + m && !bend(j)) j++;
        const run = [0]; for (let k = i; k < j; k++) { const a = P(k), c = P(k + 1); run.push(run.at(-1) + Math.hypot(c[0] - a[0], c[1] - a[1])); }
        if (q === r) sides.push([i, j, run, P]);
        for (let k = i; k < j; k++) {
          const a = P(k), c = P(k + 1), u0 = run[k - i], u1 = run[k - i + 1], W = run.at(-1), L = u1 - u0 || 1, w = (u, y) => [u, y - base, W, H], nn = [(c[1] - a[1]) / L, 0, -(c[0] - a[0]) / L];
          to.quad([c[0], foot, c[1]], [a[0], foot, a[1]], [a[0], top, a[1]], [c[0], top, c[1]], M.shade, nn, [w(u1, foot), w(u0, foot), w(u0, top), w(u1, top)], how(M.kind));
        }
        // The ground floor's windows, where the shader paints them (houseMaterial: the same sizes), and the dice it throws for each.
        const kd = M.kind, W = run.at(-1), first = kd > 4 ? 1.2 : 0.9, bay = kd === 4 ? 2.2 : kd === 5 ? 4.2 : kd === 1 ? 2.9 : 2.7, N = Math.max(1, Math.floor(W / bay + 0.003)), cw = W / N, y1 = kd === 5 ? M.storey - 1.1 : kd === 4 ? M.storey - 0.45 : 2.3;
        if ([1, 2, 4, 5].includes(kd) && W > 1.7 && first + y1 + 0.487 < H) for (let q = 0; q < N; q++) {
          const u = (q + 0.5) * cw; let k = i; while (k < j - 1 && run[k - i + 1] < u) k++;
          const a = P(k), c = P(k + 1), L = run[k - i + 1] - run[k - i] || 1, t = (u - run[k - i]) / L, n = [(c[1] - a[1]) / L, -(c[0] - a[0]) / L], at = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
          if (CITY.kindAt(at[0] + n[0] * 1.3, at[1] + n[1] * 1.3) !== 7) panes.push({ at, w: kd === 5 ? 1.9 : kd === 4 ? cw - 0.28 : kd === 1 ? 1 : 1.12, n, dice: [q, seed] });
        }
        i = j;
      }
      if (panes.length) spills.push(citySpill(panes, lo - 0.3));
    }
    if ([1, 2, 4].includes(M.kind) || b.id === '439-6') doors(to, sides, M, base, n);
    const roof = [0, 0, 0, 0], slate = SLATE[Math.floor(hash(n * 5.3) * SLATE.length)];
    if (flat) { for (const t of triangles(rings)) to.tri(...t.map(([x, z]) => [x, top - (H > eave ? 0.6 : 0), z]), TAR, [0, 1, 0], roof, roof); if (H > eave) for (const q of rings) for (let i = 0, m = q.length; i < m; i += 2) { const x2 = q[(i + 2) % m], z2 = q[(i + 3) % m]; to.quad([q[i], top - 0.6, q[i + 1]], [x2, top - 0.6, z2], [x2, top, z2], [q[i], top, q[i + 1]], M.shade, null, roof, roof); } }
    else {                                                                       // slopes from the eaves in to a smaller ring, and level inside it
      const inner = b.q.map(h => cityRing(h)), up = new Set(inner.flatMap(h => h.map((v, i) => i % 2 ? null : v + ',' + h[i + 1]).filter(Boolean))), y = ([x, z]) => up.has(x + ',' + z) || (b.qh ?? []).some(h => cityRing(h).some((v, i, a) => !(i % 2) && v === x && a[i + 1] === z)) ? top + b.up : top;
      if (rings.length === 1) { for (const t of triangles([r, ...inner])) to.tri(...t.map(p => [p[0], y(p), p[1]]), slate, null, roof, roof); for (const h of inner) for (const t of triangles([h])) to.tri(...t.map(([x, z]) => [x, top + b.up, z]), slate, [0, 1, 0], roof, roof); }
      else for (const t of triangles(rings)) to.tri(...t.map(([x, z]) => [x, top, z]), slate, [0, 1, 0], roof, roof);
      if (M.kind === 1 || M.kind === 2) for (let c = 0; c < (r.length > 12 ? 3 : 2); c++) { const h = inner[c % inner.length], i = 2 * Math.floor(hash(n + c * 7) * h.length / 2); to.box(h[i] + (cx - h[i]) * 0.12, top + b.up - 1.2, h[i + 1] + (cz - h[i + 1]) * 0.12, 1.1, 2.9, 0.8, Math.atan2(r[2] - r[0], r[3] - r[1]), M.kind === 2 ? M.shade : 0x9c4a38, roof, roof); }
    }
  });
  // Fences: iron pales. Hedges: long low boxes.
  for (const l of C.fence) { const r = cityRing(l); let s = 0; for (let i = 0; i + 3 < r.length; i += 2) { const L = Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]), y0 = high(r[i], r[i + 1]), y1 = high(r[i + 2], r[i + 3]); of(r[i], r[i + 1]).fence.quad([r[i], y0, r[i + 1]], [r[i + 2], y1, r[i + 3]], [r[i + 2], y1 + 1.95, r[i + 3]], [r[i], y0 + 1.95, r[i + 1]], 0x2b2d30, null, [[s, 0], [s + L, 0], [s + L, 1.95], [s, 1.95]]); s += L; } }
  for (const l of C.hedge) { const r = cityRing(l); for (let i = 0; i + 3 < r.length; i += 2) { const L = Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]), x = (r[i] + r[i + 2]) / 2, z = (r[i + 1] + r[i + 3]) / 2; if (L > 0.3) of(x, z).house.box(x, high(x, z) - 0.1, z, 0.8, 1.05, L, Math.atan2(r[i + 2] - r[i], r[i + 3] - r[i + 1]), 0x4f7a3f); } }
  // Lamps: a black post, a lantern that lights at dusk.
  for (const [x, z] of C.lamps) { const y = high(x, z) - 0.05, to = of(x, z).house; to.box(x, y, z, 0.26, 0.5, 0.26, 0, 0x26282b); to.box(x, y + 0.5, z, 0.11, 3.1, 0.11, 0.78, 0x26282b); to.box(x, y + 3.6, z, 0.36, 0.5, 0.36, 0, 0xffc878, null, [1.1, 0, 0, 0]); to.box(x, y + 4.1, z, 0.46, 0.14, 0.46, 0, 0x26282b); }
  furniture({ C, high, of });
  pools(CITY);
  const signs = shopfronts({ CITY, high, of, BUILDINGS });
  landmarks({ C, CITY, high, of, CROSSINGS, deckAt, BUILDINGS, land: (x, z) => height(x, z, false) });
  const mats = { ground: groundMaterial(), paint: Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), house: houseMaterial(), fence: fenceMaterial() };
  for (const c of chunks.values()) for (const k in mats) { const m = c[k].mesh(mats[k]); if (!m) continue; m.castShadow = k === 'house'; if (k !== 'paint') m.layers.enable(mirror); group.add(m); }
  group.add(signs.mesh);
  // The town from afar: the big faces of the same houses again (a square of FACE metres and up), in blocks, which come up where the near ones stop being drawn, as the
  // far land does (farland.js), so the Square is there from the hills. A block is not drawn at all while all of it is near, or while the haze has closed in.
  const BLOCK = 390, FACE = 5, blocks = new Map(), away = [], stuff = houseMaterial(true);
  for (const { house: { pos, nor, col, more } } of chunks.values()) for (let t = 0; t < pos.length; t += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.slice(t, t + 9), ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < FACE * 2) continue;
    const k = Math.floor(ax / BLOCK) + ',' + Math.floor(az / BLOCK); let b = blocks.get(k); if (!b) blocks.set(k, b = bin({ wall: 4, how: 4 }));
    for (let i = t; i < t + 9; i++) { b.pos.push(pos[i]); b.nor.push(nor[i]); b.col.push(col[i]); }
    for (let i = t / 3 * 4; i < t / 3 * 4 + 12; i++) { b.more.wall.push(more.wall[i]); b.more.how.push(more.how[i]); }
  }
  for (const b of blocks.values()) { const m = b.mesh(stuff); m.receiveShadow = false; m.userData.far = true; m.visible = false; m.geometry.computeBoundingSphere(); group.add(m); away.push(m); }
  const seenAfar = () => { for (const m of away) { const s = m.geometry.boundingSphere, e = CULL.eye; m.visible = CULL.far > 0 && !!e && Math.hypot(s.center.x - e.x, s.center.z - e.z) + s.radius > CULL.reach * 0.85; } };
  return { group, away, spills, light(night) { U.sqNight.value = night; signs.light(night); seenAfar(); }, dress(look) { const L = look.at(0, 0); U.sqGrass.value.copy(L.grass).lerp(C3.setHex(TONE.lawn), 0.35); U.sqSnow.value = L.snow; } };
}
