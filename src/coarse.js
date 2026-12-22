// Bikes drawn lighter where nobody can see the difference. A bike is 60,000 to 170,000 triangles, most of them a few
// millimetres across, and each one is drawn again into the sun's shadow map, whose dots are 4.4 cm. So each of a bike's
// meshes gets a coarser list of triangles: corners are gathered by cells and whatever shrinks to nothing goes. The shadow
// map draws by 2 cm cells (`SHADE`); a bike `FAR` or more from the camera is drawn by 1.2 cm cells (`SPECK`), under a dot
// of a big screen there, each corner keeping its own colour and shading. Up close you see the mesh as it was built.
// Long thin things (spokes, cables) would vanish that way, so where nothing else is left along one, its own triangles stay.
// Made as they are first wanted, a mesh or two a frame. Looks only.
import * as THREE from 'three';

const SHADE = 0.02, SPECK = 0.012, FAR = 30, SMALL = 200;   // m; meshes under SMALL triangles aren't worth it

// The coarser list for a mesh with no index (what bake() makes): corner numbers, three a triangle. Null if it would save little.
// `pairs`: for each, the corner whose shading it keeps and then the corner it moves to.
export function coarser(pos, cell = SHADE, pairs = false) {
  const n = pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { const a = i % 3, v = pos[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  const w = Math.floor((hi[0] - lo[0]) / cell) + 1, h = Math.floor((hi[1] - lo[1]) / cell) + 1;
  // Which cell each corner is in, the cells numbered as they come up, and the corner nearest the middle of each cell's own.
  const cells = new Map(), of = new Uint32Array(n), sum = [];
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const key = Math.floor((x - lo[0]) / cell) + w * (Math.floor((y - lo[1]) / cell) + h * Math.floor((z - lo[2]) / cell));
    let c = cells.get(key);
    if (c === undefined) { cells.set(key, c = cells.size); sum.push(0, 0, 0, 0); }
    of[i] = c; sum[c * 4] += x; sum[c * 4 + 1] += y; sum[c * 4 + 2] += z; sum[c * 4 + 3]++;
  }
  const count = cells.size, best = new Float32Array(count).fill(Infinity), corner = new Uint32Array(count);
  for (let i = 0; i < n; i++) {
    const c = of[i], k = sum[c * 4 + 3];
    const d = (pos[i * 3] - sum[c * 4] / k) ** 2 + (pos[i * 3 + 1] - sum[c * 4 + 1] / k) ** 2 + (pos[i * 3 + 2] - sum[c * 4 + 2] / k) ** 2;
    if (d < best[c]) { best[c] = d; corner[c] = i; }
  }
  const out = [], seen = new Set(), sides = new Set(), side = (a, b) => a < b ? a * count + b : b * count + a;
  for (let i = 0; i < n; i += 3) {
    let a = of[i], b = of[i + 1], c = of[i + 2], first = 0;
    if (a === b || b === c || a === c) continue;
    if (b < a && b < c) { [a, b, c] = [b, c, a]; first = 1; } else if (c < a && c < b) { [a, b, c] = [c, a, b]; first = 2; }   // the same triangle twice is drawn once
    const key = (a * count + b) * count + c;
    if (seen.has(key)) continue;
    seen.add(key); sides.add(side(a, b)); sides.add(side(b, c)); sides.add(side(a, c));
    if (pairs) out.push(i + first, corner[a], i + (first + 1) % 3, corner[b], i + (first + 2) % 3, corner[c]);
    else out.push(corner[a], corner[b], corner[c]);
  }
  for (let i = 0; i < n; i += 3) {   // a triangle shrunk to a line, and nothing else along that line: it stays as it is
    const a = of[i], b = of[i + 1], c = of[i + 2];
    if (a !== b && b !== c && a !== c || a === b && b === c) continue;
    if (!sides.has(a === b ? side(b, c) : side(a, b))) pairs ? out.push(i, i, i + 1, i + 1, i + 2, i + 2) : out.push(i, i + 1, i + 2);
  }
  return out.length < n * (pairs ? 1.6 : 0.8) ? out : null;
}

let since = 0, spent = 0, rest = 0;   // rest: no making until then, so it never lands on the frame a bike was built in
const room = () => { const t = performance.now(); if (t < rest) return false; if (t - since > 12) { since = t; spent = 0; } return spent < 2; };   // about 2 ms of making a frame
const make = f => { const t = performance.now(), made = f(); spent += performance.now() - t; return made; };
const onDispose = (geo, first) => { const was = geo.dispose; geo.dispose = () => { first(); was.call(geo); }; };

// The mesh by `SPECK` cells, as a shape of its own: corners moved to their cell's, colour and shading as they were.
function farShape(geo) {
  const P = geo.attributes.position.array, list = coarser(P, SPECK, true);
  if (!list) return null;
  const g = new THREE.BufferGeometry(), n = list.length / 2;
  for (const [name, a] of Object.entries(geo.attributes)) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const k = list[i * 2 + (name === 'position' ? 1 : 0)] * 3; for (let j = 0; j < 3; j++) out[i * 3 + j] = a.array[k + j]; }
    g.setAttribute(name, new THREE.BufferAttribute(out, 3));
  }
  return g;
}

