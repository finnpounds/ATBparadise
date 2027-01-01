// The jobs of No Hurry's second leg, drawn and run (leg2.js has who, where and the words): twelve ducks, two wheels of cheese, a scarecrow's day off and a bike for Arvid at Spindle Creek, and a word between two shops on Monte Cassetta.
// None can be failed. Made by play.js, which lends its people, things and view.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg2.js';
import { buildBike, disposeBike, fuse } from '../bikeMesh.js';
import { bakeFlat } from '../partMesh.js';
import { mallard } from '../momentBits.js';
import { crow } from '../spindlecreekMesh.js';
import { waterTop } from '../skyjobs.js';
import * as rides from '../rides.js';

const { hypot: hyp, sin, cos, PI, min, max, atan2 } = Math, DUCK = 4.2, SLOW = 0.45;
export function createCreek(k) {
  const { d, H, map, scene, prop, lay, stand, parked, drop, say, look, lookAt, keep, pay, folk, act, junk, put, box, rod, cakeMesh } = k, { bike } = d, ground = (x, z) => world.height(x, z), J = id => H.jobs[id], jobs = L.JOBS2.filter(j => j.map === map), job = id => jobs.find(j => j.id === id);
  const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); };
  let T = 0, was = null, pace = 0, still = 0, rung = -99, flock = null, roll = null, off = null, birds = null, washed = 0;
  const near = (p, r) => { const u = d.you(); return hyp(p.x - u.x, p.z - u.z) < r; };

  function ask(j) {
    say(j.who, j.ask, 9); H.jobs[j.id] = 'on'; keep();
    if (j.id === 'arvid') setTimeout(build, 5200);
  }

  // ---- Twelve ducks: they walk away from you, together, and a bell brings them over ----
  function ducks(dt, j) {
    const on = J('ducks') === 'on', want = J('ducks') !== 'done' ? near(j.from, 120) : near(j.home, 90);
    if (!want) { if (flock) { for (const q of flock) junk(q.g); flock = null; } return; }
    flock ??= Array.from({ length: j.many }, (_, i) => { const m = mallard(), g = new THREE.Group(); g.add(m.root); if (m.head && !m.head.parent) g.add(m.head); g.scale.setScalar(1.7); scene.add(g); const a = i * 2.4, r = 0.7 * Math.sqrt(i), wet = J('ducks') === 'done' || i < (H.ducks ?? 0), o = wet ? j.home : j.from; return { g, x: o.x + sin(a) * r * (wet ? 1.6 : 1), z: o.z + cos(a) * r, a, v: 0, wet, i }; });
    const u = d.you(), call = T - rung < 5, dry = flock.filter(q => !q.wet), cx = dry.reduce((n, q) => n + q.x, 0) / (dry.length || 1), cz = dry.reduce((n, q) => n + q.z, 0) / (dry.length || 1);
    for (const q of flock) {
      let gx = 0, gz = 0, go = 0;
      if (q.wet) { const a = T * 0.12 + q.i * 0.52, r = 3 + q.i % 4, x = j.home.x + sin(a) * r * 1.5, z = j.home.z + 1.5 + cos(a) * r * 0.7; gx = x - q.x; gz = z - q.z; go = min(0.9, hyp(gx, gz)); }
      else if (on) {
        const x = q.x - u.x, z = q.z - u.z, e = hyp(x, z) || 1;
        if (call && e > 1.6) { gx = -x / e; gz = -z / e; go = 1.6; }
        else if (e < 8) { const p = (8 - e) / 8; const hx = j.home.x - q.x, hz = j.home.z - q.z, h = hyp(hx, hz) || 1; gx = x / e * p * 2 + (cx - q.x) * 0.12 + hx / h * 0.55; gz = z / e * p * 2 + (cz - q.z) * 0.12 + hz / h * 0.55;      // away from you, together, and a little the way you mean
          go = DUCK * min(1, 0.35 + p) * (q.i === 11 ? 0.62 : 1); }
        else if (hyp(cx - q.x, cz - q.z) > 1.6 + 0.2 * q.i) { gx = cx - q.x; gz = cz - q.z; go = 0.9; }
        const s = hyp(gx, gz) || 1; gx /= s; gz /= s;
        if (hyp(q.x - j.from.x, q.z - j.from.z) > 34 || q.z > j.home.z - 9) { gx += (j.home.x - q.x) * 0.06; gz += (j.home.z - q.z) * 0.06; go = max(go, 1.2); }      // never far off, and they smell the pond
      }
      for (const o of flock) if (o !== q) { const x = q.x - o.x, z = q.z - o.z, e = hyp(x, z); if (e < 0.6 && e > 0) { gx += x / e * 0.8; gz += z / e * 0.8; go = max(go, 0.5); } }
      q.v += (go - q.v) * min(1, dt * 5); if (q.v > 0.06 && (gx || gz)) q.a += atan2(sin(atan2(gx, gz) - q.a), cos(atan2(gx, gz) - q.a)) * min(1, dt * 6);
      const x = q.x + sin(q.a) * q.v * dt, z = q.z + cos(q.a) * q.v * dt, b = q.wet ? null : world.blocked(x, z, 0, undefined, 0.2);
      if (!b && (!q.wet || world.surfaceAt(x, z) === 'water')) { q.x = x; q.z = z; } else if (b) { q.x += b[0] * dt * 2 + sin(q.a + 1.4) * q.v * dt; q.z += b[1] * dt * 2 + cos(q.a + 1.4) * q.v * dt; } else q.a += dt * 2;
      const water = world.surfaceAt(q.x, q.z) === 'water';
      if (water && !q.wet) { q.wet = true; H.ducks = flock.filter(o => o.wet).length; d.changed(); d.sound.splash?.(0.15); if (H.ducks === 6) say(j.who, j.half, 5); if (H.ducks >= j.many) pay(j, j.pay, [j.who, j.done]); }
      const walk = !water && q.v > 0.2 ? sin(T * (9 + q.v * 2) + q.i) : 0; q.g.position.set(q.x, water ? waterTop(q.x, q.z) + 0.05 : ground(q.x, q.z) + 0.04 * Math.abs(walk), q.z); q.g.rotation.set(0, q.a, walk * 0.14);
    }
  }

  // ---- Two wheels of cheese: they wait for you at the top, and stop for everybody at the bottom ----
  const cheeseMesh = r => flat(g => { rod(g, r, r, 0.22, 0xf0b43c, 0, 0, 0, 0, 0, PI / 2); for (const s of [-1, 1]) rod(g, r * 0.93, r * 0.93, 0.012, 0xf7d277, s * 0.115, 0, 0, 0, 0, PI / 2); box(g, 0.02, r * 0.5, r * 0.34, 0xc8372d, 0.12, r * 0.3, 0); box(g, 0.02, r * 0.34, r * 0.5, 0x4b3626, -0.12, -r * 0.3, 0.05); });
  function cheeses(dt, j) {
    const on = J('cheese') === 'on', got = H.cheese ?? 0;
    prop('bale', near(j.to, 120), () => lay(flat(g => { box(g, 1.5, 0.8, 0.8, 0xd9b95c, 0, 0.4, 0); for (const x of [-0.4, 0.4]) box(g, 0.03, 0.82, 0.82, 0x9a7a3a, x, 0.4, 0); }), j.to.x - 1.7, j.to.z + 0.6, 0.5));
    stand('Halvor', J('cheese') !== 'done' || near(j.to, 60) ? j.to : null, dt);
    if (!on) { if (roll) { for (const c of roll.list) junk(c.g); roll = null; } }
    else {
      roll ??= { way: k.joined(j.way), my: 0, list: [0.4, 0.5].map((r, i) => { const g = cheeseMesh(r); g.rotation.order = 'YXZ'; scene.add(g); return { g, r, i, u: 13 + i * 9, v: 0, t: 0, spin: 0, go: false }; }) };
      const u = d.you(), W = roll.way; let best = 1e9, at = roll.my; for (let s = max(0, roll.my - 12); s < min(W.long, roll.my + 45); s += 1.5) { const p = W.at(s), e = hyp(p.x - u.x, p.z - u.z); if (e < best) { best = e; at = s; } } if (best < 25) roll.my = at;
      for (const c of roll.list) {
        c.g.visible = c.i >= got; if (c.i < got) continue; const gap = c.u - roll.my; if (!c.go && (gap < 11 || roll.list[0].go)) c.go = true;
        if (c.go) { c.t += dt; const w = W.at(c.u), n = W.at(c.u + 5), fall = (ground(w.x, w.z) - ground(n.x, n.z)) / 5, want = (c.i ? 8.2 : 5.4) * (1 + max(-0.35, min(0.4, fall * 2.5))) * max(0.05, min(1, 1 - (gap - 28) / 26)) * max(0.5, 1 - c.t / 80) , chased = gap < 9 && c.t < (c.i ? 24 : 9) ? min(10.5, pace + 1) : 0; c.v += (max(want, chased) - c.v) * min(1, dt * 2.2); c.u = min(W.long - 4 - c.i * 1.5, c.u + c.v * dt); if (c.u >= W.long - 6) c.v = 0; }
        const w = W.at(c.u), sway = sin(c.u * 0.13 + c.i) * 0.9, x = w.x + cos(w.a) * sway, z = w.z - sin(w.a) * sway; c.spin += c.v / c.r * dt; c.g.position.set(x, ground(x, z) + c.r + Math.abs(sin(c.u * 0.8)) * 0.02 * c.v, z); c.g.rotation.set(c.spin, w.a, 0.12 * sin(c.u * 0.21));
        if (hyp(x - u.x, z - u.z) < 1.9) { H.cheese = c.i + 1; d.sound.pickup?.(); keep(); if (c.i) { say('Ragna', j.got, 4); } else say('Ragna', j.first, 5); break; }
      }
    }
    // What you have caught rides on the back.
    const n = on ? H.cheese ?? 0 : 0, g = prop('caught', n > 0, () => { const g = new THREE.Group(); [0.4, 0.5].forEach((r, i) => { const c = cheeseMesh(r); c.rotation.z = PI / 2; c.position.y = 0.12 + (i ? 0 : 0.23); g.add(c); }); g.scale.setScalar(0.72); return g; });
    if (g) { g.children[1].visible = n > 1; g.children[0].position.y = n > 1 ? 0.35 : 0.12; const s = sin(bike.heading), c = cos(bike.heading); g.position.set(bike.x - s * 0.52, bike.y + 0.76 - 0.52 * sin(bike.pitch ?? 0), bike.z - c * 0.52); g.rotation.set(-(bike.pitch ?? 0), bike.heading, -(bike.lean ?? 0), 'YXZ'); }
  }

  // ---- The scarecrow's day off ----
  const strawMan = wet => flat(g => { rod(g, 0.05, 0.05, 1.5, 0xc9a35a, 0, 1.42, 0, 0, 0, PI / 2); box(g, 0.5, 0.62, 0.24, wet ? 0x2f4f78 : 0x4a78a8, 0, 1.25, 0); for (const s of [-1, 1]) { box(g, 0.42, 0.17, 0.17, wet ? 0x2f4f78 : 0x4a78a8, s * 0.42, 1.42, 0); box(g, 0.16, 0.14, 0.14, 0xdcc06a, s * 0.7, 1.42, 0); box(g, 0.2, 0.6, 0.2, 0x6a5038, s * 0.13, 0.68, 0); } put(g, new THREE.SphereGeometry(0.17, 9, 7), 0xe3cfa0, 0, 1.75, 0); rod(g, 0.3, 0.3, 0.03, 0xc9a35a, 0, 1.86, 0); rod(g, 0.14, 0.17, 0.16, 0xc9a35a, 0, 1.94, 0); for (const s of [-1, 1]) box(g, 0.03, 0.03, 0.02, 0x22242a, s * 0.06, 1.77, 0.165); box(g, 0.1, 0.015, 0.02, 0x8a3a2a, 0, 1.69, 0.165); });
  function crows(dt, j) {
    const s = J('crow'), P = j.post, close = near(P, 110), up = s === 'done';
    prop('tub', close && !up, () => { const g = new THREE.Group(), m = strawMan(true); m.position.set(0, -0.78, 0); m.rotation.y = -1; g.add(m, flat(b => { rod(b, 0.62, 0.52, 0.55, 0x9aa4a8, 0, 0.28, 0); rod(b, 0.57, 0.57, 0.02, 0xdfeef2, 0, 0.54, 0); for (let i = 0; i < 9; i++) put(b, new THREE.SphereGeometry(0.08 + 0.03 * (i % 3), 7, 5), 0xf6fafc, 0.42 * sin(i * 0.7), 0.56, 0.42 * cos(i * 0.7)); })); return lay(g, j.at.x - 1.1, j.at.z + 1.1); });
    prop('post', close, () => lay(flat(b => rod(b, 0.05, 0.06, 1.5, 0x8d6636, 0, 0.75, 0)), P.x - 0.7, P.z - 0.5)); prop('man', close && up, () => lay(strawMan(false), P.x - 0.7, P.z - 0.5, -1.4));
    if (!close || up && !birds) return;
    birds ??= Array.from({ length: 6 }, (_, i) => { const c = crow(); c.g.scale.setScalar(1.35); scene.add(c.g); return { c, i, f: 0 }; });
    if (up && washed > 6) { for (const b of birds) junk(b.c.g); birds = null; return; } if (up) washed += dt;
    const u = d.you(), here = s === 'on' && hyp(u.x - P.x, u.z - P.z) < 2.6;
    if (here && pace < SLOW) { still += dt; if (still > 1.2 && still - dt <= 1.2) look({ x: u.x, y: ground(u.x, u.z) + 1.25, z: u.z, ex: u.x - 4.6, ez: u.z + 1.6 }); if (still > 1.2 && still < j.hold) k.hold(0.8); if (still >= j.hold) { still = 0; pay(j, j.pay, [j.who, j.done]); } }
    else { if (still > 3.5) say(j.who, j.moved, 4); still = 0; }
    // One comes down every so often: on your head, your bike, and the grass round about.
    const onBike = hyp(bike.x - u.x, bike.z - u.z) < 0.6, S = sin(bike.heading), C = cos(bike.heading);
    for (const b of birds) {
      const down = still > 2 + b.i * 2.1; b.f += ((down ? 1 : 0) - b.f) * min(1, dt * (down ? 1.5 : 1.9)); const a = T * (0.5 + b.i * 0.04) + b.i * 1.05, R = 9 + b.i * 1.3, y0 = ground(P.x, P.z) + 7 + b.i % 3 * 1.3 + (up ? washed * 2 : 0);
      const [x, y, z] = b.i === 1 ? onBike ? [bike.x + S * 0.24, ground(u.x, u.z) + 1.64, bike.z + C * 0.24] : [u.x, ground(u.x, u.z) + 1.8, u.z] : b.i === 3 ? [P.x - 0.7, ground(P.x, P.z) + 1.5, P.z - 0.5] : [u.x + 1.5 * sin(b.i * 1.7 + 2), null, u.z + 1.5 * cos(b.i * 1.7 + 2)];
      const f = b.f * b.f * (3 - 2 * b.f), X = P.x + sin(a) * R, Z = P.z + cos(a) * R; b.c.g.position.set(X + (x - X) * f, y0 + ((y ?? ground(x, z)) - y0) * f, Z + (z - Z) * f); b.c.g.rotation.set(0, f > 0.9 ? b.i * 1.3 + 0.4 * sin(T * 0.4 + b.i) : a + PI / 2, 0); b.c.wings(1 - max(0, f * 5 - 4), sin(T * 11 + b.i)); b.c.head.rotation.set(0.1, f > 0.9 ? 0.7 * sin(T * 1.3 + b.i * 2) : 0, 0);
    }
  }

  // ---- A bike for Arvid ----
  const yard = up => { const j = job('arvid'), S = j.stand, a = S.a; look({ x: S.x + sin(a) * 0.45, y: ground(S.x, S.z) + up, z: S.z + cos(a) * 0.45, ex: S.x - cos(a) * 3 + sin(a) * 0.2, ez: S.z + sin(a) * 3 + cos(a) * 0.2 }); };
  function build() {
    const j = job('arvid'), q = L.BUILD[(H.arvid ??= []).length]; if (!q || d.menuUp() || !near(j.at, 14)) return; yard(0.62);
    k.flip(q.title, L.choices(H.arvid).map(o => ({ ...(q.s === 'frame' ? { frame: o.id, built: () => L.arvids([o.id]) } : { part: [q.s, o.id], built: () => L.arvids([...H.arvid, o.id]) }), label: o.label, note: o.id === 'none' ? '' : 'What do you think, for Arvid?', go() { H.arvid.push(o.id); yard(0.62); d.sound.pickup?.(); d.sound.ting?.(480 + 90 * H.arvid.length, 0.1); drop('arvids'); keep(); say(j.who, q.say, 4); if (H.arvid.length < L.BUILD.length) setTimeout(build, 2300); else setTimeout(ride, 2600); } })), { take: 'That one', other: 'See it on his bike', swapped: q.s !== 'frame', from: q.s === 'frame' ? PI / 2 + 0.35 : 0.5 });
  }
  function ride() { if (off || J('arvid') === 'done') return; const j = job('arvid'), S = j.stand; drop('arvids'); k.film('arvid', () => { off = { way: rides.track(S, { x: -124, z: -560 }), u: 38, v: 4, b: k.poseOf(), g: null }; look(); pay(j, j.pay); }); }
  function arvid(dt, j) {
    const n = (H.arvid ?? []).length, there = J('arvid') !== 'done' && !off; stand('Arvid', there ? j.at : k.camped ? k.camped('Arvid') : null, dt, there ? {} : k.seat?.('Arvid') ?? {});
    if (there && n) parked('arvids', near(j.at, 90), L.arvids(H.arvid), j.stand.x, j.stand.z, j.stand.a, 0.02); else drop('arvids');
    if (off) { off.g ??= (g => (scene.add(g), g))(fuse(buildBike(L.arvids(H.arvid), { rider: true, who: L.FOLK2.Arvid, lite: true }), true)); off.v = min(4.6, off.v + dt * 1.2); off.u += off.v * dt; const w = off.way.at(off.u), wob = 0.35 * sin(off.u * 0.9) * max(0, 1 - off.u / 30); k.ridden(off.b, { x: w.x + cos(w.a) * wob, z: w.z - sin(w.a) * wob, a: w.a + wob * 0.4 }, off.v, dt, off.g); if (off.u > off.way.long - 1) { scene.remove(off.g); disposeBike(off.g); off = null; } }
  }

  // ---- A word between two shops ----
  function tell(j) { const [who, words, back] = j.words[H.note ?? 0]; d.toast(`You tell ${who}: “${words}”`, 4); act(folk.get(who), 'nod'); H.note = (H.note ?? 0) + 1; keep(); setTimeout(() => say(who, back, 6), 1900); }
  function notes(dt, j) {
    const together = J('notes') === 'done' && (H.supper || !near(j.table, 34)); if (together && !H.supper) { H.supper = 1; d.save(); }
    stand('Nino', j.at, dt); const t = prop('table', !!H.supper && near(j.table, 110), () => { const g = flat(b => { rod(b, 0.42, 0.42, 0.04, 0xf4efe2, 0, 0.72, 0); rod(b, 0.04, 0.04, 0.7, 0x3a3f42, 0, 0.36, 0); rod(b, 0.24, 0.26, 0.03, 0x3a3f42, 0, 0.02, 0); for (const s of [-1, 1]) { box(b, 0.4, 0.04, 0.4, 0xb5653a, 0, 0.45, s * 0.85); for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) box(b, 0.03, 0.44, 0.03, 0x3a3f42, x, 0.22, s * 0.85 + z); } rod(b, 0.035, 0.04, 0.12, 0xf7f0d8, 0.2, 0.8, 0.05); }), c = cakeMesh(); c.scale.setScalar(0.5); c.position.y = 0.74; g.add(c); return lay(g, j.table.x, j.table.z, 0); });
    for (const [i, who] of ['Lucio', 'Fiamma'].entries()) if (t || H.supper) stand(who, { x: j.table.x, z: j.table.z + (i ? 0.85 : -0.85), a: i ? PI : 0 }, dt, { sit: 1, seat: 0.46 }); else stand(who, who === 'Fiamma' && J('notes') ? j.doors[who] : null, dt);      // (Lucio is behind his own counter: trade.js)
  }

  const run = { ducks, cheese: cheeses, crow: crows, arvid, notes };
  function frame(dt) {
    T += dt; const u = d.you(); if (was) pace += (hyp(u.x - was[0], u.z - was[1]) / max(dt, 0.001) - pace) * min(1, dt * 8); was = [u.x, u.z];
    for (const j of jobs) { if (j.id !== 'arvid' && j.id !== 'notes') stand(j.who, J(j.id) !== 'done' || near(j.at, 60) ? j.at : null, dt); run[j.id](dt, j); }
  }
  function here(add, by) {
    for (const j of jobs) {
      const s = J(j.id);
      if (!s && by(j.at, 6)) add(j.who, `talk to ${j.who}`, `talks to ${j.who}`, () => ask(j));
      if (s !== 'on') continue;
      if (j.id === 'cheese' && (H.cheese ?? 0) > 1 && by(j.to, 6)) add('Halvor', 'hand over the cheese', 'hands over the cheese', () => { pay(j, j.pay, ['Halvor', j.done]); setTimeout(() => say('Halvor', j.end, 5), 5200); });
      if (j.id === 'arvid' && by(j.at, 9)) add('Arvid', 'build Arvid’s bike', 'builds Arvid’s bike', () => (H.arvid ?? []).length < L.BUILD.length ? build() : ride());
      if (j.id === 'notes') { const n = j.words[H.note ?? 0]; if (n && by(j.doors[n[0]], 5)) add(n[0], `tell ${n[0]}`, `tells ${n[0]}`, () => tell(j)); if (!n && by(j.at, 6)) add('Nino', 'tell Nino it’s done', 'tells Nino', () => { H.supper = 1; notes(0, j); k.film('notes', () => pay(j, j.pay, ['Nino', j.done])); }); }
    }
  }
  return { frame, here, flock: () => flock, rang() { rung = T; if (flock && J('ducks') === 'on' && flock.some(q => !q.wet)) say('Gunhild', 'What did I say about the bell?', 4); } };
}
