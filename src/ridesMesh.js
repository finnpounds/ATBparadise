// How the rides of the repairs' story look and sound (rides.js has the rules): what runs ahead, what is on your bars, wires, papers in the wind. Each thing is made the first time it is wanted.
import * as THREE from 'three';
import * as world from './world.js';
import * as rides from './rides.js';
import { solid, B, C } from './second/solid.js';
import { mallard } from './momentBits.js';
import { sheep } from './livestock.js';

const PI = Math.PI, ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const plain = (color, more) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...more });
const both = (...all) => { const g = new THREE.Group(); g.add(...all); return g; };

// What rolls: lying on its side round z, so that rolling is a turn about x. r: how high its middle rides.
const rolling = (g, r) => ({ g: both(g), r, spin: g });
const card = (w, h, color, ink) => { const g = both(new THREE.Mesh(new THREE.PlaneGeometry(w, h), plain(color))); if (ink) for (const y of [0.25, 0.05, -0.15]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, h * 0.06), plain(ink)); m.position.set(0, y * h, 0.002); g.add(m); } return g; };
// Things that go ahead: { g, r, spin, legs, up, head }.
const GOES = {
  sheep() { const s = sheep([null, 0xe9e4d6, 0x2b2624, 'plain'], 1, 7); return { g: s.g, head: s.head, trot: 0.05 }; },
  cork: () => rolling(both(solid([[C(0.2, 0.17, 0.46, 16).rotateZ(PI / 2), 0xc79a63, 0, 0, 0], [C(0.203, 0.198, 0.05, 16).rotateZ(PI / 2), 0x8f2f3a, -0.2, 0, 0], ...Array.from({ length: 9 }, (_, i) => [ball(0.022, 6, 5), 0x9a7040, Math.sin(i * 2.4) * 0.17, Math.cos(i * 2.1) * 0.186, Math.sin(i * 2.1) * 0.186])])), 0.2),
  cheese: () => rolling(both(solid([[C(0.36, 0.36, 0.2, 28).rotateZ(PI / 2), 0xe8b23f, 0, 0, 0], [C(0.3, 0.3, 0.206, 24).rotateZ(PI / 2), 0xf0c65c, 0, 0, 0], [B(0.212, 0.2, 0.16), 0xf4efe0, 0, 0.12, 0]])), 0.36),
  helm: () => rolling(both(solid([[new THREE.TorusGeometry(0.42, 0.035, 8, 28).rotateY(PI / 2), 0x8a5a30, 0, 0, 0], [C(0.09, 0.09, 0.09, 14).rotateZ(PI / 2), 0xc9983e, 0, 0, 0],
    ...Array.from({ length: 8 }, (_, i) => [C(0.02, 0.02, 0.58, 8).translate(0, 0.29, 0).rotateX(i * PI / 4), 0xa9703c, 0, 0, 0])])), 0.56),
  hat() { const g = solid([[C(0.21, 0.22, 0.012, 22), 0xe3c87a, 0, 0, 0], [C(0.1, 0.12, 0.11, 18), 0xe3c87a, 0, 0.06, 0], [C(0.122, 0.124, 0.028, 18), 0x2f5d8a, 0, 0.022, 0]]); return { g: both(g), fly: 1.3, spin: g, flat: true }; },
  page() { const g = card(0.24, 0.34, 0xf6f1e2, 0x6a665c); return { g: both(g), fly: 0.7, flap: g }; },
  bees() {
    const n = 46, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.055, 0.09), plain(0xe0a020), n), w = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.006, 0.045), plain(0xf2f2ee, { transparent: true, opacity: 0.6 }), n), q = new THREE.Matrix4();
    m.frustumCulled = w.frustumCulled = false;
    return { g: both(m, w), fly: 1.9, each(t) { for (let i = 0; i < n; i++) { const a = t * (1.6 + (i % 5) * 0.35) + i * 2.4, r = 0.22 + (i % 9) * 0.085; q.makeRotationY(-a); q.setPosition(Math.cos(a) * r, Math.sin(t * 2.3 + i * 1.7) * 0.45, Math.sin(a) * r); m.setMatrixAt(i, q); w.setMatrixAt(i, q); }
      m.instanceMatrix.needsUpdate = w.instanceMatrix.needsUpdate = true; } };
  },
  // Water going down a pipe that lies on the ground: the pipe a little way round it, and the lump in it.
  gulp() { const g = solid([[C(0.075, 0.075, 3.4, 10).rotateX(PI / 2), 0x6b4a38, 0, 0.1, 0], [ball(0.17, 14, 10).scale(1, 0.8, 1.7), 0x7d5842, 0, 0.12, 0], [C(0.085, 0.085, 0.06, 10).rotateX(PI / 2), 0x8f979d, 0, 0.1, 1.2], [C(0.085, 0.085, 0.06, 10).rotateX(PI / 2), 0x8f979d, 0, 0.1, -1.2]]); return { g, shake: 0.03 }; },
  // Everett's mower, with a length of West Branch Bridge's roof up on four posts behind it. Stay under it if it rains.
  mower() {
    const g = solid([[B(0.62, 0.42, 1.0), 0x3f7a3a, 0, 0.62, 3.6], [B(0.5, 0.14, 0.5), 0xe0b030, 0, 0.72, 2.8], [B(0.5, 0.42, 0.1), 0xe0b030, 0, 0.98, 2.55], [C(0.02, 0.02, 0.42, 8), 0x26282a, 0, 0.98, 3.2, 0.5], [new THREE.TorusGeometry(0.16, 0.018, 6, 18).rotateX(PI / 2 - 0.5), 0x26282a, 0, 1.16, 3.1],
      ...[[-0.42, 0.3, 2.7], [0.42, 0.3, 2.7], [-0.38, 0.2, 3.95], [0.38, 0.2, 3.95]].map(([x, r, z]) => [C(r, r, 0.18, 16).rotateZ(PI / 2), 0x1d1f21, x, r, z]), [B(1.1, 0.12, 0.9), 0x35682f, 0, 0.26, 3.35],
      [B(0.36, 0.5, 0.24), 0x4a6a8a, 0, 1.08, 2.75], [ball(0.13), 0xe0b48c, 0, 1.47, 2.78], [C(0.2, 0.2, 0.015, 18), 0xd9c07a, 0, 1.56, 2.78], [C(0.1, 0.12, 0.09, 14), 0xd9c07a, 0, 1.61, 2.78], ...[-1, 1].map(s => [B(0.09, 0.09, 0.44), 0x4a6a8a, s * 0.2, 1.14, 2.98, 0.25]),
      [B(0.08, 0.08, 1.5), 0x5a5f64, 0, 0.42, 1.7], [B(2.6, 0.1, 0.1), 0x7a5a3a, 0, 0.52, 0.95], ...[-1, 1].flatMap(s => [[C(0.36, 0.36, 0.16, 16).rotateZ(PI / 2), 0x1d1f21, s * 1.36, 0.36, -1.2], [B(0.12, 0.12, 4.4), 0x7a5a3a, s * 1.18, 0.52, -1.2], ...[0.8, -3.2].map(z => [C(0.06, 0.06, 1.9, 8), 0x8a7a66, s * 1.18, 1.5, z]), [B(2.0, 0.12, 5.4), 0x4f4038, s * 0.86, 2.75, -1.2, 0, 0, -s * 0.6]])]);
    return { g, shake: 0.012 };
  },
};
// Things on the bars: g, and set(left, tilt).
const bowl = (color, soup, r = 0.1) => { const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.94, 20).rotateX(-PI / 2), plain(soup)), wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.6, r * 0.95, 20, 1, true).translate(0, r * 0.475, 0), plain(color)), foot = new THREE.Mesh(new THREE.CircleGeometry(r * 0.6, 16).rotateX(-PI / 2).translate(0, 0.004, 0), plain(color));
  return { g: both(wall, foot, top), set(left, a) { top.position.y = r * (0.12 + 0.74 * left); top.scale.setScalar(0.68 + 0.3 * left); top.rotation.set(-a[0] * 0.8, 0, a[1] * 0.35); } }; };
