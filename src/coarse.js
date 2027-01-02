// Bikes drawn lighter where nobody can see the difference. A bike is 60,000 to 170,000 triangles, most of them a few
// millimetres across, and each one is drawn again into the sun's shadow map, whose dots are 4.4 cm. So each of a bike's
// meshes gets coarser lists of triangles: corners are gathered by cells and whatever shrinks to nothing goes. The shadow map
// draws by cells of `shade`, and a bike far enough from the camera by bigger and bigger ones (`steps`), each corner keeping its
// own colour and shading. How big and from how far is the Bike detail setting; at Full it only starts where a cell is under a
// dot of a big screen. Long thin things (spokes, cables) would vanish that way, so where nothing else is left along one, its
// own triangles stay. Made as they are first wanted, a mesh or two a frame. Looks only.
import * as THREE from 'three';
import { wholly } from './bits.js';

// The Bike detail setting (settings.js): for each, the shadow's cells, and how far off a bike is drawn by which cells, all in m.
const DETAIL = {
  full: { shade: 0.02, steps: [[9, 0.004], [16, 0.007], [30, 0.012], [60, 0.024]] },   // each under seven tenths of a dot on a screen 1536 dots high
  balanced: { shade: 0.03, steps: [[2.5, 0.005], [10, 0.012], [25, 0.024]] },
  fast: { shade: 0.04, steps: [[0, 0.008], [4, 0.011], [12, 0.024]] },
};
const BARE = 0.024;  // by cells this size the tyres' knobs (2 to 9,000 triangles a bike) aren't drawn either
const SMALL = 200;   // meshes under SMALL triangles aren't worth it
let detail = DETAIL.full;
// Called once a frame. Every bike there is follows, a few milliseconds a frame.
export const bikeDetail = id => { detail = DETAIL[id] ?? DETAIL.full; count(); };

// A crowd: more than CROWD of other people's bikes in the picture at once (Finn, 2026-12-23: "the bike to lower quality should only happen when
// over a certain number of bikes are in frame"). Then theirs, never yours, are drawn by CROWDED below, and what is too small to make out from
// where you are (lightenOne's `near`) isn't drawn. Up to that many are as the setting says. In The Big Ring's town on Finn's M3 (2048 x 1536) six is
// about where a frame still fits in a sixtieth of a second. It is over once there are two fewer than that, and has been for a second and a half, so a bike riding in and out of view changes nothing.
export const CROWD = { over: 6, now: false };
const CROWDED = { shade: 0.04, steps: [[3, 0.008], [8, 0.011], [16, 0.024]] };
const crowded = () => CROWD.now && detail.shade < CROWDED.shade ? CROWDED : detail;   // never finer than the setting asks for
let few = 0;
const inView = new Set();
function count() {
  const t = performance.now(), n = inView.size;
  inView.clear();
  if (n > CROWD.over) { CROWD.now = true; few = 0; }
  else if (n > CROWD.over - 2) few = 0;
  else if (CROWD.now) { few ||= t; if (t - few > 1500) CROWD.now = false; }
}

