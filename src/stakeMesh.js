// The things you stake out to shoot at, drawn and kept going (pouch.js has the rules): one of each kind at most, only while they are out. Made when set up and thrown away when packed up.
import * as THREE from 'three';
import { makeStake, hitStake, stepStake, upright, PLANK, CAN, BAR, HANG, RAIL } from './pouch.js';

const FAR = 250;                                    // m: farther off than this they are back in the bag
export function createStakes({ scene, ground, sound, note, cleared }) {
  const out = new Map(), mats = {};
  const mat = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive: c === 0xf4f1e8 || c === 0xe8622a ? c : 0, emissiveIntensity: 0.3 });   // the plates and spinners show up in the shade
  const mesh = (geo, c, x, y, z, to) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tube = (r, h, n = 10) => new THREE.CylinderGeometry(r, r, h, n);
  function build(kind) {
    const g = new THREE.Group(), S = makeStake(kind);
    if (kind === 'stack') {
      mesh(box(0.7, 0.04, 0.2), 0x9a7348, 0, PLANK - 0.02, 0, g);
      for (const s of [-1, 1]) mesh(tube(0.09, PLANK + 0.26, 7), 0x7a5434, s * 0.24, (PLANK - 0.04) / 2 - 0.13, 0, g);   // two logs on end, a way into the ground so they stand on a slope
      S.parts.forEach((p, i) => { p.m = new THREE.Group(); mesh(tube(CAN.r, CAN.h), [0xc0392b, 0x2e6fa8, 0xd9a441, 0x3f8a5a, 0xc0392b, 0xe6e2d6][i], 0, 0, 0, p.m); mesh(tube(CAN.r * 0.93, CAN.h + 0.008), 0xb9c0c6, 0, 0, 0, p.m); g.add(p.m); });
    } else {
      const top = kind === 'spinners' ? BAR : RAIL, wide = 0.86;
      mesh(box(wide * 2, 0.045, 0.045), 0x4b4f55, 0, top, 0, g);
      for (const s of [-1, 1]) { mesh(box(0.05, top + 0.3, 0.05), 0x4b4f55, s * wide, top / 2 - 0.15, 0, g); mesh(box(0.05, 0.05, 0.6), 0x4b4f55, s * wide, 0.02, 0, g); }
      for (const p of S.parts) {
        p.m = new THREE.Group(); p.m.position.set(p.x, top, 0); g.add(p.m);
        if (kind === 'spinners') { mesh(box(0.018, HANG, 0.012), 0x33373c, 0, -HANG / 2, 0, p.m); mesh(tube(p.disc, 0.02, 20).rotateX(Math.PI / 2), 0xe8622a, 0, -HANG, 0, p.m); }
        else { mesh(tube(0.1, 0.018, 18).rotateX(Math.PI / 2), 0xf4f1e8, 0, 0.14, 0, p.m); mesh(box(0.03, 0.06, 0.016), 0x33373c, 0, 0.03, 0, p.m); }
      }
    }
    return { g, S };
  }
  function pose({ S }) {
    for (const p of S.parts) {
      if (S.kind === 'stack') { if (p.at) { p.m.position.set(...p.at); p.m.rotation.set(p.turn[0], p.turn[1], 0); } else { p.m.position.set(p.x, p.y, 0); p.m.rotation.set(0, 0, 0); } }
      else p.m.rotation.x = S.kind === 'spinners' ? -p.a : p.a;   // away from you
    }
  }
  function packUp(kind) {
    const o = out.get(kind);
    if (!o) return;
    scene.remove(o.g); o.g.traverse(m => m.geometry?.dispose()); out.delete(kind);
  }
  return {
    out: kind => out.has(kind),
    clear: (x, z) => [...out.values()].every(o => Math.hypot(o.at.x - x, o.at.z - z) > 2),
    packUp,
    // Set one up at a spot (pouch.js stakeSpot): its far side is the group's +z.
    setUp(kind, at) {
      packUp(kind);
      const o = { ...build(kind), at };
      o.g.position.set(at.x, ground(at.x, at.z), at.z); o.g.rotation.y = at.yaw;
      out.set(kind, o); pose(o); scene.add(o.g);
    },
    // As the other targets are told (activities.js standing()): [{ x, y, z, r, name, hit(shot) }].
    targets() {
      const list = [];
      for (const [kind, o] of out) {
        const c = Math.cos(o.at.yaw), s = Math.sin(o.at.yaw);
        for (const i of upright(o.S)) {
          const p = o.S.parts[i];
          list.push({ x: o.at.x + c * p.x, y: o.g.position.y + p.y, z: o.at.z - s * p.x, r: p.r, name: kind === 'stack' ? 'can' : 'plate', hit(shot) {
            const got = hitStake(o.S, i, Math.hypot(shot.vx, shot.vy, shot.vz));
            if (kind === 'stack') sound.clank(); else sound.gong();
            return cleared(kind, got.clear) ?? got.say;
          } });
        }
      }
      return list;
    },
    frame(dt, x, z) {
      for (const [kind, o] of out) {
        if (Math.hypot(o.at.x - x, o.at.z - z) > FAR) { packUp(kind); continue; }
        for (const e of stepStake(o.S, dt)) {
          if (e.round) note(e.round === 1 ? 'Right round the bar!' : `${e.round} times round!`, '#facc15');
          else sound.clank();
        }
        pose(o);
      }
    },
  };
}
