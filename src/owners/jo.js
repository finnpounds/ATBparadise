// Chapter one of Seven Owners: Jo, sixteen, June 1974, Old Chainstay. She buys the bike with four dollars missing and two jars of jam, and takes it on
// her first tour, two days, always onward. Finn gave the pitch ("a kid's first tour"); who she is, where she goes and every word is Claude's (docs/owners.md).
// The bike comes out of it with the scratch from the bridge, a letter under the cranks and some of the lake in its bottom bracket.
import * as THREE from 'three';
import { kit, BIKES } from './bike.js';
import { mark } from './marks.js';
import { createArm, sandwich, solid, sign, B, C } from '../second/props.js';
import { handy } from './scene.js';
import { note, noted } from '../second/save.js';
import * as T from './things.js';

const wear = (k, l) => ({ kit: kit(k), look: { skin: 1, hair: 'long', hairColor: 'brown', beard: 'none', height: 168, ...l } });
export const JO = wear({ top: 'ringer-red', bottoms: 'jorts-short', socks: 'tube-red', shoes: 'chucks-red' });
const WALT = wear({ head: 'mill-cap', top: 'flannel-green', bottoms: 'denim-overalls', shoes: 'work-boots', eyes: 'wire-specs' }, { skin: 2, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 178 });
const TEDDY = wear({ top: 'ringer-blue', bottoms: 'jeans-rolled', socks: 'crew-white', shoes: 'chucks-black' }, { hair: 'shaggy', hairColor: 'brown', height: 152 });
// Whoever it is in the second bridge. Only a cape with the hood up, a hand and the shoes.
export const STRANGER = wear({ top: 'wool-jersey', bottoms: 'jeans-rolled', shoes: 'chucks-red' }, { hair: 'buzz', hairColor: 'white' });
// Her little brother's: a small one with a long seat and high bars.
const KIDS = { ...BIKES.shop, frame: 'schwinn-crisscross-94', bars: 'nitto-b352-albatross', cargo: 'none' };

