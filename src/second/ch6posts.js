// The outposts of Second Best Day Ever's chapter 6: what he wished for, learned where it lives, from whoever lives there, in the weather it wants. Each is the
// whole game with the story watching: nothing counts against anybody, and he can put the controller down out there or at the gate, done or not. Beside
// them, whenever the Captain isn't fishing: what the wind is doing up on Kite Hill, a small job of nobody's asking. What is out there that shouldn't be is thereIs.
import { solid, C, B } from './props.js';
import { MADE } from './cast.js';
import { note, noted } from './save.js';
import { HOLES } from '../venues.js';
import { parkBench } from '../publicMesh.js';

const TEE = { x: -574.5, z: 15.5, face: -0.9 }, QUAY = { x: -384, z: 440, face: -1.57 }, LIGHT = { x: -744, z: -156 }, KITE = { x: -63.5, z: 556.6 };

// The lighter he couldn't find, on the bench he mended. Nothing points at it.
export function thereIs(D, what) {
  if (what === 'bench') { const p = D.P.bench, o = D.S.add(parkBench()); o.position.set(p.x, D.height(p.x, p.z), p.z); o.rotation.y = p.face; }
  if (what === 'lighter' && noted('lighter') === 'gone') { const p = D.P.bench, o = D.S.add(solid([[C(0.0125, 0.0125, 0.06, 12), 0xd23c2e, 0, 0, 0], [C(0.0128, 0.0128, 0.014, 12), 0xc9ccd0, 0, 0.037, 0], [B(0.008, 0.006, 0.018), 0xd23c2e, 0, 0.044, 0.004]])); const s = Math.sin(p.face), c = Math.cos(p.face); o.position.set(p.x + c * 0.02, D.height(p.x, p.z) + 0.499, p.z - s * 0.02); o.rotation.set(0, p.face + 0.7, Math.PI / 2, 'YXZ'); }
}

