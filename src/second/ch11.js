// Chapter eleven of Second Best Day Ever, "Not today": late March, and it is the same gray thaw at his window and in the game. Everybody has come to
// see him ride the corner. He gets as far as the top of it. The last thing in it is the first of the last sky (lastsky.js), which only the cat sees.
// docs/second.md says what the weather does here and why.
import * as THREE from 'three';
import { solid, theCat, meow } from './props.js';
import { PLAYERS, MADE, TRAVELER } from './cast.js';
import { says, hop, pose } from './statues.js';
import { createLastSky } from './lastsky.js';
import { note } from './save.js';

export const NOTE = 'cast off!\nthurs\n10:40', THAW = { month: 0.7, hour: 7.1, wind: 3 };
export const start = D => D.P.gate;

// The road down to it: the line he takes, and the top, where you first see all of it.
export function road(D) {
  const { P } = D, line = D.wayTo({ ...P.corner, from: P.morning }, P.morning), far = q => Math.hypot(q[0] - P.corner.x, q[1] - P.corner.z);
  let i = line.findIndex(q => far(q) < 47); if (i < 1) i = Math.max(1, line.length - 24);
  const at = line[i], on = line[Math.min(line.length - 1, i + 4)], face = D.toward(at[0], at[1], on[0], on[1]);
  return { line, i, top: { x: at[0], z: at[1], face }, down: line.slice(i) };
}
// A thin orange cone, standing in the road.
const cone = () => solid([[new THREE.BoxGeometry(0.36, 0.03, 0.36), 0xe5551a, 0, 0.015, 0], [new THREE.CylinderGeometry(0.028, 0.13, 0.5, 16), 0xf0601f, 0, 0.28, 0], [new THREE.CylinderGeometry(0.064, 0.094, 0.13, 16), 0xf2f2ee, 0, 0.32, 0]]);