const HOLDS = {
  noodles: () => { const b = bowl(0x7a2f2a, 0xd9a860, 0.12), sticks = solid([[C(0.004, 0.003, 0.24, 6), 0xb08450, 0.03, 0.14, 0, 0.5, 0, 0.35], [C(0.004, 0.003, 0.24, 6), 0xb08450, 0.045, 0.14, 0, 0.45, 0, 0.42]]); b.g.add(sticks); return b; },
  porridge: () => { const b = bowl(0xb98f5a, 0xe9dcc0, 0.11), pat = solid([[B(0.035, 0.014, 0.035), 0xf0c840, 0, 0, 0]]), was = b.set; b.g.add(pat); b.set = (l, a) => { was(l, a); pat.position.set(a[1] * 0.05, 0.11 * (0.12 + 0.74 * l) + 0.008, a[0] * 0.05); }; return b; },
  coffee: () => { const pot = solid([[C(0.05, 0.065, 0.09, 8), 0xaeb4b8, 0, 0.045, 0], [C(0.066, 0.048, 0.09, 8), 0xaeb4b8, 0, 0.135, 0], [C(0.012, 0.02, 0.02, 8), 0x1d1f21, 0, 0.19, 0], [B(0.02, 0.09, 0.05), 0x1d1f21, 0, 0.14, -0.085], [B(0.03, 0.03, 0.05), 0xaeb4b8, 0, 0.16, 0.07]]); return { g: both(pot), set(l, a) { pot.rotation.set(a[0] * 0.12, 0, 0); pot.position.y = Math.max(0, a[1]) * 0.02; } }; },
  tea: () => { const box = solid([[B(0.2, 0.09, 0.14), 0xb98f5a, 0, 0.045, 0], [B(0.206, 0.02, 0.146), 0x7a5232, 0, 0.09, 0]]), leaf = solid(Array.from({ length: 14 }, (_, i) => [ball(0.022, 6, 5).scale(0.5, 0.35, 1.2), i % 3 ? 0x7fb04a : 0xa8cc62, Math.sin(i * 2.4) * 0.07, 0.105 + (i % 3) * 0.008, Math.cos(i * 1.9) * 0.045, 0, i, 0])); return { g: both(box, leaf), set(l, a) { leaf.position.y = Math.max(0, a[1]) * 0.05 - (1 - l) * 0.02; leaf.rotation.x = -a[0] * 0.15; } }; },
  cone: () => { const cone = solid([[new THREE.ConeGeometry(0.035, 0.12, 14).rotateX(PI), 0xd9a860, 0, 0.06, 0]]), ice = new THREE.Mesh(ball(0.045), plain(0xa9cf8a)); return { g: both(cone, ice), set(l, a) { ice.position.set(0, 0.11 + 0.03 * l, a[0] * 0.012); ice.scale.set(1.12 - 0.12 * l, 0.35 + 0.65 * l, 1.12 - 0.12 * l); } }; },
  letters: () => { const g = solid([[B(0.34, 0.03, 0.16), 0x7a5232, 0, 0.015, 0]]), tubes = [-0.1, 0, 0.1].map((x, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 6, 20, i === 1 ? PI : PI * 1.6), new THREE.MeshBasicMaterial({ color: 0xff6fae })); m.position.set(x, 0.09, 0); g.add(m); return m; }); return { g: both(g), set(l, a) { tubes.forEach((m, i) => { m.rotation.z = i * 1.3 + a[1] * 0.12 * (i - 1) + a[0] * 0.08; }); } }; },
};

