// What check.mjs asks of the people behind the newest things (src/newfolk.js, docs/routines.md): what each job needs is there and can be got to, and every job starts, can be done, pays and is thanked for.
// Returns { bad, said }. Pressing the buttons themselves is not in it: newfolkPlay.js was played in a browser.
import * as world from '../src/world.js';
import * as F from '../src/newfolk.js';

export function checkFolk() {
  const bad = [], ok = (is, say) => { if (!is) bad.push(say); }, here = id => F.folkHere().some(p => p.id === id), hyp = Math.hypot;
  const lines = F.EVERYONE.flatMap(p => [...p.day.map(d => d[3]), p.job.ask, p.job.remind, p.job.thanks, ...(p.job.again ? [p.job.again] : [])]);
  ok(new Set(lines).size === lines.length, 'two of the new people say the same line');
  for (const l of lines) ok(l.length <= 150, `a line of the new people is too long to read: ${l}`);
  for (const p of F.folkHere()) {                       // the talk: asked once, reminded, done, thanked, and only some ask again
    const s = {}, a = F.talk(s, p), b = F.talk(s, p), c = F.talk(s, p);
    ok(a?.start && F.on(s, p) && [b, c].some(q => q?.say === p.job.remind) && !b?.start, `${p.name} should ask once and then remind`);
    const pay = F.finish(s, p), t = F.talk(s, p);
    ok(pay === F.PAY && !F.on(s, p) && t.say === p.job.thanks && !t.start, `${p.name} should pay and say thanks`);
    let again = false; for (let i = 0; i < 6; i++) again ||= !!F.talk(s, p)?.start; ok(again === !!p.job.again, `${p.name} asks again when they shouldn't, or never does`);
    if (again) ok(F.finish(s, p) === F.AGAIN, `${p.name} should pay less the second time`);
  }
  if (here('linnet')) {                                 // the mail: let go of in good time, a bag from any plane lands by the box
    const B = F.boxes(); ok(B.length === 3, `only ${B.length} mailboxes for Linnet's round`);
    for (const m of B) for (const v of [15, 25]) { let near = 1e9; for (let lead = 0; lead < 70; lead += 4) { const b = { x: m.x - lead, y: world.height(m.x, m.z) + 25, z: m.z, vx: v, vy: 0, vz: 0 }; let n = 0; while (!F.fall(b, 1 / 60) && n++ < 1200); near = Math.min(near, hyp(b.x - m.x, b.z - m.z)); } ok(near < F.MAIL.near, `no mailbag lands by the box at ${m.x | 0}, ${m.z | 0}`); }
  }
  if (here('mudge')) { const P = F.pumpkins(); ok(P.length === F.PUMPKIN.n, `only ${P.length} pumpkins float where an airboat can come`); for (const [i, a] of P.entries()) for (const b of P.slice(i + 1)) ok(hyp(a.x - b.x, a.z - b.z) > F.PUMPKIN.near * 1.9, 'two pumpkins are one bump'); }
  if (here('cornelia')) for (const [how, want] of [[p => p < 0.6, 'golden'], [() => true, 'burnt'], [() => false, 'pale']]) { const S = F.createSteam(); for (let i = 0; i < 60 * 30; i++) S.step(1 / 60, how(S.p)); ok(S.toast() === want, `toast should be ${want}, not ${S.toast()}`); }
  if (here('euphemia')) { const V = F.village(); for (const k of ['sign', 'door', 'bell']) ok(world.waterAt(V[k].x, V[k].z) >= 0, `the village's ${k} is not in the lake`); ok(hyp(V.sign.x - V.door.x, V.sign.z - V.door.z) > F.REACH, 'the pub sign and the red door are on top of each other'); }
  return { bad, said: F.folkHere().map(p => p.name).join(', ') };
}
