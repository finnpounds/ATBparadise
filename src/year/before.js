// Story mode on Homespoke, the October before (docs/story-islands.md): the last train went a year back, and this is the night before you came. You are in your own house, packing; on the hall table is an envelope with a letter
// in it, and somebody is going to put a book in there. Wren rides along, in no hurry, because it is a nice evening. Words: fallwords.js (BEFORE).
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { solid, B, C } from '../second/solid.js';
import { paper } from '../owners/things.js';
import { SOMEBODY, BIKE, WALT } from '../water/kit.js';
import { people, yours as island, note, noted, platform, atStation, COAT, HAND } from './kit.js';
import { theBook } from './train.js';
import { roomed } from './low.js';
import { reaching, packing, envelope, mug, SILL, TABLE, ENV } from './reach.js';
import { BEFORE as W } from './fallwords.js';
import { changed } from './dana.js';
import { HERS } from './bikewords.js';

const PI = Math.PI, OCT = 7.4;
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
// Your house on Spoke Street: where you stand to look in at the window; and the bench of ground by the lake.
export const BEFORE_SPOTS = { house: { x: -60, z: -17.6, face: PI }, lake: { x: 144, z: 115.4, face: 0.12 } }, EMIL = { x: -78, z: -5, face: PI / 2 + 0.23 };

// She rides where you rode, a few lengths back or beside you, and stops when you do.
export const along = D => {
const { S, b, clamp } = D;
  const R = D.cyclist(SOMEBODY, BIKE), trail = []; let side = 1.5, v = 0; const m = D.me(); { const c = Math.cos(b.heading), n = Math.sin(b.heading); R.x = m.x - c * 1.7 + n * 1.4; R.z = m.z + n * 1.7 + c * 1.4; } R.heading = b.heading; R.v = 0; R.lay(0.016, R.heading, false);
  S.par((function* () { for (;;) { const dt = yield, q = D.me(), was = R.heading, l = trail.at(-1); if (R.hold) continue; if (!l || Math.hypot(q.x - l[0], q.z - l[1]) > 0.7) { trail.push([q.x, q.z]); if (trail.length > 60) trail.shift(); }
    const far = Math.hypot(q.x - R.x, q.z - R.z); if (far > 70) { const p = trail[0]; R.x = p[0]; R.z = p[1]; }      // (you went by train, or down a cliff)
    while (trail.length > 1 && Math.hypot(trail[0][0] - R.x, trail[0][1] - R.z) < 1.4) trail.shift(); const c = Math.cos(b.heading), n = Math.sin(b.heading), by = [q.x - c * 2.1 + n * 0.6, q.z + n * 2.1 + c * 0.6], p = far < 11 ? by : trail[0] ?? [q.x, q.z], gap = far < 11 ? Math.hypot(by[0] - R.x, by[1] - R.z) : far, want = gap > 1.2 ? clamp(1.4 * (gap - 0.5), 0, 14) : 0;      // (never behind you: that is where you look from)
     v += clamp(want - v, -9 * dt, 5 * dt); if (v > 0.05) { const a = Math.atan2(p[0] - R.x, p[1] - R.z); R.heading += D.wrap(a - R.heading) * (1 - Math.exp(-dt * 6)); R.x += Math.sin(R.heading) * v * dt; R.z += Math.cos(R.heading) * v * dt; } R.v = v; R.lay(dt, was, v > 1); } })()); return R;
};

