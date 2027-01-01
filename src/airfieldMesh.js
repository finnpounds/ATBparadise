// Long Reach's airfield as drawn (airfield.js): hangars you can ride into, the tower, windsocks, the old planes, and the paint on both runways. Looks only. All of what stands is one mesh, the paint another.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { RUNWAYS, height } from './world.js';
import { FIELD, HANGAR, STRIP, SHED } from './airfield.js';
import { MAP_ID } from './maps.js';

const TIN = 0xb4bcbd, TIN2 = 0x9fa8aa, GREEN = 0x4c6b52, CREAM = 0xf1e8d2, DARK = 0x3c4347, RED = 0xc8472f, SILVER = 0xc3c8c9, DULL = 0xa9afb0, YELLOW = 0xe9b83a, GLASS = 0x5f7f8c;
const lie = (K, x, y, z, fn) => K.in(x, y, z, 0, fn, Math.PI / 2);                   // what is turned on the lathe, laid along z, its top toward +z

// A plane: along z, nose at +z, standing on its tail wheel. s: its size; the parts it still has.
function plane(K, { s = 1, hull = SILVER, trim = RED, prop = true, wing = [1, 1], cowl = true } = {}) {
  lie(K, 0, 1.05 * s, 0, () => K.lathe([[0.08 * s, -3.6 * s], [0.3 * s, -2.4 * s], [0.62 * s, -0.4 * s], [0.66 * s, 1 * s], [0.6 * s, 2 * s], ...(cowl ? [[0.62 * s, 2.05 * s, trim], [0.56 * s, 2.9 * s, trim], [0.2 * s, 3 * s, DARK]] : []), [0, (cowl ? 3 : 2.02) * s, DARK]], 10, hull));
  K.in(0, 1.6 * s, 0.35 * s, 0, () => { K.box(-0.34 * s, 0, -0.6 * s, 0.34 * s, 0.34 * s, 0.6 * s, GLASS); });
  for (const e of [-1, 1]) {
    if (wing[e < 0 ? 0 : 1]) K.in(0, 0.86 * s, 0.9 * s, 0, () => K.slab(e < 0 ? [[-5.2 * s, -0.3 * s], [-0.4 * s, -0.7 * s], [-0.4 * s, 0.75 * s], [-5.2 * s, 0.35 * s]] : [[0.4 * s, -0.7 * s], [5.2 * s, -0.3 * s], [5.2 * s, 0.35 * s], [0.4 * s, 0.75 * s]], -0.09 * s, 0.09 * s, hull), -Math.PI / 2, e * 0.06);
    K.in(0, 1.2 * s, -3.1 * s, 0, () => K.slab(e < 0 ? [[-1.5 * s, -0.25 * s], [0, -0.35 * s], [0, 0.4 * s], [-1.5 * s, 0.15 * s]] : [[0, -0.35 * s], [1.5 * s, -0.25 * s], [1.5 * s, 0.15 * s], [0, 0.4 * s]], -0.04 * s, 0.04 * s, trim), -Math.PI / 2);
    K.rod([e * 0.5 * s, 0.7 * s, 1.3 * s], [e * 0.9 * s, 0.28 * s, 1.5 * s], 0.06 * s, DARK); K.in(e * 0.92 * s, 0.28 * s, 1.5 * s, Math.PI / 2, () => K.lathe([[0.28 * s, -0.08 * s], [0.28 * s, 0.08 * s], [0, 0.09 * s]], 9, 0x24272a), Math.PI / 2);
  }
  K.in(0, 1.2 * s, -3.3 * s, Math.PI / 2, () => K.slab([[-0.35 * s, 0], [0.55 * s, 0], [0.4 * s, 1.15 * s], [-0.1 * s, 1.3 * s]].map(([x, y]) => [x, y]), -0.05 * s, 0.05 * s, trim));
  if (prop && cowl) { K.ball(0.13 * s, 0, 1.05 * s, 3.05 * s, trim); K.rod([-0.95 * s, 0.75 * s, 3.08 * s], [0.95 * s, 1.35 * s, 3.08 * s], 0.06 * s, 0x6b4a2c); }
}
// The old mail plane: two engines, a door that has gone, and a wing that has come down.
function mail(K) {
  K.in(0, 1.7, 0, 0, () => {
    lie(K, 0, 0, 0, () => K.lathe([[0.12, -9], [0.7, -6.4], [1.25, -2], [1.35, 3], [1.25, 5.6], [0.8, 7], [0.3, 7.7], [0, 7.8]], 12, SILVER));
    for (const e of [-1, 1]) { for (let i = 0; i < 6; i++) if (e > 0 || i !== 1) K.box(e * 1.2 - 0.12, 0.25, -3.6 + i * 1.3, e * 1.2 + 0.12, 0.75, -3 + i * 1.3, DARK);
      K.box(e * 0.86 - 0.2, 0.52, 5.35, e * 0.86 + 0.2, 1, 6.15, GLASS); }
    K.box(-1.4, -0.75, -4.6, -1.12, 0.85, -3.6, 0x1f2426);
    K.box(-1.385, -0.05, -5.2, 1.385, 0.12, 5, 0x2f5d8a, { skip: 'udfb' });
    for (const e of [-1, 1]) K.in(e * 1, -0.62, 1.4, 0, () => {
      K.slab(e < 0 ? [[-11.4, -0.7], [0, -1.9], [0, 1.6], [-11.4, 0.5]] : [[0, -1.9], [11.4, -0.7], [11.4, 0.5], [0, 1.6]], -0.16, 0.16, e < 0 ? DULL : SILVER);
      K.in(e * 3.4, -1.3, 0, 0, () => { K.lathe([[0.3, -1.4], [0.72, 0], [0.74, 1.5], [0.35, 1.7], [0, 1.72, DARK]].map(q => [q[0], -q[1], q[2]]).reverse(), 9, e < 0 ? DARK : DULL); if (e > 0) K.rod([-1.5, -1.78, -0.4], [1.5, -1.78, 0.4], 0.1, DARK); });
    }, -Math.PI / 2, e * (e < 0 ? -0.1 : 0.07));
    for (const e of [-1, 1]) K.in(0, 0.35, -7.6, 0, () => K.slab(e < 0 ? [[-3.6, -0.4], [0, -0.8], [0, 0.8], [-3.6, 0.3]] : [[0, -0.8], [3.6, -0.4], [3.6, 0.3], [0, 0.8]], -0.07, 0.07, SILVER), -Math.PI / 2);
    K.in(0, 0.2, -8, Math.PI / 2, () => K.slab([[-0.9, 0], [1.5, 0], [0.9, 2.6], [-0.2, 3]], -0.09, 0.09, 0x2f5d8a));
  }, -0.09);
}
function hangar(K, p) {
  const { w, d, wall } = HANGAR, N = 9, R = w / 2, arch = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return [-Math.cos(a) * R, wall + Math.sin(a) * R * 0.62]; });
  for (const s of [-1, 1]) K.box(s * R - 0.15, 0, -d / 2, s * R + 0.15, wall, d / 2, GREEN);
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const [x, y] = arch[i], [u, v] = arch[i + 1], z0 = -d / 2 - 0.3 + j * (d + 0.9) / 8, z1 = z0 + (d + 0.9) / 8, c = (i + j) % 3 ? TIN : TIN2;    // the tin, outside and in
    K.face([[x, y, z1], [u, v, z1], [u, v, z0], [x, y, z0]].reverse(), c); K.face([[x, y - 0.08, z1], [u, v - 0.08, z1], [u, v - 0.08, z0], [x, y - 0.08, z0]], 0x7f8789, { snow: 0 }); }
  const back = [[-R, 0], [R, 0], ...arch.slice().reverse()]; K.slab(back, -d / 2 - 0.12, -d / 2 + 0.12, GREEN);
  for (let i = 0; i < N; i++) { const [x, y] = arch[i], [u, v] = arch[i + 1]; const low = Math.min(5.4, Math.min(y, v)); K.slab([[x, Math.min(y, low)], [u, Math.min(v, low)], [u, v], [x, y]], d / 2 - 0.12, d / 2 + 0.12, CREAM); }  // over the doorway
  for (const s of [-1, 1]) for (const k of [0, 1]) { const x = s * (R - 1.1 - k * 0.6), z = d / 2 + 0.25 + k * 0.16; K.box(x - 1.3, 0.05, z - 0.06, x + 1.3, 4.6, z + 0.06, k ? 0x567a5d : GREEN); K.box(x - 0.9, 2.7, z - 0.09, x + 0.9, 3.7, z + 0.09, GLASS); }   // the doors, slid open
  K.in(0, 7, d / 2 + 0.2, 0, () => K.sign(p.name, 8, 1.1, { bg: 0x35533c }));
  K.face([[-R, 0.03, d / 2 + 3], [R, 0.03, d / 2 + 3], [R, 0.03, -d / 2], [-R, 0.03, -d / 2]], 0x9b9a92, { snow: 0 });
  K.box(-R + 0.4, 0, -d / 2 + 0.5, -R + 1.4, 0.95, d / 2 - 5, 0x8a6a45); for (let i = 0; i < 6; i++) K.box(-R + 0.5, 0.95, -d / 2 + 1 + i * 1.5, -R + 0.95, 1.15 + (i % 3) * 0.14, -d / 2 + 1.6 + i * 1.5, [RED, YELLOW, DARK][i % 3]);
  for (let i = 0; i < 4; i++) K.post(0.32, 0.9, [0x2f5d8a, RED, YELLOW, 0x2f5d8a][i], R - 0.8, 0, -d / 2 + 1 + i * 0.8, 9);
  for (const z of [-4, 3]) K.lamp([1, 0.86, 0.6], () => K.box(-1.1, wall + R * 0.62 - 0.6, z - 0.12, 1.1, wall + R * 0.62 - 0.45, z + 0.12, 0xfff1cf));
  if (p.plane) K.in(0, 0, -1, 0, () => { plane(K, { hull: YELLOW, trim: 0x2f5d8a, prop: false, cowl: false, wing: [1, 0] }); K.box(1.6, 0, -1.5, 1.8, 0.5, 2.6, 0x8a6a45); K.box(1.3, 0.5, -2, 2.1, 0.62, 3, YELLOW); });
}
function tower(K) {
  K.box(-3, 0, -3, 3, 6.6, 3, CREAM); K.box(-3.04, 3.1, -3.04, 3.04, 3.5, 3.04, RED, { skip: 'ud' });
  for (const [ry] of [[0], [Math.PI / 2], [Math.PI], [-Math.PI / 2]]) K.in(0, 0, 0, ry, () => { for (const x of [-1.5, 1.5]) for (const y of [1, 4.4]) if (ry || x > 0 || y > 2) K.pane(`tower${ry}${x}${y}`, [x, y + 0.6, 3.03, 1.2, 1.2], () => K.face([[x - 0.6, y, 3.03], [x + 0.6, y, 3.03], [x + 0.6, y + 1.2, 3.03], [x - 0.6, y + 1.2, 3.03]], GLASS)); });
  K.box(-2.1, 0, 2.98, -0.9, 2.2, 3.08, GREEN);
  K.box(-4, 6.6, -4, 4, 6.85, 4, 0x8b8f91);                                          // the walk round it, its rail, and the glass room
  for (let i = -4; i <= 4; i += 2) for (const e of [-3.9, 3.9]) { K.rod([i * 0.975, 6.85, e], [i * 0.975, 7.9, e], 0.035, RED); K.rod([e, 6.85, i * 0.975], [e, 7.9, i * 0.975], 0.035, RED); }
  for (const e of [-3.9, 3.9]) for (const y of [7.4, 7.9]) { K.rod([-3.9, y, e], [3.9, y, e], 0.035, RED); K.rod([e, y, -3.9], [e, y, 3.9], 0.035, RED); }
  const q = i => { const a = (i + 0.5) * Math.PI / 4; return [Math.sin(a), Math.cos(a)]; };
  for (let i = 0; i < 8; i++) { const [a, b] = q(i), [c, d] = q(i + 1); K.face([[a * 2.4, 6.85, b * 2.4], [c * 2.4, 6.85, d * 2.4], [c * 2.4, 7.7, d * 2.4], [a * 2.4, 7.7, b * 2.4]], CREAM);
    K.pane(`cab${i}`, [(a + c) * 1.25, 8.6, (b + d) * 1.25, 1.6, 1.6], () => K.face([[a * 2.4, 7.7, b * 2.4], [c * 2.4, 7.7, d * 2.4], [c * 2.9, 9.5, d * 2.9], [a * 2.9, 9.5, b * 2.9]], GLASS)); K.rod([a * 2.4, 7.7, b * 2.4], [a * 2.9, 9.5, b * 2.9], 0.06, CREAM);
    K.face([[a * 3.3, 9.5, b * 3.3], [c * 3.3, 9.5, d * 3.3], [0, 10.5, 0]], RED); K.face([[c * 3.3, 9.5, d * 3.3], [a * 3.3, 9.5, b * 3.3], [0, 9.5, 0]], CREAM); }
  K.rod([0, 10.4, 0], [0, 13.4, 0], 0.05, DARK); K.lamp([1, 0.3, 0.2], () => K.ball(0.16, 0, 13.5, 0, RED));
  for (const s of [0, Math.PI]) K.in(0, 5.6, s ? -3.1 : 3.1, s, () => K.sign('LONG REACH', 4.4, 0.8, { bg: 0x35533c }));
}