export function createRides({ scene, sound }) {
  const shown = new Map(), q = new THREE.Quaternion(), tip = new THREE.Vector3();
  const wires = () => { const g = new THREE.BufferGeometry(), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x1d1f21 })); l.frustumCulled = false; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 200), 3)); return l; };
  const stretch = (l, pts, sag = 0.6) => { const p = l.geometry.attributes.position; let n = 0; for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 10 && n < 200; k++) { const f = k / 10, [a, b] = [pts[i - 1], pts[i]]; p.setXYZ(n++, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f - Math.sin(f * PI) * sag, a.z + (b.z - a.z) * f); } l.geometry.setDrawRange(0, n); p.needsUpdate = true; };
  function build(L) {
    const k = L.kind;
    if (k === 'after' || k === 'chase') return GOES[L.thing]();
    if (k === 'full') return HOLDS[L.thing]();
    if (k === 'loose') { const all = L.bits.map((_, i) => L.thing === 'numbers' ? card(0.2, 0.28, 0x1d1f21, 0xf4f1e6) : card(0.17, 0.12, i % 5 ? 0xf6f1e2 : 0xe6d8b0, 0x3a3f46)); return { g: both(...all), all }; }
    if (k === 'round') { const wire = wires(), ducks = L.thing === 'ducks' ? Array.from({ length: 11 }, mallard) : []; return { g: both(wire, ...ducks.map(d => d.root)), wire, ducks, past: [] }; }
    if (k === 'line') { const wire = wires(), post = solid([[C(0.055, 0.07, 3.3, 8), 0x7a5232, 0, 1.65, 0], [B(0.8, 0.07, 0.07), 0x6b4a30, 0, 3.05, 0], ...[-0.32, 0.32].map(x => [C(0.03, 0.035, 0.09, 8), 0x8fc0b8, x, 3.13, 0])]); return { g: both(wire, ...L.posts.map((p, i) => { const m = i ? post.clone() : post; m.position.set(p.x, world.height(p.x, p.z) - 0.05, p.z); m.rotation.y = L.way.at(L.way.long * (i + 1) / (L.posts.length + 0.4)).a; return m; })), wire }; }
    return { g: new THREE.Group() };
  }
  const gone = key => { const s = shown.get(key); if (!s) return; scene.remove(s.m.g); s.m.g.traverse(o => { if (o.isMesh || o.isLine) o.geometry.dispose(); }); shown.delete(key); };
  return {
    clear: () => [...shown.keys()].forEach(gone),
    hide: on => shown.forEach(s => { s.m.g.visible = !on; }),
    // at: you. bars: (load) a place on the bike in the world (with load, where a thing you carry sits: on the bars seen from your own eyes, else behind the saddle, or you would be in front of it), and how the bike is turned, or null when you are not on it.
    frame(dt, t, at, bars) {
      for (const key of shown.keys()) if (rides.LIVE.get(key) !== shown.get(key).L) gone(key);
      for (const [key, L] of rides.LIVE) {
        let s = shown.get(key);
        if (!s) { s = { L, m: build(L) }; shown.set(key, s); scene.add(s.m.g); }
        const { m } = s, ground = (x, z) => world.height(x, z);
        if (L.kind === 'after' || L.kind === 'chase') {
          m.g.visible = Math.hypot(L.x - at.x, L.z - at.z) < 260;
          if (!m.g.visible) continue;
          const y = ground(L.x, L.z), ahead = ground(L.x + Math.sin(L.a) * 0.8, L.z + Math.cos(L.a) * 0.8), go = L.v * dt;
          s.run = (s.run ?? 0) + go;
          const sway = m.fly ? Math.sin(t * 1.3) * 1.1 : m.spin ? Math.sin(s.run * 0.11) * 1.4 : 0;               // out from behind you, where you can see it
          m.g.position.set(L.x + Math.cos(L.a) * sway, y + (m.r ?? 0) * 1.5 + (m.fly ? m.fly + Math.sin(t * 2.1) * 0.25 : 0) + (m.trot ? Math.abs(Math.sin(s.run * 3)) * m.trot : 0) + (m.shake ? Math.sin(t * 40) * m.shake * Math.min(1, L.v) : 0) + (m.r ? Math.max(0, Math.sin(s.run * 0.9)) * 0.12 * Math.min(1, L.v / 5) : 0), L.z - Math.sin(L.a) * sway);
          m.g.rotation.order = 'YXZ'; if (m.r || m.fly && !m.each) m.g.scale.setScalar(1.5);
          m.g.rotation.set(m.fly || m.r ? 0 : -Math.atan2(ahead - y, 0.8), L.a, m.r ? Math.sin(s.run * 0.35) * 0.12 : 0);
          if (m.r) m.spin.rotation.x += go / m.r / 1.5; else if (m.flat) { m.spin.rotation.y += dt * (2 + L.v); m.spin.rotation.x = 0.35; } else if (m.flap) m.flap.rotation.set(t * 3.1, t * 1.7, Math.sin(t * 5) * 0.5);
          if (m.head) m.head.rotation.x = L.v < 0.4 ? 0.3 + Math.sin(t * 1.2) * 0.15 : -0.1;
          m.each?.(t);
        } else if (L.kind === 'full') {
          const b = bars?.(true);
          m.g.visible = !!b;
          if (!b) continue;
          // Level, as far as it can be: it turns with the bike, and leans only half as much.
          m.g.position.copy(b.at); m.g.scale.setScalar(b.back ? 1.7 : 1); q.setFromAxisAngle(UP, b.yaw); m.g.quaternion.copy(b.turn).slerp(q, 0.5);
          m.set(L.r.left, L.tilt);
        } else if (L.kind === 'loose') m.all.forEach((c, i) => { const b = L.bits[i]; c.visible = !b.got && Math.hypot(b.x - at.x, b.z - at.z) < 160; if (c.visible) { c.position.set(b.x, ground(b.x, b.z) + 0.9 + Math.sin(L.t * 1.7 + i) * 0.45, b.z); c.rotation.set(L.t * 2.3 + i, L.t * 1.1 + i * 2, Math.sin(L.t * 3 + i)); } });
        else if (L.kind === 'line') {
          const top = p => V(p.x, world.height(p.x, p.z) + 3.1, p.z), pts = [V(L.from.x, world.height(L.from.x, L.from.z) + 2.2, L.from.z), ...L.posts.slice(0, L.r.n).map(top)], last = pts.at(-1), b = bars?.();
          if (b && Math.hypot(last.x - at.x, last.z - at.z) < 130) pts.push(b.at.clone());
          m.g.visible = true; stretch(m.wire, pts, 0.9);
        } else if (L.kind === 'round') {
          const b = bars?.(), near = Math.hypot(L.c.x - at.x, L.c.z - at.z) < L.R.r[1] + 6, top = V(L.c.x, ground(L.c.x, L.c.z) + (L.R.up ?? 1.1), L.c.z);
          m.wire.visible = !!L.R.rope && !!b && near; if (m.wire.visible) stretch(m.wire, [top, b.at], 0.15);
          if (!m.ducks.length) continue;
          const P = m.past, l = P[0];
          if (!l || Math.hypot(l[0] - at.x, l[1] - at.z) > 0.35) { P.unshift([at.x, at.z]); P.length = Math.min(P.length, 60); s.step = (s.step ?? 0) + 1; }
          // They fall in behind you one by one, a quarter turn each; till then they stand about the pump.
          const inn = Math.floor(Math.abs(L.r.turn) / 6.2832 * 11 / Math.max(1, L.R.turns - 1));
          m.ducks.forEach((d, i) => {
            const p = i < inn && near ? P[7 + i * 3] : null, w = i * 2.4, to = p ?? [L.c.x + Math.cos(w) * (1.6 + (i % 3) * 0.5), L.c.z + Math.sin(w) * (1.6 + (i % 3) * 0.5)], D = d.at ??= [...to], dx = to[0] - D[0], dz = to[1] - D[1], far = Math.hypot(dx, dz), go = Math.min(far, dt * Math.min(9, 1.5 + far * 2.5));
            if (far > 0.05) { D[0] += dx / far * go; D[1] += dz / far * go; d.yaw = Math.atan2(dx, dz); }
            d.root.visible = near || Math.hypot(L.c.x - at.x, L.c.z - at.z) < 90; d.root.scale.setScalar(1.25);
            d.root.position.set(D[0], ground(D[0], D[1]) + (far > 0.08 ? Math.abs(Math.sin(t * 14 + i)) * 0.03 : 0), D[1]); d.root.rotation.set(0, d.yaw ?? w, far > 0.08 ? Math.sin(t * 14 + i) * 0.12 : 0);
          });
        }
      }
    },
    // What happened, heard.
    heard(e, L) {
      const tone = o => sound.tone?.(o);
      if (e.kind === 'beat') {
        const v = 0.02 + 0.1 * e.near ** 1.5;
        if (L.thing === 'drip') { tone({ type: 'sine', freq: 1250, to: 620, len: 0.07, vol: v, wet: 0.6 }); tone({ at: 0.09, type: 'sine', freq: 900, to: 1500, len: 0.05, vol: v * 0.5, wet: 0.6 }); } else tone({ type: 'triangle', freq: 500, to: 480, len: 0.2, vol: v });
      } else if (e.kind === 'spill') tone({ noise: true, freq: 1800, len: 0.12, vol: 0.05 });
      else if (e.kind === 'got') { tone({ noise: true, freq: 3200, len: 0.06, vol: 0.06 }); tone({ type: 'triangle', freq: 520 + 60 * (e.n % 8), len: 0.12, vol: 0.05 }); }
      else if (e.kind === 'hook') { tone({ type: 'triangle', freq: 300, to: 180, len: 0.08, vol: 0.12 }); tone({ at: 0.05, type: 'sine', freq: 880, to: 860, len: 0.5, vol: 0.03, wet: 0.5 }); }
      else if (e.kind === 'quarter' || e.kind === 'turn') { const big = e.kind === 'turn'; tone({ type: 'square', freq: big ? 210 : 420, to: big ? 120 : 300, len: 0.05, vol: big ? 0.08 : 0.04 }); if (big && L.thing === 'ducks') for (const at of [0.12, 0.3]) tone({ at, type: 'sawtooth', freq: 310, to: 220, len: 0.12, vol: 0.035 }); }
      else if (e.kind === 'look') tone({ noise: true, freq: 500, len: 0.18, vol: 0.12 });
    },
  };
}
