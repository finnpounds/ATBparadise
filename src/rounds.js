// The hours the seven riders with names keep (Finn, 2026-12-28; routinebook.js RIDER_DAYS): Kai is up a hill at dawn, June is at the café by seven, Dez ends up by a fire. Between times
// they ride about as they always have (riders.js), and anything else that wants them (a group ride, a favour, a hangout with you, a breakdown) comes first. No rendering: main.js draws
// them as it does anybody off their bike at a hub, with dress() and after() for what they do there.
import { RIDER_DAYS } from './routinebook.js';
import { KINDS, spotBy, facing } from './routines.js';
import { onTheNetwork, readyWay, cutOff } from './riders.js';

export function createRounds(riders, { hour, on = () => true, poses } = {}) {
  const { before, after, putDown } = poses ?? {};          // routineMesh.js, lent by main.js: check.mjs runs this without drawing
  const mine = riders.riders.filter(r => RIDER_DAYS[r.name]), taken = [], jobs = [], days = new Map();
  // Each of their places: the nearest of its kind to where the last one was, that the trails go to.
  for (const r of mine) jobs.push((function* () {
    const out = []; let from = { x: r.x, z: r.z };
    for (const [h0, h1, kind, act, say] of RIDER_DAYS[r.name]) {
      const list = (KINDS[kind]?.() ?? []).filter(Boolean).filter(q => !out.some(o => o?.kind === kind && Math.hypot(o.x - q.x, o.z - q.z) < 20)).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z));
      let got = null;
      for (const at of list.slice(0, 6)) { const s = yield* spotBy(at, taken); if (s && (yield* onTheNetwork(...s))) { got = { h0, h1, kind, act, say, x: s[0], z: s[1], name: at.name, face: facing(...s, at, act, h0), id: `day:${r.id}:${out.length}` }; break; } }
      if (got) { yield* readyWay(got.id, [got.x, got.z]); taken.push(got); out.push(got); from = got; } else out.push(null);
    }
    days.set(r, out);
  })());
  const put = (r, s) => riders.settle(r, { hub: `day:${r.id}`, stand: [s.x, s.z], bike: [s.x - Math.cos(s.face) * 1.9 - Math.sin(s.face) * 0.6, s.z + Math.sin(s.face) * 1.9 - Math.cos(s.face) * 0.6], heading: s.face + 0.5, facing: s.face });
  riders.onHub((r, id) => { const s = id.startsWith('day:') && (r.trip?.id === id ? r.trip : days.get(r)?.find(q => q?.id === id)); if (!s) return false; put(r, s); r.dayAt = s; r.dayT = 0; return true; });
  const now = (r, h) => days.get(r)?.find(s => s && h >= s.h0 && h < s.h1) ?? null, here = r => (r.at?.hub?.startsWith?.('day:') && !r.at.leaving && r.dayAt) || null;
  let wait = 0, was = null;
  function step(dt, you = { x: 1e9, z: 1e9 }) {
    for (const r of riders.riders) if (here(r)) r.dayT += dt;
    if (jobs.length) { const t = performance.now(); while (jobs.length && performance.now() - t < 0.6) if (jobs[0].next().done) jobs.shift(); return; }
    if ((wait -= dt) > 0) return;
    wait = 1;
    const h = hour(), jump = was === null || Math.abs(h - was) > 0.7; was = h;       // just loaded, or slept: they are where they would be by now
    for (const r of mine) {
      if (r.trip) continue;                                // out with you somewhere (comealong.js)
      const s = on() ? now(r, h + 0.6) ?? now(r, h) : null, at = here(r);
      if (at) { if (at !== s && !r.sesh && !r.at.joined && r.dayT > 25) riders.leave(r, null); continue; }
      if (!s) { r.daySlot = null; continue; }
      if (r.daySlot === s && r.goal !== s.id) continue;                      // been, or on the way and called off
      if (r.at || r.broken || r.group || r.race || r.quest || r.school) continue;
      // It can be a mile, and some start on a bit of trail that joins up with nothing: with nobody anywhere near to see it, whoever is late is there already.
      const far = (x, z) => Math.hypot(x - you.x, z - you.z) > 260, late = r.goal === s.id && h > s.h0 + 0.7;
      if ((jump || late || cutOff(r)) && far(r.x, r.z) && far(s.x, s.z)) { put(r, s); r.dayAt = s; r.dayT = 0; } else if (r.goal !== s.id) riders.headFor(r, s.id, [s.x, s.z]);
      r.daySlot = s;
    }
  }
  // Off somewhere because they asked you along (comealong.js). s: a stop like one of their own; game: one of riders.js's own games instead, { id, x, z }, played as they always play it.
  const trips = {
    send(r, s, game = null) { r.trip = s; riders.leave(r, game || { id: s.id, x: s.x, z: s.z }); },
    there: r => !!r.trip && here(r) === r.trip,
    put(r, s, game) { if (game) { r.at = null; riders.toGame(r, game); } else { put(r, s); r.dayAt = s; r.dayT = 0; } },
    done(r, game) { r.trip = null; if (!game && r.at && !r.at.leaving) riders.leave(r, null); },
    away(r, at, you) { r.trip = null; riders.elsewhere(r, at, you); },
  };
  return { ...trips, step, here, days, ready: () => !jobs.length, plan() { while (jobs.length) if (jobs[0].next().done) jobs.shift(); },
    dress(r, me, want, far, dt) {
      const s = here(r), a = r.at;
      if (!s || a.roll || Math.hypot(a.walk[0] - a.stand[0], a.walk[1] - a.stand[1]) > 0.3 || want.off || want.aim != null) { if (me.userData.does || me.userData.has) putDown(me); return want; }
      want.dt = dt; want.sesh = null;           // what they came to do, not a drink out of the bag
      return before(me, s.act, r.dayT, want, { busy: want.talk || far < 2.6, seed: r.i });
    },
    after(me, far) { if (me.userData.does) after(me, far); },
    line: r => here(r)?.say ?? null };
}
