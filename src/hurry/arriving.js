// What draws and runs arrive.js, for play.js and filmcast.js: Hank and Pinion under wings beside you, and then both of them on the bike with you. Two people and two wings at most, and nothing once you are in town.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg.js';
import * as A from './arrive.js';
import { wingMesh } from '../paraglide.js';
import { person, live } from '../peopleMesh.js';
import { firstRide } from '../coach.js';

const { sin, cos, max, min, hypot: hyp, atan2 } = Math, ground = (x, z) => world.height(x, z);
// Somebody hung under a wing. fly(o, p { x, y, z, a, roll }, dt)
export function hung(kit, cloth) { const g = new THREE.Group(), w = wingMesh(cloth), f = person(kit); w.visible = true; w.position.y = 1.42; g.add(f, w); return { g, f }; }
export function fly(o, p, dt) { o.g.position.set(p.x, p.y, p.z); o.g.rotation.set(0.05, p.a, p.roll ?? 0, 'YXZ'); live(o.f, dt, { x: 0, y: 0, z: 0, face: 0, glide: true, sit: 0.8, seat: 0.45, look: [0, 1, 9] }); }
// Two more on a bike (its mesh, or anything stood as it is).
export function aboard() { const g = new THREE.Group(), on = Object.keys(A.SEATS).map(who => { const f = person(L.FOLK[who]); g.add(f); return { f, ...A.SEATS[who] }; }); return { g, on }; }
export function sitOn(o, mesh, dt) { mesh.updateWorldMatrix(true, false); mesh.matrixWorld.decompose(o.g.position, o.g.quaternion, o.g.scale); for (const q of o.on) live(q.f, dt, { x: 0, y: q.up, z: q.on, face: 0, glide: true, sit: 1, seat: 0.45, feet: q.feet, look: null }); }

export function createArriving(k) {
  const { d, H, scene, say, film, keep, junk } = k, { state, bike } = d, way = A.wayIn(L.HOME.pile), air = new Map(); let up = null, T = 0, said = 0, load = null, u = 0;
  const on = () => H.step === 'frame' && H.air !== 'in';
  const clear = () => { for (const o of air.values()) junk(o.g); air.clear(); if (load) { junk(load.g); load = null; } };
  function begin() {
    if (H.air === 'tow') return tow();      // a ride in that was cut short goes on from the stop
    film('open', () => {
      const a = atan2(A.STOP.x - A.DROP.x, A.STOP.z - A.DROP.z); d.putBike(A.DROP.x, A.DROP.z, a);
      d.hour(11.3);      // the mist is off the valley by then
      if (d.wing(a, A.DROP.up)) { H.air = 'down'; up = { t: 0 }; said = 0; } else lend();      // (no wing to be had: on with it)
    });
  }
  function lend() { clear(); up = null; d.mount(); H.air = 'tow'; if (!H.lent) L.borrow(state, A.WHOSE); d.putBike(A.STOP.x, A.STOP.z, A.STOP.a); d.refit(); keep(); film('lend', tow); }
  function tow() { said = u = 0; d.putBike(A.STOP.x, A.STOP.z, way.at(0).a); }
  function arrived() { clear(); L.giveBack(state); H.air = 'in'; d.mount(); d.putBike(-53, -121.4, 0); d.refit(); keep(); k.picked(); }
  function frame(dt) {
    if (!on()) return; T += dt;
    if (up) {
      const M = d.gliding(), g = M?.g; if (!g) { up.t += dt; if (up.t > 0.5) lend(); return; }
      up.t += dt; const s = sin(g.heading), c = cos(g.heading);
      for (const [who, W] of Object.entries(A.WINGS)) { let o = air.get(who); if (!o) { air.set(who, o = hung(L.FOLK[who], W.cloth)); scene.add(o.g); o.x = null; }
        const w = T * 0.5 + W.side, to = { x: g.x + c * (W.side + 2 * sin(w)) + s * W.on, z: g.z - s * (W.side + 2 * sin(w)) + c * W.on }; to.y = max(ground(to.x, to.z) + 1.5, g.y + W.up + 0.8 * sin(w * 1.3)); const e = o.x === null ? 1 : min(1, dt * 2.5); o.x = o.x === null ? to.x : o.x + (to.x - o.x) * e + g.v * s * dt * (1 - e); o.z = o.z === undefined ? to.z : o.z + (to.z - o.z) * e + g.v * c * dt * (1 - e); o.y = o.y === undefined ? to.y : o.y + (to.y - o.y) * e;
        fly(o, { x: o.x, y: max(o.y, ground(o.x, o.z) + 0.3), z: o.z, a: g.heading, roll: (g.bank ?? 0) * 0.7 + 0.06 * sin(w) }, dt); }
      const q = A.next(A.DOWN_SAID, said, up.t); if (q) { said++; say(q[1], q[2], 4); } return;
    }
    if (H.air !== 'tow' || k.filming()) { if (load) load.g.visible = false; return; }
    load ??= (o => (scene.add(o.g), o))(aboard()); load.g.visible = true; sitOn(load, d.mesh(), dt);
    for (let v = u; v < u + 25; v += 1) { const p = way.at(v), b = way.at(u); if (v <= way.long && hyp(p.x - bike.x, p.z - bike.z) < hyp(b.x - bike.x, b.z - bike.z)) u = v; }
    const q = A.next(A.SAID, said, u / way.long); if (q) { said++; say(q[1], q[2], 4.5); }
    const P = L.HOME.pile; if (hyp(bike.x - P.x, bike.z - P.z) < A.NEAR && hyp(bike.vx, bike.vz) < 7) arrived();
  }
  return { on, begin, frame, way, riding: () => on() && H.air === 'tow', how: (v, using) => on() && H.air === 'tow' && !k.filming() && u < 30 ? { text: firstRide('ride', {}, v, using), done: false } : null };
}
