// The end of No Hurry on screen (leg5.js has who, where and the words): Tilly, her bike made of what you left, Lyle on the step, and learning to stop. Made only with ?hurry, on Clearanceville.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg.js';
import * as five from './leg5.js';
import { buildBike, disposeBike, poseBike, fuse } from '../bikeMesh.js';
import { bakeFlat } from '../partMesh.js';

const { hypot: hyp, sin, cos, PI, min, max, abs, sign } = Math;
export function createShed(k) {
  const { d, H, scene, prop, lay, stand, parked, drop, say, lookAt, look, keep, folk, act, box, rod, put, ridden, poseOf } = k, { bike, state } = d, S = five.SHED, ground = (x, z) => world.height(x, z);
  const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); }, dist = (p, q) => hyp(p.x - q.x, p.z - q.z), near = (p, r) => dist(p, d.you()) < r, pace = () => hyp(bike.vx, bike.vz), at = s => L.STEPS.indexOf(H.step) >= L.STEPS.indexOf(s);
  let T = 0, top = 0, hush = 0, busy = false, kid = null, leaves = 0;
  const hers = () => five.tillys(H, L.firstBike);
  // One after another, each when the last has been read.
  function chat(lines, then) { let t = 0; for (const [who, words] of lines) { setTimeout(() => say(who, words, 7), t); t += 1500 + words.length * 58; } setTimeout(then, t); }

  // ---- Her bike, a part at a time ----
  function meet() {
    busy = true; say('Tilly', five.SAID.Tilly, 5); setTimeout(() => { busy = false; parts(); }, 3600);
  }
  let seen = new Set();
  function parts() {
    const { list } = hers(); look({ x: S.bike.x + 0.85, y: ground(S.bike.x, S.bike.z) + 0.55, z: S.bike.z, ex: S.bike.x + 0.35, ez: S.bike.z - 3.1 }); k.hold(3);
    d.menu('Tilly’s bike', [...list.map((q, i) => ({ label: q.label, note: q.note, go() { seen.add(i); say('Tilly', i === 0 ? five.SAID.frame : q.on ? five.SAID.other[(i - 1) % 4] : five.SAID.saved, 4); setTimeout(parts, 2600); } })), { label: 'Who made this?', note: 'She points at the step', go: reveal }], { talk: {} });
  }
  function reveal() { busy = true; k.hold(0); act(folk.get('Lyle'), 'wave'); chat(five.SAID.reveal, () => { busy = false; H.lesson = 0; keep(); say('Tilly', five.SAID.go, 7); }); }
  function gift() {
    const { s, id } = five.GIFT; say('Lyle', five.SAID.gift, 7);
    const done = () => { H.step = 'end'; H.gift = 1; d.sound.pickup?.(); keep(); setTimeout(() => chat(five.SAID.last, () => k.film('last', () => d.card('No Hurry', 'That’s the whole way round. The shops are open, the ridge is still there, and so are the stumps.'))), 1800); };
    setTimeout(() => d.menu('The last of the purple', [...(L.fits(state, s, id) ? [{ label: 'Put it on', note: L.nameOf(s, id), go() { look(); L.fit(state, s, id, 1); d.refit(); done(); } }] : []), { label: 'Keep it in the bag', note: L.nameOf(s, id), go() { d.take(s, id, 1); done(); } }], { talk: {} }), 5200);
  }

  // ---- Stopping. You go first, then she does: into the leaves, then nowhere near, then right on it, sideways ----
  const chalk = () => flat(g => { for (const x of S.lines) for (let i = 0; i < 9; i++) box(g, 0.15 + 0.05 * (i % 3), 0.012, 0.6, 0xf4f1e6, x + 0.03 * (i % 2), ground(x, S.z) + 0.022, S.z - 2.6 + i * 0.65, 0, 0.05 * (i % 3 - 1), 0); });
  const heap = () => flat(g => { for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 1.35 * Math.sqrt((i % 20) / 20), h = 0.62 * (1 - r / 1.5); box(g, 0.24, 0.025, 0.17, [0xc9762c, 0xd9a13a, 0xa8482a, 0x8d6a34][i % 4], r * cos(a), 0.05 + h * ((i * 7 % 10) / 10), r * sin(a), 0.5 * sin(i), a, 0.5 * cos(i * 3)); } put(g, new THREE.ConeGeometry(1.35, 0.6, 9), 0xa8662c, 0, 0.28, 0); });
  const PILE = { x: S.lines[0] - 13, z: S.z - 1.4 };      // past the first line, for the first go
  const mark = (x0, x1, z) => flat(g => { const n = 14; for (let i = 0; i < n; i++) { const u = i / (n - 1); box(g, abs(x1 - x0) / n + 0.06, 0.01, 0.07, 0x1d1b1c, x0 + (x1 - x0) * u, ground(x0, z) + 0.026, z - 0.7 * u * u, 0, sign(x1 - x0) * u * 0.25, 0); } });
  // She rides along z, from where she is to where this go ends.
  function goes(n) {
    const to = five.lineOf(n).x, dir = sign(to - S.lines[(n + 1) % 2]), stop = [to + dir * 13, to - dir * 9, to - dir * 0.6][n];
    kid.go = { n, dir, stop, z: S.z - 1.5, t: 0, v: 0, out: false }; say('Tilly', n ? 'My turn!' : 'Watch this!', 2.5);
    const [ex, ez] = [[to + dir * 3, S.z - 6], [to - dir * 1, S.z - 6], [to + dir * 2.5, S.z - 5]][n]; look({ get x() { return kid.x; }, get y() { return ground(kid.x, kid.z) + 0.9; }, get z() { return kid.z; }, ex, ez }); k.hold(30);      // from the side of the road, so that you see her come
  }
  function kidNow(dt) {
    if (!kid) { const x = S.lines[(H.lesson + 1) % 2] - 1.5 * sign(five.lineOf(H.lesson).x), b = poseOf(); kid = { x: H.lesson >= five.TRIES ? S.lines[0] : x, z: S.z - 1.5, a: 0, v: 0, b, g: null, go: null, still: 0 }; kid.a = H.lesson % 2 ? PI / 2 : -PI / 2; }
    kid.g ??= (g => (scene.add(g), g))(fuse(buildBike(hers().build, { rider: true, who: L.FOLK.Tilly, lite: true }), true));
    const G = kid.go; let drift = 0;
    if (G) {
      G.t += dt; const left = (G.stop - kid.x) * G.dir, hard = [2.2, 5, 5.5][G.n], brake = kid.v * kid.v / (2 * hard); kid.a += ((G.dir > 0 ? PI / 2 : -PI / 2) - kid.a) * min(1, dt * 4);
      if (G.t > 0.8 && !G.out) { if (left <= brake + 0.1) { if (!G.said) { G.said = true; if (G.n === 0) say('Tilly', five.SAID.tries[0][0], 3); if (G.n === 2) { G.from = kid.x; d.sound.skid?.(0.8); } } kid.v = max(0, kid.v - hard * dt); } else kid.v = min(7, kid.v + 2.6 * dt); }
      kid.x += G.dir * kid.v * dt; if (G.n === 2 && G.said) { drift = min(1, (kid.x - G.from) * G.dir / 3) * 0.9; kid.z = G.z - 0.7 * min(1, abs(kid.x - G.from) / 4) ** 2; }
      if (G.n === 0 && !leaves && dist(kid, PILE) < 1.8) { leaves = 1; d.sound.rustle?.(); }
      if (G.said && kid.v < 0.05 && !G.out) {
        G.out = true; k.hold(3.6); if (G.n) say('Tilly', five.SAID.tries[G.n][0], 3); if (G.n === 2) { H.mark = [G.from, kid.x]; for (const q of ['Bix', 'Hetty', 'Lyle', 'Arvid']) act(folk.get(q), 'cheer'); }
        setTimeout(() => { say('Lyle', five.SAID.tries[G.n][1], 5); if (G.n === 2) kid.a += G.dir * 0.8; kid.go = null; H.lesson = G.n + 1; top = 0; busy = false; keep(); if (H.lesson < five.TRIES) setTimeout(() => say('Tilly', G.n ? 'Again! Back the other way!' : 'Again! That way!', 4), 4200); }, 2600);
      }
    }
    const face = kid.a + (G?.n === 2 ? G.dir * drift * 0.9 : 0) , bb = kid.b; ridden(bb, { x: kid.x, z: kid.z, a: face }, kid.v, dt, kid.g);
    kid.g.visible = near(kid, 200);
  }
  function lesson(dt) {
    const n = H.lesson, to = five.lineOf(n), v = pace(); if (busy || kid?.go || dist(bike, d.you()) > 0.8) return;
    if (v > 0.8) { top = max(top, v); return; } if (v > 0.35 || top < 1.5) return;
    const on = abs(bike.x - to.x) < S.near && abs(bike.z - to.z) < 7, by = abs(bike.x - to.x) < 24 && abs(bike.z - to.z) < 9;
    if (on && top >= S.fast) { busy = true; act(folk.get('Hetty'), 'cheer'); setTimeout(() => goes(n), 700); } else if (by && T > hush) { hush = T + 6; say('Tilly', top < S.fast ? five.SAID.slow : five.SAID.past, 4); }
    top = 0;
  }

  function here(add, by) {
    if (H.step !== 'done5' || busy) return;
    if (H.lesson === undefined) { if (by(S.Tilly, 6)) add('Tilly', 'see what she’s built', 'sees what she’s built', meet); }
    else if (H.lesson >= five.TRIES && by(S.Lyle, 7)) add('Lyle', 'talk to Lyle', 'talks to Lyle', () => { busy = true; gift(); });
  }
  function frame(dt) {
    T += dt; const on = at('down5') && near(S.Tilly, 150); if (!on) { for (const n of ['hers', 'step', 'chalk', 'heap', 'mark']) drop(n); for (const q of ['Tilly', 'Lyle']) stand(q, null, dt); if (kid?.g) { scene.remove(kid.g); disposeBike(kid.g); kid.g = null; } return; }
    const learning = H.lesson !== undefined && H.step !== 'end';
    prop('step', true, () => lay(flat(g => { box(g, 0.95, 0.44, 0.5, 0x8d6636, 0, 0.22, 0); for (const y of [0.1, 0.24, 0.38]) box(g, 0.97, 0.09, 0.52, 0xb98d55, 0, y, 0); }), S.Lyle.x, S.Lyle.z, S.Lyle.a)); stand('Lyle', S.Lyle, dt, { sit: 1, seat: 0.46 });
    stand('Tilly', learning ? null : S.Tilly, dt); parked('hers', !learning, hers().build, S.bike.x, S.bike.z, S.bike.a);
    prop('chalk', H.lesson !== undefined, chalk); const M = H.mark; prop('mark', !!M, () => mark(M[0], M[1], S.z - 1.5));
    const h = prop('heap', H.lesson !== undefined, () => lay(heap(), PILE.x, PILE.z)); if (h && leaves > 0 && leaves < 3) { leaves += dt; h.scale.set(1 + 0.35 * min(1, leaves - 1), max(0.35, 1.5 - 0.6 * leaves), 1 + 0.35 * min(1, leaves - 1)); }
    if (learning) { kidNow(dt); if (H.lesson < five.TRIES) lesson(dt); } else if (kid?.g) { scene.remove(kid.g); disposeBike(kid.g); kid = null; }
  }
  return { frame, here };
}
