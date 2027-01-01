// The jobs of No Hurry's fourth leg, drawn and run (leg4.js has who, where and the words): a monster to be, a dog to dry, a fork that isn't a fork, a cow who comes to a clicking wheel, and Una, who is going round the world.
// None can be failed. Made by play.js, which lends its people, things and view, as creek.js.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg4.js';
import * as base from './leg.js';
import { PARTS, title } from '../catalogue.js';
import { bakeFlat } from '../partMesh.js';
import { loneFork } from '../forkcrown.js';
import { buildDog } from '../dog.js';
import { pose } from '../creature.js';
import { cow } from '../livestock.js';
import { BREEDS } from '../herds.js';
import * as rides from '../rides.js';

const { hypot: hyp, sin, cos, PI, min, max, atan2, floor, abs } = Math, wrap = a => atan2(sin(a), cos(a));
export function createGlen(k) {
  const { d, H, map, scene, prop, lay, stand, parked, drop, say, look, lookAt, keep, pay, folk, act, put, box, rod } = k, { bike, state } = d, ground = (x, z) => world.height(x, z), J = id => H.jobs[id], jobs = L.JOBS4.filter(j => j.map === map), job = id => jobs.find(j => j.id === id);
  const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); }, dist = (p, q) => hyp(p.x - q.x, p.z - q.z), near = (p, r) => dist(p, d.you()) < r, riding = () => dist(bike, d.you()) < 0.8, ease = (dt, s) => min(1, dt * s), pace = () => hyp(bike.vx, bike.vz);
  let T = 0, hush = 0;
  // Something on your back or over your shoulder: right and up of the middle of the bike, back along it.
  const worn = (g, r, up, back, tip = 0, turn = 0) => { const s = sin(bike.heading), c = cos(bike.heading); g.rotation.order = 'YXZ'; g.position.set(bike.x - c * r - s * back, bike.y + up, bike.z + s * r - c * back); g.rotation.set(tip - (bike.pitch ?? 0), bike.heading + turn, -(bike.lean ?? 0) * 0.7); };

  function ask(j) {
    say(j.who, j.ask, 9); H.jobs[j.id] = 'on'; keep();
    if (j.id === 'dog') setTimeout(() => d.toast(j.wet, 4), 4500);
    if (j.id === 'flora' && !clicks()) setTimeout(() => { say(j.who, j.card, 6); }, 7500);
    if (j.id === 'una') setTimeout(hubs, 7000);
  }

  // ---- A monster, for the visitors: slowly along the sand, where they can see you ----
  const GREEN = 0x4c7d52, PALE = 0xb9c98a;
  function neck() {
    return flat(g => {
      let y = 0, z = 0; for (let i = 0; i < 12; i++) { const u = i / 11, a = 0.42 - 0.75 * u, r = 0.2 - 0.075 * u; put(g, new THREE.SphereGeometry(r, 9, 7), i % 2 ? GREEN : 0x568a5b, 0, y, z).scale.set(1, 1.15, 1); if (i % 2) put(g, new THREE.ConeGeometry(0.05, 0.13, 5), 0xd98a3a, 0, y + 0.05, z - r - 0.02, -1.4 - a); put(g, new THREE.SphereGeometry(r * 0.75, 7, 5), PALE, 0, y - 0.02, z + r * 0.42); y += 0.145 * cos(a); z += 0.145 * sin(a) * -1; }
      z += 0.1; put(g, new THREE.SphereGeometry(0.2, 10, 8), GREEN, 0, y, z).scale.set(0.95, 0.8, 1.15); put(g, new THREE.SphereGeometry(0.16, 9, 7), 0x568a5b, 0, y - 0.05, z + 0.24).scale.set(1, 0.7, 1.1);
      box(g, 0.2, 0.016, 0.03, 0x7a2f3a, 0, y - 0.07, z + 0.4); for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(0.062, 8, 6), 0xfdf8ee, s * 0.1, y + 0.15, z + 0.08); put(g, new THREE.SphereGeometry(0.03, 7, 5), 0x1b1817, s * 0.11, y + 0.16, z + 0.135); for (let i = -1; i < 2; i++) box(g, 0.012, 0.07, 0.012, 0x1b1817, s * 0.1 + i * 0.03, y + 0.235, z + 0.1, 0.3, 0, -i * 0.4); put(g, new THREE.ConeGeometry(0.035, 0.12, 5), 0xd98a3a, s * 0.09, y + 0.2, z - 0.06); }
    });
  }
  const hump = r => flat(g => { put(g, new THREE.SphereGeometry(r, 10, 7), GREEN, 0, 0, 0).scale.set(0.62, 1, 1.15); for (let i = -1; i < 2; i++) put(g, new THREE.ConeGeometry(0.07, 0.18, 5), 0xd98a3a, 0, r * cos(i * 0.5) + 0.03, r * 1.1 * sin(i * 0.5), i * 0.5); });
  let flash = null, shy = 0, posing = 0;
  function monster(dt, j) {
    const s = J('monster'), on = s === 'on', worn1 = on || T < posing, here = near(j.at, 170);
    stand('Murdo', here ? j.at : null, dt);
    j.visitors.forEach(([x, z], i) => stand(`Visitor ${i + 1}`, here && s !== 'done' || s === 'done' && here && near(j.mid, 120) ? { x, z, a: 0.25 * (1 - i) } : null, dt));
    const g = prop('neck', worn1, neck), a = prop('hump1', worn1, () => hump(0.5)), b = prop('hump2', worn1, () => hump(0.36));      // kept on for the photo
    if (g) { worn(g, 0, 1.5, 0.1, 0.05 * sin(T * 2)); [[a, 1.9, 0.5], [b, 3.1, 0.36]].forEach(([h, back, r], i) => { const X = bike.x - sin(bike.heading) * back, Z = bike.z - cos(bike.heading) * back; h.position.set(X, ground(X, Z) + r * 0.35 + 0.05 * sin(T * 3 - i * 1.2) * min(1, pace()), Z); h.rotation.set(0, bike.heading, 0); }); }
    if (flash) { flash.t -= dt; flash.m.visible = flash.t > 0; if (flash.t <= 0) { scene.remove(flash.m); flash.m.geometry.dispose(); flash = null; } }
    if (!on) return;
    const S = j.sand, there = bike.x > S.x0 && bike.x < S.x1 && bike.z > S.z0 && bike.z < S.z1 && riding(), v = pace(), was = H.seen ?? 0; if (!there || v < 0.7) return;
    if (v > j.slow) { if (T > shy) { shy = T + 7; say(j.who, j.fast, 4); } return; }
    H.seen = was + v * dt; const n = floor(H.seen / 11); if (floor(was / 11) !== n || was === 0) { const q = j.visitors[n % 3], m = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(q[0], ground(...q) + 1.5, q[1] + 0.3); scene.add(m); if (flash) scene.remove(flash.m); flash = { m, t: 0.16 }; d.sound.click?.(); if (n && n <= j.seen.length) say(j.who, j.seen[n - 1], 4); }
    if (floor(was) !== floor(H.seen)) d.changed();
    if (H.seen >= j.metres) { for (let i = 1; i < 4; i++) act(folk.get(`Visitor ${i}`), 'cheer'); posing = T + 7; look({ get x() { return bike.x; }, get y() { return bike.y + 1.6; }, get z() { return bike.z; }, get ex() { return bike.x - 3; }, get ez() { return bike.z - 9; } }); k.hold(6); pay(j, j.pay, [j.who, j.done]); setTimeout(() => say(j.who, j.after, 5), 8500); }
  }

  // ---- A wet dog ----
  const COAT = [0xf3eee2, 0xe9e2d2, 0xfaf6ec];
  function bran() {
    const a = buildDog(['Bran', 0xe6decb, 0xf6f1e4, 0x2f6f9a]), g = new THREE.Group(), fluff = new THREE.Group();
    fluff.add(flat(b => { for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + 0.5) / 26, r = Math.sqrt(1 - y * y), t = i * 2.4; put(b, new THREE.IcosahedronGeometry(0.17, 0), COAT[i % 3], 0.27 * r * cos(t), 0.3 * y, 0.3 * r * sin(t), i, i * 2, 0); } }));
    g.add(a.root, fluff); g.userData = { a, fluff }; return g;
  }
  let shaken = 0;
  function dog(dt, j) {
    const s = J('dog'), on = s === 'on', f = s === 'done' ? 1 : min(1, (H.dry ?? 0) / j.metres), here = near(j.at, 120); stand('Senga', here ? j.at : null, dt);
    const g = prop('bran', on || here, bran); if (!g) return; const { a, fluff } = g.userData;
    if (on) { worn(g, 0, 0.86, 0.5, 0.02 * sin(T * 9)); } else { const x = j.at.x + 0.9, z = j.at.z + 0.7; g.position.set(x, ground(x, z), z); g.rotation.set(0, 1.4, s ? 0 : 0.1 * sin(T * 26) * max(0, sin(T * 0.9) * 3 - 2)); }
    const v = on ? pace() : 0; pose(a, { sit: 1, lie: 0, headYaw: on ? 0.35 * sin(T * 0.7) : 0.3 * sin(T), headDown: 0, tail: 0.8 + 0.5 * sin(T * 9) }); g.scale.setScalar(1); fluff.scale.setScalar(0.25 + 0.95 * f); fluff.scale.z *= 1 + 0.02 * min(8, v); fluff.position.set(0, 0.3 + 0.06 * f, 0.02); fluff.visible = f > 0.08;
    if (!on || !riding()) return;
    const was = H.dry ?? 0; if (was >= j.metres) return;
    if (v >= j.fast) { H.dry = was + v * dt; const n = q => floor(q / j.metres * 100); if (n(was) !== n(H.dry)) d.changed(); const m = floor(H.dry / j.metres * 3); if (m !== floor(was / j.metres * 3) && H.dry > 1) { d.toast([null, j.mid, j.most, j.dry][min(3, m)], 5); d.sound.woof?.(0, 3); keep(); } }
    else if (T > shaken && v > 2 && was < 40) { shaken = T + 12; d.toast('He’d like it faster.', 3); }
  }

  // ---- A fork ----
  const hay = () => flat(g => { rod(g, 0.018, 0.02, 1.5, 0xb98d55, 0, 0, 0, PI / 2); box(g, 0.3, 0.025, 0.025, 0x3c4146, 0, 0, 0.77); for (const x of [-0.14, 0, 0.14]) rod(g, 0.009, 0.005, 0.42, 0x565c62, x, 0.02, 0.97, PI / 2 - 0.1); });
  const FIRST = 'fk-both-hands';
  function fork(dt, j) {
    const s = J('fork'), here = near(j.at, 130); stand('Ailsa', here ? { ...j.at, x: j.at.x - 1.3 } : null, dt);
    prop('table', here, () => lay(flat(b => { rod(b, 0.55, 0.55, 0.05, 0xb98d55, 0, 0.74, 0); rod(b, 0.05, 0.07, 0.72, 0x4a4f53, 0, 0.36, 0); rod(b, 0.3, 0.34, 0.04, 0x4a4f53, 0, 0.02, 0); rod(b, 0.27, 0.27, 0.02, 0xf4efe0, 0, 0.78, 0); rod(b, 0.24, 0.19, 0.1, 0xd9a55a, 0, 0.84, 0); for (let i = 0; i < 9; i++) put(b, new THREE.SphereGeometry(0.035, 6, 5), 0xc98f45, 0.22 * sin(i * 0.698), 0.89, 0.22 * cos(i * 0.698)); rod(b, 0.05, 0.04, 0.12, 0x3f7f86, 0.36, 0.83, 0.2); }), j.at.x, j.at.z));
    const a = prop('fork1', here && !s || s === 'on' && !H.forked, () => { const g = new THREE.Group(); const f = loneFork(PARTS.fork.find(p => p.id === FIRST), c => new THREE.MeshLambertMaterial({ color: c })); f.position.y = -0.3; g.add(f); return g; }), b = prop('hay', s === 'on' && !!H.forked || s === 'done' && here, hay);
    if (a) { if (s) worn(a, 0.24, 1.3, 0.2, -0.5); else { a.position.set(j.at.x + 0.05, ground(j.at.x, j.at.z) + 1.13, j.at.z); a.rotation.set(0, 0.5, PI); } }
    if (b) { if (s === 'on') worn(b, 0.26, 1.45, 0.1, -0.45); else { b.position.set(j.at.x + 0.1, ground(j.at.x, j.at.z) + 1.35, j.at.z + 0.4); b.rotation.set(0.9, PI - 0.2, 0); } }
  }
  function smithy(j) {
    const list = L.forksFor(state.build); look(); say('Rory', j.back, 8);
    const done = () => { look(); H.forked = 1; drop('fork1'); keep(); setTimeout(() => say('Rory', j.give, 5), 900); };
    setTimeout(() => k.flip('A fork, bent while you wait', [...list.map(p => ({ part: ['fork', p.id], label: title(p), note: p.says ?? 'It fits', go() { base.fit(state, 'fork', p.id, 1); d.refit(); d.sound.clank?.(); setTimeout(() => d.sound.clank?.(), 350); d.toast(`${title(p)}: on. It’s still warm.`, 4); done(); } })), { bike: state.build, label: 'I like mine', note: 'He understands', go: done }], { take: 'Take it', other: 'See it on your bike' }), 5200);
  }

  // ---- Flora, who comes to a wheel clicking ----
  const clicks = () => !!(bike.tune.hub?.loud && bike.tune.hub.points);      // with a silent one, a playing card in the spokes does it
  let F = null, heard = 0;
  function flora(dt, j) {
    const s = J('flora'), on = s === 'on', end = s === 'done', from = H.flora ?? [j.cow.x, j.cow.z], at = F ?? { x: end ? j.to.x + 1 : from[0], z: end ? j.to.z + 5 : from[1] };
    stand('Struan', end ? (near(j.there, 120) ? j.there : null) : on && near(j.to, 90) ? j.there : near(j.at, 120) ? j.at : null, dt);
    const g = prop('flora', near(at, 130), () => { const c = cow(BREEDS.cow.highland, 1.42, 4), h = new THREE.Group(); h.add(c.g); c.g.add(flat(b => { for (const q of [-1, 1]) for (let i = 0; i < 9; i++) box(b, 0.05, 0.42 + 0.1 * (i * 7 % 3), 0.17, i % 2 ? 0xb87339 : 0x96562a, q * 0.33, 0.72 + 0.05 * (i % 2), -0.68 + i * 0.17, 0, 0, q * 0.12); }));      // her coat, down past her knees
      c.head.add(flat(b => { for (let i = -3; i <= 3; i++) box(b, 0.055, 0.3 - 0.03 * abs(i), 0.05, i % 2 ? 0xb87339 : 0xa5612d, i * 0.045, 0.07, 0.9, -0.12); for (const q of [-1, 1]) { rod(b, 0.05, 0.035, 0.42, 0xe8e0c8, q * 0.36, 0.2, 0.62, 0, 0, q * 1.45); rod(b, 0.035, 0.008, 0.36, 0xd8cda8, q * 0.6, 0.36, 0.62, 0, 0, -q * 0.35); } })); h.userData.c = c; return h; }); if (!g) return;
    F ??= { x: at.x, z: at.z, a: 0.6, v: 0, step: 0, eat: 1 }; const c = g.userData.c, m = dist(F, bike), v = pace();
    const click = on && riding() && v > 1 && !bike.pedalling && bike.grounded; if (click) heard = T; const come = on && T - heard < 1.4 && m < 45, want = come && m > 3.4 ? min(7.5, v + (m > 7 ? 2 : 0.2) , (m - 3) * 2) : 0;
    F.v += (want - F.v) * ease(dt, 2.5); if (F.v > 0.05) { const a = atan2(bike.x - F.x, bike.z - F.z); F.a += wrap(a - F.a) * ease(dt, 4); F.x += sin(F.a) * F.v * dt; F.z += cos(F.a) * F.v * dt; F.step += F.v * dt; }
    F.eat += ((F.v < 0.3 && !come ? 1 : 0) - F.eat) * ease(dt, 3); const y = ground(F.x, F.z), tilt = -atan2(ground(F.x + sin(F.a), F.z + cos(F.a)) - ground(F.x - sin(F.a), F.z - cos(F.a)), 2);
    g.rotation.order = 'YXZ'; g.position.set(F.x, y + 0.07 * abs(sin(F.step * 2.2)) * min(1, F.v / 2), F.z); g.rotation.set(tilt, F.a, 0.035 * sin(F.step * 2.2) * min(1, F.v)); c.head.rotation.x = 0.95 * F.eat + 0.12 * sin(F.step * 2.2) * (1 - F.eat) + 0.05 * sin(T * 5) * F.eat;
    if (!on) return;
    if (bike.pedalling && riding() && v > 1 && T - heard > 3 && heard && m < 45 && T > hush) { hush = T + 14; d.toast(j.off, 4); }
    const w = H.flora ?? [j.cow.x, j.cow.z]; if (hyp(w[0] - F.x, w[1] - F.z) > 6) { H.flora = [+F.x.toFixed(1), +F.z.toFixed(1)]; d.changed(); }
    if (dist(F, j.to) < 11) { pay(j, j.pay, [j.who, j.done]); act(folk.get(j.who), 'cheer'); }
  }

  // ---- Una: a hub by its sound, five things out of eight, and away ----
  const LOAD = {
    kettle: [0.3, g => { put(g, new THREE.SphereGeometry(0.14, 9, 7), 0xc8503c, 0, 0.13, 0); rod(g, 0.05, 0.05, 0.03, 0x2b2b2e, 0, 0.27, 0); rod(g, 0.02, 0.03, 0.17, 0xc8503c, 0.17, 0.17, 0, 0, 0, -0.9); }], kettle2: [0.24, g => { put(g, new THREE.SphereGeometry(0.11, 9, 7), 0x3f7f86, 0, 0.1, 0); rod(g, 0.04, 0.04, 0.03, 0x2b2b2e, 0, 0.21, 0); rod(g, 0.015, 0.025, 0.14, 0x3f7f86, -0.14, 0.13, 0, 0, 0, 0.9); }],
    lamp: [0.1, g => { rod(g, 0.12, 0.14, 0.04, 0x4a4f53, 0.2, 0, 0); rod(g, 0.015, 0.015, 1.1, 0xc9a23a, 0.2, 0.55, 0); rod(g, 0.12, 0.23, 0.26, 0xf0dfb0, 0.2, 1.15, 0); }], cheese: [0.2, g => { rod(g, 0.27, 0.27, 0.18, 0xe8b84a, 0, 0.09, 0); rod(g, 0.272, 0.272, 0.05, 0xb8322c, 0, 0.09, 0); }],
    accordion: [0.3, g => { for (let i = 0; i < 9; i++) box(g, 0.05, i % 2 ? 0.24 : 0.28, 0.2, i % 2 ? 0x2b2b2e : 0xb8322c, (i - 4) * 0.05, 0.14, 0); for (const s of [-1, 1]) box(g, 0.08, 0.3, 0.22, 0xe9e4d6, s * 0.26, 0.15, 0); }], chair: [0.44, g => { box(g, 0.42, 0.04, 0.4, 0x9a7a52, 0, 0.42, 0); for (const x of [-1, 1]) { for (const z of [-1, 1]) rod(g, 0.018, 0.018, 0.42, 0x8d6636, x * 0.18, 0.21, z * 0.17); rod(g, 0.018, 0.018, 0.46, 0x8d6636, x * 0.18, 0.65, -0.17); } for (const y of [0.6, 0.8]) box(g, 0.36, 0.07, 0.02, 0x9a7a52, 0, y, -0.17); }],
    gnome: [0.42, g => { put(g, new THREE.ConeGeometry(0.13, 0.24, 8), 0x2f6f9a, 0, 0.12, 0); put(g, new THREE.SphereGeometry(0.075, 8, 6), 0xe8b796, 0, 0.27, 0); put(g, new THREE.ConeGeometry(0.075, 0.16, 7), 0xf4efe0, 0, 0.19, 0.045, PI); put(g, new THREE.ConeGeometry(0.085, 0.22, 8), 0xc8322c, 0, 0.42, 0); }], umbrella: [0.05, g => { rod(g, 0.012, 0.012, 1.5, 0x4a4f53, -0.22, 0.75, 0); put(g, new THREE.ConeGeometry(0.62, 0.26, 8), 0xe3b32e, -0.22, 1.5, 0); }],
  };
  // All of it on the rack, one on the other: the flat things first, whatever order you gave them in.
  const loaded = pack => { const g = new THREE.Group(); let y = 0; for (const id of ['cheese', 'chair', 'accordion', 'kettle', 'kettle2', 'gnome', 'lamp', 'umbrella']) if (pack.includes(id)) { const [h, draw] = LOAD[id], o = flat(draw); o.position.set(0.02 * sin(y * 20), y, 0); o.rotation.y = id === 'accordion' ? 0.2 : 0; g.add(o); y += id === 'chair' ? h + 0.02 : h; } return g; };
  const dress = k.cast.dress = b => { const g = loaded(H.pack ?? []); g.position.set(0, 0.8, -0.56); g.name = 'load'; b.add(g); };
  function hubs() {
    const j = job('una'); if (H.hub || d.menuUp() || !near(j.at, 14)) return; lookAt(j.stand, 0.6, 3.2, 0.4);
    d.menu('Spin one, and listen', L.hubsFor().map(o => ({ label: `${H.spun === o.id ? 'That one: ' : 'Spin the '}${L.nameOf(o)}`, note: H.spun === o.id ? 'Put it on her bike' : o.id === 'onyx-vesper' ? 'It might be broken' : 'Give it a flick', go() {
      if (H.spun === o.id) { H.hub = o.id; drop('unas'); d.sound.pickup?.(); keep(); say(j.who, j.packing, 7); setTimeout(packing, 5600); return; }
      H.spun = o.id; d.sound.spinHub?.(L.hubOf(o)); setTimeout(() => say(j.who, o.say, 4), 1400); setTimeout(hubs, 3400);
    } })), { talk: {} });
  }
  function packing() {
    const j = job('una'), P = H.pack ??= []; if (P.length >= L.ROOM || d.menuUp() || !near(j.at, 14)) return; lookAt(j.stand, 0.95, 3.6, 0.5);
    d.menu(`What’s she taking? (${P.length} of ${L.ROOM})`, L.PACK.filter(o => !P.includes(o.id)).map(o => ({ label: o.label, note: o.say, go() { P.push(o.id); drop('unas'); d.sound.pickup?.(); keep(); if (P.length < L.ROOM) setTimeout(packing, 900); else setTimeout(() => say(j.who, j.off, 7), 700); } })), { talk: {} });
  }
  let off = false;
  function away() {
    const j = job('una'), way = rides.track(j.stand, j.to); say(j.who, j.go, 4); drop('unas'); off = true;
    k.escort({ way, from: j.stand, to: j.to, list: [{ who: j.who, build: L.unas(H.hub), dress }], lines: j.lines.map(q => [j.who, q]), end() { k.apart(); k.film('una', () => { H.gone = 1; pay(j, j.pay); off = false; }); } });
  }
  function una(dt, j) {
    const s = J('una'), gone = s === 'done', at = gone ? j.there : j.at; if (gone && !H.gone && !near(j.there, 80)) { H.gone = 1; d.save(); }      // round the world she goes, when you look away
    const there = !off && !H.gone && near(at, 110); stand('Una', there ? at : null, dt);
    const S = gone ? { x: j.there.x + 1.2, z: j.there.z + 0.8, a: 1.6 } : j.stand, g = parked('unas', there, L.unas(H.hub), S.x, S.z, S.a, 0.05); if (g && !g.getObjectByName('load')) dress(g);
  }

  const run = { monster, dog, fork, flora, una }, open = () => base.STEPS.indexOf(H.step) >= base.STEPS.indexOf('done4');      // they wait until you have ridden in
  function frame(dt) { T += dt; if (open()) for (const j of jobs) run[j.id](dt, j); }
  function here(add, by) {
    if (open()) for (const j of jobs) {
      const s = J(j.id);
      if (!s && by(j.at, 6) && !(j.id === 'una' && k.busy())) add(j.who, `talk to ${j.who}`, `talks to ${j.who}`, () => ask(j));
      if (s !== 'on') continue;
      if (j.id === 'dog' && (H.dry ?? 0) >= j.metres && by(j.at, 7)) add('Senga', 'give Bran back', 'gives Bran back', () => { drop('bran'); pay(j, j.pay, ['Senga', j.done]); });
      if (j.id === 'fork' && !H.forked && by(j.smith, 8)) add('Rory', 'show him the fork', 'shows him the fork', () => smithy(j));
      if (j.id === 'fork' && H.forked && by(j.at, 6)) add('Ailsa', 'give her the fork', 'gives her the fork', () => { drop('hay'); pay(j, j.pay, ['Ailsa', j.done]); setTimeout(() => say('Ailsa', j.after, 4), 4000); });
      if (j.id === 'una' && !k.busy() && by(j.at, 9)) { const n = !H.hub ? ['pick her a hub', hubs] : (H.pack?.length ?? 0) < L.ROOM ? ['help her pack', packing] : ['ride her to the corner', away]; add('Una', n[0], n[0], n[1]); }
    }
  }
  return { frame, here };
}
