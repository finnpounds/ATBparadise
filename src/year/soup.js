// The book, read on: chapter three of Standing Water as Story mode has it (docs/story-mode.md), as it stands there (src/water/soup.js) but for some of its words (PLAIN), and for a look at each of the two Emils
// before the lake. Don't rename the ids: they are asked for by name (check.mjs looks).
import * as SOUP from '../water/soup.js';
import { water, WALT, BEA, LEAF } from '../water/kit.js';
import * as T from '../water/things.js';
import { handy } from '../owners/scene.js';
import { catProp } from '../creature.js';
import { retold } from './retold.js';
import { PLAIN, TWO } from './words.js';
import { seen } from './peas.js';

export const { rider, start } = SOUP;
export function steps(D) {
  const all = SOUP.steps(D), run = id => retold(D, PLAIN.soup, all.find(q => q.id === id).run), ride = run('ride'), lunch = run('window'), home = run('home'), { S, P, V, off } = D;
  // Emil tells you what happened to Bea, and in the middle of it you see it (peas.js). What stands on the porch is out of sight for as long as that takes, and the porch's own weather comes back after.
  function* ask() {
    const { eyes, folk } = D, F = [], first = 'Emil: Last November I came in from the lake. She said, You’ve had your soup.', [peas, ...rest] = PLAIN.soup[first]; let E = null; D.eyes = q => (E = eyes(q)); D.folk = (...a) => { const f = folk(...a); F.push(f); return f; };
    const june = function* () { yield* S.fade(1, 0.5); E.shut = true; yield; S.wide(true); D.eyes = eyes; D.folk = folk; for (const f of F) f.g.visible = false; yield* seen(D, function* () { for (const f of F) f.g.visible = true; D.host.month(2.6); D.clock(12.4); D.sky('sunshower', { wind: 6 }); D.host.freshSky?.(); S.wide(false); E.shut = false; handy(D).eyes(E); yield* S.wait(0.2); yield* S.fade(0, 0.6); }); };
    try { yield* retold(D, { ...PLAIN.soup, [first]: [peas, june, ...rest] }, all.find(q => q.id === 'ask').run)(); } finally { D.eyes = eyes; D.folk = folk; }
  }
  // Their cat, by Bea's chair in November, looking at whoever comes.
  const cat = f => { const c = catProp('tuxedo'), q = { sit: 1, phase: 0, swing: 0, headYaw: 0, headDown: 0, tail: 0, bound: 0, pitch: 0, lie: 0 }, at = off(P.walt, 0.55, -1.0), y = P.walt.face; let t = 0, on = true; c.root.position.copy(at); c.root.rotation.y = y - 0.35; S.add(c.root); S.par((function* () { while (on) { t += yield; const to = f?.() ?? null; q.headYaw += ((to ? D.clamp(D.wrap(D.toward(at.x, at.z, to.x, to.z) - c.root.rotation.y), -1, 1) : 0.35 * Math.sin(t * 0.5)) - q.headYaw) * 0.08; q.tail = 0.5 * Math.sin(t * 1.7); c.pose(q); } })()); return () => { on = false; S.drop(c.root); }; };
  function* window() { const gone = cat(); yield* lunch(); gone(); }
  // One of them comes in to lunch, where somebody is waiting; and the other is at the lake, in the same afternoon.
  function* lake() {
    const Q = water(D, { month: 8.9, sides: { nov: { name: 'November', look: 3, sky: 'grey', wind: 6, wet: 0.4, air: [0.3, 0.33, 0.37, 0.92], leaf: LEAF.brown, flip: true, leads: 'here' } } }), p = P.walt; Q.set({ hour: 13.4, side: 'nov' }); Q.quiet(); D.show('none'); Q.chairs({ nov: true }, { nov: true });
    const from = off(p, 5.2, 1.6), to = off(p, 1.5, 0.75), c = off(p, 0, -0.42), F = D.folk(WALT, from.x, from.z, p.face + Math.PI, { rest: 0, hands: [[-0.16, 1.16, 0.3], null] }), B = D.folk(BEA, c.x, c.z, p.face, { sit: 1, seat: 0.42, feet: [0, 0.42] }), u = S.add(T.umbrella()), h = V(0, 0, 0), gone = cat(() => F.at()); let on = true;
    S.par((function* () { while (on) { F.hand(0, h); u.position.copy(h).y -= 0.06; u.rotation.set(0.06, F.want.face, 0.1); yield; } })()); B.see(F.at().setY(from.y + 1.6)); F.see(c.clone().setY(c.y + 1.1));
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.7)); S.par(F.walk(to.x, to.z, 1.0)); S.title(TWO[0]); yield* S.shot([off(p, 5.6, -3.0, 1.7), off(p, 0.8, 0.2, 1), 44], [off(p, 4.7, -2.5, 1.6), off(p, 0.6, 0.1, 0.95), 42], 4.4); S.title(''); yield* S.fade(1, 0.5); on = false; gone(); S.wide(false); S.drop(u); u.visible = false; F.leave(); B.leave(); Q.quiet();
    S.par((function* () { yield* S.wait(0.6); S.title(TWO[1]); yield* S.wait(2.6); S.title(''); })()); yield* run('lake')();
  }
  return [{ id: 'ask', run: ask }, { id: 'ride', run: ride }, { id: 'lake', run: lake }, { id: 'window', run: window }, { id: 'home', run: home }];
}