export function steps(D) {
  const { S, V, clamp, lerp, ease, height, sound, input, b, state } = D, K = handy(D), { talk, murmur, folk, face } = people(D, K, { Wren: SOMEBODY }), SKIN = { sleeve: 0x2f56a8 }, H = BEFORE_SPOTS.house, L = BEFORE_SPOTS.lake;
  const held = (hour = 19) => { D.dress(state.build, { who: COAT, mark: null }); D.host.month(OCT); D.clock(hour); D.sky('clear', { wind: 2 }); state.weather.wet = 0.7; S.add(new THREE.HemisphereLight(0x9fb4dc, 0x5a4636, 0.5)); };

  // ---- Off the train, and it is a year ago. ----
  function* line() {
    held(17.5); D.sunset('gold'); const p = platform(), a = D.P.gate.face, q = set(D, K, p, { exact: true, yaw: a }), w = q.at(-0.75, 2.0), wren = folk('Wren', w.x, w.z, a + PI, { rest: 0 }), cast = { Wren: wren };
    S.wide(true); S.dark = 1; S.title(W.title); { const eye = q.cam(6, 3.2, -9, q.v(0, 1.2, 3)), to = q.v(0, 2.2, 14); S.par(S.shot([eye, to, 50], [eye.clone().lerp(to, 0.08), to, 48], 7)); } yield* S.fade(0, 1.4); yield* S.wait(2); S.title(W.month); yield* S.wait(2.4); S.title(''); yield* S.fade(1, 0.4); S.wide(false);
    const E = q.eyes(0, 0, 0, { h: 1.6, pitch: -0.05, turn: [1.6, 0.9], fov: 48 }); K.eyes(E, 0.6); wren.want.face = a; wren.see(q.v(0, 2.4, 20)); yield* S.fade(0, 0.5); yield* S.wait(1); yield* S.line(W.here[0]); wren.want.face = a + PI; wren.see(E.at); yield* talk(E, cast, W.here.slice(1)); yield* S.wait(0.5); yield* talk(E, cast, W.book); yield* S.wait(0.6); yield* talk(E, cast, W.joan); yield* S.wait(0.5); yield* talk(E, cast, W.street); wren.see(q.v(6, 1.5, 12)); yield* S.wait(1.6); yield* S.fade(1, 0.6);
  }

  // ---- The evening. One thing to do in it, and no hurry. ----
  const roam = function* (run, hour, jobs) { island(D, { jobs, list: () => W.list, shop: W.shop, book: W.shelf, bridge: false }); yield* D.free(function* () { state.weather.wet = 0.6; D.sky('clear', { wind: 2 }); S.par(emil()); yield* run(along(D)); }, { hour, month: OCT, puddle: true }); };
  // Until where you are asked to be is taken; the lake is there meanwhile, any number of times.
  // Emil, out for a walk down your street, on his way home: the book is true (Finn, 2026-12-31: "The book should also just be true.").
  const emil = function* () {
    const F = D.folk(WALT, EMIL.x, EMIL.z, EMIL.face, {}); let d = 99; const look = () => { const q = D.me(); d = Math.hypot(q.x - F.g.position.x, q.z - F.g.position.z); return V(q.x, height(q.x, q.z) + 1.4, q.z); };
    for (;;) { yield; const at = look(); F.see(d < 26 ? at : null); if (d < 13 && S.quiet) break; }
    F.do('wave'); for (const l of W.emil) { const n = /^(\w+):/.exec(l)?.[1]; if (n) murmur(n, l); S.say(l, 2.2); F.see(look()); yield* S.wait(2.4); } F.see(null); yield* F.walk(EMIL.x + 32, EMIL.z - 7.5, 1.1);
  };
  const until = function* (R, hour, at, words, r) {
    let hit = false, sit = false; const off = at && D.offer(at, words, () => { hit = true; }, r); D.offer(L, W.lake.take, () => { sit = true; }, 9);
    while (!hit) { yield; if (!sit) continue; sit = false; yield* D.aside(function* () { R.hold = true; R.g.visible = false; yield* lake(); D.clock(hour); D.place(L.x - 1, L.z - 6, L.face + PI); R.hold = false; R.g.visible = true; }); }
    off();
  };
  function* ride() {
    if (Math.hypot(b.x - D.P.gate.x, b.z - D.P.gate.z) < 3) D.place(platform().x, platform().z, D.P.gate.face);
    yield* roam(function* (R) { yield* S.wait(1); D.goal(W.goal, H); S.say(W.mine, 6); S.par((function* () { yield* S.wait(11); for (const l of changed(state).length > 1 ? HERS.other : HERS.same) { while (!S.quiet) yield; if (l.startsWith('Wren')) murmur('Wren', l); S.say(l, 2.8); yield* S.wait(3); } })()); yield* until(R, 18.1, H, W.take, 6); D.goal(null); }, 18.1, () => [{ id: 'house', group: 'Story', title: W.goal, note: W.note, at: H }]); yield* S.fade(1, 0.6);
  }
  function* lake() {
    D.show('none'); D.dress(state.build, { who: COAT, mark: null }); D.clock(Math.max(17.9, D.host.hour())); D.sunset('rose'); const q = set(D, K, L, { exact: true, yaw: L.face }), w = q.at(-0.62, 0.5), y = q.at(0.55, 0.5), wren = folk('Wren', w.x, w.z, L.face, { sit: 1, seat: 0.08, rest: 0 }), you = D.folk(COAT, y.x, y.z, L.face, { sit: 1, seat: 0.08, rest: 0 }), to = q.v(0, 1.4, 14); wren.see(q.v(-3, 0.4, 30)); you.see(q.v(2, 0.4, 30));
    S.wide(true); const eye = q.cam(0.3, 1.5, -4.6, q.v(0, 0.8, 1)); S.par(S.shot([eye, to, 50], [eye.clone().add(V(0, 0.5, 0)), to, 48], 12)); yield* S.fade(0, 0.8); yield* S.wait(2); for (const l of noted('swim') ? W.lake.after : W.lake.words) { if (/^Wren/.test(l)) { wren.see(face(you)); murmur('Wren', l); } else you.see(face(wren)); yield* S.line(l); } wren.see(q.v(-3, 0.4, 30)); you.see(q.v(2, 0.4, 30)); yield* S.wait(3); note('swim'); yield* S.fade(1, 0.6); S.wide(false); wren.leave(); you.leave();
  }

  // ---- In at your own window. You, a year ago, with your back to it; the hall table is under the sill. ----
  function* window_() {
    held(18.3); D.place(H.x, H.z, H.face); D.show('none'); const U = roomed(D, { at: [H.x, H.z], y: height(H.x, H.z) + 40, yaw: 0, wall: 0x9fb4a6, trim: 0x6a4630, quilt: 0x3f6f8a }), { R, E, arm, B3, on } = U, p = (x, y, z) => R.localToWorld(V(x, y, z)); B3.open?.(1);
    // Your eyes are at the foot of the room, low, with the sill in front of them.
    const at0 = p(0.15, 1.12, 1.5), sill = S.add(solid([[B(2.4, 0.07, SILL.deep), 0xe8dfca, 0, 0, 0], [B(2.4, 1.2, 0.06), 0x6a4630, 0, -0.62, -0.03], [B(0.07, 1.9, 0.09), 0xe8dfca, -1.05, 0.95, 0], [B(0.07, 1.9, 0.09), 0xe8dfca, 1.05, 0.95, 0]])); sill.position.copy(p(0.15, SILL.y - 0.035, SILL.z)); sill.rotation.y = R.rotation.y;
    const table = S.add(solid([[B(0.9, 0.05, 0.4), 0x8a6640, 0, 0, 0], ...[-0.4, 0.4].map(x => [B(0.05, 0.7, 0.05), 0x6a4a2c, x, -0.36, 0.1])])); table.position.copy(p(TABLE.x, TABLE.y - 0.025, TABLE.z)); table.rotation.y = R.rotation.y;
    const env = S.add(envelope()), cup = S.add(mug()); env.position.copy(p(ENV.x, TABLE.y, ENV.z)); env.rotation.y = R.rotation.y + ENV.yaw; cup.position.copy(p(0.755, TABLE.y, 0.72)); cup.rotation.y = R.rotation.y - 0.5;
    Object.assign(E, { still: true, fov: 56 }); E.at.copy(at0); E.yaw = R.rotation.y + PI; E.pitch = -0.1; K.eyes(E, 0.5); arm.hide(); const right = K.hand({ ...SKIN, stay: true }), left = K.hand({ ...SKIN, s: 1, stay: true });
    // Yourself: folding socks into a bag, humming; and now and then, a look round.
    const y0 = p(-0.62, 0, -0.55), you = D.folk(COAT, y0.x, y0.z, Math.atan2(U.bagAt.x - y0.x, U.bagAt.z - y0.z), { rest: 0 }); you.y = p(0, 0, 0).y; const him = packing(D, { you, bagAt: U.bagAt, seat: y0.clone().setY(you.y), eye: () => E.at });
    { const g = S.add(solid([[B(40, 0.1, 40), 0x3c4a34, 0, -0.42, 21], [B(40, 1.7, 0.8), 0x2c3f30, 0, 0.4, 6.4], [B(0.8, 1.7, 14), 0x2c3f30, 4.6, 0.4, 7], [B(3.4, 3.4, 0.16), 0xc9c2b0, 2.86, 0.9, 1.02], ...[0, 1, 2, 3, 4].map(i => [B(3.4, 0.03, 0.04), 0xa9a290, 2.86, -0.3 + i * 0.55, 1.12])])); g.position.copy(p(0, 0, 0)); g.rotation.y = R.rotation.y; }      // (the garden, and the wall you are up against)
    const w = p(0.95, 0, 1.55), wren = folk('Wren', w.x, w.z, R.rotation.y + PI, { rest: 0 }); wren.y = p(0, 0, 0).y - 0.35; wren.see(face(you)); S.dark = 1; yield* S.fade(0, 0.9); yield* S.wait(2.2); yield* S.line(W.peek[0]); yield* S.line(W.peek[1]); yield* K.turn(E, face(wren), 0.8); wren.see(E.at); yield* S.wait(0.3);
    const book = S.add(theBook()); wren.want.hands = [undefined, [0.05, 1.2, 0.42]]; book.rotation.set(-0.5, R.rotation.y + 0.75, 0); { const h = V(0, 0, 0); for (let u = 0; u < 0.7;) { u += yield; if (wren.hand(1, h)) book.position.copy(h).add(V(0, 0.1, 0)); } } yield* S.line(W.notyet[0]); yield* S.line(W.notyet[1]); yield* S.wait(0.3);
    // She opens it on the sill and writes in the front of it: you have read that, on the first train. (Finn, 2026-12-31: "that's perfect.") Then held out to you, and not let go of straight away.
    book.sign(0); yield* (function* () {
      const a0 = book.position.clone(), a1 = p(0.66, 1.0, 1.2), y0 = book.rotation.y, face0 = face(wren), tip = V(0, 0, 0), dir = V(0, 0, 0), local = v => wren.g.worldToLocal(v).toArray(), pen = S.add(solid([[C(0.0042, 0.0042, 0.13, 6), 0xe0a92e, 0, 0.083, 0], [C(0.0042, 0.0008, 0.018, 6), 0xe9d3a8, 0, 0.009, 0]])); let k = 0, off = 0; book.rotation.order = 'YXZ'; wren.see(a1);
      const lay = () => { book.updateMatrixWorld(true); book.localToWorld(tip.set(-0.113 + 0.1 * k + 0.13 * off, 0.019 - 0.1 * off + 0.004 * Math.sin(k * 90), 0.002 + 0.02 * off)); dir.set(0.5, -0.4, 0.75).normalize().transformDirection(book.matrixWorld); pen.position.copy(tip); pen.quaternion.setFromUnitVectors(V(0, 1, 0), dir); wren.want.hands = [local(book.localToWorld(V(-0.085 + 0.088 * k + 0.13 * off, 0.03 - 0.1 * off, 0.05 + 0.02 * off))), local(book.localToWorld(V(-0.1, -0.1, 0)))]; };
      S.par(K.turn(E, a1.clone().add(V(0, 0.02, 0)), 0.8, 27)); sound.page(); for (let u = 0; u < 0.8;) { u += yield; const e = ease(clamp(u / 0.8)); book.position.lerpVectors(a0, a1, e); book.rotation.set(lerp(-0.5, -0.85, e), lerp(y0, R.rotation.y - 0.42, e), 0); book.open(e); lay(); } yield* S.wait(0.5);
      for (let u = 0, s = 0; u < 2.6;) { const dt = yield; u += dt; book.sign(k = clamp(u / 2.6)); lay(); if ((s += dt) > 0.1 && Math.sin(u * 9) > -0.5) { s = 0; sound.tone({ noise: true, freq: 3200, len: 0.05, vol: 0.012 }); } } for (let u = 0; u < 2.1;) { u += yield; off = ease(clamp(u / 0.5)); lay(); }
      S.drop(pen); S.par(K.turn(E, face0, 0.8, 56)); sound.page(); for (let u = 0; u < 0.7;) { u += yield; const e = ease(clamp(u / 0.7)); book.position.lerpVectors(a1, a0, e); book.rotation.set(lerp(-0.85, -0.5, e), lerp(R.rotation.y - 0.42, y0, e), 0); book.open(1 - e); wren.want.hands = [undefined, local(book.localToWorld(V(0, -0.09, 0)))]; } book.rotation.order = 'XYZ'; book.rotation.set(-0.5, y0, 0); wren.see(E.at); yield* S.wait(0.3);
    })();
    yield* K.choose(E, arm, [{ at: book.position.clone(), words: W.give }], { near: 0.9 }); { const g0 = book.position.clone(), way = E.at.clone().sub(g0).normalize(); wren.see(g0); for (let u = 0; u < 1.9;) { u += yield; if (u > 1.2) wren.see(E.at); book.position.copy(g0).addScaledVector(way, 0.022 * Math.max(0, Math.sin(u * 4.2)) * (u < 1.5 ? 1 : 0)); arm.grip(book.position.clone().add(V(0, 0.02, 0)), E.p(0.42, -0.5, 0.06), V(0, 1, 0), 0.03, 0.62); } } wren.want.hands = undefined; yield* K.get(arm, E, book, { up: 0.02, r: 0.03, secs: 0.6, reach: 0 }); yield* K.turn(E, p(0.15, 0.97, 0), 0.8, 62);
    // Held out over the sill while you are busy; down behind it when you look round. Nobody is ever caught.
    const reach = reaching(D, { R, E, arm: right, left, book, env, cup, him, words: W }); yield* reach.creep(); yield* S.press(W.put); yield* reach.slip(); him.mind = 'stir'; yield* S.wait(0.45); him.mind = 'look'; yield* reach.hide();
    S.par(K.turn(E, face(wren).add(V(0, -0.3, 0)), 0.6)); wren.y -= 0.35; yield* S.line(W.heard[0]); yield* S.wait(0.7); wren.see(E.at); yield* S.press(W.cat); sound.tone({ type: 'sawtooth', freq: 620, to: 430, len: 0.45, vol: 0.03 }); yield* S.line(W.meow[0]); yield* S.wait(0.9); yield* S.line(W.meow[1]); yield* S.wait(0.8); note('envelope'); yield* S.fade(1, 0.5); E.shut = him.gone = true; you.leave(); wren.leave();
    // The two of you, down the street a bit.
    const q = set(D, K, { x: H.x - 9, z: H.z + 6.5 }, { exact: true, yaw: 1.8 }), a = q.at(-0.55, 2.3), c = folk('Wren', a.x, a.z, q.yaw + PI, { rest: 0 }), G = q.eyes(0, 0, 0, { h: 1.6, pitch: -0.05, turn: [1.6, 0.9], fov: 46 }); K.eyes(G, 0.6); c.see(G.at); c.do('laugh'); yield* S.fade(0, 0.5); yield* S.wait(0.8); yield* talk(G, { Wren: c }, W.out); yield* S.wait(0.7); yield* talk(G, { Wren: c }, W.off); yield* S.wait(1.4); yield* S.fade(1, 0.8);
  }

  function* after() { D.place(H.x - 9, H.z + 6.5, 1.8); yield* roam(function* (R) { yield* S.wait(1); S.say(W.end, 8); D.goal(W.board.goal, platform()); yield* until(R, 18.45, () => { const q = D.me(); return atStation(q.x, q.z) ? q : null; }, W.board.take, 1); D.goal(null); }, 18.45, () => [{ id: 'first', group: 'Story', title: W.board.goal, note: W.board.note, at: platform() }]); yield* S.fade(1, 0.8); }
  return [{ id: 'line', run: line }, { id: 'ride', run: ride }, { id: 'window', run: window_ }, { id: 'after', run: after }];
}
