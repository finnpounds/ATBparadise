// The scenic view (Finn, 2027-01-02: "when you're flying, there could be a different sort of like filtering protocol ... all the small objects that are high detail get
// like super smoothed out, but you preserve some of the stuff that's essential for an experience like flying ... Same with like trains, I think, and chairlifts sometimes").
// While you are carried (up in the air, on a train, on a lift) the island goes on past where the near land stops: every tree as 3 or 7 triangles, houses, bridges, railways and lifts
// as plain shapes, roads and trails painted on the far land, lit windows after dark. Looks only, and only what is past CULL.reach: up close nothing changes.
//
// How it fits together: LIGHT.wlFar.w is how much of it is on, 0 to 1 (`frame`). The near trees give way to these at 0.9 of the reach (sky.js WL_SCENIC). A near thing that has a plain copy
// here carries userData.home, its middle, and is left out of the picture past the reach by that (farland.js), just where its copy begins, so nothing is drawn twice or missing.
// The copies are made from the things themselves, a few ms a frame, once the game has started. Only on the islands in SCENIC so far: a trial.
import * as THREE from 'three';
import * as world from './world.js';
import { LIGHT } from './sky.js';
import { CULL } from './farland.js';
import { coarser } from './coarse.js';
import { MAP_ID, TEST } from './maps.js';

const SCENIC = new Set(['fourwinds']);
export const scenicHere = /[?&]noscenic\b/.test(TEST) ? false : SCENIC.has(MAP_ID) || /[?&]scenic\b/.test(TEST);   // ?test&scenic tries it anywhere, ?test&noscenic shows how it was
const BLOCK = 500, MELT = 1.1, LEAST = 1.6;      // m: what is drawn or not in one go; corners nearer each other than this become one; a thing smaller across is left out (guesses)
export const NEARER = 1.4;                       // and with it on, the near land stops here (as in VIEWS, reach.js) whatever the setting: what is past it costs a tenth as much
const SMALL = 1300;                              // m: past this even a lump is three triangles (a guess)
const HOLD = 12, RISE = 3, SINK = 6;             // s: how long it stays once you are set down, and takes to come and to go (guesses)

// A cone with three sides, and a lump with three and a lid: no trunk, no underside. They start low, for from here you see woods, not stems.
function shape(rings) {
  const at = (r, k) => { const a = (k + r[2]) * Math.PI * 2 / 3; return [r[0] * Math.cos(a), r[1], r[0] * Math.sin(a)]; }, p = [], end = rings.at(-1);
  for (let k = 0; k < 3; k++) {
    const a = at(rings[0], k), b = at(rings[0], k + 1), c = at(rings[1], k), d = at(rings[1], k + 1);
    if (end[0] === 0) p.push(a, c, b); else p.push(a, c, b, c, d, b);
  }
  if (end[0]) p.push(at(end, 0), at(end, 2), at(end, 1));
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); return g;
}
const POINTED = new Set(['pines', 'cypress']), ROUND = new Set(['leafy', 'parasols', 'joshuas', 'palms']);
const keyOf = (x, z) => Math.floor(x / BLOCK) + ',' + Math.floor(z / BLOCK);

