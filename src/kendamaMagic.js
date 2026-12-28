// What the kendama's small tree unlocks (Finn, 2026-12-28: "for kendama no moshikame. more skills even. cool abilities"; thingtrees.js), drawn and timed.
// None of it changes what catches: kendama.js never hears of it, so a line or a best is worth the same with it on. Never in a game with friends.
//   comet   the ball leaves a tail of light, through the colors
//   moons   a little moon round the ball for each move in the line, eight at most
//   sparks  a catch throws sparks, more of them the longer the line
//   ghosts  three faint ones follow, each a little later than the last, through every flip
//   sky     a line of five or more put down sets off little fireworks out in front of you, low enough to see over your hands, one for each move, twelve at most
//   fire    the ball burns, once a line has three moves in it, brighter the longer it runs (the flaming steed's flames, made small)
//   moon    moon gravity: what is up hangs there (pace; the hands stay quick), as the glowcap does but clear-eyed
import * as THREE from 'three';
import { createSteedFire } from './steedfire.js';
const N = 30, MOONS = 8, HANGS = 0.55, EVERY = 1 / 90;      // points in the tail; how much of its pace the ball keeps in the air (a guess); s between points

const SPARKS = 72, LATE = [0.07, 0.14, 0.21], SHELLS = 12, BITS = 40;       // sparks at once; s behind you each ghost is; fireworks, and the pieces of one (guesses)

