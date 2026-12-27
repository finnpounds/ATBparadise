// What there is to do on the footpaths (hikes.js): the register at the end of each walk to sign, a stone to put on its cairn, a bell, a cooler with a snack in it, a glass to
// look through, and the slides. activities.js asks here(x, z), as it asks smallPlay.js.
// state.hikes, the rider's own: { signed: { id: 1 }, stones: { id: how many }, tins: { id: the restock it was last opened }, slides: { id: best time, s }, all: { map: 1 } }.
import * as world from './world.js';
import * as US from './units.js';
import { HIKES, slideStep } from './hikes.js';
import { SNACKS, addTo } from './snacks.js';
import { restock } from './economy.js';
import { quest } from './pay.js';
import { MAPS, MAP_ID } from './maps.js';

const TINS = ['trailmix', 'clif', 'banana', 'donut', 'jerky'], SIGN = 1, EVERY = 10, FIRST = 1;    // quests' worth: a register, all of an island's, a slide the first time
const NOTES = ['Somebody before you wrote: worth it.', 'The last entry just says: again.', 'Somebody has drawn the view. They left out the clouds.', 'The page before yours is all one name, every Sunday.', 'Somebody has signed in crayon, and then for the dog.', 'The last one up wrote: bring a sandwich.', 'The pencil is a stub. You are not the first.', 'Yesterday’s entry: saw nobody. Perfect.'];
export const WALKS = () => HIKES.filter(h => h.end);

