// Boxes of bike parts on posts, by the trails (docs/no-hurry.md, ?hurry only): take one, leave one. On no map and in no list, and nobody tells you of them: they are there to be come across
// (Finn, 2027-01-01: "you should have some things that you can just like discover"). Where, what is in them and the words are Claude's.
import * as THREE from 'three';
import { PARTS, title } from '../catalogue.js';
import { spares } from '../garage.js';
import { lose } from '../spares.js';
import { fit, fits } from './leg.js';
import { BOXES } from './boxes.js';

// k: what play.js lends (creek.js has the same).
export function createBoxes({ d, H, map, flip, prop, lay, keep, lookAt, look, put, box, rod, item }) {
  const { state } = d, mine = BOXES.filter(b => b.map === map), part = (s, id) => PARTS[s].find(p => p.id === id), name = (s, id) => title(part(s, id));
  const S = b => ((H.boxes ??= {})[b.id] ??= { in: b.in.map(q => [...q]), took: 0, left: 0 }), seen = b => H.boxes?.[b.id]?.in ?? b.in;
  const gone = b => { prop(`box${b.id}`, false); keep(); };      // drawn again with what is in it now
  const give = (b, then) => { const all = spares(state); if (!all.length) return d.toast('You’ve nothing spare to leave. It’ll keep.', 4);
    flip('Leave one', all.slice(-16).map(([s, id]) => ({ part: [s, id], label: name(s, id), note: 'Off your spares', go() { const q = S(b); lose(state, s, id); q.in.push([s, id]); q.left++; look(); gone(b); d.sound.pickup?.(); d.toast('Somebody’s going to be very pleased with that.', 4); } })), { take: 'Leave it', base: null, back: 'Keep it all' }); };
  const open = b => { const q = S(b); lookAt(b, 1.25, 1.7, b.a); if (q.took > q.left || !q.in.length) return give(b);
    flip('Take one, leave one', q.in.map(([s, id], i) => ({ part: [s, id], label: name(s, id), note: fits(state, s, id) ? 'Fits your bike. On it goes' : 'Doesn’t fit yours. Into the bag', go() {
      if (fits(state, s, id)) { fit(state, s, id, 0.8); d.refit(); } else d.take(s, id, 0.8); q.in.splice(i, 1); q.took++; look(); gone(b); d.sound.pickup?.(); d.toast('Take one, leave one. There’s no lock on it.', 4);
    } })), { take: 'Take it', other: 'See it on your bike', back: 'Leave it be' }); };
  // A little house on a post, open at the front, its parts on the floor and hung inside.
  const made = b => { const g = new THREE.Group(), flat = new THREE.Group(); g.add(flat);
    rod(flat, 0.05, 0.06, 1.05, 0x7a5f42, 0, 0.5, 0); box(flat, 0.86, 0.04, 0.46, 0xb98d55, 0, 1.04, 0); box(flat, 0.86, 0.56, 0.03, b.color, 0, 1.34, -0.215); for (const s of [-1, 1]) { box(flat, 0.03, 0.56, 0.46, b.color, s * 0.415, 1.34, 0); const r = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.035, 0.6), new THREE.MeshLambertMaterial({ color: 0x59493a })); r.position.set(s * 0.235, 1.74, 0.02); r.rotation.z = -s * 0.42; flat.add(r); }
    seen(b).slice(0, 4).forEach(([s, id], i, all) => { const o = item(s, id, false, 0.3); o.position.set((i - (all.length - 1) / 2) * 0.25, 1.06, 0.02); o.rotation.y = 0.5; g.add(o); });
    return lay(g, b.x, b.z, b.a); };
  return {
    frame(near) { for (const b of mine) prop(`box${b.id}`, near(b, 90), () => made(b)); },
    here(add, by) { for (const b of mine) if (by(b, 4.5)) add('A box on a post', 'look in the box', 'looks in the box', () => open(b)); },
  };
}
