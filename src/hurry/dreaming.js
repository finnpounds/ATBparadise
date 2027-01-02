// Draws and runs dreamroad.js, for play.js: between going to sleep and the morning you are on your own bike on the road over the clouds, with somebody ahead of you. Made when a night begins and thrown away when it is over.
import * as THREE from 'three';
import * as world from '../world.js';
import * as R from './dreamroad.js';
import * as L from './leg.js';
import { buildBike, disposeBike, fuse } from '../bikeMesh.js';

const { sin, cos, min, max, hypot: hyp, PI } = Math, rnd = i => { const q = sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };

// ---- What there is: a ribbon of land with the road on it, and the three things you learn it by ----
// real: for the road where it is laid in the world (corner.js): { LAND, lie(x, z) how high the land is there, as the road's own numbers go }. Past LAND there is nothing under it.
export function roadMesh({ put, box, rod, flat }, real = null) {
  function strip(P, out, bare = () => false, first = 8) {      // a cross-section carried along: road, verge, and the land falling away into the cloud
    const S = [[-4.6, -26, 0x6f6a7c], [-5.6, -7, 0x7d7a86], [-4.4, -0.9, 0x8fa37c], [-R.HALF - 0.35, -0.04, 0xa9bd8c], [-R.HALF, 0, 0xe6d9bd], [R.HALF, 0, 0xe6d9bd], [R.HALF + 0.35, -0.04, 0xa9bd8c], [4.4, -0.9, 0x8fa37c], [5.6, -7, 0x7d7a86], [4.6, -26, 0x6f6a7c]], THIN = [[-1.2, -1.1], [-2.5, -0.9], [-3.3, -0.4], ...S.slice(3, 7).map(q => q.slice(0, 2)), [3.3, -0.4], [2.5, -0.9], [1.2, -1.1]], c = new THREE.Color();
    const sunk = i => { if (real) return 0; const k = max(0, 1 - i * R.STEP / first, 1 - (P.length - 1 - i) * R.STEP / 8); return 24 * k * k; };      // both ends go down into the cloud
    const v = (i, j) => { const [x, z, y0, a] = P[i], y = y0 - sunk(i), [s, h] = real && i * R.STEP > real.LAND ? THIN[j] : S[j], w = Math.abs(s) > 3 ? 1 + 0.45 * (rnd(i * 10 + j) - 0.3) : 1; return [x + cos(a) * s * w, y + h * (h < -1 ? 0.8 + 0.4 * rnd(i + j * 77) : 1), z - sin(a) * s * w]; };
    for (let i = 0; i < P.length - 1; i++) { if (bare(i)) continue; for (let j = 0; j < S.length - 1; j++) {
      const A = v(i, j), B = v(i, j + 1), C = v(i + 1, j + 1), D = v(i + 1, j); c.setHex(S[j][1] < S[j + 1][1] ? S[j + 1][2] : S[j][2]); const k = 0.93 + 0.12 * rnd(i * 3 + j);
      if (real && j === 0 && i * R.STEP > real.LAND) { const E = v(i, 9), F = v(i + 1, 9); for (const p of [E, D, A, E, F, D]) { out.pos.push(...p); out.col.push(0.36, 0.34, 0.4); } }
      for (const p of [A, C, B, A, D, C]) { out.pos.push(...p); out.col.push(c.r * k, c.g * k, c.b * k); } } }
  }
  function land() {
    const g = new THREE.Group(), out = { pos: [], col: [] }, [b0, b1] = R.BRIDGE.map(u => u / R.STEP); strip(R.ROAD, out, i => i >= b0 && i < b1); if (!real) strip(R.WRONG, out, undefined, 0.001);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); g.add(ground);
    g.add(flat(b => {
      // the split rock: one rock, and a crack you could post a letter in
      const q = R.ROCK; for (const s of [-1, 1]) { const m = put(b, new THREE.DodecahedronGeometry(1.9, 0), s < 0 ? 0xa59bab : 0xb5aab8, q.x + s * 1.35, q.y + 1.5, q.z + s * 0.2, 0.2 * s); m.scale.set(0.72, 1.55, 1.05); m.rotation.z = -0.13 * s; }
      // the little bridge: boards, and a rail you could step over
      for (let u = R.BRIDGE[0] - 0.4; u < R.BRIDGE[1] + 0.4; u += 0.5) { const p = R.at(u), m = box(b, R.HALF * 2 + 0.5, 0.1, 0.44, rnd(u) > 0.5 ? 0xb58a5c : 0xa87e52, p.x, p.y - 0.06, p.z); m.rotation.set(0, p.a, 0); }
      for (const s of [-1, 1]) { const a = R.at(R.BRIDGE[0]), e = R.at(R.BRIDGE[1]), x = (a.x + e.x) / 2 + cos(a.a) * s * (R.HALF + 0.15), z = (a.z + e.z) / 2 - sin(a.a) * s * (R.HALF + 0.15), m = box(b, 0.1, 0.1, R.BRIDGE[1] - R.BRIDGE[0] + 0.6, 0xd8453a, x, (a.y + e.y) / 2 + 0.62, z); m.rotation.y = a.a;
        for (let u = R.BRIDGE[0]; u <= R.BRIDGE[1]; u += 4) { const p = R.at(u); box(b, 0.1, 0.72, 0.1, 0xd8453a, p.x + cos(p.a) * s * (R.HALF + 0.15), p.y + 0.28, p.z - sin(p.a) * s * (R.HALF + 0.15)); } }
      // small round trees, pale, and not the same on both sides
      for (let i = 0; i < 46; i++) { const u = 8 + i * (R.LONG - 16) / 46 + 3 * rnd(i), s = rnd(i + 90) > 0.5 ? 1 : -1, p = R.at(u), out2 = real && u > real.LAND - 3, r = out2 ? 2.75 : 3.5 + 0.8 * rnd(i + 40); if (u > R.BRIDGE[0] - 5 && u < R.BRIDGE[1] + 5 || u > R.SPLIT - 6 && u < R.SPLIT + 26) continue;
        const x = p.x + cos(p.a) * s * r, z = p.z - sin(p.a) * s * r, h = 1.4 + 1.5 * rnd(i + 7), y = real && !out2 ? max(p.y - 0.6, real.lie(x, z)) + 0.6 : p.y; rod(b, 0.05, 0.08, h, 0xe9e2da, x, y + h / 2 - 0.6, z); put(b, new THREE.IcosahedronGeometry(0.75 + 0.5 * rnd(i + 3), 0), [0xe7a9a0, 0xf0c48a, 0xc9a7c9, 0xa9c3a0][i % 4], x, y + h - 0.2, z); }
      if (real) return;
      // and, far off past the end of it, where it must be going
      const e = R.at(R.LONG), f = (r, w) => [e.x + sin(e.a) * r + cos(e.a) * w, e.z + cos(e.a) * r - sin(e.a) * w];
      for (const [r, w, y, k] of [[250, 0, 6, 26], [300, -85, 30, 20], [330, 95, 18, 24], [235, -50, 44, 9], [245, 62, 50, 10], [390, 20, 58, 30], [430, -150, 10, 36], [410, 170, 40, 22]]) { const [x, z] = f(r, w); const top = e.y + y; put(b, new THREE.CylinderGeometry(k, k * 0.62, k * 0.45, 8), 0xbdb0c4, x, top - k * 0.3, z, 0, r); put(b, new THREE.CylinderGeometry(k * 0.6, k * 0.12, k * 0.7, 7), 0xaa9db6, x + k * 0.08, top - k * 0.85, z, 0, r); put(b, new THREE.CylinderGeometry(k * 0.98, k * 1.03, k * 0.1, 8), 0xb9cf9f, x, top - k * 0.04, z, 0, r);
        for (let i = 0; i < 6; i++) { const m = rnd(r + i) * 6.28, l = k * (0.3 + 0.5 * rnd(w + i)); put(b, new THREE.IcosahedronGeometry(k * (0.1 + 0.08 * rnd(i + k)), 0), [0xe7a9a0, 0xf0c48a, 0xa9c3a0][i % 3], x + sin(m) * l, top + k * 0.1, z + cos(m) * l); }
        if (k > 20) box(b, k * 0.14, k * 3, 0.4, 0xf4f4fb, x - sin(e.a) * k * 0.97, top - k * 1.5, z - cos(e.a) * k * 0.97).rotation.y = e.a; }
    }));
    return g;
  }
  return land();
}

