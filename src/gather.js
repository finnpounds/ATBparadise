// Only the trees and bushes you can see. Looks only.
//
// main.js keeps every tree's place and colours in instanced meshes, one for each 250 m square and kind (`sets`). three draws all
// of a mesh or none of it, so a square with one tree in view, or one casting a shadow by you, was drawn whole: on Four Winds
// more than half of all the triangles in a frame were trees nobody saw. Those meshes are now only where trees are written down.
// What is drawn is one mesh for each shape, for the whole map, and into it go the trees of the CELL squares in view, copied a run
// at a time (a set's trees are in the order of their squares: `byCell`). First come those whose shadows can fall in a picture
// (`shade` of them), so the shadow pass draws only them.
//
// It is done again once the camera has gone SLACK metres or turned past the TURN it was given to spare, a light's shadows have
// moved as far, or the trees themselves have changed (`changed`). A pond's reflection looks a little wider than the view, and
// goes by the same trees.
import * as THREE from 'three';
import * as world from './world.js';
import { CULL, LOW } from './farland.js';
import { MIRROR } from './looks.js';

const CELL = 20, SLACK = 10, TURN = 0.3, WIDER = 1.12;   // CELL: farland.js's squares, so that its woods keep their colours; WIDER: the mirror's view over the camera's
// Past PLAIN metres a tree is drawn by a shape with a third of the triangles (`far`, made in main.js): most of what the view
// holds is out there, and it pays for seeing farther (2026-12-24). Those are gathered by themselves, only every FAR_SLACK metres, as
// there are so many of them; which trees they are goes by where that was last done (`split`), so none is drawn twice or not at all.
const PLAIN = 230, FAR_SLACK = 40, FAR_TURN = 0.5;
const cellOf = v => Math.round((v + world.HALF) / CELL);

// A square's things in the order gathering wants them.
export const byCell = list => list.map(t => [cellOf(t[0]) * 4096 + cellOf(t[1]), t]).sort((a, b) => a[0] - b[0]).map(e => e[1]);