// Who comes to watch: how far down from the top (in points of the line, 2 m each), which side (1 is his left), how far off the road's middle.
const FANS = [
  ['onTime_44', 2, 1, 3.3], ['hedge', 4, -1, 3.2], ['wrongshoes', -1, -1, 2.4], ['guest7', 6, 1, 3.4], ['kenlord9000', 5, -1, 3.5], ['quiet_please', 9, 1, 3.6],
  ['otto', 8, -1, 3.8], ['dot', 11, -1, 3.4], ['captain', 12, 1, 3.7], ['bev', 14, -1, 3.8], ['ida', 15, 1, 3.6], ['pell', 17, 1, 3.9], ['clerk', 18, -1, 3.5],
  ['one', 10, 1, 5], ['two', 13, 1, 5.1], ['three', 7, -1, 5.1], ['four', 16, -1, 5.2],
];
function crowd(D, R, { late = false } = {}) {
  const all = {};
  FANS.forEach(([id, n, side, off], k) => {
    const who = PLAYERS[id] ?? MADE[id] ?? TRAVELER, i = Math.max(1, Math.min(R.line.length - 2, R.i + n)), a = R.line[i - 1], b = R.line[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = R.line[i][0] + (b[1] - a[1]) / d * side * off, z = R.line[i][1] - (b[0] - a[0]) / d * side * off;
    const F = D.folk(who, x, z, D.toward(x, z, R.top.x, R.top.z), { rest: k % 4 }); if (PLAYERS[id]) F.tag(who.name);
    F.home = [x, z]; F.k = k; all[id] = F;
    // Free to ride about in: the first few are there already, the rest turn up when they see him coming.
    if (late && k > 3) { const s = (k % 2 ? 1 : 0.7) * (14 + 3 * k); F.want.x = x + (b[1] - a[1]) / d * side * s * 0.4 + (b[0] - a[0]) / d * s; F.want.z = z - (b[0] - a[0]) / d * side * s * 0.4 + (b[1] - a[1]) / d * s; F.g.visible = false; }
  });
  return all;
}

export function steps(D) {
  const { S, P, V, lerp, ease, height, input, sound, b, clock } = D;

  // ---- His window, early, the snow going. ----
  function* window() {
    clock(THAW.hour); D.host.month(THAW.month); note('cast', 'thursday');
    yield* D.home(function* (H) {
      const { S, R } = H, cat = theCat(); S.add(cat.root); cat.at(-0.36, H.top, -1.62, -2.2); cat.q.sit = 1;
      let t = 0, turn = -0.4; S.par((function* () { for (;;) { const dt = yield; t += dt; cat.step(dt, 0, t); cat.q.headYaw = turn; } })());
      S.dark = 1; S.wide(true);
      const slow = S.par(S.shot([[-1.35, 1.42, -0.15], [-0.72, 1.36, -2.3], 46], [[-1.12, 1.4, -0.85], [-0.74, 1.34, -2.6], 42], 9));
      yield* S.fade(0, 1.8); yield* S.wait(3.4);
      yield* S.line('That’s the one from the game.', 2.8);
      yield* S.join(slow);
      // The cat looks at him. He hears what he said.
      S.look([-0.95, 1.2, -0.95], [-0.36, 0.98, -1.62], 34); yield* S.wait(0.7);
      for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.6); turn = lerp(-0.4, 1.4, ease(k)); }
      yield* S.wait(2.6);
      S.wide(false); yield* S.fade(1, 0.5); cat.at(-0.3, H.top, -1.7, 0.2); turn = 0;
      const { l, arm, cast } = yield* H.prompt('make it sunny', { wait: 3.4, play: false });
      // Done, it says. He looks up.
      S.par((function* () { for (;;) { yield; if (!cast.up) H.castRest(cast); } })());
      yield* S.shot([[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], [[-0.93, 1.32, -1.0], [-0.8, 1.38, -2.4], 46], 1.6);
      yield* S.wait(3.2); yield* S.line('Huh.', 1.6);
      cast.up = true; S.look([-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42);
      yield* H.pickUp(l, arm, cast, { lines: ['make it sunny'], done: true });
    }, { season: 'thaw', friend: { shoes: 'out', note: NOTE } });
  }

  // ---- All the way there, at first light. Yours to ride, and to be late for. ----
  function* there() {
    const R = road(D); D.sky('fog', { wind: THAW.wind }); let warn = null;
    yield* D.free(function* () {
      const all = crowd(D, R, { late: true }), c = S.add(cone()), p = P.corner, me = () => D.me(), near = () => Math.hypot(me().x - R.top.x, me().z - R.top.z); c.position.set(p.x, height(p.x, p.z), p.z);
      D.goal('The corner', R.top);
      for (const F of Object.values(all)) F.tick = () => { const q = me(); F.want.look = Math.hypot(q.x - F.want.x, q.z - F.want.z) < 45 ? [q.x, q.y + 1.4, q.z] : undefined; };
      let come = false;
      for (;;) {
        yield; const d = near();
        if (!come && d < 130) { come = true; for (const F of Object.values(all)) if (F.k > 3) S.par((function* () { yield* S.wait((F.k - 4) * 0.5); F.g.visible = true; yield* F.walk(...F.home, 1.9 + 0.1 * (F.k % 4)); F.want.face = D.toward(F.want.x, F.want.z, R.top.x, R.top.z); })()); says(all.kenlord9000, 'HES HERE'); }
        if (come && d < 40 && !warn) { warn = true; hopping(all.guest7); all.dot.do('wave'); all.onTime_44.do('wave'); }
        if (d < 7) return;
        if (Math.hypot(me().x - p.x, me().z - p.z) < 26) return;       // from the other side: it comes to the same thing
      }
    }, { hour: THAW.hour, month: THAW.month });
  }
  const hopping = F => S.par((function* () { yield* hop(F); yield* S.wait(0.3); yield* hop(F); })());

  // ---- The top of it. ----
  function* top() {
    const R = road(D), T = R.top, p = P.corner, s = Math.sin(T.face), c = Math.cos(T.face), at = (ahead, left, up) => { const x = T.x + s * ahead + c * left, z = T.z + c * ahead - s * left; return V(x, Math.max(height(x, z) + 0.3, height(T.x, T.z) + up), z); };
    clock(THAW.hour); D.host.month(THAW.month); D.sky('fog', { wind: 0 });
    D.place(T.x - s * 7, T.z - c * 7, T.face); D.show('ride'); b.vx = s * 3.4; b.vz = c * 3.4;
    const all = crowd(D, R), con = S.add(cone()), F = Object.values(all), eyes = V(0, 0, 0); con.position.set(p.x, height(p.x, p.z), p.z);
    let stopped = false; S.par((function* () { while (!stopped) { const dt = yield, togo = (T.x - b.x) * s + (T.z - b.z) * c; D.ride(dt, { still: togo < 1.7, change: i => { i.pedal = 0; } }); eyes.set(b.x, b.y + 1.5, b.z); for (const f of F) f.want.look = [eyes.x, eyes.y, eyes.z]; } })());
    S.dark = 1; S.wide(true);
    // Behind him: the road going down into it, and everybody.
    S.par(S.fade(0, 1.3)); yield* S.shot([at(-5.4, 0.7, 2.3), at(14, 0, -0.6), 50], [at(-3.4, 0.5, 1.95), at(16, 0, -1.2), 46], 6.5);
    // The corner. Somebody puts the cone straight.
    const o = V(p.x, height(p.x, p.z), p.z), up = R.line[R.line.length - 9], keeper = D.folk(MADE.murph, o.x + 0.62, o.z + 0.2, D.toward(o.x + 0.62, o.z + 0.2, o.x, o.z)); keeper.want.squat = 1; keeper.want.hands = [[-0.1, 0.62, 0.42], [0.1, 0.62, 0.42]]; keeper.see(o);
    const low = V(up[0], height(up[0], up[1]) + 0.55, up[1]); sound.tock();
    S.par((function* () { for (let q = 0; q < 2;) { q += yield; con.rotation.set(0, 0.5 * Math.sin(q * 5) * Math.exp(-q * 1.6), 0.05 * Math.sin(q * 6) * Math.exp(-q * 1.8)); } keeper.want.squat = 0; keeper.want.hands = null; keeper.see(V(T.x, height(T.x, T.z) + 1.5, T.z)); })());
    yield* S.shot([low, o.clone().add(V(0, 0.45, 0)), 34], [low.clone().add(V(0, 0.12, 0)), o.clone().add(V(0, 0.7, 0)), 32], 4.2);
    // His face, and what they have to say about it.
    D.place(T.x, T.z, T.face); D.show('ride');
    S.par(S.shot([at(3.3, 1.6, 1.3), at(0.25, -0.1, 1.12), 36], [at(2.7, 1.3, 1.34), at(0.25, -0.1, 1.17), 33], 14));
    yield* S.wait(1.2); says(all.wrongshoes, 'you dont have to', 3); yield* S.wait(2.6);
    S.look(at(1.5, -0.3, 1.75), at(9, 1.6, 0.9), 48); hopping(all.guest7); says(all.kenlord9000, 'DO IT DO IT', 2.2); yield* S.wait(1.1); says(all.quiet_please, 'shh', 2); yield* S.wait(1.3); says(all.onTime_44, 'i can stay till 7:44', 2.6); yield* S.wait(2.6);
    // Down the road through his own eyes, for as long as he likes.
    const e = at(0.25, 0, 1.62); D.near(true); S.par((function* () { for (let q = 0; !stopped;) { q += yield; S.look(e.clone().add(V(0, 0.012 * Math.sin(q * 1.4), 0)), at(24, 0, -1.3), 52 - 14 * ease(q / 9)); } })());
    D.show('none'); yield* S.wait(3.5); yield* S.press('Not today');
    D.near(false); stopped = true; D.show('ride'); S.look(at(3.1, 1.5, 1.34), at(0.1, 0.1, 1.2), 38);
    yield* S.line('Not today.', 2.2); yield* S.wait(0.9);
    yield* S.press('Log off'); sound.click(); note('statue', [T.x, T.z, T.face]);
    // And he's a statue, one foot down.
    D.hush(); yield* S.wait(1.8);
    const W = all.wrongshoes; W.want.look = undefined; S.par(W.walk(...[at(0.1, -0.8, 0)].map(q => [q.x, q.z])[0], 0.9)); yield* S.wait(1.6);
    const sc = scarfOn(); S.drop(sc); yield* S.until(() => Math.hypot(W.want.x - b.x, W.want.z - b.z) < 1.35, 4); W.want.face = D.toward(W.want.x, W.want.z, b.x, b.z); W.want.hands = [[-0.12, 1.42, 0.42], [0.12, 1.42, 0.42]]; yield* S.wait(1.1); S.add(sc, sc.home); yield* S.wait(0.9); W.want.hands = null; yield* S.wait(0.6);
    // The day goes by over them. Nobody wants to miss it.
    const wide = [at(-4.6, 3.1, 1.9), at(6, -0.7, 0.3), 48]; yield* S.fade(1, 0.6); S.wide(false); W.want.x = W.home[0]; W.want.z = W.home[1]; W.want.face = D.toward(...W.home, T.x, T.z);
    keeper.g.visible = false; S.look(...wide); D.sky('grey', { wind: 4 });
    let fast = 0; const run = D.rush({ hours: 1.15, hour: THAW.hour + 0.3, on: () => fast });
    const every = (h, f) => { const go = function* () { while (run.hour < h) yield; f(); }; S.par(go()); };
    every(8.4, () => pose(all.hedge, 'watch')); every(9.6, () => pose(all.captain, 'folded')); every(10.7, () => { pose(all.bev, 'sandwich'); says(all.guest7, 'mrhg', 2); });
    every(11.6, () => pose(all.onTime_44, 'stretch')); every(12.6, () => { pose(all.onTime_44, 'pockets'); pose(all.otto, 'sandwich'); }); every(13.6, () => { pose(all.kenlord9000, 'crouch'); all.pell.g.visible = false; });
    every(15, () => { all.clerk.g.visible = all.two.g.visible = false; pose(all.dot, 'crouch'); }); every(16.4, () => { all.captain.g.visible = all.four.g.visible = false; });
    S.par(S.fade(0, 0.8)); S.par(S.shot(wide, [at(-6.6, 4.4, 2.9), at(6, -0.7, 0.3), 48], 17)); yield* S.wait(1.4);
    for (let q = 0; run.hour < 18.55 && q < 30;) { const dt = yield; q += dt; fast = Math.min(1, q / 2) * Math.min(1, Math.max(0.12, (18.6 - run.hour) / 1.6)); }
    fast = 0; yield* S.wait(1); says(all.kenlord9000, 'any minute now', 3.4); yield* S.wait(4); yield* S.fade(1, 1.6);
  }
  // Somebody's long scarf, round the neck of the one on the bike.
  function scarfOn() {
    const g = new THREE.Group(), n = D.m.userData, out = [], col = [0x7a2f2a, 0xd9a441, 0x3f6b5c, 0xe9e2d2], neck = new THREE.Vector3(0, 0, 0);
    out.push([new THREE.TorusGeometry(0.078, 0.034, 7, 18).rotateX(Math.PI / 2), col[0], 0, 0, 0], [new THREE.TorusGeometry(0.076, 0.03, 7, 18).rotateX(Math.PI / 2 + 0.12), col[1], 0, 0.04, 0.006]);
    for (let i = 0; i < 8; i++) out.push([new THREE.BoxGeometry(0.075, 0.07, 0.022), col[i % 4], 0.07, -0.03 - 0.066 * i, 0.1 + 0.012 * Math.min(3, i), 0.1, 0, 0.05], [new THREE.BoxGeometry(0.075, 0.07, 0.022), col[(i + 2) % 4], -0.06, -0.03 - 0.066 * i, -0.13, -0.15, 0, -0.04]);
    D.m.updateMatrixWorld(true); const body = n.body ?? D.m; body.worldToLocal(D.m.localToWorld(neck.set(0, n.L.shoulder[1], n.L.shoulder[2]))); g.add(solid(out)); g.position.copy(neck); g.position.y += 0.02; g.position.z += 0.13; g.position.y -= 0.03; g.rotation.x = 0.6; g.home = body; S.add(g, body); return g;
  }

  // ---- That evening, on a street where everybody is indoors. ----
  function* first() {
    yield* D.home(function* (H) {
      const { S, scene } = H, cat = theCat(), L = createLastSky(scene, S.camera, { sun: [-0.55, 0, -0.85], crown: [0.25, 0.86, -0.45], far: 165 }), { l } = H.deskThings(); S.later(() => L.gone());
      S.add(cat.root); cat.at(-0.36, H.top, -1.62, -2.2); let t = 0, k = 0, turn = 1.2, lie = 1; if (H.lamp) H.lamp.intensity = 0;
      const arm = S.arm({ s: -1, cast: true }); arm.set(V(-1.62, 0.66, 0.62), V(-1.74, 0.68, 1.06), 0.2, 1);
      // Him under the blanket, his face to the wall.
      const lump = (x, y, z, a, b, c, col) => [new THREE.SphereGeometry(1, 14, 9).scale(a, b, c), col, x, y, z];
      S.add(solid([lump(-1.93, 0.5, 0.86, 0.27, 0.2, 0.42, 0x4d6f8f), lump(-1.88, 0.5, 0.3, 0.2, 0.15, 0.42, 0x4d6f8f), lump(-1.86, 0.5, -0.02, 0.2, 0.13, 0.2, 0x4d6f8f), lump(-1.93, 0.66, 1.5, 0.095, 0.11, 0.115, 0x4a3222), lump(-2.0, 0.65, 1.5, 0.07, 0.085, 0.09, 0xd9a07e)]));
      l.screen.draw({ lines: ['make it sunny'], square: 2 });
      const fog = scene.fog?.color.clone(), bright = scene.children.filter(o => o.isLight).map(o => [o, o.color.clone(), o.intensity]);
      S.par((function* () { for (;;) { const dt = yield; t += dt; cat.q.lie = lie; cat.step(dt, 0, t); cat.q.headYaw = turn; if (fog) scene.fog.color.copy(fog); for (const [o, c, i] of bright) { o.color.copy(c); o.intensity = i; } L.frame(dt, k, 0.4); } })());
      S.dark = 1; S.wide(true);
      // The laptop still open on it, the cat, him asleep with tomorrow on the window.
      S.par(S.fade(0, 2)); S.par((function* () { yield* S.wait(2.5); for (let q = 0; q < 16;) { q += yield; k = 0.42 * ease(q / 16); } })());
      yield* S.shot([[-0.75, 1.22, -0.75], [-0.85, 0.9, -1.7], 44], [[-0.62, 1.26, -0.65], [-0.62, 1.02, -1.75], 44], 5);
      for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 0.8); turn = lerp(1.2, -0.3, ease(q)); lie = 1 - ease(q); }
      yield* S.shot([[-0.62, 1.26, -0.65], [-0.62, 1.02, -1.75], 44], [[-0.7, 1.18, -1.35], [-0.86, 1.62, -3.4], 54], 6);
      yield* S.wait(6);
      // Somebody ought to see this.
      S.look([-0.35, 1.05, -0.6], [-1.75, 0.62, 1.2], 44); yield* S.wait(1.6); meow(H.sound, 0.06); yield* S.wait(1.1);
      yield* S.line('Not today.', 2.2); yield* S.wait(0.8);
      // Outside: every window on the street lit up with it, and nobody at any of them.
      k = 0.46; yield* S.shot([[8.6, 1.5, 6.4], [24, 5.2, -4.5], 62], [[8.6, 1.5, 6.4], [24, 11.5, -7.5], 66], 9); yield* S.wait(2.5); yield* S.fade(1, 2.6); yield* S.wait(0.6);
    }, { season: 'thaw', night: true, windows: 0x8fb8ff, friend: { shoes: 'in', note: NOTE } });
  }
  return [{ id: 'window', run: window }, { id: 'there', run: there }, { id: 'top', run: top }, { id: 'first', run: first }];
}
