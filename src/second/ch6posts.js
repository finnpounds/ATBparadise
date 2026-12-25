// The outposts of Second Best Day Ever's chapter 6: what he wished for, learned where it lives, from whoever lives there, in the weather it wants. Each is the
// whole game with the story watching: nothing counts against anybody, and he can put the controller down out there or at the gate, done or not. Beside
// them, whenever the Captain isn't fishing: what the wind is doing up on Kite Hill, a small job of nobody's asking. What is out there that shouldn't be is thereIs.
import { trophies } from '../awards.js';
import { solid, C, B } from './props.js';
import { MADE } from './cast.js';
import { note, noted } from './save.js';
import { HOLES } from '../venues.js';
import { CAMPSITES } from '../camp.js';
import { parkBench } from '../publicMesh.js';

const QUAY = { x: -384, z: 440, face: -1.57 }, KITE = { x: -63.5, z: 556.6 };

// The lighter he couldn't find, on the bench he mended. Nothing points at it.
export function thereIs(D, what) {
  if (what === 'bench') { const p = D.P.bench, o = D.S.add(parkBench()); o.position.set(p.x, D.height(p.x, p.z), p.z); o.rotation.y = p.face; }
  if (what === 'lighter' && noted('lighter') === 'gone') { const p = D.P.bench, o = D.S.add(solid([[C(0.0125, 0.0125, 0.06, 12), 0xd23c2e, 0, 0, 0], [C(0.0128, 0.0128, 0.014, 12), 0xc9ccd0, 0, 0.037, 0], [B(0.008, 0.006, 0.018), 0xd23c2e, 0, 0.044, 0.004]])); const s = Math.sin(p.face), c = Math.cos(p.face); o.position.set(p.x + c * 0.02, D.height(p.x, p.z) + 0.499, p.z - s * 0.02); o.rotation.set(0, p.face + 0.7, Math.PI / 2, 'YXZ'); }
}

