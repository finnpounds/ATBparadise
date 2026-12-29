// What check.mjs asks of Bunty, the helicopter's jobs and the paraglider's games (docs/earning.md): every one can be finished, on every island that has it, by flying it as tools/skybot.mjs does;
// the stored places (src/skyspots.js) are still good ground; and what is earned, and what never waits on it, is as it says. Returns { bad, said }.
import * as world from '../src/world.js';
import { MAP_ID } from '../src/maps.js';
import * as J from '../src/skyjobs.js';
import * as C from '../src/helicall.js';
import { flyJob, chaseSheep, flyWing } from './skybot.mjs';

export function checkSky() {
  const bad = [], times = [], ok = (is, say) => { if (!is) bad.push(say); };
  const dry = (p, what, room = 0.5) => ok(p && world.surfaceAt(p.x, p.z) !== 'water' && !world.blocked(p.x, p.z, 0, undefined, room), `${what} stands in water or in something`);
  ok(J.PADS.includes(MAP_ID) === !!world.HELIPAD, 'an island with a helipad has no Bunty by it, or the other way round (node tools/skyspots.mjs)');
  if (J.hasPad) {
    const B = J.buntyAt(), H = J.hatSpots();
    dry(B, 'Bunty'); ok(B && Math.hypot(B.x - world.HELIPAD.x, B.z - world.HELIPAD.z) < 30, 'Bunty should be by the pad');
    for (const k of ['post', 'scarecrow', 'sheep']) dry(H?.[k], `the hat's ${k}`, k === 'sheep' ? 0.4 : 0.5);
    const c = chaseSheep(); ok(c.ok, `the sheep in the hat can not be got to (${c.t} s, ${c.far} m off)`);
    ok(J.jobsHere().length === J.JOBS.length, `only ${J.jobsHere().map(j => j.id).join(', ')} of the helicopter's jobs are here`);
    for (const j of J.jobsHere()) { const r = flyJob(j); times.push(`${j.id} ${r.t} s`); ok(r.ok && r.t < 420, `the helicopter's job "${j.id}" could not be done (${r.t} s)`); }
  }
  if (J.wingSite()) { dry(J.wingSite(), 'the windsock'); dry(J.wingSite().rug, 'the rug', 1.5); for (const w of J.WING) { const r = flyWing(w.id); times.push(`${w.id} ${r.t} s`); ok(r.ok, `the paraglider's "${w.id}" could not be done`); } }
  // Earned a step at a time: nothing, then flying it, then its number after NUMBER_AT different jobs; and nobody who had it loses it.
  const s = {}; C.settle(s, false); ok(!C.flies(s) && !C.calls(s) && !C.callable(s), 'a new rider in Explore should have the helicopter still to earn');
  C.unlock(s); ok(!C.callable(s), 'the helicopter should not come before Bunty gives you the number');
  s.pilot.fly = 1; ok(C.flies(s) && !C.calls(s), 'the hat should earn flying it, and not yet calling it');
  const ids = J.JOBS.map(j => j.id), one = J.record(s, ids[0], 50), same = J.record(s, ids[0], 40), worse = J.record(s, ids[0], 60), two = J.record(s, ids[1], 50);
  ok(one.first && !one.number && same.better && !same.number && !worse.pay && two.number && C.callable(s), 'the number should come with the second different job, and only a better go should pay again');
  for (const was of [[{}, true], [{ heliCall: 1 }, false], [{ glides: { heli: 3 } }, false]]) { const o = structuredClone(was[0]); C.settle(o, was[1]); ok(C.flies(o) && C.callable(o), 'a rider who had the helicopter before it was earned should keep it'); }
  // The seeds: low down they land and flower, thrown from high up most blow away.
  let G = [0, 0]; for (let k = 0; world.surfaceAt(...G) === 'water' || world.blocked(...G); k++) G = [k * 7 * Math.sin(k), k * 7 * Math.cos(k)];   // the first dry spot out from the middle
  const sown = up => { const S = J.createSeeds(), y = world.height(...G) + up; let n = 0, thin = 0; for (let t = 0; t < 24; t += 1 / 60) for (const q of S.step(1 / 60, t < 4, { x: G[0], y, z: G[1], vx: 0, vz: 0 })) { n++; if (q.thin) thin++; } return [n, thin]; };
  const low = sown(18), high = sown(80); ok(low[0] > 20 && !low[1] && high[0] - high[1] < low[0] * 0.6, `seeds: ${low} landed from low down, ${high} from high up`);
  return { bad, said: times.join(', ') };
}
