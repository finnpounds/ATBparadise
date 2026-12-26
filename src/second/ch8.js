// Chapter eight of Second Best Day Ever: It should just be fine. The computer says he has reached his limit until morning, with a long list of
// fixes waiting. He goes in anyway. The sky has come loose, there is a tree in the station, and the only one who can put it right is him, from the
// inside, with a wrench. Everybody comes along, players and computer people together for the first time, holding flashlights and giving advice. What
// is broken and how it is mended is in ch8sites.js, in any order; here is the night around it: home, what he finds, the riding between, the gate, the
// roof at sunrise, the trash, and the morning after.
import * as THREE from 'three';
import { gate as makeGate, hedge, fence, solid, B, C, squeak, meow } from './props.js';
import { MADE, PLAYERS, TOWN, CITY } from './cast.js';
import { note } from './save.js';
import { kit, smooth, wrench, blanket, turnIt, torch } from './ch8kit.js';
import { SITES, cabins } from './ch8sites.js';
import { stop, says, cast as inPlaster } from './statues.js';
import { lostGlove } from './glove.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;
const { murph, clerk, bev, pell, captain } = MADE, { kenlord9000: ken, hedge: hedgeP, wrongshoes, guest7, quiet_please: quiet, onTime_44: onTime } = PLAYERS;
export const start = D => ({ ...D.P.gate, z: D.P.gate.z - 3 });

// The fixes that are waiting. The last is the smallest.
const WAITING = ['fix: sky (loose)', 'fix: days going by', 'fix: tree in station', 'fix: clerk announces the tree', 'fix: hill in front of gondola', 'fix: people missing from gondola', 'fix: bridge throws people', 'fix: line for the bridge', 'fix: wrongshoes is invisible', 'fix: wrongshoes says it is fine', 'fix: rain (one oven)', 'fix: boat too high', 'fix: snow in July', 'fix: shadows of nobody', 'fix: ducks', 'fix: gate squeaks'];