// The coarser list for a mesh with no index (what bake() makes): corner numbers, three a triangle. Null if it would save little.
// `pairs`: for each, the corner whose shading it keeps and then the corner it moves to.
// In steps (bits.js): a long one is some tens of ms, far too long for a frame.
export const coarser = (pos, cell, pairs) => wholly(coarserSteps(pos, cell, pairs));
const BIT = 3 * 1024, rested = i => i % BIT === BIT - 3;      // corners between rests
function* coarserSteps(pos, cell, pairs = false) {
  const n = pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { const a = i % 3, v = pos[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  yield;
  const w = Math.floor((hi[0] - lo[0]) / cell) + 1, h = Math.floor((hi[1] - lo[1]) / cell) + 1;
  // Which cell each corner is in, the cells numbered as they come up, and the corner nearest the middle of each cell's own.
  const cells = new Map(), of = new Uint32Array(n), sum = [];
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const key = Math.floor((x - lo[0]) / cell) + w * (Math.floor((y - lo[1]) / cell) + h * Math.floor((z - lo[2]) / cell));
    let c = cells.get(key);
    if (c === undefined) { cells.set(key, c = cells.size); sum.push(0, 0, 0, 0); }
    of[i] = c; sum[c * 4] += x; sum[c * 4 + 1] += y; sum[c * 4 + 2] += z; sum[c * 4 + 3]++;
    if (rested(i)) yield;
  }
  yield;
  const count = cells.size, best = new Float32Array(count).fill(Infinity), corner = new Uint32Array(count);
  for (let i = 0; i < n; i++) {
    const c = of[i], k = sum[c * 4 + 3];
    const d = (pos[i * 3] - sum[c * 4] / k) ** 2 + (pos[i * 3 + 1] - sum[c * 4 + 1] / k) ** 2 + (pos[i * 3 + 2] - sum[c * 4 + 2] / k) ** 2;
    if (d < best[c]) { best[c] = d; corner[c] = i; }
  }
  yield;
  // How far out a triangle was, along the way it faces now: of two skins that end up the same (a tan sidewall over the rubber), the outer one shows.
  const out = [], seen = new Map(), at = (i, k) => pos[i * 3 + k], height = (i, a, b, c) => {
    const ux = at(b, 0) - at(a, 0), uy = at(b, 1) - at(a, 1), uz = at(b, 2) - at(a, 2), vx = at(c, 0) - at(a, 0), vy = at(c, 1) - at(a, 1), vz = at(c, 2) - at(a, 2);
    return (uy * vz - uz * vy) * (at(i, 0) + at(i + 1, 0) + at(i + 2, 0)) + (uz * vx - ux * vz) * (at(i, 1) + at(i + 1, 1) + at(i + 2, 1)) + (ux * vy - uy * vx) * (at(i, 2) + at(i + 1, 2) + at(i + 2, 2));
  };
  const sides = new Set(), side = (a, b) => a < b ? a * count + b : b * count + a;
  for (let i = 0; i < n; i += 3) {
    if (rested(i)) yield;
    let a = of[i], b = of[i + 1], c = of[i + 2], first = 0;
    if (a === b || b === c || a === c) continue;
    if (b < a && b < c) { [a, b, c] = [b, c, a]; first = 1; } else if (c < a && c < b) { [a, b, c] = [c, a, b]; first = 2; }   // the same triangle twice is drawn once
    const key = (a * count + b) * count + c;
    const was = seen.get(key);
    if (was !== undefined) {
      if (pairs && height(i, corner[a], corner[b], corner[c]) > height(out[was] - out[was] % 3, corner[a], corner[b], corner[c])) for (let k = 0; k < 3; k++) out[was + k * 2] = i + (first + k) % 3;
      continue;
    }
    seen.set(key, out.length); sides.add(side(a, b)); sides.add(side(b, c)); sides.add(side(a, c));
    if (pairs) out.push(i + first, corner[a], i + (first + 1) % 3, corner[b], i + (first + 2) % 3, corner[c]);
    else out.push(corner[a], corner[b], corner[c]);
  }
  yield;
  for (let i = 0; i < n; i += 3) {   // a triangle shrunk to a line, and nothing else along that line: it stays as it is
    const a = of[i], b = of[i + 1], c = of[i + 2];
    if (a !== b && b !== c && a !== c || a === b && b === c) continue;
    if (!sides.has(a === b ? side(b, c) : side(a, b))) pairs ? out.push(i, i, i + 1, i + 1, i + 2, i + 2) : out.push(i, i + 1, i + 2);
  }
  return out.length < n * (pairs ? 1.6 : 0.8) ? out : null;
}

let since = 0, spent = 0, rest = 0;   // rest: no making until then, so it never lands on the frame a bike was built in
let oneGo = false;                    // as many as are wanted: while the picture is black (second/readying.js)
export const inOneGo = on => { oneGo = on; };
const room = () => { if (oneGo) return true; const t = performance.now(); if (t < rest) return false; if (t - since > 12) { since = t; spent = 0; } return spent < 2; };   // about 2 ms of making a frame
const make = f => { const t = performance.now(), made = f(); spent += performance.now() - t; return made; };
// The same for what is made in steps, as far as there is room this frame: { value } once it is all done, null till then.
const bitOf = steps => { while (room()) { const s = make(() => steps.next()); if (s.done) return s; } return null; };
const onDispose = (geo, first) => { const was = geo.dispose; geo.dispose = () => { first(); was.call(geo); }; };

// The mesh by cells that size, as a shape of its own: corners moved to their cell's, colour and shading as they were.
function* farShape(geo, cell) {
  const P = geo.attributes.position.array, list = yield* coarserSteps(P, cell, true);
  if (!list) return null;
  const g = new THREE.BufferGeometry(), n = list.length / 2;
  for (const [name, a] of Object.entries(geo.attributes)) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const k = list[i * 2 + (name === 'position' ? 1 : 0)] * 3; for (let j = 0; j < 3; j++) out[i * 3 + j] = a.array[k + j]; }
    g.setAttribute(name, new THREE.BufferAttribute(out, 3));
    yield;
  }
  return g;
}

