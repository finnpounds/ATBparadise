// The two things you do for yourself on the day off on High Flange (march.js): a few basic tricks on Dee's spare kendama, and a longboard, stood up, down the end of the long road. Finn, 2026-12-30, playing it: "High flange feels so rushed when
// you get there in the story. You should be able to actually ride the longboard, not just ride down on your butt. And you should have to do a few kendama tricks. Just basic ones." Both are the game's own (kendama.js; skating.js by way of
// longroadMoments.js), and both are yours to keep. Whoever was past them already finds Dee waiting with each: missed(). Nothing here can be failed. The words are DAYOFF in earlywords.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { createDama } from '../second/props.js';
import { KENS, getKen, owned } from '../kendamas.js';
import { yourBoard } from '../gearout.js';
import { HOBBY } from '../hobbyTowns.js';
import { choose } from '../cloud.js';
import { label } from '../pad.js';
import { kit as boards } from '../longroadMoments.js';
import { people, note, noted, COAT, PEOPLE } from './kit.js';
import { DAYOFF as W } from './earlywords.js';

const PI = Math.PI, SKIN = { sleeve: 0x2f56a8 };
// One asked for at a time, and where the ball is when it is done (kendama.js STATES).
const TRICKS = [['big', 'on_big'], ['small', 'on_small'], ['base', 'on_base'], ['spike', 'spiked']];
const ENOUGH = 8;                                   // misses at one trick (or something else landed), and it is let go (as in toy.js)
// Along Long Spoke Road, in meters from the top. The stop is learned where it is easy, 4 in a hundred: from is where you are set down, line Dee's chalk. The run is from higher up, over the best of it: top, then two pairs of tight bends (tight: from
// where to put a foot down for each) and out where it eases again, end.
const ROAD = { from: 1572, line: 1650, top: 890, tight: [1178, 1372], end: 1765 };
const DEE = { name: 'Dee', kit: { ...PEOPLE.Dee.kit, head: 'pro-tec' }, look: PEOPLE.Dee.look, goofy: true };

