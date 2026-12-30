// The Long Road, the first crew of High Flange (crews.js): five scenes that teach a longboard, one real thing at a time, and end with a lamp on the platform with no number. Finn, 2026-12-26: "go in and
// just learn longboarding in this ... and it's like a story quest ... and then you bring it back to your thing and ... all these roads that I want to skate"; of this crew first: "yes". The road, the slides, the
// hand signals are real things done on real hills; Finn knows them far better than this file does. Every word is Claude's. Nothing here can be failed: whoever is slow is waited for.
// Not said, and must not be: whose the fifth board was, and who is on the 4:10. docs/crews.md.
import * as THREE from 'three';
import * as world from './world.js';
import { lane, skater, plank, ROAD_CREW } from './boardpack.js';
import { DEAD, alongVia, beside } from './viaduct.js';
import { crewLamp, hookAt } from './deadPlatform.js';
import { did, crew } from './crews.js';
import { TOP } from './toproads.js';                // later(s): how far along the road is now what was s metres before it had bends put in

const PI = Math.PI, ALL = ['Marit', 'Teo', 'Pip', 'Duncan'], HALF = 3.8;
const CORNER = TOP.later(1262), QUAY = { x: -20, z: 516 };

// What every scene here has: the road, the four of them, you on a board, and places along the road.
export function kit(D, K) {
  const { S, V, b, input, height, clamp, wrap, sound, host } = D, road = lane(world.PATHS.find(p => p.name === 'Long Spoke Road').pts), sk = host.skating;
  const Q = { road, pack: [], at: (s, side = 0, up = 0) => { const p = road.at(s, side); return V(p.x, height(p.x, p.z) + up, p.z); },
    // Somebody of the four stood about, or anybody else with a look: at a place, facing a way.
    who: (n, x, z, face, more) => D.folk(ROAD_CREW[n] ?? n, x, z, face, { rest: ALL.indexOf(n) % 2 ? 1 : 0, ...more }),
    // Stood beside the road at s metres, looking up it or, face given, that much round from that; their board by them.
    by(n, s, side, face = PI, more) { const p = road.at(s, side), F = Q.who(n, p.x, p.z, p.h + face, more), d = plank(), f = p.h + 0.3; S.add(d); d.position.set(p.x + Math.cos(f) * 0.6, height(p.x, p.z) + 0.108, p.z - Math.sin(f) * 0.6); d.rotation.y = f; F.plank = d; return F; },
    // One of them on a board, rolling: put away again when the scene is over.
    roll(n, o) { const k = skater(world, road, n ? ROAD_CREW[n] ?? n : null, { scene: D.scene, ...o }); Q.pack.push(k); S.later(() => k.away()); return k; },
    // Everybody rolling is stepped here, whatever else goes on.
    keep() { return S.par((function* () { for (;;) { const dt = yield; for (const k of Q.pack) if (!k.held) k.step(dt); } })()); },
    say: (n, text, secs) => S.line(`${n}: ${text}`, secs),
    call: (n, text) => S.say(`${n}: ${text}`),
    // A chalk line across the road.
    chalk(s) { const n = 14, v = [], idx = []; for (let i = 0; i <= n; i++) for (const o of [-0.12, 0.12]) { const p = Q.at(s + o, -HALF + 0.3 + i / n * (2 * HALF - 0.6), 0.03); v.push(p.x, p.y, p.z); } for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xf6f1e2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); S.add(m); return m; },
    // ---- You, on a board. ----
    get board() { return sk.board(); }, get me() { return sk.on() ? road.near(b.x, b.z, Q.s) : null; }, s: null,
    on(s, v = 0, side = 0) { const p = road.at(s, side); D.show('none'); if (!sk.on()) { sk.start('downhill', p.x, p.z, p.h); S.later(() => Q.off()); } sk.put(p.x, p.z, p.h, v); K.from.bike().visible = false; Q.s = s; Q.fresh = true; D.buttons('ride'); },
    off() { if (!sk.on()) return; sk.stop(); K.from.bike().visible = false; D.buttons(null); D.hush(); },
    // A frame of it, as it is in the game: main.js boardStep and boardView.
    step(dt, change = null) {
      const i = input.ride(b, dt), pad = input.pad; if (change) { const brd = sk.board(); change(brd); }
      const got = host.board.step(dt, pad, input.keys, i); D.near(false); host.board.view(dt, pad, input.keys, Q.fresh); Q.fresh = false; D.cam.copy(D.camera.position); D.aim.set(b.x, b.y + 1.05, b.z); return got;
    },
    // Down the road on it, from where it was put, till `to` metres or until() says. each(dt, s, v, side): what happens on the way. Lost in the grass, or off the road for good, and you are put back a little way up it.
    *down({ to = road.long - 6, until = null, each = null, name = '', back = 12, v0 = 6 } = {}) {
      const way = []; for (let s = Q.s; s < to; s += 4) { const p = road.at(s); way.push([p.x, p.z]); } { const p = road.at(to); way.push([p.x, p.z]); } const guide = name ? D.guide(way, name, false) : null, s0 = Q.s; D.way = way; let lost = 0;
      for (;;) {
        const dt = yield; Q.step(dt); const q = road.near(b.x, b.z, Q.s), v = Math.hypot(b.vx, b.vz); Q.s = q.s; guide?.step(clamp(Math.floor((q.s - s0) / 4), 0, way.length - 1)); each?.(dt, q.s, v, q.side);
        const wide = Math.abs(q.side) > HALF + 0.3; lost = Math.abs(q.side) > HALF + 9 || world.surfaceAt(b.x, b.z) === 'water' ? 9 : wide && v < 1.2 ? lost + dt : 0; if (Q.board.fall && Q.board.fall.t > 0.9 && Math.abs(q.side) > HALF - 1) lost = 9;
        if (lost > 1.1) { lost = 0; yield* S.cut(() => Q.on(Math.max(2, q.s - back), v0), 0.35); continue; }
        if (q.s >= to - 1 || until?.()) break;
      }
      guide?.off(); D.way = null;
    },
    // Rolled to a stop where you are, nothing to press.
    *settle(secs = 2.6) { for (let t = 0; t < secs && Math.hypot(b.vx, b.vz) > 0.3;) { const dt = yield; t += dt; const brd = Q.board; brd.vx *= Math.exp(-dt * 1.8); brd.vz *= Math.exp(-dt * 1.8); Q.step(dt); } D.hush(); },
    // A longer lens than the game's own while somebody ahead has to be seen: fov degrees (not smaller at once: it closes in). Returns what stops it.
    lens(fov) { let on = true, f = 60; S.par((function* () { while (on) { const dt = yield; if (!on) return; f += (fov - f) * Math.min(1, dt * 0.8); D.camera.fov = f; D.camera.updateProjectionMatrix(); } })()); return () => { on = false; }; },
    slides: () => D.state.skate?.slides ?? 0,
    btn: (pad, key, touch) => input.using === 'pad' ? pad : input.using === 'touch' ? touch : key,
    done: id => { did(D.state, 'road', id); host.save(); },
  };
  D.road = Q;            // (for a bot that plays it)
  return Q;
}
// The pack keeps ahead of you as far as `want` metres, however fast or slow you are, and nobody is ever dropped.
const lead = (Q, s, v, list, from = 9, gap = 6, top = 25) => list.forEach((k, i) => { const off = k.s - s, w = from + i * gap; k.want.v = Math.max(3.4, Math.min(top, v + (w - off) * 0.55)); k.want.tuck = k.want.v > 8 ? 1 : 0; });
// To one side of you, so you see past yourself to them.
const beyond = (side, k = 1) => { const w = side > 0.3 ? side - 1.9 * k : side + 1.9 * k; return Math.max(-2.7, Math.min(2.7, w)); };
const row = (Q, names, s, side, gap = 1.7, face) => names.map((n, i) => Q.by(n, s + i * gap, side, face));

