// Story mode on Wrenchberg again, in January (docs/story-mode.md): fourteen lifts with the same thing wrong with them, a rope that takes two people, Wren's skis, and a glove of hers that goes into a puddle and comes back.
// All the words are in words.js. The run down is the game's own skiing (skiing.js), which is yours at any lift from then on.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';
import { lantern } from '../momentThings.js';
import { campfire } from '../second/ch10.js';
import { ask } from '../machines.js';
import { LIFTS } from '../world.js';
import { ropeOf } from '../liftlines.js';
import { GAP } from '../lifts.js';
import { spotOn } from '../pistes.js';
import { give } from './tools.js';
import { splice, TUCKS } from './splice.js';
import { jot, sheet } from './sheet.js';
import { runOf, downRun, skier } from './skiers.js';
import { people, yours as island, PEOPLE, COAT, HAND, note, noted } from './kit.js';
import { SLOPE, GLOVE, JULY, CALL, BED, SHEET } from './words.js';
import { phoneBox } from './phone.js';
import { june } from './wren.js';
import { water } from '../water/kit.js';
import { mitten } from '../water/things.js';
import { paper } from '../owners/things.js';
import { SPOTS, PLACES, put } from '../lastchair.js';

const PI = Math.PI, IRON = 0x3a3f44, WOOD = 0x7a5232, JAN = 10.5;
// Every lift but the gondola, counted from the map (seven till 2026-12-29, fourteen since).
const NUMBERS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
export const DONE = SLOPE.list(NUMBERS[LIFTS.length - 1].toLowerCase());      // what the bag says of them after
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

// The bread van: cream, a red stripe, and its back doors to you.
const van = () => solid([[B(1.9, 1.75, 3.0), 0xefe4c8, 0, 1.3, 0.35], [B(1.94, 0.22, 3.02), 0xb4372f, 0, 1.15, 0.35], [B(1.8, 0.95, 0.95), 0xefe4c8, 0, 0.92, 2.25], [B(1.62, 0.6, 0.06), 0x33424c, 0, 1.78, 1.88, -0.12], [B(1.9, 0.14, 4.2), IRON, 0, 0.42, 0.6], [B(0.02, 1.45, 0.02), 0xb9a67c, 0, 1.32, -1.16], [B(0.05, 0.22, 0.05), IRON, 0.12, 1.2, -1.18], [B(0.05, 0.22, 0.05), IRON, -0.12, 1.2, -1.18], [B(1.94, 0.09, 3.1), 0xfafcff, 0, 2.21, 0.35],
  ...[-0.82, 0.82].flatMap(x => [-0.55, 2.0].map(z => [C(0.34, 0.34, 0.2, 16).rotateZ(PI / 2), 0x24272a, x, 0.34, z])), ...[-0.7, 0.7].map(x => [C(0.1, 0.1, 0.06, 12).rotateX(PI / 2), 0xffedb8, x, 0.95, 2.74]), ...[-0.55, 0.55].map(x => [B(0.62, 0.5, 0.02), 0xd9a45a, x * 0.8, 1.72, -1.16])]);
