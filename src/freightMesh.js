// A parcel changing hands while you play (Finn, 2027-01-01: "there's like a short animation, they like give it to you. You pop it on the bike or something. Just like in game though, no cutscene"):
// the box comes up in the keeper's hands, goes over to yours (on foot) and onto the bike, or the other way. What is in which parcel is freight.js's. Times and heights are Claude's guesses.
import * as THREE from 'three';
import { thingMesh } from './bikeMesh.js';
import { person, act, live } from './peopleMesh.js';
import { placeOf, SPECIAL } from './freight.js';

const UP = 0.35, OVER = 0.7, HELD = 0.35, HOLD_MAX = 20, NEAR_BIKE = 5;      // seconds to come up, to go over, in your hands by the bike, and at most away from it; metres
// Whoever minds the three hobby counters, which had nobody outside: they stand by the door with no name. Built as you come near.
const CLERKS = { store: { kit: { head: 'beanie', top: 'flannel-red', bottoms: 'jeans-rolled', shoes: 'work-boots' }, look: { skin: 2, hair: 'short', hairColor: 'grey', height: 170 } },
  disc: { kit: { head: 'bucket', top: 'tee-rust', bottoms: 'baggies-navy', shoes: 'vans-old-skool' }, look: { skin: 4, hair: 'long', hairColor: 'brown', height: 181 } },
  club: { kit: { top: 'flannel-green', bottoms: 'jeans-rolled', shoes: 'work-boots' }, look: { skin: 1, hair: 'bun', hairColor: 'ginger', height: 165 } } };

