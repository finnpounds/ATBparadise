// Chapter four of Seven Owners: Tess, fifteen, 1999, Fells Island. Her father's ten-speed gets wheels it was never sold with and learns that it can leave the road. She wins
// nothing and everybody knows her for it. Finn gave the pitch (one bike, an owner a chapter); who she is, what happens and every word is Claude's (docs/owners.md).
// The bike comes out of it with 700c wheels, thumb shifters, a T under the cranks, and gone.
import * as THREE from 'three';
import { kit, BIKES } from './bike.js';
import { mark, marksOf } from './marks.js';
import { scenes } from './scenes.js';
import { coat } from './coat.js';
import * as T from './things.js';
import * as F from './tessThings.js';
import { LEN as LENS } from './len.js';
import { shed } from './tessShed.js';
import { solid, B, C } from '../second/props.js';

const wear = (k, l) => ({ kit: kit(k), look: { skin: 1, hair: 'ponytail', hairColor: 'brown', beard: 'none', height: 166, ...l } });
const TESS = wear({ head: 'bell-visor', top: 'flannel-red', bottoms: 'jorts-knee', socks: 'crew-white', shoes: 'vans-old-skool' }), BARE = { ...TESS, kit: { ...TESS.kit, head: 'none' } };
const LEN = LENS(1999);
// The ones who ride there. Kev talks, Maya rides, Dougie is small.
const KEV = wear({ head: 'modern-helmet', top: 'wool-jersey', bottoms: 'lycra', socks: 'crew-white', shoes: 'vans-old-skool', hands: 'fingerless', eyes: 'gas-station' }, { skin: 0, hair: 'short', hairColor: 'blond', height: 174 });
const MAYA = wear({ head: 'trucker', top: 'tee-faded-black', bottoms: 'g-shorts-olive', socks: 'crew-black', shoes: 'vans-old-skool' }, { skin: 4, hair: 'long', hairColor: 'black', height: 169 });
const DOUG = wear({ head: 'pro-tec', over: 'hoodie-grey', top: 'tee-sky', bottoms: 'cargo', socks: 'crew-white', shoes: 'chucks-black' }, { skin: 1, hair: 'shaggy', hairColor: 'red', height: 147 });
const XT = { drivetrain: 'shimano-xt-m739', brakes: 'shimano-xt-m739-v', levers: 'shimano-xtr-m950-levers', bars: 'answer-hyperlite', grips: 'oury-black', saddle: 'selle-italia-flite', cargo: 'none', paint: 'factory' };
const RIDES = { kev: { ...XT, frame: 'gt-zaskar-93', tyres: 'panaracer-fire-xc', pedals: 'time-atac' }, maya: { ...XT, frame: 'bridgestone-mb0-91', tyres: 'panaracer-smoke', brakes: 'shimano-xt-m732-canti', levers: 'shimano-xt-m732-levers', pedals: 'suntour-xc-ii' }, doug: { ...XT, frame: 'trek-830-antelope-93', tyres: 'panaracer-dart', brakes: 'shimano-xt-m732-canti', levers: 'shimano-xt-m732-levers', pedals: 'suntour-xc-ii' } };
const SEPT = 6.4, OCT = 7.3, NOV = 8.4, WAS = marksOf('L'), NOW = marksOf('T');
export const rider = { who: TESS, bike: BIKES.tess, mark: g => mark(g, WAS) };
export const start = D => D.P.yard;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, clock, off, scene } = D, K = scenes(D, { who: TESS, bikes: BIKES, month: SEPT }), { lean, along, eyes, quiet } = K;
  const speed = () => Math.hypot(b.vx, b.vz), at = (x, z, up = 0) => V(x, height(x, z) + up, z), three = [KEV, MAYA, DOUG];
  // Beside a way: l meters to its left, ahead meters on from a place on it.
  const beside = (w, l, ahead = 0) => { const s = Math.sin(w.face), c = Math.cos(w.face); return [w.x + s * ahead + c * l, w.z + c * ahead - s * l]; };
  // Did she hop it or roll it: watches a log go by under her. Gives 'hop', 'roll' or null while it is still to come.
  const over = (x, z) => { let air = 0, near = 9e9, said = null; return () => { if (said) return null; const d = Math.hypot(b.x - x, b.z - z); if (d < 1.1 && !b.grounded) air++; if (d < near) near = d; return near < 2.2 && d > 2.6 ? said = air > 1 ? 'hop' : 'roll' : null; }; };

  // ---- Off the pavement. Two logs, and three people sat by the first. ----
  function* log() {
    K.set('tess', WAS, 16.4); const way = K.straight(P.log.route, P.log.logs), [one, two] = P.log.logs.map(l => K.where(way, ...l)), [l1, l2] = P.log.logs.map(l => over(...l));
    const crew = [[2.7, 1.2], [3.1, -0.6], [2.5, 2.9]].map(([l, a], i) => { const [x, z] = beside(one, l, a); return D.folk(three[i], x, z, D.toward(x, z, one.x, one.z), { rest: i }); });
    [[4.6, 1.8, 'kev'], [4.9, -0.8, 'maya'], [4.2, 4.3, 'doug']].forEach(([l, a, k], i) => { const [x, z] = beside(one, l, a), g = K.left(RIDES[k], x, z, one.face + 0.7 + i * 0.9); if (k === 'doug') g.scale.setScalar(0.86); });
    const say = along([[0.05, 'See what it does, he said.'], [one.k - 0.13, 'Is that a TEN-SPEED?'], [one.k - 0.06, 'There’s a log. There’s a log!'], [0.62, 'Okay.'], [0.69, 'Okay, okay, okay.']]);
    S.dark = 1; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, clear: false, name: 'Harbour Street', within: 6, lesson: { after: 1.6, words: () => S.btn('hop', 'Hop'), done: () => !b.grounded && Math.hypot(b.x - one.x, b.z - one.z) < 6 || b.z > -30 },
      during: (dt, i, k) => { say(k / way.length); K.watch(crew, V(b.x, b.y + 1.3, b.z)); const a = l1(), c = l2(); if (a) { S.say(a === 'hop' ? 'It JUMPED.' : 'It just rolled over it.'); crew[2].do('cheer'); } if (c) S.say(c === 'hop' ? 'HA!' : 'I meant to do that.'); } });
    yield* S.fade(1, 0.5);
    // They have come down after her.
    for (const f of crew) f.leave(); const e = way.at(-1), h = D.toward(...way.at(-6), ...e), p = { x: e[0], z: e[1], face: h }, w = { x: e[0], z: e[1], face: h };
    const gang = [[-2.2, 2.6], [0.1, 3.4], [2.0, 2.7]].map(([l, a], i) => { const [x, z] = beside(w, l, a); return D.folk(three[i], x, z, D.toward(x, z, e[0], e[1]), { rest: i }); });
    [[-3.6, 3.7, 'kev'], [0.4, 5.1, 'maya'], [3.5, 3.6, 'doug']].forEach(([l, a, k], i) => { const [x, z] = beside(w, l, a), g = K.left(RIDES[k], x, z, h + 1.3 + i * 0.7); if (k === 'doug') g.scale.setScalar(0.86); });
    D.place(e[0], e[1], h); D.show('ride'); for (let i = 0; i < 20; i++) D.ride(0.05, { still: true }); D.hush(); K.watch(gang, V(b.x, b.y + 1.5, b.z)); S.wide(true);
    const back = off(p, -2.4, 1.5, 1.75), mid = off(p, 2.4, 0, 1.15); S.look(back, mid, 46); yield* S.fade(0, 0.6);
    yield* S.line('What IS that?', 1.5); yield* S.line('It’s my dad’s.', 1.6); gang[0].do('shrug'); yield* S.line('Mine’s aluminum.', 1.7); yield* S.wait(0.5);
    S.look(off(p, 0.6, -2.1, 1.5), off(p, 3.2, 0.5, 1.2), 40); yield* S.line('She was in front of you, Kev.', 2); yield* S.line('She had a head start.', 1.7); yield* S.line('You walked that log.', 1.7); yield* S.line('I was inspecting it.', 1.8); gang[2].do('laugh'); yield* S.wait(0.9);
    const m = gang[1].at(); S.look(off(p, 0.9, 0.7, 1.55), m.clone().setY(m.y + 1.4), 32); yield* S.line('We go out Thursdays. All the way round.', 2.5); yield* S.line('Hop when I hop.', 1.9); yield* S.wait(0.5); yield* S.fade(1, 0.9);
  }

  // ---- Thursday, after rain. Hop when Maya hops. ----
  let splashed = 2;
  function* follow() {
    K.set('tess', WAS, 16.2, { sky: 'broken', at: 6.8 }); D.state.weather.wet = 0.5; const way = K.straight(P.follow.route, P.follow.logs), wood = K.where(way, ...P.follow.logs[0]), len = way.length;
    const wet = P.follow.mud.map((k, i) => { const n = Math.round(k * len), w = { ...K.where(way, ...way[n]), hit: null, seed: i * 1.7 + 1 }; S.add(F.puddle(D.ground, w.x, w.z, w.face, w)); return w; }), ups = [...wet, { ...wood, log: true }].sort((a, c) => a.n - c.n);
    const maya = D.cyclist(MAYA, RIDES.maya), kev = D.cyclist(KEV, RIDES.kev); maya.go(way, { v: 0.1, at: 14 / 0.8 }); kev.go(way, { v: 0.1, at: 27 / 0.8 }); splashed = 0;
    const seen = new Set(), dirty = new Set(), meters = c => c.s * 0.8, mine = k => k * 2; let t = 0, up = 0, lift = 0, first = true;
    S.dark = 1; S.par(S.fade(0, 0.7));
    // Maya comes up off the ground at each of them, and says so.
    S.par((function* () { for (;;) { const dt = yield; const next = ups.find(u => !seen.has(u)), d = next ? next.n * 2 - meters(maya) : 99; if (next && d < 1.5) { seen.add(next); up = 0.001; } if (up) { up += dt / 0.55; if (up >= 1) up = 0; } lift = 0.34 * 4 * up * (1 - up); maya.g.position.y += lift; maya.pose.stand = lerp(maya.pose.stand, d < 6 || up ? 1 : 0, Math.min(1, dt * 6)); maya.g.rotation.x -= up ? 0.22 * Math.cos(up * Math.PI) : 0;
      for (const w of wet) if (!dirty.has(w) && Math.hypot(kev.x - w.x, kev.z - w.z) < 0.7) { dirty.add(w); K.fling(at(w.x, w.z, 0.1), { n: 34, up: 3, vx: Math.sin(kev.heading) * 2, vz: Math.cos(kev.heading) * 2 }); } } })());
    const say = along([[0.05, 'Hop when I hop.'], [0.21, 'Doesn’t he ever jump one?'], [0.25, 'Kev! Jump one!'], [0.345, 'It’s good for the bearings!'], [0.39, 'It is NOT good for the bearings.'], [0.92, 'Nearly there!']]); let called = 0;
    yield* D.rideTo({ way, clear: false, name: 'The end of the reservoir', within: 7, lesson: { after: 2.2, words: () => S.btn('hop', 'Hop the mud when she does'), done: () => !b.grounded && ups.some(u => Math.hypot(b.x - u.x, b.z - u.z) < 5) || t > 16 },
      during: (dt, i, k) => {
        t += dt; const m = mine(k), v = speed(); maya.top = t < 0.7 ? 0.1 : clamp(v + (m + 12 - meters(maya)) * 0.45, 1.6, 10.5); kev.top = clamp(maya.v + (meters(maya) + 11 - meters(kev)) * 0.4, 1.6, 11); say(k / len);
        const c = ups.findIndex(u => seen.has(u) && !u.called); if (c >= 0) { ups[c].called = true; S.say(ups[c].log ? 'LOG!' : ['Up!', 'Up!', 'And up!', 'Up!', 'Last one! Up!'][called++ % 5], 1); }
        for (const w of wet) if (!w.hit) { const d = Math.hypot(b.x - w.x, b.z - w.z); if (d < 0.75 && b.grounded) { w.hit = 'in'; splashed++; sound.splash(); sound.dip(0, 1); K.fling(at(w.x, w.z, 0.12), { n: 40, up: 3.1, vx: b.vx * 0.4, vz: b.vz * 0.4 }); input.rumble(0.4, 0.3, 120); } else if (d < 0.75) w.hit = 'over'; }
      } });
    yield* S.fade(1, 0.5); D.hush(); quiet(); maya.line = kev.line = null; maya.g.visible = kev.g.visible = false;
    // Sat about at the end of it, wearing it.
    const e = way.at(-1), h = D.toward(...way.at(-6), ...e), w = { x: e[0], z: e[1], face: h }, p = w, spots = [[-1.5, 1.7], [0.3, 2.3], [1.9, 1.5]], gang = spots.map(([l, a], i) => { const [x, z] = beside(w, l, a); return D.folk(three[i], x, z, D.toward(x, z, e[0], e[1]), { rest: i }); });
    [[-3.1, 2.5, 'kev'], [0.6, 4, 'maya'], [3.4, 2.2, 'doug']].forEach(([l, a, k], i) => { const [x, z] = beside(w, l, a), g = K.left(RIDES[k], x, z, h + 1.1 + i * 0.8); if (k === 'doug') g.scale.setScalar(0.86); if (k === 'kev') coat(g, { full: (q, y) => 1.1 - y * 0.7 + 0.35 * Math.sin(q * 23) * Math.sin(y * 31) }); });
    const blob = (f, n) => { const list = []; for (let i = 0; i < n; i++) { const a = i * 2.4, y = 0.25 + (i * 0.37 % 1) * 1.15; list.push([new THREE.IcosahedronGeometry(0.018 + 0.014 * (i * 0.61 % 1), 0).scale(1, 1, 0.4), 0x4a3a2a, 0.12 * Math.sin(a), y, 0.13 + 0.03 * Math.cos(i), 0, 0, 0]); } f.g.add(solid(list)); };
    blob(gang[0], 30); D.place(e[0], e[1], h + 0.1); D.show('ride'); for (let i = 0; i < 20; i++) D.ride(0.05, { still: true }); D.hush(); K.watch(gang, V(b.x, b.y + 1.5, b.z)); S.wide(true);
    S.look(off(p, -1.7, -2.6, 1.7), off(p, 1.5, 0.2, 1.0), 48); yield* S.fade(0, 0.6); yield* S.wait(0.5);
    if (splashed < 2) { yield* S.line('How are you CLEAN?', 1.6); yield* S.line('I went over them.', 1.6); gang[0].do('shrug'); yield* S.line('Over them.', 1.3); }
    else { gang[2].do('laugh'); yield* S.line('You look like a stump.', 1.8); yield* S.line('Thank you.', 1.2); gang[0].do('nod'); yield* S.line('Welcome to mud.', 1.5); }
    yield* S.wait(0.4); S.look(off(p, 0.4, 1.9, 1.5), off(p, 2.2, -0.3, 1.25), 40); yield* S.line('Who taught you to ride?', 1.8); yield* S.line('Nobody. It just sort of goes.', 2.2); yield* S.wait(0.8);
    yield* S.line('It’s dark by six next week. Have you got a light?', 2.7); yield* S.line('Sort of.', 1.6); yield* S.fade(1, 0.9);
  }

  // ---- The light. One bulb, four batteries, and a contact that has to be hit. ----
  function* night() {
    K.set('tessNight', WAS, 19.6, { sky: 'clear', wind: 2, at: OCT }); const way = D.sawn(D.spread(P.night.route)), L = K.torch(); L.on(D.m); L.k = 1;
    // It goes three times: once for a knock, once for two, once for three, and the last time it has had enough.
    const goes = [[0.2, 1], [0.45, 2], [0.72, 99]]; let n = 0, out = 0, dark = 0, t = 0, was = false; const say = along([[0.04, 'Wait up!'], [0.12, 'You guys?']]);
    const knock = () => { const now = !!input.dama().alt || !!D.drag.tap; D.drag.tap = 0; const hit = now && !was; was = now; return hit; };
    S.dark = 1; S.par(S.fade(0, 0.9));
    yield* D.rideTo({ way, name: 'The bench', within: 5, during: (dt, i, k) => {
      t += dt; const q = k / way.length; say(q); const hit = knock();
      if (!out) { L.k = 1 - (Math.sin(t * 31) * Math.sin(t * 7.3) > 0.93 ? 0.35 : 0); if (n < goes.length && q > goes[n][0]) { out = goes[n++][1]; dark = 0; L.k = 0; sound.click(); S.say(['Oh, come on.', 'No no no no.', 'Seriously?'][n - 1], 1.5); } }
      else { dark += dt; if (dark < 0.3) L.k = Math.sin(dark * 90) > 0.2 ? 0.7 : 0; else if (L.k > 0) L.k = Math.max(0, L.k - dt * 8); S.hint(S.btn('alt', 'Hit the light')); if (hit) { sound.tone({ type: 'triangle', freq: 260, to: 120, len: 0.06, vol: 0.12 }); sound.click(); L.k = 0.8; out--; if (out > 50 && out < 96) out = 95; if (!out) { L.k = 1; S.hint(); S.say(n === 1 ? 'Thank you.' : 'THANK you.', 1.2); } } if (out && out < 50 && dark > 9) { out = 0; S.hint(); } if (out > 50 && dark > 7) S.hint(); }
    } });
    S.hint(); yield* S.fade(1, 0.7); quiet(); D.show('stand');
    // The bench over the reservoir. Nobody about.
    const p = { ...P.water, ...off(P.water, 0.3, -1.5) }, g = lean(off(p, 0.85, 0.42), p.face, 0.03), E = D.eyes({ ...p, h: 1.5, pitch: -0.1, turn: [0.5, 0.3], fov: 56 }), arm = K.hand(0x8a2f2a), far = S.add(F.far(0xf4f8ff, 3.2)), path = S.add(F.far(0xf4f8ff, 1)), glow = S.add(F.far(0xffd79a, 0.32)), a = at(P.across.x, P.across.z, 1.5); L.on(g); L.k = 0; let cover = 0, theirs = 0, mine = 0; far.position.copy(a); { const x = lerp(a.x, p.x, 0.3), z = lerp(a.z, p.z, 0.3), w = D.world.WATERS[D.world.waterAt(x, z)]; path.position.set(x, (w?.y ?? a.y - 1.5) + 0.1, z); path.scale.set(1, 2.6, 1); } eyes(E, 0.35);
    const lens = V(0, 0, 0), palm = V(0, 0, 0); S.par((function* () { for (;;) { yield; g.userData.beam.getWorldPosition(lens); glow.position.copy(lens).addScaledVector(E.f, 0.03); const k = mine * (1 - cover); L.k = k; glow.lit(k * 0.9); far.lit(theirs); path.lit(theirs * 0.45); } })());
    // Her hand over the glass, and off it. dur: how long it stays.
    const hide = function* (dur = 0.55) { for (let t = 0; t < 0.16;) { t += yield; reach(t / 0.16); } cover = 1; yield* S.wait(dur); cover = 0; for (let t = 0; t < 0.16;) { t += yield; reach(1 - t / 0.16); } }, reach = k => { palm.copy(lens).addScaledVector(E.f, 0.05); arm.set(palm.lerp(E.p(0.34, -0.5, 0.35), 1 - ease(clamp(k, 0, 1))), E.p(0.42, -0.5, 0.12), 0.18, 0.1); };
    const wink = function* (n, dur = 0.55, gap = 0.5) { for (let i = 0; i < n; i++) { theirs = 0; yield* S.wait(dur); theirs = 1; yield* S.wait(gap); } };
    yield* S.fade(0, 1.2); yield* S.wait(1.4);
    for (let i = 0; i < 2; i++) { yield* S.press(i ? 'Hit it harder' : 'Hit the light'); for (let t = 0; t < 0.2;) { t += yield; const k = Math.sin(t / 0.2 * Math.PI); arm.set(lens.clone().add(V(0, 0.09 - 0.05 * k, 0)).lerp(E.p(0.34, -0.5, 0.35), 0.6 * (1 - k)), E.p(0.42, -0.45, 0.1), 0.85, 0.6); } sound.click(); sound.tone({ type: 'triangle', freq: 260, to: 120, len: 0.06, vol: 0.12 }); mine = i ? 1 : 0; arm.hide(); if (!i) { mine = 0.6; yield* S.wait(0.09); mine = 0; yield* S.wait(0.4); } }
    yield* S.line('There you are.', 1.5); yield* S.wait(1.6);
    // And over there, on the other side, where there is no road and no house, somebody else's.
    for (let t = 0; t < 1.4;) { t += yield; theirs = ease(t / 1.4); } yield* S.wait(2.4);
    yield* S.press('Cover the light'); yield* hide(0.6); arm.hide(); yield* S.wait(1.5); yield* wink(1, 0.6); yield* S.wait(1.6);
    yield* S.press('Cover it twice'); yield* hide(0.3); yield* S.wait(0.2); yield* hide(0.3); arm.hide(); yield* S.wait(1.3); yield* wink(2, 0.32, 0.36); yield* S.wait(2);
    yield* wink(3, 0.32, 0.36); yield* S.wait(0.7); yield* S.press('Three'); for (let i = 0; i < 3; i++) { yield* hide(0.24); yield* S.wait(0.14); } arm.hide(); yield* S.wait(2.6);
    sound.click(); mine = 0; yield* S.wait(1.1); for (let t = 0; t < 1.2;) { t += yield; theirs = 1 - ease(t / 1.2); } yield* S.wait(2.2); yield* S.line('TESS! Where ARE you?', 1.8); yield* S.wait(0.6); yield* S.line('Coming.', 1.3); yield* S.fade(1, 1.2); E.shut = true; quiet();
  }

  // ---- Boojum Rock, and the front of it, which people walk round. ----
  function* line() {
    K.set('tess', WAS, 15.2, { sky: 'high', wind: 6, at: OCT + 0.4 }); const way = D.sawn(D.spread(P.line.route)), top = { x: way[0][0], z: way[0][1], face: 0 }, foot = way.at(-1);
    const gang = [[-1.9, 1.7], [1.7, 2.3], [2.7, 0.7]].map(([l, a], i) => { const q = off(top, a, l); return D.folk(three[i], q.x, q.z, 0.1 * i, { rest: i }); }); [[-3.4, 0.2, 'kev'], [3.7, 2.6, 'maya'], [4.2, -0.8, 'doug']].forEach(([l, a, k], i) => { const q = off(top, a, l), g = K.left(RIDES[k], q.x, q.z, 1 + i * 0.9); if (k === 'doug') g.scale.setScalar(0.86); });
    const down = at(558, 305, 0.5); K.watch(gang, down); D.place(top.x, top.z, 0); D.show('ride'); for (let i = 0; i < 20; i++) D.ride(0.05, { still: true }); D.hush();
    S.dark = 1; S.wide(true); S.par(S.fade(0, 1)); yield* S.shot([at(555.5, 230.5, 2.6), at(562, 270, 0.4), 50], [at(557, 233.4, 2.3), at(563, 275, 0.4), 50], 4.6);
    S.look(off(top, -3.4, 0.9, 1.9), off(top, 9, 0, -0.6), 52); yield* S.line('My brother did it.', 1.6); gang[0].see(gang[2].at().setY(gang[2].at().y + 1.3)); yield* S.line('Your brother did it in an ambulance.', 2.2); gang[0].see(down); yield* S.wait(0.4);
    S.look(off(top, 3.9, -1.2, 1.5), off(top, 0.6, 0.9, 1.3), 42); gang[1].see(V(b.x, b.y + 1.5, b.z)); yield* S.line('There is a line. Straight, till the rock stops. Then you let go.', 3.3); yield* S.line('Of what?', 1.2); yield* S.line('The brakes.', 1.5); gang[0].see(V(b.x, b.y + 1.4, b.z)); yield* S.line('That’s a TEN-SPEED.', 1.6); yield* S.line('It’s probably been down worse.', 2); K.watch(gang, down); yield* S.fade(1, 0.45); S.wide(false);
    // Over the edge.
    let stuck = 0, tries = 0, let1 = false;
    for (;;) {
      stuck = 0; const say = along(tries ? [[0.9, 'Hahaha!']] : [[0.12, 'Straight.'], [0.3, 'Straight, straight, straight.'], [0.52, 'And let go!'], [0.86, 'Hahaha!']]); S.par(S.fade(0, 0.5));
      yield* D.rideTo({ way, clear: false, name: 'The bottom', within: 6, lesson: tries ? null : { after: 1, words: () => S.btn('brakes', 'Slow, both of them'), done: () => b.z > 262 }, until: () => stuck > 3.5, during: (dt, i, k) => { const q = k / way.length; say(q); stuck = i && speed() < 0.5 && q > 0.06 ? stuck + dt : 0; if (!let1 && b.z > 266) { let1 = true; sound.tone({ type: 'sine', freq: 220, to: 90, len: 0.5, vol: 0.05 }); } K.watch(gang, V(b.x, b.y + 1, b.z)); } });
      if (stuck <= 3.5) break; tries++; S.say('She’s fine! Go AGAIN!', 1.6); yield* S.fade(1, 0.5);
    }
    // At the bottom of it, looking back up.
    yield* S.fade(1, 0.5); quiet(); const h = D.toward(foot[0], foot[1], 560, 262), me = D.folk(TESS, foot[0], foot[1], h, { rest: 2 }), l = lean(at(foot[0] + 0.8, foot[1] + 0.2), 0.4, 0.05); void l; me.want.look = [560, height(560, 252) + 1.5, 252];
    S.wide(true); K.watch(gang, V(foot[0], me.want.y + 1.4, foot[1])); gang.forEach((f, i) => { f.want.x = 558.6 + i * 1.7; f.want.z = 249 + 0.6 * i; }); const hers = [at(foot[0] + 2.5, foot[1] + 3.5, 1.9), at(foot[0] + 0.3, foot[1], 1.15), 40]; S.look(...hers); yield* S.fade(0, 0.7);
    yield* S.wait(2.6); S.look(at(560.5, 259, 0.9), at(560, 249, 1.2), 42); yield* S.wait(0.7); gang.forEach(f => f.do('cheer')); yield* S.line('DID YOU SEE THAT?', 1.6); yield* S.line('DO IT AGAIN!', 1.5); yield* S.wait(0.3); S.look(...hers); yield* S.wait(0.5); yield* S.line('NO!', 1.3); me.do('laugh'); yield* S.wait(2); yield* S.fade(1, 1);
  }

  // ---- The hose, and what is under the mud. ----
  function* mud() {
    K.set('tess', WAS, 16.6, { sky: 'fair', wind: 2, at: OCT + 0.6 }); let strips = null; D.dress(BIKES.tess, { who: BARE, mark: g => { mark(g, WAS); strips = mark(g, ['T']); } }); for (const m of strips) m.visible = false;
    const p = P.yard, g = lean(off(p, 1.7, 0), p.face - Math.PI / 2, -0.03), M = coat(g, { full: (z, y) => 1.25 - y * 0.72 + 0.4 * Math.sin(z * 17 + y * 9) * Math.sin(y * 21 - z * 5) }), stand = S.add(solid([[B(0.36, 0.42, 0.3), 0x7a5a38, 0, 0.21, 0]])); stand.position.copy(off(p, 2.3, -0.55)); stand.visible = false;
    const E = D.eyes({ ...p, h: 1.5, pitch: -0.42, turn: [0.62, 0.42], fov: 58, speed: 1.15 }), arm = K.hand(0x8a2f2a), noz = S.add(F.nozzle()); eyes(E, 1);
    const len = D.folk(LEN, off(p, 3.3, 1.7).x, off(p, 3.3, 1.7).z, p.face + Math.PI - 0.5, { rest: 1 }); len.see(E.at); S.dark = 1; S.wide(false);
    let on = false, hiss = 0, t = 0, got = M.much(); const from = got, hitAt = V(0, 0, 0), J = F.jet(); S.add(J.root); let done = 0;
    S.par((function* () { for (;;) { const dt = yield; if (E.shut) return; const q = M.aim(E.at, E.f), tip = E.p(0.2, -0.2, 0.52), way = E.f.clone().addScaledVector(E.r, -0.16).normalize(); hitAt.copy(E.at).addScaledVector(E.f, 1.85); if (q) hitAt.copy(g.localToWorld(V(0, clamp(q[1], 0.02, 1.02), q[0]))); noz.position.copy(tip).addScaledVector(way, -0.05); noz.quaternion.setFromUnitVectors(V(0, 1, 0), way); arm.grip(noz.position.clone().addScaledVector(way, -0.03), E.p(0.4, -0.5, 0.06), way, 0.014, 0.75); J.step(dt, tip, hitAt, on); if (on) { if ((hiss -= dt) < 0) { hiss = 0.07; sound.tone({ type: 'sawtooth', freq: 2600 + 900 * Math.random(), to: 1700, len: 0.1, vol: 0.016, noise: 1 }); } if (q) M.dab(q[0], q[1], 0.17, -Math.min(1, dt * 9)); } } })());
    yield* S.fade(0, 0.8); yield* S.line('Where have you BEEN?', 1.7); yield* S.line('Out.', 1.1);
    // Everywhere there is mud. What is left at the end goes by itself.
    while (done < 1) { S.hint(`${S.btn('go', 'Hose it off')} &nbsp; ${S.btn('stick', 'Aim')}`); for (let n = 0; n < 12; n++) { const dt = yield; t += dt; on = !!input.held; if (t > 24 && on) { const l = M.left(true); if (l) M.dab(l[0], l[1], 0.15, -0.8); } } got = M.much(); const k = 1 - got / from; S.fill(k / 0.9); if (k > 0.45 && !len.said) { len.said = 1; S.say('Your mother thinks you’re at the library.', 2.4); } if (k > 0.9) done = 1; }
    on = false; S.hint(); for (let k = 0; k < 14; k++) { for (let n = 0; n < 3; n++) { const l = M.left(true); if (l) M.dab(l[0], l[1], 0.14, -1); } yield* S.wait(0.05); } M.all(0); yield* S.wait(0.3); yield* S.line('There’s a bike under there.', 1.9); yield* S.fade(1, 0.6);
    // Upside down, for the underneath.
    E.shut = true; arm.hide(); noz.visible = false; D.show('stand'); const o = K.over(off(p, 1.6, 0), p.face + Math.PI / 2), L = g.userData.L, bb = o.localToWorld(V(0.0, L.bb[1] - 0.021, L.bb[2])), low = coat(g, { color: 0x4a3828, full: (z, y) => 0.95 - 6 * Math.max(0, Math.hypot(z - L.bb[2], y - L.bb[1] + 0.03) - 0.07) });
    const E2 = D.eyes({ x: bb.x, z: bb.z, face: p.face + Math.PI / 2, h: 0, pitch: -1.4, turn: [0.12, 0.1], fov: 26 }), rag = S.add(solid([[B(0.07, 0.022, 0.09), 0xb5a98c, 0, 0, 0], [B(0.05, 0.02, 0.07), 0xa3967a, 0.012, 0.014, -0.012, 0.2, 0.5, 0.1]])); E2.at.copy(o.localToWorld(V(0, L.bb[1] - 0.381, L.bb[2] - 0.06))); eyes(E2, 0.3);
    const wipe = k => { const q = V(bb.x + 0.012 * Math.sin(k * 47), bb.y + 0.014, bb.z + 0.03 * Math.sin(k * 30)); rag.position.copy(q); rag.rotation.y = 0.3 * Math.sin(k * 30); arm.set(q.clone().add(V(0.012, 0.03, 0.02)), E2.p(0.4, -0.3, 0.05), 0.42, 1); low.dab(L.bb[2], L.bb[1] - 0.03, 0.12, -0.05); }; wipe(0);
    yield* S.fade(0, 0.6); yield* S.hold('Wipe the underneath', 2.2, wipe); rag.visible = false; arm.hide(); low.all(0); yield* S.wait(1);
    yield* S.line('Dad. There’s writing.', 1.8); yield* S.wait(0.6); yield* S.line('J.', 1.1); yield* S.line('D.', 1.1); yield* S.line('L.', 1.5); yield* S.wait(0.7); yield* S.line('Huh.', 1.1); yield* S.line('L for what?', 1.5); yield* S.line('Could be anything.', 1.7); yield* S.wait(0.8); yield* S.line('Dad.', 1.3); yield* S.wait(0.9);
    yield* S.line('I had it eleven years, Tess. I wanted to be on the list.', 3.4); yield* S.wait(0.8); yield* S.line('Who’s J?', 1.4); yield* S.line('I don’t know. Somebody who looked after it.', 2.8); yield* S.wait(0.8);
    // Hers.
    const nail = S.add(solid([[C(0.0021, 0.0004, 0.09, 7), 0xb4b7bb, 0, 0, 0], [C(0.005, 0.005, 0.0015, 10), 0xb4b7bb, 0, 0.045, 0]])), tip = V(0, 0, 0); let go = 0, end = false; g.updateMatrixWorld(true);
    S.par((function* () { let t = 0; while (!end) { t += yield; const n = Math.min(strips.length - 1, Math.floor(go * strips.length)); strips[n].getWorldPosition(tip); tip.x += 0.0014 * Math.sin(t * 40) * (S.on ? 1 : 0); const way = E2.p(0.6, 0.3, -0.55).sub(E2.at).normalize(); nail.position.copy(tip).addScaledVector(way, 0.045); nail.quaternion.setFromUnitVectors(V(0, 1, 0), way); arm.grip(tip.clone().addScaledVector(way, 0.06), E2.p(0.42, -0.3, 0.02), way, 0.004, 0.84); } })());
    yield* S.hold('Scratch a T', 2.8, k => { go = k; strips.forEach((m, i) => { m.visible = i < k * strips.length; }); if (Math.random() < 0.25) sound.tone({ type: 'sawtooth', freq: 2300 + 700 * Math.random(), to: 1500, len: 0.04, vol: 0.008, noise: 1 }); });
    strips.forEach(m => { m.visible = true; }); yield* S.wait(0.4); end = true; nail.visible = false; arm.hide(); yield* S.line('Nobody’s ever going to see that.', 2.2); yield* S.line('That’s what’s good about it.', 2.2); yield* S.wait(0.6); yield* S.fade(1, 1); E2.shut = true; quiet();
  }

  // ---- Through town, where they all know. Two minutes in the store. ----
  function* known() {
    K.set('tess', NOW, 15.4, { sky: 'grey', wind: 5, at: NOV }); const way = D.spread(P.street.route), r = P.rack, hoops = S.add(F.rack()), hp = off(r, 0.4, 0); hoops.position.copy(hp); hoops.rotation.y = r.face;
    const small = wear({ top: 'tee-rust', over: 'hoodie-navy', bottoms: 'jeans-rolled', shoes: 'chucks-red' }, { skin: 3, hair: 'curly', hairColor: 'black', height: 128 }), old = wear({ head: 'mill-cap', top: 'thermal', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots' }, { skin: 2, hair: 'short', hairColor: 'white', beard: 'full', height: 171 }), baker = wear({ top: 'tank-white', over: 'cardigan', bottoms: 'work-pants', shoes: 'boots' }, { skin: 4, hair: 'bun', hairColor: 'black', height: 163 });
    const town = [[-331, 118.4, old], [-352, 127.6, baker], [-371, 119.6, small], [-396, 128.4, KEV], [-414, 119.4, DOUG]].map(([x, z, who], i) => D.folk(who, x, z, z > 123 ? Math.PI : 0, { rest: i % 3 })), hi = new Set();
    const lines = [[0.13, 'Afternoon, Ten-speed!'], [0.24, 'Afternoon!'], [0.33, 'My sister says you went off Boojum!'], [0.44, 'I fell off most of it!'], [0.53, 'Do it AGAIN!'], [0.68, 'Inflate your tires, Kev!'], [0.79, 'They’re SUPPOSED to be like that!']], say = along(lines);
    S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: 'The store', within: 3.4, during: (dt, i, k) => { say(k / way.length); for (const f of town) { const d = Math.hypot(f.want.x - b.x, f.want.z - b.z); f.see(V(b.x, b.y + 1.5, b.z)); if (d < 11 && !hi.has(f)) { hi.add(f); f.do(hi.size === 3 ? 'cheer' : 'wave'); } } } });
    yield* S.fade(1, 0.5); quiet(); for (const f of town) f.leave();
    // The rack before the store. A combination lock from a drugstore.
    const bike = off(r, 0.4, 0.38), g = lean(bike, r.face, -0.02), E = D.eyes({ ...off(r, -0.75, 0.05), face: r.face, h: 1.45, pitch: -0.55, turn: [0.6, 0.35], fov: 54 }), arm = K.hand(0x8a2f2a), L = S.add(F.lock()), post = hoops.localToWorld(V(0.2 - 0.0, 0.6, 0)); hoops.updateMatrixWorld(true); eyes(E, 0.5); const lp = post.clone().lerp(g.localToWorld(V(0, 0.62, -0.05)), 0.5); L.visible = false; L.position.copy(lp); L.rotation.y = 0.6;
    yield* S.fade(0, 0.6); yield* S.press('Lock it'); L.visible = true; for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.7); L.position.copy(E.p(0.22, -0.32, 0.45)).lerp(lp, k); arm.grip(L.position.clone().add(V(0, 0.09, 0)), E.p(0.42, -0.5, 0.04), V(1, 0, 0), 0.014, 0.7); } sound.click(); L.position.copy(lp);
    yield* S.press('Spin the numbers'); for (let i = 0; i < 4; i++) { sound.click(); for (let t = 0; t < 0.14;) { t += yield; arm.grip(lp.clone().add(V((i - 1.5) * 0.01, 0.09, 0)), E.p(0.42, -0.5, 0.04), V(1, 0, 0), 0.014, 0.75, 0.5 * Math.sin(t / 0.14 * Math.PI)); } } arm.hide(); yield* S.wait(0.4); yield* S.line('Two minutes.', 1.5); yield* S.fade(1, 0.5); E.shut = true; D.near(false);
    // From across the street. Nothing happens, and then a van is in the way.
    const door = off(r, 1.9, 1.9), me = D.folk(TESS, off(r, 0.2, 1.7).x, off(r, 0.2, 1.7).z, r.face, { rest: 2 }), y = height(r.x, r.z), cam = V(r.x + 1.2, y + 1.5, r.z + 11.5), mid = V(r.x + 0.2, y + 0.95, r.z - 0.6); S.wide(true); S.look(cam, mid, 40); S.par(S.fade(0, 0.6)); yield* S.wait(0.5); S.par(me.walk(door.x, door.z, 1.1)); yield* S.wait(1.5); sound.tone({ type: 'sine', freq: 1560, to: 1540, len: 0.5, vol: 0.05 }); sound.tone({ type: 'sine', freq: 2080, to: 2060, at: 0.12, len: 0.6, vol: 0.04 }); me.leave();
    S.par(S.shot([cam, mid, 40], [V(r.x + 0.8, y + 1.35, r.z + 9.4), mid, 36], 14)); yield* S.wait(3.4);
    const van = S.add(F.van()), lane = r.z + 5.6; van.rotation.y = -Math.PI / 2; let vx = r.x + 46, vv = 9; const drive = function* (stop) { for (;;) { const dt = yield; const want = stop === null ? 11 : Math.min(9, Math.sqrt(Math.max(0, 2 * 3.2 * (vx - stop)))); vv = stop === null ? Math.min(want, vv + 3.4 * dt) : want; vx -= vv * dt; van.position.set(vx, height(vx, lane), lane); van.roll(vv * dt); if (Math.random() < 0.5) sound.tone({ type: 'sawtooth', freq: 52 + vv * 4, to: 48 + vv * 4, len: 0.09, vol: 0.02 * clamp(1.4 - Math.abs(vx - r.x) / 40, 0, 1) }); if (stop !== null && vx - stop < 0.06 || stop === null && vx < r.x - 46) return; } };
    yield* drive(r.x + 0.3); yield* S.wait(0.8); sound.tone({ type: 'sawtooth', freq: 320, to: 170, len: 0.5, vol: 0.05, noise: 1 }); yield* S.wait(1.4); sound.tone({ type: 'triangle', freq: 1900, to: 700, len: 0.05, vol: 0.2 }); sound.click(); yield* S.wait(0.3); D.show('none'); L.visible = false; const cut = S.add(F.lock(true)); cut.position.copy(off(r, 0.1, 0.45)); yield* S.wait(1.2); sound.tone({ type: 'sawtooth', freq: 190, to: 380, len: 0.4, vol: 0.05, noise: 1 }); sound.land(0.3); yield* S.wait(0.4); vv = 0; yield* drive(null); S.drop(van); yield* S.wait(1.6);
    // The bell over the door.
    sound.tone({ type: 'sine', freq: 1560, to: 1540, len: 0.5, vol: 0.05 }); sound.tone({ type: 'sine', freq: 2080, to: 2060, at: 0.12, len: 0.6, vol: 0.04 }); const out = D.folk(TESS, door.x, door.z, 0, { rest: 2 }), stop = off(r, -0.4, 1.0); yield* out.walk(stop.x, stop.z, 1.2); out.want.face = D.toward(stop.x, stop.z, cut.position.x, cut.position.z); out.see(cut.position); yield* S.wait(1.8);
    const c = cut.position; S.look(V(c.x + 0.5, c.y + 0.32, c.z + 0.85), V(c.x, c.y + 0.02, c.z), 34); yield* S.wait(1.4); yield* S.line('No.', 1); yield* S.line('No, no, no, no.', 2); yield* S.wait(0.6); yield* S.fade(1, 0.8); out.leave();
    // They look. All of them do.
    const pole = (x, z, face) => { const o = new THREE.Group(), sheet = F.poster(); sheet.position.set(0, 1.45, 0.125); sheet.rotation.z = 0.03; o.add(solid([[C(0.11, 0.12, 5, 10), 0x6d5a45, 0, 2.5, 0]]), sheet); o.position.copy(at(x, z)); o.rotation.y = face; S.add(o); return o; };
    const q = off(P.yard, 6.5, 7), post2 = pole(q.x, q.z, 0.35), f = V(Math.sin(0.35), 0, Math.cos(0.35)), kp = post2.position.clone().addScaledVector(f, 0.75).add(V(0.62, 0, -0.2)); const k = D.folk(KEV, kp.x, kp.z, D.toward(kp.x, kp.z, post2.position.x, post2.position.z)); k.want.look = [post2.position.x, post2.position.y + 1.45, post2.position.z]; const eye = post2.position.clone().addScaledVector(f, 1.25).add(V(-0.16, 1.5, 0));
    S.look(eye, post2.position.clone().addScaledVector(f, 0.12).add(V(0.05, 1.45, 0)), 38); yield* S.fade(0, 0.8); yield* S.wait(3.6); yield* S.line('Everybody’s looking.', 1.8); yield* S.line('Everybody.', 1.4); yield* S.fade(1, 0.8); k.leave();
    // The first log, with nobody on it.
    const way2 = K.straight(P.log.route, P.log.logs), w = K.where(way2, ...P.log.logs[0]); D.b.x = w.x; D.b.z = w.z; D.host.updateTiles?.(w.x, w.z); clock(16.9); const a0 = beside(w, 1.0, 7), b0 = beside(w, 0, 0); S.look(at(a0[0], a0[1], 1.0), at(b0[0], b0[1], 0.4), 42); yield* S.fade(0, 1.4); yield* S.wait(3.4); yield* S.fade(1, 1.6);
  }
  const { bench, hook } = shed(D, K, { who: BARE, was: WAS, month: SEPT, late: NOV + 0.4 });
  return [{ id: 'bench', run: bench }, { id: 'log', run: log }, { id: 'follow', run: follow }, { id: 'night', run: night }, { id: 'line', run: line }, { id: 'mud', run: mud }, { id: 'known', run: known }, { id: 'hook', run: hook }];
}
