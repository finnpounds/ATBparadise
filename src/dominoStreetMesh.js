// Domino Street drawn, heard and touched (dominoStreet.js has the rules). Each line of dominoes (the street, the square) is one instanced mesh, one draw call
// however many: each domino has all fourteen pips on both faces, and the shader folds away those its two numbers don't want; from PLAIN metres off no pips are drawn. Only what is moving is written to. The hoses over the roads, their
// boxes and the bell's cord are a second mesh. Nobody is stopped by a domino: whoever goes into one knocks it over.
import * as THREE from 'three';
import { RUN, H, W, T, UP, FLAT, RISING, layRun, createRun } from './dominoStreet.js';
import { bakeFlat } from './partMesh.js';
import { corner } from './bells.js';

const PLAIN = 30, SEEN = 260;                                               // drawn from this far off its nearest one (a guess)
const PAINT = [0xf1ead6, 0xc9543f, 0xf1ead6, 0x8fa88a, 0xf1ead6, 0xd9a441, 0xf1ead6, 0x6f93a8, 0xf1ead6, 0xc78f86], BAND = 26;   // each stretch in its own street's paint, bone between
const PIPS = [[], [0], [1, 2], [1, 0, 2], [1, 2, 3, 4], [1, 2, 3, 4, 0], [1, 2, 3, 4, 5, 6]], SPOT = [[0, 0], [-1, 1], [1, -1], [1, 1], [-1, -1], [-1, 0], [1, 0]];

function shape() {                                              // a metre tall, its foot at y 0, its faces along z
  const pos = [], nor = [], col = [], bit = [], quad = (a, b, c, d, n, k, w) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); nor.push(...n); col.push(k, k, k); bit.push(w); } };
  const x = W / 2, z = T / 2;
  quad([-x, 0, z], [x, 0, z], [x, H, z], [-x, H, z], [0, 0, 1], 1, -1); quad([x, 0, -z], [-x, 0, -z], [-x, H, -z], [x, H, -z], [0, 0, -1], 1, -1);
  quad([x, 0, z], [x, 0, -z], [x, H, -z], [x, H, z], [1, 0, 0], 0.92, -1); quad([-x, 0, -z], [-x, 0, z], [-x, H, z], [-x, H, -z], [-1, 0, 0], 0.92, -1);
  quad([-x, H, z], [x, H, z], [x, H, -z], [-x, H, -z], [0, 1, 0], 1, -1); quad([-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [0, -1, 0], 0.8, -1);
  for (const f of [1, -1]) {
    const at = z + 0.004, put = (u, v, a, b, w) => quad([f * (u - a), v, f * at], [f * u, v - b, f * at], [f * (u + a), v, f * at], [f * u, v + b, f * at], [0, 0, f], 0.05, w);   // a pip is a square stood on its corner
    for (let half = 0; half < 2; half++) SPOT.forEach(([u, v], i) => put(u * 0.13, 0.25 + 0.5 * half + v * 0.14, 0.05, 0.05, half * 7 + i));
    quad([f * -0.2, 0.494, f * at], [f * 0.2, 0.494, f * at], [f * 0.2, 0.506, f * at], [f * -0.2, 0.506, f * at], [0, 0, f], 0.05, -1);
  }
  const g = new THREE.BufferGeometry();
  for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['bit', bit, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  return g;
}
function paint() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = function (s, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, r);                 // sky.js gives every material the light there
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bit;\nattribute float pips;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (bit > -0.5 && mod(floor(pips / exp2(bit) + 0.001), 2.0) < 0.5) transformed = vec3(0.0);');
  };
  m.customProgramCacheKey = () => 'domino-pips';
  return m;
}