// d: { scene, bike, bikeMesh(), me() (you on foot, or null), at(key) (the place on the bike a parcel is packed in), keeper(shop) (their figure, or null), ground(x, z), sound, bump(), landed() }
export function createFreightMesh(d) {
  const flights = [], clerks = {}, a = new THREE.Vector3(), b = new THREE.Vector3();
  const spot = id => { const P = placeOf(id), [fx, fz] = P.face; return { x: P.door[0] + fx * 1.1 + fz * 0.9, z: P.door[1] + fz * 1.1 - fx * 0.9, face: Math.atan2(fx, fz) }; };
  function hands(who, to, out) {                                  // in front of somebody's chest, towards whoever they are dealing with
    const x = to.x - who.x, z = to.z - who.z, m = Math.hypot(x, z) || 1; return out.set(who.x + x / m * 0.42, who.y + 1.08, who.z + z / m * 0.42);
  }
  const keeperAt = id => { if (typeof id !== 'number') { const q = spot(id); return { x: q.x, y: d.ground(q.x, q.z), z: q.z, me: clerks[id] }; }
    const me = d.keeper(id), [x, z] = placeOf(id).keeper; return me ? { x: me.position.x, y: me.position.y, z: me.position.z, me } : { x, y: d.ground(x, z), z, me: null }; };
  const yours = (me, out) => out.set(me.position.x + Math.sin(me.rotation.y) * 0.42, me.position.y + 1.02, me.position.z + Math.cos(me.rotation.y) * 0.42);
  function onBike(f, out) {
    const M = d.bikeMesh(), at = f.at ??= d.at(f.q.key), deck = M.userData.decks?.[at];
    if (d.me() && !(deck && M.visible && Math.hypot(M.position.x - d.bike.x, M.position.z - d.bike.z) < 1)) return out.set(d.bike.x, d.ground(d.bike.x, d.bike.z) + 0.6, d.bike.z);       // parked or laid down
    return deck ? deck.parent.localToWorld(out.copy(deck.at)) : M.localToWorld(out.set(0, 1.3, -0.3));       // no open rack or basket: into the pack on your back
  }
  const arc = (from, to, k, high, out) => { const e = k * k * (3 - 2 * k); out.lerpVectors(from, to, e); out.y += Math.sin(Math.PI * k) * high; return out; };
  function start(q, id, giving, wait) {
    const box = thingMesh({ kind: 'parcel', size: q.size }).g; box.visible = false; d.scene.add(box);
    flights.push({ q, id, giving, box, t: -wait, held: 0, stage: 0, from: new THREE.Vector3() });
  }
  const end = f => { d.scene.remove(f.box); f.box.traverse(o => o.geometry?.dispose()); flights.splice(flights.indexOf(f), 1); };
  function step(f, dt) {
    f.t += dt; if (f.t < 0) return;
    const me = d.me(), K = keeperAt(f.id), you = me?.position ?? d.bike, box = f.box;
    if (f.giving) {
      if (!f.stage) { box.visible = true; if (K.me) act(K.me, 'give', [you.x, you.y + 1.1, you.z]); f.stage = 1; }
      if (f.stage === 1) { hands(K, you, a); const k = Math.min(1, f.t / UP); a.y -= 0.3 * (1 - k); box.scale.setScalar(0.3 + 0.7 * k); if (k >= 1) { f.stage = me ? 2 : 4; f.t = 0; f.from.copy(a); } }
      else if (f.stage === 2) { const k = Math.min(1, f.t / OVER); if (!me) { f.stage = 4; f.t = 0; f.from.copy(box.position); return; } arc(f.from, yours(me, b), k, 0.15, a); if (k >= 1) { f.stage = 3; f.t = 0; d.sound.tick?.(); } }
      else if (f.stage === 3) {                                    // in your arms till you are by the bike
        if (me) yours(me, a); else a.copy(box.position);
        const M = d.bike; if (!me || (f.t > HELD && Math.hypot(M.x - you.x, M.z - you.z) < NEAR_BIKE) || f.t > HOLD_MAX) { f.stage = 4; f.t = 0; f.from.copy(a); f.pack = me && Math.hypot(M.x - you.x, M.z - you.z) > 12; }
      } else {
        const k = Math.min(1, f.t / OVER); if (f.pack && me) b.set(you.x - Math.sin(me.rotation.y) * 0.2, you.y + 1.3, you.z - Math.cos(me.rotation.y) * 0.2); else onBike(f, b);
        arc(f.from, b, k, 0.35, a); if (!d.bikeMesh().userData.decks?.[f.at]) box.scale.setScalar(1 - 0.6 * k);
        if (k >= 1) { end(f); d.sound.tick?.(); d.bump(); d.landed(); return; }
      }
    } else {                                                       // off the bike, and over to them
      if (!f.stage) { box.visible = true; f.stage = 1; const M = d.bike; if (me && Math.hypot(M.x - you.x, M.z - you.z) > 8) yours(me, f.from); else onBike(f, f.from); if (K.me) act(K.me, 'take', [you.x, you.y + 1.1, you.z]); }
      if (f.stage === 1) { const k = Math.min(1, f.t / (OVER + 0.15)); arc(f.from, hands(K, you, b), k, 0.35, a); if (k >= 1) { f.stage = 2; f.t = 0; d.sound.tick?.(); d.bump(); } }
      else { hands(K, you, a); const k = Math.min(1, Math.max(0, f.t - 0.9) / UP); a.y -= 0.4 * k; box.scale.setScalar(1 - 0.7 * k); if (k >= 1) return end(f); }
    }
    box.position.copy(a); box.rotation.y = me ? me.rotation.y : d.bikeMesh().rotation.y;
  }
  return {
    give(q, id, n = 0) { start(q, id, true, n * 0.45); }, take(q, id, at, n = 0) { start(q, id, false, n * 0.45); flights.at(-1).at = at; },
    flying: key => flights.some(f => f.giving && f.q.key === key),          // not on the bike yet, so not drawn there
    armful: () => flights.some(f => f.giving && f.stage === 3) && !!d.me(),
    frame(dt, x, z) {
      for (const f of [...flights]) step(f, dt);
      for (const id of SPECIAL) {
        const P = placeOf(id); if (!P?.door) continue;
        const s = spot(id), far = Math.hypot(s.x - x, s.z - z);
        if (!clerks[id] && far < 40) { clerks[id] = person(CLERKS[id]); d.scene.add(clerks[id]); }
        const me = clerks[id]; if (!me) continue;
        me.visible = far < 70; if (!me.visible) continue;
        live(me, dt, { x: s.x, y: d.ground(s.x, s.z), z: s.z, face: far < 8 ? Math.atan2(x - s.x, z - s.z) : s.face, look: far < 16 ? [x, d.ground(x, z) + 1.6, z] : null });
      }
    },
  };
}