// ppl: people() of whoever's scene it is. lit(hour): how the island and you are for it, as a scene of the day; with no hour it is in the middle of a free stretch (missed), and leaves nothing behind it.
export function dayoff(D, K, ppl, lit = null) {
  const { S, V, input, height, sound, state, b } = D, { talk, murmur, folk, face } = ppl, using = w => label(w[input.using] ?? w.keys);
  const lights = []; const dress = hour => { if (hour !== null) return lit(hour); window.hobbyTowns.folk(false); D.show('none'); lights.push(S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a62, 0.45))); };
  const say = (l, secs = 1.8) => { murmur('Dee', l.replace(/^\w+: /, '')); S.say(l, secs); };

  // ---- Big Cup's square, with Dee's spare. ----
  function* cups(hour) {
    dress(hour); const q = set(D, K, { x: -40, z: -8.6 }, { exact: true, yaw: PI }), e = q.at(0.4, 0), d = q.at(-0.9, 2.1), m = q.at(1.5, 2.3), dee = folk('Dee', d.x, d.z, q.yaw + PI), mo = folk('Mo', m.x, m.z, q.yaw + PI), cast = { Dee: dee, Mo: mo }, E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: 0.02, turn: [1.3, 0.7], fov: 56 }), arm = K.hand(SKIN);
    for (const F of [dee, mo]) { F.want.face = D.toward(F.want.x, F.want.z, e.x, e.z); F.see(E.at); } K.eyes(E, 0.6); S.dark = 1; yield* S.fade(0, 0.6); yield* talk(E, cast, hour === null ? W.spare[1] : W.spare); dee.do('give'); yield* S.press(W.take); sound.pickup?.();
    E.shut = true; const at = V(e.x, height(e.x, e.z), e.z), dama = createDama(D.scene, { sound, arm, colour: KENS.blue.c }); S.later(() => dama.drop()); D.buttons('kendama'); D.host.near(true);
    let landed = false, misses = 0, all = 0;
    const play = dt => { landed = false; for (const v of dama.step(dt * (misses > 4 ? 0.72 : misses > 1 ? 0.85 : 1), input.dama(), at, q.yaw)) { if (v.type === 'land') { landed = true; input.rumble(0.2, 0.6, 60); } if (v.type === 'miss') misses++; } dama.view(S, at, 62); };
    const rest = function* (secs) { for (let t = 0; t < secs;) { const dt = yield; t += dt; play(dt); } };
    play(0.016);
    for (const [id, state0] of TRICKS) {
      let u = ''; misses = 0; S.top(`<b style="font-size:1.7em">${W.tricks[id]}</b> &nbsp; ${all + 1} of ${TRICKS.length}`);
      for (;;) { if (u !== input.using) S.hint(using(W.how[id])); u = input.using; play(yield); if (landed) { if (dama.k.state === state0) break; misses++; } if (misses >= ENOUGH) { say(W.near); break; } }
      S.hint(); if (misses < ENOUGH) { sound.tone({ type: 'triangle', freq: 660 + 110 * all, len: 0.18, vol: 0.05 }); mo.do('cheer'); const l = W.got[id]; murmur(l.slice(0, 2) === 'Mo' ? 'Mo' : 'Dee', l); S.say(l, 1.8); } all++; yield* rest(1.7);
    }
    S.top(); S.say(''); yield* S.fade(1, 0.35); dama.drop(); D.buttons(null); D.host.near(false); if (!owned(state).length) getKen(state, 'blue'); note('cups');
    E.shut = false; K.eyes(E, 0.6); yield* S.fade(0, 0.35); yield* talk(E, cast, hour === null ? W.keep[0] : W.keep); yield* S.fade(1, 0.5); E.shut = true; dee.leave(); mo.leave();
  }

  // ---- Stood up. Off you push, lean, and a foot down to stop at the chalk; then all the rest of it behind Dee, as many times as you like. ----
  function* stands(hour, late = null) {
    Object.assign(state, { kit: { ...state.kit, ...COAT.kit }, look: { ...state.look, ...COAT.look } }); dress(hour); D.show('none'); const Q = boards(D, { ...K, from: { bike: () => D.bare ?? {}, you: () => COAT } }), had = state.skate; S.later(() => { if (!had && !noted('stood')) delete state.skate; });
    const by = Q.road.at(ROAD.line + 2, 4.6), dee = folk('Dee', by.x, by.z, by.h - PI / 2 - 0.5); const chalk = Q.chalk(ROAD.line); S.par((function* () { while (!dee.gone) { dee.see(V(b.x, b.y + 1.3, b.z)); yield; } })());
    S.dark = 1; let n = 0;
    for (; n < 3; n++) {
      Q.on(ROAD.from, 0, 0.3); let u = '', part = 0, t = 0, still = 0, far = false; S.par(S.fade(0, 0.5));
      yield* Q.down({ to: ROAD.line + 40, v0: 3, name: W.chalk, until: () => still > 0.4 || far, each: (dt, s, v) => {
        const p = v < 3.4 && part < 1 ? 0 : s > ROAD.line - 34 ? 2 : 1; if (p > part) { part = p; t = 0; } t += dt; const w = `${part}${input.using}${part === 1 && t > 5}`; if (w !== u) { u = w; S.hint(part === 1 && t > 5 ? '' : using([W.push, W.lean, W.foot][part])); }
        still = s > ROAD.from + 30 && v < 0.7 ? still + dt : 0; far = s > ROAD.line + 14;
      } });
      S.hint(); if (!far) break; say(W.over[n]); yield* Q.settle(1.6); yield* S.fade(1, 0.4);
    }
    if (n < 3) { say(W.stopped); dee.do('cheer'); yield* Q.settle(1.8); yield* S.fade(1, 0.4); } dee.leave();
    // And the run, from higher up. Dee slows for a bend before you have to, and is never far ahead.
    const bend = q => { let k = 0; for (let i = 0; i < 40; i += 4) k = Math.max(k, Math.abs(Q.road.at(q + i).k)); return Math.sqrt(5.5 / Math.max(k, 0.012)); };
    for (let go = 0; ; go++) {
      Q.on(ROAD.top, 3, 0.4); const her = Q.roll(DEE, { s: ROAD.top + 9, side: -0.4, v: 4 }); let said = go ? 9 : 0, out = 0, u = ''; S.par(S.fade(0, 0.5)); if (!go) say(W.after, 2);
      yield* Q.down({ to: ROAD.end, v0: 5, name: W.follow, each: (dt, s, v) => {
        out += dt; her.step(dt); const w = 10 + 0.5 * v, off = her.s - s, left = ROAD.end + 8 - her.s; her.want.v = Math.min(Math.max(3, Math.min(bend(her.s), v + (w - off) * 0.5)), Math.sqrt(3 * Math.max(0.02, left))); her.want.tuck = her.want.v > 9 ? 1 : 0; her.want.side = 1.7 * Math.sin(her.s * 0.04);
        const near = ROAD.tight.some(q => s > q && s < q + 60), k = go ? '' : near ? `foot${input.using}` : out > 1.5 && out < 8 ? `tuck${input.using}` : ''; if (k !== u) { u = k; S.hint(k ? using(near ? W.slow : W.tuck) : ''); }
        const at = [ROAD.top + 120, ROAD.tight[0] - 6, ROAD.tight[1] + 150]; if (said < at.length && s > at[said]) say(W.way[said++]);
      } });
      S.hint(); yield* Q.settle(2.2); yield* S.fade(1, 0.4); Q.off(); her.away(); D.show('none');
      // Off them, at the bottom.
      const c = Q.road.at(ROAD.end + 2, 0.6), g = Q.road.at(ROAD.end + 4.4, -0.5), F = folk('Dee', g.x, g.z, g.h + PI), E = D.eyes({ x: c.x, z: c.z, face: c.h, h: 1.6, pitch: 0, turn: [1.3, 0.6], fov: 50 }); K.eyes(E, 0.6); F.see(E.at); yield* S.fade(0, 0.4); murmur('Dee', W.again.slice(5)); S.say(W.again, 3);
      let pick = null; choose(W.ask, '', W.picks.map(p => [p, '']), '', { back: 1 }).then(i => { pick = i; input.done?.(); }); while (pick === null) yield; if (pick === 0) { yield* S.fade(1, 0.4); F.leave(); E.shut = true; continue; }
      const given = state.skate?.mine?.includes('downhill'); yourBoard(state, 'downhill'); note('stood'); if (late) { D.clock(late.hour); yield* talk(E, { Dee: F }, late.words); yield* S.wait(0.3); } if (!given) yield* talk(E, { Dee: F }, W.yours);      // (Dee gives it you before the ride: sits, march.js. Not to whoever comes to it from missed())
      yield* S.fade(1, 0.6); E.shut = true; F.leave(); S.drop(chalk); break;
    }
  }

  // ---- For anybody the day off was over for before there was any of this: Dee, in the square and at the top of the road, till you have been. In a free stretch. ----
  const spots = () => ({ cups: { x: -37.6, z: 3 }, stood: { x: HOBBY.top.wheel.stand.x + 2.4, z: HOBBY.top.wheel.stand.z + 3.4 } }), left = () => ['cups', 'stood'].filter(k => !noted(k));
  const jobs = () => left().map(k => ({ id: `off-${k}`, title: W.missed[k].title, note: W.missed[k].note, at: spots()[k] }));
  function* missed(hour) {
    if (!HOBBY.top?.wheel) return; let pick = null; const at = spots(), F = {}, off = {};
    for (const k of left()) { const p = at[k]; F[k] = folk('Dee', p.x, p.z, k === 'cups' ? PI : 0.4); off[k] = D.offer(p, W.missed[k].take, () => { pick = k; }, 4.5); }
    while (left().length) { yield; const k = pick; pick = null; if (!k) continue; off[k](); F[k].leave(); yield* D.aside(function* () { yield* k === 'cups' ? cups(null) : stands(null); while (lights.length) S.drop(lights.pop()); window.hobbyTowns.folk(true); const p = k === 'cups' ? { x: -36, z: -3, h: 0.2 } : endOf(D); D.clock(hour); D.place(p.x, p.z, p.h) }); told(k); }
  }
  const told = k => S.par((function* () { yield* S.wait(1.2); S.say(label((k === 'cups' ? W.ken : W.board)[input.using] ?? W.ken.keys), 6); })());
  return { cups, stands, missed, jobs, told };
}
// The same on a visit, or in May (about.js, fair.js): the island is dressed already.
export const beside = D => { const K = handy(D); return dayoff(D, K, people(D, K)); };
// Where the ride leaves you, with the bike.
const endOf = D => { const Q = boards(D, { from: { bike: () => ({}), you: () => COAT } }), p = Q.road.at(ROAD.end + 2, 2.6); return { x: p.x, z: p.z, h: p.h + PI }; };