export const MOMENTS = {
  // ---- One. You are on your bike, minding your own business. ----
  by: { name: 'They go by', *run(D, K) {
    const { S, V, b, clamp } = D, Q = kit(D, K), s0 = clamp(Q.road.near(b.x, b.z).s, 170, 900), p = Q.road.at(s0, -2.6); D.place(p.x, p.z, p.h + 0.12); D.show('ride'); D.pose(false, 0.02);
    const four = [['Marit', -58, 0.4], ['Teo', -66, -0.6], ['Pip', -73, 0.9], ['Duncan', -81, 0]].map(([n, o, side]) => Q.roll(n, { s: s0 + o, side, v: 15 })), fifth = Q.roll(null, { s: s0 - 104, side: 0.2, v: 14 }), five = [...four, fifth]; for (const k of five) { k.want.tuck = 1; k.b.tuck = 1; } Q.keep();
    S.wide(true); const eye = Q.at(s0 + 7, -3.4, 0.75), up = Q.at(s0 - 30, 0, 1); S.par(S.fade(0, 0.5)); S.par(S.shot([eye, up, 46], [eye.clone(), Q.at(s0 - 8, 0, 0.9), 50], 5.4));
    const heard = new Set(); S.par((function* () { for (;;) { yield; for (const k of five) if (!heard.has(k) && k.s > s0 + 3) { heard.add(k); D.sound.tone({ noise: true, freq: 420, len: 0.5, vol: 0.13 }); D.sound.tone({ noise: true, freq: 1300, len: 0.35, vol: 0.05 }); } } })());
    yield* S.until(() => four[3].s > s0 + 4, 9); yield* S.line('Nobody says a word.', 1.5); yield* S.until(() => fifth.s > s0 + 2, 6);
    const e2 = Q.at(s0 - 2, -3.2, 1.5); S.par(S.shot([e2, Q.at(s0 + 16, 0.2, 0.5), 50], [e2.clone(), Q.at(s0 + 60, 0, 0.8), 40], 3)); yield* S.line('Five boards. Four people.', 2.4);
    yield* S.fade(1, 0.25); S.wide(false); five.forEach((k, i) => k.set(s0 + 40 - i * 5, k.side, 9));
    const way = []; for (let s = s0; s < Q.road.long - 14; s += 2) { const q = Q.road.at(s, -0.6); way.push([q.x, q.z]); }
    const said = K.along([[0.16, 'The last one steers.'], [0.42, 'They lean. It leans.'], [0.7, 'There’s the sea.']]); let s = s0; S.par(S.fade(0, 0.35)); const unlens = Q.lens(40);
    yield* D.rideTo({ way, name: 'Keep them in sight', within: 8, marks: false, clear: false, lesson: { after: 0.2, words: () => S.btn('pedal', 'After them'), done: () => Math.hypot(b.vx, b.vz) > 6 },
      during: () => { s = Q.road.near(b.x, b.z, s).s; const v = Math.hypot(b.vx, b.vz), left = Q.road.long - 9 - s; lead(Q, s, v, [...five].reverse(), 8, 4); five.forEach((k, i) => { k.want.side = beyond(Q.road.near(b.x, b.z, s).side, 0.8 + 0.12 * i) + 0.4 * Math.sin(k.s * 0.02 + i); if (k.s > Q.road.long - 16 - i) k.want.v = 0; }); said((s - s0) / (Q.road.long - s0)); if (left < 40) for (const k of five) k.want.tuck = 0; } });
    // The quay: four of them, and it rolls up to you by itself.
    yield* S.fade(1, 0.4); unlens(); D.show('none'); for (const k of four) k.show(false); fifth.show(false); fifth.held = true; const q = QUAY, f = 0; S.wide(true);
    const M = Q.who('Marit', q.x - 1.1, q.z + 0.6, PI), T = Q.who('Teo', q.x - 2.5, q.z + 1.2, PI - 0.3), P = Q.who('Pip', q.x + 0.3, q.z + 1, PI), G = Q.who('Duncan', q.x + 1.8, q.z + 1.4, PI + 0.3), you = Q.who(K.from.you(), q.x, q.z - 3.4, f), deck = plank(); S.add(deck); const y = D.height(q.x, q.z) + 0.108;
    const roll = k => { deck.position.set(q.x + 2.4 - 2.2 * k, y, q.z + 5.5 - 8 * k); deck.rotation.y = PI + 0.27; }; roll(0); for (const F of [M, T, P, G]) F.see(you.at().setY(y + 1.4)); you.see(M.at().setY(y + 1.4));
    const c = V(q.x + 5.2, y + 1.3, q.z - 6.4), to = V(q.x - 0.4, y + 0.8, q.z + 0.4); S.par(S.fade(0, 0.5)); S.par(S.shot([c, to, 44], [c.clone().add(V(-0.7, 0, 0.8)), to, 42], 14)); yield* S.wait(0.7);
    D.sound.tone({ noise: true, freq: 260, len: 2.2, vol: 0.06 }); let u = 0; S.par((function* () { while (u < 1) { u = Math.min(1, u + (yield) / 2.1); roll(1 - (1 - u) ** 2); } })()); for (const F of [M, T, P, G]) F.see(V(q.x, y, q.z - 2)); yield* S.wait(2.2); for (const F of [M, T, P, G]) F.see(you.at().setY(y + 1.4)); you.see(deck.position.clone());
    yield* Q.say('Pip', 'It’s been following us all week.', 1.9); yield* Q.say('Marit', 'It wasn’t us it was following.', 2.1); yield* S.press('Stand on it'); D.sound.tock(0.6); const stand = deck.position; yield* you.walk(stand.x, stand.z + 0.02, 1.2); you.want.face = PI + 0.27 - PI / 2; you.y = y + 0.01; you.see(M.at().setY(y + 1.4)); P.do('cheer'); yield* S.wait(0.8);
    yield* Q.say('Duncan', 'Does this mean breakfast?', 1.8); S.title('The Long Road'); yield* S.wait(2.6); S.title(''); yield* S.wait(0.5); Q.done('by'); K.leave(-14, 491, 0.3);
  } },

  // ---- Two. Going is easy. ----
  stop: { name: 'Stopping', *run(D, K) {
    const { S, V, b } = D, Q = kit(D, K), HILL = TOP.later(1150); let LINE = TOP.later(1592); Q.keep();
    const M = Q.by('Marit', LINE + 3, 4.9, -PI / 2 - 0.5), P = Q.by('Pip', LINE + 5, 5.3, -PI / 2 - 0.7), T = Q.by('Teo', LINE + 1, 5.6, -PI / 2 - 0.4), G = Q.by('Duncan', LINE + 7, 5.1, -PI / 2 - 0.9), four = [M, T, P, G]; Q.chalk(LINE); Q.chalk(HILL);
    const shift = (F, s, side, face) => { const p = Q.road.at(s, side), f = p.h + 0.3; Object.assign(F.want, { x: p.x, z: p.z, y: D.height(p.x, p.z), face: p.h + face }); F.g.userData.life.placed = false; F.plank.position.set(p.x + Math.cos(f) * 0.6, D.height(p.x, p.z) + 0.108, p.z - Math.sin(f) * 0.6); F.plank.rotation.y = f; };
    S.par((function* () { for (;;) { yield; for (const F of four) F.see(V(b.x, b.y + 1.2, b.z)); } })());
    // One go: down from s at v, and what counts as having done it.
    const go = function* (s, v, at, words, ok) {
      const slid0 = Q.slides(); let far = false; yield* S.fade(1, 0.3); Q.on(s, v, 0.3); let still = 0; S.par(S.fade(0, 0.35)); S.hint(words());
      yield* Q.down({ to: at + 40, v0: v, name: 'The chalk line', until: () => { const q = Q.me, w = Math.hypot(b.vx, b.vz); far = q.s > at + 16; still = (w < 0.8 || w < 3.2 && Q.slides() > slid0) && q.s > s + 14 ? still + 1 : 0; return still > 5 || far && w < 3 || q.s > at + 34; } });
      S.hint(); return ok({ slid: Q.slides() > slid0, far, off: Q.me.s - at });
    };
    S.wide(true); const eye = Q.at(LINE + 9, -3.6, 1.5); S.look(eye, M.at().setY(M.want.y + 1.1), 42); yield* S.fade(0, 0.5); yield* Q.say('Marit', 'Anybody can go.', 1.6); yield* Q.say('Marit', 'Stop on the line.', 1.5); S.wide(false);
    for (let n = 0; ; n++) {
      const r = yield* go(LINE - 68, 5, LINE, () => `<b>${Q.btn('□', 'S', 'Brake')}</b>Drag a foot, and stop on the line`, q => q);
      if (!r.far) { for (const F of four) F.do('cheer'); yield* Q.settle(1); yield* Q.say(Math.abs(r.off) < 2.5 ? 'Pip' : 'Marit', Math.abs(r.off) < 2.5 ? 'On the line! On the actual line!' : 'That’s stopped. That’ll do.', 2); break; }
      if (n > 1) { yield* Q.settle(1.4); yield* Q.say('Marit', 'You’ll stop when you want to.', 1.9); break; }
      yield* Q.say('Pip', ['That’s the wrong side of it.', 'I did that. I was four.'][n], 1.8);
    }
    yield* S.fade(1, 0.3); Q.off(); const you = Q.by(K.from.you(), LINE + 1, 2.2, PI / 2 + 0.4); S.wide(true); S.look(Q.at(LINE + 11, -2.6, 1.55), Q.at(LINE + 2, 4, 1.1), 44); yield* S.fade(0, 0.4); yield* Q.say('Marit', 'Shoes wear out.', 1.4);
    if (D.input.using === 'touch') yield* Q.say('Marit', 'Same again, from higher up.', 1.8); else { yield* Q.say('Marit', 'Faster. Then turn it sideways.', 1.9); yield* Q.say('Duncan', 'Everybody sits down once.', 1.6); }
    yield* S.fade(1, 0.3); S.drop(you.plank); you.leave(); S.wide(false); LINE = HILL; four.forEach((F, i) => shift(F, LINE + [3, 1, 5, 7][i], [4.9, 5.6, 5.3, 5.1][i], -PI / 2 - [0.5, 0.4, 0.7, 0.9][i]));
    for (let n = 0; ; n++) {
      const touch = D.input.using === 'touch', r = yield* go(LINE - 98, 7, LINE, () => touch ? '<b>Brake</b>Drag a foot, and stop by them' : `<b>${Q.btn('Right stick', 'J or L', '')}</b>Across, and hold it: slide to a stop`, q => q), good = !r.far && (r.slid || touch);
      if (good) { yield* Q.settle(0.8); for (const F of four) F.do('cheer'); D.sound.tone({ noise: true, freq: 2400, len: 0.5, vol: 0.03 }); yield* Q.say('Teo', 'I got that. I got all of that.', 1.9); break; }
      if (n > 1) { yield* Q.settle(1.4); yield* Q.say('Marit', 'It’ll come. It comes all at once.', 2.1); break; }
      yield* Q.say(...(r.far ? ['Pip', ['Sideways! Sideways is the brake!', 'It’s a door. Open it!'][n % 2]] : ['Marit', 'That was a shoe. Use the wheels.']), 2);
    }
    // They clap for the stopping.
    yield* S.fade(1, 0.35); Q.off(); S.wide(true); const p = Q.road.at(LINE - 2, 1.4), me = Q.who(K.from.you(), p.x, p.z, p.h + 0.4), c = Q.at(LINE - 9, -3.2, 1.35), to = Q.at(LINE + 3, 3.4, 1.1); me.see(M.at().setY(M.want.y + 1.4)); S.par(S.shot([c, to, 46], [c.clone().lerp(to, 0.12), to, 44], 9)); yield* S.fade(0, 0.4); for (const F of four) F.do('cheer'); yield* S.wait(1.1);
    yield* Q.say('Pip', 'Nobody claps when I go fast.', 1.9); yield* Q.say('Marit', 'No.', 1.1); yield* S.wait(0.6); Q.done('stop'); { const g = Q.road.at(LINE - 2, 2.2); K.leave(g.x, g.z, g.h); }
  } },

  // ---- Three. One corner, all afternoon. ----
  corner: { name: 'The corner', *run(D, K) {
    const { S, V, b, clamp } = D, Q = kit(D, K), from = CORNER - 96, to = CORNER + 62, bend = Math.sign(Q.road.at(CORNER).k) || 1; let hour = 14.6; K.sun(hour); D.sky('clear', { wind: 3 });
    const T = Q.by('Teo', CORNER + 4, -bend * (HALF + 1.2), bend * PI / 2 * -1 + PI), cam = V(0, 0, 0), eye = () => cam.copy(T.at()).setY(T.want.y + 1.35), prop = camera(); S.add(prop); T.want.face = Math.atan2(Q.at(CORNER - 6).x - T.want.x, Q.at(CORNER - 6).z - T.want.z);
    let watch = Q.at(CORNER - 40, 0, 1); S.par((function* () { for (;;) { yield; T.see(watch); T.want.hands = [[0.1, 1.36, 0.34], [-0.1, 1.36, 0.34]]; const f = Math.atan2(watch.x - T.want.x, watch.z - T.want.z); T.want.face += D.wrap(f - T.want.face) * 0.05; prop.position.set(T.want.x + Math.sin(T.want.face) * 0.4, T.want.y + 1.42, T.want.z + Math.cos(T.want.face) * 0.4); prop.rotation.y = T.want.face; } })());
    S.wide(true); const c = Q.at(CORNER + 13, bend * 1.5, 1.5); S.look(c, T.at().setY(T.want.y + 1.1), 44); yield* S.fade(0, 0.5); yield* Q.say('Teo', 'One corner. That’s the whole film.', 2.1); yield* S.fade(1, 0.3); S.wide(false);
    let best = null, clean = false;
    for (let n = 0; n < 5; n++) {
      Q.on(from, 7, 0); K.sun(hour); const tape = []; let t = 0, due = 0, fell = false, foot = 0, slow = 99, wide = 0, wob = 0, was = 0, most = 0; S.title(n ? `Take ${n + 1}` : 'Take 1'); S.par((function* () { yield* S.wait(1.2); S.title(''); })()); S.par(S.fade(0, 0.3)); if (!n) S.hint(`<b>${Q.btn('L2', 'W', 'Stick up')}</b>Tuck &nbsp; <b>${Q.btn('Left stick', 'A D', 'Stick')}</b>Lean, and hold it`);
      yield* Q.down({ to, v0: 6, name: 'Round Teo’s corner', each: (dt, s, v, side) => {
        const q = Q.board; watch = V(b.x, b.y + 1, b.z); t += dt; if (s > from + 26) S.hint(); if (q.fall) fell = true; if (s > CORNER - 45) { if (q.foot > 0.3) foot += dt; slow = Math.min(slow, v); } most = Math.max(most, v); if (Math.abs(side) > HALF) wide += dt; wob += Math.abs(q.lean - was); was = q.lean;
        if (s > CORNER - 62 && s < CORNER + 42 && (due -= dt) <= 0) { due += 0.1; tape.push([b.x, b.z, q.h, q.chi, q.tuck, q.lean, q.fall ? 1 : 0, q.glove, q.foot, q.out ? 1 : 0].map((x, i) => Math.round(x * (i < 2 ? 100 : 1000)) / (i < 2 ? 100 : 1000))); }
      } });
      const score = (fell ? 9 : 0) + wide * 4 + foot * 2 + Math.max(0, most * 0.72 - slow) * 0.4 + Math.max(0, wob - 3.2) * 0.4; if (!best || score < best.score) best = { score, tape, take: n + 1 }; clean = score < 0.9;
      if (clean) { yield* Q.settle(0.4); yield* Q.say('Teo', 'That. That one.', 1.5); yield* S.fade(1, 0.4); break; }
      yield* S.fade(1, 0.35); Q.off(); hour += 0.62; if (n === 4) break;
      const say = fell ? 'Good fall. Wrong film.' : wide > 0.15 ? 'You left the picture.' : foot > 0.2 ? 'Put the foot away.' : slow < most * 0.72 ? 'You looked down.' : 'Nearly. Once more, lazier.'; S.wide(true); K.sun(hour); watch = c.clone(); S.look(c, T.at().setY(T.want.y + 1.2), 38); yield* S.fade(0, 0.3); yield* Q.say('Teo', say, 1.7); yield* S.fade(1, 0.25); S.wide(false);
    }
    Q.off(); if (!clean) { yield* S.fade(0, 0.3); yield* Q.say('Teo', 'I’ve got enough. I’ll cut round it.', 2); yield* S.fade(1, 0.3); }
    const road = (D.state.crews ??= {}).road ??= { n: 0 }; road.clip = { take: best.take, hour: Math.round(hour * 100) / 100, tape: best.tape }; D.host.save();
    prop.visible = false; yield* playback(D, K, Q, road.clip, T); T.want.hands = null;
    S.wide(true); watch = c.clone(); S.look(c, T.at().setY(T.want.y + 1.2), 40); yield* S.fade(0, 0.4); yield* Q.say('Teo', 'I’ve three hundred of these. That’s yours.', 2.4); yield* S.wait(0.3); Q.done('corner'); { const g = Q.road.at(CORNER + 10, 2.4); K.leave(g.x, g.z, g.h); }
  } },
  // The film of it, any time after.
  clip: { name: 'Your corner', *run(D, K) { const Q = kit(D, K), c = D.state.crews.road.clip; D.sky('clear', { wind: 3 }); K.sun(c.hour); const T = Q.by('Teo', CORNER + 4, -(Math.sign(Q.road.at(CORNER).k) || 1) * (HALF + 1.2), 0); yield* playback(D, K, Q, c, T); } },

  // ---- Four. What the hands are for. ----
  hands: { name: 'Hand signals', *run(D, K) {
    const { S, V, b, input } = D, Q = kit(D, K), S0 = 40; Q.keep();
    const M = Q.roll('Marit', { s: S0 + 18, v: 0 }), T = Q.roll('Teo', { s: S0 + 10, v: 0, side: 0.3 }), P = Q.roll('Pip', { s: S0 - 9, v: 0, side: -0.4 }), G = Q.roll('Duncan', { s: S0 - 16, v: 0, side: 0.3 });
    S.wide(true); const c = Q.at(S0 + 24, -3.4, 1.6); S.look(c, Q.at(S0 + 12, 0, 1), 46); yield* S.fade(0, 0.5); yield* Q.say('Marit', 'You see what I see, late.', 1.8); yield* Q.say('Marit', 'So I tell you. You tell them.', 2); yield* S.fade(1, 0.3); S.wide(false);
    Q.on(S0, 1); S.par(S.fade(0, 0.4)); const unlens = Q.lens(36);
    // What there is on the road, and where. side: which side it is on.
    const jobs = [{ s: 175, sign: 'left', what: 'bike' }, { s: 330, sign: 'right', what: 'gravel' }, { s: 500, sign: 'slow', what: 'cart' }, { s: 660, sign: 'right', what: 'gravel' }, { s: 830, sign: 'left', what: 'bike' }, { s: 1010, sign: 'slow', what: 'cart', lead: true }].map(j => ({ ...j, s: TOP.later(j.s) })), word = { left: 'Bike up', right: 'Gravel', slow: 'Slow' };
    for (const j of jobs) thing(D, Q, j);
    let now = null, mine = '', mineFor = 0, got = 0, wrong = 0, first = false, lastKey = '', swing = 0; const touchRow = buttons(D, k => { lastKey = k; }), down = {};
    const pressed = () => { const p = input.pad, o = { left: p?.buttons[2]?.value > 0.5 || input.keys('KeyQ'), slow: p?.buttons[3]?.value > 0.5 || input.keys('KeyF'), right: p?.buttons[1]?.value > 0.5 || input.keys('KeyE') }; let k = lastKey; lastKey = ''; for (const n in o) { if (o[n] && !down[n]) k = n; down[n] = o[n]; } return k; };
    const ask = () => input.using === 'touch' ? 'Pass it on' : `<b>${Q.btn('□', 'Q', '')}</b>Left &nbsp; <b>${Q.btn('△', 'F', '')}</b>Slow &nbsp; <b>${Q.btn('◯', 'E', '')}</b>Right`;
    const wait = (secs, f) => S.par((function* () { yield* S.wait(secs); f(); })());
    yield* Q.down({ to: 1130, name: 'Third in the line', v0: 7, each: (dt, s, v, side) => {
      const front = first ? [] : [T, M], cart = jobs.find(j => j.what === 'cart' && s > j.s - 55 && s < j.s + 2);
      lead(Q, s, v, front, cart ? 5 : 6.5, 5.5); for (const [i, k] of front.entries()) k.want.side = beyond(side, 0.8 + 0.35 * i); [P, G].forEach((k, i) => { const w = -(8 + i * 7), off = k.s - s; k.want.v = Math.max(2, Math.min(25, v + (w - off) * 0.6)); k.want.tuck = v > 9 ? 1 : 0; });
      if (first) for (const [i, k] of [M, T].entries()) { const w = -(22 + i * 7), off = k.s - s; k.want.v = Math.max(1.5, Math.min(24, v + (w - off) * 0.5)); k.want.side = off > -6 ? 2.6 : 0.3; }
      const j = jobs.find(q => !q.over && s > q.s - 62 && s < q.s);
      if (j && j !== now) { now = j; j.t = 0; if (!first) { M.sign = j.sign; wait(0.45, () => { if (!j.over) T.sign = j.sign; }); } }
      if (now && !now.over) {
        now.t += dt; const k = pressed(); if (now.t > (first ? 0.1 : 0.8) && !now.asked) { now.asked = true; S.hint(ask()); touchRow.show(true); }
        if (k) { mine = k; mineFor = 1.5; const ok = k === now.sign; now.over = true; now.ok = ok; S.hint(); touchRow.show(false); if (ok) got++; else wrong++; wait(0.35, () => { P.sign = k; }); wait(0.7, () => { G.sign = k; }); D.sound.tock(0.5); if (ok) wait(0.5, () => Q.call('Pip', `${word[k]}!`)); }
        else if (s > now.s - 9) { now.over = true; now.ok = false; wrong++; S.hint(); touchRow.show(false); }
        if (now.over) { const j2 = now; wait(1.3, () => { M.sign = T.sign = P.sign = G.sign = ''; }); if (!j2.ok) wait(0.9, () => { swing = 2.6; Q.call('Pip', ['Wiiide!', 'Wide again!', 'I like it out here!'][(wrong - 1) % 3]); }); }
      } else pressed();
      mineFor -= dt; if (Q.board) Q.board.sign = mineFor > 0 ? mine : '';
      swing -= dt; P.want.side = swing > 0 ? 3 : -0.4; if (swing > 0) P.want.v = Math.min(26, v + 5);       // out round you, laughing, and back
      G.want.side = swing > 0 ? -3 : 0.3;
      if (!first && s > 875) { first = true; Q.call('Marit', 'You’re in front.'); M.sign = T.sign = ''; }
    } });
    touchRow.off(); S.hint(); yield* Q.settle(1.6); yield* S.fade(1, 0.35); unlens(); Q.off(); for (const k of [M, T, P, G]) k.show(false); S.wide(true);
    const at = Q.road.near(b.x, b.z).s, side = 5; const m = Q.by('Marit', at + 2, side, -PI / 2), p = Q.by('Pip', at + 4, side + 0.2, -PI / 2 - 0.4), g = Q.by('Duncan', at + 5.6, side, -PI / 2 - 0.6); Q.by('Teo', at + 0.4, side + 0.3, -PI / 2 + 0.3); const you = Q.by(K.from.you(), at + 3, 2, PI / 2); you.see(m.at().setY(m.want.y + 1.4)); for (const F of [m, p, g]) F.see(you.at().setY(you.want.y + 1.5));
    const e = Q.at(at - 4.5, -2.4, 1.5), to = Q.at(at + 3.4, 3.8, 1.1); S.par(S.shot([e, to, 46], [e.clone().lerp(to, 0.1), to, 44], 9)); yield* S.fade(0, 0.4);
    yield* Q.say('Pip', wrong ? 'I went in the actual grass.' : 'I didn’t even look. I just knew.', 2); yield* Q.say('Marit', wrong ? 'And whose arm was that?' : 'That’s it. That’s the whole thing.', 1.9); p.do('laugh'); yield* S.wait(0.7); yield* Q.say('Duncan', 'Is there one for breakfast?', 1.8); m.do('laugh'); yield* S.wait(0.8); Q.done('hands'); { const w = Q.road.at(at + 1, 2.2); K.leave(w.x, w.z, w.h); }
  } },

  // ---- Five. The whole of it, before anybody is up. ----
  light: { name: 'First light', *run(D, K) {
    const { S, V, b, lerp, clamp, ease, sound } = D, Q = kit(D, K), S0 = 14; K.sun(5.5); D.sky('high', { wind: 1 }); D.sunset('rose'); Q.keep();
    yield* whole(D, K, Q, S0, { dawn: [5.5, 6.75], open: function* () { yield* Q.say('Duncan', 'This isn’t a time.', 1.7); yield* Q.say('Marit', 'It’s the only one that’s ours.', 2); }, said: [[0.2, 'Nobody’s up.'], [0.44, 'Not the gulls. Not the baker.'], [0.62, 'There.'], [0.9, 'Duncan: I can smell it.']] });
    // Up on the platform with no number.
    const top = beside(DEAD.mid, 0, DEAD.y)[1], P3 = (s, v, up = 0) => { const [x, y, z] = beside(s, v, DEAD.y + up); return V(x, y, z); }, f = (() => { const [, , , ux, uz] = alongVia(DEAD.mid); return Math.atan2(ux, uz); })();
    const hook = crew('road').hook, hs = DEAD.hooks[hook], at = hookAt(hook), mid = (DEAD.in + DEAD.out) / 2, put = (n, s, v, face, more) => { const p = P3(s, v), F = D.folk(ROAD_CREW[n] ?? n, p.x, p.z, f + face, { rest: 0, ...more }); F.y = p.y; F.step(0.016); return F; }, eyes = F => F.at().add(V(0, 1.5, 0));
    const M = put('Marit', hs + 1.3, mid + 0.7, -PI / 2 - 0.5), T = put('Teo', hs + 3, mid + 0.2, -PI / 2 - 0.9), I = put('Pip', hs - 1.6, mid + 0.4, PI / 2 - 0.4), G = put('Duncan', hs - 3, mid, PI / 2 + 0.2), lamp = crewLamp(crew('road').lamp, 'road'); K.sun(6.9);
    b.y = top; const p0 = P3(hs, mid - 0.5); S.wide(true); { b.x = p0.x; b.z = p0.z; } const long = P3(DEAD.from + 1.5, mid - 0.6, 1.7); S.par(S.shot([long, P3(DEAD.to, DEAD.back, 1.9), 48], [P3(DEAD.from + 3, mid - 0.5, 1.7), P3(DEAD.to, DEAD.back, 1.9), 46], 7)); yield* S.fade(0, 0.7); yield* S.wait(1); yield* S.line('Eight hooks. Nothing on any of them.', 2.4); yield* S.fade(1, 0.35);
    S.wide(false); const E = D.eyes({ x: p0.x, z: p0.z, face: f - PI / 2, h: 1.6, fov: 58 }); E.at.y = p0.y + 1.6; const arm = K.hand(), aim = (to, k) => { const dx = to.x - E.at.x, dz = to.z - E.at.z; E.yaw += D.wrap(Math.atan2(dx, dz) - E.yaw) * k; E.pitch += (Math.atan2(to.y - E.at.y, Math.hypot(dx, dz)) - E.pitch) * k; }; let gaze = eyes(M); aim(gaze, 1); S.par((function* () { while (!E.shut) { const dt = yield; aim(gaze, 1 - Math.exp(-dt * 4)); if (!E.shut) E.see(); } })());
    for (const F of [M, T, I, G]) F.see(E.at); S.add(lamp.root); lamp.root.position.copy(M.at()).add(V(0, 1.18, 0)).lerp(E.at.clone().setY(p0.y + 1.18), 0.3); M.want.hands = [null, [-0.1, 1.15, 0.45]]; yield* S.fade(0, 0.5); yield* Q.say('Marit', 'Out of the shed. That’s my first wheel, on the lid.', 2.8); yield* S.press('Take it'); const from = lamp.root.position.clone(), rest = () => E.p(0.16, -0.22, 0.5), ring = V(0, 1, 0), hold = p => { lamp.root.position.copy(p); arm.grip(p.clone().add(V(0, -0.01, 0)), E.p(0.42, -0.5, 0.05), ring, 0.03, 0.6); };
    yield* K.move(0.6, k => hold(from.clone().lerp(rest(), k))); M.want.hands = null; gaze = at.clone().add(V(0, -0.2, 0)); let h = 0; const lift = S.par((function* () { while (h < 1) { yield; hold(rest().lerp(at, ease(h))); } })());
    yield* S.hold('Hang it', 1.6, k => { h = Math.min(0.999, k); }); h = 1; yield* S.join(lift); lamp.root.position.copy(at); arm.hide(); sound.tock(0.8); sound.tone({ type: 'sine', freq: 660, len: 1.4, vol: 0.03 }); yield* S.wait(0.35); yield* K.move(0.9, k => lamp.on(k)); yield* S.wait(1);
    yield* S.fade(1, 0.4); E.shut = true; arm.root.removeFromParent(); D.near(false); (D.state.skate ??= { board: 'downhill', tricks: 0, slides: 0, grinds: 0, top: 0 }).board = 'downhill'; Q.done('light'); lamp.root.visible = false; D.host.dead?.hang([crew('road')], 1);
    // And that afternoon.
    K.sun(16.4); D.sky('clear', { wind: 3 }); D.sunset(); S.wide(true); const seat = (F, s) => { const p = P3(s, DEAD.back - 0.75); Object.assign(F.want, { x: p.x, z: p.z, face: f - PI / 2 }); F.g.userData.life.placed = false; F.see(null); }; [[M, 2.2], [T, 4], [I, -1.8], [G, -3.4]].forEach(([F, o]) => seat(F, hs + 1 + o)); const you = put(K.from.you(), hs + 1.2, DEAD.back - 0.75, -PI / 2), ft = D.host.fourTen(); let done = false;
    const cam = P3(hs + 9.5, DEAD.in + 0.7, 1.7), look = P3(hs - 7, DEAD.in + 0.9, 1.35); S.par(S.shot([cam, look, 52], [cam.clone().add(V(0, 0.15, 0)), look, 48], 16)); S.title('Ten past four'); S.par((function* () { yield* S.wait(2); S.title(''); })()); ft?.go(DEAD.mid - 150); sound.horn(0.25, 1.3); yield* S.fade(0, 0.6);
    const all = [M, T, I, G, you]; S.par((function* () { while (!done) { yield; const s = ft?.s(); if (s == null) continue; const w = P3(Math.max(DEAD.from - 30, Math.min(DEAD.to + 40, s)), 0, 2); for (const F of all) F.see(w); } })());
    yield* S.wait(2.6); yield* Q.say('Teo', 'Here it comes. Here it goes.', 2); yield* S.until(() => (ft?.v() ?? 0) < 8.6, 14); yield* S.wait(0.6); yield* Q.say('Pip', 'It’s slowing down.', 1.7); yield* S.until(() => (ft?.s() ?? 9999) > DEAD.mid + 26, 14);
    const c2 = P3(hs - 3.6, DEAD.in + 0.5, 1.5), l2 = P3(hs + 2, DEAD.back - 0.9, 1.35); yield* S.wait(0.4); S.par(S.shot([c2, l2, 48], [c2.clone().lerp(l2, 0.1), l2, 46], 9)); done = true; for (const F of all) F.see(P3(DEAD.to + 60, 0, 2)); yield* S.wait(1.2); yield* Q.say('Marit', 'Thirty years. It’s never slowed down.', 2.5); yield* S.wait(0.5); I.do('cheer'); yield* Q.say('Duncan', 'It’ll want more than one lamp.', 2.2);
    S.title('You’re in'); yield* S.wait(2.8); S.title(''); yield* S.wait(0.7); { const [x, , z] = beside(DEAD.foot + 3, DEAD.in + 0.9); K.leave(x, z, f); }
  } },

  // Any afternoon after that, at whatever hour it is.
  roll: { name: 'The Long Road', *run(D, K) { const Q = kit(D, K); Q.keep(); yield* whole(D, K, Q, 14, { said: [] }); const p = Q.road.at(Q.road.long - 12, 0); K.leave(p.x, p.z, p.h); } },
};