// sets: main.js's trees. trail: what the far land's roads are painted by (farland.js paint). lamps: where street lamps stand, [[x, z], ...].
export function createScenic(scene, { sets, farLand, trail, lamps = () => [] }) {
  const group = new THREE.Group(); group.visible = false; group.matrixAutoUpdate = false; scene.add(group);
  const leaf = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }); leaf.defines = { LEAFY: '', WL_SWAY: '', WL_TREE: '', WL_SCENIC: '' };
  const shapes = [shape([[2, 1.6, 0], [0, 9.2, 0]]), shape([[3.1, 5, 0], [2.3, 9.3, 0.5]])], small = [shapes[0], shape([[3.3, 4.6, 0], [0, 10.4, 0]])];   // small: from SMALL m off
  const place = o => { o.userData.far = true; o.matrixAutoUpdate = false; group.add(o); return o; };

  // ---- The woods: one mesh a block and shape, its trees in their own colours. ----
  const woods = new Map(), twigs = new THREE.Color(0x7a6650), rime = new THREE.Color(0xb9bfc6), T = new THREE.Color(), M = new THREE.Matrix4();
  for (const set of sets) {
    const k = POINTED.has(set.kind) ? 0 : ROUND.has(set.kind) ? 1 : -1;
    if (k >= 0) set.list.forEach((t, i) => { const key = keyOf(t[0], t[1]) + k, w = woods.get(key) ?? woods.set(key, { k, trees: [] }).get(key); w.trees.push(set, i); });
  }
  function* dressWoods() {
    for (const w of woods.values()) {
      const n = w.trees.length / 2;
      if (!w.m) { w.m = place(new THREE.InstancedMesh(shapes[w.k], leaf, n)); w.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); }
      const to = w.m.instanceMatrix.array, hue = w.m.instanceColor.array;
      for (let i = 0; i < n; i++) {
        const set = w.trees[i * 2], t = w.trees[i * 2 + 1], from = set.crowns.instanceMatrix.array;
        const bare = Math.abs(from[t * 16 + 5]) < 1e-4;                              // its leaves are down (main.js `dress`), or it has been felled (then its base is nothing too)
        (bare ? M.copy(set.base[t]) : M.fromArray(from, t * 16)).toArray(to, i * 16);
        if (bare) T.lerpColors(twigs, rime, Math.min(1, Math.floor(set.crowns.instanceColor.array[t * 3] / 2) / 8) * 0.75).toArray(hue, i * 3);      // snow shows through bare twigs: paler all over, no white cap
        else for (let e = 0; e < 3; e++) hue[i * 3 + e] = set.crowns.instanceColor.array[t * 3 + e];
      }
      w.m.instanceMatrix.needsUpdate = w.m.instanceColor.needsUpdate = true; w.m.computeBoundingSphere();
      yield;
    }
  }

  // Each block by how far off it is: not at all where the near trees still stand, and plainer a long way out.
  const sort = eye => { for (const { m, k } of woods.values()) { if (!m) continue; const b = m.boundingSphere, d = Math.hypot(b.center.x - eye.x, b.center.z - eye.z); m.visible = d + b.radius > 0.88 * CULL.reach; m.geometry = (d - b.radius > SMALL ? small : shapes)[k]; } };

  // ---- After dark: a light or two in each house and the lamps of the streets, as dots, for the houses' own are not drawn from here. ----
  const night = { value: 0 }, speckle = (x, z) => { const q = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return q - Math.floor(q); };
  const lit = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { wlFar: LIGHT.wlFar, night },
    vertexShader: `uniform vec4 wlFar; uniform float night; attribute float big; varying vec3 hue; attribute vec3 color;
void main() { vec4 p = viewMatrix * vec4( position, 1.0 ); float d = -p.z; gl_Position = projectionMatrix * p; gl_PointSize = clamp( 1900.0 * big / max( d, 1.0 ), 1.6, 9.0 );
	float far = distance( position.xz, cameraPosition.xz ); hue = color * night * wlFar.w * smoothstep( 0.97, 1.0, far / wlFar.z ) * exp( -0.6 * far * wlFar.y ); }`,
    fragmentShader: `varying vec3 hue; void main() { float r = length( gl_PointCoord - 0.5 ) * 2.0; gl_FragColor = vec4( hue * ( 1.0 - smoothstep( 0.35, 1.0, r ) ), 1.0 ); }` });
  function lights() {
    const p = [], c = [], big = [], WARM = [[1, 0.72, 0.36], [1, 0.8, 0.5], [1, 0.62, 0.28]], add = (x, y, z, b, h) => { p.push(x, y, z); big.push(b); c.push(...h); };
    for (const b of world.BUILDINGS) {
      const y = world.height(b.x, b.z, false);
      for (const [i, [sx, sz]] of [[1, 0], [-1, 0], [0, 1], [0, -1]].entries()) if (speckle(b.x + i * 3.1, b.z) < 0.6) add(b.x + sx * (b.w / 2 + 0.6), y + Math.min(b.h * (speckle(b.z, b.x + i) < 0.5 ? 0.35 : 0.7), 9), b.z + sz * (b.d / 2 + 0.6), 1.5, WARM[i % 3]);
    }
    for (const [x, z] of lamps()) add(x, world.height(x, z, false) + 4, z, 1.2, WARM[1]);
    if (!p.length) return;
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', p, 3], ['color', c, 3], ['big', big, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    dots = place(new THREE.Points(g, lit)); dots.renderOrder = 6;
  }
  let dots = null;

  // ---- What people built: copies of the things themselves, melted to MELT. ----
  const plain = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  plain.onBeforeCompile = shader => {
    shader.uniforms.wlFar = LIGHT.wlFar;
    shader.vertexShader = 'attribute vec3 home;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	transformed.y = mix( home.y, transformed.y, smoothstep( 0.3, 1.0, wlFar.w ) );
	if ( distance( home.xz, cameraPosition.xz ) < wlFar.z ) transformed = vec3( home.x, -1e4, home.z );`);
  };
  const P = new THREE.Vector3(), C = new THREE.Color(), ball = new THREE.Sphere(), count = { things: 0, was: 0, tris: 0 };
  function copyOf(o, out) {
    const g = o.geometry, pos = g.attributes.position; if (!pos || o.isSkinnedMesh || o.isInstancedMesh) return;
    if (!g.boundingSphere) g.computeBoundingSphere();
    ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (ball.radius < LEAST) return;
    const ix = g.index?.array, n = ix ? ix.length : pos.count, mats = [].concat(o.material), paint = g.attributes.color, flat = new Float32Array(n * 3), hue = new Float32Array(n);
    const of = mats.length > 1 ? i => mats[g.groups.find(q => i >= q.start && i < q.start + q.count)?.materialIndex ?? 0] : () => mats[0];
    if (mats.every(m => m.transparent && m.opacity < 0.9)) return;
    let low = Infinity;
    for (let i = 0; i < n; i++) { const v = ix ? ix[i] : i; P.fromBufferAttribute(pos, v).applyMatrix4(o.matrixWorld).toArray(flat, i * 3); low = Math.min(low, P.y); hue[i] = v; }
    if (ball.radius > 200) return;                                                 // as wide as a whole part of the map: it has no one place to change over at
    o.userData.home = [ball.center.x, ball.center.z];
    count.things++; count.was += n / 3;
    const list = n > 90 ? coarser(flat, MELT, true) : null, w = out(ball.center), tri = (a, b, c, from) => {
      const A = a * 3, B = b * 3, D = c * 3, far = Math.max(Math.hypot(flat[A] - flat[B], flat[A + 1] - flat[B + 1], flat[A + 2] - flat[B + 2]), Math.hypot(flat[A] - flat[D], flat[A + 1] - flat[D + 1], flat[A + 2] - flat[D + 2]), Math.hypot(flat[B] - flat[D], flat[B + 1] - flat[D + 1], flat[B + 2] - flat[D + 2]));
      if (far < (list ? LEAST : 0.9)) return;
      const m = of(from); C.copy(m.color ?? C.set(0x888888)); if (m.vertexColors && paint) { C.r *= paint.getX(hue[from]); C.g *= paint.getY(hue[from]); C.b *= paint.getZ(hue[from]); }
      for (const v of [A, B, D]) { w.p.push(flat[v], flat[v + 1], flat[v + 2]); w.h.push(ball.center.x, low, ball.center.z); w.c.push(C.r, C.g, C.b); }
      count.tris++;
    };
    if (list) for (let i = 0; i < list.length; i += 6) tri(list[i + 1], list[i + 3], list[i + 5], list[i]);
    else for (let i = 0; i < n; i += 3) tri(i, i + 1, i + 2, i);
  }
  // A cable: a ribbon stood on edge, or from here it would be thinner than a dot.
  function cableOf(o, out) {
    const pos = o.geometry.attributes.position, by = o.isLineSegments ? 2 : 1, A = new THREE.Vector3(), B = new THREE.Vector3(), hue = [].concat(o.material)[0].color ?? C.set(0x333333);
    o.geometry.computeBoundingSphere(); ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (ball.radius < 4 || ball.radius > 400) return;
    o.userData.home = [ball.center.x, ball.center.z];
    for (let i = 0; i + 1 < pos.count; i += by) {
      A.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(pos, i + 1).applyMatrix4(o.matrixWorld);
      const w = out(ball.center), up = Math.abs(A.y - B.y) > 0.9 * A.distanceTo(B), dx = up ? 0.6 : 0, dy = up ? 0 : 0.9;    // a hanger is upright: its ribbon lies the other way
      for (const [q, k] of [[A, 0], [B, 0], [B, 1], [A, 0], [B, 1], [A, 1]]) { w.p.push(q.x + dx * k, q.y + dy * k, q.z + dx * k); w.h.push(ball.center.x, ball.center.y - ball.radius, ball.center.z); w.c.push(hue.r, hue.g, hue.b); }
      count.tris += 2;
    }
  }
  function* build() {
    const blocks = new Map(), out = c => { const k = keyOf(c.x, c.z); return blocks.get(k) ?? blocks.set(k, { p: [], h: [], c: [] }).get(k); };
    for (const top of scene.children.filter(o => o.userData.scenery || o.userData.stations)) {
      if (top.userData.far) continue;
      top.updateWorldMatrix(true, true);
      const all = []; top.traverse(o => { if ((o.isMesh || o.isLine) && !o.userData.far) all.push(o); });
      for (const o of all) { o.isLine ? cableOf(o, out) : copyOf(o, out); yield; }
    }
    for (const b of blocks.values()) {
      const g = new THREE.BufferGeometry(); for (const [name, a] of [['position', b.p], ['home', b.h], ['color', b.c]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
      place(new THREE.Mesh(g, plain)); yield;
    }
    yield* dressWoods();
    farLand.paint(trail()); yield;
    lights();
    ready = true;
  }

  let job = build(), ready = false, on = 0, hold = 0, wait = 8, due = null;
  const work = ms => { const t = performance.now(); while (job && performance.now() - t < ms) if (job.next().done) { job = due; due = null; } };
  return {
    group, count,
    get on() { return on; },
    dress: function* () { if (ready) yield* dressWoods(); },       // a new time of year
    now() { while (job) work(1000); on = 1; },                     // all at once, for a picture
    // carried: whether you are, just now. dark: how much of a night it is, 0 to 1. Once a frame.
    frame(dt, carried, dark) {
      if (carried) wait = 0; else if (wait > 0) wait -= dt;
      if (job && wait <= 0) work(carried ? 4 : 2);
      hold = carried ? HOLD : Math.max(0, hold - dt);
      on = !ready ? 0 : hold > 0 ? Math.min(1, on + dt / RISE) : Math.max(0, on - dt / SINK);
      const s = on * on * (3 - 2 * on);
      LIGHT.wlFar.value.w = CULL.scenic = CULL.far ? s : 0;
      group.visible = s > 0 && CULL.far > 0; night.value = dark;
      if (group.visible && CULL.eye) sort(CULL.eye);
      if (dots) dots.visible = dark > 0.05;
    },
  };
}
