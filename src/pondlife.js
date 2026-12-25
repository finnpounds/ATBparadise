// Small life by the water (Finn, 2026-12-21: "I really like the idea of the fireflies and the frogs and stuff. Maybe add some
// turtles"): frogs on the banks that call, and plop in when you come close; painted turtles sunning on logs, who slide off; a box
// turtle crossing a trail now and then, to stop for and carry over; fireflies over the grass on early summer nights. Which are
// out by the month, the hour and the weather is ambience.js's. Looks and sound only: nothing here is solid, and the logs are
// put by the shape of the shore (shore.js), so nothing placed moved.
// Four draw calls for all of it: the frogs, the turtles and the logs are instanced, the fireflies one lot of points.
import * as THREE from 'three';
import * as world from './world.js';
import { pieceAt } from './fishing.js';
import { banks, logs, isSea, hash } from './shore.js';
import { bakeFlat } from './partMesh.js';
import { blob, stick } from './creature.js';
import { MAP_ID } from './maps.js';
import { fireflies, frogsOut, bullfrogs, frogsCall, turtlesOut } from './ambience.js';

const only = g => bakeFlat(g).children[0].geometry;   // a little group made one geometry with its colours on it
function frogShape() {                                // about 9 cm, drawn half again as big; green, so a colour an instance darkens it
  const g = new THREE.Group(), c = 0xffffff, pale = 0xf4f2d0;
  g.add(blob(0.05, 0.95, 0.72, 1.35, c, 0, 0.045, 0), blob(0.038, 1.05, 0.75, 1, c, 0, 0.062, 0.055), blob(0.036, 1, 0.5, 1.1, pale, 0, 0.03, 0.035));
  for (const s of [-1, 1]) g.add(blob(0.013, 1, 1, 1, c, s * 0.024, 0.088, 0.06), blob(0.007, 1, 1, 1, 0x111111, s * 0.031, 0.09, 0.066), blob(0.026, 0.6, 0.7, 1.7, c, s * 0.05, 0.028, -0.03), blob(0.012, 0.8, 1.6, 0.8, c, s * 0.036, 0.018, 0.05));
  return only(g);
}
function turtleShape() {                              // a painted turtle, 16 cm of shell: dark, red at the rim, yellow on the neck
  const g = new THREE.Group();
  g.add(blob(0.08, 0.85, 0.5, 1.1, 0x2f3a2c, 0, 0.055, 0, 1), blob(0.086, 0.86, 0.12, 1.1, 0xb8402c, 0, 0.036, 0, 1), blob(0.075, 0.85, 0.2, 1.1, 0xd9b45a, 0, 0.026, 0));
  g.add(stick(0.013, 0.016, 0.06, 0x3a4634, 0, 0.045, 0.075, 0.95), blob(0.02, 0.85, 0.8, 1.2, 0x2f3a2c, 0, 0.088, 0.13), blob(0.012, 1.2, 0.5, 1.4, 0xe3c24a, 0, 0.08, 0.135));
  for (const [x, z, a] of [[1, 1, 0.5], [-1, 1, -0.5], [1, -1, 2.6], [-1, -1, -2.6]]) { const l = blob(0.022, 0.7, 0.45, 1.6, 0x3a4634, x * 0.066, 0.02, z * 0.06); l.rotation.y = a; g.add(l); }
  return only(g);
}
function logShape() {                                 // a metre long, a metre through, scaled to each
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1, 1, 9).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6f6250 }));
  g.add(trunk, stick(0.2, 0.3, 1.6, 0x7a6c58, 0.2, 0.3, 0.55, 0.3, -0.5));
  g.children[1].scale.set(1, 1, 0.2);
  return only(g);
}

