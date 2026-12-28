// What goes on at the stations (stations.js, stationMesh.js): the train goes out along its new line and comes back, in the open game, and at Paradise Valley there is a halt nobody gets off at, with a clock that is
// right and flowers that are watered (Finn, 2026-12-28, of a list of ideas: "I like history and trains"; the idea, the name and every word are Claude's). Nothing says who tends it: be there at sunrise.
import { RAILS, HALF_WIDE, byRails, frameOf } from './stations.js';
import { Kit } from './homeMesh.js';
import { person, live, act } from './peopleMesh.js';

const FAST = 13, PULL = 0.55, STAND = 150, AWAY = 35;          // m/s, m/s each second, and how many seconds it waits at the platform, and out of sight
const CLEAR = 30;                                              // m it stops short of anyone on the line
export const DAWN = [5.4, 7.6];                                // the hours it stands at the halt instead
const ODESSA = { kit: { head: 'porter-cap', top: 'tee-cream', over: 'cardigan', bottoms: 'work-pants', socks: 'crew-white', shoes: 'work-boots' }, look: { skin: 4, hair: 'bun', hairColor: 'grey', beard: 'none', height: 166 } };
const SAYS = [['Nobody gets off here.', 'Somebody might, though.'], ['Well. Somebody did.', 'I brought two cups. In case.', 'The clock’s right. I check it every day.']];

// d: { scene, coach, state, you() where the rider is, speak(name, words) }
export function createStationLife({ scene, coach, state, you, speak }) {
  if (!RAILS || !coach?.userData.on) return null;
  const C = coach.userData, H = RAILS.halt, far = (RAILS.portal ? RAILS.portal.s + C.long : RAILS.len) - C.home - C.long / 2 - 2, stop = H ? H.s - C.home : 0;
  let d = 0, v = 0, way = 1, wait = STAND / 2, was = false, me = null, can = null, talk = 0, said = 0, met = false, t = 0;
  // How far the way ahead is clear: anyone on the rails, or on the straight track by the platform.
  const at = p => { const q = byRails(p.x, p.z, HALF_WIDE + 0.6); return q && p.y < RAILS.pts[Math.round(q.s / RAILS.step)].y + 3 ? q.s - C.home : null; };
  function drive(dt) {
    if (wait > 0) { wait -= dt; C.car.visible = way > 0 || d < far; if (wait > 0) return; }
    C.car.visible = true;
    const p = at(you()), nose = d + way * C.long / 2, gap = p === null ? Infinity : (p - nose) * way, left = Math.min(way > 0 ? far - d : d, gap > -C.long ? Math.max(0, gap - CLEAR) : Infinity);
    v = Math.min(v + PULL * dt, FAST, Math.sqrt(2 * PULL * left) + 0.05 * (left > 0.05)); d += way * v * dt;
    if (way > 0 && d >= far - 0.1) { d = far; v = 0; way = -1; wait = AWAY; C.car.visible = false; } else if (way < 0 && d <= 0.1) { d = 0; v = 0; way = 1; wait = STAND; }
    C.on(d);
  }
  const dawn = () => H && (!state.settings.daynight || state.clock > DAWN[0] && state.clock < DAWN[1]);
  function keeper(dt, here) {
    const p = you(), f = frameOf(H), [mx, mz] = f(-1.5, 3.05), near = Math.hypot(p.x - mx, p.z - mz);
    if (!here || near > 90) { if (me) { me.visible = can.visible = false; } return; }
    if (!me) { me = person(ODESSA); scene.add(me); const k = new Kit(3); k.rod([0, 0, 0], [0, 0.2, 0], 0.13, 0.1, 9, 0x4f7f8a); k.bar([0.1, 0.05, 0], [0.3, 0.2, 0], 0.035, 0x4f7f8a); k.at(0, 0.2, 0, 0, () => k.ring(0.1, 0.025, 10, 0x34433c, 0.02)); can = k.build(); scene.add(can); }     // the kettle off the engine
    me.visible = can.visible = true; t += dt; talk = Math.max(0, talk - dt);
    const chat = near < 4.5, along = Math.sin(t * 0.22), [x, z] = f(-1.5 + along * 1.1, 3.05), face = H.facing + Math.PI, tip = chat ? 0 : 0.5 + 0.12 * Math.sin(t * 1.7);
    if (near < 9 && !met) { met = true; act(me, 'wave'); } if (near > 40) met = false;
    live(me, dt, { x, y: H.y, z, face, look: chat ? [p.x, p.y + 1.5, p.z] : [x + Math.sin(face) * 0.7, H.y + 0.4, z + Math.cos(face) * 0.7], talk: talk > 0, hands: [[0.02, 0.98, 0.4], [0.16, 0.86, 0.36]] });
    can.position.set(x + Math.sin(face) * 0.42, H.y + 0.72, z + Math.cos(face) * 0.42); can.rotation.set(0, face - Math.PI / 2, -tip); can.updateMatrix(); can.updateMatrixWorld(true);
  }
  let here = false;
  return {
    // on: whether nothing else has the train (a scene, a story): if not it is where the story wants it.
    frame(dt, on) {
      if (!on) { if (was) { C.on(0); C.car.visible = true; d = v = 0; way = 1; wait = STAND; was = here = false; if (me) me.visible = can.visible = false; } return; }
      was = true;
      const q = you(), now = dawn(); if (now !== here) { const [x, z] = H ? [H.x, H.z] : [0, 0]; if (Math.hypot(q.x - x, q.z - z) > 60 || !me?.visible) { if (here && said) { state.halt = 1; said = 0; } here = now; d = here ? stop : 0; v = 0; way = 1; wait = here ? 0 : STAND; C.on(d); C.car.visible = true; } }        // (it never comes or goes while you watch it)
      if (!here) drive(dt); if (H) keeper(dt, here);
    },
    offers(x, z, add) {
      if (!here || !me?.visible) return; const [mx, mz] = frameOf(H)(-1.5, 3.05); if (Math.hypot(x - mx, z - mz) > 3.6) return;
      add('talk to the driver', () => { const L = SAYS[state.halt ? 1 : 0]; speak('Odessa', L[Math.min(said, L.length - 1)]); said++; talk = 2.6; }, { direct: true });
    },
    told: () => ({ d, v, way, wait, here }), jump: (to, w = 0) => { d = to; wait = w; way = 1; C.on(d); },
  };
}
