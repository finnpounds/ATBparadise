// The dominoes table under the sixth lamp on Lamp Lane, once its light is mended: Dot and Walt, and as many games as you like. Finn, 2026-12-28: "You got to be able to play dominoes after that light is fixed on little Ringham."
// The game is Explore's own (dominoTable.js). Nothing waits for it and nothing asks for it: it's on the button at the table, in every free stretch on the island, whatever Dot and Walt are doing elsewhere. They come and sit down in the black.
import * as THREE from 'three';
import { table } from '../owners/things.js';
import { solid, B } from '../second/solid.js';
import { SIDE } from './words.js';

const PI = Math.PI, W = SIDE.bones;

// at: the table, and which way it lies. signs(): Dot's side quest at the same table, whose own business with her comes first.
// mission: puts it on the list of missions, or (null) takes it off. who(name, place, more): somebody there while the island is yours (sides.js).
export const played = s => (s.dominoes?.won ?? 0) + (s.dominoes?.lost ?? 0) + (s.dominoes?.drawn ?? 0);
export function bones(D, { at: [x, z, f], signs, folk, who: there, murmur, stand, keep, part, mission }) {
  const { S, V, sound, input, state, height } = D, side = (a, b = 0) => [x + Math.cos(f) * a + Math.sin(f) * b, z - Math.sin(f) * a + Math.cos(f) * b], y = height(x, z) + 0.762;
  stand(table(), x, z, f); const [,, yours] = [side(0.98), side(-0.98), side(0, 0.8)].map(p => stand(solid([[B(0.42, 0.42, 0.42), 0x8a6640, 0, 0.21, 0], [B(0.44, 0.04, 0.44), 0xb98a52, 0, 0.42, 0]]), ...p, f));
  if (part === 'dusk') stand(new THREE.PointLight(0xffc27a, 6, 9, 1.1), x, z, 0, 2.6);
  // The first evening it is on the list till you have had one game with them, won or lost; and they are sat there, both of them (Finn, 2026-12-29: "they weren't at the table and the game isn't completing the mission after a game").
  let asked = part === 'dusk' && !played(state); if (asked) mission({ title: W.name, note: W.note, at: { x, z } });
  if (part === 'dusk') for (const [n, a, turn, high] of [['Dot', 0.98, -PI / 2, 0.72], ['Walt', -0.98, PI / 2, 0.8]]) if (!D.about?.[n] || D.about[n].gone) { const F = there(n, [...side(a), f + turn], { sit: 1, seat: 0.44, feet: [0, 0.42] }); F.high = high; F.see(V(x, y, z)); }
  // The boneyard, face down.
  stand(solid(Array.from({ length: 14 }, (_, i) => [B(0.056, 0.013, 0.112), 0xe9e0c8, (i % 7 - 3) * 0.085 + 0.012 * Math.sin(i * 5), 0.768, (i > 6 ? 0.07 : -0.07) + 0.012 * Math.cos(i * 3), 0, 0.25 * Math.sin(i * 7)])), x, z, f);

  const busy = () => { const s = signs(); return s && !s.done && (!s.told || (s.got?.length ?? 0) > 2); };
  const say = (l, who) => { const n = l.split(':')[0]; murmur(n, l); for (const F of Object.values(who)) F.see(n === F.name ? V(...side(0, 0.9)).setY(y + 0.6) : null); S.say(l, 2.6); };
  const play = function* () {
    const { openTable } = yield* load(), was = { ...D.about }, gone = Object.entries(was).filter(([n, F]) => (n === 'Dot' || n === 'Walt') && !F.gone).map(([, F]) => F);
    const sit = (n, a, turn, high) => { const F = folk(n, ...side(a), f + turn, { sit: 1, seat: 0.44, feet: [0, 0.42] }); F.high = high; return F; }, who = { Dot: sit('Dot', 0.98, -PI / 2, 0.72), Walt: sit('Walt', -0.98, PI / 2, 0.8) }; D.about = was;
    let on = true; S.par((function* () { while (on) { for (const F of gone) F.g.visible = false; yield; } })());
    const rec = state.dominoes ??= { won: 0, lost: 0, drawn: 0 }, games = () => played(state), [ex, ez] = side(0, 1.7), eye = V(ex, y + 0.95, ez), to = V(x, y - 0.32, z); D.show('none'); yours.visible = false;      // (the stool you are on)
    S.par((function* () { while (on) { S.look(eye, to, 56); yield; } })());
    const G = openTable({ rival: 'Dot', state, earn: n => { state.caps += n; sound.caps?.(); }, sound: { clack: () => sound.tock(0.8) } }), up = document.createElement('div'); let off = false, n = games(), won = rec.won, lost = rec.lost;
    up.style.cssText = 'position:fixed;z-index:62;right:max(3vw,env(safe-area-inset-right));top:12vh;padding:1.4vh 2.4vh;border-radius:9px;background:#24355ee0;color:#fff;font:600 clamp(15px,2.4vh,22px) system-ui,sans-serif;cursor:pointer'; up.addEventListener('click', () => { off = true; }); document.body.append(up); const shut = () => { on = false; up.remove(); G.close(); }; S.later(shut);
    let using = ''; yield* S.fade(0, 0.5); const lines = n ? [W.again[n % W.again.length]] : W.first; S.par((function* () { for (const l of lines) { say(l, who); yield* S.wait(2.8); } })());
    while (!off) {
      const dt = yield; if (using !== input.using) { using = input.using; up.innerHTML = using === 'touch' ? W.up : S.btn('alt', ` ${W.up}`); }
      G.frame(dt, { x: input.stick.x, held: using !== 'touch' && input.held }); if (input.alt) off = !G.back();      // (△ steps back out of choosing an end first; fingers and a mouse tap the tiles)
      if (games() !== n) { n = games(); if (rec.won > won) say(W.won[rec.won % 3], who); else if (rec.lost > lost) say(W.lost[rec.lost % 3], who); won = rec.won; lost = rec.lost; if (asked) { asked = false; mission(null); S.par((function* () { yield* S.wait(2.8); if (on) S.say(W.over, 4); })()); } keep(); }
    }
    S.par((function* () { yield* S.wait(0.4); shut(); })()); yield* S.fade(1, 0.4); shut(); for (const F of Object.values(who)) F.leave(); for (const F of gone) F.g.visible = true; yours.visible = true;
  };
  const load = function* () { let m = null; import('../dominoTable.js').then(o => { m = o; }); while (!m) yield; return m; };
  let sat = false; D.offer(() => busy() ? null : { x, z }, W.take, () => { sat = true; }, 3.4);      // (one offer that stays, ahead of anything Dot has to say there)
  S.par((function* () { for (;;) { yield; if (sat) { yield* D.aside(play); sat = false; } } })());
}