export function posts(D) {
  const { S, P, state, height, clock, sound } = D, n = id => trophies(state).n[id] ?? 0, near = (p, r) => { const q = D.me(); return Math.hypot(q.x - p.x, q.z - p.z) < r; };

  // Out at the gate, over there, and off. run is the outpost's own.
  function* out(run, { hour, month, sky, wind, daynight = false, busy = null }) {
    D.host.month(month); D.sky(sky, { wind }); D.place(P.gate.x, P.gate.z - 2.6, Math.PI / 2 * 3); S.dark = 1;
    yield* D.free(function* () {
      let over = false; const end = () => { over = true; }, me = D.me();
      if (daynight) { state.clock = hour; clock(null); }
      if (D.crossing) { D.crossing = false; S.par(strolls()); }
      thereIs(D, 'bench'); thereIs(D, 'lighter'); S.par(jobs(busy)); S.par(core());
      // The gate is home, once he has been away from it.
      S.par((function* () { while (near(P.gate, 40)) yield; D.offer(P.gate, 'put the controller down', end, 5); })());
      S.par(run(end)); while (!over) yield;
    }, { hour, month, daynight });
    D.sky();
  }
  // The apple Murph had: once it is down to the core the core can go. Where it came down is kept (`core`), and nobody says a word about it.
  function* core() {
    while (noted('apple') !== 'his' || state.bite > 0) yield;
    if (noted('core')) return;
    const me = () => { const q = D.me(); return { x: q.x, z: q.z }; }, down = p => note('core', { x: p.x, z: p.z }); let gone = false;
    const off = D.offer(me, 'throw the core', () => { gone = true; const q = me(), a = D.camera.getWorldDirection(D.V(0, 0, 0)), heading = Math.atan2(a.x, a.z); window.appletree?.throwCore ? window.appletree.throwCore({ ...q, y: height(q.x, q.z) + 1.3, z: q.z, heading }, down) : down({ x: q.x + Math.sin(heading) * 14, z: q.z + Math.cos(heading) * 14 }); }, 9);
    while (!gone) yield; off();
  }
  // From the right to the left, in front of the wheel, and gone behind the hedge.
  function* strolls() { const b = D.me(), f = D.b.heading, s = Math.sin(f), c = Math.cos(f), at = (a, r) => [b.x + s * a - c * r, b.z + c * a + s * r]; D.catSit(...at(3.1, 5), f + Math.PI / 2); yield* S.wait(1.1); yield* D.catTo(...at(3.3, -9), 1.15); D.cat.on = 'away'; }

  // Somebody to talk to: lines in turn, the last one again and again.
  const talks = (F, sets, words) => { let i = 0, on = false; return D.offer(() => F.want, words, () => { if (on) return; on = true; const l = typeof sets === 'function' ? sets() : sets[Math.min(i++, sets.length - 1)]; S.par((function* () { yield* D.talk(F, l); on = false; })()); }, 2.8); };
  const home = (at, end, words = 'Home, whenever you like') => { D.goal(words, P.gate); D.offer(at, 'put the controller down', end, 3); };
  const wait = function* (f) { while (!f()) yield; };

  // ---- Sundown Field: wind. Murph caddies. ----
  // Hole 1's tee, not the one nearest wherever he happens to stand: a round begun at hole 5 is over after two. Begun at another all the same (every tee offers it),
  // the goal and he go by the hole really being played (activities.discHole), and round again to the first after the last.
  function* disc(end) {
    const by = i => { const h = HOLES[i], f = Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), s = Math.sin(f), c = Math.cos(f); return { x: h.tee[0] - s * 1.2 - c * 5, z: h.tee[1] - c * 1.2 + s * 5, face: f, tee: { x: h.tee[0], z: h.tee[1] }, basket: h.basket }; };   // a step back and to the right of the tee: out of the throw, and out of the way of its prompt
    const T = by(0), F = D.folk(MADE.murph, T.x, T.z, T.face, { rest: 1 }), from = n('discgolf'); D.goal('Sundown Field', T.tee);
    let off = talks(F, [['It isn’t what you throw at.', 'It’s what you throw through.'], ['There was no wind here on Tuesday.', 'There was no Tuesday.'], ['I’ll carry something, if you like.']], 'talk to Murph');
    yield* wait(() => near(T.tee, 14) || n('discgolf') > from); yield* D.talk(F, ['I’ll caddie.', 'I don’t know what it is.']); D.goal('Three holes with Murph', T.tee);
    const says = [['It went left.', 'It wanted to.'], ['Mine would have gone in.', 'I haven’t got one.'], ['That’s three.', 'There are more. Nobody’s stopping you.']];
    let leg = 0;
    for (let k = 0; k < 3; k++) {
      yield* wait(() => n('discgolf') > from + k); const next = by(((D.host.activities.discHole() ?? k) + 1) % HOLES.length), { x, z } = next;
      if (k < 2 && Math.hypot(F.want.x - x, F.want.z - z) > 1) {
        // One walk at a time: a hole is often done before he has got to the tee, and two walks pull him both ways. The last hole he follows to its basket.
        const on = ++leg, go = (function* () { yield* S.wait(1.5); yield* F.walk(x, z, 2.1); F.want.face = next.face; if (k) { yield* S.wait(5); yield* F.walk(next.basket[0] + 4, next.basket[1] + 3, 1.6); } })();
        S.par((function* () { let r = go.next(); while (!r.done && leg === on) r = go.next(yield); })());
      }
      if (k < 2) D.goal('Three holes with Murph', next.tee, ` · ${k + 1} of 3`); S.par(D.talk(F, says[k]));
    }
    off(); if (noted('apple')) return home(() => F.want, end);
    D.goal('Home, whenever you like', P.gate);                                    // not from beside Murph until the apple is handed over: the same button would skip it
    yield* S.wait(6); leg++;
    // He brings it over, once the disc is put away: the third basket is a long way from anywhere he would be waiting. Ridden off from, he stands there till you are back.
    for (let dt = 0; ; dt = yield) {
      const q = D.me(), W = F.want, dx = q.x - W.x, dz = q.z - W.z, d = Math.hypot(dx, dz), act = D.host.activities; if (d > 90 || (act.busy() && !act.onFoot())) continue;
      W.face = Math.atan2(dx, dz); if (d < 2.6) break; const s = Math.min(d - 2.5, 2.6 * dt); W.x += dx / d * s; W.z += dz / d * s;
    }
    yield* D.talk(F, ['This was on the ground.', 'It isn’t mine.']); D.host.activities.hand('apple'); note('apple', 'his'); home(() => F.want, end);
  }

  // ---- The harbor wall: rain, the first there has been. The Captain has never been out in it. ----
  function* lure(end) {
    const F = D.folk(MADE.captain, QUAY.x, QUAY.z, QUAY.face, { rest: 0 }), from = state.fishing?.total ?? 0; D.goal('The harbor', QUAY);
    let off = talks(F, [['Been expecting this.', 'Couldn’t have told you what it was.'], ['You put that on the end, and they think it’s something.'], ['Everybody’s indoors. I went and looked.', 'They’re all at the windows.']], 'talk to the Captain');
    yield* wait(() => near(QUAY, 13)); window.fishing?.teach(); off(); D.goal('Catch one', QUAY);
    // From anywhere by him the button is the rod until there is a fish; the first is certain, and each step of it is told (angling.js teach).
    const act = D.host.activities, free = () => !act.busy() || act.onFoot(), cast = D.offer(() => (free() ? QUAY : null), 'drop a line in', () => { const q = D.me(); act.fishAt(q.x, q.z) || act.fishAt(QUAY.x, QUAY.z); }, 9);
    yield* D.talk(F, ['They only come up when it does this.', 'Drop a line in.']);
    yield* wait(() => (state.fishing?.total ?? 0) > from); cast(); yield* D.talk(F, ['That’s a fish.', 'I’d only heard.']); D.goal('Home, whenever you like', P.gate); yield* wait(free); home(() => F.want, end);
  }

  // ---- The lighthouse: the sun stays where it is until Ida has her pictures. Then it goes. ----
  function* camera(end) {
    const tower = window.ownTown?.of('lighthouse')[0]?.g, LIGHT = tower?.position ?? { x: -846, z: -170 }, town = tower?.userData;
    // Where she stands: dry, clear, and on the land side, so that the tower and the sun are both past her.
    const dry = (x, z) => D.world.surfaceAt(x, z) !== 'water' && !D.world.blocked(x, z, 0.4), at = [[1.7, 9], [1.1, 18], [1.1, 14], [0.6, 15], [1.6, 15], [1.1, 11], [0.3, 12], [2, 12], [0, 14], [2.6, 13]].map(([a, d]) => ({ x: LIGHT.x + Math.sin(a) * d, z: LIGHT.z + Math.cos(a) * d })).find(q => dry(q.x, q.z) && height(q.x, q.z) > height(LIGHT.x, LIGHT.z) - 1.5) ?? { x: LIGHT.x + 9, z: LIGHT.z + 6 }, F = D.folk(MADE.ida, at.x, at.z, 1.1, { rest: 1 }); town?.open?.(1); D.goal('The lighthouse', at);
    const look = D.V(0, 0, 0), to = D.V(0, 0, 0), sun = () => { const s = D.scene.children.find(o => o.isDirectionalLight); return to.copy(s.position).sub(s.target.position).normalize(); }, toward = (x, y, z) => to.set(x, y, z).sub(D.camera.position).normalize();
    const want = [['the light', () => look.dot(toward(LIGHT.x, height(LIGHT.x, LIGHT.z) + 7, LIGHT.z)) > 0.88, 'That’s the one for the front.'], ['the sun', () => { const s = sun(), d = Math.hypot(s.x, s.z) * Math.hypot(look.x, look.z) || 1; return (s.x * look.x + s.z * look.z) / d > 0.9; }, 'It’s never held still for me.'], ['Ida', () => { const d = toward(F.want.x, F.want.y + 1.2, F.want.z); return look.dot(d) > 0.93; }, 'Oh. Well. Somebody ought to be in it.']];
    const left = () => want.filter(w => !w.got), words = () => `Ida’s book: ${left().map(w => w[0]).join(', ')}`;
    yield* wait(() => near(at, 16)); yield* D.talk(F, ['I’m making a book of what there is.', 'It’s been like this for hours. I think it’s waiting for you.', 'Use mine.']);
    D.goal(words(), at, ' · 0 of 3'); let taken = state.photos ?? 0;
    const lend = D.offer(() => F.want, 'use Ida’s camera', () => D.host.activities.takePicture(), 4.5);
    while (left().length) {
      yield; if ((state.photos ?? 0) <= taken) continue; taken = state.photos; D.camera.getWorldDirection(look);
      const hit = left().filter(w => w[1]()); hit.forEach(w => { w.got = true; }); if (hit.length) S.say(hit.length > 2 ? 'That’s all of it. In one.' : hit.length > 1 ? 'Two in one. I didn’t know you could.' : hit[0][2]); else S.say('That’s a good one. It isn’t in the book yet.');
      D.goal(words(), at, ` · ${3 - left().length} of 3`);
    }
    lend(); D.goal(null); yield* S.wait(2.2); F.see([LIGHT.x - 80, 10, LIGHT.z]); yield* S.line('It can go now.', 1.8);
    D.rush({ hour: 18.5, hours: 0.17, on: () => going }); let going = 1; S.par((function* () { yield* S.wait(13); going = 0; })());
    yield* S.wait(9); town?.light?.(null); home(() => F.want, end);
  }

  // ---- Kite Hill, late: a clear night, and somewhere to put the tent. Somebody with no house has come along. ----
  function* tent(end) {
    const c = state.camp ??= { shelter: null, bag: false, left: false, nights: 0, sites: [], wild: 0 }; Object.assign(c, { shelter: 'tent', bag: true, left: false });
    // The camp on Kite Hill, with a ring to sit round and all of the sky: the nearest to where the kites go up, since new camps come and go with the woods.
    const far = q => Math.hypot(q.x - KITE.x, q.z - KITE.z), p = CAMPSITES.reduce((a, q) => a && far(a) < far(q) ? a : q, null) ?? P.tent, s = Math.sin(p.facing ?? 0), k = Math.cos(p.facing ?? 0);
    const from = n('camp'), F = D.folk(MADE.murph, p.x + k * 3.6 + s * 1.5, p.z - s * 3.6 + k * 1.5, (p.facing ?? 0) - 1.6, { rest: 3 }); D.goal('Kite Hill', p);
    let off = talks(F, [['Everybody else has gone in.', 'I noticed I didn’t know where I go.']], 'talk to Murph'), pitched = 0;
    const put = D.offer(p, 'pitch the tent', () => { D.host.activities.pitch(); }, 6);
    yield* wait(() => near(p, 14) || n('camp') > from); if (n('camp') === from) { yield* D.talk(F, ['I’ve found a flat bit.', 'It’s very good. It’s flat all over.']); D.goal('Pitch the tent', p); }
    yield* wait(() => n('camp') > from); put(); off(); D.goal(null); Object.assign(F.want, { rest: 0, x: p.x + k * 1.9, z: p.z - s * 1.9, face: (p.facing ?? 0) - Math.PI / 2, sit: 1, seat: 0.36, feet: [0.05, 0.5] }); F.want.y = height(F.want.x, F.want.z); yield* S.wait(5); yield* D.talk(F, ['How many are there?']); F.see([F.want.x + s * 60, F.want.y + 90, F.want.z + k * 60]); yield* S.wait(4); yield* S.line('I got to four hundred and lost my place.', 2.8);
    home(() => F.want, end, 'Stay till morning. Home, whenever you like');
  }

  // ---- Kite Hill: tall clouds. The clerk has come up from the station to announce it. ----
  function* glider(end) {
    const at = { x: KITE.x + 5.5, z: KITE.z - 4.5 }, F = D.folk(MADE.clerk, at.x, at.z, 0.3, { rest: 0 }), from = state.glides?.n ?? 0; D.goal('Kite Hill', KITE);
    const off = talks(F, [['Now boarding, all rows.', 'There is one row.'], ['We regret there is no trolley.']], 'talk to the clerk');
    yield* wait(() => near(KITE, 14)); yield* D.talk(F, ['The two fifteen.', 'Calling at everywhere.']); D.goal('Fly', KITE);
    yield* wait(() => !near(KITE, 45) && window.flying?.on()); S.par(S.line('The two fifteen has departed. That has never happened.', 3)); D.goal(null);
    yield* wait(() => (state.glides?.n ?? 0) > from); off(); yield* S.wait(2); const q = D.me(); home({ x: q.x, z: q.z }, end);
  }

  // ---- The Captain is about to leave. He wants to know about the wind. ----
  function* jobs(busy) {
    // Whoever isn't in the middle of it is at home, as ever.
    const live = (id, x, z, face, sets, more) => { if (busy !== id) talks(D.folk(MADE[id], x, z, face, more), sets, `talk to ${id[0].toUpperCase() + id.slice(1)}`); };
    live('pell', -176, 175, 0.5, [['It says here there’s a berry that’s blue.', 'I’ve read it twice.'], ['The wheel goes round on its own. I’ve stopped asking.']], { rest: 1 });
    live('dot', 690, 108, -1.2, [['First light’s at five. I’ve been up since before there was one.'], ['You get the good seat. They’re all the good seat.']], { rest: 2 });
    live('bev', -33.5, -385.2, 0.5, [['Coffee’s on.', 'It’s still on.'], ['You’re the third person I’ve ever seen come up here.', 'The other two were you.']], { rest: 1 });
    live('otto', 47.4, -619.4, -1.2, [['Nearly ready.'], ['No. It’s gone the other way.']], { rest: 1 });
    if (busy === 'captain') return;
    const W = () => (state.wind?.speed ?? 0) * 2.237, F = D.folk(MADE.captain, QUAY.x, QUAY.z, QUAY.face), book = { x: QUAY.x + 0.4, z: QUAY.z - 4 }, log = () => noted('captain') ?? [];
    const o = S.add(solid([[C(0.24, 0.22, 0.75, 14), 0x7a5a3a, 0, 0.375, 0], [C(0.246, 0.246, 0.03, 14), 0x3b4148, 0, 0.2, 0], [C(0.246, 0.246, 0.03, 14), 0x3b4148, 0, 0.58, 0], [B(0.3, 0.03, 0.22), 0x2f4f6f, 0, 0.765, 0], [B(0.28, 0.01, 0.2), 0xf3ead6, 0, 0.782, 0]])); o.position.set(book.x, height(book.x, book.z), book.z); o.rotation.y = 0.4;
    let state0 = 'idle', wind = 0; let page = 0;
    D.offer(book, 'read the log', () => { const l = ['Left today.', ...log()]; S.say(l[page++ % l.length], 3); }, 1.9);
    D.offer(() => F.want, 'talk to the Captain', () => {
      if (state0 === 'asked') return void S.par(D.talk(F, ['Only the hill knows.']));
      if (state0 === 'idle') { state0 = 'asked'; S.par((function* () { yield* D.talk(F, ['I’m off. I’m leaving this minute.', 'What’s it doing up on Kite Hill?']); const was = D.goalNow?.(); D.goal('See what the wind is doing on Kite Hill', KITE); let seen = false; const off = D.offer({ x: KITE.x - 4, z: KITE.z + 2 }, 'hold up a finger', () => { seen = true; wind = W(); }, 7);
        while (!seen) yield; off(); state0 = 'back'; S.say(wind > 12 ? 'It’s blowing.' : wind < 5 ? 'Hardly any.' : 'Some.'); D.goal('Tell the Captain', QUAY); while (state0 === 'back') yield; D.goal(was?.goal ?? null, was?.target ?? null, was?.progress); })()); return; }
      if (state0 === 'back') { state0 = 'done'; const wet = state.weather.raining, kind = wet ? 'wet' : wind > 12 ? 'much' : wind < 5 ? 'little' : 'some', said = { wet: ['Wet?', 'No.'], much: ['Too much.'], little: ['Not enough.'], some: ['Hm.', 'That’s what it does before it does something else.'] }[kind], line = { wet: 'Rain. Stayed in to look at it.', much: `Wind ${Math.round(wind)}. Too much. Left tomorrow.`, little: `Wind ${Math.round(wind)}. Not enough. Left tomorrow.`, some: `Wind ${Math.round(wind)}. Suspicious. Left tomorrow.` }[kind];
        note('captain', [...log().filter(q => q !== line), line].slice(-6)); S.par((function* () { yield* D.talk(F, said); yield* S.line('Tomorrow, then.', 1.6); F.see([book.x, F.want.y + 0.8, book.z]); })()); return; }
      S.par(D.talk(F, ['Tomorrow, then.']));
    }, 2.8);
  }

  return {
    disc: () => out(disc, { hour: 15, month: 2.6, sky: 'fair', wind: 15 }), lure: () => out(lure, { hour: 10, month: 1.8, sky: 'rain', wind: 5, busy: 'captain' }), camera: () => out(camera, { hour: 18.5, month: 5.2, sky: 'high', wind: 3 }),
    tent: () => out(tent, { hour: 20.6, month: 4.6, sky: 'clear', wind: 2, daynight: true }), glider: () => out(glider, { hour: 14.2, month: 4.2, sky: 'fair', wind: 8 }),
  };
}
