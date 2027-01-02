// Story mode on Wrenchberg again, in January (docs/story-mode.md): fourteen lifts with the same thing wrong with them, a rope that takes two people, Wren's skis, and a glove of hers that goes into a puddle and comes back.
// All the words are in words.js. The run down is the game's own skiing (skiing.js), which is yours at any lift from then on.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { set } from '../momentStage.js';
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
import { people, yours as island, PEOPLE, COAT, note, noted, bedtime } from './kit.js';
import { SLOPE, GLOVE, JULY, CALL, BED, SHEET } from './words.js';
import { phoneBox, outOf } from './phone.js';
import { june } from './wren.js';
import { water, wear, SOMEBODY } from '../water/kit.js';
import { workGlove } from '../water/things.js';
import { BELOW } from '../looks.js';
import { only } from './flood.js';
import { tagged, WREN } from './glove.js';
import { SPOTS, PLACES, put } from '../lastchair.js';

const PI = Math.PI, IRON = 0x3a3f44, WOOD = 0x7a5232, JAN = 10.5;
// Every lift but the gondola, counted from the map (seven till 2026-12-29, fourteen since).
const NUMBERS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
export const DONE = SLOPE.list(NUMBERS[LIFTS.length - 1].toLowerCase());      // what the bag says of them after
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
const JULY_WREN = { ...SOMEBODY, kit: wear({ head: 'bucket', top: 'tee-sky', bottoms: 'work-pants', shoes: 'boots' }, {}).kit };      // no jacket: it is July, and yellow gloves show on a blue shirt

// The bread van: cream, a red stripe, and its back doors to you.
const van = () => solid([[B(1.9, 1.75, 3.0), 0xefe4c8, 0, 1.3, 0.35], [B(1.94, 0.22, 3.02), 0xb4372f, 0, 1.15, 0.35], [B(1.8, 0.95, 0.95), 0xefe4c8, 0, 0.92, 2.25], [B(1.62, 0.6, 0.06), 0x33424c, 0, 1.78, 1.88, -0.12], [B(1.9, 0.14, 4.2), IRON, 0, 0.42, 0.6], [B(0.02, 1.45, 0.02), 0xb9a67c, 0, 1.32, -1.16], [B(0.05, 0.22, 0.05), IRON, 0.12, 1.2, -1.18], [B(0.05, 0.22, 0.05), IRON, -0.12, 1.2, -1.18], [B(1.94, 0.09, 3.1), 0xfafcff, 0, 2.21, 0.35],
  ...[-0.82, 0.82].flatMap(x => [-0.55, 2.0].map(z => [C(0.34, 0.34, 0.2, 16).rotateZ(PI / 2), 0x24272a, x, 0.34, z])), ...[-0.7, 0.7].map(x => [C(0.1, 0.1, 0.06, 12).rotateX(PI / 2), 0xffedb8, x, 0.95, 2.74]), ...[-0.55, 0.55].map(x => [B(0.62, 0.5, 0.02), 0xd9a45a, x * 0.8, 1.72, -1.16])]);