function shadeBefore(renderer, o, camera, shadowCamera, geo) {
  const u = geo.userData;
  if (u.shadeCell !== detail.shade && u.shading?.cell !== detail.shade) u.shading = { cell: detail.shade, steps: coarserSteps(geo.attributes.position.array, detail.shade) };
  const done = u.shadeCell !== detail.shade && bitOf(u.shading.steps);
  if (done) {
    const list = done.value; u.shading = null;
    if (u.shadeCell === undefined) onDispose(geo, () => { geo.index = u.shade; });   // three only frees a list the shape is holding
    u.shade = list && new THREE.BufferAttribute(new Uint32Array(list), 1);
    u.shadeCell = detail.shade;
  }
  if (u.shade) geo.index = u.shade;
}
function shadeAfter(renderer, o, camera, shadowCamera, geo) { geo.index = null; }

// One of a mesh's shapes, thrown away when any of them is.
const bin = (q, geo) => { const was = geo.dispose; q.all.push(() => was.call(geo)); geo.dispose = () => { for (const f of q.all) f(); }; };

// Everything under g (a bike that has been fused or stilled, bikeMesh.js and partMesh.js) drawn that way from now on.
export function lighten(g) {
  const near = [], treads = [];
  g.traverse(o => {
    if (o.isInstancedMesh) treads.push({ o, count: o.count });
    const geo = o.isMesh && o.geometry;
    if (!geo?.attributes.position || geo.index || geo.attributes.position.count < SMALL * 3) return;   // no position: a stem bag's can, before there is one (propMesh, handheld.js)
    if (o.castShadow) { o.onBeforeShadow = shadeBefore; o.onAfterShadow = shadeAfter; }
    if (Object.values(geo.attributes).every(a => a.itemSize === 3)) near.push({ o, geo, made: new Map(), step: -1, steps: null });
  });
  // three asks anything marked isLOD how far off it is before it looks at what comes after it, so this goes first under g.
  const eye = new THREE.Object3D(), ball = new THREE.Sphere(), from = new THREE.Vector3();
  eye.isLOD = eye.autoUpdate = true;
  eye.update = camera => {
    from.setFromMatrixPosition(camera.matrixWorld);
    let bare = false;
    const zoom = camera.projectionMatrix.elements[5] / 1.73;   // 1 in the ordinary view; zoomed in, a thing counts as that much nearer
    for (const q of near) {
      if (!q.geo.boundingSphere) q.geo.computeBoundingSphere();
      const d = ball.copy(q.geo.boundingSphere).applyMatrix4(q.o.matrixWorld).distanceToPoint(from) / zoom;   // from where the mesh itself is: a yard's group stands at the middle of the map
      if (q.steps !== detail.steps) { q.steps = detail.steps; q.step = -1; }
      while (q.step + 1 < q.steps.length && d > q.steps[q.step + 1][0] + Math.min(1, q.steps[q.step + 1][0] * 0.04)) q.step++;   // a little farther out than back, so a bike on the line doesn't flicker
      while (q.step >= 0 && d < q.steps[q.step][0]) q.step--;
      const cell = q.step < 0 ? 0 : q.steps[q.step][1];
      const done = cell && !q.made.has(cell) && bitOf((q.making ??= {})[cell] ??= farShape(q.geo, cell));
      if (done) {
        const far = done.value;
        q.made.set(cell, far); delete q.making[cell];
        if (far) {   // thrown away together
          if (!q.all) { q.all = []; bin(q, q.geo); }
          bin(q, far);
        }
      }
      if (cell >= BARE) bare = true;
      const want = cell ? q.made.get(cell) ?? (q.made.has(cell) ? q.geo : null) : q.geo;   // null: still to be made, so it stays as it is
      if (want && q.o.geometry !== want) q.o.geometry = want;
    }
    for (const t of treads) t.o.count = bare ? 0 : t.count;
  };
  rest = performance.now() + 400;
  g.add(eye); g.children.unshift(g.children.pop());
  return g;
}