export function steps(D) {
  const { S, P, sound, b, input } = D, K = kit(D);

  // ---- His gate, in either world: the leaf, the hedge along the road, and the squeak it has. ----
  const gateAt = (winter = false) => {
    const p = P.gate, g = makeGate(), y = D.height(p.x, p.z), s = Math.sin(p.face), c = Math.cos(p.face); g.root.position.set(p.x, y, p.z); g.root.rotation.y = p.face; S.add(g.root);
    for (const q of [-1, 1]) { const h = S.add(hedge({ len: 5.4, seed: 3 + q, color: winter ? 0x55663f : 0x4c6b34 })), x = p.x + q * 3.5 * c, z = p.z - q * 3.5 * s; h.position.set(x, D.height(x, z) - 0.05, z); h.rotation.y = p.face; if (winter) { const w = S.add(solid([[B(5.3, 0.07, 0.62), 0xf4f7fb]])); w.position.copy(h.position).y += 1.13; w.rotation.y = p.face; } }
    return g;
  };
  const swing = function* (g, from, to, secs, loud) { for (let t = 0, n = 0; t < secs;) { t += yield; g.open(lerp(from, to, smooth(t / secs))); if (loud && t > n * 0.24 && t < secs * 0.85) { squeak(sound, 1 + 0.13 * n * Math.sign(to - from), 0.035); n++; } } };
  const crewOf = () => K.crew([[ken, CITY[2], 'kenlord9000'], [murph, CITY[1]], [hedgeP, CITY[0], 'hedge'], [clerk, CITY[1]]]);

  // ---- At home. ----
  function* limit() {
    K.reset(); K.hour = 13; K.month = 4.5; note('gate', 'squeaks');
    yield* D.home(function* (H) {
      const { S: S2, sound: snd, input } = H, { l } = H.deskThings(), arm = S2.arm({ s: 1 }), cast = S2.arm({ s: -1, cast: true }); let resting = true;
      S2.par((function* () { for (;;) { yield; if (resting) H.castRest(cast); } })());
      arm.point(V(-1.0, H.top + 0.07, -1.55), V(-1.13, H.top + 0.07, -1.27)); l.screen.draw({ lines: ['a train station', 'more people'], typing: '' });
      S2.dark = 1; S2.par(S2.fade(0, 1)); yield* S2.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], H.TYPE, 2.4);
      yield* H.typeLine(l, arm, 'fix the gate. it squeaks', { lines: ['a train station', 'more people'] });
      arm.set(V(-1.24, H.top + 0.035, -1.45), V(-1.24, H.top + 0.05, -1.15), 0.3, 1);
      for (let t = 0; t < 1.6;) { t += yield; l.screen.draw({ lines: ['a train station', 'more people', 'fix the gate. it squeaks'], busy: t }); }
      // It would like to, but not until morning. And there is a list.
      const page = (at, extra = '') => { const { ctx: x, texture } = l.screen; x.fillStyle = '#1b1d22'; x.fillRect(0, 0, 1024, 672); x.save(); x.beginPath(); x.rect(0, 196, 1024, 476); x.clip(); x.font = '34px ui-monospace, Menlo, Consolas, monospace'; WAITING.forEach((w, i) => { const y = 250 + (i - at) * 50; if (y < 170 || y > 710) return; x.fillStyle = '#e8b64c'; x.beginPath(); x.arc(58, y - 11, 8, 0, 7); x.fill(); x.fillStyle = '#9aa0aa'; x.fillText(w, 86, y); }); x.restore(); const n = WAITING.length; x.fillStyle = '#2a2d34'; x.fillRect(1000, 200, 8, 460); x.fillStyle = '#6b717c'; x.fillRect(1000, 200 + 460 * at / n, 8, 460 * 8 / n); x.fillStyle = '#26282e'; x.fillRect(0, 44, 1024, 152); x.fillStyle = '#2a2d34'; x.fillRect(0, 0, 1024, 44); ['#e0655a', '#e3b23c', '#6aa84f'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(30 + i * 30, 22, 8, 0, 7); x.fill(); }); x.fillStyle = '#f7f1e3'; x.font = '600 36px ui-monospace, Menlo, Consolas, monospace'; x.fillText('you have reached your limit', 40, 104); x.fillText('until morning', 40, 152); x.font = '28px ui-monospace, Menlo, Consolas, monospace'; x.fillStyle = '#9aa0aa'; x.fillText(extra, 730, 152); texture.needsUpdate = true; };
      snd.tone({ type: 'sine', freq: 440, to: 330, len: 0.22, vol: 0.08 }); page(0, `${WAITING.length} waiting`);
      const NEAR = [[-0.94, 1.03, -1.28], [-0.93, 0.87, -1.76], 34]; yield* S2.shot([[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], NEAR, 1.8);
      // Down the list, as far as he likes.
      let at = 0, v = 0, read = 0, tick = 0; const held = S2.tapped(), most = WAITING.length - 8; S2.hint(S2.btn('go', 'Read the list'));
      while (at < most - 0.01 || read < 1) { const dt = yield, want = (held(dt) ? 5.5 : 0) + Math.max(0, -input.stick.y) * 7 - Math.max(0, input.stick.y) * 7; v += (want - v) * Math.min(1, dt * 9); at = Math.max(0, Math.min(most, at + v * dt)); if (Math.floor(at) !== tick) { tick = Math.floor(at); snd.tick(); } page(at, `${WAITING.length} waiting`); const f = V(-0.93, H.top + 0.03, -1.55 + 0.03 * Math.sin(at * 6.28)); arm.point(f, V(f.x - 0.12, H.top + 0.07, f.z + 0.28)); if (at > most - 0.02) read += dt; if (at > most - 0.02) S2.hint(); }
      S2.hint(); arm.set(V(-1.24, H.top + 0.035, -1.45), V(-1.24, H.top + 0.05, -1.15), 0.3, 1);
      // The window, the dark, everybody's lights on over the road. Then the screen again.
      yield* S2.shot([[-0.95, 1.2, -0.95], [-0.93, 1.0, -1.8], 44], [[-0.95, 1.25, -0.9], [-0.9, 1.3, -1.9], 46], 2.2); yield* S2.wait(0.9); yield* S2.line('It should just be fine.', 2.2); yield* S2.wait(0.4);
      resting = false; yield* H.pickUp(l, arm, cast, { lines: [], square: 2, note: '16 waiting' });
    }, { night: true, windows: 0x7be08a, friend: { note: 'where is\nthe good\nmug' } });
  }

  // ---- What he finds. ----
  function* broken() {
    S.dark = 1; S.wide(true); D.sky('fair', { wind: 7 }); K.wrong = 1; const o = Object.fromEntries(SITES.map(s => [s.id, s.put(K)]));
    // The station first: noon, and then it isn't. The clerk has it under control.
    K.month = 4.5; D.host.month(4.5); D.sun(K.up);
    let rate = 2.2, h = 11, m = 4.5, mr = 0; S.par((function* () { for (;;) { const dt = yield; h = (h + rate * dt) % 24; m = (m + mr * dt) % 12; K.hour = h; K.month = m; D.clock(h); if (mr) D.host.month(m); } })());
    const st = SITES.find(s => s.id === 'station'), p = st.at(P), cl = D.folk(clerk, o.station.x + 1.0, o.station.z - 2.2, Math.PI / 2, { rest: 3 }); cl.y = o.station.y; b.x = p.x; b.z = p.z;
    S.par(S.shot(K.see(p, [8.5, 6.2, 2], [21, 0, 4.4], 62), K.see(p, [7, 7.4, 2.6], [21, 0, 6.6], 62), 6)); const ws = D.folk(wrongshoes, o.station.x + 0.12, o.station.z + 4.6, Math.PI, { rest: 0 }); ws.y = o.station.y; ws.tag(wrongshoes.name); K.who.wrongshoes = ws; ws.want.hands = [[-0.05, 1.22, 0.3], null]; ws.see([o.station.x, o.station.y + 1, o.station.z - 1]);
    S.par((function* () { yield* ws.walk(o.station.x + 0.12, o.station.z + 0.5, 1.25); sound.thunk(); for (let n = 0; n < 3; n++) { yield* ws.walk(o.station.x + 0.12, o.station.z + 0.72, 0.9); ws.want.face = Math.PI; yield* ws.walk(o.station.x + 0.12, o.station.z + 0.5, 1.1); sound.tone({ type: 'triangle', freq: 120, len: 0.09, vol: 0.05, noise: 0.6 }); if (n === 0) says(ws, 'sorry im on my phone'); } })());
    yield* S.fade(0, 0.8); yield* S.wait(0.8); cl.want.talk = 1; yield* S.line('Clerk: The tree now standing on platform one. Is a tree.'); cl.want.talk = 0; yield* S.wait(1.5); yield* S.fade(1, 0.4);
    // The hill, and who goes into it.
    const hl = SITES.find(s => s.id === 'hill'), q = hl.at(P); b.x = q.x; b.z = q.z; D.host.near(false); h = 16; rate = 0.6; const line = hl.line(); if (line) cabins(D, line);
    S.par(S.shot(K.see(q, [2, 3, 3], [26, 0, 9], 54), K.see(q, [4, 1, 4], [26, 0, 10], 52), 5.4)); yield* S.fade(0, 0.4); yield* S.wait(4.6); yield* S.fade(1, 0.4);
    // The square: a day, and another, and the year with them.
    const k = SITES[0].at(P); b.x = k.x; b.z = k.z; h = 5; rate = 7; mr = 0.75; const him = K.him(k.x, k.z - 3, Math.PI); him.see([k.x, 60, k.z - 60]); const hd = D.folk(hedgeP, k.x - 1.6, k.z - 2.4, Math.PI, { rest: 1 }); hd.tag('hedge'); K.who.hedge = hd; hd.see([k.x, 60, k.z - 60]);
    S.par(S.shot(K.see(k, [-3.5, 0.6, 1.5], [12, 0, 6.5], 62), K.see(k, [-4.4, 0.6, 1.9], [12, 0, 7.4], 62), 9)); yield* S.fade(0, 0.4); yield* S.wait(2.6); K.say('hedge: is it always like this'); yield* S.wait(3); hd.do('shrug'); yield* S.wait(2.4); yield* S.fade(1, 0.5);
    // Outside the house that looks like his: they have been waiting. One of them has a wrench.
    mr = 0; rate = 0.25; h = 20.9; D.host.month(4.5); m = 4.5; const g = gateAt(), a = P.gate; b.x = a.x; b.z = a.z; him.want.x = a.x; him.want.z = a.z + 1.9; him.want.face = Math.PI; him.see(null);
    hd.want.x = a.x + 2.0; hd.want.z = a.z - 1.5; const crew = [[murph, a.x - 0.4, a.z - 3.3], [ken, a.x - 1.9, a.z - 1.3]], F = K.round(crew, V(a.x, D.height(a.x, a.z) + 1, a.z)), w = S.add(wrench()), hp = V(0, 0, 0); let holder = F[0]; F[0].put();
    F[0].want.hands = null; S.par((function* () { for (;;) { yield; holder.hand(0, hp); w.position.copy(hp); w.quaternion.setFromEuler(new THREE.Euler(0, holder.want.face + 1.3, -1.25, 'YXZ')); } })());
    F[0].tick = null; F[0].want.hands = [[-0.24, 0.85, 0.2], null]; hd.want.face = D.toward(hd.want.x, hd.want.z, a.x, a.z); for (const f of [hd, ...F]) f.see([a.x, D.height(a.x, a.z) + 1.6, a.z + 1.5]);
    S.par(S.shot([D.ground(a.x + 3.4, a.z - 4.6, 1.7), [a.x - 0.1, D.height(a.x, a.z) + 1.15, a.z - 1.2], 50], [D.ground(a.x + 2.7, a.z - 4.7, 1.6), [a.x - 0.1, D.height(a.x, a.z) + 1.2, a.z - 1.4], 44], 11)); yield* S.fade(0, 0.7);
    yield* S.wait(0.5); S.par(swing(g, 0, -1, 1.5, true)); yield* S.wait(0.7); yield* him.walk(a.x, a.z - 1.75, 1.2); him.want.face = Math.PI; yield* S.wait(0.4); yield* S.line("Murph: There's a wrench."); F[0].want.hands = null; F[0].do('give', [him.want.x, 0, him.want.z]); him.do('take', [F[0].want.x, 0, F[0].want.z]); yield* S.wait(0.45); holder = him; him.want.hands = null; yield* S.wait(0.8); him.want.hands = [[-0.24, 0.85, 0.2], null]; yield* S.wait(0.7); yield* K.line('kenlord9000: do the sky first'); yield* S.wait(0.3); yield* S.fade(1, 0.8);
    K.hour = 5; K.month = 4.5;
  }

  // ---- Out in it, with everybody behind you, till you take hold of one of them. ----
  const need = () => SITES.filter(s => s.need && !K.is(s.id)), left = () => SITES.filter(s => !K.is(s.id));
  const HINTS = { sky: ['kenlord9000: its the middle of the square', 'hedge: watch out its winter'], station: ['hedge: you can see it from here', 'Murph: That used to be a roof.'], hill: ['kenlord9000: that hill is new', 'Murph: Hills are usually older.'], bridge: ['hedge: ok go fast', 'kenlord9000: hold on with your legs'], invisible: ['hedge: hes up here somewhere', 'kenlord9000: i can see his shoes'], rain: ['hedge: is it raining on that oven', 'Murph: It comes out at six.'], boat: ['kenlord9000: is it supposed to be up there'] };
  function* round() {
    const was = K.at(); if (was) K.mend(was);                 // skipped halfway: it's mended all the same
    if (!need().length) return;
    let took = null;
    yield* D.free(function* () {
      K.sky(); const o = {}, watch = []; gateAt();
      for (const s of SITES) { o[s.id] = s.put(K); if (s.watch) watch.push(s.watch(K, o[s.id])); if (s.line && s.id === 'bridge') s.line(K, o[s.id]); }
      const last = SITES.find(s => s.id === K.done().at(-1)), q = last?.at(P, D); if (q) D.place(q.x, q.z, q.face + Math.PI); else D.place(P.gate.x + 1.5, P.gate.z - 5, -Math.PI / 2); D.show('none');
      crewOf(); D.cat.on = 'away';
      for (const s of left()) { const at = s.at(P, D); D.offer(at, 'get the wrench out', () => { took ??= s.id; }, s.near ? 7 : 6); }
      let said = null, since = 0, idle = 0;
      while (!took) {
        const dt = yield; since += dt; idle += dt; const me = D.me(); for (const f of watch) f(dt);
        const by = s => { const q = s.at(P, D); return Math.hypot(q.x - me.x, q.z - me.z); }, next = need().sort((x, y) => by(x) - by(y))[0], n = need().length;
        D.goal(next.goal, next.at(P, D), n > 1 ? ` · ${n} left` : ' · the last one');
        // Riding into the hill is as good as asking.
        const hill = SITES.find(s => s.id === 'hill'); if (!K.is('hill')) { const q = hill.mid(); if (Math.hypot(q.x - me.x, q.z - me.z) < 20) took = 'hill'; }
        const near = left().find(s => by(s) < 48); if (near && said !== near.id && HINTS[near.id] && since > 7) { said = near.id; since = 0; const L = HINTS[near.id]; S.say(L[0]); if (L[1]) S.par((function* () { yield* S.wait(3.6); if (!took) S.say(L[1]); })()); }
        else if (!near && idle > 70) { idle = 0; S.say(['Murph: What did you do yesterday?', 'hedge: i have work at 8', 'kenlord9000: race you', 'Clerk: The next tree is on time.', 'hedge: my flashlight is really good'][Math.floor(Math.random() * 5)]); }
      }
      K.at(took); D.goal(null);
    }, {});
  }
  function* mend() {
    const id = K.at(), s = SITES.find(q => q.id === id); if (!s || K.is(id)) return;
    S.dark = 1; D.show('none'); for (const q of SITES) if (q.id !== id) q.put(K); const o = s.put(K);
    if (id !== 'sky') K.sky({ hours: 0.1, months: 0 }); else { K.wrong = 1; D.sky('fair', { wind: 7 }); }
    const p = s.at(P, D); b.x = p.x; b.z = p.z; D.host.near(true);
    yield* s.mend(K, o); K.mend(id);
  }

  // ---- The last thing on the list is the smallest. ----
  function* theGate() {
    S.later(() => note('gate', 'quiet'));
    for (const q of need()) K.mend(q.id);
    const a = P.gate; K.settled(4.15); K.hour = 4.15; K.month = 4.5; S.dark = 1; for (const s of SITES) s.put(K);
    // Everybody along the hedge, quiet for once, all of the lights on one hinge.
    const g = gateAt(), y = D.height(a.x, a.z), hinge = V(a.x + 0.6, y + 0.75, a.z), crew = K.round([[murph, a.x + 1.9, a.z - 2.2], [hedgeP, a.x + 0.4, a.z - 2.9], [ken, a.x - 0.8, a.z - 2.5], [clerk, a.x - 2.0, a.z - 2.1], [wrongshoes, a.x + 3.0, a.z - 2.6], [pell, a.x - 3.1, a.z - 2.7]].map(w => [...w, { shine: 0.13 }]), hinge);
    D.catSit(a.x + 0.95, a.z + 1.2, Math.PI); D.cat.root.rotation.y = D.toward(a.x + 0.95, a.z + 1.2, hinge.x, hinge.z);
    const can = S.add(solid([[C(0.036, 0.036, 0.1, 16), 0xb8402f, 0, 0, 0], [new THREE.ConeGeometry(0.036, 0.045, 16), 0xc9ced4, 0, 0.072, 0], [C(0.0035, 0.007, 0.13, 8), 0xc9ced4, 0.028, 0.142, 0, 0, 0, -0.5], [C(0.037, 0.037, 0.028, 16), 0xf0e6cc, 0, 0.0, 0]]));
    const arm = S.add2arm(-1), other = S.add2arm(1), stand = { x: a.x + 0.28, z: a.z + 1.02 }; let tip = 0, push = 0, t = 0, open = 0, sq = 0;
    const E = D.eyes({ x: stand.x, z: stand.z, face: D.toward(stand.x, stand.z, hinge.x - 0.1, hinge.z), h: 1.32, pitch: -0.42, fov: 46, turn: [0.3, 0.25], speed: 0.6 });
    S.par((function* () { for (;;) { const dt = yield; t += dt; E.aim(dt); E.see(); const at = V(hinge.x - 0.02, hinge.y + 0.2 - 0.13 * tip, hinge.z + 0.14).addScaledVector(E.r, 0.16 - 0.03 * tip); at.y += 0.004 * Math.sin(t * 1.9); can.position.copy(at); can.quaternion.setFromEuler(new THREE.Euler(0, E.yaw + Math.PI, 0.35 + 1.25 * smooth(tip), 'YXZ')); arm.grip(at, E.p(0.42, -0.5, 0.05), V(0, 1, 0).applyQuaternion(can.quaternion), 0.034, 0.6);
      if (push > 0) { g.leaf.updateMatrixWorld(true); const h = g.leaf.localToWorld(V(0.5, 0.86, -0.02)); other.set(h.clone().add(V(0, 0.02, 0.03)), E.p(-0.4, -0.42, 0.12), 0.35, 1); } else other.hide(); g.open(open); } })());
    yield* S.fade(0, 1); yield* S.wait(0.6);
    // As it has been since the first day.
    push = 1; yield* S.hold('Hold to try the gate', 1.5, (k, dt) => { const w = 0.42 * smooth(k); if (w - open > 0) { sq += dt; if (sq > 0.22) { sq = 0; squeak(sound, 1 + 0.3 * k, 0.045); } } open = w; }); yield* S.wait(0.4); for (let q = 0; q < 0.9;) { const dt = yield; q += dt; open = 0.42 * (1 - smooth(q / 0.9)); if (Math.abs(q % 0.25 - 0.1) < 0.009) squeak(sound, 1.3 - 0.4 * q, 0.03); } open = 0; push = 0;
    let drop = 0; yield* S.hold('Hold to oil it', 2.6, (k, dt) => { tip = Math.min(1, k * 5); if ((drop -= dt) < 0 && k > 0.15) { drop = 0.42; sound.tone({ type: 'sine', freq: 1100 + 300 * Math.random(), to: 1700, len: 0.035, vol: 0.03, wet: 0.2 }); } });
    for (let q = 0; q < 0.5;) { q += yield; tip = 1 - smooth(q / 0.5); } yield* S.wait(0.7);
    push = 1; yield* S.hold('Hold to try the gate', 1.9, k => { open = smooth(k); }); yield* S.wait(1.6);
    // Nobody says anything. The cat goes through.
    S.par(D.catTo(a.x, a.z - 1.4, 0.9)); yield* S.wait(1.9); yield* S.fade(1, 0.9);
  }

  // ---- The station roof. They all sit on the edge and watch it get light. ----
  function* roof() {
    const morning = { late: true, thing: 'oven', asleep: ['onTime_44', 'quiet_please', 'hedge', 'kenlord9000', 'wrongshoes', 'Guest 7'], crust: null }; note('baker', morning);
    for (const q of need()) K.mend(q.id);
    K.settled(4.2); D.sky('fair', { wind: 3 }); D.sunset?.('ember'); S.later(() => D.sunset?.()); K.month = 4.5; S.dark = 1; for (const s of SITES) s.put(K); D.host.near(false);
    // The roof, not the platform under it: with his bike down on the road the game takes the ground he could be standing on (world.js, feetAt).
    const s = P.station, X = s.x + 4.23, low = D.world.feetAt(null), top = D.height(s.x, s.z), y = top + 0.02, at = u => s.z - u, face = Math.PI / 2; b.x = s.x; b.z = s.z; D.world.feetAt(low);
    const BACK = [[-0.27, 0.05, -0.24], [0.27, 0.05, -0.24]], LAP = [[-0.05, 0.2, 0.3], [0.06, 0.2, 0.31]], SIT = { hedge: BACK, wrongshoes: [BACK[0], null], 'Guest 7': LAP, Clerk: LAP, onTime_44: [LAP[0], null], Captain: [null, BACK[1]] };
    // Along the kerb, north to south; a gap beside him for the cat.
    const row = [[captain, -6.4], [onTime, -5.3], [guest7, -3.2], [hedgeP, -2.15], [ken, -1.15], [D.HIS, 0], [wrongshoes, 1.75], [clerk, 2.85], [quiet, 3.95], [bev, 5.05]], F = row.map(([who, u]) => { const f = D.folk(who, X, at(u), face, { sit: 'edge', rest: 0 }); f.y = y; for (let n = 0; n < 40; n++) f.step(0.05); if (who.at) { f.tag(who.name); K.who[who.name] = f; f.label.position.y = 1.3; } f.want.hands = SIT[who.name] ?? null; return f; }), of = who => F[row.findIndex(r => r[0] === who)];
    const M = D.folk(murph, X - 0.75, at(6.6), face, { rest: 3 }); M.y = y; const sun = V(X + 300, y + 40, s.z - 60); [...F, M].forEach(f => f.see(sun)); stop(of(guest7));
    D.cat.on = 'held'; const cat = D.cat.root; cat.position.set(X - 0.2, y, at(0.95)); cat.rotation.y = face; cat.visible = true; D.cat.q.lie = 0; S.par((function* () { let t = 0; for (;;) { const dt = yield; t += dt; D.cat.step(dt, 0, t); } })());
    let h = 4.2, rate = 0.012; S.par((function* () { for (;;) { const dt = yield; h = Math.min(6.5, h + rate * dt); K.hour = h; D.clock(h); } })());
    const E = (dx, dy, u) => V(X + dx, y + dy, at(u)), off = (who, words) => (function* () { const f = of(who); if (words) yield* K.line(`${who.name}: ${words}`); yield* S.wait(0.5); stop(f); })();
    // From behind, all of them against it.
    S.wide(true); S.par(S.shot([E(-7, 1.9, 0.6), E(20, 3.4, -1), 48], [E(-9.5, 3.1, -0.4), E(20, 3.0, 0.5), 48], 18)); yield* S.fade(0, 2.2); yield* S.wait(4.5); sound.song('robin', 0.4, 26); yield* S.wait(2.6); of(bev).see(of(clerk).at().setY(y + 0.8)); yield* S.line("Bev: That's a different one."); of(bev).see(sun); yield* S.wait(1.6); yield* S.line('Clerk: The sun is on time.'); yield* S.wait(1);
    // Their faces, as it reaches them.
    yield* S.fade(1, 0.35); rate = 0.008; h = Math.max(h, 4.5); S.par(S.shot([E(4.6, 0.9, 2.6), E(0, 0.55, 0.4), 46], [E(4.4, 0.8, -3.2), E(0, 0.55, -2.4), 46], 24)); yield* S.fade(0, 0.35); yield* S.wait(1.4);
    M.see(of(clerk).at().setY(y + 0.8)); yield* S.line('Murph: What did you do yesterday?'); of(clerk).see(M.at().setY(y + 1.6)); yield* S.wait(1.5); yield* S.line('Clerk: There was a tree.'); yield* S.wait(0.4); M.do('nod'); [M, of(clerk)].forEach(f => f.see(sun)); yield* S.wait(1.5);
    // One by one they have to go to work. They stop where they are.
    yield* off(onTime, 'got to go to work'); sound.song('chickadee', -0.4, 22); yield* S.wait(1.7); yield* off(quiet, 'me too'); yield* S.wait(1.5); yield* off(hedgeP, 'same time tomorrow'); yield* S.wait(1.4); yield* K.line('kenlord9000: five more min'); stop(of(ken)); yield* S.wait(1); yield* K.line('wrongshoes: dont do anything good while im'); stop(of(wrongshoes)); yield* S.wait(2);
    // Murph goes along behind the row with an armful of blankets.
    rate = 0.005;     yield* S.fade(1, 0.35); const gone = [wrongshoes, ken, hedgeP, guest7, onTime], wool = [0x9c4a3a, 0x4d6f8f, 0xe3b23c, 0x3f6b5c, 0x7a3f5c, 0xb8553a], stack = S.add(solid(wool.slice(0, 5).map((c, i) => [B(0.4, 0.055, 0.28), c, 0, i * 0.06, 0]))); let have = 5; const mh = V(0, 0, 0);
    const lay = (f, i) => { const z = blanket(wool[i], i % 2 ? 0xe9dcc0 : 0x2f3b46), k = f.g.userData.life.k; z.position.set(f.want.x - 0.02, y + 0.585 * k, f.want.z); z.rotation.y = face; z.on(0); S.add(z); return z; };
    const q0 = lay(of(quiet), 5); q0.on(1); M.want.x = X - 0.62; M.want.z = at(3.4); M.see(null); M.tick = () => { if (!have) { stack.visible = false; return; } M.want.hands = [[-0.16, 1.02, 0.36], [0.16, 1.02, 0.36]]; M.hand(0, mh); const c = Math.sin(M.g.rotation.y), d = Math.cos(M.g.rotation.y); stack.position.set(M.want.x + c * 0.42, y + 1.0, M.want.z + d * 0.42); stack.rotation.y = M.g.rotation.y; stack.scale.y = have / 5; };
    let cam = 3.4; S.par((function* () { for (;;) { const dt = yield; cam += (Math.max(-5.2, -(M.want.z - s.z)) - cam) * Math.min(1, dt * 0.9); S.look(E(3.9, 1.15, cam - 0.7), E(-0.1, 0.72, cam - 0.2), 44); if (stop1) return; } })()); let stop1 = false; S.par(S.fade(0, 0.5));
    for (const [i, who] of gone.entries()) {
      const f = of(who); yield* M.walk(X - 0.62, f.want.z, 1.05); M.want.face = face; yield* S.wait(0.35); M.want.squat = 0.55; yield* S.wait(0.3); have--; const z = lay(f, i); for (let t = 0; t < 0.75;) { t += yield; z.on(t / 0.75); } sound.tone({ type: 'triangle', freq: 150, len: 0.18, vol: 0.05, noise: 1 }); M.want.squat = 0; yield* S.wait(0.45);
    }
    M.want.hands = null; M.tick = null; stack.visible = false; yield* S.wait(0.4); stop1 = true;
    // Over the trees, where it ought to be. The first one that has gone right.
    yield* S.fade(1, 0.5); rate = 0.022; h = Math.max(h, 4.9); M.want.x = X - 0.9; M.want.z = at(6.3); M.want.face = face; M.see(sun); S.par(S.shot([E(-6, 1.7, -1.4), E(20, 4.2, 5.8), 54], [E(-16, 9.2, -3), E(20, 1.6, 7.5), 56], 10)); yield* S.fade(0, 0.7); sound.song('robin', 0.3, 30); yield* S.wait(8);
    // A few minutes after six by the clock under the eaves, and somebody comes up the stairs with something hot.
    yield* S.fade(1, 0.5); h = 6.07; rate = 0.006; const bread = K.keep('loaf', () => { const g = solid([[new THREE.SphereGeometry(1, 16, 10).scale(0.13, 0.1, 0.2), 0xb9722f, 0, 0.1, 0], ...[-0.09, 0, 0.09].map(z => [new THREE.SphereGeometry(1, 10, 6).scale(0.085, 0.02, 0.022), 0xe9c48a, 0, 0.19 - Math.abs(z) * 0.25, z, 0, 0.5, 0]), [B(0.4, 0.012, 0.5), 0xf0ebe0, 0, 0.012, 0, 0, 0.2, 0]]); return g; }), steam = K.keep('steam', () => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }), 6); m.frustumCulled = false; return m; });
    const PB = D.folk(pell, X - 1.5, at(8.6), Math.PI / 2 + Math.PI / 2, { rest: 0 }); PB.y = y; PB.want.hands = [[-0.13, 1.08, 0.36], [0.13, 1.08, 0.36]]; let carried = true; const ph = V(0, 0, 0), sm = new THREE.Object3D();
    S.par((function* () { let t = 0; for (;;) { t += yield; if (carried) { PB.hand(0, ph); const c = Math.sin(PB.g.rotation.y), d = Math.cos(PB.g.rotation.y); bread.position.set(PB.g.position.x + c * 0.4, ph.y + 0.02, PB.g.position.z + d * 0.4); bread.rotation.y = PB.g.rotation.y + Math.PI / 2; } for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; sm.position.copy(bread.position); sm.position.x += 0.05 * Math.sin(i * 2.1 + u * 4); sm.position.y += 0.2 + 0.42 * u; sm.position.z += 0.07 * Math.cos(i * 1.7); sm.scale.setScalar(Math.sin(Math.PI * u) * (0.6 + u)); sm.updateMatrix(); steam.setMatrixAt(i, sm.matrix); } steam.instanceMatrix.needsUpdate = true; } })());
    S.par(S.shot([E(3.3, -1.2, 6.9), E(-0.6, -0.92, 7.72), 26], [E(4.6, 1.5, 4.4), E(-1.2, 0.75, 4.9), 48], 5.5)); S.par((function* () { yield* S.wait(1.6); yield* PB.walk(X - 1.5, at(2.2), 1.15); })()); yield* S.fade(0, 0.5); yield* S.wait(6);
    S.look(E(3.1, 1.15, 0.9), E(-0.3, 0.62, 0.6), 46); yield* PB.walk(X - 0.78, at(0.52), 1.1); PB.want.face = face; yield* S.wait(0.35); PB.want.squat = 0.8; PB.want.hands = [[-0.13, 0.5, 0.45], [0.13, 0.5, 0.45]]; yield* S.wait(0.8); carried = false; bread.position.set(X - 0.26, y + 0.01, at(0.5)); PB.want.hands = null; PB.want.squat = 0; D.cat.q.headYaw = -0.9; of(D.HIS).see([X - 0.26, y + 0.1, at(0.5)]); yield* S.wait(1.9); of(D.HIS).see(PB.at().setY(y + 1.5)); PB.do('nod'); yield* S.wait(1.6);
    // She has a place. His own eyes, then, as long as he likes.
    yield* S.fade(1, 0.5); PB.want.x = X; PB.want.z = at(-4.25); PB.want.sit = 'edge'; PB.see(sun); for (let n = 0; n < 40; n++) PB.step(0.05); S.wide(false); D.sky('clear', { wind: 3 }); of(D.HIS).g.visible = false; rate = 0.012; M.want.x = X - 1.2; M.want.z = at(-1.6); M.want.face = face; M.see(sun);
    const eye = D.eyes({ x: X - 0.02, z: s.z, face: face + 0.26, h: 0.86, pitch: 0.03, fov: 60, turn: [1.6, 0.8], speed: 0.8 }); eye.at.y = y + 0.86; const lap = K.keep('lap', () => { const g = new THREE.Group(); g.add(solid([[C(0.075, 0.09, 0.46, 10).rotateX(Math.PI / 2), 0x35557a, -0.11, 0.1, 0.26], [C(0.075, 0.09, 0.46, 10).rotateX(Math.PI / 2), 0x35557a, 0.11, 0.1, 0.26]])); return g; }); lap.visible = false; D.host.near(true);
    S.par((function* () { for (;;) { const dt = yield; eye.aim(dt, 0.8); eye.see(); } })()); yield* S.fade(0, 0.8); yield* S.wait(1.6);
    // Bread. What is left of it is his to finish, or the cat's, if he looks that way.
    const bite = S.add(solid([[new THREE.SphereGeometry(1, 10, 7).scale(0.042, 0.03, 0.05), 0xf0dcb0, 0, 0, 0], [new THREE.SphereGeometry(1, 10, 6, 0, 6.2832, 0, 1.5708).scale(0.046, 0.034, 0.054), 0xb9722f, 0, 0.004, 0]])), hand = S.add2arm(-1); bite.visible = false; let bp = null; S.par((function* () { for (;;) { yield; if (!bp) { hand.hide(); bite.visible = false; continue; } bite.visible = true; bite.position.copy(bp()); bite.rotation.y = eye.yaw; hand.grip(bite.position, eye.p(0.34, -0.55, 0.12), V(0, 1, 0), 0.04, 0.7); } })());
    const LOW = [0.3, -0.52, 0.3], SEEN = [0.12, -0.17, 0.42], LIPS = [0.0, -0.13, 0.13], move = function* (a, b, secs) { for (let q = 0; q < secs;) { q += yield; const k = smooth(q / secs); bp = () => eye.p(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); } }, crunch = () => { for (let i = 0; i < 3; i++) sound.tone({ type: 'triangle', freq: 1500 - 300 * i, len: 0.03 + 0.02 * i, vol: 0.05, noise: 1 }); };
    yield* S.press('Have some'); yield* move(LOW, SEEN, 0.7); yield* S.wait(0.8); yield* move(SEEN, LIPS, 0.45); crunch(); bite.scale.setScalar(0.7); yield* move(LIPS, SEEN, 0.6); yield* S.wait(1.4); D.meow(0.03);
    let crust = 'him', was = null; for (yield; ;) { const c = eye.yaw - face - 0.26 > 0.8, u = input.using + c; if (u !== was) { was = u; S.hint(S.btn('go', c ? 'Give the cat the crust' : 'Go home')); } if (input.press) { if (!c) break; crust = 'cat'; S.hint(); const a = V(0, 0, 0), to = V(X - 0.08, y + 0.2, at(0.72)); a.copy(eye.p(...SEEN)); for (let q = 0; q < 1.1;) { const dt = yield; q += dt; const k = smooth(q / 1.1), e = Math.min(1, dt * 5); eye.yaw += (face + 1.5 - eye.yaw) * e; eye.pitch += (-0.66 - eye.pitch) * e; bp = () => a.clone().lerp(to, k); } D.cat.q.headYaw = -0.5; yield* S.wait(0.5); crunch(); bp = null; D.meow(0.04); yield* S.wait(1.6); yield* S.press('Go home'); break; } yield; }
    S.hint(); if (bp) { yield* move(SEEN, LIPS, 0.4); crunch(); bp = null; }
    // What really happened, for whoever asks her later (chapter nine).
    note('baker', { ...morning, crust }); yield* S.fade(1, 2.2); D.host.near(false); yield* S.wait(0.5);
  }

  // ---- The real gate, that same morning, with the trash. ----
  function* trash() {
    S.dark = 1; D.sun(null); D.sky('clear', { wind: 0 }); D.host.month(10.3); D.clock(7.55); const a = P.gate, y = D.height(a.x, a.z), g = gateAt(true); b.x = a.x; b.z = a.z;
    const HOME = { kit: { ...D.HIS.kit, over: 'windbreaker', head: 'none', bottoms: 'work-pants', shoes: 'boots' }, look: D.HIS.look }, him = D.folk(HOME, a.x + 0.05, a.z + 7.2, Math.PI, { rest: 0 }), bag = S.add(solid([[new THREE.IcosahedronGeometry(0.24, 2).scale(1, 1.12, 0.92), 0x23262b, 0, -0.3, 0], [new THREE.ConeGeometry(0.08, 0.16, 8), 0x2b2f35, 0, -0.03, 0], [C(0.035, 0.02, 0.05, 8), 0xd9b23c, 0, 0.0, 0]])), hp = V(0, 0, 0); let held = true;
    inPlaster(him);
    him.want.hands = [[-0.06, 1.12, 0.27], null]; him.tick = () => { him.hand(1, hp); if (held) bag.position.copy(hp); };
    const bin = S.add(solid([[C(0.3, 0.25, 0.88, 14), 0x7d868e, 0, 0.44, 0], [C(0.315, 0.315, 0.04, 14), 0x6a727a, 0, 0.86, 0], [C(0.255, 0.255, 0.02, 14), 0x2b2f34, 0, 0.885, 0], ...[0.2, 0.4, 0.6].map(h => [C(0.268 + h * 0.05, 0.268 + h * 0.05, 0.02, 14), 0x6a727a, 0, h, 0])])); const bx = a.x - 1.1, bz = a.z - 1.35, mitt = S.add(lostGlove()); mitt.position.set(a.x + 1.15, y + 1.16, a.z - 0.05); mitt.rotation.y = 2.5; bin.position.set(bx, D.height(bx, bz), bz);
    const cx = a.x - 0.62, cat = D.cat.root; D.cat.on = 'held'; cat.visible = true; cat.position.set(cx - 0.55, y + 1.14, a.z); cat.rotation.y = 0.5; S.par((function* () { let t = 0; for (;;) { const dt = yield; t += dt; D.cat.step(dt, 0, t); } })());

    S.wide(true); S.par(S.shot([D.ground(a.x + 3.1, a.z + 3.6, 1.75), [a.x - 0.1, y + 0.9, a.z + 0.4], 50], [D.ground(a.x + 2.7, a.z + 3.1, 1.7), [a.x - 0.3, y + 0.85, a.z - 0.2], 47], 13)); S.par(S.fade(0, 1.6));
    yield* S.wait(0.8); yield* him.walk(a.x + 0.12, a.z + 0.85, 1.05);
    // The cat is looking at the hinge before he touches it.
    D.cat.q.headYaw = -0.9; him.want.hands = [[-0.06, 1.12, 0.27], [0.24, 1.0, 0.44]]; held = false; bag.position.set(him.want.x + 0.5, D.height(him.want.x + 0.5, him.want.z + 0.1) + 0.53, him.want.z + 0.1); yield* S.wait(0.7);
    yield* swing(g, 0, -1, 1.7, false); yield* S.wait(0.9); him.see([a.x + 0.6, y + 0.7, a.z]); yield* S.wait(1); yield* swing(g, -1, -0.12, 1.3, false); yield* S.wait(0.35); yield* swing(g, -0.12, -1, 1.4, false); yield* S.wait(1.2);
    yield* S.line('Good gate.', 1.9); him.see(null); held = true; him.want.hands = [[-0.06, 1.12, 0.27], null]; yield* S.wait(0.4); yield* him.walk(a.x + 0.05, a.z - 0.8, 1.05); yield* him.walk(bx + 0.5, bz, 1); him.want.face = -Math.PI / 2; yield* S.wait(0.25); him.want.hands = [[-0.06, 1.12, 0.27], [0.05, 1.42, 0.5]]; yield* S.wait(0.5); held = false; for (let v = 0; bag.position.y > bin.position.y + 0.95;) { const dt = yield; v += 9.8 * dt; bag.position.y -= v * dt; bag.position.x += (bx - bag.position.x) * dt * 8; bag.position.z += (bz - bag.position.z) * dt * 8; } sound.thunk(); him.want.hands = [[-0.06, 1.12, 0.27], null]; yield* S.wait(1.2); yield* S.fade(1, 1.2);
  }

  // ---- The morning after, in the game. Little crews in hi-vis vests are all over town, fixing whatever was missed. ----
  function* vests() {
    S.later(() => note('murph', 'squeak'));
    const VEST = [['afro', 5, 168, 'bucket'], ['bun', 1, 162, 'transit-cap'], ['short', 3, 182, 'mill-cap'], ['curly', 4, 174, 'transit-cap'], ['long', 2, 166, 'bucket'], ['buzz', 0, 178, 'mill-cap']].map(([hair, skin, height, head], i) => ({ kit: { ...D.HIS.kit, head, top: ['tee-cream', 'pocket-tee-navy', 'flannel-green'][i % 3], over: 'hi-vis', bottoms: ['dickies-khaki', 'work-pants'][i % 2], shoes: 'work-boots' }, look: { ...D.HIS.look, hair, skin, height, beard: 'none', hairColor: ['black', 'grey', 'dark', 'auburn'][i % 4] } }));
    const LINES = ["Good morning! Don't mind us.", 'Good morning! So sorry about the noise. There isn\'t any yet.', "Good morning! We're fixing this. Do you know what it is?", 'Good morning! Have we met? How lovely.', "Good morning! Everything is exactly as it was. We're told.", 'Good morning! You must be new.', 'Good morning! Were you here last night? Was there one?'];
    yield* D.free(function* () {
      K.settled(8.6); D.sky('fair', { wind: 6 }); D.host.month(4.5); K.hour = 8.6; for (const s of SITES) s.put(K); gateAt();
      const a = P.gate; D.place(a.x + 1.5, a.z - 5, -Math.PI / 2); D.show('none'); let met = 0, i = 0;
      const cone = () => solid([[B(0.34, 0.03, 0.34), 0x2a2c30, 0, 0.015, 0], [new THREE.ConeGeometry(0.13, 0.5, 12), 0xf07a24, 0, 0.27, 0], [C(0.075, 0.1, 0.09, 12), 0xf4f1e8, 0, 0.27, 0]]);
      // A crew: three round something, cones about it, each at a job.
      const team = (x, z, face, what) => {
        const F = [[1.0, 0.1], [-0.75, 0.75], [-0.35, -1.05]].map(([u, v], j) => { const n = i++, fx = x + u * Math.cos(face) + v * Math.sin(face), fz = z - u * Math.sin(face) + v * Math.cos(face), f = D.folk(VEST[n % VEST.length], fx, fz, D.toward(fx, fz, x, z), { rest: j, squat: j === 1 ? 0.8 : 0 }); let t = n; f.see([x, D.height(x, z) + 0.6, z]); if (j === 0) f.tick = dt => { t += dt; const q = Math.sin(t * 4); f.want.hands = f.greet > 0 ? null : [[-0.12 + 0.07 * q, 1.05, 0.42], [0.12 + 0.07 * q, 0.98, 0.42]]; if (f.greet > 0) f.greet -= dt; }; return f; });
        for (const [u, v] of [[1.9, 1.3], [-1.9, 1.2], [-1.7, -1.7], [1.8, -1.6]]) { const c = S.add(cone()); c.position.copy(D.ground(x + u, z + v)); }
        if (what) { what.position.copy(D.ground(x, z)); what.rotation.y = face; S.add(what); }
        const say = LINES[Math.floor(i / 3) % LINES.length]; let said = false;
        S.par((function* () { for (;;) { yield; const q = D.me(), d = Math.hypot(q.x - x, q.z - z); if (!said && d < 9) { said = true; met++; F.forEach((f, j) => { f.see([q.x, D.height(q.x, q.z) + 1.5, q.z]); f.greet = 2.2; S.par((function* () { yield* S.wait(j * 0.25); f.do('wave'); })()); }); S.say(`Crew: ${say}`); yield* S.wait(4); F.forEach(f => f.see([x, D.height(x, z) + 0.6, z])); } } })());
      };
      const post = () => { const g = new THREE.Group(); g.add(solid([[C(0.05, 0.06, 1.1, 8), 0x8a5a36, 0, 0.55, 0], [B(0.8, 0.34, 0.04), 0xf2c21c, 0, 1.05, 0.05], [B(0.6, 0.05, 0.045), 0x26282c, 0, 1.12, 0.052], [B(0.44, 0.05, 0.045), 0x26282c, 0, 1.0, 0.052]])); return g; }, crate = () => solid([[B(0.7, 0.4, 0.45), 0xc9402f, 0, 0.2, 0], [B(0.72, 0.05, 0.47), 0xa9301f, 0, 0.42, 0], [C(0.02, 0.02, 0.4, 6).rotateZ(Math.PI / 2), 0x2a2c30, 0, 0.5, 0]]);
      const R = P.street.route, near = n => { const q = R[Math.min(n, R.length - 2)], r = R[Math.min(n + 1, R.length - 1)], t = D.toward(q[0], q[1], r[0], r[1]); return [q[0] + Math.cos(t) * 4.6, q[1] - Math.sin(t) * 4.6, t - Math.PI / 2]; };
      team(...near(1), crate()); team(...near(3), post()); team(...near(5), crate()); team(P.square.x + 6, P.square.z + 9, 0, post()); team(P.station.x + 11, P.station.z - 6, 0, crate());
      for (const s of SITES) if (!s.need && !K.is(s.id)) { const q = s.at(P, D); team(q.x, q.z, q.face, crate()); }   // whatever you missed, they have in hand
      // Murph, coming the other way. Every turn of the pedals.
      const back = R.map(q => [q[0], q[1]]).slice(1, 9).reverse(), C1 = D.cyclist(murph, CITY[1]); C1.g.visible = false; let crank = 0, rode = false, over = 0, t = 0;
      D.goal('Look round town', { x: R[7][0], z: R[7][1] });
      for (;;) {
        const dt = yield; t += dt; const q = D.me();
        if (!rode && (met >= 2 || t > 150)) { const line = D.spread(back, 2); let c = -1; for (let n = 0; n < line.length; n++) if (Math.hypot(line[n][0] - q.x, line[n][1] - q.z) < 58 && c < 0) c = n; const from = c < 0 ? null : line.slice(c); if (from?.length > 20) { rode = true; C1.g.visible = true; C1.go(from.map(p => [p[0] + 1.2, p[1] + 1.2]), { v: 4 }); C1.v = 4; } }
        if (rode) {
          const d = Math.hypot(C1.x - q.x, C1.z - q.z), n = Math.floor(C1.pose.crank / Math.PI); if (n !== crank && C1.v > 0.4) { crank = n; squeak(sound, n ? 1.12 : 0.94, 0.05 * Math.max(0, 1 - d / 55)); }
          if (d < 7) over = Math.max(over, 0.01); if (over) over += dt; if (over > 0.8 && !C1.said) { C1.said = 1; S.say('Murph: Morning.'); } if (over > 8.5 || C1.stopped) break;
        }
      }
      D.goal(null); yield* S.wait(1.5);
    }, { hour: 8.6, month: 4.5 });
  }

  const out = [{ id: 'limit', run: limit }, { id: 'broken', run: broken }];
  SITES.forEach((_, i) => out.push({ id: `out${i + 1}`, run: round }, { id: `mend${i + 1}`, run: mend }));
  return [...out, { id: 'gate', run: theGate }, { id: 'roof', run: roof }, { id: 'trash', run: trash }, { id: 'morning', run: vests }];
}