const pair = () => solid([-1, 1].flatMap(s => [[B(0.085, 1.62, 0.018), 0xe3b52e, s * 0.05, 0.81, 0], [B(0.08, 0.16, 0.016), 0xf2e6c4, s * 0.05, 1.67, 0.035, 0.42], [B(0.075, 0.22, 0.05), IRON, s * 0.05, 0.78, 0.03]]));

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, sound, input, height } = D, K = handy(D), { talk, murmur, folk, listPaper, read, face } = people(D, K), SKIN = { sleeve: 0x2f56a8 };
  const lift = name => LIFTS.find(l => l.name === name), run = runOf('East Run'), foot = spotOn(run, run.len - 3), FIRE = SPOTS.fire, BENCH = { x: (SPOTS.splice.x + SPOTS.wendell.x) / 2, z: (SPOTS.splice.z + SPOTS.wendell.z) / 2, yaw: SPOTS.splice.a };        // where the ski town has its fire and Wendell his shed, whose bench is between you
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

  // The rope on its two trestles, Frank over it from you, Edie looking on.
  function bench() {
    const q = set(D, K, BENCH, { exact: true, yaw: BENCH.yaw }), R = splice(), w = q.at(0, 1.42), e = q.at(-1.25, 1.55), frank = folk('Frank', w.x, w.z, q.yaw + PI), edie = folk('Edie', e.x, e.z, q.yaw + PI + 0.45);
    q.put(R.root, 0, 0.98, 0.9, PI); for (const s of [-1, 1]) q.put(solid([[B(0.12, 0.08, 0.5), WOOD, 0, 0.9, 0], ...[-1, 1].map(z => [B(0.07, 0.94, 0.07), WOOD, 0, 0.44, z * 0.2, z * -0.12]), [C(0.05, 0.05, 0.1, 10), IRON, 0, 0.93, 0]]), s * 1.35, 0, 0.9, 0);
    R.root.updateMatrixWorld(true); return { q, R, frank, edie, cast: { Frank: frank, Edie: edie } };
  }
  // ---- It takes two people: Frank opens it, and you put an end in while it is open. As many goes as you like. ----
  function* rope() {
    held(10.6, 'clear'); const { q, R, frank, edie, cast } = bench(), mid = q.v(0, 1, 0.74), st = { at: TUCKS[0], open: 0, done: 0, shine: 0 }; S.par((function* () { for (;;) { const dt = yield; R.set({ ...st, dt }); } })()); D.show('none');
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.8)); { const you = folk('You', q.x, q.z, q.yaw); you.see(face(frank)); frank.see(mid); edie.see(face(frank)); const eye = q.cam(3.6, 1.9, -2.2, mid); S.par(S.shot([eye, mid, 50], [eye.clone().lerp(mid, 0.18), mid, 48], 5)); yield* S.wait(3); yield* S.fade(1, 0.35); you.leave(); }
    S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.12, turn: [1.3, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); frank.see(E.at); edie.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, SLOPE.worn); frank.see(mid); edie.see(mid);
    const rx = x => q.v(-x, 0, 0.9).setY(mid.y), p0 = E.at.clone(), over = q.v(0, 1.5, 0.12), hands = x => { const g = q.at(-x, 1.3); Object.assign(frank.want, { x: g.x, z: g.z, hands: [[-0.17, 1.0, 0.5], [0.17, 1.0, 0.5]] }); }; S.par(K.turn(E, rx(st.at), 0.8, 46)); for (let t = 0; t < 0.8;) { t += yield; E.at.lerpVectors(p0, over, ease(t / 0.8)); } E.still = true; murmur('Frank', SLOPE.how); S.say(SLOPE.how, 3); frank.want.glide = true;
    let early = 0;
    for (let i = 0; i < TUCKS.length; i++) {
      const from = st.at; st.at = TUCKS[i]; hands(st.at); const tip = R.tip(i), hold = (k = 0) => arm.grip(tip.clone().lerp(rx(st.at), k), E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.018, 0.75); if (i) yield* K.turn(E, rx(lerp(from, st.at, 0.9)), 0.6, 46); let t = 0, went = false, kick = 0; hold();
      // Open for a good second in every three. Too soon, and he says so; there is always another turn.
      while (!went) {
        t += yield; const c = t % 2.9; st.open = c < 0.7 ? 0 : c < 1.2 ? ease((c - 0.7) / 0.5) : c < 2.4 ? 1 : 1 - ease((c - 2.4) / 0.5); kick = Math.max(0, kick - 0.05); hold(0.08 * st.open - 0.5 * Math.sin(kick * PI)); S.hint(st.open > 0.6 ? S.btn('go', SLOPE.tuck) : '');
        if (c >= 0.7 && c - 0.7 < 0.02) sound.tone({ noise: true, freq: 380, to: 620, len: 0.5, vol: 0.035 });
        if (input.press) { if (st.open > 0.6) went = true; else if (t > 0.4 && !kick) { kick = 1; sound.tock(0.3); input.rumble(0.5, 0.2, 90); if (early > 2) continue; const w = SLOPE.early[early++]; murmur('Frank', w); S.say(w, 1.6); } }
      }
      S.hint(); st.done = i + 1; for (let k = 0; k < 0.35;) { k += yield; hold(clamp(k / 0.35, 0, 1)); } arm.hide(); sound.tock(0.5); input.rumble(0.3, 0.4, 90); for (let k = 0; k < 0.45;) { k += yield; st.open = 1 - ease(clamp(k / 0.45, 0, 1)); } sound.tone({ type: 'triangle', freq: 330 * [1, 1.125, 1.25, 1.5][i], len: 0.5, vol: 0.05 }); if (SLOPE.said[i]) { murmur('Frank', SLOPE.said[i]); S.say(SLOPE.said[i], 2.2); } yield* S.wait(0.35);
    }
    // One rope.
    frank.want.hands = null; { const w = q.at(0, 1.42); Object.assign(frank.want, { x: w.x, z: w.z }); } st.at = 0; S.par(K.turn(E, mid, 0.8, 42)); for (let k = 0; k < 1.6;) { k += yield; st.shine = ease(clamp(k / 1.6, 0, 1)); } yield* S.wait(0.8); yield* say(SLOPE.done[0]); frank.see(E.at); yield* talk(E, cast, SLOPE.done.slice(1)); yield* S.wait(0.5); yield* talk(E, cast, SLOPE.more(NUMBERS[LIFTS.length - 2])); yield* S.fade(1, 0.6);
  }

  // ---- The other ones, counted faster and faster, and then all of them at once. ----
  function* lifts() {
    held(14.2, 'fair'); D.show('none'); D.place(FIRE.x, FIRE.z, 0); D.show('none'); S.wide(true); S.dark = 1;
    const by = (l, m, side, up) => { const h = l.heading, x = l.from[0] + Math.sin(h) * m + Math.cos(h) * side, z = l.from[1] + Math.cos(h) * m - Math.sin(h) * side; return V(x, height(x, z) + up, z); }, top = l => { const r = ropeOf(l), c = r.at(r.up(l.boards[0].t) + 26); return V(c.x, c.y - 1.5, c.z); };
    for (let i = 2; i < LIFTS.length; i++) { S.title(NUMBERS[i] ?? `${i}`); sound.tock(0.5); sound.tone({ type: 'triangle', freq: 262 * 2 ** ([0, 2, 4, 5, 7, 9, 11][(i - 2) % 7] / 12 + Math.floor((i - 2) / 7)), len: 0.35, vol: 0.05 }); yield* S.wait(Math.max(0.14, 0.42 - 0.04 * (i - 2))); } S.title(''); yield* S.wait(0.3);
    note('lifts'); sound.clank(); input.rumble(0.6, 0.5, 200); stopped(); let first = true;
    for (const [name, m, side, up] of [['East Chair', -7, 5, 2.0], ['Summit Chair', -8, -5, 1.8], ['West Chair', -8, 5, 2.0]]) { const l = lift(name), eye = by(l, m, side, up), to = top(l); S.par(S.fade(0, 0.25)); S.par(S.shot([eye, by(l, 6, 0, 3.4), 52], [eye.clone().add(V(0, 0.5, 0)), to.clone().lerp(by(l, 6, 0, 3.4), 0.4), 52], first ? 4.4 : 3)); yield* S.wait(first ? 3.9 : 2.5); first = false; yield* S.fade(1, 0.25); }
    const { q, R, frank, edie, cast } = bench(); R.set({ done: 4, shine: 1, dt: 1 }); S.wide(false); const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.3, 0.6], fov: 54 }); K.eyes(E, 0.6); edie.see(face(frank)); frank.see(q.v(1, 7, -5)); yield* S.fade(0, 0.35); murmur('Edie', SLOPE.runs[0]); edie.do('wave'); yield* talk(E, cast, SLOPE.runs); yield* S.wait(0.3); edie.do('give'); yield* talk(E, cast, SLOPE.give);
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
    const c0 = rp.at(base + gone), I = D.eyes({ x: c0.x, z: c0.z, face: c0.heading, h: 0, pitch: -0.12, turn: [1.9, 0.8], fov: 60 }); let free = true, lean = 0; const eyes = S.par((function* () { for (;;) { const dt = yield; lean += ((free ? 0 : 1) - lean) * Math.min(1, 4 * dt); I.at.copy(spot(0, -0.32, 0.02 + 0.36 * lean, -1.14));      // (forward to talk, or the chair's hanger stands in front of his face)
      if (free) I.aim(dt, 0.8); I.see(); } })()); D.near(true); yield* S.fade(0, 0.5); yield* S.wait(4.5);
    const near = function* (lines, F) { free = false; const s = S.par((function* () { for (;;) { const p = face(F).setY(F.y + 1.2), dx = p.x - I.at.x, dz = p.z - I.at.z; I.yaw += D.wrap(Math.atan2(dx, dz) - I.yaw) * 0.1; I.pitch += (Math.atan2(p.y - I.at.y, Math.hypot(dx, dz)) - I.pitch) * 0.1; yield; } })()); for (const w of lines) { F.want.talk = /^\w+: /.test(w); yield* say(w); F.want.talk = false; } s.gen.return(); free = true; };
    tf = -0.5; who.Frank.see(I.at); yield* near(SLOPE.chair, who.Frank); yield* S.wait(0.5); eyes.gen.return(); yield* cut();
    // From in front, the both of you and her.
    who.You.g.visible = true; tf = 0; who.Frank.see(null); who.Edie.see(null); off = cam(0, 2.6, 4.6, -1.0, [0.75, 0, 0, -1.55], 40); S.par(S.fade(0, 0.3)); yield* S.wait(0.4); who.Edie.want.talk = true; yield* say(SLOPE.what[0]); who.Edie.want.talk = false; yield* say(SLOPE.what[1]); yield* S.wait(0.7); off(); off = cam(1, 1.3, 3.4, -1.1, [1, 0, 0, -1.5], 40); who.Edie.want.hands = [[-0.3, 1.35, 0.15], [0.3, 1.35, 0.15]]; who.Edie.want.talk = true; yield* say(SLOPE.what[2]); who.Edie.want.talk = false; yield* S.wait(0.9); yield* S.fade(1, 0.3); off();
    who.You.g.visible = false; S.wide(false); D.near(true); const eyes2 = S.par((function* () { for (;;) { const dt = yield; lean += ((free ? 0 : 1) - lean) * Math.min(1, 4 * dt); I.at.copy(spot(0, -0.32, 0.02 + 0.36 * lean, -1.14)); if (free) I.aim(dt, 0.8); I.see(); } })()); tf = -0.5; who.Frank.see(I.at); yield* S.fade(0, 0.4); yield* near(SLOPE.end, who.Frank); tf = 0; who.Frank.see(null); yield* S.wait(3); yield* S.fade(1, 0.7); eyes2.gen.return(); riding = false; D.near(false);
  }

  // ---- Down, behind him. Yours to ski; he keeps a little way ahead, and waits. ----
  function* down() {
    const T = 18, a = spotOn(run, T);      // T: clear of the top station, where a chair hung right on you (2026-12-30)
     D.place(a.x, a.z, Math.atan2(a.ux, a.uz)); const frank = skier(D, run, PEOPLE.Frank, { phase: 0.4 }), edie = skier(D, run, PEOPLE.Edie, { phase: 2.6, wide: 4, turn: 12 }), bottom = { x: foot.x, z: foot.z }; let sf = T + 9, se = T + 5, vf = 0, ve = 0, you = T; frank.to(sf, 0.02); edie.to(se, 0.02);
    yield* roam(function* () {
      D.goal(SLOPE.goal, bottom); S.par((function* () { yield* S.wait(1.2); for (const l of SLOPE.top) { if (l.startsWith('Edie')) murmur('Edie', l); S.say(l, 2.4); yield* S.wait(2.6); } })());
      let late = 0, told = 0, n = 0; for (;;) {
        const dt = Math.min(0.1, yield), me = D.me(), was = you; you = downRun(run, me.x, me.z) ?? you; const v = clamp((you - was) / Math.max(dt, 1e-3), 0, 16), go = (s, v0, gap) => { const want = you < T + 3 ? 0 : clamp(v + (you + gap - s) * 0.5, 0, s < run.len - 14 ? 13 : Math.max(0, (run.len - 3 - s) * 0.8)); return v0 + clamp(want - v0, -5 * dt, 3.5 * dt); };
        vf = go(sf, vf, 14); ve = go(se, ve, 22); sf = Math.min(run.len - 3, sf + vf * dt); se = Math.min(run.len - 5, se + ve * dt); frank.to(sf, dt); edie.to(se, dt);
        if (n < SLOPE.way.length && you > run.len * (0.28 + 0.1 * n)) { murmur('Edie', SLOPE.way[n]); S.say(SLOPE.way[n++], 2.4); }
        late = sf - you > 40 && you > T + 3 ? late + dt : 0; if (late > 8 && !told++) S.say(SLOPE.wait, 3);
        if (you > run.len - 13 || Math.hypot(me.x - bottom.x, me.z - bottom.z) < 12) break;
      }
      D.goal(null); murmur('Edie', SLOPE.bottom[0]); S.say(SLOPE.bottom[0], 3); for (let t = 0, asked = false; t < 5.2;) { const dt = yield; t += dt; frank.to(sf, dt); edie.to(se, dt); if (t > 3.2 && !asked) { asked = true; S.say(SLOPE.bottom[1], 2); } }
    }, { hour: 15.4, begin: () => D.host.skis() });
  }

  // ---- Round the fire, after a good day of it, till it snows. (The run down by lantern after it went on 2027-01-01: docs/story-arc.md.) ----
  function* fire() {
    held(17.1, 'fair'); D.sunset('rose'); D.show('none'); const q = set(D, K, FIRE, { exact: true, yaw: 1.98 }), F = window.lastChair ? null : campfire(), at = (a, b) => { const p = q.at(a, b); return [p.x, p.z]; }, cast = {}; let t = 0, glow = 1; if (F) q.put(F.root, 0, 0, 0); S.par((function* () { for (;;) { t += yield; F?.step(t); D.host.fire([q.x, q.y + 0.8, q.z, glow]); } })());
    for (const [n, a, b] of [['Ferris', 1.75, 0.7], ['Edie', -1.35, 0.9], ['Frank', -0.45, 2.25]]) { const p = at(a, b); cast[n] = folk(n, ...p, Math.atan2(q.x - p[0], q.z - p[1])); cast[n].see(q.v(0, 0.7, 0)); }
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1)); { const eye = q.cam(3.4, 1.9, -4.6, q.v(0, 1.0, 0)); S.par(S.shot([eye, q.v(0, 1.4, 1), 50], [eye.clone().lerp(q.v(0, 1.2, 0), 0.14), q.v(0, 1.5, 1), 48], 6)); } yield* S.wait(4.2); yield* S.fade(1, 0.35);
    S.wide(false); const p = q.at(0, -2.25), E = D.eyes({ x: p.x, z: p.z, face: q.yaw, h: 1.6, pitch: -0.06, turn: [1.3, 0.6], fov: 54 }); K.eyes(E, 0.6); yield* S.fade(0, 0.5); yield* talk(E, cast, SLOPE.fire); yield* S.wait(0.5);
    yield* talk(E, cast, SLOPE.legs); D.sky('snow', { wind: 2, ease: 3 }); yield* S.wait(1.4); for (const n in cast) cast[n].see(q.v(0, 12, -6)); yield* S.wait(1.6);      // (nobody gets up)
    yield* talk(E, cast, SLOPE.snow); yield* S.wait(1); yield* K.turn(E, q.v(0, 3.2, 6), 1.4); yield* S.wait(1); yield* S.fade(1, 1.2);
  }

  // ---- In the morning: the glove tree, and a branch of it that Wren said she'd fix. So there is a puddle, and it is hers: her glove goes in, and nobody else does (docs/story-water.md, rule 2). She has both of hers on, in July. ----
  // The branch, snapped and hanging by its bark; mend(k): up again, and the cord round it. ahead: how far the tree's own spot is from where q looks from.
  function limb(q, ahead) {
    const at = (a, up, b) => q.v(a, 0, b + ahead).setY(q.v(0, 0, 1.3 + ahead).y + up), BARK = 0x3a2a22, from = at(0.05, 1.42, 1.25), snap = at(0.34, 1.6, 0.98), to = at(0.86, 1.9, 0.5), low = at(0.72, 1.16, 0.62), UP = V(0, 1, 0), way = (a, b) => new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()), long = snap.distanceTo(to);
    const stub = S.add(solid([[C(0.034, 0.042, from.distanceTo(snap), 7), BARK, 0, from.distanceTo(snap) / 2, 0], [C(0.004, 0.03, 0.06, 5), 0xc9a06a, 0, from.distanceTo(snap) + 0.02, 0]])); stub.position.copy(from); stub.quaternion.copy(way(from, snap));
    const arm = S.add(solid([[C(0.02, 0.034, long, 7), BARK, 0, long / 2, 0], [C(0.03, 0.006, 0.05, 5), 0xc9a06a, 0, -0.01, 0], [C(0.008, 0.014, 0.26, 6), BARK, 0.06, long * 0.66, 0, 0, 0, -0.7], [C(0.007, 0.012, 0.2, 6), BARK, -0.05, long * 0.82, 0, 0, 0, 0.8]])), hang = way(snap, low), held = way(snap, to); arm.position.copy(snap);
    const cord = Array.from({ length: 7 }, (_, i) => { const m = S.add(solid([[new THREE.TorusGeometry(0.041, 0.009, 6, 14).rotateX(PI / 2), 0xd8452f, 0, 0, 0]])); m.quaternion.copy(held); m.position.copy(snap).addScaledVector(to.clone().sub(snap).normalize(), (i - 3) * 0.017); return m; });
    const L = { snap, tip: V(0, 0, 0), mend(k) { arm.quaternion.slerpQuaternions(hang, held, ease(clamp(k / 0.45))); L.tip.set(0, long * 0.93, 0).applyQuaternion(arm.quaternion).add(snap); cord.forEach((m, i) => { m.visible = k > 0.5 + i * 0.07; }); } }; L.mend(0); return L;
  }
  function* glove() {
    held(9.6, 'fair'); const Q = water(D, { month: JAN, sides: { here: { name: '', sky: 'fair', wind: 2, hour: 9.6, wet: 0.2, air: [0.3, 0.62, 1, 1], leaf: [0.16, 0.42, 0.08] }, there: { look: 5 } } }); Q.set({ as: COAT, tools: false }); D.show('none');
    const g = SPOTS.gloves, a = g.a, q = set(D, K, { x: g.x - Math.sin(a) * 1.7, z: g.z - Math.cos(a) * 1.7 }, { exact: true, yaw: a }), p = { ...q.at(0.1, 1.55), heading: a + PI / 2, a: 1.15, b: 0.74, deep: 0.04 }, y = height(p.x, p.z), at = V(p.x, y, p.z), H = Q.hole(p); Q.dark(H);
    // July, in the water only: a tree, more light than there is up here, and Wren, looking in from her side.
    const tree = q.put(june(), 1.5, 0, 6.4); tree.traverse(o => o.isMesh && o.material.color.setScalar(1.5)); const sun = S.add(new THREE.HemisphereLight(0xfff3d0, 0xb8c890, 0)), U = D.host.pools.water.uniforms; BELOW.turn = on => { sun.intensity = on ? 1.1 : 0; }; U.brim.value = 0.85; S.later(() => { BELOW.turn = null; U.brim.value = 0; });
    const w = q.at(0.1, 2.52), her = only(D.folk(JULY_WREN, w.x, w.z, a + PI, { rest: 0 })), hers = [1, -1].map(s => only(S.add(workGlove(WREN, s)))), third = only(S.add(workGlove(WREN))), hv = V(0, 0, 0); third.visible = false; for (const o of [...hers, third]) o.traverse(m => m.isMesh && m.material.emissive?.set(0x4a3600)); let lit = true;
    S.par((function* () { while (lit) { yield; hers.forEach((m, i) => { m.scale.setScalar(1.7); her.hand(i, hv); const up = her.want.hands?.[i]; m.position.copy(hv); m.position.y += up ? -0.05 : 0.05; m.rotation.set(up ? 0 : PI, her.want.face, 0); }); } })()); her.see(at);
    const e = q.at(-1.5, 2.2), edie = folk('Edie', e.x, e.z, a + PI - 0.5), cast = { Edie: edie }, L = limb(q, 1.7); let G = S.add(workGlove(WREN)); G.position.copy(L.tip).y -= 0.02; G.rotation.set(PI, a, 0); G.scale.setScalar(1.15);
    const you = folk('You', q.x, q.z, a); you.see(G.position); edie.see(G.position); S.wide(true); S.dark = 1; S.par(S.fade(0, 0.9)); const mid = q.v(0.1, 1.3, 1.7), eye = q.cam(3.2, 1.9, -2.2, mid); S.par(S.shot([eye, mid, 50], [eye.clone().lerp(mid, 0.16), mid, 48], 6)); yield* S.wait(3.4); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E = D.eyes({ x: q.x, z: q.z, face: a, h: 1.6, pitch: -0.06, turn: [1.0, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); K.lean(q.v(1.7, 0, -0.9), a - 0.4, 0.05); edie.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, GLOVE.tree); yield* K.turn(E, G.position, 0.6); yield* K.choose(E, arm, [{ at: G.position.clone().add(V(0, -0.1, 0)), words: GLOVE.take }], { near: 0.9, follow: 0.6 }); yield* K.get(arm, E, G, { up: -0.05, r: 0.03, secs: 0.6, reach: 0.4, gone: false });
    let up = true; S.par((function* () { while (up) { G.position.copy(E.p(0.25, -0.24, 0.52)); G.quaternion.copy(D.camera.quaternion); G.rotateX(-0.3); arm.grip(E.p(0.25, -0.26, 0.52), E.p(0.42, -0.5, 0.02), E.u, 0.03, 0.6); yield; } })()); yield* talk(E, cast, GLOVE.wrens); edie.see(at);
    const down = { ...q.at(0.1, 0.25), y: y + 1.5 }; yield* Q.move(E, down, at, 1.1, 37); yield* S.wait(1.1); yield* say(GLOVE.look[0]); edie.see(L.snap); yield* K.turn(E, L.snap.clone().lerp(L.tip, 0.5), 0.7, 30); yield* talk(E, cast, GLOVE.why.slice(0, 1), { stay: true }); yield* K.turn(E, at, 0.8, 37); yield* say(GLOVE.why[1]);
    // You give it back. She has two on already; so that is three.
    const fly = function* (o, from, to, high, secs) { for (let k = 0; k < secs;) { k += yield; const n = clamp(k / secs, 0, 1); o.position.lerpVectors(from, to, n); o.position.y = lerp(from.y, to.y, n) + high * 4 * n * (1 - n); o.rotation.x += 0.1; } }, splash = k => { Q.drip(p.x, p.z, k); sound.dip(0, 1, 0.8); Q.sheet(V(p.x, y + 0.02, p.z), { x: 0, z: 0 }, 24, 1); };
    yield* S.press(GLOVE.drop); up = false; arm.hide(); yield* fly(G, G.position.clone(), at, 0.16, 0.5); G.visible = false; splash(0.7); const mine = () => her.g.localToWorld(V(-0.02, 1.2, 0.46)); third.visible = true; third.scale.setScalar(1.7); her.want.hands = [[-0.13, 1.12, 0.4], [0.13, 1.12, 0.4]]; yield* fly(third, at, mine(), 0.3, 0.6); third.rotation.set(0, a + PI, 0); third.position.copy(mine());
    her.see(mine()); yield* S.wait(1.3); her.want.hands = [[-0.27, 1.3, 0.38], [0.27, 1.3, 0.38]]; yield* S.wait(1.5); her.see(at); yield* S.wait(0.9); her.do('shrug'); yield* S.wait(1);      // (one, two, and whose is this)
    her.want.hands = [[-0.1, 1.14, 0.38], [0.12, 1.16, 0.38]]; sound.page(); yield* S.wait(1); yield* fly(third, third.position.clone(), at, 0.25, 0.5); third.visible = false; her.want.hands = null;
    S.drop(G); G = S.add(tagged()); G.scale.setScalar(1.15); splash(0.7); const by = q.v(0.0, 0, 0.76); by.y = height(by.x, by.z) + 0.05; S.par(K.turn(E, at.clone().lerp(by, 0.45), 0.6, 46)); yield* fly(G, at, by, 0.6, 0.7); G.rotation.set(-PI / 2, 0, a + PI); sound.footstep('snow'); yield* K.choose(E, arm, [{ at: by.clone(), words: GLOVE.back }], { near: 0.9, follow: 0.5 }); yield* K.get(arm, E, G, { up: 0.02, r: 0.03, secs: 0.5, reach: 0.5, gone: false }); 
    // Held up, label and all, till you put it away in your coat. It is this one you hold up in February (thaw.js).
    let k = 0, away = false; { const from = G.position.clone(); S.par((function* () { while (k < 1 || !away) { k = Math.min(1, k + (yield) * 2.4); const e = ease(k); G.position.copy(from).lerp(E.p(0.01, -0.1, 0.34), e); G.quaternion.slerp(D.camera.quaternion, e); arm.grip(G.position.clone().addScaledVector(E.u, -0.02), E.p(0.42, -0.5, 0.02), E.u, 0.03, 0.6); } const up1 = G.position.clone(); for (let t = 0; t < 0.45;) { t += yield; G.position.lerpVectors(up1, E.p(0.24, -0.62, 0.2), ease(clamp(t / 0.45))); arm.grip(G.position.clone().addScaledVector(E.u, -0.02), E.p(0.42, -0.7, 0.02), E.u, 0.03, 0.6); } G.visible = false; arm.hide(); })()); }
    yield* S.wait(0.9); yield* S.press(GLOVE.keep); away = true; sound.tone({ noise: true, freq: 700, len: 0.3, vol: 0.05 }); yield* S.wait(0.6); yield* K.turn(E, at, 0.4, 42); for (const l of GLOVE.both) yield* say(l);
    // And the branch, with the cord off Edie's kit. It is fixed, so the puddle goes, and July with it.
    yield* Q.move(E, { ...q.at(1.1, 2.15), y: y + 1.62 }, L.snap, 1.1, 54); edie.see(L.snap); yield* K.choose(E, arm, [{ at: L.snap.clone(), words: GLOVE.tie }], { near: 0.85, follow: 0.6 });
    for (let k = 0, n = 0; k < 1;) { k = Math.min(1, k + (yield) / 2.6); L.mend(k); const t = clamp((k - 0.45) / 0.5) * PI * 6, out = k < 0.45 ? L.tip.clone().lerp(L.snap, 0.55) : L.snap.clone().add(V(0.05 * Math.cos(t), 0.05 * Math.sin(t), 0)); arm.grip(out, E.p(0.42, -0.5, 0.02), V(0, 1, 0), 0.03, 0.7); if (Math.floor(t / (PI * 2)) > n) { n++; sound.tock(0.35); input.rumble(0.2, 0.3, 60); } } sound.tock(0.5); yield* S.wait(0.4); arm.hide();
    yield* Q.move(E, down, at, 1, 46); yield* S.wait(0.6); sound.dip(0, 2, 0); for (let k = 0; k < 2.2;) { k += yield; H.size(1 - ease(clamp(k / 2.2))); } lit = false; her.leave(); yield* S.wait(0.5); edie.see(E.at); yield* talk(E, cast, GLOVE.gone); yield* S.wait(0.8); yield* S.fade(1, 0.8);
  }

  // The island yours, on wheels or on skis, as far as the telephone; and once Hal has heard, for as long as you like. Going to bed is what ends it: there is rain on the way (thaw.js).
  const jobs = () => [{ id: 'ring', group: 'Story', title: GLOVE.goal, note: GLOVE.note, at: P.phone }];
  function* rest() { const g = SPOTS.gloves; D.place(g.x - Math.sin(g.a), g.z - Math.cos(g.a), g.a + PI / 2); limb(set(D, K, g, { exact: true, yaw: g.a }), 1.7).mend(1); yield* roam(function* () { D.goal(GLOVE.goal, P.phone); S.par((function* () { yield* S.wait(1); S.say(GLOVE.say, 5); })()); yield* D.taken(P.phone, GLOVE.at, 6); }, { hour: 10.5 }, jobs); yield* S.fade(1, 0.5); }
  function* ring() { held(15.8, 'fair'); D.sunset('rose'); const { E, ear, up } = yield* phoneBox(D, K, { murmur, folk }, { ring: CALL.ring, skin: SKIN }); yield* ear(JULY.hello); yield* S.press(SHEET.add); const page = yield* jot(D, 3, 4); yield* S.wait(0.6); page.put(); yield* ear(JULY.so); yield* S.press('Hang up'); sound.tock(0.4); up(); yield* S.fade(1, 0.8); }
  function* after() { outOf(D); { const g = SPOTS.gloves; limb(set(D, K, g, { exact: true, yaw: g.a }), 1.7).mend(1); } const [x, z] = put(PLACES.cabin2, 0, 3.4), bed = { x, z }; yield* roam(function* () { S.par((function* () { yield* S.wait(1); S.say(BED.say, 6); })()); yield* bedtime(D, bed, BED, 4); }, { hour: 16, dusk: 18 }, () => [{ id: 'bed', group: 'Story', title: D.host.dark() > 0.4 ? BED.goal : BED.light, note: BED.note, at: bed }]); yield* S.fade(1, 0.8); }
  return [{ id: 'van', run: arrive }, { id: 'rope', run: rope }, { id: 'lifts', run: lifts }, { id: 'up', run: up }, { id: 'down', run: down }, { id: 'fire', run: fire }, { id: 'glove', run: glove }, { id: 'rest', run: rest }, { id: 'ring', run: ring }, { id: 'after', run: after }, { id: 'sheet', run: () => sheet(D) }];
}