// The whole road with all four, top to bottom. dawn: the hours it goes through on the way.
function* whole(D, K, Q, s0, { dawn = null, open = null, said = [] }) {
  const { S, b, lerp, clamp } = D, road = Q.road, four = [['Marit', 16, 0.5], ['Teo', 8, -0.7], ['Pip', -6, 1.2], ['Duncan', -13, 0]].map(([n, o, side]) => Q.roll(n, { s: Math.max(1, s0 + o), v: 0, side })), [M, T, P, G] = four;
  S.wide(true); const c = Q.at(s0 + 24, -4.2, 1.35), to = Q.at(s0 + 4, 0, 1); S.look(c, to, 50); yield* S.fade(0, 0.7); if (open) yield* open(); else yield* S.wait(1); yield* S.fade(1, 0.3); S.wide(false);
  Q.on(s0, 1.5); S.par(S.fade(0, 0.5)); const unlens = Q.lens(46), words = said.map(q => [...q]), end = road.long - 12; let pass = 0;
  S.hint(`<b>${Q.btn('✕', 'Space', 'Hop')}</b>Push &nbsp; <b>${Q.btn('R2', 'W', 'Stick up')}</b>Tuck`); let n = 0; const along = K.along(words);
  yield* Q.down({ to: end, v0: 8, name: 'The quay', each: (dt, s, v, side) => {
    const k = (s - s0) / (end - s0); along(k); if (s > s0 + 60) S.hint(); if (dawn && Math.floor(k * 160) > n) { n = Math.floor(k * 160); K.sun(lerp(dawn[0], dawn[1], k)); }
    lead(Q, s, v, [T, M], 8, 7); T.want.side = beyond(side) + 0.4 * Math.sin(T.s * 0.012); M.want.side = beyond(side, 1.2) + 0.4 * Math.sin(M.s * 0.012 + 0.6);
    // Pip and Duncan come by and drop back again, so there is always somebody.
    pass += dt; const by = Math.sin(pass * 0.16) > 0.2 ? 5 : -7; [[P, by, 2.3], [G, -by - 6, -2.2]].forEach(([q, w, side]) => { const off = q.s - s; q.want.v = Math.max(2.5, Math.min(26, v + (w - off) * 0.45)); q.want.tuck = v > 9 ? 1 : 0; q.want.side = Math.abs(off) < 9 ? side : side * 0.3; });
    if (s > road.long - 70) for (const q of four) if (q.s > road.long - 10) q.want.v = 0;
  } });
  S.hint(); yield* Q.settle(2.2); yield* S.fade(1, 0.6); unlens(); Q.off(); for (const q of four) q.show(false);
}