// The paint on a runway, and the tar itself for whoever looks from far off, where the ground's own colors are too coarse to show a road.
function paint() {
  const p = [], c = [], i0 = [], put = (R, u0, v0, u1, v1, col, up) => {              // u along from its start, v across
    const [ax, az] = R.a, l = Math.hypot(R.b[0] - ax, R.b[1] - az), s = (R.b[0] - ax) / l, k = (R.b[1] - az) / l, n = p.length / 3;
    for (const [u, v] of [[u0, v0], [u0, v1], [u1, v1], [u1, v0]]) { const x = ax + s * u + k * v, z = az + k * u - s * v; p.push(x, R.y + up, z); c.push(...col); }
    i0.push(n, n + 2, n + 1, n, n + 3, n + 2);
  }, WHITE = [0.86, 0.86, 0.82], tar = [], g = () => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p.splice(0), 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c.splice(0), 3)); q.setIndex(i0.splice(0)); const up = new Float32Array(q.attributes.position.count * 3); for (let i = 1; i < up.length; i += 3) up[i] = 1; q.setAttribute('normal', new THREE.BufferAttribute(up, 3)); return q; };
  const mat = more => new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, ...more });
  for (const R of RUNWAYS) { const l = Math.hypot(R.b[0] - R.a[0], R.b[1] - R.a[1]); for (let u = 0; u < l; u += 40) put(R, u, -R.w, Math.min(l, u + 40), R.w, [0.075, 0.078, 0.09], 0.05); }
  const slab = new THREE.Mesh(g(), mat());
  slab.material.onBeforeCompile = s => { THREE.Material.prototype.onBeforeCompile.call(slab.material, s); s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (length(vViewPosition) < 130.0) discard;'); if (!s.vertexShader.includes('varying vec3 vViewPosition')) { s.vertexShader = 'varying vec3 vViewPosition;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vViewPosition = -mvPosition.xyz;'); s.fragmentShader = 'varying vec3 vViewPosition;\n' + s.fragmentShader; } };
  for (const R of RUNWAYS) {
    const l = Math.hypot(R.b[0] - R.a[0], R.b[1] - R.a[1]), up = 0.07;
    for (let u = 34; u < l - 38; u += 16) put(R, u, -0.35, u + 9, 0.35, WHITE, up);   // down the middle
    for (const e of [-1, 1]) put(R, 2, e * (R.w - 0.9), l - 2, e * (R.w - 0.55), WHITE, up);
    for (const [a, b] of [[4, 18], [l - 18, l - 4]]) for (let v = -6.6; v <= 6.7; v += 2.2) if (Math.abs(v) > 0.5) put(R, a, v - 0.6, b, v + 0.6, WHITE, up);   // where it begins
    if (l > 400) for (const a of [90, l - 104]) for (const e of [-1, 1]) put(R, a, e * 2.6, a + 14, e * 5.2, WHITE, up);
  }
  return [slab, new THREE.Mesh(g(), mat())];
}