function shadeBefore(renderer, o, camera, shadowCamera, geo) {
  const u = geo.userData;
  if (u.shade === undefined && room()) {
    const list = make(() => coarser(geo.attributes.position.array, SHADE));
    u.shade = list && new THREE.BufferAttribute(new Uint32Array(list), 1);
    if (list) onDispose(geo, () => { geo.index = u.shade; });   // three only frees a list the shape is holding
  }
  if (u.shade) geo.index = u.shade;
}
function shadeAfter(renderer, o, camera, shadowCamera, geo) { geo.index = null; }

// Everything under g (a bike that has been fused or stilled, bikeMesh.js and partMesh.js) drawn that way from now on.
export function lighten(g) {
  const near = [];
  g.traverse(o => {
    const geo = o.isMesh && o.geometry;
    if (!geo?.attributes.position || geo.index || geo.attributes.position.count < SMALL * 3) return;   // no position: a stem bag's can, before there is one (propMesh, handheld.js)
    if (o.castShadow) { o.onBeforeShadow = shadeBefore; o.onAfterShadow = shadeAfter; }
    if (Object.values(geo.attributes).every(a => a.itemSize === 3)) near.push({ o, geo, far: undefined, away: false });
  });
  // three asks anything marked isLOD how far off it is before it looks at what comes after it, so this goes first under g.
  const eye = new THREE.Object3D(), ball = new THREE.Sphere(), from = new THREE.Vector3();
  eye.isLOD = eye.autoUpdate = true;
  eye.update = camera => {
    from.setFromMatrixPosition(camera.matrixWorld);
    const zoom = camera.projectionMatrix.elements[5] / 1.73;   // 1 in the ordinary view; zoomed in, a thing counts as that much nearer
    for (const q of near) {
      if (!q.geo.boundingSphere) q.geo.computeBoundingSphere();
      const d = ball.copy(q.geo.boundingSphere).applyMatrix4(q.o.matrixWorld).distanceToPoint(from) / zoom;   // from where the mesh itself is: a yard's group stands at the middle of the map
      if (d > FAR + 1) q.away = true; else if (d < FAR) q.away = false;
      if (q.away && q.far === undefined && room()) {
        const far = q.far = make(() => farShape(q.geo));
        if (far) { const both = [q.geo.dispose, far.dispose]; q.geo.dispose = far.dispose = () => { both[0].call(q.geo); both[1].call(far); }; }   // thrown away together
      }
      const want = q.away && q.far || q.geo;
      if (q.o.geometry !== want) q.o.geometry = want;
    }
  };
  rest = performance.now() + 400;
  g.add(eye); g.children.unshift(g.children.pop());
  return g;
}
