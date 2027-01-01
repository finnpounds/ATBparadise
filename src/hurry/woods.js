// The jobs of No Hurry's third leg, drawn and run (leg3.js has who, where and the words): a ladder up the street and a floor of grapes on Monte Cassetta; a sweater for a tree, a bell for a lost boat and a lookout who wants to come down on Tallstem.
// None can be failed. Made by play.js, which lends its people, things and view, as creek.js.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg3.js';
import * as base from './leg.js';
import { bakeFlat } from '../partMesh.js';
import { catProp } from '../creature.js';
import { motorMesh } from '../motorMesh.js';
import { waterTop } from '../skyjobs.js';
import * as rides from '../rides.js';

const { hypot: hyp, sin, cos, PI, min, max, atan2, floor } = Math, WOOL = [0x7d5a9e, 0xd9a13a, 0xc8503c, 0x3f7f86, 0xe9dfc8, 0x5a7a46];
const LONG = 4.4, STRIPE = 0.5, HEM = 0.75, RING = 4.2;      // the ladder; a stripe's height, and where the lowest starts; how long one ring brings the boat on, in seconds
export function createWoods(k) {
  const { d, H, map, scene, prop, lay, stand, parked, drop, say, look, lookAt, keep, pay, folk, act, junk, put, box, rod, fair } = k, { bike, state } = d, ground = (x, z) => world.height(x, z), J = id => H.jobs[id], jobs = L.JOBS3.filter(j => j.map === map), job = id => jobs.find(j => j.id === id);
  const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); }, dist = (p, q) => hyp(p.x - q.x, p.z - q.z), near = (p, r) => dist(p, d.you()) < r, riding = () => dist(bike, d.you()) < 0.8, ease = (dt, s) => min(1, dt * s);
  let T = 0;

  function ask(j) {
    if (j.id === 'ladder') { H.hung = 0; }
    say(j.who, j.ask, 9); H.jobs[j.id] = 'on'; keep();
    if (j.id === 'horn') { foggy(true); setTimeout(bell, 7500); }
    if (j.id === 'lookout') setTimeout(pick, 6500);
  }

  // ---- A long ladder, up a street hung with washing ----
  const cloth = {
    shirts: g => { for (const [z, c] of [[-0.75, 0xe9e4d6], [0.1, 0x7fa3c0], [0.9, 0xd98a6a]]) { box(g, 0.05, 0.62, 0.5, c, 0, -0.36, z); for (const s of [-1, 1]) box(g, 0.05, 0.3, 0.17, c, 0, -0.2, z + s * 0.32, s * 0.5); } },
    sausages: g => { for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; put(g, new THREE.SphereGeometry(0.085, 8, 6), i % 2 ? 0xa8452f : 0xb8553a, 0, -0.12 - 0.42 * (1 - u * u), u * 1.05).scale.set(1, 1, 1.7); } },
    pants: g => { box(g, 0.06, 0.4, 1.3, 0xf4f0e4, 0, -0.24, 0); for (const s of [-1, 1]) box(g, 0.06, 0.6, 0.56, 0xf4f0e4, 0, -0.66, s * 0.36); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(g, new THREE.SphereGeometry(0.05, 6, 5), 0xd86a7a, 0.03, -0.2 - i * 0.19, s * (0.25 + 0.08 * (i % 2))); },
  };
  const rungs = () => flat(g => { for (const s of [-1, 1]) box(g, 0.05, 0.08, LONG, 0xc79a5e, s * 0.2, 0, 0); for (let i = 0; i < 13; i++) rod(g, 0.018, 0.018, 0.4, 0xa87c47, 0, 0, -LONG / 2 + 0.2 + i * 0.333, 0, 0, PI / 2); });
  function ladder(dt, j) {
    const on = J('ladder') === 'on', got = H.hung ?? 0, over = J('ladder') === 'done', close = near(j.to, 190);
    j.lines.forEach((q, i) => {
      const there = close && !(got > i || over);
      prop(`posts${i}`, close, () => lay(flat(g => { for (const z of [-3.6, 3.6]) rod(g, 0.045, 0.055, 2.9, 0x8d6636, 0, 1.45, z); box(g, 0.015, 0.015, 7.2, 0xe9e4d6, 0, 2.82, 0); }), q.x, -181));
      const c = prop(`wash${i}`, there, () => lay(flat(cloth[q.hang]), q.x, -181, 0, 2.8)); if (c) c.rotation.z = 0.12 * sin(T * 1.7 + i);
    });
    stand('Teodora', near(j.to, 120) ? j.to : null, dt);
    prop('barrel', close, () => lay(flat(g => { rod(g, 0.3, 0.26, 0.72, 0x8d6636, 0, 0.36, 0); for (const y of [0.16, 0.56]) rod(g, 0.305, 0.305, 0.05, 0x4a4f53, 0, y, 0); }), j.cat.x, j.cat.z));
    const cat = prop('pio', close, () => { const c = catProp('ginger'), g = new THREE.Group(); g.add(c.root); g.userData.c = c; return g; });
    // The ladder, on your shoulder: up at the front, so that it goes through everything.
    const g = prop('ladder', on || over && close, () => { const g = new THREE.Group(); g.add(rungs()); for (const [i, q] of j.lines.entries()) { const h = flat(cloth[q.hang]); h.position.set(0, -0.03, LONG / 2 - 0.25 - i * 0.62); h.rotation.y = 0.25 * (i - 1); h.scale.setScalar(0.85); g.add(h); } g.rotation.order = 'YXZ'; return g; });
    if (g) for (let i = 0; i < 3; i++) { g.children[1 + i].visible = on && got > i; g.children[1 + i].rotation.z = 0.2 * sin(T * 5 + i) * min(1, hyp(bike.vx, bike.vz) / 5); }
    const s = sin(bike.heading), c = cos(bike.heading);
    if (on) {
      g.position.set(bike.x - c * 0.32, bike.y + 1.62, bike.z + s * 0.32); g.rotation.set(-0.36 - (bike.pitch ?? 0), bike.heading, -(bike.lean ?? 0) * 0.6);
      j.lines.forEach((q, i) => { if (i === (H.hung ?? 0) && Math.abs(bike.x - q.x) < 2.4 && Math.abs(bike.z + 181) < 7) { H.hung = i + 1; d.toast(q.say, 4); d.sound.pickup?.(); keep(); } });
      if (!H.pio && near(j.cat, 6.5)) { H.pio = 1; d.toast(j.hop, 4); d.sound.pickup?.(); keep(); }
    } else if (g) { g.position.set(j.to.x + 1.7, ground(j.to.x + 1.7, j.to.z - 0.6) + 0.1, j.to.z - 0.6); g.rotation.set(0, 0.3, 0); }
    if (cat) { const up = H.pio && g, a = cat.userData.at ??= { f: up ? 1 : 0 }; a.f += ((up ? 1 : 0) - a.f) * ease(dt, 3); const y0 = ground(j.cat.x, j.cat.z) + 0.74; let x = j.cat.x, y = y0, z = j.cat.z, yaw = -1.6;
      if (over) { x = j.to.x - 0.75; z = j.to.z + 0.35; y = ground(x, z); yaw = -1.2; } else if (up) { const b = -1.1, X = g.position.x + s * b * cos(0.36), Z = g.position.z + c * b * cos(0.36), Y = g.position.y + b * sin(0.36) + 0.06; x += (X - x) * a.f; z += (Z - z) * a.f; y += (Y - y) * a.f + sin(a.f * PI) * 0.7; yaw = bike.heading; }
      cat.position.set(x, y, z); cat.rotation.set(0, yaw, 0); cat.userData.c.pose({ sit: 1, lie: 0, pitch: 0, headDown: 0, headYaw: 0.6 * sin(T * 0.9), tail: 1 + 0.3 * sin(T * 2) }); }
  }

  // ---- A floor of grapes: any skid on it counts, and what is under the wheel goes flat ----
  const drape = (P, up, c, nx, nz) => { const G = new THREE.PlaneGeometry(P.long, P.wide, nx, nz).rotateX(-PI / 2), p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(P.x + p.getX(i), P.z + p.getZ(i)) - ground(P.x, P.z) + up); G.computeVertexNormals(); return new THREE.Mesh(G, new THREE.MeshLambertMaterial({ color: c, flatShading: true })); };
  let bunch = null, wine = 0, said = 0;
  const M4 = new THREE.Matrix4(), tint = new THREE.Color();
  function grapes(dt, j) {
    const P = j.tarp, want = near(P, 120), over = J('grapes') === 'done', n = 900;
    const g = prop('grapes', want, () => {
      const g = new THREE.Group(); g.add(drape(P, 0.05, 0xe9dfc8, 28, 10)); const y0 = ground(P.x, P.z);
      g.add(flat(b => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = (i - 3) * 2; box(b, 2.02, 0.16, 0.12, 0x8d6636, x, ground(P.x + x, P.z + s * P.wide / 2) - y0 + 0.08, s * P.wide / 2); } rod(b, 0.5, 0.45, 0.7, 0x8d6636, -8.4, ground(P.x - 8.4, P.z + 1.4) - y0 + 0.35, 1.4); rod(b, 0.44, 0.44, 0.03, 0x4a2348, -8.4, ground(P.x - 8.4, P.z + 1.4) - y0 + 0.68, 1.4); for (const [x, z] of [[8.4, 1.2], [8.9, 0.2]]) { const y = ground(P.x + x, P.z + z) - y0; box(b, 0.8, 0.4, 0.55, 0xb98d55, x, y + 0.2, z); for (let i = 0; i < 9; i++) put(b, new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? 0x5a2f6a : 0x6d3a78, x - 0.28 + (i % 4) * 0.19, y + 0.42, z - 0.15 + floor(i / 4) * 0.15); } }));
      const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), n); bunch = Array.from({ length: n }, (_, i) => { const a = (i * 0.754878) % 1, b = (i * 0.56984 + 0.3) % 1, x = (a - 0.5) * (P.long - 0.7), z = (b - 0.5) * (P.wide - 0.5); return { x, z, y: ground(P.x + x, P.z + z) - y0 + 0.05, flat: over || (H.grapes ?? 0) / j.metres > (i * 0.381966) % 1 }; });
      g.add(m); g.userData.m = m; bunch.forEach((q, i) => mash(m, q, i)); return lay(g, P.x, P.z);
    });
    stand('Amalia', near(j.at, 120) ? j.at : null, dt);
    if (!g || J('grapes') !== 'on') return;
    const x = bike.x - sin(bike.heading) * 0.5, z = bike.z - cos(bike.heading) * 0.5, u = x - P.x, v = z - P.z, on = Math.abs(u) < P.long / 2 && Math.abs(v) < P.wide / 2 && bike.grounded;
    if (!on) { wine = 0; return; }
    const was = H.grapes ?? 0, fast = hyp(bike.vx, bike.vz); let hit = 0;
    if (bike.skid) H.grapes = was + fast * dt;
    const wide = bike.skid ? 0.55 : 0.14; bunch.forEach((q, i) => { if (!q.flat && hyp(q.x - u, q.z - v) < wide) { q.flat = true; hit++; mash(g.userData.m, q, i); } }); if (hit) { g.userData.m.instanceMatrix.needsUpdate = g.userData.m.instanceColor.needsUpdate = true; if ((wine -= hit) < -14) { wine = 0; d.sound.splash?.(0.12); } }
    const f = (H.grapes ?? 0) / j.metres; if (f > 0.12 && said < 1) { said = 1; say(j.who, j.first, 4); } else if (f > 0.55 && said < 2) { said = 2; say(j.who, j.half, 4); }
    if (floor(was * 4) !== floor((H.grapes ?? 0) * 4)) d.changed();
    if (f >= 1) { act(folk.get(j.who), 'cheer'); pay(j, j.pay, [j.who, j.done]); }
  }
  function mash(m, q, i) { M4.makeScale(q.flat ? 1.9 : 1, q.flat ? 0.12 : 1, q.flat ? 1.9 : 1).setPosition(q.x, q.y + (q.flat ? 0.012 : 0.07), q.z); m.setMatrixAt(i, M4); m.setColorAt(i, tint.set(q.flat ? 0x5a1f4a : [0x5a2f6a, 0x6d3a78, 0x4a2a62][i % 3])); }

  // ---- A sweater for a tree: ride round it with the wool on your bike ----
  let angle = null, thread = null;       // r: how wide the trunk is as it is drawn (measured off a picture), a good deal wider than what you bump into
  function sweater(dt, j) {
    const C = j.tree, s = J('sweater'), done = s === 'done' ? j.laps : H.laps ?? 0, t = world.TREES.find(q => hyp(q[0] - C.x, q[1] - C.z) < 0.5), S = t?.[2] ?? 2.9, r = y => { const v = y / S; return 0.62 * S * (v < 0.45 ? 0.6 - 0.51 * v : 0.367 - 0.044 * (v - 0.45)) + 0.05; }, y0 = ground(C.x, C.z);
    const g = prop('knit', near(C, 170), () => { const g = new THREE.Group(); for (let i = 0; i < j.laps; i++) g.add(flat(b => { for (let n = 0; n < 4; n++) { const y = HEM + (i + n / 4) * STRIPE; put(b, new THREE.CylinderGeometry(r(y + STRIPE / 4) + 0.04 * ((n + 1) % 2), r(y) + 0.04 * (n % 2), STRIPE / 4 + 0.005, 18), WOOL[i], 0, y + STRIPE / 8, 0); } }));
      const top = flat(b => { const a = atan2(j.at.x - C.x, j.at.z - C.z), end = HEM + j.laps * STRIPE; for (let i = 0; i < j.laps; i++) { const y = HEM + (i + 0.5) * STRIPE; put(b, new THREE.SphereGeometry(0.1, 8, 6), 0xf4efe0, sin(a) * (r(y) + 0.05), y, cos(a) * (r(y) + 0.05)); } put(b, new THREE.TorusGeometry(r(end) + 0.04, 0.1, 6, 18), WOOL[0], 0, end, 0, PI / 2); }); g.add(top); return lay(g, C.x, C.z); });
    if (g) for (let i = 0; i <= j.laps; i++) g.children[i].visible = i < j.laps ? done >= i + 1 : s === 'done';
    stand('Wynn', near(j.at, 120) ? j.at : null, dt); prop('basket', near(j.at, 100), () => lay(flat(b => { rod(b, 0.3, 0.24, 0.3, 0xb98d55, 0, 0.15, 0); WOOL.forEach((c, i) => put(b, new THREE.SphereGeometry(0.13, 8, 6), c, 0.15 * sin(i * 1.05), 0.33 + 0.05 * (i % 2), 0.15 * cos(i * 1.05))); }), j.at.x - 0.8, j.at.z + 0.3));
    const on = s === 'on', m = dist(bike, C), tied = on && riding() && m < 14;
    if (tied && !thread) { const G = new THREE.PlaneGeometry(1, 1, 8, 1); thread = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: WOOL[0], side: THREE.DoubleSide })); thread.frustumCulled = false; scene.add(thread); }
    if (!tied) { angle = null; if (thread) { junk(thread); thread = null; } return; }
    const a = atan2(bike.x - C.x, bike.z - C.z); if (angle !== null && m < 9) { const turn = atan2(sin(a - angle), cos(a - angle)), way = H.way ??= Math.sign(turn) || 1, was = H.laps ?? 0; H.laps = max(floor(was + 1e-6), was + turn * way / (2 * PI)); if (turn * way < -0.02 && was - floor(was) < 0.01) H.way = -way;      // either way round; back the other way takes out only the stripe you are on
      if (floor(H.laps) > floor(was)) { d.sound.ting?.(440 + 70 * floor(H.laps), 0.12); keep(); if (floor(H.laps) === 3) say(j.who, j.half, 4); if (H.laps >= j.laps) { act(folk.get(j.who), 'cheer'); look({ x: C.x, y: y0 + 1.7, z: C.z, ex: C.x + (j.at.x - C.x) * 1.35 + 1.5, ez: C.z + (j.at.z - C.z) * 1.35 - 1 }); k.hold(5); pay(j, j.pay, [j.who, j.done]); } } }
    angle = a; thread.material.color.set(WOOL[min(j.laps - 1, floor(done))]); const p = thread.geometry.attributes.position, h = HEM + min(done, j.laps - 0.1) * STRIPE, w = r(h), way = H.way ?? 1, e = a - way * 1.1; for (let i = 0; i < 9; i++) { const f = i / 8, X = C.x + sin(e) * w * (1 - f) + (bike.x - sin(bike.heading) * 0.5 - C.x) * f, Y = y0 + h * (1 - f) + (bike.y + 0.8 - y0) * f - 0.25 * sin(f * PI), Z = C.z + cos(e) * w * (1 - f) + (bike.z - cos(bike.heading) * 0.5 - C.z) * f; p.setXYZ(i, X, Y + 0.02, Z); p.setXYZ(i + 9, X, Y - 0.02, Z); } p.needsUpdate = true;
  }

  // ---- The foghorn is broken: your bell will have to do ----
  let boat = null, go = 0, rings = 0, fog = false;
  function foggy(on) { if (fog === on) return; fog = on; if (on) Object.assign(state.weather, { raining: false, kind: null, sky: 'fog', next: 1800 }); else fair(); d.hour(state.clock); }
  function bell() { const j = job('horn'); if (J('horn') !== 'on') return; if ((state.build.bell ?? 'none') === 'none') { say(j.who, j.lend, 5); base.fit(state, 'bell', 'swann-lid-bell', 1); d.refit(); keep(); } d.toast('Ring your bell: T, or R3.', 6); }
  const afloat = (g, x, z, a, v) => { g.position.set(x, waterTop(x, z) + 0.04 * sin(T * 1.3), z); g.rotation.set(0.02 * sin(T * 1.1) - 0.012 * v, a, 0.03 * sin(T * 0.9)); if (g.userData.lights) g.userData.lights.visible = true; };
  const hers = () => motorMesh({ kind: 'lobster', color: 0x3f6f94, name: 'Four O’Clock' });
  function horn(dt, j) {
    const s = J('horn'), on = s === 'on', [[X, Z], [x1, z1]] = j.far, long = hyp(x1 - X, z1 - Z), at = H.boat ?? 0;
    stand('Roscoe', near(j.at, 140) ? j.at : null, dt); stand('Ilde', s === 'done' && near(j.at, 140) ? { x: j.at.x + 2.2, z: j.at.z + 2.6, a: -2.4 } : null, dt);
    if (on) foggy(near(j.at, 220));
    const g = prop('hers', (on || s === 'done') && near(j.post, 260), hers); if (!g) return;
    if (on && go > 0) { go -= dt; H.boat = min(1, at + 6.5 * dt / long); if (floor(at * 25) !== floor(H.boat * 25)) d.save(); if (H.boat >= 1) { d.sound.horn?.(0.5, 1.2); pay(j, j.pay, ['Ilde', j.done]); setTimeout(() => say(j.who, j.after, 5), 6000); setTimeout(() => foggy(false), 9000); } }
    const f = s === 'done' ? 1 : H.boat ?? 0; afloat(g, X + (x1 - X) * f, Z + (z1 - Z) * f, atan2(x1 - X, z1 - Z), go > 0 ? 1 : 0);
  }
  function rang() {
    const j = job('horn'); if (!j || J('horn') !== 'on' || !near(j.post, 45)) return;
    if (go < RING - 1) { go = RING; const n = rings++; if (n % 2 === 0) setTimeout(() => { d.sound.horn?.(0.12 + 0.3 * (H.boat ?? 0), 1.2); if (J('horn') === 'on' && n / 2 < j.heard.length) say(j.who, j.heard[n / 2], 4); }, 1300); }
  }
  // Her boat goes out again, the morning she puts you off. at: 0 waking, 1 riding.
  let gone = 0;
  function leaving(way, at) {
    if (!way) return; const want = at === 0 || at === 1 && gone < 1, g = prop('leaving', want && near({ x: way[0][0], z: way[0][1] }, 260), hers); if (!g) return;
    const [[x0, z0], [x, z]] = way; if (at === 1 || T > 14) gone = min(1, gone + dtWas * 4 / hyp(x - x0, z - z0)); afloat(g, x0 + (x - x0) * gone, z0 + (z - z0) * gone, atan2(x - x0, z - z0), 1); g.visible = gone < 1;
  }
  let dtWas = 0;

  // ---- Lettie, a bike with no brakes, and the way down ----
  function pick() {
    const j = job('lookout'); if (H.brakes || d.menuUp() || !near(j.at, 14)) return; lookAt({ x: j.stand.x, z: j.stand.z }, 0.6, 3, 0.4);
    k.flip('Brakes for Lettie', L.brakesFor().map(o => ({ part: ['brakes', o.id], built: () => L.letties(o.id), label: L.nameOf(o), note: o.say, go() { look(); H.brakes = o.id; d.sound.pickup?.(); drop('letties'); keep(); say(j.who, j.on, 7); } })), { take: 'These', other: 'See them on her bike' });
  }
  function together() {
    const j = job('lookout'), way = rides.track(j.stand, j.to); say(j.who, j.go, 4); drop('letties');
    k.escort({ way, from: j.stand, to: j.to, list: [{ who: j.who, build: L.letties(H.brakes) }], lines: j.lines.map(q => [j.who, q]), end() { k.apart(); k.film('lookout', () => pay(j, j.pay, [j.who, j.done])); } }); off = true;
  }
  let off = false;
  function lookout(dt, j) {
    const s = J('lookout'); if (s === 'done') off = false;
    if (!off) stand('Lettie', s === 'done' ? j.there : j.at, dt); else stand('Lettie', null, dt);
    const S = s === 'done' ? { x: j.there.x + 1.1, z: j.there.z + 0.4, a: 1 } : j.stand; parked('letties', !off && near(S, 110), L.letties(H.brakes), S.x, S.z, S.a, 0.08);
  }

  const run = { ladder, grapes, sweater, horn, lookout };
  const open = () => map !== 'redwood' || H.step === 'done3' || base.STEPS.indexOf(H.step) > base.STEPS.indexOf('done3');      // on Tallstem they wait until you have ridden in
  function frame(dt) { T += dt; dtWas = dt; if (open()) for (const j of jobs) { if (j.id === 'ladder') stand(j.who, near(j.at, 120) ? j.at : null, dt); run[j.id](dt, j); } }
  function here(add, by) {
    if (open()) for (const j of jobs) {
      const s = J(j.id);
      if (!s && by(j.at, 6) && !(j.id === 'lookout' && k.busy())) add(j.who, `talk to ${j.who}`, `talks to ${j.who}`, () => ask(j));
      if (s !== 'on') continue;
      if (j.id === 'ladder' && by(j.to, 6)) add('Teodora', 'give Teodora the ladder', 'gives Teodora the ladder', () => { H.hung = 3; H.pio = 1; pay(j, j.pay, ['Teodora', j.done]); setTimeout(() => say('Teodora', j.after, 4), 7500); });
      if (j.id === 'horn' && by(j.at, 6)) add('Roscoe', 'ask about the bell', 'asks about the bell', bell);
      if (j.id === 'lookout' && !k.busy() && by(j.at, 9)) add('Lettie', H.brakes ? 'ride down with Lettie' : 'pick Lettie some brakes', H.brakes ? 'rides down with Lettie' : 'picks brakes', () => H.brakes ? together() : pick());
    }
  }
  return { frame, here, rang, leaving };
}
