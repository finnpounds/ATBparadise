// Mo and Walt on the first island, in Story mode (docs/story-mode.md): a first disc and a first rod for whoever stops, in nobody's way, from the first evening on. Finn, 2026-12-27: "the hobbies need to be introduced earlier".
// What they say is in words.js (MO, WALT); lend.js has when. put(): who stands there for this free stretch. jobs(who): their lines on the list of missions.
import { set } from '../momentStage.js';
import { HOLES } from '../venues.js';
import { give } from './tools.js';
import { lending } from './lend.js';
import { people, note, noted } from './kit.js';
import { MO, WALT, DAY, SIDE } from './words.js';
import { NINE, spoken } from './sidelist.js';
import { load } from '../second/save.js';
import { danaOut } from './firstbike.js';

export const BOTH = ['mo', 'walt'], now = id => spoken(id, { part: load().part, step: load().step, told: k => noted(k + 'Told') });      // now(id): whether anybody sends you there yet
export function lenders(D, K) {
  const { S, P, V, sound } = D, { murmur, folk, fishing } = people(D, K);
  const T = HOLES[0].tee, toBasket = Math.atan2(HOLES[0].basket[0] - T[0], HOLES[0].basket[1] - T[1]), moAt = () => ({ x: T[0] + Math.cos(toBasket) * 3.4 - Math.sin(toBasket) * 1, z: T[1] - Math.sin(toBasket) * 3.4 - Math.cos(toBasket) * 1 });
  const chat = function* (name, F, lines) { for (const w of lines) { const at = D.me(); F.see(V(at.x, at.y + 1.5, at.z)); if (w.startsWith(name)) murmur(name, w); yield* S.line(w); } F.see(null); };
  const holes = () => Object.keys(D.state.discHoles ?? {}).length, fish = () => D.state.fishing?.total ?? 0;
  // Somebody with a thing to lend: they ask, you have it, and once it has gone right it's yours. had(): you have one already, lent, bought or found, and they still ask. won(): it has gone right, once; nobody has thrown or caught anything here before.
  function* lender({ key, F, at, W, had, lend, won, keep }) {
    const away = () => !!window.school?.here?.(F.name), there = () => away() ? null : at; S.par((function* () { for (;;) { F.g.visible = !away(); yield; } })());      // (teaching you somewhere: school.js draws them there)
    if (!noted(key)) {
      if (!noted(key + 'Told')) {
        yield* D.taken(there, DAY.take[key], 4.5); const q = lending({ had: had(), won: !!won() }); yield* chat(F.name, F, (!noted('lift') && W.early?.[q.says]) || W[q.says]);
        if (q.closes) { note(key); keep?.(); D.host.save?.(); return yield* lender({ key, F, at, W }); }
        if (q.lends) { lend(); sound.pickup(); } note(key + 'Told', q.lends ? 'lent' : 'own'); S.say(q.lends ? W.how : W.go, 6);
      }
      // (Asked again only from close by: a step away the button is for the tee, or the water.)
      let nudge = 0, asked = false; const off = D.offer(there, DAY.take[key], () => { asked = true; }, 1.8); while (!won()) { nudge += yield; if (asked) { asked = false; nudge = 0; yield* chat(F.name, F, W.mid); } if (nudge > 45) { nudge = -60; const m = D.me(); if (Math.hypot(m.x - at.x, m.z - at.z) < 25) yield* chat(F.name, F, W.mid); } }
      off(); note(key); yield* S.wait(1.6); keep?.(); yield* chat(F.name, F, noted(key + 'Told') === 'own' ? W.done.filter((w, i) => i !== 1) : W.done); D.host.save?.();
    }
    for (;;) { yield* D.taken(there, DAY.take[key], 4.5); yield* chat(F.name, F, (!noted('lift') && W.early?.after) || W.after); }
  }
  const at = { mo: moAt(), walt: { x: P.quay.x, z: P.quay.z } };
  return {
    jobs: (who = BOTH) => who.flatMap(k => { const { line } = lending({ told: noted(k + 'Told'), done: noted(k) }), W = DAY[k]; return line && now(k) ? [{ id: k, group: NINE.tutorial.includes(k) ? SIDE.nine : 'People', title: line === 'then' ? W.then : !noted('lift') && W.early || W.title, note: line === 'then' ? W.how : W.note, at: at[k] }] : []; }),
    put(who = BOTH) {
      const st = D.state; S.par(danaOut(D, { folk, chat, hobday: () => now('hobday') }));
      if (who.includes('mo')) {
        const m = at.mo, mo = folk('Mo', m.x, m.z, toBasket + 0.5); mo.name = 'Mo';
        S.par(lender({ key: 'mo', F: mo, at: m, W: MO, had: () => st.gear.discs.length > 1, lend: () => { st.gear.discs.push('buzzz'); st.gear.disc = 'buzzz'; }, won: holes, keep: () => give(st, 'pump') }));
      }
      if (who.includes('walt')) {
        const q = set(D, K, P.quay, { exact: true, yaw: P.quay.face }), w = q.at(1.05, 0.55), walt = folk('Walt', w.x, w.z, q.yaw - 0.75); walt.name = 'Walt';
        let pole = (st.fishing?.rods.length ?? 0) > 1 ? null : fishing(walt); walt.want.hands ??= null;
        S.par(lender({ key: 'walt', F: walt, at: { x: w.x, z: w.z }, W: WALT, had: () => st.fishing.rods.length > 1, lend: () => { st.fishing.rods.push('featherlight'); st.fishing.rod = 'featherlight'; if (pole) S.drop(pole); pole = null; walt.want.hands = null; }, won: fish }));
      }
    },
  };
}
