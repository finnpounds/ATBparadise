// Riders who carry a parcel now and then (Finn, 2027-01-01: "little NPCs could also, like, occasionally run them on routes"): somebody with nothing on rides to a shop, waits while they load up,
// takes it over the trails to whoever it is for, and it is on the shelf there. What goes where is freight.js's errand(). No rendering: main.js draws the box on their bike by r.run.boxed. Every time is a guess.
import { errand, arrived, placeOf } from './freight.js';
import { spotBy } from './routines.js';
import { onTheNetwork, readyWay, cutOff } from './riders.js';

export const EVERY = 150, FIRST = 30, STOP = 7, MOST = 2, TRIES = 3;       // seconds between errands, before the first, and stood at a counter; out at once; times somebody sets off again after losing the way

export function createCouriers({ riders, state, on = () => true, rand = Math.random }) {
  const spots = new Map(), runs = [];
  let wait = FIRST, job = null;
  const idle = r => !r.at && !r.broken && !r.group && !r.goal && !r.race && !r.quest && !r.trip && !r.school && !r.run && !r.daySlot && !cutOff(r);
  // Somewhere to pull up by a counter that the trails go to, found once: { x, z, face, id }, or null.
  function* stop(place) {
    if (spots.has(place)) return spots.get(place);
    const P = placeOf(place), at = yield* spotBy(P, [...spots.values()].filter(Boolean)), s = at && (yield* onTheNetwork(...at)) ? { x: at[0], z: at[1], face: Math.atan2((P.keeper?.[0] ?? P.x) - at[0], (P.keeper?.[1] ?? P.z) - at[1]), id: `run:${place}` } : null;
    if (s) yield* readyWay(s.id, [s.x, s.z]);
    spots.set(place, s); return s;
  }
  function* plan(you) {
    const q = errand(rand, P => Math.hypot(P.x - you.x, P.z - you.z)); if (!q) return;
    const a = yield* stop(q.from), b = a && (yield* stop(q.to)); if (!b) return;
    const r = riders.riders.filter(idle).sort((p, o) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(o.x - a.x, o.z - a.z))[0];
    if (r && riders.headFor(r, a.id, [a.x, a.z])) { r.run = { q, a, b, to: a, boxed: false, tries: 0, t: 0 }; runs.push(r); }
  }
  riders.onHub((r, id) => {
    const s = id.startsWith('run:') && r.run?.to.id === id ? r.run.to : null; if (!s) return false;
    riders.settle(r, { hub: id, stand: [s.x, s.z], bike: [s.x - Math.cos(s.face) * 1.5, s.z + Math.sin(s.face) * 1.5], heading: s.face + 0.5, facing: s.face }); r.run.t = 0; return true;
  });
  const over = r => { r.run = null; runs.splice(runs.indexOf(r), 1); };
  return {
    runs,
    step(dt, you) {
      if (job) { const t = performance.now(); while (job && performance.now() - t < 0.6) if (job.next().done) job = null; }
      else if (on() && runs.length < MOST && (wait -= dt) <= 0) { wait = EVERY; job = plan({ x: you.x, z: you.z }); }
      for (const r of [...runs]) {
        const g = r.run;
        if (r.group || r.race || r.quest || r.trip || r.school) { over(r); continue; }       // off with you, or in a race: somebody else's errand now
        if (r.at) {
          if (!r.at.hub?.startsWith?.('run:') || r.at.leaving || r.at.joined || r.sesh || (g.t += dt) < STOP) continue;
          if (g.to === g.a) { g.boxed = true; g.to = g.b; g.tries = 0; riders.leave(r, g.b); } else { g.boxed = false; arrived(state, g.q); riders.leave(r, null); over(r); }
        } else if (!r.goal && !r.broken) { if (++g.tries > TRIES || !riders.headFor(r, g.to.id, [g.to.x, g.to.z])) over(r); }
      }
    },
  };
}