// What Teo filmed: you, from where Teo stood, half as fast through the middle of it.
function* playback(D, K, Q, clip, T) {
  const { S, V, clamp, wrap, height, lerp } = D, tape = clip.tape, k = skater(world, Q.road, K.from.you(), { scene: D.scene }), eye = T.at().setY(T.want.y + 1.45), n = tape.length - 1; k.held = true; S.later(() => k.away()); T.g.visible = false; T.plank.visible = false; S.wide(true); S.title(`Long Road, take ${clip.take}`); S.par((function* () { yield* S.wait(1.8); S.title(''); })());
  const show = (u, dt) => { const i = Math.min(n - 1, Math.floor(u)), f = u - i, a = tape[i], c = tape[i + 1], m = j => lerp(a[j], c[j], f), h = j => a[j] + wrap(c[j] - a[j]) * f, x = m(0), z = m(1), v = Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.1, chi = h(3); k.pose({ x, z, alt: height(x, z), h: h(2), chi, vx: Math.sin(chi) * v, vz: Math.cos(chi) * v, tuck: m(4), lean: m(5), fall: a[6] ? {} : null, glove: m(7), foot: m(8), out: !!a[9] }, dt); return V(x, height(x, z) + 0.85, z); };
  let u = 0; const at = show(0, 0.02); S.look(eye, at, 30); S.par(S.fade(0, 0.4)); D.sound.tone({ noise: true, freq: 300, len: 3, vol: 0.05 });
  while (u < n - 0.05) { const dt = yield, mid = Math.abs(u / n - 0.62) < 0.22; u = Math.min(n - 0.01, u + dt * 10 * (mid ? 0.42 : 1)); const p = show(u, dt); at.lerp(p, 1 - Math.exp(-dt * 14)); S.look(eye, at, clamp(420 / eye.distanceTo(at), 11, 44)); }
  yield* S.wait(0.4); yield* S.fade(1, 0.5); T.g.visible = true; T.plank.visible = true; k.show(false);
}
// Teo's camera: an old one, with a handle.
function camera() { const g = new THREE.Group(), m = (w, h, d, c, y = 0, z = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); q.position.set(0, y, z); g.add(q); }; m(0.09, 0.12, 0.2, 0x2b2d30); m(0.05, 0.05, 0.1, 0x17181b, 0.01, 0.14); m(0.03, 0.03, 0.17, 0x55585c, 0.1); return g; }