// sets: { kind, list, base, trunks, branches, crowns, bareAt, leafAt }: the last two are how many of the trees before each one have
// branches showing, and leaves (main.js `dress`). lights: whichever cast shadows.
// far: { kind: { trunks, branches, crowns } }, the shapes past PLAIN; a kind without goes on in its own.
export function createGather(scene, sets, lights, far = {}) {
  const pools = {}, cells = [];
  const pool = (kind, part, shape, material, casts) => {
    const m = new THREE.InstancedMesh(shape, material, 0);
    m.castShadow = casts;
    if (kind !== 'bushes' && part !== 'branches') m.layers.enable(MIRROR);
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    m.userData.shade = m.userData.all = 0; m.userData.kind = kind; m.userData.part = part;
    m.onBeforeShadow = () => { m.count = m.userData.shade; };
    m.onAfterShadow = () => { m.count = m.userData.all; };
    scene.add(m);
    return m;
  };
  for (const set of sets) {
    for (const part of ['trunks', 'branches', 'crowns']) {
      const from = set[part], key = set.kind + part;
      if (!from) continue;
      if (!pools[key]) pools[key] = pool(set.kind, part, from.geometry, from.material, set.kind !== 'bushes');
      if (far[set.kind]?.[part]) pools['far' + key] ??= pool(set.kind, part, far[set.kind][part], from.material, false);
    }
    for (let s = 0, e; s < set.list.length; s = e) {
      const i = cellOf(set.list[s][0]), j = cellOf(set.list[s][1]);
      let low = Infinity, high = -Infinity, out = 0;
      for (e = s; e < set.list.length && cellOf(set.list[e][0]) === i && cellOf(set.list[e][1]) === j; e++) {
        const b = set.base[e].elements, tall = Math.hypot(b[4], b[5], b[6]), wide = Math.hypot(b[0], b[1], b[2]);
        low = Math.min(low, b[13]); high = Math.max(high, b[13] + 11 * tall); out = Math.max(out, 3.6 * wide);   // the tallest and widest of the shapes, a palm's fronds
      }
      const flat = CELL * Math.SQRT1_2 + out;
      cells.push({ set, s, e, x: i * CELL - world.HALF, z: j * CELL - world.HALF, y: (low + high) / 2, flat, r: Math.hypot(flat, (high - low) / 2) });
    }
  }

  const v = new THREE.Vector3(), eye = new THREE.Vector3(), M = new THREE.Matrix4(), frustum = new THREE.Frustum();
  let stale = true, yaw0 = 0, wide0 = 0, reach0 = 0, corners0 = [], drawn = new Set();
  const out = { stale: true, yaw: 0, wide: 0, reach: 0, drawn: new Set() }, split = new THREE.Vector3(Infinity, 0, 0);   // the same for the far ones
  // How far round the view goes, either side of straight ahead: Infinity when it takes in straight up or down.
  const facing = camera => {
    camera.getWorldDirection(v);
    const l = Math.hypot(v.x, v.z), yaw = Math.atan2(v.x, v.z), fx = v.x / l, fz = v.z / l;
    if (!(l > 0.05)) return [0, Infinity];
    let wide = 0;
    for (const x of [-WIDER, WIDER]) for (const y of [-WIDER, WIDER]) {
      v.set(x, y, 0.5).applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld).sub(eye).normalize();
      const on = v.x * fx + v.z * fz;
      if (on < 0.1) return [yaw, Infinity];
      wide = Math.max(wide, Math.abs(Math.atan2(v.x * fz - v.z * fx, on)));
    }
    return [yaw, wide];
  };
  // The corners of what each light's shadows are drawn from, now.
  const shadowed = () => lights.filter(l => l.visible && l.castShadow).map(l => {
    l.shadow.updateMatrices(l);
    const cam = l.shadow.camera, at = [];
    for (let k = 0; k < 8; k++) at.push(...v.set(k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).toArray());
    return { cam, at };
  });
  const near = (a, b) => { for (let k = 0; k < a.length; k += 3) if (Math.hypot(a[k] - b[k], a[k + 1] - b[k + 1], a[k + 2] - b[k + 2]) > SLACK) return false; return true; };

  const isFar = c => !!far[c.set.kind] && Math.hypot(c.x - split.x, c.z - split.z) > PLAIN;
  // Whether a square is within R of the eye and no more than `wide` round from straight ahead.
  const inView = (c, R, yaw, wide, slack) => {
    const dx = c.x - eye.x, dz = c.z - eye.z, d = Math.hypot(dx, dz), r = c.flat + slack;
    if (d - r > R) return false;
    if (d > r && wide !== Infinity) { const a = Math.atan2(dx, dz) - yaw; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > wide + Math.asin(r / d)) return false; }
    return true;
  };
  const at = new THREE.Vector3(Infinity, 0, 0);
  return {
    pools,
    changed(set) { if (!set || drawn.has(set)) stale = true; if (!set || out.drawn.has(set)) out.stale = true; },   // this set's trees, or any of them
    // As a picture is about to be drawn, wherever the camera has been put by then.
    frame(camera) {
      eye.setFromMatrixPosition(camera.matrixWorld);
      const [yaw, wide] = facing(camera), lit = shadowed(), turned = Math.abs(Math.atan2(Math.sin(yaw - yaw0), Math.cos(yaw - yaw0)));
      const turnedOut = Math.abs(Math.atan2(Math.sin(yaw - out.yaw), Math.cos(yaw - out.yaw)));
      if (out.stale || !(Math.hypot(eye.x - split.x, eye.z - split.z) < FAR_SLACK) || (out.wide !== Infinity && turnedOut + wide > out.wide) || CULL.reach > out.reach || CULL.reach < out.reach - 150) {
        out.stale = false; stale = true; split.copy(eye); out.yaw = yaw; out.wide = wide + FAR_TURN; out.reach = CULL.reach + 60;
        if (out.wide > Math.PI) out.wide = Infinity;
        const some = cells.filter(c => isFar(c) && inView(c, (c.set.kind === 'bushes' ? Math.min(LOW, out.reach) : out.reach) + FAR_SLACK, yaw, out.wide, FAR_SLACK));
        out.drawn = new Set(some.map(c => c.set));
        for (const key in pools) if (key.startsWith('far')) fill(pools[key], [], some);
      }
      if (!stale && Math.hypot(eye.x - at.x, eye.z - at.z) < SLACK && (wide0 === Infinity || turned + wide <= wide0) && CULL.reach <= reach0 && CULL.reach > reach0 - 60
        && lit.length === corners0.length && lit.every((l, i) => near(l.at, corners0[i]))) return;
      stale = false; at.copy(eye); yaw0 = yaw; wide0 = wide + TURN; reach0 = CULL.reach + 15; corners0 = lit.map(l => l.at);
      if (wide0 > Math.PI) wide0 = Infinity;
      const shade = new Uint8Array(cells.length);
      for (const { cam } of lit) {
        frustum.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        cells.forEach((c, i) => {
          if (shade[i] || c.set.kind === 'bushes') return;
          for (const p of frustum.planes) if (p.normal.x * c.x + p.normal.y * c.y + p.normal.z * c.z + p.constant < -c.r - SLACK) return;
          shade[i] = 1;
        });
      }
      const first = [], rest = [];
      cells.forEach((c, i) => {
        if (isFar(c)) return;
        if (shade[i]) first.push(c); else if (inView(c, reach0, yaw, wide0, SLACK)) rest.push(c);
      });
      drawn = new Set([...first, ...rest].map(c => c.set));
      for (const key in pools) if (!key.startsWith('far')) fill(pools[key], first, rest);
    },
  };

  // Copies the runs of one shape into its mesh.
  function fill(m, first, rest) {
    const { kind, part } = m.userData;
    const runs = [];
    let n = 0, shade = 0;
    const take = c => {
      const { set } = c;
      if (set.kind !== kind) return;
      let { s, e } = c;
      if (part === 'branches') { s = set.bareAt[s]; e = set.bareAt[e]; }
      if (e === s || (part === 'crowns' && set.leafAt && set.leafAt[e] === set.leafAt[s])) return;   // nothing left on any of them
      runs.push(set[part], s, e); n += e - s;
    };
    first.forEach(take); shade = n; rest.forEach(take);
    if (n > m.instanceMatrix.count) {              // more room, and some to spare
      const room = Math.ceil(n * 1.3) + 64;
      m.dispose();                                 // lets go of what the old ones held on the graphics card
      m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(room * 16), 16).setUsage(THREE.DynamicDrawUsage);
      if (runs[0].instanceColor) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(room * 3), 3).setUsage(THREE.DynamicDrawUsage);
    }
    for (let k = 0, to = 0; k < runs.length; k += 3) {
      const from = runs[k], s = runs[k + 1], e = runs[k + 2];
      m.instanceMatrix.array.set(from.instanceMatrix.array.subarray(s * 16, e * 16), to * 16);
      if (m.instanceColor) m.instanceColor.array.set(from.instanceColor.array.subarray(s * 3, e * 3), to * 3);
      to += e - s;
    }
    m.count = m.userData.all = n; m.userData.shade = shade; m.visible = n > 0;
    for (const a of [m.instanceMatrix, m.instanceColor]) if (a && n) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
  }
}