export function buildAirfield() {
  if (!FIELD) return buildStrip();
  const group = new THREE.Group(), K = new Kit(7), y = (x, z) => height(x, z), add = m => { m.matrixAutoUpdate = false; m.updateMatrix(); group.add(m); return m; };
  for (const p of FIELD.hangars) K.in(p.x, y(p.x, p.z), p.z, p.a, () => hangar(K, p));
  K.in(FIELD.tower.x, y(FIELD.tower.x, FIELD.tower.z), FIELD.tower.z, FIELD.tower.a, () => tower(K));
  for (const p of FIELD.hulks) K.in(p.x, y(p.x, p.z) - 0.12, p.z, p.a, () => p.big ? mail(K) : plane(K, { hull: p.tail ? 0xb9583f : DULL, trim: p.tail ? CREAM : 0x4c6b52, prop: !p.tail, cowl: !p.tail, wing: p.tail ? [0, 1] : [1, 1] }), 0, p.big ? 0 : p.tail ? 0.12 : -0.05);
  for (const [x, z] of FIELD.socks) K.in(x, y(x, z), z, 0, () => K.post(0.06, 6.4, CREAM, 0, 0, 0, 6));
  for (const R of RUNWAYS) for (const e of [-1, 1]) { const l = Math.hypot(R.b[0] - R.a[0], R.b[1] - R.a[1]), s = (R.b[0] - R.a[0]) / l, k = (R.b[1] - R.a[1]) / l; for (let u = 0; u <= l; u += 30) K.in(R.a[0] + s * u + k * e * (R.w + 0.8), R.y, R.a[1] + k * u - s * e * (R.w + 0.8), 0, () => { K.lamp(u < 1 || u > l - 30 ? [0.4, 1, 0.5] : [1, 0.85, 0.5], () => K.post(0.09, 0.28, 0xf4e7c0, 0, 0, 0, 5)); }); }
  const built = add(K.finish()); built.traverse(o => { o.userData.far = true; });
  for (const m of paint()) { m.userData.far = true; m.receiveShadow = true; add(m); }
  let was = -1;
  const socks = windsocks(group, FIELD.socks);
  return { group, frame(t, dark, wind = 0.8) { if (Math.abs(dark - was) > 0.02) { was = dark; built.userData.night(dark); } socks(t, wind); } };
}