// Homespoke has fireflies every warm night, thickest over the swamp round its boardwalk (at, r): there they keep to waves that run through the trees, brightest
// with your lights off, and the water has them too (Finn, 2026-12-24: yes to "fireflies ... thickest over the swamp"; the waves are the synchronous
// firefly's of the Smokies, and mine). Everywhere else the numbers are the old ones.
const HOME = MAP_ID === 'homespoke', SWAMP = { x: -456, z: 200, r: 95 };
const FROGS = 9, FEW = 520, FLIES = HOME ? 1300 : FEW, BOX = 26, WIDE = 44;
const FROG_GREEN = [new THREE.Color(0x5f9a35), new THREE.Color(0x7d8f3a), new THREE.Color(0x4f8a3f)], BULL = new THREE.Color(0x5c6b2c);

export function createPondlife({ scene, bike, state, sound, camera, earn, ripple, walker }) {
  const shore = banks(), LOG = logs(shore.all), lit = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const many = (geo, n, shadow = false) => { const m = new THREE.InstancedMesh(geo, lit, n); m.count = 0; m.frustumCulled = false; m.castShadow = shadow; scene.add(m); return m; };
  const frogM = many(frogShape(), FROGS), turtleM = many(turtleShape(), 15), logM = LOG.length ? many(logShape(), LOG.length, true) : null;
  const O = new THREE.Object3D(); O.rotation.order = 'YXZ';
  const put = (m, i, x, y, z, yaw, s, pitch = 0) => { O.position.set(x, y, z); O.rotation.set(pitch, yaw, 0); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  // The logs, half sunk, their butts up on the bank.
  LOG.forEach((l, i) => {
    O.position.set(l.x - l.dx * 0.7, l.y + 0.2, l.z - l.dz * 0.7); O.rotation.set(0.32 / (l.len + 0.7), Math.atan2(l.dx, l.dz), 0); O.scale.set(l.r, l.r, l.len + 0.7); O.updateMatrix();
    logM.setMatrixAt(i, O.matrix);
    l.on = [...Array(1 + Math.floor(hash(l.x + 3, l.z) * 4))].map((_, k) => ({ k: 0.34 + 0.17 * k + 0.05 * hash(k, l.x), face: hash(k, l.z) < 0.7 ? 1 : -1, s: 1.1 + 0.6 * hash(l.z, k), gone: 0, slip: 0, side: hash(l.x, k) < 0.5 ? 1 : -1 }));
  });
  if (logM) { logM.count = LOG.length; logM.frustumCulled = true; logM.computeBoundingSphere(); }

  // Where a sound is, from where you look: pan and metres.
  const heard = (x, z) => { const e = camera.matrixWorld.elements, dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz) || 1; return [Math.max(-0.9, Math.min(0.9, (dx * e[0] + dz * e[2]) / d)), d]; };
  // You: the bike, or on foot yourself (someone stood still lets them settle).
  let was = null, pace = 0;
  const you = dt => { const w = walker?.(), p = w ? w.position : bike, d = was ? Math.hypot(p.x - was[0], p.z - was[1]) : 0; pace += ((d < 5 ? d / dt : 0) - pace) * Math.min(1, dt * 4); was = [p.x, p.z]; return p; };

  const frogs = [...Array(FROGS)].map((_, i) => ({ on: false, i, wait: i * 0.4 }));
  function seat(f, near, t) {                         // a frog somewhere on the bank within earshot
    const e = camera.position, q = near[Math.floor(Math.random() * near.length)], d = q && Math.hypot(q.x - e.x, q.z - e.z);
    if (!q || d < 7 || d > 40 || frogs.some(o => o.on && Math.hypot(o.x - q.x, o.z - q.z) < 1.5)) return;
    const back = Math.random() * 0.7 - 0.2, x = q.x - q.dx * back, z = q.z - q.dz * back, bull = q.still && Math.random() < 0.3 * bullfrogs(t);
    if (world.nearestPath(x, z)[0] < 1.5) return;
    Object.assign(f, { on: true, x, z, y: Math.max(q.y - 0.02, world.height(x, z)), wy: q.y, yaw: Math.atan2(q.dx, q.dz) + (Math.random() - 0.5) * 2.4, dx: q.dx, dz: q.dz, bull, s: bull ? 2 : 1.3 + Math.random() * 0.4, hop: 0, call: 2 + Math.random() * 14 });
    frogM.setColorAt(f.i, bull ? BULL : FROG_GREEN[f.i % 3]); frogM.instanceColor.needsUpdate = true;
  }

  // The fireflies, points in a box that goes round with the eye; where each is over the ground is looked up as it comes round.
  const F = { pos: new Float32Array(FLIES * 3), seed: new Float32Array(FLIES * 2), ok: new Uint8Array(FLIES), wet: new Float32Array(FLIES).fill(-500) };
  for (let i = 0; i < FLIES; i++) { F.pos[i * 3] = 1e6; F.pos[i * 3 + 1] = -500; F.pos[i * 3 + 2] = 1e6; F.seed[i * 2] = Math.random(); F.seed[i * 2 + 1] = i / FLIES; }
  const flyG = new THREE.BufferGeometry();
  flyG.setAttribute('position', new THREE.BufferAttribute(F.pos, 3)); flyG.setAttribute('seed', new THREE.BufferAttribute(F.seed, 2));
  if (HOME) flyG.setAttribute('wet', new THREE.BufferAttribute(F.wet, 1));
  const flyU = { time: { value: 0 }, much: { value: 0 }, px: { value: 600 }, box: { value: BOX }, wave: { value: 0 }, shy: { value: 1 } };
  const flyMat = pond => new THREE.ShaderMaterial({ uniforms: flyU, defines: { ...(HOME && { HOME: 1 }), ...(pond && { POND: 1 }) }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    // Each lights for under a second every five or six, swooping up as it does (the common eastern firefly's J), and dies away slower than it lit.
    vertexShader: `attribute vec2 seed; uniform float time, much, px; varying float glow;
      #ifdef HOME
      attribute float wet; uniform float box, wave, shy;
      #else
      const float box = ${BOX.toFixed(1)};
      #endif
      void main() {
        float every = 4.6 + 2.6 * seed.x, t = mod(time + seed.x * 37.0, every);
        glow = (smoothstep(0.0, 0.18, t) * (1.0 - smoothstep(0.4, 1.3, t))) * step(seed.y, much);
        vec3 p = position;
        p.x += 0.7 * sin(time * 0.31 + seed.x * 40.0) + 0.25 * t; p.z += 0.7 * cos(time * 0.27 + seed.x * 71.0);
        p.y += 0.25 * sin(time * 0.5 + seed.x * 90.0) + 0.45 * t * t * step(t, 1.3);
        #ifdef HOME
          // In the swamp: all together, in a wave that crosses it every four seconds or so, then a dark breath.
          float at = mod(time * 0.24 - (p.x * 0.8 + p.z * 0.6) * 0.012 + seed.x * 0.09, 1.0);
          glow = mix(glow, max(glow * 0.35, smoothstep(0.0, 0.06, at) * (1.0 - smoothstep(0.12, 0.42, at)) * step(seed.y, much)), wave) * shy;
        #endif
        #ifdef POND
          // The same one seen in the water: the point of the surface where your eye would find it.
          vec3 under = vec3(p.x, 2.0 * wet - p.y, p.z); float k = (cameraPosition.y - wet) / max(0.01, cameraPosition.y - under.y);
          glow *= 0.5 * step(-400.0, wet) * step(wet + 0.05, cameraPosition.y); p = mix(cameraPosition, under, k); p.y += 0.03;
        #endif
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        glow *= 1.0 - smoothstep(box * 0.7, box, length(v.xz));
        gl_Position = projectionMatrix * v;
        gl_PointSize = glow > 0.01 ? clamp(px * 0.75 / -v.z, 7.0, 80.0) : 0.0;
      }`,
    fragmentShader: `varying float glow;
      void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0 || glow < 0.01) discard; float k = 0.75 * pow(1.0 - d, 2.4) + 1.5 * smoothstep(0.26, 0.1, d); gl_FragColor = vec4(vec3(0.82, 1.0, 0.28) * k * glow, 1.0); }` });
  const flies = new THREE.Points(flyG, flyMat(false)), below = HOME ? new THREE.Points(flyG, flyMat(true)) : null; for (const f of [flies, below]) if (f) { f.frustumCulled = false; f.visible = false; scene.add(f); }
  let next = 0;
  function fliesNow(dt, much, lamp = false) {
    if (HOME) {
      const deep = Math.max(0, Math.min(1, 1.6 - 1.6 * Math.hypot(camera.position.x - SWAMP.x, camera.position.z - SWAMP.z) / (SWAMP.r * 1.5))), ease = Math.min(1, dt * 0.8);
      much *= FEW / FLIES + (1 - FEW / FLIES) * deep; flyU.box.value = BOX + (WIDE - BOX) * deep;
      flyU.wave.value += ((lamp ? 0 : deep) - flyU.wave.value) * ease; flyU.shy.value += (1 - (lamp ? 0.7 * deep : 0) - flyU.shy.value) * ease;      // a light in the swamp and they wait
    }
    const BOX_ = flyU.box.value;
    flyU.much.value += (much - flyU.much.value) * Math.min(1, dt * 0.6);
    flies.visible = flyU.much.value > 0.01; if (below) below.visible = flies.visible;
    if (!flies.visible) return;
    flyU.time.value += dt; flyU.px.value = innerHeight * Math.min(devicePixelRatio, 2) / (2 * Math.tan(camera.getEffectiveFOV() * Math.PI / 360)) * 0.5;
    const e = camera.position, P = F.pos;
    let moved = 0;
    for (let n = 0; n < FLIES && moved < (HOME ? 40 : 24); n++) {   // a few a frame go round again, so a fast ride costs no more than a slow one
      const i = next = (next + 1) % FLIES, j = i * 3;
      if (Math.abs(P[j] - e.x) < BOX_ && Math.abs(P[j + 2] - e.z) < BOX_ && F.ok[i] !== 0) continue;
      const a = Math.random() * Math.PI * 2, far = BOX_ * 0.98 * Math.random() ** 0.75, x = e.x + Math.cos(a) * far, z = e.z + Math.sin(a) * far;
      const on = world.surfaceAt(x, z), water = on === 'water' ? pieceAt(x, z) : null, keen = on === 'grass' ? (world.woodsAt(x, z) ? 0.35 : 1) : water && !isSea(water.body) ? 0.25 : on === 'dirt' || on === 'mud' ? 0.6 : 0;
      const swampy = HOME && Math.hypot(x - SWAMP.x, z - SWAMP.z) < SWAMP.r;                   // under the trees and over the water alike
      moved++;
      F.ok[i] = 1;
      P[j] = x; P[j + 2] = z; P[j + 1] = Math.random() < (swampy ? 1 : keen) ? (water ? water.y : world.height(x, z)) + 0.35 + Math.random() ** 2 * (swampy ? 3.4 : 1.9) : -500; F.wet[i] = water ? water.y : -500;
    }
    if (moved) { flyG.attributes.position.needsUpdate = true; if (HOME) flyG.attributes.wet.needsUpdate = true; }
  }

  // A box turtle on its way over a trail (one at a time, every 5 to 12 minutes of riding in the warm months). Stop for it and it
  // can be carried across, the way it was going.
  const boxM = many(turtleShape(), 1); boxM.setColorAt(0, new THREE.Color(2.4, 1.7, 0.75));
  let box = null, nextBox = 100 + Math.random() * 160;
  function boxFrame(dt, y, out) {
    if (!box) {
      if (!(out > 0.3) || pace < 2.5 || walker?.() || (nextBox -= dt) > 0) return;
      const fx = bike.vx / (pace || 1), fz = bike.vz / (pace || 1), x = bike.x + fx * 38, z = bike.z + fz * 38, [d, p, i] = world.nearestPath(x, z);
      nextBox = 8;
      if (d > 12 || i < 2 || !['dirt', 'gravel'].includes(world.surfaceAt(p.pts[i], p.pts[i + 1])) || !world.woodsAt(x + fz * 9, z - fx * 9)) return;
      const ax = p.pts[i], az = p.pts[i + 1], ex = ax - p.pts[i - 2], ez = az - p.pts[i - 1], len = Math.hypot(ex, ez) || 1, side = Math.random() < 0.5 ? 1 : -1, nx = -ez / len * side, nz = ex / len * side;
      box = { x: ax - nx * p.half * 0.5, z: az - nz * p.half * 0.5, nx, nz, far: p.half * 1.5 + 1.4, gone: 0, tuck: 0 };
      nextBox = 300 + Math.random() * 420;
    }
    const d = Math.hypot(box.x - y.x, box.z - y.z);
    if (d > 90) { box = null; boxM.count = 0; return; }
    box.tuck += ((d < 4 && pace > 1 || d < 1.2 ? 1 : 0) - box.tuck) * Math.min(1, dt * 3);     // shut up in its shell while you go by
    const v = box.gone < box.far + 6 ? 0.09 * (1 - box.tuck) : 0;
    box.x += box.nx * v * dt; box.z += box.nz * v * dt; box.gone += v * dt;
    put(boxM, 0, box.x, world.height(box.x, box.z) - 0.03 * box.tuck, box.z, Math.atan2(box.nx, box.nz) + (v ? 0.08 * Math.sin(box.gone * 60) : 0), 1.35);
    boxM.count = 1; boxM.instanceMatrix.needsUpdate = true;
  }

  let look = 0, near = [];
  return {
    LOG, frogs, fireflies: flies,                    // for poking at from the browser console
    get box() { return box; }, boxNow() { nextBox = 0; },
    // The box turtle within reach of (x, z) and still on the trail, for main.js's action button.
    turtleHere: (x = bike.x, z = bike.z) => box && box.gone < box.far && Math.hypot(box.x - x, box.z - z) < 3 ? box : null,
    carry() {
      const left = box.far - box.gone;
      box.x += box.nx * left; box.z += box.nz * left; box.gone = box.far;
      state.turtles = (state.turtles || 0) + 1;
      earn(1, `Carried a box turtle over, the way it was headed.${state.turtles > 1 ? ` That's ${state.turtles}.` : ''}`);
    },
    subjects() {
      return [...frogs.filter(f => f.on && !f.hop).map(f => ({ kind: 'frog', at: [f.x, f.y + 0.05, f.z], h: 0.09 * f.s })),
        ...LOG.flatMap(l => l.on.filter(t => t.at).map(t => ({ kind: 'turtle', at: t.at, h: 0.12 * t.s }))),
        ...(box ? [{ kind: 'boxturtle', at: [box.x, world.height(box.x, box.z) + 0.07, box.z], h: 0.17 }] : [])];
    },
    // now: { t (months from 1 March), h, dark, rain (0 to 1), frozen }
    frame(dt, now) {
      const { t, h, dark, rain, frozen } = now, y = you(dt), e = camera.position;
      if ((look -= dt) <= 0) { look = 0.8; near = shore.near(e.x, e.z); }
      fliesNow(dt, frozen ? 0 : fireflies(t, h, dark, rain, HOME), now.lamp);

      const out = frozen ? 0 : frogsOut(t), some = out * FROGS, calls = frogsCall(t, dark);
      let n = 0;
      for (const f of frogs) {
        if (!f.on) {
          if (f.i < some && near.length && (f.wait -= dt) <= 0) { f.wait = 0.5; seat(f, near, t); }
          if (!f.on) continue;
        }
        const d = Math.hypot(f.x - y.x, f.z - y.z);
        if (Math.hypot(f.x - e.x, f.z - e.z) > 48 || f.i >= some) { f.on = false; f.wait = 0.5; put(frogM, f.i, 0, -500, 0, 0, 0.001); n++; continue; }
        if (!f.hop && d < (pace > 1.2 ? 3.2 : 1.1)) { f.hop = 0.001; f.yaw = Math.atan2(f.dx, f.dz); }
        let px = f.x, py = f.y, pz = f.z, pitch = 0;
        if (f.hop) {                                  // one long leap out over the water, and gone
          f.hop += dt / 0.42;
          const k = Math.min(1, f.hop);
          px += f.dx * 1.7 * k; pz += f.dz * 1.7 * k; py = f.y + (f.wy - 0.1 - f.y) * k + 0.38 * Math.sin(Math.PI * k); pitch = -0.7 + 1.5 * k;
          if (k >= 1) {
            f.on = false; f.wait = 9 + Math.random() * 14;
            sound.dip?.(...heard(px, pz)); ripple?.(px, f.wy, pz, 0.8);
            py = -500;
          }
        } else if (calls > 0.02 && (f.call -= dt * calls) <= 0) {
          f.call = f.bull ? 5 + Math.random() * 9 : 3 + Math.random() * 10;
          sound.frog?.(f.bull ? 'bull' : 'green', ...heard(f.x, f.z));
          f.puff = 0.5;
        }
        f.puff = Math.max(0, (f.puff || 0) - dt);
        put(frogM, f.i, px, py, pz, f.yaw, f.s * (1 + 0.12 * Math.sin(Math.PI * Math.min(1, f.puff * 2))), pitch); n++;
      }
      frogM.count = frogs.some(f => f.on) || n ? FROGS : 0;
      if (n) frogM.instanceMatrix.needsUpdate = true;

      // The turtles on the logs near by. They go one after another when anyone comes close, and climb out again once you've gone.
      const sun = frozen ? 0 : turtlesOut(t, dark, rain);
      let k = 0;
      for (const l of LOG) {
        const dl = Math.hypot(l.x - e.x, l.z - e.z), close = Math.hypot(l.x + l.dx * l.len / 2 - y.x, l.z + l.dz * l.len / 2 - y.z);
        for (const [i, o] of l.on.entries()) {
          o.at = null;
          if (dl > 90 || i >= l.on.length * sun + 0.3 || !sun) { if (dl > 90) o.gone = 0; continue; }
          if (o.gone > 0) { if (close > 16 && (o.gone -= dt) <= 0) o.slip = 0; continue; }
          if (!o.slip && close < (pace > 1.2 ? 9 : 5.5)) o.slip = -0.25 * i - Math.random() * 0.3 - 0.01;
          if (o.slip) {
            const before = o.slip; o.slip += dt;
            if (before < 0 && o.slip >= 0) o.slip = 0.001;
          }
          const s = Math.max(0, o.slip), out = s * s * 1.6, along = l.len * o.k, x = l.x + l.dx * along - l.dz * o.side * out, z = l.z + l.dz * along + l.dx * o.side * out;
          const top = l.y + 0.2 - 0.32 * (along + 0.7) / (l.len + 0.7) + l.r * (0.93 - 0.2 * o.k), yy = top - Math.max(0, s - 0.2) ** 2 * 5;
          if (s > 0 && yy < l.y - 0.08) { o.gone = 25 + Math.random() * 40; sound.dip?.(...heard(x, z)); ripple?.(x, l.y, z, 0.7); continue; }
          if (k >= 15) break;
          const yaw = Math.atan2(l.dx, l.dz) + (o.face < 0 ? Math.PI : 0) + o.side * 0.5 * o.face + (s ? 1.1 * Math.min(1, s * 4) * o.side : 0);
          o.at = [x, yy + 0.06, z];
          put(turtleM, k++, x, yy, z, yaw, o.s, s ? 0.5 * Math.min(1, s * 3) : -0.1);
        }
      }
      turtleM.count = k;
      if (k) turtleM.instanceMatrix.needsUpdate = true;
      boxFrame(dt, y, sun);
    },
  };
}
