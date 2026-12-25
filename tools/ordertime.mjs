// How long a chapter of the repairs story takes, order by order and step by step, following the star:  MAP=fourwinds node tools/ordertime.mjs [more]
// Ridden as tools/storytime.mjs rides Hal's story (an easy effort, over the paths). The ride back down off a lift or out of a train is not
// counted. A leg marked ! is over two minutes. Prints the legs that go back where you have just been as "back".
import * as world from '../src/world.js';
import { MAP_ID } from '../src/maps.js';
import { layUndergrowth } from '../src/flora.js';
import { rangeGround } from '../src/venues.js'; import '../src/hangouts.js'; import '../src/people.js'; import { trailKeep } from '../src/trailkeep.js'; import { trailStill } from '../src/trailstill.js';
import { CAMPSITES } from '../src/camp.js';
layUndergrowth(); world.clearLiftLines(); world.layLateTrails(); world.openTrails(trailKeep(), trailStill()); world.benchTrails(rangeGround()); world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9])); world.layFootbridges();
const { routeBetween, raceSpeed } = await import('../src/riders.js'), R = await import('../src/repairs.js'), S = await import('../src/story.js');
(await import('../src/drawbridges.js')).layDraws(); (await import('../src/machines.js')).layMachines();
const { STOCK, SLOTS, normalise } = await import('../src/catalogue.js'), STOCKED = normalise(STOCK);
const C = R.CHAPTER, { height } = world, EASY = 3, TOP = 20 / 3.6;
const s = { learn: 99, learnOn: '', odo: C.n ? 9000 : 0, caps: 30, kits: 0, lube: 2, pass: !!C.n, chapter: C.n, year: 0, clock: 12, build: normalise(STOCK), owned: Object.fromEntries(Object.keys(SLOTS).map(k => [k, { [STOCKED[k]]: 1 }])), jobsDone: [], known: [0], found: [], summits: [], plates: [], book: [], best: {}, golds: [], garage: [], sold: {}, bought: [], tricks: 0, settings: {} };
let at = { ...(C.arrive ?? world.SPAWN) }, prev = null;
const first = { x: at.x, z: at.z };
function go(to) {
  const way = routeBetween(at.x, at.z, to.x, to.z, 260), out = { m: 0, s: 0 };
  if (way) for (let i = 1; i < way.length; i++) {
    const [ax, az] = way[i - 1], [bx, bz, sf] = way[i], d = Math.hypot(bx - ax, bz - az);
    if (d > 0.01) { out.m += d; out.s += d / Math.min(TOP, raceSpeed(EASY, (height(bx, bz) - height(ax, az)) / d, sf)); }
  }
  const [ex, ez] = way?.at(-1) ?? [at.x, at.z], off = Math.hypot(to.x - ex, to.z - ez);
  at = { x: to.x, z: to.z };
  return { m: out.m + off, s: out.s + off / 2, none: !way };
}
const mmss = t => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`, tick = () => S.tick(s, at, { km: 0 }, {}, true, false);
let total = 0, m = 0, was = [first];
const leg = (to, label) => {
  const l = go(to), back = was.slice(0, -1).some(q => Math.hypot(q.x - to.x, q.z - to.z) < 25);
  was = [...was, { x: to.x, z: to.z }].slice(-4);
  total += l.s; m += l.m;
  console.log(`   ${String(Math.round(l.m)).padStart(5)} m ${mmss(l.s).padStart(5)} ${l.s > 120 ? '!' : ' '} ${back ? 'back' : '    '} ${l.none ? '(no way) ' : ''}${label}`);
};
R.begin(s); R.settle(s);
if (!R.on(s)) throw new Error('the chapter has not begun');
s.work.letter = true; tick();
leg(C.meet.where(), C.meet.goal); tick();
let last = '', stall = 0, vans = 0;
while (s.work.end < C.after.length && stall < 130) {
  const c = R.current(s, at); if (!c?.target) break;
  const o = C.orders.find(q => q.id === c.id), n = s.work.done.length;
  if (c.id !== last) { console.log(`${c.id.toUpperCase()}  ${o?.name ?? c.goal}  (${mmss(total)})`); last = c.id; }
  leg(c.target, c.goal);
  if (c.goal.startsWith('Buy a light')) s.build.light = Object.keys(s.owned.light)[0] === 'none' ? 'lezyne-macro-drive-1100xl' : s.build.light;
  if (c.goal.startsWith('Fit a part')) s.build.pedals = 'mks-sylvan-touring';
  if (c.id === 'lift' && !C.n && s.work.part.lift?.step === 3) { at = { x: 0, z: 0, ...Object.fromEntries(['x', 'z'].map((k, i) => [k, world.LIFTS[0].to[i]])) }; }
  const q = R.spotAt(s, at.x, at.z);
  if (q?.order === c.id) R.act(s, q);
  const v = R.vanAt(s, at.x, at.z);          // the lift back, where one is offered
  if (v) { at = { x: v.x, z: v.z }; vans++; console.log('         (Bev’s van back)'); }
  tick(); stall++;
}
console.log(`\n${MAP_ID}: ${s.work.done.length} orders, ${(m / 1609).toFixed(1)} miles, ${mmss(total)} of riding on the objective line, ${vans} rides back in the van`);