// The windsocks: striped, and swinging.
function windsocks(group, at) {
  const S = new Kit(8); lie(S, 0, 0, 0, () => { for (let i = 0; i < 5; i++) S.lathe([[0.42 - i * 0.05, i * 0.62], [0.42 - (i + 1) * 0.05, (i + 1) * 0.62]], 8, i % 2 ? CREAM : 0xe8742c, 0, 0, 0, { snow: 0 }); });
  const sockG = S.finish(), socks = at.map(([x, z], i) => { const m = i ? sockG.clone() : sockG; m.position.set(x, height(x, z) + 6.2, z); m.rotation.order = 'YXZ'; m.userData.far = true; group.add(m); return m; });
  return (t, wind) => socks.forEach((m, i) => m.rotation.set(0.12 + 0.1 * Math.sin(t * 2.1 + i), wind + 0.25 * Math.sin(t * 0.7 + i * 2) + 0.06 * Math.sin(t * 5 + i), 0));
}

// A small airstrip (airfield.js STRIP): a board hangar open to the strip under a low curved tin roof, a fuel pump and drums, a bench to sit and watch from, white stones down both sides of the strip and a board across each end. Its boards are the island's own color.
const BOARDS = [0xa8442f, 0x3f6b57, 0x35566f, 0xc9b88c, 0x6f5138];
function shed(K) {
  const { w, d } = SHED, R = w / 2, wall = 3, col = BOARDS[MAP_ID === 'fourwinds' ? 0 : [...MAP_ID].reduce((n, c) => n + c.charCodeAt(0), 0) % BOARDS.length], foot = -1.1, N = 8, arch = Array.from({ length: N + 1 }, (_, i) => { const u = -1 + 2 * i / N; return [u * (R + 0.35), wall - 0.1 + (1 - u * u) * 1.7]; }), top = x => wall - 0.1 + (1 - (x / (R + 0.35)) ** 2) * 1.7;
  for (const s of [-1, 1]) { K.box(s * R - 0.1, foot, -d / 2, s * R + 0.1, wall, d / 2, col); for (let z = -d / 2; z <= d / 2 + 0.01; z += d / 4) K.box(s * (R + 0.1) - 0.08, foot, z - 0.1, s * (R + 0.1) + 0.08, wall, z + 0.1, CREAM);
    K.pane(`strip${s}`, [s * (R + 0.12), 1.8, 0, 1.3, 0.9], () => K.in(s * (R + 0.12), 1.35, 1.25, s * Math.PI / 2, () => K.face([[-0.65, 0, 0], [0.65, 0, 0], [0.65, 0.9, 0], [-0.65, 0.9, 0]], GLASS))); }
  const gable = arch.map(([x]) => [Math.max(-R, Math.min(R, x)), top(Math.max(-R, Math.min(R, x))) - 0.05]).reverse();
  K.slab([[-R, foot], [R, foot], ...gable], -d / 2 - 0.1, -d / 2 + 0.1, col);
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const [x, y] = arch[i], [u, v] = arch[i + 1], z0 = -d / 2 - 0.5 + j * (d + 1.1) / 5, z1 = z0 + (d + 1.1) / 5;
    K.face([[x, y, z1], [u, v, z1], [u, v, z0], [x, y, z0]], (i + j) % 3 ? TIN : TIN2); K.face([[u, v - 0.07, z1], [x, y - 0.07, z1], [x, y - 0.07, z0], [u, v - 0.07, z0]], 0x7f8789, { snow: 0 }); }
  K.slab([[-R, 3.05], [R, 3.05], ...gable], d / 2 - 0.1, d / 2 + 0.1, col); K.box(-R, 2.95, d / 2 - 0.13, R, 3.12, d / 2 + 0.13, CREAM);      // over the doorway
  for (const s of [-1, 1]) { K.box(s * (R + 1.05) - 1.05, 0, d / 2 + 0.14, s * (R + 1.05) + 1.05, 2.9, d / 2 + 0.24, CREAM); K.box(s * (R + 1.05) - 0.85, 0.25, d / 2 + 0.24, s * (R + 1.05) + 0.85, 2.7, d / 2 + 0.27, col); }      // its doors, slid right open
  K.in(0, 3.72, d / 2 + 0.16, 0, () => K.sign(STRIP.name, 5.4, 0.72, { bg: 0xf1e8d2, fg: '#35463c' }));
  // Inside: a bench with tools, a propeller on the wall, a ladder, drums.
  K.box(-R + 0.3, 0, -d / 2 + 0.3, -R + 1.1, 0.9, 1.5, 0x8a6a45); for (let i = 0; i < 5; i++) K.box(-R + 0.4, 0.9, -d / 2 + 0.8 + i, -R + 0.8, 1.06 + (i % 3) * 0.12, -d / 2 + 1.3 + i, [RED, YELLOW, DARK][i % 3]);
  K.rod([-1.5, 2.1, -d / 2 + 0.2], [1.5, 2.5, -d / 2 + 0.2], 0.09, 0x6b4a2c); K.ball(0.16, 0, 2.3, -d / 2 + 0.24, 0xc9a24a);
  for (const x of [R - 1.5, R - 1]) K.rod([x, 0, -d / 2 + 1.1], [x, 2.7, -d / 2 + 0.3], 0.04, 0x8a6a45); for (let i = 1; i < 7; i++) K.rod([R - 1.5, i * 0.38, -d / 2 + 1.1 - i * 0.113], [R - 1, i * 0.38, -d / 2 + 1.1 - i * 0.113], 0.03, 0x8a6a45);
  for (let i = 0; i < 3; i++) K.post(0.3, 0.88, [0x2f5d8a, RED, YELLOW][i], R - 0.6, 0, -1 + i * 0.75, 9);
  K.lamp([1, 0.86, 0.6], () => K.box(-0.9, 4, -0.1, 0.9, 4.12, 0.1, 0xfff1cf));
}
function buildStrip() {
  if (!STRIP) return null;
  const group = new THREE.Group(), K = new Kit(7), y = (x, z) => height(x, z), low = Math.min(...[-5, 0, 5].map(u => y(STRIP.x + Math.cos(STRIP.a) * u, STRIP.z - Math.sin(STRIP.a) * u))), floor = (low + y(STRIP.x, STRIP.z)) / 2;
  K.in(STRIP.x, floor, STRIP.z, STRIP.a, () => shed(K));
  const [px, pz] = STRIP.pump; K.in(px, y(px, pz), pz, STRIP.a, () => { K.box(-0.5, -0.3, -0.35, 0.5, 0.1, 0.35, 0xa7a59c); K.box(-0.27, 0.1, -0.2, 0.27, 1.45, 0.2, RED); K.box(-0.2, 1.05, 0.2, 0.2, 1.35, 0.22, CREAM); K.ball(0.24, 0, 1.66, 0, CREAM); K.rod([0.3, 1.1, 0], [0.42, 0.4, 0.1], 0.03, DARK); });
  const [sx, sz] = STRIP.sock; K.in(sx, y(sx, sz), sz, 0, () => K.post(0.06, 6.4, CREAM, 0, 0, 0, 6));
  if (STRIP.strip) { const L = STRIP.strip[3], stone = (u, v) => { const [x, z] = STRIP.on(u, v); K.ball(0.34, x, y(x, z) + 0.08, z, 0xf2efe6); };
    for (const e of [-1, 1]) for (let u = -8; u <= L + 1; u += 11.5) stone(u, e * 6.4);
    for (const u of [-10, L + 2]) for (const v of [-2.4, 2.4]) { const [x, z] = STRIP.on(u, v); K.in(x, y(x, z), z, STRIP.strip[2], () => { K.box(-1.7, 0.02, -0.3, 1.7, 0.16, 0.3, 0xf2efe6); K.box(-0.5, 0.16, -0.3, 0.5, 0.18, 0.3, RED); }); } }      // either end
  const built = K.finish(); built.userData.far = true; built.traverse(o => { o.userData.far = true; }); built.matrixAutoUpdate = false; built.updateMatrix(); group.add(built);
  let was = -1; const socks = windsocks(group, [STRIP.sock]);
  return { group, frame(t, dark, wind = 0.8) { if (Math.abs(dark - was) > 0.02) { was = dark; built.userData.night(dark); } socks(t, wind); } };
}