// Houses (Kit's, homeMesh.js) from a few hundred feet off (Finn, 2027-01-02: "yes", to plainer houses far away): the same shape without whatever is thinner than
// three quarters of a dot of a screen 1440 dots high from there: the lip of a shingle, the side of a casing, the bar of a sash. A list of corners for each
// distance, over the same corners, so the windows light up as they did. The boards of a wall always stay, or it would have gaps (`boards`, homeMesh.js).
const HOUSE = [[95, 0.04], [170, 0.08], [300, 0.17], [560, 0.34]];      // from how far off, and how thin, in m
export function lightenHouse(g) {
  const list = [];
  g.traverse(o => { const geo = o.isMesh && !o.isInstancedMesh && o.geometry; if (geo && geo.userData.boards && !geo.index && geo.attributes.position.count > 900) list.push({ o, geo, made: [], step: -1 }); });
  if (!list.length) return g;
  const eye = new THREE.Object3D(), ball = new THREE.Sphere(), from = new THREE.Vector3();
  for (const q of list) onDispose(q.geo, () => { q.geo.index = null; q.made.forEach((a, i) => { if (a) q.geo.setAttribute('few' + i, a); }); });       // three frees what the shape is holding
  eye.isLOD = eye.autoUpdate = true;
  eye.update = camera => {
    from.setFromMatrixPosition(camera.matrixWorld); const zoom = camera.projectionMatrix.elements[5] / 1.73;
    for (const q of list) {
      if (!q.geo.boundingSphere) q.geo.computeBoundingSphere();
      const d = ball.copy(q.geo.boundingSphere).applyMatrix4(q.o.matrixWorld).distanceToPoint(from) / zoom;
      while (q.step + 1 < HOUSE.length && d > HOUSE[q.step + 1][0] * 1.04) q.step++;
      while (q.step >= 0 && d < HOUSE[q.step][0]) q.step--;
      if (q.step < 0) { q.geo.index = null; continue; }
      if (!q.made[q.step] && room()) q.made[q.step] = make(() => without(q.geo, HOUSE[q.step][1]));
      if (q.made[q.step]) q.geo.index = q.made[q.step];
    }
  };
  g.add(eye); g.children.unshift(g.children.pop());
  return g;
}
// The corners of every triangle at least `thin` across its narrow way.
function without(geo, thin) {
  const P = geo.attributes.position.array, stays = geo.userData.boards, out = [];
  for (let i = 0, t = 0; i < P.length; i += 9, t++) {
    const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2];
    if (stays[t] || Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) >= thin * Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz))) out.push(t * 3, t * 3 + 1, t * 3 + 2);
  }
  return new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1);
}

// A person on foot (peopleMesh.js): their shadow alone, gathered bone by bone, for corners are kept in their bone's own space. The triangles over a joint stay as they are.
const BODY = 0.045;                          // m: one dot of the shadow map
export function lightenBody(me) {
  const geo = me.geometry, full = geo.index; let shade;
  me.onBeforeShadow = () => {
    if (shade === undefined && room()) shade = make(() => {
      const I = full.array, P = geo.attributes.position.array, B = geo.attributes.skinIndex.array, by = new Map(), out = [];
      for (let i = 0; i < I.length; i += 3) { const b = B[I[i] * 4]; if (b !== B[I[i + 1] * 4] || b !== B[I[i + 2] * 4]) out.push(I[i], I[i + 1], I[i + 2]); else { if (!by.has(b)) by.set(b, []); by.get(b).push(I[i], I[i + 1], I[i + 2]); } }
      for (const list of by.values()) { const pos = new Float32Array(list.length * 3); list.forEach((v, i) => { for (let k = 0; k < 3; k++) pos[i * 3 + k] = P[v * 3 + k]; }); const few = coarser(pos, BODY); for (const i of few ?? list.keys()) out.push(list[i]); }
      onDispose(geo, () => geo.setAttribute('shade', shade));      // three frees what the shape is holding
      return new THREE.BufferAttribute(new Uint16Array(out), 1);
    });
    if (shade) geo.index = shade;
  };
  me.onAfterShadow = () => { geo.index = full; };
}

