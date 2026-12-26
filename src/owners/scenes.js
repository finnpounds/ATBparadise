// What the later chapters of Seven Owners share to set a scene (chapter one has its own): the bike as its owner had it by then, leaned, laid down or turned
// over; somebody's own eyes and hand; words along a way; a way that goes straight over a log; things flung off a wheel. rider: { who, month, bikes }.
import * as THREE from 'three';
import { mark } from './marks.js';
import { createArm } from '../second/props.js';
import { buildBike, fuse } from '../bikeMesh.js';

export function scenes(D, { who, bikes, month }) {
  const { S, V, lerp, ease, height, b, clock, off, scene, sound } = D, auto = b.auto, box = new THREE.Box3();
  const K = {
    // The bike as it is by then, and the hour. Every step stands on its own.
    set(bike, marks, hour, { sky = 'fair', wind = 4, at = month } = {}) { b.auto = auto; D.dress(bikes[bike], { who, mark: marks.length ? g => mark(g, marks) : null }); D.host.month(at); clock(hour); D.sky(sky, { wind }); },
    // Where nobody is on it: where its wheels stand, which way it points, how far over it is (+ to its left).
    lean(p, heading, roll, up = 0) { D.show('stand'); b.x = p.x; b.z = p.z; b.heading = heading; b.vx = b.vz = 0; b.y = height(p.x, p.z); D.pose(false, 0.02); const g = D.bare; g.rotation.order = 'YXZ'; g.position.set(p.x, height(p.x, p.z) + up, p.z); g.rotation.set(0, heading, roll); g.updateMatrixWorld(true); return g; },
    // Upside down on its saddle and bars. y: what it stands on.
    over(p, heading, y = height(p.x, p.z)) { const g = K.lean(p, heading, 0); g.rotation.set(0, heading, Math.PI); g.position.y = 0; g.updateMatrixWorld(true); g.position.y = y - box.setFromObject(g).min.y; g.updateMatrixWorld(true); return g; },
    // Somebody else's, dropped where they got off it. flat: on its side, else leaned.
    left(parts, x, z, heading, roll = 1.36) { const g = fuse(buildBike(parts, { lite: true, rider: false }), true); g.rotation.order = 'YXZ'; const e = 0.5, s = Math.sin(heading), c = Math.cos(heading); g.position.set(x, height(x, z) + (Math.abs(roll) > 1 ? 0.06 : 0), z); g.rotation.set(-Math.atan2(height(x + s * e, z + c * e) - height(x - s * e, z - c * e), 2 * e), heading, roll); return S.add(g); },
    hand(sleeve) { const a = createArm(scene, sleeve ? { s: -1, sleeve } : { s: -1, bare: true }); S.add(a.root); a.root.traverse(o => { o.frustumCulled = false; }); a.hide(); return a; },
    eyes: (E, slow = 0.6) => S.par((function* () { while (!E.shut) { const dt = yield; if (E.shut) return; if (!E.still) E.aim(dt, slow); E.see(); } })()),   // until E.shut
    quiet() { D.show('none'); D.near(false); },
    // Words now and then along a way, each once: [how far along (0 to 1), words].
    along: list => { let n = 0; return k => { if (n < list.length && k >= list[n][0]) S.say(list[n++][1]); }; },
    // A way clear of trees that goes straight over what is meant to be gone over: rideTo({ clear: false }) with it.
    straight(route, logs) { const way = D.sawn(D.spread(route)), out = D.clear(way); return out.map((q, i) => { const d = Math.min(...logs.map(l => Math.hypot(way[i][0] - l[0], way[i][1] - l[1]))), k = ease((d - 6) / 6); return [lerp(way[i][0], q[0], k), lerp(way[i][1], q[1], k)]; }); },
    // How far along a way a place is, 0 to 1, and which way the way goes there.
    where(way, x, z) { let n = 0; way.forEach((q, i) => { if (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(way[n][0] - x, way[n][1] - z)) n = i; }); const a = way[Math.max(0, n - 1)], c = way[Math.min(way.length - 1, n + 1)]; return { n, k: n / way.length, x: way[n][0], z: way[n][1], face: D.toward(...a, ...c) }; },
    // Drops of something flung up from a place, and gone in a second.
    fling(at, { n = 22, color = 0x5a4632, up = 2.2, out = 1.4, size = 0.022, vx = 0, vz = 0 } = {}) {
      const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 0), new THREE.MeshLambertMaterial({ color }), n), M = new THREE.Matrix4(), p = [], y0 = at.y; m.frustumCulled = false; S.add(m);
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = out * (0.3 + Math.random()); p.push([at.x, at.y, at.z, Math.cos(a) * v + vx * Math.random(), up * (0.4 + Math.random()), Math.sin(a) * v + vz * Math.random()]); }
      S.par((function* () { for (let t = 0; t < 1.1;) { const dt = yield; t += dt; p.forEach((q, i) => { q[4] -= 9.81 * dt; q[0] += q[3] * dt; q[1] += q[4] * dt; q[2] += q[5] * dt; M.makeTranslation(q[0], q[1] < y0 - 0.2 ? -99 : q[1], q[2]); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; } S.drop(m); m.dispose(); })());
    },
    // The lamp on the bars of g, lighting what is ahead: on(g), and k, 0 to 1. A spot of its own, because the game's belongs to the game's own bike.
    torch({ color = 0xffd08c, lens = [0xffe2ae, 0xffc873], power = 46 } = {}) {
      const spot = new THREE.SpotLight(color, 0, 34, 0.3, 0.75, 1.15), from = V(0, 0, 0), to = V(0, 0, 0); let on = null; S.add(spot); S.add(spot.target);
      const L = { spot, k: 0, on(g) { on = g; }, step() { const e = on?.userData.beam; if (!e) return; e.getWorldPosition(from); e.localToWorld(to.set(0, -1.05, 9)); spot.position.copy(from); spot.target.position.copy(to); spot.target.updateMatrixWorld(); spot.intensity = power * L.k; for (const q of on.userData.lenses ?? []) { q.material.color.setHex(L.k > 0.2 ? lens[0] : 0x8a8d92); q.material.emissive?.setHex(L.k > 0.2 ? lens[1] : 0); } } };
      S.par((function* () { for (;;) { yield; L.step(); } })()); return L;
    },
    // A few friends standing about, all looking at one thing.
    watch(list, p) { for (const f of list) f.see(p); },
    // Turn somebody's eyes to a place, over some seconds.
    *turn(E, to, secs = 0.8) { const y0 = E.yaw, p0 = E.pitch, y1 = y0 + D.wrap(D.toward(E.at.x, E.at.z, to.x, to.z) - y0), p1 = Math.atan2(to.y - E.at.y, Math.hypot(to.x - E.at.x, to.z - E.at.z)); for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); } },
  };
  return K;
}
