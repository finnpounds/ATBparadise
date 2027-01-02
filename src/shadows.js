// Shadows that cost less and look the same (Finn, 2027-01-02: "find ways to simplify shadows in towns"; docs/speed.md).
// The sun's shadows are drawn afresh every frame from everything within 45 m of the bike, all round. Two things are left out of them here:
//  - what can only throw its shadow where you aren't looking (`inSight`): a house behind the camera with the sun ahead of it;
//  - the rest of an island's railway, and of its houses, that were one mesh each and so were drawn whole for one corner of them (`inSquares`).
import * as THREE from '../vendor/three.module.js';

export const SHADE = { all: false };          // true while something shows the land behind the camera too (artMirror.js): then every shadow is drawn

const SLACK = 1.5, UNDER = 6, AGAIN = 8;      // m: to spare at the edges of the view; how far under the lowest ground a shadow is followed; how far the bike goes before that ground is looked at again
// sun: the light; height(x, z): the ground. Returns look(camera), to be called as each picture is about to be drawn.
export function inSight(sun, height) {
  const f = sun.shadow.getFrustum(), planes = new THREE.Frustum(), pv = new THREE.Matrix4(), way = new THREE.Vector3(), ball = new THREE.Sphere(), at = sun.target.position, was = new THREE.Vector3(Infinity, 0, 0);
  let low = 0, seen = false;
  f.intersectsObject = function (o) {
    if (!THREE.Frustum.prototype.intersectsObject.call(this, o)) return false;
    if (!seen || SHADE.all) return true;
    if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); ball.copy(o.boundingSphere); } else ball.copy(o.geometry.boundingSphere);
    ball.applyMatrix4(o.matrixWorld);
    const c = ball.center, long = Math.max(0, c.y + ball.radius - low) / -way.y, r = -ball.radius - SLACK;
    // The ball, drawn out along the sunlight to the ground, against the left and right sides of the view. Its top and bottom are left alone: a pond shows what is above the one.
    for (let i = 0; i < 2; i++) { const p = planes.planes[i], d = p.distanceToPoint(c); if (d < r && d + p.normal.dot(way) * long < r) return false; }
    return true;
  };
  return camera => {
    way.subVectors(at, sun.position).normalize();
    if (!(seen = way.y < -0.02)) return;
    planes.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    if (Math.hypot(at.x - was.x, at.y - was.y, at.z - was.z) < AGAIN) return;
    was.copy(at); low = at.y;
    const R = Math.min(200, 50 / -way.y) + AGAIN;
    for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) low = Math.min(low, height(at.x + i * R / 4, at.z + k * R / 4));
    low -= UNDER;
  };
}

// A mesh that never moves cut into squares of the map, each drawn only when it is in the picture. The same triangles in the same paint. Returns the pieces, put where it was if it was anywhere.
export function inSquares(mesh, size = 160) {
  const g = mesh.geometry, ix = g.index?.array, P = g.attributes.position, n = ix ? ix.length : P.count, cells = new Map();
  for (let i = 0; i < n; i += 3) {
    let x = 0, z = 0; const t = [0, 1, 2].map(k => ix ? ix[i + k] : i + k);
    for (const v of t) { x += P.getX(v) / 3; z += P.getZ(v) / 3; }
    const key = Math.floor(x / size) + ',' + Math.floor(z / size), had = cells.get(key);
    if (had) had.push(...t); else cells.set(key, t);
  }
  if (cells.size < 2) return [mesh];
  const out = [...cells.values()].map(list => {
    const q = new THREE.BufferGeometry(), to = new Map(), keep = [];
    const order = list.map(v => { if (!ix) { keep.push(v); return 0; } let k = to.get(v); if (k === undefined) { to.set(v, k = keep.length); keep.push(v); } return k; });
    for (const name in g.attributes) {
      const a = g.attributes[name], s = a.itemSize, arr = new a.array.constructor(keep.length * s);
      keep.forEach((v, i) => { for (let k = 0; k < s; k++) arr[i * s + k] = a.array[v * s + k]; });
      q.setAttribute(name, new THREE.BufferAttribute(arr, s, a.normalized));
    }
    if (ix) q.setIndex(order);
    const m = new THREE.Mesh(q, mesh.material);
    m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.layers.mask = mesh.layers.mask; m.matrixAutoUpdate = mesh.matrixAutoUpdate;
    m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); m.updateMatrix();
    return m;
  });
  if (mesh.parent) { const p = mesh.parent; mesh.removeFromParent(); p.add(...out); }
  g.dispose();
  return out;
}