// What there is on the road: somebody riding up it on your left, gravel washed over the right of it, somebody crossing with a wheelbarrow.
function thing(D, Q, j) {
  const { S, V, height } = D, b = D.b;
  if (j.what === 'gravel') { const g = new THREE.Group(), n = 90, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshLambertMaterial({ color: 0xa89a80 }), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n), p = Q.at(j.s + Math.sin(a) * r * 4.5, -2.3 + Math.cos(a) * r * 1.5, 0.02); o.position.copy(p); o.scale.setScalar(0.6 + (i % 5) * 0.28); o.rotation.set(i, i * 2, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } g.add(m); S.add(g); return; }
  if (j.what === 'bike') { const pts = []; for (let s = j.s + 46; s > j.s - 130; s -= 4) { const p = Q.road.at(s, 2.6); pts.push([p.x, p.z]); } let c = null; S.par((function* () { yield* S.until(() => Q.s > j.s - 85); c = D.cyclist({ kit: ROAD_CREW.Duncan.kit, look: { ...ROAD_CREW.Marit.look, hair: 'bun' } }); c.go(pts, { v: 3 }); yield* S.until(() => Q.s > j.s + 60); c.g.visible = false; })()); return; }
  S.par((function* () { yield* S.until(() => Q.s > j.s - 95); const a = Q.road.at(j.s, -5.4), z = Q.road.at(j.s, 5.6), F = D.folk({ kit: { ...ROAD_CREW.Teo.kit, top: 'flannel-red', head: 'straw-hat', carry: 'none' }, look: { ...ROAD_CREW.Duncan.look, hairColor: 'grey' } }, a.x, a.z, a.h + Math.PI / 2, { rest: 0, hands: [[0.24, 0.72, 0.42], [-0.24, 0.72, 0.42]] }), w = barrow(); S.add(w);
    S.par((function* () { while (!F.gone) { yield; const f = F.want.face; w.position.set(F.want.x + Math.sin(f) * 0.95, height(F.want.x, F.want.z), F.want.z + Math.cos(f) * 0.95); w.rotation.y = f; } })()); yield* S.until(() => Q.s > j.s - 62); yield* F.walk(z.x, z.z, 1.75); yield* S.until(() => Q.s > j.s + 50); F.leave(); S.drop(w); })());
}
function barrow() { const g = new THREE.Group(), add = (geo, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); }; add(new THREE.BoxGeometry(0.62, 0.3, 0.8), 0x3f7a5a, 0, 0.55, 0.1); add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14).rotateZ(Math.PI / 2), 0x2b2d30, 0, 0.2, 0.62); for (const s of [-0.26, 0.26]) add(new THREE.BoxGeometry(0.05, 0.05, 1.1), 0x8a6f52, s, 0.6, -0.4, 0.12); for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.11, 8, 6), 0xd98324, (i % 3 - 1) * 0.17, 0.74 + (i > 5 ? 0.1 : 0), 0.35 - Math.floor(i / 3) * 0.24); return g; }
// Three buttons on the glass, for whoever has no others.
function buttons(D, tell) { // To one side of you, so you see past yourself to them.
const beyond = (side, k = 1) => { const w = side > 0.3 ? side - 1.9 * k : side + 1.9 * k; return Math.max(-2.7, Math.min(2.7, w)); };
const row = document.createElement('div'); row.style.cssText = 'position:absolute;left:0;right:0;top:24vh;display:none;justify-content:center;gap:14px;pointer-events:auto;z-index:70'; for (const [k, w] of [['left', '← Left'], ['slow', '↑ Slow'], ['right', 'Right →']]) { const q = document.createElement('button'); q.textContent = w; q.style.cssText = 'font:600 18px system-ui;padding:14px 20px;border-radius:14px;border:0;background:#f7f1e3;color:#17181b'; q.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tell(k); }); row.append(q); } D.S.root.append(row); D.S.later(() => row.remove()); return { show(on) { row.style.display = on && D.input.using === 'touch' ? 'flex' : 'none'; }, off() { row.remove(); } }; }
