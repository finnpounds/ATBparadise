// Very rarely, the helicopter you called already has somebody in it (Finn, 2026-12-24: "The cat taking the helicopter is great"): the ginger
// cat, in the passenger seat, looking out. It flies along if you do and goes off again with the helicopter. Nobody says a word about it.
// flying.js calls this; looks only. Not in the story Second Best Day Ever, whose cat has places of his own to be, till it is over.
import * as THREE from 'three';
import { catProp } from './creature.js';
import { SECOND, TEST } from './maps.js';

export const CHANCE = 1 / 15;                            // of a call. A guess: rare enough to be told about, not so rare that nobody sees it
const SEAT = [-0.4, 1.24, 0.83], ALWAYS = TEST && typeof location !== 'undefined' && new URLSearchParams(location.search).has('helicat');   // ?test&helicat: every time
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), to = (a, b, k) => a + (b - a) * k;

export function createHeliCat({ sound, rand = Math.random, may = () => !SECOND || !!window.rounds?.free }) {   // rounds: his rounds on Homespoke (catwalk.js), free once the story is over
  let cat = null, aboard = false, said = false, t = 0;
  const q = { sit: 1, lie: 0, headYaw: 0, headDown: 0, tail: 0.3 }, P = new THREE.Vector3();
  return {
    aboard: () => aboard,
    // The helicopter sets off to somebody: is the cat in it? body is the helicopter's.
    called(body) {
      aboard = may() && (ALWAYS || rand() < CHANCE); said = false;
      if (aboard && !cat) { cat = catProp('ginger'); cat.root.position.set(...SEAT); }
      if (cat) { if (cat.root.parent !== body) body.add(cat.root); cat.root.visible = aboard; }
    },
    gone() { aboard = false; if (cat) cat.root.visible = false; },
    // h: the helicopter as it flies; at: where you are, or null while you are the one flying it.
    frame(dt, h, at) {
      if (!aboard) return;
      t += dt;
      const down = h.v === undefined || h.onGround, near = at && Math.hypot(at.x - h.x, at.z - h.z);
      let yaw = 0.7 * Math.sin(t * 0.43) + 0.25 * Math.sin(t * 1.1);                       // out of this window, out of that one
      if (at && near < 30) yaw = Math.max(-1.25, Math.min(1.25, wrap(Math.atan2(at.x - h.x, at.z - h.z) - h.heading)));   // you, coming
      else if (!at) yaw = yaw * 0.6 - 1.6 * (h.yawRate || 0);                              // into the turn
      if (at && near < 7 && !said && down) { said = true; sound.chirrup(); }
      const flat = !down && Math.abs(h.bank || 0) + Math.abs(h.pitch || 0) > 0.5 ? 1 : 0;     // thrown about: down flat on the seat
      q.headYaw = to(q.headYaw, Math.max(-1.3, Math.min(1.3, yaw)), Math.min(1, dt * 3)); q.lie = to(q.lie, flat, Math.min(1, dt * 3)); q.sit = 1 - q.lie;
      q.headDown = 0.18 * q.lie; q.tail = 0.25 + 0.2 * Math.sin(t * 1.7);
      cat.pose(q);
    },
    root: () => cat?.root ?? null,
  };
}