export function createDominoStreet({ scene, paths, camera, sound, state, save, earn, height }) {
  if (!RUN) return null;
  const all = layRun(RUN, paths), run = createRun(all), N = all.length, O = new THREE.Object3D(), tint = new THREE.Color();
  O.rotation.order = 'YXZ';
  const pips = new Float32Array(N);
  let n = 3, seed = 11;                                        // the chain matches, end to end, as a proper line of dominoes does
  for (let i = 0; i < N; i++) { seed = seed * 16807 % 2147483647; const m = seed % 7; pips[i] = [n, m].reduce((s, v, half) => s + PIPS[v].reduce((q, p) => q + 2 ** (half * 7 + p), 0), 0); n = m; }
  const mat = paint(), rows = RUN.lines.map((_, line) => {      // each line its own mesh: { mesh, from (its first one), n, near (metres off) }
    const from = all.findIndex(q => q.line === line), n = all.filter(q => q.line === line).length, geo = shape(), mesh = new THREE.InstancedMesh(geo, mat, n), row = { mesh, from, n, near: 0 };
    geo.setAttribute('pips', new THREE.InstancedBufferAttribute(pips.slice(from, from + n), 1));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.castShadow = mesh.receiveShadow = true;
    mesh.onBeforeShadow = () => geo.setDrawRange(0, 36); mesh.onAfterShadow = mesh.onBeforeRender = () => geo.setDrawRange(0, row.near < PLAIN ? Infinity : 36);   // the pips throw no shadow
    return row;
  }), rowOf = i => rows[all[i].line];
  const put = i => {
    const q = all[i], d = run.dir[i], a = run.lean(i), flat = run.st[i] === FLAT || run.st[i] === RISING, off = flat ? -0.75 * a / (Math.PI / 2) : 0, foot = d * T / 2 * q.h, up = Math.sin(a), out = 1 - Math.cos(a);
    // It tips over the bottom edge on the side it falls to; one of the missing lies on its back, a step to the side, face to the sky.
    const s = Math.sin(q.yaw), c = Math.cos(q.yaw), along = foot * out;
    O.position.set(q.x + s * along + c * off, q.y + Math.abs(foot) * up, q.z + c * along - s * off); O.rotation.set(d * a, q.yaw + (flat ? 0.5 * a : 0), 0); O.scale.setScalar(q.h); O.updateMatrix();
    const r = rowOf(i); r.mesh.setMatrixAt(i - r.from, O.matrix);
  };
  for (let i = 0; i < N; i++) rowOf(i).mesh.setColorAt(i - rowOf(i).from, tint.setHex(all[i].h > H ? 0xf1ead6 : PAINT[Math.floor(i / BAND) % PAINT.length]));
  // Instances a to b of a row have been written. (What was written while it was out of view is still to be sent: three.js forgets a range once it has.)
  const wrote = (row, a, b) => { const buf = row.mesh.instanceMatrix, w = buf.updateRanges[0]; if (w) { a = Math.min(a, w.start / 16); b = Math.max(b, (w.start + w.count) / 16 - 1); } buf.clearUpdateRanges(); buf.addUpdateRange(a * 16, (b - a + 1) * 16); buf.needsUpdate = true; };
  const redraw = () => { for (let i = 0; i < N; i++) put(i); for (const r of rows) wrote(r, 0, r.n - 1); };
  redraw(); for (const r of rows) { r.mesh.computeBoundingSphere(); r.mesh.boundingSphere.radius += 3; }

  // The hoses, a box at each end, and the cord from the last one up to the belfry.
  const bits = new THREE.Group(), box = (x, y, z, w, h, d, yaw, color, tip = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.rotation.set(tip, yaw, 0, 'YXZ'); bits.add(m); };
  const ends = []; for (let i = 0; i < N; i++) if (i === N - 1 || all[i + 1].line !== all[i].line) ends.push([all[i], all[i + 1] ?? { x: RUN.foot[0], z: RUN.foot[1], y: height(...RUN.foot), h: H }]);
  for (const [a, b] of ends) {
    const x0 = a.x + Math.sin(a.yaw) * (a.h * 0.8), z0 = a.z + Math.cos(a.yaw) * (a.h * 0.8), D = Math.hypot(b.x - x0, b.z - z0), yaw = Math.atan2(b.x - x0, b.z - z0), k = Math.ceil(D / 0.8);
    for (let i = 0; i < k; i++) { const u = (i + 0.5) / k, x = x0 + (b.x - x0) * u, z = z0 + (b.z - z0) * u; box(x, height(x, z) + 0.02, z, 0.07, 0.04, D / k + 0.02, yaw, 0x22242a); }
    box(x0, height(x0, z0) + 0.05, z0, 0.5, 0.1, 0.22, a.yaw, 0xc9543f);
    if (b !== all[N - 1] && b.line !== undefined) { const x = b.x - Math.sin(b.yaw) * 0.42, z = b.z - Math.cos(b.yaw) * 0.42; box(x, height(x, z) + 0.2, z, 0.3, 0.4, 0.26, b.yaw, 0xc9543f); }
  }
  { const [x, z] = RUN.foot, B = RUN.bell, y = height(x, z), dx = B.x - x, dz = B.z - z, up = B.up - 0.9, L = Math.hypot(dx, dz, up); box(x, y + 0.45, z, 0.3, 0.9, 0.3, 0, 0xc9543f);
    box(x + dx / 2, y + 0.9 + up / 2, z + dz / 2, 0.035, 0.035, L, Math.atan2(dx, dz), 0xd9cfae, -Math.atan2(up, Math.hypot(dx, dz))); }
  const fixed = bakeFlat(bits), root = new THREE.Group(); fixed.traverse(o => { o.castShadow = false; }); root.add(...rows.map(r => r.mesh), fixed); scene.add(root);

  const heard = (x, z) => { const e = camera.matrixWorld.elements, dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz) || 1; return [Math.max(-0.85, Math.min(0.85, (dx * e[0] + dz * e[2]) / d)), d]; };
  const later = [];                                            // what the town answers with: [seconds from now, what]
  let was = null, on = true;
  const api = {
    run, rows, root,
    // A scene has the street (main.js, every frame of it): not there. And show(false) for a stretch the player rides that is not the game: the real world.
    away() { root.visible = false; was = null; },
    show(yes) { on = yes; root.visible = yes; if (!yes) { later.length = 0; run.reset(3); } },
    // A disc, a stone or a BB on its way from one place to another, [x, y, z] each.
    flew(a, b) { if (on && b[1] - height(b[0], b[2]) < H + 0.1) return run.push(a[0], a[2], b[0], b[2], 0.1); return -1; },
    offer(x, z) { const i = on ? run.lying(x, z) : -1; return i < 0 ? null : { label: 'stand the domino up', say: 'stands it up', go: () => { run.stand(i); sound.domino(...heard(all[i].x, all[i].z), 1); } }; },
    // you: { x, z, riding }, every frame.
    frame(dt, you) {
      if (!on) return;
      if (was && Math.hypot(you.x - was.x, you.z - was.z) < 3) run.push(was.x, was.z, you.x, you.z, you.riding ? 0.3 : 0.25);
      was = { x: you.x, z: you.z };
      const now = [...run.moving], did = run.step(dt, you.x, you.z), all0 = run.fresh;
      let clicks = 0;
      for (const e of did) {
        if (e.kind === 'click' || e.kind === 'push' || e.kind === 'up') { const q = all[e.i], [pan, d] = heard(q.x, q.z); if (d < 80 && clicks++ < 3) sound.domino(pan, d, q.h); }
        else if (e.kind === 'strip') { const q = all[e.i], [pan, d] = heard(q.x, q.z); sound.domino(pan, d, 2.5); }
        else if (e.kind === 'bell') {
          later.push([0, 'bell'], [2.1, 'bell'], [4.2, 'bell']);
          for (let k = 0; k < (e.whole ? 9 : 3); k++) later.push([5.6 + k * 0.45 + Math.random() * 0.5, 'answer']);   // and every bike bell in town
          if (e.whole) { const s = state.dominoStreet ??= { n: 0 }; if (!s.n++) earn(25, `Domino Street, all ${N} of them.`); save(); }
        }
      }
      if (all0) redraw();
      else {
        const list = new Set([...now, ...run.moving, ...did.filter(e => e.kind === 'up' || e.kind === 'down').map(e => e.i)]);
        for (const r of rows) { let a = r.n, b = -1; for (const i of list) if (rowOf(i) === r) { put(i); a = Math.min(a, i - r.from); b = Math.max(b, i - r.from); } if (b >= 0) wrote(r, a, b); }
      }
      for (const l of [...later]) if ((l[0] -= dt) <= 0) {
        later.splice(later.indexOf(l), 1);
        if (l[1] === 'bell') sound.townBell(...heard(RUN.bell.x, RUN.bell.z));
        else { const at = corner(you.x, you.z); if (at) sound.farBell(1800 + Math.random() * 1100, ...heard(at.x, at.z)); }
      }
      root.visible = true;
      const { x, z } = camera.position;
      for (const r of rows) { let m = Infinity; for (let i = r.from; i < r.from + r.n; i++) m = Math.min(m, (all[i].x - x) ** 2 + (all[i].z - z) ** 2); r.near = Math.sqrt(m); r.mesh.visible = r.near < SEEN; }
      fixed.visible = rows.some(r => r.near < 120);
    },
  };
  return api;
}