export function createDreaming({ d, H, scene, put, box, rod, flat, ridden, poseOf, junk, say }) {
  const { bike, state } = d; let on = null;
  const css = document.createElement('style'); css.textContent = 'body.dreaming :is(#hud, #info, #goal, #power, #shift, #legs, #dare, #trailsign, #minimap, #map, #howto) { opacity: 0 !important; }'; document.head.append(css);

  const land = () => roadMesh({ put, box, rod, flat });
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:97;background:#ece6f2;opacity:0;pointer-events:none;transition:opacity 1.1s'; 

  // n: which night. from: { x, z } where you lie asleep. then: what comes after it, with the picture gone white.
  function begin(n, from, then) {
    const N = R.NIGHTS[n], y0 = world.height(from.x, from.z, false) + R.UP, road = R.hang(from.x, from.z, y0), g = land(); g.position.set(from.x, y0, from.z); scene.add(g); document.body.append(veil); document.body.classList.add('dreaming');
    const was = { roads: world.setRoads(road), snow: world.setSnowed(null), hour: state.clock };
    on = { N, n, road, g, then, was, t: 0, said: 0, u: N.from + (N.lead ? 15 : 10 + R.AHEAD), v: 0, b: poseOf(), her: null, over: false, home: { x: from.x, z: from.z } };
    d.refit(); d.hour(5.9); seat(N.from + 10);
  }
  function seat(u) { const p = R.at(u), x = on.road.x0 + p.x, z = on.road.z0 + p.z; world.feetAt(on.road.y0 + p.y + 1, x, z); d.putBike(x, z, p.a); bike.y = world.height(x, z); }
  function wake() { if (!on || on.over) return; on.over = true; veil.style.opacity = 1; setTimeout(away, 1250); }
  function away() {
    const o = on; on = null; world.setRoads(o.was.roads); world.setSnowed(o.was.snow); scene.remove(o.g); junk(o.g); if (o.her) { scene.remove(o.her); disposeBike(o.her); }
    world.feetAt(null); document.body.classList.remove('dreaming'); d.hour(o.was.hour); d.putBike(o.home.x, o.home.z, 0); d.refit(); o.then(); setTimeout(() => { veil.style.opacity = 0; }, 300);
  }
  function frame(dt) {
    const o = on, N = o.N; if (o.over) return; o.t += dt;
    const me = o.road.on(bike.x, bike.z), u = me.u, v = hyp(bike.vx, bike.vz), want = N.lead ? u - 1.2 : u + R.AHEAD, side = N.lead ? 1.25 : 0;      // the fifth night she is at your shoulder
    o.v += (max(0, min(12, (o.t < 1.2 ? 0 : v) + (want - o.u) * 0.7)) - o.v) * min(1, dt * 2.5); o.u = max(N.lead ? 0.1 : o.u, min(R.LONG, o.u + o.v * dt));
    o.her ??= (g => (scene.add(g), g))(fuse(buildBike(R.BIKE.build, { rider: true, who: R.HER, lite: true }), true)); const q = R.at(max(8, min(R.LONG - 8, o.u))); ridden(o.b, { x: o.road.x0 + q.x - cos(q.a) * side, z: o.road.z0 + q.z + sin(q.a) * side, a: q.a }, o.v, dt, o.her);
    const next = N.said[o.said]; if (next && u >= next[0] && o.t > 1.6) { say(next[2] ?? R.WHO, next[1], 4.5); if (o.said++ && !next[2]) d.sound.ting?.(880, 0.05); }
    if (o.road.wrong(bike.x, bike.z) > 20 && !o.lost) { o.lost = true; say(R.WHO, R.NOT, 3.5); veil.style.opacity = 1; setTimeout(() => { if (on !== o || o.over) return; seat(R.SPLIT - 22); if (!N.lead) o.u = R.SPLIT - 12; veil.style.opacity = 0; o.lost = false; }, 1200); }
    if (u >= N.far || o.t > R.LONGEST) wake();
  }
  return { on: () => !!on, now: () => on, begin, frame, wake, top: () => on ? on.road.y0 - 15 : null, as: () => on?.N.who ? { build: L.loaded(on.N.who), who: L.FOLK[on.N.who] } : null };      // as: whose dream it is, if it isn't yours; drawn as them, and ridden as your own bike rides
}