const JUNE = 5.3, HOLD = 'J';
export const rider = { who: JO, bike: BIKES.shop, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, clock, off, scene } = D, auto = b.auto, smooth = ease;
  // The bike as it is by then, and the hour. Every step stands on its own.
  const set = (bike, marks, hour, sky = 'fair', wind = 4) => { b.auto = auto; D.dress(BIKES[bike], { who: JO, mark: marks.length ? g => mark(g, marks) : null }); D.host.month(JUNE); clock(hour); D.sky(sky, { wind }); };
  // Leaned on something: the bike with nobody on it, where its wheels stand, which way it points, how far over (+ to its left).
  const lean = (p, heading, roll, up = 0) => { D.show('stand'); b.x = p.x; b.z = p.z; b.heading = heading; b.vx = b.vz = 0; b.y = height(p.x, p.z); D.pose(false, 0.02); const g = D.bare; g.rotation.order = 'YXZ'; g.position.set(p.x, height(p.x, p.z) + up, p.z); g.rotation.set(0, heading, roll); g.updateMatrixWorld(true); return g; };
  const hand = () => { const a = createArm(scene, { s: -1, bare: true }); S.add(a.root); a.root.traverse(o => { o.frustumCulled = false; }); a.hide(); return a; };
  // The Bike Barn's name, as painted that spring. The door and windows under it are the building's own (dressed.js, `barnshop`).
  const front = (x, z) => { const name = sign('BIKE BARN', 5.2, 0.8, { fg: '#f2ead6', bg: '#8a2f22', font: '700 {}px Georgia, serif', lit: false }); name.position.set(x, height(x, z + 0.5) + 3.53, z + 0.06); return name; };
  // Something from her hand to a place: o held at its middle (up: how far that is above its foot, r how thick it is there).
  const put = function* (arm, E, o, to, { secs = 1, up = 0.04, r = 0.036, turn = 0 } = {}) {
    const from = E.p(0.16, -0.2, 0.46); const hold = p => { o.position.copy(p); arm.grip(p.clone().add(V(0, up, 0)), E.p(0.42, -0.5, 0.06), V(0, 1, 0), r, 0.62); };
    o.visible = true; o.rotation.y = E.yaw + Math.PI + turn;
    for (let t = 0; t < 0.45;) { t += yield; hold(E.p(0.24, lerp(-0.62, -0.2, smooth(t / 0.45)), 0.42).lerp(from, smooth(t / 0.45))); }
    for (let t = 0; t < secs;) { t += yield; const k = smooth(t / secs), p = from.clone().lerp(to, k); p.y += 0.07 * Math.sin(k * Math.PI); hold(p); }
    const at = to.clone().add(V(0, up, 0)); for (let t = 0; t < 0.4;) { t += yield; const k = smooth(t / 0.4); arm.grip(at.clone().lerp(E.p(0.34, -0.72, 0.3), k), E.p(0.44, -0.7, 0.02), V(0, 1, 0), r + 0.01, 0.4); }
    arm.hide(); o.position.copy(to);
  };
  const eyes = (E, slow = 0.6) => S.par((function* () { while (!E.shut) { const dt = yield; if (!E.still) E.aim(dt, slow); if (!E.shut) E.see(); } })());   // until E.shut
  const quiet = () => { D.show('none'); D.near(false); };
  // Words now and then along a way, each once: [how far along (0 to 1), words].
  const along = list => { let n = 0; return k => { if (n < list.length && k >= list[n][0]) S.say(list[n++][1]); }; };

  // ---- The window of the Bike Barn: her fourth visit this week. ----
  function* window() {
    set('shop', [], 10.2); const p = P.shop, wall = -69.55, at = D.ground(p.x + 2.7, wall); lean(at, Math.PI / 2, 0.1);
    const table = S.add(T.table()), tc = off(p, 1.35, 0); table.position.copy(tc); const top = tc.y + 0.762;
    const walt = D.folk(WALT, tc.x, tc.z - 0.72, 0, { rest: 1 }), tag = S.add(T.paper(0.15, 0.09, { px: 300 })); tag.draw([['RALEIGH', 150, 64, 46, { align: 'center', font: 'Georgia, serif', weight: 700 }], ['$140', 150, 140, 74, { align: 'center' }]]);
    S.add(front(p.x, -69.97)); const g = D.bare; tag.position.copy(g.localToWorld(V(0.1, 0.72, 0.1))); tag.rotation.set(0, 0, -0.06);
    const jo = D.folk(JO, at.x + 0.1, at.z + 2.1, Math.PI, { rest: 2 }); jo.want.look = [at.x, at.y + 0.6, at.z];
    // Along it, the way she looks at it: back wheel to head badge.
    const see = (z, y) => g.localToWorld(V(0, y, z)), from = (z, y, far) => { const q = g.localToWorld(V(0, y, z)); return V(q.x, q.y + 0.06, q.z + far); };
    S.dark = 1; S.wide(true); S.par(S.fade(0, 1.6)); S.title('June 1974');
    yield* S.shot([from(-0.62, 0.34, 0.75), see(-0.5, 0.33), 34], [from(0.36, 0.72, 0.8), see(0.3, 0.72), 34], 7.5); S.title('');
    S.look(V(at.x - 2.6, at.y + 1.5, at.z + 4.3), V(at.x + 0.2, at.y + 0.95, at.z + 0.8), 40); walt.see(V(jo.want.x, height(at.x, at.z) + 1.5, jo.want.z)); walt.want.face = 0.9;
    yield* S.wait(0.5); yield* S.line('Tuesday. Wednesday. Yesterday. Now here you are again.', 3.4);
    jo.see(V(tc.x, top + 0.8, tc.z - 0.7)); yield* S.line('Today I’ve got money.', 2);
    yield* S.fade(1, 0.5); S.wide(false); jo.leave(); walt.want.face = 0;
    // Hers now: the table, his face, and everything she has.
    const E = D.eyes({ ...off(p, -0.35), face: p.face, h: 1.56, pitch: -0.27, turn: [0.9, 0.45], fov: 62 }), arm = hand(); eyes(E); walt.see(V(p.x, top + 0.74, p.z));
    const spot = (r, f) => V(tc.x + r, top, tc.z + 0.2 - f), notes = S.add(T.bills(22)), change = S.add(T.coins(26)), jars = [S.add(T.jam()), S.add(T.jam(0x7d1f3d))]; for (const o of [notes, change, ...jars]) o.visible = false;
    yield* S.fade(0, 0.6); yield* S.press('Everything you have');
    yield* put(arm, E, notes, spot(-0.1, 0.05), { up: 0.03, r: 0.03 }); S.par(S.line('Mowing lawns?', 1.6)); yield* S.wait(0.6);
    yield* put(arm, E, change, spot(0.1, 0.02), { up: 0.02, r: 0.03 }); for (let i = 0; i < 5; i++) sound.tone({ type: 'triangle', freq: 2600 + 500 * Math.random(), to: 2100, at: i * 0.05, len: 0.05, vol: 0.03 });
    yield* S.line('And babysitting.', 1.7); walt.see(V(tc.x, top, tc.z)); yield* S.wait(1.5);
    yield* S.line('A hundred and thirty-four, thirty-five. Thirty-six.', 3); walt.see(V(p.x, top + 0.74, p.z)); yield* S.line('It’s a hundred and forty.', 2.2); yield* S.wait(1);
    yield* S.line('What’s in the bag?', 1.7); yield* S.press('Show him'); sound.click();
    yield* put(arm, E, jars[0], spot(0.02, 0.17)); yield* S.line('My grandmother’s. Strawberry.', 2.2);
    walt.see(V(tc.x, top, tc.z)); yield* S.wait(1.2); yield* S.line('That’s two dollars.', 1.8);
    yield* S.press('Look in the bag again'); yield* put(arm, E, jars[1], spot(0.13, 0.16)); walt.do('laugh'); yield* S.wait(1.1); walt.see(V(p.x, top + 0.74, p.z));
    yield* S.line('Well, go on, then. Take it before I count that again.', 3);
    // Out on Main Street with it.
    yield* S.fade(1, 0.7); quiet(); E.shut = true; arm.hide(); tag.visible = false; const r = P.first.route, h = D.toward(...r[0], ...r[1]); walt.want.x = p.x + 1.6; walt.want.z = p.z + 1.4; walt.want.y = undefined; D.place(r[0][0] - 1, r[0][1], h); D.show('ride'); walt.want.face = D.toward(p.x + 1.6, p.z + 1.4, b.x, b.z); walt.want.look = [b.x, b.y + 1.3, b.z];
    let go = 0; S.par((function* () { for (;;) { const dt = yield; D.ride(dt, { change: i => { i.pedal = go; i.steer = 0; i.front = i.rear = 0; } }); } })()); yield* S.wait(0.2);
    S.wide(true); const x = b.x, y = b.y, z = b.z; S.par(S.fade(0, 0.9)); S.par(S.shot([V(x + 5.2, y + 1.0, z + 2.6), V(x, y + 0.85, z), 40], [V(x + 7.6, y + 1.7, z + 3.6), V(x + 2.4, y + 0.9, z - 0.8), 46], 8));
    yield* S.wait(1.6); yield* S.line('The levers are down by your knees! You have to let go to shift!', 3.4); yield* S.line('I know!', 1.1); go = 0.45; S.title('Seven Owners'); yield* S.wait(3.4); S.title(''); yield* S.fade(1, 0.9);
  }

  // ---- Main Street to Hartwell Bridge, and the first scratch. ----
  function* first() {
    set('shop', [], 10.6); let was = b.shifts; const talk = along([[0.3, 'Ten speeds.'], [0.62, 'Ten!']]);
    S.dark = 1; S.par(S.fade(0, 0.7));
    yield* D.rideTo({ way: D.spread(P.first.route), name: 'Hartwell Bridge', lesson: { after: 2.5, words: () => input.using === 'touch' ? S.btn('stick', 'It shifts by itself. Steer') : S.btn('up', 'Let go with one hand and shift'), done: () => input.using === 'touch' ? Math.hypot(b.vx, b.vz) > 6 : auto ? !b.auto : b.shifts !== was }, during: (dt, i, k) => talk(k / 90) });
    yield* S.fade(1, 0.5); S.wide(true);
    // It is only leaned there a moment.
    const p = P.rail, side = 2.55, at = V(p.x + side, 0, p.z), g = lean(at, 0, -0.13), jo = D.folk(JO, p.x + 1.2, p.z + 2.2, Math.PI / 2 + 0.4); jo.want.look = [p.x + 9, height(p.x, p.z) + 0.6, p.z + 4];
    const y = g.position.y, cam = [V(p.x - 1.3, y + 1.25, p.z - 2.6), V(p.x + side - 0.3, y + 0.75, p.z + 0.5), 48]; S.look(...cam); yield* S.fade(0, 0.7);
    yield* S.wait(1.6); yield* S.line('You could go anywhere on this.', 2.2); yield* S.wait(0.5);
    // Down it goes, along the rail, as slowly as they do.
    let hit = false; for (let t = 0; t < 1.7;) { t += yield; const k = clamp(t / 1.5, 0, 1) ** 2.2; g.rotation.set(0, 0.16 * k, -0.13 - 0.98 * k); g.position.set(at.x - 0.62 * k, y + 0.02 * k, p.z + 0.12 * k); if (t < 1.4 && Math.random() < 0.5) sound.tone({ type: 'sawtooth', freq: 900 + 900 * Math.random(), to: 500, len: 0.06, vol: 0.012 + 0.02 * k, noise: 1 }); if (k >= 1 && !hit) { hit = true; sound.land(0.7); sound.stone(); jo.want.face = Math.PI + 0.5; jo.want.look = [at.x - 0.6, y + 0.4, p.z]; } }
    yield* S.wait(0.7); S.look(V(p.x + 0.5, y + 1.25, p.z - 0.4), V(p.x + 1.2, y + 1.42, p.z + 2.2), 34); yield* S.line('No.', 0.9); yield* S.line('No, no, no, no.', 1.7);
    yield* S.fade(1, 0.35); S.wide(false); jo.leave(); D.dress(BIKES.shop, { who: JO, mark: q => mark(q, ['rail']) });
    const g2 = lean(at, 0, -0.13), s = g2.localToWorld(V(0.015, 0.782, 0.02)), E = D.eyes({ x: s.x - 0.8, z: s.z - 0.12, face: D.toward(s.x - 0.8, s.z - 0.12, s.x, s.z), h: 1.24, pitch: -0.5, turn: [0.3, 0.2], fov: 42 }), arm = hand(); eyes(E, 0.5);
    yield* S.fade(0, 0.5); yield* S.wait(0.8);
    yield* S.hold('Rub it out', 2.2, k => { const o = 0.045 * Math.sin(k * 26), q = s.clone().add(V(-0.012, 0.012, 0.04 + o)); arm.point(q, E.p(0.36, -0.42, 0.1)); if (Math.random() < 0.08) sound.tone({ type: 'triangle', freq: 1300, to: 1100, len: 0.05, vol: 0.012, noise: 1 }); });
    arm.hide(); yield* S.wait(0.7); yield* S.line('Twenty minutes.', 1.6); yield* S.line('I’ve had it twenty minutes.', 2.2); yield* S.fade(1, 0.8); quiet();
  }

  // ---- Over the bridge, Teddy, with everything she asked for and more. ----
  function* pack() {
    set('jo', ['rail'], 11.3); const p = P.pack, bike = off(p, 1.3, 0.1), g = lean(bike, p.face - Math.PI / 2, 0.02);
    // Propped on the wagon behind it, bag toward her left hand.
    const w = S.add(T.wagon()), wp = off(p, 2.15, -0.35); w.position.copy(wp); w.rotation.y = p.face - Math.PI / 2 + 0.25;
    const ted = D.folk(TEDDY, off(p, 1.95, -1.35).x, off(p, 1.95, -1.35).z, p.face + Math.PI + 0.35), E = D.eyes({ ...p, face: p.face - 0.2, h: 1.46, pitch: -0.3, turn: [0.9, 0.5] }), arm = hand(); eyes(E); ted.see(E.at);
    const bag = g.localToWorld(V(0, 0.86, -0.42)), rest = [[T.bedroll, 0], [T.jam, 1], [T.book, 2], [T.chart, 3], [T.trophy, 4], [T.beans, 5]].map(([f, i]) => { const o = S.add(f()); o.position.copy(wp).add(V(0.12 * (i % 2 ? 1 : -1), 0.26, -0.3 + 0.13 * i)); return o; }), frog = S.add(T.frog()); frog.visible = false;
    const tote = V(0, 0, 0), grab = o => { o.visible = true; ted.want.hands = [[0.1, 1.06, 0.42], [-0.1, 1.06, 0.42]]; ted.tick = () => { ted.hand(0, tote); const q = ted.g.localToWorld(V(0, 0, 0.44)); o.position.set(q.x, tote.y + 0.02, q.z); o.rotation.y = ted.want.face; }; };
    const drop = o => { ted.tick = null; ted.want.hands = null; o.visible = false; };
    // Out of his hands, across, into the bag.
    const stow = function* (o, { up = 0.05, r = 0.036, keep = true } = {}) {
      ted.tick = null; ted.want.hands = null; const from = o.position.clone(), to = keep ? bag.clone() : wp.clone().add(V(0, 0.34, 0.1));
      for (let t = 0; t < 1.05;) { t += yield; const k = smooth(t / 1.05), q = from.clone().lerp(to, k); q.y += 0.12 * Math.sin(k * Math.PI); o.position.copy(q); arm.grip(q.clone().add(V(0, up, 0)), E.p(0.4, -0.5, 0.04), V(0, 1, 0), r, 0.6); }
      if (keep) o.visible = false; sound.footstep('leaves'); for (let t = 0; t < 0.3;) { t += yield; arm.grip(to.clone().add(V(0, up, 0)).lerp(E.p(0.3, -0.8, 0.25), smooth(t / 0.3)), E.p(0.42, -0.7, 0.02), V(0, 1, 0), r, 0.4); } arm.hide();
    };
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.line('I brought everything on the list.', 2.2); yield* S.line('And some other things.', 1.7);
    grab(rest[0]); yield* S.wait(0.5); yield* S.press('Sleeping bag'); yield* stow(rest[0], { up: 0.075, r: 0.07 });
    grab(rest[1]); yield* S.line('Grandma sent more jam.', 1.8); yield* S.press('Jam'); yield* stow(rest[1]);
    grab(rest[3]); yield* S.line('Map. I drew the lake on it for you.', 2.2); yield* S.press('Map'); yield* stow(rest[3], { up: 0.01, r: 0.03 });
    // There is room for one of the other things. Whichever it is, she has it with her at the lake (camp).
    yield* S.line('There’s room for one more thing.', 1.9); [rest[4], rest[2], rest[5]].forEach((o, i) => { o.position.copy(off(p, 1.38, -0.82 - 0.24 * i)); o.rotation.y = p.face + Math.PI + 0.3 * (i - 1); o.visible = true; }); ted.see(rest[2].position); const SPARE = [['book', rest[2], 'The dictionary', 'It’s got all the words.', 0.05, 0.05], ['trophy', rest[4], 'Dad’s bowling trophy', 'Don’t tell Dad.', 0.1, 0.03], ['beans', rest[5], 'Beans', 'They’re beans.', 0.06, 0.036]];
    const [id, o, , why, up, r] = SPARE[yield* handy(D).choose(E, arm, SPARE.map(([, q, words, , h]) => ({ at: q.position.clone().add(V(0, h, 0)), words })), { start: 1 })]; note('packed', id); E.still = false; ted.see(E.at); S.par(S.line(why, 1.7)); yield* stow(o, { up, r }); yield* S.wait(0.8);
    grab(frog); sound.frog('green', 0, 1); yield* S.wait(0.7); yield* S.line('He wants to see the lake.', 2); yield* S.press('Put him back'); drop(frog); ted.want.face -= 0.9; ted.see(null); yield* S.wait(0.8); yield* S.line('Okay.', 1.1);
    ted.want.face += 0.9; ted.see(E.at); yield* S.wait(0.6); yield* S.line('Race you to the last mailbox. I’m not allowed past it.', 3); yield* S.fade(1, 0.6); quiet();
  }

  // ---- South Road: as far as he is allowed. ----
  function* race() {
    set('jo', ['rail'], 12.2); const way = D.clear(D.spread(P.race.route)), box = S.add(T.mailbox('PELLETIER')), m = P.mailbox; box.position.set(m.x, height(m.x, m.z), m.z); box.rotation.y = Math.PI / 2 + 0.1;
    const lane = way.map((q, i) => { const a = way[Math.max(0, i - 1)], c = way[Math.min(way.length - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [q[0] + (c[1] - a[1]) / d * 1.15, q[1] - (c[0] - a[0]) / d * 1.15]; });
    const ted = D.cyclist(TEDDY, KIDS), seat = solid([[B(0.15, 0.05, 0.5), 0xd9a62a, 0, 0.99, -0.36, 0.12], [C(0.009, 0.009, 0.62, 8), 0xc9ccd0, 0.09, 1.02, -0.6, -0.1], [C(0.009, 0.009, 0.62, 8), 0xc9ccd0, -0.09, 1.02, -0.6, -0.1], [C(0.009, 0.009, 0.18, 8).rotateZ(Math.PI / 2), 0xc9ccd0, 0, 1.33, -0.63], [B(0.004, 0.13, 0.2), 0xe0562a, 0.09, 1.6, -0.73], [C(0.003, 0.003, 0.7, 6), 0xf0ead8, 0.09, 1.36, -0.63]]); ted.g.add(seat); ted.g.scale.setScalar(0.84);
    ted.go(lane, { v: 0.1, at: 5 }); S.dark = 1; S.par(S.fade(0, 0.6));
    let near = 0, won = null, t = 0, go = false; const at = () => ted.s / Math.max(1, ted.len), mine = k => k / way.length, shout = along([[0.12, 'It’s not fair, you’ve got ten!'], [0.4, 'I’ve got a flag!'], [0.66, 'Slow down!'], [0.8, 'Don’t slow down!']]);
    S.par((function* () { yield* S.wait(0.8); S.say('Ready, set,', 0.9); yield* S.wait(1); S.say('go!', 0.8); sound.bell(); go = true; })());
    // He stays with her, a little ahead or a little behind, and the last stretch is anybody's.
    yield* D.rideTo({ way, name: 'The last mailbox', stop: false, within: 9, during: (dt, i, k) => { t += dt; const d = (mine(k) - at()) * ted.len * 0.8, v = Math.hypot(b.vx, b.vz); ted.top = go ? clamp(v + d * 0.28 + 0.7 * Math.sin(t * 0.55), 2.2, 9.5) : 0.1; near = d; shout(mine(k)); } });
    won = near > -1; const end = way.at(-1), h = D.toward(...way.at(-6), ...end);
    yield* S.fade(1, 0.4); quiet(); ted.line = null; ted.g.visible = false;
    // The mailbox. He holds on to it.
    const boy = D.folk(TEDDY, m.x + 0.55, m.z + 0.35, 0.5, { rest: 2 }), jo = V(m.x + 1.2, 0, m.z + 2.7); lean(V(jo.x + 0.5, 0, jo.z + 0.1), h, 0.02); D.place(jo.x, jo.z, h); D.show('ride'); D.pose(false, 0.4); for (let i = 0; i < 20; i++) D.ride(0.05, { still: true }); D.hush();
    boy.see(V(b.x, b.y + 1.5, b.z)); boy.want.face = D.toward(boy.want.x, boy.want.z, b.x, b.z); S.wide(true); const y = b.y; S.look(V(m.x - 2.6, y + 1.35, m.z + 4.6), V(m.x + 0.8, y + 0.95, m.z + 1.2), 44); yield* S.fade(0, 0.6);
    yield* S.line(won ? 'I let you.' : 'I won.', 1.5); yield* S.line(won ? 'I know you did.' : 'You did. You won.', 1.7); yield* S.wait(0.5);
    yield* S.line('Write me a letter.', 1.6); yield* S.line('I’m back on Sunday, Teddy.', 1.9); boy.do('shrug'); yield* S.line('Write it anyway.', 1.6);
    const v = Math.sin(h), c = Math.cos(h); let q = 0; S.par((function* () { for (;;) { const dt = yield; q += dt; D.ride(dt, { change: i => { i.pedal = q > 0.4 ? 0.7 : 0; i.steer = 0; i.front = i.rear = 0; } }); boy.want.look = [b.x, b.y + 1.4, b.z]; } })()); boy.do('wave');
    yield* S.shot([V(m.x - 2.6, y + 1.35, m.z + 4.6), V(m.x + 0.8, y + 0.95, m.z + 1.2), 44], [V(m.x - v * 2.4 - c * 0.3, y + 1.55, m.z - c * 2.4 + 1.4), V(m.x + v * 14, y + 0.9, m.z + c * 14 + 2), 46], 4.5); yield* S.fade(1, 0.8);
  }

  // ---- The rain catches her a hundred yards short of Notch Bridge. ----
  function* rain() {
    set('jo', ['rail'], 14.6, 'grey', 9); const talk = along([[0.16, 'No.'], [0.3, 'Not yet. Not yet.'], [0.62, 'Bridge. Bridge, bridge, bridge.']]), way = D.spread(P.rain.route); let wet = false;
    S.dark = 1; S.par(S.fade(0, 0.7)); S.par((function* () { yield* S.wait(1.6); sound.thunder(1.2, 0.35); })());
    yield* D.rideTo({ way, name: 'Notch Bridge', within: 5, during: (dt, i, k) => { talk(k / way.length); if (!wet && k / way.length > 0.2) { wet = true; D.sky('shower', { wind: 13, ease: true }); } } });
    yield* S.fade(1, 0.5); D.sky('shower', { wind: 10 }); D.near(false);
    // In out of it. There is somebody else at the dark end, sat on a crate, and a cape is all there is to see of them.
    const p = P.notch, my = off(p, -1.2, -1.2), who = off(p, 4.6, 2.0), crate = S.add(solid([[B(0.5, 0.45, 0.4), 0x4a3a2b, 0, 0.225, 0]])), sheet = S.add(T.covered()), sp = off(p, 6.6, 2.3); crate.position.copy(who); crate.rotation.y = p.face; sheet.position.copy(sp); sheet.rotation.set(0, p.face + 0.05, 0.12);
    lean(off(p, 0.9, -2.45), p.face, -0.12); const near = off(p, 3.3, 0.5), E = D.eyes({ x: my.x, z: my.z, face: D.toward(my.x, my.z, who.x, who.z), h: 1.5, pitch: -0.12, turn: [1.1, 0.4], fov: 50 }), arm = hand();
    const old = D.folk(STRANGER, who.x, who.z, p.face - Math.PI / 2 - 0.35, { sit: 1, seat: 0.45 }), away = off(p, 14, -1, 0.9); old.g.add(T.cape()); old.want.look = [away.x, away.y, away.z]; eyes(E);
    yield* S.fade(0, 1); yield* S.wait(1.8); yield* S.line('Plenty of dry in here.', 2); yield* S.wait(0.6); yield* S.line('I’m not stopping. I’m only waiting.', 2.3); yield* S.line('That’s what I said.', 1.8); yield* S.wait(1.2);
    // Over to them with half of it.
    yield* S.press('Give them half'); const box = sandwich(), half = S.add(box.root), a0 = E.at.clone(), a1 = near.clone().setY(near.y + 1.42), y0 = E.yaw, y1 = D.toward(near.x, near.z, who.x, who.z), p0 = E.pitch; let give = 0, held = true;
    S.par((function* () { let t = 0; while (held) { t += yield; const q = E.p(0.26, -0.75, 0.34).lerp(E.p(0.17, -0.25, 0.5), smooth(t / 0.7)).lerp(E.p(0.05, -0.2, 0.74), smooth(give)); half.position.copy(q); half.rotation.set(0.1, E.yaw + 0.6, 0); arm.grip(q.clone().addScaledVector(E.r, 0.06), E.p(0.42, -0.5, 0.05), E.r.clone().multiplyScalar(-1).addScaledVector(E.f, 0.5), 0.012, 0.7); } arm.hide(); })());
    for (let t = 0, n = 0; t < 2.6;) { t += yield; const k = smooth(t / 2.6); E.at.lerpVectors(a0, a1, k); E.at.y += 0.022 * Math.sin(t * 9) * Math.sin(k * Math.PI); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, -0.27, k); if (t > n) { n += 0.52; sound.footstep('wood'); } }
    S.par((function* () { for (let t = 0; t < 0.7;) { t += yield; give = t / 0.7; } })()); yield* S.wait(0.35); const to = E.p(0.05, -0.2, 0.74); old.do('take', [to.x, to.y, to.z]); yield* S.wait(0.7); box.halves[0].visible = false; yield* S.wait(0.9); held = false; half.visible = false;
    yield* S.wait(0.4); yield* S.line('What’s in it?', 1.4); yield* S.line('Jam and cheese. I packed it myself.', 2.3); yield* S.wait(1.1); yield* S.line('Jam and cheese. I’d forgotten that.', 2.6);
    old.want.look = [D.bare.position.x, D.bare.position.y + 0.7, D.bare.position.z];
    yield* S.wait(1.2); yield* S.line('That’s a fine green.', 1.8); yield* S.line('It’s got a scratch already.', 2); yield* S.line('Good. Now you can stop waiting for it.', 2.6); yield* S.wait(1.4);
    yield* S.press('Look at the other bike'); const f0 = E.yaw, f1 = D.toward(E.at.x, E.at.z, sp.x, sp.z); for (let t = 0; t < 0.9;) { t += yield; E.yaw = lerp(f0, f1, smooth(t / 0.9)); }
    yield* S.line('What happened to yours?', 2); yield* S.wait(1.8); for (let t = 0; t < 0.8;) { t += yield; E.yaw = lerp(f1, f0, smooth(t / 0.8)); } yield* S.line('How long have you got?', 2.2); yield* S.wait(0.8);
    // And it stops, the way it does in June.
    D.sky('broken', { wind: 5, ease: true }); yield* S.wait(2.6); yield* S.line('It’s letting up.', 1.6); yield* S.line('I’m Jo, by the way.', 1.9); yield* S.line('So am I.', 2); yield* S.wait(1); yield* S.line('It does that. Go on. You’ll want the light for the hill.', 3.2); yield* S.wait(0.6);
    yield* S.press('Go'); yield* S.fade(1, 1); quiet();
  }

  // ---- Notch Road, the last of it, in the lowest gear there is. ----
  function* climb() {
    set('jo', ['rail'], 17.2, 'broken', 3); const way = D.spread(P.climb.route);
    let high = false; const talk = along([[0.1, 'This is fine.'], [0.3, 'This is fine.'], [0.5, 'Who put this here?'], [0.68, 'To that tree. Then I’ll stop.'], [0.8, 'To that tree.'], [0.93, 'Oh.']]);
    S.dark = 1; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'Lakeview', lesson: { after: 2, words: () => input.using === 'touch' ? S.btn('pedal', 'Pedal') : S.btn('down', 'Shift down, and down again'), done: () => input.using === 'touch' ? Math.hypot(b.vx, b.vz) > 2 : b.cog <= 1 },
      during: (dt, i, k) => { if (!high) { high = true; if (input.using !== 'touch') { b.auto = false; b.cog = 3; } } talk(k / way.length); } });   // she comes to the foot of it in too hard a gear
    yield* S.fade(1, 0.8); D.show('none');
  }

  // ---- The shore at Lakeview. A radio, and whatever is out there to be heard on it. ----
  function* camp() {
    const p = P.camp; set('jo', ['rail'], 19.35, 'clear', 0); let t = 0, dial = 0.12, hour = 19.35, locked = 0, on = 0, warm = 0;
    const tent = S.add(T.tent()), tp = off(p, -0.4, 4.6); tent.position.copy(tp); tent.rotation.y = p.face - 0.5; lean(off(p, 2.7, 2.5), p.face + 0.5, 0.05); D.bare.rotation.z = 0.06;
    const E = D.eyes({ ...p, h: 0.78, pitch: -0.1, turn: [1.3, 0.7], fov: 56 }), arm = hand(), rad = S.add(T.radio()), rp = off(p, 0.72, -0.02), stone = S.add(solid([[new THREE.DodecahedronGeometry(0.26, 0).scale(1.2, 0.62, 0.9), 0x86847c, 0, 0.12, 0]])); stone.position.copy(rp); rad.position.copy(rp).add(V(0, 0.28, 0)); rad.rotation.y = p.face + Math.PI; rad.scale.setScalar(1.15);
    const lamp = new THREE.PointLight(0xffc27a, 0.5, 4, 1.8); lamp.position.copy(off(p, 0.45, 0.25, 0.55)); S.add(lamp);
    // Fireflies: one mesh of points, each going its own slow way and lighting when it likes.
    const n = 90, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), fly = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 3 + (i * 7.3) % 17, q = off(p, 4 + r * Math.cos(a) * 0.9, r * Math.sin(a)); return { x: q.x, y: q.y + 0.3 + (i * 0.37) % 1.7, z: q.z, a: i * 1.7, w: 2.2 + (i * 0.61) % 2.6 }; }), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const flies = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.13, map: T.dot(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); flies.frustumCulled = false; S.add(flies);
    // The song: Claude's own, eight slow bars, far off and never quite clear.
    const SONG = [[0, 392], [1, 440], [2, 523], [3.5, 494], [4, 440], [6, 392], [7, 330], [8, 349], [9, 392], [10, 440], [11.5, 392], [12, 330], [14, 294], [15, 330], [16, 392], [17, 440], [18, 523], [19.5, 587], [20, 659], [22, 587], [23, 523], [24, 494], [25, 440], [26, 392], [27.5, 440], [28, 392], [30, 262]], BEAT = 0.62;
    let song = -1, note = 0, hiss = 0; const got = () => Math.max(0, 1 - Math.abs(dial - 0.71) / 0.08);
    S.par((function* () { for (;;) { const dt = yield; t += dt; E.aim(dt, warm ? 0.6 : 0); E.see();
      for (let i = 0; i < n; i++) { const f = fly[i], u = Math.max(0, Math.sin(t * 6.28 / f.w + f.a)) ** 8 * on; pos.set([f.x + 0.5 * Math.sin(t * 0.31 + f.a), f.y + 0.25 * Math.sin(t * 0.43 + f.a * 2), f.z + 0.5 * Math.cos(t * 0.27 + f.a)], i * 3); col.set([0.95 * u, 1 * u, 0.32 * u], i * 3); } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      rad.dial(dial); tent.lit(0.06 * on);
      const k = got(); if ((hiss -= dt) < 0 && on) { hiss = 0.09; sound.tone({ type: 'sawtooth', freq: 1900 + 900 * Math.random(), to: 1500, len: 0.13, vol: 0.011 * (1.05 - 0.86 * k) * (warm ? 0.7 : 1), noise: 1 }); }
      if (k > 0.05) { song = song < 0 ? 0 : song + dt / BEAT; while (note < SONG.length && SONG[note][0] <= song) { const q = SONG[note++][1]; sound.tone({ type: 'triangle', freq: q, to: q, len: 0.75, vol: 0.05 * k }); sound.tone({ type: 'sine', freq: q / 2, to: q / 2, len: 0.9, vol: 0.03 * k }); } if (song > 33) { song = 0; note = 0; } } } })());
    clock(hour); S.dark = 1; on = 1; S.par(S.fade(0, 1.6)); S.par((function* () { while (hour < 20.1) { hour += (yield) * 0.022; clock(hour); } })());
    yield* S.wait(2.4); yield* S.line('Forty-one miles.', 1.7); yield* S.wait(0.6);
    // What she picked off the wagon.
    { const [o, ...said] = { book: [T.book(), '“Loon. A diving bird. Also, a fool.”', 'That’s both of us.'], trophy: [T.trophy(), '“Second place, 1961.”', 'He told us first.'], beans: [T.beans(), 'Beans.', 'And no opener. Thank you, Teddy.'] }[noted('packed')] ?? []; if (o) { S.add(o); o.position.copy(off(p, 0.66, 0.46, 0.02)); o.rotation.y = p.face + Math.PI + 0.35; const y = E.yaw, q = E.pitch, f = E.fov, to = o.position.clone().add(V(0, 0.08, 0)), y1 = D.toward(p.x, p.z, to.x, to.z), p1 = Math.atan2(to.y - E.at.y, Math.hypot(to.x - p.x, to.z - p.z)), turn = function* (a, b1, c, d, e, g) { for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.3); E.yaw = lerp(a, a + D.wrap(b1 - a), smooth(k)); E.pitch = lerp(c, d, smooth(k)); E.fov = lerp(e, g, smooth(k)); } }; yield* turn(y, y1, q, p1, f, 40); for (const w of said) { yield* S.line(w, 1 + w.length * 0.045); yield* S.wait(0.3); } yield* turn(y1, y, p1, q, 40, f); } }
    E.yaw = D.toward(p.x, p.z, rp.x, rp.z); E.pitch = -0.42;
    S.hint(S.btn('stick', 'Turn the dial')); let best = 0, dull = 0;
    while (locked < 0.9) { const dt = yield; dial = clamp(dial + clamp(input.stick.x + input.look.x + D.drag.x * 0.05, -1, 1) * dt * 0.16 * (1 - 0.72 * got()), 0, 1); dull += dt; if (dull > 25) dial = lerp(dial, 0.71, dt * 0.5); const k = got(); locked = k > 0.45 ? locked + dt : Math.max(0, locked - dt); best = Math.max(best, k); E.yaw = D.toward(p.x, p.z, rp.x, rp.z); E.pitch = -0.42; E.fov = lerp(E.fov, 38, Math.min(1, dt * 2)); const kn = rad.localToWorld(rad.knob.clone()); arm.grip(kn.add(V(0, 0.006, 0)), E.p(0.42, -0.42, 0.02), E.f.clone().multiplyScalar(-1).addScaledVector(E.r, 0.5), 0.012, 0.78, (dial - 0.5) * 1.1); }
    S.hint(); warm = 1; arm.hide(); yield* S.wait(0.6); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 0.5); E.pitch = lerp(-0.42, 0.06, smooth(k)); E.fov = lerp(38, 60, smooth(k)); dial = lerp(dial, 0.71, k); }
    yield* S.wait(2); yield* S.line('Where are you?', 1.8); yield* S.wait(4);
    // Seen from up the shore: how small it all is, and lit.
    yield* S.fade(1, 0.9); arm.hide(); warm = 1; D.near(false); const jo = D.folk(JO, p.x, p.z, p.face, { sit: 'knees' }); jo.want.look = [off(p, 20, 0).x, height(p.x, p.z) + 4, off(p, 20, 0).z]; E.see = () => {}; clock(20.1);
    const a = off(p, -6.5, -2.6, 1.7), c = off(p, 2.2, 1.4, 0.5); S.wide(true); S.par(S.fade(0, 1)); yield* S.shot([a, c, 44], [off(p, -10.5, -4.4, 3.4), off(p, 6, 1.2, 2.2), 48], 9); yield* S.fade(1, 1.6);
  }

  // ---- What goes up. ----
  function* down() {
    set('jo', ['rail'], 9.4, 'fair', 3); const way = D.sawn(D.spread(P.down.route)), talk = along([[0.1, 'Left it is.'], [0.3, 'Ha!'], [0.44, 'HA!'], [0.7, 'I am never going home.'], [0.9, 'What was that?']]); let q = 0;
    S.dark = 1; S.par(S.fade(0, 0.7));
    yield* D.rideTo({ way, name: 'The lake', stop: false, within: 12, during: (dt, i, k) => { talk(k / way.length); if (k / way.length > 0.86 && !q) { q = 1; sound.frog('green', 0.2, 1); } } });
    yield* S.fade(1, 0.6);
  }

  // ---- Mirror Lake. It is hot, and there is a dock, and no reason in the world to brake. ----
  function* dock() {
    set('jo', ['rail'], 13.2, 'fair', 2); const p = P.dock, w = D.world.WATERS[D.world.waterAt(...[off(p, 14, 0)].map(q => [q.x, q.z])[0])]?.y ?? height(p.x, p.z) - 0.4, land = height(p.x, p.z), top = Math.max(land + 0.03, w + 0.45), planks = S.add(T.dock(p.len)); planks.position.set(p.x, top, p.z); planks.rotation.y = p.face;
    const way = D.sawn(D.spread(P.lake.route)), talk = along([[0.25, 'It’s so hot.'], [0.62, 'There’s a dock.'], [0.8, 'Jo. No.'], [0.9, 'Jo, yes.']]);
    S.dark = 1; S.par(S.fade(0, 0.7)); yield* D.rideTo({ way, name: 'The dock', stop: false, within: 4, until: () => b.z < p.z + 1.5 && Math.abs(b.x - p.x) < 25, during: (dt, i, k) => talk(k / way.length) });
    // Along it and off the end. The story has the bike from here: the planks are its own.
    const s = Math.sin(p.face), c = Math.cos(p.face), fast = Math.max(6.2, Math.hypot(b.vx, b.vz)), side = off(p, p.len + 1.5, 7.2), end = V(p.x + s * p.len, top, p.z + c * p.len); S.wide(true); let d = -1.5, y = top, vy = 0, air = false, slow = 1, spin = 0;
    side.y = w + 0.75; Object.assign(b, { heading: p.face, lean: 0, steer: 0, foot: 0 }); D.show('ride');
    S.look(side, V(p.x + s * 9, top + 0.7, p.z + c * 9), 52);
    for (; y > w - 0.75;) { const dt = yield; slow += ((air ? 0.34 : 1) - slow) * Math.min(1, dt * 7); const h = dt * slow; d += fast * h; const was = d - fast * h; if (d > p.len && !air) { air = true; vy = 2.1; } if (air) { vy -= 9.81 * h; y += vy * h; } else { y = d < 0 ? Math.max(land, top - 0.02) : top; if (Math.floor(d / 0.24) !== Math.floor(was / 0.24)) sound.tone({ type: 'triangle', freq: 150 + 40 * Math.random(), to: 90, len: 0.04, vol: 0.05 }); }
      Object.assign(b, { x: p.x + s * d, z: p.z + c * d, y, vx: s * fast, vz: c * fast, grounded: !air, wheelie: air ? clamp(-0.03 - 0.055 * (d - p.len), -0.42, 0) : 0, stand: 1 }); D.pose(!air, h);
      S.look(side, V(p.x + s * Math.min(d, p.len + 2.6), Math.max(w + 0.3, y + 0.75), p.z + c * Math.min(d, p.len + 2.6)), 52 - 6 * (air ? 1 : 0)); }
    // In.
    const x = b.x, z = b.z; D.show('none'); D.hush(); sound.splash(); sound.dip(0, 1, 1); sound.tone({ type: 'sine', freq: 130, to: 50, len: 0.5, vol: 0.2 });
    const drops = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.04 * ((i * 0.37) % 1), 6, 4), new THREE.MeshBasicMaterial({ color: 0xe8f4f6 })), a = i * 2.4, v = 0.8 + (i * 0.53) % 2.2; m.position.set(x, w, z); m.v = [Math.cos(a) * v, 2.4 + (i * 0.71) % 3.8, Math.sin(a) * v]; S.add(m); return m; });
    const rings = [0, 0.35, 0.75].map(at => { const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe4f1f3, transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, w + 0.03, z); m.at = at; S.add(m); return m; });
    let u = 0; S.par((function* () { for (;;) { const dt = yield; u += dt; for (const m of drops) { m.v[1] -= 9.81 * dt; m.position.x += m.v[0] * dt; m.position.y += m.v[1] * dt; m.position.z += m.v[2] * dt; m.visible = m.position.y > w; } for (const r of rings) { const k = Math.max(0, u - r.at); r.scale.setScalar(0.3 + 1.5 * k); r.material.opacity = k > 0 ? 0.6 * Math.exp(-k * 0.9) : 0; } } })());
    yield* S.wait(2.6);
    // Up she comes, and the back wheel, still turning.
    const jo = D.folk(JO, x + 0.9, z + 0.3, Math.PI / 2 + 0.2); jo.y = w - 2.2; jo.see(side); const g = D.bare; D.show('stand'); g.rotation.order = 'YXZ'; g.position.set(x - 0.5, w - 1.5, z - 0.2); g.rotation.set(1.18, p.face + 0.4, 0.12); const wheel = g.userData.rearWheel;
    for (let k = 0; k < 1;) { const dt = yield; k = Math.min(1, k + dt * 0.95); jo.y = w - 2.2 + 0.78 * smooth(k) + 0.03 * Math.sin(k * 9); g.position.y = w - 1.5 + 0.95 * smooth(k); if (wheel) wheel.rotation.x += dt * 7; }
    const bob = S.par((function* () { for (let k = 0; ;) { const dt = yield; k += dt; jo.y = w - 1.42 + 0.03 * Math.sin(k * 2.1); g.position.y = w - 0.55 + 0.025 * Math.sin(k * 1.7); if (wheel) wheel.rotation.x += dt * 7 * Math.exp(-k * 0.35); } })());
    S.look(V(side.x, w + 0.9, side.z), V(x + 0.3, w + 0.25, z), 34); sound.dip(0, 1); yield* S.wait(1.6); yield* S.line('Worth it.', 1.5); yield* S.wait(0.8);
    const frog = S.add(T.frog()), fp = V(0, 0, 0); S.par((function* () { let k = 0; for (;;) { k += yield; g.updateMatrixWorld(true); g.localToWorld(fp.set(0, 0.7, -0.53)); frog.position.lerpVectors(V(x + 0.1, w - 0.1, z + 0.5), fp, smooth(k / 0.35)); frog.position.y += 0.3 * Math.sin(Math.PI * clamp(k / 0.35, 0, 1)); frog.rotation.y = 1.4; frog.scale.setScalar(1.35); } })());
    sound.frog('green', 0, 1); yield* S.wait(1.2); jo.want.look = [fp.x, fp.y, fp.z]; yield* S.wait(1.5); yield* S.line('Teddy.', 1.6); yield* S.wait(1); yield* S.fade(1, 1.2);
  }

  // ---- Dripping, on the end of the dock. A letter, then hers. ----
  function* letter() {
    set('jo', ['rail'], 18.6, 'fair', 0); const p = P.dock, w = D.world.WATERS[D.world.waterAt(off(p, 14, 0).x, off(p, 14, 0).z)]?.y ?? height(p.x, p.z) - 0.4, top = Math.max(height(p.x, p.z) + 0.03, w + 0.45), planks = S.add(T.dock(p.len)), at = V(p.x, 0, p.z - (p.len - 2.2)); planks.position.set(p.x, top, p.z); planks.rotation.y = p.face;
    let strips = null; D.dress(BIKES.jo, { who: JO, mark: g => { mark(g, ['rail']); strips = mark(g, [HOLD]); g.userData.letter = strips; } }); for (const m of strips) m.visible = false;
    // The bike on its bars and saddle, drying.
    b.crank = 2.2; lean(at, Math.PI, 0); const g = D.bare; g.rotation.order = 'YXZ'; g.rotation.set(0, Math.PI / 2, Math.PI); g.position.set(at.x, top + 0.955, at.z); g.updateMatrixWorld(true);
    const E = D.eyes({ x: at.x + 0.1, z: at.z + 1.25, face: Math.PI, h: 0, pitch: -0.62, turn: [0.5, 0.4], fov: 50 }); E.at.y = top + 0.95; const card = S.add(T.paper(0.22, 0.149, { basic: true, bg: '#d9cdb8' })), arm = hand(), pen = S.add(solid([[C(0.0042, 0.0042, 0.17, 8), 0x2a4a8c, 0, 0, 0], [C(0.0042, 0.0008, 0.014, 8), 0xd9b04a, 0, -0.092, 0]]));
    const lines = [], ink = ['Dear Teddy,', 'I got as far as the top. There is a', 'radio station up there from so far', 'away they had different weather.', 'The bike is fine. It has been in', 'the lake. So has your frog.', 'He says he is staying.', 'Love, Jo'], draw = n => { let left = n; card.draw(ink.map((q, i) => { const s = q.slice(0, Math.max(0, Math.floor(left))); left -= q.length; return [s, 60 + (i ? 0 : -10), 88 + i * 68, 47]; })); }; draw(0);
    let writing = 0, pose = true, read = true; const total = ink.join('').length; S.par((function* () { let t = 0; for (;;) { const dt = yield; t += dt; E.aim(dt, 0.4); E.see(); if (!pose) continue; const cp = E.p(-0.03, -0.02, 0.37); card.position.copy(cp); card.quaternion.copy(D.camera.quaternion); let n = writing, row = 0; while (row < ink.length - 1 && n > ink[row].length) n -= ink[row++].length; const q = card.localToWorld(V(-0.095 + 0.0047 * Math.min(n, 36), 0.05 - row * 0.0166, 0.002)); const tip = q.clone().add(V(0, 0.002 * Math.sin(t * 21), 0)), way = E.p(0.05, 0.012, -0.05).sub(E.at).normalize(); pen.visible = !read; if (read) { arm.hide(); continue; } pen.position.copy(tip).addScaledVector(way, 0.099); pen.quaternion.setFromUnitVectors(V(0, 1, 0), way); arm.grip(tip.clone().addScaledVector(way, 0.085), E.p(0.4, -0.42, 0.1), way, 0.006, 0.78); } })());
    S.dark = 1; yield* S.fade(0, 1); yield* S.wait(0.5);
    for (const [upto, words] of [[4, 'Write it'], [7, 'Write the rest'], [8, 'Sign it']]) { const goal = ink.slice(0, upto).join('').length; yield* S.press(words); read = false; while (writing < goal) { const dt = yield; writing = Math.min(goal, writing + dt * 26); draw(writing); if (Math.random() < 0.2) sound.tone({ type: 'triangle', freq: 3000, to: 2400, len: 0.02, vol: 0.006, noise: 1 }); } yield* S.wait(0.4); read = true; yield* S.wait(1.4); }
    writing = total; yield* S.wait(1.6); yield* S.fade(1, 0.6); pose = false; card.visible = false; pen.visible = false; arm.hide();
    // Under the cranks, where nobody would ever look.
    const bb = g.localToWorld(V(0.024, g.userData.L.bb[1] - 0.021, g.userData.L.bb[2])); Object.assign(E, D.eyes({ x: at.x + 0.05, z: at.z + 0.34, face: Math.PI, h: 0, pitch: -1.09, turn: [0.15, 0.15], fov: 30 })); E.at.set(bb.x - 0.03, bb.y + 0.38, bb.z + 0.2); E.pitch = -1.09;
    const peg = S.add(solid([[C(0.0034, 0.0008, 0.18, 7), 0xa9acb0, 0, 0, 0], [new THREE.TorusGeometry(0.011, 0.0034, 7, 14), 0xa9acb0, 0.009, 0.094, 0]])), tip = V(0, 0, 0); let go = 0, done = false; g.updateMatrixWorld(true);
    S.par((function* () { let t = 0; while (!done) { t += yield; const n = Math.min(strips.length - 1, Math.floor(go * strips.length)); strips[n].getWorldPosition(tip); tip.x += 0.0015 * Math.sin(t * 40) * (input.held ? 1 : 0); const way = E.p(0.6, 0.3, -0.55).sub(E.at).normalize(); peg.position.copy(tip).addScaledVector(way, 0.09); peg.quaternion.setFromUnitVectors(V(0, 1, 0), way); arm.grip(tip.clone().addScaledVector(way, 0.12), E.p(0.42, -0.3, 0.02), way, 0.005, 0.8); } })());
    yield* S.fade(0, 0.7); yield* S.wait(0.6);
    yield* S.hold('Scratch it in', 3.4, k => { go = k; strips.forEach((m, i) => { m.visible = i < k * strips.length; }); if (Math.random() < 0.25) sound.tone({ type: 'sawtooth', freq: 2300 + 700 * Math.random(), to: 1500, len: 0.04, vol: 0.008, noise: 1 }); });
    strips.forEach(m => { m.visible = true; }); yield* S.wait(0.5); peg.visible = false; done = true; arm.hide();  yield* S.line('There.', 1.2); sound.dip(0, 1); yield* S.wait(1.2);
    // And the lake, the bike, and nowhere to be.
    yield* S.fade(1, 0.8); E.see = () => {}; quiet(); D.show('stand'); arm.root.removeFromParent(); S.wide(true); clock(19.35); const jo = D.folk(JO, p.x - 0.35, p.z - p.len + 0.25, Math.PI, { sit: 'edge' }); jo.y = top;
    const a = V(p.x + 5.2, top + 1.15, p.z - p.len + 6.4), m = V(p.x - 0.2, top + 0.55, p.z - p.len + 0.8); D.sunset('gold'); S.par(S.fade(0, 1.2)); yield* S.shot([a, m, 42], [V(p.x + 6.6, top + 2.3, p.z - p.len + 9.5), V(p.x - 2, top + 1.6, p.z - p.len - 6), 46], 8); yield* S.fade(1, 1.8); D.sunset();
  }

  // ---- Five years on, a laundromat. ----
  function* card() {
    set('jo', ['rail', 'J'], 11, 'grey', 2); const p = P.gate, o = off(p, -1, 0, 60), g = S.add(new THREE.Group()); g.position.copy(o);   // a wall by itself, high over the street, where nothing else is
    const flat = (w, h, c) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c })), at = (m, x, y, z = 0.004, r = 0) => { m.position.set(x, y, z); m.rotation.z = r; g.add(m); return m; };
    at(flat(9, 6, 0xb9c4b4), 0, 0, -0.02); at(flat(1.5, 1.02, 0x6b4a2c), 0, 0, -0.004); at(flat(1.42, 0.94, 0xb98d5a), 0, 0, 0);
    const note = (words, x, y, r, w = 0.2, h = 0.13, bg = '#f6f1e2', more = {}) => { const m = T.paper(w, h, { px: 640, bg, basic: true, ...more }); m.draw(words.map(([s, dy, px, q]) => [s, 320, dy, px, { align: 'center', ...q }])); at(m, x, y, 0.004, r); const pin = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), new THREE.MeshBasicMaterial({ color: [0xc93227, 0x2f6fa8, 0xe3b23c][Math.abs(Math.round(x * 31)) % 3] })); at(pin, x, y + h / 2 - 0.014, 0.012); m.pin = pin; return m; };
    note([['KITTENS', 170, 120], ['free. please.', 290, 70]], -0.48, 0.25, 0.05); note([['PIANO', 160, 110], ['you move it', 270, 70]], 0.44, 0.24, -0.04, 0.22, 0.14, '#e9e2c4'); note([['ROOMMATE', 150, 96], ['quiet, no drummers', 250, 58], ['(sorry Paul)', 340, 54]], -0.42, -0.2, -0.06); note([['LOST:', 130, 80], ['one glove, left', 230, 70], ['if found keep looking', 330, 54]], 0.47, -0.2, 0.07, 0.2, 0.13, '#dfe6ea');
    const mine = note([['RALEIGH 10 SPEED.', 130, 66], ['GREEN.', 215, 66], ['RIDES GOOD.', 300, 66], ['$60. ask for Jo', 385, 48]], 0.02, 0.02, -0.025, 0.24, 0.16, '#fbf6e6', { lined: 53 });
    let t = 0; S.par((function* () { let n = 0; for (;;) { t += yield; if (t > n) { n += 0.42; sound.tone({ type: 'sine', freq: 62, to: 48, len: 0.3, vol: 0.05 }); sound.tone({ type: 'triangle', freq: 210 + 60 * Math.random(), to: 150, at: 0.12, len: 0.08, vol: 0.012, noise: 1 }); } } })());
    const e = (x, y, z) => V(o.x + x, o.y + y, o.z + z); S.wide(true); S.dark = 1; S.look(e(0.1, 0.05, 2), e(0, 0, 0), 40); S.title('1979'); yield* S.fade(0, 1.4); S.par((function* () { yield* S.wait(1.5); S.title(''); })());
    yield* S.shot([e(0.1, 0.05, 2), e(0, 0, 0), 40], [e(0.03, 0.02, 0.62), e(0.02, 0.02, 0), 34], 7.5); yield* S.wait(2.6);
    // Somebody takes it down.
    const arm = createArm(scene, { s: -1, sleeve: 0x3c4a66 }); S.add(arm.root); arm.root.traverse(q => { q.frustumCulled = false; }); const c0 = V(0, 0, 0).copy(mine.position);
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.5); arm.grip(e(lerp(0.55, 0.13, smooth(k)), lerp(-0.4, -0.02, smooth(k)), 0.03), e(0.52, -0.42, 0.36), V(-0.5, 1, 0), 0.008, 0.7); }
    yield* S.wait(0.5); mine.pin.visible = false; sound.click(); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.3); const q = smooth(k); mine.position.set(c0.x + 0.42 * q, c0.y - 0.42 * q, c0.z + 0.03 + 0.12 * q); mine.rotation.z = -0.025 - 0.3 * q; arm.grip(e(0.13 + 0.42 * q, -0.02 - 0.42 * q, 0.035 + 0.12 * q), e(0.6 + 0.3 * q, -0.5 - 0.4 * q, 0.38), V(-0.5, 1, 0), 0.008, 0.7); }
    arm.hide(); yield* S.wait(2); yield* S.fade(1, 1.8);
  }
  return [{ id: 'window', run: window }, { id: 'first', run: first }, { id: 'pack', run: pack }, { id: 'race', run: race }, { id: 'rain', run: rain }, { id: 'climb', run: climb }, { id: 'camp', run: camp }, { id: 'down', run: down }, { id: 'dock', run: dock }, { id: 'letter', run: letter }, { id: 'card', run: card }];
}