export function createKendamaMagic(scene, camera) {
  const dot = (n, r) => { const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(r), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), n); m.frustumCulled = false; m.visible = false; m.userData.noMirror = true; scene.add(m); return m; };
  const sparks = dot(SPARKS, 0.0032), sky = dot(SHELLS * BITS, 0.024), live = [], shells = [], zero = new THREE.Matrix4().makeScale(0, 0, 0); let ghosts = null, past = [];
  const ghostOf = (g, i) => { const c = g.clone(true); c.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.52 + 0.12 * i, 0.8, 0.7), transparent: true, opacity: 0.3 - 0.08 * i, depthWrite: false, fog: false }); o.castShadow = false; } }); c.visible = false; c.userData.noMirror = true; scene.add(c); return c; };
  function sparksOn(dt) {
    for (const q of live) { q.t += dt; q.v.y -= 3.2 * dt; q.p.addScaledVector(q.v, dt); }
    while (live.length && live[0].t > 0.6) live.shift();
    sparks.visible = live.length > 0; if (!sparks.visible) return;
    for (let i = 0; i < SPARKS; i++) { const q = live[i]; if (!q) { sparks.setMatrixAt(i, zero); continue; } const k = 1 - q.t / 0.6; sparks.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(q.p)); sparks.setColorAt(i, c.setHSL(q.h, 1, 0.6)); }
    sparks.instanceMatrix.needsUpdate = true; if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
  }
  function skyOn(dt) {
    while (shells.length && shells[0].t > 2.4) shells.shift();
    sky.visible = shells.length > 0; if (!sky.visible) return;
    for (let j = 0; j < SHELLS; j++) {
      const s = shells[j]; if (s) s.t += dt;
      for (let i = 0; i < BITS; i++) {
        const n = j * BITS + i; if (!s || s.t < 0) { sky.setMatrixAt(n, zero); continue; }
        if (s.t < 0.5) { const k = i < 6 ? 1 - i * 0.15 : 0, u = Math.max(0, s.t / 0.5 - i * 0.03); sky.setMatrixAt(n, m4.makeScale(k, k, k).setPosition(s.x, s.y - s.up * (1 - u) ** 2, s.z)); sky.setColorAt(n, c.setHSL(0.12, 0.9, 0.8)); continue; }
        const a = s.t - 0.5, y = 1 - 2 * (i + 0.5) / BITS, w = Math.sqrt(1 - y * y), b = i * 2.39996, r = s.r * (1 - Math.exp(-3.2 * a)), k = Math.max(0, 1 - a / 1.9) * 1.6;
        sky.setMatrixAt(n, m4.makeScale(k, k, k).setPosition(s.x + Math.cos(b) * w * r, s.y + y * r - 0.25 * a * a, s.z + Math.sin(b) * w * r)); sky.setColorAt(n, c.setHSL(s.h, 1, 0.56 + 0.2 * Math.max(0, 1 - 2 * a)));
      }
    }
    sky.instanceMatrix.needsUpdate = true; if (sky.instanceColor) sky.instanceColor.needsUpdate = true;
  }
  const pos = new Float32Array(N * 6), col = new Float32Array(N * 8), idx = [];
  for (let i = 0; i < N - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx);
  const tail = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const moons = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0065, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), MOONS);
  for (const m of [tail, moons]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 7; m.userData.noMirror = true; scene.add(m); }
  const pts = [], d = new THREE.Vector3(), e = new THREE.Vector3(), side = new THREE.Vector3(), c = new THREE.Color(), m4 = new THREE.Matrix4();
  let fire = null, burn = 0, hue = 0.55, since = 0, t = 0, slow = 1, up = 0;
  return {
    pace(dt, flying, on) { slow += ((on && flying ? HANGS : 1) - slow) * Math.min(1, 9 * dt); return slow; },
    // A catch at p, that many moves into the line.
    caught(p, line) { for (let i = 0, n = Math.min(26, 8 + 2 * line); i < n; i++) { const a = Math.random() * 6.283, v = 0.25 + Math.random() * 0.5; live.push({ p: p.clone(), v: new THREE.Vector3(Math.cos(a) * v, 0.35 + Math.random() * 0.7, Math.sin(a) * v), t: Math.random() * 0.15, h: (hue + 0.08 * Math.random()) % 1 }); } if (live.length > SPARKS) live.splice(0, live.length - SPARKS); hue = (hue + 0.07) % 1; },
    // A line put down: over the ground at `from`, the way you face. bang(i): each as it opens.
    party(from, facing, moves) { shells.length = 0; const n = Math.min(SHELLS, moves); for (let i = 0; i < n; i++) { const a = facing + (Math.random() - 0.5) * 0.65, d = 4 + Math.random() * 3.5, up = 0.35 + Math.random() * 0.8; shells.push({ x: from.x + Math.sin(a) * d, z: from.z + Math.cos(a) * d, y: from.y + 0.1 + up, up, r: 0.55 + 0.35 * Math.random(), h: (hue + i * 0.13) % 1, t: -0.24 * i }); } return n; },
    // The ghosts of what is in your hand and in the air: ken and ball as they were a moment ago.
    ghost(dt, ken, ball, flying, on) {
      if (!on) { past.length = 0; for (const g of ghosts ?? []) g[0].visible = g[1].visible = false; return; }
      ghosts ??= LATE.map((_, i) => [ghostOf(ken, i), ghostOf(ball, i)]);
      for (const q of past) q.t += dt;
      past.unshift({ t: 0, f: flying, at: [ken.position.clone(), ball.position.clone()], q: [ken.quaternion.clone(), ball.quaternion.clone()] }); while (past.length && past.at(-1).t > LATE[2] + 0.1) past.pop();
      ghosts.forEach((g, i) => { const q = past.find(o => o.t >= LATE[i]); g.forEach((m, j) => { const now = j ? ball : ken; m.visible = !!q && (q.f || flying) && (q.at[j].distanceTo(now.position) > 0.012 || Math.abs(q.q[j].dot(now.quaternion)) < 0.985); if (m.visible) { m.position.copy(q.at[j]); m.quaternion.copy(q.q[j]); m.scale.copy(now.scale); } }); });
    },
    // at: the ball; flying; line: moves in the line so far; on: { comet, moons }.
    frame(dt, at, flying, line, on) {
      t += dt; since += dt; sparksOn(dt); skyOn(dt);
      if (on.fire && line >= 3) { fire ??= createSteedFire(scene, 'kenfire'); const n = 60 + 14 * Math.min(8, line); for (burn += dt * n; burn > 1; burn -= 1) { const a = Math.random() * 6.283; fire.put({ x: at.x + Math.cos(a) * 0.02, y: at.y - 0.012 + 0.02 * Math.random(), z: at.z + Math.sin(a) * 0.02, vy: 0.1 + 0.1 * Math.random(), T: 0.16 + 0.16 * Math.random(), big: 0.07 + 0.05 * Math.random() + 0.004 * Math.min(8, line) }); } }
      fire?.frame(dt);
      if (on.comet && flying && since >= EVERY) { since = 0; hue = (hue + 0.006) % 1; pts.unshift({ p: at.clone(), h: hue, t: 0 }); if (pts.length > N) pts.pop(); }
      for (const q of pts) q.t += dt;
      while (pts.length && pts.at(-1).t > 0.45) pts.pop();
      tail.visible = pts.length > 2;
      if (tail.visible) {
        for (let i = 0; i < N; i++) {
          const q = pts[Math.min(i, pts.length - 1)], a = pts[Math.min(i + 1, pts.length - 1)].p, b = pts[Math.max(0, Math.min(i, pts.length - 1) - 1)].p, k = Math.max(0, 1 - q.t / 0.45) * (1 - i / N);
          side.crossVectors(d.subVectors(b, a), e.subVectors(camera.position, q.p)); if (side.lengthSq() > 1e-12) side.setLength(0.024 * k);
          c.setHSL(q.h, 0.95, 0.62);
          for (const [s, o] of [[1, 0], [-1, 1]]) { const j = i * 6 + o * 3, n = i * 8 + o * 4; pos[j] = q.p.x + s * side.x; pos[j + 1] = q.p.y + s * side.y; pos[j + 2] = q.p.z + s * side.z; col[n] = c.r; col[n + 1] = c.g; col[n + 2] = c.b; col[n + 3] = 0.85 * k; }
        }
        geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      }
      up += ((on.moons ? Math.min(MOONS, line) : 0) - up) * Math.min(1, 6 * dt);
      moons.visible = up > 0.05;
      if (moons.visible) {
        for (let i = 0; i < MOONS; i++) {
          const k = Math.max(0, Math.min(1, up - i + 0.05)), a = t * (2.6 - 0.12 * i) + i * 2.4, tip = 0.5 * Math.sin(i * 1.7), r = 0.062 + 0.006 * (i % 3);
          m4.makeScale(k, k, k).setPosition(at.x + Math.cos(a) * r, at.y + Math.sin(a + i) * r * tip, at.z + Math.sin(a) * r); moons.setMatrixAt(i, m4); moons.setColorAt(i, c.setHSL((0.55 + i * 0.11) % 1, 0.7, 0.75));
        }
        moons.instanceMatrix.needsUpdate = true; if (moons.instanceColor) moons.instanceColor.needsUpdate = true;
      }
    },
    clear() { fire?.frame(99); pts.length = 0; up = 0; slow = 1; live.length = shells.length = past.length = 0; tail.visible = moons.visible = sparks.visible = sky.visible = false; for (const g of ghosts ?? []) g[0].visible = g[1].visible = false; },
  };
}