export function createHiking({ state, sound, toast, earn, save, mesh }) {
  const S = () => { const s = state.hikes ??= {}; s.signed ??= {}; s.stones ??= {}; s.tins ??= {}; s.slides ??= {}; s.all ??= {}; return s; };
  const pick = h => Math.abs(Math.round(h.pts[0][0] * 7 + h.pts[0][1] * 3)), near = (p, x, z, r) => Math.hypot(p[0] - x, p[1] - z) < r;
  function sign(h) {
    const s = S(), walks = WALKS(); s.signed[h.id] = 1; const n = walks.filter(w => s.signed[w.id]).length;
    if (n === walks.length && !s.all[MAP_ID]) { s.all[MAP_ID] = 1; earn(quest(SIGN + EVERY), `Your name is in every trail register on ${MAPS[MAP_ID].name}, all ${n} of them.`); }
    else earn(quest(SIGN), `${h.n}: signed. ${NOTES[pick(h) % NOTES.length]} ${n} of ${walks.length} on this island.`);
    sound.pickup?.(); save();
  }
  function stone(h) { const s = S(), n = s.stones[h.id] = (s.stones[h.id] ?? 0) + 1; sound.tock?.(); toast(n === 1 ? 'One stone more. It was somebody’s idea of a good place, and now it is yours.' : n <= 12 ? `Your ${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'} stone on it.` : 'It is more your cairn than anybody’s by now.', 3); save(); }
  function open(h) { const s = S(), id = TINS[pick(h) % TINS.length]; s.tins[h.id] = restock(state); addTo(state, 'snack', id, 1); sound.pickup?.(); toast(`${SNACKS[id].name}, in the bag. Whoever fills the cooler will be by again.`, 3); save(); }
  // Through the glass: the sight nearest the way it points, and how far off it is.
  function look(h) {
    const { x, z, a } = h.deck, best = world.SIGHTS.map(s => { const d = Math.hypot(s.x - x, s.z - z); return { s, d, off: Math.abs(Math.atan2(Math.sin(Math.atan2(s.x - x, s.z - z) - a), Math.cos(Math.atan2(s.x - x, s.z - z) - a))) }; }).filter(o => o.d > 60 && o.off < 0.7).sort((p, q) => p.d * (1 + p.off * 2) - q.d * (1 + q.off * 2))[0];
    toast(best ? `You find ${best.s.n.replace(/^The /, 'the ')}, ${US.far(best.d)} off.` : 'Hills, and a bird a long way off.', 4);
  }
  const bell = h => { mesh.ring(h); const f = 392 * 2 ** ((pick(h) % 6) / 12); sound.ting?.(f, 0.16); sound.ting?.(f * 2.01, 0.05); };

  // Down a slide: sat at the top of it, let go, and on your feet at the bottom.
  const ride = h => kit => {
    const { me, meDo } = kit, L = h.slide, q = { d: 0.15, v: 0.8 }; let shhh = 0;
    kit.fromHere(true); sound.whoosh?.();
    const rest = () => Object.assign(meDo, { sit: false, sitK: undefined, seatY: null, tip: 0, hands: null, air: 0, moving: 0 });
    return {
      name: 'slide', stop: rest,
      frame(kit, dt, aim) {
        if (!slideStep(L, q, dt * (1 + 0.12 * (aim.y || 0)))) {                  // off the end of it, a step and up
          rest(); const [x, , z] = L.pts.at(-1), s = S(), best = s.slides[h.id], t = Math.round(q.t * 10) / 10; me.position.set(x + L.ux * 0.9, 0, z + L.uz * 0.9); me.position.y = kit.ground(me.position.x, me.position.z); me.rotation.y = L.a; sound.footstep?.('dirt', true);
          if (!best || t < best) s.slides[h.id] = t;
          if (!best) earn(quest(FIRST), `${US.feet(L.len)} of slide in ${t} seconds.`); else toast(`${t} seconds.${t < best ? ' Your fastest.' : ` Your best is ${best}.`}`, 3);
          save(); return false;
        }
        me.position.set(q.x, q.y - 0.42, q.z); me.rotation.y = L.a; const up = Math.min(1, q.v / 7);
        Object.assign(meDo, { sit: true, sitK: 1, seatY: 0.5, moving: 0, tipAt: 0.5, tip: Math.atan(q.g) - 0.28 * up, air: 0, what: null, left: null, hands: q.v > 4.5 ? [[-0.5, 1.45 + 0.05 * Math.sin(q.t * 17), 0.1], [0.5, 1.45 + 0.05 * Math.cos(q.t * 15), 0.1]] : [[-0.42, 0.62, 0.15], [0.42, 0.62, 0.15]] });
        if ((shhh -= dt) < 0) { shhh = 0.45; sound.brush?.(0.3 + up * 0.5); } kit.say('');
        // Behind and over your shoulder, drawn back a little as you gather speed.
        const back = 3.4 + 1.6 * up, cx = q.x - L.ux * back - L.uz * 1.1, cz = q.z - L.uz * back + L.ux * 1.1; kit.follow(cx, q.y + 1.9 + q.g * back * 0.8, cz, me.position.clone().add({ x: L.ux * 3, y: 0.9 - q.g * 2, z: L.uz * 3 }), dt * 2);
        return true;
      },
    };
  };

  function here(x, z, r = 0) {
    for (const h of HIKES) {
      const [x0, x1, z0, z1] = h.box; if (x < x0 - 12 || x > x1 + 12 || z < z0 - 12 || z > z1 + 12) continue;
      if (h.slide && near([h.slide.pts[0][0] - h.slide.ux * 0.6, h.slide.pts[0][2] - h.slide.uz * 0.6], x, z, 1.7 + r)) return { name: 'The slide', say: 'goes down the slide', label: 'go down the slide', play: ride(h) };
      const D = h.deck; if (!D || Math.hypot(D.x - x, D.z - z) > 5 + r) continue; const s = S();
      if (near(D.book, x, z, 1.25 + r) && !s.signed[h.id]) return { name: h.n, say: 'signs the register', label: 'sign the trail register', go: () => sign(h) };
      if (!near(D.thing, x, z, 1.5 + r)) { if (near(D.book, x, z, 1.25 + r)) return { name: h.n, say: 'reads the register', label: 'read the trail register', go: () => toast(NOTES[(pick(h) + 1 + Math.floor(Math.random() * (NOTES.length - 1))) % NOTES.length], 3) }; continue; }
      if (h.end === 'cairn') return { name: 'The cairn', say: 'adds a stone', label: 'add a stone to the cairn', go: () => stone(h) };
      if (h.end === 'bell') return { name: 'The bell', say: 'rings it', label: 'ring the bell', go: () => bell(h) };
      if (h.end === 'glass') return { name: 'The spyglass', say: 'has a look', label: 'look through the spyglass', go: () => look(h) };
      if (h.end === 'tin' && s.tins[h.id] !== restock(state)) return { name: 'The cooler', say: 'takes something', label: 'take something from the cooler', go: () => open(h) };
    }
    return null;
  }
  return { here, signed: h => !!state.hikes?.signed?.[h.id], count: () => [WALKS().filter(h => state.hikes?.signed?.[h.id]).length, WALKS().length] };
}