export function posts(D) {
  const { S, P, state, height, clock, sound } = D, n = id => state.trophies?.n?.[id] ?? 0, near = (p, r) => { const q = D.me(); return Math.hypot(q.x - p.x, q.z - p.z) < r; };

  // Out at the gate, over there, and off. run is the outpost's own.
  function* out(run, { hour, month, sky, wind, daynight = false, busy = null }) {
    D.host.month(month); D.sky(sky, { wind }); D.place(P.gate.x, P.gate.z - 2.6, Math.PI / 2 * 3); S.dark = 1;
    yield* D.free(function* () {
      let over = false; const end = () => { over = true; }, me = D.me();
      if (daynight) { state.clock = hour; clock(null); }
      if (D.crossing) { D.crossing = false; S.par(strolls()); }
      thereIs(D, 'bench'); thereIs(D, 'lighter'); S.par(jobs(busy));
      // The gate is home, once he has been away from it.
      S.par((function* () { while (near(P.gate, 40)) yield; D.offer(P.gate, 'put the controller down', end, 5); })());
      S.par(run(end)); while (!over) yield;
    }, { hour, month, daynight });
    D.sky();
  }
  // From the right to the left, in front of the wheel, and gone behind the hedge.
  function* strolls() { const b = D.me(), f = D.b.heading, s = Math.sin(f), c = Math.cos(f), at = (a, r) => [b.x + s * a - c * r, b.z + c * a + s * r]; D.catSit(...at(3.1, 5), f + Math.PI / 2); yield* S.wait(1.1); yield* D.catTo(...at(3.3, -9), 1.15); D.cat.on = 'away'; }

  // Somebody to talk to: lines in turn, the last one again and again.
  const talks = (F, sets, words) => { let i = 0, on = false; return D.offer(() => F.want, words, () => { if (on) return; on = true; const l = typeof sets === 'function' ? sets() : sets[Math.min(i++, sets.length - 1)]; S.par((function* () { yield* D.talk(F, l); on = false; })()); }, 2.8); };
  const home = (at, end, words = 'Home, whenever you like') => { D.goal(words, P.gate); D.offer(at, 'put the controller down', end, 3); };
  const wait = function* (f) { while (!f()) yield; };

  // ---- Sundown Field: wind. Murph caddies. ----
  function* disc(end) {
    const F = D.folk(MADE.murph, TEE.x, TEE.z, TEE.face, { rest: 1 }), from = n('discgolf'); D.goal('Sundown Field', TEE);
    let off = talks(F, [['It isn’t what you throw at.', 'It’s what you throw through.'], ['There was no wind here on Tuesday.', 'There was no Tuesday.'], ['I’ll carry something, if you like.']], 'talk to Murph');
    yield* wait(() => near(TEE, 14) || n('discgolf') > from); yield* D.talk(F, ['I’ll caddie.', 'I don’t know what it is.']); D.goal('Three holes with Murph', TEE);
    const says = [['It went left.', 'It wanted to.'], ['Mine would have gone in.', 'I haven’t got one.'], ['That’s three.', 'There are more. Nobody’s stopping you.']];
    for (let k = 0; k < 3; k++) {
      yield* wait(() => n('discgolf') > from + k); const h = HOLES[(k + 1) % HOLES.length], q = D.me(), x = h.tee[0] + 4.5, z = h.tee[1] + 4;
      if (Math.hypot(F.want.x - x, F.want.z - z) > 1) S.par((function* () { yield* S.wait(1.5); yield* F.walk(x, z, 2.1); F.want.face = Math.atan2(h.basket[0] - x, h.basket[1] - z); })());
      if (k < 2) D.goal('Three holes with Murph', h.tee && { x: h.tee[0], z: h.tee[1] }, `${k + 1} of 3`); S.par(D.talk(F, says[k]));
    }
    off(); home(() => F.want, end);
  }

  // ---- The harbor wall: rain, the first there has been. The Captain has never been out in it. ----
  function* lure(end) {
    const F = D.folk(MADE.captain, QUAY.x, QUAY.z, QUAY.face, { rest: 0 }), from = state.fishing?.total ?? 0; D.goal('The harbor', QUAY);
    let off = talks(F, [['Been expecting this.', 'Couldn’t have told you what it was.'], ['You put that on the end, and they think it’s something.'], ['Everybody’s indoors. I went and looked.', 'They’re all at the windows.']], 'talk to the Captain');
    yield* wait(() => near(QUAY, 13)); yield* D.talk(F, ['They only come up when it does this.', 'Stop at the edge and drop a line in.']); D.goal('Catch one', QUAY);
    yield* wait(() => (state.fishing?.total ?? 0) > from); yield* D.talk(F, ['That’s a fish.', 'I’d only heard.']); off(); home(() => F.want, end);
  }

  // ---- The lighthouse: the sun stays where it is until Ida has her pictures. Then it goes. ----
  function* camera(end) {
    const at = { x: LIGHT.x + 17, z: LIGHT.z + 9 }, F = D.folk(MADE.ida, at.x, at.z, 1.1, { rest: 1 }), town = window.ownTown?.of('lighthouse')[0]?.g.userData; town?.open?.(1); D.goal('The lighthouse', at);
    const look = D.V(0, 0, 0), to = D.V(0, 0, 0), sun = () => { const s = D.scene.children.find(o => o.isDirectionalLight); return to.copy(s.position).sub(s.target.position).normalize(); }, toward = (x, y, z) => to.set(x, y, z).sub(D.camera.position).normalize();
    const want = [['the light', () => look.dot(toward(LIGHT.x, height(LIGHT.x, LIGHT.z) + 10, LIGHT.z)) > 0.9, 'That’s the one for the front.'], ['the sun', () => { const s = sun(), d = Math.hypot(s.x, s.z) * Math.hypot(look.x, look.z) || 1; return (s.x * look.x + s.z * look.z) / d > 0.9; }, 'It’s never held still for me.'], ['Ida', () => { const d = toward(F.want.x, F.want.y + 1.2, F.want.z); return look.dot(d) > 0.93; }, 'Oh. Well. Somebody ought to be in it.']];
    const left = () => want.filter(w => !w.got), words = () => `For Ida’s book: ${left().map(w => w[0]).join(', ')}`;
    const off = talks(F, () => !near(at, 60) ? ['It’ll wait.'] : left().length ? [`I still need ${left()[0][0] === 'Ida' ? 'one with somebody in it' : left()[0][0]}.`] : ['Look at it go.'], 'talk to Ida');
    yield* wait(() => near(at, 16)); yield* D.talk(F, ['I’m making a book of what there is.', 'It’s been like this for hours. I think it’s waiting for you.', 'Use mine.']); off();
    D.goal(words(), at, '0 of 3'); let taken = state.photos ?? 0;
    const lend = D.offer(() => F.want, 'use Ida’s camera', () => D.host.activities.takePicture(), 4.5);
    while (left().length) {
      yield; if ((state.photos ?? 0) <= taken) continue; taken = state.photos; D.camera.getWorldDirection(look);
      const hit = left().find(w => w[1]()); if (hit) { hit.got = true; S.say(hit[2]); } else S.say('That’s a good one. It isn’t in the book yet.');
      D.goal(words(), at, `${3 - left().length} of 3`);
    }
    lend(); D.goal(null); yield* S.wait(2.2); F.see([LIGHT.x - 80, 10, LIGHT.z]); yield* S.line('It can go now.', 1.8);
    D.rush({ hour: 19.6, hours: 0.16, on: () => going }); let going = 1; S.par((function* () { yield* S.wait(13); going = 0; })());
    yield* S.wait(9); town?.light?.(null); home(() => F.want, end);
  }

  // ---- The birches: a clear night, and somewhere to put the tent. Somebody with no house has come along. ----
  function* tent(end) {
    const c = state.camp ??= { shelter: null, bag: false, left: false, nights: 0, sites: [], wild: 0 }; Object.assign(c, { shelter: 'tent', bag: true, left: false });
    const p = P.tent, from = n('camp'), F = D.folk(MADE.murph, p.x + 3.4, p.z + 4.2, 0.6, { rest: 3 }); D.goal('The birches', p);
    let off = talks(F, [['Everybody else has gone in.', 'I noticed I didn’t know where I go.']], 'talk to Murph'), pitched = 0;
    const put = D.offer(p, 'pitch the tent', () => { D.host.activities.pitch(); }, 6);
    yield* wait(() => near(p, 14) || n('camp') > from); if (n('camp') === from) { yield* D.talk(F, ['I’ve found a flat bit.', 'It’s very good. It’s flat all over.']); D.goal('Pitch the tent', p); }
    yield* wait(() => n('camp') > from); put(); off(); D.goal(null); F.want.rest = 0; yield* S.wait(5); yield* D.talk(F, ['How many are there?']); F.see([p.x - 60, 220, p.z + 20]); yield* S.wait(4); yield* S.line('I got to four hundred and lost my place.', 2.8);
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
    if (busy === 'lure') return;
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
    disc: () => out(disc, { hour: 15, month: 2.6, sky: 'fair', wind: 15 }), lure: () => out(lure, { hour: 10, month: 1.8, sky: 'rain', wind: 5, busy: 'lure' }), camera: () => out(camera, { hour: 19.6, month: 5.2, sky: 'high', wind: 3 }),
    tent: () => out(tent, { hour: 20.6, month: 4.6, sky: 'clear', wind: 2, daynight: true }), glider: () => out(glider, { hour: 14.2, month: 4.2, sky: 'fair', wind: 8 }),
  };
}