// The same for a bike that is all one mesh (onemesh.js): `runs` are the pieces it was made from ({ start, count, cast }, corners), each gathered
// by itself, a few a frame, and the whole drawn coarser once they are all done. near(d): called with how far off it is
// in a crowd, and 0 out of one, for what else goes by that.
export function lightenOne(g, me, runs, near) {
  const geo = me.geometry, A = geo.attributes, P = A.position.array, shapes = new Map(), cast = runs.filter(r => r.cast), casting = cast.reduce((n, r) => n + r.count, 0);
  // Each run's own list of corners at that size, made as there is time for it; true once they are all there.
  const gather = (job, list, cell, pairs) => {
    while (job.length < list.length) {
      const r = list[job.length]; if (r.count < SMALL * 3) { job.push(null); continue; }
      const s = bitOf(job.now ??= coarserSteps(P.subarray(r.start * 3, (r.start + r.count) * 3), cell, pairs)); if (!s) return false;
      job.now = null; job.push(s.value);
    }
    return true;
  };
  const joined = (job, list, step) => {   // step 2: pairs, whose own corner stands for both where a run is as it was
    const out = new Uint32Array(list.reduce((n, r, i) => n + (job[i]?.length ?? r.count * step), 0));
    let k = 0;
    list.forEach((r, i) => { if (job[i]) for (const c of job[i]) out[k++] = r.start + c; else for (let c = 0; c < r.count; c++) for (let j = 0; j < step; j++) out[k++] = r.start + c; });
    return out;
  };
  const far = function* (job, list) {
    const pairs = joined(job, list, 2), n = pairs.length / 2, out = new THREE.BufferGeometry();
    yield;
    for (const [name, a] of Object.entries(A)) {
      const size = a.itemSize, from = a.array, to = new from.constructor(n * size), off = name === 'position' ? 1 : 0;
      for (let i = 0; i < n; i++) for (let j = 0, c = pairs[i * 2 + off] * size; j < size; j++) to[i * size + j] = from[c + j];
      out.setAttribute(name, new THREE.BufferAttribute(to, size));
      yield;
    }
    return out;
  };
  // The shadow. While its list is still being made, the corners of whatever throws one are drawn as they are: they come first.
  // Kept by size, so a crowd coming and going makes each once.
  const shades = new Map();
  let shade = null;
  me.onBeforeShadow = (renderer, o, camera, shadowCamera, now) => {
    const cell = crowded().shade;
    let q = shades.get(cell);
    if (!q) shades.set(cell, q = { job: [], index: null });
    if (!q.index && gather(q.job, cast, cell, false)) { q.index = new THREE.BufferAttribute(joined(q.job, cast, 1), 1); q.job = null; }
    if (q.index) shade = q.index;
    if (now === geo) { if (shade) geo.index = shade; else geo.setDrawRange(0, casting); }
  };
  me.onAfterShadow = (renderer, o, camera, shadowCamera, now) => { if (now === geo) { geo.index = null; geo.setDrawRange(0, Infinity); } };
  me.onBeforeRender = () => { inView.add(me); };
  onDispose(geo, () => { geo.index = shade; for (const q of shapes.values()) q.free?.(); });
  const eye = new THREE.Object3D(), ball = new THREE.Sphere(), from = new THREE.Vector3();
  let steps = null, step = -1;
  eye.isLOD = eye.autoUpdate = true;
  eye.update = camera => {
    const d = ball.copy(me.boundingSphere).applyMatrix4(me.matrixWorld).distanceToPoint(from.setFromMatrixPosition(camera.matrixWorld)) / (camera.projectionMatrix.elements[5] / 1.73);
    near(CROWD.now ? d : 0);
    const now = crowded().steps;
    if (steps !== now) { steps = now; step = -1; }
    while (step + 1 < steps.length && d > steps[step + 1][0] + Math.min(1, steps[step + 1][0] * 0.04)) step++;
    while (step >= 0 && d < steps[step][0]) step--;
    if (step < 0) { me.geometry = geo; return; }
    const cell = steps[step][1];
    let q = shapes.get(cell);
    if (!q) shapes.set(cell, q = { job: [], geo: null });
    const done = !q.geo && gather(q.job, runs, cell, true) && bitOf(q.steps ??= far(q.job, runs));
    if (done) {
      q.geo = done.value; q.job = q.steps = null;
      q.free = q.geo.dispose.bind(q.geo); q.geo.dispose = () => geo.dispose();   // a rider let go while drawn from far off (they nearly always are) has to let go of the near one and its bones too
    }
    if (q.geo) me.geometry = q.geo;
  };
  rest = performance.now() + 400;
  g.add(eye); g.children.unshift(g.children.pop());
}
