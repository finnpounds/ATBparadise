// How trail work looks (rules in trailwork.js, places in world.js): deadfall across the trail (a grey dead trunk, its
// root plate on end one side, bare branches the other), sawn out once cleared (the ends rolled aside, rounds stood by
// the trail); a mud hole's armour of flat stones, laid as the work goes on; a jump's spot flagged with two stakes.
import * as THREE from 'three';
import { DRAWS } from './drawbridges.js';
import { DEADFALL, MUD, DIGS, BERM_SPOTS, ROLL_SPOTS, CROSSINGS, height, HALF } from './world.js';
import { JOBS, isDone } from './trailwork.js';
import { LIMBS } from './ownTrail.js';
import { createOwnTrailMesh } from './ownTrailMesh.js';

export function createTrailWorkMesh({ scene, state, retile, crossings }) {
  const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const bark = flat(0x76695b), roots = flat(0x5a4530), cut = flat(0xd9b98a), stakeMat = flat(0x9a7a52), tape = flat(0xff7a1a);
  const piece = (from, to, r, mat, parent) => {   // a cylinder between two points
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, len, 7), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // ---- Deadfall ----
  const falls = DEADFALL.map(d => {
    const g = new THREE.Group(), sx = Math.sin(d.angle), sz = Math.cos(d.angle);
    const at = u => { const x = d.x + sx * u, z = d.z + sz * u; return [x, height(x, z) + 0.3, z]; };   // u: metres along the trunk from the trail
    const { lo, hi } = d, [a, b] = d.cut;
    const left = piece(at(lo), at(a), 0.24, bark, g), mid = piece(at(a), at(b), 0.23, bark, g), right = piece(at(b), at(hi), 0.21, bark, g);
    // The root plate, on end at the thick end, and bare branches at the thin end.
    const [rx, ry, rz] = at(lo - 0.1), plate = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.75, 0.3, 8), roots);
    plate.position.set(rx, ry + 0.25, rz);
    plate.rotation.set(Math.PI / 2, 0, 0); plate.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), d.angle);
    plate.castShadow = true;
    g.add(plate);
    for (let k = 0; k < 6; k++) {
      const u = hi - 0.8 - k * 0.5, [x, y, z] = at(u), spread = (k % 2 ? 1 : -1) * (0.6 + k * 0.15), up = 0.3 + (k % 3) * 0.35;
      piece([x, y, z], [x + sx * 1.1 + sz * spread, y + up, z + sz * 1.1 - sx * spread], 0.05, bark, g);
    }
    // Once sawn: fresh faces on the ends left, and the rounds cut out stood up by the trail.
    const done = new THREE.Group();
    for (const [u, toward] of [[a, -1], [b, 1]]) {
      const [x, y, z] = at(u), face = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 10), cut);
      face.position.set(x, y, z);
      face.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(sx * toward, 0, sz * toward));
      done.add(face);
    }
    const ax = Math.sin(d.along), az = Math.cos(d.along);
    for (let k = 0; k < 3; k++) {
      const u = a - 0.5 - k * 0.55, x = d.x + sx * u + ax * 0.9, z = d.z + sz * u + az * 0.9, y = height(x, z);
      const round = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.45, 8), bark);
      round.position.set(x, y + 0.22, z);
      round.castShadow = true;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 8), cut);
      top.position.set(x, y + 0.455, z);
      done.add(round, top);
    }
    g.add(done);
    scene.add(g);
    return { mid, done };
  });

  // ---- Mud holes: the stones, one to each half-metre of the trail's tread, hidden until laid ----
  const N = 4 * HALF, spots = MUD.map(m => m.cells.filter(([, was]) => was).map(([c]) => [(c % N) / 2 - HALF + 0.25, Math.floor(c / N) / 2 - HALF + 0.25]));
  const total = spots.reduce((n, s) => n + s.length, 0);
  const stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.26, 0), flat(0xffffff), Math.max(1, total));
  stones.castShadow = true; stones.receiveShadow = true; stones.frustumCulled = false;
  const first = [], m4 = new THREE.Object3D(), grey = new THREE.Color();
  let n = 0;
  spots.forEach((s, i) => { first[i] = n; s.forEach(([x, z], k) => { grey.setHSL(0.08, 0.06, 0.42 + 0.18 * ((k * 7919 + i * 31) % 17) / 17); stones.setColorAt(n++, grey); }); });
  // Lays the first share of a mud hole's stones (0 to 1); the rest are hidden.
  function lay(i, share) {
    spots[i].forEach(([x, z], k) => {
      const shown = k < Math.round(share * spots[i].length);
      m4.position.set(x, height(x, z) + 0.02, z);
      m4.rotation.set(0, (k * 2.4) % 6.28, 0);
      m4.scale.set(shown ? 1 : 0, shown ? 0.28 : 0, shown ? 1 : 0);
      m4.updateMatrix();
      stones.setMatrixAt(first[i] + k, m4.matrix);
    });
    stones.instanceMatrix.needsUpdate = true;
    laid[i] = share > 0;
    stones.visible = laid.includes(true);   // with no hole armoured there is nothing to draw: it was 150,000 triangles of nothing a frame, twice with the shadows
  }
  const laid = [];
  stones.visible = false;
  scene.add(stones);

  // ---- Jump spots: a stake with orange tape at the lip and at the landing ----
  const staked = spots => {
    const g = new THREE.Group();
    for (const [x, z] of spots) {
      const y = height(x, z);
      const stake = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), stakeMat);
      stake.position.set(x, y + 0.5, z);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.06), tape);
      ribbon.position.set(x + 0.04, y + 0.82, z);
      ribbon.rotation.z = 0.25;
      g.add(stake, ribbon);
    }
    scene.add(g);
    return g;
  };
  const flags = DIGS.map(d => {
    const fx = Math.sin(d.angle), fz = Math.cos(d.angle), sx = fz, sz = -fx;
    return staked([[-d.len * 0.2, 1.9], [d.len * 0.35, -1.9]].map(([u, v]) => [d.x + fx * u + sx * v, d.z + fz * u + sz * v]));
  });
  // A bend flagged for a berm: three stakes round its outside. A straight flagged for rollers: one where each will go.
  const bermFlags = BERM_SPOTS.map(d => staked([1, 3, 5].map(k => {
    const [x, z] = d.pts[k], [ax, az] = d.pts[k - 1], [bx, bz] = d.pts[k + 1], L = Math.hypot(bx - ax, bz - az) || 1;
    return [x - (bz - az) / L * d.side * 2.2, z + (bx - ax) / L * d.side * 2.2];
  })));
  const rollFlags = ROLL_SPOTS.map(d => staked([-d.gap, 0, d.gap].map((u, k) => {
    const fx = Math.sin(d.angle), fz = Math.cos(d.angle), v = k % 2 ? -1.9 : 1.9;
    return [d.x + fx * u + fz * v, d.z + fz * u - fx * v];
  })));

  const own = createOwnTrailMesh({ scene, state, height, cut: i => isDone(state, 'limb', i) });    // your signs, and the branches
  // Shows each job as the save has it.
  function show(kind, i) {
    const done = isDone(state, kind, i);
    if (kind === 'deadfall') { falls[i].mid.visible = !done; falls[i].done.visible = done; }
    if (kind === 'mud') lay(i, done ? 1 : 0);
    if (kind === 'dig') flags[i].visible = !done;
    if (kind === 'berm') bermFlags[i].visible = !done;
    if (kind === 'rollers') rollFlags[i].visible = !done;
  }
  DEADFALL.forEach((d, i) => show('deadfall', i));
  MUD.forEach((m, i) => show('mud', i));
  DIGS.forEach((d, i) => show('dig', i));
  BERM_SPOTS.forEach((d, i) => show('berm', i));
  ROLL_SPOTS.forEach((d, i) => show('rollers', i));

  return {
    own, retile,
    // A job's progress while it is worked (0 to 1): the stones, or a bridge's planks, go down one by one.
    progress(job, share) { if (job.kind === 'mud') lay(job.i, share); if (job.kind === 'bridge') crossings.show(job.i, Math.min(0.99, share)); },   // (its last boards come away at the end)
    // A job finished (trailwork.js finishJob has changed the world): show it, and rebuild the ground it changed.
    finished(job) {
      if (job.kind === 'bridge') { crossings.show(job.i, 1); return; }
      if (job.kind === 'limb') { own.limb(job.i); return; }
      if (job.kind === 'draw') return;   // drawbridgeMesh.js shows it move
      show(job.kind, job.i);
      if (job.kind !== 'deadfall') retile(...job.at, job.kind === 'dig' ? DIGS[job.i].len : job.kind === 'berm' || job.kind === 'rollers' ? 16 : MUD[job.i].r);
    },
    // Jobs not yet done, for both maps. Mud holes are only dots, there are so many.
    marks(full) {
      const out = [];
      if (full && state.tools?.loppers) LIMBS.forEach((l, i) => { if (!isDone(state, 'limb', i)) out.push({ x: l.x, z: l.z, color: '#4d7c3a', kind: 'work', label: `A branch over ${l.trail}: cut it back (+${JOBS.limb.pay})` }); });
      DEADFALL.forEach((d, i) => { if (!isDone(state, 'deadfall', i)) out.push({ x: d.x, z: d.z, color: '#78716c', icon: JOBS.deadfall.icon, kind: 'work', label: full && `Deadfall across ${d.trail || 'the trail'}: saw it out (+${JOBS.deadfall.pay} caps)` }); });
      DIGS.forEach((d, i) => { if (!isDone(state, 'dig', i)) out.push({ x: d.x, z: d.z, color: '#ea580c', icon: JOBS.dig.icon, kind: 'work', label: full && `Flagged for a jump on ${d.trail || 'the trail'}: dig it (+${JOBS.dig.pay} caps)` }); });
      BERM_SPOTS.forEach((d, i) => { if (!isDone(state, 'berm', i)) out.push({ x: d.x, z: d.z, color: '#ea580c', icon: JOBS.berm.icon, kind: 'work', label: full && `Flagged for a berm on ${d.trail || 'the trail'}: build it (+${JOBS.berm.pay} caps)` }); });
      ROLL_SPOTS.forEach((d, i) => { if (!isDone(state, 'rollers', i)) out.push({ x: d.x, z: d.z, color: '#ea580c', icon: JOBS.rollers.icon, kind: 'work', label: full && `Flagged for rollers on ${d.trail || 'the trail'}: dig them (+${JOBS.rollers.pay} caps)` }); });
      DRAWS.forEach((D, i) => { if (D.stuck && !D.id) out.push({ x: D.x, z: D.z, color: '#b45309', icon: JOBS.draw.icon, kind: 'work', label: full && `${D.name}, stuck ${D.stuck === 'open' ? 'open: no way over it' : 'shut: no way through for the boats'}. Free it from either side (+${JOBS.draw.pay})` }); });
      CROSSINGS.forEach((c, i) => { if (c.broken && !c.order && !isDone(state, 'bridge', i)) out.push({ x: c.x, z: c.z, color: '#b45309', icon: JOBS.bridge.icon, kind: 'work', label: full && `${c.name}, broken: mend it from either side (+${JOBS.bridge.pay})` }); });
      MUD.forEach((m, i) => { if (!isDone(state, 'mud', i)) out.push({ x: m.x, z: m.z, color: '#6b4f33', kind: 'work', label: full && 'Mud hole: armour it with stone' }); });
      return out;
    },
  };
}