const pair = () => solid([-1, 1].flatMap(s => [[B(0.085, 1.62, 0.018), 0xe3b52e, s * 0.05, 0.81, 0], [B(0.08, 0.16, 0.016), 0xf2e6c4, s * 0.05, 1.67, 0.035, 0.42], [B(0.075, 0.22, 0.05), IRON, s * 0.05, 0.78, 0.03]]));

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, sound, input, height } = D, K = handy(D), { talk, murmur, folk, listPaper, read, face } = people(D, K), SKIN = { sleeve: 0x2f56a8 };
  const lift = name => LIFTS.find(l => l.name === name), run = runOf('East Run'), foot = spotOn(run, run.len - 3), FIRE = SPOTS.fire, BENCH = { x: (SPOTS.splice.x + SPOTS.wendell.x) / 2, z: (SPOTS.splice.z + SPOTS.wendell.z) / 2, yaw: SPOTS.splice.a }, WREN = 0xe3b52e;        // where the ski town has its fire and Wendell his shed, whose bench is between you
  const stopped = () => { D.stopped = new Set(noted('lifts') ? [] : LIFTS.map(l => l.name).filter(n => n !== 'Lake Gondola')); ask(() => true); };
  const held = (hour, sky = 'fair') => { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(JAN); D.clock(hour); D.sky(sky, { wind: 3 }); stopped(); window.lastChair?.show(false); S.later(() => window.lastChair?.show(true)); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a8a92, 0.35)); S.par((function* () { for (;;) { yield; D.host.lifts(); } })()); };
  const say = function* (w) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); }, cut = function* () { yield* S.fade(1, 0.35); D.near(false); S.wide(true); };
  const roam = function* (run1, more, jobs) { island(D, { jobs, list: () => DONE, book: SLOPE.book, shop: SLOPE.shop }); give(D.state, 'welder'); give(D.state, 'splice'); stopped(); D.skis = true; S.later(() => { D.skis = false; }); yield* D.free(function* () { stopped(); yield* run1(); D.goal(null); }, { month: JAN, ...more }); };

  // ---- Off the train, and somebody is there to meet it. ----
  function* arrive() {
    held(9.6, 'clear'); const q = set(D, K, P.gate, { exact: true, yaw: P.gate.face }), e = q.at(-0.35, 1.7), edie = folk('Edie', e.x, e.z, q.yaw + PI), cast = { Edie: edie }, you = folk('You', q.x, q.z, q.yaw); q.put(van(), 0.9, 0, 4.6); D.show('none'); edie.see(q.v(0, 1.5, 0)); you.see(q.v(-0.35, 1.4, 1.7));
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); const eye = q.cam(-4.2, 2.0, 0.4, q.v(0.2, 1.2, 2)); S.par(S.shot([eye, q.v(0.3, 1.2, 2.2), 50], [eye.clone().lerp(q.v(0, 1.3, 1.5), 0.14), q.v(0.3, 1.2, 2.2), 48], 6)); yield* S.wait(2.8); S.title(''); yield* S.wait(0.8); yield* S.fade(1, 0.35);
    S.wide(false); you.leave(); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.1, 0.5], fov: 52 }); K.eyes(E, 0.6); edie.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, SLOPE.van); yield* S.fade(1, 0.5); sound.tone({ type: 'sawtooth', freq: 48, to: 70, len: 1.6, vol: 0.05 }); sound.tone({ noise: true, freq: 240, len: 1.6, vol: 0.05 }); yield* S.wait(1.4);
  }

  // The rope on its two trestles, Wendell over it from you, Edie looking on.
  function bench() {
    const q = set(D, K, BENCH, { exact: true, yaw: BENCH.yaw }), R = splice(), w = q.at(0, 1.42), e = q.at(-1.25, 1.55), wendell = folk('Wendell', w.x, w.z, q.yaw + PI), edie = folk('Edie', e.x, e.z, q.yaw + PI + 0.45);
    q.put(R.root, 0, 0.98, 0.9, PI); for (const s of [-1, 1]) q.put(solid([[B(0.12, 0.08, 0.5), WOOD, 0, 0.9, 0], ...[-1, 1].map(z => [B(0.07, 0.94, 0.07), WOOD, 0, 0.44, z * 0.2, z * -0.12]), [C(0.05, 0.05, 0.1, 10), IRON, 0, 0.93, 0]]), s * 1.35, 0, 0.9, 0);
    R.root.updateMatrixWorld(true); return { q, R, wendell, edie, cast: { Wendell: wendell, Edie: edie } };
  }
  // ---- It takes two people: Wendell opens it, and you put an end in while it is open. As many goes as you like. ----
  function* rope() {
    held(10.6, 'clear'); const { q, R, wendell, edie, cast } = bench(), mid = q.v(0, 1, 0.74), st = { at: TUCKS[0], open: 0, done: 0, shine: 0 }; S.par((function* () { for (;;) { const dt = yield; R.set({ ...st, dt }); } })()); D.show('none');
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); { const you = folk('You', q.x, q.z, q.yaw); you.see(face(wendell)); wendell.see(mid); edie.see(face(wendell)); const eye = q.cam(3.6, 1.9, -2.2, mid); S.par(S.shot([eye, mid, 50], [eye.clone().lerp(mid, 0.18), mid, 48], 5)); yield* S.wait(3); yield* S.fade(1, 0.35); you.leave(); }
    S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.12, turn: [1.3, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); wendell.see(E.at); edie.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, SLOPE.wendell); wendell.see(mid); edie.see(mid);
    const rx = x => q.v(-x, 0, 0.9).setY(mid.y), p0 = E.at.clone(), over = q.v(0, 1.5, 0.12), hands = x => { const g = q.at(-x, 1.3); Object.assign(wendell.want, { x: g.x, z: g.z, hands: [[-0.17, 1.0, 0.5], [0.17, 1.0, 0.5]] }); }; S.par(K.turn(E, rx(st.at), 0.8, 46)); for (let t = 0; t < 0.8;) { t += yield; E.at.lerpVectors(p0, over, ease(t / 0.8)); } E.still = true; murmur('Wendell', SLOPE.how); S.say(SLOPE.how, 3); wendell.want.glide = true;
    let early = 0;
    for (let i = 0; i < TUCKS.length; i++) {
      const from = st.at; st.at = TUCKS[i]; hands(st.at); const tip = R.tip(i), hold = (k = 0) => arm.grip(tip.clone().lerp(rx(st.at), k), E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.018, 0.75); if (i) yield* K.turn(E, rx(lerp(from, st.at, 0.9)), 0.6, 46); let t = 0, went = false, kick = 0; hold();
      // Open for a good second in every three. Too soon, and he says so; there is always another turn.
      while (!went) {
        t += yield; const c = t % 2.9; st.open = c < 0.7 ? 0 : c < 1.2 ? ease((c - 0.7) / 0.5) : c < 2.4 ? 1 : 1 - ease((c - 2.4) / 0.5); kick = Math.max(0, kick - 0.05); hold(0.08 * st.open - 0.5 * Math.sin(kick * PI)); S.hint(st.open > 0.6 ? S.btn('go', SLOPE.tuck) : '');
        if (c >= 0.7 && c - 0.7 < 0.02) sound.tone({ noise: true, freq: 380, to: 620, len: 0.5, vol: 0.035 });
        if (input.press) { if (st.open > 0.6) went = true; else if (t > 0.4 && !kick) { kick = 1; sound.tock(0.3); input.rumble(0.5, 0.2, 90); if (early > 2) continue; const w = SLOPE.early[early++]; murmur('Wendell', w); S.say(w, 1.6); } }
      }
      S.hint(); st.done = i + 1; for (let k = 0; k < 0.35;) { k += yield; hold(clamp(k / 0.35, 0, 1)); } arm.hide(); sound.tock(0.5); input.rumble(0.3, 0.4, 90); for (let k = 0; k < 0.45;) { k += yield; st.open = 1 - ease(clamp(k / 0.45, 0, 1)); } sound.tone({ type: 'triangle', freq: 330 * [1, 1.125, 1.25, 1.5][i], len: 0.5, vol: 0.05 }); if (SLOPE.said[i]) { murmur('Wendell', SLOPE.said[i]); S.say(SLOPE.said[i], 2.2); } yield* S.wait(0.35);
    }
    // One rope.
    wendell.want.hands = null; { const w = q.at(0, 1.42); Object.assign(wendell.want, { x: w.x, z: w.z }); } st.at = 0; S.par(K.turn(E, mid, 0.8, 42)); for (let k = 0; k < 1.6;) { k += yield; st.shine = ease(clamp(k / 1.6, 0, 1)); } yield* S.wait(0.8); yield* say(SLOPE.done[0]); wendell.see(E.at); yield* talk(E, cast, SLOPE.done.slice(1)); yield* S.wait(0.5); yield* talk(E, cast, SLOPE.more(NUMBERS[LIFTS.length - 2])); yield* S.fade(1, 0.6);
  }

  // ---- The other ones, counted faster and faster, and then all of them at once. ----
  function* lifts() {
    held(14.2, 'fair'); D.show('none'); D.place(FIRE.x, FIRE.z, 0); D.show('none'); S.wide(true); S.dark = 1;
    const by = (l, m, side, up) => { const h = l.heading, x = l.from[0] + Math.sin(h) * m + Math.cos(h) * side, z = l.from[1] + Math.cos(h) * m - Math.sin(h) * side; return V(x, height(x, z) + up, z); }, top = l => { const r = ropeOf(l), c = r.at(r.up(l.boards[0].t) + 26); return V(c.x, c.y - 1.5, c.z); };
    for (let i = 2; i < LIFTS.length; i++) { S.title(NUMBERS[i] ?? `${i}`); sound.tock(0.5); sound.tone({ type: 'triangle', freq: 262 * 2 ** ([0, 2, 4, 5, 7, 9, 11][(i - 2) % 7] / 12 + Math.floor((i - 2) / 7)), len: 0.35, vol: 0.05 }); yield* S.wait(Math.max(0.14, 0.42 - 0.04 * (i - 2))); } S.title(''); yield* S.wait(0.3);
    note('lifts'); sound.clank(); input.rumble(0.6, 0.5, 200); stopped(); let first = true;
    for (const [name, m, side, up] of [['East Chair', -7, 5, 2.0], ['Summit Chair', -8, -5, 1.8], ['West Chair', -8, 5, 2.0]]) { const l = lift(name), eye = by(l, m, side, up), to = top(l); S.par(S.fade(0, 0.25)); S.par(S.shot([eye, by(l, 6, 0, 3.4), 52], [eye.clone().add(V(0, 0.5, 0)), to.clone().lerp(by(l, 6, 0, 3.4), 0.4), 52], first ? 4.4 : 3)); yield* S.wait(first ? 3.9 : 2.5); first = false; yield* S.fade(1, 0.25); }
    const { q, R, wendell, edie, cast } = bench(); R.set({ done: 4, shine: 1, dt: 1 }); S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.3, 0.6], fov: 54 }); K.eyes(E, 0.6); edie.see(q.v(-9, 1.6, 2)); wendell.see(q.v(1, 7, -5)); yield* S.fade(0, 0.35); murmur('Edie', SLOPE.runs[0]); edie.do('wave'); yield* talk(E, cast, SLOPE.runs); yield* S.wait(0.3); wendell.do('give'); yield* talk(E, cast, SLOPE.give);
    if (window.yearBag) { let shut = false; window.yearBag.open({ given: 'splice', done: () => { shut = true; } }); while (!shut) yield; } else give(D.state, 'splice'); yield* S.fade(1, 0.5);
  }

  // ---- Up in a chair with Frank, and Edie in the one behind. ----
  function* up() {
    held(14.8, 'fair'); D.show('none'); const l = lift('East Chair'), q = set(D, K, { x: 91.5, z: -433.5 }, { exact: true, yaw: l.heading }), f = q.at(0.75, 1.75), e = q.at(-0.7, 1.9), frank = folk('Frank', f.x, f.z, q.yaw + PI - 0.3), edie = folk('Edie', e.x, e.z, q.yaw + PI + 0.3), cast = { Edie: edie, Frank: frank }, skis = S.add(pair()), v = V(0, 0, 0); let his = true;
    frank.want.hands = [null, [-0.22, 1.12, 0.36]]; S.par((function* () { while (his) { frank.hand(1, v); skis.position.copy(v).y -= 1.02; skis.rotation.y = q.yaw + PI; yield; } })()); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.2, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); edie.see(E.at); frank.see(E.at); S.dark = 1; yield* S.fade(0, 0.6); yield* S.wait(0.4);
    yield* K.turn(E, face(frank), 0.6); yield* S.wait(0.5); yield* talk(E, cast, SLOPE.skis); yield* K.choose(E, arm, [{ at: skis.position.clone().add(V(0, 1.05, 0)), words: SLOPE.take }], { near: 0.9, follow: 0.6 }); his = false; yield* K.get(arm, E, skis, { up: 1.05, r: 0.05, secs: 0.6, reach: 0.35 }); frank.want.hands = null; yield* S.wait(0.2); yield* talk(E, cast, SLOPE.ahead); yield* cut(); E.shut = true; edie.leave(); frank.leave();
    // The lift's own chairs: yours is the one at `gone`, and hers the next one down.
    const rp = ropeOf(l), gap = rp.total / Math.floor(rp.total / GAP.chair), base = rp.up(l.boards[0].t), who = { You: folk('You', 0, 0, 0), Frank: folk('Frank', 0, 0, 0), Edie: folk('Edie', 0, 0, 0) }, feet = {}, SEAT = 0.46; let gone = 64, riding = true, tf = 0, te = 0; const spot = (back, side, on, y) => { const c = rp.at(base + gone - back * gap), h = c.heading; return V(c.x + Math.cos(h) * side + Math.sin(h) * on, c.y + y, c.z - Math.sin(h) * side + Math.cos(h) * on); };
    for (const n in who) { feet[n] = skier(D, run, PEOPLE[n]); Object.assign(who[n].want, { sit: 1, seat: SEAT, feet: [0, 0.46], glide: true, hands: [[-0.2, 0.62, 0.3], [0.2, 0.62, 0.3]] }); }
    const sit = (n, back, side, turn = 0) => { const F = who[n], p = spot(back, side, -0.04, -1.94 - SEAT), h = rp.at(base + gone - back * gap).heading; Object.assign(F.want, { x: p.x, z: p.z, face: h + turn }); F.y = p.y; F.g.userData.life.placed = false; if (F.g.visible || n === 'You') feet[n].feet([-1, 1].map(k => ({ p: spot(back, side + k * 0.11, 0.44, -1.94 - SEAT - 0.03).toArray(), yaw: h, pitch: 0 }))); };
    D.turned = { [l.name]: 0 }; S.later(() => { D.turned = null; }); const all = () => { D.turned[l.name] = base + gone; sit('You', 0, -0.32); sit('Frank', 0, 0.32, tf); sit('Edie', 1, 0, te); }; all(); S.par((function* () { while (riding) { const dt = yield; gone += 2.6 * dt; D.b.x = who.You.want.x; D.b.z = who.You.want.z; all(); } })());
    const cam = (back, side, on, y, to, fov) => { const p = S.par((function* () { for (;;) { S.look(spot(back, side, on, y), spot(...to), fov); yield; } })()); return () => p.gen.return(); };
    let off = cam(0, -4.6, 6.5, -0.7, [0.35, 0, 0, -1.6], 44); S.par(S.fade(0, 0.6)); yield* S.wait(4.2); yield* S.fade(1, 0.35); off(); S.wide(false); who.You.g.visible = false;
    const c0 = rp.at(base + gone), I = D.eyes({ x: c0.x, z: c0.z, face: c0.heading, h: 0, pitch: -0.12, turn: [1.9, 0.8], fov: 60 }); let free = true; const eyes = S.par((function* () { for (;;) { const dt = yield; I.at.copy(spot(0, -0.32, 0.02, -1.14)); if (free) I.aim(dt, 0.8); I.see(); } })()); D.near(true); yield* S.fade(0, 0.5); yield* S.wait(4.5);
    const near = function* (lines, F) { free = false; const s = S.par((function* () { for (;;) { const p = face(F).setY(F.y + 1.2), dx = p.x - I.at.x, dz = p.z - I.at.z; I.yaw += D.wrap(Math.atan2(dx, dz) - I.yaw) * 0.1; I.pitch += (Math.atan2(p.y - I.at.y, Math.hypot(dx, dz)) - I.pitch) * 0.1; yield; } })()); for (const w of lines) { F.want.talk = /^\w+: /.test(w); yield* say(w); F.want.talk = false; } s.gen.return(); free = true; };
    tf = -0.5; who.Frank.see(I.at); yield* near(SLOPE.chair, who.Frank); yield* S.wait(0.5); eyes.gen.return(); yield* cut();
    // From in front, the both of you and her.
    who.You.g.visible = true; tf = 0; who.Frank.see(null); who.Edie.see(null); off = cam(0, 2.6, 4.6, -1.0, [0.75, 0, 0, -1.55], 40); S.par(S.fade(0, 0.3)); yield* S.wait(0.4); who.Edie.want.talk = true; yield* say(SLOPE.what[0]); who.Edie.want.talk = false; yield* say(SLOPE.what[1]); yield* S.wait(0.7); off(); off = cam(1, 1.3, 3.4, -1.1, [1, 0, 0, -1.5], 40); who.Edie.want.hands = [[-0.3, 1.35, 0.15], [0.3, 1.35, 0.15]]; who.Edie.want.talk = true; yield* say(SLOPE.what[2]); who.Edie.want.talk = false; yield* S.wait(0.9); yield* S.fade(1, 0.3); off();
    who.You.g.visible = false; S.wide(false); D.near(true); const eyes2 = S.par((function* () { for (;;) { const dt = yield; I.at.copy(spot(0, -0.32, 0.02, -1.14)); if (free) I.aim(dt, 0.8); I.see(); } })()); tf = -0.5; who.Frank.see(I.at); yield* S.fade(0, 0.4); yield* near(SLOPE.end, who.Frank); tf = 0; who.Frank.see(null); yield* S.wait(3); yield* S.fade(1, 0.7); eyes2.gen.return(); riding = false; D.near(false);
  }

  // ---- Down, behind him. Yours to ski; he keeps a little way ahead, and waits. ----
  function* down() {
    const a = spotOn(run, 6); D.place(a.x, a.z, Math.atan2(a.ux, a.uz)); const frank = skier(D, run, PEOPLE.Frank, { phase: 0.4 }), edie = skier(D, run, PEOPLE.Edie, { phase: 2.6, wide: 4, turn: 12 }), bottom = { x: foot.x, z: foot.z }; let sf = 15, se = 11, vf = 0, ve = 0, you = 6; frank.to(sf, 0.02); edie.to(se, 0.02);
    yield* roam(function* () {
      D.goal(SLOPE.goal, bottom); S.par((function* () { yield* S.wait(1.2); for (const l of SLOPE.top) { if (l.startsWith('Edie')) murmur('Edie', l); S.say(l, 2.4); yield* S.wait(2.6); } })());
      let late = 0, told = 0, n = 0; for (;;) {
        const dt = Math.min(0.1, yield), me = D.me(), was = you; you = downRun(run, me.x, me.z) ?? you; const v = clamp((you - was) / Math.max(dt, 1e-3), 0, 16), go = (s, v0, gap) => { const want = you < 9 ? 0 : clamp(v + (you + gap - s) * 0.5, 0, s < run.len - 14 ? 13 : Math.max(0, (run.len - 3 - s) * 0.8)); return v0 + clamp(want - v0, -5 * dt, 3.5 * dt); };
        vf = go(sf, vf, 14); ve = go(se, ve, 22); sf = Math.min(run.len - 3, sf + vf * dt); se = Math.min(run.len - 5, se + ve * dt); frank.to(sf, dt); edie.to(se, dt);
        if (n < SLOPE.way.length && you > run.len * (0.28 + 0.1 * n)) { murmur('Edie', SLOPE.way[n]); S.say(SLOPE.way[n++], 2.4); }
        late = sf - you > 40 && you > 9 ? late + dt : 0; if (late > 8 && !told++) S.say(SLOPE.wait, 3);
        if (you > run.len - 13 || Math.hypot(me.x - bottom.x, me.z - bottom.z) < 12) break;
      }
      D.goal(null); murmur('Edie', SLOPE.bottom[0]); S.say(SLOPE.bottom[0], 3); for (let t = 0, asked = false; t < 5.2;) { const dt = yield; t += dt; frank.to(sf, dt); edie.to(se, dt); if (t > 3.2 && !asked) { asked = true; S.say(SLOPE.bottom[1], 2); } }
    }, { hour: 15.4, begin: () => D.host.skis() });
  }

  // ---- Round the fire, and everybody comes down at once with a light. ----
  function* fire() {
    held(17.1, 'fair'); D.sunset('rose'); D.show('none'); const q = set(D, K, FIRE, { exact: true, yaw: 1.98 }), F = window.lastChair ? null : campfire(), at = (a, b) => { const p = q.at(a, b); return [p.x, p.z]; }, cast = {}; let t = 0, glow = 1; if (F) q.put(F.root, 0, 0, 0); S.par((function* () { for (;;) { t += yield; F?.step(t); D.host.fire([q.x, q.y + 0.8, q.z, glow]); } })());
    for (const [n, a, b] of [['Ferris', 1.75, 0.7], ['Edie', -1.35, 0.9], ['Wendell', 0.75, 2.1], ['Frank', -0.45, 2.25]]) { const p = at(a, b); cast[n] = folk(n, ...p, Math.atan2(q.x - p[0], q.z - p[1])); cast[n].see(q.v(0, 0.7, 0)); }
    const lamp = lantern(); lamp.lit(0); { const e = q.v(-1.35, 0, 0.9), v = V(0, 0, 0); S.add(lamp.root); cast.Edie.want.hands = [null, [-0.2, 1.0, 0.34]]; S.par((function* () { while (lamp.root.parent) { cast.Edie.hand(1, v); lamp.root.position.copy(v).y -= 0.36; yield; } })()); void e; }
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); { const eye = q.cam(3.4, 1.9, -4.6, q.v(0, 1.0, 0)); S.par(S.shot([eye, q.v(0, 1.4, 1), 50], [eye.clone().lerp(q.v(0, 1.2, 0), 0.14), q.v(0, 1.5, 1), 48], 6)); } yield* S.wait(4.2); yield* S.fade(1, 0.35);
    S.wide(false); const p = q.at(0, -2.25), E = D.eyes({ x: p.x, z: p.z, face: q.yaw, h: 1.6, pitch: -0.06, turn: [1.3, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); yield* S.fade(0, 0.5); yield* talk(E, cast, SLOPE.fire); cast.Wendell.see(null); yield* S.wait(0.5);
    // Everybody else: a light each, all the way up the hill.
    const line = procession(); line.at(34); cast.Wendell.want.hands = [[-0.12, 1.45, 0.2], [0.12, 1.45, 0.2]]; sound.bell?.(); yield* talk(E, cast, SLOPE.last.slice(0, 1)); cast.Wendell.want.hands = null; yield* K.turn(E, line.look(), 1.1, 40); yield* S.wait(1.2); yield* talk(E, cast, SLOPE.last.slice(1)); lamp.root.updateMatrixWorld(true);
    yield* K.choose(E, arm, [{ at: lamp.root.position.clone().add(V(0, 0.12, 0)), words: SLOPE.light }], { near: 0.85, follow: 0.7 }); lamp.lit(1); sound.tone({ type: 'sine', freq: 784, len: 0.9, vol: 0.05 }); arm.hide(); yield* S.wait(1.1); yield* cut(); E.shut = true;
    // Down they come: from the side with the four of you, then the whole of it from the bottom.
    D.clock(18.3); for (const n in cast) cast[n].g.visible = false; lamp.root.visible = false; const four = ['Frank', 'You', 'Edie', 'Wendell'].map((n, i) => { const L = lantern(); L.lit(1); S.add(L.root); return { L, k: skier(D, run, PEOPLE[n], { phase: 0.35 * i, wide: 3 }), back: i * 4.2 }; }); let head = 96, going = true;
    S.par((function* () { while (going) { const dt = yield; head += 6 * dt; line.at(head - 18); for (const { L, k, back } of four) { k.to(clamp(head - back, 1, run.len), dt); const h = k.heading(); L.root.position.copy(k.at()).add(V(Math.cos(h) * 0.42, 0.72, -Math.sin(h) * 0.42)); } const o = spotOn(run, clamp(head - 6, 0, run.len)); D.b.x = o.x; D.b.z = o.z; } })());
    const beside = S.par((function* () { for (;;) { yield; const o = spotOn(run, clamp(head + 7, 0, run.len)), u = spotOn(run, clamp(head - 7, 0, run.len)), x = o.x - o.uz * 6.5, z = o.z + o.ux * 6.5; S.look(V(x, height(x, z) + 1.5, z), V(u.x, height(u.x, u.z) + 1.0, u.z), 50); } })()); S.par(S.fade(0, 0.5)); yield* S.wait(6); yield* S.fade(1, 0.35); beside.gen.return();
    head = run.len - 78; { const c = spotOn(run, run.len - 22), l = spotOn(run, run.len - 130), eye = V(c.x - c.uz * 2, height(c.x, c.z) + 4.6, c.z + c.ux * 2), to = V(l.x, height(l.x, l.z) + 1, l.z); S.par(S.fade(0, 0.5)); yield* S.shot([eye, to, 32], [eye.clone().add(V(0, -1.6, 0)), to, 43], 9.6); } yield* S.fade(1, 0.6); going = false; yield; for (const { L, k } of four) { L.root.visible = false; k.mesh.group.visible = false; } line.off();
    // And it is snowing.
    D.sky('snow', { wind: 2 }); D.place(FIRE.x, FIRE.z, 0); D.show('none'); for (const n in cast) cast[n].g.visible = true; lamp.root.visible = true; S.wide(false); const E2 = D.eyes({ x: p.x, z: p.z, face: q.yaw, h: 1.6, pitch: -0.06, turn: [1.3, 0.6], fov: 50 }); K.eyes(E2, 0.6); cast.Frank.see(q.v(0, 12, -6)); yield* S.fade(0, 0.7); yield* K.turn(E2, face(cast.Frank), 0.8); yield* S.wait(1.6); yield* talk(E2, cast, SLOPE.snow); yield* S.wait(1); yield* S.fade(1, 1.2);
  }
  // A light each, and somebody dark under it: six meters apart down the East Run, the first of them so many meters from the top.
  function procession(n = 40, apart = 6) {
    const dark = solid([[C(0.15, 0.19, 0.75, 7), 0x2c3340, 0, 1.12, 0], [new THREE.SphereGeometry(0.13, 8, 6), 0x3a3030, 0, 1.62, 0], [C(0.075, 0.09, 0.8, 6), 0x20242c, 0.1, 0.42, 0], [C(0.075, 0.09, 0.8, 6), 0x20242c, -0.1, 0.42, 0], [B(0.08, 0.03, 1.6), 0x8a3a2c, 0.1, 0.03, 0.1], [B(0.08, 0.03, 1.6), 0x8a3a2c, -0.1, 0.03, 0.1]], false).children, tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(0.18, 'rgba(255,160,60,.6)'); g.addColorStop(1, 'rgba(255,110,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const more = { map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }, crowd = dark.map(o => { o.updateMatrix(); return new THREE.InstancedMesh(o.geometry.clone().applyMatrix4(o.matrix), o.material, n); }), pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ ...more, opacity: 0.6 }), n), pos = new Float32Array(n * 3), pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ ...more, size: 3 })), M = new THREE.Object3D();
    for (const o of [...crowd, pool, pts]) { o.frustumCulled = false; S.add(o); }
    const put = s => { for (let i = 0; i < n; i++) { const m = s - i * apart, q = clamp(m, 0, run.len), o = spotOn(run, q), v = 6 * Math.sin(q / 15), x = o.x - o.uz * v, z = o.z + o.ux * v, y = height(x, z), h = Math.atan2(o.ux, o.uz) + 0.8 * Math.cos(q / 15), on = m > 0 && m < run.len - 1; M.position.set(x, y, z); M.rotation.set(0, h, 0); M.scale.setScalar(on ? 1 : 0.0001); M.updateMatrix(); for (const o of crowd) o.setMatrixAt(i, M.matrix); M.position.y = y + 0.12; M.updateMatrix(); pool.setMatrixAt(i, M.matrix); pos.set([x + Math.cos(h) * 0.4, on ? y + 1.0 : -999, z - Math.sin(h) * 0.4], i * 3); } for (const o of crowd) o.instanceMatrix.needsUpdate = true; pool.instanceMatrix.needsUpdate = pts.geometry.attributes.position.needsUpdate = true; };
    // Before anybody moves they stand all the way up it, as far as can be seen from the fire.
    return { at: s => put(s < 60 ? n * apart + s : s), look: () => { const o = spotOn(run, run.len - 95); return V(o.x, height(o.x, o.z) + 1, o.z); }, off() { for (const o of [...crowd, pool, pts]) o.visible = false; } };
  }

  // ---- In the morning: a glove tree, and one of them is wet. ----
  function* glove() {
    held(9.6, 'fair'); const Q = water(D, { month: JAN, sides: { here: { name: '', sky: 'fair', wind: 2, hour: 9.6, wet: 0.2, air: [0.3, 0.62, 1, 1], leaf: [0.16, 0.42, 0.08] }, there: { look: 5 } } }); Q.set({ as: COAT, tools: false }); D.show('none');
    const g = SPOTS.gloves, a = g.a, q = set(D, K, { x: g.x - Math.sin(a) * 1.7, z: g.z - Math.cos(a) * 1.7 }, { exact: true, yaw: a }), p = { ...q.at(0, 1.6), heading: a + PI / 2, a: 0.95, b: 0.62, deep: 0.04 }, y = height(p.x, p.z), at = V(p.x, y, p.z); Q.dark(Q.hole(p)); Q.mirrored(p, 14); q.put(june(), 0.35, 0, 5.2);
    const e = q.at(-1.45, 2.0), edie = folk('Edie', e.x, e.z, a + PI - 0.5), cast = { Edie: edie }, G = q.put(mitten(WREN), 0.25, 1.52, 2.05, PI), wet = V(G.position.x, 0, G.position.z); let hung = true; G.scale.setScalar(1.3); S.par((function* () { while (hung) { yield* S.wait(1.1); if (hung) { Q.drip(wet.x, wet.z, 0.25); sound.dip(0, 2, 0); } } })());
    const you = folk('You', q.x, q.z, a); you.see(G.position); edie.see(G.position); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.9)); const mid = q.v(0, 1.2, 1.3), eye = q.cam(3.6, 1.7, -2.6, mid); S.par(S.shot([eye, mid, 46], [eye.clone().lerp(mid, 0.16), mid, 44], 6)); yield* S.wait(3.6); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E = D.eyes({ x: q.x, z: q.z, face: a, h: 1.6, pitch: -0.06, turn: [1.0, 0.6], fov: 52 }), arm = K.hand(SKIN); K.eyes(E, 0.6); K.lean(q.v(1.7, 0, -0.9), a - 0.4, 0.05); edie.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, GLOVE.tree); yield* K.choose(E, arm, [{ at: G.position.clone().add(V(0, 0.1, 0)), words: GLOVE.take }], { near: 0.9, follow: 0.6 }); hung = false; yield* K.get(arm, E, G, { up: 0.05, r: 0.03, secs: 0.6, reach: 0.4, gone: false });
    let up = true; const inHand = () => S.par((function* () { while (up) { G.position.copy(E.p(0.13, -0.2, 0.5)); G.quaternion.copy(D.camera.quaternion); G.rotateX(-0.3); arm.grip(E.p(0.13, -0.22, 0.5), E.p(0.42, -0.5, 0.02), E.u, 0.03, 0.6); yield; } })()); inHand(); yield* talk(E, cast, GLOVE.wrens); edie.see(at); yield* K.turn(E, at, 0.9, 50); yield* S.wait(1); yield* say(GLOVE.look[0]);
    // In it goes. And a moment later, out of it again, with a label on.
    const fly = function* (from, to, high, secs) { for (let k = 0; k < secs;) { k += yield; const n = clamp(k / secs, 0, 1); G.position.lerpVectors(from, to, n); G.position.y = lerp(from.y, to.y, n) + high * 4 * n * (1 - n); G.rotation.x += 0.1; } }, splash = k => { Q.drip(p.x, p.z, k); sound.dip(0, 1, 0.8); Q.sheet(V(p.x, y + 0.02, p.z), { x: 0, z: 0 }, 24, 1); };
    yield* S.press(GLOVE.drop); up = false; arm.hide(); yield* fly(G.position.clone(), at, 0.16, 0.5); G.visible = false; splash(1); yield* S.wait(2.4); Q.drip(p.x + 0.2, p.z, 0.3); sound.dip(0, 2, 0); yield* S.wait(0.9); edie.see(E.at); yield* S.wait(0.7); edie.see(at); Q.drip(p.x - 0.2, p.z + 0.1, 0.4); sound.dip(0, 2, 0); yield* S.wait(0.7);
    const label = (w, h) => { const c = paper(w, h, { px: 520, bg: '#ead9b0', ink: '#27505c', basic: true }); c.draw(GLOVE.tag.map((l, i) => [l, 90, 165 + i * 130, 112, { font: HAND, weight: 700 }]), (x, k) => { x.strokeStyle = '#8a6a3a'; x.lineWidth = 8; x.beginPath(); x.arc(k.width - 60, 60, 20, 0, 7); x.stroke(); }); c.material.side = THREE.DoubleSide; return c; }, tag = label(0.09, 0.062); tag.position.set(0.02, 0.03, 0.06); G.add(tag);
    G.visible = true; splash(0.8); const by = q.v(0.05, 0, 0.86); by.y = height(by.x, by.z) + 0.05; yield* fly(at, by, 0.75, 0.75); G.rotation.set(-PI / 2, 0, a + PI); sound.footstep('snow'); yield* K.turn(E, by, 0.5); yield* K.choose(E, arm, [{ at: by.clone(), words: GLOVE.back }], { near: 0.9, follow: 0.6 }); yield* K.get(arm, E, G, { up: 0.02, r: 0.03, secs: 0.5, reach: 0.5, gone: false }); G.visible = false; yield* read(E, arm, label(0.2, 0.138), GLOVE.keep);
    edie.see(E.at); yield* talk(E, cast, GLOVE.hand); yield* S.wait(0.6);
    // Still summer in there, and no way in: what you had left in it has come back, so to you it is two inches of water (story-water.md, rule 2).
    edie.see(at); yield* Q.move(E, { ...q.at(0.05, 0.55), y: y + 1.05 }, at, 1.1, 48); yield* S.press(GLOVE.reach); { const down = V(p.x, y - 0.02, p.z), v = V(0, 0, 0); let hit = 0; for (let t = 0; t < 3.1;) { t += yield; const k = ease(clamp(t < 2.2 ? t / 0.7 : (3.1 - t) / 0.8, 0, 1)); v.copy(E.p(0.2, -0.45, 0.35)).lerp(down, k); if (t > 0.7 && t < 2.2) v.x += 0.05 * Math.sin((t - 0.7) * 7); arm.grip(v, E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.03, 0.8); if (t > 0.62 && !hit) { hit = 1; splash(0.5); } if (t > 1.3 && hit < 2) { hit = 2; Q.drip(p.x, p.z, 0.3); sound.tock(0.35); input.rumble(0.2, 0.3, 60); } } arm.hide(); }
    yield* talk(E, cast, GLOVE.only.slice(0, 1)); edie.see(E.at); yield* K.turn(E, face(edie), 0.8, 52); yield* talk(E, cast, GLOVE.only.slice(1)); yield* S.wait(0.8); yield* S.fade(1, 0.8);
  }

  // The island yours, on wheels or on skis, as far as the telephone; and once Hal has heard, for as long as you like. Going to bed is what ends it: there is rain on the way (thaw.js).
  const jobs = () => [{ id: 'ring', group: 'Story', title: GLOVE.goal, note: GLOVE.note, at: P.phone }];
  function* rest() { const g = SPOTS.gloves; D.place(g.x - Math.sin(g.a), g.z - Math.cos(g.a), g.a + PI / 2); yield* roam(function* () { D.goal(GLOVE.goal, P.phone); S.par((function* () { yield* S.wait(1); S.say(GLOVE.say, 5); })()); yield* D.taken(P.phone, GLOVE.at, 6); }, { hour: 10.5 }, jobs); yield* S.fade(1, 0.5); }
  function* ring() { held(15.8, 'fair'); D.sunset('rose'); const { E, ear, up } = yield* phoneBox(D, K, { murmur, folk }, { ring: CALL.ring, skin: SKIN }); yield* ear(JULY.hello); yield* S.press(SHEET.add); const page = yield* jot(D, 3, 4); yield* S.wait(0.6); page.put(); yield* ear(JULY.so); yield* S.press('Hang up'); sound.tock(0.4); up(); yield* S.fade(1, 0.8); }
  function* after() { D.place(P.phone.x, P.phone.z, P.phone.face + PI); const [x, z] = put(PLACES.cabin2, 0, 3.4), bed = { x, z }; yield* roam(function* () { D.goal(BED.goal, bed); S.par((function* () { yield* S.wait(1); S.say(BED.say, 6); })()); yield* D.taken(bed, BED.at, 4); }, { hour: 16 }, () => [{ id: 'bed', group: 'Story', title: BED.goal, note: BED.note, at: bed }]); yield* S.fade(1, 0.8); }
  return [{ id: 'van', run: arrive }, { id: 'rope', run: rope }, { id: 'lifts', run: lifts }, { id: 'up', run: up }, { id: 'down', run: down }, { id: 'fire', run: fire }, { id: 'glove', run: glove }, { id: 'rest', run: rest }, { id: 'ring', run: ring }, { id: 'after', run: after }, { id: 'sheet', run: () => sheet(D) }];
}
